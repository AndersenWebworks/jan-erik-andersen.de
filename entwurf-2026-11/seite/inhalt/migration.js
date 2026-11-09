// Texte der Szene „migration“ (Szene 2, Modernisierung und Migration; Drehbuch konzept/drehbuecher/2-migration.md). Gehört der Szene migration (SZENENBAU.md, Parallelbau).
// ALLE sichtbaren Texte der Szene stehen hier als einfache Daten: die vier Bildunterschriften (Drucke im Raum, je Halt), die Überschrift und die Beschriftungen der beiden Bildschirme
// (Katalogseite im PDF-Betrachter auf dem Röhrenmonitor, Onlinekatalog auf dem Flachbildschirm). Layoutcode: migration.js (Drucke) und migration-schirme.js (Bildschirme).
//
// So ändern:
//  - Satz einer Bildunterschrift: im Feld `text` ändern UND die Zeilen in `zeilen.d` (Breitbild) und `zeilen.n` (hochkant) neu umbrechen. Die Zeilen müssen hintereinander gelesen genau `text` ergeben
//    (Prüfung: node werkzeug/inhalt-pruefen.mjs migration). Umbrüche nach Satzgliedern; hochkant höchstens rund acht Zeilen.
//  - Beschriftungen der Bildschirme: im Block SCHIRM. Zu lange Beschriftungen werden nicht abgeschnitten, inhalt-pruefen meldet einen Befund.
// Beleg: CASARO Textil (GESAMTDREHBUCH.md, Abschnitt 5, Punkt 1). Kein Link, keine Aussage, dass der Katalog live ist (Livegang Anfang Dezember 2026), Zahlen nur gerundet.
// Der Katalog im Bild ist eine Nachbildung ohne Produktnamen und ohne Artikelnummern: Namen und Nummern stehen als graue Platzhalter, echt sind nur die belegten Angaben (80 Seiten, die Größe 30x50 cm,
// die Domain, die Filter und der Händlerzugang).

export const TEXTE = {
  ueberschrift: { d: ["Modernisierung und Migration"], n: ["Modernisierung", "und Migration"] },
  // Halt 1 „satz“: Leistungssatz (wörtlich aus TEXTE-LEISTUNGEN.md), als Druck vorn auf dem Bogen
  satz: {
    text: "Ihre Website zieht um: auf ein neues System, einen neuen Server oder von Shopify zu WooCommerce. Inhalte, Adressen und alles, was Google schon kennt, kommen mit, und danach läuft sie mit Technik und Gestalt von heute.",
    zeilen: {
      d: ["Ihre Website zieht um: auf ein neues System,", "einen neuen Server oder von Shopify zu WooCommerce.", "Inhalte, Adressen und alles, was Google schon kennt,", "kommen mit, und danach läuft sie mit Technik", "und Gestalt von heute."],
      n: ["Ihre Website zieht um: auf ein neues", "System, einen neuen Server oder von", "Shopify zu WooCommerce. Inhalte,", "Adressen und alles, was Google schon", "kennt, kommen mit, und danach läuft", "sie mit Technik und Gestalt von heute."]
    }
  },
  // Halt 2 „alt“: der alte Katalog, als Druck auf dem Bogen vor dem Röhrenmonitor
  alt: {
    text: "CASARO Textil verkauft Sansibar-Heimtextilien an den Fachhandel, und der Katalog dazu war von Hand in einer alten InDesign-Datei gesetzt: 80 Seiten A5, zuletzt nur noch als PDF. Über die Jahre haben sich darin Kleinigkeiten eingeschlichen, etwa Artikelnummern, die zum Nachbarprodukt gehören.",
    zeilen: {
      d: ["CASARO Textil verkauft Sansibar-Heimtextilien an den Fachhandel,", "und der Katalog dazu war von Hand in einer alten InDesign-Datei", "gesetzt: 80 Seiten A5, zuletzt nur noch als PDF. Über die Jahre", "haben sich darin Kleinigkeiten eingeschlichen, etwa", "Artikelnummern, die zum Nachbarprodukt gehören."],
      n: ["CASARO Textil verkauft Sansibar-", "Heimtextilien an den Fachhandel, und", "der Katalog dazu war von Hand in einer", "alten InDesign-Datei gesetzt: 80 Seiten", "A5, zuletzt nur noch als PDF. Über die", "Jahre haben sich darin Kleinigkeiten", "eingeschlichen, etwa Artikelnummern,", "die zum Nachbarprodukt gehören."]
    }
  },
  // Halt 3 „mit“: die Migration, als Druck auf dem Bogen vor beiden Geräten
  mit: {
    text: "Ich habe die Seiten per Skript ausgelesen, dabei verfälschte Größen und falsche Nummern berichtigt und fehlende Artikel aus älteren Katalogen ergänzt. Bei einer Migration kommt alles mit, sonst wäre es eine neue Website.",
    zeilen: {
      d: ["Ich habe die Seiten per Skript ausgelesen, dabei verfälschte Größen", "und falsche Nummern berichtigt und fehlende Artikel aus älteren", "Katalogen ergänzt. Bei einer Migration kommt alles mit,", "sonst wäre es eine neue Website."],
      n: ["Ich habe die Seiten per Skript", "ausgelesen, dabei verfälschte Größen", "und falsche Nummern berichtigt und", "fehlende Artikel aus älteren Katalogen", "ergänzt. Bei einer Migration kommt", "alles mit, sonst wäre es eine neue", "Website."]
    }
  },
  // Halt 4 „neu“: Onlinekatalog und Schlusstext, als Druck auf dem Pult vor dem Flachbildschirm (Drehbuch: liegende Frontwand, siehe migration.js). `link`: Wortlaut des Links zur Szene Kontakt (muss in genau einer Zeile stehen)
  neu: {
    text: "Rund 400 Artikel in rund 50 Produktfamilien stehen nun als Onlinekatalog auf WooCommerce, ohne Kauffunktion. Man filtert nach Farbe, Größe und Design, sucht nach Artikelnummer, und Händler sehen nach der Anmeldung ihre Händlerpreise. Domain, Logo, Kontakt und der PDF-Download bleiben. Wenn bei Ihnen eine Seite umziehen soll, schreiben Sie mir, was alles mitkommen muss.",
    zeilen: {
      d: ["Rund 400 Artikel in rund 50 Produktfamilien stehen nun", "als Onlinekatalog auf WooCommerce, ohne Kauffunktion.", "Man filtert nach Farbe, Größe und Design, sucht nach", "Artikelnummer, und Händler sehen nach der Anmeldung", "ihre Händlerpreise. Domain, Logo, Kontakt und", "der PDF-Download bleiben. Wenn bei Ihnen eine Seite", "umziehen soll, schreiben Sie mir, was alles mitkommen muss."],
      n: ["Rund 400 Artikel in rund 50", "Produktfamilien stehen nun als", "Onlinekatalog auf WooCommerce, ohne", "Kauffunktion. Man filtert nach Farbe,", "Größe und Design, sucht nach", "Artikelnummer, und Händler sehen nach", "der Anmeldung ihre Händlerpreise.", "Domain, Logo, Kontakt und der PDF-", "Download bleiben. Wenn bei Ihnen eine", "Seite umziehen soll, schreiben Sie mir,", "was alles mitkommen muss."]
    },
    link: "schreiben Sie mir", ziel: "#s=kontakt"
  }
};

