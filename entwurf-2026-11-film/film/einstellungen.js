// einstellungen.js — DER FILM ALS LISTE. Probeausschnitt: Ende der Eröffnung → Haus 1 „Neue Website“ → Weiterflug.
// Diese Datei ist die Wahrheit über den Schnitt: Reihenfolge, Dauer, Kamera, Bewegung und Text jeder Einstellung. film.js spielt sie nur ab,
// welt.js (Stadt, Häuser), buero.js, wand.js und flieger.js bauen, was darin vorkommt. Am Drehbuch wird hier abgeglichen; die interaktive Fassung setzt später auf denselben Einträgen auf
// (jede Einstellung ist ein Halt, die Filmzeit läuft dazwischen).
//
// So lesen und ändern:
//  - Eine Einstellung = ein Eintrag in EINSTELLUNGEN. Zwischen zwei Einträgen liegt ein harter Schnitt, es gibt keine gerechnete Verbindungsfahrt.
//  - dauer in Sekunden. Alle Zeiten in „spiel“ zählen ab dem Anfang der Einstellung.
//  - ort: Raum, in dessen Maßen Kamera und Wege stehen (ORTE). y = 0 ist dort der Fußboden, bei „stadt“ die Straße.
//  - kamera: von → bis (ort = Standpunkt, ziel = Blickpunkt, fov = Bildwinkel in Grad). In einer Einstellung bewegt sich die Kamera nur wenig und langsam; gang = Art der Bewegung.
//  - bewegt: in Worten, was im Bild geschieht (fürs Drehbuch). spiel: dasselbe als Zahlen (Zeitfenster, Wege).
//  - text: was in dieser Einstellung zu lesen ist, und auf welcher Fläche.
//  - gang: "linear" gleichmäßig · "weich" sanft an und ab · "an" beschleunigt · "aus" bremst ab · "rasen" schießt los und läuft lange aus.
//
// spiel, die Schlüssel:
//  tablett  { tippen: [von, bis] (Antwort erscheint Zeichen für Zeichen), zeiger: [[zeit, x, y], …] (Entwurfs-px des Posteingangs, 600 × 436), klick: zeit, fertig: true (Antwort steht, kein Zeiger) }
//  blatt    { heben: [von, bis], falten: [von, bis], schwebt: [x, y, z], gross, raffer (Zeitraffer: Stellungen je Sekunde) }
//  flieger  { weg: Name aus WEGE oder Punkte, zeit: [von, bis] (darf vor 0 beginnen und nach dem Schnitt enden), abschnitt: [von, bis] des Wegs (0 … 1), gang, gross, spur (Sekunden Flugweg als rote Spur), ab: zeit (vorher unsichtbar) }
//           { steht: LANDEPLATZ } der Flieger liegt am Boden
//  linie    { Strich: [von, bis, Anteil am Anfang, Anteil am Ende, gang] } der Punkt zieht den Strich (Striche und ihr Verlauf: wand.js, STRICHE). Was einmal gezogen ist, bleibt in den folgenden Einstellungen stehen.
//  schirm   { Gerät: [von, bis] } die Website baut sich auf dem Bildschirm auf. Bleibt danach an.
//  zeiger   { geraet, weg: [[zeit, u, v], …] } roter Zeiger im Bildschirm (u, v von 0 bis 1, v von unten)
//  titel    [von, bis] der Kapiteltitel druckt sich auf die Rückwand. Bleibt danach stehen.
//  blende   [von, bis] Abblende ins Helle
// Der rote Punkt braucht keinen eigenen Eintrag: Er sitzt an der Nase des Fliegers, läuft an der Spitze des Strichs, der gerade gezogen wird, und ist im Gerät, solange kein Strich läuft.

export const BILD = { breite: 1920, hoehe: 1080, fps: 30 };

