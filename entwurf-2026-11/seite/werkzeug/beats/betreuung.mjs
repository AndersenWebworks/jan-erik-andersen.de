// Beats der Szene „betreuung“ (Betreuung und Absicherung): (1) Tischuhr mit Satz 1 auf der Vorderseite, (2) Kalender mit Satz 2 auf dem Fuß. Der Punkt steht vor dem jeweiligen Gerät auf dessen Stellfläche.
// Maße: Szenenkoordinaten aus `node werkzeug/zeige.mjs betreuung d` (Uhr x 2,6 bis 4,7, Kalender x 6,4 bis 8,6; Stellflächen davor).
const M = {
  uhr: { box: [[2.6, 0, -.45], [4.7, 2.35, .35]] },
  kalender: { box: [[6.4, 0, -.05], [8.6, 2.15, 1.75]] }
};
export default {
  szene: "betreuung",
  motive: { d: M, n: M },
  blick: { az: 0, el: 12 },
  // Punkt in der Szene (27.10.2026): er biegt zwischen Bildschirm und Uhr nach hinten, steigt an der linken Seite der Uhr auf ihr Dach (hub: Dach y 2,32) und steht dort,
  // solange Satz 1 gelesen wird, steigt rechts wieder ab und steht beim Kalender links an dessen Fuß (der Kalender ist ein Zelt, auf ihm schlagen die Blätter um)
  faden: { stW: 150, a2: .05, rMin: 1.2, clear: .12, noGuide: [1, 2], free: [[2.55, 4.75, -.45, .35, 2.32]], hub: [[2.62, 4.68, -.38, .28, 2.32, 1.0, .35]] },
  // Stationen auf einer Linie von links nach rechts (die Kurve kann keine scharfe Kehre an einer Station fahren); Wegpunkte hinter den Stationen wie in stationen.js
  weg: [[-1.5, 2.4, 0, 4], [1.3, 1.4, 0, 12], [1.45, -.05, 0, 30], [5.4, -.05, 1, 30], [5.9, 1.2, 1, 12], [12.2, 2.6, 2, 2], [11.6, -5, 2, 2]],
  // Zeitplan (Regiebuch 3.6, verdichtet für den Auslauf): Schild und rasende Zeiger B2, Satz 1 B3, Balken und Haken B4, Kalenderblätter, dann Satz 2 B5
  zeit: { halt: { 1: [140, 200, 140], 2: [290, 390, 360] }, b: [[0, 0], [30, .3], [50, .38], [70, .42], [140, .46], [200, .46], [220, .52], [280, .74], [290, .75], [355, .92], [360, .93]] },
  beats: [
    { zeigt: "uhr", stop: 1, fest: true, punkt: [3.65, -.05] },
    { zeigt: "kalender", stop: 2, fest: true, punkt: [6.05, 2.05] }
  ]
};
