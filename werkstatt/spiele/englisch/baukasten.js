// ====================================================================== 3D-Baukasten für Owl Town
// Formen, Oberflächen (Putz, Ziegel, Mauersteine, Bretter, Blätter entstehen im Shader), Pflanzen, Fahrzeuge und Menschen.
// Übernommen und angepasst aus «Emergency heroes», dem eigenen 3D-Spiel der Lehrerin. Menschen: MakeHuman (CC0), siehe figuren.py.
// p = Gruppe, c = Farbe als Zahl, f = Oberfläche (plain, soft, paint, glass, metal, roof, brick, plank, leaf, pine, grass)

var T = null; // = THREE, sobald geladen
var V3 = function (x, y, z) { return new T.Vector3(x, y, z); }, lin = function (c) { return new T.Color(c); };
var NOISE = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function patch(m) {
  m.onBeforeCompile = function (s) {
    s.vertexShader = 'varying vec3 vOP;varying vec2 vU;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvOP=position;vU=uv;');
    s.fragmentShader = 'varying vec3 vOP;varying vec2 vU;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
#ifdef AMP
{float fw=length(fwidth(vOP));float n=vn(vOP*.9)*.45+vn(vOP*4.)*.35*smoothstep(.5,.1,fw)+vn(vOP*15.)*.3*smoothstep(.12,.02,fw);diffuseColor.rgb*=1.+AMP*(n-.45)*2.;}
#endif
#ifdef PAT
#if PAT==1
vec2 q=vU*vec2(1.5,1.7);q.x+=.5*mod(floor(q.y),2.);
#elif PAT==2
vec2 q=vU*vec2(1.,2.);q.x+=.5*mod(floor(q.y),2.);
#else
vec2 q=vU*vec2(3.2,.4);q.y+=h31(vec3(floor(q.x),3.,1.));
#endif
vec2 f=fract(q);float k=smoothstep(.45,.12,max(fwidth(q.x),fwidth(q.y))),r=h31(vec3(floor(q),2.)),t;
#if PAT==1
t=(.7+.42*sin(3.1416*f.x))*(.62+.5*smoothstep(0.,.35,f.y))*(.84+.3*r);
#elif PAT==2
t=mix(.66,.9+.2*r,smoothstep(0.,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(0.,.09,f.y)*smoothstep(1.,.91,f.y));
#else
t=mix(.5,.86+.28*r,smoothstep(0.,.09,f.x)*smoothstep(1.,.91,f.x));
#endif
diffuseColor.rgb*=mix(.94,t,k);
#endif`).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef CARD\nnormal=normalize(vNormal);\n#endif');
  };
  return m;
}
var rough = { plain: .86, soft: .8, paint: .26, glass: .06, metal: .34, roof: .78, brick: .9, plank: .8, leaf: .85, pine: .9, grass: .95 }, amp = { plain: .16, soft: .05, roof: .12, brick: .14, plank: .2, leaf: .24, pine: .3, grass: .3, metal: .06 }, pat = { roof: 1, brick: 2, plank: 3 };
function cardTex(kind) {
  var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'), s = 11, r = function () { return (s = (s * 16807) % 2147483647) / 2147483647; }, i, a, l;
  if (kind === 'leaf') for (i = 0; i < 95; i++) { a = r() * 6.283; var d = Math.sqrt(r()) * 96; l = 150 + r() * 105 | 0; x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(r() * 6.283); x.fillStyle = 'rgb(' + l + ',' + l + ',' + (l * .86 | 0) + ')'; x.beginPath(); x.ellipse(0, 0, 19, 9, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(60,70,40,.35)'; x.beginPath(); x.moveTo(-17, 0); x.lineTo(17, 0); x.stroke(); x.restore(); }
  if (kind === 'pine') { x.lineCap = 'round'; for (i = 0; i < 34; i++) { var y = 14 + i * 7, w = 16 + i * 2.9; [-1, 1].forEach(function (k) { for (var j = 0; j < 4; j++) { l = 130 + r() * 120 | 0; x.strokeStyle = 'rgb(' + l + ',' + l + ',' + l + ')'; x.lineWidth = 4.5; x.beginPath(); x.moveTo(128 + k * j * w * .22, y); x.lineTo(128 + k * (j * w * .22 + w * .36), y + 15 + r() * 9); x.stroke(); } }); } x.strokeStyle = '#8a7a66'; x.lineWidth = 6; x.beginPath(); x.moveTo(128, 6); x.lineTo(128, 250); x.stroke(); }
  if (kind === 'grass') for (i = 0; i < 70; i++) { a = 20 + r() * 216; var h = 90 + r() * 150; l = 140 + r() * 115 | 0; x.fillStyle = 'rgb(' + l + ',' + l + ',' + (l * .8 | 0) + ')'; x.beginPath(); x.moveTo(a - 5, 256); x.quadraticCurveTo(a, 256 - h * .6, a + (r() - .5) * 70, 256 - h); x.quadraticCurveTo(a + 5, 256 - h * .5, a + 5, 256); x.fill(); }
  var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
var ctex = {}, ct = function (k) { return ctex[k] = ctex[k] || cardTex(k); };
function make(c, f, vc) {
  var m = new T.MeshStandardMaterial({ color: lin(c), roughness: rough[f], metalness: { glass: .85, metal: .85, paint: .08 }[f] || 0, vertexColors: !!vc });
  m.defines = Object.assign({}, m.defines); if (amp[f]) m.defines.AMP = amp[f].toFixed(3); if (pat[f]) m.defines.PAT = pat[f];
  if ('leaf pine grass'.includes(f)) { m.map = ct(f); m.alphaTest = .42; m.side = T.DoubleSide; m.defines.CARD = 1; m.envMapIntensity = .7; }
  m.userData.f = f; return patch(m);
}
var mc = {}, mat = function (c, f) { f = f || 'plain'; return mc[f + c] = mc[f + c] || make(c, f); }, VC = {}, vmat = function (f) { return VC[f] = VC[f] || make(0xffffff, f, true); };
var gc = {}, geo = function (k, f) { return gc[k] = gc[k] || f(); };
function add(p, g, m, x, y, z, f) { var o = new T.Mesh(g, typeof m === 'number' ? mat(m, f) : m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
function rbg(w, h, d, r) {
  return geo('r' + [w, h, d, r], function () {
    r = Math.min(r, w / 2.1, h / 2.1, d / 2.1); var k = r * .7, q = new T.Shape(), X = w / 2 - r, Y = h / 2 - r; q.moveTo(-X - r + k, -Y); q.lineTo(-X - r + k, Y); q.quadraticCurveTo(-X - r + k, Y + r - k, -X, Y + r - k); q.lineTo(X, Y + r - k); q.quadraticCurveTo(X + r - k, Y + r - k, X + r - k, Y); q.lineTo(X + r - k, -Y); q.quadraticCurveTo(X + r - k, -Y - r + k, X, -Y - r + k); q.lineTo(-X, -Y - r + k); q.quadraticCurveTo(-X - r + k, -Y - r + k, -X - r + k, -Y);
    var g = new T.ExtrudeGeometry(q, { depth: d - 2 * k, bevelThickness: k, bevelSize: k, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -(d - 2 * k) / 2); return g;
  });
}
var rb = function (p, w, h, d, c, x, y, z, r, f) { return add(p, rbg(w, h, d, r == null ? .2 : r), c, x, y, z, f); };
var bx = function (p, w, h, d, c, x, y, z, f) { return add(p, geo('b' + [w, h, d], function () { return new T.BoxGeometry(w, h, d); }), c, x, y, z, f); };
var cy = function (p, a, b, h, c, x, y, z, n, f) { n = n || 14; return add(p, geo('c' + [a, b, h, n], function () { return new T.CylinderGeometry(a, b, h, n); }), c, x, y, z, f); };
var klein = function (r) { var g = new T.OctahedronGeometry(r * 1.15), q = g.attributes.position, m = g.attributes.normal; for (var i = 0; i < q.count; i++) m.setXYZ(i, q.getX(i) / r / 1.15, q.getY(i) / r / 1.15, q.getZ(i) / r / 1.15); return g; };
var sp = function (p, r, c, x, y, z, n, f) { n = n || 14; if (n < 7 && r < .2) return add(p, geo('kl' + r, function () { return klein(r); }), c, x, y, z, f); return add(p, geo('s' + [r, n], function () { return new T.SphereGeometry(r, n, Math.max(5, n * .7 | 0)); }), c, x, y, z, f); };
var to = function (p, r, t, c, x, y, z, arc, f, n) { arc = arc || Math.PI * 2; return add(p, geo('t' + [r, t, arc, n], function () { return new T.TorusGeometry(r, t, 6, n || 20, arc); }), c, x, y, z, f); };
var lathe = function (p, k, pts, c, x, y, z, f, n) { return add(p, geo('l' + k, function () { return new T.LatheGeometry(pts.map(function (q) { return new T.Vector2(q[0], q[1]); }), n || 14); }), c, x, y, z, f || 'soft'); };
var grp = function (p, x, y, z, ry) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); g.rotation.y = ry || 0; if (p) p.add(g); return g; };
var pris = function (p, k, pts, d, c, x, y, z, f) { return add(p, geo('p' + k + d, function () { var q = new T.Shape(); pts.forEach(function (a, i) { if (i) q.lineTo(a[0], a[1]); else q.moveTo(a[0], a[1]); }); var g = new T.ExtrudeGeometry(q, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }), c, x, y, z, f); };

// Alles Unbewegliche einer Gruppe je Oberfläche zu einem Netz verschmelzen (wenige Zeichenaufrufe, damit Tablets flüssig bleiben)
function bake(g) {
  g.updateMatrixWorld(true); var inv = new T.Matrix4().copy(g.matrixWorld).invert(), F = {}, del = [], M4 = new T.Matrix4(), N3 = new T.Matrix3(), v = V3(0, 0, 0);
  g.traverse(function (o) {
    if (!o.isMesh || !o.material.userData || !o.material.userData.f || o.isInstancedMesh) return; var n = o; while (n && n !== g) { if (n.userData.dyn) return; n = n.parent; }
    var f = o.material.userData.f; (F[f] = F[f] || { n: 0, l: [] }).l.push(o); F[f].n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count); del.push(o);
  });
  Object.keys(F).forEach(function (f) {
    var B = F[f], P = new Float32Array(B.n * 3), N = new Int8Array(B.n * 4), C = new Uint16Array(B.n * 4), U = new Float32Array(B.n * 2), w = 0;
    B.l.forEach(function (o) {
      var ge = o.geometry, ix = ge.index, a = ge.attributes.position, b = ge.attributes.normal, u = ge.attributes.uv, k = ge.attributes.color, n = ix ? ix.count : a.count, c = o.material.color;
      M4.multiplyMatrices(inv, o.matrixWorld); N3.getNormalMatrix(M4); var flip = M4.determinant() < 0;
      for (var q = 0; q < n; q++) {
        var qq = flip ? q - q % 3 + 2 - q % 3 : q, i = ix ? ix.getX(qq) : qq, X = a.getX(i), Y = a.getY(i), Z = a.getZ(i), nx = b.getX(i), ny = b.getY(i), nz = b.getZ(i), s = k ? k.getX(i) : 1;
        v.set(X, Y, Z).applyMatrix4(M4); P[w * 3] = v.x; P[w * 3 + 1] = v.y; P[w * 3 + 2] = v.z; v.set(nx, ny, nz).applyMatrix3(N3).normalize(); N[w * 4] = v.x * 127; N[w * 4 + 1] = v.y * 127; N[w * 4 + 2] = v.z * 127;
        C[w * 4] = Math.min(1, c.r * s) * 65535; C[w * 4 + 1] = Math.min(1, c.g * s) * 65535; C[w * 4 + 2] = Math.min(1, c.b * s) * 65535; C[w * 4 + 3] = 65535;
        if (k) { U[w * 2] = u.getX(i); U[w * 2 + 1] = u.getY(i); } else if (Math.abs(nz) > .7) { U[w * 2] = X; U[w * 2 + 1] = Y; } else if (f === 'roof' && Math.abs(ny) > .1) { U[w * 2] = Z; U[w * 2 + 1] = Y / Math.max(.2, Math.abs(nx)); } else if (Math.abs(ny) > .7) { U[w * 2] = X; U[w * 2 + 1] = Z; } else { U[w * 2] = Z; U[w * 2 + 1] = Y; }
        w++;
      }
    });
    var q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(P, 3)); q.setAttribute('normal', new T.BufferAttribute(N, 4, true)); q.setAttribute('color', new T.BufferAttribute(C, 4, true)); q.setAttribute('uv', new T.BufferAttribute(U, 2));
    var m = new T.Mesh(q, vmat(f)); m.castShadow = f !== 'grass' && f !== 'scheibe'; m.receiveShadow = true; if (ctex[f]) m.customDepthMaterial = depthCard(f); g.add(m);
  });
  del.forEach(function (o) { o.parent.remove(o); }); return g;
}
var DC = {}; function depthCard(f) { return DC[f] = DC[f] || new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: ct(f), alphaTest: .42, side: T.DoubleSide }); }

// ---------------------------------------------------------------------- Beschriftungen
var FONT = '"Patrick Hand","Comic Sans MS",cursive';
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function canvasTex(w, h, draw) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); var t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
// Schild: Kasten mit Schrift. o = {bg, fg, bd, y …}
function schild(p, text, w, h, x, y, z, o) {
  o = o || {}; var bg = o.bg || '#ffffff', fg = o.fg || '#1f2421';
  rb(p, w + .16, h + .16, .16, o.rand == null ? 0x2b2f33 : o.rand, x, y, z, .05, 'paint');
  var t = canvasTex(Math.min(1024, Math.round(160 * w / h)), 160, function (g, W, H) {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); if (o.streifen) { g.fillStyle = o.streifen; g.fillRect(0, H - 16, W, 10); g.fillRect(0, 6, W, 10); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; var s = o.size || 118; g.font = s + 'px ' + (o.font || FONT); var m = g.measureText(text).width; if (m > W - 44) { s = Math.floor(s * (W - 44) / m); g.font = s + 'px ' + (o.font || FONT); }
    g.fillText(text, W / 2, H / 2 + s * .06);
  });
  var m = new T.Mesh(geo('pl' + [w, h], function () { return new T.PlaneGeometry(w, h); }), new T.MeshStandardMaterial({ map: t, roughness: .6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .28 })); m.position.set(x, y, z + .1); m.receiveShadow = true; m.userData.bild = 1; p.add(m); return m;
}

