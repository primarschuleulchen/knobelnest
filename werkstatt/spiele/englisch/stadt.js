// ====================================================================== Die Stadt: Boden, Himmel, Fluss, Verkehr, Menschen
// Baukasten in baukasten.js, Gebäude in gebaeude.js. Der ganze Boden ist EINE Fläche mit gerechneten Strassen,
// Trottoirs und Markierungen, darum kann nichts flackern. Stadtplan (GX, GZ, LOTS …) in owl-town.js.
var WD = null; // die Welt (wird nur einmal gebaut)
function n2(x, y) { var i = Math.floor(x), j = Math.floor(y), h = function (a, b) { var s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }, u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }

// Himmel mit Wolken und Sonne; dient auch als Spiegelbild für Glas und Lack
function skyTex() {
  var w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h / 2);
  [[0, '#1f62b8'], [.6, '#6fb1e6'], [1, '#cfe5f0']].forEach(function (a) { g.addColorStop(a[0], a[1]); }); x.fillStyle = g; x.fillRect(0, 0, w, h / 2); x.fillStyle = '#7d9464'; x.fillRect(0, h / 2, w, h / 2);
  var b = x.createLinearGradient(0, h / 2, 0, h / 2 + 70); b.addColorStop(0, '#cfe5f0'); b.addColorStop(.5, '#cfe5f0'); b.addColorStop(1, 'rgba(207,229,240,0)'); x.fillStyle = b; x.fillRect(0, h / 2, w, 70);
  var im = x.getImageData(0, 0, w, h / 2), d = im.data, sm = function (a, b, t) { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (var j = 20; j < h / 2; j++) for (var i = 0; i < w; i++) {
    var e = (h / 2 - j) / (h / 2) * 1.5708, k = 1 / (Math.sin(e) + .16), a = i / w * 6.2832, X = Math.cos(a) * Math.cos(e) * k * 2 + 20, Y = Math.sin(a) * Math.cos(e) * k * 2 + 20, n = 0, q = .5, f = 1;
    for (var o = 0; o < 5; o++) { n += n2(X * f, Y * f) * q; q *= .5; f *= 2.1; }
    var v = sm(.5, .74, n) * sm(0, .12, e) * .93, s = 255 - 55 * sm(.62, .85, n), p = (j * w + i) * 4; for (o = 0; o < 3; o++) d[p + o] += (s - d[p + o]) * v;
  }
  x.putImageData(im, 0, 0); var s2 = x.createRadialGradient(660, 110, 4, 660, 110, 70); s2.addColorStop(0, '#fffef2'); s2.addColorStop(.14, '#fff7d6'); s2.addColorStop(.2, 'rgba(255,246,214,.5)'); s2.addColorStop(1, 'rgba(255,246,214,0)'); x.fillStyle = s2; x.fillRect(560, 10, 200, 200);
  var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.mapping = T.EquirectangularReflectionMapping; return t;
}

