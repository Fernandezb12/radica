import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import videos from "../academy/aula/videos.json" with { type: "json" };
const b = await chromium.launch({ channel: "chrome" }),
  out = [];
const queue = [...videos];
try {
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      const p = await b.newPage();
      await p.route("http://127.0.0.1:4193/probe", (r) =>
        r.fulfill({
          contentType: "text/html",
          body: '<html lang="es"><body></body></html>',
        }),
      );
      await p.goto("http://127.0.0.1:4193/probe");
      while (queue.length) {
        const v = queue.shift(),
          yt = v.plataforma === "YouTube";
        const url = yt
          ? "https://www.youtube-nocookie.com/embed/" +
            v.idExterno +
            "?origin=http%3A%2F%2F127.0.0.1%3A4193"
          : "https://www.tiktok.com/player/v1/" + v.idExterno;
        let status = "Sin respuesta",
          duration = null,
          title = "";
        try {
          await p.setContent(
            '<iframe width="640" height="400" src="' + url + '"></iframe>',
            { timeout: 14000 },
          );
          const frame = p.frames()[1];
          title = await frame.title();
          await frame
            .getByRole("button", { name: /Play|Reproducir/i })
            .first()
            .click({ timeout: 4200 })
            .catch(() => {});
          await p.waitForTimeout(3500);
          const result = await frame.evaluate(() => {
            let m = document.querySelector("video");
            return [
              m?.currentTime,
              m?.duration,
              document.body.innerText.slice(0, 130),
            ];
          });
          status =
            result[0] > 0
              ? "Reproducción parcial"
              : result[2] || "Sin reproducción comprobable";
          duration = result[1] || null;
        } catch (e) {
          status = "Sin reproducción verificable · " + e.name;
        }
        out.push({
          id: v.id,
          title,
          status,
          duration,
          date: new Date().toISOString().slice(0, 10),
        });
        writeFileSync(".local/media4.json", JSON.stringify(out));
      }
    }),
  );
} finally {
  await b.close();
}
