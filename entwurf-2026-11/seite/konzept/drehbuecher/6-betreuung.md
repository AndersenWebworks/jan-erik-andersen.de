# Drehbuch Szene 6: Betreuung und Absicherung

Stand 05.11.2026, Entwurf (noch nicht abgenommen, nichts gebaut). Vorlage: `konzept/netz/DREHBUCH-NETZ.md` Abschnitt 5. Rahmen: `konzept/GESAMTDREHBUCH.md` (Szene 6 von 0 bis 9, nach 5 Gestaltung, vor 7 Werdegang). Bestand: `betreuung.js` (Bildschirm mit Update-Schild, Tischuhr, Aufstellkalender). Bauregeln: `SZENENBAU.md`.

## 1. Aussage

Nach der Szene weiß der Besucher: Bei Jan-Erik Andersen läuft eine Website weiter, weil jemand regelmäßig nachsieht, und er betreut Seiten seit Jahren (Gerwing seit 2023, Woodshed Studio und Dark Fortress seit 2018). Das schließt das „Leben einer Website“ ab. Es wird weder gedrängt noch gewarnt, die Lücke in den Plugins ist nur der Grund.

## 2. Text je Halt

Vier Halte, ein Halt je Motiv (Titel mit Bildschirm, Uhr, Kalender, Beleg). Bildschirm und Uhr bleiben getrennte Halte, weil sie hochkant nicht gemeinsam ins Bild passen (siehe 7).

| Halt | Motiv im Bild | Text wörtlich | Ereignis bei Ankunft |
|---|---|---|---|
| 1 `titel` | Überschrift „Betreuung und Absicherung“ liegend auf dem Bogen (Handy zwei Zeilen), darunter der Leistungssatz; dahinter der Bildschirm mit der Plugin-Liste der WordPress-Verwaltung, Update-Zeile nah | „Updates, Sicherheit und Sicherungen laufen regelmäßig, und kleine Änderungen sind schnell erledigt. Sie müssen nicht daran denken.“ | Lettern stehen aus dem Bogen auf, danach erscheint der Satz (Leistungssatz aus `TEXTE-LEISTUNGEN.md`, nur hier); dann springt am Bildschirm das rote Update-Schild („Update verfügbar“) an der Zeile auf, der Balken läuft durch die Zeile, das Schild wird zum Haken. Kein weiterer Satz. |
| 2 `uhr` | Tischuhr, Satz unter dem Zifferblatt | „Bei einer bekannt gewordenen Lücke in einem WordPress-Plugin beginnen die ersten Angriffe oft schon am selben Tag.“ | Zeiger rasen, solange der Satz einblendet, dann laufen sie ruhig weiter (Quelle Patchstack, State of WordPress Security in 2026) |
| 3 `kalender` | Aufstellkalender mit umschlagenden Blättern, Satz auf dem Fuß | „Ich halte Ihre Seite deshalb laufend aktuell und sehe regelmäßig nach, ob sie sauber läuft.“ | Blätter mit Haken schlagen Monat für Monat um (Jan bis Jun), dann erscheint der Satz |
| 4 `beleg` | Kalender mit drei Schildchen davor, Überblick über alle Gegenstände | „Wenn Ihre Seite jemanden braucht, der sich kümmert, schreiben Sie mir.“ | Drei Schildchen klappen auf: „Gerwing, seit 2023“, „Woodshed Studio, seit 2018“, „Dark Fortress, seit 2018“ (Überschrift „laufend betreut“, keine Sätze); danach der Text, „schreiben Sie mir“ ist der Link zu `kontakt` |

Der frühere Halt `bildschirm` ist in Halt 1 aufgegangen. Der Satz „Wer ich bin und woran ich gearbeitet habe, zeigt der nächste Abschnitt.“ entfällt.

