// welt.js — Welt des Rohschnitts: weiß-blaue Papierstadt aus Quadern (InstancedMesh in Kacheln), zehn Häuser mit Räumen (Platzhalter), Papierflieger mit roter Spur.
// Look und Stadt nach entwurf-2026-11-test-stadt/stadt.js (Palette, Shader, Erzeugung der Quader), neu geschrieben für den Rohschnitt.
// Keine Texturen für die Stadt, keine Schattenkarten. Einzige Texturen: die Tafeln (Canvas) in den Räumen.
import * as THREE from "three";

// ---------- Stellschrauben: Look (alle Farben als Hex) ----------
const PAL = {
  himmelOben: "#7fb0ea", himmelHorizont: "#dbe9f8",    // Himmelsverlauf; der Horizont ist zugleich die ferne Dunstfarbe
  dunstNah: "#eef5fc", dunstFern: "#dbe9f8",           // Dunst in der mittleren und in der weiten Ferne
  dunstVon: 30, dunstBis: 560,                         // Abstand zur Kamera, ab dem der Dunst einsetzt / bei dem alles im Himmel verschwindet
  licht: "#f8fafd", lichtSeite: "#eef3fa", schatten: "#a9c6ea",   // Dach, Seite zur Sonne, Seite von der Sonne abgewandt
  boden: "#dfe9f5",
  // Häuser (außen und innen): Papier-Tonwerte je Ausrichtung der Fläche, alle deutlich heller als der Himmel; dazu Haarlinien in Tinte an allen Kanten der Quader (Raumecken, Öffnungen)
  hausBoden: "#fdfdff", hausDecke: "#e4ebf5", hausXp: "#eef2f9", hausXn: "#dde6f2", hausZp: "#f7f9fd", hausZn: "#d3deee",
  hausKante: "#2a3a55", hausKanteAlpha: .8, hausKanteBlass: [90, 280],   // Kantenlinie: Deckkraft; Abstand zur Kamera, ab dem sie ausblendet / ganz weg ist
  motiv: "#c5c9d1", motivSeite: "#b3b8c2", motivSchatten: "#8c93a1",   // graue Kästen
  karte: "#fdfdff", kartenRahmen: "#9fb3d3",           // kleine leere Tafeln
  tafelPapier: "#fbfcfe", tafelRahmen: "#c9d5e8", tafelTinte: "#1d2a44",
  tinte: "#2a3a55",                                    // Haarlinie am Flieger
  lichtRichtung: [-.45, .8, .5], weichVon: -.08, weichBis: .28, tonSpreizung: .03,
  verdeckung: .38, verdeckungHoehe: 3, verdeckungFarbe: "#a9c6ea", bodenVerdeckung: .5,
  linien: { abstand: .9, alpha: .06, breite: .035, farbe: "#3d5f94" },   // Fassadenlinien
  rot: "#d40235"                                       // Spur des Fliegers. Rot kommt sonst nirgends vor.
};
// ---------- Stellschrauben: Form der Stadt ----------
const STADT = {
  x0: -120, z0: -96, nx: 36, nz: 25, raster: 12, strasse: 2.4,   // Ecke, Zahl der Blöcke, Abstand der Straßenmitten, Straßenbreite
  kachelnX: 6, kachelnZ: 4,                                      // Kacheln, je ein eigenes InstancedMesh (Frustum Culling)
  seed: 20261113, mitte: [92, 50], radius: 150,                  // Zufallssaat; Mitte und Radius der dichten Mitte
  hMax: 30, anzahl: 11000,                                       // höchste Häuser; Zahl der Quader
  hausRand: 2.5,                                                 // Abstand der Stadt zu den Häusern
  freiFlieger: [6, 4.5], freiKamera: [5, 4]                      // Luftraum: seitlicher Abstand, Höhenabstand unter dem Weg
};
// Papierflieger: Größe (Faktor zur Vorlage). Rote Spur: feine Linie mit fester Breite am Bildschirm (spurPixel bei 720 Zeilen), Länge = Flugweg einer Sekunde, höchstens spurMax Einheiten,
// läuft zum Ende aus; sie endet vor spurNah Einheiten Abstand zur Kamera (reicht nie bis an die Kamera).
const FLIEGER = { gross: 2, spurPixel: 2.5, spurSekunden: 1, spurMax: 8, spurMin: 2, spurPunkte: 24, spurHeck: 1.4, spurNah: 4 };
const TAFEL = { px: 1536 };                                                                    // Breite der Tafel-Textur in Pixeln

