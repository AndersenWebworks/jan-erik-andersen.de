# Gesamtdrehbuch: die Geschichte der ganzen Seite

Stand 05.11.2026. Bogen und Reihenfolge „Leben einer Website“ hat Erik am 05.11.2026 gewählt. Gebaut wird erst, wenn je Szene das Drehbuch abgenommen ist. Grundlage: `docs/FASSUNG-2026-11.md` (Akquise-Grundlagen, Geschäftskonzept, Maßstab), `konzept/netz/DREHBUCH-NETZ.md`, `TEXTE-LEISTUNGEN.md`, Bestand und Faktenblatt vom 04.11.2026.

## 1. Für wen und woran Erfolg gemessen wird

- **Wer kommt:** Jemand öffnet Eriks Link aus einer Bewerbung, einer Anfrage oder einem Plattformprofil (freelancermap, freelance.de), oft am Handy und mit wenig Zeit. Drei Gruppen: Agenturen und Projektgeber, die einen Entwickler suchen; Mittelstand als Direktkunde; Arbeitgeber mit einer befristeten Remote-Teilzeitstelle.
- **Fünf Sekunden:** Name, „Webentwicklung“ und Kernsatz stehen, bevor irgendetwas anderes passiert.
- **Dreißig Sekunden:** Der Besucher hat sich in einer der drei Mails wiedergefunden und auf der Karte gesehen, was es alles gibt.
- **Erfolg:** eine Mail oder ein Anruf. Kontakt ist von überall in einem Schritt erreichbar (Kopfzeile), jede Szene endet so, dass der Schritt nahe liegt.
- **Was die Seite nebenbei beweist:** Gestaltung auf hohem Niveau (Gegensatz zum technischen Profil) und zeitgemäße Arbeitsweise, ohne Tech-Demo und ohne Spiel.

## 2. Der Bogen

Die Seite erzählt das Leben einer Website: Eine Anfrage kommt herein, etwas wird gebaut oder umgezogen, es verkauft, es wird angebunden, es sieht gut aus, und danach läuft es, weil sich jemand kümmert. Am Ende steht, wer das macht und wie man mit ihm arbeitet. Danach führt der Punkt zurück zum Namen.

Jede Leistungsszene folgt demselben Takt:
1. **Leistungssatz** (aus `TEXTE-LEISTUNGEN.md`, nur hier, nirgends sonst),
2. **Beleg:** ein echtes Projekt, was dort gemacht wurde,
3. **Detail, das man sieht:** das Modell zeigt, was der Satz sagt,
4. **Ausgang:** ein Satz oder Bild, das zum Kontakt führt, ohne zu drängeln.

Richtwert: drei bis vier Halte je Leistungsszene, Fahrten 1,5 bis 3 s, die ganze Seite in 40 bis 50 Bildschirmhöhen.

## 3. Reihenfolge (entschieden: Leben einer Website)

| Nr. | Szene | Aufgabe in der Geschichte | Beleg | Vorhandenes Modell |
|---|---|---|---|---|
| 0 | Eröffnung | Wer, was, für wen; Karte als Inhaltsverzeichnis | drei Mails | Podest, Tisch, Tablett, Monitor, Rechner (fertig) |
| 1 | Neue Website | Von null bis live, aus einer Hand | Nur Live-Projekte mit Link, die Erik allein gebaut hat (Erik, 05.11.2026); Gerätewand: Onkologie Laatzen (onkolaatzen.de), Soundhealing Hamburg mit Mindblossom (soundhealing-hamburg.de), Bäckerei Behrens (baeckerei-behrens-plau.de) (Erik, 05.11.2026). Alle drei hat Erik selbst gebaut und betreut sie; der bisherige Satz zur Onkologie („betreue ich die Website“) wird zu „gebaut und betreut“ (Erik, 05.11.2026). Bildschirmfotos vor dem Bau neu aufnehmen. Runden erscheint nur bei Schnittstellen (WBG) und im Werdegang | Wand aus Geräten (`platzhalter.js`), zeigt Bildschirmfotos echter Live-Projekte |
| 2 | Migration | Alte Seite zieht um, nichts geht verloren | CASARO Textil (Sansibar-Heimtextilien): handgesetzter PDF-Katalog wird Onlinekatalog auf WooCommerce, ersetzt casarotex.de; Livegang Anfang Dezember 2026, bis dahin ohne Link (Erik, 05.11.2026) | Röhrenmonitor zu Flachbildschirm, Blöcke wandern (`modernisierung.js`) + Karton zu Regal mit Paketen Produkt, Kunde, Bestellung (`shop.js`, zweite Hälfte) |
| 3 | Shops | Shops für Produkte, die in kein Standardformular passen | Gerwing (seit 2023, Neubau und Betreuung) | Pflaster, Palette, Händlerhallen, Lieferschein, Haus (`gerwing.js`) |
| 4 | Schnittstellen | Systeme reden miteinander, eigenes Werkzeug, wo nichts passt | WBG Pooling für die Runden Group (Salesforce, Concludis, Sales Center) | Geräte, Adapter, Leporello, Portal, Drehteller (`schnittstellen.js`) |
| 5 | Gestaltung | Entwurf und Umsetzung aus einer Hand | Take the Gloves Off (ehrenamtlich), NOVUM-Cover, Ausstellungsmotiv „100 Jahre Audi“ | Staffelei mit vier Tafeln, Fenster (`staffelei.js`) |
| 6 | Betreuung | Danach läuft es, weil jemand monatlich nachsieht | Gerwing seit 2023; Langzeitkunden seit 2018 (Woodshed Studio, Dark Fortress; namentlich freigegeben, Erik, 08.11.2026) | Bildschirm mit Update-Schild, Uhr, Kalender (`betreuung.js`) |
| 7 | Werdegang | Wer das macht: Erfahrung über Referenzen, nicht über Jahreszahlen | Stationen 2000 bis heute | Treppe mit acht Stufen, „Womit ich arbeite“ (`werdegang.js`) |
| 8 | Zusammenarbeit | Wie man mit ihm arbeitet: Einstieg ins Projekt, Verstärkung im Team, Arbeitsweise | Tangram, Runden Group | Fließband mit Prüfrahmen + Projekttafel (`abschluss.js`, beide Teile zu einer Szene) |
| 9 | Kontakt | Endstation, dann zurück zum Namen | Mail, Telefon, LinkedIn | Kontaktkarte (`abschluss.js`), Punkt läuft zum Podest |

