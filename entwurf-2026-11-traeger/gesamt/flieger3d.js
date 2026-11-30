// Papierflieger der Gesamtfassung (Erik, 20.11.2026: Migration, Shops, Kontakt): EIN Faltmodul für alle drei Auftritte. Ein Blatt beliebiger Größe faltet sich Schritt für Schritt zum Papierflieger
// (echte Faltung: Teilflächen klappen um ihre Falzlinien, keine Skalierung), fliegt eine ruhige Bahn und kann sich am Ziel wieder zum Blatt entfalten. Weiß bzw. papierfarben wie die Modelle,
// Haarkanten in Tinte; der Druck (Katalogseite, Lieferschein, Karte) liegt auf der Vorderseite des Blatts. Rot kommt nicht vor: der Flieger ersetzt nie die Linie und trägt keinen Punkt.
// Grundlage: entwurf-2026-11-film/film/flieger.js (Blatt.falte: Teildreiecke um ihre Kanten, smoothstep-Fenster), entwurf-2026-11-stadt/flug.js (Bahn nach Bogenlänge, Querneigung aus der Kursänderung),
// neu gerechnet für beliebige Blätter: die Flächen werden an jeder Falzlinie zerschnitten (auch die schon gefalteten Lagen), so entsteht der klassische Pfeilflieger aus jedem Rechteck.
// Alle Zahlen (Faltfenster, Winkel, Bahnen je Szene) stehen in lage.js FLIEGER. Alles läuft aus dem Scrollstand (szT bzw. b), vorwärts wie rückwärts, nichts hängt an einer Uhr.
//
// Schnittstelle (für die Szenen-Helfer, z. B. den Neubau von Kontakt):
//   const fl = papierflieger(K, { breite, hoehe, druck, halb, nase })   Blatt bauen und in die Szene hängen (K aus kern-klein.js)
//     breite, hoehe   Maße des Blatts in Welteinheiten (lokal: x quer, y hoch, Vorderseite +z, Mitte im Ursprung)
//     druck           Leinwand (HTMLCanvasElement) oder THREE.Texture für die Vorderseite (null: blankes Papier); fl.druckNeu() nach dem Neuzeichnen einer Leinwand
//     halb            true: das Blatt ist eine Klappkarte, zuerst klappt die rechte Hälfte über die linke (Falz senkrecht in der Mitte, die Vorderseite liegt dann innen), gefaltet wird der Flieger aus der Hälfte
//     nase            "lang" (Vorgabe: Nase entlang der längeren Seite), "oben", "rechts", "links": Richtung der Nase im Blatt
//   fl.form(f)        Faltstand 0 = glattes Blatt … 1 = fertiger Flieger (rückwärts entfaltet es sich)
//   fl.alsBlatt(p, q)        das Blatt liegt mit seiner Mitte bei p (Vector3) in der Lage q (Quaternion: lokale Achsen des Blatts → Welt)
//   fl.alsFlieger(p, v, roll, gross)   der gefaltete Flieger fliegt: Mitte bei p, Flugrichtung v (Vector3), Querneigung roll (rad), Maßstab gross
//   fl.mische(u, A, B)      Lage zwischen zwei Lagen (A, B je { p, q }, z. B. aus lageBlatt / lageFlieger): u 0 … 1, Mitte linear, Drehung sphärisch
//   fl.lageBlatt(p, q), fl.lageFlieger(p, v, roll, gross)   rechnen nur die Lage ({ p, q, s }), ohne sie zu setzen; fl.setze(lage)
//   fl.aus()          ausblenden;  fl.gruppe: THREE.Group (in K.add gehängt);  fl.nase() → Vector3 der Nase in Welt (null, wenn ausgeblendet);  fl.druckAn(o) Deckkraft des Drucks
//     halbVon         Grad, um die die Klappkarte zu Beginn schon zugeklappt ist (Kontakt: das angelehnte Blatt)
//   const bahn = flugbahn(punkte, { start, ende })   ruhige Bahn durch Stützpunkte (Catmull-Rom, gleichmäßig nach Bogenlänge, über die Bogenlänge geglättet: weicheLinie); start/ende: Richtung am Anfang/Ende (Vector3, optional)
//   weicheLinie(punkte, { fest, roh, weite })   die weiche Linie selbst (25.11.2026, Erik: „durchgehend organische, weiche Fluglinie ohne feine Knicke“; auch von flug3d.js flugTeile bahn benutzt), siehe dort
//     bahn.bei(u) → { p, v, roll }   Ort, Flugrichtung und Querneigung beim Anteil u (0 … 1)
//   auftritt(fl, x, plan)   ein ganzer Auftritt aus einem Fortschritt x (0 … 1): plan = { blatt: () => { p, q }, falten: [a, b], heben: [dx, dy, dz] (Weg beim Falten, Welt),
//     flug: [c, d], bahn, landen: [e, g] und ziel: () => { p, q } (entfaltet sich in diese Blattlage; ohne ziel taucht er am Ende der Bahn ein: gross → 0), rast: { p, v } (Lage zwischen Falten und Flug) }
//   Szenen: fliegerMigration, fliegerShops, fliegerKontakt (unten) hängen den Auftritt an die Modelle der heutigen Szenen.
// Kontakt (für den Neubau mit Abschnitt „abflug“ und Loop): fliegerKontakt(K, { G, b0, b1, karte }) faltet die Karte (lage.js lageKon: kx0 … kx1, ky0 … ky1, Falz falzX, Tafel z = ZB) im
//   Bauzustand b0 … b1 (heute ablauf.js KON_BZ.abflug, Schritt „abflug“ in KON_PLAN nach „los“), sie klappt zu, faltet sich, hebt ab und fliegt nach oben aus dem Bild (lage.js FLIEGER.kon.bahn,
//   Endlage FLIEGER.kon.ende). Erwartet: K.szT bzw. b wie heute, die Karte als zwei Flächen in den Maßen von lageKon; ein Deckblatt in Tafelfarbe deckt die Karte des Faltmodells ab, sobald das
//   Blatt sich löst. Wer die Karte anders baut, ruft papierflieger() und auftritt() selbst mit eigener Blattlage (blatt) und eigenem Fortschritt.
import * as THREE from "three";
import { FLIEGER, SHOP, fliegerKonHalb } from "./lage.js";
import { MIG_PLAN, SHOP_PLAN, KON_BZ } from "./ablauf.js";
import { altLage } from "./migration-schirme.js";
import { BILDER } from "./inhalt/migration.js";
import { bildBereit } from "./bildschirm.js";

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const weich = x => { x = kl(x); return x * x * (3 - 2 * x); };
const fenster = (x, [a, b]) => weich((x - a) / Math.max(1e-6, b - a));
const RAD = Math.PI / 180;
// Licht des Papiers wie kern-klein.js (LICHT): nach oben volle Farbe, vorn etwas dunkler
const LICHT = V3(.5, 1, .7);