// ---------- Hilfen ----------
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const farbe = h => new THREE.Color(h);
const LDIR = new THREE.Vector3(...PAL.lichtRichtung).normalize();

// ---------- Gemeinsame Uniforms ----------
const U = { hazeN: { value: farbe(PAL.dunstNah) }, hazeF: { value: farbe(PAL.dunstFern) }, fog: { value: new THREE.Vector2(PAL.dunstVon, PAL.dunstBis) }, dunst: { value: 1 }, linien: { value: 1 } };
const aus = { value: 0 };

// ---------- Shader ----------
// Alle Körper sind achsparallele Quader (nur Skalierung und Verschiebung): die Weltnormale ergibt sich aus mat3(instanceMatrix) * normal.
const VS = `
  varying vec3 vW; varying vec3 vN; varying float vT;
  void main() {
    vec4 p = vec4(position, 1.0); vec3 n = normal; float t = 0.0;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      t = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);   // Streuwert je Instanz
    #endif
    vec4 w = modelMatrix * p; vW = w.xyz; vN = mat3(modelMatrix) * n; vT = t;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const HAZE = `
  uniform vec3 uHazeN; uniform vec3 uHazeF; uniform vec2 uFog; uniform float uDunst;
  float dunstAnteil(vec3 wp) { return smoothstep(uFog.x, uFog.y, distance(wp, cameraPosition)) * uDunst; }
  vec3 dunst(vec3 c, float f) { return mix(c, mix(uHazeN, uHazeF, smoothstep(.2, 1.0, f)), f); }`;
const FS_PAPIER = HAZE + `
  uniform vec3 uLit; uniform vec3 uSide; uniform vec3 uShade; uniform vec3 uAOC; uniform vec3 uL; uniform vec2 uSoft; uniform vec2 uAO;
  uniform float uLines; uniform vec3 uLP; uniform vec3 uLineC; uniform float uVar; uniform vec4 uGrid; uniform vec2 uOrg; uniform vec2 uExt;
  varying vec3 vW; varying vec3 vN; varying float vT;
  void main() {
    vec3 n = normalize(vN);
    float li = smoothstep(uSoft.x, uSoft.y, dot(n, uL));              // 1 = Lichtseite, 0 = von der Sonne abgewandt
    float seite = 1.0 - step(.5, abs(n.y));
    vec3 c = mix(uShade, mix(uSide, uLit, step(.5, n.y)), li);         // Dach: uLit, Seite zur Sonne: uSide, Rest: uShade
    c *= 1.0 + (vT - .5) * uVar * li;
    #ifdef GROUND
      vec2 u = vW.xz - uOrg;
      vec2 sd = abs(mod(u + .5 * uGrid.x, uGrid.x) - .5 * uGrid.x);   // Abstand zur nächsten Straßenmitte
      vec2 k = smoothstep(0.0, .5 * uGrid.y, .5 * uGrid.y - sd);      // 1 in der Straßenmitte, 0 an der Kante und unter den Blöcken
      float inC = step(0.0, u.x) * step(u.x, uExt.x) * step(0.0, u.y) * step(u.y, uExt.y);
      c = mix(c, c * uAOC, (1.0 - max(k.x, k.y)) * inC * uAO.x);
    #else
      c = mix(c, c * uAOC, uAO.x * (1.0 - smoothstep(0.0, uAO.y, vW.y)) * seite);
      float fy = vW.y / uLP.x, fw = max(fwidth(fy), 1e-4);             // Stockwerklinien, fwidth blendet sie vor dem Flimmern aus
      float ln = (1.0 - smoothstep(uLP.z, uLP.z + fw, abs(fract(fy + .5) - .5))) * (1.0 - smoothstep(.12, .45, fw));
      c = mix(c, uLineC, ln * uLP.y * uLines * seite * step(uLP.x * .5, vW.y));
    #endif
    c = dunst(c, dunstAnteil(vW));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
const FS_FLACH = HAZE + `
  uniform vec3 uCol; varying vec3 vW; varying vec3 vN; varying float vT;
  void main() {
    vec3 c = dunst(uCol, dunstAnteil(vW));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
// Haus: Tonwert nur nach der Ausrichtung der Fläche (Boden, Decke, vier Wandrichtungen), Haarlinie an allen Quaderkanten (feste Breite am Bildschirm, aus dem Abstand zur Kante)
const VS_HAUS = `
  varying vec3 vW; varying vec3 vN; varying vec3 vL; varying vec3 vS;
  void main() {
    vec4 p = vec4(position, 1.0); vec3 n = normal; vec3 s = vec3(1.0);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      s = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    #endif
    vL = (position + vec3(.5, 0.0, .5)) * s; vS = s;   // Ort im Quader in Welteinheiten (Einheitsquader: x, z von −.5 bis .5, y von 0 bis 1)
    vec4 w = modelMatrix * p; vW = w.xyz; vN = mat3(modelMatrix) * n;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FS_HAUS = HAZE + `
  uniform vec3 uTY0; uniform vec3 uTY1; uniform vec3 uTXp; uniform vec3 uTXn; uniform vec3 uTZp; uniform vec3 uTZn; uniform vec3 uInk; uniform vec3 uKante;
  varying vec3 vW; varying vec3 vN; varying vec3 vL; varying vec3 vS;
  void main() {
    vec3 n = normalize(vN), an = abs(n);
    vec3 c = an.y > .5 ? (n.y > 0.0 ? uTY0 : uTY1) : (an.x > an.z ? (n.x > 0.0 ? uTXp : uTXn) : (n.z > 0.0 ? uTZp : uTZn));
    vec3 d = min(vL, vS - vL);                                           // Abstand zu den beiden Gegenflächen je Achse
    float e = an.x > .5 ? min(d.y, d.z) : (an.y > .5 ? min(d.x, d.z) : min(d.x, d.y));   // Abstand zur nächsten Kante dieser Fläche
    float ep = e / max(fwidth(e), 1e-5);                                 // in Pixeln
    float ln = (1.0 - smoothstep(.5, 1.5, ep)) * uKante.x * (1.0 - smoothstep(uKante.y, uKante.z, distance(vW, cameraPosition)));
    c = mix(c, uInk, ln);
    c = dunst(c, dunstAnteil(vW));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
const hausMat = () => new THREE.ShaderMaterial({
  vertexShader: VS_HAUS, fragmentShader: FS_HAUS,
  uniforms: { ...HAZE_U(), uTY0: { value: farbe(PAL.hausBoden) }, uTY1: { value: farbe(PAL.hausDecke) }, uTXp: { value: farbe(PAL.hausXp) }, uTXn: { value: farbe(PAL.hausXn) }, uTZp: { value: farbe(PAL.hausZp) }, uTZn: { value: farbe(PAL.hausZn) },
    uInk: { value: farbe(PAL.hausKante) }, uKante: { value: new THREE.Vector3(PAL.hausKanteAlpha, PAL.hausKanteBlass[0], PAL.hausKanteBlass[1]) } }
});
const HAZE_U = () => ({ uHazeN: U.hazeN, uHazeF: U.hazeF, uFog: U.fog, uDunst: U.dunst });

// Papiermaterial. o: lit (Dach), side (Seite zur Sonne), shade (abgewandte Seite), ao (Verdeckungsstärke), linien (Fassadenlinien), var (Streuung), boden (Boden mit Straßenkanten)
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
const flachMat = col => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS_FLACH, side: THREE.DoubleSide, uniforms: { ...HAZE_U(), uCol: { value: farbe(col) } } });
const boxGeo = () => { const g = new THREE.BoxGeometry(1, 1, 1); g.deleteAttribute("uv"); return g.translate(0, .5, 0); };   // Einheitsquader, Fuß auf y = 0

// Quader [x, y0, z, w, h, d, …] → InstancedMesh mit genauer Hüllkugel (für das Frustum Culling)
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
const aabbZuQuader = a => [(a[0] + a[3]) / 2, a[1], (a[2] + a[5]) / 2, a[3] - a[0], a[4] - a[1], a[5] - a[2]];

// ---------- Die Stadt: Erzeugung (rein rechnend, deterministisch) ----------
// Ein Eintrag = Quader [x, y0, z, w, h, d, frei]; frei = 1: darf beim Abgleich auf die Zielzahl entfallen (nur Aufsätze).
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
    if (r1 > clamp(.22 + dens * 1.15, 0, 1)) continue;                                    // Block bleibt leer (Platz), nach außen häufiger
    if (dens > .35 && r2 < .07) {                                                          // Turmblock: Podest, Turm, Stufe
      const po = 2 + rng() * 2, tw = (x1 - x0) * (.5 + .2 * rng()), th = 9 + rng() * 14 * (.6 + .4 * dens);
      add(x0 + .15, z0 + .15, x1 - .15, z1 - .15, 0, po, 0);
      const tx = cx - tw / 2 + (rng() - .5), tz = cz - tw / 2 + (rng() - .5); add(tx, tz, tx + tw, tz + tw, po, th, 0);
      if (rng() < .6) { const sw = tw * .55; add(cx - sw / 2, cz - sw / 2, cx + sw / 2, cz + sw / 2, po + th, 2 + rng() * 2.5, 0); }
      continue;
    }
    const bh = .7 + .6 * rng(), nl = clamp(Math.round(k * Math.pow(dens, 1.3) * (.6 + .8 * rng())), 1, 50);
    teilen(x0, z0, x1, z1, nl, (a0, b0, a1, b1) => {                                       // ein Grundstück
      const g = () => .07 + .13 * rng(); let p0 = a0 + g(), p1 = a1 - g(), q0 = b0 + g(), q1 = b1 - g();
      if (p1 - p0 < .7 || q1 - q0 < .7) { p0 = a0; p1 = a1; q0 = b0; q1 = b1; }
      const w = p1 - p0, d = q1 - q0, area = w * d;
      const h = Math.min(hoehe(dens) * bh, 2 + 3 * Math.sqrt(area), S.hMax);
      if (h < .6) return;
      add(p0, q0, p1, q1, 0, h, 0);
      if (area >= 3 && h >= 3 && rng() < .28 + (h > 8 ? .25 : 0)) {                        // Aufsatz: zweiter, kleinerer Quader auf dem Dach
        const f = .4 + .3 * rng(), aw = w * f, ad = d * f, ax = p0 + (w - aw) * (.15 + .7 * rng()), az = q0 + (d - ad) * (.15 + .7 * rng());
        const ah = Math.min(.7 + rng() * Math.min(3, h * (h > 10 ? .25 : .35)), 1e9);
        if (ah > .3) add(ax, az, ax + aw, az + ad, h, ah, 1);
      }
    });
  }
  return out;
}
function stadtFuer(ziel) {   // Dichte k so nachstellen, dass die Instanzzahl nahe am Ziel liegt, dann überzählige Aufsätze streichen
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
// Luftraum: Quader unter den Häusern entfallen; unter dem Weg des Fliegers und der Kamera werden Quader gekappt (oder entfallen)
function stadtFreiRaeumen(daten, haeuser, proben) {
  const S = STADT, n = proben.length, fx = new Float32Array(n), fy = new Float32Array(n), fz = new Float32Array(n), kx = new Float32Array(n), ky = new Float32Array(n), kz = new Float32Array(n);
  proben.forEach((p, i) => { fx[i] = p.f[0]; fy[i] = p.f[1]; fz[i] = p.f[2]; kx[i] = p.k[0]; ky[i] = p.k[1]; kz[i] = p.k[2]; });
  const [fs, fh] = S.freiFlieger, [ks, kh] = S.freiKamera, out = [];
  for (let q of daten) {
    const x0 = q[0] - q[3] / 2, x1 = q[0] + q[3] / 2, z0 = q[2] - q[5] / 2, z1 = q[2] + q[5] / 2;
    if (haeuser.some(h => x0 < h.fuss[3] + S.hausRand && x1 > h.fuss[0] - S.hausRand && z0 < h.fuss[5] + S.hausRand && z1 > h.fuss[2] - S.hausRand)) continue;
    let cap = 1e9;
    for (let i = 0; i < n; i++) {
      if (fx[i] > x0 - fs && fx[i] < x1 + fs && fz[i] > z0 - fs && fz[i] < z1 + fs) cap = Math.min(cap, fy[i] - fh);
      if (kx[i] > x0 - ks && kx[i] < x1 + ks && kz[i] > z0 - ks && kz[i] < z1 + ks) cap = Math.min(cap, ky[i] - kh);
    }
    if (cap < q[4]) { if (cap < .6) continue; q = q.slice(); q[4] = cap; }
    out.push(q);
  }
  return out;
}

// ---------- Tafel: Platzhaltertext auf Papier, dunkle Schrift ----------
function tafelTextur(text, b, h, aniso) {
  const W = TAFEL.px, Hc = Math.round(W * h / b), cv = document.createElement("canvas"); cv.width = W; cv.height = Hc;
  const g = cv.getContext("2d"), teile = text.split(" · "), titel = teile[0], rest = teile.slice(1);
  g.fillStyle = PAL.tafelPapier; g.fillRect(0, 0, W, Hc);
  g.strokeStyle = PAL.tafelTinte; g.lineWidth = Math.round(W / 220); g.strokeRect(g.lineWidth * 2.5, g.lineWidth * 2.5, W - g.lineWidth * 5, Hc - g.lineWidth * 5);
  const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
  const passend = (s, gew, maxPx, maxBreite) => { let px = maxPx; g.font = `${gew} ${px}px ${FONT}`; while (g.measureText(s).width > maxBreite && px > 12) { px -= 2; g.font = `${gew} ${px}px ${FONT}`; } return px; };
  const zeilen = [[titel, "700", Hc * .27, 1], ...rest.map(s => [s, "400", Hc * .12, .7])];
  const px = zeilen.map(z => passend(z[0], z[1], z[2], W * .86)), gesamt = px.reduce((a, p, i) => a + p * (i ? 1.45 : 1.2), 0);
  let y = (Hc - gesamt) / 2; g.fillStyle = PAL.tafelTinte; g.textAlign = "center"; g.textBaseline = "top";
  zeilen.forEach((z, i) => { g.font = `${z[1]} ${px[i]}px ${FONT}`; g.globalAlpha = z[3]; g.fillText(z[0], W / 2, y); g.globalAlpha = 1; y += px[i] * (i ? 1.45 : 1.2); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t;
}

// ---------- Aufbau ----------
export function weltBauen(B, D, renderer) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 16 / 9, .3, 1500), H = B.haeuser;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  renderer.setClearColor(PAL.himmelHorizont);

  // Himmel: Würfel um die Kamera, Verlauf vom Horizont nach oben ins Blau, leichtes Rauschen gegen Streifen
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

  // Boden
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200).rotateX(-Math.PI / 2), papierMat({ lit: PAL.boden, boden: true, ao: PAL.bodenVerdeckung })));

  // Stadt: Quader erzeugen, unter Häusern und Wegen räumen, in Kacheln verteilen
  const geo = boxGeo();
  const roh = stadtFuer(STADT.anzahl), daten = stadtFreiRaeumen(roh, H, B.proben(.1));
  const stadtMat = papierMat({ lit: PAL.licht, side: PAL.lichtSeite, ao: PAL.verdeckung, linien: true, var: PAL.tonSpreizung });
  const kw = STADT.nx * STADT.raster / STADT.kachelnX, kz = STADT.nz * STADT.raster / STADT.kachelnZ, kacheln = Array.from({ length: STADT.kachelnX * STADT.kachelnZ }, () => []);
  for (const q of daten) kacheln[clamp(Math.floor((q[2] - STADT.z0) / kz), 0, STADT.kachelnZ - 1) * STADT.kachelnX + clamp(Math.floor((q[0] - STADT.x0) / kw), 0, STADT.kachelnX - 1)].push(q);
  const stadtGruppe = new THREE.Group();
  for (const liste of kacheln) if (liste.length) stadtGruppe.add(mesheBauen(liste, geo, stadtMat));
  scene.add(stadtGruppe);

  // Häuser: alle Hüllen (Turm, Wände mit Öffnungen, Decke) in einem InstancedMesh
  const huellen = []; H.forEach(h => h.huelle.forEach(a => huellen.push(aabbZuQuader(a))));
  const hausMesh = mesheBauen(huellen, geo, hausMat()); scene.add(hausMesh);

  // Innenräume: Motiv (graue Quader), Tafel (Bildunterschrift), kleine leere Tafeln; nur sichtbar, solange sie im Bild sein können
  const motivMat = papierMat({ lit: PAL.motiv, side: PAL.motivSeite, shade: PAL.motivSchatten });
  const rahmenMat = papierMat({ lit: PAL.kartenRahmen, side: PAL.kartenRahmen, shade: PAL.kartenRahmen }), kartenMat = papierMat({ lit: PAL.karte, side: PAL.karte, shade: PAL.karte });
  const tafelRahmenMat = papierMat({ lit: PAL.tafelRahmen, side: PAL.tafelRahmen, shade: PAL.tafelRahmen });
  const BU = D.BUEHNE, innen = H.map(h => {
    const g = new THREE.Group(), tz = BU.tafelZ, rv = h.buehneR, tb = h.tafel?.b ?? BU.tafel.b, th = h.tafel?.h ?? BU.tafel.h;
    // Motiv
    for (const [b, hh, t, dr, dz] of h.motiv) {
      const q = aabbZuQuader(B.weltBox(h, rv + dr - b / 2, rv + dr + b / 2, 0, hh, BU.motivZ + dz - t / 2, BU.motivZ + dz + t / 2));
      const m = new THREE.Mesh(geo, motivMat); m.scale.set(q[3], q[4], q[5]); m.position.set(q[0], q[1], q[2]); g.add(m);
    }
    // Tafel: Rahmen (Quader) und Fläche (Ebene mit Text), nach hinten geneigt, steht auf dem Boden
    const p = B.welt(h, [rv, 0, tz]), kipp = new THREE.Group(); kipp.position.set(p[0], p[1], p[2]); kipp.rotation.y = h.theta + Math.PI;
    const neigung = new THREE.Group(); neigung.rotation.x = -BU.tafelNeigung * Math.PI / 180; kipp.add(neigung);
    const rahmen = new THREE.Mesh(geo, tafelRahmenMat); rahmen.scale.set(tb + .4, th + .4, .24); rahmen.position.set(0, -.2, -.126); neigung.add(rahmen);
    const flaeche = new THREE.Mesh(new THREE.PlaneGeometry(tb, th), new THREE.MeshBasicMaterial({ map: tafelTextur(h.text, tb, th, aniso), toneMapped: false }));
    flaeche.position.set(0, th / 2, .004); neigung.add(flaeche); g.add(kipp);
    // kleine leere Tafeln an der Rückwand: Reihen über der Öffnung, Mitte bei der Bühne
    const K = BU.karten, n = h.halte, spalten = n <= 3 ? n : Math.ceil(n / 2), zeilen = n <= 3 ? [K.zeile1] : K.zeile2, rahmenListe = [], flaechenListe = [];
    for (let i = 0; i < n; i++) {
      const sp = i % spalten, ze = Math.floor(i / spalten), r = rv + (sp - (spalten - 1) / 2) * K.abstand, y = zeilen[Math.min(ze, zeilen.length - 1)];
      rahmenListe.push(aabbZuQuader(B.weltBox(h, r - K.b / 2, r + K.b / 2, y - K.h / 2, y + K.h / 2, K.z - .14, K.z)));
      flaechenListe.push(aabbZuQuader(B.weltBox(h, r - K.b / 2 + .18, r + K.b / 2 - .18, y - K.h / 2 + .18, y + K.h / 2 - .18, K.z - .2, K.z - .1)));
    }
    const m1 = mesheBauen(rahmenListe, geo, rahmenMat), m2 = mesheBauen(flaechenListe, geo, kartenMat); m1.frustumCulled = m2.frustumCulled = false; g.add(m1, m2);
    g.visible = false; scene.add(g); return g;
  });

  // Papierflieger (Geometrie wie in kontakt-raum.js: Nase in +z, zwei Flügel mit V-Stellung, ein Kiel), doppelt so groß, mit Haarlinie an den Kanten
  const flieger = new THREE.Group(); flieger.matrixAutoUpdate = false;
  {
    const N = [0, 0, .9], C = [0, 0, -.7], L = [.55, .13, -.72], R = [-.55, .13, -.72], K0 = [0, -.24, -.55], K1 = [0, -.02, -.72];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([...N, ...L, ...C, ...N, ...C, ...R, ...N, ...K1, ...K0, ...N, ...K0, ...K1].map(v => v * FLIEGER.gross), 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#f5f8fd", side: THREE.DoubleSide })); m.frustumCulled = false;
    const kanten = new THREE.LineSegments(new THREE.EdgesGeometry(g, 1), new THREE.LineBasicMaterial({ color: PAL.tinte })); kanten.frustumCulled = false;
    flieger.add(m, kanten); flieger.frustumCulled = false;
  }
  scene.add(flieger);
  // Rote Spur: Band hinter dem Flieger, dem Betrachter zugewandt, läuft nach hinten dünn aus; Punkte aus der Bahn (reine Funktion der Zeit)
  const NP = FLIEGER.spurPunkte, spurPos = new Float32Array(NP * 2 * 3), spurGeo = new THREE.BufferGeometry(), idx = [];
  for (let i = 0; i < NP - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  spurGeo.setAttribute("position", new THREE.BufferAttribute(spurPos, 3)); spurGeo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(NP * 2 * 3), 3)); spurGeo.setIndex(idx);
  const spur = new THREE.Mesh(spurGeo, flachMat(PAL.rot)); spur.frustumCulled = false; scene.add(spur);

  // ---------- Zustand anwenden ----------
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Zv = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), Q = new THREE.Vector3(), S = new THREE.Vector3();
  function anwenden(z, t) {
    if (Math.abs(cam.fov - z.fov) > 1e-6) { cam.fov = z.fov; cam.updateProjectionMatrix(); }
    cam.position.set(...z.kamera); cam.lookAt(z.ziel[0], z.ziel[1], z.ziel[2]); cam.updateMatrixWorld(); himmel.position.copy(cam.position);
    // Flieger: Nase in Flugrichtung, Querneigung nach der Kurve
    Zv.set(...z.flieger.d).normalize(); X.crossVectors(UP, Zv).normalize(); Y.crossVectors(Zv, X);
    const c = Math.cos(z.flieger.roll), s = Math.sin(z.flieger.roll), x2 = X.clone().multiplyScalar(c).addScaledVector(Y, s), y2 = Y.clone().multiplyScalar(c).addScaledVector(X, -s);
    flieger.matrix.makeBasis(x2, y2, Zv).setPosition(z.flieger.p[0], z.flieger.p[1], z.flieger.p[2]); flieger.matrixWorldNeedsUpdate = true; flieger.updateMatrixWorld(true);
    // Spur: Punkte im gleichen Bogenabstand hinter dem Flieger (rückwärts auf der Bahn abgelaufen), Breite am Bildschirm fest, endet vor der Kamera
    const v = Math.max(1, B.fliegerTempo(t)), laenge = clamp(v * FLIEGER.spurSekunden, FLIEGER.spurMin, FLIEGER.spurMax), abst = laenge / (NP - 1), p = spurPos, kp = cam.position;
    const pts = []; let tau = 0, ziel = FLIEGER.spurHeck, cum = 0, alt = B.fliegerOrt(t);   // erster Punkt am Heck des Fliegers
    while (pts.length < NP && tau < 4) {
      tau += .02; const q = B.fliegerOrt(t - tau); cum += Math.hypot(q[0] - alt[0], q[1] - alt[1], q[2] - alt[2]); alt = q;
      if (cum >= ziel) { pts.push(q); ziel = cum + abst; }
    }
    if (!pts.length) pts.push(alt);
    while (pts.length < NP) pts.push(pts[pts.length - 1]);
    const hPx = renderer.getSize(new THREE.Vector2()).y, proPx = 2 * Math.tan(cam.fov * Math.PI / 360) / hPx, breitePx = FLIEGER.spurPixel * hPx / 720;
    let abgeschnitten = false;
    for (let k = 0; k < NP; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(NP - 1, k + 1)];
      Q.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); P.set(pts[k][0] - kp.x, pts[k][1] - kp.y, pts[k][2] - kp.z); S.crossVectors(Q, P);
      const l = S.length(); if (l > 1e-9) S.multiplyScalar(1 / l); else S.set(0, 1, 0);
      const d = P.length(); if (d < FLIEGER.spurNah) abgeschnitten = true;
      const w = abgeschnitten ? 0 : breitePx * proPx * d * (1 - k / (NP - 1)) / 2;
      p[6 * k] = pts[k][0] + S.x * w; p[6 * k + 1] = pts[k][1] + S.y * w; p[6 * k + 2] = pts[k][2] + S.z * w;
      p[6 * k + 3] = pts[k][0] - S.x * w; p[6 * k + 4] = pts[k][1] - S.y * w; p[6 * k + 5] = pts[k][2] - S.z * w;
    }
    spurGeo.attributes.position.needsUpdate = true;
    // Innenräume: nur das aktuelle und das nächste Haus
    for (let i = 0; i < H.length; i++) innen[i].visible = B.sichtbar(t, i);
  }
  const instanzen = { stadt: daten.length, haeuser: huellen.length, roh: roh.length };
  return { scene, cam, anwenden, instanzen, innen };
}
