// ====================================================================== City Riders (früher «Owl Town») – Englisch-Stadt in 3D
// Das Kind fährt mit den Pfeiltasten (oder Knöpfen) durch die Stadt. Stufen: Orte finden, Berufe finden,
// Wege nach Beschreibung laufen (turn left/right, go straight on, cross the bridge, take the second exit …).
// Nach dem Markieren des Ziels: richtiger Weg (rot) und eigener Weg (blau), Fehlerstelle wird erklärt.
// three.js kommt von jsdelivr (wie die Zeitreise). Rahmen (Stufen, Sterne, Ton) aus werkstatt/spiele/gedaechtnis/bauen.py.

var THREE = null, T3P = null;
function loadThree(cb) {
  if (THREE) return cb();
  // «three» und «three/addons/» stehen in der importmap im Kopf der Seite (bauen.py)
  T3P = T3P || import('three').then(function (m) { THREE = m; });
  T3P.then(function () { cb(); }, function () { cb('err'); });
}

// ---------------------------------------------------------------------- Orte und Berufe
var PLACES = {
  restaurant: { en: 'restaurant', de: 'das Restaurant', emo: '🍝', col: '#f08a3c', sign: '#c0392b' },
  postoffice: { en: 'post office', de: 'die Post', emo: '✉️', col: '#5aa0dc', sign: '#2a6fb0' },
  bakery: { en: 'bakery', de: 'die Bäckerei', emo: '🥐', col: '#f6cf4a', sign: '#e0782c' },
  school: { en: 'school', de: 'die Schule', emo: '🏫', col: '#f1dcb3', sign: '#8a5a2b' },
  police: { en: 'police station', de: 'der Polizeiposten', emo: '🚓', col: '#3d7fd0', sign: '#1d4f96' },
  hospital: { en: 'hospital', de: 'das Spital', emo: '🏥', col: '#f4f7fb', sign: '#d23a3a' },
  supermarket: { en: 'supermarket', de: 'der Supermarkt', emo: '🛒', col: '#a9c6ee', sign: '#2f7d4a' },
  taxi: { en: 'taxi rank', de: 'der Taxistand', emo: '🚕', col: '#f3c623', sign: '#222', open: true },
  station: { en: 'train station', de: 'der Bahnhof', emo: '🚆', col: '#e9ddc8', sign: '#2f8f7a' },
  firestation: { en: 'fire station', de: 'die Feuerwehr', emo: '🚒', col: '#a8433a', sign: '#e8962c' },
  vet: { en: 'veterinary', de: 'die Tierarztpraxis', emo: '🐾', col: '#ef6a3a', sign: '#e8b52c' },
  church: { en: 'church', de: 'die Kirche', emo: '⛪', col: '#f5e6d6', sign: '#8a4a6a' },
  farm: { en: 'farm', de: 'der Bauernhof', emo: '🐄', col: '#c8423a', sign: '#7a4a24' },
  cinema: { en: 'cinema', de: 'das Kino', emo: '🎬', col: '#e8553a', sign: '#b8262c' },
  court: { en: 'court', de: 'das Gericht', emo: '⚖️', col: '#d9b8a8', sign: '#7a4a3a' },
  casino: { en: 'casino', de: 'das Casino', emo: '🎰', col: '#8a5ad0', sign: '#e0368a' },
  pharmacy: { en: 'pharmacy', de: 'die Apotheke', emo: '💊', col: '#f7c6d8', sign: '#d0367a' },
  airport: { en: 'airport', de: 'der Flughafen', emo: '✈️', col: '#dfeaf6', sign: '#2a6fb0' },
  butcher: { en: 'butcher\'s', de: 'die Metzgerei', emo: '🥩', col: '#f2e3e0', sign: '#b8262c' },
  library: { en: 'library', de: 'die Bibliothek', emo: '📚', col: '#b8734a', sign: '#5a3a8a' },
  bank: { en: 'bank', de: 'die Bank', emo: '🏦', col: '#e8e0cc', sign: '#2a5a3a' },
  museum: { en: 'museum', de: 'das Museum', emo: '🏛️', col: '#e6d3b0', sign: '#7a5a2a' },
  park: { en: 'park', de: 'der Park', emo: '🌳', col: '#7cc46a', sign: '#3a7a2a', open: true },
  space: { en: 'space centre', de: 'das Raumfahrtzentrum', emo: '🚀', col: '#eef2f7', sign: '#1d3557' },
  site: { en: 'building site', de: 'die Baustelle', emo: '🚧', col: '#d9a441', sign: '#e0782c', open: true }
};
// [Beruf, Bild, Ort, Deutsch, Kleidung]
var JOBS = [
  ['waitress', '💁‍♀️', 'restaurant', 'die Kellnerin', { shirt: '#ffffff', pants: '#1f2a44', hair: '#2a1a10', vest: '#1f2a44' }],
  ['chef', '🧑‍🍳', 'restaurant', 'der Koch / die Köchin', { shirt: '#ffffff', pants: '#ffffff', hat: 'chef' }],
  ['postman', '📮', 'postoffice', 'der Pöstler', { shirt: '#9cc8ec', pants: '#2f6fb0', hat: 'cap', hatC: '#2f6fb0' }],
  ['baker', '🥖', 'bakery', 'der Bäcker / die Bäckerin', { shirt: '#f2a7b8', pants: '#5a8ad0', hat: 'chef', apron: '#cfe8f2' }],
  ['teacher', '🧑‍🏫', 'school', 'die Lehrerin / der Lehrer', { shirt: '#e0368a', pants: '#2a2a2a', hair: '#2a1a10' }],
  ['police officer', '👮', 'police', 'der Polizist / die Polizistin', { shirt: '#4a90e2', pants: '#1f2a66', hat: 'cap', hatC: '#1f2a66' }],
  ['doctor', '🧑‍⚕️', 'hospital', 'der Arzt / die Ärztin', { shirt: '#ffffff', pants: '#666666', hair: '#2a1a10' }],
  ['nurse', '💉', 'hospital', 'die Pflegefachfrau / der Pflegefachmann', { shirt: '#8fd3c8', pants: '#8fd3c8', hat: 'nurse', hair: '#e8c34a' }],
  ['shop assistant', '🛍️', 'supermarket', 'die Verkäuferin / der Verkäufer', { shirt: '#f6d23a', pants: '#2a4a9a', hair: '#2a1a10' }],
  ['taxi driver', '🚕', 'taxi', 'der Taxifahrer / die Taxifahrerin', { shirt: '#ffffff', pants: '#1f2a66', hat: 'cap', hatC: '#1f2a66' }],
  ['firefighter', '🧑‍🚒', 'firestation', 'der Feuerwehrmann / die Feuerwehrfrau', { shirt: '#f6d23a', pants: '#f6d23a', hat: 'helmet', hatC: '#d23a2a' }],
  ['vet', '🐶', 'vet', 'der Tierarzt / die Tierärztin', { shirt: '#8ccf5a', pants: '#3a5a9a', hair: '#7a4a24' }],
  ['priest', '✝️', 'church', 'der Pfarrer / die Pfarrerin', { shirt: '#333333', pants: '#333333', hair: '#5a3a1a' }],
  ['farmer', '🧑‍🌾', 'farm', 'der Bauer / die Bäuerin', { shirt: '#9cc8ec', pants: '#3a5aa0', hat: 'farmer', hatC: '#8a5a2a' }],
  ['actor', '🎬', 'cinema', 'der Schauspieler / die Schauspielerin', { shirt: '#3a7ad0', pants: '#1a1a1a', hair: '#1a1a1a' }],
  ['lawyer', '⚖️', 'court', 'der Anwalt / die Anwältin', { shirt: '#2a3a7a', pants: '#2a3a7a', hair: '#1a1a1a' }],
  ['train driver', '🚆', 'station', 'der Lokführer / die Lokführerin', { shirt: '#3a5aa0', pants: '#3a5aa0', hat: 'cap', hatC: '#2a4a9a' }],
  ['pilot', '🧑‍✈️', 'airport', 'der Pilot / die Pilotin', { shirt: '#1f2a66', pants: '#1f2a66', hat: 'cap', hatC: '#1f2a66' }],
  ['pharmacist', '💊', 'pharmacy', 'der Apotheker / die Apothekerin', { shirt: '#ffffff', pants: '#4a6ab0', hair: '#e0782c' }],
  ['street worker', '👷', 'site', 'der Strassenarbeiter / die Strassenarbeiterin', { shirt: '#f08a2c', pants: '#3a5aa0', hat: 'helmet', hatC: '#f6d23a' }],
  ['casino host', '🃏', 'casino', 'die Casino-Gastgeberin / der Casino-Gastgeber', { shirt: '#ffffff', pants: '#1a1a1a', vest: '#1a1a1a', hair: '#1a1a1a' }],
  ['painter', '🧑‍🎨', 'park', 'der Maler / die Malerin', { shirt: '#4ab0e0', pants: '#2a4a9a', hat: 'beret', hatC: '#4ab0e0', apron: '#d23a2a' }],
  ['musician', '🎻', 'park', 'der Musiker / die Musikerin', { shirt: '#3a5ad0', pants: '#d23a2a', hair: '#1a1a1a' }],
  ['astronaut', '🧑‍🚀', 'space', 'der Astronaut / die Astronautin', { shirt: '#dfe6f2', pants: '#dfe6f2', hat: 'space' }],
  ['butcher', '🥩', 'butcher', 'der Metzger / die Metzgerin', { shirt: '#ffffff', pants: '#2a2a2a', apron: '#e88a9a', hat: 'chef' }],
  ['librarian', '📚', 'library', 'der Bibliothekar / die Bibliothekarin', { shirt: '#7a4ab0', pants: '#2a2a2a', hair: '#7a4a24' }],
  ['bank clerk', '💶', 'bank', 'der Bankangestellte / die Bankangestellte', { shirt: '#ffffff', pants: '#2a3a5a', vest: '#2a3a5a', hair: '#1a1a1a' }]
];

// ---------------------------------------------------------------------- Stadtplan
// Kreuzungen auf einem Raster (x nach Osten, z nach Süden, Norden = −z). Zwischen Spalte 3 und 4 fliesst der Fluss,
// Brücken gibt es nur in Reihe 1 und 3. Bei (2,2) ist der Kreisel.
var GX = [0, 59, 118, 177, 241, 300], GZ = [0, 52, 104, 156, 208]; // Masse auch im Boden-Shader (stadt.js, GSTADT)
var RB = { i: 2, j: 2, r: 9 }, RBX = GX[2], RBZ = GZ[2];
var RIV = [199, 219];
var OFF = { a: 15, b: 29.5, c: 44, B: 29.5 };
// [Ort, H/V, i, j, Seite, Platz]   H-Strassen (Ost–West) haben Plätze a, b, c oder gross B; V-Strassen nur aussen (Platz B in der Mitte)
var NAMED = [
  ['farm', 'H', 0, 0, 'N', 'B'], ['school', 'H', 2, 0, 'N', 'B'], ['space', 'H', 4, 0, 'N', 'B'],
  ['bakery', 'H', 1, 0, 'S', 'b'], ['vet', 'H', 4, 0, 'S', 'a'],
  ['park', 'H', 0, 1, 'N', 'B'], ['bank', 'H', 2, 1, 'N', 'b'], ['pharmacy', 'H', 4, 1, 'N', 'c'],
  ['restaurant', 'H', 1, 1, 'S', 'a'], ['police', 'H', 4, 1, 'S', 'B'],
  ['cinema', 'H', 0, 2, 'N', 'b'], ['firestation', 'H', 2, 2, 'N', 'c'], ['site', 'H', 4, 2, 'N', 'b'],
  ['museum', 'H', 1, 2, 'S', 'a'], ['casino', 'H', 4, 2, 'S', 'b'],
  ['butcher', 'H', 0, 3, 'N', 'a'], ['library', 'H', 2, 3, 'N', 'b'], ['postoffice', 'H', 4, 3, 'N', 'a'],
  ['court', 'H', 1, 3, 'S', 'b'], ['supermarket', 'H', 2, 3, 'S', 'B'],
  ['taxi', 'H', 1, 4, 'N', 'c'], ['church', 'H', 0, 4, 'S', 'B'], ['station', 'H', 1, 4, 'S', 'B'], ['hospital', 'H', 4, 4, 'S', 'B'],
  ['airport', 'V', 5, 1, 'E', 'B']
];

