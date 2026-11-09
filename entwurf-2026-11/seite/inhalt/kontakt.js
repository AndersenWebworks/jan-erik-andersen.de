// Alle sichtbaren Texte der Szene „kontakt“ (Szene 9, Endstation; Drehbuch konzept/drehbuecher/9-kontakt.md): die Kontaktkarte auf der Tafel.
// Hier steht nur Text als einfache Daten. Lage und Größen rechnen kontakt.js (Überschrift als Druck im Modell, Schlusspunkt = der rote Punkt) und kontakt-karte.js (Satz und Kontaktwege als scharfes HTML
// am Halt, unterwegs als Textur) aus kontakt-mass.js; für eine Textänderung muss kein Layoutcode angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Die Daten stehen wörtlich wie in Kopfzeile, Kontaktblatt und Fußzeile (index.html). Wer Mail, Telefon oder LinkedIn ändert, ändert sie dort mit, auch das `href` (mailto:, tel:, https:).
//  - `kopf`: die zwei Zeilen der Überschrift; die zweite steht kursiv, der rote Schlusspunkt dahinter ist der Punkt der Seite (kein Zeichen im Text).
//  - `satz`: Satz unter der Überschrift (Halt 9.1). PFLEGESATZ, vor dem Livegang prüfen: „Derzeit habe ich Kapazität frei“ gilt nur, solange Erik Kapazität hat (Drehbuch, offener Punkt 1).
//  - `wege`: die Kontaktwege (Halt 9.2), je Art, Wert und Ziel des Links; `ort` steht als vierte Zeile darunter (kein Link).
//  - Zu lange Texte schneiden nicht still ab: `node werkzeug/inhalt-pruefen.mjs kontakt` meldet jeden Befund (beide Formate). Dann kürzen.
//  - Keine Uhrzeiten, Zahlen, Firmennamen oder Zusagen erfinden (SZENENBAU.md, Abschnitt 6); keine Antwortzeit versprechen (Drehbuch, offener Punkt 4).
export const TEXTE = {
  kopf: ["Schreiben Sie mir,", "worum es geht"],
  satz: "Derzeit habe ich Kapazität frei, Konditionen nenne ich Ihnen auf Anfrage.",
  wege: [
    { art: "Mail", wert: "mail@andersen-webworks.de", href: "mailto:mail@andersen-webworks.de" },
    { art: "Telefon", wert: "+49 38733 270015", href: "tel:+4938733270015" },
    { art: "LinkedIn", wert: "andersen-erik", href: "https://www.linkedin.com/in/andersen-erik/" }
  ],
  ort: "Ich sitze im Raum Plau am See."
};

// Prüfung (werkzeug/inhalt-pruefen.mjs kontakt): Satz und Kontaktwege in beiden Formaten (Umbruch, Breite, Überlauf, Tippflächen, Mindestschrift im Bild), Überschrift gegen ihre Spalte
// (Schrift der Marke, Newsreader N4 aufrecht 380 und kursiv 340, wie der Druck im Modell). Dynamischer Import: kontakt-karte.js lädt diese Datei statisch (kein Zyklus).
export async function pruefen({ basis, pruefe, formate }) {
  const ka = await import(basis + "kontakt-karte.js");
  for (const f of formate) {
    ka.kartePruefen(f);
    const S = ka.FLAECHEN[f];
    for (const k of Object.keys(S)) for (const z of ka.zustaende(k)) pruefe(ka.layout(k, z, f), S[k].W, S[k].H, `Überlauf ${k} ${f === "d" ? "quer" : "hochkant"}`);
  }
  await ka.kopfPruefen(formate, basis);
}
