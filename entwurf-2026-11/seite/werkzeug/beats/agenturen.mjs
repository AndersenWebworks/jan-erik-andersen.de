// Beats der Szene „agenturen“ (Zusammenarbeit): (1) Titel am Boden, (2) bis (4) die drei Spalten der Tafel (Erledigt, In Arbeit, Als Nächstes), die Karten tragen die Sätze. Der Punkt läuft auf der Route aus stationen.js vor dem Teamtisch, bleibt dort aber weit vor der Tafel: bei den Spalten darf er aus dem Bild laufen (ohnePunkt), damit die Spalte groß im Bild steht.
// Maße: Szenenkoordinaten aus `node werkzeug/zeige.mjs agenturen d` (Tisch x 12,6 bis 21,4, z −1,3 bis 1,3, Platte y 1,25; Tafel bei z −2,7, Spaltenmitten x 14,45 / 17 / 19,55).
const spalte = cx => ({ box: [[cx - 1.4, 2.5, -2.8], [cx + 1.4, 6.4, -2.6]], text: .105 });
// kontakt: Kontaktkarte rechts auf der Tafel (abschluss.js, gemessen: x 21,28 bis 23,82, y 3,66 bis 5,45; Schlusspunkt bei x 22,97, y 4,63)
const M = { titel: { box: [[14, -.2, 4.8], [20, 1.0, 5.0]] }, erledigt: spalte(14.45), inarbeit: spalte(17), naechstes: spalte(19.55), kontakt: { box: [[21.2, 3.6, -2.8], [23.9, 5.5, -2.6]], text: .11 } };
export default {
  szene: "agenturen",
  motive: { d: M, n: M },
  blick: { az: 0, el: 12 },
  // Punkt im Motiv (27.10.2026): er steigt vorn auf den Teamtisch (hub: Platte y 1,25) und läuft auf dem vorderen Streifen (z 1,12, vor Tasse, Maus und Tastatur) unter den
  // drei Spalten entlang, rechts wieder hinunter. free mit Höhe: Platte, Beine, Zarge sind kein Hindernis, die Schreibtischdinge bleiben eins; free um den Tisch: dort
  // klappen Beine und Zarge vor und zur Seite, bevor der Punkt kommt. An den Spalten weiter ohnePunkt: mit dem Punkt im Bild fiele die Schrift im Breitbild von 18,7 auf 11,6 px.
  faden: { stW: 150, rMin: 2.85, a2: .05, clear: .1, noGuide: [3, 4], free: [[12.55, 21.45, -1.35, 1.35, 1.25], [11.3, 22.7, -1.4, 2.7]], hub: [[12.6, 21.4, -1.3, 1.3, 1.25, 1.6, 1.4]] },
  // weg: links und rechts neben dem Tisch auf der Bahn, so steigt der Lauf längs über die Tischenden auf und ab (schräg angelaufen schwingt die Kurve auf der Bahn nach)
  // (die Wegpunkte ersetzen die aus stationen.js: Eingang links vorn [11,6, 5], Ausgang rechts hinten [24,6, 2], [24,6, −9] bleiben dabei)
  // Ende (27.10.2026, Kontaktkarte): nach der letzten Spalte rechts vom Tisch hinunter und vor die Tafel, dort klettert der Punkt am rechten Rand hoch auf die Karte (dotEnd in abschluss.js)
  weg: [[11.6, 5, 1, 2], [10.8, 1.12, 1, 30], [23.2, 1.12, 4, 30], [24.6, .2, 4, 2]],
  // Zeitplan (Regiebuch 3.11): Titel Z1, Tafel Z2 (Überblick), Spalten Z3 bis Z5 (Karten nacheinander), Kontaktkarte Z7 (der Punkt sitzt ab 590 vh als Schlusspunkt)
  zeit: { halt: { 1: [40, 70], 2: [170, 240], 3: [260, 400], 4: [420, 510] } },
  beats: [
    { zeigt: "titel", stop: 1 },
    // Fokus (27.10.2026): Überschriften und Sätze aller drei Spalten erscheinen innerhalb von b .52–.59 (Lage aus werkzeug/fokus.mjs, u .248–.31): Überblick über die Tafel bis kurz vor die Lesestelle Erledigt (u von Hand: b steht dort fast still, .59 fiele erst ans Ende des Lesefensters), danach Spalte für Spalte
    { zeigt: ["erledigt", "inarbeit", "naechstes"], bei: .55, halb: .01, ab: .515, bis: .58, nur: "d", halten: true, ohnePunkt: true, vorlauf: false },   // hochkant nicht: drei Spalten nebeneinander, Schrift unter 8 px
    { zeigt: "erledigt", stop: 2, fest: true, punkt: [14.45, 1.12], ohnePunkt: true },
    { zeigt: "inarbeit", stop: 3, fest: true, punkt: [17, 1.12], ohnePunkt: true },
    { zeigt: "naechstes", stop: 4, fest: true, punkt: [19.55, 1.12], ohnePunkt: true },
    // Endbild: Kontaktkarte, der Punkt klettert hinein und setzt sich hinter „geht“ (erreicht ihn 160 vh vor dem Ende, u ≈ .79); bleibt bis zum Seitenende
    { zeigt: "kontakt", u: { d: [.74, 1], n: [.75, 1] }, halten: true, ohnePunkt: true, vorlauf: false }
  ]
};
