// film.js — Rohschnitt: alle Daten des Films (Zeitleiste, Häuser, Räume, Stützpunkte, Kapitel, Texte). Keine Rechnung, kein DOM.
// Eine Korrektur ist eine Zeile hier: Dauer eines Hauses (flug, raum), Lage (x, z, y), Kamerahöhe im Raum (kameraDy) usw.
//
// Koordinaten
//   Welt:  x, y (Höhe über dem Stadtboden), z.
//   Haus („H-Rahmen“, Punkt = [r, y, z]): Ursprung Mitte des Hauses, y = Höhe über dem Raumboden.
//          z läuft vom Eingang (−13, Vorderwand) zur Rückwand (+13), in z-Richtung fliegt der Flieger hinein.
//          r läuft zur Ausgangsseite: r = +13 ist die rechte Seitenwand (bei ausgang „links“ gespiegelt), r = −13 die gegenüber.
//          Innenmaß ±12,5, Wandstärke 0,5, Raumhöhe 12. Eingang in der Vorderwand (z = −13); Ausflug entweder in der Rückwand („hinten“, der Flieger fliegt geradeaus weiter)
//          oder in der Seitenwand r = +13 („seite“, der Flieger fliegt eine Kurve).
//   kurs:  Blickrichtung des Fliegers beim Einflug als Winkel um die y-Achse (0 = +z, 90 = +x, 180 = −z, 270 = −x), immer ein Vielfaches von 90.
//   ausgang: „rechts“ = r zeigt nach rechts vom Flieger, „links“ = gespiegelt (r nach links). Bestimmt, auf welcher Seite die Kurve des Hauses liegt.
// kapitel (Haus): Lage der Kapitelmarke im Raum als Anteil der Raumdauer (Vorgabe ZEIT.kapitelAnteil); Haus 0 früher (der Flieger hebt vom Motiv ab).
// Zeit: „u“ ist der Anteil an der Raumdauer (0 = Flieger am Eingang, 1 = Flieger am Ausflug, 0,5 = Mitte = Kapitelmarke; negativ = vor dem Raum, nur Haus 0).
// Punktarten (Raumführung):
//   Flieger  [u, r, y, z]
//   Kamera   ["a", u, r, y, z] fest im Haus | ["e", u, dr, y, z] r vom Eingang aus gerechnet | ["x", u, dr, y, z] r vom Ausflug hinten aus gerechnet | ["b", u, dr, y, z] r von der Mitte der Bühne aus gerechnet
//            | ["v", u, zurück, hoch, seite] relativ zum Flieger: hinter ihm, über ihm, rechts von ihm
//   Blick    ["a" | "e" | "b", u, r, y, z] wie bei der Kamera | ["v", u, voraus, hoch] vor dem Flieger, über ihm

export const ZEIT = {
  totale: 2,          // Anfangstotale (s), danach beginnt der Raum von Haus 0
  rueckflug: 5.5,     // Rückflug nach dem Kontakt bis Filmende (s)
  kapitelAnteil: .5,  // Kapitelmarke im Raum: Anteil der Raumdauer (kann je Haus mit `kapitel` überschrieben werden)
  ruhig: .25          // „Mitte“ des Raums für die Ruhewerte: Kapitelmarke ± dieser Anteil der Raumdauer
};
export const FOV = { totale: 36, flug: 42, raum: 38, ende: 40 };   // vertikaler Bildwinkel in Grad; ein Haus kann `fov` für die Kapitelmarke setzen

