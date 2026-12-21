import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const online = process.argv.includes("--public"),
  url = online
    ? JSON.parse(fs.readFileSync("package.json")).homepage
    : "http://127.0.0.1:4193/radica/";
const b = await chromium.launch({ channel: "msedge" });
const folder = "output/playwright/42/";
fs.mkdirSync(folder, { recursive: true });
async function run(width, job) {
  const p = await b.newPage({
    viewport: { width, height: width === 390 ? 844 : 900 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (r.method() === "POST") errors.push("POST en modo prueba");
  });
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const shot = async (name) => {
    await p.waitForTimeout(220);
    await p.screenshot({
      path: folder + (online ? "web" : "dev") + width + "-" + name + ".png",
    });
  };
  try {
    await p.goto(url + "?prueba=1");
    await click("Empezar");
    await p.locator(".editor select").first().selectOption(String(job));
    await click("Usar solo en este dispositivo");
    await click("Entendido");
    if (job) await click("Oscuro");
    for (const [mode, n] of [
      ["Iniciar diagnóstico", 9],
      ["Iniciar rápido", 10],
      ["Iniciar profundo", 15],
      ["Iniciar integral", 20],
      ["Practicar habilidad", 5],
      ["Comenzar simulacro", 10],
    ]) {
      await click("Simulacros");
      await click(mode);
      const options = p.locator(".sheet .option");
      await options.first().waitFor();
      assert.equal(
        await p.locator(".radiButton,.theme42,.strip,nav").count(),
        0,
      );
      if (n === 9) {
        await click("Marcar");
        await click("Alta");
        await shot("diagnostico");
        if (width <= 900) {
          await click("Documento");
          await click("Pregunta");
        }
        await click("Preguntas · 0/9");
        await shot("mapa");
        await click("Continuar");
      }
      if (n === 15) {
        await shot("profundo");
        if (width <= 900) {
          await click("Documento");
          await shot("expediente");
          await click("Pregunta");
        }
      }
      for (let i = 0; i < n; i++) {
        if (i === 1) await click("Baja");
        await options.nth(i % 3).click();
        if (i + 1 < n) await click("Siguiente");
        if (i === 0 && n === 9) {
          await p.waitForTimeout(150);
          await p.reload();
          await p
            .getByText(/Diagnóstico · 2 de 9/)
            .first()
            .waitFor();
          await click("Anterior");
          await p.locator('.option[aria-pressed="true"]').waitFor();
          await click("Siguiente");
        }
      }
      await click("Entregar");
      if (n === 9) {
        await shot("entrega");
        await click("Revisar");
        await click("Entregar");
        await p.context().setOffline(true);
      }
      await click("Confirmar entrega");
      await p.locator(".result42").waitFor();
      if (n === 9) {
        await p.locator(".result42").scrollIntoViewIfNeeded();
        await shot("informe");
        await p.context().setOffline(false);
      }
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      assert.equal(await p.locator(".explain4").count(), n);
      if (n === 15) {
        await click("Consultar a Radi");
        await p.getByLabel("Pregunta a Radi").waitFor();
        await click("Cerrar");
      }
      console.log(width, mode, "OK");
      if (online && process.argv.includes("--smoke")) return;
    }
    await click("Simulacros");
    await p
      .getByRole("button", { name: /Repasar \d+ respuesta/ })
      .first()
      .click();
    for (let n = 0; n < 10; n++) {
      await p.locator(".sheet .option").first().click();
      if (
        await p.getByRole("button", { name: "Entregar", exact: true }).count()
      ) {
        await click("Entregar");
        break;
      }
      await click("Siguiente");
    }
    await click("Simulacros");
    await click("Reto en dupla");
    await click("5 casos");
    for (let i = 0; i < 5; i++) {
      await p.locator(".editor .option").first().click();
      await click("Listo para responder");
      await p.locator(".editor .option").nth(1).click();
      await click("Siguiente");
    }
    await p.getByText("Resultado de la ronda").waitFor();
    console.log(width, "Repaso, Dupla OK");
    assert.deepEqual(errors, []);
  } catch (e) {
    await shot("error");
    console.log(errors.slice(0, 3));
    throw e;
  } finally {
    await p.close();
  }
}
try {
  await Promise.all(
    (process.argv.includes("--smoke")
      ? [[390, 0]]
      : [
          [390, 0],
          [820, 1],
          [1366, 0],
        ]
    ).map((v) => run(...v)),
  );
} finally {
  await b.close();
}
