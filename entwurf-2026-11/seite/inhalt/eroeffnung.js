// Alle sichtbaren Texte der beiden Bildschirme der Eröffnung: Posteingang auf dem Tablett, Karte (Übersicht) auf dem Monitor. Wortlaut: TEXTE-ABNAHME-2026-11.md, Szene 0 (Stand 10.11.2026).
// Hier steht nur Text als einfache Daten. Layout, Umbrüche und Größen berechnen posteingang.js und karte.js aus der Breite des Bildschirms; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (typografische Anführungszeichen „ “ und Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Nachrichten: Reihenfolge = Reihenfolge der Zeilen im Posteingang und der Klicks. Es sind genau drei (so viele Haltepunkte hat die Szene: tablett1 bis tablett3).
//  - Karte: neun Stationen entlang der Linie (Nummern 1 bis 9), je mit Name, zweiter Zeile und Ziel (Anker einer Szene). Die Namen sind die Kurznamen der Szenen (folge.js, `short`): Karte, Kopfzeile und
//    Fortschrittsbalken nennen jede Szene gleich. Breitbild bricht die zweite Zeile bei Bedarf in zwei Zeilen um; hochkant entfällt sie.
//  - Texte dürfen länger oder kürzer werden. Wird ein Text zu lang für seinen Platz (Betreff mehr als zwei Zeilen, Nachricht mit Antwort höher als der Lesebereich, Beschriftungen der Karte, die sich berühren
//    oder über den Rand ragen), schneidet nichts still ab: Es erscheint eine Warnung „[inhalt] …“ in der Konsole, und `node werkzeug/inhalt-pruefen.mjs` nennt jeden Befund (beide Formate, alle Zustände). Dann kürzen.
//  - Hochkant (Handy) ist der Bildschirm eigens gestaltet (hochkant stehender Monitor, Linie als U mit zwei Spalten, Namen rechts neben den Stationen, ohne zweite Zeile und Hinweis; Tablett mit feinerer Schrift), jede Schrift im Bild mindestens 15 px.
//  - Keine Uhrzeiten, Daten, Firmennamen oder Zahlen erfinden (Regel für Mockups, SZENENBAU.md Abschnitt 6).

export const POSTEINGANG = {
  titel: "Posteingang",
  neu: "neu",                              // „3 neu“ (Zahl der ungelesenen Nachrichten steht davor)
  alleGelesen: "Alles gelesen",
  keine: "Keine Nachricht geöffnet",
  von: "Von",
  nachrichten: [
    {
      von: "Agentur",
      betreff: "Shopprojekt: wir brauchen Verstärkung",
      text: "Unser Team ist voll ausgelastet, und der Kunde will im Frühjahr live gehen. Der Shop muss sich außerdem mit der Warenwirtschaft verstehen. Können Sie das übernehmen?",
      antwort: "Gern. Ich steige bei Ihnen ein."
    },
    {
      von: "Unternehmen",
      betreff: "Unsere Website ist in die Jahre gekommen",
      text: "Die Texte sollen bleiben, und bei Google darf nichts verloren gehen. Und wer kümmert sich danach?",
      antwort: "Ich bringe sie auf den heutigen Stand und kümmere mich auch danach."
    },
    {
      von: "Team",
      betreff: "Hilfe im Webteam gesucht",
      text: "Wir suchen jemanden, der ein paar Tage die Woche mitzieht, remote, für die nächsten Monate.",
      antwort: "Gern. Ab wann soll ich anfangen?"
    }
  ]
};

// Karte auf dem Monitor (04.11.2026, neu gefasst 10.11.2026, Erik: „so als gäbe es in meiner alten Webseite das neue Menü“): Der Monitor zeigt die bisherige jan-erik-andersen.de im Browser, und auf ihr steht
// als Seite die Übersicht dieser 3D-Seite: schmale Browserleiste mit der Adresse, darunter die Kopfzeile der bisherigen Website (ihre Wortmarke, ihr Hauptmenü; beides in ihrer Schrift und Farbe, karte.js),
// dann die Überschrift „Übersicht“ und der Linienplan als Seiteninhalt. Eine rote Linie läuft in Leserichtung durch die Stationen. Start ist die Eröffnung („Sie sind hier“), danach neun Stationen, die letzte
// (Kontakt) ist die Endstation und steht im Breitbild wieder unter dem Start (die Seite endet in der Schleife am Anfang). Reihenfolge = Reihenfolge der Nummern 1 bis 9 und der Tabulatorfolge der Links.
// name = kräftige Zeile, zeile = gedämpfte Zeile darunter (nur im Breitbild). ziel = Name der Szene (folge.js); der Klick springt über data-scene.
export const KARTE = {
  adresse: "jan-erik-andersen.de",                 // Adresszeile der Browserleiste
  titel: "Übersicht",                              // Überschrift der Seite
  start: { name: "Eröffnung", hier: "Sie sind hier" },
  stationen: [
    // Reihenfolge des Bogens „Leben einer Website“ (konzept/GESAMTDREHBUCH.md, Abschnitt 3); ziel = Name der Szene in folge.js; zweite Zeilen: TEXTE-ABNAHME-2026-11.md, Halt karte
    { name: "Neue Website", zeile: "Von der ersten Idee bis zum Livegang", ziel: "neuewebsite" },
    { name: "Migration", zeile: "Alles zieht mit um", ziel: "migration" },
    { name: "Shops", zeile: "Wenn Standard nicht reicht", ziel: "shops" },
    { name: "Schnittstellen", zeile: "Systeme, die miteinander reden", ziel: "schnittstellen" },
    { name: "Gestaltung", zeile: "Entwurf und Bau aus einer Hand", ziel: "gestaltung" },
    { name: "Betreuung", zeile: "Damit alles weiterläuft", ziel: "betreuung" },
    { name: "Werdegang", zeile: "Wer hier baut", ziel: "werdegang" },
    { name: "Zusammenarbeit", zeile: "So arbeiten wir zusammen", ziel: "zusammenarbeit" },
    { name: "Kontakt", zeile: "Hier erreichen Sie mich", ziel: "kontakt" }
  ],
  hinweis: "Station wählen oder einfach weiterscrollen"      // nur Breitbild (hochkant ist die Karte kürzer: weniger gleichzeitig im Bild)
};

