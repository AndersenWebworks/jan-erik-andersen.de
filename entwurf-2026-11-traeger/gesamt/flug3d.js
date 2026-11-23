// Flug im Raum (Runde 10, 23.11.2026, Erik: „sobald der Flieger fliegt, ist die Linie keine Linie mehr, sondern in den Momenten im 3D-Raum und so in demselben Raum wie die Modelle“).
// Solange der Punkt als Papierflieger fliegt, ist er ein 3D-Objekt in der Szene der Modelle (flieger3d.js papierflieger), und seine Spur ist ein dünner roter Schlauch im Raum (wie die Tron-Röhre der
// alten 3D-Szenen): echte Tiefe, Platte und Beine verdecken ihn (Tiefentest), nach vorn wird er größer. Vor und nach dem Flug läuft die Linie flach im Papier (seite.js); an den Nahtstellen liegt der
// Anfang bzw. das Ende des Schlauchs genau auf dem Bildpunkt, an dem die flache Linie beginnt bzw. endet (Anker in Bühnenpixeln, auf den Strahl der Kamera gelegt).
//
// schlauch(eltern, n, o): Schlauch mit n Stücken, einmal gebaut (Index fest); setze(punkte, r) legt die Mittellinie (n + 1 Punkte) und den Radius fest (nur wenn sich Lage oder Kamera ändern),
//   zeige(von, bis) enthüllt die Stücke von … bis (Anteile 0 … 1) über drawRange; aus() verbirgt ihn.
// fliegerRaum(k, cam, o): Flug der Eröffnung (lage.js EROEFFNUNG.flieger.raum); Schnittstelle in buehne3d.js eroeffnung (anker, stand, nase).
import * as THREE from "three";
import { papierflieger } from "./flieger3d.js";
import { EROEFFNUNG } from "./lage.js";

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const weich = x => { x = kl(x); return x * x * (3 - 2 * x); };

