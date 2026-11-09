# Drehbuch Szene 1: Neue Website

Szene 1 von 9 im Bogen „Leben einer Website“, direkt nach der Eröffnung. Stand 05.11.2026, Entwurf zur Abnahme durch Erik. Nichts davon ist gebaut. Grundlage: `GESAMTDREHBUCH.md`, `netz/DREHBUCH-NETZ.md` §5 und §7, `TEXTE-LEISTUNGEN.md`, `SZENENBAU.md`, `docs/FASSUNG-2026-11.md`. Beleg sind nur drei Live-Projekte, die Erik selbst gebaut hat und betreut; keine Runden Group.

## 1. Aussage

Wer eine neue Website braucht, bekommt sie von Erik aus einer Hand, und drei echte, laufende Seiten, die er gebaut hat und betreut, zeigen das (Onkologie Laatzen, Soundhealing Hamburg mit Mindblossom, Bäckerei Behrens). Der Besucher weiß danach: Erik baut eine Website von Anfang bis Livegang und bleibt Ansprechpartner; der Kontakt-Link sitzt klein am Rand des letzten Halts.

## 2. Text je Halt

Vier Halte, Wand und Geräte (Bestand: „Wand aus Geräten“). Alle Texte sind Druck auf den Bauteilen bzw. Bildschirmfoto, kein Text schwebt frei. Schrift am Handy mindestens 15 px im Bild.

| Halt | Motiv im Bild | Text wörtlich | Ereignis bei Ankunft |
|---|---|---|---|
| 1 `wand` | Rückwand mit Ablage und Front, die drei Geräte als leere Papiergeräte; Satz auf der Rückwand | „Vom ersten Gespräch bis zum Livegang aus einer Hand: Konzept, Gestaltung, Technik und Texte. Danach bleibe ich Ihr Ansprechpartner.“ (Leistungssatz aus `TEXTE-LEISTUNGEN.md`, ohne „ganz gleich, was für eine Website es wird“, entschieden von Erik 09.11.2026) | Wand, Ablage und Front klappen auf, die drei Geräte stehen als Umriss da, der Satz erscheint |
| 2 `onkologie` | Monitor mit Front darunter | Titel „Onkologie Laatzen“. „Für die hämatologisch-onkologische Praxis in Laatzen habe ich die Website gebaut und betreue sie.“ Adresse onkolaatzen.de (rot, anklickbar) | Gerät klappt auf, Bildschirmfoto der Startseite blendet ein, Text und Adresse erscheinen |
| 3 `soundhealing` | Laptop mit Front darunter | Titel „Soundhealing Hamburg“. „Für Mindblossom und Soundhealing Hamburg habe ich Website und WooCommerce-Shop gebaut und betreue beides.“ Adresse soundhealing-hamburg.de | wie Halt 2 |
| 4 `baeckerei` | Handy (hochkant stehend) mit Front darunter | Titel „Bäckerei Behrens“. „Für die Bäckerei Behrens in Plau am See habe ich die neue Website gebaut und betreue sie.“ Adresse baeckerei-behrens-plau.de. Klein am Rand der Front der Link „Kontakt“, ohne Satz | wie Halt 2, Foto der mobilen Ansicht; danach wird der kleine Link „Kontakt“ am rechten Rand der Front aktiv (ohne eigenen Satz) |

Hinweise: Der Satz zur Onkologie sagt jetzt „gebaut und betreut“ (Erik, 05.11.2026), vorher „betreue ich die Website und passe sie laufend an“. Die Titel stehen als eigene Zeile über dem Satz, der Satz wiederholt sie nicht als Zierde. Der frühere Satz „Wenn Sie eine neue Website planen, erzählen Sie mir kurz, worum es geht.“ entfällt, weil er Szene 9 doppelt; der Halt „ausgang“ entfällt mit ihm. Die Szene sagt nichts zu Shops, Umzug, Schnittstellen, Gestaltung oder Betreuung als Leistung; Mindblossom nennt den Shop nur als Tatsache am Projekt, ohne ihn als Shop-Beleg auszubauen (Szene 3).

