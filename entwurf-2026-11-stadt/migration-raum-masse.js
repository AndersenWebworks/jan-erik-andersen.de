// Stellgrößen und Maße der Raumfassung der Szene migration (zweite Runde, 12.11.2026: die alte Szene migration.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene: migration-raum.js, Rezept: werkzeug/haltepunkte/migration-raum.mjs. Reine Daten und Rechnung ohne three.js, ohne DOM, ohne Schrift: Szene, Rezept (Kamera) und stationen.js (Insel)
// rechnen dieselben Zahlen.
//
// So ändern: eine Zahl hier ändern, dann im Seitenordner
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["migration"]}' werkzeug/haltepunkte-bauen.mjs migration --rezept werkzeug/haltepunkte/migration-raum.mjs --aus haltepunkte/migration-raum.js --ohne-register
// Koordinaten wie migration.js: x rechts, z zur Kamera (vorn = +z), y oben.
//
// Aufbau der Datei:
//   lage(f)            Lage und Maße beider Geräte je Format, unverändert aus migration.js (Röhrenmonitor, Flachbildschirm, Lauflinie zL, Stecker)
//   BAU, ZEIT, …       Bauzustände der Halte (BZ der alten Szene; eingang und ausgang neu als Durchflug) und die Zeitfenster der Schrift in b
//   KAM, BLOCK         je Halt die Kamera (frontal, az 0) und ein gedachter Bogen senkrecht zur Blickachse durch eine Linie am Boden (az): darauf stehen Kopf (stehende Lettern) und Text
//                      in Bildpunkten des Bezugsfensters (FENSTER). Kopf und Text teilen so ein Raster im Bild mit dem Gerät; die Linie am Boden ist das Scharnier der Lettern.
//   halt(f, nm, G)     rechnet daraus Schriftgrößen und Orte im Raum; masse(f) alles zusammen samt Bogen, Inhalt (Insel) und Motivboxen
//   weg(f, out, inn)   Wegpunkte des Tron-Weges (tron.js rechnet die Linie): der Weg der alten Szene, vorn um das Plakat verlängert
//   INSEL              R, door, ctr unverändert die Werte der ersten Runde (stationen.js: SCHLEIFE und BLATT sind damit gerechnet); len neu (765 statt 580)
import { TEXTE } from "./inhalt/migration.js";
import { monitorMass } from "./monitor.js";
// Entwurfsflächen der beiden Bildschirme (CSS-px), Kopie aus migration-schirme.js (ALT, NEU; dort nicht einführbar: die Datei lädt bildschirm.js und damit das DOM): nur das Seitenverhältnis zählt
const ALT = { d: { W: 470, H: 325 }, n: { W: 250, H: 268 } }, NEU = { d: { W: 640, H: 400 }, n: { W: 240, H: 521 } };

const RAD = Math.PI / 180;
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
export const FOV = { d: 32, n: 44 };
// Bezugsfenster in CSS-px: Breitbild 1440 × 900 (das Prüfformat), hochkant ein Handy
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };
// Kopf: Zeilen in Inter Plakat, hauchdünn (100) gegen schwarz (900), lh Abstand der Grundlinien in Schrifthöhen; Text in Gewicht 300, Zeilenabstand 1,55
export const TITEL = { lh: 1.08, fett: 900, duenn: { d: 100, n: 200 }, satz: 300, satzLh: 1.55 };

