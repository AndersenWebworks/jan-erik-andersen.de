// Alle sichtbaren Texte der beiden Bildschirme der Eröffnung: Posteingang auf dem Tablett, Website auf dem Monitor.
// Hier steht nur Text als einfache Daten. Layout, Umbrüche und Größen berechnen posteingang.js und webseite.js aus der Breite des Bildschirms; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (typografische Anführungszeichen „ “ und Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Nachrichten: Reihenfolge = Reihenfolge der Zeilen im Posteingang und der Klicks. Es sind genau drei (so viele Haltepunkte hat die Szene: tablett1 bis tablett3).
//  - Karten der Website: genau drei, Reihenfolge von links nach rechts; die zweite Karte (Index 1) bekommt am Ende den Zeiger.
//  - Texte dürfen länger oder kürzer werden. Wird ein Text zu lang für seinen Platz (Betreff mehr als zwei Zeilen, Nachricht mit Antwort höher als der Lesebereich, Kernsatz höher als die Seite,
//    Menü breiter als die Kopfzeile, Kartentitel breiter als die Karte), schneidet nichts still ab: Es erscheint eine Warnung „[inhalt] …“ in der Konsole, und
//    `node werkzeug/inhalt-pruefen.mjs` nennt jeden Befund (beide Formate, alle Zustände). Dann kürzen.
//  - Hochkant (Handy) ist der Monitor eine Desktopseite mit großer Schrift und weniger Text (jede Schrift im Bild mindestens 15 px): Was dort weggelassen wird, steht unten unter `hochkant`.
//  - Keine Uhrzeiten, Daten, Firmennamen oder Zahlen erfinden (Regel für Mockups, SZENENBAU.md Abschnitt 6).
import { TEXTE } from "../mockup.js";

export const POSTEINGANG = {
  titel: "Posteingang",
  neu: "neu",                              // „3 neu“ (Zahl der ungelesenen Nachrichten steht davor)
  alleGelesen: "Alles gelesen",
  keine: "Keine Nachricht geöffnet",
  von: "Von",
  antwort: "Ihre Antwort",
  nachrichten: [
    {
      von: "Agentur",
      betreff: "Entwickler für Shopprojekt gesucht",
      text: "Unser Team ist ausgelastet, und der Kunde will im Frühjahr live gehen. Kannst du die Shoplogik und die Anbindung an die Warenwirtschaft übernehmen?",
      antwort: "Gern. Ich steige als Entwickler in euer Projekt ein."
    },
    {
      von: "Unternehmen",
      betreff: "Unsere Website ist in die Jahre gekommen",
      text: "Die Inhalte sollen bleiben, und bei Google soll nichts verloren gehen. Wer kümmert sich danach darum?",
      antwort: "Ich bringe sie auf den heutigen Stand und betreue sie danach weiter."
    },
    {
      von: "Team",
      betreff: "Verstärkung für unser Webteam",
      text: "Wir suchen jemanden remote, ein paar Tage die Woche, für die nächsten Monate.",
      antwort: "Gern. Ab wann brauchen Sie mich?"
    }
  ]
};

export const WEBSEITE = {
  wortmarke: { vor: "JAN-ERIK", name: "Andersen" },
  ort: TEXTE.ort,
  menu: ["Leistungen", "Projekte", "Werdegang", "Kontakt"],      // der Zeiger fährt zum ersten Punkt
  kopfknopf: "Erstgespräch",
  knopf: "Erstgespräch vereinbaren",
  kern: TEXTE.kern,
  portrait: { name: "Jan-Erik Andersen", zeile: "Webentwickler" },
  karten: [
    { titel: "Shops", text: "WooCommerce-Shops für Produkte, die in kein Standardformular passen." },
    { titel: "Schnittstellen", text: "Anbindung an CRM, ERP und Warenwirtschaft." },
    { titel: "Betreuung", text: "Ich halte Ihre Seite aktuell und sehe regelmäßig nach, ob sie sauber läuft." }
  ],
  // Hochkant ist der Monitor am Handy nur rund 345 px breit, die Seite also eine Desktopseite mit großer Schrift. Weggelassen wird, was dort unter 15 px fiele:
  // die Ortszeile, der Knopf in der Kopfzeile, der Name am Portrait (es bleibt die Zeile darunter) und der Text der Karten (es bleiben die Titel). Einstellbar ist hier nur das Menü.
  hochkant: {
    menu: ["Leistungen", "Kontakt"]       // weniger Menüpunkte (der erste bekommt den Zeiger)
  }
};
