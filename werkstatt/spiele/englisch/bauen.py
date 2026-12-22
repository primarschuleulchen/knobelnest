# Baut die Englisch-Spiele der Klassenkiste. Zurzeit: «City Riders» (früher «Owl Town», die Dateien heissen noch so) (3D-Stadt: Orte, Berufe, Wegbeschreibungen).
# Aufruf im Repo-Hauptordner:  python3 werkstatt/spiele/englisch/bauen.py
#
# Ergebnis:
#   englisch/owl-town.html               das Spiel (liegt auf GitHub Pages)
#   englisch/englisch-spielpaket.json    Paket zum Importieren (Verwaltung → «Spielpaket importieren», nur ein kurzer Verweis)
#
# Wie die Knobelspiele: In der Tabelle «games» steht nur ein Verweis (<meta name="knobelnest-url" content="englisch/…">).
# Verbesserungen kommen also über GitHub (dann EN_VER in app.js erhöhen), ohne neues Hochladen.
# Rahmen (Stufen-Menü, Sterne, Ton, Meldungen an das Portal) und Stil kommen aus werkstatt/spiele/gedaechtnis/bauen.py.
# Das eigentliche Spiel steht in owl-town.js und owl-town.css, Start und Auswahl in start.js, die 3D-Welt in baukasten.js, gebaeude.js und stadt.js (gleicher Ordner).
import base64, importlib.util, json, os, sys
sys.dont_write_bytecode = True

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HIER, '..', '..', '..'))
ZIEL = os.path.join(REPO, 'englisch')

_spec = importlib.util.spec_from_file_location('gd_bauen', os.path.join(REPO, 'werkstatt', 'spiele', 'gedaechtnis', 'bauen.py'))
GD = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(GD)


def rep(s, alt, neu, n=1):
    c = s.count(alt)
    if c != n: raise SystemExit(f'Anzahl {c} statt {n}: {alt[:70]}')
    return s.replace(alt, neu)


# Spielstand unter eigenem Namen («en»), sechste Stufenfarbe, Knopf «Free ride» im Menü
FRAME = GD.FRAME
FRAME = rep(FRAME, "data: { gd: s }", "data: { en: s }")
FRAME = rep(FRAME, "localStorage.setItem('gd', s)", "localStorage.setItem('en', s)")
FRAME = rep(FRAME, "x.store && x.store.gd", "x.store && x.store.en")
FRAME = rep(FRAME, "localStorage.getItem('gd')", "localStorage.getItem('en')")
FRAME = rep(FRAME, "var LV_COL = ['#e9f1e3', '#dcf0fd', '#fbf3dc', '#fcefed', '#efe7f7'];", "var LV_COL = ['#e9f1e3', '#dcf0fd', '#fbf3dc', '#fcefed', '#efe7f7', '#e3f4f1'];")
FRAME = rep(FRAME, "function stopAll() { TM.forEach(clearTimeout); TM = []; }", "function stopAll() { TM.forEach(clearTimeout); TM = []; if (typeof stopSay === 'function') stopSay(); }")  # Vorlesen stoppen bei Stufen, Ende, Zurück
# Eigenes Stufen-Menü als Pfad (G.menu, wie der Kleiderschrank)
FRAME = rep(FRAME, "function menu() {\n  stopAll(); RUN++; CUR = -1; KN.level(null);", "function menu() {\n  stopAll(); RUN++; CUR = -1; KN.level(null);\n  if (G.menu) { G.menu(); return; }")
# Neue Sterne vom Portal: nur die Anzeige nachführen (G.stand), Schluss-Seite mit der Stadt dahinter (G.nachEnde), «← Town» statt «← Stufen»
FRAME = rep(FRAME, "if (booted && CUR < 0) menu();", "if (booted && CUR < 0) G.stand();")
FRAME = rep(FRAME, "function () { if (CUR < 0) menu(); }", "function () { if (CUR < 0) G.stand(); }")
FRAME = rep(FRAME, "app.querySelector('[data-again]').onclick", "if (G.nachEnde) G.nachEnde(i, q);\n  app.querySelector('[data-again]').onclick")
FRAME = rep(FRAME, ">← Stufen</button>", ">← Town</button>")
FRAME = rep(FRAME, "data-menu>Stufen</button>", "data-menu>← Town</button>")

# Lautsprecher gezeichnet wie in den Knobelspielen
sys.path.insert(0, os.path.join(HIER, '..', 'knobelspiele')); import ikonen
FRAME = rep(FRAME, "function sndBtn() {", ikonen.ICON_JS + "function sndBtn() {")
FRAME = rep(FRAME, "(ST.mute ? '🔇' : '🔊') + '</button>'", "ik(ST.mute ? 'stumm' : 'laut', 22) + '</button>'")
FRAME = rep(FRAME, "b.textContent = ST.mute ? '🔇' : '🔊';", "b.innerHTML = ik(ST.mute ? 'stumm' : 'laut', 22);")

