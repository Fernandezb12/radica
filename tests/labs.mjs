import { chromium } from "playwright";
import assert from "node:assert/strict";
import { init } from "../state.ts";
const b = await chromium.launch({ channel: "chrome" });
const url = "http://127.0.0.1:4193/radica/";
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(6000);
  const old = init();
  old.people.forEach((x, i) => {
    x.job = i;
    x.chosen = true;
    x.history.push({
      job: i,
      mode: "Caso",
      id: 0,
      time: 44,
      answer: 2,
      sure: false,
    });
  });
  await p.goto(url + "index.html");
  await p.waitForSelector("main");
  await p.evaluate(async (old) => {
    const req = (r) =>
      new Promise((ok, no) => {
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
      });
    const db = await req(indexedDB.open("keyval-store"));
    await req(
      db
        .transaction("keyval", "readwrite")
        .objectStore("keyval")
        .put(old, "radica"),
    );
    db.close();
  }, old);
  await p.goto(url + "icon.svg");
  for (let i = 0; i < 2; i++) {
    await p.evaluate(
      () =>
        new Promise((ok, no) => {
          let r = indexedDB.deleteDatabase("radica-academia-v3");
          r.onsuccess = () => ok();
          r.onerror = no;
          r.onblocked = no;
        }),
    );
    await p.goto(url);
    await p.waitForSelector("main");
    await p.reload();
    await p.waitForSelector("main");
    const result = await p.evaluate(async () => {
      const req = (r) =>
        new Promise((ok) => (r.onsuccess = () => ok(r.result)));
      const db = await req(indexedDB.open("radica-academia-v3"));
      const backup = await req(
        db.transaction("settings").objectStore("settings").get("phase2"),
      );
      const profiles = await req(
        db.transaction("profiles").objectStore("profiles").getAll(),
      );
      db.close();
      return {
        backup,
        count: profiles.length,
        local: profiles.every((x) => !x.cloud),
      };
    });
    assert.deepEqual(result, { backup: old, count: 3, local: true });
    if (!i) await p.goto(url + "icon.svg");
  }
  console.log("Migración, recarga y restauración OK");
  const click = (n) =>
    p.getByRole("button", { name: n, exact: true }).first().click();
  const lab = (n) =>
    p.locator("summary").filter({ hasText: n }).first().click();
  await click("Oficina");
  await lab("Inventario");
  await p.locator('.demo [aria-label="Saldo esperado"]').fill("31");
  await p.getByLabel("Explicar la diferencia").selectOption("less");
  await click("Verificar conteo");
  await p
    .getByText(/Faltan dos/)
    .first()
    .waitFor();
  await lab("Redacción");
  assert.equal(await p.getByText(/Debe quedar/).count(), 0);
  for (const [name, answer] of [
    ["Destinatario", "Archivo"],
    ["Anexo", "Plano"],
  ]) {
    await p.getByRole("checkbox", { name: new RegExp(name) }).check();
    await p.getByLabel("Corregir " + name).fill(answer);
  }
  await click("Comprobar oficio");
  assert.equal(await p.getByText("✓ Correcto", { exact: true }).count(), 4);
  await click("Otro oficio");
  await p.getByText(/Asunto · Pedido/).waitFor();
  await lab("Sistemas");
  await click("Se rompe la asociación");
  await click("Filas completas");
  await p.getByLabel("Cambiar cargo").selectOption("1");
  await lab("Logística");
  await p.getByLabel("Paquetes", { exact: true }).fill("4");
  await click("Comprobar estimación");
  await p
    .getByText(/Sobran 10/)
    .first()
    .waitFor();
  await click("Otro cálculo");
  await p.getByLabel("Paquetes", { exact: true }).fill("3");
  await click("Comprobar estimación");
  await p
    .getByText(/Sobran 0/)
    .first()
    .waitFor();
  await lab("Calidad");
  for (const [i, index] of [2, 4, 1, 3].entries())
    await p
      .locator(".demo")
      .filter({ hasText: "Comprobar PHVA" })
      .locator("select")
      .nth(i)
      .selectOption({ index });
  await click("Comprobar PHVA");
  await p
    .getByText(/85 %.*5 puntos porcentuales/)
    .first()
    .waitFor();
  await click("Progreso");
  await p.getByText("Todavía sin datos").first().waitFor();
  console.log("Cinco laboratorios sin puntaje OK");
} finally {
  await b.close();
}