// ---------- Lage der Geräte je Format (aus migration.js, unverändert) ----------
export function lage(f) {
  const N = f === "n";
  // Röhrenmonitor: Keilgehäuse (vorn hoch, hinten niedrig), Frontwand = Bildschirm mit Kinn; hochkant hochformatig
  const CW = N ? 3.2 : 3.5, ISX = N ? .3 : .36, TOPI = .22, CHIN = N ? .8 : .76, DW = CW - 2 * ISX, DH = DW * ALT[f].H / ALT[f].W, CHT = TOPI + DH + CHIN, HB = N ? 1.6 : 1.5, DEP = N ? 2.4 : 1.8;
  const CX = N ? 0 : -2.6, X0 = CX - CW / 2, X1 = CX + CW / 2, ZF = N ? -2.6 : 1.2;
  // Flachbildschirm: der gemeinsame Monitor (monitor.js, Maße der Eröffnung mit der Breite skaliert), Anzeige 16:10 (hochkant hochformatig wie das Bildschirmfoto), zurückgeneigt (LEAN)
  const XN = N ? 0 : 4.7, ZFB = N ? 3.2 : .25;
  const MM = N ? monitorMass({ breite: 2.3, hoehe: 2.3 * NEU.n.H / NEU.n.W, kinn: .45, hals: .8, halsBreite: .34, fuss: 1.5, rand: { x: .1, y: .08 }, rahmen: .05, neigung: .5 }) : monitorMass({ breite: 4.2, neigung: .35 });
  const { NH, NW, FW, DX, DY, CH, SW, SL, rand } = MM, BZB = MM.rahmen, LEAN = MM.neigung;
  // Weg des Punktes: Lauflinie zL knapp vor der Frontwand, Stecker an der linken unteren Ecke der Frontwand
  const c0 = .035, zL = ZF + c0, crtPlugX = X0 - .06, yIn = .3;
  const TOPL = Math.hypot(DEP, CHT - HB);
  // Umrisse: stehend und liegend (die Wände des Röhrenmonitors liegen vor dem Aufklappen nach außen geklappt, der Schirm nach vorn)
  const crt = { x0: X0, x1: X1, z0: ZF - DEP, z1: ZF, y1: CHT, liegt: { x0: X0 - CHT, x1: X1 + CHT, z0: ZF - DEP - Math.max(HB, TOPL), z1: ZF + CHT } };
  const flach = { x0: XN - SW / 2, x1: XN + SW / 2, z0: ZFB - SL * Math.sin(LEAN), z1: ZFB + NH, y1: NH + SL * Math.cos(LEAN), liegt: { x0: XN - SW / 2, x1: XN + SW / 2, z0: ZFB, z1: ZFB + NH + SL } };
  return { N, CW, ISX, TOPI, CHIN, DW, DH, CHT, HB, DEP, CX, X0, X1, ZF, XN, ZFB, NH, NW, FW, DX, DY, CH, BZB, SW, SL, LEAN, rand, c0, zL, crtPlugX, yIn, crt, flach };
}

// ---------- Bauzustand und Zeitfenster ----------
// Bauzustand je Halt in Ruhe wie BZ in migration.js: satz .12 (in der Fahrt gebaut), alt .30, mit .62, neu 1; neu: eingang 0 und ausgang 1 als Durchflug. Im Ereignis eines Halts läuft b
// gleichmäßig von seinem Wert zum nächsten (e2b).
export const BZ = { satz: .12, alt: .30, mit: .62, neu: 1 };
export const NAMEN = ["alt", "mit", "neu"];
export const HALTE = ["satz", ...NAMEN];
export const ORD = ["eingang", ...HALTE, "ausgang"];
export const BAU = { eingang: 0, satz: BZ.satz, alt: BZ.alt, mit: BZ.mit, neu: BZ.neu, ausgang: 1 };
export const e2b = (halt, prev, e) => BZ[prev] + (BZ[halt] - BZ[prev]) * e;
const bAlt = e => e2b("alt", "satz", e), b3 = e => e2b("mit", "alt", e), bNeu = e => e2b("neu", "mit", e);
// Schrift (Fenster in b). satz: die beiden Titelzeilen stehen gestaffelt in der Fahrt auf (bis fahrt), das Ereignis (1,6 s, b .08 … .12) blendet den Leistungssatz ein.
// alt, mit, neu: der Kopf (Wortpaar) stellt sich dort auf, wo in migration.js das Pult des Halts aufstand (alt bAlt(.3), mit b3(.25)); der Text erscheint, wo dort der Text erschien
// (auf + d · .9; neu: bNeu(.9), nach dem Flachlegen des Röhrenmonitors). Der Kopf des Halts neu steht früh (bNeu(.05)), damit der Halt von Anfang an Schrift zeigt.
// Jeder Druck blendet in der Fahrt zum nächsten Halt aus (migration-raum.js, erstes Drittel der Fahrt): kein Text steht in ein Nachbarbild.
export const ZEIT = {
  satz: { titel: { t0: .02, stufe: .02, d: .03 }, fahrt: .08, satz: { on: .085, fade: .02 } },
  alt: { kopf: { t0: bAlt(.3), d: (BZ.alt - BZ.satz) * .12 }, satz: { on: bAlt(.3) + (BZ.alt - BZ.satz) * .12 * .9, fade: .02 } },
  mit: { kopf: { t0: b3(.25), d: (BZ.mit - BZ.alt) * .08 }, satz: { on: b3(.25) + (BZ.mit - BZ.alt) * .08 * .9, fade: .02 } },
  neu: { kopf: { t0: bNeu(.05), d: (BZ.neu - BZ.mit) * .08 }, satz: { on: bNeu(.9), fade: .02 } }
};
// Ereignisse (s) wie die alte Szene (alt 6,5: Aufklappen, Umschlag, Blättern, Zoom, Kringel; mit 6: Hochklappen, Flug der Stücke; neu 6: Suche, Flachlegen); satz neu 1,6 s (Leistungssatz).
// Fahrten (s): Fahrt 1 vom Eingang der Insel am Plakat entlang ist rund 33 Einheiten lang (bisher stand der Punkt am ersten Halt im Eingang), danach wie bisher 2,4 / 2,2 / 2,0 plus Ausfahrt.
export const EREIGNIS_SEK = { satz: 1.6, alt: 6.5, mit: 6, neu: 6 };
export const FAHRT_SEK = { d: [4.2, 3.0, 2.4, 2.2, 3.2], n: [4.2, 3.0, 2.4, 2.2, 3.2] };
// Scrollweg (vh) der Halte: bisher satz 0, alt 150, mit 315, neu 485, Länge 580; neu der Halt satz bei 130 (Fahrt vom Eingang), die weiteren im alten Abstand (+ 20 für den längeren Satz-Halt), Ausgang 745
export const HALT_T = { eingang: 0, satz: 130, alt: 320, mit: 485, neu: 655, ausgang: 745 };
export const LEN = { d: 765, n: 765 };

