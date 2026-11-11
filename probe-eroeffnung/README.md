# Probestück Eröffnung

Das Probestück Fahrt (`probe-fahrt/`) mit der Eröffnung der großen Fassung (`entwurf-2026-11/bogen/`, Variante C) als erster Station und der Palette dahinter.
Messlatte: Die Eröffnung ist ein Eintrag in `STATIONEN` wie die Palette. `fahrt.js` kennt keine Station und kein Modell mit Namen.

Ansehen: `probe-eroeffnung/` statisch ausliefern und öffnen. Der Ordner steht für sich (three.js in `vendor/`, Schriften samt Wortmarke N4 in `fonts/`).
Ungesehen: Es wurde nichts gestartet und nichts geprüft; Kamerawerte, Abstände und Textlagen sind gerechnet, nicht angeschaut.

## Was hier anders ist als im Probestück
- `falt.js`: unveränderte Kopie des Faltkerns aus `bogen/`. `wortmarke.js`: Kopie. `eroeffnung.js`: bereinigte Kopie von `c-entwurf.js` ohne Lesetexte, Kameraschlüssel und Anriss.
- `faltmodell.js`: Adapter, macht aus einer Szenenfunktion des Faltkerns eine Modellfabrik `{ gruppe, falten(p), zeit?(sek), frei?() }`. Die Übersetzung aus `kern.js` ist am Dateikopf mit Zeilen belegt.
- `fahrt.js` ist verallgemeinert, alles Neue kommt aus Daten (Felder siehe Kopf von `stationen.js`):
  - `abstand` je Station (Vorgabe 3,4), `mitte` (wohin die Kamera zielt: 0 Schiene, 1 Modellmitte, Vorgabe 0,5)
  - `tempo` je Station: Scrollstand -> u läuft im Aufbau der Station mit diesem Anteil der Normalgeschwindigkeit (Vorgabe 1)
  - `texte` je Station: mehrere Texte (`data-text` im HTML), jeder mit Ein- und Ausblendfenster in Anläufen um den Halt
  - `blick` je Station: Stützwerte `[e, Höhe, Abstand hinter dem Punkt]` je Format, weich dazwischen (Catmull-Rom), ohne Angabe die alten festen Werte
  - Zeit: Modelle dürfen `zeit(sek)` anbieten; `fahrt.js` ruft sie für alle Modelle, die sie haben, in jedem Bild auf (Sekunden seit dem Aufstellen)
- Der Aufbau der Eröffnung läuft über `FALT_BIS` (b .64) in `faltmodell.js`: p 0 bis 1 -> b 0 bis .64.
- Boden und Falze liegen in `main.js` bei y = -0,05, damit der Bogen des Modells (Oberseite y = 0) nicht mit ihnen flimmert; die rote Linie bleibt darüber.
- Hochformat: Das Modell liest beim Bau `K.narrow` (Geometrie ändert sich). `fahrt.js` baut die Modelle beim ersten Maß und bei jedem Wechsel der Ausrichtung neu (Buchstaben stehen dann wieder auf, Scrollstand bleibt).
- `stil.css`: `data-text`-Elemente blenden einzeln, der `h1` ist mit Fahrt nur für Screenreader da.

## Station verschieben
`stationen.js`, Liste `STATIONEN`: `u` der Station ändern (0 bis 1, Anteil der Schienenlänge). Aufbau, Kamera, Blick, Tempo und alle Textfenster hängen an `u` und `anlauf`, nichts sonst.
Die Schiene sollte rund 12 bis 25 Einheiten davor gerade laufen (`SCHIENE`).

## Satz ändern
`index.html`: im `<section data-station="…">` den Satz im Element mit `data-text` ändern. Wann er erscheint, steht in `texte` der Station.

## Faltmodell als Station eintragen
1. Szenenfunktion schreiben wie `eroeffnung.js` (`export default function (K) { … return { grid } }`, Bauteile aus `K`, keine Lesetexte als Druck).
2. `modelle.js`: `MODELLE.name = ({ hoch }) => faltmodell(szene, { hoch, mitte: [x, z] })`. `mitte` ist der Punkt der Szene, der Modellmitte sein soll.
3. `stationen.js`: Eintrag mit `modell: 'name'`; bei großen Modellen `abstand`, `mitte`, `tempo`, `blick` setzen.
4. `index.html`: `<section data-station="id">` mit den Texten (`data-text`), Zuordnung in `texte`.
Den Zeitraum von b, in dem das Modell etwas tut, gibt `FALT_BIS` vor.

## Was bewusst fehlt
Text auf 3D-Flächen, Scroll-Lock oder geglättetes Scrollen der Seite, GSAP und Scroll-Bibliotheken, Hash-Steuerung, Kameraschlüssel und Lesestellen, Fortschrittsbalken,
Bildfolge als Ersatz für schwache Geräte, `prefers-reduced-motion`-Sonderlogik, Tests. Der Anriss „Gerwing“ der großen Fassung entfällt (die Palette folgt als Station).
Stufe `voll` / `leicht` wird nur in `main.js` gewählt. Keine Anpassung des Bildausschnitts an sehr schmale Querformate (4:3 und enger): Modell und Text können sich dort berühren.
