# la home Matrix col motore di Safari
import sys, time, os
os.makedirs("esiti", exist_ok=True); M = sys.argv[1]; D = open("esiti/%s_home.txt" % M, "w")
def dire(*a): print(*a, flush=True); D.write(" ".join(map(str, a)) + "\n"); D.flush()
if M != "pw": dire("solo pw"); sys.exit()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.webkit.launch()
    for n, w, h, k in (("ipad", 820, 1100, "iPad Pro 11"), ("iphone", 390, 760, "iPhone 13")):
        x = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, has_touch=True, user_agent=p.devices[k]["user_agent"]); g = x.new_page(); g.add_init_script("window.__e=[];addEventListener('error',e=>__e.push(String(e.message)),true)")
        g.goto("https://ducky1978.github.io/?x=%d" % time.time()); time.sleep(3)
        for q in (3, 5.6, 9, 12.4): g.evaluate("window.provaT=%s" % q); time.sleep(1); g.screenshot(path="esiti/pw_home_%s_%s.png" % (n, q))
        g.evaluate("delete window.provaT"); qui = lambda: g.evaluate("document.querySelector('.pagina.qui').id"); r = []
        for i in range(5): g.tap("#avanti"); time.sleep(2); r.append(qui()); i == 0 and g.screenshot(path="esiti/pw_home_%s_giochi.png" % n)
        for a in ("utilita", "pc", "creazioni", "giochi", "home"): g.tap(".menu a[href='#%s']" % a); time.sleep(1.5); r.append(qui())
        dire(n, r, "dispositivo", g.evaluate("document.body.className"), "sborda", g.evaluate("document.documentElement.scrollWidth>innerWidth"), "errori", g.evaluate("__e"))
        g.tap(".menu a[href='#giochi']"); time.sleep(1.5); g.tap("#p-giochi a.per.ios"); time.sleep(5); dire(n, "apre", g.url)