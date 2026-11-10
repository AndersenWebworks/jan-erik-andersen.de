# Texte der 3D-Website, Neufassung (Entwurf, 10.11.2026)

Gegenüberstellung alt/neu für alle sichtbaren Texte der Szenen 0 bis 9. Nichts davon ist eingebaut. Quelle der alten Texte: `seite/inhalt/*.js` (wörtlich) und `TEXTE-LEISTUNGEN.md`. Reihenfolge und Halte: `haltepunkte/register.js`.

Leitlinien, nach denen geschrieben ist: Erik schreibt in Ich-Form, Besucher werden mit „Sie“ angesprochen. Die Texte sprechen die Lage der Kunden an und stellen weniger fest. Kein „im Web seit“, kein „Web-Betreuer“, kein Arzt-Vergleich, keine Geviertstriche, keine Emojis. Eine Kontaktaufforderung (Mailadresse, „Schreiben Sie mir“, „Mail schreiben“) steht nur in der Szene Kontakt. Fachnamen und Kundensysteme stehen höchstens als kleiner Beleg. Was ich nicht belegen kann, steht als [OFFEN: Frage].

Schreibweise der Blöcke: „Alt:“ ist wörtlich aus dem Bestand, „Neu:“ der Vorschlag, „Anmerkung:“ nur wo etwas zu klären oder zu beachten ist. Die Zeilenumbrüche für Breitbild und hochkant sind nicht gesetzt; sie rechnet der Layoutcode (Prüfung danach mit `werkzeug/inhalt-pruefen.mjs`). Wo ein Text deutlich länger als der alte ist, steht es in der Anmerkung.

---

## Szene 0 · Eröffnung

Register: start, kern, tablett1, tablett2, tablett3, karte, rechner, ausgang (8 Halte). Sichtbaren Text haben 6: start, kern, tablett1 bis tablett3, karte. Ohne Text: rechner (nur Statuspunkt) und ausgang. Die Wortmarke „Jan-Erik Andersen.“ bleibt unverändert, ebenso die Bedienwörter des Posteingangs („Posteingang“, „neu“, „Alles gelesen“, „Keine Nachricht geöffnet“, „Von“). Das Website-Mockup in `mockup.js` (satz1 bis satz3) wird in `eroeffnung.js` nur importiert, nicht gezeichnet; es ist deshalb hier nicht aufgeführt.

### Halt start · Unterzeile unter dem Namen

Alt: „Webentwicklung · Raum Plau am See · remote“ (hochkant zwei Zeilen: „Webentwicklung“ / „Raum Plau am See · remote“)

Neu: „Websites, Shops und alles dazwischen · Raum Plau am See · remote“ (hochkant: „Websites, Shops und alles dazwischen“ / „Raum Plau am See · remote“)

Anmerkung: Gleiche Rolle wie vorher (Ortszeile), nur mit mehr Ton. Passt die Zeile breit nicht mehr, genügt „Websites und Shops · Raum Plau am See · remote“.

### Halt kern · Kernsatz (drei Zeilen)

Alt: „Ich entwickle Websites und Onlineshops, binde sie an Ihre übrigen Systeme an und betreue sie, solange sie laufen.“

Neu: „Ich baue Websites und Onlineshops, / die sich mit Ihren übrigen Systemen vertragen, / und bleibe dabei, solange sie laufen.“

Anmerkung: Gleiche Zeilenzahl und etwa gleiche Länge. „anbinden“ ist als „vertragen“ gesagt, damit niemand ein Fachwort lesen muss.

### Halt tablett1 · Mail der Agentur

Alt: Von „Agentur“. Betreff: „Entwickler für Shopprojekt gesucht“. Text: „Unser Team ist ausgelastet, und der Kunde will im Frühjahr live gehen. Können Sie die Shoplogik und die Anbindung an die Warenwirtschaft übernehmen?“ Antwort: „Gern. Ich steige als Entwickler in Ihr Projekt ein.“

Neu: Von „Agentur“. Betreff: „Shopprojekt: wir brauchen Verstärkung“. Text: „Unser Team ist voll ausgelastet, und der Kunde will im Frühjahr live gehen. Der Shop muss sich außerdem mit der Warenwirtschaft verstehen. Können Sie das übernehmen?“ Antwort: „Gern. Ich steige bei Ihnen ein.“

Anmerkung: Der Betreff darf höchstens zwei Zeilen lang werden (Prüfung in `inhalt-pruefen.mjs`).

### Halt tablett2 · Mail des Unternehmens

Alt: Von „Unternehmen“. Betreff: „Unsere Website ist in die Jahre gekommen“. Text: „Die Inhalte sollen bleiben, und bei Google soll nichts verloren gehen. Wer kümmert sich danach darum?“ Antwort: „Ich bringe sie auf den heutigen Stand und betreue sie danach weiter.“

Neu: Von „Unternehmen“. Betreff: „Unsere Website ist in die Jahre gekommen“. Text: „Die Texte sollen bleiben, und bei Google darf nichts verloren gehen. Und wer schaut danach nach der Seite?“ Antwort: „Ich bringe sie auf den heutigen Stand und sehe auch danach nach ihr.“

### Halt tablett3 · Mail des Teams

Alt: Von „Team“. Betreff: „Verstärkung für unser Webteam“. Text: „Wir suchen jemanden remote, ein paar Tage die Woche, für die nächsten Monate.“ Antwort: „Gern. Ab wann brauchen Sie mich?“

Neu: Von „Team“. Betreff: „Hilfe im Webteam gesucht“. Text: „Wir suchen jemanden, der ein paar Tage die Woche mitzieht, remote, für die nächsten Monate.“ Antwort: „Gern. Ab wann soll ich anfangen?“

### Halt karte · Übersicht auf dem Monitor

Alt (Überschrift und Kopfzeile): „Übersicht“; Start „Eröffnung“ mit „Sie sind hier“; Kopfzeile rechts „Übersicht“ und „Kontakt“. Hinweis (nur Breitbild): „Station wählen oder weiterscrollen“.

Neu: Unverändert bleiben „Übersicht“, „Eröffnung“, „Sie sind hier“ und die Kopfzeile. Hinweis: „Station wählen oder einfach weiterscrollen“.

