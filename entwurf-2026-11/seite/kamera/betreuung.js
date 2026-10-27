// Kamera-Stützstellen Szene „betreuung“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor).
// Die Kamera fährt eine vorab festgelegte, stetige Bahn: Ort (c) und Blickziel (t) laufen als glatte Kurve durch diese Stützstellen,
// beide RELATIV ZUM PUNKT (rote Spitze des Fadens) in der Blickrichtung der Szene: [rechts, hoch, zurück] bzw. [rechts, hoch, voraus] in Welteinheiten.
// Der Punkt führt immer: bleibt eine Stellung stehen (mehrere gleiche Werte), schwimmt die Kamera mit dem Punkt mit, sie hält nie an.
// l = 1 markiert eine Lesestelle (Text steht ganz im Bild). Eine Zahl ändern = Kamera an dieser Stelle anders stellen, kein Codeumbau.
// d = Breitbild (1440 x 900), n = hochkant (390 x 844).
// ERZEUGT von werkzeug/kamera-bauen.mjs aus werkzeug/beats/betreuung.mjs: die Lesestellen-Stützstellen (l = 1) entstehen aus den Beats, Handänderungen dort gehen beim nächsten Lauf verloren.
export default {
  d: [
    { u: -0.1282, c: [0.99, 0.83, 4.48], t: [-1.85, 0.23, 8.82] },
    { u: -0.066, c: [0.74, 0.83, 4.52], t: [-1.31, 0.23, 8.85] },
    { u: -0.0214, c: [0.52, 0.84, 4.46], t: [-1.1, 0.2, 8.43] },
    { u: 0.0524, c: [0.49, 0.9, 3.92], t: [-0.87, 0.09, 6.72] },
    { u: 0.1611, c: [1.24, 2.26, 4.62], t: [1.24, 0.93, 1.67], l: 1, h: 1, o: 1 },
    { u: 0.1825, c: [0.82, 2.26, 4.87], t: [0.82, 0.93, 1.42], l: 1, h: 1, o: 1 },
    { u: 0.204, c: [0.49, 2.26, 5.01], t: [0.49, 0.93, 1.28], l: 1, h: 1, o: 1 },
    { u: 0.2254, c: [0.27, 2.26, 5.09], t: [0.27, 0.93, 1.2], l: 1, h: 1, o: 1 },
    { u: 0.2468, c: [0.13, 2.26, 5.08], t: [0.13, 0.93, 1.21], l: 1, h: 1, o: 1 },
    { u: 0.2683, c: [0.06, 2.26, 5.07], t: [0.06, 0.93, 1.22], l: 1, h: 1, o: 1 },
    { u: 0.2897, c: [0.03, 2.26, 5.06], t: [0.03, 0.93, 1.23], l: 1, h: 1, o: 1 },
    { u: 0.3111, c: [0.03, 2.26, 5.06], t: [0.03, 0.93, 1.23], l: 1, h: 1 },
    { u: 0.4444, c: [0.03, 2.26, 5.06], t: [0.03, 0.93, 1.23], l: 1, h: 1 },
    { u: 0.6364, c: [-0.01, 2.08, 4.64], t: [-0.01, 0.88, 0.99], l: 1 },
    { u: 0.8667, c: [-0.01, 2.08, 4.64], t: [-0.01, 0.88, 0.99], l: 1 },
    { u: 1, c: [1.23, 4.57, 2.99], t: [0.59, -1.46, 3.48] }
  ],
  n: [
    { u: -0.154, c: [1.25, 0.98, 5.45], t: [-2.39, 0.23, 10.75] },
    { u: -0.0739, c: [0.9, 0.98, 5.43], t: [-1.62, 0.22, 10.69] },
    { u: -0.0082, c: [0.51, 0.96, 4.79], t: [-1.07, 0.14, 9.37] },
    { u: 0.0616, c: [0.72, 0.93, 2.84], t: [-0.51, -0.05, 7.06] },
    { u: 0.1611, c: [1.4, 2.05, 4.11], t: [1.4, 0.83, 1.62], l: 1, h: 1, o: 1 },
    { u: 0.1825, c: [0.94, 2.05, 4.36], t: [0.94, 0.83, 1.37], l: 1, h: 1, o: 1 },
    { u: 0.204, c: [0.58, 2.05, 4.5], t: [0.58, 0.83, 1.23], l: 1, h: 1, o: 1 },
    { u: 0.2254, c: [0.32, 2.05, 4.57], t: [0.32, 0.83, 1.16], l: 1, h: 1, o: 1 },
    { u: 0.2468, c: [0.16, 2.05, 4.58], t: [0.16, 0.83, 1.15], l: 1, h: 1, o: 1 },
    { u: 0.2683, c: [0.07, 2.05, 4.54], t: [0.07, 0.83, 1.19], l: 1, h: 1, o: 1 },
    { u: 0.2897, c: [0.03, 2.05, 4.52], t: [0.03, 0.83, 1.21], l: 1, h: 1, o: 1 },
    { u: 0.3111, c: [0.02, 2.05, 4.52], t: [0.02, 0.83, 1.21], l: 1, h: 1 },
    { u: 0.4444, c: [0.02, 2.05, 4.52], t: [0.02, 0.83, 1.21], l: 1, h: 1 },
    { u: 0.6364, c: [0, 2.23, 5.76], t: [0, 0.8, 0.97], l: 1 },
    { u: 0.8667, c: [0, 2.23, 5.76], t: [0, 0.8, 0.97], l: 1 },
    { u: 0.9446, c: [0.75, 2.94, 4.13], t: [-0.13, -0.11, 5.51] },
    { u: 0.9733, c: [0.76, 2.76, 4.24], t: [-0.31, -0.13, 6.42] },
    { u: 1, c: [0.73, 2.8, 4.2], t: [-0.41, -0.29, 6.67] }
  ]
};
