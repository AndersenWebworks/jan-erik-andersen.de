# Drehbuch Szene 2: Modernisierung und Migration

Stand 05.11.2026, Entwurf zur Abnahme durch Erik. Nichts davon ist gebaut. Grundlage: `GESAMTDREHBUCH.md` (Abschnitte 2, 3, 5 Punkt 1), `netz/DREHBUCH-NETZ.md` (Abschnitte 5 und 7), `TEXTE-LEISTUNGEN.md`, `SZENENBAU.md`, Bestand `modernisierung.js` und `shop.js`, Wiki `casarotex-produktkatalog/docs/wiki/` (index, stolperfallen, produktdaten, frontend). Lage: Szene 2, nach 1 Neue Website, vor 3 Shops. Vier Halte.

## 1. Aussage

Bei einer Migration kommt alles mit, sonst wäre es eine neue Website: Aus einem von Hand gesetzten PDF-Katalog wird ein Onlinekatalog, und Domain, Logo, Kontakt und PDF-Download bleiben. Wer die Szene verlassen hat, weiß außerdem, dass das Altsystem vorher gründlich angesehen wird, weil sich über die Jahre Unstimmigkeiten einschleichen.

## 2. Text je Halt

Beleg ist CASARO Textil. Kein Link, keine Aussage, dass der Katalog live ist (Livegang Anfang Dezember 2026). Zahlen nur gerundet. Der Umzug Shopify zu WooCommerce steht nur im Leistungssatz.

| Nr. | Halt | Motiv im Bild | Text wörtlich | Ereignis bei Ankunft |
|---|---|---|---|---|
| 1 | satz | Bogen mit Überschrift „Modernisierung und Migration“, beide Geräte als Bastellinien, der Satz als Druck im Vordergrund des Bogens | „Ihre Website zieht um: auf ein neues System, einen neuen Server oder von Shopify zu WooCommerce. Inhalte, Adressen und alles, was Google schon kennt, kommen mit, und danach läuft sie mit Technik und Gestalt von heute.“ (Leistungssatz, wörtlich aus `TEXTE-LEISTUNGEN.md`) | Lettern der Überschrift stehen auf, Bastellinien zeichnen sich, der Satz druckt ein |
| 2 | alt | Röhrenmonitor, aufgeklappt, auf dem Glas eine Katalogseite im PDF-Betrachter (hochkant mittig, „Seite 7 von 80“ als Leiste), Stellen mit Bleistift-Kringeln | „CASARO Textil verkauft Sansibar-Heimtextilien an den Fachhandel, und der Katalog dazu war von Hand in einer alten InDesign-Datei gesetzt: 80 Seiten A5, zuletzt nur noch als PDF. Über die Jahre haben sich darin Kleinigkeiten eingeschlichen, etwa Artikelnummern, die zum Nachbarprodukt gehören.“ | Röhrenmonitor klappt auf, Katalogseite blendet ein, der Zeiger kringelt nacheinander drei Stellen: doppelte Artikelnummer, eine Größe „30x150 cm“ (sichtbar steht 30x50), eine Lücke in der Tabelle |
| 3 | mit | Beide Geräte im Bild, der Flachbildschirm steht hoch, dazwischen wandern die Bausteine | „Ich habe die Seiten per Skript ausgelesen, dabei verfälschte Größen und falsche Nummern berichtigt und fehlende Artikel aus älteren Katalogen ergänzt. Bei einer Migration kommt alles mit, sonst wäre es eine neue Website.“ | Flachbildschirm klappt hoch; die fünf Bausteine der Seite (Leiste, Familienkopf, Foto, Tabelle, Farbfelder) heben sich ab, drehen sich, wandern hinüber und rasten ein; Kringel und Fehler sind in der neuen Fassung weg, die Tabelle steht sauber (30x50 cm) |
| 4 | neu | Flachbildschirm nah: Onlinekatalog mit Filterleiste, Kachelraster, Suchfeld, Anmeldung; der Röhrenmonitor liegt wieder flach daneben, die Domain steht in der Adresszeile (ohne Link) | „Rund 400 Artikel in rund 50 Produktfamilien stehen nun als Onlinekatalog auf WooCommerce, ohne Kauffunktion. Man filtert nach Farbe, Größe und Design, sucht nach Artikelnummer, und Händler sehen nach der Anmeldung ihre Händlerpreise. Domain, Logo, Kontakt und der PDF-Download bleiben. Wenn bei Ihnen eine Seite umziehen soll, schreiben Sie mir, was alles mitkommen muss.“ | Filterleiste und Suchfeld zeichnen sich, der Zeiger wählt eine Farbe, die Kacheln filtern sich, ein Feld „Händlerpreis“ wechselt von gesperrt (Schloss) auf freigegeben; kein Warenkorb, kein Kaufen-Knopf. Danach legt sich der Röhrenmonitor flach (Schnitt- und Falzlinien kehren zurück), der Schlusstext blendet auf der liegenden Frontwand ein (Lesestelle des Bestands); „schreiben Sie mir“ ist der Link zu `kontakt` |

