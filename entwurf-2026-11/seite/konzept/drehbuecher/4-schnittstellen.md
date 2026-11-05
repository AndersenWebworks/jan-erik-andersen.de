# Drehbuch Szene 4: Schnittstellen und eigene Werkzeuge

Stand 05.11.2026, Entwurf zur Abnahme durch Erik. Nichts davon ist gebaut. Grundlage: `konzept/GESAMTDREHBUCH.md`, `konzept/netz/DREHBUCH-NETZ.md` (Abschnitte 5 und 7), `TEXTE-LEISTUNGEN.md`, `SZENENBAU.md`, Bestand `schnittstellen.js`, `kamera/schnittstellen.js`, `werkzeug/beats/schnittstellen.mjs`, Fallback in `index.html`, Projektseite `projekte/index.html` (WebDeck).

Beleg: WBG Pooling, ein Teilprojekt im Verbund der Runden Group (die interne Agentur wird nicht genannt). Zeitform für alles zu WBG: Vergangenheit, keine Aussage, wie es heute läuft.

## 1. Aussage

Wenn Systeme nicht miteinander reden, baue ich die Verbindung, und wo nichts Fertiges passt, das Werkzeug dazu; bei WBG Pooling habe ich das für die Runden Group getan.

## 2. Text je Halt

Vier Halte. Der Text steht auf den Falzseiten des Leporellos (Maßstab Treppe und Leporello), keine Schrift auf Gerätedeckeln, Kinn oder Zarge. Jede Seite ist ein ganzer Satz oder zwei.

| Halt | Motiv im Bild | Text (wörtlich) | Ereignis bei Ankunft |
|---|---|---|---|
| 1 | Website-Bildschirm links, daneben das Gerätebrett mit CRM, ERP und Bewerbermanagement, Namensschilder der Geräte | Wenn Website, CRM und Warenwirtschaft nicht miteinander reden, baue ich die Verbindung. Und wo keine Standardsoftware passt, das Werkzeug dazu. | Seite 1 steht auf; die Kabel laufen vom Bildschirm über die Zarge und stecken in CRM und Bewerbermanagement. Das ERP-Kabel bleibt noch lose. |
| 2 | ERP-Gerät mit runder Buchse, davor der Stecker | Passt der Anschluss nicht, baue ich das Zwischenstück, das ihn passend macht. | Seite 2 klappt auf; der Stecker stößt an der runden Buchse an, zieht sich zurück, das rote Adapterstück faltet sich auf und rastet ein, dann steckt der Stecker. |
| 3 | Portal-Bildschirm „Sales Center“ und Drehteller mit Produkt | Bei WBG Pooling, einem Teilprojekt im Verbund der Runden Group, habe ich 360-Grad-Produktansichten und ein geschütztes Sales Center für den Vertrieb umgesetzt. Kopf der Seite: „WBG Pooling · 2023 bis 2025“ (klein, grau, gesperrt, wie im Bestand). | Seite 3 steht auf; der Drehteller hebt sich, das Produkt faltet sich auf und dreht sich beim Scrollen. |
| 4 | Login-Tafel mit Schloss, Kabel zu Salesforce (CRM) und Concludis (Bewerbermanagement) | Das Sales Center beruhte auf meiner eigenen WebDeck-Lösung und war an Salesforce und Concludis angebunden. | Seite 4 steht auf; der Bügel des Schlosses rastet ein, die beiden Kabel stecken in die zweiten Buchsen von CRM und Bewerbermanagement. Danach erscheint unter dem Satz der Link „Mail schreiben“ (Ziel: Kontakt, mindestens 44 px hoch); er ist der einzige Hinweis auf den Kontakt, ein Einladungssatz steht nicht davor. |

Der frühere Einladungssatz zum Schluss von Halt 4 entfällt (Erik, 05.11.2026); es bleibt nur der Link „Mail schreiben“.

Prüfung gegen die Regeln: Der Leistungssatz steht nur in Halt 1. Die Runden Group erscheint nur als Auftraggeber im Verbund, im Werdegang kommt sie später mit anderem Aspekt (Station). ERP/Warenwirtschaft nur im Leistungssatz und als Sinnbild in Halt 2; es wird kein ERP-Projekt behauptet. Die Karte am Monitor zeigt nur Namen und kurze Zeile, keiner der Sätze steht dort.