// ---------- Faltplan: Flächen des Blatts, an allen Falzlinien zerschnitten ----------
// Schritte (je Falzlinie A → B in der flachen Lage NACH den vorigen Schritten): seite = welche Seite der Linie sich bewegt (+1 links, −1 rechts), spiegel = liegt danach flach umgeklappt
// (180°-Falz: die Lage der Flächen wird für die folgenden Schritte gespiegelt), vorn = klappt zum Betrachter (+z, Vorderseite des Blatts) statt nach hinten.
function faltPlan(w, h, o) {
  const F = FLIEGER.falt, schritte = [];
  // aktives Rechteck (nach dem Zuklappen der Karte die linke Hälfte): Mitte, Länge entlang der Nase, Breite quer
  let cx = 0, rw = w;
  // halbVon (Grad): das Blatt ist zu Beginn schon so weit zugeklappt (Kontakt: das echte Blatt steht angelehnt, lage.js KON.blatt.offen; der Flieger beginnt dort, nichts springt)
  if (o.halb) { schritte.push({ n: "halb", A: [0, -h / 2 - 1], B: [0, h / 2 + 1], seite: -1, spiegel: true, vorn: true, winkel: F.halb, von: o.halbVon || 0, fen: F.fenster.halb }); cx = -w / 4; rw = w / 2; }
  let nase = o.nase || "lang";
  if (nase === "lang") nase = rw > h ? "rechts" : "oben";
  const ax = nase === "oben" ? [0, 1] : nase === "rechts" ? [1, 0] : [-1, 0];
  const bx = [ax[1], -ax[0]];                                                      // quer, rechtshändig zur Nase (rechts der Nase)
  const L = nase === "oben" ? h : rw, B = nase === "oben" ? rw : h;
  // Faltrahmen (s quer, t entlang der Nase) → flache Lage
  const P = (s, t) => [cx + s * bx[0] + t * ax[0], s * bx[1] + t * ax[1]];
  const N = P(0, L / 2);
  // 1: vordere Ecken auf die Mitte (Falz unter 45°), 2: die neuen Kanten noch einmal auf die Mitte (Falz unter 22,5° zur Mittellinie)
  const t22 = Math.tan(22.5 * RAD), dSeite = (B / 2) / t22, dUnten = L;                         // wo die Falzlinie 2 den Rand trifft (Seite oder Hinterkante)
  const end2 = dSeite <= dUnten ? [B / 2, L / 2 - dSeite] : [L * t22, -L / 2];
  const kiel = F.kiel * B / 2;
  for (const sg of [-1, 1]) {
    const lr = sg < 0 ? "L" : "R";
    // bewegte Seite: die mit der Ecke (Linie von der Nase nach hinten: links der Mitte liegt die Ecke rechts der Linie, rechts der Mitte links von ihr, also seite = sg)
    schritte.push({ n: "e" + lr, A: N, B: P(sg * B / 2, L / 2 - B / 2), seite: sg, spiegel: true, vorn: true, winkel: F.ecke, fen: F.fenster["e" + lr] });
  }
  for (const sg of [-1, 1]) {
    const lr = sg < 0 ? "L" : "R";
    schritte.push({ n: "k" + lr, A: N, B: P(sg * end2[0], end2[1]), seite: sg, spiegel: true, vorn: true, winkel: F.kante, fen: F.fenster["k" + lr] });
  }
  // 3: Flügel (Falz von der Nase zur Hinterkante im Abstand kiel von der Mitte; die äußere Seite klappt zurück), 4: Mitte (beide Hälften zum Betrachter, der Kiel bleibt hinten unten).
  // Alles faltet zum Betrachter (+z): man sieht die Ecken herüberkommen, die Lagen liegen danach oben auf den Flügeln, der Druck bleibt auf den Flügeln sichtbar
  for (const sg of [-1, 1]) schritte.push({ n: "f" + (sg < 0 ? "L" : "R"), A: N, B: P(sg * kiel, -L / 2), seite: sg, spiegel: false, winkel: F.fluegel, fen: F.fenster.fluegel });
  for (const sg of [-1, 1]) schritte.push({ n: "m" + (sg < 0 ? "L" : "R"), A: N, B: P(0, -L / 2), seite: sg, spiegel: false, vorn: true, winkel: F.mitte, fen: F.fenster.mitte });
  // Reihenfolge der Drehungen je Punkt (innen zuerst): Zuklappen, Ecken, Kanten, Flügel (in der Hälfte), Mitte. Mit Zuklappen rücken die übrigen Fenster hinter dessen Fenster (FLIEGER.falt.fenster.halb)
  if (o.halb) { const h1 = F.fenster.halb[1]; for (const st of schritte) if (st.n !== "halb") st.fen = st.fen.map(v => h1 + (1 - h1) * v); }
  return { schritte, ax, bx, cx, L, B, N, H: P(0, -L / 2) };
}

// Polygon (Punkte { c: [x, y] flach, o: [x, y] Ruhelage, e: Falz der Kante zum nächsten Punkt, −1 = Rand des Blatts }) an der Linie A → B (Schritt i0) zerschneiden: [links, rechts].
// Die neue Kante auf der Schnittlinie bekommt den Falz i0 (Haarkante erst, wenn er sich faltet)
function schneide(poly, A, B, i0) {
  const sd = p => (B[0] - A[0]) * (p.c[1] - A[1]) - (B[1] - A[1]) * (p.c[0] - A[0]);
  const L = [], R = [], e = 1e-9;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], a = sd(p), b = sd(q);
    if (a >= -e) L.push(p); if (a <= e) R.push(p);
    if ((a > e && b < -e) || (a < -e && b > e)) {
      const u = a / (a - b), m = { c: [p.c[0] + (q.c[0] - p.c[0]) * u, p.c[1] + (q.c[1] - p.c[1]) * u], o: [p.o[0] + (q.o[0] - p.o[0]) * u, p.o[1] + (q.o[1] - p.o[1]) * u], e: p.e };
      L.push(m); R.push(m);
    }
  }
  const auf = p => Math.abs(sd(p)) <= 1e-7 * Math.hypot(B[0] - A[0], B[1] - A[1]);
  const marke = P => P.map((p, k) => ({ c: p.c, o: p.o, e: auf(p) && auf(P[(k + 1) % P.length]) ? i0 : p.e }));
  const flaeche = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i].c, b = P[(i + 1) % P.length].c; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
  return [L.length >= 3 && flaeche(L) > 1e-7 ? marke(L) : null, R.length >= 3 && flaeche(R) > 1e-7 ? marke(R) : null];
}
const spiegle = (p, A, B) => {
  const dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy, t = ((p[0] - A[0]) * dx + (p[1] - A[1]) * dy) / l2, fx = A[0] + dx * t, fy = A[1] + dy * t;
  return [2 * fx - p[0], 2 * fy - p[1]];
};

