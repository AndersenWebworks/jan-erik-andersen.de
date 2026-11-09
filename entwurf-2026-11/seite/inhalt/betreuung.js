// Alle sichtbaren Texte der Szene „betreuung“ (Szene 6, Betreuung und Absicherung; Drehbuch konzept/drehbuecher/6-betreuung.md, Stand 05.11.2026 mit den Entscheidungen vom 08.11.2026).
// Hier steht nur Text als einfache Daten. Lage, Größe und Ablauf stehen in betreuung.js (Szene) und betreuung-schirm.js (Bildschirm mit der Plugin-Liste); für Textänderungen muss Layoutcode nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Mehrzeilige Texte stehen als Liste von Zeilen, getrennt nach Satzgliedern. Breitbild (d) und hochkant (n) haben eigene Umbrüche, der Wortlaut ist derselbe.
//  - Wird eine Zeile länger, wird der Druck breiter: danach `node werkzeug/haltepunkte-pruefen.mjs alle betreuung` (Motiv im Bild) und die Kontaktbilder ansehen.
//  - Der Bildschirm zeigt nur das Schild „Update verfügbar“ als Text (die Zeilen der Plugin-Liste sind Platzhalterbalken, keine erfundenen Plugin-Namen).
//    `node werkzeug/inhalt-pruefen.mjs betreuung` prüft, dass das Schild in jedem Zustand in seine Zeile passt.
//  - Keine Uhrzeiten, Daten, Firmennamen oder Zahlen erfinden. Die Belege (Schildchen) sind von Erik freigegeben: Gerwing seit 2023 (index.html, Werdegang),
//    Woodshed Studio und Dark Fortress seit 2018 (namentlich freigegeben, Erik, 08.11.2026). Der Satz an der Uhr folgt Patchstack, State of WordPress Security in 2026
//    (konzept/GESAMTDREHBUCH.md, Abschnitt 5, Punkt 3).

export const TEXTE = {
  // Halt 1 „titel“: Überschrift liegend auf dem Bogen, die Lettern stehen auf (Breitbild eine Zeile, hochkant zwei)
  titel: { d: ["Betreuung und Absicherung"], n: ["Betreuung und", "Absicherung"] },
  // Halt 1: Leistungssatz (aus TEXTE-LEISTUNGEN.md, nur hier), als Druck auf dem Bogen unter der Überschrift
  leistung: {
    d: ["Updates, Sicherheit und Sicherungen", "laufen regelmäßig, und kleine", "Änderungen sind schnell erledigt.", "Sie müssen nicht daran denken."],
    n: ["Updates, Sicherheit und", "Sicherungen laufen", "regelmäßig, und kleine", "Änderungen sind schnell", "erledigt. Sie müssen", "nicht daran denken."]
  },
  // Halt 1 (hochkant: eigener Halt „update“): Schild an der Zeile der Plugin-Liste
  update: { schild: "Update verfügbar" },
  // Halt 2 „uhr“: auf der Vorderseite der Tischuhr unter dem Zifferblatt, fünf Zeilen (Drehbuch, Abschnitt 3)
  uhr: ["Bei einer bekannt gewordenen", "Lücke in einem WordPress-", "Plugin beginnen die ersten", "Angriffe oft schon am", "selben Tag."],
  // Halt 3 „kalender“: auf dem Fuß des Aufstellkalenders, unter den umschlagenden Blättern
  kalender: ["Ich halte Ihre Seite", "deshalb laufend aktuell", "und sehe regelmäßig nach,", "ob sie sauber läuft."],
  // Kalenderblätter: Monatsnamen (Abkürzung, keine Jahreszahl), sie schlagen bei Halt 3 Monat für Monat um
  monate: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun"],
  wochentage: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  // Halt 4 „beleg“: drei Schildchen vor dem Kalender, darüber bzw. davor die Zeile „laufend betreut“ (keine Sätze)
  beleg: {
    ueberschrift: "laufend betreut",
    schildchen: [["Gerwing,", "seit 2023"], ["Woodshed Studio,", "seit 2018"], ["Dark Fortress,", "seit 2018"]]
  },
  // Halt 4: Ausgangssatz; der Teil `link` ist der Link zur Szene Kontakt
  schluss: {
    d: [["Wenn Ihre Seite jemanden braucht,"], ["der sich kümmert, ", { link: "schreiben Sie mir" }, "."]],
    n: [["Wenn Ihre Seite"], ["jemanden braucht,"], ["der sich kümmert,"], [{ link: "schreiben Sie mir" }, "."]],
    ziel: { href: "#s=kontakt", scene: "kontakt", label: "Schreiben Sie mir (Kontakt)" }
  }
};

// Prüfung dieser Szene (werkzeug/inhalt-pruefen.mjs betreuung): die Plugin-Liste des Bildschirms in allen Zuständen des Schilds (vor, beim Aufspringen, Balken halb, Haken),
// Breitbild und hochkant: nichts ragt über die Fläche, das Schild bleibt in seiner Zeile. Dynamischer Import, damit betreuung-schirm.js diese Datei statisch laden kann.
export async function pruefen({ basis, pruefe, befund, formate }) {
  const s = await import(basis + "betreuung-schirm.js");
  for (const f of formate) {
    for (const z of s.PRUEFZUSTAENDE) {
      const L = s.listeLayout(z, f === "d");
      pruefe(L, s.SCHIRM.W, s.SCHIRM.H, `Bildschirm Plugin-Liste ${f === "d" ? "quer" : "hochkant"}, Zustand ${JSON.stringify(z)}`);
      for (const t of s.schildPruefen(z, f === "d")) befund(`Bildschirm Plugin-Liste ${f === "d" ? "quer" : "hochkant"}`, t);
    }
  }
}
