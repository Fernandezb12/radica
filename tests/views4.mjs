import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const channel = process.argv[2] ?? "chrome";
const b =
  channel === "webkit"
    ? await webkit.launch()
    : await chromium.launch({ channel });
const errors = [],
  url = "http://127.0.0.1:4193/radica/";
try {
  for (const w of process.argv.slice(3).map(Number)) {
    const p = await b.newPage({
      viewport: { width: w, height: w < 600 ? 866 : 956 },
      colorScheme: "dark",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => d.accept());
    p.setDefaultTimeout(6500);
    const click = (n) =>
      p.getByRole("button", { name: n, exact: true }).first().click();
    await p.goto(url);
    let theme = "light";
    async function snap(name) {
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.waitForTimeout(350);
      let over = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (over > 1) errors.push([w, name, theme, over]);
      await p.screenshot({
        path: "output/fase4/" + channel + w + theme + "-" + name + ".png",
      });
    }
    await snap("inicio");
    await click("Empezar");
    await snap("alta");
    await click("Usar solo en este dispositivo");
    for (theme of ["light", "dark"]) {
      if (theme === "dark") {
        await click("Mi perfil");
        await click("Editar perfil");
        await p.locator(".editor select").last().selectOption("dark");
        await click("Guardar cambios");
        await click("Hoy");
      }
      await snap("hoy");
      if (theme === "light") await click("Entendido");
      await click("Ver temas");
      await snap("aula");
      await p.locator(".station4").nth(1).click();
      await snap("archivo");
      await p.locator(".gate4").last().click();
      await snap("trd");
      await click("Preguntar a Radi");
      await click("Dame un ejemplo visual");
      await p.waitForTimeout(700);
      await snap("radi");
      await click("Cerrar");
      for (const name of [
        "Ruta",
        "Progreso",
        "Mi perfil",
        "Biblioteca",
        "Oficina",
        "Simulacros",
      ]) {
        await click(name);
        await snap(name);
      }
      await p
        .locator(".line")
        .filter({ hasText: "Reto en dupla" })
        .first()
        .click();
      await click("5 casos");
      await snap("dupla");
      await click("Hoy");
      await p.locator(".today .primary").first().click();
      if (
        w <= 700 &&
        (await p
          .getByRole("button", { name: "Pregunta", exact: true })
          .isVisible())
      )
        await click("Pregunta");
      await snap("pregunta");
      await p.locator(".option:visible").first().click();
      await snap("respuesta");
      for (let i = 0; i < 2; i++) {
        if (
          !(await p
            .getByRole("button", { name: "Siguiente", exact: true })
            .isVisible())
        )
          break;
        await click("Siguiente");
        if (w <= 700) await click("Pregunta");
        await p.locator(".option:visible").first().click();
      }
      await click("Entregar");
      await snap("informe");
    }
    console.log(channel, w, errors);
    await p.close();
  }
} finally {
  await b.close();
}
assert.deepEqual(errors, []);
