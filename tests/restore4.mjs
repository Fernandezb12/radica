import {
  mkdtempSync,
  cpSync,
  existsSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { profile, empty, backup } from "../academy/model.ts";
import assert from "node:assert/strict";
const root = mkdtempSync(".local/restore-");
if (existsSync(".local/backup4/postgres3")) {
  cpSync(".local/backup4/postgres3", root + "/db", { recursive: true });
  const db = new PGlite({ dataDir: root + "/db", extensions: { pgcrypto } });
  try {
    assert.ok(
      (await db.query("select to_regclass('radica_private.profiles') as name"))
        .rows[0].name,
    );
    assert.equal(
      (await db.query("select to_regclass('radica_private.accounts') as name"))
        .rows[0].name,
      null,
    );
    await db.transaction((t) =>
      t.exec(readFileSync("supabase/migrations/202612210001_aula.sql", "utf8")),
    );
    assert.ok(
      (await db.query("select to_regclass('radica_private.accounts') as name"))
        .rows[0].name,
    );
    console.log("Restauración y actualización aislada correctas");
  } finally {
    await db.close();
  }
}
const json = root + "/synthetic.json",
  d = empty();
d.pref.name = "Prueba " + crypto.randomUUID().slice(0, 8);
writeFileSync(json, backup(profile(d)));
for (const mode of ["--preview", "--prepare", "--prepare"])
  execFileSync(process.execPath, ["server/prepare-migration.mjs", json, mode]);
console.log("Traslado sintético repetido OK");
