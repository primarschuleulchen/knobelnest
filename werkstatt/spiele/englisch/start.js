// Start und Auswahl in der 3D-Welt, wie bei «Emergency heroes» (Spiel der Lehrerin):
//   intro()  die vier Kinder stehen vor der Schule, man wählt eines aus («Who are you?») und drückt «Start»
//   hub()    die Stadt von oben: Über jedem Ort dreht sich ein Würfel mit der Nummer einer Stufe; unten die Karten mit den Sternen
// Das gewählte Kind fährt danach mit dem Fahrrad durch die Stadt (WD.owl = Platz der Spielfigur). Die Aufgaben stehen in owl-town.js.
var KIND = [ // n = Name, m = Aussehen (figuren.py, BERUFE), sack = Farben des Rucksacks, rad = Farben von Fahrrad und Helm
  { n: 'Mia', m: 'Mia', sack: [0x1fa7a0, 0x17807a], rad: [0xd8492f, 0xf4efe4] }, { n: 'Leo', m: 'Leo', sack: [0x3f8f4e, 0x2f6e3c], rad: [0x2f7fd0, 0xf4efe4] },
  { n: 'Zoe', m: 'Zoe', sack: [0xf3c64a, 0xd8a326], rad: [0x8a5cc0, 0xf4efe4] }, { n: 'Sam', m: 'Sam', sack: [0x33507e, 0x263d62], rad: [0xf0a020, 0x2b3a4a] }
];
var HELD = { mode: 'idle', da: false, joy: 0, off: 0, neig: 0, hd: 0, weg: 0, x: 0, z: 0 }, HUB = { an: false, sel: 0 }, BILDK = {};
function heldNr() { var k = typeof ST !== 'undefined' ? +ST.kind : 0; return KIND[k] ? k : 0; }

// Wo in der Stadt welche Stufe sitzt: Ort oder Punkt [x, z, Höhe]; die letzte ist «Free ride»
var HUBORT = ['library', 'firestation', 'postoffice', [209, 52, 4], 'KREISEL', 'court', 'park'], HUBFARBE = { offen: '#bfe2f8', an: '#f8dc8c', fertig: '#cfe6bf' };
function hubPunkt(i) {
  var o = HUBORT[i]; if (o === 'KREISEL') return { x: RBX, z: RBZ, h: 4 }; if (typeof o !== 'string') return { x: o[0], z: o[1], h: o[2] };
  var L = LOTS.filter(function (l) { return l.place === o; })[0]; return { x: L.x, z: L.z, h: Math.min(26, L.top || 8) };
}

