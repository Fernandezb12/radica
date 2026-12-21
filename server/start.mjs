import { createServer } from "node:http";
import { budget, gateway } from "./gateway.mjs";
const env = process.env;
// The private loopback listener must sit behind an authenticated reverse proxy.
const service = gateway(env, env.LEDGER_PATH ? budget(env.LEDGER_PATH) : null);
createServer(
  { requestTimeout: 8000, headersTimeout: 5000, maxHeaderSize: 8192 },
  async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const end = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(body ? JSON.stringify(body) : "");
    };
    try {
      if (
        req.url !== "/tutor" ||
        !env.ALLOWED_ORIGIN ||
        req.headers.origin !== env.ALLOWED_ORIGIN
      )
        return end(403);
      res.setHeader("Access-Control-Allow-Origin", env.ALLOWED_ORIGIN);
      res.setHeader("Access-Control-Allow-Methods", "POST");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      if (req.method === "OPTIONS") return end(204);
      if (
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json"
      )
        return end(405);
      const ctrl = new AbortController();
      res.on("close", () => ctrl.abort());
      const chunks = [];
      let length = 0;
      for await (const chunk of req) {
        if ((length += chunk.length) > 512) return end(413);
        chunks.push(chunk);
      }
      const [status, value] = await service(
        Buffer.concat(chunks).toString("utf8"),
        req.socket.remoteAddress,
        ctrl.signal,
      );
      end(status, value);
    } catch {
      end(503);
    }
  },
).listen(8787, "127.0.0.1");
