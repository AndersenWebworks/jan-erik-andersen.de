# Regiebuch der Seite (Fassung 27.10.2026)

Zweck: Kamera, Objekte, Punkt mit Linie und Text je Szene auf einer gemeinsamen Zeitachse planen. Vorlage für den Bau der Kamera und für die Skizzen. Maschinenlesbar dasselbe in `regie.json`.

Grundlage: `DREHBUCH.md`, `folge.js`, `stationen.js`, `werkzeug/beats/*.mjs`, die Szenenmodule, `index.html` (Seitentext), Messung `_pruefung/fokus/nach3-neu-d.json` (Breitbild, neueste Messung) und die Bildfolgen in `_pruefung/fokus/folge/`. Nichts davon neu gerendert.

## Entscheidungen von Erik, 27.10.2026

Alle acht Fragen (Abschnitt „Fragen an Erik“ am Ende) sind beantwortet. Verbindlich, gehen den Vorschlägen unten vor:

1. **Schlusspunkt als Hauptfigur: ja.** Der rote Punkt hinter „Andersen.“ löst sich mit dem ersten Scrollen, führt als Erzähler durch die Arbeit und setzt sich am Ende hinter „Schreiben Sie mir, worum es geht.“
2. **Kernsatz nicht ohne Scrollen** (Abweichung von der Empfehlung). Das Podest mit Name und Kernsatz fährt wie heute erst mit dem ersten Scrollen hoch; E1 zeigt beim Laden nur den Namen, der Kernsatz steht nach dem Hochfahren.
3. **Reihenfolge Akt II dem Kernsatz folgend:** Gerwing, Shop, Schnittstellen mit WBG, Modernisierung, Betreuung. Der Menüpunkt „Leistungen“ springt zum Shop. Danach wie vorgeschlagen: Gestaltung, Außerdem, Werdegang, Wie ich arbeite, Zusammenarbeit mit Kontakt.
4. **Tablett, dritter Satz bleibt** „Auf Wunsch arbeite ich auch befristet im Team mit.“ (kein neuer Satz).
5. **Werdegang wie auf der Seite:** Pixel Arrays 2000 bis 2006, Games 2010 bis 2017. Keine Fakten oder Zeiträume ändern oder ergänzen, InnoGames nicht ergänzen.
6. **Kontakt-Endbild als Karte im 3D-Bild auf der Tafel:** „Schreiben Sie mir, worum es geht.“ mit Mail, Telefon, LinkedIn als Links (Daten aus dem Kontaktblatt der Seite), der Punkt als Schlusspunkt. Das Kontaktblatt öffnet sich nicht automatisch. Kein Lebenslauf-PDF.
7. **Länge kürzen** auf rund 84 statt 128 Bildschirmhöhen (Anflüge rund 100 statt 200 bis 420 vh, kürzere Ausläufe, Eröffnung rund 750 statt 1 650 vh). Alle Szenen bleiben; Gestaltung und Außerdem werden **nicht** zusammengelegt (erst nach der ersten Fahrt in Bewegung neu entscheiden).
8. **Werdegang verdichten:** die frühen Stationen (bis 2010: Pixel Arrays, HTK Hamburg, Games) in einer Einstellung zusammen, die späteren je einzeln.

## 0. Wörter, die hier vorkommen

- **vh**: ein Hundertstel einer Bildschirmhöhe Scrollweg, wie im Code. 100 vh = eine Bildschirmhöhe, das sind etwa 8 Rasten am Mausrad (eine Raste 12 vh, `kern.js`, „Eingabe gleich machen“). Alle Zeiten hier gelten ab Szenenanfang (Ende des Anflugs).
- **Totale**: alles im Bild, zur Orientierung. Beispiel: ganzer Schreibtisch mit Rechner daneben.
- **Halbtotale**: das Hauptmotiv ganz, etwas Umfeld. Beispiel: Regal und Karton im Shop.
- **Nah**: das Motiv füllt das Bild. Beispiel: die Uhr mit ihrem Satz.
- **Detail**: nur ein Teil. Beispiel: der ERP-Stecker, der nicht passt.
- **Augenhöhe / schräg von oben / Aufsicht**: Blick waagerecht, etwa 20 bis 45 Grad von oben, fast senkrecht von oben.
- **Fahrt**: die Kamera bewegt sich durch den Raum. **Schwenk**: sie dreht sich auf der Stelle. **Halt**: sie steht (mit kaum merklicher Restbewegung), damit man liest oder zusieht.
- **Anflug**: der Weg zwischen zwei Szenen, im Code „Fluss“ oder „Flug“.
- **b**: Baufortschritt einer Szene von 0 bis 1 im Code. Bisher hängen alle Objektzeiten an b, nicht an vh (siehe Abschnitt 5).

## 1. Befund in fünf Punkten

1. **Die Seite ist 128 Bildschirmhöhen lang** (12 774 vh Breitbild, 12 804 hochkant; `rail.n` in der Messung). Allein die Anflüge zwischen den Szenen sind 2 411 vh, also 24 Bildschirmhöhen weißer Raum mit roter Linie (Bildfolgen: jede Szene beginnt mit 2 bis 4 leeren Bildern). Am Ende jeder Szene läuft der Punkt noch 130 bis 580 vh zum Ausgang, ohne dass etwas geschieht.
2. **Das Wichtigste kommt zu spät.** Wer Erik ist, steht im Startbild. Für wen er arbeitet (Agenturen, Unternehmen, Team) wird erst ab 774 vh auf das Tablett geschrieben, also nach fast acht Bildschirmhöhen. Der Punkt, die Hauptfigur, erscheint erst nach 1 069 vh.
3. **Ereignis und Kamera fallen auseinander, weil es vier Uhren gibt.** Objekte laufen nach b, der Punkt nach seinem Weg mal Tempo, die Kamera nach den Beats, einige Überschriften nach Sekunden seit Ankunft. Ergebnis aus der Messung: In Gerwing laufen sechs Stempel, Palette, Hallen und Haus in rund 230 vh ab, während die Wand 550 vh bekommt; in Modernisierung wandern die Blöcke zum Teil noch im Anflug; im Shop fahren die Pakete erst, wenn die Kamera schon weg ist; in Zusammenarbeit erscheinen alle sechs Karten zugleich, gelesen werden sie 100 bis 400 vh später.
4. **Es gibt kein Ende.** Die Kontaktszene (Umschlag) ist entfallen (`abschluss.js:9`). Die Seite hört mit „Konditionen nenne ich Ihnen auf Anfrage.“ auf; der Punkt ist dort zu 61 % der Strecke nicht im Bild.
5. **Aktiv sind 11 Szenen, nicht 13.** `folge.js` führt: eroeffnung, gerwing, betreuung, modernisierung, shop, schnittstellen (mit WBG Pooling als zweitem Teil), gestaltung, ausserdem, arbeitsweise, werdegang, agenturen. **Stimmen ist nicht aktiv**: nicht in `folge.js` (RAW, Zeilen 23 bis 45), nicht in der Messung. `stimmen.js` liegt noch im Ordner, das Leporello daraus lebt in Schnittstellen weiter. Veraltet im `DREHBUCH.md`: Tabellenzeile 12 „stimmen“, Zeile 13 „agenturen + Kontakt“ und die Endstellung `all` (Zeile 133); ebenso steht dort der Schnittstellen-Satz auf der Zarge, im Code steht er auf dem Leporello (`schnittstellen.js:8`).

## 2. Gesamtregie

### Leitidee

**Der rote Punkt ist der Schlusspunkt hinter Eriks Namen.** Im Startbild steht er als rotes Satzzeichen hinter „Andersen.“ (`wortmarke.js:3`, eigener Letter). Mit dem ersten Scrollen löst er sich, rollt vom Podest und führt durch Eriks Arbeit: Wo er hinkommt, faltet sich aus flachem Papier etwas Fertiges, das funktioniert. Am Ende setzt er sich hinter den Satz, mit dem der Besucher Erik schreibt: „Schreiben Sie mir, worum es geht.“ Der Kreis schließt sich: vom Punkt hinter dem Namen zum Punkt hinter der Einladung.

