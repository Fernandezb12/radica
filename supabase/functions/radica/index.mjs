import metadata from "../../../package.json" with { type: "json" };
import postgres from "postgres";
import { tutor } from "../../../server/gemini.mjs";
const sql = postgres(Deno.env.get("SUPABASE_DB_URL"), {
  prepare: false,
  max: 2,
  idle_timeout: 10,
  connect_timeout: 7,
});
const headers = {
  "Access-Control-Allow-Origin": new URL(metadata.homepage).origin,
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
const reply = (data, status = 200) => Response.json(data, { status, headers });
async function digest(s) {
  const a = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(a), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}
const adapter = (t) => ({
  query: async (q, params) => ({ rows: await t.unsafe(q, params) }),
});
const db = {
  ...adapter(sql),
  transaction: (f) =>
    sql.begin(async (t) => {
      await t`select pg_advisory_xact_lock(41301)`;
      return f(adapter(t));
    }),
};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (
    req.method !== "POST" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({ error: "denied" }, 403);
  try {
    const body = await req.text();
    if (body.length > 2000000) return reply({ error: "limit" }, 413);
    const { cmd, args, device } = JSON.parse(body);
    if (typeof device !== "string" || !/^[a-f0-9]{64}$/.test(device))
      return reply({ error: "denied" }, 401);
    const hash = await digest(device);
    const actor = hash
      .slice(0, 32)
      .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
    if (["radi", "availability"].includes(cmd)) {
      const [record] =
        await sql`select a.profile from radica_private.accounts a join radica_private.devices d on d.profile=a.profile where a.tutor_enabled and a.reserved and d.actor=${actor} and d.revoked is null and a.profile=${args.profile}`;
      if (!record) return reply({ error: "denied" });
      const [secret] =
        await sql`select decrypted_secret from vault.decrypted_secrets where name='radica_gemini'`;
      if (!secret) return reply({ error: "offline" });
      return reply(
        await tutor(db, {
          RADICA_GEMINI: "on",
          RADICA_FREE_ONLY: "confirmed",
          RADICA_ADULTS: record.profile,
          GEMINI_API_KEY: secret.decrypted_secret,
        })(actor, cmd, args),
      );
    }
    if (cmd === "create" || cmd === "activate")
      return reply({ error: "denied" });
    if (["login", "password", "register"].includes(cmd)) {
      const address =
        req.headers.get("cf-connecting-ip") ||
        req.headers.get("x-forwarded-for")?.split(",")[0] ||
        actor;
      const bucket = (await digest(address)).slice(0, 32);
      const [limit] =
        await sql`insert into radica_private.throttles values(${bucket}::uuid,'access',floor(extract(epoch from now())/300),1) on conflict(actor,scope,bucket) do update set hits=radica_private.throttles.hits+1 returning hits`;
      if (limit.hits > 35) return reply({ error: "limit" });
    }
    const data = await sql.begin(async (t) => {
      await t`select set_config('request.jwt.claim.sub',${actor},true)`;
      const run = async (a) =>
        (
          await t`select public.radica_rpc(${cmd},${JSON.stringify(a)}::text::jsonb) as data`
        )[0].data;
      const result = await run(args);
      if (cmd === "sync" && result.events && args.events?.length) {
        const ids = args.events.map((e) => e.id);
        const ack =
          await t`select eid from radica_private.changes where profile=${args.profile} and eid in ${t(ids)}`;
        result.ack = ack.map((r) => r.eid);
        for (const e of args.events) {
          if (
            result.ack.includes(e.id) ||
            !/^track:(guide4|intro43)\d+$/.test(e.key) ||
            e.value?.complete !== true
          )
            continue;
          const [prev] =
            await t`select rev from radica_private.changes where profile=${args.profile} and entity=${e.key} and value->>'complete'='true' order by rev desc limit 1`;
          if (prev) {
            const retry = await run({
              ...args,
              events: [{ ...e, rev: Number(prev.rev) + 1 }],
            });
            if (retry.events) {
              result.events = retry.events;
              result.ack.push(e.id);
            }
          }
        }
      }
      return result;
    });
    return reply(data);
  } catch {
    return reply({ error: "offline" }, 400);
  }
});
