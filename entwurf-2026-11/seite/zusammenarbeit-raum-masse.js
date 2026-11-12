// Stellgrößen und Maße der Raumfassung der Szene zusammenarbeit (12.11.2026, Szene: zusammenarbeit-raum.js, Rezept: werkzeug/haltepunkte/zusammenarbeit-raum.mjs; Muster: neuewebsite-raum-masse.js).
// Reine Daten und Rechnung ohne three.js und ohne Browser: Szene, Rezept (Kamera) und stationen.js (Insel) rechnen dieselben Zahlen. Darum stehen die Stellgrößen hier und nicht in zusammenarbeit-raum.js.
//
// So ändern: eine Zahl in P oder PLAKAT (unten) ändern, dann im Seitenordner
//   node werkzeug/haltepunkte-bauen.mjs zusammenarbeit --rezept werkzeug/haltepunkte/zusammenarbeit-raum.mjs --aus haltepunkte/zusammenarbeit-raum.js --ohne-register
// und die Seite neu laden. Lage, Staffelung, Kamera und Insel folgen den Zahlen. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0.
//
// Halt band = Plakat „Selbst geprüft“ im Raum: die beiden Sätze zur Arbeitsweise (Karte und Balken der alten Fassung, TEXTE-ABNAHME Szene 8) als ein typografisches Blatt. Idee aus dem Inhalt: der alte Halt
// war die Prüfstrecke (Karte fährt durch das Tor, bekommt den Haken); in der Raumfassung ist die Prüfung das Wort. Breitbild: oben links der Satz zur Arbeitsweise in vier hauchdünnen Zeilen, oben rechts
// hauchdünn und groß der Szenenname „Zusammenarbeit“, dazwischen die rote Linie (Weg des Punktes), darunter der Satz zur Verantwortung: sein Anfang klein und fett in zwei Zeilen, dann „selbst“ und
// „geprüft“ haushoch als stehende Lettern (900) auf dem Boden, „habe.“ hauchdünn dahinter auf derselben Grundlinie. Hochkant dasselbe untereinander in einer Spalte, die Linie kurz zwischen Satz 1 und Satz 2.
// Die Kamera am Halt schaut unter dem Winkel el schräg auf den Boden: die Plakathöhe wird zur Raumtiefe. Jedes Teil ist eine ebene Fläche senkrecht zur Blickachse (um 90° − el geneigt) oder eine stehende
// Letter (Scharnier am Boden, ebenso geneigt); in der Fahrt stehen die Teile in verschiedenen Tiefen gegeneinander, am Halt fügen sie sich zum Plakat (Rechnung plakatBauen(), Einpassen plakatFit(), wie im Muster).
// In der Fahrt zum Halt stehen „Zusammenarbeit“, „selbst“ und „geprüft“ auf (frueh); das Ereignis blendet Satz 1, dann den Anfang von Satz 2 und „habe.“ ein.
//
// Halte agentur, unternehmen, team: je eine Gruppe am Weg, in der Tiefe gestaffelt: hinten der Name („Agentur“, „Unternehmen“, „Team“, Lettern 900, stehen in der Fahrt auf), davor der Satz (300, im Ereignis),
// davor der Punkt. Keine Geräte, keine Adressen (die Szene hat keine). Staffel: eine Zeile verdeckt aus der Kamerahöhe el den Boden dahinter auf die Länge Höhe / tan(el); darum liegt jede Schrift hinter der
// vorderen um luecke() = Höhe · cot(el − PERSP) + SPALT (Regel aus betreuung.js, wie das Muster).
import { SAETZE, TEXTE } from "./inhalt/zusammenarbeit.js";

export const KOPF = "Zusammenarbeit";                                 // Szenenname (Abschnitt „Szene 8 · Zusammenarbeit“, wie „Neue Website“ im Muster)
export const SATZ1 = SAETZE.karte, SATZ2 = SAETZE.balken;             // wörtlich aus TEXTE-ABNAHME (inhalt/zusammenarbeit.js)
export const GRUPPEN = TEXTE.tafel.map((sp, i) => ({ id: ["agentur", "unternehmen", "team"][i], titel: sp.kopf, satz: SAETZE.tafel[i] }));