Roter Faden für den Besucher: **„Aus einem Blatt wird etwas, das läuft.“** Das ist der Kernsatz in Bildern: entwickeln (etwas steht auf), anbinden (Kabel, Stecker), betreuen (Statuspunkt, Uhr, Kalender).

### Aktstruktur und Spannungsbogen

| Akt | Szenen | Frage des Besuchers | Ton |
|---|---|---|---|
| I Wer | Eröffnung | Wer ist das, was macht er, für wen? | ruhig, dann ein erster Aufbau |
| II Was, am Beispiel | Gerwing, Shop, Schnittstellen mit WBG, Modernisierung, Betreuung | Kann er das wirklich? | Tempo, zwei Höhepunkte |
| III Wie breit, wie lange | Gestaltung, Außerdem, Werdegang, Arbeitsweise | Wie arbeitet er, was hat er noch gemacht? | zügig, kürzere Halte |
| IV Mit wem | Zusammenarbeit mit Kontakt | Wie komme ich an ihn? | ruhig, Endbild bleibt stehen |

Akt II folgt dem Kernsatz: erst bauen (Gerwing, Shop), dann anbinden (Schnittstellen), dann erhalten (Modernisierung, Betreuung). Höhepunkt 1: der letzte Stein legt sich in die Terrasse (Gerwing). Höhepunkt 2: der ERP-Stecker passt nicht, ein Adapter faltet sich (Schnittstellen). Danach sinkt die Spannung bewusst ab: Betreuung ist die ruhige Gewissheit „läuft weiter“.

### Reihenfolge

| | Ist (`folge.js`) | Vorschlag |
|---|---|---|
| 1 | Eröffnung | Eröffnung |
| 2 | Gerwing | Gerwing |
| 3 | Betreuung | **Shop** (setzt Gerwing fort: „Mengen nach Fläche“) |
| 4 | Modernisierung | **Schnittstellen mit WBG Pooling** |
| 5 | Shop | **Modernisierung** |
| 6 | Schnittstellen mit WBG | **Betreuung** (schließt Akt II, Echo des Statuspunkts) |
| 7 | Gestaltung | Gestaltung |
| 8 | Außerdem | Außerdem |
| 9 | Wie ich arbeite | **Werdegang** (Vergangenheit) |
| 10 | Werdegang | **Wie ich arbeite** (Gegenwart, gleicher Bogen wie Zusammenarbeit) |
| 11 | Zusammenarbeit | Zusammenarbeit mit **Kontakt-Endbild** (Zukunft) |

Begründung: Shop direkt nach Gerwing, weil der Shop-Satz Gerwing verallgemeinert („Produkte, die in kein Standardformular passen, etwa mit Mengen nach Fläche“). Betreuung ans Ende von Akt II, weil sie das Versprechen „solange sie laufen“ einlöst. Werdegang vor „Wie ich arbeite“: Vergangenheit, Gegenwart, Zukunft; außerdem liegen „Wie ich arbeite“ und Zusammenarbeit im selben Modul auf einem Bogen (`abschluss.js:12`), ihr Übergang wird kurz. Die Navigation „Leistungen“ zeigt dann auf `shop` statt `betreuung` (`index.html:320`).

Gekürzt wird an drei Stellen, nicht an Inhalten: Anflüge von rund 200 vh (bei Schnittstellen 417 und 418) auf 100 vh, das Auslaufen des Punktes am Szenenende auf 30 bis 90 vh, die Eröffnung von 1 650 auf 750 vh. Ergebnis rechnerisch rund 7 400 vh Szenen plus 960 vh Anflüge, also **rund 84 statt 128 Bildschirmhöhen**. Option: Gestaltung und Außerdem als eine Szene „Weitere Arbeit“ (Staffelei am rechten Ende der Gerätewand) spart einen Anflug und eine Ankunft, rund 200 vh; Aufwand mittel (ein Modul, Lage und Ausschnitt neu), nicht nötig.

### Rhythmus

| Szene | Länge Vorschlag | Tempo | Ruhe | Überraschung |
|---|---|---|---|---|
| Eröffnung | 750 | Aufbau 140–290 | Startbild, Schreiben | Punkt löst sich vom Namen |
| Gerwing | 900 | Reise der Bestellung | Wand | Punkt verschwindet in der Halle, letzter Stein |
| Shop | 600 | Pakete fahren | Satz 2 und 3 | Gebührenstapel wächst |
| Schnittstellen | 800 | WBG-Teile | Leporello-Seiten | Stecker passt nicht |
| Modernisierung | 450 | Blöcke wandern | Text auf der Röhre | Röhre legt sich flach und wird Schreibfläche |
| Betreuung | 450 | Zeiger rasen | Kalender | Haken nach dem Update |
| Gestaltung | 550 | Blätter klappen | je Blatt | Rückprall der Tafeln |
| Außerdem | 650 | gleichmäßig | je Gerät | echte Seiten, anklickbar |
| Werdegang | 850 | ältere Stufen rasch | neuere Stufen | Blick von oben über die ganze Treppe |
| Wie ich arbeite | 650 | Band fährt | Karten | Haken springen |
| Zusammenarbeit | 750 | Tafel steht auf | Endbild | Punkt wird zum Schlusspunkt |

Regel für alle Szenen: **erst steht die Kamera, dann passiert es.** Ein Ereignis beginnt erst, wenn die Kamera auf seinem Motiv steht oder in den letzten 20 vh ihrer Fahrt dorthin. Texte erscheinen nie, bevor die Kamera ihre Lesestelle erreicht hat. Nicht zwei Ereignisse an verschiedenen Orten zugleich.

### Wiederkehrende Motive

- **Punkt**: Schlusspunkt (Eröffnung) → Statuspunkt am Rechner (Eröffnung) → reist mit dem Lieferschein (Gerwing) → klettert die Treppe (Werdegang) → Schlusspunkt (Kontakt).
- **Tisch**: Schreibtisch der Eröffnung, Teamtisch der Zusammenarbeit mit denselben Bauteilen (`dtTastatur`, `dtTasse` usw. aus `schreibtisch.js`). Der Besucher erkennt am Ende den Anfang wieder.
- **Bildschirm**: Skizze wird Website (Eröffnung), Plugin-Liste (Betreuung), alt wird neu (Modernisierung), Portal (WBG), echte Seiten (Außerdem).
- **Kabel**: Rechner (Eröffnung), Geräte (Schnittstellen).
- **Bauphase**: Raster, Gerüst, Falten in jeder Szene. Sie ist das „Proof by doing“: Man sieht, dass gebaut wird.

### Rolle des Punktes

- **Führt**: in jedem Anflug und auf dem Weg von Motiv zu Motiv. Die Kamera schaut in seine Laufrichtung, mit etwas Platz vor ihm.
- **Wartet**: an Lesestellen steht er im unteren Drittel neben dem Motiv, nicht davor (Schrift bleibt groß). Wo er die Schrift verkleinern würde (Tafel, Leporello), steht er außerhalb des Bildes und läuft danach wieder hinein.
- **Nimmt mit**: Lieferschein in Gerwing (gibt es schon, `gerwing.js:21`). Weitere Mitnahmen nur als Option (Mechanik fehlt, `DREHBUCH.md:18`).
- **Löst aus**: Wo er ankommt, beginnt das nächste Ereignis (Statuspunkt leuchtet, Rolltor fährt hoch, Stift setzt an).

### Übergänge als eigene Einstellungen

Jeder Anflug wird 100 vh lang und hat ein Ziel im Bild: Die Kamera fährt tief hinter dem Punkt (Verfolgung, `RIG.chase`), am Horizont stehen schon die Lettern der nächsten Szene auf. Die Lettern laufen dafür nach Scrollweg, nicht nach Sekunden (heute `clock: "t"`, deshalb stehen sie zum Teil schon im Anflug auf). Blickrichtung am Ende der einen und am Anfang der nächsten Szene höchstens 30 Grad verschieden.

### Kamera-Modell: dem Punkt folgen, an Ereignissen in die Einstellung überblenden

