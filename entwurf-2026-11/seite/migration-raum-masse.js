// Stellgrößen und Maße der Raumfassung der Szene migration (12.11.2026; Szene: migration-raum.js, Rezept: werkzeug/haltepunkte/migration-raum.mjs; Muster: neuewebsite-raum-masse.js).
// Reine Daten und Rechnung ohne three.js und ohne Browser: Szene, Rezept (Kamera) und stationen.js (Insel) rechnen dieselben Zahlen.
// So ändern: eine Zahl in P ändern, dann `node werkzeug/haltepunkte-bauen.mjs migration --rezept werkzeug/haltepunkte/migration-raum.mjs --aus haltepunkte/migration-raum.js --ohne-register`, Seite neu laden.
// Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0; alles andere steht dahinter (z < 0).
//
// Die Szene erzählt den Umzug vom alten zum neuen Stand, von links nach rechts am Weg des Punktes entlang:
//   Halt satz   Plakat „Modernisierung und Migration“ frei im Raum (PLAKAT, Rechnung wie das Muster): eine Titelzeile, die von hauchdünn (Modernisierung und) zu schwarz (Migration) kippt,
//               darunter zwei Listen in fetten Wörtern: links, was anders wird (anderes System, anderer Server, anderer Shop), rechts, was mitkommt (Ihre Inhalte, Ihre Adressen, alles, was
//               Google schon kennt), zuunterst dünn der Satz danach. Die rote Linie des Plakats ist der Weg des Punktes.
//   Halt alt    Textspalte links, rechts daneben der Röhrenmonitor aus Papier mit dem gedruckten Katalog im PDF-Betrachter (Umschlag, blättern, Zoom auf den Fehler).
//   Halt mit    zwischen den Geräten nur Schrift: die Stücke der Druckseite fliegen über die Schrift hinweg in den Onlinekatalog.
//   Halt neu    Flachbildschirm aus Papier mit dem Onlinekatalog links, Textspalte rechts.
// Jeder Lesetext beginnt mit einem Wortpaar aus seinen eigenen ersten Wörtern (LEAD: dünn über schwarz oder schwarz über dünn, stehende Lettern), der Rest steht als Fläche davor; die drei
// schwarzen Wörter sind Katalog, Abtippen, Onlinekatalog. Nichts ist umformuliert: Wortpaar + Rest = Text (Prüfung wortlaut in migration-raum.js).
import { TEXTE } from "./inhalt/migration.js";
// Entwurfsflächen der beiden Bildschirme (CSS-px), Kopie aus migration-schirme.js (ALT, NEU; dort nicht einführbar, weil die Datei bildschirm.js und damit das DOM lädt): nur das Seitenverhältnis zählt hier
const ALT = { d: { W: 470, H: 325 }, n: { W: 250, H: 268 } }, NEU = { d: { W: 520, H: 470 }, n: { W: 240, H: 521 } };

