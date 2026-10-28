// Beats der Szene „gerwing“ (WooCommerce-Shop, Pflaster nach Fläche): die Wand mit dem Gerwing-Text (Lesestelle 1), danach die Reise der Bestellung als eigene Einstellungen
// (Regiebuch 3.2, G3 bis G7: „Beats je Station statt nur wand“): Laptop und Handy, Fläche, Palette, Weiche und Hallen, Haus mit Terrasse. Der Punkt trägt den Lieferschein mit.
// Maße: Szenenkoordinaten aus gerwing.js (Wand x −9,7 bis −5,3 bei z −5,2; Flucht der Fronten ZFR −1,4 (hochkant −0,6), Lauflinie 0,75 davor; Laptop x −3,85 bis −2,15,
// Fläche x 1,0 bis 6,4 (hochkant 1,9 bis 5,5), Palette x 7,65 bis 10,05, Hallen x 10,95 bis 19,45, Haus und Terrasse x 12,1 bis 20, z −10,4 bis −7,2).
const W = { wand: { box: [[-9.7, .2, -5.3], [-5.3, 3.95, -5.1]] }, haus: { box: [[12, 0, -10.6], [20.1, 3.5, -6.8]] } };
const Md = { ...W, laptop: { box: [[-3.9, 0, -2.5], [-1.4, 1.3, -.5]] }, flaeche: { box: [[1.0, 0, -4.45], [6.45, .6, -1.35]] }, palette: { box: [[7.6, 0, -2.85], [10.1, 2.2, -.4]] }, hallen: { box: [[10.4, 0, -2.7], [19.5, 1.2, -.4]] } };
const Mn = { ...W, laptop: { box: [[-3.7, 0, -1.7], [-1.4, 1.3, .3]] }, flaeche: { box: [[1.9, 0, -4.85], [5.55, .6, -.55]] }, palette: { box: [[7.6, 0, -2.05], [10.1, 2.2, .4]] }, hallen: { box: [[10.4, 0, -1.9], [19.5, 1.2, .4]] } };
export default {
  szene: "gerwing",
  motive: { d: Md, n: Mn },
  blick: { az: 0, el: 10 },
  // Zeitplan (Regiebuch 3.2, vh Breitbild): Wand G1/G2, Laptop G3 (Ansicht 1, Lieferschein steht auf), Fläche G4 (zwei Stempel), Palette G5, Weiche und Tor G6, Haus G7, Rückzug G8 (Ansicht 2)
  zeit: { halt: { 1: [100, 280, 100] }, ansicht: [[300, 330], [780, 850]], langsam: [[335, 370], [405, 430], [440, 465], [490, 525], [565, 595], [610, 640], [700, 760]],
    b: [[0, 0], [60, .1], [100, .128], [280, .13], [300, .205], [330, .232], [335, .267], [370, .3], [405, .362], [430, .4], [440, .453], [465, .48], [490, .542], [525, .57], [565, .633], [595, .66], [610, .722], [640, .75], [655, .78], [685, .815], [700, .871], [760, .89], [770, .905], [775, .93], [780, .965], [850, 1]] },
  beats: [
    { zeigt: "wand", stop: 1 },
    // Reise der Bestellung: je Station eine Einstellung über die Zeit, in der der Lieferschein dort gestempelt wird (Bauzustand aus gerwing.js: HOLD, STAMP_B, B_STEIN)
    { zeigt: "laptop", bei: .25, halb: .01, ab: .205, bis: .29, halten: true, vorlauf: false, blick: { el: 20 } },
    { zeigt: "flaeche", bei: .4, halb: .01, ab: .345, bis: .47, halten: true, vorlauf: false, blick: { el: 35 } },
    { zeigt: "palette", bei: .54, halb: .01, ab: .525, bis: .56, halten: true, vorlauf: false, blick: { el: 25 } },
    { zeigt: "hallen", bei: .68, halb: .01, ab: .615, bis: .75, halten: true, vorlauf: false, blick: { el: 30 } },
    { zeigt: "haus", bei: .9, halb: .01, ab: .85, bis: .93, halten: true, vorlauf: false, blick: { el: 25 } }
  ]
};