// Haus: x, z, y = Lage (Abweichungen von der Vorgabe der Tabelle stehen in `vorgabe: [x, z]`, nie mehr als 8); tor = Lage der Öffnungen (ein: r des Eingangs,
// aus: r des Ausflugs in der Rückwand; Vorgabe siehe TOR); flug = Dauer des Flugs vom vorigen Haus (s), raum = Dauer im Raum (s); raeume = Raumführung (siehe RAEUME);
// motiv = graue Quader [Breite in r, Höhe, Tiefe in z, Versatz r, Versatz z] um die Mitte der Bühne; fliegerDy / kameraDy = Flieger bzw. Kamera im Raum höher (+) oder tiefer (−)
export const HAEUSER = [
  { nr: 0, szene: "Eröffnung", kapitel: .4, x: 0, z: 0, y: 18, kurs: 180, ausgang: "rechts", halte: 6, flug: 0, raum: 5, raeume: "eroeffnung",
    text: "Jan-Erik Andersen · Webentwicklung · Websites, Shops und alles dazwischen", tafel: { b: 11, h: 4.4 }, fov: 38,
    motiv: [[6, 6, 4.5, 0, 0]] },
  { nr: 1, szene: "Neue Website", kameraDy: -1, x: 52.5, z: 9.5, y: 22, vorgabe: [52, 12], tor: { ein: -1.5, aus: 8 }, kurs: 90, ausgang: "links", halte: 4, flug: 3.5, raum: 4.5, raeume: "A.H",
    text: "Neue Website · Von null bis live, aus einer Hand",
    motiv: [[4, 8, 4, -1, 0], [2.6, 3.2, 2.6, 3.2, .6]] },
  { nr: 2, szene: "Migration", buehneDr: -3, kameraDy: -.5, x: 102, z: -5, y: 14, vorgabe: [102, -6], tor: { ein: -1.5, aus: 8 }, kurs: 90, ausgang: "rechts", halte: 4, flug: 3.5, raum: 4.5, raeume: "B.H",
    text: "Migration · Die alte Seite zieht um, nichts geht verloren",
    motiv: [[8, 4.2, 3.6, 0, 0]] },
  { nr: 3, szene: "Shops", x: 149, z: 16.5, y: 26, vorgabe: [152, 14], tor: { ein: -4, aus: 8 }, kurs: 90, ausgang: "rechts", halte: 4, flug: 3.5, raum: 4.5, raeume: "C.H",
    text: "Shops · Für Produkte, die in kein Standardformular passen",
    motiv: [[4.6, 5, 4.6, -2.2, 0], [3, 2.2, 3, 2.8, .4]] },
  { nr: 4, szene: "Schnittstellen", x: 198, z: 38, y: 18, vorgabe: [198, 46], kurs: 90, ausgang: "rechts", halte: 4, flug: 3.5, raum: 4.5, raeume: "A.S",
    text: "Schnittstellen · Systeme reden miteinander",
    motiv: [[3.4, 7.4, 3.4, -2.6, 0], [3.4, 4.6, 3.4, 1, .2], [3.4, 2.4, 3.4, 4.6, .4]] },
  { nr: 5, szene: "Gestaltung", kameraDy: -1.2, x: 170, z: 100, y: 30, vorgabe: [166, 92], kurs: 0, ausgang: "rechts", halte: 4, flug: 3.5, raum: 4.5, raeume: "B.S",
    text: "Gestaltung · Entwurf und Umsetzung aus einer Hand",
    motiv: [[7, 3, 5.5, 0, 0], [3, 4.4, 3, -1.5, 0]] },
  { nr: 6, szene: "Betreuung", x: 116, z: 104, y: 16, vorgabe: [116, 106], tor: { ein: -1.5, aus: 7.5 }, kurs: 270, ausgang: "rechts", halte: 4, flug: 3.5, raum: 4.5, raeume: "C.H",
    text: "Betreuung · Danach läuft es, weil jemand nachsieht",
    motiv: [[5, 6.2, 2.8, 0, 0]] },
  { nr: 7, szene: "Werdegang", kameraDy: -1, x: 66, z: 90.5, y: 24, vorgabe: [66, 90], tor: { ein: -1.5, aus: 6.5 }, kurs: 270, ausgang: "links", halte: 6, flug: 3.5, raum: 4.5, raeume: "A.H",
    text: "Werdegang · Wer das macht",
    motiv: [[3.2, 6.8, 3.2, -2.8, 0], [3.2, 6.8, 3.2, 2.8, 0]] },
  { nr: 8, szene: "Zusammenarbeit", buehneDr: -4, x: 17.5, z: 102, y: 14, vorgabe: [18, 102], tor: { ein: -3, aus: 6 }, kurs: 270, ausgang: "rechts", halte: 4, flug: 3.5, raum: 4.5, raeume: "B.H",
    text: "Zusammenarbeit · Wie man mit mir arbeitet",
    motiv: [[2.8, 3, 2.8, -3.5, 0], [2.8, 4.4, 2.8, 0, 0], [2.8, 5.8, 2.8, 3.5, 0]] },
  { nr: 9, szene: "Kontakt", x: -21.5, z: 53.5, y: 20, vorgabe: [-22, 54], tor: { ein: -1.5, aus: 4.5 }, kurs: 180, ausgang: "rechts", halte: 2, flug: 3.5, raum: 6, raeume: "C.H",
    text: "Kontakt · Schreiben Sie mir",
    motiv: [[4.2, 4.6, 4.2, 0, 0]] }
];

// Bühne im Raum (H-Rahmen): Tafel (Bildunterschrift, steht vor dem Motiv, nach hinten geneigt), Motiv dahinter, Tafelreihe an der Rückwand.
// versatzHinten: Mitte der Bühne = Eingang-r + versatzHinten (bei Ausflug hinten); bei Ausflug zur Seite gilt buehneR der Raumführung.
export const BUEHNE = { versatzHinten: 1, tafelZ: 3.2, tafelNeigung: 14, tafel: { b: 9.4, h: 3.4 }, motivZ: 7.8,
  karten: { b: 3.2, h: 2.1, abstand: 4.4, zeile1: 10.1, zeile2: [10.4, 7.7], z: 12.4 } };