// Räume. pos: Fußboden des Raums in der Stadt (x, Höhe über der Straße, z). dreh: Drehung um die Hochachse in Grad (90: die Raumachse +x zeigt in der Stadt nach −z).
export const ORTE = {
  stadt: { pos: [0, 0, 0], dreh: 0 },
  buero: { pos: [-40, 18, 190], dreh: 90 },     // Eröffnung: Schreibtisch mit Tablett; Öffnung in der rechten Wand
  haus1: { pos: [0, 14, 0], dreh: 0 },          // Neue Website: Gerätewand an der Rückwand; Öffnung vorn (Einflug) und links (Abflug)
  haus2: { pos: [-190, 10, 30], dreh: 90 }      // nächstes Haus (nur von außen)
};

// Wege des Fliegers, die mehrere Einstellungen teilen (Punkte im Maß des genannten Orts, der Weg läuft weich durch alle Punkte)
export const WEGE = {
  anflug: { ort: "stadt", punkte: [[-41, 24, 178], [-39, 37, 140], [-27, 39, 95], [-13, 33, 52], [-3, 23, 24], [.6, 18.4, 9], [1.4, 17.2, 2]] },
  weiter: { ort: "stadt", punkte: [[-14, 19, 2.5], [-40, 31, 7], [-90, 35, 16], [-140, 27, 26], [-176, 15.5, 30], [-184, 13.8, 30]] }
};
// Wo der Flieger in Haus 1 liegen bleibt (Ort der Mitte, Blickrichtung der Nase)
export const LANDEPLATZ = { ort: [1.2, .25, .6], richtung: [-.15, 0, -1] };