var NODES = {}, EDGES = [], EMAP = {}, LOTS = [], SEGS = [];
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function angd(a, b) { var d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
function isRB(i, j) { return i === RB.i && j === RB.j; }
function jid(i, j) { return isRB(i, j) ? null : 'J' + i + '_' + j; }
function node(id, x, z, t) { if (!NODES[id]) NODES[id] = { id: id, x: x, z: z, t: t, out: [], lots: [] }; return NODES[id]; }
function lineEdge(a, b, seg, bridge) {
  var A = NODES[a], B = NODES[b], dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz), hd = Math.atan2(dz, dx);
  var e = { a: a, b: b, k: 'L', len: len, h0: hd, h1: hd, seg: seg, bridge: !!bridge };
  EDGES.push(e); A.out.push(e); EMAP[a + '>' + b] = e; return e;
}
function arcEdge(a, b, th0) {
  var e = { a: a, b: b, k: 'A', len: RB.r * Math.PI / 2, th0: th0, th1: th0 - Math.PI / 2, seg: 'ring' };
  e.h0 = Math.atan2(-Math.cos(th0), Math.sin(th0)); e.h1 = Math.atan2(-Math.cos(e.th1), Math.sin(e.th1));
  EDGES.push(e); NODES[a].out.push(e); EMAP[a + '>' + b] = e; return e;
}
function epos(e, t) {
  if (e.k === 'A') { var th = e.th0 + (e.th1 - e.th0) * t; return { x: RBX + RB.r * Math.cos(th), z: RBZ + RB.r * Math.sin(th), h: Math.atan2(-Math.cos(th), Math.sin(th)) }; }
  var A = NODES[e.a], B = NODES[e.b]; return { x: A.x + (B.x - A.x) * t, z: A.z + (B.z - A.z) * t, h: e.h0 };
}
var RING = [['RN', -Math.PI / 2], ['RW', Math.PI], ['RS', Math.PI / 2], ['RE', 0]]; // gegen den Uhrzeigersinn (von oben, Norden oben)

function buildPlan() {
  var i, j;
  for (i = 0; i < GX.length; i++) for (j = 0; j < GZ.length; j++) if (!isRB(i, j)) node(jid(i, j), GX[i], GZ[j], 'J');
  RING.forEach(function (r) { node(r[0], RBX + RB.r * Math.cos(r[1]), RBZ + RB.r * Math.sin(r[1]), 'R'); });
  for (var k = 0; k < 4; k++) arcEdge(RING[k][0], RING[(k + 1) % 4][0], RING[k][1]);
  // Strassenstücke
  for (j = 0; j < GZ.length; j++) for (i = 0; i < GX.length - 1; i++) {
    if (i === 3 && j !== 1 && j !== 3) continue;
    SEGS.push({ id: 'H' + i + '_' + j, d: 'H', i: i, j: j, a: isRB(i, j) ? 'RE' : jid(i, j), b: isRB(i + 1, j) ? 'RW' : jid(i + 1, j), bridge: i === 3 });
  }
  for (i = 0; i < GX.length; i++) for (j = 0; j < GZ.length - 1; j++)
    SEGS.push({ id: 'V' + i + '_' + j, d: 'V', i: i, j: j, a: isRB(i, j) ? 'RS' : jid(i, j), b: isRB(i, j + 1) ? 'RN' : jid(i, j + 1) });
  var segById = {}; SEGS.forEach(function (s) { segById[s.id] = s; s.lots = []; });
  // Plätze: benannte zuerst, dann gewöhnliche Häuser
  var taken = {};
  function addLot(place, d, i, j, side, slot) {
    var s = segById[d + i + '_' + j]; if (!s) throw new Error('Strasse fehlt ' + d + i + '_' + j);
    var big = slot === 'B', outer = (d === 'H' && ((j === 0 && side === 'N') || (j === GZ.length - 1 && side === 'S'))) || d === 'V';
    var w = big ? 40 : 12, dep = outer ? (big ? 22 : 14) : 13, sg = side === 'N' || side === 'W' ? -1 : 1, off = d === 'V' ? 26 : OFF[slot];
    var L = { id: 'L' + LOTS.length, place: place, seg: s.id, side: side, slot: slot, off: off, w: w, d: dep, big: big, outer: outer };
    if (d === 'H') { L.x = GX[i] + off; L.z = GZ[j] + sg * (8.5 + dep / 2); L.sx = L.x; L.sz = GZ[j]; L.fx = 0; L.fz = -sg; }
    else { L.z = GZ[j] + off; L.x = GX[i] + sg * (8.5 + dep / 2); L.sx = GX[i]; L.sz = L.z; L.fx = -sg; L.fz = 0; if (big) { L.w = 26; } }
    LOTS.push(L); s.lots.push(L); taken[s.id + side + slot] = 1; if (big) taken[s.id + side + 'all'] = 1;
    return L;
  }
  NAMED.forEach(function (n) { addLot(n[0], n[1], n[2], n[3], n[4], n[5]); });
  var R = rng(7);
  SEGS.forEach(function (s) {
    if (s.bridge) return;
    if (s.d === 'H') {
      ['N', 'S'].forEach(function (side) {
        if (taken[s.id + side + 'all']) return;
        ['a', 'b', 'c'].forEach(function (slot) {
          if (taken[s.id + side + slot]) return;
          if (s.a === 'RE' && slot === 'a') return;   // zu nah am Kreisel
          if (s.b === 'RW' && slot === 'c') return;
          addLot(null, 'H', s.i, s.j, side, slot);
        });
      });
    } else if (s.i === 0 || s.i === GX.length - 1) {
      var side = s.i === 0 ? 'W' : 'E';
      if (taken[s.id + side + 'B'] || (s.i === 5 && s.j === 2)) return; // Flughafen-Gelände
      addLot(null, 'V', s.i, s.j, side, 'B');
    }
  });
  LOTS.forEach(function (L) {
    if (L.place) return;
    var center = L.x > 45 && L.x < 185 && L.z > 40 && L.z < 175;
    L.h = center ? 14 + Math.round(R() * 26) : L.outer ? 6 + Math.round(R() * 4) : 8 + Math.round(R() * 12);
    L.roof = !center && (L.h < 12 || R() < .3) ? 'dach' : 'flach';
    L.wall = ['#f3e3c3', '#e8c9a6', '#d7e3ef', '#f1d4cf', '#dfe9d6', '#efe7f7', '#f6efe0', '#cfd8e3', '#e9d8b8'][Math.floor(R() * 9)];
  });
  // Haltepunkte entlang jeder Strasse (vor den Häusern), dann Kanten
  SEGS.forEach(function (s) {
    var A = NODES[s.a], B = NODES[s.b], offs = {};
    s.lots.forEach(function (L) { offs[L.off] = 1; });
    var list = Object.keys(offs).map(Number).sort(function (x, y) { return x - y; });
    var chain = [s.a];
    list.forEach(function (o) {
      var id = 'S' + s.id + '_' + o, x = s.d === 'H' ? GX[s.i] + o : GX[s.i], z = s.d === 'H' ? GZ[s.j] : GZ[s.j] + o;
      var n = node(id, x, z, 'S'); n.seg = s.id; chain.push(id);
      s.lots.forEach(function (L) { if (L.off === o) { n.lots.push(L); L.stop = id; } });
    });
    chain.push(s.b); s.chain = chain;
    for (var k = 0; k < chain.length - 1; k++) { lineEdge(chain[k], chain[k + 1], s.id, s.bridge); lineEdge(chain[k + 1], chain[k], s.id, s.bridge); }
  });
}
buildPlan();