Alt (Stationen, Name / zweite Zeile, die zweite Zeile steht nur im Breitbild):
1. Neue Website / „Von Konzept bis Livegang“
2. Migration / „Inhalte und Adressen ziehen mit“
3. Shops / „Gerwing“
4. Schnittstellen / „WBG“
5. Gestaltung / „Erscheinungsbild und Oberflächen“
6. Betreuung / „Laufend aktuell“
7. Werdegang / „Stationen und Referenzen“
8. Zusammenarbeit / „So läuft ein Projekt“
9. Kontakt / „Mail, Telefon, LinkedIn“

Neu (Namen bleiben, die zweite Zeile ändert sich):
1. Neue Website / „Von der ersten Idee bis zum Livegang“
2. Migration / „Alles zieht mit um“
3. Shops / „Wenn Standard nicht reicht“
4. Schnittstellen / „Systeme, die miteinander reden“
5. Gestaltung / „Entwurf und Bau aus einer Hand“
6. Betreuung / „Damit alles weiterläuft“
7. Werdegang / „Wer hier baut“
8. Zusammenarbeit / „So arbeiten wir zusammen“
9. Kontakt / „Hier erreichen Sie mich“

Anmerkung: Kunden-/Systemnamen (Gerwing, WBG) stehen nicht mehr auf der Karte, weil WBG kein Kunde versteht; sie bleiben als Beleg in den Szenen. „Schnittstellen“ als Stationsname ist ein Fachwort. Alternative für die Karte: „Systeme verbinden“. [OFFEN: Stationsname „Schnittstellen“ behalten oder zu „Systeme verbinden“?] Die Kopfzeile „Kontakt“ und die Station „Kontakt“ sind Navigation, keine Aufforderung; ich habe sie so belassen. [OFFEN: Ist auch die Karte als Navigation zur Szene Kontakt in Ordnung, oder soll dort jeder Verweis entfallen?]

---

## Szene 1 · Neue Website

Register: eingang, wand, onkologie, soundhealing, baeckerei, ausgang (6 Halte). Sichtbarer Text haben 4: wand, onkologie, soundhealing, baeckerei. Titel der Projekte (Onkologie Laatzen, Soundhealing Hamburg, Bäckerei Behrens) und die Adressen bleiben unverändert.

### Halt wand · Leistungssatz auf der Rückwand

Alt: „Vom ersten Gespräch bis zum Livegang aus einer Hand: Konzept, Gestaltung, Technik und Texte. Danach bleibe ich Ihr Ansprechpartner.“

Neu: „Sie erzählen mir, was Sie vorhaben, und am Ende steht Ihre Website im Netz. Alles dazwischen mache ich selbst, und danach bin ich weiter für Sie da.“

Anmerkung: Die Aufzählung „Konzept, Gestaltung, Technik und Texte“ entfällt bewusst. Wer sie vermisst: „… Alles dazwischen mache ich selbst, vom Entwurf bis zum Text, und danach …“.

### Halt onkologie · Monitor

Alt: „Für die hämatologisch-onkologische Praxis in Laatzen habe ich die Website gebaut und betreue sie.“

Neu: „Eine Praxis für Hämatologie und Onkologie braucht eine ruhige, klare Seite. In Laatzen habe ich sie gebaut, und ich betreue sie bis heute.“

Anmerkung: Etwa 40 Zeichen länger; die Front trägt Sätze nur bis `F.zeilenMax`. Falls es nicht passt: „Eine Praxis für Hämatologie und Onkologie braucht eine ruhige Seite. In Laatzen habe ich sie gebaut und betreue sie.“

### Halt soundhealing · Laptop

Alt: „Für Mindblossom und Soundhealing Hamburg habe ich Website und WooCommerce-Shop gebaut und betreue beides.“

Neu: „Wer Klangschalen verkauft, braucht eine Seite mit Ruhe darin und einen Shop, der einfach funktioniert. Beides habe ich für Mindblossom und Soundhealing Hamburg gebaut und betreue es.“

Anmerkung: „WooCommerce“ ist als Fachwort entfallen. „Klangschalen“ steht in der Projektübersicht (Soundhealing Hamburg). [OFFEN: Verkauft der Shop Klangschalen oder in erster Linie Angebote und Kurse? Wenn nicht Klangschalen: „Wer Klang zum Beruf macht, braucht …“.]

### Halt baeckerei · Handy

Alt: „Für die Bäckerei Behrens in Plau am See habe ich die neue Website gebaut und betreue sie.“

Neu: „Die Bäckerei Behrens liegt in Plau am See, bei mir in der Gegend. Die neue Website habe ich gebaut, und ich betreue sie.“

Anmerkung: Der kleine Link „Kontakt“ am rechten Rand der Front (Halt baeckerei) entfällt, er wäre eine Kontaktaufforderung außerhalb der Szene Kontakt. [OFFEN: Link „Kontakt“ in diesem Halt ganz streichen, ja oder nein?] Die Projektübersicht von April führt die Bäckerei noch als „Konzept + Angebot, kein Auftrag“; ich bin dem Drehbuch (Stand 09.11.2026: gebaut und betreut) gefolgt.

---

## Szene 2 · Migration (Modernisierung und Migration)

Register: satz, alt, mit, neu (4 Halte), alle mit Text. Überschrift „Modernisierung und Migration“ bleibt. Die Beschriftungen der beiden Bildschirme (Seite 7 von 80, CASARO, Art.-Nr., Größe, casarotex.de, Artikelnummer, Anmelden, Farbe, Größe, Design, Händlerpreis) bleiben unverändert; sie sind Bedienwörter und belegte Angaben.

Gedanke der Neufassung: Der Katalog aus Papier wird dem neuen Onlinekatalog gegenübergestellt. Wer das liest, soll das Blättern von Seite zu Seite spüren und danach das Eintippen einer Nummer.

### Halt satz · Leistungssatz auf dem Bogen

Alt: „Ihre Website zieht um: auf ein neues System, einen neuen Server oder von Shopify zu WooCommerce. Inhalte, Adressen und alles, was Google schon kennt, kommen mit, und danach läuft sie mit Technik und Gestalt von heute.“

Neu: „Ihre Website braucht ein neues Zuhause: anderes System, anderer Server, anderer Shop. Ich ziehe mit um und nehme mit, was Sie sich aufgebaut haben, Ihre Inhalte, Ihre Adressen, alles, was Google schon kennt. Danach läuft sie mit der Technik von heute.“

Anmerkung: „Shopify zu WooCommerce“ steht nicht mehr im Satz. Das ist der einzige Ort in der Szene, an dem es stand; wer den Beleg dennoch möchte, kann es als kleine Zeile unter den Bogen setzen.

