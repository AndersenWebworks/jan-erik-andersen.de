// Stellgrößen und Maße der Raumfassung der Szene gestaltung (Szene 5; zweite Runde, 12.11.2026: die alte Szene staffelei.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene: gestaltung-raum.js, Rezept: werkzeug/haltepunkte/gestaltung-raum.mjs. Reine Daten und Rechnung ohne three.js, ohne DOM, ohne Schrift: Szene, Rezept (Kamera) und stationen.js (Insel)
// rechnen dieselben Zahlen.
//
// So ändern: eine Zahl hier ändern, dann im Seitenordner
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["gestaltung"]}' werkzeug/haltepunkte-bauen.mjs gestaltung --rezept werkzeug/haltepunkte/gestaltung-raum.mjs --aus haltepunkte/gestaltung-raum.js --ohne-register
// Koordinaten wie staffelei.js: x rechts, z zur Kamera (vorn = +z), y oben.
//
// Aufbau der Datei:
//   TAFEL_MASS, lage(f)  Maße von Staffelei, Tafeln, Wand, Fenster und Baum je Format, unverändert aus staffelei.js und gestaltung-tafeln.js (MASSE, IAR)
//   BAU, FL, AUF, ZEIT   Bauzustand je Halt und Zeitfenster in b: die Modellzeiten wie staffelei.js, neu nur die Fenster der freien Schrift
//   KAM                  Kamera je Halt (Blickpunkt, Abstand, Höhe el, Seite az)
//   SCHRIFT, spalte()    die Schriftspalte links neben der Staffelei, in Bildpunkten des Bezugsfensters (FENSTER) gesetzt: ein Raster für alle vier Halte (linke Kante, Grundlinie der dünnen
//                        und der fetten Zeile, eine Lesegröße); daraus die Lage im Raum auf einer gedachten Tafel senkrecht zur Blickachse (tafel())
//   bildflaeche()        Bildfläche auf jeder Werktafel (die Tafel trägt nur noch das Bild, mittig)
//   weg(f, out, inn)     Wegpunkte des Tron-Weges, wie staffelei.js WEG
//   INSEL                unverändert die Werte der ersten Runde (stationen.js: SCHLEIFE und BLATT sind damit gerechnet)
import { TEXTE } from "./inhalt/gestaltung.js";

const RAD = Math.PI / 180;
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
export const FOV = { d: 32, n: 44 };
// Bezugsfenster in CSS-px: Breitbild 1440 × 900 (das Prüfformat), hochkant ein Handy
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };

