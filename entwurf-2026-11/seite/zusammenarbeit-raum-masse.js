// Stellgrößen und Maße der Raumfassung der Szene „zusammenarbeit“ (Szene 8), zweite Runde (12.11.2026; Auftrag _pruefung/plan-2026-11-12/AUFTRAG-BESTAND-RAUM.md).
// Szene: zusammenarbeit-raum.js, Rezept: werkzeug/haltepunkte/zusammenarbeit-raum.mjs. Reine Daten und Rechnung (kein DOM, kein three.js, keine Schrift, kein await): Szene, Rezept (Kamera) und
// stationen.js (Insel, über raum-schalter.js) rechnen dieselben Zahlen.
//
// Grundlage ist die alte Szene zusammenarbeit.js: Band, Tor, Karte, Teamtisch, Monitore und der Weg des Punktes behalten ihre Maße aus zusammenarbeit-mass.js (MASS, unverändert). Hier steht nur,
// was die freie Schrift braucht: die Stellung der Haltekamera je Halt (KAM), die Lage der Schrift in Bildpunkten des Bezugsfensters (BAND, SPALTE), die Zeitfenster (BAU, ZEIT) und die Insel.
//
// So ändern: eine Zahl in KAM, BAND oder SPALTE ändern, dann im Seitenordner
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["zusammenarbeit"]}' werkzeug/haltepunkte-bauen.mjs zusammenarbeit --rezept werkzeug/haltepunkte/zusammenarbeit-raum.mjs --aus haltepunkte/zusammenarbeit-raum.js --ohne-register
// und die Seite neu laden. Koordinaten: x rechts, y oben, z zur Kamera (vorn = +z).
//
// Halt band (Prüfstrecke): das Tor steht rechts im Bild, links davon über dem Band die Schriftspalte auf einer gedachten Tafel senkrecht zur Blickachse (hinter dem Band): oben der Satz der Karte
// (300), darunter der Satz des Balkens mit der Auszeichnung der ersten Runde: Anfang klein und fett (700) in zwei Zeilen, „selbst“ und „geprüft“ sehr groß und sehr fett (900) als stehende Lettern,
// „habe.“ hauchdünn (200) auf der Grundlinie von „geprüft“. Breitbild: die Grundlinie von „geprüft“ liegt auf der Höhe der Unterkante des Torbalkens (ein Raster mit dem Modell), die Karte fährt
// unter der Spalte ins Tor. Hochkant: dieselbe Spalte über dem Tor.
// Halte agentur, unternehmen, team: die Tafel ist entfallen, die drei Spalten stehen an ihrer Stelle frei im Raum (Tafel senkrecht zur Blickachse durch die Linie des Punktes): der Name sehr fett
// über der roten Linie, der Satz (300) darunter, darunter der Arbeitsplatz der Spalte.
import { MASS } from "./zusammenarbeit-mass.js";
import { SAETZE, TEXTE } from "./inhalt/zusammenarbeit.js";

const RAD = Math.PI / 180, PAD = 1.2;                                 // PAD: Rand der Parzelle um den Inhalt (kern.js placeScene)
export const FOV = { d: 32, n: 44 };                                  // kern.js fovOf
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };   // Bezugsfenster je Format (Bildpunkte der Lage)
export const NAMEN = ["agentur", "unternehmen", "team"];
export const ORD = ["eingang", "band", ...NAMEN, "ausgang"];
// Bauzustand b je Halt (Ruhe). Alt: eingang .5 (der Punkt kam an eine fertige Insel). Neu: eingang 0, die Anfahrt zum Halt band baut bis B_FAHRT (Rezept: aufbau), das Ereignis des Halts band läuft
// wie bisher von .5 bis .6, die Ereignisse der Spalten von .6 bis .65, .7, .75.
export const BAU = { eingang: 0, band: .6, agentur: .65, unternehmen: .7, team: .75, ausgang: .75 };
export const B_FAHRT = .5;
export const EREIGNIS_SEK = { band: 3, agentur: 1, unternehmen: 1, team: 1 };            // wie das alte Rezept
export const FAHRT_SEK = { d: [4.2, 2, 1.8, 1.8, 2], n: [3.2, 2, 1.8, 1.8, 2] };          // Anfahrt länger als bisher (rund 40 Einheiten Weg vom Eingang der großen Insel), sonst wie bisher
export const T_HALT = { eingang: 0, band: 140, agentur: 240, unternehmen: 330, team: 420, ausgang: 500 };   // Szenenweg (vh); Abstände der Spalten wie bisher (100, 90, 90), Szenenlänge 560
export const LEN = { d: 560, n: 560 };
// Zeitfenster der Schrift in b. Anfahrt: „selbst“ und „geprüft“ stehen auf, die drei Namen blenden ein. Ereignis band (e = Anteil des Ereignisses, b = .5 + .1 · e): der Satz der Karte kommt mit
// der Karte, der Anfang des zweiten Satzes während ihrer Fahrt, „habe.“ mit dem roten Haken (der Satz ist fertig, wenn der Haken sitzt).
export const ZEIT = {
  held: { t0: [.34, .38], d: .09 },
  name: { on: [.3, .33, .36], fade: .05 },
  band: { satz1: [.04, .14], intro: [.3, .16], habe: [.84, .12] }     // [Anfang, Dauer] als Anteil des Ereignisses
};
export const bVonE = e => B_FAHRT + (BAU.band - B_FAHRT) * e;

