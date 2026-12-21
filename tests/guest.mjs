import { chromium } from "playwright";
import assert from "node:assert/strict";
import jsQR from "jsqr";
const browser = await chromium.launch({ channel: "chrome" });
const url = "http://127.0.0.1:4193/radica/";
try {
  const a = await browser.newPage(),
    b = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const click = (p, name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  for (const p of [a, b]) {
    p.setDefaultTimeout(12000);
    p.on("dialog", (d) => d.accept());
  }
  await a.goto(url);
  await click(a, "Empezar");
  await a.getByLabel("Usuario", { exact: true }).fill("usr" + Date.now());
  await click(a, "Crear y sincronizar");
  await a
    .getByText("Guardado en el servidor de este PC", { exact: true })
    .first()
    .waitFor();
  await a.getByText("Tarjetas de memoria", { exact: true }).click();
  await click(a, "Revelar respuesta");
  await a.locator(".card select").selectOption("7");
  await click(a, "Lo recordé");
  await a
    .getByText("Guardado en el servidor de este PC", { exact: true })
    .first()
    .waitFor();
  await click(a, "Mi perfil");
  await click(a, "Continuar en otro dispositivo");
  const pixels = await a
    .locator(".notice svg")
    .first()
    .evaluate(async (svg) => {
      const image = new Image();
      image.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(svg));
      await image.decode();
      const c = document.createElement("canvas");
      c.width = c.height = 480;
      const ctx = c.getContext("2d");
      ctx.drawImage(image, 0, 0, 480, 480);
      return Array.from(ctx.getImageData(0, 0, 480, 480).data);
    });
  const read = jsQR(new Uint8ClampedArray(pixels), 480, 480);
  assert.ok(
    read &&
      read.data === url + "#vincular=" + (await a.locator("code").innerText()),
  );
  await b.goto(read.data);
  await b.getByLabel(/Sesión temporal/).check();
  assert.ok(b.url() === url + "#Perfiles");
  await click(b, "Solicitar vínculo");
  await click(a, "Confirmar vínculo");
  await b
    .getByText(/Sesión temporal · Guardado en el servidor de este PC/)
    .first()
    .waitFor();
  await click(b, "Mi perfil");
  assert.equal(await b.getByText("Mostrar código privado").count(), 0);
  await click(b, "Cerrar sesión temporal");
  await b.getByText("Elige tu cargo").waitFor();
  await b.reload();
  await b.getByText("Elige tu cargo").waitFor();
  const count = await b.evaluate(async () => {
    const req = (r) => new Promise((ok) => (r.onsuccess = () => ok(r.result)));
    const db = await req(indexedDB.open("radica-academia-v3"));
    return req(db.transaction("profiles").objectStore("profiles").count());
  });
  assert.equal(count, 0);
  console.log("Tarjeta, lectura QR, saneamiento de URL y sesión temporal OK");
} finally {
  await browser.close();
}
