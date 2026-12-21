import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(16000);
  const click = (n) =>
    p.getByRole("button", { name: n, exact: true }).first().click();
  await p.goto("http://127.0.0.1:4193/radica/");
  await click("Empezar");
  await click("Usar solo en este dispositivo");
  await click("Ver temas");
  await p.locator(".station4").nth(1).click();
  assert.equal(await p.locator("iframe").count(), 0);
  await click("▷ Ver video");
  const frame = p.frameLocator("iframe");
  await frame
    .getByRole("button", { name: /Play|Reproducir/i })
    .first()
    .click();
  await p.waitForTimeout(15000);
  const pos = await frame
    .locator("video")
    .first()
    .evaluate((m) => m.currentTime);
  console.log("Posición real", Math.floor(pos));
  await p.reload();
  await p.getByRole("button", { name: /Continuar desde/ }).waitFor();
  console.log("Reanudación ofrecida OK");
} finally {
  await b.close();
}
