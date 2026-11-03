# Übersichtskarte als Netzplan oder Platine: Entscheidungsvorlage

Stand 03.11.2026. Entwurf für Erik, Entscheidung liegt bei ihm. Es wurde kein Code der Seite geändert, nichts gerendert und kein Browser gestartet; die SVG-Skizzen sind von Hand bzw. per Skript geschrieben und als XML geprüft (Abschnitt 6).

Anlass (Erik): Die alte Anordnung der Szenen auf der Map war noch nicht ideal, die Idee der Map ist gut, sie soll aber wie ein U-Bahn-Netz aus der Linie aussehen oder wie ein Chiplauf, also wie Leiterbahnen, damit die Szenen nicht von oben gezeigt werden müssen.

Kennzeichnung: **belegt** = aus Code oder Drehbuch, **Nachrechnung** = eigene Rechnung aus den Zahlen in `stationen.js`, **Einschätzung** = meine Beurteilung.

## 1. Bestandsaufnahme

**Was es heute gibt**

- Die stehende Karte am Seitenende ist im Code **nicht mehr vorhanden** (belegt). Der Commit `c50817c` ("Karte und Übersicht entfernt") hat Kartenstellung (`mapPose`, `blendMap`), Knopf `#uebersicht` und den Zustand `#s=uebersicht` entfernt. Der Kopfkommentar von `kern.js` sagt: "Es gibt keine Karte und keine Draufsicht". Im Kopfkommentar von `main.js` steht `#s=uebersicht` noch, `kern.js` kennt den Zustand aber nicht mehr (Suche ohne Treffer). Der Verweis ist veraltet.
- Reste der alten Karte in `kern.js` (belegt): `tableRect()` (Fläche des Tischs aus allen Inseln), Höhenlinien-Shader mit `uContA` ("nur in der Übersicht"), Ring "Sie sind hier" um den Punkt (Z. 2525). Der Kommentar bei `layoutOf()` (Z. 1391) spricht noch von einer "Mündung in der Mitte der Karte" mit Wortmarke; das Seitenende ist heute die Kontaktkarte (`cfg.ende`, `dotEnd`).
- Das Ziel `#s=<szene>` funktioniert zur Laufzeit: `kern.js` hängt an `hashchange` (Z. 2919, `applyHash`). Zusätzliche Anker: `#s=wbg` (Lesestelle WBG-Satz in Schnittstellen) und `#s=kontakt` (Ende). Es gibt bereits Knöpfe "Vorige/Nächste Szene" (`.controls`).

**Wie die Anordnung gebaut ist** (belegt: `layoutOf()` in `kern.js` ab Z. 1421, Zahlen `BAHN` und `STATIONEN` in `stationen.js`)

- Jede Szene ist eine runde Insel (Radius 12,5 bis 21,5 Einheiten, je nach Inhalt) auf einem gemeinsamen Boden. Eingang und Ausgang jeder Insel haben feste seitliche Versätze (`door`).
- Zwei Reihen: Reihe 1 fließt nach +x, die Scheitelinsel liegt in der Mitte (`apex = floor(n/2)`), dort drehen Viertelbögen (`RT` 14), Reihe 2 fließt zurück. Zwischen zwei Inseln läuft der Fluss als immer gleicher S-Bogen (`FL` 17, `FA` 7).
- Reihenfolge (belegt: `folge.js`, `RAW`): Eröffnung, Gerwing, Shops, Schnittstellen (mit WBG Pooling als Beleg), Modernisierung, Betreuung (Scheitel), Gestaltung, Außerdem, Werdegang, Wie ich arbeite, Zusammenarbeit; danach als Endbild Kontakt. Gestaltung und Außerdem sind optionale Module (fehlen sie, entfällt der Abschnitt).
- Kernsatz-Gruppierung aus dem Kopfkommentar von `folge.js`: entwickeln (Gerwing, Shop), anbinden (Schnittstellen mit WBG Pooling), erhalten (Modernisierung, Betreuung).

**Nachrechnung der Lage** (Skript `tmp/karte/lay.mjs`, bildet `layoutOf()` mit den Zahlen aus `stationen.js` nach; Spiegelung möglich, die Proportionen gelten)