// Farbe der Linie (stil.css --rot), ohne Licht: derselbe Rotton wie die flache Linie, die Naht fällt nicht auf (rund wirkt der Schlauch durch seinen Umriss und die Perspektive)
const VS = `varying vec3 vN;
  void main() { vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = `uniform vec3 uFarbe; varying vec3 vN;
  void main() { gl_FragColor = vec4(uFarbe, 1.); }`;

// Kugel (Radius 1) für den Punkt an der Nase (three.js der Seite ist ohne SphereGeometry gebaut)
function kugelGeo(m = 20, n = 14) {
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const a = i / n * Math.PI, b = j / m * Math.PI * 2; pos.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(), P = new THREE.Float32BufferAttribute(pos, 3);
  g.setAttribute("position", P); g.setAttribute("normal", new THREE.Float32BufferAttribute(pos.slice(), 3)); g.setIndex(idx);
  return g;
}

export function schlauch(eltern, n, o = {}) {
  const seg = o.seg || 8, ringe = n + 1, pos = new Float32Array(ringe * seg * 3), nor = new Float32Array(ringe * seg * 3), idx = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) {
    const a = i * seg + k, b = i * seg + (k + 1) % seg, c = a + seg, d = b + seg;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx);
  // Farbe als sRGB-Werte ohne Umrechnung (das Material gibt sie so aus, wie die flache Linie sie zeigt)
  const c = new THREE.Color(), hex = parseInt((o.farbe || "#d40235").slice(1), 16), farbe = new THREE.Vector3((hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255);
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uFarbe: { value: farbe } } });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false;
  eltern.add(mesh);
  const T = V3(), N = V3(), B = V3(), tmp = V3();
  return {
    mesh,
    // Mittellinie (n + 1 Punkte, Vector3) und Radius (Welt): Rahmen nach Parallelverschiebung, keine Verdrehung
    setze(P, r) {
      let nrm = null;
      for (let i = 0; i < ringe; i++) {
        T.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize();
        if (!nrm) { nrm = Math.abs(T.y) < .9 ? V3().crossVectors(V3(0, 1, 0), T).normalize() : V3(1, 0, 0); }
        else nrm.addScaledVector(T, -nrm.dot(T)).normalize();
        B.crossVectors(T, nrm);
        for (let k = 0; k < seg; k++) {
          const w = k / seg * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), j = (i * seg + k) * 3;
          tmp.copy(nrm).multiplyScalar(c).addScaledVector(B, s);
          nor[j] = tmp.x; nor[j + 1] = tmp.y; nor[j + 2] = tmp.z;
          pos[j] = P[i].x + tmp.x * r; pos[j + 1] = P[i].y + tmp.y * r; pos[j + 2] = P[i].z + tmp.z * r;
        }
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true;
    },
    zeige(von, bis) {
      const a = Math.floor(kl(von) * n), b = Math.floor(kl(bis) * n);
      mesh.visible = b > a;
      geo.setDrawRange(a * seg * 6, Math.max(0, b - a) * seg * 6);
    },
    aus() { mesh.visible = false; }
  };
}

// ---------- Eröffnung ----------
// k: Kern der Szene (kern-klein.js), dreh(p, u): Punkt des Tisches (Modell) in der Lage u in Welt, kamera: { cam (THREE), W, H } der Bühne (Lage nach dem Einpassen), mitte (Vector3): Mitte des Tisches
// Bahn (lage.js EROEFFNUNG.flieger.raum): vom Punkt hinter „Andersen“ (Anker start, Bühnenpixel) durch die Stützpunkte im Raum des Tisches (sie drehen mit ihm) bis zum Landepunkt vor dem Kernsatz
// (Anker land). Die Anker liegen auf dem Strahl der Kamera durch ihren Bildpunkt, im Abstand des Tisches; je ein Hilfspunkt daneben gibt die Richtung der flachen Linie (start.richtung, senkrecht
// hinunter in die Schiene), so gehen Raum und Papier ohne Knick ineinander über.
export function fliegerRaum(k, o) {
  const R = EROEFFNUNG.flieger.raum, n = R.stuecke;
  const fl = papierflieger(k.K, { breite: 1, hoehe: 1.3, druck: null, nase: "oben" });
  k.scene.add(fl.gruppe);                                                           // nicht in der Gruppe des Tisches: die Lage wird in Welt gesetzt
  const rohr = schlauch(k.scene, n);
  // der rote Punkt an der Nase fliegt mit (im Raum, damit Tisch und Beine ihn verdecken); an den Nahtstellen liegt er genau auf dem Punkt der Seite
  const kugel = new THREE.Mesh(kugelGeo(), rohr.mesh.material); kugel.frustumCulled = false; kugel.renderOrder = 4; kugel.visible = false; k.scene.add(kugel);
  let anker = null, schl = "", P = [], KT = [0, 1], laenge = 0, wPx = 1, dist = 1;
  const cam = () => o.kamera().cam;
  // Projektion und Strahl ohne den Bildausschnitt des Canvas (Bühnenpixel W × H)
  const ohneVersatz = fn => { const c = cam(), vw = c.view, an = vw && vw.enabled; if (an) { vw.enabled = false; c.updateProjectionMatrix(); } const r = fn(c); if (an) { vw.enabled = true; c.updateProjectionMatrix(); } return r; };
  const strahl = (sx, sy, d) => ohneVersatz(c => { const K = o.kamera(), q = V3(sx / K.W * 2 - 1, 1 - sy / K.H * 2, .5).unproject(c); return c.position.clone().add(q.sub(c.position).normalize().multiplyScalar(d)); });
  const bild = p => ohneVersatz(c => { const K = o.kamera(), q = p.clone().project(c); return [(q.x + 1) / 2 * K.W, (1 - q.y) / 2 * K.H]; });
  // Bahn für die Lage u (der Tisch dreht sich, die Kamera rückt nach): neu nur, wenn sich u, Kamera oder Anker ändern
  function bahn(u) {
    if (!anker) return false;
    const c = cam(), key = u.toFixed(4) + "|" + c.position.toArray().map(v => v.toFixed(3)).join() + "|" + anker.key;
    if (key === schl) return true; schl = key;
    dist = c.position.distanceTo(o.mitte);
    const K = o.kamera(); wPx = 2 * dist * Math.tan(c.fov * Math.PI / 360) / K.H;     // Welt je Bildpixel im Abstand des Tisches
    const [sx, sy] = anker.start, [lx, ly] = anker.land;
    // Ausholen: vom Punkt des Namens erst ein Stück nach rechts, dann in die Kurve hinunter (im Abstand des Tisches: sie hängen am Namen, nicht am Tisch). Reparatur R3 (Erik, 23.11.2026: „Flugbahn
    // sieht noch nicht harmonisch aus“, bei 2370 breit lief der Bogen bis an den Fensterrand und kehrte dort fast eckig um): Punkte als Anteile [fx, fy] des Weges im Bild vom Punkt des Namens zum
    // ersten Stützpunkt am Tisch (R.ausholen), auf einer Viertelellipse: so hat der erste Bogen auf jedem Schirm dieselbe Form, flach hinaus, rund hinunter
    // im Abstand vom Namen (der des Tisches) zu dem des ersten Stützpunkts übergehend, wie er sinkt: sonst rafft die Tiefe den Bogen vor ihm im Bild zu einer Ecke
    const T0 = V3(...o.dreh(R.punkte[0], u)), [tx, ty] = bild(T0), dT = c.position.distanceTo(T0);
    const tisch = R.punkte.map(p => V3(...o.dreh(p, u))), L0 = tisch[tisch.length - 1], [ex, ey] = bild(L0), dL = c.position.distanceTo(L0);
    // Anflug (ebenso): vom letzten Stützpunkt am Tisch auf einer Viertelellipse zur Landung, dort senkrecht in die Schiene; Punkte als Anteile [fx, fy] des Weges vom Landepunkt zu ihm
    // (fx waagerecht, fy senkrecht), im Abstand von seinem zu dem des Tisches übergehend (an der Landung liegt der Schlauch wieder in der Ebene der flachen Linie)
    const pts = [strahl(sx, sy, dist), ...R.ausholen.map(([fx, fy]) => strahl(sx + fx * (tx - sx), sy + fy * (ty - sy), dist + (dT - dist) * fy)), ...tisch,
      ...R.anflug.map(([fx, fy]) => strahl(lx + fx * (ex - lx), ly + fy * (ey - ly), dist + (dL - dist) * fy)), strahl(lx, ly, dist)];
    const kurve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    kurve.arcLengthDivisions = 800;
    P = kurve.getSpacedPoints(n); laenge = kurve.getLength();
    // Anteil der Bahn (Bogenlänge) an jedem Stützpunkt: der Scrollweg wird in Stützpunkten angegeben (lage.js weg.verlauf), so kommt er an jedem Punkt an, wenn der Tisch dafür bereit ist
    const ls = kurve.getLengths(800); KT = pts.map((_, i) => ls[Math.round(i / (pts.length - 1) * 800)] / ls[800]);
    rohr.setze(P, R.dicke / 2 * wPx);
    return true;
  }
  // Stützpunkt k (Bruch: zwischen zwei Punkten gleichmäßig) → Anteil der Bahn
  const tVonK = k => { k = kl(k, 0, KT.length - 1); const i = Math.min(KT.length - 2, Math.floor(k)); return KT[i] + (KT[i + 1] - KT[i]) * (k - i); };
  const punkt = t => { const x = kl(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return P[i].clone().lerp(P[i + 1], f); };
  const richtung = t => { const x = kl(t) * n, i = Math.max(1, Math.min(n - 1, Math.round(x))); return P[i + 1].clone().sub(P[i - 1]).normalize(); };
  const NASE = V3(), AY = V3(0, 1, 0);
  // Querneigung: die Oberseite der Flügel neigt sich in die Kurve (zum Mittelpunkt der Krümmung, rollen) und ein Stück zum Betrachter (zeigen), damit man den Flieger nie nur als Kante sieht.
  // Ergebnis: Rollwinkel für lageFlieger (Grundlage x = Y × v, y = v × x)
  function rollwinkel(t, v) {
    const a = richtung(Math.max(0, t - .02)), b = richtung(Math.min(1, t + .02)), zk = b.sub(a);       // Änderung der Richtung = zum Mittelpunkt der Kurve
    zk.addScaledVector(v, -zk.dot(v));
    const zc = cam().position.clone().sub(NASE).normalize(); zc.addScaledVector(v, -zc.dot(v));
    const x = V3().crossVectors(AY, v); if (x.lengthSq() < 1e-8) x.set(1, 0, 0); x.normalize();
    const y = V3().crossVectors(v, x);
    const d = y.clone().addScaledVector(zk, R.rollen / .04).addScaledVector(zc, R.zeigen); d.addScaledVector(v, -d.dot(v));
    if (d.lengthSq() < 1e-8) return 0;
    d.normalize();
    return kl(Math.atan2(-d.dot(x), d.dot(y)), -R.rollMax, R.rollMax);
  }
  // Stand s: falten 0 … 1 (der Punkt faltet sich zum Flieger), k (Stützpunkt, Bruch; lage.js weg.verlauf), nach 0 … 1 (nach dem stehenden Bild: Rest der Bahn bis zur Landung), fertig (gelandet:
  // nur noch die ganze Spur, Punkt und Linie führt die Seite weiter). Auf dem letzten Anteil weg.landen der Bahn faltet er sich wieder in den Punkt.
  function stand(u, s) {
    if (!s || !bahn(u) || s.falten <= 0) { fl.aus(); rohr.aus(); kugel.visible = false; return null; }
    if (s.fertig) { fl.aus(); kugel.visible = false; rohr.zeige(0, 1); return null; }
    // er wächst beim Falten aus dem Punkt, höchstens so groß, wie er sich schon vom Namen entfernt hat (das Heck liegt nie über dem Namen)
    const t0 = tVonK(s.k), t = kl(t0 + (1 - t0) * (s.nach || 0)), WL = EROEFFNUNG.flieger.weg.landen, landen = kl((t - (1 - WL)) / WL);
    // Größe im Raum (R.gross: Welteinheiten je Einheit des Blatts, wie der Tisch): auf jedem Schirm im selben Verhältnis zum Tisch
    const groesse = R.gross, gr = Math.min(weich(s.falten), t * laenge / (groesse * R.frei) + .01) * (1 - weich(landen));
    // Lage: Richtung der Bahn, die Nase höchstens steil nach unten oder oben geneigt (die Bahn darf steiler sein, er gleitet dann flacher, als er sinkt)
    const v = richtung(Math.max(t, .002)), sm = Math.sin(R.steil);
    if (Math.abs(v.y) > sm) { const hz = Math.hypot(v.x, v.z); if (hz > 1e-6) { const c = Math.cos(R.steil) / hz; v.set(v.x * c, Math.sign(v.y) * sm, v.z * c); } }
    NASE.copy(punkt(t));
    const roll = rollwinkel(t, v);
    fl.form(Math.min(weich(s.falten), 1 - weich(landen * 1.4)));
    const L = fl.lageFlieger(V3(), v, roll, Math.max(1e-3, gr * groesse));
    fl.setze(L);
    // Nase genau auf den Ort der Bahn
    const nz = fl.nase(); if (nz) fl.gruppe.position.add(NASE.clone().sub(nz));
    fl.gruppe.visible = gr > .01;
    kugel.position.copy(NASE); kugel.scale.setScalar(R.punkt * wPx); kugel.visible = true;
    // Spur bis zum Heck (der Rest liegt im Flieger)
    rohr.zeige(0, t - groesse * gr * R.heck / Math.max(1e-6, laenge));
    return bild(NASE);
  }
  return {
    // Anker in Bühnenpixeln: start = Punkt hinter „Andersen“, land = Landepunkt vor dem Kernsatz (Lage nach dem stehenden Bild, wie die Linie der Seite)
    anker(a) { anker = { start: a.start, land: a.land, key: [...a.start, ...a.land].map(v => v.toFixed(1)).join() }; schl = ""; },
    stand, aus() { fl.aus(); rohr.aus(); kugel.visible = false; },
    get bereit() { return !!anker; }
  };
}
