// Haltepunkte der Szene „betreuung“ (Szene 6, Betreuung und Absicherung; Drehbuch konzept/drehbuecher/6-betreuung.md; Muster: eroeffnung.mjs, Felder dort erklärt).
// `node werkzeug/haltepunkte-bauen.mjs betreuung` rechnet daraus mit rahmen.mjs die Kamerastellungen und schreibt haltepunkte/betreuung.js (ERZEUGT).
// Szenenkoordinaten wie betreuung.js (vorn = +z): Bildschirm Mitte x -1,8 (Anzeige 3,6 × 2,25, Fuß z -1,6 bis -0,8), Uhr x 2,6 bis 4,7 (Front z 0,3), Kalender x 6,4 bis 8,6
// (Fuß z 1,7), Schildchen rechts vor dem Kalender (Breitbild nebeneinander, hochkant hintereinander), Überschrift und Leistungssatz liegend vorn links (z 3,4 bis 5,7).
// Ereignisse (Sekunden) und Bauzustände b kommen aus betreuung-zeit.js (eine Quelle für Szene und Rezept).
// Erster Halt „eingang“ (t 0, Stellung der Schiene): der Punkt kommt vom Fluss der Vorgängerszene, keine Lücke; letzter Halt „ausgang“ (Stellung der Schiene): Übergabe an die nächste Szene.
// Halte und Formate: Breitbild eingang, titel (Bogen und Bildschirm in einem Bild, Aufbau bis Haken), uhr, kalender, beleg, ausgang.
// Hochkant eingang, titel (Überschrift, Leistungssatz), update (steil von oben auf die Update-Zeile, Drehbuch Abschnitt 7: „zwei Kamerastellungen im selben Halt“ als eigener Halt), uhr, kalender, beleg, ausgang.
import { B, EREIGNIS } from "../../betreuung-zeit.js";
const E = EREIGNIS;
// Motive (Boxen, die ganz ins Bild müssen)
const M = {
  // Breitbild Halt 1: Überschrift (stehend), Leistungssatz (liegend), Bildschirm mit Fuß; links der Punkt am Bogenrand
  titelD: [[-4.75, 0, -1.95], [.75, 3.8, 4.95]],
  // hochkant Halt 1: Überschrift zweizeilig, Leistungssatz, Punkt links daneben
  titelN: [[-3.95, 0, 3.3], [.15, .65, 6.3]],
  // hochkant Halt „update“: Zeile der Plugin-Liste mit dem Schild (Anzeige oben links x -3,6, Zeile 2: x -2,04 bis -0,18)
  update: [[-2.12, 2.45, -1.86], [-.1, 2.95, -1.55]],
  uhr: [[2.55, 0, -.45], [4.75, 2.35, .35]],
  kalender: [[6.35, 0, -.1], [8.65, 2.2, 1.75]],
  belegD: [[6.3, 0, -.1], [11.15, 2.25, 5.0]],
  belegN: [[6.3, 0, -.1], [8.65, 2.25, 7.6]]
};
export default {
  szene: "betreuung",
  len: { d: 530, n: 570 },
  rand: { d: .06, n: .05 },
  d: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: B.bau0, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "titel", t: 120, punkt: "vortitel", b: B.update, ereignis: E.d.titel, E: { rahmen: { box: M.titelD, anteil: .78, az: 0, el: 30, maxBreite: .9, versatz: [0, .08] } }, motiv: M.titelD },
      { name: "uhr", t: 220, punkt: "uhr_in", b: B.uhr, ereignis: E.d.uhr, E: { rahmen: { box: M.uhr, anteil: .62, az: -8, el: 12, maxBreite: .8, versatz: [0, .07] } }, motiv: M.uhr },
      { name: "kalender", t: 320, punkt: "kalender_in", b: B.kalender, ereignis: E.d.kalender, E: { rahmen: { box: M.kalender, anteil: .74, az: -20, el: 18, maxBreite: .9, versatz: [-.25, .07] } }, motiv: M.kalender },
      { name: "beleg", t: 420, punkt: "beleg", b: B.beleg, ereignis: E.d.beleg, E: { rahmen: { box: M.belegD, anteil: .8, az: -30, el: 20, maxBreite: .88, versatz: [0, .07] } }, motiv: M.belegD },
      { name: "ausgang", t: 500, punkt: "ende", b: B.beleg, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 3.2, blick: .3 },
      { sek: 2.6, blick: .4, folgen: .1 },
      { sek: 2.4, blick: .4, folgen: .1 },
      { sek: 1.8, blick: .2 },
      { sek: 2.4, blick: .3 }
    ]
  },
  n: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: B.bau0, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "titel", t: 100, punkt: "vortitel", b: B.titelN, ereignis: E.n.titel, E: { rahmen: { box: M.titelN, anteil: .8, az: 0, el: 55, maxBreite: .88, versatz: [0, .06] } }, motiv: M.titelN },
      { name: "update", t: 190, punkt: "monitor_in", b: B.update, ereignis: E.n.update, E: { rahmen: { box: M.update, anteil: .8, az: 0, el: 34, maxBreite: .88 } }, motiv: M.update },
      { name: "uhr", t: 280, punkt: "uhr_in", b: B.uhr, ereignis: E.n.uhr, E: { rahmen: { box: M.uhr, anteil: .8, az: -6, el: 12, maxBreite: .86, versatz: [0, .1] } }, motiv: M.uhr },
      { name: "kalender", t: 370, punkt: "kalender_in", b: B.kalender, ereignis: E.n.kalender, E: { rahmen: { box: M.kalender, anteil: .8, az: -4, el: 18, maxBreite: .86, versatz: [0, .1] } }, motiv: M.kalender },
      { name: "beleg", t: 460, punkt: "beleg", b: B.beleg, ereignis: E.n.beleg, E: { rahmen: { box: M.belegN, anteil: .76, az: 0, el: 50, maxBreite: .88, versatz: [0, .05] } }, motiv: M.belegN },
      { name: "ausgang", t: 540, punkt: "ende", b: B.beleg, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, blick: .3 },
      { sek: 2.6, blick: .3 },
      { sek: 2.4, blick: .4, folgen: .1 },
      { sek: 2.4, blick: .4, folgen: .1 },
      { sek: 2.0, blick: .2 },
      { sek: 2.4, blick: .3 }
    ]
  }
};
