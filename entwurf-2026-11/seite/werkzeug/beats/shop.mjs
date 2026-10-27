// Beats der Szene „shop“ (Shops und Shop-Wechsel): (1) Überschrift über dem Ganzen, (2) Regal nach Maß mit Satz 1 auf der Blende, (3) Karton mit Sätzen 2 und 3 auf dem Schild. Der Punkt läuft auf der Route aus stationen.js (Stationen dort: Wunschlagen vor dem Regal bzw. Karton).
// Maße: Szenenkoordinaten aus `node werkzeug/zeige.mjs shop d` (Regal x −4 bis −0,6, Karton x 0,6 bis 4; Überschrift hoch hinten).
const M = {
  ueberschrift: { box: [[-4.2, 0, -3.7], [4.3, 5.4, 2.4]] },
  regal: { box: [[-4.1, 0, -1.4], [-.5, 2.8, .1]] },
  karton: { box: [[.5, 0, -1.4], [4.1, 2.7, .1]] }
};
export default {
  szene: "shop",
  motive: { d: M, n: M },
  blick: { az: 0, el: 12 },
  // Punkt im Motiv (27.10.2026): vorn links steigt der Lauf auf die Ebene 1,45 (Regalboden unter der Blende, Brücke, Kartondeckel vor den Paketen; hub: [x0, x1, z0, z1, Höhe,
  // Auslauf x, Auslauf z]), steht bei Satz 1 im Regalfach unter der Blende und bei Satz 2 und 3 auf dem Karton vor den Paketen, rechts hinter den Gebühren wieder hinunter.
  // free mit Höhe: Regal, Brücke und Karton sind kein Hindernis, die Pakete auf dem Deckel bzw. im Regal bleiben eins (Abstand clear); free ohne Höhe vor dem Regal:
  // dort klappen Pfosten und Brückenschürze bis z 2 vor, bevor der Punkt kommt; Gebührenstapel (Breitbild rechts vor dem Karton): der Punkt steigt 0,4 dahinter ab.
  // stW, rMin, a2 wie ausserdem: die Stationen ziehen den Lauf auf die Ebene; noGuide [3]: das Stück bis zur Lesestelle 3 (vom Regal zum Karton) gerade über die Brücke, ohne Umweg des Korridors
  faden: { stW: 150, rMin: 2.85, a2: .05, clear: .1, noGuide: [3], free: [[-4.05, 4.05, -1.35, .05, 1.45], [-4.1, 4.1, -.05, 2.1], [3.95, 5.5, .3, 1.1]], hub: [[-4.0, 4.0, -1.3, 0, 1.45, 1.6, 1.4]] },
  // Zeitplan (Regiebuch 3.3): Schild S1, Regal baut sich und Satz 1 S2, Gebühren wachsen, dann Satz 2 und 3 S3, Pakete fahren S4 (der Punkt wartet dabei auf dem Karton), Totale S5
  zeit: { halt: { 1: [60, 80], 2: [130, 200, 135], 3: [285, 500] }, b: [[0, 0], [20, .06], [60, .3], [80, .31], [130, .46], [135, .5], [200, .5], [240, .575], [280, .66], [380, .74], [500, .86], [560, 1]] },
  beats: [
    { zeigt: "ueberschrift", stop: 1 },
    { zeigt: "regal", stop: 2, fest: true, punkt: [-2.3, -.05] },
    { zeigt: "karton", stop: 3, fest: true, punkt: [2.3, -.05] }
  ]
};