// ---------- Schrift ----------
// Inter (variabel) als „Inter Plakat“. em: Breite der Zeile in Schrifthöhen (Inter 900 bzw. 200, gemessen in der ersten Runde; die Szene prüft sie gegen die geladene Schrift).
export const HELD = { wt: 900, lh: .84, cap: .727, unter: .2, em: { selbst: 3.05, "geprüft": 3.68 }, hi: 3 };
export const HABE = { wt: 200, anteil: .184, minPx: 16, em: 2.32, spalt: .12 };           // Größe als Anteil der Heldenzeile (erste Runde 2,3 zu 12,5), mindestens minPx; spalt: Abstand hinter „geprüft“ in dessen Schrifthöhen
export const KLEIN = { wt: 700, lh: 1.5 };
export const SATZ = { wt: 300, lh: 1.55 };
export const NAME = { wt: 900, em: { Agentur: 4.05, Unternehmen: 6.75, Team: 2.65 } };
// Der zweite Satz in gesetzten Teilen: zusammen müssen sie wörtlich SAETZE.balken ergeben (die Szene prüft es)
export const SATZ2 = { intro: ["Was die KI vorschlägt, entscheide ich,", "und raus geht nur, was ich"], held: ["selbst", "geprüft"], habe: "habe." };
export const SATZ1 = SAETZE.karte;
export const SPALTEN = TEXTE.tafel.map((sp, i) => ({ id: NAMEN[i], name: sp.kopf, satz: SAETZE.tafel[i] }));

// ---------- Modelle: was sich gegenüber zusammenarbeit-mass.js ändert ----------
export const BALKEN = .16;                                            // Höhe des Torbalkens (alt: A.LI, so hoch wie der Satz darauf; jetzt ein schmaler Sturz)