// ---------- Texte ----------
// Kopf je Halt: satz die Überschrift (Breitbild eine Zeile dünn + „Migration“ schwarz; hochkant die zwei Zeilen aus inhalt/migration.js), alt/mit/neu ein Wortpaar aus den ersten Wörtern
// des eigenen Texts (dünn über schwarz bzw. schwarz über dünn); REST ist der Text ohne diese Wörter. Wortlaut: Kopf + Rest = Text (Prüfung in migration-raum.js).
export const KOPF = {
  satz: { d: [["Modernisierung und", 100], ["Migration", 900]], n: [[TEXTE.ueberschrift.n[0], 200], [TEXTE.ueberschrift.n[1], 900]] },
  alt: [["Der", 100], ["Katalog", 900]],
  mit: [["Abtippen", 900], ["kam nicht in Frage.", 100]],
  neu: [["Im neuen", 100], ["Onlinekatalog", 900]]
};
const kopfVon = (nm, f) => nm === "satz" ? KOPF.satz[f] : KOPF[nm];
export const REST = {};
for (const nm of NAMEN) { const lead = KOPF[nm].map(z => z[0]).join(" ") + " ", t = TEXTE[nm].text; REST[nm] = t.startsWith(lead) ? t.slice(lead.length) : t; }
export const TEXT = { satz: TEXTE.satz.text, alt: REST.alt, mit: REST.mit, neu: REST.neu };
// Zeilenbreiten in em (Inter, opsz 32, ohne Kerning; dünn bei Gewicht 100 bzw. 200, schwarz bei 900; aus der ersten Runde, hochkant geschätzt). Die Szene misst die echte Breite und passt die Schrifthöhe an.
const EM = { "Modernisierung und": 8.536, Migration: 4.661, Der: 1.509, Katalog: 3.741, Abtippen: 4.466, "kam nicht in Frage.": 8.078, "Im neuen": 3.918, Onlinekatalog: 6.765, Modernisierung: 6.65, "und Migration": 6.32 };
const emZeile = s => EM[s] !== undefined ? EM[s] : s.length * .5;
const EM_SATZ = .5;                // mittlere Zeichenbreite des Texts in em (Schätzung der Zeilenzahl; die Szene bricht mit der echten Schrift um)
// Zeilenzahl der Texte im Breitbild, wie die Szene sie in der geladenen Schrift umbricht (Ansehen 12.11.2026); fehlt ein Wert (hochkant), gilt die Schätzung. Weicht der Umbruch ab,
// rückt die Szene den Kopf um die Differenz (migration-raum.js, mehr).
const ZEILEN = { d: { satz: 4, alt: 6, mit: 6, neu: 5 }, n: {} };

