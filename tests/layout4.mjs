import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
const b = await chromium.launch({ channel: "chrome" });
const p = await (
  await b.newContext({
    viewport: { width: 1366, height: 920 },
    colorScheme: "dark",
  })
).newPage();
const click = (n) =>
  p.getByRole("button", { name: n, exact: true }).first().click();
const audit = async (name) => {
  await p.waitForTimeout(500);
  const r = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  for (const v of r.violations)
    console.log(
      name,
      v.id,
      v.nodes[0].target[0],
      v.nodes[0].failureSummary.slice(-150),
    );
};
try {
  await p.goto("http://127.0.0.1:4193/radica/");
  await click("Empezar");
  await click("Usar solo en este dispositivo");
  await click("Ver temas");
  await p.waitForSelector(".radiButton");
  for (const width of [320, 360, 390, 600, 700, 768, 850, 1024, 1366, 1440]) {
    await p.setViewportSize({ width, height: 840 });
    await p.waitForTimeout(200);
    console.log(
      width,
      await p.evaluate(() => {
        let r = document.querySelector(".radiButton").getBoundingClientRect();
        return [...document.querySelectorAll("header button")]
          .filter((x) => {
            const s = x.getBoundingClientRect();
            return (
              x.className !== "radiButton" &&
              s.top < r.bottom &&
              s.bottom > r.top &&
              s.left < r.right &&
              s.right > r.left
            );
          })
          .map((x) => x.className);
      }),
    );
  }
  await audit("aula");
  await p.locator(".station4").nth(1).click();
  await audit("archivo");
  await p.locator(".gate4").last().click();
  await audit("TRD");
  await click("Preguntar a Radi");
  await audit("radi");
  await click("Cerrar");
  await click("Mi perfil");
  await click("Editar perfil");
  await p.locator(".editor select").last().selectOption("auto");
  await click("Guardar cambios");
  await click("Simulacros");
  await audit("dark");
  await click("Hoy");
  await click("Ver temas");
  await audit("aula dark");
  await p.setViewportSize({ width: 640, height: 850 });
  await p.evaluate(() => (document.documentElement.style.zoom = "2"));
  console.log(
    "200%",
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  );
} finally {
  await b.close();
}
