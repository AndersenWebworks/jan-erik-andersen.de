// Flug im Raum (Runde 10, 23.11.2026, Erik: „sobald der Flieger fliegt, ist die Linie keine Linie mehr, sondern in den Momenten im 3D-Raum und so in demselben Raum wie die Modelle“).
// Solange der Punkt als Papierflieger fliegt, ist er ein 3D-Objekt in der Szene der Modelle (flieger3d.js papierflieger), und seine Spur ist ein dünner roter Schlauch im Raum (wie die Tron-Röhre der
// alten 3D-Szenen): echte Tiefe, Platte und Beine verdecken ihn (Tiefentest), nach vorn wird er größer. Vor und nach dem Flug läuft die Linie flach im Papier (seite.js); an den Nahtstellen liegt der
// Anfang bzw. das Ende des Schlauchs genau auf dem Bildpunkt, an dem die flache Linie beginnt bzw. endet (Anker in Bühnenpixeln, auf den Strahl der Kamera gelegt).
//
// schlauch(eltern, n, o): Schlauch mit n Stücken, einmal gebaut (Index fest); setze(punkte, r) legt die Mittellinie (n + 1 Punkte) und den Radius fest (nur wenn sich Lage oder Kamera ändern),
//   zeige(von, bis) enthüllt die Stücke von … bis (Anteile 0 … 1) über drawRange; aus() verbirgt ihn.
// flugTeile(eltern, fl, o): was jeder Flug teilt (Loop-Flug, 24.11.2026, Erik: „ein toller Loop zur Eröffnung mit demselben flüssigen Flugverhalten und Stil“): Bahn (Catmull-Rom zentripetal,
//   gleichmäßig nach Bogenlänge), Schlauch, rote Kugel an der Nase, Lage des Fliegers auf der Bahn (Nase höchstens steil geneigt, Querneigung in die Kurve und zum Betrachter).
// fliegerRaum(k, o): Flug der Eröffnung (lage.js EROEFFNUNG.flieger.raum) und Ankunft in der Schleife (lage.js SCHLEIFE.flug); Schnittstelle in buehne3d.js eroeffnung (anker, stand, px).
// fliegerKonRaum(fl, eltern, o): Abflug bei Kontakt (lage.js FLIEGER.kon.raum) mit dem Flieger aus der Karte (flieger3d.js fliegerKontakt); Schnittstelle in buehne3d.js kontakt (abflug).
import * as THREE from "three";
import { papierflieger } from "./flieger3d.js";
import { EROEFFNUNG, SCHLEIFE, FLIEGER, fliegerKonHalb } from "./lage.js";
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

