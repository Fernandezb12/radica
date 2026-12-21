import { config, tutor } from "./gemini.mjs";
import { postgres } from "./pg.mjs";
import { createServer } from "node:http";
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import {
  randomUUID,
  randomBytes,
  createHmac,
  timingSafeEqual,
} from "node:crypto";
const port = 4193,
  host = "127.0.0.1",
  origin = "http://" + host + ":" + port;
mkdirSync(".local", { recursive: true });
const secret = ".local/installation.bin";
if (!existsSync(secret))
  writeFileSync(secret, randomBytes(32), { flag: "wx", mode: 0o600 });
const key = readFileSync(secret);
const sign = (id) => createHmac("sha256", key).update(id).digest("hex");
const types = {
  json: "application/json",
  html: "text/html; charset=utf-8",
  js: "application/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  png: "image/png",
  webp: "image/webp",
  wav: "audio/wav",
  woff2: "font/woff2",
  webmanifest: "application/manifest+json",
};
const { call, db } = await postgres(".local/postgres3");
let settings = config();
console.log(
  settings.GEMINI_API_KEY?.trim()
    ? "Gemini · clave detectada en el servidor"
    : "Gemini · sin clave configurada",
);
let radi = tutor(db, settings);
function askRadi(actor, cmd, args) {
  const next = config();
  if (JSON.stringify(next) !== JSON.stringify(settings)) {
    settings = next;
    radi = tutor(db, settings);
  }
  return radi(actor, cmd, args);
}
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const fail = (status) => {
    res.writeHead(status);
    res.end();
  };
  try {
    if (req.headers.host !== host + ":" + port) return fail(403);
    if (req.url === "/api/estado" && req.method === "GET") {
      await db.query("select 1");
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify({ ready: true }));
    }
    if (req.url === "/api/radica" && req.method === "POST") {
      if (
        req.headers.origin !== origin ||
        req.headers["content-type"] !== "application/json"
      )
        return fail(403);
      const chunks = [];
      let bytes = 0;
      for await (const c of req) {
        if ((bytes += c.length) > 2000000) return fail(413);
        chunks.push(c);
      }
      const { cmd, args, temp } = JSON.parse(Buffer.concat(chunks).toString());
      let actor;
      if (temp && /^[0-9a-f-]{36}$/.test(temp))
        actor = sign(temp)
          .slice(0, 32)
          .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
      else {
        const match = req.headers.cookie?.match(
          /(?:^|; )radica3=([a-f0-9-]{36})\.([a-f0-9]{64})(?:;|$)/,
        );
        if (
          match &&
          timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1])))
        )
          actor = match[1];
        else {
          actor = randomUUID();
          res.setHeader(
            "Set-Cookie",
            "radica3=" +
              actor +
              "." +
              sign(actor) +
              "; HttpOnly; SameSite=Strict; Path=/api/radica; Max-Age=31536000",
          );
        }
      }
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify(
          ["availability", "radi"].includes(cmd)
            ? await askRadi(actor, cmd, args)
            : await call(actor, cmd, args),
        ),
      );
      return;
    }
    if (req.url === "/") {
      res.writeHead(302, { location: "/radica/" });
      return res.end();
    }
    const path = new URL(req.url, origin).pathname;
    if (
      req.method !== "GET" ||
      !/^\/radica\/(assets\/|colibri\/|aula\/(?:png\/|webp\/|animaciones\/|sonidos\/)?)?[a-zA-Z0-9_.-]*$/.test(
        path,
      )
    )
      return fail(404);
    const name = path.slice(8) || "index.html",
      type = types[name.split(".").at(-1)];
    if (!type || !existsSync("dist/" + name)) return fail(404);
    res.setHeader("Content-Type", type);
    res.end(readFileSync("dist/" + name));
  } catch {
    fail(400);
  }
}).listen(port, host, () => console.log(origin + "/radica/"));

// A private, per-process signal lets the owner restart just this backend.
const signalFile = ".local/restart-" + process.pid;
server.once("listening", () => {
  writeFileSync(".local/review.pid", String(process.pid));
  const check = setInterval(() => {
    if (existsSync(signalFile)) shutdown();
  }, 500);
  function shutdown() {
    clearInterval(check);
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  }
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
});
