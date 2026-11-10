# Drehbuch Szene 5: Gestaltung

**Nachtrag 10.11.2026 (Umbau, Zweig umbau-gestaltung):** Verbindliche Texte und Reihenfolge stehen in `TEXTE-ABNAHME-2026-11.md`: staffelei (Leistungssatz), novum (Cover 2008), audi (Motiv 1940er, 2009), plakat (Take the Gloves Off). Der Halt „seite“ (diese Website, Link „Kontakt“) ist entfallen, „werke“ ist in novum und audi geteilt. Gebaut als Flipchart: vier gleich große Tafeln hängen an der Klemme, die oberste klappt je Halt nach hinten (Rückprall) und gibt die nächste frei; die Tafeln hängen 12 cm über der Ablage, damit nichts die Ablage oder die Linie schneidet. Kein Schriftbrett mehr: Kicker (Angabe in Versalien), Titel, Satz und Bildfläche stehen auf der Tafel (Typosystem `raumtext.js`, am Halt scharfes HTML). Bildfläche: Bild der Arbeit oder, solange es fehlt (NOVUM, Audi), eine typografische Tafel mit dem Zeichen aus dem Satz (`staffelei.js`, `ZEIGE`). Staffelei, Wand und Baum stehen in der Fahrt zum ersten Halt auf (Rezept `aufbau`). Die Lettern „Gestaltung“ stehen mit ihrer Unterlänge über dem Boden. Der Text unten beschreibt den Stand vom 05.11.2026.

Stand 05.11.2026. Entwurf, noch nicht abgenommen. Zwischen 4 Schnittstellen und 6 Betreuung. Grundlage: `konzept/GESAMTDREHBUCH.md`, `konzept/netz/DREHBUCH-NETZ.md` §5 und §7, `TEXTE-LEISTUNGEN.md`, `staffelei.js`, `werkzeug/beats/gestaltung.mjs`, `stationen.js`.

Bestand (geprüft): Die Staffelei trägt heute vier Tafeln, nämlich das Deckblatt mit den Sätzen und drei Werkblätter (Plakat, NOVUM, Audi). Es gibt keine Tafel für die Website selbst. Dieses Drehbuch schlägt dafür eine zusätzliche Tafel vor (Halt 4, siehe 3); NOVUM und Audi teilen sich einen Halt, damit es bei vier Halten bleibt.

## 1. Aussage

Wer mit mir arbeitet, bekommt Entwurf und Umsetzung aus einer Hand, und diese Seite ist der Beweis dafür: Was gestaltet wird, steht am Ende genau so da.

## 2. Text je Halt

Vier Halte. Kamera je Halt fest, die ganze Staffelei im Bild, Text auf der Tafel bzw. als Schrift an der Staffelei (Bauteiltext wie bei Treppe und Leporello).

| Halt | Motiv im Bild | Text wörtlich | Ereignis bei Ankunft |
|---|---|---|---|
| 1 | Staffelei mit Deckblatt, Bleistiftskizze des Baums, Fenster dahinter | Entwurf und Umsetzung aus einer Hand. Was gestaltet wird, wird auch genau so gebaut. | Staffelei und Wand stehen auf, Deckblatt liegt vorn, die Skizze zeichnet sich ein. Der Satz ist der Leistungssatz aus `TEXTE-LEISTUNGEN.md` und kommt nur hier vor. |
| 2 | Tafel: Take the Gloves Off (Bild vorhanden: `bilder/staffelei-plakat.jpg`) | Für das Musiktheaterstück „Take the Gloves Off“ habe ich Logo und Styleguide entworfen, ehrenamtlich. | Tafel klappt mit Rückprall über das Deckblatt, Bildunterschrift „Take the Gloves Off · Logo und Styleguide, ehrenamtlich“ |
| 3 | Zwei Tafeln in einem Bild, ohne Kamerawechsel: NOVUM-Cover (`bilder/staffelei-novum.jpg`) und „100 Jahre Audi“ (`bilder/staffelei-audi.jpg`, Querformat) nebeneinander bzw. kurz nacheinander | „Das Cover für NOVUM und das Ausstellungsmotiv für ‚100 Jahre Audi‘ habe ich gestaltet.“ | Erst klappt die NOVUM-Tafel, dann die Audi-Tafel, beide ohne Kamerawechsel; Bildunterschriften „NOVUM · Cover“ und „100 Jahre Audi · Ausstellungsmotiv“ |
| 4 | Tafel (neu): diese Website, Bildschirmfoto der Eröffnung (Wortmarke, Podest) | Auch diese Seite habe ich selbst entworfen und gebaut. | Tafel klappt, Bildunterschrift „Diese Website“, darunter klein der Link „Kontakt“ (ohne Einladungssatz). Danach rückt die Staffelei zurück (Rückzug), der Punkt verlässt die Szene Richtung 6 Betreuung. |

