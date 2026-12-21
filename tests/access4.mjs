import { test } from "node:test";
import assert from "node:assert/strict";
import { postgres } from "../server/pg.mjs";
import { provision } from "../server/provision.mjs";
import { tutor, config } from "../server/gemini.mjs";
import { readFileSync, mkdtempSync, mkdirSync } from "node:fs";
const uid = () => crypto.randomUUID();
test("Acceso por activación, colisiones, privacidad y tutor con proveedor simulado", async () => {
  const { db, call } = await postgres();
  try {
    mkdirSync(".local", { recursive: true });
    const dir = mkdtempSync(".local/qa4-");
    const users = ["PruebaUno", "PruebaDos"].map((usuario, i) => ({
      usuario,
      cargoInicial: i ? 470 : 407,
    }));
    for (let i = 0; i < 2; i++)
      assert.equal(await provision(db, users, dir), 2);
    const [a, b] = [uid(), uid()];
    const read = (n) =>
      JSON.parse(readFileSync(dir + "/titular-" + n + ".json", "utf8"));
    const { profile, activar } = read(1),
      code = activar.split("=")[1];
    assert.equal(
      (
        await call(b, "create", {
          profile: uid(),
          operation: uid(),
          alias: "pruebaUNO",
        })
      ).error,
      "unavailable",
    );
    assert.equal(
      (
        await call(b, "create", {
          profile: uid(),
          operation: uid(),
          alias: "aDMIN",
        })
      ).error,
      "unavailable",
    );
    assert.equal(
      (await call(b, "sync", { profile, events: [] })).error,
      "denied",
    );
    assert.equal((await call(a, "activate", { code })).profile, profile);
    assert.equal((await call(b, "activate", { code })).error, "denied");
    const second = read(2);
    await db.query(
      "update radica_private.accounts set expires=now()-interval '1 minute' where profile=$1",
      [second.profile],
    );
    assert.equal(
      (await call(b, "activate", { code: second.activar.split("=")[1] })).error,
      "denied",
    );
    const entry = { alias: "Member1", profile: uid(), operation: uid() };
    assert.equal((await call(b, "create", entry)).profile, entry.profile);
    assert.equal((await call(b, "create", entry)).profile, entry.profile);
    assert.equal(
      (
        await call(b, "create", {
          ...entry,
          profile: uid(),
          operation: uid(),
          alias: "member1",
        })
      ).error,
      "unavailable",
    );
    assert.equal(
      (await call(b, "sync", { profile, events: [] })).error,
      "denied",
    );
    assert.equal(
      (await call(a, "sync", { profile: entry.profile, events: [] })).error,
      "denied",
    );
    let count = 0;
    const env = {
      RADICA_ADULTS: profile,
      RADICA_FREE_ONLY: "confirmed",
      RADICA_GEMINI: "on",
      GEMINI_API_KEY: "fake",
    };
    const request = { profile, unit: 3, job: 0, intent: 0 };
    const fake = async (k, context) => {
      assert.ok(!JSON.stringify(context).includes(profile));
      count++;
      return { text: "Verifica los movimientos.", visual: "inventario" };
    };
    assert.equal(config(env).GEMINI_API_KEY, env.GEMINI_API_KEY);
    assert.deepEqual(config({ ...env, GOOGLE_API_KEY: "different" }), {});
    assert.equal(
      (
        await tutor(db, { ...env, RADICA_ADULTS: uid() }, fake)(
          a,
          "radi",
          request,
        )
      ).error,
      "offline",
    );
    const fn = tutor(db, env, fake);
    assert.equal(
      (await tutor(db, {}, fake)(a, "radi", request)).error,
      "offline",
    );
    assert.equal((await fn(b, "radi", request)).error, "denied");
    assert.equal(
      (await fn(a, "radi", { ...request, input: "privado" })).error,
      "offline",
    );
    assert.equal((await fn(a, "radi", request)).result.visual, "inventario");
    await fn(a, "radi", request);
    assert.equal(count, 1);
    assert.equal(
      (
        await tutor(db, env, async () => ({
          text: "<script>",
          visual: "html",
        }))(a, "radi", { ...request, unit: 1 })
      ).error,
      "offline",
    );
    assert.equal((await fn(a, "radi", { ...request, unit: 5 })).error, "quota");
    for (const [job, unit] of [
      [0, 0],
      [0, 1],
      [0, 7],
      [0, 8],
      [1, 9],
      [1, 5],
      [1, 10],
    ]) {
      await db.exec(
        "delete from radica_private.throttles where scope='ai-minute'",
      );
      assert.ok(
        (await fn(a, "radi", { ...request, job, unit })).result || unit === 10,
      );
    }
    assert.equal(
      (await fn(a, "radi", { ...request, job: 1, unit: 10, intent: 4 })).error,
      "quota",
    );
    await db.exec(
      "delete from radica_private.throttles where scope in ('ai','ai-minute')",
    );
    for (const status of [429, 503]) {
      const failure = tutor(db, env, async () => {
        throw Object.assign(Error("simulated"), { status });
      });
      assert.equal(
        (await failure(a, "radi", request)).error,
        status === 429 ? "quota" : "offline",
      );
    }
    await db.exec(
      "delete from radica_private.throttles where scope in ('ai','ai-minute')",
    );
    const open = tutor(db, env, async (_, ctx) => ({
      text: [ctx.anterior, ctx.pregunta].filter(Boolean).join(" "),
      visual: "inventario",
    }));
    const question = "¿Cómo verifico un saldo?";
    assert.equal(
      (
        await open(a, "radi", {
          ...request,
          question: "Mi correo es prueba@example.org",
        })
      ).error,
      "offline",
    );
    assert.equal(
      (await open(a, "radi", { ...request, question })).result.text,
      question,
    );
    const followUp = "¿Y si falta un kit?";
    assert.equal(
      (
        await open(a, "radi", {
          ...request,
          previous: question,
          question: followUp,
        })
      ).result.text,
      question + " " + followUp,
    );
    const rid = uid();
    await call(a, "sync", {
      profile,
      events: [
        {
          id: uid(),
          key: "runs:" + rid,
          rev: 1,
          value: { rid, mode: "Profundo", answers: [-1], done: 0 },
        },
      ],
    });
    assert.equal((await fn(a, "radi", request)).error, "locked");
  } finally {
    await db.close();
  }
});

test("Contraseña, aislamiento, rotación y cierre del último dispositivo", async () => {
  const { call, db } = await postgres();
  try {
    const first = uid(),
      second = uid(),
      profile = uid();
    const credentials = { alias: "CasoNube", password: uid() };
    assert.equal(
      (
        await call(first, "register", {
          ...credentials,
          operation: uid(),
          profile,
        })
      ).profile,
      profile,
    );
    assert.equal(
      (await call(second, "login", { ...credentials, password: uid() })).error,
      "denied",
    );
    const batch = { profile, cursor: 0, events: [] };
    assert.equal((await call(second, "sync", batch)).error, "denied");
    assert.equal((await call(second, "login", credentials)).profile, profile);
    assert.ok((await call(second, "sync", batch)).events);
    const next = uid();
    assert.equal(
      (await call(first, "password", { ...credentials, next })).profile,
      profile,
    );
    assert.equal((await call(second, "sync", batch)).error, "denied");
    assert.equal((await call(second, "login", credentials)).error, "denied");
    assert.ok((await call(first, "leave", { profile })).ok);
    assert.equal((await call(first, "sync", batch)).error, "denied");
    assert.equal(
      (await call(second, "login", { ...credentials, password: next })).profile,
      profile,
    );
  } finally {
    await db.close();
  }
});
