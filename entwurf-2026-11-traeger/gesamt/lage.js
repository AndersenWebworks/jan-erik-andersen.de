// Lage der Modelle und Stellgrößen beider Bühnen in EINER Datei: wer einen Gegenstand anders setzen, die Kamera anders stellen oder den Scrollweg ändern will, ändert nur hier.
// Reine Daten und Rechnung ohne three.js und ohne DOM. Gelesen von modelle-neuewebsite.js, modelle-migration.js, modelle-shops.js, modelle-schnittstellen.js, buehne3d.js (Kamera, Linie) und seite.js (Scrollweg).
//
// Koordinaten wie in den Szenen (entwurf-2026-11/seite/): x rechts, y oben, z zum Betrachter (vorn = +z), Einheit ungefähr 1 dm am Gerät. Formate: d = Breitbild, n = hochkant (Handy, nur technisch).
//
// So setzt man etwas anders:
//   - Gerät verschieben: NW.geraete bzw. MIG.geraete (x Mitte, z Standkante). Bei Neue Website darf der Laptop vor dem Monitor stehen (er verdeckt ihn ein Stück, wie in entwurf-2026-11-einfach).
//   - Größe auf der Seite: *.buehne (welcher Teil der Bühne von den Geräten gefüllt wird, Pixel bzw. Anteile der Höhe). Die Kamera wird auf diesen Ausschnitt gerechnet (buehne3d.js, passen()).
//   - Blick: *.kamera (el = Höhe in Grad, fov = Sichtfeld in Grad).
//   - Scrollweg: alle Szenen wie Migration (Erik, 20.11.2026: „Alle wie Migration“): die Bühne steht sticky, der Scrollstand treibt den Ablauf stufenlos an, vorwärts wie rückwärts. Je Szene *.strecke (Bildschirmhöhen), *.anteil (je Abschnitt von ablauf.js *_PLAN), *.rampe (Textwechsel); Eröffnung: EROEFFNUNG.halt.strecke.
//   - Texte: *.halte (name, oben = Oberkante des Textes oder mitte = Mitte des Textblocks, je als Anteil der Höhe des Bildbands); welcher Text bei welchem Schritt steht, steht in ablauf.js (tx).
//   - Hohe Fenster (16:9): SEITE.band = Höhe des Bildbands als Anteil der Spaltenbreite (Ausschnitte und Texte stehen mittig in der Bühne statt unten bündig mit leerem Drittel darüber).
//   - Transfer (Höhepunkt der Migration): MIG.transfer, Lage der beiden Geräte MIG.geraete, Kamera MIG.kamera.
//   - Shops: SHOP (Lage je Format, Kamera je Halt, Ausschnitt, Texte und Wege der Schritte); Ablauf in szT: ablauf.js SHOP_PLAN.
//   - Schnittstellen: SST (Verschub des zweiten Bretts, Kamera, Ausschnitt, Texte und Wege der Schritte); Ablauf in szT: ablauf.js SST_PLAN.
//   - Seite als Ganzes (20.11.2026): SEITE.breite (Höchstbreite, darüber steht alles mittig in einer Spalte), ANLAUF.weg (der Aufbau des ersten Modells läuft beim Hereinscrollen, kein Halt am
//     Sektionsstart), LINIE.spitze (Spitze der Linie bleibt am Ausschnitt), Andocken nach dem Tron-Prinzip im Bild (buehne3d.js tron2d, Kommentar bei LINIE).
//   - Eröffnung: EROEFFNUNG (drehung, aufbau, halt, buehne = Ausschnitt des Tisches, flieger = Bahn um den Tisch). Startzustand für einen Loop: EROEFFNUNG.flieger.start (ort = Punkt hinter
//     „Andersen“, richtung = 0, nach rechts); der Zustand des Tisches bei Scroll 0 ist seite.js erStart() (Skizze, schräg von oben).
import { monitorMass } from "./monitor.js";

// Unter dieser Fensterbreite gilt das Format n (Modelle über dem Text, keine rote Linie)
export const SCHMAL = 820;

// ---------- Spalte der Seite (Erik, 20.11.2026: „rechts und links ein bisschen Weißraum lassen“) ----------
// breite: Höchstbreite der Seite in px. Bis dahin ist die Spalte das Fenster (bei 1440 × 900 ändert sich nichts); darüber steht sie mittig, Text, Modelle und Linie bleiben in ihr, das Papier
// läuft links und rechts weiter. stil.css rechnet denselben Wert als --vb (Breite der Spalte, höchstens 100vw): alle Maße, die am Fenster hingen (vw), hängen an der Spalte, --rand wächst um den
// Rand der Spalte; so stehen Modell und Schrift bei 2560 im selben Verhältnis wie bei 1440. seite.js: V.x0 / V.x1 (Spaltenränder in Seitenpixeln), die Ausschnitte der Modelle enden an V.x1,
// die Spitze der Linie (LINIE.spitze) und der Ausgang (V.exitX, spiegelbildlich zur Schiene) bleiben in der Spalte. Handy (SCHMAL) unberührt.
// band (Feinschliff 20.11.2026, Erik: bei 2560 × 1440 „viel leeres Papier über oder unter den Modellen“): die Modelle hängen in der Breite an der Spalte, die Bühne aber an der Fensterhöhe; in
// 16:9-Fenstern blieb darum über den unten bündigen Modellen ein Drittel leer. Jede Bühne rechnet Ausschnitte und Texte jetzt auf ein Bildband von höchstens Spaltenbreite · band px Höhe,
// mittig in der Bühne (seite.js messen: M.by0, M.bH; bandY). Bei 1440 × 900 ist das Band die ganze Bühne (1440 · .66 = 950 > 900), nichts ändert sich; bei 2560 × 1440 ist es 1003 px hoch, oben und
// unten bleiben je rund 220 px Papier, Modell und Text stehen mittig. Handy unberührt.
// blende (Runde 2, 22.11.2026, Erik: bei 2560 zeichnen Kamerafahrten über die Spalte hinaus in den Papierrand): über der Höchstbreite blenden Canvas und Bildschirme an beiden Spaltenrändern weich aus,
// von innen px innerhalb des Randes (volle Deckung) bis aussen px außerhalb (nichts mehr; seite.js spalteSetzen, stil.css html.spalte). Bis zur Höchstbreite ist die Spalte das Fenster, nichts ändert sich.
// innen bleibt unter dem kleinsten rechten Rand der Ausschnitte, der bei 2560 wirklich erreicht wird (Neue Website: Handy endet rund 40 px vor dem Rand; Werdegang-Treppe 120 px).
// wachsen (Reparaturrunde 4, S2, 24.11.2026; Befund Schlussdurchsicht: bei 2560 × 1440 „alles klein in viel Papier“, die Schrift wuchs ab 1520 nicht mehr): über breite wächst die Spalte
// mit diesem Anteil der Mehrbreite weiter (1920 → 1628 px, 2560 → 1801 px; stil.css --vb rechnet dasselbe, seite.js messen), Schrift und Textspalten im selben Verhältnis (stil.css), Modelle mit
// dem Bildband (band · Spaltenbreite). Bis breite (1440 × 900) ändert sich nichts.
// Reparaturrunde 5 (Befund Schlussdurchsicht 2, S3: „2560 bleibt eine Vignette“): .27 → .33 (1920 → 1652 px, 2560 → 1863 px Spalte); bis 1520 px Fensterbreite gleich (1440 × 900 pixelgleich)
// Weiter weg (Erik, 24.11.2026: „insgesamt noch sehr großflächig … die Kamera weiter draußen … mehr Raum rechts und links würde es filigraner machen“):
//  wachsen .33 → .08: über der Höchstbreite wächst die Seite kaum noch mit (1920 → 1552 px, 2560 → 1603 px; stil.css --vb rechnet dasselbe), große Schirme bekommen links und rechts Weißraum wie eine normale Website.
//  modell: alle Modelle stehen Breitbild etwa 12 % kleiner in ihrem Feld (buehne3d.js kamera().passen: der Ausschnitt, in den die Geräte eingepasst werden, schrumpft um diesen Faktor um seine Mitte, bei
//  anker „unten“ um die Mitte der Unterkante). EIN Faktor für alle Szenen samt Eröffnung; 1 = wie vorher. Handy bleibt bei 1 (seite.js passenFeld).
// modellJe (Erik, 25.11.2026: „monitore beide etwas größer“ bei Migration): eigener Faktor je Szene (Kennung wie in seite.js), überstimmt modell; fehlt die Szene, gilt modell
export const SEITE = { breite: 1520, wachsen: .08, band: .72, modell: .88, modellJe: { mig: .97 }, blende: false };  // vorher { innen: 28, aussen: 20 }; Erik 24.11.2026: weg

// ---------- Anlauf einer Szene (Erik, 20.11.2026: „den Haltepunkt am Anfang der Sektion weglassen … die ersten Modellaufbauten brauchen keinen Haltepunkt“) ----------
// Die Abschnitte vor der ersten Fahrt (ablauf.js *_PLAN: der Aufbau des ersten Modells, bei der Migration Bastelspur und Röhrenmonitor) laufen nicht mehr bei stehender Bühne, sondern
// während die Sektion von unten ins Bild scrollt: auf den letzten weg Fensterhöhen vor dem Anschlag der Bühne (1 = ab dem Augenblick, in dem die Oberkante der Bühne unten ins Fenster kommt).
// Rastet die Bühne oben ein, steht das Modell fertig, und der Punkt läuft (erste Fahrt) hinein. Die Bühne klebt nur noch für die Abschnitte danach: das stehende Bild ist um den Anteil der
// Anlauf-Abschnitte kürzer, die übrigen Abschnitte behalten ihren Scrollweg (*.strecke · Anteil / Summe aller Anteile, seite.js messen). Nur Breitbild; am Handy bleibt der Aufbau wie bisher
// im stehenden Bild (eigener Pfad).
export const ANLAUF = { weg: 1 };

// ---------- Rote Linie der Seite (wie entwurf-2026-11-einfach/linie.js) ----------
// hoehe: auf welcher Höhe des Fensters der Punkt läuft (Anteil), kFlug/kWeg: Scrollweg je Pixel Linie im Flug bzw. auf den Schienen,
// rand: Abstand der Schiene links neben dem Text (px, höchstens), radius: Ecken der Schienen (px)
// Weiches Mausrad zwischen den Szenen (Lenis, vendor/lenis.mjs; seite.js): lerp = wie schnell die Seite dem Rad nachgleitet (kleiner = weicher, 0,06 … 0,15), rad = Weg je Raste (1 = wie der Browser).
// Scrollleiste, Sprungmarken und Touch bleiben nativ; sonst greift nichts in Rad, Touch oder Tasten ein (keine Schritte, keine Haltepunkte).
export const WEICH = { lerp: .09, rad: 1 };

// ---------- Stationsnavigation (Erik, 24.11.2026: „dezente vor und zurück buttons … mit nem guten tempo von station zu station, tastatursteuerung“; Play am selben Tag wieder entfernt; nav.js) ----------
// Stationen rechnet seite.js navStationen() aus den vorhandenen Daten (Abschnitte ablauf.js *_PLAN, Textfenster, *.rampe): je Halt (*.halte) die Stelle, an der sein Text ganz steht und die Animation des Halts
// zu Ende ist; dazu Eröffnung (Seitenanfang), Kernsatz und „Womit ich arbeite“. Keine Pixelwerte von Hand. Der Nutzer behält Rad, Touch und Scrollleiste: jede Eingabe bricht eine Fahrt ab.
//  an: Stationsnavigation (Knöpfe und Tasten) ein oder aus
//  fahrt: Knopf oder Taste (Pfeil rechts / links): Dauer in Sekunden = min + je · Abstand in Bildschirmhöhen, höchstens max; wird währenddessen erneut gedrückt, geht es zur übernächsten Station weiter.
//    Die Animationen laufen im Tempo der Fahrt mit (Erik: „im next / prev mode etwas zu schnell“): größer heißt ruhiger. Eine Station mit 1,5 Bildschirmhöhen Abstand braucht so 3 s.
//  ruhe: in einem Abschnitt „halt“ (nichts bewegt sich) steht die Station bei diesem Anteil seiner Länge, nach einer Animation an ihrem Ende
//  dicht: Stationen enger als so viele Bildschirmhöhen zählen als eine
//  ende: Szene → Abschnitt, ab dem keine Station mehr folgt (Kontakt: ab dem Einziehen der Linie beginnt der Flug in die Schleife; die Knöpfe lösen ihn nie aus)
// Zeitleiste (Erik, 24.11.2026: die senkrechte Leiste rechts wird die Seite im Kleinen; nav.js, stil.css „Stationsnavigation“): ein feiner Strich, darauf die Kapitel als Marken im Abstand ihrer
// echten Länge, dazwischen die Stationen als feinere Striche, der rote Punkt zeigt den Stand und läuft beim Scrollen direkt mit. Kapitelnamen stehen nur im HTML (Überschriften der Sektionen .haus), hier nicht.
//  laenge: Länge des Striches als Anteil der Fensterhöhe (Erik: etwa 40 … 55 %); laengeMin / laengeMax: Grenzen in px (niedrige und sehr hohe Fenster)
//  start: Name der ersten Marke (Eröffnung und Kernsatz haben keine Überschrift)
//  luecke: kleinster Abstand zweier Kapitelnamen in px; kurze Kapitel rücken ihren Namen auseinander, die Marke bleibt an ihrer echten Stelle
//  ein / aus: Sekunden, in denen die Kapitelnamen beim Überfahren der Leiste (oder Tastaturfokus darin) ein- bzw. ausgeblendet werden
//  bleib: Sekunden, die die Namen nach dem Verlassen der Leiste noch stehen bleiben (kein Flackern auf dem Weg zu einem Namen)
//  menue: Sekunden, in denen sich die Liste des Menüknopfs einblendet
export const NAV = {
  an: true,
  fahrt: { min: 1.5, max: 4, je: 1 },
  ruhe: .4,
  dicht: .04,
  ende: { kon: "einzug" },
  // endeHandy (01.12.2026, Kamerafahrt je Gerät): wie ende, nur am Handy und zusätzlich. Migration: die Station des Halts neu liegt am Ende von neu-bedienen, solange das Bild groß auf dem
  // Onlinekatalog steht; mit dem Zerfall danach zieht es zurück (ablauf.js MIG_PLAN fok)
  // Werdegang: die Station der Stufe 5 liegt vor weit, solange das Bild groß auf dem obersten Zeichen steht (ablauf.js WER_PLAN, nur am Handy)
  endeHandy: { mig: "neu-flach", wer: "weit" },
  // seiteHandy (01.12.2026, Befund N1 der zweiten Handy-Prüfrunde: „Womit ich arbeite“ wurde in einem Wisch übersprungen): nur Handy. Ist ein .nachlauf-Block höher als das Fenster, bekommt er nach
  // seiner ersten Station weitere, Seite für Seite (seite.js navStationen nachlaufSeiten). Eine Zeile gilt als lesbar, wenn sie ganz zwischen oben (px unter der Oberkante: unter dem Band hinter der
  // kleinen Wortmarke, stil.css .kleinmarke::before, deckend bis 40, auslaufend bis 76 px) und unten (px über der Unterkante) steht. Die nächste Seite beginnt am Absatz (Überschrift, Feld,
  // Leitzeile), in dem die erste nicht mehr lesbare Zeile steht, sonst eine Zeile vor ihr (Überlappung); schritt: kleinster Vorschub je Seite als Anteil der lesbaren Höhe
  seiteHandy: { oben: 80, unten: 16, schritt: .4 },
  laenge: .5, laengeMin: 240, laengeMax: 520,
  start: "Start",
  luecke: 17,
  ein: .25, aus: .35, bleib: .3,
  menue: .2,
  // sprung: Menü springt hart statt zu fahren (Erik, 24.11.2026: „hart springen dürfen per fade ohne dass man die ganzen sektionen überscrollen muss“); s: Papier blendet aus .aus ein,
  // die Seite springt, nach warte s (Szene baut sich) blendet es in ein s wieder weg
  sprung: { aus: .22, warte: .15, ein: .35 }
};

// ---------- Magnetische Haltepunkte (Erik, 24.11.2026: „die haltepunkte müssen ein wenig magnetisch sein“; nav.js) ----------
// Kommt das Scrollen zur Ruhe (Rad, Trackpad, Touch samt Nachschwung, Tasten), und steht die Seite in einer Bühne nah an einer Station (nav.js, seite.js navStationen), gleitet sie in einer kurzen
// weichen Fahrt (ease-out) genau auf die Station. Solange gescrollt wird, greift nichts ein; jede neue Eingabe bricht die Fahrt ab. Kein Fang zwischen den Szenen (außerhalb der Bühne, vor dem ersten Anschlag,
// hinter der letzten Station einer Bühne = Ausgang), nicht beim Ziehen der Scrollleiste, nicht während einer Knopf-/Pfeilfahrt, nicht an der Sprungstelle der Schleife. Desktop: Lenis scrollTo; Handy
// (ohne Lenis, auch schmale Fenster): eigene Fahrt mit window.scrollTo je Bild nach dem Ende des Wischs.
//  an: Magnet ein oder aus
//  ruhe: Millisekunden ohne jede Bewegung, bevor er greift (Nachschwung eingerechnet)
//  fang: Fangbereich als Anteil der Strecke zwischen der Station und ihrem Nachbarn (der Station davor bzw. danach, vor der ersten der Anschlag der Bühne)
//  max: Fangbereich höchstens so viele Bildschirmhöhen (px-Grenze, gilt zusätzlich zu fang)
//  dauer: Dauer der Fahrt in Sekunden: min bei kleinem Abstand, max beim größten Fangabstand
//  handy: Werte, die am Handy (ohne Lenis) statt der obigen gelten (ruhe, fang, max, dauer)
// Seitliche Fahrten (Schlüssel an-*, kamera-*, pan, fahrt-mit, lauf, heraus) haben im Breitbild 1,35-fachen Anteil, die strecke der Szene wuchs im selben Maß (die übrigen
// Abschnitte behalten ihren Scrollweg; Erik, 24.11.2026: „horizontales scrollen etwas langsamer (durch mehr höhe)“). Handy unverändert.
export const MAGNET = {
  an: true,
  ruhe: 200,
  fang: .42,   // Erik 24.11.2026: „etwas mehr reichweite / anziehungskraft“ (vorher .3 / .25)
  max: .38,
  dauer: { min: .4, max: .7 },
  handy: { ruhe: 220, fang: .35, max: .3, dauer: { min: .4, max: .6 } }
};

// ---------- Handy: ein Wisch, ein Schritt (Erik, 29.11.2026: „die mobile version sollte einen mehr an die hand nehmen“, Wahl „Ein Wisch, ein Schritt“; nav.js) ----------
// Am Handy (ohne Lenis, Fensterbreite bis SCHMAL) fährt jeder Wisch genau zur nächsten bzw. vorigen Station (dieselben wie Knöpfe und Magnet). Während der Finger liegt, folgt die Seite ihm
// (höchstens bis zur Nachbarstation), nach dem Loslassen spielt die Szene als gleichmäßige Fahrt bis zur Station. Kein Nachschwung. Liegt in der Wischrichtung keine Station mehr (vor der Eröffnung,
// hinter dem Kontakt), bleibt das Scrollen nativ. Zwei Finger (Zoom), Menü, Eingabefelder: nativ. Der Magnet ist am Handy dann aus. Desktop und Tablet quer: unverändert.
//  an: ein oder aus (aus = alter Stand mit Magnet)
//  wisch: so viele px muss der Finger mindestens ziehen, damit es ein Schritt wird; darunter fährt die Seite zurück
//  schnell: oder ein kurzer schneller Wisch ab so viel px/ms (ab 10 px Weg)
//  fahrt: Dauer in Sekunden = min + je · Abstand in Bildschirmhöhen, höchstens max (wie NAV.fahrt, am Handy kürzer)
export const SCHRITT = {
  an: true,
  wisch: 30,
  schnell: .35,
  fahrt: { min: 1.1, max: 2.8, je: .8 }
};

export const LINIE = { hoehe: .56, kFlug: .2, kWeg: .28, rand: 40, radius: 28,
  // landen: auf den letzten so vielen px des Flugs faltet sich der Flieger in den Punkt zusammen (danach führt nur der Punkt)
  landen: 170,
  // Verbinder zwischen zwei Bühnen (seite.js, verbinder()): aus dem Ausgang der oberen Bühne hinunter, quer auf Höhe quer, an der Schiene der nächsten Bühne hinunter.
  // quer: Anteil des oberen Innenabstands des Vorlaufs (.vorlauf) bzw. ohne Vorlauf des oberen Innenabstands des Abschnitts (Vorspann als erster Halt; hat der Abschnitt keinen, Anteil der
  // Lücke zwischen den Gängen). So quert die Linie nie durch einen Nachlauf der Bühne darüber (Werdegang: „Womit ich arbeite“)
  quer: .6,
  // Kopflinie (Reparaturrunde 4, S1, 24.11.2026; seite.js kopfLinie, verbinder): in Abschnitten mit --kopf (stil.css: Shops, Schnittstellen, Gestaltung, Betreuung; dort steht die Überschrift tiefer in der
  // Bühne oder die Querung reicht nur über einen Teil der Spalte) quert der Verbinder nicht im oberen Abstand, sondern IN der nächsten Bühne dicht über dem Höchsten, was unter der Querung
  // liegt (Texte aller Halte, Ausschnitte der Modelle im Bereich Schiene … Ausgang darüber): luft px bzw. anteil · Schriftgröße der Überschrift darüber. Die Querung bleibt in der Seite
  // (sie scrollt nach oben weg, wenn die Bühne steht: nie durch die stehende Überschrift), die Linie der Bühne wird erst ab der Einmündung gezeichnet (seite.js ab), der Abstand der Häuser
  // ist kleiner (stil.css). spur: so weit läuft die Linie der Bühne über ihre Unterkante hinaus (weg: bh + 30), darunter beginnt der Bogen der Querung frühestens.
  kopf: { luft: 34, anteil: .36, spur: 30 },
  // Anschluss am Seitenende: die letzte Strecke läuft vom Ausgang der letzten Bühne senkrecht bis Seitenhöhe − ende. Eine neue Szene darunter übernimmt diesen Punkt
  // (seite.js baut dann statt des Auslaufs einen Verbinder zur neuen Bühne; nichts weiter zu tun)
  anschluss: { ende: 18 },
  // Abstand eines Knotens/Halts zur Abbiegung am Ausgang einer Bühne (px, zusätzlich zum Radius): sonst sitzen Knoten und Ecke übereinander
  frei: 22,
  // Spitze der Linie in einer Bühne (seite.js imBild, spitzeRand): fährt sie der Kamera oder dem Bild voraus, endet sie höchstens so viele px rechts vom Ausschnitt der Modelle (region.x1)
  // und nie über den rechten Spaltenrand (SEITE, V.x1) hinaus, bis die Kamera folgt; vorher lief sie bis an den Fensterrand (Erik, 20.11.2026: „endet mitten im Leeren“)
  spitze: 24 };
// Ausgang rechts (Breitbild-Reparatur 01.12.2026, Prüfung S1/S2: bei 1024 bis 1440 Breite lief die Senkrechte des Ausgangs, V.exitX = Fensterbreite − Schiene, durch die kleine Wortmarke oben rechts und
// bei 1024 hinter die Leiste): der Ausgang liegt höchstens so weit links, dass zwischen der Linie und der linken Kante von Wortmarke (.kleinmarke) und Leiste (.nav) luft px bleiben (seite.js messen,
// ausgangX). Ab rund 1600 px Breite liegt der Ausgang ohnehin links davon, dort ändert sich nichts. Kontakt rechnet seinen Ausschnitt weiter spiegelbildlich (dort gibt es keinen Ausgang). Handy unberührt.
export const AUSGANG = { luft: 24 };
// Andocken (Erik, 20.11.2026, Tron-Prinzip auch in der Bühne): Die Linie in einer Bühne besteht im BILD nur aus Waagerechten, Senkrechten und Viertelkreisen (buehne3d.js tron2d), auch wenn ihr
// Weg im Raum (weg*, tron.js) in die Tiefe geht: eine Strecke in die Tiefe oder Höhe wird eine Senkrechte am Bildpunkt des Geräts. Je Gerät EIN Knoten: wo Ein- und Ausstieg des Raumwegs nahe
// beieinander liegen (Shops Laptop und Tor, Betreuung, Schnittstellen Website-Bildschirm), kommt die Linie aus demselben Knoten wieder heraus (Senkrechte hinunter, dann weiter); nur wo der
// Ausstieg weit vom Einstieg liegt (Migration: links hinein, rechts heraus; Portal der Schnittstellen), bleibt er getrennt. Der Punkt sitzt immer auf der gezeichneten Linie (am Ende eines
// Stücks im Knoten).