function isBuilding(L) { return !L.place || !PLACES[L.place].open; }
function lotName(L) { return L.place ? PLACES[L.place].en : L.h >= 14 ? 'flats' : 'house'; }
function lotArt(L) { return L.place ? 'the ' + PLACES[L.place].en : L.h >= 14 ? 'flats' : 'a house'; }
function sideOf(L, x, z, hd) { var rx = -Math.sin(hd), rz = Math.cos(hd); return ((L.x - x) * rx + (L.z - z) * rz) > 0 ? 'R' : 'L'; }
function rel(h0, h1) { var d = angd(h1, h0); return Math.abs(d) < 0.6 ? 'S' : Math.abs(d) > 2.5 ? 'B' : d > 0 ? 'R' : 'L'; }
function straightEdge(id, hd) { var best = null, bd = 0.6; NODES[id].out.forEach(function (e) { var d = Math.abs(angd(e.h0, hd)); if (d < bd) { bd = d; best = e; } }); return best; }
function ringEntry(id, hd) { var n = NODES[id]; return n.t === 'R' && Math.abs(angd(Math.atan2(RBZ - n.z, RBX - n.x), hd)) < 0.7; }
function ringArc(id) { return NODES[id].out.filter(function (e) { return e.k === 'A'; })[0]; }
function ringArm(id) { return NODES[id].out.filter(function (e) { return e.k !== 'A'; })[0]; }
var ORD = ['first', 'second', 'third', 'fourth', 'fifth'], ORDDE = ['1.', '2.', '3.', '4.', '5.'];
var DIR = { L: 'left', R: 'right' }, DIRDE = { L: 'links', R: 'rechts', S: 'geradeaus', B: 'zurück' };
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ---------------------------------------------------------------------- Wege erfinden
// Ergebnis: { nodes:[…], stepOf:[…], steps:[{t, text, …}], start: Los, target: Los, face }
function genRoute(lv) {
  for (var k = 0; k < 900; k++) { var r = tryRoute(lv); if (r) return r; }
  return null;
}
function tryRoute(lv) {
  var R = Math.random, starts = LOTS.filter(function (L) { return L.place && isBuilding(L) && L.stop && NODES[L.stop].t === 'S'; });
  var L0 = starts[Math.floor(R() * starts.length)], start = L0.stop, face = Math.atan2(L0.fz, L0.fx);
  var turn = R() < .5 ? 'L' : 'R', hd = face + (turn === 'R' ? Math.PI / 2 : -Math.PI / 2);
  if (!straightEdge(start, hd)) return null;
  var nodes = [start], stepOf = [0], steps = [], pend = [], cross = 0, dec = 0, want = lv.ev[0] + Math.floor(R() * (lv.ev[1] - lv.ev[0] + 1));
  var visited = {}, hadBridge = false, hadRound = false, lm = 0, crossNo = {};
  steps.push({ t: 'start', turn: turn, text: 'Start in front of the ' + PLACES[L0.place].en + '. Turn ' + DIR[turn] + ' and go straight on.' });
  var cur = start, justDecided = true;
  function emit(st) { steps.push(st); var k = steps.length - 1; pend.forEach(function (ix) { stepOf[ix] = k; }); pend = []; return k; }
  function push(id) { nodes.push(id); stepOf.push(null); pend.push(nodes.length - 1); }
  function finalSeg(e) {
    // Ziel auf dem Strassenstück nach einer Entscheidung suchen
    if (e.bridge || e.k === 'A' || dec < want) return null;
    var walk = [], id = e.b, h = e.h1, seen = { L: [], R: [] }, cands = [];
    var prevBlock = { L: false, R: false };
    while (NODES[id].t === 'S') {
      walk.push(id);
      var n = NODES[id];
      ['L', 'R'].forEach(function (sd) {
        n.lots.forEach(function (L) {
          if (sideOf(L, n.x, n.z, h) !== sd) return;
          seen[sd].push(L);
          if (L.place && isBuilding(L) && L.place !== L0.place && !prevBlock[sd]) cands.push({ L: L, side: sd, ord: seen[sd].length, walk: walk.slice(), prev: seen[sd].slice(0, -1) });
          if (!isBuilding(L)) prevBlock[sd] = true;
        });
      });
      var nx = straightEdge(id, h); if (!nx) break; id = nx.b; h = nx.h1;
    }
    if (!cands.length) return null;
    return cands[Math.floor(R() * cands.length)];
  }
  function finish(c) {
    c.walk.forEach(function (id) { push(id); });
    var p = c.prev.length ? c.prev[c.prev.length - 1] : null, txt;
    if (lv.lm && p && p.place && R() < .5) txt = 'Go past the ' + PLACES[p.place].en + '. The next building on your ' + DIR[c.side] + ' is your goal.';
    else txt = 'Stop at the ' + ORD[c.ord - 1] + ' building on your ' + DIR[c.side] + '.';
    emit({ t: 'end', side: c.side, ord: c.ord, text: txt });
    if (lv.round === 'need' && !hadRound) return null;
    if (lv.bridge === 'need' && !hadBridge) return null;
    return { nodes: nodes, stepOf: stepOf, steps: steps, start: L0, target: c.L, face: face, crossNo: crossNo };
  }
  // erste Bewegung nach dem Start
  var e = straightEdge(start, hd);
  for (var guard = 0; guard < 40; guard++) {
    if (justDecided && e && !e.bridge && e.k !== 'A') {
      var c = finalSeg(e); if (c) return finish(c);
    }
    // dem Strassenstück folgen bis zur nächsten Kreuzung / zum Kreisel
    var passed = [];
    while (true) {
      if (e.bridge) { hadBridge = true; if (lv.bridge === 'no') return null; }
      push(e.b); cur = e.b; hd = e.h1;
      if (NODES[cur].t !== 'S') break;
      passed.push(cur);
      e = straightEdge(cur, hd); if (!e) return null;
    }
    // Sehenswürdigkeit am Weg («go past the …»), nur direkt nach einer Entscheidung
    if (lv.lm && justDecided && lm < 2 && passed.length && R() < .55) {
      var named = [];
      passed.forEach(function (id) { NODES[id].lots.forEach(function (L) { if (L.place && L.place !== L0.place) named.push({ L: L, id: id }); }); });
      if (named.length) {
        var pk = named[Math.floor(R() * named.length)], sd = sideOf(pk.L, NODES[pk.id].x, NODES[pk.id].z, hd);
        var last = pend.pop(); // die Kreuzung gehört zum nächsten Satz
        emit({ t: 'lm', text: R() < .5 ? 'Go past the ' + PLACES[pk.L.place].en + '.' : 'On your ' + DIR[sd] + ' you can see the ' + PLACES[pk.L.place].en + '.' });
        pend.push(last); lm++;
      }
    }
    justDecided = false;
    var N = NODES[cur];
    if (visited[cur] || dec > want) return null; visited[cur] = 1;
    if (N.t === 'R') {
      if (lv.round === 'no' || hadRound) return null;
      hadRound = true;
      var ex = 1 + Math.floor(R() * 3), rid = cur, txt = (cross > 0 ? 'Go straight on to the roundabout. Take the ' : 'At the roundabout take the ') + ORD[ex - 1] + ' exit.';
      for (var q = 0; q < ex; q++) { var a = ringArc(rid); push(a.b); rid = a.b; }
      e = ringArm(rid); hd = e.h0; cross = 0; dec++;
      emit({ t: 'round', exit: ex, text: txt });
      justDecided = true; continue;
    }
    var opts = N.out.filter(function (o) { return rel(hd, o.h0) !== 'B'; }), byRel = {};
    opts.forEach(function (o) { byRel[rel(hd, o.h0)] = o; });
    if (!byRel.S) {
      var turns = Object.keys(byRel); if (!turns.length) return null;
      var tr = turns[Math.floor(R() * turns.length)];
      e = byRel[tr]; hd = e.h0; dec++;
      emit({ t: 'endst', dir: tr, text: (cross > 0 ? 'Go straight on to the end of the street. Turn ' : 'Go to the end of the street and turn ') + DIR[tr] + '.' + (e.bridge ? ' Cross the bridge.' : '') });
      cross = 0; justDecided = true; continue;
    }
    var goStraight = R() < (lv.straight || .35) && cross < 2;
    if (goStraight) {
      cross++; crossNo[nodes.length - 1] = cross;
      e = byRel.S;
      if (e.bridge) { emit({ t: 'bridge', text: 'Go straight on and cross the bridge.' }); cross = 0; dec++; justDecided = true; }
      continue;
    }
    var tl = Object.keys(byRel).filter(function (x) { return x !== 'S'; });
    if (!tl.length) return null;
    var td = tl[Math.floor(R() * tl.length)];
    crossNo[nodes.length - 1] = cross + 1;
    e = byRel[td]; hd = e.h0; dec++;
    emit({ t: 'turn', dir: td, n: cross + 1, text: 'At the ' + ORD[cross] + ' crossing turn ' + DIR[td] + '.' + (e.bridge ? ' Cross the bridge.' : '') });
    cross = 0; justDecided = true;
  }
  return null;
}

// Kürzester Weg (für «Orte» und «Berufe»)
function shortest(from, toSet) {
  var dist = {}, prev = {}, Q = [from]; dist[from] = 0;
  while (Q.length) {
    Q.sort(function (a, b) { return dist[a] - dist[b]; });
    var u = Q.shift(); if (toSet[u]) { var p = [u]; while (prev[u]) { u = prev[u]; p.unshift(u); } return p; }
    NODES[u].out.forEach(function (e) { var d = dist[u] + e.len; if (dist[e.b] == null || d < dist[e.b]) { dist[e.b] = d; prev[e.b] = u; Q.push(e.b); } });
  }
  return [from];
}

// ---------------------------------------------------------------------- Sprache (Englisch vorlesen)
// Stimme wählen wie in der Vokabelkiste: lieber Frauenstimme, britisch, «natural/neural/premium/enhanced/online»; Spassstimmen nie.
var FEMALE = /\b(female|samantha|karen|moira|tessa|serena|kate|stephanie|martha|fiona|victoria|allison|ava|susan|zira|hazel|libby|sonia|aria|jenny|emma|amy|joanna|salli|kimberly|olivia|natasha|clara)\b/i;
var MALE = /\b(male|daniel|alex|fred|oliver|george|ryan|guy|david|mark|james|thomas|arthur|rishi|aaron|gordon|reed|rocko|eddy|grandpa)\b/i;
var SILLY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|princess|deranged|hysterical|pipe organ)\b/i;
var VKEY = 'kn_ow_voice', VOICE = null, curU = null, SAYRUN = 0;
function enVoices() { try { return (speechSynthesis.getVoices() || []).filter(function (v) { return v.lang && /^en/i.test(v.lang) && !SILLY.test(v.name); }); } catch (e) { return []; } }
function pickVoice() {
  var vs = enVoices(); if (!vs.length) return;
  var want = null; try { want = localStorage.getItem(VKEY); } catch (e) {}
  var w = want && vs.filter(function (v) { return v.name === want; })[0]; if (w) { VOICE = w; return; }
  function sc(v) { var n = v.name.replace(/female/ig, ''); return (FEMALE.test(v.name) ? 10 : 0) - (MALE.test(n) ? 10 : 0) + (/en[-_]gb/i.test(v.lang) ? 3 : 0) + (/natural|neural|premium|enhanced|online/i.test(v.name) ? 4 : 0); }
  VOICE = vs.slice().sort(function (a, b) { return sc(b) - sc(a); })[0];
}
try { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {}
function canSay() { try { return !!window.speechSynthesis && !!window.SpeechSynthesisUtterance; } catch (e) { return false; } }
function utter(t, rate) {
  if (!VOICE) pickVoice();
  var u = new SpeechSynthesisUtterance(t); if (VOICE) { u.voice = VOICE; u.lang = String(VOICE.lang).replace('_', '-'); } else u.lang = 'en-GB';
  u.rate = rate || .9; u.pitch = 1; curU = u; return u;
}
function say(t, rate) { return sayList([t], rate, 0); }
// Mehrere Sätze nacheinander, mit Pause dazwischen (Stufe «Listening»)
// Stand des Vorlesens: welcher Satz, ob es läuft oder pausiert (für «⏸ Pause» / «▶ Weiter»)
var SAY = { list: [], k: 0, st: 'idle', cb: null };
function sayState(st) { SAY.st = st; if (SAY.cb) try { SAY.cb(SAY); } catch (e) {} }
function sayList(list, rate, pause, from, cb) {
  if (!canSay()) return false;
  if (typeof ST !== 'undefined' && ST.mute) { stopSay(); return true; } // Ton aus: ganz still
  var run = ++SAYRUN, k = from || 0;
  if (SAY.cb && SAY.cb !== cb) { SAY.st = 'idle'; try { SAY.cb(SAY); } catch (e) {} }
  SAY.list = list; SAY.rate = rate; SAY.pause = pause; SAY.cb = cb || null; SAY.k = k;
  try { var ss = speechSynthesis; if (ss.speaking || ss.pending) ss.cancel(); if (ss.paused) ss.resume(); } catch (e) { return false; }
  sayState('play');
  function next() {
    if (run !== SAYRUN) return;
    if (k >= list.length) { SAY.k = 0; sayState('idle'); return; }
    SAY.k = k; sayState('play');
    var t = list[k++], done = false, u = utter(t, rate);
    function fin() { if (done) return; done = true; if (run === SAYRUN) SAY.k = k; setTimeout(next, pause || 0); }
    u.onend = fin; u.onerror = fin;
    setTimeout(fin, 1500 + t.split(' ').length * 650 / (rate || .9)); // falls «onend» nicht kommt
    try { speechSynthesis.speak(u); } catch (e) {}
  }
  next(); return true;
}
function stopSay() { SAYRUN++; try { speechSynthesis.cancel(); } catch (e) {} if (SAY.st !== 'idle') { SAY.k = 0; sayState('idle'); } SAY.cb = null; }
// Anhalten mitten im Satz: beim Weiterhören beginnt dieser Satz nochmals von vorne
function pauseSay() { if (SAY.st !== 'play') return; SAYRUN++; try { speechSynthesis.cancel(); } catch (e) {} sayState('pause'); }
function resumeSay() { if (SAY.st !== 'pause') return; sayList(SAY.list, SAY.rate, SAY.pause, SAY.k, SAY.cb); }
// Still sein, wenn die Übung verlassen wird, das Fenster zugeht oder der Ton ausgeschaltet wird
['pagehide', 'beforeunload', 'unload'].forEach(function (ev) { window.addEventListener(ev, stopSay); });
document.addEventListener('visibilitychange', function () { if (document.hidden) stopSay(); });
document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-snd]')) setTimeout(function () { if (ST.mute) stopSay(); }, 0); }, true);

// ====================================================================== Die 3D-Welt steht in baukasten.js, gebaeude.js und stadt.js
function emoSprite(emo, sz) {
  var t = canvasTex(128, 128, function (g) { g.font = '100px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emo, 64, 72); });
  var s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false })); s.scale.set(sz, sz, 1); s.renderOrder = 11; return s;
}
// Porträt eines Berufs für die Aufgabenkarte: die Figur aus der Stadt kurz von nahem aufnehmen
var PORT = {};
function foto(r, hf) {
  try {
    var ren = WD.ren, alt = WD.cam, el = ren.domElement, S = Math.min(300, el.width, el.height), pr = ren.getPixelRatio(), k = r.g.scale.x, vis = hf.visible, m = r.mode, ry = r.g.rotation.y;
    hf.visible = true; r.mode = r.ruhe || 'idle'; r.g.rotation.y = 0; for (var i = 0; i < 40; i++) animP(r, 1 + i * .03, .05); r.g.updateWorldMatrix(true, true);
    var y = r.top * k, px = r.g.position.x, pz = r.g.position.z, kopf = r.sack ? .87 : .74, D = r.sack ? 2.7 : 4.6, p = hf.localToWorld(new T.Vector3(px, y * kopf, pz)), v = hf.localToWorld(new T.Vector3(px + D * .24, y * (kopf + .04), pz + D)), c = new T.PerspectiveCamera(34, 1, .3, 900); c.position.copy(v); c.lookAt(p);
    ren.setViewport(0, 0, S / pr, S / pr); ren.setScissor(0, 0, S / pr, S / pr); ren.setScissorTest(true); ren.render(WD.scene, c);
    var cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').drawImage(el, 0, el.height - S, S, S, 0, 0, S, S);
    ren.setScissorTest(false); ren.setViewport(0, 0, el.width / pr, el.height / pr); hf.visible = vis; r.mode = m; r.g.rotation.y = ry; ren.render(WD.scene, alt);
    return '<img alt="" src="' + cv.toDataURL('image/jpeg', .9) + '">';
  } catch (e) { return ''; }
}
function jobImg(job, cls) {
  if (!PORT[job]) { var a = WD.workers.filter(function (w) { return w.job === job; })[0]; PORT[job] = foto(a.r, a.r.hf); }
  return PORT[job].replace('<img', '<img class="' + (cls || 'jb') + '"');
}

