// Kamera-Stützstellen Szene „migration“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor), Format wie kamera/eroeffnung.js: Ort c und Blickziel t RELATIV
// ZUM PUNKT in der Blickrichtung der Szene ([rechts, hoch, zurück] bzw. [rechts, hoch, voraus]); zwei gleiche Stützstellen mit l = 1 sind ein Fenster (feste Einstellung der Schiene).
// Die Szene hat Haltepunkte (haltepunkte/migration.js): die Schiene zählt nur auf dem Anflug und hinter dem letzten Halt.
//  - Anflug (u −0,14 … 0): dieselbe Stellung wie der Halt „satz“ (bezogen auf den Punkt im Eingang der Insel). Die Kamera kommt so schon mit dem Bild des ersten Halts an, beim Eintritt in den
//    Magnetbereich gleitet nichts; auf dem Anflug baut sich die Szene auf (Überschrift, Bastellinien, Leistungssatz).
//  - hinter dem letzten Halt (u 0,836 … 0,856): Stellung des Halts „neu“ (bezogen auf die Marke mit_in im Fuß des Flachbildschirms); danach folgt die Kamera dem Punkt zum Ausgang.
// Die Einstellungen der Schiene werden im Kern um FOLGE.luft (Breitbild .06, hochkant .1) zurückgezogen; das ist hier vorab ausgeglichen.
// Von Hand aus den Stellungen der Halte gerechnet (haltepunkte/migration.js, E.c und E.t): Bezug ist der Punkt D (eingang bzw. mit_in), c' = t + (c − t) / (1 + luft);
// c = [c'.x − D.x, c'.y − D.y, c'.z − D.z], t = [t.x − D.x, t.y − D.y, D.z − t.z]. Nicht von werkzeug/kamera-bauen.mjs erzeugt. Gehört der Szene migration (SZENENBAU.md, Parallelbau).
export default {
  d: [
    { u: -0.14, c: [5.476, 15.355, 11.245], t: [5.476, 0.841, 4.875], l: 1 },
    { u: 0, c: [5.476, 15.355, 11.245], t: [5.476, 0.841, 4.875], l: 1 },
    { u: 0.8362, c: [0.8, 8.242, 12.971], t: [0.8, 1.836, -0.925], l: 1 },
    { u: 0.8562, c: [0.8, 8.242, 12.971], t: [0.8, 1.836, -0.925], l: 1 }
  ],
  n: [
    { u: -0.14, c: [0, 7.414, 2.597], t: [0, 0.118, 1.961], l: 1 },
    { u: 0, c: [0, 7.414, 2.597], t: [0, 0.118, 1.961], l: 1 },
    { u: 0.8362, c: [-0.78, 7.149, 9.059], t: [-0.78, 2.54, 0.391], l: 1 },
    { u: 0.8562, c: [-0.78, 7.149, 9.059], t: [-0.78, 2.54, 0.391], l: 1 }
  ]
};
