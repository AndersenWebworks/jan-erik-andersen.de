// Alle sichtbaren Texte der beiden Bildschirme der Eröffnung: Posteingang auf dem Tablett, Karte auf dem Monitor.
// Hier steht nur Text als einfache Daten. Layout, Umbrüche und Größen berechnen posteingang.js und karte.js aus der Breite des Bildschirms; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (typografische Anführungszeichen „ “ und Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Nachrichten: Reihenfolge = Reihenfolge der Zeilen im Posteingang und der Klicks. Es sind genau drei (so viele Haltepunkte hat die Szene: tablett1 bis tablett3).
//  - Karte: neun Stationen entlang der Linie (Nummern 1 bis 9), je mit Name, zweiter Zeile und Ziel (Anker einer Szene). Kurze Namen: Jede Beschriftung muss hochkant neben ihre Nachbarn passen.
//  - Texte dürfen länger oder kürzer werden. Wird ein Text zu lang für seinen Platz (Betreff mehr als zwei Zeilen, Nachricht mit Antwort höher als der Lesebereich, Kernsatz höher als die Seite,
//    Beschriftungen der Karte, die sich berühren oder über den Rand ragen), schneidet nichts still ab: Es erscheint eine Warnung „[inhalt] …“ in der Konsole, und
//    `node werkzeug/inhalt-pruefen.mjs` nennt jeden Befund (beide Formate, alle Zustände). Dann kürzen.
//  - Hochkant (Handy) ist der Bildschirm eigens gestaltet (hochkant stehender Monitor, Linie als U mit zwei Spalten, Namen rechts neben den Stationen, ohne zweite Zeile und Hinweis; Tablett mit feinerer Schrift), jede Schrift im Bild mindestens 15 px.
//  - Keine Uhrzeiten, Daten, Firmennamen oder Zahlen erfinden (Regel für Mockups, SZENENBAU.md Abschnitt 6).
import { TEXTE } from "../mockup.js";

export const POSTEINGANG = {
  titel: "Posteingang",
  neu: "neu",                              // „3 neu“ (Zahl der ungelesenen Nachrichten steht davor)
  alleGelesen: "Alles gelesen",
  keine: "Keine Nachricht geöffnet",
  von: "Von",
  nachrichten: [
    {
      von: "Agentur",
      betreff: "Entwickler für Shopprojekt gesucht",
      text: "Unser Team ist ausgelastet, und der Kunde will im Frühjahr live gehen. Können Sie die Shoplogik und die Anbindung an die Warenwirtschaft übernehmen?",
      antwort: "Gern. Ich steige als Entwickler in Ihr Projekt ein."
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

// Karte auf dem Monitor (04.11.2026): Der Bildschirm zeigt eine Website im Browser: schmale Browserleiste mit der Adresse, Kopfzeile wie auf der echten Seite (Wortmarke links, rechts „Übersicht“ und „Kontakt“),
// Überschrift und darunter der Linienplan im U-Bahn-Stil als Seiteninhalt. Eine rote Linie läuft in Leserichtung durch die Stationen. Start ist die Eröffnung („Sie sind hier“),
// danach neun Stationen, die letzte (Kontakt) ist die Endstation. Reihenfolge = Reihenfolge der Nummern 1 bis 9 und der Tabulatorfolge der Links.
// name = kräftige Zeile, zeile = gedämpfte Zeile darunter (nur im Breitbild; hochkant entfällt sie, die Namen nicht). ziel = Anker der Szene in kern.js (ANCH); der Klick springt über data-scene.
export const KARTE = {
  adresse: "jan-erik-andersen.de",                 // Adresszeile der Browserleiste
  wortmarke: { vor: "JAN-ERIK", name: "Andersen" },
  titel: "Übersicht",                              // Überschrift der Seite und aktiver Punkt der Kopfzeile
  kopfLinks: ["Übersicht", "Kontakt"],             // rechts in der Kopfzeile (nur Anzeige, die Stationen sind die Links)
  start: { name: "Eröffnung", hier: "Sie sind hier" },
  stationen: [
    // „Neue Website“ hat noch keine Szene: Ziel vorläufig die erste Szene nach der Eröffnung auf dem linearen Weg (gerwing); tauschen, sobald es die Szene gibt
    { name: "Neue Website", zeile: "Von Konzept bis Livegang", ziel: "gerwing" },
    { name: "Migration", zeile: "Inhalte und Adressen ziehen mit", ziel: "modernisierung" },
    { name: "Shops", zeile: "Gerwing", ziel: "gerwing" },
    { name: "Schnittstellen", zeile: "WBG", ziel: "schnittstellen" },
    { name: "Betreuung", zeile: "Laufend aktuell", ziel: "betreuung" },
    { name: "Gestaltung", zeile: "Erscheinungsbild und Oberflächen", ziel: "gestaltung" },
    { name: "Werdegang", zeile: "Stationen und Referenzen", ziel: "werdegang" },
    { name: "Zusammenarbeit", zeile: "So läuft ein Projekt", ziel: "agenturen" },
    { name: "Kontakt", zeile: "Mail, Telefon, LinkedIn", ziel: "kontakt" }
  ],
  hinweis: "Station wählen oder weiterscrollen"      // nur Breitbild (hochkant ist die Karte kürzer: weniger gleichzeitig im Bild)
};
