// Probe „Zeichnung“: Stellschrauben, Häuser, Weg des Punktes und Stationen.
// Welt: x nach rechts, y nach oben, z in die Tiefe (vom Betrachter weg). Einheiten wie in der großen Seite.

// Schrägansicht: Flächen, die zum Betrachter zeigen, bleiben unverzerrt (Text darauf ist normal lesbar).
// Eine Einheit Tiefe wandert kx nach rechts und ky nach oben.
export const SCHRAEG = { kx: .5, ky: .62 };

export const E = 200;            // CSS-Pixel je Welteinheit auf der Textebene

export const FARBE = {
  licht: "#f8fafd",              // Dach
  lichtSeite: "#eef3fa",         // Seite zum Licht (vorn)
  schatten: "#a9c6ea",           // Schattenseite (rechts)
  boden: "#dfe9f5",
  dunst: "#eff4fa",              // dahin hellt die Ferne auf
  papier: "#fbfcfe",
  innen: "#f3f6fb",              // Boden der Räume
  innenSchatten: "#cfdff2",      // Innenseite der linken Wand
  schnitt: "#3d5f94",            // Schnittfläche der aufgeschnittenen Wände
  tinte: "#303033",
  rot: "#d40235"
};

export const STADT = {
  seed: 20261113,
  raster: 13,                    // Kantenlänge eines Grundstücks
  x: [-90, 330], z: [-60, 200],  // Ausdehnung
  hoehe: [2, 9.5],               // Höhe der Quader
  leer: .12,                     // Anteil freier Grundstücke
  aufsatz: .16,                  // Anteil der Quader mit zweitem Quader obendrauf
  dunst: [25, 150],              // Tiefe hinter dem Blickpunkt, ab der es aufhellt, und wo nichts mehr bleibt
  schatten: [.42, .3],           // Schlagschatten je Einheit Höhe nach rechts und nach hinten
  frei: [                        // hier steht nichts (x0, x1, z0, z1)
    [-9, 24, -18, 14],
    [130, 236, 42, 76]
  ]
};

// Häuser im Anschnitt: x, z = vordere linke Ecke, b Breite, t Tiefe, h Wandhöhe
export const BUERO = { x: 0, z: 0, b: 9, t: 6, h: 4.4 };
export const HAUS1 = { x: 140, z: 60, b: 42.5, t: 8, h: 6.4 };
export const HAUS2 = { x: 200, z: 60, b: 26, t: 8, h: 6.4 };
export const WAND = { dicke: .3, stumpf: .35, dachHub: 7 };   // Wanddicke, Resthöhe der aufgeschnittenen Wand, Hub des Dachs

// Geräte: Anzeige dw × dh, Rahmen bx seitlich, bt oben, bb unten (aus neuewebsite-schirme.js)
export const GERAET = {
  monitor: { dw: 3.0, dh: 1.875, bx: .1, bt: .1, bb: .17, neck: .42, nw: .46 },
  laptop:  { dw: 2.4, dh: 1.5, bx: .1, bt: .1, bb: .1, base: .06, bd: .75 },
  handy:   { dw: .86, dh: 1.86, bx: .07, bt: .14, bb: .12, fuss: .25 }
};

// Einrichtung von Haus 1: Plakat an der Rückwand, davor der Tisch mit drei Gruppen (Gerät, daneben das Blatt)
export const RAUM1 = {
  plakat: { x: 142, y: .7, b: 12, h: 5.3 },
  strichY: 2.7,                                  // Höhe der roten Linie unter „Website“
  tisch: { x: [156.4, 181.6], z: [62.6, 64.2], h: .9 },
  geraetZ: 63.4,
  gruppen: [                                     // x des Geräts, x des Blatts
    { geraet: 157.0, blatt: 160.8 },
    { geraet: 166.4, blatt: 169.6 },
    { geraet: 175.2, blatt: 176.8 }
  ],
  blatt: { b: 4.2, h: 3.7 }
};

// Büro: Tisch, Bildschirm mit der Mail, Antwortkarte auf dem Bildschirm
export const RAUM0 = {
  tisch: { x: [2.2, 6.8], z: [2.5, 3.9], h: .78 },
  schirm: { x: 2.9, z: 3.3 },                    // linke Außenkante, Tiefe
  karte: { x: 4.05, y: 1.55, b: 1.8, h: .5 }     // Antwortkarte, aus ihr faltet sich der Flieger
};