// ---------- Kamera je Halt: Blickpunkt ziel, Abstand L, Höhe el (Grad), frontal (az 0) ----------
// band, Breitbild: Abstand und Höhe der alten Szene (L 9,209, el 14), der Blickpunkt 1,93 nach links und 0,35 nach oben gerückt: das Tor steht rechts, links davon die Schriftspalte, das Band tiefer
//   im Bild (alt: ziel 0 / 1,061 / −1,107, das Tor mittig auf halber Bildbreite).
// tafel, Breitbild: Stellung der alten Szene am Halt unternehmen (ziel 11,33 / 3,131 / −2,43, L 13,567, el 16); statt des Schwenks um −4°/0°/4° rückt die Kamera um dx zur Spalte des Halts
//   (die freie Schrift steht senkrecht zur Blickachse, das verlangt az 0). Alle drei Spalten bleiben an jedem der drei Halte ganz im Bild, wie bisher die ganze Tafel.
// Hochkant: Stellungen der alten Szene; band 0,75 höher geblickt (das Tor steht tiefer, darüber die Spalte); tafel je Halt mittig vor der Spalte.
export const KAM = {
  d: { band: { ziel: [-1.93, 1.403, -1.192], L: 9.209, el: 14 }, tafel: { ziel: [11.33, 3.031, -2.43], L: 13.567, el: 16, dx: [-.45, 0, .45] } },
  n: { band: { ziel: [0, 1.94, -1.106], L: 12.168, el: 12 }, tafel: { ziel: [0, 3.403, -2.51], L: 10.104, el: 15, dx: null } }
};
// ---------- Arbeitsplätze und Spalten, Korrekturrunde 12.11.2026 (Breitbild; hochkant bleibt wie gebaut) ----------
// Das Bild der Halte agentur, unternehmen, team war kopflastig: Sätze oben bis Bildzeile 450, Monitore klein ab Zeile 605, dazwischen ein leeres Feld. Jetzt (Breitbild)
//   k       Monitore um diesen Faktor größer (alle Maße der alten Szene mal k),
//   z       Monitore weiter hinten auf dem Tisch (alt .2): geringere Fluchtung, Monitor und Satz rücken im Bild übereinander,
//   innen   die äußeren Plätze (Agentur, Team) um so viel zur Mitte gerückt (gleicht die Fluchtung aus: der Monitor steht unter seinem Satz),
//   heben   die Spalten (Namen, Linie, Sätze) um so viel höher; mit der Kamera, die um 0,1 tiefer blickt, steht die Gruppe aus Schrift und Monitor mittig in der Bildhöhe,
//   aussen  Abstand des Aufstiegs der roten Linie links von der ersten Spalte (alt .37: die Linie lief rund 25 px neben dem Satz hoch; jetzt steigt sie außerhalb des Bildes auf und läuft
//           waagerecht von links ein; 0 = wie bisher).
export const ARBEITSPLATZ = { d: { k: 1.4, z: 0, innen: .3, heben: .25, aussen: 3.0 }, n: { k: 1, z: .2, innen: 0, heben: 0, aussen: 0 } };
function kamera(f, k) {
  const e = k.el * RAD, Fe = FENSTER[f];
  return { ziel: k.ziel.slice(), L: k.L, el: k.el, pos: [k.ziel[0], k.ziel[1] + k.L * Math.sin(e), k.ziel[2] + k.L * Math.cos(e)], hx: k.L * Math.tan(FOV[f] / 2 * RAD) * Fe.w / Fe.h };
}
// Tafel: gedachte Ebene senkrecht zur Blickachse durch den Punkt anker. punkt(px, py): Ort im Raum zu einem Bildpunkt des Bezugsfensters; bild(P): Bildpunkt und Tiefe eines Orts;
// ppu: Bildpunkte je Einheit auf der Tafel; X, Y: Achsen der Tafel (rechts, oben)
function tafel(f, kam, anker) {
  const e = kam.el * RAD, se = Math.sin(e), ce = Math.cos(e), Fe = FENSTER[f], tv = Math.tan(FOV[f] / 2 * RAD), th = tv * Fe.w / Fe.h, c = kam.pos;
  const tiefeVon = Pt => -(Pt[1] - c[1]) * se - (Pt[2] - c[2]) * ce;
  const bild = Pt => { const d = tiefeVon(Pt), u = (Pt[1] - c[1]) * ce - (Pt[2] - c[2]) * se; return [Fe.w / 2 * (1 + (Pt[0] - c[0]) / (d * th)), Fe.h / 2 * (1 - u / (d * tv)), d]; };
  const tiefe = tiefeVon(anker);
  const punkt = (px, py) => { const a = (px / Fe.w * 2 - 1) * th * tiefe, b = (1 - py / Fe.h * 2) * tv * tiefe; return [c[0] + a, c[1] - tiefe * se + b * ce, c[2] - tiefe * ce - b * se]; };
  return { tiefe, ppu: Fe.h / (2 * tiefe * tv), punkt, bild, X: [1, 0, 0], Y: [0, ce, -se], el: kam.el };
}

