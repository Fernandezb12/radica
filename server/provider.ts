import { lookup, variants, approved, type Query } from "../tutor/catalog.ts";
import { z } from "zod";
export const models = ["gpt-5-mini", "gpt-5-mini-2025-08-07"];
export function payload(x: Query, model: string, limit: number) {
  const entry = lookup(x);
  if (
    !entry ||
    entry.q.transfer ||
    !models.includes(model) ||
    !Number.isInteger(limit) ||
    limit < 128 ||
    limit > 800
  )
    throw Error("Configuración inválida");
  const options = variants(x);
  const fields = Object.keys(options[0]) as (keyof (typeof options)[0])[];
  return JSON.stringify({
    model,
    store: false,
    max_output_tokens: limit,
    reasoning: { effort: "minimal" },
    instructions:
      "Selecciona la variante pedagógica completa más útil según la decisión. Copia sus campos literalmente sin mezclar variantes. No evalúes al estudiante.",
    input: JSON.stringify({
      case: entry.q.task,
      choice: x.option === null ? null : entry.q.options[x.option].label,
      variants: options,
    }),
    text: {
      format: {
        type: "json_schema",
        name: "radica",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          required: fields,
          properties: Object.fromEntries(
            fields.map((name) => [
              name,
              {
                type: "string",
                enum: [...new Set(options.map((o) => o[name]))],
              },
            ]),
          ),
        },
      },
    },
  });
}
const response = z.object({
  status: z.literal("completed"),
  output: z.array(
    z.object({
      type: z.string(),
      content: z
        .array(z.object({ type: z.string(), text: z.string().optional() }))
        .optional(),
    }),
  ),
});
export async function generate(
  x: Query,
  body: string,
  key: string,
  signal: AbortSignal,
  send: typeof fetch,
) {
  const r = await send("https://api.openai.com/v1/responses", {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + key,
    },
    body,
    signal,
  });
  if (!r.ok || !r.body) return;
  const reader = r.body.getReader(),
    decoder = new TextDecoder();
  let raw = "",
    length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((length += value.length) > 32768) {
      await reader.cancel();
      return;
    }
    raw += decoder.decode(value, { stream: true });
  }
  const data = response.parse(JSON.parse(raw + decoder.decode()));
  const parts = data.output
    .filter((o) => o.type === "message")
    .flatMap((o) => o.content ?? []);
  if (parts.length !== 1 || parts[0].type !== "output_text" || !parts[0].text)
    return;
  return approved(x, JSON.parse(parts[0].text));
}
