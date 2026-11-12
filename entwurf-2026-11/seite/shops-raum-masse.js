// Stellgrößen und Maße der Raumfassung der Szene shops (Beleg Gerwing; zweite Runde, 12.11.2026: die alte Szene gerwing.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene: shops-raum.js, Rezept: werkzeug/haltepunkte/shops-raum.mjs. Reine Daten und Rechnung ohne three.js, ohne DOM, ohne Schrift: Szene, Rezept (Kamera) und stationen.js (Insel) rechnen dieselben Zahlen.
//
// So ändern: eine Zahl hier ändern, dann im Seitenordner
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["shops"]}' werkzeug/haltepunkte-bauen.mjs shops --rezept werkzeug/haltepunkte/shops-raum.mjs --aus haltepunkte/shops-raum.js --ohne-register
// Koordinaten wie gerwing.js: x rechts, z zur Kamera (vorn = +z), y oben.
//
// Aufbau der Datei:
//   LAGE, lage(f)      Lage aller Modelle je Format, unverändert aus gerwing.js (dort LAGE und der Block „Lage“); neu ist nur HAUS_H (die Hauswand trägt keinen Schriftzug mehr)
//   PLAKAT, plakat(f)  Halt wand: Plakat „Fläche“ (Typografie der ersten Runde, Rechnung wie im Muster neuewebsite-raum-masse.js), als Ganzes links neben die Modellreihe gerückt (P.plakat.ox, oz)
//   KAM, TAFEL         Halte laptop, palette, hallen: Kamera (Stand der alten Szene, frontal) und je Halt eine gedachte Tafel senkrecht zur Blickachse; auf ihr stehen Zahlenpaar und Satz
//                      in Bildpunkten des Bezugsfensters (FENSTER), daraus die Lage im Raum. Modell und Schrift teilen so ein Raster im Bild: das Zahlenpaar steht in der Breite des Lieferscheins
//                      über ihm (Halte laptop, palette) bzw. als Spalte neben dem Haus (Halt hallen), der Satz bündig daneben bzw. darüber.
//   ZEIT, STEMPEL      Zeitfenster in b; die Modellzeiten stehen wie in gerwing.js in der Szene
//   weg(f, out, inn)   Wegpunkte des Tron-Weges (tron.js rechnet daraus die Linie)
//   INSEL              unverändert die Werte der ersten Runde (stationen.js: SCHLEIFE und BLATT sind damit gerechnet)
import { TEXTE } from "./inhalt/shops-raum.js";

