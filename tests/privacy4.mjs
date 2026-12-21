import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const privateFile = "Radica_Fase_4_Visual/privado/perfiles.local.json";
const terms = existsSync(privateFile)
  ? JSON.parse(readFileSync(privateFile, "utf8"))
      .perfiles.flatMap((x) => [x.usuario, x.nombreVisiblePrivado])
      .filter((x) => x.length > 4)
  : [];
const all = execFileSync("git", ["ls-files", "-z"])
  .toString()
  .split("\0")
  .filter(Boolean);
assert.equal(
  all.filter((x) =>
    /^(.local\/|output\/|Radica_41\/|Radica_Fase_4_Visual\/|\.env(?!\.example))/.test(
      x,
    ),
  ).length,
  0,
);
const files = [
  ...all,
  ...readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((x) => x.isFile())
    .map((x) => x.parentPath + "/" + x.name),
];
let leak = 0,
  personal = 0;
for (const path of files) {
  if (/\.(png|webp|woff2|wav)$/.test(path)) continue;
  const s = readFileSync(path, "utf8");
  if (
    /(?:AQ\.|AIza|sk-proj-|sb_secret_|ghp_)[\w-]{24,}|#activar=[\da-f]{64}|-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(
      s,
    )
  )
    leak++;
  let reviewed = s;
  if (path === "package.json") {
    const old = JSON.parse(s);
    for (const url of [old.repository.url, old.homepage, old.bugs.url])
      reviewed = reviewed.replace(url, "");
  }
  if (terms.some((t) => reviewed.toLowerCase().includes(t.toLowerCase())))
    personal++;
}
console.log(
  "Archivos con patrón de credencial",
  leak,
  "con coincidencias privadas",
  personal,
);
assert.equal(leak + personal, 0);
assert.equal(
  readdirSync("dist", { recursive: true }).filter((x) => x.endsWith(".map"))
    .length,
  0,
);
assert.ok(!readFileSync("dist/sw.js", "utf8").includes("/api/radica"));