// ---------- Material: Vorderseite mit Druck, Rückseite Papier; Licht wie das Papier der Modelle (falt.js paperMaterial) ----------
const VS = `varying vec2 vUv; varying vec3 vW; void main() { vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const FS = `
  uniform sampler2D map; uniform float uMap; uniform float uDruck; uniform vec3 uPapier; uniform vec3 uL;
  varying vec2 vUv; varying vec3 vW;
  void main() {
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    if (dot(n, cameraPosition - vW) < 0.0) n = -n;
    float dif = dot(n, uL);
    float sh = 0.86 + 0.14 * max(dif, 0.0) - 0.11 * max(-dif, 0.0);
    vec3 c = uPapier;
    if (gl_FrontFacing && uMap > 0.5) { vec4 t = texture2D(map, vUv); c = mix(uPapier, t.rgb, t.a * uDruck); }
    gl_FragColor = vec4(c * sh, 1.0);
    #include <colorspace_fragment>
  }`;

// ---------- Papierflieger ----------
export function papierflieger(K, o) {
  const w = o.breite, h = o.hoehe, plan = faltPlan(w, h, o), S = plan.schritte;
  // Flächen: Rechteck, an jeder Falzlinie zerschnitten (in der flachen Lage nach den vorigen Schritten)
  let flaechen = [{ p: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(q => ({ c: q.slice(), o: q.slice(), e: -1 })), m: 0 }];
  S.forEach((st, i) => {
    const neu = [];
    for (const f of flaechen) {
      const [l, r] = schneide(f.p, st.A, st.B, i);
      for (const [teil, seite] of [[l, 1], [r, -1]]) {
        if (!teil) continue;
        const m = seite === st.seite ? f.m | (1 << i) : f.m;
        neu.push({ p: seite === st.seite && st.spiegel ? teil.map(q => ({ c: spiegle(q.c, st.A, st.B), o: q.o, e: q.e })) : teil, m });
      }
    }
    flaechen = neu;
  });
  // Achsen der Drehungen (Linie in der Ebene z = 0 des Blatts) und Vorzeichen: die bewegte Seite geht nach hinten (−z), mit vorn zum Betrachter (+z)
  const ACH = S.map(st => {
    const a = V3(st.A[0], st.A[1], 0), d = V3(st.B[0] - st.A[0], st.B[1] - st.A[1], 0).normalize();
    const vz = st.seite > 0 ? -1 : 1;                                             // links der Achse: negative Drehung führt nach −z
    return { a, d, vz: st.vorn ? -vz : vz };
  });
  // Ecken der Flächen (je Fläche eigene Punkte; Punkte auf einer Falzlinie liegen in beiden Nachbarflächen gleich), Dreiecke als Fächer, Kanten = Ränder der Flächen
  const pts = [], tri = [], kan = [], kanF = [];
  for (const f of flaechen) {
    const P = f.p; let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i].o, b = P[(i + 1) % P.length].o; s += a[0] * b[1] - b[0] * a[1]; }
    const i0 = pts.length; P.forEach(q => pts.push({ o: q.o, m: f.m }));
    for (let k = 1; k < P.length - 1; k++) { if (s < 0) tri.push(i0, i0 + k + 1, i0 + k); else tri.push(i0, i0 + k, i0 + k + 1); }
    for (let k = 0; k < P.length; k++) { kan.push(i0 + k, i0 + (k + 1) % P.length); kanF.push(P[k].e); }
  }
  const n = pts.length, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), lin = new Float32Array(kan.length * 3);
  pts.forEach((q, i) => { uv[2 * i] = (q.o[0] + w / 2) / w; uv[2 * i + 1] = (q.o[1] + h / 2) / h; });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setIndex(tri);
  const geoL = new THREE.BufferGeometry(); geoL.setAttribute("position", new THREE.BufferAttribute(lin, 3));
  let map = null;
  if (o.druck) { if (o.druck.isTexture) map = o.druck; else { map = new THREE.CanvasTexture(o.druck); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; } }
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, uMap: { value: map ? 1 : 0 }, uDruck: { value: 1 }, uPapier: { value: new THREE.Color(FLIEGER.papier) }, uL: { value: LICHT } },
    vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2
  });
  const mesh = new THREE.Mesh(geo, mat), kanten = new THREE.LineSegments(geoL, new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: FLIEGER.kante, depthWrite: false }));
  mesh.frustumCulled = kanten.frustumCulled = false; mesh.renderOrder = 3; kanten.renderOrder = 3;
  const gruppe = new THREE.Group(); gruppe.add(mesh, kanten); gruppe.visible = false; gruppe.matrixAutoUpdate = true;
  K.add(gruppe);

  // Faltstand f → Punkte: je Punkt die Drehungen der Schritte, die ihn bewegen, in ihrer Reihenfolge (Zuklappen, Ecken, Kanten, Flügel, Mitte)
  const tmp = V3(), q = new THREE.Quaternion();
  const ORD = S.map((st, i) => i);
  let fIst = -1;
  function form(f) {
    f = kl(f); if (Math.abs(f - fIst) < 1e-5) return; fIst = f;
    const wi = S.map(st => ((st.von || 0) + (st.winkel - (st.von || 0)) * fenster(f, st.fen)) * RAD);
    for (let i = 0; i < n; i++) {
      const p = pts[i]; tmp.set(p.o[0], p.o[1], 0);
      for (const j of ORD) {
        if (!(p.m & (1 << j)) || !wi[j]) continue;
        const A = ACH[j]; q.setFromAxisAngle(A.d, A.vz * wi[j]);
        tmp.sub(A.a).applyQuaternion(q).add(A.a);
      }
      pos[3 * i] = tmp.x; pos[3 * i + 1] = tmp.y; pos[3 * i + 2] = tmp.z;
    }
    // Haarkanten: Rand des Blatts immer, ein Falz erst, wenn er sich faltet (sonst fällt die Kante auf einen Punkt)
    for (let j = 0; j < kan.length; j += 2) {
      const fz = kanF[j / 2], an = fz < 0 || wi[fz] > .02, a = kan[j], b = an ? kan[j + 1] : a;
      lin.set([pos[3 * a], pos[3 * a + 1], pos[3 * a + 2], pos[3 * b], pos[3 * b + 1], pos[3 * b + 2]], 3 * j);
    }
    geo.attributes.position.needsUpdate = true; geoL.attributes.position.needsUpdate = true;
  }
  // Flugrahmen im Blatt: vorn = Nase, oben = +z (der Kiel liegt bei z = 0, die Hälften kommen nach vorn); Mitte des Fliegers = Mitte des aktiven Rechtecks
  const vorn = V3(plan.ax[0], plan.ax[1], 0), oben = V3(0, 0, 1), rechts = V3().crossVectors(oben, vorn);
  const qFl = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(rechts, oben, vorn)).invert();    // Blatt → Flugrahmen
  const mitte = V3(plan.cx, 0, 0);
  // Lage des Blatts: Mitte des Blatts bei p, Drehung q. Lage des Fliegers: Mitte bei p, Flugrichtung v, Querneigung, Maßstab
  const lageBlatt = (p, qq, s = 1) => ({ p: p.clone().add(mitte.clone().multiplyScalar(s).applyQuaternion(qq)), q: qq.clone(), s });
  const lageFlieger = (p, v, roll = 0, s = 1) => {
    const z = v.clone().normalize(), x = V3().crossVectors(V3(0, 1, 0), z); if (x.lengthSq() < 1e-8) x.set(1, 0, 0); x.normalize();
    const y = V3().crossVectors(z, x), c = Math.cos(roll), si = Math.sin(roll);
    const x2 = x.clone().multiplyScalar(c).addScaledVector(y, si), y2 = y.clone().multiplyScalar(c).addScaledVector(x, -si);
    const qw = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x2, y2, z));
    return { p: p.clone(), q: qw.multiply(qFl), s };
  };
  // Lage aus Flugrichtung v und der Richtung der Flügeloberseite oben (nicht nötig senkrecht zu v, sie wird gerade gerichtet): ohne Bezug auf „oben“ der Welt, also auch bei senkrechtem Flug
  // ohne Sprung (die Welt-Lage von lageFlieger hat dort keine eindeutige Querachse, der Flieger klappte durch)
  const lageOben = (p, v, oben, s = 1) => {
    const z = v.clone().normalize(), y = oben.clone().addScaledVector(z, -oben.dot(z));
    if (y.lengthSq() < 1e-10) { y.set(0, 0, 1).addScaledVector(z, -z.z); if (y.lengthSq() < 1e-10) y.set(1, 0, 0); }
    y.normalize();
    const x = V3().crossVectors(y, z), qw = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    return { p: p.clone(), q: qw.multiply(qFl), s };
  };
  // Lage setzen: p ist der Ort der Mitte des Fliegers (aktives Rechteck), die Gruppe sitzt um mitte versetzt
  function setze(L) {
    gruppe.quaternion.copy(L.q); gruppe.scale.setScalar(Math.max(1e-4, L.s));
    gruppe.position.copy(L.p).sub(mitte.clone().multiplyScalar(L.s).applyQuaternion(L.q));
    gruppe.visible = L.s > 1e-3;
  }
  const mische = (u, A, B) => ({ p: A.p.clone().lerp(B.p, u), q: A.q.clone().slerp(B.q, u), s: A.s + (B.s - A.s) * u });
  form(0);
  return {
    gruppe, form, setze, mische, lageBlatt, lageFlieger, lageOben,
    alsBlatt(p, qq) { setze(lageBlatt(p, qq)); }, alsFlieger(p, v, roll, s) { setze(lageFlieger(p, v, roll, s)); },
    druckNeu() { if (map) map.needsUpdate = true; },
    druckAn(o) { mat.uniforms.uDruck.value = kl(o); },                              // Deckkraft des Drucks (Kontakt: er blendet ein, während das HTML der Karte ausblendet)
    aus() { gruppe.visible = false; },
    // Nase des Fliegers in Welt (durch sie laufen alle Falze: sie bleibt beim Falten an ihrem Ort im Blatt), null, wenn er nicht sichtbar ist; dort sitzt der rote Punkt (Eröffnung, Ankunft: flug3d.js punktAn; Kontakt beim Heben: fliegerKonRaum)
    nase() { if (!gruppe.visible) return null; gruppe.updateWorldMatrix(true, false); return gruppe.localToWorld(V3(plan.N[0], plan.N[1], 0)); },
    // Heck des Fliegers in Welt (Mitte der Hinterkante, liegt wie die Nase auf der Achse aller Falze: sie bleibt beim Falten an ihrem Ort im Blatt); Nase bis Heck ist der Kiel, an dem die Spur hängt (flug3d.js flugTeile anhaengen)
    heck() { if (!gruppe.visible) return null; gruppe.updateWorldMatrix(true, false); return gruppe.localToWorld(V3(plan.H[0], plan.H[1], 0)); },
    laenge: plan.L,                                                                  // Länge des gefalteten Fliegers (Einheiten des Blatts, entlang der Nase; flug3d.js: gleiche Größe im Bild)
    get faltstand() { return fIst; }
  };
}

// ---------- Weiche Ausrichtung (24.11.2026, Erik: „das Drehen des Fliegers fühlt sich teils etwas abrupt an“) ----------
// Alles hängt nur an der Bahn, nie an der Zeit: Richtung = gemittelte Sehnen über ein Fenster um die Stelle (Bruchteil der Länge des Fliegers, FLIEGER.glatt), Neigung der Nase weich
// begrenzt (tanh statt hartem Anschlag), Querlage aus der Krümmung (weich begrenzt) und über die Bahn gemittelt (so ändert sie sich höchstens so schnell, wie die Bahn lang ist: vorwärts wie
// rückwärts, bei jedem Scrollsprung dieselbe Lage an derselben Stelle).
export const sanft = (x, m) => m * Math.tanh(x / m);                                   // weiche Begrenzung auf ±m (Steigung 1 bei 0, nie ein Knick)
// Neigung der Richtung v (Einheitsvektor) weich auf etwa ±steil (Bogenmaß) begrenzt; fast senkrecht (kein Richtungsbezug) bleibt die waagerechte Richtung aus fallback
export function weichSteil(v, steil, fallback) {
  const m = steil * FLIEGER.glatt.steilWeich, e = Math.asin(kl(v.y, -1, 1)), e2 = sanft(e, m), hz = Math.hypot(v.x, v.z);
  if (hz < 1e-5) { const f = fallback && Math.hypot(fallback.x, fallback.z) > 1e-6 ? fallback : V3(1, 0, 0), h = Math.hypot(f.x, f.z); return V3(f.x / h * Math.cos(e2), Math.sin(e2), f.z / h * Math.cos(e2)); }
  const c = Math.cos(e2) / hz; return V3(v.x * c, Math.sin(e2), v.z * c);
}
// gewichtetes Mittel von fn(Versatz) über die Versätze −3 … 3 · schritt (Dreiecksgewichte 1 2 3 4 3 2 1)
export function mittel(fn, schritt) { let s = 0; for (let k = -3; k <= 3; k++) s += fn(k * schritt) * (4 - Math.abs(k)); return s / 16; }

// ---------- Weiche Linie (25.11.2026, Erik: „durchgehend organische, weiche Fluglinie ohne feine Knicke“) ----------
// Alle Bahnen der Gesamtfassung (Eröffnung, Migration, Shops, Kontakt, Ankunft der Schleife) laufen hierdurch. Die Catmull-Rom-Kurve durch die Stützpunkte ist nur in Ort und Richtung stetig (C1): ihre Krümmung
// springt an jedem Stützpunkt, und fast gerade Punktfolgen mit kleinem Winkel dazwischen werden zu zwei Geraden mit feinem Knick und plötzlicher Kurve. Darum wird die Kurve dicht abgetastet, nach Bogenlänge
// gleichmäßig verteilt und mit einem Kastenfilter über die Bogenlänge gemittelt, dreimal hintereinander (wie ein kubischer B-Spline: Ort, Richtung UND Krümmung stetig, die Krümmung wechselt gleichmäßig).
// Breite: weite = Anteil der Bahnlänge je Durchgang (Vorgabe WEITE). Sie wächst von den festen Enden aus mit dem Abstand (höchstens gleich dem Abstand: die Fenster liegen immer ganz in der Bahn und
// symmetrisch um den Punkt): an den festen Enden (fest: Indizes der Stützpunkte, Vorgabe erster und letzter, auch mittendrin möglich) bleiben Ort UND Richtung exakt die der Catmull-Rom-Kurve, an der
// Naht zur flachen Linie entsteht kein neuer Knick. roh: Nummern der Abschnitte zwischen den festen Stützpunkten, die unverändert bleiben (Kontakt: der Viertelbogen am Schlusspunkt). Vor dem ersten und
// nach dem letzten festen Stützpunkt (gedachte Punkte von flugbahn) bleibt die Kurve unverändert.
// Nur Glätten zöge jede Kurve nach innen (ein Bogen vom Radius ρ rückte um σ² / 2ρ auf seinen Mittelpunkt zu: die Bahn kröche in Tischbeine und Modelle, um die sie vorher herumlief). Darum läuft das
// Verfahren doppelt (S = 2 · G(Q) − G(G(Q)), G = die drei Durchgänge): was der erste Durchlauf nach innen nimmt, schlägt der zweite wieder auf, ein Kreisbogen bleibt, wo er war (die Übertragung 2g − g²
// ist bis zur vierten Ordnung 1), nur das Feine verschwindet; die Bahn weicht dadurch kaum von der Catmull-Rom-Kurve ab (gemessen Eröffnung: im Mittel unter 0,1, an den Knicken bis 0,25 Welteinheiten bei
// 26 Länge). Beide Läufe erhalten Ort und Richtung an den festen Enden.
// Rückgabe: { laenge, kt (Anteil der Bahn an jedem Stützpunkt, nach Bogenlänge der geglätteten Bahn: Scrollweg und Ablauf bleiben an denselben Stützpunkten), bei(u) → Punkt beim Anteil u (0 … 1),
// punkte(n) → n + 1 Punkte gleichmäßig nach Bogenlänge, abweichung = größter Abstand zur Catmull-Rom-Kurve, proben = geglättete Proben (x, y, z hintereinander) }
const WEITE = .05, TEILE = 1500;
export function weicheLinie(pts, o = {}) {
  const N = pts.length, kurve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const m = Math.max(1, Math.ceil(4000 / (N - 1))), M = (N - 1) * m, c = new Float64Array(M + 1), D = new Array(M + 1);
  for (let j = 0; j <= M; j++) { D[j] = kurve.getPoint(j / M); if (j) c[j] = c[j - 1] + D[j].distanceTo(D[j - 1]); }
  // gleichmäßig nach Bogenlänge (K + 1 Proben); sK: Lage der Stützpunkte in Proben
  const K = o.teile || TEILE, L0 = Math.max(1e-9, c[M]), Q = new Float64Array(3 * (K + 1)), sK = [];
  for (let i = 0; i < N; i++) sK.push(c[i * m] / L0 * K);
  for (let k = 0, j = 0; k <= K; k++) {
    const s = k / K * L0; while (j < M - 1 && c[j + 1] < s) j++;
    const f = c[j + 1] > c[j] ? kl((s - c[j]) / (c[j + 1] - c[j])) : 0, a = D[j], b = D[j + 1];
    Q[3 * k] = a.x + (b.x - a.x) * f; Q[3 * k + 1] = a.y + (b.y - a.y) * f; Q[3 * k + 2] = a.z + (b.z - a.z) * f;
  }
  // Abschnitte zwischen je zwei festen Stützpunkten (fest, aufsteigend): [von, bis, geglättet?]; roh: Nummern der Abschnitte, die unverändert bleiben (Kontakt: der Viertelbogen am Schlusspunkt)
  const fest = o.fest || [0, N - 1], roh = o.roh || [], hmax = (o.weite ?? WEITE) * K;
  const AB = fest.slice(1).map((b, j) => [sK[fest[j]], sK[b], !roh.includes(j)]);
  // ein Durchgang: Mittel über [k − h, k + h] der Linie zwischen den Proben (Summen der Flächen), h = Abstand zum nächsten festen Ende, weich auf hmax begrenzt
  const F = new Float64Array(3 * (K + 2));
  const durchgang = A => {
    for (let d = 0; d < 3; d++) { F[d] = 0; for (let k = 0; k < K; k++) F[3 * (k + 1) + d] = F[3 * k + d] + (A[3 * k + d] + A[3 * (k + 1) + d]) / 2; }
    const I = (x, d) => { const i = Math.min(K - 1, Math.floor(x)), f = x - i, a = A[3 * i + d], b = A[3 * (i + 1) + d]; return F[3 * i + d] + f * (a + (b - a) * f / 2); };
    const B = Float64Array.from(A);
    for (const [sa, sb, glatt] of AB) {
      if (!glatt) continue;
      for (let k = Math.ceil(sa); k <= Math.floor(sb); k++) {
        const hr = Math.min(k - sa, sb - k), h = hr / Math.sqrt(1 + (hr / hmax) * (hr / hmax));
        if (h < 1e-6) continue;
        for (let d = 0; d < 3; d++) B[3 * k + d] = (I(k + h, d) - I(k - h, d)) / (2 * h);
      }
    }
    return B;
  };
  // doppelter Lauf gegen das Schrumpfen nach innen (siehe oben): S = 2 · G(Q) − G(G(Q)), G = drei Durchgänge
  const G = A => { let X = A; for (let i = 0; i < 3; i++) X = durchgang(X); return X; };
  const S1 = G(Q), S2 = G(S1), S = new Float64Array(S1.length);
  for (let i = 0; i < S.length; i++) S[i] = o.treu === false ? S1[i] : 2 * S1[i] - S2[i];
  // Bogenlänge der geglätteten Linie, größte Abweichung von der Catmull-Rom-Kurve
  const cum = new Float64Array(K + 1); let ab = 0;
  for (let k = 1; k <= K; k++) cum[k] = cum[k - 1] + Math.hypot(S[3 * k] - S[3 * k - 3], S[3 * k + 1] - S[3 * k - 2], S[3 * k + 2] - S[3 * k - 1]);
  for (let k = 0; k <= K; k++) ab = Math.max(ab, Math.hypot(S[3 * k] - Q[3 * k], S[3 * k + 1] - Q[3 * k + 1], S[3 * k + 2] - Q[3 * k + 2]));
  const Lg = cum[K], cumBei = x => { x = kl(x, 0, K); const i = Math.min(K - 1, Math.floor(x)); return cum[i] + (cum[i + 1] - cum[i]) * (x - i); };
  const bei = (u, v = V3()) => {
    const s = kl(u) * Lg; let a = 0, b = K;
    while (b - a > 1) { const mid = (a + b) >> 1; if (cum[mid] <= s) a = mid; else b = mid; }
    const f = cum[b] > cum[a] ? (s - cum[a]) / (cum[b] - cum[a]) : 0;
    return v.set(S[3 * a] + (S[3 * b] - S[3 * a]) * f, S[3 * a + 1] + (S[3 * b + 1] - S[3 * a + 1]) * f, S[3 * a + 2] + (S[3 * b + 2] - S[3 * a + 2]) * f);
  };
  return { laenge: Lg, kt: sK.map(s => cumBei(s) / Lg), bei, punkte: n => Array.from({ length: n + 1 }, (_, i) => bei(i / n)), abweichung: ab, proben: S };
}

// ---------- Flugbahn: Catmull-Rom (zentripetal) durch die Stützpunkte, weich geglättet (weicheLinie), gleichmäßig nach Bogenlänge; Querneigung aus der Kursänderung (wie STADT flug.js) ----------
// o.fenster: Länge des Fliegers in Welt (Fenster der Glättung, Vorgabe 6 % der Bahn)
export function flugbahn(punkte, o = {}) {
  const P = punkte.map(p => p.isVector3 ? p.clone() : V3(...p));
  // Richtung am Anfang und am Ende: gedachter Punkt davor bzw. danach
  if (o.start) P.unshift(P[0].clone().addScaledVector(o.start.clone().normalize(), -P[0].distanceTo(P[1]) * .5));
  if (o.ende) P.push(P[P.length - 1].clone().addScaledVector(o.ende.clone().normalize(), P[P.length - 1].distanceTo(P[P.length - 2]) * .5));
  // die echten Enden (nicht die gedachten Punkte) bleiben mit Ort und Richtung fest
  const kurve = weicheLinie(P, { fest: [o.start ? 1 : 0, o.ende ? P.length - 2 : P.length - 1] });
  // Anteil der echten Bahn (ohne die gedachten Punkte)
  const Lg = kurve.laenge;
  const u0 = o.start ? kurve.kt[1] : 0, u1 = o.ende ? kurve.kt[P.length - 2] : 1, NEIG = FLIEGER.bahn, GL = FLIEGER.glatt;
  // Fenster in Anteilen der ganzen Kurve (u): Länge des Fliegers (Welt) / Länge der Kurve
  const hw = kl(GL.richtung * (o.fenster || .06 * Lg) / Lg, .004, .1);
  const pt = w => kurve.bei(w);
  const sehne = (w, h) => pt(w + h).sub(pt(w - h)).normalize();
  const richt = w => sehne(w, hw * .5).add(sehne(w, hw)).addScaledVector(sehne(w, hw * 1.8), .8).normalize();
  const kurs = w => { const t = richt(w); return Math.atan2(t.x, t.z); };
  const rollRoh = w => { let d = kurs(w + hw * GL.krumm) - kurs(w - hw * GL.krumm); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return sanft(-d * NEIG.neigung * .02 / (2 * hw * GL.krumm), NEIG.max); };
  return {
    laenge: Lg * (u1 - u0),
    bei(u) {
      const uu = u0 + (u1 - u0) * kl(u), p = pt(uu), v = weichSteil(richt(uu), NEIG.steil, null);
      return { p, v, roll: mittel(k => rollRoh(uu + k), hw * GL.roll) };
    }
  };
}

// ---------- Auftritt aus einem Fortschritt x (0 … 1) ----------
// plan: blatt() → { p, q } Lage des Blatts (Mitte, Drehung); falten [a, b]: Faltstand 0 → 1, dabei hebt es um heben ab (Welt); flug [c, d]: entlang bahn (flugbahn), zu Beginn dreht er sich aus der Faltlage
// in die Bahn (FLIEGER.bahn.einschwenken des Flugs); landen [e, g] mit ziel() → { p, q }: entfaltet sich in diese Blattlage; ohne ziel taucht er am Ende der Bahn ein (Maßstab → 0 auf dem letzten Stück, ein).
// rast: { p, v } wartende Lage nach dem Falten (Shops: der Flieger liegt vor der Halle), sonst beginnt der Flug in der Faltlage. gross(u): Maßstab im Flug (Vorgabe 1). Ergebnis: sichtbar (bool)
export function auftritt(fl, x, plan) {
  const [a, b] = plan.falten || [0, 0], [c, d] = plan.flug || [1, 1];
  if (x <= a) { fl.aus(); return false; }
  const B0 = plan.blatt ? plan.blatt() : null;
  const hebe = plan.heben ? V3(...plan.heben) : V3();
  // Lage beim Falten: das Blatt hebt sich dabei um heben (Welt) aus seiner Lage
  const faltLage = u => fl.lageBlatt(B0.p.clone().addScaledVector(hebe, u), B0.q);
  if (x < b) {
    const u = kl((x - a) / Math.max(1e-6, b - a));
    fl.form(u);
    if (plan.rast && u > FLIEGER.bahn.legen) {
      // die letzten Teile des Faltens: aus der Faltlage in die wartende Lage
      const R = fl.lageFlieger(V3(...plan.rast.p), V3(...plan.rast.v), 0, 1), w = weich((u - FLIEGER.bahn.legen) / (1 - FLIEGER.bahn.legen));
      fl.setze(fl.mische(w, faltLage(1), R));
    } else fl.setze(faltLage(weich(u)));
    return true;
  }
  fl.form(1);
  const start = plan.rast ? fl.lageFlieger(V3(...plan.rast.p), V3(...plan.rast.v), 0, 1) : faltLage(1);
  if (x < c) { fl.setze(start); return true; }
  const [e, g] = plan.landen || [d, d];
  if (x <= d || !plan.ziel) {
    const u = kl((x - c) / Math.max(1e-6, d - c)), q = plan.bahn.bei(u), gr = plan.gross ? plan.gross(u) : 1;
    let L = fl.lageFlieger(q.p, q.v, q.roll, gr);
    const ein = FLIEGER.bahn.einschwenken;
    if (u < ein) L = fl.mische(weich(u / ein), start, L);
    if (!plan.ziel && plan.ein && u > 1 - plan.ein) L.s *= 1 - weich((u - (1 - plan.ein)) / plan.ein);
    if (!plan.ziel && x > d) L.s = 0;
    fl.setze(L);
    return L.s > 1e-3;
  }
  // landen: aus dem Ende der Bahn in die Blattlage am Ziel, dabei entfaltet er sich
  const u = kl((x - e) / Math.max(1e-6, g - e)), Z = plan.ziel(), q = plan.bahn.bei(1);
  const A = fl.lageFlieger(q.p, q.v, q.roll, plan.gross ? plan.gross(1) : 1), Bz = fl.lageBlatt(Z.p, Z.q);
  fl.form(1 - fenster(u, FLIEGER.bahn.entfalten));
  fl.setze(fl.mische(weich(kl(u / FLIEGER.bahn.entfalten[1])), A, Bz));
  return true;
}

// ---------- Szenen ----------
const lageVon = obj => { const p = V3(), q = new THREE.Quaternion(), s = V3(); obj.matrix.decompose(p, q, s); return { p, q }; };
// Stützpunkte zwischen A und B: [Anteil, + Höhe, + Tiefe]
const zwischen = (A, B, liste) => liste.map(([u, dy, dz]) => A.clone().lerp(B, u).add(V3(0, dy, dz)));

// Migration: im Schritt transfer (ablauf.js MIG_PLAN, Ablauf und Stücke unverändert) löst sich die Katalogseite 46 vom Röhrenmonitor, faltet sich vor ihm zum Flieger, segelt in einem großen Bogen
// über die Mitte zum Flachbildschirm und taucht in ihn ein (danach wechselt er zur Katalogseite). o: { crtFr, scr (Flächen der Bildschirme), uvAlt, neuMitte, kA } aus modelle-migration.js. o.handy: Handy (FLIEGER.mig.handy).
export function fliegerMigration(K, o) {
  if (K.narrow) return null;
  // Handy (o.handy, die Szene baut dort wie im Breitbild, K.narrow ist falsch): FLIEGER.mig.handy überstimmt die Werte (Bahn, Größe), die Geräte stehen anders (lage.js MIG.handy)
  const { F } = K, M = o.handy && FLIEGER.mig.handy ? { ...FLIEGER.mig, ...FLIEGER.mig.handy } : FLIEGER.mig, R0 = altLage("d").l, w = R0.w * o.kA, h = R0.h * o.kA;
  const cv = document.createElement("canvas"); cv.width = 600; cv.height = Math.round(600 * R0.h / R0.w);
  const cx = cv.getContext("2d"); cx.fillStyle = "#f3f1ea"; cx.fillRect(0, 0, cv.width, cv.height);
  const fl = papierflieger(K, { breite: w, hoehe: h, druck: cv, nase: "oben" });
  bildBereit(BILDER.seiten[M.seite]).then(im => { if (im && im.naturalWidth) { cx.imageSmoothingQuality = "high"; cx.drawImage(im, 0, 0, cv.width, cv.height); fl.druckNeu(); } });
  const pose = (nd, uv) => { const q = new THREE.Object3D(); F.attach(nd, q, nd.uv(...uv), nd.n, -1, M.lift); return q; };
  const pA = pose(o.crtFr, o.uvAlt(R0.x + R0.w / 2, R0.y + R0.h / 2)), pB = pose(o.scr, o.neuMitte);
  const T = MIG_PLAN.find(q => q.n === "transfer");
  let bahn = null, schluessel = "";
  K.anim(() => {
    const x = (K.szT - T.t0) / (T.t1 - T.t0);
    if (!(x > 0 && x < 1)) { fl.aus(); return; }
    const A = lageVon(pA), B = lageVon(pB), nA = V3(0, 0, 1).applyQuaternion(A.q), nB = V3(0, 0, 1).applyQuaternion(B.q);
    const heben = nA.clone().multiplyScalar(M.heben), s0 = A.p.clone().add(heben), s1 = B.p.clone();
    const k = [...s0.toArray(), ...s1.toArray()].map(v => v.toFixed(3)).join();
    if (k !== schluessel) { schluessel = k; bahn = flugbahn([s0, ...zwischen(s0, s1, M.bahn), s1], { ende: nB.clone().negate(), fenster: fl.laenge * (1 + M.gross) / 2 }); }
    auftritt(fl, x, { blatt: () => A, falten: M.falten, heben: heben.toArray(), flug: M.flug, bahn, ein: M.ein, gross: u => 1 + (M.gross - 1) * Math.pow(Math.sin(Math.PI * u), 1.3) });
  });
  return fl;
}

// Shops: der Flieger bringt den Lieferschein. Im Schritt heraus (der Punkt verlässt die Halle) faltet sich der Lieferschein vor dem Tor zum Flieger und legt sich dort hin; nach dem Hausbau (Schritt anflug,
// ablauf.js SHOP_PLAN) fliegt er zur Terrasse und entfaltet sich vor ihr zum stehenden Lieferschein, dann kommt der Haken „geliefert“. Solange er Flieger ist, ist der Lieferschein (slip) aus.
// o: { slip (Gruppe des Lieferscheins), druck (Textur seines Belegs), G (lage.js lageShop) }. Breitbild und Handy (dort FLIEGER.shop.handy; Start bei SN statt XT).
export function fliegerShops(K, o) {
  // Handy (30.11.2026, Erik: „Überall wie am Desktop“): der Lieferschein faltet sich dort, wo er am Handy steht (lage.js lageShop SN, hinter der mittleren Halle), im Schritt heraus zum Flieger, fliegt im
  // schmalen Feld über die Hallen zur Terrasse und entfaltet sich vor ihr (XB), FLIEGER.shop.handy (Bahn, Anteile, Wartelage); der feste Lieferschein (modelle-shops.js slipXZ, SN.weg/neu) ist solange aus
  const N = !!K.narrow;
  if (N && !FLIEGER.shop.handy) return null;
  const G = o.G, M = N ? { ...FLIEGER.shop, ...FLIEGER.shop.handy } : FLIEGER.shop, tief = SHOP.schein.tief, X0 = N ? G.SN.x : G.XT, Z0 = N ? G.SN.z : G.ZL;
  const fl = papierflieger(K, { breite: G.SW, hoehe: G.SHT2, druck: o.druck, nase: "oben" });
  // Lage des stehenden Blatts bei x (wie modelle-shops.js: Fußpunkt auf der Lauflinie, Blatt tief dahinter, um kipp nach hinten geneigt; die Vorderseite knapp vor dem Karton)
  const qS = new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -G.KIPP);
  const blattBei = (X, Z = G.ZL) => ({ p: V3(X, G.SHT2 / 2 * Math.cos(G.KIPP), Z - tief - G.SHT2 / 2 * Math.sin(G.KIPP)).add(V3(0, 0, .011).applyQuaternion(qS)), q: qS });
  const H = SHOP_PLAN.find(q => q.n === "heraus"), A = SHOP_PLAN.find(q => q.n === "anflug"), T0 = H.t0, T1 = A.t1, X = t => (t - T0) / (T1 - T0);
  const inH = u => X(H.t0 + (H.t1 - H.t0) * u), inA = u => X(A.t0 + (A.t1 - A.t0) * u);
  const rast = { p: [X0 + M.rast[0], M.rast[1], Z0 + M.rast[2]], v: [1, 0, 0] };
  // Bahn: aus der wartenden Lage vor der Halle (links außerhalb des Bildes der Terrasse) hoch, oben quer ins Bild, in einer weiten Kurve über der Terrasse zurück und zum Ziel (Stützpunkte relativ zum Ziel)
  const ziel = blattBei(G.XB), r0 = V3(...rast.p), e = ziel.p.clone().add(V3(...M.anflug));
  const bahn = flugbahn([r0, ...M.bahn.map(d => ziel.p.clone().add(V3(...d))), e], { start: V3(1, .35, 0), ende: ziel.p.clone().sub(e), fenster: fl.laenge });
  const plan = { blatt: () => blattBei(X0, Z0), falten: [inH(M.falten[0]), inH(M.falten[1])], heben: M.heben, rast, flug: [inA(M.flug[0]), inA(M.flug[1])], landen: [inA(M.landen[0]), 1], ziel: () => ziel, bahn };
  K.anim(() => {
    const x = X(K.szT);
    if (!(x > plan.falten[0] && x < 1)) { fl.aus(); return; }
    o.slip.visible = false;
    auftritt(fl, x, plan);
  });
  return fl;
}

// Kontakt: nach dem Halt wege (die Linie endet im Schlusspunkt hinter „geht“) klappt die Karte im Schritt abflug zu, faltet sich zum Flieger (die Nachricht ist abgeschickt), hebt von der Tafel ab und fliegt
// oben rechts aus dem Bild (Richtung Seitenanfang, Schleife zur Eröffnung). Der Bauzustand b läuft dafür von KON_BZ.abflug[0] bis [1] (ablauf.js KON_PLAN). Ein Deckblatt in Tafelfarbe deckt die Karte des
// Faltmodells ab, Schein und Keil auf der Tafel gehen mit. o: { G (lage.js lageKon), schein, keil (Drucke, modelle-kontakt.js), halbVon (Grad: das Blatt beginnt angelehnt wie das echte, KON.blatt.offen) }.
// Druck der Karte: Überschrift links, Kontaktwege rechts (wie das HTML auf der Karte; der rote Schlusspunkt ist nicht gedruckt: den Punkt trägt die rote Kugel im Raum, flug3d.js fliegerKonRaum).
export function fliegerKontakt(K, o) {
  // Handy (30.11.2026, Erik: „Überall wie am Desktop“, „Überschrift auf die Karte“): wie im Breitbild steht die Überschrift auf der Karte im Feld (seite.js ART.kon.karteHandy), die Karte faltet sich mit ihrem
  // Druck zum Flieger und fliegt aus dem Schlusspunkt wie am Desktop (flug3d.js fliegerKonRaum mit FLIEGER.kon.raum.handy: Bahn, Größe, Dicke und Punkt fürs kleine Feld); die Kontaktwege stehen unter dem Feld
  const G = o.G, M = FLIEGER.kon, [b0, b1] = KON_BZ.abflug;
  const druck = karteDruck(G), fl = papierflieger(K, { breite: G.cw, hoehe: G.ch, druck, halb: true, halbVon: o.halbVon || 0 });
  // Druck aus der Lage der HTML-Texte (seite.js ART.kon.druckLage, bei jedem Neuaufbau); die Schriften der Karte laden erst bei Gebrauch: danach noch einmal
  let lage = null;
  fl.drucken = L => { lage = L; karteDruck(G, druck, L); fl.druckNeu(); };
  if (document.fonts && document.fonts.load) Promise.all(['400 54px "Newsreader N4"', 'italic 300 54px "Newsreader N4"', '500 20px "Inter"', '300 20px "Inter"'].map(f => document.fonts.load(f).catch(() => {})))
    .then(() => { karteDruck(G, druck, lage); fl.druckNeu(); });
  const mitte = V3((G.kx0 + G.kx1) / 2, (G.ky0 + G.ky1) / 2, G.ZB + M.z), q0 = new THREE.Quaternion();
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(G.cw + .03, G.ch + .03), K.paperMaterial("#e9ecf1"));
  deck.visible = false; deck.frustumCulled = false; K.add(deck);
  // Runde 2 (22.11.2026): das Deckblatt liegt auf der Tafelfläche (o.tafel, Knoten des Faltmodells) und legt sich mit ihr flach, wenn sie sich am Ende des Abflugs zurücklegt (lage.js KON.abbau);
  // ohne Knoten steht es wie bisher frei vor der Tafel
  if (o.tafel && K.onPanel) K.onPanel(o.tafel, { mesh: deck }, G.bw / 2, (G.ky0 + G.ky1) / 2, 1, null, M.zDeck);
  else deck.position.set(mitte.x, mitte.y, G.ZB + M.zDeck);
  // Schein der Karte und Keil (Schatten des angelehnten Blatts, modelle-kontakt.js) gehen mit dem Zuklappen der Karte weg (Fenster halb des Faltens, lage.js fliegerKonHalb)
  const [xH0, xH1] = fliegerKonHalb(), bH0 = b0 + (b1 - b0) * xH0, bH1 = b0 + (b1 - b0) * xH1;
  for (const pr of [o.schein, o.keil]) if (pr) { const an = pr.sched; pr.sched = b => (an ? an(b) : K.sm((b - pr.on) / pr.fade)) * (1 - weich((b - bH0) / (bH1 - bH0))); }
  const blatt = { p: mitte, q: q0 };
  const s0 = fl.lageBlatt(mitte.clone().add(V3(...M.heben)), q0).p;
  const bahn = flugbahn([s0, ...M.bahn.map(d => s0.clone().add(V3(...d))), s0.clone().add(V3(...M.ende))], { start: V3(...(M.start || [.6, .1, .8])), fenster: fl.laenge });
  // Polish P5 (23.11.2026, Plan A9): nach dem Zuklappen dreht sich das Blatt beim Falten aus der Ebene der Tafel in Flugrichtung (lage.js FLIEGER.kon.lage: roll um die Längsachse, gier um die
  // Senkrechte, im Fenster fenster des Faltstands); mit heben löst es sich dabei von der Tafel und steht in Perspektive, statt als flacher Umriss auf ihr zu liegen. Der Flug beginnt aus dieser Lage.
  const LG = M.lage, GRAD = Math.PI / 180, qR = new THREE.Quaternion(), qG = new THREE.Quaternion(), AX = V3(1, 0, 0), AY = V3(0, 1, 0);
  let xIst = 0;
  const lageBei = x => {
    if (!LG) return blatt;
    const w = fenster(kl((x - M.falten[0]) / (M.falten[1] - M.falten[0])), LG.fenster);
    qR.setFromAxisAngle(AX, LG.roll * w * GRAD); qG.setFromAxisAngle(AY, LG.gier * w * GRAD);
    return { p: mitte, q: qG.clone().multiply(qR) };
  };
  const plan = { blatt: () => lageBei(xIst), falten: M.falten, heben: M.heben, flug: M.flug, bahn };
  // Polish P5 (A9): weicher Schatten des Fliegers auf der Tafel, sobald die Karte zu ist (vorher trugen Schein und Keil die Karte): er liegt um die Höhe des Fliegers über der Tafel nach rechts
  // unten versetzt (Licht von links oben wie lage.js/kern-klein.js SCHATTEN), wird mit der Höhe weicher und blasser und ist fort, bevor sich die Tafel zurücklegt (lage.js FLIEGER.kon.schatten)
  const SH = M.schatten, schatten = SH ? (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 64;
    const x = cv.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(110,150,205,1)"); g.addColorStop(.5, "rgba(110,150,205,.7)"); g.addColorStop(1, "rgba(110,150,205,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    m.visible = false; m.frustumCulled = false; K.add(m); return m;
  })() : null;
  const box = new THREE.Box3(), bc = V3(), bs = V3();
  const schattenBei = x => {
    if (!schatten) return;
    const an = weich((x - xH1) / SH.ein) * (1 - weich((x - SH.aus[0]) / (SH.aus[1] - SH.aus[0])));
    if (!(an > .002) || !fl.gruppe.visible) { schatten.visible = false; return; }
    box.setFromObject(fl.gruppe, true); box.getCenter(bc); box.getSize(bs);
    const h = Math.max(0, bc.z - G.ZB), a = SH.a * an * (1 - weich(h / SH.weg)), r = SH.weich * h;
    schatten.visible = a > .002; schatten.material.opacity = a;
    schatten.position.set(bc.x + SH.versatz[0] * h, bc.y + SH.versatz[1] * h, G.ZB + M.zDeck + .004);
    schatten.scale.set(bs.x * SH.gross + r, (.5 * bs.y + .25 * bs.z) * SH.gross + r, 1);
  };
  // Stand bei b (auch von außen: buehne3d.js nase(b) ruft ihn vor dem Zeichnen; seit 26.11.2026 braucht ihn die Seite nicht mehr, der Punkt steht im Schlusspunkt)
  // Loop-Flug (24.11.2026): mit fl.raum (flug3d.js fliegerKonRaum, buehne3d.js kontakt) fliegt er ab dem Zuklappen wie der Flieger der Eröffnung (Bahn, Schlauch, Kugel, Querneigung); x kommt dann
  // aus dem Scrollstand (fl.xAussen, seite.js ART.kon.vorher) und läuft über 1 hinaus, solange die Bühne sich löst (bis raum.ende). Der Druck geht im Flug (FLIEGER.kon.raum.druckAus).
  const bei = b => {
    const RA = fl.raum, x = RA && Number.isFinite(fl.xAussen) ? fl.xAussen : (b - b0) / (b1 - b0);
    xIst = x;
    deck.visible = x > 0 && !(o.ausAb !== undefined && b >= o.ausAb);           // liegt die Tafel flach (Abbau), geht das Deckblatt mit ihrer Farbe (o.ausAb, modelle-kontakt.js)
    if (!(x > 0)) { fl.aus(); if (RA) RA.aus(); if (schatten) schatten.visible = false; return; }
    // der Flieger ist aus dem Bild (x ≥ raum.ende): nur die Spur bleibt, bis zum Ende der Bahn (kein loses Ende, flug3d.js fliegerKonRaum nach)
    if (x >= (RA ? RA.ende : 1)) { fl.aus(); if (RA) RA.nach(); if (schatten) schatten.visible = false; return; }
    fl.druckAn((M.druck > 0 ? x / M.druck : 1) * (RA ? 1 - fenster(x, M.raum.druckAus) : 1));
    // ruhiger Kopf bis falten[0]: das Blatt liegt wie die echte Karte (angelehnt, halbVon), nur sein Druck blendet ein, während das HTML der Karte ausblendet
    if (x <= M.falten[0]) { fl.form(0); fl.alsBlatt(blatt.p, blatt.q); if (RA) RA.aus(); if (schatten) schatten.visible = false; return; }
    if (RA) RA.stand(x, lageBei); else auftritt(fl, x, plan);
    schattenBei(x);
  };
  fl.bei = bei;
  K.anim(bei);
  return fl;
}
// Druck der Klappkarte (Entwurfs-px wie lage.js KON.mass, doppelt aufgelöst): links die Überschrift, rechts die Kontaktwege mit ihren Trennlinien und der Ortszeile, wie stil.css .kkopf und .wege.
// L (seite.js ART.kon.druckLage): die gemessene Lage der HTML-Texte (texte: t, x, y = Oberkante der Zeile, lh, fs, fam, w, st, col, ls; linien: x0, x1, y, h, col) – dann steht der Druck genau dort,
// wo das HTML stand (die Grundlinie aus den Schriftmaßen der Leinwand: Zeilenkasten lh, Inhalt A + D mittig darin, wie CSS). Ohne L die feste Vorlage.
function karteDruck(G, cv = document.createElement("canvas"), L = null) {
  const M = G.M, s = 2; cv.width = M.W * s; cv.height = M.H * s;
  const x = cv.getContext("2d"); x.setTransform(s, 0, 0, s, 0, 0);
  x.fillStyle = FLIEGER.papier; x.fillRect(0, 0, M.W, M.H);
  if (L) {
    for (const l of L.linien) { x.fillStyle = l.col; x.fillRect(l.x0, l.y, l.x1 - l.x0, l.h); }
    x.textBaseline = "alphabetic";
    for (const t of L.texte) {
      x.font = `${t.st} ${t.w} ${t.fs}px ${t.fam}`; x.fillStyle = t.col; x.letterSpacing = t.ls + "px";
      const m = x.measureText("Hg"), A = m.fontBoundingBoxAscent || t.fs * .8, D = m.fontBoundingBoxDescent || t.fs * .2;
      x.fillText(t.t, t.x, t.y + (t.lh - (A + D)) / 2 + A);
    }
    return cv;
  }
  const tinte = "#303033", grau = "#66666a", ix = 46;
  x.fillStyle = tinte; x.textBaseline = "alphabetic";
  x.font = '400 54px "Newsreader N4", Georgia, serif'; x.fillText("Schreiben Sie mir,", ix, 154);
  x.font = 'italic 300 54px "Newsreader N4", Georgia, serif'; x.fillText("worum es geht", ix, 217);
  const X0 = M.falz + ix, Wd = M.falz - 2 * ix, wege = [["Mail", "mail@andersen-webworks.de"], ["Telefon", "+49 38733 270015"], ["LinkedIn", "andersen-erik"]];
  let y = 46;
  for (const [a, v] of wege) {
    x.fillStyle = "rgba(48,48,51,.16)"; x.fillRect(X0, y, Wd, 1);
    x.font = '300 17.2px "Inter", sans-serif'; x.fillStyle = grau; x.fillText(a, X0, y + 38);
    x.font = '500 20px "Inter", sans-serif'; x.fillStyle = tinte; x.fillText(v, X0 + 116, y + 38);
    x.fillStyle = "#a9c6ea"; x.fillRect(X0 + 116, y + 43, x.measureText(v).width, 2);
    y += 67;
  }
  x.fillStyle = "rgba(48,48,51,.16)"; x.fillRect(X0, y, Wd, 1);
  x.font = '300 20px "Inter", sans-serif'; x.fillStyle = grau; x.fillText("Ich sitze im Raum Plau am See.", X0, y + 36);
  return cv;
}
