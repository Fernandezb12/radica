import { execFileSync } from "node:child_process";
const engines = process.argv.slice(2);
for (const engine of engines.length ? engines : ["chrome"]) {
  execFileSync(
    process.execPath,
    [
      "tests/screens.mjs",
      engine,
      ...(engine === "chrome"
        ? ["360", "390", "768", "1366", "1440"]
        : engine === "webkit"
          ? ["390"]
          : ["1366"]),
    ],
    { stdio: "inherit" },
  );
}
