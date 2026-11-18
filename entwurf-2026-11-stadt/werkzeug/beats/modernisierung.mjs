// Beats der Szene „modernisierung“: (1) alter Röhrenmonitor steht, daneben der Flachbildschirm, die Blöcke wandern hinüber; (2) der Röhrenmonitor liegt wieder flach und trägt den Text.
// Breitbild: Röhrenmonitor links, Flachbildschirm rechts (z vorn = +z). Hochkant: hintereinander, Röhrenmonitor hinten (z negativ), Flachbildschirm vorn.
const M = {
  d: {
    roehre: { box: [[-5.2, 0, -1.3], [-1.6, 3.0, 1.3]] },
    flach: { box: [[.55, 0, .65], [4.55, 3.95, 1.85]] },
    text: { box: [[-8.1, 0, -1.3], [1.3, .3, 4.2]], text: .2 },
    titel: { box: [[-4.1, 0, 5.3], [1.9, 1.0, 6.5]] }
  },
  n: {
    roehre: { box: [[-1.7, 0, -8.5], [1.7, 3.7, -5.9]] },
    flach: { box: [[-2.0, 0, 2.2], [2.0, 4.1, 3.5]] },
    text: { box: [[-1.7, 0, -6.1], [1.7, .3, -2.9]], text: .2 },
    titel: { box: [[-2.7, 0, 7.8], [2.7, 1.0, 8.9]] }
  }
};
export default {
  szene: "modernisierung",
  motive: M,
  // Fokus (27.10.2026): die Lettern „Modernisierung“ (Motiv titel) stehen schon im Anflug auf (b .007 wird vor u = 0 erreicht); ein Beat bei u ≥ 0 käme nach dem Ereignis,
  // im Anflug führt die Kamera der Punkt. Offen, kein Beat.
  // Zeitplan (Regiebuch 3.5, Auslauf länger: der Ausgang liegt hinten): Röhre und Flachbildschirm M2, Blöcke wandern M3, Röhre legt sich M4, beide Sätze M5
  zeit: { halt: { 1: [330, 395, 340] }, b: [[0, 0], [20, .08], [60, .25], [90, .4], [115, .46], [130, .47], [240, .78], [255, .795], [300, .93], [335, .935], [340, .965]] },
  beats: [
    { zeigt: ["roehre", "flach"], bei: .6, halb: .01, ab: .47, bis: .79, ohnePunkt: { n: true }, blick: { d: { az: 0, el: 24 }, n: { az: 0, el: 55 } } },   // hochkant steil von oben: Röhre (hinten) und Flachbildschirm (vorn) etwa gleich weit von der Kamera, die Röhre wirkt nicht mehr klein
    { zeigt: { d: ["text", "flach"], n: "text" }, stop: 1, blick: { d: { az: 0, el: 50 }, n: { az: 0, el: 55 } } }
  ]
};