// ---------- Lage der Modelle je Format (aus staffelei.js, unverändert) ----------
// Tafeln: Breite SW, Höhe SH, Rand M (gestaltung-tafeln.js MASSE); Seitenverhältnis der Bilder (gestaltung-tafeln.js IAR)
export const TAFEL_MASS = { d: { SW: 3.44, SH: 2.78, M: .24 }, n: { SW: 2.3, SH: 3.7, M: .17 } };
export const IAR = { plakat: 1109 / 1600, novum: 1109 / 1600, audi: 1600 / 1130 };
export function lage(f) {
  const N = f === "n", MS = TAFEL_MASS[f];
  // Staffelei (lehnt FBd Grad, Stützbein FRd): Brett vom Scharnier ZB nach hinten; VB Ablage, HUB Luft unter den Tafeln, VS Unterkante der Tafeln, VH Kopfklemme (Maße entlang des Bretts)
  const ZB = 2.0, FBd = 76, FRd = 68, FB = FBd * RAD, FRr = FRd * RAD;
  const SW = MS.SW, SH = MS.SH, MR = MS.M;
  const VB = N ? 1.72 : 1.92, HUB = .12, VS = VB + HUB, VH = VS + SH, GAP = .035;
  const RY = VH * Math.sin(FB), LEGL = RY / Math.sin(FRr), LEGW = .16, ZR = ZB - VH;
  const BWH = 2.2, FS = N ? .92 : 1.08, TSX = .3, LW = .15, MW = .13, CL = N ? .38 : .44, CH = .065, VT = VH - CH;
  const DL = -.046, DM = -.041, DQ = -.036;
  const LIPW = N ? .98 : 1.3, LIPD = .3, LIPF = .05;
  const L0 = VB + SH * Math.sin(GAP) * Math.cos(FB) / Math.sin(FB);
  // Lage im Raum (fertiger Aufbau): Ablage (Oberkante, vordere Kante), Unterkante der Tafeln (yTaf, zTaf), Kopfklemme (RY, zKl)
  const yAb = L0 * Math.sin(FB), zAb = ZB - L0 * Math.cos(FB), zAbV = zAb + LIPD;
  const zKl = ZB - VH * Math.cos(FB), zTaf = zKl + SH * Math.cos(FB), yTaf = VS * Math.sin(FB);
  // Wand, Fenster, Baum (hochkant Wand weiter hinten, damit die klappende Tafel sie nicht streift)
  const ZW = N ? -3.3 : -2.4, WT = .3;
  const WX0 = N ? -4.6 : -8.4, WX1 = N ? 5.8 : 6.9, WH = N ? 6.6 : 6.4;
  const O0 = N ? 1.7 : 2.15, O1 = N ? 4.5 : 5.15, S0 = N ? 1.2 : 1.15, S1 = N ? 4.95 : 4.65;
  const XT = (O0 + O1) / 2 + (N ? .3 : .45), ZT = ZW - WT - (N ? 4.4 : 4.6), TOPY = 3.75;
  // Überschrift „Gestaltung“ (Lettern am Eingang): Schrifthöhe und z des Scharniers
  const KOPF_E = N ? .5 : .42, KOPF_Z = N ? 6.0 : 5.4;
  // Laufbahn des Punktes: vor der Staffelei am Boden und auf der Ablage (zL, yL), Enden der Ablage (xL, xR), Standorte an den Werkhalten (xSt)
  const c0 = .035, zL = zTaf + .135, yL = yAb + c0 + .004, xL = -(LIPW + .13), xR = LIPW + .13, xSt = N ? [-.5, 0, .5] : [-.65, 0, .65];
  return { N, ZB, FBd, FRd, FB, FRr, SW, SH, MR, VB, HUB, VS, VH, GAP, RY, LEGL, LEGW, ZR, BWH, FS, TSX, LW, MW, CL, CH, VT, DL, DM, DQ, LIPW, LIPD, LIPF, L0, yAb, zAb, zAbV, zKl, zTaf, yTaf,
    ZW, WT, WX0, WX1, WH, O0, O1, S0, S1, XT, ZT, TOPY, KOPF_E, KOPF_Z, c0, zL, yL, xL, xR, xSt };
}

// ---------- Bauzustand und Zeitfenster (staffelei.js, unverändert) ----------
// eingang .055: Bleistiftplan, Raster, Überschrift, Gerüst der Staffelei stehen | Fahrt zum ersten Halt: Staffelei, Wand, Baum stehen auf (bis .34, Rezept aufbau)
// staffelei .40: Skizze auf dem Deckblatt | novum .51 (Deckblatt klappt nach hinten) | audi .62 (NOVUM klappt) | plakat .73 (Audi klappt) | ausgang .73 (kein Rückzug)
export const HALTE = ["staffelei", "novum", "audi", "plakat"];
export const BAU = { eingang: .055, staffelei: .40, novum: .51, audi: .62, plakat: .73, ausgang: .73, kopf: .73 };
export const FL = { deck: .415, novum: .525, audi: .635 }, FD = .05;       // Anfang des Wegklappens je Tafel (Anschlag nach FD, Rückprall bis FD + .038)
export const AUF = { deck: .35, novum: FL.deck + FD * .3, audi: FL.novum + FD * .3, plakat: FL.audi + FD * .3 };      // das Bild einer Tafel blendet ein, sobald die Tafel darüber sie freigibt
// Tafel, die an einem Halt oben liegt, und die Tafel, deren Wegklappen den Halt eröffnet (vor) bzw. beendet (nach)
export const TAFEL_VON = { staffelei: "deck", novum: "novum", audi: "audi", plakat: "plakat" };
export const KLAPPT = { novum: { vor: "deck", nach: "novum" }, audi: { vor: "novum", nach: "audi" }, plakat: { vor: "audi", nach: null } };
// Freie Schrift (neu). Halt staffelei: „Entwurf“ (hauchdünn) erscheint mit dem Gerüst in Haarlinien, „Umsetzung“ (sehr fett), wenn Staffelei, Wand und Baum stehen (beides in der Fahrt, Rezept aufbau);
// im Ereignis kommen „und“ mit dem Rest von Satz 1 (wo in staffelei.js der Leistungssatz auf dem Deckblatt erschien: AUF.deck) und Satz 2, wenn die Skizze gezeichnet ist.
// Werkhalte (ab = Abstand in b zum Anfang des Wegklappens der Tafel davor): Angabe und Titel, sobald die Tafel weggeklappt ist, danach der Satz.
// aus: Anteil der Fahrt zum nächsten Halt, in dem die Schrift eines Halts ausblendet (kein Text bleibt nach seinem Halt stehen)
export const ZEIT = {
  staffelei: { entwurf: { on: .075, fade: .03 }, umsetzung: { on: .295, fade: .035 }, und: { on: .345, fade: .012 }, rest: { on: .345, fade: .012 }, satz2: { on: .383, fade: .012 } },
  werk: { angabe: { ab: FD * .75, fade: .014 }, titel: { ab: FD * .75, fade: .014 }, text: { ab: FD + .012, fade: .016 } },
  aufbauBis: .34, aus: .35, ausB: .02
};
// Pacing (13.11.2026): werk 2,2 statt 1,4 s: das Wegklappen der Tafel (FD .05 in b) dauert damit rund 1,0 s statt 0,6 s, Angabe, Titel und Satz kommen im selben Verhältnis später (Regel: werkzeug/README.md „Pacing der Ereignisse“)
export const EREIGNIS_SEK = { staffelei: 2.4, werk: 2.2 };
// Fahrten (s): die erste ist länger als in gestaltung.mjs (3 s), weil der Weg vom Eingang der großen Insel (INSEL) bis vor die Staffelei im Breitbild rund 31 statt 14 Einheiten lang ist
export const FAHRT_SEK = { d: [4.2, 1.5, 1.5, 1.5, 4.2], n: [3.2, 1.5, 1.5, 1.5, 4.2] };

