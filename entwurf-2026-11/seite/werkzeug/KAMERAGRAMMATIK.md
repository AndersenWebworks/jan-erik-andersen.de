# Kameragrammatik für die scrollgesteuerte Seite

Zweck: Regelwerk, nach dem das Storyboard geplant und die Kamera gebaut und gemessen wird.
Kennzeichnung: **[Q]** = in geöffneter Quelle belegt (Nummer, siehe Abschnitt 8). **[V]** = Vorschlag, Vermutung oder Modellwissen, nicht belegt, im Test zu prüfen.

## 1. Einstellungsgrößen

Eine Einstellungsgröße sagt, wie viel vom Motiv im Bild ist. Sie hängt an Abstand und Brennweite [Q2].

- **Totale** (Überblick, zeigt die Umgebung, dient als "establishing shot" [Q2]): Zu Beginn jeder Szene und bei Szenenwechsel. Beispiel: ganzer Schreibtisch mit Regal dahinter. Am Handy ist Text hier unlesbar, also nur Orientierung, nie Text darin. [V]
- **Halbtotale** (Hauptmotiv ganz im Bild, Umfeld noch angedeutet): Standard-Einstellung für Handlung, z. B. Tablet mit Hand. Kurzer Text (Kernsatz, höchstens 8 Wörter) ist lesbar. [V]
- **Nah** (Motiv füllt den Großteil): Für das, was der Besucher lesen oder erkennen soll, z. B. Tablet-Bildschirm. Hochkant ist Nah die Regel, weil 390 px Breite wenig Platz lassen. [V]
- **Detail** (nur ein Teil, z. B. ein Knopf, eine Zeile): Für die Pointe, selten, kurz. Kein Anschnitt, der das Motiv unkenntlich macht. [V]
- Hochkant und Breitbild brauchen **verschiedene** Größen für dieselbe Szene: Was am Desktop Halbtotale ist, ist am Handy Totale. Die Kamera muss pro Format den Abstand ableiten, nicht übernehmen. [V]
- Abwechslung: nicht dreimal dieselbe Größe hintereinander; Rhythmus Totale, Halbtotale, Nah, dann Wechsel. [V]

## 2. Motivierte Kamerabewegung

Grundsatz: Jede Bewegung hat einen Grund im Bild (der rote Punkt wandert, etwas erscheint, ein neues Motiv wird wichtig). Ohne Grund steht die Kamera (mit Drift, siehe 3). [V, übliches Handwerk]

- **Fahrt** (Dolly: Kamera bewegt sich auf das Motiv zu oder weg [Q2]): der Standard, erzeugt echte Parallaxe in 3D. Beispiel: vom Tisch zum Tablet heranfahren, wenn der Punkt dort landet.
- **Schwenk** (Kamera dreht sich auf der Stelle): nur um einem Ereignis zu folgen oder zwei Orte zu verbinden. Kurz und mit Ziel.
- **Zoom** (Brennweite ändern): in three.js vermeiden, wirkt flach und billig; Fahrt statt Zoom. [V]
- **Drift** (sehr langsame Restbewegung, z. B. 0,5 bis 1 % Bildbreite je Halt): hält das Bild lebendig, ohne eine Aussage zu machen.
- **Blick eilt voraus** (Lead Room: vor dem Motiv in Bewegungs- oder Blickrichtung mehr Platz lassen [Q3]; Cinemachine "Lookahead Time" sagt voraus, wo das Ziel in x Sekunden ist [Q1]): Der Blickpunkt der Kamera läuft vor dem Punkt, nicht hinterher. Nachlaufen wirkt träge, Vorauslaufen wirkt führend. Lookahead zu groß verstärkt Zittern, deshalb glätten [Q1].

## 3. Tempo und Halt

- Lesetempo: Erwachsene lesen still etwa 295 bis 355 Wörter/Minute (5 bis 6 W/s) [Q4], am Bildschirm eher ~180 WpM (3 W/s, ältere Studien) [Q4]. **[V]** Planwert für Bildunterschrift im Bild, die erst entdeckt werden muss: 2,5 W/s plus 0,6 s Findezeit. Beispiel: 12 Wörter = 4,8 + 0,6 = rund 5,4 s Halt.
- Der Halt beginnt, wenn Text voll sichtbar und die Kamera ruhig ist, nicht beim Einblenden. [V]
- Ease-in-out für Fahrten: sanft anfahren, sanft bremsen. Keine linearen Starts. [V]
- Kein Stillstand: im Halt leichter Drift (Abschnitt 2). Dauerbewegung am Rand der Wahrnehmung, Text bleibt lesbar, wenn Drift klein ist. [V]
- Schnell scrollende Besucher: Halt in Scrollweg gedacht, nicht in Zeit (Abschnitt 6). Der Pudding warnt, dass am Handy zu lange Strecken ermüden [Q8]. Kurz halten.

## 4. Blickführung und Bildaufbau

