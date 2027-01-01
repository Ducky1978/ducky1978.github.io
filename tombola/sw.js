"use strict";
// apre i pacchi e tiene il gioco sull'iPad: dopo la prima volta si gioca senza internet
const NOME = "g_tombola-07a7b297e2", PACCHI = ["pacco1.bin", "pacco2.bin", "pacco3.bin", "pacco4.bin", "pacco5.bin", "pacco6.bin", "pacco7.bin", "pacco8.bin", "pacco9.bin", "pacco10.bin", "pacco11.bin"];
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(NOME);
  for (const p of PACCHI) { const r = await fetch(p, { cache: "no-cache" }); if (!r.ok) throw new Error(p); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true); let da = 4 + n;
    for (const [u, t, l] of JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)))) { await c.put(new Request(u), new Response(b.slice(da, da + l), { headers: { "Content-Type": t, "Content-Length": String(l) } })); da += l; } }
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => { const vecchia = (await caches.keys()).some(n => ["c2e59ba765", "73593a2cab", "707e7fc4ec", "136a051fb3", "a06ad19bbd"].some(v => n.endsWith(v))); for (const n of await caches.keys()) if (n.startsWith("g_tombola-") && n !== NOME) await caches.delete(n); await self.clients.claim(); if (vecchia) for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url).catch(() => {}); })()));
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return; e.respondWith((async () => { const c = await caches.open(NOME); return await c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true }) || fetch(e.request); })()); });