### Halt alt · gedruckter Katalog auf dem Röhrenmonitor

Alt: „CASARO Textil verkauft Sansibar-Heimtextilien an den Fachhandel, und der Katalog dazu war von Hand in einer alten InDesign-Datei gesetzt: 80 Seiten A5, zuletzt nur noch als PDF. Über die Jahre haben sich darin Kleinigkeiten eingeschlichen, etwa Artikelnummern, die zum Nachbarprodukt gehören.“

Neu: „Der Katalog von CASARO Textil, Sansibar-Heimtextilien für den Fachhandel, war ein gedruckter: 80 Seiten A5, von Hand gesetzt, zuletzt nur noch als PDF. Wer etwas suchte, blätterte. Und über die Jahre waren Kleinigkeiten hineingerutscht, zum Beispiel eine Artikelnummer, die zum Nachbarprodukt gehört.“

Anmerkung: „InDesign“ ist als Fachwort entfallen, „von Hand gesetzt“ bleibt. Der Satz „Wer etwas suchte, blätterte.“ ist die Stelle, an der der Unterschied zum Onlinekatalog angelegt wird.

### Halt mit · der Umzug

Alt: „Ich habe die Seiten per Skript ausgelesen, dabei verfälschte Größen und falsche Nummern berichtigt und fehlende Artikel aus älteren Katalogen ergänzt. Bei einer Migration kommt alles mit, sonst wäre es eine neue Website.“

Neu: „Abtippen kam nicht in Frage. Ein kleines Programm hat die Seiten ausgelesen, und beim Durchgehen habe ich verfälschte Größen und falsche Nummern berichtigt und Artikel aus älteren Katalogen ergänzt, die zuletzt fehlten. Bei einem Umzug kommt alles mit, sonst wäre es ein Neubau.“

### Halt neu · Onlinekatalog und Schluss

Alt: „Rund 400 Artikel in rund 50 Produktfamilien stehen nun als Onlinekatalog auf WooCommerce, ohne Kauffunktion. Man filtert nach Farbe, Größe und Design, sucht nach Artikelnummer, und Händler sehen nach der Anmeldung ihre Händlerpreise. Domain, Logo, Kontakt und der PDF-Download bleiben. Wenn bei Ihnen eine Seite umziehen soll, schreiben Sie mir, was alles mitkommen muss.“

Neu: „Im neuen Onlinekatalog tippen Händler eine Artikelnummer ein und sind da. Oder sie filtern nach Farbe, Größe und Design, bis nur noch übrig ist, was sie suchen. Rund 400 Artikel in rund 50 Produktfamilien, und wer angemeldet ist, sieht gleich den Händlerpreis. Das Blättern durch 80 Seiten entfällt. Domain, Logo, Kontakt und der PDF-Download sind geblieben. Was bei einem Umzug alles mitkommen muss, klären wir vorher.“

Anmerkung: Der Link „schreiben Sie mir“ entfällt (Kontaktaufforderung nur in der Szene Kontakt); der Halt endet stattdessen mit einem Satz über das Vorgehen. „Ohne Kauffunktion“ habe ich weggelassen, weil das Wort „Katalog“ es schon sagt und „WooCommerce“ als Fachwort entfällt. Länge: etwa 15 Prozent über dem alten Text; hochkant ist der Halt auf elf Zeilen begrenzt, deshalb notfalls den Satz „Das Blättern durch 80 Seiten entfällt.“ streichen. [OFFEN: Der Livegang ist laut Drehbuch Anfang Dezember 2026. Darf der Text bis dahin in der Gegenwart („tippen Händler … ein“) stehen, oder soll er bis zum Livegang „Händler werden … können“ lauten?]

---

## Szene 3 · Shops (Beleg Gerwing)

Register: eingang, wand, laptop, palette, hallen, ausgang (6 Halte). Sichtbaren Text haben 4: wand, laptop, palette, hallen. Die Überschrift „Pflaster nach Fläche bestellen“ und der Lieferschein (Titel, Hinweis „Beispiel“, Zeilen und Werte) bleiben unverändert; die Werte sind als Beispiel gekennzeichnet.

### Halt wand · Giebelwand

Alt (Kennzeile): „Gerwing · WooCommerce · seit 2023“
Neu (Kennzeile): „Gerwing · Onlineshop · seit 2023“

Alt (Text): „WooCommerce-Shops, die mit Ihrem Geschäft wachsen: Produkte, Zahlungsarten und die Anbindung an Ihre Warenwirtschaft. Für Gerwing habe ich 2023 einen Shop gebaut, der Pflastersteine, Terrassenplatten und Mauersteine so verkauft, wie man sie bestellt: nach Fläche.“

Neu (Text): „Ein Shop soll so verkaufen, wie Ihre Kunden einkaufen. Für Gerwing habe ich 2023 einen gebaut, in dem Pflastersteine, Terrassenplatten und Mauersteine nach Fläche bestellt werden, so wie man sie braucht. Er wächst mit: bei Produkten, Zahlungsarten und der Anbindung an die Warenwirtschaft.“

### Halt laptop · Schild hinter der Fläche

Alt: „Kunden geben ihre Quadratmeter ein, und der Shop rechnet sie in ganze Steine um, auf Wunsch mit Verschnitt. Das tut kein Standardformular.“

Neu: „Ihre Kunden tippen ein, wie viele Quadratmeter sie brauchen. Der Shop rechnet das in ganze Steine um, auf Wunsch gleich mit Verschnitt. Niemand muss selbst nachrechnen, und ein Standardformular kann das nicht.“

### Halt palette · Schild auf dem Steinstapel

Alt: „Aus dem Gewicht der Steine und der Postleitzahl berechnet der Shop die Fracht, noch bevor jemand bestellt.“

Neu: „Der Shop kennt das Gewicht der Steine und die Postleitzahl und nennt die Fracht, bevor jemand bestellt. Eine Überraschung beim Bezahlen gibt es nicht.“

Anmerkung: Das Schild ist auf der Palette knapp (hochkant zuletzt auf 2,12 Breite gebracht). Neu ist etwa 30 Prozent länger; notfalls den letzten Satz streichen.

### Halt hallen · Schriftzug an der Hauswand

Alt: „Die Bestellung geht an den nächstgelegenen Händler, und Kunden finden ihn auch selbst über die Händlersuche. Verkaufen Sie etwas, das sich nicht in ein Formular zwängen lässt, schreiben Sie mir, was es ist.“