// ---------------------------------------------------------------------- Boden
var GCOM = `
uniform float gx[6];uniform float gz[5];
float FW;
vec3 grassC(vec2 p,vec3 b){float n=vn(vec3(p*.06,1.)),m=vn(vec3(p*.5,2.)),f=FW<.3?mix(.5,vn(vec3(p*7.,3.)),smoothstep(.3,.04,FW)):.5,g=FW<.09?mix(.5,vn(vec3(p*22.,5.)),smoothstep(.09,.015,FW)):.5;return mix(b*.78,b*1.22+vec3(.012,.008,0.),n*.6+m*.4)*(.66+.36*f+.34*g);}
vec3 asph(vec2 p){float g=FW<.09?mix(.5,vn(vec3(p*24.,1.)),smoothstep(.09,.015,FW)):.5;return vec3(.088,.092,.098)*(.8+.3*vn(vec3(p*.35,4.))+.32*g);}
vec3 slab(vec2 p,vec3 b,vec2 s){vec2 q=p*s;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float w=FW*max(s.x,s.y),k=smoothstep(.6,.15,w),e=smoothstep(0.,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(0.,.05,f.y)*smoothstep(1.,.95,f.y);return b*mix(.93,mix(.62,.86+.24*h31(vec3(floor(q),1.)),e),k)*(.9+.2*vn(vec3(p*2.,6.)));}
float aa(float d){float w=max(FW,.004);return 1.-smoothstep(-w,w,d);}
float bxd(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return max(q.x,q.y);}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
`;
var GSTADT = `
if(p.x>199.&&p.x<219.&&abs(p.y-52.)>5.4&&abs(p.y-156.)>5.4&&abs(p.y-245.)>4.6)discard;
float dv=1e4,dh=1e4;float ax=1e4,az=1e4;
for(int i=0;i<6;i++){float a=p.x-gx[i];if(abs(a)<abs(ax))ax=a;float lo=(i==1||i==5)?-700.:0.,hi=(i==2||i==5)?900.:208.;dv=min(dv,bxd(p,vec2(gx[i],(lo+hi)*.5),vec2(4.,(hi-lo)*.5+4.)));}
for(int j=0;j<5;j++){float a=p.y-gz[j];if(abs(a)<abs(az))az=a;bool br=j==1||j==3;float lo=br?-700.:0.;if(br)dh=min(dh,bxd(p,vec2((lo+300.)*.5,gz[j]),vec2((300.-lo)*.5+4.,4.)));else{dh=min(dh,bxd(p,vec2(88.5,gz[j]),vec2(92.5,4.)));dh=min(dh,bxd(p,vec2(270.5,gz[j]),vec2(33.5,4.)));}}
vec2 rp=p-vec2(118.,104.);float rr=length(rp),road=smn(smn(dv,dh,3.),rr-13.,3.),isl=5.-rr;road=max(road,isl);
float city=bxd(p,vec2(150.,104.),vec2(158.5,112.5)),fluss=min(abs(p.x-209.)-10.,1e4);
float mitte=bxd(p,vec2(118.,104.),vec2(57.,50.));
vec3 G=vec3(.105,.2,.03);
bool stein=road<4.35&&city<0.;
if(road<.3||stein){
 if(road<.35&&(road>-FW*2.-.1||road<.1)){c=asph(p);
  if(p.x>-8.&&p.x<308.&&p.y>-8.&&p.y<216.&&rr>18.){
   float aax=abs(ax),aaz=abs(az),m=0.,zz=0.;
   if(dh<0.&&aaz<4.){m=aa(max(aaz-.08,abs(fract(p.x/5.)-.5)*5.-1.3))*step(9.5,aax);if(aaz<3.6)zz=aa(max(abs(aax-6.7)-1.25,abs(fract(az/1.15)-.5)*1.15-.3));}
   if(dv<0.&&aax<4.){m=max(m,aa(max(aax-.08,abs(fract(p.y/5.)-.5)*5.-1.3))*step(9.5,aaz));if(aax<3.6)zz=max(zz,aa(max(abs(aaz-6.7)-1.25,abs(fract(ax/1.15)-.5)*1.15-.3)));}
   c=mix(c,vec3(.68),m*.9);c=mix(c,vec3(.72,.5,.03),zz*.92);
  }else if(rr<=18.){float wy=max(abs(rr-13.3)-.22,abs(fract(atan(rp.y,rp.x)*20.)-.5)-.28);c=mix(c,vec3(.7),aa(wy)*step(road,-.2)*.9);c=mix(c,vec3(.36,.34,.31),aa(rr-5.9));}
  else{c=mix(c,vec3(.66),aa(max(min(abs(ax)+step(4.,abs(ax))*50.,abs(az)+step(4.,abs(az))*50.)-.08,abs(fract((p.x+p.y)/7.)-.5)*7.-1.8))*.8);}
 }else c=vec3(0.);
 if(road>-.1&&isl<-.2){vec3 pf=stein||city<0.?slab(p,vec3(.42,.4,.37),vec2(1.05,1.05)):grassC(p,G);pf=mix(pf,vec3(.55,.54,.51),city<0.?aa(road-.32):0.);c=road<.35?mix(pf,c,aa(road)):pf;}
 if(isl>-.2&&isl>-.1){c=mix(c,grassC(p,vec3(.1,.22,.03)),aa(.25-isl));c=mix(c,vec3(.55,.54,.51),aa(abs(isl-.1)-.18));}
}else if(city<0.){
 c=mitte<0.?slab(p,vec3(.36,.33,.29),vec2(.7,.7)):grassC(p,G);
 if(p.x>181.&&p.x<237.){c=grassC(p,vec3(.1,.21,.03));float w=min(abs(p.x-190.5),abs(p.x-227.5))-1.5;c=mix(c,vec3(.5,.43,.31)*(.8+.3*vn(vec3(p*3.,1.))),aa(w));}
}else{
 c=grassC(p,G);
 vec2 u=mat2(.96,.28,-.28,.96)*p,cs=vec2(96.,66.),id=floor(u/cs),q=u-(id+.5)*cs;float r=h31(vec3(id,7.)),e=max(abs(q.x)-cs.x*.5,abs(q.y)-cs.y*.5)+3.+r*4.;
 float fern=min(min(city-34.,road-12.),min(abs(p.x-209.)-32.,abs(p.y-245.)-9.));fern=min(fern,max(-(abs(p.x-355.)-34.),abs(p.y-90.)-190.));
 if(r>.42&&fern>0.){vec3 F=r<.55?vec3(.55,.42,.1):r<.67?vec3(.3,.36,.05):r<.8?vec3(.12,.24,.03):r<.9?vec3(.24,.15,.08):vec3(.62,.55,.08);float ro=.5+.5*sin((r>.7?u.x:u.y)*3.1);F*=.86+.22*mix(.5,ro,smoothstep(.9,.2,FW))+.14*(vn(vec3(p*.3,2.))-.5);c=mix(c,F,aa(max(e,-fern)));}
}
if(road>.3){
 float gl=abs(p.y-245.)-4.6;if(gl<.3){vec3 s=vec3(.24,.21,.18)*(.6+.8*mix(.5,vn(vec3(p*5.,1.)),smoothstep(.4,.05,FW)));float y=min(abs(p.y-243.),abs(p.y-247.))-1.35,sw=max(y,abs(fract(p.x/1.1)-.5)*1.1-.24);s=mix(s,vec3(.15,.09,.055),aa(sw)*smoothstep(.8,.2,FW));c=mix(c,s,aa(gl));}
 float rw=max(abs(p.x-374.)-8.,abs(p.y-90.)-150.),ap=bxd(p,vec2(346.,106.),vec2(16.,34.)),tx=min(bxd(p,vec2(364.,84.),vec2(6.,4.)),bxd(p,vec2(364.,128.),vec2(6.,4.))),A=min(rw,min(ap,tx));
 if(A<.3){vec3 s=asph(p)*1.25;s=mix(s,vec3(.75),aa(max(abs(p.x-374.)-.25,abs(fract(p.y/12.)-.5)*12.-3.))*step(rw,0.));s=mix(s,vec3(.75),aa(abs(abs(p.x-374.)-7.4)-.15)*step(rw,-.3));s=mix(s,vec3(.75),aa(max(abs(abs(p.y-90.)-142.)-4.,abs(fract((p.x-374.)/2.)-.5)*2.-.55))*step(abs(p.x-374.),7.));s=mix(s,vec3(.72,.5,.03),aa(max(abs(p.x-352.)-.12,abs(p.y-106.)-32.))*step(rw,1e4)*step(0.,rw));c=mix(c,s,aa(A));}
}
`;
var GPLATZ = {
  asph: 'c=asph(p);', platten: 'c=slab(p,vec3(.46,.42,.36),vec2(.62,.62));', gras: 'c=grassC(p,vec3(.1,.22,.03));',
  erde: 'c=mix(vec3(.34,.25,.16),vec3(.24,.17,.11),vn(vec3(p*.7,1.)))*(.8+.4*vn(vec3(p*5.,2.)));',
  kies: 'c=vec3(.5,.44,.34)*(.75+.35*vn(vec3(p*6.,2.))+.2*vn(vec3(p*.6,1.)));'
};
function groundMat(body, key) {
  var m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .93 }); m.envMapIntensity = .8; m.customProgramCacheKey = function () { return key; };
  m.onBeforeCompile = function (s) {
    s.uniforms.gx = { value: GX }; s.uniforms.gz = { value: GZ };
    s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vWP;\n' + NOISE + GCOM + s.fragmentShader.replace('#include <color_fragment>', '{vec2 p=vWP.xz;FW=length(fwidth(p));vec3 c=vec3(0.);' + body + 'diffuseColor.rgb=c;}');
  }; return m;
}
function flaeche(p, w, d, m, x, y, z) { var g = new T.Mesh(geo('fl' + [w, d], function () { var q = new T.PlaneGeometry(w, d); q.rotateX(-Math.PI / 2); return q; }), m); g.position.set(x, y, z); g.receiveShadow = true; p.add(g); return g; }
function waveTex() {
  var n = 128, c = document.createElement('canvas'); c.width = c.height = n; var x = c.getContext('2d'), d = x.createImageData(n, n), h = function (i, j) { var v = 0; [[1, 2, 1], [3, -1, .6], [-2, 4, .5], [5, 3, .3], [-6, 5, .22], [8, -7, .15]].forEach(function (a) { v += Math.sin((a[0] * i + a[1] * j) / n * 6.2832 + a[0] * a[1]) * a[2]; }); return v; };
  for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) { var p = (j * n + i) * 4; d.data[p] = 128 + (h(i - 1, j) - h(i + 1, j)) * 75; d.data[p + 1] = 128 + (h(i, j - 1) - h(i, j + 1)) * 75; d.data[p + 2] = 255; d.data[p + 3] = 255; }
  x.putImageData(d, 0, 0); var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function alpen() {
  var n = 260, m = 26, P = [], C = [], I = [], c = new T.Color(), A = lin(0x4d6a33), B = lin(0x7d7a74), Sn = lin(0xf4f8fc), F = lin(0x2f4a2a), i, j;
  var H = function (a, r) { var x = Math.sin(a) * r, z = Math.cos(a) * r, t = Math.max(0, (r - 128) / 130), k = Math.min(1, t), h = 0, q = 1, f = .0125, s = 0; for (var i = 0; i < 6; i++) { var v = 1 - Math.abs(n2(x * f + 31, z * f + 17) * 2 - 1); h += v * v * q; s += q; q *= .5; f *= 2.05; } return k * k * (3 - 2 * k) * (4 + Math.pow(h / s, 1.4) * 98) + n2(x * .05, z * .05) * 3 * Math.min(1, t * 6) - 1.2; };
  for (j = 0; j <= m; j++) for (i = 0; i <= n; i++) { var a = i % n / n * 6.2832, r = 112 + j * 7.4, y = H(a, r); P.push(Math.sin(a) * r, y, Math.cos(a) * r); var sl = Math.abs(H(a, r + 3) - H(a, r - 3)) / 6, sn = y - 52 - n2(i * .35, j * .4) * 22 + (1 - sl) * 10; c.copy(A).lerp(F, Math.min(1, Math.max(0, (y - 6) / 14))); c.lerp(B, Math.min(1, Math.max(0, (y - 30) / 16 + (sl - 1) * .9))); c.lerp(Sn, Math.min(1, Math.max(0, sn / 9))); C.push(c.r, c.g, c.b); }
  for (j = 0; j < m; j++) for (i = 0; i < n; i++) { var u = j * (n + 1) + i, b = u + n + 1; I.push(u, b, u + 1, b, b + 1, u + 1); }
  var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------------- Menschen: was sie tragen und in den Händen halten
// Hüte in Kopf-Einheiten (Kopf rund 0.35 breit), Rest in Metern der Figur; Hand 0 = links im Bild (x negativ), Hand 1 = rechts
function muetze(r, c, schild2, band, badge) { var q = grp(r.hat); q.scale.set(1.08, 1.05, 1.2); lathe(q, 'muetze', [[.385, 0], [.4, .16], [.52, .3], [.5, .36], [.2, .42], [0, .43]], c, 0, .1, -.02, 'soft', 22); cy(q, .402, .392, .1, band, 0, .15, -.02, 22, 'soft'); var v = add(q, geo('schirm2', function () { var g = new T.CylinderGeometry(.42, .42, .03, 20, 1, false, -1.05, 2.1); return g; }), schild2, 0, .1, .12, 'paint'); v.rotation.x = .22; if (badge) { var b = sp(q, .055, badge, 0, .26, .42, 10, 'metal'); b.scale.z = .5; } return q; }
function helm(r, c) { var q = grp(r.hat); q.scale.set(1.08, 1.05, 1.2); add(q, geo('helm2', function () { return new T.SphereGeometry(.45, 24, 12, 0, 6.283, 0, 1.5); }), c, 0, .1, -.02, 'paint'); var k = cy(q, .54, .56, .035, c, 0, .12, .02, 24, 'paint'); k.scale.z = 1.05; rb(q, .1, .06, .8, c, 0, .54, -.02, .03, 'paint'); return q; }
function koch(r, c) { var q = grp(r.hat); q.scale.set(1.05, 1.05, 1.18); cy(q, .39, .37, .26, c, 0, .2, -.03, 22, 'soft'); for (var i = 0; i < 9; i++) { var a = i * .698; sp(q, .17, c, Math.sin(a) * .28, .42 + (i % 2) * .03, Math.cos(a) * .28 - .03, 9, 'soft'); } sp(q, .32, c, 0, .44, -.03, 12, 'soft'); return q; }
function brille(r, c) { var q = grp(r.hat, 0, -.06, .385); [-1, 1].forEach(function (k) { to(q, .1, .013, c, k * .13, 0, .06, 0, 'metal', 18); bx(q, .012, .012, .36, c, k * .245, .01, -.11, 'metal'); }); bx(q, .07, .014, .014, c, 0, .02, .07, 'metal'); }
// Schürze oder Kittel als weicher Stoff vor / um den Körper
// Stoffbahn um die Hüfte: oben eng, fällt über die Hüfte nach aussen; a0..a1 = Öffnung
function bahn(key, o, m, u, h, a0, al) { return geo('bahn' + key, function () { var g = new T.CylinderGeometry(1, 1, h, 26, 8, true, a0, al), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var t = .5 - p.getY(i) / h, k = Math.min(1, t * 3.4), r = o + (m - o) * k * (2 - k) + (u - m) * t, w = Math.atan2(p.getX(i), p.getZ(i)); r += Math.sin(w * 9) * .012 * t; p.setXYZ(i, p.getX(i) * r, p.getY(i) - h / 2, p.getZ(i) * r * .93); } g.computeVertexNormals(); return g; }); }
function schuerze(r, c, lang) { var y = r.J[0].y, q = grp(r.huefte, 0, y + .14, 0); add(q, bahn('s' + lang, .37, .45, .5, lang, -1.3, 2.6), stoff(c), 0, 0, .02); var b = cy(q, .385, .39, .06, dunkler(c, -.12), 0, -.03, .02, 22, 'soft'); b.scale.z = .93; }
function kittel(r, c) { var y = r.J[0].y, h = +(y * .5).toFixed(2), q = grp(r.huefte, 0, y + .16, 0); add(q, bahn('k' + h, .42, .5, .6, h, .26, 5.763), stoff(c), 0, 0, .02); }
var STM = {}; function stoff(c) { return STM[c] = STM[c] || new T.MeshStandardMaterial({ color: lin(c), roughness: .85, side: T.DoubleSide }); }
function halte(r, a, b, mitWinken) { r.halt = [a && [V3(a[0], a[1] * r.k, a[2]), V3(-.9, -.5, -.35)], b && [V3(b[0], b[1] * r.k, b[2]), V3(.9, -.5, -.35)]]; r.mode = r.ruhe = 'halt'; r.gruss = mitWinken ? 'gruss' : 'halt'; }
function ausstatten(job, r) {
  // r.k: Grösse im Vergleich zu einer Figur mit Brusthöhe 2.25; Gegenstände hängen am Körper (r.b)
  var k = r.k = r.J[2].y / 2.25, Q = function (x, y, z, ry) { return grp(r.b, x, y * k, z, ry || 0); }, q, i;
  switch (job) {
    case 'waitress': schuerze(r, 0x1c1e26, .75); halte(r, null, [.42, 2.35, .52], 1); q = Q(.42, 2.42, .55); cy(q, .4, .36, .035, 0xc9d3d8, 0, .02, 0, 24, 'metal'); [[-.14, .1], [.14, .06], [0, -.16]].forEach(function (a, j) { if (j < 2) { cy(q, .075, .05, .2, [0xf0a020, 0xc22a3a][j], a[0], .15, a[1], 12, 'glass'); } else { cy(q, .12, .12, .02, 0xffffff, a[0], .06, a[1], 14, 'soft'); lathe(q, 'tasse', [[.04, 0], [.075, .03], [.09, .11]], 0xffffff, a[0], .07, a[1], 'soft', 12); } }); break;
    case 'chef': koch(r, 0xfbfbf8); schuerze(r, 0xf4f4f0, 1); halte(r, [-.36, 2.1, .6], null, 1); q = Q(-.36, 2.1, .62); q.rotation.x = .3; cy(q, .025, .03, .5, 0x9a6a3a, 0, .2, 0, 8, 'soft'); var ls = sp(q, .1, 0x9a6a3a, 0, .5, 0, 10, 'soft'); ls.scale.z = .4; break;
    case 'postman': muetze(r, 0x22355c, 0x14161c, 0xf4c81f, 0xf4c81f); halte(r, [-.24, 2.02, .56], null, 1); q = Q(-.2, 2.12, .6); q.rotation.x = -.35; [0, 1, 2].forEach(function (j) { bx(q, .42, .28, .012, [0xffffff, 0xf3e6c4, 0xdfeaf4][j], j * .03, j * .035, -j * .02); }); bx(q, .05, .06, .02, 0xd3121b, .15, .08, .005); q = grp(r.back, .36, r.J[0].y + .05, .1); rb(q, .28, .5, .62, 0xf4c81f, .12, 0, 0, .07, 'soft'); rb(q, .3, .26, .64, 0xe0b000, .13, .14, 0, .06, 'soft'); break;
    case 'baker': koch(r, 0xffffff); schuerze(r, 0xffffff, 1); halte(r, [-.42, 1.98, .56], [.42, 1.98, .56]); r.gruss = 'halt'; q = Q(0, 1.98, .62); lathe(q, 'korb', [[.3, -.1], [.42, .1], [.4, .12]], 0xb98a4c, 0, 0, 0, 'plank', 18); for (i = 0; i < 7; i++) { var br = sp(q, .13, [0xc07a34, 0xd39448][i % 2], Math.sin(i * .9) * .22 * (i ? 1 : 0), .15 + (i % 3) * .03, Math.cos(i * .9) * .2 * (i ? 1 : 0), 9, 'soft'); br.scale.y = .75; } [-.12, .06].forEach(function (x) { var b = cy(q, .05, .05, .85, 0xd39448, x, .42, -.05, 8, 'soft'); b.rotation.z = x * 1.4; }); break;
    case 'teacher': brille(r, 0x3a2a22); halte(r, null, [.24, 2.05, .46], 1); q = Q(.2, 2.12, .47, -.15); rb(q, .4, .5, .08, 0x2f7d4a, 0, 0, 0, .02); rb(q, .38, .48, .07, 0xb5342c, .02, .01, -.08, .02); break;
    case 'police officer': muetze(r, 0x1b2f55, 0x101216, 0xffffff, 0xe0b84a); guertel(r); r.ruhe = r.mode = 'hips'; break;
    case 'doctor': kittel(r, 0xffffff); stetho(r); brille(r, 0x22262a); halte(r, null, [.24, 2.0, .54], 1); klemm(Q(.2, 2.12, .56, -.2)); break;
    case 'nurse': stetho(r); halte(r, null, [.24, 1.98, .54], 1); klemm(Q(.2, 2.1, .56, -.2)); break;
    case 'shop assistant': schuerze(r, 0x2f7d4a, .7); halte(r, null, [.3, 1.86, .52], 1); q = Q(.32, 1.62, .52); rb(q, .46, .55, .3, 0xd8b98a, 0, -.06, 0, .02); [[-.12, 0xd3121b], [.02, 0x5fa04a], [.14, 0xf28a1c]].forEach(function (a) { sp(q, .1, a[1], a[0], .25, .02, 9, 'soft'); }); cy(q, .04, .04, .5, 0xd39448, .1, .42, -.06, 7, 'soft').rotation.z = -.3; break;
    case 'taxi driver': muetze(r, 0x2b2f3a, 0x101216, 0x14161c); r.ruhe = r.mode = 'hips'; break;
    case 'firefighter': helm(r, 0xd3121b); q = r.hat; rb(q, .24, .2, .05, 0xf2c330, 0, .28, .52, .03, 'paint'); r.ruhe = r.mode = 'hips'; break;
    case 'vet': stetho(r); r.ruhe = r.mode = 'idle'; break;
    case 'priest': halte(r, [-.12, 1.98, .56], [.12, 1.98, .56]); r.gruss = 'halt'; q = Q(0, 2.02, .6); q.rotation.x = -.5; rb(q, .44, .56, .1, 0x3a1614, 0, 0, 0, .02); bx(q, .03, .24, .012, 0xe0b040, 0, .02, .06, 'metal'); bx(q, .15, .03, .012, 0xe0b040, 0, .06, .06, 'metal'); q = grp(r.back, 0, 2.18 * k, .36); bx(q, .035, .24, .02, 0xe0b040, 0, 0, .04, 'metal'); bx(q, .15, .035, .02, 0xe0b040, 0, .04, .04, 'metal'); break;
    case 'farmer': q = grp(r.hat); q.scale.set(1.08, 1.05, 1.2); lathe(q, 'stroh', [[.78, .02], [.7, 0], [.42, .08], [.4, .32], [.3, .4], [0, .42]], 0xd9b45a, 0, .06, -.02, 'soft', 24); cy(q, .425, .43, .08, 0x8c3a30, 0, .18, -.02, 22, 'soft'); halte(r, [-.62, 2.0, .34], null, 1); q = Q(-.62, 0, .36); cy(q, .028, .028, 3.1, 0x9a6a3a, 0, 1.55 , 0, 8, 'soft'); bx(q, .42, .04, .04, 0x7d868c, 0, 3.05, 0, 'metal'); [-.2, 0, .2].forEach(function (x) { cy(q, .015, .02, .5, 0x7d868c, x, 3.3, 0, 6, 'metal'); }); break;
    case 'actor': r.ruhe = r.mode = 'talk'; r.gruss = 'wave'; q = grp(r.hat, 0, -.07, .395); [-1, 1].forEach(function (s) { rb(q, .2, .13, .03, 0x101114, s * .13, 0, .06, .012, 'glass'); bx(q, .014, .02, .36, 0x101114, s * .245, .02, -.11); }); bx(q, .08, .02, .02, 0x101114, 0, .04, .07); break;
    case 'lawyer': halte(r, [-.5, 1.72, .2], null, 1); q = Q(-.52, 1.3, .24, 1.5708); rb(q, .72, .5, .18, 0x6b3a1c, 0, -.02, 0, .05, 'soft'); rb(q, .74, .06, .2, 0x4a2612, 0, .06, 0, .02, 'soft'); bx(q, .08, .08, .21, 0xe0b040, 0, .04, 0, 'metal'); to(q, .1, .022, 0x4a2612, 0, .24, 0, Math.PI); break;
    case 'train driver': muetze(r, 0x26324a, 0x101216, 0xb3202a, 0xe0b84a); halte(r, null, [.42, 2.2, .58], 1); q = Q(.42, 2.3, .62); cy(q, .02, .025, .3, 0x9a6a3a, 0, -.06, 0, 7, 'soft'); cy(q, .2, .2, .03, 0xffffff, 0, .26, 0, 22, 'soft').rotation.x = 1.5708; to(q, .19, .025, 0x18905a, 0, .26, .02); cy(q, .1, .1, .036, 0x18905a, 0, .26, 0, 18, 'soft').rotation.x = 1.5708; break;
    case 'pilot': muetze(r, 0x1c2340, 0x101216, 0x14161f, 0xe0b84a); halte(r, [-.58, 1.72, .02], null, 1); q = Q(-.62, 0, .02); rb(q, .4, 1, .62, 0x23262c, 0, .62, 0, .08, 'soft'); [-.15, .15].forEach(function (x) { cy(q, .018, .018, .55, 0xb9c1c6, x, 1.36, -.1, 6, 'metal'); }); bx(q, .36, .05, .05, 0x23262c, 0, 1.62, -.1); [-.15, .15].forEach(function (x) { sp(q, .07, 0x111111, x, .07, .2, 8); sp(q, .07, 0x111111, x, .07, -.2, 8); }); break;
    case 'pharmacist': kittel(r, 0xffffff); halte(r, null, [.32, 2.18, .54], 1); q = Q(.32, 2.3, .58); cy(q, .085, .085, .22, 0x9a5a24, 0, 0, 0, 14, 'glass'); cy(q, .087, .087, .11, 0xffffff, 0, -.01, 0, 14, 'soft'); cy(q, .07, .07, .07, 0xffffff, 0, .14, 0, 14, 'soft'); break;
    case 'street worker': helm(r, 0xf2c330); halte(r, [-.6, 2.0, .36], null, 1); q = Q(-.6, 0, .38); cy(q, .03, .03, 2.5, 0x9a6a3a, 0, 1.6, 0, 8, 'soft'); bx(q, .26, .06, .05, 0x2f3a40, 0, 2.86, 0); rb(q, .34, .5, .05, 0x7d868c, 0, .3, 0, .06, 'metal'); break;
    case 'casino host': halte(r, null, [.32, 2.16, .56], 1); q = Q(.32, 2.32, .58); [-.5, -.2, .1, .4].forEach(function (a, j) { var c = grp(q, 0, -.12, j * .012); c.rotation.z = -a; rb(c, .2, .3, .008, 0xffffff, 0, .22, 0, .02); bx(c, .07, .09, .01, j % 2 ? 0xd3121b : 0x15171a, 0, .23, .005).rotation.z = .785; }); break;
    case 'painter': q = grp(r.hat); q.scale.set(1.1, 1.05, 1.2); lathe(q, 'beret', [[.37, 0], [.56, .1], [.5, .22], [.2, .29], [0, .3]], 0xb3202a, .05, .12, -.03, 'soft', 22).rotation.z = -.16; cy(q, .02, .02, .08, 0xb3202a, .06, .45, -.03, 6); halte(r, [-.3, 2.05, .6], [.36, 1.85, .48]); r.gruss = 'halt'; q = Q(-.3, 2.1, .62); q.rotation.x = 1.0; cy(q, .014, .018, .5, 0x9a6a3a, 0, .2, 0, 6, 'soft'); cy(q, .03, .012, .09, 0x2f5fa8, 0, .49, 0, 7, 'soft'); q = Q(.44, 1.9, .58); q.rotation.set(.9, 0, .2); var pa = cy(q, .3, .3, .025, 0xb98a4c, 0, 0, 0, 24, 'soft'); pa.scale.x = 1.25; [0xd3121b, 0xf2c330, 0x2f5fa8, 0x3aa05a, 0xffffff].forEach(function (c, j) { var b = sp(q, .05, c, Math.cos(j * .8 - .4) * .24, .02, Math.sin(j * .8 - .4) * .2, 8, 'soft'); b.scale.y = .5; }); break;
    case 'musician': halte(r, [.0, 2.5, .95], [.9, 2.62, .8]); r.gruss = 'halt'; r.geige = 1; q = grp(r.b, .2, 2.7 * k, .24); q.rotation.set(.06, .9, .1); q.scale.setScalar(1.4); var kp = function (x, s) { var b = cy(q, .13 * s, .13 * s, .07, 0x8a3f16, 0, 0, x, 20, 'paint'); b.rotation.z = 0; return b; }; kp(.12, 1); kp(.36, .86); rb(q, .15, .066, .22, 0x8a3f16, 0, 0, .24, .02, 'paint'); rb(q, .05, .05, .5, 0x1b1512, 0, .045, .62, .015, 'soft'); rb(q, .06, .07, .12, 0x6a2f10, 0, .03, .9, .02, 'soft'); bx(q, .08, .06, .012, 0xe8c890, 0, .06, .28); r.bogen = grp(r.b, 0, 0, 0); var bo = cy(r.bogen, .012, .012, 1.05, 0x4a2612, 0, 0, 0, 6, 'soft'); bo.rotation.z = 1.5708; cy(r.bogen, .005, .005, 1, 0xf6f0e0, 0, -.04, 0, 4, 'soft').rotation.z = 1.5708; r.bogen.userData.dyn = 1; break;
    case 'astronaut': q = grp(r.hat); add(q, geo('visier', function () { return new T.SphereGeometry(.62, 28, 20); }), new T.MeshStandardMaterial({ color: 0xdff0fa, transparent: true, opacity: .2, roughness: .02, metalness: .5, depthWrite: false }), 0, .02, .03).castShadow = false; to(q, .5, .09, 0xc9d0d6, 0, -.6, .02, 0, 'metal', 26).rotation.x = 1.5708; add(q, geo('schale', function () { return new T.SphereGeometry(.66, 28, 16, 2.62, 4.18); }), stoff(0xeef1f3), 0, .02, .02); [-1, 1].forEach(function (s) { cy(q, .16, .16, .1, 0x2f6fd0, s * .64, 0, .05, 16, 'paint').rotation.z = 1.5708; }); q = grp(r.back, 0, 2.2 * k, -.42); rb(q, .85, 1.15, .42, 0xe9edf0, 0, 0, 0, .1, 'soft'); rb(q, .5, .3, .06, 0x2f6fd0, 0, .2, -.23, .03, 'paint'); r.ruhe = r.mode = 'idle'; r.gruss = 'wave'; break;
    case 'butcher': q = grp(r.hat); q.scale.set(1.08, 1.05, 1.2); lathe(q, 'schiff', [[.38, 0], [.4, .2], [.3, .26], [0, .24]], 0xffffff, 0, .12, -.03, 'soft', 20); schuerze(r, 0xb3202a, 1); r.ruhe = r.mode = 'hips'; q = grp(r.back, 0, 0, 0); break;
    case 'librarian': brille(r, 0x22262a); halte(r, [-.26, 1.94, .5], [.26, 1.94, .5]); r.gruss = 'halt'; q = Q(0, 2.02, .55); [[0xb5342c, .5], [0x2f5fa8, .46], [0xd9a441, .48], [0x3a7a4a, .42]].forEach(function (a, j) { rb(q, a[1], .1, .36, a[0], (j % 2) * .03, j * .105, 0, .015); bx(q, a[1] - .03, .07, .02, 0xf3ead8, (j % 2) * .03, j * .105, .175); }); break;
    case 'bank clerk': halte(r, null, [.24, 2.0, .5], 1); q = Q(.18, 2.1, .52, -.2); rb(q, .42, .54, .05, 0x23385c, 0, 0, 0, .015); bx(q, .32, .04, .01, 0xe0b040, 0, .12, .03, 'metal'); break;
  }
}
function guertel(r) { var y = r.J[0].y + .16, q = grp(r.huefte, 0, y, .02); var b = cy(q, .385, .39, .1, 0x15171a, 0, 0, 0, 22, 'soft'); b.scale.z = .8; bx(q, .13, .1, .04, 0xe0b84a, 0, 0, .315, 'metal'); rb(q, .12, .26, .16, 0x15171a, -.4, -.08, .04, .03); rb(q, .1, .2, .12, 0x22262a, .4, .06, .06, .02); cy(q, .012, .012, .22, 0x15171a, .42, .24, .04, 5); }
function stetho(r) { var k = r.k, q = grp(r.back, 0, 2.52 * k, .1); var c = new T.CatmullRomCurve3([V3(-.13, -.42 * k, .36), V3(-.17, -.1, .3), V3(-.16, .1, .06), V3(0, .14, -.1), V3(.16, .1, .06), V3(.17, -.1, .3), V3(.12, -.5 * k, .36)]); add(q, geo('ste' + k.toFixed(2), function () { return new T.TubeGeometry(c, 40, .02, 6); }), 0x23384c, 0, 0, 0, 'soft'); cy(q, .055, .055, .03, 0xc9d3d8, .12, -.52 * k, .38, 14, 'metal').rotation.x = 1.4; }
function klemm(q) { q.rotation.x = -.35; rb(q, .42, .56, .025, 0x9a6a3a, 0, 0, 0, .012); bx(q, .37, .47, .01, 0xffffff, 0, -.02, .02); bx(q, .16, .06, .03, 0xb9c1c6, 0, .25, .02, 'metal'); for (var i = 0; i < 4; i++) bx(q, .26, .014, .004, 0x7d8a96, 0, .12 - i * .09, .027); }

