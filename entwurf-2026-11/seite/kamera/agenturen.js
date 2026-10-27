// Kamera-Stützstellen Szene „agenturen“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor).
// Die Kamera fährt eine vorab festgelegte, stetige Bahn: Ort (c) und Blickziel (t) laufen als glatte Kurve durch diese Stützstellen,
// beide RELATIV ZUM PUNKT (rote Spitze des Fadens) in der Blickrichtung der Szene: [rechts, hoch, zurück] bzw. [rechts, hoch, voraus] in Welteinheiten.
// Der Punkt führt immer: bleibt eine Stellung stehen (mehrere gleiche Werte), schwimmt die Kamera mit dem Punkt mit, sie hält nie an.
// l = 1 markiert eine Lesestelle (Text steht ganz im Bild). Eine Zahl ändern = Kamera an dieser Stelle anders stellen, kein Codeumbau.
// d = Breitbild (1440 x 900), n = hochkant (390 x 844).
// ERZEUGT von werkzeug/kamera-bauen.mjs aus werkzeug/beats/agenturen.mjs: die Lesestellen-Stützstellen (l = 1) entstehen aus den Beats, Handänderungen dort gehen beim nächsten Lauf verloren.
export default {
  d: [
    { u: -0.2747, c: [0, 0.85, 4.6], t: [0, 0.25, 9] },
    { u: 0.1283, c: [3.42, 2.31, 8.12], t: [3.42, 0.29, 1.41], l: 1 },
    { u: 0.1496, c: [3.42, 2.31, 8.12], t: [3.42, 0.29, 1.41], l: 1 },
    { u: 0.3285, c: [-0.05, 5.05, 4.81], t: [-0.05, 3.21, 3.83], l: 1, o: 1 },
    { u: 0.3676, c: [-0.05, 5.05, 4.81], t: [-0.05, 3.21, 3.83], l: 1, o: 1 },
    { u: 0.4829, c: [-0.09, 5.05, 4.81], t: [-0.09, 3.21, 3.83], l: 1, o: 1 },
    { u: 0.5869, c: [-0.09, 5.05, 4.81], t: [-0.09, 3.21, 3.83], l: 1, o: 1 },
    { u: 0.6949, c: [0.06, 5.05, 4.81], t: [0.06, 3.21, 3.83], l: 1, o: 1 },
    { u: 0.7414, c: [0.06, 5.05, 4.81], t: [0.06, 3.21, 3.83], l: 1, o: 1 },
    { u: 1, c: [0, 0.85, 4.6], t: [0, 0.25, 9] }
  ],
  n: [
    { u: -0.2344, c: [0, 1, 5.6], t: [0, 0.25, 11] },
    { u: 0.1336, c: [3.38, 4.52, 20.13], t: [3.38, -0.03, 1.31], l: 1 },
    { u: 0.1519, c: [3.38, 4.52, 20.13], t: [3.38, -0.03, 1.31], l: 1 },
    { u: 0.3344, c: [0.01, 4.95, 4.99], t: [0.01, 3.08, 3.8], l: 1, o: 1 },
    { u: 0.368, c: [0.01, 4.95, 4.99], t: [0.01, 3.08, 3.8], l: 1, o: 1 },
    { u: 0.4896, c: [-0.05, 4.95, 4.99], t: [-0.05, 3.08, 3.8], l: 1, o: 1 },
    { u: 0.5788, c: [-0.05, 4.95, 4.99], t: [-0.05, 3.08, 3.8], l: 1, o: 1 },
    { u: 0.6939, c: [0.1, 4.95, 4.98], t: [0.1, 3.08, 3.8], l: 1, o: 1 },
    { u: 0.7338, c: [0.1, 4.95, 4.98], t: [0.1, 3.08, 3.8], l: 1, o: 1 },
    { u: 1, c: [0, 1, 5.6], t: [0, 0.25, 11] }
  ]
};
