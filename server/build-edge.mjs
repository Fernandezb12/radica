import { rolldown } from "rolldown";
const pack = await rolldown({
  input: "supabase/functions/radica/index.mjs",
  platform: "node",
  plugins: [
    {
      name: "edge-config",
      transform(code, id) {
        if (id.endsWith("gemini.mjs"))
          return (
            code.slice(0, code.indexOf("import { readFileSync")) +
            code.slice(
              code.indexOf("import { GoogleGenAI"),
              code.indexOf("export function config"),
            ) +
            "const config=()=>({});" +
            code.slice(code.indexOf("const content = z"))
          );
      },
    },
  ],
  external: ["postgres", "zod", "@google/genai"],
});
await pack.write({
  file: ".local/radica-edge.mjs",
  format: "esm",
  minify: true,
  paths: {
    postgres: "npm:postgres@3.4.7",
    zod: "npm:zod@4.6.7",
    "@google/genai": "npm:@google/genai@3.12.0",
  },
});
await pack.close();
