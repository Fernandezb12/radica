import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFileSync } from "node:fs";
export async function postgres(dir) {
  const db = new PGlite({ dataDir: dir, extensions: { pgcrypto } });
  if (
    !(await db.query("select to_regnamespace('radica_private') as id")).rows[0]
      .id
  ) {
    await db.transaction(async (t) => {
      await t.exec(
        "create role authenticated;create role anon;create schema auth;create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;",
      );
      await t.exec(
        readFileSync("supabase/migrations/202612200001_academia.sql", "utf8"),
      );
    });
  }
  if (
    !(await db.query("select to_regclass('radica_private.accounts') as id"))
      .rows[0].id
  )
    await db.transaction((t) =>
      t.exec(readFileSync("supabase/migrations/202612210001_aula.sql", "utf8")),
    );
  if (
    !(
      await db.query(
        "select 1 from information_schema.columns where table_schema='radica_private' and table_name='accounts' and column_name='verifier'",
      )
    ).rows.length
  )
    await db.transaction((t) =>
      t.exec(
        readFileSync("supabase/migrations/202612220001_access.sql", "utf8"),
      ),
    );
  if (
    !(
      await db.query(
        "select to_regprocedure('public.radica_access(text,jsonb)') as proc",
      )
    ).rows[0].proc
  )
    await db.transaction((t) =>
      t.exec(
        readFileSync("supabase/migrations/202612220003_sessions.sql", "utf8") +
          "\ngrant execute on function public.radica_rpc(text,jsonb) to authenticated;",
      ),
    );
  async function call(actor, cmd, args = {}) {
    return db.transaction(async (t) => {
      await t.query("select set_config('request.jwt.claim.sub',$1,true)", [
        actor,
      ]);
      await t.exec("set local role authenticated");
      const result = (
        await t.query("select public.radica_rpc($1,$2::jsonb) as reply", [
          cmd,
          JSON.stringify(args),
        ])
      ).rows[0].reply;
      if (cmd === "sync" && result.events && !result.error) {
        await t.exec("reset role");
        // Two devices may independently close the same onboarding hint.
        // Only rebase that monotone flag. Preserve both original event IDs.
        const guides = args.events.filter(
          (e) =>
            /^track:(guide4|intro43)[0-9]+$/.test(e.key) &&
            e.value?.complete === true,
        );
        for (const e of guides) {
          const prior = (
            await t.query(
              "select max(rev) as rev from radica_private.changes where profile=$1 and entity=$2 and value->>'complete'='true' and not exists(select 1 from radica_private.changes where profile=$1 and eid=$3)",
              [args.profile, e.key, e.id],
            )
          ).rows[0];
          if (prior.rev) {
            await t.exec("set local role authenticated");
            const retry = (
              await t.query(
                "select public.radica_rpc('sync',$1::jsonb) as reply",
                [
                  JSON.stringify({
                    ...args,
                    events: [{ ...e, rev: Number(prior.rev) + 1 }],
                  }),
                ],
              )
            ).rows[0].reply;
            await t.exec("reset role");
            if (retry.events) result.events = retry.events;
          }
        }
        const ids = args.events.map((e) => e.id);
        result.ack = (
          await t.query(
            "select eid from radica_private.changes where profile=$1 and eid=any($2::uuid[])",
            [args.profile, ids],
          )
        ).rows.map((r) => r.eid);
      }
      return result;
    });
  }
  return { db, call };
}
