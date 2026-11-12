// Stellgrößen und Maße der Raumfassung der Szene „schnittstellen“ (12.11.2026, nach dem Muster neuewebsite-raum-masse.js; Szene: schnittstellen-raum.js, Rezept: werkzeug/haltepunkte/schnittstellen-raum.mjs).
// Reine Daten und Rechnung ohne three.js und ohne Browser: Szene, Rezept (Kamera) und stationen.js (Insel, INSEL) rechnen dieselben Zahlen.
//
// So ändern: eine Zahl in P oder PLAKAT (unten) ändern, dann im Seitenordner
//   node werkzeug/haltepunkte-bauen.mjs schnittstellen --rezept werkzeug/haltepunkte/schnittstellen-raum.mjs --aus haltepunkte/schnittstellen-raum.js --ohne-register
// Seite neu laden. Lage, Staffelung, Kamera und Insel folgen den Zahlen. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0; alles andere steht dahinter (z < 0),
// nur das Zwischenstück (Halt erp) sitzt auf der Linie.
//
// Vier Halte, vier Plakate (geraete, erp, wbg, login), nebeneinander in x. Jedes Plakat ist wie das Plakat A der Neuen Website gebaut: Die Haltekamera schaut unter el schräg auf den Boden,
// jedes Teil ist eine Fläche senkrecht zur Blickachse (um 90° − el geneigt) in der Tiefe d vor der Kamera, mit Schriftgröße s · d · th / 50 (wächst mit der Entfernung); am Halt fügen sich die
// Teile zum Plakat, unterwegs schieben sie sich in der Tiefe gegeneinander. Stehende Teile (Lettern, K.word) haben ihr Scharnier dort am Boden, wo ihre Plakatzeile den Boden trifft.
// Geräte (Papierkästen, Papiermonitor, Zwischenstück) stehen auf dem Boden in der Plakatzeile ihres Fußes (geraete je Plakat): so stehen sie am Halt an der Stelle des Plakats, die der Entwurf vorsieht.
// Einpassen und Kamera je Plakat: FENSTER, FREI, plakatFit (wie das Muster), Kamera frontal (az 0) in der Tiefe tiefe vor der Ankerzeile; die rote Linie (Zeile linie.y) liegt auf z 0.
// Abstand der Plakate: so weit, dass am Halt eines Plakats kein Teil des Nachbarn ins Bild des Bezugsfensters ragt (abstand(): je Teil nach seiner Tiefe gerechnet).
import { SEITEN, GERAETE } from "./inhalt/schnittstellen.js";

