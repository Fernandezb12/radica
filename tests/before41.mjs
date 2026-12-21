import { chromium } from "playwright";
const b = await chromium.launch({ channel: "msedge" });
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 920 } });
  p.setDefaultTimeout(7000);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await p.goto("http://127.0.0.1:4193/radica/");
  await click("Empezar");
  await click("Usar solo en este dispositivo");
  await click("Entendido");
  await click("Simulacros");
  const shot = async (name) => {
    await p.waitForTimeout(380);
    await p.screenshot({
      fullPage: true,
      path:
        "output/playwright/41/" +
        (process.argv[2] || "antes") +
        "-" +
        name +
        ".png",
    });
  };
  await shot("simulacros");
  await click("Hoy");
  await click("Ver temas");
  await p.locator(".station4").first().click();
  await shot("ventanilla");
} finally {
  await b.close();
}
