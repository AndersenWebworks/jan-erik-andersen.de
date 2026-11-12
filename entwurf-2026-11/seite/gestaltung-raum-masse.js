// Stellgrößen und Maße der Raumfassung der Szene gestaltung (12.11.2026; Szene: gestaltung-raum.js, Rezept: werkzeug/haltepunkte/gestaltung-raum.mjs, Muster: neuewebsite-raum-masse.js).
// Reine Daten und Rechnung ohne three.js, ohne DOM und ohne Schrift: Szene, Rezept (Kamera) und stationen.js (Insel) rechnen dieselben Zahlen.
//
// So ändern: eine Zahl in P oder PLAKAT (unten) ändern, dann im Seitenordner
//   node werkzeug/haltepunkte-bauen.mjs gestaltung --rezept werkzeug/haltepunkte/gestaltung-raum.mjs --aus haltepunkte/gestaltung-raum.js --ohne-register
// und die Seite neu laden. Lage, Staffelung, Kamera und Insel folgen den Zahlen. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0.
//
// Vier Plakate nebeneinander in x, je eines für einen Inhaltshalt (staffelei, novum, audi, plakat), jedes eine eigene typografische Idee:
//   staffelei  Leistungssatz: „Entwurf“ hauchdünn (100) und weit hinten, „Umsetzung“ sehr fett (900) und nah; der Rest des Satzes und Satz 2 klein davor. Das Gewicht erzählt den Satz:
//              der Entwurf ist die dünne Linie, die Umsetzung das Gebaute, beides aus einer Hand.
//   novum      Das Cover steht als Druck auf Papier links auf dem Boden, „NOVUM“ fett weit dahinter (der Anfang, weit weg), Angabe und Satz rechts davor.
//   audi       Das Motiv quer rechts, „100“ fett links, „Jahre Audi“ dünn daneben, Angabe und Satz in der linken Spalte.
//   plakat     Das Plakat hochkant rechts, „Take the“ / „Gloves Off“ fett in zwei Tiefen links, Angabe und Satz darunter.
// Wie im Muster: Jedes Teil ist eine ebene Fläche senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt). Stehende Teile (Lettern, K.word) und die Drucke der Arbeiten
// stehen mit der Unterkante auf dem Boden, ihre Tiefe folgt aus der Plakatzeile; freie Teile (K.print) schweben in der Tiefe k · tiefe davor. Am Halt fügt sich alles für die Kamera zum Plakat,
// unterwegs schieben sich die Teile gegeneinander. Einpassen ins Bezugsfenster: FENSTER, FREI, plakatFit() wie im Muster (zwei Drittel der Bildbreite, zwischen Kopfleiste und ruhigem Rand).
// Die rote Linie jedes Plakats (linie.y) liegt in z 0: der Weg des Punktes läuft in +x durch alle vier Plakate; was auf dem Boden steht, steht dahinter.
import { TEXTE } from "./inhalt/gestaltung.js";

