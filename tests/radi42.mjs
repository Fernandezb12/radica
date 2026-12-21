import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const web = process.argv.includes("--public");
const url = web
  ? JSON.parse(fs.readFileSync("package.json", "utf8")).homepage
  : "http://127.0.0.1:4193/radica/";
const browser = await chromium.launch({ channel: "msedge" });
try {
  for (const [width, job] of [
    [1366, 0],
    [390, 1],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const shot = (name) =>
      p.screenshot({
        path:
          "output/playwright/publicacion/" +
          (web ? "web" : "dev") +
          "-" +
          name +
          width +
          ".png",
      });
    await p.goto(url);
    await p.locator(".radi43").evaluate((img) => img.decode());
    await shot("portada");
    await click("Empezar");
    if (job) await p.locator(".editor select").first().selectOption("1");
    await p.getByLabel("Nombre visible en tu perfil").fill("Sol");
    await click("Usar solo en este dispositivo");
    await click("Entendido");
    await click("Oscuro");
    await p.waitForFunction(
      () => document.documentElement.dataset.theme === "dark",
    );
    await p.waitForTimeout(550);
    await shot("inicio");
    await click("Ver pista");
    await p.getByRole("note").first().waitFor();
    await click("Ruta");
    await p.locator(".intro42 .row button").nth(job).click();
    await p.waitForTimeout(400);
    await shot("ruta");
    await click("Completar y continuar");
    await click("Hoy");
    await p.locator(".intro42").waitFor({ state: "hidden" });
    await click("Claro");
    await click("Preguntar a Radi");
    const inp = p.getByLabel("Pregunta a Radi");
    const hint = p.getByText("Explícame este tema", { exact: true });
    await hint.waitFor();
    for (const q of [
      "¿Qué hace un auxiliar en mi cargo?",
      "¿Qué es una TRD?",
    ]) {
      await inp.fill(q);
      assert.equal(await hint.count(), 0);
      await click("Enviar");
      await p
        .locator(".thread4 section")
        .nth(q.includes("TRD") ? 1 : 0)
        .waitFor();
      assert.equal(await hint.count(), 0);
    }
    const replies = await p.locator(".thread4 section").allTextContents();
    console.log(
      width,
      replies.map((t) => t.slice(0, 95)),
    );
    assert.notEqual(replies[0], replies[1]);
    await shot("radi");
    await click("Limpiar chat");
    await hint.waitFor();
    assert.equal(await p.locator(".thread4 section").count(), 0);
    await click("Cerrar");
    for (const w of [320, 390, 768, 1366]) {
      await p.setViewportSize({ width: w, height: 860 });
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        String(w),
      );
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
