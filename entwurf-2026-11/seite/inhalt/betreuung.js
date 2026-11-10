// Alle sichtbaren Texte der Szene „betreuung“ (Szene 6, Betreuung und Absicherung), wörtlich aus TEXTE-ABNAHME-2026-11.md (Stand 10.11.2026).
// Hier steht nur Text als einfache Daten. Lage, Größe, Umbruch und Ablauf stehen in betreuung.js (Szene) und betreuung-schirm.js (Bildschirm); für Textänderungen muss Layoutcode nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Sätze stehen als EIN String; die Zeilen rechnet der Layoutcode je Format (Breitbild und hochkant) aus der verfügbaren Breite. Der Leistungssatz (leistung) ist damit an
//    genau dieser einen Stelle tauschbar (OFFEN in TEXTE-ABNAHME: Ablauf „Sicherung vor dem Update, danach Sichtprüfung“ von Erik nicht bestätigt).
//  - Wird ein Satz länger, wird der Druck höher: danach `node werkzeug/haltepunkte-pruefen.mjs alle betreuung` (Motiv im Bild) und die Kontaktbilder ansehen.
//  - Der Bildschirm zeigt drei Zustände als Text: das Schild „Update verfügbar“, das Fehlerbild im Stil von WordPress (ein Satz, wörtlich) und das Schild „Wiederhergestellt“ mit Haken.
//    Die Zeilen der Plugin-Liste sind Platzhalterbalken, keine erfundenen Plugin-Namen. `node werkzeug/inhalt-pruefen.mjs betreuung` prüft, dass nichts über die Fläche ragt.
//  - Keine Uhrzeiten, Daten, Firmennamen oder Zahlen erfinden. Die Belege (Schildchen) sind von Erik freigegeben: Gerwing seit 2023, Woodshed Studio und Dark Fortress seit 2018,
//    „und viele mehr“ ohne Zahl (TEXTE-ABNAHME, Szene 6). Die Bildschirmfotos der Schildchen stammen von den Live-Seiten (bilder/betreuung-bilder.js, Kopfkommentar dort).

export const TEXTE = {
  // Halt „titel“: Überschrift liegend auf dem Bogen, die Lettern stehen auf (Breitbild eine Zeile, hochkant zwei)
  titel: { d: ["Betreuung und Absicherung"], n: ["Betreuung und", "Absicherung"] },
  // Halt „titel“: Leistungssatz als Druck auf dem Bogen unter der Überschrift (OFFEN, siehe oben; hier tauschen)
  leistung: "Vor jedem Update sichere ich Ihre Seite, danach sehe ich nach, ob alles noch läuft. Hakt etwas, bringe ich es in Ordnung.",
  // Bildschirm (Breitbild im Halt „titel“, hochkant im eigenen Halt „update“): drei Zustände
  bildschirm: {
    schild: "Update verfügbar",
    fehler: "Es gab einen kritischen Fehler auf Ihrer Website.",
    heil: "Wiederhergestellt"
  },
  // Halt „uhr“: auf der Vorderseite der Tischuhr unter dem Zifferblatt
  uhr: "Wird in einem WordPress-Plugin eine Lücke bekannt, beginnen die ersten Angriffe oft noch am selben Tag. Warten ist riskant, blindes Aktualisieren auch.",
  // Halt „kalender“: auf dem Fuß des Aufstellkalenders, unter den umschlagenden Blättern
  kalender: "Deshalb steht Ihre Seite bei mir im Kalender. Sie müssen nicht daran denken.",
  // Kalenderblätter: Monatsnamen (Abkürzung, keine Jahreszahl), sie schlagen bei Halt „kalender“ Monat für Monat um; Wochentage im Raster
  monate: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun"],
  wochentage: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  // Halt „beleg“: Überschrift (Eyebrow), vier Schildchen (bild: Schlüssel in bilder/betreuung-bilder.js, null = ohne Bild), Satz davor
  beleg: {
    ueberschrift: "laufend betreut",
    schildchen: [
      { text: "Gerwing, seit 2023", bild: "gerwing" },
      { text: "Woodshed Studio, seit 2018", bild: "woodshed" },
      { text: "Dark Fortress, seit 2018", bild: "darkfortress" },
      { text: "und viele mehr", bild: null }
    ],
    satz: "Bei diesen Seiten fällt niemandem auf, dass jemand nachsieht. Genau so soll es sein."
  }
};

// Prüfung dieser Szene (werkzeug/inhalt-pruefen.mjs betreuung): der Bildschirm in allen Zuständen (vor dem Schild, Aufspringen, Balken, Fehlerbild, Wiederhergestellt):
// nichts ragt über die Fläche, Schild und Fehlerkasten bleiben in ihrem Feld. Dynamischer Import, damit betreuung-schirm.js diese Datei statisch laden kann.
export async function pruefen({ basis, pruefe, befund }) {
  const s = await import(basis + "betreuung-schirm.js");
  for (const z of s.PRUEFZUSTAENDE) {
    const L = s.listeLayout(z);
    pruefe(L, s.SCHIRM.W, s.SCHIRM.H, `Bildschirm Plugin-Liste, Zustand ${JSON.stringify(z)}`);
    for (const t of s.schildPruefen(z)) befund("Bildschirm Plugin-Liste", t);
  }
}
