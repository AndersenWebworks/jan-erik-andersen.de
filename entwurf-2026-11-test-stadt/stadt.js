// stadt.js — Teststadt: weiß-blaue Papier-Quaderstadt als Umgebung für Papierbögen (Erik, 13.11.2026).
// Eigenständiger Test, nicht Teil der Website. Geprüft werden zwei Fragen: trägt der Look, trägt die Leistung.
// Alles ist Weiß/Papier, Farbe liegt nur im Licht (Himmel, Dunst, Schattenblau). Rot ist reserviert: nur die Linie mit Punkt auf zwei Bögen.
// Kein Netzwerk, keine Texturen, keine Schattenkarten, kein Build: ein ES-Modul plus vendor/three.module.js.
import * as THREE from "three";

// ---------- Stellschrauben: Look (alle Farben als Hex) ----------
const PAL = {
  himmelOben: "#7fb0ea", himmelHorizont: "#dbe9f8",    // Himmelsverlauf; der Horizont ist zugleich die ferne Dunstfarbe
  dunstNah: "#eef5fc", dunstFern: "#dbe9f8",           // Dunst in der mittleren und in der weiten Ferne
  dunstVon: 20, dunstBis: 320,                         // Abstand zur Kamera, ab dem der Dunst einsetzt / bei dem alles im Himmel verschwindet
  licht: "#f8fafd",                                    // Lichtseite und Dachflächen (Papierweiß)
  lichtSeite: "#eef3fa",                               // Seitenflächen zur Sonne hin: einen Hauch dunkler als das Dach
  schatten: "#a9c6ea",                                 // Seitenflächen von der Sonne abgewandt (Schattenblau)
  boden: "#dfe9f5", bucht: "#e6f0fa", bogen: "#fbfcfe", // Boden, Ruhefläche (heller als der Boden), Papierbögen (heller als die Stadt)
  lichtRichtung: [-.45, .8, .5],                       // Richtung zum Licht (Welt)
  weichVon: -.08, weichBis: .28,                       // Übergang Licht/Schatten: dot(Normale, Licht) von … bis …
  tonSpreizung: .03,                                   // Helligkeitsstreuung je Quader (Papier ist nie ganz gleich)
  verdeckung: .38, verdeckungHoehe: 3, verdeckungFarbe: "#a9c6ea", // Fake-Verdeckung: Fassaden dunkeln bis zu dieser Höhe zum Boden hin bläulich ab
  bodenVerdeckung: .5,                                 // dasselbe am Boden entlang der Straßenkanten (0 = aus)
  linien: { abstand: .9, alpha: .06, breite: .035, farbe: "#3d5f94" },  // Fassadenlinien (Schalter im HUD): Stockwerk, Deckkraft, Strichstärke (in Stockwerken), Farbe
  rot: "#d40235", rotHell: "#ff3b62",                  // Linie und Punkt (rotHell: Oberseite des Punkts, leuchtet leicht)
  bogenSchatten: "#5f84bb", bogenSchattenAlpha: .4     // weicher Schatten der Bögen
};
// ---------- Stellschrauben: Form der Stadt ----------
const STADT = {
  kante: 300, raster: 12, strasse: 2.4,                // Seitenlänge, Abstand der Straßenmitten, Straßenbreite
  kacheln: 4,                                          // 4 x 4 Kacheln, je ein eigenes InstancedMesh (Frustum Culling)
  seed: 20261113, mitte: [0, -10], radius: 105,        // Zufallssaat; Mitte und Radius der dichten Mitte
  hMax: 30, landmarkH: 52,                             // höchste normale Häuser; Höhe des schlanken Turms (mit Aufsatz und Spitze rund 69)
  landmarkBlock: [9, 10],                              // Block (i, j) des Turms
  bucht: { x0: -138, x1: -42, z0: -150, z1: -66 },     // Ruhefläche in einer Ecke: glatte Platte, keine Häuser
  anzahl: 10000                                        // Start: 2000 / 5000 / 10000 / 20000
};
const BOGEN_DICKE = .16, BOGEN_RAND = .5;              // Papierdicke; Abstand, den Häuser neben einem Bogen halten
// Papierbögen: Mitte x/z, Größe w x d, Höhe y der Oberseite; dinge = Platzhalter [dx, dz, w, h, d] (weiße Quader auf dem Bogen); linie = trägt die rote Linie.
const BOEGEN = [
  { x: 4, z: 53, w: 24, d: 16, y: 14, dinge: [[-6, -3, 3, 1.4, 2], [-2, 3, 2, 2.4, 2], [7, 0, 1.6, 1, 1.6]] },   // Vordergrund, am Startbild angeschnitten
  { x: 0, z: 8, w: 22, d: 16, y: 12, linie: true },
  { x: 28, z: 0, w: 18, d: 12, y: 12, linie: true },
  { x: -34, z: 24, w: 22, d: 14, y: 9, dinge: [[-4, 1, 2.4, 1.2, 1.8], [3, -2, 1.4, 2.2, 1.4]] },
  { x: -10, z: -30, w: 20, d: 14, y: 5 },
  { x: 50, z: -34, w: 16, d: 11, y: 15, dinge: [[2, 1, 2, 1.6, 2], [-3, -1, 1.2, .9, 1.2]] },
  { x: -62, z: -8, w: 24, d: 16, y: 3 }
];
// Rote Linie (Tron-Prinzip): nur Gerade ["g", Länge] und Viertelkreise ["k", Radius, +1 | -1], Start in Weltkoordinaten x/z, Blickwinkel theta (0 = +x)
const LINIE = { start: [-9, 13.5], theta: 0, breite: .9, punktR: 1.25, schritte: [["g", 12], ["k", 4, -1], ["g", 4], ["k", 3, 1], ["g", 14], ["k", 3, -1], ["g", 3.5]] };
const KAMERA = { fov: 32, az: 0, el: 15 * Math.PI / 180, dist: 110, cy: 6, blickK: .4, distMin: 20, distMax: 330 };  // blickK: Anteil der Höhenwinkels als Nickwinkel (klein = flacher Blick, Horizont weiter in Bildmitte)
const FLUG = { radius: 90, hoehe: 35, sekunden: 90 };