export const FLIEGER = { groesse: .9, pixelMin: 46, fernMax: 4.2 };   // wächst in der Ferne, damit er sichtbar bleibt
export const LINIE = { pixel: 2.4, punkt: 5.5 };                      // Mindestbreite der Linie und Radius des Punktes in Pixeln

// Weg des Punktes. „bogen“ = zwei Stützpunkte einer Kurve vom vorigen Punkt hierher; „flug“ = hier trägt der Flieger.
export const WEG = [
  { name: "antwort", p: [5.68, 1.8, 3.28] },
  { name: "abflug", p: [6.3, 2.7, 1.5], flug: true },
  { name: "landung", p: [144.6, .04, 61.9], flug: true, bogen: [[17, 24, -11], [122, 14, 53]] },
  { name: "wandfuss", p: [142.5, .04, 67.9] },
  { name: "strich0", p: [142.36, 2.7, 67.93] },
  { name: "strich1", p: [153.64, 2.7, 67.93] },
  { name: "wandab", p: [154.7, .04, 67.9] },
  { name: "gasse", p: [156.0, .04, 61.7] },
  { name: "onkologie", p: [160.6, .04, 61.7] },
  { name: "soundhealing", p: [169.4, .04, 61.7] },
  { name: "baeckerei", p: [176.6, .04, 61.7] },
  { name: "ausgang", p: [182.6, .04, 61.7] },
  { name: "strasse", p: [193, .04, 57.6] },
  { name: "tuer2", p: [207, .04, 59.5] }
];
const marke = name => WEG.findIndex(w => w.name === name);

// Stationen: bei = Scrollweg in vh, blick = Punkt der Welt in der Bildmitte, breite = Einheiten quer über das Bild,
// punkt = Stelle auf dem Weg (Nummer der Wegmarke, Bruchteile dazwischen), falt = Antwort zum Flieger gefaltet (0 bis 1),
// dach = Haus 1 geöffnet (0 zu, 1 offen). Zwischen zwei Stationen wird weich überblendet; gleiche Werte = Halt.
export const STATIONEN = [
  { name: "Büro, Antwort auf dem Bildschirm", bei: 0, blick: [4.5, 2.2, 3.3], breite: 7.6, punkt: 0, falt: 0, dach: 0 },
  { name: "Antwort faltet sich", bei: 80, blick: [5.4, 2.5, 2.8], breite: 9.5, punkt: marke("abflug"), falt: 1, dach: 0 },
  { name: "Abheben aus dem Büro", bei: 170, blick: [10, 7, 0], breite: 36, punkt: marke("abflug") + .12, falt: 1, dach: 0 },
  { name: "Überblick über die Stadt", bei: 320, blick: [92, 6, 32], breite: 225, punkt: marke("abflug") + .56, falt: 1, dach: 0 },
  { name: "Anflug auf Haus 1", bei: 450, blick: [160, 3, 60], breite: 64, punkt: marke("abflug") + .9, falt: 1, dach: 0 },
  { name: "Haus 1, Name an der Wand", bei: 490, blick: [160, 3, 60], breite: 64, punkt: marke("abflug") + .92, falt: 1, dach: 0 },
  { name: "Dach hebt sich, Landung", bei: 600, blick: [159.5, 2.2, 64], breite: 54, punkt: marke("landung"), falt: 1, dach: 1 },
  { name: "Plakat an der Wand", bei: 710, blick: [148, 3.4, 68], breite: 19.5, punkt: marke("strich1"), falt: 1, dach: 1 },
  { name: "Onkologie Laatzen", bei: 820, blick: [161.0, 2.15, 63.4], breite: 12.4, punkt: marke("onkologie"), falt: 1, dach: 1 },
  { name: "Soundhealing Hamburg", bei: 920, blick: [170.1, 2.15, 63.4], breite: 12.4, punkt: marke("soundhealing"), falt: 1, dach: 1 },
  { name: "Bäckerei Behrens", bei: 1020, blick: [178.0, 2.15, 63.4], breite: 12.4, punkt: marke("baeckerei"), falt: 1, dach: 1 },
  { name: "Die Linie läuft weiter zum nächsten Haus", bei: 1150, blick: [197, 3, 60], breite: 74, punkt: marke("tuer2"), falt: 1, dach: 1 }
];