Neu: „Die Bestellung geht an den nächsten Händler, und wer lieber selbst vorbeifährt, findet ihn über die Händlersuche. Verkaufen Sie etwas, das in kein Standardformular passt? Dafür baue ich Ihnen den Shop.“

Alt (Kontaktzeile unter dem Schriftzug): „Mail: mail@andersen-webworks.de“ (Link mailto)

Neu: entfällt.

Anmerkung: Die Kontaktzeile ist eine Mailadresse außerhalb der Szene Kontakt und fällt deshalb weg. Prüfen: Das Layout (`SCHILD[f].kontakt`) wird frei.

---

## Szene 4 · Schnittstellen und eigene Werkzeuge

Register: eingang, geraete, erp, wbg, login, ausgang (6 Halte). Sichtbaren Text haben 4, je eine Falzseite des Leporellos: geraete (Seite 1), erp (Seite 2), wbg (Seite 3), login (Seite 4). Zusätzlich sichtbar: die Schilder an den drei Geräten und der Bildschirm „Sales Center“.

Gedanke der Neufassung: Niemand muss WBG, Salesforce oder Concludis kennen. Erklärt wird, was im Betrieb besser wird, wenn Systeme miteinander reden. Namen stehen nur als kleiner Beleg.

### Halt geraete · Seite 1

Alt: „Wenn Website, CRM und Warenwirtschaft nicht miteinander reden, baue ich die Verbindung. Und wo keine Standardsoftware passt, das Werkzeug dazu.“

Neu: „Die Kundendaten stehen hier, die Bestellungen dort, und Ihre Website weiß von beidem nichts? Dann tippt irgendwer ab, und das zweimal. Ich verbinde die Systeme, damit das aufhört.“

### Halt erp · Seite 2

Alt: „Passt der Anschluss nicht, baue ich das Zwischenstück, das ihn passend macht.“

Neu: „Passt der Stecker nicht, braucht es einen Adapter. Wo es den nirgends zu kaufen gibt, baue ich ihn Ihnen, und wo keine fertige Software passt, auch das Werkzeug dazu.“

Anmerkung: Der zweite Halbsatz übernimmt „das Werkzeug dazu“ aus dem alten Leistungssatz (Seite 1), damit es nicht verloren geht.

### Halt wbg · Seite 3

Alt (Kopf, klein, grau): „WBG Pooling · 2023 bis 2025“
Neu (Kopf): unverändert „WBG Pooling · 2023 bis 2025“

Alt (Text): „Bei WBG Pooling, einem Teilprojekt im Verbund der Runden Group, habe ich 360-Grad-Produktansichten und ein geschütztes Sales Center für den Vertrieb umgesetzt.“

Neu (Text): „Für WBG Pooling, das mit Mehrwegbehältern arbeitet, sollten Kunden die Produkte von allen Seiten drehen können, als hielten sie sie in der Hand. Dazu kam ein geschützter Bereich für den Vertrieb, in den nur kommt, wer dazugehört. Beides habe ich umgesetzt.“

Anmerkung: „Teilprojekt im Verbund der Runden Group“ entfällt hier; die Runden Group steht im Werdegang. [OFFEN: Stimmt „arbeitet mit Mehrwegbehältern“ (Projektübersicht: „Mehrwegbehälter-Pooling“) so für die Kundensprache?]

### Halt login · Seite 4

Alt (Text): „Das Sales Center beruhte auf meiner eigenen WebDeck-Lösung und war an Salesforce und Concludis angebunden.“
Alt (Link darunter): „Mail schreiben“

Neu (Text): „Das Sales Center habe ich auf meiner eigenen Lösung aufgebaut. Anfragen von der Website landen darin direkt im Kundensystem der Firma, und offene Stellen holt sich die Seite selbst aus dem Bewerbersystem. Niemand muss etwas zweimal pflegen.“
Neu (kleine Belegzeile darunter, grau): „WebDeck · Salesforce · Concludis“
Neu (Link): entfällt.

Anmerkung: Der Link „Mail schreiben“ entfällt (Kontaktaufforderung). Der Nutzen („Anfragen landen im Kundensystem“, „Stellen kommen aus dem Bewerbersystem“) folgt der Projektübersicht („Salesforce (Web-to-Lead), Concludis (Job-Board API)“). [OFFEN: Stimmt das so, dass Anfragen aus dem Sales Center und der Website per Web-to-Lead in Salesforce landen und die Stellen per Schnittstelle aus Concludis kommen? Wenn nur eine der beiden Richtungen gilt, muss der Satz angepasst werden.]

### Schilder an den Geräten (Fronten)

Alt: „CRM“, „Warenwirtschaft“, „Bewerbermanagement“

Neu: „Kundendaten“, „Warenwirtschaft“, „Bewerbungen“

Anmerkung: Der Bildschirm „Sales Center“ (Titel, „Angemeldet“, Menü, „Produkte“, „360°“, „Anbindungen“, „Salesforce“, „Concludis“, „verbunden“) bleibt unverändert; die beiden Namen sind dort der kleine Beleg.

---

## Szene 5 · Gestaltung

Register: eingang, staffelei, plakat, werke, seite, ausgang (6 Halte). Sichtbaren Text haben 4: staffelei, plakat, werke, seite.

Umbau der Halte, wie von Erik verlangt: NOVUM und Audi bekommen je einen eigenen Halt (der bisherige Halt „werke“ wird geteilt), der Halt „seite“ (diese Website selbst gestaltet) entfällt samt Tafel und kleinem Link „Kontakt“. Damit bleibt es bei vier Halten mit Text: staffelei, novum, audi, plakat. Der Registername „werke“ wird zu „novum“ und „audi“, „seite“ fällt weg, die Zahl der Halte bleibt gleich (6 mit eingang und ausgang). Die Reihenfolge ändert sich: erst die Studienarbeiten, zuletzt das jüngste Projekt (bisher: Plakat zuerst). So lässt sich Eriks Weg ablesen: vom Heft über die Ausstellung bis zu einem ganzen Erscheinungsbild.

### Halt staffelei · Deckblatt, Leistungssatz

Alt: Satz 1: „Entwurf und Umsetzung aus einer Hand.“ Satz 2: „Was gestaltet wird, wird auch genau so gebaut.“

Neu: Satz 1: „Entwurf und Umsetzung bekommen Sie von mir aus einer Hand.“ Satz 2: „Was ich Ihnen vorher zeige, steht hinterher genau so im Netz.“