// ---------- Handy (Hochkant, Fensterbreite bis SCHMAL) ----------
// Jede Bühne ist oben das Modellfeld, darunter der Text, nie übereinander: seite.js handyLage misst den höchsten Text der Bühne (an der echten Schrift und Breite) und teilt die Höhe auf: das Modellfeld bekommt,
// was nach dem Text übrig bleibt (höchstens so hoch, wie die Modelle bei voller Breite sind: handy.asp = Breite : Höhe ihrer Fassung, gerechnet mit tmp/handy/aspekt.mjs), der Block aus Modellfeld und Text steht
// leicht über der Mitte der Bühne. Die Linie läuft schmal am linken Rand (LINIE_H), die Modelle beginnen rechts davon.
// Je Szene steht unter handy: asp, masse (Bildschirmhöhen Scrollweg je Anteil, kürzer als im Breitbild: mit dem Daumen wischt man schneller), anteil (alle Abschnitte; Fahrten, in denen am Handy nur der Punkt
// führe, sind auf einen Hauch gekürzt: die Linie am Rand fährt nicht in die Modelle), rampe (Scrollweg des Textwechsels).
// Weicher Rand des Modellfelds am Handy (30.11.2026, Rundgang A5: „Modelle werden seitlich oder unten hart beschnitten“): wo ein Brett, eine Treppe oder ein Boden über das Feld hinausreicht und
// die Schere der GPU ihn schneidet (seite.js feldRand), blendet ein Papierstreifen über dem Rand (seite.js klammerHandy, Element .feldblende) die letzten px aus: rechts am Fensterrand, unten am
// Fuß des Feldes. Die Modelle selbst stehen innerhalb (HANDY.rechts 18), der Streifen berührt sie nicht. Nur Szenen mit handy.blende (Schnittstellen, Werdegang, Zusammenarbeit).
export const BLENDE = { rechts: 16, unten: 14 };
export const HANDY = {
  links: 26, rechts: 18,       // Rand des Modellfelds (px); links bleibt Platz für die Linie
  oben: 50,                    // Abstand des Modellfelds zur Oberkante der Bühne (px, mindestens); 01.12.2026 (S3) 24 → 50: frei vom Band hinter der kleinen Wortmarke (stil.css .kleinmarke::before, deckend bis 40 px)
  luft: 18,                    // Abstand zwischen Modellfeld und Text (px)
  unten: 22,                   // Abstand des Textes zur Unterkante der Bühne (px, mindestens)
  minMod: .26, maxMod: .6,     // Höhe des Modellfelds in Anteilen der Bühnenhöhe (Grenzen)
  hoch: .5,                    // Runde 26 (Erik: „unten bleibt ein Drittel leer“): wieder mittig (Runde 25: .25; die Lücke zwischen den Bühnen schließt ueberlapp unabhängig von der Lage des Blocks), der Raum über dem Block ist auf obenMax begrenzt, der Block steht mittig für die mittlere Texthöhe der Halte (bezug). Früher: Runde 25 (Erik: „Leerraum über den Modellen weg“): .5 → .25, die Bühne steht oben, der Rest bleibt unten (zwischen den Bühnen entfällt er, ueberlapp); je Szene überstimmbar (*.handy.hoch). Der Block aus Modellfeld und Text sitzt so weit über der Mitte: Anteil des freien Rests oberhalb (0,5 = mittig; Abnahme 20.11.2026: mit .42 blieben unter kurzen Texten 200–400 px leer, mittig teilt sich der Rest)
  obenMax: .2,                 // Runde 26: der Raum über dem Modellfeld beträgt höchstens so viel der Bühnenhöhe (mindestens oben)
  konFuge: 34,                 // Kontakt: Abstand der Kontaktwege unter der Überschrift (px; Runde 2: 20 → 34, in der Fuge läuft die Linie unter „worum es geht“ in den Schlusspunkt)
  bezug: "mittel",             // Runde 2: der Block steht mittig für die mittlere Texthöhe der Bühne ("mittel"; sonst für die größte), der längste Text reicht tiefer, bleibt aber über unten
  rampe: .07,                  // Scrollweg des Textwechsels in Bildschirmhöhen (Breitbild .09; Abnahme 20.11.2026: .12 ließ an kurzen Fahrten den ganzen Übergang ohne Text, der Daumen ist schnell)
  schrift: { min: 16 },        // Fließtext mindestens 16 px
  ueberlapp: 48,               // Runde 25: so viel Papier (px) bleibt zwischen dem letzten Text einer Bühne und dem Modellfeld der nächsten; der Rest des Leerraums dazwischen entfällt (seite.js messen)
  anlauf: .75,                 // der Aufbau des ersten Modells einer Szene läuft auf den letzten so vielen Fensterhöhen vor dem Anschlag der Bühne (wie ANLAUF.weg im Breitbild; das Feld steht oben in der Bühne)
  anlaufRand: 20,             // Runde 26: der Aufbau beginnt, wenn die Unterkante des Modellfelds so viele px über dem Fensterrand steht (Feld ganz im Bild), höchstens auf HANDY.anlauf Fensterhöhen, mindestens anlaufMin
  anlaufMin: .3,
  einblenden: [.2, .6],        // Runde 27 (Erik: „lose Striche ganz weg“): die Linien der Szene (Kanten, Bastellinien, Gerüst) blenden im Anlauf von Anteil von bis Anteil bis des Anlaufwegs von 0 auf volle Deckung ein (glatt); der Aufbau beginnt mit wenigen verstreuten Linien, die ohne Zusammenhang unten im Leeren stünden. Nur Handy, nicht die erste Szene
  pixel: 1.75,                 // Pixelverhältnis des Canvas höchstens
  maskeRand: 14,               // der Canvas zeichnet höchstens so viele px unter dem Modellfeld (Schere der GPU; liegende Teile, Kanten und Spuren darunter bleiben vom Text fern), weniger als luft
  maskeOben: 12,               // und höchstens so viele px über dem Feld (Abnahme 20.11.2026: Zusammenarbeit pan glitt sonst über das Feld hinauf ins Papier)
  schere: { schiene: 6 },      // waagerecht zeichnet der Canvas ab so vielen px rechts der Schiene bis an den Fensterrand (Runde 2: Fahrten enden an Linie bzw. Fensterrand, nicht mitten im Papier)
  // Linie am Rand: x der Schiene, Radius der Ecken, quer = Abstand der Querung über dem Namen am Schluss unter dem Seitenrand des Schlusses (px), hoehe = wo im Fenster der Punkt läuft (Anteil).
  // Eröffnung (seite.js bauePfadHandy): vom Schlusspunkt des Namens nach rechts, rechts = Abstand der rechten Senkrechten zum Fensterrand, unterTisch = Abstand der Querung unter dem Feld des Tisches,
  // bogen = bis zu diesem Anteil des stehenden Bildes hat der Punkt den Bogen um den Tisch gefahren, wachsen = auf so vielen px wächst er vom Punkt der Schrift zum Punkt der Linie
  // endeWeg (Runde 2): Scrollweg in Fensterhöhen vor dem Seitenende, auf dem der Punkt den Haken unter der Überschrift von Kontakt in den Schlusspunkt fährt (seite.js zeichneLinieHandy)
  linie: { x: 12, radius: 16, quer: 46, hoehe: .56, rechts: 12, unterTisch: 26, bogen: .8, wachsen: 50, endeWeg: .4 }
};
// ---------- Eröffnung: der Schreibtisch aus der Ursprungseröffnung (entwurf-2026-11/seite/eroeffnung.js, schreibtisch.js), frei auf dem Papier unter dem Namen ----------
// Modell: modelle-eroeffnung.js, Bühne: buehne3d.js eroeffnung(), Aufbau, Drehung und Flug: seite.js (ER, bauePfad).
export const EROEFFNUNG = {
  // Monitor auf dem Tisch: "aus" = Tisch mit Tastatur, Maus, Tablett, Tasse, Stiftebecher, Pflanze und Lampe, ohne Monitor; "bild" = dazu der Monitor der Eröffnung (monitor.js),
  // die Anzeige zeigt das Bild unter bild je Format (d Breitbild, n hochkant; oben bündig, auf das Seitenverhältnis der Anzeige beschnitten; leer oder nicht ladbar = helle Anzeige).
  // Stand 01.12.2026 (Erik: „kommt doch wieder ein Screen hin … mit einem Screenshot von meiner alten Jan-Erik-Andersen.de, mein Foto drauf“): die alte Startseite aus main (index.html, portrait.webp);
  // d = Fenster 1280 × 800, n = Fenster 1100 × 1272 (Seitenverhältnis der hochkanten Anzeige; schmaler stapelt die alte Seite das Foto unter die Texte, dann trüge der Ausschnitt es nicht).
  monitor: "bild",
  bild: { d: "bilder/eroeffnung-startseite-d.jpg", n: "bilder/eroeffnung-startseite-n.jpg" },
  // Maße wie eroeffnung.js: Platte x ±x1, Vorderkante zf, Hinterkante zb, Höhe ht, Beine lw (L-Profil), Zarge ap; der Monitor steht ab mx nach rechts
  tisch: { x1: { d: 3.6, n: 2.65 }, zf: 1.7, zb: -1.9, ht: 2.4, lw: .2, ap: .46, mx: 1.0 },
  // Lage der Teile ohne Monitor (Breitbild; schreibtisch.js L): Lampe und Pflanze rücken nach rechts hinten auf den Platz des Monitors, der Lampenarm lädt nach links aus (lampe).
  // Mit Monitor und hochkant gilt die Lage aus schreibtisch.js.
  deko: { lage: { tab: [-3.4, -1.25, -.45, 1.15], key: [-.1, 2.1, .6, 1.38], mouse: [2.5, 1.0], cup: [-.9, .9], plant: [.9, -1.15], pencup: [-1.35, -1.25], lamp: [3.0, -1.45] }, lampe: [-1, 0] },
  // feste Kamera (el = Blickhöhe in Grad, fov = Sichtfeld); die Bewegung macht das Modell. annaeherung: der Ausschnitt wird je Lage der Drehung eingepasst (buehne3d.js eroeffnung):
  // von schräg oben steht der Tisch etwas kleiner, fast frontal füllt er den Ausschnitt (der Blick rückt heran wie in der alten Fahrt); false = in jeder Lage gleich groß
  // liegend: [b von, b bis] – bis b von liegen Beine und Zarge flach und ihre Spur wird mit eingepasst, bis b bis stehen sie (weich dazwischen)
  kamera: { el: 8, fov: { d: 26, n: 30 }, annaeherung: true, liegend: [.22, .36] },
  // ---------- EROEFFNUNG, Fassung 20.11.2026 nachmittags (Erik: „nicht besonders elegant … wie das mit der Kamerafahrt beim Tisch war“) ----------
  // Pseudokamera, sparsam wie die alte Fahrt (Überblick el 36°, dann sinkt der Blick): das Modell dreht sich um die Mitte seiner Standfläche. neigung: die Platte kippt zum Betrachter
  // (Grad, wirkt wie zusätzliche Blickhöhe zu kamera.el), gier: Drehung um die Senkrechte (Grad, negativ = von links vorn). Je [beim Aufbau, am Ende]: im Aufbau sieht man den Tisch von schräg
  // oben (8° + 28° = 36°, wie die Überblicksstellung der Ursprungseröffnung), am Ende steht er fast gerade vor einem (8° + 3°). halt: [von, bis] = Anteile des stehenden Bildes, in denen er sich
  // dreht (weich ein und aus). von, bis: nur ohne stehendes Bild (halt.an false), Scrollweg in Fensterhöhen ab Seitenanfang.
  drehung: { neigung: [28, 3], gier: [-10, -3], von: .02, bis: .65, halt: [.04, .7] },
  // Aufbau (Bauzeiten der Teile unverändert aus eroeffnung.js und schreibtisch.js: Gerüst, Platte hebt sich, Beine und Zarge schwenken, Deko), b von b[0] bis b[1]:
  // beim Laden baut sich in dauer Sekunden der Anteil skizze (die einzige Zeit in der Eröffnung); den Rest baut der Scrollstand im stehenden Bild, zurück baut er ihn wieder ab bis dorthin.
  // Polish C1/B4 (P6, 23.11.2026; vorher skizze .15, dauer 1.6: bei Scroll 0 stand nur die Bleistiftskizze, das erste Bild wirkte unfertig): beim Laden bis zum stehenden Tisch (b .374: Gerüst, Platte
  // oben, Beine und Zarge geschwenkt, Schatten); die ersten Stützpunkte von plan liegen darunter und wirken erst wieder, wenn skizze kleiner wird (es gilt das Größere).
  // plan: [Anteil des stehenden Bildes, b] – ab dem ersten Scrollen hebt sich die Platte, schwenken Beine und Zarge (b bis .37, fertig bei .3 des Weges); die Lücke, in der früher der Monitor
  // aufklappte (b .37 … .5), ist auf einen Hauch zusammengezogen; dann kommt die Deko (Lampe, Tastatur, Tablett, Stiftebecher, Pflanze, Tasse; b .5 … .69) bis .58 des Weges, während er sich noch dreht.
  // Ohne stehendes Bild (halt.an false): der Rest baut sich beim Weiterscrollen in scroll Fensterhöhen.
  aufbau: { dauer: 2.2, b: [.085, .7], skizze: .47, scroll: .25, plan: [[0, .177], [.3, .372], [.33, .5], [.58, .69]] },
  // Stehendes Bild der Eröffnung: das Feld .kopf (eine Fensterhöhe) klebt sticky (Name und Tisch bleiben stehen) für strecke Bildschirmhöhen; der Scrollstand baut den Tisch
  // stufenlos auf, dreht ihn und führt den Flieger um den Tisch (flieger), vorwärts wie rückwärts; danach löst sich das Bild, und der Flieger faltet sich am Kernsatz in den Punkt.
  // an false = ohne stehendes Bild (Aufbau beim Wegscrollen über aufbau.scroll).
  halt: { an: true, strecke: 2.6 },
  // Handy: Feld .tisch füllt den Rest der Bühne unter dem Namen (stil.css), der Tisch steht darin mit rand px Abstand, asp = Breite : Höhe seiner Fassung inklusive Schatten; tempo: Aufbau und Drehung laufen so viel schneller (kein Flug am Handy).
  // hoch: der Tisch steht um diesen Anteil der freien Höhe des Feldes unter dem Namen (Abnahme 20.11.2026: mit rand 42 und .4 stand er klein in der Mitte, darunter fast ein halber Bildschirm leer;
  // jetzt breiter und tiefer, die Linie quert dicht unter ihm, HANDY.linie.unterTisch)
  // Runde 2 (22.11.2026, Erik: „Tisch eher klein, viel Papier darunter“): annaeherung wie im Breitbild (fast frontal füllt er die Breite, vorher passte er in jeder Lage in denselben Ausschnitt und stand
  // am Ende rund 240 px breit), anker "unten" (er steht unten im Ausschnitt, die Linie quert dicht unter ihm)
  // hoch .42 statt .52: mit anker "unten" steht der Tisch tiefer im Ausschnitt; so bleibt über ihm und unter der Linie etwa gleich viel Papier
  // Runde 25 (Erik: „Tisch am Handy größer, Anfang weniger dünn“): der weiche Schatten zählt nicht mehr zum Ausschnitt (schatten false; die Schere der GPU lässt ihn über das Feld hinaus bis an den Fensterrand,
  // seite.js feldRand), der Tisch wird so rund ein Siebtel breiter; neigung: der Blick am Anfang steiler (38° statt 28° zusätzlich zur Blickhöhe, die Platte steht weniger flach und dünn im Bild), am Ende wie bisher
  // Runde 27 (30.11.2026, Erik wählt „c, Name als Bühne“): der Name steht groß in zwei Zeilen (stil.css), darunter nur ein Ausschnitt des Tisches. rand < 0: der Tisch ragt links über das Fenster hinaus; rechts (px Abstand
  // zum Feldrand) endet er vor der Linie, die rechts neben ihm hinunterläuft (HANDY.linie.rechts), sie kreuzt keine Platte; unten: Abstand der Füße zur Unterkante des Feldes (die Linie quert 26 px darunter).
  // Blick am Anfang steiler (46°), Sichtfeld enger (EROEFFNUNG.kamera.fov.n 30): der Tisch steht größer im Bild
  handy: { asp: 1.02, rand: -12, rechts: 36, unten: 90, strecke: 2.2, tempo: .8, annaeherung: true, anker: "unten", schatten: false, neigung: [46, 14] },
  // Ausschnitt des Tisches im Feld .kopf (Breitbild; seite.js messen, ER.M.region): links = linke Kante in Anteilen der Spalte (--vb) ab ihrem Rand, oben = Abstand unter der Unterzeile (px),
  // luft = Abstand zur Bahn des Fliegers rechts und unten (px; Bahn: flieger.rechts, flieger.unten), hoch = höchstens so hoch wie breit · hoch (breite Fenster: der Tisch steht dann mittig in
  // der Höhe). Der Tisch wird so eingepasst, dass er in JEDER Lage der Drehung hineinpasst, unten bündig (seine Füße stehen knapp über der Bahn, auf der der Flieger vorn vorbeizieht).
  // mitte: ist das Fenster höher als der Ausschnitt (hoch), steht der Tisch um diesen Anteil der freien Höhe unter der Unterzeile (.5 = mittig; Feinschliff 20.11.2026: bei 2560 × 1440 blieb unter dem Tisch ein Fünftel leer, vorher .45)
  buehne: { links: .2, oben: 30, luft: 40, hoch: .66, mitte: .62 },
  // Flieger und Linie der Eröffnung. Runde 10 (23.11.2026, Erik: „der Tisch dreht sich ja und der Flieger soll schon im Raum da drum herum fliegen … sobald der Flieger fliegt, ist die Linie keine
  // Linie mehr, sondern in den Momenten im 3D-Raum“): solange er fliegt, ist der Flieger ein Papierflieger im Raum des Tisches (flug3d.js fliegerRaum, buehne3d.js eroeffnung) und die Spur ein dünner
  // roter Schlauch, der Punkt eine rote Kugel an der Nase; Platte und Beine verdecken sie, die Bahn dreht mit dem Tisch (EROEFFNUNG.drehung). Ablauf am Scrollstand (seite.js erFlug): der Punkt hinter
  // „Andersen“ faltet sich zum Flieger, er taucht hinter dem Tisch ab, schießt zwischen den Beinen unter der Platte hindurch nach vorn, zieht vorn eine weite Kurve auf den Betrachter zu und gleitet nach
  // dem Lösen des Bildes aus dem Raum zur Landung vor dem Kernsatz; dort faltet er sich in den Punkt, und die flache Linie läuft an der Schiene (seite.js V.sL) wie gewohnt weiter. Nahtstellen: Anfang
  // und Ende des Schlauchs liegen auf dem Strahl der Kamera durch den Punkt des Namens bzw. den Landepunkt, so treffen Raum und Papier genau aufeinander.
  // start: der Flieger liegt bei Scroll 0 gefaltet im Punkt hinter „Andersen“ (Lage = Mitte des Elements start.ort; die SVG-Kugel ist dann der Schlusspunkt des Namens) und startet in Richtung
  //   start.richtung (Grad, 0 = nach rechts, im Uhrzeigersinn wie SVG rotate). Für den Loop am Seitenende: Ankunft im Startzustand = in diesem Punkt, gefaltet.
  // rechts, unten: Rahmen des Tisches im Feld (seite.js messen → ER.M.bahn: xR Abstand zum rechten Spaltenrand, Anteil der Spalte, mindestens px; yF Abstand zur Unterkante des Feldes, Anteil der
  //   Fensterhöhe, mindestens px); der Tisch steht im Ausschnitt links oben davon (buehne.luft).
  // raum: Bahn im Raum. punkte = Stützpunkte im Modell des Tisches [x, y, z] (Einheiten wie EROEFFNUNG.tisch: Platte x ±3,6, Vorderkante z 1,7, Hinterkante z −1,9, Höhe 2,4, Zarge bis 1,94
  //   über dem Boden; sie drehen mit ihm). Reparatur R3 (Erik, 23.11.2026: „die Flugbahn sieht noch nicht richtig harmonisch aus“; vorher neun Punkte mit Haarnadel links unter der Platte,
  //   eckiger Umkehr rechts am Fensterrand und engem U vorn rechts, engster Bogen im Bild 13 px bei 1440): wenige große Bögen mit stetiger Krümmung, nirgends enger als rund 100 px im Bild
  //   (gemessen bei 1440, 1920, 2370 und 2560, tmp/r3a/bahn.mjs). Rechts neben dem Tisch über der Platte (äußerster Punkt des ersten Bogens, die Spur senkrecht), in weitem Bogen hinter die
  //   rechte hintere Ecke abtauchen, hinten rechts tief (Spalt unter der Platte), schräg unter der Platte zwischen den Beinen hindurch nach vorn links, vorn heraus und auf den Betrachter zu.
  //   Kehren in der Waagerechten (links unter der Platte, vorn rechts) wirken bei der flachen Kamera immer wie Haarnadeln, die Bahn kehrt darum nur in Bögen, die man von vorn ganz sieht.
  //   Durch die Punkte läuft eine Catmull-Rom-Kurve (zentripetal) vom Punkt des Namens bis zum Landepunkt. ausholen: davor Punkte [fx, fy] als Anteile des Weges im Bild vom Punkt des Namens
  //   zum ersten Stützpunkt (waagerecht, senkrecht; auf einer Viertelellipse, die flach am Namen beginnt und am ersten Stützpunkt senkrecht steht: auf jedem Schirm dieselbe Form; vorher px,
  //   bei 2370 breit lief der Bogen dann bis an den Fensterrand). frei = beim Falten wächst er nur so weit, dass so viele Einheiten des Blatts hinter der Nase frei vom Namen bleiben; anflug =
  //   Punkte [fx, fy] als Anteile des Weges vom Landepunkt zum letzten Stützpunkt, ebenso auf einer Viertelellipse (am letzten Stützpunkt waagerecht, an der Landung senkrecht in die Schiene; im
  //   Abstand vom letzten Stützpunkt zu dem des Tisches übergehend, flug3d.js bahn). stuecke = Teilung des Schlauchs, dicke = Durchmesser im Abstand
  //   des Tisches (px, wie die flache Linie), punkt = Radius der Kugel an der Nase (px, wie .kugel), gross = Größe des Fliegers (Einheiten des Tisches je Einheit des Blatts 1 × 1,3: er steht auf
  //   jedem Schirm im selben Verhältnis zum Tisch), heck = so viele Einheiten des Blatts hinter der Nase beginnt die sichtbare Spur (der Rest liegt im Flieger), steil = so weit (Bogenmaß) neigt
  //   sich die Nase höchstens nach unten oder oben. Querneigung (flug3d.js rollwinkel): rollen = wie stark sich die Oberseite in die Kurve legt, zeigen = wie weit sie sich zum Betrachter dreht (so
  //   ist er nie nur eine Kante), rollMax = höchstens so viel (Bogenmaß).
  // weg: falten = bis zu diesem Anteil des stehenden Bildes faltet sich der Punkt zum Flieger (er fliegt dabei schon los und wächst nur so weit, wie er sich vom Namen entfernt hat).
  //   verlauf = [Anteil des stehenden Bildes, Stützpunkt] (Stützpunkte: 0 = Name, 1 … 3 = ausholen, 4 … 9 = punkte, 10 … 11 = Anflug, 12 = Landung; Bruch = dazwischen, gleichmäßig nach Bogenlänge):
  //   ausholen, während der Tisch sich aufbaut, abtauchen und hinten herum, wenn er steht und die Deko da ist (aufbau.plan: Tisch bei .3, Deko bei .58), unten durch und vorn heraus bis zum Ende des
  //   stehenden Bildes; danach gleitet er mit der Seite zur Landung (gelandet, wenn der Landepunkt auf LINIE.hoehe der Fensterhöhe steht). R3: ab .35 gleichmäßig nach Bogenlänge, am Ende des
  //   stehenden Bildes so weit (Anteil der Bahn rund .78), dass er danach mit der Seite etwa gleich schnell weitergleitet. landen = auf diesem letzten Anteil der Bahn faltet er sich
  //   in den Punkt.
  // fuesse: Bezugspunkte vor den Vorderbeinen (buehne3d.js punkte: Höhe Anteil der Tischhöhe, vorn Einheiten).
  flieger: { start: { ort: ".kopf .punkt", richtung: 0 },
    rechts: { anteil: .035, min: 44 }, unten: { anteil: .12, min: 70 },
    raum: { ausholen: [[.5, .134], [.819, .426], [.966, .741]],
      punkte: [[4.8, 3.1, -1.3], [4.7, 1.9, -2.3], [3.5, .85, -3.0], [.3, .5, -.3], [-2.0, .7, 2.6], [-2.6, 1.1, 4.6]],
      anflug: [[.5, .866], [.134, .5]], frei: 1.9, stuecke: 480, dicke: 3, punkt: 7, gross: 1.5, heck: 1.25, steil: .8, rollen: .15, rollMax: 1.0, zeigen: .45 },
      // Reparatur R3 K1 (23.11.2026): gross 1,35 → 1,5, dicke 2,6 → 3 (im Flug stand er klein neben dem Tisch, die Fahrt hinter der Platte war kaum zu lesen)
    weg: { falten: .05, verlauf: [[0, 0], [.12, .91], [.24, 2.02], [.35, 3.38], [.45, 5.14], [.55, 6.25], [.65, 6.8], [.75, 7.4], [.85, 8.02], [.93, 8.86], [1, 9.72]], landen: .07 },
    fuesse: { tiefe: 0, vorn: .35 } }
};
export function fassungEroeffnung(G, schatten = false) {
  // Punkte, die in den Ausschnitt passen müssen: Ecken des Tisches (Boden und Platte), hohe Teile (Lampe, Pflanze, Monitor); am Handy auch der weiche Schatten unter dem Tisch (modelle-eroeffnung.js K.schatten),
  // sonst ragt er seitlich über den Rand des Feldes
  const P = [];
  for (const x of [G.X0, G.X1]) for (const z of [G.ZB, G.ZF]) P.push([x, 0, z], [x, G.HT, z]);
  if (schatten) for (const x of [G.X0 - .6, G.X1 + .6]) for (const z of [G.ZB - .5, G.ZF + .7]) P.push([x, 0, z]);
  return [...P, ...G.hoch];
}

// ---------- Haus 1: Neue Website (Monitor, Laptop, Handy mit den Bildschirmfotos der drei Projekte) ----------
// Stehendes Bild, Ablauf am Scrollen (Erik, 20.11.2026: „Alle wie Migration“): die Bühne klebt im Fenster (sticky), die Seite scrollt nativ, der Scrollstand treibt Aufbau, Punkt und Texte stufenlos an.
// Abschnitte (ablauf.js NW_PLAN): aufbau (Gerüst, die drei Geräte klappen aus dem Papier auf, der Punkt steht oben an der Schiene), an-monitor (Fahrt: die Schiene hinunter und am Boden zum Monitor),
// monitor (sein Bildschirmfoto blendet ein), an-laptop, laptop, an-handy, handy (ebenso), ausgang (Fahrt: rechts hinunter und hinaus). Der Text eines Projekts steht, sobald der Punkt zu seinem Gerät fährt,
// bis er zum nächsten fährt.
export const NW = {
  // Standort je Gerät: x = Mitte, z = Scharnier am Boden (Monitor und Handy: Unterkante; Laptop: Scharnier des Deckels, die Tastatur liegt davor)
  geraete: {
    // Breitbild (Feinschliff, 20.11.2026: Geräte zu klein, untere Bildhälfte leer): die Geräte staffeln sich als Treppe aus der Tiefe (Monitor hinten links, Laptop davor, Handy ganz vorn rechts) und stehen näher
    // beieinander: weniger Breite je Gerät, dafür Höhe im Bild; der Laptop verdeckt vom Foto des Monitors nur die untere rechte Ecke (rund 10 %, Rechnung tmp/feinschliff-b/nw-rechnung.mjs)
    // Polish P2: Laptop und Handy ein Stück nach rechts (1.3 → 1.45, 2.55 → 2.7), der Laptop deckt weniger vom Monitor
    d: { monitor: { x: 0, z: -.8 }, laptop: { x: 1.45, z: .9 }, handy: { x: 2.7, z: 2.0 } },
    // Handy (20.11.2026): Pyramide statt Reihe: der Monitor groß hinten in der Mitte, davor links der Laptop, rechts das Handy; die Geräte stehen so rund ein Fünftel größer im Bild (Reihe: Monitor 220 px, jetzt 268 px breit;
    // Fassung 362 × 321 statt 362 × 219), die Oberkante des Laptops liegt an der Unterkante der Anzeige des Monitors, das Handy ragt nur mit einer Ecke (rund 2 %) in sie hinein (Rechnung tmp/handy/nw.mjs)
    n: { monitor: { x: 0, z: -1.6 }, laptop: { x: -1.3, z: 1.5 }, handy: { x: 1.7, z: 1.6 } }
  },
  // Blick etwas steiler (20 statt 13 Grad): die Staffelung in der Tiefe füllt so die Höhe des Bildes
  kamera: { el: 20, fov: { d: 28, n: 34 } },
  // Ausschnitt der Geräte in der Bühne. Breitbild: links ab der Textspalte (rechte Kante aus dem DOM) + spalte px, rechts bis rechts px vor dem Rand; oben/unten: Anteile der Bühnenhöhe.
  // Hochkant: volle Breite (rand px), oben/unten Anteile (der Text steht darunter).
  // Die Bodenlinie (Unterkante des Ausschnitts, die Geräte stehen unten bündig darauf) liegt bei (1 − unten) der Höhe, immer unter dem untersten Text (luft px); reicht ein Text tiefer, rücken die Texte hinauf
  // (seite.js ART.nw.region): die Linie schneidet so nie Text, auch bei niedrigem Fenster. Rechts rückt der Ausschnitt so weit ein, dass der Halt am Handy frei vor der Abbiegung liegt (LINIE.frei).
  buehne: { spalte: 40, rechts: 10, oben: .07, unten: .05, luft: 44 },
  // Halt höchstens so viele px links der Vorderecke des nächsten Geräts (Polish R2, buehne3d.js neueWebsite halteX)
  knotenLuft: 50,
  // Bodenlinie der roten Linie: so weit vor der vordersten Gerätekante (Einheiten)
  linie: { vorn: .5 },
  // Texte der Bühne (Reihenfolge = Reihenfolge im HTML, data-halt). oben: Lage des Textes in der Bühne (Anteil der Höhe).
  halte: [
    { name: "wand", oben: .13 },
    { name: "onkologie", oben: .34 },
    { name: "soundhealing", oben: .34 },
    { name: "baeckerei", oben: .34 }
  ],
  // Scrollweg der Bühne in Bildschirmhöhen (Summe der Anteile · 2,6; Tempo wie Migration: 9 Bildschirmhöhen für Summe 3,54, also 2,54 je Anteil) und Anteil jedes Abschnitts daran (nur die Verhältnisse zählen);
  // rampe: Scrollweg des Textwechsels in Bildschirmhöhen (erst blendet der alte aus, dann der neue ein; seite.js textStetig).
  // Feinschliff: die Fahrten zwischen den Geräten (der Punkt fährt rund 200 px) und der Ausgang waren auf .30 gesetzt, das war Zeitlupe: nur noch .16; Aufbau .70, Fotos .20.
  // Polish P2 (23.11.2026): vorspann = Lesestrecke nach dem Aufbau (rund eine halbe Fensterhöhe: Überschrift und Einleitung bleiben stehen, Punkt und Aufbau laufen weiter; ablauf.js NW_PLAN);
  // die Fotos blenden jetzt in den Fahrten ein (an-*: .22), die Halte sind reine Lesestrecken (.17). Eine Einheit Anteil bleibt rund 2,7 Fensterhöhen (strecke = Summe · 2,69).
  strecke: 6.64,
  anteil: { aufbau: .7, vorspann: .19, "an-monitor": .324, monitor: .17, "an-laptop": .297, laptop: .17, "an-handy": .297, handy: .17, ausgang: .15 },
  // Handy: Fotos der Geräte am Scrollweg wie im Breitbild, die Fahrten des Punktes sind auf einen Hauch gekürzt (am Handy fährt nichts hinunter); vorspann: Lesestrecke wie im Breitbild, die Fotos
  // blenden in den (kurzen) Fahrten ein, darum dort etwas länger als vorher
  // Streng nacheinander (01.12.2026, Erik: „irgendwie beissen sich deine zooms jetzt hart mit der linie … wie zwei gegenläufige ideen“, Wahl „Streng nacheinander“): die Kamera fährt nicht mehr
  // von Gerät zu Gerät, sondern in an-laptop und an-handy erst zurück aufs ganze Bild (0 … streng.aus des Schritts), steht dort kurz (aus … ein) und fährt dann zum nächsten Gerät (ein … 1);
  // ausgang zieht zurück aufs Ganze. Dafür an-laptop und an-handy .14 → .24 (rund 180 px je Zoom bei 390 × 844), ausgang .06 → .14 (rund 250 statt 105 px). ablauf.js NW_PLAN fok
  handy: { asp: 1.18, masse: 2.1, rampe: .12, anteil: { aufbau: .70, vorspann: .18, "an-monitor": .14, monitor: .14, "an-laptop": .24, laptop: .14, "an-handy": .24, handy: .14, ausgang: .14 },
    streng: { aus: .42, ein: .58 },
    // Kamerafahrt je Gerät (01.12.2026, Erik: Bildschirme am Handy nicht lesbar, die Geräte standen rund ein Drittel so groß wie am Rechner): am Halt füllt der Bildschirm des Geräts das Feld
    // bis auf rand px je Seite, höchstens um max vergrößert (buehne3d.js neueWebsite fokusNW, ablauf.js NW_PLAN fok)
    fokus: { rand: 14, max: 4 } },
  rampe: .09,
  // Pseudokamera (Polish C3, Sollte; Muster GES.dreh): die Gruppe der Geräte dreht sich sparsam um die Senkrechte durch ihre Mitte, von gier[0] (Anfang des Aufbaus) gleichmäßig bis gier[1]
  // (Ende des Halts handy), Grad (positiv: die rechte Seite rückt nach hinten). Die Kamera ist auf alle Lagen der Drehung eingepasst (buehne3d.js neueWebsite), die Knoten wandern mit ihren Geräten.
  // Nur Breitbild (am Handy steht die Pyramide fest).
  dreh: { gier: [-6, 4] },
  // Schräge Kanten (Polish P2): die Kamera war auf die Mitte der ganzen Bühne gerichtet, die Geräte standen rechts außerhalb der Mitte, ihre Senkrechten kippten nach außen (Handy deutlich schief).
  // mitte: true = der Fluchtpunkt liegt in der Mitte des Ausschnitts der Geräte (verschobene Bildebene wie ein Shift-Objektiv; buehne3d.js neueWebsite), die Senkrechten stehen gerade
  mitte: true
};

