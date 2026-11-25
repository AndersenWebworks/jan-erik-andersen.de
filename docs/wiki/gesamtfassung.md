# Gesamtfassung jan-erik-andersen.de (Stand 25.11.2026)

Führende Beschreibung der Fassung, die online gehen soll. Ältere Festlegungen: `docs/FASSUNG-2026-11.md`, `docs/DREHBUCH-NEUBAU.md`, `docs/KONSTRUKTE-KATALOG.md`. Arbeitsnotizen der Bau-Runden (nicht im Git, liegen lokal): `entwurf-2026-11-traeger/gesamt/tmp/NACHTBAU.md`, `POLISH-PLAN.md`, `SCHLUSS-DURCHSICHT.md`, `SCHLUSS-DURCHSICHT-2.md`.

## Leitbild

- **Wofür:** Eriks persönliche Website als Aushängeschild. Sie begleitet Bewerbungen und Plattformprofile, muss im ersten Bild überzeugen und zeigen, dass Erik gestalterisch etwas kann.
- **Für wen:** Auftraggeber, die Erik noch nicht kennen und kurz hereinklicken, oft am Handy.
- **Erfolg:** Die Seite ist live (DE, Desktop und Handy), fühlt sich beim Scrollen ruhig und hochwertig an, und Erik würde sie so jedem zeigen.
- **Offene große Frage:** Polish bis zur Abnahme durch Erik, danach Deploy.

## Ort und Ablage

- Ordner: `entwurf-2026-11-traeger/gesamt/`, Zweig `fundament-2026-11`. Vorschau: `/api/project-preview/?projectId=jea-website&path=entwurf-2026-11-traeger/gesamt/index.html`.
- Sicherungsmarken: `gesamt-vor-mitlauf` (Schritt-Scrollen), `gesamt-vor-nachtbau-20-11`.
- `tmp/` und `_pruefung/` sind ignoriert (Prüfbilder, Skripte). Commits nur mit `git add entwurf-2026-11-traeger/gesamt` und `git commit --only -- entwurf-2026-11-traeger/gesamt`.
- Push und Deploy nur mit ausdrücklichem Ja von Erik. Die Board-Karte „jan-erik-andersen.de online“ bleibt unverändert stehen (Erik: „Nein, nichts tun“).

## Aufbau

