// Kamera-Stützstellen Szene „betreuung“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor), RELATIV ZUM PUNKT in der Blickrichtung der Szene:
// c = [rechts, hoch, zurück], t = [rechts, hoch, voraus] in Welteinheiten (kern.js, kameraKurve). l = 1 an zwei gleichen Stützstellen bindet die Schiene dort (Fenster).
// Seit dem Umbau auf Haltepunkte (09.11.2026) von Hand gesetzt, NICHT mehr aus werkzeug/beats/betreuung.mjs erzeugen (kamera-bauen.mjs würde diese Datei überschreiben).
// Die Schiene zählt in dieser Szene nur an den Halten „eingang“ (u 0, Stellung der Schiene: Überblick über die Insel, der Punkt kommt vorn links vom Fluss) und
// „ausgang“ (Rezept t 500 von 530 bzw. 540 von 570: hinter dem Punkt am Ausgang der Insel, Blick in Laufrichtung zum Fluss) sowie mit #magnet=aus.
// Zahlen für den Überblick: tmp-Rechnung mit werkzeug/rahmen.mjs (Box des Bogens, Bildanteil .85, el 38 bzw. 46), auf die Lage des Punktes im Eingang bezogen.
// d = Breitbild (1440 x 900), n = hochkant (390 x 844).
export default {
  d: [
    { u: -0.13, c: [0.99, 0.83, 4.48], t: [-1.85, 0.23, 8.82] },
    { u: -0.066, c: [2.5, 4.0, 7.5], t: [2.5, 0.3, 7.5] },
    { u: 0, c: [7.95, 16.49, 15.5], t: [7.95, 0.19, 5.36], l: 1 },
    { u: 0.015, c: [7.95, 16.49, 15.5], t: [7.95, 0.19, 5.36], l: 1 },
    { u: 0.5, c: [0, 7, 9], t: [0, 0.4, 3] },
    { u: 0.935, c: [0, 5.2, 6.0], t: [0, 0, 2.2], l: 1 },
    { u: 0.95, c: [0, 5.2, 6.0], t: [0, 0, 2.2], l: 1 },
    { u: 1, c: [0, 3.4, 5.6], t: [0, 0.2, 5] }
  ],
  n: [
    { u: -0.154, c: [1.25, 0.98, 5.45], t: [-2.39, 0.23, 10.75] },
    { u: -0.07, c: [2.0, 6.0, 9.0], t: [2.0, 0.3, 7.0] },
    { u: 0, c: [4.15, 23.09, 16.6], t: [4.15, 0.34, 5.37], l: 1 },
    { u: 0.015, c: [4.15, 23.09, 16.6], t: [4.15, 0.34, 5.37], l: 1 },
    { u: 0.5, c: [0, 9, 11], t: [0, 0.4, 3] },
    { u: 0.94, c: [0, 6.5, 7.5], t: [0, 0, 2.6], l: 1 },
    { u: 0.955, c: [0, 6.5, 7.5], t: [0, 0, 2.6], l: 1 },
    { u: 1, c: [0, 4, 6.6], t: [0, 0.2, 6] }
  ]
};
