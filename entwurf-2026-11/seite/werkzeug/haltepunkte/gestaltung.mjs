// Haltepunkte der Szene „gestaltung“ (Szene 5; Drehbuch konzept/drehbuecher/5-gestaltung.md; Aufbau wie werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt).
// Bauen: node werkzeug/haltepunkte-bauen.mjs gestaltung (schreibt haltepunkte/gestaltung.js). Szenenlänge: stationen.js (Block szene:gestaltung), hier zur Gegenprobe wiederholt.
// Halte (Drehbuch Abschnitt 2): staffelei (Leistungssatz, Deckblatt mit Skizze, Fenster dahinter), plakat (Take the Gloves Off), werke (NOVUM und „100 Jahre Audi“ in einem Bild, ohne Kamerawechsel),
// seite (diese Website, Link „Kontakt“). Davor der Eintritt (t 0, Stellung der Schiene: der Punkt kommt ohne Sprung aus der Vorgängerszene, kein `erscheint`), danach der Ausgang
// (Stellung der Schiene, Übergabe an die nächste Szene). b = Bauzustand in Ruhe (staffelei.js, BAU). Kein Rückzug der Staffelei nach Halt 4 (die Linie liegt auf der Ablage; staffelei.js, Kopf).
// Motivboxen in Szenenkoordinaten (vorn = +z): Staffelei samt Ablage, Beinen und Punkt; am ersten Halt zusätzlich Wand mit Fenster (Breitbild; hochkant zeigt die Schräge von links das Fenster hinter der Staffelei).
// Tempo (Drehbuch Abschnitt 5, Vorschläge): Eintritt 3 s, zwischen den Tafeln 1,5 s, Ereignisse 2,4 / 1,2 / 2,0 / 1,2 s.
// t von „werke“ (400) und Szenenlänge (650): der Kern schaltet ab 60 % der Szene (390 vh) die Drucke der nächsten Szene auf volle Auflösung (kern.js, lodStep); das kostete in der Fahrt
// werke → seite ein Bild von 33 ms. 390 liegt jetzt im Ereignis von „werke“ (Kamera steht), nicht in einer Fahrt.
const STAF = { d: [[-1.82, 0, -1.0], [1.78, 4.72, 2.1]], n: [[-1.25, 0, -1.1], [1.25, 5.04, 2.1]] };
const ERST = { d: [[-2.3, 0, -2.4], [5.35, 4.9, 2.1]], n: [[-1.6, 0, -1.1], [1.25, 5.04, 2.1]] };
const fmt = m => {
  const halt = (name, t, punkt, b, ereignis, az) => ({ name, t, punkt, b, ereignis, E: { rahmen: { box: STAF[m], anteil: m === "d" ? .87 : .9, az, el: 5, maxBreite: .89 } }, motiv: STAF[m] });
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .055, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "staffelei", t: 150, punkt: "staffelei", b: .40, ereignis: 2.4, E: { rahmen: { box: ERST[m], anteil: m === "d" ? .82 : .88, az: m === "d" ? -4 : -10, el: 6, maxBreite: .89 } }, motiv: ERST[m] },
      halt("plakat", 260, "plakat", .51, 1.2, -3),
      halt("werke", 400, "werke", .71, 2.0, 0),
      halt("seite", 500, "seite", .82, 1.2, 3),
      { name: "ausgang", t: 600, punkt: "ende", b: .82, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 3, blick: .45, folgen: .15, bogen: .5 },
      { sek: 1.5, blick: .2 },
      { sek: 1.5, blick: .2 },
      { sek: 1.5, blick: .2 },
      { sek: 3.2, blick: .3, folgen: .1 }
    ]
  };
};
export default { szene: "gestaltung", rand: { d: .06, n: .05 }, len: { d: 650, n: 650 }, d: fmt("d"), n: fmt("n") };