| Szene | Mittelpunkt x, z | Radius |
|---|---|---|
| Eröffnung | 0, 0 | 15 |
| Gerwing | 47, 14 | 21,5 |
| Shops | 92, 27 | 14 |
| Schnittstellen | 137, 37 | 19 |
| Modernisierung | 187, 42 | 16,5 |
| Betreuung | 214, 75 | 12,5 |
| Gestaltung | 180, 96 | 15,5 |
| Außerdem | 140, 85 | 14,5 |
| Werdegang | 98, 91 | 16 |
| Wie ich arbeite | 51, 98 | 15 |
| Zusammenarbeit | 9, 91 | 14,5 |

Tisch (ohne Rand) rund 242 x 128 Einheiten.

**Warum die Anordnung als Karte ungünstig ist**

1. (Nachrechnung) Das Bild ist rund 1,9 : 1 breit und flach. Auf 1600 px Breite hat eine Insel rund 200 px Durchmesser (6,6 px je Einheit), hochkant auf 390 px nur rund 40 bis 70 px (1,6 px je Einheit). Die Karte lässt sich dort nicht lesen, Namen und Inhalte schon gar nicht. Hochkant braucht ohnehin eine andere Anordnung.
2. (Nachrechnung) Reihe 1 steigt diagonal (z von 0 auf 42), Reihe 2 liegt in einer Linie bei z 85 bis 98; der Abstand der Reihen ist ungleich und lässt viel Leerraum. Die Inseln sind unterschiedlich groß, die Türen versetzt: ein unruhiges Muster ohne Raster.
3. (Nachrechnung) Start und Ende liegen nebeneinander am linken Rand (Eröffnung 0, 0 und Zusammenarbeit 9, 91), die Wendeschleife liegt rechts. Die Linie "schließt" nicht lesbar zum Anfang; Kontakt als Endstation ist nicht Teil des Tischs.
4. (belegt) Die Karte zeigte die Szenen als Draufsicht auf die Modelle ("entfernte Szenen und die Karte zeigen kleine Drucke", Texturen bis 512 px, `kern.js`). Genau das will Erik vermeiden.
5. (Einschätzung) Die Anordnung hängt an der Szenenfolge und an der Inselgröße, nicht an einer Kartenidee. Sie ist ein Nebenprodukt der Kamerabahn und deshalb als Navigationsbild zufällig.

## 2. Gemeinsame Grundlage der Varianten

- Zwölf Stationen in Seitenreihenfolge, Namen und Anker wie in `folge.js` (`short` als Beschriftung, `label` als Textalternative): Eröffnung `eroeffnung`, Gerwing `gerwing`, Shops `shop`, Schnittstellen `schnittstellen` (Abzweig WBG Pooling `wbg`), Modernisierung `modernisierung`, Betreuung `betreuung`, Gestaltung `gestaltung`, Außerdem `ausserdem`, Werdegang `werdegang`, Wie ich arbeite `arbeitsweise`, Zusammenarbeit `agenturen`, Kontakt `kontakt`.
- Zweite Zeile unter dem Namen: Vorschlag, aus `index.html` abgeleitet (Gerwing "Pflaster nach Fläche", Schnittstellen "CRM, ERP, Werkzeuge", Gestaltung "Logo, Styleguide", Außerdem "vier Projekte" wegen der vier Einträge, Werdegang "seit 2000", Kontakt "Mail, Telefon, LinkedIn" und so weiter). Das ist Text-Vorschlag, nicht festgelegt.
- Der Punkt (rot, voll) sitzt am Anfang (Eröffnung) und am Ende (Kontakt): schließt den Kreis zum Startbild, wie im Regiebuch für das Endbild beschrieben. Der dünne rote Ring ist "Sie sind hier" (wie bisher im Code), in den Skizzen am Ende.
- Farben und Schrift aus der Seite: Papier `#f5f6f8`, Bogen `#f8fafd`, Tinte `#303033`, gedämpft `#66666a`, Rot `#d40235`, Raster `#6a7584`; Überschrift Newsreader, Beschriftung Schibsted Grotesk, Platine zusätzlich JetBrains Mono (liegt in `fonts/`). Kontraste (berechnet): Tinte auf Papier 12,2 : 1, gedämpfter Text auf Papier 5,3 : 1, Rot auf Papier 5,0 : 1.
- Tron-Regel (`tron.js`): nur achsparallele Geraden und Viertelkreise mit Mindestradius, keine Diagonalen. Die Skizzen A und B halten das ein; der Skizzengenerator prüft Achsparallelität und Bogenlängen und wirft sonst einen Fehler. C bricht die Regel bewusst.

