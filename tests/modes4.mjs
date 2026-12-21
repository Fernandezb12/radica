import { chromium } from "playwright";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:4193/radica/",
  b = await chromium.launch({ channel: "msedge" });
const problems = [];
try {
  const p = await b.newPage({ viewport: { width: 390, height: 860 } });
  p.setDefaultTimeout(7500);
  p.on("pageerror", (e) => problems.push(e.message));
  p.on("dialog", (d) => d.accept());
  const click = (n) =>
    p.getByRole("button", { name: n, exact: true }).first().click();
  await p.goto(url);
  await click("Empezar");
  await click("Usar solo en este dispositivo");
  await click("Entendido");
  for (const [name, n] of [
    ["Iniciar rápido", 10],
    ["Iniciar profundo", 15],
    ["Iniciar integral", 20],
    ["Practicar habilidad", 5],
  ]) {
    await click("Simulacros");
    await click(name);
    await p.locator(".option:visible").first().click();
    await click("Siguiente");
    await p.reload();
    await p
      .getByText("2 de " + n)
      .first()
      .waitFor();
    assert.equal(await p.locator(".radiButton,.understand").count(), 0);
    await p.evaluate(() => (location.hash = "Ruta"));
    await p.getByText(/Las ayudas estarán/).waitFor();
    await p.getByRole("button", { name: /Continuar ·/ }).click();
    await click("Entregar");
    await click("Confirmar entrega");
    await p
      .getByText(new RegExp(n - 1 + " sin responder"))
      .first()
      .waitFor();
    console.log(name, "OK");
  }
  await click("Progreso");
  await p.getByText("Profundo ·", { exact: false }).first().waitFor();
  await click("Hoy");
  await click("Preguntar a Radi");
  await p
    .getByLabel("Pregunta a Radi")
    .fill("¿Qué dice la ley 594 sobre archivo?");
  await click("Enviar");
  await p.locator(".thread4 section").first().waitFor();
  await p.locator(".thread4 summary").filter({ hasText: "Fuentes" }).click();
  await p.locator(".thread4 a").first().waitFor();
  await click("Cerrar");
  assert.deepEqual(problems, []);
} finally {
  console.log(problems.slice(0, 3));
  await b.close();
}
