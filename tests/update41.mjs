import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { profile, empty, merge, uid } from "../academy/model.ts";
let dir = ".local/backup41/dist";
const s = createServer((req, res) => {
  if (req.url === "/ready") {
    res.setHeader("Content-Type", "text/html");
    return res.end("<html></html>");
  }
  const f = req.url.slice("/radica/".length) || "index.html";
  if (!req.url.startsWith("/radica/") || f.includes(".."))
    return res.writeHead(404).end();
  try {
    const value = readFileSync(dir + "/" + f);
    res.setHeader(
      "Content-Type",
      {
        html: "text/html",
        js: "text/javascript",
        css: "text/css",
        webp: "image/webp",
        png: "image/png",
        woff2: "font/woff2",
        svg: "image/svg+xml",
      }[f.split(".").at(-1)] || "application/octet-stream",
    );
    res.setHeader("Cache-Control", "no-store");
    res.end(value);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => s.listen(0, "127.0.0.1", ok));
const url = "http://127.0.0.1:" + s.address().port + "/radica/";
const b = await chromium.launch({ channel: "msedge" });
try {
  const c = await b.newContext(),
    p = await c.newPage();
  await p.goto(url);
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  const x = profile(empty(), true);
  merge(
    x,
    {
      key: "track:guide40",
      rev: 1,
      value: { at: 1, complete: true },
      id: uid(),
    },
    true,
  );
  while (x.queue.length < 50)
    merge(
      x,
      { key: "stars:" + x.queue.length, rev: 1, id: uid(), value: true },
      true,
    );
  await p.evaluate(
    (x) =>
      new Promise((ok) => {
        const r = indexedDB.open("radica-academia-v3");
        r.onsuccess = () => {
          const t = r.result.transaction(["profiles", "settings"], "readwrite");
          t.objectStore("profiles").put(x, x.id);
          t.objectStore("settings").put(x.id, "current");
          t.oncomplete = () => ok(true);
        };
      }),
    x,
  );
  await p.reload();
  await p
    .locator(".sync")
    .filter({ hasText: "50 cambios pendientes" })
    .waitFor();
  const prev = await p.evaluate(async () => (await caches.keys())[0]);
  dir = "dist";
  const a = await c.newPage();
  await a.goto(new URL("/ready", url).href);
  await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    await reg.update();
    const worker = reg.installing || reg.waiting;
    if (worker && worker.state !== "installed")
      await new Promise((ok, reject) => {
        worker.onstatechange = () => {
          if (worker.state === "installed") ok(true);
          if (worker.state === "redundant")
            reject(Error("No se pudo instalar"));
        };
      });
  });
  await p.close();
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    ready = await a.evaluate(
      async ({ url, prev }) => {
        const reg = await navigator.serviceWorker.getRegistration(url);
        const keys = await caches.keys();
        return (
          reg?.active?.state === "activated" &&
          !reg.installing &&
          !reg.waiting &&
          keys.length === 1 &&
          !keys.includes(prev)
        );
      },
      { url, prev },
    );
    if (!ready) await a.waitForTimeout(250);
  }
  assert(ready);
  await c.setOffline(true);
  await a.goto(url);
  await a.locator(".brand img").waitFor({ timeout: 4500 });
  await a.locator(".sync").click();
  const [dl] = await Promise.all([
    a.waitForEvent("download"),
    a.getByText("Descargar respaldo").click(),
  ]);
  const ar = JSON.parse(readFileSync(await dl.path(), "utf8")).archive41;
  assert.deepEqual(ar.stored.queue, x.queue);
  assert.deepEqual(ar.before.queue, x.queue);
  console.log(
    "Actualización 4 → 4.1 sin conexión • 50 originales idénticos en cola y copia",
  );
} finally {
  await b.close();
  s.close();
}