Belege geprüft: Gerwing „seit 2023, Umsetzung und laufende Betreuung“ steht in `index.html` Z. 454. Woodshed Studio und Dark Fortress „Betreuung seit 2018“ stehen in `.claude/context/PROJEKT-HISTORY.md` (Stand 14.04.2026, die April-Übersicht) und beide Logos auf `projekte/index.html`. Der Shop-Satz von Szene 3 wird nicht wiederholt; hier steht nur die Betreuung. Der Satz „vergehen oft nur Stunden“ entfällt (ersetzt wie im Gesamtdrehbuch, Abschnitt 5 Punkt 3).

## 3. Modelle und Anordnung

Alle drei Gegenstände stehen schon, Lage unverändert (`betreuung.js`): Bildschirm Mitte x -1,8 (Fuß z -1,6 bis -0,8), Uhr x 2,6 bis 4,7 (Front z 0,3), Kalender x 6,4 bis 8,6 (Fuß z 1,7), Bogen x -5,6 bis 9,2. So bleibt die Kamerabahn von links nach rechts ruhig.

Änderungen am Bestand:
- Uhr, Text: `T1` (`K.print`) bekommt den neuen Satz, Umbruch in fünf Zeilen: „Bei einer bekannt gewordenen“ / „Lücke in einem WordPress-“ / „Plugin beginnen die ersten“ / „Angriffe oft schon am“ / „selben Tag.“ Ebenso Kommentar und Text in `betreuung.js` Z. 7 und 164 sowie `index.html` Z. 437.
- Uhr, Zeiger: Der Satz sagt jetzt „Tag“ statt „Stunden“. Vorschlag: Minutenzeiger rast länger (statt 3 Runden etwa 24, Stundenzeiger folgt), `TURNS` und `minutes()` anpassen. Reine Darstellung, im Bau zu prüfen.
- Bildschirm (Halt 1): Schildschrift größer (Bestand .082 Welteinheiten, am Handy rund 7 px), damit sie am Halt mindestens 15 px hat (Regel Bildschirminhalt als HTML, Grundsatz 8 in `SZENENBAU.md`).
- Neu: Leistungssatz als Print auf dem Bogen unter der Überschrift (Halt 1); drei Schildchen als kleine Faltschachtel-Aufsteller vor dem Kalender (Halt 4, Stil wie die Uhr); Link „schreiben Sie mir“ als HTML-Element.
- Neu: Haltepunkte-Rezept `werkzeug/haltepunkte/betreuung.mjs` (Vorbild `eroeffnung.mjs`), Szene bekommt Tron-Weg und `E: { schiene: {} }` am letzten Halt.

## 4. Weg des Punktes

Eintritt: aus dem Eingang der Insel (`start: "eingang"`) übernimmt der Punkt vom Ausgang von Szene 5 und läuft links vorn am Bogenrand an. Alle Strecken liegen vorn auf der Kameraseite, nur achsparallel mit Viertelkreisen; Koordinaten sind Vorschläge und werden im Bau mit `linie-pruefen.mjs` gemessen.
- Halt 1: Punkt steht vor der liegenden Überschrift am Bogenrand links (nicht über den Lettern). Nach dem Satz fährt er ohne neuen Halt am linken Bogenrand nach hinten, dann nach rechts, Treppe als Zierfigur (nur Fahrt), und steckt als Stecker unten in die Vorderkante des Bildschirmfußes (z -0,8); dort läuft das Update-Schild, der Punkt steckt im Fuß. Der Halt 1 bleibt ein Halt, die Kamera zeigt Bogen und Bildschirm in einem Bild.
- Fahrt 1 nach 2: Austritt rechts am Fuß, an der Vorderkante des Bogens nach rechts, Stecker unten in den Sockel der Uhrfront.
- Fahrt 2 nach 3: Austritt rechts der Uhr, Zacke am Boden (Zierfigur), vor dem Kalender her, Stecker in den Kalenderfuß vorn.
- Fahrt 3 nach 4: kurz zurück zur Mitte des Kalenderfußes, der Punkt steht vor den Schildchen (kein Stecker).
- Austritt: rechts über die Bogenkante (x 9,2) zum Ausgang der Insel, von dort der Fluss zur Werdegang-Treppe.

## 5. Tempo

