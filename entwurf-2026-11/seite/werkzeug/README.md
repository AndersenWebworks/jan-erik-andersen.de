# Kamera aus Erzähllisten (Beats)

Pro Szene eine kurze Liste: welches Motiv der Punkt in welcher Reihenfolge zeigt. Daraus entstehen die Route des Punktes (`kamera/routen.js`) und die Kamera-Stützstellen (`kamera/<szene>.js`), getrennt für Breitbild (d, 1440x900) und hochkant (n, 390x844). Das Motiv steht ganz im Bild, der Text ist Bildunterschrift, der Punkt steht im Bild.

## Eine Korrektur

1. `werkzeug/beats/<szene>.mjs` öffnen, Zeile ändern (Beispiel unten).
2. Im Seitenordner `entwurf-2026-11/seite/` ausführen:
   `node werkzeug/kamera-bauen.mjs ausserdem` (mehrere: `ausserdem,gestaltung`; alle Szenen mit Beats: `alle`).
3. Ausgabe lesen, Bilder ansehen. Kein Rückbau nötig: der Lauf überschreibt `kamera/<szene>.js` und `kamera/routen.js` (beide sind „ERZEUGT“, nicht von Hand ändern).

Optionen: `--tag name` (Bildpräfix, Standard `nachher`), `--ohne-fotos`, `--nur-fotos`, `--modus d` oder `n` (nur ein Format, Schnelllauf zum Prüfen der Route, rund 20 s). Voraussetzung: Playwright mit Chromium im Projekt (`node_modules/playwright`).

## Aufbau einer Beat-Datei

```js
export default {
  szene: "ausserdem",
  blick: { az: 0, el: 9 },                    // Standardblick: az = von rechts (Grad), el = von oben (Grad); je Beat überschreibbar
  motive: { d: { onkologie: { box: [[-8.3, 0, -2], [-4.3, 4.2, -.7]], text: .13 } }, n: { ... } },   // Boxen in Szenenkoordinaten (vorn = +z); text = kleinste Schrifthöhe
  beats: [
    { zeigt: "onkologie", stop: 1, punkt: { d: [-6.3, .9], n: [-5.55, 1] } },   // Motiv, Nummer der Lesestelle, wo der Punkt stehen soll [x, z]
    { zeigt: ["roehre", "flach"], u: [.12, .23], blick: { el: 24 } }  // ohne stop: Zeitfenster u von Hand (mit punkt: Wegpunkt und Fenster um die Annäherung)
  ],
  faden: { stW: 60, rMin: 2.85, a2: .05 },    // optional: Fadenparameter der Szene (stärkerer Zug zu den Stationen)
  weg: [[x, z, nach-k-Lesestellen, Gewicht]]  // optional: weitere Wegpunkte
};
```

`zeigt` nimmt ein Motiv oder eine Liste (dann zählt die Gesamtbox). Weitere Beat-Felder: `halb` (halbe Fensterbreite in u bei Beats ohne Lesestelle), `gewicht` (Zug eines Wegpunkts, Standard 8), `ohnePunkt: true` oder `{ n: true }` (Punkt darf aus dem Bild laufen, setzt `o: 1`). Nach dem Lauf rückt der Anlauf der Folgeszene hinter den letzten Halt (die Kurve der Folgeszene übernimmt sonst die Kamera). `behalten: true` lässt die vorhandenen Stützstellen des Beats unverändert. Maße der Szene: `node werkzeug/messen.mjs d <szene>` schreibt die Boxen nach `_pruefung/motiv/messung-*.json`, `node werkzeug/zeige.mjs <szene> d` listet sie lokal; `node werkzeug/ueber.mjs` macht eine freie Übersichtsansicht.

### Szenen mit Schlüsselfahrt (keyed, Eröffnung)

Die Eröffnung hat keine Stationen und keine Route (`beats/eroeffnung.mjs`, Route bleibt leer). Zeitfenster der Beats: `stop` mit `nach` (Verlängerung in u) bzw. `halb` (Lesestelle ohne Haltefenster: Fenster ± halb), `bei: b` (Fenster um den Zeitpunkt, an dem der Bauzustand b erreicht ist, ± `halb`) oder `u` von Hand. `u`, `halb`, `nach`, `bei`, `behalten` dürfen je Format `{ d: ..., n: ... }` stehen, `zeigt` auch. `ohneFoto: true` lässt das Probebild weg (Überblicke mit `behalten`). Da der Punkt dort bis zum Tablett unsichtbar am Statuspunkt steht, bekommen die Beats `ohnePunkt: true`.