// ---------- Stellgrößen ----------
// Formate: d = Breitbild, n = hochkant. el: Kamerahöhe in Grad (Halt satz / Halte alt und neu / Halt mit). kamera: Bildanteil der Höhe, größte Breite, Versatz (Rezept, rahmen.mjs) für alt und neu, kameraMit für mit.
// plakat: tiefe Abstand der Haltekamera zur Ankerzeile („Migration“, steht auf dem Boden) = Maßstab der Gruppe; tiefen Tiefe der Ebenen als Anteil an tiefe (null = Grundlinie auf dem Boden); gruppeNach Abstand
//   zwischen Plakat und erster Gruppe; einRand Abstand des Eingangs links neben dem Bildrand.
// g: layout "neben" (Breitbild: Textspalte neben dem Gerät) | "vor" (hochkant: Gerät hinten, Lettern und Text davor in einer Spalte); titelE Schrifthöhe der Wortpaare; je Halt satzE / breite / zeilen (Höchstzahl;
//   die Szene meldet, wenn ein Text mehr braucht); spalt Abstand Gerät zur Textspalte; punkt Abstand des Weges zur Textfläche; gruppe Abstand zwischen Gruppen.
// vorn: Abstand der Gerätefront (Röhrenmonitor: Frontwand; Flachbildschirm: Vorderkante des Fußes) hinter der Textfläche (neben: das Gerät steht neben dem Text in der vorderen Reihe, groß im Bild).
// gruppe / gruppeNach so groß, dass an keinem Halt der Text eines Nachbarhalts in den Bildrand ragt (gerechnet: tmp/raum-migration/rahmen-check.mjs, nicht im Repo).
export const P = {
  d: {
    el: { plakat: 28, geraet: 24, mit: 21 }, kamera: { anteil: .82, maxBreite: .88, versatz: [0, .1] }, kameraMit: { anteil: .85, maxBreite: .94, versatz: [0, .08] },
    plakat: { tiefe: 18, versatz: 0, tiefen: { migration: null, modern: .8, links: .62, rechts: .5, schluss: null }, gruppeNach: 5, einRand: 1.2 },
    g: { layout: "neben", titelE: .6, text: { alt: { e: .22, breite: 6.6, zeilen: 5 }, mit: { e: .3, breite: 7.0, zeilen: 5 }, neu: { e: .22, breite: 6.6, zeilen: 5 } }, spalt: 2.3, punkt: 1.1, gruppe: 2.6, vorn: .4 }
  },
  n: {
    el: { plakat: 30, geraet: 28, mit: 28 }, kamera: { anteil: .82, maxBreite: .9, versatz: [0, .1] }, kameraMit: { anteil: .82, maxBreite: .9, versatz: [0, .1] },
    plakat: { tiefe: 14, versatz: 0, tiefen: { migration: null, modern: .82, links: .64, rechts: .5, schluss: null }, gruppeNach: 3, einRand: 1.2 },
    g: { layout: "vor", titelE: .42, text: { alt: { e: .24, breite: 4.1, zeilen: 10 }, mit: { e: .25, breite: 4.1, zeilen: 9 }, neu: { e: .24, breite: 4.1, zeilen: 10 } }, spalt: 0, punkt: 1, gruppe: 3, vorn: .4 }
  }
};
export const FOV = { d: 32, n: 44 };                                 // senkrechtes Blickfeld in Grad (kern.js fovOf, rahmen.mjs FOV)
// Bezugsfenster des Plakats (Halt satz) in CSS-px, wie das Muster: Breitbild das Fenster aus dem Foto von Erik (Seitenverhältnis 1,845), hochkant ein Handy
export const FENSTER = { d: { w: 2450, h: 1328 }, n: { w: 390, h: 844 } };
// Freie Höhe im Bezugsfenster (oben Kopfleiste, unten ruhiger Rand) und Breite des Plakats als Anteil der Bildbreite (fMax .66: rund zwei Drittel, wie das Muster)
export const FREI = { d: { oben: 68, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
export const SPALT = .35;          // Zuschlag zur Tiefenstaffel (Einheiten)
export const PERSP = 4;            // Grad, die für die Staffel von der Kamerahöhe abgezogen werden
export const BASIS = .2;           // Unterkante der Schrift über dem Boden in Schrifthöhen
// Wortpaare (LEAD) in Inter: Zeilenabstand lh in Schrifthöhen, Gewichte stehen je Zeile; der Rest des Textes in Gewicht satz
export const TITEL = { lh: 1.08, satz: 300 };
export const LEAD_Z = .5;          // Scharnier des Wortpaars hinter der Unterkante der Textfläche (Einheiten)
export const LEAD_GAP = .35;       // Luft zwischen Oberkante des Texts und Grundlinie der untersten Zeile des Wortpaars (entlang der Fläche)
export const ZUGANG = 9;           // Eingang der Insel liegt mindestens so weit vor dem Weg des Punktes (Einheiten, z)
export const AUSGANG_RAND = 1.5;   // der Weg biegt so weit rechts hinter der letzten Gruppe nach hinten zum Ausgang ab
const SLH = 1.55;                  // Zeilenabstand von typo("text") (raumtext.js)
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
const druckH = (e, z, lh = 1.3) => e * (.2 + lh * (z - 1) + 1.18);    // Höhe eines Drucks mit z Zeilen (kern.js printTex)

// ---------- Texte: Wortpaar und Rest ----------
// Das Wortpaar sind die ersten Wörter des Lesetexts, Zeile für Zeile mit Gewicht; der Rest (REST) folgt wörtlich. Schwarz (900) sind Katalog, Abtippen, Onlinekatalog.
export const LEAD = {
  alt: [["Der", 100], ["Katalog", 900]],
  mit: [["Abtippen", 900], ["kam nicht in Frage.", 100]],
  neu: [["Im neuen", 100], ["Onlinekatalog", 900]]
};
export const HALTE = ["alt", "mit", "neu"];
export const REST = Object.fromEntries(HALTE.map(h => { const t = TEXTE[h].text, l = LEAD[h].map(z => z[0]).join(" ") + " "; return [h, t.startsWith(l) ? t.slice(l.length) : t]; }));

// ---------- Bauplan (Bauzustand b) ----------
// Halte wie das Muster: eingang 0 (Durchflug), satz .3, alt .5, mit .7, neu .9, ausgang .9 (Durchflug). Fahrt zum Halt satz: Titelzeile steht auf (bis FAHRT_BAU.satz), dahinter entstehen beide Geräte mit ihren
// Bildern (GERAET_FRUEH) und bleiben; Ereignis: die drei Sätze blenden nacheinander ein. Fahrt zu alt / mit / neu: das Wortpaar stellt sich auf (FAHRT_BAU.geraet); Ereignis: der Text blendet ein, dazu
// Katalog (alt: blättern, Zoom, Kringel), Flug der Stücke (mit) bzw. Suche im Onlinekatalog (neu); die Zeiten dort stehen in migration-raum-schirme.js (ZEIT) und laufen mit der Ereigniszeit.
export const BAU = { eingang: 0, satz: .3, alt: .5, mit: .7, neu: .9, ausgang: .9 };
export const ORD = ["eingang", "satz", "alt", "mit", "neu", "ausgang"];
export const FAHRT_BAU = { satz: .22, geraet: .12 };
export const EREIGNIS_SEK = { satz: 2.4, alt: 5.5, mit: 5.5, neu: 5 };     // Sekunden der Ereignisse
export const FAHRT_SEK = [3.2, 2.8, 2.6, 2.6, 2];                          // Fahrten eingang → satz → alt → mit → neu → ausgang
export const HALT_T = { eingang: 0, satz: 120, alt: 240, mit: 360, neu: 480, ausgang: 570 };   // Scrollweg (vh), Szenenlänge 580 (stationen.js)
// Fenster in b: Titelzeile (t0, d: Aufstehen), Sätze (on, fade) nacheinander im Ereignis
export function fensterPlakat() {
  const b0 = FAHRT_BAU.satz, n = 3, s = (BAU.satz - b0) / n;
  return { titel: { t0: .03, d: .1 }, saetze: [0, 1, 2].map(k => ({ on: b0 + s * k + .003, fade: s * .8 })) };
}
// Gerüst, Gerät und Bild beider Geräte entstehen gestaffelt in der Fahrt zum Halt satz (unter FAHRT_BAU.satz) und bleiben stehen
export const GERAET_FRUEH = { ab: .03, schritt: .04 };
// Fenster in b für den Halt h (alt, mit, neu): p Bauzustand des vorigen Halts, b1 Ende der Fahrt, Wortpaar in der Fahrt, Text im Ereignis
export function fensterHalt(h) {
  const i = HALTE.indexOf(h), p = BAU[ORD[1 + i]], b1 = p + FAHRT_BAU.geraet, e = BAU[h] - b1;
  return { p, b1, e, titel: { t0: p + .03, d: .06 }, satz: { on: b1 + e * .04, fade: e * .3 } };
}
export function fensterGeraet(i) { const g = GERAET_FRUEH.ab + GERAET_FRUEH.schritt * i; return { geruest: [g, g + .035], geraet: [g + .025, g + .085], foto: [g + .08, g + .115] }; }

// ---------- Plakat „Modernisierung und Migration“ ----------
// Maße in Prozent der Plakatbreite (Breite 100): x linke Kante, y Grundlinie(n), s Schriftgröße, wt Gewicht, lh Zeilenabstand in Schrifthöhen, zeilen von Hand gesetzt, em Breite der breitesten Zeile
// in em (Inter, Grundinstanz aus hmtx mit Gewichtsfaktor aus den Messungen des Musters; obere Grenze, die Szene misst nach und meldet), h Plakathöhe, inhalt Höhe des Inhalts, anker Zeile in der Tiefe tiefe,
// linie die rote Linie (Weg des Punktes, y Mitte, x1 Punkt am Halt). ebenen: Flächen gemeinsamer Tiefe; boden = Zeile, auf der die Ebene steht (P.tiefen null).
// Teil: ebene, satz (−1 Titel, 0 … 2 Satz 1 … 3), stufe (Reihenfolge innerhalb eines Satzes), stehend (Lettern auf Scharnier am Boden) oder freie Fläche, nach (x = rechte Kante des genannten Teils plus Wortzwischenraum,
// in der Szene aus der gemessenen Breite; hier aus em), hi Texturauflösung.
// Breitbild: Titelzeile oben über 86 % der Breite, links die Liste des Alten (3 Zeilen), rechts die Liste dessen, was mitkommt (4 Zeilen, sie ist länger: mehr kommt an, als weggeht), unten dünn der Satz danach.
export const PLAKAT = {
  d: {
    h: 100 * 9 / 16, inhalt: { y0: 8.3, y1: 48.8 }, anker: 13.0, linie: { y: 52.0, x0: 6, x1: 94 },
    ebenen: { migration: { boden: 13.0 }, modern: {}, links: {}, rechts: {}, schluss: { boden: 48.0 } },
    teile: [
      { id: "modern", ebene: "modern", satz: -1, stufe: 0, stehend: false, zeilen: ["Modernisierung und"], em: 8.536, x: 6.0, y: [13.0], s: 6.4, wt: 100, hi: 2 },
      { id: "migration", ebene: "migration", satz: -1, stufe: 1, stehend: true, zeilen: ["Migration"], em: 4.661, x: 62.2, nach: "modern", y: [13.0], s: 6.4, wt: 900, hi: 3 },
      { id: "links0", ebene: "links", satz: 0, stufe: 0, stehend: false, zeilen: ["Ihre Website braucht ein neues Zuhause:"], em: 18.419, x: 6.0, y: [22.0], s: 2.1, wt: 300, hi: 2 },
      { id: "links1", ebene: "links", satz: 0, stufe: 1, stehend: false, zeilen: ["anderes System,"], em: 7.989, x: 6.0, y: [27.2], s: 3.5, wt: 800, hi: 2 },
      { id: "links2", ebene: "links", satz: 0, stufe: 2, stehend: false, zeilen: ["anderer Server,"], em: 7.438, x: 6.0, y: [31.3], s: 3.5, wt: 800, hi: 2 },
      { id: "links3", ebene: "links", satz: 0, stufe: 3, stehend: false, zeilen: ["anderer Shop."], em: 6.754, x: 6.0, y: [35.4], s: 3.5, wt: 800, hi: 2 },
      { id: "rechts0", ebene: "rechts", satz: 1, stufe: 0, stehend: false, zeilen: ["Ich nehme mit, was Sie", "sich aufgebaut haben:"], em: 10.352, x: 52.0, y: [19.4, 22.0], s: 2.1, wt: 300, lh: 2.6 / 2.1, hi: 2 },
      { id: "rechts1", ebene: "rechts", satz: 1, stufe: 1, stehend: false, zeilen: ["Ihre Inhalte,"], em: 5.6, x: 52.0, y: [27.2], s: 3.5, wt: 800, hi: 2 },
      { id: "rechts2", ebene: "rechts", satz: 1, stufe: 2, stehend: false, zeilen: ["Ihre Adressen,"], em: 6.938, x: 52.0, y: [31.3], s: 3.5, wt: 800, hi: 2 },
      { id: "rechts3", ebene: "rechts", satz: 1, stufe: 3, stehend: false, zeilen: ["alles, was Google", "schon kennt."], em: 8.369, x: 52.0, y: [35.4, 39.5], s: 3.5, wt: 800, lh: 4.1 / 3.5, hi: 2 },
      { id: "schluss", ebene: "schluss", satz: 2, stehend: true, zeilen: ["Danach läuft sie mit der Technik von heute."], em: 18.497, x: 6.0, y: [48.0], s: 3.0, wt: 200, hi: 2 }
    ]
  },
  // Hochkant: Titel in zwei Zeilen (Modernisierung dünn, darunter und Migration mit dem Kippen des Gewichts), die beiden Listen untereinander, der Satz danach in zwei Zeilen stehend
  n: {
    h: 100 * 16 / 9, inhalt: { y0: 10.0, y1: 140.3 }, anker: 29.0, linie: { y: 150.0, x0: 8, x1: 70 },
    ebenen: { migration: { boden: 29.0 }, modern: {}, links: {}, rechts: {}, schluss: { boden: 139.3 } },
    teile: [
      { id: "modern", ebene: "modern", satz: -1, stufe: 0, stehend: false, zeilen: ["Modernisierung"], em: 6.673, x: 8.0, y: [15.0], s: 6.9, wt: 100, hi: 2 },
      { id: "und", ebene: "modern", satz: -1, stufe: 1, stehend: false, zeilen: ["und"], em: 1.611, x: 8.0, y: [29.0], s: 6.9, wt: 100, hi: 2 },
      { id: "migration", ebene: "migration", satz: -1, stufe: 2, stehend: true, zeilen: ["Migration"], em: 4.661, x: 20.8, nach: "und", y: [29.0], s: 11.0, wt: 900, hi: 3 },
      { id: "links0", ebene: "links", satz: 0, stufe: 0, stehend: false, zeilen: ["Ihre Website braucht", "ein neues Zuhause:"], em: 9.388, x: 8.0, y: [44.0, 48.5], s: 3.6, wt: 300, lh: 4.5 / 3.6, hi: 2 },
      { id: "links1", ebene: "links", satz: 0, stufe: 1, stehend: false, zeilen: ["anderes System,"], em: 7.989, x: 8.0, y: [56.5], s: 5.6, wt: 800, hi: 2 },
      { id: "links2", ebene: "links", satz: 0, stufe: 2, stehend: false, zeilen: ["anderer Server,"], em: 7.438, x: 8.0, y: [63.1], s: 5.6, wt: 800, hi: 2 },
      { id: "links3", ebene: "links", satz: 0, stufe: 3, stehend: false, zeilen: ["anderer Shop."], em: 6.754, x: 8.0, y: [69.7], s: 5.6, wt: 800, hi: 2 },
      { id: "rechts0", ebene: "rechts", satz: 1, stufe: 0, stehend: false, zeilen: ["Ich nehme mit, was Sie", "sich aufgebaut haben:"], em: 10.352, x: 8.0, y: [84.0, 88.5], s: 3.6, wt: 300, lh: 4.5 / 3.6, hi: 2 },
      { id: "rechts1", ebene: "rechts", satz: 1, stufe: 1, stehend: false, zeilen: ["Ihre Inhalte,"], em: 5.6, x: 8.0, y: [96.5], s: 5.6, wt: 800, hi: 2 },
      { id: "rechts2", ebene: "rechts", satz: 1, stufe: 2, stehend: false, zeilen: ["Ihre Adressen,"], em: 6.938, x: 8.0, y: [103.1], s: 5.6, wt: 800, hi: 2 },
      { id: "rechts3", ebene: "rechts", satz: 1, stufe: 3, stehend: false, zeilen: ["alles, was Google", "schon kennt."], em: 8.369, x: 8.0, y: [109.7, 116.3], s: 5.6, wt: 800, lh: 6.6 / 5.6, hi: 2 },
      { id: "schluss", ebene: "schluss", satz: 2, stehend: true, zeilen: ["Danach läuft sie mit", "der Technik von heute."], em: 9.831, x: 8.0, y: [134.0, 139.3], s: 4.2, wt: 200, lh: 5.3 / 4.2, hi: 2 }
    ]
  }
};
const FUSS = .02;                  // Grundlinie stehender Lettern über dem Boden (Einheiten)
const RAD = Math.PI / 180;

// ---------- Geräte aus Papier ----------
// crt: Röhrenmonitor als Keilschachtel (K.box: vorn CHT hoch, hinten HB, Tiefe DEP), Anzeige DW × DH in der Frontwand (Rand ISX seitlich, TOPI oben, CHIN unten), Seitenverhältnis der Entwurfsfläche ALT (migration-schirme.js).
// flach: Flachbildschirm mit Fuß (FW × NH), Hals (NW breit), Schirm SW × SL (Anzeige DX × DY, Kinn CH, Rahmen BZB), zurückgeneigt um LEAN (rad), Seitenverhältnis NEU.
function geraete(f) {
  const N = f === "n", A = ALT[f], B = NEU[f];
  const crt = (() => { const CW = N ? 2.6 : 3.4, ISX = N ? .3 : .34, TOPI = .2, CHIN = N ? .6 : .7, DW = CW - 2 * ISX, DH = DW * A.H / A.W; return { CW, ISX, TOPI, CHIN, DW, DH, CHT: TOPI + DH + CHIN, HB: N ? 1.5 : 1.4, DEP: N ? 2.0 : 1.7 }; })();
  const flach = (() => { const DX = N ? 2.0 : 3.4, DY = DX * B.H / B.W, CH = N ? .4 : .45, BZB = .05, NH = N ? .6 : .7, NW = .34, FW = N ? 1.2 : 1.5, LEAN = N ? .45 : .35; return { DX, DY, CH, BZB, NH, NW, FW, LEAN, SW: DX + .2, SL: CH + DY + .08 }; })();
  return { crt: { ...crt, W: crt.CW, H: crt.CHT, D: crt.DEP }, flach: { ...flach, W: flach.SW, H: flach.NH + flach.SL * Math.cos(flach.LEAN), D: flach.NH + flach.SL * Math.sin(flach.LEAN) } };
}
export const GERAET = { d: geraete("d"), n: geraete("n") };

// ---------- Maße ----------
// Plakat im Raum: Rechnung wie das Muster (neuewebsite-raum-masse.js, plakatFit / plakatBauen): Kamera bei (0, h, cz) blickt unter el nach unten; ein Punkt (px, py) auf einer Fläche in der Tiefe d liegt bei
// x = (px − 50)/50 · d · th, y = h − d · nenn(py), z = cz − d · (cos el + vv · tv · sin el).
export function plakatFit(f) {
  const Fe = FENSTER[f], Fr = FREI[f], PL = PLAKAT[f], Aw = Fe.w / Fe.h;
  const C = PL.inhalt.y1 - PL.inhalt.y0, frei = Fe.h - Fr.oben - Fr.unten;
  const breite = Math.min(Fr.fMax || 1, Math.max(Fr.fMin, Math.min(1, frei / (C / 100 * Fe.w)))), A = Aw * breite;
  const cpx = C / 100 * breite * Fe.w, obenPx = Fr.oben + Math.max(0, (frei - cpx) / 2);
  const vMitte = 1 - 2 * (obenPx + cpx / 2) / Fe.h;
  return { breite, A, versatz: vMitte + ((PL.inhalt.y0 + PL.inhalt.y1) / 2 - PL.h / 2) * A / 50, obenPx, untenPx: Fe.h - obenPx - cpx };
}
function plakatBauen(f) {
  const Q = P[f], pl = Q.plakat, PL = PLAKAT[f], fit = plakatFit(f), A = fit.A;
  const tv = Math.tan(FOV[f] / 2 * RAD), th = tv * A;
  const el = Q.el.plakat * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el);
  const vv = py => pl.versatz + fit.versatz - (py - PL.h / 2) * A / 50;
  const nenn = py => se - vv(py) * tv * ce;
  const h = pl.tiefe * nenn(PL.anker);                                                        // Kamerahöhe: die Ankerzeile liegt in der Tiefe tiefe auf dem Boden
  const cz = h * (ce + vv(PL.linie.y) * tv * se) / nenn(PL.linie.y);                           // Fußpunkt der Kamera so, dass die rote Linie bei z 0 auf dem Boden liegt
  const xW = (px, d) => (px - 50) / 50 * d * th, yW = (py, d) => h - d * nenn(py), zW = (py, d) => cz - d * (ce + vv(py) * tv * se);
  const ebene = {};
  for (const [name, def] of Object.entries(PL.ebenen)) { const k = pl.tiefen[name]; ebene[name] = k == null ? (h - FUSS) / nenn(def.boden) : k * pl.tiefe; }
  const teile = PL.teile.map(def => {
    const d = ebene[def.ebene], n = def.zeilen.length, yl = def.y[n - 1], e = def.s * d * th / 50;
    const t = { ...def, d, e, n, px: def.x, B: [xW(def.x, d), yW(yl, d), zW(yl, d)] };          // B: linker Punkt der Grundlinie der letzten Zeile; px: linke Kante in Plakatprozent (für nach)
    if (def.stehend) { t.zb = t.B[2] + t.B[1] * te; t.base = t.B[1] / ce; }                   // Scharnier am Boden (z) und Abstand der Grundlinie davon, gemessen auf der geneigten Fläche
    return t;
  });
  // Ausdehnung: Ecken der Textflächen in der Welt (Breite aus em)
  const ext = { x0: 1e9, x1: -1e9, y1: 0, z0: 1e9, z1: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  for (const t of teile) {
    const X = [1, 0, 0], Y = [0, ce, -se], pitch = (t.lh || 1) * t.e, w = t.em * t.e;
    t.W = w; t.pxW = t.em * t.s;                                                              // Breite in Welteinheiten und in Plakatprozent
    for (const [a, b] of [[0, -.25 * t.e], [w, -.25 * t.e], [w, (t.n - 1) * pitch + .8 * t.e], [0, (t.n - 1) * pitch + .8 * t.e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
  }
  // Weg des Punktes: Linie in z 0 (Tiefe dW), der Punkt steht am Halt am rechten Ende, der Eingang liegt links neben dem Bildrand
  const dW = h / nenn(PL.linie.y), xR = xW(PL.linie.x1, dW), xL = xW(PL.linie.x0, dW);
  const einX = Math.min(-dW * tv * FENSTER[f].w / FENSTER[f].h - pl.einRand, ext.x0 - PAD - .4);
  const bildUnten = cz - h * (ce - tv * se) / (se + tv * ce);
  nimm(xR, 0, 0);
  const L = pl.tiefe;
  return {
    art: "plakat", fit, gx: 0, dot: xR, xL, einX, teile, h, cz, el: Q.el.plakat, ang: Math.PI / 2 - el, th, tv, bildUnten, ebene, xW, yW, zW,     // xW/yW/zW: Plakatprozent → Welt (die Szene setzt Teile mit `nach` aus der gemessenen Breite des Vorgängers)
    kam: { pos: [0, h, cz], ziel: [0, h - L * se, cz - L * ce], L, hx: L * th },
    x0: ext.x0, x1: ext.x1, top: ext.y1, zBack: ext.z0, zMin: ext.z0, zMax: Math.max(ext.z1, 0)
  };
}

const sinp = g => Math.sin((g - PERSP) * Math.PI / 180);
// Tiefenabstand hinter einer zur Blickachse geneigten Fläche der Höhe h, in dem das Dahinterliegende frei im Bild steht (sie verdeckt den Boden auf h / sin(el))
export const luecke = (h, g) => h / sinp(g) + SPALT;
// geschätzte Breite in em je Zeile der Wortpaare (Inter, Grundinstanz mit Gewichtsfaktor); die Szene misst nach und meldet, wenn sie größer ist
const EM = { Der: 1.509, Katalog: 3.741, Abtippen: 4.466, "kam nicht in Frage.": 8.078, "Im neuen": 3.918, Onlinekatalog: 6.765 };
const emZeile = s => EM[s] || s.length * .55;

export function masse(f) {
  const N = f === "n", Q = P[f], el = Q.el, gp = Q.g, G = GERAET[f], neben = gp.layout === "neben";
  const wand = plakatBauen(f);
  // ----- Gruppen: alt (Text, Röhrenmonitor), mit (nur Text), neu (Flachbildschirm, Text) -----
  const gruppen = HALTE.map((h, i) => {
    const dev = h === "alt" ? G.crt : h === "neu" ? G.flach : null, tl = LEAD[h], T = gp.text[h];
    const wTit = Math.max(...tl.map(z => emZeile(z[0]))) * gp.titelE;
    const hSat = druckH(T.e, T.zeilen, SLH), cw = Math.max(T.breite, wTit);
    const elG = h === "mit" ? el.mit : el.geraet;
    // Wortpaar und Text in einer gemeinsamen, zur Kamera geneigten Fläche: die Textfläche beginnt bei zSat, die Lettern des Wortpaars stehen auf einem Scharnier LEAD_Z dahinter mit der Grundlinie
    // base über dem Scharnier (entlang der geneigten Fläche), also knapp über der Oberkante des Texts. Stünden sie weit hinten (Tiefenstaffel), rückten sie perspektivisch zur Bildmitte und ragten an
    // den Nachbarhalten in den Bildrand; so bleibt die Gruppe flach, die Kamera nah und der Text groß.
    const zSat = -gp.punkt, zTit = zSat - LEAD_Z;
    const base = BASIS * T.e + hSat + LEAD_GAP, hTit = base + (tl.length - 1) * TITEL.lh * gp.titelE + gp.titelE;     // Grundlinie der untersten Zeile und Oberkante des Wortpaars, entlang der Fläche
    // Reihe des Geräts (vorderes Scharnier des Röhrenmonitors bzw. Halsfuß des Flachbildschirms, dessen Fuß NH nach vorn reicht): neben dem Text vorn (groß im Bild), hochkant hinter der Textfläche
    const zRow = !dev ? zTit : neben ? zSat - gp.vorn - (dev.NH || 0) : zTit - luecke(hTit, elG);
    // x in der Gruppe (Ursprung links): neben: alt Spalte links + Gerät rechts, neu Gerät links + Spalte rechts; vor: alles mittig in einer Spalte
    let xText, xDev, x0, x1;
    if (!dev) { xText = neben ? 0 : -cw / 2; xDev = null; x0 = xText; x1 = xText + cw; }
    else if (!neben) { xText = -cw / 2; xDev = 0; x0 = Math.min(xText, -dev.W / 2); x1 = Math.max(xText + cw, dev.W / 2); }
    else if (h === "alt") { xText = 0; xDev = cw + gp.spalt + dev.W / 2; x0 = 0; x1 = cw + gp.spalt + dev.W; }
    else { xDev = dev.W / 2; xText = dev.W + gp.spalt; x0 = 0; x1 = xText + cw; }
    const E = elG * RAD, devTop = dev ? dev.H : 0, devBack = dev ? zRow - (dev.DEP || dev.D - (dev.NH || 0)) : zTit - .5, devFront = dev ? zRow + (dev.NH || 0) : zSat;
    const zHinten = zTit - hTit * Math.sin(E), oben = hTit * Math.cos(E);                   // hinterste und höchste Stelle der geneigten Fläche
    return {
      name: h, i, gx: 0, tl, cw, x0, x1, xText, dev: dev ? { art: h === "alt" ? "crt" : "flach", x: xDev, z: zRow, ...dev } : null,
      titel: { lines: tl, x: xText, z: zTit, base, h: hTit, w: wTit }, satz: { x: xText, z: zSat, h: hSat, e: T.e, zeilen: T.zeilen, breite: T.breite },
      el: elG, top: Math.max(devTop, oben), zBack: Math.min(devBack, zHinten), zMin: Math.min(devBack, zHinten), zMax: Math.max(zSat, devFront)
    };
  });
  // ----- Lage nebeneinander; der Punkt steht an den Halten in der Mitte der Gruppe -----
  let rechts = wand.x1;
  gruppen.forEach((Gq, i) => { Gq.gx = rechts + (i ? gp.gruppe : Q.plakat.gruppeNach) - Gq.x0; rechts = Gq.gx + Gq.x1; Gq.dot = Gq.gx + (Gq.x0 + Gq.x1) / 2; });
  const alle = [wand, ...gruppen];
  const inhalt = { x0: Math.min(wand.x0, wand.xL - .5), x1: rechts, z0: Math.min(...alle.map(q => q.zMin)), z1: Math.max(...alle.map(q => q.zMax)) };
  // ----- Motivboxen der Halte (Szenenkoordinaten): Gruppe samt Punkt davor; mit: Breitbild von der linken Kante des Röhrenmonitors bis zur rechten des Flachbildschirms (der Flug ist das Motiv), hochkant nur die Spalte -----
  const box = Gq => [[Gq.gx + Gq.x0, 0, Gq.zBack - .05], [Gq.gx + Gq.x1, Gq.top + .05, Math.max(Gq.zMax, 0) + .05]];
  const [ga, gm, gn] = gruppen;
  const mitBox = neben
    ? [[ga.gx + ga.dev.x - ga.dev.W / 2, 0, Math.min(ga.zBack, gn.zBack, gm.zMin) - .05], [gn.gx + gn.dev.x + gn.dev.W / 2, Math.max(ga.top, gn.top, gm.top) + .05, Math.max(ga.zMax, gn.zMax, 0) + .05]]
    : box(gm);
  const boxen = { satz: [[wand.x0, 0, wand.zMin - .05], [wand.x1, wand.top + .05, wand.zMax + .05]], alt: box(ga), mit: mitBox, neu: box(gn) };
  return {
    N, Q, el, wand, gruppen, inhalt, boxen, xExit: rechts + AUSGANG_RAND, dots: { satz: wand.dot, alt: ga.dot, mit: gm.dot, neu: gn.dot },
    zugang: Math.max(ZUGANG, inhalt.z1 + PAD + .5, wand.bildUnten + 1.5),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: inhalt.z0 - PAD - .6, z1: inhalt.z1 + PAD }, top: Math.max(...alle.map(q => q.top))
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte so, dass der Eingang links neben dem Bildrand des Halts satz liegt und die Inhalte beider Formate hineinpassen ----------
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.wand.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
// ctr ist der Versatz der Inselmitte gegen die Mitte des Inhalts (kern.js placeScene); in x bleibt sie auf der Inhaltsmitte, die Türen zählen von dort
export const INSEL = (() => {
  for (let R = 14; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d: { door: d.door, ctr: d.ctr }, n: { door: n.door, ctr: n.ctr } }; }
  const d = inselFuer("d", 80), n = inselFuer("n", 80); return { R: 80, d: { door: d.door, ctr: d.ctr }, n: { door: n.door, ctr: n.ctr } };
})();
