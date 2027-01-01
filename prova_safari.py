# Diario di Vita con il motore di Safari: WebKit di Playwright (pw) oppure Safari vero nell'iPad simulato (sim)
import sys, time, json, os
U = "https://ducky1978.github.io/diariodivita/"; M = sys.argv[1]; os.makedirs("esiti", exist_ok=True); D = open("esiti/%s.txt" % M, "w")
def dire(*a): print(*a, flush=True); D.write(" ".join(map(str, a)) + "\n"); D.flush()
MIS = """JSON.stringify({w:innerWidth,h:innerHeight,ua:navigator.userAgent.slice(-60),err:window.__e||0,stack:typeof stack==='undefined'?0:stack,armed:typeof SEC==='undefined'?0:[SEC.armed,SEC.open],lock:document.getElementById('lockscr')?lockscr.hidden:0,disp:document.getElementById('shelfBody')?[getComputedStyle(shelfBody).display,getComputedStyle(shelfBody).gridTemplateColumns,getComputedStyle(shelfBody).gridTemplateRows]:0,r:['#shelf','#shelfBody','.h-top','#bk','.h-bottom','#bk .hrow','#cnd','#bk .spine','#sec','#lkOk'].map(s=>{const e=document.querySelector(s);if(!e)return s+' -';const r=e.getBoundingClientRect();return s+' '+[r.x,r.y,r.width,r.height].map(Math.round)}),testo:document.body.innerText.slice(0,80)})"""
def giro(n, js, tocca, trascina, foto):
    def c(s): return json.loads(js("JSON.stringify((()=>{const e=document.querySelector(%s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})())" % json.dumps(s)) or "null")
    def att(e, s):
        a = time.time()
        while time.time() - a < s:
            try:
                if js("(()=>{try{return !!(%s)}catch(x){return false}})()" % e): return True
            except Exception: pass
            time.sleep(.5)
        return False
    def passo(x): foto("esiti/%s_%s_%s.png" % (M, n, x)); dire(n, x, js(MIS))
    dire(n, "aperto", att("document.querySelector('#lk2')", 90)); passo("0")
    js("lk1.value=lk2.value='papera';0"); tocca(*c("#lkOk")); dire(n, "chiuso a chiave", att("lockscr.hidden&&S.settings.pwd", 20)); time.sleep(3); passo("1")
    k = c("#cnd")
    if not k: dire("niente candela"); return
    tocca(*k); time.sleep(.15); tocca(*k); dire(n, "lucchetto", att("!lockscr.hidden", 4)); time.sleep(1); passo("2")
    js("window.lk1&&(lk1.value='papera');0"); k2 = c("#lkOk")
    if k2: tocca(*k2)
    dire(n, "candela pronta", att("SEC.armed", 12)); k = c("#cnd"); trascina(k[0], k[1], k[0], k[1] + 95); time.sleep(5); dire(n, "sportello", att("SEC.open", 3)); passo("3")
    k = c("#sec .spg")
    if k: tocca(*k); dire(n, "bosco", att("stack[stack.length-1]==='forest'", 8)); time.sleep(5); passo("4")
if M == "pw":
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.webkit.launch()
        for n, w, h in (("sdraiato", 1180, 820), ("piedi", 820, 1180)):
            try:
                x = b.new_context(viewport={"width": w, "height": h}, has_touch=True, user_agent=p.devices["iPad Pro 11"]["user_agent"]); g = x.new_page()
                g.add_init_script("window.__e=[];addEventListener('error',e=>__e.push(String(e.message)),true);addEventListener('unhandledrejection',e=>__e.push('p '+e.reason))"); g.goto(U)
                def tra(a, b_, c_, d):
                    g.mouse.move(a, b_); g.mouse.down()
                    for i in range(1, 13): g.mouse.move(a, b_ + (d - b_) * i / 12); time.sleep(.03)
                    g.mouse.up()
                giro(n, g.evaluate, g.touchscreen.tap, tra, lambda f: g.screenshot(path=f))
            except Exception as e: dire(n, "FERMO", repr(e)[:600])
else:
    from selenium import webdriver
    from selenium.webdriver.common.actions.action_builder import ActionBuilder
    from selenium.webdriver.common.actions.pointer_input import PointerInput
    import subprocess
    o = webdriver.SafariOptions(); o.set_capability("platformName", "iOS"); o.set_capability("safari:useSimulator", True); o.set_capability("safari:deviceType", "iPad")
    d = webdriver.Safari(options=o); d.set_script_timeout(30)
    def dito(*p):
        a = ActionBuilder(d, mouse=PointerInput("touch", "dito"), duration=60); q = a.pointer_action; q.move_to_location(int(p[0][0]), int(p[0][1])); q.pointer_down()
        for z in p[1:]: q.move_to_location(int(z[0]), int(z[1]))
        q.pause(.05); q.pointer_up(); a.perform()
    def foto(f): d.save_screenshot(f); subprocess.run(["xcrun", "simctl", "io", "booted", "screenshot", f.replace(".png", "_schermo.png")])
    try:
        d.get(U); giro("ipad", lambda s: d.execute_script("return eval(arguments[0])", s), lambda x, y: dito((x, y)), lambda a, b, c, e: dito(*[(a, b + (e - b) * i / 10) for i in range(11)]), foto)
    except Exception as e: dire("FERMO", repr(e)[:900])
    d.quit()
