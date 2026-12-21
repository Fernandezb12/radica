import test from "node:test";
import assert from "node:assert/strict";
import { bank, pool } from "../bank.ts";
import {
  lookup,
  code,
  variants,
  approved,
  extra,
  editorial,
} from "../tutor/catalog.ts";
import { explain } from "../tutor/remote.ts";
import { budget, gateway } from "../server/gateway.mjs";
import { fake } from "./fake.mjs";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { schema, init } from "../state.ts";
const x = { id: 0, code: 407, option: 0, version: 1, action: "explain" },
  raw = JSON.stringify(x);
const cfg = {
  TUTOR_ENABLED: "true",
  OPENAI_API_KEY: "test-only",
  MAX_CALLS: "10",
  MODEL: "gpt-5-mini",
  TIMEOUT_MS: "100",
  PER_MINUTE: "5",
  MAX_OUTPUT: "500",
};
const config = { enabled: true, url: "https://example.invalid/tutor" };
const ok = variants(x)[1],
  ledger = { reserve: () => true };
const signal = new AbortController().signal;
test("300 casos • perfil, versión, evidencia, transferencia, 100 palabras", () => {
  assert.deepEqual([0, 1, 2, 407, 470].map(code), [407, 470, null, null, null]);
  assert.equal(bank.length, 300);
  for (const j of [0, 1]) {
    assert.equal(pool(j).length, 225);
    assert.equal(pool(j).filter((q) => q.transfer).length, 40);
    for (const q of bank)
      for (const option of [null, 0, 1, 2]) {
        const input = { ...x, id: q.id, code: code(j), option };
        assert.equal(!!lookup(input), q.route === 2 || q.route === j);
        if (!lookup(input)) continue;
        for (const lesson of variants(input)) {
          assert.ok(approved(input, lesson));
          assert.ok(
            (lesson.idea + " " + lesson.explanation + " " + lesson.check).split(
              /\s+/,
            ).length <= 100,
          );
          assert.equal(lesson.check.split("?").length, 2);
          assert.equal(lesson.evidence === "AGN-4.2.3", q.id <= 4);
        }
        const alt = extra(input);
        assert.ok(
          alt &&
            !alt.transfer &&
            alt.id !== q.id &&
            alt.unit === q.unit &&
            pool(j).includes(alt),
        );
        assert.equal(
          extra(
            input,
            pool(j).map((q) => q.id),
          ),
          undefined,
        );
      }
  }
  assert.deepEqual(schema.parse(init()), init());
});
test("rechazo antes de facturar", async () => {
  const f = fake(ok);
  for (const change of [
    { id: 301 },
    { version: 2 },
    { id: 45 },
    { id: 4 },
    { action: "other" },
    { code: 2 },
    { option: -1 },
    { option: 3 },
    { profile: "a" },
  ])
    assert.equal(
      (
        await gateway(
          cfg,
          ledger,
          f.send,
        )(JSON.stringify({ ...x, ...change }), "local")
      )[0],
      400,
    );
  for (const change of [
    { OPENAI_API_KEY: "" },
    { MAX_CALLS: undefined },
    { MODEL: "other" },
    { TUTOR_ENABLED: "false" },
  ])
    assert.equal(
      (await gateway({ ...cfg, ...change }, ledger, f.send)(raw, "local"))[0],
      503,
    );
  assert.equal(
    (
      await gateway(
        cfg,
        {
          reserve() {
            throw Error();
          },
        },
        f.send,
      )(raw, "local")
    )[0],
    503,
  );
  assert.equal(f.calls.length, 0);
});
test("Responses simulado, sin herramientas, sin almacenar, una llamada", async () => {
  const f = fake(ok);
  assert.deepEqual(await gateway(cfg, ledger, f.send)(raw, "local"), [200, ok]);
  const body = f.calls[0].body;
  assert.equal(body.store, false);
  assert.equal(body.tools, undefined);
  assert.equal(body.text.format.strict, true);
});
test("429, 500, vacío, contradicción, referencia inventada y demora", async () => {
  for (const f of [
    fake(ok, 429),
    fake(ok, 500),
    fake(""),
    fake({ ...ok, idea: "Otra clave" }),
    fake({ ...ok, evidence: "Ley inventada" }),
    fake(ok, 200, 300),
  ]) {
    assert.notEqual((await gateway(cfg, ledger, f.send)(raw, "local"))[0], 200);
    assert.equal(f.calls.length, 1);
  }
});
test("cliente desconectado, cancelación, silencio por defecto y datos no admitidos", async () => {
  const f = fake(ok);
  await explain(x, { ...config, enabled: false }, signal, f.send);
  await explain({ ...x, id: 4 }, config, signal, f.send);
  assert.equal(f.calls.length, 0);
  for (const send of [
    async () => {
      throw Error();
    },
    async () => new Response(""),
    async () => Response.json({ ...ok, evidence: "xxx" }),
    async () => Response.json(ok, { status: 429 }),
    async () => Response.json(ok, { status: 500 }),
  ])
    assert.deepEqual(await explain(x, config, signal, send), editorial(x));
  const c = new AbortController();
  const p = explain(x, config, c.signal, async () => {
    c.abort();
    return Response.json(ok);
  });
  assert.deepEqual(await p, editorial(x));
  assert.deepEqual(
    await explain(x, config, signal, async () => Response.json(ok)),
    ok,
  );
});
test("límite global persistente, repetición y concurrencia", async () => {
  mkdirSync("output/tutor", { recursive: true });
  const dir = mkdtempSync("output/tutor/ledger-"),
    path = dir + "/cost.db";
  let db = budget(path);
  try {
    const f = fake(ok, 200, 20),
      service = gateway({ ...cfg, MAX_CALLS: 2 }, db, f.send);
    const p = service(raw, "a");
    assert.equal((await service(JSON.stringify({ ...x, id: 1 }), "b"))[0], 429);
    assert.equal((await p)[0], 200);
    assert.equal((await service(raw, "b"))[0], 429);
    assert.equal(f.calls.length, 1);
    assert.equal(db.reserve(2, 1, "h", "k"), true);
    assert.equal(db.reserve(50, 1, "h", "k2"), false);
    db.close();
    db = budget(path);
    assert.equal(db.reserve(2, 10, "b", "z"), false);
  } finally {
    db.close();
    rmSync(dir, { recursive: true });
  }
});
