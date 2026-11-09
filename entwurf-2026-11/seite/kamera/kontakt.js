// Kamera-Stützstellen Szene „kontakt“ (Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende, negativ = Anlauf im Flug davor), Format wie kamera/<szene>.js (kern.js, kameraKurve): Ort c und Blickziel t
// RELATIV ZUM PUNKT in der Blickrichtung der Szene, [rechts, hoch, zurück] bzw. [rechts, hoch, voraus]. Von Hand gesetzt (keine Beats: die Szene hat Haltepunkte, kern.js überspringt Stationen).
// Wirkung: die Schiene im Flug aus Szene 8 und am Halt „eingang“ (E: { schiene: {} }, dort steht die Kamera beim Eintritt). Im Flug hinter dem Punkt wie die Verfolgung (RIG.chase), am Eingang der Insel
// eine Halbtotale über dem Punkt auf die Mitte der Tafel (der Eingang liegt in der Flucht des linken Pfostens: Punkt links unten im Bild, Tafel ganz im Bild). l = 1 an zwei gleichen Stützstellen bindet die Schiene dort (kern.js, buildRail: Fenster). Innerhalb der Szene führen die Haltepunkte (werkzeug/haltepunkte/kontakt.mjs); 9.3 liegt am Seitenende.
// Gehört der Szene kontakt (SZENENBAU.md, Parallelbau).
export default {
  d: [
    { u: -0.2, c: [0, 0.85, 4.6], t: [0, 0.25, 9] },
    { u: 0, c: [3.6, 3.2, 9.5], t: [3.6, 1.9, 7], l: 1 },
    { u: 1, c: [3.6, 3.2, 9.5], t: [3.6, 1.9, 7], l: 1 }
  ],
  n: [
    { u: -0.2, c: [0, 1.0, 5.6], t: [0, 0.25, 11] },
    { u: 0, c: [1.2, 3.6, 11], t: [2, 2.8, 7], l: 1 },
    { u: 1, c: [1.2, 3.6, 11], t: [2, 2.8, 7], l: 1 }
  ]
};