## 3. Modelle und Anordnung

Alle Modelle sind in `schnittstellen.js` vorhanden und bleiben in ihrer Lage (Brett x −1,3 bis 18,6, hochkant bis 17,8; Geräte x −0,8 / 2,6 / 6,0, z 0 bis −1,5; Portal x ≈ 12,5; Drehteller x 13,9, Radius 2,3; Login-Tafel x 16,9).

- **Beibehalten:** Website-Bildschirm, Gerätebrett, drei Geräte (CRM, ERP, Bewerbermanagement), Kabel und Stecker, Adapter, Portal-Bildschirm, Drehteller, Login-Tafel mit Schloss, Leporello.
- **Änderung 1:** Das Leporello bekommt vier statt drei Seiten (bisher Satz 1, „Wo ein gekauftes Werkzeug …“, WBG-Seite). Seite 2 trägt den neuen Zwischenstück-Satz, Seite 4 ist neu. Der bisherige zweite Satz (Fallback in `index.html`) entfällt in der Szene, weil er den Leistungssatz doppelt.
- **Änderung 2:** Der bisherige Titel-Halt („brett“, Lettern links vorn) entfällt. Halt 1 ist zugleich Titel und Überblick (Motiv „geraete“ des Bestands).
- **Änderung 3:** Das ERP-Gerät behält Adapter und runde Buchse, bekommt aber kein WBG-Kabel und das Schild „Warenwirtschaft“ (statt „ERP“), damit es als Angebot und nicht als Beleg liest. Die Portal-Zeichnung (`pagePortal`) bleibt, sie zeigt nur allgemeine Beschriftungen.
- **Änderung 4:** Bildschirm- und Tafelinhalte als HTML am Halt (nach `SZENENBAU.md`), die Canvas-Texturen dienen unterwegs. Die Falzseiten sind echtes HTML.
- **Haltepunkte (feste Kamera):** je Halt ein Motiv ganz im Bild, frontal vor der Falzseite, Sicherheitsrand Breitbild .06, hochkant .05. Motive aus `werkzeug/beats/schnittstellen.mjs`: Halt 1 `geraete`, Halt 2 `erp`, Halt 3 Portal und Drehteller (Teil von `wbg`), Halt 4 Login-Tafel und Kabelenden (Teil von `wbg`). Die Motivkästen für 3 und 4 sind neu zu schneiden.

## 4. Weg des Punktes

Nach `SZENENBAU.md`: nur achsparallele Geraden und Viertelkreise (Radius mindestens .045), Stecker an Geräten, im Gerät keine Linie, Punkt auf jeder Fahrt sichtbar. Der Bestand läuft noch mit weichen Kurven und muss auf Tron umgelegt werden. Koordinaten sind Vorschlag der Bahn, der Bau prüft die Abstände zu Bauteilen.

1. **Eintritt vom Ring:** gerade von links (−x) auf Höhe z ≈ 4,5 zwischen Leporello und Zarge, Viertelkreis zur Brettkante, dann mit einem Viertelkreis aufs Brett (Hub, Platte y 0,5).
2. **Halt 1:** vorn am Website-Bildschirm; der Punkt steckt dort ein, von hier laufen die Kabel.
3. **Zu Halt 2:** gerade nach +x vor den Geräten entlang bis vor das ERP, Punkt wartet vor der Buchse (Linie endet wie ein Stecker).
4. **Zu Halt 3:** weiter nach +x über das Kabelbündel hinweg (Bündel längs der Zarge, z 2,5 bis 3,3), Viertelkreis nach hinten (−z) vor dem Drehteller, Stecker am Portal-Bildschirm.
5. **Zu Halt 4:** gerade nach +x am Drehteller vorbei, Viertelkreis zur Login-Tafel; dort steht der Punkt.
6. **Austritt zum Ring:** von der Login-Tafel nach +x und Viertelkreis über die rechte hintere Ecke hinunter, auf dem Boden gerade weiter zur Szene 5 Gestaltung. Der Punkt bleibt dabei sichtbar, die Linie zeichnet sich erst bei Abfahrt.

