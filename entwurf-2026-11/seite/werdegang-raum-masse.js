// Maße der Raumfassung der Szene „werdegang“ (Szene 7; zweite Runde, 12.11.2026: die alte Szene werdegang.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Reines Rechnen (kein DOM, kein three.js, keine Schrift, kein await): raum-schalter.js lädt die Datei vor dem Bau (INSEL), das Szenenmodul werdegang-raum.js und das Rezept
// werkzeug/haltepunkte/werdegang-raum.mjs lesen dieselben Werte. Die Treppe selbst steht unverändert in werdegang-mass.js (MASS, zf, zb, SEITEN; alte Szene).
//
// Gedachte Tafel je Halt: eine Ebene senkrecht zur Blickachse der Haltekamera (frontal, az 0, Höhe el), durch die Vorderkante der Trittstufe des Halts (Anker A). Die Kamera steht im Abstand L
// so davor, dass in der Ebene PX Bildpunkte auf eine Einheit kommen (Bezugsfenster FENSTER), und so hoch, dass der Anker in der Bildzeile yKante liegt. In der Ebene gilt: x = Szenen-x,
// s = Einheiten über der Bildmitte (Bildzeile v = h/2 − s · PX). Alle Schriftflächen des Halts liegen in dieser Ebene; die Szene setzt sie mit gemessenen Breiten (hier nur die Stellgrößen).
//
// Breitbild, Halte stufe1 … stufe5 (SETZ.d): Trittkante in der Bildmitte (Zeile 450). Darüber die Tafel: links die Ordnungszahl hauchdünn (Versalhöhe 1,05 = 126 px), rechts daneben auf
// derselben Grundlinie der Stationsname sehr fett (Jahresangaben dünn), darunter der Satz des Halts (16 px) bis x 1,45; rechts davon steht das Zeichen auf der Trittstufe (x 1,8 … 3,2).
// Unter der Kante: Setzstufe k, darunter die Trittstufe k − 1 mit ihrem Zeichen (der Weg bis hierher), bei Stufe 1 die Lettern „Werdegang“.
// Breitbild, Halt oben (OBEN_SETZ.d): Kamera weiter weg (100,6 px je Einheit: der Lesetext misst sicher über 15 px), Kante der obersten Stufe in Zeile 735 (tiefer gerät das Zeichen der Stufe 5 unter den ruhigen Rand der Seite, der bei Zeile 702 beginnt; die Hinterkante der Trittstufe liegt bei Zeile 565, die Tafel endet darüber: unten 552; in der ersten Aufnahme lief die Kante durch die letzten Zeilen der mittleren Spalte, darum Tafel 15 Zeilen höher, Abstände und Zeilenfall enger), darüber die Tafel „Womit ich arbeite“ über die Breite ±5: Überschrift,
// darunter drei Spalten (Text, fünf Felder, Leitzeile mit Stack); das Zeichen der Stufe 5 steht rechts unter der dritten Spalte. Die alte Kamera senkrecht von oben (el 78) entfällt: die Schrift steht.
// Hochkant (nicht gestaltet, nur vollständig): dieselbe Tafel schmal; oben drei Halte (oben, felder, stack) wie die alte Szene, je eine Tafel über der Marke des Halts.
import { MASS, NS, zf, zb, SEITEN } from "./werdegang-mass.js";