- Das Ereignis (Punkt, Textstelle, bewegtes Teil) ist das Ziel der Bildführung. Alles andere ordnet sich unter. [V]
- Drittelregel: Wichtiges auf Drittellinien oder Schnittpunkten statt starr in der Mitte [Q3]. Für Web-3D: Ereignis liegt im mittleren Drittel oder auf einem Schnittpunkt, nie am Rand.
- Cinemachine als Modell: **Dead Zone** = Bereich, in dem sich das Ziel bewegen darf, ohne dass die Kamera nachführt; **Soft Zone** = Randbereich, in dem die Kamera das Ziel zurückholt, gedämpft; Screen Position = Mittelpunkt dieses Bereichs [Q1]. Übertragung **[V]**: Dead Zone ±8 % der Bildgröße um die Zielposition (Bildmitte oder Drittelpunkt), Soft Zone bis ±30 %; außerhalb ist ein Fehler.
- Motiv ganz im Bild, kein Anschnitt an Bildrand, außer bewusst (Detail). Rand-Sicherheit 5 % (am Handy 6 %, wegen Browserleisten). [V]
- Lead Room: Blickrichtung der Figur oder Wanderrichtung des Punkts bekommt mehr Platz [Q3]. Text der Bildunterschrift darf das Ereignis nicht verdecken. [V]
- Hochkant: Gestapelt statt nebeneinander denken; Motiv oben, Bildunterschrift unten, Bildmitte frei für das Ereignis. [V]

## 5. Übergänge und Kontinuität

- Jeder Szenenwechsel hat einen **Grund** (Punkt wandert hin, Linie führt, Blickachse zeigt hin). Keine Sprünge. [V]
- Blickachse halten: nicht in die Gegenrichtung wechseln. Entspricht der 180-Grad-Regel: Kamera bleibt auf einer Seite der Handlungslinie, sonst verliert der Betrachter die Orientierung [Q5]. Beispiel: Wenn die Fahrt von links nach rechts lief, Folgeszene nicht von rechts nach links aufbauen.
- Blickanschluss (Eyeline Match): Zeigt etwas in eine Richtung, liegt das nächste Motiv dort [Q5]. Beispiel: Der Punkt blickt zum Regal, die nächste Einstellung zeigt das Regal.
- Bewegungsanschluss (Match on Action): Bewegung läuft über den Wechsel hinweg weiter, gleiche Richtung und gleiche Phase [Q5].
- Vorher Totale, dann näher: Beim Ortswechsel kurz zurückziehen (Überblick), damit Raumbeziehung klar bleibt. [V]

## 6. Besonderheiten scrollgesteuerter Kamera

- **Scrollfortschritt ist die Zeit.** Der Besucher bestimmt das Tempo, Stillstand beim Scrollen = Stillstand der Animation [Q8b]. Deshalb alle Zeitangaben in Scrollweg (vh oder px) umrechnen. Am Handy keine vh-Einheiten für Trigger, weil sich Browserleisten ändern; px aus `window.innerHeight` ableiten [Q8].
- **Halte-Plateaus:** Stellen, an denen die Kurve flach ist (Parameter ändert sich über eine Strecke kaum). Dort wird gelesen. Plateau-Länge in vh planen (Abschnitt 7).
- **Getrennte Kurven** für Position und Blickpunkt: Der Blick darf früher ankommen als die Position (Abschnitt 2). [V]
- **Interpolierend statt ausgleichend:** Die Kurve muss durch die Schlüsselpunkte laufen, sonst verfehlt die Kamera das Ereignis. Zu nehmen: monotones kubisches Hermite, das die Monotonie der Daten bewahrt und nicht überschwingt [Q6], bzw. Catmull-Rom mit zentripetaler Parametrisierung (α = 0,5), die in einem Segment keine Schleifen, Selbstschnitte oder Spitzen erzeugt [Q7]. In three.js kennt `CatmullRomCurve3` die Typen centripetal, chordal, catmullrom (Modellwissen, Doku-Seite war nicht auswertbar [V]).
- Für den Zeitverlauf (Fortschritt auf Kurvenparameter) monoton interpolieren, sonst fährt die Kamera rückwärts. [V]
- **Normalisierte Eingabe:** Scroll auf 0 bis 1 normieren, Trackpad, Mausrad und Touch gleich behandeln, Sprünge im Wert begrenzen (Rate-Limit/Dämpfung), damit Mausrad-Stufen kein Ruckeln erzeugen. [V]
- Abstand aus Bildhöhe und Seitenverhältnis berechnen, nicht fest (Abschnitt 1).

## 7. Messbare Kriterien (alle Werte VORSCHLAG, nach ersten Messungen anpassen)

Prüfbar je Ereignis (Lesestelle, Beat, Bewegung) und je Format 390x844 (hochkant) und 1440x900 (Breitbild):

