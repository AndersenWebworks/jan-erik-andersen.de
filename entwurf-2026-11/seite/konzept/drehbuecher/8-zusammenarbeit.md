# Drehbuch Szene 8: Zusammenarbeit

Stand 05.11.2026, Entwurf zur Abnahme durch Erik. Nichts davon ist gebaut. Grundlage: `konzept/GESAMTDREHBUCH.md`, `konzept/netz/DREHBUCH-NETZ.md` (Abschnitt 5 und 7), `abschluss.js` (Fließband mit Prüfrahmen, Projekttafel), `kamera/arbeitsweise.js` und `kamera/agenturen.js`, `werkzeug/beats/arbeitsweise.mjs` und `agenturen.mjs`, Eröffnungstexte in `inhalt/eroeffnung.js` (POSTEINGANG), Fallback in `index.html` (`#arbeitsweise`, `#agenturen`).

## 1. Aussage

Der Besucher weiß nach der Szene, auf welchen drei Wegen er mit Erik arbeiten kann (als Entwickler im Agenturprojekt, direkt als Unternehmen, auf Zeit im eigenen Team), dass alles vollständig remote läuft und dass Erik alles prüft, was er ausliefert. „Wie ich arbeite“ und „Zusammenarbeit“ sind hier eine Szene. Die Spalten der Tafel tragen dieselben Namen wie die drei Absender der Eröffnung (Agentur, Unternehmen, Team); wer sich dort wiedergefunden hat, findet seinen Weg wieder.

## 2. Text je Halt

Vier Halte. Die Sätze der Mails und ihrer Antworten werden nicht wiederholt. Tangram und Runden Group kommen hier nicht vor, weil beide im Werdegang stehen (Halt 7.4 und 7.5) und jeder Beleg hier denselben Satzinhalt doppeln würde. Der bisherige Satz „Agenturarbeit kenne ich von innen: sechs Jahre bei Tangram, danach als freier Partner der Runden Group“ entfällt deshalb, ebenso „allein statt Team“ und „eigene Abläufe“ aus dem Fallback (zu groß für eine ehrliche Beschreibung).

| Halt | Motiv im Bild | Text wörtlich | Ereignis bei Ankunft |
|---|---|---|---|
| 8.1 | Fließband mit einer Karte, Prüfrahmen mit Balken | Karte: Ich arbeite vollständig remote und nutze aktuelle KI-Werkzeuge, wo sie helfen. Balken: Entscheidungen und Verantwortung bleiben bei mir, und ausgeliefert wird nur, was ich geprüft habe. | Arm legt die Karte aufs Band, sie fährt durch den Prüfrahmen und bekommt den roten Haken |
| 8.2 | Tafel, Spalte „Agentur“, Karte | Ich arbeite mich in Ihr bestehendes Projekt mit seinen Themes und Plugins ein und halte mich an Ihre Abläufe und Werkzeuge. | Spaltenkopf und Karte heften sich an die Tafel |
| 8.3 | Tafel, Spalte „Unternehmen“, Karte | Als Unternehmen sprechen Sie direkt mit mir. Für einfache Vorhaben bekommen Sie ein Angebot, für größere zuerst ein Konzept und, wo es hilft, einen Prototyp, an dem Sie sehen, wie Ihre Seite wird. | Spaltenkopf und Karte heften sich an |
| 8.4 | Tafel, Spalte „Team“, Karte | In Ihrem Webteam arbeite ich auch angestellt in Teilzeit mit, remote und gern auf Zeit. | Spaltenkopf und Karte heften sich an; danach schwenkt die Kamera nach rechts zur Kontaktkarte (Szene 9) |

Der Team-Satz wiederholt nicht den Mail-Satz der Eröffnung („Auf Wunsch arbeite ich auch befristet im Team mit.“), sondern nennt die Anstellung in Teilzeit. Der Satz „Derzeit habe ich Kapazität frei, Konditionen nenne ich Ihnen auf Anfrage“ steht in Szene 9 (Kontakt), weil er zum Schritt führt, und nicht hier.

## 3. Modelle und Anordnung