Vorbild ist das Schwesterprojekt A Word From Afar (nur gelesen): Dort folgt die Kamera der Hauptfigur mit festem Versatz und einem Vorlauf in Gehrichtung (`szenen/buch/motor.js:541–561`, Vorlauf Geschwindigkeit mal 0,45) und blendet an „Aussichtsstellen“ mit einem Gewicht auf eine feste Einstellung über, die der Figur ein wenig nachgeht (`motor.js:552–555`, Anteil `mit` 0,4; Gewicht `motor.js:691–703`). Übertragen auf diese Seite:

- **Grundzustand Folgen.** Die Kamera hängt mit festem Versatz am Punkt (in der Szene `RIG.follow`, im Anflug `RIG.chase`). Ihr Blickpunkt ist die Lage des Punktes **15 vh später** (im Anflug 25 vh): Sie schaut dorthin, wo er gleich ist, und führt so, statt hinterherzulaufen (KAMERAGRAMMATIK K9).
- **Einstellung.** Jede Zeile der Einstellungstabellen ist eine feste Kamera für ihr Objekt (Ort, Blickpunkt, Neigung), geliefert vom Rahmen-Zeichner (`werkzeug/rahmen.mjs`, im Bau).
- **Überblendgewicht w je Einstellung, nach Scrollweg:** steigt weich von 0 auf 1 über die Spalte **Fahrt** (das ist das Einblendfenster), bleibt 1 im **Halt**, fällt danach über **40 vh** wieder auf 0 (Ausblendfenster; bei der letzten Einstellung einer Szene im Anflug). Ist die Fahrt zur nächsten Einstellung 40 vh oder kürzer, blendet die Kamera über diese Fahrt direkt von Einstellung zu Einstellung, ohne Folgephase dazwischen; das ist in den meisten Szenen der Normalfall, gefolgt wird vor allem in den Anflügen und auf längeren Wegen (E2, E6, Z6, AW7, zwischen den Stufen im Werdegang). Kamera = Folgen mal (1 − w) plus Einstellung mal w, Ort und Blickpunkt getrennt; der Blickpunkt erreicht das Ziel beim Einblenden 10 vh vor dem Ort.
- **Mitgehen:** Wo sich der Punkt im Halt bewegt (Gerwing-Reise, WBG-Teile, Band in „Wie ich arbeite“), geht die Einstellung ihm mit dem Anteil 0,3 nach, wie `mit` im Vorbild; sonst steht sie.
- **Folgeverhalten des Punktes** steht in der Spalte Punkt: „führt“ (Folgen mit Vorlauf), „wartet“ (Punkt steht, Tempo 0, die Einstellung hält), „außerhalb“ (Punkt darf das Bild verlassen, die Einstellung zieht nicht nach).
- **Unterschied zum Vorbild:** Dort wird nach Sekunden geglättet (`1 − exp(−dt · tempo)`, `buehne.js:111`). Hier muss die Kamera allein aus der Scrollstellung folgen, sonst sieht sie beim Zurückscrollen, beim Sprung über das Menü und in der Messlatte anders aus. Also Glättung über den Scrollweg (Mittel über ±20 vh) und nur die vorhandene Höchstgeschwindigkeit (`VMAX`) als Zeitglättung.
- **Freie Sicht:** Wo der Punkt hinter einem Bauteil verschwindet (Leporello, Tafel), weicht die Folgekamera seitlich aus statt ihn zu verlieren, wie `freieSicht` im Vorbild (`motor.js:566 ff.`); in Einstellungen gilt „außerhalb“.

So treibt eine Liste alle vier Spuren: Die Einstellungstabelle legt für jede Einstellung Fahrt und Halt in vh fest. Daraus folgen das Gewicht w (Kamera), die Ankunft des Punktes an seiner Station am Ende der Fahrt (Punkt), der Beginn der Objektereignisse frühestens 20 vh vor dem Halt (Objekte, als Stützstellen b(vh)) und das Erscheinen der Texte zu Beginn des Halts (Text). Zwischen den Einstellungen folgt die Kamera dem Punkt; es gibt keine aus Listen errechnete und geglättete Bahn mehr. `regie.json` führt je Einstellung `ueberblendung` (ein, aus in vh), `modus` und `folge`.

Ausnahmen von der Regel stehen bei der jeweiligen Szene unter „Kamera-Modus“.

## 3. und 4. Szene für Szene

Lesart der Einstellungstabellen: **Fahrt** = von bis vh, in der sich die Kamera zum Motiv bewegt (zugleich Einblendfenster der Einstellung). **Halt** = vh, die sie danach steht (Ausblenden danach über 40 vh). Die nächste Einstellung beginnt dort, wo der Halt endet. Größe und Blick gelten für das Breitbild; „Handy“ nennt nur, was hochkant anders ist. Ist-Zeiten aus der Messung (Breitbild, vh ab Szenenanfang).

### 3.1 Eröffnung (Ist 1 650 vh, Vorschlag 750)

**Wirkung:** In fünf Sekunden ist klar, wer Erik ist und was er macht; nach drei Bildschirmhöhen auch, für wen.

**Ist:** Startbild nur Name (0–20, Podest flach, Desktop); Kernsatz erst mit dem ersten Scrollen, Lesestelle 78–111; Überblick über den Bogen 218–407; Tisch 545–623 (Tischdinge entstehen 562–731); Schreiben 774–971, Lesestelle Tablett 810–1 069; danach erscheint der Punkt am Statuspunkt und läuft 580 vh zum Ausgang. Kabel und Rechner sieht man nur im Vorbeifahren (Bildfolge p 0,102 bis 0,113).

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| E1 | 0–0 | 60 | Name, Unterzeile, Kernsatz stehen beim Laden | Podest, Nah, Augenhöhe frontal | ruht als Schlusspunkt hinter „Andersen.“ | zweizeilig, Kernsatz ebenfalls ohne Scrollen |
| E2 | 60–130 | 10 | Punkt löst sich, rollt über die Podestkante auf den Bogen, Linie beginnt | Halbtotale, Kamera steigt auf 25° | wird geboren, führt | rollt über beide Stufen |
| E3 | 140–260 | 30 | Bastellinien, Tisch hebt sich, Skizze steht auf und wird Website | Tisch, Halbtotale schräg 35°, Seitwärtsfahrt mit dem Punkt | läuft vor dem Tisch nach links | Telefon statt Monitor |
| E4 | 290–350 | 0 | Lampe, Tastatur, Tablett, Pflanze, Tasse entstehen; Stift fährt an | Fahrt ans Tablett, Neigung 35° → 80° | steigt auf die Platte (Rampe wie in shop) | Tasse hinter dem Tablett wie bisher |
| E5 | 350–350 | 170 | drei Sätze werden geschrieben (350–470), bleiben stehen | Tablett, Nah, Aufsicht 80° | wartet am Tablettrand | Aufsicht 82°, 15 px |
| E6 | 520–600 | 40 | Punkt läuft das Kabel hinunter zum Rechner, Statuspunkt tickt auf | Kabel, dann Rechner, Halbtotale schräg 30° | folgt dem Kabel, löst den Statuspunkt aus | Rechner steht schon näher (PX0 5,1) |
| E7 | 640–720 | 30 | Rückzug, ganze Szene im Bild | Totale 40° | läuft zum Ausgang Richtung Gerwing | gleich |