// ---------- Kamera je Halt ----------
// L Abstand, el Höhe (Grad von oben), az Seite (Grad, + = Kamera rechts vom Blickpunkt). Ausgangspunkt sind die Stellungen von gestaltung.mjs (el 6 bzw. 5, kleiner Schwenk von Halt zu Halt).
// Breitbild: Der Blickpunkt wird nicht gesetzt, sondern gerechnet (halt()): ecke = Bildpunkt, an dem die linke obere Ecke der Tafeln stehen soll. Diese Ecke ist der Ursprung des Rasters:
//   über ihr die große Zeile, links von ihr die Lesespalte. Das Bild aller vier Halte ist dasselbe: die Wand ist der Grund (ihr linkes Ende steht knapp links der Lesespalte), davor die Lesespalte,
//   die Staffelei, rechts das Fenster mit dem Baum. Die Kamera steht dafür etwas rechts (az 6 bis 8 statt −4 bis 3), damit zwischen Tafelkante und Fensterlaibung Luft bleibt, und im ersten Halt
//   näher als bisher (10,4 statt 13,1), damit links der Tafel eine Spalte Platz hat. Der Schwenk von Halt zu Halt bleibt klein (bisher 3°, jetzt 1°; Halt staffelei az 7, die Werkhalte 3, 4, 5: bei 5, 6, 7 schnitt der rechte Bildrand den Fensterrahmen an den Halten audi und plakat).
// Hochkant (nicht gestaltet): eine weite Stellung für alle vier Halte mit festem Blickpunkt, die Staffelei in der unteren Bildhälfte, die Schrift darüber.
export const KAM = {
  d: {
    staffelei: { L: 10.4, el: 6, az: 7, ecke: [495, 252] },
    novum: { L: 10.4, el: 5, az: 7, ecke: [495, 252] },
    audi: { L: 10.4, el: 5, az: 7.5, ecke: [495, 252] },
    plakat: { L: 10.4, el: 5, az: 8, ecke: [495, 252] }
  },
  n: {
    staffelei: { ziel: [0, 5.3, 1.1], L: 15.4, el: 6, az: -4 },
    novum: { ziel: [0, 5.3, 1.1], L: 15, el: 6, az: -2 },
    audi: { ziel: [0, 5.3, 1.1], L: 15, el: 6, az: 0 },
    plakat: { ziel: [0, 5.3, 1.1], L: 15, el: 6, az: 2 }
  }
};
const add3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function kamera(f, k) {
  const e = k.el * RAD, a = k.az * RAD, Fe = FENSTER[f], d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  // fwd Blickachse, X rechts, Y oben (X, Y spannen jede Fläche senkrecht zur Blickachse auf)
  return { ziel: k.ziel.slice(), L: k.L, el: k.el, az: k.az, pos: add3(k.ziel, d, k.L), fwd: d.map(v => -v), X: [Math.cos(a), 0, -Math.sin(a)], Y: [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)],
    hx: k.L * Math.tan(FOV[f] / 2 * RAD) * Fe.w / Fe.h };
}
// Tafel: gedachte Ebene senkrecht zur Blickachse durch den Punkt anker. punkt(px, py): Ort im Raum zu einem Bildpunkt des Bezugsfensters; bild(P): Bildpunkt und Tiefe eines Orts;
// ppu: Bildpunkte je Einheit auf der Tafel
export function tafel(f, kam, anker) {
  const Fe = FENSTER[f], tv = Math.tan(FOV[f] / 2 * RAD), th = tv * Fe.w / Fe.h, c = kam.pos;
  const rel = Pt => [Pt[0] - c[0], Pt[1] - c[1], Pt[2] - c[2]];
  const bild = Pt => { const r = rel(Pt), d = dot3(r, kam.fwd); return [Fe.w / 2 * (1 + dot3(r, kam.X) / (d * th)), Fe.h / 2 * (1 - dot3(r, kam.Y) / (d * tv)), d]; };
  const tiefe = dot3(rel(anker), kam.fwd);
  const punkt = (px, py) => add3(add3(add3(c, kam.fwd, tiefe), kam.X, (px / Fe.w * 2 - 1) * th * tiefe), kam.Y, (1 - py / Fe.h * 2) * tv * tiefe);
  return { tiefe, ppu: Fe.h / (2 * tiefe * tv), punkt, bild, X: kam.X, Y: kam.Y };
}

