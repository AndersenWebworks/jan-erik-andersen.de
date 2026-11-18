// flug.js — Der Weg von der Eröffnung zu Haus 1 als kleiner Film (Erik, 18.11.2026: „An einem Haus ausprobieren“).
// Geschichte: Am Ausgang der Eröffnung liegt die Antwort aus dem Posteingang als Blatt; der Punkt unterstreicht sie, das Blatt faltet sich zum Papierflieger (Maße des Fliegers
// aus kontakt-raum.js), der Flieger trägt den Punkt in einer Runde über die Papierstadt und landet am Eingang von Haus 1. Dort läuft der Punkt als Linie weiter.
// Alles hier ist Funktion des Scrollwegs v: rückwärts läuft der Film rückwärts. Der Kern (kern.js) liefert die Anker (Scrollwege von Ausgang, Flug, Halt wand) und fragt je Bild
// Kamera (filmAt), Zeit je vh (zeit, für den Schrittmodus), Weitsicht (weite) und den Flieger (bild) ab. Abschalten: #flug=aus oder window.FAHRT_FLUG = false.
//
// So ändern:
//  - Tempo: EINSTELLUNGEN[].dauer (Sekunden je Einstellung im Schrittmodus). schnitt: true = harter Schnitt in diese Einstellung, sonst geht die Kamera stetig über.
//  - Flugbahn: FLUG.bahn (Stützpunkte ab dem Ausgang: vor, zur Außenseite, hoch) und FLUG.anflug (vor dem Eingang von Haus 1: zurück, hoch). Die Länge der Bahn bestimmt den Scrollweg des Flugs.
//  - Text auf dem Blatt: inhalt/eroeffnung.js, POSTEINGANG.nachrichten[0].antwort.
import * as THREE from "three";
import { POSTEINGANG } from "./inhalt/eroeffnung.js";

