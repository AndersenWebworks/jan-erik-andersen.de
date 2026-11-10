# Drehbuch Szene 9: Kontakt

Stand 05.11.2026, Entwurf zur Abnahme durch Erik. Nichts davon ist gebaut. Grundlage: `konzept/GESAMTDREHBUCH.md`, `konzept/netz/DREHBUCH-NETZ.md` (Abschnitt 1, 5 und 7), `abschluss.js` (Kontaktkarte, `dotEnd`), `werkzeug/beats/agenturen.mjs` (Halt „kontakt“), `eroeffnung.js` und `haltepunkte/eroeffnung.js` (Halt „start“, Podest), Kontaktdaten aus `index.html`.

## 1. Aussage

Der Besucher weiß nach der Szene, wie er Erik erreicht (Mail, Telefon, LinkedIn), dass er mit einem Satz zu seinem Vorhaben anfangen kann und dass Erik im Raum Plau am See sitzt. Erfolg der ganzen Seite ist eine Mail oder ein Anruf. Danach schließt sich der Kreis: Der Punkt läuft zum Namen zurück, mit dem die Seite begonnen hat.

## 2. Text je Halt

Drei Halte, der dritte ohne neuen Text. Die Daten stehen unverändert wie in Kopfzeile, Kontaktblatt und Fußzeile, kein Lebenslauf als PDF.

| Halt | Motiv im Bild | Text wörtlich | Ereignis bei Ankunft |
|---|---|---|---|
| 9.1 | Kontaktkarte auf der Tafel, frontal, Überschrift groß | Schreiben Sie mir, worum es geht. Derzeit habe ich Kapazität frei, Konditionen nenne ich Ihnen auf Anfrage. | Karte klappt auf, der Punkt setzt sich als Schlusspunkt hinter „geht“ |
| 9.2 | dieselbe Karte, Ausschnitt auf die drei Zeilen | Mail: mail@andersen-webworks.de. Telefon: +49 38733 270015. LinkedIn: andersen-erik. Ich sitze im Raum Plau am See. | Drei Zeilen werden zu Links (`mailto:`, `tel:`, `https://www.linkedin.com/in/andersen-erik/`), Fläche je Zeile mindestens 44 px hoch |
| 9.3 | Podest mit Eriks Namen, Startbild der Eröffnung (Wortmarke „Jan-Erik Andersen.“) | keiner | Punkt setzt sich als Schlusspunkt hinter „Andersen.“, Linie schließt den Kreis |

Keine Privatadresse, keine Kundenstimmen, kein Hinweis auf Stundensatz.

## 3. Modelle und Anordnung

- Bestand `abschluss.js`: Kontaktkarte rechts auf der Projekttafel (Überschrift in zwei Zeilen, drei Kontaktzeilen, kontaktBox mit Links), Punkt klettert am rechten Rand der Karte hoch und sitzt als Schlusspunkt hinter „geht“.
- Änderung: Der Punkt bleibt nicht am Seitenende dort sitzen, sondern löst sich nach 9.2 wieder von der Karte (`dotEnd` bekommt einen Austritt). Die Zeile „Ich sitze im Raum Plau am See“ kommt als vierte Zeile unter die Links (Karte etwas höher). Alles andere bleibt.
- 9.3 braucht kein neues Modell: Podest und Wortmarke aus `eroeffnung.js`, Kamera und Rezept aus `haltepunkte/eroeffnung.js` (Halt „start“, Breitbild und hochkant).

## 4. Weg des Punktes

