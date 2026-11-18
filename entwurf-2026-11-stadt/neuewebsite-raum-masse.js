// Stellgrößen und Maße der Testfassung „Schrift frei im Raum“ der Szene neuewebsite (Testfassung vom 11.11.2026, Szene: neuewebsite-raum.js, Rezept: werkzeug/haltepunkte/neuewebsite-raum.mjs).
// Reine Daten und Rechnung ohne three.js und ohne Browser (wie neuewebsite-schirme.js): Szene, Rezept (Kamera) und stationen.js (Insel) rechnen dieselben Zahlen. Darum stehen die Stellgrößen hier und nicht
// in neuewebsite-raum.js (die Szene lädt raumtext.js und bildschirm.js, die in Node nicht laufen).
//
// So ändern: eine Zahl in P (unten) ändern, dann `node werkzeug/haltepunkte-bauen.mjs neuewebsite --rezept werkzeug/haltepunkte/neuewebsite-raum.mjs --aus haltepunkte/neuewebsite-raum.js` im Seitenordner,
// Seite neu laden. Lage, Staffelung, Kamera und Insel folgen den Zahlen. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0; alles andere steht dahinter (z < 0).
//
// Halt wand = Plakat A „Streng“ (entwurf-2026-11/typo-proben, Inter) im Raum. Die Kamera am Halt schaut unter dem Winkel el schräg auf den Boden. Was auf dem Boden weiter hinten liegt, steht im Bild weiter oben:
// die Plakathöhe wird zur Raumtiefe. Jedes Teil des Plakats (PLAKAT) ist eine ebene Fläche, die senkrecht zur Blickachse der Haltekamera steht (gegen den Boden um 90° − el geneigt, Oberkante nach hinten),
// in der Tiefe d vor der Kamera und mit der Schriftgröße s · d · tan(fov/2) · Seitenverhältnis / 50 (Größe wächst mit der Entfernung). Die Fläche liegt parallel zur Bildebene: am Halt keine perspektivische
// Verzerrung, die Buchstabenstämme stehen senkrecht (die Ursache der früher schräg stehenden Zeilenteile: aufrechte Flächen unter einer 28° bis 30° geneigten Kamera, siehe neuewebsite-raum.js).
// Lage im Bild (Halt wand): eingepasst nach der Breite, Plakatkanten = Bildkanten, solange der Inhalt in die Höhe zwischen Kopfleiste und ruhigem Rand passt; dann nach der Höhe (FENSTER, FREI, plakatFit()).
// Die Stellung der Kamera ist fest (Haltepunkte), sie kennt nur das Bezugsfenster FENSTER; in anderen Fensterverhältnissen steht das Plakat mit Rand (breiter) oder angeschnitten (schmaler) im Bild (kern.js zoomt am Halt nicht).
// Teile mit Namen in tiefen: null = steht mit der Grundlinie auf dem Boden (Tiefe folgt aus der Plakatzeile, Lettern ohne Abdruck), Zahl = Anteil an tiefe, die Fläche schwebt dann vor dem Boden.
//
// Geräte: Je Halt eine Gruppe, in der Tiefe gestaffelt, hinten die Überschrift (und beim Gerät das Gerät), davor Satz, ganz vorn Adresse, davor der Punkt.
// Staffel: Eine Zeile verdeckt aus der Kamerahöhe el den Boden dahinter auf die Länge Höhe / tan(el); darum liegt jede Schrift hinter der vorderen um luecke() = Höhe · cot(el − PERSP) + SPALT,
// und keine verdeckt den Fuß der anderen (Regel aus betreuung.js). Die Höhen kommen aus den Zeilenzahlen (satzZeilen, Höchstwerte; die Szene meldet in der Konsole, wenn ein Satz mehr Zeilen braucht).
// Breitbild (d): Gerät links, daneben der Projektname, davor Satz und Adresse in der Spalte rechts vom Gerät. Hochkant (n): Gerät hinten, davor Projektname, Satz und Adresse in einer Spalte.
import { masse as masseAlt, druckH } from "./neuewebsite-schirme.js";
import { SAETZE, PROJEKTE } from "./inhalt/neuewebsite.js";

