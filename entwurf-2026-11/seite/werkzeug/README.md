# Kamera aus Erzähllisten (Beats)

Neue Szenen nach dem Muster der Eröffnung bauen: Anleitung, Logik und Abnahme in `../SZENENBAU.md`.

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

## Haltepunkte, Kamerabahn und weicher Magnet (31.10.2026, neu gefasst 03.11.2026, Szene eroeffnung)

Prinzip HALTEPUNKTE ZUERST: Eine Szene hat wenige feste Orte, an denen der Punkt steht; zu jedem gehört eine feste Kamerastellung (Bildfeld), Text und Motiv werden in dieses Bild gesetzt. Unterwegs passiert nichts Wichtiges, Ereignisse laufen erst bei Ankunft. Eine Uhr statt vier: `kern.js`, Abschnitt „Haltepunkte“ (`magnetStep`, `magnetCamera`, `haltDesired`).

- **Rezept** `werkzeug/haltepunkte/eroeffnung.mjs`: je Format (d, n) die Haltepunkte mit `t` (Ruhe auf dem Scrollweg in vh, dort liegt die Magnetstelle), `punkt` (Marke des Tron-Weges, an der der Punkt steht), `b` (Bauzustand in Ruhe), `ereignis` (Sekunden nach der Ankunft), Motivbox und Rahmung (`rahmen.mjs`) oder `E: { schiene: {} }` (Stellung der Schiene am Szenenende, dort übernimmt sie ohne Sprung). Dazu `fahrten` (`sek`, `blick`, `folgen`, `bogen`, `kamera`) und `erscheint` (Haltepunkt, an dessen Ereignisende der 3D-Punkt voll da ist; Eröffnung: `kern`, vorher steht der gedruckte Schlusspunkt des Namens). Zehn Haltepunkte: start, kern, bau, tablett1 bis 3, monitor, monitor2, rechner, ausgang. Stand 04.11.2026: Punkt startet am Namen (Marke `name`), Fahrzeiten und Ereignisse rund 15 bis 20 % kürzer, `t` rund 12 % kürzer, Ausgang bei t 640 (die Stellung der Schiene dort hält den Punkt im Bild; bei 617 stand er hochkant außerhalb; bei 700 wäre der Abschnitt zum Ausgang 171 statt 111 vh lang), Fahrten 3 und 8 nach Weglänge (Tempo des Punktes nie langsamer als vorher) und mit Kamera, die dem Punkt folgt (`kamera`-Fenster, `blick`, `folgen`, `bogen`). Einstellen der Kamera einer Fahrt: Werte im Rezept ändern und `haltepunkte-bauen.mjs` laufen lassen; wo der Punkt aus dem Bild läuft, hilft ein größeres `folgen`/`bogen` und ein früheres Ende des `kamera`-Fensters, jeweils auf Kosten des Rucks (Ruck der Kamera wächst mit der dritten Potenz der Fahrzeit rückwärts: 15 % kürzere Fahrt gibt rund 1,6-fachen Ruck).
- **Bauen** `node werkzeug/haltepunkte-bauen.mjs eroeffnung` schreibt `haltepunkte/eroeffnung.js` (ERZEUGT). Die Ankunft je Haltepunkt teilt den Abschnitt des Scrollweges nach Sekunden (Fahrt : Ereignis).
- **Zeitleiste** (`haltTimeline` in kern.js): aus den Haltepunkten folgen Lage des Punktes (in der Fahrt läuft s, b steht), Bauzustand (im Ereignis läuft b, s steht) und der Fortschritt jedes Ereignisses. Szenenmodule lesen ihn über `K.szT` (Szenenweg) und `K.hz` (Haltepunkte mit an, ru, s). Rückwärts scrollen spult rückwärts, nichts hängt an einer eigenen Uhr.
- **Magnet**: natives Scrollen bleibt. Ziel ist der Haltepunkt, dessen Abschnitt zu 20 % durchlaufen ist (zurück ebenso nach Richtung der letzten Bewegung); die Uhr läuft in fester Zeit dorthin (1 s/s, 1,5 bei mehr als einem Haltepunkt Entfernung) und kehrt um, wenn der Scrollweg zurückgeht. Die Rate ist eine kritisch gedämpfte Feder 2. Ordnung (`MAG_ANLAUF` .06 s, `MAG_UMKEHR` .16 s, Bremsweg 0,2 s): kein Knick im Anlauf. Kein Scroll-Lock. Hinter dem letzten Haltepunkt (Szenenende) übernimmt die Schiene.
- **Kamerabahn** (03.11.2026, Erik: „die Kamera darf nicht jede Ecke der Linie mitfahren“): je Fahrt eine eigene ruhige Bahn zwischen den beiden Stellungen, EINE Minimal-Ruck-Kurve (Quintik) über die Uhr der Fahrt, optional mit Hub (`bogen`). Der Punkt zieht nur über eine vorab geglättete Spur (`dotSpur`: seine Lage über die Fahrt, Gauß über ±9 % der Fahrt, Enden fest) am Blick (`blick`) und am Ort (`folgen`), gewichtet mit sin² um die Mitte der Fahrt; keine Feder auf dem rohen Punkt, kein Vorlauf aus seiner Geschwindigkeit. Danach eine kritisch gedämpfte Feder (`MAG_SMOOTH` .2 s).
- **Schalter**: `#magnet=aus` = bisheriges Verhalten (Schiene, Scrollweg als Zeit). Die Schiene (`buildRail`) bleibt für die übrigen Szenen unverändert.
- **Prüfen** `node werkzeug/haltepunkte-pruefen.mjs [d|n|alle]`: Motiv im Bild mit Sicherheitsrand, Punkt im Bild (steckt er im Gerät: Zeiger auf dem Bildschirm bzw. Stecker im Bild), kleinste Schrift auf den Bildschirmen (Soll ≥ 15 px), Sehstrahlen gegen die Bauteile, in 1440×900, 1280×900, 1920×1080, 1366×768 und 390×844. Ergebnis `_pruefung/haltepunkte-eroeffnung/geometrie.txt`.
- **Bewegung messen** `node werkzeug/bewegung-messen.mjs <d|n> [--tag name] [--root <Ordner>]`: echter Browser mit Grafikkarte, echte Zeit; je Fahrt Bildzeiten (Median, p95, Maximum, Bilder über 33 und 20 ms), Ruck von Ort und Blick, Reaktion aufs Scrollen, Ruhe (Bilder in 2 s ohne Eingabe). JSON unter `_pruefung/bewegung/`.
- **Filmen** `PORT=8966 node werkzeug/haltepunkte-film.mjs <d|n> [weiter|schnell|umkehr|ausgang|alt] [fps]`: eigene Uhr in der Seite, Bilder nur aus dem WebGL-Bild (ohne das HTML der Bildschirme). PORT immer setzen: in der Clautz-Umgebung steht PORT auf dem Port des Webchats.
- **Browser**: Alle Werkzeuge starten Chromium mit Grafikkarte (ANGLE/Direct3D 11; `GPU=aus` nimmt die Software-Darstellung). Höchstens ein Browser gleichzeitig: `werkzeug/sperre.mjs` (Datei `tmp/browser.lock`).

