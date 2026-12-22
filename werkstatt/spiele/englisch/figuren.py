# Echte Menschen für Owl Town: Körper, Haut, Haare und Grundkleider aus MakeHuman (CC0, frei verwendbar),
# übernommen aus dem Spiel «Emergency heroes» der Lehrerin (Ordner figuren/).
# Dieses Skript färbt die Kleider für die Berufe um. Dazu wird für jedes Pixel der Kleider-Textur ausgerechnet,
# wo am Körper es sitzt (x = links/rechts, y = Höhe, z = vorne/hinten); so lassen sich Westen, Krawatten,
# Leuchtstreifen, Karos usw. einfach nach Körperstelle malen.
# Aufruf über bauen.py. Einzelne Berufe ändern: Liste BERUFE.
import base64, io, json, os
import numpy as np
from PIL import Image, ImageFilter

ORD = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'figuren')
N = 512
_cache = {}


def _al(x): return x + (-x & 3)


def koerper():
    if 'k' not in _cache:
        with open(os.path.join(ORD, 'koerper.json'), encoding='utf-8') as f: hm = json.load(f)
        with open(os.path.join(ORD, 'koerper.bin'), 'rb') as f: _cache['k'] = (hm, f.read())
    return _cache['k']


def karte(body):
    """Positions-Karte der Kleidung: P (N×N×3), Teil-Nummer (0 leer, 1 Oberteil, 2 Hose, 3 Schuhe, 4 Hemd innen, 5 Kragen)"""
    if body in _cache: return _cache[body]
    hm, B = koerper(); q = hm[body]['g'][1]; o = hm[body]['o'] + q['o']; v = q['v']
    p = np.frombuffer(B, np.int16, v * 3, o).reshape(-1, 3) / 8000.0; o += _al(v * 6) + _al(v * 3)
    uv = np.frombuffer(B, np.uint16, v * 2, o).reshape(-1, 2) / 65535.0; o += v * 12
    ix = np.frombuffer(B, np.uint16, q['i'], o).reshape(-1, 3)
    par = list(range(v))
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = {}
    for i, a in enumerate(p): par[f(i)] = f(key.setdefault(tuple(np.round(a, 3)), i))
    for a, b, c in ix: par[f(a)] = f(b); par[f(b)] = f(c)
    cs = {}
    for i in range(v): cs.setdefault(f(i), []).append(i)
    teil = np.zeros(v, int)
    for c in cs.values():
        P = p[c]; lo, hi = P.min(0), P.max(0)
        t = 3 if hi[1] < .6 else 2 if lo[1] < .3 and hi[1] < 2.4 else 1
        if t == 1 and lo[1] > 1.5 and hi[0] < .4: t = 5 if lo[1] > 2.6 else 4
        teil[c] = t
    X = uv[:, 0] * N; Y = uv[:, 1] * N
    PM = np.zeros((N, N, 3), np.float32); T = np.zeros((N, N), np.uint8)
    for a, b, c in ix:
        x0, x1 = int(max(0, np.floor(min(X[a], X[b], X[c])))), int(min(N - 1, np.ceil(max(X[a], X[b], X[c]))))
        y0, y1 = int(max(0, np.floor(min(Y[a], Y[b], Y[c])))), int(min(N - 1, np.ceil(max(Y[a], Y[b], Y[c]))))
        d = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(d) < 1e-9 or x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        l1 = ((Y[b] - Y[c]) * (gx - X[c]) + (X[c] - X[b]) * (gy - Y[c])) / d
        l2 = ((Y[c] - Y[a]) * (gx - X[c]) + (X[a] - X[c]) * (gy - Y[c])) / d
        l3 = 1 - l1 - l2; m = (l1 > -.08) & (l2 > -.08) & (l3 > -.08)
        if not m.any(): continue
        yy, xx = gy[m].astype(int), gx[m].astype(int)
        PM[yy, xx] = l1[m][:, None] * p[a] + l2[m][:, None] * p[b] + l3[m][:, None] * p[c]; T[yy, xx] = teil[a]
    # Rand nach aussen verlängern, damit an den Nähten nichts durchscheint
    for _ in range(10):
        leer = T == 0
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            T2 = np.roll(T, (dy, dx), (0, 1)); P2 = np.roll(PM, (dy, dx), (0, 1)); m = leer & (T2 > 0) & (T == 0)
            T[m] = T2[m]; PM[m] = P2[m]
    _cache[body] = (PM, T); return PM, T