// ---------- Schrift ----------
// In Bildpunkten des Bezugsfensters gesetzt, daraus die Lage im Raum auf einer gedachten Tafel senkrecht zur Blickachse (tafel()), in der Tiefe der Tafeln auf der Staffelei.
// Breitbild, ein Raster für alle vier Halte; sein Ursprung ist die linke obere Ecke der Tafeln (KAM ecke):
//   große Zeile  über der Tafel, ihre Grundlinie ueber px über der Tafeloberkante, links bündig mit der Tafelkante. Halt staffelei: „Entwurf“ hauchdünn über dem Blatt mit der Skizze, dahinter
//                klein „und“, „Umsetzung“ sehr fett über dem Fenster mit dem Baum (links bündig mit der Fensteröffnung). Werkhalte: der Titel der Arbeit sehr fett (höchstens so breit wie die
//                Tafel), darüber dünn die Angabe.
//   Lesespalte   links der Tafel, vor der Wand: linke Kante x, Oberkante der ersten Zeile auf der Tafeloberkante, rechts luecke px Luft zur Tafel.
// Hochkant: alles in einer Spalte oben (x, oben, breite), dünne Zeile, fette Zeile, Lesetext.
// kopf: Schriftgröße der großen Zeilen; duenn: Angabe und „und“; text: Lesegröße (mindestens 15 px).
export const SCHRIFT = {
  d: { x: 96, breite: 340, luecke: 40, ueber: 34, kopf: 60, duenn: 24, text: 18, lhText: 1.55, lhKopf: 1.04 },
  n: { x: 24, breite: 342, oben: 112, kopf: 40, duenn: 17, text: 15.5, lhText: 1.55, lhKopf: 1.06 }
};
// Gewichte: hauchdünn gegen sehr fett (die eine typografische Idee der Szene: das Gewicht erzählt „Entwurf und Umsetzung“; an den Werkhalten steht die Angabe dünn über dem fetten Titel)
export const GEWICHT = { fett: 900, duenn: { d: 100, n: 200 }, klein: 200, text: 300 };
const CAP = .727, ZEILE = 1.06, ABSATZ = 2.7, ZWISCHEN = .75;
// Optischer Randausgleich: große Zeilen stehen um ihre Vorbreite weiter links, damit ihre Stämme mit der Kante fluchten (Anteil der Schriftgröße)
const RAND = { duenn: .08, fett: .04 };
// Zeilenbreiten in em für die Rechnung ohne Schrift (Inter, opsz 32; aus der ersten Runde). Die Szene übergibt die echte Messung (masse(f, mess)).
const EM = { "Entwurf": 3.052, "Umsetzung": 5.608, "und": 1.612, "NOVUM": 3.864, "100 Jahre Audi": 7.3, "Take the Gloves Off": 9.6, "100": 1.776, "Take the": 4.212, "Gloves Off": 5.14, "Cover, 2008": 5.172, "Motiv 1940er, 2009": 8.025, "Logo und Styleguide, ehrenamtlich": 14.3 };
const schaetzen = (s, wt) => EM[s] !== undefined ? EM[s] : s.length * (wt >= 700 ? .62 : .5);
const umbruch = (text, maxEm, wt, mess) => {
  const lines = []; let cur = "";
  for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && mess(t, wt) > maxEm) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur); return lines;
};
// Teile eines Halts: { id, rolle, zeilen, px, wt, lh, x, y (Grundlinie der LETZTEN Zeile), y0 (erste Grundlinie), zeit }
// R: Raster des Halts in Bildpunkten: bx, by linke obere Ecke der Tafeln, bw Breite der Tafeln, wx linke Kante der Fensteröffnung, breite Breite der Lesespalte
function setzen(f, nm, R, mess) {
  const S = SCHRIFT[f], N = f === "n", x = S.x, teile = [], wD = GEWICHT.duenn[f], wF = GEWICHT.fett;
  const teil = (id, rolle, zeilen, px, wt, x0, y0, lh, zeit) => { const t = { id, rolle, zeilen, px, wt, lh, x: x0, y0, y: y0 + (zeilen.length - 1) * lh * px, zeit }; teile.push(t); return t; };
  const lesen = (id, text, y0, zeit) => teil(id, "text", umbruch(text, R.breite / S.text, GEWICHT.text, mess), S.text, GEWICHT.text, x, y0, S.lhText, zeit);
  // Grundlinie der dünnen und der fetten Zeile; erste Grundlinie des Lesetexts
  const yD = N ? S.oben + CAP * S.kopf : R.by - S.ueber, yF = N ? yD + ZEILE * S.kopf : yD, kx = N ? x : R.bx;
  let yT = N ? 0 : R.by + CAP * S.text;
  if (nm === "staffelei") {
    // Korrekturrunde: der Satz steht in EINER Spalte links und liest sich von oben nach unten in einem Zug: „Entwurf und“ (dünn), darunter „Umsetzung“ (fett), darunter ohne Bruch
    // „bekommen Sie von mir aus einer Hand.“ und Satz 2 (vorher stand „Umsetzung“ rechts über dem Fenster, die Fortsetzung klein links unten)
    const L = TEXTE.leistung, Z = ZEIT.staffelei, w = L.satz1.split(" "), rest = w.slice(3).join(" "), yF2 = yD + ZEILE * S.kopf;
    const e = teil("entwurf", "duenn", [w[0]], S.kopf, wD, x - RAND.duenn * S.kopf, yD, 1, Z.entwurf);
    const xU = e.x + (mess(w[0], wD) + .2) * S.kopf;
    teil("und", "klein", [w[1]], S.duenn, GEWICHT.klein, xU, yD, 1, Z.und);
    const um = teil("umsetzung", "fett", [w[2]], S.kopf, wF, x - RAND.fett * S.kopf, yF2, 1, Z.umsetzung);
    yT = um.y + ABSATZ * S.text;
    const r = lesen("rest", rest, yT, Z.rest);
    lesen("satz2", L.satz2, r.y + (S.lhText + ZWISCHEN) * S.text, Z.satz2);
  } else {
    const T = TEXTE[nm], Z = ZEIT.werk, b0 = FL[KLAPPT[nm].vor], zeit = z => ({ on: b0 + z.ab, fade: z.fade });
    if (N) {
      const a = umbruch(T.angabe, R.breite / S.duenn, GEWICHT.klein, mess);
      teil("angabe", "klein", a, S.duenn, GEWICHT.klein, x, yD - (a.length - 1) * 1.3 * S.duenn, 1.3, zeit(Z.angabe));
      const t = teil("titel", "fett", umbruch(T.titel, R.breite / S.kopf + RAND.fett, wF, mess), S.kopf, wF, x - RAND.fett * S.kopf, yF, S.lhKopf, zeit(Z.titel));
      yT = t.y + ABSATZ * S.text;
    } else {
      // Titel in einer Zeile, höchstens so breit wie die Tafel; die Angabe dünn eine Zeile darüber
      const px = Math.min(S.kopf, Math.floor(R.bw / mess(T.titel, wF)));
      teil("angabe", "klein", [T.angabe], S.duenn, GEWICHT.klein, kx, yF - ZEILE * S.kopf, 1, zeit(Z.angabe));
      teil("titel", "fett", [T.titel], px, wF, kx - RAND.fett * px, yF, 1, zeit(Z.titel));
    }
    lesen("text", T.text, yT, zeit(Z.text));
  }
  for (const t of teile) { t.breite = Math.max(...t.zeilen.map(z => mess(z, t.wt))) * t.px; t.bild = [t.x, t.y0 - .76 * t.px, t.x + t.breite, t.y + .24 * t.px]; }
  return teile;
}
// Wortlaut, den die Schrift eines Halts tragen muss (die Szene prüft ihn gegen die gesetzten Zeilen)
export const WORTLAUT = nm => nm === "staffelei" ? { satz1: TEXTE.leistung.satz1, satz2: TEXTE.leistung.satz2 } : { angabe: TEXTE[nm].angabe, titel: TEXTE[nm].titel, text: TEXTE[nm].text };

