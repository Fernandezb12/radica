import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const url = "http://127.0.0.1:4193/radica/";
async function open(width = 1366, context) {
  const p = await (
    context ?? (await browser.newContext({ viewport: { width, height: 880 } }))
  ).newPage();
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => console.log("Error", e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto(url);
  await p.waitForSelector("main");
  return {
    p,
    b: (n) => p.getByRole("button", { name: n, exact: true }).first(),
    click: (n) =>
      p.getByRole("button", { name: n, exact: true }).first().click(),
    has: (n) => p.getByText(n, { exact: false }).first().waitFor(),
  };
}
try {
  const a = await open(),
    b = await open(390);
  await a.click("Empezar");
  await a.p.getByLabel("Usuario", { exact: true }).fill("usr" + Date.now());
  await a.click("Crear y sincronizar");
  await a.has("Guardado en el servidor de este PC");
  console.log("Alta OK");
  for (let i = 0; i < 10; i++) {
    await a.p.reload();
    await a.has("Guardado en el servidor de este PC");
  }
  const t = await open(1366, a.p.context());
  await t.has("Guardado en el servidor de este PC");
  await a.p.waitForFunction(() => !!navigator.serviceWorker.controller);
  await a.p.context().setOffline(true);
  a.p.on("requestfailed", (r) =>
    console.log("fallo", new URL(r.url()).pathname),
  );
  await a.click("Ver temas");
  await a.p.locator(".station4").nth(3).click();
  await a.click("Ver ejemplo →");
  await a.click("Hoy");
  await a.click("Empezar misión");
  await a.click("Favorito");
  for (let i = 0; i < 3; i++) {
    if (i) await a.click("Siguiente");
    await a.p.locator(".option:visible").first().click();
  }
  await a.click("Entregar");
  await a.p.reload();
  await a.p.waitForTimeout(400);
  await a.has("de 3 aciertos");
  await a.p.context().setOffline(false);
  await a.has("Guardado en el servidor de este PC");
  await a.click("Mi perfil");
  await a.click("Continuar en otro dispositivo");
  const code = await a.p.locator("code").innerText();
  await b.click("Entrar");
  await b.p.locator("input[type=password]").fill(code);
  await b.click("Solicitar vínculo");
  await b.has("Comprueba que");
  await a.has("Confirmar vínculo");
  const pin = await b.p.locator(".notice b").innerText();
  assert.ok((await a.p.locator(".notice").innerText()).includes(pin));
  await a.click("Confirmar vínculo");
  await b.has("Guardado en el servidor de este PC");
  await b.has("Inventario · Ver un ejemplo");
  await b.click("Progreso");
  await b.has("Misión ·");
  await b.has("Favoritos · 1");
  assert.equal(await b.p.getByText(/Misión · /).count(), 1);
  console.log("Recargas, dos pestañas, sin red, vínculo e historial OK");
  await t.p.close();
  await Promise.all(
    [a, b].map(async (x) => {
      await x.p.context().setOffline(true);
      await x.click("Simulacros");
      await x.click(x === a ? "Iniciar diagnóstico" : "Comenzar simulacro");
      await x.p.locator(".option:visible").first().click();
      await x.click("Entregar");
      await x.click("Progreso");
      await x.has(x === a ? "Diagnóstico ·" : "Simulacro ·");
    }),
  );
  await b.p.route("**/api/radica", (r) => r.fulfill({ status: 503 }));
  await b.p.context().setOffline(false);
  await b.has("Necesita revisión");
  await b.p.unroute("**/api/radica");
  for (const x of [a, b]) {
    await x.p.context().setOffline(false);
    await x.click("Mi perfil");
    await x.click("Sincronizar ahora");
    await x.has("Guardado en el servidor de este PC");
  }
  await a.click("Sincronizar ahora");
  await a.has("Guardado en el servidor de este PC");
  for (const x of [a, b]) {
    await x.click("Progreso");
    await x.has("Simulacro ·");
    await x.has("Diagnóstico ·");
    assert.equal(
      await x.p
        .locator(".line")
        .filter({ hasText: /Misión ·|Simulacro ·|Diagnóstico ·/ })
        .count(),
      3,
    );
  }
  console.log("Cambios distintos y caída del servicio OK");
  await a.click("Mi perfil");
  await a.click("Mostrar código privado");
  const secret = await a.p.locator("code").innerText();
  await a.click("Ya lo guardé");
  const c = await open();
  await c.click("Entrar");
  await c.p.locator("input[type=password]").fill(secret);
  await c.click("Recuperar perfil");
  await c.has("Tu nuevo código privado");
  assert.notEqual(await c.p.locator("code").innerText(), secret);
  await c.click("Ya lo guardé");
  await c.click("Progreso");
  await c.has("Misión ·");
  await c.click("Mi perfil");
  await c.click("Cambiar perfil");
  await c.click("Crear mi perfil");
  await c.p.locator(".editor select").first().selectOption("1");
  await c.p.context().setOffline(true);
  await c.p.getByLabel("Usuario", { exact: true }).fill("usr" + Date.now());
  await c.click("Crear y sincronizar");
  await c.has("Pendiente de conexión");
  await c.p.context().setOffline(false);
  await c.has("Guardado en el servidor de este PC");
  await c.click("Progreso");
  await c.has("Todavía sin datos");
  assert.equal(await c.p.getByText("Misión ·", { exact: false }).count(), 0);
  await c.click("Mi perfil");
  await c.click("Cambiar perfil");
  await c.has("470 · 0 respuestas");
  await c.p.locator("button.option").filter({ hasText: "407" }).click();
  await c.click("Progreso");
  await c.has("Misión ·");
  console.log("Alta sin red y perfiles homónimos independientes OK");
  await a.click("Sincronizar ahora");
  await a.has("Necesita revisión");
  console.log("Rotación y revocación OK");
} finally {
  await browser.close();
}