// ---------- Haus 2: Modernisierung und Migration (Röhrenmonitor, Flachbildschirm, Transfer der Stücke) ----------
// Stehendes Bild, Ablauf am Scrollen (Erik, 20.11.2026: „es bleibt stehen und wird animiert obwohl ich weiter scrolle, sticky“): die Bühne klebt im Fenster (sticky) für `strecke` Bildschirmhöhen, der Nutzer scrollt
// nativ weiter, und der Scrollstand treibt den Ablauf (ablauf.js MIG_PLAN, HZ) stufenlos an, vorwärts wie rückwärts. Keine Haltepunkte, keine Schritte (schritte.js greift hier nicht), keine Mindestdauer,
// keine Glättung über Lenis hinaus. Danach löst sich die Bühne und scrollt mit dem Rest weg. Anordnung, Kamera und Ablauf wie in der stehenden Bühne davor (Stand gesamt-vor-mitlauf).
export const MIG = {
  // Breitbild: Röhrenmonitor links, Flachbildschirm rechts auf einer Linie (der Transfer fliegt quer über die Seite). Hochkant: Stellung der Szene (Flachbildschirm vorn).
  // roehre: x Mitte, z Vorderkante; flach: x Mitte des Fußes, z Hinterkante des Fußes (dort steht der Hals)
  geraete: {
    d: { roehre: { x: 0, z: 0 }, flach: { x: 5.3, z: .3 } },
    // Handy (20.11.2026): diagonal statt hintereinander. Hintereinander (Flachbildschirm vorn) verdeckte der Flachbildschirm den Röhrenmonitor ganz und beide standen nur rund 165 px breit; so stehen sie nebeneinander im Bild (Rechnung tmp/handy/mig.mjs)
    n: { roehre: { x: -1.5, z: -2.0 }, flach: { x: 1.8, z: 1.5 } }
  },
  kamera: { el: 19, fov: { d: 30, n: 38 } },
  // Ausschnitt: links/rechts px vom Rand der Bühne (Breitbild), oben/unten Anteile der Bühnenhöhe; der Text steht oben links über dem Röhrenmonitor
  // luft (Reparaturrunde 3, Erik: „auf kleinen screens … Überlappungen mit Text“): kleinster Abstand in px zwischen der Unterkante einer Textzeile und der Oberkante eines Geräts darunter
  // (gemessen, buehne3d.js migration frei: reicht ein Gerät näher heran, rückt die Oberkante des Ausschnitts hinunter)
  buehne: { links: 0, rechts: 46, oben: .24, unten: .075, luft: 24 },
  // Texte der Bühne. vorspann: Überschrift und Einleitung (erster Halt wie NW wand und Shops, kein Vorlauf): Überschrift oben links über dem Röhrenmonitor, die Sätze rechts daneben (stil.css);
  // der Röhrenmonitor klappt daneben auf, der Punkt läuft an der Schiene hinunter in seinen Stecker. Die Texte stehen (Platz wie bisher, nichts liegt über einem Modell) und wechseln am Scrollen
  // (rampe: Scrollweg des Wechsels in Bildschirmhöhen, erst blendet der alte aus, dann der neue ein; seite.js textStetig). Welcher Text bei welchem Abschnitt steht: ablauf.js MIG_PLAN (tx).
  halte: [
    { name: "vorspann", oben: .05 },     // Polish R2: .09 → .05 (der Abschnitt hat oben mehr Abstand, stil.css #migration; der Kopf steht so an derselben Stelle der Seite)
    { name: "alt", oben: .1 },
    { name: "mit", oben: .1 },
    { name: "neu", oben: .1 }
  ],
  rampe: .09,
  // Länge der stehenden Bühne in Bildschirmhöhen (Scrollweg des ganzen Ablaufs; Richtwert 3 bis 4: dann wirkt er bei normalem Scrollen ruhig) und Anteil jedes Abschnitts daran (ablauf.js MIG_PLAN;
  // nur die Verhältnisse zählen). Der Ablauf hängt eins zu eins am Scrollweg: jeder Abschnitt bekommt seinen Anteil, die Zeit szT läuft darin gleichmäßig. Abschnitte, in denen nichts geschieht
  // (szT 50 … 53, 56 … 58), bekommen nur einen Hauch, damit nirgends eine tote Strecke steht. Bei 900 px Fensterhöhe und 9: 1 Anteil = rund 0,9 Fensterhöhen = 810 px.
  //   spur (die Bastelspur zeichnet sich), roehre (der Röhrenmonitor klappt auf), stecker (Fahrt: der Punkt läuft in den Stecker), katalog (blättert, zoomt, Zeiger kringelt ein), abgang (der Betrachter
  //   zoomt heraus, der Zeiger fährt hinaus), fahrt-mit (Fahrt zum Flachbildschirm), flach (er klappt hoch), transfer (Höhepunkt: die Stücke fliegen), wechsel-seite und wechsel-html (Produktseite →
  //   Katalogseite, der Onlinekatalog erscheint), neu-bedienen (Zeiger, Suche, Tippen, Produktseite, Zeile Blau), neu-flach (der Röhrenmonitor zerfällt in Stufen, die Brücke blendet ein), ausgang (Fahrt hinaus)
  // neu-flach (der Röhrenmonitor zerfällt in Stufen, MIG.zerfall) hat .42 statt .15 (Erik, 20.11.2026: „das auseinanderfallen muss auch etwas komplexer“); strecke wächst im selben Verhältnis
  // (9 · 3,81 / 3,54), damit alle anderen Abschnitte genau so lang bleiben wie vorher.
  // Polish P2 (23.11.2026): neuer Schritt nah (das Bild gleitet groß auf den Röhrenmonitor, MIG.fokus) .2, abgang .12 → .2 (das Bild gleitet dort zurück); strecke im selben Verhältnis
  // (9,69 · 4,09 / 3,81), alle anderen Abschnitte bleiben so lang wie vorher
  // Reparaturrunde 3 (K3): der Zerfall ist dichter (MIG.zerfall endet bei rund .66 statt .91), neu-flach darum .42 → .30; strecke im selben Verhältnis (10,40 · 3,97 / 4,09)
  strecke: 10.41,
  anteil: { spur: .22, roehre: .3, stecker: .1, nah: .2, katalog: .6, abgang: .2, "fahrt-mit": .472, flach: .12, transfer: .5, "wechsel-seite": .15, "wechsel-html": .08, "neu-bedienen": .55, "neu-flach": .3, ausgang: .3 },
  // Handy: Röhrenmonitor links hinten, Flachbildschirm rechts vorn (diagonal, nichts verdeckt etwas; lage.js MIG.geraete.n); die Fahrten zum Flachbildschirm und hinaus sind gekürzt
  // Runde Handy 25 (24.11.2026, Erik: „so einbauen“): am Handy stehen die Geräte quer (Format d, Breitbild-Maße) und diagonal (Röhrenmonitor links hinten, Flachbildschirm rechts vorn), die Kamera blickt
  // etwas steiler (el 24) und das Feld ist breiter als hoch (asp 1,3): die Geräte füllen die Feldbreite, statt hochkant klein in einem hohen Feld zu stehen. geraete und kamera gelten nur am Handy
  // (MIG.geraete.d und MIG.kamera bleiben dem Breitbild).
  // Flug am Handy (30.11.2026, Erik: „Katalogseite hängt über dem linken Rahmen des Flachbildschirms und deckt den Ring zu, der Flieger durchsticht die leere Bildfläche, die Linie wirkt getrennt“):
  //  - geraete.flach.x 2,75 statt 2,15: der Kopf des Flachbildschirms stand mit seiner linken Kante rund 6 px links der Linie am Ring des Röhrenmonitors (X1 + .2) und verdeckte sie (Maske flachKopf);
  //    jetzt steht er rechts neben ihr, die Linie läuft vom Ring frei in der Lücke hinunter und unter dem Kopf in den Fuß (die Geräte werden dabei rund 6 % kleiner)
  //  - transfer: die Stücke flogen mit den Werten des Breitbilds (hover 6,2 zum Betrachter, gross 1,9): am Handy stehen sie dabei weit vor allem und im Bild tief, über dem Ring und dem linken Rahmen des
  //    Flachbildschirms; jetzt wenig Abstand zum Betrachter (gerade genug, dass sie vor dem schräg stehenden Kopf bleiben), mehr Höhe, kaum vergrößert (modelle-migration.js tauscht sie für den Bau ein)
  // fokus (01.12.2026, Kamerafahrt je Gerät): am Halt füllt der jeweilige Bildschirm das Feld bis auf rand px, höchstens um max vergrößert (buehne3d.js migration fokusSchirme). Im Onlinekatalog
  // ist die Seite ein Foto im Breitbildformat, ganz im Feld blieb ihre Schrift bei rund 6 px: das Bild geht darum beim Bedienen noch näher heran, erst auf das Suchfeld (suche), dann auf die
  // markierte Zeile mit den Artikelnummern samt den Zeilen darüber (zeile); Rechtecke in Bildpunkten des Fotos (migration-katalog-breit.jpg, 2178 × 1239). Ebenso der Katalog: während der Zeiger
  // zum Kringel fährt, geht das Bild auf die untere Hälfte der Seite 47 mit Tabelle und Kringel (blau, Anteile der Seite x0, y0, x1, y1). nah .04 → .10, damit
  // das Gleiten auf den Bildschirm des Röhrenmonitors nicht springt
  // Streng nacheinander (01.12.2026, Erik, siehe NW.handy): in fahrt-mit zieht das Bild erst zurück auf beide Geräte (0 … streng["fahrt-mit"] des Schritts; der Punkt steckt noch im Röhrenmonitor),
  // dann fährt der Punkt im stehenden ganzen Bild zum Flachbildschirm (ablauf.js MIG_PLAN fok, seite.js fahrtAb); vorher zog es über die ganze Fahrt zurück, während der Punkt schon lief.
  // fahrt-mit .12 → .24 (Zoom und Fahrt je rund 200 px wie vorher die Fahrt allein)
  handy: { asp: 1.3, geraete: { roehre: { x: -1.95, z: -2.2 }, flach: { x: 2.75, z: 1.7 } }, transfer: { hover: 2.3, rise: 1.7, seite: 0, gross: 1.2, breitMax: 1.9, dauer: .34, wende: [.45, .8] }, kamera: { el: 24, fov: { d: 30 } }, masse: 2.0, rampe: .12, streng: { "fahrt-mit": .5 }, fokus: { rand: 10, oben: 66, max: 6, blau: [-.06, .5, 1.06, 1.02], suche: [421, 236, 1388, 356], zeile: [1001, 760, 1773, 1239] }, anteil: { spur: .22, roehre: .30, stecker: .04, nah: .10, katalog: .60, abgang: .12, "fahrt-mit": .24, flach: .12, transfer: .50, "wechsel-seite": .15, "wechsel-html": .08, "neu-bedienen": .55, "neu-flach": .30, ausgang: .22 } },   // ausgang: Verbinder rechts und quer (seite.js verbMarken), der Punkt läuft das Feld hinaus, die rechte Schiene hinunter und quer; .08 → .22 (Handy, 30.11.2026, wie bei sst, ges, wer); nah .04 → .10 (Kamerafahrt je Gerät, 01.12.2026)
  // Ausschnitt am Halt alt im Breitbild (Polish C4/A3, Muss; Raumfassung migration-h02-alt: der Röhrenmonitor groß und frontal neben dem Text): Rechteck rechts der Schrift des Halts alt
  // (luft px Abstand), bis rechts px vor dem Spaltenrand, oben/unten als Anteil des Bildbands; der Röhrenmonitor füllt es (rand = Zugabe um ihn, Anteil), höchstens um gross vergrößert.
  // Das Bild wird als Ganzes verschoben und vergrößert (Bildausschnitt der Kamera, buehne3d.js migration fokusBei); die Linie wird dafür in der Bühne neu gebaut (seite.js ART.mig.vorher):
  // die Schiene bleibt an ihrem Ort, Bodenzeile und Stecker rücken mit dem Gerät.
  fokus: { luft: 64, rechts: 40, oben: .1, unten: .1, rand: .04, gross: 1.6 },
  // Brücke der Linie: zerfällt der Röhrenmonitor im Abschnitt neu-flach, blendet zwischen seinen beiden Anschlüssen die Linie ein (Anteile des Abschnitts neu-flach), damit sie nicht abreißt;
  // erst wenn die Frontwand mit dem Bildschirm liegt (vorher läge die Linie quer über dem stehenden Gerät)
  // Runde 2 (22.11.2026, Erik: „beim Einblenden der Brücke liegt die rote Linie kurz über den flach liegenden Monitorteilen“): erst, wenn die Frontwand nicht nur liegt (u ≈ .475), sondern ins Papier
  // verblasst ist (u ≈ .525, MIG.zerfall front + blass); vorher lag die Brücke auf ihrer Scharnierkante. Die übrigen Teile fallen nach außen, hinten oder innen und liegen nie auf der Bodenzeile.
  // Reparaturrunde 3 (K3): mit dem dichteren Zerfall liegt die Frontwand bei u ≈ .435 und ist bei ≈ .485 verblasst
  bruecke: [.50, .58],
  // Vorschau-Linien des flach liegenden Flachbildschirms (Runde 4, C5; seite.js ART.mig.vorschau): blenden in szT aus[0] … aus[1] (Fahrt in den Stecker) aus und an[0] … an[1] (Ende der Fahrt zu ihm, bis er sich hebt) wieder ein; der Knoten an seinem Fuß ebenso
  // Reparaturrunde 3 (M2, Muss; Befund: der Punkt fuhr szT 32,6 … 38 auf eine Linie ins leere Papier, vom Flachbildschirm stand noch nichts): an beginnt mit der Fahrt zum Flachbildschirm
  // (fahrt-mit ab 32,6, ablauf.js MIG_PLAN) und ist nach rund einem Viertel der Fahrt ganz da: Fuß, Knoten und Gerüst stehen, bevor die Linie ins Freie läuft
  // Handy: wie vorher (dort gibt es keine Linie, und bis zum Ende der Fahrt steht das Bild groß auf dem Röhrenmonitor: das Gerüst stünde angeschnitten am Rand)
  // Reparaturrunde 5 (S8, Befund Schlussdurchsicht 2: im Anlauf standen Fuß und Standrohr als Haarlinien unten rechts, gingen bei szT 18 … 20 und kamen bei 32,6 wieder – ein Ding erscheint,
  // verschwindet und kommt ohne Grund wieder): aus liegt vor dem Anfang der Szene (szT ab 0), die Vorschau ist im Anlauf nie da und erscheint einmal, stetig, mit der Fahrt zum Flachbildschirm
  // Handy (01.12.2026, streng nacheinander): an [38, 40.3] → [34.4, 36.3]: das ganze Bild steht jetzt nach der ersten Hälfte von fahrt-mit (szT 36,3), danach fährt der Punkt; Fuß und Gerüst
  // kommen, während das Bild zurückzieht, und stehen, bevor er losfährt (vorher fuhr er fast die ganze Fahrt auf leeres Papier zu)
  vorschau: { aus: [-2, -1], an: [32.6, 34.6], handy: { aus: [18, 20], an: [34.4, 36.3] } },
  // Zerfall des Röhrenmonitors (modelle-migration.js), Zeiten als Anteile des Abschnitts neu-flach (0 … 1). Die Teile gehen nacheinander, jedes für sich: es löst sich (kippt um kipp seines
  // Winkels, fängt sich zu vier Zehnteln wieder: Zögern), fällt mit Gewicht (beschleunigt, Fenster fall) und prallt zweimal ab (Höhen prall als Anteil des Stehwinkels, Dauer des ersten
  // Pralls prallZeit · Wurzel(Höhe / .1), jeder weitere ballistisch kürzer). Liegt es, gehen Farbe, Kanten und Bleistiftspur in blass weg (es wird wieder Papier der Seite, nichts bleibt liegen).
  // Reihenfolge (tak, BUMM, BUMM, tak): die rechte Seitenwand nach außen; die Frontwand mit dem Bildschirm nach vorn (schwer; der Deckel verliert sein Auflager, rutscht an ihrer Innenseite
  // hinunter und schlägt mit deckelPrall auf: Pultdach von der Rückwand); die Rückwand nach hinten (der Deckel bleibt mit der Spitze am Boden und faltet sich dabei flach auf sie); zuletzt
  // steht nur noch die linke Seitenwand, zögert und fällt nach innen (innen: auf den frei gewordenen Boden; nach außen läge sie über dem linken Rand der Bühne und auf der Schiene).
  // Alles endet vor 1: hinter dem Abschnitt steht der Bauzustand still.
  zerfall: {
    rechts: { los: [0, .06], fall: [.06, .14], kipp: .07, prall: [.1, .03] },
    front: { los: [.15, .23], fall: [.23, .34], kipp: .06, prall: [.12, .04] },
    // Polish C4 (Kann, 23.11.2026; Befund: Rückwand und Deckel standen nach dem Fall der Frontwand lange als aufgeschlagenes „Buch“): Rückwand und linke Seitenwand folgen dichter
    // Reparaturrunde 3 (K3; Befund Schlussdurchsicht: Rückwand mit Deckel und linke Seitenwand standen nach dem Fall der Frontwand noch als „Buch“): die Rückwand löst sich, während die
    // Frontwand fällt (beide gehen zugleich, die eine nach vorn, die andere nach hinten), und liegt kurz nach ihr (u ≈ .45); die linke Seitenwand folgt gleich danach. Nie stehen zwei Wände allein über Eck.
    rueck: { los: [.21, .25], fall: [.25, .37], kipp: .05, prall: [.09, .03] },
    links: { los: [.40, .46], fall: [.46, .53], kipp: .09, prall: [.08, .025], innen: true },
    deckelPrall: .08,
    prallZeit: .055,
    blass: .05,
    schatten: [.2, .7]
  },
  // Hebung (Erik, 24.11.2026, Halt Onlinekatalog: „Flachbildschirm steht zu tief, oben rechts viel leeres Papier, die Röhre ragt unten in den Textblock“): nach dem Transfer rückt der Flachbildschirm
  // über die Abschnitte bis zu neu-bedienen sparsam am Modell (keine Kamerafahrt) nach oben, wird etwas größer und dreht sich dezent zum Betrachter, bis seine Oberkante etwa auf Höhe der
  // Überschrift „Im neuen Onlinekatalog“ steht; der Röhrenmonitor rückt dabei nach links unten und wird kleiner (aus dem Fokus). Beide bleiben auf dem Boden (Fuß und Schatten gehen mit, kein Schweben),
  // die Linie dockt an den verschobenen Geräten an (wegMig, migStand). Weich am Scrollstand (szT), vorwärts wie rückwärts; nur Breitbild. Der Zerfall des Röhrenmonitors danach läuft im selben Rahmen.
  //  t: [von, bis] in szT (50 = Ende des Transfers, 60 = Beginn von neu-bedienen), smoothstep dazwischen
  //  flach: s = Maßstab um die Mitte seines Fußes (1 = wie gebaut), dx, dz = Verschub am Boden in Einheiten (z negativ = nach hinten = im Bild nach oben), gier = Drehung um die Senkrechte in Grad
  //    (negativ: er blickt etwas nach links, zur Mitte der Seite)
  //  roehre: s = Maßstab um die Mitte seiner Standfläche, dx, dz = Verschub (x negativ = links, z positiv = nach vorn = im Bild nach unten)
  // an: false (Erik, 25.11.2026: „hebung streichen“): der Hals wuchs, der Bildschirm hob vom Fuß ab; beide Geräte bleiben in Ruhelage (Werte bleiben zum Vergleich)
  hebung: { an: false, t: [50, 60], flach: { s: 1.26, dx: 0, dz: -2.2, gier: -9 }, roehre: { s: .78, dx: -.8, dz: .5 } },
  // Transfer: hover = wie weit die Stücke zum Betrachter abheben, rise = wie hoch sie steigen, seite = seitlich, gross = Vergrößerung auf dem Scheitel des Flugs,
  // dauer = Flugzeit eines Stücks (Anteil des Ereignisses; die Szene hatte .17). Die Starts werden so gestaucht, dass das letzte Stück mit dem Ereignis landet: es sind mehr Stücke zugleich in der Luft.
  // wende = wann sich ein Stück vom Druck zum Onlinekatalog wendet (Anteile seines Flugs; die Szene: .08 … .7). Breitbild erst nach dem Scheitel: oben zeigt es groß den Druck, beim Sinken wird es online.
  // Breitbild (Erik, 19.11.2026: Stücke flogen durch den Text): die Stücke steigen wenig und kommen weit nach vorn; so fliegen sie groß durch die freie Mitte zwischen den Geräten,
  // unter der Textspalte und über der Linie am Boden. breitMax: breiter als so viele Einheiten wird ein Stück im Flug nicht (die Leiste wächst darum nicht).
  transfer: { d: { hover: 6.2, rise: 1.3, seite: 0, gross: 1.9, breitMax: 2.6, dauer: .34, wende: [.45, .8] }, n: { hover: .8, rise: 1.2, seite: 0, gross: 1.2, dauer: .2, wende: [.08, .7] } }
};

// ---------- Haus 3: Shops (Beleg Gerwing: Laptop und Handy mit dem Shop, Pflasterfläche, Palette, drei Händlerhallen, Haus mit Terrasse, Lieferschein) ----------
// Anders als Neue Website und Migration steht die Kamera nicht still: sie fährt am Scrollweg von Halt zu Halt die Modellreihe entlang (wie die Haltekameras der Szene), der Text steht rechts.
// Kamerahalte (SHOP.kamera, ablauf.js SHOP_KAM): laptop, palette, hallen (nur im Vorbeifahren: der Punkt geht ins Tor), terrasse (Text hallen: die Terrasse baut sich groß im Bild auf).
export const SHOP = {
  // Lage der Modelle je Format: Zahlen aus entwurf-2026-11/seite/shops-raum-masse.js (LAGE, dort unverändert aus gerwing.js). NC × NR Steine, PX0 linke Kante der Fläche, ZFR Vorderkante von Laptop,
  // Palette und Hallen (die Lauflinie des Punktes liegt 0,75 davor), ZPAV Abstand der Fläche hinter ZFR, LW × SHT Laptop (Breite × Höhe des Deckels), LD Tiefe des Unterteils, PWD × PHG Handy,
  // PHV Handy so weit vor ZFR, P2X/P3X Mitte des Lieferscheins an Halt laptop/palette, HL Hallen [x0, Breite, Tiefe, Höhe], ZH Hauswand (Hinterkante der Terrasse), HX0, HX1 Hauswand, TX0 linke Kante der Terrasse.
  // Breitbild (19.11.2026): die Kamera fährt, darum stehen die Motive weiter auseinander als in der Szene. Laptop und Handy größer (Erik: Laptop so groß wie die Geräte bei Neue Website, rund 450 px),
  // das Handy vor der rechten Ecke des Laptops, die Fläche dahinter nach rechts versetzt und tief (die hinteren Reihen stehen über dem Deckel im Bild, oben links bleibt kein leeres Papier).
  // Haus und Terrasse rechts neben den Hallen vorn an der Lauflinie (Erik, 19.11.2026: „nicht genug vom Terrassenaufbau“): die Kamera fährt seitlich von den Hallen zur Terrasse und zeigt ihren Aufbau groß.
  lage: {
    d: { NC: 5, NR: 12, PX0: -7.9, ZFR: -1.4, ZPAV: 1.85, LW: 2.75, SHT: 1.7, LD: 1.5, LX0: -9.3, PWD: .64, PHG: 1.2, PHX0: -6.95, PHV: .45, P2X: -5.48, AX0: .2, P3X: 3.65,
      HL: [[8.0, 2.9, 3.1, 1.5, 1.3], [11.1, 3.4, 3.5, 1.75, 0], [14.7, 2.9, 3.1, 1.5, 1.3]], ZH: -4.9, HX0: 21.1, HX1: 29.0, TX0: 23.3 },
    // Polish P3 (23.11.2026, A2/C5 „fast leere Bilder in den Kamerafahrten“): die Motive rücken zusammen – Palette .9 näher an die Fläche (AX0 1,1 → ,2, der Lieferschein an ihr mit, P3X ,15 → −,75),
    // Polish R2 (23.11.2026, Restpunkt „der vergrößerte Lieferschein verdeckt ein Drittel der Palette“): der Lieferschein steht an der Palette rechts neben ihr (P3X −,75 → 3,65, unter dem Text),
    // nicht links davor; auf der Fahrt zu den Hallen geht er so nach rechts weiter, ohne vor dem Stapel vorbeizuziehen. Er kreuzt die Palette nur in der Kamerafahrt, solange sie aus Brettern besteht.
    // Hallen 1,7 näher (x0 9,7/12,8/16,4 → 8,0/11,1/14,7), Haus und Terrasse 2,5 (HX0/HX1/TX0). In jeder Fahrt steht das alte Motiv noch im Anschnitt, während das neue hereinkommt.
    // Runde 4 (22.11.2026): Haus und Terrasse 3 weiter rechts (HX0 20,6 → 23,6, HX1 28,5 → 31,5, TX0 22,8 → 25,8): am Halt terrasse stand die rechte Halle als grauer Keil neben der Schiene,
    // und am Halt hallen lagen die flachen Teile des Hauses (Schnittlinien) oben rechts im Bild
    // Handy, Runde 2 (22.11.2026): Palette und Lieferschein an ihr um .75 nach links (AX0 7,65 → 6,9, P3X 8,85 → 8,1): ihr rechter Rand ragte bei Hallen und Terrasse links als Splitter ins Feld
    // Runde 4 (22.11.2026, Befund „Haus, Hallen und Lieferschein stapeln sich im Feld“): Haus und Terrasse stehen auch hochkant rechts neben den Hallen (vorher dahinter, ZH −8,8, HX0 13,3),
    // die Kamera fährt wie im Breitbild zu ihnen; der Lieferschein steht dann links vor der Terrasse (lageShop SN, modelle-shops.js)
    n: { NC: 5, NR: 10, PX0: 1.925, ZFR: -.6, ZPAV: 1.2, LW: 1.5, SHT: .93, LX0: 2.0, PHX0: 3.75, PHV: .1, P2X: 5.05, AX0: 6.9, P3X: 8.1,
      HL: [[11.0, 2.1, 1.9, 1.05, 1.1], [12.75, 2.5, 2.2, 1.25, 0], [14.9, 2.1, 1.9, 1.05, 1.1]], ZH: -4.0, HX0: 19.6, HX1: 26.6, TX0: 20.6 }
  },
  // Hallen (Runde 2, 22.11.2026, Erik: „die Hallen wirken klotzig“): HL je Halle [x0, Breite, Tiefe, Traufhöhe, Versatz nach hinten]; Satteldach mit dach Grad Neigung (First längs in die Tiefe,
  // Giebel nach vorn), die zuständige mittlere Halle größer und vorn, die beiden anderen um den Versatz zurück (Tiefe im Bild statt einer Reihe gleicher Würfel). Der Lieferschein wartet links
  // neben der Reihe (warten: Abstand seiner rechten Kante zur ersten Halle), nicht mehr vor den Toren.
  halle: { dach: 17, warten: .4 },
  hausH: 3.1,                                           // Höhe der Hauswand (shops-raum-masse.js HAUS_H)
  // Terrasse: Breite × Tiefe, Höhe der fertigen Fläche, Platten (Breite × Tiefe, Dicke; sie legen sich Reihe für Reihe von der Hauswand nach vorn auf den Unterbau), die Lücke des letzten Steins
  // (Reihe von vorn, Platte von links gezählt)
  terrasse: { w: 5.2, t: 3.2, h: .24, platte: { w: .65, t: .4, d: .05 } },
  // Lieferschein: Entwurfsmaß 344 × 388 (shops-schirme.js BELEG, scheinHB), Breite im Raum, Neigung nach hinten, Abstand des Blatts hinter dem Fußpunkt
  // gross (Polish P3, C5 „Lieferschein an den Hallen klein“): ab der Fahrt zu den Hallen (an-hallen) wächst er auf das gross-fache (Breitbild 1,3), an Hallen und Terrasse steht er so groß, wie er
  // als Träger der Szene verdient; der Flieger faltet ihn in dieser Größe (lageShop SW = welt · gross, SW0 = welt am Laptop und an der Palette; modelle-shops.js slip.scale)
  // Reparaturrunde 5 (M1): er wächst erst in der Kamerafahrt zu den Hallen (kamera-hallen), wenn der Text palette ausgeblendet ist, nicht mehr in an-hallen unter dem Text
  schein: { W: 344, H: 388, welt: { d: 1.5, n: 1.62 }, gross: { d: 1.3, n: 1 }, kipp: .1, tief: .16 },
  // Reparaturrunde 5 (M1): so viele px bleiben mindestens zwischen der Unterkante der Schrift und dem Lieferschein (buehne3d.js shops frei, gemessen an den Zeilen; seite.js ART.shop.region)
  frei: 28,
  // Kamera je Halt: Höhe el in Grad (die Szene: laptop 22, palette 28, hallen 16), Sichtfeld fov. laptop 34: von oben liegt die Fläche hinter dem Deckel frei; terrasse 33: die Platten sind
  // von oben zu sehen, während sie sich legen. Der Wechsel der Höhe zwischen den Halten ist die leichte Drehung der Modelle in den Fahrten.
  // terrasse 44 statt 33 (Feinschliff 20.11.2026, Erik: „Bei Gerwing sehe ich mir noch nicht genug vom Terrassenaufbau“): der Blick kommt von weiter oben, die Hauswand wird im Bild niedriger, die
  // Terrassenfläche mit den Platten größer; die Kamera dreht sich auf der Fahrt von den Hallen (24) dorthin spürbar hinauf (die sparsame Drehung, die Erik meint).
  // anker (Abnahme 20.11.2026): die Motive stehen im Ausschnitt unten bündig (Lauflinie auf der Bodenhöhe); hallen mittig: die drei flachen Hallen füllen den Ausschnitt in der Breite und wären unten
  // bündig nur rund 120 px hoch, darüber zwei Drittel leeres Papier (Erik). Mittig stehen sie auf halber Höhe, die Kamera gleitet in kamera-hallen hinauf und in kamera-terrasse wieder hinunter.
  // Runde 1 (22.11.2026, Befund „die Hallen stehen winzig in einer fast leeren Fläche“): Hallen im Breitbild höher und tiefer (lage.d HL: Höhe 1,9 … 2,2 statt 0,8 … 0,95, Tiefe 2,4 statt 1,2), enger
  // beieinander (Reihe 7,7 statt 8,5 breit), Blick hallen 28 statt 24: Dächer und Tiefe kommen ins Bild, die Reihe füllt den Ausschnitt auch in der Höhe.
  // Runde 2: hallen 34 statt 28 (die Satteldächer kommen ins Bild, die Reihe füllt den Ausschnitt auch in der Höhe)
  kamera: { el: { laptop: 34, palette: 26, hallen: 40, terrasse: 44 }, fov: { d: 30, n: 40 }, anker: { hallen: "mitte" } },
  // Ausschnitt der Modelle je Halt (Breitbild): links ab dem Textrand der Seite + links px, rechts bis luft px vor der Textspalte (rechts), oben Anteil der Bühnenhöhe; die Lauflinie
  // (Vorderkante, dort läuft die rote Linie) liegt unten bündig bei (1 − unten) der Höhe, an allen Halten gleich hoch. Hochkant: volle Breite, Text darunter (nur technisch).
  buehne: { links: 6, luft: 40, oben: .1, unten: .13 },
  // Ausschnitt am Halt hallen (Runde 2): volle Spalte (seite.js ART.shop.region), oben/unten Anteile des Bildbands
  // Polish P3 (A2/C5): an den Hallen steht jetzt ein Text (Halt haendler); der Ausschnitt endet darum wie an den anderen Halten luft px vor der Textspalte, nur oben/unten bleiben eigen
  hallenAusschnitt: { oben: .13, unten: .09 },
  // Texte der Bühne (data-halt), oben: Lage des Textes (Anteil der Höhe des Bildbands); mitte: statt oben die Mitte des Textblocks auf diesem Anteil (seite.js messen). vorspann: Überschrift und
  // Einleitung (erster Halt wie NW wand; der Laptop baut sich daneben auf, der Punkt läuft in ihn hinein). laptop und palette bleiben oben (.17): in den Fahrten an-palette und an-hallen reist der
  // Lieferschein mit dem Punkt auf der Lauflinie unter der Textspalte hindurch, tiefer gesetzter Text läge auf ihm (Sichtprüfung 20.11.2026); hallen steht auf der Höhe von Haus und Terrasse (mitte),
  // dort steht der Lieferschein links.
  // Während einer Kamerafahrt steht kein Text (nichts fährt unter ihm durch); hallen steht erst, wenn das Haus steht (Feinschliff 20.11.2026: seine Wände klappen sonst über den Text; Polish P3: ab anflug statt geliefert).
  halte: [
    { name: "vorspann", oben: .15 },
    { name: "laptop", oben: .17 },
    { name: "palette", oben: .17 },
    // Polish P3 (A2/C5, „keine Fensterhöhen ohne Text“): Platz für einen Text an den Hallen (Schritte hallen-bau bis heraus; der Wortlaut kommt mit dem neuen Inhalt, index.html data-halt="haendler")
    { name: "haendler", oben: .17 },
    { name: "hallen", mitte: .47 }
  ],
  // Abschnitte der Bühne (ablauf.js SHOP_PLAN; jeder bekommt am Scrollweg seinen Anteil, nichts hängt an einer Dauer):
  //   aufbau (Animation: Laptop und Handy bauen sich auf), vorspann (Fahrt: der Punkt läuft die Schiene hinunter in den Laptop), laptop (Animation: Lieferschein steht auf, Stempel, Steine legen sich),
  //   an-palette (Fahrt, der Lieferschein fährt mit), kamera-palette (Animation: die Kamera fährt zur Palette), palette (Animation: Stapel Lage für Lage, Stempel), an-hallen (Fahrt vor das Tor),
  //   kamera-hallen (Kamerafahrt), hallen-bau (Animation: die drei Hallen bauen sich auf), an-tor (Fahrt ins Tor), haendler (Animation: der Punkt in der Halle, Haken „an Händler“),
  //   heraus (Fahrt zur Terrasse, der Lieferschein fährt mit), kamera-terrasse (Kamerafahrt), haus-bau (Animation: das Haus steht auf), geliefert (Animation: Haken „geliefert“),
  //   terrasse-bau (Animation: aus der Lieferung Unterbau, Platten, Treppe, Deko), an-haus (Fahrt vor die Treppe), ausgang (Fahrt hinaus)
  // Scrollweg der Bühne in Bildschirmhöhen (Summe der Anteile · 2,55 (Feinschliff 20.11.2026: Strecken ohne sichtbare Veränderung gestrafft); Tempo wie Migration: 9 Bildschirmhöhen für Summe 3,54, also 2,5 je Anteil) und Anteil jedes Abschnitts daran (nur die Verhältnisse zählen);
  // rampe: Scrollweg des Textwechsels in Bildschirmhöhen (erst blendet der alte aus, dann der neue ein; seite.js textStetig)
  // FLIEGER (20.11.2026): anflug .3 dazu (der Flieger bringt den Lieferschein, flieger3d.js), strecke im selben Verhältnis länger (12,6 · 5,21 / 4,91), alle anderen Abschnitte bleiben gleich lang
  // Runde 4 (22.11.2026, Befund „kamera-palette und kamera-hallen fast leere Bilder“): beide Fahrten .25 → .13, die Strecke im selben Verhältnis kürzer (13,37 · 4,97 / 5,21)
  // Polish P3 (A2/C5): die Motive stehen näher, die Kamerafahrten sind kürzer (kamera-palette und kamera-hallen .13 → .10, kamera-terrasse .25 → .18), die Strecke im selben Verhältnis (12,75 · 4,84 / 4,97)
  // Reparaturrunde 5 (S6): hallen-bau .36 → .24 (dort fährt nur noch das Rolltor hoch; solange der Halt haendler ohne Wort ist, steht das Bild kürzer), terrasse-bau .38 → .3 (der Unterbau
  // steht schon mit dem Haus auf), die Strecke im selben Verhältnis kürzer (12,42 · 4,64 / 4,84)
  strecke: 13.01,
  anteil: { aufbau: .35, vorspann: .3, laptop: .6, "an-palette": .297, "kamera-palette": .135, palette: .5, "an-hallen": .27, "kamera-hallen": .135, "hallen-bau": .24, "an-tor": .162, haendler: .08, heraus: .243, "kamera-terrasse": .243, "haus-bau": .3, anflug: .3, "terrasse-bau": .3, "an-haus": .162, geliefert: .15, ausgang: .3 },
  // Handy: die Fahrten des Punktes (vorspann, an-*, heraus, ausgang) sind gekürzt, Animationen und Kamerafahrten bleiben
  // vorspann (Runde 25, Befund „Vorspann: Laptop und Handy klein, darüber viel Papier“): am Handy passt die Kamera im Vorspann auf Laptop und Handy allein (fassungShop vorspann) und zieht im Schritt laptop auf den Halt laptop zurück
  // (Anteile des Schritts: bis von voll, bis bis wieder ganz die Kamera des Halts; die Steine legen sich dort erst)
  handy: { vorspann: [.1, .7], asp: 1.17, masse: 2.0, rampe: .12, anteil: { aufbau: .35, vorspann: .06, laptop: .6, "an-palette": .05, "kamera-palette": .12, palette: .5, "an-hallen": .05, "kamera-hallen": .12, "hallen-bau": .36, "an-tor": .04, haendler: .1, heraus: .22, "kamera-terrasse": .12, "haus-bau": .3, anflug: .2, "terrasse-bau": .3, "an-haus": .04, geliefert: .15, ausgang: .08 } },
  rampe: .09,
  // Pseudokamera (Erik, 25.11.2026: wählt Drehungen als Pseudokamera für Werdegang, Shops, Kontakt, Betreuung; Vorbild Neue Website NW.dreh): ab dem Terrassenbau (von = Anfang des Schritts, bis = Ende des
  // Schritts) dreht sich die ganze Welt der Szene gleichmäßig (weich an beiden Enden, am Scrollstand, vorwärts wie rückwärts) um gier Grad um die Senkrechte durch die Mitte von Haus und Terrasse
  // (negativ: die rechte Seite rückt nach vorn, links geht es zurück; gewählt, weil bei der anderen Richtung der Lieferschein vor der Terrasse nach vorn kommt und die Linie ihn quert). Davor steht alles still: der Flug des Lieferscheins (FLIEGER.shop) und die Landung vor der Terrasse bleiben
  // unberührt. Die Drehung endet mit an-haus, bevor der Ausgang beginnt (dessen Ecke steht so fest). Linie (Zeile vor der Treppe, Knoten) und Kamera des Halts terrasse (eingepasst auf Anfangs- und
  // Endlage) rechnen dieselbe Drehung (buehne3d.js shops dreh0). Nur Breitbild.
  dreh: { gier: -6, von: "terrasse-bau", bis: "an-haus" },
  // rote Linie: Ausgang rechts neben dem Haus (Einheiten)
  linie: { rechts: 1.1 },
  // Kamerafahrt (Runde 9, 23.11.2026, Erik: „Ich fand es schöner, als … man wirklich halt nach rechts weiter rüber geht“): die Schiene von oben gehört zur Welt wie die Modelle. Sie steht
  // am Halt laptop an der Schiene der Seite und läuft bei jeder Fahrt mit Laptop, Lauflinie und Knoten links aus dem Bild (buehne3d.js shops linie); keine Blende an der Schiene mehr,
  // der Anschnitt am Fensterrand ist die Bewegung. Über der Höchstbreite blendet die Spalte (SEITE.blende) Canvas, Bildschirme und Bühnenlinie weich aus.
  // andock: Bügel der Linie an Laptop und Tor (wegShop): laptopX = Knoten so weit rechts der linken Laptopkante, laptop / tor = halbe Breite des Bügels (Einheiten)
  andock: { laptopX: .75, laptop: .35, tor: .3 },
  // Knoten erst, wenn ihr Gerät steht (Bauzustand b, modelle-shops.js): Laptop (Deckel ab .115 … .16), Tor der mittleren Halle (Hallen .635 … .685); vorher hing der Ring des Tors im Leeren
  knotenAb: [.15, .68]
};
// Lage aller Teile der Szene (wie lage() in shops-raum-masse.js; nur die Herkunft der Zahlen ist SHOP.lage)
export function lageShop(f) {
  const N = f === "n", LG = SHOP.lage[f], TE = SHOP.terrasse;
  const CW = .6, RH = .3, NC = LG.NC, NR = LG.NR, PX0 = LG.PX0, PX1 = PX0 + NC * CW, SH = .12, G = .012;
  const ZFR = LG.ZFR, ZL = ZFR + .75, ZFF = ZFR - LG.ZPAV, PZB = ZFF - NR * RH, PZF = PZB + (NR - .5) * RH;
  const LW = LG.LW, LD = LG.LD || 1.0, LH = .07, SHT = LG.SHT, LX0 = LG.LX0, LZF = ZFR, LX1 = LX0 + LW, LZB = LZF - LD, LEAN = .2;
  const PWD = LG.PWD || .5, PHG = LG.PHG || .94, PHX0 = LG.PHX0, PHZ = ZFR + (LG.PHV || 0);
  const AX0 = LG.AX0, AX1 = AX0 + 2.4, AZ0 = ZFR, AZ1 = ZFR - 1.4, AH = 1.42, AP = .3, NL = 8;
  const HL = LG.HL.map(([x0, w, d, h, zur = 0]) => [x0, ZFR - zur, w, d, h]), FH = w => w / 2 * Math.tan(SHOP.halle.dach * Math.PI / 180);
  const gate = i => HL[i][0] + HL[i][2] / 2;
  const GX = (HL[1][0] + HL[1][2] + HL[2][0]) / 2;
  const ZH = LG.ZH, TX0 = LG.TX0, TX1 = TX0 + TE.w, TZB = ZH, TZF = ZH + TE.t, TH = TE.h, TB = TH - TE.platte.d, SX0 = TX0 + 2.9, SX1 = TX0 + 4.5, NS = 2, RS = TB / NS, TS = .36;
  const HX0 = LG.HX0, HX1 = LG.HX1, HD = 1.8, HWL = HX1 - HX0, HHS = SHOP.hausH;
  const ZHS = ZH + 4.1, XHS = (SX0 + SX1) / 2;
  const P2X = LG.P2X, P3X = LG.P3X, S = SHOP.schein;
  const SW0 = S.welt[f], SW = SW0 * ((S.gross && S.gross[f]) || 1), SHT2 = SW * S.H / S.W, KIPP = S.kipp;
  // Handy: der Lieferschein steht an den Hallen fest (SN; Runde 4: x nicht mehr an TX0 gebunden, die Terrasse steht jetzt rechts); in kamera-terrasse geht er dort weg (b weg) und steht
  // während des Hausbaus links vor der Terrasse wieder auf (b neu, Lage XB wie im Breitbild; Runde 6: neu [.83, .84] statt [.815, .84], das winzige Blatt im Aufwachsen stand als graues Quadrat unter dem Haus). Runde 2: links neben der Terrasse und so weit hinter der mittleren Halle, dass er über ihrem First frei steht (vorher lugte er hinter der rechten Halle hervor)
  // Reparatur R3 (K11, 23.11.2026, Befund „Lieferschein schwebt über den Hallen“): 1,2 statt 2,7 hinter der mittleren Halle; sein Fuß liegt im Bild hinter dem Dach, er steht sichtbar hinter ihr
  const SN = N ? { x: HL[1][0] + .64, z: HL[1][1] - HL[1][3] - 1.2, born: .7, weg: [.745, .76], neu: [.83, .84] } : { x: SX0 - 1.5, z: ZHS + .25, born: .7 };
  // Lieferschein: wartet links neben der ersten Halle (XT; Runde 2: vorher vor dem Tor der mittleren Halle, er verdeckte die linke Halle und das Tor), steht am Ende links vor der Terrasse (XB), beide auf der Lauflinie
  const XT = HL[0][0] - SHOP.halle.warten - SW / 2, XB = TX0 - SW / 2 - .25;
  return { N, CW, RH, NC, NR, PX0, PX1, SH, G, ZFR, ZL, ZFF, PZB, PZF, LW, LD, LH, SHT, LX0, LX1, LZF, LZB, LEAN, PWD, PHG, PHX0, PHZ, AX0, AX1, AZ0, AZ1, AH, AP, NL, HL, FH, gate, GX,
    ZH, TX0, TX1, TZB, TZF, TH, TB, SX0, SX1, NS, RS, TS, HX0, HX1, HD, HWL, HHS, ZHS, XHS, P2X, P3X, SW, SW0, SK0: SW0 / SW, SHT2, KIPP, SN, XT, XB, XR: HX1 + SHOP.linie.rechts, c0: .035 };
}
// Umriss des stehenden Lieferscheins bei (x, z) (das Blatt steht tief hinter dem Fußpunkt und ist um kipp nach hinten geneigt); k = Größe (Anteil von SW: am Laptop und an der Palette SK0)
const scheinBox = (G, x, z, k = 1) => { const w = G.SW * k / 2, h = G.SHT2 * k, zt = z - SHOP.schein.tief * k - h * Math.sin(G.KIPP); return [[x - w, 0, z], [x + w, 0, z], [x - w, h * Math.cos(G.KIPP), zt], [x + w, h * Math.cos(G.KIPP), zt]]; };
const quader = (x0, x1, y1, z0, z1) => { const P = []; for (const x of [x0, x1]) for (const z of [z0, z1]) P.push([x, 0, z], [x, y1, z]); return P; };
// Punkte, die am Halt im Ausschnitt stehen sollen (aufgebaut), je Halt; dazu die Lauflinie vorn (unten bündig im Ausschnitt). Laptop: Unterteil und Oberkante des Deckels (der Deckel steht hinten).
export function fassungShop(G) {
  const lauf = (x0, x1) => [[x0, 0, G.ZL], [x1, 0, G.ZL]];
  const hallen = G.HL.flatMap(([x0, z0, w, d, h]) => [...quader(x0, x0 + w, h, z0 - d, z0), [x0 + w / 2, h + G.FH(w), z0], [x0 + w / 2, h + G.FH(w), z0 - d]]), haus = [...quader(G.HX0, G.HX1, G.HHS, G.ZH - G.HD, G.ZH), ...quader(G.TX0, G.TX1, .95, G.TZB, G.TZF + .8)];
  return {
    // Handy, Runde 25: der Vorspann zeigt nur Laptop und Handy, die Kamera passt darauf (ohne die Fläche der Steine), buehne3d.js shops kamBei
    vorspann: [...quader(G.LX0, G.LX1, G.LH, G.LZB, G.LZF), ...[G.LX0, G.LX1].map(x => [x, G.LH + G.SHT * Math.cos(G.LEAN), G.LZB - G.SHT * Math.sin(G.LEAN)]), ...quader(G.PHX0, G.PHX0 + G.PWD, G.PHG, G.PHZ - .32, G.PHZ - .28), ...lauf(G.LX0, G.PHX0 + G.PWD)],
    laptop: [...quader(G.PX0, G.PX1, .15, G.PZB, G.PZF), ...quader(G.LX0, G.LX1, G.LH, G.LZB, G.LZF), ...[G.LX0, G.LX1].map(x => [x, G.LH + G.SHT * Math.cos(G.LEAN), G.LZB - G.SHT * Math.sin(G.LEAN)]),
      ...quader(G.PHX0, G.PHX0 + G.PWD, G.PHG, G.PHZ - .32, G.PHZ - .28), ...scheinBox(G, G.P2X, G.ZL, G.SK0), ...lauf(G.LX0 + .4, G.P2X + G.SW0 / 2)],
    palette: [...quader(G.AX0, G.AX1, G.AH, G.AZ1, G.AZ0), ...scheinBox(G, G.P3X, G.ZL, G.SK0), ...lauf(Math.min(G.AX0, G.P3X - G.SW0 / 2), Math.max(G.AX1, G.P3X + G.SW0 / 2))],
    // im Vorbeifahren: die drei Hallen, der Lieferschein wartet vor dem Tor (Breitbild); hochkant die Hallen mit dem Lieferschein groß (20.11.2026: vorher mit Haus und Terrasse in einem Bild,
    // die Hallen standen rund 70 px klein unten im Feld), das ganze Bild erst am Halt terrasse
    hallen: G.N ? [...hallen, ...scheinBox(G, G.SN.x, G.SN.z), ...lauf(G.HL[0][0] - .3, G.HL[2][0] + G.HL[2][2] + .3)] : [...hallen, ...scheinBox(G, G.XT, G.ZL), ...lauf(G.XT - G.SW / 2, G.HL[2][0] + G.HL[2][2] + .3)],
    // Runde 4: hochkant nur noch Haus, Terrasse und Lieferschein (die Hallen stehen links daneben, außerhalb); im Breitbild Luft links vom Lieferschein (er stand eingeklemmt an der Schiene)
    terrasse: G.N ? [...haus, ...scheinBox(G, G.XB, G.ZL), ...lauf(G.XB - G.SW / 2 - .3, G.HX1)] : [...haus, ...scheinBox(G, G.XB, G.ZL), ...lauf(G.XB - G.SW / 2 - 1.0, G.HX1)]
  };
}
// Weg der roten Linie in der Szene (Tron: achsparallele Geraden und Viertelkreise, tron.js; wie weg() in shops-raum-masse.js ohne das Plakat): von xs auf der Lauflinie (dort kommt die Schiene
// der Seite an) zum Laptop, am Lieferschein (ls_a) und an der Palette (palette) vorbei bis vor das Tor der mittleren Halle (ls_t: dort wartet der Lieferschein), zum Tor, an den Hallen vorbei zum
// Lieferschein vor der Terrasse (ls_b), vor die Treppe des Hauses (haus) und rechts hinaus (ende). Marken ls_a, ls_t, halle_aus, ls_b: Weg des Lieferscheins (modelle-shops.js).
// Andocken (Runde 9, 23.11.2026, Erik: „es gibt jetzt eine Abzweigung in der Linie“, „so ne Kurve ist nicht erlaubt so eckig“): an Laptop und Tor EIN Strang ohne Stich und T-Stoß – ein Bügel
// von der Lauflinie hinauf an die Vorderkante des Geräts, ein Stück an ihr entlang und wieder hinunter, jede Ecke ein Viertelkreis. Der Knoten sitzt in der Mitte des Bügels an der Vorderkante
// (Marke laptop bzw. halle; laptop_aus / halle_aus sind dieselbe Stelle, buehne3d.js shops weg). andock: halbe Breite des Bügels (Einheiten; im Bild mindestens zwei Radien).
export function wegShop(G, xs) {
  const R2 = .3, R1 = .15, w = (x, z, o = {}) => ({ p: [x, G.c0, z], ...o }), A = SHOP.andock;
  const xK = G.LX0 + A.laptopX, xL = xK - A.laptop, xL2 = xK + A.laptop, xT = G.gate(1), xH = xT - A.tor, xH2 = xT + A.tor, zT = G.HL[1][1];
  return [
    w(xs, G.ZL, { name: "start" }),
    w(xL, G.ZL, { r: R2 }), w(xL, G.LZF, { r: R1 }), w(xK, G.LZF, { name: "laptop" }), w(xL2, G.LZF, { r: R1 }), w(xL2, G.ZL, { r: R2 }),
    w(G.P2X, G.ZL, { name: "ls_a" }), w(G.P3X, G.ZL, { name: "palette" }), w(G.XT, G.ZL, { name: "ls_t" }),
    w(xH, G.ZL, { r: R2 }), w(xH, zT, { r: R1 }), w(xT, zT, { name: "halle" }), w(xH2, zT, { r: R1 }), w(xH2, G.ZL, { r: R2 }),
    w(G.XB, G.ZL, { name: "ls_b" }), w(G.XHS, G.ZL, { name: "haus" }), w(G.XR, G.ZL, { name: "ende" })
  ];
}

