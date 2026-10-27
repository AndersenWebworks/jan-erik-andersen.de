// Kamera-Stützstellen Szene „arbeitsweise“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor).
// Die Kamera fährt eine vorab festgelegte, stetige Bahn: Ort (c) und Blickziel (t) laufen als glatte Kurve durch diese Stützstellen,
// beide RELATIV ZUM PUNKT (rote Spitze des Fadens) in der Blickrichtung der Szene: [rechts, hoch, zurück] bzw. [rechts, hoch, voraus] in Welteinheiten.
// Der Punkt führt immer: bleibt eine Stellung stehen (mehrere gleiche Werte), schwimmt die Kamera mit dem Punkt mit, sie hält nie an.
// l = 1 markiert eine Lesestelle (Text steht ganz im Bild). Eine Zahl ändern = Kamera an dieser Stelle anders stellen, kein Codeumbau.
// d = Breitbild (1440 x 900), n = hochkant (390 x 844).
// ERZEUGT von werkzeug/kamera-bauen.mjs aus werkzeug/beats/arbeitsweise.mjs: die Lesestellen-Stützstellen (l = 1) entstehen aus den Beats, Handänderungen dort gehen beim nächsten Lauf verloren.
export default {
  d: [
    { u: -0.3783, c: [0, 0.85, 4.6], t: [0, 0.25, 9] },
    { u: 0.1129, c: [6.45, 8.47, 13.47], t: [6.45, 0.12, 0.98], l: 1 },
    { u: 0.1396, c: [6.45, 8.47, 13.47], t: [6.45, 0.12, 0.98], l: 1 },
    { u: 0.2767, c: [-0.1, 2.86, 9.29], t: [-0.1, 1.44, 0.76], l: 1 },
    { u: 0.313, c: [-0.1, 2.86, 9.29], t: [-0.1, 1.44, 0.76], l: 1 },
    { u: 0.3865, c: [-0.09, 2.86, 9.27], t: [-0.09, 1.44, 0.78], l: 1 },
    { u: 0.4372, c: [-0.09, 2.86, 9.27], t: [-0.09, 1.44, 0.78], l: 1 },
    { u: 0.5112, c: [-0.09, 2.86, 9.28], t: [-0.09, 1.44, 0.77], l: 1 },
    { u: 0.545, c: [-0.09, 2.86, 9.28], t: [-0.09, 1.44, 0.77], l: 1 },
    { u: 0.6338, c: [0.01, 1.79, 6.15], t: [0.01, 0.82, 0.75], l: 1 },
    { u: 0.6773, c: [0.01, 1.79, 6.15], t: [0.01, 0.82, 0.75], l: 1 },
    { u: 0.813, c: [-0.99, 2.56, 5.2], t: [-0.99, 0.53, 0.38], l: 1 },
    { u: 0.8673, c: [-0.99, 2.56, 5.2], t: [-0.99, 0.53, 0.38], l: 1 },
    { u: 1, c: [0, 0.85, 4.6], t: [0, 0.25, 9] }
  ],
  n: [
    { u: -0.3645, c: [0, 1, 5.6], t: [0, 0.25, 11] },
    { u: 0.116, c: [11.22, 9.13, 15.24], t: [11.22, -0.21, 0.95], l: 1, o: 1 },
    { u: 0.1423, c: [11.22, 9.13, 15.24], t: [11.22, -0.21, 0.95], l: 1, o: 1 },
    { u: 0.2766, c: [0, 2.62, 8.27], t: [0, 1.35, 0.76], l: 1 },
    { u: 0.3124, c: [0, 2.62, 8.27], t: [0, 1.35, 0.76], l: 1 },
    { u: 0.3858, c: [0, 2.62, 8.28], t: [0, 1.35, 0.76], l: 1 },
    { u: 0.4358, c: [0, 2.62, 8.28], t: [0, 1.35, 0.76], l: 1 },
    { u: 0.5097, c: [0.01, 2.62, 8.28], t: [0.01, 1.35, 0.76], l: 1 },
    { u: 0.543, c: [0.01, 2.62, 8.28], t: [0.01, 1.35, 0.76], l: 1 },
    { u: 0.6349, c: [-0.09, 2.3, 10.99], t: [-0.09, 0.65, 0.73], l: 1 },
    { u: 0.6779, c: [-0.09, 2.3, 10.99], t: [-0.09, 0.65, 0.73], l: 1 },
    { u: 0.8119, c: [-0.87, 4.96, 12.39], t: [-0.87, 0.33, 0.31], l: 1 },
    { u: 0.8654, c: [-0.87, 4.96, 12.39], t: [-0.87, 0.33, 0.31], l: 1 },
    { u: 1, c: [0, 1, 5.6], t: [0, 0.25, 11] }
  ]
};
