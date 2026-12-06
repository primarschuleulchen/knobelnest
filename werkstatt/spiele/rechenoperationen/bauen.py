"""Rechenoperationen (Mathe): Übungen und Merkblätter.

Quelle ist die ganze Datei der Lehrerin: rechenoperationen.html (eigene Spiele, Merkblätter, Rahmen und die
vier eingebauten Übungen; Schrift, Eule und Logo sind eingebettet). An der Stelle __MODUS__ setzt dieses Skript,
wo die Seite läuft. Neue Fassungen der Lehrerin: Datei hier ersetzen, die Zeile window.RK_MODUS = … wieder durch
__MODUS__ ersetzen und keine Inhalte aus Lehrmitteln oder Lernkontrollen übernehmen.

  python3 werkstatt/spiele/rechenoperationen/bauen.py                 Klassenkiste: rechenoperationen/ (6 Spiele + Spielpaket)
  python3 werkstatt/spiele/rechenoperationen/bauen.py --eulenkiste P  zusätzlich die Eulenkiste-Fassung (ohne Sterne) nach P
  python3 werkstatt/spiele/rechenoperationen/bauen.py --artifact P    zusätzlich alles auf einer Seite (Sterne im Browser) nach P
"""
import json, os, sys, hashlib, re
H = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.normpath(os.path.join(H, '..', '..', '..'))
Q = open(os.path.join(H, 'rechenoperationen.html'), encoding='utf-8').read()
assert Q.count('__MODUS__') == 1, 'Die Zeile __MODUS__ fehlt in rechenoperationen.html'
for verboten in ('Lernkontrolle', 'LZK', 'Lernziele 5.5', 'Dossier', 'Themenbuch'):
    assert verboten not in Q, 'Bitte entfernen (Lehrmittel/Lernkontrolle): ' + verboten

def fassung(modus):
    return Q.replace('__MODUS__', 'window.RK_MODUS = ' + json.dumps(modus) + ';')

def kopf(titel, rest):
    return ('<!doctype html>\n<html lang="de-CH">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<title>' + titel + '</title>\n' + rest + '</head>\n<body>\n')

# ---- Klassenkiste: gemeinsames stil.css und spiel.js, pro Bereich eine kleine Seite
stil = Q.split('<style>', 1)[1].split('</style>', 1)[0]
skript = Q.split('<script>', 1)[1].rsplit('</script>', 1)[0].replace('__MODUS__', '')
EULE_IN = re.search(r"var EULE = '(data:image/webp;base64,[^']+)';", skript)
assert EULE_IN, 'EULE nicht gefunden'
skript = skript.replace(EULE_IN.group(1), '../bilder/eule.webp')
ZIEL = os.path.join(REPO, 'rechenoperationen')
os.makedirs(ZIEL, exist_ok=True)
open(os.path.join(ZIEL, 'stil.css'), 'w', encoding='utf-8').write(stil)
open(os.path.join(ZIEL, 'spiel.js'), 'w', encoding='utf-8').write(skript)
VER = hashlib.sha1((stil + skript).encode()).hexdigest()[:10]

# Datei, Bereich (id in BEREICHE), Titel, Beschreibung, Sterne
SEITEN = [
    ('im-kopf', 'kopf', 'Im Kopf', 'Runde Zahlen und Nullen schnell im Kopf rechnen.', 'eigene'),
    ('halbschriftlich', 'halb', 'Halbschriftlich', 'In Teilschritten rechnen: Rechenstrich und Teilprodukte.', 'eigene'),
    ('schriftlich', 'schrift', 'Schriftlich', 'Untereinander rechnen: Plus, Minus, Mal und Durch.', 'eigene'),
    ('flexibel-rechnen', 'flex', 'Flexibel rechnen', 'Rechentricks und Verteilungsgesetze mit Erklärung.', 'eigene'),
    ('fachwoerter', 'woerter', 'Fachwörter', 'Summand, Produkt, Quotient, Quersumme.', 'eigene'),
    ('merkblaetter', 'merk', 'Merkblätter', 'Theorie: So rechnest du, mit Beispielen zum Aufdecken.', 'aus'),
]
paket = []
for nr, (datei, bid, titel, text, sterne) in enumerate(SEITEN):
    seite = kopf('Rechenoperationen · ' + titel, '<link rel="stylesheet" href="stil.css?v=' + VER + '">\n') + \
        '<div id="app"></div>\n<script>window.RK_MODUS = ' + json.dumps({'ziel': 'klassenkiste', 'bereich': bid}) + ';</script>\n' + \
        '<script src="spiel.js?v=' + VER + '"></script>\n</body>\n</html>\n'
    open(os.path.join(ZIEL, datei + '.html'), 'w', encoding='utf-8').write(seite)
    meta = json.dumps({'modus': sterne}).replace('"', '&quot;')
    paket.append({'title': titel, 'description': text, 'fach': 'Mathematik', 'thema': 'Rechenoperationen', 'stufe': '5. Klasse', 'sort': nr + 1,
                  'html': '<!doctype html><html lang="de-CH"><head><meta charset="utf-8">'
                          '<meta name="knobelnest-url" content="rechenoperationen/' + datei + '.html">'
                          '<meta name="knobelnest-sterne" content="' + meta + '"><title>' + titel + '</title></head>'
                          '<body><p>' + titel + ': Dieses Spiel liegt in der Klassenkiste im Ordner rechenoperationen/.</p></body></html>'})
open(os.path.join(ZIEL, 'rechenoperationen-spielpaket.json'), 'w', encoding='utf-8').write(
    json.dumps({'format': 'knobelnest-spielpaket', 'games': paket}, ensure_ascii=False, indent=1) + '\n')
print('Klassenkiste: rechenoperationen/ (' + str(len(SEITEN)) + ' Spiele, Version ' + VER + ')')

def arg(n):
    return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
if arg('--eulenkiste'):
    open(arg('--eulenkiste'), 'w', encoding='utf-8').write(fassung({'ziel': 'eulenkiste'}))
    print('Eulenkiste:', arg('--eulenkiste'))
if arg('--artifact'):
    open(arg('--artifact'), 'w', encoding='utf-8').write(fassung({'ziel': 'artifact'}))
    print('Artifact:', arg('--artifact'))
