# Drehbuch Szene 3: Shops

Stand 05.11.2026, Entwurf zur Abnahme durch Erik. Nichts davon ist gebaut. Grundlage: `konzept/GESAMTDREHBUCH.md`, `konzept/netz/DREHBUCH-NETZ.md` (§5, §7), `TEXTE-LEISTUNGEN.md`, `SZENENBAU.md`, `gerwing.js`, `werkzeug/beats/gerwing.mjs`, Abschnitt „Gerwing“ in `DREHBUCH.md`, Fakten aus dem Gerwing-Wiki (Stand 05.10.2026, am Code geprüft).

Lage im Bogen: nach 2 Migration, vor 4 Schnittstellen. Beleg: Gerwing (seit 2023, Neubau und Betreuung). Der Umzug von Shopify steht bei 2 Migration, Gerwing als Betreuungsbeispiel kommt in 6 Betreuung; hier steht der Shop.

## 1. Aussage

Wer Produkte verkauft, die sich nicht mit Stückzahl und Warenkorb abbilden lassen (Pflaster nach Fläche, Fracht nach Gewicht und Entfernung, Bestellung beim zuständigen Händler), bekommt von mir einen WooCommerce-Shop, der genau das rechnet und weiterleitet, und der läuft seit 2023.

## 2. Text je Halt

Vier Halte. Der Leistungssatz steht wörtlich nur in Halt 1. Zahlen auf dem Lieferschein sind Beispielwerte (wie im Bestand), keine Gerwing-Preise.

| Halt | Motiv im Bild | Text wörtlich | Ereignis bei Ankunft |
|---|---|---|---|
| 1 wand | Giebelwand mit Kennzeile „Gerwing · WooCommerce · seit 2023“ und Überschrift „Pflaster nach Fläche bestellen“ | WooCommerce-Shops, die mit Ihrem Geschäft wachsen: Produkte, Zahlungsarten und die Anbindung an Ihre Warenwirtschaft. Für Gerwing habe ich 2023 einen Shop gebaut, der Pflastersteine, Terrassenplatten und Mauersteine so verkauft, wie man sie bestellt: nach Fläche. | Wand steht, Text erscheint; der Punkt steht vor der Wand |
| 2 laptop | Laptop mit dem echten Shop, daneben Handy mit Bestellansicht, Fläche mit Kontur dahinter | Kunden geben ihre Quadratmeter ein, und der Shop rechnet sie in ganze Steine um, auf Wunsch mit Verschnitt. Das tut kein Standardformular. | Lieferschein steht auf, erster Stempel („24 m² gleich 672 Steine“, Beispiel), Steine legen sich im Läuferverband |
| 3 palette | Palette mit Steinstapel, daneben Lieferschein | Aus dem Gewicht der Steine und der Postleitzahl berechnet der Shop die Fracht, noch bevor jemand bestellt. | Stapel setzt sich Lage für Lage, Stempel Gewicht, dann Stempel Fracht (Beispielwerte) |
| 4 hallen | Zufahrt mit Weiche, drei Händlerhallen; hinten das Haus mit Terrasse, Tisch, Pflanzkübel und Lieferschein „geliefert“ (Hallen und Haus in einem Bild, Kamera weiter zurück; der Halt endet am Haus) | Die Bestellung geht an den nächstgelegenen Händler, und Kunden finden ihn auch selbst über die Händlersuche. Verkaufen Sie etwas, das sich nicht in ein Formular zwängen lässt, schreiben Sie mir, was es ist. | Linie läuft über die Weiche in die mittlere Halle, Rolltor fährt hoch, roter Haken auf dem Lieferschein; weiter zum Haus, letzter Stein legt sich in die Terrasse, Haken „geliefert“, Kontaktzeile (Mail) erscheint am Haus |

Der frühere Halt 5 „haus“ ist in Halt 4 aufgegangen. Der Satz „Der Shop läuft seit 2023, und ich entwickle ihn weiter.“ entfällt (2023 steht schon in Halt 1, die Betreuung kommt in Szene 6). Ausgang (Halt 4): Der zweite Satz ist die sanfte Einladung; ein Link „Kontakt“ in der Kopfzeile bleibt ohnehin sichtbar. Kein Knopf, kein „Jetzt anfragen“.