// Öffnungen in den Wänden (alle Häuser gleich): Breite, Höhe ab Raumboden; Mitte des Eingangs (r, Vorderwand), des Ausflugs hinten (r, Rückwand) und des Ausflugs zur Seite (z, Seitenwand).
// Das sind zugleich die Maße, auf die die Raumführungen unten geschrieben sind; ein Haus verschiebt sie mit `tor`.
export const TOR = { breite: 9, hoehe: 9, eingangR: -6.5, hintenR: 4.5, seiteZ: -3.5 };

// ---------- Raumführungen: Flieger, Kamera, Blick je Raum. Kamera A = nah und ruhig, B = hoch und weit, C = tief und nah; .H = Ausflug durch die Rückwand, .S = Ausflug durch die Seitenwand.
// Die Flieger-Punkte liegen auf einer glatten Kurve vom Eingang zum Ausflug mit V-förmigem Tempo (schnell am Tor, langsam in der Mitte).
const FLIEGER_H = [[0, -6.5, 4.8, -13], [.15, -5.3, 5.5, -7.2], [.33, -2.7, 5.8, -2.5], [.5, -1, 5.9, 0], [.67, .7, 5.5, 2.5], [.85, 3.3, 5.1, 7.2], [1, 4.5, 4.9, 13]];
const FLIEGER_S = [[0, -6.5, 4.8, -13], [.15, -5.1, 6, -8.4], [.33, -1.6, 6.4, -5.7], [.5, 1, 6.5, -4.8], [.67, 3.7, 6.1, -4.1], [.85, 8.2, 5.4, -3.6], [1, 13, 4.9, -3.5]];
export const RAEUME = {
  // Ruhelage (Punkte um die Kapitelmarke u = 0,5): Kamera und Blick fest im Raum. anflug: vom Verfolger (zurück, hoch, seite | voraus, hoch) bis zur Ruhelage;
  // abloesung: von der Ruhelage zurück zum Verfolger bis zum Ausflug. Beide Übergänge gleiten weich.
  "A.H": { ausflug: "hinten", flieger: FLIEGER_H,
    kamera: [["e", .5, 0, 5.4, -12.2], ["e", .56, .2, 5.4, -12.1]], blick: [["b", .5, 0, 3.6, 4.5], ["b", .56, .5, 3.8, 4]],
    anflug: { kamera: [7, 2.6, 0], blick: [5, 1.3] }, abloesung: { kamera: [13, 3, 0], blick: [5, 2.2] } },
  "B.H": { ausflug: "hinten", flieger: FLIEGER_H,
    kamera: [["e", .5, 0, 7.6, -12.2], ["e", .56, .2, 7.6, -12.1]], blick: [["b", .5, 0, 3, 4.5], ["b", .56, .5, 3.2, 4]],
    anflug: { kamera: [7, 2.6, 0], blick: [5, .9] }, abloesung: { kamera: [13, 3, 0], blick: [5, 2.2] } },
  "C.H": { ausflug: "hinten", flieger: FLIEGER_H,
    kamera: [["e", .5, 0, 2.9, -11.2], ["e", .56, .2, 3, -10.8]], blick: [["b", .5, 0, 3.6, 4.5], ["b", .56, .5, 3.8, 4]],
    anflug: { kamera: [7, 1.8, 0], blick: [5, 1.6] }, abloesung: { kamera: [13, 2.4, 0], blick: [5, 2.2] } },
  "A.S": { ausflug: "seite", buehneR: -1.5, flieger: FLIEGER_S,
    kamera: [["e", .5, -.4, 5.4, -12.2], ["e", .56, -.2, 5.4, -12.1]], blick: [["b", .5, 0, 3.6, 4.5], ["b", .56, .5, 3.7, 4.3]],
    anflug: { kamera: [7, 2.6, 0], blick: [5, 1.3] }, abloesung: { kamera: [13, 3, 0], blick: [5, 2.2] } },
  "B.S": { ausflug: "seite", buehneR: -1.5, flieger: FLIEGER_S,
    kamera: [["e", .5, -.4, 7.6, -12.2], ["e", .56, -.2, 7.6, -12.1]], blick: [["b", .5, 0, 3, 4.5], ["b", .56, .5, 3.1, 4.3]],
    anflug: { kamera: [7, 2.6, 0], blick: [5, .9] }, abloesung: { kamera: [13, 3, 0], blick: [5, 2.2] } },
  // Haus 0: u = −0,4 ist Filmzeit 0. Der Flieger liegt auf dem Motiv, hebt ab und gleitet über der Tafel zum Ausflug. Die Kamera sinkt aus der Totale durch den Eingang in den Raum.
  eroeffnung: { ausflug: "seite", buehneR: -1.5,
    flieger: [[-.4, -1.5, 6.45, 7.2], [0, -1.5, 6.5, 7], [.1, -1.4, 7.2, 5.8], [.2, -.8, 8, 4], [.3, 0, 8.2, 2.5], [.4, 1.5, 8, .5], [.55, 4.5, 7.4, -1.5], [.7, 7, 6.5, -3], [.85, 10, 5.4, -3.4], [1, 13, 4.9, -3.5]],
    kamera: [["a", -.4, -6, 32, -54], ["a", -.2, -6, 21, -40], ["a", 0, -6, 10, -22], ["a", .2, -6.2, 6.2, -15.5], ["a", .32, -6.4, 5.4, -13], ["a", .4, -6.5, 5.3, -12.2], ["a", .46, -6.3, 5.3, -12.1]],
    blick: [["a", -.4, 0, 10, 0], ["a", -.2, -2, 8, -4], ["a", 0, -4, 5, 2], ["a", .25, -2, 4, 4], ["b", .4, 0, 4, 4.5], ["b", .46, .5, 4, 4.3]],
    abloesung: { kamera: [13, 3, 0], blick: [5, 2.2] } }
};

