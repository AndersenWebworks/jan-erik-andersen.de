// Haltepunkte der Szene „shops“ (Szene 3, Shops, Beleg Gerwing; Drehbuch konzept/drehbuecher/3-shops.md; Muster werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt).
// Bauen: node werkzeug/haltepunkte-bauen.mjs shops (schreibt haltepunkte/shops.js und den Block szene:shops in haltepunkte/register.js). Szenenlänge: stationen.js (Block szene:shops, len).
// Sechs Haltepunkte, vier davon mit Text (Drehbuch: wand, laptop, palette, hallen):
//   eingang  t 0, Stellung der Schiene am Szenenanfang: der Punkt kommt ohne Sprung aus dem Fluss der Migration (Marke anfang = Eingang der Insel), b 0 (Bogen flach)
//   wand     Halt 1: Wand steht auf, Satz erscheint (b .1); der Punkt steht vor der Wand. Hochkant von rechts (az 26): die Linie hinter dem Punkt läuft links unten aus dem Bild, nicht durch die Pfeile
//   laptop   Halt 2: Punkt steckt im Laptop, Laptop und Handy, Schild, Lieferschein, Stempel, Steine (b .45)
//   palette  Halt 3: Palette und Stapel, Schild, Stempel Gewicht und Fracht (b .62)
//   hallen   Halt 4: in der Fahrt bauen sich Hallen und Haus auf (aufbau), dann läuft der Punkt durch die mittlere Halle zum Haus (lauf); am Halt Haken, Schriftzug, letzter Stein, Kontaktzeile
//            (Ereignisse über die Zeit des Halts, gerwing.js evN). Breitbild: Hallen und Haus in einem Bild; hochkant gleitet die Fahrt durch eine Ansicht der Hallen (via), der Halt zeigt das Haus.
//   ausgang  Fahrt mit Hub (bogen) über das Haus, sonst schnitte die Gerade zwischen beiden Stellungen das Haus (hochkant ist es 7,4 hoch); Stellung der Schiene am Ausgang der Insel (Marke ende), dort übernimmt sie ohne Sprung (Anschluss Schnittstellen)
// Motive in Szenenkoordinaten (vorn = +z), aus der Messung der gebauten Szene (tmp/shops/teile.mjs): Bauteile, Schilder und Drucke im Endzustand, dazu der Punkt bzw. der Lieferschein.
const MOT = {
  d: {
    wand: [[-9.8, 0, -5.3], [-4.6, 2.6, -4.45]],
    laptop: [[-2.65, 0, -4.75], [6.45, 1.55, -.45]],
    palette: [[1.5, 0, -4.8], [10.1, 3.4, -.45]],
    hallen: [[10.4, 0, -12.2], [20.1, 6.0, -.4]]
  },
  n: {
    wand: [[-9.4, 0, -5.3], [-5.2, 6.1, -4.45]],
    laptop: [[1.8, 0, -6.3], [5.65, 3.25, .35]],
    palette: [[6.3, 0, -2.05], [10.1, 3.05, .35]],
    haus: [[14.0, 0, -12.2], [19.9, 7.5, -6.05]]
  }
};
// Zwischenstellung der Fahrt zu Halt 4 hochkant: die Hallen mit der Weiche (die Kamera gleitet hindurch, der Punkt läuft dabei durch die mittlere Halle)
const VIA_N = { rahmen: { box: [[10.4, 0, -1.9], [19.5, 1.2, .35]], anteil: .9, az: 0, el: 34, maxBreite: .9 }, x: .55, u: .5, v: 1 };
export default {
  szene: "shops",
  rand: { d: .06, n: .05 },
  len: { d: 650, n: 650 },
  d: {
    stops: [
      { name: "eingang", t: 0, punkt: "anfang", b: 0, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: 100, punkt: "wand", b: .1, ereignis: 1.5, E: { rahmen: { box: MOT.d.wand, anteil: .8, az: -4, el: 6, maxBreite: .7 } }, motiv: MOT.d.wand },
      { name: "laptop", t: 220, punkt: "laptop", b: .45, ereignis: 3, E: { rahmen: { box: MOT.d.laptop, anteil: .8, az: 0, el: 32, maxBreite: .88 } }, motiv: MOT.d.laptop },
      { name: "palette", t: 340, punkt: "palette", b: .62, ereignis: 2.5, E: { rahmen: { box: MOT.d.palette, anteil: .8, az: -6, el: 20, maxBreite: .88 } }, motiv: MOT.d.palette },
      { name: "hallen", t: 500, punkt: "haus", b: 1, ereignis: 4.5, E: { rahmen: { box: MOT.d.hallen, anteil: .8, az: -20, el: 22, maxBreite: .94, versatz: [-.1, .07] } }, motiv: MOT.d.hallen },
      { name: "ausgang", t: 600, punkt: "ende", b: 1, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, blick: .5, folgen: .2 },
      { sek: 2.2, blick: .4 },
      { sek: 2.6, blick: .4 },
      { sek: 4.5, aufbau: [0, .42], lauf: .3, zug: [.3, 1], blick: .25 },
      { sek: 3.2, blick: .3, bogen: 6 }
    ]
  },
  n: {
    stops: [
      { name: "eingang", t: 0, punkt: "anfang", b: 0, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: 100, punkt: "wand", b: .1, ereignis: 1.5, E: { rahmen: { box: MOT.n.wand, anteil: .9, az: 26, el: 8, maxBreite: .9 } }, motiv: MOT.n.wand },
      { name: "laptop", t: 220, punkt: "laptop", b: .45, ereignis: 3, E: { rahmen: { box: MOT.n.laptop, anteil: .9, az: 0, el: 38, maxBreite: .9 } }, motiv: MOT.n.laptop },
      { name: "palette", t: 340, punkt: "palette", b: .62, ereignis: 2.5, E: { rahmen: { box: MOT.n.palette, anteil: .8, az: -10, el: 24, maxBreite: .9 } }, motiv: MOT.n.palette },
      { name: "hallen", t: 500, punkt: "haus", b: 1, ereignis: 4.5, E: { rahmen: { box: MOT.n.haus, anteil: .9, az: 0, el: 12, maxBreite: .9 } }, motiv: MOT.n.haus },
      { name: "ausgang", t: 600, punkt: "ende", b: 1, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, blick: .5, folgen: .2 },
      { sek: 2.2, blick: .4 },
      { sek: 2.6, blick: .4 },
      { sek: 5, via: VIA_N, aufbau: [0, .42], lauf: .3, zug: [.3, 1], blick: .2 },
      { sek: 3.2, blick: .3, bogen: 6 }
    ]
  }
};
