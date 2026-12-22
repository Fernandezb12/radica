import assert from "node:assert/strict";
import { admin5 as lot } from "../academy/admin5.ts";

assert.equal(lot.length, 225);
assert.deepEqual(
  [1, 2, 3, 4].map((level) => lot.filter((q) => q.level === level).length),
  [0, 57, 93, 75],
);
assert.equal(new Set(lot.map((q) => q.task)).size, 225);
assert.equal(new Set(lot.map((q) => q.note)).size, 175);
for (let i = 0; i < 75; i += 3) {
  const group = lot.slice(i, i + 3);
  for (const k of ["note", "title"])
    assert.equal(new Set(group.map((q) => q[k])).size, 1);
  assert.equal(new Set(group.map((q) => q.skill)).size, 3);
}
for (const q of lot) {
  assert([7, 8].includes(q.unit));
  for (const key of [
    "title",
    "note",
    "task",
    "skill",
    "reason",
    "family",
    "tip",
  ])
    assert(q[key].trim(), q.title);
  assert.deepEqual(
    q.options.map((o) => o.ok),
    [true, false, false],
  );
  for (const key of ["label", "why"])
    assert.equal(
      new Set(q.options.map((o) => o[key]?.trim()).filter(Boolean)).size,
      3,
      q.title,
    );
}
const labelMeans = [0, 1, 2].map(
  (i) => lot.reduce((n, q) => n + q.options[i].label.length, 0) / lot.length,
);
assert(Math.max(...labelMeans) / Math.min(...labelMeans) < 1.1);
let checks = 0;
function answer(i, value) {
  const q = lot[i],
    a = q.options.find((o) => o.label === String(value));
  assert(a?.ok, q.title + " · " + value);
  checks++;
}
function clock(minutes) {
  return (
    String(Math.floor(minutes / 60)).padStart(2, "0") +
    ":" +
    String(minutes % 60).padStart(2, "0")
  );
}
function decimal(n) {
  return String(n).replace(".", ",");
}
const events = [
  ["0012", 800, true],
  ["0013", 805, true],
  ["0012", 900, false],
  ["0014", 910, true],
];
const final = new Map(
  events.filter((x) => x[1] <= 915).map(([id, , open]) => [id, open]),
);
answer(1, [...final.keys()].filter((id) => final.get(id)).join(" y "));
answer(6, "2 piezas y " + (2 + 3 + 4) + " páginas");
answer(
  12,
  (3 > (6 - 1) / 2 ? "Aprobada" : "No aprobada") + ", 3 de " + (6 - 1),
);
answer(15, 60 + (40 + 30) * 0.9);
answer(22, clock(10 * 60 + 14 - 8 - 5));
const times = [
  ["A", 945],
  ["B", 962],
  ["C", 1000 - 60],
  ["D", 1020 - 60],
  ["E", 1022 - 60],
];
answer(
  24,
  times
    .filter(([, t]) => t <= 960)
    .sort((a, b) => a[1] - b[1])
    .map(([id]) => id)
    .join(", "),
);
const t = [12, 6, 9, 21].sort((a, b) => a - b);
answer(33, decimal((t[1] + t[2]) / 2) + " minutos");
answer(39, decimal((3 * 12500 + 2 * 8000 * 0.95) / 1000) + " mil pesos");
answer(40, 2 * 8000 * 0.05);
answer(
  49,
  [1, 5, 9, 13, 17, 21, 25].filter((d) => d >= 16 && d <= 24).join(" y "),
);
answer(55, "6 asistencias y " + new Set("ABD" + "ACD").size + " personas");
answer(60, "18, 24, " + (65 - 18 - 24 - 2) + " y 2");
answer(61, 18 + 24 * 2 - 4);
answer(70, 6 + 5 + 4 + 3 + 3 + " MB");
answer(
  72,
  [
    ["A", 18, 5],
    ["C", 14, 2],
    ["D", 15, 5],
  ]
    .filter((x) => x[1] >= 15)
    .sort((a, b) => a[2] - b[2] || b[1] - a[1])[0][0],
);
answer(76, 0.075 * 1000 + " g");
answer(79, 7 * 5 + " m");
answer(97, (4 - 2 + 1) * (5 - 2 + 1));
answer(104, 500 - 360 - 20 + " MB");
answer(108, decimal((54 / 80) * 100) + " %");
answer(112, "4 guías y " + 2 * 2 + " cartillas");
answer(
  113,
  "Primera por " + (9 / 90 - 12 / 240) * 100 + " puntos porcentuales",
);
answer(118, 18 + 12 - 5 + " carpetas");
answer(121, 14 - 11 + " días");
answer(127, 10 - 4 + 6);
answer(128, 80 * 0.2 + 70 * 0.3 + 90 * 0.5);
answer(130, 3 + 6 + 10 + 7);
answer(131, Math.round(3 * 2.4));
answer(132, (10 - 2) * 4 + (16 - 10) * 2);
answer(134, Math.round(((110 + 138 - 12) / 240) * 100) + " %");
answer(136, decimal(1200.5 - 200.25).replace("1000", "1.000"));
answer(139, decimal(135 / 60));
answer(140, Math.round(((18 + 30) / (20 + 60 - 10)) * 100) + " %");
answer(141, ((65 - 50) / 50) * 100 + " %");
answer(142, 200 * 1.2 * 0.9 + 6);
answer(143, 10 + 8 - 3 + 5);
answer(144, decimal((5 * 12 - 20 + 10 - 8) / 4));
answer(147, [..."KLMN"].filter((x) => !"KMZ".includes(x)).join(" y "));
answer(148, "A " + (100 - 40 - 60) + " y B " + (60 - 60 + 20));
answer(162, 15 + 10 - 7 + 2 - 4);
answer(
  164,
  Array.from({ length: 6 }, (_, i) => {
    let k = (i + 1) * 3;
    while ([6, 7, 15].includes(k)) k++;
    return k;
  })
    .join(", ")
    .replace(/, (\d+)$/, " y $1"),
);
answer(166, clock(12 * 60 - 7 - 8 - 4 - 3));
answer(168, "Folio " + (18 + 6 + 1) + ", hoja " + (18 + 6 + 1 + 1 + 2));
answer(169, 12 - 7 + " y " + (12 - 7 - 3));
answer(172, (30 * 2) / 5 + 4 - 2 + " y " + ((30 * 3) / 5 - 4 + 2));
answer(174, 24 - (6 + 5 - 2) + " estándar y " + (24 + 2) + " piezas");
answer(182, 40 + 25 - 35 + " y " + (40 + 25 - 35 + 5));
answer(189, 12 * 60 - 630 + " minutos");
answer(191, (2 + 3 + 5 + 10) / 2 + " minutos");
answer(193, Math.ceil(78 / 25) + " y " + (78 % 25));
answer(196, "362" + ((3 + 6 * 2 + 2) % 10));
answer(201, 14 + 11 - 3);
answer(
  202,
  new Set(
    [
      ...Array.from({ length: 8 }, (_, i) => 1 + i),
      ...Array.from({ length: 7 }, (_, i) => 6 + i),
    ].filter((i) => ![3, 7].includes(i)),
  ).size,
);
answer(203, clock(15 * 60 + 50 + 10 * 60 + 25));
answer(204, 20 + 70 - (45 - 15));
answer(207, 8 + 6);
answer(208, 5 + 6 + " y " + (5 + 6 + 9));
answer(209, "ABC"[(14 - 1) % 3]);
answer(212, 35 + 58 + " a " + (44 + 58));
answer(217, clock(8 * 60 + 20 + 4 * 15));
assert.equal(
  Array.from({ length: 20 }, (_, n) => n)
    .filter((n) => 12 + n * 7 + 5 * Math.floor(n / 4) <= 90)
    .at(-1),
  9,
);
console.log({ decisiones: lot.length, expedientes: 25, checks, labelMeans });