## 3. Modelle und Anordnung

Bestand: `platzhalter.js` (`ausserdem(K, o)`), Wand aus Geräten mit Rückwand, Ablage, Front, Geräte Monitor, Laptop, Handy (Maße `SPEC`), `anzeige()` für das Bildschirmfoto, `verlinken()` für klickbare Geräte und Adressen; Bilder aus `bilder/projekte-bilder.js`.

- **Wiederverwendet:** Wand-, Ablage-, Front-Bau, `SPEC`, `anzeige`, `verlinken`, Druck von Titel, Satz und Adresse auf der Front, Anordnung nebeneinander auf einer Linie (je ein Gerät pro Projekt; Gerätearten wie im Bestand: Onkologie Monitor, Soundhealing Laptop, Bäckerei Handy).
- **Geändert:** (a) `PROJEKTE` auf drei Einträge, SiS-Wirkungsbericht fällt aus dieser Szene (Offene Punkte 3); der Eintrag „Mindblossom“ heißt in der Szene „Soundhealing Hamburg“ (Offene Punkte 4). (b) Die alte Zeitsteuerung (`BS`, `BUILD`, gleitende Kamera ohne Lesestelle) entfällt; stattdessen Haltepunkte nach `SZENENBAU.md`: Rezept `werkzeug/haltepunkte/neue-website.mjs`, feste Kamera je Halt, Ereignisse bei Ankunft. (c) Leistungssatz als Druck auf der Rückwand (neu) und kleiner Kontakt-Link am Rand der Bäckerei-Front (neu, ohne Schild und ohne Satz). (d) Neuer Szenenname statt `ausserdem` (Vorschlag `neuewebsite`: `folge.js`, `stationen.js`, `kamera/`, Karte „Neue Website“ statt gerwing als Ziel). (e) Bildschirmfotos aller drei Projekte neu aufnehmen (Erik, 05.11.2026), Format laut Kopf von `projekte-bilder.js`.
- **Anordnung:** Geräte links nach rechts in Reihenfolge der Halte, Abstand wie bisher. Die Kamera steht je Halt frontal vor dem Gerät samt Front, Rand .06 (Breitbild) bzw. .05 (hochkant).

## 4. Weg des Punktes

Eintritt vom Ring im Eingang der Insel, erste Strecke in −z (`start: "eingang"`), Übernahme ohne Sprung vom Vorgänger. Die Linie läuft am Boden vor der Front, nur achsparallel, an den Ecken Viertelkreise (`tron.js`, r ≥ `R_MIN`): erst in −z bis vor die Front, Viertelkreis nach rechts, dann in +x an allen drei Geräten entlang, mit Marken je Halt unter der Adresse des Geräts (der Punkt steht dort wie ein Lesezeichen, nie auf dem Gerät). Nach Halt 4 Viertelkreis in −z, hinter der rechten Wandkante entlang nach hinten, Austritt zum Ring, ohne Halt. Bei Halt 1 steht der Punkt vor der Mitte der Front im Bild. Auf jeder Fahrt bleibt er im Bild, die Kamera folgt ihm von vorn und leicht seitlich, damit die Wand ihn nicht verdeckt (Prüfung `linie-pruefen.mjs`, `haltepunkte-pruefen.mjs`). Kein Stecker: die Geräte sind Belege zum Anschauen, der Punkt geht nicht hinein.

## 5. Tempo

Fahrt = Kamera und Punkt, Ereignis = Aufbau und Text bei Ankunft. Richtwerte zur Abstimmung mit den Messwerten der Eröffnung; die Ruhe (Lesezeit in vh) legt das Rezept beim Bau fest.

| Halt | Fahrt | Ereignis | Lesezeit mindestens |
|---|---|---|---|
| 1 `wand` | 2,5 s (Eintritt) | 2,4 s (Wand 1,4 s, Satz 1,0 s) | 5 s |
| 2 `onkologie` | 2,0 s | 1,6 s (Gerät 1,0 s, Foto 0,3 s, Text 0,3 s) | 3 s |
| 3 `soundhealing` | 2,0 s | 1,6 s | 3 s |
| 4 `baeckerei` | 2,0 s | 1,6 s (dazu Link 0,3 s) | 3 s, dann weiter |

