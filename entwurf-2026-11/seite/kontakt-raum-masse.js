// Stellgrößen und Maße der Raumfassung der Szene kontakt (12.11.2026; Szene: kontakt-raum.js, Rezept: werkzeug/haltepunkte/kontakt-raum.mjs; Muster: neuewebsite-raum-masse.js).
// Reine Daten und Rechnung ohne three.js, DOM und Schrift: Szene, Rezept (Kamera) und stationen.js (Insel, INSEL) rechnen dieselben Zahlen; stationen.js holt die Datei beim Laden der Seite,
// die Rechenskripte der Karte in Node.
//
// So ändern: eine Zahl in P oder PLAKAT (unten) ändern, dann im Seitenordner
//   node werkzeug/haltepunkte-bauen.mjs kontakt --rezept werkzeug/haltepunkte/kontakt-raum.mjs --aus haltepunkte/kontakt-raum.js --ohne-register
// und die Seite neu laden. Lage, Staffelung, Kamera und Insel folgen den Zahlen. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0.
//
// Die Szene besteht aus zwei Plakaten im Raum (je ein Halt), nach derselben Rechnung wie das Plakat der Testfassung von neuewebsite: Die Kamera am Halt schaut unter dem Winkel el schräg auf den Boden;
// jedes Teil eines Plakats ist eine ebene Fläche senkrecht zur Blickachse der Haltekamera (gegen den Boden um 90° − el geneigt), in der Tiefe d vor der Kamera, mit der Schriftgröße s · d · tan(fov/2) · A / 50.
// Weil alle Teile Bilder desselben Plakats sind, liegt jeder Plakatpunkt (px, py) in jeder Tiefe auf demselben Sehstrahl: am Halt fügen sich die Teile zum Plakat, unterwegs stehen sie hintereinander.
// Teile mit Namen in P.tiefen: null = die Ebene steht mit ihrer Bodenzeile (ebenen[name].boden) auf dem Boden (stehende Lettern, K.word, Scharnier am Boden), Zahl = Anteil an tiefe, die Fläche schwebt.
//
// Halt kontakt, Plakat „Schreiben Sie mir, worum es geht“: die Anrede hauchdünn (100) weit hinten auf dem Boden, „worum es geht“ sehr fett (900) als stehende Lettern an der Linie, der Satz (200) klein davor
//   auf dem Boden; drei Tiefen, alles steht auf dem Papier (Bodenzeile je Ebene unter den Unterlängen: das g von „geht“ hängt vor der Linie, die Linie läuft hinter den Lettern unter der Grundlinie).
//   Die rote Linie des Plakats ist die Grundlinie von „worum es geht“: der Weg des Punktes läuft unter dem Wort entlang, und der Punkt steht am Halt als Schlusspunkt hinter „geht“ (der Bestand kontakt.js
//   setzte dort einen gedruckten Schlusspunkt; hier ist der Punkt der Seite selbst der Punkt des Satzes). Der Schlusspunkt liegt auf dem Boden in z 0, auf dem Sehstrahl der Plakatstelle hinter „geht“.
// Halt links, Plakat der Kontaktwege: drei Zeilen, je die Art hauchdünn und groß (100), daneben (hochkant darunter) der Wert fett (700) in Rot mit Unterstreichung (Typosystem link, bedienbarer Link),
//   Breitbild stehen die drei Arten auf dem Boden in drei Tiefen (Mail hinten, LinkedIn vorn), die Werte schweben in derselben Ebene; hochkant schweben die Zeilen. Der Ort (200) klein davor.
//   Der Punkt steht am Halt auf der Linie unter dem Plakat, mittig vor der Gruppe. Hinter dem Plakat biegt der Weg nach hinten zum Ausgang (Rückfahrt zur Eröffnung, kontakt-raum.js heimWeg).
// Einpassen: nach der Breite (Plakatkanten = Bildkanten · fMax), solange der Inhalt zwischen Kopfleiste und ruhigem Rand steht (FENSTER, FREI, plakatFit wie im Muster); hochkant ein Handy.
import { TEXTE } from "./inhalt/kontakt.js";