// ---------- Maße der Migrationsgeräte (wie lage() der Szene entwurf-2026-11/seite/migration-raum-masse.js, nur die Stellung kommt aus MIG.geraete) ----------
const ALT_ABM = { d: { W: 470, H: 325 }, n: { W: 250, H: 268 } }, NEU_ABM = { n: { W: 240, H: 521 } };
export function geraeteMig(f, handy = false) {
  const N = f === "n", P = handy ? MIG.handy.geraete : MIG.geraete[f];
  // Röhrenmonitor: Keilgehäuse (vorn hoch, hinten niedrig), Frontwand = Bildschirm mit Kinn; hochkant hochformatig
  const CW = N ? 3.2 : 3.5, ISX = N ? .3 : .36, TOPI = .22, CHIN = N ? .8 : .76, DW = CW - 2 * ISX, DH = DW * ALT_ABM[f].H / ALT_ABM[f].W, CHT = TOPI + DH + CHIN, HB = N ? 1.6 : 1.5, DEP = N ? 2.4 : 1.8;
  const CX = P.roehre.x, X0 = CX - CW / 2, X1 = CX + CW / 2, ZF = P.roehre.z;
  // Flachbildschirm: der gemeinsame Monitor (monitor.js), Anzeige 16:10 (hochkant hochformatig), zurückgeneigt (LEAN). Breitbild Kinn .46 statt .76 (Polish R2: das Kinn wirkte schwer)
  const XN = P.flach.x, ZFB = P.flach.z;
  const MM = N ? monitorMass({ breite: 2.3, hoehe: 2.3 * NEU_ABM.n.H / NEU_ABM.n.W, kinn: .45, hals: .8, halsBreite: .34, fuss: 1.5, rand: { x: .1, y: .08 }, rahmen: .05, neigung: .5 }) : monitorMass({ breite: 4.2, neigung: .35, kinn: .46 });
  const { NH, NW: NWh, FW, DX, DY, CH, SW, SL, rand } = MM, BZB = MM.rahmen, LEAN = MM.neigung;
  // Weg des Punktes: Lauflinie zL knapp vor der Frontwand, Stecker an der linken unteren Ecke der Frontwand
  const c0 = .035, zL = ZF + c0, crtPlugX = X0 - .06, yIn = .3;
  return { N, CW, ISX, TOPI, CHIN, DW, DH, CHT, HB, DEP, CX, X0, X1, ZF, XN, ZFB, NH, NW: NWh, FW, DX, DY, CH, BZB, SW, SL, LEAN, rand, c0, zL, crtPlugX, yIn, hoeheOben: MM.hoeheOben, zurueck: MM.zurueck };
}
// Hebung (MIG.hebung): Anteil 0 … 1 zur Zeit szT (smoothstep zwischen hebung.t); 0 = Ruhelage. Gelesen von modelle-migration.js (Knoten der Geräte), buehne3d.js (Weg der Linie) und seite.js (Pfade neu bauen).
export function migHebung(t) {
  const H = MIG.hebung; if (!H || H.an === false || typeof t !== "number" || !(t > H.t[0])) return 0;
  const x = Math.min(1, (t - H.t[0]) / (H.t[1] - H.t[0]));
  return x * x * (3 - 2 * x);
}
// Abbildung eines Geräts bei Hebung u (0 … 1) als Matrix 3 × 4 (Zeilen, wie die Knoten in falt.js): Maßstab und Drehung um die Senkrechte um den Drehpunkt (Mitte des Fußes bzw. der Standfläche, auf dem Boden), dazu Verschub am Boden.
// dev: "flach" oder "roehre" (G aus geraeteMig)
export function migMatrix(u, dev, G) {
  const H = MIG.hebung[dev], F = dev === "flach", c = F ? [G.XN, G.ZFB + G.NH / 2] : [G.CX, G.ZF - G.DEP / 2];
  const s = 1 + (H.s - 1) * u, dx = (H.dx || 0) * u, dz = (H.dz || 0) * u, g = (H.gier || 0) * u * Math.PI / 180, co = Math.cos(g) * s, si = Math.sin(g) * s;
  return [co, 0, si, c[0] + dx - (co * c[0] + si * c[1]), 0, s, 0, 0, -si, 0, co, c[1] + dz - (-si * c[0] + co * c[1])];
}
export function migPunkt(u, dev, G, p) {
  const M = migMatrix(u, dev, G);
  return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[3], M[4] * p[0] + M[5] * p[1] + M[6] * p[2] + M[7], M[8] * p[0] + M[9] * p[1] + M[10] * p[2] + M[11]];
}
// Punkte, die in der Fassung stehen sollen: beide Geräte aufgebaut. Der Flug der Stücke gehört nicht dazu (er darf über die Seite hinausfliegen).
export function fassungMig(G) {
  const P = [], { X0, X1, ZF, DEP, CHT, HB, XN, ZFB, SW, FW, NH } = G;
  for (const x of [X0, X1]) P.push([x, 0, ZF], [x, CHT, ZF], [x, HB, ZF - DEP], [x, 0, ZF - DEP]);
  for (const x of [XN - SW / 2, XN + SW / 2]) P.push([x, G.hoeheOben + .1, ZFB - G.zurueck], [x, 0, ZFB + NH + .05]);
  P.push([XN - FW / 2, 0, ZFB + NH], [XN + FW / 2, 0, ZFB + NH]);
  return P;
}
// Weg der roten Linie in der Migration (Tron: achsparallele Geraden und Viertelkreise, tron.js): von xs (links des Röhrenmonitors, auf der Lauflinie) zum Stecker (alt_in: der Punkt ist im Gerät der Zeiger),
// rechts wieder hinaus (alt_aus), in den Fuß des Flachbildschirms (mit_in), nach dem Ereignis neu als Datenimpuls heraus (puls). Ab puls rechnet buehne3d.js den Rest in der Ebene des Bildes (rechts, dann hinunter).
// Breitbild: rechts am Röhrenmonitor geht es hinunter und gleich nach vorn auf die Tiefe des Fußes (zm), dann auf dieser Linie in den Fuß; im Bild (buehne3d.js tron2d) ist das EINE Senkrechte und
// EINE Waagerechte. Vorher lief der Weg erst auf der Lauflinie zL ein kurzes Stück nach rechts und dann nach vorn: zwei Ecken dicht hintereinander, im Bild ein S (Erik, 20.11.2026).
// unter (Handy, 30.11.2026, Erik: „Unter dem Bild herum“): der Flachbildschirm steht dort vor der Bodenzeile des Röhrenmonitors; statt hinter seinem Kopf durch und rechts am Schirm vorbei geht es gleich
// nach vorn, unter dem Kopf hindurch, und von links in den Fuß (die Biegung des Breitbilds)
export function wegMig(G, xs, u = 0, unter = false) {
  const { X1, XN, ZFB, NH, FW, SW, c0, zL, crtPlugX, yIn } = G, RH = .15;
  const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  // Hebung (u > 0, nur Breitbild, MIG.hebung): beide Geräte stehen verschoben und im Maßstab; die Punkte der Linie gehen mit (Höhe der Lauflinie c0 bleibt, die des Steckers wächst mit), dazu am Fuß des
  // Flachbildschirms der Weg über Eck (er steht gedreht: linkes und rechtes Ende des Fußes liegen in verschiedener Tiefe). xs kommt schon in der Lage der Röhre (buehne3d.js weg).
  if (u > 0) {
    const R = (x, y, z, o) => { const q = migPunkt(u, "roehre", G, [x, y, z]); return w(q[0], y === c0 ? c0 : q[1], q[2], o); };
    const zm0 = ZFB + NH / 2, d1 = migPunkt(u, "flach", G, [XN - FW / 2 - .05, c0, zm0]), d2 = migPunkt(u, "flach", G, [XN + FW / 2 + .06, c0, zm0]);
    const a0 = R(X1 + .2, c0, zL, { r: .09 }), zr = R(0, c0, zL).p[2];
    const A = [w(xs, c0, zr, { name: "start" }), R(crtPlugX, c0, zL, { r: RH }), R(crtPlugX, yIn, zL, { name: "alt_in", aus: true, r: .09 }), R(X1 + .2, yIn, zL, { name: "alt_aus", an: true, r: .09 }), a0];
    const zz = d1[2], z2 = Math.abs(d2[2] - zz) < .12 ? zz : d2[2];
    return [...A, ...(Math.abs(zz - a0.p[2]) > 1e-6 ? [w(a0.p[0], c0, zz, { r: .15 })] : []), w(d1[0], c0, zz, { name: "mit_in", aus: true }),
      ...(z2 !== zz ? [w(d2[0], c0, zz, { r: .05 })] : []), w(d2[0], c0, z2, { name: "puls", an: true })];
  }
  // Handy im Zoom (Befund M1/K2, 01.12.2026): die Schiene steht dann im Raum fast am Stecker (Abstand bis unter .01), die Gerade davor war kürzer als der Radius (30 bis 50 Warnungen
  // „Gerade 0 → 1 zu kurz“ je Durchgang); der Radius dort ist darum höchstens so groß wie der Abstand, unter dem Mindestradius (tron.js TRON.R_MIN .045) eine scharfe Ecke. Breitbild unverändert
  const dP = Math.abs(crtPlugX - xs), rP = !unter || dP >= RH ? RH : dP >= .045 ? dP : 0;
  const A = [w(xs, c0, zL, { name: "start" }), w(crtPlugX, c0, zL, { r: rP }), w(crtPlugX, yIn, zL, { name: "alt_in", aus: true, r: .09 }),
    w(X1 + .2, yIn, zL, { name: "alt_aus", an: true, r: .09 }), w(X1 + .2, c0, zL, { r: .09 })];
  const zm = ZFB + NH / 2, xl = XN - SW / 2 - .06;
  if (xl >= X1 + .2 + .4 || (unter && XN - FW / 2 - .05 >= X1 + .2 + .3)) return [...A, w(X1 + .2, c0, zm, { r: .15 }), w(XN - FW / 2 - .05, c0, zm, { name: "mit_in", aus: true }), w(XN + FW / 2 + .06, c0, zm, { name: "puls", an: true })];
  // hochkant: rechts am Schirm vorbei, von rechts in den Fuß
  const xv = Math.max(X1 + .2 + .6, XN + SW / 2 + .35);
  return [...A, w(xv, c0, zL, { r: .5 }), w(xv, c0, zm, { r: .5 }), w(XN + FW / 2 + .03, c0, zm, { name: "mit_in", aus: true }), w(XN, c0, zm, { r: .1 }), w(XN, c0, ZFB + NH + .06, { name: "puls", an: true })];
}

// ---------- Maße der Geräte von Neue Website (Bestand entwurf-2026-11/seite/neuewebsite-schirme.js, SPEC: Anzeige dw × dh, Rahmen bx seitlich, bt oben, bb unten, lean Rückneigung in rad) ----------
export const NW_SPEC = {
  // Monitor größer als im Bestand (3,0 × 1,875), Seitenverhältnis gleich (Bildschirmfoto 600 × 375); Hals und Fuß wachsen mit (modelle-neuewebsite.js)
  // Polish P2: Hals .5 → .8 (der Bildschirm steht höher, der Laptop davor verdeckt weniger von seinem Foto; Befund polish-a1/16)
  monitor: { dw: 3.6, dh: 2.25, bx: .11, bt: .11, bb: .19, neck: .8, nw: .54, rad: .08, lean: 0 },
  laptop: { dw: 2.4, dh: 1.5, bx: .1, bt: .1, bb: .1, base: .06, bd: .75, rad: .08, lean: .17 },
  handy: { dw: .86, dh: 1.86, bx: .07, bt: .14, bb: .12, rad: .13, lean: 0 }
};
// Je Gerät: Maße, Standort (NW.geraete) und Umriss im aufgebauten Zustand (box: x0 … x1, Höhe y1, z0 … z1)
export function geraeteNW(f) {
  const P = NW.geraete[f];
  return ["monitor", "laptop", "handy"].map((art, i) => {
    const s = NW_SPEC[art], W = s.dw + 2 * s.bx, Hs = s.dh + s.bt + s.bb, cx = P[art].x, zP = P[art].z;
    let box;
    if (art === "laptop") { const Wb = W + .1; box = { x0: cx - Wb / 2, x1: cx + Wb / 2, y1: s.base + Hs * Math.cos(s.lean), z0: zP - Hs * Math.sin(s.lean), z1: zP + s.bd }; }
    else if (art === "monitor") { const k = s.dw / 3; box = { x0: cx - W / 2, x1: cx + W / 2, y1: s.neck + Hs, z0: zP - .27 * k, z1: zP + .23 * k }; }  // Standfuß (1,15 × 0,5 mal k) liegt mittig unter dem Scharnier
    else box = { x0: cx - W / 2, x1: cx + W / 2, y1: Hs, z0: zP - .02, z1: zP + .02 };
    return { art, i, s, W, Hs, cx, zP, box };
  });
}
// Bodenlinie der roten Linie (z) und Halte des Punktes vor den Geräten (x)
export function linieNW(GS) { return { z: Math.max(...GS.map(g => g.box.z1)) + NW.linie.vorn, xs: GS.map(g => g.cx) }; }
// Punkte, die in der Fassung stehen sollen: alle drei Geräte aufgebaut und die Bodenlinie davor
export function fassungNW(GS) {
  const P = [], L = linieNW(GS);
  for (const { box: b } of GS) for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) P.push([x, 0, z], [x, b.y1, z]);
  P.push([Math.min(...GS.map(g => g.box.x0)), 0, L.z], [Math.max(...GS.map(g => g.box.x1)), 0, L.z]);
  return P;
}

// ---------- Haus 4: Schnittstellen (Beleg WBG Pooling: Website-Bildschirm, Brett mit Kundendaten, Bewerbungen und Warenwirtschaft, rotes Zwischenstück; Portal, Drehteller, Login-Tafel) ----------
// Die Modelle stehen als ein breiter Fries über der Textspalte (die Texte stehen darunter links). EINE feste Kamera, frontal, lange Brennweite; zwischen den Halten erp und wbg schiebt
// sich das Bild als Ganzes zum zweiten Brett (2D, ablauf.js SST_PAN): Modelle, Linie und Schilder rücken gemeinsam, der Weg der Linie bleibt fest.
// Gegenüber der Szene (entwurf-2026-11/seite/schnittstellen-raum-masse.js lage(), Zahlen sonst unverändert):
//   - zwei Bretter statt einem: Brett 1 trägt die drei Geräte, Brett 2 (der Teil WBG Pooling) Portal, Drehteller und Login-Tafel; Brett 2 steht um verschub weiter rechts,
//     damit im Bild am ersten Halt nichts vom zweiten und am zweiten nichts vom ersten angeschnitten ist
//   - Vorderkante beider Bretter vorn, Drehteller bei z drehteller: die rote Linie liegt in der Seite über den Modellen, sie darf darum nirgends hinter einem Modell laufen
//     (hinter dem Drehteller verliefe sie sonst im Bild über ihm). Sie läuft auf der Bodenlinie (linie.vorn vor den Brettern) und steigt nur links am Drehteller vorbei zum Portal.
export const SST = {
  // Brett 1 je Format: M1X Mitte des Website-Bildschirms, SWM Breite beider Bildschirme (Website, Portal), DEVX linke Kante der Geräte, rand Brett über die Geräte hinaus
  // SW1 Breite des Website-Bildschirms (sonst SWM)
  lage: { d: { M1X: -3.3, SWM: 3.6, SW1: 3.1, DEVX: [-.9, 2.15, 5.2], rand: .3 }, n: { M1X: -2.8, SWM: 2.8, DEVX: [-.9, 2.3, 5.6], rand: .5 } },
  // Polish P3 (C6, „im Verschub eine halbe Fensterbreite ohne Modell“): Breitbild 3,4 → 3,0, das zweite Brett kommt früher herein, während das erste noch im Bild ist. Am Halt erp und an den
  // Halten wbg/login bleibt der Nachbar außerhalb (Lage 1 endet am rechten Spaltenrand, Lage 2 steht mittig); mit 2,4 lag am Halt wbg die Kante des ersten Bretts als Streifen am linken Rand,
  // mit 2,7 noch der Rand seines Schattens
  verschub: { d: 3.0, n: 3.4 },
  vorn: 4.0,
  // Polish P3 (C6 Kann, „die Linie läuft am oberen Rand des Drehtellers entlang“): Teller 1,8 → 1,95 nach vorn und im Breitbild etwas kleiner (lageSst TR 2,3 → 2,15, die Vorderkante bleibt
  // am Brett), die Linie dahinter ein wenig weiter zurück (wegSst ZG −1,45 → −1,65): zwischen Linie und Tellerrand bleibt Papier
  drehteller: 1.95,
  // rote Linie: Bodenlinie so weit vor den Brettern (Einheiten)
  linie: { vorn: .5 },
  // Kamera: Höhe el in Grad, Sichtfeld fov (lang: der Fries ist rund zwei Fensterbreiten breit, ein weites Sichtfeld verzöge die Ränder)
  kamera: { el: 24, fov: { d: 10, n: 16 } },
  // Ausschnitt (Breitbild): links ab dem Textrand + links px, rechts bis rechts px vor dem Rand (erstes Brett), oben Anteil der Höhe; die Bodenlinie liegt bei (1 − unten) der Höhe,
  // die Texte stehen luft px darunter; schild: Grundlinie der Gerätenamen so viele px über der hinteren Oberkante der Geräte. Hochkant: volle Breite, Text darunter (nur technisch).
  // Reparatur R3 (S5, 23.11.2026, Befund „Bild oben, Text unten, darunter ein Viertel des Fensters leer“): Fries und Texte rücken gemeinsam tiefer (oben .05 → .12, unten .37 → .30), das Bild steht
  // senkrecht mittig. fuss: so viele px bleiben mindestens unter dem höchsten Text; reicht der Platz nicht (flache Fenster), rückt die Bodenlinie hinauf (seite.js ART.sst.region misst die Texte)
  buehne: { links: 0, rechts: 40, oben: .12, unten: .30, luft: 40, schild: 12, fuss: 32 },
  // Lage des Bildes in der Bühne (buehne3d.js schnittstellen, lage(szT)). Lage 1 (Halte geraete, erp): das erste Brett rückt höchstens hoch (Anteil der Bühnenhöhe) hinauf, bis es oben am
  // Ausschnitt anliegt (sonst bliebe über ihm ein Streifen leeres Papier, das Portal des zweiten Bretts ist höher); die Texte stehen dann luft px unter seiner Bodenlinie.
  // Lage 2 (wbg, login): das zweite Brett in der vollen Höhe des Ausschnitts, Maßstab höchstens max; Bodenlinie wieder bei (1 − unten). Brett 1 wurde dichter gestellt (SST.lage d),
  // damit seine Geräte größer stehen (Erik, 19.11.2026: Geräte zu klein).
  // luft: so viele px bleiben über der Hülle des ersten Bretts frei (der Website-Bildschirm steht rund 35 px über seine Hülle in fassungSst hinaus; Sichtprüfung 19.11.2026)
  // Runde 2 (22.11.2026): luft 88 statt 35 – die Rückwände der Geräte klappen im Schritt geraete hoch über ihre Hülle hinaus und ragten bis an den oberen Fensterrand (Deckel „Kundendaten“);
  // das erste Brett steht jetzt so viel tiefer, die Texte darunter rücken mit (unter ihnen ist Papier frei)
  lage1: { hoch: .12, luft: 88 },
  lage2: { max: 1.1 },
  // Verschiebung (Runde 9, 23.11.2026, Erik: „… dass die vertikale Linie mitwandert … und dass dann nach links alles streifenweise ausgefaded wird. Das finde ich eigentlich nicht gut“): die Schiene
  // gehört wieder zum Bild. Im Schritt pan rücken Modelle, Schiene, Bodenlinie, Knoten und Schilder gemeinsam (seite.js ART.sst.vorher: transform der Linienebene) und laufen links aus dem Fenster;
  // keine feste Schiene, keine Blende an ihr (Runden 4 bis 8). Über der Höchstbreite blendet die Spalte (SEITE.blende) weich aus.
  // andock: am Fuß des Website-Bildschirms läuft A auf der Zeile über seiner linken vorderen Ecke heran und biegt im Viertelkreis hinunter in den Knoten an der Ecke; B geht aus ihm geradeaus
  // weiter hinunter auf die Bodenlinie (ein Strang, kein Knick im Knoten; buehne3d.js schnittstellen weg).
  // Portal (Runde 3 B1, Regel „genau ein roter Punkt“): der Punkt steckt nicht mehr unsichtbar im Gerät, sondern sitzt im Andockring (Fuß des Website-Bildschirms, Fuß des Portals). Aus dem
  // Portal kommt C rechts aus dem Fuß heraus (Ausstieg weit vom Einstieg): auf dem ersten Anteil durchFuss des Schritts an-login gleitet der Punkt durch den Fuß dorthin, statt zu springen.
  // vorPan (Reparaturrunde 5, S5): im Schritt an-wbg fährt die Spitze diesen Anteil des Wegs bis zum Bildrand, den Rest zum Portal in der Verschiebung (seite.js ART.sst strecken)
  punkt: { durchFuss: .3, vorPan: .4 },
  // Texte der Bühne (data-halt). vorspann: Überschrift und Zeile (erster Halt wie Shops, kein Vorlauf) unter dem Fries wie die übrigen Texte; das erste
  // Brett mit dem Website-Bildschirm baut sich darüber auf, der Punkt läuft an der Schiene hinunter in seinen Fuß. Während der Verschiebung des Bildes steht kein Text.
  halte: [
    { name: "vorspann", oben: .66 },
    { name: "geraete", oben: .66 },
    { name: "erp", oben: .66 },
    { name: "wbg", oben: .66 },
    { name: "login", oben: .66 }
  ],
  // Abschnitte der Bühne (ablauf.js SST_PLAN; jeder bekommt am Scrollweg seinen Anteil, nichts hängt an einer Dauer):
  //   aufbau (Animation: Bretter und Website-Bildschirm bauen sich auf), vorspann (Fahrt: der Punkt läuft in den Fuß des Website-Bildschirms), geraete (Animation: Geräte stehen auf, drei Kabel laufen),
  //   an-erp (Fahrt vor die Warenwirtschaft), erp (Animation: Stecker, rotes Zwischenstück), an-wbg (Fahrt zum Fuß des Portals, außerhalb des Bildes), pan (Animation: das Bild schiebt sich zum zweiten Brett),
  //   wbg (Animation: Portal, Drehteller, Produkt), an-login (Fahrt vor die Login-Tafel), login (Animation: Tafel, Schloss, Kabel, Haken), ausgang (Fahrt hinaus)
  // Scrollweg der Bühne in Bildschirmhöhen (Summe der Anteile · 2,55 (Feinschliff 20.11.2026: Strecken ohne sichtbare Veränderung gestrafft); Tempo wie Migration: 9 Bildschirmhöhen für Summe 3,54, also 2,5 je Anteil) und Anteil jedes Abschnitts daran (nur die Verhältnisse zählen);
  // rampe: Scrollweg des Textwechsels in Bildschirmhöhen (erst blendet der alte aus, dann der neue ein; seite.js textStetig)
  strecke: 9.87,
  anteil: { aufbau: .35, vorspann: .3, geraete: .5, "an-erp": .338, erp: .3, "an-wbg": .095, pan: .54, wbg: .5, "an-login": .338, login: .31, ausgang: .3 },
  // Handy: das Bild ist ein Fries von rund 25 Einheiten, bei voller Breite wären die Geräte nur rund 80 px breit. Darum fährt der Bildausschnitt (ablauf.js SST_PLAN fok, buehne3d.js fokusSst) groß an den Motiven entlang:
  // Website-Bildschirm, das erste Brett ganz, die Warenwirtschaft (Zwischenstück), das zweite Brett ganz; die Fahrt dorthin (an-erp) und die Verschiebung (pan) tragen die Bewegung.
  // Das Feld ist niedrig (asp 1,2); die Fahrten ohne Bewegung (vorspann, an-wbg, an-login, ausgang) sind auf einen Hauch gekürzt.
  // Runde 25 (Befund „am Handy zu blass“): die Kamera steht am Handy weit weg (Abstand 115, Breitbild 54: lange Brennweite), Papier und Linien verblassten dort zu Weiß (falt.js FAR 70 … 140, nur noch rund 30 %);
  // tiefe schiebt das Verblassen hinaus (kern-klein.js kern), linien macht die Haarlinien kräftiger (Deckkraft ×, Farbe × dunkler; am Handy liegt das Canvas auf höchstens 1,75 Pixeln je CSS-Pixel, eine Linie ist dünner als im Breitbild)
  // Streng nacheinander (01.12.2026, Erik, siehe NW.handy): Zoom und Linie nie zugleich. Der Punkt fährt nur im ganzen Bild (geraete, b2), die Kamera fährt nur, solange er steht:
  //   an-erp (Punkt zur Warenwirtschaft, Bild steht auf geraete), erp (Zoom auf die Warenwirtschaft im ersten Anteil streng.ein des Ereignisses), an-wbg (erst zurück auf geraete bis
  //   streng["an-wbg"], dann fährt der Punkt zum Rand), pan (das Bild folgt dem Punkt zum zweiten Brett, wie vorher im Takt, aber aus geraete statt aus der Nähe), wbg (Zoom im ersten Anteil),
  //   an-login (zurück auf b2, dann der Punkt zur Tafel), login (Zoom im ersten Anteil), ausgang (zurück auf b2, dann der Verbinder). seite.js fahrtAb lässt den Punkt in diesen Fahrten erst ab dem Anteil laufen.
  //   Scrollweg: an-wbg .04 → .2, an-login .06 → .24, ausgang .22 → .3 (Zoom und Fahrt je rund 170 bis 200 px)
  handy: { blende: BLENDE, tiefe: { far: [260, 420] }, linien: [1.5, .8], asp: 1.2, masse: 2.0, rampe: .12, anteil: { aufbau: .35, vorspann: .06, geraete: .5, "an-erp": .16, erp: .3, "an-wbg": .2, pan: .22, wbg: .5, "an-login": .24, login: .31, ausgang: .3 },
    streng: { ein: .3, "an-wbg": .5, "an-login": .5, ausgang: .4 } },
  rampe: .09
};
const C225 = Math.cos(22.5 * Math.PI / 180);
// Lage aller Teile (wie lage() in schnittstellen-raum-masse.js, Abweichungen oben)
export function lageSst(f) {
  const N = f === "n", S = SST.verschub[f], STEP = 4.4 * Math.cos(16 * Math.PI / 180);
  const LG = SST.lage[f], M1X = LG.M1X, DW = 2.8, DH = 1.5, DD = 1.5, DEVX = LG.DEVX, SOCK = [.26, .74];
  const SWM = LG.SWM, TR = N ? 2.0 : 2.15, LBW = 2.4, LBH = 2.5;
  const BZF = SST.vorn, BZB = -3.0, BH = .5;
  const XC0 = 2.0 + 2 * STEP + .1 + S;
  const ZR = -2.2, ZL = -2.0, TZ = SST.drehteller, M2X = XC0 + SWM / 2 + .1, TX = XC0 + (N ? 2.5 : 3.3), LGX = TX + (N ? 2.6 : 3.0);
  const BX0 = DEVX[0] - LG.rand, BX1 = DEVX[2] + DW + LG.rand;
  const XP = TX - TR * C225 - .7;                                    // dort steigt die Linie links am Drehteller vorbei aufs zweite Brett
  const B2X0 = Math.min(XP - .5, M2X - SWM / 2 - .4), B2X1 = LGX + LBW / 2 + .5;
  const sockX = (i, k) => DEVX[i] + DW * SOCK[k];
  const FW = 1.5, FD = .6, IE = 2, IB = 1;
  const DX1 = (LG.SW1 || SWM) - .4, DY1 = DX1 / 1.6, M1TOP = .75 + .58 + DY1 + .1, M1W = DX1 + .4;
  const DX2 = N ? 2.0 : SWM - .4, DY2 = N ? 2.6 : DX2 / 1.6, M2TOP = BH + .75 + .58 + DY2 + .1, M2W = DX2 + .4;
  return { N, M1X, DW, DH, DD, DEVX, SOCK, SWM, TR, LBW, LBH, BZF, BZB, BH, XC0, ZR, ZL, TZ, M2X, TX, LGX, BX0, BX1, B2X0, B2X1, XP, sockX, FW, FD, IE, IB, DX1, DY1, M1TOP, M1W, DX2, DY2, M2TOP, M2W,
    FL: BZF + SST.linie.vorn, c0: .035 };
}
// Punkte, die im Bild stehen sollen (aufgebaut): g1 erstes Brett mit Bildschirm, g2 zweites Brett; dazu die Bodenlinie (unten bündig im Ausschnitt)
export function fassungSst(G) {
  const P1 = [], P2 = [], q = (P, x0, x1, y1, z0, z1) => { for (const x of [x0, x1]) for (const z of [z0, z1]) P.push([x, 0, z], [x, y1, z]); };
  q(P1, G.M1X - G.M1W / 2, G.M1X + G.M1W / 2, G.M1TOP, -.15, G.FD);
  q(P1, G.BX0, G.BX1, G.BH, G.BZB, G.BZF);
  q(P1, G.DEVX[0], G.DEVX[2] + G.DW, G.BH + G.DH + .45, -G.DD, 0);
  P1.push([G.M1X - G.M1W / 2, 0, -.15], [G.BX1, 0, G.FL]);                      // links bündig der Bildschirm selbst, unten bündig die Bodenlinie
  q(P2, G.B2X0, G.B2X1, G.BH, G.BZB, G.BZF);
  q(P2, G.M2X - G.M2W / 2, G.M2X + G.M2W / 2, G.M2TOP, G.ZR - .45, G.ZR + G.FD);
  q(P2, G.LGX - G.LBW / 2, G.LGX + G.LBW / 2, G.BH + G.LBH, G.ZL - .05, G.ZL);
  P2.push([G.B2X0, 0, G.FL], [G.B2X1, 0, G.FL]);
  return { g1: P1, g2: P2, alle: [...P1, ...P2] };
}
// Weg der roten Linie (Tron, tron.js): von xs (unter der Schiene der Seite) links in den Fuß des Website-Bildschirms (m1_in, der Punkt ist im Gerät), vorn wieder hinaus (m1_aus), auf die Bodenlinie
// vor den Brettern, dort vor der Warenwirtschaft warten (erp), weiter bis links neben den Drehteller, die Vorderkante des zweiten Bretts hinauf und hinten in den Fuß des Portals (m2_in),
// rechts hinaus (m2_aus), vor die Login-Tafel (login), rechts bis an die Kante des Bretts (ende; von dort rechnet buehne3d.js in der Ebene des Bildes weiter: rechts, hinunter).
export function wegSst(G, xs) {
  const { M1X, FW, FD, FL, BZF, BH, XP, M2X, LGX, B2X1, c0, ZR } = G, yB = BH + c0, ZF1 = FD / 2, XO = M1X - .35, ZB2 = ZR + FD / 2, ZG = -1.8;
  // Reparatur R3 (K5, 23.11.2026, Befund „Linie läuft am oberen Rand des Drehtellers entlang“): ZG −1,65 → −1,8, die Zeile vor der Login-Tafel liegt einen Hauch weiter hinten (im Bild höher),
  // vor der Tafel bleibt sie (Tafel ab ZL −2,0); die Stufe im Fuß des Portals ist dann nur ,1 lang, ihre Ecken (im Fuß verborgen) haben darum Radius ,05
  const XE = G.sockX(G.IE, 1), w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  return [
    w(xs, c0, ZF1, { name: "start" }), w(M1X - FW / 2, c0, ZF1, { name: "m1_in", aus: true }), w(XO, c0, ZF1, { r: .1 }),
    w(XO, c0, FD, { name: "m1_aus", an: true }), w(XO, c0, FL, { r: .5 }),
    w(XE, c0, FL, { name: "erp" }), w(XP, c0, FL, { r: .3 }), w(XP, c0, BZF + c0, { r: .15 }), w(XP, yB, BZF + c0, { r: .05 }),
    // Runde 9 (23.11.2026): C kommt vorn rechts aus dem Fuß des Portals gleich auf der Zeile vor der Login-Tafel heraus (vorher eine flache Stufe mit Ecken von rund 7 px, die keinen vollen
    // Viertelkreis hatten); der Weg dorthin liegt im Fuß (aus … an), der Punkt gleitet hindurch (SST.punkt.durchFuss)
    w(XP, yB, ZB2, { r: .3 }), w(M2X - FW / 2, yB, ZB2, { name: "m2_in", aus: true }), w(M2X, yB, ZB2, { r: .05 }), w(M2X, yB, ZG, { r: .05 }), w(M2X + FW / 2, yB, ZG, { name: "m2_aus", an: true }),
    w(LGX - .2, yB, ZG, { name: "login" }), w(B2X1 - .02, yB, ZG, { name: "ende" })
  ];
}

