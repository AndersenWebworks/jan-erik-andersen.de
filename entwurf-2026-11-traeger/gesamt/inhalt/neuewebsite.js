// Daten der Szene „Neue Website“, die die Modelle brauchen: je Projekt Gerät, Bildschirmfoto und Adresse (Bildschirm von bildschirm.js). Wortlaut aus entwurf-2026-11/seite/inhalt/neuewebsite.js
// (abgenommene Fassung TEXTE-ABNAHME-2026-11.md, Szene 1). Die Lesetexte (Überschrift, Leistungssatz, Satz je Projekt) stehen als HTML in index.html, Abschnitt #neue-website.
// Bildschirmfotos: die verkleinerten Fassungen aus entwurf-2026-11-einfach/bilder/ (Monitor 1600 × 1000, Laptop 1400 × 875, Handy 600 × 1300); die Geräte stehen auf der Seite kleiner als in der 3D-Welt.
// Reihenfolge = Reihenfolge der Geräte (Monitor, Laptop, Handy) und der Texte (data-halt onkologie, soundhealing, baeckerei).
export const PROJEKTE = [
  { id: "onkologie", titel: "Onkologie Laatzen", geraet: "monitor", url: "https://onkolaatzen.de/", adresse: "onkolaatzen.de", bild: "bilder/projekt-onkologie.webp" },
  { id: "soundhealing", titel: "Soundhealing Hamburg", geraet: "laptop", url: "https://soundhealing-hamburg.de/", adresse: "soundhealing-hamburg.de", bild: "bilder/projekt-soundhealing.webp" },
  { id: "baeckerei", titel: "Bäckerei Behrens", geraet: "handy", url: "https://baeckerei-behrens-plau.de/", adresse: "baeckerei-behrens-plau.de", bild: "bilder/projekt-baeckerei.webp" }
];
// Beschriftung der Links für Hilfstechnik (Bildschirm)
export const LINK_LABEL = p => `${p.titel}: ${p.adresse} öffnen (neuer Tab)`;
