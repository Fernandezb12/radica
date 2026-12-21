import { chromium } from "playwright";
import assert from "node:assert/strict";
import {
  profile,
  empty,
  merge,
  uid,
  history,
  imports,
} from "../academy/model.ts";
import fs from "node:fs";
const b = await chromium.launch({ channel: "msedge" }),
  url = "http://127.0.0.1:4193/radica/";
try {
  const ctx = await b.newContext(),
    p = await ctx.newPage();
  p.setDefaultTimeout(13000);
  await p.goto(url);
  await p.waitForSelector("main");
  const data = empty();
  data.pref.alias = "case" + Date.now();
  const x = profile(data, true),
    rid = uid();
  merge(
    x,
    {
      key: "runs:" + rid,
      id: uid(),
      rev: 1,
      value: {
        job: 0,
        rid,
        mode: "Misión",
        ids: [0],
        answers: [0],
        marks: [],
        sure: [false],
        pos: 0,
        start: 1,
        end: 0,
        done: 2,
        offset: 0,
        order: [0],
        owner: "legacy",
      },
    },
    true,
  );
  merge(
    x,
    {
      key: "track:TRD-JeMUwAJy1_w",
      id: uid(),
      rev: 1,
      value: { at: 1, complete: true },
    },
    true,
  );
  merge(
    x,
    {
      key: "track:guide40",
      id: uid(),
      rev: 1,
      value: { at: 1, complete: true },
    },
    true,
  );
  while (x.queue.length < 50)
    merge(
      x,
      { key: "stars:" + x.queue.length, id: uid(), rev: 1, value: true },
      true,
    );
  const seed = async (x) =>
    p.evaluate(
      (x) =>
        new Promise((resolve) => {
          const r = indexedDB.open("radica-academia-v3");
          r.onsuccess = () => {
            const t = r.result.transaction(
              ["profiles", "settings"],
              "readwrite",
            );
            t.objectStore("profiles").put(x, x.id);
            t.objectStore("settings").put(x.id, "current");
            t.oncomplete = () => resolve(true);
          };
        }),
      x,
    );
  p.on("pageerror", (e) => console.log(e.message));
  await seed(x);
  console.log(x.queue.length);
  let offline = true,
    lost = false,
    ack;
  await ctx.route("**/api/radica", async (r) => {
    if (offline) return r.abort();
    const body = r.request().postDataJSON();
    if (body.cmd === "sync" && body.args.events.length === 50) {
      const res = await r.fetch(),
        payload = await res.json();
      assert.equal(payload.ack.length, 50);
      assert.equal(payload.events.length, 50);
      if (!lost) {
        lost = true;
        ack = payload.ack;
        return r.abort();
      }
      assert.deepEqual(payload.ack, ack);
    }
    return r.continue();
  });
  await p.reload();
  await p.waitForTimeout(1100);
  console.log((await p.locator("body").innerText()).slice(0, 250));
  const state = (t) => p.locator(".sync").filter({ hasText: t }).waitFor();
  await state("50 cambios pendientes");
  await p.locator(".sync").click();
  const [dl] = await Promise.all([
    p.waitForEvent("download"),
    p.getByText("Descargar respaldo").click(),
  ]);
  const backup = JSON.parse(fs.readFileSync(await dl.path(), "utf8"));
  assert.equal(backup.archive41.stored.queue.length, 50);
  assert.deepEqual(backup.archive41.before.queue, x.queue);
  assert.equal(history(imports(backup)[0]).length, 1);
  await ctx.setOffline(true);
  await p.reload();
  await state("50 cambios pendientes");
  offline = false;
  await ctx.setOffline(false);
  await p.waitForFunction(() =>
    document.querySelector(".sync")?.textContent.includes("inaccesible"),
  );
  assert(lost);
  const tab = await ctx.newPage();
  await tab.goto(url);
  await p.locator(".sync").click();
  await p.getByText("Reintentar", { exact: true }).click();
  await state("Guardado en el servidor");
  const read = () =>
    p.evaluate(
      (id) =>
        new Promise((resolve) => {
          const r = indexedDB.open("radica-academia-v3");
          r.onsuccess = () => {
            let q = r.result
              .transaction("profiles")
              .objectStore("profiles")
              .get(id);
            q.onsuccess = () => resolve(q.result);
          };
        }),
      x.id,
    );
  const saved = await read();
  assert.equal(saved.queue.length, 0);
  assert.equal(history(saved.data).length, 1);
  assert.equal(
    Object.keys(saved.data.track).filter((i) => i.startsWith("TRD")).length,
    1,
  );
  assert.equal(saved.cursor > 0, true);
  await tab.close();
  const bad = { key: "desconocido", id: uid(), rev: 1, value: 1 };
  saved.queue.push(bad);
  merge(saved, { key: "stars:95", id: uid(), rev: 1, value: true }, true);
  await seed(saved);
  await p.reload();
  await state("Dato inválido");
  assert.deepEqual((await read()).queue, [bad]);
  console.log(
    "Edge • 50 → 50 tras caída y recarga → 0 al confirmar con dos pestañas. Un intento y un capítulo. Rechazo parcial conservado.",
  );
} finally {
  await b.close();
}
