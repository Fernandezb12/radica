import { readFileSync, existsSync, writeFileSync, unlinkSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { createConnection } from "node:net";
const live = () =>
  new Promise((ok) => {
    const socket = createConnection(4193, "127.0.0.1");
    socket.once("connect", () => {
      socket.destroy();
      ok(true);
    });
    socket.once("error", () => ok(false));
  });
if (await live()) {
  const id = existsSync(".local/review.pid")
    ? readFileSync(".local/review.pid", "utf8")
    : "";
  if (!/^\d+$/.test(id))
    throw Error("Cierra la versión anterior de Radica en el puerto 4193.");
  const file = ".local/restart-" + id;
  writeFileSync(file, "stop", { flag: "wx" });
  try {
    for (let i = 0; i < 80; i++) {
      await delay(250);
      try {
        process.kill(Number(id), 0);
      } catch {
        break;
      }
    }
    if (await live())
      throw Error("El servidor sigue ocupado. No se abrió una segunda base.");
    try {
      process.kill(Number(id), 0);
      throw Error("Espera al cierre de la base.");
    } catch (e) {
      if (e.code !== "ESRCH") throw e;
    }
  } finally {
    unlinkSync(file);
  }
}
await import("./review.mjs");