## Bildschirme: Posteingang und Website (03.11.2026)

Am Haltepunkt liegt der Inhalt von Tablett und Monitor als echtes HTML exakt auf der Bildschirmfläche (CSS-3D aus Kamera- und Objektmatrix wie CSS3DRenderer), gestochen scharf bei jedem Zoom; unterwegs zeigt eine Textur dasselbe Bild. `bildschirm.js` zeichnet eine Elementliste beides: auf die Leinwand der Textur und als HTML (Grundlinien gleich, Deckung unter 0,02 px gemessen). Die Textur zeichnet ohne Mauszeiger und zieht nach, sobald der Zustand am Haltepunkt 50 ms steht (Hochladen in der Ruhe, nicht in der Fahrt). Eine multiplizierende Fläche über dem HTML gleicht die Nachbearbeitung des 3D-Bildes an (Weiß kommt als #f4f5f8 bzw. #f5f5f5 an), damit das Überblenden nicht springt.

- Inhalt: `posteingang.js` (drei Nachrichten von Agentur, Unternehmen, Team, je einer der drei Sätze), `webseite.js` (die Website; hochkant zeigt der Monitor die Mobilfassung in einem Fenster in seiner Mitte).
- Ablauf: `schirme.js`. Der Punkt steckt am Gehäuserand ein, im Display ist er der rote Mauszeiger; Zeigerwege, Klicks, Scrollen und das Ein- und Ausblenden des HTML folgen aus `K.szT`, `K.hz` und der Lage des Punktes im Gerät.
- Text tauschen: Sätze und Absender in `posteingang.js` (`MAIL`), Texte der Website in `webseite.js`.

## Linie (31.10.2026, Form neu 03.11.2026)

Geltende Regeln (später genannte Entscheidungen gelten vor früheren):

1. **Form (Tron-Prinzip, Erik 03.11.2026):** nur gerade Stücke parallel zu den Achsen (x, z am Boden und auf dem Tisch, y beim Klettern), dazwischen Viertelkreise mit festem Radius, nie unter dem Mindestradius `TRON.R_MIN` .045. Keine Diagonalen, keine Knicke, keine freien Splines. Radien der Eröffnung: Boden .5, Tischplatte .2, Kehle (Boden zur Wand) .15, über Kanten .05. Ersetzt „weich geschwungen“ (Erik 28.10.).
2. **Lage:** nie durch Bauteile, davor, darauf oder darum herum. Der Punkt läuft über den Tisch, klettert am Bein, folgt dem Kabel und steckt in Geräte ein (Stecker); im Gerät gibt es keine Linie.
3. **Höhe:** Der Schlauch (Radius .03) liegt auf den Flächen, die Mittellinie .035 darüber; er sinkt nicht ein.
4. **Bastellinien:** Schnitt- und Falzlinien mindestens eine Ebene (EPS) über ihrem Besitzer, dazu `lift` (`falt.js:9`, `DREHBUCH.md:111`).
5. **Ein, aus:** Eintritt vorn, Austritt hinten in Laufrichtung (Eröffnung: Austritt am Ausgang der Insel in −z, dort schließt der Fluss zur nächsten Szene an).
6. **Farbe:** Rot nur für den Weg und echte Akzente, Linien fein (`FASSUNG-2026-11.md:298` Regel 6, :348).
7. **Sichtbarkeit (04.11.2026, Erik):** der Punkt läuft nie hinten um Bauteile herum, wo die Kamera ihn nicht sieht (Kabel hinten war falsch); Wege liegen auf der der Kamera zugewandten Seite (Vorderkante, Seitenbeine vorn). Messung: Anteil der Bilder, in denen der Punkt im Bild und nicht von Bauteilen verdeckt ist (Raycast gegen die Dreiecke im Bauzustand, je Bild der Fahrt), Ergebnis im DREHBUCH.

Bau der Linie: `tron.js` (`tronWeg(wegpunkte)`): ein Weg ist eine Folge von Wegpunkten, von denen je zwei aufeinanderfolgende sich in genau einer Achse unterscheiden; an jeder Ecke sitzt ein Viertelkreis mit dem Radius des Wegpunkts (`r`), Bögen alle 3 Grad abgetastet, nichts interpoliert. Wegpunkte mit `name` sind Marken (Haltepunkte), `aus`/`an` schalten die Linie ab und an (im Gerät). Die Wegpunkte der Eröffnung stehen in `eroeffnung.js` (`WEG`): Start im gedruckten Schlusspunkt von „Andersen.“ (Mitte der Scheibe, Größe `dotStart.r`), an der Vorderkante des Decks nach rechts, die Vorderseite des Podests neben dem Kernsatz hinunter, am Boden um die Ecke und als Treppe (Zierfigur 1) vor den Tisch; vom Monitor seitlich aus dem Fuß, über die Platte (Zierfigur 2, kleine Treppe), das rechte Vorderbein hinunter und am Boden mit einer Zacke (Zierfigur 3) zur Front des Rechners. Das Kabel ist nur noch Objekt (hinten, eigener Weg `KB`); die Linie liegt nicht mehr darauf. Zierfiguren sind erlaubt, solange sie Tron bleiben (nur Geraden und Viertelkreise, Radius ≥ R_MIN, keine Selbstkreuzung, nicht in Haltepunkten, die Kamera muss sie zeigen). `kern.js` (`routeFor`, `ribbon`): der Weg wird einmal als Sechseck-Schlauch gebaut (ohne Dreiecke in den Bereichen ohne Linie, dort an beiden Enden ein Stecker) und nur über `drawRange` enthüllt. Andere Szenen nutzen weiter die Ausgleichskurve.

**Prüfen** `node werkzeug/linie-pruefen.mjs [szene] [--n] [--alle] [--root <Ordner>]` (Rückgabecode 0 = ohne Befund). Für Tron-Wege: Weg ohne Fehler, jedes Stück achsparallel bzw. genau ein Viertelkreis mit r ≥ R_MIN (gerenderte Mittellinie gegen den Weg, Grenze 1e-3), keine Knicke (höchstens 3,5° zwischen zwei Abtaststücken), Abstand zu den Dreiecken der Bauteile mindestens .025 (Stecker und Bereiche ohne Linie ausgenommen; Teile mit `userData.traegtLinie` wie Kabel und Statuspunkt zählen nicht), Höhe über flachen Flächen mindestens .025, Bastellinien, Querschnitt. Ergebnis `_pruefung/linie/linie-<szene>.txt`.

## Laden und Leistung (Nachladen der Szenen, gebaute Dateien)

- **Ladereihenfolge:** `index.html` lädt per `modulepreload` genau die Module des ersten 3D-Bildes (`main.js`, `start.js`, `vendor/three.min.js`, `kern.js`, `falt.js`, `folge.js`, Eröffnung und ihre Bausteine, `fonts/schibsted.js`). `main.js` ist nur ein Zweizeiler: er importiert `start.js` (die frühere `main.js`) erst nach dem ersten Bild des HTML-Vorbilds, damit das Auswerten der Module den Namen (LCP) nicht verzögert. Keine preload-Zeilen für Schriften (verschoben den ersten Paint um rund 100 ms). Alle anderen Szenen (`gerwing.js` …) kommen über `import()` aus `folge.js` (`ladeSzene`) erst nach dem ersten Bild, in Seitenreihenfolge, die nächsten zwei vorab; beim Einstieg per `#s=<Szene>` bis zu dieser Szene, bei `#p=` und gemerkter Scrollposition alle vor dem Start.
- **Aufbau im Leerlauf:** `kern.js` baut die Szenen als Generatoren in Schritten (`buildG`, `planG`, `routeFor`, `relaxRadius`); `bgRun` arbeitet sie zwischen den Bildern ab. Steht der Nutzer vor einer noch nicht gebauten Szene, hält die Kamera an der Grenze (`pGrenze`) und der Aufbau läuft dringend.
- **Prüfwerkzeuge:** Die Werkzeuge hängen `#bau=sofort` an die Adresse (alles sofort in Häppchen von 12 ms bauen, wie früher). Ohne diese Angabe dauert das Warten auf `inst().every(I => I.built)` länger.
- **Gebaute Dateien (eingecheckt):** `vendor/three.min.js` aus `vendor/three-eintrag.js` (Baubefehl in dessen Kopf; esbuild 0.25 lokal, nicht global). `fonts/schibsted.js`, `fonts/newsreader.js`, `fonts/JetBrainsMono.woff` aus `python -I werkzeug/schriften-bauen.py` (fontTools; kein Brotli nötig).
