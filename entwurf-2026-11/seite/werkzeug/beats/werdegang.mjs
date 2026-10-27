// Beats der Szene „werdegang“: Titel am Eingang, danach acht Setzstufen der Treppe, auf jeder Stufe ein Eintrag (Lesestellen 2 bis 9). Der Faden klettert links auf der Treppe (def.lift in werdegang.js, nicht hier).
// Maße: Szenenkoordinaten aus werdegang.js. Breitbild: Treppe x ±3,6, Setzstufen bei z 4,0 / 2,1 / 0,2 / −1,7 / −3,6 / −5,5 / −7,4 / −9,3, Stufenhöhe 0,95, Tritt 1,9 tief;
// Text links bündig bei x −3,3. Hochkant (27.10.2026 nachgetragen, vorher galten die Breitbild-Boxen): Treppe x ±1,5, Stufenhöhe 1,2, Tritt 2,2, Setzstufen ab z 4,0.
const ZS = [4.0, 2.1, .2, -1.7, -3.6, -5.5, -7.4, -9.3], X1 = [-1.95, -1.66, .25, -.9, -2.02, -.11, -.72, -.26];
const Md = { titel: { box: [[4.0, -.1, 4.6], [8.5, 1.0, 5.0]] } }, Mn = { titel: { box: [[1.9, -.1, 4.6], [5.0, .9, 5.0]] } };
ZS.forEach((z, i) => { Md["stufe" + (i + 1)] = { box: [[-3.5, i * .95, z - 1.9], [Math.max(X1[i] + .3, -1.2), (i + 1) * .95, z]] }; });
for (let i = 0; i < 8; i++) { const z = 4 - i * 2.2; Mn["stufe" + (i + 1)] = { box: [[-1.5, i * 1.2, z - 2.2], [1.5, (i + 1) * 1.2, z]] }; }
export default {
  szene: "werdegang",
  motive: { d: Md, n: Mn },
  blick: { az: -22, el: 14 },
  // Zeitplan (Regiebuch 3.9): Titel W1, die frühen Stufen rasch nacheinander W2, ab 2010 je Stufe ein Halt W3 bis W7, oben stehen (Womit ich arbeite) W8
  zeit: { halt: { 1: [40, 70], 2: [110, 130], 3: [140, 158], 4: [165, 182], 5: [210, 260], 6: [290, 330], 7: [360, 420], 8: [450, 510], 9: [540, 650] } },
  beats: [
    { zeigt: "titel", stop: 1, blick: { az: 0, el: 10 } },
    // Regiebuch, Entscheidung 8 (27.10.2026): die frühen Stationen bis 2010 (Pixel Arrays, HTK Hamburg, Games; Stufen 1 bis 3, Lesestellen 2 bis 4) in einer Einstellung,
    // die Kamera steht, der Punkt klettert hindurch; ab „seit 2010 Freiberufliche Webprojekte“ je Stufe eine Einstellung
    { zeigt: ["stufe1", "stufe2", "stufe3"], stop: 2, bisStop: 4, halten: true, blick: { d: { az: -14, el: 16 }, n: { az: 0, el: 18 } } },
    ...ZS.slice(3).map((z, i) => ({ zeigt: "stufe" + (i + 4), stop: i + 5 }))
  ]
};