// ---------- Hilfen ----------
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const glatt = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const farbe = h => new THREE.Color(h);
const LDIR = new THREE.Vector3(...PAL.lichtRichtung).normalize();

// ---------- Gemeinsame Uniforms (ein Objekt je Wert, von allen Materialien geteilt: ein Umschalten wirkt überall) ----------
const U = {
  hazeN: { value: farbe(PAL.dunstNah) }, hazeF: { value: farbe(PAL.dunstFern) }, fog: { value: new THREE.Vector2(PAL.dunstVon, PAL.dunstBis) },
  dunst: { value: 1 }, linien: { value: 0 }
};
const aus = { value: 0 };   // „Linien aus“ für Bögen und Boden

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
// Dunst: mit der Ferne heller und blauer, am Ende die Himmelsfarbe am Horizont
const HAZE = `
  uniform vec3 uHazeN; uniform vec3 uHazeF; uniform vec2 uFog; uniform float uDunst;
  float dunstAnteil(vec3 wp) { return smoothstep(uFog.x, uFog.y, distance(wp, cameraPosition)) * uDunst; }
  vec3 dunst(vec3 c, float f) { return mix(c, mix(uHazeN, uHazeF, smoothstep(.2, 1.0, f)), f); }`;
// Papier: zwei Töne je Fläche (Licht/Schatten aus Normale gegen Lichtrichtung), Fake-Verdeckung zum Boden, Fassadenlinien, am Boden Straßenkanten
const FS_PAPIER = HAZE + `
  uniform vec3 uLit; uniform vec3 uSide; uniform vec3 uShade; uniform vec3 uAOC; uniform vec3 uL; uniform vec2 uSoft; uniform vec2 uAO;
  uniform float uLines; uniform vec3 uLP; uniform vec3 uLineC; uniform float uVar; uniform vec4 uGrid;
  varying vec3 vW; varying vec3 vN; varying float vT;
  void main() {
    vec3 n = normalize(vN);
    float li = smoothstep(uSoft.x, uSoft.y, dot(n, uL));              // 1 = Lichtseite, 0 = von der Sonne abgewandt
    float seite = 1.0 - step(.5, abs(n.y));
    vec3 c = mix(uShade, mix(uSide, uLit, step(.5, n.y)), li);         // Dach: uLit, Seite zur Sonne: uSide, Rest: uShade
    c *= 1.0 + (vT - .5) * uVar * li;
    #ifdef GROUND
      vec2 u = vW.xz - uGrid.z;
      vec2 sd = abs(mod(u + .5 * uGrid.x, uGrid.x) - .5 * uGrid.x);   // Abstand zur nächsten Straßenmitte
      vec2 k = smoothstep(0.0, .5 * uGrid.y, .5 * uGrid.y - sd);      // 1 in der Straßenmitte, 0 an der Kante und unter den Blöcken
      float inC = step(0.0, u.x) * step(u.x, uGrid.w) * step(0.0, u.y) * step(u.y, uGrid.w);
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
// Flach (rote Linie, Punkt): eine Farbe, Oberseite getrennt, nur Dunst
const FS_FLACH = HAZE + `
  uniform vec3 uCol; uniform vec3 uTop; varying vec3 vW; varying vec3 vN; varying float vT;
  void main() {
    vec3 c = dunst(mix(uCol, uTop, step(.5, normalize(vN).y)), dunstAnteil(vW));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
// Weiche Flächen (Bogenschatten: abgerundetes Rechteck; Schein am Punkt: Kreis), Deckkraft läuft mit dem Dunst aus
const VS_WEICH = `varying vec3 vW; varying vec2 vP; void main() { vP = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS_WEICH = HAZE + `
  uniform vec3 uCol; uniform float uA; uniform vec2 uHalb; uniform float uW; uniform float uRund; varying vec3 vW; varying vec2 vP;
  void main() {
    float a;
    if (uRund > 0.5) a = pow(1.0 - clamp(length(vP) / uHalb.x, 0.0, 1.0), 2.0);
    else { vec2 q = abs(vP) - uHalb; float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); a = 1.0 - smoothstep(-.15 * uW, uW, sd); a *= a; }
    gl_FragColor = vec4(uCol, a * uA * (1.0 - dunstAnteil(vW)));
    #include <colorspace_fragment>
  }`;
const HAZE_U = () => ({ uHazeN: U.hazeN, uHazeF: U.hazeF, uFog: U.fog, uDunst: U.dunst });

// Papiermaterial. o: lit (Dach), side (Seite zur Sonne), ao (Verdeckungsstärke), linien (Fassadenlinien-Schalter), var (Streuung), boden (Boden mit Straßenkanten)
function papierMat(o) {
  return new THREE.ShaderMaterial({
    defines: o.boden ? { GROUND: 1 } : {}, vertexShader: VS, fragmentShader: FS_PAPIER,
    uniforms: { ...HAZE_U(), uLit: { value: farbe(o.lit) }, uSide: { value: farbe(o.side || o.lit) }, uShade: { value: farbe(PAL.schatten) }, uAOC: { value: farbe(PAL.verdeckungFarbe) },
      uL: { value: LDIR }, uSoft: { value: new THREE.Vector2(PAL.weichVon, PAL.weichBis) }, uAO: { value: new THREE.Vector2(o.ao || 0, PAL.verdeckungHoehe) },
      uLines: o.linien ? U.linien : aus, uLP: { value: new THREE.Vector3(PAL.linien.abstand, PAL.linien.alpha, PAL.linien.breite) }, uLineC: { value: farbe(PAL.linien.farbe) },
      uVar: { value: o.var || 0 }, uGrid: { value: new THREE.Vector4(STADT.raster, STADT.strasse, -STADT.kante / 2, STADT.kante) } }
  });
}
const flachMat = (col, top) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS_FLACH, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  uniforms: { ...HAZE_U(), uCol: { value: farbe(col) }, uTop: { value: farbe(top || col) } } });
function weichMat(col, alpha, halbX, halbZ, weich, rund) {
  return new THREE.ShaderMaterial({ vertexShader: VS_WEICH, fragmentShader: FS_WEICH, transparent: true, depthWrite: false,
    uniforms: { ...HAZE_U(), uCol: { value: farbe(col) }, uA: { value: alpha }, uHalb: { value: new THREE.Vector2(halbX, halbZ) }, uW: { value: weich }, uRund: { value: rund ? 1 : 0 } } });
}
const boxGeo = () => { const g = new THREE.BoxGeometry(1, 1, 1); g.deleteAttribute("uv"); return g; };

// ---------- Renderer, Szene, Kamera ----------
const canvas = document.getElementById("c");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setClearColor(PAL.himmelHorizont);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(KAMERA.fov, 1, 1, 1500);

// Himmel: Würfel um die Kamera, Verlauf vom Horizont (Dunstfarbe) nach oben ins Blau, leichtes Rauschen gegen Streifen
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

// ---------- Feste Teile: Boden, Ruhefläche, Bögen, Linie (einmal gebaut) ----------
const fest = new THREE.Group(); scene.add(fest);
{
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(3200, 3200).rotateX(-Math.PI / 2), papierMat({ lit: PAL.boden, boden: true, ao: PAL.bodenVerdeckung }));
  fest.add(boden);
  const b = STADT.bucht, platte = new THREE.Mesh(boxGeo().translate(0, .5, 0), papierMat({ lit: PAL.bucht, side: PAL.bucht }));   // glatte Platte, leicht heller als der Boden
  platte.scale.set(b.x1 - b.x0, .14, b.z1 - b.z0); platte.position.set((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2); fest.add(platte);
}
const dingeListe = [];   // Platzhalter-Quader auf den Bögen: [x, y0, z, w, h, d]
{
  const bogenMat = papierMat({ lit: PAL.bogen, side: PAL.bogen }), bogenGeo = boxGeo();
  const [lx, ly, lz] = PAL.lichtRichtung;
  for (const b of BOEGEN) {
    const m = new THREE.Mesh(bogenGeo, bogenMat);
    m.scale.set(b.w, BOGEN_DICKE, b.d); m.position.set(b.x, b.y - BOGEN_DICKE / 2, b.z); fest.add(m);
    // Fake-Schatten: weiche Fläche am Boden, vom Licht weg versetzt (die Bögen schweben, der Schatten fällt auf die Straße darunter)
    const s = 3.2, sh = new THREE.Mesh(new THREE.PlaneGeometry(b.w + 2 * s, b.d + 2 * s).rotateX(-Math.PI / 2), weichMat(PAL.bogenSchatten, PAL.bogenSchattenAlpha, b.w / 2, b.d / 2, 2.2, false));
    sh.position.set(b.x - lx / ly * b.y * .8, .05, b.z - lz / ly * b.y * .8); sh.renderOrder = 2; fest.add(sh);
    for (const [dx, dz, w, h, d] of b.dinge || []) dingeListe.push([b.x + dx, b.y, b.z + dz, w, h, d]);
  }
}
// Rote Linie: Polylinie aus Geraden und Viertelkreisen, als flaches Band ausgezogen; Punkt als niedriger Zylinder mit Schein
{
  const b = BOEGEN.filter(x => x.linie), top = b[0].y, pts = [LINIE.start.slice()];
  let [px, pz] = LINIE.start, th = LINIE.theta;
  for (const [art, a, s] of LINIE.schritte) {
    if (art === "g") { px += Math.cos(th) * a; pz += Math.sin(th) * a; pts.push([px, pz]); continue; }
    const cx = px - s * a * Math.sin(th), cz = pz + s * a * Math.cos(th);       // Mittelpunkt des Kreises
    for (let m = 1; m <= 16; m++) { const w = th + s * Math.PI / 2 * m / 16; pts.push([cx + s * a * Math.sin(w), cz - s * a * Math.cos(w)]); }
    th += s * Math.PI / 2; [px, pz] = pts[pts.length - 1];
  }
  const pos = [], idx = [], nor = [], hb = LINIE.breite / 2;
  pts.forEach((p, i) => {
    const q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(i - 1, 0)];
    const tx = q[0] - o[0], tz = q[1] - o[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l * hb, nz = tx / l * hb;
    pos.push(p[0] + nx, 0, p[1] + nz, p[0] - nx, 0, p[1] - nz); nor.push(0, 1, 0, 0, 1, 0);
    if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const band = new THREE.Mesh(g, flachMat(PAL.rot)); band.position.y = top + .05; fest.add(band);
  const punkt = new THREE.Mesh(new THREE.CylinderGeometry(LINIE.punktR, LINIE.punktR, .3, 40), flachMat(PAL.rot, PAL.rotHell));
  punkt.position.set(px, top + .2, pz); fest.add(punkt);
  const schein = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), weichMat(PAL.rotHell, .45, 4, 4, 1, true));
  schein.position.set(px, top + .09, pz); schein.renderOrder = 3; fest.add(schein);
}

// ---------- Die Stadt: Erzeugung (rein rechnend, deterministisch) ----------
// Ein Eintrag = Quader [x, y0, z, w, h, d, frei]; frei = 1: darf beim Abgleich auf die Zielzahl entfallen (nur Aufsätze, nie Türme oder Podeste).
const G0 = -STADT.kante / 2, NB = STADT.kante / STADT.raster;
const dichte = (x, z) => Math.max(.12, Math.exp(-(((x - STADT.mitte[0]) ** 2 + (z - STADT.mitte[1]) ** 2) / STADT.radius ** 2)));   // 1 in der Mitte, nach außen dünner
const mitBogen = (x0, z0, x1, z1) => {   // höchste zulässige Höhe in diesem Feld: Unterkante des tiefsten Bogens darüber (Infinity = frei)
  let m = Infinity;
  for (const b of BOEGEN) if (x0 < b.x + b.w / 2 + BOGEN_RAND && x1 > b.x - b.w / 2 - BOGEN_RAND && z0 < b.z + b.d / 2 + BOGEN_RAND && z1 > b.z - b.d / 2 - BOGEN_RAND) m = Math.min(m, b.y - BOGEN_DICKE - .02);
  return m;
};
function generieren(k) {   // k = mittlere Zahl Grundstücke je Block in der Mitte
  const rng = mulberry32(STADT.seed), out = [], bu = STADT.bucht;
  const add = (x0, z0, x1, z1, y0, h, frei) => out.push([(x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, h, z1 - z0, frei]);
  const hoehe = dens => { const r = rng(); return r < .62 - dens * .22 ? 1 + rng() * 3 : r < .93 - dens * .06 ? 4 + rng() * 6 : 10 + Math.pow(rng(), 1.5) * 20 * (.5 + .5 * dens); };   // niedrig, mittel, wenige hohe
  const teilen = (x0, z0, x1, z1, n, f) => {   // Block rekursiv in n Grundstücke teilen
    if (n <= 1 || Math.max(x1 - x0, z1 - z0) < 3.2) return f(x0, z0, x1, z1);
    const n1 = clamp(Math.round(n * (.36 + .28 * rng())), 1, n - 1), r = clamp(n1 / n + (rng() - .5) * .12, .28, .72);
    if (x1 - x0 >= z1 - z0) { const xm = x0 + (x1 - x0) * r; teilen(x0, z0, xm, z1, n1, f); teilen(xm, z0, x1, z1, n - n1, f); }
    else { const zm = z0 + (z1 - z0) * r; teilen(x0, z0, x1, zm, n1, f); teilen(x0, zm, x1, z1, n - n1, f); }
  };
  for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) {
    const x0 = G0 + i * STADT.raster + STADT.strasse / 2, z0 = G0 + j * STADT.raster + STADT.strasse / 2, x1 = x0 + STADT.raster - STADT.strasse, z1 = z0 + STADT.raster - STADT.strasse;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dens = dichte(cx, cz), r1 = rng(), r2 = rng(), cap = mitBogen(x0, z0, x1, z1);
    if (x0 < bu.x1 && x1 > bu.x0 && z0 < bu.z1 && z1 > bu.z0) continue;                    // Ruhefläche
    if (i === STADT.landmarkBlock[0] && j === STADT.landmarkBlock[1]) {                    // Landmarke: schlanker Turm auf kleiner Platte
      const H = STADT.landmarkH; add(x0, z0, x1, z1, 0, .5, 0); add(cx - 1.7, cz - 1.7, cx + 1.7, cz + 1.7, .5, H, 0);
      add(cx - 1.1, cz - 1.1, cx + 1.1, cz + 1.1, H + .5, 5, 0); add(cx - .3, cz - .3, cx + .3, cz + .3, H + 5.5, 12, 0); continue;
    }
    if (r1 > clamp(.22 + dens * 1.15, 0, 1)) continue;                                    // Block bleibt leer (Platz), nach außen häufiger
    if (dens > .35 && r2 < .07 && cap === Infinity) {                                      // Turmblock: Podest, Turm, Stufe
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
      const w = p1 - p0, d = q1 - q0, area = w * d, cp = mitBogen(p0, q0, p1, q1);
      let h = Math.min(hoehe(dens) * bh, 2 + 3 * Math.sqrt(area), STADT.hMax);            // schmale Grundstücke bleiben niedrig
      if (h > cp) h = cp;                                                                  // unter einem Bogen: bis an seine Unterkante, der Bogen ist das Dach
      if (h < .6) return;
      add(p0, q0, p1, q1, 0, h, 0);
      if (area >= 3 && h >= 3 && rng() < .28 + (h > 8 ? .25 : 0)) {                        // Aufsatz: zweiter, kleinerer Quader auf dem Dach
        const f = .4 + .3 * rng(), aw = w * f, ad = d * f, ax = p0 + (w - aw) * (.15 + .7 * rng()), az = q0 + (d - ad) * (.15 + .7 * rng());
        const ah = Math.min(.7 + rng() * Math.min(3, h * (h > 10 ? .25 : .35)), cp - h - .02);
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

// ---------- Die Stadt: Aufbau (4 x 4 Kacheln, je ein InstancedMesh; Neuaufbau räumt das Alte ab) ----------
let stadtGruppe = null, stadtGeo = null, stadtMat = null, dingeMesh = null, instanzen = { stadt: 0, dinge: 0 };
function abraeumen() {
  if (stadtGruppe) { stadtGruppe.traverse(o => o.isInstancedMesh && o.dispose()); scene.remove(stadtGruppe); }
  if (dingeMesh) { dingeMesh.dispose(); scene.remove(dingeMesh); }
  if (stadtGeo) stadtGeo.dispose(); if (stadtMat) stadtMat.dispose();
  stadtGruppe = stadtGeo = stadtMat = dingeMesh = null;
}
function mesheBauen(liste, geo, mat) {   // liste: Quader [x, y0, z, w, h, d, …] → InstancedMesh mit genauer Hüllkugel (für das Frustum Culling)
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
function bauen(ziel) {
  abraeumen();
  const daten = stadtFuer(ziel), T = STADT.kacheln, kw = STADT.kante / T, kacheln = Array.from({ length: T * T }, () => []);
  stadtGeo = boxGeo().translate(0, .5, 0);   // Einheitsquader, Fuß auf y = 0
  stadtMat = papierMat({ lit: PAL.licht, side: PAL.lichtSeite, ao: PAL.verdeckung, linien: true, var: PAL.tonSpreizung });
  for (const q of daten) kacheln[clamp(Math.floor((q[2] - G0) / kw), 0, T - 1) * T + clamp(Math.floor((q[0] - G0) / kw), 0, T - 1)].push(q);
  stadtGruppe = new THREE.Group();
  for (const liste of kacheln) if (liste.length) stadtGruppe.add(mesheBauen(liste, stadtGeo, stadtMat));
  scene.add(stadtGruppe);
  dingeMesh = mesheBauen(dingeListe, stadtGeo, stadtMat); scene.add(dingeMesh);   // Platzhalter auf den Bögen: gleiches Papier, eigene Instanzen
  instanzen = { stadt: daten.length, dinge: dingeListe.length };
}

// ---------- Kamera: Orbit um die Mitte, Flug ----------
const K = { az: KAMERA.az, el: KAMERA.el, dist: KAMERA.dist, cy: KAMERA.cy };
let flug = false, flugH = FLUG.hoehe, flugR = FLUG.radius;
function kameraSetzen() {
  const ce = Math.cos(K.el), se = Math.sin(K.el), sa = Math.sin(K.az), ca = Math.cos(K.az);
  cam.position.set(K.dist * ce * sa, K.cy + K.dist * se, K.dist * ce * ca);
  const kp = K.el * (KAMERA.blickK + (1 - KAMERA.blickK) * glatt(.5, 1.15, K.el));   // Nickwinkel: flach bei niedriger Kamera, steil bei Draufsicht
  cam.lookAt(cam.position.x - K.dist * Math.cos(kp) * sa, cam.position.y - K.dist * Math.sin(kp), cam.position.z - K.dist * Math.cos(kp) * ca);
  himmel.position.copy(cam.position);
}

// ---------- Renderschleife: steht in Ruhe still, läuft nur bei Interaktion, Flug, Resize, Umschalten ----------
const hud = id => document.getElementById(id);
class Gleit { constructor(n) { this.a = new Float32Array(n); this.n = 0; this.i = 0; } add(v) { this.a[this.i] = v; this.i = (this.i + 1) % this.a.length; this.n = Math.min(this.n + 1, this.a.length); }
  mittel() { let s = 0; for (let i = 0; i < this.n; i++) s += this.a[i]; return this.n ? s / this.n : 0; } reset() { this.n = 0; this.i = 0; } }
const zeitBild = new Gleit(60), zeitCpu = new Gleit(60);
const tasten = { KeyW: false, KeyS: false };
let raf = 0, letzte = 0, zaehler = 0, ruheTimer = 0, stat = { calls: 0, tri: 0 };
function anfordern() { if (!raf) raf = requestAnimationFrame(bild); }
function hudZeigen(rendert) {
  const f = n => n.toLocaleString("de-DE"), ms = zeitBild.mittel();
  hud("hI").textContent = f(instanzen.stadt + instanzen.dinge) + " (Stadt " + f(instanzen.stadt) + " + Dinge " + instanzen.dinge + ")";
  hud("hC").textContent = stat.calls; hud("hD").textContent = f(stat.tri);
  hud("hB").textContent = zeitBild.n >= 5 ? ms.toFixed(1) + " ms (Mittel " + zeitBild.n + ")" : "–"; hud("hF").textContent = zeitBild.n >= 5 ? Math.round(1000 / ms) + " fps" : "– fps";
  hud("hP").textContent = zeitCpu.n ? zeitCpu.mittel().toFixed(1) + " ms" : "–"; hud("hS").textContent = rendert ? "rendert" : "Ruhe (kein Rendern)";
}
function bild(t) {
  raf = 0;
  const luecke = t - letzte, dt = luecke > 120 || !letzte ? 1 / 60 : luecke / 1000;   // nach Ruhe zählt der erste Abstand nicht
  if (luecke > 0 && luecke < 120 && letzte) zeitBild.add(luecke);
  letzte = t;
  let weiter = false;
  const hoch = (tasten.KeyW ? 1 : 0) - (tasten.KeyS ? 1 : 0);
  if (hoch) { if (flug) flugH = clamp(flugH + hoch * 25 * dt, 8, 150); else K.cy = clamp(K.cy + hoch * 25 * dt, -4, 120); weiter = true; }
  if (flug) {   // langsamer Kreisflug; Höhe und Abstand gleiten auf die Flugbahn
    const a = 1 - Math.exp(-dt * 1.5), ziel = Math.atan2(flugH - K.cy, flugR);
    K.az += dt * 2 * Math.PI / FLUG.sekunden; K.el += (ziel - K.el) * a; K.dist += (Math.hypot(flugR, flugH - K.cy) - K.dist) * a; weiter = true;
  }
  kameraSetzen();
  const t0 = performance.now(); renderer.render(scene, cam); zeitCpu.add(performance.now() - t0);
  stat = { calls: renderer.info.render.calls, tri: renderer.info.render.triangles };
  clearTimeout(ruheTimer);
  if (weiter) anfordern(); else ruheTimer = setTimeout(() => hudZeigen(false), 250);   // 250 ms ohne Bild: HUD meldet Ruhe
  if (!weiter || ++zaehler % 6 === 0) hudZeigen(true);
}
function groesse() { renderer.setSize(window.innerWidth, window.innerHeight); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); anfordern(); }

// ---------- Eingabe ----------
function flugSetzen(an) { flug = an; hud("bFlug").classList.toggle("an", an); if (an) { flugR = FLUG.radius; flugH = FLUG.hoehe; } anfordern(); }
let zieht = false, px = 0, py = 0;
canvas.addEventListener("pointerdown", e => { zieht = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); if (flug) flugSetzen(false); });
canvas.addEventListener("pointermove", e => {
  if (!zieht) return;
  K.az -= (e.clientX - px) * .0055; K.el = clamp(K.el + (e.clientY - py) * .004, .05, 1.4); px = e.clientX; py = e.clientY; anfordern();
});
const ende = () => { zieht = false; }; canvas.addEventListener("pointerup", ende); canvas.addEventListener("pointercancel", ende);
canvas.addEventListener("wheel", e => {
  e.preventDefault(); const f = Math.exp(e.deltaY * (e.deltaMode === 1 ? 16 : 1) * .0012);
  if (flug) flugR = clamp(flugR * f, KAMERA.distMin, KAMERA.distMax); else K.dist = clamp(K.dist * f, KAMERA.distMin, KAMERA.distMax); anfordern();
}, { passive: false });
window.addEventListener("keydown", e => { if (e.code in tasten) { tasten[e.code] = true; anfordern(); } });
window.addEventListener("keyup", e => { if (e.code in tasten) tasten[e.code] = false; });
window.addEventListener("blur", () => { tasten.KeyW = tasten.KeyS = false; });
window.addEventListener("resize", groesse);

// HUD-Knöpfe
function anzahlSetzen(n) {
  document.querySelectorAll("#anz button").forEach(b => b.classList.toggle("an", +b.dataset.n === n));
  bauen(n); zeitBild.reset(); zeitCpu.reset(); anfordern();
}
document.querySelectorAll("#anz button").forEach(b => b.addEventListener("click", () => anzahlSetzen(+b.dataset.n)));
hud("bLinien").addEventListener("click", e => { U.linien.value = U.linien.value ? 0 : 1; e.currentTarget.classList.toggle("an", !!U.linien.value); anfordern(); });
hud("bDunst").addEventListener("click", e => { U.dunst.value = U.dunst.value ? 0 : 1; e.currentTarget.classList.toggle("an", !!U.dunst.value); anfordern(); });
hud("bFlug").addEventListener("click", () => flugSetzen(!flug));
hud("bDunst").classList.add("an");

anzahlSetzen(STADT.anzahl); groesse();