### Fokus: Ereignis-Vorlauf und Halt im Raum (27.10.2026)

- Ereignis-Vorlauf (kamera-bauen, `vorlauf()`): Texte, die erscheinen, und Teile, die sich bewegen (gleiche Suche wie die Messlatte, `ereignisse.mjs`), gehören zu dem Beat, in dessen Motiv sie liegen. Beginnt ein Ereignis vor dem Fenster seines Beats, rückt der Anfang bis kurz vor das Ereignis (höchstens bis hinter das Fenster davor, höchstens 0,15 u); liegt es nach dem letzten Fenster seines Motivs, reicht das Ende bis dahin. Die Ausgabe nennt jede Verlängerung und die Ereignisse ohne Beat. Aus: `vorlauf: false` am Beat, `ereignisse: false` an der Szene.
- Halt im Raum (kamera-kern): An Lesestellen (`stop`) und in Beats mit `halten: true` steht die Kamera im Raum, auch wenn der Punkt im Fenster noch läuft (Kette von Stützstellen gleicher Weltstellung, `h` = Nummer des Beats). Im Vor- und Nachlauf ebenso, dort darf der Punkt aus dem Bild laufen (`o`), er läuft ins Bild. Andere Beats (`u`, `bei`, Wegpunkte) fahren im eigentlichen Fenster wie bisher mit dem Punkt mit.
- Weitere Beat-Felder: `ab: b` / `bis: b` (Anfang bzw. Ende des Fensters auf einen Bauzustand legen, alle Beat-Arten), `nur: "d"` oder `"n"` (Beat nur in einem Format), `pruefen: [ { zeigt, bei, bis } ]` in der Szene (nur für die Messlatte: Motiv muss in dem Fenster im Fokus stehen).

## Punkt im Motiv (Fadenfelder der Beat-Datei)

`faden.hub: [[x0, x1, z0, z1, Höhe, Auslauf x, Auslauf z]]` hebt den Lauf auf eine Fläche (Regalboden, Ablage, Deckel), mit weichen Rampen über die Ausläufe. `faden.free: [[x0, x1, z0, z1]]` nimmt alles darin aus den Hindernissen (auch Zwischenzustände von Teilen, die aufklappen, bevor der Punkt kommt); mit fünftem Wert (Höhe der Fläche) nur, was zur Fläche gehört, darunter liegt oder hoch darüber hängt, was auf ihr steht (Paket, Karte), bleibt Hindernis. `faden.noGuide: [n, …]` (oder `true`): das Stück bis zur Lesestelle n ohne Leitpunkte des Korridors, für gerade Läufe auf einer Fläche, um die der Korridor sonst wegen naher Bauteile einen Umweg legt. Feste Stationen (`fest: true`) bleiben fest, auch in der Radius-Entspannung. Ziehen die Stationen zu schwach, `stW`, `rMin`, `a2` wie in ausserdem (150, 2,85, 0,05). Beispiele: `beats/shop.mjs`, `beats/arbeitsweise.mjs`.

## Schiene (Kamera über die ganze Seite)

