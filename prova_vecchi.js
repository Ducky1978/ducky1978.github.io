// Diario di Vita nei Safari piu' vecchi: apre i pacchi, serve la pagina e fa il giro fino al bosco. Uso: node prova_vecchi.js <nome> <cartella del gioco>
const fs = require("fs"), http = require("http"), path = require("path"), { webkit } = require("playwright");
const N = process.argv[2], S = process.argv[3], F = {}; fs.mkdirSync("esiti", { recursive: true }); const R = [];
const dire = (...a) => { const t = a.map(x => typeof x === "string" ? x : JSON.stringify(x)).join(" "); console.log(t); R.push(t); fs.writeFileSync("esiti/v" + N + ".txt", R.join("\n") + "\n"); };
for (const p of fs.readdirSync(S).filter(f => /^pacco\d+\.bin$/.test(f))) { const b = fs.readFileSync(path.join(S, p)), n = b.readUInt32LE(0); let da = 4 + n; for (const [u, t, l] of JSON.parse(b.slice(4, 4 + n).toString("utf8"))) { F[u === "./" ? "" : u] = [t, b.slice(da, da + l)]; da += l; } }
const srv = http.createServer((q, r) => { const f = F[decodeURIComponent(q.url.split("?")[0].slice(1))]; if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": f[0], "Content-Length": f[1].length }); r.end(f[1]); });
const dormi = ms => new Promise(s => setTimeout(s, ms));
const MIS = `(()=>{const g=s=>{const e=document.querySelector(s);if(!e)return '-';const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round).join(',')};const o={w:innerWidth,h:innerHeight};for(const s of ['#shelf','#shelfBody','.h-top','#bk','.h-bottom','#bk .hrow','#cnd','#bk .spine','#sec','#sec .spg','#lkOk','.ftree'])o[s]=g(s);return o})()`;
(async () => {
  await new Promise(s => srv.listen(0, "127.0.0.1", s)); const U = "http://localhost:" + srv.address().port + "/"; const b = await webkit.launch(); dire("WebKit", b.version());
  for (const [n, w, h] of [["sdraiato", 1080, 810], ["piedi", 810, 1080]]) {
    const err = []; let g;
    try {
      const x = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true }); g = await x.newPage(); g.on("pageerror", e => err.push(String(e.message).slice(0, 200))); g.on("console", m => { if (m.type() === "error") err.push("c " + m.text().slice(0, 160)); });
      const js = s => g.evaluate(s), att = async (s, t) => { const a = Date.now(); while (Date.now() - a < t) { if (await js(`(()=>{try{return !!(${s})}catch(e){return false}})()`)) return true; await dormi(200); } return false; };
      const c = s => js(`(()=>{const e=document.querySelector('${s}');if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`), foto = k => g.screenshot({ path: `esiti/v${N}_${n}_${k}.png` });
      await g.goto(U); if (n === "sdraiato") dire("sa fare", await js(`({ar:CSS.supports('aspect-ratio','1/2'),inset:CSS.supports('inset','0'),cq:CSS.supports('container-type','inline-size'),has:CSS.supports('selector(:has(a))'),clip:CSS.supports('overflow-x','clip'),gap:CSS.supports('gap','1px'),dvh:CSS.supports('height','1dvh')})`));
      const ap = await att("document.querySelector('#lk2')", 20000); dire(n, "si apre", ap); await foto(0); dire(n, await js(MIS)); if (!ap) { dire(n, "errori", err); continue; }
      await js("lk1.value=lk2.value='papera';0"); let k = await c("#lkOk"); await g.touchscreen.tap(k[0], k[1]); dire(n, "chiuso a chiave", await att("lockscr.hidden&&S.settings.pwd", 15000)); await dormi(2500); await foto(1); dire(n, await js(MIS));
      k = await c("#cnd"); await g.touchscreen.tap(k[0], k[1]); await dormi(120); await g.touchscreen.tap(k[0], k[1]); dire(n, "lucchetto", await att("!lockscr.hidden", 4000)); await dormi(800); await js("lk1.value='papera';0"); k = await c("#lkOk"); await g.touchscreen.tap(k[0], k[1]); dire(n, "candela pronta", await att("SEC.armed", 10000));
      k = await c("#cnd"); await g.mouse.move(k[0], k[1]); await g.mouse.down(); for (let i = 1; i < 13; i++) { await g.mouse.move(k[0], k[1] + 95 * i / 12); await dormi(30); } await g.mouse.up(); await dormi(5000); dire(n, "sportello", await js("SEC.open")); await foto(2);
      k = await c("#sec .spg"); await g.touchscreen.tap(k[0], k[1]); dire(n, "bosco", await att("stack[stack.length-1]==='forest'", 8000)); await dormi(9000); await foto(3); dire(n, await js(MIS));
    } catch (e) { dire(n, "FERMO", String(e.message).slice(0, 300)); if (g) await g.screenshot({ path: `esiti/v${N}_${n}_fermo.png` }).catch(() => {}); }
    dire(n, "errori", err);
  }
  await b.close(); process.exit(0);
})();
// giro 2: dopo le correzioni per i Safari vecchi
