// film.js — spielt die Einstellungsliste ab. Der Film ist eine reine Funktion der Zeit: FILM.setze(t) stellt Kamera und alles Bewegte auf die Filmzeit t (Sekunden) und zeichnet ein Bild.
// Was im Film geschieht, steht in einstellungen.js; hier steht nur, wie die Einträge ausgewertet werden.
import * as THREE from "three";
import { ORTE, WEGE, EINSTELLUNGEN } from "./einstellungen.js";
import { weltBauen } from "./welt.js";
import { Band, Strich, Punkt, Flieger, Blatt, schattenfleck } from "./flieger.js";
import { bueroBauen, blattBild, ANTWORT } from "./buero.js";
import { wandBauen, STRICHE } from "./wand.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const GANG = { linear: x => x, weich: x => x * x * (3 - 2 * x), an: x => x * x, aus: x => 1 - (1 - x) * (1 - x), rasen: x => 1 - Math.pow(1 - x, 3) };
const gang = (n, x) => (GANG[n] || GANG.linear)(clamp(x));
const anteil = (s, f) => clamp((s - f[0]) / (f[1] - f[0]));
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LINIE_PX = 3.6, SPUR_PX = 3.4, PUNKT_PX = 4.5, PUNKT_R = .075;      // Breiten bei 1080 Bildzeilen
const SCHWEBE_ROLL = .75;                                                // das Blatt neigt sich beim Falten zur Kamera

// Raum → Welt
const MAT = {}; for (const [n, o] of Object.entries(ORTE)) MAT[n] = new THREE.Matrix4().makeRotationY(o.dreh * Math.PI / 180).setPosition(...o.pos);
const inWelt = (ort, p) => V(...p).applyMatrix4(MAT[ort]);
const richtung = (ort, p) => V(...p).transformDirection(MAT[ort]);

// Zeiten der Einstellungen
const START = []; let DAUER = 0; for (const e of EINSTELLUNGEN) { START.push(DAUER); DAUER += e.dauer; }

// Flugweg einer Einstellung als Kurve in der Welt
const kurven = new Map();
function kurve(E) {
  if (kurven.has(E)) return kurven.get(E);
  const f = E.spiel.flieger, w = typeof f.weg === "string" ? WEGE[f.weg] : { ort: E.ort, punkte: f.weg };
  const k = new THREE.CatmullRomCurve3(w.punkte.map(p => inWelt(w.ort, p)), false, "centripetal"); k.arcLengthDivisions = 600; kurven.set(E, k); return k;
}
// Flieger zur Zeit s der Einstellung: Ort der Mitte, Flugrichtung, Schräglage
function flug(E, s) {
  const f = E.spiel.flieger;
  if (f.steht) return { ort: inWelt(E.ort, f.steht.ort), dir: richtung(E.ort, f.steht.richtung), roll: 0, gross: 1 };
  const k = kurve(E), a = f.abschnitt || [0, 1], u = a[0] + (a[1] - a[0]) * gang(f.gang, anteil(s, f.zeit));
  const dir = k.getTangentAt(u), d2 = k.getTangentAt(Math.min(1, u + .03));
  return { ort: k.getPointAt(u), dir, roll: clamp(-V().crossVectors(dir, d2).y * 7, -.6, .6), gross: f.gross || 1 };
}
const nase = F => F.ort.clone().addScaledVector(F.dir, .9 * F.gross);
// Werte zwischen Marken [[zeit, a, b], …], weich von Marke zu Marke
function marken(m, s) {
  if (s <= m[0][0]) return m[0].slice(1);
  for (let i = 1; i < m.length; i++) if (s <= m[i][0]) { const k = GANG.weich(anteil(s, [m[i - 1][0], m[i][0]])); return m[i].slice(1).map((v, j) => m[i - 1][j + 1] + (v - m[i - 1][j + 1]) * k); }
  return m[m.length - 1].slice(1);
}

// Luftraum, den die Stadt frei lässt: Flugwege, Kamerastandpunkte und Sichtlinien der Einstellungen in der Stadt
function proben() {
  const out = [];
  for (const E of EINSTELLUNGEN) {
    const f = E.spiel && E.spiel.flieger; if (!f || !f.weg) continue;
    for (let s = 0; s <= E.dauer + 1e-6; s += .04) {
      const F = flug(E, s); out.push({ f: F.ort.toArray() });
      if (E.ort !== "stadt") continue;
      const c = inWelt(E.ort, E.kamera.von.ort).lerp(inWelt(E.ort, E.kamera.bis.ort), s / E.dauer), n = Math.ceil(c.distanceTo(F.ort) / 4);
      for (let i = 0; i <= n; i++) out.push({ k: c.clone().lerp(F.ort, i / n).toArray() });
    }
  }
  for (const w of Object.values(WEGE)) { const k = new THREE.CatmullRomCurve3(w.punkte.map(p => inWelt(w.ort, p)), false, "centripetal"); for (let i = 0; i <= 200; i++) out.push({ f: k.getPointAt(i / 200).toArray() }); }
  return out;
}