Die Stützstellen aus `kamera/<szene>.js` sind seit 27.10.2026 Stützpunkte einer einzigen Kamerabahn über die ganze Seite (`buildRail` in `kern.js`): eine Ausgleichskurve (dritte Differenzen) durch die Rohstellung aller Szenen und Flüge, gebunden in jedem Fenster eines Beats (Paar gleicher Stützstellen oder Kette mit gleichem `h`) und am Startbild der Eröffnung bis zum Ende des Kernsatzes (pin), sonst frei. Seit dem Fokus-Umbau (27.10.2026, abends) ist das ganze Fenster gebunden, nicht mehr nur die innere Mitte (vorher zog die Kurve die Kamera an den Fensterrändern, also dort, wo Ereignisse beginnen, schon vom Motiv weg). Blickpunkt und Ort getrennt: der Blickpunkt im ganzen Fenster, mit weichem Auslauf davor und danach (`kanteT` der halben Fensterbreite, höchstens die halbe Lücke zum Nachbarfenster), der Ort mit weichem Rand innen (`kanteC`), so bleibt das Motiv in der Mitte und der Ort gleitet. Dazwischen glättet die Kurve. Danach: Mindesthöhe über Bauteilen, Nachführung des Punktes (Drehung geglättet; nicht im Vor- und Nachlauf, dort hat das Ereignis Vorrang). Gewichte zum Ausprobieren über die Adresse: `#rail_hold=2e-5&rail_kanteT=.3&rail_kanteC=.6&rail_body=1e-9&rail_fly=2e-8&rail_keepS=12` (Messlatte mit `--var "h:rail_hold=…"`), `#rail=aus` zeigt die alte Stückspur. Die Probebilder dieses Werkzeugs zeigen die Mitte des Fensters.

## Messlatte Fokus (fokus.mjs)

`node werkzeug/fokus.mjs [szene,szene|alle] [--modus dn] [--var neu,alt] [--tag vorher] [--alle-zeilen]` misst je Szene, ob die Kamera dort ist, wo etwas passiert. Ereignisorte: Lesestellen und Beats (Motivbox, mittlere 60 % des Fensters), Texte, die erscheinen (vom ersten Sichtbarwerden bis 20 vh nach dem vollständigen Erscheinen, auch Wisch wie auf dem Tablett), und Bewegung (Teile des Faltmodells und Zusatzobjekte wie Stift, Kabel, Pakete, deren Umgrenzung sich über b ändert, nach Beginn und Nähe gruppiert). Je vh über die echte Kamera der Seite (poseOf): im Bild (Text und Motiv ganz im nutzbaren Fenster, Bewegung mit Mitte und halber Fläche darin), nahe der Mitte (mittlere 50 % je Achse), groß genug (Text ≥ 14 px Schrifthöhe, Motiv ≥ 25 % der Bildhöhe oder -breite; Bewegung in einem Motiv an dessen Größe, sonst ≥ 10 %). Verfehler: Fokus in weniger als 80 % des Fensters. Dazu je Szene Ruck (dritte Differenz von Ort und Blickpunkt je vh, in 1e-3), Höchsttempo, Spitze der Blickdrehung und Anteil des Weges mit dem Punkt außerhalb des Bildes. `alt` = `#rail=aus`. Rohdaten `_pruefung/fokus/<tag>-<var>-<d|n>.json`. Gemeinsame Teile: `ereignisse.mjs` (Ereignisse aus der Seite), `beat-fenster.mjs` (Zeitfenster der Beats, auch von kamera-bauen benutzt).

## Ausgabe und Bilder

Je Szene und Format: Stationen (Abstand des Fadens zur Station), je Beat Abstand L, Schriftgröße in Pixeln, Zeitfenster. Je Beat und Format ein Bild `_pruefung/motiv/<tag>-<szene>-<nr>-<motiv>-<d|n>.png` mit Zeile „motiv ganz im Bild / ABGESCHNITTEN“, freiem Rand in Prozent, Lage des Punkts und Abweichung Kamera-Ist/Soll (über die echte Kamera der Seite gemessen). Die Bilder sind Prüfmaterial, nicht committen.

## Laufzeit und Schonung

Rund 1 bis 1,5 Minuten je Szene, je Format ein Seitenaufbau. Ein einziger Chromium, auf 12 von 16 Kernen und niedrige Priorität begrenzt; Server und Browser werden am Ende beendet.

## Dateien

`kamera-kern.mjs`: reine Rechnung (Rahmung, Stützstellen), ohne Seitenbezug, auch für andere Projekte nutzbar. `seite-anbindung.mjs`: Server, Browser, Messen, Fotos. `kamera-bauen.mjs`: Seitenregeln und Schreiben der Dateien. `stationen.js` mischt `kamera/routen.js` über die Grundwerte.

## Storyboard-Zeichner (27.10.2026)

