import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
// El servidor aleatorio solo entrega el paquete compilado. Ningún dato del navegador habitual.
let version = 1;
const server = createServer((req, res) => {
  const path = req.url.slice(8) || "index.html";
  if (
    !req.url.startsWith("/radica/") ||
    !/^(assets\/|colibri\/|aula\/(?:webp\/|png\/|animaciones\/|sonidos\/)?)?[\w.-]+$/.test(
      path,
    ) ||
    path.startsWith(".")
  ) {
    res.writeHead(404);
    return res.end();
  }
  try {
    const file = readFileSync("dist/" + path);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Type",
      {
        js: "application/javascript",
        html: "text/html; charset=utf-8",
        css: "text/css",
        svg: "image/svg+xml",
        woff2: "font/woff2",
      }[path.split(".").at(-1)] || "application/octet-stream",
    );
    res.end(
      path === "sw.js"
        ? file
            .toString()
            .replace("radica-academy-", "radica-academy-" + version + "-")
        : file,
    );
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const url = "http://127.0.0.1:" + server.address().port + "/radica/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const ctx = await browser.newContext(),
    p = await ctx.newPage();
  p.setDefaultTimeout(9000);
  await p.goto(url);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await click("Empezar");
  await click("Usar solo en este dispositivo");
  await click("Empezar misión");
  await p.locator(".option").first().click();
  await click("Siguiente");
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const deep = p.url();
  version = 2;
  await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    await reg.update();
  });
  await p.waitForFunction(
    async () => !!(await navigator.serviceWorker.ready).waiting,
  );
  assert.equal(p.url(), deep);
  await p.close();
  const q = await ctx.newPage();
  await q.goto(url + "icon.svg");
  await q.waitForFunction(
    async () =>
      (await caches.keys()).length === 1 &&
      (await caches.keys())[0].startsWith("radica-academy-2-"),
  );
  await new Promise((resolve) => server.close(resolve));
  assert.equal(server.listening, false);
  await ctx.setOffline(true);
  await q.goto(deep);
  await q.getByText("Misión · 2", { exact: false }).first().waitFor();
  assert.ok(
    await q.evaluate(async () =>
      (await (await caches.open((await caches.keys())[0])).keys()).every(
        (r) =>
          r.method === "GET" &&
          new URL(r.url).pathname.startsWith("/radica/") &&
          !r.url.includes("#"),
      ),
    ),
  );
  console.log(
    "Actualización diferida, intento conservado y recarga profunda sin red OK",
  );
} finally {
  await browser.close();
  if (server.listening) server.close();
}