function resize() {
  if (!WD) return; var r = WD.el.getBoundingClientRect(); if (!r.width || !r.height) return;
  WD.ren.setSize(r.width, r.height, false); WD.ren.domElement.style.width = '100%'; WD.ren.domElement.style.height = '100%';
  WD.cam.aspect = r.width / r.height; sichtFrei(); WD.cam.updateProjectionMatrix();
}

// ---------------------------------------------------------------------- Kleiner Stadtplan
var MINI = { x0: -30, x1: 345, z0: -36, z1: 244 };
function buildMini() {
  var cv = document.createElement('canvas'); cv.width = 360; cv.height = 270; cv.className = 'mini'; WD.mini = cv;
  var bg = document.createElement('canvas'); bg.width = 360; bg.height = 270; WD.miniBg = bg;
  var g = bg.getContext('2d'), k = 360 / (MINI.x1 - MINI.x0);
  function X(x) { return (x - MINI.x0) * k; } function Zp(z) { return (z - MINI.z0) * k; }
  g.fillStyle = '#cfe9b8'; g.fillRect(0, 0, 360, 270);
  g.fillStyle = '#8cc8ee'; g.fillRect(X(RIV[0]), 0, (RIV[1] - RIV[0]) * k, 270);
  g.fillStyle = '#e8e2d2'; LOTS.forEach(function (L) { var w = L.fx ? L.d : L.w, d = L.fz ? L.d : L.w; g.fillStyle = L.place ? '#f0c888' : '#ddd6c6'; g.fillRect(X(L.x - w / 2), Zp(L.z - d / 2), w * k, d * k); });
  g.strokeStyle = '#6a6e74'; g.lineWidth = 6; g.lineCap = 'square';
  SEGS.forEach(function (s) { var a = NODES[s.a], b = NODES[s.b]; g.beginPath(); g.moveTo(X(s.d === 'H' ? GX[s.i] : a.x), Zp(s.d === 'H' ? a.z : GZ[s.j])); g.lineTo(X(s.d === 'H' ? GX[s.i + 1] : b.x), Zp(s.d === 'H' ? b.z : GZ[s.j + 1])); g.stroke(); });
  g.beginPath(); g.arc(X(RBX), Zp(RBZ), RB.r, 0, 7); g.stroke(); g.fillStyle = '#8fd46a'; g.beginPath(); g.arc(X(RBX), Zp(RBZ), RB.r - 3, 0, 7); g.fill();
  g.fillStyle = '#1f2421'; g.font = 'bold 13px Arial'; g.fillText('N ⬆', 8, 18);
  WD.miniX = X; WD.miniZ = Zp;
}
function drawMini() {
  var cv = WD.mini, g = cv.getContext('2d'); g.drawImage(WD.miniBg, 0, 0);
  function line(list, col, wd) {
    if (!list || list.length < 2) return; g.strokeStyle = col; g.lineWidth = wd; g.lineJoin = 'round'; g.beginPath();
    list.forEach(function (id, k) { var n = NODES[id]; if (k) { var e = EMAP[list[k - 1] + '>' + id]; if (e && e.k === 'A') { for (var t = .25; t < 1; t += .25) { var p = epos(e, t); g.lineTo(WD.miniX(p.x), WD.miniZ(p.z)); } } g.lineTo(WD.miniX(n.x), WD.miniZ(n.z)); } else g.moveTo(WD.miniX(n.x), WD.miniZ(n.z)); });
    g.stroke();
  }
  if (WD.miniPaths) { line(WD.miniPaths.sol, '#e0362c', 5); line(WD.miniPaths.kid, '#2f6fd0', 3); }
  if (WD.miniStar) { g.fillStyle = '#d6ad45'; g.font = '20px Arial'; g.textAlign = 'center'; g.fillText('⭐', WD.miniX(WD.miniStar.x), WD.miniZ(WD.miniStar.z) + 7); g.textAlign = 'left'; }
  var o = WD.owl.position, h = OW.hd, x = WD.miniX(o.x), z = WD.miniZ(o.z);
  g.save(); g.translate(x, z); g.rotate(h); g.fillStyle = '#e0362c'; g.strokeStyle = '#fff'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(9, 0); g.lineTo(-6, -6); g.lineTo(-3, 0); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke(); g.restore();
}