Richtwerte aus der Eröffnung (Fahrten 1,5 bis 3 s); Lesehalte so lang, wie der Text braucht, der Besucher scrollt weiter.

| Halt | Fahrt | Ereignis | Hinweis |
|---|---|---|---|
| 1 `titel` | 2,5 | 5,0 (Lettern 1,4, Satz 1,0, Schild 0,5, Balken 1,7, Haken 0,4) | Anfahrt von Szene 5 langsam, Satz zuerst, Update-Schild danach; Handy: Kamera nah an der Update-Zeile |
| 2 `uhr` | 2,0 | 2,4 (Satz nach 0,5, Zeiger rasen 1,6) | Satz erst, wenn Kamera steht |
| 3 `kalender` | 2,4 | 3,0 (sechs Blätter je 0,35, Satz danach) | Blätter erst bei Ankunft |
| 4 `beleg` | 1,8 | 2,2 (Schildchen je 0,3, Text danach) | Austritt `schiene` |

## 6. Anschluss

Lage: Station 6 in der Seitenreihenfolge (`GESAMTDREHBUCH.md` Abschnitt 3), Kamera fährt wie bisher stetig vorwärts. Speiche zum Ring: nein, die Entscheidung fällt beim Ring-Bau (nach zwei Szenen auf dem Ring, `DREHBUCH-NETZ.md` Abschnitt 8). Übergabe an 7 Werdegang: der Satz „Wer ich bin …“ entfällt; der Punkt läuft nach Halt 4 ohne Text zum Eingang der Treppe (Wechsel von „was“ zu „wer“). Eingang von Szene 5: Punkt wird am Insel-Eingang übernommen. Konversion (`DREHBUCH-NETZ.md` Abschnitt 7): Ausgangssatz mit Link zu `kontakt`, Kontakt bleibt zusätzlich in der Kopfzeile.

## 7. Handy hochkant

- Bildschirm (in Halt 1) und Uhr (Halt 2) bleiben getrennte Halte, weil Bildschirm (3,6 breit) und Uhr zusammen hochkant zu klein würden; Bestand zeigt Handy nur die Uhr (`ntilt`).
- Halt 1: Überschrift in zwei Zeilen („Betreuung und“ / „Absicherung“), Satz darunter, Rand .05. Danach fährt die Kamera innerhalb des Halts steil von oben auf die obere Bildschirmhälfte, Update-Zeile füllt etwa 85 % der Breite, Schildschrift mindestens 15 px; ist das am Handy ein Bild zu viel, zwei Kamerastellungen im selben Halt prüfen.
- Halt 4: drei Schildchen untereinander statt nebeneinander, Text darunter, Link mit mindestens 44 px Tippfläche.
- Alle Texte mindestens 15 px, Motiv ganz im Bild (Prüfung `haltepunkte-pruefen.mjs alle betreuung`).

## 8. Offene Punkte

- [offen] Soll Woodshed Studio und Dark Fortress öffentlich genannt werden? Die Quellen bestätigen „Betreuung seit 2018“, beide Logos stehen schon auf `projekte/index.html`; Eriks Freigabe für die Szene steht aus.
- [offen] „regelmäßig“ oder „monatlich“ im Kalendersatz? Der Kalender blättert Monat für Monat, der Text sagt nur „regelmäßig“ (Reaktionszeiten und Intervall sind nicht belegt).
- [offen] Ausgangssatz („Wenn Ihre Seite jemanden braucht, der sich kümmert, schreiben Sie mir.“) ist Vorschlag, Erik bestätigt Ton und Inhalt.
- [offen] Doppelung: „laufen regelmäßig“ (Halt 1) und „laufend aktuell“ (Halt 3) liegen nah beieinander, Wortlaut des Leistungssatzes ist aber vorgegeben.
- [offen] Zeigerlauf der Uhr (24 Runden) ist Vorschlag; Koordinaten des Wegs sind Vorschläge.
- [offen] Gerwing-Beleg steht nur als Schildchen, ohne Satz; Eriks Wunsch, ob ein Satz nötig ist, ist ungeklärt.
