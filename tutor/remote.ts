import { approved, editorial, lookup, type Query } from "./catalog.ts";
export type Remote = { enabled: boolean; url: string };
export async function explain(
  x: Query,
  config: Remote,
  signal: AbortSignal,
  send: typeof fetch = fetch,
  timeout = 6500,
) {
  const local = editorial(x);
  if (!config.enabled || signal.aborted || lookup(x)?.q.transfer) return local;
  try {
    const url = new URL(config.url);
    if (
      url.protocol !== "https:" ||
      url.pathname !== "/tutor" ||
      url.search ||
      url.hash ||
      url.username ||
      url.password
    )
      return local;
    const combined = AbortSignal.any([signal, AbortSignal.timeout(timeout)]);
    const r = await send(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(x),
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: combined,
    });
    if (!r.ok || !r.body) return local;
    const reader = r.body.getReader(),
      decoder = new TextDecoder();
    let size = 0,
      body = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if ((size += value.length) > 4096) {
        await reader.cancel();
        return local;
      }
      body += decoder.decode(value, { stream: true });
    }
    return combined.aborted
      ? local
      : (approved(x, JSON.parse(body + decoder.decode())) ?? local);
  } catch {
    return local;
  }
}