// ---------- Halt band: Schriftspalte in Bildpunkten des Bezugsfensters ----------
// x linke Kante der Spalte; held, klein, satz: Schriftgrößen in Bildpunkten; breite: Breite der Spalte für den Satz der Karte; hinter: Abstand der Tafel hinter der Torebene (die Lettern stehen
// hinter dem Band, die Karte fährt davor); grund: „balken“ = Grundlinie von „geprüft“ auf der Höhe der Balkenunterkante, „ueber“ = die Unterlängen enden luft Bildpunkte über dem Tor;
// a1: Abstand zwischen Heldenzeile und Anfang des Satzes, a2: Abstand zwischen den beiden Sätzen.
export const BAND = {
  d: { x: 96, held: 100, klein: 16, satz: 18, breite: 540, hinter: .6, grund: "balken", luft: 0, a1: 28, a2: 42 },
  n: { x: 24, held: 62, klein: 15, satz: 15.5, breite: 342, hinter: .6, grund: "ueber", luft: 12, a1: 20, a2: 26 }
};
function band(f, A) {
  const P = BAND[f], kam = kamera(f, KAM[f].band), T = tafel(f, kam, [A.XG, A.HP, A.ZG - P.hinter]), te = Math.tan(kam.el * RAD), ce = Math.cos(kam.el * RAD);
  const yBalken = T.bild([A.XG, A.HP, A.ZG])[1], yTor = T.bild([A.XG, A.HP + BALKEN, A.ZG])[1];
  const yG = P.grund === "balken" ? yBalken : yTor - HELD.unter * P.held - P.luft, yS = yG - HELD.lh * P.held;        // Grundlinien „geprüft“ und „selbst“
  const yI2 = yS - HELD.cap * P.held - P.a1, yI1 = yI2 - KLEIN.lh * P.klein, yS1 = yI1 - .76 * P.klein - P.a2;        // Grundlinien: Anfang (zweite, erste Zeile), letzte Zeile des Satzes der Karte
  const e = P.held / T.ppu, habePx = Math.max(HABE.minPx, HABE.anteil * P.held);
  // stehende Lettern (K.word): Scharnier am Boden in der Tafel (zb), Grundlinie base über dem Scharnier entlang der geneigten Fläche
  const steh = (id, y, k) => { const B = T.punkt(P.x, y); return { id, zeilen: [SATZ2.held[k]], e, B, zb: B[2] + B[1] * te, base: B[1] / ce, W: HELD.em[SATZ2.held[k]] * e, px: P.held }; };
  const teile = {
    selbst: steh("selbst", yS, 0), geprueft: steh("geprueft", yG, 1),
    habe: { id: "habe", zeilen: [SATZ2.habe], e: habePx / T.ppu, px: habePx, B: T.punkt(P.x + (HELD.em["geprüft"] + HABE.spalt) * P.held, yG) },
    intro: { id: "intro", zeilen: SATZ2.intro, e: P.klein / T.ppu, px: P.klein, B: T.punkt(P.x, yI2) },
    satz1: { id: "satz1", text: SATZ1, e: P.satz / T.ppu, px: P.satz, maxEm: P.breite / P.satz, B: T.punkt(P.x, yS1), zeilen: Math.ceil(SATZ1.length * .5 / (P.breite / P.satz) * 1.06) }
  };
  const oben = yS1 - ((teile.satz1.zeilen - 1) * SATZ.lh + .76) * P.satz, rechts = P.x + Math.max(P.breite, (HELD.em["geprüft"] + HABE.spalt) * P.held + HABE.em * habePx);
  const po = T.punkt(P.x, oben), pr = T.punkt(rechts, yG), flach = teile.selbst.zb - teile.selbst.base - HELD.cap * e - .1;       // flach: so weit hinten liegen die Lettern vor dem Aufstehen
  return { kam, tafel: T, el: kam.el, ang: Math.PI / 2 - kam.el * RAD, teile, bild: { x0: P.x, y0: oben, x1: rechts, y1: yG + HELD.unter * P.held, yBalken, yTor },
    ext: { x0: po[0], x1: pr[0], y1: po[1], z0: Math.min(po[2], flach), z1: teile.geprueft.zb } };
}