// Die bisherige Website (Bestand im Wurzelordner des Repos: index.html, css/, leistungen/ usw.; live jan-erik-andersen.de). Ihre Kopfzeile steht auf dem Monitor über der Übersicht, ihr Hauptmenü sind
// echte Links auf ihre Seiten: index.html öffnet sie im Blatt „Bisherige Website“ über der 3D-Seite (Erik: „dass man die alte Webseite, wenn man will, halt sich auch komplett hier angucken kann“).
//  - basis: Pfad von entwurf-2026-11/seite/ zur bisherigen Website. Liegt sie beim Veröffentlichen woanders, hier und in index.html (Kopfzeile, Link mit data-alt) denselben Pfad eintragen; index.html erkennt
//    Links auf die bisherige Website an genau diesem Anfang.
//  - wortmarke: die Marke der bisherigen Website („● JAN-ERIK ANDERSEN“ in Georgia-Versalien, Nachname im Akzentrot, css/header.css .header-brand); karte.js setzt sie in Versalien.
//  - menue: Hauptnavigation der bisherigen Website (index.html dort, .header-nav) ohne ihren Kontakt-Knopf: Kontakt hat diese Seite als Station 9 und in der eigenen Kopfzeile, ein dritter Weg verwirrt nur.
export const ALT = {
  basis: "../../",
  wortmarke: { vor: "Jan-Erik", name: "Andersen" },
  menue: [
    { s: "Leistungen", pfad: "leistungen/" },
    { s: "Projekte", pfad: "projekte/" },
    { s: "Preise", pfad: "preise/" },
    { s: "FAQ", pfad: "faq/" },
    { s: "Über mich", pfad: "ueber/" }
  ],
  // hochkant trägt die Kopfzeile wie die bisherige Website am Handy nur die Marke und den Menüknopf; der Knopf öffnet die bisherige Website im Blatt
  knopf: "Menü der bisherigen Website öffnen"
};

// Testfassung (window.EROEFFNUNG_WEBSITE === true, nur direkt.html): der Monitor trägt statt der Karte die bisherige Website selbst (schirme.js, karte.js websiteLayout, bildschirm.js Typ „w“).
// Am Halt ein bedienbarer Rahmen (iframe) auf ihre Startseite, unterwegs ihr Bildschirmfoto als Textur (vor dem Bau geladen). Kein sichtbarer Text.
//  - start: Adresse der Startseite relativ zu entwurf-2026-11/seite/ (aus ALT.basis; lokal wie auf GitHub Pages dieselbe Datei im Wurzelordner des Repos).
//  - d/n: Größe der Seite im Rahmen in CSS-px; der Rahmen wird auf die Monitorfläche (KART in karte.js) herunterskaliert. Breitbild Desktop-Breite (Seitenverhältnis 1000 : 625 der Karte),
//    hochkant Handy-Breite (der Monitor steht hochkant, 320 : 370; bei 1280 px Breite wäre die Schrift dort winzig). foto: Bildschirmfoto der Startseite in genau dieser Größe, 1,5- bzw. 2fach
//    (Edge headless auf index.html im Wurzelordner, 11.11.2026: Breitbild 1280 × 800 bei Faktor 1,5, hochkant 390 × 451 bei Faktor 2).
export const WEBSITE = {
  start: ALT.basis + "index.html",
  titel: "Bisherige Website jan-erik-andersen.de",
  d: { bw: 1280, bh: 800, foto: "bilder/eroeffnung-startseite-d.jpg" },
  n: { bw: 390, bh: 451, foto: "bilder/eroeffnung-startseite-n.jpg" }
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