// ---------------------------------------------------------------------- Pflanzen (aus vielen Blattkarten)
var seed = 5; function rs() { return (seed = (seed * 16807) % 2147483647) / 2147483647; }
function cards(list) {
  var P = [], N = [], U = [], C = [], e = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
  list.forEach(function (q) { var c = q.c, u = q.u, v = q.v, n = q.n, s = q.s == null ? 1 : q.s; e.forEach(function (k) { var a = k[0], b = k[1]; P.push(c.x + u.x * a + v.x * b, c.y + u.y * a + v.y * b, c.z + u.z * a + v.z * b); N.push(n.x, n.y, n.z); U.push((a + 1) / 2, (b + 1) / 2); C.push(s, s, s); }); });
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
var crown = function (k) {
  return geo('crown' + k, function () {
    seed = 40 + k * 9; var L = [], bl = [[0, 0, 0, 1.35]], i; for (i = 0; i < 5; i++) { var a = i * 1.2566 + rs(); bl.push([Math.cos(a) * .95, -.35 + rs() * .6, Math.sin(a) * .95, .85 + rs() * .25]); } bl.push([.1, .9, 0, .95]);
    bl.forEach(function (b) { for (var i = 0; i < 11; i++) { var n = V3(rs() - .5, rs() - .42, rs() - .5).normalize(), c = V3(b[0], b[1], b[2]).addScaledVector(n, b[3] * .78), t = V3(rs() - .5, rs() - .5, rs() - .5).normalize(), d = n.clone().addScaledVector(t, .7).normalize(), u = V3(0, 1, 0).cross(d).normalize(), v = d.clone().cross(u), w = .66 + rs() * .22, nn = c.clone().add(V3(0, .35, 0)).normalize(); L.push({ c: c, u: u.multiplyScalar(w), v: v.multiplyScalar(w), n: nn, s: .55 + .5 * Math.min(1, Math.max(0, (c.y + 1.2) / 2.6)) * (.8 + rs() * .35) }); } });
    return cards(L);
  });
};
var firG = function () { return geo('fir', function () { seed = 77; var L = []; for (var k = 0; k < 8; k++) { var y = .95 + k * .58, r = 1.75 * (1 - k / 8.6), n = 8 - (k >> 1); for (var i = 0; i < n; i++) { var a = i / n * 6.283 + k * .7 + rs() * .2, d = V3(Math.cos(a), 0, Math.sin(a)), v = V3(-d.x * r * .55, .2 * r + .12, -d.z * r * .55), c = V3(d.x * r * .5, y, d.z * r * .5), u = V3(-d.z, 0, d.x).multiplyScalar(.28 + r * .38); L.push({ c: c, u: u, v: v, n: V3(d.x, .75, d.z).normalize(), s: .6 + k * .05 + rs() * .2 }); } } return cards(L); }); };
var tuftG = function () { return geo('tuft', function () { return cards([0, 1.05, 2.1].map(function (a) { return { c: V3(0, .24, 0), u: V3(Math.cos(a) * .42, 0, Math.sin(a) * .42), v: V3(0, .27, 0), n: V3(0, 1, 0), s: 1 }; })); }); };
var tuft = function (p, x, z, s, c) { var m = add(p, tuftG(), c || 0x7ea04a, x, 0, z, 'grass'); m.scale.setScalar(s || 1); m.rotation.y = x * 5; return m; };
var bush = function (p, x, z, s, c, y) { s = s || .5; var m = add(p, crown(1), c || 0x5f8a38, x, (y || 0) + .95 * s, z, 'leaf'); m.scale.setScalar(s); m.rotation.y = x * 3 + z; sp(p, .95 * s, 0x2f441d, x, (y || 0) + .8 * s, z, 8); return m; };
var BLU = [0xd3121b, 0xf2c230, 0xffffff, 0xd0568a, 0x8a4ab8];
var flower = function (p, x, z, c, y) { y = y || 0; cy(p, .02, .02, .5, 0x4d7a2c, x, y + .25, z, 4); sp(p, .13, c, x, y + .52, z, 6); sp(p, .06, 0xffd21f, x, y + .6, z, 5); };
var beet = function (p, x, z, w, d, n) { rb(p, w, .22, d, 0x6b4a30, x, .1, z, .08); for (var i = 0; i < n; i++) flower(p, x + (rs() - .5) * (w - .4), z + (rs() - .5) * (d - .3), BLU[(rs() * 5) | 0], .18); };
var kuebel = function (p, x, z, s, c) { s = s || 1; cy(p, .5 * s, .38 * s, .7 * s, c || 0x8d8a84, x, .35 * s, z, 12); bush(p, x, z, .5 * s, 0x5f8a38, .55 * s); };
var hecke = function (p, x, z, w, d, h) { bx(p, w * .94, h * .9, d * .7, 0x2f441d, x, h * .45, z); var n = Math.max(2, Math.round(w / 1.15)); for (var i = 0; i < n; i++) { var m = add(p, crown(i % 3), 0x55803a, x - w / 2 + (i + .5) * w / n, h * .6, z, 'leaf'); m.scale.set(w / n * .5, h * .33, d * .5); m.rotation.y = i * 2; } };

// ---------------------------------------------------------------------- Kleine Dinge in der Stadt
var bench = function (p, x, z, ry) { var g = grp(p, x, 0, z, ry || 0), i; for (i = 0; i < 3; i++) { bx(g, 3, .08, .24, 0x9a6a3a, 0, .95, -.3 + i * .29, 'plank'); bx(g, 3, .2, .07, 0x9a6a3a, 0, 1.3 + i * .27, -.48 - i * .05, 'plank'); } [-1.3, 1.3].forEach(function (k) { bx(g, .08, .95, .7, 0x2f3a40, k, .47, 0, 'metal'); bx(g, .08, 1.15, .08, 0x2f3a40, k, 1.45, -.48, 'metal'); }); return g; };
var zaun = function (p, x1, z1, x2, z2, c) { var l = Math.hypot(x2 - x1, z2 - z1), g = grp(p, x1, 0, z1, -Math.atan2(z2 - z1, x2 - x1)); for (var i = 0; i <= l / .55; i++) bx(g, .22, 1.2, .07, c || 0xf3f0e8, i * .55, .65, 0); [.42, .95].forEach(function (y) { bx(g, l, .1, .05, c || 0xe4e0d6, l / 2, y, -.06); }); };
var bin = function (p, x, z) { cy(p, .34, .3, .95, 0x3c4a44, x, .55, z, 12, 'metal'); cy(p, .37, .37, .1, 0x222a28, x, 1.05, z, 12, 'metal'); };
var tisch = function (p, x, z, c) { cy(p, .75, .75, .07, 0xf1ece0, x, 1.35, z, 16, 'soft'); cy(p, .05, .05, 1.35, 0x39434a, x, .67, z, 8, 'metal'); cy(p, .4, .4, .05, 0x39434a, x, .04, z, 12, 'metal'); cy(p, .04, .04, 4.3, 0xd8d2c4, x, 2.15, z, 6); lathe(p, 'schirm', [[0, .75], [.9, .45], [1.75, .02], [1.72, -.12]], c, x, 3.6, z, 'soft', 10); [0, 2.1, 4.2].forEach(function (a) { var g = grp(p, x + Math.sin(a) * 1.25, 0, z + Math.cos(a) * 1.25, a); rb(g, .62, .08, .6, 0x8a5a34, 0, .82, 0, .03, 'plank'); rb(g, .6, .7, .07, 0x8a5a34, 0, 1.35, .28, .03, 'plank'); [[-.25, -.22], [.25, -.22], [-.25, .25], [.25, .25]].forEach(function (q) { bx(g, .05, .82, .05, 0x39434a, q[0], .41, q[1], 'metal'); }); }); };
var pylon = function (p, x, z) { bx(p, .7, .06, .7, 0x1d1f22, x, .04, z); cy(p, .06, .27, .95, 0xf0641c, x, .52, z, 10, 'soft'); cy(p, .155, .195, .2, 0xf4f4f4, x, .55, z, 10, 'soft'); };
function velo(p, x, z, c, ry) {
  var g = grp(p, x, 0, z, ry || 0), b = grp(g); [-.75, .75].forEach(function (k) { to(b, .5, .045, 0x1b1d20, k, .55, 0); for (var i = 0; i < 4; i++) cy(b, .008, .008, .9, 0xc8d0d5, k, .55, 0, 4, 'metal').rotation.z = i * .785; });
  var bar = function (x1, y1, x2, y2, r) { var l = Math.hypot(x2 - x1, y2 - y1), m = cy(b, r || .04, r || .04, +l.toFixed(3), c, (x1 + x2) / 2, (y1 + y2) / 2, 0, 8, 'paint'); m.rotation.z = Math.atan2(y2 - y1, x2 - x1) - 1.5708; };
  bar(-.75, .55, -.28, 1.2, .028); bar(-.3, 1.18, .5, 1.25); bar(-.75, .55, 0, .5, .028); bar(0, .5, .5, 1.2); bar(0, .5, -.34, 1.4); bar(.75, .55, .47, 1.5); rb(b, .46, .09, .2, 0x1b1d20, -.36, 1.43, 0, .04); bx(b, .05, .05, .7, 0x30363b, .46, 1.52, 0); g.scale.setScalar(1.15); return g;
}

// Fahrrad des gewählten Kindes (schaut nach +z), Räder und Tretkurbel drehen sich
function fahrrad(p, c, c2, gr) { // gr = Grösse, passend zur Beinlänge des Kindes
  var g = grp(p), q = grp(g, 0, 0, 0, -1.5708), R = [-.75, .75].map(function (z) {
    var r = grp(g, 0, .55, z), b = grp(r, 0, 0, 0, 1.5708); to(b, .5, .05, 0x1b1d20, 0, 0, 0); to(b, .45, .022, 0xc8d0d5, 0, 0, 0, 6.283, 'metal'); for (var i = 0; i < 6; i++) cy(b, .008, .008, .9, 0xc8d0d5, 0, 0, 0, 4, 'metal').rotation.z = i * .5236; cy(b, .05, .05, .16, 0xaaaaaa, 0, 0, 0, 10, 'metal').rotation.x = 1.5708; bx(b, .1, .05, .03, 0xf2a020, .3, 0, 0, 'soft'); bake(r); return r;
  });
  var bar = function (x1, y1, x2, y2, r, z, f) { var l = Math.hypot(x2 - x1, y2 - y1), m = cy(q, r || .042, r || .042, +l.toFixed(3), f || c, (x1 + x2) / 2, (y1 + y2) / 2, z || 0, 10, 'paint'); m.rotation.z = Math.atan2(y2 - y1, x2 - x1) - 1.5708; };
  [-.09, .09].forEach(function (z) { bar(-.75, .55, -.28, 1.2, .024, z); bar(-.75, .55, 0, .5, .026, z); bar(.75, .55, .57, 1.17, .028, z); });
  bar(-.3, 1.14, .54, 1.2); bar(0, .5, .53, 1.12); bar(0, .5, -.34, 1.4); bar(.6, 1.08, .43, 1.7); rb(q, .5, .1, .22, 0x1b1d20, -.36, 1.43, 0, .05); bx(q, .05, .05, .64, 0x9aa3a8, .43, 1.72, 0, 'metal'); [-1, 1].forEach(function (s) { bx(q, .24, .045, .045, 0x9aa3a8, .33, 1.73, s * .335, 'metal').rotation.y = s * -.2; cy(q, .045, .045, .19, 0x1b1d20, .2, 1.735, s * .36, 10, 'soft').rotation.z = 1.5708; });
  [-.75, .75].forEach(function (x) { to(q, .59, .03, c2, x, .55, 0, x < 0 ? 2.5 : 1.9, 'paint').rotation.z = x < 0 ? .75 : .45; });
  sp(q, .055, 0xd8dee2, .43, 1.78, .2, 10, 'metal'); cy(q, .08, .06, .12, 0x30363b, .66, 1.36, 0, 12, 'metal').rotation.z = 1.5708; cy(q, .07, .07, .02, 0xfff3c0, .73, 1.36, 0, 12, 'soft').rotation.z = 1.5708; rb(q, .05, .09, .09, 0xe02020, -.42, 1.26, 0, .02, 'glass'); bx(q, .5, .03, .22, 0x30363b, -.72, 1.2, 0, 'metal');
  bake(q); var k = grp(g, 0, .5, 0); cy(k, .15, .15, .02, 0x555b60, .1, 0, 0, 18, 'metal').rotation.z = 1.5708; [-1, 1].forEach(function (s) { bx(k, .035, .2, .045, 0x9aa3a8, s * .15, s < 0 ? .085 : -.085, 0, 'metal'); }); bake(k);
  var pd = [-1, 1].map(function (s) { var m = grp(g); rb(m, .17, .035, .13, 0x23272b, 0, 0, 0, .012); bake(m); m.userData.s = s; return m; });
  g.userData.dyn = true; g.scale.setScalar(1.15 * gr); return { g: g, gr: gr, R: R, k: k, pd: pd };
}
function radStep(v, tritt, weg) { v.R.forEach(function (r) { r.rotation.x = weg / .63 / v.gr; }); v.k.rotation.x = tritt; v.pd.forEach(function (m, i) { var u = tritt + i * Math.PI; m.position.set(m.userData.s * .25, .5 + Math.cos(u) * .17, Math.sin(u) * .17); }); }
function velohelm(r, c, c2) {
  var q = grp(r.hat); q.scale.set(1.12, 1.02, 1.22); add(q, geo('velohelm', function () { return new T.SphereGeometry(.46, 24, 12, 0, 6.283, 0, 1.45); }), c, 0, .1, -.03, 'paint'); cy(q, .46, .465, .05, c2, 0, .15, -.03, 26, 'soft');
  [-.2, 0, .2].forEach(function (x) { var m = to(q, Math.sqrt(.2116 - x * x) + .004, .035, c2, x, .1, -.03, 2.3, 'soft', 20); m.rotation.set(0, -1.5708, 0); m.rotation.order = 'YXZ'; m.rotation.z = .42; }); bakeOhne(q); return q;
}

// ---------------------------------------------------------------------- Fahrzeuge (schauen nach −z)
function wheel(g, x, z, r) { r = r || .5; var k = grp(g, x, r, z); cy(k, r, r, .34, 0x1b1d20, 0, 0, 0, 20).rotation.z = 1.5708; cy(k, r * .62, r * .62, .36, 0xd5dde2, 0, 0, 0, 14, 'metal').rotation.z = 1.5708; for (var i = 0; i < 5; i++) { var a = i * 1.2566; cy(k, .05, .05, .38, 0x30363b, 0, Math.sin(a) * r * .38, Math.cos(a) * r * .38, 6).rotation.z = 1.5708; } return k; }
function lightbar(g, x, y, z, w) { rb(g, w + .7, .12, .5, 0x30363b, x, y - .16, z, .05); [-1, 1].forEach(function (k) { rb(g, .55, .3, .42, 0x1b52ff, x + k * w / 2, y, z, .1, 'glass'); }); }
// art: auto, taxi, polizei, ambulanz, feuerwehr, post, bus
function wagen(art, col) {
  var g = grp(null), G2 = 0x7d99a8, P = 'paint', W0 = 0xf4f6f7, RD = 0xd3121b, L = 2.1, wz = 1.45, front = -2.2, back = 2.2, z;
  if (art === 'ambulanz' || art === 'post') {
    var am = art === 'ambulanz', K = am ? W0 : 0xf7c51c; front = -2.32; back = 2.42; rb(g, 2.2, 2.15, 3.15, K, 0, 1.78, .82, .2, P); rb(g, 2.1, .95, 1.6, K, 0, 1.1, -1.45, .24, P); rb(g, 1.96, 1.05, .95, G2, 0, 1.98, -.98, .2, 'glass').rotation.x = .3; rb(g, 2.0, .12, 1, K, 0, 2.62, -.55, .05, P).rotation.x = .12;
    if (am) { rb(g, 2.23, .32, 3.05, RD, 0, 1.4, .85, .05, P); rb(g, 2.13, .26, 1.45, RD, 0, 1.2, -1.42, .05, P); rb(g, 2.24, .12, 3.05, 0xffd21f, 0, 1.14, .85, .03, P); lightbar(g, 0, 3.05, -.4, 1.1); lightbar(g, 0, 3.02, 2.05, 1.3); } else rb(g, 2.23, .14, 3.05, 0x22262a, 0, 1.0, .85, .03, P);
    [-1, 1].forEach(function (k) { if (am) { bx(g, .05, .8, .25, RD, k * 1.105, 2.25, .4, P); bx(g, .05, .25, .8, RD, k * 1.105, 2.25, .4, P); rb(g, .05, .6, 1, G2, k * 1.1, 2.3, 1.6, .02, 'glass'); } else { bx(g, .05, .5, .9, 0xffffff, k * 1.105, 2.2, .7, P); bx(g, .06, .3, .3, RD, k * 1.11, 2.2, .7, P); } rb(g, .05, .5, .7, G2, k * 1.04, 1.72, -1.02, .02, 'glass'); rb(g, .75, .6, .05, G2, k * .5, 2.35, 2.41, .02, 'glass'); }); bx(g, .04, 1.9, .04, 0x9fb0ba, 0, 1.75, 2.41);
  } else if (art === 'feuerwehr') {
    L = 2.4; wz = 1.7; front = -2.86; back = 2.8; rb(g, 2.36, 1.55, 3.9, RD, 0, 1.6, .8, .12, P); rb(g, 2.36, 2.1, 1.65, RD, 0, 1.85, -2, .2, P); rb(g, 2.4, .8, .95, G2, 0, 2.22, -2.05, .06, 'glass'); rb(g, 2.02, .95, .16, G2, 0, 2.2, -2.78, .08, 'glass'); rb(g, 2.4, .2, 5.3, 0xffd21f, 0, 1.02, -.2, .04, P); rb(g, 2.38, .1, 5.3, W0, 0, 1.24, -.2, .03, P);
    [-1, 1].forEach(function (k) { [-.3, .75, 1.8].forEach(function (z) { rb(g, .06, .85, .95, 0xc3ccd2, k * 1.18, 1.85, z, .03, 'metal'); for (var i = 0; i < 5; i++) bx(g, .03, .03, .9, 0x7f8a92, k * 1.215, 1.55 + i * .15, z); }); bx(g, .1, .14, 5, 0xd9e2e8, k * .42, 2.72, .5, 'metal'); bx(g, .07, .07, 5, 0xd9e2e8, k * .42, 2.92, .5, 'metal'); }); for (var i = 0; i < 13; i++) bx(g, .84, .07, .07, 0xd9e2e8, 0, 2.72, -1.8 + i * .39, 'metal'); lightbar(g, 0, 3.08, -2.2, 1.3);
  } else if (art === 'bus') {
    L = 2.5; wz = 2.9; front = -4.6; back = 4.6; rb(g, 2.5, 2.7, 9.2, col || 0xf7c51c, 0, 1.95, 0, .22, P); rb(g, 2.54, 1.0, 8.4, G2, 0, 2.35, .1, .05, 'glass'); rb(g, 2.1, 1.3, .12, G2, 0, 2.2, -4.6, .06, 'glass'); rb(g, 2.52, .22, 9.0, 0xd3121b, 0, 1.45, 0, .04, P); [-3, -1, 1, 3].forEach(function (z) { bx(g, 2.56, 1.02, .1, 0x30363b, 0, 2.35, z); }); rb(g, 1.6, .35, .1, 0x14171a, 0, 3.05, -4.62, .03); rb(g, 2.0, .2, 7, 0xe8e8e8, 0, 3.4, .4, .08, P);
  } else {
    var po = art === 'polizei', C = po ? W0 : col || W0; rb(g, 2.02, .72, 4.4, C, 0, .86, 0, .28, P); rb(g, 1.74, .86, 2.35, G2, 0, 1.52, .3, .36, 'glass'); rb(g, 1.6, .14, 1.55, C, 0, 1.95, .32, .07, P); [-1, 1].forEach(function (k) { [[-.66, -.62], [.42, 0], [1.36, .6]].forEach(function (q) { rb(g, .07, .9, .09, C, k * .82, 1.55, q[0], .03, P).rotation.x = q[1]; }); }); rb(g, 1.8, .06, 1.25, C, 0, 1.21, -1.4, .03, P);
    if (po) { rb(g, 2.05, .26, 3.6, 0x1f6fc4, 0, .95, 0, .04, P); rb(g, 2.05, .1, 3.6, 0xff7a1a, 0, .75, 0, .03, P); lightbar(g, 0, 2.18, .2, .85); }
    if (art === 'taxi') { rb(g, .95, .34, .36, 0x1b1d20, 0, 2.2, .2, .08, P); rb(g, .8, .2, .38, 0xfff3b0, 0, 2.2, .2, .04); for (var q = 0; q < 10; q++) bx(g, 2.05, .13, .18, q % 2 ? 0x1b1d20 : 0xf4f4f4, 0, .98 + (q % 2) * .0, -1.7 + q * .37); }
  }
  var kl = 'auto taxi polizei'.includes(art), by = kl ? .55 : .62; rb(g, L, .3, .3, 0x30363b, 0, by, front + .05, .1); rb(g, L, .3, .3, 0x30363b, 0, by, back - .05, .1); bx(g, 1, .26, .05, 0x1b1d20, 0, by + .34, front - .02); bx(g, .62, .17, .03, 0xffffff, 0, by + .02, back + .12);
  [-1, 1].forEach(function (k) { rb(g, .42, .24, .12, 0xf7fbff, k * (L / 2 - .32), by + .42, front + .03, .06, 'glass'); sp(g, .1, 0xfff6cc, k * (L / 2 - .32), by + .42, front - .01, 8); rb(g, .26, .34, .1, 0xb00f16, k * (L / 2 - .22), by + .44, back - .01, .05, P); rb(g, .26, .24, .16, 0x30363b, k * (L / 2 + .2), kl ? 1.32 : 1.95, front + (art === 'feuerwehr' ? .3 : 1.05), .05, P); [-wz, wz].forEach(function (z) { wheel(g, k * (L / 2 - .12), z, art === 'bus' ? .56 : .5); }); });
  bx(g, L - .35, .3, Math.abs(front - back) - .5, 0x15171a, 0, .5, 0); g.scale.setScalar(1.12); return g;
}

// ---------------------------------------------------------------------- Menschen (MakeHuman, CC0)
var PB = null, pgeo = {}, pmat = {}, ptex = {}, people = [];
function b64buf(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
function pt(n) { if (!ptex[n]) { var t = ptex[n] = new T.TextureLoader().load('data:image/webp;base64,' + LEUTE.tex[n]); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; } return ptex[n]; }
// Binärdaten → Geometrien [Haut, Kleidung, Haare]; Mimik als Morph: 0 Lächeln, 1 traurig, 2 Augen zu
function bodyGeo(n) {
  if (pgeo[n]) return pgeo[n]; PB = PB || b64buf(LEUTE.bin); var B = PB, H = LEUTE.hm[n];
  return pgeo[n] = H.g.map(function (q, k) {
    var o = H.o + q.o, v = q.v, al = function (x) { return x + (-x & 3); }, rd = function (A, c) { var a = new A(B.slice(o, o + al(c * A.BYTES_PER_ELEMENT)), 0, c); o += al(c * A.BYTES_PER_ELEMENT); return a; }, g = new T.BufferGeometry(), p = rd(Int16Array, v * 3), P = new Float32Array(v * 3);
    for (var i = 0; i < p.length; i++) P[i] = p[i] / 8000;
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(rd(Int8Array, v * 3), 3, true)); g.setAttribute('uv', new T.BufferAttribute(rd(Uint16Array, v * 2), 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(rd(Uint8Array, v * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(rd(Uint8Array, v * 4), 4, true)); g.setIndex(new T.BufferAttribute(rd(Uint16Array, q.i), 1));
    if (k !== 1) { g.morphAttributes.position = [0, 1, 2].map(function () { return new T.BufferAttribute(rd(Int8Array, v * 3), 3, true); }); g.morphTargetsRelative = true; }
    g.boundingSphere = new T.Sphere(V3(0, 1.7, 0), 3.2); return g;
  });
}
var pm = function (k, o) { return pmat[k] = pmat[k] || new T.MeshStandardMaterial(o); };
function lookMats(l) { var q = LEUTE.look[l], b = q[0], s = q[1], h = q[2], ha = LEUTE.hm[q[3]].hair; return [pm('s' + s, { map: pt('skin_' + s), roughness: .62, envMapIntensity: .75 }), pm('c' + l, { map: pt('c_' + l), roughness: .86 }), pm('h' + ha + h, { map: pt(ha), color: lin(h), roughness: .58, alphaTest: .33, side: T.DoubleSide, envMapIntensity: .8 })]; }
// Haare eines anderen Körpers auf den Kopf anpassen
function haare(b, von, form) {
  if (von === b) return bodyGeo(b)[2]; form = form || [1, 1]; var k = 'haar' + b + von + form; if (pgeo[k]) return pgeo[k]; var g = bodyGeo(von)[2].clone(), p = g.attributes.position, A = LEUTE.hm[von].hb, Z = LEUTE.hm[b].hb, m = function (i, v) { var c = (Z[0][i] + Z[1][i]) / 2; return c + (Z[0][i] + (v - A[0][i]) * (Z[1][i] - Z[0][i]) / (A[1][i] - A[0][i]) - c) * form[0]; };
  for (var i = 0; i < p.count; i++) { var hy = m(1, p.getY(i)), u = Math.max(0, Math.min(1, (Z[0][1] - hy) / .22)); p.setXYZ(i, m(0, p.getX(i)) * (1 + (form[1] - 1) * u), hy, m(2, p.getZ(i))); } return pgeo[k] = g;
}
var BPAR = [-1, 0, 1, 2, 3, 2, 2, 5, 6, 7, 8, 9, 10, 0, 0, 13, 14, 15, 16, 11, 12], DOWN, q0, e0, v1, m1;
function kitInit() { T = THREE; DOWN = V3(0, -1, 0); q0 = new T.Quaternion(); e0 = new T.Euler(); v1 = V3(0, 0, 0); m1 = new T.Matrix4(); }
function person(p, x, z, o) {
  o = o || {}; var l = o.m, D = LEUTE.hm[LEUTE.look[l][0]], J = D.j.map(function (a) { return V3(a[0], a[1], a[2]); }), g = grp(p, x, 0, z, o.ry || 0), b = grp(g); g.userData.dyn = true; g.scale.setScalar(1.15);
  var B0 = [], B = J.map(function (j, i) { var n = new T.Bone(), k = BPAR[i]; n.position.copy(k < 0 ? j : j.clone().sub(J[k])); (k < 0 ? b : B0[k]).add(n); B0[i] = n; return n; }), sk = new T.Skeleton(B, J.map(function (j) { return new T.Matrix4().makeTranslation(-j.x, -j.y, -j.z); }));
  var lo = V3(D.hb[0][0], D.hb[0][1], D.hb[0][2]), hi = V3(D.hb[1][0], D.hb[1][1], D.hb[1][2]), c = lo.clone().add(hi).multiplyScalar(.5), hw = (hi.x - lo.x) / 2, hat = grp(B[4], c.x - J[4].x, c.y - J[4].y + (hi.y - lo.y) * .02, c.z - J[4].z); hat.scale.setScalar(hw / .352);
  var back = grp(B[2], -J[2].x, -J[2].y, -J[2].z), huefte = grp(B[0], -J[0].x, -J[0].y, -J[0].z);
  var arm = function (i) { var u = J[7 + i], f = J[9 + i], h = J[11 + i], q = new T.Object3D(), e = new T.Object3D(), d1 = f.clone().sub(u), d2 = h.clone().sub(f); q.position.copy(u); q.e = e; q.la = d1.length(); q.lb = d2.length(); q.cu = new T.Quaternion().setFromUnitVectors(d1.normalize(), DOWN); q.cf = new T.Quaternion().setFromUnitVectors(d2.normalize(), DOWN); q.cui = q.cu.clone().invert(); q.ax = V3(D.ax[i][0], D.ax[i][1], D.ax[i][2]).normalize(); return q; };
  var r = { g: g, b: b, B: B, J: J, hat: hat, back: back, huefte: huefte, top: hi.y, ear: V3(hw, c.y - (hi.y - lo.y) * .06, c.z - .02), A: [arm(0), arm(1)], ph: Math.random() * 6, mode: o.mode || 'idle', mesh: [], spl: Math.atan2(J[18].x - J[14].x, J[14].y - J[18].y) * .75, la: J[13].distanceTo(J[15]), lb: J[15].distanceTo(J[17]), t0: Math.random() * 4 };
  var mats = lookMats(l); bodyGeo(LEUTE.look[l][0]).forEach(function (q, k) { if (k === 2) q = haare(LEUTE.look[l][0], LEUTE.look[l][3], LEUTE.look[l][4]); var m = new T.SkinnedMesh(q, mats[k]); m.castShadow = k < 2; m.receiveShadow = true; m.frustumCulled = false; m.bind(sk, new T.Matrix4()); b.add(m); r.mesh.push(m); });
  people.push(r); return r;
}
// Hand an einen Punkt führen; T0 im Raum der Figur, die Neigung des Oberkörpers wird herausgerechnet
function reach(r, i, T0, pole) {
  var q = r.A[i], B = r.B; B[0].updateMatrix(); B[1].updateMatrix(); B[2].updateMatrix(); m1.copy(B[0].matrix).multiply(B[1].matrix).multiply(B[2].matrix).invert(); var t = T0.clone().applyMatrix4(m1).add(r.J[2]), d = t.sub(q.position), a = q.la, b = q.lb, L = Math.max(Math.abs(a - b) + .05, Math.min(a + b - .01, d.length())), x = (L * L + a * a - b * b) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)); d.normalize();
  var n = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), E = d.clone().multiplyScalar(x).addScaledVector(n, h), F = d.multiplyScalar(L).sub(E).normalize(); q.quaternion.setFromUnitVectors(DOWN, E.normalize()); q.e.quaternion.setFromUnitVectors(DOWN, F.applyQuaternion(q.quaternion.clone().invert()));
}
function turn(g, a, k) { var d = angd(a, g.rotation.y); g.rotation.y += d * Math.min(1, k); }
// Jede Haltung ist ein Ziel; die Gelenke gleiten weich dorthin, darum zittert nichts.
// Haltungen: idle, wave, hi, hips, talk, walk, point, clap, halt (r.halt = [[Punkt, Ellbogen-Richtung] oder null je Hand])
// Beinwinkel, damit der Fuss am Punkt (z vor der Hüfte, Höhe y) steht
function legTo(r,hy,z,y){const dy=hy-y,L=Math.min(r.la+r.lb-.01,Math.hypot(z,dy)),k=Math.PI-Math.acos((r.la**2+r.lb**2-L*L)/(2*r.la*r.lb)),u=Math.acos(Math.min(1,(r.la**2+L*L-r.lb**2)/(2*r.la*L)));return[-Math.atan2(z,dy)-u,k]}
function animP(r, t, dt) {
 const w=t+r.ph,m=r.mode,B=r.B,A=r.A,br=Math.sin(w*1.7);
 r.sg=r.sg??(Math.random()<.5?-1:1);let a=[.04,.04],z=[-.12,.12],e=[-.2,-.2],l=[0,0],k=[.03,.03],f=[0,0],gr=[.35,.35],lean=0,tw=0,hx=0,hy=Math.sin(w*.5)*.2,ez=0,jump=0,fy=null,IK=null,ab=[0,0],ro=[0,0],hz=0;const DN=false;
 let sr=Math.sin(w*.45+r.sg)*.035;const fl=r.sg>0,gs=(o,q)=>.5+.5*Math.sin(w*q+o);/* gs: ruhige Gestik */
 const HIP=i=>[V3(i*.3,r.J[0].y+.22,.08),V3(i,-.1,-.5)],MOUTH=i=>[V3(i*.13,r.ear.y-.2,r.ear.z+.42),V3(i,-.9,.2)],free=fl?1:0;
 /* Grundhaltung: Gewicht auf einem Bein, Arme leicht verschieden */
 k[free]=.16;l[free]=-.1;f[free]=-.04;a=[.02+.05*r.sg,.1-.05*r.sg];e=[-.28,-.42];
 if(m==='idle'){}
 else if(m==='wave'){z=[-.12,2.35];e=[-.28,-.35];ez=Math.sin(w*4.6)*.4;gr=[.35,.05];hy=.1}
 else if(m==='hi'){a[free]=-.5;z[free]=(free?1:-1)*.75;e[free]=-1.9;if(free)ez=Math.sin(w*5)*.3;else z[0]+=Math.sin(w*5)*.12;gr[free]=.05;hx=-.05;hy*=.5}
 else if(m==='hips'){IK=[HIP(-1),HIP(1)];gr=[.7,.7];hx=-.04}
 else if(m==='talk'){a=[-.35-gs(0,1.9)*.35,-.25-gs(2,1.5)*.3];e=[-1.15-gs(1,2.3)*.4,-1-gs(3,1.7)*.5];z=[-.22,.22];gr=[.3,.3];hx=Math.sin(w*2.1)*.05;hy*=.5}
 else if(m==='walk'){const q=w*3.3,S0=Math.sin(q),C=Math.cos(q);l=[-S0*.42-.06,S0*.42-.06];k=[.1+.75*Math.max(0,C),.1+.75*Math.max(0,-C)];f=[-.05+.2*Math.max(0,-S0),-.05+.2*Math.max(0,S0)];a=[S0*.36,-S0*.36];e=[-.35-.15*Math.max(0,-S0),-.35-.15*Math.max(0,S0)];tw=S0*.07;lean=.04;sr=0;hy*=.4}
 else if(m==='run'){const q=w*5.6,S0=Math.sin(q),C=Math.cos(q);a=[S0*.8,-S0*.8];l=[-S0*.75-.12,S0*.75-.12];k=[.25+1.1*Math.max(0,C),.25+1.1*Math.max(0,-C)];e=[-1.45,-1.45];f=[.15,.15];gr=[1,1];jump=Math.abs(C)*.07;lean=.15;tw=S0*.12;hy=0;hx=-.1;sr=0}
 /* Velo: fahren (Pedalstellung r.tritt), anhalten mit einem Fuss am Boden, jubeln mit einem Arm */
 else if(m==='ride'||m==='stop'||m==='radjoy'){const q=r.rq,los=m==='ride',bz=r.bz=(r.bz??0)+((los?-.42*q:-.03)-(r.bz??0))*Math.min(1,dt*9);r.b.position.z=bz;fy=los?1.67*q:(r.la+r.lb)*.985+.135;
  for(const i of[0,1]){const u=(r.tritt||0)+i*3.1416;[l[i],k[i]]=legTo(r,fy,Math.sin(u)*.17*q-bz,.5*q+.15+Math.cos(u)*.17*q)}if(!los)[l[0],k[0]]=legTo(r,fy,.06,.135);ab=los?[0,0]:[.1,0];
  sr=0;f=[.12,.12];const jb=m==='radjoy';lean=los?.36:jb?.02:.12;hx=los?-.3:jb?-.14:-.05;hy=los?0:Math.sin(w*1.2)*.35;gr=[1.1,1.1];IK=[-1,1].map(i=>[V3(i*.36*q,1.74*q+.06-(r.py||0),.2*q-bz),V3(i,-.45,-.5)]);if(los&&r.zeig){const i=r.zeig==='L'?1:0;IK[i]=null;a[i]=-.1;z[i]=i?1.6:-1.6;e[i]=-.05;gr[i]=.1}if(jb){IK[1]=null;z[1]=2.45;e[1]=-.35;ez=Math.sin(w*6)*.45;gr[1]=.05}}
 else if(m==='joy'){const q=Math.max(0,Math.sin(w*4.6)),v=Math.max(0,-Math.sin(w*4.6));z=[-2.4,2.4];e=[-.4,-.4];jump=q*.3;l=[-v*.35,-v*.35];k=[v*.75,v*.75];f=[-v*.4+q*.4,-v*.4+q*.4];gr=[1.3,1.3];hy=0;hx=-.12;sr=0}
 else if(m==='point'){a[1-free]=-1.42+Math.sin(w*2.2)*.05;z[1-free]=(free?-1:1)*-.1;e[1-free]=-.12;gr[1-free]=.12;IK=[null,null];IK[free]=HIP(free?1:-1);tw=(free?1:-1)*.12;hy=Math.sin(w*.9)>.55?(fl?.7:-.7):0;lean=.05}
 else if(m==='clap'){const u=.06+.13*Math.abs(Math.sin(w*5.4));IK=[-1,1].map(i=>[V3(i*u,r.J[2].y+.32,.62),V3(i,-.7,-.1)]);gr=[.1,.1];hx=-.05;hy*=.5}
 else if(m==='halt'){IK=r.halt;gr=r.griff||[.9,.9];hx=.03;for(const i of[0,1])if(!IK[i]){a[i]=.05;e[i]=-.3}}
 else if(m==='gruss'){/* Halten und mit der freien Hand winken */const w1=r.halt[1]?0:1;IK=[null,null];IK[1-w1]=r.halt[1-w1];gr=[.9,.9];a[w1]=-.5;z[w1]=(w1?1:-1)*.75;e[w1]=-1.9;if(w1)ez=Math.sin(w*5)*.3;else z[0]+=Math.sin(w*5)*.14;gr[w1]=.05;hx=-.05;hy*=.4}
 const G={a0:a[0],a1:a[1],z0:z[0],z1:z[1],e0:e[0],e1:e[1],l0:l[0],l1:l[1],k0:k[0],k1:k[1],f0:f[0],f1:f[1],g0:gr[0],g1:gr[1],lean,tw,hx,hy,ez,sr,b0:ab[0],b1:ab[1],o0:ro[0],o1:ro[1],hz},c=r.c=r.c||G,s=Math.min(1,dt*(m==='run'?18:m==='ride'?30:7));for(const q in G)c[q]+=(G[q]-c[q])*s;
 /* Körperhöhe so, dass immer ein Fuss oder Knie den Boden berührt */
 const len=i=>{const u=c['l'+i],v=u+c['k'+i];return r.la*Math.cos(u)+Math.max(0,r.lb*Math.cos(v))},full=r.la+r.lb,py=fy!=null?fy-r.J[0].y+(r.J[0].y-r.J[13].y):-(full-Math.max(len(0),len(1)));r.py=r.py==null?py:r.py+(py-r.py)*Math.min(1,dt*(fy!=null?10:20));if(!DN)r.b.position.y=r.py+jump;
 B[1].rotation.set(c.lean*.45+br*.008,c.tw*.4,c.sr);B[2].rotation.set(c.lean*.55-br*.012,c.tw*.6,-c.sr*.6);B[3].rotation.set((c.hx-c.lean*.5)*.45,(c.hy-c.tw)*.4,c.hz*.5);B[4].rotation.set((c.hx-c.lean*.5)*.55,(c.hy-c.tw)*.6,c.hz*.5);
 for(const i of[0,1]){const q=A[i],n=i?1:-1;q.rotation.set(c['a'+i],0,c['z'+i]);q.e.rotation.set(c['e'+i],0,i?c.ez:0);if(IK&&IK[i])reach(r,i,IK[i][0],IK[i][1]);
  if(!r.qa)r.qa=[];const Z=r.qa[i]=r.qa[i]||[q.quaternion.clone(),q.e.quaternion.clone()],sl=Math.min(1,dt*(m==='run'||m==='clap'||m==='ride'?22:9));q.quaternion.copy(Z[0].slerp(q.quaternion,sl));q.e.quaternion.copy(Z[1].slerp(q.e.quaternion,sl));
  /* Schulter hebt sich mit, wenn der Arm nach oben geht */
  v1.copy(DOWN).applyQuaternion(q.quaternion);const up=Math.max(0,v1.y+.25)*.34;B[5+i].quaternion.setFromEuler(e0.set(0,0,n*up));B[7+i].quaternion.copy(q0.copy(B[5+i].quaternion).invert()).multiply(q.quaternion).multiply(q.cu);
  B[9+i].quaternion.copy(q.cui).multiply(q.e.quaternion).multiply(q.cf);B[19+i].quaternion.setFromAxisAngle(q.ax,-n*c['g'+i]);
  B[13+i].rotation.x=c['l'+i];B[13+i].rotation.z=-n*r.spl+n*c['b'+i];B[13+i].rotation.y=n*c['o'+i];B[17+i].rotation.z=n*r.spl;B[15+i].rotation.x=c['k'+i];B[17+i].rotation.x=c['f'+i]-(m==='run'?0:Math.min(0,c['l'+i]+c['k'+i])*.6)}
 const bl=(w+r.t0)%4.1,eye=DN?(Math.sin(w*.5)>.2?1:0):bl<.16?Math.sin(bl/.16*3.1416):0,sm='wave hi clap gruss joy radjoy'.includes(m)?1:.35,sd=0;r.sm=(r.sm??sm)+(sm-(r.sm??sm))*.08;r.sd=(r.sd??sd)+(sd-(r.sd??sd))*.08;
 r.mesh.forEach(q=>{const f=q.morphTargetInfluences;if(f&&f.length){f[0]=r.sm*.1058;f[1]=r.sd*.1058;f[2]=eye*.1058}})}