Zeichnet Storyboards aus Daten, ohne Browser und ohne 3D-Lauf: `node werkzeug/storyboard-zeichner.mjs <regie.json> [--szene a,b] [--aus ordner] [--fragment]` (im Seitenordner). Ausgabe: `_pruefung/storyboard/STORYBOARD.html` (mit `--fragment`: `storyboard-fragment.html`), eine UTF-8-Datei mit Inline-SVG, ohne JS und externe Ressourcen. `--liste <szene>` zeigt die Boxen der Messung mit Index (für `objekte.json`).

- Grundlage: die Messdaten `_pruefung/motiv/messung-<szene>-<d|n>.json` (Boxen im Endzustand, Punktbahn, Szenenlage). Fehlt eine Datei, zeichnet der Zeichner mit dem anderen Format und sagt es; fehlen beide, steht in der Szene der Messbefehl (`node werkzeug/messen.mjs d <szene>` und `... n <szene>`, braucht Playwright).
- Kamera: `rahmen.mjs` („Objekt rahmen“): `rahmen({ box, anteil, az, el, fov, aspekt })` liefert `pos`, `ziel`, `dist` und den erreichten Bildanteil. Größe = Bildhöhenanteil (Totale 25 %, Halbtotale 60 %, Nah 90 %, Detail 100 %, auch Zahl); ist die Box breiter als 94 % des Bildes, begrenzt die Breite (wird gemeldet, hochkant oft). Blickfeld 32 (breit) und 44 (hochkant), aus `kern.js` gelesen. Blickrichtung: Worte (Augenhöhe, von oben, schräg links/rechts, Draufsicht), `az=…, el=…` oder `{ az, el }`.
- Schema (`regie.json`): `{ titel, szenen: [ { name, erzaehlt, zeit?, einstellungen: [ { id, ereignis, objekt, groesse, blickrichtung, von_vh, bis_vh, halt_vh (Zahl oder [von,bis]), punkt, handy_anders (true oder { groesse, blickrichtung }), begruendung, text? } ], spuren: { kamera, objekte, punkt, text: [ { von_vh, bis_vh, beschreibung, ort? } ] }, aenderungen } ] }`. Fehlende Felder werden als Hinweis in der Ausgabe und im Terminal genannt. vh-Werte gelten als absolute Scrollwerte der Messung (v0/v1), sonst ab Szenenanfang (Erkennung automatisch, `zeit: "abs"|"rel"` erzwingt).
- Objektzuordnung: 1. `storyboard/objekte.json` (je Szene oder `"*"`: Name -> Box-Indizes oder `{ "box": [[min],[max]] }`), 2. Motive der Beat-Datei `beats/<szene>.mjs` (Name gleich oder enthalten), 3. Gesamtbox der Szene mit dem Vermerk „Objekt nicht zugeordnet“. Mehrere Objekte: „a, b“ oder „a und b“ (Gesamtbox).
- Konfliktstellen (rot in der Zeitleiste): Eintrag in Objekte/Punkt/Text, den die Kamera-Spur (ohne sie: die Fenster der Einstellungen) zeitlich nicht überdeckt; Einträge verschiedener Spuren mit unterschiedlichem `ort`/`objekt` zur selben Zeit; überlappende Einstellungen. Reine Zeitprüfung, kein Urteil über Inhalte.
- Grenzen: Boxen im Endzustand (kein Bauzustand, keine Bewegung der Teile), keine Texturen, Schatten, Schrift; Textbalken nur schematisch auf der Vorderseite des Objekts, wenn die Einstellung `text` hat (Textpositionen stehen nicht in der Messung); Punktgröße angenommen (Radius 0,1); Szenenplan als Ausschnitt (weit entfernte Kameras laufen aus dem Plan); einfache Flächensortierung, bei verschachtelten Boxen kleine Darstellungsfehler.
- Beispiel: `node werkzeug/storyboard-zeichner.mjs werkzeug/storyboard/beispiel-shop.json`.

## Haltepunkte, Folgekamera und weicher Magnet (31.10.2026, Szene eroeffnung)

Prinzip HALTEPUNKTE ZUERST: Eine Szene hat wenige feste Orte, an denen der Punkt steht; zu jedem gehört eine feste Kamerastellung (Bildfeld), Text und Motiv werden in dieses Bild gesetzt. Eine Uhr statt vier: `kern.js`, Abschnitt „Haltepunkte“ (`magnetStep`, `magnetCamera`).

