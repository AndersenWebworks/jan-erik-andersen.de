// Beats der Szene „schnittstellen“ (Schnittstellen und eigene Werkzeuge, mit WBG Pooling): (1) Titel (Motiv „brett“: Lettern links vorn), (2) bis (4) die drei Seiten des Leporellos
// (Satz 1, Satz 2, WBG-Seite). Dazu Überblick über das Gerätebrett, das ERP mit dem Adapter und der WBG-Aufbau als eigene Einstellungen (Regiebuch 3.4: SW2, SW4, SW6).
// Maße: Szenenkoordinaten aus schnittstellen.js (Leporello z 5,8 bis 7,2; Brett x −1,3 bis 18,6 (hochkant 17,8), z −3,0 bis 3,3, Platte y 0,5; Geräte CRM x −0,8, ERP 2,6, Bewerber-
// management 6,0, je 2,4 breit, z 0 bis −1,5; Adapter vor dem ERP bis z 1,55; WBG: Portal x ≈ 12,5 (z −2,2), Drehteller x 13,9 (hochkant 13,1, z 0,8, Radius 2,3), Login x 16,9 (16,1), z −2,0).
const M = {
  brett: { box: [[-5.7, -.3, 6.3], [-.3, 1.6, 6.9]] },
  halle1: { box: [[2, 0, 5.8], [6.3, 2.4, 7.2]] },
  geraete: { box: [[-.6, 0, -1.6], [8.7, 2.4, 7.1]] },
  erp: { box: [[2.2, .5, -1.7], [5.4, 2.3, 2.6]] },
  halle2: { box: [[6.2, 0, 5.8], [10.5, 2.4, 7.2]] },
  wbg: { box: [[10.4, .5, -2.5], [18.2, 3.4, 3.2]] },
  halle3: { box: [[10.4, 0, 5.8], [14.8, 2.4, 7.2]] }
};
const Mn = { ...M, wbg: { box: [[10.4, .5, -2.5], [17.4, 3.4, 3.2]] } };
export default {
  szene: "schnittstellen",
  motive: { d: M, n: Mn },
  blick: { az: 0, el: 12 },
  // Punkt in der Szene (27.10.2026; vorher lief er auf der Bahn vor dem Leporello, z 10,9): nach dem Titel links um das Leporello herum, über die linke vordere Ecke aufs Brett
  // (hub: Platte y 0,5), auf dem Brett vor den Geräten entlang, am ERP wartet er auf den Adapter, dann zum Drehteller und zur Login-Tafel, rechts hinten hinunter. Während das
  // Leporello gelesen wird, steht er auf dem Brett dahinter (Regiebuch: außerhalb, die Schrift bleibt groß).
  faden: { stW: 150, a2: .05, rMin: 2, clear: .15, lane: false, noGuide: [2, 3, 4],
    // dritter Bereich: Kabelbündel längs der Zarge (z 2,5 bis 3,3, knapp über der Platte), der Punkt läuft darüber hinweg
    free: { d: [[-1.35, 18.6, -3.05, 3.35, .5], [-2.6, 19.9, 3.3, 4.6], [-1.35, 18.6, 2.35, 3.4]], n: [[-1.35, 17.8, -3.05, 3.35, .5], [-2.6, 19.1, 3.3, 4.6], [-1.35, 17.8, 2.35, 3.4]] },
    hub: { d: [[-1.3, 18.55, -3.0, 3.3, .5, 1.1, 1.1]], n: [[-1.3, 17.75, -3.0, 3.3, .5, 1.1, 1.1]] } },
  // nach Seite 2 vor dem Drehteller (Radius 2,3 um x 13,9, z 0,8) entlang und rechts daran vorbei zur Login-Tafel
  weg: { d: [[.6, 6.0, 1, 10], [-.4, 4.0, 1, 20], [.4, 2.3, 1, 20], [15.0, 3.15, 3, 15], [16.7, 1.8, 3, 10], [19.6, -1.0, 4, 10]], n: [[.6, 6.0, 1, 10], [-.4, 4.0, 1, 20], [.4, 2.3, 1, 20], [14.2, 3.15, 3, 15], [15.9, 1.8, 3, 10], [18.8, -1.0, 4, 10]] },
  // Zeitplan (Regiebuch 3.4): Titel SW1, Brett und Geräte SW2, Seite 1 SW3 (der Punkt steht schon am ERP), ERP-Stecker und Adapter SW4, Seite 2 SW5 (Punkt neben dem Drehteller),
  // WBG-Teile SW6, Seite 3 SW7 (Punkt an der Login-Tafel), Totale SW8
  zeit: { halt: { 1: [50, 80], 2: [210, 340, 215], 3: [400, 450], 4: [600, 670] }, b: [[0, 0], [50, .06], [80, .09], [180, .245], [210, .3], [215, .345], [285, .36], [300, .375], [360, .5], [400, .575], [450, .58], [480, .7], [590, .93], [600, .93], [670, .995], [700, 1]] },
  beats: [
    { zeigt: "brett", stop: 1 },
    // Fokus (27.10.2026): Namensschilder der Geräte und Brett-Satz erscheinen zusammen (b .21–.27): Überblick über das Brett, danach der Satz
    { zeigt: "geraete", bei: .205, halb: .006, bis: .275, nur: "d", halten: true, vorlauf: false },   // hochkant nicht: das ganze Brett ist 9 Einheiten breit, Sprung zum Satz zu hart
    { zeigt: "halle1", stop: 2, fest: true, punkt: [3.8, 2.25], bis: .36, ohnePunkt: true },
    // SW4: ERP-Stecker stößt an, Adapter faltet sich und rastet ein, der Punkt wartet davor
    { zeigt: "erp", bei: .44, halb: .01, ab: .375, bis: .5, halten: true, vorlauf: false, blick: { el: 50 } },   // steil: über das Leporello hinweg (es steht zwischen Kamera und Brett)
    { zeigt: "halle2", stop: 3, fest: true, punkt: { d: [11.3, 2.4], n: [10.5, 2.4] }, ohnePunkt: true },
    // SW6: Portal, Drehteller, Schloss, Kabel; der Punkt läuft vom Drehteller zur Login-Tafel
    { zeigt: "wbg", bei: .75, halb: .01, ab: .6, bis: .93, halten: true, vorlauf: false, blick: { el: 32 } },
    { zeigt: "halle3", stop: 4, fest: true, punkt: { d: [17.4, -.55], n: [16.6, -.55] }, ohnePunkt: true }
  ]
};
