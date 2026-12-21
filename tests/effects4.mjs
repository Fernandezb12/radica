import { chromium } from "playwright";
import assert from "node:assert/strict";
import manifest from "../academy/aula/manifest.json" with { type: "json" };
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  p.setDefaultTimeout(8000);
  const click = (n) =>
    p.getByRole("button", { name: n, exact: true }).first().click();
  await p.goto("http://127.0.0.1:4193/radica/");
  await click("Empezar");
  await click("Usar solo en este dispositivo");
  await click("Entendido");
  await p.reload();
  await p.getByRole("button", { name: "¿Cómo funciona?" }).waitFor();
  await click("Mi perfil");
  await click("Editar perfil");
  assert.equal(await p.getByLabel("Activar sonidos").isChecked(), false);
  await p.getByLabel("Activar sonidos").check();
  await p.getByLabel("Volumen").fill("0.1");
  await click("Guardar cambios");
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await p.context().setOffline(true);
  await p.reload();
  const result = await p.evaluate(async (files) => {
    const context = new AudioContext();
    const sounds = await Promise.all(
      ["acierto", "mision", "logro"].map(async (n) => {
        const audio = await context.decodeAudioData(
          await (await fetch("./aula/sonidos/" + n + ".wav")).arrayBuffer(),
        );
        return audio.duration;
      }),
    );
    await context.close();
    for (const f of files) {
      const buf = await (
        await fetch("./aula/" + f.animacion.src)
      ).arrayBuffer();
      const decoder = new ImageDecoder({ data: buf, type: "image/webp" });
      await decoder.tracks.ready;
      if (decoder.tracks.selectedTrack.frameCount < 2) throw Error(f.id);
      decoder.close();
    }
    return sounds;
  }, manifest);
  assert.ok(result.every((n) => n > 0));
  await click("Hoy");
  await click("Ver temas");
  await p.locator(".station4").first().click();
  await p.waitForFunction(
    () => !!document.querySelector('img[src*="colibri/ventanilla"]'),
  );
  await p.emulateMedia({ reducedMotion: "reduce" });
  await click("Ruta");
  await click("Ver temas");
  await p.locator(".station4").nth(1).click();
  assert.equal(await p.locator('img[src*="animaciones"]').count(), 0);
  await p.waitForTimeout(600);
  assert.ok(
    await p
      .locator("img.bird41:visible")
      .first()
      .evaluate((e) => e.naturalWidth > 0),
  );
  console.log(
    "Audio local, 24 animaciones, guía, ahorro de movimiento y alta densidad OK",
  );
} finally {
  await browser.close();
}