// ---------- Stellgrößen ----------
// Formate: d = Breitbild, n = hochkant. el: Kamerahöhe in Grad (Halt band / Halte der Gruppen). kamera: Bildanteil der Höhe, größte Breite, Versatz (Rezept, rahmen.mjs), nur für die Gruppen.
// plakat (Halt band): tiefe Abstand der Haltekamera zur Ankerzeile (Grundlinie von „geprüft“ Breitbild, „habe.“ hochkant) entlang der Blickachse = Maßstab der ganzen Gruppe; versatz zusätzlicher Versatz der
//   Plakatmitte gegen die Bildmitte (halbe Bildhöhen, + = nach oben); tiefen Tiefe der Ebenen als Anteil an tiefe (null = steht mit der Grundlinie auf dem Boden); gruppeNach freier Abstand zwischen Plakat und
//   erster Gruppe; einRand Abstand des Eingangs links neben dem Bildrand.
// g (Gruppen): titelE / satzE Schrifthöhen von Name und Satz, satzBreite Breite der Textspalte, satzZeilen Höchstzahl der Zeilen je Satz (agentur, unternehmen, team), punkt Abstand Punkt zum Satz,
//   luft Zuschlag zur Tiefenstaffel zwischen Satz und Name, gruppe freier Abstand zwischen zwei Gruppen (so groß, dass am Halt einer Gruppe die Nachbarn außerhalb des Bildes bleiben: Breitbild Teilung 8,2 bei Bildbreite rund 7 am Satz, 9 am Namen).
export const P = {
  d: {
    el: { plakat: 28, gruppe: 24 }, kamera: { anteil: .8, maxBreite: .68, versatz: [0, .16] },
    plakat: { tiefe: 22, versatz: 0, tiefen: { kopf: null, satz1: .95, intro: .8, hero: null, fuss: null }, gruppeNach: 3, einRand: 1.2 },
    g: { titelE: .64, satzE: .19, satzBreite: 4.8, satzZeilen: [3, 5, 3], punkt: 1.1, gruppe: 3.4, luft: .35 }
  },
  n: {
    el: { plakat: 30, gruppe: 28 }, kamera: { anteil: .8, maxBreite: .9, versatz: [0, .1] },
    plakat: { tiefe: 18, versatz: 0, tiefen: { kopf: .95, satz1: .88, intro: .78, hero: .7, fuss: .64, habe: 1 }, gruppeNach: 3, einRand: 1.2 },
    g: { titelE: .5, satzE: .2, satzBreite: 3.8, satzZeilen: [5, 7, 4], punkt: 1, gruppe: 1.8, luft: .3 }
  }
};
export const FOV = { d: 32, n: 44 };                                 // senkrechtes Blickfeld in Grad (kern.js fovOf, rahmen.mjs FOV)
// Bezugsfenster des Plakats (Halt band), in CSS-px: Breitbild das Fenster aus dem Foto von Erik (11.11.2026, Seitenverhältnis 1,845), hochkant ein Handy (wie das Muster).
export const FENSTER = { d: { w: 2450, h: 1328 }, n: { w: 390, h: 844 } };
// Freie Höhe im Bezugsfenster (px von oben: Kopfleiste; von unten: ruhiger Rand .rand, 150 bis 210 px). fMax .66: das Plakat füllt rund zwei Drittel der Bildbreite (Erik, 11.11.2026, zum Muster), fMin: nie schmaler.
export const FREI = { d: { oben: 68, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
export const SPALT = .35;          // Zuschlag zur Tiefenstaffel (Einheiten), Luft zwischen dem Fuß der hinteren und der Oberkante der vorderen Schrift im Bild
export const PERSP = 4;            // Grad, die für die Staffel von der Kamerahöhe abgezogen werden: nahe Schrift wird unter flacherem Winkel gesehen als die Bildmitte
export const BASIS = .2;           // Grundlinie über dem Boden in Schrifthöhen (wie K.word: Unterlängen bleiben über dem Bogen)
// Namen der Gruppen in der Sprache des Plakats: eine Zeile Inter 900, ohne Abdruck im Bogen; Satz leicht (300) in der Tinte des Plakats.
export const TITEL = { lh: 1.08, fett: 900, satz: 300 };
export const ZUGANG = 9;           // Eingang der Insel liegt mindestens so weit vor dem Weg des Punktes (Einheiten, z); masse().zugang rechnet dazu die vordersten Flächen des Plakats und den unteren Bildrand ein
export const AUSGANG_RAND = 2.5;   // der Weg biegt so weit rechts hinter der letzten Gruppe nach hinten zum Ausgang ab (und so weit reicht das Papier rechts über die letzte Gruppe hinaus)
const SLH = 1.55;                  // Zeilenabstand von typo("text") (raumtext.js)
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
export const druckH = (e, z, lh = 1.3) => e * (.2 + lh * (z - 1) + 1.18);   // Höhe eines Drucks mit z Zeilen (kern.js printTex)

// ---------- Bauplan (Bauzustand b) ----------
// Haltewerte wie das Muster: eingang 0, band .3, agentur .5, unternehmen .7, team .9, ausgang .9. Halt band: die Fahrt dorthin baut bis FAHRT_BAU.plakat (Kopf, „selbst“, „geprüft“ stehen auf), das Ereignis
// von da bis .3 blendet Satz 1 und den Rest von Satz 2 ein. Halt einer Gruppe: die Fahrt dorthin stellt den Namen auf (FAHRT_BAU.gruppe), das Ereignis blendet den Satz ein.
export const BAU = { eingang: 0, band: .3, agentur: .5, unternehmen: .7, team: .9, ausgang: .9 };
export const ORD = ["eingang", "band", "agentur", "unternehmen", "team", "ausgang"];
export const NAMEN = ["agentur", "unternehmen", "team"];
export const FAHRT_BAU = { plakat: .22, gruppe: .12 };
export const EREIGNIS_SEK = { plakat: 2.4, gruppe: 1.0 };            // Sekunden des Ereignisses (zwei Sätze in drei Schritten, bzw. ein Satz)
export const FAHRT_SEK = [3.2, 3, 2.6, 2.6, 2];                    // Fahrten eingang → band → agentur → unternehmen → team → ausgang
export const SAETZE_PLAKAT = [SATZ1, SATZ2];
// Fenster in b: frühe Teile (Kopf und die beiden großen Wörter: t0, d Aufstehen in der Fahrt), Sätze (on, fade: Einblenden nacheinander im Ereignis)
export function fensterPlakat() {
  const b0 = FAHRT_BAU.plakat, s = (BAU.band - b0) / SAETZE_PLAKAT.length;
  return { frueh: { t0: .03, d: .1 }, saetze: SAETZE_PLAKAT.map((_, k) => ({ on: b0 + s * k + .003, fade: s * .8 })) };
}
// Fenster in b für die Gruppe i (0 … 2): Name (Lettern) in der Fahrt zum eigenen Halt, Satz im Ereignis dort
export function fensterGruppe(i) {
  const p = BAU[ORD[1 + i]], b1 = p + FAHRT_BAU.gruppe, e = BAU[NAMEN[i]] - b1;
  return { p, titel: { t0: p + .03, d: .06 }, satz: { on: b1 + e * .1, fade: e * .6 } };
}

// ---------- Plakat „Selbst geprüft“ ----------
// Maße in Prozent der Plakatbreite (Breite 100): x linke Kante der Schrift, y Grundlinie(n), s Schriftgröße, wt Gewicht, lh Zeilenabstand in Schrifthöhen, zeilen von Hand gesetzt, em Breite der breitesten Zeile
// in em (Inter, in der geladenen Schrift gemessen am 12.11.2026, window.__zusammenarbeitRaum.gemessen, mit rund 1 % Zuschlag; die Szene misst erneut und meldet Abweichungen über 3 %). h Plakathöhe, inhalt Höhe des Inhalts (y0 Oberkante der obersten
// Schrift, y1 Unterkante der untersten), anker Plakatzeile, deren Tiefe tiefe ist, linie die rote Linie (Weg des Punktes, y Mitte der Linie, x1 Mitte des Punktes am Halt).
// ebenen: Flächen mit gemeinsamer Tiefe; boden = Plakatzeile, auf der die Ebene steht, wenn ihr Name in P.tiefen null ist. Teil: ebene, satz (−1 Kopf, 0 Satz 1, 1 Satz 2), stufe (Reihenfolge der Teile eines
// Satzes im Ereignis), frueh (steht schon in der Fahrt auf, zählt im Wortlaut trotzdem zu seinem Satz), stehend (Lettern auf Scharnier, K.word, ohne Abdruck) oder freie Fläche (K.print), hi (Texturauflösung).
export const PLAKAT = {
  d: {
    h: 100 * 9 / 16, inhalt: { y0: 5.1, y1: 54.1 }, anker: 51.5, linie: { y: 21.5, x0: 6, x1: 94 },
    ebenen: { kopf: { boden: 8.4 }, satz1: {}, intro: {}, hero: { boden: 41.0 }, fuss: { boden: 51.5 } },
    teile: [
      { id: "kopf", ebene: "kopf", satz: -1, stehend: true, zeilen: ["Zusammenarbeit"], em: 6.95, x: 62.7, y: [8.4], s: 4.5, wt: 100, hi: 2 },   // Grundlinie auf der ersten Zeile von Satz 1; steht weit hinten auf dem Boden (die Papierkante dahinter bleibt über dem Bild)
      { id: "satz1", ebene: "satz1", satz: 0, stehend: false, zeilen: ["Ich arbeite ganz remote", "und nehme KI-Werkzeuge", "dazu, wo sie mir", "Arbeit abnehmen."], em: 10.8, x: 6, y: [8.4, 11.5, 14.6, 17.7], s: 2.15, wt: 200, lh: 3.1 / 2.15, hi: 2 },
      { id: "intro", ebene: "intro", satz: 1, stufe: 0, stehend: false, zeilen: ["Was die KI vorschlägt, entscheide ich,", "und raus geht nur, was ich"], em: 17.4, x: 6, y: [27.4, 30.3], s: 1.75, wt: 700, lh: 2.9 / 1.75, hi: 2 },
      { id: "selbst", ebene: "hero", satz: 1, stufe: 1, frueh: true, stehend: true, zeilen: ["selbst"], em: 3.05, x: 6, y: [41.0], s: 12.5, wt: 900, hi: 4 },
      { id: "geprueft", ebene: "fuss", satz: 1, stufe: 2, frueh: true, stehend: true, zeilen: ["geprüft"], em: 3.68, x: 6, y: [51.5], s: 12.5, wt: 900, hi: 4 },
      { id: "habe", ebene: "fuss", satz: 1, stufe: 3, stehend: true, zeilen: ["habe."], em: 2.32, x: 54.2, y: [51.5], s: 2.3, wt: 200, hi: 2 }
    ]
  },
  n: {
    h: 100 * 16 / 9, inhalt: { y0: 11.5, y1: 140.8 }, anker: 140, linie: { y: 56, x0: 8, x1: 44 },
    ebenen: { kopf: {}, satz1: {}, intro: {}, hero: {}, fuss: {}, habe: {} },
    teile: [
      { id: "kopf", ebene: "kopf", satz: -1, stehend: false, zeilen: ["Zusammenarbeit"], em: 6.95, x: 8, y: [16], s: 6.2, wt: 100, hi: 2 },
      { id: "satz1", ebene: "satz1", satz: 0, stehend: false, zeilen: ["Ich arbeite ganz remote", "und nehme KI-Werkzeuge", "dazu, wo sie mir", "Arbeit abnehmen."], em: 10.8, x: 8, y: [30, 35.5, 41, 46.5], s: 3.8, wt: 200, lh: 5.5 / 3.8, hi: 2 },
      { id: "intro", ebene: "intro", satz: 1, stufe: 0, stehend: false, zeilen: ["Was die KI vorschlägt,", "entscheide ich, und raus", "geht nur, was ich"], em: 11.5, x: 8, y: [66, 71, 76], s: 3.0, wt: 700, lh: 5 / 3, hi: 2 },
      { id: "selbst", ebene: "hero", satz: 1, stufe: 1, frueh: true, stehend: false, zeilen: ["selbst"], em: 3.05, x: 8, y: [96], s: 21, wt: 900, hi: 4 },
      { id: "geprueft", ebene: "fuss", satz: 1, stufe: 2, frueh: true, stehend: false, zeilen: ["geprüft"], em: 3.68, x: 8, y: [119], s: 21, wt: 900, hi: 4 },
      { id: "habe", ebene: "habe", satz: 1, stufe: 3, stehend: false, zeilen: ["habe."], em: 2.32, x: 8, y: [140], s: 3.8, wt: 200, hi: 2 }
    ]
  }
};
const FUSS = .02;                  // Grundlinie stehender Lettern über dem Boden (Einheiten)
const RAD = Math.PI / 180;

// ---------- Maße ----------
// Plakat im Raum (Halt band), Rechnung wie das Muster: Kamera bei (0, h, cz) blickt unter el nach unten (fwd = (0, −sin el, −cos el), up = (0, cos el, −sin el)). Eine Plakatzeile py steht im Bild bei vv(py)
// (−1 unten … 1 oben); ein Punkt (px, py) auf einer Fläche in der Tiefe d liegt bei x = (px − 50)/50 · d · th, y = h − d · nenn(py), z = cz − d · (cos el + vv · tv · sin el).
// Einpassen ins Bezugsfenster (FENSTER, FREI): breite = Anteil der Bildbreite, den die Plakatbreite füllt, A = Seitenverhältnis des gerechneten Plakats, versatz = Verschiebung der Plakatmitte gegen die Bildmitte.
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
    const t = { ...def, d, e, n, B: [xW(def.x, d), yW(yl, d), zW(yl, d)] };                   // B: linker Punkt der Grundlinie der letzten Zeile
    if (def.stehend) { t.zb = t.B[2] + t.B[1] * te; t.base = t.B[1] / ce; }                   // Scharnier am Boden (z) und Abstand der Grundlinie davon, gemessen auf der geneigten Fläche
    return t;
  });
  // Ausdehnung: Ecken der Textflächen in der Welt (Breite aus em)
  const X = [1, 0, 0], Y = [0, ce, -se];
  const ext = { x0: 1e9, x1: -1e9, y1: 0, z0: 1e9, z1: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  for (const t of teile) {
    const pitch = (t.lh || 1) * t.e, w = t.em * t.e;
    t.W = w;
    for (const [a, b] of [[0, -.25 * t.e], [w, -.25 * t.e], [w, (t.n - 1) * pitch + .8 * t.e], [0, (t.n - 1) * pitch + .8 * t.e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
  }
  // Weg des Punktes: Linie in z 0 (Tiefe dW), der Punkt steht am Halt am rechten Ende, der Eingang liegt links neben dem Bildrand (die Linie läuft von links ins Bild)
  const dW = h / nenn(PL.linie.y), xR = xW(PL.linie.x1, dW), xL = xW(PL.linie.x0, dW);
  const einX = Math.min(-dW * tv * FENSTER[f].w / FENSTER[f].h - pl.einRand, ext.x0 - PAD - .4);   // links neben dem Bildrand des Bezugsfensters und links vom ganzen Inhalt
  const bildUnten = cz - h * (ce - tv * se) / (se + tv * ce);                                   // Boden am unteren Bildrand (z): davor muss die Insel noch Boden haben
  nimm(xR, 0, 0);
  const L = pl.tiefe;
  return {
    art: "plakat", fit, gx: 0, dot: xR, xL, einX, teile, h, cz, el: Q.el.plakat, ang: Math.PI / 2 - el, th, tv, bildUnten, ebene,
    kam: { pos: [0, h, cz], ziel: [0, h - L * se, cz - L * ce], L, hx: L * th },                   // Haltekamera: Ort, Blickpunkt, halbe Bildbreite am Blickpunkt (Rezept)
    x0: ext.x0, x1: ext.x1, top: ext.y1, zBack: ext.z0, zMin: ext.z0, zMax: Math.max(ext.z1, 0)
  };
}

// Kamerastellung vor einer Motivbox wie werkzeug/rahmen.mjs rahmen() (gleiche Rechnung, hier nachgebaut, weil stationen.js diese Datei im Browser lädt und kein Werkzeug einbinden soll): Abstand per Halbierung,
// bis Höhen- oder Breitenanteil der Umgrenzung passt, Umgrenzung in die Bildmitte geschoben, dann der Versatz. Liefert Ort, Blickpunkt und die Achsen (fwd, right, up).
const ASPEKT = { d: 1440 / 900, n: 390 / 844 };                      // Bezugsform (rahmen.mjs ASPEKT)
function rahmenKamera(box, { anteil, az, el, fov, aspekt, maxBreite, versatz }) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const c = []; for (const x of [box[0][0], box[1][0]]) for (const y of [box[0][1], box[1][1]]) for (const z of [box[0][2], box[1][2]]) c.push([x, y, z]);
  const ca = Math.cos(el * RAD), d = [Math.sin(az * RAD) * ca, Math.sin(el * RAD), Math.cos(az * RAD) * ca], tv = Math.tan(fov / 2 * RAD), th = tv * aspekt;
  let ziel = [0, 1, 2].map(i => (box[0][i] + box[1][i]) / 2), dist = 1;
  const kam = () => {
    const pos = ziel.map((v, i) => v + d[i] * dist); let f = sub(ziel, pos); const l = Math.hypot(...f); f = f.map(x => x / l);
    let r = cross(f, [0, 1, 0]); const rl = Math.hypot(...r); r = rl < 1e-4 ? [Math.cos(az * RAD), 0, -Math.sin(az * RAD)] : r.map(x => x / rl);
    return { pos, fwd: f, right: r, up: cross(r, f) };
  };
  const umgrenzung = k => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of c) { const rel = sub(q, k.pos), z = dot(rel, k.fwd); if (z <= 1e-3) return null; const x = dot(rel, k.right) / (z * th), y = dot(rel, k.up) / (z * tv); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { h: (y1 - y0) / 2, b: (x1 - x0) / 2, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };
  const radius = Math.max(...c.map(q => Math.hypot(...sub(q, ziel))));
  for (let runde = 0; runde < 6; runde++) {
    let lo = radius * .3, hi = radius * 4000;
    const f = D => { dist = D; const e = umgrenzung(kam()); return e ? Math.max(e.h / anteil, e.b / maxBreite) : 1e9; };
    for (let i = 0; i < 80; i++) { const mid = Math.sqrt(lo * hi); if (f(mid) > 1) lo = mid; else hi = mid; }
    dist = hi; const u = umgrenzung(kam()); if (!u) break;
    const k = kam(), dx = u.cx * dist * th, dy = u.cy * dist * tv;
    if (Math.abs(u.cx) < 1e-4 && Math.abs(u.cy) < 1e-4) break;
    ziel = ziel.map((v, i) => v + k.right[i] * dx + k.up[i] * dy);
  }
  if (versatz[0] || versatz[1]) { const k = kam(); ziel = ziel.map((v, i) => v - k.right[i] * versatz[0] * dist * th - k.up[i] * versatz[1] * dist * tv); }
  const k = kam(); return { pos: k.pos, ziel, fwd: k.fwd, right: k.right, up: k.up, dist };
}

const cot = g => 1 / Math.tan((g - PERSP) * Math.PI / 180);
export const luecke = (h, g) => h * cot(g) + SPALT;                // Tiefenabstand hinter einer Schrift der Höhe h, in dem die dahinter liegende Schrift frei im Bild steht
// Breite der Namen in em (Inter 900, gemessen 12.11.2026, mit Zuschlag); die Szene misst erneut und meldet, wenn sie größer ist
const EM = { Agentur: 4.05, Unternehmen: 6.75, Team: 2.65 };
const emZeile = s => s.split(" ").reduce((a, t) => a + (EM[t] || t.length * .6), 0);

export function masse(f) {
  const N = f === "n", Q = P[f], el = Q.el, gp = Q.g, elG = el.gruppe * RAD;
  // ----- Halt band: das Plakat im Raum -----
  const plakat = plakatBauen(f);
  // ----- Gruppen: Name hinten (stehend, geneigt), Satz davor (Fläche senkrecht zur Blickachse), Punkt davor -----
  const gruppen = GRUPPEN.map((p, i) => {
    const hTit = druckH(gp.titelE, 1, TITEL.lh), wTit = emZeile(p.titel) * gp.titelE;
    const hSat = druckH(gp.satzE, gp.satzZeilen[i], SLH);
    const cw = Math.max(gp.satzBreite, wTit);
    const zSat = -gp.punkt, zTit = zSat - luecke(hSat * Math.cos(elG) + BASIS * gp.satzE, el.gruppe) - gp.luft;   // luft: Zuschlag, damit der Name auch über einem Satz mit voller Zeilenzahl frei steht
    const xText = -cw / 2, x0 = xText, x1 = xText + cw;
    const top = Math.max(hTit, hSat) * Math.cos(elG) + BASIS * gp.titelE, zBack = zTit - hTit * Math.sin(elG) - .1;
    // Linke Kante des Namens so, dass sie am Halt im Bild mit der linken Kante des Satzes fluchtet: der Name steht weiter hinten, gleiche Welt-x läge im Bild näher an der Mitte. Dafür die Haltekamera
    // dieser Gruppe wie im Rezept rechnen (rahmenKamera, Box wie boxen unten, Kamera in x über dem Punkt) und die Tiefen der linken Grundlinienpunkte von Name und Satz entlang der Blickachse vergleichen.
    const kam = rahmenKamera([[x0, 0, zBack - .05], [x1, top + .05, .05]], { anteil: Q.kamera.anteil, az: 0, el: el.gruppe, fov: FOV[f], aspekt: ASPEKT[f], maxBreite: Q.kamera.maxBreite, versatz: Q.kamera.versatz });
    const tiefe = (y, z) => (y - kam.pos[1]) * kam.fwd[1] + (z - kam.pos[2]) * kam.fwd[2];
    const xTit = xText * tiefe(BASIS * gp.titelE, zTit) / tiefe(BASIS * gp.satzE, zSat);
    return {
      i, p, gx: 0, x0, x1, cw, xText,                                 // Box in der Breite der Satzspalte: der Name weiter hinten erscheint im Bild innerhalb derselben Kanten
      titel: { x: xTit, z: zTit, h: hTit, w: wTit },
      satz: { x: xText, z: zSat, h: hSat, zeilen: gp.satzZeilen[i], breite: gp.satzBreite },
      top, zBack, zMin: zBack, zMax: zSat
    };
  });
  // ----- Lage der Gruppen nebeneinander: der Punkt steht an den Halten bei gx -----
  let rechts = plakat.x1;
  gruppen.forEach((G, i) => { G.gx = rechts + (i ? gp.gruppe : Q.plakat.gruppeNach) - G.x0; rechts = G.gx + G.x1; });
  const alle = [plakat, ...gruppen];
  const inhalt = { x0: plakat.x0, x1: rechts, z0: Math.min(...alle.map(G => G.zMin)), z1: Math.max(...alle.map(G => G.zMax)) };
  // ----- Motivboxen der Halte (Szenenkoordinaten): ganze Gruppe samt Punkt davor -----
  const box = G => [[G.gx + G.x0, 0, G.zBack - .05], [G.gx + G.x1, G.top + .05, .05]];
  const boxen = { band: [[plakat.x0, 0, plakat.zMin - .05], [plakat.x1, plakat.top + .05, plakat.zMax + .05]], agentur: box(gruppen[0]), unternehmen: box(gruppen[1]), team: box(gruppen[2]) };
  return {
    N, Q, el, plakat, gruppen, inhalt, boxen, xExit: rechts + AUSGANG_RAND, dots: [plakat.dot, ...gruppen.map(G => G.gx)],
    zugang: Math.max(ZUGANG, inhalt.z1 + PAD + .5, plakat.bildUnten + 1.5),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: inhalt.z0 - PAD - .6, z1: inhalt.z1 + PAD }, top: Math.max(...alle.map(G => G.top))
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte so, dass der Eingang kurz vor dem Punkt des Halts band liegt und die Inhalte beider Formate hineinpassen ----------
// Eingang links neben dem Bildrand am Halt band (plakat.einX, dort läuft die Linie von links ins Bild; links vom Inhalt), z = zugang; Ausgang hinten in der Flucht des Wegs rechts der letzten Gruppe.
// Die Insel ist so klein wie möglich: der kleinste Radius (Schritt .5), bei dem beide Formate hineinpassen. Szenenlänge bleibt 560 (stationen.js), darum kein len.
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.plakat.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 12; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80) };
})();