Der frühere Halt „ausgang“ (textlos) entfällt: Der Punkt fährt nach Halt 4 direkt weiter. Der frühere Satz „Der Katalog ist als Nachfolger der bisherigen Seite casarotex.de gebaut“ ist im Zusammenlegen entfallen; Halt 4 trägt nur noch „Domain, Logo, Kontakt und der PDF-Download bleiben.“

Anmerkung zu Halt 2: Die Kringel sind Bleistiftzeichen in Tintenfarbe, kein Rot (Rot bleibt Weg und Punkt). Die Beispiele sind belegt (Wiki stolperfallen: weiße Ziffern als Abstandhalter, „30x150“ statt 30x50; produktdaten: Nummernfehler, vom Nachbarprodukt übernommen). Das Bild zeigt eine Nachbildung ohne Produktnamen, keine Seite aus dem Original.

## 3. Modelle und Anordnung

Wiederverwendet aus `modernisierung.js`: Bogen (`K.sheet`), Überschrift als Lettern (`K.word`), Röhrenmonitor (`K.box`, Glas, Lüftungsschlitze), Flachbildschirm (Fuß, Hals, Schirm), die fünf wandernden Blöcke (`mkBlock`, `FL`, `FD`), Rückklappen (`DN`), Gerüst und Spur, Lesestelle auf der liegenden Frontwand. Aus `shop.js` (zweite Hälfte) nur die Idee der Pakete Produkt, Kunde, Bestellung: Sie entfallen hier, weil der Kern der Szene nicht Kunden und Bestellungen sind (kein Warenkorb, keine Kauffunktion) und Karton/Brücke zu 3 Shops gehören. Kein neues 3D-Modell.

Geändert:
- Überschrift „Modernisierung“ wird „Modernisierung und Migration“ (doppelt so lang: Schriftgröße `HE` kleiner oder zweizeilig am Handy).
- Text: Die beiden Bestandssätze (`TXlines`) entfallen; der Leistungssatz wird als Druck auf den Bogen gesetzt (Halt 1), der Schlusstext (Teil von Halt 4) kommt auf die liegende Frontwand an die Stelle des alten Textes.
- Inhalt der Blöcke (`ART`): `text` wird eine Tabelle Artikelnummer und Größe (alt: dicht, mit Kringeln; neu: luftig, sauber), `karten` werden Farbkreise (die Filterlogik des Katalogs), `bild` ein Produktfoto-Platzhalter, `kopf` ein Familienkopf, `bar` die PDF-Leiste (alt) bzw. die Adresszeile (neu). Der Block-Ablauf (Reihenfolge, Flug, Wendung) bleibt.
- Bildschirminhalte als HTML am Halt (Schrift mindestens 15 px): Katalogseite im Röhrenmonitor (Halt 2) und Onlinekatalog im Flachbildschirm (Halt 4, danach liegt der Röhrenmonitor wieder flach). Dazwischen die Blöcke als Textur. Der Onlinekatalog wird neu gestaltet (Filterleiste, Kacheln, Suchfeld, Schloss-Feld); Texte nur aus den Fakten oben, keine erfundenen Produktnamen oder Preise.
- Ein Rezept `werkzeug/haltepunkte/modernisierung.mjs` und ein Weg `WEG` im Tron-Raster sind neu (Bestand: Keyframe-Kamera, siehe Offene Punkte). Der Bestand mit einer einzigen Lesestelle wird zu vier Haltepunkten.

