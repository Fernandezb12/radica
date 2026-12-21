import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import cases from "../academy/aula/casos.json" with { type: "json" };
const b = await chromium.launch({ channel: "msedge" }),
  url = "http://127.0.0.1:4193/radica/",
  out = "output/playwright/41/";
const errors = [];
try {
  const p = await (
    await b.newContext({
      viewport: { width: 390, height: 852 },
      hasTouch: true,
      reducedMotion: "reduce",
    })
  ).newPage();
  p.setDefaultTimeout(7000);
  p.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => p.getByRole("button", { name, exact: true }).first(),
    click = (n) => button(n).click();
  const shot = async (n) => {
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(260);
    await p.screenshot({
      path: out + n + ".png",
      fullPage: true,
      style: "@media(max-width:950px){.app nav{display:none!important}}",
    });
  };
  const axe = async (name) => {
    let result = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    for (const v of result.violations)
      errors.push([
        name,
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary.slice(-130),
      ]);
  };
  await p.goto(url);
  await click("Empezar");
  await click("Usar solo en este dispositivo");
  await click("Entendido");
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  await p.context().setOffline(true);
  for (const theme of ["light", "dark"]) {
    if (theme === "dark") {
      await click("Mi perfil");
      await click("Editar perfil");
      await p.locator(".editor select").last().selectOption("dark");
      await click("Guardar cambios");
    }
    await click("Simulacros");
    await p.locator(".grid41").waitFor();
    await p.waitForTimeout(420);
    assert.match(await p.locator(".mode41").first().innerText(), /Diagnóstico/);
    for (let width of [
      320, 390, 768, 1024, 1366, 1440, 710, 720, 733, 734, 740, 750, 760, 1366,
    ]) {
      await p.setViewportSize({ width, height: 920 });

      if (width === 1440)
        await p.evaluate(() => (document.body.style.zoom = "2"));
      await p.waitForTimeout(90);
      const result = await p.evaluate(() => {
        const w =
          document.querySelector(".wrap41").getBoundingClientRect().width /
          (+document.body.style.zoom || 1);
        const cards = [...document.querySelectorAll(".mode41>.panel")].map(
          (el) => el.getBoundingClientRect(),
        );
        let gap = w >= 690 ? 20 : 16,
          count = w >= 690 ? 2 : 1,
          issues = [];
        const scale = +document.body.style.zoom || 1;
        for (let i = 0; i < cards.length; i++) {
          const r = cards[i],
            prev = cards[i - count];
          if (prev && Math.abs((r.top - prev.bottom) / scale - gap) > 1)
            issues.push([i, r.top - prev.bottom]);
          if (
            count === 2 &&
            i % 2 &&
            (Math.abs(r.bottom - cards[i - 1].bottom) > 1 ||
              Math.abs((r.left - cards[i - 1].right) / scale - 20) > 1)
          )
            issues.push("column");
        }
        if (document.documentElement.scrollWidth > innerWidth + 1)
          issues.push("overflow");
        return [w, count, gap, issues];
      });
      console.log(theme, width, ...result);
      if (result[3].length) errors.push([width, result]);
      if ([390, 1440].includes(width))
        await shot(theme + width + "-simulacros");
      await p.evaluate(() => (document.body.style.zoom = ""));
    }
    await axe(theme + " exam");
    await click("Hoy");
    await click("Ver temas");
    await p.locator(".station4").first().tap();
    await p.setViewportSize({ width: 390, height: 852 });
    await shot(theme + "-ventanilla");
    await axe(theme + " libro");
    await click("Siguiente");
    await click("Fecha");
    await click("Radicado");
    await click("Siguiente");
    const num = async (n) => {
      await p.locator(".case41 input").fill(n);
      await click("Comprobar número");
    };
    await num("0099");
    await p.getByText(/Duplicarías/).waitFor();
    await num("0101");
    await p.getByText(/Hay un salto/).waitFor();
    await click("Reservar número");
    await p.getByText(/No reserves/).waitFor();
    await num("100");
    await shot(theme + "-0100");
    if (theme === "light")
      await p.emulateMedia({ reducedMotion: "no-preference" });
    await click("Ver demostración resuelta");
    assert.equal(
      await p.locator('img[src*="Ventanilla.webp"]').count(),
      theme === "light" ? 1 : 0,
    );
    if (theme === "light")
      await p
        .locator('img[src*="Ventanilla.webp"]')
        .evaluate((img) => img.decode());
    await p.emulateMedia({ reducedMotion: "reduce" });
    await num("250");
    await num("0001");
    await p.getByText("Registro completo").waitFor();
    await p.reload();
  }
  for (const job of [0, 1]) {
    await p.getByLabel("Cambiar cargo").selectOption(String(job));
    for (const c of cases.filter(
      (c) => c.route === "Ambas" || c.route === (job ? "470-02" : "407-04"),
    )) {
      await p.goto(url + "#Aula/" + c.id);
      await p.getByRole("heading", { name: c.title, exact: true }).waitFor();
      await click("Resaltar siguiente dato");
      if (await p.locator(".evidence41").count()) {
        await p.locator(".evidence41 summary").click();
        for (const x of await p.locator(".evidence41 button").all())
          await x.click();
        await p.locator(".evidence41 button[aria-pressed=true]").waitFor();
      }
      if ([1, 7, 9, 11, 14, 16, 17, 21].includes(+c.id.slice(-2)))
        await shot("taller-" + c.id);
      const choose = async (n) => p.locator(".pick41 button").nth(n).click();
      const k = Number(c.id.slice(-2)) % 2;
      await choose(1 - k);
      await p.getByText("Revisa la decisión.").waitFor();
      await choose(k);
      await click("Aplicar en otro caso");
      await choose(1 - k);
      await p.getByText("Repasar desde el inicio").waitFor();
      if (
        await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        errors.push(c.id);
    }
    console.log("talleres", job, "ok");
  }
  await p.reload();
  await p.getByText(/Aplicación completada/).waitFor();
  await click("Simulacros");
  await click("Iniciar diagnóstico");
  await p
    .getByText(/Sin reloj ·/)
    .first()
    .waitFor();
  p.once("dialog", (d) => d.dismiss());
  await click("Abandonar");
  await button("Entregar").waitFor();
  p.once("dialog", (d) => d.accept());
  await click("Abandonar");
  await p.locator(".grid41").waitFor();
  await button("Iniciar diagnóstico").focus();
  await p.keyboard.press("Tab");
  assert(
    await button("Iniciar rápido").evaluate(
      (el) => el === document.activeElement,
    ),
  );
  assert.deepEqual(errors, []);
} finally {
  console.log(errors);
  await b.close();
}
