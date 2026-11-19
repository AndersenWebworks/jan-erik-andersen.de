// Daten der Szene „Shops“ (Beleg Gerwing), die die Modelle brauchen: der Lieferschein (Titel, Hinweis, Zeilen, Werte). Wortlaut unverändert aus entwurf-2026-11/seite/inhalt/shops-raum.js
// (= inhalt/shops.js, abgenommene Fassung TEXTE-ABNAHME-2026-11.md, Szene 3). Die Werte sind Beispiele, keine Gerwing-Zahlen; der Lieferschein trägt darum „Beispiel“.
// Die Lesetexte (Überschrift, Zeile, Satz der Wand, Sätze der Halte laptop, palette, hallen, Zahlenpaare aus dem Lieferschein) stehen als HTML in index.html, Abschnitt #shops.
export const LIEFERSCHEIN = {
  titel: "Lieferschein", hinweis: "Beispiel",
  zeilen: [
    { l: "Fläche", v: "24 m²" },
    { l: "ganze Steine", v: "672 Stück", n: "inkl. 5 % Verschnitt" },
    { l: "Gewicht", v: "3.494 kg", n: "672 × 5,2 kg" },
    { l: "Fracht nach PLZ 19395", v: "3 Paletten" },
    { l: "an Händler", chk: true },
    { l: "geliefert", chk: true }
  ]
};
