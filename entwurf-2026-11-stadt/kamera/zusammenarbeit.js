// Kamera-Stützstellen Szene „zusammenarbeit“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor). Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau).
// Die Szene hat Haltepunkte (haltepunkte/zusammenarbeit.js): dort setzt der Magnet die Kamera. Diese Stützstellen tragen die Schiene, die vor dem ersten und hinter dem letzten Haltepunkt
// übernimmt (Halt „eingang“ und „ausgang“ stehen auf ihr, E: { schiene: {} }) und mit #magnet=aus die ganze Szene fährt. Werte RELATIV ZUM PUNKT in Blickrichtung der Szene:
// c = [rechts, hoch, zurück], t = [rechts, hoch, voraus] in Welteinheiten (wie die übrigen Dateien in kamera/). Von Hand gesetzt (keine Beats, nicht von kamera-bauen.mjs erzeugt).
//  - Anlauf (u < 0): Verfolgung wie im Fluss (stationen.js, RIG.chase), damit die Kamera ohne Blende aus dem Flug kommt.
//  - Eingang (u -.06 bis .12, gebunden: l = 1 an zwei gleichen Stützstellen): hinter dem Punkt und höher, Blick über die Insel auf Band und Tafel.
//  - Ausgang (u .8 bis .96, gebunden): rechts hinter dem Punkt, Blick nach hinten zum Fluss; die Tafel liegt links außerhalb des Bildes (kein angeschnittener Text).
export default {
  d: [
    { u: -0.25, c: [0, 0.85, 4.6], t: [0, 0.25, 9] },
    { u: -0.06, c: [1.5, 5, 11], t: [4, 0.5, 8], l: 1 },
    { u: 0.12, c: [1.5, 5, 11], t: [4, 0.5, 8], l: 1 },
    { u: 0.45, c: [0, 4.5, 10], t: [0, 0.8, 6] },
    { u: 0.8, c: [3.5, 4, 9], t: [1.5, 0.5, 4], l: 1 },
    { u: 0.96, c: [3.5, 4, 9], t: [1.5, 0.5, 4], l: 1 },
    { u: 1.15, c: [0, 0.85, 4.6], t: [0, 0.25, 9] }
  ],
  n: [
    { u: -0.25, c: [0, 1.0, 5.6], t: [0, 0.25, 11] },
    { u: -0.06, c: [1.5, 6.5, 14], t: [3, 0.5, 8], l: 1 },
    { u: 0.12, c: [1.5, 6.5, 14], t: [3, 0.5, 8], l: 1 },
    { u: 0.45, c: [0, 5.5, 12], t: [0, 0.8, 6] },
    { u: 0.8, c: [1.2, 5, 12], t: [0, 0.5, 4], l: 1 },
    { u: 0.96, c: [1.2, 5, 12], t: [0, 0.5, 4], l: 1 },
    { u: 1.15, c: [0, 1.0, 5.6], t: [0, 0.25, 11] }
  ]
};