def weich(a, r=12):   # weichzeichnen (dreimal Mittelwert über 2r+1 Pixel)
    for _ in range(3):
        for ax in (0, 1):
            c = np.cumsum(np.pad(a, [(r + 1, r) if k == ax else (0, 0) for k in (0, 1)], mode='edge'), axis=ax)
            n = a.shape[ax]; a = (np.take(c, np.arange(2 * r + 1, n + 2 * r + 1), axis=ax) - np.take(c, np.arange(n), axis=ax)) / (2 * r + 1)
    return a


def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


class Stoff:
    """Leinwand für ein Kleidungsstück: flaeche(maske, farbe) malt, der Faltenwurf des Originals bleibt erhalten"""
    def __init__(self, body, grund, falten=1.0):
        self.P, self.T = karte(body); self.body = body
        im = Image.open(os.path.join(ORD, grund + '.webp')).convert('RGB').resize((N, N), Image.LANCZOS)
        self.im = np.asarray(im).astype(np.float32); g = self.im.mean(-1) + 6; self.hell = g
        self.det = np.ones((N, N), np.float32)
        for t in range(1, 6):   # Falten = Helligkeit im Vergleich zur Umgebung im gleichen Teil
            m = (self.T == t).astype(np.float32)
            if m.sum() < 20: continue
            r = g / np.maximum(1, weich(g * m) / np.maximum(.02, weich(m))); self.det[m > 0] = np.clip(r, .62, 1.22)[m > 0]
        self.det = 1 + (self.det - 1) * falten; self.out = self.im.copy()
        self.x, self.y, self.z = self.P[..., 0], self.P[..., 1], self.P[..., 2]

    def teil(self, *t): return np.isin(self.T, t)
    def f(self, m, farbe, stark=1.0):
        c = rgb(farbe) if isinstance(farbe, str) else farbe
        d = self.det[..., None]
        if (c.mean() if c.ndim == 1 else 128) < 70: d = 1 + (d - 1) * 1.3
        n = np.clip(c * d + (d - 1) * 40, 0, 255)
        self.out[m] = (self.out * (1 - stark) + n * stark)[m]
    def vorne(self): return self.z > .16
    def png(self, q=80):
        a = np.clip(self.out, 0, 255).astype(np.uint8); buf = io.BytesIO()
        Image.fromarray(a).filter(ImageFilter.GaussianBlur(.35)).save(buf, 'WEBP', quality=q); return buf.getvalue()


def knoepfe(s, x, ys, r, farbe):
    for y in ys: s.f((np.hypot(s.x - x, s.y - y) < r) & (s.z > .2) & s.teil(1), farbe)


def anzug(jacke, hemd, krawatte, hose, schuh, fliege=None, streifen=None):
    """Anzug mit Hemd und Krawatte (Körper oldm)"""
    s = Stoff('oldm', 'c_oldm'); o = s.teil(1); innen = o & (s.hell > 128) & (np.abs(s.x) < .3) & (s.y > 1.9)
    s.f(o, jacke); s.f(s.teil(2), hose); s.f(s.teil(3), schuh); s.f(innen, hemd)
    if krawatte: s.f(innen & (np.abs(s.x) < .062) & (s.z > .24), krawatte)
    if fliege: s.f(o & (np.abs(s.x) < .13) & (np.abs(s.y - 2.66) < .035 + np.abs(s.x) * .35) & (s.z > .15), fliege)
    if streifen:   # goldene Ärmelstreifen
        ax = np.abs(s.x)
        for k in (0, .055, .11): s.f(o & (np.abs(ax - (.80 + k * .55)) < .011) & (s.y < 2.45), streifen)
    return s


