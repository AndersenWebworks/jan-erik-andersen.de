// Texte der Probe. Wortlaut unverändert aus entwurf-2026-11/seite/inhalt/eroeffnung.js und inhalt/neuewebsite.js.
// Keine Uhrzeiten, Daten, Firmennamen oder Zahlen erfinden.

export const POST = {
  titel: "Posteingang",
  von: "Von",
  absender: "Unternehmen",
  betreff: "Unsere Website ist in die Jahre gekommen",
  text: "Die Texte sollen bleiben, und bei Google darf nichts verloren gehen. Und wer kümmert sich danach?",
  antwort: "Ich bringe sie auf den heutigen Stand und kümmere mich auch danach."
};

export const HAUS1_TEXT = {
  name: "Neue Website",
  zeile: "Von der ersten Idee bis zum Livegang",
  saetze: [
    "Sie erzählen mir, was Sie vorhaben, und am Ende steht Ihre Website im Netz.",
    "Alles dazwischen mache ich selbst:",
    "Danach bin ich weiter für Sie da."
  ],
  gewerke: ["Konzept,", "Gestaltung,", "Technik,", "Text."]
};

export const PROJEKTE = [
  { id: "onkologie", titel: ["Onkologie", "Laatzen"], geraet: "monitor",
    satz: "Eine Praxis für Hämatologie und Onkologie braucht eine ruhige, klare Seite. In Laatzen habe ich sie gebaut, und ich betreue sie bis heute.",
    url: "https://onkolaatzen.de/", adresse: "onkolaatzen.de", bild: "bilder/neuewebsite-onkologie.webp" },
  { id: "soundhealing", titel: ["Soundhealing", "Hamburg"], geraet: "laptop",
    satz: "Wer mit Klang arbeitet, braucht eine Seite mit Ruhe darin und einen Shop, der einfach funktioniert. Beides habe ich für Mindblossom und Soundhealing Hamburg gebaut und betreue es.",
    url: "https://soundhealing-hamburg.de/", adresse: "soundhealing-hamburg.de", bild: "bilder/neuewebsite-soundhealing.webp" },
  { id: "baeckerei", titel: ["Bäckerei", "Behrens"], geraet: "handy",
    satz: "Die Bäckerei Behrens ist bei mir um die Ecke, in Plau am See. Die neue Website habe ich gebaut.",
    url: "https://baeckerei-behrens-plau.de/", adresse: "baeckerei-behrens-plau.de", bild: "bilder/neuewebsite-baeckerei.webp" }
];

export const LINK_LABEL = p => `${p.titel.join(" ")}: ${p.adresse} öffnen (neuer Tab)`;

export const HAUS2_TEXT = { name: "Migration", zeile: "Alles zieht mit um" };