### Halt novum · Cover (neuer eigener Halt)

Alt (Teil des Halts „werke“): „Das Cover für NOVUM und das Ausstellungsmotiv für „100 Jahre Audi“ habe ich gestaltet.“ Tafelschrift: Titel „NOVUM“, Angabe „Cover“.

Neu: „Angefangen hat es mit Print: In meiner Zeit an der HTK Hamburg habe ich das Cover für das Magazin NOVUM gestaltet.“ Tafelschrift: Titel „NOVUM“, Angabe „Cover, HTK Hamburg“.

Anmerkung: „Magazin“ steht in der Projektübersicht; die Quelldatei liegt im Ordner „Studium“. [OFFEN: Was genau ist NOVUM in einem Satz (Magazin für Grafikdesign?), und war das Cover ein veröffentlichtes Cover oder ein Studienentwurf? Das Drehbuch sagt „Gestaltungsarbeiten aus der Ausbildungszeit, keine Kundenprojekte“.] [OFFEN: Soll das Jahr dazu (die Projektübersicht nennt 2008)? Das Drehbuch hatte Jahreszahlen bewusst gestrichen.]

### Halt audi · Ausstellungsmotiv (neuer eigener Halt)

Alt (Teil des Halts „werke“): s. o. Tafelschrift: Titel „100 Jahre Audi“, Angabe „Ausstellungsmotiv“.

Neu: „Aus derselben Zeit stammt das Motiv für die Ausstellung „100 Jahre Audi“. Aus der Heftseite wurde eine große Fläche, die in einem Raum wirken muss.“ Tafelschrift: Titel „100 Jahre Audi“, Angabe „Ausstellungsmotiv“.

Anmerkung: Der zweite Satz beschreibt, was ein Ausstellungsmotiv ist, nicht mehr; er muss gestrichen werden, falls das Motiv nicht für einen realen Raum gedacht war. [OFFEN: Wurde das Motiv wirklich in einer Ausstellung gezeigt, oder war es eine Studienarbeit zu diesem Anlass? Davon hängt der zweite Satz ab; der erste genügt allein.]

### Halt plakat · Take the Gloves Off (jetzt der letzte Halt)

Alt: „Für das Musiktheaterstück „Take the Gloves Off“ habe ich Logo und Styleguide entworfen, ehrenamtlich.“ Tafelschrift: Titel „Take the Gloves Off“, Angabe „Logo und Styleguide, ehrenamtlich“.

Neu: „Heute entwerfe ich ganze Erscheinungsbilder. Für das Musiktheaterstück „Take the Gloves Off“ habe ich Logo und Styleguide entworfen, das Regelwerk, nach dem alles zusammenpasst, ehrenamtlich.“ Tafelschrift unverändert.

Anmerkung: [OFFEN: Zustimmung der Beteiligten, ob das Projekt gezeigt werden darf (offen laut `docs/ENTWURFSRUNDE-2026-10.md`, Z. 71).]

### Halt seite · Diese Website

Alt: „Auch diese Seite habe ich selbst entworfen und gebaut.“ Tafel „Diese Website“, kleiner Link „Kontakt“.

Neu: entfällt (Entscheidung Erik).

---

## Szene 6 · Betreuung (Betreuung und Absicherung)

Register Breitbild: eingang, titel, uhr, kalender, beleg, ausgang (6 Halte); hochkant zusätzlich „update“ (7 Halte). Sichtbaren Text haben 4 (titel, uhr, kalender, beleg), hochkant zusätzlich das Schild am Bildschirm (update). Überschrift „Betreuung und Absicherung“ bleibt.

Gedanke der Neufassung: Der Bildschirm erzählt eine kleine Geschichte. Ein Update steht an („Update verfügbar“), wird eingespielt, und danach zeigt der Bildschirm den bekannten WordPress-Hinweis „Es gab einen kritischen Fehler auf Ihrer Website.“ Dann folgt die Reparatur, und der Haken erscheint. Der Text handelt von dieser Lücke: Updates sind nötig, weil Sicherheitslücken schnell ausgenutzt werden, und ein blind eingespieltes Update kann die Seite lahmlegen. Dazwischen soll jemand sein, der vorher sichert und hinterher nachsieht.

### Bildschirm · Beschriftungen

Alt: nur das Schild „Update verfügbar“ (die Plugin-Liste besteht aus Platzhalterbalken).

Neu: Ablauf mit drei Zuständen: 1. Schild „Update verfügbar“ (wie bisher). 2. Fehlerbild im Stil von WordPress, Text: „Es gab einen kritischen Fehler auf Ihrer Website.“ 3. Reparatur, Schild: „Wieder in Ordnung“ (wird zum Haken).

Anmerkung: Zustand 2 ist der wörtliche Standardhinweis von WordPress in der Sie-Form; ich habe nichts darin verändert. Das Schild von Zustand 3 ist mein Vorschlag. [OFFEN: Wie soll das Schild nach der Reparatur heißen („Wieder in Ordnung“, „Wiederhergestellt“, „Repariert“)? Und läuft die Reparatur im Bild als Zurückspielen der Sicherung oder als Beheben des Fehlers?]

### Halt titel · Leistungssatz auf dem Bogen (hochkant danach Halt update mit dem Schild)

Alt: „Updates, Sicherheit und Sicherungen laufen regelmäßig, und kleine Änderungen sind schnell erledigt. Sie müssen nicht daran denken.“

Neu: „Vor jedem Update sichere ich Ihre Seite, danach sehe ich nach, ob alles noch läuft. Hakt etwas, bringe ich es in Ordnung. Kleine Änderungen erledige ich nebenbei.“

Anmerkung: Der Satz „Sie müssen nicht daran denken.“ wandert in den Halt kalender. Länge: etwa 15 Prozent über dem alten Text. [OFFEN: Stimmt der Ablauf „vor jedem Update eine Sicherung, danach Sichtprüfung“ so, wie Erik arbeitet? Wenn nicht, den Satz auf das belegte „Updates, Sicherungen und regelmäßiges Nachsehen“ zurückführen.]

### Halt uhr · Tischuhr

Alt: „Bei einer bekannt gewordenen Lücke in einem WordPress-Plugin beginnen die ersten Angriffe oft schon am selben Tag.“

Neu: „Wird in einem WordPress-Plugin eine Lücke bekannt, beginnen die ersten Angriffe oft noch am selben Tag. Warten ist riskant, blindes Aktualisieren auch.“

