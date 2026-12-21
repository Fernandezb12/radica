import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { imports } from "../academy/model.ts";
// Solo prepara una correspondencia local sin contactar al proveedor.
const [source, mode] = process.argv.slice(2);
if (!source) throw Error("Indica la ruta de una exportación personal v3.");
const raw = readFileSync(source, "utf8");
const data = JSON.parse(raw);
if (data.version !== 3)
  throw Error(
    "Importa primero la versión anterior y exporta un perfil a la vez.",
  );
const [d] = imports(data);
const checksum = createHash("sha256").update(raw).digest("hex");
const folder = ".local/traslado/" + checksum;
console.log({
  intentos: Object.keys(d.runs).length,
  registrosAula: Object.keys(d.track ?? {}).length,
  preparado: existsSync(folder + "/plan.json"),
});
if (mode === "--prepare") {
  mkdirSync(folder, { recursive: true });
  if (!existsSync(folder + "/backup.json"))
    writeFileSync(folder + "/backup.json", raw, { flag: "wx", mode: 0o600 });
  if (!existsSync(folder + "/plan.json"))
    writeFileSync(
      folder + "/plan.json",
      JSON.stringify(
        {
          checksum,
          operation: randomUUID(),
          sourceAlias: d.pref.alias ?? null,
          destination: null,
          state: "pendiente de autorización del titular",
        },
        null,
        2,
      ),
      { flag: "wx", mode: 0o600 },
    );
  console.log(
    "Respaldo y correspondencia preparados en .local/traslado. No se han transmitido datos.",
  );
}