Entfallen sind (Erik, 05.11.2026) die Allgemeinsätze zu Styleguide, Cover und Thema sowie die Formulierung „reine Gestaltungsarbeit“.

Hinweise zum Text:
- Keine Auszeichnung, kein Preis, kein Auftraggebername, keine Jahreszahl: Das ist nicht belegt und steht nirgends.
- Die Sätze des Raumtexts („Für mich gehört Gestaltung zur Entwicklung …“) bleiben aus der Szene heraus. `staffelei.js` druckt sie noch aufs Deckblatt; sie werden durch den Leistungssatz ersetzt (siehe Offene Punkte 5).
- Halt 4 fasst nichts aus anderen Szenen zusammen und nennt keine Technik. Es gibt keinen Einladungssatz, nur den kleinen Link zum Kontakt.

## 3. Modelle und Anordnung

- **Unverändert aus `staffelei.js`:** Atelier-Staffelei (76°, Stützbein, Ablage mit Vorderkante), Wand mit Fenster, Papierbaum im Fenster (drei Lagen, Pop-up), Skizze des Baums auf dem Deckblatt, Tafeln gleich groß (Breitbild quer, Handy hochkant), jede klappt mit Rückprall über die Klemme und bedeckt die vorige ganz.
- **Eine Änderung:** `WORKS` bekommt einen vierten Eintrag `{ id: "seite", iar: …, title: "Diese Website", sub: "Entwurf und Bau aus einer Hand" }`; die Staffelei hat dann Deckblatt plus vier Werkblätter (fünf Lagen). `bilder/staffelei-bilder.js` braucht ein weiteres Bild (neues Bildschirmfoto, vor dem Bau aufnehmen; `iar` richtet sich danach). Beat-Liste in `werkzeug/beats/gestaltung.mjs`: vier Halte (`stop: 4`); NOVUM und Audi teilen sich Halt 3 (zwei Tafeln in einer Kameraeinstellung, das Motiv „ganz im Bild“ ist beim Bau zu prüfen), `zeit` und `weg` entsprechend angepasst.
- **Alternative ohne Modelländerung:** Halt 4 fährt stattdessen auf das Fenster mit dem Papierbaum (gleicher Text, ergänzt um „bis zum Baum im Fenster“). Weniger eindeutig, weil der Beweis dann nur ein Bildmotiv statt einer sichtbaren Arbeit ist; deshalb zweite Wahl.
- **Anordnung:** wie im Bestand. Staffelei mittig, Wand dahinter, Station links hinter der Staffelei vor der Wand (`stationen.js`, `gestaltung`, Lesestelle `near [-3.0, -1.25]`). Motiv jeweils ganz im Bild, breit und hochkant.

## 4. Weg des Punktes

- **Eintritt:** vom Ring links vorn herein (`door [-6.9, 7.75]`), im Tron-Raster achsparallel mit Viertelkreisen, zur Staffelei.
- **Durch die Szene:** Der Punkt steigt links auf die Ablage (`faden.hub`), läuft dort unter den Tafeln entlang, bleibt an jedem Halt sichtbar vor dem Blatt (`punkt [0, 1.75]`) und steigt rechts wieder ab. Er kommt je Halt dort an, wo die Tafel aufklappt, und das Ereignis beginnt erst bei seiner Ankunft.
- **Austritt:** rechts an der Staffelei vorbei und nach hinten (`weg` im Beat), von dort zurück auf den Ring zu 6 Betreuung.
- Der Bestandsweg `weg` enthält ein schräges Stück (7,8 | 2 nach 8,4 | −4,6); im Bau prüfen, dass er rein achsparallel mit Viertelkreisen läuft [offen].

## 5. Tempo