Anmerkung: Der Sachsatz bleibt (Quelle Patchstack, State of WordPress Security in 2026). Der zweite Satz schlägt die Brücke zum Fehlerbild am Bildschirm. Fünf Zeilen auf der Uhr werden etwa sechs bis sieben.

### Halt kalender · Aufstellkalender

Alt: „Ich halte Ihre Seite deshalb laufend aktuell und sehe regelmäßig nach, ob sie sauber läuft.“

Neu: „Deshalb habe ich Ihre Seite im Kalender: Ich halte sie laufend aktuell und sehe regelmäßig nach, ob alles sauber läuft. Sie müssen nicht daran denken.“

Anmerkung: Kalenderblätter (Jan bis Jun, Mo bis So) bleiben unverändert.

### Halt beleg · drei Schildchen

Alt (Überschrift): „laufend betreut“. Schildchen: „Gerwing, seit 2023“, „Woodshed Studio, seit 2018“, „Dark Fortress, seit 2018“. Text: „Wenn Ihre Seite jemanden braucht, der sich kümmert, schreiben Sie mir.“ (Link „schreiben Sie mir“)

Neu (Überschrift): „laufend betreut“. Schildchen: „Gerwing, seit 2023“, „Woodshed Studio, seit 2018“, „Dark Fortress, seit 2018“ und ein viertes: „und viele mehr“. Text: „Bei diesen Seiten fällt es niemandem auf, dass jemand nachsieht. Genau so soll es sein.“

Anmerkung: Der Link „schreiben Sie mir“ entfällt (Kontaktaufforderung nur in der Szene Kontakt). Das vierte Schildchen „und viele mehr“ ist ein neues Bauteil, das in Betreuung hinzukommt; die Projektübersicht führt über 20 aktive Seiten. [OFFEN: Soll das Schildchen „und viele mehr“ eine Zahl tragen? Ich habe bewusst keine genannt.]

---

## Szene 7 · Werdegang

Register: eingang, stufe1, stufe2, stufe3, stufe4, stufe5, oben, ausgang (8 Halte). Sichtbaren Text haben 6: stufe1 bis stufe5 und oben („Womit ich arbeite“). Der Titel „Werdegang“ bleibt.

Gedanke der Neufassung: Der Weg soll als Weg lesbar sein: ein erster Satz zum Anfang, dann je Stufe ein Schritt weiter. Die Setzstufen (Stationsnamen und belegte Zeiträume) bleiben wie sie sind, weil sie nur Namen tragen.

### Halt stufe1 · Pixel Arrays · HTK Hamburg

Alt: „Angefangen habe ich mit Gestaltung: Mit Pixel Arrays war ich zum ersten Mal selbstständig, mit Webdesign und Fansites für Spiele. Dazu kam das Zertifikat in Multimedia Design bei der HTK Hamburg.“

Neu: „Mein erstes Webprojekt war 1998 ein Schülermagazin. Später habe ich mit Pixel Arrays Websites und Fansites für Spiele gebaut, zum ersten Mal selbstständig, und an der HTK Hamburg das Zertifikat in Multimedia Design gemacht.“

Anmerkung: [OFFEN: Soll das Schülermagazin von 1998 hier stehen? Die Karriere-Notiz im Gedächtnis sagt 1998, das Portrait in `.claude/context/ERIK-PORTRAIT.md` sagt 1999; die Entscheidung liegt bei Erik. Ohne diesen Satz lautet der Text: „Angefangen habe ich mit Gestaltung: Mit Pixel Arrays war ich zum ersten Mal selbstständig, mit Websites und Fansites für Spiele. Dazu kam das Zertifikat in Multimedia Design bei der HTK Hamburg.“]

### Halt stufe2 · Gamersunity · PahuPahu · Games

Alt: „Bei Gamersunity habe ich Portale für Spielefansites gestaltet, Redaktion gemacht und Verantwortung für ein Team getragen. Eigene Spielprototypen entstanden als PahuPahu in Flash und Haxe, später kam Qualitätssicherung bei Goodgame Studios und Deep Silver FISHLABS dazu.“

Neu: „Dann kamen die Spiele. Bei Gamersunity habe ich Portale für Spielefansites gestaltet, Redaktion gemacht und Verantwortung für ein Team getragen. Als PahuPahu habe ich eigene Spielprototypen gebaut, und später habe ich bei Goodgame Studios und Deep Silver FISHLABS Spiele getestet, bevor Spieler sie in die Finger bekamen.“

Anmerkung: „Flash und Haxe“ stehen jetzt in der Wortliste. Zeilenzahl: etwa fünf Prozent mehr, hochkant knapp unter dem Maximum von zwölf Zeilen.

### Halt stufe3 · MediaPunk · Commodule · YOOtheme

Alt: „Danach habe ich Websites für Künstler und Entertainer gebaut (MediaPunk) und Onlineshops (Commodule). Kurz war ich außerdem im Produktsupport bei YOOtheme, dessen Pro-Framework ich bis heute einsetze.“

Neu: „Danach kamen Kunden: Websites für Künstler und Entertainer (MediaPunk) und Onlineshops (Commodule). Kurz war ich außerdem im Produktsupport bei YOOtheme, deren Baukasten für Websites ich bis heute einsetze.“

### Halt stufe4 · Tangram · 2017 bis 2023 · Andersen Webworks · seit 2018

Alt: „Bei der Werbeagentur Tangram war ich von 2017 bis 2023 Frontend-Entwickler, unter anderem für Nissen, EMPORE und das Shop-Frontend von BIG Arbeitsschutz. Seit 2018 arbeite ich daneben selbstständig als Andersen Webworks.“

Neu: „Von 2017 bis 2023 war ich bei der Werbeagentur Tangram und habe gebaut, was Besucher auf den Seiten sehen, unter anderem für Nissen, EMPORE und den Shop von BIG Arbeitsschutz. Nebenher habe ich 2018 Andersen Webworks gegründet.“

### Halt stufe5 · Runden Group · 2023 bis 2025

Alt: „Für die Runden Group habe ich als freier Partner viele Websites und Anwendungen der Firmengruppe umgesetzt.“

Neu: „Zwei Jahre lang war ich als freier Partner für die Runden Group da und habe viele Websites und Anwendungen der Firmengruppe umgesetzt.“

### Halt oben · „Womit ich arbeite“ (Trittfläche)