## 3. Varianten

### Variante A: U-Bahn-Netzplan in Tron-Linienführung

Dateien: `karte-a-netzplan-breit.svg` (1600 x 1000), `karte-a-netzplan-hochkant.svg` (390 x 844).

**Bild.** Eine rote Hauptlinie (14 px) in drei Reihen zu je vier Stationen: Reihe 1 Eröffnung bis Schnittstellen, Reihe 2 zurück von Modernisierung bis Außerdem, Reihe 3 Werdegang bis Kontakt. Die Wendungen sind Halbkreise aus zwei Viertelkreisen mit Radius 120, sonst nichts. Stationen sind weiße Kreise mit Tintenrand, Anfang und Ende der rote Punkt. WBG Pooling hängt als dünner Abzweig (Tinte, Quadrat) nach oben an Schnittstellen. Die Reihen decken sich grob mit den Gruppen: Reihe 1 ist Eröffnung, entwickeln, anbinden; Reihe 2 erhalten, Weitere Arbeit.
**Hochkant.** Dieselbe Linie senkrecht, zwei seitliche Versätze (Radius 24) als Netzplan-Anmutung, Beschriftung rechts der Linie, WBG als Abzweig unter Schnittstellen. Zeilenabstand 54 px, Trefferfläche je Station 52 px hoch.

**Einbindung in die Seite.**
- Eigenständige Ebene (empfohlen): ein SVG-Overlay über dem Canvas im Papierton, erreichbar am Seitenende (hinter Kontakt) und über einen Menü- oder Steuerknopf "Übersicht". Der Übergang aus der 3D-Szene ist ein kurzes Überblenden zum Papierton; der rote Punkt des Overlays startet an der Bildschirmstelle des 3D-Punkts (Einschätzung: `api.dot` liefert die Weltposition, die Projektion auf den Bildschirm fehlt noch).
- Linie, die in die Kartenansicht kippt: möglich, aber nur mit angepasster Raumanordnung (siehe unten) und mit Tron-Flügen zwischen den Inseln. Die Linie in den Szenen selbst ist bis auf die Eröffnung keine Tron-Linie (weiche Kurven, `R_MIN` 2,85); beim Kippen würde die Karte die Inselstücke begradigen müssen. Aufwand deutlich höher, Gewinn gering.
- Anschluss an die vorhandene Linie: Der Wegverlauf der Karte kann mit `tronWeg()` aus `tron.js` gerechnet werden (gleiche Regeln, gleiche Prüfung wie `werkzeug/linie-pruefen.mjs`); die Teilstücke (`stuecke`: gerade, bogen) lassen sich direkt in SVG-Pfade oder in das 3D-Band übersetzen.

**Navigation.** Jede Station ist ein Link `#s=<anker>` (in den Skizzen schon so gesetzt, `wbg` und `kontakt` eingeschlossen). Das nutzt `hashchange` in `kern.js`. Zu klären (nicht geprüft): ob der Sprung aus der geöffneten Karte die Karte schließen muss und ob `jumpAny` zur Laufzeit gestaffelt baut wie beim Laden.

**Barrierefreiheit.** SVG mit `<title>`, `<desc>` und je Station `aria-label` ("Gerwing, Station 2 von 12"); Tabreihenfolge = Linienreihenfolge (Dokumentreihenfolge im SVG), Fokus als roter Rahmen um die Trefferfläche (`:focus-visible`, wie die Seite). Alternativ eine geordnete Liste als DOM-Grundlage. Zugleich die beste Textalternative für den Fall ohne WebGL (`.nogl`): eine statische Karte bleibt benutzbar. Texte 28 und 20 px in der Skizze (bei 1280 px Breite rund 22 und 16 px), hochkant 20 und 16 px. Esc schließt, Pfeiltasten vor/zurück entlang der Linie wären ein Zusatz.