// ---------------------------------------------------------------------- Figuren aufstellen (einmal beim Aufbau der Stadt)
function kinderBauen(w) {
  var L = LOTS.filter(function (l) { return l.place === 'school'; })[0], g = w.platz = grp(w.scene, L.x, 0, L.z, Math.atan2(L.fx, L.fz)); w.platzZ = L.d / 2 - .6; w.platzL = L;
  w.owl = grp(w.scene); w.owl.userData.dyn = true; w.owl.userData.body = grp(w.owl);
  w.kinder = KIND.map(function (K, i) {
    var x = (i - 1.5) * 2.15, r = person(g, x, w.platzZ, { m: K.m }), b = K.n === 'Zoe' ? grp(r.back, -.3, r.J[0].y + .02, .02) : grp(r.back, 0, r.J[2].y + .02, -.27); r.k = r.J[2].y / 2.25; r.x0 = x; r.hf = g; r.ph = i * 1.7; r.sg = i % 2 ? 1 : -1; r.sack = b;
    b.scale.setScalar(r.k); if (K.n === 'Zoe') { rb(b, .15, .34, .42, K.sack[0], 0, 0, 0, .06, 'soft'); rb(b, .17, .18, .44, K.sack[1], 0, .09, 0, .05, 'soft'); } else { rb(b, .56, .7, .26, K.sack[0], 0, 0, 0, .11, 'soft'); rb(b, .44, .3, .12, K.sack[1], 0, -.14, -.16, .05, 'soft'); rb(b, .5, .1, .28, K.sack[1], 0, .25, -.01, .05, 'soft'); bx(b, .1, .03, .02, 0xf4f1e8, 0, -.04, -.225); } // Zoe: Umhängetasche, damit man die langen Haare sieht
    backeFigur(r); r.helm = velohelm(r, K.rad[0], K.rad[1]); r.rad = fahrrad(w.owl.userData.body, K.rad[0], K.rad[1], r.rq = (r.la + r.lb) / 1.42); return r;
  });
  // Würfel über den Orten
  w.pins = grp(w.scene); w.pins.visible = false; w.pins.userData.dyn = true;
  w.pin = HUBORT.map(function (o, i) {
    var p = hubPunkt(i), m = new T.Mesh(new T.BoxGeometry(9, 9, 9), [0, 1, 2, 3, 4, 5].map(function () { return new T.MeshBasicMaterial({ fog: false, toneMapped: false }); })), n = new T.Mesh(new T.ConeGeometry(2, 4.5, 4), new T.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }));
    m.position.set(p.x, p.h + 14, p.z); n.position.set(p.x, p.h + 5, p.z); n.rotation.x = Math.PI; w.pins.add(m, n); return { m: m, n: n, p: p, y: p.h + 14, v: V3(0, 0, 0) };
  });
  var c = w.ren.domElement, dn = null;
  c.addEventListener('pointerdown', function (e) { dn = [e.clientX, e.clientY]; });
  c.addEventListener('pointerup', function (e) { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 9 && w.tipp) w.tipp(e.offsetX, e.offsetY); dn = null; });
}
// Wer steht wo: beim Start alle vier vor der Schule, in der Aufgabe nur das gewählte Kind (an der Stelle der Spielfigur)
function kinderStellen(imSpiel) {
  var h = heldNr(), w = WD; w.imSpiel = imSpiel;
  w.kinder.forEach(function (r, i) {
    var mit = imSpiel && i === h, p = mit ? w.owl.userData.body : w.platz; if (r.g.parent !== p) p.add(r.g);
    r.rad.g.visible = r.helm.visible = mit; r.b.position.z = r.bz = 0; r.c = r.qa = r.py = null; r.tritt = 1.2; radStep(r.rad, r.tritt, 0);
    r.g.position.set(mit ? 0 : r.x0, 0, mit ? 0 : w.platzZ); r.g.rotation.y = 0; r.g.visible = mit || !imSpiel; if (mit) { r.mode = 'stop'; r.t = null; }
  });
  w.workers.forEach(function (a) { if (a.place === 'school') a.r.g.visible = imSpiel; }); // die Lehrerin steht sonst hinter den Kindern
}
function kinderStep(dt, t) {
  var w = WD, h = heldNr(), n = performance.now();
  if (w.imSpiel) { // fährt rechts auf der Strasse, legt sich in die Kurve; die Pedale drehen sich mit dem Weg
    var r = w.kinder[h], o = w.owl.position, b = w.owl.userData.body, los = HELD.mode === 'ride', ds = Math.hypot(o.x - HELD.x, o.z - HELD.z), dr = angd(OW.hd, HELD.hd) / Math.max(.001, dt); if (ds > 4) ds = 0; HELD.x = o.x; HELD.z = o.z; HELD.hd = OW.hd; HELD.weg += ds; r.tritt = (r.tritt + ds * .42) % 6.2832;
    HELD.off += ((OW.tr ? .7 : 1.7) - HELD.off) * Math.min(1, dt * 7); HELD.neig += ((los ? Math.max(-.26, Math.min(.26, dr * .12)) : .05) - HELD.neig) * Math.min(1, dt * 8);
    b.position.x = -HELD.off; b.rotation.z = HELD.neig; r.zeig = HELD.zeig; r.mode = los ? 'ride' : n < HELD.joy ? 'radjoy' : 'stop'; radStep(r.rad, r.tritt, HELD.weg); animP(r, t, dt); return;
  }
  if (w.cam.position.y > 60) { if (LOOP.last % 3) return; dt *= 3; }
  w.kinder.forEach(function (r, i) {
    r.mode = i === h ? (n < HELD.joy ? 'joy' : HELD.feier ? 'joy' : 'wave') : HELD.feier ? 'clap' : ['hips', 'idle', 'hips', 'idle'][i];
    var z = w.platzZ + (i === h ? 1.1 : 0); r.g.position.z += (z - r.g.position.z) * Math.min(1, dt * 5); animP(r, t, dt);
  });
}
// Alle Figuren einmal unsichtbar zeichnen, damit es später beim Fahren nicht stockt, wenn sie zum ersten Mal auftauchen
function aufwaermen() {
  var w = WD, L = []; if (!w || w.warm) return; w.warm = 1;
  w.scene.traverse(function (o) { L.push([o, o.visible, o.frustumCulled]); }); var pins = w.pins; L.forEach(function (a) { a[0].visible = true; a[0].frustumCulled = false; }); pins.visible = false;
  var t = new T.WebGLRenderTarget(16, 16), au = w.ren.shadowMap.needsUpdate; w.ren.setRenderTarget(t); w.ren.shadowMap.needsUpdate = true; w.ren.render(w.scene, w.cam); w.ren.setRenderTarget(null); w.ren.shadowMap.needsUpdate = au; t.dispose();
  L.forEach(function (a) { a[0].visible = a[1]; a[0].frustumCulled = a[2]; }); w.snapS = 1;
}
function bilderDa() { return Object.keys(LEUTE.look).every(function (l) { return lookMats(l).every(function (m) { return m.map.image && m.map.image.complete !== false; }); }); }
// Porträts für die Knöpfe: erst aufnehmen, wenn die Bilder der Figuren geladen sind
function kindBilder() {
  if (!KIND.every(function (K) { return lookMats(K.m).every(function (m) { return m.map.image && m.map.image.complete !== false; }); })) { setTimeout(kindBilder, 150); return; } setTimeout(function w() { if (bilderDa()) aufwaermen(); else setTimeout(w, 200); }, 60);
  document.querySelectorAll('[data-foto]').forEach(function (e) { var i = +e.dataset.foto; if (!BILDK[i]) BILDK[i] = foto(WD.kinder[i], WD.platz); if (!e.firstChild) e.innerHTML = BILDK[i]; });
}