Fahrten 1,5 bis 3 s, Ereignisse erst bei Ankunft, Lesezeit nach Textlänge (etwa 3 bis 4 s je Satz am Handy). Alle Werte sind Vorschläge, am Bau zu prüfen.

| Halt | Fahrt | Ereignis (Tafel klappt) | Lesezeit | Halt gesamt |
|---|---|---|---|---|
| 1 | 3 s (Eintritt) | 2 s (Wand und Staffelei stehen auf, Skizze zeichnet) | 5 s | etwa 7 s |
| 2 | 1,5 s | 1,2 s (klappen, Rückprall) | 5 s | etwa 6 s |
| 3 (NOVUM und Audi) | 1,5 s | 2,0 s (zwei Tafeln nacheinander) | 5 s | etwa 7 s |
| 4 | 1,5 s | 1,2 s | 3 s | etwa 4 s, danach Rückzug 2 s |

Gesamt etwa 25 bis 30 s Aufenthalt, im Rahmen der Seite (40 bis 50 Bildschirmhöhen).

## 6. Anschluss

- **Davor:** 4 Schnittstellen (Drehteller, WBG). **Danach:** 6 Betreuung (Bildschirm mit Update-Schild, Uhr, Kalender).
- Lage auf dem Ring: nach Reihenfolge im Gesamtdrehbuch zwischen 4 und 6. Auf der Karte steht Gestaltung heute noch hinter Betreuung (`karte/KONZEPT.md`, `folge.js`); die Karte wird beim Umbau der Eröffnung umgestellt (Gesamtdrehbuch §3).
- Speiche zur Karte ja (wie alle Leistungsszenen); Sprungziel ist Halt 1.
- **Ausgang:** Halt 4 trägt nur den kleinen Link zum Kontakt, keinen Einladungssatz; „Kontakt“ steht ohnehin in der Kopfzeile. Die Übergabe an 6: Beim Rückzug der Staffelei bleibt nur die Wand mit dem Fenster zurück, der Punkt läuft weiter. Ein Brückensatz steht nicht in dieser Szene, weil „danach läuft es“ der Anfang von 6 Betreuung ist.

## Handy hochkant

- Tafeln stehen hochkant (Handy-Maß), die Staffelei füllt die Bildhöhe; Text und Bildunterschrift in der Lesegröße der Eröffnung. Das Audi-Motiv bleibt quer und wird knapp, deshalb Bildunterschrift darunter, nicht daneben; in Halt 3 teilen sich zwei Tafeln das Bild.
- Je Halt höchstens zwei Sätze; bei Halt 1 stehen beide Sätze des Leistungssatzes untereinander. Halt 3 zeigt die Tafeln hochkant nacheinander (NOVUM, dann Audi quer darunter bzw. darüber), nicht nebeneinander. Fahrten ohne Schwenk, Punkt immer im unteren Bildband sichtbar.
- Tafel 4 (Bildschirmfoto der Seite) braucht ein Hochkantfoto, damit nichts verzerrt wird.

## Offene Punkte

1. Vierte Arbeit (Halt 4): „Diese Website“ als Vorschlag; Bildschirmfoto fehlt noch. Erik entscheidet zwischen neuer Tafel und der Alternative (Fenster mit Baum).
2. NOVUM: Auftraggeber, Anlass und Jahr sind nicht belegt; der Text sagt nur „das Cover für NOVUM … habe ich gestaltet“ [offen].
3. Audi: Verwendung des Motivs (wo, wann, gedruckt oder am Bildschirm) [offen]; der Text sagt nur „Ausstellungsmotiv“.
4. Gloves: Die Bilddatei heißt `staffelei-plakat.jpg`, die Bildunterschrift sagt „Logo und Styleguide“. Ob außer Logo und Styleguide etwas Weiteres von Erik stammt, ist [offen].
5. Das Deckblatt in `staffelei.js` und der Fallback in `index.html` (Z. 438 f.) tragen noch die Raumtext-Sätze; der Leistungssatz soll nur hier stehen. Der Fallback bleibt vorerst, bis geklärt ist, ob er für Suchmaschinen gleich lauten muss.
6. Die Allgemeinsätze zu Styleguide, Cover und Thema sind gestrichen (Erik, 05.11.2026); es gibt nichts mehr zu bestätigen.
7. Weg des Punktes auf Achsparallelität prüfen (siehe 4).