**Aufwand (Bauschritte).** 1. Stationsliste aus `SEQ` ableiten (Reihenfolge, Name, Anker; fehlende optionale Szenen überspringen und die Positionen im Raster nachrücken lassen). 2. Wegpunkte für Breitbild und hochkant als Daten, Pfad mit `tronWeg()`. 3. Overlay-Element mit Stationen als Links. 4. Übergang und Rückweg (Esc, Knopf). 5. Fokus, Textalternative, `.nogl`-Fall. 6. Prüfung per Skript (Achsparallelität, Mindestradius, Textkollisionen) und im Browser.

**Szenenanordnung im Raum (`layoutOf()`).** Als Overlay: keine Änderung nötig, die Karte ist vom Raum unabhängig. Soll die Linie wirklich kippen: Raster 3 x 4 in Schlangenlinie (Reihe 1 nach rechts, Reihe 2 zurück, Reihe 3 nach rechts), alle Zellen gleich groß, Flüge zwischen den Inseln als Gerade plus Halbkreis. Das ersetzt den Scheitel mit dem ungleichen Reihenabstand durch gleichmäßige Reihen.

### Variante B: Platine, Leiterbahnen

Dateien: `karte-b-platine-breit.svg` (1600 x 1000), `karte-b-platine-hochkant.svg` (390 x 844).

**Bild.** Eine Platine im Papierton (Bohrungen in den Ecken, graue Zierbahnen). Die rote Leiterbahn (10 px) verlässt den Chip "Eröffnung" und läuft in vier Spalten (hoch, runter, hoch, runter, Radius 50) über Durchkontaktierungen (Kreise) als Stationen zur Steckleiste "Kontakt" am Platinenrand, die sich in drei Kanäle teilt: Mail, Telefon, LinkedIn (das sind die drei echten Kontaktwege). Zwei Bauteile tragen eine echte Zahl: Außerdem als Stiftleiste mit 4 Pins (vier Projekte), Werdegang als Reihe mit 8 Pads (acht Einträge). WBG Pooling ist ein kleiner Baustein am Stich. Graue Zierbahnen sind reine Dekoration (`aria-hidden`).
**Hochkant.** Roter Bus links, rechts hängen zwölf Bauteile als Karten (50 px hoch) mit Name und Zeile; graue Zierbahnen daneben.

**Einbindung.** Nur als eigenständige Ebene sinnvoll: Die Bauteile (Chip, Stiftleiste, Steckleiste) sind Grafik, kein Raumbezug. Übergang wie bei A (Überblenden zum Papierton, Punktübergabe). Das 3D-Kippen entfällt praktisch, weil die Platine eine eigene Bildwelt ist; die rote Linie bleibt der Faden, das Drumherum ist neu.

**Navigation.** Wie A, Bauteil statt Kreis als Trefferfläche (groß, gut treffbar). Zusätzlich: der Chip "Eröffnung" führt zum Seitenanfang.

**Barrierefreiheit.** Wie A (Links mit `aria-label`, Fokusrahmen). Zierbahnen, Bohrungen und Beschriftungen wie "4 Pins = 4 Projekte" sind in der Skizze nur Erklärung und gehören nicht in den Tabbaum. Mehr Bildelemente erhöhen das Risiko, dass Dekoration und Information verwechselt werden; die Textalternative muss deshalb als Liste getrennt stehen. Hochkant sehr gut bedienbar (große Karten).

**Aufwand.** Wie A, plus: Bauteilbibliothek (Chip, Stiftleiste, Pad-Reihe, Baustein, Steckleiste) einmal zeichnen und in zwei Formaten pflegen, Zierbahnen nach Raster, Entscheidung welche Bauteile Zahlen tragen. Rund eineinhalbfacher Aufwand von A. Bei jeder Änderung der Szenenzahl muss die Platine neu gesetzt werden; ein Netzplan rückt einfacher nach.

