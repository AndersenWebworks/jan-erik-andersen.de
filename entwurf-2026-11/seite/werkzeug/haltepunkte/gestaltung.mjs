// Haltepunkte der Szene „gestaltung“ (Szene 5; Texte und Reihenfolge: TEXTE-ABNAHME-2026-11.md; Aufbau wie werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt).
// Bauen: node werkzeug/haltepunkte-bauen.mjs gestaltung (schreibt haltepunkte/gestaltung.js). Szenenlänge: stationen.js (Block szene:gestaltung), hier zur Gegenprobe wiederholt.
// Halte (10.11.2026): staffelei (Leistungssatz, Deckblatt mit Skizze, Fenster dahinter), novum (Cover 2008), audi (Motiv 1940er, 2009), plakat (Take the Gloves Off; letzter Halt).
// Der frühere Halt „seite“ (diese Website) ist entfallen, „werke“ ist in novum und audi geteilt (Entscheidung Erik). Davor der Eintritt (t 0, Stellung der Schiene: der Punkt kommt ohne Sprung
// aus der Vorgängerszene, kein `erscheint`), danach der Ausgang (Stellung der Schiene, Übergabe an die nächste Szene); beide Durchflug (Fundament 10.1).
// b = Bauzustand in Ruhe (staffelei.js, BAU). Fahrt 1 (eingang → staffelei) baut die Staffelei, Wand und Baum unterwegs auf (aufbau bis .34), damit der erste Halt nach der Ankunft nicht vor
// einem Bleistiftplan steht; das Ereignis (2,4 s) zeichnet dann Skizze und Leistungssatz. Jeder weitere Halt: die oberste Tafel klappt im Ereignis (1,4 s) nach hinten und gibt die nächste frei.
// Motivboxen in Szenenkoordinaten (vorn = +z): Staffelei samt Tafelblock (12 cm über der Ablage), Beinen und Punkt; am ersten Halt zusätzlich Wand mit Fenster (Breitbild; hochkant zeigt die
// Schräge von links das Fenster hinter der Staffelei). Kein Rückzug der Staffelei nach dem letzten Halt (die Linie liegt auf der Ablage; staffelei.js, Kopf).
// Werkhalte Breitbild: Box vom Fußquerholm (y 1,0) bis zur Klemme, nicht die ganze Staffelei: die Beine darunter liegen ohnehin im Verlauf am unteren Bildrand (Fundament), und die Tafel trägt den Inhalt
// (so rund 200 px je Einheit statt 165: Satz 25 px, Kicker 19 px, Titel 48 px in 1440 × 900). Hochkant unverändert ganze Staffelei (Handy bekommt eine eigene Runde, Erik 10.11.2026).
const STAF = { d: [[-1.82, 1.0, -1.0], [1.78, 4.84, 2.1]], n: [[-1.25, 0, -1.1], [1.25, 5.58, 2.1]] };
const ERST = { d: [[-2.3, 0, -2.4], [5.35, 5.0, 2.1]], n: [[-1.6, 0, -1.1], [1.25, 5.58, 2.1]] };
const fmt = m => {
  const halt = (name, t, punkt, b, ereignis, az) => ({ name, t, punkt, b, ereignis, E: { rahmen: { box: STAF[m], anteil: m === "d" ? .85 : .9, az, el: 5, maxBreite: .89 } }, motiv: STAF[m] });
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .055, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "staffelei", t: 150, punkt: "staffelei", b: .40, ereignis: 2.4, E: { rahmen: { box: ERST[m], anteil: m === "d" ? .82 : .88, az: m === "d" ? -4 : -10, el: 6, maxBreite: .89 } }, motiv: ERST[m] },
      halt("novum", 260, "novum", .51, 1.4, -3),
      halt("audi", 370, "audi", .62, 1.4, 0),
      halt("plakat", 480, "plakat", .73, 1.4, 3),
      { name: "ausgang", t: 600, punkt: "ende", b: .73, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 3, blick: .45, folgen: .15, bogen: .5, aufbau: [.15, .85, .34] },
      { sek: 1.5, blick: .2 },
      { sek: 1.5, blick: .2 },
      { sek: 1.5, blick: .2 },
      { sek: 3.2, blick: .3, folgen: .1 }
    ]
  };
};
export default { szene: "gestaltung", rand: { d: .06, n: .05 }, len: { d: 650, n: 650 }, d: fmt("d"), n: fmt("n") };
