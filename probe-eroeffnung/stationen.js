// Nur Daten. Schiene = Kurve (rote Linie), Stationen = Halte darauf.
// u ist der Ort auf der Schiene als Anteil der Weglänge (0 = Anfang, 1 = Ende). Der Scrollstand ist nicht u, sondern wird über `tempo` darauf abgebildet.
// Das Modell einer Station steht an der Schiene bei u, ihre Kamera fährt dorthin, ihre Texte blenden um u ein und aus.
//
// Felder je Station (Vorgabe in Klammern; alles außer id, u, anlauf, text optional):
//   id       Name; im HTML `<section data-station="id">`
//   u        Ort des Halts
//   anlauf   so viel u vor dem Halt beginnt das Modell zu falten (Faltgrad p 0 bei u - anlauf, 1 bei u). Zugleich die Einheit für Texte,
//            Blick und Tempo: „e“ weiter unten ist immer der Abstand zum Halt in Anläufen (-1 = Beginn des Aufbaus, 0 = Halt, 1 = ein Anlauf danach)
//   modell   Eintrag in MODELLE (modelle.js) oder null
//   text     Seite des Textes je Format; das Modell steht auf der Gegenseite (Bild und Modell wandern aus der Mitte)
//   abstand  Abstand der Modellmitte von der Schiene, zur Gegenseite des Textes (3,4)
//   mitte    Wohin die Kamera zielt, solange die Station nah ist: 0 = auf die Schiene, 1 = auf die Modellmitte, 0,5 = dazwischen (0,5)
//   tempo    Anteil der Normalgeschwindigkeit, mit dem u vor dem Halt (von u - anlauf bis u) läuft; 1 = wie überall, 0,1 = zehnmal mehr Scrollweg (1)
//   texte    [{ id, ein: [e0, e1], aus: [e2, e3] }]: id = `data-text="id"` im Abschnitt der Station. Der Text blendet von e0 bis e1 ein und
//            von e2 bis e3 aus (Vorgabe ein [-.8, -.3], aus [.25, .75]). Werte unter -1 und über 0 sind erlaubt (schon da beim Laden / nach dem Halt)
//   blick    Kamera je Format, Stützwerte [e, Höhe, Abstand hinter dem Punkt], weich dazwischen; ohne Angabe gelten fahrt.js HOEHE und RUECK.
//            Höhe und Abstand sind aus Blickwinkel (Elevation) und Entfernung zum Ziel gerechnet: Höhe = .6 + D·sin(el), Abstand = D·cos(el)

// Punkte [x, y, z] der Kurve (Länge rund 133); erst geradeaus nach hinten (-z), dann nach rechts (+x).
// Gerade Stücke: z 0 … -52 (Eröffnung bei u .05 = z -7), x 34 … 72 (Palette bei u .89 = x 57)
export const SCHIENE = [
  [0, 0, 0], [0, 0, -24], [0, 0, -52],
  [10, 0, -66], [28, 0, -74],
  [46, 0, -74], [64, 0, -74], [72, 0, -74]
];

export const STATIONEN = [
  {
    id: 'eroeffnung', u: 0.05, anlauf: 0.05, modell: 'eroeffnung',
    text: { breit: 'links', hoch: 'unten' },
    // Das Modell ist rund 16 breit: Die Schiene muss links davon bleiben, und der Punkt soll im Aufbau nicht ins Bild.
    // Die Kamera zielt auf die Modellmitte und löst sich erst nach dem Halt (fahrt.js, Nähe).
    abstand: 26, mitte: 1,
    // Aufbau und Texte brauchen viel Scrollweg bei kleiner Strecke: u läuft im Aufbau mit 9 % der Normalgeschwindigkeit
    tempo: 0.09,
    // Reihenfolge wie beim Aufbau: Dachzeile steht beim Laden; Satz 1 kommt in drei Teilen (Tisch, Bildschirm, Kabel/Rechner), Satz 2 am Ende
    texte: [
      { id: 'dach', ein: [-1.6, -1.1], aus: [.2, .9] },
      { id: 's1a',  ein: [-.70, -.58], aus: [.2, .9] },
      { id: 's1b',  ein: [-.54, -.44], aus: [.2, .9] },
      { id: 's1c',  ein: [-.40, -.30], aus: [.2, .9] },
      { id: 's2a',  ein: [-.26, -.16], aus: [.2, .9] },
      { id: 's2b',  ein: [-.14, -.04], aus: [.2, .9] }
    ],
    // Steil von oben auf die Bastellinien (Elevation 40°), sinkt beim Hochklappen auf 26°. Querformat Ziel-Entfernung 30, Hochformat 31.
    blick: {
      quer: [[-1, 19.9, 23.0], [-.6, 18.7, 24.0], [-.3, 16.1, 25.7], [0, 13.8, 27.0]],
      hoch: [[-1, 22.9, 21.5], [-.6, 21.7, 22.7], [-.3, 19.3, 24.8], [0, 16.6, 26.6]]
    }
  },
  {
    id: 'palette', u: 0.89, anlauf: 0.14, modell: 'palette', tempo: 0.6,
    text: { breit: 'rechts', hoch: 'oben' },
    texte: [{ id: 'shop' }]
  }
];
