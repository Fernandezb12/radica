import test from "node:test";
import assert from "node:assert/strict";
import {
  bank,
  pool,
  grade,
  left,
  delay,
  select,
  units,
  sources,
} from "./bank.ts";
import { schema, init } from "./state.ts";
import fs from "node:fs";
test("banco y perfiles", () => {
  assert.deepEqual(
    [2, 0, 1].map((r) => bank.filter((q) => q.route === r).length),
    [150, 75, 75],
  );
  assert.equal(new Set(bank.map((q) => q.task)).size, 300);
  for (const q of bank) {
    assert.ok(sources[units[q.unit][5]]);
    assert.equal(new Set(q.options.map((x) => x.label)).size, 3);
    assert.equal(q.options.filter((x, i) => grade(q.id, i)).length, 1);
    assert.ok(!grade(q.id, -1));
  }
  for (let j = 0; j < 3; j++) {
    let a = pool(j);
    assert.equal(a.length, 225);
    assert.ok(a.every((q) => q.route === 2 || q.route === Number(j === 1)));
    let ids = select(
      a.filter((q) => !q.transfer).map((q) => q.id),
      20,
    );
    assert.equal(new Set(ids).size, 20);
    assert.equal(new Set(ids.map((i) => bank[i].unit)).size, 9);
    assert.ok(!ids.some((i) => bank[i].transfer));
  }
});
test("reloj absoluto", () =>
  assert.deepEqual(
    [0, 1000, 1001, 2100].map((n) => left(1001, n)),
    [2, 1, 0, 0],
  ));
test("repaso", () =>
  assert.deepEqual(
    [1, 2, 3, 4, 7].map((i) => delay(i) / 86400000),
    [1, 3, 7, 14, 14],
  ));
test("persistencia", () => {
  schema.parse(init());
  assert.equal(schema.safeParse({ version: 2 }).success, false);
});
if (process.argv.includes("--matrix"))
  fs.writeFileSync(
    "MATRIZ.csv",
    "\ufeff" +
      [
        [
          "ID",
          "Ruta",
          "Función",
          "Conocimiento",
          "Competencia",
          "Actividad y pregunta",
          "Evidencia",
          "Error A",
          "Error B",
          "Fuente primaria de contexto",
          "URL",
          "Localización",
          "Respaldo de clave",
          "Revisión",
          "Estado",
          "Dificultad","Uso",
          "Versión",
        ],
        ...bank.map((q) => {
          let u = units[q.unit],
            s = sources[u[5]];
          return [
            q.family,
            ["407", "470", "Común"][q.route],
            u[0],
            u[2],
            u[1],
            q.task,
            q.options[0].label,
            q.options[1].why,
            q.options[2].why,
            s[0],
            s[1],
            q.source === 0
              ? "p. 27"
              : q.route === 0
                ? "Manual pp. 513–514"
                : q.route === 1
                  ? "Manual pp. 522–523"
                  : "Manual pp. 513–514 y 522–523",
            q.source === 0 ? "AGN 4.2.3" : "Regla didáctica R" + q.id,
            q.review,
            "Revisión interna",
            q.level,q.transfer?"Transferencia":"Práctica",
            q.version,
          ];
        }),
      ]
        .map((row) => row.map((x) => JSON.stringify(String(x))).join(";"))
        .join("\n"),
  );
