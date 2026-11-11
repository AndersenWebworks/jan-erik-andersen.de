# Probestück Fahrt

Ein Mechanismus statt vieler: Scrollstand -> Position u auf einer Schiene (der roten Linie) -> Kamera, Faltgrad je Station, Text der Station.
Jedes Bild ist eine Funktion von u; keine Zustände, keine Timer, keine Tweens, nativ gescrollt.
Messlatte: Eine Station verschiebt man mit EINER Zahl (Aufbau, Kamera und Text wandern mit),
einen Satz ändert man an EINER Stelle im HTML. Sonst muss nichts angefasst werden.

Ansehen: `probe-fahrt/` statisch ausliefern und öffnen. Der Ordner steht für sich: three.js liegt in `vendor/`, die Schriften in `fonts/`
(beides unverändert aus `entwurf-2026-11/` kopiert, weil die Vorschau nur den Ordner der Seite ausliefert).

## Station verschieben
`stationen.js`, Liste `STATIONEN`: die Zahl `u` der Station ändern (0 bis 1, Anteil der Schienenlänge).
Die Schiene sollte rund 12 Einheiten davor gerade laufen (`SCHIENE`).

## Satz ändern
`index.html`: im `<section data-station="…">` der Station den Satz ändern (Dachzeile, `<h2>`, Absatz).

## Neue Station anlegen
1. `stationen.js`: Eintrag in `STATIONEN` (`id`, `u`, `anlauf`, `modell`, `text: { breit, hoch }`).
2. `index.html`: `<section data-station="id">` mit Text nach dem Muster der anderen.
3. `modelle.js`: neues Modell in `MODELLE` ergänzen (`bauen()` liefert `{ gruppe, falten(p) }`), oder ein vorhandenes `modell` nennen. Ohne Modell: `modell: null`.

## Was bewusst fehlt
Text auf 3D-Flächen, Scroll-Lock oder geglättetes Scrollen der Seite, GSAP und Scroll-Bibliotheken, Zeitfenster und Beats,
Raster-Einrasten, Gerüst, Podest, Bleistiftspur, Kabel, Statuspunkt, Bildfolge als Ersatz für schwache Geräte, `prefers-reduced-motion`-Sonderlogik, Tests.
Stufe `voll` / `leicht` wird nur in `main.js` gewählt.
