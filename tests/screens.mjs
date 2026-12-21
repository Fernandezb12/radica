import { chromium, webkit } from "playwright";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:4193/radica/";
mkdirSync("output/fase4", { recursive: true });
const channel = process.argv[2] || "chrome";
const browser =
  channel === "webkit"
    ? await webkit.launch()
    : await chromium.launch({ channel });
const errors = [];
try {
  for (const width of process.argv.slice(3).map(Number)) {
    const p = await browser.newPage({
      viewport: { width, height: width < 700 ? 844 : 930 },
      colorScheme: "light",
    });
    p.setDefaultTimeout(5500);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => d.accept());
    const click = (n) =>
      p.getByRole("button", { name: n, exact: true }).first().click();
    const snap = async (n) => {
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(300);
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow > 1) errors.push([n, width, overflow]);
      await p.screenshot({
        path: "output/fase4/" + channel + width + "-" + n + ".png",
      });
    };
    await p.goto(url);
    await p.getByText("Elige tu cargo").waitFor();
    await snap("inicio");
    await click("Empezar");
    await snap("crear");
    await click("Usar solo en este dispositivo");
    await p.getByText("Recibe una petición", { exact: true }).waitFor();
    await snap("hoy");
    await click("Empezar misión");
    if (width < 701) await click("Pregunta");
    await p.locator(".option").first().click();
    await snap("reto");
    await click("Entender mi respuesta");
    await snap("tutor");
    await p.keyboard.press("Escape");
    for (let i = 0; i < 2; i++) {
      await click("Siguiente");
      if (width < 701) await click("Pregunta");
      await p.locator(".option").first().click();
    }
    await click("Entregar");
    await snap("informe");
    for (const n of [
      "Ruta",
      "Oficina",
      "Biblioteca",
      "Simulacros",
      "Progreso",
      "Mi perfil",
    ]) {
      await click(n);
      await snap(n);
    }
    await click("Editar perfil");
    await p.locator(".editor select").last().selectOption("dark");
    await click("Guardar cambios");
    await snap("oscuro");
    await click("Simulacros");
    await p.locator(".line").filter({ hasText: "Reto en dupla" }).click();
    await click("5 casos");
    await snap("dupla");
    await click("Ruta");
    await p.locator(".stop button").nth(1).click();
    await click("Siguiente");
    await snap("ejemplo");
    await click("Mi perfil");
    await click("Cambiar perfil");
    await snap("recuperar");
    console.log(channel, width, errors);
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