const RAD = Math.PI / 180;
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
const FUSS = .02;
export const FOV = { d: 32, n: 44 };
// Bezugsfenster in CSS-px: Breitbild 1440 × 900 (das Prüfformat), hochkant ein Handy
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };
// Freie Höhe des Plakats: oben Kopfleiste, unten der ruhige Rand. fMax: das Plakat füllt höchstens zwei Drittel der Bildbreite (Muster).
// Korrekturrunde 12.11.2026: oben Breitbild 68 → 138: das Plakat steht 35 px tiefer; die Kennzeile (Kopf) lag mit der Oberkante auf der zarten Kante des Bogens (Bild y 147), jetzt Abstand
export const FREI = { d: { oben: 138, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
// Zahlenpaar: obere Zeile hauchdünn (Eingabe), untere sehr fett (Ergebnis); lh Abstand der Grundlinien in Schrifthöhen; Gewicht und Zeilenabstand des Satzes
export const TITEL = { lh: 1.08, fett: 900, duenn: { d: 100, n: 200 }, satz: 300, satzLh: 1.55 };

// ---------- Lage der Modelle je Format (aus gerwing.js, unverändert) ----------
// NC × NR Steine (CW × RH), PX0 linke Kante der Fläche; ZFR Vorderkante von Laptop, Palette und Hallen, die Lauflinie des Punktes liegt 0,75 davor; die Fläche beginnt ZPAV hinter ZFR.
// P2X, P3X: Mitte des Lieferscheins an Halt 2 und 3. HL: Hallen [x0, Breite, Tiefe, Höhe]. WX0, WW (Giebelwand) werden nicht mehr gelesen: die Wand entfällt, an ihrer Stelle steht das Plakat.
export const LAGE = {
  d: { NC: 7, NR: 8, PX0: -2.3, ZFR: -1.4, ZPAV: 1.25, WX0: -9.8, WW: 5.2, LW: 1.7, SHT: 1.05, LX0: -2.3, PHX0: -.35, P2X: 1.05, AX0: 6.1, P3X: 5.15,
    HL: [[9.4, 2.2, 1.2, .8], [12.3, 2.4, 1.2, .95], [15.7, 2.2, 1.2, .8]], ZH: -10.4, HX0: 12.1, HX1: 20 },
  n: { NC: 5, NR: 10, PX0: 1.925, ZFR: -.6, ZPAV: 1.2, WX0: -9.4, WW: 4.2, LW: 1.5, SHT: .93, LX0: 2.0, PHX0: 3.75, P2X: 5.05, AX0: 7.65, P3X: 8.85,
    HL: [[10.95, 2.2, 1.2, .8], [13.85, 2.4, 1.2, .95], [17.25, 2.2, 1.2, .8]], ZH: -10.4, HX0: 13.3, HX1: 20.3 }
};
// Höhe der Hauswand. In gerwing.js ergab sie sich aus dem Schriftzug über den Türen (rund 4,4 im Breitbild, 8,6 hochkant); ohne Schriftzug: Fenster bis 2,65, darüber ein Streifen Wand
export const HAUS_H = { d: 3.1, n: 3.1 };
// Lieferschein: Entwurfsmaß (shops-schirme.js BELEG.W und scheinHB(L), der Beleg mit sechs Zeilen: 344 × 386, vorher 344 × 376 mit kleinerer Schrift) und Breite im Raum; die Szene prüft beim Bau, dass die Zahlen noch stimmen
export const SCHEIN_MASS = { W: 344, H: 386, welt: { d: 1.66, n: 1.62 }, kipp: .1, tief: .16 };
export function lage(f) {
  const N = f === "n", LG = LAGE[f];
  const CW = .6, RH = .3, NC = LG.NC, NR = LG.NR, PX0 = LG.PX0, PX1 = PX0 + NC * CW, SH = .12, G = .012;
  const ZFR = LG.ZFR, ZL = ZFR + .75, ZFF = ZFR - LG.ZPAV, PZB = ZFF - NR * RH, PZF = PZB + (NR - .5) * RH;
  const LW = LG.LW, LD = 1.0, LH = .07, SHT = LG.SHT, LX0 = LG.LX0, LZF = ZFR, LX1 = LX0 + LW, LZB = LZF - LD, LEAN = .2;
  const PWD = .5, PHG = .94, PHX0 = LG.PHX0, PHZ = ZFR + (N ? .1 : 0);
  const AX0 = LG.AX0, AX1 = AX0 + 2.4, AZ0 = ZFR, AZ1 = ZFR - 1.4, AH = 1.42, AP = .3, NL = 8;
  const HL = LG.HL.map(([x0, w, d, h]) => [x0, ZFR, w, d, h]);
  const gate = i => HL[i][0] + HL[i][2] / 2;
  const GX = (HL[1][0] + HL[1][2] + HL[2][0]) / 2;               // Lücke zwischen zweiter und dritter Halle: Weg des Lieferscheins
  const ZH = LG.ZH, TX0 = 14.3, TX1 = 19.5, TZB = ZH, TZF = ZH + 3.2, TH = .24, SX0 = TX0 + 2.9, SX1 = TX0 + 4.5, NS = 2, RS = TH / NS, TS = .36;
  const HX0 = LG.HX0, HX1 = LG.HX1, HD = 1.8, HWL = HX1 - HX0, HHS = HAUS_H[f];
  const ZHS = ZH + 4.1, XHS = (SX0 + SX1) / 2;                       // Reihe vor der Treppe: dort steht der Punkt am Halt 4
  const P2X = LG.P2X, P3X = LG.P3X;
  const SW = SCHEIN_MASS.welt[f], SHT2 = SW * SCHEIN_MASS.H / SCHEIN_MASS.W, KIPP = SCHEIN_MASS.kipp;
  // hochkant: fester Platz des Lieferscheins links vor der Terrasse (gerwing.js SN)
  const SN = { x: SX0 - 1.5, z: ZHS + .25, born: .7 };
  return { N, CW, RH, NC, NR, PX0, PX1, SH, G, ZFR, ZL, ZFF, PZB, PZF, LW, LD, LH, SHT, LX0, LX1, LZF, LZB, LEAN, PWD, PHG, PHX0, PHZ, AX0, AX1, AZ0, AZ1, AH, AP, NL, HL, gate, GX,
    ZH, TX0, TX1, TZB, TZF, TH, SX0, SX1, NS, RS, TS, HX0, HX1, HD, HWL, HHS, ZHS, XHS, P2X, P3X, SW, SHT2, KIPP, SN };
}
// Oberkante des Lieferscheins (Mitte), wenn er bei (x, z) steht: das Blatt steht tief hinter dem Fußpunkt der Gruppe und ist um kipp nach hinten geneigt
const scheinOben = (G, x, z) => [x, G.SHT2 * Math.cos(G.KIPP), z - SCHEIN_MASS.tief - G.SHT2 * Math.sin(G.KIPP)];

// ---------- Bauzustand und Zeitfenster ----------
// Bauzustand je Halt in Ruhe wie in gerwing.js: eingang 0, wand .1 (in der Fahrt gebaut), laptop .45, palette .62, hallen 1 (Hallen und Haus bauen sich in der Fahrt dorthin auf)
export const NAMEN = ["laptop", "palette", "hallen"];
export const ORD = ["eingang", "wand", ...NAMEN, "ausgang"];
export const BAU = { eingang: 0, wand: .1, laptop: .45, palette: .62, hallen: 1, ausgang: 1 };
// Stempel des Lieferscheins (gerwing.js): Fläche und ganze Steine im Ereignis von Halt laptop, Gewicht und Fracht im Ereignis von Halt palette (über b), die Haken „an Händler“ und
// „geliefert“ im Ereignis von Halt hallen (Anteil des Ereignisses: [Anfang, Dauer]); born: der Lieferschein steht auf
export const STEMPEL = { b: [.225, .405, .565, .6], d: .02, born: .19, haken: [[.02, .1], [.42, .1]] };
// Schrift. plakat: der Kopf (Kennzeile, „Pflaster nach“, „Fläche“) steht in der Fahrt zum Halt wand auf (bis fahrt), das Ereignis blendet den Satz und danach „bestellen“ ein.
// laptop, palette (über b): der Satz erscheint dort, wo in gerwing.js der Satz des Schilds erschien; die dünne Zeile des Zahlenpaars kommt mit dem ersten Stempel des Halts, die fette mit dem zweiten.
// hallen (Anteil des Ereignisses): der Satz wie bisher der Schriftzug am Haus; „an Händler“ und „geliefert“ erscheinen mit dem Häkchen der gleichen Zeile im Lieferschein: Auslöser ist das Fenster
// STEMPEL.haken (die Szene liest für Lieferschein und große Zeile dieselbe Funktion haken(i), shops-raum.js), der Effekt dazu (erscheinen) ist davon getrennt.
export const ZEIT = {
  plakat: { kopf: { t0: .008, d: .03, stufe: .012 }, fahrt: .066, satz: { on: .068, fade: .014 }, bestellen: { on: .084, fade: .014 } },
  laptop: { satz: { on: .18, fade: .03 }, duenn: { on: STEMPEL.b[0], fade: .02 }, fett: { on: STEMPEL.b[1], fade: .02 } },
  palette: { satz: { on: .515, fade: .025 }, duenn: { on: STEMPEL.b[2], fade: .02 }, fett: { on: STEMPEL.b[3], fade: .02 } },
  hallen: { satz: [.05, .12] },
  // Korrekturrunde: jede Schrift vergeht nach ihrem Halt in der Fahrt zum nächsten (Anteil der Fahrt [Anfang, Ende]; wie die übrigen Raumfassungen), nichts schneidet in das Bild des Nachbarn
  AUS: [.05, .3]
};
// Ereignisse (s) und Fahrten (s). wand: 2,0 s statt 0,6 s (Satz und „bestellen“ blenden nacheinander ein, gerwing.js zeigte nur den Rest des Satzes); die übrigen wie die alte Szene.
// Fahrt 1 ist länger als bisher (2,5 s): der Weg vom Eingang der Insel am Plakat entlang ist rund 36 statt 16 Einheiten lang.
export const EREIGNIS_SEK = { wand: 2.0, laptop: 3, palette: 2.5, hallen: 4.5 };
export const FAHRT_SEK = { d: [4.2, 2.6, 2.6, 5, 3.2], n: [3.2, 2.4, 2.6, 5, 3.2] };

// ---------- Texte ----------
const LS = TEXTE.lieferschein, Z = LS.zeilen;
// Zahlenpaar je Halt: [Eingabe (dünn), Ergebnis (fett)], wörtlich die Werte bzw. Zeilen des Lieferscheins (Beispielwerte, inhalt/shops-raum.js)
export const PAAR = { laptop: [Z[0].v, Z[1].v], palette: [Z[2].v, Z[3].v], hallen: [Z[4].l, Z[5].l] };
export const SATZ = { laptop: TEXTE.laptop, palette: TEXTE.palette, hallen: TEXTE.hallen };
// Zeilenbreiten in em (Inter, opsz 32, dünne Zeile bei Gewicht 100, fette bei 900; aus der ersten Runde). Die Szene misst die echte Breite und passt die Schrifthöhe daran an.
const EM = { "24 m²": 2.502, "672 Stück": 4.93, "3.494 kg": 3.585, "3 Paletten": 4.952, "an Händler": 4.388, "geliefert": 4.192 };
const emZeile = s => EM[s] !== undefined ? EM[s] : s.length * .58;
const EM_SATZ = .5;                // mittlere Zeichenbreite des Satzes in em (Schätzung für die Zeilenzahl; die Szene bricht mit der echten Schrift um)

// ---------- Stellgrößen des Plakats ----------
// tiefe: Abstand der Haltekamera zur Ankerfläche („Fläche“); tiefen: Tiefe der freien Flächen als Anteil an tiefe (null = steht auf dem Boden); einRand: Eingang links neben dem Bildrand.
// ox, oz: Lage des Plakats in der Szene (Mitte der Plakatbreite, z der roten Linie; oz null = auf der Lauflinie ZL der Modelle). Breitbild: das Linienende (dort steht der Punkt am Halt wand)
// liegt bei x −9,8, also 7,5 links des Laptops: am Halt laptop steht vom Plakat nichts im Bild, am Halt wand nichts von den Modellen. Hochkant: das Plakat steht links der Fläche und weiter hinten,
// damit die Szene in die Insel der ersten Runde passt (dort liegt der Inhalt vorn auf der Scheibe, ctr z −20,96).
export const P = {
  d: { el: 28, plakat: { tiefe: 22, versatz: 0, tiefen: { kenn: null, pflaster: null, flaeche: null, bestellen: null, satz: .45 }, einRand: 1.2, ox: -15.5, oz: null } },
  n: { el: 30, plakat: { tiefe: 18, versatz: 0, tiefen: { kenn: null, pflaster: null, flaeche: null, bestellen: null, satz: .6 }, einRand: 1.2, ox: -4.6, oz: -6 } }
};
// ---------- Plakat „Fläche“ (Maße in Prozent der Plakatbreite; aus der ersten Runde übernommen) ----------
// Felder: x linke Kante, y Grundlinie(n), s Schriftgröße, wt Gewicht, lh, em breiteste Zeile in em (Inter, opsz 32, ohne Kerning), ebene, stehend, hi.
// satz: −1 Kopf (steht in der Fahrt auf), 0 Leistungssatz (Ereignis, zuerst), 1 „bestellen“ (Ereignis, danach). Wortlaut: Kennzeile; Überschrift = pflaster + flaeche + bestellen; Satz 0 = Text der Wand.
export const PLAKAT = {
  d: {
    h: 100 * 9 / 16, inhalt: { y0: 6.1, y1: 57.1 }, anker: 38.6, linie: { y: 40.8, x0: 6, x1: 94 },
    ebenen: { kenn: { boden: 7.4 }, pflaster: { boden: 15.8 }, flaeche: { boden: 38.6 }, bestellen: { boden: 48.9 }, satz: {} },
    teile: [
      { id: "kenn", ebene: "kenn", satz: -1, stufe: 0, stehend: true, zeilen: ["Gerwing · Onlineshop · seit 2023"], em: 13.742, x: 6.0, y: [7.4], s: 1.75, wt: 300, track: .04, hi: 2 },
      { id: "pflaster", ebene: "pflaster", satz: -1, stufe: 1, stehend: true, zeilen: ["Pflaster nach"], em: 5.131, x: 5.8, y: [15.8], s: 5.2, wt: 100, hi: 2 },
      { id: "flaeche", ebene: "flaeche", satz: -1, stufe: 2, stehend: true, zeilen: ["Fläche"], em: 3.251, x: 6.0, y: [38.6], s: 24.5, wt: 900, hi: 5 },
      { id: "bestellen", ebene: "bestellen", satz: 1, stehend: true, zeilen: ["bestellen"], em: 3.586, x: 75.3, y: [48.9], s: 5.2, wt: 100, hi: 2 },
      { id: "satz", ebene: "satz", satz: 0, stehend: false, zeilen: ["Ein Shop soll so verkaufen, wie Ihre", "Kunden einkaufen. Für Gerwing habe ich", "2023 einen gebaut, in dem man Pflastersteine,", "Terrassenplatten und Mauersteine nach", "Fläche bestellt, so wie man sie braucht."], em: 19.085, x: 6.0, y: [45.0, 47.9, 50.8, 53.7, 56.6], s: 2.0, wt: 200, lh: 2.9 / 2.0, hi: 2 }
    ]
  },
  n: {
    h: 100 * 16 / 9, inhalt: { y0: 8.8, y1: 108.8 }, anker: 52, linie: { y: 55.2, x0: 8, x1: 80 },
    ebenen: { kenn: { boden: 12 }, pflaster: { boden: 26 }, flaeche: { boden: 52 }, bestellen: { boden: 66 }, satz: {} },
    teile: [
      { id: "kenn", ebene: "kenn", satz: -1, stufe: 0, stehend: true, zeilen: ["Gerwing · Onlineshop · seit 2023"], em: 13.742, x: 8.0, y: [12], s: 4.2, wt: 300, track: .04, hi: 2 },
      { id: "pflaster", ebene: "pflaster", satz: -1, stufe: 1, stehend: true, zeilen: ["Pflaster nach"], em: 5.131, x: 7.6, y: [26], s: 9.0, wt: 100, hi: 2 },
      { id: "flaeche", ebene: "flaeche", satz: -1, stufe: 2, stehend: true, zeilen: ["Fläche"], em: 3.251, x: 7.6, y: [52], s: 26.5, wt: 900, hi: 5 },
      { id: "bestellen", ebene: "bestellen", satz: 1, stehend: true, zeilen: ["bestellen"], em: 3.586, x: 7.6, y: [66], s: 9.0, wt: 100, hi: 2 },
      { id: "satz", ebene: "satz", satz: 0, stehend: false, zeilen: ["Ein Shop soll so verkaufen, wie Ihre Kunden", "einkaufen. Für Gerwing habe ich 2023 einen", "gebaut, in dem man Pflastersteine,", "Terrassenplatten und Mauersteine nach", "Fläche bestellt, so wie man sie braucht."], em: 18.212, x: 8.0, y: [80, 86.9, 93.8, 100.7, 107.6], s: 4.6, wt: 200, lh: 6.9 / 4.6, hi: 2 }
    ]
  }
};

// ---------- Plakat im Raum (Rechnung wie im Muster) ----------
// Die Haltekamera steht frontal (az 0) unter el vor dem Plakat; jedes Teil steht in eigener Tiefe und ist so groß, dass es am Halt genau an seinem Platz im Plakat erscheint.
export function plakatFit(f) {
  const Fe = FENSTER[f], Fr = FREI[f], PL = PLAKAT[f], Aw = Fe.w / Fe.h;
  const C = PL.inhalt.y1 - PL.inhalt.y0, frei = Fe.h - Fr.oben - Fr.unten;
  const breite = Math.min(Fr.fMax || 1, Math.max(Fr.fMin, Math.min(1, frei / (C / 100 * Fe.w)))), A = Aw * breite;
  const cpx = C / 100 * breite * Fe.w, obenPx = Fr.oben + Math.max(0, (frei - cpx) / 2);
  const vMitte = 1 - 2 * (obenPx + cpx / 2) / Fe.h;
  return { breite, A, versatz: vMitte + ((PL.inhalt.y0 + PL.inhalt.y1) / 2 - PL.h / 2) * A / 50, obenPx, untenPx: Fe.h - obenPx - cpx };
}
function plakat(f, G) {
  const Q = P[f], pl = Q.plakat, PL = PLAKAT[f], fit = plakatFit(f), A = fit.A;
  const ox = pl.ox, oz = pl.oz == null ? G.ZL : pl.oz;
  const tv = Math.tan(FOV[f] / 2 * RAD), th = tv * A;
  const el = Q.el * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el);
  const vv = py => pl.versatz + fit.versatz - (py - PL.h / 2) * A / 50;
  const nenn = py => se - vv(py) * tv * ce;
  const h = pl.tiefe * nenn(PL.anker);
  const cz = h * (ce + vv(PL.linie.y) * tv * se) / nenn(PL.linie.y);
  const xW = (px, d) => ox + (px - 50) / 50 * d * th, yW = (py, d) => h - d * nenn(py), zW = (py, d) => oz + cz - d * (ce + vv(py) * tv * se);
  const ebene = {};
  for (const [name, def] of Object.entries(PL.ebenen)) { const k = pl.tiefen[name]; ebene[name] = k == null ? (h - FUSS) / nenn(def.boden) : k * pl.tiefe; }
  const teile = PL.teile.map(def => {
    const d = ebene[def.ebene], n = def.zeilen.length, yl = def.y[n - 1], e = def.s * d * th / 50;
    const t = { ...def, d, e, n, B: [xW(def.x, d), yW(yl, d), zW(yl, d)] };
    if (def.stehend) { t.zb = t.B[2] + t.B[1] * te; t.base = t.B[1] / ce; }
    return t;
  });
  const ext = { x0: 1e9, x1: -1e9, y1: 0, z0: 1e9, z1: -1e9, zb: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  const X = [1, 0, 0], Y = [0, ce, -se];
  for (const t of teile) {
    const pitch = (t.lh || 1) * t.e, w = (t.em + (t.track || 0) * Math.max(...t.zeilen.map(z => z.length))) * t.e;    // Laufweite: je Zeichen track em dazu
    t.W = w;
    for (const [a, b] of [[0, -.25 * t.e], [w, -.25 * t.e], [w, (t.n - 1) * pitch + .8 * t.e], [0, (t.n - 1) * pitch + .8 * t.e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
    if (t.stehend) ext.zb = Math.max(ext.zb, t.zb);
  }
  const dW = h / nenn(PL.linie.y), xR = xW(PL.linie.x1, dW), xL = xW(PL.linie.x0, dW);
  // Eingang: links neben dem Bildrand des Halts und links neben allem, was zum Plakat gehört
  const einX = Math.min(ox - dW * tv * FENSTER[f].w / FENSTER[f].h - pl.einRand, ext.x0 - PAD - .4);
  const bildUnten = oz + cz - h * (ce - tv * se) / (se + tv * ce);
  nimm(xR, 0, oz);
  const L = pl.tiefe;
  return {
    fit, ox, oz, zLinie: oz, dot: xR, xL, einX, teile, h, el: Q.el, ang: Math.PI / 2 - el, th, tv, bildUnten, ebene,
    kam: { pos: [ox, h, oz + cz], ziel: [ox, h - L * se, oz + cz - L * ce], L, hx: L * th, el: Q.el },
    x0: ext.x0, x1: ext.x1, top: ext.y1, zMin: ext.z0, zMax: Math.max(ext.z1, oz), zBoden: Math.max(ext.zb, oz)
  };
}

// ---------- Halte laptop, palette, hallen: Kamera und Tafel ----------
// Kamera: Blickpunkt ziel, Abstand L, Höhe el (Grad), frontal (az 0). Breitbild: laptop wie die alte Szene; palette wie die alte Szene, aber frontal (bisher 9° von links: die freie Schrift
// steht senkrecht zur Blickachse, das verlangt az 0) mit dem Blickpunkt in der Mitte zwischen Lieferschein und Stapel; hallen wie die alte Szene, Blickpunkt 1,7 nach links gerückt und
// Abstand 13,3 statt 12,39: links neben dem Haus steht jetzt die Spalte aus Satz und Zahlenpaar, rechts bleibt die Ecke der Terrasse im Bild. Hochkant: die Stellungen der alten Szene.
// 13.11.2026: hallen Breitbild el 16 statt 9 (Blickpunkt und Abstand unverändert): bei el 9 ragten die Dächer der drei Hallen (z −1,4 bis −2,6, Höhe 0,8 bis 0,95) unten angeschnitten ins Bild
// (Dach hinten bei Bild y 799 bis 828 von 900); bei el 16 liegt ihre Hinterkante bei y 911 bis 936, also unter dem Bild. Haus und Punkt wandern dabei nur 33 px (Fuß 598 → 565) und 16 px (Linie 730 → 746).
// Korrekturrunde (12.11.2026): palette Breitbild el 28 statt 14 und Blickpunkt 0,18 tiefer: die Hinterkante des Bogens (zarte Kante und die kräftigere Linie 19 bis 29 px darüber) lief bei el 14 durch die
// Zeile des Zahlenpaars und des Satzes (Bild y 241 und 260); bei el 24 lag sie noch quer durch die Kopfleiste (y 30 und 59), bei el 28 liegt sie über dem Bild (gerechnet y −20 und darüber). Über dem Lieferschein
// ist dann Platz für das Zahlenpaar und den Satz.
export const KAM = {
  d: { laptop: { ziel: [-.2, .582, -2.731], L: 8.31, el: 22 }, palette: { ziel: [6.41, .72, -1.541], L: 7.13, el: 28 }, hallen: { ziel: [14.35, 1.864, -8.155], L: 13.3, el: 16 } },
  n: { laptop: { ziel: [3.4, .922, -2.288], L: 12.83, el: 34 }, palette: { ziel: [8.85, 1.097, -.808], L: 9.3, el: 22 }, hallen: { ziel: [16.8, 4.073, -8.143], L: 24.1, el: 14 } }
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
// Tafel je Halt: anker (Ort, durch den die Tafel geht) und die Blöcke in Bildpunkten des Bezugsfensters.
//   paar { x linke Kante, y Grundlinie der fetten Zeile, breite der breitesten Zeile } oder null (kein Zahlenpaar),
//   satz { x linke Kante, y Grundlinie der letzten Zeile, breite der Spalte, px Schriftgröße }.
// Breitbild laptop, palette: Tafel durch die Oberkante des Lieferscheins. Das Zahlenpaar steht in seiner Breite direkt über ihm (die beiden Zeilen, die gerade gestempelt werden, groß: der
// Lieferschein in zwei Größen); der Satz steht auf derselben Grundlinie über dem Modell (Laptop bzw. Stapel), links bündig mit dessen linker Kante. hallen: Tafel durch den Fuß der Hauswand,
// die Spalte steht links neben dem Haus auf dem Boden: unten „geliefert“ sehr fett, darüber „an Händler“, darüber der Satz.
// Hochkant (nur „lädt und zeigt alle Texte“): Satz oben im Bild über dem Modell, das Zahlenpaar klein darüber.
const TAFEL = {
  d: {
    laptop(G, T0) { const T = T0(scheinOben(G, G.P2X, G.ZL)), o = T.bild(scheinOben(G, G.P2X, G.ZL)), xP = o[0] - G.SW / 2 * T.ppu, xS = T.bild([G.LX0, G.LH + G.SHT * Math.cos(G.LEAN), G.LZB - G.SHT * Math.sin(G.LEAN)])[0];
      return { T, paar: { x: xP, y: o[1] - 27, breite: G.SW * T.ppu }, satz: { x: xS, y: o[1] - 27, breite: xP - 56 - xS, px: 17 } }; },
    palette(G, T0) { const T = T0(scheinOben(G, G.P3X, G.ZL)), o = T.bild(scheinOben(G, G.P3X, G.ZL)), xP = o[0] - G.SW / 2 * T.ppu, xS = T.bild([G.AX0, G.AH, G.AZ0])[0];
      // Korrekturrunde: der Satz steht auf der Grundlinie der dünnen Zeile des Zahlenpaars (nicht der fetten): über dem Stapel bleibt Luft, die Oberkante des Stapels (Rückkante) berührt ihn nicht
      // und das Zahlenpaar ist mit 80 % der Breite des Lieferscheins so hoch, dass es unter der Kopfleiste Luft behält und bis zum Lieferschein reicht
      const bP = .8 * G.SW * T.ppu, pxEm = bP / Math.max(...PAAR.palette.map(emZeile)), yP = o[1] - 20;
      return { T, paar: { x: xP, y: yP, breite: bP }, satz: { x: xS, y: yP - TITEL.lh * pxEm, breite: 470, px: 17 } }; },
    // 13.11.2026 (Erik): groß zuerst, Satz darunter. Spalte links neben dem Haus, gleiche linke Kante: oben „an Händler“ hauchdünn über „geliefert“ sehr fett, darunter der Satz klein.
    // Die Hinterkante des Bogens läuft quer durchs Bild (zarte Kante bei kante, dazu 29 px darüber die kräftigere Linie der Insel) und darf die Schrift nicht schneiden: das Zahlenpaar steht
    // darüber (Unterkante des „g“ 40 px über der oberen Linie), der Satz darunter (erste Grundlinie 27 px unter der zarten Kante), beide Linien laufen zwischen ihnen durch.
    // Tafel: nicht mehr durch den Fuß der Hauswand (dort lag alles unter dem Bild-y des Fußes im Boden: die fette Zeile stand unter dem Bogen und war verdeckt, Befund 13.11.2026), sondern durch
    // einen Punkt des Bodens, dessen Bild-y 28 px unter der letzten Zeile des Satzes liegt: der Boden schneidet die Tafel erst darunter, die Schrift steht ganz darüber.
    hallen(G, T0) {
      const fuss = [G.HX0, 0, G.ZH], Tf = T0(fuss), xH = Tf.bild(fuss)[0], x = 96, breite = Math.min(350, xH - 56 - x), F = breite / Math.max(...PAAR.hallen.map(emZeile));
      const kante = Tf.bild([KAM.d.hallen.ziel[0], 0, G.ZH - G.HHS - G.HD - .4])[1], px = 17, nz = Math.ceil(SATZ.hallen.length * EM_SATZ / (breite / px) * 1.06);
      const yPaar = kante - 29 - 40 - .22 * F, ySatz = kante + 27, yUnten = ySatz + ((nz - 1) * TITEL.satzLh + .24) * px;
      let a = G.ZH, b = G.ZFR;                                         // Boden-z, dessen Bild-y yUnten + 28 ist (Bild-y wächst mit z)
      for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (Tf.bild([G.HX0, 0, m])[1] < yUnten + 28) a = m; else b = m; }
      return { T: T0([G.HX0, 0, (a + b) / 2]), paar: { x, y: yPaar, breite }, satz: { x, y: ySatz, breite, px, oben: true } };
    }
  },
  n: {
    laptop(G, T0) { const T = T0([G.PX0, 0, G.PZB]); return { T, paar: { x: 24, y: 150, breite: 150 }, satz: { x: 24, y: 290, breite: 342, px: 15.5 } }; },
    palette(G, T0) { const T = T0([G.AX0, G.AH, G.AZ1]); return { T, paar: { x: 24, y: 150, breite: 150 }, satz: { x: 24, y: 250, breite: 342, px: 15.5 } }; },
    hallen(G, T0) { const T = T0([G.HX0, G.HHS, G.ZH]); return { T, paar: { x: 24, y: 150, breite: 150 }, satz: { x: 24, y: 330, breite: 342, px: 15.5 } }; }
  }
};
const add3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
function halt(f, nm, G) {
  const kam = kamera(f, KAM[f][nm]), S = TAFEL[f][nm](G, anker => tafel(f, kam, anker)), T = S.T, lh = TITEL.satzLh;
  const H = { name: nm, kam, tafel: T, el: kam.el, paar: null };
  if (S.paar) {
    const zeilen = PAAR[nm], em = Math.max(...zeilen.map(emZeile)), e = S.paar.breite / T.ppu / em, Bf = T.punkt(S.paar.x, S.paar.y);
    // Grundlinien: fett unten, dünn TITEL.lh Schrifthöhen darüber; W: Breite, auf die die Szene die breiteste Zeile einpasst
    H.paar = { zeilen, e, px: e * T.ppu, W: S.paar.breite / T.ppu, B: { fett: Bf, duenn: add3(Bf, T.Y, TITEL.lh * e) }, bild: [S.paar.x, S.paar.y - (TITEL.lh + .74) * e * T.ppu, S.paar.x + S.paar.breite, S.paar.y + .02 * e * T.ppu] };
  }
  const s = S.satz, e = s.px / T.ppu, maxEm = s.breite / s.px, zeilen = Math.ceil(SATZ[nm].length * EM_SATZ / maxEm * 1.06);
  // oben: s.y ist die Grundlinie der ersten Zeile (der Satz hängt unter dem Zahlenpaar; die Szene rechnet die letzte Zeile mit der echten Zeilenzahl: B nur Schätzung), sonst die der letzten
  const yz = s.oben ? s.y + (zeilen - 1) * lh * s.px : s.y;
  H.satz = { text: SATZ[nm], e, px: s.px, maxEm, B: T.punkt(s.x, yz), zeilen, oben: !!s.oben, x: s.x, y1: s.oben ? s.y : s.y - (zeilen - 1) * lh * s.px, bild: [s.x, yz - ((zeilen - 1) * lh + .76) * s.px, s.x + s.breite, yz + .24 * s.px] };
  // Umgrenzung der Schrift im Raum (für Bogen, Insel und Motiv)
  const pts = [];
  for (const b of [H.paar, H.satz]) if (b) for (const [px, py] of [[b.bild[0], b.bild[1]], [b.bild[2], b.bild[1]], [b.bild[0], b.bild[3]], [b.bild[2], b.bild[3]]]) pts.push(T.punkt(px, py));
  H.ext = { x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])), z0: Math.min(...pts.map(p => p[2])), z1: Math.max(...pts.map(p => p[2])) };
  return H;
}

// Motive der Halte (Modelle wie werkzeug/haltepunkte/shops.mjs MOT, Höhe des Hauses neu) für das Rezept; die Schrift kommt in masse() dazu
const MOTIV = {
  d: G => ({ laptop: [[-2.45, 0, -5.45], [2.05, 2.0, -.35]], palette: [[4.4, 0, -2.85], [8.6, 2.3, -.35]], hallen: [[G.HX0, 0, -10.5], [G.HX1, G.HHS + .1, -5.9]] }),
  n: G => ({ laptop: [[1.75, 0, -5.3], [5.05, 2.4, .35]], palette: [[7.55, 0, -2.05], [10.15, 2.4, .35]], hallen: [[G.HX0, 0, -10.5], [G.HX1, G.HHS + .1, -5.9]] })
};

export function masse(f) {
  const G = lage(f), wand = plakat(f, G), halte = {}, boxen = {};
  const mot = MOTIV[f](G);
  for (const nm of NAMEN) {
    const H = halte[nm] = halt(f, nm, G), m = mot[nm], x = H.ext;
    boxen[nm] = [[Math.min(m[0][0], x.x0), 0, Math.min(m[0][2], x.z0)], [Math.max(m[1][0], x.x1), Math.max(m[1][1], x.y1), Math.max(m[1][2], x.z1)]];
  }
  boxen.wand = [[wand.x0, 0, wand.zMin - .05], [wand.x1, wand.top + .05, wand.zMax + .05]];
  // Hinterkante des Bogens: hinter dem liegenden Dach des Hauses und hinter der liegenden Kennzeile des Plakats (wie gerwing.js ZBACK)
  const ZBACK = Math.min(G.ZH - G.HHS - G.HD, wand.zMin, ...NAMEN.map(nm => halte[nm].ext.z0)) - .4;
  const sheet = { x0: Math.min(-11.6, wand.x0 - 1.8), x1: 24, z0: ZBACK, z1: Math.max(3.4, wand.zBoden + 1.2) };
  // Inhalt, wie ihn kern.js contentRect etwa misst (Teile in allen Bauzuständen und alle Drucke): Seitenwände des Hauses liegen aufgeklappt 1,8 neben ihm, das Dach hinter ihm
  const inhalt = {
    x0: Math.min(wand.x0, G.PX0, ...NAMEN.map(nm => halte[nm].ext.x0)), x1: G.HX1 + G.HD,
    z0: Math.min(G.ZH - G.HHS - G.HD, wand.zMin, ...NAMEN.map(nm => halte[nm].ext.z0)), z1: Math.max(wand.zMax, G.LZF, ...NAMEN.map(nm => halte[nm].ext.z1))
  };
  return { f, G, wand, halte, boxen, sheet, inhalt, top: Math.max(wand.top, G.HHS, ...NAMEN.map(nm => halte[nm].ext.y1)) };
}

// ---------- Tron-Weg des Punktes: Wegpunkte (tron.js rechnet die Linie; nur achsparallele Geraden und Viertelkreise) ----------
// Wie gerwing.js, nur der Anfang ist neu: vom Eingang der Insel nach hinten auf die rote Linie des Plakats, auf ihr nach rechts bis zum Linienende (Halt wand; bisher stand der Punkt vor der
// Giebelwand), von dort (Breitbild: geradeaus auf der Lauflinie) zum Laptop. Danach unverändert: vorn in den Laptop (Stecker, Halt laptop), daneben wieder hinaus, auf der Lauflinie an Handy,
// Lieferschein und Palette (Halt palette) entlang über die Weiche zum Tor der mittleren Halle, durch die Halle, hinten hinaus, vor der Treppe des Hauses entlang (Halt hallen, Marke „haus“)
// und rechts am Haus vorbei zum Ausgang der Insel. Marken ls_a, ls_t, ls_b: Weg des Lieferscheins (shops-raum.js).
export function weg(f, out, inn, M = masse(f)) {
  const G = M.G, W = M.wand, c0 = .035, RB = .5, R2 = .3, R1 = .15;
  const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o });
  const zP = W.zLinie, xL = G.LX0 + .4, xL2 = xL + .7, zI = G.LZF - .3, xT = G.gate(1), zJ = G.ZH - G.HD - 1.6;
  const pts = [w(inn[0], inn[1], { name: "anfang" })];
  // Liegt der Eingang nicht links des Plakats (hochkant), läuft der Punkt erst vor dem Plakat nach links
  let xE = inn[0];
  if (inn[0] > W.einX + .05) { xE = Math.min(W.einX, inn[0] - 2 * RB - .05); pts.push(w(xE, inn[1], { r: RB })); }
  pts.push(w(xE, zP, { r: RB }), w(W.dot, zP, { name: "wand" }));
  if (Math.abs(zP - G.ZL) > 1e-6) { const xA = xL - 1.2; pts.push(w(xA, zP, { r: R2 }), w(xA, G.ZL, { r: R2 })); }
  pts.push(
    w(xL, G.ZL, { r: R2 }),
    w(xL, G.LZF, { name: "laptop", aus: true }),
    w(xL, zI, { r: R1 }), w(xL2, zI, { r: R1 }),
    w(xL2, G.LZF, { name: "laptop_aus", an: true }),
    w(xL2, G.ZL, { r: R2 }),
    w(G.P2X, G.ZL, { name: "ls_a" }),
    w(G.P3X, G.ZL, { name: "palette" }),
    w(xT - .6, G.ZL, { name: "ls_t" }),
    w(xT, G.ZL, { r: R2 }),
    w(xT, G.ZFR, { name: "halle", aus: true }),
    w(xT, G.ZFR - G.HL[1][3], { name: "halle_aus", an: true }),
    w(xT, G.ZHS, { r: RB }),
    w(G.GX, G.ZHS, { name: "ls_b" }),
    w(G.XHS, G.ZHS, { name: "haus" })
  );
  // Ausgang: liegt er rechts des Hauses, läuft der Punkt bis dorthin und dann nach hinten; sonst rechts am Haus vorbei und hinter ihm hinüber
  const frei = out[0] >= G.HX1 + .35, XR = frei ? out[0] : G.HX1 + 1.5;
  pts.push(w(XR, G.ZHS, { r: RB }));
  if (!frei) pts.push(w(XR, zJ, { r: RB }), w(out[0], zJ, { r: RB }));
  pts.push(w(out[0], out[1], { name: "ende" }));
  return pts;
}