// ---------- Haus 5: Betreuung (Bildschirm mit der Plugin-Liste, Tischuhr, Aufstellkalender, drei Schildchen mit den Bildschirmfotos betreuter Seiten) ----------
// Wie Shops fährt die Kamera von Halt zu Halt (titel, uhr, kalender, beleg), je Halt ein Motiv groß im Bild; der Text steht links (die Seite bekommt so Rhythmus: links, volle Breite, rechts,
// darunter, links mit Fahrt). Am Halt beleg stehen die drei Schildchen als Säule hintereinander (die Kamera blickt steiler von oben), ihre Namen rechts daneben.
// Gegenüber der Szene (entwurf-2026-11/seite/betreuung-raum-masse.js lage(), Maße der Modelle sonst unverändert): alle Motive in EINER Reihe, Vorderkanten auf derselben Linie z 0
// (die rote Linie läuft auf einer Bodenlinie davor und steckt kurz in den Fuß jedes Geräts), weit auseinander (an jedem Halt liegt der Nachbar außerhalb des Fensters, nie unter dem Text);
// die Schildchen breiter (cwk), hintereinander im Abstand dz statt nebeneinander (nebeneinander standen sie in voller Breite nur rund 280 px breit, darüber leeres Papier), ohne das vierte
// Schildchen („und viele mehr“ steht als Schrift der Seite unter den Namen).
// Polish P4 (23.11.2026, Plan C8/E1.1 „Vorgriff statt leerer Fahrten“): im Breitbild rücken die Motive so nah zusammen, wie der Text erlaubt (am Halt steht das vorige Motiv gerade links
// außerhalb des Fensters, nie unter dem Text: CX0 7.6 → 6.1, KX0 15.2 → 12.4, KX 22.6 → 19.6), die Kamera greift bei der Fahrt voraus (fahrt.vorgriff) und die Motive stehen mit weniger Luft
// größer im Bild (rahmen); so zeigt jede Fahrt das alte Motiv, das links hinausläuft, und schon früh das neue, nie ein leeres Feld. Schildchen breiter (CWK 1.7 → 2.1, DZ 1.15 → 1.35).
// Hochkant unverändert (dort füllt das Motiv die ganze Breite).
// Überlappung am Halt beleg (25.11.2026, Erik: bei rund 2550 px stand der Kalender im linken Rand und ragte über den Anfang des Fließtexts): der Abstand Kalender – Schildchen (KX − KX0 − CW, in
// Einheiten, gilt für jede Fensterbreite gleich) reichte nicht. Am Halt beleg füllen die Schildchen den Ausschnitt rechts der Textspalte, der Kalender steht um diesen Abstand links davon, und
// die Textspalte ist je Breite nur rund 100 px (2560 px), 70 px (1920 px) und 20 px (1440 px) davon entfernt (gemessen am Kalender samt Schimmer, tmp/ueberlapp/stand.mjs); KX 19.6 → 20.2 schiebt
// ihn um .6 Einheiten (rund 80 bis 100 px) weiter nach links: bei 1440 × 900 bleiben über 100 px Luft, bei 2560 steht der Kalender als Bruchstück im linken Rand.
export const BET = {
  lage: {
    d: { MX: 0, CX0: 6.1, KX0: 12.4, KX: 20.2, CWK: 2.1, DZ: 1.35 },
    n: { MX: 0, CX0: 7.6, KX0: 15.2, KX: 22.6, CWK: 1.7, DZ: 1.15 }
  },
  // Kamerafahrt (Polish P4): Verlauf der Fahrt von Halt zu Halt; die Kamera eilt voraus (1 − (1 − u)^vorgriff auf den weichen Anteil u, ablauf.js kamFolge) und setzt sich zuletzt sanft an
  // das neue Motiv. 1 = gleichmäßig wie vorher.
  // zurueck (Polish R2): die Kamera holt in der Mitte jeder Fahrt so weit aus (Anteil des Abstands; buehne3d.js betreuung kamBei)
  fahrt: { vorgriff: 2.5, zurueck: .45 },
  // Kamera je Halt: Höhe el in Grad (Bildschirm und Kalender sind um rund 22° zurückgeneigt: so blickt die Kamera fast senkrecht darauf; beleg steil, damit die Schildchen der Säule
  // übereinander frei stehen), Sichtfeld fov
  kamera: { el: { titel: 20, uhr: 14, kalender: 18, beleg: 46 }, fov: { d: 30, n: 40 } },
  // Luft links und rechts des Motivs (Einheiten), damit es nicht randvoll steht; namen: Platz rechts der Schildchen für ihre Namen
  // Polish P4: uhr und kalender .35 → .22 (die Motive stehen größer neben dem Text)
  // Polish R2: uhr und kalender .22 → .08 (oben stand rund 40 % leeres Papier)
  rahmen: { titel: .1, uhr: .08, kalender: .08, beleg: .1, namen: 1.05 },
  // Pseudokamera (Erik, 25.11.2026: wählt Drehungen als Pseudokamera für Werdegang, Shops, Kontakt, Betreuung; Vorbild Neue Website NW.dreh; nur Breitbild): von Anfang des Schritts von bis Ende des Schritts bis
  // dreht sich die ganze Welt der Szene gleichmäßig (weich an beiden Enden, am Scrollstand, vorwärts wie rückwärts) um gier Grad um die Senkrechte durch die Mitte zwischen Uhr und Kalender (positiv: die rechte
  // Seite rückt nach hinten); danach steht sie in der Endlage (Fahrt zum Beleg, Halt beleg, Ausgang). Die Linie (Bügel, Bodenzeilen, Knoten), die Namen der Belege und die Kamera jedes Halts (eingepasst auf alle Lagen,
  // die dort vorkommen) rechnen dieselbe Drehung (buehne3d.js betreuung dreh0).
  dreh: { gier: 4, von: "kamera-uhr", bis: "kalender" },
  // rote Linie: Bodenlinie so weit vor den Vorderkanten (Einheiten); Bügel an jedem Fuß so weit links/rechts seiner Mitte (wegBet).
  // Runde 9 (23.11.2026): vorn .55 → .8, damit der Bügel von der Bodenlinie an die Vorderkante des Fußes im Bild zwei volle Viertelkreise hat (am Halt titel waren es rund 41 px, nötig 44)
  linie: { vorn: .8, stecker: .32 },
  // Ausschnitt (Breitbild): links ab der Textspalte + spalte px, rechts bis rechts px vor dem Rand, oben Anteil der Höhe; die Bodenlinie liegt bei (1 − unten) der Höhe, an allen Halten gleich.
  // Hochkant: volle Breite, Text darunter (nur technisch).
  buehne: { spalte: 56, rechts: 70, oben: .07, unten: .17 },   // Polish R2: unten .12 → .17 (Uhr und Kalender stehen mittiger, oben weniger leeres Papier)
  // Texte der Bühne. vorspann: Überschrift und Zeile (erster Halt wie SHOP vorspann; die Kamera steht am Bildschirm, er baut sich daneben auf, der Punkt läuft in seinen Fuß), titel: der Leistungssatz
  // zum Ereignis am Bildschirm. Während einer Kamerafahrt steht kein Text.
  // mitte (Feinschliff 20.11.2026, Erik: die Treppe aus drei Zeilen „hängt oben in großer Leere neben einem großen Monitor“): die Mitte des Textblocks steht auf diesem Anteil des Bildbands, also auf
  // der Höhe des Motivs rechts (seite.js messen); der Leistungssatz ist dazu größer und kräftiger gesetzt (stil.css .stufen)
  halte: [
    { name: "vorspann", oben: .2 },
    { name: "titel", mitte: .5 },
    { name: "uhr", mitte: .57 },        // Polish P4: .5 → .57, Mitte des Blocks auf der Mitte von Uhr und Kalender (sie stehen größer, unten auf der Bodenlinie)
    { name: "kalender", mitte: .57 },
    { name: "beleg", mitte: .48 }
  ],
  // Abschnitte der Bühne (ablauf.js BET_PLAN; jeder bekommt am Scrollweg seinen Anteil, nichts hängt an einer Dauer):
  //   aufbau (Animation: Bildschirm, Uhr, Kalender und Schildchen bauen sich auf), vorspann (Fahrt: der Punkt läuft in den Fuß des Bildschirms), titel (Animation: Schild, Balken, Fehlerbild, wiederhergestellt),
  //   an-uhr, an-kalender, an-beleg (Fahrt zum nächsten Gerät), kamera-uhr, kamera-kalender, kamera-beleg (Animation: die Kamera fährt zum Motiv), uhr (Animation: die Zeiger rasen),
  //   kalender (Animation: fünf Blätter), beleg (Animation: die Fotos drucken sich, die Namen erscheinen), ausgang (Fahrt: rechts hinunter und hinaus)
  // Scrollweg der Bühne in Bildschirmhöhen (Summe der Anteile · 2,55 (Feinschliff 20.11.2026: Strecken ohne sichtbare Veränderung gestrafft); Tempo wie Migration: 9 Bildschirmhöhen für Summe 3,54, also 2,5 je Anteil) und Anteil jedes Abschnitts daran (nur die Verhältnisse zählen);
  // rampe: Scrollweg des Textwechsels in Bildschirmhöhen (erst blendet der alte aus, dann der neue ein; seite.js textStetig)
  // Reparaturrunde 5 (S4): die Fahrten an-uhr, an-kalender, an-beleg (der Punkt allein bis an den Rand) entfallen, der Punkt fährt in der Kamerafahrt mit (ablauf.js BET_PLAN); jede Kamerafahrt
  // bekommt den größten Teil des Wegs beider (.18 + .2 → .34), die Strecke im selben Verhältnis kürzer (8,6 · 3,23 / 3,35), das Tempo aller anderen Abschnitte bleibt
  strecke: 9.21,   // Polish P4: 9 → 8,6 (die drei Kamerafahrten sind kürzer, alle anderen Abschnitte behalten ihr Tempo)
  // Polish P4: kamera-* .25 → .2 (die Motive stehen näher, die Fahrt ist kürzer)
  anteil: { aufbau: .5, vorspann: .25, titel: .34, "kamera-uhr": .459, uhr: .36, "kamera-kalender": .459, kalender: .26, "kamera-beleg": .459, beleg: .2, ausgang: .3 },
  // Handy: Fahrten des Punktes gekürzt, die Kamerafahrten (kamera-*) bleiben
  handy: { asp: .86, masse: 2.0, rampe: .12, anteil: { aufbau: .5, vorspann: .06, titel: .34, "kamera-uhr": .17, uhr: .36, "kamera-kalender": .17, kalender: .26, "kamera-beleg": .17, beleg: .2, ausgang: .08 },
    // Runde 4 (22.11.2026, B9): Blende an der Schiene während der Kamerafahrten wie im Breitbild (seite.js maskeSetzen): ab px rechts der Schiene (hinter der Schere, HANDY.schere.schiene),
    // in der Mitte der Fahrt fahrt px breit; an den Halten aus
    maske: { ab: 6, breite: 24, fahrt: 90, leer: .2 } },
  rampe: .09,
  // Kamerafahrt (Runde 9, 23.11.2026, wie SHOP.andock): Schiene, Bodenlinie und Motive bleiben an ihrem Ort in der Welt und laufen bei der Fahrt links aus dem Bild, keine Blende an der Schiene
  // (Breitbild; am Handy bleibt handy.maske)
};
const RAD_B = Math.PI / 180;
// Lage aller Teile (Maße wie betreuung-raum-masse.js lage(), Stellung aus BET.lage)
export function lageBet(f) {
  const N = f === "n", P = BET.lage[f], DX = 3.6, DY = 2.25, ZF = 0;
  const RAND = .1, MX = P.MX, FW = 1.6, NH = .8, ZFB = ZF - NH, NW = .34, CH = .58, SW = DX + 2 * RAND, SL = CH + DY + RAND, TILT = .4;
  const CLK = { W: 2.1, D: .7, H: 1.6, cv: .92, r: .52 }, CX0 = P.CX0, CZ0 = ZF;
  const KX0 = P.KX0, CW = 2.2, KZ = ZF, L = 1.65, AL = 68 * RAD_B, PL = 1.3, PU0 = .1, PWc = CW - .2;
  const CWK = P.CWK, CAK = 68 * RAD_B, DZ = P.DZ, IW = CWK - .14, IH = IW / 2.5, CLK2 = IH + .14, KX = P.KX, TIEF = 2 * CLK2 * Math.cos(CAK);
  const KPOS = [0, 1, 2].map(k => [KX, ZF - (2 - k) * DZ]);                           // k 0 hinten (oben im Bild) … 2 vorn
  const KXM = KX + CWK / 2, ZL = ZF + BET.linie.vorn;
  return { N, DX, DY, ZF, RAND, MX, FW, ZFB, NH, NW, CH, SW, SL, TILT, CLK, CX0, CZ0, KX0, CW, KZ, L, AL, PL, PU0, PWc, CWK, CAK, DZ, IW, IH, CLK2, KX, TIEF, KPOS, KXM, ZL, c0: .035,
    kasten: {
      monitor: [[MX - SW / 2, 0, ZFB - SL * Math.sin(TILT) - .05], [MX + SW / 2, NH + SL * Math.cos(TILT), ZF]],
      uhr: [[CX0, 0, CZ0 - CLK.D], [CX0 + CLK.W, CLK.H, CZ0]],
      kalender: [[KX0, 0, KZ - 2 * L * Math.cos(AL)], [KX0 + CW, L * Math.sin(AL), KZ]],
      schildchen: [[KX, 0, KPOS[0][1] - TIEF], [KX + CWK, CLK2 * Math.sin(CAK), ZF]]
    } };
}
// Punkte, die am Halt im Ausschnitt stehen sollen (aufgebaut): Kasten des Motivs mit Luft links und rechts, dazu die Bodenlinie davor (unten bündig im Ausschnitt)
export function fassungBet(G) {
  const R = BET.rahmen, K = G.kasten, box = ([a, b], l, r = l) => { const P = []; for (const x of [a[0] - l, b[0] + r]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) P.push([x, y, z]); P.push([a[0] - l, 0, G.ZL], [b[0] + r, 0, G.ZL]); return P; };
  const ru = G.N ? .35 : R.uhr, rk = G.N ? .35 : R.kalender;   // Hochkant mit der Luft von vorher (Polish P4 nur im Breitbild)
  return { titel: box(K.monitor, R.titel), uhr: box(K.uhr, ru), kalender: box(K.kalender, rk), beleg: box(K.schildchen, R.beleg, G.N ? R.beleg : R.namen) };   // Handy: die Namen stehen als Liste im Text, rechts neben den Schildchen bleibt kein Platz frei
}
// Weg der roten Linie (Tron, tron.js): von xs auf der Bodenlinie (dort kommt die Schiene der Seite an) an jedem Gerät ein Bügel an die Vorderkante seines Fußes (hinauf, ein Stück an ihr entlang,
// wieder hinunter; Knoten *_in in der Mitte, *_aus ist dieselbe Stelle: ein Strang ohne Stich und T-Stoß, Runde 9, 23.11.2026), auf der Bodenlinie weiter: Bildschirm, Uhr, Kalender; vor der
// Mitte der Schildchen (beleg) und rechts hinaus (ende; von dort rechnet buehne3d.js in der Ebene des Bildes weiter: rechts, hinunter).
export function wegBet(G, xs) {
  const { ZF, ZL, c0 } = G, S = BET.linie.stecker, w = (x, z, o = {}) => ({ p: [x, c0, z], ...o });
  const stecker = (x, n) => [w(x - S, ZL, { r: .3 }), w(x - S, ZF, { r: .12 }), w(x, ZF, { name: n + "_in" }), w(x + S, ZF, { r: .12 }), w(x + S, ZL, { r: .3 })];
  return [w(xs, ZL, { name: "start" }), ...stecker(G.MX, "monitor"), ...stecker(G.CX0 + G.CLK.W / 2, "uhr"), ...stecker(G.KX0 + G.CW / 2, "kal"),
    w(G.KXM, ZL, { name: "beleg" }), w(G.KX + G.CWK + BET.rahmen.namen, ZL, { name: "ende" })];
}

// ---------- Haus 4b: Gestaltung (Atelier-Staffelei mit vier Tafeln: Deckblatt mit der Skizze des Baums, NOVUM, 100 Jahre Audi, Take the Gloves Off; Wand mit Fenster, Papierbaum dahinter) ----------
// Feste Kamera, frontal (wie Kontakt), keine Fahrt: zwischen dem Fries der Schnittstellen und der Fahrt der Betreuung steht das Bild ruhig. Links die Staffelei groß, rechts dahinter ein Stück
// Wand mit Fenster, durch das man den Baum sieht; der Text rechts in einer Spalte (wie Shops). Maße der Staffelei und der Tafeln unverändert aus entwurf-2026-11/seite/gestaltung-raum-masse.js lage().
// Geändert gegenüber der Szene: die Wand ist kein Raum mehr, sondern ein freistehendes Stück auf dem Papier (GES.wand: beginnt hinter dem Mast, endet kurz rechts des Fensters, etwas höher als
// die Staffelei; nur in der Höhe ist im Ausschnitt Platz), so bleibt die Staffelei so groß wie ohne Wand. Das Fenster ist schmaler, der Baum kleiner und näher (GES.baum). Der Baum steht erst NACH der Skizze auf (Entwurf, dann Umsetzung);
// die Wand steht schon im Aufbau mit der Staffelei auf (rechts ist nichts leer). Ohne Lettern und freie Schrift (die Texte sind HTML). (Erik, 19.11.2026: „ob man die Wand mit reinnimmt“)
export const GES = {
  // Tafeln: Breite SW, Höhe SH, Rand M (gestaltung-tafeln.js MASSE); Seitenverhältnis der Bilder (IAR, wie die Bilddateien)
  // kz (Polish P4, 23.11.2026, Plan C7 „Kennzeile als Druck auf der Tafel“): Breitbild unten ein Streifen dieser Höhe für die Angabe des Werks (Kennzeile, modelle-gestaltung.js), das Bild
  // steht darüber (hochformatige Bilder rund 8 % kleiner, das Querformat bleibt gleich groß); Größe der Schrift ks (Einheiten). Hochkant ohne Druck (die Tafel ist dort zu klein, die Kennzeile steht im Text).
  tafel: { d: { SW: 3.44, SH: 2.78, M: .24, kz: .44, ks: .128 }, n: { SW: 2.3, SH: 3.7, M: .17, kz: 0 } },
  iar: { plakat: 1109 / 1600, novum: 1109 / 1600, audi: 1600 / 1130 },
  // Wand mit Fenster (gestaltung-raum.js, freigestellt): z Vorderseite (hinter dem Schwenkkreis der klappenden Tafeln: Klemme zKl − SH ≈ −1,95, hochkant −3,05), x0/x1 Enden (x0 hinter dem Mast),
  // h Höhe (deutlich über der Oberkante der Staffelei: gleich hoch wirkte zufällig), Fensteröffnung o0/o1 (x), s0/s1 (Brüstung, Sturz); Tiefe der Laibung t
  wand: { d: { z: -2.2, x0: -.5, x1: 4.12, h: 5.3, o0: 1.98, o1: 3.82, s0: 1.15, s1: 3.95, t: .3 },
          n: { z: -3.3, x0: -.4, x1: 3.9, h: 5.2, o0: 1.45, o1: 3.55, s0: 1.2, s1: 4.4, t: .3 } },
  // Baum: x Mitte, z Scharnier am Boden (er klappt von hinten hoch, hinter der Wand), s Maßstab gegenüber der Szene; ganz im Fenster zu sehen (Krone mit Luft zu beiden Laibungen)
  baum: { d: { x: 2.95, z: -4.8, s: .8 }, n: { x: 2.5, z: -6.0, s: .7 } },
  // Pseudokamera: im Aufbau (Schritt aufbau) steht das Modell zuerst um winkel Grad gedreht (rechte Seite weiter hinten, Wand und Fenster schieben sich gegen die Staffelei) und dreht sich bis b = bis (vor dem Ende
  // des Aufbaus, ablauf.js GES_BZ.aufbau) in die Frontalansicht zurück; Drehachse senkrecht durch (x, z). Danach steht es fest (die Linie dockt an der Frontalansicht an).
  dreh: { winkel: 4, bis: .3, x: 1.2, z: 0 },
  kamera: { el: 7, fov: { d: 26, n: 40 } },
  // Wegklappen einer Tafel (Runde 5, modelle-gestaltung.js sheetOf): Abschnitte als Anteile von GES_BZ.fd; heb: an der Klemme nach vorn hoch bis winkel Grad über waagerecht,
  // schub: flach über die Klemme nach hinten (um hub Einheiten von der Klemme abgehoben), ab: hinten hinunter auf das Stützbein (danach Rückprall wie vorher)
  // blass: Bild und Skizze beginnen bei diesem Anteil auszublassen (in .01 bzw. .012 b, also bis die Tafel waagerecht liegt)
  klapp: { winkel: 6, hub: .1, heb: [0, .42], schub: [.36, .74], ab: [.68, 1], blass: .16 },
  // Ausschnitt (Breitbild): links ab dem Textrand der Seite + links px, rechts bis luft px vor der Textspalte (rechts), oben Anteil der Höhe; die Bodenlinie liegt unten bündig bei (1 − unten).
  // Hochkant: volle Breite, Text darunter (nur technisch).
  // links 90: im Klappen ragt die Tafel perspektivisch nach vorn und links über ihre Kante hinaus, sie bleibt so rechts der Schiene
    buehne: { links: 90, luft: 50, oben: .06, unten: .075 },
  // rote Linie: Bodenlinie so weit vor dem Fuß der Staffelei (Einheiten); Halt des ersten Textes so weit rechts vom linken Ende der Ablage
  linie: { vorn: .4, ersterHalt: .3 },
  // Texte der Bühne. vorspann: Überschrift und Zeile (erster Halt wie SHOP vorspann; die Staffelei baut sich daneben auf und dreht sich in die Frontalansicht, der Punkt läuft bis auf die Ablage),
  // staffelei: der Leistungssatz zur Skizze und zum Baum. Polish P4 (23.11.2026): die Halte an der Staffelei beginnen auf der Höhe der Oberkante der Tafel (.2 → .245; die Kennzeile steht im
  // Breitbild auf der Tafel, der Werktitel ist die erste Zeile)
  halte: [
    { name: "vorspann", oben: .2 },
    { name: "staffelei", oben: .245 },
    { name: "novum", oben: .245 },
    { name: "audi", oben: .245 },
    { name: "plakat", oben: .245 }
  ],
  // Abschnitte der Bühne (ablauf.js GES_PLAN; jeder bekommt am Scrollweg seinen Anteil, nichts hängt an einer Dauer):
  //   aufbau (Animation: Bleistiftplan, Gerüst, die Staffelei steht auf, die Tafeln liegen auf, Wand mit Fenster, dabei die Drehung in die Frontalansicht dreh.bis), lauf (Fahrt: der Punkt läuft
  //   auf die Ablage), skizze (Animation: die Skizze des Baums auf dem Deckblatt), baum (Animation: der Baum steht im Fenster auf), an-novum, an-audi, an-plakat (Fahrt an die Tafel),
  //   novum, audi, plakat (Animation: die Tafel davor klappt weg und gibt die nächste frei), ausgang (Fahrt: rechts hinunter und hinaus)
  // Scrollweg der Bühne in Bildschirmhöhen (Summe der Anteile · 2,6; Tempo wie Migration: 9 Bildschirmhöhen für Summe 3,54, also 2,54 je Anteil) und Anteil jedes Abschnitts daran (nur die Verhältnisse zählen);
  // rampe: Scrollweg des Textwechsels in Bildschirmhöhen (erst blendet der alte aus, dann der neue ein; seite.js textStetig).
  // Feinschliff (20.11.2026, tote Strecken): die Animationen füllen jetzt ihren ganzen Abschnitt (ablauf.js GES_BZ: b-Fenster eng um das, was sich bewegt; vorher standen am Anfang und Ende von aufbau und
  // der drei Tafeln Bilder ohne Veränderung), darum bleibt die Geschwindigkeit der Animationen gleich, obwohl die Abschnitte kürzer sind; die Fahrten an die Tafeln (der Punkt fährt nur 55 bis 75 px)
  // waren Zeitlupe (.20), jetzt .08 (Platz für den Textwechsel, rampe); der Ausgang bleibt .30 (der Punkt fährt rund 870 px bis an die Ecke). Summe 3,0 → 7,8 Bildschirmhöhen statt 10,5.
  strecke: 8.22,
  anteil: { aufbau: .52, lauf: .297, skizze: .28, baum: .28, "an-novum": .108, novum: .38, "an-audi": .108, audi: .38, "an-plakat": .108, plakat: .38, ausgang: .3 },
  // Handy: Fahrten gekürzt
  handy: { asp: .8, masse: 2.0, rampe: .12, anteil: { aufbau: .52, lauf: .05, skizze: .28, baum: .28, "an-novum": .05, novum: .38, "an-audi": .05, audi: .38, "an-plakat": .05, plakat: .38, ausgang: .22 } },
  rampe: .09
};
// Lage aller Teile (lage() aus gestaltung-raum-masse.js ohne Überschrift; Wand und Fenster aus GES.wand, Baum aus GES.baum). Koordinaten: x rechts, z zum Betrachter, y oben.
export function lageGes(f) {
  const N = f === "n", MS = GES.tafel[f], R = Math.PI / 180;
  // Staffelei (lehnt FB, Stützbein FRr): Brett vom Scharnier ZB nach hinten; VB Ablage, HUB Luft unter den Tafeln, VS Unterkante der Tafeln, VH Kopfklemme (Maße entlang des Bretts)
  const ZB = 2.0, FB = 76 * R, FRr = 68 * R, SW = MS.SW, SH = MS.SH, MR = MS.M;
  const VB = N ? 1.72 : 1.92, HUB = .12, VS = VB + HUB, VH = VS + SH, GAP = .035;
  const RY = VH * Math.sin(FB), LEGL = RY / Math.sin(FRr), LEGW = .16, ZR = ZB - VH;
  const BWH = 2.2, FS = N ? .92 : 1.08, TSX = .3, LW = .15, MW = .13, CL = N ? .38 : .44, CH = .065, VT = VH - CH;
  const DL = -.046, DM = -.041, DQ = -.036, LIPW = N ? .98 : 1.3, LIPD = .3, LIPF = .05;
  const L0 = VB + SH * Math.sin(GAP) * Math.cos(FB) / Math.sin(FB);
  const yAb = L0 * Math.sin(FB), zAb = ZB - L0 * Math.cos(FB), zKl = ZB - VH * Math.cos(FB), zTaf = zKl + SH * Math.cos(FB), yTaf = VS * Math.sin(FB);
  const zFuss = zKl - LEGL * Math.cos(FRr);                                       // Fuß des Stützbeins
  // Laufbahn des Punktes: auf der Ablage (zL, yL), Enden der Ablage (xL, xR), Halte an den Werktafeln (xSt), Bodenlinie zF vor den Füßen
  const c0 = .035, zL = zTaf + .135, yL = yAb + c0 + .004, xL = -(LIPW + .13), xR = LIPW + .13, xSt = N ? [-.5, 0, .5] : [-.65, 0, .65], zF = ZB + GES.linie.vorn;
  const B = GES.baum[f], Wd = GES.wand[f];
  return { N, ZB, FB, FRr, SW, SH, MR, VB, HUB, VS, VH, GAP, RY, LEGL, LEGW, ZR, BWH, FS, TSX, LW, MW, CL, CH, VT, DL, DM, DQ, LIPW, LIPD, LIPF, L0, yAb, zAb, zKl, zTaf, yTaf, zFuss,
    c0, zL, yL, xL, xR, xSt, zF, docks: [xL + GES.linie.ersterHalt, ...xSt], XT: B.x, ZT: B.z, TS: B.s,
    ZW: Wd.z, WX0: Wd.x0, WX1: Wd.x1, WH: Wd.h, O0: Wd.o0, O1: Wd.o1, S0: Wd.s0, S1: Wd.s1, WT: Wd.t };
}
// Bildfläche je Werktafel (Tafelkoordinaten: u von links, v von der Klemme nach unten): das Bild mittig im Rand M, so groß wie sein Seitenverhältnis zulässt; Fläche der Skizze auf dem Deckblatt
// (Breitbild mit Kennzeile: das Bild mittig in der Fläche über dem Streifen kz, die Kennzeile darunter bündig mit seiner linken Kante: ku, kv = linke Kante und Mitte der Zeile)
export function bildflaecheGes(f, id) {
  const { SW, SH, M, kz = 0 } = GES.tafel[f], ar = GES.iar[id], H = SH - (kz ? M + kz : 2 * M), w = Math.min(SW - 2 * M, H * ar), h = w / ar, v = kz ? M + (H - h) / 2 : (SH - h) / 2;
  return { id, u: (SW - w) / 2, v, w, h, ku: (SW - w) / 2, kv: kz ? v + h + kz * .42 : null };
}
export const skizzeGes = f => { const { SW, SH, M } = GES.tafel[f]; return [M, M, SW - M, SH - M]; };
// Punkte, die im Ausschnitt stehen sollen (aufgebaut): Tafeln, Füße, Stützbein, Wand (der Baum steht im Fenster), die Bodenlinie davor (unten bündig)
export function fassungGes(G) {
  const P = [];
  for (const x of [-G.SW / 2, G.SW / 2]) P.push([x, G.RY + G.CH, G.zKl], [x, G.yTaf, G.zTaf]);
  for (const x of [-(G.FS + G.LW / 2), G.FS + G.LW / 2]) P.push([x, 0, G.ZB]);
  P.push([0, 0, G.zFuss], [G.xL - .1, 0, G.zF], [G.xR + .1, 0, G.zF]);
  for (const x of [G.WX0, G.WX1]) P.push([x, 0, G.ZW], [x, G.WH, G.ZW]);
  // Runde 5 (22.11.2026): die Oberkante der senkrecht stehenden Tafel (Runde 4, C6) gehört nicht mehr zur Fassung, das Bild ist wieder so groß wie vorher; die Tafeln klappen
  // stattdessen flach über die Klemme (GES.klapp), ihr höchster Punkt liegt nur knapp über der Klemme
  return P;
}

