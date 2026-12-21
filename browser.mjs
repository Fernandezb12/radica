import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const dir = "output/playwright/";
fs.mkdirSync(dir, { recursive: true });
for (const channel of process.argv.slice(2)) {
  const browser = await (channel === "webkit" ? webkit : chromium).launch(
    channel === "webkit" ? {} : { channel },
  );
  try {
    const page = await browser.newPage();
    page.on("console", (m) => console.log(m.text().slice(0, 280)));
    page.on("response", (r) => {
      if (r.status() > 399) console.log(r.url(), r.status());
    });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    const click = async (s) =>
      page.getByRole("button", { name: s, exact: true }).first().click();
    const has = async (s) =>
      page.getByText(s, { exact: false }).first().waitFor();
    const capture = async (name) =>
      page.screenshot({ path: dir + name + ".png", fullPage: true });
    await page.goto(process.env.URL_RADICA || "http://127.0.0.1:5187/radica/");
    await has("Elige tu cargo");
    await page.evaluate(() => document.fonts.ready);
    for (let width of [1440, 1366, 768, 390, 360]) {
      await page.setViewportSize({ width, height: 850 });
      await capture(channel + width);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await page.keyboard.press("Tab");
    assert.ok(
      await page.evaluate(() => document.activeElement.tagName === "BUTTON"),
    );
    await page.locator(".job").first().click();
    await page.locator("summary").first().click();
    await has("Ejercicio guiado");
    await page.locator(".lab .option").first().click();
    await click("Comprobar");
    await click("Iniciar turno · 6 min");
    await click("Pregunta");
    await page.locator("form input").fill("3");
    await click("Registrar");
    await has("Corrección del expediente");
    await click("Siguiente");
    await page.reload();
    await has("Turno · 2");
    await page.setViewportSize({ width: 1366, height: 850 });
    await capture(channel + "turno");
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
    await page.locator("form input").fill("0187");
    await click("Registrar");
    await click("Entregar");
    await has("5 de 6");
    await click("Probar otro expediente");
    await page.locator(".option").first().click();
    await click("Entregar");
    await click("Progreso");
    await has("1 intento");
    await page.getByLabel("Estudiante local").selectOption("1");
    await click("Progreso");
    await has("0 intentos");
    await page.getByLabel("Cambiar ruta").selectOption("1");
    await page.locator("summary").first().click();
    await has("Ejercicio guiado");
    await page.locator(".lab .option").first().click();
    await click("Comprobar");
    await click("Iniciar turno · 6 min");
    await page.locator("form input").fill("2");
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
    await page.locator("form input").fill("21");
    await click("Registrar");
    await click("Siguiente");
    await click("Salón B de 22 y aviso en la entrada");
    await click("Entregar");
    await has("7 de 7");
    await click("Simulacros");
    await click("Iniciar diagnóstico");
    await page.locator(".option").first().click();
    await click("Marcar");
    await click("Siguiente");
    await page.reload();
    await has("Diagnóstico · 2");
    page.on("dialog", (d) => d.accept());
    await click("Entregar");
    await has("8 omitidas");
    await click("Simulacros");
    await page.clock.install();
    await page.getByLabel("Tiempo").selectOption("1");
    await click("Comenzar simulacro");
    await page.clock.fastForward(62000);
    await has("10 omitidas");
    await capture(channel + "informe");
    assert.deepEqual(errors, []);
    console.log(channel, "OK");
  } finally {
    await browser.close();
  }
}
