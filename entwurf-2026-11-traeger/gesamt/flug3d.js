// Flug im Raum (Runde 10, 23.11.2026, Erik: „sobald der Flieger fliegt, ist die Linie keine Linie mehr, sondern in den Momenten im 3D-Raum und so in demselben Raum wie die Modelle“).
// Solange der Punkt als Papierflieger fliegt, ist er ein 3D-Objekt in der Szene der Modelle (flieger3d.js papierflieger), und seine Spur ist ein dünner roter Schlauch im Raum (wie die Tron-Röhre der
// alten 3D-Szenen): echte Tiefe, Platte und Beine verdecken ihn (Tiefentest), nach vorn wird er größer. Vor und nach dem Flug läuft die Linie flach im Papier (seite.js); an den Nahtstellen liegt der
// Anfang bzw. das Ende des Schlauchs genau auf dem Bildpunkt, an dem die flache Linie beginnt bzw. endet (Anker in Bühnenpixeln, auf den Strahl der Kamera gelegt).
//
// schlauch(eltern, n, o): Schlauch mit n Stücken, einmal gebaut (Index fest); setze(punkte, r) legt die Mittellinie (n + 1 Punkte) und den Radius fest (nur wenn sich Lage oder Kamera ändern),
//   zeige(von, bis, spitze) enthüllt die Stücke von … bis (Anteile 0 … 1) über drawRange; ist spitze > 0, läuft das freie Ende ab von auf dieser Länge (Anteil der Bahn) in eine runde Spitze aus
//   (Vertex-Shader aus der Mitte und dem Anteil des Rings, die Geometrie bleibt unberührt); aus() verbirgt ihn.
// flugTeile(eltern, fl, o): was jeder Flug teilt (Loop-Flug, 24.11.2026, Erik: „ein toller Loop zur Eröffnung mit demselben flüssigen Flugverhalten und Stil“): Bahn (Catmull-Rom zentripetal, über die Bogenlänge geglättet: weiche Linie ohne feine Knicke, 25.11.2026,
//   gleichmäßig nach Bogenlänge), Schlauch, rote Kugel an der Nase, Lage des Fliegers auf der Bahn (Nase höchstens steil geneigt, Querneigung in die Kurve und zum Betrachter; Richtung und Querlage
//   weich aus der Bahn gemittelt, lage.js FLIEGER.glatt, um die Mitte des Rumpfes). Die Spur endet am Heck (24.11.2026, Erik: „Spur endet am Heck“): anhaengen(t) biegt ihr Ende über bruecke Längen des
//   Fliegers weich auf das Heck und in die Richtung der Rumpfachse (Ort und Richtung stetig, kein Haken, kein Buckel); auf dem Flieger liegt keine Linie. Der rote Punkt ist im Flug fort: punktAn schrumpft ihn
//   mit dem Faltstand (glatt.punkt) und zeigt ihn erst wieder, wenn sich der Flieger beim Landen zum Punkt zurückfaltet.
// fliegerRaum(k, o): Flug der Eröffnung (lage.js EROEFFNUNG.flieger.raum) und Ankunft in der Schleife (lage.js SCHLEIFE.flug); Schnittstelle in buehne3d.js eroeffnung (anker, stand, px).
// fliegerKonRaum(fl, eltern, o): Abflug bei Kontakt (lage.js FLIEGER.kon.raum) mit dem Flieger aus der Karte (flieger3d.js fliegerKontakt); Schnittstelle in buehne3d.js kontakt (abflug).
import * as THREE from "three";
import { papierflieger, sanft, weichSteil, mittel, weicheLinie } from "./flieger3d.js";
import { EROEFFNUNG, SCHLEIFE, FLIEGER, fliegerKonHalb } from "./lage.js";
import { ECKE, eckePunkt, anflugKurve } from "./kurve.js";
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const weich = x => { x = kl(x); return x * x * (3 - 2 * x); };
// weiches Maximum: wie max(a, b), im Abstand unter k um die Mitte gerundet (stetig, ab k Abstand exakt max)
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; };

