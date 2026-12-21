import { postgres } from "./pg.mjs";
import { randomBytes, randomUUID } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  renameSync,
} from "node:fs";
import { resolve } from "node:path";
export async function provision(
  db,
  items,
  folder,
  preview = false,
  renew = false,
) {
  mkdirSync(folder, { recursive: true });
  for (const [index, item] of items.entries()) {
    const name = item.usuario,
      job = Number(item.cargoInicial) === 470 ? 1 : 0;
    if (
      !/^[A-Za-z0-9_]{3,24}$/.test(name) ||
      ![407, 470].includes(Number(item.cargoInicial))
    )
      throw Error("Formato de perfil incorrecto");
    const file = folder + "/titular-" + (index + 1) + ".json";
    const prior = existsSync(file)
      ? JSON.parse(readFileSync(file, "utf8"))
      : null;
    await db.transaction(async (t) => {
      const account = (
        await t.query(
          "select profile,reserved,redeemed from radica_private.accounts where lower(alias)=lower($1)",
          [name],
        )
      ).rows[0];
      if (
        (account &&
          (!account.reserved || prior?.profile !== account.profile)) ||
        (!account && prior)
      )
        throw Error("Conflicto de identidad. No se combinan perfiles.");
      if (preview || (account && (!renew || account.redeemed))) return;
      const profile = account?.profile ?? randomUUID(),
        creator = randomUUID(),
        code = randomBytes(32).toString("hex"),
        expires = new Date(Date.now() + 48 * 3600000).toISOString();
      if (!account) {
        await t.query(
          "insert into radica_private.profiles(id,creator,operation) values($1,$2,$3)",
          [profile, creator, randomUUID()],
        );
        await t.query(
          "insert into radica_private.accounts(profile,alias,reserved) values($1,$2,true)",
          [profile, name],
        );
        for (const [k, v] of Object.entries({
          name,
          alias: name,
          avatar: index,
          job,
          theme: "light",
          goal: 10,
          sound: false,
          reduce: false,
        }))
          await t.query(
            "insert into radica_private.changes(profile,eid,entity,rev,value,writer) values($1,$2,$3,1,$4::jsonb,$5)",
            [profile, randomUUID(), "pref:" + k, JSON.stringify(v), creator],
          );
      }
      await t.query(
        "update radica_private.accounts set activation=extensions.digest($1,'sha256'), expires=$2 where profile=$3",
        [code, expires, profile],
      );
      writeFileSync(
        file + ".tmp",
        JSON.stringify(
          {
            profile,
            usuario: name,
            expires,
            activar: "http://127.0.0.1:4193/radica/#activar=" + code,
          },
          null,
          2,
        ),
        { mode: 0o600 },
      );
    });
    if (!preview && existsSync(file + ".tmp")) renameSync(file + ".tmp", file);
  }
  return (
    await db.query(
      "select count(*)::int as total from radica_private.accounts where reserved and lower(alias)=any($1::text[])",
      [items.map((i) => i.usuario.toLowerCase())],
    )
  ).rows[0].total;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === resolve("server/provision.mjs")
) {
  const { db } = await postgres(".local/postgres3");
  try {
    console.log(
      "Perfiles reservados",
      await provision(
        db,
        JSON.parse(readFileSync(process.argv[2], "utf8")).perfiles,
        ".local/activaciones",
        process.argv.includes("--preview"),
        process.argv.includes("--renew"),
      ),
    );
  } catch {
    console.error("Conflicto o entrada no válida. Revisa en privado.");
    process.exitCode = 1;
  } finally {
    await db.close();
  }
}