Er sitzt auf 9.1 hinter „geht“. Zu 9.3: Er löst sich von der Karte, läuft an der Tafel nach unten zum Boden und im Tron-Raster (nur achsparallel, Ecken mit Viertelkreisen, Radius nicht unter `TRON.R_MIN` .045) vom Ring auf die Speiche, die gerade zur Mitte führt, am Tisch der Eröffnung vorbei zum Podest. Dort fährt er an der Stufenkante hoch und setzt sich hinter „Andersen.“ an die Stelle, von der er in der Eröffnung losgelaufen ist (roter Schlusspunkt). Dieselbe Kamera wie Halt „start“ begleitet ihn von der Seite und endet im Startbild. Der Punkt ist auf der ganzen Fahrt sichtbar. Schlussbild: Name, Wortmarke, Punkt, Kopfzeile mit „Kontakt“ und „Übersicht“, Fußzeile mit den Kontaktdaten; keine neue Textzeile, kein Kernsatz. Entscheidung Erik, 10.11.2026: Im Schlussbild steht keine auslaufende Linie unter „Andersen.“; die rote Linie wird dort ausgeblendet, nur der Punkt bleibt (am Desktop lief sie bis dahin als feiner Strich unter dem Namen aus; noch nicht umgesetzt).

## 5. Tempo

| Halt | Fahrt | Ereignis | Lesen |
|---|---|---|---|
| 9.1 | 2 s (Schwenk von der Tafel, aus Szene 8) | 1,5 s (Karte, Punkt) | 6 s |
| 9.2 | 1,2 s (Heranfahren) | 1 s (Links) | solange der Besucher will, kein Auto-Weiterlauf |
| 9.3 | etwa 5 s (längste Fahrt der Seite, ein Scrollstoß) | 1,5 s (Schlusspunkt, Linie schließt) | bleibt stehen |

Die Rückfahrt ist die längste Fahrt der Seite und darf es sein: Sie ist der Schluss, kein Übergang. Ein Scrollstoß ist ein Halt.

## 6. Anschluss

Lage auf dem Ring: letzte Szene (nach Szene 8). Linearer Weg laut Netz: letzte Szene, Speiche, Podest. Zurückscrollen läuft die Fahrt rückwärts. Beim Weiterscrollen auf 9.3 geschieht nichts (Vorschlag, [offen]); „Übersicht“ und die Wortmarke in der Kopfzeile führen weiter zur Karte der Eröffnung. „Kontakt“ in der Kopfzeile springt von überall zu 9.1 oder öffnet das Kontaktblatt, wie heute.

## Handy hochkant

- Karte hochkant ganz im Bild (5 % Rand), Überschrift groß, drei Kontaktzeilen untereinander. Die Links sind echtes HTML auf der Karte (wie die Stationen der Eröffnungskarte), Tippfläche mindestens 44 px; `tel:` startet den Anruf direkt.
- Schrift 14,8 bis 15,5 Entwurfs-px, Mailadresse ohne Umbruch (ganze Zeile in der Breite). Messung der kleinsten Schrift mit `haltepunkte-pruefen.mjs`.
- 9.3 hochkant: Startbild der Eröffnung mit zwei Stufen am Podest (Vorderseite, Deck „Andersen.“, Deck „Jan-Erik“), der Punkt setzt sich auf das untere Deck.

## Offene Punkte

1. **Pflegesatz, vor Livegang prüfen:** „Derzeit habe ich Kapazität frei, Konditionen nenne ich Ihnen auf Anfrage.“ Der Satz bleibt in 9.1, muss aber vor dem Livegang geprüft und geändert werden, sobald Erik ausgebucht ist.
2. Bleibt der Schluss ohne neuen Text, oder soll auf dem Podest eine Zeile wie ein Schlussgruß stehen? Vorschlag: ohne, weil Name und Kernsatz der Eröffnung genügen.
3. Verhalten beim Weiterscrollen auf 9.3: nichts (Vorschlag) oder Rücksprung zur Karte.
4. Die kürzeste Antwortzeit auf eine Mail wird nicht versprochen; Erik nennt keine.
5. Ob ein Google-Zitat einmal als einzelner Satz an einer Stelle stehen soll, bleibt offen; die Kundenstimmen sind gestrichen.
6. Bei Scrollen vor dem Laden der 3D-Ansicht bleibt der Fallback `#kontakt` in `index.html` mit denselben Links und dem Zusatz „Ich sitze im Raum Plau am See“ (zu übernehmen im Bau).
