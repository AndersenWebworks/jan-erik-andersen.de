# Szenenbau nach dem Muster der Eröffnung

Bauanleitung für die übrigen Szenen der 3D-Seite (`entwurf-2026-11/seite/`). Muster ist die Szene `eroeffnung`, abgenommen von Erik am 03.11.2026, nachgebessert am 04.11.2026. Die Datei beschreibt Logik, Ablauf und Werkzeuge so, dass ein Bau-Lauf ohne das Gespräch damit arbeiten kann. Jede Angabe stammt aus dem Bestand (Quelle in Klammern); was nicht belegt ist, steht unter „Offen“ (Abschnitt 4.4 und 6).

Stand: 03.11.2026 (Eröffnung fertig), mit Nachtrag vom 04.11.2026 und der Dateiaufteilung für den Parallelbau vom 09.11.2026 (Abschnitt 9); der Kern und die Werkzeuge sind seit 04.11.2026 für jede Szene verallgemeinert (Abschnitt 4.4). Alle Befehle laufen im Seitenordner `entwurf-2026-11/seite/`.

Weiterführend: `werkzeug/README.md` (Abschnitte Haltepunkte, Bildschirme, Linie), `DREHBUCH.md` (Abschnitte „Eröffnung fertig nach Eriks Drehbuch“ und „Nachtrag 04.11.2026“), `werkzeug/haltepunkte/eroeffnung.mjs` (das Rezept).

## 1. Grundsätze (die Logik)

Jede Regel mit ihrem Grund. „Erik“ steht für Zitate aus dem Drehbuch.

1. **Der Punkt ist der Erzähler und führt die Kamera.** Er fährt die Motive in Erzählreihenfolge an; die Linie ist nur seine Spur (DREHBUCH, „Kamera und Punkt“, 24.10.2026).
2. **Haltepunkte zuerst.** Eine Szene hat wenige feste Orte, an denen der Punkt steht. Zu jedem gehört eine feste Kamerastellung; Text und Motiv werden in dieses Bild gesetzt, nicht umgekehrt. Das Motiv steht ganz im Bild, mit Sicherheitsrand in Breitbild und hochkant (`rand` im Rezept: Breitbild .06, hochkant .05). Grund: Vorher stand die Kamera an Lesestellen fast still und sprintete dazwischen, Texte erschienen, bevor die Kamera da war (DREHBUCH, Abschnitte „Kamera auf der Schiene“ und „Fokus auf die Ereignisorte“).
3. **Unterwegs passiert nichts Wichtiges, Ereignisse laufen erst bei Ankunft.** Je Abschnitt zuerst die Fahrt (nur Kamera und Punkt), dann das Ereignis (Aufbau, Text, Cursor, Blinken) in festen Sekunden (`kern.js`, Abschnitt „Haltepunkte“; README).
4. **Natives Scrollen mit weichem Magnet, kein Scroll-Lock.** Zielhaltepunkt ist der, dessen Abschnitt zu 20 % durchlaufen ist (zurück nach Richtung der letzten Bewegung; zwischen 20 und 80 % hält die Wahl die Richtung). Die Uhr läuft in fester Zeit dorthin (1 s/s, 1,5 bei mehr als einem Haltepunkt Entfernung), unabhängig vom Scrolltempo, und kehrt um, wenn der Scrollweg zurückgeht. Anfahren und Abbremsen sanft: Rate als kritisch gedämpfte Feder 2. Ordnung (`MAG_ANLAUF` .05 s, `MAG_UMKEHR` .16 s, Bremsweg .2 s); die Fahrt läuft mit `MAG_TEMPO` 1,06 (Ereignisse nach der Ankunft behalten ihre Sekunden), die Fahrtkurve `haltEase` hat ihre Spitze bei 45 % (`MAG_KIPP` .12, vorher 58 %). Grund: Der Knick im Anlauf kam vorher als Ruckspitze in der Kamera an (`kern.js`, `magnetStep`). Schalter `#magnet=aus` gibt das alte Verhalten (Schiene, Scrollweg als Zeit) zum Vergleichen.
   **Ein Halt je Geste** (04.11.2026, Erik: Mehrfachklicks und kräftiges Scrollen übersprangen Haltepunkte): Mit aktivem Magnet ist jede Eingabe ein Schritt von Halt zu Halt (`kern.js`, `haltStep`, `gestIn`, `go`). Die erste Eingabe einer Geste über der Totzone (Rad und Touch 10 px, Tastendruck sofort) setzt Scrollweg (`target`) und echte Scrollposition auf den Scrollweg des nächsten Halts (`v0 + ru[n]`), die Fahrt startet im selben Bild, die 20-%-Schwelle gilt nur noch für Ziehen der Scrollleiste und Sprünge von außen. Der Rest der Geste verfällt. Eine Geste ist ein Strom von Eingaben ohne Pause von `GST_GAP` 260 ms (Trackpad-Nachlauf und Schwung nach dem Wischen gehören dazu); eine Eingabe in Gegenrichtung beginnt sofort eine neue Geste, ein neuer Tastendruck (ohne Wiederholung) ebenfalls. Läuft noch eine Fahrt, kehrt die Gegenrichtung sie um; in Fahrtrichtung wird höchstens ein Schritt vorgemerkt (`GST.queue`) und beim Ankommen der Uhr gestartet, weitere Klicks und Gesten verfallen. Wer vom letzten Halt aus weitergeht, verlässt die Szene wie bisher (die Eingabe läuft dann normal durch `pushInput`); tritt der Magnet mitten in einer Geste in eine neue Szene ein, verfällt der Rest dieser Geste (nicht in einem Zug durch die nächste Szene). Tastatur: Pfeile, Leertaste, Bild auf/ab werden abgefangen (nicht in Eingabefeldern, Leertaste nicht auf Knöpfen und Links). Prüfen: `werkzeug/eingabe-pruefen.mjs`. Dazu die **Halteleiste** (`#halte` in `index.html`, `leiste()` in `kern.js`): ein Punkt je Halt der Szene, der Halt, zu dem die Uhr unterwegs ist, in Rot; sie springt beim Start der Fahrt sofort aufs Ziel und pulst einmal, außerhalb von Szenen mit Haltepunkten ist sie ausgeblendet. **Seit 10.11.2026 überholt (Abschnitt 10):** Vormerken nur im letzten Drittel der Fahrt, Szenenwechsel ohne Stopp, Fortschrittsbalken statt Halteleiste.
5. **Die Kamera fährt auf einer eigenen ruhigen Bahn, nicht auf der Linie.** Erik, 03.11.2026: „die Kamera darf nicht jede Ecke der Linie mitfahren“. Je Fahrt eine Minimal-Ruck-Kurve (Quintik) zwischen den beiden Stellungen, optional mit Hub (`bogen`). Der Punkt zieht nur über eine vorab geglättete Spur (`dotSpur`, Gauß über ±9 % der Fahrt) am Blick (`blick`) und am Ort (`folgen`), gewichtet mit sin² um die Mitte der Fahrt; danach eine Feder (`MAG_SMOOTH` .2 s) (`kern.js`, `haltDesired`).
6. **Die Linie folgt dem Tron-Prinzip** (Erik, 03.11.2026):
   - Nur achsparallele Geraden und Viertelkreise mit festem Radius, nie unter `TRON.R_MIN` .045. Keine Diagonalen, keine Knicke, keine freien Splines.
   - Radien der Eröffnung: Boden .5, Tischplatte .2, Kehle (Boden zur Wand) .15, über Kanten .05 (`eroeffnung.js`: `RB`, `RT`, `RH`, `RK`).
   - Einmal als Sechseck-Schlauch bauen und nur über `drawRange` enthüllen (`kern.js`: `routeFor`, `ribbon`). Der Schlauch (Radius .03) liegt auf den Flächen, die Mittellinie .035 darüber.
   - An Geräten endet die Linie wie ein Stecker; im Gerät gibt es keine Linie (Wegpunkte `aus` und `an`).
   - Zierfiguren (Treppen, Zacke) sind erlaubt, solange sie Tron bleiben (nur Geraden und Viertelkreise, Radius ≥ R_MIN, keine Selbstkreuzung). Nur in Fahrten, nie an Haltepunkten mit Text; die Kamera muss sie zeigen. Erik, 04.11.2026: „die linie darf ja an sich cool sein und auch unnötige schöne bewegungen machen“.
   - Rot nur für den Weg und echte Akzente.