// ---------------------------------------------------------------------- Bewegung der Spielfigur (das gewählte Kind)
var SPEED = 15, OW = { node: null, hd: 0, mv: null, tr: null, trace: [], held: false, q: null, lock: true, bump: 0, v: 0, onArrive: null, onBump: null };
function owlReset(id, hd) {
  OW.node = id; OW.hd = hd; OW.mv = OW.tr = OW.q = null; OW.trace = [id]; OW.lock = false; OW.bump = OW.v = 0;
  var n = NODES[id]; WD.owl.position.set(n.x, 0, n.z); WD.owl.rotation.y = Math.PI / 2 - hd; CAM.snap = true;
}
// Fahren mit Tempo OW.v: sanft anfahren und bremsen, bei gehaltener ⬆-Taste ohne Halt an Häusern und Kreuzungen vorbei.
// ⬅/➡ während der Fahrt merkt sich das Kind (Handzeichen) und biegt bei der nächsten Möglichkeit in einem Bogen ab.
var BOG = 5; // Abstand zur Kreuzung, bei dem der Bogen beginnt
function abzweig(id, hd, c) { return c === 'L' || c === 'R' ? straightEdge(id, hd + (c === 'R' ? 1 : -1) * Math.PI / 2) : null; }
function owlCmd(c) {
  if (OW.lock) return;
  var m = OW.mv;
  // knapp zu spät gedrückt: an der Kreuzung, die das Kind eben passiert hat, doch noch abbiegen
  if (m && m.e.k !== 'A' && m.durch && NODES[m.e.a].t === 'J' && m.t * m.e.len < 4 && !m.kurve && abzweig(m.e.a, m.e.h0, c)) { OW.mv = null; OW.tr = { a: OW.hd, b: OW.hd + (c === 'R' ? Math.PI / 2 : -Math.PI / 2), t: 0, von: { x: WD.owl.position.x, z: WD.owl.position.z } }; OW.node = m.e.a; OW.q = OW.held ? 'U' : null; return; }
  if (m || OW.tr) { OW.q = c; return; }
  if (c === 'L' || c === 'R' || c === 'B') { OW.tr = { a: OW.hd, b: OW.hd + (c === 'R' ? Math.PI / 2 : c === 'L' ? -Math.PI / 2 : Math.PI), t: 0 }; OW.v = 0; tone(c === 'B' ? 380 : 470, .05, 'sine', .08); return; }
  if (c === 'U') {
    var e = straightEdge(OW.node, OW.hd);
    if (!e && ringEntry(OW.node, OW.hd)) e = ringArc(OW.node);
    if (!e) { OW.bump = 1; OW.v = 0; if (OW.onBump) OW.onBump(); tone(180, .12, 'triangle', .1); return; }
    OW.mv = { e: e, t: 0 };
  }
}
// Fährt das Kind am Ende dieser Kante ohne Halt weiter? Gibt die nächste Kante zurück
function weiter(e) {
  var n = NODES[e.b], g = straightEdge(e.b, e.h1), lr = OW.q === 'L' || OW.q === 'R'; if (OW.lock || !g || n.t === 'R') return null; // beim Kreisel immer schauen
  if (OW.q === 'U') return g; if (OW.held && (!OW.q || lr && !abzweig(e.b, e.h1, OW.q))) return g; return null;
}
function owlStep(dt) {
  var o = WD.owl; HELD.mode = OW.mv || OW.tr ? 'ride' : 'stop'; HELD.zeig = OW.mv && !OW.mv.kurve && (OW.q === 'L' || OW.q === 'R') ? OW.q : null;
  if (OW.tr) {
    OW.tr.t = Math.min(1, OW.tr.t + dt * 4.5); var k = OW.tr.t, ease = k * k * (3 - 2 * k), v = OW.tr.von;
    OW.hd = OW.tr.a + (OW.tr.b - OW.tr.a) * ease; if (v) { var z = NODES[OW.node]; o.position.x = v.x + (z.x - v.x) * ease; o.position.z = v.z + (z.z - v.z) * ease; }
    if (k >= 1) { OW.hd = Math.atan2(Math.sin(OW.tr.b), Math.cos(OW.tr.b)); OW.tr = null; if (OW.onArrive) OW.onArrive(OW.node); next(); }
  } else if (OW.mv) {
    var m = OW.mv, rest = (m.kurve ? m.kurve.l : m.e.len) * (1 - m.t), halt = !m.kurve && !weiter(m.e) && !bogen(m.e);
    OW.v = Math.min(SPEED, (OW.v || 0) + 34 * dt); if (halt) OW.v = Math.min(OW.v, Math.sqrt(2 * 26 * rest) + 1.2);
    fahr(OW.v * dt);
  } else if (OW.bump) {
    OW.v = 0; OW.bump = Math.max(0, OW.bump - dt * 3); o.userData.body.position.y = Math.sin(OW.bump * Math.PI) * .5;
  } else OW.v = 0;
  o.rotation.y = Math.PI / 2 - OW.hd;
  // Weg s zurücklegen; was am Ende einer Kante übrig bleibt, geht auf der nächsten weiter (darum kein Ruckeln)
  function fahr(s) {
    for (var i = 0; i < 6 && s > 1e-6 && OW.mv; i++) {
      var m = OW.mv, e = m.e, K = m.kurve, l = K ? K.l : e.len, bis = l, B = K ? null : bogen(e); if (B) bis = Math.max(m.t * l, l - BOG);
      var d = Math.min(s, bis - m.t * l); m.t = Math.min(1, m.t + d / l); s -= d;
      if (K) { var t = m.t, a = 1 - t; o.position.x = a * a * K.a.x + 2 * a * t * K.b.x + t * t * K.c.x; o.position.z = a * a * K.a.z + 2 * a * t * K.b.z + t * t * K.c.z; OW.hd = Math.atan2(a * (K.b.z - K.a.z) + t * (K.c.z - K.b.z), a * (K.b.x - K.a.x) + t * (K.c.x - K.b.x)); if (t >= 1) { OW.mv = { e: e, t: BOG / e.len }; OW.hd = e.h0; } continue; }
      var p = epos(e, m.t); o.position.x = p.x; o.position.z = p.z; OW.hd = p.h;
      if (B && m.t * l >= l - BOG - 1e-6) { // in den Bogen
        var n = NODES[e.b]; OW.mv = { e: B, t: 0, kurve: { a: { x: p.x, z: p.z }, b: { x: n.x, z: n.z }, c: { x: n.x + Math.cos(B.h0) * BOG, z: n.z + Math.sin(B.h0) * BOG }, l: 8.1 } }; OW.q = null; an(e.b); continue;
      }
      if (m.t >= 1) {
        var g = weiter(e); OW.hd = e.h1; OW.mv = g ? { e: g, t: 0, durch: 1 } : null; if (OW.q === 'U') OW.q = null; an(e.b); if (!g && OW.q) next();
      }
    }
  }
  function an(id) { OW.node = id; OW.trace.push(id); o.userData.body.position.y = 0; if (OW.onArrive) OW.onArrive(id); }
  // Bogen möglich? Nur mit gehaltener ⬆-Taste, an Kreuzungen
  function bogen(e) { if (!OW.held || OW.lock || NODES[e.b].t !== 'J' || e.k === 'A') return null; var g = abzweig(e.b, e.h1, OW.q); return g && g.len > BOG + 1 ? g : null; }
  function next() { var c = OW.q; OW.q = null; if (c) owlCmd(c); else if (OW.held) owlCmd('U'); }
}
var CAM = { mode: 'follow', snap: true, pos: null, look: null, view: null, yaw: 0, tilt: 0 };
function camStep(dt) {
  if ((OW.mv || OW.tr) && !CAM.drag) { CAM.yaw *= Math.exp(-dt * 2.5); CAM.tilt *= Math.exp(-dt * 2.5); }
  var c = WD.cam, o = WD.owl.position, fx = Math.cos(OW.hd + CAM.yaw), fz = Math.sin(OW.hd + CAM.yaw), tp, tl;
  if (CAM.mode === 'view' && CAM.view) { tp = CAM.view.pos; tl = CAM.view.look; }
  else if (CAM.mode === 'top') { var T = CAM.top; tp = new THREE.Vector3(T.x, T.h, T.z + T.h * .35); tl = new THREE.Vector3(T.x, 0, T.z); }
  else {
    // Abstand hinter dem Kind: kürzer, wenn ein Haus im Weg ist; weich angepasst, damit nichts springt
    var dist = 13, H0 = 6.2 + CAM.tilt;
    for (; dist > 3; dist -= .25) { var ok = true; for (var q = .2; q <= 1.001 && ok; q += .2) { var px = o.x - fx * dist * q, pz = o.z - fz * dist * q, py = 1.5 + (H0 - 1.5) * q;
      ok = !WD.boxes.some(function (b) { return px > b.x0 - 1.2 && px < b.x1 + 1.2 && pz > b.z0 - 1.2 && pz < b.z1 + 1.2 && py < b.h + 2; }); } if (ok) break; }
    if (CAM.d == null || CAM.snap) CAM.d = dist;
    if (dist < CAM.d) CAM.d = dist; else CAM.d += (dist - CAM.d) * Math.min(1, dt * 3);
    dist = CAM.d;
    var H = H0 + Math.max(0, 8 - dist) * .7, ahead = dist < 8 ? 3.5 + (dist - 3) * .7 : 7;
    tp = new THREE.Vector3(o.x - fx * dist, H, o.z - fz * dist); tl = new THREE.Vector3(o.x + fx * ahead, dist < 8 ? 2 : 2.3, o.z + fz * ahead);
    // Hochformat (Handy): Kamera hinter das Kind auf die rechte Strassenseite rücken, sonst ist es am Rand abgeschnitten
    var schm = Math.max(0, Math.min(1, (1.25 - c.aspect) / .45)) * HELD.off, sx = -Math.sin(OW.hd) * schm, sz = Math.cos(OW.hd) * schm; tp.x += sx; tp.z += sz; tl.x += sx; tl.z += sz;
  }
  if (CAM.war !== CAM.mode) { CAM.war = CAM.mode; sichtFrei(); }
  if (CAM.snap || !CAM.pos) { CAM.pos = tp.clone(); CAM.look = tl.clone(); CAM.snap = false; }
  var k = CAM.mode === 'follow' && (CAM.drag || CAM.d < 12.9) ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * (CAM.mode === 'follow' ? 5 : 2.2));
  CAM.pos.lerp(tp, k); CAM.look.lerp(tl, k); c.position.copy(CAM.pos); c.lookAt(CAM.look);
}
var LOOP = { on: false, last: 0 };
function loop() {
  if (!WD || !document.body.contains(WD.el)) { LOOP.on = false; return; }
  requestAnimationFrame(loop);
  var ro = WD.clock.getDelta(), dt = Math.min(.05, ro); tuneQ(ro * 1000);
  owlStep(dt); camStep(dt);
  var t = performance.now() / 1000;
  weltStep(dt, t); kinderStep(dt, t); hubStep(dt, t);
  var showP = LABELS !== 'nie' && (LABELS === 'immer' || CAM.mode !== 'follow');
  var op = WD.owl.position, far = CAM.mode === 'follow' ? 75 : 1e9;
  workerLabels(placeLabels(showP, op, far));
  WD.hl.forEach(function (m) { m.position.y = m.userData.y0 + Math.sin(t * 3) * .5; if (m.userData.spin) m.rotation.y = t * 2; });
  if (WD.grow) { var gr = WD.grow; gr.t = Math.min(1, gr.t + dt / gr.dur); gr.list.forEach(function (m) { m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * gr.t / 6) * 6); }); if (gr.t >= 1) WD.grow = null; }
  LOOP.last++; if (WD.mini.isConnected && LOOP.last % 3 === 0) drawMini();
  WD.ren.render(WD.scene, WD.cam);
}
// Ortsnamen: Position auf dem Bildschirm, nahe zuerst; was ein anderes Schild verdecken würde, bleibt weg
var PV = null, PV2 = null, PQ = null, PV3 = null;
function placeLabels(show, op, far) {
  var W = WD.el.clientWidth, H = WD.el.clientHeight, cp = WD.cam.position, done = [];
  PV = PV || new THREE.Vector3();
  WD.plabels.map(function (l) { return { l: l, d: l.v.distanceTo(cp) }; }).sort(function (a, b) { return a.d - b.d; }).forEach(function (o) {
    var l = o.l, ok = show && Math.hypot(l.v.x - op.x, l.v.z - op.z) < far;
    if (ok) { PV.copy(l.v).project(WD.cam); ok = PV.z < 1 && Math.abs(PV.x) < 1.05 && Math.abs(PV.y) < 1.05 && (CAM.mode !== 'follow' || !hidden(l.v, l.box)); }
    if (ok) {
      if (!l.w) { l.w = l.el.offsetWidth || 100; l.h = l.el.offsetHeight || 26; }
      var x = (PV.x + 1) / 2 * W, y = (1 - PV.y) / 2 * H, r = { x0: x - l.w / 2 - 3, x1: x + l.w / 2 + 3, y0: y - l.h - 2, y1: y + 2 };
      ok = !done.some(function (q) { return r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0; });
      if (ok) { done.push(r); l.el.style.transform = 'translate(' + Math.round(x - l.w / 2) + 'px,' + Math.round(y - l.h) + 'px)'; }
    }
    if (l.on !== ok) { l.on = ok; l.el.style.visibility = ok ? 'visible' : 'hidden'; }
  });
  return done;
}
// Hat ein Haus zwischen Kamera und Punkt Platz? (eigenes Haus «own» zählt nicht)
function hidden(pt, own) {
  var c = WD.cam.position;
  for (var q = 1; q < 16; q++) { var f = q / 16, x = c.x + (pt.x - c.x) * f, y = c.y + (pt.y - c.y) * f, z = c.z + (pt.z - c.z) * f;
    for (var bi = 0; bi < WD.boxes.length; bi++) { var b = WD.boxes[bi]; if (bi !== own && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y < b.h) return true; } }
  return false;
}
var PW = null;
function workerLabels(done) {
  var W = WD.el.clientWidth, H = WD.el.clientHeight; PW = PW || new THREE.Vector3();
  WD.workers.forEach(function (w) {
    var l = w.lb, ok = l.visible && w.r.hf.visible;
    if (ok) { w.p.getWorldPosition(PW); PW.y += l.H; ok = PW.distanceTo(WD.cam.position) < 110; }
    if (ok) { var pt = PW.clone(); PW.project(WD.cam); ok = PW.z < 1 && Math.abs(PW.x) < 1.05 && Math.abs(PW.y) < 1.05 && !hidden(pt, w.box); }
    if (ok) {
      if (!l.w) { l.w = l.el.offsetWidth || 80; l.h = l.el.offsetHeight || 24; }
      var x = (PW.x + 1) / 2 * W, y = (1 - PW.y) / 2 * H, r = { x0: x - l.w / 2 - 2, x1: x + l.w / 2 + 2, y0: y - l.h - 2, y1: y + 2 };
      ok = !done.some(function (q) { return r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0; });
      if (ok) { done.push(r); l.el.style.transform = 'translate(' + Math.round(x - l.w / 2) + 'px,' + Math.round(y - l.h) + 'px)'; }
    }
    if (l.on !== ok) { l.on = ok; l.el.style.visibility = ok ? 'visible' : 'hidden'; }
  });
}
function startLoop() { PV2 = PV2 || new THREE.Vector3(); PQ = PQ || new THREE.Quaternion(); if (!LOOP.on) { LOOP.on = true; WD.clock.getDelta(); requestAnimationFrame(loop); } }

