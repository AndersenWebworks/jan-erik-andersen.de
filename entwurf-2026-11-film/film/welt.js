// welt.js — Look und Welt des Films: Himmel, Boden, Papierstadt aus Quadern, Häuser mit Räumen (Hüllen mit Öffnungen), dazu die Materialien für alles, was in den Räumen steht.
// Palette, Stadt-Erzeugung und die beiden Papier-Shader stammen aus entwurf-2026-11-rohschnitt/welt.js (dort nach entwurf-2026-11-test-stadt/stadt.js); hier neu zusammengesetzt, der Ordner steht für sich.
// Keine Schattenkarten, kein Nachbearbeiten: Tonwert je Fläche aus ihrer Ausrichtung, Haarlinie in Tinte an den Kanten, Dunst in der Ferne.
import * as THREE from "three";

export const PAL = {
  himmelOben: "#7fb0ea", himmelHorizont: "#dbe9f8", dunstNah: "#eef5fc", dunstFern: "#dbe9f8", dunstVon: 30, dunstBis: 560,
  licht: "#f8fafd", lichtSeite: "#eef3fa", schatten: "#a9c6ea", boden: "#dfe9f5",
  hausBoden: "#fdfdff", hausDecke: "#e4ebf5", hausXp: "#eef2f9", hausXn: "#dde6f2", hausZp: "#f7f9fd", hausZn: "#d3deee",
  kante: "#2a3a55", kanteAlpha: .8, kanteBlass: [90, 280],
  lichtRichtung: [-.45, .8, .5], weichVon: -.08, weichBis: .28, tonSpreizung: .03,
  verdeckung: .38, verdeckungHoehe: 3, verdeckungFarbe: "#a9c6ea", bodenVerdeckung: .5,
  linien: { abstand: .9, alpha: .06, breite: .035, farbe: "#3d5f94" },
  papier: "#f5f8fd", tinte: "#2a3a55",
  rot: "#d40235"                                        // nur Punkt, Linie, Spur, Zeiger
};
const STADT = {
  x0: -272, z0: -164, nx: 44, nz: 42, raster: 12, strasse: 2.4, kachelnX: 6, kachelnZ: 6,
  seed: 20261118, mitte: [-40, 70], radius: 200, hMax: 30, anzahl: 15000,
  hausRand: 3.5, freiFlieger: [7, 6], freiKamera: [5, 4]
};

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const farbe = h => new THREE.Color(h);
const LDIR = new THREE.Vector3(...PAL.lichtRichtung).normalize();

const U = { hazeN: { value: farbe(PAL.dunstNah) }, hazeF: { value: farbe(PAL.dunstFern) }, fog: { value: new THREE.Vector2(PAL.dunstVon, PAL.dunstBis) }, dunst: { value: 1 }, linien: { value: 1 } };
const HAZE_U = () => ({ uHazeN: U.hazeN, uHazeF: U.hazeF, uFog: U.fog, uDunst: U.dunst });
const aus = { value: 0 };