## 3. Modelle und Anordnung

Alles aus `gerwing.js`, keine neuen Modelle. Reihenfolge von links nach rechts auf einer Flucht (Vorderkanten ZFR −1,4, hochkant −0,6): Wand (x −9,7 bis −5,3, z −5,2), Laptop und Handy (x −3,85 bis −2,15), Fläche (x 1,0 bis 6,4; hochkant 1,9 bis 5,5), Palette (x 7,65 bis 10,05), Zufahrt mit Weiche und Hallen (x 10,95 bis 19,45), Haus und Terrasse (x 12,1 bis 20, z −10,4 bis −7,2) hinten rechts. Halte und Boxen entsprechen den Motiven in `werkzeug/beats/gerwing.mjs` (wand, laptop, flaeche, palette, hallen und haus als ein Bild); die Fläche wird Teil von Halt 2 (Laptop und Fläche im selben Bild, Kamera `blick.el` 20 bis 35).

Änderungen am Bestand:
- Der Text liegt nicht mehr als zwei Absätze auf der Wand, sondern auf der Wand steht nur Halt 1; die Texte 2 bis 4 stehen je auf einem Schild am Bauteil (Maßstab Treppe und Leporello, als HTML-Bildschirm- oder Schildtext). Bestand „keine Texte auf Bauteilen“ fällt damit.
- Die zwei Absätze der Wand (`index.html` Z. 143 bis 144) werden durch die Sätze 1 und 4 ersetzt; die Fallback-Texte in `index.html` folgen.
- Der Haken „geliefert“ am Haus und die Kontaktzeile sind neu; sonst bleiben Lieferschein, Stempel, Rolltor und Haus unverändert.
- Haltepunkt-Rezept `werkzeug/haltepunkte/gerwing.mjs` ist neu zu schreiben; die bisherigen Beats (eine Lesestelle, danach nur Fahrt) werden zu vier festen Halten; Hallen und Haus bilden einen Halt.

## 4. Weg des Punktes

- Eintritt: vom Ring aus Szene 2 (Migration), im Tron-Raster auf der Lauflinie (ZFR + 0,75 davor) bis vor die Wand. Der Punkt steht vor der Wand, nicht dahinter.
- Wand zu Laptop: gerade nach rechts, Stecker am Laptop; der Lieferschein steht auf und reist mit dem Punkt.
- Laptop zu Fläche zu Palette: weiter gerade, der Punkt steht an Fläche und Palette jeweils auf der Lauflinie.
- Palette zu Hallen: Weiche an der Zufahrt, die Linie läuft an der ersten Halle vorbei in die mittlere, durch die Halle und hinten hinaus (nie durch ein Gebäude).
- Hallen zu Haus (im selben Halt 4): durch die Lücke zwischen zweiter und dritter Halle nach hinten, vor der Treppe entlang; der Punkt wandert im Bild mit und steht am Ende am Haus.
- Austritt: vom Haus rechts hinaus auf den Ring Richtung 4 Schnittstellen.
- Der Bestand verwendet Wenden mit gleitender Krümmung (`turn()`); nach `SZENENBAU.md` sind nur achsparallele Stücke mit Viertelkreisen erlaubt. Beim Bau prüfen (`linie-pruefen.mjs gerwing`), siehe Offene Punkte. Der Punkt ist auf jeder Fahrt sichtbar; bisher läuft er vor dem Motiv, nicht darin.

## 5. Tempo

| Halt | Fahrt hin | Ereignis | Lesehalt |
|---|---|---|---|
| 1 wand | Eintritt aus dem Ring, 2,5 s | Wand baut sich auf, 1,5 s | etwa 8 s (zwei Sätze, 36 Wörter) |
| 2 laptop | 2,0 s | Aufstehen, Stempel, Steine, 2,5 s | etwa 6 s |
| 3 palette | 2,5 s (Fläche im Vorbeiflug) | Lagen und zwei Stempel, 2,5 s | etwa 5 s |
| 4 hallen und haus | 2,5 s | Weiche, Rolltor, Haken, Terrasse, Haken „geliefert“, Kontaktzeile, 5,0 s | etwa 9 s |