export async function filmBauen(canvas, blende) {
  // Schriften und Bilder
  const schrift = async (name, datei, gewicht) => { const f = new FontFace(name, `url(${datei})`, gewicht ? { weight: gewicht } : {}); await f.load(); document.fonts.add(f); };
  await Promise.all([schrift("Inter", "schrift/Inter.woff2", "100 900"), schrift("Newsreader", "schrift/NewsreaderN4.woff2")]);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(1);
  const lader = new THREE.TextureLoader(), bild = async d => { const t = await lader.loadAsync("bilder/" + d); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  const [startseite, monitor, laptop, handy] = await Promise.all(["eroeffnung-startseite-d.jpg", "neuewebsite-onkologie.jpg", "neuewebsite-soundhealing.jpg", "neuewebsite-baeckerei.jpg"].map(bild));

  const W = weltBauen(renderer, ORTE, proben()), { scene, cam } = W;
  const buero = bueroBauen(W.raeume.buero, { startseite }), wand = wandBauen(W.raeume.haus1, { monitor, laptop, handy });
  const flieger = new Flieger(), blatt = new Blatt(blattBild()), punkt = new Punkt(), spur = new Band(64), fleck = schattenfleck();
  scene.add(flieger.gruppe, blatt.gruppe, punkt.mesh, spur.mesh, fleck);
  const striche = {}, baender = {};
  for (const [n, e] of Object.entries(STRICHE)) { striche[n] = new Strich(e.map(p => inWelt("haus1", p).toArray())); baender[n] = new Band(900); scene.add(baender[n].mesh); }
  const qRaum = n => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ORTE[n].dreh * Math.PI / 180), qX = a => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a), qY = a => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);

  function groesse() {
    const b = canvas.clientWidth | 0, h = canvas.clientHeight | 0; if (!b || !h) return;
    if (canvas.width !== b || canvas.height !== h) renderer.setSize(b, h, false);
    cam.aspect = b / h;
  }

  function setze(t) {
    groesse();
    t = clamp(t, 0, DAUER - 1e-4); let i = 0; while (i < EINSTELLUNGEN.length - 1 && t >= START[i + 1]) i++;
    const E = EINSTELLUNGEN[i], s = t - START[i], sp = E.spiel || {}, H = canvas.height, px = H / 1080;

    // Kamera
    const K = E.kamera, k = gang(K.gang, s / E.dauer), mix = (a, b) => a.map((v, j) => v + (b[j] - v) * k);
    cam.position.copy(inWelt(E.ort, mix(K.von.ort, K.bis.ort))); cam.fov = K.von.fov + (K.bis.fov - K.von.fov) * k; cam.up.set(0, 1, 0);
    cam.lookAt(inWelt(E.ort, mix(K.von.ziel, K.bis.ziel))); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); W.himmel.position.copy(cam.position);

    // Was aus früheren Einstellungen stehen bleibt, dann der Stand dieser Einstellung
    const lin = {}, sch = {}; let tit = 0;
    for (let j = 0; j < i; j++) { const q = EINSTELLUNGEN[j].spiel || {}; for (const n in q.linie || {}) lin[n] = q.linie[n][3]; for (const n in q.schirm || {}) sch[n] = 1; if (q.titel) tit = 1; }
    let lauf = null;
    for (const n in sp.linie || {}) { const v = sp.linie[n]; lin[n] = v[2] + (v[3] - v[2]) * gang(v[4], anteil(s, v)); lauf = { n, v }; }
    for (const n in sp.schirm || {}) sch[n] = GANG.weich(anteil(s, sp.schirm[n]));
    if (sp.titel) tit = anteil(s, sp.titel);
    for (const n of ["monitor", "laptop", "handy"]) wand.schirm(n, sch[n] || 0);
    wand.titel(tit);

    // Tablett
    const tb = sp.tablett;
    if (!tb || tb.fertig) buero.zeige({ fertig: true });
    else buero.zeige({ zeichen: Math.round(anteil(s, tb.tippen) * 40) / 40, zeiger: marken(tb.zeiger, s).map(v => Math.round(v * 2) / 2), gedrueckt: s >= tb.klick });

    // Blatt und Flieger
    let F = null, pOrt = null, pR = PUNKT_R;
    blatt.aus(); flieger.aus(); spur.aus(); fleck.visible = false;
    const bl = sp.blatt, fs = sp.flieger;
    if (bl && s < bl.falten[1]) {
      const h = GANG.weich(anteil(s, bl.heben)), sq = Math.floor(s * bl.raffer + 1e-6) / bl.raffer, f = anteil(sq, bl.falten);
      const ort = buero.ort(ANTWORT[0], ANTWORT[1]).lerp(inWelt(E.ort, bl.schwebt), h), gr = .45 + (bl.gross - .45) * h;
      if (f <= .72) {
        blatt.falte(f / .72);
        blatt.gruppe.quaternion.copy(qRaum(E.ort)).multiply(qX(buero.neigung + (SCHWEBE_ROLL - buero.neigung) * h)).multiply(qY(Math.PI / 2));
        blatt.gruppe.position.copy(ort); blatt.gruppe.scale.setScalar(gr); blatt.gruppe.visible = true; blatt.gruppe.updateMatrixWorld(true);
        pOrt = V(0, .03, .9).applyMatrix4(blatt.gruppe.matrixWorld);
      } else {
        flieger.form((f - .72) / .28); flieger.stelle(ort, richtung(E.ort, [1, 0, 0]), gr, SCHWEBE_ROLL); pOrt = flieger.nase();
      }
      pR = PUNKT_R * gr;
    } else if (fs && (fs.ab === undefined || s >= fs.ab)) {
      F = flug(E, s); flieger.form(1);
      const start = bl ? SCHWEBE_ROLL * (1 - GANG.weich(clamp((s - fs.ab) / .45))) : 0;
      flieger.stelle(F.ort, F.dir, F.gross, F.roll + start);
      if (fs.weg && fs.spur) {
        const pts = [], n = 28;
        for (let j = 0; j < n; j++) pts.push(nase(flug(E, Math.max(fs.ab ?? -1e9, s - fs.spur * (1 - j / (n - 1))))));
        if (pts[0].distanceTo(pts[n - 1]) > .05 * F.gross) spur.setze(pts, cam, H, (j, m) => SPUR_PX * px * Math.pow(j / (m - 1), .7), .04 * F.gross);
      }
      if (E.ort !== "stadt" && E.ort !== "buero") {
        const boden = ORTE[E.ort].pos[1], h = F.ort.y - boden, gr = (1.5 + h * .45) * F.gross;
        fleck.position.set(F.ort.x, boden + .02, F.ort.z); fleck.scale.set(gr, 1, gr); fleck.material.opacity = clamp(1 - h / 4.5); fleck.visible = h < 4.5;
      }
    }

    // Rote Linie: Striche als Bänder, der Punkt an der Spitze
    for (const n in baender) { const p = lin[n] || 0; if (p > 0) baender[n].setze(striche[n].bis(p), cam, H, () => LINIE_PX * px); else baender[n].aus(); }
    if (lauf) {
      const { n, v } = lauf, kopf = () => { const p = striche[n].bis(lin[n]); return p[p.length - 1]; };
      if (s < v[0]) pOrt = v[2] > 0 ? kopf() : (n === "anlauf" && F ? flieger.nase() : null);
      else if (s <= v[1] || v[3] < 1) pOrt = kopf();
      else pOrt = n === "zurueck" && F ? flieger.nase() : null;
    } else if (F && fs.weg) { pOrt = flieger.nase(); pR = PUNKT_R * F.gross; }
    if (pOrt) punkt.setze(pOrt, cam, H, pR, PUNKT_PX * px); else punkt.aus();

    // Zeiger im Bildschirm, Blende
    wand.zeigerAus();
    if (sp.zeiger && s >= sp.zeiger.weg[0][0]) wand.zeiger(sp.zeiger.geraet, marken(sp.zeiger.weg, s));
    blende.style.opacity = sp.blende ? anteil(s, sp.blende) : 0;

    renderer.render(scene, cam);
    return { nr: i, name: E.name, s };
  }

  return { dauer: DAUER, setze, einstellungen: EINSTELLUNGEN.map((e, i) => ({ name: e.name, start: START[i], dauer: e.dauer })), stadt: W.instanzen };
}
