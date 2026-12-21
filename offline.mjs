import fs from "node:fs";
import { createHash } from "node:crypto";
fs.copyFileSync("release.json", "dist/release.json");
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter(
    (f) =>
      fs.statSync("dist/" + f).isFile() &&
      f !== "sw.js" &&
      (!f.endsWith("-512.webp")||f.endsWith("radi-saluda-512.webp")) &&
      !/aula[\\/]png/.test(f),
  )
  .map((f) => f.replaceAll("\\", "/"));
const hash = createHash("sha256");
for (const f of files) hash.update(fs.readFileSync("dist/" + f));
fs.writeFileSync(
  "dist/sw.js",
  `const cache='radica-academy-${hash.digest("hex").slice(0, 16)}'
const files=${JSON.stringify(["./", ...files])}
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'}))))))
self.addEventListener('message',e=>{if(e.data==='RADICA_UPDATE')e.waitUntil(self.skipWaiting())})
self.addEventListener('activate',e=>e.waitUntil((async()=>{
for(const key of await caches.keys())if(/^radica-(?:academy-)?(?:[0-9]+-)?[a-f0-9]{16}$/.test(key)&&key!==cache)await caches.delete(key)
await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
if(e.request.mode==='navigate'&&e.request.url.split('?')[0]===self.registration.scope){
 e.respondWith(caches.open(cache).then(async c=>await c.match(self.registration.scope)||fetch(e.request)));return
}
if(e.request.method==='GET'&&files.some(path=>new URL(path,self.registration.scope).href===e.request.url.split('#')[0]))
e.respondWith(caches.open(cache).then(async c=>await c.match(e.request,{ignoreVary:true})||fetch(e.request)))
})`,
);