Fahrten 1,5 bis 3 s wie in der Eröffnung; Ereignisse laufen erst bei Ankunft. Die Lesezeiten sind Schätzwerte (rund 4 Wörter je Sekunde) und beim Bau zu messen. Summe rund 35 s bei ruhigem Lesen, dem Weiterklicken des Besuchers überlassen (ein Halt je Geste).

## 6. Anschluss

Lage auf dem Ring: zwischen 2 Migration und 4 Schnittstellen, Szenenübergang rechts hinaus. Speiche von der Karte (Station 3 Shops): ja, wie bei allen Stationen, Ziel Halt 1. Übergabe an 4 Schnittstellen: Der Punkt verlässt das Haus und fährt zur Szene, in der Systeme miteinander reden; ein eigener Überleitungssatz steht nicht in dieser Szene (Satz von Halt 4 trägt den Kontakt, der Rest ist Bild). Gerwing als Betreuungsbeispiel erscheint in 6 Betreuung mit anderem Aspekt und nicht mit den Sätzen aus Halt 4.

## Handy hochkant

- Reihenfolge und Halte bleiben gleich; Motive aus `Mn` in `gerwing.mjs` (Fläche x 1,9 bis 5,5, Laptop näher, Palette und Hallen in z-Tiefe nach vorn gerückt).
- Text über oder unter dem Motiv, nie davor; Wandtext 18,5 px wie im Bestand, Schilder mindestens 16 px. Halt 1 hat hochkant die schmalste Lesestelle (bisher 30 vh); zwei Sätze müssen dort in einen Block passen.
- Hallen und Haus liegen hochkant über 8,5 und 8 Einheiten Breite und bilden einen Halt; ein Bild mit Rand 0,05 und steiler Kamera (Hallen vorn, Haus hinten), sonst im Bau innerhalb des Halts zwei Kamerastellungen prüfen, ohne einen weiteren Halt.
- Kontaktzeile am Haus (Halt 4) als Link mit mindestens 44 px Trefferfläche.

## Offene Punkte

1. [offen] Soll Halt 1 den Leistungssatz mit dem Beleg im selben Bild tragen (jetzt so) oder zwei Halte daraus werden (Wand zweiteilig)? Ein Halt spart Zeit am Handy.
2. [offen] „Zahlungsarten“ steht im Leistungssatz, wird aber in den Halten nicht gezeigt. Das Wiki nennt Zahlungsarten in der Kasse, belegt aber keine konkreten Arten; wenn Erik eine nennen will, braucht es Halt oder Stempel.
3. [offen] „Anbindung an Ihre Warenwirtschaft“ steht nur im Leistungssatz. Bei Gerwing ist die ERP-Anbindung (OGS) ein Angebot, kein fertiger Stand, und wird hier nicht dargestellt; die Szene 4 beweist die Schnittstelle über die WBG.
4. [offen] Steinmuster-Nachverfolgung ist im Code, laut Wiki aber standardmäßig aus; der Kaufberater ist ein getrenntes, nicht eingebundenes MVP. Beides erscheint nicht. Soll die Steinmuster-Nachverfolgung als Halt aufgenommen werden, muss Erik bestätigen, dass sie live ist.
5. [offen] Genauigkeit „nächstgelegenen Händler“ (Halt 4, Vorgabe Erik): Das Wiki beschreibt den nächsten bestellfähigen Händler im Umkreis von 25 Straßenkilometern, sonst das Werk. Bestätigen, dass der Satz damit stimmt.
6. [offen] Beispielwerte auf dem Lieferschein (24 m², 672 Steine, 3.494 kg, 3 Paletten, PLZ 19395) sind im Bestand ausdrücklich keine Gerwing-Zahlen; auf dem Schild als „Beispiel“ kennzeichnen oder weglassen.
7. [offen] Wenden des Fadens: gleitende Krümmung gegen Viertelkreise (siehe Weg des Punktes).
8. [offen] Zweiter Satz in Halt 2 („Das tut kein Standardformular.“) greift den Kern auf; Erik entscheidet, ob er bleibt.
