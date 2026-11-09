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
  kopfLinks: ["Übersicht", "Kontakt"],             // rechts in der Kopfzeile (Links, Ziele in kopfZiele)
  start: { name: "Eröffnung", hier: "Sie sind hier" },
  stationen: [
    // Reihenfolge des Bogens „Leben einer Website“ (konzept/GESAMTDREHBUCH.md, Abschnitt 3); ziel = Name der Szene in folge.js
    { name: "Neue Website", zeile: "Von Konzept bis Livegang", ziel: "neuewebsite" },
    { name: "Migration", zeile: "Inhalte und Adressen ziehen mit", ziel: "migration" },
    { name: "Shops", zeile: "Gerwing", ziel: "shops" },
    { name: "Schnittstellen", zeile: "WBG", ziel: "schnittstellen" },
    { name: "Gestaltung", zeile: "Erscheinungsbild und Oberflächen", ziel: "gestaltung" },
    { name: "Betreuung", zeile: "Laufend aktuell", ziel: "betreuung" },
    { name: "Werdegang", zeile: "Stationen und Referenzen", ziel: "werdegang" },
    { name: "Zusammenarbeit", zeile: "So läuft ein Projekt", ziel: "zusammenarbeit" },
    { name: "Kontakt", zeile: "Mail, Telefon, LinkedIn", ziel: "kontakt" }
  ],
  // Die beiden Seiten in der Kopfzeile des Monitors sind echte Links (karte.js): Ziel ist der Halt „karte“ dieser Szene (Übersicht) bzw. die Szene Kontakt
  kopfZiele: [{ href: "#s=uebersicht", scene: "karte" }, { href: "#s=kontakt", scene: "kontakt" }],
  hinweis: "Station wählen oder weiterscrollen"      // nur Breitbild (hochkant ist die Karte kürzer: weniger gleichzeitig im Bild)
};

// Prüfung dieser Szene (werkzeug/inhalt-pruefen.mjs eroeffnung, auch ohne Angabe): Posteingang und Karte, Breitbild und hochkant, jeder Zustand (alle drei Nachrichten mit Antwort, Karte ohne, halb und
// ganz gezeichnete Linie): Textlängen, Berührungen, Trefferflächen (karte.js, posteingang.js) und Überlauf der Bildschirmfläche. Dynamische Importe, damit karte.js und posteingang.js diese Datei weiter
// statisch laden können (kein Zyklus).
export async function pruefen({ basis, pruefe, formate }) {
  const pe = await import(basis + "posteingang.js"), ka = await import(basis + "karte.js");
  for (const f of formate) { pe.posteingangPruefen(f); ka.kartePruefen(f); }
  for (const f of formate) {
    const P = pe.POST[f], wo = `Überlauf Posteingang ${f === "d" ? "quer" : "hochkant"}`;
    for (const sel of [-1, 0, 1, 2]) for (const sc of [0, 1]) for (const hover of [-1, 0, 1, 2]) {
      pruefe(pe.posteingangLayout({ sel, auf: 1, ant: 1, scroll: sc, leiste: sel >= 0 ? 1 : 0, gelesen: [false, true, false], hover, cur: { x: 0, y: 0, o: 0, klick: 0 } }, f), P.W, P.H, `${wo}, Nachricht ${sel + 1}, scroll ${sc}`);
    }
    const Wb = ka.KART[f];
    for (const lauf of [0, .5, 1]) pruefe(ka.karteLayout({ lauf }, f), Wb.W, Wb.H, `Überlauf Karte ${f === "d" ? "quer" : "hochkant"}, Linie ${lauf}`);
  }
}