## 5. Tempo (Vorschlag in Sekunden)

Richtwert der Eröffnung: Fahrten 1,5 bis 3 s. Lesezeit etwa 3 s plus 0,25 s je Wort, danach Ereignis.

| Halt | Fahrt | Ereignis | Lesehalt gesamt | Wörter |
|---|---|---|---|---|
| 1 | 2,5 (Eintritt, Hub aufs Brett) | 2,0 (Kabel stecken) | etwa 8 | 23 |
| 2 | 2,0 | 2,5 (Adapter faltet, rastet ein) | etwa 6 | 13 |
| 3 | 2,5 | 2,0 (Drehteller dreht sich beim Scrollen weiter) | etwa 9 | 24 |
| 4 | 2,0 | 1,5 (Schloss, Kabel), danach Link 0,5 | etwa 9 | 23 |
| Austritt | 2,5 | – | – | – |

Die Halte warten auf den nächsten Schritt; ein Klick oder Scrollstoß ist ein Halt. Die Lesezeit ist Orientierung, nicht Zwang.

## 6. Anschluss

Lage auf dem Ring: zwischen 3 Shops und 5 Gestaltung, Eintritt aus der Richtung von Gerwing, Austritt zur Gestaltung. Speiche von der Karte: ja, wie für jede Leistungsszene; die Station „Schnittstellen“ ist ein Link, der Sprung landet an Halt 1. Die genaue Ringecke ist [offen], bis die Lage aller Szenen festliegt. Ausgang: Halt 4 schließt mit dem Mail-Link, der Punkt läuft danach ohne weiteren Text zur Gestaltung.

## Handy hochkant

- Brett hochkant bis x 17,8, Motive 3 und 4 mit den Maßen `Mn` (Bestand); jeder Halt zeigt ein Motiv, nicht zwei Geräte-Gruppen zugleich.
- Falzseiten frontal und über dem Motiv, Schrift mindestens 15,5 px wie auf dem Tablett der Eröffnung, nichts abgeschnitten.
- Halt 1 zeigt das Brett im Überblick mit lesbaren Schildern (nicht kleiner als 12 px); falls das Brett zu klein wird, zeigt Halt 1 nur Bildschirm und CRM.
- Link „Mail schreiben“ mit Trefferfläche mindestens 44 px, über dem unteren Bildrand.
- Austritt hochkant: der Punkt bleibt im Bild, die Kamera folgt über die Spur und kippt nicht.

## Offene Punkte

- [offen] Gilt „habe ich umgesetzt“ für 360-Grad-Ansichten und Sales Center als Eriks Anteil am Teilprojekt? Die Tatsachen sind belegt (Projektseite), die Grenze des Anteils im Verbund nicht; Erik prüft Wortlaut von Halt 3.
- [offen] Halt 4: „beruhte auf meiner eigenen WebDeck-Lösung“ stützt sich auf die Projektseite (Custom-Plugin, Basis des Sales Centers). Ob WebDeck in der Szene genannt werden soll oder nur „eigenes Werkzeug“, entscheidet Erik.
- [offen] Halt 2 ist ein Sinnbild (Zwischenstück), keine Tatsachenbehauptung zu einem Projekt. Erik entscheidet, ob der Satz bleibt oder die Szene dort ohne Text auskommt.
- [offen] Schild „Warenwirtschaft“ am ERP-Gerät: reicht das, um keinen ERP-Beleg nahezulegen?
- [offen] „2023 bis 2025“ im Seitenkopf: Der Fallback nennt es, die Zahl muss mit dem Werdegang übereinstimmen (Runden Group 2023 bis 2025).
- [offen] Kontaktziel des Links: eigene Mailadresse oder die Kontaktstation? Die Kopfzeile bietet Kontakt ohnehin an.
- [offen] Ringecke und Speiche der Szene (hängt an der Lage aller Szenen).
- [offen] Beim Umbau auf Tron müssen die Bahn und der Hub über das Kabelbündel gemessen werden (`linie-pruefen.mjs`, `haltepunkte-pruefen.mjs`).
