import { bank, units, pool } from "../bank.ts";
import { lessons, cards } from "../academy/material.ts";
import { writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const norm = (s) =>
  new Set(
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\d+/g, "#")
      .split(/[^#a-z]+/)
      .filter(
        (w) =>
          w.length > 3 &&
          ![
            "para",
            "como",
            "este",
            "esta",
            "debe",
            "caso",
            "solo",
            "cada",
            "debes",
            "segun",
            "cual",
          ].includes(w),
      ),
  );
const tokens = bank.map((q) =>
  norm(q.task + " " + q.options[0].label + " " + q.options[0].why),
);
const close = [];
for (const q of bank) {
  for (const x of bank.slice(0, q.id)) {
    const a = tokens[q.id],
      b = tokens[x.id],
      count = [...a].filter((k) => b.has(k)).length;
    const score = (2 * count) / (a.size + b.size);
    if (score >= 0.29) close.push([+score.toFixed(2), x.id, q.id]);
  }
}
close.sort((a, b) => b[0] - a[0]);
console.log(close.slice(0, 18));
const signature = createHash("sha256")
  .update(
    JSON.stringify(
      bank
        .slice(0, 60)
        .map(({ id, task, unit, options, version, route, transfer }) => [
          id,
          task,
          unit,
          options,
          version,
          route,
          transfer,
        ]),
    ),
  )
  .digest("hex");
assert.equal(
  signature,
  "53d31e29c297b3bef48cfc5718f0e39fb835bd54d38a87718475e0230a0961c6",
);
assert.equal(lessons.length, 40);
assert.equal(cards.length, 100);
assert.equal(new Set(cards.map((x) => x.front)).size, 100);
assert.ok(
  !bank.some((q) => q.transfer && cards.some((c) => c.front === q.task)),
);
let md =
  "# Cobertura de Radica · Fase 3\n\n300 preguntas habilitadas. Las 150 comunes se cuentan una sola vez. Cada ruta incluye 75 específicas. No se ha realizado validación externa.\n\n| Unidad | Ruta | Casos | Reservados | Lecciones | Tarjetas |\n|---|---|---:|---:|---:|---:|\n";
units.forEach(([title], i) => {
  const list = bank.filter((q) => q.unit === i);
  md +=
    "| " +
    [
      title,
      ["407", "470", "Común"][list[0].route],
      list.length,
      list.filter((q) => q.transfer).length,
      lessons.filter((l) => l.unit === i).length,
      cards.filter((c) => c.unit === i).length,
    ].join(" | ") +
    " |\n";
});
for (const i of [0, 1]) {
  const list = pool(i);
  md +=
    "\n**" +
    (i ? 470 : 407) +
    "** · " +
    list.length +
    " elegibles, " +
    list.filter((q) => q.transfer).length +
    " de transferencia y " +
    list.filter((q) => !q.transfer).length +
    " de práctica ordinaria.\n";
}
md +=
  "\nLa reserva protege casos en selección ordinaria, dupla, tarjetas y tutor adicional. Hay 40 tarjetas con recuperación conceptual y 60 que reutilizan preguntas abiertas del banco sin mostrar alternativas. Los 15 escenarios guiados y el turno por cargo se cuentan aparte. Dificultad inicial heurística por operación, restricciones y transferencia.\n\nComparación de los 44 850 pares por coincidencia de términos normalizados en tarea, clave y justificación. Se eliminaron acentos y diferencias de cifras para identificar posibles duplicados. El índice de Dice sirve para priorizar revisión manual, sin certificar equivalencia semántica.\n\nPares con índice desde 0,29 · " +
  (close.map(([v, x, y]) => "R" + x + " y R" + y + " (" + v + ")").join(", ") ||
    "ninguno") +
  ".\n";
writeFileSync("COBERTURA.md", md);