function halt(f, nm, G, mess) {
  const S = SCHRIFT[f], mitte = [0, (G.yTaf + G.RY) / 2, (G.zKl + G.zTaf) / 2], lo = [-G.SW / 2, G.RY, G.zKl];
  // Tafel durch die Mitte der Tafeln auf der Staffelei: die Schrift steht in der Tiefe des Blatts über und neben ihm.
  // Breitbild: Blickpunkt so, dass die linke obere Ecke der Tafeln am Bildpunkt ecke steht (der Blickpunkt wandert in der Bildebene, wenige Schritte genügen)
  const K0 = KAM[f][nm]; let kam, T;
  if (K0.ziel) { kam = kamera(f, K0); T = tafel(f, kam, mitte); }
  else {
    let ziel = mitte.slice();
    for (let i = 0; i < 6; i++) { kam = kamera(f, { ...K0, ziel }); T = tafel(f, kam, mitte); const p = T.bild(lo), q = FENSTER[f].h / (2 * p[2] * Math.tan(FOV[f] / 2 * RAD)); ziel = add3(add3(ziel, kam.X, (p[0] - K0.ecke[0]) / q), kam.Y, (K0.ecke[1] - p[1]) / q); }
    kam = kamera(f, { ...K0, ziel: ziel.map(v => +v.toFixed(3)) }); T = tafel(f, kam, mitte);
  }
  const ecke = [lo, [-G.SW / 2, G.yTaf, G.zTaf], [G.SW / 2, G.RY, G.zKl], [G.SW / 2, G.yTaf, G.zTaf]].map(T.bild);
  const kante = Math.min(ecke[0][0], ecke[1][0]), fenster = [T.bild([G.O0, G.S1, G.ZW]), T.bild([G.O1, G.S0, G.ZW])], wandEnde = Math.max(T.bild([G.WX0, G.WH, G.ZW])[0], T.bild([G.WX0, 0, G.ZW])[0]);
  const R = { bx: ecke[0][0], by: ecke[0][1], bw: ecke[2][0] - ecke[0][0], wx: fenster[0][0], breite: S.luecke !== undefined ? Math.min(S.breite, Math.floor(kante - S.luecke - S.x)) : S.breite };
  const teile = setzen(f, nm, R, mess);
  for (const t of teile) { t.e = t.px / T.ppu; t.B = T.punkt(t.x, t.y); }
  // Umgrenzung der Schrift im Raum (für Bogen, Insel und Motiv)
  const pts = teile.flatMap(t => [[t.bild[0], t.bild[1]], [t.bild[2], t.bild[1]], [t.bild[0], t.bild[3]], [t.bild[2], t.bild[3]]].map(([px, py]) => T.punkt(px, py)));
  const ext = { x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])), z0: Math.min(...pts.map(p => p[2])), z1: Math.max(...pts.map(p => p[2])) };
  return { name: nm, kam, tafel: T, teile, ext, raster: R, kante, wandEnde, fenster: [fenster[0][0], fenster[0][1], fenster[1][0], fenster[1][1]],
    tafelBild: [Math.min(ecke[0][0], ecke[1][0]), Math.min(ecke[0][1], ecke[2][1]), Math.max(ecke[2][0], ecke[3][0]), Math.max(ecke[1][1], ecke[3][1])],
    bild: [Math.min(...teile.map(t => t.bild[0])), Math.min(...teile.map(t => t.bild[1])), Math.max(...teile.map(t => t.bild[2])), Math.max(...teile.map(t => t.bild[3]))] };
}

