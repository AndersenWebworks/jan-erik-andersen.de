// Alle sichtbaren Texte der beiden Bildschirme der Eröffnung: Posteingang auf dem Tablett, Karte auf dem Monitor.
// Hier steht nur Text als einfache Daten. Layout, Umbrüche und Größen berechnen posteingang.js und karte.js aus der Breite des Bildschirms; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (typografische Anführungszeichen „ “ und Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Nachrichten: Reihenfolge = Reihenfolge der Zeilen im Posteingang und der Klicks. Es sind genau drei (so viele Haltepunkte hat die Szene: tablett1 bis tablett3).
//  - Karte: acht Stationen im Ring (Reihenfolge im Uhrzeigersinn ab oben), je mit Beschriftung und Ziel (Anker einer Szene). Kurze Namen: Jede Beschriftung muss hochkant neben ihre Nachbarn passen.
//  - Texte dürfen länger oder kürzer werden. Wird ein Text zu lang für seinen Platz (Betreff mehr als zwei Zeilen, Nachricht mit Antwort höher als der Lesebereich, Kernsatz höher als die Seite,
//    Beschriftungen der Karte, die sich berühren oder über den Rand ragen), schneidet nichts still ab: Es erscheint eine Warnung „[inhalt] …“ in der Konsole, und
//    `node werkzeug/inhalt-pruefen.mjs` nennt jeden Befund (beide Formate, alle Zustände). Dann kürzen.
//  - Hochkant (Handy) ist die Karte dieselbe Zeichnung mit größerer Schrift (jede Schrift im Bild mindestens 15 px).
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

// Karte auf dem Monitor (Drehbuch Netz, 04.11.2026): Netzplan im Tron-Raster. Der Tisch der Eröffnung ist die Station „Start“ in der Mitte, um ihn liegt ein Ring mit acht Stationen,
// vier Speichen führen zu den Seitenmitten des Rings. Reihenfolge = Reihenfolge im Ring im Uhrzeigersinn ab oben (12 Uhr); beim Taborder der Links gilt dieselbe Reihenfolge.
// ziel = Anker der Szene in kern.js (ANCH: Name der Szene bzw. Sprungziel); der Klick springt über data-scene.
export const KARTE = {
  wortmarke: { vor: "JAN-ERIK", name: "Andersen" },
  start: { name: "Start", hier: "Sie sind hier" },
  stationen: [
    { name: "Shops", ziel: "gerwing" },
    { name: "Schnittstellen", ziel: "schnittstellen" },
    { name: "Modernisierung", ziel: "modernisierung" },
    { name: "Betreuung", ziel: "betreuung" },
    { name: "Gestaltung", ziel: "gestaltung" },
    { name: "Werdegang", ziel: "werdegang" },
    { name: "Zusammenarbeit", ziel: "agenturen" },
    { name: "Kontakt", ziel: "kontakt" }
  ],
  hinweis: "Station wählen oder weiterscrollen"
};