export const FLUG = {
  gr: 3,                                    // Größe des Fliegers (Baustein aus kontakt-raum.js: Länge 1,62, Spannweite 1,1, mal gr)
  fern: { ab: 30, max: 1.8 },               // ab diesem Abstand zur Kamera wächst der Flieger mit, höchstens um max (er bleibt in der Totale lesbar)
  bahn: [[6, 0, .6], [13, 2, 3.2], [19, 8, 7], [21, 18, 11], [15, 28, 14], [4, 31, 15], [-6, 25, 14], [-10, 14, 12], [-8, 3, 9.5], [-2, -3, 7.5], [6, -4.5, 5.6]],
  anflug: [[9, 1.6], [3.5, .35]],           // letzte Stützpunkte vor dem Eingang von Haus 1: Abstand zurück, Höhe über dem Dach
  blattVor: 95,                             // so viele vh vor der Ankunft des Punktes am Ausgang beginnt der Film (der Punkt hat den Rechner gerade verlassen)
  segeln: [.04, .46],                       // Anteil der Einstellung „blatt“, in dem das Blatt herabsegelt
  segelVon: [-2.5, 1.5, 2.6],               // woher es segelt: längs, quer (zur Kamera hin: es bleibt im Bild und wird kleiner), hoch; die Höhe bleibt unter der Kamera über dem Blatt (kamera.blatt.oben)
  falten: { ecken: .45, rumpf: .4 },        // Falten: bis „ecken“ klappen die vorderen Ecken ein, ab „rumpf“ wird aus dem Blatt der Flieger
  nase: .163,                               // Neigung am Boden (rad): der Flieger liegt auf Nase und Kiel
  neigung: 7, neigungMax: .6,               // Querneigung in der Kurve (rad je rad Kursänderung je Einheit, Obergrenze)
  rutsch: 4,                                // Landung: so weit rutscht der Flieger hinter dem Eingang, dann bleibt er liegen und der Punkt läuft allein weiter
  text: { von: -1.56, bis: -.42, ab: .035 },// Antwort auf dem Blatt: Lage längs (Baustein-Einheiten ab der Nase) und Abstand der Grundlinie von der Mittellinie
  papier: "#f5f8fd", tinte: "#303033", schatten: "#8fb0e6",                // Schatten: schmaler blauer Rand unter dem liegenden Blatt (hebt Weiß von Weiß ab)
  kamera: {
    // Blatt: [Abstand zur Seite, Höhe] über dem Blatt (Antwort lesen) und von der Seite (Falten); Versatz gegen die Laufrichtung; Zufahrt (Faktor Anfang, Ende der Einstellung „blatt“)
    blatt: { oben: [3.4, 4.6], seite: [6.4, 2.6], zurueck: .4, nah: [1, .82] },
    abflug: { vor: 15, seit: 1.5, hoch: 5 },                             // Gegenschuss: die Kamera steht vor dem Flieger über der Gasse und schaut zurück auf das Büro, der Flieger kommt auf sie zu
    totale: { mitte: [5, 14, 5], von: [-22, -46, 26], drift: 6 },        // Mitte der Runde und Kamera dazu (vor, Außenseite, hoch), Drift in Laufrichtung
    // Begleitkamera: hinter dem Flieger auf der Flucht zum Haus (Fluchtpunkt so weit hinter dem Eingang; die Richtung dreht ruhig ein), seitlich versetzt, darüber; Blick voraus und etwas tiefer
    mitflug: { flucht: 30, hinter: 16, seit: 3, hoch: 6, voraus: 14, tief: 2 },
    landung: { ab: .45 }                                                 // ab diesem Anteil der Einstellung geht die Begleitkamera in den Halt „wand“ über (vorher bleibt sie beim liegenden Flieger, der Blick folgt dem Punkt)
  }
};
// Einstellungsfolge. von / bis: Marke („blatt“ = Filmbeginn, „ausgang“ = Punkt am Ausgang, „start“ = Abflug, „wand“ = Ankunft am ersten Halt von Haus 1) oder Anteil des Flugs (0 … 1).
// anlauf: die Einstellung beginnt langsam und wird schneller (Faktor, um den der Anfang langsamer ist als das Ende); die Dauer bleibt.
export const EINSTELLUNGEN = [
  { name: "blatt", von: "blatt", bis: "ausgang", dauer: 2.8, schnitt: true },   // von oben: das Blatt segelt herab, der Punkt läuft die Mittellinie entlang und unterstreicht die Antwort
  { name: "falten", von: "ausgang", bis: "start", dauer: 1.5 },                 // der Punkt steht an der Spitze, das Blatt faltet sich, die Kamera sinkt zur Seite
  { name: "abflug", von: "start", bis: .09, dauer: 1.3, schnitt: true, anlauf: 3 }, // Gegenschuss: der Flieger hebt vom Büro ab und kommt auf die Kamera zu
  { name: "totale", von: .09, bis: .62, dauer: 3, schnitt: true },              // hoch über der Papierstadt: die Runde
  { name: "mitflug", von: .62, bis: .92, dauer: 2.2, schnitt: true },           // hinter dem Flieger, er dreht auf Haus 1 ein
  { name: "landung", von: .92, bis: "wand", dauer: 3.4 }                        // Aufsetzen am Eingang neben dem Kapiteltitel, der Punkt läuft los, die Kamera geht in den Halt „wand“
];

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smoother = x => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
const wrapPi = a => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));