// ---------- Halte agentur, unternehmen, team: drei Spalten an der Stelle der Tafel ----------
// Tafel senkrecht zur Blickachse durch die Linie des Punktes (y T.linieY, z T.ZBd: dort stand die Vorderseite der alten Tafel). Name: Grundlinie nameUeber über der Linie, Schrifthöhe nameE
// (höchstens so groß, dass „Unternehmen“ in die Spaltenbreite T.CW passt); Satz: erste Grundlinie satzUnter unter der Linie, Schrifthöhe T.E und Spaltenbreite T.CW wie die alte Karte.
export const SPALTE = { d: { nameE: .42, nameUeber: .2, satzUnter: .37 }, n: { nameE: .42, nameUeber: .2, satzUnter: .37 } };
function spalten(f, T) {
  const P = SPALTE[f], k = KAM[f].tafel, e = k.el * RAD, Y = [0, Math.cos(e), -Math.sin(e)], nameE = Math.min(P.nameE, T.CW / NAME.em.Unternehmen * .98);
  const auf = (x, d) => [x, T.linieY + Y[1] * d, T.ZBd + Y[2] * d];
  return SPALTEN.map((sp, i) => {
    const kam = kamera(f, { ziel: [f === "d" ? k.ziel[0] + k.dx[i] : T.colX[i], k.ziel[1], k.ziel[2]], L: k.L, el: k.el }), x = T.cardL[i];
    const zeilen = Math.ceil(sp.satz.length * .5 / (T.CW / T.E) * 1.1);
    return { ...sp, i, kam, tafel: tafel(f, kam, [x, T.linieY, T.ZBd]), el: k.el, x, nameE, nameB: auf(x, P.nameUeber), nameW: NAME.em[sp.name] * nameE,
      satzE: T.E, maxEm: T.CW / T.E, satzB1: auf(x, -P.satzUnter), zeilen, unten: auf(x, -P.satzUnter - (zeilen - 1) * SATZ.lh * T.E - .25 * T.E), oben: auf(x, P.nameUeber + .76 * nameE) };
  });
}

export function masse(f) {
  const G = MASS[f], A = G.band, AP = ARBEITSPLATZ[f];
  const T = { ...G.tafel, linieY: G.tafel.linieY + AP.heben, MW: G.tafel.MW * AP.k, MH: G.tafel.MH * AP.k, MZ: AP.z, k: AP.k, platz: G.tafel.colX.map((x, i) => x + [AP.innen, 0, -AP.innen][i]) };
  const W = { ...G.weg }, B = band(f, A), S = spalten(f, T);
  if (AP.aussen) W.xLinks = T.cardL[0] - AP.aussen;                       // Aufstieg der Linie weit links der ersten Spalte, außerhalb des Bildes der Spaltenhalte
  const halte = { band: B }; S.forEach(s => { halte[s.id] = s; });
  // Motive der Halte (für das Rezept): Prüfstrecke samt Schriftspalte; je Spalte die Schrift (hochkant) bzw. alle drei Spalten (Breitbild), wie das alte Rezept die Tafelfläche
  const obenS = Math.max(...S.map(s => s.oben[1])), untenS = Math.min(...S.map(s => s.unten[1]));
  const boxen = { band: [[B.ext.x0, 0, B.ext.z0], [A.XG + A.FO, Math.max(B.ext.y1, A.HP + BALKEN), A.ZC + A.FZ + .05]] };
  S.forEach((s, i) => { boxen[s.id] = f === "n" ? [[s.x - .2, untenS, T.ZBd - .3], [s.x + T.CW + .2, obenS, T.ZBd + .6]] : [[T.cardL[0] - .2, untenS, T.ZBd - .3], [T.cardL[2] + T.CW + .2, obenS, T.ZBd + .6]]; });
  // Bogen wie die alte Szene (ein Streifen unter Band und Tisch), links bis unter die Schriftspalte
  const sheet = { x0: Math.min(A.BX0 - 4, B.ext.x0 - 1.5), x1: T.OX + T.BWh + 4, z0: Math.min(T.ZBd - 4.4, B.ext.z0 - 1), z1: 4 };
  // Inhalt, wie ihn kern.js contentRect etwa misst (Teile in allen Bauzuständen und alle Drucke): Tischbeine und Zarge liegen aufgeklappt um die Tischhöhe neben und vor dem Tisch
  const inhalt = { x0: Math.min(A.BX0, B.ext.x0), x1: T.OX + T.TW + T.HT, z0: Math.min(B.ext.z0, T.ZB - T.HT, S[0].oben[2]), z1: T.ZF + T.HT };
  return { f, G, A, T, W, band: B, spalten: S, halte, boxen, sheet, inhalt, top: Math.max(B.ext.y1, obenS) };
}

