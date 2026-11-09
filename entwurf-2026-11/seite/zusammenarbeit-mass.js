// Maße der Szene „zusammenarbeit“ (Szene 8): Lage von Fließband, Prüfrahmen, Teamtisch und Tafel in Szenenkoordinaten (x rechts, y oben, vorn = +z), je Breitbild (d) und hochkant (n).
// Reine Rechnung ohne three.js: das Szenenmodul (zusammenarbeit.js), das Rezept der Haltepunkte (werkzeug/haltepunkte/zusammenarbeit.mjs) und die Textprüfung (inhalt/zusammenarbeit.js) lesen dieselben Zahlen,
// darum stehen Motivboxen und Linie immer dort, wo die Bauteile stehen. Höhen der Karten folgen aus der Zeilenzahl in inhalt/zusammenarbeit.js. Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau).
import { TEXTE } from "./inhalt/zusammenarbeit.js";

const LH = 1.22;                                   // Zeilenabstand der Kartentexte (em)
function format(m) {
  const n = m === "n";
  // ---------- Fließband (Halt 8.1) ----------
  // Breitbild: die Karte fährt durch den Rahmen und liegt danach rechts von ihm (Text und Balken zusammen im Bild). Hochkant: sie hält im Rahmen, unter dem Balken (Karte und Rahmen ganz im Bild,
  // Schrift mindestens 15 px bei 390 px Breite).
  const ZH = -1.0, BZ = .52, ZC = ZH - .1, FZ = .12, BK = .28, ZG = ZH - .75;
  const E = n ? .17 : .14, EB = n ? .17 : .14, PAD = .15, NK = TEXTE.band.karte[m].length;
  const CW = n ? 2.45 : 2.3, CH = (NK - 1) * LH * E + 1.4 * E + .34;
  const PO = .28, HP = Math.max(1.3, CH + .16), LI = TEXTE.band.balken[m].length * LH * EB + .3;
  const FO = n ? CW / 2 + PO + .13 : 1.45, XG = 0;
  const AX = XG - FO - CW / 2 - .15, XE = n ? XG : XG + FO + .3 + CW / 2;
  const BX0 = AX - CW / 2 - .2, BX1 = n ? XG + FO + .6 : XE + CW / 2 + .3;
  // Arm: Sockel hinter dem Band, zwei Glieder, Gabel hält die Karte über dem Band (wie abschluss.js)
  const BWd = .9, BHt = .45, GW = .3, L1 = 1.5, L2 = 2.4, TH1 = 1.1, TH2 = -.15, YK = .15, FNL = .45;
  const REACH = L1 * Math.cos(TH1) + L2 * Math.cos(TH2), YEND = BHt + L1 * Math.sin(TH1) + L2 * Math.sin(TH2), AZ = ZH - REACH;
  const band = { ZH, BZ, ZC, FZ, BK, ZG, E, EB, PAD, NK, CW, CH, PO, HP, LI, FO, XG, AX, XE, BX0, BX1, BWd, BHt, GW, L1, L2, TH1, TH2, YK, FNL, REACH, YEND, AZ, Y0: .008, YHOLD: YEND - .12 - CH };
  // ---------- Teamtisch und Tafel (Halte 8.2 bis 8.4) ----------
  // Breitbild zeigt an allen drei Halten die ganze Tafel (Texte nie angeschnitten), hochkant je Halt eine Spalte (Spalten weiter auseinander, die Nachbarkarte bleibt draußen)
  const TE = n ? .15 : .14, TPAD = .12, TCW = n ? 2.7 : 2.6, COLW = TCW + (n ? .6 : .5), MARG = .4, BW = 3 * COLW + 2 * MARG, BWh = BW / 2;
  const cardH = TEXTE.tafel.map(sp => (sp[m].length - 1) * LH * TE + 1.38 * TE + 2 * TPAD), maxH = Math.max(...cardH);
  const FB0 = 2.6, HDR = 1.1, BOTP = .25, FB1 = FB0 + HDR + maxH + BOTP, PO2 = .3, ZBd = -2.7;
  const OX = BX1 + 1.1 + BWh, TW = 3.9;
  const colX = [0, 1, 2].map(i => OX - BWh + MARG + COLW * (i + .5));          // Mitte jeder Spalte (Welt-x)
  const cardL = colX.map(x => x - TCW / 2);                                    // linker Rand jeder Karte
  const tafel = { E: TE, EK: n ? .24 : .21, PAD: TPAD, CW: TCW, COLW, MARG, BW, BWh, cardH, maxH, FB0, HDR, BOTP, FB1, PO2, ZBd, OX, TW, colX, cardL,
    kopfY: FB1 - .45, regelY: FB1 - .82, kartenOben: FB1 - HDR, linieY: FB1 - .96 };
  // ---------- Weg des Punktes (Tron, achsparallel) ----------
  const c0 = .035;
  const weg = {
    c0, xKreuz: BX0 - .35, zHinten: AZ + .45, xIn: AX - .2, xAus: AX + .2, zRahmen: ZG + .11,
    xRahmen: XG + FO - PO / 2, xLinks: OX - BWh + PO2 / 2, xRechts: OX + BWh - PO2 / 2, zTafel: ZBd + .04,
    marke: cardL.map(x => x - .16)
  };
  return { band, tafel, weg };
}
export const MASS = { d: format("d"), n: format("n") };
