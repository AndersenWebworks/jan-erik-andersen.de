# Drehbuch Szene 7: Werdegang

Stand 05.11.2026, Entwurf zur Abnahme durch Erik. Nichts davon ist gebaut. Grundlage: `konzept/GESAMTDREHBUCH.md`, `konzept/netz/DREHBUCH-NETZ.md` (Abschnitt 5), `werdegang.js`, `kamera/werdegang.js`, `werkzeug/beats/werdegang.mjs`, Fallback in `index.html` (`#werdegang`), `.claude/context/ERIK-PORTRAIT.md` und `PROJEKT-HISTORY.md`.

## 1. Aussage

Der Besucher weiß nach der Szene, wer die Arbeit der Szenen 1 bis 6 macht: jemand, der mit Gestaltung angefangen hat und dann Spiele, Qualitätssicherung, Agenturarbeit und Firmengruppen-Projekte dazugenommen hat. Der Wechsel geht von „was“ zu „wer“. Erfahrung steht als Referenz (Stationen, Kunden), nicht als Jahresreihe; es folgt keine lückenlose Vollzeitfolge, weil die Quellen sie nicht hergeben.

## 2. Text je Halt

Sechs Halte: fünf Stufen und die Trittfläche oben. Ton locker, sachlich, Ich-Form. Zeiträume nur dort, wo sie schon im Fallbacktext der Seite stehen (YOOtheme 2017, Tangram 2017 bis 2023, Runden Group 2023 bis 2025, Webworks seit 2018). Die Setzstufe trägt nur den Stationsnamen (und den belegten Zeitraum), die Zusatzzeilen von heute entfallen, weil sie sonst neben dem Halt-Text doppelt stünden.

| Halt | Motiv im Bild | Text wörtlich | Ereignis bei Ankunft |
|---|---|---|---|
| 7.1 | Stufe 1, Setzstufe „Pixel Arrays · HTK Hamburg“, Pixelkachel | Angefangen habe ich mit Gestaltung: Mit Pixel Arrays war ich zum ersten Mal selbstständig, mit Webdesign und Fansites für Spiele. Dazu kam das Zertifikat in Multimedia Design bei der HTK Hamburg. | Lettern „Werdegang“ stehen auf, Stufe 1 hebt sich, Pixelkachel druckt sich |
| 7.2 | Stufe 2, Setzstufe „Gamersunity · PahuPahu · Games“, Steuerkreuz | Bei Gamersunity habe ich Portale für Spielefansites gestaltet, Redaktion gemacht und Verantwortung für ein Team getragen. Eigene Spielprototypen entstanden als PahuPahu in Flash und Haxe, später kam Qualitätssicherung bei Goodgame Studios und Deep Silver FISHLABS dazu. | Stufe 2 hebt sich, Zeichen faltet auf |
| 7.3 | Stufe 3, Setzstufe „MediaPunk · Commodule · YOOtheme“, Laptop mit Website | Danach habe ich Websites für Künstler und Entertainer gebaut (MediaPunk) und Onlineshops (Commodule). Kurz war ich außerdem im Produktsupport bei YOOtheme, dessen Pro-Framework ich bis heute einsetze. | Stufe 3 hebt sich, Bildschirm schaltet die Website ein |
| 7.4 | Stufe 4, Setzstufe „Tangram · 2017 bis 2023 · Andersen Webworks · seit 2018“, Tangram-Zeichen | Bei der Werbeagentur Tangram war ich von 2017 bis 2023 Frontend-Entwickler, unter anderem für Nissen, EMPORE und das Shop-Frontend von BIG Arbeitsschutz. Seit 2018 arbeite ich daneben selbstständig als Andersen Webworks. | Stufe 4 hebt sich, sieben Tangram-Teile legen sich zusammen |
| 7.5 | Stufe 5, Setzstufe „Runden Group · 2023 bis 2025“, Browserfenster | Für die Runden Group habe ich als freier Partner viele Websites und Anwendungen der Firmengruppe umgesetzt. | Stufe 5 hebt sich, Fenster öffnet sich |
| 7.6 | Trittfläche der obersten Stufe, Druck „Womit ich arbeite“ | Womit ich arbeite. Plattformen: WordPress, WooCommerce, YOOtheme Pro. Anbindungen: Salesforce, Concludis. Frontend: HTML, CSS, JavaScript. Arbeitsweise: Kundenabstimmung, Projektorganisation, QA und Fehleranalyse. Sprachen: Deutsch (Muttersprache), Englisch. | Übersicht druckt sich von hinten nach vorn, Zeile für Zeile |

Gestrichen in 7.6 (Erik, 05.11.2026): „CRM- und ERP-Systeme, Umzug von Shopify“, denn ERP und Shopify-Umzug sind nur Angebot, kein Beleg. „Englisch (verhandlungssicher)“ ist zu „Englisch“ verkürzt, das Niveau ist offen (Offene Punkte 8).

Absichtlich nicht in der Szene: Gerwing (Szenen 3 und 6), WBG-Portal und seine Anbindungen (Szene 4), Kundenstimmen, die Tochter RPLC, Lebenslauf als PDF. Halt 7.6 ist eine Aufzählung wörtlich aus dem Bestand und nennt dieselben Namen wie Szene 4 nur als Stichwort, nicht als Satz.

## 3. Modelle und Anordnung