// ---------- Kamera und Blöcke je Halt ----------
// KAM: zx Blickpunkt x; az Linie am Boden (Scharnier des Kopfs, Fuß des Bogens der Schrift); L Abstand, el Höhe (Grad); g Bildzeile (px) der Linie az. Der Blickpunkt liegt auf dem Bogen
// senkrecht zur Blickachse durch die Linie, so dass die Linie in der Bildzeile g steht.
// Breitbild: satz links neben den Geräten auf der Lauflinie (zL − .15), weit genug links, dass am Halt nichts von den liegenden Geräten im Bild ist (das Plakat steht an Stelle des alten
//   Pults; Höhe 30° wie migration.mjs, Abstand 15,5 statt 14,0). alt: Höhe 12° wie die alte Szene, Blickpunkt 1,7 nach links (x −4,3 statt −2,6) und Abstand 10 statt 8,71: die Spalte steht
//   links neben dem Röhrenmonitor, ihr Scharnier (z 1,9) vor dem Bereich, den die linke Wand beim Aufklappen überstreicht (z ≤ 1,2, x ≥ −7,25). mit: Höhe 18° wie die alte Szene, Blickpunkt
//   2,3 nach links (x −1,1 statt 1,2) und Abstand 20,4 statt 18,3: die Spalte steht links neben beiden Geräten. neu: Höhe 28° wie die alte Szene, Blickpunkt 2,2 nach rechts (x 6,9 statt 4,7)
//   und Abstand 15,5 statt 14,46: die Spalte steht rechts neben dem Flachbildschirm, Scharnier (z −.8) hinter der Ausfahrt des Punktes (z −.35).
// Hochkant (nur „lädt und zeigt alle Texte“): Stellungen der alten Szene, Kopf und Text oben im Bild über dem Gerät; das Plakat links der Gasse des Weges (x −2,4).
export const KAM = {
  d: { satz: { zx: -17, az: null, L: 15.5, el: 30, g: 655 }, alt: { zx: -4.3, az: 1.9, L: 10, el: 12, g: 620 }, mit: { zx: -0.7, az: 1.9, L: 20.4, el: 18, g: 610 }, neu: { zx: 6.9, az: -.8, L: 15.5, el: 28, g: 640 } },
  n: { satz: { zx: -6.5, az: 12.0, L: 9.46, el: 58, g: 700 }, alt: { zx: 0, az: -5.8, L: 10.82, el: 32, g: 680 }, mit: { zx: 0, az: -5.8, L: 21.56, el: 55, g: 640 }, neu: { zx: 0, az: 4.6, L: 11.57, el: 26, g: 780 } }
};
// BLOCK: Bildpunkte des Bezugsfensters. kopf { x linke Kante, breite (die breiteste Zeile füllt sie höchstens), px größte Schrifthöhe, ab Abstand der untersten Kopfzeile über dem Text },
// satz { x, breite, px Schriftgröße, ab Abstand der letzten Grundlinie über der Linie g }
export const BLOCK = {
  d: {
    satz: { kopf: { x: 225, breite: 990, px: 116, ab: 30 }, satz: { x: 225, breite: 600, px: 18, ab: 90 } },
    alt: { kopf: { x: 190, breite: 440, px: 72, ab: 22 }, satz: { x: 190, breite: 440, px: 17, ab: 112 } },
    mit: { kopf: { x: 80, breite: 330, px: 60, ab: 22 }, satz: { x: 80, breite: 330, px: 17, ab: 50 } },
    neu: { kopf: { x: 770, breite: 440, px: 72, ab: 22 }, satz: { x: 770, breite: 440, px: 17, ab: 51 } }
  },
  n: {
    satz: { kopf: { x: 24, breite: 342, px: 44, ab: 24 }, satz: { x: 24, breite: 342, px: 15.5, ab: 30 } },
    alt: { kopf: { x: 24, breite: 342, px: 40, ab: 16 }, satz: { x: 24, breite: 342, px: 15.5, ab: 300 } },
    mit: { kopf: { x: 24, breite: 342, px: 40, ab: 16 }, satz: { x: 24, breite: 342, px: 15.5, ab: 300 } },
    neu: { kopf: { x: 24, breite: 342, px: 40, ab: 16 }, satz: { x: 24, breite: 342, px: 15.5, ab: 320 } }
  }
};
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
function halt(f, nm, G) {
  const K0 = KAM[f][nm], az = K0.az == null ? G.zL - .15 : K0.az, Fe = FENSTER[f], tv = Math.tan(FOV[f] / 2 * RAD), e = K0.el * RAD, ce = Math.cos(e), se = Math.sin(e), te = Math.tan(e);
  const ppu = Fe.h / (2 * K0.L * tv), s0 = (K0.g - Fe.h / 2) / ppu;                    // Blickpunkt s0 über der Linie entlang der Tafel: die Linie steht in Bildzeile g
  const kam = kamera(f, { ziel: [K0.zx, s0 * ce, az - s0 * se], L: K0.L, el: K0.el }), T = tafel(f, kam, [K0.zx, 0, az]);
  const Bk = BLOCK[f][nm], lh = TITEL.satzLh, H = { name: nm, kam, tafel: T, el: K0.el, az, g: K0.g, ppu: T.ppu };
  // Text: letzte Grundlinie ab über der Linie, Zeilenzahl geschätzt
  const s = Bk.satz, text = TEXT[nm], maxEm = s.breite / s.px, zeilen = ZEILEN[f][nm] || Math.ceil(text.length * EM_SATZ / maxEm * 1.06), yS = K0.g - s.ab;
  H.satz = { text, e: s.px / T.ppu, px: s.px, maxEm, zeilen, B: T.punkt(s.x, yS), bild: [s.x, yS - ((zeilen - 1) * lh + .76) * s.px, s.x + s.breite, yS + .24 * s.px] };
  // Kopf: Zeilen untereinander (TITEL.lh), die unterste ab über der Oberkante des Texts; stehende Lettern mit Scharnier auf der Linie az (zb) und Grundlinie base darüber (entlang der Tafel)
  const k = Bk.kopf, zl = kopfVon(nm, f), n = zl.length, em = Math.max(...zl.map(z => emZeile(z[0]))), px = Math.min(k.px, k.breite / em), yK = H.satz.bild[1] - k.ab - .3 * px;
  H.kopf = { e: px / T.ppu, px, W: k.breite / T.ppu, em, zeilen: zl.map(([zeile, wt], i) => {
    const y = yK - (n - 1 - i) * TITEL.lh * px, B = T.punkt(k.x, y);
    return { zeile, wt, y, B, zb: B[2] + B[1] * te, base: B[1] / ce, W: emZeile(zeile) * px / T.ppu };
  }), bild: [k.x, yK - (n - 1) * TITEL.lh * px - .76 * px, k.x + k.breite, yK + .3 * px] };
  // Umgrenzung der Schrift im Raum (für Bogen, Insel und Motiv) und das Linienende (Breitbild satz: dort steht der Punkt am Halt)
  const pts = [];
  for (const b of [H.kopf, H.satz]) for (const [px_, py] of [[b.bild[0], b.bild[1]], [b.bild[2], b.bild[1]], [b.bild[0], b.bild[3]], [b.bild[2], b.bild[3]]]) pts.push(T.punkt(px_, py));
  H.ext = { x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])), z0: Math.min(...pts.map(p => p[2])), z1: Math.max(...pts.map(p => p[2]), az) };
  H.dot = T.punkt(k.x + Math.max(...H.kopf.zeilen.map(q => q.W)) * T.ppu + 30, K0.g)[0];
  return H;
}