// ---------- Haus 7: Werdegang (Treppe mit fünf Stufen, älteste unten; je Stufe ein Zeichen: Pixelkachel, Steuerkreuz, Laptop, Tangram, zwei Browserfenster) ----------
// Treppe und Zeichen aus der Szene (entwurf-2026-11/seite/werdegang.js, Maße werdegang-mass.js). Geändert: die Treppe steht von der Seite gesehen und steigt nach rechts oben (der Werdegang
// liest sich als Zeitfolge von links unten nach rechts oben), ihre Breite geht in die Tiefe; schmaler und mit kürzerer oberster Trittfläche (dort lag in der Szene die Seite „Womit ich arbeite“,
// hier steht sie als Text der Seite unter der Bühne). Feste Kamera ohne Fahrt (nach der Fahrt der Betreuung Ruhe), die ganze Treppe groß im Bild, sie baut sich im Schritt aufbau auf;
// je Halt klettert der Punkt eine Stufe hinauf, dann steht das Zeichen der Stufe auf. Der Text steht links oben in der freien Ecke über der Treppe.
// Koordinaten: x die Treppe hinauf (Setzstufe 1 bei x 0), y oben, z zum Betrachter (Vorderkante der Stufen bei z W/2).
export const WER = {
  // H Höhe einer Stufe, D Auftritt, W Breite (in die Tiefe), EXT Verlängerung der obersten Trittfläche hinter dem Zeichen der Stufe 5
  // H .98 statt .92 (Feinschliff): die Treppe steigt etwas steiler und füllt so die Höhe des Bildes (rechts oben war Platz)
  treppe: { d: { H: .98, D: 1.74, W: 2.5, EXT: .6 }, n: { H: .98, D: 1.74, W: 2.5, EXT: .6 } },
  // Zeichen: Maßstab gegenüber der Szene, Lage auf dem Auftritt (Anteil von der Setzstufe; Stufe 5: das Fensterpaar ist breiter), in der Tiefe (z der Mitte), Höhe ohne Maßstab (für den Ausschnitt)
  // Feinschliff (20.11.2026, Zeichen nur 118 bis 190 px): der Maßstab gilt je Zeichen (sc, Liste für Stufe 1 … 5), so dass jedes etwa gleich breit steht (1,52 Einheiten; breit = Breite des Zeichens ohne Maßstab):
  // mehr als der Auftritt D (1,74) darf keines sein, sonst ragt es hinter die Seitenwand der nächsten Stufe (die Wange verdeckt es); 1,52 lässt .11 Einheiten Luft, auch für die Parallaxe der Wange.
  // Stufe 5 hat Platz bis zum Ende der obersten Trittfläche. Rechnung: tmp/feinschliff-b/wer-rechnung.mjs
  zeichen: { sc: [1.9, 1.26, 1.27, 1.85, 1.34], breit: [.8, 1.21, 1.2, .82, 1.4], x: [.5, .5, .5, .5, .62], z: .15, hoch: [.8, .62, .74, .82, .72] },
  kamera: { el: 17, fov: { d: 16, n: 30 } },
  // Pseudokamera (Polish P5, 23.11.2026, Plan C9: die Treppe stand starr): die Treppe „stellt sich“ – sie steht zu Beginn des Aufbaus um gier Grad um die Senkrechte gedreht und um neigung Grad
  // zusätzlich zum Betrachter geneigt und dreht sich bis zur Zeit bis (szT, Ende des Schritts lauf: der Punkt ist am Fuß der Setzstufe 1) in die Frontale (buehne3d.js werdegang). Drehpunkt ist der Fuß der
  // Setzstufe 1, wo der Punkt ankommt: die Linie dockt so an derselben Stelle an wie in der Frontale. Danach steht die Kamera, die Linie wird aus der Frontale gerechnet.
  // Durchlaufende Drehung (Erik, 25.11.2026: wählt Drehungen als Pseudokamera für Werdegang, Shops, Kontakt, Betreuung; Vorbild Neue Website NW.dreh): von der Frontale (Zeit von = dreh.bis) an dreht
  // sich die Treppe gleichmäßig (weich an beiden Enden, am Scrollstand, vorwärts wie rückwärts) um gier Grad weiter, um denselben Fuß der Setzstufe 1, bis zum Ende des Halts stufe5 (bis = szT 57,5; der
  // Ausgang steht dann). Positiv: die rechte (hohe) Seite rückt nach hinten, die Treppe zeigt ihre Tiefe. Aufbau-Drehung und diese gehen stetig ineinander über (beide stehen bei von still).
  // Die Linie rechnet ihre Bildpunkte in der Lage des Augenblicks (buehne3d.js werdegang punkte(t), seite.js ART.wer.vorher): Schiene, Stufen und Knoten wandern mit; Kamera auf Frontale und Endlage
  // eingepasst, Texte halten Abstand zu allen Lagen (punkteAlle). Nur Breitbild; am Handy bleibt es bei der Aufbau-Drehung.
  dreh: { gier: -7, neigung: 4, bis: 10, durch: { gier: 4, von: 10, bis: 57.5 } },
  // Drucke auf der vorderen Wange jeder Stufe (Raumfassung, Erik 20.11.2026: „Alte Details zurück“; modelle-werdegang.js), Maße in Einheiten der Treppe: rand Abstand von der linken Kante der Wange
  // (dort klettert die Linie), ende Luft rechts vor dem Ende der Wange (oberste Stufe), zahl Schriftgröße der Ordnungszahl (Inter 100), luft zwischen Zahl und Name, name Schriftgröße des Stationsnamens (Inter 800, Zeiträume Inter 300), zeile Zeilenhöhe
  // (Vielfaches von name), breit höchste Breite des Namens (darüber bricht er an „ · “ um), px Bildpunkte je Einheit der Druckleinwand. Zeiten im Ereignis des Halts: zahl, name = [Anfang, Dauer].
  druck: { rand: .34, ende: .1, zahl: .6, luft: .2, name: .16, zeile: 1.3, breit: 2.6, px: 420, zeit: { zahl: [0, .25], name: [.08, .3] } },
  // Raster der Schneidematte auf dem Boden vor der ersten Stufe (Druck, im Aufbau ein, geht, während Stufe 1 sich hebt): Zelle in Einheiten, jede n-te Linie kräftiger, Rand um die Treppe
  raster: { zelle: .25, n: 4, rand: .7 },
  // rote Linie: Mittellinie über der Fläche (c0), so weit hinter der Vorderkante der Stufen (hinten), Ecken an den Stufen (klein, px; null = LINIE.radius wie überall)
  // Polish P5 (23.11.2026): klein null statt 10 – die Viertelkreise an den Stufen haben den vollen Radius der Seite (die Setzstufen sind rund 120 px hoch, zwei Ecken passen)
  linie: { c0: .035, hinten: .16, klein: null },
  // Ausschnitt (Breitbild): links ab dem Textrand der Seite + links px, rechts bis rechts px vor der Ecke der Linie am Ausgang, oben und unten Anteile der Höhe (die Treppe steht unten bündig)
  // Feinschliff: links 30 statt 90 (die Treppe beginnt niedrig, links unter dem Text ist Platz; die Schiene steht rund 70 px weiter links), rechts 6 statt 14
  // kleinst (Reparaturrunde 3, kleine Fenster): reicht ein Text auch ganz oben noch in ein Zeichen, wird der Ausschnitt bis auf diesen Anteil seiner Höhe kleiner (seite.js ART.wer.luft)
  buehne: { links: 30, rechts: 6, oben: .045, unten: .07, kleinst: .7 },
  // Texte der Bühne (die Reihenfolge ist auch die Zählung der Zeit szT: modelle-werdegang.js, ablauf.js WER_PLAN). vorspann: Überschrift und Zeile links oben (erster Halt wie Shops; die Treppe baut
  // sich daneben auf, der Punkt läuft bis an den Fuß der ersten Stufe)
  halte: [
    { name: "vorspann", oben: .12 },
    { name: "stufe1", oben: .12 },
    { name: "stufe2", oben: .12 },
    { name: "stufe3", oben: .12 },
    { name: "stufe4", oben: .12 },
    { name: "stufe5", oben: .12 }
  ],
  // Abschnitte der Bühne (ablauf.js WER_PLAN; jeder bekommt am Scrollweg seinen Anteil, nichts hängt an einer Dauer):
  //   aufbau (Animation: Raster, Gerüst, Stufe 1 hebt sich), lauf (Fahrt: die Schiene hinunter, am Boden bis an den Fuß der Setzstufe 1), bau2 … bau5 (Animation: die Stufe hebt sich aus der vorigen,
//   Teleskop), hoch1 … hoch5 (Fahrt: die Setzstufe hinauf bis vor das Zeichen),
  //   stufe1 … stufe5 (Animation: das Zeichen der Stufe steht auf, der Druck auf der Wange erscheint), ausgang (Fahrt: über die oberste Trittfläche hinaus, rechts hinunter)
  // Scrollweg der Bühne in Bildschirmhöhen (Summe der Anteile · 2,6; Tempo wie Migration: 9 Bildschirmhöhen für Summe 3,54, also 2,54 je Anteil) und Anteil jedes Abschnitts daran (nur die Verhältnisse zählen);
  // rampe: Scrollweg des Textwechsels in Bildschirmhöhen (erst blendet der alte aus, dann der neue ein; seite.js textStetig).
  // Feinschliff (20.11.2026): Ausgang .16 statt .30 (der Punkt fährt nur rund 270 px bis an die Ecke), Aufbau .55, Zeichen je .28 (ihre Abläufe enden bei .8 bis .95 des Fensters ev); Summe 3,1 → 8,1 statt 9,5.
  // Teleskop (Erik, 20.11.2026: „Alte Details zurück“): jede Stufe hebt sich in einem eigenen Schritt bau<k> vor dem Klettern (bau .12, hoch .12; vorher hoch .15); aufbau legt nur das Raster
  // (Anlauf beim Hereinscrollen, die Treppe stünde dort noch unter dem Fensterrand). Summe 3,6 → strecke 9,4 (Tempo wie bisher, rund 2,61 je Anteil; stehendes Bild ohne den Anlauf rund 8 Fensterhöhen).
  // bauZeit: Anteil der Zeit vor dem Ereignis eines Halts, den bau<k> in szT bekommt (ablauf.js WER_PLAN).
  // Feinschliff (20.11.2026, Erik: die Bühne stand lang, 9,4 Bildschirmhöhen, und fühlte sich zäh an): lauf .2 (der Punkt fährt nur bis an den Fuß der Treppe), hoch .1, stufe .25 (die Zeichen enden
  // bei .75 … .78 ihres Fensters, danach stand das Bild). Summe 3,26 → strecke 8,5 (Tempo wie bisher, rund 2,61 je Anteil; stehendes Bild ohne den Anlauf rund 7 Fensterhöhen).
  strecke: 8.68,
  anteil: { aufbau: .55, lauf: .27, bau1: .12, hoch1: .1, stufe1: .25, bau2: .12, hoch2: .1, stufe2: .25, bau3: .12, hoch3: .1, stufe3: .25, bau4: .12, hoch4: .1, stufe4: .25, bau5: .12, hoch5: .1, stufe5: .25, ausgang: .16 },
  bauZeit: .55,
  // Handy: die Treppe ist nur rund 360 px breit, die Zeichen wären 60 px klein; der Bildausschnitt steht groß auf dem Zeichen der Stufe mit seinen Nachbarn (ablauf.js WER_PLAN fok, buehne3d.js fokusWer, Rechnung tmp/handy/wer.mjs) und folgt
  // dem Punkt von Stufe zu Stufe. Zoom nur bei stehendem Punkt (01.12.2026, Erik: „auch beim Werdegang mit der Treppe ist das immer noch problematisch … sauberen Übergang“; wie Neue Website, Migration,
  // Schnittstellen): lauf fährt im ganzen Bild an den Fuß der Treppe, bau1 zoomt auf Stufe 1, während sie sich hebt; bau2 … bau5 gleiten zur nächsten Stufe, während der Punkt vor dem Zeichen wartet
  // (kein Zurück aufs ganze Bild dazwischen: das Klettern bleibt im Zoom ganz im Feld); weit zoomt heraus, erst dann fährt der Punkt hinaus (ausgang). bau1 .12 → .18, weit .12 neu, ausgang .24 → .18.
  // maskeRand 0: die Schere schneidet genau an der Unterkante des Feldes (= Unterkante der Setzstufe des Halts), keine Reste der tieferen Stufen über dem Text (20.11.2026)
  // splitter (Runde 2): das Zeichen zwei Stufen tiefer bleibt mit seinem rechten Rand so viele px links der Feldkante (hinter der Schere an der Schiene, HANDY.schere; buehne3d.js fokusWer)
  // linien (Runde 25, Befund „Gerüst zu blass“): Haarlinien am Handy kräftiger (falt.js uLin: Deckkraft ×, Farbe ×)
  // band (01.12.2026): auf so vielen px vor der Schiene sinkt eine Setzstufe im Zoom auf die Höhe ihrer Trittfläche, dann entfällt sie (seite.js ART.wer.bauen; der Weg bleibt stetig); kante: so viele px
  // über der Unterkante des Feldes läuft der Weg im Zoom höchstens (dort, wo er an den Halten ohnehin auf der Trittfläche abbiegt; tiefer fände schieneBis seine Einmündung nicht mehr im Feld)
  handy: { blende: BLENDE, linien: [1.8, .75], asp: 1.35, maskeRand: 0, splitter: 12, band: 12, kante: 6, masse: 2.0, rampe: .12, anteil: { aufbau: .55, lauf: .12, bau1: .18, hoch1: .05, stufe1: .28, bau2: .12, hoch2: .06, stufe2: .28, bau3: .12, hoch3: .06, stufe3: .28, bau4: .12, hoch4: .06, stufe4: .28, bau5: .12, hoch5: .06, stufe5: .28, weit: .12, ausgang: .18 } },
  rampe: .09,
  // je Stufe: ev = [Anfang, Ende] des Ereignisses als Anteil der Zeit des Halts (szT 10 · i … 10 · i + 10; modelle-werdegang.js und ablauf.js WER_PLAN: stufe<k> läuft in diesem Fenster, davor fährt der Punkt)
  phase: { stufe1: { ev: [.24, .78] }, stufe2: { ev: [.25, .75] }, stufe3: { ev: [.25, .75] }, stufe4: { ev: [.25, .75] }, stufe5: { ev: [.27, .75] } }
};
// Lage aller Teile: Setzstufe k bei s(k), Ende der obersten Trittfläche SB, Vorderkante ZF, Linie ZL, Zeichen je Stufe (x Mitte, z, Höhe mit Maßstab)
export function lageWer(f) {
  const T = WER.treppe[f], { H, D, W, EXT } = T, NS = 5, s = k => (k - 1) * D, SB = NS * D + EXT, ZF = W / 2, Z = WER.zeichen;
  const zeichen = [1, 2, 3, 4, 5].map(k => ({ k, x: s(k) + D * Z.x[k - 1], z: Z.z, sc: Z.sc[k - 1], br: Z.breit[k - 1], h: Z.hoch[k - 1] * Z.sc[k - 1] }));
  return { N: f === "n", NS, H, D, W, EXT, s, SB, ZF, ZB: -W / 2, ZL: ZF - WER.linie.hinten, c0: WER.linie.c0, zeichen, docks: zeichen.map(q => q.x) };
}
// Punkte, die im Ausschnitt stehen sollen (aufgebaut): Vorderkante unten (unten bündig), Setzstufe 1, oberste Trittfläche hinten, die Zeichen mit ihrer Höhe
export function fassungWer(G) {
  const P = [[0, 0, G.ZF], [G.SB, 0, G.ZF], [0, G.H, G.ZF], [G.s(G.NS), G.NS * G.H, G.ZB], [G.SB, G.NS * G.H, G.ZB]];
  for (const q of G.zeichen) P.push([q.x, q.k * G.H + q.h, q.z]);
  return P;
}

// ---------- Haus 8: Zusammenarbeit (ZUS). Prüfstrecke (Band mit Tor, die Karte fährt hindurch und bekommt den Haken) und Teamtisch mit drei Plätzen für Agentur, Unternehmen, Team ----------
// Fassung nach der Raumfassung der Stadthaus-Fassung (Erik, 20.11.2026: „in der Stadthaus-Version … eine schönere Version … nochmal angucken, wie das war, und verfeinern“). Vorlage:
// entwurf-2026-11/seite/zusammenarbeit-raum.js und zusammenarbeit-raum-masse.js (byte-gleich in entwurf-2026-11-stadt/, Commit 163509c), übersetzt in die freigestellte Papier-Optik:
//  - Halt band wie dort: links die Sätze, „selbst geprüft“ sehr groß, die Grundlinie von „geprüft“ auf der Unterkante des Torbalkens; rechts das Tor über dem Band, das nach RECHTS läuft,
//    die Karte kommt von links, hält mittig im Tor und bekommt den Haken. Die Linie läuft vor dem Band am Boden bis vor die Karte.
//  - Halte agentur, unternehmen, team wie dort: der Teamtisch frontal mit echter Perspektive, die Monitore groß; darüber je Platz eine Spalte (Name sehr fett, darunter die rote Linie, darunter der Satz).
//    Der Punkt fährt unter den Namen von Spalte zu Spalte; die Linie steigt links neben dem Tisch auf (sie kommt von unten ins Bild, wie dort „aussen“).
//  - Texte sind HTML (seite.js ART.zus legt Spalten und Satz aus der Projektion an die Modelle), keine Schrift im Raum. Haken und Akzente blau, Rot nur Punkt und Linie.
// EINE Kamera, frontal auf die Tischmitte (kamera). Das Band steht VOR dem Tisch (band.vor) und links der Mitte (band.x): von derselben Stelle sieht man das Tor ungefähr wie die Bandkamera der
// Raumfassung (Abstand rund 9, Tor gut 10° neben der Achse) und den Tisch wie ihre Tischkamera (rund 13,6). Je Motiv ein Bildausschnitt (Maßstab und Verschiebung, buehne3d.js zusammenarbeit);
// im Schritt pan gleitet das Bild vom Band hinauf zum Tisch, der sich dabei hinter dem Band aufbaut (ablauf.js ZUS_BZ: tisch0 … tisch); das Tor rutscht dabei unten aus dem Bild.
// Pseudokamera (Erik mag sie, sparsam): im Aufbau dreht sich der Blick um kamera.schwenk Grad um das Band ein (ablauf.js zusSchwenk), fertig, bevor die Linie dort ankommt.
// Koordinaten: x rechts, y oben, z zum Betrachter; Tisch mittig um x 0, z 0 (Platte von −TW bis TW, Tiefe ±tisch.tiefe); Tor in der Ebene z = ZG bei x XG, Band entlang x (BX0 … BX1, Mitte ZH),
// die Karte fährt von X0K nach XG; die Linie am Boden bei z = zL vor dem Band.
export const ZUS = {
  // Breitbild: Canvas nur in der Bühne zeichnen (Schere der GPU, seite.js zeichne3d): das Band liegt nach dem Verschub zum Tisch links unten außerhalb der Bühne und schiene sonst unter ihr in die nächste Szene hinein
  klemme: true,
  // Karte (Breite, Höhe; mit stiller Seitenzeichnung), Pfosten des Tors, Höhe des Sturzes, Abstand der Karte vor dem Tor beim Erscheinen, halbe Tiefe des Bandes,
  // x: Mitte des Tors (links der Tischmitte: die Linie steigt rechts vom Halt band und links vom Tisch auf), vor: Abstand der Torebene vor der Vorderkante des Tisches
  band: { CW: 2.35, CH: 1.35, PO: .28, balken: .16, anlauf: .4, BZ: .55, x: -2.2, vor: 3.1 },
  // Tisch: Abstand der Plätze, Rand außen vom äußeren Platz bis zur Tischkante, Höhe, halbe Tiefe, Breite der Anzeige der Monitore
  // abstandD (Breitbild) 2.35 → 2.9, abstand gilt am Handy unverändert weiter (25.11.2026, Erik: bei 2550 × 1440 stand die Schreibtischlampe vor dem Rand des ersten und des zweiten Bildschirms, der Stiftebecher vor dem dritten): zwischen zwei Monitoren
  // (Breite samt Rand 2,02) blieben nur .33 Einheiten, der Lampenschirm (von vorn mit Perspektive rund .6 breit) stand halb davor; jetzt .88. Lampe in der Lücke 1 | 2, Stiftebecher in der Lücke 2 | 3
  // (modelle-zusammenarbeit.js), die Tasse rechts neben dem dritten Platz; der Tisch wird breiter, die Monitore stehen bei 1440 × 900 gleich groß (der Ausschnitt war nicht an der Breite voll)
  tisch: { abstand: 2.35, abstandD: 2.9, rand: 1.15, HT: 1.25, tiefe: 1.3, monitor: 1.85 },
  // rote Linie am Boden: so weit vor dem Band, Höhe über der Fläche
  linie: { vorn: .2, c0: .035 },
  // Kamera frontal auf den Tisch: el Blickhöhe (Grad), fov Sichtfeld, L Abstand zur Tischmitte (Stärke der Perspektive; die Größe macht der Bildausschnitt), schwenk: Drehung des Blicks um das Band
  // zu Beginn des Aufbaus (Grad, von links). Werte nahe der Tischkamera der Raumfassung (el 16, fov 32, L 13,567).
  kamera: { el: 15, fov: { d: 30, n: 34 }, L: 13.6, schwenk: 9 },
  // Ausschnitte (Breitbild). band: Anteile der Spalte der Seite (x) und der Bühnenhöhe (y), in denen das Tor mit dem Boden davor steht (Raumfassung: Tor rechts, x .5 … .94);
  // tisch: links / rechts px neben Schiene bzw. Ausgang der Linie, oben / unten Anteile der Höhe; der Tisch steht darin mittig. Darüber stehen die Spalten (spalten).
  // Polish P5 (23.11.2026, Plan C10, Erik mochte am Team die Stadthaus-Fassung): tisch.oben .34 statt .40 – der Tisch steht größer, die Spalten über den Monitoren werden breiter
  // (1440 × 900: 328 statt 293 px, Namen größer, die Sätze brauchen zwei bis drei Zeilen weniger), die Monitore wie dort groß
  buehne: { band: { x0: .5, x1: .93, y0: .46, y1: .78 }, tisch: { links: 40, rechts: 26, oben: .34, unten: .06 } },
  // Spalten über den Plätzen (seite.js ART.zus): luft = px zwischen Satz und Oberkante der Monitore, spalt = px zwischen zwei Spalten, punkt = Halt des Punktes so viele px links vor der Spalte,
  // linie = px zwischen Name und Linie (der Satz beginnt stil.css 40 px unter dem Namen), oben = höchstens so hoch beginnt der Name (Anteil der Höhe; sonst Warnung in der Konsole),
  // aufstieg = so viele px links neben der linken Kante des Tisches steigt die Linie auf
  // Runde 2 (22.11.2026, Erik: Linie zwischen Überschrift und Absatz und Trennungen in den schmalen Spalten sauber setzen): linie 22 statt 14 – die Linie steht optisch mittig zwischen der
  // Grundlinie des Namens und der ersten Zeile des Satzes (vorher klebte sie wie eine Unterstreichung am Namen); die Sätze werden nicht mehr getrennt (seite.js ART.zus.texte, hyphens manual,
  // text-wrap pretty); luft 28 statt 34 gibt den Platz dafür über den Monitoren her, oben .05 statt .07; spalt 22 statt 30: ohne Trennung brauchte der Satz von „Unternehmen“ bei 1440 sonst
  // eine neunte Zeile (die Namen stießen oben an, „umstellen.“ stand allein), die Lücke zwischen den Spalten bleibt so 23 bis 27 px
  // Runde 6 (22.11.2026, Befund A1: bei 1366 × 768 standen die Namen 15 px über dem oberen Fensterrand, die Warnung allein half nicht): reichen die Spalten höher als oben, setzt seite.js
  // ART.zus.texte die Sätze kleiner, höchstens bis schrift px (die Schrift der Seite rechnet nur mit der Breite, 16:9-Laptops haben dafür zu wenig Höhe), und rückt danach den Tisch-Ausschnitt
  // um den Rest tiefer, höchstens um senken seines Abstands zur Unterkante des Bildbands (ZUS.buehne.tisch.unten)
  // Polish R2 (Restpunkt „Spaltentexte rund 17 px, auf Fließtextmaß bringen“): schrift 16 → [17, 19] (kleinste Schrift bei einem Bildband von 768 bzw. ab 900 px Höhe; Fließtext der Szene,
  // #zusammenarbeit .halt p, bei 1440 rund 19,6 px); reicht die Höhe nicht, rückt der Tisch tiefer (senken .6 → .85)
  // Reparaturrunde 3 (S6: bei 1366 × 768 reichten Schrift und Senken nicht, Warnung in der Konsole; Erik: in breiten, niedrigen Fenstern standen die Namen halb über dem Fensterrand):
  // kleinst = so klein darf der Tisch-Ausschnitt werden (Anteil seiner Höhe), damit die gemessenen Spalten darüber passen (seite.js ART.zus.weg), breitMin = aber nie schmalere Spalten als so viele
  // Schriftgrößen (rund 30 Zeichen je Zeile); luftMin = danach schrumpft luft bis hierhin, schriftNot = zuletzt die Schrift bis hierhin (texte, eng); obenNot = harte Grenze
  // der Namen (oben ist das Ziel, erst unter obenNot warnt die Konsole)
  spalten: { luft: 28, luftMin: 12, kleinst: .75, breitMin: 15, schriftNot: 16, spalt: 22, punkt: 18, linie: 22, oben: .05, obenNot: .02, aufstieg: 64, schrift: [17, 19], senken: .85 },
  // Satz des Halts band links neben dem Tor: luft = px Abstand zum Ausschnitt des Tors, oben = höchstens so hoch (Anteil), grund = Versatz der Grundlinie von „geprüft“ unter dem Balken (px)
  satz: { luft: 48, oben: .08, grund: 0 },
  // Übergang vom Band zum Tisch (Schritt pan; Feinschliff 20.11.2026, Erik: „Linie und Punkt sind kurz ganz aus dem Bild und kein Text steht“): band = bis zu diesem Anteil des Schritts steht der Satz
  // des Bandes, namen = ab diesem Anteil stehen die Namen der drei Plätze (vorher .72; der Tisch steht ab rund der Hälfte), punkt = bis zum Ende des Schritts fährt der Punkt vom Halt band an den
  // Aufstieg und so weit hinauf, dass er auf diesem Anteil der Bühnenhöhe (am Tisch, Ansicht V1) steht, statt mit dem Band unten aus dem Bild zu rutschen (seite.js ART.zus.strecken, txIv)
  // (namen .62: bei .5 standen die Namen noch oben angeschnitten; punkt .5: bei .8 blieb der Punkt bis zum Ende des Verschubs unter dem Fensterrand, weil das ganze Bild dabei nach unten rückt;
  // ecke: bis zu diesem Anteil des Schritts fährt der Punkt am Boden bis an den Fuß des Aufstiegs, danach klettert er: so ist er schon oben, während das Band nach unten hinausgleitet)
  // unten (Runde 1, 22.11.2026: „die Linie reißt nach dem Pan ab“): der Boden der Linie bleibt höchstens so viele px über der Unterkante des Bildbands; rutscht das Band tiefer, läuft sie dort
  // von der Schiene zum Aufstieg (seite.js ART.zus.geo), statt unten aus dem Bild zu gehen. Das Band ist dann verblasst (modelle-zusammenarbeit.js, verblassen: b-Fenster ab tisch0)
  // heben (Runde 2, 22.11.2026, statt punkt): [von, bis] Anteile des Schritts pan, in denen sich der Boden zwischen Schiene und Aufstieg bis auf die Linie unter den Namen hebt und der
  // Aufstieg auf null schrumpft (Erik: das schmale hohe U am Tisch wirkte wie ein Umweg); von nach dem Verblassen des Bandes und dem Satz des Bandes (band), bis vor dem Ende, damit die Linie
  // ruhig steht, wenn die Namen da sind. Der Punkt fährt ab ecke auf dem Aufstieg mit hinauf und steht am Ende auf der Linie der Namen.
  // tisch (Runde 4, 22.11.2026, Befund: das Tisch-Skelett baute sich ab pan .05 rechts außerhalb auf und lief hart über den Fensterrand): im Breitbild beginnt der Aufbau des Tisches erst
  // bei diesem Anteil des Schritts (1440 × 900: ab rund .45 steht er ganz im Fenster) und ist bei b tisch fertig (modelle-zusammenarbeit.js tt); Handy wie bisher
  // Runde 6 (22.11.2026, Befund B2: zwischen pan .3 und .5 stand das Fenster leer, nur Linie und Punkt): band .53 statt .3 – der Satz mit „selbst geprüft“ bleibt stehen, bis der Tisch kommt
  // (er blendet über die halbe rampe vor diesem Anteil aus, bei rund .46 … .50; der Punkt klettert bis dahin in allen Fenstern rechts neben oder unter ihm, 1440 × 900: 49 px Luft).
  // tisch bleibt .5: bei 1440 × 900 passt der Tisch erst ab rund .48 ins Fenster (rechte Kante bei .45 noch 1456 px). Das Band als Druck verblasst später (modelle-zusammenarbeit.js
  // VERBLASSEN, bis pan ≈ .33, vor heben und bevor der Boden der Linie unten anschlägt)
  // Polish P5 (23.11.2026, Plan A5: bei pan .3 … .5 stand nur die Linie im Bild, Tor und Band waren fort, der Tisch noch nicht da): im Breitbild steht jetzt immer ein Modell. Tor und Karte
  // bleiben stehen, bis der Tisch kommt, und legen sich erst bei pan ≈ .33 … .47 flach, das Band verblasst bei ≈ .42 … .5 (modelle-zusammenarbeit.js LEGEN, VERBLASSEN, nur Breitbild);
  // tisch .4 statt .5 – sein Gerüst zeichnet sich von links nach rechts, während das Bild noch gleitet (die rechte Hälfte, wenn sie im Fenster ist; ab .3 lief es rechts hart über den Fensterrand);
  // ecke .47 statt .3 und heben ab .5 statt .36: der Punkt steigt erst auf, wenn Tor und Karte liegen (der Aufstieg liegt in ihrem Bild); band .6 statt .53, namen .64 statt .62 (der Satz bleibt,
  // bis der Tisch steht). Handy wie bisher (ZUS.handy.linie, ZUS.handy.tisch)
  // tischBis (Reparaturrunde 3, K9: im Pan stand lange nur das Gerüst des Tisches): im Breitbild ist der Tisch bei diesem Anteil des Schritts fertig (vorher am Ende, b tisch;
  // modelle-zusammenarbeit.js T1), Platte und Beine stehen ab rund .6, Monitore und Schreibtischdinge folgen bis tischBis
  pan: { band: .6, namen: .64, ecke: .47, heben: [.5, .9], unten: 34, tisch: .4, tischBis: .78 },
  // Texte der Bühne. vorspann: Überschrift und Zeile links oben (das Band baut sich darunter auf, der Blick dreht sich ein, der Punkt läuft bis vor die Karte). Lage der übrigen: seite.js ART.zus
  halte: [
    { name: "vorspann", oben: .05 },
    { name: "band", oben: .1 },
    { name: "agentur", oben: .1 },
    { name: "unternehmen", oben: .1 },
    { name: "team", oben: .1 }
  ],
  // Abschnitte der Bühne (ablauf.js ZUS_PLAN; jeder bekommt am Scrollweg seinen Anteil, nichts hängt an einer Dauer):
  //   aufbau (Animation: Band und Tor stehen auf, der Blick dreht sich ein), vorspann (Fahrt: der Punkt läuft vor die Karte), band (Animation: die Karte fährt ins Tor und bekommt den Haken),
  //   pan (Animation: das Bild gleitet hinauf zum Tisch, der sich hinter dem Band aufbaut; die Namen erscheinen), an-agentur (Fahrt: der Punkt steigt links neben dem Tisch auf und läuft unter
  //   „Agentur“), agentur, unternehmen, team (Animation: der Bildschirm des Platzes geht an, der Satz fällt in seine Lage), an-unternehmen, an-team (Fahrt unter den Namen), ausgang (Fahrt rechts hinunter)
  // Scrollweg der Bühne in Bildschirmhöhen und Anteil jedes Abschnitts daran (nur die Verhältnisse zählen); rampe: Scrollweg eines Textwechsels in Bildschirmhöhen (seite.js textStetig).
  strecke: 9.13,
  anteil: { aufbau: .46, vorspann: .24, band: .4, pan: .675, "an-agentur": .324, agentur: .24, "an-unternehmen": .189, unternehmen: .24, "an-team": .189, team: .24, ausgang: .3 },
  // Handy: Fahrten gekürzt, die Verschiebung des Bildes (pan) bleibt
  // pan (Runde 2): am Handy gleitet das Bild nur in diesem Fenster des Schritts pan (Anteile): das Band ist dann verblasst, das Tor liegt fast, der Tisch hebt erst seine Platte; vorher glitt der
  // halb gebaute Tisch über den ganzen Schritt oben und rechts angeschnitten durchs Feld
  // Runde 6b (22.11.2026, Befund Handy: zu Beginn des Pans stand schon „Agentur“, während Tor und Karte noch standen, und das Tischgerüst lief rechts oben aus dem Bild): am Handy streng
  // nacheinander. Tor und Karte liegen bei pan ≈ .28 flach, das Band ist bei ≈ .33 verblasst (modelle-zusammenarbeit.js LEGEN, VERBLASSEN); erst dann gleitet das Bild (pan [.28, .36], vorher
  // .24 … .32), tisch = ab diesem Anteil baut sich der Tisch auf, ganz im Feld (vorher ab pan 0 im Ausschnitt des Bandes), fertig bei b tisch; text: band = bis zu diesem Anteil steht der Satz
  // mit „selbst geprüft“ (blendet über die halbe rampe davor aus, bis der Tisch kommt; vorher schon vor pan), namen = ab diesem Anteil steht „Agentur“ (mit dem fertigen Tisch; vorher ab pan 0,
  // seite.js ART.zus.txIv). anteil.pan .6 statt .36: der Tisch braucht für seinen Aufbau Scrollweg (sonst rund 0,4 Fensterhöhen)
  // linie (Polish P5): ecke und heben der Linie am Handy (Werte vor Polish P5; das Breitbild hat eigene in ZUS.pan, seite.js ART.zus.geo)
  // schwenk (Reparaturrunde 3, S8: im Aufbau stand das Tor am Handy halb rechts außerhalb des Feldes): Drehung des Blicks um das Band zu Beginn des Aufbaus am Handy (Grad, statt ZUS.kamera.schwenk)
  handy: { blende: BLENDE, asp: 1.5, masse: 2.0, rampe: .12, schwenk: 3, pan: [.28, .36], tisch: .36, text: { band: .45, namen: .97 }, linie: { ecke: .3, heben: [.36, .9] },
    anteil: { aufbau: .46, vorspann: .05, band: .40, pan: .6, "an-agentur": .05, agentur: .24, "an-unternehmen": .05, unternehmen: .24, "an-team": .05, team: .24, ausgang: .08 } },
  rampe: .09
};
// Lage aller Teile (Maße der Karte und des Tors wie zusammenarbeit-mass.js; das Band läuft entlang x wie in der Raumfassung)
export function lageZus(f) {
  const B = ZUS.band, T = ZUS.tisch, L = ZUS.linie, { CW, CH, PO, BZ } = B;
  const FZ = .12, BK = .26, HP = Math.max(1.3, CH + .34), FO = CW / 2 + PO + .4, XG = B.x;
  // Torebene, Mitte des Bandes (es beginnt knapp vor den Pfosten: das flach gelegte Tor liegt dahinter auf dem Papier, nicht auf dem Band), Fuß der Karte (vor den Pfosten), Linie am Boden
  const ZG = T.tiefe + B.vor, ZH = ZG + BZ + .02, ZC = ZH - .05, zL = ZH + BZ + L.vorn;
  const X0K = XG - FO - CW / 2 - B.anlauf, BX0 = X0K - CW / 2 - .6, BX1 = XG + FO + .9;         // Karte erscheint links vor dem Tor; Band
  const AB = f === "n" ? T.abstand : T.abstandD, TW = AB + T.rand;
  const mon = monitorMass({ breite: T.monitor, neigung: .1 });
  return { N: f === "n", CW, CH, PO, HP, BALKEN: B.balken, FO, XG, FZ, BK, ZG, ZH, BZ, ZC, X0K, XE: XG, BX0, BX1, Y0: .008,
    zL, c0: L.c0, bandHalt: XG - CW / 2 - .14, piv: [(BX0 + BX1) / 2, 0, ZH],
    HT: T.HT, ZF: T.tiefe, ZB: -T.tiefe, TW, X0: -TW, X1: TW, TX: 0, TZ: 0, LW: .18, platz: [-1, 0, 1].map(i => i * AB), DXM: T.monitor, MZ: -.1, mon };
}
// Punkte, die im Ausschnitt stehen sollen: band (Tor mit Balken, Boden mit der Linie davor), tisch (Tisch bis zu den Füßen vorn, Oberkanten der Monitore)
export function fassungZus(G) {
  const band = [];
  for (const x of [G.XG - G.FO, G.XG + G.FO]) band.push([x, 0, G.ZG], [x, G.HP + G.BALKEN, G.ZG], [x, 0, G.zL]);
  const zM = G.TZ + G.MZ - G.mon.zurueck, top = G.HT + G.mon.hoeheOben;
  const tisch = [[G.X0, 0, G.ZF], [G.X1, 0, G.ZF], [G.X0, G.HT, G.ZF], [G.X1, G.HT, G.ZF], [G.X0, G.HT, G.ZB], [G.X1, G.HT, G.ZB]];
  for (const x of G.platz) tisch.push([x - G.DXM / 2, top, zM], [x + G.DXM / 2, top, zM]);
  return { band, tisch, alle: [...band, ...tisch] };
}