def logo(name):
    # Logo des Spiels (rund, durchsichtige Ecken, eigener Goldrand) direkt eingebettet, damit es auch als Artefakt läuft
    with open(os.path.join(HIER, 'logos', name + '.webp'), 'rb') as f:
        return '<img class="logo" alt="" src="data:image/webp;base64,' + base64.b64encode(f.read()).decode() + '">'


SPIELE = [dict(
    id='owl-town', titel='City Riders', icon=logo('owl-town'), fach='Englisch', thema='Town, jobs & directions', stufe='4.–6. Klasse', sort=1, n=10,
    sterne={'modus': 'sammeln', 'pro': 10, 'max': 3, 'proLevel': True, 'proTag': False},  # je 10 richtige Aufgaben 1 Stern, pro Stufe bis 3
    kurz='3D-Stadt: Gebäude und Berufe finden, mit dem Velo nach Wegbeschreibungen fahren.',
    intro='',
    levels=[
        dict(name='Places', info='Finde die Orte: bakery, church, library …', typ='ort'),
        dict(name='Jobs', info='Wo arbeitet the vet, the baker, the pilot …?', typ='job'),
        dict(name='Short routes', info='turn left · turn right · go straight on', typ='weg', ev=[1, 2], round='no', bridge='no', straight=.3),
        dict(name='Long routes', info='at the second crossing · cross the bridge · go past', typ='weg', ev=[2, 3], round='no', bridge='any', lm=True, straight=.45),
        dict(name='Roundabout', info='take the first / second / third exit', typ='weg', ev=[2, 4], round='need', bridge='any', lm=True, straight=.35),
        dict(name='Listening', info='Nur hören – wie wenn dir jemand den Weg erklärt', typ='weg', ev=[2, 3], round='any', bridge='any', lm=True, listen=True, straight=.35),
    ])]


def lies(name):
    with open(os.path.join(HIER, name), encoding='utf-8') as f: return f.read()


def figuren():
    # Menschen mit Berufskleidern, siehe figuren.py. Die früheren Zeichnungen (leute/) und das GLB-Modell (modelle/) werden nicht mehr verwendet.
    sp = importlib.util.spec_from_file_location('ow_figuren', os.path.join(HIER, 'figuren.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    return m.daten()


def game_html(s):
    meta = json.dumps(s['sterne'], ensure_ascii=False).replace('"', '&quot;')
    g = {'title': s['titel'], 'icon': s['icon'], 'intro': s['intro'], 'n': s['n'], 'levels': s['levels']}
    return ('<!doctype html>\n<html lang="de-CH">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
            f'<meta name="knobelnest-sterne" content="{meta}">\n'
            '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js"}}</script>\n'
            f'<title>{s["titel"]}</title>\n<style>{GD.CSS.replace("__SCHRIFT__", GD.schrift())}{lies(s["id"] + ".css")}</style>\n</head>\n<body>\n<div id="app"></div>\n'
            f'<script>\nvar G = {json.dumps(g, ensure_ascii=False)};\nvar LEUTE = {json.dumps(figuren(), ensure_ascii=False)};\n{lies("baukasten.js")}\n{lies("gebaeude.js")}\n{lies("stadt.js")}\n{lies(s["id"] + ".js")}\n{lies("start.js")}\n{FRAME}\n</script>\n</body>\n</html>\n')


def stub_html(s):
    meta = json.dumps(s['sterne'], ensure_ascii=False).replace('"', '&quot;')
    return ('<!doctype html><html lang="de-CH"><head><meta charset="utf-8">'
            f'<meta name="knobelnest-url" content="englisch/{s["id"]}.html">'
            f'<meta name="knobelnest-sterne" content="{meta}">'
            f'<title>{s["titel"]}</title></head><body><p>{s["titel"]}: Dieses Spiel liegt in der Klassenkiste im Ordner englisch/.</p></body></html>')


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for s in SPIELE:
        with open(os.path.join(ZIEL, s['id'] + '.html'), 'w', encoding='utf-8') as f: f.write(game_html(s))
    paket = {'format': 'knobelnest-spielpaket', 'games': [
        {'title': s['titel'], 'description': s['kurz'], 'fach': s['fach'], 'thema': s['thema'], 'stufe': s['stufe'], 'sort': s['sort'], 'html': stub_html(s)} for s in SPIELE]}
    with open(os.path.join(ZIEL, 'englisch-spielpaket.json'), 'w', encoding='utf-8') as f: json.dump(paket, f, ensure_ascii=False, indent=1)
    print(len(SPIELE), 'Englisch-Spiel(e) gebaut (Ordner englisch/)')