Die Mails auf dem Tablett zeigen schon in diese Richtung: Agentur (Shoplogik, Warenwirtschaft) → Shops und Schnittstellen; Unternehmen (alte Website, Google) → Migration und Betreuung; Team (remote auf Zeit) → Zusammenarbeit. Damit lassen sich später Einstiegslinks je Zielgruppe bauen.

Hinweis: Die Karte am Monitor (Commit 6d02380) und `TEXTE-LEISTUNGEN.md` führen noch 5 Betreuung, 6 Gestaltung. Es gilt die Reihenfolge oben (Gestaltung vor Betreuung, damit die Betreuung das Leben der Website abschließt); die Karte wird beim nächsten Bau der Eröffnung umgestellt.

Verworfen: „Stärkste Belege zuerst“ (Gerwing und WBG vorn), weil es keine erzählte Reihenfolge ergibt und die Karte umsortiert werden müsste.

## 4. Was nicht doppelt kommt

- Leistungssätze stehen nur am Anfang ihrer Szene. Die Karte zeigt nur Namen und eine kurze zweite Zeile, das Tablett nur die Mails.
- Gerwing erscheint als Beleg für Shops und als Betreuungsbeispiel in einem Satz, nicht als zweite Szene.
- Die Runden Group erscheint bei Schnittstellen (WBG) und im Werdegang (Station), jedes Mal mit einem anderen Aspekt, nie mit demselben Satz.
- „Außerdem“ entfällt als eigene Szene; die Wand aus Geräten wird die Szene Neue Website.
- „Wie ich arbeite“ und „Zusammenarbeit“ werden eine Szene.
- Stimmen (Kundenzitate) bleiben gestrichen (Erik, 22.10.2026). Offen, ob eines der beiden Google-Zitate als einzelner Satz an einer Stelle stehen soll.

## 5. Fakten (alle am 05.11.2026 geklärt)

1. Migration: **geklärt** (Erik, 05.11.2026): CASARO. Belegte Fakten aus dem Projektwiki `casarotex-produktkatalog/docs/wiki/`: Quelle war ein von Hand in einer alten InDesign-Datei gesetzter Katalog, 80 Seiten A5 (vorher Blätterkatalog, seit Januar 2026 nur PDF). Daraus rund 400 Artikel in rund 50 Produktfamilien mit Varianten, per Skript ausgelesen und in WooCommerce importiert. Unterwegs: falsche Artikelnummern im Druck (vom Nachbarprodukt übernommen, mit CASARO-Stammdaten berichtigt), unsichtbare weiße Ziffern als Abstandhalter, die Größen verfälschten, fehlende Artikel aus älteren Katalogen ergänzt. Neu: Filter nach Farbe, Größe, Design, Suche nach Artikelnummer, Händlerzugang mit Händlerpreisen, kein Warenkorb. Domain, Logo, Kontakt und PDF-Download bleiben. Genaue Zahlen schwanken je Stand, deshalb in der Szene nur gerundet.
2. Neue Website: **entschieden** (Erik, 05.11.2026): keine Runden Group, nur Live-Projekte. Offen: welche Live-Projekte auf die Gerätewand (Kandidaten laut Quellen: Bäckerei Behrens, Onkologie Laatzen, Soundhealing Hamburg, Mindblossom, SiS-Wirkungsbericht, Streunerhilfe Plau)?
3. Betreuung: **geprüft** (05.11.2026). Patchstack, State of WordPress Security in 2026 (https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/): bei den meistangegriffenen Plugin-Lücken Median 5 Stunden bis zum ersten Angriffsversuch, rund die Hälfte der Lücken mit hoher Wirkung innerhalb von 24 Stunden. „Oft nur Stunden“ gilt also nur für die gefährlichsten Lücken. Neuer Satz für die Szene: „Bei einer bekannt gewordenen Lücke in einem WordPress-Plugin beginnen die ersten Angriffe oft schon am selben Tag.“ Bisheriger Satz steht in `index.html` Z. 437 und `betreuung.js` Z. 7 und 164 und wird beim Umbau der Szene ersetzt.
4. Schnittstellen: **entschieden** (Erik, 05.11.2026): Warenwirtschaft/ERP bleibt im Leistungssatz als Angebot. Als Beleg steht nur die WBG mit Salesforce und Concludis; kein ERP-Projekt behaupten.
5. Gestaltung: **entschieden** (Erik, 05.11.2026): Die drei Arbeiten reichen (Take the Gloves Off, NOVUM-Cover, „100 Jahre Audi“).

## 6. Danach

Je Szene schreibt ein Helfer das Drehbuch nach der Vorlage in `konzept/netz/DREHBUCH-NETZ.md` Abschnitt 5 (Aussage, Text je Halt, Modelle und Anordnung, Weg des Punktes, Tempo, Anschluss), parallel und ohne Browser. Clautz prüft den roten Faden, Erik liest einmal alles, dann Korrekturrunde, dann Bau Szene für Szene. Am Handy wird jede Szene zuerst gedacht.