Warum: E1 erfüllt das Fünf-Sekunden-Ziel ohne Zutun (viele Besucher scrollen erst, wenn sie überzeugt sind). E2 macht den Punkt als Figur bekannt und begründet die erste Kamerabewegung. E3 bis E6 spielen die drei Verben des Kernsatzes der Reihe nach: entwickeln (Monitor), für wen (Tablett), anbinden und betreuen (Kabel, Statuspunkt). E5 lässt die Kamera stillstehen, bevor geschrieben wird; dadurch sieht man den Stift und kann mitlesen. E7 gibt die Raumbeziehung zurück und schaut in Laufrichtung.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–60 steht frontal · 60–140 steigt auf · 140–260 Seitwärtsfahrt · 260–290 Halt Monitor · 290–350 Fahrt ans Tablett · 350–520 Halt · 520–600 folgt dem Kabel · 600–640 Halt Rechner · 640–720 Rückzug · 720–750 Halt |
| Objekte | 0 Podest steht · 140–200 Gerüst · 150–220 Tisch hebt sich, Beine, Zarge · 220–260 Monitor steht, Website · 230–260 Rechner faltet sich (rechts, klein) · 290–330 Tischdinge · 340–350 Stift fährt an · 350–470 Schreiben · 470–480 Stift zurück · 600–640 Statuspunkt tickt |
| Punkt, Linie | 0–60 Schlusspunkt · 60–130 rollt vom Podest · 130–290 vor dem Tisch nach links · 290–340 auf die Platte · 340–520 wartet · 520–600 am Kabel zum Rechner · 600–640 am Statuspunkt · 640–750 zum Ausgang |
| Text | 0–750 Name, Unterzeile, Kernsatz (blenden aus, wenn aus dem Bild) · 350–470 drei Sätze erscheinen, bleiben |

Kamera-Modus: E1 hat w = 1 ab 0 (Startbild, heute `pin`). E2 ist Folgen ohne Einstellung, der Versatz wächst dabei von Augenhöhe auf 25°. E4 blendet direkt in E5. E6 ist Folgen am Kabel mit 20 vh Vorlauf.

**Änderung gegenüber Ist**
- Ablauf: Punkt entsteht aus dem Schlusspunkt statt unsichtbar am Statuspunkt (`beats/eroeffnung.mjs`, alle Beats `ohnePunkt`). Rechner und Kabel bekommen eine eigene Einstellung. Der lange Lauf des Punktes nach dem Tablett (1 069–1 650) entfällt.
- Timing: Für wen ab 350 statt 774 vh; Szene 750 statt 1 650 vh.
- Startbild: Desktop steht das Podest beim Laden schon oben, der Kernsatz ist ohne Scrollen da (heute fährt es mit dem ersten Scrollen hoch, `eroeffnung.js:146`).
- Text, Tablett Satz 3, Ist: „Auf Wunsch arbeite ich auch befristet im Team mit.“ Vorschlag: „Teams verstärke ich auf Wunsch auch angestellt, in Teilzeit und remote.“ Begründung: Arbeitgeber sind eine Zielgruppe, der Satz deckt sich dann mit der Zusammenarbeit (`index.html:398`) und bleibt ein Angebot, keine Suche. Fakt von Erik zu bestätigen (Frage 4).
- Mechanik: Start aus dem Schlusspunkt (mittel: `dotStart.head` nimmt schon Punkte im Raum, `eroeffnung.js:354`; Schlusspunkt ausblenden, wenn er losrollt). Lauf am Kabel (mittel: Kabelpunkte `eroeffnung.js:253` als zweiter Raumabschnitt). Aufstieg auf die Platte über `faden.hub` (gering, wie shop).

### 3.2 Gerwing (Ist 1 095 vh, Vorschlag 900)

**Wirkung:** Ein echtes Projekt als Geschichte mit Anfang (Bestellung) und Ende (fertige Terrasse); man versteht, was „der Shop rechnet“ heißt.

**Ist:** Wandtexte erscheinen 49–390, Lesestelle 178–286. Laptop, Lieferschein, sechs Stempel, Palette, Weiche, Hallen, Haus und letzter Stein laufen in rund 600–830 ab (b 0,25 bis 0,92), die Kamera hat dort kein Beat (einziger Beat: `wand`, `beats/gerwing.mjs`); Fokus der Bewegungen meist 0. 830–1 095 läuft der Punkt hinaus.

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| G1 | 0–60 | 20 | „Gerwing“, Kennzeile, Überschrift | Wand, Halbtotale, Augenhöhe 8° | kommt links vorn herein | Wand 4,2 × 6,7 hoch |
| G2 | 80–100 | 180 | beide Absätze blenden ein (ab 100), gelesen | Wand, Nah frontal | wartet links unten an der Wand | 18,5 px |
| G3 | 280–330 | 40 | Laptop und Handy mit echtem Shop; Lieferschein steht auf | Nah, 20° von oben | nimmt den Lieferschein auf | Handy-Gerät neben dem Laptop am Rand |
| G4 | 370–410 | 50 | Kontur, Steine im Läuferverband; Stempel „24 m²“, „672 Stück“ | Fläche, Halbtotale 35° | trägt den Lieferschein | näher, Stempel groß |
| G5 | 460–490 | 40 | Palette, Steinstapel; Stempel Gewicht | Palette, Halbtotale | hält an der Palette | gleich |
| G6 | 530–580 | 60 | Weiche, Haarlinien, Rolltor fährt hoch; Stempel Fracht, Händler | Hallen, Totale 30° | läuft in die mittlere Halle und hinten wieder hinaus | Totale ohne Text |
| G7 | 640–700 | 80 | Haus, Terrasse; letzter Stein legt sich in die Lücke (730–760); Haken „geliefert“ | Terrasse, Halbtotale, dann Detail auf den Stein | bringt den Lieferschein ans Haus | gleich |
| G8 | 780–870 | 30 | Rückzug: Laptop bis Haus im Bild | Totale 40° | läuft hinaus | gleich |

Warum: G2 bleibt die einzige lange Lesestelle; die Absätze erscheinen erst, wenn die Kamera steht. G3 bis G7 geben jedem Rechenschritt einen eigenen Halt, weil jeder Stempel ein Ereignis ist (die Szene hatte diese Halte als eigene Schlüssel, `gerwing.js:520 ff.`, sie gingen beim Umstieg auf Beats verloren). G6 ist die kleine Überraschung: Der Punkt verschwindet im Tor. G7 ist Höhepunkt 1: der letzte Stein.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–80 Ankunft Wand · 80–280 Wand · 280–370 Laptop · 370–460 Fläche · 460–530 Palette · 530–640 Hallen · 640–780 Terrasse · 780–900 Totale |
| Objekte | 0–60 Wand, Lettern · 280–320 Laptop, Handy · 340 Lieferschein · 390–450 Steine · 470–490 Palette, Stapel · 540–600 Weiche, Hallen, Rolltor · 650–700 Haus, Terrasse · 730–760 letzter Stein |
| Punkt, Linie | 0–80 herein · 80–280 wartet · 280–780 reist mit dem Lieferschein, hält an jeder Station · 780–900 hinaus |
| Text | 0 Lettern, Kennzeile, Überschrift · 100 Absätze · Stempel 415, 445, 500, 590, 620, 765 |

Kamera-Modus: G3 bis G7 gehen dem reisenden Punkt mit 0,3 nach und blenden direkt ineinander. In G6 ist der Punkt außerhalb, solange er in der Halle ist.

**Änderung gegenüber Ist**
- Ablauf unverändert (Reihenfolge aus `gerwing.js:3`). Timing: die Reise bekommt 500 vh statt rund 230, die Wand 200 statt 550.
- Kamera: Beats je Station (Laptop, Fläche, Palette, Hallen, Terrasse) statt nur `wand`.
- Text unverändert. Die Werte auf dem Lieferschein sind Beispielwerte (`gerwing.js:19`), kein Gerwing-Preis.

### 3.3 Shop (Ist 665 vh, Vorschlag 600, neu an Stelle 3)

**Wirkung:** Was Gerwing im Einzelfall zeigt, wird zur Leistung: Shops nach Maß und der Wechsel weg von Shopify.