Anordnung: Breitbild wie im Bestand (Röhrenmonitor links, Flachbildschirm rechts, Punkt und Kamera von vorn). Die Blöcke fliegen zwischen den Geräten auf der Bogenfläche, der Weg des Punktes läuft vorn davor.

## 4. Weg des Punktes

Alles im Tron-Raster, nur achsparallele Geraden und Viertelkreise (Radius mindestens `TRON.R_MIN` .045), auf der Kameraseite (vorn), nie hinter einem Gerät. Koordinaten stehen erst beim Bau fest ([offen], hängen am Rezept).

1. **Eintritt:** Der Punkt kommt vom Ausgang der Szene 1 im Eingang der Insel an (`start: "eingang"`, erste Strecke in −z), läuft auf dem Bogen nach vorn an die Vorderkante des Satzes und bleibt zu Halt 1 vor dem Satz stehen.
2. **Zu Halt 2:** Vorn am Satz vorbei zum Fuß des Röhrenmonitors, Viertelkreis, Stecker an der Unterkante der Vorderseite. Im Gerät keine Linie: der Punkt ist der Zeiger, der die drei Stellen kringelt.
3. **Zu Halt 3:** Austritt rechts am Gehäuserand, die Linie läuft vorn auf der Bogenfläche zwischen den Blöcken und der Kamera (die Blöcke fliegen dahinter), zum Fuß des Flachbildschirms, Stecker. Der Punkt ist wieder Zeiger, bleibt beim Wandern der Blöcke im Display.
4. **Zu Halt 4:** Austritt vorn aus dem Fuß des Flachbildschirms; er bleibt dort für den Onlinekatalog stehen. Beim Flachlegen des Röhrenmonitors läuft er (Zierfigur Treppe auf der Bogenfläche, nur in der Fahrt, Tron-konform) zur Vorderkante der Frontwand und steht dort für den Schlusstext.
5. **Austritt:** Nach dem letzten Halt, ohne eigenen Halt, geradeaus nach vorn zum Ausgang der Insel, als Datenimpuls (Marke `puls`); dort übernimmt die Schiene ohne Sprung (`E: { schiene: {} }`). Auf jeder Fahrt ist der Punkt im Bild (Prüfung mit `haltepunkte-pruefen.mjs`).

## 5. Tempo

Richtwerte aus der Eröffnung: Fahrten 1,5 bis 3 s. Alle Zeiten sind Vorschläge zur Abnahme, gemessen wird erst nach dem Bau.

| Halt | Fahrt dorthin (s) | Ereignis (s) | Inhalt der Ereigniszeit |
|---|---|---|---|
| 1 satz | – (t 0, Anschluss von Szene 1) | 3,0 | Überschrift 1,0, Bastellinien 1,0 (überlappt), Satzdruck 1,0 |
| 2 alt | 2,4 | 4,5 | Aufklappen 1,5, Seite 0,5, drei Kringel je 0,8 |
| 3 mit | 2,2 | 5,5 | Hochklappen 1,2, fünf Blöcke im Abstand 0,6 s mit 1,0 s Flug, Einrasten 0,3 |
| 4 neu | 2,0 | 6,0 | Filterleiste 0,8, Farbwahl 0,7, Kacheln 0,7, Händlerfeld 0,6, Flachlegen 1,8, Druck 0,7 |