// ---------- Stellgrößen ----------
// el: Kamerahöhe in Grad (alle Halte gleich, damit alle Flächen gleich geneigt sind). tiefe: Abstand der Haltekamera zur Ankerzeile = Maßstab aller Plakate (größer: alles größer gebaut, Insel größer).
// luft: freier Abstand zwischen dem Bildrand eines Halts und dem nächsten Teil des Nachbarplakats. einRand: Eingang der Insel links neben dem Bildrand des ersten Halts.
export const P = {
  d: { el: 26, tiefe: 18, versatz: 0, luft: .6, einRand: 1.2 },
  n: { el: 30, tiefe: 14, versatz: 0, luft: .5, einRand: 1.2 }
};
export const FOV = { d: 32, n: 44 };
// Bezugsfenster (CSS-px) und freie Höhe darin (Kopfleiste oben, ruhiger Rand unten), wie neuewebsite-raum-masse.js: Breitbild Seitenverhältnis 1,845, hochkant ein Handy.
// fMax .66: das Plakat füllt im Breitbild rund zwei Drittel der Bildbreite (Erik, 11.11.2026).
export const FENSTER = { d: { w: 2450, h: 1328 }, n: { w: 390, h: 844 } };
export const FREI = { d: { oben: 68, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
export const INK = "#303033", GRAU = "#66666b";                       // Tinte; kleine Kopf- und Belegzeile grau, aber kräftig genug (der alte Stand war zu blass)
export const ZUGANG = 9;             // Eingang der Insel liegt mindestens so weit vor dem Weg des Punktes (z)
export const AUSGANG_RAND = 1.5;     // der Weg biegt so weit rechts hinter dem letzten Plakat nach hinten zum Ausgang ab
const PAD = 1.2;                     // Rand der Parzelle um den Inhalt (kern.js)
const FUSS = .02;                    // Grundlinie stehender Lettern über dem Boden
const RAD = Math.PI / 180;

// ---------- Bauplan (Bauzustand b) ----------
// Haltewerte wie die alte Fassung: eingang 0, geraete .3, erp .5, wbg .7, login .9, ausgang .9. Die Fahrt zum ersten Halt baut bis FAHRT_BAU.erster (Geräte, große Wörter des ersten Plakats),
// das Ereignis am Halt blendet die übrigen Zeilen ein. Vor jedem weiteren Halt baut die Fahrt FAHRT_BAU.weiter (große Wörter), das Ereignis den Rest.
export const ORD = ["eingang", "geraete", "erp", "wbg", "login", "ausgang"];
export const HALTE = ["geraete", "erp", "wbg", "login"];
export const BAU = { eingang: 0, geraete: .3, erp: .5, wbg: .7, login: .9, ausgang: .9 };
export const FAHRT_BAU = { erster: .22, weiter: .12 };
export const EREIGNIS_SEK = { geraete: 2.0, erp: 1.6, wbg: 2.0, login: 1.6 };
export const FAHRT_SEK = [3.0, 2.6, 2.6, 2.6, 2.0];                  // eingang → geraete → erp → wbg → login → ausgang
// Geräte entstehen gestaffelt in der Fahrt zum ersten Halt und bleiben stehen (Muster: „Mockup früh und immer sichtbar“): Kästen, Zwischenstück, Monitor samt Bildschirm
export const GERAET_FRUEH = { kasten: { ab: .03, schritt: .025, d: .05 }, adapter: [.10, .05], monitor: { geruest: [.09, .125], geraet: [.115, .165], foto: [.16, .195] } };
// Zeitfenster in b für das Plakat k (0 … 3): fahrt (große Wörter stellen sich in der Fahrt auf), ereignis (Zeilen blenden am Halt ein)
export function fensterPlakat(k) {
  const p = BAU[ORD[k]], bH = BAU[HALTE[k]], b1 = k ? p + FAHRT_BAU.weiter : FAHRT_BAU.erster;
  return { fahrt: [k ? p + .02 : .10, b1 - .01], ereignis: [b1 + .004, bH] };
}

// ---------- Plakate ----------
// Maße in Prozent der Plakatbreite (Breite 100): x linke Kante der Schrift, y Grundlinie(n), s Schriftgröße, wt Gewicht, lh Zeilenabstand in Schrifthöhen, zeilen von Hand gesetzt
// (die Szene prüft, dass sie zusammen wörtlich den Text ergeben: satz = Nummer des Textstücks, wortlaut), em geschätzte Breite der breitesten Zeile in em (emVon; die Szene misst die echte
// Breite und meldet, wenn sie größer ist). phase "f": steht in der Fahrt auf, "e": blendet im Ereignis am Halt ein; stufe: Reihenfolge darin. tiefe: Anteil an P.tiefe (Fläche schwebt in dieser
// Tiefe vor der Kamera), null: steht mit der Grundlinie auf dem Boden (stehende Lettern, K.word, ohne Abdruck). col: Farbe (Vorgabe Tinte). hi: Texturauflösung (Vielfaches von 120 px je em).
// geraete: Geräte auf dem Boden, x Mitte, y Plakatzeile der Vorderkante (Kasten) bzw. des Scharniers (Monitor), w Breite, h Höhe, t Tiefe (alle in Prozent der Plakatbreite, wie sie am Halt
// erscheinen); adapter sitzt auf der Linie (z 0), x0 … x1 sein Bereich.
// linie: die rote Linie (Weg des Punktes), y Zeile, x1 Stand des Punktes am Halt. inhalt: oberste Oberkante und unterste Unterkante (Einpassen). anker: Zeile in der Tiefe tiefe.
const PL = {
  // Halt geraete: „hier,“ nah und „dort,“ fern, beide groß und fett, der dünne Satz dazwischen; die drei Systeme als Papierkästen in einer Reihe darunter, die rote Linie verbindet sie
  geraete: {
    d: {
      h: 56.25, inhalt: { y0: 6.0, y1: 53.5 }, anker: 36, linie: { y: 53, x0: 6, x1: 94 },
      teile: [
        { id: "k1", satz: 0, phase: "e", stufe: 0, zeilen: ["Die Kundendaten stehen"], x: 6, y: [8.6], s: 2.6, wt: 300, tiefe: .55 },
        { id: "hier", satz: 0, phase: "f", stufe: 0, zeilen: ["hier,"], x: 6, y: [19.2], s: 11.5, wt: 900, tiefe: .42, hi: 3 },
        { id: "k2", satz: 0, phase: "e", stufe: 1, zeilen: ["die Bestellungen"], x: 50, y: [8.6], s: 2.6, wt: 300, tiefe: .62 },
        { id: "dort", satz: 0, phase: "f", stufe: 1, zeilen: ["dort,"], x: 50, y: [19.2], s: 11.5, wt: 900, tiefe: .85, hi: 3 },
        { id: "k3", satz: 0, phase: "e", stufe: 2, zeilen: ["und Ihre Website weiß von beidem nichts?", "Dann tippt jemand alles doppelt ein."], x: 6, y: [25.8, 29.6], s: 2.6, wt: 300, lh: 3.8 / 2.6, tiefe: .55 },
        { id: "k4", satz: 0, phase: "e", stufe: 3, zeilen: ["Ich verbinde die Systeme, damit das aufhört."], x: 6, y: [35.6], s: 3.3, wt: 700, tiefe: .55 }
      ],
      geraete: [
        { art: "kasten", id: "crm", label: GERAETE.crm, x: 22, y: 50, w: 19, h: 6.5, t: 8 },
        { art: "kasten", id: "erp", label: GERAETE.erp, x: 50, y: 50, w: 19, h: 6.5, t: 8 },
        { art: "kasten", id: "bew", label: GERAETE.bew, x: 78, y: 50, w: 19, h: 6.5, t: 8 }
      ],
      schild: { s: 1.8, wt: 600 }
    },
    n: {
      h: 177.8, inhalt: { y0: 8.5, y1: 118 }, anker: 90, linie: { y: 117, x0: 6, x1: 92 },
      teile: [
        { id: "k1", satz: 0, phase: "e", stufe: 0, zeilen: ["Die Kundendaten stehen"], x: 6, y: [12.5], s: 4.3, wt: 300, tiefe: .55 },
        { id: "hier", satz: 0, phase: "f", stufe: 0, zeilen: ["hier,"], x: 6, y: [27], s: 15, wt: 900, tiefe: .42, hi: 3 },
        { id: "k2", satz: 0, phase: "e", stufe: 1, zeilen: ["die Bestellungen"], x: 6, y: [35.5], s: 4.3, wt: 300, tiefe: .62 },
        { id: "dort", satz: 0, phase: "f", stufe: 1, zeilen: ["dort,"], x: 40, y: [50], s: 15, wt: 900, tiefe: .85, hi: 3 },
        { id: "k3", satz: 0, phase: "e", stufe: 2, zeilen: ["und Ihre Website weiß von beidem", "nichts? Dann tippt jemand alles", "doppelt ein."], x: 6, y: [59.5, 65.3, 71.1], s: 4.3, wt: 300, lh: 5.8 / 4.3, tiefe: .55 },
        { id: "k4", satz: 0, phase: "e", stufe: 3, zeilen: ["Ich verbinde die Systeme,", "damit das aufhört."], x: 6, y: [79.5, 86], s: 5.0, wt: 700, lh: 6.5 / 5, tiefe: .55 }
      ],
      geraete: [
        { art: "kasten", id: "crm", label: GERAETE.crm, x: 27, y: 102, w: 38, h: 13, t: 16 },
        { art: "kasten", id: "bew", label: GERAETE.bew, x: 73, y: 102, w: 38, h: 13, t: 16 },
        { art: "kasten", id: "erp", label: GERAETE.erp, x: 50, y: 112, w: 38, h: 13, t: 16 }
      ],
      schild: { s: 4.0, wt: 600 }
    }
  },
  // Halt erp: „Adapter.“ als haushohe Lettern auf dem Boden, davor das Zwischenstück aus Papier auf der Linie (der Punkt wartet davor und fährt beim Weiterfahren hindurch)
  erp: {
    d: {
      h: 56.25, inhalt: { y0: 6.0, y1: 53.5 }, anker: 36, linie: { y: 53, x0: 6, x1: 48 },
      teile: [
        { id: "s1", satz: 0, phase: "e", stufe: 0, zeilen: ["Passt der Stecker nicht,", "braucht es einen"], x: 6, y: [11.6, 17.6], s: 5.0, wt: 200, lh: 6 / 5, tiefe: .55, hi: 2 },
        { id: "adapter", satz: 0, phase: "f", stufe: 0, zeilen: ["Adapter."], x: 6, y: [38.5], s: 10.5, wt: 900, tiefe: null, hi: 3 },
        { id: "s2", satz: 0, phase: "e", stufe: 1, zeilen: ["Gibt es den nirgends zu", "kaufen, baue ich ihn."], x: 60, y: [27.4, 30.8], s: 2.3, wt: 400, lh: 3.4 / 2.3, tiefe: .6 },
        { id: "s3", satz: 0, phase: "e", stufe: 2, zeilen: ["Und wo keine fertige", "Software passt, auch", "das Werkzeug dazu."], x: 60, y: [36, 39.4, 42.8], s: 2.3, wt: 400, lh: 3.4 / 2.3, tiefe: .6 }
      ],
      geraete: [{ art: "adapter", id: "zwischen", x0: 54, x1: 63, h: 3.8, t: 6 }]
    },
    n: {
      h: 177.8, inhalt: { y0: 8.5, y1: 105 }, anker: 80, linie: { y: 104, x0: 6, x1: 46 },
      teile: [
        { id: "s1", satz: 0, phase: "e", stufe: 0, zeilen: ["Passt der Stecker nicht,", "braucht es einen"], x: 6, y: [13, 20.5], s: 6.2, wt: 200, lh: 7.5 / 6.2, tiefe: .55, hi: 2 },
        { id: "adapter", satz: 0, phase: "f", stufe: 0, zeilen: ["Adapter."], x: 6, y: [52], s: 20, wt: 900, tiefe: null, hi: 3 },
        { id: "s2", satz: 0, phase: "e", stufe: 1, zeilen: ["Gibt es den nirgends zu kaufen,", "baue ich ihn."], x: 6, y: [65, 70.8], s: 4.3, wt: 400, lh: 5.8 / 4.3, tiefe: .6 },
        { id: "s3", satz: 0, phase: "e", stufe: 2, zeilen: ["Und wo keine fertige Software", "passt, auch das Werkzeug dazu."], x: 6, y: [79.5, 85.3], s: 4.3, wt: 400, lh: 5.8 / 4.3, tiefe: .6 }
      ],
      geraete: [{ art: "adapter", id: "zwischen", x0: 56, x1: 70, h: 6, t: 9 }]
    }
  },
  // Halt wbg: Kopfzeile klein, „Bei WBG Pooling,“ als fetter Einstieg, der Satz in einer Spalte links, rechts der Papiermonitor mit dem Sales Center
  wbg: {
    d: {
      h: 56.25, inhalt: { y0: 6.0, y1: 53.5 }, anker: 36, linie: { y: 53, x0: 6, x1: 50 },
      teile: [
        { id: "kopf", satz: 0, phase: "e", stufe: 0, zeilen: [SEITEN[2].kopf], x: 6, y: [7.6], s: 1.75, wt: 500, col: GRAU, tiefe: .6 },
        { id: "lead", satz: 1, phase: "f", stufe: 0, zeilen: ["Bei WBG Pooling,"], x: 6, y: [14.8], s: 5.0, wt: 800, tiefe: .5, hi: 2 },
        { id: "t1", satz: 1, phase: "e", stufe: 1, zeilen: ["einem Anbieter von Mehrwegbehältern,", "drehen Kunden die Produkte am Bildschirm", "von allen Seiten, als hielten sie sie", "in der Hand."], x: 6, y: [20.4, 24, 27.6, 31.2], s: 2.4, wt: 400, lh: 3.6 / 2.4, tiefe: .6 },
        { id: "t2", satz: 1, phase: "e", stufe: 2, zeilen: ["Dazu kam ein geschützter Bereich für", "den Vertrieb, in den nur kommt,", "wer dazugehört."], x: 6, y: [36.8, 40.4, 44], s: 2.4, wt: 400, lh: 3.6 / 2.4, tiefe: .6 }
      ],
      geraete: [{ art: "monitor", id: "portal", x: 76, y: 49.5, w: 36 }]
    },
    n: {
      h: 177.8, inhalt: { y0: 7.0, y1: 105 }, anker: 80, linie: { y: 104, x0: 6, x1: 50 },
      teile: [
        { id: "kopf", satz: 0, phase: "e", stufe: 0, zeilen: [SEITEN[2].kopf], x: 6, y: [10.5], s: 3.9, wt: 500, col: GRAU, tiefe: .6 },
        { id: "lead", satz: 1, phase: "f", stufe: 0, zeilen: ["Bei WBG Pooling,"], x: 6, y: [19], s: 8.2, wt: 800, tiefe: .5, hi: 2 },
        { id: "t1", satz: 1, phase: "e", stufe: 1, zeilen: ["einem Anbieter von Mehrwegbehältern,", "drehen Kunden die Produkte am", "Bildschirm von allen Seiten, als", "hielten sie sie in der Hand."], x: 6, y: [26.5, 32.2, 37.9, 43.6], s: 4.2, wt: 400, lh: 5.7 / 4.2, tiefe: .6 },
        { id: "t2", satz: 1, phase: "e", stufe: 2, zeilen: ["Dazu kam ein geschützter Bereich", "für den Vertrieb, in den nur kommt,", "wer dazugehört."], x: 6, y: [51.5, 57.2, 62.9], s: 4.2, wt: 400, lh: 5.7 / 4.2, tiefe: .6 }
      ],
      geraete: [{ art: "monitor", id: "portal", x: 50, y: 96, w: 64 }]
    }
  },
  // Halt login: zwei Richtungen als zwei versetzte Blöcke (Anfragen hinein, Stellen heraus), „Niemand pflegt etwas zweimal.“ als stehende fette Zeile, Beleg klein darunter
  login: {
    d: {
      h: 56.25, inhalt: { y0: 6.0, y1: 53.5 }, anker: 36, linie: { y: 53, x0: 6, x1: 50 },
      teile: [
        { id: "a1", satz: 0, phase: "e", stufe: 0, zeilen: ["Anfragen von der Website landen", "direkt im Kundensystem der Firma,"], x: 6, y: [9.6, 14.1], s: 3.2, wt: 300, lh: 4.5 / 3.2, tiefe: .5, hi: 2 },
        { id: "a2", satz: 0, phase: "e", stufe: 1, zeilen: ["und offene Stellen holt sich die Seite", "selbst aus dem Bewerbersystem."], x: 36, y: [21, 25.5], s: 3.2, wt: 300, lh: 4.5 / 3.2, tiefe: .72, hi: 2 },
        { id: "a3", satz: 0, phase: "f", stufe: 0, zeilen: ["Niemand pflegt etwas zweimal."], x: 6, y: [40], s: 4.8, wt: 900, tiefe: null, hi: 2 },
        { id: "beleg", satz: 1, phase: "e", stufe: 2, zeilen: [SEITEN[3].beleg], x: 6, y: [46.6], s: 1.75, wt: 500, col: GRAU, tiefe: .5 }
      ],
      geraete: []
    },
    n: {
      h: 177.8, inhalt: { y0: 8.5, y1: 105 }, anker: 80, linie: { y: 104, x0: 6, x1: 50 },
      teile: [
        { id: "a1", satz: 0, phase: "e", stufe: 0, zeilen: ["Anfragen von der Website landen", "direkt im Kundensystem der Firma,"], x: 6, y: [13, 18.8], s: 4.3, wt: 300, lh: 5.8 / 4.3, tiefe: .5, hi: 2 },
        { id: "a2", satz: 0, phase: "e", stufe: 1, zeilen: ["und offene Stellen holt sich die", "Seite selbst aus dem Bewerbersystem."], x: 6, y: [27.5, 33.3], s: 4.3, wt: 300, lh: 5.8 / 4.3, tiefe: .72, hi: 2 },
        { id: "a3a", satz: 0, phase: "f", stufe: 0, zeilen: ["Niemand pflegt"], x: 6, y: [50], s: 9.5, wt: 900, tiefe: null, hi: 2 },
        { id: "a3b", satz: 0, phase: "f", stufe: 1, zeilen: ["etwas zweimal."], x: 6, y: [61.5], s: 9.5, wt: 900, tiefe: null, hi: 2 },
        { id: "beleg", satz: 1, phase: "e", stufe: 2, zeilen: [SEITEN[3].beleg], x: 6, y: [72], s: 3.9, wt: 500, col: GRAU, tiefe: .5 }
      ],
      geraete: []
    }
  }
};
export const PLAKAT = PL;
// Textstücke je Plakat in der Reihenfolge der satz-Nummern (Wortlaut-Prüfung in der Szene): wörtlich aus inhalt/schnittstellen.js (TEXTE-ABNAHME-2026-11.md, Szene 4)
export const TEXTE = [[SEITEN[0].text], [SEITEN[1].text], [SEITEN[2].kopf, SEITEN[2].text], [SEITEN[3].text, SEITEN[3].beleg]];
// Papiermonitor (Maße wie neuewebsite-schirme.js SPEC.monitor, in Einheiten des Faktors k): Anzeige dw × dh, Rahmen bx seitlich, bt oben, bb unten, Hals neck, Halsbreite nw, Eckradius rad
export const MONITOR = { dw: 3.0, dh: 1.875, bx: .1, bt: .1, bb: .17, neck: .42, nw: .46, rad: .07 };
export const PORTAL_PX = { W: 480, H: 300 };                           // Entwurfsfläche des Portal-Bildschirms (schnittstellen-schirme.js PORTALF.d, 16:10 wie die Anzeige)

// geschätzte Breite einer Zeile in em (Inter, je Gewicht; obere Schätzung, die Szene misst nach)
const EMW = { 100: .50, 200: .50, 300: .52, 400: .53, 500: .54, 600: .56, 700: .58, 800: .60, 900: .62 };
export const emVon = (zeile, wt) => zeile.length * (EMW[wt] || .53) + .15;

// ---------- Maße ----------
// Einpassen eines Plakats ins Bezugsfenster (wie neuewebsite-raum-masse.js plakatFit): breite = Anteil der Bildbreite, den die Plakatbreite füllt, A = Seitenverhältnis der Rechnung,
// versatz = Verschiebung der Plakatmitte gegen die Bildmitte (halbe Bildhöhen, + = nach oben), der Inhalt steht mittig in der freien Höhe
export function plakatFit(f, Pk) {
  const Fe = FENSTER[f], Fr = FREI[f], Aw = Fe.w / Fe.h;
  const C = Pk.inhalt.y1 - Pk.inhalt.y0, frei = Fe.h - Fr.oben - Fr.unten;
  const breite = Math.min(Fr.fMax || 1, Math.max(Fr.fMin, Math.min(1, frei / (C / 100 * Fe.w)))), A = Aw * breite;
  const cpx = C / 100 * breite * Fe.w, obenPx = Fr.oben + Math.max(0, (frei - cpx) / 2);
  const vMitte = 1 - 2 * (obenPx + cpx / 2) / Fe.h;
  return { breite, A, versatz: vMitte + ((Pk.inhalt.y0 + Pk.inhalt.y1) / 2 - Pk.h / 2) * A / 50, obenPx, untenPx: Fe.h - obenPx - cpx };
}
// Ein Plakat im Raum (Mitte x 0): Kamera bei (0, h, cz) blickt unter el nach unten; Plakatzeile py steht im Bild bei vv(py) (−1 unten … 1 oben); Punkt (px, py) einer Fläche in der Tiefe d liegt bei
// x = (px − 50)/50 · d · th, y = h − d · nenn(py), z = cz − d · (cos el + vv · tv · sin el). Boden in der Zeile py: Tiefe (h − FUSS) / nenn(py).
function plakatBauen(f, name) {
  const Q = P[f], Pk = PL[name][f], fit = plakatFit(f, Pk), A = fit.A, Aw = FENSTER[f].w / FENSTER[f].h;
  const tv = Math.tan(FOV[f] / 2 * RAD), th = tv * A;
  const el = Q.el * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el);
  const vv = py => Q.versatz + fit.versatz - (py - Pk.h / 2) * A / 50;
  const nenn = py => se - vv(py) * tv * ce;
  const h = Q.tiefe * nenn(Pk.anker);                                                          // Kamerahöhe: die Ankerzeile liegt in der Tiefe tiefe auf dem Boden
  const cz = h * (ce + vv(Pk.linie.y) * tv * se) / nenn(Pk.linie.y);                             // Fußpunkt der Kamera: die rote Linie liegt bei z 0 auf dem Boden
  const xW = (px, d) => (px - 50) / 50 * d * th, yW = (py, d) => h - d * nenn(py), zW = (py, d) => cz - d * (ce + vv(py) * tv * se);
  const boden = py => (h - FUSS) / nenn(py), pct = d => d * th / 50;                            // Tiefe des Bodens einer Zeile; Welteinheiten je Prozent in der Tiefe d
  const ext = { x0: 1e9, x1: -1e9, y1: 0, z0: 1e9, z1: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  const sicht = [];                                                                             // Teile mit Tiefe und x-Bereich (Abstand der Plakate)
  const teile = Pk.teile.map(def => {
    const n = def.zeilen.length, yl = def.y[n - 1], d = def.tiefe == null ? boden(yl) : def.tiefe * Q.tiefe, e = def.s * d * th / 50;
    const t = { ...def, stehend: def.tiefe == null, d, e, n, em: Math.max(...def.zeilen.map(z => emVon(z, def.wt))), B: [xW(def.x, d), yW(yl, d), zW(yl, d)] };     // B: linker Punkt der Grundlinie der letzten Zeile
    if (t.stehend) { t.zb = t.B[2] + t.B[1] * te; t.base = t.B[1] / ce; }                     // Scharnier am Boden (z) und Grundlinie darüber, auf der geneigten Fläche gemessen
    t.W = t.em * e;
    const pitch = (t.lh || 1) * e, X = [1, 0, 0], Y = [0, ce, -se];
    for (const [a, b] of [[0, -.25 * e], [t.W, -.25 * e], [t.W, (n - 1) * pitch + .8 * e], [0, (n - 1) * pitch + .8 * e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
    sicht.push({ d, x0: t.B[0], x1: t.B[0] + t.W });
    return t;
  });
  const dW = h / nenn(Pk.linie.y), dot = xW(Pk.linie.x1, dW), xL = xW(Pk.linie.x0, dW);
  const geraete = Pk.geraete.map(g => {
    if (g.art === "adapter") {
      const x0 = xW(g.x0, dW), x1 = xW(g.x1, dW), H = g.h * pct(dW) / ce, D = g.t * pct(dW);
      nimm(x0, 0, -D / 2); nimm(x1, H, D / 2); sicht.push({ d: dW, x0, x1 });
      return { ...g, x0, x1, H, D, zF: D / 2, zB: -D / 2 };
    }
    const d = boden(g.y), cx = xW(g.x, d), zF = zW(g.y, d), W = g.w * pct(d);
    if (g.art === "kasten") {
      const H = g.h * pct(d) / ce, D = g.t * pct(d);
      nimm(cx - W / 2, 0, zF - D); nimm(cx + W / 2, H, zF); sicht.push({ d, x0: cx - W / 2, x1: cx + W / 2 });
      return { ...g, d, cx, zF, zB: zF - D, W, H, D, e: Pk.schild.s * pct(d), wt: Pk.schild.wt };
    }
    // Monitor: Scharnier bei zF, Faktor k aus der Breite des Rahmens, Standfuß davor
    const k = W / (MONITOR.dw + 2 * MONITOR.bx), s = {}; for (const key of Object.keys(MONITOR)) s[key] = MONITOR[key] * k;
    const Hs = s.dh + s.bt + s.bb, H = s.neck + Hs, fuss = { w: 1.15 * k, d: .5 * k };
    nimm(cx - W / 2, 0, zF - .02); nimm(cx + W / 2, H, zF + fuss.d / 2); sicht.push({ d, x0: cx - W / 2, x1: cx + W / 2 });
    return { ...g, d, cx, zF, zB: zF - .05, W, Hs, H, k, s, fuss, zMax: zF + fuss.d / 2 };
  });
  nimm(dot, 0, 0);
  const bildUnten = cz - h * (ce - tv * se) / (se + tv * ce);                                    // Boden am unteren Bildrand (z): davor muss die Insel noch Boden haben
  const L = Q.tiefe, rand = d => d * tv * Aw;                                                    // halbe Bildbreite des Bezugsfensters in der Tiefe d
  return {
    name, fit, gx: 0, dot, xL, dW, teile, geraete, sicht, rand, h, cz, el: Q.el, ang: Math.PI / 2 - el, th, tv, bildUnten,
    kam: { pos: [0, h, cz], ziel: [0, h - L * se, cz - L * ce], L, hx: L * th },
    x0: ext.x0, x1: ext.x1, top: ext.y1, zMin: ext.z0, zMax: Math.max(ext.z1, 0)
  };
}
// Nötiger Abstand der Mitten zweier Plakate (a links, b rechts): kein Teil von b im Bild des Halts a, kein Teil von a im Bild des Halts b (je nach Tiefe des Teils), dazu luft
function abstand(a, b, luft) {
  let m = Math.max(a.x1 - b.x0 + 2 * PAD, 0);
  for (const s of b.sicht) m = Math.max(m, a.rand(s.d) - s.x0 + luft);
  for (const s of a.sicht) m = Math.max(m, s.x1 + b.rand(s.d) + luft);
  return m;
}

export function masse(f) {
  const N = f === "n", Q = P[f];
  const plakate = HALTE.map(n => plakatBauen(f, n));
  // Lage nebeneinander: Plakat 1 bei x 0, jedes weitere so weit rechts, dass sich die Bilder nicht überlappen
  for (let i = 1; i < plakate.length; i++) plakate[i].gx = plakate[i - 1].gx + abstand(plakate[i - 1], plakate[i], Q.luft);
  const inhalt = { x0: plakate[0].x0, x1: plakate[3].gx + plakate[3].x1, z0: Math.min(...plakate.map(G => G.zMin)), z1: Math.max(...plakate.map(G => G.zMax)) };
  // Eingang links neben dem Bildrand des ersten Halts (dort läuft die Linie von links ins Bild) und links vom ganzen Inhalt
  const p0 = plakate[0], einX = Math.min(-p0.rand(p0.dW) - Q.einRand, inhalt.x0 - PAD - .4, p0.xL - .5);
  const boxen = {}; for (const G of plakate) boxen[G.name] = [[G.gx + G.x0, 0, G.zMin - .05], [G.gx + G.x1, G.top + .05, G.zMax + .05]];
  const bildUnten = Math.max(...plakate.map(G => G.bildUnten));
  return {
    N, Q, plakate, inhalt, boxen, einX, xExit: inhalt.x1 + AUSGANG_RAND, dots: Object.fromEntries(plakate.map(G => [G.name, G.gx + G.dot])),
    zugang: Math.max(ZUGANG, inhalt.z1 + PAD + .5, bildUnten + 1.5),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: inhalt.z0 - PAD - .6, z1: inhalt.z1 + PAD }, top: Math.max(...plakate.map(G => G.top))
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte so, dass der Eingang kurz vor dem Punkt des ersten Halts liegt und die Inhalte beider Formate hineinpassen (wie das Muster) ----------
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 16; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80) };
})();