**Szenenanordnung im Raum.** Vier Spalten mit 2, 3, 2 und 3 Stationen (Chip und Steckleiste am Rand); die Bahn läuft spaltenweise hoch und runter. Passt als Raumanordnung nur mit ungleichen Spalten und ist keine Vorgabe: da die Platine eigene Ebene ist, bleibt `layoutOf()` unverändert.

### Variante C: U-Bahn-Netzplan klassisch mit 45 Grad (Abweichung)

Datei: `karte-c-netzplan-45-breit.svg` (1600 x 1000). Hochkant: kein eigenes Bild, weil dort nur der Versatz anders aussieht (die senkrechten Jogs aus A als 45-Grad-Schrägen, ohne neue Aussage).

**Bild.** Wie A, aber die Wendungen am Reihenende laufen als Süd-Ost, Süd, Süd-West-Schrägen, Radius 60, Abzweig WBG ebenfalls schräg. Stationen sind Querstriche (Tick) statt Kreise, wie in Netzplänen mit Haltestrich.

**Abweichung von Eriks Tron-Regel.** Erik hat für die Linie in der Szene "nur gerade Stücke parallel zu den Achsen, dazwischen Viertelkreise, keine Diagonalen" festgelegt (`tron.js`). Die 45-Grad-Fassung wäre das klassische U-Bahn-Bild, widerspricht aber dieser Regel; `tronWeg()` würde die Diagonalen als Fehler melden. Eine Karte mit Diagonalen neben einer Linie ohne Diagonalen ist ein Stilbruch (Einschätzung). Nur sinnvoll, wenn Erik die Regel für die Karte ausdrücklich lockert.

**Einbindung, Navigation, Barrierefreiheit.** Wie A (nur Overlay). **Aufwand:** wie A plus ein zweiter Wegbau für Schrägen (die Skizze entstand mit einem eigenen Rundungscode, nicht mit `tron.js`). **Szenenanordnung:** keine Folgerung, weil im Raum die Tron-Regel gilt.

### Vergleich

| | A Netzplan (Tron) | B Platine | C Netzplan 45 Grad |
|---|---|---|---|
| Tron-Regel | eingehalten | eingehalten | gebrochen |
| Lesbarkeit der Namen | sehr gut | gut | sehr gut |
| Hochkant | gleiche Linie, einfach | Karten am Bus, sehr gut | wie A |
| Eigener Charakter | zurückhaltend | stark (Chip, Platine) | klassisch |
| Aufwand | 1 | rund 1,5 | rund 1,2 |
| Pflege bei Szenenänderung | Raster rückt nach | Platine neu setzen | wie A |
| Nähe zur roten Linie | Linie ist die Karte | Linie plus Bauteile | Linie ist die Karte |

## 4. Empfehlung (Vorschlag, Entscheidung bei Erik)

**Variante A als Basis, als eigenständige Overlay-Ebene am Seitenende und über einen Knopf erreichbar, mit zwei Leihgaben aus B**: die Steckleiste für Kontakt (drei Kanäle statt eines Punkts) und der Chip-Anfang für die Eröffnung, falls Erik den Chiplauf-Gedanken stärker will. Begründung:

1. Sie hält Eriks Tron-Regel ein, nutzt dieselbe Wegberechnung (`tron.js`) und dieselbe Prüfung wie die Linie in den Szenen. Die Karte sieht dadurch aus wie die Fortsetzung der Linie, nicht wie ein anderes Bild.
2. Die Linie bleibt der Hauptdarsteller; B lenkt mit Bauteilen von ihr ab.
3. Namen stehen im Klartext in 22 px (Breitbild bei 1280 px), hochkant bleibt dieselbe Linie lesbar. Die Draufsicht auf Modelle entfällt vollständig.
4. Als Overlay hängt sie nicht an `layoutOf()`. Der Raum bleibt, wie er ist; das ist der günstigste und risikoärmste Weg, und die Karte dient zugleich als Navigation und als Rückfall ohne WebGL.
5. C scheidet aus, solange die Tron-Regel gilt.