def hemdhose(body, hemd, hose, schuh='#1b1b1e', guertel='#1c1a18', falten=1.0):
    """Hemd und Hose (Körper u1b Mann, u2b Frau)"""
    s = Stoff(body, 'c_pol1' if body == 'u1b' else 'c_pol2', falten); b = 1.76 if body == 'u1b' else 1.84
    o = s.teil(1, 4, 5); arm = np.abs(s.x) > .5
    s.taille = b; s.ob = o & ((s.y > b) | arm); s.un = o & ~((s.y > b) | arm)
    s.det = np.where(s.det > 1.12, 1.0, s.det)   # Aufschrift des Originals verschwindet
    s.f(s.ob, hemd); s.f(s.un, hose); s.f(s.teil(3), schuh)
    if guertel: s.f(s.un & (s.y > b - .07), guertel); s.f(s.un & (s.y > b - .065) & (np.abs(s.x) < .05) & (s.z > .15), '#c9b27a')
    return s


def leiste(s, farbe, x=0):   # Knopfleiste
    s.f(s.ob & (np.abs(s.x - x) < .008) & (s.z > .15), farbe)


def weste(s, farbe):   # Gilet mit V-Ausschnitt
    v = (s.y > 2.25) & (np.abs(s.x) < (s.y - 2.2) * .34) & (s.z > .05)
    s.f(s.ob & (np.abs(s.x) < .40) & (s.y < 2.80) & ~v, farbe)


def leuchtstreifen(s, m, ys, x_arm=(.58, .74)):
    for y in ys: s.f(m & (np.abs(s.x) < .47) & (np.abs(s.y - y) < .045), '#e8f26a'); s.f(m & (np.abs(s.x) < .47) & (np.abs(s.y - y) < .02), '#f2f4f4')
    for x in x_arm: s.f(m & (np.abs(np.abs(s.x) - x) < .04) & (np.abs(s.x) > .5), '#e8f26a'); s.f(m & (np.abs(np.abs(s.x) - x) < .018) & (np.abs(s.x) > .5), '#f2f4f4')


def karo(s, m, a, b, k=.12):
    s.f(m, a); q = lambda t: ((t / k) % 1) < .5
    s.f(m & q(s.x + s.z * .3), b, .5); s.f(m & q(s.y), b, .5)


def jacke(body, farbe, innen, hose, schuh, kragen=None):   # offene Jacke (u1a Mann, u2a Frau)
    s = Stoff(body, 'c_ski1' if body == 'u1a' else 'c_ski2', .8); s.det = np.where(s.teil(3), 1, s.det)
    s.f(s.teil(1), farbe); s.f(s.teil(4, 5), innen); s.f(s.teil(2), hose); s.f(s.teil(3), schuh)
    if kragen: s.f(s.teil(5), kragen)
    return s


# ------------------------------------------------------------------ Kleider pro Beruf
def _waitress():
    s = hemdhose('u2b', '#f6f5f2', '#20222a', '#17171a'); weste(s, '#23252e'); leiste(s, '#d8d6d0'); knoepfe(s, .0, (1.98, 2.08, 2.18), .013, '#c9b27a'); return s
def _chef():
    s = hemdhose('u1b', '#f7f7f5', '#5a5e66', '#1b1b1e', None); karo(s, s.un, '#e8e8e8', '#33363c', .07)
    for x in (-.1, .1): knoepfe(s, x, (1.95, 2.1, 2.25, 2.4), .018, '#2a2c30')
    s.f(s.ob & (s.y > 2.60) & (np.abs(s.x) < .26), '#c8262c'); return s
def _postman():
    s = hemdhose('u1b', '#9cc4e8', '#22355c'); leiste(s, '#6f9cc6'); s.f(s.ob & (np.abs(s.x) < .5) & (s.y > 2.52), '#22355c')
    s.f(s.ob & (np.abs(s.x - .2) < .09) & (np.abs(s.y - 2.36) < .035) & (s.z > .15), '#f4c81f'); return s
def _baker():
    s = hemdhose('u1b', '#f5efe4', '#b8a988', '#e9e6de', None); s.f(s.ob & (s.y > 2.60) & (np.abs(s.x) < .26), '#d9a441'); leiste(s, '#cfc6b4'); return s
def _teacher():
    s = Stoff('anna', 'c_anna'); s.f(s.teil(1), '#c2316f'); s.f(s.teil(2), '#2b3040'); s.f(s.teil(3), '#6b4a32'); return s
def _police():
    s = Stoff('u2b', 'c_pol2'); return s
def _doctor():
    s = jacke('u1a', '#ffffff', '#a9cbe6', '#3c4654', '#231d1a', '#ffffff'); s.f(s.teil(4) & (np.abs(s.x) < .05) & (s.z > .1), '#8c2f3a'); return s
