// Beats der Szene „schnittstellen“ (Schnittstellen und eigene Werkzeuge, mit WBG Pooling): (1) Brett-Satz links, (2) bis (4) drei Hallen mit je einem Schild (ERP-Deckel, zweiter Satz, WBG-Seite).
// Maße: Szenenkoordinaten aus `node werkzeug/zeige.mjs schnittstellen d` (Hallen z 5,9 bis 7,1; Schilder auf den Vorderseiten, Brett-Schild davor bei z 6,6).
const M = {
  brett: { box: [[-5.7, -.3, 6.3], [-.3, 1.6, 6.9]] },
  halle1: { box: [[2, 0, 5.8], [6.3, 2.4, 7.2]] },
  // Brett mit den drei Geräten und ihren Namensschildern (CRM x ≈ .4, ERP x ≈ 3.8, Bewerbermanagement x ≈ 7.2 bei z 0) bis zur Zarge mit dem Brett-Satz (z 6,1 bis 7)
  geraete: { box: [[-.6, 0, -1.6], [8.7, 2.4, 7.1]] },
  halle2: { box: [[6.2, 0, 5.8], [10.5, 2.4, 7.2]] },
  halle3: { box: [[10.4, 0, 5.8], [14.8, 2.4, 7.2]] }
};
export default {
  szene: "schnittstellen",
  motive: { d: M, n: M },
  blick: { az: 0, el: 12 },
  // Zeitplan (Regiebuch 3.4): Titel SW1, Brett und Geräte SW2, Seite 1 SW3, ERP-Stecker und Adapter SW4, Seite 2 SW5, WBG-Teile SW6, Seite 3 SW7, Totale SW8
  zeit: { halt: { 1: [50, 80], 2: [210, 280, 215], 3: [380, 440], 4: [600, 670] }, b: [[0, 0], [50, .06], [80, .09], [180, .245], [210, .3], [215, .345], [280, .35], [300, .375], [360, .5], [380, .575], [440, .58], [480, .7], [580, .93], [670, .995], [700, 1]] },
  beats: [
    { zeigt: "brett", stop: 1 },
    // Fokus (27.10.2026): Namensschilder der Geräte und Brett-Satz erscheinen zusammen (b .21–.27): Überblick über das Brett, danach der Satz
    { zeigt: "geraete", bei: .205, halb: .006, bis: .275, nur: "d", halten: true, vorlauf: false },   // hochkant nicht: das ganze Brett ist 9 Einheiten breit, Sprung zum Satz zu hart
    { zeigt: "halle1", stop: 2 },
    { zeigt: "halle2", stop: 3 },
    { zeigt: "halle3", stop: 4 }
  ]
};