Alt (Überschrift): „Womit ich arbeite“
Alt (fünf Gruppen): „Plattformen: WordPress, WooCommerce, YOOtheme Pro“ · „Anbindungen: Salesforce, Concludis“ · „Frontend: HTML, CSS, JavaScript“ · „Arbeitsweise: Kundenabstimmung, Projektorganisation, QA und Fehleranalyse“ · „Sprachen: Deutsch (Muttersprache), Englisch (verhandlungssicher)“

Neu (Überschrift): „Womit ich arbeite“

Neu (Kernaussage unter der Überschrift): „Entscheidend ist, was gelöst werden soll. Mit welchem System, ergibt sich, und wenn ich es noch nicht kenne, arbeite ich mich ein.“

Neu (fünf Felder nach Aufgaben, je ein Satz):
1. **Websites und Shops:** „Ich baue sie auf dem System, das zu Ihrer Aufgabe passt, und arbeite mich in jedes andere ein, das schon da ist.“
2. **Anbindungen und Schnittstellen:** „Ich verbinde Ihre Website mit den Systemen, in denen Ihre Daten schon liegen, damit niemand etwas zweimal tippen muss.“
3. **Gestaltung:** „Ich entwerfe Erscheinungsbilder und Oberflächen und baue sie genau so, wie ich sie entworfen habe.“
4. **Spiele und Interaktives:** „Spiele und Anwendungen, die auf Klicks reagieren, baue ich seit den Flash-Zeiten.“
5. **KI-native Arbeit:** „Ich arbeite von Anfang an mit KI-Werkzeugen und weiß, wie Seiten gebaut sein müssen, damit auch KI-Assistenten sie verstehen.“

Neu (darunter, klein, als ruhige Wortliste, gesetzt mit „ · “):
„WordPress · WooCommerce · YOOtheme Pro · Germanized · Shopify (Umzug) · HTML · CSS · JavaScript · three.js · SVG · Schema.org · JSON-LD · WCAG · statisches HTML · GitHub Pages · Salesforce (Web-to-Lead) · Concludis (Job-Board-API) · WebDeck (eigene Lösung) · WebRotate 360° · Figma-Entwürfe umsetzen · Flash · ActionScript 3 · Haxe · HaxeFlixel · Box2D · Flashpunk · Flixel · Playtomic · Claude und weitere KI-Werkzeuge · Deutsch (Muttersprache) · Englisch (verhandlungssicher)“

Anmerkung: Die Wortliste ist aus den Quellen zusammengetragen (Projektübersicht, Projektseite, Leistungsseiten, `vendor/` dieser Seite, Karriere-Notizen); ich habe nichts ergänzt, was dort nicht steht. Die alte Gruppe „Arbeitsweise: Kundenabstimmung, Projektorganisation, QA und Fehleranalyse“ ist als Aufzählung entfallen; ihr Inhalt steckt im Satz zu „Zusammenarbeit“ und im Satz zu Feld 1. [OFFEN: Welche weiteren Werkzeuge gehören dazu (Gestaltung: Adobe-Programme oder Figma? Programmiersprachen wie PHP, Python, Node? Blender für 3D?). Die Quellen belegen sie nicht.] [OFFEN: Sollen Zusätze wie „(Umzug)“ und „(eigene Lösung)“ in der Wortliste stehen oder nur die Namen?] Feld 5: „Seiten, die KI-Assistenten verstehen“ meint die technische Seite; es ist kein Angebot und kein Preis (Hinweis: GEO ist ein Aufpreis, siehe Positionierung). Hochkant braucht die Fläche mindestens 15 px: die Wortliste ist der kritische Punkt, dort eventuell kürzen.

---

## Szene 8 · Zusammenarbeit

Register: eingang, band, agentur, unternehmen, team, ausgang (6 Halte). Sichtbaren Text haben 4: band (Karte und Balken), agentur, unternehmen, team. Die Spaltenköpfe „Agentur“, „Unternehmen“, „Team“ bleiben, sie heißen wie die Absender der Mails in der Eröffnung.

### Halt band · Karte am Band und Satz auf dem Balken

Alt (Karte): „Ich arbeite vollständig remote und nutze aktuelle KI-Werkzeuge, wo sie helfen.“
Alt (Balken): „Entscheidungen und Verantwortung bleiben bei mir, und ausgeliefert wird nur, was ich geprüft habe.“

Neu (Karte): „Ich arbeite ganz remote und nehme KI-Werkzeuge dazu, wo sie mir Arbeit abnehmen.“
Neu (Balken): „Was die KI vorschlägt, entscheide ich, und raus geht nur, was ich selbst geprüft habe.“

Anmerkung: Karte vier Zeilen wie bisher (die Prüfung vergleicht die Zeilenzahl), Balken drei Zeilen.

### Halt agentur · Spalte Agentur

Alt: „Ich arbeite mich in Ihr bestehendes Projekt mit seinen Themes und Plugins ein und halte mich an Ihre Abläufe und Werkzeuge.“

Neu: „Ich lese mich in Ihr bestehendes Projekt ein, in Themes, Plugins und alles andere, und arbeite mit Ihren Abläufen und Werkzeugen. Sie müssen nichts umstellen.“

### Halt unternehmen · Spalte Unternehmen

Alt: „Als Unternehmen sprechen Sie direkt mit mir. Für einfache Vorhaben bekommen Sie ein Angebot, für größere zuerst ein Konzept und, wo es hilft, einen Prototyp, an dem Sie sehen, wie Ihre Seite wird.“

Neu: „Sie sprechen direkt mit mir, ohne Umweg über jemanden, der es weitergibt. Ist das Vorhaben klar umrissen, bekommen Sie ein Angebot. Wird es größer, erarbeiten wir zuerst ein Konzept und, wo es hilft, einen Prototyp, an dem Sie sehen, wie Ihre Seite wird.“

Anmerkung: Etwa 15 Prozent länger. Die Karte ist hier die höchste der Tafel; die Prüfung „Karte höher als die Tafel“ entscheidet. Notfalls: „Sie sprechen direkt mit mir. Ist das Vorhaben klar umrissen, bekommen Sie ein Angebot. Wird es größer, erarbeiten wir zuerst ein Konzept und, wo es hilft, einen Prototyp.“

### Halt team · Spalte Team

Alt: „In Ihrem Webteam arbeite ich auch angestellt in Teilzeit mit, remote und gern auf Zeit.“