export function masse(f) {
  const G = lage(f), N = G.N, halte = {}, boxen = {};
  for (const nm of HALTE) halte[nm] = halt(f, nm, G);
  // Motive (Geräte wie werkzeug/haltepunkte/migration.mjs, dazu die Schrift des Halts)
  const C = G.crt, D = G.flach;
  const mot = { satz: null, alt: [[C.x0, 0, C.z0], [C.x1, C.y1, C.z1]], mit: [[C.x0, 0, Math.min(C.z0, D.z0)], [D.x1, D.y1, Math.max(C.z1, D.z1)]], neu: [[D.x0, 0, D.z0], [D.x1, D.y1, D.z1]] };
  for (const nm of HALTE) {
    const x = halte[nm].ext, m = mot[nm];
    boxen[nm] = m ? [[Math.min(m[0][0], x.x0), 0, Math.min(m[0][2], x.z0)], [Math.max(m[1][0], x.x1), Math.max(m[1][1], x.y1), Math.max(m[1][2], x.z1)]] : [[x.x0, 0, x.z0], [x.x1, x.y1, x.z1]];
  }
  // Inhalt, wie ihn kern.js contentRect etwa misst (Geräte liegend und stehend, alle Drucke); Bogen rundum mit Luft
  const E = HALTE.map(nm => halte[nm].ext);
  const inhalt = {
    x0: Math.min(C.liegt.x0, D.liegt.x0, ...E.map(q => q.x0)), x1: Math.max(C.liegt.x1, D.liegt.x1, ...E.map(q => q.x1)),
    z0: Math.min(C.liegt.z0, D.liegt.z0, ...E.map(q => q.z0)), z1: Math.max(C.liegt.z1, D.liegt.z1, ...E.map(q => q.z1), N ? 13.6 : G.zL)
  };
  const sheet = { x0: inhalt.x0 - 2, x1: inhalt.x1 + 2, z0: inhalt.z0 - 1.2, z1: inhalt.z1 + 1.6 };
  return { f, G, halte, boxen, sheet, inhalt, top: Math.max(C.y1, D.y1, ...E.map(q => q.y1)) };
}

