# prima che un programma nuovo prenda il posto del vecchio, mette da parte quante volte il vecchio era stato scaricato: GitHub riparte da zero
# Uso: storico.py <release.json> <cartella dei programmi nuovi> <casa>   (release.json = gh release view --json assets)
import json, os, sys, datetime
rel, nuovi, casa = sys.argv[1:4]; F = casa + "/scarichi/storico.json"; S = json.load(open(F, encoding="utf-8")) if os.path.exists(F) else {}
A = {a["name"]: a for a in json.load(open(rel, encoding="utf-8"))["assets"]}; V = {}
try:
    for a in json.load(open(casa + "/aggiorna/versioni.json", encoding="utf-8")).values(): V[a["apk"].rsplit(".", 1)[0]] = a["v"]
except (OSError, ValueError, KeyError): pass
for f in sorted(os.listdir(nuovi)):
    a = A.get(f)
    if not a or not a["downloadCount"]: continue
    i = a["id"]; L = S.setdefault(f, [])      # lo stesso file non si conta due volte
    if any(x.get("id") == i for x in L): continue
    L.append({"v": V.get(f.rsplit(".", 1)[0], ""), "n": a["downloadCount"], "fino": datetime.date.today().isoformat(), "id": i}); print("messi da parte", f, L[-1])
os.makedirs(os.path.dirname(F), exist_ok=True); json.dump(S, open(F, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