// Farbe der Linie (stil.css --rot), ohne Licht: derselbe Rotton wie die flache Linie, die Naht fällt nicht auf (rund wirkt der Schlauch durch seinen Umriss und die Perspektive)
const VS = `varying vec3 vN;
  void main() { vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
// Schlauch: Radius je Ring über aT (Anteil der Bahn) mit runder Spitze am freien Ende (uVon, uSpitze); uEnde = (Länge, Faktor): auf dem letzten Anteil Länge der Bahn nimmt der Radius weich auf
// den Faktor ab (Landung der Eröffnung: der Schlauch geht dort in die dünnere flache Linie über)
const VS_S = `attribute vec3 aMitte; attribute float aT; uniform float uVon; uniform float uSpitze; uniform vec2 uEnde;
  void main() { float x = uSpitze > 0. ? clamp((aT - uVon) / uSpitze, 0., 1.) : 1.; float f = sqrt(x * (2. - x)); if (uEnde.x > 0.) f *= mix(1., uEnde.y, smoothstep(1. - uEnde.x, 1., aT)); vec3 p = aMitte + (position - aMitte) * f;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const FS = `uniform vec3 uFarbe;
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
  const seg = o.seg || 8, ringe = n + 1, pos = new Float32Array(ringe * seg * 3), nor = new Float32Array(ringe * seg * 3), mit = new Float32Array(ringe * seg * 3), aT = new Float32Array(ringe * seg), idx = [];
  for (let i = 0; i < ringe; i++) for (let k = 0; k < seg; k++) aT[i * seg + k] = i / n;
  for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) {
    const a = i * seg + k, b = i * seg + (k + 1) % seg, c = a + seg, d = b + seg;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx);
  geo.setAttribute("aMitte", new THREE.BufferAttribute(mit, 3)); geo.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
  // Farbe als sRGB-Werte ohne Umrechnung (das Material gibt sie so aus, wie die flache Linie sie zeigt)
  const c = new THREE.Color(), hex = parseInt((o.farbe || "#d40235").slice(1), 16), farbe = new THREE.Vector3((hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255);
  const mat = new THREE.ShaderMaterial({ vertexShader: VS_S, fragmentShader: FS, uniforms: { uFarbe: { value: farbe }, uVon: { value: 0 }, uSpitze: { value: 0 }, uEnde: { value: new THREE.Vector2(0, 1) } } });
  const punktMat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uFarbe: { value: farbe } } });          // Kugel: dieselbe Farbe, ohne Spitze
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.visible = false;
  eltern.add(mesh);
  const T = V3(), N = V3(), B = V3(), tmp = V3();
  return {
    mesh, punktMat,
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
          mit[j] = P[i].x; mit[j + 1] = P[i].y; mit[j + 2] = P[i].z;
        }
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.attributes.aMitte.needsUpdate = true;
    },
    zeige(von, bis, spitze = 0) {
      mat.uniforms.uVon.value = von; mat.uniforms.uSpitze.value = spitze;
      const a = Math.floor(kl(von) * n), b = Math.floor(kl(bis) * n);
      mesh.visible = b > a;
      geo.setDrawRange(a * seg * 6, Math.max(0, b - a) * seg * 6);
    },
    // Radius auf dem letzten Anteil laenge der Bahn weich auf den Faktor f verjüngen (laenge 0: aus)
    ende(laenge, f) { mat.uniforms.uEnde.value.set(laenge, f); },
    aus() { mesh.visible = false; }
  };
}

// ---------- Gemeinsame Teile eines Fluges ----------
// eltern: Gruppe oder Szene, in der Schlauch und Kugel hängen (dieselbe Welt wie der Flieger fl), o: { n (Stücke des Schlauchs), R (lage.js EROEFFNUNG.flieger.raum: steil, rollen, zeigen, rollMax),
// cam: () => Kamera (für die Querneigung zum Betrachter) }
export function flugTeile(eltern, fl, o) {
  const R = o.R, n = o.n, rohr = schlauch(eltern, n);
  // der rote Punkt an der Nase fliegt mit (im Raum, damit Modelle ihn verdecken); an den Nahtstellen liegt er genau auf dem Punkt der Seite
  const kugel = new THREE.Mesh(kugelGeo(), rohr.punktMat); kugel.frustumCulled = false; kugel.renderOrder = 4; kugel.visible = false; eltern.add(kugel);
  let P = [], PV = null, KT = [0, 1], laenge = 0, rIst = 0;
  const NASE = V3(), AY = V3(0, 1, 0);
  // Bahn durch die Punkte pts (Vector3), Schlauch mit dem Radius r (Welt)
  // stuetz (optional): Indizes der Punkte, die als Stützpunkte zählen (lage.js *.verlauf); die übrigen sind Hilfspunkte, die die Bahn nur runder machen (Standard: alle)
  // Weiche Linie (25.11.2026, Erik: „durchgehend organische, weiche Fluglinie ohne feine Knicke“): die Catmull-Rom-Kurve durch die Punkte hat an jedem Stützpunkt einen Sprung der Krümmung (und aus
  // fast geraden Folgen zwei Geraden mit feinem Knick); flieger3d.js weicheLinie glättet sie über die Bogenlänge (Krümmung stetig und gleichmäßig wechselnd), Anfang und Ende bleiben mit Ort und Richtung
  // genau (Nahtstellen zur flachen Linie). Der Anteil der Bahn an jedem Stützpunkt (KT) kommt aus derselben Linie: Scrollweg und Ablauf bleiben an denselben Stellen.
  // opt (optional): fest, roh, weite an weicheLinie (feste Stützpunkte mit Ort und Richtung, unverändert bleibende Abschnitte, Breite der Glättung)
  function bahn(pts, r, stuetz, opt) {
    const kurve = weicheLinie(pts, opt);
    P = kurve.punkte(n); laenge = kurve.laenge;
    // Anteil der Bahn (Bogenlänge) an jedem Stützpunkt: der Scrollweg wird in Stützpunkten angegeben (lage.js *.verlauf)
    KT = (stuetz || pts.map((_, i) => i)).map(i => kurve.kt[i]);
    rohr.setze(P, r); rIst = r; PV = null; verformt = false;
  }
  // Bahn mit je Punkt verschobener Mittellinie (fn(p) → Vector3; Ankunft der Schleife, fliegerRaum versatz): Schlauch, Ort und Richtung des Fliegers folgen der verschobenen Bahn
  // (die Verschiebung hängt am Abstand des Punktes, die Richtung ändert sich mit ihr; sonst stand der Flieger schräg zum Schlauch). Vor punkt/richtung/lage aufrufen.
  function verschiebe(fn) {
    if (!P.length) return;
    if (!fn) { if (PV) { rohr.setze(P, rIst); PV = null; verformt = false; } return; }
    PV = P.map(p => p.clone().add(fn(p))); rohr.setze(PV, rIst); verformt = false;
  }
  // Stützpunkt k (Bruch: zwischen zwei Punkten gleichmäßig) → Anteil der Bahn
  const tVonK = k => { k = kl(k, 0, KT.length - 1); const i = Math.min(KT.length - 2, Math.floor(k)); return KT[i] + (KT[i + 1] - KT[i]) * (k - i); };
  const punkt = t => { const Q = PV || P, x = kl(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return Q[i].clone().lerp(Q[i + 1], f); };
  // Weiche Ausrichtung (24.11.2026, lage.js FLIEGER.glatt): alles aus der Bahn um t, mit Fenstern in Längen des Fliegers (Lf = Länge in Welt, laenge = Länge der Bahn); nichts hängt an der Zeit.
  // Richtung: Sehnen über das Fenster, drei Größen gemittelt (die Sehne glättet jede Ecke der Bahn); an den Enden der Bahn einseitig
  const GL = FLIEGER.glatt, hT = Lf => Math.max(2 / n, Lf / Math.max(1e-6, laenge));
  const sehne = (t, h) => punkt(t + h).sub(punkt(t - h)).normalize();
  function richtung(t, Lf) {
    const h = hT(Lf) * GL.richtung, v = sehne(t, h * .5).add(sehne(t, h)).addScaledVector(sehne(t, h * 1.8), .8);
    return v.lengthSq() < 1e-12 ? V3(1, 0, 0) : v.normalize();
  }
  // Querneigung: die Oberseite der Flügel neigt sich in die Kurve (zum Mittelpunkt der Krümmung, rollen) und ein Stück zum Betrachter (zeigen), damit man den Flieger nie nur als Kante sieht.
  // Rohwert bei t aus der Krümmung (Richtungsänderung über das Fenster krumm, weich begrenzt: kein Anschlag, kein Sprung über ±π), danach über die Bahn gemittelt (roll): die Querlage wechselt nie schlagartig
  const AYn = V3(0, 1, 0);
  function rollRoh(t, Lf) {
    const v = weichSteil(richtung(t, Lf), R.steil, null), hk = hT(Lf) * GL.krumm;
    const zk = richtung(t + hk, Lf).sub(richtung(t - hk, Lf));                                                       // Änderung der Richtung über .8 Längen des Fliegers (vorher ±.02 der Bahn)
    zk.addScaledVector(v, -zk.dot(v));
    const zc = o.cam().position.clone().sub(punkt(t)).normalize(); zc.addScaledVector(v, -zc.dot(v));
    const x = V3().crossVectors(AYn, v); if (x.lengthSq() < 1e-8) x.set(1, 0, 0); x.normalize();
    const y = V3().crossVectors(v, x);
    const d = y.clone().addScaledVector(zk, R.rollen / .04).addScaledVector(zc, R.zeigen); d.addScaledVector(v, -d.dot(v));
    if (d.lengthSq() < 1e-8) return 0;
    d.normalize();
    return sanft(Math.atan2(-d.dot(x), Math.max(d.dot(y), .25)), R.rollMax);
  }
  const rollwinkel = (t, Lf) => mittel(k => rollRoh(t + k, Lf), hT(Lf) * GL.roll);
  // Direkter Flug (R.direkt, Kontakt: frontale Tafel, Schleife in der Bildebene): die Flügeloberseite wird als Vektor geführt statt als Winkel gegen die Waagerechte (der hat bei senkrechtem Flug
  // keine Bezugsachse und sprang, als sich die Richtung dort von rechts nach links drehte): Oberseite = waagerechte Lage (wo sie definiert ist, ihr Gewicht verschwindet beim Steigflug von selbst) +
  // Krümmung (in die Kurve, weich begrenzt) + zum Betrachter (zeigen); über die Bahn gemittelt wie die Querlage. Die Nase darf dabei senkrecht stehen (keine Begrenzung der Neigung).
  function obenRoh(t, Lf) {
    const v = richtung(t, Lf), hk = hT(Lf) * GL.krumm, zk = richtung(t + hk, Lf).sub(richtung(t - hk, Lf)).multiplyScalar(R.rollen / .04);
    zk.addScaledVector(v, -zk.dot(v));
    const m = zk.length(), lim = Math.tan(R.rollMax); if (m > 1e-6) zk.multiplyScalar(sanft(m, lim) / m);
    const zc = o.cam().position.clone().sub(punkt(t)).normalize(); zc.addScaledVector(v, -zc.dot(v));
    const d = AYn.clone().addScaledVector(v, -AYn.dot(v)).add(zk).addScaledVector(zc, R.zeigen); d.addScaledVector(v, -d.dot(v));
    return d.lengthSq() < 1e-10 ? zc : d.normalize();
  }
  function obenBei(t, Lf) { const S = V3(), h = hT(Lf) * GL.roll; for (let k = -3; k <= 3; k++) S.addScaledVector(obenRoh(t + k * h, Lf), 4 - Math.abs(k)); return S.normalize(); }
  // Lage des Fliegers bei t mit dem Maßstab gross (Welt je Einheit des Blatts): Richtung der Bahn, die Nase höchstens steil nach unten oder oben geneigt (die Bahn darf steiler sein, er gleitet
  // dann flacher, als er sinkt; weich begrenzt); NASE = Ort der Nase auf der Bahn
  // Richtung und Querlage gelten für die Mitte des Rumpfes (tm, glatt.mitte Längen des Fliegers hinter der Nase), nicht für die Nase: dort läge die Richtung der Bahn voraus, in einer Kurve zeigte er
  // gegenüber der Spur, die von hinten kommt, schräg nach außen bzw. unten (Erik: „er zeigt schräg nach unten, die Spur kommt flach von hinten“)
  // heck: das Heck liegt genau auf der Bahn (th = eine Länge des Fliegers hinter t), die Nase folgt der Richtung (Eröffnung, Ankunft: die Spur endet dann ohne jede Verformung im Heck und kommt mit
  // derselben Richtung an, mit der der Rumpf liegt: kein Knick, kein Haken); sonst sitzt die Nase auf der Bahn (Kontakt: die Karte faltet sich an ihrer Nase) und anhaengen biegt die Spur auf das Heck
  let heckT = null;
  function lage(t, gross, heck = false) {
    const Lf = Math.max(1e-3, gross) * fl.laenge, th = Math.max(0, t - Lf / Math.max(1e-6, laenge)), tm = Math.max(0, t - GL.mitte[heck ? 1 : 0] * Lf / Math.max(1e-6, laenge));
    heckT = heck ? th : null;
    NASE.copy(punkt(t));
    if (R.direkt) {
      // kippen (Kontakt, 24.11.2026, Erik: „beim Steigen recht steil, eher von der Kante zu sehen“): die Nase neigt sich mit dem Quadrat der Steigung zum Betrachter (steil nach oben: um atan(kippen)), so steht
      // der Flieger flacher im Bild und zeigt seine Flügel von oben; stetig überall (keine Begrenzung der Neigung wie weichSteil: die kehrte beim senkrechten Flug die Richtung schlagartig um)
      const v = richtung(tm, Lf);
      if (R.kippen) { const zc = o.cam().position.clone().sub(punkt(tm)).normalize(); v.addScaledVector(zc, R.kippen * v.y * v.y).normalize(); }
      return fl.lageOben(V3(), v, obenBei(tm, Lf), Math.max(1e-3, gross));
    }
    return fl.lageFlieger(V3(), weichSteil(richtung(tm, Lf), R.steil, null), rollwinkel(tm, Lf), Math.max(1e-3, gross));
  }
  // Flieger in die Lage L setzen und mit der Nase genau auf NASE schieben
  function setze(L, sichtbar) {
    fl.setze(L);
    if (heckT !== null) { const hk = fl.heck(); if (hk) fl.gruppe.position.add(punkt(heckT).sub(hk)); const nz = fl.nase(); if (nz) NASE.copy(nz); }
    else { const nz = fl.nase(); if (nz) fl.gruppe.position.add(NASE.clone().sub(nz)); }
    fl.gruppe.visible = sichtbar;
  }
  // Über einer Fläche halten (Kontakt: die Tafel, 24.11.2026: der Flieger lag mit dem Heck hinter der Tafel, weil er sich um die Nase dreht und die Tafel vor ihm steht; Schnitt durch die Tafel = „zerfaserte
  // Kanten“, die Spur dort verdeckt): liegt der tiefste Punkt des Fliegers (Box der Teile, in z) unter zMin, rücken Flieger und Nase (und damit Punkt und Ende des Strangs) um den Fehlbetrag nach vorn;
  // der Betrag ist stetig (weiche Maximumsfunktion) und hängt nur von der Lage ab. Nach setze() aufrufen, vor anhaengen().
  // tafel (optional, 26.11.2026: die Bahn des Kontakt-Abflugs führt über der Tafel in die Tiefe, hinter ihre Ebene): [x0, x1, y1] = Umriss der Tafel in Welt (Breite, Oberkante); frei = wie weit die Box des
  // Fliegers aus diesem Umriss heraus ist (0 berührt ihn … 1 ist rand Welteinheiten darüber oder daneben, weich, hängt nur von der Lage ab). Der Zwang, vor der Tafel zu bleiben, nimmt mit frei ab (Betrag
  // und die Untergrenze der Brücke in anhaengen() mal 1 − frei): über oder neben der Tafel ist sie nicht mehr im Weg, er darf hinter ihre Ebene; bis dahin bleibt er davor (kein Schnitt durch die Tafel).
  const BOX = new THREE.Box3(); let frei = 0;
  function anheben(zMin, tafel = null, rand = 1) {
    frei = 0;
    if (!fl.gruppe.visible) return 0;
    BOX.setFromObject(fl.gruppe, true);
    if (tafel) frei = weich(Math.max(BOX.min.y - tafel[2], BOX.min.x - tafel[1], tafel[0] - BOX.max.x) / rand);
    const a = zMin - BOX.min.z, dz = .5 * (a + Math.sqrt(a * a + 1e-4)) * (1 - frei);
    if (dz > 1e-5) { fl.gruppe.position.z += dz; NASE.z += dz; }
    return dz;
  }
  // Die Spur endet am Heck (24.11.2026, Erik: „Spur endet am Heck“; vorher lief sie durch den Kiel bis zur Nase: der Flieger wirkte aufgespießt, und das Heck lag nie genau auf der Bahn, so dass die Spur
  // in einer Kurve seitlich auf das Heck verschoben wurde und kurz davor einen Haken schlug): nach setze() geht die Bahn bis zum Anteil th (eine Länge des Fliegers hinter der Nase) und wird davor über
  // bruecke Längen des Fliegers auf das echte Heck gebogen, mit Ort (Abstand D von der Bahn) UND Richtung (Rumpfachse a statt Tangente der Bahn T; Quintik: Ort, Richtung und Krümmung gehen stetig
  // aus der Bahn hervor, die Krümmung springt nirgends). Dahinter fallen alle Ringe in das Heck, die Spur endet dort genau (kein Stück fehlt, keines ragt in den Flieger). Ergebnis: der Wert für
  // zeige(…, bis) (ein halber Ring über dem letzten Ring der Spur; ohne Flieger t). ab: frühester Anteil, ab dem sich die Spur verformen darf (Kontakt: hinter der Ecke am Schlusspunkt).
  // Ohne Flieger (aktiv false) liegt die Mittellinie wieder genau auf der Bahn.
  const Q = []; let verformt = false;
  const hQ = u => { u = kl(u); return u * u * u * (10 - 15 * u + 6 * u * u); }, kQ = u => { u = kl(u); return u * u * u * (-4 + 7 * u - 3 * u * u); };
  // zMin (optional, Kontakt): die Brücke bleibt vor der Tafel (Welt-z mindestens zMin): kommt die Rumpfachse schräg auf den Betrachter zu, holte sie sonst hinter dem Heck aus und tauchte hinter die Tafel (Lücke in der Spur,
  // 24.11.2026, mit stärkerer Zuwendung der Flügel zum Betrachter); weiche Obergrenze nach unten (smax), ab k über zMin unverändert
  function anhaengen(t, aktiv, ab = 0, zMin = null) {
    const B = PV || P, nz = aktiv && fl.gruppe.visible && t > ab + 1e-4 ? fl.nase() : null, hk = nz ? fl.heck() : null, ls = hk ? nz.distanceTo(hk) : 0;
    if (!(ls > 1e-5)) { if (verformt) { rohr.setze(B, rIst); verformt = false; } return t; }
    while (Q.length < B.length) Q.push(V3());
    const th = Math.min(t, Math.max(ab, t - ls / Math.max(1e-6, laenge))), at = w => { const x = kl(w) * n, i = Math.min(n - 1, Math.floor(x)); return B[i].clone().lerp(B[i + 1], x - i); };
    const p0 = at(th), Tn = at(th + 2 / n).sub(at(th - 2 / n)).normalize(), a = nz.clone().sub(hk).normalize();
    const D = hk.clone().sub(p0), g = a.clone().sub(Tn), rs = Math.max(0, th - ls * GL.bruecke / Math.max(1e-6, laenge)), Lb = (th - rs) * laenge;
    for (let i = 0; i < B.length; i++) {
      const s = i / n;
      if (s <= rs) Q[i].copy(B[i]);
      else if (s <= th) { const u = (s - rs) / Math.max(1e-6, th - rs); Q[i].copy(B[i]).addScaledVector(D, hQ(u)).addScaledVector(g, Lb * kQ(u)); if (zMin !== null) Q[i].z += (smax(Q[i].z, zMin, .04) - Q[i].z) * (1 - frei); }
      else Q[i].copy(hk);
    }
    rohr.setze(Q, rIst); verformt = true;
    return Math.min(1, (Math.ceil(th * n - 1e-9) + .5) / n);
  }
  // rote Kugel bei p mit dem Radius r (Welt)
  // f: Faltstand des Fliegers (0 Punkt … 1 Flieger): der Punkt schrumpft darin von glatt.punkt[0] bis [1] auf null (beim Falten fort, beim Zurückfalten wieder da)
  const punktAn = (p, r, f = 0) => { const s = r * (1 - weich((f - GL.punkt[0]) / Math.max(1e-6, GL.punkt[1] - GL.punkt[0]))); kugel.visible = s > r * .02; if (kugel.visible) { kugel.position.copy(p); kugel.scale.setScalar(s); } };
  return { rohr, kugel, bahn, verschiebe, tVonK, punkt, richtung, lage, setze, anheben, anhaengen, punktAn, NASE, get laenge() { return laenge; }, aus() { rohr.aus(); kugel.visible = false; } };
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
// Zusätzliche Punkte auf der Ellipse des Anflugs (Winkel in Grad, von der Landung aus gezählt: 90 = letzter Stützpunkt am Tisch, 0 = Landung), fliegerRaum bahn
const ANFLUG_EXTRA = [84, 78, 72, 66, 54, 48, 42, 36, 24, 18, 12, 8, 5, 3, 1.5];
// Griffe der Bézierkurve des Anflugs als Anteil der Schenkel zur Ecke T (am Tisch, an der Landung), fliegerRaum bahn
// Weiche Linie (25.11.2026, Erik: „durchgehend organische, weiche Fluglinie ohne feine Knicke“): [.8, 1] statt [.75, .95], der Griff an der Landung liegt auf der Ecke selbst: der engste Radius des Bogens wächst
// im Bild von 134 auf 145 Pixel (gerechnet für 1440 breit; die Suche über alle Griffe ergibt für eine kubische Kurve nichts Weicheres) und die Kurve schwingt ruhiger in die Senkrechte, der Krümmungssprung an der Naht
// zur flachen Linie ist kleiner (Radius dort 215 statt 156 Pixel)
// Naht (26.11.2026, Erik: Linie organisch und weich, Naht krümmungsstetig): die flache Linie läuft ab der Landung GERADE (senkrechte Schiene, Krümmung 0). Damit die Bahn dort nicht nur in Ort und Richtung,
// sondern auch in der Krümmung ankommt, endet der Anflug mit Krümmung 0: der erste Griff liegt auf der Ecke T selbst (Anteil 1) – dann sind die beiden letzten Griffpunkte der Bézierkurve senkrecht übereinander
// und die Krümmung der Kurve an der Landung ist genau 0, sie wächst von dort kubisch an (wie die weichen Ecken der flachen Linie, kurve.js) –, der zweite Griff sitzt auf halber Höhe zwischen Ecke und Landung
// (Anteil .5; die Suche über die Griffe für diese Bedingung ergab den kleinsten engsten Radius bei .4 … .6, rund 105 statt 125 Bildpixel bei 1440 Breite, gerechnet am Muster). Vorher [.8, 1]: Radius an der Naht 215 Pixel.
const ANFLUG_BOGEN = [1, .5];
// Stützpunkte 7 bis 11 des neuen Anflugs (kurve.js anflugKurve) als Anteil seiner Länge (Mittel der Anteile, die dieselben Stützpunkte vorher auf der alten Route vom Stützpunkt 6 zur Landung hatten, gemessen
// bei 1024 bis 2560 breit: 7 .22, 8 .38, 9 .52, 10 .74, 11 .87, nachgemessen an der Scrollstrecke (kt)); dazwischen gleichmäßig verteilte Hilfspunkte (ANFLUG_TEILE Stücke)
const ANFLUG_STUETZ = [.22, .378, .516, .738, .865], ANFLUG_TEILE = 36;
// Verjüngung des Schlauchs vor der Landung [Länge in Bildpixeln, Faktor des Radius]: er ist mit dem Durchmesser R.dicke gut einen Bildpunkt dicker als die flache Linie (stil.css .linie, 2,5 px) und wird auf dem
// letzten Stück auf deren Stärke zurückgenommen, so ist an der Naht kein Sprung in der Strichstärke zu sehen (gemessen: 3,4 px Schlauch, 2,5 px Linie)
const SPUR_ENDE = [60, .72];
// Winkel (Grad der Tangente, gezählt vom Beginn des weichen Bogens über dem Schlusspunkt des Kontakt-Abflugs; 45 und 90 sind die Stützpunkte S1 und S2, nicht aufgeführt), fliegerKonRaum bahn
const KON_BOGEN = [4, 10, 18, 28, 37, 53, 62, 71, 80, 85, 88];                      // 85 und 88 (26.11.2026): der weiche Bogen läuft am Ende flach aus, die Sehne vor S2 soll dort die Richtung der Geraden haben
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
    // Einschwenken (24.11.2026, Erik: „kleiner Schönheitsfehler, die Linie“: die Spur kam mit rund 17° Neigung an und knickte in die senkrechte Schiene; Erik 24.11. abends: „wieder ein Knick“):
    // der Anflug ist eine kubische Bézierkurve im Bild, kein Ellipsenviertel. Er beginnt im letzten Stützpunkt am Tisch in der Richtung, in der die Spur dort ankommt (kein Buckel, keine S-Welle unter
    // der Platte), und endet senkrecht über der Landung. Die Tangente vom Tisch her schneidet die Senkrechte durch die Landung in der Ecke T; die Griffe liegen auf den Schenkeln zur Ecke (ANFLUG_BOGEN:
    // Anteil des Schenkels am Tisch, Anteil des Schenkels zur Landung): so ist die Krümmung überall einseitig und am Ende gering (ab 1440 px Breite über 300 px, nie die enge Kurve, in der die Spur kurz vor der
    // Naht von 40° auf 0° einschwenkte). Auf der Kurve liegen die Stützpunkte (R.anflug, Index für lage.js weg.verlauf) und dazwischen Hilfspunkte (ANFLUG_EXTRA, zur Landung hin dichter), der letzte
    // genau senkrecht über der Landung: die letzte Sehne steht senkrecht, die Spur läuft tangential in die flache Schiene. Parameter der Kurve ist der Winkel w der alten Ellipse (90° am Tisch, 0 an der Landung).
    // Langer Bogen (26.11.2026, Erik: „organisch“, die Spur kam als fast gerade Diagonale und bog erst kurz vor dem Text in die Senkrechte, engster Radius rund 84 px bei 1440): ab dem drittletzten Punkt
    // des Tisches (Stützpunkt 6, noch in der ersten Biegung der Spur) ersetzt kurve.js anflugKurve die Diagonale, die Ecke und das Stück darauf: eine Kurve im Bild, die auf dem ganzen Weg zur Landung
    // gleichmäßig biegt (ein flacher Hügel, dann ein Bogen mit Krümmung gegen 0 an der Naht, senkrecht in die Schiene). Engster Radius rund 265 px (1440 × 900), 3 bis 4 mal so weit wie vorher. Die
    // Stützpunkte 7 bis 11 liegen auf der Kurve bei denselben Anteilen der Länge wie vorher auf der Bézierkurve (ANFLUG_STUETZ; Scrollweg und Takt bleiben), die Tiefe geht vom Punkt A über den
    // Abstand der alten Ecke (näher an der Kamera als der Tisch) zurück auf die Ebene der flachen Linie. Ohne Lösung (anderes Seitenverhältnis, Handy) gilt wie bisher die Bézierkurve (ANFLUG_BOGEN).
    const nT = tisch.length, iA = nT - 4, grad = Math.PI / 180;
    let pts, stuetz;
    const kopf = [strahl(sx, sy, dist), ...R.ausholen.map(([fx, fy]) => strahl(sx + fx * (tx - sx), sy + fy * (ty - sy), dist + (dT - dist) * fy))];
    const neu = (() => {
      if (iA < 1) return null;
      const [ax, ay] = bild(tisch[iA]), [px, py] = bild(tisch[iA - 1]), [qx, qy] = bild(tisch[iA + 1]);
      const K = anflugKurve(Math.atan2(qy - py, -(qx - px)), lx - ax, ly - ay);
      return K && { ax, ay, K, dA: c.position.distanceTo(tisch[iA]) };
    })();
    if (neu) {
      const { ax, ay, K, dA } = neu, fE = ANFLUG_STUETZ[2], glatt = u => u * u * (3 - 2 * u);
      const tiefe = u => u <= fE ? dA + (dL - dA) * glatt(u / fE) : dist + (dL - dist) * Math.cos(Math.PI / 2 * (u - fE) / (1 - fE));
      const us = [...ANFLUG_STUETZ.map(u => ({ u, s: true }))];
      for (let i = 1; i < ANFLUG_TEILE; i++) if (!ANFLUG_STUETZ.some(f => Math.abs(f - i / ANFLUG_TEILE) < .5 / ANFLUG_TEILE)) us.push({ u: i / ANFLUG_TEILE, s: false });
      us.sort((a, b) => a.u - b.u);
      pts = [...kopf, ...tisch.slice(0, iA + 1), ...us.map(({ u }) => { const [x, y] = K.bei(u); return strahl(ax + x, ay + y, tiefe(u)); }), strahl(lx, ly, dist)];
      const nK = kopf.length + iA + 1;
      stuetz = pts.map((_, i) => i).filter(i => i < nK || i === pts.length - 1 || us[i - nK].s);
    } else {
      const winkel = ([fx, fy]) => Math.atan2(fy, 1 - fx) / grad;
      const anf = R.anflug.map(f => ({ w: winkel(f), s: true }));
      ANFLUG_EXTRA.forEach(w => anf.push({ w, s: false }));
      anf.sort((p, q) => q.w - p.w);
      const [vx, vy] = bild(tisch[tisch.length - 2]), dl = Math.hypot(ex - vx, ey - vy) || 1, di = [(ex - vx) / dl, (ey - vy) / dl], sT = Math.abs(di[0]) > .05 ? (lx - ex) / di[0] : -1;
      const Tx = sT > 0 && ey + sT * di[1] < ly - 20 ? [lx, ey + sT * di[1]] : [lx, (ey + ly) / 2];           // Ecke T (sonst die Mitte der Senkrechten)
      const [c1x, c1y] = [ex + ANFLUG_BOGEN[0] * (Tx[0] - ex), ey + ANFLUG_BOGEN[0] * (Tx[1] - ey)], [c2x, c2y] = [lx, ly + ANFLUG_BOGEN[1] * (Tx[1] - ly)];
      const bez = t => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * ex + b * c1x + c * c2x + d * lx, a * ey + b * c1y + c * c2y + d * ly]; };
      pts = [...kopf, ...tisch,
        ...anf.map(({ w }, i) => { const [x, y] = bez(1 - w / 90); return strahl(i === anf.length - 1 ? lx : x, y, dist + (dL - dist) * Math.sin(w * grad)); }), strahl(lx, ly, dist)];
      stuetz = pts.map((_, i) => i).filter(i => { const j = i - (1 + R.ausholen.length + tisch.length); return j < 0 || j >= anf.length || anf[j].s; });
    }
    E.bahn(pts, R.dicke / 2 * wPx, stuetz);
    E.rohr.ende(SPUR_ENDE[0] * wPx / Math.max(1e-6, E.laenge), SPUR_ENDE[1]);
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
    const [ax, ay, az] = SF.aussen;                                                    // Stützpunkt 0: rechts außerhalb des Fensters (die Spur kommt aus dem Bild herein)
    A.bahn([strahl(K.W + ax * K.H, sy + ay * K.H, d * (1 - az)), ...SF.punkte.map(([fx, fy, fz]) => strahl(sx + fx * K.H, sy + fy * K.H, d * (1 - fz))), strahl(sx, sy, d)], R.dicke / 2 * wA);
    return true;
  }
  // Stand der Ankunft bei q (0 … 1, seite.js: Weg bis zur Sprungstelle der Schleife): auf dem letzten Anteil SF.landen der Bahn faltet er sich in den Punkt (wie die Landung der Eröffnung) und
  // schrumpft so, dass sein Heck nie über dem Namen liegt (gespiegelt zum Start); die Spur kommt aus dem Bild (SF.aussen) und zieht sich auf dem Fenster SF.ein von q bis zur Landung ganz ein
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
    A.setze(A.lage(t, gr * R.gross, true), gr > .01);
    A.punktAn(A.NASE, R.punkt * wA, fl.faltstand);
    // Die Spur kommt aus dem Bild (Stützpunkt 0 liegt rechts außerhalb des Fensters) und endet am Heck (anhaengen); kurz vor der Landung (SF.ein) zieht sich ihr Anfang an der Bahn auf den Flieger zu
    // ein und endet dabei in einer feinen Spitze, bis nichts mehr von ihr da ist
    const bis = A.anhaengen(t, gr > .01), zieh = weich((q - SF.ein[0]) / Math.max(1e-6, SF.ein[1] - SF.ein[0]));
    A.rohr.zeige(bis * zieh, bis, zieh > 0 ? FLIEGER.glatt.spitze * K.H * wA / Math.max(1e-6, A.laenge) : 0);
    return bild(A.NASE);
  }
  // Stand s: falten 0 … 1 (der Punkt faltet sich zum Flieger), k (Stützpunkt, Bruch; lage.js weg.verlauf), nach 0 … 1 (nach dem stehenden Bild: Rest der Bahn bis zur Landung), fertig (gelandet:
  // nur noch die ganze Spur, Punkt und Linie führt die Seite weiter). Auf dem letzten Anteil weg.landen der Bahn faltet er sich wieder in den Punkt. s.ankunft (0 … 1): Ankunft in der Schleife.
  function stand(u, s) {
    if (s && s.ankunft !== undefined) return ankunft(u, s.ankunft);
    A.aus();
    if (!s || !bahn(u) || s.falten <= 0) { fl.aus(); E.aus(); return null; }
    if (s.fertig) { fl.aus(); E.kugel.visible = false; E.anhaengen(1, false); E.rohr.zeige(0, 1); return null; }
    // er wächst beim Falten aus dem Punkt, höchstens so groß, wie er sich schon vom Namen entfernt hat (das Heck liegt nie über dem Namen)
    const t0 = E.tVonK(s.k), t = kl(t0 + (1 - t0) * (s.nach || 0)), WL = EROEFFNUNG.flieger.weg.landen, landen = kl((t - (1 - WL)) / WL);
    // Größe im Raum (R.gross: Welteinheiten je Einheit des Blatts, wie der Tisch): auf jedem Schirm im selben Verhältnis zum Tisch
    const groesse = R.gross, gr = Math.min(weich(s.falten), t * E.laenge / (groesse * R.frei) + .01) * (1 - weich(landen));
    fl.form(Math.min(weich(s.falten), 1 - weich(landen * 1.4)));
    E.setze(E.lage(t, gr * groesse, true), gr > .01);
    E.punktAn(E.NASE, R.punkt * wPx, fl.faltstand);
    // Spur: ein Strang vom Punkt hinter dem Namen bis zum Heck (anhaengen), auf dem Flieger liegt nichts
    E.rohr.zeige(0, E.anhaengen(t, gr > .01));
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
// auf dessen Größe im Bild, ihr Druck geht, dasselbe Papier); die flache Linie läuft im Schlusspunkt in den roten Schlauch, der am Heck des Fliegers endet (kein loses Ende, bleibt nach dem Austritt bis zum
// Ende der Bahn stehen, nach()), der Punkt ist im Flug fort; er steigt im Falz und in einem weiten Bogen in die Tiefe (Querneigung wie in der
// Eröffnung) oben aus der Szene; die Ankunft am Namen fliegt fliegerRaum (oben) in der Kopie des Seitenkopfs.
// fl: Flieger aus der Karte (flieger3d.js fliegerKontakt, er ruft stand(x, lageBei) ab dem Falten), eltern: Gruppe der Szene (steht im Schritt abflug frontal: Gruppe = Welt),
// o: { kamera: () => ({ cam, W, H, x0, x1 }) (Bühne, Ausschnitt der Tafel), z: Ebene der Karte, mitte: Vector3 (Mitte des Falzes = Nase der zugeklappten Karte), tafel: [x0, x1, y1] (Umriss der Tafel in Welt) }
// Bahn (lage.js FLIEGER.kon.raum): Stützpunkt 0 = Schlusspunkt hinter „geht“ (Anker aus seite.js, dort endet die flache Linie), 1 und 2 = Bogen über ihm, 3 = Nase der Karte, 4 = Hilfspunkt geradeaus, danach die Punkte
// im Raum der Szene (26.11.2026, Erik: „kein organischer flug durch einen 3d raum“; vorher Anteile des Bildes in der Bildebene): [x, y, z] in Welt, vom Falz senkrecht hoch, über die Oberkante der Tafel in einem weiten Bogen in die
// Tiefe. Die Tafel liegt mit Schlauch und Flieger in derselben Szene mit Tiefenpuffer: wo er hinter ihrer Ebene und innerhalb ihres Umrisses liegt, verdeckt sie ihn (der Schlauch bleibt deshalb vor ihr, bis er über der Oberkante ist).
// Im Fenster des Zuklappens (lage.js fliegerKonHalb) gleitet der Punkt vom Schlusspunkt an die Nase; danach sitzt die Nase auf der Bahn.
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
    // Die flache Linie kommt von unten in den Schlusspunkt: der Schlauch steigt weiter bis auf die Höhe der Nase und biegt dort weich nach rechts (weicher Bogen wie die Ecken der flachen Linie, kurve.js,
    // Stützpunkte 1 und 2: Mitte und Ende des Bogens), statt im Schlusspunkt eckig abzuknicken
    // Setzstrecke T des weichen Bogens (kurve.js, wie die Ecken der flachen Linie: ECKE.faktor · Radius), höchstens so groß, wie senkrecht und waagerecht Platz ist
    const [sx, sy] = anker.s, G0 = o.mitte.clone().setZ(o.z + vor), [gx, gy] = B.bild(G0), r = kl(sy - gy, 6, Math.min(ECKE.faktor * KR.bogen, Math.max(6, (gx - sx) / 2))), yb = Math.min(sy - 6, gy);
    // Knick am Schlusspunkt (24.11.2026, Erik: „oben am senkrechten Stück der flachen Linie, wo sie in den Bogen übergeht, sitzt ein winziger Knick“): mit nur S1 auf dem Viertelbogen lief die Bahn im Schlusspunkt
    // in Richtung der Sehne S0 → S1, bei kurzem geraden Stück rund 20° schräg zur senkrechten flachen Linie (und der Bogen war kein Kreis). Darum liegt der Bogen als Kreis auf Hilfspunkten (KON_BOGEN, Winkel
    // vom Beginn des Bogens), davor genau senkrecht über dem Schlusspunkt der Beginn des Bogens (ohne gerades Stück ein Punkt knapp darüber): die erste Sehne steht senkrecht, die Spur läuft tangential aus
    // der flachen Linie. S1 und S2 bleiben die Stützpunkte 1 und 2 (lage.js raum.verlauf), die Hilfspunkte zählen dort nicht mit.
    // Bogen: Ort bei Tangentenwinkel w (Grad vom Beginn des Bogens; Einheitsecke aus kurve.js: Krümmung 0 am Schlusspunkt, steigt weich an und fällt zum Ende wieder auf 0, wie die Ecken der flachen Linie)
    const Z = o.z + vor, bogenPkt = w => { const [ex, ey] = eckePunkt(w * Math.PI / 180); return B.ebene(sx + r * ey, yb + r * (1 - ex), Z); };
    const gerade = sy - yb - r, vor0 = gerade > 1 ? B.ebene(sx, yb + r, Z) : B.ebene(sx, sy - Math.min(1.5, r * .25), Z);
    const S0 = B.ebene(sx, sy, Z), arc = [...KON_BOGEN.filter(w => w < 45).map(bogenPkt), bogenPkt(45), ...KON_BOGEN.filter(w => w > 45 && w < 90).map(bogenPkt), bogenPkt(90)];
    const iS1 = 1 + 1 + KON_BOGEN.filter(w => w < 45).length, iS2 = iS1 + 1 + KON_BOGEN.filter(w => w > 45 && w < 90).length, S2 = arc[arc.length - 1];
    const H0 = G0.clone().add(G0.clone().sub(S2).multiplyScalar(KR.geradeaus ?? .5));
    // Weiche Linie (25.11.2026): der Bogen am Schlusspunkt (Stützpunkte 0 bis S2) bleibt, wie er ist: er ist die Ecke der flachen Linie (26.11.2026: dieselbe weiche Form mit Krümmung 0 an der Naht, kurve.js) und liegt an ihrer Naht;
    // dahinter wird die Bahn ab S2 (Ort und Richtung fest) weich geglättet
    // Danach (26.11.2026) die Bahn im Raum: KR.welt in Weltkoordinaten der Szene, nicht mehr als Anteile des Bildes (siehe lage.js FLIEGER.kon.raum)
    const pts = [S0, vor0, ...arc, G0, H0, ...KR.welt.map(([x, y, z]) => V3(x, y, z))];
    T.bahn(pts, R.dicke / 2 * wPx, [0, iS1, iS2, iS2 + 1, iS2 + 2, ...KR.welt.map((_, i) => iS2 + 3 + i)], { fest: [0, iS2, pts.length - 1], roh: [0] });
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
      T.anheben(o.z - M.z + KR.abstand, o.tafel);                                  // der Flieger bleibt ganz vor der Tafel (Heck und Flügelspitzen dürfen nicht hindurch), solange er vor ihrem Umriss ist; über oder neben ihr darf er in die Tiefe
    }
    // Punkt: bis das Zuklappen fertig ist, gleitet er vom Schlusspunkt an die Nase; beim Falten zum Flieger schrumpft er (glatt.punkt, Faltstand nach dem Zuklappen) und ist im Flug fort
    T.punktAn(x < xh1 ? T.punkt(t) : T.NASE, R.punkt * wPx, x < xh1 ? 0 : Math.max(0, (u - h1) / (1 - h1)));
    // Spur: ein Strang vom Schlusspunkt (Stützpunkt 0, dort läuft die flache Linie hinein, sie bleibt stehen) bis zum Heck (24.11.2026: T.anhaengen ab der Ecke am Schlusspunkt, Stützpunkt 2, damit der
    // Anfang auf der flachen Linie liegt); kein loses Ende, nichts auf dem Flieger (Erik: „die Spur beginnt lose mitten auf der leeren Tafel“, „die rote Linie läuft längs durch ihn“)
    T.rohr.zeige(0, T.anhaengen(t, x >= xh1, T.tVonK(2), o.z - M.z + KR.abstand));
    return true;
  }
  // Der Flieger ist oben aus dem Bild (x ≥ ende): die Spur bleibt bis zum Ende der Bahn stehen, hinter dem Bildrand (nichts reißt ab, solange die Bühne im Bild ist); kein Punkt
  function nach() {
    if (!bahn()) { T.aus(); return false; }
    T.anhaengen(1, false); T.kugel.visible = false; T.rohr.zeige(0, 1);
    return true;
  }
  return {
    // Anker: s = Schlusspunkt (Bühnenpixel), px = Länge des Fliegers der Eröffnung im Bild
    anker(a) { const px = Math.round(a.px || 0); if (anker && anker.s[0] === a.s[0] && anker.s[1] === a.s[1] && anker.px === px) return; anker = { s: a.s.slice(), px, key: [...a.s, px].map(v => (+v).toFixed(1)).join() }; schl = ""; },
    stand, nach, aus() { T.aus(); }, ende: KR.ende
  };
}
