// Steuerung der Gesamtfassung. Kein Build. Alle Szenen sind stehende Bilder, deren Ablauf am Scrollen hängt (Erik, 20.11.2026: „Alle wie Migration“; „es bleibt stehen und wird animiert obwohl ich weiter scrolle, sticky“):
// die Bühne klebt (sticky) für lage.js <Szene>.strecke Bildschirmhöhen im Fenster, die Seite scrollt nativ (Lenis glättet nur das Mausrad), und der Scrollstand yS treibt Modelle, Linie, Punkt und Texte
// stufenlos an, vorwärts wie rückwärts. Keine Haltepunkte, keine Schritte, keine Mindestdauer, kein Tempolimit; kein Eingriff in Rad, Touch oder Tasten (schritte.js ist stillgelegt und wird nicht geladen).
// Danach löst sich das Bild und scrollt mit dem Rest weg.
// Grundlage (Erik, 20.11.2026; für alle Szenen-Helfer):
//  - Spalte: Die Seite ist höchstens lage.js SEITE.breite px breit und steht darüber mittig (stil.css --vb, --rand); das Papier läuft links und rechts weiter. messen() setzt V.x0 / V.x1 (Spaltenränder in
//    Seitenpixeln; bis zur Höchstbreite 0 und Fensterbreite). Ausschnitte der Modelle enden rechts an V.x1 (nie an M.BW, der Bühnenbreite), die Schiene V.sL liegt links neben dem Text, der Ausgang
//    V.exitX spiegelbildlich dazu; die Spitze der Linie (imBild, spitzeRand) bleibt am Ausschnitt bzw. in der Spalte. Bühne, Canvas und SVG bleiben fensterbreit (alle Koordinaten sind Seitenpixel).
//  - Bildband (Feinschliff 20.11.2026): In hohen Fenstern (16:9, 2560 × 1440) hängen die Modelle in der Breite an der Spalte, die Bühne aber an der Fensterhöhe; damit über und unter den Modellen nicht
//    ein Drittel Papier bleibt, rechnen alle Bühnen ihre Ausschnitte und Texthöhen auf ein Band von höchstens Spaltenbreite · lage.js SEITE.band px, mittig in der Bühne (messen: M.by0, M.bH; bandY(h, a)
//    statt M.bh · a). Bei 1440 × 900 ist das Band die ganze Bühne. Texte der Halte: lage.js *.halte oben (Oberkante) oder mitte (Mitte des Blocks) als Anteil des Bands, messen setzt --oben in px.
//  - Sektionsstart ohne Halt: Die Abschnitte vor der ersten Fahrt (der Aufbau des ersten Modells, ablauf.js *_PLAN; anlaufN) laufen auf den letzten lage.js ANLAUF.weg Fensterhöhen VOR dem Anschlag der
//    Bühne, während die Sektion von unten ins Bild scrollt (a < gTop). Rastet die Bühne ein, steht das Modell, und die erste Fahrt (vorspann, lauf, an-monitor …) beginnt bei gTop: die Linie dockt nie an
//    einem halb gebauten Modell an. Die Sticky-Länge (--gang) enthält den Anlauf nicht mehr. Wer eine Szene baut: erster Abschnitt eine Animation (Aufbau), danach die Fahrt in das Modell; mehr ist nicht nötig.
//  - Andocken (Tron im Bild): Die Linie in einer Bühne besteht aus Waagerechten, Senkrechten und Viertelkreisen (LINIE.radius bzw. der an weg()/linie() übergebene Radius). Szenen mit einem Weg im Raum
//    (mig, shop, sst, bet) bauen ihn über buehne3d.js tron2d aus dem projizierten Raumweg; Szenen mit festem Bild (nw, ges, wer, zus, kon) direkt mit ecken(). Je Gerät EIN Knoten: wo die Linie in ein
//    Gerät geht und wieder herauskommt, kommt sie aus demselben Knoten (tron2d o.start), außer Ein- und Ausstieg liegen weit auseinander (Migration, Portal). Genau ein Punkt, immer auf der Linie.
// Aufgaben:
//  1. Messen: Lage der Abschnitte, Höhe der Gänge (messen(): jeder Abschnitt des Ablaufs, ablauf.js *_PLAN, bekommt am Scrollweg seinen Anteil: strecke · anteil / Summe der Anteile, lage.js), je Abschnitt a … e im Scrollstand.
//  2. EINE rote Linie durch die ganze Seite, zusammengesetzt aus Strecken, die nacheinander gezeichnet werden (Liste STR, Reihenfolge = Reihenfolge auf der Seite):
//     Flug (Tron: Punkt des Namens → Flieger waagerecht nach rechts, rechts neben dem Schreibtisch hinunter, vorn unter seinen Füßen quer nach links, an der Schiene links hinunter; auf der Höhe der
//     ersten Zeile des Kernsatzes hat er sich in den Punkt gefaltet, die Schiene läuft links neben dem Kernsatz weiter zur ersten Bühne),
//     dann je Bühne ihre Strecken (in der Bühne, SVG .b-faden) und danach ein Verbinder in der Seite (SVG .faden): aus dem Ausgang der Bühne hinunter, quer über den Vorlauf
//     der nächsten Bühne, an deren Schiene hinunter. Die Linie endet in der letzten Bühne (Kontakt, ART.kon.ende: im Schlusspunkt hinter „geht“; Erik 20.11.2026), danach kein Verbinder.
//     Loop-Flug (24.11.2026, Übergang 26.11.2026): im Schritt abflug der Kontaktbühne faltet sich die Karte zum selben Papierflieger wie in der Eröffnung und hebt sich zum Betrachter: er steht über dem Linienende,
//     die Nase mit der roten Kugel im Bildpunkt des Schlusspunkts (die flache Linie bleibt stehen und endet im Punkt), und fliegt von dort auf den Betrachter zu; er zieht die Linie als roten Schlauch im Raum
//     mit (er beginnt im Schlusspunkt) in einem weiten Bogen nach rechts und oben hinaus
//     (ART.kon vorher/punktBei, flug3d.js fliegerKonRaum); die leere Tafel legt sich zurück ins Papier (lage.js KON.abbau). In der Kopie des Seitenkopfs unter Kontakt gleitet er von rechts auf den
//     Namen zu und faltet sich hinter „Andersen“ in den Punkt (flug3d.js fliegerRaum, Ankunft; zeichne3d), dann springt die Schleife an den Anfang (ein Kreis: Punkt → Flieger → Kontakt → Flieger → Punkt).
//     Handy: die Linie endet in der Karte im Schlusspunkt hinter „geht.“ (konBauen/konZeichnen), der Flieger fliegt rechts hinaus; seit 01.12.2026 auch dort die Schleife (lage.js SCHLEIFE.handy:
//     Kopie des ersten Fensters, der Flieger kommt in ihr rechts herein und faltet sich in den Punkt hinter „Andersen.“, Sprung nach dem Loslassen, Station schleife).
//     (Ohne ende liefe sie wie früher in den Punkt hinter dem Namen im Schluss .schluss .ziel bzw. bis ans Seitenende, lage.js LINIE.anschluss.)
//     Linie, 3D-Szenen und Texte lesen im selben Bild denselben Scrollstand yS (= scrollY); genau ein Punkt (auf der letzten begonnenen Strecke; im Gerät ist er der Zeiger im Bildschirm), der Flieger nur im Flug.
//     Abschnitte (ablauf.js *_PLAN): Fahrt (nur der Punkt fährt), Animation (ein Modell, eine Kamerafahrt; der Punkt steht), Halt (nichts bewegt sich). zeit() der Arten rechnet aus den Abschnitten Zeit bzw. Bauzustand,
//     strecken() die Marken des Punktes (marken()), textFenster() den Text. Die Fahrt ausgang endet an der Ecke des Ausgangs (eckLaenge()), hinunter läuft der Punkt dann mit der Seite.
//  3. Texte der Bühnen stehen an ihrem Platz und wechseln am Scrollweg (textStetig, lage.js *.rampe Bildschirmhöhen: erst blendet der alte aus, dann der neue ein; --an statt Zeitübergang). Während einer Kamerafahrt ohne
//     Text (ablauf.js tx: null) steht keiner. Die Verbinder der Seite ziehen an den Bühnengrenzen mit der Sticky-Lage mit (ziehen()), damit die Linie keine Lücke hat.
//  4. 3D: buehne3d.js (und damit three.js und die Bilder) wird nach dem Auftakt der Linie geladen (zuerst der Schreibtisch der Eröffnung, ER), die Szenen erst, wenn ihr Abschnitt naht; je Szene ein eigener Bau, nacheinander.
//     Eröffnung (ER, lage.js EROEFFNUNG): der Tisch baut sich nach dem Laden in einigen Sekunden an (Skizze, die einzige Zeit); der Rest baut sich am Scrollstand, während das Feld .kopf sticky steht (EROEFFNUNG.aufbau.plan)
//     (EROEFFNUNG.halt.strecke Bildschirmhöhen), und der Tisch dreht sich dabei von schräg oben fast frontal (Pseudokamera: das Modell dreht sich, der Ausschnitt rückt mit, EROEFFNUNG.kamera.annaeherung);
//     der Punkt faltet sich zum Papierflieger, der im Raum des Tisches fliegt und die Linie als roten Schlauch zieht (EROEFFNUNG.flieger, erFlug, flug3d.js; Anker der Nahtstellen in bauePfad),
//     nach dem Lösen landet er in einem weiten Bogen links neben dem Kernsatz auf der Schiene und faltet sich in den Punkt. Breitbild: das Feld .kopf ist eine
//     Fensterhöhe, messen() setzt den Ausschnitt des Tisches (ER.M.region) und die Bahn des Fliegers (ER.M.bahn) aus Unterzeile, Spalte und EROEFFNUNG.buehne / .flieger.
//     Schnittstelle für den Loop am Seitenende (EROEFFNUNG noch einmal im Startzustand): erBei(p) = Zustand { b, u } bei Fortschritt p des stehenden Bildes, erStart() = erBei(0)
//     (zeichnen mit ER.szene.zeichne(erStart(), lage)); Flieger: Startlage = Mitte von lage.js EROEFFNUNG.flieger.start.ort (Punkt hinter „Andersen“), Startrichtung flieger.start.richtung
//     (0 = nach rechts); bei Scroll 0 liegt er gefaltet im Punkt (nur die Kugel sichtbar), danach bleibt dort der Knoten .er-knoten als Ursprung der Linie. Prüfhilfe: window.__schritte.erStart().
//     Gezeichnet wird nur, wenn eine Bühne im Bild ist und sich etwas ändert (Scrollen, danach 0,6 s für die Bildschirme); in Ruhe steht die Schleife still.
//
// Schleife (Erik, 20.11.2026; schleife.js, lage.js SCHLEIFE, Block SCHLEIFE unten): unter Kontakt eine Kopie des ersten Fensters bei Scroll 0 (HTML geklont, Linie mit schleifeLinie() für yS = 0 gezeichnet
//  und kopiert, Tisch der Eröffnung mit erZustand(jetzt, 0) in das Feld der Kopie gezeichnet, zeichne3d); steht sie genau im Fenster, springt rahmen() noch vor dem Zeichnen an den Anfang (Lenis-Rest gleitet weiter).
//  Vorwärts über die Sprungstelle, rückwärts (24.11.2026) von Scroll 0 aus bei echter Absicht nach oben (schleife.js, SCHLEIFE.rueck); nicht beim Ziehen der Scrollleiste, nur Breitbild mit Lenis. Schnittstelle zur Eröffnung: Kopfkommentar schleife.js. Abschnitt abflug (Kontakt) und Kartenobjekt für den Papierflieger:
//  ART.kon.abflug(h) (Scrollbereich, Fortschritt), buehne3d.js kontakt().karte(), ablauf.js KON_BZ.abflug / konAbflug(b).
//
// Handy (Hochformat, Fensterbreite bis lage.js SCHMAL, 20.11.2026): dieselben Szenen und Abläufe, andere Aufteilung. Jede Bühne ist oben das Modellfeld, darunter der Text (handyLage misst den höchsten Text an der echten Schrift,
//  lage.js HANDY und *.handy: asp, masse, anteil, rampe); die Kamera blickt auf die Mitte des Feldes (passenFeld, zeichne3d), gezeichnet wird nur im Feld (Schere der GPU, buehne3d.js klemme; Bildschirme: clip-path, klammerHandy).
//  Migration, Schnittstellen und Werdegang fahren mit einem Bildausschnitt groß an den Motiven entlang (Stationen ablauf.js *_PLAN fok, buehne3d.js fokusMig, fokusSst, fokusWer). Die Linie ist eine Schiene am linken Rand
//  (bauePfadHandy, zeichneLinieHandy), kein Flieger; in Migration, Schnittstellen, Werdegang und Gestaltung zeichnet sie zusätzlich ihren Weg im Modellfeld (ERZ, 30.11.2026). Lenis aus, Canvas in der großen Fensterhöhe (fensterHoehe), die Höhe ändert beim Wischen keinen Neuaufbau (neu).
//  Gestaltung 20.11.2026 abends: die Linie beginnt im Schlusspunkt des Namens (genau ein roter Punkt) und fährt im stehenden Bild der Eröffnung rechts um den Tisch an die Schiene; der Aufbau des ersten
//  Modells jeder Szene läuft wie im Breitbild beim Hereinscrollen (HANDY.anlauf); Werdegang steht unten bündig auf der Setzstufe des Halts (fokusWer, WER.handy.maskeRand 0).
//  Abnahme 20.11.2026 nachts: Tisch der Eröffnung breiter und tiefer (EROEFFNUNG.handy rand, hoch), Block aus Feld und Text mittig (HANDY.hoch .5), Textwechsel kürzer (HANDY.rampe .07), Kamerafahrten
//  am Handy kurz (lage.js *.handy.anteil kamera-*, pan), Schere auch oben am Feld (HANDY.maskeOben), Schnittstellen fahren an den Geräten entlang statt auf das ganze Brett (fok geraete), Kontaktwege
//  zusammen mit der Überschrift (ART.kon.txIv). Beide Formate: nach dem Vorwärmen einer Szene wird alles Sichtbare neu gezeichnet (laden), die Spitze der Linie ist nur bis M.sticky am Ausschnitt gehalten (imBild).
//
// Neue Szene einfügen (z. B. Werdegang zwischen Betreuung und Kontakt):
//  - index.html: <section class="haus" id="…" data-haus="<art>"> mit optional .vorlauf (Überschrift, Sätze; der Verbinder quert oben darüber) oder dem Auftakt als erstem Halt der Bühne
//    (<div class="text auftakt" data-halt="vorspann"> vorn in der .tafel, oben am Abschnitt ein Innenabstand: darin quert der Verbinder), .gang mit .tafel (Texte .text[data-halt])
//    und .buehne mit <svg class="b-faden"> (je Strecke ein <path class="b-linie">, dazu <g class="b-knoten"> und <circle class="b-kugel" r="7">). Sie gehört VOR <section id="kontakt">:
//    Kontakt ist die letzte Szene (die Linie endet dort), danach kommt nur die Schleife zur Eröffnung. An Kontakt und an der Schleife ist dafür nichts zu ändern.
//  - lage.js: Stellgrößen der Art (halte mit name/oben für die Texte, strecke, anteil und rampe, buehne, kamera, Geräte), wie NW und MIG; ablauf.js: die Abschnitte der Art (*_PLAN) und in PLAN eintragen.
//  - buehne3d.js: export async function <bau>({ narrow }) → { fmt, passen(W, H, region), weg(railX, exitX, r), zeichne(zustand, lage), verbergen, bewegt }.
//  - hier: ART.<art> = { cfg, bau, region(h), zeit(h), weg(h, r), strecken(h, s0), knoten(h) } (Muster: nw, mig). Die Bühnenlinie beginnt oben an der Schiene x = V.sL (y −6)
//    und endet unten (y Bühnenhöhe + 30) bei weg().exitX; Verbinder davor und danach baut bauePfad() von selbst, der Anschluss am Seitenende wandert mit nach unten.
//  - Feste Kamera ohne Fahrt mit Text rechts (Gestaltung): wie nw, die Bühne liefert punkte() (Bildpunkte der Bodenlinie, der Ablage und der Halte), weg() misst die Länge bis zu jedem Halt. Muster: ges.
//  - Fährt die Kamera einer Szene (Shops), ändert sich der Weg der Linie in der Bühne mit dem Scrollstand. Dann zusätzlich: vorher(h) (je Bild vor dem Zeichnen: Pfade neu setzen,
//    Längen der Strecken nachführen, Strecke mit dyn markieren), laenge(h, strecke, v) (gezeichnete Länge aus dem Fortschritt v der Scrollmarken). Kamerafahrten sind eigene Abschnitte (ablauf.js, art "anim", tx: null
//    nimmt den Text weg). Muster: shop.
//  - Schiebt sich nur das Bild als Ganzes (Schnittstellen: feste Kamera, breiter Fries), bleiben die Pfade fest: vorher(h) setzt dann nur transform auf .b-faden (gleich weit wie der
//    Bildausschnitt der Kamera, buehne3d.js pan); auch die Schiene rückt mit und läuft links aus dem Bild (Runde 9). Muster: sst.
//  - Kamerafahrten (shop, sst, bet; Runde 9, 23.11.2026, Erik: „wirklich nach rechts weiter rüber gehen“): alles, was zur Welt gehört, bleibt an seinem Weltort – Schiene von oben, Modelle,
//    Bodenlinie, Knoten laufen links aus dem Bild, rechts kommt das nächste Motiv herein; nichts wird mitgezogen oder an der Schiene ausgeblendet. Die Linie ist ein Strang ohne Abzweig
//    (an jedem Gerät ein Bügel mit dem Knoten, lage.js wegShop, wegBet; buehne3d.js schnittstellen weg).
//  - Fahrende Kamera mit eigenem Ausschnitt je Halt (Betreuung: Text links, je Halt ein Motiv groß rechts daneben): region(h) liefert zusätzlich Teilausschnitte je Haltname
//    ({ …, titel: {…}, uhr: {…} }), die Baufunktion nimmt reg[halt] || reg. Muster: bet (dazu Namen der Belege als HTML in der Tafel, Lage aus der Projektion).
//  - Feste Kamera mit einer Treppenfigur und Ecken verschiedener Größe (Werdegang): ecken(a, e, r) nimmt für r auch eine Liste (je Ecke). Muster: wer.
//  - Vorspann als erster Halt über einem Modell, das den Ausschnitt sonst ganz füllt (Zusammenarbeit, Kontakt): region(h) beginnt unter dem Vorspann (vorspannUnten); Schritte und Texte nach Namen
//    (S, textVon), nicht nach Stelle. Muster: zus, kon.
//  - Sollen mehrere Texte zugleich stehen (Kontakt: Überschrift und Kontaktwege auf derselben Karte), liefert txIv(h) je Text die Scrollbereiche [von, bis], in denen er steht, statt der Texte aus ablauf.js (tx). Muster: kon.
//  - Zwei Motive vor- und hintereinander in EINEM perspektivischen Bild, je Motiv ein Bildausschnitt, dazwischen gleitet das Bild (wie sst, aber mit Maßstab), dazu eine leichte Drehung des Blicks
//    beim Anrücken; Texte aus der Projektion an die Modelle gelegt, mehrere zugleich (Zusammenarbeit, nach der Raumfassung der Stadthaus-Fassung): die Linie ist EINE feste Strecke aus punkte(),
//    der Punkt fährt mit dem Bild gleich weich mit. Muster: zus.
import { zeitVon, steigend, PLAN, SHOP_PUNKT, BET_PUNKT, WER_BZ, WER_B, shopKamBei, betKamBei, SHOP_B } from "./ablauf.js";
import { NW, MIG, SHOP, SST, GES, BET, WER, KON, ZUS, LINIE, EROEFFNUNG, SCHMAL, WEICH, HANDY, SEITE, ANLAUF, FLIEGER, fliegerKonHalb, SCHLEIFE, NAV } from "./lage.js";
import { AUSGANG } from "./lage.js";
import Lenis from "./vendor/lenis.mjs";
import { schleife } from "./schleife.js";
import { ecken, eckSaetze, eckSatz, geraden, ECKE } from "./kurve.js";

const d = document, $ = (s, r = d) => r.querySelector(s);
const klein = matchMedia(`(max-width: ${SCHMAL}px)`);
const f = n => Math.round(n * 10) / 10, kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pos = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, r: r.right + scrollX }; };
const NS = "http://www.w3.org/2000/svg";
// Abschnitt einer Bühne nach Namen: { n, art, a / e (Scrollstand von / bis), w (px), t0 / t1 (Zeit szT), tx (Text) }; messen() baut sie aus ablauf.js *_PLAN und lage.js *.strecke / *.anteil
const S = (h, n) => h.M.sN[n];
// Handy, streng nacheinander (01.12.2026, Erik: Zoom und Linie „wie zwei gegenläufige ideen“, Wahl „Streng nacheinander“): beginnt eine Fahrt mit dem Zurückfahren der Kamera aufs ganze Bild
// (lage.js *.handy.streng[Name] = Anteil des Schritts, ablauf.js fok), läuft der Punkt erst danach: der Schritt gilt für ihn ab dort ({ a, e, w } wie S, a später). Sonst und im Breitbild S selbst.
const fahrtAb = (h, n) => {
  const q = S(h, n), z = q && V.k && h.cfg.handy && h.cfg.handy.streng ? h.cfg.handy.streng[n] : 0;
  return z ? { ...q, a: q.a + z * q.w, w: (1 - z) * q.w } : q;
};
// Ausgang einer Bühne (Polish R2, 23.11.2026, A6/B2): Szenen, deren letztes Motiv in der Mitte steht (Migration, Shops, Betreuung; Gestaltung in ART.ges.weg), führen die Linie zwei Radien hinter
// dem letzten Gerät bzw. Halt hinunter statt am Boden bis an den rechten Spaltenrand (V.exitX). Die Baufunktion nimmt max(exitX, Ende + 2 r); 0 heißt „so nah wie möglich“.
// Nicht in Neue Website (letztes Gerät steht rechts), Schnittstellen und Zusammenarbeit (unter der Linie stehen Texte, die eine Senkrechte schneiden würde), Werdegang (oberste Stufe rechts).
const AUS_NAH = 0;
// Scrollmarken [Scrollstand, Länge] des Punktes auf der ersten Strecke einer Bühne: Anlauf (s0 bis zum Anschlag gTop: der Punkt fährt mit der Schiene hinunter, in der Höhe wie vorher, höchstens bis zur
// halben Länge lErst bis zum ersten Haltepunkt), danach je Fahrt [Schritt, Länge am Ende]; zwischen den Fahrten (Animation, Halt) steht der Punkt. aus: [Schritt, Scrollstand, Länge, Länge an der Ecke]
// = letzte Fahrt hinaus: im Schritt bis an die Ecke des Ausgangs (eckLaenge), danach mit der Seite hinunter bis über das Ende des Stickys.
// Handy (ERZ, 30.11.2026, Befund „Linie unter dem Punkt“): dort läuft die Schiene der Seite bis zum festen Punkt (festSetzen), der Punkt der Bühne muss im Anlauf auf ihm bleiben. Er fährt darum
// ungekappt mit (höchstens bis zum ersten Halt); h.erzK: Maßstab der Ebene der Bühne im Anlauf (Schnittstellen, sonst 1), die Länge auf dem Pfad ist der Scrollweg geteilt durch ihn
function marken(h, s0, lErst, folge, aus) {
  const M = h.M, kn = [[s0, 0]];
  let l = V.k ? Math.min(Math.max(0, M.gTop - s0) / (h.erzK || 1), lErst) : Math.min(Math.max(0, M.gTop - s0), .5 * lErst);
  kn.push([M.gTop, l]);
  for (const [n, len] of folge) { const q = S(h, n); kn.push([q.a, l], [q.e, len]); l = len; }
  if (aus) { const [n, y, len, eck] = aus, q = S(h, n); kn.push([q.a, l]); if (eck !== undefined) kn.push([q.e, eck]); kn.push([y, len]); }
  return steigend(kn);
}
// Länge auf dem Pfad el (Länge len), an der die letzte Senkrechte des Ausgangs beginnt (dort, wo er die x-Lage seines Endes erreicht; ab: frühestens hier, z. B. am letzten Halt).
// Bis hierher fährt der Punkt im Schritt ausgang, den Rest hinunter läuft er mit der Seite.
function eckLaenge(el, len, ab = 0) {
  const X = el.getPointAtLength(len).x; let lo = Math.max(0, Math.min(ab, len)), hi = len;
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (el.getPointAtLength(m).x >= X - .5) hi = m; else lo = m; }
  return hi;
}
// Handy (ERZ, 30.11.2026, dritter Anlauf, Eriks Lösung „die linie könnte wie am anfang von links nach rechts wechseln und wieder zurück je sektion“): im Schritt ausgang verlässt der Weg der Bühne das Feld
// nach rechts (rechte Schiene, x = Fensterbreite − HANDY.linie.rechts), läuft dort am Text vorbei hinunter und quert in der Lücke unter dem Text, vor dem Feld der nächsten Szene, nach links auf die Schiene der
// Seite (wie im Breitbild der Verbinder, seite.js verbinder; wie am Anfang der Seite der Bogen um den Tisch, bauePfadHandy). Kein Rücklauf um die Figur, kein Rahmen, Hin- und Rückweg teilen keine Strecke.
// Ziel des Verbinders in Pixeln der Bühne (Bühne = Fenster; die Ebene der Bühne liegt um dy verschoben, die Szene rechnet im Rahmen der Kamera): x die rechte Schiene, y die Querung in der Mitte der Lücke von
// HANDY.ueberlapp zwischen dem Text des letzten Halts (er steht am Ende der Szene) und dem Feld der nächsten Szene (messen: ueberlapp, gleiche Zahl), höchstens bh − 8 (Schnittstellen schneidet an der Unterkante)
function verbZiel(h) {
  const M = h.M, hy = M.handy, tz = h.texte[h.texte.length - 1], dy = (M.region.y0 + M.region.y1 - M.bh) / 2;
  const y = Math.min(hy.textTop + (tz ? tz.offsetHeight : hy.tmax) + HANDY.ueberlapp / 2, M.bh - 8);
  return { x: V.W - HANDY.linie.rechts, y, dy, r: HANDY.linie.radius };
}
// Anfang des Weges einer Bühne (y im Rahmen der Kamera, sonst −6: über dem Feld). Folgt sie auf eine Bühne mit Verbinder (Gestaltung nach Schnittstellen), beginnt sie nicht über der Querung der davor,
// sondern erst an deren Wiedereinmündung W (Ende der Ecke links): oberhalb läge ihre Schiene als Stummel über dem Ende der Querung (und ihr Punkt träte an, bevor der der Bühne davor an W getauscht hat)
function verbStart(h) {
  const q = HAEUSER[HAEUSER.indexOf(h) - 1];
  if (!V.k || !q || !ERZ.has(q.id) || !q.M || !q.M.handy || !h.M) return -6;
  const z = verbZiel(q), Wp = q.M.gBot - q.M.bh + z.y + eckSatz(z.r), dy = (h.M.region.y0 + h.M.region.y1 - h.M.bh) / 2;
  return Math.max(-6, Math.round(Wp - h.M.gTop - dy));
}
// Länge auf dem Pfad el (Länge len), an der er nach der Querung wieder auf der Schiene xr läuft (Wiedereinmündung W, Ende der letzten Ecke); ab: Länge des letzten Halts. Davor ist x immer größer
function verbLaenge(el, len, ab, xr = V.sL) {
  let lo = Math.max(0, Math.min(ab, len)), hi = len; const o = ortAuf(el);         // (Ort aus dem Zwischenspeicher des Pfades: im Werdegang je Bild, anker)
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (o(m).x <= xr + .3) hi = m; else lo = m; }
  return hi;
}
// Marken des Verbinders, an kn angehängt: der Punkt läuft im Schritt ausgang (am Handy verlängert, lage.js *.handy.anteil.ausgang) vom letzten Halt (lHalt) durch das Feld hinaus, die rechte Schiene hinunter und
// die Querung entlang bis W und steht dort. Die Bühne klebt bis zum Ende des Schritts; steht W dann unter der festen Höhe cy des Punktes der Schiene (immer, wenn die Lücke unter dem Text liegt), rückt sie mit der Seite
// hinauf (der Punkt ruht auf ihr, nichts bewegt ihn), und dort, wo W auf cy steht, tauscht er hart mit dem der Schiene (erzaehlZeichnen, h.verb.sw): der der Schiene erscheint genau auf der Stelle von W. Steht W über cy
// (kleine Fenster, kurzer Text), tauscht er schon bei der Ankunft an W (65 % des Schritts) und gleitet auf der Schiene bis zum Ende des Schritts auf cy (gl). Wb: y von W im Fenster der Bühne (tf bildet y des Pfades
// dorthin ab). Merkt h.verb. xr: die Schiene im Pfad (Schnittstellen: der Pfad liegt in der Ebene des Bildes). Ohne den Schritt ausgang oder ohne Pfad: kn bleibt, h.verb null
function verbMarken(h, kn, el, len, lHalt, tf, xr = V.sL, lHf = null) {
  h.verb = null;
  const au = fahrtAb(h, "ausgang"); if (!au || !(len > lHalt)) return kn;          // (Handy, streng nacheinander: ab dem Ende des Zooms, fahrtAb)
  const lW = verbLaenge(el, len, lHalt, xr), Wb = tf(el.getPointAtLength(lW).y), m = Wb - hl.cy, gl = m < 0;
  const sw = Math.round(gl ? au.a + .65 * (au.e - au.a) : au.e + m);
  kn.push([au.a, lHalt]); if (gl) kn.push([sw, lW]); else { kn.push([au.e, lW]); if (m > 1) kn.push([sw, lW]); }
  h.verb = { el, lW, sw, Wb, gl, xr, lHf };
  return steigend(kn);
}
// W im Fenster (y) auf dem Pfad, wie er gerade steht (Werdegang: der Pfad wird im Zoom je Bild neu gebaut, seine Längen ändern sich; lHf liefert dann die Länge des letzten Halts)
function verbPunkt(vb) {
  const T = vb.el.getScreenCTM(), L = vb.lHf ? verbLaenge(vb.el, vb.el.getTotalLength(), vb.lHf(), vb.xr) : vb.lW, q = vb.el.getPointAtLength(L);
  return T ? T.b * q.x + T.d * q.y + T.f : vb.Wb;
}
// Rechte Grenze für die Spitze der Linie einer Bühne (Seitenpixel): LINIE.spitze px rechts vom Ausschnitt der Modelle, nie über den Spaltenrand hinaus (lage.js SEITE); so läuft sie einer
// Kamera oder dem Bild voraus nur bis dorthin, nicht bis an den Fensterrand ins Leere
const spitzeRand = h => Math.min(V.x1, (h.M && h.M.region ? h.M.region.x1 : V.x1) + LINIE.spitze);
// Kamerafahrt einer Bühne (Runde 2, 22.11.2026; Szenen mit fahrender Kamera tragen ART.*.kamBei, ablauf.js kamFolge: [Halt a, Halt b, Anteil]): 0 an den Halten, 1 in der Mitte einer Fahrt,
// weich dazwischen. Gemeinsamer Wert für alles, was während der Fahrt anders ist: am Handy die Blende an der Schiene (maskeSetzen, lage.js *.handy.maske), die Vorschau-Linien noch nicht
// stehender Teile (falt.js Gerüst, Schnitt und Falz) nehmen sich zurück (zeichne3d → szene.vorschau), damit keine losen Striche in leeren Flächen stehen, an denen die Kamera gerade vorbeifährt.
const fahrtAnteil = h => { if (!h.art || !h.art.kamBei || !h.M) return 0; const [a, b, u] = h.art.kamBei(zeitVon(yS, h.M.zeit)); return a === b ? 0 : Math.sin(Math.PI * u); };
// Länge auf dem Pfad el (Länge len), bis zu der seine Spitze im Bild bleibt (bis rand, Bild nicht verschoben); danach wartete sie am Rand, bis das Bild nachrückt (imBild)
function randLaenge(el, len, rand) {
  if (el.getPointAtLength(len).x <= rand) return len;
  let lo = 0, hi = len;
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (el.getPointAtLength(m).x <= rand) lo = m; else hi = m; }
  return lo;
}
// Migration: Pfade vor und nach dem Zerfall des Röhrenmonitors (ART.mig.vorher). w: Ergebnis von buehne3d.js migration().weg (A Schiene → Boden → senkrecht hinauf in den Stecker, B rechts aus dem Gerät
// senkrecht hinunter, D Brücke Stecker → Anfang von B). neu: A endet auf seiner Bodenzeile unter dem Stecker, D läuft auf derselben Zeile weiter und biegt im Viertelkreis in B hinunter, B beginnt unter dem Bogen.
// null, wenn A nicht in den Stecker ansteigt oder B nicht senkrecht beginnt (dann bleibt alles wie gebaut).
function migZerfall(w) {
  // Aufbau der Pfade (buehne3d.js mitSchiene, tron2d, kurve.js): A = M Schiene, L bis zum Beginn der ersten Ecke, C … C (weiche Ecke, endet auf der Bodenzeile yA), L …; D = M L; B = M L (erste Gerade) …
  const num = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number), a = num(w.A), dd = num(w.D), b = num(w.B), kopf = String(w.A).match(/^M[^LCQ]*L[^LCQ]*(?:[CQ][^LCQ]*)+/);
  if (a.length < 8 || dd.length < 4 || b.length < 4 || !kopf) return null;
  const kn = num(kopf[0]), yA = kn[kn.length - 1], tK = kn[kn.length - 2] - a[0], [dx, dy, bx, by] = dd;
  if (dy >= yA - .5 || Math.abs(b[2] - bx) > .5 || b[3] <= yA || bx - dx < 4) return null;
  const rr = Math.max(0, Math.min(tK, b[3] - yA, (bx - dx) / 2));                       // Setzstrecke wie die Ecke an der Schiene (tK)
  return {
    alt: { A: w.A, B: w.B, D: w.D, kn: [dx, dy] },
    neu: { A: `${kopf[0]}L${f(dx)},${f(yA)}`, D: `M${f(dx)},${f(yA)}` + ecken([dx, yA], [[bx, yA], [bx, yA + rr]], rr, { satz: true, ohneEnde: true }), B: String(w.B).replace(/^M[^LCQ]*/, `M${f(bx)},${f(yA + rr)}`), kn: [dx, yA] }
  };
}
d.documentElement.classList.add("js");
let V = null;                                    // Maße der Seite (messen)

// ---------- Arten der Bühnen ----------
// region(h): Ausschnitt der Geräte in der Bühne (Bühnenpixel, Breitbild), zeit(h): Stützstellen Scrollstand → Zustand der 3D-Szene, weg(h, r): Weg der Linie in der Bühne
// ({ d: [Pfad je .b-linie], knoten: [[x, y]], exitX }), strecken(h, s0): Strecken der Linie ab dem Scrollstand s0, knoten(h): Knoten an den Geräten schalten.
// Polish A8 (P6, 23.11.2026, Befund: offene Ringe vor leeren Stellen, Neue Website drei am Boden, Gestaltung vier auf der Ablage): in Bühnen mit ART.<art>.knotenVon erscheint der Ring j erst
// mit dem Beginn des Schritts knotenVon[j] – dann bricht der Punkt zu ihm auf, und sein Gerät bzw. seine Tafel steht schon –, und bleibt; rückwärts geht er wieder (weich, stil.css .b-knoten .vor).
// Shops (SHOP.knotenAb), Migration, Werdegang und Zusammenarbeit schalten ihre Ringe selbst (Gerät steht, Bild am Tisch).
function knotenSicht(h) {
  const v = h.art.knotenVon; if (!v || !h.szene || !h.M || !h.M.sN) return;
  // (Handy, streng nacheinander: fahrtAb, der Ring erscheint erst, wenn der Punkt aufbricht, nicht schon im Zoom davor)
  h.weg.knoten.forEach((c, j) => { const q = v[j] && fahrtAb(h, v[j]); if (!q) return; const vor = yS < q.a - 1; if (c.kVor !== vor) { c.kVor = vor; c.classList.toggle("vor", vor); } });
}
// Stützstellen Scrollstand → Wert aus den Schritten der Bühne: wert(q) liefert [von, bis] des Schritts (Wert am Anfang und am Ende); liefert sie nichts, steht der Wert des Schritts davor
function stuetz(M, wert) {
  const zt = []; let v = 0;
  for (const q of M.st) { const w = wert(q) || [v, v]; zt.push([q.a, w[0]], [q.e, w[1]]); v = w[1]; }
  return steigend(zt);
}
// Zeit szT aus den Schritten (Migration, Shops, Schnittstellen, Betreuung, Werdegang, Zusammenarbeit); M.inv: Zeit → Scrollstand (für die Marken des Punktes, sv(t))
function zeitT(h) { const zt = stuetz(h.M, q => [q.t0, q.t1]); h.M.inv = zt.map(([y, t]) => [t, y]); return zt; }
// Text einer Bühne nach Namen (Werdegang, Zusammenarbeit, Kontakt: vorn steht der Text vorspann); Unterkante des Vorspanns in Bühnenpixeln (Tafel und Bühne teilen die Rasterzelle)
const textVon = (h, n) => h.texte[h.cfg.halte.findIndex(q => q.name === n)];
const vorspannUnten = h => { const t = textVon(h, "vorspann"); return t ? t.offsetTop + t.offsetHeight : 0; };
// Bildband der Bühne (lage.js SEITE.band; messen setzt M.by0 / M.bH): Höhe in Bühnenpixeln beim Anteil a der Bandhöhe. Bei 1440 × 900 ist das Band die ganze Bühne (by0 0, bH bh); in hohen Fenstern
// (16:9) ist es höchstens Spaltenbreite · band hoch und steht mittig: Ausschnitte der Modelle und Texte rechnen alle Höhenanteile (*.buehne oben/unten, *.halte oben/mitte) damit statt mit M.bh.
// Zeilenrechtecke eines Textes (Range.getClientRects über den Inhalt von el) OHNE die versteckten Bildbeschreibungen (.sr, stil.css: 1 × 1 px großer Kasten mit nowrap-Text): getClientRects meldet den überlaufenden
// Text eines .sr trotz overflow:hidden und clip-path in voller Länge (rund 550 bis 1000 px breit). Seit f9945d7 (Bildbeschreibungen für Vorlesegeräte, 25.11.2026) stand sie in jedem Text der Bühnen; messen() hielt sie für Schrift
// und schob den Ausschnitt der Modelle hinter sie (Neue Website: x0 1014 statt 533, Modelle winzig unten rechts; Migration: Hindernisbox quer über dem Katalog). Der Bereich wird deshalb in Stücke zwischen den .sr geteilt.
function textRechtecke(el) {
  const rg = d.createRange(), sr = el.querySelectorAll(".sr"), aus = [];
  if (!sr.length) { rg.selectNodeContents(el); return [...rg.getClientRects()]; }
  rg.setStart(el, 0);
  for (const s of sr) { rg.setEndBefore(s); aus.push(...rg.getClientRects()); rg.setStartAfter(s); }
  rg.setEnd(el, el.childNodes.length); aus.push(...rg.getClientRects());
  return aus;
}
const bandY = (h, a) => h.M.by0 + h.M.bH * a;
const ART = {
  // Haus 1: Neue Website. Bodenlinie unten bündig unter dem untersten Text, Halt vor jedem Gerät, rechts hinunter.
  nw: {
    cfg: NW, bau: "neueWebsite",
    region(h) {
      const M = h.M, B = NW.buehne, bh = M.bh, br = h.buehne.getBoundingClientRect();
      // unterster Text: liegt er zu tief für die Linie, rücken die Texte hinauf (die Bodenlinie liegt immer bei (1 − unten) der Höhe, die Geräte stehen bis dorthin: Feinschliff, die untere Bildhälfte bleibt nicht leer)
      const unten = () => Math.max(...h.texte.map(t => t.offsetTop + t.offsetHeight));
      h.texte.forEach(t => { t.style.top = ""; });
      const y1 = bandY(h, 1 - B.unten), zuviel = unten() + B.luft - y1;
      if (zuviel > 0) h.texte.forEach(t => { t.style.top = Math.max(bh * .03, t.offsetTop - zuviel) + "px"; });
      // rechte Kante der Schrift (nicht der Spalte)
      let tr = 0;
      for (const t of h.texte) for (const r of textRechtecke(t)) if (r.width > 1) tr = Math.max(tr, r.right - br.left);
      return { x0: tr + B.spalte, x1: V.x1 - B.rechts, y0: bandY(h, B.oben), y1, anker: "unten" };
    },
    // Zeit szT der Schritte (Polish P2: b und die Drehung der Geräte rechnet die Bühne daraus, ablauf.js NW_B, nwDreh)
    zeit(h) { return zeitT(h); },
    weg(h, r) {
      const M = h.M;
      h.nwKey = null; h.nwQuer = 0;
      if (!h.szene) {                                                              // Ersatz ohne 3D: Bodenlinie unten im Ausschnitt
        const y = M.region.y1, xs = [.3, .62, .9].map(u => M.region.x0 + (M.region.x1 - M.region.x0) * u), E = [[V.sL, y], [V.exitX, y], [V.exitX, M.bh + 30]], a0 = [V.sL, -6], [t0] = eckSaetze(a0, E, r, { ganz: true }), quer = (y + 6 - t0) + ECKE.laenge * t0;
        const dd = `M${f(V.sL)},-6` + ecken(a0, E, r, { ganz: true });
        h.nwT = t0; h.halte = xs.map(x => ({ x, y, l: quer + x - V.sL - t0 }));
        return { d: [dd], knoten: h.halte.map(q => [q.x, q.y]), exitX: V.exitX };
      }
      // der letzte Halt (Handy) muss frei vor der Abbiegung liegen, in jeder Lage der Drehung (lage.js NW.dreh): sonst rückt der Ausschnitt rechts ein und die Kamera wird neu gerechnet
      let w;
      const t = zeitVon(yS, M.zeit), T = M.st.map(q => q.t1);
      for (let i = 0; i < 4; i++) {
        w = h.szene.weg(V.sL, V.exitX, r, t);
        const last = Math.max(...[0, ...T].map(z => h.szene.halteBei(z)[2])), frei = V.exitX - eckSatz(r) - LINIE.frei - 6;
        if (last <= frei + .5) break;
        M.region.x1 -= last - frei + 1; h.szene.passen(M.BW, M.bh, M.region);
        w = null;
      }
      if (!w) w = h.szene.weg(V.sL, V.exitX, r, t);                                // nach dem letzten Einrücken neu (sonst gälte der Weg der Kamera davor)
      h.halte = w.halte; h.nwQuer = w.quer; h.nwT = w.ecke;
      return { d: [w.d], knoten: w.halte.map(q => [q.x, q.y]), exitX: V.exitX };
    },
    // eine Strecke: Schiene, Bodenlinie mit Halt an jedem Gerät (Fahrt an-monitor, an-laptop, an-handy; dazwischen steht der Punkt), rechts hinunter (Fahrt ausgang).
    // Polish P2: Lesestrecke vorspann (der Punkt läuft die Schiene hinunter und um die Ecke auf die Bodenlinie, der Text der Überschrift bleibt); die Halte wandern mit der Drehung der Geräte
    // (vorher): die Marken sind in den Längen beim Bau gerechnet (nwL0), laenge() bildet sie stückweise auf die Halte des Augenblicks ab (dyn).
    strecken(h, s0) {
      const M = h.M, l0 = h.weg.len[0], Lg = h.nwL0 = h.halte.map(q => q.l), Q = h.nwQuer || 0;
      const lA = Math.min(Math.max(0, M.gTop - s0), .5 * Lg[0]), Lq = Math.min(Lg[0] - 1, Math.max(lA, Q));
      const fo = [["vorspann", Lq], ["an-monitor", Lg[0]], ["an-laptop", Lg[1]], ["an-handy", Lg[2]]];
      const eck = h.nwEck = eckLaenge(h.pfade[0], l0, Lg[2]);
      return [{ el: h.pfade[0], len: l0, len0: l0, dyn: 0, kn: marken(h, s0, Lg[0], fo, ["ausgang", M.gBot - LINIE.hoehe * V.vh, l0, eck]), kugel: h.kugel }];
    },
    // gezeichnete Länge: v (Länge beim Bau) stückweise zwischen Ecke der Schiene, den Halten und der Ecke des Ausgangs auf die Halte des Augenblicks abgebildet
    laenge(h, s, v) {
      const A = h.nwL0, B = h.halte; if (!A || !B || !h.szene || !h.nwQuer) return v;
      const xa = [h.nwQuer, ...A, h.nwEck || s.len], xb = [h.nwQuer, ...B.map(q => q.l), h.nwEck || s.len];
      if (v <= xa[0]) return v;
      for (let i = 1; i < xa.length; i++) if (v <= xa[i]) return xb[i - 1] + (xb[i] - xb[i - 1]) * (v - xa[i - 1]) / Math.max(1e-6, xa[i] - xa[i - 1]);
      return v;
    },
    // je Bild: Halte und Knoten mit den Geräten verschieben (Drehung, lage.js NW.dreh); die Bodenlinie selbst bleibt
    vorher(h) {
      if (!h.szene || !h.szene.halteBei || !h.M || !h.halte || !h.nwQuer) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const xs = h.szene.halteBei(zeitVon(y, h.M.zeit)), key = xs.map(x => f(x)).join(",");
      if (key === h.nwKey) return; h.nwKey = key;
      xs.forEach((x, i) => { const q = h.halte[i]; q.x = x; q.l = h.nwQuer + (x - V.sL - h.nwT); const c = h.weg.knoten[i]; if (c) c.setAttribute("cx", f(x)); });
    },
    knoten(h) { const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i].classList.toggle("an", s.l >= q.l - 1)); },
    knotenVon: ["an-monitor", "an-laptop", "an-handy"]
  },
  // Haus 2: Modernisierung und Migration. Stehendes Bild (sticky), Ablauf am Scrollen (Abschnitte statt Haltepunkte, lage.js MIG.anteil). Erster Abschnitt vorspann (Überschrift und Einleitung, kein Vorlauf; der Verbinder quert im oberen Abstand des Abschnitts): der Röhrenmonitor klappt
  // daneben auf (Schritt roehre), A läuft in seinen Stecker (Schritt stecker). B in den Fuß des Flachbildschirms (fahrt-mit), D Brücke (blendet im Schritt neu-flach ein, wenn der Röhrenmonitor flach liegt), C hinaus (ausgang).
  mig: {
    cfg: MIG, bau: "migration",
    // nah (Polish C4/A3, 23.11.2026): Rechteck für den Röhrenmonitor am Halt alt, rechts neben der Schrift des Halts (lage.js MIG.fokus; buehne3d.js migration fokus)
    region(h) {
      const B = MIG.buehne, R = MIG.fokus, br = h.buehne.getBoundingClientRect(), t = textVon(h, "alt");
      let tr = 0;
      if (t && R) for (const r of textRechtecke(t)) if (r.width > 1) tr = Math.max(tr, r.right - br.left);
      const nah = tr ? { x0: tr + R.luft, x1: V.x1 - R.rechts, y0: bandY(h, R.oben), y1: bandY(h, 1 - R.unten) } : null;
      // Zeilen aller Texte in Bühnenpixeln (Reparaturrunde 3: kein Gerät über Text, buehne3d.js migration frei), ohne den Versatz des Ein- und Ausblendens (stil.css .tafel .text translateY)
      const texte = [];
      h.texte.forEach((t, j) => {
        const tf = getComputedStyle(t).transform, dy = tf && tf !== "none" ? new DOMMatrixReadOnly(tf).m42 : 0, halt = h.cfg.halte[j] && h.cfg.halte[j].name;
        for (const r of textRechtecke(t)) if (r.width > 1 && r.height > 1) texte.push({ halt, x0: r.left - br.left, x1: r.right - br.left, y0: r.top - br.top - dy, y1: r.bottom - br.top - dy });
      });
      return { x0: V.rand + B.links, x1: V.x1 - B.rechts, y0: bandY(h, B.oben), y1: bandY(h, 1 - B.unten), nah, texte, luft: B.luft || 0 };
    },
    zeit(h) { return zeitT(h); },
    weg(h) {
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`, "M0,0", "M0,0", "M0,0"], knoten: [], exitX: V.sL };
      // Hebung (lage.js MIG.hebung): w = Ruhelage (A, B, D bis zur Hebung), wE = Lage nach der Hebung (C, Ausgang und Zerfall: der Ausstieg sitzt am gehobenen Flachbildschirm; die Pfade der Zwischenlagen baut vorher)
      const rM = klein.matches ? 7 : 22;                                              // Handy: die Schiene steht nur 16 px links des Steckers, mit Ecken von 22 px käme der Weg nicht bis in ihn (kleiner Radius, Setzstrecke 1,5 · r)
      // Handy: vz = Ziel des Verbinders im Rahmen der Kamera (verbZiel; C läuft aus dem Fuß nach rechts, die rechte Schiene hinunter und in der Lücke unter dem Text nach links an die Schiene)
      const vz = h.vz = V.k ? (z => ({ x: z.x, y: z.y - z.dy }))(verbZiel(h)) : null;
      let w = h.migW = h.szene.weg(V.sL, AUS_NAH, rM, null, null, vz), wE = h.migWE = h.szene.hebungBei && h.szene.hebungBei(MIG.hebung.t[1]) > 0 ? h.szene.weg(V.sL, AUS_NAH, rM, null, MIG.hebung.t[1], vz) : w;   // Ausgang dicht hinter dem Fuß des Flachbildschirms (AUS_NAH)
      // Breitbild-Reparatur 01.12.2026 (S1, 1024: der Ausgang hinter dem Fuß lag rechts von V.exitX und lief durch die Wortmarke): dann rückt der Ausschnitt rechts ein (wie Neue Website)
      for (let i = 0; i < 4 && !V.k && wE.exitX > V.exitX + .5; i++) {
        h.M.region.x1 -= wE.exitX - V.exitX + 1; h.szene.passen(h.M.BW, h.M.bh, h.M.region);
        w = h.migW = h.szene.weg(V.sL, AUS_NAH, rM, null, null, vz); wE = h.migWE = h.szene.hebungBei && h.szene.hebungBei(MIG.hebung.t[1]) > 0 ? h.szene.weg(V.sL, AUS_NAH, rM, null, MIG.hebung.t[1], vz) : w;
      }
      h.migZ = migZerfall(wE); h.migKey = null;
      // Runde 4 (22.11.2026, C1 „die Linie tritt unter dem Röhrenmonitor ohne Knoten hervor“): Knoten am Ausstieg (Anfang von B rechts neben dem Gehäuse), geht wie der des Steckers mit der Brücke
      return { d: [w.A, w.B, wE.C, w.D], knoten: [w.docks.alt, w.docks.mit, w.docks.aus], exitX: wE.exitX };
    },
    strecken(h, s0) {
      const M = h.M, L = h.weg.len, P = h.pfade, Br = MIG.bruecke, n = S(h, "neu-flach"), fm = fahrtAb(h, "fahrt-mit"), au = S(h, "ausgang"), k = h.kugel;
      h.migKey = null;                                                               // vorher setzt die Pfade für den Scrollstand neu (Längen L sind die vor dem Zerfall und ohne Fokus)
      // Handy (ERZ): A fährt im Anlauf ungekappt mit dem Punkt der Schiene (marken); C ist dort der Verbinder (aus dem Fuß nach rechts, die rechte Schiene hinunter, in der Lücke unter dem Text nach links an
      // die Schiene, buehne3d.js migration weg, verbMarken): der Punkt bleibt in der Szene und tauscht an der Wiedereinmündung mit dem der Schiene (erzaehlZeichnen)
      return [
        { el: P[0], len: L[0], len0: L[0], dyn: 0, kn: steigend([[s0, 0], [M.gTop, Math.min(Math.max(0, M.gTop - s0), V.k ? L[0] : .5 * L[0])], [S(h, "stecker").e, L[0]]]), kugel: k, innen: true },       // A: mit der Seite bis zum Anschlag (Anlauf), dann gleichmäßig am Scrollweg bis in den Stecker (Ende des Abschnitts stecker), nicht erst im letzten Stück
        { el: P[1], len: L[1], len0: L[1], dyn: 1, kn: steigend([[fm.a, 0], [fm.e, L[1]]]), kugel: k, innen: true },
        { el: P[3], len: L[3], kn: steigend([[n.a + n.w * Br[0], 0], [n.a + n.w * Br[1], 1]]), blende: true },
        { el: P[2], len: L[2], kn: V.k ? (kn => kn.length ? kn : [[Infinity, 0]])(verbMarken(h, [], P[2], L[2], 0, y => (M.region.y0 + M.region.y1 - M.bh) / 2 + y)) : steigend([[au.a, 0], [au.e, eckLaenge(P[2], L[2])], [M.gBot - LINIE.hoehe * V.vh, L[2]]]), kugel: k }
      ];
    },
    // Röhrenmonitor zerfallen (Runde 1, 22.11.2026: „Knotenring bleibt im Leeren stehen“): sobald seine Frontwand liegt (Beginn der Brücke, MIG.bruecke[0]), laufen A, Brücke und B auf der
    // Bodenzeile von A durch (migZerfall: ohne den Anstieg in den Stecker, die Brücke biegt mit einem Viertelkreis in B hinunter); der Knoten des Steckers blendet mit der Brücke aus. Rückwärts zurück.
    // Fokus (Polish C4/A3, Breitbild): solange das Bild groß auf dem Röhrenmonitor steht oder dorthin gleitet (Schritte nah … abgang), werden A und B im verschobenen Bild neu gebaut
    // (buehne3d.js migration weg(…, g)): die Schiene bleibt, Bodenzeile, Stecker und die Knoten rücken mit dem Gerät; A ist dann ganz gezeichnet, B noch nicht (laenge: im Verhältnis).
    vorher(h) {
      if (!h.M || !h.str || h.str.length < 2 || !h.migW || !h.szene) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const Z = h.migZ, n = S(h, "neu-flach"), auf = !!Z && y >= n.a + n.w * MIG.bruecke[0];
      const t = zeitVon(y, h.M.zeit), g = !auf && h.szene.fokusBei ? h.szene.fokusBei(t) : null;
      const zoom = !!g && Math.abs(g.k - 1) + Math.abs(g.x) + Math.abs(g.y) > .01;
      // Hebung der Geräte nach dem Transfer (lage.js MIG.hebung, uH 0 … 1): A, B, C und D werden im Zustand des Augenblicks neu gebaut, die Linie dockt an den verschobenen Geräten an (buehne3d.js weg, t)
      const uH = h.szene.hebungBei ? h.szene.hebungBei(t) : 0, neu = zoom || uH > 0;
      const key = auf ? "Z" : neu ? f((zoom ? g.k : 1) * 1000) + "," + f(zoom ? g.x : 0) + "," + f(zoom ? g.y : 0) + "," + f(uH * 1000) : "-";
      if (key === h.migKey) return;
      h.migKey = key; const P = h.pfade, K = h.weg.knoten, w0 = h.migW, w = auf ? h.migWE : neu ? h.szene.weg(V.sL, AUS_NAH, klein.matches ? 7 : 22, g, t, h.vz) : w0;
      const q = auf ? Z.neu : neu ? { A: w.A, B: w.B, D: w.D, kn: w.docks.alt } : Z ? Z.alt : { A: w.A, B: w.B, D: w0.D, kn: w.docks.alt };
      P[0].setAttribute("d", q.A); P[1].setAttribute("d", q.B); P[2].setAttribute("d", w.C); P[3].setAttribute("d", q.D); P[3].style.strokeDashoffset = "0";   // Brücke: blendet nur ein (ohne Strichmuster)
      [0, 1, 2].forEach(i => { const s = h.str[i]; s.len = P[i].getTotalLength(); s.ist = -2; });
      const setze = (c, p) => { if (c && p) { c.setAttribute("cx", f(p[0])); c.setAttribute("cy", f(p[1])); } };
      setze(K[0], q.kn); setze(K[1], w.docks.mit); setze(K[2], w.docks.aus);
    },
    // Vorschau-Linien (Runde 4, C5 „Vorschau-Gerüst des Flachbildschirms als angeschnittene Kiste am unteren Rand“): Schnitt und Falz des noch flach liegenden Flachbildschirms nehmen sich
    // zurück, während der Punkt in den Stecker läuft, und kommen erst auf der Fahrt zu ihm wieder (lage.js MIG.vorschau, szT); der Röhrenmonitor steht dann schon, ihn betrifft das nicht
    vorschau(t) { const q = V.k && MIG.vorschau.handy ? MIG.vorschau.handy : MIG.vorschau, g = x => { x = kl(x); return x * x * (3 - 2 * x); }; return t < q.an[0] ? 1 - g((t - q.aus[0]) / (q.aus[1] - q.aus[0])) : g((t - q.an[0]) / (q.an[1] - q.an[0])); },
    // A und B: gezeichnete Länge im Verhältnis (die Marken sind auf die Längen vor dem Zerfall gerechnet; danach sind beide ganz gezeichnet)
    // Kopflinie (Reparaturrunde 5, S2): bis zur Einmündung ab ist der Weg in jeder Lage derselbe (Schiene), erst danach im Verhältnis (sonst stünde unter der Querung ein Stummel, solange das Bild
    // im Anlauf tiefer steht, buehne3d.js migration aufBei)
    laenge(h, s, v) { if (!s.len0) return v; const ab = s.ab || 0; return v <= ab || s.len0 <= ab ? v : ab + (v - ab) * (s.len - ab) / (s.len0 - ab); },
    knoten(h) {
      const K = h.weg.knoten;
      [0, 1].forEach(j => K[j] && K[j].classList.toggle("an", h.str[j].l >= h.str[j].len - .5));
      if (K[2]) K[2].classList.toggle("an", h.str[1].l > .5);                         // Ausstieg: an, sobald B aus dem Gerät läuft
      const o = h.migZ && h.str[2] ? 1 - kl(h.str[2].l) : 1;                         // Knoten des Steckers und des Ausstiegs gehen mit der Brücke (str[2]: Deckkraft 0 … 1)
      for (const c of [K[0], K[2]]) if (c && c.ioMig !== o) { c.ioMig = o; c.style.opacity = o; c.style.display = o < .01 ? "none" : ""; }
      // Knoten am Fuß des Flachbildschirms: kommt und geht mit dessen Vorschau-Linien (sonst stünde er im Katalog als leerer Ring allein im Papier; Runde 4, C5)
      const vm = h.M && h.M.zeit ? f(this.vorschau(zeitVon(yS, h.M.zeit)) * 100) / 100 : 1;
      if (K[1] && K[1].ioVor !== vm) { K[1].ioVor = vm; K[1].style.opacity = vm; K[1].style.display = vm < .01 ? "none" : ""; }
    }
  },
  // Haus 3: Shops. Erster Halt vorspann (Überschrift und Einleitung, wie nw wand; kein Vorlauf, der Verbinder quert im oberen Abstand des Abschnitts): die Kamera steht am Laptop, er baut
  // sich daneben auf, A läuft in ihn hinein. Dann fährt die Kamera von Halt zu Halt (laptop, palette, Hallen, Terrasse; je in eigenem Schritt, der Punkt fährt ihr voraus), der Text steht rechts und nur, solange die Kamera steht. Die Linie in der Bühne
  // wird darum je Bild neu projiziert (vorher): A Schiene und Lauflinie bis in den Laptop, B aus dem Laptop bis ins Tor der mittleren Halle, C daneben heraus zur Terrasse und rechts hinaus.
  // Fortschritt: A in px (während A läuft, steht die Kamera), B und C als Bogenlänge im Raum (die Kamera steht auch dort, wenn der Punkt fährt; die Länge im Bild folgt der Kamera); C hinter dem Ende des Weges (Ausgang) wieder in px.
  shop: {
    cfg: SHOP, bau: "shops",
    region(h) {
      const M = h.M, B = SHOP.buehne, tl = Math.min(...h.texte.map(t => t.offsetLeft || M.BW));
      const r = { x0: V.rand + B.links, x1: tl - B.luft, y0: bandY(h, B.oben), y1: bandY(h, 1 - B.unten) };
      // Halt hallen (Runde 2, 22.11.2026, Erik: „oben und rechts fast ein halbes Bild leeres Papier“): dort steht kein Text (lage.js SHOP.halte, Text hallen erst an der Terrasse), der Ausschnitt reicht
      // spiegelbildlich zur Schiene über die ganze Spalte; die anderen Halte bleiben links der Textspalte
      // Polish P3 (A2/C5): an den Hallen steht jetzt ein Text (Halt haendler), der Ausschnitt endet wie an den anderen Halten vor der Textspalte (die volle Spalte von Runde 2 gilt nicht mehr)
      // Reparatur R3 (S3, 23.11.2026, Befund „Halt an den Hallen ohne Text, Hallen klein“): solange der Platz haendler leer ist (der Wortlaut kommt mit dem neuen Inhalt), gilt wieder die volle
      // Spalte von Runde 2 (spiegelbildlich zur Schiene); sobald er Text trägt, endet der Ausschnitt von selbst vor der Textspalte
      const H = SHOP.hallenAusschnitt, th = h.texte.find(t => t.dataset.halt === "haendler"), leer = !th || !th.textContent.trim();
      r.hallen = { ...r, ...(leer && !V.k ? { x1: V.x0 + V.x1 - r.x0 } : {}), y0: bandY(h, H.oben), y1: bandY(h, 1 - H.unten) };
      // Reparaturrunde 5 (M1, Befund: in flachen Fenstern lag der Lieferschein am Ende des Halts palette über dem Text): Zeilen der Texte in Bühnenpixeln mit ihrem Halt, gemessen wie
      // bei Migration (ohne den Versatz des Ein- und Ausblendens); buehne3d.js shops hält den Lieferschein damit unter der Schrift (frei)
      if (!V.k) {
        const br = h.buehne.getBoundingClientRect(), texte = [];
        h.texte.forEach((t, j) => {
          const tf = getComputedStyle(t).transform, dy = tf && tf !== "none" ? new DOMMatrixReadOnly(tf).m42 : 0, halt = h.cfg.halte[j] && h.cfg.halte[j].name;
          for (const q of textRechtecke(t)) if (q.width > 1 && q.height > 1) texte.push({ halt, x0: q.left - br.left, x1: q.right - br.left, y0: q.top - br.top - dy, y1: q.bottom - br.top - dy });
        });
        r.texte = texte; r.luft = SHOP.frei; r.spitze = Math.min(V.x1, r.x1 + LINIE.spitze);   // die Spitze der Linie bleibt bis dorthin im Bild (spitzeRand)
      }
      return r;
    },
    // Scrollstand → szT aus den Schritten (ablauf.js SHOP_PLAN, lage.js SHOP.weg)
    zeit(h) { return zeitT(h); },
    weg(h, r) {
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`, "M0,0", "M0,0"], knoten: [], exitX: V.sL };
      h.wegS = h.szene.weg(V.sL, AUS_NAH, 22);                                    // Ausgang dicht hinter dem Ende des Weges (AUS_NAH)
      const g = h.szene.linie(zeitVon(yS, h.M.zeit));
      // Ausgang: wie ihn die Kamera am letzten Halt zeigt (dort läuft C hinaus; der Verbinder beginnt dort, AUS_NAH)
      return { d: [g.A, g.B, g.C], knoten: g.knoten, exitX: h.szene.linie(S(h, "ausgang").t0).exitX };
    },
    // Geometrie der Linie für die Kamera zur Zeit t in die Pfade schreiben; Ergebnis: aktuelle Längen
    geo(h, t) {
      const g = h.szene.linie(t), P = h.pfade;
      P[0].setAttribute("d", g.A); P[1].setAttribute("d", g.B); P[2].setAttribute("d", g.C);
      h.geo = { g, len: [P[0].getTotalLength(), P[1].getTotalLength(), P[2].getTotalLength()], t };
      return h.geo;
    },
    strecken(h, s0) {
      const M = h.M, P = h.pfade, k = h.kugel, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: P[0], len: h.weg.len[0], kn: steigend([[s0, 0], [ende, h.weg.len[0]]]), kugel: k }];
      const sv = t => zeitVon(t, M.inv), mk = h.wegS.marken;
      const lA = h.lA = this.geo(h, S(h, "vorspann").t1).len[0];                           // Kamera am Halt laptop (steht, solange A läuft)
      const L = this.geo(h, zeitVon(yS, M.zeit)).len;                               // Pfade und Längen für den jetzigen Scrollstand
      const iB = SHOP_PUNKT.findIndex(q => q[1] === "laptop_aus"), jB = SHOP_PUNKT.findIndex(q => q[1] === "halle"), jC = SHOP_PUNKT.findIndex(q => q[1] === "halle_aus");
      // C: Bogenlänge ab halle_aus mit dem Punkt (ablauf.js SHOP_PUNKT, Schritte heraus, an-haus, ausgang), danach bis ans Ende des Weges (mk.ende) und in den Ausgang (mk.ende + 1)
      const kC = SHOP_PUNKT.slice(jC).map(([t, n]) => [sv(t), mk[n]]);
      // Ende des Schritts ausgang: an der Ecke des Ausgangs (Anteil des Ausgangs in der Ebene des Bildes; Kamera am Halt Terrasse, sie steht im Schritt)
      const Ga = this.geo(h, S(h, "ausgang").t0), eck = eckLaenge(P[2], Ga.len[2], Ga.g.lenC0), qa = kC[kC.length - 1];
      if (Ga.len[2] > Ga.g.lenC0 + 1) qa[1] = mk.ende + kl((eck - Ga.g.lenC0) / (Ga.len[2] - Ga.g.lenC0));
      kC.push([ende, mk.ende + 1]);
      return [
        // A ohne innen (Runde 9, 23.11.2026, Regel „genau ein roter Punkt“): am Halt laptop sitzt der Punkt sichtbar im Knoten am Bügel vor dem Laptop (lage.js wegShop)
        { el: P[0], dyn: 0, len: L[0], kn: marken(h, s0, lA, [["vorspann", lA]]), kugel: k },
        // B ohne innen (Runde 6, 22.11.2026, Regel „genau ein roter Punkt“): im Halt haendler sitzt der Punkt sichtbar im Ring am Tor statt unsichtbar hinter der dunklen Torfläche;
        // C beginnt am selben Knoten (buehne3d.js linie, start kB), der Punkt springt also nicht
        { el: P[1], dyn: 1, len: L[1], kn: steigend(SHOP_PUNKT.slice(iB, jB + 1).map(([t, n]) => [sv(t), mk[n]])), kugel: k },
        { el: P[2], dyn: 2, len: L[2], kn: steigend(kC), kugel: k }
      ];
    },
    // je Bild: Kamera folgt dem Scrollstand, die Linie wird neu projiziert (nur, wenn die Bühne nahe ist)
    vorher(h) {
      if (!h.szene || !h.M || !h.str.length) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const t = zeitVon(y, h.M.zeit); if (h.geo && h.geo.t === t) return;
      const G = this.geo(h, t);
      h.str.forEach((s, i) => { s.len = G.len[i]; s.ist = -2; });
      // Knoten, deren Gerät noch nicht steht, ausblenden (Runde 1, 22.11.2026: kein Knoten ohne Gerät; lage.js SHOP.knotenAb: Laptop, Tor der mittleren Halle). Fährt die Kamera weiter,
      // laufen sie mit ihrem Gerät links aus dem Bild (Runde 9)
      const b = zeitVon(t, SHOP_B), ab = SHOP.knotenAb || [];
      G.g.knoten.forEach((p, j) => { const c = h.weg.knoten[j]; if (c) { c.setAttribute("cx", f(p[0])); c.setAttribute("cy", f(p[1])); c.style.display = b < (ab[j] || 0) ? "none" : ""; } });
    },
    // gezeichnete Länge einer Strecke aus ihrem Fortschritt v (A: px; B, C: Bogenlänge im Raum; C hinter dem Ende des Weges: Anteil des Ausgangs in der Ebene des Bildes)
    laenge(h, s, v) {
      const g = h.geo.g, mk = h.wegS.marken;
      if (s.dyn === 1) return g.lenB(v);
      if (s.dyn === 2) return v <= mk.ende ? g.lenC(v) : g.lenC0 + (v - mk.ende) * (s.len - g.lenC0);
      // A ganz, sobald der Punkt im Knoten ist (Runde 9: in der Fahrt ändert sich die Länge von A im Bild mit Abstand und Höhe der Kamera; vorher fehlte dann ein Stück vor dem Knoten)
      return s.dyn === 0 && v >= h.lA - .5 ? s.len : Math.min(v, s.len);
    },
    knoten(h) { if (!h.szene) return; h.weg.knoten.forEach((c, j) => c.classList.toggle("an", h.str[j].l >= h.str[j].len - .5)); },
    // Kamerafahrten (ablauf.js SHOP_KAM): fahrtAnteil nimmt währenddessen die Vorschau-Linien zurück
    kamBei: shopKamBei
  },
  // Haus 4: Schnittstellen. Die Modelle stehen als Fries über den Texten (Texte darunter links). Erster Halt vorspann (Überschrift und Zeile unter dem Fries, kein Vorlauf, wie shop):
  // das erste Brett baut sich darüber auf, A läuft in den Fuß des Website-Bildschirms. Feste Kamera; im Schritt pan (zwischen erp und wbg) gleitet das Bild als Ganzes von Lage 1 (erstes Brett,
  // hoch im Bild) zu Lage 2 (zweites Brett, eigener Maßstab): Bildausschnitt der Kamera (buehne3d.js lage) und die Ebene der Bühnenlinie (Pfade, Knoten, Schilder; hier per transform)
  // rücken gleich, die Pfade selbst bleiben fest. Strich, Punkt und Knoten werden gegen den Maßstab gerechnet (--sk), damit sie so stark bleiben wie die Linie der Seite.
  // A Schiene von oben links in den Fuß des Website-Bildschirms, B vorn hinaus auf die Bodenlinie, Halt vor der Warenwirtschaft, dann zum Fuß des Portals (rechts außerhalb des Bildes; erst danach schiebt sich das Bild dorthin), C vor die Login-Tafel und rechts hinaus.
  // Runde 9 (23.11.2026, Erik: „nach rechts weiter rüber gehen“): auch die Schiene gehört zum Bild und läuft im Schritt pan mit dem ersten Brett links aus dem Fenster (Runden 4 bis 8 stand sie
  // fest, und Modelle, Schilder und Knoten blendeten an ihr streifenweise aus). Der Punkt sitzt sichtbar im Andockring statt unsichtbar im Gerät (punktBei, SST.punkt). rb: Radius der Ecken in der
  // Bühne (px im gedachten Bild).
  sst: {
    cfg: SST, bau: "schnittstellen", rb: 22,
    region(h) {
      // Reparatur R3 (S5/Zusatz kleine Fenster): die Bodenlinie liegt höchstens so tief, dass der höchste Text (gemessen) mit B.fuss px Abstand über dem unteren Rand der Bühne endet
      const B = SST.buehne, hoch = Math.max(0, ...h.texte.map(t => t.offsetHeight || 0));
      const y1 = Math.round(Math.min(bandY(h, 1 - B.unten), h.M.by0 + h.M.bH - B.luft - hoch - (B.fuss || 0)));
      h.texte.forEach(t => { t.style.top = y1 + B.luft + "px"; });                  // Texte unter der Bodenlinie
      return { x0: V.rand + B.links, x1: V.x1 - B.rechts, y0: bandY(h, B.oben), y1, aus: V.exitX - eckSatz(LINIE.radius) - LINIE.frei - 40 };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js SST_PLAN, lage.js SST.weg)
    zeit(h) { return zeitT(h); },
    weg(h, r) {
      const g = h.svg.querySelector(".b-schilder"); if (g) g.textContent = "";
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`, "M0,0", "M0,0"], knoten: [], exitX: V.sL };
      // Handy (ERZ, 30.11.2026, Befund „zweite Linie neben der Schiene, Punkt fehlt im Anlauf“): die Ebene steht im Anlauf im Bildausschnitt web (Maßstab um 2, buehne3d.js fokusSst), die Schiene
      // des Weges (gedacht in Lage 1) lag dort gut 30 px rechts der Schiene der Seite und wurde vom Zuschnitt verdeckt. Am Handy beginnt A darum im Bild des Anlaufs genau auf der Schiene der
      // Seite (x = HANDY.linie.x, y −6 der Bühne), die erste Ecke mit dem Radius der Seite; h.erzK: Maßstab dort (marken rechnet den Anlauf damit in Längen des Pfades um)
      let an = null; h.erzK = 1;
      if (V.k) {
        const M = h.M, R = M.region, dy = (R.y0 + R.y1 - M.bh) / 2, g = h.szene.lage(zeitVon(M.gTop, M.zeit));
        an = { x: (HANDY.linie.x - g.x) / g.k, y: (-6 - g.y - dy) / g.k, r: HANDY.linie.radius / g.k }; h.erzK = g.k;
      }
      const vz = V.k ? (z => ({ x: z.x, y: z.y - z.dy }))(verbZiel(h)) : null;     // Ziel des Verbinders im Rahmen der Kamera (die Szene rechnet es in den Bildausschnitt b2 um)
      const w = h.wegS = h.szene.weg(V.sL, V.exitX, this.rb, an, vz);
      // Namen der Geräte als Schilder über den Geräten (erscheinen mit der Front des Geräts)
      h.schilder = w.schilder.map(q => {
        const t = d.createElementNS(NS, "text"); t.setAttribute("x", f(q.x)); t.setAttribute("y", f(q.y - SST.buehne.schild)); t.textContent = q.text.toLocaleUpperCase("de-DE");
        g.appendChild(t); return { el: t, on: q.on, an: null, x: q.x };
      });
      h.pan = null;
      // Texte luft px unter der Bodenlinie ihrer Lage (Halte vor wbg: Lage 1, das erste Brett steht höher)
      const [L1] = h.szene.lagen, iW = h.cfg.halte.findIndex(q => q.name === "wbg"), y1 = h.M.region.y1;
      if (!klein.matches) h.texte.forEach((t, i) => { t.style.top = Math.round(y1 + (i < iW ? L1.y : 0) + SST.buehne.luft) + "px"; });
      // fünfter Knoten (Runde 4): der Austritt von C rechts aus dem Fuß des Portals (Ein- und Ausstieg liegen dort weit auseinander, wie am Röhrenmonitor der Migration); vorher kam C ohne Knoten aus dem Fuß
      const c0 = String(w.C).match(/^M(-?[\d.]+),(-?[\d.]+)/), kC = c0 ? [+c0[1], +c0[2]] : w.knoten[2];
      return { d: [w.A, w.B, w.C], knoten: [...w.knoten, kC], exitX: w.exitX };
    },
    strecken(h, s0) {
      const M = h.M, P = h.pfade, k = h.kugel, L = h.weg.len, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: P[0], len: L[0], kn: steigend([[s0, 0], [ende, L[0]]]), kugel: k }];
      const w = h.wegS, a = S(h, "an-erp"), b = fahrtAb(h, "an-wbg"), c = fahrtAb(h, "an-login"), lR = Math.max(w.lErp, randLaenge(P[1], L[1], spitzeRand(h)));
      // Runde 4 (Regel „genau ein roter Punkt“): A und B ohne innen – am Ende von A und B sitzt der Punkt sichtbar im Andockring (Fuß des Website-Bildschirms, Fuß des Portals) statt unsichtbar im Gerät;
      // C beginnt erst nach dem ersten Anteil durchFuss des Schritts an-login, so lange gleitet der Punkt durch den Fuß des Portals an den Anfang von C (punktBei)
      return [
        { el: P[0], len: L[0], kn: marken(h, s0, L[0], [["vorspann", L[0]]]), kugel: k },                   // A endet im Schritt vorspann (der Punkt sitzt im Ring am Fuß)
        // B: vor die Warenwirtschaft, dort warten (erp), dann bis in den Fuß des Portals (rechts außerhalb des Bildes; danach schiebt sich das Bild dorthin)
        // Im Schritt an-wbg läuft die Spitze nur so weit, wie sie im Bild bleibt (lR: am rechten Fensterrand); der Rest des Weges liegt außerhalb und wird zu Beginn der Verschiebung (pan) gesetzt, dort hält der Rand die Spitze, bis das Bild nachrückt
        // Reparaturrunde 5 (S5, Befund Schlussdurchsicht 2: „im Verschub wartet der Punkt am äußersten Rand, die rechte Hälfte ist leer“): in an-wbg fährt die Spitze nur ein Stück vom Halt erp
        // weiter (halb bis zum Rand), den Rest bis in den Fuß des Portals fährt sie IN der Verschiebung im Takt des Bildes (SST_PAN, buehne3d.js panU): das erste Brett läuft links hinaus,
        // das zweite kommt dem Punkt entgegen, er steht nie am Fensterrand vor leerem Papier
        { el: P[1], len: L[1], kn: (() => { const l1 = w.lErp + (lR - w.lErp) * SST.punkt.vorPan, p = S(h, "pan"), kn = [[a.a, 0], [a.e, w.lErp], [b.a, w.lErp], [b.e, l1]];
          for (let j = 1; j <= 24; j++) { const y = p.a + (p.e - p.a) * j / 24; kn.push([y, l1 + (L[1] - l1) * h.szene.panU(zeitVon(y, M.zeit))]); }
          return steigend(kn); })(), kugel: k },
        // Handy (ERZ): C läuft vom Halt login nach rechts über den Fensterrand hinaus an die rechte Schiene, dort hinunter und in der Lücke unter dem Text nach links an die Schiene (buehne3d.js schnittstellen weg,
        // verbMarken); die Brettkante liegt im Bildausschnitt b2 außerhalb des Fensters, ein Ausgang über sie hinunter hinge am Rand des Feldes abgeschnitten über dem Text. Lage des Bildes am Ende: b2 (Fenster der Bühne = g.y + dy + Maßstab · y)
        { el: P[2], len: L[2], kn: V.k ? verbMarken(h, steigend([[c.a + Math.round(c.w * SST.punkt.durchFuss), 0], [c.e, w.lLogin]]), P[2], L[2], w.lLogin, yy => { const R = M.region, g = h.szene.lage(zeitVon(S(h, "ausgang").e, M.zeit)); return g.y + (R.y0 + R.y1 - M.bh) / 2 + g.k * yy; }, w.xr === null ? V.sL : w.xr)
          : steigend([[c.a + Math.round(c.w * SST.punkt.durchFuss), 0], [c.e, w.lLogin], [S(h, "ausgang").a, w.lLogin], [S(h, "ausgang").e, eckLaenge(P[2], L[2], w.lLogin)], [ende, L[2]]]), kugel: k }
      ];
    },
    // Punkt im Fuß des Portals (Ende von B): mit Beginn des Schritts an-login gleitet er auf dem Anteil SST.punkt.durchFuss des Schritts durch den Fuß an die Stelle, an der C herauskommt
    // (Ein- und Ausstieg liegen am Portal weit auseinander); sonst undefined = auf der Linie
    punktBei(h, s, l) {
      if (!h.szene || !h.str || s !== h.str[1] || l < s.len - .5) return undefined;
      const c = fahrtAb(h, "an-login"), u = (yS - c.a) / Math.max(1, c.w * SST.punkt.durchFuss);
      if (u <= 0) return undefined;
      const v = kl(u), e = v * v * (3 - 2 * v), [ax, ay] = h.wegS.knoten[2], P = h.pfade[2].getPointAtLength(0);
      return [ax + (P.x - ax) * e, ay + (P.y - ay) * e];
    },
    // Knoten: Fuß des Website-Bildschirms, Halt vor der Warenwirtschaft, Fuß des Portals (Einstieg), Halt vor der Login-Tafel, Austritt aus dem Fuß des Portals (an, sobald der Punkt dort angekommen ist: Beginn von C)
    knoten(h) {
      if (!h.szene) return;
      const [A, B, C] = h.str, K = h.weg.knoten, w = h.wegS;
      [A.l >= A.len - .5, B.l >= w.lErp - 1, B.l >= B.len - .5, C.l >= w.lLogin - 1, yS >= C.kn[0][0]].forEach((an, j) => K[j] && K[j].classList.toggle("an", an));
      // Runde 6 (C5 „zwei Ringe am Portal-Fuß“): am Fuß des Portals steht immer nur ein Ring, der mit dem Punkt geht – bis zum Schritt an-login der Andockring (Einstieg, Punkt darin), während
      // der Punkt durch den Fuß gleitet (SST.punkt.durchFuss), blendet er in den Austrittsring über, danach nur dieser (C kommt aus ihm). B endet dann im Fuß, nicht im Leeren.
      if (K[2] && K[4]) {
        const c = fahrtAb(h, "an-login"), v = kl((yS - c.a) / Math.max(1, c.w * SST.punkt.durchFuss)), e = v * v * (3 - 2 * v), op = [, , 1 - e, , e];
        for (const j of [2, 4]) {
          const t = op[j] >= 1 ? null : String(f(op[j] * 100) / 100);
          if (K[j].getAttribute("opacity") !== t) { if (t === null) K[j].removeAttribute("opacity"); else K[j].setAttribute("opacity", t); }
        }
      }
    },
    knotenVon: ["vorspann", "an-erp", "an-wbg", "an-login", "an-login"],
    // je Bild: Ebene der Linie mit dem Bild verschieben (Pfade, Knoten, Schilder, Schiene: alles rückt mit), Schilder mit den Geräten zeigen (nur, wenn die Bühne nahe ist). Über der Höchstbreite
    // blendet die Spalte die Ebene an ihren Rändern weich aus (stil.css html.spalte .buehne)
    vorher(h) {
      if (!h.szene || !h.M) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const t = zeitVon(y, h.M.zeit), g = h.szene.lage(t), b = h.szene.bAt(t), sk = g.k.toFixed(4), p = f(g.x) + "," + f(g.y) + "," + sk;
      if (p !== h.pan) {
        h.pan = p; const st = h.svg.style;
        st.transformOrigin = "0 0"; st.transform = `translate(${f(g.x)}px,${f(g.y)}px) scale(${sk})`; st.setProperty("--sk", sk);
        h.kugel.setAttribute("r", f(7 / g.k)); h.weg.knoten.forEach(c => c.setAttribute("r", f(5 / g.k)));
      }
      for (const q of h.schilder || []) { const an = b >= q.on; if (an !== q.an) { q.an = an; q.el.classList.toggle("an", an); } }
    }
  },
  // Haus 4b: Gestaltung. Feste Kamera, keine Fahrt: links die Staffelei mit den vier Tafeln, dahinter die Wand mit Fenster und Baum, rechts die Texte (wie Shops). Eine Strecke: Schiene von oben, Bodenlinie vor den Füßen,
  // links neben der Ablage hinauf, auf der Ablage unter den Tafeln von Halt zu Halt (staffelei, novum, audi, plakat; der Punkt kommt an, dann klappt die Tafel), rechts hinunter, am Boden hinaus.
  // Erster Halt vorspann (Überschrift und Zeile, wie shop; kein Vorlauf, der Verbinder quert im oberen Abstand des Abschnitts): die Staffelei baut sich daneben auf, der Punkt läuft bis auf
  // den ersten Halt der Ablage; staffelei teilt sich diesen Halt (Halt der Ablage j = i − 1, vorspann 0).
  ges: {
    cfg: GES, bau: "gestaltung",
    region(h) {
      const M = h.M, B = GES.buehne, tl = Math.min(...h.texte.map(t => t.offsetLeft || M.BW));
      return { x0: V.rand + B.links, x1: tl - B.luft, y0: bandY(h, B.oben), y1: bandY(h, 1 - B.unten) };
    },
    // Scrollstand → b aus den Schritten (ablauf.js GES_PLAN, lage.js GES.weg): b läuft nur in den Animationen, in den Fahrten steht das Bild
    zeit(h) { return stuetz(h.M, q => q.b); },
    // Ausgang (Polish R2, A6/B2): aus dem Bügel hinter der Staffelei geradeaus hinunter aus der Bühne (x = P.xR), nicht mehr am Boden bis an den rechten Spaltenrand; der Verbinder quert von dort
    weg(h, r) {
      const M = h.M;
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`], knoten: [], exitX: V.sL };
      const P = h.szene.punkte(), yB = P.boden, yA = P.yAb, a = [V.sL, V.k ? (h.startY = verbStart(h)) : -6], X = P.xR;
      const vorn = [[V.sL, yB], [P.xL, yB], [P.xL, yA]];
      // Handy (30.11.2026, dritter Anlauf, Verbinder rechts): auf der Ablage geradeaus über das Ende der Ablage hinaus nach rechts an die rechte Schiene, dort hinunter am Text vorbei, in der Lücke unter dem Text
      // quer nach links an die Schiene der Seite und an ihr weiter (verbZiel, verbMarken). Ecken am Verbinder mit dem Radius der Schiene. Der Weg endet 60 px unter der Querung (unter der Schiene der Seite)
      const z = V.k ? verbZiel(h) : null, yQ = z ? z.y - z.dy : 0;
      const eF = V.k ? [...vorn, [z.x, yA], [z.x, yQ], [V.sL, yQ], [V.sL, yQ + 60]] : [...vorn, [X, yA], [X, M.bh + 30]], RF = V.k ? [r, r, r, z.r, z.r, z.r, 0] : r;
      const dd = `M${f(a[0])},${f(a[1])}` + ecken(a, eF, RF), TF = eckSaetze(a, eF, RF);
      // Länge bis zu jedem Halt: Teilweg bis dorthin messen (der Halt liegt auf dem geraden Stück der Ablage); die Ecken des Teilwegs haben die Setzstrecken des ganzen Weges (TF)
      const p = h.pfade[0];
      h.halte = P.docks.map(x => { p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, [...vorn, [x, yA]], [...TF.slice(0, vorn.length), 0], { satz: true })); return { x, y: yA, l: p.getTotalLength() }; });
      return { d: [dd], knoten: h.halte.map(q => [q.x, q.y]), exitX: X };
    },
    // Fahrten des Punktes: lauf auf die Ablage unter die erste Tafel, an-novum, an-audi, an-plakat zur nächsten Tafel (in den Animationen steht er unter ihr), ausgang rechts hinunter und hinaus
    strecken(h, s0) {
      const M = h.M, l0 = h.weg.len[0];
      if (!h.szene) return [{ el: h.pfade[0], len: l0, kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, l0]]), kugel: h.kugel }];
      const Lg = h.halte.map(q => q.l);                                                   // Länge bis zu den vier Halten auf der Ablage
      const fo = [["lauf", Lg[0]], ["an-novum", Lg[1]], ["an-audi", Lg[2]], ["an-plakat", Lg[3]]];
      // Handy (ERZ): Verbinder rechts und quer an die Schiene statt Ausgang nach unten (weg, verbMarken)
      const kn = marken(h, s0, Lg[0], fo, V.k ? null : ["ausgang", M.gBot - LINIE.hoehe * V.vh, l0, eckLaenge(h.pfade[0], l0, Lg[3])]);
      return [{ el: h.pfade[0], len: l0, kn: V.k ? verbMarken(h, kn, h.pfade[0], l0, Lg[3], y => (M.region.y0 + M.region.y1 - M.bh) / 2 + y) : kn, kugel: h.kugel }];
    },
    knoten(h) { if (!h.szene) return; const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i] && h.weg.knoten[i].classList.toggle("an", s.l >= q.l - 1)); },
    knotenVon: ["lauf", "an-novum", "an-audi", "an-plakat"]
  },
  // Haus 5: Betreuung. Der Text steht links, die Kamera fährt von Motiv zu Motiv (Bildschirm, Uhr, Kalender, Schildchen; Muster shop), jedes Motiv füllt den Ausschnitt rechts der Textspalte. Die Linie wird je Bild neu projiziert (vorher): A Schiene und Bodenlinie in den Fuß des Bildschirms, B in den Fuß der Uhr, C in den Fuß
  // des Kalenders, D vor die Schildchen, E rechts hinaus. A und E in px (die Kamera steht, solange sie laufen), B bis D als Bogenlänge im Raum (sie laufen während der Fahrten).
  // Die Namen der Belege stehen als HTML (.belege li im Text beleg) rechts neben den Schildchen, Lage aus der Kamera des Halts beleg, Zeit aus b.
  // Erster Halt vorspann (Überschrift und Zeile, wie shop; kein Vorlauf, der Verbinder quert im oberen Abstand des Abschnitts): die Kamera steht am Bildschirm, er baut sich daneben auf,
  // A läuft in seinen Fuß (A endet im Schritt vorspann).
  // Links der Schiene zeichnet die Bühne nichts (buehne3d.js linie: die Bodenlinie beginnt an der Ecke der Schiene, Knoten dort sind aus).
  bet: {
    cfg: BET, bau: "betreuung",
    // Kamerafahrten (ablauf.js BET_KAM): wie shop, Vorschau-Linien zurück (fahrtAnteil); am Handy dazu die Blende an der Schiene (lage.js BET.handy.maske)
    kamBei: betKamBei,
    region(h) {
      const B = BET.buehne, y1 = Math.round(bandY(h, 1 - B.unten));
      const rechts = Math.max(...h.texte.map(t => t.offsetLeft + t.offsetWidth));
      return { x0: rechts + B.spalte, x1: V.x1 - B.rechts, y0: bandY(h, B.oben), y1 };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js BET_PLAN, lage.js BET.weg)
    zeit(h) { return zeitT(h); },
    weg(h, r) {
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`], knoten: [], exitX: V.sL };
      h.wegS = h.szene.weg(V.sL, AUS_NAH, 22);                                    // Ausgang dicht hinter dem Halt beleg (AUS_NAH, buehne3d.js betreuung linie)
      this.belege(h);
      const g = h.szene.linie(zeitVon(yS, h.M.zeit));
      // Ausgang: wie ihn die Kamera am letzten Halt zeigt (dort läuft E hinaus)
      return { d: [g.A, g.B, g.C, g.D, g.E], knoten: g.knoten, exitX: h.szene.linie(S(h, "ausgang").t0).exitX };
    },
    // Namen der Belege über die Schildchen legen (Bühnenpixel → Lage im Text beleg; Tafel und Bühne teilen dieselbe Rasterzelle)
    belege(h) {
      const tb = h.texte[h.cfg.halte.findIndex(q => q.name === "beleg")], li = [...tb.querySelectorAll(".belege li")], P = h.szene.belege();
      h.belegeLi = li.map((el, i) => {
        const q = P[i]; if (!q) return null;
        el.style.left = f(q.x - tb.offsetLeft) + "px"; el.style.top = f(q.y - tb.offsetTop) + "px";
        return { el, on: q.on, an: null };
      }).filter(Boolean);
    },
    // Bogenlänge q (zwischen a und b) auf dem Pfad i (B, C, D), bis zu der seine Spitze bei der Kamera zur Zeit t im Bild bleibt (am rechten Fensterrand); b, wenn der ganze Weg im Bild liegt
    randBogen(h, i, t, a, b) {
      const G = this.geo(h, t), l = randLaenge(h.pfade[i], G.len[i], spitzeRand(h));
      if (l >= G.len[i] - .5) return b;
      let lo = a, hi = b;
      for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (G.g.len[i](m) <= l) lo = m; else hi = m; }
      return lo;
    },
    // Geometrie der Linie für die Kamera zur Zeit t in die Pfade schreiben; Ergebnis: aktuelle Längen
    geo(h, t) {
      const g = h.szene.linie(t), P = h.pfade, D = [g.A, g.B, g.C, g.D, g.E];
      P.forEach((p, i) => p.setAttribute("d", D[i]));
      h.geo = { g, len: P.map(p => p.getTotalLength()), t };
      return h.geo;
    },
    strecken(h, s0) {
      const M = h.M, P = h.pfade, k = h.kugel, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: P[0], len: h.weg.len[0], kn: steigend([[s0, 0], [ende, h.weg.len[0]]]), kugel: k }];
      const sv = t => zeitVon(t, M.inv), mk = h.wegS.marken;
      const lA = h.lA = this.geo(h, S(h, "vorspann").t1).len[0];                          // Kamera am Halt titel (steht, solange A läuft)
      const lE = this.geo(h, S(h, "ausgang").t0).len[4], eE = eckLaenge(P[4], lE);         // Kamera am Halt beleg (steht, solange E läuft); Ecke des Ausgangs
      // Reparaturrunde 5 (S4, Befund „der Punkt fährt in jeder Fahrt bis an den Spaltenrand ins Leere“): der Punkt fährt in der Kamerafahrt q von Marke a nach b, im Takt der Kamera (derselbe
      // Anteil wie ihr Blickpunkt, mit dem Vorgriff BET.fahrt.vorgriff; buehne3d.js betreuung kamBei). Er bleibt so in der Mitte des Bildes, das alte Motiv läuft links hinaus, das neue
      // kommt ihm entgegen; nie wartet er am Rand vor leerem Papier.
      const VG = (BET.fahrt && BET.fahrt.vorgriff) || 1;
      const mit = (a, b, q) => { const Q = S(h, q), A = mk[a], B = mk[b], kn = []; for (let j = 0; j <= 24; j++) { const y = Q.a + (Q.e - Q.a) * j / 24, [ka, kb, u0] = betKamBei(zeitVon(y, M.zeit)), u = ka === kb ? (j ? 1 : 0) : 1 - (1 - u0) ** VG; kn.push([y, A + (B - A) * u]); } return steigend(kn); };
      const kB = mit("monitor_aus", "uhr_in", "kamera-uhr"), kC = mit("uhr_aus", "kal_in", "kamera-kalender"), kD = mit("kal_aus", "beleg", "kamera-beleg");
      const L = this.geo(h, zeitVon(yS, M.zeit)).len;                                // Pfade und Längen für den jetzigen Scrollstand
      return [
        // ohne innen (Runde 9, Regel „genau ein roter Punkt“): an den Halten sitzt der Punkt sichtbar im Knoten am Bügel vor dem Fuß (lage.js wegBet)
        { el: P[0], dyn: 0, len: L[0], kn: marken(h, s0, lA, [["vorspann", lA]]), kugel: k },
        { el: P[1], dyn: 1, bogen: true, len: L[1], kn: kB, kugel: k },
        { el: P[2], dyn: 2, bogen: true, len: L[2], kn: kC, kugel: k },
        { el: P[3], dyn: 3, bogen: true, len: L[3], kn: kD, kugel: k },
        { el: P[4], dyn: 4, len: L[4], kn: steigend([[S(h, "ausgang").a, 0], [S(h, "ausgang").e, eE], [ende, lE]]), kugel: k }
      ];
    },
    // je Bild: Kamera folgt dem Scrollstand, die Linie wird neu projiziert, die Namen der Belege erscheinen mit ihren Fotos (nur, wenn die Bühne nahe ist)
    vorher(h) {
      if (!h.szene || !h.M || !h.str.length) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const t = zeitVon(y, h.M.zeit), b = h.szene.bAt(t);
      for (const q of h.belegeLi || []) { const an = b >= q.on; if (an !== q.an) { q.an = an; q.el.classList.toggle("an", an); } }
      if (h.geo && h.geo.t === t) return;
      const G = this.geo(h, t);
      h.str.forEach((s, i) => { s.len = G.len[i]; s.ist = -2; });
      G.g.knoten.forEach((p, j) => { const c = h.weg.knoten[j]; if (c) { c.setAttribute("cx", f(p[0])); c.setAttribute("cy", f(p[1])); } });
    },
    // gezeichnete Länge einer Strecke aus ihrem Fortschritt v (A, E: px; B, C, D: Bogenlänge im Raum)
    // A ganz, sobald der Punkt im Knoten ist (wie shop: in den Fahrten ändert sich seine Länge im Bild)
    laenge(h, s, v) { return s.bogen ? h.geo.g.len[s.dyn](v) : s.dyn === 0 && v >= h.lA - .5 ? s.len : Math.min(v, s.len); },
    knoten(h) { if (!h.szene) return; h.weg.knoten.forEach((c, j) => c.classList.toggle("an", h.str[j].l >= h.str[j].len - .5)); },
    knotenVon: ["vorspann", "kamera-uhr", "kamera-kalender", "kamera-beleg"]
  },
  // Haus 7: Werdegang. Feste Kamera, keine Fahrt: die Treppe steigt von links unten nach rechts oben, der Text steht links oben in der freien Ecke darüber. Erster Halt vorspann (Überschrift
  // und Zeile, wie shop; kein Vorlauf): die Treppe baut sich daneben auf, der Punkt läuft die Schiene hinunter und am Boden bis an den Fuß der Setzstufe 1. Eine Strecke: Schiene von oben,
  // am Boden zur Setzstufe 1, dann als Treppenfigur (Setzstufe hinauf, auf der Trittstufe knapp hinter der Vorderkante nach rechts) von Halt zu Halt (vor dem Zeichen der Stufe),
  // über die oberste Trittfläche hinaus, rechts hinunter. Ecken an den Stufen klein (WER.linie.klein), an Schiene und Ausgang LINIE.radius.
  wer: {
    cfg: WER, bau: "werdegang",
    region(h) {
      const B = WER.buehne;
      h.texte.forEach(t => { t.style.top = ""; });
      return { x0: V.rand + B.links, x1: V.exitX - eckSatz(LINIE.radius) - LINIE.frei - B.rechts, y0: bandY(h, B.oben), y1: bandY(h, 1 - B.unten) };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js WER_PLAN, lage.js WER.weg): Aufbau −10 … 0, Halt i von 10 · i bis 10 · i + 10 (Halt 0 vorspann), die Zeichen stehen im Fenster WER.phase[…].ev auf
    zeit(h) { return zeitT(h); },
    // Texte über den Zeichen halten: reicht ein Text bis an ein Zeichen unter ihm, rücken die Texte hinauf (wie nw)
    // Reparaturrunde 3 (Zusatzprüfung kleine Fenster, 1366 × 768: der lange Text der Stufe 2 reichte auch ganz oben noch in die Pixelkachel): bleibt nach dem Hinaufrücken gemessen eine
    // Überdeckung, wird die Treppe kleiner – der Ausschnitt verliert oben so viel, wie fehlt, links im selben Verhältnis (die Treppe rückt dabei nach rechts unter den Texten weg), mehrmals,
    // höchstens bis WER.buehne.kleinst seiner Höhe. Ergebnis: die Bildpunkte der Treppe nach dem letzten Einpassen
    luft(h, hol) {
      let P = hol();
      if (klein.matches) return P;                                                   // Handy: die Texte stehen unter dem Modellfeld (handyLage), nicht in der Bühne
      const M = h.M, frei = 26, R = M.region, h0 = R.y1 - R.y0, w0 = R.x1 - R.x0, yMax = R.y1 - h0 * WER.buehne.kleinst;
      const ueber = P => {
        let n = 0;
        for (const t of h.texte) {
          const x0 = t.offsetLeft, x1 = x0 + t.offsetWidth, y1 = t.offsetTop + t.offsetHeight;
          for (const z of [...P.zeichen, ...(P.stufen || [])]) if (z.x1 > x0 && z.x0 < x1) n = Math.max(n, y1 + frei - z.y0);
        }
        return n;
      };
      const setzen = P => {
        h.texte.forEach(t => { t.style.top = ""; });
        const zuviel = ueber(P);
        if (zuviel > 0) h.texte.forEach(t => { t.style.top = Math.max(M.bh * .03, t.offsetTop - zuviel) + "px"; });
        return ueber(P);
      };
      let rest = setzen(P);
      for (let i = 0; i < 8 && !klein.matches && rest > .5 && R.y0 < yMax - .5; i++) {
        const d = Math.min(yMax - R.y0, rest + 1);
        R.y0 += d; R.x0 += d * w0 / h0;
        h.szene.passen(M.BW, M.bh, R); P = hol(); rest = setzen(P);
      }
      if (rest > .5 && !klein.matches) console.warn("[gesamt] Werdegang: Text reicht in ein Zeichen", f(rest));
      return P;
    },
    // Weg aus den Bildpunkten P der Treppe (in einer Lage der Drehung): Pfad d, Länge lFuss bis vor die Ecke am Fuß der Setzstufe 1, Halte { x, y, l } (Länge bis vor das Zeichen der Stufe).
    // Misst auf dem Pfadelement der Bühne (Teilwege); der Aufrufer setzt danach den endgültigen Pfad.
    bauen(h, P, r) {
      const M = h.M, X = V.exitX, a = [V.sL, -6], k = WER.linie.klein ?? r, p = h.pfade[0];
      // Ecken der Treppenfigur: an der Schiene, am Fuß der Setzstufe 1, dann je Stufe oben an der Setzstufe und am Fuß der nächsten
      let E = [[V.sL, P.boden]], R = [r];
      P.xs.forEach((x, i) => { E.push([x, i ? P.ys[i - 1] : P.boden], [x, P.ys[i]]); R.push(k, k); });
      // Handy im Zoom (01.12.2026, Erik: „auch beim Werdegang mit der Treppe ist das immer noch problematisch … sauberen Übergang“; vorher Befund M3 mit Schwelle ab): der Weg folgt der Treppe stetig.
      // Unter der Unterkante des Feldes (P.C, dort schneidet die Schere) läuft er nicht hinunter, sondern an ihr entlang; Setzstufen links der Schiene entfallen, und eine Setzstufe, die sich der Schiene
      // nähert, sinkt auf den letzten WER.handy.band px auf die Höhe ihrer Trittfläche. So biegt die Schiene immer an der Unterkante des Feldes oder auf der untersten sichtbaren Trittfläche ab, und beim
      // Gleiten von Stufe zu Stufe springt nichts (vorher fiel eine Setzstufe bei 24 px vor der Schiene schlagartig weg, und der wartende Punkt sprang an die Schiene zurück)
      const zoom = V.k && P.C != null;
      let lE = 0, lFuss, halte, j = 0, yB = 0;
      const auf = [];
      if (zoom) {
        const N = P.xs.length, lv = i => Math.min(i ? P.ys[i - 1] : P.boden, P.C);
        while (j < N - 1 && P.xs[j] <= V.sL) j++;
        const u = Math.min(1, Math.max(0, (P.xs[j] - V.sL) / WER.handy.band));
        yB = lv(j + 1) + (lv(j) - lv(j + 1)) * u;
        E = [[V.sL, yB]]; R = [r];
        for (let m = j; m < N; m++) { const lo = m === j ? yB : lv(m), hi = lv(m + 1); if (lo - hi > .5) { E.push([P.xs[m], lo], [P.xs[m], hi]); R.push(k, k); } auf[m] = E.length; }
      }
      // Handy (30.11.2026, dritter Anlauf, Verbinder rechts): über die oberste Trittfläche hinaus an die rechte Schiene (X), dort hinunter am Text vorbei, in der Lücke unter dem Text quer nach links an die Schiene
      // der Seite (verbZiel, verbMarken) und an ihr weiter; der Verbinder gehört nicht zum Bild und bleibt beim Zoomen, wo er ist (Fenster der Bühne, nur die Treppe rückt mit dem Bildausschnitt). Ecken am
      // Verbinder mit dem Radius der Schiene; der Weg endet 60 px unter der Querung (unter der Schiene der Seite)
      const z = V.k ? verbZiel(h) : null, yQ = z ? z.y - z.dy : 0, yO = E[E.length - 1][1];
      const eF = V.k ? [...E, [z.x, yO], [z.x, yQ], [V.sL, yQ], [V.sL, yQ + 60]] : [...E, [X, P.ys[P.ys.length - 1]], [X, M.bh + 30]], RF = V.k ? [...R, r, z.r, z.r, 0] : [...R, r, 0], d = `M${f(a[0])},${f(a[1])}` + ecken(a, eF, RF), TF = eckSaetze(a, eF, RF);
      // Länge eines Teilweges: die ersten n Ecken des Weges, dann gerade bis q (Setzstrecken des ganzen Weges, TF, sonst fielen die Ecken bei kurzem Rest bis zum Halt kleiner aus als am wirklichen Weg)
      const teil = (n, q) => { p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, [...E.slice(0, n), q], [...TF.slice(0, n), 0], { satz: true })); return p.getTotalLength(); };
      if (zoom) {
        // Halte links der Schiene (ihre Trittfläche ist abgeschnitten) liegen knapp vor dem Ende der Ecke an der Schiene, streng steigend: der Punkt wartet dort ganz im Feld auf der Linie; ihre Ringe bleiben
        // an ihrem Ort links der Schiene, dort schneidet der Zuschnitt sie ab. Das Zeichen auf der Trittfläche, auf die die Schiene biegt, bleibt, wo es steht (der Punkt wartet beim Gleiten vor ihm)
        lE = Math.max(1, E[0][1] - a[1] - TF[0] + ECKE.laenge * TF[0]);
        const vorE = (n, i) => lE - n * .5 - (j - 1 - i) * .5;
        lFuss = j === 0 ? teil(1, [P.xs[0], yB]) - (E.length > 1 && E[1][0] === P.xs[0] ? TF[1] : 0) - 1 : vorE(1, -1);
        halte = P.docks.map((x, i) => {
          if (i >= j) return { x, y: E[auf[i] - 1][1], l: teil(auf[i], [x, E[auf[i] - 1][1]]) };
          if (i === j - 1 && x > V.sL + 1) return { x, y: yB, l: Math.max(lE - .25, teil(1, [x, yB])) };
          return { x, y: P.ys[i], l: vorE(0, i) };
        });
      } else {
        p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, E.slice(0, 2), [TF[0], 0], { satz: true })); lFuss = p.getTotalLength() - TF[1] - 1;
        // Länge bis zu jedem Halt: Teilweg bis vor das Zeichen der Stufe i (auf dem geraden Stück der Trittstufe); Halt vorspann: bis vor die Ecke am Fuß der Setzstufe 1
        halte = P.docks.map((x, i) => ({ x, y: P.ys[i], l: teil(3 + 2 * i, [x, P.ys[i]]) }));
      }
      return { d, lFuss, halte };
    },
    weg(h, r) {
      const M = h.M;
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`], knoten: [], exitX: V.sL };
      // Texte frei von der Treppe in jeder Lage der Drehung (punkteAlle), der Weg aus der Lage am Anfang (frontal; ART.wer.vorher setzt ihn je Bild auf die Lage des Augenblicks)
      this.luft(h, h.szene.punkteAlle ? () => h.szene.punkteAlle() : () => h.szene.punkte());
      const w = this.bauen(h, h.szene.punkte(), r);
      h.lFuss = w.lFuss; h.halte = w.halte; h.werKey = null; h.werA = h.werB = null; h.werX0 = h.szene.punkte().xs[0];
      return { d: [w.d], knoten: h.halte.map(q => [q.x, q.y]), exitX: V.exitX };
    },
    // Anker auf dem Pfad (Längen): Anfang, Fuß der Setzstufe 1, die fünf Halte, Ecke des Ausgangs, Ende der Bühne (l0 − 30), Ende des Pfades; wie die Marken in strecken()
    anker(h) {
      const l0 = h.pfade[0].getTotalLength(), lU = l0 - 30, lH = h.halte[h.halte.length - 1].l;
      if (V.k) return [0, h.lFuss, ...h.halte.map(q => q.l), Math.max(lH + 1, verbLaenge(h.pfade[0], l0, lH)), l0];      // Handy: Wiedereinmündung W des Verbinders statt Ecke des Ausgangs
      return [0, h.lFuss, ...h.halte.map(q => q.l), eckLaenge(h.pfade[0], lU, lH), lU, l0];
    },
    // Durchlaufende Drehung (lage.js WER.dreh.durch): Pfad, Halte und Knoten in der Lage der Zeit; die Marken (Längen beim Bau) bildet laenge() auf die neuen Anker ab
    vorher(h) {
      if (!h.szene || !h.szene.drehBei || !WER.dreh.durch || !h.M || !h.werA || !h.str || !h.str.length || !h.weg) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      // Handy (30.11.2026, Befund „Linie folgt dem Zoom des Bildes nicht“: das Bild fährt groß auf die Zeichen der Stufen (ablauf.js WER_PLAN fok, buehne3d.js fokusWer), die Linie stand in der ganzen Treppe und lief
      // über die Zeichnungen): die Bildpunkte der Treppe werden mit dem Bildausschnitt abgebildet (wie Migration); die Schiene (x) und der Verbinder (rechte Schiene, Querung) bleiben, wo sie sind
      const t = zeitVon(y, h.M.zeit), g = V.k && h.szene.fokusBei ? h.szene.fokusBei(t) : null, key = h.szene.drehBei(t) + (g ? "|" + f(g.k * 1000) + "," + f(g.x) + "," + f(g.y) : "");
      if (key === h.werKey) return; h.werKey = key;
      let P = h.szene.punkte(t);
      if (g) P = { ...P, boden: g.y + g.k * P.boden, xs: P.xs.map(x => g.x + g.k * x), ys: P.ys.map(v => g.y + g.k * v), docks: P.docks.map(x => g.x + g.k * x) };
      // (im Zoom: Unterkante des Feldes, bauen führt den Weg stetig an ihr und an der Schiene entlang)
      if (g && V.k && Math.abs(g.k - 1) + Math.abs(g.x) + Math.abs(g.y) > 1e-3 && h.szene.feldUnten) P.C = h.szene.feldUnten() - WER.handy.kante;
      const w = this.bauen(h, P, LINIE.radius), p = h.pfade[0], s = h.str[0];
      h.lFuss = w.lFuss; h.halte.forEach((q, i) => { q.x = w.halte[i].x; q.y = w.halte[i].y; q.l = w.halte[i].l; });
      p.setAttribute("d", w.d); s.len = h.weg.len[0] = p.getTotalLength(); s.ist = -2;
      h.werB = this.anker(h);
      h.halte.forEach((q, i) => { const c = h.weg.knoten[i]; if (c) { c.setAttribute("cx", f(q.x)); c.setAttribute("cy", f(q.y)); } });
    },
    // gezeichnete Länge: v (Länge beim Bau) stückweise zwischen den Ankern auf die Anker des Augenblicks abgebildet
    laenge(h, s, v) {
      const A = h.werA, B = h.werB; if (!A || !B) return Math.min(v, s.len);
      for (let i = 1; i < A.length; i++) if (v <= A[i] || i === A.length - 1) return B[i - 1] + (B[i] - B[i - 1]) * (v - A[i - 1]) / Math.max(1e-6, A[i] - A[i - 1]);
      return v;
    },
    // Fahrten des Punktes: lauf bis an den Fuß der Setzstufe 1, hoch<k>: der Punkt klettert die Setzstufe hinauf und kommt vor dem Zeichen an (in der Animation stufe<k> steht er dort),
    // ausgang über die oberste Trittfläche hinaus
    strecken(h, s0) {
      const M = h.M, l0 = h.weg.len[0];
      if (!h.szene) return [{ el: h.pfade[0], len: l0, kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, l0]]), kugel: h.kugel }];
      // Ausgang (Runde 2, 22.11.2026: rückwärts stand am Ausgang ein Strichrest von rund 13 px unter dem Punkt): der Pfad reicht 30 px unter die Bühne (Überlappung mit dem Verbinder). Bisher fuhr
      // der Punkt bis ans Ende dieser Zugabe und sprang dann auf den Anfang des Verbinders (30 px höher), die Zugabe blieb unter ihm stehen. Jetzt endet die Fahrt an der Unterkante der Bühne
      // (dort beginnt der Verbinder, der Punkt geht ohne Sprung über), die Zugabe wächst danach unter dem Punkt auf dem Verbinder nach (gleiches Tempo: der Punkt läuft dort mit der Seite).
      const fo = [["lauf", h.lFuss], ...h.halte.map((q, i) => ["hoch" + (i + 1), q.l])], ende = M.gBot - LINIE.hoehe * V.vh, lU = l0 - 30;
      // Handy (ERZ): Verbinder rechts und quer an die Schiene statt Ausgang nach unten (bauen, verbMarken; wie Gestaltung)
      let kn = marken(h, s0, h.lFuss, fo, V.k ? null : ["ausgang", ende, lU, eckLaenge(h.pfade[0], lU, h.halte[h.halte.length - 1].l)]);
      if (V.k) kn = verbMarken(h, kn, h.pfade[0], l0, h.halte[h.halte.length - 1].l, y => (M.region.y0 + M.region.y1 - M.bh) / 2 + y, V.sL, () => h.halte[h.halte.length - 1].l);
      else kn.push([kn[kn.length - 1][0] + 30, l0]);
      h.werA = h.werB = this.anker(h);                                                    // Längen der Marken (Lage beim Bau bzw. des Augenblicks), laenge()
      return [{ el: h.pfade[0], len: l0, kn, kugel: h.kugel, dyn: 0 }];
    },
    // Knoten vor den Zeichen; ein Knoten erscheint erst, wenn seine Stufe steht (sonst hinge er beim Aufbau in der Luft; zwischen zwei Stufen ruht b um WER_BZ.ruhe vor dem nächsten Fenster)
    knoten(h) {
      if (!h.szene) return;
      const s = h.str[0], b = zeitVon(zeitVon(yS, h.M.zeit), WER_B);
      h.halte.forEach((q, i) => { const c = h.weg.knoten[i]; if (!c) return; c.classList.toggle("an", s.l >= q.l - 1); c.style.display = b >= WER_BZ.B0 + (i + 1) * WER_BZ.S - WER_BZ.ruhe - .005 ? "" : "none"; });
    }
  },
  // Haus 8: Zusammenarbeit (ZUS; Fassung nach der Raumfassung der Stadthaus-Fassung, Erik 20.11.2026). Feste Kamera, je Motiv ein eigener Bildausschnitt aus Maßstab s und Verschiebung P
  // (buehne3d.js zusammenarbeit): erst die Prüfstrecke (Tor rechts, links daneben der Satz mit „selbst geprüft“), im Schritt pan gleitet das Bild hinauf zum Teamtisch.
  // EINE Strecke im Grundbild F: Schiene von oben, am Boden vor dem Band bis vor die Karte (Halt band), weiter nach rechts und dann links neben dem Tisch hinauf (am Tisch steht dieser Aufstieg
  // auf der Schiene der Seite V.sL und kommt von unten ins Bild), auf der Höhe zwischen Namen und Sätzen der Spalten nach rechts (Halt je Spalte kurz vor ihr), am Ausgang hinunter und hinaus.
  // vorher(h) legt dieselbe Abbildung (Bühnenpixel = s · F − P) auf .b-faden; Schiene und Ausgang sind so gerechnet, dass sie am Band bzw. am Tisch genau auf V.sL bzw. V.exitX stehen.
  // Texte (HTML, texte()): der Satz des Halts band links neben dem Tor (Grundlinie von „geprüft“ auf der Unterkante des Torbalkens, wie die Raumfassung), die drei Spalten über den Monitoren
  // (linke Kante = Monitor, Linie zwischen Name und Satz). Die Namen stehen, sobald das Bild am Tisch ist (txIv: mehrere Texte zugleich, Muster kon), der Satz eines Platzes fällt in dessen
  // Schritt in seine Lage (--fall, vorher) und bleibt. Am Handy wie bisher: ein Text je Halt unter dem Modellfeld.
  zus: {
    cfg: ZUS, bau: "zusammenarbeit",
    // Ausschnitte je Motiv (Breitbild): band rechts in der Spalte der Seite (lage.js ZUS.buehne.band), tisch über die ganze Breite zwischen Schiene und Ausgang, unter den Spalten
    region(h) {
      const B = ZUS.buehne, cw = V.x1 - V.x0, b = B.band, t = B.tisch;
      const band = { x0: V.x0 + cw * b.x0, x1: Math.min(V.x0 + cw * b.x1, V.exitX - eckSatz(LINIE.radius) - LINIE.frei), y0: bandY(h, b.y0), y1: bandY(h, b.y1) };
      const tisch = { x0: V.sL + t.links, x1: V.exitX - t.rechts, y0: bandY(h, t.oben), y1: bandY(h, 1 - t.unten) };
      return { x0: Math.min(band.x0, tisch.x0), x1: Math.max(band.x1, tisch.x1), y0: Math.min(band.y0, tisch.y0), y1: Math.max(band.y1, tisch.y1), band, tisch };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js ZUS_PLAN, lage.js ZUS.strecke, anteil)
    zeit(h) { return zeitT(h); },
    // Texte an die Modelle legen (Tafel und Bühne teilen dieselbe Rasterzelle: Bühnenpixel = Lage in der Tafel). Ergebnis (Bühnenpixel am Tisch, Ansicht V1): Höhe y der Linie zwischen Namen und
    // Sätzen, x der Halte (kurz vor jeder Spalte)
    // eng (Reparaturrunde 3, S6): auch der Abstand der Sätze zu den Monitoren darf schrumpfen (weg(), nach dem Senken des Tisches)
    texte(h, P, eng = false) {
      const M = h.M, Sp = ZUS.spalten, V0 = h.szene.V0, V1 = h.szene.V1, bx = (A, x) => A.s * x - A.P[0], by = (A, y) => A.s * y - A.P[1], px = v => f(v) + "px";
      // Halt band: links neben dem Tor, die Grundlinie von „geprüft“ auf der Unterkante des Torbalkens (Inter: Unterlänge rund .24 em unter der Grundlinie)
      const tb = textVon(h, "band"), rb = M.region.band;
      tb.style.width = px(Math.max(280, Math.min(640, rb.x0 - ZUS.satz.luft - V.rand)));
      tb.style.top = "";
      const b = tb.querySelector(".pruefsatz b");
      if (b) {
        const rs = textRechtecke(b).filter(q => q.width > 1), fs = parseFloat(getComputedStyle(b).fontSize);
        if (rs.length) {
          const grund = rs[rs.length - 1].bottom - tb.getBoundingClientRect().top - .24 * fs;
          tb.style.top = px(Math.max(bandY(h, ZUS.satz.oben), by(V0, P.balken) + ZUS.satz.grund - grund));
        }
      }
      // Spalten über den Monitoren: linke Kante = linke Kante des Monitors, Breite bis kurz vor den nächsten; die Sätze enden luft über dem höchsten Monitor
      const mon = P.mon.map(q => ({ x0: bx(V1, q.x0), x1: bx(V1, q.x1), y0: by(V1, q.y0) }));
      const breite = mon[1].x0 - mon[0].x0 - Sp.spalt, sp = h.texte.filter(t => t.classList.contains("spalte"));
      h.tafel.style.setProperty("--spw", f(breite) + "px");
      // Sätze ohne Silbentrennung, ausgeglichener Umbruch (Runde 2; stil.css trennt sonst „Abläu-fen“, „umris-sen“ in den schmalen Spalten); am Handy bleibt stil.css
      const tr = klein.matches ? "" : "manual";
      sp.forEach((t, i) => {
        t.style.left = px(mon[i].x0); t.style.width = px(breite); t.style.top = "0px";
        const p = t.querySelector("p"); p.style.hyphens = tr; p.style.webkitHyphens = tr; p.style.textWrap = tr ? "pretty" : "";
      });
      const kopf = sp[0].querySelector("h3"), kH = kopf.offsetHeight, ps = sp.map(t => t.querySelector("p")), pm = parseFloat(getComputedStyle(ps[0]).marginTop) || 0;
      ps.forEach(p => { p.style.fontSize = ""; });
      let luft = Sp.luft;
      const lage = () => Math.min(...mon.map(q => q.y0)) - luft - Math.max(...ps.map(p => p.offsetHeight)) - (pm - Sp.linie);
      let y = lage();
      // Runde 6 (Befund A1): reichen die Namen höher als ZUS.spalten.oben (Fenster mit wenig Höhe für ihre Breite: 1366 × 768, 1280 × 720, 1536 × 864), werden die Sätze in halben Pixeln
      // kleiner gesetzt, höchstens bis ZUS.spalten.schrift (die Schrift der Seite rechnet nur mit der Breite); der Rest bleibt weg() (Tisch tiefer)
      const grenze = bandY(h, Sp.oben);
      // kleinste Schrift (Polish R2): ZUS.spalten.schrift [bei niedrigem, bei hohem Fenster], dazwischen nach der Höhe des Bildbands (768 … 900 px)
      const sMin = Array.isArray(Sp.schrift) ? Sp.schrift[0] + (Sp.schrift[1] - Sp.schrift[0]) * kl((h.M.bH - 768) / 132) : Sp.schrift;
      if (!klein.matches) for (let fs = parseFloat(getComputedStyle(ps[0]).fontSize); y - Sp.linie - kH < grenze - .5 && fs > sMin; ) {
        fs = Math.max(sMin, fs - .5); ps.forEach(p => { p.style.fontSize = fs + "px"; }); y = lage();
      }
      // Reparaturrunde 3 (S6, 1366 × 768: nach Schrift und Senken fehlten noch rund 20 px, Warnung in der Konsole): zuletzt rücken die Sätze näher an die Monitore, höchstens bis ZUS.spalten.luftMin
      if (eng && !klein.matches) while (y - Sp.linie - kH < grenze - .5 && luft > Sp.luftMin) { luft = Math.max(Sp.luftMin, luft - 1); y = lage(); }
      // … und erst ganz zuletzt wird die Schrift noch kleiner, höchstens bis ZUS.spalten.schriftNot (Fließtext der Seite am Handy)
      if (eng && !klein.matches) for (let fs = parseFloat(getComputedStyle(ps[0]).fontSize); y - Sp.linie - kH < grenze - .5 && fs > Sp.schriftNot; ) {
        fs = Math.max(Sp.schriftNot, fs - .5); ps.forEach(p => { p.style.fontSize = fs + "px"; }); y = lage();
      }
      // Lage am Tisch (Ansicht V1); im Schritt pan rücken die Spalten mit dem Bild (vorher: dieselbe Abbildung, Ursprung in der Ecke der Tafel)
      sp.forEach(t => { const top = y - Sp.linie - t.querySelector("h3").offsetHeight; t.style.top = px(top); t.style.transformOrigin = `${px(-t.offsetLeft)} ${px(-top)}`; t.style.transform = ""; t.dataset.tr = ""; });
      return { y, x: mon.map(q => q.x0 - Sp.punkt), oben: y - Sp.linie - kH, mo: Math.min(...mon.map(q => q.y0)), breite, fs: parseFloat(getComputedStyle(ps[0]).fontSize) };
    },
    // Weg der Linie (Runde 1 vor dem Livegang, 22.11.2026: „die rote Linie reißt nach dem Pan ab“): bis dahin lag die ganze Strecke starr im Grundbild F und rückte mit dem Bild; am Tisch
    // stand die Schiene bei x −1000, der Boden weit unter dem Fenster, und der Aufstieg kam von unten aus dem Leeren (nach dem Lösen endete er an der Unterkante der Bühne). Jetzt baut geo() den Weg
    // je Bild in Bühnenpixeln: die Schiene steht fest auf V.sL (von oben, wo der Verbinder ankommt), der Boden liegt vor dem Band, höchstens ZUS.pan.unten px über der Unterkante des Bildbands
    // (rutscht das Band hinaus, bleibt der Boden im Bild; das Band ist dann schon verblasst, modelle-zusammenarbeit.js), Aufstieg links neben dem Tisch, Linie unter den Namen und Ausgang hängen am Bild.
    // Ergebnis in F (vorher legt die Abbildung des Bildausschnitts darauf), Längen bis zu den Ankern L: 0 Anfang, 1 Halt band, 2 Fuß des Aufstiegs, 3 obere Ecke des Aufstiegs (Runde 2, siehe unten),
    // 4 … 6 die Plätze, 7 Ecke des Ausgangs, 8 Ende. Die Scrollmarken des Punktes zählen in Ankern (strecken), laenge() rechnet sie auf den Weg des jeweiligen Bildes um.
    // Runde 2 (22.11.2026, Erik: am Tisch lief die Linie als schmales hohes U, die Schiene hinunter, unten kurz nach rechts, neben dem Tisch wieder hinauf – wirkt wie ein Umweg): im zweiten Teil
    // des Pans (lage.js ZUS.pan.heben, das Band ist dann verblasst, sein Satz fort) hebt sich der Boden zwischen Schiene und Aufstieg bis auf die Höhe der Linie unter den Namen, der Aufstieg
    // schrumpft dabei auf null. Am Tisch biegt die Linie so direkt von der Schiene unter die Namen ab (Schiene, Viertelkreis, Gerade). Der Punkt klettert im Pan auf dem schrumpfenden Aufstieg
    // mit (Anker 2 → 3) und steht am Ende auf der Linie der Namen; Anker 3 ist jetzt die obere Ecke des Aufstiegs (vorher ZUS.pan.punkt der Höhe).
    geo(h, A) {
      const M = h.M, Z = h.zw, r = h.zr, s = A.s, X = x => s * x - A.P[0], Y = y => s * y - A.P[1], inv = ([x, y]) => [(x + A.P[0]) / s, (y + A.P[1]) / s];
      const P = klein.matches ? { ...ZUS.pan, ...ZUS.handy.linie } : ZUS.pan, u0 = sanft(P.heben[0]), u1 = sanft(P.heben[1]), w = sanft((A.u - u0) / (u1 - u0));
      // Breitbild-Reparatur 01.12.2026 (M9, 1280 und 1024: der Punkt stand am Halt agentur 15 bis 45 px rechts neben seinem Ring): liegt der Aufstieg rechts vom ersten Halt der Spalten (weg schiebt
      // ihn hinter den Halt band), gleitet er beim Heben des Bodens (w 0 … 1) auf den Halt zurück; ist der Boden oben, steht seine Ecke genau am Halt und der Punkt kommt dort an (vorher blieb er am Aufstieg)
      const xAF = Z.docks && Z.docks[0] < Z.xA ? Z.xA + (Z.docks[0] - Z.xA) * w : Z.xA;
      const yFl = Y(Z.yF), yB = Math.min(yFl, bandY(h, 1) - P.unten), xA = X(xAF), yN = Y(Z.yN), xB = X(Z.band);
      const yH = Math.max(yN, yB + (yN - yB) * w), flach = yH - yN < .5;
      const a = inv([V.sL, -6]), c1 = [V.sL, yH], c2 = [xA, yH], c3 = [xA, yN], zu = flach ? [[V.sL, yN]] : [c1, c2, c3], T = eckSatz(r);
      const eF = [...zu, [V.exitX, yN], [V.exitX, M.bh + 30]].map(inv), TF = eckSaetze(a, eF, r / s);
      const zug = e => `M${f(a[0])},${f(a[1])}` + ecken(a, e.map(inv), r / s);
      // Teilwege bis zu den Halten: die Ecken haben die Setzstrecken des ganzen Weges (TF), das Ende des Teilwegs ist keine Ecke
      const p = h.pfade[0], bis = e => { p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, e.map(inv), [...TF.slice(0, e.length - 1), 0], { satz: true })); return p.getTotalLength(); };
      const l2 = flach ? bis([zu[0], [xA, yN]]) : bis([c1, c2]);
      const L = [0, bis([c1, [Math.max(xB, V.sL + T + r), yH]]), l2, flach ? l2 : bis([c1, c2, c3]), ...Z.docks.map(x => bis([...zu, [X(x), yN]]))];
      const d = zug([...zu, [V.exitX, yN], [V.exitX, M.bh + 30]]);
      p.setAttribute("d", d); const len = p.getTotalLength();
      L.push(eckLaenge(p, len, L[6]), len);
      for (let i = 1; i < L.length; i++) L[i] = Math.max(L[i], L[i - 1]);
      return { d, L, len, bandAuf: yH > yFl - .5 && xB > V.sL + T + r };
    },
    // Ansicht für die Linie: wie der Bildausschnitt (Maßstab gerundet wie im transform von .b-faden)
    ansichtBei(h, y) { const A = h.szene.ansicht(h.M.zeit ? zeitVon(y, h.M.zeit) : 0); return { u: A.u, s: Math.round(A.s * 1e4) / 1e4, P: A.P }; },
    weg(h, r) {
      const M = h.M;
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`], knoten: [], exitX: V.sL };
      // Bühnenpixel → Grundbild F für den Ausschnitt am Band (V0) bzw. am Tisch (V1)
      // Runde 6 (22.11.2026, Befund A1: bei 1366 × 768 standen die Namen 15 px über dem oberen Fensterrand): texte() setzt die Sätze dann kleiner (bis ZUS.spalten.schrift px); reicht das
      // nicht, rückt der ganze Tisch-Ausschnitt um den Rest tiefer, höchstens um ZUS.spalten.senken seines Abstands zur Unterkante (gleiche Größe, also gleich breite Spalten; ein kleinerer
      // Tisch hülfe nicht: die Spalten würden schmaler und die Sätze länger). Die Spalten stehen weiter ZUS.spalten.luft über den Monitoren, laufen also nie in den Tisch.
      const P = h.szene.punkte(), inv = (A, x, y) => [(x + A.P[0]) / A.s, (y + A.P[1]) / A.s], R = M.region, grenze = bandY(h, ZUS.spalten.oben);
      let T = this.texte(h, P);
      // Reparaturrunde 3 (S6 und Erik, 23.11.2026, Edge rund 2000 × 1050: die Namen standen halb über dem oberen Fensterrand, der Tisch weit unten; in breiten, niedrigen Fenstern füllt der Tisch die
      // Höhe seines Ausschnitts, Senken half dort nicht): reicht es nach dem Senken nicht, wird der Tisch kleiner – die Oberkante seines Ausschnitts rückt so weit unter die jetzige Oberkante der
      // Monitore, wie den Spalten gemessen fehlt (T.oben gegen grenze). Schmalere Spalten haben höhere Sätze, darum mehrmals, bis sie passen; höchstens bis ZUS.spalten.kleinst der Höhe des
      // Ausschnitts und nie schmaler als ZUS.spalten.breitMin Zeichen (Erik, 23.11.2026: bei .6 lief es in breiten, niedrigen Fenstern bis zu schmalen Spalten mit 7 bis 14 Zeilen über einem kleinen
      // Tisch; ein Schritt, der darunter fiele, wird zurückgenommen). Erst danach rücken die Sätze näher an die Monitore und wird die Schrift kleiner (texte, eng)
      if (T.oben < grenze - .5 && R.tisch) {
        const t = R.tisch, d = Math.min(grenze - T.oben, (bandY(h, 1) - t.y1) * ZUS.spalten.senken);
        t.y0 += d; t.y1 += d; R.y1 = Math.max(R.band.y1, t.y1);
        h.szene.passen(M.BW, M.bh, R);
        T = this.texte(h, P);
        const yMax = t.y1 - (t.y1 - t.y0) * ZUS.spalten.kleinst;
        for (let i = 0; i < 8 && T.oben < grenze - .5 && t.y0 < yMax - .5; i++) {
          const vor = t.y0;
          t.y0 = Math.min(yMax, Math.max(t.y0, T.mo) + grenze - T.oben + 1);
          h.szene.passen(M.BW, M.bh, R);
          const T2 = this.texte(h, P);
          if (T2.breite < ZUS.spalten.breitMin * T2.fs) { t.y0 = vor; h.szene.passen(M.BW, M.bh, R); T = this.texte(h, P); break; }
          T = T2;
        }
      }
      if (T.oben < grenze - .5) T = this.texte(h, P, true);
      // Warnung erst unter der harten Grenze ZUS.spalten.obenNot (Reparaturrunde 3: bei 1280 × 720 stehen die Namen nach allen Stufen rund 30 px unter dem Fensterrand, ganz lesbar)
      if (T.oben < bandY(h, ZUS.spalten.obenNot) - .5) console.warn("[gesamt] Zusammenarbeit: Spalten reichen höher als ZUS.spalten.obenNot", f(T.oben));
      const V0 = h.szene.V0, V1 = h.szene.V1;
      const yN = inv(V1, 0, T.y)[1];
      // Aufstieg: am Tisch ZUS.spalten.aufstieg px links neben der linken Kante des Tisches (nicht links der Schiene der Seite), mindestens drei Radien rechts vom Halt band
      let xA = inv(V1, Math.max(V.sL + 2 * eckSatz(r), V1.s * P.tL - V1.P[0] - ZUS.spalten.aufstieg), 0)[0];
      // Reparaturrunde 3: ist der Tisch kleiner geworden (weg, Spalten in niedrigen Fenstern), liegen die px des Aufstiegs im Grundbild weiter links; dann rückt er still nach rechts. Eine Warnung nur,
      // wenn er dabei an oder in den Tisch geriete (dann stimmt lage.js ZUS.band.x nicht)
      // Breitbild-Reparatur 01.12.2026 (M9): er rückt höchstens bis 2 r vor die linke Tischkante (vorher bei allen Größen bis in den Tisch, daher die Warnung, und bei 1280/1024 rechts am ersten Halt der
      // Spalten vorbei); der Bogen hinter dem Halt band wird dann enger (ecken kürzt ihn auf die halbe Strecke). Warnung nur noch, wenn der Aufstieg links vom Halt band läge
      if (xA < P.band + (eckSatz(r) + 2 * r) / V0.s) { xA = Math.max(xA, Math.min(P.band + (eckSatz(r) + 2 * r) / V0.s, P.tL - 2 * r / V1.s)); if (xA < P.band + r / V0.s) console.warn("[gesamt] Zusammenarbeit: Aufstieg dicht am Halt band (lage.js ZUS.band.x)"); }
      h.zw = { yF: P.boden, xA, yN, band: P.band, docks: T.x.map(x => inv(V1, x, 0)[0]) }; h.zr = r;
      const G = this.geo(h, { u: 0, s: V0.s, P: V0.P });
      h.zl = G.L;
      h.halte = [{ x: P.band, y: P.boden, l: G.L[1] }, ...h.zw.docks.map((x, i) => ({ x, y: yN, l: G.L[4 + i] }))];
      h.pan = null; h.knAus = null;
      return { d: [G.d], knoten: h.halte.map(q => [q.x, q.y]), exitX: V.exitX };
    },
    // Fahrten des Punktes (in Ankern, geo): vorspann vor die Karte, im Schritt pan bis an den Fuß des Aufstiegs (ZUS.pan.ecke) und auf dem Aufstieg hinauf, der sich mit dem Boden bis auf die Linie der Namen hebt (so bleibt er im Bild,
    // statt mit dem Band unten hinauszurutschen; Erik, 20.11.2026), an-agentur weiter unter „Agentur“, an-unternehmen und an-team unter die Namen, ausgang bis an die Ecke rechts und mit der Seite hinunter
    strecken(h, s0) {
      const M = h.M, k = h.kugel, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: h.pfade[0], len: h.weg.len[0], kn: steigend([[s0, 0], [ende, h.weg.len[0]]]), kugel: k }];
      const L0 = this.geo(h, { u: 0, s: h.szene.V0.s, P: h.szene.V0.P }).L, q = n => S(h, n), p = q("pan");
      const an = Math.min(Math.max(0, M.gTop - s0), .5 * L0[1]) / Math.max(1, L0[1]);
      const kn = [[s0, 0], [M.gTop, an], [q("vorspann").a, an], [q("vorspann").e, 1], [p.a, 1], [p.a + p.w * (klein.matches ? ZUS.handy.linie : ZUS.pan).ecke, 2], [p.e, 3]];
      ["an-agentur", "an-unternehmen", "an-team", "ausgang"].forEach((n, i) => kn.push([q(n).a, 3 + i], [q(n).e, 4 + i]));
      kn.push([ende, 8]);
      const G = this.geo(h, this.ansichtBei(h, yS)); h.zl = G.L; h.pan = null;
      return [{ el: h.pfade[0], dyn: 0, len: G.len, kn: steigend(kn), kugel: k }];
    },
    laenge(h, s, v) { const L = h.zl; if (!L) return Math.min(v, s.len); const i = Math.max(0, Math.min(L.length - 2, Math.floor(v))); return L[i] + (L[i + 1] - L[i]) * kl(v - i); },
    knoten(h) { if (!h.szene) return; const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i] && h.weg.knoten[i].classList.toggle("an", s.l >= q.l - 1)); },
    // je Bild: dieselbe Abbildung wie der Bildausschnitt der Kamera auf die Ebene der Linie (nur, wenn die Bühne nahe ist); Punkt, Knoten und Strich behalten ihre Größe (--s, stil.css).
    // Ändert sich der Ausschnitt (Schritt pan), baut geo() den Weg neu. Knoten: der am Band nur, solange das Bild dort ist und der Boden noch vor dem Band liegt, die an den Spalten erst am Tisch.
    // --fall je Spalte: Fortschritt des Schritts ihres Platzes (der Satz fällt in seine Lage, stil.css)
    vorher(h) {
      if (!h.szene || !h.M || !h.zw) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const A = this.ansichtBei(h, y), s = A.s, tr = `translate(${f(-A.P[0])}px,${f(-A.P[1])}px) scale(${s})`;
      // Spalten: rücken mit dem Bild (Abbildung von V1 auf die jetzige Ansicht: Maßstab k, Verschiebung), der Satz fällt im Schritt seines Platzes (--fall)
      const V1 = h.szene.V1, k = A.s / V1.s, sp = Math.abs(k - 1) < 1e-4 && Math.abs(A.P[0] - V1.P[0]) < .05 && Math.abs(A.P[1] - V1.P[1]) < .05 ? "" :
        `translate(${f(k * V1.P[0] - A.P[0])}px,${f(k * V1.P[1] - A.P[1])}px) scale(${Math.round(k * 1e4) / 1e4})`;
      if (!klein.matches) h.texte.forEach(t => {
        if (!t.classList.contains("spalte")) return;
        if (t.dataset.tr !== sp) { t.dataset.tr = sp; t.style.transform = sp; }
        const q = S(h, t.dataset.halt), v = f(sanft((y - q.a) / q.w) * 1000) / 1000;
        if (t.dataset.fall !== String(v)) { t.dataset.fall = v; t.style.setProperty("--fall", v); }
      });
      // Runde 4 (22.11.2026, Befund C8: am Anfang von pan lagen Punkt und Ring des Halts band kurz übereinander wie ein doppelter Knoten): der Ring am Band steht nur bis zum Beginn von pan,
      // solange liegt der Punkt auf ihm; verlässt er ihn, ist der Ring schon fort (rückwärts kommt er mit dem Halt wieder)
      const vorPan = y < S(h, "pan").a + 1;
      if (tr === h.pan) { this.knotenSicht(h, A, vorPan); return; }
      h.pan = tr; h.svg.style.transform = tr; h.svg.style.setProperty("--s", s);
      h.kugel.setAttribute("r", f(7 / s)); for (const c of h.knotenG.children) c.setAttribute("r", f(5 / s));
      const G = this.geo(h, A);
      h.zl = G.L; h.weg.len[0] = G.len; h.halte.forEach((q, i) => { q.l = G.L[i ? i + 3 : 1]; });
      if (h.str && h.str[0]) { h.str[0].len = G.len; h.str[0].ist = -2; }
      h.bandAuf = G.bandAuf; this.knotenSicht(h, A, vorPan);
    },
    knotenSicht(h, A, vorPan) {
      const kn = (vorPan && A.u < .5 && h.bandAuf ? "band" : "") + (A.u > .6 ? "tisch" : "");
      if (kn !== h.knAus) { h.knAus = kn; h.weg.knoten.forEach((c, j) => { c.style.display = (j ? kn === "tisch" : kn === "band") ? "" : "none"; }); }
    },
    // Breitbild: Vorspann bis zum Halt band, der Satz des Halts band bis in den Schritt pan, die Namen der Spalten ab dem Ende von pan (dann bleiben alle drei stehen; die Sätze steuert --fall).
    // Handy: ein Text je Halt (textFenster). Runde 6b: im Schritt pan steht der Satz des Bandes, bis Tor und Karte fort sind (ZUS.handy.text.band), „Agentur“ erst mit dem fertigen Tisch
    // (ZUS.handy.text.namen); dazwischen baut sich der Tisch ohne Text auf (vorher stand „Agentur“ ab Beginn von pan über Tor und Karte)
    txIv(h) {
      const q = n => S(h, n), am = (n, u) => q(n).a + q(n).w * u;
      if (klein.matches) {
        const iv = textFenster(h), T = ZUS.handy.text, pa = q("pan").a;
        iv.forEach((r, j) => r.forEach(v => {
          if (h.cfg.halte[j].name === "band" && v[1] === pa) v[1] = am("pan", T.band);
          if (h.cfg.halte[j].name === "agentur" && v[0] === pa) v[0] = am("pan", T.namen);
        }));
        return iv;
      }
      const P = ZUS.pan;
      const tisch = [[am("pan", P.namen), Infinity]];
      return [[[-Infinity, q("band").a]], [[q("band").a, am("pan", P.band)]], tisch, tisch, tisch];
    }
  },
  // Haus 9: Kontakt (letzte Szene). Feste Kamera, die Tafel mit der Klappkarte über die ganze Breite. Überschrift (Text karte) und Kontaktwege (Text wege) liegen als HTML auf den beiden Hälften
  // der Karte (Lage aus der Projektion der Kartenecken, Schriftgröße über --s = Bildpunkte je Entwurfs-px); die Kontaktwege liegen perspektivisch auf dem angelehnten Blatt (--blatt, matrix3d aus den
  // vier Bildpunkten des Blatts). Erik, 20.11.2026 („Die Linie schließt nicht schön an“): EINE Strecke A: Schiene von oben, am Boden zum linken Pfosten, davor hinauf in den unteren Rand der Tafel,
  // darin nach rechts bis unter den Schlusspunkt, an der Unterkante der Karte wartet der Punkt, während die Karte aufklappt; dann steigt die Linie durch das leere Papier unter „geht“ hinauf und endet
  // im Schlusspunkt (.schlusspunkt, der letzte Punkt der Seite). Kein Ausgang, kein Verbinder danach (ende: true): unter Kontakt kommt die Schleife zur Eröffnung (schleife.js).
  // Erster Halt vorspann (Überschrift und Zeile links oben, die Tafel darunter; kein Vorlauf): die Tafel baut sich beim Hereinscrollen auf und dreht sich in die Frontale (Anlauf).
  // Schritt abflug (nach wege; FLIEGER, flieger3d.js fliegerKontakt, lage.js FLIEGER.kon): die Texte gehen von der Karte (ihr Druck auf dem Faltblatt blendet ein, txIv), die Karte klappt zu und faltet sich zum
  // Flieger, der sich zum Betrachter hebt und über dem Linienende steht (Nase mit der roten Kugel im Bildpunkt des Schlusspunkts); die flache Linie bleibt stehen (sie endet im Punkt), der Flieger fliegt auf den
  // Betrachter zu und zieht den Schlauch aus dem Schlusspunkt in einem weiten Bogen nach rechts oben hinaus (flug3d.js fliegerKonRaum). Der Punkt bleibt im Schlusspunkt, als Kugel im Raum (die Seite zeigt
  // ab dem Zuklappen keinen, punktBei); in der Schleife kommt der Punkt hinter „Andersen“. Alles am Scrollstand, rückwärts kehrt alles zurück.
  kon: {
    cfg: KON, bau: "kontakt", ende: true,
    region(h) {
      const B = KON.buehne;
      // rechts spiegelbildlich zur Schiene wie vor der Reparatur S1/S2 (Kontakt hat keinen Ausgang; V.exitX weicht bei 1024 bis 1440 der Wortmarke aus, die Tafel bleibt so groß wie vorher)
      return { x0: V.sL + LINIE.radius + B.innen, x1: (V.k ? V.exitX : V.W - V.sL) - LINIE.radius - B.innen, y0: Math.max(bandY(h, B.oben), vorspannUnten(h) + B.luftV), y1: bandY(h, 1 - B.unten) };
    },
    // Scrollstand → b aus den Schritten (ablauf.js KON_PLAN, lage.js KON): Aufbau (die Tafel steht auf, das Blatt klappt zu), im Schritt auf klappt die Karte auf, im Schritt abflug läuft b weiter (KON_BZ.abflug)
    zeit(h) { return stuetz(h.M, q => q.b); },
    // Scrollbereich des Schritts abflug ({ a, e } im Scrollstand) und Fortschritt darin (0 … 1) beim Scrollstand y: für den Papierflieger
    abflug(h, y = yS) { const q = S(h, "abflug"); return { a: q.a, e: q.e, u: kl((y - q.a) / Math.max(1, q.e - q.a)) }; },
    // Texte auf die Karte legen (Bühne und Tafel teilen dieselbe Rasterzelle: Bühnenpixel = Lage in der Tafel); Ergebnis: Mitte des Schlusspunkts
    karte(h, K, Q) {
      const s = (K.x1 - K.x0) / KON.mass.W, I = KON.innen, tk = textVon(h, "karte"), tw = textVon(h, "wege"), px = v => f(v) + "px";
      if (V.k) return this.karteHandy(h, K, s);
      tk.parentNode.style.setProperty("--s", Math.round(s * 1000) / 1000);
      // Überschrift links und Kontaktwege rechts stehen senkrecht mittig auf ihrer Kartenhälfte (höchstens der Innenabstand oben)
      Object.assign(tk.style, { left: px(K.x0 + I.x * s), width: px(K.xF - K.x0 - 2 * I.x * s) });
      Object.assign(tw.style, { left: px(K.xF + I.x * s), width: px(K.x1 - K.xF - 2 * I.x * s) });
      const mitte = t => px(K.y0 + Math.max(I.y * s, (K.y1 - K.y0 - t.offsetHeight) / 2));
      tk.style.top = mitte(tk); tw.style.top = mitte(tw);
      // Kontaktwege auf das angelehnte Blatt: die flache rechte Kartenhälfte (xF … x1, y0 … y1) → die vier Bildpunkte des Blatts (Q), in den Koordinaten des Textkastens (transform-origin 0 0)
      if (Q) {
        const ox = parseFloat(tw.style.left), oy = parseFloat(tw.style.top), L = ([x, y]) => [x - ox, y - oy];
        tw.style.setProperty("--blatt", matrix3d([[K.xF, K.y0], [K.x1, K.y0], [K.x1, K.y1], [K.xF, K.y1]].map(L), Q.map(L)));
      } else tw.style.removeProperty("--blatt");
      let x = 0, y = 0; const sp = h.punktK; for (let e = sp; e && e !== tk.parentNode; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      // FLIEGER: der Druck der Karte auf dem Faltblatt entsteht aus genau dieser Lage der Texte (flieger3d.js karteDruck), damit das HTML in den Druck übergeht, ohne zu springen
      if (h.szene && h.szene.druck) h.szene.druck(this.druckLage(h, K, s));
      return [x + sp.offsetWidth / 2, y + sp.offsetHeight / 2];
    },
    // Handy (30.11.2026, Eriks Befund „wieso text nicht auf dem schild, das ist doch unlogisch?“): die Überschrift steht wie im Breitbild auf der linken Kartenhälfte im Feld, Schrift aus der Kartenbreite (54 Entwurfs-px
    // mal s, wie im Breitbild; --s nur auf der Überschrift, die Kontaktwege bleiben unter dem Feld), der Schlusspunkt hinter „geht.“ (.33 em, wie am Desktop 14 px bei 43 px Schrift). K liegt im Rahmen der Kamera, die
    // Ebene der Bühne um dy verschoben (passenFeld): Text in Bühnenpixeln = Rahmen + dy; zurück kommt die Mitte des Schlusspunkts im Rahmen (für den Weg in der Ebene und den Flieger)
    karteHandy(h, K, s) {
      const I = KON.innen, tk = textVon(h, "karte"), kk = tk.querySelector(".kkopf"), sp = h.punktK, px = v => f(v) + "px", R = h.M.region, dy = (R.y0 + R.y1 - h.M.bh) / 2;
      tk.style.setProperty("--s", Math.round(s * 1000) / 1000); kk.style.fontSize = px(54 * s);
      sp.style.width = sp.style.height = ".33em";
      // (stil.css setzt die Texte am Handy mit !important unter das Feld: inline !important gewinnt)
      const st = (n, v) => tk.style.setProperty(n, v, "important");
      st("left", px(K.x0 + I.x * s)); st("right", "auto"); st("width", px(K.xF - K.x0 - 2 * I.x * s)); st("top", "0px");
      st("top", px(K.y0 + dy + Math.max(I.y * s, (K.y1 - K.y0 - tk.offsetHeight) / 2)));
      let x = 0, y = 0; for (let e = sp; e && e !== tk.parentNode; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      if (h.szene && h.szene.druck) h.szene.druck(this.druckLage(h, { ...K, y0: K.y0 + dy }, s));
      return [x + sp.offsetWidth / 2, y + sp.offsetHeight / 2 - dy];
    },
    // Texte und Linien der Karte in Entwurfs-px (Ursprung linke obere Kartenecke, KON.mass.W × H), gemessen am HTML (Offsets, unabhängig von --blatt und --an): je Text Schrift, Farbe, linke Kante,
    // Oberkante und Höhe seiner Zeile (die Grundlinie rechnet der Druck aus den Schriftmaßen), dazu die Trennlinien der Kontaktwege und die Unterstreichung der Werte
    druckLage(h, K, s) {
      const tk = textVon(h, "karte"), tw = textVon(h, "wege"), root = tk.parentNode, E = v => v / s;
      const bei = el => { let x = 0, y = 0; for (let e = el; e && e !== root; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [E(x - K.x0), E(y - K.y0)]; };
      const texte = [], linien = [], n = v => parseFloat(v) || 0;
      const text = el => {
        const cs = getComputedStyle(el), [x, y] = bei(el), bt = n(cs.borderTopWidth), pt = n(cs.paddingTop), pb = n(cs.paddingBottom), bb = n(cs.borderBottomWidth), pl = n(cs.paddingLeft) + n(cs.borderLeftWidth);
        const t = [...el.childNodes].filter(q => q.nodeType === 3).map(q => q.textContent).join("").trim(); if (!t) return;
        const lh = n(cs.lineHeight) || (el.offsetHeight - bt - pt - pb - bb);
        texte.push({ t, x: x + E(pl), y: y + E(bt + pt), lh: E(lh), fs: E(n(cs.fontSize)), fam: cs.fontFamily, w: cs.fontWeight, st: cs.fontStyle, col: cs.color, ls: E(n(cs.letterSpacing)) });
      };
      for (const el of tk.querySelectorAll(".kkopf > span, .kkopf em")) text(el);
      const schatten = getComputedStyle(d.documentElement).getPropertyValue("--schatten").trim() || "#a9c6ea";
      if (!V.k) for (const li of tw.querySelectorAll("li")) {                       // Handy: nur die Überschrift steht auf der Karte
        const cs = getComputedStyle(li), [x, y] = bei(li), bt = n(cs.borderTopWidth);
        if (bt) linien.push({ x0: x, x1: x + E(li.offsetWidth), y, h: E(bt), col: cs.borderTopColor });
        if (li.classList.contains("ort")) text(li);
        for (const sp of li.querySelectorAll(".art, .wert")) {
          text(sp);
          if (sp.classList.contains("wert")) { const [ux, uy] = bei(sp); linien.push({ x0: ux, x1: ux + E(sp.offsetWidth), y: uy + E(sp.offsetHeight - 2), h: E(2), col: schatten }); }
        }
      }
      return { texte, linien };
    },
    // Weg A aus den Bildpunkten P der Tafel (frontal oder in einer Lage der Drehung): Pfad d, lFuss (bis vor die Ecke am Fuß des linken Pfostens), lKante (bis an die Unterkante der Karte), len.
    // Misst auf dem Pfadelement der Bühne; der Aufrufer setzt danach den endgültigen Pfad. (xD, yD) = Schlusspunkt im HTML der Karte (fest), K = Karte im Bild (frontal)
    bauen(h, P, K, xD, yD, r) {
      if (V.k) r = HANDY.linie.radius;                                              // Handy: Radius der Schiene, am Fuß der Tafel und unter der Karte kleiner (das Feld ist nur rund 220 px hoch)
      const k = V.k ? Math.min(r, 9) : (KON.linie.klein ?? r), a = [V.sL, -6], zug = (e, R) => `M${f(a[0])},${f(a[1])}` + ecken(a, e, R), yB = P.boden, yU = P.yRandU;
      // A: Schiene, Boden, linker Pfosten, unterer Rand der Tafel, unter dem Schlusspunkt hinauf in ihn hinein (Ende der Linie)
      const E = [[V.sL, yB], [P.xl, yB], [P.xl, yU], [xD, yU], [xD, yD]], R = [r, r, k, k, 0], p = h.pfade[0];
      // Halt vorspann: A bis vor die Ecke am Fuß des linken Pfostens; lKante: bis an die Unterkante der Karte (dort wartet der Punkt, während sie aufklappt)
      const TF = eckSaetze(a, E, R);
      p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, E.slice(0, 2), [TF[0], 0], { satz: true })); const lFuss = p.getTotalLength() - TF[1] - 1;
      const d = zug(E, R); p.setAttribute("d", d); const len = p.getTotalLength();
      return { d, lFuss, lKante: len - Math.max(0, K.y1 - yD), len };
    },
    weg(h, r) {
      const M = h.M;
      h.punktK = h.punktK || $(".schlusspunkt", h.sec);
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`], knoten: [], exitX: V.sL };
      const P = h.szene.punkte(), K = P.karte, [xD, yD] = this.karte(h, K, P.blatt), w = this.bauen(h, P, K, xD, yD, r);
      h.lFuss = w.lFuss; h.lKante = w.lKante;
      h.schluss = [xD, yD];                                                        // Lage des Schlusspunkts (für den Abflug, punktBei)
      h.konK = K; h.konKey = null; h.konA = h.konB = null;
      return { d: [w.d], knoten: [], exitX: V.exitX };
    },
    // Anker auf dem Pfad (Längen): Anfang, Fuß des linken Pfostens, Unterkante der Karte, Ende; wie die Marken in strecken()
    anker(h) { return [0, h.lFuss, h.lKante, h.pfade[0].getTotalLength()]; },
    // gezeichnete Länge: v (Länge beim Bau) stückweise zwischen den Ankern auf die Anker des Augenblicks abgebildet (Drehung, lage.js KON.dreh.bis)
    laenge(h, s, v) {
      const A = h.konA, B = h.konB; if (!A || !B) return Math.min(v, s.len);
      for (let i = 1; i < A.length; i++) if (v <= A[i] || i === A.length - 1) return B[i - 1] + (B[i] - B[i - 1]) * (v - A[i - 1]) / Math.max(1e-6, A[i] - A[i - 1]);
      return v;
    },
    // A (Schritt lauf) bis an die Unterkante der Karte, (Schritt setzen) hinauf in den Schlusspunkt; dort steht der Punkt (die Kugel der Linie selbst, in der Größe des Schlusspunkts; der HTML-Punkt
    // .schlusspunkt bleibt unsichtbarer Platzhalter, so bleibt der Punkt auch stehen, wenn die Überschrift vor dem Abflug ausblendet), bis ihn im Abflug die Kugel im Raum ablöst (punktBei)
    strecken(h, s0) {
      const M = h.M, Pp = h.pfade, k = h.kugel, L = h.weg.len;
      if (!h.szene) return [{ el: Pp[0], len: L[0], kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, L[0]]]), kugel: k }];
      const kn = marken(h, s0, h.lFuss, [["lauf", h.lKante], ["setzen", L[0]]]);
      h.konA = h.konB = this.anker(h);
      // 24.11.2026 (Erik: „die Spur beginnt lose mitten auf der leeren Tafel“, „endet unten im Leeren“): die Linie wird nicht mehr eingezogen. Sie bleibt stehen und läuft im Schlusspunkt in den Schlauch des Fliegers
      // (flug3d.js fliegerKonRaum: er beginnt dort), ein Strang von der Schiene bis zum Flieger, nirgends ein loses Ende
      return [{ el: Pp[0], len: L[0], kn: steigend(kn), kugel: k, dyn: 0 }];
    },
    knoten() {},                                                                 // keine Knoten; der Schlusspunkt ist die Kugel der Linie (strecken)
    // FLIEGER, je Bild vor dem Zeichnen: Fortschritt im Schritt abflug (abflugU 0 … 1, abflugX ungekappt: der Flug läuft weiter, während die Bühne sich löst) an die Szene, mit dem Schlusspunkt (Anfang
    // des Schlauchs) und der Größe des Fliegers der Eröffnung im Bild (Loop-Flug: Kontakt faltet seinen Flieger auf dieselbe Größe)
    vorher(h) {
      h.abflugU = 0; h.abflugX = 0;
      // Durchlaufende Drehung (lage.js KON.dreh.bis, nur Breitbild): u 1 → 0 gleichmäßig am Scrollstand vom Anfang des Aufbaus bis zum Ende des Schritts lauf (weich an beiden Enden), danach frontal.
      // Die Szene dreht sich nach u, Weg A (Boden, Pfosten, Tafelrand) wird in der Lage des Augenblicks neu gebaut; die Marken (Längen beim Bau) bildet laenge() auf die neuen Anker ab
      if (h.szene && h.szene.dreh && h.szene.punkteBei && h.konK && h.M && KON.dreh.bis && !V.k) {
        const q0 = S(h, "aufbau"), q1 = S(h, KON.dreh.bis), u = 1 - sanft((yS - q0.a) / Math.max(1, q1.e - q0.a));
        h.szene.dreh(u);
        const key = f(u * 1000);
        if (key !== h.konKey && h.str && h.str.length && h.konA) {
          h.konKey = key;
          const w = this.bauen(h, h.szene.punkteBei(u), h.konK, h.schluss[0], h.schluss[1], LINIE.radius), s = h.str[0];
          h.lFuss = w.lFuss; h.lKante = w.lKante; h.pfade[0].setAttribute("d", w.d); s.len = h.weg.len[0] = w.len; s.ist = -2; h.konB = this.anker(h);
        }
      }
      if (!h.szene || !h.M || !h.szene.flieger) return;
      const q = S(h, "abflug"); if (!q) return;
      const x = (yS - q.a) / Math.max(1, q.e - q.a);
      h.abflugU = kl(x); h.abflugX = x;
      if (h.szene.abflug) h.szene.abflug(x, h.schluss ? { s: h.schluss, px: !V.k && ER.szene && ER.szene.fliegerPx ? ER.szene.fliegerPx() : 0 } : null);   // Handy: eigene Größe (FLIEGER.kon.raum.handy px; die Eröffnung fliegt dort nur die Ankunft der Schleife)
    },
    // Einzug: der Verbinder vor Kontakt geht, sobald der Anfang der Linie der Bühne sich von der Schiene löst (bauePfad; die Bühne klebt dann oben, sein Ende liegt über dem Fenster); sonst bliebe dort ein Stummel
    vorAus() { return null; },
    // FLIEGER: Punkt der Seite im Schritt abflug (zeichneLinie): bis zum Zuklappen der Karte sitzt er im Schlusspunkt (undefined: wie sonst am Ende der Linie); ab dann trägt ihn eine rote Kugel im Raum
    // (flug3d.js fliegerKonRaum: sie steht im Schlusspunkt, beim Heben läuft sie auf dem Kamerastrahl mit der Nase des Fliegers, im Bild bleibt sie im Bildpunkt des Schlusspunkts), die Seite zeigt keinen
    // (null). Der nächste ist der hinter „Andersen“ in der Schleife
    punktBei(h) {
      if (!h.schluss || !h.szene || !h.szene.abflug) return undefined;
      return h.abflugX > fliegerKonHalb()[0] ? null : undefined;
    },
    // Vorspann (Kontakt, Hier erreichen Sie mich) steht die ganze Szene über der Tafel (sonst bliebe oben ein leeres Drittel); die Überschrift, sobald die Karte offen ist; Kontaktwege und
    // Impressum · Datenschutz ab wege (alle bleiben stehen). Je Text in der Reihenfolge von h.texte.
    // Handy: alle Texte stehen an derselben Stelle unter dem Modellfeld, der Vorspann geht dort wie bisher, wenn die Karte aufklappt
    txIv(h) {
      const q = S(h, "auf"), w = S(h, "wege");
      // FLIEGER: im Breitbild gehen Überschrift und Kontaktwege mit dem Beginn von abflug von der Karte (ihr Druck auf dem Flieger blendet zugleich ein, flieger3d.js; dann klappt sie zu und faltet sich);
      // die Zeile Impressum · Datenschutz bleibt. Am Handy kein Flieger, die Texte bleiben
      // Reparaturrunde 3 (Zusatzprüfung: im Übergang lagen HTML und Druck der Karte halb übereinander, um einige px versetzt, als doppelte Schrift): das HTML ist ausgeblendet, wenn abflug
      // beginnt (Fenster [a − rampe/2, a]); der Druck blendet erst danach ein (FLIEGER.kon.druck ab Anteil 0), so steht nie beides zugleich
      const ab = S(h, "abflug"), bis = ab && !klein.matches ? ab.a + KON.rampe * V.vh / 2 : Infinity, bisK = ab ? ab.a + KON.rampe * V.vh / 2 : Infinity, k0 = q.a + q.w * (klein.matches ? KON.handy.text : KON.text.karte);
      // Handy (Abnahme 20.11.2026): Kontaktwege und Impressum · Datenschutz kommen zusammen mit der Überschrift (sie stehen untereinander unter dem Feld; bis wege blieb sonst fast die halbe Höhe leer).
      // Runde 2: der Vorspann bleibt bis zur Überschrift (KON.handy.text), vorher stand das Aufklappen der Karte ohne Text
      const w0 = klein.matches ? k0 : w.a;
      // Polish P5 (23.11.2026, Plan C11 Kann: in der Schleife stand Impressum · Datenschutz allein über dem Himmel der Eröffnung): mit Schleife (Breitbild mit Lenis) geht die Zeile.
      // Reparaturrunde 3 (K10: sie stand nach dem Abbau der Tafel noch rund 0,3 Fensterhöhen allein im leeren Papier, bis der Himmel kam): sie geht mit der Tafel, unter der sie steht – ausgeblendet
      // ist sie, wenn die Tafel flach liegt (KON.abbau.bis im Schritt abflug), gleich danach steigt der Himmel der Eröffnung herauf. Bis dahin steht sie über wege, einzug und abflug und nimmt
      // die Maus (stil.css .text.an), mit der Tastatur erscheint sie immer (stil.css .text:focus-within). Ohne Schleife endet die Seite hier, die Zeile bleibt
      const rb = !V.k && lenis && SCH && ab ? ab.a + (ab.e - ab.a) * KON.abbau.bis + KON.rampe * V.vh / 2 : Infinity;
      return [[[-Infinity, klein.matches ? k0 : Infinity]], [[k0, bisK]], [[w0, bis]], [[w0, rb]]];       // die Überschrift geht auch am Handy mit dem Zuklappen der Karte (ihr Druck liegt dann auf dem Flieger)
    }
  }
};
// CSS matrix3d, die die vier Punkte src auf die vier Punkte dst abbildet (Projektion eines Rechtecks auf ein Viereck; Kontaktwege auf dem angelehnten Blatt)
function matrix3d(src, dst) {
  const A = [], bb = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); bb.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); bb.push(v);
  }
  // Gauß mit Spaltenpivot
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [bb[c], bb[p]] = [bb[p], bb[c]];
    for (let r = 0; r < 8; r++) { if (r === c) continue; const m = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= m * A[c][k]; bb[r] -= m * bb[c]; }
  }
  const [a, b, c, d2, e, g, h1, h2] = bb.map((v, i) => v / A[i][i]);
  return `matrix3d(${[a, d2, 0, h1, b, e, 0, h2, 0, 0, 1, 0, c, g, 0, 1].map(n => +n.toFixed(8)).join(",")})`;
}

// ---------- Häuser (in der Reihenfolge der Seite) ----------
function mkHaus(sec) {
  const art = ART[sec.dataset.haus], cfg = art.cfg, gang = $(".gang", sec), buehne = $(".buehne", sec), svg = $(".b-faden", sec);
  const texte = cfg.halte.map(h => $(`.text[data-halt="${h.name}"]`, sec));
  texte.forEach((t, i) => t.style.setProperty("--oben", (cfg.halte[i].oben ?? cfg.halte[i].mitte) * 100 + "%"));   // bis messen() das Bildband kennt (dort in px)
  return { sec, id: sec.dataset.haus, art, gang, buehne, tafel: $(".tafel", sec), svg, texte, cfg, vorlauf: $(".vorlauf", sec), pfade: [...svg.querySelectorAll(".b-linie")], knotenG: $(".b-knoten", svg), kugel: $(".b-kugel", svg),
    szene: null, laedt: false, M: null, weg: null, str: [], aktiv: -2, sicht: false, key: "" };
}
const HAEUSER = [...d.querySelectorAll("section.haus[data-haus]")].map(mkHaus);
// Eröffnung: der Schreibtisch im Feld .tisch unter dem Namen (kein Haus: keine Bühne, keine Linie in einer Bühne; die Linie fliegt als Flug der Seite an ihm vorbei)
const ER = { feld: $(".kopf .tisch"), szene: null, laedt: null, fehler: false, M: null, t0: 0, sicht: false, key: "" };
// Stehendes Bild der Eröffnung (lage.js EROEFFNUNG.halt): das Feld .kopf klebt sticky (stil.css .eroeffnung, messen() setzt --er-gang), Aufbau und Drehung des Tisches hängen am Scrollstand. V.er = Länge in px (0 ohne halt.an).
const EA = EROEFFNUNG.aufbau, ED = EROEFFNUNG.drehung;
const sanft = x => { x = kl(x); return x * x * (3 - 2 * x); };
// Drehung zum Scrollstand y (0 = schräg von oben, 1 = fast frontal): im stehenden Bild gleichmäßig über seinen Scrollweg (drehung.halt), sonst über Fensterhöhen ab Seitenanfang (drehung.von, bis)
const ph = () => V.k ? EROEFFNUNG.handy.tempo : 1;                              // Handy: der Aufbau ist früher fertig (kein Flug, der den Rest des stehenden Bildes füllt), lage.js EROEFFNUNG.handy.tempo
const erDreh = y => V.er > 0 ? sanft((y / V.er * ph() - ED.halt[0]) / (ED.halt[1] - ED.halt[0])) : sanft((y / V.vh - ED.von) / (ED.bis - ED.von));
// Bauzustand: Skizze in der Zeit (EA.skizze, die einzige Zeit der Seite), der Rest am Scrollstand (im stehenden Bild nach EA.plan, stückweise gleichmäßig); zurück baut er sich bis zur Skizze wieder ab.
const erPlan = s => { const P = EA.plan; if (s <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (s <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (s - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[P.length - 1][1]; };
// EROEFFNUNG, Zustand bei Fortschritt p (0 … 1) des stehenden Bildes: { b, u } für ER.szene.zeichne(); zt = Anteil der Skizze in der Zeit (1 = fertig gezeichnet).
// erBei(0) ist der Startzustand (Scroll 0: Skizze, schräg von oben); der Loop am Seitenende kann ihn so erneut zeichnen (ER.szene.zeichne(erStart(), lage)), dazu der Flieger gefaltet im
// Punkt des Namens (lage.js EROEFFNUNG.flieger.start).
const erBei = (p, zt = 1) => {
  const sk = EA.b[0] + (EA.b[1] - EA.b[0]) * EA.skizze * zt, q = kl(p * ph());
  return { b: Math.max(sk, erPlan(q)), u: sanft((q - ED.halt[0]) / (ED.halt[1] - ED.halt[0])) };
};
const erStart = () => erBei(0);
// Flug im Raum (lage.js EROEFFNUNG.flieger.weg, Marken aus bauePfad: ER.flug { yF Ende des Faltens, yH Ende des stehenden Bildes, yL Landung }): { falten, t, landen, fertig } beim Scrollstand y,
// für ER.szene.zeichne (flug3d.js). Bei Scroll 0 liegt der Flieger gefaltet im Punkt (falten 0), nach der Landung bleibt die ganze Spur (fertig).
const erFlug = y => {
  const M = ER.flug; if (!M) return null;
  const W = EROEFFNUNG.flieger.weg, falten = kl(y / M.yF);
  // k: Stützpunkt der Bahn (lage.js weg.verlauf, im stehenden Bild), nach: Rest der Bahn bis zur Landung (danach, mit der Seite)
  const VL = W.verlauf, q = kl(y / M.yH);
  let k = VL[VL.length - 1][1];
  if (y < M.yH) for (let i = 1; i < VL.length; i++) if (q <= VL[i][0]) { k = VL[i - 1][1] + (VL[i][1] - VL[i - 1][1]) * (q - VL[i - 1][0]) / (VL[i][0] - VL[i - 1][0]); break; }
  return { falten, k, nach: kl((y - M.yH) / Math.max(1, M.yL - M.yH)), fertig: y >= M.yL };
};
const erZustand = (jetzt, y) => {
  const zt = ER.t0 < 0 ? 1 : ER.t0 ? sanft((jetzt - ER.t0) / (EA.dauer * 1000)) : 0, f = V.k ? null : erFlug(y);
  if (V.er > 0) return { ...erBei(y / V.er, zt), f };
  const rest = sanft(y / (EA.scroll * V.vh));
  return { b: EA.b[0] + (EA.b[1] - EA.b[0]) * (EA.skizze * zt + (1 - EA.skizze) * rest), u: erDreh(y), f };
};
const erFlugKey = f => f && f.ankunft !== undefined ? "A" + f.ankunft.toFixed(4) + "/" + (f.frei || 0).toFixed(4) : f ? f.falten.toFixed(4) + "/" + f.k.toFixed(4) + "/" + f.nach.toFixed(4) + (f.fertig ? "!" : "") : "-";
// Oberkante der Bühne in der Seite beim Scrollstand y (sticky im Gang)
const bTop = (h, y) => { const M = h.M; return M.gTop + kl(y - M.gTop, 0, M.gBot - M.gTop - M.bh); };

// ---------- Messen ----------
// Scrollweg eines Abschnitts in Bildschirmhöhen: sein Anteil (lage.js *.anteil) an *.strecke; am Handy handy.masse · handy.anteil (lage.js: kürzer, Fahrten des Punktes nur ein Hauch)
const wegVon = (h, q) => klein.matches && h.cfg.handy ? h.cfg.handy.masse * h.cfg.handy.anteil[q.n] : h.cfg.strecke * h.cfg.anteil[q.n] / PLAN[h.id].reduce((a, p) => a + h.cfg.anteil[p.n], 0);
// Anlauf (lage.js ANLAUF): so viele Abschnitte am Anfang des Plans (die Animationen vor der ersten Fahrt: der Aufbau des ersten Modells) laufen, während die Sektion von unten ins Bild
// scrollt, auf den letzten ANLAUF.weg Fensterhöhen vor dem Anschlag der Bühne; die Bühne klebt erst ab der ersten Fahrt. Am Handy ebenso, auf den letzten HANDY.anlauf Fensterhöhen (20.11.2026:
// vorher baute sich das Modell erst im stehenden Bild, beim Hereinscrollen stand ein leeres Feld unter dem Text davor).
const anlaufN = h => Math.max(0, PLAN[h.id].findIndex(q => q.art !== "anim"));
const anlaufWeg = () => klein.matches ? HANDY.anlauf : ANLAUF.weg;

// ---------- Handy: Aufteilung der Bühne ----------
// Überschriften, Zeilen und Zahlenpaare sind größer als die schmale Spalte: so weit verkleinern, dass das breiteste Wort hineinpasst (nichts darf überstehen); gemessen an der echten Schrift
const PASSEN = "h2, h3, .zeile, .kopf2, .paar, .werk, .gross, .pruefsatz, .stufen, .station, .kkopf, .kennzeile, .marke, .wege a";
function schriftPassen(wurzel) {
  for (const el of wurzel.querySelectorAll(PASSEN)) {
    el.style.fontSize = "";
    for (let i = 0; i < 8; i++) {
      const w = el.clientWidth;
      if (!w || el.scrollWidth <= w + 1) break;
      el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * Math.max(.7, w / el.scrollWidth * .98) + "px";
    }
  }
}
// Modellfeld und Text einer Bühne am Handy: der höchste Text der Bühne (an der echten Schrift und Breite gemessen) bestimmt, wie viel Höhe das Modellfeld bekommt; das Feld ist höchstens so hoch, wie die Modelle
// bei voller Breite sind (handy.asp), der Block aus Feld und Text sitzt leicht über der Mitte der Bühne. Setzt --ht (Oberkante der Texte) auf der Tafel; Kontakt: --kh (Höhe der Überschrift, die Wege stehen darunter).
function handyLage(h, bh, BW) {
  const H = HANDY, hc = h.cfg.handy, tf = h.tafel;
  schriftPassen(tf);
  const hh = h.texte.map(t => t.offsetHeight);
  let tmax = Math.max(...hh);
  // Kontakt (30.11.2026): die Überschrift steht auf der Karte im Feld (ART.kon.karteHandy), unter dem Feld stehen nur die Kontaktwege (--kh 0)
  if (h.id === "kon") { const j = h.cfg.halte.findIndex(q => q.name === "wege"); tf.style.setProperty("--kh", "0px"); tmax = Math.max(hh[0], hh[j]); }
  // Kontakt, kurze Fenster (25.11.2026, Prüfung: bei 720 × 450, 320 × 568 und 360 × 640 lag die Zeile Impressum · Datenschutz · Barrierefreiheit über den Kontaktwegen): die Zeile sitzt unten (stil.css, 14 px über der
  // Unterkante); ihr Platz zählt zum Rand unter den Wegen (unten), und das Modellfeld darf dafür bis auf 40 px schrumpfen und der Abstand oben auf 12 px. Wo die Wege ohnehin über ihr enden, ändert sich nichts.
  const rc = h.id === "kon" ? h.tafel.querySelector(".recht") : null, unten = rc ? Math.max(H.unten, 14 + rc.offsetHeight + 8) : H.unten;
  const x0 = H.links, x1 = BW - H.rechts, hMin = bh * H.minMod, hMax = bh * H.maxMod, oben = rc ? Math.min(H.oben, 12) : H.oben, frei = bh - oben - H.luft - tmax - unten;
  let hm = Math.min(hMax, Math.max(hMin, (x1 - x0) / hc.asp));
  if (hm > frei) hm = Math.max(rc ? Math.min(hMin, 40) : hMin, frei);
  if (!Number.isFinite(hm) || hm < 40) hm = Math.max(40, hMin || 200);                // Sicherung: Schrift noch nicht geladen oder Bühne nicht im Layout
  // Runde 2 (22.11.2026, Befund: unter flachen Modellen viel Leerraum unter kurzen Texten): der Block steht mittig für die mittlere Texthöhe der Bühne (H.bezug), nicht für die größte; der längste
  // Text reicht dann tiefer, aber nie näher als H.unten an die Unterkante (Kontakt: Überschrift und Wege stehen zusammen, dort zählt die Summe)
  const hp = hh.filter(v => v > 0), tRef = h.id === "kon" || !hp.length || H.bezug !== "mittel" ? tmax : hp.reduce((a, v) => a + v, 0) / hp.length;
  const block = hm + H.luft + tRef, y0 = Math.max(oben, Math.min(Math.min((bh - block) * (hc.hoch ?? H.hoch), H.obenMax * bh), bh - unten - tmax - H.luft - hm)), textTop = Math.round(y0 + hm + H.luft);
  tf.style.setProperty("--ht", textTop + "px");
  return { region: { x0, x1, y0, y1: y0 + hm }, textTop, tmax, hm, ueber: textTop + tmax + unten - bh };
}
// Ausgang rechts (Breitbild-Reparatur 01.12.2026, S1/S2; lage.js AUSGANG): höchstens AUSGANG.luft px links von Wortmarke und Leiste (beide fest am rechten Rand, z-index über der Linie). Gemessen am
// Element; vor nav.js sind beide noch verborgen (hidden), dann kurz sichtbar gemessen. Ohne Maß bleibt x.
function ausgangX(x) {
  for (const el of [$(".kleinmarke"), $(".nav")]) {
    if (!el) continue;
    const war = el.hidden; if (war) el.hidden = false;
    const r = el.getBoundingClientRect(); if (war) el.hidden = true;
    if (r.width > 0 && r.height > 0) x = Math.min(x, Math.floor(r.left) - AUSGANG.luft);
  }
  return x;
}
function messen() {
  const vh = innerHeight, W = d.documentElement.clientWidth, k = klein.matches;
  // stehendes Bild der Eröffnung: das Feld .kopf klebt sticky für EROEFFNUNG.halt.strecke Bildschirmhöhen; der Wrapper ist so viel höher
  const er = EROEFFNUNG.halt.an && ER.feld ? Math.round((k ? EROEFFNUNG.handy.strecke : EROEFFNUNG.halt.strecke) * vh) : 0, ew = $(".eroeffnung"), kopf = $(".kopf");
  if (k) for (const n of d.querySelectorAll(".namenszug, .schluss")) schriftPassen(n);
  if (ew && kopf) ew.style.setProperty("--er-gang", er > 0 ? Math.round(kopf.offsetHeight + er) + "px" : "");
  for (const h of HAEUSER) {
    // Sticky-Länge = Summe der Abschnitte (ablauf.js *_PLAN, lage.js *.strecke) ohne den Anlauf (er läuft vor dem Anschlag)
    const bh = h.buehne.offsetHeight || vh, sum = PLAN[h.id].slice(anlaufN(h)).reduce((a, q) => a + wegVon(h, q), 0);
    h.gang.style.setProperty("--gang", Math.round(bh * (1 + sum)) + "px");
  }
  // Handy, Runde 25 (24.11.2026, Befund „leere Übergänge“: zwischen zwei Bühnen stand rund ein halber Bildschirm Papier, unter dem letzten Text der einen und über dem Modellfeld der nächsten): die Bühne
  // rückt um den Leerraum unter dem letzten Text der Bühne davor und über ihrem Feld hinauf (negativer Rand am Gang), bis HANDY.ueberlapp Papier zwischen Text und Feld bleibt; nichts liegt über Text oder
  // Modell (die Bühnen sind durchsichtig, der Leerraum überlagert nur Leerraum). Nicht nach dem Nachlauf des Werdegangs (dort steht „Womit ich arbeite“) und nicht vor der ersten Bühne.
  for (let i = 0; i < HAEUSER.length; i++) {
    const h = HAEUSER[i], q = HAEUSER[i - 1];
    let mt = 0;
    if (k && q && !q.sec.querySelector(".nachlauf")) {
      const lay = handyLage(h, h.buehne.offsetHeight || vh, h.buehne.clientWidth || W), layQ = handyLage(q, q.buehne.offsetHeight || vh, q.buehne.clientWidth || W), bq = q.buehne.offsetHeight || vh;
      const tz = q.texte[q.texte.length - 1], textEnde = layQ.textTop + (tz ? tz.offsetHeight : layQ.tmax), pad = parseFloat(getComputedStyle(h.sec).paddingTop) || 0;
      mt = -Math.max(0, Math.round(pad + (bq - textEnde) + lay.region.y0 - HANDY.ueberlapp));
    }
    h.gang.style.marginTop = mt ? mt + "px" : "";
  }
  const rand = pos($(".kern .lande")).x, sL = k ? HANDY.linie.x : rand - Math.min(LINIE.rand, rand * .5);   // Handy: die Bühnenlinien (ERZ) beginnen auf der Schiene der Seite
  // Spalte der Seite (lage.js SEITE.breite, stil.css --vb): x0 … x1 in Seitenpixeln, bis zur Höchstbreite das ganze Fenster; der Ausgang der Linie liegt spiegelbildlich zur Schiene
  // Reparaturrunde 4 (S2): über SEITE.breite wächst die Spalte um SEITE.wachsen der Mehrbreite (gerechnet auf innerWidth wie 100vw in stil.css --vb)
  const vw = innerWidth || W, B = Math.min(W, Math.round(SEITE.breite + Math.max(0, vw - SEITE.breite) * (SEITE.wachsen || 0))), x0 = Math.round((W - B) / 2);
  V = { vh, W, k, sL, rand, exitX: k ? W - sL : ausgangX(W - sL), er, x0, x1: W - x0 };
  d.documentElement.style.setProperty("--aus-rechts", k ? "0px" : W - V.exitX + "px");   // stil.css .womit .spalten: Felder enden links vom Ausgang (S1/S2)
  spalteSetzen();
  for (const h of HAEUSER) {
    const g = pos(h.gang), bh = h.buehne.offsetHeight || vh, BW = h.buehne.clientWidth || W;
    // Handy, Runde 26 (24.11.2026, Befund „lose graue Striche unten links am Ende der Migration“): der Aufbau beginnt erst, wenn das Modellfeld ganz im Bild ist (Unterkante des Feldes mindestens
    // HANDY.anlaufRand über dem Fensterrand), nicht schon, wenn nur seine Oberkante unter dem Text der Bühne davor hereinragt; die Schere zeigte dort Teile des Gerüsts ohne Zusammenhang
    const wAmax = k && h !== HAEUSER[0] ? Math.max(HANDY.anlaufMin * vh, Math.min(HANDY.anlauf * vh, vh - HANDY.anlaufRand - handyLage(h, bh, BW).region.y1)) : anlaufWeg() * vh;
    // Abschnitte: je Abschnitt von a bis e im Scrollstand, streng nacheinander, ganze Pixel. Die nA Anlauf-Abschnitte teilen sich die letzten ANLAUF.weg Fensterhöhen vor dem Anschlag
    // der Bühne (anteilig), alle weiteren folgen ab dem Anschlag mit ihrem Scrollweg
    const P = PLAN[h.id], nA = anlaufN(h), sA = P.slice(0, nA).reduce((a, q) => a + wegVon(h, q), 0), wA = nA ? wAmax : 0;
    let y = g.y - wA;
    const st = P.map((q, i) => {
      const w = i < nA ? wA * wegVon(h, q) / sA : bh * wegVon(h, q), a = Math.round(y); y += w;
      const e = Math.round(y);
      return { ...q, a, e, w: e - a };
    });
    h.M = { gTop: g.y, gBot: g.y + g.h, bh, BW, st, sN: Object.fromEntries(st.map(q => [q.n, q])), sticky: g.y + g.h - bh };
    // Bildband (lage.js SEITE.band, bandY): höchstens Spaltenbreite · band hoch, mittig in der Bühne; Handy: die ganze Bühne
    h.M.bH = k ? bh : Math.min(bh, Math.round((V.x1 - V.x0) * SEITE.band)); h.M.by0 = Math.round((bh - h.M.bH) / 2);
    // Texte der Halte auf das Band (lage.js *.halte: oben = Oberkante, mitte = Mitte des Textblocks beim Anteil der Bandhöhe; Handy: --ht überstimmt, stil.css)
    h.texte.forEach((t, i) => { const q = h.cfg.halte[i]; t.style.setProperty("--oben", Math.round(q.mitte !== undefined ? bandY(h, q.mitte) - t.offsetHeight / 2 : bandY(h, q.oben)) + "px"); });
    h.M.txIv = h.art.txIv ? h.art.txIv(h) : textFenster(h);                        // Scrollbereiche, in denen der Text j steht
    if (k) { h.M.handy = handyLage(h, bh, BW); h.M.region = h.M.handy.region; } else h.M.region = h.art.region(h);
    h.M.zeit = h.art.zeit(h);
  }
  if (ER.feld) {
    const BW = ER.feld.clientWidth || W, bh = ER.feld.offsetHeight || vh, B = EROEFFNUNG.buehne, hb = EROEFFNUNG.handy;
    // Handy: der Tisch steht mit hb.rand px Abstand mittig im Feld unter dem Namen (Höhe aus der Breite und hb.asp)
    const hm = Math.min(bh * .92, (BW - hb.rand - (hb.rechts ?? hb.rand)) / hb.asp), hy = Math.max(0, hb.unten !== undefined ? bh - hm - hb.unten : (bh - hm) * (hb.hoch ?? .4));
    ER.M = { BW, bh, region: { x0: hb.rand, x1: BW - (hb.rechts ?? hb.rand), y0: hy, y1: hy + hm, anker: hb.anker } };   // anker "unten" (Runde 2): der Tisch steht unten im Ausschnitt, dicht über der Querung der Linie
    // EROEFFNUNG Breitbild: das Feld .tisch ist das ganze Feld .kopf (eine Fensterhöhe). Bahn des Fliegers (bahn, Feldpixel): xR = Senkrechte rechts neben dem Tisch, yF = Waagerechte vorn
    // unter seinen Füßen; der Tisch steht im Ausschnitt dazwischen: unter der Unterzeile, ab EROEFFNUNG.buehne.links der Spalte, mit buehne.luft Abstand zur Bahn, unten bündig.
    if (!k) {
      const fr = ER.feld.getBoundingClientRect(), nz = $(".namenszug").getBoundingClientRect(), vb = V.x1 - V.x0, FL = EROEFFNUNG.flieger;
      const xR = V.x1 - fr.left - Math.max(FL.rechts.min, vb * FL.rechts.anteil);
      let yF = bh - Math.max(FL.unten.min, vh * FL.unten.anteil);
      const x0 = V.x0 - fr.left + vb * B.links, x1 = xR - B.luft;
      let y0 = nz.bottom - fr.top + B.oben, y1 = yF - B.luft;
      const hMax = (x1 - x0) * B.hoch;
      if (y1 - y0 > hMax) { y0 += (y1 - y0 - hMax) * B.mitte; y1 = y0 + hMax; yF = y1 + B.luft; }   // hohe Fenster: Tisch und Bahn rücken in die Höhe (EROEFFNUNG.buehne.mitte, .5 = mittig)
      ER.M = { BW, bh, region: { x0, x1, y0, y1, anker: "unten" }, bahn: { xR, yF } };
    }
  }
}

// ---------- 3D laden, einrichten ----------
let B3 = null, B3laedt = null, introBis = 0;
// Ladezeit (30.11.2026): buehne3d.js und three.js lädt der Kopf schon als modulepreload (Netz), ausgeführt werden sie erst, wenn die Seite steht (Textblöcke, Linie, Navigation); vorher gibt es kein 3D
let modulB3p = null;
const modulB3 = () => modulB3p || (modulB3p = import("./buehne3d.js"));
const flugB3 = () => { if (!klein.matches) import("./flug3d.js").catch(() => {}); };             // Flug der Eröffnung (nur Breitbild): kommt mit, wird aber von buehne3d.js erst beim Bau der Eröffnung per import() angefordert
// Szenenmodule (Leistung, 25.11.2026): stehen nicht mehr im ersten Ladeweg (buehne3d.js lädt sie beim Bau der jeweiligen Szene per import()); nach dem ersten 3D-Bild holt der Browser sie mit niedriger Priorität vor
const SZENEN_MODULE = ["modelle-neuewebsite.js", "modelle-migration.js", "modelle-shops.js", "modelle-schnittstellen.js", "modelle-gestaltung.js", "modelle-betreuung.js", "modelle-werdegang.js", "modelle-zusammenarbeit.js", "modelle-kontakt.js", "flug3d.js"];
function szenenVorladen() {
  for (const f of SZENEN_MODULE) { const l = d.createElement("link"); l.rel = "modulepreload"; l.href = f; l.setAttribute("fetchpriority", "low"); d.head.appendChild(l); }
}
const dprFuer = (W, H) => { let p = Math.min(devicePixelRatio || 1, klein.matches ? HANDY.pixel : 1.75); while (p > 1 && W * H * p * p > 4.2e6) p -= .25; return Math.max(1, p); };
const leer = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1200 }) : setTimeout(r, 200));
const canvas = $("canvas.raum");
let cw = 0, ch = 0;
// Höhe des Canvas: Handy = große Fensterhöhe (100lvh; die Adressleiste fährt beim Wischen ein und aus, die Bühnen sind 100svh hoch), sonst die Fensterhöhe. Der Canvas bekommt am Handy diese Höhe in px,
// damit er bei eingefahrener Adressleiste nicht gestreckt wird und sich die Bühnen nicht verschieben.
let sonde = null;
const fensterHoehe = () => {
  if (!klein.matches) return innerHeight;
  if (!sonde) { sonde = d.createElement("div"); sonde.setAttribute("aria-hidden", "true"); sonde.style.cssText = "position:fixed;left:0;top:0;width:1px;height:100vh;visibility:hidden;pointer-events:none"; d.body.appendChild(sonde); }
  sonde.style.height = "100vh"; const a = sonde.offsetHeight; sonde.style.height = "100lvh"; const b = sonde.offsetHeight;
  return Math.max(innerHeight, a, b);
};
async function basis() {
  if (B3laedt) return B3laedt;
  B3laedt = (async () => {
    // sofort: der Schreibtisch soll stehen, bevor man losscrollt (buehne3d.js und three.js lädt der Kopf schon als modulepreload)
    flugB3();
    const mod = await modulB3();
    cw = d.documentElement.clientWidth; ch = fensterHoehe();
    canvas.style.height = klein.matches ? ch + "px" : "";
    mod.start(canvas, dprFuer(cw, ch)); mod.groesse(cw, ch);
    B3 = mod; return mod;
  })();
  return B3laedt;
}
// Pause im Scrollen abwarten, bevor eine Szene vorgewärmt wird (Messung am Nothing Phone (1), 01.12.2026): beim ersten Zeichnen übersetzt und lädt die Grafikkarte (Adreno, ohne parallele Shaderübersetzung)
// Shader und Texturen; das steht sie 100 bis 400 ms, ohne dass der Hauptthread arbeitet. Passierte das mitten im Scrollen (die Szene nach der aktuellen wird ab einem halben Fenster Scrollen gebaut und
// gleich vorgewärmt), blieben Bilder aus. Jetzt wartet das Vorwärmen, bis das Scrollen eine Weile steht (bewegtBis), spätestens bis die Szene weniger als WARM_NAH Fensterhöhen entfernt ist.
// Ruckler (01.12.2026): spätestens bei 1,5 statt 0,9 Fensterhöhen; im Breitbild gilt eine Bühne schon ab etwa 1,1 Fensterhöhen als sichtbar (h.sicht), wer ohne Pause scrollte, bekam dort nie ein Vorwärmen
const WARM_NAH = 1.5;
const pauseAb = h => new Promise(r => { const f = () => { if (performance.now() > bewegtBis || h.sicht || !h.M || !V || h.M.gTop - scrollY < WARM_NAH * V.vh) r(); else setTimeout(f, 120); }; leer().then(f); });
// Bau ebenso (Ruckler, 01.12.2026; Messung Nothing Phone: im Werdegang bei 31.200 px ein Bild mit 134 ms, weil Zusammenarbeit mitten im Scrollen gebaut wurde; Desktop-Zählung: alle Szenen begannen
// ihren Bau 4 bis 8 Fensterhöhen vorher, aber oft mitten im Scrollen, denn der Leerlauf kommt nach spätestens 1,2 s auch ohne Pause): eine Szene, die noch weit weg ist, wird im Leerlauf und erst in
// einer Scrollpause gebaut, spätestens wenn sie näher als BAU_NAH Fensterhöhen ist (so nah wie vorher im ungünstigsten Fall: wer ohne Pause durchscrollt, baut wie bisher rund 6 Fensterhöhen vorher).
const BAU_NAH = 6;
const bauAb = h => new Promise(r => { const f = () => { if (h.laedt || performance.now() > bewegtBis || !h.M || !V || h.M.gTop - scrollY < BAU_NAH * V.vh) r(); else setTimeout(f, 120); }; leer().then(f); });
const bauVormerken = h => { if (h.vorbau || h.laedt) return; h.vorbau = true; bauAb(h).then(() => laden(h)); };
async function laden(h) {
  if (h.laedt) return; h.laedt = true;
  try {
    const mod = await basis();
    ladenEr();                                                                  // kommt eine Szene vor dem Seitenstand an die Reihe, startet die Eröffnung jetzt
    if (ER.laedt) await ER.laedt;                                               // zuerst der Schreibtisch der Eröffnung
    // nacheinander bauen: erst die Häuser darüber, die schon laden
    for (const v of HAEUSER) { if (v === h) break; if (v.laedt) await new Promise(r => { const t = setInterval(() => { if (v.szene || v.fehler) { clearInterval(t); r(); } }, 60); }); }
    // Ruckler (01.12.2026): Bau und das Neumessen der ganzen Seite (alles: Höhen, Linien, anpassen für alle Szenen) liefen in einer Aufgabe, am Handy zusammen weit über 100 ms; zwischen beiden kommt jetzt ein Leerlauf,
    // die Szene gilt erst danach als da (kein Bild dazwischen sieht sie halb eingerichtet)
    const sz = await mod[h.art.bau]({ narrow: klein.matches }); await leer();
    h.szene = sz; modellKlein(h.szene, h.id);
    h.fmt = klein.matches ? "n" : "d";
    alles();
    // Vorwärmen (Feinschliff 20.11.2026: beim ersten Zeichnen einer Szene hakte es rund 0,3 s): Shader, Geometrie und Texturen gleich nach dem Bau im Leerlauf an die Grafikkarte geben, nicht erst,
    // wenn die Bühne ins Bild kommt (kern-klein.js vorwaermen: ein Bild in ein Pixel am Rand)
    // Danach alles Sichtbare neu zeichnen (Abnahme 20.11.2026): der Canvas hat kein preserveDrawingBuffer, nach dem vorgewärmten Bild ist der Puffer leer; stand gerade ein ruhendes Bild (der Tisch der
    // Eröffnung, während Neue Website 2,2 Fensterhöhen vor ihrem Anschlag lädt), blieb es bis zum nächsten Scrollen weg
    // Texturen lädt vorwaermenAsync einzeln hoch, jede nach einer eigenen Pause (Ruckler, 01.12.2026: am Handy stand die Grafikkarte sonst für alle Drucke einer Szene am Stück, Shops 45, Migration 33);
    // steht das Scrollen nicht (pauseAb endete, weil die Szene näher als WARM_NAH ist), kommt der Rest am Stück wie bisher; ist die Szene schon im Bild, lädt ihn das erste echte Bild
    if (h.szene.vorwaermen) pauseAb(h).then(async () => { if (!h.sicht) { if (h.szene.vorwaermenAsync) await h.szene.vorwaermenAsync(() => pauseAb(h).then(() => h.sicht ? false : performance.now() > bewegtBis ? true : "rest")); else h.szene.vorwaermen(); schmutzig = true; ruf(); } });
    try { vorbauen(); } catch (e) { /* der Vorbau ist nur eine Beschleunigung */ }
  } catch (e) { h.fehler = true; console.error("[gesamt] 3D nicht gestartet:", e); d.documentElement.classList.add("kein3d"); alles(); }
}

// Vorbau (Leistung, 25.11.2026): die nächste Szene wird schon im Leerlauf gebaut, bevor man sie braucht (Messung Handy: Szenenbau mitten im Scrollen = Bilder von 250 bis 580 ms). Gebaut wird bis zu der Szene
// nach der, in der man gerade steht (VORBAU; die übernächste ab einem halben Fenster Scrollen oder 8 s nach dem Laden); die Reihenfolge und der Bau selbst bleiben die von laden(). Eilig (bau.eilig): eine ungebaute Szene ist weniger als 3 Fensterhöhen entfernt, dann
// zeichnet kern-klein.js zeichnen() ohne auf Leerlauf zu warten.
// Ruckler (01.12.2026): zwei Szenen voraus statt einer; gebaut wird nur in Scrollpausen (bauAb), je weiter voraus, desto eher fällt der Bau in eine Pause statt an die Grenze BAU_NAH
const VORBAU = 2, VORBAU_ALTER = 8000;
let vorbauUhr = 0;
function vorbauen() {
  if (!ER.szene || !V || !B3) return;
  const jetzt = performance.now();
  if (ER.t0 > 0 && jetzt < ER.t0 + EA.dauer * 1000 + 300) return;                // der Tisch der Eröffnung baut sich in der Zeit auf, das soll nicht haken
  let i0 = HAEUSER.findIndex(h => h.M && h.M.gBot > scrollY);
  if (i0 < 0) i0 = HAEUSER.length - 1;
  // Die Szene nach der aktuellen kommt dazu, sobald man losscrollt oder die Seite 8 s steht (wer sofort wieder geht, lädt die Bilder der Migration, 1,3 MB, nicht mit); Seitenanfang davor: nur die erste Szene wie bisher
  const spaet = scrollY > .5 * V.vh || jetzt > VORBAU_ALTER;
  if (!spaet && !vorbauUhr) vorbauUhr = setTimeout(() => { vorbauUhr = 0; vorbauen(); }, VORBAU_ALTER + 100 - jetzt);
  const ziel = Math.min(HAEUSER.length - 1, i0 + (spaet ? VORBAU : 0));
  for (let i = 0; i <= ziel; i++) {
    const h = HAEUSER[i];
    if (!h.M) return;
    if (h.laedt) continue;
    bauVormerken(h);
    return;                                                                      // eine Szene nach der anderen (laden() hängt sich an den Bau der vorigen)
  }
}
// Schreibtisch der Eröffnung laden (nach dem Auftakt der Linie, basis() wartet darauf); der Aufbau läuft ab dann in der Zeit, steht man schon tiefer in der Seite, ist er fertig
function ladenEr() {
  if (ER.laedt || !ER.feld) return;
  ER.laedt = (async () => {
    try {
      const mod = await basis();
      const sz = await mod.eroeffnung({ narrow: klein.matches }); modellKlein(sz, "er");
      // Shader und Geometrie sofort (der Tisch muss beim Laden ohne Haken da sein); die Shader übersetzt der Browser nebenher (vorwaermenAsync), erst danach gilt die Szene als da
      if (sz.vorwaermenAsync) await sz.vorwaermenAsync(); else if (sz.vorwaermen) sz.vorwaermen();
      ER.szene = sz;
      szenenVorladen();
      ER.t0 = ER.feld.getBoundingClientRect().bottom > 0 ? performance.now() : -1;
      alles();
      setTimeout(vorbauen, ER.t0 > 0 ? EA.dauer * 1000 + 400 : 0);
    } catch (e) { ER.fehler = true; console.error("[gesamt] Eröffnung nicht gestartet:", e); }
  })();
}

// Weiter weg (Erik, 24.11.2026; lage.js SEITE.modell): EIN Faktor für alle Szenen. Jede Szene bekommt beim Laden ein passen, das den Ausschnitt der Modelle (und seine Teilausschnitte je Halt, Objekte mit x0 x1 y0 y1;
// Listen wie region.texte = Textzeilen bleiben) um SEITE.modell verkleinert: waagerecht um die Mitte, senkrecht bei Szenen mit unten bündiger Kamera (nw, shop, sst, ges, bet, wer, Eröffnung, region.anker "unten") um die
// Unterkante (die Bodenlinie liegt wie vorher), sonst um die Mitte. Handy: unverändert. Die Linie rechnet aus der Projektion der Modelle und folgt von selbst.
const MODELL_UNTEN = ["nw", "shop", "sst", "ges", "bet", "wer", "er"];
function kleinerFeld(R, k, unten, anker) {
  if (!R || typeof R !== "object" || Array.isArray(R)) return R;
  const box = ["x0", "x1", "y0", "y1"].every(n => typeof R[n] === "number"), u = R.anker ? R.anker === "unten" : unten, o = {};
  for (const n of Object.keys(R)) o[n] = box && ["x0", "x1", "y0", "y1"].includes(n) ? R[n] : kleinerFeld(R[n], k, unten, anker);
  if (box) {
    const w = (R.x1 - R.x0) * k, hh = (R.y1 - R.y0) * k, mx = (R.x0 + R.x1) / 2, my = (R.y0 + R.y1) / 2;
    o.x0 = mx - w / 2; o.x1 = mx + w / 2; o.y0 = u ? R.y1 - hh : my - hh / 2; o.y1 = u ? R.y1 : my + hh / 2;
  }
  return o;
}
function modellKlein(szene, id) {
  const p = szene.passen; if (!p) return;
  const k = SEITE.modellJe && typeof SEITE.modellJe[id] === "number" ? SEITE.modellJe[id] : SEITE.modell;   // lage.js SEITE.modellJe
  szene.passen = (W, H, R) => p.call(szene, W, H, V && !V.k && k && k < 1 ? kleinerFeld(R, k, MODELL_UNTEN.includes(id)) : R);
}
// Szene auf ihre Bühne rechnen: Breitbild die Bühne mit dem Ausschnitt der Modelle (region). Handy: die Kamera blickt auf einen Bildrahmen von der Höhe der Bühne (Perspektive wie im Breitbild), dessen MITTE auf der Mitte des Feldes
// der Modelle liegt (zeichne3d verschiebt den Rahmen entsprechend). Läge das Feld außermittig im Rahmen, stünden die Modelle schräg im Bild (Parallaxe), und ihre Höhe käme anders heraus als gerechnet (Shops am Handy:
// 202 statt 365 px, tmp/handy/t2.mjs); rechnete man auf einen Rahmen nur so hoch wie das Feld, wäre die Kamera viel zu nah (starke Perspektive).
function passenFeld(szene, M) {
  const R = M.region, fh = R.y1 - R.y0;
  if (V.k) szene.passen(M.BW, M.bh, { x0: R.x0, x1: R.x1, y0: (M.bh - fh) / 2, y1: (M.bh + fh) / 2, ...(R.anker ? { anker: R.anker } : {}) });   // anker: nur die Eröffnung (EROEFFNUNG.handy.anker)
  else szene.passen(M.BW, M.bh, R);
}
// Handy (30.11.2026, Rundgang: „KUNDENDATEN / BEWERBUNGEN / WARENWIRTSCHAFT fehlen“): die Bühne hat hochkant keine Linie (h.weg null), die Namen der Geräte (Schnittstellen, ART.sst weg) stehen trotzdem über den
// Geräten: Lage aus der Projektion der Szene wie im Breitbild, je Bild folgt die Ebene dem Bildausschnitt (schilderZeigen; stil.css #schnittstellen .b-faden: nur .b-schilder sichtbar)
function schilderBauen(h) {
  h.schilderH = null;
  const g = h.svg.querySelector(".b-schilder"); if (!g || !h.szene || !h.szene.weg) return;
  g.textContent = "";
  const w = h.szene.weg(HANDY.linie.x, h.M.BW, LINIE.radius);
  if (!w || !w.schilder) return;
  h.svg.setAttribute("width", h.M.BW); h.svg.setAttribute("height", h.M.bh); h.svg.setAttribute("viewBox", `0 0 ${h.M.BW} ${h.M.bh}`);
  h.schilderH = w.schilder.map(q => {
    const t = d.createElementNS(NS, "text"); t.setAttribute("x", f(q.x)); t.setAttribute("y", f(q.y - 6)); t.textContent = q.text.toLocaleUpperCase("de-DE");   // 6 statt SST.buehne.schild: der Bildausschnitt am Handy vergrößert bis 3,8-fach, der Abstand wüchse mit
    g.appendChild(t); return { el: t, on: q.on, an: null, x: q.x, bw: 0 };
  });
  h.svg.classList.add("bereit"); h.pan = null;
}
function schilderZeigen(h) {
  if (!h.schilderH || !h.M || h.M.gTop - yS > 2 * V.vh || yS - h.M.gBot > V.vh) return;
  const R = h.M.region, dy = (R.y0 + R.y1 - h.M.bh) / 2;                         // der Rahmen der Kamera liegt mit seiner Mitte auf der Mitte des Feldes (passenFeld, zeichne3d)
  const t = zeitVon(yS, h.M.zeit), g = h.szene.lage(t), b = h.szene.bAt(t), sk = g.k.toFixed(4), p = f(g.x) + "," + f(g.y + dy) + "," + sk;
  if (p !== h.pan) { h.pan = p; const st = h.svg.style; st.transformOrigin = "0 0"; st.transform = `translate(${f(g.x)}px,${f(g.y + dy)}px) scale(${sk})`; st.setProperty("--sk", sk); }
  // Prüfrunde Handy 01.12.2026 (M8): ein Name, der im Ausschnitt an der Schiene links oder am Fensterrand rechts angeschnitten wäre („UNGEN“ am Halt erp), bleibt aus; Breite auf dem Schirm
  // ist fest (Schrift gegen --sk gerechnet), einmal gemessen
  const xl = HANDY.linie.x + HANDY.schere.schiene, xr = h.M.BW;
  for (const q of h.schilderH) {
    if (!q.bw) { try { q.bw = q.el.getComputedTextLength() * g.k; } catch (e) { q.bw = 0; } }
    const cx = g.x + q.x * g.k, ganz = !q.bw || (cx - q.bw / 2 >= xl && cx + q.bw / 2 <= xr);
    const an = b >= q.on && ganz; if (an !== q.an) { q.an = an; q.el.classList.toggle("an", an); }
  }
}
// Szene auf ihre Bühne rechnen und den Weg der Linie in der Bühne bauen (ohne 3D: einfacher Ersatzweg)
function anpassen(h) {
  const M = h.M;
  if (h.szene) passenFeld(h.szene, M);
  if (h.szene && h.szene.maske) h.szene.maske(-1, -1);                          // Bildschirme ohne Blende (am Handy setzt sie maskeSetzen nur während einer Kamerafahrt)
  if (V.k && !ERZ.has(h.id) && h.id !== "kon") { h.weg = null; schilderBauen(h); return; }          // (Kontakt: Weg in die Karte, konZeichnen) hochkant: keine Linie in der Bühne (nur die Namen der Geräte, Schnittstellen), außer den Stellen, an denen die Linie erzählt (ERZ)
  h.svg.setAttribute("width", M.BW); h.svg.setAttribute("height", M.bh); h.svg.setAttribute("viewBox", `0 0 ${M.BW} ${M.bh}`);
  const w = h.art.weg(h, LINIE.radius);
  h.pfade.forEach((p, i) => p.setAttribute("d", w.d[i] || "M0,0"));
  h.knotenG.textContent = "";
  const kreis = ([x, y]) => { const c = d.createElementNS(NS, "circle"); c.setAttribute("cx", f(x)); c.setAttribute("cy", f(y)); c.setAttribute("r", 5); h.knotenG.appendChild(c); return c; };
  h.weg = { len: h.pfade.map(p => p.getTotalLength()), knoten: w.knoten.map(kreis), exitX: w.exitX };
  for (let i = 0; i < h.pfade.length; i++) { const l = h.weg.len[i] || 0; h.pfade[i].style.strokeDasharray = `${f(l + 1)} ${f(l + 1)}`; h.pfade[i].style.strokeDashoffset = f(l + 1); }
  h.svg.classList.add("bereit");
  h.key = "";
  if (V.k) schilderBauen(h);
}

// ---------- Rote Linie der Seite ----------
const svg = $(".faden"), lp0 = $(".l-1"), kugel = $(".kugel"), erKnoten = $(".er-knoten");
// Verbinder in der Seite: einer nach jeder Bühne (zur nächsten bzw. ans Seitenende)
const ZIEL = $(".schluss .ziel");                 // Ende der Linie: Punkt hinter dem Namen im Schluss
const VB = HAEUSER.map(() => { const p = d.createElementNS(NS, "path"); p.setAttribute("class", "linie"); p.setAttribute("fill", "none"); svg.insertBefore(p, erKnoten); return p; });
let tab = [], len1 = 0, gebaut = false, t0 = 0, erP0 = [0, 0];   // erP0: Punkt des Namens (EROEFFNUNG: dort steht der Punkt, bis er sich zum Flieger faltet)
let STR = [];                                    // Strecken der Linie in ihrer Reihenfolge
// rechtwinkliger Weg mit weichen Ecken (kurve.js ecken: Übergangsbogen mit stetiger Krümmung statt Viertelkreis, 26.11.2026; ab dem Punkt a durch die Ecken e bis zum letzten Punkt); r: der bisherige Radius der Ecke
// (Setzstrecke eckSatz(r) = ECKE.faktor · r, höchstens die halbe Gerade) für alle Ecken oder je Ecke eine Liste (Werdegang)
// Länge des Weges am nächsten Tabellenpunkt zu p (ab dem letzten Fund)
function abtaster(el) {
  const L = el.getTotalLength(), n = Math.max(2, Math.ceil(L / 4)), pts = new Array(n + 1);
  for (let i = 0; i <= n; i++) { const q = el.getPointAtLength(L * i / n); pts[i] = [q.x, q.y]; }
  let ab = 0;
  const laengeBei = p => { let best = ab, bd = Infinity; for (let i = ab; i <= n; i++) { const dd = (pts[i][0] - p[0]) ** 2 + (pts[i][1] - p[1]) ** 2; if (dd < bd) { bd = dd; best = i; } } ab = best; return L * best / n; };
  return { L, pts, laengeBei };
}
// Scrollmarke (wie linie.js): die Spitze steht bei LINIE.hoehe der Fensterhöhe, waagerechte Strecken bekommen eigenen Scrollweg (k je px)
const dazu = (mk, l, y, k) => { const v = mk[mk.length - 1]; mk.push([Math.max(y - LINIE.hoehe * V.vh, v[0] + (l - v[1]) * k), l]); };

// Längen der ersten und der letzten Geraden eines Weges aus ecken() (a Anfang, e Ecken, r ein Radius): kurve.js geraden
// Wie weit eine Bühne gerade gegen ihre Ruhelage in der Seite verschoben ist (px, + tiefer; sticky): am Eingang gegen die Oberkante des Gangs (ende = false), am Ausgang
// gegen die Lage unten im Gang (ende = true). Die Linie in der Bühne (auch mit Kamerafahrt oder Pan) bleibt dabei, wie sie ist.
const bVersatz = (h, ende) => { const M = h.M; return bTop(h, scrollY) - (ende ? M.gBot - M.bh : M.gTop); };
// Wo der Anfang der Bühnenlinie gegen seine Ruhelage (V.sL, −6) steht: Pan (sst, zus) oder Kamerafahrt (shop, bet) rücken die Schiene mitten in der Szene weg.
// Dann zieht sich das Ende des Verbinders mit zurück (höher: um so viel; seitlich weg: bis über den Fensterrand), sonst stünde ein Stummel über der Bühne.
function anfangWeg(h) {
  const s = h.str[0]; if (!s) return { x: 0, y: 0 };
  const p = s.el.getPointAtLength(0), tr = h.svg.style.transform;
  let y = p.y;
  if (tr && tr !== "none") { if (h.trS !== tr) { h.trS = tr; h.trM = new DOMMatrix(tr); } y = h.trM.b * p.x + h.trM.d * p.y + h.trM.f; }
  const x = tr && tr !== "none" ? h.trM.a * p.x + h.trM.c * p.y + h.trM.e : p.x;
  return { x: x - V.sL, y: y + 6 };
}
// An den Bühnengrenzen: steht eine Bühne sticky gegen ihre Ruhelage verschoben (Versatz ≠ 0), wandern Anfang bzw. Ende des Verbinders mit (die erste bzw. letzte Gerade wird länger),
// so schließt die Linie ohne Lücke an die Linie in der Bühne an und der Punkt läuft ohne Sprung hinüber. Die Scrollmarken bleiben, gemessen wird auf dem Grundweg (len0) und
// die Länge stückweise auf den gezogenen Weg (lenD) umgerechnet (ziehL).
function ziehen() {
  const { sL } = V, r = LINIE.radius, rT = eckSatz(r);
  for (const s of STR) {
    const z = s.zug; if (!z) continue;
    // Anfang höchstens bis kurz vor die erste Ecke, Ende höchstens bis kurz hinter die letzte (der Weg kehrt nie um)
    const e0 = z.e[0], eV = z.n > 1 ? z.e[z.n - 2] : null;
    let yA = z.vorn && z.vorn.M ? z.a[1] + bVersatz(z.vorn, true) : z.a[1], yE = z.e[z.n - 1][1];
    if (z.hinten && z.hinten.M) {
      const w = anfangWeg(z.hinten); yE += bVersatz(z.hinten, false) + Math.min(0, w.y); if (Math.abs(w.x) > 2) yE = Math.min(yE, scrollY - 20);
      // Kopflinie: rückt die Schiene der Bühne weg (Kamerafahrt, Pan), zieht sich der Verbinder zurück (wie sonst) und die Linie der Bühne ist wieder ab ihrem Anfang gezeichnet (abAus)
      z.hinten.abAus = Math.abs(w.x) > 2 || Math.abs(w.y) > 2;
    }
    if (!s.eins && z.n > 1) yA = Math.min(yA, e0[1] - rT - 2);
    if (eV) yE = Math.max(yE, eV[1] + rT + 2);
    if (s.eins) yE = Math.max(yE, z.land[1] + 2);
    if (Math.abs(yA - z.yA) < .05 && Math.abs(yE - z.yE) < .05) continue;
    z.yA = yA; z.yE = yE;
    if (s.eins) {                                                              // Flug: nur die Schiene am Ende (von der Landung, schon auf der Schiene, zur ersten Bühne) zieht mit (EROEFFNUNG)
      const e = [[sL, yE]];
      s.el.setAttribute("d", z.kopf + ecken(z.land, e, r));
      z.gD = geraden(z.land, e, r); z.lenD = z.len0 - z.g0.letzte + z.gD.letzte;
    } else {
      const a = [z.a[0], yA], e = z.e.map((p, i) => i === z.n - 1 ? [p[0], yE] : p);
      s.el.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, e, r));
      z.gD = geraden(a, e, r); z.lenD = s.el.getTotalLength();
    }
    s.ist = -3;
  }
}
// Länge l auf dem Grundweg → Länge auf dem gezogenen Weg: erste Gerade gestreckt, Mitte verschoben, letzte Gerade gestreckt (ein einziges Stück: im Ganzen gestreckt)
function ziehL(z, l) {
  if (z.lenD === z.len0) return l;
  if (z.n === 1 && !z.kopf) return l * z.lenD / z.len0;
  const e0 = z.kopf ? 0 : z.g0.erste, e1 = z.kopf ? 0 : z.gD.erste, h0 = z.len0 - z.g0.letzte, h1 = z.lenD - z.gD.letzte;
  if (l <= e0) return e0 ? l * e1 / e0 : 0;
  if (l >= h0) return h1 + (l - h0) * z.gD.letzte / Math.max(1, z.g0.letzte);
  return e1 + (l - e0) * (h1 - e1) / Math.max(1, h0 - e0);
}

// Verbinder nach der Bühne h zur Bühne n; nach der letzten Bühne zum Namen im Schluss (Kreis zum Namen: quer über den oberen Abstand des Schlusses, dann von oben in den Punkt hinter
// „Andersen“, dort endet die Linie und der Punkt bleibt stehen) oder, ohne Schluss, ans Seitenende. Pfad und Scrollmarken ab s0
// Kopflinie (Reparaturrunde 4, S1; lage.js LINIE.kopf, stil.css --kopf): Höhe der Querung vor der Bühne n in ihren Bühnenpixeln, dicht über dem Höchsten, was im Bereich der Querung
// (Schiene … Ausgang xe der Bühne davor) in ihr steht: Zeilen aller Texte der Halte (auch der noch unsichtbaren; ohne den Versatz des Einblendens) und Ausschnitte der Modelle (region und ihre
// Teilausschnitte). Abstand: LINIE.kopf.luft bzw. anteil · Schriftgröße der Überschrift, mindestens so tief, dass ihr Bogen unter dem Ende der Linie der Bühne davor beginnt (spur) und der Bogen
// aus der Senkrechten seinen vollen Radius hat. Ergebnis { y Querung, j Einmündung in die Schiene, ab gezeichnete Linie der Bühne erst ab dieser Länge } oder null (Abschnitt ohne --kopf, Handy,
// Schiene der Bühne gerade nicht in Ruhelage).
function kopfLinie(n, xe, r) {
  const K = LINIE.kopf, cs = getComputedStyle(n.sec);
  if (!K || V.k || !n.M || !n.tafel || parseFloat(cs.getPropertyValue("--kopf")) !== 1) return null;
  const w = n.str && n.str[0] ? anfangWeg(n) : { x: 0, y: 0 }; if (Math.abs(w.x) > 2 || Math.abs(w.y) > 2) return null;
  const x0 = Math.min(V.sL, xe) - r, x1 = Math.max(V.sL, xe) + r, tb = n.tafel.getBoundingClientRect(), h2 = n.sec.querySelector("h2");
  let oben = Infinity;
  for (const t of n.texte) {
    const tf = getComputedStyle(t).transform, dy = tf && tf !== "none" ? new DOMMatrixReadOnly(tf).m42 : 0;
    for (const q of textRechtecke(t)) if (q.width > 1 && q.height > 1 && q.right - tb.left > x0 && q.left - tb.left < x1) oben = Math.min(oben, q.top - tb.top - dy);
  }
  const R = n.M.region, boxen = R ? [R, ...Object.values(R).filter(v => v && typeof v === "object" && "x0" in v && "y0" in v)] : [];
  for (const b of boxen) if (b.x1 > x0 && b.x0 < x1) oben = Math.min(oben, b.y0);
  if (!Number.isFinite(oben)) return null;
  const pt = parseFloat(cs.paddingTop) || 0, fs = h2 ? parseFloat(getComputedStyle(h2).fontSize) : 0;
  const y = Math.max(r + K.spur + 2 - pt, oben - Math.max(K.luft, fs * K.anteil)), j = y + r + 4;
  return { y, j, ab: j + 6 };
}
function verbinder(el, h, n, s0, Hd) {
  const r = LINIE.radius, a = [h.weg ? h.weg.exitX : V.exitX, h.M.gBot];
  let e;
  if (n) {
    // quer im oberen Innenabstand des Vorlaufs, ohne Vorlauf in dem des Abschnitts (Vorspann als erster Halt; nie durch einen Nachlauf darüber), sonst in der Lücke zwischen den Gängen
    // Anteil quer je Abschnitt aus stil.css --quer (Polish R2: Migration quert tiefer, sonst liefen ihre Querung und die Bodenlinie der Neuen Website als zwei Waagerechte dicht übereinander)
    // Abschnitte mit --kopf (Reparaturrunde 4): Querung in der Bühne dicht über der Überschrift (kopfLinie), die Linie der Bühne beginnt an der Einmündung (n.kopfAb, bauePfad)
    const top = n.M.gTop, oben = n.vorlauf || n.sec, cs = getComputedStyle(oben), pt = parseFloat(cs.paddingTop) || 0, q = parseFloat(cs.getPropertyValue("--quer")) || LINIE.quer;
    const kp = Math.abs(a[0] - V.sL) < 1 ? null : kopfLinie(n, a[0], eckSatz(r));
    const yQ = kp ? top + kp.y : n.vorlauf || pt ? pos(oben).y + (pt || 120) * q : a[1] + (top - a[1]) * q;
    n.kopfAb = kp ? kp.ab : 0;
    e = Math.abs(a[0] - V.sL) < 1 ? [[V.sL, top]] : [[a[0], yQ], [V.sL, yQ], [V.sL, kp ? top + kp.j : top]];
  } else if (ZIEL) {
    const z = pos(ZIEL), S = ZIEL.closest(".schluss"), zx = z.x + z.w / 2, zy = z.y + z.h / 2;
    const yQ = pos(S).y + (parseFloat(getComputedStyle(S).paddingTop) || 120) * LINIE.quer;
    e = [[a[0], yQ], [zx, yQ], [zx, zy]];
  } else e = [[a[0], Hd - LINIE.anschluss.ende]];
  el.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, e, r));
  const T = abtaster(el), mk = [[s0, 0]];
  for (const p of e) dazu(mk, T.laengeBei(p), p[1], LINIE.kWeg);
  const v = { el, len: T.L, kn: steigend(mk), kugel };
  // Anfang (Ausgang der Bühne h) und Ende (Schiene der Bühne n) ziehen mit den Bühnen mit (ziehen())
  v.zug = { a, e, r, n: e.length, len0: T.L, g0: geraden(a, e, r), vorn: h, hinten: n || null, yA: a[1], yE: e[e.length - 1][1] };
  v.zug.lenD = T.L; v.zug.gD = v.zug.g0;
  if (!n) {
    const maxS = Math.max(1, Hd - V.vh); for (const m of mk) m[0] = Math.min(m[0], maxS);   // das Ende ist erreichbar
    // am Namen: nach der Ankunft blendet die Linie aus, nur der Punkt bleibt (Erik, 10.11.2026); Scrollweg dafür: stil.css .schluss
    if (ZIEL) { const an = mk[mk.length - 1][0]; v.aus = [an + 4, an + 4 + Math.max(40, (maxS - an) * .75)]; }
  }
  return v;
}

function bauePfad() {
  // Breitbild-Reparatur 01.12.2026 (M2: nach dem Verkleinern des Fensters blieb die Seite so lang wie im größeren Layout, Ende und Schleife landeten mitten in der Seite): die Ebene .faden ist
  // absolut gesetzt und so hoch wie die Seite des vorigen Layouts; vor dem Messen der Seitenhöhe wird sie auf 0 gesetzt, sonst zählte sie selbst mit
  svg.style.height = "0px"; svg.setAttribute("height", 0);
  const { W, sL } = V, r = LINIE.radius, Hd = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight);
  svg.setAttribute("width", W); svg.setAttribute("height", Hd); svg.style.height = Hd + "px";
  // ---------- EROEFFNUNG: Flug im Raum (flug3d.js, lage.js EROEFFNUNG.flieger), danach die flache Linie ab der Landung ----------
  const D = pos($(EROEFFNUNG.flieger.start.ort)), S = pos(ER.feld), K1 = pos($(".kernsatz span"));
  // Das Feld .kopf klebt im Haltepunkt der Eröffnung sticky: gemessen wird seine Lage NACH dem Halt (Seite weitergescrollt), nicht die vom jetzigen Scrollstand
  const kd = V.er > 0 ? V.er - Math.min(scrollY, V.er) : 0;
  for (const q of [D, S]) q.y += kd;
  // Flug: vom Punkt des Namens (p0) durch den Raum des Tisches zum Landepunkt (land) links neben der ersten Zeile des Kernsatzes (Anker in Feldpixeln, flug3d.js); ab dort die flache Linie an der
  // Schiene (sL) zur ersten Bühne. Marken (ER.flug, erFlug): yF Ende des Faltens, yH Ende des stehenden Bildes, yL Landung (der Landepunkt steht auf LINIE.hoehe der Fensterhöhe)
  const FW = EROEFFNUNG.flieger.weg, p0 = [D.x + D.w / 2, D.y + D.h / 2], land = [sL, K1.y + K1.h * .5];
  erP0 = p0;
  ER.anker = { start: [p0[0] - S.x, p0[1] - S.y], land: [land[0] - S.x, land[1] - S.y] }; ER.ankerIst = null;
  ER.flug = V.er > 0 ? { yF: V.er * FW.falten, yH: V.er, yL: Math.max(V.er + 1, land[1] - LINIE.hoehe * V.vh) }
    : { yF: Math.max(1, p0[1] - LINIE.hoehe * V.vh) * FW.falten + 1, yH: 1, yL: Math.max(2, land[1] - LINIE.hoehe * V.vh) };
  ER.flug.yH = Math.max(ER.flug.yH, ER.flug.yF + 1);
  const kopf = `M${f(land[0])},${f(land[1])}`;
  const r1 = [[sL, HAEUSER.length ? HAEUSER[0].M.gTop : Hd - LINIE.anschluss.ende]];
  lp0.setAttribute("d", kopf + ecken(land, r1, r));
  if (erKnoten) { erKnoten.setAttribute("cx", f(p0[0])); erKnoten.setAttribute("cy", f(p0[1])); }

  const { kWeg } = LINIE;
  const T1 = abtaster(lp0); tab = T1.pts; len1 = T1.L;
  const mFlug = [[ER.flug.yL, 0]];
  for (const p of r1) dazu(mFlug, T1.laengeBei(p), p[1], kWeg);

  // Strecken: Flug, dann je Bühne ihre Strecken und der Verbinder danach
  STR = [{ el: lp0, len: len1, kn: mFlug, eins: true, kugel }];
  // die Schiene zur ersten Bühne zieht mit ihr mit (ziehen())
  if (HAEUSER.length) { const g = geraden(land, r1, r); STR[0].zug = { kopf, land, n: 1, len0: len1, lenD: len1, g0: g, gD: g, hinten: HAEUSER[0], yA: 0, yE: r1[0][1], a: [0, 0], e: r1 }; }
  let s = mFlug[mFlug.length - 1][0];
  for (const h of HAEUSER) h.kopfAb = 0;
  HAEUSER.forEach((h, i) => {
    // Kopflinie (verbinder, kopfLinie): der Verbinder mündet erst bei der Länge ab in die Schiene der Bühne. Die Art rechnet ihre Marken wie sonst (ab dem Augenblick, in dem der Anfang
    // der Schiene auf der Höhe des Punktes stünde: s − ab), die erste Strecke beginnt dann bei [s, ab] und ist erst ab der Einmündung gezeichnet (zeichneLinie, ab)
    const ab = h.kopfAb || 0;
    h.str = h.art.strecken(h, s - ab); h.str.forEach(q => { q.h = h; }); STR.push(...h.str);
    if (ab && h.str[0]) { const q0 = h.str[0]; q0.ab = ab; q0.kn = steigend([[s, ab], ...q0.kn.filter(m => m[0] > s).map(([y, l]) => [y, Math.max(l, ab)])]); }
    // endet die Linie in der letzten Bühne (Kontakt: im Schlusspunkt hinter „geht“, ART.kon.ende), kommt kein Verbinder danach (Erik, 20.11.2026; danach die Schleife, schleife.js)
    if (!HAEUSER[i + 1] && h.art.ende && h.weg) { VB[i].setAttribute("d", ""); return; }
    const v = verbinder(VB[i], h, HAEUSER[i + 1], h.M.gBot - LINIE.hoehe * V.vh, Hd); STR.push(v);
    if (h.str.length) h.str[h.str.length - 1].uebergabe = true;                  // M1: letzte Strecke der Bühne endet an ihrer Unterkante (zeichneLinie, uebergabeL)
    // die nächste Bühne darf den Verbinder vor sich ausblenden lassen (Kontakt: während sich ihre Linie im Abflug in die Schiene zurückzieht, bleibt oben kein Stummel; Scrollbereich [von, bis])
    const nx = HAEUSER[i + 1], au = nx && nx.art.vorAus ? nx.art.vorAus(nx) : null; if (au) v.aus = au;
    s = v.kn[v.kn.length - 1][0];
  });
  for (const q of STR) {
    if (q.eins) continue;
    if (q.blende) { q.el.style.strokeDasharray = "none"; q.el.style.opacity = 0; q.ist = 0; continue; }
    q.el.style.strokeDasharray = `${f(q.len + 1)} ${f(q.len + 1)}`; q.el.style.strokeDashoffset = f(q.len + 1); q.ist = q.dyn !== undefined ? -2 : -1;
    if (q.h && !q.knS) q.el.style.visibility = "";                                 // Kopflinie: Rest eines früheren Baus (ab) zurücksetzen
  }
  lp0.style.strokeDasharray = `${f(len1)} ${f(len1)}`;
  ziehen();
  svg.classList.remove("roh");
  if (!gebaut) { gebaut = true; t0 = performance.now(); introBis = t0 + 1800; }
}

// ---------- Linie am Handy ----------
// Vereinfacht: EINE Schiene am linken Rand durch die ganze Seite (x = HANDY.linie.x, links neben den Texten (--rand) und den Modellen (HANDY.links): sie liegt nie über einem Modell oder Text), vom Namen oben bis zum Namen am
// Ende (dort quer über den Schluss und von oben in den Punkt, wie im Breitbild der Kreis). Der Punkt läuft am Scrollstand mit (auf LINIE.hoehe der Fensterhöhe), kein Flieger, nichts in den Bühnen.
// Handy, Eröffnung (20.11.2026): die Linie beginnt im Schlusspunkt des Namens (der Punkt der Linie IST der Punkt hinter „Andersen“, so groß wie er; .punkt bleibt verborgen), läuft nach Tron
// waagerecht nach rechts, am rechten Rand neben Unterzeile und Tisch hinunter, unter dem Tisch quer nach links an die Schiene und dort weiter. Im stehenden Bild der Eröffnung (V.er) fährt der
// Punkt diesen Bogen um den Tisch (wie im Breitbild der Flieger); die Ebene rückt dabei wie im Breitbild um den Rest des Halts hinauf (der Weg ist auf die Lage NACH dem Halt gerechnet).
let hl = null;
function bauePfadHandy() {
  const { W } = V, r = HANDY.linie.radius, x = HANDY.linie.x, Hd = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight);
  svg.setAttribute("width", W); svg.setAttribute("height", Hd); svg.style.height = Hd + "px"; svg.style.transform = ""; zeichneLinieHandy.tr = "";
  // Lage im Feld .kopf, gerechnet auf das Ende des stehenden Bildes (das Feld klebt bis V.er oben)
  const nachHalt = y => y - Math.min(scrollY, V.er) + V.er;
  const pe = $(".marke .punkt"), pp = pe ? pos(pe) : pos($(".marke")), pk = [pp.x + pp.w / 2, nachHalt(pp.y + pp.h / 2)], pr = Math.max(2, pp.w / 2);
  const xR = W - HANDY.linie.rechts, ft = ER.feld ? nachHalt(pos(ER.feld).y) : pk[1] + 200;
  const yB = ER.M && ER.feld ? ft + ER.M.region.y1 + HANDY.linie.unterTisch : ft + 200;
  const z = ZIEL ? pos(ZIEL) : null, S = ZIEL ? ZIEL.closest(".schluss") : null;
  // ohne Schluss (Kontakt endet im Schlusspunkt, danach am Handy keine Schleife): die Schiene endet auf der Höhe des Schlusspunkts hinter „geht“, wenn die Bühne unten im Gang steht
  const kon = HAEUSER.find(h => h.art.ende && h.M), sp = kon ? $(".schlusspunkt", kon.sec) : null;
  // Ende in Kontakt (30.11.2026, Befund „Linienende läuft durch das Wort Telefon“, 540 × 1180): die Schiene läuft gerade bis ans Seitenende, den Weg in die Karte zeichnet konZeichnen in der Bühne (siehe dort; der frühere Haken in Seitenkoordinaten entfällt),
  // die klebt wie die Texte. Vorher lag der Haken in Seitenkoordinaten, gerechnet auf den Stand am Seitenende (unten(), min(gBot − bh, Hd − innerHeight)), und der Punkt holte ihn auf den letzten
  // endeWeg Fensterhöhen auf: dabei schoben sich Seite und Texte gegeneinander, die Waagerechte lief bis rund 150 px vor dem Seitenende quer durch die Kontaktwege (der Punkt stand rechts von „Telefon“),
  // und jede Lage des Seitenendes (Fensterhöhe, Adressleiste) verschob sie weiter. Der Weg in Bühnenkoordinaten hängt an keiner Seitenlänge.
  // Mit Schluss (ZIEL, wie im Breitbild die Schleife) bleibt es beim Weg zum Namen
  // Schleife am Handy (01.12.2026, schleife.js): unter Kontakt folgt die Kopie des ersten Fensters; die Schiene endet dann am Fuß von Kontakt statt am Seitenende (sonst liefe sie durch die Kopie)
  const yEnde = SCH && SCH.aktiv && kon ? pos(kon.sec).y + pos(kon.sec).h - 20 : Hd - 20;
  let e;
  if (z) e = [[x, pos(S).y + HANDY.linie.quer], [z.x + z.w / 2, pos(S).y + HANDY.linie.quer], [z.x + z.w / 2, z.y + z.h / 2]];
  else e = [[x, yEnde]];
  // Schleife am Handy: Anker der Ankunft (flug3d.js fliegerRaum o.handy) = Punkt hinter „Andersen“ im Rahmen der Kamera des Tisches (Feld .tisch, Mitte des Rahmens auf der Mitte des Ausschnitts,
  // passenFeld; beide stehen in .kopf, ihr Abstand hängt nicht am Scrollstand), Radius des Punktes; land wird am Handy nicht gebraucht
  if (SCH && SCH.aktiv && ER.feld && ER.M && pe) {
    const rp = pe.getBoundingClientRect(), rf = ER.feld.getBoundingClientRect(), R = ER.M.region, a = [rp.left + rp.width / 2 - rf.left, rp.top + rp.height / 2 - rf.top - (R.y0 + R.y1 - ER.M.bh) / 2];
    ER.anker = { start: a, land: a, punkt: pr }; ER.ankerIst = null;
  }
  const bogen = [[xR, pk[1]], [xR, yB], [x, yB]];
  const rr = r;                                                                  // ecken() kürzt den Radius am kurzen Anstieg in den Schlusspunkt selbst (höchstens die halbe Strecke)
  lp0.setAttribute("d", `M${f(pk[0])},${f(pk[1])}` + ecken(pk, [...bogen, ...e], rr));
  const len = lp0.getTotalLength();
  // Länge bis zur Schiene links unter dem Tisch (Ende des Bogens um den Tisch)
  lp0.setAttribute("d", `M${f(pk[0])},${f(pk[1])}` + ecken(pk, bogen, r));
  const lK = lp0.getTotalLength();
  lp0.setAttribute("d", `M${f(pk[0])},${f(pk[1])}` + ecken(pk, [...bogen, ...e], rr));
  lp0.style.strokeDasharray = `${f(len + 1)} ${f(len + 1)}`; lp0.style.strokeDashoffset = f(len + 1);
  if (erKnoten) { erKnoten.setAttribute("cx", f(pk[0])); erKnoten.setAttribute("cy", f(pk[1])); erKnoten.setAttribute("r", f(pr + .6)); }
  // Schiene (Handy, 24.11.2026, Befund „Linie ruckelt beim Scrollen“): auf der senkrechten Schiene steht der Punkt im Fenster still (LINIE.hoehe der Fensterhöhe), die Seite läuft unter ihm durch. Das Scrollen
  // macht der Compositor, Punkt und Spitze setzte bisher das Skript je Bild nach: beim Wischen hing der Punkt ein Bild hinterher und sprang zurück (Sägezahn, gemessen ±10 px bei 850 px/s, schneller beim Schwung).
  // Darum steht der Punkt auf der Schiene als festes Element im Fenster (svg.faden-fest), die Linie darunter bis zum Ende der Schiene ist fertig gezeichnet und eine feste Decke in Papierfarbe verbirgt, was unter dem
  // Punkt noch nicht gelaufen ist; nichts davon ändert sich beim Scrollen. lR0 … lEnd: Länge, auf der die Linie senkrecht auf der Schiene läuft (Ecke und Haken am Ende ausgenommen), ys … ye der Scrollstand dazu.
  const aufSchiene = l => Math.abs(lp0.getPointAtLength(l).x - x) <= .3;
  let lo = lK, hi = Math.min(len, lK + 4 * r + 8);
  if (!aufSchiene(hi)) lo = hi = len; else { for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (aufSchiene(m)) hi = m; else lo = m; } }
  const lR0 = hi;
  lo = lR0; hi = len;
  if (aufSchiene(len)) lo = len; else for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (aufSchiene(m)) lo = m; else hi = m; }
  const lEnd = lo, ys = lR0 - lK + yB - V.vh * HANDY.linie.hoehe, cyF = lp0.getPointAtLength(lR0).y - ys;
  hl = { len, lK, yK: yB, pr, ende: false, sp: null, da: null, r: -1, kn: null, lR0, lEnd, ys: Math.max(ys, V.er), ye: ys + lEnd - lR0, fest: false, schiene: false, cy: cyF, dk: null, kon: null, yEnde: !z && SCH && SCH.aktiv && kon ? yEnde : null, dh: null, lC: null, yR0: lp0.getPointAtLength(lR0).y,
    sPunkt: { x: f(pk[0]), y: f(pk[1] - V.er), r: f(pr) } };                     // Schleife am Handy: Punkt hinter „Andersen“, wie ihn setzeLinie bei Scroll 0 zeichnet (im Fenster bei Scroll 0)
  festSetzen(cyF);
  if (!z) konBauen(kon);
  // Neubau (30.11.2026, Befund „Schiene fehlt, nur der Punkt steht“): der Pfad ist eben ungezeichnet (Strichlänge voll versetzt), die festen Elemente stammen noch vom vorigen Stand. Sie gehen
  // darum aus, und der Stand des Augenblicks wird gleich hier gezeichnet, nicht erst im nächsten Bild (bliebe es aus, stünde der Punkt ohne Schiene)
  if (festSvg) festSvg.classList.remove("an");
  svg.classList.remove("fest"); svg.style.top = "";
  svg.classList.remove("roh");
  erzaehlBauen();
  zeichneLinieHandy();
}
// ---------- Handy: Kontakt, die Linie läuft in die Karte (30.11.2026) ----------
// Eriks Befund „wieso text nicht auf dem schild, das ist doch unlogisch?“: wie im Breitbild steht die Überschrift auf der linken Kartenhälfte im Feld (ART.kon.karteHandy), der Schlusspunkt hinter „geht.“ auf der Karte,
// und die Linie läuft den Weg des Breitbilds dorthin (ART.kon.weg/bauen/strecken: Schiene, Boden, Fuß des linken Pfostens, unterer Rand der Tafel, hinauf in den Schlusspunkt; Radien kleiner). Gezeichnet wird in der Ebene
// der Bühne (svg .b-faden, wie die erzählenden Bühnen; die Ebene liegt um dy verschoben), der Punkt der Bühne übernimmt den festen der Schiene im Anfang des Weges (konBauen: s0 wie erzaehlBauen), dort steht der Weg
// auf dem Punkt. Der Punkt bleibt im Schlusspunkt (Kugel der Bühne, so groß wie der Schlusspunkt); die Schiene der Seite endet an der ersten Ecke des Weges (Decke). Nicht über ERZ: der Punkt gibt hier nichts zurück.
function konBauen(h) {
  hl.kon = null;
  if (!h || !h.szene || !h.weg || !h.M || !h.M.sN || !h.szene.punkte) return;
  const R = h.M.region, dy = (R.y0 + R.y1 - h.M.bh) / 2;
  h.str = h.art.strecken(h, h.M.gTop - hl.cy + dy - 6);
  const s = h.str[0]; if (!s || !s.el) return;
  s.h = h; s.ist = -2; s.el.style.strokeDasharray = `${f(s.len + 1)} ${f(s.len + 1)}`; s.el.style.strokeDashoffset = f(s.len + 1);
  // Länge bis zur ersten Ecke (der Weg verlässt die Schiene): bis dahin liegt die Schiene der Seite unter ihm, danach endet sie dort (Decke)
  const x0 = s.el.getPointAtLength(0).x; let lo = 0, hi = s.len;
  for (let l = 4; l <= s.len; l += 4) { if (Math.abs(s.el.getPointAtLength(l).x - x0) > .3) { hi = l; break; } lo = l; }
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (Math.abs(s.el.getPointAtLength(m).x - x0) <= .3) lo = m; else hi = m; }
  h.kugel.style.display = "none";
  h.svg.style.setProperty("display", "block", "important"); h.svg.style.top = f(dy) + "px";
  h.svg.classList.add("bereit"); h.buehne.style.zIndex = "8";                      // über Decke und Punkt der Schiene (.faden-fest, z-index 7), sonst deckte die Decke den Anfang des Weges
  const sp = h.punktK;
  hl.kon = { h, s, dy, ab: lo, von: s.kn[0][0], rS: Math.max(2, (sp ? sp.offsetWidth : 5) / 2), ist: -1, dk: null, an: false };
}
// je Bild: Weg, Punkt der Bühne, Punkt und Decke der Schiene
function konZeichnen(y) {
  const k = hl.kon, h = k.h, s = k.s, M = h.M, an = y >= k.von && y <= M.gBot + V.vh;
  if (an) {
    h.art.vorher(h);                                                              // Abflug: Stand des Fliegers aus dem Scrollstand (mit dem Schlusspunkt als Anfang des Schlauchs)
    const l = kl(h.art.laenge(h, s, zeitVon(y, s.kn)), 0, s.len);
    if (k.ist < 0 || Math.abs(l - k.ist) > .05) { k.ist = l; s.el.style.strokeDashoffset = f(s.len + 1 - l); }
    // Punkt der Bühne; er schrumpft auf dem letzten Anstieg auf die Größe des Schlusspunkts
    const P = s.el.getPointAtLength(l), r = 7 + (k.rS - 7) * sanft((l - (s.len - 34)) / 34);
    // ab dem Zuklappen der Karte trägt die Kugel im Raum den Punkt (punktBei null, flug3d.js fliegerKonRaum), die Bühne zeigt keinen
    h.kugel.style.display = h.art.punktBei(h) === null ? "none" : ""; h.kugel.setAttribute("cx", f(P.x)); h.kugel.setAttribute("cy", f(P.y)); h.kugel.setAttribute("r", f(r));
    // Schiene der Seite bis zur ersten Ecke des Weges (dann steht dort der Rest des Weges selbst), sonst bis zum Punkt auf der festen Höhe
    const Q = s.el.getPointAtLength(Math.min(l, k.ab)), dk = Math.min(hl.cy, h.buehne.getBoundingClientRect().top + k.dy + Q.y);
    // (gegen das Attribut prüfen, nicht gegen den eigenen Stand: erzaehlZeichnen setzt die Decke nach einem Neubau einmal auf die feste Höhe zurück und dann nie wieder)
    const key = f(dk); if (festDecke && festDecke.getAttribute("y") !== key) festDecke.setAttribute("y", key);
    // Schleife am Handy (01.12.2026): unter Kontakt liegt der Himmel der Kopie (stil.css .schleife-vor, er beginnt schon hinter Kontakt), dort zeichnete die Decke in Papierfarbe einen hellen Streifen.
    // Die Schiene der Seite wird darum selbst nur bis zur Decke gezeichnet (bis zur Stelle dk im Fenster, senkrecht an der Schiene: Länge ab lR0), die Decke ist dann leer
    if (hl.yEnde !== null) {
      const lC = f(kl(hl.lR0 + scrollY + dk - hl.yR0, 0, hl.lEnd));
      if (lC !== hl.lC) { hl.lC = lC; lp0.style.strokeDashoffset = f(hl.len + 1 - lC); hl.l = -1; }
      if (festDecke && hl.dh !== "0") { hl.dh = "0"; festDecke.setAttribute("height", 0); }
    }
    if (!k.an) { k.an = true; if (festPunkt) festPunkt.style.display = "none"; }
  } else if (k.an) {
    k.an = false; k.ist = -1; k.dk = null; s.el.style.strokeDashoffset = f(s.len + 1); h.kugel.style.display = "none";
    if (festDecke) festDecke.setAttribute("y", f(hl.cy)); if (festPunkt) festPunkt.style.display = "";
    if (hl.dh !== null && festDecke) { hl.dh = null; festDecke.setAttribute("height", Math.ceil(2 * Math.max(innerHeight, V.vh))); }
    if (hl.lC !== null && hl.schiene) { hl.lC = null; lp0.style.strokeDashoffset = f(hl.len + 1 - hl.lEnd); hl.l = hl.lEnd; }   // zurück vor Kontakt: die Schiene wieder ganz, die Decke deckt
  }
}
// ---------- Handy: die Linie erzählt in den Bühnen (30.11.2026, Erik: „An den wichtigsten Stellen“) ----------
// Wo die Szene ohne die Linie ihre Aussage verliert, läuft sie auch am Handy ihren Weg in der Bühne: Migration (Röhre in den Monitor), Schnittstellen (Kabel von Gerät zu Gerät), Werdegang (Treppe). Es sind
// dieselben Wege und Marken wie im Breitbild (ART.*.weg, strecken, vorher), gerechnet auf die Schiene der Seite (V.sL = HANDY.linie.x); die Ebene der Bühne liegt wie das Bild um dy verschoben (passenFeld).
// Der Punkt der Bühne übernimmt den Punkt der Schiene (festPunkt) ab dem Anfang seines Weges (hart, auf derselben Stelle) und bleibt in der Szene; im Schritt ausgang verlässt der Weg das Feld nach rechts, läuft
// die rechte Schiene am Text vorbei hinunter und quert in der Lücke unter dem Text nach links auf die Schiene der Seite (Eriks Lösung „von links nach rechts wechseln und wieder zurück je Sektion“, 30.11.2026,
// wie im Breitbild der Verbinder), an der Wiedereinmündung W tauschen die Punkte wieder hart (verbMarken, h.verb). Dazwischen steht immer genau ein roter Punkt; zwischen Einmündung und W liegt die Schiene der
// Seite nicht (lueckeSetzen: dort läuft die Linie in der Bühne, nicht daneben). Alle anderen Szenen: nur die Schiene.
const ERZ = new Set(["mig", "sst", "wer", "ges"]);
function erzaehlBauen() {
  for (const h of HAEUSER) {
    if (h.erz && h.erz.lueckeP) { h.erz.lueckeP.remove(); h.erz.lueckeF.remove(); }
    h.erz = null; h.verb = null;
    if (!V.k || !ERZ.has(h.id) || !h.weg || !h.szene || !h.M || !h.M.sN) continue;
    // Beginn (30.11.2026): der Anfang des Weges steht in diesem Scrollstand genau auf dem festen Punkt der Schiene (hl.cy). Vorher galt gTop − V.vh · hoehe − 6: das ließ die Lage der Ebene außer
    // Acht (sie liegt um dy verschoben im Feld, erzaehlZeichnen; Schnittstellen per transform, dort steht der Anfang auf y −6 der Bühne, ART.sst weg), der Punkt der Bühne stand im Anlauf
    // über dem der Schiene und die Schiene lief unter ihm weiter. y0: Anfang des Weges gegen die Oberkante der Bühne (h.startY: Gestaltung nach Schnittstellen, verbStart)
    const R = h.M.region, y0 = (h.id === "sst" ? 0 : (R.y0 + R.y1 - h.M.bh) / 2) + (h.id === "ges" && h.startY !== undefined ? h.startY : -6);
    h.str = h.art.strecken(h, h.M.gTop - hl.cy + y0);
    h.str.forEach(q => {
      q.h = h;
      if (q.blende) { q.el.style.strokeDasharray = "none"; q.el.style.opacity = 0; q.ist = 0; return; }
      q.el.style.strokeDasharray = `${f(q.len + 1)} ${f(q.len + 1)}`; q.el.style.strokeDashoffset = f(q.len + 1); q.ist = q.dyn !== undefined ? -2 : -1;
    });
    // Zuschnitt auf das Feld (erzaehlZeichnen): ein clipPath im svg der Bühne, nur für Pfade, Ringe und Punkt (die Namen der Geräte stehen außerhalb)
    let cp = h.svg.querySelector("clipPath.b-zu");
    if (!cp) { cp = d.createElementNS(NS, "clipPath"); cp.setAttribute("class", "b-zu"); cp.id = "b-zu-" + h.id; cp.append(d.createElementNS(NS, "polygon"), d.createElementNS(NS, "polygon")); h.svg.insertBefore(cp, h.svg.firstChild); }   // zweites Vieleck: der Verbinder unter dem Feld (rechte Schiene, Querung; erzaehlZeichnen)
    for (const e of [...h.pfade, h.knotenG, h.kugel]) e.setAttribute("clip-path", `url(#${cp.id})`);
    // Namen der Geräte (Schnittstellen): enden links an der Schiene der Seite (die Ebene der Bühne liegt über ihr; ein Name, der mit dem Bild hinausgleitet, schnitte sonst die Schiene)
    const gs = h.svg.querySelector(".b-schilder"); let cs = null;
    if (gs) {
      cs = h.svg.querySelector("clipPath.b-zs");
      if (!cs) { cs = d.createElementNS(NS, "clipPath"); cs.setAttribute("class", "b-zs"); cs.id = "b-zs-" + h.id; cs.appendChild(d.createElementNS(NS, "polygon")); h.svg.insertBefore(cs, h.svg.firstChild); }
      gs.setAttribute("clip-path", `url(#${cs.id})`);
    }
    // Migration: der Flachbildschirm steht am Handy vor der Bodenzeile des Röhrenmonitors, die Linie läuft hinter seinem Kopf durch (Maske: weiß überall, schwarz im Kopf des Flachbildschirms)
    let mk = h.svg.querySelector("mask.b-mk"), kopf = null;
    if (h.id === "mig" && h.szene.flachKopf) {
      if (!mk) {
        mk = d.createElementNS(NS, "mask"); mk.setAttribute("class", "b-mk"); mk.id = "b-mk-" + h.id; mk.setAttribute("maskUnits", "userSpaceOnUse");
        for (const [n, v] of [["x", -5000], ["y", -5000], ["width", 10000], ["height", 10000]]) mk.setAttribute(n, v);
        const r = d.createElementNS(NS, "rect"); for (const [n, v] of [["x", -5000], ["y", -5000], ["width", 10000], ["height", 10000], ["fill", "#fff"]]) r.setAttribute(n, v);
        const pg = d.createElementNS(NS, "polygon"); pg.setAttribute("fill", "#000"); mk.append(r, pg); h.svg.insertBefore(mk, h.svg.firstChild);
      }
      for (const e of [...h.pfade, h.kugel]) e.setAttribute("mask", `url(#${mk.id})`);
      kopf = mk.lastChild;
    }
    // Ausgang (30.11.2026, Verbinder rechts): im Schritt ausgang läuft der Weg als Verbinder auf die Schiene zurück (h.verb, verbMarken), die Punkte tauschen erst dort, hart (vb.sw); fehlt der Verbinder,
    // blendet der Punkt der Bühne wie früher im Schritt aus und der der Schiene ein (fa … fe)
    const au = fahrtAb(h, "ausgang") || h.M.st[h.M.st.length - 1];                // (streng nacheinander: fa erst nach dem Zoom zurück aufs Ganze, fahrtAb)
    h.erz = { von: h.str[0].kn[0][0], fa: au.a, fe: au.e, vb: h.verb || null, vz: V.k ? verbZiel(h) : null, zoom: false, w: 0, sicht: false, tr: "", sk: 0, clip: "", poly: cp.firstChild, polyV: cp.firstChild.nextSibling, clipV: "", polyS: cs ? cs.firstChild : null, clipS: "", kopf, kopfKey: "", abD: null, ab: 0, lueckeP: null, lueckeF: null, lk: "" };
    // Lücke zwischen Einmündung und Wiedereinmündung (lueckeSetzen): zwei Rechtecke in Papierfarbe über der Schiene der Seite, eines in der Seite (nach dem Kleben der Bühne), eines fest im Fenster (solange sie klebt)
    if (h.verb && festSvg) {
      const mk2 = (par, vor) => { const r = d.createElementNS(NS, "rect"); r.setAttribute("class", "luecke"); r.setAttribute("x", f(HANDY.linie.x - 4.5)); r.setAttribute("width", 9); r.style.display = "none"; par.insertBefore(r, vor); return r; };
      h.erz.lueckeP = mk2(svg, erKnoten); h.erz.lueckeF = mk2(festSvg, festPunkt);
    }
  }
}
// Rechtecke der Lücke setzen: zwischen der Einmündung des Weges in die Schiene (y0) und der Wiedereinmündung W des Verbinders (y1) steht die Linie in der Bühne (links hinein, rechts hinaus, quer zurück), die Schiene
// der Seite fehlt dort: sie zeigte sonst als zweite Linie neben dem Feld und dem Text. Lage im Fenster (yE, yW); fest im Fenster (bf: die Bühne klebt noch, ihre Lage steht still) oder in der Seite (bp: sie rückt
// mit der Seite), das andere ist aus
function lueckeSetzen(h, ausg, qf, bf, bp) {
  const E = h.erz, rk = E.vb; if (!E.lueckeP) return;
  let y0 = null, y1 = null, vP0 = null;
  if (bp && !bf && E.lpage) vP0 = E.lpage;                                        // in der Seite steht die Lücke still: einmal gerechnet (die Bühne klebt nicht mehr, bis zum Neubau)
  else if (bf || bp) {
    const yE = schieneBis(h, ausg, qf, true);
    if (yE !== null && rk.el.getScreenCTM()) { y0 = yE; y1 = verbPunkt(rk); if (bp && !bf && y1 > y0 + 2) vP0 = E.lpage = [scrollY + y0, scrollY + y1]; }
  }
  const ok = vP0 !== null || (y0 !== null && y1 > y0 + 2), vF = y0 !== null && ok && bf ? [y0, y1] : null, vP = ok && bp ? (vP0 || [scrollY + y0, scrollY + y1]) : null, key = (vF ? f(vF[0]) + "," + f(vF[1]) : "-") + "|" + (vP ? f(vP[0]) + "," + f(vP[1]) : "-");
  if (key === E.lk) return; E.lk = key;
  for (const [r, v] of [[E.lueckeF, vF], [E.lueckeP, vP]]) {
    if (!v) { r.style.display = "none"; continue; }
    r.setAttribute("y", f(v[0] + 1)); r.setAttribute("height", f(v[1] - v[0] - 2)); r.style.display = "";
  }
}
// je Bild: Ebene, Pfade, Knoten und Punkt der Bühnen mit erzählender Linie; Deckung des Punktes der Schiene
function erzaehlZeichnen() {
  if (!hl) return;
  const y = yS; let gew = 0, dk = hl.cy, pz = hl.cy;
  for (const h of HAEUSER) {
    const E = h.erz; if (!E) continue;
    if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) { if (E.sicht) { E.sicht = false; h.kugel.style.display = "none"; } continue; }
    E.sicht = true;
    const R = h.M.region, dy = (R.y0 + R.y1 - h.M.bh) / 2, sst = h.id === "sst";
    if (sst) {
      schilderZeigen(h);
      const sk = +h.svg.style.getPropertyValue("--sk") || 1;
      if (sk !== E.sk) { E.sk = sk; h.kugel.setAttribute("r", f(7 / sk)); h.weg.knoten.forEach(c => c.setAttribute("r", f(5 / sk))); }
    } else {
      const top = f(dy) + "px"; if (top !== E.top) { E.top = top; h.svg.style.top = top; }     // das Bild liegt um dy verschoben im Feld; die Ebene folgt (Schnittstellen: schilderZeigen setzt es im transform)
      if (h.art.vorher) h.art.vorher(h);
      // Werdegang: fährt das Bild groß auf eine Stufe (ablauf.js WER_PLAN fok), liegt die Linie mit dem Bild verschoben und läuft links an der Schiene der Seite aus dem Bild: dann wie Schnittstellen
      // (ausg falsch: die Schiene des Weges ist nicht die der Seite, die Schiene der Seite endet dort, wo der Weg sie kreuzt, und links davon schneidet der Zuschnitt ihn ab)
      // (nur, wenn die erste Setzstufe im Zoom an oder links der Schiene steht: sonst bleibt der Weg wie im ganzen Bild, auch am Anfang, wo der Punkt noch auf der Schiene läuft)
      if (h.id === "wer") { const g = h.szene.fokusBei ? h.szene.fokusBei(zeitVon(y, h.M.zeit)) : null; E.zoom = !!g && Math.abs(g.k - 1) + Math.abs(g.x) + Math.abs(g.y) > 1e-3 && g.x + g.k * h.werX0 < HANDY.linie.x + 24; }
      if (E.kopf) {
        const g = h.szene.fokusBei ? h.szene.fokusBei(zeitVon(y, h.M.zeit)) : null, T = g && Math.abs(g.k - 1) + Math.abs(g.x) + Math.abs(g.y) > 1e-4 ? g : null;
        const pts = h.szene.flachKopf().map(([x, yy]) => T ? [T.x + T.k * x, T.y + T.k * yy] : [x, yy]).map(([x, yy]) => `${f(x)},${f(yy)}`).join(" ");
        if (pts !== E.kopfKey) { E.kopfKey = pts; E.kopf.setAttribute("points", pts); }
      }
    }
    // zugeschnitten auf das Feld (unten und oben; die Schiene am linken Rand bleibt auch über dem Feld): bei Zoomfahrten läge die Linie sonst unter dem Feld im Text. Die Ecken liegen im Fenster der Bühne
    // und werden mit dem Gegenstück des transform der Ebene in ihre eigenen Koordinaten gerechnet
    // Steht die Schiene des Weges nicht auf der Schiene der Seite (Schnittstellen, groß an den Geräten: sie läuft mit dem Bild links hinaus; ausg: Anfang des Weges auf x = HANDY.linie.x),
    // endet der Weg links an der Schiene der Seite, nicht davor (dort mündet er in sie, schieneBis); sonst bliebe links neben ihr ein Stummel
    const trS = h.svg.style.transform; if (trS !== E.trS) { E.trS = trS; E.mi = trS && trS !== "none" ? new DOMMatrixReadOnly(trS).inverse() : new DOMMatrixReadOnly(); }
    const T0 = h.str[0].el.getScreenCTM(), p0 = ortAuf(h.str[0].el)(0), ausg = !E.zoom && (!T0 || Math.abs(T0.a * p0.x + T0.c * p0.y + T0.e - HANDY.linie.x) <= 1.5);
    const qf = feldRand({ h, r: { left: 0, top: 0, width: h.M.BW } }), top0 = sst ? 0 : dy, xs = HANDY.linie.x;
    // (rechts neben dem Strich der Schiene, 1,2 px: auch ein Ring, der mit dem Bild an ihr vorbeigleitet, deckt sie mit seiner Füllung nicht ab)
    const xz = xs + 1.2, ecke = ausg ? [[0, -400], [xs + 9, -400], [xs + 9, qf.y], [h.M.BW, qf.y], [h.M.BW, qf.y + qf.h], [0, qf.y + qf.h]]
      : [[xz, qf.y], [h.M.BW, qf.y], [h.M.BW, qf.y + qf.h], [xz, qf.y + qf.h]];
    const zuV = pts => pts.map(([x, yy]) => { const p = E.mi.transformPoint({ x, y: yy - top0 }); return `${f(p.x)},${f(p.y)}`; }).join(" ");
    const clip = zuV(ecke);
    if (clip !== E.clip) { E.clip = clip; E.poly.setAttribute("points", clip); }
    if (E.polyS) {
      const cS = [[xz, -1e4], [1e4, -1e4], [1e4, 1e4], [xz, 1e4]].map(([x, yy]) => { const p = E.mi.transformPoint({ x, y: yy - top0 }); return `${f(p.x)},${f(p.y)}`; }).join(" ");
      if (cS !== E.clipS) { E.clipS = cS; E.polyS.setAttribute("points", cS); }
    }
    let punkt = null;
    h.str.forEach((s, i) => {
      if (s.blende) { const o = kl(zeitVon(y, s.kn)); if (Math.abs(o - s.ist) > .005) { s.ist = o; s.el.style.opacity = f(o * 100) / 100; } s.l = o; return; }
      const v = zeitVon(y, s.kn);
      let l = kl(v, 0, s.len);
      if (s.dyn !== undefined) l = kl(h.art.laenge(h, s, v), 0, s.len);
      if (s.ist === -2 || Math.abs(l - s.ist) > .05) { s.ist = l; s.el.style.strokeDasharray = `${f(s.len + 1)} ${f(s.len + 1)}`; s.el.style.strokeDashoffset = f(s.len + 1 - l); }
      s.l = l;
      if (y >= s.kn[0][0] || i === 0) punkt = { s, l };
    });
    // Verbinder (rechte Schiene unter dem Feld und Querung darunter): ein zweites Vieleck lässt ihn durch, vorher nicht (im Zoom des Werdegangs ragten Linien des Bildes, die Schiene links und die Bodenlinie, unter
    // das Feld). Rechts ein Streifen vom Fuß des Feldes bis unter die Querung, ab dem Schritt ausgang; dazu ein Band über die ganze Breite um die Querung (die Ecken rechts und links reichen eine Setzstrecke darüber
    // und darunter), erst wenn die gezeichnete Linie die Ecke rechts über der Querung erreicht hat (Lage der Spitze im Fenster, bezogen auf die Oberkante der Bühne)
    if (E.vb) {
      const z = E.vz, T = eckSatz(z.r), fb = qf.y + qf.h, sV = h.str[h.str.length - 1], Tm = sV.el.getScreenCTM(), Pq = ortAuf(sV.el)(sV.l);
      const quer = y >= E.fa - 1 && !!Tm && Tm.b * Pq.x + Tm.d * Pq.y + Tm.f - h.buehne.getBoundingClientRect().top >= z.y - T - 2;
      const yo = z.y - T - 3, vk = y < E.fa - 1 ? "0,0 0,0 0,0" : zuV(quer ? [[z.x - 7, fb - 1], [h.M.BW, fb - 1], [h.M.BW, z.y + T + 5], [0, z.y + T + 5], [0, yo], [z.x - 7, yo]] : [[z.x - 7, fb - 1], [h.M.BW, fb - 1], [h.M.BW, yo], [z.x - 7, yo]]);
      if (vk !== E.clipV) { E.clipV = vk; E.polyV.setAttribute("points", vk); }
    }
    h.art.knoten(h); knotenSicht(h);
    if (h.id === "mig") h.weg.knoten.forEach((c, j) => { const q = fahrtAb(h, ["stecker", "fahrt-mit", "fahrt-mit"][j]), vor = yS < q.a - 1; if (c.kVor !== vor) { c.kVor = vor; c.style.visibility = vor ? "hidden" : ""; } });   // Ringe erst, wenn der Punkt zu ihnen aufbricht (ohne sie stünden sie schon im Anlauf im Leeren)
    h.kugel.style.display = "none";
    // Der Punkt der Bühne führt von E.von bis zur Wiedereinmündung W des Verbinders (rk.sw), dort tauscht er hart mit dem der Schiene (kein Überblenden, kein Rücksprung an den Rand)
    const rk = E.vb, w0 = y < E.von ? 0 : rk ? (y < rk.sw ? 1 : 0) : 1 - sanft((y - E.fa) / (E.fe - E.fa));
    let kp = null;                                                                // Punkt der Bühne (in der Ebene), falls er steht
    if (w0 > 0 && punkt) {
      const { s, l } = punkt, drin = s.innen && l >= s.len - .5, ue = h.art.punktBei ? h.art.punktBei(h, s, l) : undefined;
      if (ue) kp = ue;
      else if (ue === undefined && !drin && s.len > 0) { const P = s.el.getPointAtLength(l); kp = [P.x, P.y]; }
      if (kp) { h.kugel.style.display = ""; h.kugel.setAttribute("cx", f(kp[0])); h.kugel.setAttribute("cy", f(kp[1])); }
    }
    // Schiene des Weges nicht auf der der Seite: der Punkt der Bühne führt nur, solange er rechts der Schiene im Bild steht; läuft er mit dem Bild links hinaus (Schnittstellen, Bildausschnitt
    // geraete), übernimmt der Punkt der Schiene (Randlinie mit Punkt statt eines Bildes ohne Linie)
    let v = 1;
    if (!ausg && h.id !== "wer" && !(rk && y >= E.fa)) { const xp = kp && T0 ? T0.a * kp[0] + T0.c * kp[1] + T0.e : -Infinity; v = sanft((xp - xs - 4) / 24); }   // (im Verbinder läuft der Punkt der Bühne an die Schiene und tauscht dort hart)
    const w = w0 * v;
    if (w > 0) { const o = f(w * 100) / 100; if (h.kugel.style.opacity !== String(o)) h.kugel.style.opacity = o; } else h.kugel.style.display = "none";
    // Decke der Schiene: führt die Bühne, endet die Schiene an der Einmündung ihres Weges (schieneBis), sonst an ihrem Punkt, und mindestens an der Einmündung, wenn die tiefer liegt
    let yJ = schieneBis(h, ausg, qf);
    // Werdegang im Zoom, kein Weg kreuzt die Schiene im Feld (die Linie kommt unten aus dem Feld herauf): die Schiene läuft bis an den Fuß des Feldes, dort geht auch die Linie des Bildes weiter
    if (yJ === null && E.zoom && w > 0) yJ = h.buehne.getBoundingClientRect().top + qf.y + qf.h;
    // Schnittstellen beim Zurückfahren aufs Ganze (Befund S2, 01.12.2026): die Linie steckt dort, wo sie die Schiene der Seite kreuzen müsste, im Fuß des Portals (Ende von B links der Schiene,
    // Anfang von C rechts davon, dazwischen verdeckt der Fuß sie); dann gilt die Fuge zwischen den Stücken als Kreuzung, sonst fehlte die Schiene rund 100 px Scrollweg lang ganz.
    // Kreuzt auch die Fuge nicht (540 breit, ein Zwischenstand: der Aufstieg zum zweiten Brett steht knapp rechts der Schiene, seine Ecke unter dem Feld), läuft die Schiene wie im Werdegang bis an den Fuß des Feldes
    if (yJ === null && sst && !ausg && w > 0) { yJ = fugeBis(h, qf); if (yJ === null) yJ = h.buehne.getBoundingClientRect().top + qf.y + qf.h; }
    // Migration im Zoom auf ein Gerät (Befund M1, 01.12.2026): die Linie steckt dann im Gerät, das das Feld füllt; ihr Einstieg (erste Ecke) liegt unter dem Feld, die Schiene lief bis dorthin als
    // Stummel ohne Punkt neben Überschrift und Text. Rückt die Ecke an den Fuß des Feldes, zieht sich die Schiene (samt dem Stück des Weges auf ihr) weich bis an die Oberkante des Feldes zurück:
    // die Linie läuft von oben in das Bild. Nur im Zoom (fokusBei k > 1), sonst unverändert
    // Zoom der Migration neu geführt (01.12.2026, Erik: „wenn dann links die rote Linie verschwindet … teilweise so links abgehackt an der Seite“): die Schiene zog sich im Zoom bis an die
    // Oberkante des Feldes zurück, die Linie endete dort am Bild (Katalog, Flachbildschirm), am Röhrenmonitor groß stand rechts daneben ein loses Stück der Abzweigung in den Stecker. Jetzt:
    //  - Biegt der Weg im Zoom sichtbar ins Gerät ab (A reicht im Feld rechts über den Streifen an der Schiene hinaus, vA; Röhrenmonitor groß im Vorspann), bleibt es wie im ganzen Bild: Schiene bis
    //    zur Ecke, Bogen und Weg in den Stecker sichtbar.
    //  - Sonst (Stecker im Streifen an der Schiene oder die Ecke unter dem Feld: Katalog, Seite 47, Flachbildschirm) läuft die Schiene am Rand bis an den Fuß des Feldes durch und verlässt das Bild
    //    dort mit dem Bildausschnitt; Ring und Haken der Ecke im Streifen nimmt der Zuschnitt weg (xc bis xs + 12, schon im ersten Drittel des Zoomanstiegs breit, sonst blitzte am Anfang der Fahrt
    //    zum Flachbildschirm ein Rest des Steckers neben der Schiene auf), die Linie des Bildes links davon ebenso.
    // Gewichtet mit dem Zoom (uZ, k 1 … 1,1 weich) und, wenn die Ecke unter dem Feld liegt, mit ihrem Abstand dazu (stetig an der Kante des Feldes); zwischen beiden Fällen gleitet vA.
    if (h.id === "mig" && ausg && yJ !== null && w > 0 && h.szene.fokusBei) {
      const g = h.szene.fokusBei(zeitVon(y, h.M.zeit)), ob = h.buehne.getBoundingClientRect().top, yo = ob + qf.y, fb = yo + qf.h, m = 30;
      const uZ = g && g.k > 1.001 && yJ > yo ? sanft((g.k - 1) / .1) : 0;
      const u = g && g.k > 1.001 && yJ > yo ? Math.max(uZ, sanft((yJ - fb) / m)) : 0;
      if (u > 0) {
        const vA = migAbzweig(h, yo, fb, xs + 16);
        const yT = fb + vA * (Math.min(yJ, fb) - fb), cut = fb + u * (yo + vA * (fb - yo) - fb);
        yJ += u * (yT - yJ);
        if (cut < fb - .5) {
          const xc = xs + 2.5 + 9.5 * sanft(3 * uZ), c2 =zuV([[0, -400], [xs + 9, -400], [xs + 9, qf.y], [h.M.BW, qf.y], [h.M.BW, qf.y + qf.h], [xc, qf.y + qf.h], [xc, cut - ob], [0, cut - ob]]);   // (xc: ganz rechts am Strich vorbei, sonst bliebe ein Haarstrich)
          if (c2 !== E.clip) { E.clip = c2; E.poly.setAttribute("points", c2); }
        }
      }
    }
    // Punkt der Schiene (unsichtbar, solange die Bühne führt): beim Tausch gleitet er zwischen seiner Höhe und der Einmündung, wo der Punkt der Bühne ein- und ausblendet
    const ziel = yJ !== null ? yJ : Math.max(0, h.buehne.getBoundingClientRect().top);
    if (yJ !== null) { const u = Math.max(hl.cy, yJ); dk = u + (yJ - u) * w; }
    else if (w > 0) dk = hl.cy + (ziel - hl.cy) * w;
    if (w > 0) pz = hl.cy + (ziel - hl.cy) * w;
    gew = Math.max(gew, w);
    // Verbinder: nach dem Kleben der Bühne (y ≥ fe) liegt die Decke auf der festen Höhe, die Lücke zwischen Einmündung und Wiedereinmündung deckt luecke (nichts läuft neben der Bühnenlinie).
    // Nach dem Tausch steht der Punkt der Schiene auf der Stelle von W; liegt sie über der festen Höhe, gleitet er auf der Schiene bis zum Ende des Schritts dorthin
    if (rk) {
      if (w > 0 && y >= E.fe) dk = hl.cy;
      let bf = false, bp = false;
      if (w === 0 && y >= rk.sw && y < E.fe + 1) {
        if (rk.gl) { const yW = verbPunkt(rk), u = sanft((y - rk.sw) / Math.max(1, E.fe - rk.sw)); pz = yW + (hl.cy - yW) * u; dk = pz; }
      }
      if (y >= rk.sw) { if (y < E.fe) bf = true; else bp = true; }
      if (w > 0 && y >= E.fe) bp = true;
      lueckeSetzen(h, ausg, qf, bf, bp);
    }
  }
  const o = String(f((1 - gew) * 100) / 100);
  if (erzaehlZeichnen.o !== o) { erzaehlZeichnen.o = o; kugel.style.opacity = o; if (festPunkt) festPunkt.style.opacity = o; }
  // Decke und Punkt der Schiene: gibt die Bühne den Punkt zurück (Schritt ausgang), läuft er von der Einmündung auf seine Höhe, liegt sie höher, wächst die Schiene unter ihm nach (sonst stünde
  // er schon dort, die Schiene darüber noch nicht: Lücke); beim Übernehmen umgekehrt
  const dks = f(dk) + "," + f(pz);
  if (festDecke && dks !== hl.dk) { hl.dk = dks; festDecke.setAttribute("y", f(dk)); if (festPunkt) festPunkt.setAttribute("cy", f(pz)); }
}
// Ort auf einem SVG-Pfad je Länge, in JS gerechnet (Leistung, 01.12.2026, Befund S4 der Handy-Prüfrunde: getPointAtLength kostet je Aufruf mit der Länge des Pfades; schieneBis rief es im Werdegang
// je Bild über tausendmal, bis 2,7 s je Bild bei vierfacher Drosselung). Der Pfad wird einmal je d zerlegt (Kurven halbiert, bis ihre Griffe höchstens 1/1000 px neben der Sehne liegen; Länge = Summe der
// Sehnen, Ort = Kurve beim anteiligen t): gemessen höchstens 0,01 px neben getPointAtLength (Chrome rechnet die Bogenlänge). Zwischenspeicher je Element, ungültig, sobald sich d ändert (Werdegang: vorher()
// baut d im Zoom und in der Drehung je Bild neu; das kostet ein Zerlegen, nicht Hunderte Abfragen). Befehle außer M L H V C Q Z (auch klein): zurück auf getPointAtLength.
// Der Speicher hängt am Element (el.ortZ: d und Auswerter); wer d setzt, muss nichts tun, ortAuf vergleicht d bei jedem Aufruf
function ortAuf(el) {
  const d = el.getAttribute("d") || "", c = el.ortZ;
  if (c && c.d === d) return c.bei;
  const bei = ortZerlegen(d) || (l => el.getPointAtLength(l));
  el.ortZ = { d, bei }; return bei;
}
function ortZerlegen(d) {
  const tk = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
  const seg = [], TOL = .001, TMAX = 0x3FFFFFFF;                                   // seg: [Länge am Ende, t am Ende (0 … 1), Stück]; Stück: { k: 2 Linie | 3 Quad | 4 Kubik, p: Punkte }
  let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0, L = 0;
  const num = () => +tk[i++], zu = (k, p) => {
    const st = { k, p };
    if (k === 2) { const dd = Math.hypot(p[2] - p[0], p[3] - p[1]); if (dd > 0) { L += dd; seg.push([L, 1, st]); } return; }
    const teil = (q, t0, t1) => {
      let krumm;
      if (k === 3) krumm = Math.max(Math.abs(q[2] / 2 - (q[0] + q[4]) / 4), Math.abs(q[3] / 2 - (q[1] + q[5]) / 4)) > TOL;
      else krumm = Math.max(Math.abs(q[2] - (q[0] + (q[6] - q[0]) / 3)), Math.abs(q[3] - (q[1] + (q[7] - q[1]) / 3))) > TOL || Math.max(Math.abs(q[4] - (q[0] + (q[6] - q[0]) * 2 / 3)), Math.abs(q[5] - (q[1] + (q[7] - q[1]) * 2 / 3))) > TOL;
      if (((t1 - t0) >> 10) !== 0 && krumm) {
        const h = (t0 + t1) >> 1, m = (a, b) => (a + b) / 2;
        if (k === 3) {
          const ax = m(q[0], q[2]), ay = m(q[1], q[3]), bx = m(q[2], q[4]), by = m(q[3], q[5]), cx = m(ax, bx), cy = m(ay, by);
          teil([q[0], q[1], ax, ay, cx, cy], t0, h); teil([cx, cy, bx, by, q[4], q[5]], h, t1);
        } else {
          const ax = m(q[0], q[2]), ay = m(q[1], q[3]), bx = m(q[2], q[4]), by = m(q[3], q[5]), cx = m(q[4], q[6]), cy = m(q[5], q[7]);
          const abx = m(ax, bx), aby = m(ay, by), bcx = m(bx, cx), bcy = m(by, cy), mx = m(abx, bcx), my = m(aby, bcy);
          teil([q[0], q[1], ax, ay, abx, aby, mx, my], t0, h); teil([mx, my, bcx, bcy, cx, cy, q[6], q[7]], h, t1);
        }
        return;
      }
      const n = q.length, dd = Math.hypot(q[n - 2] - q[0], q[n - 1] - q[1]);
      if (dd > 0) { L += dd; seg.push([L, t1 / TMAX, st]); }
    };
    teil(p, 0, TMAX);
  };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
    else if (!cmd) return null;
    const r = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = r ? x : 0, oy = r ? y : 0;
    if (C === "M") { x = ox + num(); y = oy + num(); sx = x; sy = y; cmd = r ? "l" : "L"; }
    else if (C === "L") { const nx = ox + num(), ny = oy + num(); zu(2, [x, y, nx, ny]); x = nx; y = ny; }
    else if (C === "H") { const nx = ox + num(); zu(2, [x, y, nx, y]); x = nx; }
    else if (C === "V") { const ny = oy + num(); zu(2, [x, y, x, ny]); y = ny; }
    else if (C === "C") { const p = [x, y, ox + num(), oy + num(), ox + num(), oy + num(), ox + num(), oy + num()]; zu(4, p); x = p[6]; y = p[7]; }
    else if (C === "Q") { const p = [x, y, ox + num(), oy + num(), ox + num(), oy + num()]; zu(3, p); x = p[4]; y = p[5]; }
    else if (C === "Z") { zu(2, [x, y, sx, sy]); x = sx; y = sy; cmd = ""; if (i < tk.length && !/[a-zA-Z]/.test(tk[i])) return null; }
    else return null;
    if (tk.length < i || Number.isNaN(x) || Number.isNaN(y)) return null;
  }
  const n = seg.length, x0 = tk.length > 2 ? +tk[1] : 0, y0 = tk.length > 2 ? +tk[2] : 0;
  return l => {
    if (!n) return { x: x0, y: y0 };
    if (!(l > 0)) l = 0; else if (l > L) l = L;
    let lo = 0, hi = n - 1;                                                        // erstes Stück mit Länge am Ende ≥ l
    while (lo < hi) { const m = (lo + hi) >> 1; if (seg[m][0] < l) lo = m + 1; else hi = m; }
    const [lE, tE, st] = seg[lo], vor = lo > 0 ? seg[lo - 1] : null, lA = vor ? vor[0] : 0, tA = vor && vor[2] === st ? vor[1] : 0;
    const t = tA + (tE - tA) * (lE > lA ? (l - lA) / (lE - lA) : 0), u = 1 - t, p = st.p;
    if (st.k === 2) return { x: p[0] + (p[2] - p[0]) * t, y: p[1] + (p[3] - p[1]) * t };
    if (st.k === 3) return { x: u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], y: u * u * p[1] + 2 * u * t * p[3] + t * t * p[5] };
    return { x: u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], y: u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7] };
  };
}
// Einmündung des Weges einer Bühne in die Schiene der Seite (30.11.2026, Befunde „Lücke zwischen Schiene und Szenenlinie“, „Schiene läuft unter der Abzweigung ohne Punkt weiter“,
// „zweite Linie neben der Schiene“): die Schiene der Seite ist bis zum Ende gezeichnet, die Decke (.fest-decke) verbirgt sie ab dem festen Punkt (hl.cy). In den Bühnen mit erzählender Linie
// beginnt deren Weg selbst auf der Schiene (erzaehlBauen) und liegt über der Decke (stil.css). Die Schiene der Seite endet, wo der gezeichnete Weg der Bühne sie verlässt (seine erste Ecke) oder,
// solange er noch auf ihr läuft, an seiner Spitze. Steht die Schiene des Weges nicht auf der der Seite (ausg falsch: Schnittstellen groß), ist die Einmündung die oberste Stelle im Feld, an der
// ein gezeichneter Weg die Schiene der Seite kreuzt (links davon schneidet ihn der Zuschnitt ab). Ergebnis: y im Fenster oder null (nichts gezeichnet, keine Einmündung)
// ganz: den ganzen Weg rechnen statt nur das Gezeichnete (luecke: Lage der Einmündung, wenn der Weg fertig ist)
function schieneBis(h, ausg, qf, ganz = false) {
  const E = h.erz, s = h.str[0], T = s.el.getScreenCTM(); if (!T) return null;
  let bE = null, bO = null;                                                        // Ort je Länge aus dem Zwischenspeicher des Pfades (ortAuf), nicht getPointAtLength: hier je Bild Hunderte Abfragen
  const xs = HANDY.linie.x, sc = (el, l) => { if (el !== bE) { bE = el; bO = ortAuf(el); } const q = bO(l); return [T.a * q.x + T.c * q.y + T.e, T.b * q.x + T.d * q.y + T.f]; }, ll = q => ganz ? q.len : q.l;
  if (ausg) {
    if (!(ll(s) > 0)) return null;
    const dd = s.el.getAttribute("d");
    if (dd !== E.abD) {                                                            // Länge bis zur ersten Ecke (der Weg verlässt die Senkrechte seines Anfangs), je Pfad einmal
      E.abD = dd; const oA = ortAuf(s.el), x0 = oA(0).x, L = s.el.getTotalLength(), auf = l => Math.abs(oA(l).x - x0) <= .3;
      let lo = 0, hi = L; for (let l = 4; l <= L; l += 4) { if (!auf(l)) { hi = l; break; } lo = l; }
      if (hi < L || !auf(L)) for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (auf(m)) lo = m; else hi = m; } else lo = L;
      E.ab = lo;
    }
    return sc(s.el, Math.min(ll(s), E.ab))[1];
  }
  const ob = h.buehne.getBoundingClientRect().top, y0 = ob + qf.y, y1 = ob + qf.y + qf.h;
  let best = null;
  for (const q of h.str) {
    if (q.blende || !(ll(q) > 0)) continue;
    const n = Math.max(2, Math.ceil(ll(q) / 4)); let a = 0, pa = sc(q.el, 0);
    for (let i = 1; i <= n; i++) {
      const b = ll(q) * i / n, pb = sc(q.el, b);
      if ((pa[0] - xs) * (pb[0] - xs) <= 0 && pa[0] !== pb[0]) {
        let lo = a, hi = b, plo = pa;
        for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2, pm = sc(q.el, m); if ((plo[0] - xs) * (pm[0] - xs) <= 0) hi = m; else { lo = m; plo = pm; } }
        const yy = sc(q.el, (lo + hi) / 2)[1];
        if (yy >= y0 - 1 && yy <= y1 + 1 && (best === null || yy < best)) best = yy;
      }
      a = b; pa = pb;
    }
  }
  return best;
}
// Migration im Zoom (erzaehlZeichnen): wie weit der ganze Weg A (Schiene → Boden → Stecker) im Feld (yo … fb, Fenster) rechts über xg hinausreicht, weich 0 … 1 auf 14 px. 1: die Abzweigung
// in den Stecker steht sichtbar im Bild; 0: sie liegt im Streifen an der Schiene, links davon oder unter dem Feld
function migAbzweig(h, yo, fb, xg) {
  const s = h.str[0], T = s.el.getScreenCTM(); if (!T || !(s.len > 0)) return 0;
  const o = ortAuf(s.el); let xm = -Infinity;
  for (let l = 0; l <= s.len; l += 4) { const q = o(l), x = T.a * q.x + T.c * q.y + T.e, yy = T.b * q.x + T.d * q.y + T.f; if (yy >= yo && yy <= fb && x > xm) xm = x; }
  return sanft((xm - xg) / 14);
}
// Kreuzung der Schiene der Seite mit der Fuge zwischen zwei Stücken des Weges (Ende des einen fertig gezeichnet, das nächste begonnen; dazwischen läuft die Linie verdeckt durch ein Gerät):
// y im Fenster, wenn die Fuge die Schiene innerhalb des Feldes kreuzt, sonst null (Befund S2, 01.12.2026; nur Schnittstellen, erzaehlZeichnen)
function fugeBis(h, qf) {
  const xs = HANDY.linie.x, ob = h.buehne.getBoundingClientRect().top, y0 = ob + qf.y, y1 = ob + qf.y + qf.h;
  const sc = (el, l) => { const T = el.getScreenCTM(); if (!T) return null; const q = ortAuf(el)(l); return [T.a * q.x + T.c * q.y + T.e, T.b * q.x + T.d * q.y + T.f]; };   // (ortAuf: Zwischenspeicher je Pfad)
  let best = null;
  for (let i = 0; i + 1 < h.str.length; i++) {
    const a = h.str[i], b = h.str[i + 1];
    if (a.blende || b.blende || !(a.len > 0) || !(a.l >= a.len - .5) || !(b.l > 0)) continue;
    const pa = sc(a.el, a.len), pb = sc(b.el, 0);
    if (!pa || !pb || pa[0] === pb[0] || (pa[0] - xs) * (pb[0] - xs) > 0) continue;
    const yy = pa[1] + (pb[1] - pa[1]) * (xs - pa[0]) / (pb[0] - pa[0]);
    if (yy >= y0 - 1 && yy <= y1 + 1 && (best === null || yy < best)) best = yy;
  }
  return best;
}
// Feste Elemente im Fenster für die Schiene (index.html svg.faden-fest): Decke und Punkt auf der Höhe cy
const festSvg = $(".faden-fest"), festDecke = $(".fest-decke"), festPunkt = $(".fest-punkt");
function festSetzen(cy) {
  if (!festSvg) return;
  const x = HANDY.linie.x;
  festDecke.setAttribute("x", x - 4.5); festDecke.setAttribute("width", 9); festDecke.setAttribute("y", f(cy)); festDecke.setAttribute("height", Math.ceil(2 * Math.max(innerHeight, V.vh)));
  festPunkt.setAttribute("cx", x); festPunkt.setAttribute("cy", f(cy)); festPunkt.setAttribute("r", 7);
}
function zeichneLinieHandy() {
  if (!hl) return;
  const y = scrollY, H = HANDY.linie;
  // stehendes Bild der Eröffnung: die Ebene steht mit dem klebenden Feld fest im Fenster (position: fixed, top −V.er; vorher translateY je Bild: der Compositor scrollte, das Skript zog ein Bild später nach, die ganze Linie zitterte)
  const halt = V.er > 0 && y < V.er;
  if (halt !== hl.fest) { hl.fest = halt; svg.classList.toggle("fest", halt); svg.style.top = halt ? f(-V.er) + "px" : ""; }
  if (hl.kon) konZeichnen(y);                                                     // Kontakt: Weg in die Karte (in der Bühne)
  // Schiene: Punkt und Spitze stehen als feste Elemente im Fenster, hier ist nichts zu tun (siehe bauePfadHandy)
  // (Schleife am Handy: hinter dem Ende der Schiene bleibt es dabei, solange Kontakt den Punkt trägt; sonst stünde der Punkt der Seite am Ende der Schiene, die Decke wäre fort)
  if (!halt && y >= hl.ys && (y <= hl.ye || (hl.yEnde !== null && hl.kon && y >= hl.kon.von))) {
    if (!hl.schiene) {
      hl.schiene = true; setzeLinie(hl.lR0);
      lp0.style.strokeDashoffset = f(hl.len + 1 - (hl.lC !== null ? hl.lC : hl.lEnd)); hl.l = hl.lEnd; kugel.style.display = "none";   // (lC: Schleife am Handy, Kontakt kürzt die Schiene, konZeichnen)
      if (festSvg) festSvg.classList.add("an");
    }
    return;
  }
  if (hl.schiene) { hl.schiene = false; if (festSvg) festSvg.classList.remove("an"); }
  // im Halt fährt der Punkt den Bogen um den Tisch (bis H.bogen des Halts), danach läuft er auf H.hoehe der Fensterhöhe die Schiene hinunter
  const lB = V.er > 0 ? hl.lK * sanft(y / (V.er * H.bogen)) : 0;
  let l = y < V.er ? lB : Math.max(lB, hl.lK + y + V.vh * H.hoehe - hl.yK);
  setzeLinie(kl(l, 0, hl.len));
}
// Linie und Punkt auf der Länge l (nur bei Änderung in die Seite schreiben)
function setzeLinie(l) {
  const H = HANDY.linie;
  if (l !== hl.l) { hl.l = l; lp0.style.strokeDashoffset = f(hl.len + 1 - l); }
  const P = lp0.getPointAtLength(l);
  // am Ende geht der Punkt der Schiene in den Schlusspunkt hinter „geht“ über (höchstens ein roter Punkt)
  const da = hl.ende && l >= hl.len - .5;
  kugel.style.display = da ? "none" : ""; kugel.setAttribute("cx", f(P.x)); kugel.setAttribute("cy", f(P.y));
  // am Anfang so groß wie der Punkt der Schrift, auf den ersten H.wachsen px zur Größe des Punktes der Linie
  const rr = f(hl.pr + (7 - hl.pr) * sanft(l / H.wachsen));
  if (rr !== hl.r) { hl.r = rr; kugel.setAttribute("r", rr); }
  // der Ursprung bleibt als Knoten im Schlusspunkt des Namens, sobald der Punkt fort ist (wie im Breitbild)
  const kn = l > 6;
  if (erKnoten && kn !== hl.kn) { hl.kn = kn; erKnoten.style.display = kn ? "inline" : "none"; }
  if (hl.sp && da !== hl.da) { hl.da = da; hl.sp.classList.toggle("an", da); }
}

// Spitze immer im Bild: fährt die Linie in einer Bühne der Kamera oder dem Bild voraus (Shops, Schnittstellen, Betreuung, Zusammenarbeit) und läge ihre Spitze bei der Länge l rechts hinter dem Fensterrand,
// endet sie am Rand (lage.js LINIE.spitze px davor), bis die Kamera folgt; so bleiben Punkt und Strich im Bild, und der Knoten am Gerät schaltet erst, wenn die Linie wirklich angekommen ist.
// Nur solange die Bühne klebt (bis M.sticky): danach folgt keine Kamera mehr, der Ausgang muss hinunterlaufen (Abnahme 20.11.2026: bei Werdegang und Zusammenarbeit liegt der Ausschnitt links vom
// Ausgang (region.x1 + spitze < exitX), die Senkrechte des Ausgangs blieb nach dem Lösen zurückgehalten, der Punkt stand oben an der Ecke und scrollte aus dem Bild, bis die Bühne eine Fensterhöhe weiter war)
function imBild(s, l) {
  const M = s.h.M; if (yS < M.gTop - V.vh || yS > M.sticky) return l;
  const T = s.el.getScreenCTM(); if (!T) return l;
  const rand = spitzeRand(s.h), x = n => { const q = s.el.getPointAtLength(n); return T.a * q.x + T.c * q.y + T.e; };
  if (x(l) <= rand) return l;
  let lo = 0, hi = l;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (x(m) <= rand) lo = m; else hi = m; }
  return lo;
}

// Übergabe an den Verbinder (Breitbild-Reparatur 01.12.2026, M1: bei 1920 und 2560 verschwand der Punkt am Ausgang einer Bühne für 60 bis 240 px Scrollweg und kam 30 bis 70 px höher wieder):
// der Weg der Bühne endet 30 px unter ihrer Unterkante (bh + 30), die Marken führten den Punkt bis dorthin; unter der Unterkante verdeckt ihn die nächste Szene, und der Verbinder beginnt an der
// Unterkante. Jetzt läuft der Punkt auf der letzten Senkrechten (ab eckLaenge) nur bis zur Unterkante der Bühne (gleicher Scrollweg, gestaucht): beim Ende der Marken (gBot − LINIE.hoehe · vh) steht
// er genau dort, wo der Verbinder beginnt (Unterkante = LINIE.hoehe der Fensterhöhe). Gilt für die letzte Strecke jeder Bühne mit Verbinder (bauePfad: uebergabe), nicht für Kontakt.
function uebergabeL(s, l) {
  if (!(l > .5) || !s.len) return l;
  if (s.ueLen !== s.len) { s.ueLen = s.len; s.ueEck = eckLaenge(s.el, s.len); }
  const eck = s.ueEck; if (l <= eck || s.len - eck < 1) return l;
  const T = s.el.getScreenCTM(); if (!T || !(T.d > 0)) return l;
  const pe = s.el.getPointAtLength(s.len), unter = (T.d * pe.y + T.f - s.h.buehne.getBoundingClientRect().bottom) / T.d;
  if (!(unter > 0)) return l;
  const bot = Math.max(eck, s.len - unter);
  return eck + (l - eck) * (bot - eck) / (s.len - eck);
}
// Ort und Richtung auf dem Flug bei der Länge l (Tabelle)
const bei = l => {
  const n = tab.length - 1, x = Math.min(n, Math.max(0, l / len1 * n)), i = Math.min(n - 1, Math.floor(x)), u = x - i, a = tab[i], b = tab[i + 1];
  return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u };
};
// Scrollstand yS für Linie, 3D-Szenen, Knoten und Texte, im selben Bild für alle gleich (scrollY nach Lenis).
let yS = scrollY;
// zeichnet die Linie für den Scrollstand yS; gibt wahr zurück, solange das Intro läuft
function zeichneLinie(t) {
  if (V.k) { zeichneLinieHandy(); erzaehlZeichnen(); return false; }
  if (!gebaut) return false;
  const y = yS;                                                                   // = scrollY (rahmen); die Schleife zeichnet so das Startbild bei yS = 0 (schleifeLinie)
  // Haltepunkt der Eröffnung: das Feld .kopf steht, während die Seite weiterscrollt; der Weg des Fluges ist auf die Lage NACH dem Halt gerechnet (bauePfad), die Ebene rückt darum um den Rest des Halts hinauf
  const trEr = V.er > 0 && y < V.er ? `translateY(${f(y - V.er)}px)` : "";
  if (trEr !== zeichneLinie.trEr) { zeichneLinie.trEr = trEr; svg.style.transform = trEr; }
  const auftakt = Math.min(1, (t - t0) / 1700), intro = auftakt < 1 && y < 4, weich = 1 - Math.pow(1 - auftakt, 3);
  let punkt = null;
  // Bühnen mit fahrender Kamera (Shops): Linie für den Scrollstand neu projizieren
  for (const h of HAEUSER) if (h.art.vorher && h.weg) h.art.vorher(h);
  ziehen();                                                                      // Verbinder an den Bühnengrenzen mitziehen
  for (let i = 0; i < STR.length; i++) {
    const s = STR[i];
    const yy = yS;
    if (s.blende) { const o = kl(zeitVon(yy, s.kn)); if (Math.abs(o - s.ist) > .005) { s.ist = o; s.el.style.opacity = f(o * 100) / 100; } s.l = o; continue; }
    const v = zeitVon(yy, s.kn);
    let l = kl(v, 0, s.len);
    if (s.dyn !== undefined) {
      // fahrende Kamera: Länge des Pfads ändert sich, Strichmuster je Bild neu
      l = kl(s.h.art.laenge(s.h, s, v), 0, s.len);
      if (l > .5) l = imBild(s, l);
      if (s.uebergabe) l = uebergabeL(s, l);                                      // M1: Punkt endet an der Unterkante der Bühne
      // Kopflinie (bauePfad, ab): gezeichnet erst ab der Einmündung des Verbinders, solange die Schiene in Ruhelage steht
      const ab = s.ab && !s.h.abAus ? s.ab : 0;
      if (s.ist === -2 || Math.abs(l - s.ist) > .05 || ab !== (s.abIst || 0)) {
        s.ist = l; s.abIst = ab;
        if (ab) { s.el.style.strokeDasharray = `${f(Math.max(0, l - ab))} ${f(s.len + 1)}`; s.el.style.strokeDashoffset = f(-ab); }
        else { s.el.style.strokeDasharray = `${f(s.len + 1)} ${f(s.len + 1)}`; s.el.style.strokeDashoffset = f(s.len + 1 - l); }
        if (s.ab) s.el.style.visibility = ab && l - ab < .5 ? "hidden" : "";             // keine Kappe an der Einmündung, solange nichts gezeichnet ist
      }
    } else if (s.eins) {
      if (intro) l = 0;
      const z = s.zug, lz = z ? ziehL(z, l) : l, lg = z ? z.lenD : len1;
      if (s.ist === -3) { s.el.style.strokeDasharray = `${f(lg)} ${f(lg)}`; s.ist = -1; }
      s.el.style.strokeDashoffset = f(lg - lz);
      // EROEFFNUNG: bis zur Landung fliegt die Linie im Raum (Schlauch, flug3d.js); die flache Linie beginnt erst am Landepunkt, der Knoten im Punkt des Namens steht, sobald der Flieger gefaltet ist
      const fl = erFlug(y), ohne = fl && !fl.fertig ? "hidden" : ""; if (s.el.style.visibility !== ohne) s.el.style.visibility = ohne;
      if (erKnoten) erKnoten.style.display = fl && fl.falten >= 1 ? "" : "none";
    } else if (s.zug) {
      // Verbinder (Länge auf dem gezogenen Weg); s.ist −3: Weg neu, Strichmuster neu
      const z = s.zug, lz = ziehL(z, l);
      if (s.ist === -3 || s.ist < 0 || Math.abs(lz - s.ist) > .05) {
        if (s.ist === -3 || s.ist === -1) s.el.style.strokeDasharray = `${f(z.lenD + 1)} ${f(z.lenD + 1)}`;
        s.ist = lz; s.el.style.strokeDashoffset = f(z.lenD + 1 - lz);
      }
    } else {
      if (s.h && l > .5) l = imBild(s, l);
      if (s.uebergabe) l = uebergabeL(s, l);                                      // M1: Punkt endet an der Unterkante der Bühne
      // knS (Kontakt, Schritt einzug): der Anfang ist bis zur Länge t eingezogen, gezeichnet wird nur t … l (Strich l − t, um t verschoben); ganz eingezogen ist nichts zu sehen (auch keine Kappe)
      // Kopflinie (bauePfad, ab): der Anfang bis zur Einmündung des Verbinders bleibt ungezeichnet, solange die Schiene in Ruhelage steht
      const t = Math.max(s.knS ? kl(zeitVon(yy, s.knS), 0, l) : 0, s.ab && !s.h.abAus ? Math.min(s.ab, l) : 0);
      if (Math.abs(l - s.ist) > .05 || Math.abs(t - (s.istS || 0)) > .05) {
        s.ist = l; s.istS = t;
        if (t > .05) { s.el.style.strokeDasharray = `${f(Math.max(0, l - t))} ${f(s.len + 1)}`; s.el.style.strokeDashoffset = f(-t); }
        else { s.el.style.strokeDasharray = `${f(s.len + 1)} ${f(s.len + 1)}`; s.el.style.strokeDashoffset = f(s.len + 1 - l); }
        if (s.knS || s.ab) s.el.style.visibility = l - t < .5 && t > .05 ? "hidden" : "";
      }
    }
    if (s.aus) { const o = f(100 * (1 - kl((yy - s.aus[0]) / (s.aus[1] - s.aus[0])))) / 100; if (o !== s.op) { s.op = o; s.el.style.opacity = o; } }
    s.l = l;
    // der Punkt sitzt auf der letzten Strecke, die schon begonnen hat; im Gerät (Ende von A und B, solange die nächste nicht läuft) ist er der Zeiger im Bildschirm
    if (intro ? i === 0 : yy >= s.kn[0][0] || i === 0) punkt = { s, l };
  }
  for (const h of HAEUSER) if (h.weg && h.str.length) { h.art.knoten(h); knotenSicht(h); }
  // Punkt zeichnen (nur einer)
  kugel.style.display = "none"; for (const h of HAEUSER) h.kugel.style.display = "none";
  if (punkt) {
    const { s, l } = punkt, drin = s.innen && l >= s.len - .5;
    // die Art darf den Punkt setzen (Ort [x, y] in Bühnenpixeln) oder verbergen (null); undefined = auf der Linie
    const ue = s.h && s.h.art.punktBei ? s.h.art.punktBei(s.h, s, l) : undefined;
    if (ue) { s.kugel.style.display = ""; s.kugel.setAttribute("cx", f(ue[0])); s.kugel.setAttribute("cy", f(ue[1])); }
    else if (ue === undefined && !drin && s.len > 0) {
      const z = s.zug, lz = z ? ziehL(z, l) : l, fl = s.eins ? erFlug(yS) : null;
      // EROEFFNUNG: vor dem Falten steht der Punkt im Namen; im Flug trägt ihn der Flieger im Raum (rote Kugel an der Nase, flug3d.js), die flache Kugel ist dann aus
      if (fl && !fl.fertig && fl.falten > 0 && ER.szene) s.kugel.style.display = "none";
      else {
        const P = fl && !fl.fertig ? { x: erP0[0], y: erP0[1] } : s.eins ? (z && lz > z.lenD - z.gD.letzte ? { x: V.sL, y: z.yE - (z.lenD - lz) } : bei(l)) : s.el.getPointAtLength(lz);
        // M1: auf der letzten Senkrechten vor der Übergabe trägt die Ebene der Seite den Punkt (an derselben Bildstelle), sonst verdeckte die nächste Szene seine untere Hälfte an der Unterkante der Bühne
        const T = s.uebergabe && s.kugel !== kugel && lz > s.ueEck + .5 ? s.el.getScreenCTM() : null, Ts = T ? svg.getScreenCTM() : null;
        if (T && Ts) { const q = new DOMPoint(P.x, P.y).matrixTransform(T).matrixTransform(Ts.inverse()); kugel.style.display = ""; kugel.setAttribute("cx", f(q.x)); kugel.setAttribute("cy", f(q.y)); }
        else { s.kugel.style.display = ""; s.kugel.setAttribute("cx", f(P.x)); s.kugel.setAttribute("cy", f(P.y)); }
      }
    }
  }
  return intro;
}

// ---------- Texte der Bühnen ----------
// Scrollbereiche [von, bis], in denen Text j einer Bühne steht, aus ablauf.js tx: ab einem Abschnitt mit tx gilt dieser Text, null = keiner (Kamerafahrt: nichts fährt unter einem Text durch), fehlt tx, bleibt der Text.
// Der erste Text steht von Anfang an (von = −∞), der letzte bis zum Ende (bis = ∞).
function textFenster(h) {
  const st = h.M.st, iv = h.cfg.halte.map(() => []);
  let cur = -1, von = 0, tx = null;
  const zu = bis => { if (cur >= 0) iv[cur].push([von === st[0].a ? -Infinity : von, bis]); };
  // Handy: der Text steht unter dem Modellfeld, nichts fährt unter ihm durch: ein Abschnitt ohne Text (tx: null, Kamerafahrt) bekommt den Text des nächsten Halts schon zu Beginn der Fahrt (statt leer zu bleiben)
  const eff = st.map((q, i) => { if (q.tx !== null || !klein.matches) return q.tx; const n = st.slice(i + 1).find(p => p.tx !== undefined && p.tx !== null); return n ? n.tx : null; });
  for (const [i, q] of st.entries()) {
    if (eff[i] !== undefined) tx = eff[i];
    let j = tx === null ? -1 : h.cfg.halte.findIndex(c => c.name === tx);
    // Handy (Runde 25, Befund „Halt haendler ohne Text: halber Bildschirm leer“): ein Halt ohne Wort (Platz für späteren Inhalt, Shops haendler) zeigt den nächsten Text, der Wortlaut hat (Shops: „an Händler geliefert“ steht schon bei den Hallen)
    if (klein.matches && j >= 0 && !h.texte[j].textContent.trim()) j = h.texte.findIndex((t, i) => i > j && t.textContent.trim());
    if (j !== cur) { zu(q.a); cur = j; von = q.a; }
  }
  zu(Infinity);
  return iv;
}
// Der Text j braucht am Wechsel *.rampe Bildschirmhöhen Scrollweg: auf der ersten Hälfte blendet der alte aus, auf der zweiten der neue ein, sodass der neue ganz steht, wenn sein Abschnitt beginnt
// (--an 0 … 1: Deckkraft und Versatz, stil.css; kein Übergang mit Zeit). Mehrere Bereiche eines Textes (Text kehrt nach einer Kamerafahrt zurück): der stärkste gilt.
function textStetig(h, y) {
  const r = (V.k && h.cfg.handy && h.cfg.handy.rampe ? h.cfg.handy.rampe : h.cfg.rampe) * V.vh, sm = x => { x = kl(x); return x * x * (3 - 2 * x); };
  h.texte.forEach((t, j) => {
    let an = 0;
    for (const [von, bis] of h.M.txIv[j]) {
      const ein = von === -Infinity ? 1 : sm((y - (von - r / 2)) / (r / 2)), aus = bis === Infinity ? 1 : 1 - sm((y - (bis - r)) / (r / 2));
      an = Math.max(an, Math.min(ein, aus));
    }
    an = f(an * 1000) / 1000;
    if (t.dataset.an !== String(an)) { t.dataset.an = an; t.style.setProperty("--an", an); t.classList.toggle("an", an > .5); }
  });
}
function texte() { for (const h of HAEUSER) if (h.M) textStetig(h, yS); }

// ---------- Bild ----------
let wartet = false, bewegtBis = 0, schmutzig = false;
// Maske links (nur Handy, lage.js *.handy.maske: Betreuung): im Feld der Bühne blendet der Canvas während einer Kamerafahrt links der Modelle weich aus (ab px rechts der Schiene am Rand auf breite px,
// in der Mitte der Fahrt um fahrt px breiter, fahrtAnteil). Der Canvas ist für alle Szenen derselbe, darum gilt die Maske nur im Feld (Oberkante, Höhe) der Bühne und nur, solange sie im Bild ist.
// Im Breitbild gibt es sie nicht mehr (Runde 9, 23.11.2026): dort laufen Schiene und Modelle bei der Fahrt gemeinsam links aus dem Fenster.
let maskeKey = "", maskeH = null;
function maskeSetzen(vis) {
  // Runde 4 (22.11.2026, Befund B9 „Kalender am Handy hart an der Schiene geschnitten“): am Handy dieselbe Blende für Szenen mit *.handy.maske (Betreuung), nur während einer Kamerafahrt
  // (an den Halten passt jedes Modell ins Feld, die Schere genügt; so kostet das CSS-Maskieren des Canvas am Handy nur auf den kurzen Fahrten). Sie liegt rechts der Schere (HANDY.schere.schiene),
  // die harte Kante der Schere fällt damit ins Durchsichtige.
  const mk = v => V.k && v.h.cfg && v.h.cfg.handy && v.h.cfg.handy.maske;
  let q = V ? vis.find(mk) : null;
  let key = "", a = 0, b = 0;
  if (q) {
    const m = mk(q), w = m.fahrt ? fahrtAnteil(q.h) : 0;
    if (w < .02) q = null;
    else {
      // leer (Runde 4, C10 Betreuung): ein Teil der Fahrt-Breite ist ganz durchsichtig (der Anfang der Blende rückt mit), sonst bleibt vom herausgleitenden Fuß ein Splitter an der Schiene
      const z = Math.round((m.leer || 0) * (m.fahrt || 0) * w / 4) * 4;
      a = HANDY.linie.x + m.ab + z; b = a + m.breite + Math.round((m.fahrt || 0) * w / 4) * 4;
      key = [f(q.r.top), q.h.M.bh, f(a), f(b)].join("|");
    }
  }
  if (key === maskeKey) return;
  maskeKey = key;
  if (maskeH && maskeH !== (q && q.h) && maskeH.szene && maskeH.szene.maske) maskeH.szene.maske(-1, -1);   // nach der Fahrt Bildschirme wieder ohne Blende
  maskeH = q && q.h;
  if (q && q.h.szene && q.h.szene.maske) q.h.szene.maske(a, b);                     // Bildschirme der Szene (HTML) blenden gleich (buehne3d.js bsMaske)
  if (!q) { canvas.classList.remove("maske"); return; }
  const [y, h, ma, mb] = key.split("|");
  canvas.style.setProperty("--mk-y", y + "px"); canvas.style.setProperty("--mk-h", h + "px"); canvas.style.setProperty("--mk-a", ma + "px"); canvas.style.setProperty("--mk-b", mb + "px");
  canvas.classList.add("maske");
}
// Spaltenblende (Runde 2, 22.11.2026; Breitbild über der Höchstbreite, lage.js SEITE.blende): Canvas und Bildschirme blenden an beiden Rändern der Spalte weich aus (stil.css html.spalte),
// damit Kamerafahrten und Verschübe (erstes Brett der Schnittstellen im pan, Belege der Betreuung) nicht in den Papierrand zeichnen. Bis zur Höchstbreite ist die Spalte das Fenster: nichts zu tun.
function spalteSetzen() {
  const R = d.documentElement, an = !V.k && V.x0 > 0, b = SEITE.blende;
  R.classList.toggle("spalte", an);
  // SEITE.blende false (Erik, 24.11.2026: „der weisse fade rechts und links kann eigentlich weg“): keine Blende, die Stopps bleiben außerhalb des Fensters
  if (!an || !b) { for (const n of ["--sp-a0", "--sp-a1", "--sp-b1", "--sp-b0"]) R.style.removeProperty(n); return; }
  R.style.setProperty("--sp-a0", (V.x0 - b.aussen) + "px"); R.style.setProperty("--sp-a1", (V.x0 + b.innen) + "px");
  R.style.setProperty("--sp-b1", (V.x1 - b.innen) + "px"); R.style.setProperty("--sp-b0", (V.x1 + b.aussen) + "px");
}
// Handy: Canvas und Bildschirme zeigen nur das Feld der Modelle jeder sichtbaren Bühne (von der Oberkante der Bühne bis unter das Feld, zwischen den Rändern des Feldes): der Bildausschnitt fährt am Handy groß an den Motiven
// entlang, dabei darf nichts über die Linie am Rand oder unter das Feld in den Text ragen; auch liegende Teile, ihre Kanten und Spuren unter dem Feld bleiben vom Text fern. Den Canvas begrenzt die Schere der GPU
// (buehne3d.js klemme, kein CSS-Maskieren des bewegten Canvas: das kostet am Handy jedes Bild einen Durchgang), die HTML-Bildschirme der Szene ein clip-path (kern-klein.js klammer).
// Oben schneidet die Schere HANDY.maskeOben px über dem Feld (Abnahme 20.11.2026: vorher ab der Oberkante der Bühne; im Schritt pan der Zusammenarbeit glitt das Bild über das Feld hinauf, die Monitore standen über dem Feld und rechts angeschnitten im Papier)
// Runde 2 (22.11.2026, Befund „Kalender an der Feldkante hart geschnitten“, „Tisch rechts angeschnitten“): waagerecht reicht die Schere links bis HANDY.schere.schiene px rechts der Schiene, rechts bis an den
// Rand der Bühne (= Fensterrand): was bei einer Fahrt hinausgleitet, verschwindet an der Linie bzw. am Fensterrand, nicht an einer unsichtbaren Kante mitten im Papier. In Ruhe passt jedes Modell ins Feld.
const feldRand = (v, pad = v.h.cfg && v.h.cfg.handy && v.h.cfg.handy.maskeRand !== undefined ? v.h.cfg.handy.maskeRand : HANDY.maskeRand) => {
  // (nur die Bühnen der Szenen: in der Eröffnung läuft die Linie rechts neben dem Tisch hinunter, dort bleibt die Schere am Feld)
  const R = v.h.M.region, y0 = Math.max(0, R.y0 - HANDY.maskeOben), weit = !!v.h.art, er = v.h === ER && EROEFFNUNG.handy.schatten === false, xa = er ? 0 : weit ? Math.min(R.x0 - 4, HANDY.linie.x + HANDY.schere.schiene) : R.x0 - 4, xb = er ? v.r.width : weit ? Math.max(R.x1 + 6, v.h.M.BW || v.r.width) : R.x1 + 6;   // Eröffnung (Runde 25): der Schatten des Tisches reicht bis an den Fensterrand
  return { x: v.r.left + xa, y: v.r.top + y0, w: xb - xa, h: R.y1 + pad - y0 };
};
// N3 (01.12.2026, zweite Handy-Prüfrunde): im Zoom der Migration (buehne3d.js fokusSchirme, Bild größer als 1) beginnen Schere und Zuschnitt der Bildschirme frühestens MIG.handy.fokus.oben px
// unter der Oberkante des Fensters, gleitend mit der Vergrößerung (ab k = 1,5 ganz); bei 320 × 568 lagen Katalog und Onlinekatalog sonst mit ihren obersten Zeilen unter Band und Wortmarke
const zoomOben = (v, q) => {
  if (v.h.id !== "mig" || !v.h.szene || !v.h.szene.fokusBei || !MIG.handy.fokus.oben || v.z === undefined) return q;
  const g = v.h.szene.fokusBei(v.z), u = g ? kl((g.k - 1) / .5) : 0, y0 = Math.max(q.y, q.y + (MIG.handy.fokus.oben - q.y) * u);
  return y0 > q.y ? { ...q, y: y0, h: Math.max(0, q.y + q.h - y0) } : q;
};
let klammerH = "";
function klammerHandy(vis) {
  if (!V || !V.k) return;
  const key = vis.map(v => { const q = zoomOben(v, feldRand(v)); return [f(q.x), f(q.y), f(q.w), f(q.h)].join(","); }).join("|"); if (key === klammerH) return; klammerH = key;
  for (const v of vis) {
    const q = zoomOben(v, feldRand(v));
    if (v.h.szene && v.h.szene.klammer) v.h.szene.klammer(`path("M${f(q.x)} ${f(q.y)}H${f(q.x + q.w)}V${f(q.y + q.h)}H${f(q.x)}Z")`);   // Lage im Fenster: die Wurzel der Bildschirme liegt auf dem Canvas
  }
  blendeHandy(vis);
}
// Weicher Rand des Feldes (lage.js BLENDE): ein Papierstreifen je Szene mit handy.blende über Canvas und Bildschirmen (Ebene 4), unter den Linien der Bühne; rechts und unten blendet er die letzten px des Feldes aus
const blenden = new Map();
function blendeHandy(vis) {
  const an = new Set();
  for (const v of vis) {
    const b = v.h.cfg && v.h.cfg.handy && v.h.cfg.handy.blende; if (!b || !v.h.id) continue;
    let e = blenden.get(v.h.id); if (!e) { e = d.createElement("div"); e.className = "feldblende"; e.setAttribute("aria-hidden", "true"); d.body.appendChild(e); blenden.set(v.h.id, e); }
    const q = feldRand(v);
    e.style.cssText = `left:${f(q.x)}px;top:${f(q.y)}px;width:${f(q.w)}px;height:${f(q.h)}px;background-image:linear-gradient(to right,transparent calc(100% - ${b.rechts}px),var(--licht)),linear-gradient(to bottom,transparent calc(100% - ${b.unten}px),var(--licht))`;
    an.add(v.h.id);
  }
  for (const [id, e] of blenden) e.style.display = an.has(id) ? "block" : "none";
}
// Deckung der Linien am Anfang des Anlaufs (Handy): 0 am Beginn des Aufbaus, 1 ab dem Anteil HANDY.einblenden[1] des Anlaufwegs (Beginn des Aufbaus … Anschlag der Bühne)
const einblenden = h => {
  const M = h.M, [von, bis] = HANDY.einblenden, w = M.gTop - M.st[0].a;
  if (w <= 1) return 1;
  const u = Math.min(1, Math.max(0, ((yS - M.st[0].a) / w - von) / (bis - von)));
  return u * u * (3 - 2 * u);
};
function zeichne3d(jetzt) {
  if (!B3) return false;
  if (V && V.k) for (const h of HAEUSER) if (h.schilderH) schilderZeigen(h);
  const vis = []; let aend = false, visSK = null;
  // ---------- SCHLEIFE (3D) ----------: der Tisch der Eröffnung in der Kopie unter Kontakt, im Zustand bei Scroll 0 (schleife.js, Punkt 3); nie zugleich mit dem echten im Bild
  if (SCH && ER.szene && ER.M) {
    const r = SCH.tischFeld(ch);
    if (!r) SK.sicht = false;
    else {
      // Loop-Flug (24.11.2026): auf dem Weg zur Sprungstelle gleitet der Flieger der Eröffnung in der Kopie auf den Namen zu und faltet sich im Punkt zusammen (flug3d.js fliegerRaum, Ankunft)
      const ank = schleifeAnkunft(yS), z0 = erZustand(jetzt, 0), z = ank === null ? z0 : { ...z0, f: { ankunft: ank, frei: schleifeFrei() } };
      const key = z.b.toFixed(4) + "|" + z.u.toFixed(4) + "|" + erFlugKey(z.f) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch;
      SK.szene = ER.szene; SK.M = ER.M;
      if (key !== SK.key || !SK.sicht) aend = true;
      // Reparaturrunde 5 (S1): die Kopie zeichnet zuletzt (nach Kontakt). Der Flieger der Ankunft kommt jetzt schon, solange die Bühne von Kontakt noch im Bild ist; deren flach liegende,
      // ins Papier verblasste Tafel deckte ihn sonst in Papierfarbe ab (jede Szene leert nur die Tiefe, nicht die Farbe)
      visSK = { h: SK, z, r, key };
    }
  }
  // Eröffnung: Bauzustand aus Zeit und Scrollstand, Drehung aus dem Scrollstand
  if (ER.szene && ER.M) {
    if (ER.anker && ER.ankerIst !== ER.anker && ER.szene.flugAnker) { ER.szene.flugAnker(ER.anker); ER.ankerIst = ER.anker; schmutzig = true; }
    // die Spur im Raum reicht bis zum Landepunkt unter dem Feld: so lange bleibt die Szene im Bild
    const unter = ER.anker ? Math.max(0, ER.anker.land[1] - ER.M.bh) : 0, r = ER.feld.getBoundingClientRect(), sicht = r.bottom > -80 - unter && r.top < ch + 80;
    if (!sicht) { if (ER.sicht) { ER.szene.verbergen(); ER.sicht = false; schmutzig = true; } }
    else {
      const z = erZustand(jetzt, yS), key = z.b.toFixed(4) + "|" + z.u.toFixed(4) + "|" + erFlugKey(z.f) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch;
      if (key !== ER.key || !ER.sicht) aend = true;
      vis.push({ h: ER, z, r, key });
    }
  }
  for (const h of HAEUSER) {
    if (!h.szene || !h.M) continue;
    const r = h.buehne.getBoundingClientRect(), sicht = r.bottom > -80 && r.top < ch + 80 && !(V.k && h !== HAEUSER[0] && yS < h.M.st[0].a);   // Handy, Runde 26: vor dem Anlauf zeichnet die Bühne nichts (sonst standen lose Ansätze des Gerüsts unten im Bild, unter dem Text der Bühne davor)
    if (!sicht) { if (h.sicht) { h.szene.verbergen(); h.sicht = false; schmutzig = true; } continue; }
    const z = zeitVon(yS, h.M.zeit);
    // Handy, Runde 27: der Anfang des Aufbaus (verstreute Linien des Gerüsts, noch ohne Zusammenhang) blendet über den Anlauf ein (lage.js HANDY.einblenden; kern-klein.js deck)
    const wd = V.k && h !== HAEUSER[0] ? einblenden(h) : 1;
    const key = z.toFixed(4) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch + "|" + wd.toFixed(3);
    if (key !== h.key || jetzt < bewegtBis || !h.sicht) aend = true;
    vis.push({ h, z, r, key, wd });
  }
  if (visSK) vis.push(visSK);
  if (aend || schmutzig) {
    B3.leeren(); schmutzig = false;
    for (const v of vis) {
      const M = v.h.M;
      // Reparatur R3 M1 (23.11.2026, Befund „nach der Schleife Eröffnung ohne Tisch und Flieger“): ER und SK teilen sich eine Szene und damit eine Kamera; deren Einpassen (buehne3d.js
      // eroeffnung einpassen, kamera.passen) projiziert im Bildausschnitt des letzten Bildes und bleibt gespeichert, bis sich Drehung oder Bauzustand ändern. Zeichnet die Szene für den anderen
      // Halter (Kopie unter Kontakt ↔ Eröffnung oben), wird sie ohne Ausschnitt neu eingepasst; sonst stand der Tisch nach der Schleife um die Lage der Kopie verschoben außerhalb des Bildes
      if ((v.h === ER || v.h === SK) && erHalter !== v.h) { if (erHalter) passenFeld(ER.szene, ER.M); erHalter = v.h; }
      if (v.h.szene && v.h.szene.deck) v.h.szene.deck(v.wd === undefined ? 1 : v.wd);
      if (V.k) {                                                                     // Handy: nur das Feld der Modelle (Schere der GPU)
        let q = feldRand(v);
        // Schleife am Handy (01.12.2026): in der Kopie fliegt der Flieger der Ankunft über dem Feld des Tisches auf den Namen zu; die Schere reicht dort vom oberen Rand der Kopie über die ganze Breite
        // (der Tisch steht im Startzustand flach im Feld, über dessen Oberkante ragt nichts)
        if (v.h === SK) { const y0 = Math.max(0, SCH.oben() - yS); q = { x: v.r.left, y: y0, w: v.r.width, h: Math.max(0, q.y + q.h - y0) }; }
        // N3 (01.12.2026, zweite Handy-Prüfrunde): im Zoom der Migration (fokusSchirme, Bild größer als 1) beginnt die Schere frühestens MIG.handy.fokus.oben px unter der Oberkante des Fensters,
        // gleitend mit der Vergrößerung (bis k = 1,5 ganz); bei 320 × 568 lag der vergrößerte Bildschirm sonst unter Band und Wortmarke (stil.css .kleinmarke::before)
        else q = zoomOben(v, q);
        B3.klemme(q.x, q.y, q.w, q.h);
      }
      else if (v.h.cfg && v.h.cfg.klemme) B3.klemme(v.r.left, v.r.top, v.r.width, v.r.height);   // Breitbild, Szenen mit Verschub (lage.js *.klemme, Zusammenarbeit): nur in der Bühne
      else B3.klemmeAus();
      if (v.h.szene.vorschau) v.h.szene.vorschau(v.h.art && v.h.art.vorschau ? v.h.art.vorschau(v.z) : 1 - fahrtAnteil(v.h));   // Kamerafahrt: Vorschau-Linien noch nicht stehender Teile zurücknehmen (falt.js F.vorschau); Migration eigener Verlauf
      v.h.szene.zeichne(v.z, { W: M.BW, H: M.bh, x: v.r.left, y: v.r.top + (V.k ? (M.region.y0 + M.region.y1 - M.bh) / 2 : 0), cw, ch });    // Handy: der Rahmen der Kamera liegt mit seiner Mitte auf der Mitte des Feldes (passenFeld)
      v.h.key = v.key; v.h.sicht = true;
    }
    if (V.k) { B3.klemmeAus(); klammerHandy(vis); }
    maskeSetzen(vis);
  }
  // solange der Tisch sich in der Zeit aufbaut, läuft die Schleife weiter (danach Ruhe)
  const bautEr = ER.sicht && ER.t0 > 0 && jetzt < ER.t0 + EA.dauer * 1000 + 50;
  return (vis.length > 0 && jetzt < bewegtBis) || bautEr;
}
function rahmen(t) {
  wartet = false;
  if (!V) return;
  const jetzt = performance.now();
  // 3D laden, wenn ein Abschnitt naht (zusätzlich zum IntersectionObserver: in einem iframe wirkt dessen rootMargin nicht). Polish B4 (P6, 23.11.2026; Messung 3G: Migration und Shops kamen
  // 2,5 … 2,8 s zu spät, die Bühne stand leer): die nächste Szene lädt schon, sobald die davor im Bild ist (die erste, sobald der Tisch der Eröffnung fertig aufgebaut ist; sein Aufbau in der
  // Zeit soll nicht haken), also immer die nächste vor der übernächsten. Ruckler (01.12.2026): „die davor im Bild“ merkt den Bau nur vor (bauAb: Leerlauf und Scrollpause, spätestens BAU_NAH);
  // sofort gebaut wird erst, wenn die Szene näher als 2,2 Fensterhöhen ist
  HAEUSER.forEach((h, i) => {
    if (h.laedt || !h.M) return;
    const v = HAEUSER[i - 1], davor = v ? !!(v.M && v.laedt && v.M.gTop - scrollY < V.vh) : !!ER.szene && (ER.t0 <= 0 || jetzt >= ER.t0 + EA.dauer * 1000);
    if (h.M.gTop - scrollY < 2.2 * V.vh) laden(h);
    else if (davor) bauVormerken(h);
  });
  if (B3) { B3.bau.eilig = HAEUSER.some(h => h.laedt && !h.szene && !h.fehler && h.M && h.M.gTop - scrollY < 3 * V.vh); vorbauen(); }
  let weiter = false;
  if (lenis) { lenis.raf(t); if (lenis.isScrolling) weiter = true; }                  // weiches Mausrad zwischen den Bühnen: läuft nur, solange es gleitet
  if (SCH && SCH.sprung()) weiter = true;                                        // Schleife: über die Sprungstelle unter Kontakt → an den Anfang, noch vor dem Zeichnen dieses Bildes
  yS = scrollY;                                                        // nach Lenis, im selben Bild für Linie, Modelle und Texte derselbe Stand
  texte();
  if (zeichneLinie(t)) weiter = true;
  if (SCH && !V.k) SCH.linie(schleifeLinie);
  else if (SCH && V.k && hl) SCH.punkt((schleifeAnkunft(yS) ?? 1) >= 1 ? 1 : 0, hl.sPunkt);   // Handy: der Punkt hinter „Andersen“ in der Kopie erst, wenn der Flieger in ihm angekommen ist
  if (zeichne3d(jetzt)) weiter = true;
  if (weiter) ruf();
}
const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(rahmen); } };
// Weiches Mausrad (lage.js WEICH): Lenis glättet das Rad, getaktet von dieser Schleife (kein eigener Dauertakt); in Ruhe steht alles still. Sonst kein Eingriff in Rad, Touch oder Tasten.
// Am Handy (schmales Fenster oder Touchgerät ohne Maus) gar nicht: dort scrollt der Finger nativ, kein Eingriff
const lenis = klein.matches || matchMedia("(hover: none) and (pointer: coarse)").matches ? null : new Lenis({ lerp: WEICH.lerp, wheelMultiplier: WEICH.rad, autoRaf: false });
// ---------- SCHLEIFE ----------: nach Kontakt die Eröffnung bei Scroll 0 und der unsichtbare Sprung an den Anfang (schleife.js, lage.js SCHLEIFE; Kopfkommentar dort = Schnittstelle zur Eröffnung)
const SK = { szene: null, M: null, key: "", sicht: false };                            // der Tisch der Eröffnung in der Kopie (zeichne3d)
let erHalter = null;                                                                  // wer die Szene der Eröffnung zuletzt gezeichnet hat (ER oder SK, zeichne3d)
// Loop-Flug (24.11.2026): rot = Deckkraft der Linie der Kopie (dort nur der Punkt hinter „Andersen“): erst wenn der Flieger in ihm angekommen ist (vorher trägt er ihn als Kugel im Raum)
const SCH = schleife({ wurzel: $(".schleife"), lenis, halt: () => { const S = navStationen().filter(q => q.name !== "schleife"); return S.length ? S[S.length - 1].y : null; }, weck: () => ruf(), bereit: () => gebaut && !!ER.szene && HAEUSER.every(h => h.szene || h.fehler), lade: () => HAEUSER.forEach(h => laden(h)), letzter: () => $("#kontakt .schlusspunkt"), rot: () => (schleifeAnkunft(yS) ?? 1) >= 1 ? 1 : 0 });
// Weg der Ankunft in der Kopie (lage.js SCHLEIFE.flug.weg Fensterhöhen vor der Sprungstelle bis zu ihr, 0 … 1) beim Scrollstand y; null ohne Schleife (Handy, ohne Lenis)
// Handy (01.12.2026, Schleife am Handy): Weg lage.js SCHLEIFE.handy.weg
const schleifeWeg = () => (V.k ? SCHLEIFE.handy.weg : SCHLEIFE.flug.weg) * V.vh;
// (Handy: als 1 + (y − Sprungstelle) / w gerechnet, damit an der Sprungstelle genau 1 herauskommt: dort hält die Seite, solange der Finger liegt, und die Kopie zeigt dann ihren Punkt, nicht den Flieger bei .99999)
const schleifeAnkunft = y => { if (!SCH || !SCH.aktiv || !V) return null; const w = schleifeWeg(); return V.k ? kl(1 + (y - SCH.oben()) / w) : kl((y - (SCH.oben() - w)) / w); };
// Es gibt nur einen Flieger (26.11.2026, Erik: „das ist ein Timing-Fehler, es ist nur ein Flieger, es können ja nicht zwei zur selben Zeit sichtbar sein“): der Flieger der Schleife darf erst da sein, wenn der Kontakt-Flieger
// ganz aus dem Bild ist, rückwärts ebenso. Beginn der Ankunft = der Stand im Schritt abflug, an dem der Kontakt-Flieger ganz draußen ist (flug3d.js fliegerKonRaum austritt, je Layout gerechnet, plus .01; gemessen bei 1024
// bis 2560 breit ab x .98 bis 1,05; höchstens FLIEGER.kon.raum.ende, dort ist er ohnehin aus und nur sein Faden bleibt), als Anteil des Weges der Ankunft (schleifeAnkunft; flug3d.js fliegerRaum ankunft: davor gibt es sie nicht).
// Nur eine Funktion des Scrollstands, ohne Zustand: rückwärts genauso.
const schleifeFrei = () => {
  const h = HAEUSER.find(q => q.id === "kon"), q = h && h.M && S(h, "abflug");
  if (!q || !SCH || !SCH.aktiv || !V) return 0;
  // Handy: frühestens SCHLEIFE.handy.frei und nicht vor dem Ende des Abflugs (dort ist der Flieger rechts hinaus)
  if (V.k) { const w = schleifeWeg(); return kl(Math.max(SCHLEIFE.handy.frei, (q.e - (SCH.oben() - w)) / w), 0, .85); }
  const w = SCHLEIFE.flug.weg * V.vh, ende = FLIEGER.kon.raum.ende, xa = h.szene && h.szene.abflugAus ? h.szene.abflugAus(q.e - q.a) : null, x = xa === null || xa === undefined ? ende : Math.min(ende, xa + .01);
  return kl((q.a + (q.e - q.a) * x - (SCH.oben() - w)) / w, 0, .85);
};
// Linie der Seite, wie sie bei Scroll 0 steht (Intro fertig): einmal für yS = 0 zeichnen, die Ebene kopieren, wieder für den echten Stand zeichnen
function schleifeLinie() {
  if (!gebaut) return null;
  const y = yS; yS = 0; zeichneLinie(Infinity);
  const k = svg.cloneNode(true);
  yS = y; zeichneLinie(performance.now());
  return k;
}
addEventListener("wheel", ruf, { passive: true });
addEventListener("scroll", () => { bewegtBis = performance.now() + 600; for (const h of HAEUSER) if (h.szene) h.szene.bewegt(160); ruf(); }, { passive: true });
// Prüfhilfe (tmp/, Sichtproben): Zustand einer Bühne (Zeit, Abschnitte, Texte, Strecken des Punktes), welche Szenen gebaut sind
window.__schritte = {
  szene: id => { const h = HAEUSER.find(q => q.id === id); return { szT: +zeitVon(yS, h.M.zeit).toFixed(3), y: Math.round(yS), gTop: h.M.gTop, gBot: h.M.gBot, bh: h.M.bh, st: h.M.st.map(q => [q.n, q.a, q.e]), an: h.texte.map(t => t.dataset.an), str: h.str.map(q => ({ l: q.l == null ? -1 : +q.l.toFixed(1), len: q.len == null ? -1 : +q.len.toFixed(1) })) }; },
  er: () => ({ er: V.er, y: Math.round(yS) }),
  erSicht: () => ({ sicht: ER.sicht, key: ER.key, t0: ER.t0, region: ER.M && ER.M.region, feldTop: ER.feld && Math.round(ER.feld.getBoundingClientRect().top), cw, ch }),
  erStart: () => erStart(),
  haus: id => HAEUSER.find(q => q.id === id),
  schleife: () => SCH ? { aktiv: SCH.aktiv, oben: Math.round(SCH.oben()), y: Math.round(scrollY) } : null,
  schleifePause: an => { if (SCH) SCH.pause = !!an; },
  bereit: () => Object.fromEntries([["er", !!ER.szene], ...HAEUSER.map(h => [h.id, !!h.szene || !!h.fehler])])
};

// ---------- Stationen für die Navigation (nav.js, lage.js NAV) ----------
// Stationen = Scrollstände, an denen ein Halt ruhig steht, gerechnet aus denselben Daten wie die Seite (messen: h.M.st Abschnitte, h.M.txIv Textfenster; textStetig: der Text steht ganz von von bis bis − Rampe):
//  - Eröffnung (Seitenanfang), Kernsatz (mitten im Fenster, nach der Landung des Fliegers), je Szene je Text (lage.js *.halte), „Womit ich arbeite“ (.nachlauf).
//  - Ein Text hat sein Fenster [von, hi]: von = er steht ganz, hi = bevor er dem nächsten Text weicht (das früheste Ende seines Fensters, der Beginn des nächsten Textes und NAV.ende, abzüglich der Rampe).
//    Die Station liegt am Ende der letzten Animation des Fensters (anim: der Aufbau, die Fahrt der Kamera, das Ereignis ist fertig; Fahrten des Punktes danach gehören zum Weg zum nächsten Halt)
//    bzw. in einem Halt-Abschnitt (halt: nichts bewegt sich) bei NAV.ruhe seiner Länge; ohne Animation (nur Fahrt) am Ende der Fahrt, die ihn gebracht hat. Nie vor von, nie hinter hi.
//  - Wörter: Text, der an der Station neu dazukommt (Lesezeit von Play).
// Rückgabe aufsteigend, enge Stationen (NAV.dicht · Fensterhöhe) zusammengefasst: [{ y, name, haus, w }]. Jeder Aufruf rechnet neu (Maße kommen aus messen); leer, solange nicht gemessen ist.
function navStationen() {
  if (!V || HAEUSER.some(h => !h.M)) return [];
  const wort = el => el ? (el.textContent.match(/\S+/g) || []).length : 0;
  const max = Math.max(0, Math.max(d.body.scrollHeight, d.documentElement.scrollHeight) - innerHeight);
  const L = [{ y: 0, name: "eroeffnung", haus: "", w: wort($(".unterzeile")) }];
  const ks = $(".kernsatz");
  if (ks) { const p = pos(ks); L.push({ y: Math.max(ER.flug ? ER.flug.yL : 0, p.y + p.h / 2 - V.vh / 2), name: "kernsatz", haus: "", w: wort(ks) }); }
  for (const h of HAEUSER) {
    const st = h.M.st, r = (V.k && h.cfg.handy && h.cfg.handy.rampe ? h.cfg.handy.rampe : h.cfg.rampe) * V.vh;
    const en = NAV.ende[h.id] || (V.k && NAV.endeHandy ? NAV.endeHandy[h.id] : null), ende = en && h.M.sN[en] ? h.M.sN[en].a : Infinity;
    const iv = h.M.txIv.flatMap((fenster, j) => fenster.map(([von, bis]) => ({ j, von: von === -Infinity ? st[0].a : von, bis })));
    for (const q of iv) {
      const weiter = Math.min(Infinity, ...iv.map(p => p.von).filter(v => v > q.von + 1));
      const hi = Math.min(Math.min(q.bis, weiter) - r, ende);
      const name = h.cfg.halte[q.j].name, ruheAn = s => s.art === "halt" ? s.a + NAV.ruhe * s.w : s.e;
      // Texte mit demselben Fenster (Zusammenarbeit: die drei Plätze stehen ab dem Tisch zugleich) bekommen ihre Station am Abschnitt gleichen Namens
      const gleich = iv.some(p => p !== q && Math.abs(p.von - q.von) < 2 && (p.bis === q.bis || Math.abs(p.bis - q.bis) < 2)), eigen = gleich ? h.M.sN[name] : null;
      let y;
      if (eigen && (eigen.art === "anim" || eigen.art === "halt")) y = ruheAn(eigen);
      else {
        const ruhig = st.filter(s => (s.art === "anim" || s.art === "halt") && s.a < hi && s.e > q.von + 1);
        const fertig = ruhig.filter(s => s.e <= hi + r + 1);                       // in seinem Fenster zu Ende (die Rampe zum nächsten Text darf noch darauf laufen)
        const s = (fertig.length ? fertig : ruhig).slice(-1)[0];
        y = s ? (fertig.length ? ruheAn(s) : hi) : q.von;
      }
      L.push({ y: Math.max(q.von, Math.min(y, hi)), name, haus: h.id, w: wort(h.texte[q.j]) });
    }
    const nl = $(".nachlauf", h.sec);
    if (nl) {
      const p = pos(nl), s0 = { y: p.y - Math.max(.08 * V.vh, (V.vh - p.h) / 2), name: "nachlauf", haus: h.id, w: wort(nl) };
      L.push(s0);
      if (V.k) for (const s of nachlaufSeiten(nl, s0)) L.push(s);   // Handy: weitere Seiten des Blocks (N1), Wörter von s0 darauf verteilt
    }
    // Handy: der Abflug in Kontakt (Flieger im Feld, ART.kon, FLIEGER.kon.handy) bekommt seinen Halt am Ende des Schritts; ohne ihn liefe der Wisch hinter der letzten Station nativ und bliebe mitten im Flug stehen
    if (V.k && h.art.ende && S(h, "abflug")) L.push({ y: S(h, "abflug").e, name: "abflug", haus: h.id, w: 0 });
  }
  // Handy, Schleife (01.12.2026): neuer letzter Halt an der Sprungstelle (die Kopie der Eröffnung steht genau im Fenster). Der Wisch hinter abflug fährt dorthin, der Flieger kommt dabei an; nach dem
  // Loslassen springt die Seite an den Anfang (schleife.js), dort steht die Station eroeffnung. Breitbild unverändert (dort führt der Sprung beim Weiterscrollen)
  if (V.k && SCH && SCH.aktiv) L.push({ y: SCH.oben(), name: "schleife", haus: "", w: 0 });
  L.forEach(s => { s.y = Math.round(Math.max(0, Math.min(s.y, max))); });
  L.sort((a, b) => a.y - b.y);
  const aus = [], dicht = Math.max(24, NAV.dicht * V.vh);
  // Zusammenfassen: eine Seite des Nachlaufs (zusatz) weicht einer echten Station, die zu nah dahinter liegt (die echte bleibt auf ihrem y)
  // texte: Namen aller Texte, die an dieser Station stehen (auch der zusammengelegten; nav.js findet so die Station zu einem Link, der den Tastaturfokus bekommt)
  for (const s of L) { const v = aus[aus.length - 1]; if (v && s.y - v.y < dicht) { if (v.zusatz && !s.zusatz) aus[aus.length - 1] = { ...s, w: s.w + v.w, texte: [...v.texte, s.name] }; else { v.w += s.w; v.texte.push(s.name); } } else aus.push({ ...s, texte: [s.name] }); }
  return aus;
}
// Handy, Befund N1 (01.12.2026): Seiten eines .nachlauf-Blocks, der höher ist als das Fenster (lage.js NAV.seiteHandy). Zeilen = Zeilenkästen aller Texte des Blocks (Dokumentkoordinaten), zu
// Reihen gleicher Höhe vereint; Absätze = Oberkanten von Überschrift, Absätzen, Feldern (dt) und Leitzeile. Von der ersten Station s0 aus: erste Reihe, die nicht ganz im lesbaren Streifen steht →
// nächste Seite am Anfang ihres Absatzes (wenn der unter dem Band begann und der Vorschub reicht), sonst eine Reihe davor; nie hinter der Stelle, an der das Blockende unten ganz steht.
// Wörter: jede Textstelle zählt bei der ersten Seite, an der sie ganz steht; s0 behält den Rest. Rückgabe: neue Stationen { y, name "nachlauf-2", "nachlauf-3" … (eindeutig: nav.js findet Stationen nach Höhenwechsel über den Namen wieder), haus, w, zusatz }.
function nachlaufSeiten(nl, s0) {
  const G = NAV.seiteHandy, ob = G.oben, un = G.unten, lesbar = V.vh - ob - un;
  const zeilen = [], stellen = [];
  const wk = d.createTreeWalker(nl, NodeFilter.SHOW_TEXT);
  for (let n = wk.nextNode(); n; n = wk.nextNode()) {
    const wz = (n.textContent.match(/\S+/g) || []).length; if (!wz) continue;
    const rg = d.createRange(); rg.selectNodeContents(n);
    const rs = [...rg.getClientRects()].filter(q => q.height > 1 && q.width > 1);
    if (!rs.length) continue;
    rs.forEach(q => zeilen.push([q.top + scrollY, q.bottom + scrollY]));
    stellen.push({ unten: Math.max(...rs.map(q => q.bottom)) + scrollY, w: wz });
  }
  if (!zeilen.length) return [];
  zeilen.sort((a, b) => a[0] - b[0]);
  const reihen = [];
  for (const [o, u] of zeilen) { const r = reihen[reihen.length - 1]; if (r && o < r[1] - 2) r[1] = Math.max(r[1], u); else reihen.push([o, u]); }
  const absaetze = [...nl.querySelectorAll("h3, p, dt")].map(e => e.getBoundingClientRect().top + scrollY).sort((a, b) => a - b);
  const ende = reihen[reihen.length - 1][1], letzte = ende + un - V.vh;   // ab hier steht das Blockende unten ganz im Bild
  const aus = [];
  let y = s0.y;
  for (let k = 0; k < 20 && y < letzte - 1; k++) {
    const i = reihen.findIndex(r => r[1] > y + V.vh - un); if (i < 0) break;
    const a = absaetze.filter(t => t <= reihen[i][0] + 1).pop();
    let ny = a !== undefined && a >= y + ob - 1 && a - ob >= y + G.schritt * lesbar ? a - ob : (i > 0 ? reihen[i - 1][0] : reihen[i][0]) - ob;
    ny = Math.min(ny, letzte);
    if (ny <= y + 24) ny = Math.min(y + lesbar - (reihen[i][1] - reihen[i][0]), letzte);   // eine Reihe höher als der Streifen (gibt es hier nicht): blinder Vorschub
    if (ny <= y + 1) break;
    aus.push({ y: ny, name: "nachlauf-" + (aus.length + 2), haus: s0.haus, w: 0, zusatz: true });
    y = ny;
  }
  if (!aus.length) return aus;
  let rest = s0.w;
  for (const q of stellen) {
    if (q.unten <= s0.y + V.vh - un) continue;
    const s = aus.find(t => q.unten <= t.y + V.vh - un) || aus[aus.length - 1];
    s.w += q.w; rest -= q.w;
  }
  s0.w = Math.max(0, rest);
  return aus;
}
// Schnittstelle zu nav.js: Stationen, Lenis (oder null), Aufwecken der Bildschleife; Ereignis „seite-neu“ am Dokument nach jedem Neumessen (alles)
// buehne(y): die Bühne, in der Scrollstand y im stehenden Bild liegt ({ id, oben, unten } = Anschlag und Ablösen), sonst null (zwischen den Szenen; nav.js, Magnet)
export const nav = { stationen: navStationen, lenis, weck: () => ruf(), schleifeOben: () => SCH && SCH.aktiv ? SCH.oben() : Infinity,
  buehne: y => { const h = HAEUSER.find(q => q.M && y >= q.M.gTop && y <= q.M.gBot - 1); return h ? { id: h.id, oben: h.M.gTop, unten: h.M.gBot } : null; } };

// ---------- Start, Größenänderung ----------
// Trennpunkte der Stationsnamen (Werdegang, index.html .station): der Punkt gehört ans Ende des Eintrags davor; beginnt der nächste Eintrag eine neue Zeile, bleibt der Punkt am Zeilenende weg
// (er stünde sonst einsam dort, und am Zeilenanfang darf nie ein Trennpunkt stehen). Nur sichtbar/unsichtbar, die Zeilen ändern sich dadurch nicht.
function stationen() {
  for (const h3 of d.querySelectorAll(".station")) {
    const teile = [...h3.children];
    teile.forEach((t, i) => { const p = t.querySelector("i"), n = teile[i + 1]; if (p) p.classList.toggle("aus", !!n && n.offsetTop - t.offsetTop > 4); });
  }
}
function alles() {
  stationen();
  messen();
  if (SCH) SCH.neu(V);                                                           // Schleife: Höhen und Kopie des ersten Fensters (vor bauePfad: die Seitenhöhe zählt mit)
  if (ER.szene && ER.M) passenFeld(ER.szene, ER.M);
  for (const h of HAEUSER) anpassen(h);
  if (V.k) bauePfadHandy(); else bauePfad();
  if (B3) { const w = d.documentElement.clientWidth, hh = fensterHoehe(); if (w !== cw || hh !== ch) { cw = w; ch = hh; canvas.style.height = klein.matches ? ch + "px" : ""; B3.groesse(cw, ch, dprFuer(cw, ch)); } }
  for (const h of HAEUSER) { h.key = ""; h.aktiv = -2; }
  ER.key = "";
  yS = scrollY;
  bewegtBis = performance.now() + 600;
  ruf();
  d.dispatchEvent(new Event("seite-neu"));                                       // Stationsnavigation (nav.js): Maße neu, Stationen neu rechnen
}
let warten = 0, zuletzt = "";
function neu() {
  clearTimeout(warten);
  warten = setTimeout(() => {
    // Handy: die Höhe ändert sich beim Ein- und Ausfahren der Adressleiste, ohne dass sich etwas verschiebt. Reparatur 01.12.2026 (M4): ändert sich dagegen die Höhe der Bühnen (100svh, etwa Fenster
    // geteilt, Emulation), muss neu gemessen werden; die Seitenlänge allein zeigt das nicht sicher an (die Gänge haben feste Pixelhöhen), daher zählt am Handy die Höhe der ersten Bühne mit
    const k = d.documentElement.clientWidth + "x" + (klein.matches ? "b" + (HAEUSER[0] ? HAEUSER[0].buehne.offsetHeight : "") : innerHeight) + "|" + d.body.scrollHeight;
    if (k === zuletzt) {                                                       // Handy, nur die Höhe hat sich geändert (Adressleiste): die Bühne von Kontakt ist 100svh hoch und steht am Seitenende
      if (V.k && hl && innerHeight !== neu.ih) { neu.ih = innerHeight; bauePfadHandy(); zeichneLinieHandy(); }   // bei eingefahrener Leiste höher; das Ende der Linie in den Schlusspunkt neu legen
      return;
    }
    zuletzt = k; neu.ih = innerHeight;
    // Wechsel zwischen Breitbild und hochkant: die Szenen sind für ein Format gebaut, dann neu laden
    if (HAEUSER.some(h => h.szene && h.fmt !== (klein.matches ? "n" : "d"))) { location.reload(); return; }
    alles();
  }, 140);
}
addEventListener("resize", neu);
addEventListener("load", () => { zuletzt = ""; neu(); });
if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { zuletzt = ""; neu(); });
if (window.ResizeObserver) new ResizeObserver(neu).observe(d.body);
alles();
// der Schreibtisch der Eröffnung lädt, sobald die Seite steht: nach dem load-Ereignis und dem ersten Leerlauf (basis wartet darauf)
const seiteSteht = f => { const los = () => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 60)); if (d.readyState === "complete") los(); else addEventListener("load", los, { once: true }); };
seiteSteht(ladenEr);
// 3D der Szenen erst laden, wenn ein Abschnitt naht
if ("IntersectionObserver" in window) {
  for (const h of HAEUSER) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); laden(h); } }, { rootMargin: "120% 0px" }); io.observe(h.gang); }
} else HAEUSER.forEach(laden);