// ---------- Tron-Weg des Punktes: Wegpunkte (tron.js rechnet die Linie; je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse) ----------
// Unverändert aus zusammenarbeit.js (WEG): Eingang vorn links, links vor dem Bandanfang auf die Mittellinie des Bandes, auf ihr nach rechts ins Tor (Halt „band“ links neben der Karte), weiter bis
// vor die erste Spalte, dort hinauf (bisher am linken Pfosten der Tafel, jetzt frei im Raum), unter den Namen von Spalte zu Spalte (Halt am linken Rand jeder Spalte), hinter der dritten hinunter,
// am Boden nach rechts (Marke „ausgang“) und zum Ausgang der Insel.
export function weg(f, out, inn, M = masse(f)) {
  const W = M.W, T = M.T, c0 = W.c0, P = [], w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  P.push(w(inn[0], c0, inn[1], { name: "eingang" }));
  // Einlauf: liegt die Tür links vom Bandanfang, läuft der Weg dort gerade auf die Linie des Bandes; sonst ein Versatz nach links (Radien nach der Länge des Versatzes)
  let xc = W.xBand0;
  if (inn[0] <= xc + .15) xc = inn[0];
  else { const zJ = Math.min(inn[1] - 1, W.zLinie + 1.4), rj = Math.min(.4, Math.max(.06, (inn[0] - xc) / 2.1)); P.push(w(inn[0], c0, zJ, { r: rj }), w(xc, c0, zJ, { r: rj })); }
  P.push(w(xc, c0, W.zLinie, { r: .4 }), w(W.bandHalt, c0, W.zLinie, { name: "band" }),
    w(W.xLinks, c0, W.zLinie, { r: .3 }), w(W.xLinks, c0, W.zTafel, { r: .15 }), w(W.xLinks, T.linieY, W.zTafel, { r: .2 }),
    w(W.marke[0], T.linieY, W.zTafel, { name: "agentur" }), w(W.marke[1], T.linieY, W.zTafel, { name: "unternehmen" }), w(W.marke[2], T.linieY, W.zTafel, { name: "team" }),
    w(W.xRechts, T.linieY, W.zTafel, { r: .2 }), w(W.xRechts, c0, W.zTafel, { r: .15 }));
  // Zur Tür: liegt sie weit genug rechts, läuft der Weg gerade bis unter sie und dann nach hinten; sonst erst bis xo, nach hinten bis zJ und dort zur Tür
  let xo = out[0];
  if (xo < W.xRechts + 3.7) xo = Math.max(out[0] + 1.05, W.xRechts + 4.0);
  P.push(w(W.xRechts + 3.2, c0, W.zTafel, { name: "ausgang" }), w(xo, c0, W.zTafel, { r: .5 }));
  if (xo !== out[0]) { const zJ = Math.max(Math.min(out[1] + 1.2, W.zTafel - 1.05), out[1] + .55); P.push(w(xo, c0, zJ, { r: .5 }), w(out[0], c0, zJ, { r: .5 })); }
  P.push(w(out[0], c0, out[1], { name: "ende" }));
  return P;
}

// ---------- Insel (stationen.js über raum-schalter.js) ----------
// Unverändert die Werte der ersten Runde (Schleife und Blatt in stationen.js sind damit gerechnet). Die Szene der zweiten Runde steht als Ganzes darin: kern.js legt die Mitte der Scheibe in die
// Mitte des Inhalts (+ ctr), Eingang und Ausgang ergeben sich daraus; der Tron-Weg nimmt beide entgegen (weg oben). Szenenlänge wie bisher 560 (stationen.js), darum hier kein len.
export const INSEL = { R: 32.5, d: { door: [-31.5, 24.61], ctr: [0, 7.86] }, n: { door: [-15.26, 13.67], ctr: [0, -14.17] } };
// Wo Eingang und Ausgang nach dieser Rechnung liegen (Schätzung des Inhalts, kern.js misst genau): für Rechenskripte und die Anzeige im Rezept
export function inselLage(f, M = masse(f)) {
  const c = M.inhalt, I = INSEL[f], R = INSEL.R, cx = (c.x0 + c.x1) / 2 + I.ctr[0], cz = (c.z0 + c.z1) / 2 + I.ctr[1];
  const far = Math.max(...[[c.x0 - PAD, c.z0 - PAD], [c.x0 - PAD, c.z1 + PAD], [c.x1 + PAD, c.z0 - PAD], [c.x1 + PAD, c.z1 + PAD]].map(([x, z]) => Math.hypot(x - cx, z - cz)));
  return { cx, cz, far, R, inn: [cx + I.door[0], cz + Math.sqrt(R * R - I.door[0] ** 2)], out: [cx + I.door[1], cz - Math.sqrt(R * R - I.door[1] ** 2)] };
}