- Bestand `werdegang.js`: Treppe mit acht Stufen (Pixel Arrays, HTK, Games, Freiberufliche Webprojekte, YOOtheme, Tangram, Runden Group, Gerwing), Zeichen je Stufe, Übersicht auf der Trittfläche der obersten Stufe.
- Änderung: acht Stufen werden fünf Stufen (Pixel Arrays mit HTK, Games, Webprojekte, Tangram mit YOOtheme, Runden Group), dazu die Trittfläche als Halt 7.6. Die Stufe Gerwing entfällt; die Übersicht rückt auf die Trittfläche der Runden-Stufe. Die Zeichen Urkunde (HTK), Sprechblasen (YOOtheme) und Pflaster/Shop (Gerwing) entfallen; Laptop, Tangram und Browserfenster bleiben, das Steuerkreuz bleibt. Zeilenumbrüche Desktop und Handy für die neuen Texte neu setzen (`ROWS`, `d` und `n`).
- Anordnung unverändert: Treppe wächst nach rechts oben, Text links an der Setzstufe, Zeichen rechts auf der Trittstufe, Kamera frontal vor der Setzstufe.

## 4. Weg des Punktes

Eintritt vom Ring aus Szene 6 auf dem Boden vor der Treppe (Tron-Raster, achsparallel, Viertelkreis in die Szene). Er steigt Stufe für Stufe mit, wie heute der rote Faden: an der linken Textkante senkrecht hoch, auf der Trittfläche ein Stück nach rechts, an der nächsten Kante wieder hoch. Das ist eine Treppenfigur aus Geraden und Viertelkreisen (SZENENBAU, Zierfigur erlaubt) und steht an den Halten oben links neben dem Text, immer im Bild. Auf 7.6 läuft er an der Übersicht entlang. Austritt: hinter der obersten Stufe vom Rand hinunter zum Boden, dann auf den Ring zu Szene 8.

## 5. Tempo

| Halt | Fahrt | Ereignis | Lesen |
|---|---|---|---|
| 7.1 | 2,5 s (vom Ring, Lettern laufen mit) | 1,5 s | 7 s |
| 7.2 bis 7.5 | je 1,8 s (eine Stufe hoch) | je 1,2 s | je 5 s (7.2 und 7.4 sieben) |
| 7.6 | 2 s (Kamera steigt auf die Trittfläche) | 2,5 s (fünf Zeilen) | 8 s |

Bei Scrollen genau ein Halt je Stoß. Richtwert Szene: etwa 40 bis 45 s Gesamtzeit, wenn jemand nur durchscrollt, deutlich weniger.

## 6. Anschluss

Lage auf dem Ring: zwischen Szene 6 (Betreuung) und Szene 8 (Zusammenarbeit). Ob eine Speiche zur Mitte hier ansetzt, hängt an der Ringplanung (neun Szenen auf dem Ring, [offen] bis zur Lage aller Szenen). Der Ausgang führt in den Anfang der Zusammenarbeit: Auf „Womit ich arbeite“ folgt dort das „Wie“.

## Handy hochkant

- Entwurfsfläche je Setzstufe ungefähr so groß wie die Anzeige im Bild; Schrift 14,8 bis 15,5 Entwurfs-px, Gewichte 400 bis 600 (SZENENBAU).
- Treppe schmaler und höher als am Desktop (heutiges `N`-Layout): Text mittig, Zeichen dahinter. Die Sätze 7.1, 7.2 und 7.4 brauchen rund vier bis sechs Zeilen; Umbruch von Hand in `n`.
- Ein Halt je Stufe (7.1 bis 7.5), Stufe ganz im Bild mit 5 % Rand. Übersicht 7.6 hochkant als eine Spalte mit fünf Blöcken; Mindestgröße der Schrift am Gerät messen (`haltepunkte-pruefen.mjs`).

## Offene Punkte

1. Zeiträume der frühen Stationen: Pixel Arrays (Seite: 2000 bis 2006, Portrait: 1999 bis 2006), Gamersunity, PahuPahu, MediaPunk, Commodule (Portrait: je 2000 bis 2010). Das Drehbuch nennt sie nicht; Erik kann sie bestätigen oder bei Referenzen bleiben.
2. Webworks: Seite sagt „seit 2018“, Portrait nennt 2010 als Gründung; der bisherige Fallback sagt „seit 2010 Freiberufliche Webprojekte“. Das Drehbuch nimmt nur 2018. Bestätigung nötig.
3. Gamersunity: `docs/FASSUNG-2026-11.md` hatte die Station aus der Games-Stufe gestrichen (Spielejournalismus). Der Auftrag nennt sie mit Portaldesign, Redaktion, Teamverantwortung; Größe des Teams und Redaktionsrolle sind unbelegt, darum der Satz ohne Zahl.
4. Reihenfolge von YOOtheme und Tangram (beide 2017): Der Satz sagt nichts über ein „davor“ oder „danach“.
5. Runden Group: Beispiele wie Mitarbeitershop oder CSR-Report stehen in `PROJEKT-HISTORY.md`; ob sie genannt werden dürfen, ist nicht geklärt, darum nicht im Text.
6. Entfall der Gerwing-Stufe und der drei Zeichen (Abschnitt 3) bitte bestätigen.
7. Kundenstimmen bleiben gestrichen. Offen, ob ein Google-Zitat einmal als einzelner Satz an einer Stelle stehen soll (nicht in dieser Szene vorgesehen).
8. **Englischniveau:** Der Text sagt nur „Englisch“ (vorher „verhandlungssicher“). An Erik: Welches Niveau darf stehen?
9. ~~Goodgame Studios und Deep Silver FISHLABS als QA-Stationen in 7.2?~~ Entschieden: beide als QA, der Satz bleibt (Erik, 09.11.2026).