// ---------- Tron-Weg des Punktes: Wegpunkte (tron.js rechnet die Linie; nur achsparallele Geraden und Viertelkreise) ----------
// Wie migration.js, nur der Anfang ist neu: vom Eingang der Insel auf die Lauflinie zL und auf ihr nach rechts unter dem Plakat her bis zu dessen Linienende (Halt satz), weiter zum
// Stecker des Röhrenmonitors (alt_in: der Punkt ist im Gerät der Zeiger), rechts wieder hinaus, links am liegenden Schirm vorbei in den Fuß des Flachbildschirms (mit_in), nach dem Halt neu
// als Datenimpuls aus dem Fuß (puls), Zierfigur Treppe, zum Ausgang. Hochkant: Eingang vorn, links herum in die Gasse x −2,4 (Plakat links davon), sonst wie die alte Szene.
export function weg(f, out, inn, M = masse(f)) {
  const G = M.G, N = G.N, c0 = G.c0, RB = .5, RH = .15, zL = G.zL, yIn = G.yIn, X1 = G.X1, XN = G.XN, ZFB = G.ZFB, NH = G.NH, FW = G.FW, SW = G.SW;
  const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  const xi = inn[0], zi = inn[1], xo = out[0], xS = M.halte.satz.dot;
  let vor;
  if (!N) {
    // Eingang links: gerade nach hinten auf die Lauflinie; liegt er nicht links des Linienendes, läuft der Punkt erst vorn nach links
    const xE = xi <= xS - 2 * RB - .5 ? xi : xS - 2 * RB - .5;
    vor = [w(xi, c0, zi, { name: "eingang" })];
    if (xE !== xi) vor.push(w(xE, c0, zi, { r: RB }));
    vor.push(w(xE, c0, zL, { r: RB }), w(xS, c0, zL, { name: "satz" }));
  } else {
    const zv = Math.min(13.6, zi - 2 * RB - .5), xg = -2.4;
    vor = [w(xi, c0, zi, { name: "eingang" }), w(xi, c0, zv, { r: RB }), w(Math.min(xS, xg - 2 * RB - .3), c0, zv, { name: "satz" }), w(xg, c0, zv, { r: RB }), w(xg, c0, zL, { r: RB })];
  }
  const A = [...vor, w(G.crtPlugX, c0, zL, { r: RH }), w(G.crtPlugX, yIn, zL, { name: "alt_in", aus: true, r: .09 }),
    w(X1 + .2, yIn, zL, { name: "alt_aus", an: true, r: .09 }), w(X1 + .2, c0, zL, { r: .09 })];
  if (!N) {
    const zm = ZFB + NH / 2, xl = XN - SW / 2 - .06, xs = XN + FW / 2 + .06, zA = -.35;
    const pts = [...A, w(xl, c0, zL, { r: .15 }), w(xl, c0, zm, { r: .15 }), w(XN - FW / 2 - .05, c0, zm, { name: "mit_in", aus: true }), w(xs, c0, zm, { name: "puls", an: true }),
      w(xs + .8, c0, zm, { r: .2 }), w(xs + .8, c0, .15, { r: .2 }), w(xs + 1.4, c0, .15, { r: .2 }), w(xs + 1.4, c0, zA, { r: .2 })];
    // Ausgang rechts hinten: auf z −.35 bis zur Flucht des Ausgangs, dann nach hinten; liegt der Ausgang nicht rechts der Treppe, erst weiter nach rechts und hinter der Schrift hinüber
    const frei = xo >= xs + 1.4 + 2 * RB + .3, XR = frei ? xo : xs + 1.4 + 2 * RB + .3;
    pts.push(w(XR, c0, zA, { r: RB }));
    if (!frei) { const zq = Math.min(out[1] + 2 * RB, M.inhalt.z0 - 1.5); pts.push(w(XR, c0, zq, { r: RB }), w(xo, c0, zq, { r: RB })); }
    pts.push(w(xo, c0, out[1], { name: "ende" }));
    return pts;
  }
  const xr = 2.4, zm = ZFB + NH / 2, zv = ZFB + NH + .06;
  const pts = [...A, w(xr, c0, zL, { r: RB }), w(xr, c0, zm, { r: RB }), w(FW / 2 + .03, c0, zm, { name: "mit_in", aus: true }), w(XN, c0, zm, { r: .1 }), w(XN, c0, zv, { name: "puls", an: true }),
    w(XN, c0, 4.35, { r: .2 }), w(2.8, c0, 4.35, { r: .2 }), w(2.8, c0, 3.95, { r: .2 }), w(3.6, c0, 3.95, { r: .2 }), w(3.6, c0, 3.55, { r: .2 })];
  const frei = xo >= 3.6 + 2 * RB + .3, XR = frei ? xo : 3.6 + 2 * RB + .3;
  pts.push(w(XR, c0, 3.55, { r: RB }));
  if (!frei) { const zq = Math.min(out[1] + 2 * RB, M.inhalt.z0 - 1.5); pts.push(w(XR, c0, zq, { r: RB }), w(xo, c0, zq, { r: RB })); }
  pts.push(w(xo, c0, out[1], { name: "ende" }));
  return pts;
}

