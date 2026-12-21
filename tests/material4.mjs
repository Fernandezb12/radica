import { readFileSync, writeFileSync } from "node:fs";
import { bank, pool } from "../bank.ts";
import { support } from "../academy/support.ts";
import { deep } from "../academy/deep.ts";
import { lessons, cards } from "../academy/material.ts";
import assert from "node:assert/strict";
const json = (n) =>
  JSON.parse(readFileSync("academy/aula/" + n + ".json", "utf8"));
const route = json("ruta"),
  course = json("curso_trd"),
  videos = json("videos"),
  images = json("manifest"),
  f = json("fichas");
assert.deepEqual(
  [
    bank.length,
    lessons.length,
    cards.length,
    deep.length,
    route.length,
    f.length,
    course.capitulos.length,
    videos.length,
    images.length,
  ],
  [300, 40, 100, 15, 11, 11, 9, 32, 24],
);
const refs = new Set([
  ...route.flatMap((u) => [u.videoInicial, ...u.apoyosOpcionales]),
  ...course.capitulos.map((c) => c.video),
]);
refs.delete("");
assert.equal(refs.size, 28);
for (const item of videos) {
  assert.ok(
    refs.has(item.id) || ["Pendiente", "Introducción"].includes(item.estado),
  );
  assert.ok(item.url.includes(item.idExterno));
  assert.equal(typeof item.idExterno, "string");
}
for (const q of [
  ...course.capitulos.map((c) => c.control),
  ...route.map((u) => u.practicaGuiada),
]) {
  assert.equal(new Set(q.opciones).size, 3);
  assert.ok(q.opciones[q.indiceCorrecto] && q.explicacion);
}
for (const u of route) {
  assert.ok(
    f.find((x) => x.id === u.casoIndependiente && x.unidad === u.unidad),
  );
  assert.ok(images.find((x) => x.id === u.figura));
}
for (const c of course.capitulos)
  assert.equal(videos.find((v) => v.id === c.video).idExterno, c.youtubeId);
for (const q of deep) assert.ok(q.options.every((o) => o.label && o.why));
let table = "ID,Cargo,Soporte,Presentación,Reservado\n";
for (const q of bank) {
  const s = support(q.id);
  table +=
    [
      "R" + q.id,
      ["407", "470", "Ambos"][q.route],
      s.type,
      s.headers[0] === "Referencia"
        ? s.rows.length
          ? "Contexto del enunciado por partes"
          : "Sin documento necesario"
        : "Datos estructurados",
      q.transfer ? "Sí" : "No",
    ].join(",") + "\n";
}
writeFileSync("SOPORTES_FASE_4.csv", table);
let md =
  "# Cobertura de la fase 4\n\n| Cargo | Unidades | Preguntas ordinarias | Reservas | Microlecciones | Tarjetas | Escenarios | Controles de Aula | Fichas | Capítulos TRD | Videos únicos |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n";
for (const j of [0, 1]) {
  const q = pool(j),
    topics = new Set(q.map((x) => x.unit)),
    us = route.filter((u) => u.rutas.includes(j ? "470" : "407"));
  const count = new Set([
    ...us
      .flatMap((u) => [u.videoInicial, ...u.apoyosOpcionales])
      .filter(Boolean),
    ...course.capitulos.map((x) => x.video),
  ]).size;
  md +=
    "| " +
    [
      j ? 470 : 407,
      topics.size,
      q.filter((x) => !x.transfer).length,
      q.filter((x) => x.transfer).length,
      lessons.filter((l) => topics.has(l.unit)).length,
      cards.filter((c) => topics.has(c.unit)).length,
      11,
      us.length,
      us.length,
      course.capitulos.length,
      count,
    ].join(" | ") +
    " |\n";
}
md +=
  "\nLos 150 casos compartidos y los 75 de cada especialidad forman 300 preguntas. Cada cargo tiene 225 elegibles. De las 52 reservas únicas hay 28 comunes. Los 15 escenarios previos, las 11 prácticas guiadas, los 9 controles de capítulos, las 11 fichas y las 15 decisiones de los cinco expedientes adicionales se contabilizan por separado. Los ejercicios de Radi no dan XP. Las siete estaciones comunes conservan el mismo identificador entre cargos.\n\n| Estación | Ficha | Cargo | Recursos |\n|---|---|---|---|\n";
for (const u of route)
  md +=
    "| " +
    [
      u.unidad,
      u.casoIndependiente,
      u.rutas.join(" y "),
      [...new Set([u.videoInicial, ...u.apoyosOpcionales])]
        .filter(Boolean)
        .join(", ") || "Ejemplo local",
    ].join(" | ") +
    " |\n";
md +=
  "\nEl curso en Archivo añade " +
  course.capitulos.map((c) => c.video).join(", ") +
  ". V02 se cuenta una vez. La matriz SOPORTES_FASE_4.csv clasifica los 300 casos. La tabla de datos estructurados se usa cuando se dispone de una planilla explícita. En el resto se desglosa el texto del caso sin inventar un documento externo.\n";
writeFileSync("COBERTURA_FASE_4.md", md);
console.log("Integridad de materiales OK");