**Ist:** Lagerschild, Lesestelle 114–130; Satz 1 erscheint 218, Lesestelle 256–289; Satz 2 und 3 erscheinen 366, Lesestelle 425–468; Pakete fahren 551–598, die Kamera ist dann schon auf dem Weg hinaus (Bildfolge p 0,391).

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| S1 | 0–60 | 20 | „Shops und Shop-Wechsel“ | Lagerschild, Totale 15° | kommt aus Richtung Gerwing | gleich |
| S2 | 80–130 | 70 | Regal nach Maß baut sich (80–130), Satz 1 auf der Blende (135) | Regal, Halbtotale 12° | steigt auf den Regalboden | 16 px |
| S3 | 200–240 | 120 | Gebührenstapel wächst Stufe für Stufe (240–280), dann Satz 2 und 3 (285) | Karton, Halbtotale | steht auf dem Karton vor den Paketen | Gebühren vor dem Karton |
| S4 | 360–380 | 120 | Pakete falten sich, fahren über die Brücke, rasten im Regal ein (380–500) | Regal, Brücke, Karton, Halbtotale, langsamer Schwenk nach links | wartet auf dem Karton und schaut zu | Brücke am Rand, deshalb steiler von oben |
| S5 | 500–560 | 40 | Schlussbild | Totale | läuft rechts hinaus | gleich |

Warum: S3 zeigt zuerst das Problem (Gebühren wachsen), dann den Satz. S4 ist die Lösung als Bewegung und bekommt eine eigene ruhige Einstellung; der Schwenk nach links ist die einzige Gegenrichtung und bleibt deshalb ein Schwenk, keine Fahrt (Kamera bleibt auf der Vorderseite).

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–80 Schild · 80–200 Regal · 200–360 Karton · 360–500 Umzug · 500–600 Totale |
| Objekte | 0–60 Schild · 80–130 Regal · 150–180 Karton, Brücke · 240–280 Gebühren · 380–500 Pakete |
| Punkt, Linie | 0–80 herein · 80–200 Regalboden · 200–500 Karton (wartet) · 500–600 hinaus |
| Text | 0 Überschrift · 135 Satz 1 · 285 Satz 2 und 3 |

Kamera-Modus: S2 und S3 blenden direkt ineinander. In S4 folgt der Blickpunkt den Paketen (Anteil 0,3), nicht dem Punkt.

**Änderung gegenüber Ist:** Reihenfolge (nach Gerwing statt nach Modernisierung); Gebühren und Pakete in den Blick der Kamera gelegt; der Punkt wartet, statt nach rechts wegzulaufen, während die Pakete nach links fahren (Kehre fehlt in der Engine, `DREHBUCH.md:36`). Text unverändert.

### 3.4 Schnittstellen und WBG Pooling (Ist 915 vh, Vorschlag 800)

**Wirkung:** Erik verbindet Systeme und baut, was fehlt; WBG Pooling belegt es.

**Ist:** Titel-Lettern, Lesestelle 82–97; Geräte, Namensschilder und Leporello-Seite 1 erscheinen fast zugleich 146–220 (Überblick 180–197); Seite 1 gelesen 253–283; Stecker und Adapter 298–340; Seite 2 erscheint 354, gelesen 386–408; Portal, Drehteller, Schloss 441–524 (Fokus 0); WBG-Seite erscheint 506, gelesen 562–612; die WBG-Kabel stecken erst 759–906 (Fokus 0). Hinweis: Die Beats heißen `halle1` bis `halle3`, gemeint sind die drei Leporello-Seiten (`beats/schnittstellen.mjs:2`).

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| SW1 | 0–50 | 30 | „Schnittstellen und eigene Werkzeuge“ | Lettern, Nah | kommt herein | zweizeilig |
| SW2 | 80–120 | 60 | Brett hebt sich, CRM, ERP, Bewerbermanagement stehen auf, Namensschilder | Brett, Halbtotale 25° | läuft vor dem Brett | Totale ohne Text |
| SW3 | 180–210 | 70 | Kabel laufen auf die Buchsen; Leporello-Seite 1 steht auf, Satz 1 | Leporello und Brett, Halbtotale frontal | außerhalb des Bildes (Schrift groß) | 16 px |
| SW4 | 280–300 | 60 | ERP-Stecker stößt an, zieht zurück, roter Adapter faltet sich, rastet ein | ERP, Detail 15° | steht am ERP und „wartet auf den Adapter“ | gleich |
| SW5 | 360–380 | 60 | Leporello-Seite 2 klappt auf: „Wo ein gekauftes Werkzeug …“ | Leporello, Nah frontal | außerhalb | gleich |
| SW6 | 440–480 | 100 | Portal-Bildschirm, Drehteller dreht das Produkt, Schloss rastet ein, Kabel Salesforce und Concludis stecken | WBG-Aufbau, Halbtotale | läuft die Teile der Reihe nach ab | Teile nacheinander, näher |
| SW7 | 580–600 | 70 | Leporello-Seite 3: WBG-Kennzeile und Satz | Leporello, Nah | außerhalb | gleich |
| SW8 | 670–770 | 30 | Totale über Brett, Portal, Leporello | Totale | läuft hinaus | gleich |

Warum: Ein Ereignis nach dem anderen statt Geräte, Schilder und Satz zugleich. SW4 ist Höhepunkt 2 und steht direkt vor dem Satz, der ihn erklärt („entwickle ich eines, das passt“). Die WBG-Kabel stecken, bevor der WBG-Satz sie nennt, nicht danach.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–80 Titel · 80–180 Brett · 180–280 Seite 1 · 280–360 ERP · 360–440 Seite 2 · 440–580 WBG · 580–670 Seite 3 · 670–800 Totale |
| Objekte | 90–170 Brett, Geräte, Schilder · 180–230 Kabel · 220 Leporello · 300–350 Stecker, Adapter · 380 Seite 2 · 440–580 Portal, Drehteller, Schloss, WBG-Kabel · 600 Seite 3 |
| Punkt, Linie | 0–180 vor dem Brett · 180–280 außerhalb · 280–360 am ERP · 360–440 außerhalb · 440–580 WBG · 580–670 außerhalb · 670–800 hinaus |
| Text | 20 Titel · 230 Satz 1 · 385 Satz 2 · 600 Kennzeile und WBG-Satz |

Kamera-Modus: SW3, SW5, SW7 mit Punkt außerhalb. SW6 geht dem Punkt mit 0,3 nach. SW3 bis SW7 blenden direkt ineinander.

**Änderung gegenüber Ist:** Geräte und Satz 1 zeitlich getrennt, WBG-Kabel vor statt nach dem WBG-Satz, Lesestelle 1 ist der Titel (heute heißt das Motiv `brett`). Text unverändert.

### 3.5 Modernisierung (Ist 392 vh, Vorschlag 450, neu an Stelle 5)

**Wirkung:** Alte Seite wird neu, ohne dass etwas verloren geht.

**Ist:** Lettern stehen im Anflug auf (−174 bis −148, `beats/modernisierung.mjs:23`); Blöcke wandern −30 bis 61, also zum Teil noch im Anflug, Fokus 0; Überblick 56–81; Text erscheint 105, gelesen 144–197; danach Auslauf. Die Szene ist für ihr Hauptereignis zu kurz.

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| M1 | 0–40 | 30 | „Modernisierung“ steht auf | Lettern, Nah | kommt herein | gleich |
| M2 | 70–100 | 40 | Röhrenmonitor klappt auf, alte Seite; Flachbildschirm steht daneben auf | beide Geräte, Halbtotale 24° | steht zwischen den Geräten | hintereinander, 55° von oben |
| M3 | 140–260 | 10 | fünf Blöcke heben sich, wenden sich, wandern hinüber, rasten ein (150–260) | langsamer Schwenk von links nach rechts | läuft unter den Blöcken mit | von oben, beide Geräte |
| M4 | 270–300 | 30 | Röhre legt sich flach | Röhre, Halbtotale | wartet | gleich |
| M5 | 330–360 | 70 | beide Sätze auf der Innenseite der Röhre (ab 365) | Aufsicht 76°, Flachbildschirm halb rechts | steht am Rand der Röhre | 17 px |
| M6 | 430–450 | 0 | Auslauf | Halbtotale | hinaus | gleich |

Warum: Das Wandern der Blöcke ist die Aussage der Szene und bekommt 120 vh im Blick. M4 vor M5: Die Röhre wird zur Schreibfläche, das ist die Pointe.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–70 Lettern · 70–140 Geräte · 140–270 Schwenk mit den Blöcken · 270–330 Röhre · 330–430 Aufsicht · 430–450 hinaus |
| Objekte | 10–40 Lettern · 75–130 Röhre, Flachbildschirm · 150–260 Blöcke · 280–325 Röhre legt sich |
| Punkt, Linie | 0–70 herein · 70–140 zwischen den Geräten · 140–260 mit den Blöcken · 260–430 wartet · 430–450 hinaus |
| Text | 10 Überschrift · 365 beide Sätze |