// ---------- Insel (stationen.js) ----------
// Unverändert die Werte der ersten Runde (Commit 6569aab: dort aus dem damaligen Inhalt gerechnet, Schleife und Blatt in stationen.js stehen darauf). Die Szene der zweiten Runde ist als Ganzes
// hineingerückt: kern.js legt die Mitte der Scheibe in die Mitte des Inhalts (+ ctr), Eingang und Ausgang ergeben sich daraus; der Tron-Weg nimmt beide entgegen (weg oben).
export const INSEL = { R: 36, d: { door: [-32.76, 32.26], ctr: [0, -.8] }, n: { door: [-13.48, 13.38], ctr: [0, -20.96] } };
// Wo Eingang und Ausgang nach dieser Rechnung liegen (Schätzung des Inhalts, kern.js misst genau): für Rechenskripte und die Anzeige im Rezept
export function inselLage(f, M = masse(f)) {
  const c = M.inhalt, I = INSEL[f], R = INSEL.R, cx = (c.x0 + c.x1) / 2 + I.ctr[0], cz = (c.z0 + c.z1) / 2 + I.ctr[1];
  const far = Math.max(...[[c.x0 - PAD, c.z0 - PAD], [c.x0 - PAD, c.z1 + PAD], [c.x1 + PAD, c.z0 - PAD], [c.x1 + PAD, c.z1 + PAD]].map(([x, z]) => Math.hypot(x - cx, z - cz)));
  return { cx, cz, far, R, inn: [cx + I.door[0], cz + Math.sqrt(R * R - I.door[0] ** 2)], out: [cx + I.door[1], cz - Math.sqrt(R * R - I.door[1] ** 2)] };
}
