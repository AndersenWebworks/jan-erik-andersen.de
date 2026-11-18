// Kamera-Stützstellen Szene „schnittstellen“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor), relativ zum Punkt in der Blickrichtung der Szene:
// c = [rechts, hoch, zurück], t = [rechts, hoch, voraus] in Welteinheiten (Format wie die übrigen Dateien in kamera/). d = Breitbild, n = hochkant.
// Seit dem Umbau auf Haltepunkte (09.11.2026, haltepunkte/schnittstellen.js) führen in der Szene die Haltepunkte die Kamera; die Schiene zählt nur am Eingang (Haltepunkt „eingang“, Stellung der
// Schiene bei u 0, der Punkt kommt aus dem Fluss), hinter dem letzten Haltepunkt (Ausgang, u ab 465/530) und mit #magnet=aus. Darum eine ruhige Folgestellung hinter dem Punkt: im Anlauf und
// am Ausgang knapp hinter ihm (wie der Fluss), dazwischen erhöht; beim Verlassen des Bretts nicht weiter als 5,5 zurück, sonst führe die Kamera durch die Falzseite 4 (hochkant). Von Hand gesetzt (nicht mehr aus werkzeug/beats/schnittstellen.mjs erzeugt; der Bestand der Beats bleibt unverändert liegen).
export default {
  d: [
    { u: -0.14, c: [0.4, 0.9, 4.8], t: [-0.2, 0.25, 9] },
    { u: -0.05, c: [0.3, 1.2, 5.4], t: [0, 0.3, 8.5] },
    { u: -0.01, c: [0.2, 2.6, 7], t: [0, 0, 3], l: 1 },
    { u: 0.01, c: [0.2, 2.6, 7], t: [0, 0, 3], l: 1 },
    { u: 0.08, c: [0, 3.6, 9.5], t: [0, 0.6, 3] },
    { u: 0.8, c: [0, 3.6, 9.5], t: [0, 0.6, 3] },
    { u: 0.88, c: [0.2, 2.6, 5.5], t: [0, 0.4, 6] },
    { u: 0.95, c: [0.3, 1.3, 5.2], t: [0, 0.3, 8.2] },
    { u: 1, c: [0.37, 0.94, 4.68], t: [-0.3, 0.26, 8.65] }
  ],
  n: [
    { u: -0.14, c: [0.4, 1.0, 5.6], t: [-0.2, 0.25, 11] },
    { u: -0.05, c: [0.3, 1.3, 6.2], t: [0, 0.3, 10.5] },
    { u: -0.01, c: [0.2, 2.8, 8], t: [0, 0, 3.5], l: 1 },
    { u: 0.01, c: [0.2, 2.8, 8], t: [0, 0, 3.5], l: 1 },
    { u: 0.08, c: [0, 4.6, 12], t: [0, 0.6, 3] },
    { u: 0.8, c: [0, 4.6, 12], t: [0, 0.6, 3] },
    { u: 0.88, c: [0.3, 4.2, 5.5], t: [0, 0.4, 7] },
    { u: 0.95, c: [0.3, 2.0, 5.8], t: [0, 0.3, 10] },
    { u: 1, c: [0.43, 1.07, 5.67], t: [-0.3, 0.27, 10.5] }
  ]
};