// ---------- Insel (stationen.js) ----------
// R, door, ctr unverändert die Werte der ersten Runde (Commit 3ea2443; SCHLEIFE und BLATT in stationen.js sind damit gerechnet). Die Szene der zweiten Runde liegt als Ganzes darin:
// kern.js legt die Mitte der Scheibe in die Mitte des Inhalts (+ ctr), Eingang und Ausgang ergeben sich daraus; der Tron-Weg nimmt beide entgegen (weg oben). len neu (HALT_T).
export const INSEL = { R: 30, d: { door: [-28.27, 27.35], ctr: [0, 2.71] }, n: { door: [-13.72, 13.62], ctr: [0, -9.62] }, len: LEN };
// Wo Eingang und Ausgang nach dieser Rechnung liegen (Schätzung des Inhalts, kern.js misst genau): für Rechenskripte und die Anzeige im Rezept
export function inselLage(f, M = masse(f)) {
  const c = M.inhalt, I = INSEL[f], R = INSEL.R, cx = (c.x0 + c.x1) / 2 + I.ctr[0], cz = (c.z0 + c.z1) / 2 + I.ctr[1];
  const far = Math.max(...[[c.x0 - PAD, c.z0 - PAD], [c.x0 - PAD, c.z1 + PAD], [c.x1 + PAD, c.z0 - PAD], [c.x1 + PAD, c.z1 + PAD]].map(([x, z]) => Math.hypot(x - cx, z - cz)));
  return { cx, cz, far, R, inn: [cx + I.door[0], cz + Math.sqrt(R * R - I.door[0] ** 2)], out: [cx + I.door[1], cz - Math.sqrt(R * R - I.door[1] ** 2)] };
}