def _nurse():
    s = hemdhose('u2b', '#4fb7a8', '#4fb7a8', '#f2f2ef', None)
    v = (np.abs(s.x) < (s.y - 2.38) * .42) & (s.z > .05) & (s.y > 2.38); s.f(s.ob & v, '#f4f4f2')
    s.f(s.ob & (np.abs(s.x + .2) < .095) & (np.abs(s.y - 2.3) < .008) & (s.z > .15), '#2f8a7e'); return s
def _shop():
    s = hemdhose('u2b', '#f2c330', '#2f4468', '#e8e8e6'); return s
def _taxi():
    s = Stoff('man', 'c_man', .55); s.f(s.teil(1), '#f3f3f0'); s.f(s.teil(2), '#2b2f3a'); s.f(s.teil(3), '#231d1a')
    v = (s.y > 2.3) & (np.abs(s.x) < (s.y - 2.25) * .36) & (s.z > .05); s.f(s.teil(1) & (np.abs(s.x) < .42) & (s.y < 2.88) & ~v, '#3a3d46'); knoepfe(s, 0, (1.98, 2.1, 2.22), .014, '#111111'); return s
def _fire(): return Stoff('u1a', 'c_fire1')
def _vet():
    s = hemdhose('u1b', '#5fa04a', '#3c6b34', '#e6e6e2', None)
    v = (np.abs(s.x) < (s.y - 2.3) * .42) & (s.z > .05) & (s.y > 2.3); s.f(s.ob & v, '#f0f0ea'); s.f(s.ob & (np.abs(s.x + .2) < .095) & (np.abs(s.y - 2.24) < .008) & (s.z > .15), '#33602a'); return s
def _priest():
    s = anzug('#1b1b1f', '#1b1b1f', None, '#1b1b1f', '#121214'); s.f(s.teil(1) & (np.abs(s.x) < .055) & (s.y > 2.62) & (s.z > .1), '#ffffff'); return s
def _farmer():
    s = Stoff('man', 'c_man', .6); karo(s, s.teil(1), '#b5342c', '#4a1614', .15); s.f(s.teil(2), '#3f5f8e'); s.f(s.teil(3), '#4a5a34')
    o = s.teil(1); latz = (np.abs(s.x) < .24) & (s.y < 2.5) & (s.z > .1); traeger = (np.abs(np.abs(s.x) - .2) < .04) & (s.y >= 2.45) & (np.abs(s.x) < .5); s.f(o & (latz | traeger | ((s.y < 2.02) & (np.abs(s.x) < .5))), '#3f5f8e')
    knoepfe(s, -.19, (2.45,), .022, '#d8c070'); knoepfe(s, .19, (2.45,), .022, '#d8c070'); return s
def _actor():
    s = anzug('#7a1f4e', '#f4f2ee', None, '#17171b', '#101012', '#17171b'); r = (np.abs(s.x) > (2.72 - s.y) * .3 + .02) & (np.abs(s.x) < (2.72 - s.y) * .3 + .13) & (s.y > 2.05) & (s.y < 2.72) & (s.z > .15) & (s.hell < 128); s.f(s.teil(1) & r, '#2a0d1d'); return s
def _lawyer(): return anzug('#27345a', '#f4f4f2', '#a3202c', '#232c48', '#2a1c14')
def _train():
    s = hemdhose('u1b', '#dfe7ee', '#26324a'); s.f(s.ob & (np.abs(s.x) < .045) & (s.z > .15), '#b3202a')
    v = (np.abs(s.x) < (s.y - 2.2) * .34) & (s.z > .05) & (s.y > 2.2); s.f(s.ob & (np.abs(s.x) < .40) & (s.y < 2.80) & ~v, '#26324a'); return s
def _pilot(): return anzug('#1c2340', '#f7f7f5', '#14161f', '#1c2340', '#111114', None, '#e0b84a')
def _pharma():
    return jacke('u2a', '#ffffff', '#7fc4b0', '#39435a', '#e6e4df', '#ffffff')
def _street():
    s = jacke('u1a', '#ee6a1c', '#39465c', '#e0641c', '#3c2c1e', '#ee6a1c'); leuchtstreifen(s, s.teil(1), (2.15, 2.42), (.62, .8))
    for y in (.55, .72): s.f(s.teil(2) & (np.abs(s.y - y) < .045), '#e8f26a'); s.f(s.teil(2) & (np.abs(s.y - y) < .02), '#f2f4f4')
    return s