// ---------- Bildfläche je Werktafel und Fläche der Skizze auf dem Deckblatt (Tafelkoordinaten: u von links, v von der Klemme nach unten) ----------
// Die Tafel trägt keine Schrift mehr: das Bild steht mittig im Rand M, so groß wie sein Seitenverhältnis es zulässt; die Skizze des Baums steht mittig auf dem Deckblatt.
export function bildflaeche(f, id) {
  const { SW, SH, M } = TAFEL_MASS[f], ar = IAR[id], w = Math.min(SW - 2 * M, (SH - 2 * M) * ar), h = w / ar;
  return { id, u: (SW - w) / 2, v: (SH - h) / 2, w, h, zeichen: TEXTE[id].zeichen };
}
export const skizzenflaeche = f => { const { SW, SH, M } = TAFEL_MASS[f]; return [M, M, SW - M, SH - M]; };

export function masse(f, mess = schaetzen) {
  const G = lage(f), halte = {}, boxen = {};
  for (const nm of HALTE) halte[nm] = halt(f, nm, G, mess);
  const tx0 = Math.min(...HALTE.map(nm => halte[nm].ext.x0)), tz0 = Math.min(...HALTE.map(nm => halte[nm].ext.z0)), tz1 = Math.max(...HALTE.map(nm => halte[nm].ext.z1)), ty1 = Math.max(...HALTE.map(nm => halte[nm].ext.y1));
  // Motive der Halte (Modelle wie werkzeug/haltepunkte/gestaltung.mjs STAF und ERST, dazu die Schrift)
  const STAF = [[-G.SW / 2 - .1, f === "n" ? 0 : 1.0, -1.0], [G.SW / 2 + .06, G.RY + .16, 2.1]], ERST = f === "n" ? STAF : [[-2.3, 0, -2.4], [5.35, 5.0, 2.1]];
  for (const nm of HALTE) { const m = nm === "staffelei" ? ERST : STAF, x = halte[nm].ext; boxen[nm] = [[Math.min(m[0][0], x.x0), m[0][1], Math.min(m[0][2], x.z0)], [Math.max(m[1][0], x.x1), Math.max(m[1][1], x.y1), Math.max(m[1][2], x.z1)]]; }
  // Bogen wie staffelei.js (BX0, BX1, BZ0, BZ1), links so weit, dass er unter der Schriftspalte liegt
  const BZ0 = Math.min(G.ZR - G.LEGL, G.ZW - G.WH - G.WT, G.ZT - G.TOPY) - .8;
  const sheet = { x0: Math.min(-6.4, tx0 - 1, G.WX0 - .7), x1: 7.4, z0: BZ0, z1: f === "n" ? 7.4 : 6.6 };
  // Inhalt, wie ihn kern.js contentRect etwa misst (Teile in allen Bauzuständen und alle Drucke): Wand und Baum liegen vor dem Aufstehen flach nach hinten, die Überschrift steht vorn
  const inhalt = { x0: Math.min(G.WX0 - G.WT, tx0), x1: G.WX1 + G.WT, z0: Math.min(G.ZT - G.TOPY, G.ZW - G.WH - G.WT, tz0), z1: Math.max(G.KOPF_Z + .3, tz1) };
  return { f, G, halte, boxen, sheet, inhalt, top: Math.max(G.WH, ty1) };
}

