// Haltepunkte der Szene „eroeffnung“ (Prinzip HALTEPUNKTE ZUERST, 31.10.2026, Erik; Anleitung: werkzeug/README.md, Abschnitt Haltepunkte).
// Ein Haltepunkt = ein Ort, an dem der Punkt steht, mit fester Kamerastellung (Bildfeld). Text und Motiv sind IN das Bildfeld gesetzt: `motiv` ist die Box, die ganz im Bild stehen muss
// (Szenenkoordinaten, vorn = +z), `rand` der Sicherheitsrand in Bildbruchteilen (Breitbild UND hochkant). `node werkzeug/haltepunkte-bauen.mjs eroeffnung` rechnet daraus mit rahmen.mjs
// die Kamerastellungen und schreibt haltepunkte/eroeffnung.js (ERZEUGT).
//
// Zeiten einer Szene sind Scrollwege t (vh ab Szenenanfang), aufgelöst nach dem Zeitplan der Szene (kern.js timeline):
//   { t: 40 }  fester Wert · { b: .47 } erstes t mit Bauzustand ≥ b · { h1: 1 } Ende des Tablett-Halts · { dot0: 1 } Ankunft des Punktes am Statuspunkt · { tEnde: -30 } vom Szenenende aus
// je Haltepunkt: `an` = Ankunft (hier beginnen die Ereignisse), `ruhe` = Ruhe (hier sind sie fertig, der Haltepunkt gilt; auf dem Scrollweg liegt dort die Magnetstelle),
// `ereignis` = Sekunden, die der Ablauf zwischen `an` und `ruhe` dauert. Die Strecke von `ruhe` des einen bis `an` des nächsten Haltepunktes ist die Fahrt (nur Kamera und Punkt unterwegs,
// `fahrt`: Sekunden, `folgen`: Anteil, zu dem die Kamera in der Fahrt dem Punkt mit Versatz folgt, `versatz`/`blick` relativ zum Punkt: [rechts, hoch, zurück] bzw. [rechts, hoch, voraus]).
// `mit`: wie weit die Einstellung dem Punkt folgt, wenn er sich im Haltepunkt bewegt (0 = Bild steht, 1 = Versatz zum Punkt fest).
// E: { legacy: k } = Stellung des Schlüssels k der alten Fahrt (Startbild muss mit dem HTML-Vorbild deckungsgleich bleiben) oder { rahmen: { box, anteil, az, el, maxBreite, versatz } }.
const TOWER = { d: [[6.2, 0, -.8], [7.3, 1.85, .12]], n: [[5.1, 0, -.8], [6.2, 1.85, .12]] };
export default {
  szene: "eroeffnung",
  rand: { d: .06, n: .05 },
  d: {
    stops: [
      { name: "start", rand: .05, an: { t: 0 }, ruhe: { t: 0 }, ereignis: 0, E: { legacy: 0 }, motiv: [[-3.73, 1.01, 7.85], [3.73, 2.32, 7.95]] },
      { name: "kern", an: { t: 0 }, ruhe: { b: .0119 }, ereignis: 1.6, E: { rahmen: { box: [[-3.73, .16, 7.85], [3.73, 2.32, 7.95]], anteil: .5, az: 0, el: 3, maxBreite: .84 } }, motiv: [[-3.73, .16, 7.85], [3.73, 2.32, 7.95]] },
      { name: "bau", an: { t: 100 }, ruhe: { b: .47 }, ereignis: 5.6, E: { rahmen: { box: [[-3.7, 0, -2.05], [7.3, 5.95, 7.95]], anteil: .85, az: -4, el: 36, maxBreite: .88 } }, motiv: [[-3.7, 0, -2.05], [7.3, 5.95, 7.95]] },
      { name: "tisch", an: { b: .47 }, ruhe: { b: .665 }, ereignis: 2.6, E: { rahmen: { box: [[-3.6, 2.3, -2.05], [3.2, 5.95, 1.7]], anteil: .8, az: 0, el: 20, maxBreite: .86 } }, motiv: [[-3.6, 2.3, -2.05], [3.2, 5.95, 1.7]] },
      { name: "tablett", an: { b: .665 }, ruhe: { h1: 1 }, ereignis: 5.2, E: { rahmen: { box: [[-3.5, 2.3, -1.85], [-.5, 2.9, 1.35]], anteil: .75, az: 0, el: 52, maxBreite: .8 } }, motiv: [[-3.5, 2.3, -1.85], [-.5, 2.9, 1.35]] },
      { name: "schluss", an: { dot0: 1 }, ruhe: { dot0: 1, plus: 2 }, ereignis: 1.3, E: { rahmen: { box: TOWER.d, anteil: .8, az: 8, el: 10, maxBreite: .7 } }, motiv: TOWER.d }
    ],
    fahrten: [
      { sek: 1.4, folgen: 0 },
      { sek: 2.4, folgen: .5, versatz: [0, 2.6, 8.5], blick: [0, .6, .5] },
      { sek: 1.8, folgen: 0 },
      { sek: 1.5, folgen: 0 },
      { sek: 3.0, folgen: .55, versatz: [0, 3.2, 7.5], blick: [0, .4, 1] }
    ]
  },
  n: {
    stops: [
      { name: "start", rand: .05, an: { t: 0 }, ruhe: { t: 0 }, ereignis: 0, E: { legacy: 0 }, motiv: [[-2.15, 1.6, 11.4], [2.18, 4.14, 12.55]] },
      { name: "kern", an: { t: 0 }, ruhe: { b: .0039 }, ereignis: 1.6, E: { rahmen: { box: [[-2.22, .2, 11.4], [2.22, 4.14, 12.55]], anteil: .62, az: 0, el: 3, maxBreite: .88 } }, motiv: [[-2.22, .2, 11.4], [2.22, 4.14, 12.55]] },
      { name: "bau", an: { t: 110 }, ruhe: { b: .47 }, ereignis: 5.6, E: { rahmen: { box: [[-2.7, 0, -2.05], [6.2, 5.6, 12.55]], anteil: .85, az: -4, el: 40, maxBreite: .86 } }, motiv: [[-2.7, 0, -2.05], [6.2, 5.6, 12.55]] },
      { name: "tisch", an: { b: .47 }, ruhe: { b: .665 }, ereignis: 2.6, E: { rahmen: { box: [[-2.5, 2.3, -2.05], [2.4, 4.6, 1.55]], anteil: .75, az: 0, el: 16, maxBreite: .88 } }, motiv: [[-2.5, 2.3, -2.05], [2.4, 4.6, 1.55]] },
      { name: "tablett", an: { b: .665 }, ruhe: { h1: 1 }, ereignis: 5.2, E: { rahmen: { box: [[-2.45, 2.4, -.4], [-.85, 2.6, 1.0]], anteil: .7, az: 0, el: 55, maxBreite: .9 } }, motiv: [[-2.45, 2.4, -.4], [-.85, 2.6, 1.0]] },
      { name: "schluss", an: { dot0: 1 }, ruhe: { dot0: 1, plus: 2 }, ereignis: 1.3, E: { rahmen: { box: TOWER.n, anteil: .6, az: 8, el: 10, maxBreite: .8 } }, motiv: TOWER.n }
    ],
    fahrten: [
      { sek: 1.4, folgen: 0 },
      { sek: 2.4, folgen: .5, versatz: [0, 3.4, 11], blick: [0, .6, .5] },
      { sek: 1.8, folgen: 0 },
      { sek: 1.5, folgen: 0 },
      { sek: 3.0, folgen: .85, versatz: [0, 3.6, 8.5], blick: [0, .4, 1] }
    ]
  }
};