// Tastatur (Pfeile, WASD, Leertaste = Ziel)
var KEYH = null;
window.addEventListener('keydown', function (e) {
  if (!KEYH) return; var k = e.key, c = null;
  if (k === 'ArrowUp' || k === 'w' || k === 'W') c = 'U'; else if (k === 'ArrowLeft' || k === 'a' || k === 'A') c = 'L';
  else if (k === 'ArrowRight' || k === 'd' || k === 'D') c = 'R'; else if (k === 'ArrowDown' || k === 's' || k === 'S') c = 'B';
  else if (k === ' ' || k === 'Enter') c = 'M';
  if (!c) return; e.preventDefault();
  if (c === 'U') { if (e.repeat) return; OW.held = true; }
  if (e.repeat) return;
  KEYH(c);
});
window.addEventListener('keyup', function (e) { if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') OW.held = false; });
window.addEventListener('blur', function () { OW.held = false; });

// ---------------------------------------------------------------------- Wege und Markierungen zeichnen
function clearMarks() {
  if (!WD) return;
  [WD.marks, WD.paths].forEach(function (gp) { while (gp.children.length) { var m = gp.children.pop(); m.traverse(function (x) { if (x.geometry) x.geometry.dispose(); }); } });
  WD.hl = []; WD.grow = null; WD.miniPaths = null; WD.miniStar = null;
  WD.workers.forEach(function (w) { w.lb.visible = MODE_LABELS; });
}
var MODE_LABELS = true, LABELS = 'immer';
function pts(list, y) {
  var a = [];
  list.forEach(function (id, k) {
    var n = NODES[id];
    if (k) { var e = EMAP[list[k - 1] + '>' + id]; if (e && e.k === 'A') for (var t = .2; t < 1; t += .2) { var p = epos(e, t); a.push(new THREE.Vector3(p.x, y, p.z)); } }
    var yy = y + 0; a.push(new THREE.Vector3(n.x, yy, n.z));
  });
  var out = []; a.forEach(function (p) { if (!out.length || out[out.length - 1].distanceTo(p) > .3) out.push(p); }); return out;
}
function tube(list, col, y, r) {
  var p = pts(list, y); if (p.length < 2) return null;
  var cp = new THREE.CurvePath(), L = 0;
  for (var k = 0; k < p.length - 1; k++) { cp.add(new THREE.LineCurve3(p[k], p[k + 1])); L += p[k].distanceTo(p[k + 1]); }
  var m = new THREE.Mesh(new THREE.TubeGeometry(cp, Math.max(8, Math.round(L / .8)), r, 7, false), new THREE.MeshBasicMaterial({ color: col, depthTest: false, transparent: true, opacity: .92 }));
  m.renderOrder = col === '#2f6fd0' ? 9 : 8; WD.paths.add(m); return m;
}
function floatMark(x, z, y, emo, big) {
  var s = emoSprite(emo, big ? 7 : 4.5); s.position.set(x, y, z); s.userData.y0 = y;
  WD.marks.add(s); WD.hl.push(s); return s;
}
function ringMark(x, z, col) {
  var m = new THREE.Mesh(new THREE.TorusGeometry(3, .35, 8, 30), new THREE.MeshBasicMaterial({ color: col })); m.rotation.x = Math.PI / 2; m.position.set(x, .6, z); m.userData.y0 = .9; WD.marks.add(m); WD.hl.push(m); return m;
}
// Ganzer Plan von oben; ziehen verschiebt, Mausrad / zwei Finger zoomen (Karte und Auswertung)
function topFit() { var asp = WD.cam.aspect || 1.5; CAM.top = { x: 158, z: 102, h: Math.max(150, Math.max(420 / asp, 310) * .95) }; }
function panBy(dxPx, dyPx) {
  var el = WD.ren.domElement, hpx = el.clientHeight || 600, H = CAM.mode === 'top' ? CAM.top.h : CAM.view.pos.y;
  var k = 2 * H * 1.06 * Math.tan(WD.cam.fov * Math.PI / 360) / hpx, mx = -dxPx * k, mz = -dyPx * k;
  if (CAM.mode === 'top') { CAM.top.x = Math.max(-80, Math.min(400, CAM.top.x + mx)); CAM.top.z = Math.max(-60, Math.min(280, CAM.top.z + mz)); }
  else { CAM.view.pos.x += mx; CAM.view.look.x += mx; CAM.view.pos.z += mz; CAM.view.look.z += mz; }
}
function zoomBy(f) {
  if (CAM.mode === 'top') CAM.top.h = Math.max(35, Math.min(480, CAM.top.h * f));
  else if (CAM.mode === 'view') { var v = CAM.view, nh = Math.max(35, Math.min(480, v.pos.y * f)), r = nh / v.pos.y; v.pos.set(v.look.x + (v.pos.x - v.look.x) * r, nh, v.look.z + (v.pos.z - v.look.z) * r); }
}
function dragSetup(el) {
  var pts = {}, last = null, pinch = 0;
  function n() { return Object.keys(pts).length; }
  el.addEventListener('pointerdown', function (e) { if (CAM.mode === 'follow') CAM.drag = true; pts[e.pointerId] = { x: e.clientX, y: e.clientY }; try { el.setPointerCapture(e.pointerId); } catch (x) {} pinch = 0; });
  el.addEventListener('pointermove', function (e) {
    var p0 = pts[e.pointerId]; if (!p0) return;
    if (CAM.mode === 'view' && CAM.fest) return; if (CAM.mode === 'follow') { if (n() === 1) { CAM.yaw -= (e.clientX - p0.x) * .007; CAM.tilt = Math.max(-5, Math.min(22, CAM.tilt + (e.clientY - p0.y) * .05)); } p0.x = e.clientX; p0.y = e.clientY; return; }
    if (n() === 1) { panBy(e.clientX - p0.x, e.clientY - p0.y); CAM.snap = true; }
    p0.x = e.clientX; p0.y = e.clientY;
    if (n() === 2) { var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoomBy(pinch / d); pinch = d; CAM.snap = true; }
  });
  function up(e) { delete pts[e.pointerId]; pinch = 0; if (!n()) CAM.drag = false; }
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', function (e) { if (CAM.mode === 'follow' || CAM.fest) return; e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.12 : 1 / 1.12); }, { passive: false });
}
function viewFit(lists) {
  var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  lists.forEach(function (l) { (l || []).forEach(function (id) { var n = NODES[id]; x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); z0 = Math.min(z0, n.z); z1 = Math.max(z1, n.z); }); });
  var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, asp = WD.cam.aspect || 1.5, ext = Math.max((x1 - x0 + 50) / asp, z1 - z0 + 60);
  var H = Math.max(60, ext * .95);
  CAM.view = { pos: new THREE.Vector3(cx - H * .06, H * 1.05, cz + H * .2), look: new THREE.Vector3(cx - H * .06, 0, cz + 2) }; CAM.mode = 'view';
}

// ---------------------------------------------------------------------- Bildschirm im Spiel
var UI = null;
function ui(api, lv) {
  var box = document.createElement('div'); box.className = 'owbox';
  box.innerHTML = '<div class="cardw"><button class="cmin" data-k="min" aria-label="Aufgabe kleiner oder grösser">' + ic('zu-v', 16) + '</button><div class="card" id="owCard"></div></div>' +
    '<div class="tools"><button class="pill" data-k="top" title="Von oben schauen">' + ic('karte') + ' Karte</button><button class="pill" data-k="help" title="Little Helper">' + ic('tipp') + ' Helper</button></div>' +
    '<div class="pad"><span></span><button data-c="U" aria-label="geradeaus">' + ic('auf', 30) + '</button><span></span><button data-c="L" aria-label="links drehen">' + ic('links', 30) + '</button><button data-c="B" aria-label="umdrehen">' + ic('ab', 30) + '</button><button data-c="R" aria-label="rechts drehen">' + ic('rechts', 30) + '</button></div>' +
    '<button class="mark" data-c="M">' + ic('pin', 26) + ' Hier ist das Ziel!</button><div class="near" id="owNear"></div><div class="pop" id="owPop" hidden></div><div class="toast" id="owToast"></div>';
  box.insertBefore(WD.el, box.firstChild); box.insertBefore(WD.plWrap, WD.el.nextSibling); WD.plabels.forEach(function (l) { l.w = 0; }); WD.workers.forEach(function (w) { w.lb.w = 0; }); box.appendChild(WD.mini); WD.mini.classList.toggle('aus', lv.mini === false);
  api.stage.appendChild(box);
  var U = UI = { box: box, card: box.querySelector('#owCard'), near: box.querySelector('#owNear'), pop: box.querySelector('#owPop'), toast: box.querySelector('#owToast') };
  Array.prototype.forEach.call(box.querySelectorAll('[data-c]'), function (b) {
    var c = b.dataset.c;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (c === 'U') OW.held = true; if (KEYH) KEYH(c); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { if (c === 'U') OW.held = false; }); });
  });
  box.querySelector('[data-k=top]').onclick = function (e) {
    if (CAM.mode === 'view') return;
    if (CAM.mode !== 'top') topFit();
    CAM.mode = CAM.mode === 'top' ? 'follow' : 'top'; e.currentTarget.classList.toggle('on', CAM.mode === 'top');
    if (CAM.mode === 'top') toast('Ziehen = Plan verschieben<br>Mausrad oder zwei Finger = zoomen', 2600);
  };
  box.querySelector('[data-k=help]').onclick = function () { helper(); };
  box.querySelector('[data-k=min]').onclick = function (e) { var on = box.classList.toggle('kz'); e.currentTarget.innerHTML = ic(on ? 'auf-v' : 'zu-v', 16); try { localStorage.setItem('kn_ow_klein', on ? '1' : ''); } catch (x) {} };
  try { if (localStorage.getItem('kn_ow_klein')) { box.classList.add('kz'); box.querySelector('[data-k=min]').innerHTML = ic('auf-v', 16); } } catch (x) {}
  resize(); startLoop();
  try { window.focus(); } catch (e) {}
  return U;
}
function toast(t, ms) { if (!UI) return; UI.toast.innerHTML = t; UI.toast.classList.add('on'); clearTimeout(UI.tt); UI.tt = setTimeout(function () { if (UI) UI.toast.classList.remove('on'); }, ms || 2200); }
// Gezeichnete Zeichen statt Emojis: Linien in Textfarbe, passend zu den anderen Lernspielen
function ic(n, g) {
  var P = { auf: 'M12 20V5M5 11l7-7 7 7', ab: 'M12 4v15M5 13l7 7 7-7', links: 'M20 12H5M11 5l-7 7 7 7', rechts: 'M4 12h15M13 5l7 7-7 7', 'auf-v': 'M5 9l7 7 7-7', 'zu-v': 'M5 15l7-7 7 7',
    pin: 'M12 21s-7-6.4-7-11.5a7 7 0 0 1 14 0C19 14.600 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', karte: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', tipp: 'M9 18h6M10 21h4M8.500 15.500a6 6 0 1 1 7 0c-.5.5-.5 1-.5 2.500H9c0-1.500 0-2-.5-2.500z',
    velo: 'M6 18.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM18 18.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM6 15l4-7h6l2 7M10 8l2.500 7L16 8M8.500 6h3M16 8V5h2.500', weg: 'M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7',
    ende: 'M12 21V8M6 13l6-6 6 6M4 3h16', bruecke: 'M3 17c3-9 15-9 18 0M3 20v-6M21 20v-6M9 11.500V20M15 11.500V20M2 14h20', haus: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6', auge: 'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    pause: 'M8 5v14M16 5v14', los: 'M7 4.500v15l12-7.500z', ja: 'M4 13l5 5L20 6', nein: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500v5.500M12 16.500v.2', kreisel: 'M12 4a8 8 0 1 0 8 8M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 1.500V7l4-2.700z', kreuz: 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6' };
  g = g || 20; return '<svg class="ic ic-' + n + '" viewBox="0 0 24 24" width="' + g + '" height="' + g + '" aria-hidden="true"><path d="' + P[n] + '"/></svg>';
}
var HELP = [
  [ic('links'), 'turn left', 'links abbiegen'], [ic('rechts'), 'turn right', 'rechts abbiegen'], [ic('auf'), 'go straight on', 'geradeaus fahren'],
  [ic('kreuz'), 'at the first / second crossing', 'bei der ersten / zweiten Kreuzung'], [ic('ende'), 'go to the end of the street', 'bis zum Ende der Strasse fahren'],
  [ic('bruecke'), 'cross the bridge', 'über die Brücke fahren'], [ic('kreisel'), 'take the first / second / third exit', 'im Kreisel die 1. / 2. / 3. Ausfahrt nehmen'],
  [ic('haus'), 'go past the …', 'am … vorbeifahren'], [ic('auge'), 'on your left you can see the …', 'links siehst du …'],
  [ic('pin'), 'stop at the second building on your right', 'beim zweiten Gebäude rechts anhalten']
];
function helper() {
  var o = '<div class="pp"><h3>Little Helper ✦</h3><table>';
  HELP.forEach(function (x) { o += '<tr><td class="ic">' + x[0] + '</td><td><b data-say="' + h(x[1]) + '">' + h(x[1]) + '</b></td><td>' + x[2] + '</td></tr>'; });
  var vs = enVoices();
  if (vs.length) { o += '</table><p class="kl">Stimme: <select id="owVoice">' + vs.map(function (v) { return '<option value="' + h(v.name) + '"' + (VOICE && VOICE.name === v.name ? ' selected' : '') + '>' + h(v.name.replace(/^(Microsoft|Google)\s+/, '')) + ' (' + h(v.lang) + ')</option>'; }).join('') + '</select> <button class="pill" data-x="vt">🔊 Probehören</button></p><table style="display:none">'; }
  o += '</table><p class="kl">Tasten: ' + ic('auf') + ' fahren (gedrückt halten = weiterfahren) · ' + ic('links') + ic('rechts') + ' drehen · ' + ic('ab') + ' umdrehen · Leertaste = Ziel markieren<br>Am Anfang stehst du mit dem Rücken zum Gebäude.</p><button class="go" data-x="zu">OK</button></div>';
  popup(o, function (b) { if (b.dataset.x === 'vt') { say('Turn left at the second crossing. Then go straight on.'); return false; } return b.dataset.x === 'zu'; });
  var sel = UI.pop.querySelector('#owVoice');
  if (sel) sel.onchange = function () { var v = enVoices().filter(function (x) { return x.name === sel.value; })[0]; if (v) { VOICE = v; try { localStorage.setItem(VKEY, v.name); } catch (e) {} say('Hello! This is my voice.'); } };
}
function popup(html, onClick) {
  var p = UI.pop; p.innerHTML = html; p.hidden = false; var was = OW.lock; OW.lock = true;
  p.onclick = function (e) {
    var s = e.target.closest('[data-say]'); if (s) { say(s.dataset.say); return; }
    var b = e.target.closest('button'); if (!b) return;
    if (onClick(b) !== false) { p.hidden = true; p.innerHTML = ''; OW.lock = was; }
  };
}
function nearInfo(id, speak) {
  var n = NODES[id]; if (!UI) return;
  if (n.t !== 'S' || !n.lots.length) {
    var tr = OW.trace, rc = 0; for (var q = tr.length - 1; q > 0 && NODES[tr[q - 1]].t === 'R' && NODES[tr[q]].t === 'R'; q--) rc++;
    UI.near.innerHTML = n.t === 'R' ? (rc ? ic('kreisel') + ' ' + ORD[rc - 1] + ' exit ' + ic('rechts') : ic('kreisel') + ' roundabout') : n.t === 'J' ? ic('kreuz') + ' crossing' : '';
    UI.near.classList.toggle('on', !!UI.near.innerHTML); return;
  }
  var parts = [], words = [], AR = { L: ic('links'), R: ic('rechts'), S: ic('auf'), B: ic('ab') };
  n.lots.forEach(function (lt) {
    var d = angd(Math.atan2(lt.z - n.z, lt.x - n.x), OW.hd), w = Math.abs(d) < Math.PI / 4 ? 'S' : Math.abs(d) > 3 * Math.PI / 4 ? 'B' : d > 0 ? 'R' : 'L';
    parts.push(w === 'R' ? h(lotArt(lt)) + ' ' + AR[w] : AR[w] + ' ' + h(lotArt(lt))); if (lt.place) words.push('the ' + PLACES[lt.place].en);
  });
  UI.near.innerHTML = parts.join(' &nbsp;·&nbsp; ');
  UI.near.classList.add('on');
  if (speak && words.length) say(words.join(' and '));
}

