// Maße der Szene „werdegang“ (Szene 7): Treppe und Seiten auf der obersten Trittfläche in Szenenkoordinaten (x rechts, y oben, vorn = +z), je Breitbild (d) und hochkant (n).
// Reine Zahlen ohne three.js: das Szenenmodul (werdegang.js) und das Rezept der Haltepunkte (werkzeug/haltepunkte/werdegang.mjs) lesen dieselben Werte, darum stehen die Motivboxen
// immer dort, wo Setzstufen, Zeichen und Seiten stehen. Gehört der Szene werdegang (SZENENBAU.md, Parallelbau).
//
//   W Breite der Treppe, H Höhe einer Stufe, D Auftritt (Tiefe einer Trittstufe), Z1 Setzstufe 1, EXT zusätzliche Tiefe der obersten Trittfläche (dort liegen die Seiten „Womit ich arbeite“),
//   HZ Grundlinie der Lettern „Werdegang“ vor der ersten Stufe, SH Höhe und SD Tiefe des Zeichens auf der Trittstufe (Motivbox).
// Breitbild: Setzstufen breit und niedrig (Text in einer Spalte links, Zeichen rechts auf der Trittstufe). Hochkant: schmal und hoch (Text über die ganze Breite, Zeichen mittig dahinter).
export const NS = 5;
export const MASS = {
  d: { W: 7.2, H: 1.55, D: 1.9, Z1: 4, EXT: 3.0, HZ: 5.3, SH: .85, SD: 1.05 },
  n: { W: 3.0, H: 2.8, D: 2.0, Z1: 4, EXT: 9.3, HZ: 5.0, SH: .75, SD: .95 }
};
export const zf = (m, k) => MASS[m].Z1 - (k - 1) * MASS[m].D;                  // Setzstufe k (z)
export const zb = m => zf(m, NS) - MASS[m].D - MASS[m].EXT;                      // hintere Kante der obersten Trittfläche
// Seiten auf der obersten Trittfläche, von vorn (+z) zu lesen: [zHinten (erste Zeile), zVorn (letzte Zeile)].
// Breitbild eine Seite (Überschrift, Text, fünf Felder, darunter der Stack; das Zeichen der Stufe 5 steht vorn rechts daneben).
// Hochkant drei Seiten hintereinander (je ein Halt, weil bei 390 px Breite und mindestens 15 px Schrift nicht alles auf ein Bild passt): oben (Überschrift und Text),
// felder (die fünf Felder), stack (Leitzeile und Stack-Liste); vorn davor das Zeichen der Stufe 5.
export const SEITEN = {
  d: { oben: [zb("d") + .3, zf("d", NS) - .35] },
  n: (() => { const z5 = zf("n", NS), o = [z5 - 1.4 - 2.8, z5 - 1.4], f = [o[0] - .45 - 3.4, o[0] - .45], s = [f[0] - .45 - 2.5, f[0] - .45]; return { oben: o, felder: f, stack: s }; })()
};
