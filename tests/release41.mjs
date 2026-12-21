import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const web = process.argv.includes("--public");
const url = web
  ? JSON.parse(fs.readFileSync("package.json", "utf8")).homepage
  : "http://127.0.0.1:4193/radica/";
const directory = "output/playwright/publicacion/";
fs.mkdirSync(directory, { recursive: true });
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({
    viewport: { width: 1366, height: 930 },
    hasTouch: true,
  });
  p.setDefaultTimeout(15000);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const fail = [];
  p.on("pageerror", (e) => fail.push(e.message));
  p.on("request", (r) => {
    if (
      r.url().includes("generativelanguage") ||
      r.url().includes("/api/radica")
    )
      fail.push("unexpected API");
  });
  const shot = async (name) => {
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(280);
    await p.screenshot({
      path: directory + (web ? "web" : "local") + "-" + name + ".png",
      fullPage: true,
      style:
        "header{position:relative!important}@media(max-width:950px){.app nav{display:none!important}}",
    });
  };
  await p.goto(url, { waitUntil: "domcontentloaded" });
  console.log(
    url,
    await p.locator("script[type=module]").first().getAttribute("src"),
  );
  await p.locator(".brand img").evaluate((el) => el.decode());
  await click("Empezar");
  await click("Usar solo en este dispositivo");
  await click("Entendido");
  await click("Mi perfil");
  await p
    .getByText(/Radica 4.2/)
    .first()
    .waitFor();
  await p
    .getByText(web ? /Sitio en línea/ : /Servidor y base local conectados/)
    .first()
    .waitFor();
  await shot("perfil");
  await click("Simulacros");
  await p.locator(".grid41").waitFor();
  for (const width of [1366, 1024, 768, 390, 320, 1440]) {
    await p.setViewportSize({ width, height: 860 });
    await p.waitForTimeout(180);
    const layout = await p.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll(".mode41 img")].map((img) =>
          img.decode(),
        ),
      );
      const cards = [...document.querySelectorAll(".mode41>.panel")].map((el) =>
        el.getBoundingClientRect(),
      );
      const cols = cards[0].top === cards[1].top ? 2 : 1;
      return [
        cards.length,
        cols,
        document.documentElement.scrollWidth - innerWidth,
        ...cards.slice(cols).map((r, i) => Math.round(r.top - cards[i].bottom)),
      ];
    });
    console.log(width, layout.join(" "));
    assert.equal(layout[0], 8);
    assert(layout[2] <= 1);
    assert(layout.slice(3).every((g) => g === (layout[1] === 2 ? 20 : 16)));
    if ([390, 1366].includes(width)) await shot("simulacros" + width);
  }
  await click("Hoy");
  await click("Ver temas");
  await p.locator(".station4").first().click();
  await p.getByText("Llega una solicitud").waitFor();
  await shot("ventanilla");
  await click("Siguiente");
  await click("Radicado");
  await click("Siguiente");
  await p.locator(".case41 input").fill("100");
  await click("Comprobar número");
  await click("Ver demostración resuelta");
  await p
    .locator('img[src*="Ventanilla.webp"]')
    .evaluate((img) => img.decode());
  await p.waitForFunction(
    () => !!navigator.serviceWorker.controller,
    undefined,
    { timeout: 60000 },
  );
  await p.context().setOffline(true);
  await p.reload();
  await p.locator(".brand img").evaluate((el) => el.decode());
  await p.locator(".sync").waitFor();
  assert.deepEqual(fail, []);
  console.log("Perfil, ilustraciones, ejercicio y recarga offline OK");
} finally {
  await b.close();
}