// Ziel markieren: Welches Gebäude? (links / rechts)
function askMark(cb) {
  var n = NODES[OW.node];
  if (OW.mv || OW.tr) return;
  if (n.t !== 'S' || !n.lots.length) { toast('Stell dich vor ein Gebäude, nicht auf eine Kreuzung.'); bad(); return; }
  // Steht das Kind mit dem Gesicht zu einem Gebäude? Dann ist es dieses.
  var facing = n.lots.filter(function (L) { return Math.abs(angd(Math.atan2(L.z - n.z, L.x - n.x), OW.hd)) < .8; });
  if (facing.length === 1 || n.lots.length === 1) { cb(facing[0] || n.lots[0]); return; }
  var hd = OW.hd;
  // Richtung entlang der Strasse für links/rechts
  var segE = n.out[0], along = segE.h0; if (Math.abs(angd(along, hd)) > Math.PI / 2) along += Math.PI;
  var o = '<div class="pp"><h3>Welches Gebäude ist dein Ziel?</h3><div class="row">';
  var bySide = { L: [], R: [] }; n.lots.forEach(function (L) { bySide[sideOf(L, n.x, n.z, along)].push(L); });
  ['L', 'R'].forEach(function (sd) { bySide[sd].forEach(function (L) { o += '<button class="go ' + (sd === 'L' ? 'alt' : 'sun') + '" data-l="' + L.id + '">' + (sd === 'L' ? ic('links') + ' links<br>' : 'rechts ' + ic('rechts') + '<br>') + '<small>' + h(lotArt(L)) + '</small></button>'; }); });
  o += '</div><button class="pill" data-x="no" style="margin-top:12px">Doch nicht</button></div>';
  popup(o, function (b) { if (b.dataset.l) { var L = LOTS.filter(function (x) { return x.id === b.dataset.l; })[0]; setTimeout(function () { cb(L); }, 0); } return true; });
}

// ---------------------------------------------------------------------- Das Spiel
if (window.parent !== window) document.documentElement.classList.add('im-portal');
var GAME = { run: 0 };
G.play = function (lv, api, li) {
  var run = ++GAME.run; HELD.da = true; HUB.an = false; HUB.sel = li >= 0 ? li : G.levels.length;
  if (li >= 0) sternFortschritt(api, li);
  var go = function () { if (run !== GAME.run) return; if (!WD) buildWorld(); play(lv, api, li, run); };
  if (WD) { go(); return; }
  api.msg('Die Stadt wird gebaut …');
  loadThree(function (err) {
    if (run !== GAME.run) return;
    if (err) { api.msg('Die 3D-Stadt braucht Internet. Bitte Seite neu laden.'); return; }
    try { document.fonts && document.fonts.load('40px "Patrick Hand"'); } catch (e) {}
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(go, 30); }); else setTimeout(go, 30);
  });
};
function play(lv, api, li, run) {
  clearMarks(); CAM.mode = 'follow'; CAM.view = null; CAM.fest = false; WD.pins.visible = false; WD.tipp = WD.nachGroesse = null; WD.frei = function () { return CAM.mode === 'follow' ? [0, hoch() ? 170 : 130] : [0, 0]; }; // Kind etwas höher als die Knöpfe unten
  WD.nah = 0; HELD.feier = false; kinderStellen(true); api.msg('');
  MODE_LABELS = lv.typ !== 'job'; WD.workers.forEach(function (w) { w.lb.visible = MODE_LABELS; });
  LABELS = lv.typ === 'weg' ? 'karte' : 'immer';
  var U = ui(api, lv), N = G.n, k = 0, task = null, used = {};
  var alive = function () { return run === GAME.run && document.body.contains(U.box); };
  OW.onBump = function () {
    if (ringEntry(OW.node, OW.hd + Math.PI / 2) || NODES[OW.node].t === 'R') toast('Im Kreisel geht es rechts herum ↺ – drück ' + ic('auf') + '.');
    else toast('Hier geht es nicht weiter. Dreh dich mit ' + ic('links') + ' oder ' + ic('rechts') + '.');
  };
  var lastSpoken = null;
  OW.onArrive = function (id) { var sp = lv.typ === 'frei' && !OW.mv && lastSpoken !== id; if (sp) lastSpoken = id; nearInfo(id, sp); };
  KEYH = function (c) { if (!alive()) { KEYH = null; return; } if (c === 'M') { if (lv.typ !== 'frei' && task && !task.done) askMark(check); return; } owlCmd(c); };

  if (lv.typ === 'frei') {
    var L0 = LOTS.filter(function (L) { return L.place === 'school'; })[0];
    owlReset(L0.stop, Math.atan2(L0.fz, L0.fx)); nearInfo(L0.stop);
    U.box.querySelector('.mark').hidden = true;
    U.card.innerHTML = '<div class="hd">' + ic('velo', 26) + ' Free ride</div><p class="de">Fahr frei durch die Stadt. Bleib vor einem Gebäude stehen: Du siehst und hörst seinen englischen Namen.</p>' +
      '<p class="de">Wer arbeitet wo? Schau dir die Leute vor den Gebäuden an.</p>';
    api.msg('');
    return;
  }

  function nextTask() {
    if (!alive()) return;
    clearMarks(); CAM.mode = 'follow'; CAM.view = null; U.box.querySelector('[data-k=top]').classList.remove('on');
    U.box.classList.remove('review');
    if (lv.typ === 'weg') {
      var r = genRoute(lv); if (!r) { api.msg('Kein Weg gefunden 🤔'); return; }
      task = { typ: 'weg', r: r, done: false, heard: 0 };
      owlReset(r.start.stop, r.face);
      task.flag = [r.start.x, r.start.z];
    } else {
      var pool = lv.typ === 'job' ? JOBS.filter(function (J) { return !used[J[0]]; }) : Object.keys(PLACES).filter(function (p) { return !used[p]; });
      var pick1 = pool[Math.floor(Math.random() * pool.length)], place = lv.typ === 'job' ? pick1[2] : pick1;
      used[lv.typ === 'job' ? pick1[0] : pick1] = 1;
      var sl = LOTS.filter(function (L) { return L.place && L.place !== place && isBuilding(L) && NODES[L.stop].t === 'S'; });
      var s0 = sl[Math.floor(Math.random() * sl.length)];
      task = { typ: lv.typ, place: place, job: lv.typ === 'job' ? pick1 : null, start: s0, done: false };
      owlReset(s0.stop, Math.atan2(s0.fz, s0.fx));
    }
    G.task = task; // für Tests
    nearInfo(OW.node);
    showTask();
    var sl0 = task.typ === 'weg' ? task.r.start : task.start;
    setTimeout(function () { if (alive()) toast('Du stehst vor «' + h(lotArt(sl0)) + '»,<br>mit dem Rücken zum Gebäude.', 3200); }, 600);
  }
  function showTask() {
    var o = '', nr = '<small>' + (k + 1) + ' of ' + N + '</small>';
    if (task.typ === 'weg') {
      var st = task.r.steps, hide = lv.listen && !task.show;
      o = '<div class="hd">' + ic('weg', 26) + ' Route ' + (k + 1) + ' <small>of ' + N + '</small></div>';
      if (hide) o += '<p class="de">' + ik('laut', 22) + ' Hör gut zu und fahr den Weg. Du kannst so oft hören, wie du willst.</p>';
      else { o += '<ol class="steps">'; st.forEach(function (s, i) { o += '<li data-i="' + i + '">' + h(s.text) + '</li>'; }); o += '<li class="q">Now you are at the …?</li></ol>'; }
      o += '<div class="row"><button class="go sun" data-x="say">' + ik('laut', 22) + ' ' + (hide ? 'Anhören' : 'Vorlesen') + '</button><button class="go alt" data-x="pz" hidden>' + ic('pause') + ' Pause</button>' + (lv.listen ? '<button class="go alt" data-x="show">' + (task.show ? 'Text verstecken' : 'Text zeigen') + '</button>' : '') + '</div>';
      o += '<p class="de">Fahr mit den Pfeiltasten. Am Ziel: ' + ic('pin') + ' drücken (oder Leertaste).</p>';
    } else if (task.typ === 'job') {
      var J = task.job;
      o = jobImg(J[0], 'jb') + '<div class="hd">' + J[1] + ' Where does the <b>' + h(J[0]) + '</b> work? ' + nr + '</div><p class="de">Finde den Ort, wo «' + h(J[0]) + '» arbeitet, und markiere ihn mit ' + ic('pin') + '.</p><div class="row"><button class="go sun" data-x="say">' + ik('laut', 22) + ' Anhören</button></div>';
    } else {
      var P = PLACES[task.place];
      o = '<div class="hd">' + P.emo + ' Go to the <b>' + h(P.en) + '</b>. ' + nr + '</div><p class="de">Lies die Schilder. Fahr zum Ort und markiere ihn mit ' + ic('pin') + '.</p><div class="row"><button class="go sun" data-x="say">' + ik('laut', 22) + ' Anhören</button><button class="go alt" data-x="tipp">' + ic('tipp') + ' Tipp</button></div>';
    }
    U.card.innerHTML = o;
    U.card.onclick = function (e) {
      var b = e.target.closest('[data-x]'), li2 = e.target.closest('li[data-i]');
      if (li2 && task.typ === 'weg') { say(task.r.steps[+li2.dataset.i].text); return; }
      if (!b) return;
      if (b.dataset.x === 'say') sayTask();
      if (b.dataset.x === 'pz') { if (SAY.st === 'play') pauseSay(); else resumeSay(); }
      if (b.dataset.x === 'show') { task.show = !task.show; showTask(); }
      if (b.dataset.x === 'tipp') { var T = LOTS.filter(function (L) { return L.place === task.place; })[0]; WD.miniStar = { x: T.x, z: T.z }; WD.mini.classList.remove('aus'); toast('⭐ Schau auf den kleinen Plan unten rechts.'); }
      if (b.dataset.x === 'next') { if (!alive()) return; var more = api.answer(task.ok, true); k++; if (more) nextTask(); else { U.card.innerHTML = '<div class="hd">🏁 Fertig!</div>'; OW.lock = true; } }
      if (b.dataset.x === 'replay') replay();
    };
    if (task.typ === 'weg' && lv.listen && !task.heard) { task.heard = 1; setTimeout(function () { if (alive()) sayTask(); }, 500); }
  }
  function sayTask() {
    if (task.typ === 'weg') {
      var sent = task.r.steps.map(function (s) { return s.text; }).concat(['Where are you?']);
      var zeig = function (S) { // Knopf «Pause/Weiter» und Satz-Zähler nachführen
        if (!alive()) return; var pb = U.card.querySelector('[data-x=pz]'); if (!pb) return;
        pb.hidden = S.st === 'idle';
        pb.innerHTML = S.st === 'pause' ? ic('los') + ' Weiter <small>(Satz ' + (S.k + 1) + ' von ' + S.list.length + ')</small>' : ic('pause') + ' Pause <small>(Satz ' + (S.k + 1) + ' von ' + S.list.length + ')</small>';
        U.card.querySelectorAll('li[data-i]').forEach(function (li) { li.classList.toggle('jetzt', S.st !== 'idle' && +li.dataset.i === S.k); });
      };
      if (!(lv.listen ? sayList(sent, .78, 1600, 0, zeig) : sayList(sent, .88, 600, 0, zeig))) { task.show = true; showTask(); toast('Vorlesen geht auf diesem Gerät nicht – lies den Text.'); }
    }
    else if (task.typ === 'job') say('Where does the ' + task.job[0] + ' work?');
    else say('Go to the ' + PLACES[task.place].en + '.');
  }

  function check(L) {
    if (!alive() || task.done) return;
    task.done = true; OW.lock = true; OW.held = false;
    var ok, rv = { kid: OW.trace.slice() };
    if (task.typ === 'weg') { ok = L === task.r.target; rv.sol = task.r.nodes; rv.T = task.r.target; }
    else { ok = L.place === task.place; var T = LOTS.filter(function (x) { return x.place === task.place; })[0]; rv.T = T; var to = {}; to[T.stop] = 1; rv.sol = shortest(task.start.stop, to); }
    task.ok = ok; if (ok) { good(); HELD.joy = performance.now() + 2500; } else bad();
    review(L, ok, rv);
  }
  function review(L, ok, rv) {
    U.box.classList.add('review');
    WD.workers.forEach(function (w) { w.lb.visible = true; });
    var T = rv.T, P = PLACES[T.place], o = '';
    var redM = tube(rv.sol, '#e0362c', 1, 1.1), blueM = tube(rv.kid, '#2f6fd0', 1.6, .6);
    if (task.flag) floatMark(task.flag[0], task.flag[1], task.r.start.top + 5, '🚩');
    WD.grow = { t: 0, dur: 2.2, list: [redM, blueM].filter(Boolean) }; WD.grow.list.forEach(function (m) { m.geometry.setDrawRange(0, 0); });
    WD.miniPaths = { sol: rv.sol, kid: rv.kid }; WD.miniStar = { x: T.x, z: T.z };
    floatMark(T.x, T.z, T.top + 7, '⭐', true);
    if (!ok) { ringMark(L.x + L.fx * (L.d / 2 + 2), L.z + L.fz * (L.d / 2 + 2), '#2f6fd0'); }
    viewFit([rv.sol, rv.kid]);
    if (task.typ === 'weg') {
      var ex = explain(task.r, rv.kid, L);
      o = '<div class="hd">' + (ok ? '' + ic('ja', 26) + ' Right! You are at the <b>' + h(P.en) + '</b>.' : '' + ic('nein', 26) + ' Not quite. The goal was the <b>' + h(P.en) + '</b>.') + '</div>';
      o += '<p class="de">' + h(P.en) + ' = ' + h(P.de) + (ok ? '' : ' · Du warst bei: ' + h(lotArt(L))) + '</p>';
      o += '<ol class="steps rv">'; task.r.steps.forEach(function (s, i) { var c = ex.step == null ? 'ok' : i < ex.step ? 'ok' : i === ex.step ? 'no' : ''; o += '<li data-i="' + i + '" class="' + c + '">' + h(s.text) + (i === ex.step ? '<div class="why">' + ex.why + '</div>' : '') + '</li>'; }); o += '</ol>';
      if (!ok && ex.node) { var n = NODES[ex.node]; floatMark(n.x, n.z, 6, '❗'); ringMark(n.x, n.z, '#f6c623'); }
    } else {
      var J = task.job;
      if (ok) o = (J ? jobImg(J[0], 'jb') : '') + '<div class="hd">' + ic('ja', 26) + ' Yes! ' + (J ? 'The <b>' + h(J[0]) + '</b> works at the <b>' + h(P.en) + '</b>.' : 'This is the <b>' + h(P.en) + '</b>.') + '</div>';
      else o = '<div class="hd">🤔 This is ' + h(lotArt(L)) + '.</div><p class="de">' + (J ? 'The ' + h(J[0]) + ' (' + h(J[3]) + ') arbeitet hier: ' : 'Gesucht war ') + '<b>the ' + h(P.en) + '</b> ⭐</p>';
      o += '<p class="de">' + h(P.en) + ' = ' + h(P.de) + (J ? ' · ' + h(J[0]) + ' = ' + h(J[3]) : '') + '</p>';
      say(ok ? (J ? 'Yes! The ' + J[0] + ' works at the ' + P.en + '.' : 'Yes! This is the ' + P.en + '.') : 'This is ' + lotArt(L) + '. The ' + (J ? J[0] + ' works at the ' : '') + P.en + ' is here.');
    }
    o += '<p class="leg"><span class="r"></span> richtiger Weg &nbsp; <span class="b"></span> dein Weg</p>';
    o += '<div class="row"><button class="go alt" data-x="replay">' + ic('los') + ' Nochmal zeigen</button><button class="go sun" data-x="next">' + (k + 1 < N ? 'Weiter →' : 'Fertig') + '</button></div>';
    U.card.innerHTML = o; U.card.scrollTop = 0;
    if (task.typ === 'weg' && ok) say('Right! You are at the ' + P.en + '.');
  }
  function replay() { if (!WD.paths.children.length) return; WD.grow = { t: 0, dur: 2.2, list: WD.paths.children.slice() }; WD.paths.children.forEach(function (m) { m.geometry.setDrawRange(0, 0); }); }
  nextTask();
}