- **Rezept** `werkzeug/haltepunkte/eroeffnung.mjs`: je Format (d, n) die Haltepunkte mit Ankunft `an` (Ereignisse beginnen), Ruhe `ruhe` (Ereignisse fertig; dort liegt die Magnetstelle auf dem Scrollweg), `ereignis` (Sekunden), Motivbox, Rahmung (`rahmen.mjs`), dazu `fahrten` (Sekunden, Anteil `folgen`, Versatz und Blick relativ zum Punkt). Zeiten: `{ t }`, `{ b }` (erstes t mit Bauzustand b), `{ h1 }`, `{ dot0 }`, `plus`.
- **Bauen** `node werkzeug/haltepunkte-bauen.mjs eroeffnung` schreibt `haltepunkte/eroeffnung.js` (ERZEUGT, `folge.js` hängt es als `cfg.halt` an).
- **Uhr**: je Abschnitt zuerst die Fahrt (nur Kamera und Punkt, feste Sekunden), dann bei Ankunft die Ereignisse (Podest, Aufbau, Schreiben; feste Sekunden). Aus der Uhr folgt der Szenenweg t, aus dem wie bisher Bauzustand und Lauf des Punktes folgen.
- **Magnet**: natives Scrollen bleibt. Ziel ist der Haltepunkt, dessen Abschnitt zu 20 % durchlaufen ist (zurück ebenso nach Richtung der letzten Bewegung); die Uhr läuft in fester Zeit dorthin (1 s/s, 1,5 bei mehr als einem Haltepunkt Entfernung; Anlauf 0,06 s, Umkehr 0,16 s, Bremsweg 0,2 s; `MAG_ANLAUF`, `MAG_UMKEHR`, `MAG_BREMS` in kern.js) und kehrt um, wenn der Scrollweg zurückgeht. Kein Scroll-Lock. Nach dem letzten Haltepunkt übernimmt die Schiene, die Kamera gleitet durch den Filter dorthin.
- **Folgekamera**: je Bild Haltepunkt-Stellung (Mischung beider Stellungen in der Fahrt, wo `folgen` gesetzt ist Punkt + Versatz mit Vorlauf in Laufrichtung), dann kritisch gedämpfte Feder (`MAG_SMOOTH` 0,28 s, bildratenunabhängig; der Punkt läuft vorher durch eine kurze Feder `MAG_FOLLOW` 0,25 s, das rundet die Knicke seiner Bahn). Fahrtkurve `haltEase`: Quintik auf x^1,2 verzogen (weiches Anfahren, kürzeres Abbremsen). Fahrzeiten d/n: 1,4 / 2,4 / 1,8 / 1,5 / 3,0 s (vorher 2,8 / 3,8 / 2,8 / 2,8 / 4,6), Ereignisse etwa 20 % kürzer. Messen ohne Bilder: `OHNEBILD=1 node werkzeug/haltepunkte-film.mjs d weiter 24` (schreibt nur die Messwerte-JSON); `PORT=8963` wählt einen anderen Port, wenn ein zweiter Lauf den Standardport belegt.
- **Schalter**: `#magnet=aus` = bisheriges Verhalten (Schiene, Scrollweg als Zeit). Die Schiene (`buildRail`) bleibt für die übrigen Szenen unverändert.
- **Prüfen** `node werkzeug/haltepunkte-pruefen.mjs [d|n|alle]`: Motiv im Bild mit Sicherheitsrand, Punkt im Bild, Sehstrahlen gegen die Bauteile (fünf Fenstergrößen), Ergebnis `_pruefung/haltepunkte-eroeffnung/geometrie.txt`.
- **Filmen** `node werkzeug/haltepunkte-film.mjs <d|n> [weiter|schnell|umkehr|ausgang|alt] [fps]`: eigene Uhr in der Seite (Bild für Bild, deterministisch), MP4, Standbilder und Messwerte je Bild unter `_pruefung/haltepunkte-eroeffnung/`. Nur ein Browser, niedrige Priorität.

## Linie (31.10.2026, rote Linie und Punkt im Raum)

Geltende Regeln (Quellen mit Zeile; Stand 31.10.2026, später genannte Entscheidungen gelten vor früheren):