// ---------------------------------------------------------------------- Bühne: die Welt bildschirmfüllend, Bedienung darüber
// Freie Fläche: Was rechts bzw. unten von Karten verdeckt ist, wird abgezogen (Bildmitte verschiebt sich)
function sichtFrei() {
  if (!WD) return; var r = WD.el.getBoundingClientRect(), f = WD.frei && document.body.contains(WD.el) ? WD.frei(r.width, r.height) : null;
  WD.fr = f || [0, 0]; if (f && (f[0] || f[1])) WD.cam.setViewOffset(r.width, r.height, f[0] / 2, f[1] / 2, r.width, r.height); else WD.cam.clearViewOffset();
}
function mitWelt(fn) {
  var run = ++GAME.run; if (WD) { fn(); return; }
  app.innerHTML = '<div class="w-laden"><div class="top w-top"><span style="flex:1"></span>' + sndBtn() + '</div><span class="ring">' + G.icon + '</span><h1>' + h(G.title) + '</h1><p id="wLad">Die Stadt wird gebaut …</p><div class="w-lauf"><i></i></div></div>';
  loadThree(function (err) {
    if (run !== GAME.run) return;
    if (err) { document.getElementById('wLad').innerHTML = 'Die 3D-Stadt braucht Internet.<br><button class="go sun" onclick="location.reload()">Nochmal versuchen</button>'; app.querySelector('.w-lauf').remove(); return; }
    try { document.fonts && document.fonts.load('40px "Patrick Hand"'); } catch (e) {}
    var go = function () { setTimeout(function () { if (run !== GAME.run) return; if (!WD) buildWorld(); fn(); }, 40); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
  });
}
function buehne(cls, html) {
  app.innerHTML = '<div class="owbox buehne ' + cls + '"></div>' + html; var b = app.querySelector('.owbox'); b.appendChild(WD.el);
  clearMarks(); UI = null; KEYH = null; OW.onArrive = OW.onBump = null; HELD.mode = 'stop'; HELD.feier = false; LABELS = 'nie'; WD.workers.forEach(function (w) { w.lb.visible = false; });
  var L = WD.platzL; owlReset(L.stop, Math.atan2(L.fz, L.fx)); OW.lock = true; OW.held = false; kinderStellen(false); HUB.an = false; WD.pins.visible = false; WD.tipp = null; WD.nah = 0; return b;
}
// Kamera vor den vier Kindern; frei = [verdeckt rechts, verdeckt unten]
function schulKamera() {
  resize(); var el = WD.el, W = el.clientWidth || 1, H = el.clientHeight || 1, f = WD.fr, asp = (W - f[0]) / H, tn = Math.tan(WD.cam.fov * Math.PI / 360), D = Math.max(10.5, 9.8 / (2 * tn * asp), 6.4 / (2 * tn * (H - f[1]) / H)), g = WD.platz, z = WD.platzZ;
  g.updateWorldMatrix(true, false); CAM.mode = 'view'; CAM.view = { pos: g.localToWorld(V3(0, 3.1, z + D)), look: g.localToWorld(V3(0, 2.75, z)) }; CAM.fest = true; WD.nah = 60;
}
var hoch = function () { return window.innerWidth < 640 || window.innerHeight > window.innerWidth; };
function verdeckt(sel) { return function (W, H) { var p = app.querySelector(sel); if (!p) return [0, 0]; var r = p.getBoundingClientRect(); return hoch() ? [0, Math.max(0, H - r.top)] : [Math.max(0, W - r.left), 0]; }; }

// ---------------------------------------------------------------------- Start: Wer bist du?
function intro() {
  mitWelt(function () {
    buehne('b-start', '<div class="top w-top"><span style="flex:1"></span>' + sndBtn() + '</div><div class="w-titel"><span>City</span> <span>Riders</span></div>' +
      '<div class="w-panel"><h2>Who are you?</h2><p>Wähle ein Kind. Es fährt mit dir durch die Stadt.</p><div class="w-wahl">' + KIND.map(function (K, i) { return '<button data-kind="' + i + '"><span class="w-foto" data-foto="' + i + '"></span><b>I’m ' + K.n + '.</b></button>'; }).join('') + '</div><button class="w-go" data-los>Start</button></div>');
    app.querySelectorAll('[data-kind]').forEach(function (b, i) { b.onclick = function () { wahl(i, true); }; });
    app.querySelector('[data-los]').onclick = function () { tone(520, .08); tone(780, .14); HELD.da = true; stopSay(); hub(); };
    WD.tipp = function (x, y) { var best = -1, bd = 90, W = WD.el.clientWidth, H = WD.el.clientHeight; WD.kinder.forEach(function (r, i) { var v = r.g.localToWorld(V3(0, 1.7, 0)).project(WD.cam), d = Math.hypot((v.x + 1) / 2 * W - x, ((1 - v.y) / 2 * H - y) * .5); if (d < bd) { bd = d; best = i; } }); if (best >= 0) wahl(best, true); };
    WD.frei = verdeckt('.w-panel'); wahl(heldNr(), false); schulKamera(); CAM.snap = true; WD.nachGroesse = schulKamera; startLoop(); kindBilder();
  });
}
function wahl(i, laut) {
  if (laut) { ST.kind = i; save(); HELD.joy = performance.now() + 1700; tone(660, .1); say('I’m ' + KIND[i].n + '!'); }
  app.querySelectorAll('[data-kind]').forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
}

// ---------------------------------------------------------------------- Auswahl: die Stadt von oben
function hubStufen() { return G.levels.concat([{ name: 'Free ride', info: 'Frei herumfahren, die Leute treffen und Wörter hören', frei: true }]); }
function hubSterne(i) { var s = KN.sterne('Stufe ' + (i + 1)), mx = +AW.max || 3; return [Math.min(s.have, mx), mx]; }
function wuerfelBild(i, an) {
  var frei = i >= G.levels.length, fertig = !frei && hubSterne(i)[0] >= hubSterne(i)[1];
  return canvasTex(256, 256, function (g) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.fillStyle = an ? HUBFARBE.an : fertig ? HUBFARBE.fertig : HUBFARBE.offen; g.fillRect(20, 20, 216, 216); g.fillStyle = an ? '#7a5410' : fertig ? '#3f6a2c' : '#2f6b9c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (frei) { g.font = '90px "Patrick Hand", Arial'; g.fillText('Free', 128, 134); } else { g.font = '190px "Patrick Hand", Arial'; g.fillText(i + 1, 128, 142); }
  });
}
function hub() {
  mitWelt(function () {
    var lv = hubStufen(), b = buehne('b-hub', '<div class="top w-top"><span style="flex:1"></span><button class="pill w-ich" data-ich><span class="w-foto" data-foto="' + heldNr() + '"></span>' + KIND[heldNr()].n + '</button>' + sndBtn() + '</div><div class="w-titel klein"><span>City</span> <span>Riders</span></div>' +
      '<div class="w-unten"><div class="w-ziel"><div class="w-ztx"><h2></h2><p></p></div><button class="w-go" data-los>Go!</button></div><div class="w-karten">' + lv.map(function (l, i) { return '<button data-w="' + i + '"><b>' + (l.frei ? '' : (i + 1) + ' · ') + h(l.name) + '</b><span class="w-st"></span></button>'; }).join('') + '</div></div>');
    var pw = document.createElement('div'); pw.className = 'w-pins'; b.appendChild(pw);
    WD.pin.forEach(function (p, i) { var e = p.el = document.createElement('button'); e.className = 'w-pin'; e.textContent = lv[i].name; e.tabIndex = -1; e.onclick = function () { hubWahl(i); }; pw.appendChild(e); p.w = 0; });
    app.querySelectorAll('[data-w]').forEach(function (c, i) { c.onclick = function () { hubWahl(i); }; c.ondblclick = hubLos; });
    app.querySelector('[data-ich]').onclick = function () { tone(520, .08); intro(); };
    app.querySelector('[data-los]').onclick = hubLos;
    WD.tipp = function (x, y) { var best = -1, bd = 1e9; WD.pin.forEach(function (p, i) { if (p.r && p.sz && Math.hypot(p.r[0] - x, p.r[1] - y) < Math.max(34, p.sz) && p.d < bd) { bd = p.d; best = i; } }); if (best >= 0) hubWahl(best); };
    KEYH = function (c) { if (!HUB.an) return; if (c === 'L' || c === 'R') hubWahl((HUB.sel + (c === 'R' ? 1 : lv.length - 1)) % lv.length); if (c === 'M' || c === 'U') { OW.held = false; hubLos(); } };
    HUB.an = true; WD.pins.visible = true; HUB.dreh = 0; WD.frei = function (W, H) { var r = app.querySelector('.w-unten'); return [0, r ? H - r.getBoundingClientRect().top - 10 : 0]; };
    hubSterneZeigen(); hubWahl(HUB.sel, true); WD.nachGroesse = hubKamera; if (!CAM.pos || CAM.pos.y > 60) CAM.snap = true; else CAM.snap = false; startLoop(); kindBilder();
  });
}
function hubSterneZeigen() { app.querySelectorAll('[data-w]').forEach(function (c, i) { var s = i < G.levels.length ? hubSterne(i) : null; c.querySelector('.w-st').innerHTML = s ? stars(s[0], s[1]) : 'ohne Sterne'; }); }
function hubWahl(i, still) {
  var l = hubStufen()[i]; HUB.sel = i; if (!still) tone(520, .08);
  app.querySelectorAll('[data-w]').forEach(function (c, k) { c.classList.toggle('on', k === i); c.setAttribute('aria-pressed', k === i); });
  var c = app.querySelectorAll('[data-w]')[i], K = c.parentNode; K.scrollTo({ left: c.offsetLeft - (K.clientWidth - c.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
  app.querySelector('.w-ztx h2').textContent = l.name; app.querySelector('.w-ztx p').textContent = l.info;
  WD.pin.forEach(function (p, k) { var an = k === i; if (p.an === an && !still) return; p.an = an; var t = wuerfelBild(k, an); p.m.material.forEach(function (m) { if (m.map) m.map.dispose(); m.map = t; m.needsUpdate = true; }); p.el.classList.toggle('on', an); });
  hubKamera();
}
function hubKamera() {
  resize(); var W = WD.el.clientWidth || 1, H = WD.el.clientHeight || 1, f = WD.fr, asp = W / Math.max(200, H - f[1]), p = WD.pin[HUB.sel].p, k = .16, x = 148 + (p.x - 148) * k, z = 118 + (p.z - 118) * k, D = Math.min(600, 365 / Math.min(1.55, asp) * Math.min(1.3, Math.pow(H / Math.max(200, H - f[1]), .6))), a = (p.x - 158) / 158 * -.3, e = .82;
  CAM.mode = 'view'; CAM.fest = false; CAM.view = { look: V3(x, 0, z), pos: V3(x + Math.sin(a) * Math.cos(e) * D, Math.sin(e) * D, z + Math.cos(a) * Math.cos(e) * D) };
}
function hubLos() { if (!HUB.an) return; tone(520, .08); tone(780, .14); var i = HUB.sel; if (i >= G.levels.length) freeWalk(); else start(i); }
function hubStep(dt, t) {
  if (!HUB.an) return; var W = WD.el.clientWidth, H = WD.el.clientHeight, cp = WD.cam.position;
  WD.pin.forEach(function (p, i) {
    p.m.rotation.y = t * .8 + i; p.m.position.y = p.y + Math.sin(t * 2 + i) * .7; var s = p.an ? 1.25 : 1; p.m.scale.setScalar(p.m.scale.x + (s - p.m.scale.x) * Math.min(1, dt * 6));
    p.d = p.v.copy(p.m.position).distanceTo(cp); p.v.project(WD.cam); p.r = [(p.v.x + 1) / 2 * W, (1 - p.v.y) / 2 * H]; p.sz = 9 / p.d * H / (2 * Math.tan(WD.cam.fov * Math.PI / 360)) * .8;
    if (!p.w) p.w = p.el.offsetWidth; p.el.style.transform = 'translate(' + Math.round(p.r[0] - p.w / 2) + 'px,' + Math.round(p.r[1] - p.sz * (p.an ? 1.15 : .95) - 30) + 'px)';
  });
}

// ---------------------------------------------------------------------- Haken für den Rahmen
G.menu = function () { if (HELD.da) hub(); else intro(); };
G.stand = function () { if (HUB.an) hubSterneZeigen(); }; // neue Sterne vom Portal: nur die Anzeige nachführen
// Schluss-Seite: die Kinder jubeln vor der Schule
G.nachEnde = function (i, q) {
  if (!WD) return; var html = Array.prototype.slice.call(app.children); buehne('b-ende', ''); html.forEach(function (e) { app.appendChild(e); });
  HELD.feier = q >= .5; app.querySelector('.stage').classList.add('w-ende'); WD.frei = verdeckt('.end'); schulKamera(); CAM.snap = true; WD.nachGroesse = schulKamera; startLoop();
};