// ---------- Tron-Weg des Punktes: Wegpunkte (tron.js rechnet die Linie; nur achsparallele Geraden und Viertelkreise) ----------
// Unverändert staffelei.js (WEG): vom Eingang der Insel als Treppe (Zierfigur) vor die Staffelei, links neben der Ablage senkrecht hinauf (Halt staffelei am linken Ende der Ablage), auf der Ablage vor
// den Tafeln von Halt zu Halt nach rechts, rechts hinunter, eine Zacke (Zierfigur), dann nach rechts und nach hinten zum Ausgang der Insel. Marken: eingang, staffelei, novum, audi, plakat, ende.
// Mit der großen Insel der ersten Runde liegen Eingang und Ausgang weit außen: die geraden Stücke am Anfang und am Ende sind entsprechend länger.
export function weg(f, out, inn, M = masse(f)) {
  const G = M.G, N = G.N, { c0, zL, yL, xL, xR, xSt } = G, RB0 = .5, RS = .3, RH = .15, RK = .1;
  const w = (x, y, z, q = {}) => ({ p: [x, y + 0, z], ...q });
  const zA = N ? 4.4 : 4.2, s1 = N ? -3.2 : -3.6, s2 = N ? -2.5 : -2.8, zS = zA - .9;
  const A = [w(inn[0], c0, inn[1], { name: "eingang" })];
  // Liegt der Eingang nicht links der Treppe, läuft der Punkt erst vorn nach links
  let xE = inn[0];
  if (inn[0] > s1 - 2 * RB0 - .05) { xE = s1 - 2 * RB0 - .6; A.push(w(xE, c0, inn[1], { r: RB0 })); }
  A.push(w(xE, c0, zA, { r: RB0 }), w(s1, c0, zA, { r: RS }), w(s1, c0, zS, { r: RS }), w(s2, c0, zS, { r: RS }), w(s2, c0, zL, { r: RS }),
    w(xL, c0, zL, { r: RH }), w(xL, yL, zL, { r: RK }), w(xL + .3, yL, zL, { name: "staffelei" }),
    w(xSt[0], yL, zL, { name: "novum" }), w(xSt[1], yL, zL, { name: "audi" }), w(xSt[2], yL, zL, { name: "plakat" }), w(xR, yL, zL, { r: RK }), w(xR, c0, zL, { r: RH }));
  // Ausgang: Zacke (Zierfigur), dann rechts an der Wand vorbei nach hinten zum Ausgang der Insel
  const z1 = N ? 2.7 : 2.6, x1 = N ? 2.0 : 2.5, x2 = N ? 2.8 : 3.4, xW = Math.max(out[0], G.WX1 + .8), zJ = G.ZW - G.WT - 1.3;
  const B = [w(x1, c0, zL, { r: RS }), w(x1, c0, z1, { r: RS }), w(x2, c0, z1, { r: RS }), w(x2, c0, zL, { r: RS }), w(xW, c0, zL, { r: RB0 })];
  if (Math.abs(xW - out[0]) > 1.05) B.push(w(xW, c0, zJ, { r: RB0 }), w(out[0], c0, zJ, { r: RB0 }));
  else if (Math.abs(xW - out[0]) > 1e-6) { B.pop(); B.push(w(out[0], c0, zL, { r: RB0 })); }
  B.push(w(out[0], c0, out[1], { name: "ende" }));
  return [...A, ...B];
}

