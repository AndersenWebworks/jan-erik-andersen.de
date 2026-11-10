// Maße der Szene „zusammenarbeit“ (Szene 8): Lage von Fließband, Prüfrahmen, Teamtisch und Tafel in Szenenkoordinaten (x rechts, y oben, vorn = +z), je Breitbild (d) und hochkant (n).
// Reine Rechnung ohne three.js: das Szenenmodul (zusammenarbeit.js), das Rezept der Haltepunkte (werkzeug/haltepunkte/zusammenarbeit.mjs) und die Textprüfung (inhalt/zusammenarbeit.js) lesen dieselben Zahlen,
// darum stehen Motivboxen und Linie immer dort, wo die Bauteile stehen. Höhen der Karten folgen aus der Zeilenzahl in inhalt/zusammenarbeit.js und dem Zeilenabstand des Typosystems (raumtext.js:
// „text“ 1,55, „titel“ 1,2), gerechnet wie printTex im Kern: Höhe eines Drucks = (0,2 + (Zeilen − 1) · Zeilenabstand + 1,18) · Schrifthöhe. Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau).
import { TEXTE } from "./inhalt/zusammenarbeit.js";

const LH_TEXT = 1.55, LH_TITEL = 1.2;
const hoehe = (n, lh, e) => (.2 + (n - 1) * lh + 1.18) * e;
function format(m) {
  const n = m === "n";
  // ---------- Fließband (Halt band) ----------
  // Breitbild: die Karte fährt durch den Rahmen und liegt danach rechts von ihm (Text und Balken zusammen im Bild). Hochkant: sie hält im Rahmen, unter dem Balken.
  const ZH = -1.0, BZ = .52, ZC = ZH - .1, FZ = .12, BK = .28, ZG = ZH - .75;
  const E = n ? .17 : .145, EB = n ? .18 : .15, PAD = .16, NK = TEXTE.band.karte[m].length;       // hochkant Balken .18: bei .165 kam der Satz am Halt auf 14,8 px (Rahmen hinter der Karte)
  const CW = n ? 2.5 : 2.35, CH = hoehe(NK, LH_TEXT, E) + .26;
  const PO = .28, HP = Math.max(1.3, CH + .16), LI = hoehe(TEXTE.band.balken[m].length, LH_TITEL, EB) + .26;
  const FO = n ? CW / 2 + PO + .2 : 1.75, XG = 0;
  const AX = XG - FO - CW / 2 - (n ? .75 : .15), XE = n ? XG : XG + FO + .3 + CW / 2;   // hochkant Arm .6 weiter links: sein Sockel ragte am Halt band angeschnitten in den linken Bildrand
  const BX0 = AX - CW / 2 - .2, BX1 = n ? XG + FO + .6 : XE + CW / 2 + .3;
  // Arm: Sockel hinter dem Band, zwei Glieder, Gabel hält die Karte über dem Band (wie abschluss.js)
  const BWd = .9, BHt = .45, GW = .3, L1 = 1.5, L2 = 2.4, TH1 = 1.1, TH2 = -.15, YK = .15, FNL = .45;
  const REACH = L1 * Math.cos(TH1) + L2 * Math.cos(TH2), YEND = BHt + L1 * Math.sin(TH1) + L2 * Math.sin(TH2), AZ = ZH - REACH;
  const band = { ZH, BZ, ZC, FZ, BK, ZG, E, EB, PAD, NK, CW, CH, PO, HP, LI, FO, XG, AX, XE, BX0, BX1, BWd, BHt, GW, L1, L2, TH1, TH2, YK, FNL, REACH, YEND, AZ, Y0: .008, YHOLD: YEND - .12 - CH };
  // ---------- Teamtisch und Tafel (Halte agentur, unternehmen, team) ----------
  // Je Spalte ein Arbeitsplatz genau darunter (Monitor, Platzset): die drei Plätze vor der Tafel gehören zu Agentur, Unternehmen, Team. Der Tisch reicht dafür fast so weit wie die Tafel.
  // Die Kamera an der Tafel rahmt nur die Tafel (Motivbox im Rezept) und zeigt Tisch und Plätze über Elevation und Versatz im unteren Bilddrittel; mit dem Tisch in der Box stünde sie so weit weg, dass die Schrift unter 15 px fiele.
  const TE = n ? .165 : .16, TPAD = .13, TCW = n ? 2.85 : 2.9, COLW = TCW + (n ? .95 : .35), MARG = n ? .4 : .3, BW = 3 * COLW + 2 * MARG, BWh = BW / 2;
  // hochkant Spalten weit auseinander: am Halt einer Spalte bleibt die Nachbarkarte außerhalb des Bildes. Breitbild eng gesetzt (Tafel 10,35 breit) und Schrift .16: so bleibt der Text an allen drei
  // Halten auch in 1366 × 768 und 1280 × 900 über 15 px (bei Tafel 10,4 und Schrift .15 lag er dort bei 13,6 bis 14,9 px).
  const cardH = TEXTE.tafel.map(sp => hoehe(sp[m].length, LH_TEXT, TE) + 2 * TPAD), maxH = Math.max(...cardH);
  const FB0 = 2.4, HDR = 1.0, BOTP = .25, FB1 = FB0 + HDR + maxH + BOTP, PO2 = .3, ZBd = -2.7;   // Tafel tiefer (FB0 2,4 statt 2,75) und Kopfzeile knapper: Tafel und Monitore rücken zusammen, Breitbild bleibt unten Platz zur Bedienleiste
  const OX = BX1 + 2.3 + BWh, TW = BWh - .35;   // Tisch 2,3 rechts vom Bandende: am Halt band ragt die Tischkante nicht mehr rechts ins Bild
  const colX = [0, 1, 2].map(i => OX - BWh + MARG + COLW * (i + .5));          // Mitte jeder Spalte (Welt-x), zugleich Mitte des Arbeitsplatzes davor
  const cardL = colX.map(x => x - TCW / 2);                                    // linker Rand jeder Karte
  const tafel = { E: TE, EK: n ? .26 : .23, PAD: TPAD, CW: TCW, COLW, MARG, BW, BWh, cardH, maxH, FB0, HDR, BOTP, FB1, PO2, ZBd, OX, TW, colX, cardL,
    HT: 1.25, ZF: 1.3, ZB: -1.3, MW: 1.5, MH: .42 + .26 + .8, MZ: .2,
    kopfY: FB1 - .4, regelY: FB1 - .72, kartenOben: FB1 - HDR, linieY: FB1 - .86 };   // Linie zwischen Regel und Kartenoberkante (.14 unter der Regel, .11 über der Karte)
  // ---------- Weg des Punktes (Tron, achsparallel) ----------
  const c0 = .035;
  const marke = cardL.map(x => x - .16);                                       // Halt je Spalte: .16 links der Karte
  const weg = {
    c0, xKreuz: BX0 - .35, zHinten: AZ + .45, xIn: AX - .2, xAus: AX + .2, zRahmen: ZG + .11,
    // Aufstieg am linken Pfosten (Mitte, höchstens so weit rechts, dass vor der Marke agentur noch der Viertelkreis r .2 Platz hat; Pfosten .3 breit)
    xRahmen: XG + FO - PO / 2, xLinks: Math.min(OX - BWh + PO2 / 2, marke[0] - .21), xRechts: OX + BWh - PO2 / 2, zTafel: ZBd + .04,
    marke
  };
  return { band, tafel, weg };
}
export const MASS = { d: format("d"), n: format("n") };
