// Haltepunkte der Szene „shops“ (Szene 3, Shops, Beleg Gerwing; Drehbuch konzept/drehbuecher/3-shops.md; Muster werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt).
// Bauen: node werkzeug/haltepunkte-bauen.mjs shops (schreibt haltepunkte/shops.js und den Block szene:shops in haltepunkte/register.js). Szenenlänge: stationen.js (Block szene:shops, len).
// Sechs Haltepunkte, vier davon mit Text (wand, laptop, palette, hallen); eingang und ausgang sind Durchflug-Halte (haltepunkte-bauen.mjs setzt durch, SZENENBAU.md 10.1).
// Umbau 10.11.2026: alle Texthalte frontal (az 0), damit die Schrift nicht schräg steht; jeder Halt rahmt nur seine Gruppe, kein Nachbar halb im Bild.
//   eingang  t 0, Stellung der Schiene am Szenenanfang; in der Fahrt zur Wand steht die Wand auf und der Satz erscheint (aufbau), der erste Halt steht nie vor leerer Fläche
//   wand     Halt 1: Giebelwand frontal; der Punkt steht vor der Wand
//   laptop   Halt 2: Laptop, Handy und (Breitbild) Lieferschein vor der Pflasterfläche, dahinter das Schild (b .45)
//   palette  Halt 3: Palette mit Stapel und Schild, (Breitbild) der Lieferschein links davor (b .62)
//   hallen   Halt 4: in der Fahrt bauen sich Hallen und Haus auf (aufbau), die Kamera gleitet durch eine Ansicht der Hallen (via), dann frontal vor das Haus.
//            Beide Formate: Haus und Terrasse mit dem Lieferschein davor, die Hallen liegen unter dem Bildrand (man sieht sie in der Fahrt). Hochkant ist das Haus breiter (7,0) und trägt
//            den Satz in größerer Schrift; der Lieferschein steht dort als Dokument links vor der Terrasse (nicht lesbar, der Satz am Haus trägt den Text).
//            Hochkant gilt seit Eriks Vorgabe vom 10.11.2026 nur noch „lädt fehlerfrei, nichts kaputt“; die Feinarbeit kommt in einer eigenen Runde.
//   ausgang  Fahrt mit Hub (bogen) über das Haus, Stellung der Schiene am Ausgang der Insel (Anschluss Schnittstellen)
// Motive in Szenenkoordinaten (vorn = +z) aus der Lage in gerwing.js (LAGE) und den Maßen in shops-schirme.js (SCHILD, SCHEIN).
// Breitbild laptop: Höhe 2,0 wegen des aufrechten Lieferscheins (1,66 breit, rund 1,8 hoch). Hochkant laptop: Fläche fünf Steine breit (3,0), Schild 3,1 breit dahinter.
// Hochkant hallen: nur Haus (7,0 breit, rund 8,6 hoch mit dem Schriftzug) und Terrasse mit dem Lieferschein davor; die Hallen sieht man in der Fahrt (via).
const MOT = {
  d: {
    wand: [[-9.8, 0, -5.3], [-4.6, 2.9, -5.1]],
    laptop: [[-2.45, 0, -5.45], [2.05, 2.0, -.35]],
    palette: [[4.4, 0, -2.85], [8.6, 2.3, -.35]],
    hallen: [[12.1, 0, -10.5], [20, 4.3, -5.9]]
  },
  n: {
    wand: [[-9.4, 0, -5.3], [-5.2, 5.6, -5.1]],
    laptop: [[1.75, 0, -5.3], [5.05, 2.4, .35]],
    palette: [[7.55, 0, -2.05], [10.15, 2.4, .35]],
    hallen: [[13.3, 0, -10.5], [20.3, 8.6, -5.9]]
  }
};
// Zwischenstellung der Fahrt zu Halt 4: die Hallen mit der Weiche (die Kamera gleitet hindurch, der Punkt läuft dabei durch die mittlere Halle)
const VIA_D = { rahmen: { box: [[9.3, 0, -2.6], [18, 1.0, -.4]], anteil: .9, az: 0, el: 30, maxBreite: .9 }, x: .5, u: .5, v: 1 };
const VIA_N = { rahmen: { box: [[10.4, 0, -1.9], [19.5, 1.2, .35]], anteil: .9, az: 0, el: 34, maxBreite: .9 }, x: .55, u: .5, v: 1 };
export default {
  szene: "shops",
  rand: { d: .06, n: .05 },
  len: { d: 650, n: 650 },
  d: {
    stops: [
      { name: "eingang", t: 0, punkt: "anfang", b: 0, ereignis: 0, E: { schiene: {} }, motiv: null },
      // wand: Wand füllt 82 % der Breite, Kamera 5° von rechts und Motiv 3 % nach rechts (84 %/4 % gab rechts 5,9 % Rand, Befund) (bei 70 % mittig und frontal stand rechts der Monitor der Nachbarinsel im Bild).
      // palette: Kamera 9° von links und Motiv 3 % nach rechts, dazu die Laptop-Gruppe weiter links (LAGE.d), damit das Schild des Laptop-Halts (x bis 1,7) links aus dem Bild bleibt,
      // auch bei 16:9 (1920 × 1080, 1366 × 768); versatz .09 brachte den rechten Rand auf 2 % (Befund), darum .03 bei maxBreite .8
      { name: "wand", t: 100, punkt: "wand", b: .1, ereignis: .6, E: { rahmen: { box: MOT.d.wand, anteil: .9, az: 5, el: 5, maxBreite: .82, versatz: [.03, 0] } }, motiv: MOT.d.wand },
      { name: "laptop", t: 220, punkt: "laptop", b: .45, ereignis: 3, E: { rahmen: { box: MOT.d.laptop, anteil: .86, az: 0, el: 22, maxBreite: .88 } }, motiv: MOT.d.laptop },
      { name: "palette", t: 340, punkt: "palette", b: .62, ereignis: 2.5, E: { rahmen: { box: MOT.d.palette, anteil: .82, az: -9, el: 14, maxBreite: .8, versatz: [.03, 0] } }, motiv: MOT.d.palette },
      { name: "hallen", t: 500, punkt: "haus", b: 1, ereignis: 4.5, E: { rahmen: { box: MOT.d.hallen, anteil: .86, az: 0, el: 9, maxBreite: .88 } }, motiv: MOT.d.hallen },
      { name: "ausgang", t: 600, punkt: "ende", b: 1, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, aufbau: [.15, .85], blick: .5, folgen: .2 },
      { sek: 2.2, blick: .4 },
      { sek: 2.6, blick: .4 },
      { sek: 5, via: VIA_D, aufbau: [0, .42], lauf: .3, zug: [.3, 1], blick: .2 },
      { sek: 3.2, blick: .3, bogen: 6 }
    ]
  },
  n: {
    stops: [
      { name: "eingang", t: 0, punkt: "anfang", b: 0, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: 100, punkt: "wand", b: .1, ereignis: .6, E: { rahmen: { box: MOT.n.wand, anteil: .9, az: 0, el: 8, maxBreite: .9 } }, motiv: MOT.n.wand },
      { name: "laptop", t: 220, punkt: "laptop", b: .45, ereignis: 3, E: { rahmen: { box: MOT.n.laptop, anteil: .92, az: 0, el: 34, maxBreite: .9 } }, motiv: MOT.n.laptop },
      { name: "palette", t: 340, punkt: "palette", b: .62, ereignis: 2.5, E: { rahmen: { box: MOT.n.palette, anteil: .86, az: 0, el: 22, maxBreite: .9 } }, motiv: MOT.n.palette },
      { name: "hallen", t: 500, punkt: "haus", b: 1, ereignis: 4.5, E: { rahmen: { box: MOT.n.hallen, anteil: .92, az: 0, el: 14, maxBreite: .9 } }, motiv: MOT.n.hallen },
      { name: "ausgang", t: 600, punkt: "ende", b: 1, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, aufbau: [.15, .85], blick: .5, folgen: .2 },
      { sek: 2.2, blick: .4 },
      { sek: 2.6, blick: .4 },
      { sek: 5, via: VIA_N, aufbau: [0, .42], lauf: .3, zug: [.3, 1], blick: .2 },
      { sek: 3.2, blick: .3, bogen: 6 }
    ]
  }
};