def _casino():
    s = hemdhose('u1b', '#f6f5f2', '#18181c'); weste(s, '#17171b'); s.f(s.ob & (np.abs(s.x) < .13) & (np.abs(s.y - 2.60) < .02 + np.abs(s.x) * .35) & (s.z > .1), '#c8202a'); knoepfe(s, 0, (1.9, 2.0, 2.1), .014, '#d8b850'); return s
def _painter():
    s = Stoff('anna', 'c_anna', .8); o = s.teil(1); s.f(o, '#f3f1ea'); s.f(o & (((s.y / .1) % 1) < .45), '#2f5fa8'); s.f(s.teil(2), '#4a6c9a'); s.f(s.teil(3), '#8a3a2e')
    rs = np.random.RandomState(3)
    for k in range(26):
        x, y = rs.uniform(-.4, .4), rs.uniform(.4, 1.6); s.f(s.teil(2) & (np.hypot(s.x - x, s.y - y) < rs.uniform(.012, .035)) & (s.z > 0), ['#e04a3a', '#f2c230', '#3aa05a', '#ffffff', '#3a7ad0'][k % 5])
    return s
def _musician():
    s = Stoff('thief', 'c_thief', .8); s.f(s.teil(1), '#8f2430'); s.f(s.teil(2), '#20222c'); s.f(s.teil(3), '#1a1412'); return s
def _astro():
    s = jacke('u1a', '#eceff2', '#d5dae0', '#eceff2', '#c9ced4', '#d5dae0'); o = s.teil(1, 4); s.f(s.teil(4), '#eceff2')
    for y in (1.05, .55): s.f(s.teil(2) & (np.abs(s.y - y) < .025), '#b7bec8')
    s.f(o & (np.abs(np.abs(s.x) - .62) < .03), '#2f6fd0'); s.f(o & (np.abs(np.abs(s.x) - .9) < .03), '#b7bec8')
    s.f(o & (np.abs(s.x) < .16) & (np.abs(s.y - 2.55) < .1) & (s.z > .2), '#5a6472'); return s
def _butcher():
    s = hemdhose('u1b', '#f4f4f1', '#3a3d46', '#f0f0ee', None); leiste(s, '#d0d0ca')
    s.f(s.ob & (np.abs(s.x) < .27) & (s.y < 2.5) & (s.z > .05), '#b3202a'); s.f(s.ob & (np.abs(np.abs(s.x) - .2) < .035) & (s.y >= 2.45) & (np.abs(s.x) < .5), '#b3202a'); return s
def _librarian():
    s = Stoff('woman', 'c_woman', .3); o = s.teil(1); s.f(o, '#6d4a9c'); v = (np.abs(s.x) < .05 + np.maximum(0, s.y - 2.2) * .2) & (s.z > .05); s.f(o & v, '#f2eee4'); s.f(s.teil(2), '#4a4038'); s.f(s.teil(3), '#5a2a22'); return s
def _bank():
    s = jacke('u2a', '#2c3b58', '#f6f4ef', '#2c3b58', '#17171a', '#f6f4ef'); return s
def _orig(b, g): return lambda: Stoff(b, g)


# ------------------------------------------------------------------ Die vier Kinder (Mia, Leo, Zoe, Sam), eines davon spielt man
def _kind(b):   # T-Shirt und Jeans als Grundlage; der weisse Schein der Jeans verschwindet beim Umfärben
    s = Stoff(b, 'c_' + b, .7); s.o = s.teil(1, 4, 5); s.arm = s.o & (np.abs(s.x) > s.P[..., 0][s.o].max() * .52); s.vo = s.z > .06
    s.hoehe = (float(np.percentile(s.y[s.o], 1)), float(np.percentile(s.y[s.o], 99))); return s
def _stern(s, x, y, r, farbe):
    dx, dy = s.x - x, s.y - y; a = np.arctan2(dx, dy); k = np.cos(np.pi / 5) / np.cos((a % (2 * np.pi / 5)) - np.pi / 5); R = np.hypot(dx, dy)
    q = np.abs(((a / (2 * np.pi / 5)) % 1) - .5) * 2; s.f(s.o & s.vo & (R < r * (.45 + .55 * q ** 1.25)), farbe)