// ---------- Flüge zwischen den Häusern (vom Ausflug des vorigen zum Eingang des nächsten, Weltkoordinaten aus den Häusern gerechnet) ----------
// Flugbahn: Kurve vom Ausflug (Richtung der Flieger-Punkte am Tor) zum Eingang; punkte = Zwischenpunkte zu gleichen Zeitabständen,
// spannung = Länge der Tangenten in Anteilen der Strecke (größer = weiterer Bogen), tempoEnden = Tempo an den Toren im Verhältnis zur Mitte (1 = gleichmäßig),
// hochMitte = Anhebung in der Mitte, steigVerzug = Anteil des Wegs, auf dem der Flieger noch nicht steigt (die Kamera soll erst aus dem Haus sein). Kamera [u, zurück, hoch, seite] und Blick [u, voraus, hoch]: Schlüssel des Verfolgers, dazwischen weich;
// an den Toren gelten die Maße der Räume. kameraAbstand = Abstand der Kamerapunkte (s), seite = seitliches Ausschwenken der Kamera in der Flugmitte.
export const FLUG = {
  standard: { punkte: 5, spannung: 1, tempoEnden: .7, hochMitte: 1.5, steigVerzug: .5, kameraAbstand: .35, seite: 0,
    kamera: [[.12, 10, 2.4, 0], [.5, 9.5, 3.6, 0]], blick: [[.12, 5, 2], [.5, 5, 2.2]] },
  // Überschreibungen je Zielhaus: nach[nr] = { … }. Nach den Seitenausflügen (Haus 0, 4, 5) schwenkt die Kamera langsamer hinter den Flieger.
  nach: {
    1: { kamera: [[.12, 10, 2.4, 0], [.75, 9.5, 3.6, 0]], blick: [[.12, 5, 2], [.75, 5, 2.2]], tempoEnden: .6 },
    5: { kamera: [[.12, 10, 2.4, 0], [.75, 9.5, 3.6, 0]], blick: [[.12, 5, 2], [.75, 5, 2.2]], tempoEnden: .6 },
    6: { kamera: [[.12, 10, 2.4, 0], [.75, 9.5, 3.6, 0]], blick: [[.12, 5, 2], [.75, 5, 2.2]], tempoEnden: .5, spannung: 1.25 },
    9: { tempoEnden: .55, spannung: 1.25 }
  }
};

// Rückflug nach dem Kontakt (Haus 9) bis zur Schlusstotale; Punkte im H-Rahmen von Haus 0 (r nach rechts, z negativ = Anflugseite)
export const RUECK = {
  ende: [-6.5, 4.8, -14],                                   // Flieger am Filmende, vor dem Eingang von Haus 0
  flug: { punkte: 3, spannung: 1, tempoEnden: .8, hochMitte: 1 },
  von: .62,                                                 // ab diesem Anteil des Rückflugs gleitet die Kamera in die Schlusstotale
  folge: { kamera: [13, 3, 0], blick: [5, 2.2] },           // Verfolger bis dahin: zurück, hoch, seite | voraus, hoch
  kameraEnde: [-24, 38, -62], blickEnde: [-3, 6, -8]        // Schlusstotale: Kamera hoch über der Anflugseite, Blick zwischen Flieger und Haus 0
};