export const EINSTELLUNGEN = [
  {
    name: "1 · Die Antwort", groesse: "groß", dauer: 3.2, ort: "buero",
    kamera: { von: { ort: [-2.05, 5.35, 3.35], ziel: [-2.45, 2.62, .28], fov: 30 }, bis: { ort: [-2.15, 5.15, 3.15], ziel: [-2.45, 2.62, .28], fov: 30 }, gang: "weich" },
    bewegt: "Tablett auf dem Schreibtisch, die Mail der Agentur ist offen. Die Antwort schreibt sich in den Antwortkasten, der rote Zeiger fährt zum Senden-Knopf und drückt ihn.",
    text: ["Tablett, Posteingang: Betreff „Shopprojekt: wir brauchen Verstärkung“, Text der Agentur", "Antwortkasten: „Gern. Ich steige bei Ihnen ein.“"],
    spiel: { tablett: { tippen: [.35, 1.5], zeiger: [[0, 372, 398], [1.55, 372, 398], [2.3, 551, 391]], klick: 2.5 } }
  },
  {
    name: "2 · Falten und abheben", groesse: "halbnah", dauer: 3.6, ort: "buero",
    kamera: { von: { ort: [-7, 4.4, 4.5], ziel: [-.6, 3.55, -.3], fov: 38 }, bis: { ort: [-6.9, 4.4, 4.4], ziel: [1.1, 3.9, -.6], fov: 38 }, gang: "weich" },
    bewegt: "Die Antwort hebt als Blatt vom Tablett ab, der rote Punkt sitzt darauf. Das Blatt faltet sich im Zeitraffer zum Papierflieger (Ecken, Kanten, Mittelfalz) und schießt durch die Öffnung in die Stadt; der Punkt zieht eine feine rote Spur.",
    text: ["Blatt: „Gern. Ich steige bei Ihnen ein.“ (verschwindet beim Falten nach innen)"],
    spiel: {
      tablett: { fertig: true },
      blatt: { heben: [0, .55], falten: [.55, 2.55], schwebt: [-2.2, 4.0, .4], gross: .8, raffer: 15 },
      flieger: { weg: [[-2.2, 4.0, .4], [.5, 4.1, .25], [4, 4.6, -.5], [8.5, 5.0, -1], [17, 6.2, -1.6]], zeit: [2.55, 3.65], gang: "an", gross: .8, spur: .45, ab: 2.55 }
    }
  },
  {
    name: "3 · Über der Papierstadt", groesse: "Totale", dauer: 2.8, ort: "stadt",
    kamera: { von: { ort: [150, 85, 96], ziel: [-20, 22, 70], fov: 34 }, bis: { ort: [146, 84, 90], ziel: [-20, 22, 64], fov: 34 }, gang: "linear" },
    bewegt: "Der Flieger zieht klein über die Dächer, die rote Spur hinter sich. Rechts im Bild steht das Haus „Neue Website“.",
    text: [],
    spiel: { flieger: { weg: "anflug", zeit: [-1.4, 3.6], abschnitt: [0, .84], gang: "linear", gross: 4, spur: .42 } }
  },
  {
    name: "4 · Anflug", groesse: "Halbtotale", dauer: 1.3, ort: "stadt",
    kamera: { von: { ort: [16, 22, 52], ziel: [0, 18.6, 8], fov: 34 }, bis: { ort: [15, 21.7, 49], ziel: [0, 18.6, 8], fov: 34 }, gang: "linear" },
    bewegt: "Der Flieger schießt auf die Öffnung in der Fassade zu und verschwindet im Haus.",
    text: [],
    spiel: { flieger: { weg: "anflug", zeit: [-.3, 1.25], abschnitt: [.78, 1], gang: "linear", gross: 1.6, spur: .3 } }
  },
  {
    name: "5 · Landen und loslaufen", groesse: "halbnah", dauer: 3.0, ort: "haus1",
    kamera: { von: { ort: [4.6, 1.25, -2.6], ziel: [1.5, .85, 1.8], fov: 36 }, bis: { ort: [4.3, 1.25, -2.9], ziel: [1.2, .5, .7], fov: 36 }, gang: "weich" },
    bewegt: "Der Flieger kommt herein, setzt auf, rutscht aus und bleibt liegen. Der rote Punkt löst sich von der Nase, fällt auf den Boden und läuft als Linie los.",
    text: [],
    spiel: {
      flieger: { weg: [[2.6, 3.3, 9.6], [2.2, 1.7, 6.3], [1.7, .45, 3.5], [1.35, .25, 1.7], [1.2, .25, .6]], zeit: [0, 1.5], gang: "aus", gross: 1, spur: .35 },
      linie: { anlauf: [1.75, 3.0, 0, .2, "an"] }
    }
  },
  {
    name: "6 · Die Linie rast zur Gerätewand", groesse: "Halbtotale", dauer: 2.2, ort: "haus1",
    kamera: { von: { ort: [5.9, 5.6, 7.7], ziel: [-2.0, .9, -3.0], fov: 40 }, bis: { ort: [5.4, 5.4, 7.2], ziel: [-2.3, 1.0, -3.3], fov: 40 }, gang: "weich" },
    bewegt: "Die Linie rast über den Boden, steigt die Front der Ablage hinauf und wird am Monitor langsam.",
    text: [],
    spiel: { flieger: { steht: LANDEPLATZ }, linie: { anlauf: [0, 2.2, .2, .955, "rasen"] } }
  },
  {
    name: "7 · Einstecken", groesse: "groß", dauer: 2.6, ort: "haus1",
    kamera: { von: { ort: [-3.0, 3.1, -1.6], ziel: [-4.6, 3.2, -6.2], fov: 36 }, bis: { ort: [-3.15, 3.15, -1.85], ziel: [-4.6, 3.22, -6.2], fov: 36 }, gang: "weich" },
    bewegt: "Der Punkt steigt den Fuß des Monitors hinauf und steckt unten am Rahmen ein. Die Website baut sich auf, der Punkt ist jetzt der Zeiger im Bildschirm.",
    text: ["Monitor: Startseite onkolaatzen.de (Bildschirmfoto)"],
    spiel: { flieger: { steht: LANDEPLATZ }, linie: { anlauf: [0, .7, .955, 1, "aus"] }, schirm: { monitor: [.72, 1.3] }, zeiger: { geraet: "monitor", weg: [[.8, .5, .0], [1.15, .5, .1], [2.1, .66, .5], [2.6, .67, .52]] } }
  },
  {
    name: "8 · Kapiteltitel", groesse: "Halbtotale", dauer: 3.2, ort: "haus1",
    kamera: { von: { ort: [0, 4.7, 6.5], ziel: [0, 4.6, -7], fov: 33 }, bis: { ort: [0, 4.7, 6.0], ziel: [0, 4.6, -7], fov: 33 }, gang: "linear" },
    bewegt: "Ruhiges Bild der ganzen Gerätewand. Der Kapiteltitel druckt sich auf die Rückwand und bleibt stehen.",
    text: ["Rückwand: „Neue Website“", "Rückwand, zweite Zeile: „Von der ersten Idee bis zum Livegang“"],
    spiel: { flieger: { steht: LANDEPLATZ }, titel: [.25, 1.45], zeiger: { geraet: "monitor", weg: [[0, .67, .52], [3.2, .7, .56]] } }
  },
  {
    name: "9 · Laptop", groesse: "groß", dauer: 1.4, ort: "haus1",
    kamera: { von: { ort: [1.9, 3.3, -2.3], ziel: [-.1, 2.9, -6.4], fov: 34 }, bis: { ort: [1.75, 3.3, -2.4], ziel: [-.1, 2.9, -6.4], fov: 34 }, gang: "linear" },
    bewegt: "Die Linie kommt vom Monitor über die Ablage und steckt am Laptop ein, die zweite Website baut sich auf.",
    text: ["Laptop: Startseite soundhealing-hamburg.de (Bildschirmfoto)"],
    spiel: { flieger: { steht: LANDEPLATZ }, linie: { zumLaptop: [0, .7, 0, 1, "weich"] }, schirm: { laptop: [.7, 1.15] }, zeiger: { geraet: "laptop", weg: [[.75, .02, .12], [1.4, .3, .45]] } }
  },
  {
    name: "10 · Handy", groesse: "groß", dauer: 1.4, ort: "haus1",
    kamera: { von: { ort: [6.6, 3.4, -1.8], ziel: [4.5, 3.15, -6.2], fov: 34 }, bis: { ort: [6.45, 3.4, -1.9], ziel: [4.5, 3.15, -6.2], fov: 34 }, gang: "linear" },
    bewegt: "Die Linie läuft weiter zum Handy und steckt ein, die dritte Website baut sich auf.",
    text: ["Handy: Startseite baeckerei-behrens-plau.de (Bildschirmfoto, mobile Ansicht)"],
    spiel: { flieger: { steht: LANDEPLATZ }, linie: { zumHandy: [0, .68, 0, 1, "weich"] }, schirm: { handy: [.68, 1.1] }, zeiger: { geraet: "handy", weg: [[.72, .5, .0], [1.4, .55, .3]] } }
  },
  {
    name: "11 · Abheben", groesse: "halbnah", dauer: 1.9, ort: "haus1",
    kamera: { von: { ort: [-4.6, 1.3, 4.3], ziel: [.9, .7, .2], fov: 38 }, bis: { ort: [-4.6, 1.4, 4.3], ziel: [.3, 1.2, -.5], fov: 38 }, gang: "weich" },
    bewegt: "Die Linie rast vom Handy zurück zum Flieger, der Punkt springt auf die Nase, der Flieger hebt ab und dreht zur Öffnung in der Seitenwand.",
    text: [],
    spiel: {
      linie: { zurueck: [0, .8, 0, 1, "rasen"] },
      flieger: { weg: [[1.2, .25, .6], [.95, .55, -1.0], [-1.4, 1.7, -2.0], [-5, 3.2, -.6], [-9, 4.3, 1.6], [-14, 5, 2.6]], zeit: [.9, 2.5], gang: "an", gross: 1, spur: .35 }
    }
  },
  {
    name: "12 · Weiter zum nächsten Haus", groesse: "Totale", dauer: 3.0, ort: "stadt",
    kamera: { von: { ort: [-24, 60, -92], ziel: [-84, 20, 18], fov: 30 }, bis: { ort: [-30, 59, -90], ziel: [-94, 20, 20], fov: 30 }, gang: "linear" },
    bewegt: "Der Flieger zieht über die Stadt zum nächsten Haus. Abblende.",
    text: [],
    spiel: { flieger: { weg: "weiter", zeit: [-1.0, 4.0], abschnitt: [0, 1], gang: "linear", gross: 4, spur: .42 }, blende: [2.1, 3.0] }
  }
];