// Wo wurde der Weg falsch verstanden?  → { step: Satz-Nummer oder null, why: Erklärung, node }
function explain(r, kid, L) {
  var sol = r.nodes, d = 0;
  while (d < sol.length && d < kid.length && sol[d] === kid[d]) d++;
  if (L === r.target) return { step: null, why: '' };
  var last = r.steps.length - 1, fin = r.steps[last];
  if (d === sol.length && kid.length === sol.length) {
    // richtiger Haltepunkt, aber falsches Gebäude
    return { step: last, node: sol[sol.length - 1], why: 'Der Weg stimmt! Aber «on your ' + DIR[fin.side] + '» heisst ' + DIRDE[fin.side] + '. Du hast das Gebäude auf der anderen Seite gewählt.' };
  }
  if (d >= kid.length) {
    // zu früh stehen geblieben
    var s = r.stepOf[d] != null ? r.stepOf[d] : last;
    return { step: s, node: kid[kid.length - 1], why: 'Hier bist du stehen geblieben – das Ziel ist noch weiter. ' + (s === last ? 'Zähle die Gebäude auf der ' + (fin.side === 'L' ? 'linken' : 'rechten') + ' Seite: «the ' + ORD[fin.ord - 1] + ' building» = das ' + ORDDE[fin.ord - 1] + ' Gebäude.' : 'Lies den Satz nochmals genau.') };
  }
  if (d >= sol.length) {
    return { step: last, node: sol[sol.length - 1], why: 'Du bist zu weit gefahren. «the ' + ORD[fin.ord - 1] + ' building on your ' + DIR[fin.side] + '» = das ' + ORDDE[fin.ord - 1] + ' Gebäude ' + DIRDE[fin.side] + '.' };
  }
  var at = sol[d - 1], step = r.stepOf[d - 1], st = r.steps[step], n = NODES[at];
  var inH = d - 2 >= 0 ? hdOf(sol[d - 2], at, true) : r.face;
  var want = rel(inH, hdOf(at, sol[d])), did = rel(inH, hdOf(at, kid[d]));
  if (d - 1 === 0) {
    return { step: 0, node: at, why: 'Am Anfang stehst du mit dem Rücken zum Gebäude. «turn ' + DIR[st.turn] + '» heisst ' + DIRDE[st.turn] + '. Du bist ' + DIRDE[did] + ' gefahren.' };
  }
  if (n.t === 'R') {
    var entry = sol.indexOf(sol.filter(function (x) { return NODES[x].t === 'R'; })[0]), kEx = 0;
    for (var q = entry + 1; q < kid.length && NODES[kid[q]].t === 'R'; q++) kEx++;
    return { step: step, node: at, why: '«take the ' + ORD[st.exit - 1] + ' exit» heisst: die ' + ORDDE[st.exit - 1] + ' Ausfahrt aus dem Kreisel. ' + (kEx ? 'Du hast die ' + kEx + '. Ausfahrt genommen.' : 'Zähle die Ausfahrten.') };
  }
  if (n.t === 'S' || did === 'B') return { step: step, node: at, why: 'Hier bist du umgekehrt. Geh weiter in dieselbe Richtung.' };
  if (st.t === 'turn' && want === 'S') {
    return { step: step, node: at, why: 'Hier bist du schon abgebogen. Das war erst die ' + (r.crossNo[d - 1] || 1) + '. Kreuzung. «at the ' + ORD[st.n - 1] + ' crossing» = bei der ' + ORDDE[st.n - 1] + ' Kreuzung. Zähle die Kreuzungen!' };
  }
  if (want === 'S') return { step: step, node: at, why: 'Hier musst du geradeaus fahren («go straight on»). Du bist ' + DIRDE[did] + ' gefahren.' };
  if (did === 'S') return { step: step, node: at, why: 'Hier musst du abbiegen: «turn ' + DIR[want] + '» heisst ' + DIRDE[want] + '. Du bist geradeaus gefahren.' + (st.t === 'turn' && st.n > 1 ? ' Das ist die ' + ORDDE[st.n - 1] + ' Kreuzung.' : '') };
  return { step: step, node: at, why: '«turn ' + DIR[want] + '» heisst ' + DIRDE[want] + '. Du bist ' + DIRDE[did] + ' gefahren. Tipp: Links ist, wo der Daumen der linken Hand ein «L» macht.' };
}
function hdOf(a, b, end) { var e = EMAP[a + '>' + b]; if (!e) { var A = NODES[a], B = NODES[b]; return Math.atan2(B.z - A.z, B.x - A.x); } return end ? e.h1 : e.h0; }

// Start, Figurenwahl und Stufen-Auswahl in der Stadt: start.js
var STERN = 'M12 2.2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17l-5.9 3.3 1.3-6.6L2.5 9.1l6.6-.8z';
function sternBild(p, cls) {
  return '<svg class="' + (cls || 'stern') + '" viewBox="0 0 24 24" aria-hidden="true"><path class="leer" d="' + STERN + '"/><path class="voll" d="' + STERN + '" style="clip-path:inset(' + Math.round((1 - p) * 100) + '% 0 0 0)"/></svg>';
}
// ---------- Stern in der Aufgabe: füllt sich mit jeder richtigen Aufgabe, 10 richtige = 1 Stern (wie der Kleiderschrank)
function sternFortschritt(api, li) {
  var k = 'Stufe ' + (li + 1), per = +AW.per || 10, max = +AW.max || 3;
  AW.lv = AW.lv || {}; AW.box = AW.box || {};
  var el = document.createElement('div'); el.className = 'fort'; el.setAttribute('aria-live', 'polite');
  el.innerHTML = sternBild(0, 'stern gross') + '<span class="fz"></span>';
  var top = app.querySelector('.top'); if (top) top.insertBefore(el, top.querySelector('[data-snd]'));
  var voll = el.querySelector('.voll'), fz = el.querySelector('.fz');
  function zeig() {
    var have = +AW.lv[k] || 0, n = +AW.box[k] || 0, fertig = have >= max;
    voll.style.clipPath = 'inset(' + Math.round((1 - (fertig ? 1 : n / per)) * 100) + '% 0 0 0)';
    fz.innerHTML = fertig ? 'Alle ' + max + ' Sterne!' : '<b>' + n + '</b> von ' + per + (have ? ' <span class="fz-st">· ★ ' + have + '</span>' : '');
  }
  zeig();
  var alt = api.answer;
  api.answer = function (ok, quiet) {
    if (ok && (+AW.lv[k] || 0) < max) {
      AW.box[k] = (+AW.box[k] || 0) + 1;
      if (AW.box[k] >= per) {
        AW.box[k] = per; zeig(); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
        var neu = (+AW.lv[k] || 0) + 1; // festhalten: das Portal meldet den Stern oft schon vor Ablauf der Zeit, sonst zählt er doppelt
        api.later(function () { AW.lv = AW.lv || {}; AW.box = AW.box || {}; if (+AW.box[k] >= per) AW.box[k] = 0; AW.lv[k] = Math.max(+AW.lv[k] || 0, neu); zeig(); }, 900);
      } else zeig();
    }
    return alt(ok, quiet);
  };
}
function freeWalk() {
  stopAll(); RUN++; CUR = -1; KN.level(null);
  app.innerHTML = '<div class="top"><button class="pill" data-back>← Town</button><span class="t">Free ride</span>' + sndBtn() + '</div><div class="msg" id="msg"></div><div class="stage" id="stage"></div>';
  app.querySelector('[data-back]').onclick = menu;
  var stage = document.getElementById('stage'), msgEl = document.getElementById('msg');
  G.play({ typ: 'frei' }, { stage: stage, msg: function (t) { msgEl.innerHTML = t; }, later: function (fn, ms) { setTimeout(fn, ms); }, answer: function () { return true; } }, -1);
}
