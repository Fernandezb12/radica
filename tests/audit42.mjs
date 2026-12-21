import { bank, units, pool } from "../bank.ts";
import { revised, difficulty } from "../academy/cases42.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
import { question42 } from "../academy/options42.ts";
const questions = [...bank.map((q) => question42(q.id, 42)), ...revised];
assert.equal(questions.length, 315);
const root = "output/audit42/";
fs.mkdirSync(root, { recursive: true });
const simplify = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\d+/g, " cifra ")
    .replace(/\b(solicitud|peticion|requerimiento)\b/g, "solicitud")
    .replace(/\b(entrega|remision|envio)\b/g, "envio")
    .replace(/\b(materiales|existencias|insumos)\b/g, "inventario")
    .replace(/\b(ciudadano|usuario|persona)\b/g, "usuario")
    .replace(/\b(fichero|archivo|expediente)\b/g, "archivo")
    .replace(
      /\b(necesitas|debes|corresponde|haces|para|esta|como|cual|tiene|antes|segun|sobre|entre|cuando|solo|pero|cada|desde|donde|primero)\b/g,
      "",
    );
const tokens = (s) =>
  new Set((simplify(s).match(/[a-z]{4,}/g) ?? []).map((x) => x.slice(0, 6)));
const terms = questions.map((x) =>
  tokens(x.task + " " + x.options.find((o) => o.ok).label),
);
const weight = new Map(
  [...new Set(terms.flatMap((s) => [...s]))].map((k) => [
    k,
    Math.log(316 / (1 + terms.filter((x) => x.has(k)).length)) ** 2,
  ]),
);
const sum = (s) => [...s].reduce((n, k) => n + weight.get(k), 0);
const norms = terms.map((t) => Math.sqrt(sum(t)));
const pairs = terms.map(
  (a, i) =>
    terms
      .map((b, j) => ({
        j,
        score:
          i === j
            ? 0
            : sum([...a].filter((x) => b.has(x))) / (norms[i] * norms[j] || 1),
      }))
      .sort((x, y) => y.score - x.score)[0],
);
const audit = questions.map((q, i) => {
  assert.equal(i, q.id);
  assert.equal(q.options.filter((x) => x.ok).length, 1);
  assert.equal(
    new Set(q.options.map((o) => o.label.trim().toLowerCase())).size,
    3,
  );
  assert.ok(q.options.every((o) => o.why?.trim() && o.label?.trim()));
  const flags = [];
  if (pairs[i].score >= 0.42) flags.push("Solapamiento conceptual");
  if (
    q.options.some(
      (o) =>
        !o.ok &&
        /siempre|nunca|ignorar|inventar|borrar|sin permiso|sin verificar/i.test(
          o.label,
        ),
    )
  )
    flags.push("Revisar distractor");
  if (!/[?…]$/.test(q.task)) flags.push("Revisar cierre");
  if (q.options.some((o) => /^(ambas|todas|ninguna)$/i.test(o.label)))
    flags.push("Revisar ambigüedad");
  if (
    q.options[0].label.length >
    Math.max(...q.options.slice(1).map((o) => o.label.length)) * 2
  )
    flags.push("Longitud de clave");
  return [
    i,
    units[q.unit][0],
    ["407", "470", "Ambos"][q.route ?? 2],
    difficulty(i, q.level),
    q.task,
    q.options[0].label,
    q.options[1].label,
    q.options[2].label,
    pairs[i].j,
    pairs[i].score.toFixed(3),
    flags.join(" / ") || "Sin alerta automática",
    i < 5 ? "Contraste AGN 4.2.3" : "Revisar contra supuesto del caso",
  ];
});
assert.equal(new Set(questions.map((q) => q.task.trim())).size, 315);
const filename = root + "banco42.csv";
fs.writeFileSync(
  filename,
  "\ufeff" +
    [
      [
        "ID",
        "Tema",
        "Ruta",
        "Dificultad editorial",
        "Enunciado",
        "Clave interna",
        "Distractor 1",
        "Distractor 2",
        "Caso próximo",
        "Coseno",
        "Control",
        "Alcance",
      ],
      ...audit,
    ]
      .map((row) =>
        row.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(";"),
      )
      .join("\r\n"),
);
console.log("Base por cargo", pool(0).length, pool(1).length);
for (const t of ["Básica", "Intermedia", "Avanzada", "Experta"])
  console.log(t, audit.filter((x) => x[3] === t).length);
console.log(
  "Señales",
  audit
    .filter((r) => !r[10].startsWith("Sin"))
    .map((r) => r[0])
    .join(","),
);
console.log(
  "Más próximos",
  pairs
    .map(({ j, score }, i) => [i, j, score.toFixed(2)])
    .filter(([i, j]) => i < j)
    .sort((a, b) => b[2] - a[2])
    .slice(0, 6),
);