Kamera-Modus: In M3 folgt der Blickpunkt den wandernden Blöcken (Anteil 0,5), nicht dem Punkt.

**Änderung gegenüber Ist:** Lettern nach Scrollweg statt nach Sekunden; Szene 450 statt 392 vh. Text unverändert.

### 3.6 Betreuung (Ist 515 vh, Vorschlag 450, neu an Stelle 6)

**Wirkung:** Die Zeit läuft gegen eine ungepflegte Seite; Erik hält sie Monat für Monat aktuell.

**Ist:** Update-Schild 71–151, Satz 1 erscheint 62 (bevor die Kamera da ist), Lesestelle Uhr 176–202; Satz 2 erscheint 259, Lesestelle Kalender 315–337; Kalenderblätter schlagen 269–449 um (Fokus 0); Punkt 27 % der Strecke außerhalb des Bildes.

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| B1 | 0–40 | 20 | „Betreuung und Absicherung“, Bildschirm mit Plugin-Liste | Halbtotale | kommt herein | gleich |
| B2 | 60–80 | 60 | rotes Schild „Update verfügbar“ (85), Zeiger der Uhr rasen | Bildschirm und Uhr, Halbtotale | vor dem Bildschirm | nur Uhr, Schild im Anschnitt oben |
| B3 | 140–160 | 70 | Satz 1 auf der Uhr (165) | Uhr, Nah | vor der Uhr | 16 px |
| B4 | 230–250 | 30 | Balken läuft durch, Haken, Zeiger werden ruhig | Bildschirm und Uhr | wartet an der Uhr | gleich |
| B5 | 280–300 | 120 | Kalender: Jan bis Jun schlagen um, je Blatt ein Haken (300–380); Satz 2 (385) | Kalender, Nah | auf der Stellfläche des Kalenders | gleich |
| B6 | 420–450 | 0 | Auslauf | Halbtotale | hinaus | gleich |

Warum: Erst die Gefahr (B2), dann der Satz dazu (B3), dann die Entwarnung (B4). Die umschlagenden Monate sind das Bild für „laufend“ und gehören in den Halt, nicht in die Fahrt.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–60 Titel · 60–140 Bildschirm und Uhr · 140–230 Uhr · 230–280 Bildschirm und Uhr · 280–420 Kalender · 420–450 hinaus |
| Objekte | 0–40 Titel, Bildschirm, Uhr, Kalender · 85 Schild · 85–250 Zeiger rasen · 240–270 Balken, Haken · 300–380 Kalenderblätter |
| Punkt, Linie | 0–60 herein · 60–140 Bildschirm · 140–280 Uhr · 280–420 Kalender · 420–450 hinaus |
| Text | 0 Titel · 165 Satz 1 · 385 Satz 2 |

Kamera-Modus: nach der Regel; B3 und B4 blenden direkt ineinander.

**Änderung gegenüber Ist:** Reihenfolge (ans Ende von Akt II); Satz 1 erst, wenn die Kamera an der Uhr steht; Monate in den Halt gelegt. Text unverändert.

### 3.7 Gestaltung (Ist 900 vh, Vorschlag 550)

**Wirkung:** Erik gestaltet selbst; drei echte Arbeiten belegen es.

**Ist:** Staffelei, Wand und Baum bauen sich zum großen Teil im Anflug (−267 bis 80); Deckblatt erscheint 94, gelesen 232–267; die drei Tafeln klappen 306, 411, 525 und werden 373, 486, 601 gelesen; 615–900 Auslauf. Der Punkt steht auf der Ablage (gut, bleibt).

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| GS1 | 0–40 | 30 | Staffelei klappt aus, Wand und Baum stehen auf | Halbtotale, Augenhöhe 8° | steigt auf die Ablage | gleich |
| GS2 | 70–90 | 80 | Deckblatt mit Skizze und beiden Sätzen (95) | Staffelei, Nah | auf der Ablage | Tafeln hochkant |
| GS3 | 170–180 | 80 | Plakat „Take the Gloves Off“ klappt über, Anschlag, Rückprall | Nah | auf der Ablage | gleich |
| GS4 | 260–270 | 80 | NOVUM-Cover | Nah | auf der Ablage | gleich |
| GS5 | 350–360 | 80 | „100 Jahre Audi“ | Nah | auf der Ablage | gleich |
| GS6 | 440–520 | 30 | Rückzug | Totale | steigt ab, hinaus | gleich |

Warum: Eine Blickrichtung für alle vier Blätter (frontal), weil das Blatt das Ereignis ist und nicht der Blickwinkel; der heutige Wechsel der Gier um ±20° je Blatt (`DREHBUCH.md:135`) lenkt ab.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–70 Ankunft · 70–170 Deckblatt · 170–260, 260–350, 350–440 je Tafel · 440–550 Totale |
| Objekte | 0–40 Staffelei, Wand, Baum · 180–200, 270–290, 360–380 Tafeln klappen |
| Punkt, Linie | 0–40 auf die Ablage · 40–440 auf der Ablage · 440–550 hinaus |
| Text | 95 Deckblatt · 200, 290, 380 Bildunterschriften |

Kamera-Modus: GS2 bis GS5 blenden direkt ineinander (gleicher Ort, nur das Blatt wechselt); der Punkt wartet auf der Ablage.

**Änderung gegenüber Ist:** Aufbau nach der Ankunft statt im Anflug; 550 statt 900 vh; Gier konstant. Text unverändert.

### 3.8 Außerdem (Ist 925 vh, Vorschlag 650)

**Wirkung:** Vier weitere echte, laufende Seiten, anklickbar.

**Ist:** vier Geräte klappen jeweils kurz vor ihrem Text auf (gut); Lesestellen 158, 328, 511, 707; 738–925 Auslauf.

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| A1 | 0–40 | 20 | Rückwand und Ablage stehen auf | Totale | steigt links auf die Ablage | Halbtotale |
| A2 | 60–100 | 70 | Monitor klappt auf, Onkologie Laatzen, Satz, Adresse | Gerät und Schild, Nah | vor dem Gerät | gleich |
| A3 | 170–210 | 80 | Laptop, Mindblossom | Nah | vor dem Gerät | gleich |
| A4 | 290–330 | 100 | Monitor, SiS-Wirkungsbericht (längster Satz) | Nah | vor dem Gerät | gleich |
| A5 | 430–470 | 70 | Handy, Bäckerei Behrens | Nah | vor dem Gerät | gleich |
| A6 | 540–620 | 30 | alle vier echten Seiten nebeneinander | Totale | steigt ab, hinaus | entfällt, direkt hinaus |

Warum: Der Ablauf stimmt schon; gekürzt wird nur der Auslauf. A6 zeigt als Abschluss die Menge: vier laufende Seiten, nicht vier Behauptungen.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–60 · 60–170 · 170–290 · 290–430 · 430–540 je Gerät · 540–650 Totale |
| Objekte | 0–40 Rückwand, Ablage · 70, 180, 300, 440 je Gerät klappt auf |
| Punkt, Linie | auf der Ablage von links nach rechts, 540 hinaus |
| Text | 95, 205, 325, 465 Name, Satz, Adresse |

Kamera-Modus: nach der Regel; zwischen den Geräten kurz Folgen, der Punkt führt auf der Ablage.

**Änderung gegenüber Ist:** nur Timing (650 statt 925 vh). Text unverändert. Option: mit Gestaltung zusammenlegen (Abschnitt 2).

### 3.9 Werdegang (Ist 1 280 vh, Vorschlag 850, neu an Stelle 9)

**Wirkung:** Lange Erfahrung, Agentur von innen, heute eigene Projekte; die Treppe steigt.