// Insel der Raumfassung (stationen.js übernimmt R, door, ctr bei eingeschalteter Fassung; Werte der Karte adf713b, unverändert)
export const INSEL = { R: 18, d: { door: [-9.13, -7.96], ctr: [0, .73] }, n: { door: [-4.46, -4.76], ctr: [0, -5.04] } };
export const FOV = { d: 32, n: 44 }, FENSTER = { d: [1440, 900], n: [390, 844] };
export const PAD = 1.2, CAP = .73;                                      // Rand der Inhaltszelle (kern.js contentRect), Versalhöhe Inter je em
export const LEN = { d: 810, n: 940 };                                  // Szenenlänge wie die alte Szene (stationen.js)
export const HALTE = { d: ["eingang", "stufe1", "stufe2", "stufe3", "stufe4", "stufe5", "oben", "ausgang"], n: ["eingang", "stufe1", "stufe2", "stufe3", "stufe4", "stufe5", "oben", "felder", "stack", "ausgang"] };
export const T = { d: [0, 110, 210, 310, 410, 510, 625, 740], n: [0, 110, 210, 310, 410, 510, 625, 700, 775, 870] };      // Scrollweg der Halte wie werkzeug/haltepunkte/werdegang.mjs
// Bauzustand wie die alte Szene: Raster und Bastellinien bis .06, Lettern .05 bis .09, Stufe k im Fenster [B0 + (k − 1) · S, B0 + k · S]
export const B0 = .1, S = .17;
const bK = k => +(B0 + k * S).toFixed(2);
export const BAU = { eingang: .06, stufe1: bK(1), stufe2: bK(2), stufe3: bK(3), stufe4: bK(4), stufe5: bK(5), oben: bK(5), felder: bK(5), stack: bK(5), ausgang: bK(5) };
export const EREIGNIS_SEK = { stufe1: 1.5, stufe: 1.2, oben: { d: 2.5, n: 1.8 }, felder: 2.2, stack: 2.0 };              // wie das alte Rezept
export const EL = { d: 16, n: 16 }, PX = { d: 120, n: 112 };            // Höhe der Haltekamera (frontal), Bildpunkte je Einheit in der Tafelebene
// Kletterspur des Punktes und linke Schriftkante (alte Szene): c0 Mittellinie über der Fläche, xt Spur, XL Schriftkante
export const spur = f => { const N = f === "n", X0 = -MASS[f].W / 2; const c0 = N ? .04 : .035, xt = X0 + (N ? .13 : .18); return { c0, xt, XL: xt + (N ? .11 : .16) }; };

// Stellgrößen der Tafel an den Stufen (Einheiten der Tafelebene; oben und yKante in Bildzeilen des Bezugsfensters): zahlCap Versalhöhe der Ordnungszahl, nameX Abstand des Namens von der
// Schriftkante, nameR und satzR rechte Grenze (x), nameE größtes em des Namens, satzAb Abstand Grundlinie der Zahl bis Versalhöhe des Satzes (satzKante, nur Breitbild: der Satz beginnt frühestens satzKante Bildzeilen unter der Hinterkante der Trittstufe; sie liegt je Stufe in Zeile rund 235 bis 330 und lief bei Stufe 5 durch die zweite Satzzeile), unten tiefste Grundlinie des Satzes (s)
export const SETZ = {
  d: { yKante: 450, oben: 105, zahlCap: .98, nameX: 2.16, nameR: 3.6, nameE: .4, nameLh: 1.04, satzE: .135, satzLh: 1.5, satzAb: .33, satzKante: 14, satzR: 1.45, unten: .2 },
  n: { yKante: 480, oben: 90, zahlCap: .6, nameX: 1.08, nameR: 1.45, nameE: .23, nameLh: 1.06, satzE: .14, satzLh: 1.45, satzAb: .22, satzR: 1.42, unten: .36 }
};
// Stellgrößen der Tafeln auf der obersten Stufe: x0 … x1 Breite der Tafel, spalten, gut Spaltenabstand, kopfE Überschrift, e Lesetext, nameE Feldname, unten tiefste Bildzeile der Schrift
export const OBEN_SETZ = {
  d: { px: 100.6, yKante: 735, oben: 110, x0: -5, x1: 5, spalten: 3, gut: .4, kopfE: .7, kopfAb: .3, e: .15, lh: 1.4, nameE: .15, feldAb: .08, unten: 552 },
  n: { px: 112, yKante: 640, oben: 100, x0: null, x1: 1.42, spalten: 1, gut: 0, kopfE: .5, kopfAb: .3, e: .14, lh: 1.45, nameE: .145, feldAb: .16, unten: 610 }
};
export const ZP = .22;                                                  // hochkant: der Punkt steht ZP vor der Hinterkante der alten Seite (alte Szene)
export const OBEN_MARKE_D = 1.0;                                        // Breitbild: Marke „oben“ so weit hinter der Kante der obersten Stufe (alte Szene: 4,38; dort stand die erste Zeile der Seite); der Punkt bleibt unter der Tafel

