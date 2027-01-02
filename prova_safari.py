# Tiro alla Papera con il motore di Safari: WebKit di Playwright (pw) oppure Safari vero nell'iPad simulato (sim)
import sys, time, json, os
U = "https://ducky1978.github.io/tiroallapapera/"; M = sys.argv[1]; os.makedirs("esiti", exist_ok=True); D = open("esiti/%s_tiro.txt" % M, "w")
def dire(*a): print(*a, flush=True); D.write(" ".join(map(str, a)) + "\n"); D.flush()
STATO = "JSON.stringify({w:innerWidth,h:innerHeight,v:VI.nome,punti:scena.punti,colpi:scena.colpi,vinti:DATO.vinti,tempo:Math.round(scena.tempo),tela:[cv.width,cv.height],premi:BACHECA.ordine.filter(n=>PRE[n]&&PRE[n].im).length,chiaro:(()=>{const g=cv.getContext('2d'),d=g.getImageData(0,0,cv.width,cv.height).data;let s=0;for(let i=0;i<d.length;i+=4000)s+=d[i]+d[i+1]+d[i+2];return Math.round(s/(d.length/4000)/3)})(),err:window.__err||window.__e||0})"
def giro(n, js, tocca, foto):
    def att(e, s):
        a = time.time()
        while time.time() - a < s:
            try:
                if js("(()=>{try{return !!(%s)}catch(x){return false}})()" % e): return True
            except Exception: pass
            time.sleep(.5)
        return False
    def punto(X, Y): r = json.loads(js("JSON.stringify((()=>{const r=cv.getBoundingClientRect();return [r.left+%s*r.width/W,r.top+%s*r.width/W]})())" % (X, Y))); tocca(r[0], r[1])
    def zona(k): z = json.loads(js("JSON.stringify((()=>{const z=ZONE.find(z=>z.id==='%s');return z?[z.r[0]+z.r[2]/2,z.r[1]+z.r[3]/2]:null})())" % k) or "null"); dire(n, "tasto", k, bool(z)); z and punto(*z)
    def passo(x): foto("esiti/%s_tiro_%s_%s.png" % (M, n, x)); dire(n, x, js(STATO))
    dire(n, "aperto", att("window.pronto&&PEZZI", 90)); att("BACHECA.ordine.every(n=>PRE[n]&&PRE[n].im)", 40); js("(()=>{const a=document.querySelector('#a_casa button');a&&a.click()})();0"); passo("0")
    for i in range(5): punto(1000, 656); time.sleep(1.1)
    dire(n, "fine partita", att("VI.nome==='fine'", 25)); time.sleep(1.5); passo("1")
    js("scena.punti=3000;salva();VI.t0=0;0"); zona("continua"); time.sleep(1); js("scena.colpi=0;scena.ultimo=T;0"); dire(n, "scelta", att("VI.nome==='fine'", 10)); time.sleep(1.5); passo("2")
    p = js("VI.lista[0]&&VI.lista[0].nome"); zona(p); time.sleep(1); zona("prendi"); dire(n, "armadio", att("VI.nome==='bacheca'", 8)); time.sleep(2); passo("3"); zona("ics"); time.sleep(1.5); dire(n, "salvato", js("MEMORIA.getItem('tiroallapapera')"))
if M == "pw":
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.webkit.launch()
        for n, w, h in (("ipad", 1180, 820), ("iphone", 844, 390)):
            try:
                x = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, has_touch=True, user_agent=p.devices["iPad Pro 11"]["user_agent"]); g = x.new_page()
                g.add_init_script("window.__e=[];addEventListener('error',e=>__e.push(String(e.message)),true);addEventListener('unhandledrejection',e=>__e.push('p '+e.reason))"); g.goto(U)
                giro(n, g.evaluate, g.touchscreen.tap, lambda f: g.screenshot(path=f))
            except Exception as e: dire(n, "FERMO", repr(e)[:600])
else:
    from selenium import webdriver
    from selenium.webdriver.common.actions.action_builder import ActionBuilder
    from selenium.webdriver.common.actions.pointer_input import PointerInput
    o = webdriver.SafariOptions(); o.set_capability("platformName", "iOS"); o.set_capability("safari:useSimulator", True); o.set_capability("safari:deviceType", "iPad")
    d = webdriver.Safari(options=o); d.set_script_timeout(30)
    def dito(x, y): a = ActionBuilder(d, mouse=PointerInput("touch", "dito"), duration=60); q = a.pointer_action; q.move_to_location(int(x), int(y)); q.pointer_down(); q.pause(.05); q.pointer_up(); a.perform()
    try: d.get(U); giro("ipad", lambda s: d.execute_script("return eval(arguments[0])", s), dito, d.save_screenshot)
    except Exception as e: dire("FERMO", repr(e)[:900])
    d.quit()