import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const c = await b.newContext(),
    p = await c.newPage();
  p.setDefaultTimeout(7000);
  await p.goto("http://127.0.0.1:4187/radica/#Cursos");
  await p.getByText("Microlecciones").waitFor();
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  p.on("requestfailed", (r) => console.log(r.url(), r.failure()));
  p.on("pageerror", (e) => console.log(e.message));
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  console.log(
    await p.evaluate(async () =>
      (await (await caches.open((await caches.keys())[0])).keys()).map(
        (r) => r.url,
      ),
    ),
  );
  await c.setOffline(true);
  await p.reload();
  await p.getByText("Microlecciones").waitFor();
  await p.locator("summary").first().click();
  await p.getByText("Resolver casos").first().click();
  await p.locator(".option").first().click();
  await p.reload();
  await p.getByText("Siguiente", { exact: true }).waitFor();
  await c.setOffline(false);
  assert.equal(
    await p.evaluate(async () => {
      const r = await navigator.serviceWorker.ready;
      await r.update();
      return (await caches.keys()).filter((k) => k.startsWith("radica-"))
        .length;
    }),
    1,
  );
  console.log(
    "OK · recarga profunda, lección offline, revisión de actualización",
  );
} finally {
  await b.close();
}
