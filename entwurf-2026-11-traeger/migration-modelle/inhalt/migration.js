// Kopie aus entwurf-2026-11/seite/ (19.11.2026), damit das Beispiel eigenständig läuft.
// Texte der Szene „migration“ (Szene 2, Modernisierung und Migration; Drehbuch konzept/drehbuecher/2-migration.md). Gehört der Szene migration (SZENENBAU.md, Parallelbau).
// ALLE sichtbaren Texte der Szene stehen hier als einfache Daten: die vier Lesetexte (Drucke im Raum, je Halt, wörtlich aus TEXTE-ABNAHME-2026-11.md), die Überschrift und die
// Beschriftungen der beiden Bildschirme (Chrom des PDF-Betrachters auf dem Röhrenmonitor, Adresszeile und Suchbegriff auf dem Flachbildschirm). Layoutcode: migration.js (Drucke) und
// migration-schirme.js (Bildschirme).
//
// So ändern:
//  - Lesetext eines Halts: nur das Feld `text` tauschen. Die Zeilen bricht migration.js beim Bau selbst um (Breite je Format in migration.js, SATZ bzw. PULTE); denselben Satz auch im
//    Screenreader-Text in index.html (<section id="migration">) tauschen. Prüfung: node werkzeug/inhalt-pruefen.mjs migration.
//  - Beschriftungen der Bildschirme: im Block SCHIRM. Zu lange Beschriftungen werden nicht abgeschnitten, inhalt-pruefen meldet einen Befund.
// Beleg: CASARO Textil (GESAMTDREHBUCH.md, Abschnitt 5, Punkt 1). Die Bildschirme zeigen echte Seiten: den gedruckten Katalog (PDF Abz36, Seiten 1, 6, 7, 46, 47 als Bilder, bilder/migration-seite-*.jpg)
// und Bildschirmfotos des Onlinekatalogs (dev.casarotex.de, 15.10.2026; bilder/migration-produkt-*.jpg, migration-katalog-*.jpg). Keine erfundenen Produktnamen, Nummern oder Preise:
// alles, was auf den Bildschirmen steht, steht so im Katalog bzw. auf der Seite. Die Artikelnummer 122_34 (Jersey Kissenbezug Blau, 40 × 40 cm) ist die im Onlinekatalog berichtigte Nummer
// der Seite 47 (dort gedruckt 122_31, die Nummer des Nachbarprodukts Titan).

export const TEXTE = {
  ueberschrift: { d: ["Modernisierung und Migration"], n: ["Modernisierung", "und Migration"] },
  // Halt 1 „satz“: Leistungssatz, als Druck vorn auf dem Bogen
  satz: { text: "Ihre Website braucht ein neues Zuhause: anderes System, anderer Server, anderer Shop. Ich nehme mit, was Sie sich aufgebaut haben: Ihre Inhalte, Ihre Adressen, alles, was Google schon kennt. Danach läuft sie mit der Technik von heute." },
  // Halt 2 „alt“: der gedruckte Katalog, als Druck auf dem Pult vor dem Röhrenmonitor
  alt: { text: "Der Katalog von CASARO Textil, Sansibar-Heimtextilien für den Fachhandel, war ein gedruckter: 80 Seiten A5, von Hand gesetzt, zuletzt nur noch als PDF. Wer etwas suchte, blätterte. Über die Jahre waren Kleinigkeiten hineingerutscht, zum Beispiel eine Artikelnummer, die zum Nachbarprodukt gehört." },
  // Halt 3 „mit“: der Umzug, als Druck auf dem Pult zwischen den Geräten
  mit: { text: "Abtippen kam nicht in Frage. Ein kleines Programm hat die Seiten ausgelesen. Beim Durchgehen habe ich verfälschte Größen und falsche Nummern berichtigt und Artikel ergänzt, die zuletzt fehlten. Bei einem Umzug kommt alles mit, sonst wäre es ein Neubau." },
  // Halt 4 „neu“: Onlinekatalog und Schluss, als Druck auf dem Pult vor dem Flachbildschirm.
  // OFFEN (TEXTE-ABNAHME, Offene Stelle 1): Der Livegang ist Anfang Dezember 2026; bis dahin steht der Satz in der Gegenwart („tippen Händler … ein“). Soll er bis zum Livegang
  // „Händler werden … können“ lauten, hier das Feld `text` tauschen (und in index.html), sonst nichts.
  neu: { text: "Im neuen Onlinekatalog tippen Händler eine Artikelnummer ein und sind da. Oder sie filtern nach Farbe, Größe und Design, bis nur übrig ist, was sie suchen. Rund 400 Artikel in rund 50 Produktfamilien, und wer angemeldet ist, sieht gleich den Händlerpreis. Domain, Logo und der PDF-Download sind geblieben." }
};