// ---------------------------------------------------------------------- Die Eule
function owlMesh() {
  var g = new T.Group(), b = grp(g), B1 = 0x9a6b45, B2 = 0x7a5232, B3 = 0x5e3d24, H = 0xf1dcb8, G2 = 0xd6ad45, i, j, q;
  q = sp(b, 1, B1, 0, 1.35, 0, 26, 'soft'); q.scale.set(1, 1.16, .94); q = sp(b, .8, H, 0, 1.12, .3, 22, 'soft'); q.scale.set(.98, 1.05, .76);
  for (j = 0; j < 4; j++) for (i = -2; i <= 2; i++) { if (Math.abs(i) === 2 && j > 2) continue; var a = (i + (j % 2) * .5) * .3, y = 1.36 - j * .22; q = sp(b, .085, 0xd9b483, Math.sin(a) * .74, y, .28 + Math.cos(a) * .61 - Math.pow(y - 1.12, 2) * .55, 7, 'soft'); q.scale.set(1, .8, .35); q.rotation.y = a; }
  [-1, 1].forEach(function (s) {
    q = sp(b, .46, H, s * .36, 1.86, .52, 18, 'soft'); q.scale.z = .62; q = sp(b, .33, 0xffffff, s * .36, 1.88, .7, 18, 'paint'); q = sp(b, .2, 0xe8a23a, s * .345, 1.88, .88, 14, 'paint'); q.scale.z = .7; q = sp(b, .13, 0x14161a, s * .335, 1.88, .97, 12, 'paint'); q.scale.z = .6; sp(b, .042, 0xffffff, s * .33 - .04, 1.94, 1.045, 7, 'soft'); q = sp(b, .3, B2, s * .4, 2.2, .52, 10, 'soft'); q.scale.set(1.15, .22, .7); q.rotation.z = s * .35;
    q = cy(b, .015, .2, .62, B2, s * .6, 2.55, .1, 9, 'soft'); q.rotation.z = -s * .5; q = cy(b, .01, .1, .4, H, s * .59, 2.53, .17, 7, 'soft'); q.rotation.z = -s * .5;
    var f = grp(b, s * .9, 1.55, -.05); f.rotation.z = s * .16; for (i = 0; i < 9; i++) { q = sp(f, .26, i % 2 ? B2 : B3, s * (.06 + (i % 3) * .015), -.1 - Math.floor(i / 3) * .3, .26 - (i % 3) * .26, 10, 'soft'); q.scale.set(.32, 1.05, .72); }
    [-.13, 0, .13].forEach(function (x) { q = sp(g, .13, 0xe8a23a, s * .36 + x, .1, .42 - Math.abs(x) * .6, 8, 'soft'); q.scale.set(.6, .55, 1.5); }); cy(g, .07, .08, .4, 0xe8a23a, s * .36, .26, .15, 8, 'soft');
  });
  // Federn auf Rücken und Kopf
  for (j = 0; j < 7; j++) { var y2 = 2.3 - j * .26, rr2 = Math.sqrt(Math.max(.05, 1 - Math.pow((y2 - 1.35) / 1.16, 2))), n2f = Math.max(5, Math.round(rr2 * 10)); for (i = 0; i < n2f; i++) { var a2 = 1.75 + (i + (j % 2) * .5) / n2f * 2.8; q = sp(b, .2, [B2, 0x8a5e3c, 0xa87a50][(i + j) % 3], Math.sin(a2) * rr2 * .97, y2, Math.cos(a2) * rr2 * .92, 8, 'soft'); q.scale.set(.85, 1.15, .3); q.rotation.set(0, a2, 0); } }
  q = cy(b, .0, .13, .42, 0xe8a23a, 0, 1.62, 1.0, 10, 'paint'); q.rotation.x = 2.0; for (i = -1; i <= 1; i++) { q = sp(b, .3, B3, i * .2, .72, -.86, 9, 'soft'); q.scale.set(.5, .4, 1.3); q.rotation.x = .5; }
  q = to(b, .82, .14, G2, 0, 1.36, .02, 0, 'soft', 26); q.rotation.x = 1.62; rb(b, .26, .62, .1, G2, .5, 1.02, .82, .05, 'soft').rotation.set(-.12, .5, .1); // Schal
  q = grp(b, 0, 1.18, -.86); rb(q, .95, .8, .36, 0xb3402a, 0, 0, 0, .14, 'soft'); rb(q, .7, .34, .14, 0x8c2f20, 0, -.14, -.2, .06, 'soft'); bx(q, .1, .1, .05, G2, 0, .02, -.28, 'metal'); // Rucksack
  g.userData.body = b; g.userData.dyn = true; g.scale.setScalar(1.12); return g;
}

