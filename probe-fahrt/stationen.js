// Nur Daten. Schiene = Kurve (rote Linie), Stationen = Halte darauf.
// u ist der Ort auf der Schiene als Anteil der Weglänge (0 = Anfang, 1 = Ende) und zugleich der Scrollstand.
// Das Modell einer Station steht an der Schiene bei u, ihre Kamera fährt dorthin, ihr Text blendet um u ein und aus.
// anlauf: so viel u vor dem Halt beginnt das Modell zu falten (Faltgrad 0 bei u - anlauf, 1 bei u).
// text: Seite des Textes je Format; das Modell steht auf der Gegenseite.
// Die Schiene verläuft bei den Stationen auf rund 12 Einheiten davor gerade (Kamera fährt hinterher).

// Punkte [x, y, z] der Kurve (Länge rund 145); erst geradeaus nach hinten (-z), dann nach rechts (+x).
// Gerade Stücke: z 0 … -48 (Laptop bei u .30 = z -43), x 34 … 84 (Palette bei u .82 = x 57)
export const SCHIENE = [
  [0, 0, 0], [0, 0, -24], [0, 0, -52],
  [10, 0, -66], [28, 0, -74],
  [46, 0, -74], [64, 0, -74], [84, 0, -74]
];

export const STATIONEN = [
  { id: 'einstieg', u: 0.00, anlauf: 0.14, modell: null,      text: { breit: 'links',  hoch: 'oben' } },
  { id: 'laptop',   u: 0.30, anlauf: 0.14, modell: 'laptop',  text: { breit: 'links',  hoch: 'oben' } },
  { id: 'palette',  u: 0.82, anlauf: 0.14, modell: 'palette', text: { breit: 'rechts', hoch: 'oben' } }
];
