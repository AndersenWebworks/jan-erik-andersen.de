// Kamera-Stützstellen Szene „gestaltung“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor), beide RELATIV ZUM PUNKT in der Blickrichtung der Szene:
// c = [rechts, hoch, zurück], t = [rechts, hoch, voraus] in Welteinheiten. d = Breitbild (1440 x 900), n = hochkant (390 x 844).
// Seit dem Umbau auf Haltepunkte (09.11.2026, werkzeug/haltepunkte/gestaltung.mjs) setzen die Haltepunkte die Kamera in der Szene. Die Schiene zählt nur noch an den Rändern:
// beim Eintritt (Halt „eingang“, t 0: hinter dem Punkt, Breitbild mit dem Blick nach rechts auf Überschrift, Plan und Gerüst der Staffelei) und am Ausgang (Halt „ausgang“, u .923 = t 600 von 650: erhöht hinter dem Punkt, wie am Ausgang der Eröffnung),
// (Paare gleicher Stützstellen mit l = 1 bei u 0/.02 und .923/.96: gebundene Fenster der Schiene, sonst glättet die Ausgleichskurve die Stellung weg), danach wieder die Verfolgung in den Flug zur nächsten Szene. Von Hand gepflegt (nicht mehr aus werkzeug/beats/gestaltung.mjs erzeugt).
export default {
  d: [
    { u: -0.0967, c: [1.83, 0.83, 4.22], t: [-3.52, 0.23, 8.28] },
    { u: -0.0522, c: [1.35, 0.88, 4.44], t: [-2.53, 0.26, 8.48] },
    { u: 0, c: [0.5, 2.2, 5.6], t: [3.5, 0.1, 9.5], l: 1 },
    { u: 0.02, c: [0.5, 2.2, 5.6], t: [3.5, 0.1, 9.5], l: 1 },
    { u: 0.5, c: [0.4, 2.2, 5.6], t: [-1.4, 0.5, 5.2] },
    { u: 0.9231, c: [-1.43, 3.49, 6.64], t: [-1.44, 0.7, 2.61], l: 1 },
    { u: 0.96, c: [-1.43, 3.49, 6.64], t: [-1.44, 0.7, 2.61], l: 1 },
    { u: 1, c: [0.37, 0.94, 4.68], t: [-1.27, 0.26, 8.65] }
  ],
  n: [
    { u: -0.1039, c: [2.11, 0.98, 5.19], t: [-4.1, 0.23, 10.2] },
    { u: -0.0571, c: [1.6, 1.03, 5.4], t: [-3.03, 0.27, 10.39] },
    { u: 0, c: [0.6, 1.4, 5.5], t: [0.6, 0.5, 10.4], l: 1 },
    { u: 0.02, c: [0.6, 1.4, 5.5], t: [0.6, 0.5, 10.4], l: 1 },
    { u: 0.5, c: [0.4, 2.4, 7.0], t: [-1.4, 0.6, 6.0] },
    { u: 0.9231, c: [-1.57, 3.55, 8.34], t: [-1.37, 0.88, 2.47], l: 1 },
    { u: 0.96, c: [-1.57, 3.55, 8.34], t: [-1.37, 0.88, 2.47], l: 1 },
    { u: 1, c: [0.43, 1.07, 5.67], t: [-1.56, 0.27, 10.5] }
  ]
};
