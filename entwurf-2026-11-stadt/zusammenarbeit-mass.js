// Maße der Szene „zusammenarbeit“ (Szene 8): Lage von Prüfstrecke (Band und Tor), Teamtisch und Tafel in Szenenkoordinaten (x rechts, y oben, vorn = +z), je Breitbild (d) und hochkant (n).
// Reine Rechnung ohne three.js: das Szenenmodul (zusammenarbeit.js), das Rezept der Haltepunkte (werkzeug/haltepunkte/zusammenarbeit.mjs) und die Textprüfung (inhalt/zusammenarbeit.js) lesen dieselben Zahlen,
// darum stehen Motivboxen und Linie immer dort, wo die Bauteile stehen. Höhen der Karten folgen aus der Zeilenzahl in inhalt/zusammenarbeit.js und dem Zeilenabstand des Typosystems (raumtext.js:
// „text“ 1,55, „titel“ 1,2), gerechnet wie printTex im Kern: Höhe eines Drucks = (0,2 + (Zeilen − 1) · Zeilenabstand + 1,18) · Schrifthöhe. Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau).
import { TEXTE } from "./inhalt/zusammenarbeit.js";

const LH_TEXT = 1.55, LH_TITEL = 1.2;
const hoehe = (n, lh, e) => (.2 + (n - 1) * lh + 1.18) * e;
function format(m) {
  const n = m === "n";
  // ---------- Prüfstrecke (Halt band) ----------
  // Ein kurzes Band mit einem Tor darüber (Abnahme 10.11.2026: ein klarer Gegenstand, die Aussage groß und ruhig, die Linie mit Sinn ins Motiv): Der Balken des Tors trägt den Satz zur
  // Verantwortung, die Karte mit dem Satz zur Arbeitsweise fährt auf dem Band durch das Tor und bekommt den roten Haken. Die rote Linie ist die Mittellinie des Bandes: sie kommt von links,
  // läuft durch das Tor, der Punkt hält links neben der Karte; die Karte hält mittig im Tor (ein Gegenstand, beide Sätze übereinander; Breitbild wie hochkant). Kein Arm mehr (wirkte wie ein Rest).
  const ZH = -1.0, BZ = .55;                                   // Band: Mitte und halbe Tiefe (z -1,55 bis -0,45)
  const ZL = ZH - .2;                                          // Linie des Punktes auf dem Band, hinter der Stütze der Karte (Abstand .06 zur Stütze, Linienradius .03)
  const ZC = ZH + .12, FZ = .12, BK = .26;                     // Karte: Fuß, Vorderseite bei ZC + FZ, Stütze bis ZC - BK
  const ZG = ZL - .25;                                         // Tor steht hinter der Linie (in der Torebene liefe die Linie durch die Pfosten, linie-pruefen r7)
  const E = n ? .17 : .14, EB = n ? .19 : .16, PAD = .16, NK = TEXTE.band.karte[m].length;   // Breitbild rahmt das Tor auf halbe Bildbreite: Balken rund 30 px, Karte rund 26 px am Halt; hochkant Karte .17 (bei .18 passt „und nehme KI-Werkzeuge“ nicht mehr)
  const CW = n ? 2.5 : 2.35, CH = hoehe(NK, LH_TEXT, E) + .26;
  const PO = .28, HP = Math.max(1.3, CH + .34), LI = hoehe(TEXTE.band.balken[m].length, LH_TITEL, EB) + .26;   // Durchlass: Karte mit Luft unter dem Balken
  const FO = CW / 2 + PO + (n ? .3 : .4), XG = 0;   // halbe Torbreite: Karte mit Luft zwischen den Pfosten, links davon der Punkt (hochkant enger, sonst fällt die Schrift unter 15 px)
  const XE = XG;                                               // Endlage der Karte: mittig im Tor
  const X0K = XG - FO - CW / 2 - .4;                           // Startlage der Karte links vor dem Tor
  const BX0 = X0K - CW / 2 - .6, BX1 = XG + FO + .9;           // Band
  const band = { ZH, BZ, ZL, ZC, FZ, BK, ZG, E, EB, PAD, NK, CW, CH, PO, HP, LI, FO, XG, XE, X0K, BX0, BX1, Y0: .008 };
  // ---------- Teamtisch und Tafel (Halte agentur, unternehmen, team) ----------
  // Je Spalte ein Arbeitsplatz genau darunter (Monitor, Platzset): die drei Plätze vor der Tafel gehören zu Agentur, Unternehmen, Team. Der Tisch reicht dafür fast so weit wie die Tafel.
  // Die Kamera an der Tafel rahmt nur die Tafel (Motivbox im Rezept) und zeigt Tisch und Plätze über Elevation und Versatz im unteren Bilddrittel; mit dem Tisch in der Box stünde sie so weit weg, dass die Schrift unter 15 px fiele.
  const TE = n ? .165 : .16, TPAD = .13, TCW = n ? 2.85 : 2.9, COLW = TCW + (n ? .95 : .35), MARG = n ? .4 : .3, BW = 3 * COLW + 2 * MARG, BWh = BW / 2;
  // hochkant Spalten weit auseinander: am Halt einer Spalte bleibt die Nachbarkarte außerhalb des Bildes. Breitbild eng gesetzt (Tafel 10,35 breit) und Schrift .16: so bleibt der Text an allen drei
  // Halten auch in 1366 × 768 und 1280 × 900 über 15 px (bei Tafel 10,4 und Schrift .15 lag er dort bei 13,6 bis 14,9 px).
  const cardH = TEXTE.tafel.map(sp => hoehe(sp[m].length, LH_TEXT, TE) + 2 * TPAD), maxH = Math.max(...cardH);
  const FB0 = 2.4, HDR = 1.0, BOTP = .25, FB1 = FB0 + HDR + maxH + BOTP, PO2 = .3, ZBd = -2.7;   // Tafel tiefer (FB0 2,4 statt 2,75) und Kopfzeile knapper: Tafel und Monitore rücken zusammen, Breitbild bleibt unten Platz zur Bedienleiste
  const OX = BX1 + 3.4 + BWh, TW = BWh - .35;   // Tisch 3,4 rechts vom Bandende: am Halt band ragt die Tischecke nicht rechts ins Bild
  const colX = [0, 1, 2].map(i => OX - BWh + MARG + COLW * (i + .5));          // Mitte jeder Spalte (Welt-x), zugleich Mitte des Arbeitsplatzes davor
  const cardL = colX.map(x => x - TCW / 2);                                    // linker Rand jeder Karte
  const tafel = { E: TE, EK: n ? .26 : .23, PAD: TPAD, CW: TCW, COLW, MARG, BW, BWh, cardH, maxH, FB0, HDR, BOTP, FB1, PO2, ZBd, OX, TW, colX, cardL,
    HT: 1.25, ZF: 1.3, ZB: -1.3, MW: 1.5, MH: .42 + .26 + .8, MZ: .2,
    kopfY: FB1 - .4, regelY: FB1 - .72, kartenOben: FB1 - HDR, linieY: FB1 - .86 };   // Linie zwischen Regel und Kartenoberkante (.14 unter der Regel, .11 über der Karte)
  // ---------- Weg des Punktes (Tron, achsparallel) ----------
  const c0 = .035;
  const marke = cardL.map(x => x - .16);                                       // Halt je Spalte: .16 links der Karte
  const weg = {
    c0, zLinie: ZL, xBand0: BX0 - .5, bandHalt: XE - CW / 2 - .14,            // Linie des Bandes; Einlauf links vor dem Band; Halt links neben der Karte
    // Aufstieg am linken Pfosten (Mitte, höchstens so weit rechts, dass vor der Marke agentur noch der Viertelkreis r .2 Platz hat; Pfosten .3 breit)
    xLinks: Math.min(OX - BWh + PO2 / 2, marke[0] - .21), xRechts: OX + BWh - PO2 / 2, zTafel: ZBd + .04,
    marke
  };
  return { band, tafel, weg };
}
export const MASS = { d: format("d"), n: format("n") };