// Beschriftungen der beiden Bildschirme (migration-schirme.js). Nur Strukturwörter und belegte Angaben; Produktnamen und Artikelnummern sind graue Platzhalter.
export const SCHIRM = {
  // PDF-Betrachter auf dem Röhrenmonitor (Halt 2): Leiste mit der Seitenzahl (der Katalog hatte 80 Seiten)
  pdfSeite: "Seite 7 von 80",
  marke: "CASARO",
  // Tabelle der Artikel (alt und neu): Kopf und die belegte Größe. Alt steht dort „30x150 cm“, die „1“ ist eine weiße Ziffer als Abstandhalter (sichtbar: 30x50 cm)
  tabelleKopf: ["Art.-Nr.", "Größe"],
  groesseAlt: ["30x", "1", "50 cm"],
  groesseNeu: "30x50 cm",
  // Onlinekatalog (Halt 3 und 4)
  adresse: "casarotex.de",
  suche: "Artikelnummer",
  anmelden: "Anmelden",
  filter: ["Farbe", "Größe", "Design"],
  haendlerpreis: "Händlerpreis"
};

// Prüfung (node werkzeug/inhalt-pruefen.mjs migration): (1) die Zeilen jeder Bildunterschrift ergeben wörtlich den Text, der Link steht in einer Zeile, hochkant höchstens acht bzw. elf Zeilen (Halt 4);
// (2) alle Zustände beider Bildschirme in beiden Formaten: Beschriftungen passen in ihren Platz und nichts ragt über die Fläche (migration-schirme.js, schirmePruefen).
export async function pruefen({ basis, befund, pruefe, formate }) {
  for (const [halt, T] of Object.entries(TEXTE)) {
    if (!T.zeilen) continue;
    for (const f of formate) {
      const z = T.zeilen[f], wo = `Bildunterschrift ${halt} ${f === "d" ? "Breitbild" : "hochkant"}`;
      if (z.join(" ").replace(/- /g, "-") !== T.text && z.join(" ") !== T.text) befund(wo, "die Zeilen ergeben nicht wörtlich den Text");
      const max = f === "n" ? (halt === "neu" ? 11 : 8) : 7;
      if (z.length > max) befund(wo, `${z.length} Zeilen (höchstens ${max})`);
      if (T.link && !z.some(s => s.includes(T.link))) befund(wo, `der Link „${T.link}“ steht nicht in einer Zeile`);
    }
  }
  const s = await import(basis + "migration-schirme.js");
  for (const f of formate) s.schirmePruefen(f, pruefe);
}
