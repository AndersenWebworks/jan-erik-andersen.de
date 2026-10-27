// Beats der Szene „arbeitsweise“ (Wie ich arbeite): Titel, drei Arbeitsplätze mit Roboterarm (je ein Satz auf dem Schild davor), Prüfrahmen, Ende des Fließbands mit dem letzten Schild.
// Lesestellen der Szene: 1 Titel, 2 bis 4 Arbeitsplätze, 5 Prüfrahmen, 6 Bandende.
// Der Faden kommt von vorn rechts, biegt weit links (Station des Titels) in einem Halbkreis ein und läuft dann in gleichmäßigem Abstand vor Arbeitsplätzen, Prüfrahmen und Band entlang (Biegeradius mindestens 2,85, deshalb steht die Titelstation weit links).
const platz = x => ({ box: [[x - 1.1, 0, -4.1], [x + 1.1, 3.5, .8]] });
const M = {
  titel: { box: [[-2.9, 0, 3.8], [2.9, .3, 6.2]] },
  platz1: platz(-8.2), platz2: platz(-6.2), platz3: platz(-4.2),
  rahmen: { box: [[-3.1, 0, -3.9], [.1, 2.2, .6]] },
  bandende: { box: [[4.2, 0, -1.8], [8.4, 1.2, -.4]] }
};
export default {
  szene: "arbeitsweise",
  motive: M,
  blick: { az: 0, el: 8 },
  // Punkt im Motiv (27.10.2026): er läuft auf dem Papierband (z −1,52 bis −0,48) vor den Karten (Vorderseite z −0,98) mit, unter den Armen und am Prüfrahmen vorbei bis zur
  // letzten Karte am Bandende (z −0,62: vor den Karten am Anfang und nach ihrer Fahrt nach rechts); clear: enger Abstand zu den Karten, damit er auf dem Band bleibt;
  // noGuide [3, 4, 5, 6]: die Stücke bis zu den Lesestellen 3 bis 6 gerade auf dem Band, ohne Umweg des Korridors; weg: links vor Platz 1, damit der Lauf im Bogen
  // aufs Band einbiegt; free: Arme und Karten der drei Plätze (vor dem Aufklappen liegen die Arme flach über dem Band bis z +0,72, der Punkt kommt erst danach)
  faden: { lane: false, stW: 60, rMin: 2.85, a2: .05, clear: .18, noGuide: [3, 4, 5, 6], free: [[-9.35, -3.05, -2.5, .8]] },
  weg: [[-10.9, 1.4, 1, 8]],
  // Titel hochkant ohne Punkt im Bild: der Punkt steht für die Titelkurve weit links, der Titel soll groß bleiben
  // Zeitplan (Regiebuch 3.10): Titel AW1, Karte für Karte AW2 bis AW4, Prüfrahmen AW5, letzte Karte AW6, Fahrt zum Teamtisch AW7
  zeit: { halt: { 1: [40, 70], 2: [100, 170], 3: [190, 260], 4: [280, 340], 5: [360, 450], 6: [480, 560] } },
  beats: [
    { zeigt: "titel", stop: 1, punkt: [-11.2, 6.2], blick: { el: 30 }, ohnePunkt: { n: true } },
    // Fokus (27.10.2026): die Sätze an Platz 1/2, Platz 3 und am Prüfrahmen erscheinen fast zugleich (b .112–.15, Lage aus werkzeug/fokus.mjs): Überblick über alle drei,
    // danach liest die Kamera Platz für Platz
    { zeigt: ["platz1", "platz2", "platz3", "rahmen"], bei: .105, halb: .006, bis: .155, nur: "d", halten: true, vorlauf: false },   // hochkant nicht: 9,4 Einheiten breit im Hochformat, Schrift unter 7 px
    { zeigt: "platz1", stop: 2, fest: true, punkt: [-8.2, -.62] },
    { zeigt: "platz2", stop: 3, fest: true, punkt: [-6.2, -.62] },
    { zeigt: "platz3", stop: 4, fest: true, punkt: [-4.2, -.62] },
    { zeigt: "rahmen", stop: 5, fest: true, punkt: [-1.5, -.62] },
    { zeigt: "bandende", stop: 6, fest: true, punkt: [7.2, -.62], blick: { el: 20 } }
  ]
};