def _riemen(s, farbe): s.f(s.o & ~s.arm & (np.abs(np.abs(s.x) - .17) < .034) & (s.z > -.05) & (s.y > s.hoehe[0] + (s.hoehe[1] - s.hoehe[0]) * .42), farbe)   # Träger des Rucksacks
def _h_mia():   # gestreiftes Shirt und Latzhose
    s = _kind('mia'); u, o = s.hoehe; s.f(s.o, '#fbfaf6'); s.f(s.o & (((s.y / .105) % 1) < .48), '#1fa7a0'); L = '#e4663f'
    s.f(s.teil(2), L); s.f(s.teil(3), '#f4f2ec'); m = u + (o - u) * .62; ax = np.abs(s.x)
    s.f(s.o & ~s.arm & (s.y < u + (o - u) * .22), L); s.f(s.o & (ax < .17) & (s.y < m) & s.vo, L); s.f(s.o & (np.abs(ax - .15) < .032) & (s.y >= m - .02), L); s.f(s.o & (np.abs(ax - .15) < .032) & ~s.vo, L)
    s.f(s.o & (ax < .085) & (np.abs(s.y - (m - .14)) < .05) & s.vo, '#c9522e')
    for x in (-.15, .15): s.f(s.o & (np.hypot(s.x - x, s.y - m + .03) < .024) & s.vo, '#ffe08a')
    return s
def _h_leo():   # Rugby-Shirt mit Brustband, helle Hose
    s = _kind('leo'); u, o = s.hoehe; b = u + (o - u) * .55; s.f(s.o, '#f08a24'); s.f(s.o & (np.abs(s.y - b) < .13) & ~s.arm, '#23365f'); s.f(s.o & (np.abs(np.abs(s.y - b) - .15) < .022) & ~s.arm, '#ffffff')
    s.f(s.teil(5), '#ffffff'); _riemen(s, '#2f6e3c'); s.f(s.teil(2), '#cdb383'); s.f(s.teil(3), '#23365f'); return s
def _h_zoe():   # violettes Shirt mit Goldstern, dunkle Hose
    s = _kind('zoe'); u, o = s.hoehe; s.f(s.o, '#b06fd0'); s.f(s.o & (s.y < u + .07) & ~s.arm, '#f3c64a')
    s.f(s.o & (np.abs(s.x * .8 + (s.y - u - (o - u) * .5) * .6 + .02) < .028) & ~s.arm, '#7a3f9c')   # Riemen der Umhängetasche
    _stern(s, 0, u + (o - u) * .58, .17, '#f7cf54')
    s.f(s.teil(2), '#3b3566'); s.f(s.teil(3), '#e86f9a'); return s
def _h_sam():   # weisses Baseball-Shirt mit roten Ärmeln und Nummer 7
    s = _kind('sam'); u, o = s.hoehe; s.f(s.o, '#f6f5f0'); s.f(s.arm, '#c0353c'); s.f(s.teil(5), '#c0353c'); y = u + (o - u) * .56
    s.f(s.o & s.vo & (np.abs(s.x) < .1) & (np.abs(s.y - y - .14) < .03), '#c0353c'); s.f(s.o & s.vo & (np.abs(s.x - (s.y - y - .14) * .42 - .072) < .034) & (np.abs(s.y - y) < .165), '#c0353c')
    _riemen(s, '#263d62'); s.f(s.teil(2), '#2f6b5e'); s.f(s.teil(3), '#33363d'); return s