// ---------------------------------------------------------------------- Aufbau der Stadt
var STEH = { // wo die Leute vor ihrem Haus stehen (x, Abstand vor der Front)
  restaurant: [[-1.9, 2.3], [1.7, 2.9]], hospital: [[-4.6, -2.2], [2.6, -2.2]], park: [[7.6, -5], [-1.4, -2.6]], farm: [[4.4, -2]], school: [[3.2, -2.6]], church: [[2.6, .6]], space: [[-4, -2.8]], site: [[4.4, .4]], bakery: [[-2.2, 1.9]], butcher: [[2.3, 1.9]], vet: [[-2.6, 1.9]],
  pharmacy: [[2.3, 1.9]], postoffice: [[2.2, 1.7]], cinema: [[-1, 3.1]], casino: [[1.9, 2.7]], library: [[2.3, 2.1]], bank: [[2.2, 1.6]], museum: [[2.2, 1.6]], court: [[2.2, 1.6]], firestation: [[0, 1.7]], police: [[2.2, -1]], supermarket: [[2.9, -3.2]], station: [[3.6, -5.6]], airport: [[3.4, -2.4]], taxi: [[1.9, -.4]]
};
var BODEN = { hospital: 'asph', police: 'asph', supermarket: 'asph', taxi: 'asph', firestation: 'asph', airport: 'platten', station: 'platten', church: 'gras', school: 'platten', space: 'platten', park: 'gras', farm: 'gras', site: 'erde', museum: 'platten', court: 'platten', bank: 'platten' };
function buildWorld() {
  kitInit(); var w = WD = { boxes: [], workers: [], hl: [], bew: [], q: 0 }, R = rng(11), i, j, k, q; people = [];
  var sc = w.scene = new T.Scene(), ren = w.ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  ren.setPixelRatio(w.pr = Math.min(window.devicePixelRatio || 1, 1.6)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = .92;
  w.cam = new T.PerspectiveCamera(56, 1, 1, 2200); var sky = skyTex(); sc.background = sky; sc.environment = new T.PMREMGenerator(ren).fromEquirectangular(sky).texture; sc.fog = new T.Fog(0xc4dfee, 180, 1300);
  sc.add(new T.HemisphereLight(0xdcecff, 0x8a9a62, .7)); var sun = w.sun = new T.DirectionalLight(0xfff0d2, 5.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 20; sun.shadow.camera.far = 900; sun.shadow.bias = -.0005; sun.shadow.normalBias = .07; sc.add(sun, sun.target);
  var city = w.city = grp(sc); w.waves = waveTex(); w.wasserM = new T.MeshStandardMaterial({ color: lin(0x3f8d99), roughness: .07, metalness: .35, normalMap: w.waves, normalScale: new T.Vector2(.35, .35) });
  // Boden, Fluss, Berge
  flaeche(city, 2600, 2600, groundMat(GSTADT, 'gs'), 150, 0, 104); var wt = waveTex(); wt.repeat.set(3, 200); w.waves2 = wt; var rvM = w.wasserM.clone(); rvM.normalMap = wt; flaeche(city, 20.4, 1700, rvM, 209, -1.5, 104);
  var am = make(0xffffff, 'plain', true); am.defines.AMP = '0.34'; am.side = T.DoubleSide; var al = new T.Mesh(alpen(), am); al.position.set(150, 0, 104); al.scale.set(3.2, 2.1, 3.2); sc.add(al);
  // Bäume und Laternen werden gesammelt und als Instanzen gezeichnet
  var INS = {}; function ins(art, x, y, z, s, ry, c, sy) { var a = INS[art] = INS[art] || {}, kk = Math.floor((x + 1000) / 150) + '_' + Math.floor((z + 1000) / 150); (a[kk] = a[kk] || []).push([x, y, z, s, ry, c, sy || s]); }
  var GR = [0x5f8a38, 0x6f9a3c, 0x84a344, 0x557f33, 0x7a9a3a], NG = [0x3f6b3c, 0x4a7340, 0x355f38];
  function baum(x, z, s, nadel, vor) { s *= 1.25; var a = (x * 7 + z * 3) % 6.283, n = Math.abs(Math.round(x * 13 + z * 7)); if (nadel) { ins('tanne', x, 0, z, s * 1.35, a, NG[n % 3]); ins('stamm', x, .8 * s, z, s, a, 0x5d4632); } else { ins('krone' + n % 3, x, 3.6 * s, z, s, a, GR[n % 5]); ins('stamm', x, 1.5 * s, z, s, a, 0x6b5240, s * 1.7); } }
  var P3 = V3(0, 0, 0); w.baum = function (g, x, z, s, nadel) { g.updateWorldMatrix(true, false); P3.set(x, 0, z).applyMatrix4(g.matrixWorld); baum(P3.x, P3.z, s, nadel); };
  // Bauteile werden pro Quartier (Raster 80 m) verschmolzen
  var CH = {}; function chunk(x, z) { var kk = Math.floor((x + 1000) / 80) + '_' + Math.floor((z + 1000) / 80); return CH[kk] = CH[kk] || grp(city); }
  var PM = {}; function platz(art) { return PM[art] = PM[art] || groundMat(GPLATZ[art], 'gp' + art); }
  seed = 31;
  LOTS.forEach(function (L, n) {
    var c = chunk(L.x, L.z), g = L.g = grp(c, L.x, 0, L.z, Math.atan2(L.fx, L.fz)), z = L.d / 2, h;
    if (L.place) { if (BODEN[L.place]) flaeche(g, L.w + (L.big ? 1 : 1.6), L.d - .3, platz(BODEN[L.place]), 0, .05, .25).userData.platz = 1; h = placeBuild(L, g); }
    else if (L.h >= 14) h = wohnblock(g, L.w, L.d - 1, Math.min(6, Math.max(3, Math.round(L.h / 6))), n);
    else (L.big ? [-L.w / 4, L.w / 4] : [0]).forEach(function (dx, m) { var W = L.big ? L.w / 2 - .6 : L.w, st = 2; g = grp(L.g, dx, 0, 0); q = grp(g, 0, 0, L.outer ? -1.6 : -.8); h = wohnhaus(q, W - 2, L.d - 4, st, n + m * 4); if (n % 3 === 0) kuebel(g, 1.9, z - .6, .7); flaeche(g, W + .6, 2.8, platz('gras'), 0, .04, z - 1.3).userData.platz = 1; bx(g, 1.7, .05, 3, 0xb9b0a0, 0, .06, z - 1.2, 'brick'); hecke(g, -W * .31, z - .3, W * .3, .7, .95); hecke(g, W * .31, z - .3, W * .3, .7, .95); beet(g, -W * .28, z - 1.4, 2.6, .6, 6); });
    L.top = h; var ex = L.place ? 2.2 : .5, fx = L.fx ? L.d : L.w, fz = L.fz ? L.d : L.w, b = { x0: L.x - fx / 2, x1: L.x + fx / 2, z0: L.z - fz / 2, z1: L.z + fz / 2, h: L.big ? Math.min(h, 14) : h };
    if (L.place === 'park' || L.place === 'taxi') b.h = 5; if (L.fx > 0) b.x1 += ex; if (L.fx < 0) b.x0 -= ex; if (L.fz > 0) b.z1 += ex; if (L.fz < 0) b.z0 -= ex; w.boxes.push(b);
  });
  // Laternen, Bäume und Bänke an den Strassen
  function frei(x, z) { return !w.boxes.some(function (b) { return x > b.x0 - 1.6 && x < b.x1 + 1.6 && z > b.z0 - 1.6 && z < b.z1 + 1.6; }); }
  function laterne(x, z, ry) { var g = grp(chunk(x, z), x, 0, z, ry); cy(g, .17, .22, .5, 0x2f3a40, 0, .25, 0, 10, 'metal'); cy(g, .07, .1, 5.6, 0x2f3a40, 0, 2.8, 0, 9, 'metal'); bx(g, .08, .08, 1.3, 0x2f3a40, 0, 5.55, .6, 'metal'); cy(g, .13, .3, .3, 0x2f3a40, 0, 5.36, 1.1, 10, 'metal'); sp(g, .2, 0xfff3c8, 0, 5.16, 1.1, 10, 'soft'); }
  SEGS.forEach(function (s, n) {
    if (s.bridge) return; var H = s.d === 'H', A = { x: GX[s.i], z: GZ[s.j] }, len = H ? GX[s.i + 1] - A.x : GZ[s.j + 1] - A.z;
    [22, len - 22].forEach(function (t, m) { [-1, 1].forEach(function (o) { if ((m + (o > 0 ? 1 : 0) + n) % 2) return; var x = H ? A.x + t : A.x + o * 4.75, z = H ? A.z + o * 4.75 : A.z + t; if (Math.hypot(x - RBX, z - RBZ) < 17) return; laterne(x, z, H ? (o > 0 ? 3.1416 : 0) : (o > 0 ? -1.5708 : 1.5708)); }); });
    if (!H) for (var t = 14; t < len - 11; t += 8) [-6.6, 6.6].forEach(function (o, m) { var x = A.x + o, z = A.z + t; if (x > 180 && x < 238) return; if (Math.hypot(x - RBX, z - RBZ) < 19 || !frei(x, z)) return; if (Math.round(t) === 30 && m) { bench(chunk(x, z), x + .9 * Math.sign(o), z, o > 0 ? -1.5708 : 1.5708); bin(chunk(x, z), x + .9, z + 2.1); return; } baum(x, z, .62 + R() * .16, 0); q = chunk(x, z); bx(q, 1.5, .06, 1.5, 0x5a4632, x, .04, z); });
  });
  // Kreisel mit Blumen und Brunnen
  q = grp(chunk(RBX, RBZ), RBX, 0, RBZ); cy(q, 2.7, 2.9, .75, 0xb8b2a6, 0, .37, 0, 30, 'brick'); cy(q, 2.4, 2.4, .1, 0x4f9fb0, 0, .72, 0, 30, 'glass'); lathe(q, 'brunnen', [[.7, .6], [.35, .9], [.28, 1.9], [1.25, 2.3], [1.3, 2.5], [.3, 2.42], [.2, 3.1], [.55, 3.3], [.55, 3.42], [0, 3.4]], 0xcfc8ba, 0, 0, 0, 'plain', 24); for (i = 0; i < 44; i++) { var a0 = i / 44 * 6.283; flower(q, Math.sin(a0) * (3.4 + i % 3 * .45), Math.cos(a0) * (3.4 + i % 3 * .45), BLU[(i >> 1) % 5]); }
  // Fluss: Mauern, Geländer, Brücken
  function mauer(x, z0, z1, gel) { var l = z1 - z0, c = chunk(x, Math.max(-60, Math.min(260, (z0 + z1) / 2))), s = x < 209 ? 1 : -1; bx(c, .8, 2.6, l, 0xa59c8c, x, -1.15, (z0 + z1) / 2, 'brick'); bx(c, 1.05, .16, l, 0xc4bcae, x - s * .06, .16, (z0 + z1) / 2); if (gel) { for (var z = z0 + .4; z < z1; z += 2.4) bx(c, .08, 1.15, .08, 0x2f3a40, x, .75, z, 'metal'); [.75, 1.3].forEach(function (y) { bx(c, .06, .06, l - .6, 0x2f3a40, x, y, (z0 + z1) / 2, 'metal'); }); } }
  [199, 219].forEach(function (x) { [[-300, -40, 0], [-40, 46.4, 1], [57.6, 104, 1], [104, 150.4, 1], [161.6, 240, 1], [250, 560, 0]].forEach(function (a) { mauer(x, a[0], a[1], a[2]); }); });
  [52, 156].forEach(function (z) {
    var g = grp(chunk(209, z), 209, 0, z), pts = [[-10.4, -.3], [10.4, -.3], [10.4, -2.4]]; for (i = 0; i <= 16; i++) { var f = i / 16 * Math.PI; pts.push([Math.cos(f) * 8.6, -2.4 + Math.sin(f) * 1.75]); } pts.push([-10.4, -2.4]);
    [-1, 1].forEach(function (s) { pris(g, 'bruecke', pts, .7, 0xb8ab96, 0, 0, s * 5.3, 'brick'); bx(g, 22.4, 1.15, .5, 0xc4b8a2, 0, .55, s * 5.3, 'brick'); bx(g, 22.8, .2, .8, 0xd8cfbe, 0, 1.2, s * 5.3); [-10.8, 0, 10.8].forEach(function (x) { bx(g, .9, 1.7, .9, 0xc4b8a2, x, .8, s * 5.3, 'brick'); bx(g, 1.1, .18, 1.1, 0xd8cfbe, x, 1.72, s * 5.3); cy(g, .06, .08, 2, 0x2f3a40, x, 2.8, s * 5.3, 8, 'metal'); sp(g, .3, 0xfff3c8, x, 3.95, s * 5.3, 12, 'soft'); }); });
  });
  for (var z0 = -30; z0 < 235; z0 += 11) [194.5, 223.5].forEach(function (x, m) { if (Math.abs(z0 - 52) < 9 || Math.abs(z0 - 156) < 9) return; if (Math.round(z0 / 11) % 3 === 0) { bench(chunk(x, z0), x + (m ? -1 : 1), z0, m ? -1.5708 : 1.5708); } else baum(x, z0 + 2, .85 + R() * .3, R() < .15); });
  [[204, 20, .2], [213, 96, 3], [206, 128, .1], [212, 190, 3.2]].forEach(function (a, n) { var b = grp(city, a[0], -1.45, a[1], a[2]); pris(b, 'boot', [[-.8, .75], [-.55, 0], [.55, 0], [.8, .75], [.68, .75], [.45, .14], [-.45, .14], [-.68, .75]], 3.4, [0xb5342c, 0x2f5fa8, 0xf4f1e8, 0x3a7a4a][n], 0, 0, 0, 'paint'); [-.8, .6].forEach(function (z) { bx(b, 1.2, .08, .4, 0x9a6a3a, 0, .5, z, 'plank'); }); bake(b); w.bew.push({ g: b, y: -1.45, ph: n * 2 }); });
  // Bahn: Schienen, Perron, Zug
  [242.3, 243.7, 246.3, 247.7].forEach(function (z) { for (k = 0; k < 6; k++) bx(chunk(-250 + k * 150, z), 150, .12, .12, 0x8a8f94, -250 + k * 150, .1, z, 'metal'); }); q = grp(chunk(88, 238), 88.5, 0, 239.6); bx(q, 44, .5, 2.6, 0xa9a7a0, 0, .25, 0, 'brick'); bx(q, 44, .06, .3, 0xf4f4f4, 0, .52, 1.1); bx(q, 38, .2, 3.4, 0x2f8f7a, 0, 4.3, .2, 'paint'); for (i = -4; i <= 4; i++) cy(q, .1, .12, 4.2, 0x2f6f62, i * 4.4, 2.2, -.4, 8, 'metal'); [-10, 2, 12].forEach(function (x) { bench(q, x, .2, 0).position.y = .5; });
  w.zug = zug(city);
  // Umgebung: Strassen hinaus mit Häusern, Wälder
  function wald(x, z, n, r) { for (var i = 0; i < n; i++) { var a = R() * 6.283, d = Math.sqrt(R()) * r, X = x + Math.cos(a) * d * 1.3, Z = z + Math.sin(a) * d; if (drin(X, Z)) continue; baum(X, Z, .95 + R() * .7, R() < .55); } }
  function drin(X, Z) { return (X > -32 && X < 334 && Z > -36 && Z < 238) || Math.abs(X - 209) < 16 || Math.abs(Z - 245) < 9 || (X > 326 && X < 388 && Z > -66 && Z < 246) || Math.abs(X - 59) < 9 && Z < 0 || Math.abs(X - 300) < 9 || Math.abs(X - 118) < 9 && Z > 200 || (Math.abs(Z - 52) < 9 || Math.abs(Z - 156) < 9) && X < 0; }
  for (i = 0; i < 30; i++) { var wa = i / 30 * 6.283 + R() * .15, wr = 235 + R() * 175; wald(150 + Math.cos(wa) * wr * 1.15, 104 + Math.sin(wa) * wr, 17, 26); }
  for (i = 0; i < 90; i++) { var ea = R() * 6.283, er = 175 + R() * 110, X1 = 150 + Math.cos(ea) * er * 1.2, Z1 = 104 + Math.sin(ea) * er; if (!drin(X1, Z1)) baum(X1, Z1, .9 + R() * .4, R() < .3); }
  [[-1, 0, 0, 52], [-1, 0, 0, 156], [0, -1, 59, 0], [0, -1, 300, 0], [0, 1, 118, 208], [0, 1, 300, 208]].forEach(function (o, n) { for (var t = o[1] > 0 ? 60 : 46; t < 210; t += 26 + R() * 16) [-1, 1].forEach(function (s) { if (R() < .3) return; var x = o[2] + o[0] * t + (o[1] ? s * 13 : 0), z = o[3] + o[1] * t + (o[0] ? s * 13 : 0); if (x > 322 && x < 392) return; var g = grp(chunk(x, z), x, 0, z, o[1] ? (s > 0 ? -1.5708 : 1.5708) : (s > 0 ? 3.1416 : 0)); wohnhaus(g, 8.5 + R() * 2, 8 + R() * 2, 2, Math.floor(R() * 90)); hecke(g, -4, 7, 5, .8, 1); hecke(g, 4, 7, 5, .8, 1); baum(x + (o[1] ? s * 9 : 7), z + (o[1] ? 7 : s * 9), .9 + R() * .3, R() < .3); }); });
  for (i = 0; i < 260; i++) { var tx = -28 + R() * 360, tz = -34 + R() * 270; if (!(tx > 181 && tx < 197 || tx > 221 && tx < 237 || tx < -24 || tz < -24 || tz > 232)) continue; if (Math.abs(tz - 52) < 9 || Math.abs(tz - 156) < 9) continue; if (frei(tx, tz)) tuft(chunk(tx, tz), tx, tz, 1 + R() * .7); }
  // Alles verschmelzen und Instanzen zeichnen
  Object.keys(CH).forEach(function (kk) { bake(CH[kk]); });
  var DU = new T.Object3D(), TG = { stamm: function () { return new T.CylinderGeometry(.16, .27, 2, 8); }, tanne: firG, krone0: function () { return crown(0); }, krone1: function () { return crown(1); }, krone2: function () { return crown(2); } };
  Object.keys(INS).forEach(function (art) { var f = art === 'stamm' ? 'plain' : art === 'tanne' ? 'pine' : 'leaf', ge = TG[art](), ma = art === 'stamm' ? make(0xffffff, 'plain') : vmat(f); Object.keys(INS[art]).forEach(function (kk) { var L = INS[art][kk], m = new T.InstancedMesh(ge, ma, L.length); L.forEach(function (a, n) { DU.position.set(a[0], a[1], a[2]); DU.scale.set(a[3], a[6], a[3]); DU.rotation.y = a[4]; DU.updateMatrix(); m.setMatrixAt(n, DU.matrix); m.setColorAt(n, lin(a[5])); }); if (ctex[f]) m.customDepthMaterial = depthCard(f); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); city.add(m); }); });
  // Verkehr: Autos fahren rechts um die Häuserblöcke
  w.cars = []; [[0, 0, 'auto', 0xc0392b], [2, 0, 'auto', 0x2f5f8f], [4, 0, 'polizei'], [0, 2, 'auto', 0xe8e4d8], [4, 2, 'auto', 0x3a7a4a], [0, 3, 'taxi', 0xf3c21c], [1, 3, 'post'], [4, 3, 'ambulanz'], [3, 1, 'bus', 0xf7c51c], [3, 1, 'auto', 0x7a1f24]].forEach(function (b, n) {
    var L2 = b[0] === 3 ? [[3, 1], [4, 1], [4, 3], [3, 3]] : [[b[0], b[1]], [b[0] + 1, b[1]], [b[0] + 1, b[1] + 1], [b[0], b[1] + 1]], ps = L2.map(function (a) { return { x: GX[a[0]], z: GZ[a[1]] }; });
    var g = bake(wagen(b[2], b[3])); city.add(g); w.cars.push(Object.assign(fahrweg(ps, 2, 5), { g: g, v: 7.5 + n % 3 * 1.4 })); w.cars[n].s = (n * 53) % w.cars[n].per;
  });
  // Leute vor ihren Arbeitsorten
  w.plabels = []; w.plWrap = document.createElement('div'); w.plWrap.className = 'pls'; var byPlace = {}; JOBS.forEach(function (J) { (byPlace[J[2]] = byPlace[J[2]] || []).push(J); });
  LOTS.forEach(function (L, n) {
    if (!L.place) return; var P = PLACES[L.place], el = document.createElement('div'); el.className = 'pl'; el.textContent = P.emo + ' ' + P.en; w.plWrap.appendChild(el); w.plabels.push({ el: el, v: V3(L.x, L.top + 2.2, L.z), w: 0, box: n });
    (byPlace[L.place] || []).forEach(function (J, m) {
      var st = (STEH[L.place] || [])[m] || [m ? 2.4 : -2.4, 1.8], hf = grp(sc, L.x, 0, L.z, Math.atan2(L.fx, L.fz)), r = person(hf, st[0], L.d / 2 + st[1], { m: J[0] }); ausstatten(J[0], r); r.ruhe = r.ruhe || 'idle'; r.gruss = r.gruss || 'hi'; backeFigur(r); r.basis = hf.rotation.y; r.hf = hf;
      if (J[0] === 'painter') { var ea = grp(hf, st[0] - .9, 0, L.d / 2 + st[1] + 1.5, 2.6); [[-.45, .12], [.45, .12], [0, -.5]].forEach(function (a) { var b = cy(ea, .04, .04, 3, 0x9a6a3a, a[0] * .7, 1.45, a[1], 7, 'soft'); b.rotation.set(a[1] * .35, 0, -a[0] * .3); }); bx(ea, 1.5, 1.2, .07, 0xfaf7ef, 0, 2.2, .2); bx(ea, 1.4, .5, .02, 0x8cc4e8, 0, 2.5, .25); bx(ea, 1.4, .55, .02, 0x7ab05a, 0, 1.97, .25); sp(ea, .15, 0xf2c330, .4, 2.55, .25, 10).scale.z = .1; bx(ea, .3, .3, .02, 0xb5342c, -.3, 2.05, .27); bx(ea, 1.5, .07, .2, 0x9a6a3a, 0, 1.55, .22, 'plank'); bake(ea); r.basis += -.35; r.fest = 1; }
      if (J[0] === 'musician') { var ka = grp(hf, st[0] + 1.3, 0, L.d / 2 + st[1] + .7, .5); rb(ka, 1.2, .16, .5, 0x2a1a14, 0, .1, 0, .07); rb(ka, 1.1, .05, .42, 0xb3202a, 0, .18, 0, .02); for (var c2 = 0; c2 < 7; c2++) cy(ka, .05, .05, .02, 0xe0b040, -.4 + c2 * .13, .22, (c2 % 3 - 1) * .1, 10, 'metal'); bake(ka); r.fest = 1; }
      if (J[0] === 'vet') { var hd = hund(hf, st[0] + 1.25, L.d / 2 + st[1] + .1, .2, 0xc08a4a); bake(hd); }
      var le = document.createElement('div'); le.className = 'pl wk'; le.textContent = J[0]; w.plWrap.appendChild(le); w.workers.push({ job: J[0], place: L.place, r: r, p: r.g, lb: { visible: true, el: le, H: r.top * 1.15 + (/chef|baker/.test(J[0]) ? 1.1 : .75) }, box: n });
    });
  });
  // Passanten bleiben auf dem Trottoir; wer um zwei Blöcke spaziert, geht über die Fussgängerstreifen
  // [Aussehen, Block i, j, letzter Block i, j]
  w.geher = []; [['_mia', 1, 1], ['_leo', 0, 1, 0, 2], ['_zoe', 0, 0, 1, 0], ['_sam', 2, 2], ['_anna', 0, 0], ['_frau', 2, 1], ['_mann', 1, 2], ['_dame', 0, 2, 0, 3], ['_opa', 0, 3, 1, 3], ['_anna', 4, 1, 4, 2], ['_mann', 4, 0, 4, 1], ['_dame', 4, 2, 4, 3], ['_leo', 2, 0]].forEach(function (a, n) {
    var fw = gehweg(a[1], a[2], a[3] == null ? a[1] : a[3], a[4] == null ? a[2] : a[4], n % 2), r = person(sc, 0, 0, { m: a[0], mode: 'walk' }); if (fw.per > 0) { w.geher.push(Object.assign(fw, { r: r, v: 1.9 + (n % 3) * .15 })); fw = w.geher[w.geher.length - 1]; fw.s = (n * 41) % fw.per; }
  });
  // Tauben auf dem Platz
  kinderBauen(w); // Spielfigur, die vier Kinder und die Würfel der Auswahl (start.js)
  w.marks = grp(sc); w.paths = grp(sc); w.clock = new T.Clock(); w.el = document.createElement('div'); w.el.className = 'ow'; w.el.appendChild(ren.domElement);
  w.ro = new ResizeObserver(function () { resize(); if (w.nachGroesse) w.nachGroesse(); }); w.ro.observe(w.el); dragSetup(ren.domElement); buildMini(); gc = {};
}
// Geschlossener Weg um einen Block mit runden Ecken; off = Abstand nach innen (rechts), r = Kurvenradius
function fahrweg(ps, off, r, gegen) {
  var n = ps.length, cx = 0, cz = 0, Q = [], k; ps.forEach(function (p) { cx += p.x / n; cz += p.z / n; }); var C = ps.map(function (p) { return { x: p.x + Math.sign(cx - p.x) * off, z: p.z + Math.sign(cz - p.z) * off }; }); if (gegen) C.reverse();
  for (k = 0; k < n; k++) { var a = C[(k + n - 1) % n], b = C[k], c = C[(k + 1) % n], l1 = Math.hypot(b.x - a.x, b.z - a.z), l2 = Math.hypot(c.x - b.x, c.z - b.z), u = { x: (a.x - b.x) / l1, z: (a.z - b.z) / l1 }, v = { x: (c.x - b.x) / l2, z: (c.z - b.z) / l2 }; for (var i = 0; i <= 8; i++) { var t = i / 8, A = (1 - t) * (1 - t), B = t * t; Q.push({ x: b.x + u.x * r * A + v.x * r * B, z: b.z + u.z * r * A + v.z * r * B }); } }
  var per = 0; Q.forEach(function (p, i) { var q = Q[(i + 1) % Q.length]; p.s = per; p.l = Math.hypot(q.x - p.x, q.z - p.z); per += p.l; }); return { Q: Q, per: per, s: 0, i: 0 };
}
// Weg der Fussgänger: GW = Abstand zur Strassenmitte auf dem Trottoir, ZS = Mitte der Fussgängerstreifen, um den Kreisel im Bogen
var GW = 5.35, ZS = 6.7;
function gehweg(i0, j0, i1, j1, gegen) {
  var P = [], Q = [], per = 0, x0 = GX[i0] + GW, x1 = GX[i1 + 1] - GW, z0 = GZ[j0] + GW, z1 = GZ[j1 + 1] - GW, d = ZS - GW, k;
  function ecke(x, z, sx, sz) { // sx, sz = Richtung ins Innere des Blocks
    if (Math.hypot(x - sx * GW - RBX, z - sz * GW - RBZ) > 1) { P.push([x, z]); return; }
    var A = [], r = 15, w0 = Math.asin(GW / r); for (var i = 0; i <= 8; i++) { var w = w0 + (Math.PI / 2 - 2 * w0) * i / 8; A.push([RBX + sx * r * Math.sin(w), RBZ + sz * r * Math.cos(w)]); } if (sx * sz > 0) A.reverse(); P = P.concat(A.reverse());
  }
  function quer(a, b, achse, fest, innen) { // Seite von a nach b: bei jeder Querstrasse zum Streifen ausweichen
    (achse ? GZ : GX).filter(function (g) { return g > Math.min(a, b) && g < Math.max(a, b); }).sort(function (p, q) { return (p - q) * (b - a); }).forEach(function (g) { var s = b > a ? 1 : -1; [[-8.5, 0], [-6, 1], [6, 1], [8.5, 0]].forEach(function (e) { var u = g + s * e[0], v = fest + innen * d * e[1]; P.push(achse ? [v, u] : [u, v]); }); });
  }
  ecke(x0, z0, 1, 1); quer(x0, x1, 0, z0, 1); ecke(x1, z0, -1, 1); quer(z0, z1, 1, x1, -1); ecke(x1, z1, -1, -1); quer(x1, x0, 0, z1, -1); ecke(x0, z1, 1, -1); quer(z1, z0, 1, x0, 1); if (gegen) P.reverse();
  for (k = 0; k < P.length; k++) { var a = P[(k + P.length - 1) % P.length], b = P[k], c = P[(k + 1) % P.length], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(1.4, l1 * .45, l2 * .45); for (var i = 0; i <= 5; i++) { var t = i / 5, A = (1 - t) * (1 - t) * r, B = t * t * r; Q.push({ x: b[0] + (a[0] - b[0]) / l1 * A + (c[0] - b[0]) / l2 * B, z: b[1] + (a[1] - b[1]) / l1 * A + (c[1] - b[1]) / l2 * B }); } }
  Q.forEach(function (p, i) { var q = Q[(i + 1) % Q.length]; p.s = per; p.l = Math.hypot(q.x - p.x, q.z - p.z); per += p.l; }); return { Q: Q, per: per, s: 0, i: 0 };
}
// Liegt der Punkt auf einem Fussgängerstreifen?
function aufStreifen(p) { var f = function (L, v) { return L.reduce(function (m, g) { return Math.min(m, Math.abs(v - g)); }, 1e9); }, a = f(GX, p.x), b = f(GZ, p.z); return b < 4.2 && a > 5.4 && a < 8 || a < 4.2 && b > 5.4 && b < 8; }
function wegPos(f, s) { s = (s % f.per + f.per) % f.per; var Q = f.Q, i = Q.length - 1; for (var k = 0; k < Q.length; k++) if (Q[k].s > s) { i = k - 1; break; } var p = Q[i], q = Q[(i + 1) % Q.length], t = p.l ? (s - p.s) / p.l : 0; return { x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t }; }
function backeFigur(r) { [r.hat, r.back, r.huefte].forEach(function (g) { if (g.children.length) bakeOhne(g); }); r.b.children.slice().forEach(function (c) { if (c.isGroup && c !== r.bogen) bakeOhne(c); }); }
function bakeOhne(g) { bake(g); g.traverse(function (m) { if (m.isMesh) m.frustumCulled = false; }); }
function zug(p) { var g = grp(p, 0, 0, 243); for (var k = 0; k < 4; k++) { var v = grp(g, k * 15.2, .55, 0), lok = k === 0 || k === 3; rb(v, 14.6, 3.3, 2.9, 0xd3121b, 0, 1.95, 0, .3, 'paint'); rb(v, 13.4, 1.05, 2.96, 0x23303c, 0, 2.45, 0, .08, 'glass'); bx(v, 14.2, .22, 2.98, 0xf4f4f4, 0, 1.45, 0, 'paint'); rb(v, 13.8, .3, 2.3, 0xb9c1c6, 0, 3.65, 0, .1, 'metal'); [-4.6, 4.6].forEach(function (x) { [-1, 1].forEach(function (s) { rb(v, 1.5, 2.3, .06, 0xf2f2f0, x, 1.75, s * 1.47, .03, 'paint'); rb(v, 1.1, 1, .08, 0x23303c, x, 2.3, s * 1.48, .03, 'glass'); }); }); if (lok) { var s2 = k ? 1 : -1; rb(v, .2, 1.3, 2.3, 0x23303c, s2 * 7.25, 2.5, 0, .08, 'glass'); [-.9, .9].forEach(function (z) { sp(v, .16, 0xfff6cc, s2 * 7.3, 1.2, z, 8, 'soft'); }); } [-5.2, -3.6, 3.6, 5.2].forEach(function (x) { [-.72, .72].forEach(function (z) { cy(v, .5, .5, .16, 0x3a4046, x, -.02, z, 16, 'metal').rotation.x = 1.5708; }); }); bx(v, 11, .5, 1.9, 0x23272b, 0, .2, 0); } bake(g); g.userData.x = -280; return g; }

// ---------------------------------------------------------------------- Bewegung in der Stadt (jedes Bild)
function weltStep(dt, t) {
  var w = WD, oo = w.owl.position, o = { x: oo.x - Math.sin(OW.hd) * HELD.off, z: oo.z + Math.cos(OW.hd) * HELD.off }, faehrt = OW.mv && w.imSpiel, folg = CAM.mode === 'follow', ch = w.cam.position.y; w.waves.offset.set(t * .012, t * .02); w.waves2.offset.set(t * .01, -t * .05);
  w.cars.forEach(function (c) { var dx = o.x - c.g.position.x, dz = o.z - c.g.position.z, d = Math.hypot(dx, dz), vor = -Math.sin(c.g.rotation.y) * dx - Math.cos(c.g.rotation.y) * dz, quer = Math.abs(Math.cos(c.g.rotation.y) * dx - Math.sin(c.g.rotation.y) * dz), brems = d < 10 && vor > 0 ? (quer < 1.6 ? 0 : .5) : 1; w.cars.forEach(function (e) { if (e === c) return; var ex = e.g.position.x - c.g.position.x, ez = e.g.position.z - c.g.position.z, ed = Math.hypot(ex, ez); if (ed < 11 && ed > .1 && angNah(c.g.rotation.y, e.g.rotation.y) && -Math.sin(c.g.rotation.y) * ex - Math.cos(c.g.rotation.y) * ez > ed * .7) brems = 0; });
    if (brems) w.geher.forEach(function (e) { if (!brems || !e.strf || Math.hypot(e.x - c.g.position.x, e.z - c.g.position.z) > 11) return; for (var v = 3; v < 8; v += 1) { var p = wegPos(c, c.s + v); if (Math.hypot(p.x - e.x, p.z - e.z) < 3.3) { brems = 0; return; } } }); // hält vor dem Fussgängerstreifen
    c.vv = (c.vv == null ? c.v : c.vv) + (c.v * brems - (c.vv == null ? c.v : c.vv)) * Math.min(1, dt * 4); c.s += dt * c.vv; var a = wegPos(c, c.s - 1.4), b = wegPos(c, c.s + 1.4); c.g.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2); c.g.rotation.y = Math.atan2(a.x - b.x, a.z - b.z); });
  w.bew.forEach(function (b) { b.g.position.y = b.y + Math.sin(t * 1.3 + b.ph) * .06; b.g.rotation.z = Math.sin(t * 1.1 + b.ph) * .03; });
  var zu = w.zug.userData; zu.t = (zu.t == null ? 20 : zu.t + dt) % 60; var zt = zu.t; w.zug.position.x = zt < 18 ? 66 - Math.pow(18 - zt, 2) * 1.35 : zt < 34 ? 66 : 66 + Math.pow(zt - 34, 2) * 1.1; w.zug.visible = w.zug.position.x < 620;
  // Menschen: nur in der Nähe zeigen und bewegen
  var nah = folg ? 85 : w.nah ? w.nah : ch < 90 ? 1e4 : 0;
  w.workers.forEach(function (a) { var r = a.r; r.g.getWorldPosition(P0()); var dx = o.x - PO.x, dz = o.z - PO.z, d = Math.hypot(dx, dz); r.hf.visible = (folg ? d : PO.distanceTo(w.cam.position)) < nah || nah > 1e3; if (!r.hf.visible) return; if (!folg && (LOOP.last + a.box) % 3) return;
    var zurEule = d < 19 && folg; r.mode = zurEule ? r.gruss : r.ruhe; var ziel = r.fest || !zurEule ? (r.fest ? r.basis - r.hf.rotation.y : Math.sin(t * .13 + r.ph) * .3) : Math.max(-1.1, Math.min(1.1, angd(Math.atan2(dx, dz), r.hf.rotation.y))); turn(r.g, ziel, dt * 3); if (r.geige) geigen(r, t); if (d < 60 || !folg) animP(r, t, dt); });
  w.geher.forEach(function (g) { var a = wegPos(g, g.s), r = g.r, d = Math.hypot(o.x - a.x, o.z - a.z), auf = aufStreifen(a), vorne = auf || aufStreifen(wegPos(g, g.s + 1)), zu = vorne && !auf && w.cars.some(function (c) { return aufWeg(c, g); }), warte = zu || vorne && !auf && (faehrt && d < 17 || w.cars.some(function (c) { return Math.hypot(c.g.position.x - a.x, c.g.position.z - a.z) < 12 && c.vv > 1; }));
    g.x = a.x; g.z = a.z; g.strf = vorne && !zu; if (!warte) g.s += dt * g.v; r.g.visible = d < nah; if (!r.g.visible) return; var b = wegPos(g, g.s + .6); r.g.position.set(a.x, 0, a.z); turn(r.g, Math.atan2(b.x - a.x, b.z - a.z), dt * 6); r.mode = warte ? 'idle' : 'walk'; if (d < 60 || !folg) animP(r, t, dt); });
  // Schatten: folgt der Eule, auf ganze Bildpunkte gerundet, damit die Ränder nicht flimmern
  var hl = folg ? 58 : Math.min(230, Math.max(70, ch * 1.05)), cx = folg ? o.x + Math.cos(OW.hd) * 18 : (CAM.look || o).x, cz = folg ? o.z + Math.sin(OW.hd) * 18 : (CAM.look || o).z, st = hl * 2 / 2048 * 16, c = w.sun.shadow.camera; cx = Math.round(cx / st) * st; cz = Math.round(cz / st) * st; hl = Math.round(hl / 10) * 10;
  if (c.right !== hl) { c.left = c.bottom = -hl; c.right = c.top = hl; c.updateProjectionMatrix(); } w.sun.target.position.set(cx, 0, cz); w.sun.position.set(cx - 150, 260, cz + 170); if (w.q < 3 && (LOOP.last % (folg ? 2 : 6) === 0 || w.snapS)) { w.ren.shadowMap.needsUpdate = true; w.snapS = 0; }
  w.scene.fog.near = 180 + ch * 1.6; w.scene.fog.far = 1300 + ch * 2.5; var nn = folg ? .6 : Math.max(1, ch * .1); if (w.cam.near !== nn) { w.cam.near = nn; w.cam.updateProjectionMatrix(); }
}
// Steht ein Auto auf dem Streifen, den der Fussgänger gleich betritt?
function aufWeg(c, g) { var P = c.g.position, r = c.g.rotation.y; if (Math.hypot(P.x - g.x, P.z - g.z) > 12) return false; for (var k = 0; k < 10; k++) { var p = wegPos(g, g.s + k), x = p.x - P.x, z = p.z - P.z; if (Math.abs(Math.sin(r) * x + Math.cos(r) * z) < 2.7 && Math.abs(Math.cos(r) * x - Math.sin(r) * z) < 1.4) return true; } return false; }
function angNah(a, b) { return Math.abs(angd(a, b)) < .6; }
var PO = null; function P0() { return PO = PO || V3(0, 0, 0); }
function geigen(r, t) { var k = r.k, s = Math.sin(t * 2.6) * .22, y = 2.42 * k; var u = .55 + s; y = 2.84 * k; r.halt[0][0].set(.5 - .62 * u, y - .16, .5 + .78 * u); r.bogen.position.set(.5 - .62 * s, y, .5 + .78 * s); r.bogen.rotation.set(0, .9, 0); }
// Läuft es auf einem älteren Gerät zu langsam, wird die Grafik schrittweise einfacher
var TQ = { n: 0, t: 0 }; function tuneQ(ms) { if (window.KEEPQ || document.hidden || ms > 500 || WD.q > 3) return; TQ.n++; TQ.t += ms; if (TQ.n < 70) return; var a = TQ.t / TQ.n; TQ.n = TQ.t = 0; if (a < 36) return; WD.q++; if (WD.q < 3) { WD.ren.setPixelRatio(Math.min(WD.pr, WD.q === 1 ? 1.1 : .8)); resize(); } else WD.sun.castShadow = false; }