**Ist:** Titel 116–130; acht Stufen je rund 115 vh gelesen (282 bis 1 117); „Womit ich arbeite“ erscheint 1 091 in 4,4 px, also nicht lesbar. Der Punkt klettert links an der Treppe (gut, bleibt).

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| W1 | 0–40 | 30 | „Werdegang“ | Lettern, Nah | kommt herein | gleich |
| W2 | 70–110 | 70 | Stufen 1 bis 3 heben sich nacheinander: Pixel Arrays, HTK Hamburg, Games | drei Stufen, Halbtotale tief von links | klettert | einzeln, je 25 vh |
| W3 | 180–210 | 50 | seit 2010 Freiberufliche Webprojekte | Stufe, Nah | oben links an der Stufe | gleich |
| W4 | 260–290 | 40 | 2017 YOOtheme | Nah | klettert | gleich |
| W5 | 330–360 | 60 | 2017 bis 2023 Tangram | Nah | klettert | gleich |
| W6 | 420–450 | 60 | 2023 bis 2025 Runden Group | Nah | klettert | gleich |
| W7 | 510–540 | 50 | seit 2023 Gerwing | Nah | klettert | gleich |
| W8 | 590–640 | 70 | „Womit ich arbeite“ auf der obersten Trittfläche, größer gesetzt | Aufsicht 60° | steht oben | zweizeilig |
| W9 | 710–820 | 30 | Blick von oben hinten über die ganze Treppe | Totale | steht oben, dann hinaus | gleich |

Warum: Acht gleiche Halte hintereinander ermüden. Die frühen Jahre laufen rasch als Gruppe, die Stationen, die für Agenturen und Arbeitgeber zählen (Tangram, Runden Group, Gerwing), bekommen mehr Halt. W7 schließt den Bogen zu Szene 2.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–70 Titel · 70–180 Gruppe · 180–590 je Stufe · 590–710 oben · 710–850 Totale |
| Objekte | 75–120 Stufen 1 bis 3 · 185, 265, 335, 425, 515 je Stufe hebt sich |
| Punkt, Linie | klettert links mit, steht an jeder Lesestelle oben links neben dem Text, 820 hinaus |
| Text | je Stufe 10 vh nach dem Heben · 600 „Womit ich arbeite“ |

Kamera-Modus: zwischen den Stufen Folgen mit 15 vh Vorlauf, der Punkt klettert voraus; W3 bis W7 sonst nach der Regel.

**Änderung gegenüber Ist:** Reihenfolge (vor „Wie ich arbeite“); 850 statt 1 280 vh; „Womit ich arbeite“ als eigene Einstellung (Schrift größer, Aufwand gering). Text unverändert, aber Abgleich mit der Vita offen (Frage 5).

### 3.10 Wie ich arbeite (Ist 898 vh, Vorschlag 650, neu an Stelle 10)

**Wirkung:** Moderne Werkzeuge, aber Erik prüft und verantwortet; am Ende ein Konzept statt eines Angebots.

**Ist:** Titel 104–120; die Arme bauen sich −197 bis 193, die drei Karten erscheinen zugleich 181–232 und stehen im Überblick in 7 bis 9 px; gelesen 254, 355, 463; Band fährt 504–550; Balken 576–599; letzte Karte 739–767.

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| AW1 | 0–40 | 30 | „Wie ich arbeite“ | Lettern, schräg 30° | kommt herein | ohne Punkt |
| AW2 | 70–100 | 70 | Arm 1 legt Karte 1 aufs Band (100–120) | Platz 1, Nah 8° | auf dem Band | gleich |
| AW3 | 170–190 | 70 | Arm 2 legt Karte 2 | Platz 2 | auf dem Band | gleich |
| AW4 | 260–280 | 60 | Arm 3 legt Karte 3 | Platz 3 | auf dem Band | gleich |
| AW5 | 340–360 | 90 | Band fährt durch den Prüfrahmen (360–400), Balken-Satz, Haken springen (420–440) | Rahmen, Halbtotale | fährt mit den Karten | gleich |
| AW6 | 450–480 | 80 | letzte Karte am Bandende | Nah, 20° | am Bandende | gleich |
| AW7 | 560–650 | 0 | Fahrt über den gemeinsamen Bogen zum Teamtisch | Halbtotale | führt | gleich |

Warum: Karte für Karte statt alle zugleich, damit jeder Satz in dem Moment erscheint, in dem die Kamera ihn zeigt. Die Haken sind die Pointe zu „ausgeliefert wird nur, was ich geprüft habe“.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–70 · 70–170 · 170–260 · 260–340 · 340–450 · 450–560 · 560–650 |
| Objekte | 0–60 Band, Rahmen, Arme stehen auf · 100, 190, 280 je Karte · 360–400 Band · 420–440 Haken · 470 letzte Karte |
| Punkt, Linie | 0–70 herein · 70–560 auf dem Band · 560–650 zum Teamtisch |
| Text | 20 Titel · 120, 210, 300 Karten · 400 Balken · 490 letzte Karte |

Kamera-Modus: AW5 geht dem Band mit 0,3 nach. AW7 ist Folgen (Anflug im selben Bogen, Vorlauf 25 vh).

**Änderung gegenüber Ist:** Arme und Karten nacheinander (Zeiten in `abschluss.js`); Überblick über alle drei Karten entfällt. Text unverändert.

### 3.11 Zusammenarbeit mit Kontakt (Ist 1 128 vh, Vorschlag 750)

**Wirkung:** Drei Wege der Zusammenarbeit, dann eine klare Einladung mit Kontaktdaten; das Bild bleibt stehen.

**Ist:** Titel 150–164; Tafel baut sich 14–304; alle Spaltenköpfe und Karten erscheinen zugleich 280–443; Überblick 305–408; gelesen 379, 568, 795; danach nichts; kein Kontakt im Bild.

| Nr | Fahrt | Halt | Ereignis, Satz | Bild | Punkt | Handy |
|---|---|---|---|---|---|---|
| Z1 | 0–40 | 30 | „Zusammenarbeit“, Teamtisch mit drei Plätzen | Halbtotale | steigt auf den Tisch | gleich |
| Z2 | 70–110 | 40 | Tafel steht auf, Spaltenköpfe | Tafel, Totale | auf dem Tisch | Totale ohne Text |
| Z3 | 150–170 | 70 | Erledigt: „Agenturarbeit kenne ich von innen …“ | Spalte, Nah | außerhalb (Schrift groß) | gleich |
| Z4 | 240–260 | 140 | In Arbeit: Karte 1 (265), Karte 2 (330) | Spalte, Nah | außerhalb | gleich |
| Z5 | 400–420 | 90 | Als Nächstes: Karte 1 (425), Karte 2 (470) | Spalte, Nah | außerhalb | gleich |
| Z6 | 510–580 | 0 | Kamera sinkt von der Tafel zur Tischkante | Halbtotale | läuft auf der Tischkante ins Bild | gleich |
| Z7 | 580–600 | 150 | Kontaktkarte: „Schreiben Sie mir, worum es geht.“ mit Mail, Telefon, LinkedIn (anklickbar) | Karte, Nah frontal | setzt sich als Schlusspunkt hinter „geht“ | Karten untereinander |

Warum: Jede Karte erscheint, wenn die Kamera auf ihrer Spalte steht. Z7 ist das Ende, das bisher fehlt; der Punkt schließt den Kreis zum Startbild. Das Endbild bleibt bis zum Seitenende stehen.

| Spur | Zeiten (vh) |
|---|---|
| Kamera | 0–70 · 70–150 · 150–240 · 240–400 · 400–510 · 510–600 · 600–750 Endbild |
| Objekte | 0–40 Teamtisch, Bauteile · 80–110 Tafel · 590 Kontaktkarte |
| Punkt, Linie | 0–70 auf den Tisch · 70–510 auf dem Tisch, außerhalb des Bildes · 510–580 ins Bild · 580–600 auf die Karte · 600–750 Schlusspunkt |
| Text | 20 Titel · 90 Spaltenköpfe · 175, 265, 330, 425, 470 Karten · 590 Kontaktkarte |

Kamera-Modus: Z3 bis Z5 mit Punkt außerhalb, direkt ineinander. Z6 ist Folgen. Z7 blendet nicht mehr aus, w = 1 bis Seitenende.