const rad = g => g * Math.PI / 180, r4 = v => +v.toFixed(4);
// Tafelebene durch den Anker A, der in der Bildzeile yA liegt; welt(x, s) Punkt der Ebene, bild(P) Bildpunkt eines Raumpunkts (Lochkamera, zur Kontrolle)
export function ebene(f, A, yA, el = EL[f], px = PX[f]) {
  const [w, h] = FENSTER[f], L = h / 2 / (Math.tan(rad(FOV[f] / 2)) * px), c = Math.cos(rad(el)), sn = Math.sin(rad(el));
  const d = (yA - h / 2) / px, O = [A[0], A[1] + c * d, A[2] - sn * d], pos = [O[0], O[1] + sn * L, O[2] + c * L];
  const welt = (x, s) => [x, O[1] + c * s, O[2] - sn * s];
  const bild = P => { const q = [P[0] - pos[0], P[1] - pos[1], P[2] - pos[2]], t = -(q[1] * sn + q[2] * c), k = L / t * px; return [w / 2 + q[0] * k, h / 2 - (q[1] * c - q[2] * sn) * k]; };
  return { f, el, px, L, O: O.map(r4), Y: [0, c, -sn], kam: { pos: pos.map(r4), ziel: O.map(r4), L: r4(L), hx: w / 2 / px, el }, s: v => (h / 2 - v) / px, v: s => h / 2 - s * px, welt, bild };
}

export function masse(f) {
  const N = f === "n", m = MASS[f], { W, H, D, Z1, HZ } = m, X0 = -W / 2, X1 = W / 2, ZB = zb(f), sp = spur(f), Z = SETZ[f], OS = OBEN_SETZ[f];
  const halt = {};
  // Stufen: Anker an der Vorderkante der Trittstufe k
  for (let k = 1; k <= NS; k++) {
    const E = ebene(f, [0, k * H, zf(f, k)], Z.yKante), sTop = E.s(Z.oben), sZahl = sTop - Z.zahlCap;
    halt["stufe" + k] = {
      typ: "stufe", k, E, el: E.el, kam: E.kam, sTop, sZahl, zahlE: Z.zahlCap / CAP, xL: sp.XL, nameX: sp.XL + Z.nameX, nameR: Z.nameR, satzR: Z.satzR, sSatz: Z.satzKante ? Math.min(sZahl - Z.satzAb, E.s(E.bild([0, k * H, ZB])[1] + Z.satzKante)) : sZahl - Z.satzAb, sUnten: Z.unten,
      box: [[X0, (k - 1) * H, zf(f, k) - 1.1], [X1, k * H + sTop * Math.cos(rad(E.el)), zf(f, k)]]
    };
  }
  // Oberste Stufe: Breitbild eine Tafel über der Vorderkante, hochkant drei Tafeln über den Marken der alten Seiten
  const marke = {};
  for (const hn of N ? ["oben", "felder", "stack"] : ["oben"]) {
    marke[hn] = N ? SEITEN.n[hn][0] + ZP : zf(f, NS) - OBEN_MARKE_D;
    const E = ebene(f, [0, NS * H, N ? marke[hn] : zf(f, NS)], OS.yKante, EL[f], OS.px), sTop = E.s(OS.oben), x0 = OS.x0 === null ? sp.XL : OS.x0;
    halt[hn] = { typ: "oben", E, el: E.el, kam: E.kam, sTop, sUnten: E.s(OS.unten), x0, x1: OS.x1, spW: (OS.x1 - x0 - (OS.spalten - 1) * OS.gut) / OS.spalten, box: [[x0, NS * H, E.welt(0, sTop)[2]], [OS.x1, E.welt(0, sTop)[1], N ? marke[hn] : zf(f, NS)]] };
  }
  // Weg: vorn quer vor den Lettern (zA), hinten quer hinter der Seite (zE)
  const zA = HZ + (N ? .6 : .7), zE = ZB + .35;
  // Inhalt (Schätzung für inselLage; kern.js rechnet die Zelle aus den gebauten Teilen und Drucken): Treppe, Lettern, Tafeln
  let x0 = X0, x1 = X1, z0 = ZB, z1 = HZ;
  for (const hn of Object.keys(halt)) { const h = halt[hn], zT = h.E.welt(0, h.sTop)[2]; z0 = Math.min(z0, zT); if (h.typ === "oben") { x0 = Math.min(x0, h.x0); x1 = Math.max(x1, h.x1); } }
  return { f, N, treppe: { W, H, D, Z1, HZ, X0, X1, ZB }, spur: sp, halte: HALTE[f].slice(1, -1), halt, marke, zA, zE, inhalt: { x0, x1, z0, z1 }, top: Math.max(...Object.values(halt).map(h => h.E.welt(0, h.sTop)[1])) };
}

