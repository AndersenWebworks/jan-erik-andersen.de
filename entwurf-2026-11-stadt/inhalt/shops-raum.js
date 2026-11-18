// Texte der Raumfassung der Szene „shops“ (Szene 3, Shops, Beleg Gerwing; shops-raum.js, shops-raum-masse.js). Wortlaut: TEXTE-ABNAHME-2026-11.md, Abschnitt „Szene 3 · Shops (Beleg Gerwing)“;
// Lieferschein (Titel, Hinweis, Zeilen, Werte) unverändert aus inhalt/shops.js (Beispielwerte, keine Gerwing-Zahlen). Eigene Datei ohne Abhängigkeiten: inhalt/shops.js lädt shops-schirme.js und damit
// raumtext.js und bildschirm.js, die in Node (Rezept, Rechenskripte der Karte) nicht laufen; shops-raum-masse.js braucht die Texte aber dort.
export const TEXTE = {
  wand: {
    kennzeile: "Gerwing · Onlineshop · seit 2023",
    titel: "Pflaster nach Fläche bestellen",
    text: "Ein Shop soll so verkaufen, wie Ihre Kunden einkaufen. Für Gerwing habe ich 2023 einen gebaut, in dem man Pflastersteine, Terrassenplatten und Mauersteine nach Fläche bestellt, so wie man sie braucht."
  },
  laptop: "Ihre Kunden tippen ein, wie viele Quadratmeter sie brauchen. Der Shop rechnet das in ganze Steine um, auf Wunsch gleich mit Verschnitt. Ein Standardformular kann das nicht.",
  palette: "Der Shop kennt das Gewicht der Steine und die Postleitzahl und nennt die Fracht, bevor jemand bestellt.",
  hallen: "Die Bestellung geht an den nächsten Händler, und wer lieber selbst vorbeifährt, findet ihn über die Händlersuche. Sie verkaufen etwas, das in kein Standardformular passt? Dafür baue ich Ihnen den Shop.",
  lieferschein: {
    titel: "Lieferschein", hinweis: "Beispiel",
    zeilen: [
      { l: "Fläche", v: "24 m²" },
      { l: "ganze Steine", v: "672 Stück", n: "inkl. 5 % Verschnitt" },
      { l: "Gewicht", v: "3.494 kg", n: "672 × 5,2 kg" },
      { l: "Fracht nach PLZ 19395", v: "3 Paletten" },
      { l: "an Händler", chk: true },
      { l: "geliefert", chk: true }
    ]
  }
};
// Bildschirmfotos des Shops (Bestand): Produktseite am Desktop und dieselbe Seite am Handy
export const BILD = { laptop: "bilder/shops-laptop.jpg", handy: "bilder/shops-handy.jpg" };