**Änderung gegenüber Ist**
- Ablauf: neue Einstellung Z6 und Z7 (Kontakt). Karten nacheinander statt zugleich.
- Text: Kontaktkarte neu, Wortlaut aus dem Kontaktblatt (`index.html:323` bis `326`), also nichts Neues. „Konditionen nenne ich Ihnen auf Anfrage.“ bleibt.
- Aufwand: Karte mit drei klickbaren Zeilen gering (`K.print`, `K.link` wie in `platzhalter.js:38`); Punkt auf der senkrechten Karte mittel (Lauf endet heute am Boden bzw. Tisch; früher endete er auf dem Umschlag, `DREHBUCH.md:126`, das ging also schon einmal).

## 5. Wo die Zeiten heute liegen

| Spur | Ort | Form |
|---|---|---|
| Objekte | in jedem Szenenmodul als Zahlen in Aufrufen: `F.part(name, t0, dauer)`, `K.panel(…, t0, d, …)`, `F.lift(…, t0, d)`, z. B. `eroeffnung.js:191–211`, `shop.js:40–148`, `gerwing.js:118–349` | verstreut, Einheit b |
| Objekte, als Tabelle | `schreibtisch.js:171–177` (T, WB0, WB1), `schnittstellen.js:203` (TT), `gerwing.js:54–55` (HOLD, B_TOR, B_STEIN) und `:498` (STAMP_B), `betreuung.js:111` (B_KNOWN, B_BAR, B_DONE), `staffelei.js:255–256` (FL, STOPB), `modernisierung.js:126` (DN) | Daten, Einheit b |
| Text | `K.print(zeilen, größe, on, …)`: `on` ist das b des Erscheinens, z. B. `shop.js:170–171` (.47, .6), `modernisierung.js:134` (.935), `betreuung.js:164, 192`; Wisch des Tabletts über `pr.sched` (`schreibtisch.js:221`) | verstreut, Einheit b |
| Überschriften | Lettern mit `clock: "t"`: Sekunden seit Ankunft der Szene (`kern.js:399–411`, `abschluss.js:115`, `werdegang.js:7`) | Zeit, nicht Scrollweg |
| Punkt, Linie | Route aus `stationen.js` (Stationen, Wege, Längen `len`), `kamera/routen.js` (aus den Beats erzeugt), Szenenwerte `def.thread`, `dotStart`, `way`, `lift` (z. B. `eroeffnung.js:288–355`); Tempo `BAHN.DOT_V` 0,17 je vh, an Lesestellen `SLOW_F` (`stationen.js:11`) | Weg mal Tempo |
| Kamera | Beats `werkzeug/beats/*.mjs` → `kamera-bauen.mjs` → `kamera/<szene>.js`, Schiene `buildRail` in `kern.js`; Eröffnung mit eigenen Schlüsseln `keys` (w, b) `eroeffnung.js:357–379` | Daten, Einheit u bzw. b |
| Verknüpfung | `timeline()` in `kern.js:1115–1189`: rechnet b(vh) als glatte Kurve durch die Haltefenster der Lesestellen, die sich aus dem Lauf des Punktes ergeben | abgeleitet |

Kern des Problems: vh ist heute ein Ergebnis. Die Lage jedes Objekts in vh folgt aus Weglänge des Punktes, Tempo und den b-Werten der Lesestellen. Verschiebt man eine Station, rutschen alle Objektzeiten mit.

Was nötig wäre, damit eine Szenen-Zeitleiste die Quelle wird (Einschätzung, kein Bau):
1. **Je Szene eine Zeittabelle in vh** (aus `regie.json`): Paare (vh, b). `timeline()` nimmt diese Paare als Stützstellen für b(vh), statt sie aus den Haltefenstern zu raten. Damit bleiben alle b-Zahlen in den Modulen gültig. Aufwand gering bis mittel, eine Stelle im Kern.
2. **Punkt nach Ankunftszeiten**: je Station ein vh der Ankunft und Abfahrt; das Tempo dazwischen ergibt sich daraus statt aus `DOT_V` und `len`. Aufwand mittel (`sOfT`, `tOfS` in `timeline()`; die Tempowarnung bei mehr als 12 % Abweichung entfällt oder wird Hinweis).
3. **Kamera aus Folgen plus Einstellungen** (Abschnitt 2, Kamera-Modell): Einstellungen vom Rahmen-Zeichner, Gewichte w(vh) aus `ueberblendung` in `regie.json`, dazwischen Folgen mit Vorlauf. Das ersetzt Stützstellen und Ausgleichskurve (`buildRail`); bis dahin können die Beats Fenster in vh bekommen (`ab`/`bis`), damit `kamera-bauen.mjs` schon nach der Regie baut. Aufwand: Übergang gering, Folgekamera mittel.
4. **Überschriften auf b statt Sekunden** (`clock: "b"` gibt es schon). Aufwand gering.
5. Langfristig: Objektzeiten je Modul als benannte Ereignisse (wie `T` in `schreibtisch.js`) statt Zahlen in Aufrufen, dann kann die Regie Ereignisse über Namen legen. Aufwand mittel je Szene.

## Fragen an Erik

1. **Schlusspunkt als Hauptfigur.** Der rote Punkt hinter „Andersen.“ rollt mit dem ersten Scrollen vom Podest und ist der Erzähler; am Ende sitzt er hinter „Schreiben Sie mir, worum es geht.“ Einverstanden? Empfehlung: ja, das ist der stärkste rote Faden, den die Seite schon hat, ohne neues Modell.
2. **Kernsatz ohne Scrollen.** Am Desktop steht das Podest beim Laden schon oben, Name und Kernsatz sind sofort lesbar (heute fährt es erst mit dem ersten Scrollen hoch). Empfehlung: ja, wegen des Fünf-Sekunden-Ziels.
3. **Reihenfolge von Akt II**: Gerwing, Shop, Schnittstellen mit WBG, Modernisierung, Betreuung (der Kernsatz der Reihe nach) statt Gerwing, Betreuung, Modernisierung, Shop, Schnittstellen. „Leistungen“ im Menü springt dann zum Shop. Empfehlung: ja.
4. **Tablett, dritter Satz.** Statt „Auf Wunsch arbeite ich auch befristet im Team mit.“ lieber „Teams verstärke ich auf Wunsch auch angestellt, in Teilzeit und remote.“? Empfehlung: ja, wenn das zur Vita passt; sonst den Ist-Satz behalten.
5. **Vita-Abgleich.** Der Werdegang auf der Seite (`index.html:376–383`) weicht von meinen Notizen ab: Pixel Arrays 2000 bis 2006 (Notiz 2001 bis 2006), Games 2010 bis 2017 (Notiz: Anstellungen 2012 bis 2018, dort auch InnoGames). Welche Fassung steht in der Vita, die Sie Bewerbungen beilegen? Empfehlung: die Seite an die Vita anpassen, nicht umgekehrt.
6. **Kontakt-Endbild.** Neue Karte auf der Tafel mit „Schreiben Sie mir, worum es geht.“ und Mail, Telefon, LinkedIn als Links, Punkt als Schlusspunkt; oder öffnet sich am Ende das Kontaktblatt aus dem Menü von selbst? Empfehlung: Karte im 3D, Kontaktblatt nicht automatisch öffnen.
7. **Länge.** Rund 84 statt 128 Bildschirmhöhen: Anflüge 100 statt 200 bis 420 vh, kürzere Ausläufe, Eröffnung 750 statt 1 650. Dafür läuft der Punkt in manchen Szenen schneller. Zusätzlich Gestaltung und Außerdem zu „Weitere Arbeit“ zusammenlegen? Empfehlung: kürzen ja, zusammenlegen erst nach der ersten Fahrt in Bewegung entscheiden.
8. **Werdegang verdichten.** Die drei frühen Stationen (2000 bis 2010) in einer Einstellung, die fünf späteren einzeln? Empfehlung: ja, Agenturen und Arbeitgeber schauen auf Tangram, Runden Group und Gerwing.