| Nr | Kriterium | Vorschlag |
|----|-----------|-----------|
| K1 | Ereignisort im Bild | 100 % der Hüllbox innerhalb Bild minus Randsicherheit 5 % (Handy 6 %) |
| K2 | Nähe zur Mitte | Mittelpunkt innerhalb Bildmitte ±25 % (Breite) und ±30 % (Höhe); Drittelpunkt zulässig |
| K3 | Mindestgröße Motiv | Ereignishüllbox ≥ 25 % der Bildhöhe (Detail ≥ 35 %); Totale ausgenommen: Hauptmotiv ≥ 12 % |
| K4 | Textgröße | gerenderte Schrift ≥ 14 px (Handy ≥ 15 px); Lesestellen im 3D-Bild: Glyphenhöhe ≥ 14 px auf dem Schirm |
| K5 | Mindesthaltezeit | Halt ≥ 0,6 s + Wörter / 2,5 s; in Scrollweg: ≥ 0,4 vh je Wort, mindestens 25 vh |
| K6 | Ruhe im Halt | Kamerabewegung im Halt ≤ 1 % Bildbreite je Sekunde Lesezeit, keine Drehung > 1° |
| K7 | Ruck | keine Geschwindigkeitssprünge: Beschleunigung stetig, Ruck-Spitze ≤ 2x Median; keine Richtungsumkehr ohne Halt |
| K8 | Tempo der Fahrt | Bildmitte bewegt sich höchstens 1,2 Bildhöhen je 100 vh Scroll |
| K9 | Vorlauf | Blickpunkt erreicht das Ereignis 5 bis 15 vh vor der Kamera-Position |
| K10 | Verdeckung | Text überdeckt höchstens 10 % der Ereignisbox; Ereignis nicht durch Szenenteile verdeckt |
| K11 | Anschluss | Blickrichtung am Szenenende und -anfang um höchstens 30° verschieden; keine Achsspiegelung |
| K12 | Format | alle Werte K1 bis K11 getrennt für hochkant und Breitbild bestehen |

Hinweis: WCAG 2.2 legt keine Mindestschriftgröße fest (Text-Abstände sind relativ zur Schrift) [Q9]; die 14 px sind daher eine eigene Setzung.
K5 ergibt sich aus Abschnitt 3 (Leserate 2,5 W/s ist eine vorsichtige Setzung unter den Studienwerten [Q4]). Alle Zahlen vor Einsatz an 3 bis 5 echten Szenen gegenprüfen.

## 8. Quellen

Tatsächlich geöffnet (Abruf per WebFetch am 27.10.2026); der Inhalt wurde dabei von einem Zusammenfassungsmodell ausgewertet, nicht vollständig gelesen. Alle ohne Konto, frei zugänglich.

- Q1 Cinemachine (Unity) Position Composer: https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html (Dead Zone, Soft Zone, Lookahead)
- Q2 Shot (filmmaking), Wikipedia (CC BY-SA): https://en.wikipedia.org/wiki/Shot_(filmmaking) (Größen, Dolly; Pan/Tilt/Zoom dort nicht erklärt)
- Q3 Rule of thirds, Wikipedia (CC BY-SA): https://en.wikipedia.org/wiki/Rule_of_thirds (Lead Room dort sinngemäß, nicht unter dem Begriff)
- Q4 Words per minute, Wikipedia (CC BY-SA): https://en.wikipedia.org/wiki/Words_per_minute (Lesetempo; Bildschirmwerte stammen aus Studien vor 1992)
- Q5 Continuity editing, Wikipedia (CC BY-SA): https://en.wikipedia.org/wiki/Continuity_editing
- Q6 Monotone cubic interpolation, Wikipedia: https://en.wikipedia.org/wiki/Monotone_cubic_interpolation
- Q7 Centripetal Catmull-Rom spline, Wikipedia: https://en.wikipedia.org/wiki/Centripetal_Catmull%E2%80%93Rom_spline
- Q8 The Pudding, Responsive scrollytelling best practices: https://pudding.cool/process/responsive-scrollytelling/ (kein Wort zu Textgrößen)
- Q8b scrollytelling.ai, nur als Suchtreffer-Zusammenfassung gesehen, Seite selbst nicht geöffnet: https://scrollytelling.ai/what-is-scrollytelling/ (Aussage "Scroll stoppt, Animation stoppt" daher nur aus dem Suchauszug)
- Q9 WCAG 2.2, Text Spacing (W3C): https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html (nur Negativbefund)

Geöffnet, aber ohne brauchbaren Inhalt: three.js-Doku (nur Navigation) https://threejs.org/docs/#api/en/extras/curves/CatmullRomCurve3; Fritsch-Carlson (Wikipedia, 404).

**Vermutung / Modellwissen (nicht belegt):** alle Zahlen in Abschnitt 7; Planwert 2,5 W/s; Dead/Soft-Zone-Prozente; Regeln zu Zoom vs. Fahrt, Drift-Maß, Rhythmus der Einstellungsgrößen, Hochkant-Aufbau; die Parameter von `CatmullRomCurve3`; Normalisierung der Scroll-Eingabe. Film-Handwerk (Abschnitte 1, 2, 5) stützt sich auf Wikipedia, nicht auf Lehrbücher; ein Fachbuch (z. B. Mascelli, "The Five C's of Cinematography") wurde nicht geöffnet.
