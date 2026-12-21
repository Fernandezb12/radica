import fs from "node:fs";
import { createHash } from "node:crypto";
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => fs.statSync("dist/" + f).isFile() && f !== "sw.js")
  .map((f) => f.replaceAll("\\", "/"));
const hash = createHash("sha256");
for (const f of files) hash.update(fs.readFileSync("dist/" + f));
fs.writeFileSync(
  "dist/sw.js",
  `const cache='radica-${hash.digest("hex").slice(0, 16)}'
const files=${JSON.stringify(["./", ...files])}
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
for(const key of await caches.keys())if(key.startsWith('radica-')&&key!==cache)await caches.delete(key)
await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
e.respondWith(caches.open(cache).then(async c=>await c.match(e.request,{ignoreVary:true})||fetch(e.request)))
})`,
);