- Bestand `abschluss.js`: Teil 1 „Wie ich arbeite“ (Fließband mit drei Helferarmen, drei Karten, Prüfrahmen, Bandende mit letzter Karte), Teil 2 „Zusammenarbeit“ (Teamtisch mit drei Arbeitsplätzen und Schreibtischdingen aus `schreibtisch.js`, Projekttafel mit den Spalten Erledigt, In Arbeit, Als Nächstes, Kontaktkarte rechts). Der Bestand trennt das in zwei Ausschnitte; die Szene führt beide zu einem Weg zusammen (Fließband links, Tafel rechts, wie heute).
- Änderungen: Das Band trägt nur noch eine Karte, ein Arm bleibt, die beiden anderen entfallen, das Band wird kürzer; die Karten „Konzept und klickbarer Entwurf“ und „fremder oder älterer Code“ wandern bzw. entfallen (Text siehe Abschnitt 2). Die Tafelspalten heißen Agentur, Unternehmen, Team statt Erledigt, In Arbeit, Als Nächstes; jede trägt eine Karte, die dritte Spalte keine Kapazitätskarte mehr. Die Teamtisch-Plätze und die Tafel selbst bleiben.
- Die Kontaktkarte an der Tafel gehört zu Szene 9.

## 4. Weg des Punktes

Eintritt vom Ring, die Gerade führt auf das Fließband zu, am Band entlang mit der Karte durch den Prüfrahmen (Stecker am Arm, Haken am Rahmenende). Danach läuft er im Tron-Raster geradeaus und mit Viertelkreis zum Teamtisch, auf die Tafel hinter den Plätzen und von Spalte zu Spalte nach rechts (wie heute `agenturen.mjs`: Spalten nacheinander, Punkt am linken Rand der Karte). Nach Spalte „Team“ geht er rechts vom Tisch hinunter und vor die Tafel (Szene 9). Der Punkt ist auf jeder Fahrt im Bild.

## 5. Tempo

| Halt | Fahrt | Ereignis | Lesen |
|---|---|---|---|
| 8.1 | 2,5 s (Überschrift, Band, Karte) | 3 s (Karte durch den Rahmen, Haken) | 7 s |
| 8.2 | 2 s (am Tisch vorbei zur Tafel) | 1 s | 5 s |
| 8.3 | 1,8 s | 1 s | 6 s |
| 8.4 | 1,8 s | 1 s | 5 s |

Ein Scrollstoß ist genau ein Halt. Die ganze Szene dauert etwa 30 s, wenn jemand jeden Halt liest.

## 6. Anschluss

Lage auf dem Ring: zwischen Szene 7 (Werdegang) und Szene 9 (Kontakt). Der Weg schließt ohne Pause an die Kontaktkarte an, die auf derselben Tafel rechts neben den drei Spalten sitzt; Speiche zur Mitte nicht vorgesehen, die Lage folgt der Ringplanung [offen]. Jede Szene endet so, dass der Schritt zum Kontakt naheliegt: 8.4 schwenkt bewusst direkt auf die Karte.

## Handy hochkant

- Fließband hochkant: Karte und Prüfrahmen ganz im Bild (5 % Rand), Balken in zwei bis drei Zeilen; Schrift 14,8 bis 15,5 Entwurfs-px.
- Tafel hochkant: je Halt eine Spalte, nicht die ganze Tafel; der Spaltenkopf steht mit im Bild. Die Karten sind mit zwei bis vier Zeilen umgebrochen (heutige `N`-Werte in `abschluss.js` als Maß).
- Schwenk von 8.4 zur Kontaktkarte als eine Fahrt von etwa 2 s.

## Offene Punkte

1. Soll ein Beleg (Tangram oder Runden Group) in Szene 8 stehen? Das Drehbuch sagt nein, weil Werdegang beides trägt; Erik entscheidet.
2. Die KI-Karte ist bewusst kurz („wo sie helfen“). Wünscht Erik mehr, etwa „eigene Abläufe“, ist das ein Satz, den er belegen müsste.
3. „Als Unternehmen sprechen Sie direkt mit mir“ ist ein Satz ohne Beleg im Bestand; er folgt aus der Aufgabenbeschreibung der Zusammenarbeit. Bitte bestätigen.
4. Der bisherige Fallback `#arbeitsweise` und `#agenturen` in `index.html` ist im Bau auf eine Überschrift „Zusammenarbeit“ mit den vier Texten zusammenzuführen.
5. Der Kapazitätssatz ist ein Pflegesatz und muss geändert werden, sobald Erik ausgebucht ist.
6. **Angebot, Konzept und Prototyp** (Halt 8.3): Entschieden (Erik, 09.11.2026). Einfache Vorhaben bekommen ein Angebot, größere zuerst ein Konzept, je nach Kunde mit Prototyp. Nicht versprochen wird, dass Konzept oder Prototyp kostenlos sind oder ein Angebot ersetzen.
