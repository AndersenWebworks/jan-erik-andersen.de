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
// Anzeigeflächen (Szenenkoordinaten): Tablett mit Stecker an der Vorderkante (Breitbild) bzw. linken Kante (hochkant); Monitor: die ganze Anzeige mit der Karte (Netzplan, Halt „karte“; seit 04.11.2026 ein Halt statt monitor und monitor2)
const TAB = { d: [[-3.4, 2.4, -.45], [-1.25, 2.5, 1.22]], n: [[-2.32, 2.4, -.35], [-1.0, 2.5, .95]] };
const MON = { d: [[-.6, 3.82, -1.8], [2.6, 5.82, -1.76]], n: [[.2, 3.82, -1.8], [1.8, 5.67, -1.76]] };   // hochkant steht der Monitor (Anzeige 1,6 × 1,85, eroeffnung.js DX, DY)
// Zwischenstellung der Fahrt kern → tablett1 (Stellung des früheren Haltepunkts „bau“: der ganze Tisch im Bild). Die Kamera gleitet dort langsam durch, der Tisch baut sich dabei auf (aufbau, Uhr der Fahrt),
// der Punkt läuft erst danach los (lauf). x = Uhr der Fahrt bei der Zwischenstellung, u = Anteil auf der Parabel Start – Zwischenstellung – Tablett, v = Geschwindigkeit dort (mittlere über die Fahrt = 1).
const VIA = {
  d: { rahmen: { box: [[-3.7, 0, -2.05], [7.3, 5.95, 7.95]], anteil: .85, az: -4, el: 36, maxBreite: .88 }, x: .44, u: .5, v: .3 },
  n: { rahmen: { box: [[-2.7, 0, -2.05], [6.2, 5.6, 12.55]], anteil: .85, az: -4, el: 40, maxBreite: .86 }, x: .44, u: .5, v: .3 }
};
export default {
  szene: "eroeffnung",
  rand: { d: .06, n: .05 },
  // Der Punkt sitzt ab dem Haltepunkt „kern“ im Schlusspunkt des Namens (erscheint: Ereignisende des genannten Haltepunkts; die gedruckte Scheibe gibt ihn ab)
  // Zeiten (04.11.2026, Erik: „das pacing kann noch leicht angezogen werden“): Fahrzeiten (sek) und Ereignisse (ereignis) rund 15 bis 20 % kürzer, Scrollabstände t rund 12 % kürzer.
  // Die Fahrten 3 (bau → tablett1) und 7 (karte → rechner, früher monitor2 → rechner) richten sich nach der Weglänge: der Punkt läuft dort mindestens so schnell wie vorher (Tempo in Einheiten/s: 5,3 → 6,3 und 3,1 → 3,8 Breitbild;
  // 4,7 → 6,0 und 2,7 → 3,5 hochkant), die Wege sind länger (Start am Namen, Zierfiguren, sichtbarer Weg zum Rechner). Hinter dem letzten Haltepunkt übernimmt die Schiene (Ausgang t 640 statt 700: die Stellung der
  // Schiene dort hält den Punkt in beiden Formaten im Bild; bei 617 stand er hochkant außerhalb). Kamera der Fahrten 3 und 8: kamera/blick/folgen/bogen so gewählt, dass der Punkt (fast) immer im Bild steht (gemessen mit Raycast gegen die Bauteile je Bild, Ergebnisse im DREHBUCH).
  d: {
    erscheint: "kern",
    stops: [
      { name: "start", t: 0, punkt: "name", b: 0, ereignis: 0, rand: .05, E: { legacy: 0 }, motiv: [[-3.73, 1.01, 7.85], [3.73, 2.32, 7.95]] },
      { name: "kern", t: 40, punkt: "name", b: .012, ereignis: 1.3, E: { rahmen: { box: [[-3.73, .16, 7.85], [3.73, 2.32, 7.95]], anteil: .5, az: 0, el: 3, maxBreite: .84 } }, motiv: [[-3.73, .16, 7.85], [3.73, 2.32, 7.95]] },
      { name: "tablett1", t: 175, punkt: "tablett_in", b: .665, ereignis: 2, E: { rahmen: { box: TAB.d, anteil: .78, az: 0, el: 68, maxBreite: .72 } }, motiv: TAB.d },
      { name: "tablett2", t: 229, punkt: "tablett_in", b: .665, ereignis: 1.7, E: { rahmen: { box: TAB.d, anteil: .78, az: 0, el: 68, maxBreite: .72 } }, motiv: TAB.d },
      { name: "tablett3", t: 283, punkt: "tablett_in", b: .665, ereignis: 1.7, E: { rahmen: { box: TAB.d, anteil: .78, az: 0, el: 68, maxBreite: .72 } }, motiv: TAB.d },
      { name: "karte", t: 361, punkt: "monitor_in", b: .665, ereignis: 1.2, E: { rahmen: { box: MON.d, anteil: .78, az: 0, el: 4, maxBreite: .86, versatz: [0, .076] } }, motiv: MON.d },
      // rechner: Durchflug statt Halt (10.11.2026, Review B16 „ein Halt ganz ohne Text“; TEXTE-ABNAHME-2026-11.md führt den Rechner ohne Text, erfinden darf man keinen). Stellung, Fahrt und Ereignis (Statuspunkt blinkt)
      // bleiben: sie tragen den Überflug von der Karte zur Folgeszene; das Blinken sieht man im Vorbeifahren. Sprungziel und Zählung der Halte lassen ihn aus.
      { name: "rechner", t: 538, punkt: "rechner_in", b: .665, ereignis: 1.15, durch: true, E: { rahmen: { box: TOWER.d, anteil: .5, az: 30, el: 22, maxBreite: .75 } }, motiv: TOWER.d },
      { name: "ausgang", t: 640, punkt: "ende", b: .7, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 1.2 },
      { sek: 9, via: VIA.d, aufbau: [.26, .62], lauf: .62, zug: [.6, 1], blick: .9, folgen: .3 },
      { sek: .25 },
      { sek: .25 },
      { sek: 1.85, blick: .25, bogen: .3 },
      { sek: 3.8, blick: .75, folgen: .92, bogen: 1.06, kamera: [0, .72] },
      { sek: 2.45, blick: .2 }
    ]
  },
  n: {
    erscheint: "kern",
    stops: [
      { name: "start", t: 0, punkt: "name", b: 0, ereignis: 0, rand: .05, E: { legacy: 0 }, motiv: [[-2.15, 1.6, 11.4], [2.18, 4.14, 12.55]] },
      { name: "kern", t: 40, punkt: "name", b: .004, ereignis: 1.3, E: { rahmen: { box: [[-2.22, .2, 11.4], [2.22, 4.14, 12.55]], anteil: .62, az: 0, el: 3, maxBreite: .88 } }, motiv: [[-2.22, .2, 11.4], [2.22, 4.14, 12.55]] },
      { name: "tablett1", t: 175, punkt: "tablett_in", b: .665, ereignis: 2, E: { rahmen: { box: TAB.n, anteil: .6, az: 0, el: 86, maxBreite: .9, versatz: [0, .27] } }, motiv: TAB.n },
      { name: "tablett2", t: 229, punkt: "tablett_in", b: .665, ereignis: 1.7, E: { rahmen: { box: TAB.n, anteil: .6, az: 0, el: 86, maxBreite: .9, versatz: [0, .27] } }, motiv: TAB.n },
      { name: "tablett3", t: 283, punkt: "tablett_in", b: .665, ereignis: 1.7, E: { rahmen: { box: TAB.n, anteil: .6, az: 0, el: 86, maxBreite: .9, versatz: [0, .27] } }, motiv: TAB.n },
      { name: "karte", t: 361, punkt: "monitor_in", b: .665, ereignis: 1.2, E: { rahmen: { box: MON.n, anteil: .9, az: 0, el: 14, maxBreite: .9, versatz: [0, .24] } }, motiv: MON.n },
      { name: "rechner", t: 538, punkt: "rechner_in", b: .665, ereignis: 1.15, durch: true, E: { rahmen: { box: TOWER.n, anteil: .55, az: 25, el: 22, maxBreite: .85 } }, motiv: TOWER.n },
      { name: "ausgang", t: 640, punkt: "ende", b: .7, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 1.2 },
      { sek: 9.5, via: VIA.n, aufbau: [.26, .62], lauf: .62, zug: [.55, 1], blick: .95, folgen: .5 },
      { sek: .25 },
      { sek: .25 },
      { sek: 1.85, blick: .25, bogen: .3 },
      { sek: 3.8, blick: .92, folgen: .59, bogen: 3.7, kamera: [0, .93] },
      { sek: 2.2, blick: .2 }
    ]
  }
};