Wenn Erik B wählt, ist das eine legitime, stärkere Bildidee, kostet aber mehr Pflege. Annahme in dieser Vorlage: "Lithiumbahnen" ist als Leiterbahnen auf einem Chip (Lithografie) gemeint.

## 5. Offene Fragen an Erik

1. Chip-Bild gemeint? Antworten: "Leiterbahnen auf Platine" (B) / "U-Bahn reicht" (A) / "A mit Chip- und Steckleisten-Details".
2. 45-Grad-Schrägen erlaubt? Antworten: nein, Tron-Regel gilt auch für die Karte (A, B) / ja, klassischer Netzplan (C).
3. Karte als eigene Ebene (SVG über dem Canvas) oder als Linie im 3D-Raum, die kippt? Antworten: Overlay / 3D-Kippen (dann Raster 3 x 4 in `layoutOf()`).
4. Soll die Karte nur am Seitenende stehen oder auch jederzeit per Knopf erreichbar sein? Antworten: nur am Ende / zusätzlich Knopf neben "Vorige/Nächste Szene".
5. Nur zwölf Stationen oder auch Unterziele? Antworten: nur zwölf plus WBG Pooling / auch die vier Projekte bei Außerdem als Abzweig.
6. Gruppen sichtbar machen (entwickeln, anbinden, erhalten)? Antworten: nein / als Zeilen-Beschriftung / als Farbband (dann dritte Farbe nötig).
7. Zeile unter dem Stationsnamen? Antworten: weglassen / wie vorgeschlagen / eigene Texte.
8. Soll beim Öffnen der Punkt vom 3D-Punkt in die Karte übergeben werden? Antworten: ja / einfaches Überblenden genügt.

## 6. Prüfung und Dateien

- Alle fünf SVG-Dateien sind wohlgeformtes XML (`python -I`, `xml.dom.minidom`) und tragen `<title>`, `<desc>`, Stationen als `<a href="#s=...">` mit `aria-label`.
- Der Generator (`tmp/karte/gen.mjs`) bricht ab, wenn in A und B ein Stück nicht achsparallel ist oder ein Bogen nicht in das Stück passt. Radien: A 120 (hochkant 24), B 50 (Zierbahnen konzentrisch 26 bis 74), C 60 und 40, alle Winkel sauber 90 bzw. 45 Grad.
- Textkollisionen mit Linien und untereinander wurden mit einer Näherung (Schriftbreite geschätzt, `tmp/karte/chk.mjs`) geprüft: keine echten Funde. Zwei Treffer in A betreffen die linke Wendung, dort liegt der Bogen weiter links als die Prüflinie, das ist ein Fehlalarm.
- **Nicht** geprüft: die Darstellung in einem Browser (Schriften, tatsächliche Textbreiten), kein Screenshot. Die Schriftfamilien sind benannt, die Skizzen fallen sonst auf Georgia und system-ui zurück.

Dateien in diesem Ordner: `KONZEPT.md`, `karte-a-netzplan-breit.svg`, `karte-a-netzplan-hochkant.svg`, `karte-b-platine-breit.svg`, `karte-b-platine-hochkant.svg`, `karte-c-netzplan-45-breit.svg`.

## Entscheidung (03.11.2026, Erik)

Erik hat **Entwurf A (Netzplan im Tron-Raster)** gewählt. B und C bleiben als Skizzen liegen, werden aber nicht weiterverfolgt.

Korrigiert nach der Sichtprüfung: Die Überschrift lautet „Übersicht“; im ersten Entwurf fehlte „sicht“, weil `<i>` in SVG-Text nicht gerendert wird. Die linke Wende liegt jetzt bei x 100 statt 190 und überdeckt „Außerdem“ nicht mehr.

Einbau folgt nach der Performance-Arbeit an der Eröffnung, weil beides `kern.js` und `main.js` berührt. Als Ausgangspunkt gelten die Vorschläge aus Abschnitt 3: eigene Ebene am Seitenende, Stationen als Links `#s=<szene>`, nur 0° und 90°.