// ---------- Insel (stationen.js) ----------
// Unverändert die Werte der ersten Runde (dort aus vier Plakaten nebeneinander gerechnet, Inhalt rund 50 breit; Schleife und Blatt in stationen.js stehen darauf). Die Szene der zweiten Runde ist
// viel kleiner (die alte Insel hatte R 15,5, door −6,9 / 7,75): kern.js legt die Mitte der Scheibe in die Mitte des Inhalts (+ ctr), Eingang und Ausgang liegen dadurch weit links vorn und
// weit rechts hinten, der Tron-Weg nimmt beide entgegen (weg oben).
export const INSEL = { R: 30.5, d: { door: [-27.74, 26.28], ctr: [0, 1.25] }, n: { door: [-10.73, 10.63], ctr: [0, -15.96] } };
// Wo Eingang und Ausgang nach dieser Rechnung liegen (Schätzung des Inhalts, kern.js misst genau): für Rechenskripte und die Anzeige im Rezept
export function inselLage(f, M = masse(f)) {
  const c = M.inhalt, I = INSEL[f], R = INSEL.R, cx = (c.x0 + c.x1) / 2 + I.ctr[0], cz = (c.z0 + c.z1) / 2 + I.ctr[1];
  const far = Math.max(...[[c.x0 - PAD, c.z0 - PAD], [c.x0 - PAD, c.z1 + PAD], [c.x1 + PAD, c.z0 - PAD], [c.x1 + PAD, c.z1 + PAD]].map(([x, z]) => Math.hypot(x - cx, z - cz)));
  return { cx, cz, far, R, inn: [cx + I.door[0], cz + Math.sqrt(R * R - I.door[0] ** 2)], out: [cx + I.door[1], cz - Math.sqrt(R * R - I.door[1] ** 2)] };
}