// ---------- Haus 9: Kontakt (Tafel mit Klappkarte, wie entwurf-2026-11/seite/kontakt.js und kontakt-mass.js) ----------
// Die letzte Szene der Seite. Eine Tafel aus Papier (zwei Pfosten, Tafelfläche) steht aus dem Papier auf, darauf eine Klappkarte (Falz senkrecht in der Mitte); beim Aufbau klappt das Blatt zu,
// im Schritt auf klappt es wieder auf, aber nicht ganz: es bleibt um KON.blatt.offen Grad angelehnt stehen (Erik, 20.11.2026: „die Klappkarte … sieht man im fertigen Zustand nicht mehr“).
// Überschrift und Kontaktwege stehen als HTML auf der Karte (Lage aus der Projektion der Kartenecken, seite.js ART.kon; die Kontaktwege liegen perspektivisch auf dem angelehnten Blatt).
// Feste Kamera, frontal; während des Aufbaus dreht sich das Modell aus einer Schrägansicht in die Frontale (KON.dreh, wie die Pseudokamera der Eröffnung).
// Geändert gegenüber der Szene: Karte etwas höher (H 340 statt 300, Platz für die Überschrift als HTML), Pfosten etwas kürzer (fuss .9 statt 1.0), keine Drucke im Modell (die Texte sind HTML).
// Linie (Erik, 20.11.2026: „Die Linie schließt nicht schön an“): EINE Strecke von der Schiene bis in den Schlusspunkt hinter „geht“, dort endet die Linie der Seite (letzter Punkt der Seite).
export const KON = {
  // Karte in Entwurfs-px (k Welt je E-px), Falz bei x = falz; Tafel: Rand um die Karte, Breite der Pfosten, Höhe der Pfosten (Unterkante der Tafelfläche) in Welteinheiten
  mass: { k: 1 / 150, W: 1000, H: 340, falz: 500, rand: .45, pfosten: .32, fuss: .9 },
  // Innenabstand der Texte auf der Karte (E-px)
  innen: { x: 46, y: 42 },
  // el 10 statt 7 (Feinschliff: die Tafel wirkte flach): der Blick von etwas höher zeigt den Boden vor der Tafel und ihren Schatten; die Karte erscheint dabei nur um 1,5 % niedriger
  kamera: { el: 10, fov: { d: 22, n: 34 } },
  // Pseudokamera beim Aufbau (Grad): das Modell steht schräg (gier um die Senkrechte, neigung zusätzlich zur Blickhöhe) und dreht sich, während die Tafel aufsteht, bis zum Ende des Aufbaus
  // (ablauf.js KON_BZ.eingang) in die Frontale. Der Ausschnitt ist auf die Frontale gerechnet; die Linie erreicht die Tafel erst danach (Schritt lauf).
  // Durchlaufend (Erik, 25.11.2026: wählt Drehungen als Pseudokamera für Werdegang, Shops, Kontakt, Betreuung; nur Breitbild): bis = Schritt, an dessen Ende das Modell frontal steht. Die Drehung läuft dann nicht
  // mehr nur im Aufbau, sondern gleichmäßig am Scrollstand (weich an beiden Enden, vorwärts wie rückwärts) vom Anfang des Aufbaus bis zum Ende dieses Schritts: das Modell steht noch schräg, wenn der
  // Aufbau endet, und dreht sich beim Lauf der Linie an die Tafel in die Frontale; die Linie (Boden, Pfosten, Tafelrand) wird in der Lage des Augenblicks gebaut (seite.js ART.kon.vorher). Weiter über die
  // Halte auf, setzen und wege wird nicht gedreht: Überschrift und Kontaktwege (echte Links) liegen per matrix3d auf der Karte, ihr Druck geht in den Flieger über, der Schlusspunkt und der Abflug
  // (flieger3d.js fliegerKonRaum, Anker am Schlusspunkt) sind auf die Frontale gerechnet; die Drehung darf sie nicht verschieben. bis weglassen = wie vorher (Ende im Aufbau, KON_BZ.eingang).
  dreh: { gier: -13, neigung: 7, bis: "lauf" },
  // Klappkarte: offen = so viele Grad bleibt das Blatt am Ende vor der Tafel angelehnt (0 = flach); schatten = Deckkraft seines Schattens auf der Tafel
  blatt: { offen: 17, schatten: .5 },
  // Ausschnitt (Breitbild): links/rechts px innerhalb der Schiene bzw. des Ausgangs der Linie, oben/unten Anteile der Bühnenhöhe (die Bodenlinie liegt unten bündig)
  // Der Vorspann steht links oben über der Tafel: der Ausschnitt beginnt luftV px unter ihm (seite.js ART.kon.region); unten bleibt Platz für die Zeile Impressum · Datenschutz
  buehne: { innen: 64, luftV: 40, oben: .08, unten: .1 },
  // Ecken der Linie an der Tafel (px): klein im unteren Rand der Tafel und unter dem Schlusspunkt, sonst LINIE.radius (null: überall LINIE.radius)
  // Polish P5 (23.11.2026): null statt 12 – der untere Rand der Tafel ist hoch genug für den vollen Radius, die Linie biegt wie überall auf der Seite
  linie: { klein: null },
  // Texte der Bühne. vorspann: Überschrift und Zeile links oben (erster Halt wie Shops; die Tafel baut sich darunter auf, der Punkt läuft bis an den linken Pfosten);
  // recht: die ruhige Zeile Impressum · Datenschutz unten rechts (Pflicht, vor der Schleife immer erreichbar; stil.css #kontakt .recht)
  halte: [
    { name: "vorspann", oben: .06 },
    { name: "karte", oben: .2 },
    { name: "wege", oben: .55 },
    { name: "recht", oben: .95 }
  ],
  // Abschnitte der Bühne (ablauf.js KON_PLAN; jeder bekommt am Scrollweg seinen Anteil, nichts hängt an einer Dauer):
  //   aufbau (Animation, läuft beim Hereinscrollen: Gerüst, die Tafel steht auf und dreht sich in die Frontale, das Blatt klappt zu), lauf (Fahrt: die Schiene hinunter, am Boden zum linken Pfosten,
  //   davor hinauf in den unteren Rand der Tafel, darin nach rechts bis unter den Schlusspunkt und an die Unterkante der Karte), auf (Animation: die Karte klappt auf, die Überschrift erscheint),
  //   setzen (Fahrt: die Linie steigt durch das leere Papier unter „geht“ hinauf, der Punkt setzt sich als Schlusspunkt), wege (Halt: Kontaktwege und Impressum · Datenschutz erscheinen, Lesezeit),
  //   abflug (Animation, Papierflieger, flieger3d.js fliegerKontakt, FLIEGER.kon: die Texte gehen von der Karte, die Karte klappt zu und faltet sich zum Flieger, der sich zum Betrachter hebt und über dem
  //   Linienende steht (die Nase mit der roten Kugel im Bildpunkt des Schlusspunkts, die flache Linie bleibt stehen); der Flieger fliegt auf den Betrachter zu und zieht den Schlauch aus dem Schlusspunkt in
  //   einem weiten Bogen oben hinaus, Richtung Eröffnung).
  // Danach löst sich das Bild, und die Schleife zur Eröffnung kommt herein (SCHLEIFE): dort liegt der Punkt wieder hinter „Andersen“.
  // Scrollweg der Bühne in Bildschirmhöhen (rund 2,6 je Anteil wie bisher) und Anteil jedes Abschnitts daran (nur die Verhältnisse zählen); rampe: Scrollweg des Textwechsels in Bildschirmhöhen.
  // abflug .4 statt .5 (Feinschliff 20.11.2026: der Flieger war nach rund 80 % des Schritts aus dem Bild, danach rund 230 px Scrollweg ohne Bewegung); strecke im selben Verhältnis kürzer (4,6 · 1,68 / 1,78),
  // alle anderen Abschnitte bleiben gleich lang
  // Runde 2 (22.11.2026, Erik: „beim Abflug endet die Schiene ohne Punkt … danach steht die leere Tafel noch eine Fensterhöhe“): Schritt einzug vor abflug (.22, Tempo wie die Schienen, LINIE.kWeg):
  // die Linie wird von der Schiene her in den Schlusspunkt eingezogen, ihr Ende bleibt im Punkt; strecke um seinen Anteil länger (4,34 · 1,90 / 1,68), alle anderen Abschnitte gleich lang.
  // Reparaturrunde 3 (K10, 23.11.2026: die Linie zur Karte war in rund einer Viertel Fensterhöhe fort): einzug .4 statt .22, die Linie zieht sich ruhiger in den Schlusspunkt zurück (FLIEGER.kon.linie
  // wirkt nicht mehr, das Einziehen ist dieser Schritt, seite.js ART.kon.strecken knS); strecke um seinen Anteil länger (4,91 · 2,08 / 1,90), alle anderen Abschnitte gleich lang
  // Loop-Flug (24.11.2026, Erik: die Linie soll sich nicht vorher zurückziehen, der Flieger nimmt sie aus dem Schlusspunkt als roten Schlauch mit): einzug .01 statt .4 (nur noch ein Hauch, der
  // Schritt bleibt in ablauf.js stehen), abflug .79 statt .4 (die flache Linie zog sich dabei im Abflug ein; seit 26.11.2026 bleibt sie stehen); strecke unverändert
  strecke: 5.62,
  anteil: { aufbau: .45, lauf: .351, auf: .3, setzen: .12, wege: .15, einzug: .01, abflug: .79 },
  // Handy: Lauf gekürzt, die Kontaktwege bekommen Lesezeit (kein Flieger am Handy: einzug und abflug nur ein Hauch, die Karte bleibt offen, die Linie endet im Schlusspunkt)
  // text (Runde 2): am Handy erscheint die Überschrift unter dem Feld schon ab diesem Anteil des Schritts auf, bis dahin bleibt der Vorspann (vorher stand das Aufklappen lang ohne Text)
  handy: { asp: 1.9, masse: 2.0, rampe: .12, text: .3, anteil: { aufbau: .45, lauf: .08, auf: .30, setzen: .04, wege: .20, einzug: .01, abflug: .4 } },
  rampe: .09,
  // Impressum · Datenschutz: mit Schleife blendet die Zeile mit dem Abbau der Tafel aus (fort bei abbau.bis; seite.js ART.kon.txIv). Bis Reparaturrunde 3 rechtBis = .3 Fensterhöhen nach dem Lösen des Bildes
  // text: Anteil des Schritts auf, ab dem die Überschrift auf der Karte erscheint
  text: { karte: .85 },
  // abbau (nur Breitbild): im Schritt abflug faltet sich die leere Tafel von von bis bis (Anteile des Schritts) zusammen, der Flieger ist dann schon hoch oben rechts (modelle-kontakt.js).
  // Runde 4 (22.11.2026, Befund „Tischplatte mit Beinen“): im ersten Anteil beine klappen die Pfosten nach hinten ein und die Fläche sinkt aufs Papier, danach legt sie sich um ihre Unterkante
  // flach zurück; Farbe, Kanten, Rahmen und Blatt blassen dabei ganz aus. bis .97 statt 1: das Bild ist leer, bevor sich die Bühne löst (danach kommt gleich die Schleife, SCHLEIFE.vor)
  // Aushang (24.11.2026, Erik: „nach dem Abflug der Karte wirkt die Kontakt-Szene leer“; Befund: die Tafel faltete sich leer zusammen und lag flach im Papier, die Angaben waren fort): an false = der
  // Abbau oben läuft nicht (wie am Handy): die Tafel bleibt stehen, samt Pfosten, Rahmen und Schatten, bis sich die Bühne löst. Statt der Karte steht dort, wo sie lag, der Aushang: Überschrift und
  // Kontaktwege (dasselbe HTML wie auf der Karte, die echten Links) kehren ruhig und flach auf die Tafel zurück, sobald der Flieger die Karte verlassen hat (modelle-kontakt.js, Fenster [von, bis] in
  // x = Fortschritt im Schritt abflug wie flieger3d.js; er ist dann schon über der Tafel, die flache Linie läuft hinter ihm in die Schiene). Vorwärts wie rückwärts am Scrollstand. an false = alter Abbau.
  // dy = Versatz der Kontaktwege in Kartenhöhen (− = hinauf), ortBei = Lage der Ortszeile für sich (Mitte der Zeile, in Kartenhöhen ab Oberkante der Karte; 1 = Unterkante): die Spur des Fliegers (bleibt,
  // bis sich die Bühne löst) quert die Tafel von der Schrift „geht“ schräg nach rechts oben und liegt je nach Fenstergröße verschieden tief (1440 × 900: bis .67, 2560 × 1440: bis .81 der Kartenhöhe);
  // die drei Wege stehen darüber, die Ortszeile darunter, die Spur läuft in der Lücke durch, nicht durch Schrift.
  // grund = Farbe der Tafel im Bild (Hof um die Schrift, wo die Spur des Fliegers hinter ihr quert).
  // 26.11.2026 (Eriks Linie): von .8 statt .72, bis .95 statt .9: der Flieger fliegt jetzt quer unter den Kontaktwegen hindurch bis an die rechte Tafelkante (rechts vorbei bei x .78 … .8), vorher
  // stiegen sie schon, als er noch vor ihnen stand; die Spur läuft in der Lücke zwischen LinkedIn und der Ortszeile, nicht durch Schrift.
  // bis 1 statt .97: Impressum · Datenschutz steht, solange die Tafel steht (seite.js ART.kon.txIv rb)
  aushang: { an: true, von: .8, bis: .95, grund: "#e5e8ec", dy: -.2, ortBei: 1 },
  abbau: { an: false, von: .7, bis: 1.12, beine: .4 }
};
// Lage der Tafel und der Karte (Welt). Die Tafel steht mit der Vorderseite bei z = 0, die Karte liegt mittig darauf; Linie C0 vor der Fläche.
export function lageKon() {
  const M = KON.mass, k = M.k, cw = M.W * k, ch = M.H * k;
  const kx0 = -cw / 2, kx1 = cw / 2, ky0 = M.fuss + M.rand, ky1 = ky0 + ch;
  const bw = cw + 2 * M.rand, bx0 = -bw / 2, bx1 = bw / 2, by1 = ky1 + M.rand;
  return { M, k, cw, ch, kx0, kx1, ky0, ky1, bw, bx0, bx1, by1, ZB: 0, C0: .035, falzX: kx0 + M.falz * k,
    X: px => kx0 + px * k, Y: py => ky1 - py * k,                              // E-px der Karte → Welt
    xl: bx0 + M.pfosten / 2, xr: bx1 - M.pfosten / 2, yRand: ky1 + M.rand / 2,     // Linie vor den Pfosten, im oberen Rand der Tafel
    yRandU: M.fuss + M.rand / 2 };                                               // … und im unteren Rand der Tafel (unter der Karte, über den Pfosten): dort läuft die Linie vom linken Pfosten bis unter den Schlusspunkt
}
// Punkte, die im Ausschnitt stehen sollen: die ganze Tafel und der Boden davor
export function fassungKon(G) {
  const P = [];
  for (const x of [G.bx0, G.bx1]) for (const y of [0, G.by1]) P.push([x, y, 0], [x, y, .05]);
  P.push([G.bx0, 0, .4], [G.bx1, 0, .4]);
  return P;
}

// ---------- Schleife: nach Kontakt kommt die Eröffnung zurück (Erik, 20.11.2026: „wenn auch die Seite wieder ein Loop wäre … identisch zur Eröffnung“) ----------
// schleife.js: unter Kontakt steht ein Abschnitt, der das erste Fenster der Seite (die Eröffnung bei Scroll 0) als Kopie zeigt; füllt er das Fenster genau, springt die Seite unsichtbar an
// den Anfang (nur vorwärts, nur Breitbild mit Lenis). vor: Übergang davor in Fensterhöhen (das Papier geht in den Himmel der Eröffnung über), nach: Scrollweg hinter der Sprungstelle in
// Fensterhöhen (damit Rad und Tasten die Sprungstelle in Fahrt überqueren, statt am Seitenende abzubremsen; Ende-Taste landet dort und springt mit).
// Runde 4 (22.11.2026, Befund: nach dem Abflug rund 1,3 Fensterhöhen fast leeres Papier): vor .12 statt .45 – sobald sich die Bühne von Kontakt löst, steigt der Himmel der Eröffnung
// gleich darunter herauf (nur ein schmaler Saum Papier → Himmel), die Bühne mit Impressum · Datenschutz geht oben hinaus; Abbau der Tafel davor fertig (KON.abbau.bis)
// flug (Loop-Flug, 24.11.2026, flug3d.js fliegerRaum Ankunft, seite.js schleifeAnkunft): auf den letzten weg Fensterhöhen vor der Sprungstelle gleitet der Flieger der Eröffnung in der Kopie von
// rechts oben auf den Namen zu und faltet sich im Punkt hinter „Andersen“ zusammen. punkte = [dx, dy, Tiefe]: Stützpunkte in der Kopie (Fensterhöhen vom Punkt des Namens; Tiefe = Anteil des
// Abstands, + zum Betrachter); die Bahn steigt mit der Kopie (er kommt vom rechten Rand herein und gleitet mit dem Namen nach oben auf ihn zu). verlauf = [Anteil des Weges,
// Stützpunkt], landen = auf dem letzten Anteil der Bahn faltet er sich in den Punkt, spur = Länge der Spur hinter ihm (Fensterhöhen), die bis zur Landung auf null geht (ein: so früh ist sie
// ganz eingezogen, Anteil des Weges), stuecke = Teilung des Schlauchs
// Reparaturrunde 5 (S1, Befund Schlussdurchsicht 2: zwischen dem Austritt bei Kontakt und dem Eintritt in der Kopie lagen rund 0,75 Fensterhöhen ohne Flieger, darin ein ganz leeres Bild):
// weg .9 → 1.35 – die Ankunft beginnt, sobald der Flieger bei Kontakt oben aus dem Bild ist (bei 1440 × 900 rund 1,33 Fensterhöhen vor der Sprungstelle); er kommt gleich wieder rechts
// herein (punkte[0] am rechten Rand, knapp unter der Höhe des Namens: mitten im Bild, nicht in der Ecke) und gleitet fast waagerecht, kaum steigend, von rechts in den Punkt hinter „Andersen“. Bögen und Schleifen rechts vom Namen
// gingen nicht: dort ist zu wenig Platz, der Flieger ist länger als ihr Bogen und stand dann schräg neben seinem Schlauch. Die Punkte liegen jetzt im Fenster [dx, dy, Tiefe] (Fensterhöhen vom Punkt des Namens, wie er an der Sprungstelle steht; flug3d.js fliegerRaum versatz), nicht in der Kopie: über
// 1,35 Fensterhöhen hinge die Bahn in der heraufsteigenden Kopie fast senkrecht. mit = Fenster von q, in dem die Bahn weich in die Kopie übergeht (zuletzt steigt er mit dem Namen hinauf).
// verlauf: das erste Stück zügig (er ist schnell vom Rand weg im Bild), dann ruhig. landen auf die neue Bahn umgerechnet (rund dieselbe Strecke des Faltens wie vorher)
// rueck (Erik, 24.11.2026: „von der eröffnung aus den loop rückwärts auch machen können“; schleife.js rueck): ganz oben (Scroll 0) und weiter nach oben (Rad, Wisch nach unten, Pfeil auf, Bild auf) → die Seite
// springt unsichtbar an dieselbe Stelle im Abbild der Eröffnung am Seitenende und scrollt von dort normal weiter nach oben.
//   an: ein / aus · ruck: Weg nach oben in px, der sich innerhalb von fenster ms aufsummiert haben muss (ein Rasten des Rades sind 100; keine Absicht darunter) · fenster: ms · pause: ms Stille der Eingabe,
//   bevor eine neue Geste zählt (Schwung eines Trackpads, das gerade erst oben ankam, löst nichts aus; eine Geste beginnt oben) · touch: Weg des Fingers in px (Geräte mit Touch und Lenis; am Handy ist die Schleife aus)
//   pfeil: px je Druck Pfeil auf (Bild auf: seite Fensterhöhen) · mit: höchstens so viele Fensterhöhen der gesammelten Bewegung laufen nach dem Sprung weiter (Lenis gleitet, kein Zurückschnappen)
//   rand: ms, die die Seite schon oben steht, ab denen auch durchgehendes Weiterscrollen nach oben zählt (ohne innezuhalten; Schwung eines Trackpads ist bis dahin abgeklungen)
//   sperre: ms, in denen direkt nach dem Sprung der Vorwärtssprung nicht auslöst (er greift an der Sprungstelle selbst; sonst Ping-Pong), endet früher, sobald die Seite darüber steht
export const SCHLEIFE = { an: true, vor: .12, nach: .6,
  rueck: { an: true, ruck: 80, fenster: 400, pause: 200, rand: 250, touch: 80, pfeil: 40, seite: .875, mit: 1, sperre: 700 },
  flug: { weg: 1.35, punkte: [[.6, .08, .12], [.32, .04, .08], [.12, .012, .04]], aussen: [.3, .02, .12], verlauf: [[0, 0], [.1, 1], [.25, 2], [.7, 3], [1, 4]], landen: .2, ein: [.84, .99], stuecke: 360, mit: [.6, 1], start: .06 },
  // Handy (01.12.2026, Erik: „das ist als letztes bild der seite nicht gut, sollte doch auch ein loop sein?“): dieselbe Schleife wie im Breitbild (Kopie des ersten Fensters unter Kontakt, Sprung an den
  // Anfang, wenn sie genau im Fenster steht), am Handy ohne Lenis: die Seite springt mit window.scrollTo, erst wenn kein Finger mehr liegt (schleife.js); der letzte Wisch fährt von der Station abflug
  // auf die Sprungstelle (Station schleife, seite.js navStationen). Rückwärts von Scroll 0 aus gibt es am Handy nicht (am oberen Rand gehört der Zug nach unten dem Browser). Die Linie der Seite endet
  // weiter im Schlusspunkt hinter „geht.“; der Flieger des Abflugs ist am rechten Rand hinaus, der Flieger der Ankunft kommt rechts wieder herein und faltet sich in den Punkt hinter „Andersen.“.
  //   an: ein / aus · weg: Weg der Ankunft in Fensterhöhen vor der Sprungstelle (q 0 … 1, seite.js schleifeAnkunft) · frei: ab diesem Anteil von q gibt es Flieger und Faden (davor steht die Kopie noch
  //   zu tief, sein Eintritt läge unter dem Fenster) · punkte: Stützpunkte IN der Kopie (sie steigt mit ihr, kein Versatz wie im Breitbild: über die Kontaktwege, die oben aus dem Bild gehen, flöge er sonst
  //   samt Faden hinweg) als [Anteil des Raums rechts vom Punkt bis zum Fensterrand, dy in px bei 390 Breite (− = über dem Punkt), Tiefe]; Stützpunkt 0 liegt rechts außerhalb (aussen, px hinter dem
  //   Rand): er kommt von rechts oben neben „Jan-Erik“ herein, gleitet flach abwärts und faltet sich von rechts in den Punkt (links vom Punkt steht der Name, darunter die Unterzeile). Rechts vom Punkt
  //   bleiben bei 390 Breite nur rund 110 px: der erste Teil der Bahn liegt darum außerhalb des Fensters (Stützpunkt 1 knapp hinter dem Rand), im Bild fliegt er nur das letzte Stück, dafür ruhig
  //   (verlauf: bis zum Anteil .25 des Weges hinter frei außerhalb; ein erster Versuch mit dem ganzen Weg im Bild ließ ihn lange halb am Rand stehen, mit .4 war er nur rund 250 px Scrollweg im Bild). px: Länge des Fliegers in Anteilen der Fensterhöhe (wie der des Abflugs,
  //   FLIEGER.kon.raum.handy px .075); dicke: Strich wie die Linie am Handy (der Punkt nimmt die Größe des Punktes hinter „Andersen“, seite.js bauePfadHandy)
  handy: { an: true, weg: .8, frei: .1, start: 0, aussen: 120, punkte: [[1.15, -46, .04], [.62, -30, .03], [.27, -12, .015]], verlauf: [[0, 0], [.25, 1], [.55, 2], [.82, 3], [1, 4]], landen: .25, ein: [.8, .98], px: .07, dicke: 2.5 } };