1. **Form:** weich geschwungen, stetige Krümmung, ruhige große Bögen, keine Knicke, Stufen, Schlaufen oder Zickzack, auch im Raum und auf der Karte (`docs/FASSUNG-2026-11.md:298` Regel 1, :340 „keine eckigen kurven“; Erik 28.10. „weiche Kurven, nie Knicke“ in `werkzeug/abdeckung.mjs:1-2`). Zahlen: `BAHN.R_MIN` 2,85 für den Szenenlauf, `BAHN.R_KNICK` 0,25 als kleinste Rundung im Raum, `BAHN.R_BODEN` 0,9 als Obergrenze der Rundung flacher Ecken im Vorlauf (`stationen.js:12-14`).
2. **Lage:** nie durch Bauteile, davor oder darum herum (`FASSUNG-2026-11.md:298` Regel 2, :302 „Punkt nicht durchs Gebäude“). Die Ausnahme „steigt nie auf Tische oder Geräte“ ist überholt: Der Punkt läuft über den Tisch, klettert am Bein und am Kabel (`DREHBUCH.md:7`, :10, :54; `REGIEBUCH.md:158`).
3. **Höhe:** Faden und Punkt liegen über jeder flachen Bodenfläche mindestens `THREAD_Y` 0,02; stehende Teile verdecken ihn über die Tiefe (`kern.js` Abschnitt „Roter Faden“, `THREAD_Y`).
4. **Bastellinien:** Schnitt- und Falzlinien mindestens eine Ebene (EPS) über ihrem Besitzer, dazu `lift` (`falt.js:9`, `DREHBUCH.md:111`).
5. **Ein, aus, Tempo:** Eintritt vorn, Austritt hinten in Laufrichtung, gleiches Tempo je Scrollweg (`FASSUNG-2026-11.md:298` Regeln 3 und 4); der Punkt hält nicht hart an, keine Ringe an Lesestellen (:340; `kern.js` „Keine Markierungen an Lesestellen“).
6. **Farbe:** Rot nur für den Weg und echte Akzente, Linien fein (`FASSUNG-2026-11.md:298` Regel 6, :348).

Widersprüche, nicht aufgelöst, nur benannt: Regel 2 „steigt nie auf Tische“ (23.10.) gegen Punkt auf dem Tisch (24.10. ff.); Regel 5 „Ring an jeder Lesestelle“ (`:298`) gegen „Ringe entfallen“ (`:340`, später, gilt); `REGIEBUCH.md:108` „Punkt wartet neben dem Motiv“ gegen `DREHBUCH.md:7` „Punkt im Motiv“; `:298` Regel 4 „hält nur an Texten“ gegen „hält nicht hart an“ (`:340`).

Bau der Linie (`kern.js`, Abschnitt „Roter Faden“): `ribbon` baut aus der Kurve einen Sechseck-Schlauch mit mitgeführtem Bezugssystem, aus jeder Richtung gleich breit (`#band=flach` zeigt das alte flache Band, das an senkrechten Läufen auf 2 bis 3 px schrumpfte und sich an Übergängen zu Keilen verdrehte). Die Tabelle der Bogenlänge der Kurve ist fein genug für alle Stützpunkte (`arcLengthDivisions`), sonst standen die gleichmäßigen Punkte der Kurve und der Punkt stellenweise still und Rundungen wurden zu Ecken. Der Vorlauf im Raum (`eroeffnung.js`, `dotStart.head`) rundet flache Ecken mit `R_BODEN`, außer an den Ankern der Marken (die Marken selbst bleiben unberührt).

**Prüfen** `node werkzeug/linie-pruefen.mjs [szene] [--n] [--alle] [--root <Ordner>]` (--n hochkant, Standard Szene `eroeffnung`, ein Browser, Rückgabecode 0 = ohne Befund): Form (Radien, größter Knick der Sehnen von 0,3), Lage (Mittellinie durchstößt keine Fläche der Faltteile, in den Bauzuständen von 3 zu 3 vh), Höhe über flachen Flächen, Ebenen der Bastellinien, Querschnitt des Schlauchs. Ergebnis `_pruefung/linie/linie-<szene>.txt`. `--root` liefert einen anderen Stand aus (Ordner mit `entwurf-2026-11/seite` darin) für Vorher-Nachher-Vergleiche.
