// Beats der Szene „gerwing“ (WooCommerce-Shop, Pflaster nach Fläche): eine Lesestelle, die Wand mit dem Gerwing-Text. Der Punkt bleibt auf der Wunschlage aus stationen.js (links unten an der Wand).
// Maße: Szenenkoordinaten aus `node werkzeug/zeige.mjs gerwing d` (Textfläche x −9,5 bis −5,5, y 0,4 bis 3,7 auf der Wand bei z −5,2).
const M = { wand: { box: [[-9.7, .2, -5.3], [-5.3, 3.95, -5.1]] } };
export default {
  szene: "gerwing",
  motive: { d: M, n: M },
  blick: { az: 0, el: 10 },
  // Zeitplan (Regiebuch 3.2, vh Breitbild): Wand G1/G2, Laptop G3 (Ansicht 1, Lieferschein steht auf), Fläche G4 (zwei Stempel), Palette G5, Weiche und Tor G6, Haus G7, Rückzug G8 (Ansicht 2)
  zeit: { halt: { 1: [100, 280, 100] }, ansicht: [[300, 330], [780, 850]], langsam: [[335, 370], [405, 430], [440, 465], [490, 525], [565, 595], [610, 640], [700, 760]],
    b: [[0, 0], [60, .1], [100, .128], [280, .13], [300, .205], [330, .232], [335, .267], [370, .3], [405, .362], [430, .4], [440, .453], [465, .48], [490, .542], [525, .57], [565, .633], [595, .66], [610, .722], [640, .75], [655, .78], [685, .815], [700, .871], [760, .89], [770, .905], [775, .93], [780, .965], [850, 1]] },
  beats: [
    { zeigt: "wand", stop: 1 }
  ]
};