// ---------- Shader ----------
const VS = `
  varying vec3 vW; varying vec3 vN; varying float vT;
  void main() {
    vec4 p = vec4(position, 1.0); vec3 n = normal; float t = 0.0;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      t = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
    #endif
    vec4 w = modelMatrix * p; vW = w.xyz; vN = mat3(modelMatrix) * n; vT = t;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const HAZE = `
  uniform vec3 uHazeN; uniform vec3 uHazeF; uniform vec2 uFog; uniform float uDunst;
  float dunstAnteil(vec3 wp) { return smoothstep(uFog.x, uFog.y, distance(wp, cameraPosition)) * uDunst; }
  vec3 dunst(vec3 c, float f) { return mix(c, mix(uHazeN, uHazeF, smoothstep(.2, 1.0, f)), f); }`;
// Stadt und Boden: Dach hell, Seite zur Sonne, abgewandte Seite im Blau; Stockwerklinien, Verdeckung am Fuß
const FS_PAPIER = HAZE + `
  uniform vec3 uLit; uniform vec3 uSide; uniform vec3 uShade; uniform vec3 uAOC; uniform vec3 uL; uniform vec2 uSoft; uniform vec2 uAO;
  uniform float uLines; uniform vec3 uLP; uniform vec3 uLineC; uniform float uVar; uniform vec4 uGrid; uniform vec2 uOrg; uniform vec2 uExt;
  varying vec3 vW; varying vec3 vN; varying float vT;
  void main() {
    vec3 n = normalize(vN);
    float li = smoothstep(uSoft.x, uSoft.y, dot(n, uL));
    float seite = 1.0 - step(.5, abs(n.y));
    vec3 c = mix(uShade, mix(uSide, uLit, step(.5, n.y)), li);
    c *= 1.0 + (vT - .5) * uVar * li;
    #ifdef GROUND
      vec2 u = vW.xz - uOrg;
      vec2 sd = abs(mod(u + .5 * uGrid.x, uGrid.x) - .5 * uGrid.x);
      vec2 k = smoothstep(0.0, .5 * uGrid.y, .5 * uGrid.y - sd);
      float inC = step(0.0, u.x) * step(u.x, uExt.x) * step(0.0, u.y) * step(u.y, uExt.y);
      c = mix(c, c * uAOC, (1.0 - max(k.x, k.y)) * inC * uAO.x);
    #else
      c = mix(c, c * uAOC, uAO.x * (1.0 - smoothstep(0.0, uAO.y, vW.y)) * seite);
      float fy = vW.y / uLP.x, fw = max(fwidth(fy), 1e-4);
      float ln = (1.0 - smoothstep(uLP.z, uLP.z + fw, abs(fract(fy + .5) - .5))) * (1.0 - smoothstep(.12, .45, fw));
      c = mix(c, uLineC, ln * uLP.y * uLines * seite * step(uLP.x * .5, vW.y));
    #endif
    c = dunst(c, dunstAnteil(vW));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
// Körper mit Haarlinie: Einheitsquader (Fuß auf y = 0), beliebig gedreht und skaliert. vL = Ort im Quader in Welteinheiten, daraus der Abstand zur nächsten Kante der Fläche.
const VS_KOERPER = `
  varying vec3 vW; varying vec3 vN; varying vec3 vNl; varying vec3 vL; varying vec3 vS;
  void main() {
    vec4 p = vec4(position, 1.0); vec3 n = normal; vec3 s = vec3(1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      s = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    #else
      s = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
    #endif
    vL = (position + vec3(.5, 0.0, .5)) * s; vS = s; vNl = normal;
    vec4 w = modelMatrix * p; vW = w.xyz; vN = mat3(modelMatrix) * n;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const KANTE = `
  float kante(vec3 nl, vec3 vL, vec3 vS) {
    vec3 an = abs(nl), d = min(vL, vS - vL);
    float e = an.x > .5 ? min(d.y, d.z) : (an.y > .5 ? min(d.x, d.z) : min(d.x, d.y));
    return 1.0 - smoothstep(.5, 1.5, e / max(fwidth(e), 1e-5));
  }`;
// Haus (außen und innen): Tonwert nur nach der Ausrichtung der Fläche in der Welt
const FS_HAUS = HAZE + KANTE + `
  uniform vec3 uTY0; uniform vec3 uTY1; uniform vec3 uTXp; uniform vec3 uTXn; uniform vec3 uTZp; uniform vec3 uTZn; uniform vec3 uInk; uniform vec3 uKante;
  varying vec3 vW; varying vec3 vN; varying vec3 vNl; varying vec3 vL; varying vec3 vS;
  void main() {
    vec3 n = normalize(vN), an = abs(n);
    vec3 c = an.y > .5 ? (n.y > 0.0 ? uTY0 : uTY1) : (an.x > an.z ? (n.x > 0.0 ? uTXp : uTXn) : (n.z > 0.0 ? uTZp : uTZn));
    float ln = kante(vNl, vL, vS) * uKante.x * (1.0 - smoothstep(uKante.y, uKante.z, distance(vW, cameraPosition)));
    c = mix(c, uInk, ln);
    c = dunst(c, dunstAnteil(vW));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
// Ding im Raum (Möbel, Gerät, Flieger): eine Papierfarbe, zur Sonne hell, abgewandt ins Blau; Haarlinie nur bei Quadern (KANTE)
const FS_DING = KANTE + `
  uniform vec3 uBase; uniform vec3 uL; uniform vec3 uInk; uniform float uKanteA;
  varying vec3 vW; varying vec3 vN; varying vec3 vNl; varying vec3 vL; varying vec3 vS;
  void main() {
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    float li = smoothstep(-.35, .75, dot(n, uL));
    vec3 c = mix(uBase * vec3(.80, .87, .97), uBase, li);
    #ifdef KANTE
      c = mix(c, uInk, kante(vNl, vL, vS) * uKanteA);
    #endif
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
// Bildfläche (Bildschirm, Titel, Blatt): Textur, die sich von oben nach unten (uQuer 0) oder von links nach rechts (uQuer 1) aufbaut; davor die Grundfarbe (alpha 0: nichts)
const FS_BILD = `
  uniform sampler2D map; uniform float uAn; uniform float uQuer; uniform vec4 uGrund; varying vec2 vUv;
  void main() {
    vec4 t = texture2D(map, vUv);
    float k = uQuer > .5 ? vUv.x : 1.0 - vUv.y, a = 1.0 - smoothstep(uAn * 1.06 - .06, uAn * 1.06, k);
    gl_FragColor = vec4(mix(uGrund.rgb, t.rgb, a), mix(uGrund.a, t.a, a));
    #include <colorspace_fragment>
  }`;

function papierMat(o) {
  return new THREE.ShaderMaterial({
    defines: o.boden ? { GROUND: 1 } : {}, vertexShader: VS, fragmentShader: FS_PAPIER,
    uniforms: { ...HAZE_U(), uLit: { value: farbe(o.lit) }, uSide: { value: farbe(o.side || o.lit) }, uShade: { value: farbe(o.shade || PAL.schatten) }, uAOC: { value: farbe(PAL.verdeckungFarbe) },
      uL: { value: LDIR }, uSoft: { value: new THREE.Vector2(PAL.weichVon, PAL.weichBis) }, uAO: { value: new THREE.Vector2(o.ao || 0, PAL.verdeckungHoehe) },
      uLines: o.linien ? U.linien : aus, uLP: { value: new THREE.Vector3(PAL.linien.abstand, PAL.linien.alpha, PAL.linien.breite) }, uLineC: { value: farbe(PAL.linien.farbe) },
      uVar: { value: o.var || 0 }, uGrid: { value: new THREE.Vector4(STADT.raster, STADT.strasse, 0, 0) },
      uOrg: { value: new THREE.Vector2(STADT.x0, STADT.z0) }, uExt: { value: new THREE.Vector2(STADT.nx * STADT.raster, STADT.nz * STADT.raster) } }
  });
}
const hausMat = () => new THREE.ShaderMaterial({
  vertexShader: VS_KOERPER, fragmentShader: FS_HAUS,
  uniforms: { ...HAZE_U(), uTY0: { value: farbe(PAL.hausBoden) }, uTY1: { value: farbe(PAL.hausDecke) }, uTXp: { value: farbe(PAL.hausXp) }, uTXn: { value: farbe(PAL.hausXn) }, uTZp: { value: farbe(PAL.hausZp) }, uTZn: { value: farbe(PAL.hausZn) },
    uInk: { value: farbe(PAL.kante) }, uKante: { value: new THREE.Vector3(PAL.kanteAlpha, PAL.kanteBlass[0], PAL.kanteBlass[1]) } }
});
// Material für Dinge. o.kante: Haarlinie (nur für den Einheitsquader boxGeo), o.beidseitig
export function dingMat(col, o = {}) {
  return new THREE.ShaderMaterial({
    defines: o.kante === false ? {} : { KANTE: 1 }, vertexShader: VS_KOERPER, fragmentShader: FS_DING, side: o.beidseitig ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: { uBase: { value: farbe(col) }, uL: { value: LDIR }, uInk: { value: farbe(PAL.kante) }, uKanteA: { value: o.kanteAlpha ?? .75 } }
  });
}
export function bildMat(map, o = {}) {
  const g = farbe(o.grund || "#eef1f6");
  return new THREE.ShaderMaterial({
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: FS_BILD,
    transparent: !!o.durchsichtig, depthWrite: !o.durchsichtig, side: o.beidseitig ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: { map: { value: map }, uAn: { value: o.an ?? 0 }, uQuer: { value: o.quer ? 1 : 0 }, uGrund: { value: new THREE.Vector4(g.r, g.g, g.b, o.durchsichtig ? 0 : 1) } }
  });
}
export const boxGeo = (() => { let g; return () => g || (g = (() => { const b = new THREE.BoxGeometry(1, 1, 1); b.deleteAttribute("uv"); return b.translate(0, .5, 0); })()); })();
// Quader in eine Gruppe stellen: Mitte der Grundfläche [x, y0, z], Maße [b, h, t]
export function kasten(eltern, mitte, mass, mat) {
  const m = new THREE.Mesh(boxGeo(), mat); m.position.set(mitte[0], mitte[1], mitte[2]); m.scale.set(mass[0], mass[1], mass[2]); eltern.add(m); return m;
}

function mesheBauen(liste, geo, mat) {
  const m = new THREE.InstancedMesh(geo, mat, liste.length), M = new THREE.Matrix4(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  liste.forEach((q, i) => {
    M.makeScale(q[3], q[4], q[5]); M.setPosition(q[0], q[1], q[2]); m.setMatrixAt(i, M);
    lo[0] = Math.min(lo[0], q[0] - q[3] / 2); hi[0] = Math.max(hi[0], q[0] + q[3] / 2); lo[1] = Math.min(lo[1], q[1]); hi[1] = Math.max(hi[1], q[1] + q[4]);
    lo[2] = Math.min(lo[2], q[2] - q[5] / 2); hi[2] = Math.max(hi[2], q[2] + q[5] / 2);
  });
  const c = new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
  m.boundingSphere = new THREE.Sphere(c, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
  m.instanceMatrix.needsUpdate = true; return m;
}

// ---------- Die Stadt (deterministisch) ----------
function generieren(k) {
  const S = STADT, rng = mulberry32(S.seed), out = [];
  const dichte = (x, z) => Math.max(.12, Math.exp(-(((x - S.mitte[0]) ** 2 + (z - S.mitte[1]) ** 2) / S.radius ** 2)));
  const add = (x0, z0, x1, z1, y0, h, frei) => out.push([(x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, frei]);
  const hoehe = dens => { const r = rng(); return r < .62 - dens * .22 ? 1 + rng() * 3 : r < .93 - dens * .06 ? 4 + rng() * 6 : 10 + Math.pow(rng(), 1.5) * 20 * (.5 + .5 * dens); };
  const teilen = (x0, z0, x1, z1, n, f) => {
    if (n <= 1 || Math.max(x1 - x0, z1 - z0) < 3.2) return f(x0, z0, x1, z1);
    const n1 = clamp(Math.round(n * (.36 + .28 * rng())), 1, n - 1), r = clamp(n1 / n + (rng() - .5) * .12, .28, .72);
    if (x1 - x0 >= z1 - z0) { const xm = x0 + (x1 - x0) * r; teilen(x0, z0, xm, z1, n1, f); teilen(xm, z0, x1, z1, n - n1, f); }
    else { const zm = z0 + (z1 - z0) * r; teilen(x0, z0, x1, zm, n1, f); teilen(x0, zm, x1, z1, n - n1, f); }
  };
  for (let j = 0; j < S.nz; j++) for (let i = 0; i < S.nx; i++) {
    const x0 = S.x0 + i * S.raster + S.strasse / 2, z0 = S.z0 + j * S.raster + S.strasse / 2, x1 = x0 + S.raster - S.strasse, z1 = z0 + S.raster - S.strasse;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dens = dichte(cx, cz), r1 = rng(), r2 = rng();
    if (r1 > clamp(.22 + dens * 1.15, 0, 1)) continue;
    if (dens > .35 && r2 < .07) {
      const po = 2 + rng() * 2, tw = (x1 - x0) * (.5 + .2 * rng()), th = 9 + rng() * 14 * (.6 + .4 * dens);
      add(x0 + .15, z0 + .15, x1 - .15, z1 - .15, 0, po, 0);
      const tx = cx - tw / 2 + (rng() - .5), tz = cz - tw / 2 + (rng() - .5); add(tx, tz, tx + tw, tz + tw, po, th, 0);
      if (rng() < .6) { const sw = tw * .55; add(cx - sw / 2, cz - sw / 2, cx + sw / 2, cz + sw / 2, po + th, 2 + rng() * 2.5, 0); }
      continue;
    }
    const bh = .7 + .6 * rng(), nl = clamp(Math.round(k * Math.pow(dens, 1.3) * (.6 + .8 * rng())), 1, 50);
    teilen(x0, z0, x1, z1, nl, (a0, b0, a1, b1) => {
      const g = () => .07 + .13 * rng(); let p0 = a0 + g(), p1 = a1 - g(), q0 = b0 + g(), q1 = b1 - g();
      if (p1 - p0 < .7 || q1 - q0 < .7) { p0 = a0; p1 = a1; q0 = b0; q1 = b1; }
      const w = p1 - p0, d = q1 - q0, area = w * d;
      const h = Math.min(hoehe(dens) * bh, 2 + 3 * Math.sqrt(area), S.hMax);
      if (h < .6) return;
      add(p0, q0, p1, q1, 0, h, 0);
      if (area >= 3 && h >= 3 && rng() < .28 + (h > 8 ? .25 : 0)) {
        const f = .4 + .3 * rng(), aw = w * f, ad = d * f, ax = p0 + (w - aw) * (.15 + .7 * rng()), az = q0 + (d - ad) * (.15 + .7 * rng());
        const ah = .7 + rng() * Math.min(3, h * (h > 10 ? .25 : .35));
        if (ah > .3) add(ax, az, ax + aw, az + ad, h, ah, 1);
      }
    });
  }
  return out;
}
function stadtFuer(ziel) {
  let k = ziel / 190, out = generieren(k);
  for (let it = 0; it < 8 && Math.abs(out.length - ziel) > ziel * .012; it++) { k *= Math.pow(ziel / out.length, .9); out = generieren(k); }
  const rng = mulberry32(STADT.seed ^ 0x5bd1e995);
  while (out.length > ziel) {
    let i = Math.floor(rng() * out.length), n = 0; while (!out[i][6] && n++ < out.length) i = (i + 1) % out.length;
    if (!out[i][6]) break;
    out[i] = out[out.length - 1]; out.pop();
  }
  return out;
}
// Luftraum: Quader unter den Häusern entfallen; unter dem Weg des Fliegers, unter der Kamera und in der Sichtlinie werden sie gekappt.
// proben: [{ f: [x, y, z] }] Flieger, [{ k: [x, y, z] }] Kamera und Sichtlinie
function stadtFreiRaeumen(daten, fuesse, proben) {
  const S = STADT, [fs, fh] = S.freiFlieger, [ks, kh] = S.freiKamera, out = [];
  for (let q of daten) {
    const x0 = q[0] - q[3] / 2, x1 = q[0] + q[3] / 2, z0 = q[2] - q[5] / 2, z1 = q[2] + q[5] / 2;
    if (fuesse.some(f => x0 < f[2] + S.hausRand && x1 > f[0] - S.hausRand && z0 < f[3] + S.hausRand && z1 > f[1] - S.hausRand)) continue;
    let cap = 1e9;
    for (const p of proben) {
      const v = p.f || p.k, s = p.f ? fs : ks, h = p.f ? fh : kh;
      if (v[0] > x0 - s && v[0] < x1 + s && v[2] > z0 - s && v[2] < z1 + s) cap = Math.min(cap, v[1] - h);
    }
    if (cap < q[1] + q[4]) { if (cap - q[1] < .6) continue; q = q.slice(); q[4] = cap - q[1]; }
    out.push(q);
  }
  return out;
}

// ---------- Häuser: Hülle eines Raums als Quader [x0, y0, z0, x1, y1, z1] im Maß des Raums (y = 0 Fußboden) ----------
// R: { bx, bz: halbe Innenmaße, h: Raumhöhe, F: Höhe des Fußbodens über der Straße, w: Wandstärke, vorn / links / rechts: Öffnung [a0, a1, y0, y1] (a = x bei vorn, z bei links und rechts), aufsatz: Quader auf dem Dach }
export function raumHuelle(R) {
  const { bx, bz, h, F, w = 1 } = R, T = h + w, q = [];
  q.push([-bx - w, -F, -bz - w, bx + w, 0, bz + w]);                       // Sockel bis zur Straße; seine Oberseite ist der Fußboden
  q.push([-bx - w, 0, -bz - w, bx + w, T, -bz]);                           // Rückwand
  q.push([-bx, h, -bz, bx, T, bz]);                                        // Decke
  const wand = (o, a0, a1, mk) => {                                        // Wand von a0 bis a1 mit Öffnung o
    if (!o) return q.push(mk(a0, a1, 0, T));
    q.push(mk(a0, o[0], 0, T), mk(o[1], a1, 0, T), mk(o[0], o[1], o[3], T));
    if (o[2] > 0) q.push(mk(o[0], o[1], 0, o[2]));
  };
  wand(R.vorn, -bx - w, bx + w, (a, b, y0, y1) => [a, y0, bz, b, y1, bz + w]);
  wand(R.links, -bz, bz, (a, b, y0, y1) => [-bx - w, y0, a, -bx, y1, b]);
  wand(R.rechts, -bz, bz, (a, b, y0, y1) => [bx, y0, a, bx + w, y1, b]);
  if (R.aufsatz) q.push(R.aufsatz);
  return q.filter(a => a[3] - a[0] > 1e-6 && a[4] - a[1] > 1e-6 && a[5] - a[2] > 1e-6);
}
export const RAEUME = {
  buero: { bx: 8, bz: 5, h: 8, F: 18, rechts: [-4, 3.5, 1.2, 7], aufsatz: [-5, 9, -3, 2, 12, 3] },
  haus1: { bx: 11, bz: 7, h: 9.5, F: 14, vorn: [-7, 7, 0, 8.2], links: [-1, 5, 1.5, 7.5], aufsatz: [-6, 10.5, -5, 5, 13.5, 3] },
  haus2: { bx: 9, bz: 6, h: 8, F: 10, vorn: [-5, 5, 0, 6.5], aufsatz: [-4, 9, -4, 3, 11, 2] }
};

// ---------- Aufbau ----------
// ORTE: Räume mit pos und dreh (einstellungen.js). proben: Luftraum, den die Stadt frei lässt.
export function weltBauen(renderer, ORTE, proben) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 16 / 9, .1, 1500);
  renderer.setClearColor(PAL.himmelHorizont);

  const himmel = new THREE.Mesh(new THREE.BoxGeometry(1000, 1000, 1000), new THREE.ShaderMaterial({
    uniforms: { uF: U.hazeF, uOben: { value: farbe(PAL.himmelOben) } }, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 uF; uniform vec3 uOben; varying vec3 vD;
      void main() {
        vec3 d = normalize(vD);
        vec3 c = mix(uF, uOben, 1.0 - exp(-max(d.y, 0.0) * 3.2));
        c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.0;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`
  }));
  himmel.renderOrder = -10; himmel.frustumCulled = false; scene.add(himmel);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200).rotateX(-Math.PI / 2), papierMat({ lit: PAL.boden, boden: true, ao: PAL.bodenVerdeckung })));

  // Räume: je eine Gruppe am Ort, darin die Hülle; die Dinge stellt dinge.js hinein
  const raeume = {}, fuesse = [], hm = hausMat();
  for (const [name, R] of Object.entries(RAEUME)) {
    const O = ORTE[name], g = new THREE.Group(); g.position.set(...O.pos); g.rotation.y = O.dreh * Math.PI / 180; g.updateMatrixWorld(true); scene.add(g);
    for (const a of raumHuelle(R)) kasten(g, [(a[0] + a[3]) / 2, a[1], (a[2] + a[5]) / 2], [a[3] - a[0], a[4] - a[1], a[5] - a[2]], hm);
    const e = [[-R.bx - 1, -R.bz - 1], [R.bx + 1, -R.bz - 1], [R.bx + 1, R.bz + 1], [-R.bx - 1, R.bz + 1]].map(p => new THREE.Vector3(p[0], 0, p[1]).applyMatrix4(g.matrixWorld));
    fuesse.push([Math.min(...e.map(v => v.x)), Math.min(...e.map(v => v.z)), Math.max(...e.map(v => v.x)), Math.max(...e.map(v => v.z))]);
    raeume[name] = g;
  }

  // Stadt
  const roh = stadtFuer(STADT.anzahl), daten = stadtFreiRaeumen(roh, fuesse, proben);
  const stadtMat = papierMat({ lit: PAL.licht, side: PAL.lichtSeite, ao: PAL.verdeckung, linien: true, var: PAL.tonSpreizung });
  const kw = STADT.nx * STADT.raster / STADT.kachelnX, kz = STADT.nz * STADT.raster / STADT.kachelnZ, kacheln = Array.from({ length: STADT.kachelnX * STADT.kachelnZ }, () => []);
  for (const q of daten) kacheln[clamp(Math.floor((q[2] - STADT.z0) / kz), 0, STADT.kachelnZ - 1) * STADT.kachelnX + clamp(Math.floor((q[0] - STADT.x0) / kw), 0, STADT.kachelnX - 1)].push(q);
  const geo = boxGeo().clone();
  for (const liste of kacheln) if (liste.length) scene.add(mesheBauen(liste, geo, stadtMat));

  return { scene, cam, himmel, raeume, instanzen: { stadt: daten.length, roh: roh.length } };
}
