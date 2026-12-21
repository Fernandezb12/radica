import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { generate, payload } from "./provider.ts";
import { lookup } from "../tutor/catalog.ts";

// One persistent database, one service instance. A reservation is never refunded.
export function budget(path) {
  const db = new DatabaseSync(path);
  db.exec(
    "CREATE TABLE IF NOT EXISTS totals(id INTEGER PRIMARY KEY,used INTEGER NOT NULL); INSERT OR IGNORE INTO totals VALUES(1,0); CREATE TABLE IF NOT EXISTS calls(t INTEGER,host TEXT,casekey TEXT);",
  );
  return {
    close: () => db.close(),
    reserve(cap, maxPerMinute, host, key, now = Date.now()) {
      db.exec("BEGIN IMMEDIATE");
      try {
        db.prepare("DELETE FROM calls WHERE t<=?").run(now - 60000);
        const repeated = db
          .prepare("SELECT 1 FROM calls WHERE casekey=?")
          .get(key);
        const hits = db
          .prepare("SELECT count(*) AS n FROM calls WHERE host=?")
          .get(host).n;
        if (
          repeated ||
          hits >= maxPerMinute ||
          !db
            .prepare("UPDATE totals SET used=used+1 WHERE id=1 AND used<?")
            .run(cap).changes
        ) {
          db.exec("ROLLBACK");
          return false;
        }
        db.prepare("INSERT INTO calls VALUES(?,?,?)").run(now, host, key);
        db.exec("COMMIT");
        return true;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
const digest = (v) => createHash("sha256").update(v).digest("hex");
const integer = (n, cap) => Number.isSafeInteger(+n) && +n > 0 && +n <= cap;
export function gateway(env, ledger, send = fetch) {
  let running = false;
  return async function handle(
    raw,
    address,
    signal = new AbortController().signal,
  ) {
    try {
      if (
        !address ||
        !ledger ||
        !env.OPENAI_API_KEY?.trim() ||
        env.TUTOR_ENABLED !== "true" ||
        !integer(env.MAX_CALLS, 1000000) ||
        !integer(env.PER_MINUTE, 30) ||
        !integer(env.TIMEOUT_MS, 6000) ||
        !integer(env.MAX_OUTPUT, 800) ||
        signal.aborted
      )
        return [503];
      if (typeof raw !== "string" || Buffer.byteLength(raw) > 512) return [400];
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        return [400];
      }
      const item = lookup(data);
      if (!item || item.q.transfer) return [400];
      const { x } = item;
      const body = payload(x, env.MODEL, +env.MAX_OUTPUT);
      if (Buffer.byteLength(body) > 6000) return [400];
      if (
        running ||
        !ledger.reserve(
          +env.MAX_CALLS,
          +env.PER_MINUTE,
          digest(address),
          digest(JSON.stringify(x)),
        )
      )
        return [429];
      running = true;
      try {
        const combined = AbortSignal.any([
          signal,
          AbortSignal.timeout(+env.TIMEOUT_MS),
        ]);
        const answer = await generate(
          x,
          body,
          env.OPENAI_API_KEY,
          combined,
          send,
        );
        return !combined.aborted && answer ? [200, answer] : [502];
      } finally {
        running = false;
      }
    } catch {
      return [503];
    }
  };
}