// Flugbahn von P0 (Richtung d0) nach P1 (Richtung d1): Catmull-Rom durch die Stützpunkte, gleichmäßig nach Bogenlänge abgetastet (ds). Anfang und Ende laufen in d0 bzw. d1 aus.
export function flugKurve(P0, d0, P1, d1, ds = .25) {
  const l = V().crossVectors(UP, d0).normalize();           // links der Laufrichtung = Außenseite (frei von Häusern)
  const S = [P0.clone().addScaledVector(d0, -6), P0.clone()];
  for (const [a, b, h] of FLUG.bahn) S.push(P0.clone().addScaledVector(d0, a).addScaledVector(l, b).addScaledVector(UP, h));
  for (const [a, h] of FLUG.anflug) S.push(P1.clone().addScaledVector(d1, -a).addScaledVector(UP, h));
  S.push(P1.clone(), P1.clone().addScaledVector(d1, 6));
  const cr = (a, b, c, d, u) => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  const fein = [];
  for (let i = 1; i < S.length - 2; i++) for (let k = 0; k < 24; k++) { const u = k / 24; fein.push(V(cr(S[i - 1].x, S[i].x, S[i + 1].x, S[i + 2].x, u), cr(S[i - 1].y, S[i].y, S[i + 1].y, S[i + 2].y, u), cr(S[i - 1].z, S[i].z, S[i + 1].z, S[i + 2].z, u))); }
  fein.push(P1.clone());
  const cum = [0]; for (let i = 1; i < fein.length; i++) cum.push(cum[i - 1] + fein[i].distanceTo(fein[i - 1]));
  const L = cum[cum.length - 1], n = Math.max(8, Math.round(L / ds)), out = [];
  for (let k = 0, j = 0; k <= n; k++) { const s = L * k / n; while (j < fein.length - 2 && cum[j + 1] < s) j++; out.push(fein[j].clone().lerp(fein[j + 1], clamp((s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]), 0, 1))); }
  out[0].copy(P0); out[n].copy(P1);
  return out;
}

// Flieger als Faltmodell: Eckpunkte in Baustein-Einheiten, Ursprung an der Nase, +z = Flugrichtung, +x = links. Je Punkt [flach (Blatt), gefaltet (Flieger aus kontakt-raum.js)].
const B = .575, LX = .55, LY = .13, Z1 = -1.62, ZS = -B;
const ECK = {
  N: [[0, 0, 0], [0, 0, 0]], M: [[0, 0, ZS], [0, 0, ZS]], TC: [[0, 0, Z1], [0, 0, -1.6]],
  SL: [[B, 0, ZS], [LX * .355, LY * .355, ZS]], SR: [[-B, 0, ZS], [-LX * .355, LY * .355, ZS]],
  TL: [[B, 0, Z1], [LX, LY, Z1]], TR: [[-B, 0, Z1], [-LX, LY, Z1]],
  FL: [[B, 0, 0], [.012, .014, ZS]], FR: [[-B, 0, 0], [-.012, .014, ZS]],
  K0: [[0, 0, -1.45], [0, -.24, -1.45]], K1: [[0, 0, Z1], [0, -.02, Z1]]
};
const FLAECHEN = [["N", "SL", "M"], ["M", "SL", "TL"], ["M", "TL", "TC"], ["N", "M", "SR"], ["M", "TR", "SR"], ["M", "TC", "TR"], ["N", "FL", "SL"], ["N", "SR", "FR"], ["N", "K1", "K0"]];
const KANTEN = [["N", "SL"], ["SL", "TL"], ["TL", "TC"], ["TC", "TR"], ["TR", "SR"], ["SR", "N"], ["N", "FL"], ["FL", "SL"], ["N", "FR"], ["FR", "SR"], ["N", "K0"], ["K0", "K1"]];