// ---------- Stellgrößen ----------
// Formate: d = Breitbild, n = hochkant. el: Kamerahöhe in Grad (Halt wand / Halte der Geräte). kamera: Bildanteil der Höhe, größte Breite, Versatz (Rezept, rahmen.mjs), nur für die Halte der Geräte.
// plakat (Halt wand): tiefe Abstand der Haltekamera zur Ankerfläche („Website“ Breitbild, Turm hochkant) in Welteinheiten entlang der Blickachse = Maßstab der ganzen Gruppe (größer: Schrift größer gebaut,
//   Kamera höher, Insel größer); versatz zusätzlicher Versatz der Plakatmitte gegen die Bildmitte (halbe Bildhöhen, + = nach oben; die Grundlage rechnet plakatFit() aus FENSTER und FREI); tiefen Tiefe der Flächen als Anteil an tiefe (Namen in PLAKAT.ebenen, null = auf dem Boden);
//   gruppeNach freier Abstand zwischen dem Plakat und der ersten Gruppe; einRand Abstand des Eingangs links neben dem Bildrand.
// g (Geräte): layout "neben" | "vor", titelE / satzE / adrE Schrifthöhen von Projektname, Satz und Adresse, satzBreite Breite der Textspalte, satzZeilen Höchstzahl der Zeilen je Satz (onkologie,
//   soundhealing, baeckerei), spalt Abstand Gerät zur Textspalte (nur neben), punkt Abstand Punkt zur Adresse, gruppe freier Abstand zwischen zwei Gruppen.
export const P = {
  d: {
    el: { wand: 28, geraet: 24 }, kamera: { anteil: .8, maxBreite: .86, versatz: [0, .12] },
    plakat: { tiefe: 22, versatz: 0, tiefen: { neue: null, website: null, mitte: null, links: .4, rechts: .52 }, gruppeNach: 3.5, einRand: 1.2 },
    g: { layout: "neben", titelE: .66, satzE: .21, adrE: .23, satzBreite: 6, satzZeilen: [3, 5, 3], spalt: .8, punkt: 1.1, gruppe: 1.5 }
  },
  n: {
    el: { wand: 30, geraet: 28 }, kamera: { anteil: .8, maxBreite: .9, versatz: [0, .1] },
    plakat: { tiefe: 18, versatz: 0, tiefen: { turm: 1, satz1: .85, block: .68, satz3: .48 }, gruppeNach: 3, einRand: 1.2 },
    g: { layout: "vor", titelE: .46, satzE: .2, adrE: .22, satzBreite: 3.8, satzZeilen: [5, 7, 4], spalt: 0, punkt: 1, gruppe: 1.2 }
  }
};
export const FOV = { d: 32, n: 44 };                                 // senkrechtes Blickfeld in Grad (kern.js fovOf, rahmen.mjs FOV)
// Bezugsfenster des Plakats (Halt wand), in CSS-px: Breitbild das Fenster aus dem Foto von Erik (11.11.2026, Seitenverhältnis 1,845), hochkant ein Handy. Für dieses Fenster steht das Plakat so im Bild, wie FREI es sagt.
// (Die übrigen Halte rechnen weiter mit der Bezugsform 1,6 / 0,462 von rahmen.mjs und kern.js KAM_REF.)
export const FENSTER = { d: { w: 2450, h: 1328 }, n: { w: 390, h: 844 } };
// Freie Höhe im Bezugsfenster, in px von oben und unten: oben die Kopfleiste (72 px, direkt.html .top; Marke links oben), unten der ruhige Rand (.rand: Verlauf in Bildfarbe, 150 bis 210 px hoch, in den untersten
// rund 55 % dicht, darüber auslaufend; das 3D-Bild ist dort überdeckt, nur das scharfe HTML am Halt liegt darüber). Die Plakatzeilen sollen ganz in dieser Höhe stehen; ist der Inhalt bei Breitenanpassung höher,
// wird das Plakat schmaler (Anteil der Bildbreite), höchstens bis fMin (darunter verschwände der Anschnitt von „Website“ bzw. des Turms; 1 = nie schmaler als das Bild: die untersten Zeilen liegen dann im Rand).
// fMax (Erik, 11.11.2026: „die schrift ist riesig, da kann man doch easy noch etwas rauszoomen … dann passts auch überall“): Obergrenze der Plakatbreite im Bezugsfenster, geht fMin vor. Breitbild erst .8,
// dann .66 (Erik, 11.11.2026, zum Halt mit .8: „die kamera darf hier immernoch weiter weg sein“; „Neue“ stand dicht unter der Kopfleiste): das ganze Plakat steht mit Luft im Bild und passt ohne Beschnitt in
// Fenster ab Seitenverhältnis 1,845 · .66 = 1,22 (breitere Fenster zeigen mehr Rand); „Website“ füllt rund zwei Drittel der Bildbreite.
export const FREI = { d: { oben: 68, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
export const SPALT = .35;          // Zuschlag zur Tiefenstaffel (Einheiten), Luft zwischen dem Fuß der hinteren und der Oberkante der vorderen Schrift im Bild
export const PERSP = 4;            // Grad, die für die Staffel von der Kamerahöhe abgezogen werden: nahe Schrift wird unter flacherem Winkel gesehen als die Bildmitte
export const BASIS = .2;           // Grundlinie über dem Boden in Schrifthöhen (wie K.word: Unterlängen bleiben über dem Bogen)
// Projektname an den Geräten in der Sprache des Plakats (Erik, 11.11.2026: „die typo kann da auch noch schicker bei den referenzen“): Wortpaar in Inter, erstes Wort fett, der Rest hauchdünn,
// gleiche Größe, zwei Zeilen dicht übereinander auf einem Scharnier, ohne Abdruck im Bogen (wie die Lettern des Plakats). Satz leicht in der Farbe der Lettern, Adresse kräftig und rot.
// lh: Abstand der beiden Grundlinien in Schrifthöhen; fett / duenn / satz / adr: Gewichte (hochkant steht der Name kleiner, darum dort 200 statt 100).
export const TITEL = { lh: 1.08, fett: 900, duenn: { d: 100, n: 200 }, satz: 300, adr: 700 };
export const ZUGANG = 9;           // Eingang der Insel liegt mindestens so weit vor dem Weg des Punktes (Einheiten, z); masse().zugang rechnet dazu die vordersten Flächen des Plakats und den unteren Bildrand ein
export const AUSGANG_RAND = 1.5;   // der Weg biegt so weit rechts hinter der letzten Gruppe nach hinten zum Ausgang ab
const SLH = 1.55;                  // Zeilenabstand von typo("text") / typo("link") (raumtext.js)
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)

// ---------- Bauplan (Bauzustand b) ----------
// Haltewerte wie die Wandfassung: eingang 0, wand .3, onkologie .5, soundhealing .7, baeckerei .9, ausgang .9. Halt wand: Die Fahrt dorthin baut bis FAHRT_BAU.wand (Titel steht auf), das Ereignis
// von da bis .3 blendet die drei Sätze nacheinander ein. Halt eines Geräts: die Fahrt dorthin baut FAHRT_BAU.geraet (Projektname; Gerät und Bildschirmfoto stehen seit der Fahrt zum Halt wand, GERAET_FRUEH), das Ereignis den Rest (Satz, Adresse).
export const BAU = { eingang: 0, wand: .3, onkologie: .5, soundhealing: .7, baeckerei: .9, ausgang: .9 };
export const ORD = ["eingang", "wand", "onkologie", "soundhealing", "baeckerei", "ausgang"];
export const NAMEN = ["onkologie", "soundhealing", "baeckerei"];
export const FAHRT_BAU = { wand: .22, geraet: .12 };
export const EREIGNIS_SEK = { wand: 2.4, geraet: 1.2 };            // Sekunden des Ereignisses (drei Sätze, bzw. Satz und Adresse)
export const FAHRT_SEK = [3.2, 3, 2.6, 2.6, 2];                    // Fahrten eingang → wand → onkologie → soundhealing → baeckerei → ausgang
// Fenster in b: Titel von „Neue Website“ (t0, d: Aufstehen), Sätze (on, fade: Einblenden), nacheinander im Ereignis
export function fensterWand() {
  // Sätze (Erik, 12.11.2026: „es dauert zu lang, bis nach dem Titel der zusätzliche Text erscheint“): der erste Satz beginnt gleich nach dem Titel (Titel steht bei .13, Satz bei .135, noch in der Fahrt),
  // die weiteren folgen gleichmäßig bis kurz vor Ende des Ereignisses (BAU.wand - .02); vorher begann der erste Satz erst bei Ankunft (.223), zwei Zehntel Bauzustand nach dem Titel
  const b0 = .135, s = (BAU.wand - .02 - b0) / SAETZE.length;
  return { titel: { t0: .03, d: .1 }, saetze: SAETZE.map((_, k) => ({ on: b0 + s * k, fade: s * .8 })) };
}
// Fenster in b für das Gerät i (0 … 2). Gerüst, Gerät und Bildschirmfoto aller drei Geräte entstehen gestaffelt schon in der Fahrt zum Halt wand (b unter FAHRT_BAU.wand) und bleiben stehen
// (Erik, 11.11.2026: „mockup immer sichtbar lassen und früh sichtbar machen“; vorher baute sich jedes Gerät erst in der Fahrt zum eigenen Halt). Projektname (Lettern) in der Fahrt zum
// eigenen Halt, Satz und Adresse im Ereignis dort.
export const GERAET_FRUEH = { ab: .03, schritt: .03 };              // Beginn des ersten Geräts in b, Abstand zum nächsten; das letzte Foto steht bei ab + 2 · schritt + .105 = .195
export function fensterGeraet(i) {
  const p = BAU[ORD[1 + i]], b1 = p + FAHRT_BAU.geraet, e = BAU[NAMEN[i]] - b1, g = GERAET_FRUEH.ab + GERAET_FRUEH.schritt * i;
  return { p, geruest: [g, g + .035], geraet: [g + .025, g + .075], titel: { t0: p + .03, d: .06 }, foto: [g + .07, g + .105], satz: { on: p + .095, fade: .012 }, adr: { on: p + .115, fade: .012 } };       // Satz gleich nach dem Namen (Name steht bei p + .09), Adresse kurz danach: beides schon in der Fahrt zum Halt (vorher Satz bei Ankunft, Adresse in der Mitte des Ereignisses)
}

// ---------- Plakat A „Streng“ (entwurf-2026-11/typo-proben/index.html, Artikel „poster a quer“ und „poster a hoch“) ----------
// Maße der Vorlage in Prozent der Plakatbreite (Breite 100): x linke Kante der Schrift, y Grundlinie(n) (die Vorlage steht unter --y), s Schriftgröße, wt Gewicht, lh Zeilenabstand in Schrifthöhen
// (Abstand der Grundlinien / s), zeilen von Hand gesetzt (Umbruch wie auf dem Plakat), em Breite der breitesten Zeile in em (Inter, opsz 32, Summe der Zeichenbreiten ohne Kerning, mit fontTools am
// Variablenschrift-Instanz gemessen: obere Grenze, die echte Zeile ist durch das Kerning bis zu 2 % schmaler). h Plakathöhe, inhalt Höhe des Inhalts (y0 Oberkante der obersten Schrift, y1 Unterkante der
// untersten; im Hochformat endet das Wort „Website“ des Turms zuunterst), anker Plakatzeile, deren Tiefe tiefe ist (Breitbild: Grundlinie von „Website“, hochkant: Unterkante des Turms, dort steht er auf dem
// Boden), linie die rote Linie (Weg des Punktes, y Mitte der Linie, x1 Mitte des Punktes). ebenen: Flächen mit gemeinsamer Tiefe; boden = Plakatzeile, auf der die Ebene steht, wenn ihr Name in P.tiefen null ist.
// Teil: ebene, satz (−1 Kopf, 0 … 2 Satz 1 … 3 des Leistungssatzes), stufe (Reihenfolge innerhalb eines Satzes mit mehreren Teilen), stehend (Lettern auf Scharnier am Boden, K.word, ohne Abdruck: im Plakat
// läge er bei den geneigten Wörtern versetzt hinter dem Scharnier und zeigte sich als blasses Doppel) oder freie Fläche (K.print), dreh (hochkant: Schrift um 90° im Uhrzeigersinn gedreht wie .vr der Vorlage:
// x ist dann die senkrechte Grundlinie, y der Anfang des Wortes), hi (Texturauflösung, kern.js printTex: Vielfaches von 120 px je em; am Halt liegt scharfes HTML darüber, die Textur gilt unterwegs).
// Die linke Kante einer mehrzeiligen Spalte ist ein Mittelwert der Zeilen der Vorlage (die Vorlage rückt einzelne Zeilen um Zehntel optisch ein).
export const PLAKAT = {
  d: {
    h: 100 * 9 / 16, inhalt: { y0: 5.1, y1: 51.0 }, anker: 26.39, linie: { y: 28.69, x0: 6, x1: 94 },
    ebenen: { neue: { boden: 7.40 }, website: { boden: 26.39 }, mitte: { boden: 50.89 }, links: {}, rechts: {} },
    teile: [
      { id: "neue", ebene: "neue", satz: -1, stehend: true, zeilen: ["Neue"], em: 2.254, x: 5.75, y: [7.40], s: 3.10, wt: 100, hi: 2 },
      { id: "website", ebene: "website", satz: -1, stehend: true, zeilen: ["Website"], em: 4.084, x: 6.00, y: [26.39], s: 24.12, wt: 900, hi: 5 },
      { id: "links", ebene: "links", satz: 0, stehend: false, zeilen: ["Sie erzählen mir, was", "Sie vorhaben, und am", "Ende steht Ihre Website", "im Netz."], em: 9.792, x: 5.86, y: [33.25, 36.35, 39.45, 42.55], s: 2.15, wt: 200, lh: 3.10 / 2.15, hi: 2 },
      { id: "intro", ebene: "mitte", satz: 1, stufe: 0, stehend: true, zeilen: ["Alles dazwischen mache ich selbst:"], em: 16.271, x: 35.98, y: [32.82], s: 1.55, wt: 700 },
      { id: "wort1", ebene: "mitte", satz: 1, stufe: 1, stehend: true, zeilen: ["Konzept,"], em: 4.407, x: 35.83, y: [38.22], s: 4.40, wt: 900, hi: 2 },
      { id: "wort2", ebene: "mitte", satz: 1, stufe: 2, stehend: true, zeilen: ["Gestaltung,"], em: 5.707, x: 35.91, y: [42.44], s: 4.40, wt: 900, hi: 2 },
      { id: "wort3", ebene: "mitte", satz: 1, stufe: 3, stehend: true, zeilen: ["Technik,"], em: 4.19, x: 35.91, y: [46.66], s: 4.40, wt: 900, hi: 2 },
      { id: "wort4", ebene: "mitte", satz: 1, stufe: 4, stehend: true, zeilen: ["Text."], em: 2.485, x: 35.91, y: [50.89], s: 4.40, wt: 900, hi: 2 },
      { id: "rechts", ebene: "rechts", satz: 2, stehend: false, zeilen: ["Danach bin ich", "weiter für", "Sie da."], em: 6.146, x: 73.36, y: [44.29, 47.59, 50.89], s: 2.30, wt: 200, lh: 3.30 / 2.30, hi: 2 }
    ]
  },
  n: {
    h: 100 * 16 / 9, inhalt: { y0: 7.4, y1: 173.5 }, anker: 177, linie: { y: 158.0, x0: 8, x1: 44 },
    ebenen: { turm: {}, satz1: {}, block: {}, satz3: {} },
    teile: [
      { id: "turmNeue", ebene: "turm", satz: -1, stehend: false, dreh: true, zeilen: ["Neue"], em: 2.254, x: 75.51, y: [7.47], s: 6.40, wt: 100, hi: 2 },
      { id: "turmWebsite", ebene: "turm", satz: -1, stehend: false, dreh: true, zeilen: ["Website"], em: 4.084, x: 75.51, y: [23.30], s: 36.74, wt: 900, hi: 5 },
      { id: "satz1", ebene: "satz1", satz: 0, stehend: false, zeilen: ["Sie erzählen mir, was Sie", "vorhaben, und am Ende steht", "Ihre Website im Netz."], em: 12.172, x: 7.79, y: [10.98, 15.98, 20.98], s: 3.50, wt: 200, lh: 5 / 3.5, hi: 2 },
      { id: "intro", ebene: "block", satz: 1, stufe: 0, stehend: false, zeilen: ["Alles dazwischen mache ich selbst:"], em: 16.271, x: 7.96, y: [72.78], s: 2.45, wt: 700 },
      { id: "wort1", ebene: "block", satz: 1, stufe: 1, stehend: false, zeilen: ["Konzept,"], em: 4.407, x: 7.56, y: [84.46], s: 11.37, wt: 900, hi: 2 },
      { id: "wort2", ebene: "block", satz: 1, stufe: 2, stehend: false, zeilen: ["Gestaltung,"], em: 5.707, x: 7.78, y: [95.38], s: 11.37, wt: 900, hi: 2 },
      { id: "wort3", ebene: "block", satz: 1, stufe: 3, stehend: false, zeilen: ["Technik,"], em: 4.19, x: 7.78, y: [106.30], s: 11.37, wt: 900, hi: 2 },
      { id: "wort4", ebene: "block", satz: 1, stufe: 4, stehend: false, zeilen: ["Text."], em: 2.485, x: 7.78, y: [117.22], s: 11.37, wt: 900, hi: 2 },
      { id: "satz3", ebene: "satz3", satz: 2, stehend: false, zeilen: ["Danach bin ich weiter für Sie da."], em: 13.133, x: 7.67, y: [169.80], s: 3.50, wt: 200, hi: 2 }
    ]
  }
};
const FUSS = .02;                  // Grundlinie stehender Lettern über dem Boden (Einheiten)
const RAD = Math.PI / 180;

// ---------- Maße ----------
// Plakat im Raum (Halt wand), siehe Kopf. Rechnung: Kamera bei (0, h, cz) blickt unter el nach unten (Blickrichtung fwd = (0, −sin el, −cos el), Bildhoch up = (0, cos el, −sin el)). Eine Plakatzeile py steht im Bild
// bei vv(py) (−1 unten … 1 oben); ein Punkt (px, py) auf einer Fläche in der Tiefe d (entlang fwd) liegt bei x = (px − 50)/50 · d · th, y = h − d · nenn(py), z = cz − d · (cos el + vv · tv · sin el).
// Einpassen des Plakats ins Bezugsfenster (FENSTER, FREI): breite = Anteil der Bildbreite, den die Plakatbreite füllt (1 = Plakatkanten sind Bildkanten, kleiner nur, wenn der Inhalt sonst höher als die freie
// Höhe wäre, nicht unter fMin), A = Seitenverhältnis, mit dem das Plakat gerechnet wird (Plakatbreite in Bildhöhen: breite · Fensterbreite / Fensterhöhe; 1 % der Plakatbreite = A / 50 halbe Bildhöhen),
// versatz = Verschiebung der Plakatmitte gegen die Bildmitte (halbe Bildhöhen, + = nach oben): der Inhalt steht oben bündig an der freien Höhe, ist er niedriger, mittig in ihr.
// obenPx / untenPx: Abstand der Oberkante der obersten und der Unterkante der untersten Zeile von Fensterrand oben bzw. unten (px im Bezugsfenster).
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
  const el = Q.el.wand * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el);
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
  // Ausdehnung: Ecken der Textflächen in der Welt (Breite aus em, gemessen an Inter)
  const achsen = t => t.dreh ? { X: [0, -ce, se], Y: [1, 0, 0] } : { X: [1, 0, 0], Y: [0, ce, -se] };
  const ext = { x0: 1e9, x1: -1e9, y1: 0, z0: 1e9, z1: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  for (const t of teile) {
    const { X, Y } = achsen(t), pitch = (t.lh || 1) * t.e, w = t.em * t.e;
    t.W = w;
    for (const [a, b] of [[0, -.25 * t.e], [w, -.25 * t.e], [w, (t.n - 1) * pitch + .8 * t.e], [0, (t.n - 1) * pitch + .8 * t.e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
  }
  // Weg des Punktes: Linie in z 0 (Tiefe dW), der Punkt steht am Halt am rechten Ende, der Eingang liegt links neben dem Bildrand (die Linie läuft von links ins Bild)
  const dW = h / nenn(PL.linie.y), xR = xW(PL.linie.x1, dW), xL = xW(PL.linie.x0, dW);
  const einX = Math.min(-dW * tv * FENSTER[f].w / FENSTER[f].h - pl.einRand, ext.x0 - PAD - .4);   // links neben dem Bildrand (des Bezugsfensters, nicht des schmaleren Plakats) und links vom ganzen Inhalt (sonst läge die Ecke des Inhalts außerhalb der Insel)
  // Boden am unteren Bildrand (z): davor muss die Insel noch Boden haben
  const bildUnten = cz - h * (ce - tv * se) / (se + tv * ce);
  nimm(xR, 0, 0);
  const L = pl.tiefe;
  return {
    art: "wand", fit, gx: 0, dot: xR, xL, einX, teile, h, cz, el: Q.el.wand, ang: Math.PI / 2 - el, th, tv, bildUnten, ebene,
    kam: { pos: [0, h, cz], ziel: [0, h - L * se, cz - L * ce], L, hx: L * th },                   // Haltekamera: Ort, Blickpunkt, halbe Bildbreite am Blickpunkt (Rezept)
    x0: ext.x0, x1: ext.x1, top: ext.y1, zBack: ext.z0, zMin: ext.z0, zMax: Math.max(ext.z1, 0)
  };
}

const cot = g => 1 / Math.tan((g - PERSP) * Math.PI / 180);
export const luecke = (h, g) => h * cot(g) + SPALT;                // Tiefenabstand hinter einer Schrift der Höhe h, in dem die dahinter liegende Schrift frei im Bild steht
// geschätzte Breite in em je Wort (Inter: erstes Wort des Projektnamens Gewicht 900, der Rest 100; mit Zuschlag); Adressen: Inter 700, 0,6 em je Zeichen. Die Szene misst die echte Breite und meldet, wenn sie größer ist.
const EM = { Onkologie: 5.4, Laatzen: 3.8, Soundhealing: 7.2, Hamburg: 4.4, "Bäckerei": 4.7, Behrens: 3.95 };
const emZeile = s => { const w = s.split(" "); return w.reduce((a, t) => a + (EM[t] || t.length * .55), 0) + .25 * (w.length - 1); };

export function masse(f) {
  const N = f === "n", Q = P[f], A = masseAlt(f), el = Q.el, gp = Q.g;
  // ----- Halt wand: das Plakat im Raum -----
  const wand = plakatBauen(f);
  // ----- Gruppen der Geräte -----
  const gruppen = PROJEKTE.map((p, i) => {
    const g = A.geraete[i], s = g.s, W = g.W;
    const Hdev = g.art === "monitor" ? s.neck + g.Hs : g.art === "laptop" ? s.base + g.Hs * Math.cos(s.lean) : g.Hs;       // Höhe des Geräts
    const rest = g.art === "monitor" ? s.neck + g.Hs : g.Hs;                                                             // Länge des Teils, das aus dem Bogen aufsteht (Abdruck hinter dem Scharnier)
    const tw = p.titel.split(" "), tl = tw.length > 1 ? [tw[0], tw.slice(1).join(" ")] : tw;                             // Wortpaar: erstes Wort, darunter der Rest
    const hTit = druckH(gp.titelE, tl.length, TITEL.lh), wTit = Math.max(...tl.map(emZeile)) * gp.titelE;
    const hSat = druckH(gp.satzE, gp.satzZeilen[i], SLH), hAdr = druckH(gp.adrE, 1, SLH), wAdr = p.adresse.length * .6 * gp.adrE;
    const cw = Math.max(gp.satzBreite, wTit, wAdr);
    const zAdr = -gp.punkt, zSat = zAdr - luecke(hAdr, el.geraet);
    const zTit = zSat - luecke(hSat, el.geraet);
    const neben = gp.layout === "neben";
    const zRow = neben ? zTit : zTit - luecke(hTit, el.geraet);                 // Scharnier des Geräts (Laptop: des Deckels)
    const xText = neben ? W / 2 + gp.spalt : -cw / 2;
    const x0 = Math.min(-W / 2, xText), x1 = Math.max(W / 2, xText + cw);
    return {
      art: g.art, i, g, p, gx: 0, tl, x0, x1, cw, xText,
      dev: { x: 0, z: zRow, W, H: Hdev, rest },
      titel: { lines: tl, x: xText, z: zTit, h: hTit, w: wTit },
      satz: { x: xText, z: zSat, h: hSat, zeilen: gp.satzZeilen[i], breite: gp.satzBreite },
      adr: { x: xText, z: zAdr, h: hAdr, w: wAdr },
      top: Math.max(Hdev, hTit), zBack: zRow - (g.art === "laptop" ? g.Hs * Math.sin(s.lean) : 0),
      zMin: Math.min(zRow - rest, zTit - hTit), zMax: zAdr
    };
  });
  // ----- Lage der Gruppen nebeneinander: der Punkt steht an den Halten bei gx -----
  let rechts = wand.x1;
  gruppen.forEach((G, i) => { G.gx = rechts + (i ? gp.gruppe : Q.plakat.gruppeNach) - G.x0; rechts = G.gx + G.x1; });
  const alle = [wand, ...gruppen];
  const inhalt = { x0: wand.x0, x1: rechts, z0: Math.min(...alle.map(G => G.zMin)), z1: Math.max(...alle.map(G => G.zMax)) };
  // ----- Motivboxen der Halte (Szenenkoordinaten): ganze Gruppe samt Punkt davor -----
  const box = G => [[G.gx + G.x0, 0, G.zBack - .05], [G.gx + G.x1, G.top + .05, .05]];
  const boxen = { wand: [[wand.x0, 0, wand.zMin - .05], [wand.x1, wand.top + .05, wand.zMax + .05]], onkologie: box(gruppen[0]), soundhealing: box(gruppen[1]), baeckerei: box(gruppen[2]) };
  return {
    N, Q, el, wand, gruppen, inhalt, boxen, xExit: rechts + AUSGANG_RAND, dots: [wand.dot, ...gruppen.map(G => G.gx)],
    zugang: Math.max(ZUGANG, inhalt.z1 + PAD + .5, wand.bildUnten + 1.5),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: inhalt.z0 - PAD - .6, z1: inhalt.z1 + PAD }, top: Math.max(...alle.map(G => G.top))
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte so, dass der Eingang kurz vor dem Punkt des Halts wand liegt und die Inhalte beider Formate hineinpassen ----------
// Die Insel ist größer als die der Wandfassung (R 15): die Gruppen stehen nebeneinander. Eingang links neben dem Bildrand am Halt wand (wand.einX, dort läuft die Linie von links ins Bild; links vom Inhalt, sonst läge dessen vorderer linker Rand außerhalb der Insel), z = zugang; Ausgang hinten in der Flucht des Wegs rechts der letzten Gruppe.
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.wand.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 16; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80) };
})();
