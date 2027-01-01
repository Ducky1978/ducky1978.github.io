"use strict";
// solo nella versione per iPhone e iPad (Safari, schermata Home), caricato prima del gioco: salvataggi, suoni, gioco senza internet, avviso per la schermata Home
(() => {
  const ID = "diariodivita", APP = !!"1";
  // i giochi stanno tutti sullo stesso indirizzo: ognuno tiene i suoi salvataggi sotto il suo nome
  const pre = ID + "|"; window.MEMORIA = {
    getItem: k => localStorage.getItem(pre + k), setItem: (k, v) => localStorage.setItem(pre + k, v), removeItem: k => localStorage.removeItem(pre + k),
    get length() { return this.chiavi().length; }, key(i) { return this.chiavi()[i] ?? null; }, chiavi: () => Object.keys(localStorage).filter(k => k.startsWith(pre)).map(k => k.slice(pre.length)), clear() { for (const k of this.chiavi()) this.removeItem(k); }
  };
  // Safari lascia suonare solo dopo un tocco, e non gli elementi audio fatti partire piu' tardi: con Web Audio basta il primo tocco
  const AC = new (window.AudioContext || window.webkitAudioContext)(), BUF = {}; let giroTutti = 0;
  const prendi = u => BUF[u] || (BUF[u] = fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(b => { BUF[u].pronto = b; return b; })), sicuro = u => prendi(u).catch(() => { delete BUF[u]; return null; });
  window.Audio = class extends EventTarget {
    constructor(u = "") { super(); this._v = 1; this._l = false; this._r = 1; this._da = 0; this.paused = true; this.ended = false; this.muted = false; this.preload = ""; this.giro = 0; this.onended = null; this.onerror = null; this.src = u; }
    get src() { return this._u; } set src(u) { this.pause(); this._da = 0; this._u = String(u || "").replace(/\.ogg$/, ".mp3"); if (this._u && !this._u.startsWith("blob:")) sicuro(this._u); }
    get volume() { return this._v; } set volume(v) { this._v = Math.max(0, Math.min(1, +v || 0)); if (this.v) this.v.gain.value = this.muted ? 0 : this._v; }
    get loop() { return this._l; } set loop(v) { this._l = !!v; if (this.s) this.s.loop = this._l; }
    get playbackRate() { return this._r; } set playbackRate(v) { this._r = +v || 1; if (this.s) this.s.playbackRate.value = this._r; }
    get duration() { const b = (BUF[this._u] || {}).pronto; return b ? b.duration : NaN; } get readyState() { return (BUF[this._u] || {}).pronto ? 4 : 0; }
    get currentTime() { return this.s ? (this._da + (AC.currentTime - this._t) * this._r) % ((this.duration || 1e9) + (this._l ? 0 : 1)) : this._da; }
    set currentTime(t) { const va = !!this.s; this._da = Math.max(0, +t || 0); if (va) { this.ferma(); this.parte((BUF[this._u] || {}).pronto); } }
    load() { if (this._u) sicuro(this._u); }
    cloneNode() { const a = new window.Audio(this._u); a._v = this._v; a._l = this._l; a._r = this._r; return a; }
    ferma() { this.giro++; if (this.s) { const s = this.s; this.s = null; s.onended = null; try { s.stop(); } catch (e) {} } }
    pause() { if (this.s) this._da = this.currentTime; this.ferma(); this.paused = true; }
    parte(b) {
      if (!b) return; if (this._da >= b.duration) this._da = 0; const s = this.s = AC.createBufferSource(), v = this.v = AC.createGain(); s.buffer = b; s.loop = this._l; s.playbackRate.value = this._r; v.gain.value = this.muted ? 0 : this._v; s.connect(v); v.connect(AC.destination); this._t = AC.currentTime;
      s.onended = () => { if (this.s !== s) return; this.s = null; this.paused = true; this.ended = true; this._da = 0; const e = new Event("ended"); if (this.onended) this.onended(e); this.dispatchEvent(e); }; s.start(0, this._da);
    }
    async play() {
      if (this.s) return; this.ferma(); this.paused = false; this.ended = false; const g = this.giro, da = performance.now(), b = (BUF[this._u] || {}).pronto || await sicuro(this._u); if (g !== this.giro || this.paused) return;
      if (AC.state !== "running") { this.paused = true; throw new DOMException("serve un tocco", "NotAllowedError"); }      // come fa Safari: chi vuole ci riprova
      if (!b) { this.paused = true; throw new DOMException("manca", "NotSupportedError"); } if (!this._l && performance.now() - da > 700) { this.paused = true; this.ended = true; if (this.onended) this.onended(new Event("ended")); return; }      // arrivato troppo tardi: meglio zitto che fuori tempo
      this.parte(b);
    }
  };
  const sveglia = () => { if (AC.state !== "running") AC.resume().catch(() => {}); }; for (const e of ["pointerdown", "touchend", "click", "keydown"]) addEventListener(e, sveglia, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) AC.suspend().catch(() => {}); else sveglia(); }); window.iPadAudio = { AC, BUF };
  // la lettura ad alta voce con la voce di iPhone e iPad; quando ha finito un pezzo lo dice come fa l'app Android
  window.VOCE = window.speechSynthesis && {
    ttsSpeak(t, lingua, passo, id) { const S = speechSynthesis, u = this.u = new SpeechSynthesisUtterance(t), l = lingua === "it" ? "it-IT" : lingua, v = S.getVoices().find(x => x.lang.replace("_", "-").startsWith(l)); S.cancel(); u.lang = l; if (v) u.voice = v; u.rate = passo || 1; u.onend = () => { if (this.u === u) window.onTtsDone(id, true); }; u.onerror = () => { if (this.u === u) window.onTtsDone(id, false); }; S.speak(u); },
    ttsStop() { this.u = null; speechSynthesis.cancel(); }
  };
  addEventListener("pagehide", () => window.VOCE && VOCE.ttsStop());
  // un file da tenere o mandare: il foglio «Condividi» di iPhone e iPad (da li' anche «Salva su File»)
  window.SALVA = async (dati, nome, chiedi) => {
    const f = new File([dati], nome, { type: dati.type || "application/json" });
    if (!(navigator.canShare && navigator.canShare({ files: [f] }))) { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = nome; a.click(); return; }
    try { await navigator.share({ files: [f] }); } catch (e) { if (e.name === "NotAllowedError" && chiedi && await chiedi()) await navigator.share({ files: [f] }).catch(() => {}); }      // Safari lo vuole subito dopo un tocco
  };
  // la stampa: dalla schermata Home non si aprono altre finestre
  const apre = window.open.bind(window); window.open = (u, ...a) => { if (u) return apre(u, ...a); const f = document.createElement("iframe"); f.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;opacity:0;pointer-events:none;border:0;z-index:-1"; document.body.append(f); const w = f.contentWindow; w.addEventListener("afterprint", () => setTimeout(() => f.remove(), 500)); return w; };
  const stile = t => document.head.append(Object.assign(document.createElement("style"), { textContent: t }));
  if (!APP) stile("#t_esci, #i_esci { display: none !important; } html, body { position: fixed; inset: 0; width: 100%; overscroll-behavior: none; -webkit-touch-callout: none; } img { -webkit-user-drag: none; }"); stile("#a_casa { position: fixed; z-index: 2147483000; top: max(8px, env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 12px; width: max-content; max-width: 94vw; box-sizing: border-box; padding: 8px 10px 8px 18px; border-radius: 16px; background: #F6E7CC; color: #3B2412; font: bold 17px Georgia, serif; box-shadow: 0 6px 22px rgba(0,0,0,.5); } #a_casa svg { vertical-align: -6px; margin: 0 4px; } #a_casa a { color: inherit; } #a_casa button { all: unset; box-sizing: border-box; width: 44px; height: 44px; flex: none; border-radius: 10px; background: #3B2412; color: #F6E7CC; font: 20px/44px sans-serif; text-align: center; cursor: pointer; }");      // da una pagina non si puo' chiudere l'app
  if (!APP) for (const e of ["gesturestart", "dblclick"]) document.addEventListener(e, x => x.preventDefault(), { passive: false });
  // «Aggiorna» nelle impostazioni: cerca la versione nuova e si riapre
  window.AGGIORNA = async () => {
    const d = document.getElementById("agg_d") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "agg_d" })); d.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483001;font:bold 24px Georgia,serif;color:#3B2412;background:#F6E7CC;border:3px solid #7A4A14;border-radius:16px;padding:18px 34px;box-shadow:0 8px 26px rgba(0,0,0,.6);white-space:nowrap";
    const di = (t, via) => { d.textContent = t; clearTimeout(d.t); if (via) d.t = setTimeout(() => d.remove(), 2200); }; di("Un momento…");
    try {
      const r = await navigator.serviceWorker.getRegistration(); if (!r) throw 0; let s = null; r.addEventListener("updatefound", () => { s = r.installing; }); await r.update(); for (let i = 0; i < 15 && !s; i++) { s = r.installing || r.waiting; if (!s) await new Promise(ok => setTimeout(ok, 100)); }
      if (!s) return di("Hai già l'ultima", true); const guarda = () => { if (s.state === "activated") location.reload(); else if (s.state === "redundant") di("Controlla internet e riprova", true); }; s.addEventListener("statechange", guarda); guarda();
    } catch (e) { di("Controlla internet e riprova", true); }
  };
  if ("serviceWorker" in navigator) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => r.active.postMessage("tutto"), 4000)).catch(() => {}));
    // la versione nuova e' pronta: se non si e' ancora toccato niente si riapre da sola, altrimenti un tasto
    let toccato = false, fatto = !navigator.serviceWorker.controller; addEventListener("pointerdown", () => { toccato = true; }, true);
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (fatto) { fatto = false; return; } fatto = true; if (!toccato) return location.reload();
      const b = document.createElement("button"); b.id = "nuovaV"; b.textContent = "Aggiorna il gioco"; b.style.cssText = "position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;font:bold 20px Georgia,serif;color:#3B2412;background:#F6AE3C;border:2px solid #7A4A14;border-radius:14px;padding:12px 26px;box-shadow:0 6px 18px rgba(0,0,0,.5)"; b.onclick = e => { e.stopPropagation(); location.reload(); }; document.body.append(b); });
  } if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  const U = navigator.userAgent, IOS = /iPad|iPhone/.test(U) || /Mac/.test(U) && navigator.maxTouchPoints > 1, ALTRO = !!navigator.brave || /CriOS|FxiOS|EdgiOS|OPT\/|DuckDuckGo/.test(U);
  if (IOS && !navigator.standalone && !matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches) addEventListener("DOMContentLoaded", () => {
    const a = document.createElement("div"), x = document.createElement("button"); a.id = "a_casa"; x.textContent = "✕"; x.setAttribute("aria-label", "Chiudi"); x.onclick = () => a.remove();
    if (ALTRO) { const l = document.createElement("a"); l.textContent = "Apri in Safari"; l.href = "x-safari-" + location.href.split(/[?#]/)[0]; a.append(l); }
    else { const t = document.createElement("span"); t.innerHTML = 'Tocca <svg viewBox="0 0 24 30" width="22" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-label="Condividi"><path d="M8 11H4v16h16V11h-4M12 19V3M7.5 7 12 2.5 16.5 7"/></svg> e poi «Aggiungi alla schermata Home»'; a.append(t); }
    a.append(x); for (const e of ["pointerdown", "touchstart", "mousedown", "click"]) a.addEventListener(e, v => v.stopPropagation()); document.body.append(a);
  });
})();