// Beschriftungen der beiden Bildschirme (migration-schirme.js). Nur das Chrom der Betrachter; der Inhalt sind Bilder.
export const SCHIRM = {
  // PDF-Betrachter auf dem Röhrenmonitor (Halt 2): Leiste mit der Seitenzahl (der Katalog hat 80 Seiten). Breitbild zeigt Doppelseiten, hochkant Einzelseiten.
  pdfSeite: { d: ["Seite 1 von 80", "Seite 6–7 von 80", "Seite 46–47 von 80"], n: ["Seite 1 von 80", "Seite 7 von 80", "Seite 47 von 80"] },
  // Onlinekatalog (Halt 3 und 4): Adresszeile (kein Link) und die Artikelnummer, die der Zeiger ins Suchfeld tippt (Halt 4)
  adresse: "casarotex.de",
  suche: "122_34"
};

// Bilder der Szene (Pfade relativ zum Seitenordner; bildschirm.js lädt sie für die Bildschirme, migration.js für die wandernden Stücke)
export const BILDER = {
  seiten: { 1: "bilder/migration-seite-01.jpg", 6: "bilder/migration-seite-06.jpg", 7: "bilder/migration-seite-07.jpg", 46: "bilder/migration-seite-46.jpg", 47: "bilder/migration-seite-47.jpg" },
  produkt: { d: "bilder/migration-produkt-d.jpg", n: "bilder/migration-produkt-n.jpg" },
  katalog: { d: "bilder/migration-katalog-d.jpg", n: "bilder/migration-katalog-n.jpg" }
};

// Prüfung (node werkzeug/inhalt-pruefen.mjs migration): (1) jeder Lesetext ist vorhanden und endet mit einem Satzzeichen, keine Kontaktaufforderung außerhalb der Szene Kontakt;
// (2) alle Bilder sind erreichbar; (3) alle Zustände beider Bildschirme in beiden Formaten: Beschriftungen passen in ihren Platz und nichts ragt über die Fläche (migration-schirme.js, schirmePruefen).
export async function pruefen({ basis, befund, pruefe, formate }) {
  for (const [halt, T] of Object.entries(TEXTE)) {
    if (!T.text) continue;
    if (!/[.!?]$/.test(T.text)) befund(`Lesetext ${halt}`, "endet nicht mit einem Satzzeichen");
    if (/schreiben Sie mir|mail@/i.test(T.text)) befund(`Lesetext ${halt}`, "Kontaktaufforderung außerhalb der Szene Kontakt");
  }
  const pfade = [...Object.values(BILDER.seiten), ...Object.values(BILDER.produkt), ...Object.values(BILDER.katalog)];
  for (const p of pfade) { const r = await fetch(basis + p, { method: "HEAD" }).catch(() => null); if (!r || !r.ok) befund("Bilder", `Bild fehlt: ${p}`); }
  const s = await import(basis + "migration-schirme.js");
  for (const f of formate) s.schirmePruefen(f, pruefe);
}
