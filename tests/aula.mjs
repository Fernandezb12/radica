import { chromium } from "playwright";
import assert from "node:assert/strict";
import route from "../academy/aula/ruta.json" with { type: "json" };
import course from "../academy/aula/curso_trd.json" with { type: "json" };
import videos from "../academy/aula/videos.json" with { type: "json" };
import manifest from "../academy/aula/manifest.json" with { type: "json" };
import fs from "node:fs";
const url = "http://127.0.0.1:4193/radica/",
  b = await chromium.launch({ channel: "chrome" });
const errors = [];
assert.equal(new Set(videos.map((v) => v.idExterno)).size, 32);
assert.equal(course.capitulos[5].video, "V02");
fs.mkdirSync("output/fase4", { recursive: true });
try {
  for (const width of [1366, 390]) {
    const p = await b.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => errors.push(e.message));
    const click = (n) =>
      p.getByRole("button", { name: n, exact: true }).first().click();
    const shot = async (name) => {
      await p.waitForTimeout(300);
      await p.evaluate(() => scrollTo(0, 0));
      await p.waitForTimeout(200);
      await p.screenshot({
        path: "output/fase4/" + width + "-" + name + ".png",
        fullPage: true,
        style:
          "header{position:relative!important}nav{position:static!important}@media(max-width:850px){nav{display:none!important}}",
      });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        name,
      );
    };
    const go = async (id) => {
      await p.goto(url + "#Aula/" + id);
      await p.waitForTimeout(65);
    };
    await p.goto(url);
    await click("Empezar");
    if (width === 390)
      await p.locator(".editor select").first().selectOption("1");
    await click("Usar solo en este dispositivo");
    await click("Ver temas");
    await p.locator(".station4").first().waitFor();
    assert.equal(await p.locator(".station4").count(), 9);
    await shot("aula");
    await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
    if (width === 1366) {
      const checks = await p.evaluate(
        async (list) =>
          Promise.all(
            list.map(async (path) => {
              const img = new Image();
              img.src = "./aula/" + path;
              await img.decode();
              return img.naturalWidth > 0;
            }),
          ),
        manifest.flatMap((f) => [
          f.png,
          ...f.webp.map((x) => x.src),
          f.animacion.src,
        ]),
      );
      assert.equal(checks.filter(Boolean).length, 120);
    }
    await p.context().setOffline(true);
    for (const [i, u] of route.entries()) {
      if (!u.rutas.includes(width === 390 ? "470" : "407")) continue;
      await go(u.id);
      await click("Ver ejemplo →");
      await click("Paso →");
      if (i === 3) await shot("cajas");
      await click("Empezar práctica guiada →");
      if (i === 1) await shot("guiada");
      const choose = (n) => p.locator(".quiz4 .option").nth(n).click();
      await choose((u.practicaGuiada.indiceCorrecto + 1) % 3);
      await click("Reintentar");
      await choose(u.practicaGuiada.indiceCorrecto);
      await click("Abrir caso independiente");
      await click("Ampliar original ↗");
      await p.locator("dialog img").evaluate((img) => img.decode());
      await click("Cerrar");
      if (width === 390) await click("Pregunta");
      await choose([1, 0, 2, 0, 1, 2, 1, 0, 2, 1, 0][i]);
      if (i === 1) await shot("resultado");
      await click("Comprobar aprendizaje");
      await click("Finalizar estación");
      await p.getByText("Estación dominada").waitFor();
    }
    console.log(width, "estaciones OK");
    await go(course.capitulos[0].id);
    for (const c of course.capitulos) {
      await p
        .getByRole("heading", { name: c.titulo, level: 2, exact: true })
        .waitFor();
      if (c.posicion === 1) await shot("trd");
      await click("Terminé la lectura");
      await p.locator(".quiz4 .option").nth(c.control.indiceCorrecto).click();
      if (c.posicion === 6) await p.reload();
      await click(c.posicion === 9 ? "Volver a Archivo" : "Siguiente capítulo");
    }
    await go(course.capitulos[0].id);
    await p.getByText("9 de 9 capítulos").waitFor();
    await p.reload();
    await p.getByText("9 de 9 capítulos").waitFor();
    console.log(width, "TRD sin red OK");
    await p.context().close();
  }
} finally {
  console.log(errors.slice(0, 4));
  await b.close();
}
assert.deepEqual(errors, []);
