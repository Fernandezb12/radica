import { chromium } from "playwright";
import fs from "node:fs";
const videos = fs
  .readFileSync("REVISION_VIDEOS_41.csv", "utf8")
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => ({
    id: line.slice(0, 3),
    idExterno: line.match(/(?:watch\?v=|video\/)([a-zA-Z0-9_-]+)/)[1],
  }));
const b = await chromium.launch({ channel: "chrome" }),
  queue = videos.sort(
    (a, b) => Number(b.id === "V10") - Number(a.id === "V10"),
  );
try {
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      const p = await b.newPage({ viewport: { width: 640, height: 360 } });
      await p.route("http://127.0.0.1:4193/probe", (r) =>
        r.fulfill({
          contentType: "text/html",
          body: '<html lang="es"></html>',
        }),
      );
      await p.goto("http://127.0.0.1:4193/probe");
      while (queue.length) {
        const v = queue.shift(),
          url =
            v.id === "V19"
              ? "https://www.tiktok.com/player/v1/" + v.idExterno
              : "https://www.youtube-nocookie.com/embed/" +
                v.idExterno +
                "?cc_load_policy=1&cc_lang_pref=es&hl=es";
        let samples = [];
        try {
          await p.setContent(
            '<body style="margin:0"><iframe allow="autoplay" width=640 height=360 src="' +
              url +
              '"></iframe>',
            { timeout: 16000 },
          );
          const f = p.frames()[1];
          await f
            .getByRole("button", { name: /Play|Reproducir/i })
            .first()
            .click({ timeout: 5000 })
            .catch(() => {});
          await p.waitForTimeout(3200);
          await f.evaluate(
            (at) => {
              const m = document.querySelector("video");
              if (m && m.duration) {
                m.muted = true;
                m.currentTime = at;
                m.playbackRate = 1.25;
              }
            },
            Number(process.argv[2] || 19),
          );
          await p.mouse.move(0, 0);
          for (let i = 0; i < 14; i++) {
            await p.waitForTimeout(1300);
            samples.push(
              await f.evaluate(() => [
                Math.floor(document.querySelector("video")?.currentTime),
                [...document.querySelectorAll(".ytp-caption-segment")]
                  .map((x) => x.textContent)
                  .join(" "),
              ]),
            );
            if ([3, 11].includes(i))
              await p.screenshot({
                path: ".local/" + v.id + "-" + i + ".jpg",
                quality: 62,
              });
          }
        } catch {}
        fs.writeFileSync(".local/" + v.id + ".json", JSON.stringify(samples));
        console.log(v.id, samples.at(-1)?.[0]);
      }
    }),
  );
} finally {
  await b.close();
}