export function flugBauen(K) {            // K: { scene: () => Szene, camera, paperMaterial, wake }
  let A = null, E = [], G = null, geo, lin, txt, sch, key = "";
  const e1 = V(), rt = V(), Sm = V(), _a = V(), _b = V(), _c = V(), _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _hc = V(), _ht = V(), _h = V(), _r = V(), _n = V(), _f = V(), Tm = V();
  const P = {};                           // aktuelle Eckpunkte
  for (const k in ECK) P[k] = V();

  // ---------- Anker und Einstellungen ----------
  const marke = m => m === "blatt" ? A.vX - FLUG.blattVor : m === "ausgang" ? A.vX : m === "start" ? A.vT0 : m === "wand" ? A.vW : A.vT0 + m * (A.vT1 - A.vT0);
  function anker(a) {
    A = a; E = [];
    if (!A) return;
    e1.copy(A.d0); rt.crossVectors(A.d0, UP).normalize();                      // rechts der Laufrichtung am Ausgang: von dort schaut die Kamera auf das Blatt (die Antwort steht dann richtig herum)
    Sm.copy(A.P0).addScaledVector(e1, -.81 * FLUG.gr);                        // Mitte des Blattes
    Tm.copy(A.P0).addScaledVector(e1, (FLUG.text.von + FLUG.text.bis) / 2 * FLUG.gr);      // Mitte der Antwort
    E = EINSTELLUNGEN.map(e => ({ ...e, v0: marke(e.von), v1: marke(e.bis) })).map(e => ({ ...e, r: e.dauer / Math.max(1, e.v1 - e.v0) }));
  }
  const shotAt = v => { if (!E.length || v < E[0].v0 || v > E[E.length - 1].v1) return -1; let k = 0; while (k < E.length - 1 && v >= E[k].v1) k++; return k; };
  const im = v => shotAt(v) >= 0;
  // Sekunden je vh: je Einstellung dauer / Länge; an Übergängen ohne Schnitt gleitet das Tempo (gleiche Gesamtdauer)
  function zeit(v) {
    const k = shotAt(v); if (k < 0) return 0;
    const e = E[k];
    if (e.anlauf) { const u = (v - e.v0) / Math.max(1e-9, e.v1 - e.v0); return e.r * (1 + e.anlauf * (1 - u) * (1 - u)) / (1 + e.anlauf / 3); }
    const nb = (j, kante) => { const o = E[j]; if (!o) return e.r; const w = .3 * Math.min(e.v1 - e.v0, o.v1 - o.v0), d = Math.abs(v - kante); return d >= w ? e.r : e.r + (o.r - e.r) * (.5 - .5 * smoother(d / w) ); };
    if (!e.schnitt && k > 0 && v - e.v0 < .3 * (e.v1 - e.v0)) return nb(k - 1, e.v0);
    if (E[k + 1] && !E[k + 1].schnitt && e.v1 - v < .3 * (e.v1 - e.v0)) return nb(k + 1, e.v1);
    return e.r;
  }
  // Weitsicht 0 … 1 (Dunst der Welt, kern.js weltWeite): beim Abflug klart die Stadt auf, bei der Landung zieht sie wieder zu; außerhalb des Films -1
  function weite(v) {
    const k = shotAt(v); if (k < 0) return -1;
    const e = E[k], u = (v - e.v0) / Math.max(1e-9, e.v1 - e.v0);
    return e.name === "blatt" || e.name === "falten" ? 0 : e.name === "abflug" ? smoother(u * 1.2) : e.name === "landung" ? 1 - smoother(u * 1.3) : 1;
  }

  // ---------- Bahn ----------
  const sVon = v => (v - A.vT0) / Math.max(1e-9, A.vT1 - A.vT0) * A.R.len;       // Bogenlänge des Fliegers (vor dem Start negativ, nach der Landung über die Bahn hinaus)
  const ext = (s, out) => s <= 0 ? out.copy(A.P0).addScaledVector(A.d0, s) : s >= A.R.len ? out.copy(A.P1).addScaledVector(A.d1, s - A.R.len) : A.R.at(s, out);
  const yaw = t => Math.atan2(t.x, -t.z);

  // ---------- Kamera je Einstellung (u: Anteil der Einstellung, v: Scrollweg) ----------
  // Blatt: m 0 = über dem Blatt … 1 = von der Seite, k: Abstandsfaktor
  function kamBlatt(m, k, c, t) {
    const q = FLUG.kamera.blatt, seit = q.oben[0] + (q.seite[0] - q.oben[0]) * m, hoch = q.oben[1] + (q.seite[1] - q.oben[1]) * m;
    t.copy(Tm).lerp(Sm, m); t.y += .05;
    c.copy(t).addScaledVector(e1, -q.zurueck * k).addScaledVector(rt, seit * k).addScaledVector(UP, hoch * k);
  }
  // Nase des Fliegers (n) und Blickführung (f: in der Luft die Nase, nach der Landung der Punkt) bei Scrollweg v
  function nase(v, n, f) {
    if (v <= A.vT1) { ext(sVon(v), n); f.copy(n); return; }
    if (!A.punkt(v, f)) ext(sVon(v), f);
    n.copy(A.P1).addScaledVector(A.d1, FLUG.rutsch * Math.tanh(Math.max(0, _a.subVectors(f, A.P1).dot(A.d1)) / FLUG.rutsch));
  }
  function kamMit(n, f, c, t) {
    const q = FLUG.kamera.mitflug;
    _h.copy(A.P1).addScaledVector(A.d1, q.flucht).sub(n); _h.y = 0; _h.normalize(); _r.crossVectors(_h, UP);
    c.copy(n).addScaledVector(_h, -q.hinter).addScaledVector(_r, q.seit); c.y += q.hoch;
    t.copy(f).addScaledVector(_h, q.voraus).addScaledVector(_r, q.seit * .6); t.y -= q.tief;
  }
  const KAM = {
    blatt(u, v, c, t) { const n = FLUG.kamera.blatt.nah; kamBlatt(0, n[0] + (n[1] - n[0]) * smoother(u), c, t); },
    falten(u, v, c, t) { const n = FLUG.kamera.blatt.nah, w = smoother(u); kamBlatt(w, n[1] + (1 - n[1]) * w, c, t); },
    abflug(u, v, c, t) { const q = FLUG.kamera.abflug; c.copy(A.P0).addScaledVector(e1, q.vor).addScaledVector(rt, q.seit).addScaledVector(UP, q.hoch); ext(sVon(v) - 1.2, t); },
    totale(u, v, c, t) {
      const q = FLUG.kamera.totale, m = q.mitte, o = q.von;
      t.copy(A.P0).addScaledVector(e1, m[0]).addScaledVector(rt, -m[1]); t.y += m[2];
      c.copy(t).addScaledVector(e1, o[0] + q.drift * u).addScaledVector(rt, -o[1]); c.y += o[2];
      ext(sVon(v), _a); t.lerp(_a, .2);
    },
    mitflug(u, v, c, t) { nase(v, _n, _f); kamMit(_n, _f, c, t); },
    landung(u, v, c, t) {
      nase(v, _n, _f); kamMit(_n, _f, c, t);
      if (A.halt(_hc, _ht)) { const ab = FLUG.kamera.landung.ab, w = smoother((u - ab) / (1 - ab)); c.lerp(_hc, w); t.lerp(_ht, w); }
    }
  };
  // Kamera des Films bei Scrollweg v: schreibt Ort und Blickpunkt, liefert die Nummer der Einstellung (-1 außerhalb)
  function filmAt(v, c, t) {
    const k = shotAt(v); if (k < 0) return -1;
    const e = E[k]; KAM[e.name](clamp((v - e.v0) / Math.max(1e-9, e.v1 - e.v0), 0, 1), v, c, t);
    return k;
  }

  // ---------- Flieger ----------
  function bauen() {
    G = new THREE.Group(); G.visible = false;
    geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(FLAECHEN.length * 9), 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(FLAECHEN.length * 9), 3));
    const mat = K.paperMaterial(FLUG.papier); mat.side = THREE.DoubleSide; mat.uniforms.uFar = { value: new THREE.Vector2(400, 1600) };      // eigener Dunst: der Flieger bleibt auch in der Totale klar
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; G.add(m);
    lin = new THREE.BufferGeometry(); lin.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(KANTEN.length * 6), 3));
    const ka = new THREE.LineSegments(lin, new THREE.LineBasicMaterial({ color: FLUG.tinte, transparent: true, opacity: .7, depthWrite: false })); ka.frustumCulled = false; G.add(ka);
    // Antwort als Druck auf dem Blatt: Leserichtung = Laufrichtung des Punktes, die rote Linie läuft als Unterstreichung darunter
    const cv = document.createElement("canvas"); cv.width = 1536; cv.height = 160;
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8;
    const male = () => { const x = cv.getContext("2d"); x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = FLUG.tinte; x.textBaseline = "alphabetic"; let px = 92; x.font = `500 ${px}px "Inter Plakat", Inter, system-ui, sans-serif`; const w = x.measureText(POSTEINGANG.nachrichten[0].antwort).width; if (w > cv.width - 8) { px = Math.floor(px * (cv.width - 8) / w); x.font = `500 ${px}px "Inter Plakat", Inter, system-ui, sans-serif`; } x.fillText(POSTEINGANG.nachrichten[0].antwort, 2, cv.height * .72); tex.needsUpdate = true; if (K.wake) K.wake(); };
    male(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(male);
    const T = FLUG.text, h = (T.bis - T.von) * cv.height / cv.width, x0 = T.ab - h * .28, tg = new THREE.BufferGeometry();
    tg.setAttribute("position", new THREE.Float32BufferAttribute([x0, .004, T.von, x0, .004, T.bis, x0 + h, .004, T.von, x0 + h, .004, T.bis], 3));
    tg.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); tg.setIndex([0, 1, 2, 2, 1, 3]);
    txt = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); txt.frustumCulled = false; txt.renderOrder = 3; G.add(txt);
    // Schatten: Rand um das liegende Blatt, knapp darunter
    const sg = new THREE.BufferGeometry(), sr = .022;
    sg.setAttribute("position", new THREE.Float32BufferAttribute([-B - sr, -.006, Z1 - sr, B + sr, -.006, Z1 - sr, -B - sr, -.006, sr, B + sr, -.006, sr], 3)); sg.setIndex([0, 2, 1, 1, 2, 3]);
    sch = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: FLUG.schatten, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); sch.frustumCulled = false; sch.renderOrder = 1; G.add(sch);
    K.scene().add(G);
  }
  // Form bei Faltstand a (Ecken) und b (Rumpf)
  function form(a, b) {
    const k = a.toFixed(3) + ":" + b.toFixed(3); if (k === key) return; key = k;
    for (const n in ECK) { const f = ECK[n][0], z = ECK[n][1]; P[n].set(f[0] + (z[0] - f[0]) * b, f[1] + (z[1] - f[1]) * b, f[2] + (z[2] - f[2]) * b); }
    // vordere Ecken: Drehung um die Kante Nase–Schulter (180° legt die Ecke auf die Mittellinie)
    const th = Math.PI * a, co = Math.cos(th), si = Math.sin(th), h = B / 2;
    for (const [n, sx] of [["FL", 1], ["FR", -1]]) { _a.set(sx * (B * co + h * (1 - co)), B * Math.SQRT1_2 * si + .014 * a, -h * (1 - co)); const z = ECK[n][1]; P[n].copy(_a).lerp(_b.set(z[0], z[1], z[2]), b); }
    const p = geo.attributes.position.array, q = lin.attributes.position.array; let i = 0;
    for (const f of FLAECHEN) for (const n of f) { p[i++] = P[n].x; p[i++] = P[n].y; p[i++] = P[n].z; }
    i = 0; for (const e of KANTEN) for (const n of e) { q[i++] = P[n].x; q[i++] = P[n].y; q[i++] = P[n].z; }
    geo.attributes.position.needsUpdate = true; lin.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    txt.material.opacity = 1 - smoother(b * 2.5); txt.visible = b < .4;
    sch.material.opacity = .55 * (1 - smoother(a * 1.6)); sch.visible = a < .62;
  }
  // Lage: Nase an pos, Flugrichtung dir, Querneigung roll
  function lage(pos, dir, roll, gr) {
    _z.copy(dir).normalize(); _x.crossVectors(UP, _z); if (_x.lengthSq() < 1e-8) _x.set(1, 0, 0); _x.normalize(); _y.crossVectors(_z, _x);
    _m.makeBasis(_x, _y, _z); G.quaternion.setFromRotationMatrix(_m); if (roll) G.quaternion.multiply(_q.setFromAxisAngle(_b.set(0, 0, 1), roll));
    G.position.copy(pos); G.scale.setScalar(gr);
  }
  const boden = (d, w, out) => out.copy(d).multiplyScalar(Math.cos(w)).addScaledVector(UP, -Math.sin(w));        // Laufrichtung, um w nach unten geneigt (Flieger liegt auf Nase und Kiel)
  // Flieger je Bild. v: Scrollweg, dot: Ort des Punktes (Welt) oder null, nah: die Szenen des Films sind im Bild (sonst unsichtbar)
  function bild(v, dot, nah) {
    const vB = A ? A.vX - FLUG.blattVor : 0, u0 = A ? (v - vB) / FLUG.blattVor : 0;
    if (!A || !nah || u0 <= FLUG.segeln[0]) { if (G) G.visible = false; return; }
    if (!G) bauen();
    G.visible = true;
    let gr = FLUG.gr;
    if (v < A.vX) {                                                           // Blatt segelt herab und liegt
      const e = 1 - smoother((u0 - FLUG.segeln[0]) / (FLUG.segeln[1] - FLUG.segeln[0])), w = e * Math.sin(e * 7) * .5;
      const sv = FLUG.segelVon;
      form(0, 0); _a.copy(A.P0).addScaledVector(e1, sv[0] * e).addScaledVector(rt, sv[1] * e); _a.y += sv[2] * e - .008;
      boden(_c.copy(e1).addScaledVector(rt, .45 * e), -.3 * e, _b); lage(_a, _b, w, gr); sch.material.opacity = .55 * smoother(1 - e * 5);
    } else if (v < A.vT0) {                                                   // Falten
      const f = (v - A.vX) / Math.max(1e-9, A.vT0 - A.vX), a = smoother(f / FLUG.falten.ecken), b = smoother((f - FLUG.falten.rumpf) / (1 - FLUG.falten.rumpf));
      form(a, b); _a.copy(A.P0); _a.y -= .008 * (1 - b); lage(_a, boden(e1, FLUG.nase * b, _b), 0, gr);
    } else if (v <= A.vT1) {                                                  // Flug
      const s = sVon(v), L = A.R.len, g = smoother(s / 3) * smoother((L - s) / 3);
      form(1, 1); A.R.at(s, _a);
      ext(s + 1, _b).sub(ext(s - 1, _c)).normalize();
      const dy = wrapPi(yaw(ext(s + 2.5, _x).sub(ext(s + .5, _y))) - yaw(ext(s - .5, _y).sub(ext(s - 2.5, _z)))) / 3;
      boden(s < L / 2 ? A.d0 : A.d1, FLUG.nase, _c).lerp(_b, g);
      gr *= clamp(K.camera.position.distanceTo(_a) / FLUG.fern.ab, 1, FLUG.fern.max);
      lage(_a, _c, clamp(dy * FLUG.neigung, -FLUG.neigungMax, FLUG.neigungMax) * g, gr);
    } else {                                                                  // gelandet: rutscht aus, bleibt liegen; der Punkt läuft weiter
      const sD = dot ? Math.max(0, _a.subVectors(dot, A.P1).dot(A.d1)) : 1e3;
      form(1, 1); _a.copy(A.P1).addScaledVector(A.d1, FLUG.rutsch * Math.tanh(sD / FLUG.rutsch)); lage(_a, boden(A.d1, FLUG.nase, _b), 0, gr);
    }
  }
  return { anker, im, zeit, weite, filmAt, bild, schnitt: k => !!(E[k] && E[k].schnitt), einstellungen: () => E.map(e => ({ name: e.name, v0: e.v0, v1: e.v1, dauer: e.dauer })) };
}
