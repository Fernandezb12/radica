import { chromium } from "playwright";
import assert from "node:assert/strict";
import { init } from "../state.ts";
import { AxeBuilder } from "@axe-core/playwright";
const url = "http://127.0.0.1:4193/radica/";
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 1366, height: 900 },
});
const p = await context.newPage(),
  issues = [],
  errors = [];
const button = (n) => p.getByRole("button", { name: n, exact: true }).first(),
  click = (n) => button(n).click(),
  has = (t) => p.getByText(t, { exact: false }).first().waitFor();
const audit = async (n) => {
  await p.waitForTimeout(400);
  const r = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  for (const v of r.violations)
    issues.push([
      n,
      v.id,
      v.nodes[0].target.join(" "),
      v.nodes[0].failureSummary.slice(-165),
    ]);
};
p.on("pageerror", (e) => errors.push(e.message));
p.on("dialog", (d) => d.accept());
p.on("request", (r) => {
  if (r.url().startsWith("http") && !r.url().startsWith(url))
    errors.push("Petición inesperada");
});
p.setDefaultTimeout(8000);
try {
  await p.goto(url);
  await has("Elige tu cargo");
  await audit("inicio");
  await click("Empezar");
  await audit("crear");
  await click("Usar solo en este dispositivo");
  await has("Recibe una petición");
  await audit("hoy");
  await click("Ruta");
  await audit("ruta");
  await p.locator(".stop button").nth(1).click();
  await click("Siguiente");
  await click("Siguiente");
  await p.locator(".option").first().click();
  await click("Comprobar");
  await click("Siguiente");
  await click("Resolver caso");
  assert.equal(await p.getByText("Pista del tutor").count(), 0);
  await p.locator(".option").first().click();
  await click("Entregar");
  await click("Progreso");
  await has("Transferencia ·");
  await audit("progreso");
  await click("Oficina");
  await click("Iniciar turno · 6 min");
  await p.locator("form input").fill("2");
  await click("Registrar");
  await click("Siguiente");
  for (const t of [
    "Radicar ahora con 0187",
    "Archivo",
    "Está en revisión. Consulta aquí con el 0187.",
    "Cantidad de anexos",
  ]) {
    await click(t);
    await click("Siguiente");
  }
  await click("Solo pendientes");
  await click("Hora ↑");
  await p.locator("form input").fill("0187");
  await click("Registrar");
  await click("Entregar");
  await has("6 de 6");
  await click("Oficina");
  await p.getByLabel("Cambiar cargo").selectOption("1");
  await click("Iniciar turno · 6 min");
  await p.locator("form input").fill("2");
  await click("Registrar");
  await click("Siguiente");
  for (const t of [
    "Radicar ahora con 0187",
    "Archivo",
    "Está en revisión. Consulta aquí con el 0187.",
    "Devolver y anotar hora y ausencia",
  ]) {
    await click(t);
    await click("Siguiente");
  }
  await p.locator("form input").fill("21");
  await click("Registrar");
  await click("Siguiente");
  await click("Salón B de 22 y aviso en la entrada");
  await click("Entregar");
  await has("7 de 7");
  console.log("Turnos OK");
  await click("Simulacros");
  await click("Iniciar diagnóstico");
  await p.locator(".option").first().click();
  await click("Marcar");
  await click("Ruta");
  await has("Las ayudas estarán disponibles");
  assert.equal(await p.locator(".understand").count(), 0);
  await p.getByRole("button", { name: /Continuar ·/ }).click();
  await click("Siguiente");
  await p.reload();
  await has("Diagnóstico · 2");
  await click("Entregar");
  await has("8 omitidas");
  await p
    .locator("details")
    .filter({ hasText: "Omitida" })
    .first()
    .locator(".understand")
    .click();
  await has("Cómo abordar la pregunta");
  await p.keyboard.press("Escape");
  await p.waitForFunction(() =>
    document.activeElement.classList.contains("understand"),
  );
  await click("Simulacros");
  await p.locator(".line").filter({ hasText: "Reto en dupla" }).click();
  await click("5 casos");
  const qs = new Set();
  for (let i = 0; i < 5; i++) {
    const q = await p.locator(".editor p").first().innerText();
    qs.add(q);
    await p.locator(".option").first().click();
    assert.equal(await p.locator(".option").count(), 0);
    assert.equal(await p.getByText("Mejor respuesta").count(), 0);
    await click("Listo para responder");
    assert.equal(await p.locator(".editor p").first().innerText(), q);
    await p.locator(".option").last().click();
    await click("Siguiente");
  }
  assert.equal(qs.size, 5);
  await click("Revancha");
  await has("Participante 2");
  console.log("Diagnóstico y dupla OK");
  await click("Mi perfil");
  await click("Cambiar perfil");
  const old = init();
  old.people.forEach((x, i) => {
    x.job = i;
    x.chosen = true;
    x.history.push({
      job: i,
      mode: "Caso",
      id: 0,
      time: 44,
      answer: 2,
      sure: false,
    });
  });
  await p
    .locator("input[type=file]")
    .setInputFiles({
      name: "prev.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(old)),
    });
  await has("Importar Sol");
  await has("Importar Luna");
  await p.getByRole("button", { name: /Importar Río/ }).click();
  await click("Mi perfil");
  await click("Historial anterior");
  await has("Caso · R0");
  await click("Progreso");
  await has("Todavía sin datos");
  await click("Mi perfil");
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    click("Exportar progreso"),
  ]);
  await click("Cambiar perfil");
  await p.locator("input[type=file]").setInputFiles(await download.path());
  await has("Importar Río");
  console.log("Importación y copia OK");
  await click("Simulacros");
  await p.clock.install();
  await p.getByLabel("Tiempo").selectOption("1");
  await click("Comenzar simulacro");
  await has("Simulacro · 1");
  await context.setOffline(true);
  await p.reload();
  await has("Simulacro · 1");
  await p.clock.fastForward(63000);
  await has("10 omitidas");
  await click("Progreso");
  assert.equal(
    await p.locator(".line").filter({ hasText: "Simulacro" }).count(),
    1,
  );
  await context.setOffline(false);
  console.log("Reloj, offline, historial OK");
  assert.deepEqual(errors, []);
  assert.deepEqual(issues, []);
} finally {
  console.log("axe", JSON.stringify(issues));
  await browser.close();
}