// Tron-Weg wie die alte Szene (Wegpunkte, je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse): Eingang vorn, am Boden quer zur Kletterspur, die Setzstufen hinauf,
// oben an der Spur entlang nach hinten (Halt oben; hochkant danach felder und stack), über die linke Kante die Seitenwand hinunter, am Boden zum Ausgang hinten links.
export const RADIEN = { RB: .5, RH: .15, RK: .05 };
export function wegPunkte(f, out, inn, M = masse(f)) {
  const N = M.N, { H, Z1, X0 } = M.treppe, { c0, xt } = M.spur, { RB, RH, RK } = RADIEN, RO = N ? .11 : .15;
  const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  const P = [w(inn[0], c0, inn[1], { name: "eingang" }), w(inn[0], c0, M.zA, { r: RB }), w(xt, c0, M.zA, { r: RB }), w(xt, c0, Z1 + c0, { r: RH })];
  for (let k = 1; k <= NS; k++) {
    P.push(w(xt, k * H + c0, zf(f, k) + c0, { r: RK, name: "stufe" + k }));
    if (k < NS) P.push(w(xt, k * H + c0, zf(f, k + 1) + c0, { r: RH }));
  }
  const yo = NS * H + c0;
  for (const hn of Object.keys(M.marke)) P.push(w(xt, yo, M.marke[hn], { name: hn }));
  P.push(w(xt, yo, M.zE, { r: RO }), w(X0 - c0, yo, M.zE, { r: RK }), w(X0 - c0, c0, M.zE, { r: RH }), w(out[0], c0, M.zE, { r: RB }), w(out[0], c0, out[1], { name: "ende" }));
  return P;
}
// Lage von Ein- und Ausgang gegen den Weg prüfen (sonst entstünde eine Diagonale oder eine Umkehr); hw halbe Breite der Lettern
export function wegFehler(f, out, inn, hw, M = masse(f)) {
  const { X0 } = M.treppe, { c0, xt } = M.spur, { RB, RH } = RADIEN, e = [], z2 = v => v.map(q => +q.toFixed(2));
  if (!((inn[0] > xt + 2 * RB && inn[0] > hw + .3) || inn[0] < xt - 2 * RB) || !(inn[1] > M.zA + RB)) e.push("Eingang (" + z2(inn) + ") liegt nicht rechts vor den Lettern bzw. links der Treppe (INSEL, door)");
  if (!(out[0] < X0 - c0 - RH - RB && out[1] < M.zE - RB)) e.push("Ausgang (" + z2(out) + ") liegt nicht links hinter der Treppe (INSEL, door)");
  return e;
}
// Insellage wie kern.js placeScene: Zelle = Inhalt ± PAD, Mitte + ctr; Eingang vorn (+z), Ausgang hinten auf dem Rand R
export function inselLage(f, M = masse(f)) {
  const I = INSEL[f], R = INSEL.R, c = M.inhalt, a = [c.x0 - PAD, c.x1 + PAD, c.z0 - PAD, c.z1 + PAD];
  const cx = (a[0] + a[1]) / 2 + I.ctr[0], cz = (a[2] + a[3]) / 2 + I.ctr[1];
  const far = Math.max(...[[a[0], a[2]], [a[0], a[3]], [a[1], a[2]], [a[1], a[3]]].map(([x, z]) => Math.hypot(x - cx, z - cz)));
  return { R, cx, cz, far, inn: [cx + I.door[0], cz + Math.sqrt(R * R - I.door[0] ** 2)], out: [cx + I.door[1], cz - Math.sqrt(R * R - I.door[1] ** 2)] };
}