// ---------- Stellgrößen ----------
// el: Kamerahöhe in Grad. tiefe: Abstand der Haltekamera zur Ankerzeile (Welteinheiten) = Maßstab der Szene (kleiner als im Muster: keine Geräte, die Insel bleibt klein).
// versatz: zusätzlicher Versatz der Plakatmitte gegen die Bildmitte (halbe Bildhöhen). gruppe: kleinster freier Abstand zwischen zwei Plakaten (Welt); der wirksame Abstand folgt aus der Sicht:
// kein Teil eines Nachbarplakats steht am Halt im Bezugsfenster (masse(), lageRechnen). einRand: Eingang links neben dem Bildrand des ersten Plakats.
export const P = {
  d: { el: 28, plakat: { tiefe: 12, versatz: 0, gruppe: 2.4, einRand: 1.2 } },
  n: { el: 30, plakat: { tiefe: 10.5, versatz: 0, gruppe: 2.0, einRand: 1.2 } }
};
export const FOV = { d: 32, n: 44 };
// Bezugsfenster (CSS-px): Breitbild das Fenster aus dem Foto von Erik (11.11.2026, Seitenverhältnis 1,845), hochkant ein Handy (wie das Muster)
export const FENSTER = { d: { w: 2450, h: 1328 }, n: { w: 390, h: 844 } };
// Freie Höhe im Bezugsfenster (oben Kopfleiste, unten ruhiger Rand .rand), Anteil der Bildbreite (fMax .66: rund zwei Drittel, fMin: nie schmaler)
export const FREI = { d: { oben: 68, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
export const BASIS = .28;          // Grundlinie stehender Lettern über dem Scharnier in Schrifthöhen (K.word base; Unterlänge von g rund .22 em bleibt über dem Bogen)
export const ZUGANG = 9;           // Eingang der Insel mindestens so weit vor dem Weg des Punktes (z)
export const AUSGANG_RAND = 1.5;   // der Weg biegt so weit rechts hinter dem letzten Plakat nach hinten ab
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
// Bogen reicht mindestens so weit nach hinten (z): an den Werkhalten steht die Kamera höher als am ersten, die hintere Kante des Bogens läge sonst im Bild genau an der Oberkante der Titel
// (angesehen 12.11.2026); so liegt die Kante als ruhiger Horizont darüber (ganz aus dem Bild erst ab rund 24, das machte die Insel unnötig groß)
const BOGEN_HINTEN = { d: 15, n: 12 };
const FUSS = .02;                  // Unterkante stehender Teile über dem Boden
const RAD = Math.PI / 180;
const CAP = .73, DESC = .25;       // Versalhöhe und Unterlänge in em (Inter, für Ober- und Unterkante eines Teils)

// ---------- Bauplan (Bauzustand b) ----------
// eingang 0, staffelei .3, novum .5, audi .7, plakat .9, ausgang .9. Fahrt zum Halt staffelei: „Entwurf“ und „Umsetzung“ stehen auf (titel), dazu entstehen schon die drei Drucke der Arbeiten
// (BILD_FRUEH) und bleiben stehen; das Ereignis am Halt blendet „und“ mit dem Rest von Satz 1, dann Satz 2 ein. Fahrt zu einem Werkhalt: der Titel stellt sich auf; Ereignis: Angabe, dann Satz.
export const BAU = { eingang: 0, staffelei: .3, novum: .5, audi: .7, plakat: .9, ausgang: .9 };
export const ORD = ["eingang", "staffelei", "novum", "audi", "plakat", "ausgang"];
export const HALTE = ["staffelei", "novum", "audi", "plakat"];
export const FAHRT_BAU = { staffelei: .22, werk: .12 };
export const EREIGNIS_SEK = { staffelei: 2.0, werk: 1.4 };
export const FAHRT_SEK = [3.2, 3, 2.6, 2.6, 2];                    // eingang → staffelei → novum → audi → plakat → ausgang
export const BILD_FRUEH = { ab: .03, schritt: .03, d: .05 };     // Drucke der Arbeiten (novum, audi, plakat) in der Fahrt zum ersten Halt, gestaffelt
// Zeitfenster in b für den Halt k (0 … 3): titel (Aufstehen der Lettern in der Fahrt), slots (Einblenden im Ereignis, nacheinander)
export function fensterHalt(k) {
  const name = HALTE[k], p0 = BAU[ORD[k]], p = BAU[name], fb = k ? FAHRT_BAU.werk : FAHRT_BAU.staffelei, b1 = p0 + fb, e = p - b1, n = 2;
  return { titel: k ? { t0: p0 + .03, d: .06 } : { t0: .03, d: .1 }, slots: [0, 1].map(i => ({ on: b1 + e * i / n + .003, fade: e / n * .8 })) };
}
export const bildFenster = i => { const g = BILD_FRUEH.ab + BILD_FRUEH.schritt * i; return { on: g, fade: BILD_FRUEH.d }; };

// ---------- Plakate ----------
// Maße in Prozent der Plakatbreite (Breite 100, Höhe h): x linke Kante, y Grundlinie(n) (bild: Oberkante), s Schriftgröße, wt Gewicht, lh Zeilenabstand in Schrifthöhen, zeilen von Hand gesetzt,
// em Breite der breitesten Zeile in em (Inter, opsz 32, Vorschubsumme ohne Kerning, fontTools; obere Grenze). key: Textstelle (Wortlaut: die Zeilen aller Teile eines key ergeben zusammen den Text),
// slot: −1 = steht in der Fahrt auf, 0/1 = Ereignisfenster am Halt. tiefe: null = steht auf dem Boden (Tiefe aus der letzten Zeile bzw. der Unterkante), Zahl = Anteil an P.plakat.tiefe (schwebt).
// bild: Druck der Arbeit (art "bild"): w Breite samt Papierrand (PASSE je Seite, Anteil an w), das Bild darin im Seitenverhältnis IAR; steht auf dem Boden (tiefe null), kommt früh (BILD_FRUEH).
// anker: Plakatzeile in der Tiefe tiefe (Breitbild: Grundlinie der fetten Zeile bzw. Unterkante der Arbeit); linie: rote Linie (Weg des Punktes, z 0), x1 Mitte des Punktes am Halt.
export const IAR = { novum: 1109 / 1600, audi: 1600 / 1130, plakat: 1109 / 1600 };
export const PASSE = .03;
const H_D = 100 * 9 / 16, H_N = 100 * 844 / 390;
const bild = (id, x, y, w) => ({ id, art: "bild", x, y, w, h: (w * (1 - 2 * PASSE)) / IAR[id] + 2 * PASSE * w, tiefe: null, slot: -2 });
const T = (id, key, slot, o) => ({ id, art: "text", key, slot, hi: (o.s >= 7 ? 3 : 2), ...o });
export const PLAKAT = {
  d: {
    staffelei: {
      h: H_D, anker: 30.5, linie: { y: 35.2, x0: 6, x1: 94 },
      teile: [
        T("entwurf", "satz1", -1, { tiefe: null, zeilen: ["Entwurf"], em: 3.052, x: 6, y: [16.5], s: 14, wt: 100 }),
        T("und", "satz1", 0, { tiefe: .66, zeilen: ["und"], em: 1.612, x: 50.7, y: [16.5], s: 2.8, wt: 200 }),
        T("umsetzung", "satz1", -1, { tiefe: null, zeilen: ["Umsetzung"], em: 5.608, x: 5.6, y: [30.5], s: 12, wt: 900 }),
        T("rest", "satz1", 0, { tiefe: .46, zeilen: ["bekommen Sie von mir", "aus einer Hand."], em: 9.497, x: 6.3, y: [38.2, 41.7], s: 2.7, wt: 200, lh: 3.5 / 2.7 }),
        T("satz2", "satz2", 1, { tiefe: .56, zeilen: ["Was ich Ihnen vorher zeige,", "steht hinterher genau so im Netz."], em: 13.537, x: 55, y: [45.2, 48.7], s: 2.7, wt: 200, lh: 3.5 / 2.7 })
      ]
    },
    novum: {
      h: H_D, anker: 48.8, linie: { y: 51.6, x0: 6, x1: 94 },
      teile: [
        bild("novum", 6, 5.5, 30),
        T("titel", "titel", -1, { tiefe: null, zeilen: ["NOVUM"], em: 3.864, x: 41, y: [12.6], s: 9.5, wt: 900 }),           // Versalhöhe auf der Oberkante des Covers
        T("angabe", "angabe", 0, { tiefe: .64, zeilen: ["Cover, 2008"], em: 5.172, x: 41.4, y: [17.6], s: 2.8, wt: 200 }),
        T("text", "text", 1, { tiefe: .46, zeilen: ["Angefangen hat es mit Print: Das Designmagazin", "NOVUM ließ Studierende je einen Buchstaben als", "Titel gestalten. Mein C lag gedruckt am Kiosk."], em: 21.098, x: 41.4, y: [26.4, 29.5, 32.6], s: 2.3, wt: 200, lh: 3.1 / 2.3 })
      ]
    },
    audi: {
      h: H_D, anker: 48.8, linie: { y: 51.6, x0: 6, x1: 94 },
      teile: [
        bild("audi", 50.5, 48.8 - ((43.5 * (1 - 2 * PASSE)) / IAR.audi + 2 * PASSE * 43.5), 43.5),
        T("titel1", "titel", -1, { tiefe: null, zeilen: ["100"], em: 1.776, x: 5.4, y: [15.5], s: 13, wt: 900 }),
        T("titel2", "titel", -1, { tiefe: .66, zeilen: ["Jahre Audi"], em: 4.443, x: 6, y: [21.1], s: 4.6, wt: 200 }),
        T("angabe", "angabe", 0, { tiefe: .58, zeilen: ["Motiv 1940er, 2009"], em: 8.025, x: 6.2, y: [25.9], s: 2.8, wt: 200 }),
        T("text", "text", 1, { tiefe: .46, zeilen: ["Zum Jubiläum „100 Jahre Audi“", "ließ Audi Hamburg uns Studierende", "zehn Epochen der Firmengeschichte", "gestalten. Von über 120 Arbeiten wurde", "mein Motiv für die 1940er ausgezeichnet."], em: 17.627, x: 6.2, y: [31.5, 34.6, 37.7, 40.8, 43.9], s: 2.3, wt: 200, lh: 3.1 / 2.3 })
      ]
    },
    plakat: {
      h: H_D, anker: 48.8, linie: { y: 51.6, x0: 6, x1: 94 },
      teile: [
        bild("plakat", 65, 48.8 - ((29 * (1 - 2 * PASSE)) / IAR.plakat + 2 * PASSE * 29), 29),
        T("titel1", "titel", -1, { tiefe: null, zeilen: ["Take the"], em: 4.212, x: 5.6, y: [14.5], s: 8, wt: 900 }),
        T("titel2", "titel", -1, { tiefe: null, zeilen: ["Gloves Off"], em: 5.14, x: 5.6, y: [23.0], s: 8, wt: 900 }),
        T("angabe", "angabe", 0, { tiefe: .64, zeilen: ["Logo und Styleguide, ehrenamtlich"], em: 14.3, x: 6.2, y: [28.5], s: 2.8, wt: 200 }),
        T("text", "text", 1, { tiefe: .46, zeilen: ["Heute entwerfe ich ganze Erscheinungsbilder. Für das", "Musiktheaterstück „Take the Gloves Off“ habe ich", "Logo und Styleguide entworfen, ehrenamtlich."], em: 24.045, x: 6.2, y: [35.0, 38.1, 41.2], s: 2.3, wt: 200, lh: 3.1 / 2.3 })
      ]
    }
  },
  n: {
    staffelei: {
      h: H_N, anker: 46, linie: { y: 51.2, x0: 7, x1: 93 },
      teile: [
        T("entwurf", "satz1", -1, { tiefe: null, zeilen: ["Entwurf"], em: 3.052, x: 7, y: [26], s: 20, wt: 100 }),
        T("und", "satz1", 0, { tiefe: .66, zeilen: ["und"], em: 1.612, x: 71, y: [26], s: 4.6, wt: 200 }),
        T("umsetzung", "satz1", -1, { tiefe: null, zeilen: ["Umsetzung"], em: 5.608, x: 6, y: [46], s: 15.5, wt: 900 }),
        T("rest", "satz1", 0, { tiefe: .46, zeilen: ["bekommen Sie von mir", "aus einer Hand."], em: 9.497, x: 7.4, y: [58, 64], s: 4.6, wt: 200, lh: 6 / 4.6 }),
        T("satz2", "satz2", 1, { tiefe: .56, zeilen: ["Was ich Ihnen vorher zeige,", "steht hinterher genau so im Netz."], em: 13.537, x: 7.4, y: [76, 82], s: 4.6, wt: 200, lh: 6 / 4.6 })
      ]
    },
    novum: {
      h: H_N, anker: 99.4, linie: { y: 157.5, x0: 7, x1: 93 },
      teile: [
        bild("novum", 19, 10, 62),
        T("titel", "titel", -1, { tiefe: null, zeilen: ["NOVUM"], em: 3.864, x: 7, y: [117], s: 14, wt: 900 }),
        T("angabe", "angabe", 0, { tiefe: .64, zeilen: ["Cover, 2008"], em: 5.172, x: 7.4, y: [124.5], s: 4.6, wt: 200 }),
        T("text", "text", 1, { tiefe: .46, zeilen: ["Angefangen hat es mit Print: Das", "Designmagazin NOVUM ließ Studierende", "je einen Buchstaben als Titel gestalten.", "Mein C lag gedruckt am Kiosk."], em: 17.743, x: 7.4, y: [133, 139, 145, 151], s: 4.2, wt: 200, lh: 6 / 4.2 })
      ]
    },
    audi: {
      h: H_N, anker: 70.7, linie: { y: 141.5, x0: 7, x1: 93 },
      teile: [
        bild("audi", 7, 10, 86),
        T("titel1", "titel", -1, { tiefe: null, zeilen: ["100"], em: 1.776, x: 6, y: [93], s: 17, wt: 900 }),
        T("titel2", "titel", -1, { tiefe: .66, zeilen: ["Jahre Audi"], em: 4.443, x: 39, y: [93], s: 7, wt: 200 }),
        T("angabe", "angabe", 0, { tiefe: .58, zeilen: ["Motiv 1940er, 2009"], em: 8.025, x: 7.4, y: [101], s: 4.6, wt: 200 }),
        T("text", "text", 1, { tiefe: .46, zeilen: ["Zum Jubiläum „100 Jahre Audi“ ließ", "Audi Hamburg uns Studierende zehn Epochen", "der Firmengeschichte gestalten. Von über 120", "Arbeiten wurde mein Motiv für die 1940er", "ausgezeichnet."], em: 19.624, x: 7.4, y: [111, 117, 123, 129, 135], s: 4.2, wt: 200, lh: 6 / 4.2 })
      ]
    },
    plakat: {
      h: H_N, anker: 90.8, linie: { y: 154.5, x0: 7, x1: 93 },
      teile: [
        bild("plakat", 22, 10, 56),
        T("titel1", "titel", -1, { tiefe: null, zeilen: ["Take the"], em: 4.212, x: 6, y: [103], s: 10, wt: 900 }),
        T("titel2", "titel", -1, { tiefe: null, zeilen: ["Gloves Off"], em: 5.14, x: 6, y: [113.5], s: 10, wt: 900 }),
        T("angabe", "angabe", 0, { tiefe: .64, zeilen: ["Logo und Styleguide, ehrenamtlich"], em: 14.3, x: 7.4, y: [120.5], s: 4.6, wt: 200 }),
        T("text", "text", 1, { tiefe: .46, zeilen: ["Heute entwerfe ich ganze Erscheinungsbilder.", "Für das Musiktheaterstück „Take the", "Gloves Off“ habe ich Logo und Styleguide", "entworfen, ehrenamtlich."], em: 18.915, x: 7.4, y: [130, 136, 142, 148], s: 4.2, wt: 200, lh: 6 / 4.2 })
      ]
    }
  }
};
// Wortlaut je Halt: key → Text aus inhalt/gestaltung.js (TEXTE-ABNAHME-2026-11.md, wörtlich). Die Szene prüft, dass die gesetzten Zeilen ihn ergeben.
export const WORTLAUT = {
  staffelei: { satz1: TEXTE.leistung.satz1, satz2: TEXTE.leistung.satz2 },
  novum: { titel: TEXTE.novum.titel, angabe: TEXTE.novum.angabe, text: TEXTE.novum.text },
  audi: { titel: TEXTE.audi.titel, angabe: TEXTE.audi.angabe, text: TEXTE.audi.text },
  plakat: { titel: TEXTE.plakat.titel, angabe: TEXTE.plakat.angabe, text: TEXTE.plakat.text }
};
// Ober- und Unterkante eines Teils in Plakatzeilen
const oben = t => t.art === "bild" ? t.y : t.y[0] - CAP * t.s, unten = t => t.art === "bild" ? t.y + t.h : t.y[t.y.length - 1] + DESC * t.s;
const inhaltVon = PL => ({ y0: Math.min(...PL.teile.map(oben)), y1: Math.max(...PL.teile.map(unten)) });

// ---------- Einpassen (wie im Muster): breite = Anteil der Bildbreite, A = Seitenverhältnis des Plakats in Bildhöhen, versatz der Plakatmitte gegen die Bildmitte ----------
export function plakatFit(f, name) {
  const Fe = FENSTER[f], Fr = FREI[f], PL = PLAKAT[f][name], Aw = Fe.w / Fe.h, inh = inhaltVon(PL);
  const C = inh.y1 - inh.y0, frei = Fe.h - Fr.oben - Fr.unten;
  const breite = Math.min(Fr.fMax || 1, Math.max(Fr.fMin, Math.min(1, frei / (C / 100 * Fe.w)))), A = Aw * breite;
  const cpx = C / 100 * breite * Fe.w, obenPx = Fr.oben + Math.max(0, (frei - cpx) / 2);
  const vMitte = 1 - 2 * (obenPx + cpx / 2) / Fe.h;
  return { breite, A, versatz: vMitte + ((inh.y0 + inh.y1) / 2 - PL.h / 2) * A / 50, obenPx, untenPx: Fe.h - obenPx - cpx, inhalt: inh };
}
// Plakat im Raum: Kamera bei (0, h, cz) blickt unter el nach unten (fwd = (0, −sin el, −cos el), up = (0, cos el, −sin el)); Zeile py steht im Bild bei vv(py); ein Punkt (px, py) auf einer Fläche
// in der Tiefe d liegt bei x = (px − 50)/50 · d · th, y = h − d · nenn(py), z = cz − d · (cos el + vv · tv · sin el). Stehende Teile und Drucke: d so, dass die Unterkante auf dem Boden steht.
function plakatBauen(f, name) {
  const Q = P[f], pl = Q.plakat, PL = PLAKAT[f][name], fit = plakatFit(f, name), A = fit.A;
  const tv = Math.tan(FOV[f] / 2 * RAD), th = tv * A;
  const el = Q.el * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el);
  const vv = py => pl.versatz + fit.versatz - (py - PL.h / 2) * A / 50;
  const nenn = py => se - vv(py) * tv * ce;
  const h = pl.tiefe * nenn(PL.anker);                                                        // Kamerahöhe: die Ankerzeile liegt in der Tiefe tiefe auf dem Boden
  const cz = h * (ce + vv(PL.linie.y) * tv * se) / nenn(PL.linie.y);                           // Fußpunkt der Kamera so, dass die rote Linie bei z 0 auf dem Boden liegt
  const xW = (px, d) => (px - 50) / 50 * d * th, yW = (py, d) => h - d * nenn(py), zW = (py, d) => cz - d * (ce + vv(py) * tv * se);
  const X = [1, 0, 0], Y = [0, ce, -se];
  const ext = { x0: 1e9, x1: -1e9, y1: 0, z0: 1e9, z1: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  const teile = PL.teile.map(def => {
    const t = { ...def };
    if (def.art === "bild") {
      const yb = def.y + def.h, d = (h - FUSS) / nenn(yb);                                      // Unterkante auf dem Boden
      const k = d * th / 50; t.d = d; t.W = def.w * k; t.H = def.h * k; t.B = [xW(def.x, d), yW(yb, d), zW(yb, d)]; t.stehend = false;
      t.ecken = [[0, 0], [t.W, 0], [t.W, t.H], [0, t.H]];
    } else {
      // stehend: Tiefe so, dass die Grundlinie der letzten Zeile BASIS · e über dem Boden liegt (Unterlängen bleiben über dem Bogen, Erik 10.11.2026: kein g im Boden); e wächst mit d, darum aufgelöst
      const n = def.zeilen.length, yl = def.y[n - 1], d = def.tiefe == null ? (h - FUSS) / (nenn(yl) + BASIS * def.s * th / 50) : def.tiefe * pl.tiefe;
      const e = def.s * d * th / 50;
      Object.assign(t, { d, e, n, stehend: def.tiefe == null, B: [xW(def.x, d), yW(yl, d), zW(yl, d)] });            // B: linker Punkt der Grundlinie der letzten Zeile
      if (t.stehend) { t.zb = t.B[2] + t.B[1] * te; t.base = t.B[1] / ce; }                   // Scharnier am Boden (z) und Grundlinie darüber, auf der geneigten Fläche gemessen
      const pitch = (def.lh || 1) * e, w = def.em * e; t.W = w;
      t.ecken = [[0, -DESC * e], [w, -DESC * e], [w, (n - 1) * pitch + .8 * e], [0, (n - 1) * pitch + .8 * e]];
    }
    for (const [a, b] of t.ecken) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
    // Prüfung: nichts unter dem Boden (freie Teile schweben davor; stehende Lettern hängen am Scharnier auf dem Boden, ihre Unterlänge bleibt über ihm)
    const yMin = t.stehend ? t.base - DESC * t.e : Math.min(...t.ecken.map(([a, b]) => t.B[1] + Y[1] * b));
    if (yMin < -1e-3) console.warn(`[gestaltung-raum-masse] ${f} ${name} ${t.id}: Unterkante ${yMin.toFixed(2)} unter dem Boden; tiefe (Anteil) kleiner wählen`);
    // Sicht am eigenen Halt: Teil in x innerhalb des Bezugsfensters
    const xr = Math.max(...t.ecken.map(([a]) => t.B[0] + a)), xl = Math.min(...t.ecken.map(([a]) => t.B[0] + a));
    t.xl = xl; t.xr = xr;
    return t;
  });
  // Weg des Punktes: Linie in z 0 (Tiefe dW), der Punkt steht am Halt am rechten Ende, die Linie kommt von links ins Bild
  const dW = h / nenn(PL.linie.y), xR = xW(PL.linie.x1, dW), xL = xW(PL.linie.x0, dW);
  const Aw = FENSTER[f].w / FENSTER[f].h;
  const einX = Math.min(-dW * tv * Aw - pl.einRand, ext.x0 - PAD - .4);
  const bildUnten = cz - h * (ce - tv * se) / (se + tv * ce);                                   // Boden am unteren Bildrand (z)
  nimm(xR, 0, 0);
  const L = pl.tiefe;
  return {
    name, fit, gx: 0, dot: xR, xL, einX, teile, h, cz, el: Q.el, ang: Math.PI / 2 - el, th, tv, Aw, bildUnten, dW,
    kam: { pos: [0, h, cz], ziel: [0, h - L * se, cz - L * ce], L, hx: L * th },                   // Haltekamera: Ort, Blickpunkt, halbe Bildbreite am Blickpunkt (Rezept)
    x0: ext.x0, x1: ext.x1, top: ext.y1, zMin: ext.z0, zMax: Math.max(ext.z1, 0)
  };
}

export function masse(f) {
  const N = f === "n", Q = P[f], plakate = HALTE.map(n => plakatBauen(f, n));
  // ----- Lage nebeneinander in x: der Punkt steht an jedem Halt bei gx + dot. Abstand so, dass am Halt kein Teil des Nachbarplakats im Bezugsfenster steht (halbe Fensterbreite in der Tiefe d:
  // d · tv · Aw; Rand .3), mindestens gruppe frei zwischen den Ausdehnungen -----
  const sicht = (W, d) => d * W.tv * W.Aw + .3;
  for (let k = 1; k < plakate.length; k++) {
    const A = plakate[k - 1], B = plakate[k];
    let gx = A.gx + A.x1 + Q.plakat.gruppe - B.x0;
    for (const t of B.teile) gx = Math.max(gx, A.gx + sicht(A, t.d) - t.xl);                     // Teile von B vom Halt A aus rechts außerhalb
    for (const t of A.teile) gx = Math.max(gx, A.gx + t.xr + sicht(B, t.d));                     // Teile von A vom Halt B aus links außerhalb
    B.gx = gx;
  }
  const inhalt = { x0: Math.min(...plakate.map(W => W.gx + W.x0)), x1: Math.max(...plakate.map(W => W.gx + W.x1)), z0: Math.min(...plakate.map(W => W.zMin)), z1: Math.max(...plakate.map(W => W.zMax)) };
  const boxen = Object.fromEntries(plakate.map(W => [W.name, [[W.gx + W.x0, 0, W.zMin - .05], [W.gx + W.x1, W.top + .05, W.zMax + .05]]]));
  const letzt = plakate[plakate.length - 1];
  return {
    N, Q, plakate, inhalt, boxen, dots: plakate.map(W => W.gx + W.dot), xExit: letzt.gx + letzt.x1 + AUSGANG_RAND,
    einX: plakate[0].gx + plakate[0].einX,
    zugang: Math.max(ZUGANG, inhalt.z1 + PAD + .5, Math.max(...plakate.map(W => W.bildUnten)) + 1.5),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: Math.min(inhalt.z0 - PAD - .6, -BOGEN_HINTEN[f]), z1: inhalt.z1 + PAD }, top: Math.max(...plakate.map(W => W.top))
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte so, dass der Eingang links neben dem Bildrand des ersten Plakats liegt und Inhalt samt Bogen beider Formate hineinpassen ----------
function inselFuer(f, R) {
  // Parzelle wie kern.js (cellOf): Inhalt samt Bogenanker (gestaltung-raum.js, zieht den Bogen bis sheet.z0) plus PAD
  const M = masse(f), c = M.inhalt, S = M.sheet, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = Math.min(c.z0, S.z0) - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 16; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80) };
})();