Fahrten zusammen 8,5 s, Ereignisse 7,5 s. Die Szene umfasst vier Halte; Länge in vh [offen], bis das Rezept gerechnet ist (alt: 650 vh Breitbild, 620 hochkant, `stationen.js`; mit weniger Geräten und Haltepunkten kürzer).

## 6. Anschluss

Lage auf dem Ring: Platz 1, links vom Tisch (Bild in `netz/DREHBUCH-NETZ.md` §1). Speiche ja: Der lineare Weg führt Rechner (hinten raus), Speiche, Szene 1; ein Klick auf „Neue Website“ in der Karte fliegt dieselbe Speiche. Bis Ring und Speichen gebaut sind (Bau-Reihenfolge Punkt 3 im Netz-Drehbuch), schließt die Szene auf dem heutigen Weg an. Übergabe an Szene 2 (Migration): Der Punkt läuft nach Halt 4 ohne Halt und ohne neuen Satz zum Ring weiter. Letzter Haltepunkt nimmt `E: { schiene: {} }`. Erste Fahrt von Szene 2 beginnt dort ohne Schnitt. Kontakt ist zusätzlich über die Kopfzeile immer erreichbar.

## Handy hochkant

- Szene wird zuerst hochkant gedacht (`SC` .82). Gerätegrößen laut `SPEC` skaliert; pro Halt ein Gerät mit seiner Front, Wand und Nachbargeräte nur als Rand.
- Halt 1: Satz auf der Rückwand in drei bis vier Zeilen, nur die Wandmitte im Bild; die drei Geräte als Umriss am unteren Rand sichtbar.
- Das Handy-Gerät (Bäckerei) steht hochkant und füllt das Bild am besten; Monitor und Laptop sind im Hochformat breit und klein, daher Kamera steiler (Neigung wie beim Tablett der Eröffnung) und Front-Text zweckmäßig größer. Schrift mindestens 15 px messen, dann festlegen.
- Der Satz wird auf der Front stärker umbrochen (vier bis fünf Zeilen). Die Adresse braucht eine Trefferfläche von mindestens 44 px; Tippen auf Gerät öffnet das Projekt in neuem Tab, Wischen scrollt weiter.
- Ohne 3D (Fallback in `index.html`) stehen dieselben Sätze als Liste mit denselben Links.

## Offene Punkte

1. **Nebensatz im Leistungssatz:** Fassung ohne „ganz gleich, was für eine Website es wird“ verwendet (das obere Ende soll führen). Entschieden: ohne Zusatz (Erik, 09.11.2026).
2. **Fotos:** Bildschirmfotos der drei Seiten vor dem Bau neu aufnehmen (Erik, 05.11.2026). Die Prüfung „kleinste Schrift ≥ 15 px“ kann an Fotos mit Seitentext anschlagen: entscheiden, ob Fotos ausgenommen werden oder nur Titel und Satz geprüft werden.
3. **SiS-Wirkungsbericht:** steht noch in `PROJEKTE` und im Fallback in `index.html`; laut Entscheidung nicht Beleg dieser Szene. Wohin der Beleg gehört (Gestaltung, Werdegang, entfällt), ist offen.
4. **Titel Soundhealing:** Vorschlag „Soundhealing Hamburg“ als Titel, Mindblossom im Satz; Erik bestätigt oder wünscht „Mindblossom“ im Titel.
5. **Kontakt-Link in Halt 4:** Ziel (Szene 9, Mail oder Kopfzeilen-Link) [offen]. Ein Satz dazu entfällt (Entscheidung Erik, 05.11.2026).
6. **Szenenname und Karte:** Umbenennung `ausserdem` zu `neuewebsite`, Karte zeigt „Neue Website“ mit Ziel auf diese Szene (heute vorläufig gerwing).
7. **Zeitangaben und Zahlen:** keine; zu den Projekten (Jahr der Seiten, Umfang) liegen keine belegten Angaben vor [offen], bleiben draußen.