- Eine Scrollseite, ein WebGL-Renderer, freigestellte Papier-3D-Modelle auf hellem Papier, Text als echtes HTML (Inter, Newsreader, Tinte #303033). Rot nur für Linie und Punkt, Licht im Blau.
- Szenen in Reihenfolge: Eröffnung (Name, Tisch ohne Monitor, Papierflieger), Kernsatz, Neue Website (Onkologie Laatzen, Soundhealing Hamburg, Bäckerei Behrens), Modernisierung und Migration, Shops (Gerwing), Schnittstellen, Gestaltung, Betreuung, Werdegang, Zusammenarbeit, Kontakt, danach Loop zurück zur Eröffnung.
- **Alle Stellschrauben stehen in `lage.js`** (je Szene ein Block: `EROEFFNUNG`, `MIG`, `SHOP`, `SST`, `GES`, `BET`, `WER`, `ZUS`, `KON`, dazu `SEITE`, `MAGNET`, `NAV`, `SCHLEIFE`, `WEICH`). Die Kommentare dort dokumentieren jede Änderung mit Datum und Grund. Texte als Daten in `inhalt/`.
- Steuerung: `seite.js` (Scroll → Zustand), `ablauf.js` (Abschnitte und Anteile je Szene), `buehne3d.js` (Kamera, Bühnen), `modelle-*.js` (Modelle je Szene), `flug3d.js`/`flieger3d.js`/`falt.js` (Papierflieger im 3D-Raum), `nav.js` (Leiste rechts, Menü, Wortmarke), `schleife.js` (Loop).

## Entscheidungen von Erik (gelten)

- **Scrollen:** Natives Scrollen, kein Hijacking, keine Mindestdauern, kein Tempolimit, keine Slomo. Eine Szene steht sticky, Eriks Scrollen treibt den Ablauf direkt an, rückwärts läuft er rückwärts (Prinzip Migration, gilt für alle Szenen). Lenis ist die einzige Glättung (`WEICH`). Ob Text steht oder mitscrollt, entscheidet sich je Szene.
- **Kein Haltepunkt am Sektionsstart:** Der erste Modellaufbau läuft im senkrechten Scrollweg.
- **Magnetische Haltepunkte:** Nach dem Loslassen gleitet die Seite sanft auf einen nahen Halt (`MAGNET`), nie während des Scrollens.
- **Linie:** Gerade Stücke und Viertelkreise, keine Diagonalen, nie mehr als ein Punkt, nie durch Text oder über Modellen. Nur der Papierflieger darf frei und organisch fliegen.
- **Papierflieger:** Der Punkt hinter „Andersen.“ faltet sich zum Flieger, fliegt im 3D-Raum einen organischen Bogen vor bzw. unter dem Tisch und landet vor dem Kernsatz. Die Spur endet am Heck, der Punkt erscheint erst bei der Landung wieder. Flieger auch bei Migration, Shops und Kontakt (Karte wird zum Flieger, Loop zur Eröffnung).
- **Darstellung:** Auf großen Schirmen Weißraum links und rechts wie bei einer normalen Website (Spalte gedeckelt), Modelle 12 % kleiner als zuvor. Bruchstücke von Nachbarmodellen in den breiten Rändern dürfen stehen bleiben, dürfen aber keinen Text überdecken.
- **Navigation:** Leiste senkrecht rechts mit Pfeilen, Kapitelmarken und rotem Punkt; keine aufklappenden Kapitelnamen. Burger-Menü springt per Blende direkt ins Kapitel. Am Handy nur der Menüknopf. Kleine Wortmarke „Jan-Erik Andersen“ oben rechts, solange kein großer Name im Bild ist.
- **Drehungen als Pseudokamera:** Modelle leicht drehen statt Kamerafahrt, sparsam und nur wo es etwas zeigt (gefällt Erik bei Neue Website und Zusammenarbeit).
- **Inhalte:** Kein Kapazitätssatz bei Kontakt. Werkzeugliste im Werdegang ergänzt wie genannt. Kein Monitor auf dem Eröffnungstisch. Englisch kommt später.
- **Helfer:** Sonnet high als Standard; Fable/Opus nur, wenn Erik es für einen Lauf freigibt.

## Verworfene Wege (nicht wieder aufnehmen)

Glättung der Szenen hinter dem Scrollstand, Tempolimit, Kriechen an Knoten, Slomo, Schritt-Scrollen (ein Scrollimpuls = ein Schritt), Mindestdauern, Bremse am Mausrad, Aufteilung der Migration in Blöcke untereinander, Play-Knopf, Navigation unten mittig, aufklappende Kapitelnamen, weiße Blende an den Rändern, 3D-Stadt in der Eröffnung. Grund jeweils: fühlte sich zäh, hektisch oder unnatürlich an oder lag über der Linie.

## Offen bis zum Livegang (Stand 25.11.2026, 01 Uhr)

1. ~~Überlappungen auf großen Schirmen~~ erledigt (8b62521): Kalender bei Betreuung weiter links, Teamtisch breiter, Lampe und Stiftebecher in den Lücken. Bei 2560 × 1440 noch von Erik anzusehen.
2. **Fluglinie organisch** (25.11.2026): Alle Flüge laufen über `weicheLinie()` in `flieger3d.js` (Catmull-Rom dicht abgetastet, nach Bogenlänge geglättet, Enden und Nahtstellen in Ort und Richtung fest, Stützpunkt-Anteile neu gerechnet, Scrollweg gleich). Eröffnung und Kontakt-Abflug gesehen und ohne Knick; Migration, Shops, Schleifen-Ankunft nur gerechnet. Die Landung vor dem Kernsatz bleibt eine Schräge mit Kurve ins Senkrechte (zu wenig Platz zwischen Linie und Text), etwas runder (`ANFLUG_BOGEN` .8/1). Shops-Kehre vor der Landung behoben: letzter Stützpunkt in `lage.js FLIEGER.shop.bahn` jetzt `[2.2, 1.6, 1.6]` (vorn statt hinten), Krümmung dort gerechnet auf rund ein Drittel; Standbild im Anflug unauffällig, die Bewegung selbst ist ungesehen.
3. **Drehungen ausgeweitet** (25.11.2026, Eriks Wahl: alle vier): Werdegang `WER.dreh.durch` 0 → 4° über alle Halte nach der Aufbau-Drehung; Shops `SHOP.dreh` −6° von terrasse-bau bis an-haus (+6° hätte den Lieferschein unter die Linie geschoben); Betreuung `BET.dreh` 4° von der Fahrt zur Uhr bis kalender, danach Endlage; Kontakt nur die bestehende Aufbau-Drehung über den Schritt lauf gezogen, ab auf frontal, weil Überschrift, Links und Abflug auf der Frontale sitzen. Linie und Kamera rechnen die Drehung mit, Standbilder bei 1440 und 2560 ohne Überdeckung. Ungesehen: die Bewegung selbst, Rückwärtsscrollen, Handy (dort keine neuen Drehungen). Die Gradzahlen beurteilt Erik beim Durchscrollen.
4. **Handy, Rückwärtsscrollen, neue Drehungen und Migration** (25.11.2026, Stichproben, keine Bildfolge): Handy 390 × 844 vorwärts (96 Bilder automatisch, keine Fehler, Drehungen dort nicht aktiv, im Code `narrow`-geschützt) und Rückwärtsscrollen bei 1440 × 900 über Kontakt, Werdegang, Betreuung, Shops und Migration (72 Stände automatisch, davon rund 20 gesichtet): vorwärts und rückwärts gleich, die Migration ohne Hebung sauber. Einziger Fund: bei 2560 × 1440 lief die Linie in Shops links vom Tor der mittleren Halle während der Shops-Drehung als flache Diagonale, behoben in 6583dc1 (`buehne3d.js shops linie`, Zeile vor dem Tor). Bewegung selbst (Flüssigkeit der Drehungen) bleibt ungesehen, das beurteilt Erik beim Durchscrollen.
5. **Restfunde der Durchsichten** (`tmp/SCHLUSS-DURCHSICHT-2.md`, Abgleich 25.11.2026): M1, M2, S1, S2, S4, S5, S6 (Hausbau), S7, S8, K11 sind seit den Reparaturrunden 5 (1c5a8e7, 3cc1e36) behoben und am aktuellen Stand bestätigt; S3 (2560) ist durch Eriks „weiter weg“ überholt. **Offen für Erik (Gestaltung, nicht entschieden):** erstes Bild still (S9/K1), Halt haendler ohne Wort (Inhalt fehlt, `index.html` `data-halt="haendler"`), Wand ohne Tiefe und Ausgang als U in Gestaltung (K4), Uhrkasten schlicht (K7), Zusammenarbeit-Pan zeigt zuerst nur das Tischgerüst (K6), Migration Halt neu 1 vh ohne Veränderung (K2), Schnittstellen Kennzeile allein und graues Kabel vom linken Rand (K3), Handy-Lieferschein über dem First der mittleren Halle (K8), kleine Konsolenwarnung „Aufstieg rechts vom Halt band verschoben“ seit dem breiteren Teamtisch (8b62521, ohne sichtbaren Fehler).
6. **Rechtsseiten:** Impressum und Datenschutz verlinkt, Barrierefreiheitserklärung fehlt (siehe Clautz-Board, Karte „jan-erik-andersen.de: Handy, Englisch, Rechtsseiten“).
7. **Livegang:** Eriks Durchscrollen am Rechner und Handy, dann Push und Deploy über den Deploy-Weg des Projekts mit Eriks Ja.

## Bekannte Stolperfallen

- Vorschau-Links im Webchat gelten 12 Stunden; fehlen Bilder (Ersatztafel „C“), Vorschau neu laden.
- Helfer arbeiten parallel nur in getrennten Dateien; `lage.js` teilen sich fast alle Szenen, also dort nacheinander arbeiten oder eigene Arbeitskopie.
- Andockstellen der Linie hängen an Modelllage und Spaltenbreite; nach jeder Größen- oder Lageänderung die betroffene Szene bei 1440 × 900 und 2560 × 1440 ansehen.