// ---------- Gemeinsame Teile eines Fluges ----------
// eltern: Gruppe oder Szene, in der Schlauch und Kugel hängen (dieselbe Welt wie der Flieger fl), o: { n (Stücke des Schlauchs), R (lage.js EROEFFNUNG.flieger.raum: steil, rollen, zeigen, rollMax),
// cam: () => Kamera (für die Querneigung zum Betrachter) }
export function flugTeile(eltern, fl, o) {
  const R = o.R, n = o.n, rohr = schlauch(eltern, n);
  // der rote Punkt an der Nase fliegt mit (im Raum, damit Modelle ihn verdecken); an den Nahtstellen liegt er genau auf dem Punkt der Seite
  const kugel = new THREE.Mesh(kugelGeo(), rohr.mesh.material); kugel.frustumCulled = false; kugel.renderOrder = 4; kugel.visible = false; eltern.add(kugel);
  let P = [], PV = null, KT = [0, 1], laenge = 0, rIst = 0;
  const NASE = V3(), AY = V3(0, 1, 0);
  // Bahn durch die Punkte pts (Vector3), Schlauch mit dem Radius r (Welt)
  function bahn(pts, r) {
    const kurve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    kurve.arcLengthDivisions = 800;
    P = kurve.getSpacedPoints(n); laenge = kurve.getLength();
    // Anteil der Bahn (Bogenlänge) an jedem Stützpunkt: der Scrollweg wird in Stützpunkten angegeben (lage.js *.verlauf)
    const ls = kurve.getLengths(800); KT = pts.map((_, i) => ls[Math.round(i / (pts.length - 1) * 800)] / ls[800]);
    rohr.setze(P, r); rIst = r; PV = null;
  }
  // Bahn mit je Punkt verschobener Mittellinie (fn(p) → Vector3; Ankunft der Schleife, fliegerRaum versatz): Schlauch, Ort und Richtung des Fliegers folgen der verschobenen Bahn
  // (die Verschiebung hängt am Abstand des Punktes, die Richtung ändert sich mit ihr; sonst stand der Flieger schräg zum Schlauch). Vor punkt/richtung/lage aufrufen.
  function verschiebe(fn) {
    if (!P.length) return;
    if (!fn) { if (PV) { rohr.setze(P, rIst); PV = null; } return; }
    PV = P.map(p => p.clone().add(fn(p))); rohr.setze(PV, rIst);
  }
  // Stützpunkt k (Bruch: zwischen zwei Punkten gleichmäßig) → Anteil der Bahn
  const tVonK = k => { k = kl(k, 0, KT.length - 1); const i = Math.min(KT.length - 2, Math.floor(k)); return KT[i] + (KT[i + 1] - KT[i]) * (k - i); };
  const punkt = t => { const Q = PV || P, x = kl(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return Q[i].clone().lerp(Q[i + 1], f); };
  const richtung = t => { const Q = PV || P, x = kl(t) * n, i = Math.max(1, Math.min(n - 1, Math.round(x))); return Q[i + 1].clone().sub(Q[i - 1]).normalize(); };
  // Querneigung: die Oberseite der Flügel neigt sich in die Kurve (zum Mittelpunkt der Krümmung, rollen) und ein Stück zum Betrachter (zeigen), damit man den Flieger nie nur als Kante sieht.
  // Ergebnis: Rollwinkel für lageFlieger (Grundlage x = Y × v, y = v × x)
  function rollwinkel(t, v) {
    const a = richtung(Math.max(0, t - .02)), b = richtung(Math.min(1, t + .02)), zk = b.sub(a);       // Änderung der Richtung = zum Mittelpunkt der Kurve
    zk.addScaledVector(v, -zk.dot(v));
    const zc = o.cam().position.clone().sub(NASE).normalize(); zc.addScaledVector(v, -zc.dot(v));
    const x = V3().crossVectors(AY, v); if (x.lengthSq() < 1e-8) x.set(1, 0, 0); x.normalize();
    const y = V3().crossVectors(v, x);
    const d = y.clone().addScaledVector(zk, R.rollen / .04).addScaledVector(zc, R.zeigen); d.addScaledVector(v, -d.dot(v));
    if (d.lengthSq() < 1e-8) return 0;
    d.normalize();
    return kl(Math.atan2(-d.dot(x), d.dot(y)), -R.rollMax, R.rollMax);
  }
  // Lage des Fliegers bei t mit dem Maßstab gross (Welt je Einheit des Blatts): Richtung der Bahn, die Nase höchstens steil nach unten oder oben geneigt (die Bahn darf steiler sein, er gleitet
  // dann flacher, als er sinkt); NASE = Ort der Nase auf der Bahn
  function lage(t, gross) {
    const v = richtung(Math.max(t, .002)), sm = Math.sin(R.steil);
    if (Math.abs(v.y) > sm) { const hz = Math.hypot(v.x, v.z); if (hz > 1e-6) { const c = Math.cos(R.steil) / hz; v.set(v.x * c, Math.sign(v.y) * sm, v.z * c); } }
    NASE.copy(punkt(t));
    const roll = rollwinkel(t, v);
    return fl.lageFlieger(V3(), v, roll, Math.max(1e-3, gross));
  }
  // Flieger in die Lage L setzen und mit der Nase genau auf NASE schieben
  function setze(L, sichtbar) {
    fl.setze(L);
    const nz = fl.nase(); if (nz) fl.gruppe.position.add(NASE.clone().sub(nz));
    fl.gruppe.visible = sichtbar;
  }
  // rote Kugel bei p mit dem Radius r (Welt)
  const punktAn = (p, r) => { kugel.position.copy(p); kugel.scale.setScalar(r); kugel.visible = true; };
  return { rohr, kugel, bahn, verschiebe, tVonK, punkt, richtung, lage, setze, punktAn, NASE, get laenge() { return laenge; }, aus() { rohr.aus(); kugel.visible = false; } };
}

// Strahl und Projektion einer Kamera ohne den Bildausschnitt des Canvas (Bühnenpixel W × H): kamera() → { cam, W, H }
function bildRaum(kamera) {
  const ohneVersatz = fn => { const c = kamera().cam, vw = c.view, an = vw && vw.enabled; if (an) { vw.enabled = false; c.updateProjectionMatrix(); } const r = fn(c); if (an) { vw.enabled = true; c.updateProjectionMatrix(); } return r; };
  return {
    // Punkt im Abstand d auf dem Strahl durch den Bildpunkt (sx, sy)
    strahl: (sx, sy, d) => ohneVersatz(c => { const K = kamera(), q = V3(sx / K.W * 2 - 1, 1 - sy / K.H * 2, .5).unproject(c); return c.position.clone().add(q.sub(c.position).normalize().multiplyScalar(d)); }),
    // Punkt der Ebene z, der im Bild bei (sx, sy) liegt
    ebene: (sx, sy, z) => ohneVersatz(c => { const K = kamera(), q = V3(sx / K.W * 2 - 1, 1 - sy / K.H * 2, .5).unproject(c), d = q.sub(c.position); return c.position.clone().addScaledVector(d, (z - c.position.z) / d.z); }),
    bild: p => ohneVersatz(c => { const K = kamera(), q = p.clone().project(c); return [(q.x + 1) / 2 * K.W, (1 - q.y) / 2 * K.H]; })
  };
}
// Stückweise gleichmäßiger Verlauf [[x, k], …] → k bei x (davor der erste, danach der letzte Wert)
const verlaufBei = (VL, x) => { if (x <= VL[0][0]) return VL[0][1]; for (let i = 1; i < VL.length; i++) if (x <= VL[i][0]) return VL[i - 1][1] + (VL[i][1] - VL[i - 1][1]) * (x - VL[i - 1][0]) / (VL[i][0] - VL[i - 1][0]); return VL[VL.length - 1][1]; };

// ---------- Eröffnung ----------
// k: Kern der Szene (kern-klein.js), dreh(p, u): Punkt des Tisches (Modell) in der Lage u in Welt, kamera: { cam (THREE), W, H } der Bühne (Lage nach dem Einpassen), mitte (Vector3): Mitte des Tisches
// Bahn (lage.js EROEFFNUNG.flieger.raum): vom Punkt hinter „Andersen“ (Anker start, Bühnenpixel) durch die Stützpunkte im Raum des Tisches (sie drehen mit ihm) bis zum Landepunkt vor dem Kernsatz
// (Anker land). Die Anker liegen auf dem Strahl der Kamera durch ihren Bildpunkt, im Abstand des Tisches; je ein Hilfspunkt daneben gibt die Richtung der flachen Linie (start.richtung, senkrecht
// hinunter in die Schiene), so gehen Raum und Papier ohne Knick ineinander über.
// Ankunft (Loop-Flug, lage.js SCHLEIFE.flug): in der Kopie des Seitenkopfs unter Kontakt (seite.js zeichne3d, Halter SK) gleitet derselbe Flieger von rechts oben auf den Namen zu und faltet sich
// genau im Punkt hinter „Andersen“ zusammen (gespiegelt zum Start oben); sein Schlauch zieht sich dabei ein, am Ende bleibt nur der Punkt. Eigene Bahn und eigener Schlauch, derselbe Flieger.
export function fliegerRaum(k, o) {
  const R = EROEFFNUNG.flieger.raum, n = R.stuecke, SF = SCHLEIFE.flug;
  const fl = papierflieger(k.K, { breite: 1, hoehe: 1.3, druck: null, nase: "oben" });
  k.scene.add(fl.gruppe);                                                           // nicht in der Gruppe des Tisches: die Lage wird in Welt gesetzt
  const cam = () => o.kamera().cam, B = bildRaum(o.kamera), strahl = B.strahl, bild = B.bild;
  const E = flugTeile(k.scene, fl, { n, R, cam }), A = flugTeile(k.scene, fl, { n: SF.stuecke, R, cam });
  let anker = null, schl = "", schlA = "", wPx = 1, wA = 1, dA = 1, dist = 1, pxNull = 0, pxIst = 0;
  // Bahn für die Lage u (der Tisch dreht sich, die Kamera rückt nach): neu nur, wenn sich u, Kamera oder Anker ändern
  function bahn(u) {
    if (!anker) return false;
    const c = cam(), key = u.toFixed(4) + "|" + c.position.toArray().map(v => v.toFixed(3)).join() + "|" + anker.key;
    if (key === schl) return true; schl = key;
    dist = c.position.distanceTo(o.mitte);
    const K = o.kamera(); wPx = 2 * dist * Math.tan(c.fov * Math.PI / 360) / K.H;     // Welt je Bildpixel im Abstand des Tisches
    pxIst = R.gross * fl.laenge / wPx; if (u === 0) pxNull = pxIst;                  // Länge des Fliegers im Bild (Kontakt fliegt in derselben Größe, buehne3d.js px)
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
    E.bahn(pts, R.dicke / 2 * wPx);
    return true;
  }
  // Ankunft (lage.js SCHLEIFE.flug.punkte: [dx, dy] in Fensterhöhen vom Punkt des Namens in der Kopie, Tiefe als Anteil des Abstands, + zum Betrachter), zuletzt der Punkt des Namens selbst.
  // Die Bahn liegt in der Kopie und steigt mit ihr (wie der Flug oben nach dem Lösen des stehenden Bildes mit der Seite gleitet)
  function bahnA(u) {
    if (!anker) return false;
    const c = cam(), key = u.toFixed(4) + "|" + c.position.toArray().map(v => v.toFixed(3)).join() + "|" + anker.key;
    if (key === schlA) return true; schlA = key;
    const K = o.kamera(), d = dA = c.position.distanceTo(o.mitte), [sx, sy] = anker.start;
    wA = 2 * d * Math.tan(c.fov * Math.PI / 360) / K.H;
    if (u === 0) pxNull = R.gross * fl.laenge / wA;
    A.bahn([...SF.punkte.map(([fx, fy, fz]) => strahl(sx + fx * K.H, sy + fy * K.H, d * (1 - fz))), strahl(sx, sy, d)], R.dicke / 2 * wA);
    return true;
  }
  // Stand der Ankunft bei q (0 … 1, seite.js: Weg bis zur Sprungstelle der Schleife): auf dem letzten Anteil SF.landen der Bahn faltet er sich in den Punkt (wie die Landung der Eröffnung) und
  // schrumpft so, dass sein Heck nie über dem Namen liegt (gespiegelt zum Start); die Spur hinter ihm ist höchstens SF.spur Fensterhöhen lang und zieht sich bis zur Landung ganz ein
  // Reparaturrunde 5 (S1): die Punkte der Ankunft liegen im Bild (Fensterhöhen vom Punkt des Namens, wie er an der Sprungstelle steht), nicht mehr in der heraufsteigenden Kopie: über die lange
  // Strecke (SCHLEIFE.flug.weg 1,3) hinge die Bahn sonst fast senkrecht in der Kopie und er stürzte wie ein Pfeil hinunter. Flieger, Kugel und Schlauch rücken darum je Bild um den Rest des Weges
  // der Kopie (weg · (1 − q) Fensterhöhen) nach oben, so stehen sie im Fenster; auf dem Fenster SF.mit von q geht das weich in die Kopie über (er gleitet zuletzt mit dem Namen hinauf und
  // landet im Punkt, an der Sprungstelle ist der Versatz 0)
  // versatz(q) → fn(p): Verschiebung des Punktes p um k · D Bildpixel nach oben, im Abstand von p (vor dem Tisch ist ein Bildpixel weniger Welt; je Punkt, sonst löste sich der Schlauch vom Flieger)
  const OBEN = V3();
  function versatz(q) {
    const c = cam(), K = o.kamera(), m = SF.mit || [1, 1], k = 1 - weich((q - m[0]) / Math.max(1e-6, m[1] - m[0])), D = SF.weg * K.H * (1 - q);
    c.updateMatrixWorld(); OBEN.setFromMatrixColumn(c.matrixWorld, 1).normalize();
    const w = k * D * wA / dA, cp = c.position.clone();
    return p => OBEN.clone().multiplyScalar(w * cp.distanceTo(p));
  }
  function ankunft(u, q) {
    E.aus();
    if (!(q > 0 && q < 1) || !bahnA(u)) { fl.aus(); A.aus(); return null; }
    A.verschiebe(versatz(q));
    const t = A.tVonK(verlaufBei(SF.verlauf, q)), landen = kl((t - (1 - SF.landen)) / SF.landen), K = o.kamera();
    const gr = Math.min(1 - weich(landen), (1 - t) * A.laenge / (R.gross * R.frei) + .01);
    fl.form(1 - weich(landen * 1.4));
    A.setze(A.lage(t, gr * R.gross), gr > .01);
    A.punktAn(A.NASE, R.punkt * wA);
    const heck = t - R.gross * gr * R.heck / Math.max(1e-6, A.laenge), lang = SF.spur * K.H * wA * (1 - weich(q / SF.ein)) / Math.max(1e-6, A.laenge);
    A.rohr.zeige(Math.max(0, heck - lang), heck);
    return bild(A.NASE);
  }
  // Stand s: falten 0 … 1 (der Punkt faltet sich zum Flieger), k (Stützpunkt, Bruch; lage.js weg.verlauf), nach 0 … 1 (nach dem stehenden Bild: Rest der Bahn bis zur Landung), fertig (gelandet:
  // nur noch die ganze Spur, Punkt und Linie führt die Seite weiter). Auf dem letzten Anteil weg.landen der Bahn faltet er sich wieder in den Punkt. s.ankunft (0 … 1): Ankunft in der Schleife.
  function stand(u, s) {
    if (s && s.ankunft !== undefined) return ankunft(u, s.ankunft);
    A.aus();
    if (!s || !bahn(u) || s.falten <= 0) { fl.aus(); E.aus(); return null; }
    if (s.fertig) { fl.aus(); E.kugel.visible = false; E.rohr.zeige(0, 1); return null; }
    // er wächst beim Falten aus dem Punkt, höchstens so groß, wie er sich schon vom Namen entfernt hat (das Heck liegt nie über dem Namen)
    const t0 = E.tVonK(s.k), t = kl(t0 + (1 - t0) * (s.nach || 0)), WL = EROEFFNUNG.flieger.weg.landen, landen = kl((t - (1 - WL)) / WL);
    // Größe im Raum (R.gross: Welteinheiten je Einheit des Blatts, wie der Tisch): auf jedem Schirm im selben Verhältnis zum Tisch
    const groesse = R.gross, gr = Math.min(weich(s.falten), t * E.laenge / (groesse * R.frei) + .01) * (1 - weich(landen));
    fl.form(Math.min(weich(s.falten), 1 - weich(landen * 1.4)));
    E.setze(E.lage(t, gr * groesse), gr > .01);
    E.punktAn(E.NASE, R.punkt * wPx);
    // Spur bis zum Heck (der Rest liegt im Flieger)
    E.rohr.zeige(0, t - groesse * gr * R.heck / Math.max(1e-6, E.laenge));
    return bild(E.NASE);
  }
  return {
    // Anker in Bühnenpixeln: start = Punkt hinter „Andersen“, land = Landepunkt vor dem Kernsatz (Lage nach dem stehenden Bild, wie die Linie der Seite)
    anker(a) { anker = { start: a.start, land: a.land, key: [...a.start, ...a.land].map(v => v.toFixed(1)).join() }; schl = schlA = ""; },
    stand, aus() { fl.aus(); E.aus(); A.aus(); },
    // Länge des Fliegers im Bild (px), wie er in der Kopie bei Scroll 0 ankommt (sonst wie zuletzt gezeichnet); 0, solange nichts gerechnet ist
    px: () => pxNull || pxIst,
    get bereit() { return !!anker; }
  };
}

// ---------- Kontakt: Abflug ----------
// Loop-Flug (24.11.2026, Erik: „ein toller Loop zur Eröffnung mit demselben flüssigen Flugverhalten und Stil“): die Karte faltet sich zum selben Flieger wie in der Eröffnung (beim Falten schrumpft sie
// auf dessen Größe im Bild, ihr Druck geht, dasselbe Papier), er nimmt die Linie aus dem Schlusspunkt als roten Schlauch mit, holt aus, legt sich in eine weite Kurve (Querneigung wie in der
// Eröffnung) und steigt oben aus der Szene; die Ankunft am Namen fliegt fliegerRaum (oben) in der Kopie des Seitenkopfs.
// fl: Flieger aus der Karte (flieger3d.js fliegerKontakt, er ruft stand(x, lageBei) ab dem Falten), eltern: Gruppe der Szene (steht im Schritt abflug frontal: Gruppe = Welt),
// o: { kamera: () => ({ cam, W, H, x0, x1 }) (Bühne, Ausschnitt der Tafel), z: Ebene der Karte, mitte: Vector3 (Mitte des Falzes = Nase der zugeklappten Karte) }
// Bahn (lage.js FLIEGER.kon.raum): Stützpunkt 0 = Schlusspunkt hinter „geht“ (Anker aus seite.js, dort endet die flache Linie), 1 und 2 = Bogen über ihm, 3 = Nase der Karte, 4 = Hilfspunkt geradeaus, danach die Punkte
// im Bild [fx, fy] (Anteile des Ausschnitts der Tafel bzw. der Bühnenhöhe) mit der Tiefe dz vor der Karte. Im Fenster des Zuklappens (lage.js fliegerKonHalb) gleitet der Punkt vom Schlusspunkt an die Nase; danach sitzt die Nase auf der Bahn.
export function fliegerKonRaum(fl, eltern, o) {
  const KR = FLIEGER.kon.raum, R = { ...EROEFFNUNG.flieger.raum, ...KR.lage }, M = FLIEGER.kon;
  const T = flugTeile(eltern, fl, { n: KR.stuecke, R, cam: () => o.kamera().cam }), B = bildRaum(o.kamera);
  let anker = null, schl = "", wPx = 1, s1 = 1;
  function bahn() {
    if (!anker) return false;
    const K = o.kamera(), c = K.cam, key = anker.key + "|" + K.W + "x" + K.H + "|" + K.x0 + "-" + K.x1 + "|" + c.position.toArray().map(v => v.toFixed(3)).join();
    if (key === schl) return true; schl = key;
    const d = c.position.distanceTo(o.mitte); wPx = 2 * d * Math.tan(c.fov * Math.PI / 360) / K.H;
    const vor = KR.vor;
    // Schlusspunkt und Nase der Karte liegen knapp vor ihr (vor), dahinter auf derselben Geraden ein Hilfspunkt (Stützpunkt 4, halbe Strecke weiter): so bleibt die Spur vom Schlusspunkt zur Nase
    // gerade und vor der Karte (sonst biegt die Kurve schon dort zum ersten Punkt in den Raum und taucht hinter das Papier), er fliegt in dieser Richtung weiter
    // Die flache Linie kommt von unten in den Schlusspunkt: der Schlauch steigt weiter bis auf die Höhe der Nase und biegt dort rund nach rechts (Viertelbogen wie die Ecken der flachen Linie,
    // Stützpunkte 1 und 2: Mitte und Ende des Bogens), statt im Schlusspunkt eckig abzuknicken
    const [sx, sy] = anker.s, G0 = o.mitte.clone().setZ(o.z + vor), [gx, gy] = B.bild(G0), r = kl(sy - gy, 6, Math.min(KR.bogen, Math.max(6, (gx - sx) / 2))), yb = Math.min(sy - 6, gy);
    const S0 = B.ebene(sx, sy, o.z + vor), S1 = B.ebene(sx + r * (1 - Math.SQRT1_2), yb + r * (1 - Math.SQRT1_2), o.z + vor), S2 = B.ebene(sx + r, yb, o.z + vor);
    const H0 = G0.clone().add(G0.clone().sub(S2).multiplyScalar(.5));
    const x0 = K.x0 ?? 0, x1 = K.x1 ?? K.W;                                         // fx: Anteile des Ausschnitts der Tafel (breite Fenster: in der Spalte)
    T.bahn([S0, S1, S2, G0, H0, ...KR.punkte.map(([fx, fy, dz]) => B.ebene(x0 + fx * (x1 - x0), fy * K.H, o.z + dz))], R.dicke / 2 * wPx);
    // Größe des Fliegers (Welt je Einheit der Karte): so lang im Bild wie der Flieger der Eröffnung (anker.px; ohne ihn KR.px Fensterhöhen), im Abstand der Karte
    s1 = Math.min(1, (anker.px > 0 ? anker.px : KR.px * K.H) * wPx / fl.laenge);
    return true;
  }
  const tBei = x => T.tVonK(verlaufBei(KR.verlauf, x));
  // x: Fortschritt im Schritt abflug (über 1 hinaus: die Bühne löst sich, er fliegt weiter), lageBei(x) → { p, q } Lage der Karte beim Falten (flieger3d.js). Ergebnis: sichtbar
  function stand(x, lageBei) {
    const [xh0, xh1] = fliegerKonHalb(), f0 = M.falten[0], f1 = M.falten[1];
    if (!bahn() || x <= xh0) { T.aus(); return false; }
    const t = tBei(x), u = kl((x - f0) / (f1 - f0)), h1 = FLIEGER.falt.fenster.halb[1];
    fl.form(u);
    // Größe: nach dem Zuklappen schrumpft die Karte beim Falten auf die Größe des Fliegers
    // Reparaturrunde 5 (S7, Befund Schlussdurchsicht 2: vor der 900 px breiten Tafel wirkte er mit rund 80 … 150 px winzig): er faltet sich auf KR.gross[0] mal die Größe der Eröffnung (näher am
    // Betrachter, wie der Flieger der Eröffnung vor dem Tisch) und schrumpft auf dem Weg nach oben (KR.schrumpf, Fenster in x) auf KR.gross[1] – so groß, wie er in der Kopie oben wieder hereinkommt
    const G = KR.gross || [1, 1], sw = KR.schrumpf || [1, 1], gF = G[0] + (G[1] - G[0]) * weich((x - sw[0]) / Math.max(1e-6, sw[1] - sw[0])), sZ = Math.min(1, s1 * gF);
    const sk = 1 + (sZ - 1) * weich((u - h1) / (1 - h1)), Lb = lageBei(x);
    if (x < xh1) {
      // die Karte klappt an ihrem Ort zu (ihre Nase ist die Mitte des Falzes), die Kugel gleitet vom Schlusspunkt dorthin
      fl.setze(fl.lageBlatt(Lb.p, Lb.q, sk));
    } else {
      // die Nase sitzt auf der Bahn; die Lage geht aus der des Faltens in die des Fluges über (KR.schwenk: Fenster in x)
      const LF = T.lage(t, sk), LB = fl.lageBlatt(Lb.p, Lb.q, sk);
      T.setze(fl.mische(weich((x - KR.schwenk[0]) / (KR.schwenk[1] - KR.schwenk[0])), LB, LF), true);
    }
    T.punktAn(T.punkt(t), R.punkt * wPx);
    // Spur: vom Schlusspunkt (Stützpunkt 0) bis an den Flieger; ab der Nase der Karte nur bis zu seinem Heck (der Rest liegt im Flieger). Ihr Ende folgt ihm im Abstand KR.spur (in x: wo die Nase
    // damals war), sobald das reicht, über den Schlusspunkt hinaus (die flache Linie ist dann eingezogen, KR.einzug[1] ≤ xh0 + spur): eine Spur, die er mitnimmt, nie eine stehende Linie.
    // Länge der Spur sichtbar mindestens KR.kurz, höchstens KR.lang Fensterhöhen (im Abstand der Karte; höchstens erst, wenn die flache Linie eingezogen ist)
    const tG = T.tVonK(3), heck = Math.max(Math.min(t, tG), t - sk * fl.laenge * R.heck / 1.3 / Math.max(1e-6, T.laenge)), jeH = o.kamera().H * wPx / Math.max(1e-6, T.laenge);
    const ende = Math.max(0, Math.min(heck - KR.kurz * jeH, Math.max(x - KR.spur > xh0 ? tBei(x - KR.spur) : 0, x > KR.einzug[1] ? heck - KR.lang * jeH : 0)));
    if ((heck - ende) * T.laenge > 12 * wPx || ende <= 0) T.rohr.zeige(Math.min(ende, heck), heck); else T.rohr.aus();           // kein Krümel von wenigen px
    return true;
  }
  return {
    // Anker: s = Schlusspunkt (Bühnenpixel), px = Länge des Fliegers der Eröffnung im Bild
    anker(a) { const px = Math.round(a.px || 0); if (anker && anker.s[0] === a.s[0] && anker.s[1] === a.s[1] && anker.px === px) return; anker = { s: a.s.slice(), px, key: [...a.s, px].map(v => (+v).toFixed(1)).join() }; schl = ""; },
    stand, aus() { T.aus(); }, ende: KR.ende
  };
}
