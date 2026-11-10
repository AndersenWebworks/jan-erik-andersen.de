// Haltepunkte der Szene „betreuung“ (Szene 6, Betreuung und Absicherung; Drehbuch konzept/drehbuecher/6-betreuung.md, Texte TEXTE-ABNAHME-2026-11.md; Muster: eroeffnung.mjs, Felder dort erklärt).
// `node werkzeug/haltepunkte-bauen.mjs betreuung` rechnet daraus mit rahmen.mjs die Kamerastellungen und schreibt haltepunkte/betreuung.js (ERZEUGT).
// Szenenkoordinaten wie betreuung.js (vorn = +z): Bildschirm Mitte x -1,8 (Anzeige 3,6 × 2,25, Fuß z -1,6 bis -0,8), Uhr x 2,6 bis 4,7 (Front z 0,3, Höhe 2,6), Kalender x 6,4 bis 8,6
// (Fuß z 1,7), Schildchen rechts vor dem Kalender (Breitbild vier nebeneinander ab x 7,1, hochkant vier hintereinander um x 8,15), Überschrift und Leistungssatz liegend vorn links (z 3,4 bis 5,7).
// Ereignisse (Sekunden) und Bauzustände b kommen aus betreuung-zeit.js (eine Quelle für Szene und Rezept).
// Umbau 10.11.2026 (Fundament, SZENENBAU 10.1): eingang und ausgang sind Durchflug-Halte (Stellung der Schiene). Der Aufbau der Gegenstände liegt in der Fahrt zum ersten Halt
// (aufbau bis B.bau1), damit nach der Ankunft nichts vor leerer Fläche steht; das Ereignis von „titel“ beginnt mit den Lettern.
// Alle Inhaltshalte blicken frontal (az 0; Review B14 „Texte schräg“): liegender Text bleibt im Bild waagerecht, Uhr und Kalender stehen gerade vor der Kamera.
// Hochkant: eigener Halt „update“ mit dem ganzen Bildschirm im Bild (Schild und Fehlersatz dort mindestens 15 px, ein Layout für beide Formate).
import { B, EREIGNIS } from "../../betreuung-zeit.js";
const E = EREIGNIS;
// Motive (Boxen, die ganz ins Bild müssen)
const M = {
  // Breitbild Halt 1: Überschrift (stehend), Leistungssatz (liegend), Bildschirm mit Fuß; links der Punkt am Bogenrand
  titelD: [[-4.75, 0, -1.95], [.75, 3.8, 5.6]],
  // hochkant Halt 1: Überschrift zweizeilig, Leistungssatz, Punkt links daneben
  titelN: [[-3.95, 0, 3.3], [.15, .65, 7.2]],
  // hochkant Halt „update“: die ganze Anzeige (x -3,6 bis 0, y 1,38 bis 3,63, z -1,6)
  update: [[-3.65, 1.3, -1.75], [.05, 3.7, -1.5]],
  uhr: [[2.55, 0, -.45], [4.75, 2.65, .35]],
  kalender: [[6.35, 0, -.1], [8.65, 2.2, 1.75]],
  // Beleg: Überschrift hinter den Schildchen, vier Schildchen, Satz davor (Breitbild in einer Reihe x 7,1 bis 11,3; hochkant hintereinander in einer Spalte um x 8,15)
  belegD: [[6.5, 0, 2.6], [11.9, 1.0, 5.45]],
  belegN: [[6.6, 0, 1.7], [9.7, 1.3, 8.35]]
};
export default {
  szene: "betreuung",
  len: { d: 530, n: 570 },
  rand: { d: .06, n: .05 },
  d: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: B.bau0, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "titel", t: 120, punkt: "vortitel", b: B.update, ereignis: E.d.titel, E: { rahmen: { box: M.titelD, anteil: .78, az: 0, el: 30, maxBreite: .9, versatz: [0, .08] } }, motiv: M.titelD },
      { name: "uhr", t: 220, punkt: "uhr_in", b: B.uhr, ereignis: E.d.uhr, E: { rahmen: { box: M.uhr, anteil: .64, az: 0, el: 12, maxBreite: .8, versatz: [0, .07] } }, motiv: M.uhr },
      { name: "kalender", t: 320, punkt: "kalender_in", b: B.kalender, ereignis: E.d.kalender, E: { rahmen: { box: M.kalender, anteil: .74, az: 0, el: 18, maxBreite: .9, versatz: [0, .07] } }, motiv: M.kalender },
      { name: "beleg", t: 420, punkt: "beleg", b: B.beleg, ereignis: E.d.beleg, E: { rahmen: { box: M.belegD, anteil: .8, az: 0, el: 36, maxBreite: .88, versatz: [.05, .06] } }, motiv: M.belegD },
      { name: "ausgang", t: 500, punkt: "ende", b: B.beleg, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 3.2, blick: .3, aufbau: [.1, .82, B.bau1] },
      { sek: 2.6, blick: .4, folgen: .1 },
      { sek: 2.4, blick: .4, folgen: .1 },
      { sek: 1.8, blick: .2 },
      { sek: 2.4, blick: .3 }
    ]
  },
  n: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: B.bau0, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "titel", t: 100, punkt: "vortitel", b: B.titelN, ereignis: E.n.titel, E: { rahmen: { box: M.titelN, anteil: .8, az: 0, el: 60, maxBreite: .88, versatz: [0, .06] } }, motiv: M.titelN },
      { name: "update", t: 190, punkt: "monitor_in", b: B.update, ereignis: E.n.update, E: { rahmen: { box: M.update, anteil: .8, az: 0, el: 10, maxBreite: .9, versatz: [0, .04] } }, motiv: M.update },
      { name: "uhr", t: 280, punkt: "uhr_in", b: B.uhr, ereignis: E.n.uhr, E: { rahmen: { box: M.uhr, anteil: .8, az: 0, el: 12, maxBreite: .86, versatz: [0, .1] } }, motiv: M.uhr },
      { name: "kalender", t: 370, punkt: "kalender_in", b: B.kalender, ereignis: E.n.kalender, E: { rahmen: { box: M.kalender, anteil: .8, az: 0, el: 18, maxBreite: .86, versatz: [0, .1] } }, motiv: M.kalender },
      { name: "beleg", t: 460, punkt: "beleg", b: B.beleg, ereignis: E.n.beleg, E: { rahmen: { box: M.belegN, anteil: .78, az: 0, el: 58, maxBreite: .88, versatz: [0, .05] } }, motiv: M.belegN },
      { name: "ausgang", t: 540, punkt: "ende", b: B.beleg, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, blick: .3, aufbau: [.1, .82, B.bau1] },
      { sek: 2.6, blick: .3 },
      { sek: 2.4, blick: .4, folgen: .1 },
      { sek: 2.4, blick: .4, folgen: .1 },
      { sek: 2.0, blick: .2 },
      { sek: 2.4, blick: .3 }
    ]
  }
};