Neu: „Fehlt Ihrem Webteam eine Hand, arbeite ich mit, in Teilzeit, remote und gern auf Zeit, auch angestellt.“

---

## Szene 9 · Kontakt

Register: eingang, kontakt, links, kreis (4 Halte). Sichtbaren Text haben 2: kontakt (Überschrift und Satz) und links (die Kontaktwege samt Ort). Ohne Text: eingang und kreis (Schluss am Podest).

Alt (komplett): Überschrift „Schreiben Sie mir, / worum es geht“. Satz: „Derzeit habe ich Kapazität frei, Konditionen nenne ich Ihnen auf Anfrage.“ Wege: „Mail: mail@andersen-webworks.de“, „Telefon: +49 38733 270015“, „LinkedIn: andersen-erik“. Ort: „Ich sitze im Raum Plau am See.“

Hinweise für alle Varianten: Die Kontaktwege (Mail, Telefon, LinkedIn, Links und Beschriftungen) bleiben wörtlich. Keine Antwortzeit wird versprochen. Der Pflegesatz „Derzeit habe ich Kapazität frei“ steht in jeder Variante und gilt nur, solange das stimmt. [OFFEN: Hat Erik zum Livegang noch Kapazität?] [OFFEN: Was ist an der „neu gedachten Szene“ Kontakt gemeint (anderer Aufbau, andere Halte)? Die Varianten gehen vom heutigen Aufbau mit zwei Textblöcken aus und lassen sich jeder in jeden Aufbau übernehmen.]

### Variante A · ruhig und direkt

Überschrift: „Erzählen Sie mir, / was Sie vorhaben“
Satz: „Ein paar Zeilen genügen, den Rest klären wir im Gespräch. Derzeit habe ich Kapazität frei, Konditionen nenne ich Ihnen auf Anfrage.“
Ort: „Ich sitze im Raum Plau am See und arbeite von dort mit Kunden im ganzen Land.“

### Variante B · nach dem Rundgang

Überschrift: „Das war meine Arbeit. / Jetzt sind Sie dran“
Satz: „Wenn Sie bis hierher gekommen sind, haben Sie vermutlich ein Vorhaben, eine alte Seite oder ein Problem, das sich nicht in ein Formular zwängen lässt. Derzeit habe ich Kapazität frei, Konditionen nenne ich Ihnen im Gespräch.“
Ort: „Ich sitze im Raum Plau am See.“

### Variante C · trocken, hamburgisch

Überschrift: „Moin. / Schön, dass Sie hier sind“
Satz: „Ob wir zusammenpassen, merken wir schnell. Schreiben oder anrufen, wie Sie mögen. Derzeit habe ich Kapazität frei, Konditionen nenne ich Ihnen auf Anfrage.“
Ort: „Ich sitze im Raum Plau am See, ziemlich weit von Hamburg, aber mit Hamburger Ohren.“

Anmerkung: Variante C ist die gewagteste. Der Ortssatz („mit Hamburger Ohren“) ist gedacht als Anspielung auf die hamburgische Prägung, ohne Biografie zu erzählen. Fällt sie zu keck aus: „Ich sitze im Raum Plau am See.“ [OFFEN: Soll „Moin“ in die Szene?] Die Zeile „Schreiben oder anrufen, wie Sie mögen“ ist der Kontaktaufruf in dieser Szene, wo er hingehört.

---

## Zählung

Szenen bearbeitet: 10 von 10 (0 bis 9; Register: 10 Einträge).

Halte im Register: 60 Halte im Breitbild (8 + 6 + 4 + 6 + 6 + 6 + 6 + 8 + 6 + 4), hochkant 61 (Betreuung hat dort den zusätzlichen Halt „update“).

Halte mit sichtbarem Text: 42 von 60 Halten (6 + 4 + 4 + 4 + 4 + 4 + 4 + 6 + 4 + 2), dazu hochkant der Halt „update“ mit dem Schild. Bearbeitet: alle 42 plus der Halt „update“ (Schild). Erledigt 42 von 42, dazu 1 von 1 (update).

Die 18 Halte ohne Text (im Register aufgeführt, ohne Inhalt, deshalb ohne Block): Eröffnung rechner und ausgang; je eingang und ausgang bei Neue Website, Shops, Schnittstellen, Gestaltung, Betreuung, Werdegang und Zusammenarbeit (14); Kontakt eingang und kreis (2). Summe 2 + 14 + 2 = 18.

Zwei Halte der Szene Gestaltung ändern ihren Zuschnitt (werke wird novum und audi, seite fällt weg); die Zahl der Halte bleibt, weil „plakat“, „novum“, „audi“ und „staffelei“ zusammen wieder vier Text-Halte ergeben.

## Offene Fragen (gesammelt)

1. Eröffnung, Karte: Stationsname „Schnittstellen“ behalten oder zu „Systeme verbinden“? Ist die Navigation „Kontakt“ in Kopfzeile und Karte in Ordnung?
2. Neue Website, Soundhealing: Verkauft der Shop Klangschalen?
3. Neue Website, Bäckerei: kleinen Link „Kontakt“ ganz streichen?
4. Migration: Gegenwartsform bis zum Livegang Anfang Dezember 2026 in Ordnung?
5. Schnittstellen: „arbeitet mit Mehrwegbehältern“ für WBG in dieser Formulierung richtig? Stimmt der Nutzen (Anfragen in Salesforce, Stellen aus Concludis)?
6. Gestaltung: Was ist NOVUM genau, und war das Cover veröffentlicht? Soll das Jahr dazu? War das Audi-Motiv in einer realen Ausstellung zu sehen? Zustimmung der Beteiligten zu „Take the Gloves Off“?
7. Betreuung: Name des Reparatur-Schilds? Ablauf „Sicherung, Update, Nachsehen“ richtig? Zahl bei „und viele mehr“ bewusst weggelassen, ok?
8. Werdegang: Schülermagazin 1998 (oder 1999) erwähnen? Weitere Werkzeuge für die Wortliste (Gestaltung, Sprachen, Blender)? Zusätze in Klammern ja oder nein?
9. Kontakt: Kapazität zum Livegang? Was ist an der neu gedachten Szene gemeint? „Moin“ ja oder nein?
10. Die Datei `feedback_content_strategy.md`, die im Auftrag genannt ist, liegt nicht im Memory-Ordner; ich habe die Regeln aus dem Auftrag und aus `feedback_im_web_formulierung.md` und `project_positionierung_2026.md` genommen.
