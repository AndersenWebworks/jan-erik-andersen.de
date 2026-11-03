// Haltepunkte der Szene „eroeffnung“ (Prinzip HALTEPUNKTE ZUERST, Erik 31.10.2026; Drehbuch 03.11.2026; Anleitung: werkzeug/README.md, Abschnitt Haltepunkte).
// Ein Haltepunkt = ein Ort, an dem der Punkt steht, mit fester Kamerastellung (Bildfeld). Text und Motiv sind IN das Bildfeld gesetzt: `motiv` ist die Box, die ganz im Bild stehen muss
// (Szenenkoordinaten, vorn = +z), `rand` der Sicherheitsrand in Bildbruchteilen (Breitbild UND hochkant). `node werkzeug/haltepunkte-bauen.mjs eroeffnung` rechnet daraus mit rahmen.mjs
// die Kamerastellungen und schreibt haltepunkte/eroeffnung.js (ERZEUGT).
//
// Je Haltepunkt: `t` = Ruhe auf dem Scrollweg (vh ab Szenenanfang; dort liegt die Magnetstelle), `punkt` = Marke des Tron-Weges (eroeffnung.js, WEG), an der der Punkt steht,
// `b` = Bauzustand in Ruhe, `ereignis` = Sekunden, die die Ereignisse nach der Ankunft dauern (Aufbau, Cursor, Blinken). Die Fahrt dorthin (`fahrten[j - 1]`) dauert `sek` Sekunden;
// in ihr laufen nur Kamera und Punkt. Fahrt-Felder: `kamera` [x0, x1] Fenster der Fahrt, in dem die Kamera wechselt (davor steht sie, danach ist sie da), `blick` Anteil, zu dem der
// Blick der geglätteten Spur des Punktes folgt, `folgen` Anteil für den Ort, `bogen` Hub der Kamerabahn (Welteinheiten).
// Die Ankunft auf dem Scrollweg teilt den Abschnitt nach Sekunden (Fahrt : Ereignis); mit #magnet=aus ist der Scrollweg die Zeit.
// E: { legacy: k } = Stellung des Schlüssels k der alten Fahrt (Startbild muss mit dem HTML-Vorbild deckungsgleich bleiben), { rahmen: { box, anteil, az, el, maxBreite } }
// oder { schiene: {} } = Stellung der Schiene am Szenenende (Ausgang: dort übernimmt sie ohne Sprung).
const TOWER = { d: [[5.2, 0, -2.05], [7.35, 1.9, .2]], n: [[4.1, 0, -2.05], [6.25, 1.9, .2]] };
// Anzeigeflächen (Szenenkoordinaten): Tablett mit Stecker an der Vorderkante (Breitbild) bzw. linken Kante (hochkant); Monitor: Breitbild die ganze Anzeige, hochkant das Mobilfenster in ihrer Mitte
const TAB = { d: [[-3.4, 2.4, -.45], [-1.25, 2.5, 1.22]], n: [[-2.32, 2.4, -.35], [-1.0, 2.5, .95]] };
const MON = { d: [[-.6, 3.82, -1.8], [2.6, 5.82, -1.76]], n: [[.47, 3.82, -1.8], [1.53, 5.42, -1.76]] };
export default {
  szene: "eroeffnung",
  rand: { d: .06, n: .05 },
  d: {
    stops: [
      { name: "start", t: 0, punkt: "led", b: 0, ereignis: 0, rand: .05, E: { legacy: 0 }, motiv: [[-3.73, 1.01, 7.85], [3.73, 2.32, 7.95]] },
      { name: "kern", t: 45, punkt: "led", b: .012, ereignis: 1.6, E: { rahmen: { box: [[-3.73, .16, 7.85], [3.73, 2.32, 7.95]], anteil: .5, az: 0, el: 3, maxBreite: .84 } }, motiv: [[-3.73, .16, 7.85], [3.73, 2.32, 7.95]] },
      { name: "bau", t: 130, punkt: "led", b: .665, ereignis: 5.0, E: { rahmen: { box: [[-3.7, 0, -2.05], [7.3, 5.95, 7.95]], anteil: .85, az: -4, el: 36, maxBreite: .88 } }, motiv: [[-3.7, 0, -2.05], [7.3, 5.95, 7.95]] },
      { name: "tablett1", t: 215, punkt: "tablett_in", b: .665, ereignis: 2.4, E: { rahmen: { box: TAB.d, anteil: .78, az: 0, el: 68, maxBreite: .72 } }, motiv: TAB.d },
      { name: "tablett2", t: 280, punkt: "tablett_in", b: .665, ereignis: 2.0, E: { rahmen: { box: TAB.d, anteil: .78, az: 0, el: 68, maxBreite: .72 } }, motiv: TAB.d },
      { name: "tablett3", t: 345, punkt: "tablett_in", b: .665, ereignis: 2.0, E: { rahmen: { box: TAB.d, anteil: .78, az: 0, el: 68, maxBreite: .72 } }, motiv: TAB.d },
      { name: "monitor", t: 440, punkt: "monitor_in", b: .665, ereignis: 2.4, E: { rahmen: { box: MON.d, anteil: .84, az: 0, el: 4, maxBreite: .86 } }, motiv: MON.d },
      { name: "monitor2", t: 505, punkt: "monitor_in", b: .665, ereignis: 2.2, E: { rahmen: { box: MON.d, anteil: .84, az: 0, el: 4, maxBreite: .86 } }, motiv: MON.d },
      { name: "rechner", t: 600, punkt: "rechner_in", b: .665, ereignis: 1.4, E: { rahmen: { box: TOWER.d, anteil: .7, az: 30, el: 22, maxBreite: .75 } }, motiv: TOWER.d },
      { name: "ausgang", t: 700, punkt: "ende", b: .7, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 1.4 },
      { sek: 2.4, bogen: .6 },
      { sek: 3.4, blick: .35 },
      { sek: .3 },
      { sek: .3 },
      { sek: 2.2, blick: .25, bogen: .3 },
      { sek: .3 },
      { sek: 3.0, blick: .15, bogen: .5 },
      { sek: 2.6, blick: .2 }
    ]
  },
  n: {
    stops: [
      { name: "start", t: 0, punkt: "led", b: 0, ereignis: 0, rand: .05, E: { legacy: 0 }, motiv: [[-2.15, 1.6, 11.4], [2.18, 4.14, 12.55]] },
      { name: "kern", t: 45, punkt: "led", b: .004, ereignis: 1.6, E: { rahmen: { box: [[-2.22, .2, 11.4], [2.22, 4.14, 12.55]], anteil: .62, az: 0, el: 3, maxBreite: .88 } }, motiv: [[-2.22, .2, 11.4], [2.22, 4.14, 12.55]] },
      { name: "bau", t: 130, punkt: "led", b: .665, ereignis: 5.0, E: { rahmen: { box: [[-2.7, 0, -2.05], [6.2, 5.6, 12.55]], anteil: .85, az: -4, el: 40, maxBreite: .86 } }, motiv: [[-2.7, 0, -2.05], [6.2, 5.6, 12.55]] },
      { name: "tablett1", t: 215, punkt: "tablett_in", b: .665, ereignis: 2.4, E: { rahmen: { box: TAB.n, anteil: .6, az: 0, el: 72, maxBreite: .94 } }, motiv: TAB.n },
      { name: "tablett2", t: 280, punkt: "tablett_in", b: .665, ereignis: 2.0, E: { rahmen: { box: TAB.n, anteil: .6, az: 0, el: 72, maxBreite: .94 } }, motiv: TAB.n },
      { name: "tablett3", t: 345, punkt: "tablett_in", b: .665, ereignis: 2.0, E: { rahmen: { box: TAB.n, anteil: .6, az: 0, el: 72, maxBreite: .94 } }, motiv: TAB.n },
      { name: "monitor", t: 440, punkt: "monitor_in", b: .665, ereignis: 2.4, E: { rahmen: { box: MON.n, anteil: .9, az: 0, el: 4, maxBreite: .9 } }, motiv: MON.n },
      { name: "monitor2", t: 505, punkt: "monitor_in", b: .665, ereignis: 2.2, E: { rahmen: { box: MON.n, anteil: .9, az: 0, el: 4, maxBreite: .9 } }, motiv: MON.n },
      { name: "rechner", t: 600, punkt: "rechner_in", b: .665, ereignis: 1.4, E: { rahmen: { box: TOWER.n, anteil: .55, az: 25, el: 22, maxBreite: .85 } }, motiv: TOWER.n },
      { name: "ausgang", t: 700, punkt: "ende", b: .7, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 1.4 },
      { sek: 2.4, bogen: .6 },
      { sek: 3.4, blick: .35 },
      { sek: .3 },
      { sek: .3 },
      { sek: 2.2, blick: .25, bogen: .3 },
      { sek: .3 },
      { sek: 3.0, blick: .15, bogen: .5 },
      { sek: 2.6, blick: .2 }
    ]
  }
};