// ---------- Stellgrößen ----------
// Formate: d = Breitbild, n = hochkant. el: Kamerahöhe in Grad (beide Halte). plakat je Halt: tiefe Abstand der Haltekamera zur Ankerzeile des Plakats (Welteinheiten entlang der Blickachse = Maßstab der
// Gruppe; größer: Schrift größer gebaut, Kamera höher, Insel größer), versatz zusätzlicher Versatz der Plakatmitte gegen die Bildmitte (halbe Bildhöhen, + = nach oben; Grundlage rechnet plakatFit),
// tiefen Tiefe der Ebenen (null = auf dem Boden), einRand Abstand des Eingangs links neben dem Bildrand (nur kontakt). gruppe: freier Abstand zwischen den beiden Plakaten (x).
export const P = {
  d: {
    el: 28, gruppe: 3,
    kontakt: { tiefe: 22, versatz: 0, tiefen: { anrede: null, kopf: null, satz: null }, einRand: 1.2 },
    links: { tiefe: 19.5, versatz: 0, tiefen: { r0: null, r1: null, r2: null, ort: .5 } }
  },
  n: {
    el: 30, gruppe: 2.5,
    kontakt: { tiefe: 18, versatz: 0, tiefen: { anrede: null, kopf: null, satz: null }, einRand: 1.2 },
    links: { tiefe: 16, versatz: 0, tiefen: { r0: .84, r1: .68, r2: .52, ort: .38 } }
  }
};
export const FOV = { d: 32, n: 44 };                                 // senkrechtes Blickfeld in Grad (kern.js fovOf, rahmen.mjs FOV)
// Bezugsfenster der Plakate in CSS-px (wie das Muster: Breitbild das Fenster aus dem Foto von Erik, 11.11.2026, Seitenverhältnis 1,845; hochkant ein Handy) und die freie Höhe darin (oben Kopfleiste,
// unten der ruhige Rand .rand). fMax: Obergrenze der Plakatbreite (Breitbild rund zwei Drittel), fMin: Untergrenze bei zu hohem Inhalt.
export const FENSTER = { d: { w: 2450, h: 1328 }, n: { w: 390, h: 844 } };
export const FREI = { d: { oben: 68, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
export const ZUGANG = 9;           // Eingang der Insel liegt mindestens so weit vor dem Weg des Punktes (z); masse().zugang rechnet die vordersten Flächen und den unteren Bildrand ein
export const AUSGANG_RAND = 1.5;   // der Weg biegt so weit rechts hinter dem zweiten Plakat nach hinten zum Ausgang ab
export const HIT_PX = 44;          // Trefferfläche eines Links hochkant, px am Bezugsfenster (Drehbuch, Handy)
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
const FUSS = .02;                  // Grundlinie stehender Lettern über dem Boden (Einheiten)
const RAD = Math.PI / 180;

// ---------- Bauplan (Bauzustand b) und Zeiten ----------
// Halte: eingang (Durchflug) 0, kontakt .4, links .7, kreis .7 (Schluss der Seite: Stellung des Halts „start“ der Eröffnung, das Ereignis dort baut die Eröffnung zurück, kern.js).
// Fahrt zum Halt kontakt baut bis FAHRT_BAU.kontakt (Anrede steht auf, „worum es geht“ erscheint), das Ereignis von da bis .4 blendet den Satz ein. Fahrt zum Halt links baut bis .4 + FAHRT_BAU.links
// (die drei Arten stehen nacheinander auf), das Ereignis bis .7 blendet die drei Werte und den Ort ein.
export const ORD = ["eingang", "kontakt", "links", "kreis"];
export const BAU = { eingang: 0, kontakt: .4, links: .7, kreis: .7 };
export const FAHRT_BAU = { kontakt: .24, links: .12 };
export const EREIGNIS_SEK = { kontakt: 1.6, links: 1.6, kreis: 1.5 };     // Sekunden der Ereignisse (Satz; Werte und Ort; Schluss: Linie läuft in den Punkt zurück, Eröffnung baut zurück)
export const FAHRT_SEK = [2.6, 2.6, 5];                                   // Fahrten eingang → kontakt → links → kreis (die Rückfahrt ist die längste Fahrt der Seite, Drehbuch 9)
export const T = { eingang: 0, kontakt: 120, links: 220, kreis: 360 };    // Scrollweg der Halte (vh); kreis liegt am Ende der Szene (len, stationen.js)
// Szenenlänge (vh; stationen.js übernimmt INSEL.len). Breitbild 510 statt 360 (12.11.2026): die Fahrt links → kreis dauert mit dem Rückflug 9,6 s + 1,5 s Ereignis (werkzeug/haltepunkte/kontakt-raum.mjs,
// HEIM_SEK); mit rund 26 vh/s wie die übrigen Fahrten der Szene (120 vh je 4,2 s, 100 vh je 4,2 s) sind das 290 vh ab links (220) → 510. Hochkant (2,4 + 1,5 s) bleiben 140 vh (36 vh/s, zwischen Fahrt und Schiene).
export const LEN = { d: 510, n: 360 };
// Zeitfenster eines Teils in b: t0/d Aufstehen (stehende Lettern), on/fade Einblenden
export function zeit(t) {
  const i = t.i || 0;
  switch (t.rolle) {
    case "anrede": return { t0: .03, d: .1, on: .03, fade: .05 };
    case "kopf": return { t0: .1, d: .12, on: .1, fade: .07 };
    case "satz": return { t0: .25, d: .12, on: .25, fade: .12 };
    case "art": { const t0 = .405 + .025 * i; return { t0, d: .05, on: t0, fade: .03 }; }
    case "wert": { const on = .525 + .04 * i; return { t0: on, d: .05, on, fade: .05 }; }
    case "ort": return { t0: .62, d: .07, on: .62, fade: .07 };
  }
  return { t0: 0, d: .05, on: 0, fade: .05 };
}

// ---------- Plakate ----------
// Maße in Prozent der Plakatbreite (Breite 100): x linke Kante der Schrift, y Grundlinie(n), s Schriftgröße, wt Gewicht, lh Zeilenabstand in Schrifthöhen, zeilen von Hand gesetzt, em Breite der
// breitesten Zeile in em (Inter, opsz 32, Summe der Vorschubbreiten ohne Kerning, mit fontTools an der Instanz gemessen: obere Grenze, die Szene misst die echte Breite und meldet Abweichungen).
// h Plakathöhe, inhalt Höhe des Inhalts (y0 Oberkante der obersten, y1 Unterkante der untersten Schrift), anker Plakatzeile, deren Boden in der Tiefe tiefe liegt, linie die rote Linie (Weg des Punktes,
// y Zeile der Linie, x1 Mitte des Punktes am Halt). ebenen: Flächen mit gemeinsamer Tiefe (boden = Plakatzeile, die auf dem Boden steht, wenn P.tiefen[name] null ist).
// Teil: id, ebene, rolle (Zeitfenster, zeit()), wort (Wortlaut-Prüfung: Schlüssel in WORTE), i (Zeile der Kontaktwege), stehend (K.word auf Scharnier) oder freie Fläche (K.print),
// hi (Texturauflösung, Vielfaches von 120 px je em), href (Link).
const W = TEXTE.wege;
export const WORTE = { kopf: TEXTE.kopf.join(" "), satz: TEXTE.satz, ort: TEXTE.ort, ...Object.fromEntries(W.flatMap((w, i) => [["art" + i, w.art], ["wert" + i, w.wert]])) };
const EM = {                                                          // gemessene Breiten (em) je Gewicht und Zeile
  100: { "Schreiben Sie mir,": 7.143, Mail: 1.629, Telefon: 3.041, LinkedIn: 3.364 },
  200: { [TEXTE.satz]: 29.467, "Derzeit habe ich Kapazität frei,": 12.303, "Konditionen nenne ich Ihnen": 11.725, "auf Anfrage.": 4.981, [TEXTE.ort]: 12.8, "Ich sitze im Raum": 7.213, "Plau am See.": 5.358 },
  700: { [W[0].wert]: 13.94, [W[1].wert]: 8.819, [W[2].wert]: 6.513 },
  900: { "worum es geht": 7.191, worum: 3.438, "es geht": 3.569 }
};
const emVon = (wt, zeilen) => Math.max(...zeilen.map(z => EM[wt][z] || z.length * .6));
const teil = (o) => ({ ...o, em: o.em !== undefined ? o.em : emVon(o.wt, o.zeilen) });
// Kontaktwege als Zeilen: art (hauchdünn, groß) und wert (fett, rot, Link). Breitbild: beide auf einer Grundlinie, die Art steht auf dem Boden, der Wert schwebt in derselben Ebene.
// Hochkant: der Wert unter der Art, die Zeile schwebt als Ganzes (eine stehende Art mit dem Wert darunter läge unter dem Boden).
const zeileD = (i, y, sArt, sWert, xWert) => [
  teil({ id: "art" + i, ebene: "r" + i, rolle: "art", wort: "art" + i, i, stehend: true, zeilen: [W[i].art], x: 6, y: [y], s: sArt, wt: 100, hi: 2 }),
  teil({ id: "wert" + i, ebene: "r" + i, rolle: "wert", wort: "wert" + i, i, stehend: false, zeilen: [W[i].wert], x: xWert, y: [y], s: sWert, wt: 700, hi: 2, href: W[i].href })
];
const zeileN = (i, y, sArt, sWert, dy) => [
  teil({ id: "art" + i, ebene: "r" + i, rolle: "art", wort: "art" + i, i, stehend: false, zeilen: [W[i].art], x: 7, y: [y], s: sArt, wt: 100, hi: 2 }),
  teil({ id: "wert" + i, ebene: "r" + i, rolle: "wert", wort: "wert" + i, i, stehend: false, zeilen: [W[i].wert], x: 7, y: [y + dy], s: sWert, wt: 700, hi: 2, href: W[i].href })
];
export const PLAKAT = {
  kontakt: {
    d: {
      h: 100 * 9 / 16, inhalt: { y0: 7.6, y1: 34.3 }, anker: 26.4, linie: { y: 26.4, x0: 0, x1: 82.5 },
      ebenen: { anrede: { boden: 14.9 }, kopf: { boden: 28.6 }, satz: { boden: 34.25 } },
      teile: [
        teil({ id: "anrede", ebene: "anrede", rolle: "anrede", wort: "kopf", stehend: true, zeilen: [TEXTE.kopf[0]], x: 6, y: [13.5], s: 6.2, wt: 100, hi: 2 }),
        teil({ id: "kopf", ebene: "kopf", rolle: "kopf", wort: "kopf", stehend: true, zeilen: [TEXTE.kopf[1]], x: 6, y: [26.4], s: 10.4, wt: 900, hi: 3 }),
        teil({ id: "satz", ebene: "satz", rolle: "satz", wort: "satz", stehend: true, zeilen: [TEXTE.satz], x: 6, y: [33.6], s: 2.45, wt: 200, hi: 2 })
      ]
    },
    n: {
      h: 100 * 16 / 9, inhalt: { y0: 28, y1: 106.1 }, anker: 78, linie: { y: 78, x0: 0, x1: 81.6 },
      ebenen: { anrede: { boden: 37.7 }, kopf: { boden: 82.2 }, satz: { boden: 106.1 } },
      teile: [
        teil({ id: "anrede", ebene: "anrede", rolle: "anrede", wort: "kopf", stehend: true, zeilen: [TEXTE.kopf[0]], x: 7, y: [36], s: 8.4, wt: 100, hi: 2 }),
        teil({ id: "kopf", ebene: "kopf", rolle: "kopf", wort: "kopf", stehend: true, zeilen: ["worum", "es geht"], x: 7, y: [58, 78], s: 20, wt: 900, lh: 1, hi: 3 }),
        teil({ id: "satz", ebene: "satz", rolle: "satz", wort: "satz", stehend: true, zeilen: ["Derzeit habe ich Kapazität frei,", "Konditionen nenne ich Ihnen", "auf Anfrage."], x: 7, y: [92, 98.5, 105], s: 4.3, wt: 200, lh: 6.5 / 4.3, hi: 2 })
      ]
    }
  },
  links: {
    d: {
      h: 100 * 9 / 16, inhalt: { y0: 10.1, y1: 51.5 }, anker: 37, linie: { y: 50.5, x0: 0, x1: 50 },           // inhalt reicht bis unter die Linie: Zeilen und Punkt stehen zusammen mittig in der freien Höhe
      ebenen: { r0: { boden: 16 }, r1: { boden: 26.5 }, r2: { boden: 37 }, ort: {} },
      teile: [
        ...zeileD(0, 16, 6.2, 3.3, 30), ...zeileD(1, 26.5, 6.2, 3.3, 30), ...zeileD(2, 37, 6.2, 3.3, 30),
        teil({ id: "ort", ebene: "ort", rolle: "ort", wort: "ort", stehend: false, zeilen: [TEXTE.ort], x: 6, y: [46], s: 2.45, wt: 200, hi: 2 })
      ]
    },
    n: {
      h: 100 * 16 / 9, inhalt: { y0: 18.4, y1: 137 }, anker: 136, linie: { y: 136, x0: 0, x1: 50 },
      ebenen: { r0: {}, r1: {}, r2: {}, ort: {} },
      teile: [
        ...zeileN(0, 26, 8, 5, 10), ...zeileN(1, 60, 8, 5, 10), ...zeileN(2, 94, 8, 5, 10),
        teil({ id: "ort", ebene: "ort", rolle: "ort", wort: "ort", stehend: false, zeilen: ["Ich sitze im Raum", "Plau am See."], x: 7, y: [122, 128.5], s: 4.3, wt: 200, lh: 6.5 / 4.3, hi: 2 })
      ]
    }
  }
};

// ---------- Maße ----------
// Einpassen des Plakats ins Bezugsfenster (FENSTER, FREI), wie das Muster: breite = Anteil der Bildbreite, den die Plakatbreite füllt, A = Seitenverhältnis, mit dem das Plakat gerechnet wird
// (1 % der Plakatbreite = A / 50 halbe Bildhöhen), versatz = Verschiebung der Plakatmitte gegen die Bildmitte (halbe Bildhöhen, + = nach oben): der Inhalt steht mittig in der freien Höhe.
export function plakatFit(f, name) {
  const Fe = FENSTER[f], Fr = FREI[f], PL = PLAKAT[name][f], Aw = Fe.w / Fe.h;
  const C = PL.inhalt.y1 - PL.inhalt.y0, frei = Fe.h - Fr.oben - Fr.unten;
  const breite = Math.min(Fr.fMax || 1, Math.max(Fr.fMin, Math.min(1, frei / (C / 100 * Fe.w)))), A = Aw * breite;
  const cpx = C / 100 * breite * Fe.w, obenPx = Fr.oben + Math.max(0, (frei - cpx) / 2);
  const vMitte = 1 - 2 * (obenPx + cpx / 2) / Fe.h;
  return { breite, A, versatz: vMitte + ((PL.inhalt.y0 + PL.inhalt.y1) / 2 - PL.h / 2) * A / 50, obenPx, untenPx: Fe.h - obenPx - cpx };
}
// Plakat im Raum: Kamera bei (gx, h, cz) blickt unter el nach unten (fwd = (0, −sin el, −cos el), up = (0, cos el, −sin el)). Eine Plakatzeile py steht im Bild bei vv(py) (−1 unten … 1 oben);
// ein Punkt (px, py) auf einer Fläche in der Tiefe d liegt bei x = gx + (px − 50)/50 · d · th, y = h − d · nenn(py), z = cz − d · (cos el + vv · tv · sin el). gx: Lage der Blickachse (x) in der Szene.
function plakatBauen(f, name, gx) {
  const Q = P[f], pl = Q[name], PL = PLAKAT[name][f], fit = plakatFit(f, name), A = fit.A;
  const tv = Math.tan(FOV[f] / 2 * RAD), th = tv * A;
  const el = Q.el * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el);
  const vv = py => pl.versatz + fit.versatz - (py - PL.h / 2) * A / 50;
  const nenn = py => se - vv(py) * tv * ce;
  const h = pl.tiefe * nenn(PL.anker);                                                        // Kamerahöhe: die Ankerzeile liegt in der Tiefe tiefe auf dem Boden
  const cz = h * (ce + vv(PL.linie.y) * tv * se) / nenn(PL.linie.y);                           // Fußpunkt der Kamera so, dass die rote Linie bei z 0 auf dem Boden liegt
  const xW = (px, d) => gx + (px - 50) / 50 * d * th, yW = (py, d) => h - d * nenn(py), zW = (py, d) => cz - d * (ce + vv(py) * tv * se);
  const ebene = {};
  for (const [nm, def] of Object.entries(PL.ebenen)) { const k = pl.tiefen[nm]; ebene[nm] = k == null ? (h - FUSS) / nenn(def.boden) : k * pl.tiefe; }
  const teile = PL.teile.map(def => {
    const d = ebene[def.ebene], n = def.zeilen.length, yl = def.y[n - 1], e = def.s * d * th / 50;
    const t = { ...def, d, e, n, B: [xW(def.x, d), yW(yl, d), zW(yl, d)] };                   // B: linker Punkt der Grundlinie der letzten Zeile
    if (def.stehend) { t.zb = t.B[2] + t.B[1] * te; t.base = t.B[1] / ce; }                   // Scharnier am Boden (z) und Abstand der Grundlinie davon, gemessen auf der geneigten Fläche
    t.W = t.em * e; t.pitch = (def.lh || 1) * e;
    t.hitH = f === "n" ? HIT_PX / FENSTER.n.w * 2 * d * th : 0;                                 // Mindesthöhe der Trefferfläche eines Links (Welt, in der Tiefe des Teils)
    return t;
  });
  // Ausdehnung: Ecken der Textflächen in der Welt (Breite aus em)
  const X = [1, 0, 0], Y = [0, ce, -se];
  const ext = { x0: 1e9, x1: -1e9, y0: 1e9, y1: 0, z0: 1e9, z1: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y0 = Math.min(ext.y0, y); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  for (const t of teile) for (const [a, b] of [[0, -.25 * t.e], [t.W, -.25 * t.e], [t.W, (t.n - 1) * t.pitch + .8 * t.e], [0, (t.n - 1) * t.pitch + .8 * t.e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
  // Weg des Punktes: Linie in z 0 (Tiefe dW), der Punkt steht am Halt bei linie.x1; der Eingang liegt links neben dem Bildrand (die Linie läuft von links ins Bild)
  const dW = h / nenn(PL.linie.y), dot = xW(PL.linie.x1, dW), xL = xW(PL.linie.x0, dW);
  const einX = Math.min(gx - dW * tv * FENSTER[f].w / FENSTER[f].h - (pl.einRand || 0), ext.x0 - PAD - .4);
  const bildUnten = cz - h * (ce - tv * se) / (se + tv * ce);                                   // Boden am unteren Bildrand (z): davor muss die Insel noch Boden haben
  nimm(dot, 0, 0);
  const L = pl.tiefe;
  return {
    name, fit, gx, dot, xL, einX, teile, h, cz, el: Q.el, ang: Math.PI / 2 - el, th, tv, bildUnten, ebene,
    kam: { pos: [gx, h, cz], ziel: [gx, h - L * se, cz - L * ce], L, hx: L * th },                 // Haltekamera: Ort, Blickpunkt, halbe Bildbreite am Blickpunkt (Rezept)
    x0: ext.x0, x1: ext.x1, top: ext.y1, yMin: ext.y0, zMin: ext.z0, zMax: Math.max(ext.z1, 0)
  };
}

export function masse(f) {
  const N = f === "n", Q = P[f];
  const kontakt = plakatBauen(f, "kontakt", 0);
  const l0 = plakatBauen(f, "links", 0);
  const links = plakatBauen(f, "links", kontakt.x1 + Q.gruppe - l0.x0);
  const alle = [kontakt, links];
  const inhalt = { x0: kontakt.x0, x1: links.x1, z0: Math.min(...alle.map(G => G.zMin)), z1: Math.max(...alle.map(G => G.zMax)) };
  const box = G => [[G.x0, 0, G.zMin - .05], [G.x1, G.top + .05, G.zMax + .05]];
  return {
    N, Q, kontakt, links, inhalt, boxen: { kontakt: box(kontakt), links: box(links) },
    xExit: links.x1 + AUSGANG_RAND, dots: { kontakt: kontakt.dot, links: links.dot },
    zugang: Math.max(ZUGANG, inhalt.z1 + PAD + .5, kontakt.bildUnten + 1.5),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + 1.6, z0: inhalt.z0 - PAD - 2.1, z1: inhalt.z1 + PAD }, top: Math.max(...alle.map(G => G.top))      // hinten und rechts etwas mehr Papier: die Kante läuft nicht dicht hinter „Mail“ durchs Bild
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte so, dass der Eingang links neben dem Bildrand des Halts kontakt liegt (dort läuft die Linie von links ins Bild) und die Inhalte beider Formate
// hineinpassen; Ausgang hinten in der Flucht des Wegs rechts des zweiten Plakats (von dort die Rückfahrt zur Eröffnung, Laufrichtung −z) ----------
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.kontakt.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 10; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n, len: LEN }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80), len: LEN };
})();