# Beruf: (Körper, Haut, Haarfarbe, Kleider)
BERUFE = {
    'waitress': ('u2b', 'woman', 0x3a2216, _waitress), 'chef': ('u1b', 'man', 0x2b1c12, _chef), 'postman': ('u1b', 'dman', 0x17110d, _postman),
    'baker': ('u1b', 'boy', 0x9a6a34, _baker), 'teacher': ('anna', 'woman', 0xd9a850, _teacher), 'police officer': ('u2b', 'boy', 0xb98a48, _police),
    'doctor': ('u1a', 'aboy', 0x1a1310, _doctor), 'nurse': ('u2b', 'dgirl', 0x1c1310, _nurse), 'shop assistant': ('u2b', 'girl', 0xa84a20, _shop),
    'taxi driver': ('man', 'dman', 0x15100c, _taxi), 'firefighter': ('u1a', 'man', 0x5a3a22, _fire), 'vet': ('u1b', 'man', 0x7a4a26, _vet),
    'priest': ('oldm', 'old', 0xc4c4c0, _priest), 'farmer': ('man', 'man', 0x8a5a2c, _farmer), 'actor': ('oldm', 'dman', 0x15100d, _actor),
    'lawyer': ('oldm', 'man', 0x3a281c, _lawyer), 'train driver': ('u1b', 'man', 0x8a8a88, _train), 'pilot': ('oldm', 'boy', 0x6a4424, _pilot),
    'pharmacist': ('u2a', 'girl', 0xb8541f, _pharma), 'street worker': ('u1a', 'boy', 0x3a2416, _street), 'casino host': ('u1b', 'boy', 0x1a1512, _casino),
    'painter': ('anna', 'girl', 0x6a3018, _painter), 'musician': ('thief', 'aboy', 0x17110e, _musician), 'astronaut': ('u1a', 'boy', 0xb08a50, _astro),
    'butcher': ('u1b', 'boy', 0x7a3a1c, _butcher), 'librarian': ('woman', 'woman', 0x4a2c1a, _librarian), 'bank clerk': ('u2a', 'woman', 0xc89a52, _bank),
    # Leute, die spazieren
    '_mia': ('mia', 'woman', 0xd2a050, _orig('mia', 'c_mia')), '_leo': ('leo', 'aboy', 0x1d1512, _orig('leo', 'c_leo')), '_zoe': ('zoe', 'girl', 0x9a4a22, _orig('zoe', 'c_zoe')),
    '_sam': ('sam', 'boy', 0x7a4c28, _orig('sam', 'c_sam')), '_anna': ('anna', 'woman', 0x8a5a2c, _orig('anna', 'c_anna')), '_frau': ('u2a', 'dgirl', 0x1c1310, _orig('u2a', 'c_ski2')),
    '_mann': ('man', 'man', 0x4a3020, _orig('man', 'c_man')), '_dame': ('woman', 'woman', 0x7a3a22, _orig('woman', 'c_woman')), '_opa': ('oldm', 'old', 0xb9b9b6, _orig('oldm', 'c_oldm')),
    # Die vier Kinder zum Auswählen (gleiche Gesichter wie in «Emergency heroes», andere Kleider, Zoe mit langen Haaren)
    'Mia': ('mia', 'girl', 0x6b3a1e, _h_mia), 'Leo': ('leo', 'boy', 0xe0ae50, _h_leo), 'Zoe': ('zoe', 'dgirl', 0x2a1c16, _h_zoe), 'Sam': ('sam', 'aboy', 0x241a16, _h_sam),
}


# Andere Frisur (Haare eines anderen Körpers), damit nicht alle Frauen gleich aussehen
FRISUR = {'waitress': 'anna', 'pharmacist': 'anna', 'librarian': 'anna', 'police officer': 'anna', '_dame': 'anna', 'Zoe': 'mia', 'Mia': 'u2a'}
# Feinschliff der fremden Frisur: Grösse am Kopf, Breite der langen Haare unterhalb der Schultern
HAARFORM = {'Mia': [1.09, 1], 'Zoe': [1.04, 1.55]}


def daten():
    """Alles für das Spiel: {bin, hm, tex, look}"""
    hm, B = koerper(); b64 = lambda b: base64.b64encode(b).decode(); tex, look = {}, {}
    for n, (body, haut, haar, k) in BERUFE.items():
        fr = FRISUR.get(n, body); look[n] = [body, haut, haar, fr] + ([HAARFORM[n]] if n in HAARFORM else []); tex['c_' + n] = b64(k().png())
        for t in ('skin_' + haut, hm[fr]['hair']):
            if t not in tex:
                with open(os.path.join(ORD, t + '.webp'), 'rb') as f: tex[t] = b64(f.read())
    return {'bin': b64(B), 'hm': hm, 'tex': tex, 'look': look}


if __name__ == '__main__':
    import sys
    d = daten(); print(len(json.dumps(d)) // 1024, 'KB', len(d['tex']), 'Bilder')