// Ein Flieger (Erik, 26.11.2026: „das ist ein Timing-Fehler, es ist nur ein Flieger, es können ja nicht zwei zur selben Zeit sichtbar sein“; Befund: bei 1280 × 720 war der Flieger der Ankunft ab x .95 im Bild, der Kontakt-Flieger bis x 1,0:
// Überlappung rund .06 Fensterhöhen Scrollweg, bei 1920 × 1080 .09, bei 2560 × 1440 .24; bei 1024 × 768 und 1440 × 900 keine oder knapp keine): die Ankunft beginnt erst, wenn der Kontakt-Flieger ganz aus dem Fenster ist (seite.js
// schleifeFrei: Stand des Kontakt-Fliegers, flug3d.js fliegerKonRaum austritt, je Layout gerechnet), rückwärts ebenso (nur vom Scrollstand abhängig). Bis dahin gibt es weder Flieger noch Spur der Ankunft (sie stünde sonst schon
// rechts außerhalb). Der Scrollweg der Seite bleibt gleich (weg 1,35, Sprungstelle, Kopie); der Flug läuft in dem kürzeren Rest (je nach Fenster rund 1,1 bis 1,4 mal so schnell wie vorher: 1024 × 768 1,16, 1280 × 720 1,18, 1440 × 900 1,12, 1920 × 1080 1,17, 2560 × 1440 1,40). start = Anteil des Verlaufs (q), bei dem der
// Flug dann beginnt: bis dahin war der Flieger noch nicht im Fenster (er kam vorher von außerhalb des rechten Randes, bei 2560 × 1440 ab q .075), das Stück entfällt.
// Spur der Ankunft (Erik, 24.11.2026: „die Spur hängt als loses Stück in der Luft, kein Anschluss an die Spur aus Kontakt“): aussen = ein Punkt rechts außerhalb des Fensters ([dx hinter dem rechten Rand in
// Fensterhöhen, dy, Tiefe]) vor den punkten: die Spur kommt aus dem Bild herein und beginnt nie sichtbar mitten in der Luft (Stützpunkt 0, die übrigen rücken um eins: verlauf); ein = Fenster des Weges, in dem
// sich ihr Anfang zur Landung hin einzieht (er läuft dann an der Bahn auf den Flieger zu und endet in einer feinen Spitze, FLIEGER.glatt.spitze), vorher steht sie ganz von außerhalb des Bildes bis zum Heck
// ---------- Papierflieger (Erik, 20.11.2026: Migration, Shops, Kontakt; flieger3d.js) ----------
// Ein Faltmodul für alle drei Auftritte: ein Blatt faltet sich zum Pfeilflieger (Ecken auf die Mitte, Kanten noch einmal auf die Mitte, Mitte nach hinten, Flügel zurück), fliegt eine ruhige Bahn und
// entfaltet sich am Ziel wieder (Shops) oder taucht ein (Migration: in den Flachbildschirm) bzw. fliegt aus dem Bild (Kontakt). Papierfarben wie die Modelle, nie rot; er ersetzt nicht die Linie.
//   papier: Farbe der blanken Seite (wie Lieferschein und Karte), kante: Deckkraft der Haarkanten in Tinte
//   falt: kiel = Tiefe des Kiels (Anteil der halben Breite an der Hinterkante), Winkel der Falze in Grad (halb: Klappkarte zuklappen, ecke: Ecken auf die Mitte, kante: Kanten auf die Mitte,
//     fluegel: Flügel zurück, mitte: Hälften nach hinten; fluegel < mitte hebt die Flügelspitzen leicht), fenster = Anteile des Faltstands 0 … 1 je Schritt (mit halb rücken die übrigen hinter dessen Fenster)
//   bahn: neigung = Querneigung je Kursänderung, max = höchste Querneigung (rad), einschwenken = Anteil des Flugs, in dem er sich aus der Faltlage in die Bahn dreht, legen = ab welchem Faltstand er sich
//     in die wartende Lage legt (Shops), entfalten = Fenster des Entfaltens in der Landung
//   mig: Migration, Schritt transfer (ablauf.js MIG_PLAN, Ablauf unverändert): seite = Katalogseite (inhalt/migration.js BILDER.seiten), Anteile des Schritts: falten, flug; ein = letzter Anteil des Flugs,
//     in dem er in den Flachbildschirm eintaucht; heben = Abstand vor dem Röhrenmonitor beim Falten; bahn = Stützpunkte [Anteil zwischen Start und Ziel, + Höhe, + Tiefe zum Betrachter]; gross = Maßstab
//     auf dem Scheitel; lift = Abstand des Blatts vom Bildschirm
//   shop: Shops (Schritte heraus und anflug, ablauf.js SHOP_PLAN): falten = Anteile von heraus (der Lieferschein faltet sich vor der Halle, der Punkt läuft weiter), rast = wartende Lage vor der Halle
//     [dx ab XT, Höhe, dz ab der Lauflinie], flug und landen = Anteile von anflug (nach dem Hausbau: er fliegt zur Terrasse und entfaltet sich dort zum stehenden Lieferschein, dann kommt der Haken „geliefert“),
//     bahn = Stützpunkte [dx, dy, dz] relativ zum Lieferschein am Ziel (XB; er steigt vor der Halle steil auf, kommt über dem oberen Bildrand herein (nie quer über die Schiene der Linie links, 20.11.2026 Zusammenführung),
//     zieht vor dem Haus nach rechts, wendet in einem weiten Bogen und gleitet zurück vor die Terrasse), anflug = letzter Punkt vor der Landung, ebenso relativ
//   kon: Kontakt (Schritt abflug nach wege, ablauf.js KON_BZ.abflug): falten, flug = Anteile des Schritts (falten: die Karte klappt zu und faltet sich, flug: hinaus), heben = Weg beim Falten zum Betrachter,
//     z = Abstand des Blatts vor der Tafel, zDeck = Deckblatt in Tafelfarbe über der Karte des Faltmodells, bahn = Stützpunkte relativ zur gefalteten Lage (Welt), ende = letzter Punkt: oben rechts
//     aus dem Bild (Richtung Seitenanfang, Schleife zur Eröffnung: dort liegt der Punkt wieder hinter „Andersen“, EROEFFNUNG.flieger.start).
//     Ablauf im Schritt (Anteile x): bis falten[0] liegt der Flieger als Blatt still auf der Karte, sein Druck blendet in druck Anteilen ein, während das HTML der Karte ausblendet (seite.js ART.kon.txIv;
//     Blatt wie das echte angelehnt); im Fenster des Zuklappens (fliegerKonHalb) geht der rote Punkt der Seite (seite.js ART.kon.punktBei), ab dort trägt ihn die Kugel im Raum (flug3d.js fliegerKonRaum): sie
//     steht im Schlusspunkt, dem Ende der flachen Linie, die stehen bleibt. Nach dem Zuklappen faltet sich der Flieger an der Mitte des Falzes (dort treffen sich alle Falze) und hebt sich mit der Nase zum
//     Stützpunkt 1 der Bahn (raum.heben); der Ablauf von da an steht bei raum (vorwärts wie rückwärts alles am Scrollstand). linie wirkt nicht mehr. Das Blatt der echten Karte (modelle-kontakt.js) schließt
//     im selben Fenster von KON.blatt.offen auf 180°, der Flieger beginnt sein Zuklappen bei KON.blatt.offen; so wechselt nichts sichtbar.
export const FLIEGER = {
  papier: "#f6f8fe", kante: .5,
  falt: { kiel: .34, halb: 178.5, ecke: 178.6, kante: 177.6, fluegel: 74, mitte: 82,
    fenster: { halb: [0, .22], eL: [0, .2], eR: [.08, .28], kL: [.3, .48], kR: [.38, .56], mitte: [.6, .84], fluegel: [.72, .98] } },
  // legen .55 statt .8, shop.falten [.04, .6] statt [.06, .94] (Runde 4, 22.11.2026, Befund „der faltende Lieferschein steht als Dreieck auf der Spitze“): er legt sich schon während der
  // Mittelfalte in die wartende Lage, das hohe schmale Dreieck steht nicht mehr; nur Shops nutzt legen (plan.rast)
  // Runde 6 (22.11.2026, Befund „steht in heraus .15 … .35 noch als Dreieck“): legen 0, shop.falten [.04, .45]: er neigt sich vom ersten Falz an nach hinten und liegt, bevor die Mittelfalte ihn spitz macht;
  // dazu shop.heben [0, 1.2, −1.2] statt [0, .3, −.2] und rast z −.75 statt −.45: beim Kippen ragte eine Flügelspitze unter die rote Lauflinie
  bahn: { neigung: 9, max: .75, einschwenken: .4, legen: 0, entfalten: [.25, 1], steil: 1.2 },
  // Weiche Ausrichtung (24.11.2026, Erik: „das Drehen des Fliegers fühlt sich teils etwas abrupt an“; flieger3d.js weichSteil/mittel/flugbahn, flug3d.js flugTeile): Richtung und Querlage hängen nur an der
  // Bahn, nie an der Zeit (kein Nachziehen: vorwärts, rückwärts und bei Scrollsprüngen steht er an derselben Stelle gleich). richtung = halbes Fenster, über das die Flugrichtung als Sehne gemittelt
  // wird, in Längen des Fliegers; krumm = halbes Fenster der Krümmung (Querlage), roll = Schritt der Mittelung der Querlage (je 3 Schritte nach beiden Seiten, Dreiecksgewichte), beides ebenso
  // in Längen des Fliegers (die Querlage ändert sich also höchstens so schnell, wie die Bahn lang ist); steilWeich = Faktor auf die größte Neigung der Nase (steil, tanh statt hartem Anschlag);
  // (bruecke, die Länge, auf der die Spur aus der Bahn in den Kiel überging, ist seit 26.11.2026 entfallen: fester Faden, siehe unten);
  // spitze = so lang (in Fensterhöhen) läuft das freie Ende der Spur (Kontakt, nach dem Einzug der flachen Linie) in eine feine Spitze aus, statt als abgeschnittener Stumpf zu enden;
  // gerade = so lang (Fensterhöhen) ist dieses Ende zur Sehne gestreckt, damit es nicht mitten in der Ecke am Schlusspunkt endet (kleiner Haken in der Luft)
  // Drehungen am Rand der Flüge (24.11.2026): einschwenken .4 statt .16 (Migration, Shops: der Flieger dreht sich aus der Faltlage in die Bahn über 40 % des Flugs statt über 16 %: vorher rund 100° in
  // 80 px Scrollweg) und shop.flug/landen bis .6 statt .78 (die Landung dreht ihn aus der Bahn in das stehende Blatt, vorher in rund 150 px; jetzt gut ein Drittel länger, die Bahn davor etwas kürzer)
  glatt: { richtung: .55, krumm: .4, roll: .3, steilWeich: 1.3, spitze: .09, mitte: [.5, 1], punkt: [0, .3] },
  // Spur endet am Heck (24.11.2026, Erik: „kein Haken, kein Knick, auf dem Flieger keine rote Linie, der Punkt nur bei der Landung“; flug3d.js anhaengen); die Spur endet im Heck, der Flieger deckt nichts ab.
  // Fester Faden (26.11.2026, Erik: „wenn die Linie zum Faden wird, verformt sich der Faden, nachdem der Flieger da lang gefahren ist, also der wird quasi mitgezogen. Das soll auf keinen Fall der Fall sein, also der Faden ist
  // ebenso fest wie die Linie und verformt sich nicht hinter dem Flieger noch“): vorher bog anhaengen das Ende des Fadens über die letzten 1,5 Längen des Fliegers (glatt.bruecke) auf Heck und Rumpfachse, die Biegung
  // wanderte mit dem Flieger und löste sich hinter ihm wieder auf (im Kontakt-Abflug bis rund 30 px, in der Eröffnung rund 1 px, bei der Ankunft zusätzlich eine Verschiebung je Abstand zur Kamera statt je Tiefe, bis rund 26 px).
  // Jetzt ist der Faden das Anfangsstück der festen Bahn bis zum Heck, der Flieger sitzt mit dem Heck auf ihr (Kontakt seit 26.11.2026 ebenso, ab dem Abheben); nichts hinter ihm bewegt sich.
  // mitte = [Kontakt, Eröffnung und Ankunft]: auf diesen Anteil seiner Länge hinter der Nase richtet er sich nach der Bahn (nicht nach der Nase, das war die Richtung der Bahn voraus: er zeigte
  // in der Kurve schräg nach außen bzw. unten, während die Spur flach von hinten kam). Kontakt: Mitte des Rumpfes (vor dem Abheben sitzt die Nase der Karte auf der Bahn, ab dem Abheben das Heck, wie in Eröffnung und
  // Ankunft: das Heck selbst liegt auf der Bahn, flug3d.js lage heck; die Ausrichtung bleibt beim Kontakt an der Mitte des Rumpfes); punkt = Faltstand [von, bis], in dem die rote Kugel schrumpft (beim Falten zum Flieger fort, beim Zurückfalten zum Punkt wieder da); spitze = Länge (Fensterhöhen) der feinen Spitze am
  // freien Ende der Ankunft (nur beim Einziehen vor der Landung)
  // Runde 9 (23.11.2026, Erik: „solang die linie fliegt darf sie modelle schneiden als flieger … überall wo der flieger vorkommt damit der richtig sinn macht und cool aussieht“): stärkere Querneigung
  // (neigung 9 statt 7, max .75 statt .5); mig: er steigt rechts zwischen den Geräten auf, legt sich in die Kurve und taucht von oben in den Flachbildschirm (vorher fast waagerecht auf Augenhöhe, im
  // Bild nur als Kante zu sehen); shop: gleitet zuletzt von oben auf den Lieferschein zu statt waagerecht; kon: Steigkurve zum Betrachter und hinaus statt gerader Schräge
  // flug bis .64 statt 1 (Feinschliff 20.11.2026: die zuletzt fliegenden Stücke, Leiste und Zeile Blau, verdeckten den Flieger beim Eintauchen; jetzt taucht er ein, während sie noch vor dem Röhrenmonitor sind)
  // 26.11.2026 (Erik: Flugbahnen organisch, nicht gerade und dann eine enge Kehre): bahn mit fünf Zwischenpunkten, der Scheitel liegt früher und flacher (engster Radius im Bild 91 statt 43 px bei 1440 × 900; docs/wiki/gesamtfassung.md „Flugbahnen organisch“)
  mig: { seite: 46, falten: [0, .22], flug: [.24, .66], ein: .14, heben: .9, lift: .035, gross: 1.3,
    bahn: [[.3, .55, 2.0], [.48, 1.4, 2.4], [.66, 1.95, 2.0], [.82, 1.9, 1.3], [.94, 1.2, .7]],
    // Handy (30.11.2026, flieger3d.js fliegerMigration o.handy): eigene Bahn und kaum Vergrößerung
    handy: { gross: 1.05, bahn: [[.25, 1.16, 1.9], [.45, 1.73, 2.15], [.62, 1.91, 2.06], [.78, 1.51, 1.6], [.92, .69, .68]] } },
  // Runde 6 (22.11.2026, Befund „der Flieger kommt im anflug vom linken Fensterrand, die Schiene läuft quer über ihn“): seit Runde 4 (Terrassen-Ausschnitt 1,0 weiter links, Haus 3 weiter
  // rechts) lag bahn[0] (vorher [−6, 7, .2]) im Bild links der Schiene. Jetzt steigt er hoch und nach hinten ([−1,5, 15, −3,5]: rechts der Schiene weit über dem oberen Bildrand, er kreuzt
  // die Schiene nur außerhalb des Bildes, auch bei 2560) und kommt fast senkrecht von oben herein ([2,2, 6,4, −.2]). flug [−.9, .78] statt [0, .78]: der unsichtbare Steigflug beginnt schon
  // im Hausbau (die Halle ist dann aus dem Bild), so ist er im anflug ab rund .25 … .3 im Bild statt erst ab .55 (vorher stand die erste Hälfte von anflug still)
  // Reparatur R3 (M3, 23.11.2026, Befund „Punkt allein auf weißem Papier während kamera-terrasse und haus-bau, der Flieger ist aus dem Bild“): er begleitet den Punkt. flug [−3,25, .78]: der Flug
  // beginnt gleich nach dem Falten (heraus .5), er fliegt vor den Hallen nach rechts los, reist in der Kamerafahrt in Sichtweite des Punktes mit (nie über die Schiene, die ist dann längst links
  // hinaus), zieht während des Hausbaus eine weite Runde über der Terrassenfläche vor dem Haus (links der Textspalte), gleitet im anflug zurück und landet wie bisher vor der Terrasse.
  // Stützpunkte relativ zum Ziel: vor den Hallen, auf halber Fahrt, über der Terrasse links hinten, rechts hinten, rechts vorn, Mitte vorn, ein letzter Steigbogen vor dem Gleitflug.
  // Weiche Bahn (25.11.2026, Erik: „durchgehend organische, weiche Fluglinie ohne feine Knicke“): letzter Stützpunkt [2,2, 1,6, 1,6] statt [2,23, 1,71, −1,08]; die Bahn lief von hinten (z −1,08) vor
  // den Anflugpunkt (z +1) und kehrte zum Ziel zurück, eine enge Kehre kurz vor der Landung. Jetzt kommt der Steigbogen vorn heraus und gleitet aus derselben Richtung an, in die er landet.
  // 26.11.2026: acht Zwischenpunkte, die Kehre über der Terrasse ist runder und weiter ausgeholt (engster Radius im Bild 138 statt 90 px bei 1440 × 900)
  shop: { falten: [.04, .45], rast: [0, .02, -.75], flug: [-3.25, .6], landen: [.6, 1], heben: [0, 1.2, -1.2],
    bahn: [[-11.57, .51, .72], [-5.57, 1.11, .42], [-.6, 1.0, -.9], [3.2, 1.3, -2.3], [5.7, 1.25, -2.4], [7.3, 1.0, -.9], [7.2, .85, 1.2], [5.7, .7, 2.5], [3.3, 1.0, 2.4]], anflug: [1.0, 1.1, 1.0],
    // Handy (30.11.2026, Erik: „Überall wie am Desktop“; flieger3d.js fliegerShops, Feld 346 px breit, Hochformat): er faltet sich dort, wo der Lieferschein am Handy steht (lageShop SN, hinter der mittleren
    // Halle; die Anteile falten und flug laufen in heraus bzw. anflug wie am Desktop, nur anders gelegt: falten füllt heraus (handy.anteil.heraus, sonst nur rund 85 px Scrollweg), flug beginnt (in Anteilen von anflug, −2,75 = Ende von heraus) am Ende von
    // heraus mit der Kamerafahrt zur Terrasse (kamera-terrasse, haus-bau: er kreist während des Hausbaus über der Terrasse) und endet in anflug, dann entfaltet er sich vor der Terrasse (landen); rast = wartende
    // Lage ab SN [dx, Höhe, dz], bahn = Stützpunkte relativ zum Lieferschein am Ziel XB (Welt: Halle x 11 … 17, Terrasse x 20,6 … 25,8, eine Einheit sind im Feld rund 55 px), anflug wie am Desktop von rechts vorn
    handy: { falten: [.04, .95], flug: [-2.75, .5], landen: [.5, 1], heben: [0, .3, .3], rast: [.5, 1.2, 0],
      bahn: [[-3.34, .5, -3.6], [-1.14, .75, -3.0], [1.06, 1.0, -2.3], [3.66, .95, -1.9], [5.46, .7, -1.3], [4.26, .45, -.6], [2.46, .3, -.2]], anflug: [1.2, .8, .1] } },
  // flug bis 1.6 (Feinschliff 20.11.2026): der Flieger war bei rund 80 % des Schritts oben aus dem Bild, danach lief der Scrollweg leer. Der Flug ist auf den Schritt gerechnet, als ginge er
  // darüber hinaus: am Ende des Schritts ist er bei knapp der Hälfte der Bahn, also gerade hinter dem oberen Rand (1440 × 900, Sichtprüfung: die Nase verlässt das Bild bei rund 95 %),
  // der Rest der Bahn liegt außerhalb und wird nie gezeigt
  // Polish P5 (23.11.2026, Plan A9: beim Zuklappen lag der Flieger als großer flacher Umriss auf der Tafel): heben [0, .3, 1.6] statt [0, 0, .7] – er löst sich beim Falten deutlich von der Tafel;
  // lage: nach dem Zuklappen (Anteile fenster des Faltstands) dreht er sich aus der Ebene der Tafel in Flugrichtung: roll Grad um seine Längsachse (die Flügel kommen in die Waagerechte, man sieht
  // ihn von schräg oben), gier Grad um die Senkrechte (die Nase zeigt nach rechts vorn, zum Betrachter); bahn[0] [1.3, .6, 2.2] statt [1.0, .2, 1.8], bahn[1] höher: er schwenkt aus dieser Lage
  // nach rechts vorn ein und steigt gleich (flieger3d.js fliegerKontakt)
  // Polish R2 (Restpunkt „am Ende des Faltens noch flacher Umriss“): lage.fenster [.3, 1] → [.12, .72]: er dreht sich schon während des Faltens aus der Tafel, am Ende des Faltens steht er in Perspektive
  // Loop-Flug (24.11.2026, Erik: „ein toller Loop zur Eröffnung mit demselben flüssigen Flugverhalten und Stil“): falten [.04, .34] statt [.06, .5] (der Schritt abflug ist doppelt so lang, KON.anteil),
  // druck .03; der Flug selbst steht in raum (flug3d.js fliegerKonRaum), flug, heben, start, bahn und ende gelten nur noch ohne ihn (auftritt)
  // Flieger 24 (24.11.2026, Erik: „grafikfehler, und das Drehen des Fliegers fühlt sich teils etwas abrupt an“): kon.lage roll −32 statt −60, gier 0 statt −34 (die Nase drehte zum Betrachter, das Heck schwang so hinter die Tafel: der Flieger schnitt sie, daher die zerfaserten Kanten; dazu raum.abstand: der tiefste Punkt des Fliegers bleibt so weit vor der Tafel) und raum.lage.zeigen 1,1 statt .45: die Tafel
  // steht frontal und die Kamera in Höhe der Tafel, mit Flügeln in der Waagerechten (roll −60) und der Eröffnungs-Querlage (zeigen .45) sah man den Flieger beim Zuklappen und Abheben nur als dünnen
  // Strich mit zerfaserten Kanten; jetzt zeigen die Flügel der Kamera immer rund die Hälfte ihrer Fläche (alle Lagen dazwischen, auch die Mischung des Schwenkens, bleiben in diesem Kegel).
  // raum.lage.direkt: Flügeloberseite als Vektor statt als Winkel gegen die Waagerechte (flug3d.js obenBei): die Schleife in der Bildebene führt durch den senkrechten Flug, dort hatte der Winkel
  // keine Bezugsachse und der Flieger drehte beim Wechsel von rechts nach links in wenigen Pixeln um fast 180° (Drehaudit, 1440 × 900, je rund 20 px Scrollweg: Kontakt vorher bis 22°, jetzt höchstens 5°; Eröffnung vorher 110° und 73° in einem Schritt, jetzt höchstens 13°; Migration 31° → 12°). raum.abstand: tiefster Punkt des Fliegers mindestens so weit vor der Tafel.
  // Die Spur beginnt im Schlusspunkt (die flache Linie bleibt stehen und läuft in sie hinein, kein loses Ende), endet am Heck des Fliegers (flug3d.js anhaengen; FLIEGER.glatt) und bleibt, wenn er oben aus dem Bild
  // ist, bis zum Ende der Bahn stehen; der rote Punkt steht im Schlusspunkt (Ende der flachen Linie), an der Nase des fliegenden Fliegers sitzt keiner (glatt.punkt gilt für Eröffnung und Ankunft).
  kon: { falten: [.04, .34], flug: [.5, 1.6], heben: [0, .3, 1.6], z: .02, zDeck: .012, druck: .03, linie: [.06, .5], lage: { roll: -32, gier: 0, fenster: [.12, .72] },
    // start: Richtung am Anfang der Bahn (vorher fest .6, .1, .8: er tauchte zum Betrachter hin nach unten ab); schatten (Polish P5): Schatten auf der Tafel – a Deckkraft, ein Anteil des Schritts
    // zum Einblenden nach dem Zuklappen, aus [von, bis] Anteile (fort vor dem Abbau KON.abbau.von), weg Höhe über der Tafel, bei der er verschwunden ist, versatz [x, y] je Einheit Höhe, weich Zugabe je Einheit Höhe, gross Maßstab auf den Umriss
    start: [.8, .35, .5], schatten: { a: .3, ein: .1, aus: [.16, .26], weg: 3.5, versatz: [.28, -.36], weich: .18, gross: .85 },
    bahn: [[1.3, .6, 2.2], [2.6, 1.2, 3.0], [4.0, 2.8, 2.8], [4.6, 5.4, 1.8]], ende: [5.0, 9.0, .8],
    // raum (Loop-Flug, flug3d.js fliegerKonRaum): Flug wie in der Eröffnung (EROEFFNUNG.flieger.raum: Querneigung, Neigung, Kugel, Dicke des Schlauchs; lage überstimmt einzelne Werte).
    // 26.11.2026 (Erik zum Übergang von der Linie zum Flieger: „Ich möchte, dass der Flieger nicht über die Tafel läuft … die Linie zeigt dann keinen Punkt, der Flieger müsste über der Linie liegen an der
    //   Stelle und einen Punkt zeigen … wenn er losfliegt, bewegt sich die Linie ja immer noch irgendwie auf der Tafel, das ist Quatsch. Der Flieger fliegt nach vorne los in den Raum rein und zieht in
    //   Richtung des Users nach rechts einen weiten Bogen … und dann fliegt er oben raus“; Faden „wie bei der Eröffnung“). Vorher (3ea648a) lag die Bahn im Falz senkrecht hoch über die Karte und ging erst
    //   dann in die Tiefe, nach hinten (z bis −9), der Punkt glitt vom Schlusspunkt an die Nase der Karte (den Falz): die Linie endete im Stummel ohne Punkt, der Flieger lag daneben, der Schlauch lief
    //   im Bild in Stufen über die Tafel. Jetzt: die flache Linie bleibt stehen und endet im Punkt (dem Schlusspunkt, er bleibt). Der Flieger faltet sich auf der Karte, hebt sich dann zum Betrachter und
    //   steht in der Luft über dem Linienende: Nase auf dem Kamerastrahl durch den Schlusspunkt (im Bild Linienende, Punkt und Nase in einem Bildpunkt), Heck im Schlusspunkt, er blickt zum Betrachter.
    //   Von dort fliegt er nach vorn auf den Betrachter zu und zieht Eriks Linie (26.11.2026, Erik: „immernoch falsch, mehr wie meine eingezeichnete lini, schwung nach vorn auf den leser zu während nach rechts fliegen“;
    //   seine Skizze: vom Punkt aus ein langer flacher Bogen nach rechts unten, quer über den unteren Teil der Tafel, in der Lücke zwischen der Zeile LinkedIn und der Ortszeile, bis an die rechte Tafelkante, dort
    //   hinauf, außerhalb der Tafel steil und dann nach rechts oben aus dem Bild; die Wackler seiner Linie sind geglättet). Im Raum: + z zum Betrachter bis rund 6,4 (Schlusspunkt .1), im Bild sinkt er dabei leicht
    //   (bei 1280 × 720 bis y 464, die Kontaktwege enden bei 418, die Hilfslinie der Ortszeile liegt bei 485), engster Radius der Linie im Bild 142 px bei 1280 × 720 (186 bei 1440, 216 bei 1920). Vorher (f6eca76) stieg er
    //   durch den Streifen zwischen Überschrift und Kontaktwegen hinauf. Die Kontaktwege kehren erst zurück, wenn der Flieger rechts an ihnen vorbei ist (KON.aushang von .8).
    //   Der Schlauch beginnt im Schlusspunkt; seine erste Strecke läuft auf dem Kamerastrahl (im Bild ein Punkt), er liegt nie flach über der Tafel.
    //   hoch = Länge der ersten Strecke (Schlusspunkt → Nase in der Luft) in Längen des Fliegers beim Stehen (1: das Heck liegt im Schlusspunkt), heben = Fenster in x, in dem sich die Nase von der Karte
    //   (Mitte des Falzes) zum Stützpunkt 1 hebt (der Punkt läuft dabei auf dem Kamerastrahl mit), schwenk = Fenster in x, in dem er sich aus der Lage des Faltens in die des Fluges dreht;
    //   welt = Stützpunkte nach der Nase IM RAUM der Szene als Abstände [x, y, z] vom Schlusspunkt in Welteinheiten (Tafel: Vorderseite bei z 0, Falz bei x 0, + z zum Betrachter, eine Einheit sind rund 90 px
    //   bei 1280 × 720). verlauf = [x im Schritt abflug, Stützpunkt] (0 Schlusspunkt, 1 Nase in der Luft, 2 … welt; x über 1: die Bühne löst sich, er fliegt weiter), ende = bis dahin gibt es den Flieger
    //   (danach bleibt der Schlauch bis zum Ende der Bahn). Die flache Linie bleibt stehen (kein Einzug).
    //   druckAus = Fenster, in dem der Druck der Karte geht (dasselbe blanke Papier wie in der Eröffnung); px = Länge im Bild (Fensterhöhen), solange die Eröffnung ihre noch nicht gerechnet hat;
    //   vor = Schlusspunkt und Schlauch liegen so weit vor der Karte; abstand = tiefster Punkt des Fliegers mindestens so weit vor der Tafel; stuecke = Teilung des Schlauchs
    raum: { hoch: 1, weiter: 1.33, heben: [.2, .4], schwenk: [.24, .42],
      welt: [[0.31, 0.6, 3.07], [0.46, 0.61, 3.3], [0.67, 0.63, 3.66], [0.88, 0.65, 4], [1.09, 0.67, 4.32], [1.29, 0.7, 4.62], [1.49, 0.73, 4.9], [1.7, 0.76, 5.19], [1.91, 0.8, 5.46], [2.11, 0.83, 5.7], [2.31, 0.86, 5.9], [2.51, 0.89, 6.06], [2.7, 0.92, 6.2], [2.88, 0.95, 6.3], [3.07, 0.98, 6.37], [3.25, 1.01, 6.4], [3.49, 1.07, 6.4], [3.71, 1.15, 6.4], [3.95, 1.26, 6.3], [4.18, 1.39, 6.1], [4.37, 1.55, 5.91], [4.53, 1.73, 5.7], [4.63, 1.94, 5.49], [4.71, 2.16, 5.3], [4.75, 2.38, 5.14], [4.79, 2.62, 5], [4.84, 2.86, 4.89], [4.9, 3.09, 4.8], [5.01, 3.32, 4.69], [5.15, 3.54, 4.6], [5.32, 3.75, 4.54], [5.51, 3.95, 4.5], [5.66, 4.08, 4.47], [5.82, 4.2, 4.43], [5.98, 4.32, 4.4], [6.15, 4.45, 4.37], [6.32, 4.57, 4.33], [6.5, 4.7, 4.3], [6.73, 4.84, 4.25], [6.98, 4.99, 4.2], [7.22, 5.14, 4.15], [7.46, 5.28, 4.1]],
      verlauf: [[0.42, 1], [0.444, 2], [0.479, 3], [0.494, 4], [0.513, 5], [0.532, 6], [0.55, 7], [0.567, 8], [0.584, 9], [0.601, 10], [0.617, 11], [0.632, 12], [0.646, 13], [0.658, 14], [0.669, 15], [0.679, 16], [0.688, 17], [0.696, 18], [0.707, 19], [0.718, 20], [0.73, 21], [0.745, 22], [0.759, 23], [0.774, 24], [0.789, 25], [0.803, 26], [0.816, 27], [0.83, 28], [0.842, 29], [0.854, 30], [0.867, 31], [0.88, 32], [0.892, 33], [0.905, 34], [0.915, 35], [0.924, 36], [0.934, 37], [0.944, 38], [0.954, 39], [0.965, 40], [0.978, 41], [0.992, 42], [1.005, 43], [1.019, 44]], ende: 1.1,
      druckAus: [.18, .38], px: .14, vor: .08, abstand: .05, stuecke: 360, lage: { zeigen: 1.6, rollen: .08, kippen: .7, direkt: true },
      // Flieger beim Steigen (24.11.2026, Erik: „recht steil und eher von der Kante zu sehen – flacher, mit etwas Schräglage, die Flügel von oben“): lage.zeigen 1,6 statt 1,1 (Flügeloberseite stärker zum Betrachter), rollen .08 statt .15 (weniger Querlage in der Bildebene,
      // die zeigte die Flügel von der Kante), kippen .7 (flug3d.js lage: die Nase neigt sich mit dem Quadrat der Steigung um bis zu atan(.7) zum Betrachter, er steht flacher im Bild)
      // Reparaturrunde 5 (S7): gross = [beim Falten, beim Austritt] mal die Größe des Fliegers der Eröffnung (vorher 1: vor der großen Tafel winzig); schrumpf = Fenster in x, in dem er auf dem
      // Weg nach oben vom einen zum anderen schrumpft (er fliegt weg); 26.11.2026 (Eriks Linie): [1.8, .92] und [.5, .95]: er kommt auf den Betrachter zu und wird im Bild größer (bei 1280 × 720 bis rund 225 px
      // lang an der rechten Tafelkante, Nase-bis-Heck), in der Szene schrumpft er dabei schon; beim Austritt oben rechts ist er im Bild so groß wie der Flieger der Wiederkehr beim Eintritt in die Schleife
      // (SCHLEIFE.flug.punkte[0], Tiefe .12 vor dem Tisch: 1,14 mal die Länge der Eröffnung; gemessen 1,3 mal bei 1280, 1440 und 1920, gleiches Maß für Länge von Nase bis zur fernsten Ecke)
      gross: [1.8, .92], schrumpf: [.5, .95] } }
};
// Handy (30.11.2026, Erik: „Überall wie am Desktop“; flug3d.js fliegerKonRaum mit o.handy): derselbe Flug aus dem Schlusspunkt (Schlauch, Kugel, Querneigung), gerechnet fürs Feld (Format n, rund 346 × 220 px):
//   welt = die Bahn des Breitbilds, in Welteinheiten (eine Einheit sind im Feld rund 37 px, im Breitbild 90) in x und y flacher gedrückt (x * wx, y * wy, z * wz): sie verlässt das Feld rechts am Fensterrand statt
//   oben mitten im Weißen (dort schneidet die Schere des Feldes, ein Faden oder Flieger endete abgeschnitten im Bild); verlauf = Stand im Schritt abflug je Stützpunkt, der Flug endet bei ende (der Schritt hat am Handy
//   kein „löst sich“ hinter x 1: die Zeiten hinter .42 sind auf [.42, ende] gestaucht); px = Länge des Fliegers im Bild in Anteilen der Bühnenhöhe (die Eröffnung hat am Handy keinen Flieger: ohne px fiele er auf
//   .14 Fensterhöhen zurück, fast so hoch wie das Feld); lage: dicke (Strich der Linie 2,5 px) und punkt (Radius des Punktes) in px
// Prüfrunde Handy 01.12.2026 (M5): px .075 → .1 (mitten im Flug stand bei 390 × 844 nur ein „V“ von rund 40 px auf der großen Tafel)
const KON_RAUM = FLIEGER.kon.raum, KON_H = { wx: 1, wy: .55, wz: .8, ende: .97, px: .1 };
KON_RAUM.handy = {
  welt: KON_RAUM.welt.map(([x, y, z]) => [+(x * KON_H.wx).toFixed(2), +(y * KON_H.wy).toFixed(2), +(z * KON_H.wz).toFixed(2)]),
  verlauf: KON_RAUM.verlauf.map(([x, k]) => [+(.42 + (x - .42) * (KON_H.ende - .42) / (KON_RAUM.ende - .42 - .08)).toFixed(4), k]),
  ende: KON_H.ende, px: KON_H.px, lage: { ...KON_RAUM.lage, dicke: 2.5, punkt: 2.5 }
};
// Kontakt: Fenster [von, bis] des Zuklappens der Karte in Anteilen des Schritts abflug (erstes Faltfenster halb innerhalb von kon.falten). Darin schließt das echte Blatt (modelle-kontakt.js),
// geht der rote Punkt der Seite (seite.js ART.kon.punktBei: ab hier trägt ihn die Kugel im Raum, flug3d.js fliegerKonRaum) und gehen Schein und Keil der Karte (flieger3d.js fliegerKontakt).
export const fliegerKonHalb = () => { const M = FLIEGER.kon, h = FLIEGER.falt.fenster.halb[1]; return [M.falten[0], M.falten[0] + (M.falten[1] - M.falten[0]) * h]; };