Summe Fahrten 6,6 s (dazu der Datenimpuls zum Ausgang, 2,5 s, ohne Halt), Ereignisse 19,0 s. Lesezeit je Halt: Text mit rund 250 Zeichen braucht am Handy etwa 8 bis 10 s Ruhe; das ist das Scrollen des Besuchers, nicht die Ereigniszeit.

## 6. Anschluss

Ring: zweite Szene hinter 1 Neue Website, vor 3 Shops; der Eingang ist der Ausgang von Szene 1, der Ausgang führt in Szene 3 (Lagerschild mit Regal und Karton, Beginn bei `start: "eingang"`). Speiche: ja, wie jede Szene über die Karte (Station 2), Lage am Ring und Ecke ([offen]) richtet sich nach der Karte, die erst beim nächsten Bau der Eröffnung auf die neue Reihenfolge umgestellt wird. Übergabe an Szene 3: Der Punkt verlässt Szene 2 mit dem Gedanken „Altes zieht um“, in Szene 3 beginnt „Neues wird gebaut“. In den Texten steht kein Hinweis auf die nächste Szene und kein Satz, der dort wiederkehrt.

## Handy hochkant

Eigene Gestaltung, nicht das verkleinerte Breitbild. Die Geräte stehen hintereinander (Röhrenmonitor hinten, Flachbildschirm vorn, wie im Bestand), die Blöcke schwenken seitlich aus, der Weg des Punktes läuft auf der Gegenseite, damit er nie hinter den Blöcken liegt. Je Halt ein Motiv ganz im Bild: Halt 2 nur der Röhrenmonitor, Halt 4 erst der Flachbildschirm, dann der flach liegende Röhrenmonitor mit dem Schlusstext. Bildschirmentwürfe für Hochformat eigens (Katalogseite hochkant passt zur A5-Seite; Onlinekatalog einspaltig mit Filterleiste oben), Schrift im Bild 15 bis 15,5 px. Texte so gesetzt, dass keiner länger als etwa sechs Zeilen wird. Halteleiste mit vier Punkten.

## Offene Punkte

1. **Livegang:** Erik nennt Anfang Dezember 2026, das Wiki (Stand 03.11.2026) nennt Montag, 23.11.2026. Im Text steht kein Datum und keine Aussage, dass der Katalog live ist; „ist als Nachfolger gebaut“ stimmt für beide Fälle. [offen] Nach dem Livegang Link und Wortlaut anpassen.
2. **Freigabe CASARO:** Entschieden (Erik, 05.11.2026): CASARO Textil steht mit Namen und nachgebauter Katalogseite in der Szene.
3. **Vier Halte:** Der frühere Halt 4 „neu“ und Halt 5 „bleibt“ sind zu einem Halt zusammengelegt (Erik, 05.11.2026); er trägt vier Sätze mit rund 70 Wörtern. Am Handy beim Bau prüfen, ob der Text in sechs Zeilen passt, sonst Text auf Flachbildschirm und liegende Frontwand verteilen, ohne einen weiteren Halt. [offen]
4. **Lage des Textes in Halt 1:** Druck auf dem Bogen oder auf der noch flachen Frontwand des Röhrenmonitors; beim Bau prüfen, welche Seite der Frontwand beim Flachlegen sichtbar ist.
5. **Rundung:** „rund 400 Artikel in rund 50 Produktfamilien“; die genauen Zahlen schwanken je Stand und stehen deshalb nicht in der Szene.
6. **Größenbeispiel „30x150 cm“ / „30x50 cm“:** belegt im Wiki (Seite 7), aber aus der Textebene des PDF, nicht aus dem Druck; das Bild zeigt es als Hinweis auf „etwas stimmt nicht“. [offen] Soll es als Beispiel bleiben oder allgemeiner gezeigt werden?
7. **Längen:** `track` und Szenenlänge (`stationen.js`) richten sich nach den Halten, Wert beim Bau.
8. **Shopify-Umzug** gehört nur in den Leistungssatz; ein Beleg dazu fehlt. [offen] Erik, ob später einer folgt.