7. **Der Punkt muss auf jeder Fahrt sichtbar sein.** Wege liegen auf der der Kamera zugewandten Seite (Vorderkante, Seitenbeine vorn), nie hinten um Bauteile herum. Grund: Der Weg Monitor zu Rechner lief hinten am Kabel und war nur in 28 % (Breitbild) bzw. 37 % (hochkant) der Bilder zu sehen; nach dem Umbau über Platte und rechtes Vorderbein 99 % bzw. 100 % (DREHBUCH, Nachtrag 04.11.2026). Messung: Raycast gegen die Dreiecke der Bauteile je Bild.
8. **Bildschirminhalte sind echtes HTML am Haltepunkt, unterwegs eine Textur.** Das HTML liegt per CSS-3D-Transform (aus Kamera- und Objektmatrix, wie `CSS3DRenderer`) exakt auf der Fläche: scharf, echter Text, Deckung unter 0,02 px. Schrift auf den Bildschirmen am Haltepunkt mindestens 15 px. Die Textur zeichnet ohne Mauszeiger und zieht nach, sobald der Zustand 50 ms steht. Eine multiplizierende Fläche über dem HTML gleicht die Nachbearbeitung des 3D-Bildes an (Weiß kommt als #f4f5f8 bzw. #f5f5f5 an), damit das Überblenden nicht springt (README, „Bildschirme“; `bildschirm.js`).
9. **Die Renderschleife steht in Ruhe, die Pixelratio ist gedrosselt.** Schleife läuft nur bei Bedarf (`wake()`); nur wo der Statuspunkt im Bild pulst, zeichnet sie gedrosselt rund 12 Bilder je Sekunde. Pixelratio höchstens 1,5 (Breitbild) bzw. 1,25 (hochkant) (`kern.js`: `pixelRatio`, Kommentar zu `wake`; DREHBUCH, Messung 03.11.2026).
10. **Texturen in der Ruhe hochladen, nicht im ersten Fahrbild.** Ein Hochladen oder Nachzeichnen während der Fahrt kostete ein Bild von 33 ms; auch ein Hover-Wechsel beim Hinausfahren, ein `mix-blend-mode` beim Ausblenden und das erste Nachzeichnen nach dem Laden (Kommentare in `bildschirm.js`/`schirme.js`, Commit ea6f1cb). Darum: Textur am Haltepunkt nachziehen und gleich hochladen, damit sie bei der Abfahrt bereitliegt.
11. **Zurückscrollen kehrt um.** Nichts hängt an einer eigenen Uhr; Szenenmodule lesen alles aus `K.szT` (Szenenweg) und `K.hz` (Haltepunkte mit `an`, `ru`, `s`), dadurch spult Rückwärts-Scrollen rückwärts (README, „Zeitleiste“).

## 2. Ablauf der Eröffnung (Beispiel)

Neun Haltepunkte, acht Fahrten (bis 04.11.2026 zehn und neun: der Haltepunkt „bau“ ist entfallen, siehe unten). Werte aus `werkzeug/haltepunkte/eroeffnung.mjs` (Stand 04.11.2026, Breitbild `d`; Abweichungen hochkant `n` in der Spalte „Fahrt“). `t` = Ruhe auf dem Scrollweg in vh ab Szenenanfang (dort liegt die Magnetstelle), identisch in `d` und `n`.

| Nr. | Haltepunkt | t (vh) | Fahrt dorthin (s) | Ereignis (s) | Was dort passiert |
|---|---|---|---|---|---|
| 1 | start | 0 | – | 0 | Wortmarke (Stellung des Schlüssels 0 der alten Fahrt, deckt das HTML-Vorbild) |
| 2 | kern | 40 | 1,2 | 1,3 | Podest hebt sich: Name, Unterzeile, Kernsatz; der 3D-Punkt übernimmt den gedruckten Schlusspunkt von „Andersen.“ (`erscheint: "kern"`) |
| 3 | tablett1 | 175 | 9,0 (n: 9,5) | 2,0 | Fahrt mit Aufbau: Die Kamera gleitet durch die Gesamtansicht (frühere Stellung „bau“, Zwischenstellung `via`), der Tisch baut sich dabei auf (Bauzustand .012 → .665 über die Uhr .26 bis .62 der Fahrt), danach läuft der Punkt los (ab Uhr .62; vom Namen über Podest, Boden mit Zierfigur Treppe und linkes Vorderbein zum Tablett) und die Kamera sinkt zum Tablett. Ereignis: Stecker am Gehäuserand, Punkt ist im Display der rote Zeiger, öffnet Nachricht 1 |
| 4 | tablett2 | 229 | 0,25 | 1,7 | Zeiger öffnet Nachricht 2 |
| 5 | tablett3 | 283 | 0,25 | 1,7 | Zeiger öffnet Nachricht 3 (drei Sätze: Agentur, Unternehmen, Team) |
| 6 | karte | 361 | 1,85 | 1,2 | Austritt am Gehäuserand, Linie um die Tastatur zum Fuß des Monitors, Punkt steckt ein; die rote Linie des Linienplans auf der Website im Monitor zeichnet sich in 1 s über die Karte, danach sind die neun Stationen klickbar (Overlay nur an diesem Halt freigegeben) |
| 8 | rechner | 538 | 3,8 | 1,15 | Fahrt: Austritt rechts aus dem Monitorfuß, über die Platte (Zierfigur Treppe), rechtes Vorderbein hinunter, Zacke am Boden (Zierfigur), unten in die Front. Ereignis: Statuspunkt blinkt dreimal |
| 9 | ausgang | 640 | 2,45 (n: 2,2) | 0 | Hinten aus dem Rechner als Datenimpuls (Marke `puls`) zum Ausgang der Insel; dort übernimmt die Schiene ohne Sprung (`E: { schiene: {} }`) |

Zusammen (aus den Rezeptwerten gerechnet, Breitbild): Fahrten 19,05 s, Ereignisse 16,85 s. Szenenlänge in `stationen.js`: `len` 700 vh; hinter `ausgang` (t 640) läuft der Rest auf der Schiene.

**Kein Halt nach dem Tischaufbau (04.11.2026, Erik).** Der Haltepunkt „bau“ (Kamera in der Gesamtansicht, 4,2 s Ereignis, dann Halt bis zum nächsten Scrollen) entfällt. Entschieden gegen „bau und kern zusammenlegen“ (die Gesamtansicht zeigt den Namen zu klein, die Nahansicht auf den Namen den Tisch gar nicht) und für den Aufbau im Vorbeifahren der Fahrt kern → tablett1: Die Kamera gleitet auf einer Parabel Start – Gesamtansicht – Tablett durch die Gesamtansicht (`via`, mit Geschwindigkeit .3 der mittleren dort, kein Halt, kein Ruck an der Naht), der Aufbau läuft in der langsamen Phase um die Gesamtansicht, der Punkt läuft erst los, wenn der Tisch steht (`lauf`; sonst liefe er an Beinen entlang, die noch nicht da sind). Ergebnis im Bild: ein ruhiger Zug statt zwei Fahrten mit Halt dazwischen; der Aufbau ist 3,2 s lang sichtbar, die Fahrt zum Tablett folgt ohne Scrollen. Neue Fahrtfelder im Rezept: `via` (Rahmung wie ein Haltepunkt, `x` Uhr der Fahrt bei der Zwischenstellung, `u` Lage auf der Parabel, `v` Geschwindigkeit dort), `aufbau` [x0, x1] (Bauzustand von b des vorigen auf b dieses Haltepunkts in diesem Fenster der Fahrt, das Ereignis baut dann nichts mehr), `lauf` (Uhr, ab der der Punkt losläuft), `zug` [x0, x1] (Fenster, in dem `blick`/`folgen` den Punkt nachführen); Umsetzung in `kern.js` (`haltTimeline`: `xOfW`, `sAt`, `bAt`; `haltVia`, `viaU`, `haltDesired`) und `haltepunkte-bauen.mjs` (rechnet `via` wie eine Stellung).

Die Ankunft je Haltepunkt teilt den Abschnitt des Scrollweges nach Sekunden (Fahrt : Ereignis) (`haltepunkte-bauen.mjs`, Feld `an`). Fahrt j führt zu Haltepunkt j + 1 (`fahrten[j - 1]` zu `stops[j]`); die Fahrtnummern in DREHBUCH und Abnahmewerten zählen ab 1. Seit 04.11.2026 ohne „bau“: die Fahrt 2 ist die frühere Fahrt 2 und 3 zusammen, die späteren Fahrtnummern rücken um eins nach vorn.

```mermaid
flowchart TD
    A["start: Wortmarke"] -->|"1,2 s"| B["kern: Podest, Name, Kernsatz, Punkt erscheint"]
    B -->|"9 s: Aufbau im Vorbeifahren, dann Punkt, Zierfigur Treppe"| D["tablett1 bis 3: Zeiger öffnet drei Nachrichten"]
    D -->|"1,85 s"| E["karte: Website mit Linienplan, neun Stationen, Links"]
    E -->|"3,8 s, Zierfiguren"| F["rechner: Statuspunkt blinkt"]
    F -->|"2,45 s, Datenimpuls"| G["ausgang"]
    G --> H["Schiene: Anschluss an die nächste Szene"]
```

## 3. Bausteine: was wohin gehört

| Baustein | Datei / Funktion | Rolle |
|---|---|---|
| Rezept | `werkzeug/haltepunkte/<szene>.mjs` | Haltepunkte, Fahrten, Rahmung je Format `d` und `n` |
| Erzeugte Stellungen | `haltepunkte/<szene>.js` (ERZEUGT, nicht von Hand) | Ergebnis von `werkzeug/haltepunkte-bauen.mjs` |
| Rahmung | `werkzeug/rahmen.mjs` (`rahmen`, `FOV`, `ASPEKT`) | Box, Bildanteil, `az`, `el` zu Kameraort und Blickpunkt |
| Registrierung | `haltepunkte/register.js` (ERZEUGT von `haltepunkte-bauen.mjs`), gelesen von `folge.js` (`HALT`, `HALT_LADER`) | reicht das Rezept als `cfg.halt` an die Szene: die Eröffnung fest eingebunden, alle übrigen per `import()` beim Laden der Szene (`ladeSzene`); in `folge.js` ist nichts von Hand einzutragen |
| Szenenmodul | z. B. `eroeffnung.js`, `schreibtisch.js` | Objekte, Bauzustand b, Weg (`WEG`), Ereignisse über `K.anim`, `K.post`, `K.hz`, `K.szT` |
| Weg | `tron.js`: `tronWeg(wegpunkte, opt)`, `TRON.R_MIN` | Wegpunkte, Marken (`name`), Bereiche ohne Linie (`aus`, `an`); Anbindung über `def.weg.tron` (jede Szene) bzw. `def.dotStart.tron` (Eröffnung), gelesen in `routeFor` (`kern.js`, `tronOf`) |
| Kern | `kern.js`: `haltSetup`, `haltSzene`, `haltTimeline`, `haltAt`, `haltGoal`, `haltPose`, `dotSpur`, `haltDesired`, `magnetStep`, `magnetCamera`, `magnetJump` | Uhr, Magnet, Zeitleiste, Kamerabahn |
| Bildschirme | `bildschirm.js` (Textur + HTML), `schirme.js` (Ablauf, Zeiger), `posteingang.js`, `karte.js` (Layout), `inhalt/eroeffnung.js` (alle Texte, Kopfkommentar „so ändern“), `inhalt/befund.js` und `werkzeug/inhalt-pruefen.mjs` (Textlängen) | Inhalte der Geräte |

**Gemeinsamer Kern, wiederverwendbar:** Uhr und Magnet, Zeitleiste aus den Haltepunkten, Kamerabahn je Fahrt, `tron.js`, `rahmen.mjs`, `bildschirm.js` (Schnittstelle `bildschirm(K, cfg)`), alle Prüfwerkzeuge in ihrem Kern.
**Szenenspezifisch:** Rezept, Objekte der Szene, `WEG`, Ereignisse (z. B. das Blinken des Statuspunkts, `K.post`-Übergabe am Namen), Inhalte der Bildschirme (`posteingang.js`, `karte.js`) und ihr Ablauf in `schirme.js`.
**Bildschirme hochkant eigens gestalten (04.11.2026):** Am Handy nicht das Breitbild verkleinern, sondern eigene Entwurfsfläche und Kamera: Entwurfsfläche ungefähr so groß wie die Anzeige im Bild (1 Entwurfs-px ≈ 1 Bild-px), Schrift 14,8 bis 15,5 Entwurfs-px, Gewichte 400 bis 600; bei Querformat-Geräten prüfen, ob ein hochkant stehendes Gerät das Bild besser füllt (Beispiel Monitor der Eröffnung: `DX`, `DY` in `eroeffnung.js`, Motivbox im Rezept). Die gemessene kleinste Schrift (`haltepunkte-pruefen.mjs`) liegt je nach Kamerahöhe 2 bis 10 % unter dem Wert aus Breite und Entwurfsgröße (Perspektive, Neigung): erst messen, dann die Schrift festlegen.

## 4. Vorgehensweise für eine neue Szene

### 4.1 Schritte

1. **Drehbuch mit Erik klären.** Ergebnis: Liste der Haltepunkte (Name, Ort, was bei Ankunft passiert, Text, Unterschiede Breitbild/hochkant). Mockup- und Bildschirmtexte nur aus dem Seitentext (die Eröffnung nimmt sie wörtlich aus `mockup.js`, `TEXTE`).
2. **Szenenobjekte und Bauzustand.** Die Szene als Modul bauen (Vorbild `eroeffnung.js`, `schreibtisch.js`). Jeder Haltepunkt bekommt einen Bauzustand `b` in Ruhe; im Ereignis läuft b, in der Fahrt steht es.
3. **Weg als achsparallele Wegpunkte.** In der Szene eine Funktion `WEG(out)` mit Wegpunkten `w(x, y, z, { r, name, aus, an })`, je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse; Marken (`name`) an den Haltepunkten; Radien wie in Abschnitt 1.6; `def.weg = { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead, start: "eingang" }` (nur die Eröffnung bleibt bei `def.dotStart = { tron, bHead, r, p, t }`, weil ihr Weg am gedruckten Schlusspunkt beginnt). Eine spätere Szene beginnt den Weg im Eingang der Insel: erster Wegpunkt `inn`, erste Strecke in −z; dort endet der Fluss der Vorgängerszene, der Punkt wird ohne Sprung übernommen (`start: "eingang"` lässt den Kern das prüfen und eine Abweichung über .02 in der Konsole melden). Gerechnet wird im fertigen Bauzustand (`bHead`). Wege auf der Kameraseite führen (Grundsatz 7). Die Fehlerliste von `tronWeg` (`fehler`) kommt in die Konsole.
4. **Rezept anlegen:** `werkzeug/haltepunkte/<szene>.mjs`, Aufbau wie `eroeffnung.mjs`:
   - oben `rand: { d, n }`; je Format `d` und `n`: `erscheint` (Haltepunkt, an dessen Ereignisende der 3D-Punkt voll da ist; optional: ohne Angabe ist der Punkt schon da, Übernahme vom Vorgänger), `stops`, `fahrten`. Optional oben `len: { d, n }` als Gegenprobe zur Szenenlänge aus `stationen.js`.
   - je Haltepunkt: `name`, `t` (Ruhe in vh), `punkt` (Marke des Weges), `b`, `ereignis` (s), `E` (Stellung), `motiv` (Box, die ganz ins Bild muss; Szenenkoordinaten, vorn = +z), optional `rand`.
   - `E` ist `{ rahmen: { box, anteil, az, el, maxBreite } }` oder `{ legacy: k }` (Stellung des Schlüssels k der alten Fahrt; nur wo das Startbild mit dem HTML-Vorbild deckungsgleich sein muss) oder `{ schiene: {} }` (Stellung der Schiene am Szenenende; dort übernimmt sie ohne Sprung).
   - `fahrten[j - 1]` (Fahrt zu Haltepunkt j): `sek`, optional `kamera` [x0, x1], `blick`, `folgen`, `bogen`; für eine Fahrt mit Aufbau im Vorbeifahren `via`, `aufbau`, `lauf`, `zug` (Abschnitt 2, „Kein Halt nach dem Tischaufbau“).
   - Boxen für Geräte als Konstanten (Beispiel `TAB`, `MON`, `TOWER` in `eroeffnung.mjs`).
5. **Bauen:** `node werkzeug/haltepunkte-bauen.mjs <szene>` (reine Rechnung, ohne Browser) schreibt `haltepunkte/<szene>.js` und druckt je Haltepunkt Ort, Ziel, Bildanteil. Das Werkzeug schreibt danach auch `haltepunkte/register.js` neu und prüft Reihenfolge, Fahrtenzahl und die Szenenlänge (`stationen.js`); in `folge.js` ist nichts einzutragen (die Szene steht dort wie bisher in `LADER` und `KAMLADER`).
6. **Ereignisse an die Ankunft hängen.** Im Szenenmodul über `K.hz.stops.find(q => q.name === "<haltepunkt>")` mit `an` (Ankunft) und `ru` (Ruhe) in `t`, Fortschritt `e = (K.szT - an) / (ru - an)`; Beispiel das Blinken in `eroeffnung.js` (Block „Statuspunkt blinkt“). Die Lage des Punktes im Gerät liefert `K.dotS`, Bogenlängen der Marken `schirme(K, { …, marken })`.
7. **Bildschirm- und HTML-Inhalte, falls nötig:** Elementliste im Stil von `posteingang.js` / `karte.js` (Zustand `z`, Layoutfunktion, Zielpositionen), Ablauf in `schirme.js`, Einbindung über `bildschirm(K, cfg)`. Schrift ≥ 15 px im Bild gegen die Prüfung `haltepunkte-pruefen.mjs`.
8. **Anschluss an Vorgänger und Folgeszene.** Der letzte Haltepunkt nimmt `E: { schiene: {} }`; sein `t` so wählen, dass der Punkt mit der Stellung der Schiene im Bild bleibt, Breitbild und hochkant (Eröffnung: `ausgang` bei t 640; bei 617 stand der Punkt hochkant außerhalb, bei 700 wäre der Abschnitt zum Ausgang 171 statt 111 vh lang). Der Eintritt von der Vorgängerszene ist im Kern vorhanden (Abschnitt 4.4): der erste Haltepunkt gehört auf `t: 0` mit `E: { schiene: {} }` (Stellung der Schiene am Szenenanfang, dann gibt es keinen Schnitt); bei einer anderen Stellung beginnt der Filter bei der Kamera der Schiene und gleitet dorthin.
9. **Prüfen** (Abschnitt 5), Rezept nachstellen, `haltepunkte-bauen.mjs` erneut, wieder prüfen. Danach Doku nachziehen (README, DREHBUCH, diese Datei).

### 4.2 Befehle

Alle im Seitenordner. Voraussetzung für alles mit Browser: Playwright mit Chromium im Projekt (`node_modules/playwright`, Wurzel des Repos).

| Zweck | Befehl | Hinweis |
|---|---|---|
| Stellungen rechnen | `node werkzeug/haltepunkte-bauen.mjs <szene>` | ohne Browser |
| Linie prüfen Breitbild | `node werkzeug/linie-pruefen.mjs <szene>` | 1440 × 900; Rückgabecode 0 = ohne Befund; Ergebnis `_pruefung/linie/linie-<szene>.txt` |
| Linie prüfen hochkant | `node werkzeug/linie-pruefen.mjs <szene> --n` | 390 × 844; Ergebnis `linie-<szene>-n.txt`. Weitere Optionen `--hash x=y`, `--alle`, `--root <Ordner>` |
| Haltepunkte prüfen | `node werkzeug/haltepunkte-pruefen.mjs alle [szene]` (auch `d` oder `n`; `--alle-szenen`, `--port n`) | 1440 × 900, 1280 × 900, 1920 × 1080, 1366 × 768 (alle `d`) und 390 × 844 (`n`); Rückgabecode 0 = ohne Befund; dazu die Szenenlänge gegen den letzten Haltepunkt; Ergebnis `_pruefung/haltepunkte-<szene>/geometrie.txt` |
| Bewegung messen | `node werkzeug/bewegung-messen.mjs d [szene] --tag nachher` und `… n …` | echter Browser mit Grafikkarte; Optionen `--root <Ordner>` (anderen Stand ausliefern, z. B. für „vorher“), `--hash x=y`, `--gpu aus`, `--port n` (Standard 8957); JSON in `_pruefung/bewegung/bewegung-<tag>-<d|n>.json` (andere Szene: `bewegung-<tag>-<szene>-<d|n>.json`) |
| Filmen | `PORT=8966 node werkzeug/haltepunkte-film.mjs <d|n> [weiter|schnell|umkehr|ausgang|alt] [fps] [--szene name]` | `PORT` immer setzen (in der Clautz-Umgebung steht `PORT` auf dem Port des Webchats); `OHNEBILD=1` nur Messwerte; Ergebnis `_pruefung/haltepunkte-<szene>/` |
| Texte der Bildschirme prüfen | `node werkzeug/inhalt-pruefen.mjs [szene]` | lädt `inhalt/<szene>.js` und führt dessen optionale `pruefen(ctx)` bzw. `ELEMENTLISTEN` aus (Abschnitt 9); ohne Angabe die Eröffnung; Rückgabecode 0 = ohne Befund |

Für `<szene>` gilt: alle fünf Werkzeuge nehmen den Szenennamen als Argument, ohne Angabe gilt `eroeffnung` (alte Aufrufe laufen unverändert). `linie-pruefen.mjs` hat zusätzlich `--ab <haltepunkt>` (ab dessen Bauzustand die Linie gezeigt wird; Standard „bau“, sonst der erste Haltepunkt) und `--port n`. Mit der Umgebungsvariablen `SEITE_HTML` (Pfad ab der Wurzel des Repos) laden die Werkzeuge eine andere Seite, z. B. eine Probeseite unter `tmp/` für eine Szene, die noch nicht im Seitenstand steht.

### 4.3 Bewegung messen: Ablauf

`bewegung-messen.mjs` scrollt je Haltepunkt j auf `ru[j-1] + 0,23 · (ru[j] − ru[j-1])`, wartet, bis die Fahrt in Ruhe ist, hält 1,2 s, zählt 2 s Ruhe und scrollt dann zum Haltepunkt weiter. Gemessen werden: Bildzeiten (Median, p95, Maximum, Bilder über 33 und 20 ms), Ruck von Kameraort und Blick (dritte Ableitung nach der Zeit), Reaktion aufs Scrollen (vom `scrollTo` bis zur ersten Kamerabewegung > 1e-4), Ruhe (Bilder in 2 s ohne Eingabe).

### 4.4 Der Kern für jede Szene (verallgemeinert am 04.11.2026)

Kern und Werkzeuge kannten die Eröffnung als einzige Szene mit Haltepunkten. Das ist behoben; die Eröffnung blieb dabei unverändert (Fingerabdruck byte-gleich, Magnetuhr und Kamera im Film bis auf 8,5e-14 gleich, Abschnitt 5 und 8). Eine echte zweite Szene ist **nicht** umgebaut; getragen hat es ein Probelauf mit einem Minimal-Rezept (unten).

**Erledigt** (Nummern wie in der früheren Liste):

1. **`haltSetup`, `haltPose`, `MAG`** (`kern.js`): je Szene mit Haltepunkten ein eigener Satz (`I.mh`: Fenster, Stellungen, Spuren); die Uhr `MAG` gehört der Szene, die gerade führt (`MAG.I`, `MAG.H`). `haltSzene(st)` liefert die Szene mit Haltepunkten, in deren Körper ein Zustand liegt. `window.__seite.magnet(szene)` liefert die Fenster einer Szene (ohne Angabe die führende bzw. die erste).
2. **`magnetStep`, `magnetJump`, `haltCOf`**: Eintritt in den Magnetbereich jeder Szene mit Haltepunkten, von vorn (Fluss der Vorgängerszene; Sprung und Anker: ein `p` genau auf dem Szenenanfang zählt zur Szene, nicht zum Ende des Flugs davor) und von hinten (Zurückscrollen aus der Schiene, `haltCOf` übersetzt die Stellung in die Uhr). Austritt hinter dem letzten Haltepunkt wie bisher; neu ab der zweiten Szene der Austritt nach vorn (Scrollweg mehr als 2 vh vor der Szene, Uhr am ersten Haltepunkt, dann übernimmt die Schiene). Beim Eintritt aus der Schiene beginnt der Filter bei deren Kamera und gleitet zur Stellung des Haltepunkts (kein Schnitt). Ab der zweiten Szene behält ein Eintritt die Richtung der letzten Bewegung (von hinten eintreten heißt zurück); die Eröffnung setzt sie wie bisher auf vorwärts.
3. **`timeline`**: die Zeitleiste aus den Haltepunkten gilt für jede Szene mit `cfg.halt` und Tron-Weg (`route.marken`), nicht mehr nur mit `keyed`. `keyed` bleibt der Eröffnung (Schlüsselfahrt); der Magnet läuft nur mit einer solchen Zeitleiste (`tl.halt`), ein `cfg.halt` ohne Tron-Weg bleibt wirkungslos.
4. **`routeFor`**: Tron-Weg allgemein über `def.weg.tron` (`tronOf`), `def.dotStart.tron` gilt weiter. `weg.start: "eingang"` = Übernahme des Punktes vom Ausgang der Vorgängerszene (Weg beginnt im Eingang der Insel, der Kern prüft es). Szenen mit Haltepunkten und Tron-Weg überspringen Stationen, Lesestellen und deren zweiten Durchgang (`planG`). Übrige `INST[0]`-Stellen geprüft: `dotStart.hand` (gedruckter Schlusspunkt) gilt jetzt für jede Szene; die vier übrigen (Schattenkarte, Erstaufbau, Klasse `scrolled`, `startAufbau`) betreffen den Seitenanfang, nicht die Haltepunkte, und bleiben bei `INST[0]`.
5. **`haltTimeline`**: `erscheint` ist optional; ohne Angabe ist der Punkt vom Szenenanfang an da (`tVis` 0), mit Angabe wie bisher.
6. **`folge.js`**: `HALT` und `HALT_LADER` kommen aus `haltepunkte/register.js`, das `haltepunkte-bauen.mjs` aus den vorhandenen `haltepunkte/<szene>.js` erzeugt (Eröffnung fest, die übrigen per `import()` in `ladeSzene` parallel zum Szenenmodul; das Nachladen aus Abschnitt 8 bleibt). `index.html` lädt `register.js` zusätzlich per `modulepreload`.
7. **Werkzeuge**: `haltepunkte-pruefen.mjs`, `haltepunkte-film.mjs`, `linie-pruefen.mjs`, `bewegung-messen.mjs` nehmen die Szene als Argument (Befehle in 4.2), Ausgabe je Szene, kein fester Haltepunktname „bau“ mehr (`--ab`), Port wählbar; `seite-anbindung.mjs` kennt `SEITE_HTML`.
8. **Szenenlänge**: `len` bleibt in `stationen.js` die einzige Quelle (`#p` braucht sie vor dem Laden der Szene). Abweichungen meldet `haltepunkte-bauen.mjs` (Rückgabecode 1; auch bei einem `len` im Rezept, das abweicht), `haltepunkte-pruefen.mjs` (je Format) und `kern.js` (Konsole, wenn der letzte Haltepunkt hinter der Szenenlänge liegt).

**So wird eine Szene registriert** (Kurzfassung, die vollen Schritte stehen in 4.1):

1. Szenenmodul: `def.weg = { tron: ({ out, inn }) => tronWeg(…), bHead, start: "eingang" }` mit Marken an den Haltepunkten.
2. Rezept `werkzeug/haltepunkte/<szene>.mjs`: erster Haltepunkt `t: 0` mit `E: { schiene: {} }`, kein `erscheint` (Punkt vom Vorgänger übernommen), letzter Haltepunkt vor dem Ende von `len`.
3. `node werkzeug/haltepunkte-bauen.mjs <szene>`: schreibt `haltepunkte/<szene>.js` und `haltepunkte/register.js`. In `folge.js` und `index.html` ist nichts zu ändern.
4. Abschnitt 5: `linie-pruefen.mjs <szene>` (und `--n`), `haltepunkte-pruefen.mjs alle <szene>`, `bewegung-messen.mjs d <szene>` (und `n`), `#s=<szene>` ohne Konsolenfehler, fertig.

**Abnahme der Verallgemeinerung (04.11.2026, Eröffnung gegen den Stand davor, Lab):** Fingerabdruck (Kamera und Punkt an 201 Stellen, Wege, Anker) byte-gleich, Breitbild 27 670 Bytes und hochkant 27 377 Bytes. Filme der Magnetuhr (weiter, schnell, umkehr, ausgang; je Breitbild und hochkant, 141 bis 729 Bilder) mit deterministischer Uhr: größte Abweichung von Kamera, Blickpunkt, Punkt und Uhr 8,5e-14 (Rauschen zweier Läufe desselben Standes: 8,5e-14). `linie-pruefen.mjs eroeffnung` und `… --n`, `haltepunkte-pruefen.mjs alle`: Rückgabecode 0, ohne Befund. `bewegung-messen.mjs d` und `n` (echter Browser, Grafikkarte): 60 fps, in allen Fahrten kein Bild über 20 ms (größtes 16,8 ms); Spitzenruck der Kamera (Position) Breitbild 58,4 (Fahrt 2) nach 60,8 vor der Änderung, hochkant 84,3 (Fahrt 2) nach 88,5; die übrigen Fahrten vorher/nachher innerhalb ±1,2 % (Streuung des Echtzeitlaufs), der Höchstwert je Format ist niedriger. Einstieg per `#s=` ohne Konsolenfehler für shop, modernisierung, werdegang, arbeitsweise und gerwing, Breitbild und hochkant. Handy (Abschnitt 8, drei Läufe, Median): LCP 300 ms (vorher 300), erstes 3D-Bild 5965 ms (5976), alle Szenen gebaut 19,9 s (20,0), 54 Anfragen / 1970 KB (53 / 1969: `register.js` kam dazu).

**Probelauf (04.11.2026, nicht im Seitenstand):** Gerwing mit zwei Haltepunkten (`anfang` t 0 mit `E: { schiene: {} }`, `mitte` t 250 mit `rahmen`), Tron-Weg im Eingang der Insel (`start: "eingang"`), `erscheint` fehlt. Dateien: `tmp/kern/probe/` (git-ignoriert: `gerwing-rezept.mjs`, erzeugtes `gerwing-halt.js`, `probe.js` hängt Haltepunkte und Weg an die Szene und startet die Seite, `index.html`, `lauf.mjs`). Befund: Zeitleiste baut (`tl.halt`, Punkt ab Szenenanfang sichtbar, vom Fluss mit Abstand .015 übernommen); der Magnet greift beim Eintritt von vorn (nativ gescrollt), gibt hinter dem letzten Haltepunkt frei, greift beim Zurückscrollen von hinten wieder, gibt vor der Szene frei, Sprung auf den Szenenanfang landet am ersten Haltepunkt, Sprung hinter den letzten bleibt auf der Schiene; kein Kamerasprung (größter Schritt je Bild unter 0,8 Einheiten bei 60 Hz), keine Konsolenfehler, Breitbild und hochkant; Nachladen über `register.js` (`HALT_LADER`) ebenfalls getestet. Alle vier Werkzeuge liefen mit `SEITE_HTML` auf der Probeseite (`linie-pruefen.mjs gerwing`: ohne Befund).

**Grenzen und Offen:**

- Keine echte Szene umgebaut. Der Probelauf zeigt auch, dass die Stellung der Schiene als erster Haltepunkt nicht von selbst gut ist: `haltepunkte-pruefen.mjs` meldet für Gerwing den Punkt am ersten Haltepunkt in drei von fünf Fenstergrößen unten außerhalb des Bildes (Breitbild 1440 × 900, 1920 × 1080, 1366 × 768). Die Stellung des ersten Haltepunkts ist eine Entscheidung je Szene.
- Ein erster Haltepunkt mit `t` > 0 lässt `p` beim Eintritt auf diese Ruhe springen (der Punkt hüpft); darum `t: 0`.
- Hinter dem letzten Haltepunkt fährt die Schiene der Szene (`kamera/<szene>.js`, auf den neuen Weg des Punktes bezogen); die Zeitleiste hat nur einen künstlichen Textanker am letzten Haltepunkt (`ki` 1), `cfg.anchors` anderer `ki` fallen auf den Szenenanfang. Ob die Schiene nach dem letzten Haltepunkt gut aussieht, ist je Szene zu prüfen (Kamerakontakte ansehen).
- Messwerte für eine zweite Szene (Ruck, Bildzeiten) gibt es nur für den Probelauf (Gerwing, Breitbild: 60 fps, ein Bild von 33,4 ms, Ruck 20 bei einer Fahrt); sie sind kein Referenzwert.

## 5. Abnahme (Checkliste)

1. `linie-pruefen.mjs <szene>` und `… --n`: ohne Befund (Rückgabecode 0). Geprüft werden: Weg ohne Fehler, jedes Stück achsparallel oder genau ein Viertelkreis mit r ≥ R_MIN (Grenze 1e-3), keine Knicke (höchstens 3,5° zwischen zwei Abtaststücken), Abstand zu den Dreiecken der Bauteile mindestens .025 (Stecker und Bereiche ohne Linie ausgenommen), Höhe über flachen Flächen mindestens .025, Bastellinien, Querschnitt.
2. `haltepunkte-pruefen.mjs alle <szene>`: ohne Befund in allen fünf Fenstergrößen (dazu die Szenenlänge gegen den letzten Haltepunkt). Geprüft werden: Motiv im Bild mit Sicherheitsrand, Punkt im Bild (steckt er im Gerät: Zeiger bzw. Stecker im Bild), kleinste Schrift auf den Bildschirmen ≥ 15 px, Sehstrahlen gegen die Bauteile.
3. `bewegung-messen.mjs d` und `n` im echten Browser mit Grafikkarte: 60 fps in allen Fahrten, kein Bild über 33 ms (Eröffnung: kein Bild über 20 ms), Ruck je Fahrt vor und nach der Änderung vergleichbar (für „vorher“ einen früheren Stand mit `--root` ausliefern), Reaktion aufs Scrollen.
4. Kontaktbilder je Haltepunkt selbst ansehen (Breitbild und hochkant); Zahlen ersetzen das Bild nicht. Erzeugen mit `haltepunkte-film.mjs`.
5. Laden und Leistung (Abschnitt 8): Fingerabdruck byte-gleich zum Stand vor der Änderung, Ladekennzahlen Handy und Desktop nicht schlechter als die Referenz, Einstieg per `#s=<szene>` fehlerfrei.
6. Doku nachziehen: Rezept-Kommentar, `werkzeug/README.md`, `DREHBUCH.md` (Messwerte, Datum), diese Datei.

**Referenzwerte der Eröffnung** (`DREHBUCH.md`, 03. und 04.11.2026; Messung `bewegung-messen.mjs`, echter Browser mit Grafikkarte, 60 Hz):

| Messgröße | Breitbild | hochkant |
|---|---|---|
| Spitzenruck der Kamera (Position, größter Wert je Fahrt) vorher (alte Schiene) | 337 | 465 (Fahrt zum Schluss) |
| nach dem ersten Bau (03.11.) | 38 | 56 |
| nach dem Tempo-Nachtrag (04.11.) | 58 (Fahrt 2) | 84 (Fahrt 2) |
| Reaktion aufs Scrollen vorher / danach | 133–216 ms / 100–150 ms | dito (Angabe gilt für die Eröffnung insgesamt) |
| Bildrate / längstes Bild | 60 fps, kein Bild über 20 ms (vorher eines mit 33 ms hochkant) | 60 fps, kein Bild über 20 ms |
| Sichtbarkeit des Punktes Fahrt zum Rechner vorher / nachher | 28 % / 99 % | 37 % / 100 % |

Der Ruck wächst bei kürzerer Fahrtzeit mit der dritten Potenz (15 % kürzere Fahrt gibt rund 1,6-fachen Ruck); beim Anziehen des Tempos steigt er also, ohne dass die Fahrt schlechter wird (README, Haltepunkte). Fahrt 8 stieg 2,3- bis 2,9-fach, weil die Kamera dem Punkt jetzt folgt statt stillzustehen.

**Messwerte nach dem Wegfall von „bau“ (04.11.2026, echter Browser mit Grafikkarte, 60 Hz; vorher = Stand davor, `--root`):** Beide Formate 60 fps, kein Bild über 20 ms. Spitzenruck der Kamera (Position) für den Zug zum Tablett: Breitbild vorher Fahrt 2 (zum Bau) 58,5 und Fahrt 3 (zum Tablett) 31,6, nachher die eine Fahrt 18,6; hochkant 84,5 und 61,5, nachher 26,8. Übrige Fahrten Breitbild vorher/nachher: 27,9/28,0 (Fahrt 1), 18,6/18,6 (zum Monitor), 36,9/36,9 (zum Rechner), 21,0/20,8 (zum Ausgang); hochkant gleich innerhalb der Streuung. Punkt im Bild auf der Fahrt zum Tablett (Anteil der Bilder, Punkt innerhalb des Bildes, ohne Verdeckung gemessen, 30 Bilder je Sekunde): Breitbild 96 %, hochkant 92 % (frühere Fahrt zum Tablett: 96 % bzw. 96 %, mit Verdeckung gemessen, DREHBUCH); das Fehlende liegt hochkant am Ende der Fahrt, wo der Punkt links vom Tablett einläuft.

Bekannte Restschwäche: Die Fahrt zum Monitor zeigt den Punkt kaum (Breitbild 0 %, hochkant 19 % der Bilder im Bild und unverdeckt), weil die Kamera auf das Display zufährt und die Platte mit dem Punkt unter dem Bildrand liegt. Nicht angefasst, weil bessere Werte nur mit mehrfach höherem Ruck gingen (DREHBUCH, Nachtrag 04.11.2026). Ein harter Grenzwert für den Ruck ist im Bestand nicht festgelegt; maßgeblich ist der Vergleich mit den Werten der Eröffnung.

## 6. Bekannte Fallen aus dem Bau

Alle im Bestand belegt, Quelle in Klammern.

- **Punkt hinter Möbeln unsichtbar:** Weg Monitor zu Rechner hinten am Kabel, Punkt in 28 % der Bilder sichtbar. Lösung: Weg über Platte und rechtes Vorderbein (DREHBUCH, Nachtrag 04.11.2026).
- **Linie hinter dem Header-Logo:** Der Haltepunkt `rechner` (Breitbild) rahmte so nah, dass Tischplatte und Zierfigur hinter dem Logo oben links lagen. Rahmung weiter weg (Bildanteil .5 statt .7); gemessen Linie im Headerbereich 0 von 34 Bildern statt 33 von 33 (Commit 9b3f055, DREHBUCH).
- **Haarkante des Podests hochkant:** schnitt durch den Fuß von „Andersen“. Lösung: Haarkanten hochkant erst mit dem Aufbau, Stufen heller (DREHBUCH, „Erledigt aus dem letzten Lauf“; Befund davor im Abschnitt „Handy“).
- **Tischbein verdeckt die Linie:** Die Linie entsteht erst, wenn der Tisch steht, und läuft vorn am Bein hinauf (DREHBUCH, ebenda).
- **Marken des Punktes nach dem Abrunden falsch:** `dotStart.marks` zeigten nach `rundeEcken` auf falsche Punkte, der Punkt blieb an der Podestkante stehen. `rundeEcken` liefert jetzt die Zuordnung der Indizes (Commit 03ed598). Bei Tron-Wegen gibt es das Abrunden nicht; die Marken sind Bogenlängen des Weges.
- **Wartepunkt hochkant neben dem Tablett:** Rahmung und Wartepunkt für das Format `n` eigens stellen (Commit 264b64c).
- **HTML-Overlay am Haltepunkt weich wie eine Textur (04.11.2026, Erik, 27 Zoll):** Das HTML war sichtbar (display block, opacity 1, kein will-change), aber Chrome rastert eine 3D-transformierte Ebene in der Größe ihres Elements (600 px) und zieht sie über die Matrix auf rund 1500 px auf: verwaschen. Regel: Element in Bildschirmpixeln aufbauen (Breite W · KF, Inhalt per `scale(KF)`) und die Matrix nur verkleinern lassen; KF = Bildschirmbreite · Geräteverhältnis · 0,7 / W, mindestens 2, Element und Textur höchstens 4096 px (`bildschirm.js`). Nie ein kleines Element groß aufziehen, nie `will-change: transform` darauf. Prüfen: Kontaktbild bei 2560 × 1440 (dsf 1), Schrift muss so scharf sein wie Seitentext.
- **Haltepunkte übersprungen (04.11.2026, Erik):** Jeder Klick auf „Weiter“ schob das Ziel von `target` aus weiter, während die Fahrt noch lief, und ein kräftiger Radstoß oder Trackpad-Schwung lief über mehrere `ru` hinaus (`haltGoal` wählte daraus ein fernes Ziel); beides sprang über Halte, die man nicht sah. Lösung: ein Halt je Geste, Warteschlange von einem Schritt (Grundsatz 4). Wer eine neue Eingabeart baut, schickt sie durch `gestIn`, nicht direkt durch `pushInput`.
- **Ruckler 33 ms durch Texturupload:** siehe Grundsatz 10.
- **Weißstufen springen beim Überblenden:** HTML und Textur im Farbton angleichen (Grundsatz 8).
- **Ausgang zu früh oder zu spät:** t 617 hochkant außerhalb, t 700 Abschnitt zu lang; 640 gewählt (README).
- **Radius unter dem Mindestradius:** Ein Bogen mit r < `TRON.R_MIN` .045 gilt als Fehler (`linie-pruefen.mjs`, Prüfung „Form“).
- **Keine erfundenen Angaben in Mockups:** Alle Texte der Bildschirme stehen in `inhalt/eroeffnung.js` (der Kernsatz kommt aus `mockup.js`, `TEXTE.kern`); der Posteingang zeigt nur Absender („Agentur“, „Unternehmen“, „Team“), Betreff, Text und Antwort aus dieser Datei. Beim Bau hatte ein Helfer Uhrzeiten wie „08:12“ in die Nachrichtenliste gesetzt; sie wurden vor dem Commit entfernt, darum fehlen sie im Git-Bestand. Absender bleiben sachlich, ohne Firmennamen, Zahlen oder Zeiten.

## 7. Rechner schonen beim Prüfen

- Höchstens drei Headless-Browser gleichzeitig (Erik, 10.11.2026; vorher einer). `werkzeug/sperre.mjs` legt dazu je Platz eine Datei `tmp/browser.lock`, `.2`, `.3` an (`mitSperre`, Zahl über `BROWSER_PLAETZE`), für alle Worktrees dieselbe Datei im Hauptrepo; `oeffnen` in `seite-anbindung.mjs` holt die Sperre selbst, alle Prüfwerkzeuge laufen darüber. Mehrere Prüfungen nacheinander in ein Skript schreiben, nie parallel starten; zwei Helfer, die gleichzeitig prüfen, warten über die Sperre aufeinander.
- Die Werkzeuge begrenzen sich selbst auf 12 von 16 Kernen und niedrige Priorität (`seite-anbindung.mjs`, `schonen()`).
- Vorschau-Server nur für die Prüfung starten und danach beenden (die Werkzeuge öffnen und schließen ihren eigenen Server).
- Keine Pakete ins System-Python installieren; eigenes venv unter `tmp/<eigener-Unterordner>/`.
- Blender nur über `D:/Clautz/jan-erik-andersen.de/umgebung/blender/blender.cmd` (höchstens 75 % Auslastung; nie `blender.exe` direkt).
- Wegwerfdateien (Skripte, Screenshots, Logs) nur unter `tmp/<eigener-Unterordner>/` (git-ignoriert). Prüfausgaben unter `_pruefung/` sind Prüfmaterial und werden nicht committet.

## 8. Laden und Leistung: die Seite ist eine Website, kein Spiel

Erik, 03.11.2026: „wir reden hier immernoch über ne website, kein spiel. die muss alles erfüllen was eine gute website können muss.“ Daraus folgen für jede Szene dieselben Pflichten wie für die Eröffnung. Technik im Einzelnen: `werkzeug/README.md`, Abschnitt „Laden und Leistung“.

### Grundsätze

1. **Der Name ist das LCP-Element und kommt als HTML.** Das Startbild steht als HTML-Vorbild (Inline-Skript in `index.html`) sofort da; die 3D-Ansicht (`start.js`) wird erst nach dem ersten Bild geladen (`main.js`). Grund: Das Auswerten von three und Kern kostete vor dem ersten Bild 150 ms am Desktop und über 600 ms am Handy.
2. **Vorab nur, was das erste 3D-Bild braucht.** `modulepreload` nur für die Module der Eröffnung; alle anderen Szenen kommen per `import()` aus `folge.js` (`ladeSzene`), die nächsten zwei voraus. Eine neue Szene wird dort eingetragen, nie statisch importiert; ihre Haltepunkte kommen über `haltepunkte/register.js` (`HALT_LADER`) mit ihr (nur die Eröffnung ist fest eingebunden).
3. **Bauen in Schritten zwischen den Bildern.** Aufbau, Planung und Wegrechnung laufen als Generatoren in `bgRun` mit Zeitbudget; schwere Schritte (über 18 ms) nur, wenn die Seite 400 ms ruhig steht. Erreicht jemand eine noch nicht gebaute Szene, hält die Kamera an der Grenze (`pGrenze`) und es wird dringend gebaut. Wer ein Szenenmodul schreibt, hält einzelne Schritte klein: Ein Modul, das am Stück 26 ms rechnet, lässt sich vom Kern nicht teilen und wird am Handy zum Hänger.
4. **Texturen und Shader nicht in einer Fahrt.** Texturen der nächsten Szenen erst hochladen, wenn die Seite 1,5 s ruhig steht; Shader nach jedem Szenenbau mit `compileAsync` vorübersetzen. In der Eröffnung selbst wird nichts vorab hochgeladen (das gab dort Bilder von 50 bis 180 ms).
5. **Direkteinstieg funktioniert immer.** `#s=<szene>` lädt alle Module bis zu dieser Szene vor dem Start, `#p=` und eine gemerkte Scrollposition alle. Klicks auf Menüpunkte vor der Bereitschaft werden gemerkt und danach ausgeführt.
6. **Gebaute Dateien liegen im Repo, das Werkzeug dafür auch.** `vendor/three.min.js` (three plus Nachbearbeitung, tree-shaken, 624 KB statt 2,1 MB) entsteht aus `vendor/three-eintrag.js` mit esbuild; der Befehl steht im Kopf der Datei. Braucht eine Szene einen three-Namen, der dort fehlt, ist er zur Laufzeit `undefined`: in `three-eintrag.js` ergänzen und neu bauen. Schriften kürzt `werkzeug/schriften-bauen.py` auf die gebrauchten Zeichen; die N4-Schriften und Inter bleiben ungekürzt, weil gekürzte Fassungen Kamera und Weg um bis zu 0,03 Einheiten verschoben.
7. **Keine Optimierung ändert das Bild.** Prüfstein ist der Fingerabdruck (Kameraort und -ziel, Punktposition an 201 Stellen, Wege und Anker): vorher und nachher byte-gleich in Breitbild und hochkant.

### Vorgehen bei einer Leistungsänderung

1. Vorher messen, bevor etwas geändert wird, und den Stand als Schnappschuss sichern (`--root` auf eine Kopie), damit „vorher“ und „nachher“ unmittelbar nacheinander unter denselben Bedingungen laufen.
2. Messen mit Playwright, CDP und PerformanceObserver (Lighthouse war nicht freigegeben): Handy 390×844, Pixelratio 3, 4× CPU, 1,6 MBit/s, 150 ms RTT; Desktop 1440×900, 10 MBit/s, 40 ms RTT; je drei Läufe, Median. Gemessen werden FCP, LCP, CLS, erstes 3D-Bild, Speed Index, Gesamtblockzeit, längste Aufgabe, Eingabeverzögerung bei Klickproben, Bytes und Anfragen bis zum ersten Bild und gesamt, Zeit bis alle Szenen gebaut sind; dazu Hänger beim Erreichen einer Szene und beim Scrollen während des Hintergrundaufbaus.
3. Ändern, Fingerabdruck vergleichen, alle Prüfungen aus Abschnitt 5 laufen lassen, nachher messen.
4. Ehrlich benennen: Das sind Lab-Werte aus Emulation, keine Felddaten. Echte Geräte, Safari, Firefox und HTTP/2 sind damit nicht geprüft.

### Referenzwerte (03.11.2026, Lab, Median)

| Kennzahl | Desktop vorher | Desktop nachher | Handy vorher | Handy nachher |
|---|---|---|---|---|
| LCP (ms) | 100 | 96 | 328 | 300 |
| CLS | 0,0065 | 0,0026 | 0,0032 | 0,0032 |
| Erstes 3D-Bild (ms) | 2827 | 1461 | 15173 | 5931 |
| Gesamtblockzeit, erste 20 s (ms) | 4203 | 95 | 7660 | 2848 |
| Längste Aufgabe (ms) | 2173 | 105 | 6690 | 518 |
| Eingabeverzögerung max. (ms) | 2030 | 24 | 6510 | 163 |
| Bytes bis zum ersten Bild (KB) | 2325 | 802 | 2325 | 802 |
| Alle Szenen gebaut (s) | 8,1 | 8,9 | 33,9 | 19,9 |

Nach der Verallgemeinerung des Kerns (04.11.2026, Abschnitt 4.4), Handy nachher, drei Läufe, Median: LCP 300 ms, erstes 3D-Bild 5965 ms, alle Szenen gebaut 19,9 s, 54 Anfragen / 1970 KB; gegen den Stand davor unter denselben Bedingungen (300 ms, 5976 ms, 20,0 s, 53 Anfragen / 1969 KB) keine Verschlechterung.

Nach dem Parallelbau (10.11.2026, alle neun Szenen, Messskript `tmp/perf/messe.mjs`), drei Läufe, Median, gegen den Stand 2c4647a vom 04.11. in derselben Nacht unter denselben Bedingungen (in Klammern):

| Kennzahl | Desktop | Handy |
|---|---|---|
| LCP (ms) | 296 (140) | 388 (352) |
| Erstes 3D-Bild (ms) | 1581 (1548) | 6759 (6426) |
| Gesamtblockzeit, erste 20 s (ms) | 186 (224) | 2866 (3673) |
| Längste Aufgabe (ms) | 135 (122) | 521 (563) |
| Bytes bis zum ersten Bild (KB) | 774 (765) | 774 (765) |
| Anfragen / KB gesamt | 87 / 2220 (55 / 1932) | dito |
| Alle Szenen gebaut (s) | 9,0 (9,3) | 18,5 (22,1) |

Die LCP-Werte am Desktop streuen stark (Einzelläufe 492/296/124 gegen 436/140/128); der Unterschied ist Messrauschen. Am Handy kommt das erste 3D-Bild rund 0,3 s später (+5 %), bei 9 KB mehr vor dem ersten Bild; Blockzeit, längste Aufgabe und Aufbau aller Szenen sind besser. Eingabeverzögerung mit Klickproben nur nachher gemessen (Desktop 27 ms, Handy 286 ms; Referenz 03.11.: 24 und 163 ms), ein Vergleich in derselben Nacht steht aus.

### Offen

- **Hänger beim Nachbauen am Handy:** Beim Scrollen während des Hintergrundaufbaus bleiben auf dem emulierten Handy Bilder bis 167 ms (vorher 983 ms), am Desktop bis 117 ms (vorher 633 ms). Die Ursache sind Szenenmodule, die am Stück rechnen. Das wird beim Umbau jeder Szene mit erledigt (Grundsatz 3).
- **Erstes 3D-Bild am Handy rund 5,9 s:** Es hängt am Netz, rund 800 KB vor dem ersten Bild. Weiter ginge es nur, wenn Inter, JetBrains Mono und das Portrait erst danach kommen; dafür müssten die Bildschirmtexturen nachgezeichnet werden.
- **Direkteinstieg in alte Szenen:** Ohne gebaute Nachbarn sieht etwa Gerwing blass aus. Das war schon vor der Änderung so und verschwindet mit dem Umbau auf Haltepunkte.

## 9. Parallelbau: Dateiaufteilung je Szene

Stand 09.11.2026 (Phase 0). Der Umbau der Seite zum Bogen „Leben einer Website“ (`konzept/GESAMTDREHBUCH.md`, Abschnitt 3) läuft als neun parallele Szenenbauten, je in einem eigenen git worktree. Damit sich die Zweige beim Zusammenführen nicht überlappen, gehört jeder Szene ein fester Satz Dateien und, wo eine Datei mehrere Szenen trägt, ein eigener Block. **Wer eine Szene baut, ändert nur, was in seiner Zeile steht.** Alles andere (Kern, Eröffnung, Karte, Werkzeuge, Blöcke anderer Szenen) bleibt unberührt; braucht eine Szene dort etwas, wird es als Wunsch gemeldet, nicht selbst geändert.

### 9.1 Reihenfolge und Namen

Reihenfolge in `SEQ` (`folge.js`): `eroeffnung`, dann die neun Szenen. Die Karte am Monitor der Eröffnung (`inhalt/eroeffnung.js`, `KARTE.stationen`) führt dieselben neun Namen als Ziel, Nummern 1 bis 9 in dieser Reihenfolge.

| Nr. | Szene (Name) | Modul | Bestand, aus dem sie entsteht | Platzhalter heute | Alte Anker (Alias) |
|---|---|---|---|---|---|
| 1 | `neuewebsite` | `neuewebsite.js` (neu) | `platzhalter.js` (Funktion `ausserdem`) | dünne Hülle: `export { ausserdem as default } from "./platzhalter.js"` | `ausserdem` |
| 2 | `migration` | `migration.js` (neu) | `modernisierung.js` und die zweite Hälfte von `shop.js` | dünne Hülle um `modernisierung.js` (die zweite Hälfte von `shop.js` kommt beim Bau dazu) | `modernisierung`, `shop` |
| 3 | `shops` | `gerwing.js` | `gerwing.js` bleibt die Datei der Szene | kein Platzhalter nötig: der Bestand läuft unter dem neuen Namen (Loader in `folge.js` mit den Bildern aus `bilder/bilder.js`) | `gerwing` |
| 4 | `schnittstellen` | `schnittstellen.js` | wie bisher | unverändert (der Bestand ist die Szene) | `wbg` (Lesestelle, bleibt als `anchors`) |
| 5 | `gestaltung` | `staffelei.js` | wie bisher | unverändert | – |
| 6 | `betreuung` | `betreuung.js` | wie bisher | unverändert | – |
| 7 | `werdegang` | `werdegang.js` | wie bisher | unverändert | – |
| 8 | `zusammenarbeit` | `zusammenarbeit.js` (neu) | `abschluss.js`: Arbeitsweise und Agenturen | dünne Hülle: `export { default } from "./abschluss.js"`; der Eintrag in `folge.js` wählt den ersten Teil (`keys`, `bMax`, `clip`: früher „Wie ich arbeite“) | `arbeitsweise`, `agenturen` |
| 9 | `kontakt` | `kontakt.js` (neu) | `abschluss.js`: Kontaktkarte, Ende der Seite | dünne Hülle um `abschluss.js`; der Eintrag in `folge.js` wählt den zweiten Teil (`keys`, `clip`, `ende: true`: früher „Zusammenarbeit“ mit der Kontaktkarte) | – (`#s=kontakt` springt jetzt an den Anfang der Szene, früher ans Ende der Seite) |

Die alten Dateien `shop.js`, `modernisierung.js`, `platzhalter.js`, `abschluss.js` bleiben unverändert als Bestand liegen (nichts gelöscht, nichts umbenannt). Szene 8 und 9 übernehmen ihre Teile von `abschluss.js` durch Kopieren in die eigenen Dateien; `abschluss.js` selbst wird nicht angefasst (sonst überlappen sich die Zweige von 8 und 9). Ebenso Szene 2 mit `shop.js` und Szene 1 mit `platzhalter.js`. Die Szene `shop` des alten Aufbaus (Kamera `kamera/shop.js`, Beats) ist nicht mehr in `SEQ`; ihr Alias führt zur Migration.

Alte Anker: `cfg.alias` (in `folge.js`, `RAW`) macht aus einem alten Namen einen Anker auf den Szenenanfang (`kern.js`, `anchorsOf`); `#s=<alias>` wirkt auch beim Einstieg (`start.js`, `einstiegBis`). `#s=uebersicht` und `#s=karte` führen an den Halt „karte“ der Eröffnung. Eine Szene, die ihren Alias nicht mehr braucht, lässt ihn trotzdem stehen.

### 9.2 Eigene Dateien je Szene (gehören nur dieser Szene)

Für `<szene>` jeweils der Name aus der Tabelle (bei Szene 3 ist das Modul `gerwing.js`, bei 5 `staffelei.js`, sonst `<szene>.js`):

| Datei | Zweck | Stand heute |
|---|---|---|
| Szenenmodul (Spalte „Modul“) | Objekte, Weg, Ereignisse der Szene | Platzhalter bzw. Bestand (Tabelle oben) |
| `inhalt/<szene>.js` | alle sichtbaren Texte der Bildschirme und Geräte als einfache Daten; optional `pruefen(ctx)` und `ELEMENTLISTEN` für `werkzeug/inhalt-pruefen.mjs <szene>` | Platzhalter mit Kopfkommentar (exportiert `TEXTE = {}`) |
| `kamera/<szene>.js` | Kamera-Stützstellen, bei Szenen mit Haltepunkten die Schiene hinter dem letzten Haltepunkt | `neuewebsite`, `migration`, `shops`, `zusammenarbeit`, `kontakt`: dünne Hüllen (`export { default } from "./<alte Szene>.js"`); `schnittstellen`, `gestaltung`, `betreuung`, `werdegang`: Bestand unverändert |
| `werkzeug/haltepunkte/<szene>.mjs` | Rezept der Haltepunkte (Abschnitt 4.1) | noch nicht vorhanden (wird beim Bau angelegt) |
| `haltepunkte/<szene>.js` | ERZEUGT von `node werkzeug/haltepunkte-bauen.mjs <szene>`, nicht von Hand | noch nicht vorhanden |
| weitere Dateien der Szene (Bilder, Hilfsmodule) | nur mit dem Namen der Szene im Dateinamen, damit nichts kollidiert (z. B. `bilder/neuewebsite-*.jpg`, `neuewebsite-geraete.js`) | – |

`werkzeug/beats/<alt>.mjs` und `kamera/routen.js` (ERZEUGT von `kamera-bauen.mjs`) bleiben Bestand der alten Szenen: nicht neu erzeugen, nicht ändern. Szenen mit Haltepunkten und Tron-Weg brauchen weder Beats noch Lesestellen (Abschnitt 4.4).

### 9.3 Blöcke in gemeinsamen Dateien

In jeder gemeinsamen Datei hat jede Szene einen abgegrenzten Block mit Markierungskommentar, Leerzeile zwischen den Blöcken und Komma am Ende jedes Eintrags. Jeder Zweig ändert nur seine Blöcke; die Blöcke der anderen Szenen bleiben Zeichen für Zeichen stehen (auch kein Umformatieren).

| Datei | Block je Szene (Markierung `// szene:<name> Anfang` … `// szene:<name> Ende`) |
|---|---|
| `folge.js`, Import (nur `neuewebsite`) | Import der Kamera, die sofort da sein muss (`KAM_NEUEWEBSITE`: die erste Szene nach der Eröffnung; der Aufbau der Eröffnung liest die Kamera der Nachbarszene) |
| `folge.js`, `RAW` | Eintrag der Szene: `name`, `label`, `short`, `lade`, `alias`, `anchors`, `keys`, `clip`, `ende` usw. |
| `folge.js`, `KAM` | Kamera, die sofort da sein muss (nur `neuewebsite`) |
| `folge.js`, `LADER` | Funktion, die das Szenenmodul lädt (Schlüssel = `lade` aus `RAW`) |
| `folge.js`, `KAMLADER` | Funktion, die `kamera/<szene>.js` lädt |
| `folge.js`, Hilfsfunktionen | nur `shops`: `bilderGerwing` (zweiter Block „szene:shops“) |
| `stationen.js`, `SZENEN` | Zahlen der Szene (`len`, `R`, `door`, `view`, `faden`, `stops`); heute `alt("<alter Name>")` (Werte des Bestands), der Szenenbauer ersetzt sie durch eigene. `len` bleibt die einzige Quelle der Szenenlänge |
| `index.html`, Text für Screenreader und Fallback ohne 3D | `<!-- szene:<name> -->` … `<!-- /szene:<name> -->` um den `<section id="<name>">` der Szene (Text wörtlich aus dem Bestand; der Szenenbauer bringt ihn auf den Stand des Drehbuchs, inklusive Fallback-Links wie `#kontakt`) |
| `index.html`, `<head>` | `<!-- szene:neuewebsite -->` um die `modulepreload`-Zeilen der sofort geladenen Kamera (nur `neuewebsite`) |
| `haltepunkte/register.js` | ERZEUGT; je Szene ein Block, auch ohne Rezept (dann steht dort ein Kommentar „noch kein Rezept“). `haltepunkte-bauen.mjs <szene>` ändert nur den Block der gebauten Szene |

Neue Szenen (über die neun hinaus) trägt der Hauptlauf in `SZENEN` in `werkzeug/haltepunkte-bauen.mjs`, in `folge.js`, `stationen.js` und `index.html` ein; das ist nicht Sache der Szenenbauer.

### 9.4 Was keiner Szene gehört (nicht ändern)

`kern.js`, `main.js`, `start.js`, `falt.js`, `tron.js`, `bildschirm.js`, `raumtext.js`, `fortschritt.js`, `schirme.js`, `karte.js`, `posteingang.js`, `eroeffnung.js`, `haltepunkte/eroeffnung.js`, `werkzeug/haltepunkte/eroeffnung.mjs`, `inhalt/eroeffnung.js`, `inhalt/befund.js`, alle Werkzeuge außer dem eigenen Rezept, `vendor/`, `fonts/`, `SZENENBAU.md`, `werkzeug/README.md`. Auch die Stationsnamen der Karte (`KARTE.stationen`) und die CSS der Seite (`index.html`, `<style>`) bleiben. Fehlt in `vendor/three.min.js` ein Name, den die Szene braucht, ist das ein Wunsch an den Hauptlauf (Abschnitt 8, Grundsatz 6).

### 9.5 Rückweg, Karte, Handy: schon erledigt (nicht in den Szenen nachbauen)

- **Rückweg:** Wortmarke und „Übersicht“ in der Kopfzeile (`index.html`, `data-scene="karte"`) führen aus jeder Szene an den Halt „karte“ der Eröffnung (`kern.js`, Anker `karte`, Alias `uebersicht`; Sprung mit kurzer Abblende, `blendSprung`). Die Stationen der Karte springen mit `data-scene="<szene>"` an den Szenenanfang (bei Szenen mit Haltepunkten: erster Haltepunkt). Dafür muss jede Szene unter ihrem Namen als Anker existieren (`RAW`-Eintrag).
- **Karte am Monitor:** neun Stationen in der Reihenfolge des Bogens; „Übersicht“ und „Kontakt“ in der Kopfzeile des Monitors sind echte Links (`a href`, Tastatur und Klick; Tabulatorfolge: Übersicht, Kontakt, dann Station 1 bis 9). Texte in `inhalt/eroeffnung.js` (`KARTE`).
- **Handy (hochkant):** Pfeile und Halteleiste stehen rechts unten (`index.html`, `@media (max-aspect-ratio: 1/1)`), nicht mittig, weil die rote Linie dort bei Kamera hinter dem Punkt (z. B. `ausgang`, jede Fahrt) durch die Bildmitte nach unten läuft. **Pflicht für jeden Haltepunkt hochkant (390 × 844):** Die rote Linie darf nicht in den Streifen rechts unten laufen (Halteleiste bei etwa y 752 bis 758 px, Pfeile ab y 766 px) und nicht über die ganze Breite knapp darüber (Sicherheitsrand unten für Punkt und Linie: Abstand mindestens rund 20 px zu y 752). Bei Bedarf die Rahmung des Haltepunkts verschieben (`versatz` im Rezept; Beispiel: die Tablett-Halte der Eröffnung hochkant, `versatz [0, .22]` statt `.16`). Messung: Screenshot ohne Oberfläche (Kopfzeile, Pfeile, Halteleiste ausgeblendet), rote Pixel in den Rechtecken von `#halte`, `#prev`, `#next` zählen (Beispiel `tmp/phase0/halte-mess.mjs`, nicht im Repo).

### 9.6 Prüfen je Szene (Schnellprüfung an den eigenen Halten)

Alle Befehle im Seitenordner, mit dem Szenennamen. Browser immer unter der gemeinsamen Sperre (`werkzeug/sperre.mjs`; die Werkzeuge nehmen sie selbst, eigene Playwright-Skripte unter `tmp/<eigener-Ordner>/` mit `mitSperre()`).

| Zweck | Befehl |
|---|---|
| Stellungen rechnen | `node werkzeug/haltepunkte-bauen.mjs <szene>` (schreibt `haltepunkte/<szene>.js` und den eigenen Block in `haltepunkte/register.js`) |
| Linie | `node werkzeug/linie-pruefen.mjs <szene>` und `… --n` |
| Haltepunkte | `node werkzeug/haltepunkte-pruefen.mjs alle <szene>` |
| Texte der Bildschirme | `node werkzeug/inhalt-pruefen.mjs <szene>` (lädt `inhalt/<szene>.js`; ohne Angabe die Eröffnung) |
| Laden | `#s=<szene>` ohne Konsolenfehler, Breitbild und hochkant (Beispiel `tmp/phase0/laden.mjs`) |

### 9.7 Kernbedarf der Szenen, erledigt (09.11.2026, Zweig kern-technik)

- `bildschirm.js`: Links (Typ `a`) haben `target` und `rel` (bei `_blank` ohne `rel` gilt `noopener`); Schrift `ff: "grotesk"` (Schibsted Grotesk). Nach dem Laden eines Bildes werden nur die Bildschirme nachgezeichnet, deren Layout es enthält, und zwar in der Ruhe (`K.ruhe()`, Kamera steht) samt Hochladen (Grundsatz 10).
- `kern.js` `haltTimeline`: `fahrten[j].aufbau = [x0, x1, bZiel]` baut in der Fahrt nur bis `bZiel`, das Ereignis von `bZiel` bis `b` des Halts. Erster Halt mit Ereignis: `stops[0].ereignis > 0` (Uhr beginnt im Ereignis), im Rezept `anT` (Szenenweg, an dem es beginnt, vor `t`) und optional `bVor` (Bauzustand zu Beginn). Ohne diese Angaben bleibt alles wie bisher.
- `kern.js` `buildG`: Ein Szenenmodul darf ein Generator sein (`export default function* (K)`); `yield` gibt den Aufbau ab. `I.modMs` und `I.modMax` messen Gesamtzeit und längsten Schritt (Beispiel `schnittstellen.js`: 24 auf 11 ms).
- `kern.js` `lodStep`: Texturstufen anderer Szenen wechseln nur in der Ruhe (`MAG.moving` falsch), nie mitten in einer Fahrt.
- `kern.js` `magnetCamera`: In späteren Szenen gilt die Federkamera als ruhig, wenn der Rest unter einem halben Bildpunkt liegt (vorher hielt das Nachschwingen am Ausgang die Schleife rund 0,75 s länger wach).
- `werkzeug/kamera-bauen.mjs` lässt von Hand gepflegte Szenen aus (Liste `VON_HAND`).

### 9.8 Parallelbau zusammengeführt (09./10.11.2026): Ablauf, Abnahme, Lehren

**Ablauf.** Phase 0 (Kern, Karte nach dem Bogen, Szenenliste mit Blöcken je Szene, Commit 594202c) vor allen Szenen; die gemeinsame Browsersperre liegt für alle Worktrees im Hauptrepo (`tmp/browser.lock`, Commit 424e01d). Danach je Szene ein Agent in einem eigenen Worktree `.claude/worktrees/szene-<name>` auf dem Zweig `szene-<name>`, alle vom Commit nach Phase 0. Kernbedarf der Szenen gesammelt und auf zwei eigenen Zweigen gebaut (`kern-technik`, Abschnitt 9.7; `kern-kreis`: Rückfahrt zum Namen, Anker auf Halte, Stationen auf den ersten Halt mit Inhalt). Zusammengeführt nacheinander in `haltepunkte-eroeffnung`, je Zweig ein Merge ohne Vorspulen; `haltepunkte/register.js` entsteht dabei aus den Blöcken je Szene ohne Konflikt. Einziger Konflikt: `werkzeug/haltepunkte-pruefen.mjs` (Druckschrift aus `kern-technik` und Sehstrahlen gegen eine fremde Szene aus `kern-kreis`), von Hand vereinigt.

**Abnahme des zusammengeführten Stands (10.11.2026, Lab, echter Browser mit Grafikkarte):**
- `haltepunkte-pruefen.mjs alle --alle-szenen`: zehn Szenen in 1440 × 900, 1280 × 900, 1920 × 1080, 1366 × 768 und 390 × 844, ohne Befund (Rückgabecode 0).
- `linie-pruefen.mjs <szene>` und `… --n` für alle zehn Szenen, `inhalt-pruefen.mjs <szene>` für alle zehn: ohne Befund.
- Einstieg per `#s=<szene>` in Breitbild und hochkant: keine Konsolenfehler, Seitenfehler oder fehlgeschlagenen Anfragen; die Szene steht am ersten Halt.
- Stationen der Karte (Mausklick auf die Trefferfläche am Monitor) springen in ihre Szene auf den ersten Halt mit Inhalt; Wortmarke und „Übersicht“ führen aus Szenen zurück zur Karte.
- `bewegung-messen.mjs d|n <szene>` für alle zehn Szenen: überall 60 fps, größtes Bild 16,8 ms, kein Bild über 20 ms. Ruhe (2 s ohne Eingabe): in Ruhe gezeichnet wird nur an Ausgängen und Halten mit laufender Ankunft (z. B. kontakt „kreis“ 121 Rückrufe / 26 Bilder, Eröffnung „rechner“ 121 / 24 wie vor dem Parallelbau).
- Kontaktbilder je Halt beider Formate (`_pruefung/kontakt/`, Bögen unter `_pruefung/kontakt/bogen/`) selbst angesehen.

**Lehren aus dem Parallelbau.**
- **Worktrees vom richtigen Stand anlegen.** Der Agent-Schalter `isolation: worktree` legte die Worktrees von `main` an statt vom Commit nach Phase 0; der erste Start lief deshalb auf altem Stand. Die Worktrees werden vorher selbst angelegt (`git worktree add .claude/worktrees/szene-<name> -b szene-<name> <commit>`), die Agenten arbeiten darin.
- **Lange Agenten nicht über Wecker begleiten.** Jeder Wecker (Rückfall-Erinnerung) startete eine neue Sitzung und beendete die laufenden Helfer; ihr Stand blieb nur erhalten, weil sie zwischendurch committeten. Regel: Helfer sichern jeden geprüften Zwischenstand per Commit in ihrem Zweig; während Helfer laufen, kein Wecker. Wer nach dem Abbruch weitermacht, liest zuerst `git log` des Zweigs.
- **Blöcke je Szene tragen.** Gemeinsame Dateien mit einem Block je Szene (`// szene:<name> Anfang … Ende` in `folge.js`, `stationen.js`, `index.html`, `haltepunkte/register.js`) ließen neun Zweige ohne Konflikt zusammenlaufen. Konflikte gab es nur in Dateien, die zwei Kernzweige zugleich änderten.
- **Prüfwerkzeug am Bauzustand messen.** `haltepunkte-pruefen.mjs` rechnete Sehstrahlen gegen die Bauteilboxen aus `b0`/`bMax` und meldete am Halt „alt“ der Migration hochkant einen Flachbildschirm als Verdeckung, der dort noch nicht steht. Jetzt gelten die Boxen des Bauzustands am Halt (`M.dbg`); Teile ohne Ausdehnung in einer Achse (nicht aufgebaut oder eingeklappt) zählen nicht (Commit b2df752).
- **Druckschrift im Raum wird gemessen, aber nicht gesperrt.** Die Bildunterschriften im Raum liegen hochkant in mehreren Szenen bei 10 bis 13,7 px (Bericht je Halt in `geometrie.txt`, Befund nur mit `--druck-min`). Die 15-px-Regel gilt bisher für Text auf Bildschirmen; ob sie auch für die Drucke im Raum gilt, entscheidet Erik.
- **Schlussbild braucht den Bauzustand der Zielszene.** Ein Halt mit `E: { szene, halt }` übernimmt nur die Kamera der anderen Szene. Die Eröffnung war dann voll aufgebaut, hinter dem Namen standen Tisch, Monitor, Unterzeile und Kernsatz; das war nicht das Startbild aus dem Drehbuch (9.3). Gelöst im Kern: Ein Halt mit `E.szene` baut die Zielszene auf der Fahrt (ab 60 %) und im Ereignis auf den Bauzustand des Zielhalts zurück, zurückscrollen baut sie wieder auf (`bRueck`, `BZ_VOR`). Das Feld könnte später ins Rezept wandern (`E.bVor`, `haltepunkte-bauen.mjs` reicht bisher nur `szene` und `halt` durch).
- **Erst ansehen, dann melden.** Alle Prüfwerkzeuge waren grün, trotzdem zeigten die Kontaktbilder drei Arten Fehler, die kein Werkzeug misst: falsches Schlussbild, unlesbar kleine Tafeltexte aus großer Entfernung, halb abgeschnittene Texte von Nachbarhalten am Bildrand. Kontaktbögen je Szene (alle Halte eines Formats auf einem Bild) machen die Sichtprüfung von rund 120 Bildern in 20 Blicken möglich.

## 10. Fundament (10.11.2026, Zweig fundament-2026-11)

Acht Bausteine im Kern, damit die Szenen danach parallel umgebaut werden können. Belege (Bildfolgen, Vorher/Nachher, Messwerte) und die Skripte dazu liegen unter `_pruefung/fundament-2026-11/` (nicht im Repo).

### 10.1 Was Szenenbauer über Halte wissen müssen

- **Inhaltshalte und Durchflug-Halte.** Ein Halt mit `durch: true` in `haltepunkte/<szene>.js` ist kein Halt mehr: die Uhr fliegt durch. `haltepunkte-bauen.mjs` setzt `durch` von selbst für den ersten und den letzten Halt einer Szene, wenn er `E: { schiene: {} }` hat (also `eingang` und `ausgang`; bei der Eröffnung nur `ausgang`, bei kontakt nur `eingang`). Im Rezept überschreibt `durch: false` das (der Rand-Halt bleibt ein Halt), `durch: true` macht jeden anderen Halt zum Durchflug. Die Rand-Halte bleiben im Rezept stehen: ihre Stellung (Schiene) und ihre Fahrten tragen weiter den Flug zwischen den Szenen. Sprungziel einer Szene (Karte, Menü, Fortschrittsbalken, `#s=<szene>`) ist ihr erster Inhaltshalt.
- **Ein Schritt ist ein Halt.** Jede Geste (Mausrad, Trackpad-Wisch samt Nachlauf, Touch-Wisch, Pfeil- und Leertaste, Bild auf/ab, Knöpfe) führt genau einen Inhaltshalt weiter oder zurück, auch über die Szenengrenze (`haltStep`, `naechsterHalt` in `kern.js`). Während einer Fahrt wird weitere Eingabe in Fahrtrichtung verworfen; höchstens ein Schritt wird vorgemerkt, und nur im letzten Drittel der Fahrt (`VORMERKEN_AB` 2/3; im Ereignis nach der Ankunft gilt die Fahrt als fertig). Die Gegenrichtung kehrt eine Fahrt innerhalb der Szene um wie bisher. Trackpad-Nachlauf: Ein Ereignis nach einer Lücke bis `GST_NACH` 700 ms, das kleiner ist als das letzte der Geste, gehört noch zur alten Geste und löst keinen zweiten Schritt aus. Prüfung: `_pruefung/fundament-2026-11/a-scroll.mjs`.
- **Überflug zwischen den Szenen** (`ueberflug("fahrt", …)`): vom letzten Inhaltshalt einer Szene in einem Zug zum ersten Inhaltshalt der nächsten (rückwärts umgekehrt), ohne Ruhelage an `ausgang`, am Kreisrand oder an `eingang`. Die Kamera nimmt dabei die Stellungen, die sie unterwegs ohnehin hat (Fahrten der Haltepunkte in den Szenen, Schiene dazwischen, `kameraBei`). Der Punkt läuft mit dem natürlichen Tempo der Abschnitte (Fahrtsekunden der Haltepunkte, auf der Schiene `TR_SCHIENE` 90 vh/s), zusammen auf `TR_K` .62 gestaucht und auf 2,4 bis 4,2 s begrenzt, weich an- und abgebremst. Der Überflug endet an der Ankunft (`an`) des Ziel-Halts; dort läuft die Uhr der Szene weiter, und das Ereignis spielt wie bei normaler Ankunft. Folge für das Rezept: Die Fahrten zum `ausgang` (Vorgänger) und von `eingang` zum ersten Halt (eigene Szene) sind jetzt Teil des Szenenwechsels; was dort passiert, sieht man im Vorbeifahren, nie im Stand. Steht der erste Inhaltshalt nach der Ankunft vor einer leeren, weißen Fläche, weil die Szene sich erst im Ereignis aufbaut (Beispiel neuewebsite: die Wand baut sich in den 2,4 s nach der Ankunft auf), liegt das an der Szene, nicht am Flug: den Aufbau dann in die Fahrt legen (`aufbau` im Rezept, Abschnitt 2).
- **Menüsprung** (`ueberflug("sprung", …)`, `flugSprung`): Ein Klick auf `[data-scene]` (Karte am Monitor, Wortmarke, „Übersicht“, Abschnitte des Fortschrittsbalkens) fliegt in `TR_SPRUNG` 2,1 s weich an- und abgebremst zum Ziel-Halt. Der Ort folgt einer Bézierkurve über einen Stützpunkt hinter und über der Zielstellung (am Ende fährt die Kamera entlang ihrer Blickachse ein), der Blick schwenkt früher aufs Ziel, der Punkt läuft gleichmäßig über den Weg, alle Szenen zwischen Start und Ziel bleiben sichtbar, und der Dunst ist während des Flugs weiter gestellt (kein weißes Zwischenbild). Danach Ankunft wie oben. Der Einstieg per Hash beim Laden (`#s=`, `#p=`) bleibt ein harter Sprung (`jumpTo`). Sind noch nicht alle Szenen gebaut (erste Sekunden nach dem Laden), gilt der alte Weg mit kurzer Abblende (`blendSprung`).
- **Schluss und Schleife.** Am letzten Halt der Seite (`cfg.ende`, kontakt „kreis“ mit `E: { szene: "eroeffnung", halt: "start" }`) läuft im Ereignis die ganze Linie in den Punkt zurück (`ausklang`, in `updateThread`), der Dunst wird weiß und die Kopfzeile wie im Startbild. Ist das Ereignis zu Ende, springt die Seite unsichtbar auf den Halt „start“ der Eröffnung (`schleife`: gleiche Stellung, Scrollposition 0); ein weiterer Schritt beginnt die Seite von vorn. Wer die letzte Szene umbaut, behält `cfg.ende` und den Schlusshalt mit `E.szene`; das Ereignis braucht mindestens rund 1 s, damit der Ausklang zu sehen ist.
- **Fortschrittsbalken** (`fortschritt.js`, `#fortschritt` in `index.html`, `fortschrittStep` im Kern) ersetzt Halteleiste und Seitenlinie: je Szene ein Abschnitt, gefüllt bis zum Halt, zu dem die Uhr unterwegs ist (vorwärts mit dem Anteil der Fahrt), rechts darüber klein der Name der Szene (`cfg.short`) und „k / n“ (n = Zahl der Inhaltshalte). Die Abschnitte sind Knöpfe mit `data-scene` (Tab, Enter: Sprungflug), `aria-current="step"` am aktuellen, dazu ein `role="progressbar"` mit `aria-valuetext`. Unten hat sich dafür die Lage geändert: Knöpfe `bottom` 46 px (hochkant 50 px, Szenenkopf links `bottom` 46 px über der Fußzeile), Fußzeile `.rechtlich` 14 px, Entwurfsleiste 30 px (nur das Schild „ENTWURF SEITE“, der lose Szenenname `#szene` ist entfallen; der Name steht nur im Szenenkopf des Balkens). **Ruhiger Rand:** `#rand` (`.rand` in `index.html`, z-index 1 über dem Canvas, unter allem anderen, ohne Mausereignisse) ist ein weicher Verlauf unten, `clamp(150px, 22vh, 200px)` hoch (hochkant `clamp(170px, 24vh, 210px)`), untere 56 % deckend; die rote Linie läuft darunter weg, statt durch Knöpfe, Balken und Fußzeile. Die Farbe (`--rand`) misst `randMessen()` in `kern.js` alle 250 ms am fertigen Bild (fünf Pixel, Median, 56 px über dem Rand), sie folgt also jeder Szene und Dunstfarbe. Die Linie hinter dem Rand ist kein Fehler; sichtbar bleibt sie bis etwa 200 px über der Unterkante. **Für die Pflicht hochkant (Abschnitt 9.5) heißt das:** Pfeile ab y 742 px (390 × 844), die Halteleiste entfällt; die rote Linie darf den Streifen rechts unten berühren, der ruhige Rand blendet sie dort aus.

### 10.2 Text im Raum am Halt: Overlay und Typosystem (`raumtext.js`)

Text im Raum ist eine Canvas-Textur (`K.print`). Steht die Kamera am Halt, legt `raumtext` echtes HTML deckungsgleich darüber (CSS-3D-Transform aus Kamera- und Objektmatrix wie `bildschirm.js`), blendet es in 0,4 s ein und blendet die Textur aus, sobald das HTML ganz deckt; beim Losfahren steht die Textur sofort wieder da, und das HTML ist fort. Zeilen, Schrift, Größe, Laufweite, Zeilenabstand und Ausrichtung kommen aus dem Druck selbst (gleiche Rechnung wie `printTex`), die Farben aus derselben Kette wie die Nachbearbeitung des 3D-Bildes (`nachbearbeitet`: Abstimmung, Überstrahlung, Neutral-Tonemapping; #303033 kommt als (16, 17, 25) an). Gemessen am Halt „kern“ (1440 × 900): Lage deckungsgleich, dunkelster Ton von Textur und HTML gleich, das HTML nur schärfer.

```js
import { raumtext, typo, typoZeilen } from "./raumtext.js";
// bestehender Druck: HTML am Halt „kern“
raumtext(K, kernsatz, { halte: ["kern"] });
// neuer Druck im Typosystem (Textur und HTML aus denselben Werten)
const kopf = K.print(typoZeilen("eyebrow", ["Leistung"]), .09, -1, typo("eyebrow"));
const titel = K.print(["Neue Website"], .28, -1, typo("titel", { align: "center" }));
for (const pr of [kopf, titel]) raumtext(K, pr, { halte: ["wand"] });
```

- `raumtext(K, pr, cfg)` liefert `{ el, deckkraft, px }`. `cfg.halte`: Namen der Halte der eigenen Szene, an denen das HTML gilt (ohne Angabe: an jedem Halt); `cfg.sicht()`: zusätzliche Bedingung. Das HTML liegt in `#raumtext` (aria-hidden, keine Mausereignisse); der Text gehört wie bisher zusätzlich in den Screenreader-Text der Szene in `index.html`.
- `typo(art, o)`: Druckoptionen einer Art; dieselben Werte stehen als CSS-Klassen `.rt-<art>` im Dokument (aus derselben Tabelle erzeugt). Arten: `titel` (Georgia, #1A1A18), `text` (Inter, #4A4A46), `eyebrow` (JetBrains Mono, Versalien über `typoZeilen`, Laufweite .06 em, #86857D, roter Punkt #A83A3A davor), `link` (Inter 500 in #A83A3A mit feiner Unterstreichung .06 em, Abstand .15 em). `AKZENT` ist #A83A3A. Neu in `printTex` dafür: `o.fam`, `o.wt`, `o.punkt`, `o.unter`.
- **Mindestschrift 15 px am Bildschirm:** `raumtext` misst die Größe von 1 em am Bildschirm (`px`) und meldet einen Druck darunter einmal per `console.warn`. Die Größe legt die Szene über `e` in `K.print` und die Rahmung fest.
- Grenzen: Gilt für Drucke aus `K.print` (auch `K.word`), nicht für Decals (`K.decal`) und Bildschirme (dafür gibt es `bildschirm.js`). Eine Ebene, die sich am Halt noch bewegt, bekommt das HTML erst, wenn die Uhr steht. Nachgewiesen an der Eröffnung, Halt „kern“ (Name, Unterzeile, Kernsatz); keine andere Szene ist umgestellt. Abschalten zum Vergleichen: `#raumtext=aus`.
- Die Seite selbst setzt bisher Newsreader und Schibsted Grotesk mit Rot #d40235 (`index.html`, `:root`). Das Typosystem folgt der bisherigen jan-erik-andersen.de (Georgia, Inter, #A83A3A). Welche Linie die Szenen nehmen, ist eine Gestaltungsentscheidung; bestehende Drucke behalten ihre Schrift, das Overlay übernimmt sie.

- **Zeilen klappen auf (12.11.2026):** Jeder Text aus `K.print` erscheint am Halt nicht mehr durch Einblenden, sondern zeilenweise: jede Zeile richtet sich an ihrer Grundlinie aus der Fläche auf (liegend nach hinten, Anschlag mit kurzem Rückprall, Zeilen 75 ms versetzt, zugleich auslösende Drucke einer Szene nacheinander). Nur Verschiebung im Vertexshader, keine Neuzeichnung; das HTML (`raumtext`) übernimmt erst, wenn alle Zeilen stehen. Auslöser ist der Zeitplan des Drucks (`on`/`fade`, `sched`): steigt seine Deckkraft über .02, klappt er auf, fällt sie unter .005, klappt er zurück. Je Druck umstellbar: `K.klappen(pr, { an: (b, tl) => wahr/falsch oder 0…1, verzug: s, zeile: s, dauer: s })` (eigener Auslöser, z. B. Häkchen gesetzt), `K.klappen(pr, false)` oder `o.klappen: false` in `K.print` (Druck blendet wie früher ein). Nicht betroffen: Lettern (`K.word`, eigenes Scharnier), Wortmarke (`font: "marke"`), Scheibe und Kontur. `#klappen=aus` in der Adresse schaltet alles ab (Vorher-Bild). Zustand: `pr.klapp.up`, `pr.klapp.fertig`.

### 10.3 Bild

- **Kantenglättung:** Das Renderziel der Nachbearbeitung hat MSAA (`makePost`, `samples`): Desktop 4, hochkant/Handy 2, schwache Grafik 0; Hash `msaa=0|2|4` zum Vergleichen. SMAA bleibt, die Tiefentextur für die AO wird aus dem Mehrfachpuffer aufgelöst.
- **Punkt:** Der Kopf der Linie bleibt in jeder Lage eine runde Scheibe zur Kamera; die Streckung zum „Datenimpuls“ (`tl.puls`) beim Austritt aus dem Rechner ist entfallen.

### 10.4 Offen

- Schluss: Die Entwurfsleiste unten links zeigt nur noch das Schild (der Szenenname ist entfallen, 10.11.2026); sonst ist das Schlussbild pixelgleich mit dem Startbild. Die Fahrt `links → kreis` (5 s, `bogen` 18) zeigt im Mittelteil fast nur Dunst; das ist Sache der Szene kontakt.
- Szenenwechsel: Erste Inhaltshalte, deren Szene sich erst im Ereignis aufbaut, stehen nach der Ankunft kurz vor einer leeren Fläche (neuewebsite „wand“); Sache der Szenen.
- Die Prüfwerkzeuge (`haltepunkte-pruefen.mjs`, `bewegung-messen.mjs`, `haltepunkte-film.mjs`) kennen Überflug und Durchflug-Halte noch nicht; `bewegung-messen.mjs` misst je Halt einschließlich der Rand-Halte.
- Bildschirme (`bildschirm.js`) gleichen ihre HTML-Farben weiter nur über den Weißton an (`TON`); dunkle Schrift kommt dort im HTML heller an als in der Textur. Die genaue Kette steht jetzt in `raumtext.js` (`nachbearbeitet`) und kann übernommen werden.
