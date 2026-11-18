import { ROUTEN } from "./kamera/routen.js";
import { RAUM_AN } from "./neuewebsite-raum-schalter.js";
import { INSEL as RAUM_INSEL } from "./neuewebsite-raum-masse.js";
import { RAUM_INSELN } from "./raum-schalter.js";
// Stationstabelle der Seite (Kamera-Umbau 23.10.2026): alle Zahlen, die Bahn, Inseln, Punkt und Kamera bestimmen, an einer Stelle.
// Eine Station verschieben = eine Zahl hier ändern. kern.js baut daraus die eine Bahn (Szenenläufe und Fluss), die Lage der Inseln (Karte) und die Spur des Kamera-Rigs.
//
// BAHN: der Fluss zwischen den Inseln (Welteinheiten). FL Länge eines Flugs in der Reihe, FA seitlicher Versatz des S-Bogens (die Insel versetzt den Lauf nach rechts,
//   der Fluss gleich weit zurück: gleiche Amplitude), RT Radius der Viertelbögen um die Scheitelinsel, L0/L1 gerade Stücke davor/danach, Q Abstand der Mündung unter
//   der Wortmarke. DOT_V: Tempo des Punktes (Welteinheiten je vh Scrollweg), überall gleich; SLOW_F: Tempo an Lesestellen (Anteil), SLOW_SH: weiche Schulter (Einheiten).
//   ST_W: wie stark die Stationen den Faden in der Insel anziehen (klein = ruhiger Faden, der Punkt darf an einer Lesestelle danebenliegen), R_MAX/R_MIN: gewünschter bzw. kleinster erlaubter Radius
//   des Fadens in der Insel, GUIDE_W: Zug der Umwege um Bauteile (A*-Korridor), A2: Steifigkeit des Fadens (größer = weniger Krümmung, weite ruhige Bögen; je Szene überschreibbar: faden.stW, faden.rMin, faden.a2).
// Anflüge (Regiebuch, Entscheidung 7, 27.10.2026): rund 100 vh statt 200 bis 420. Kürzerer Fluss (FL 17 statt 30, FA 7 statt 12, Scheitelbögen RT 14 statt 40, L0/L1 2 statt 4)
//   und je Flug höchstens FLY_VH vh, solange der Punkt dafür nicht schneller als FLY_MAXF · DOT_V laufen muss (Scheitelflüge).
// Linie (28.10.2026): R_MIN kleinster Krümmungsradius der weichen Kurve (Standard, Szenen etwa 10 bis 20 Einheiten groß; je Szene faden.rMin), R_KNICK Rundung der Ecken im Raum
//   (Stufenkanten, Tischbeine, Kabel, Karte am Ende), R_BODEN Rundung der Ecken im Raum-Vorlauf, wo die Linie flach auf dem Boden oder einer Platte läuft (31.10.2026; höchstens die halbe Teillänge; Linienregel: keine Zickzackecken), R_LEITER Eckradius der Leiterbahn (#bahn=leiter, nur zum Vergleich).
export const BAHN = { R_KNICK: .25, R_BODEN: .9, R_LEITER: .6, FL: 17, FA: 7, RT: 14, L0: 2, L1: 2, FLY_VH: 100, FLY_MAXF: 1.6, Q: 4.2, DOT_V: .17, SLOW_F: .08, SLOW_SH: 3, GROUP_GAP: 90, ST_W: 4, R_MIN: 2.85, R_MAX: 8, A2: .2, GUIDE_W: .08 };
// SCHLEIFE (Erik, 11.11.2026, Test; nur mit Schalter SCHLEIFE_AN in kern.js: #lage=schleife oder window.FAHRT_SCHLEIFE): die Szenen liegen als unregelmäßige, geschlossene Schleife statt in zwei Reihen.
//   Je Übergang (Szene i−1 → i, neun Einträge in der Folge neuewebsite … kontakt) ein Bogen: vor gerades Stück am Ausgang der vorigen Insel, dann Bogen mit Radius r um dreh Grad
//   (positiv = Rechtskurve, negativ = Linkskurve), dann nach gerades Stück bis zum Eingang der nächsten Insel. Summe der Drehungen 360° (im Uhrzeigersinn), die letzte Insel (kontakt) liegt
//   damit am Ende wieder vor der ersten (Ausgang rund 21 bis 24 Einheiten vor dem Eingang der Eröffnung, Richtung auf rund 13° genau). Alle Inseln auf y = 0.
//   Getrennt für d (Breitbild) und n (hochkant), weil die Türen der Inseln (Raumfassungen: bis ±33 bzw. ±16) die Lage verschieben; ein Array statt { d, n } gilt für beide Formate.
//   Neu gerechnet am 12.11.2026 für die Raumfassungen aller neun Szenen (direkt.html: window.NEUEWEBSITE_RAUM und window.RAUM_SZENEN mit allen acht; Inseln R 15 · 31 · 30 · 36 · 28 · 30,5 · 30,5 · 18 · 32,5 · 21,5).
//   Ist eine Raumfassung aus (#<szene>=alt), stimmt die Lage nicht mehr: die Inseln rücken zusammen, die Schleife schließt nicht. Rechenwerkzeug: tmp/schleife (lage.mjs liest diese Datei mit den
//   Schaltern wie direkt.html; RAUM=alt in der Umgebung gibt den Stand davor; suche5.mjs sucht, vergleich.mjs misst, verl.mjs zählt Regelverletzungen).
//   Regeln (die strengste Lesart von Kommentar, rechnen.mjs und suche.mjs, die einander widersprachen: Rand 11 / 6 / 8, Fluss zu fremder Insel 28 / 3 / 4,5): Rand-zu-Rand der Inseln mindestens 11,
//   Fluss mindestens 28 von jeder fremden Inselkante, Flusslängen 19 bis 48, |dreh| 22 bis 115, r 10,5 bis 45, vor und nach 2 bis 22, mindestens zwei Linkskurven, nicht benachbarte Flüsse mindestens 6
//   auseinander, die Gerade des Schlusses mindestens 3 von jeder Insel, Schluss kontakt → eroeffnung 21 bis 24 Einheiten und bis 13° genau; unregelmäßig: kein Übergang gleicht einem anderen
//   (Längen mindestens 0,6, |dreh| 1,5, r 0,3, vor/nach 0,3 auseinander; die Paarabstände 3 / 6 / 1,5 aus suche.mjs fanden mit den großen Inseln in 8 × 30 000 Schritten keine zulässige Schleife).
//   Fürs Blatt (nur d) sind die Lücken an den Höhenwechseln breiter: Rampe oder Treppe b 10 + 2 × 2,2 Rand + 0,3 = 14,7 (Übergänge 1, 3, 5, 8), Klappe b 4 → 8,7 (Übergang 4).
//   Ziel der Suche: Summe der Flusslängen + Summe der Nachbarlücken + Schlussabstand so klein wie möglich (engste Schleife); gebunden hat überall der Rand 11 bzw. die Blattlücke 14,7.
//   Ergebnis d: Rand benachbart 14,7 · 11 · 14,7 · 11,2 · 14,7 · 11,2 · 12,8 · 14,7 · 11,1, Flusslängen 21,0 · 40,8 · 32,0 · 34,8 · 34,2 · 21,6 · 25,5 · 46,6 · 33,7 (Summe 290), Schluss 21,3 / −4,7°, Ausdehnung 281 × 270.
//   Davor (nur neuewebsite als Raumfassung, R 31 · 15 · 21,5 · 19 · 15,5 · 12 · 11,8 · 15 · 9,5): Rand mindestens 12,3, Flusslängen 48,7 · 47,0 · 29,3 · 25,6 · 32,4 · 22,8 · 19,1 · 45,5 · 35,4 (Summe 306), Schluss 21,2 / 7,1°, 214 × 204.
//   Ergebnis n: Rand benachbart 11 · 16,7 · 11,1 · 13,7 · 11,1 · 11,1 · 11 · 11 · 13,8, Flusslängen 26,4 · 19,1 · 19,8 · 21,7 · 21,0 · 36,8 · 29,3 · 25,3 · 37,5 (Summe 237), Schluss 21,4 / 7,1°, 202 × 308.
//   Davor n: Rand mindestens 11,0, Flusslängen 47,8 · 46,6 · 28,2 · 31,2 · 40,8 · 23,8 · 20,2 · 44,1 · 35,1 (Summe 318), Schluss 24,4 / −12,5°, 209 × 208.
//   Abgleich nach der zweiten Runde der Raumfassungen (12.11.2026, Zusammenbau): R, door und ctr aller neun INSEL-Angaben (<szene>-raum-masse.js) sind für d und n dieselben, mit denen SCHLEIFE und BLATT
//   gerechnet wurden; vergleich.mjs und blatt-pruefen.mjs geben mit dem heutigen Stand dieselben Zahlen wie oben und keinen Regelverstoß (Fluss zu fremder Insel mindestens 46,5, nicht benachbarte Flüsse 85,4,
//   Luft der Inseln zum Falz 2,3 bis 26,2, zum Ring 2,9 bis 47,9). SCHLEIFE und BLATT bleiben darum unverändert. Geändert haben die Bauer nur Längen, und die wirken auf den Scrollweg, nicht auf die Lage:
//   migration 765 (statt 580), betreuung 560 / 600 (statt 530 / 570), kontakt 510 / 360 stehen in INSEL.len und kommen unten über RAUM_INSELN an; werdegang (810 / 940) und zusammenarbeit (560) führen
//   dieselbe Länge wie der Block unten und brauchen INSEL.len nicht. Der letzte Halt jeder Raumfassung liegt innerhalb von len (Breitbild: 580 von 640, 745 von 765, 630 von 650, 465 von 530, 600 von 650,
//   530 von 560, 740 von 810, 500 von 560, 510 von 510). Die Rechenwerkzeuge liegen im Arbeitsbaum raum-zusammen (.claude/worktrees/raum-zusammen/tmp/schleife), nicht in tmp/schleife dieses Baums.
export const SCHLEIFE = {
  d: [
    { dreh: -24.4, r: 10.6, vor: 9.9, nach: 6.6 },    // neuewebsite
    { dreh: 75.4, r: 14.9, vor: 5.1, nach: 16.1 },    // migration
    { dreh: 31.1, r: 24.4, vor: 10.3, nach: 8.5 },    // shops
    { dreh: 49.8, r: 32, vor: 4.4, nach: 2.6 },       // schnittstellen
    { dreh: 61.9, r: 12.6, vor: 4.1, nach: 16.5 },    // gestaltung
    { dreh: -26.6, r: 17.1, vor: 8.4, nach: 5.3 },    // betreuung
    { dreh: 92.5, r: 13.3, vor: 2, nach: 2 },         // werdegang
    { dreh: 22.7, r: 39.2, vor: 17.3, nach: 13.8 },   // zusammenarbeit
    { dreh: 77.6, r: 12.9, vor: 2.8, nach: 13.4 }     // kontakt
  ],
  n: [
    { dreh: 74.9, r: 11.4, vor: 7.4, nach: 4.1 },     // neuewebsite
    { dreh: -22.4, r: 19.2, vor: 7.8, nach: 3.8 },    // migration
    { dreh: 50.1, r: 10.5, vor: 8.2, nach: 2.4 },     // shops
    { dreh: 41.2, r: 19.9, vor: 2.9, nach: 4.5 },     // schnittstellen
    { dreh: 67.2, r: 11.8, vor: 2.3, nach: 4.9 },     // gestaltung
    { dreh: 83.6, r: 16.2, vor: 4.4, nach: 8.8 },     // betreuung
    { dreh: -72.8, r: 17, vor: 5, nach: 2.7 },        // werdegang
    { dreh: 42.9, r: 26.1, vor: 3.8, nach: 2 },       // zusammenarbeit
    { dreh: 95.3, r: 12.6, vor: 9.9, nach: 6.6 }      // kontakt
  ]
};
// BLATT (Erik, 11.11.2026, Test; nur mit Schalter BLATT_AN in kern.js: #blatt=an oder window.FAHRT_BLATT, dazu Schleife und Welt „schlicht“, nur im Breitbild): die Welt als ein gefalteter Bogen Papier.
//   Die Szenen der Schleife stehen auf ebenen Feldern verschiedener Höhe (Stufen, eine Stufe = STUFE Welteinheiten; Feld der Eröffnung = 0), dazwischen Rampen, eine Klappe und eine Papiertreppe.
//   RECHT: Blatt [x0, x1, z0, z1]. P: Mitte, um die die Winkel zählen (Grad im Uhrzeigersinn von oben, 0° = +x, 90° = +z). RING: Radius der Innenkante der Felder um P; von dort fallen Böschungen
//   zum Mittelfeld MITTE (Radius r, Höhe h in Stufen; die Mitte ist geschlossen, ein tiefes leeres Feld). ECKEN: zusätzliche Ecken des Rings (Winkel), damit die langen Felder innen nicht als eine Sehne durch die Mitte schneiden.
//   FALZE in Fahrtrichtung, beginnend mit dem Schnitt; h = Höhe des Felds dahinter (Stufen). Jeder Falz ist eine Gerade durch den Punkt (Winkel w, Abstand r von P) in Richtung d (ohne d radial),
//   vom Ring bis zum Blattrand: schnitt = offene Kante (das Feld davor steht 8 Stufen über dem dahinter); rampe = zwei parallele Falze im Abstand b (unten Tal-, oben Bergfalte), dazwischen eben
//   geneigt (die Klappe ist eine kurze, steile Rampe); treppe = n senkrechte Setzstufen über die Breite b, dazwischen waagerechte Tritte.
//   Neu gerechnet am 12.11.2026 für SCHLEIFE.d mit den Raumfassungen (tmp/schleife/blatt-entwurf5.mjs, Prüfung blatt-pruefen.mjs): P ist der Punkt mit dem größten Abstand zu allen Inselrändern
//   (59,9), RING liegt 2,2 Rand und 0,5 Reserve darunter, RECHT umschließt alle Scheiben samt Rand mit 6 Luft, die Falze stehen mittig in ihrer Lücke und so radial wie möglich (die Rampe hinauf zur
//   Gestaltung um 22° gedreht, sonst schnitte ihr Band die Klappe), jede Inselscheibe liegt samt dem Rand ihres Bogens (R + 2,2) ganz auf ihrem ebenen Feld (Luft zum nächsten Falz 2,3 bis 6,5, zum
//   Ring 2,9 bis 48), die Treppe ist 10 breit (vorher 12; fünf Tritte zu 2,5). Ändert sich SCHLEIFE.d, das Skript neu laufen lassen. Der Rückflug (kontakt-raum.js heimWeg) bekommt P, RING und die
//   Höhenfunktion vom Kern (heimFuer). STRICH: Teilung der Bastellinien an den Falzen (Welteinheiten), LINIE: ihre Deckkraft.
export const BLATT = {
  STUFE: 1.2, P: [-18, 83], RECHT: [-164, 135, -50, 237], RING: 57, MITTE: { r: 23, h: -6 }, ECKEN: [336, 40.7, 130.5, 167.1, 235.5], STRICH: .5, LINIE: .35,
  FALZE: [
    { art: "schnitt", w: 267.17, r: 90.88, d: 267.32, h: 0 },             // Schnitt; dahinter Feld eroeffnung
    { art: "rampe", w: 294.03, r: 82.42, d: 297.5, b: 10, h: 2 },         // Rampe hinauf; Feld neuewebsite, migration
    { art: "rampe", w: 17.94, r: 106.54, d: 20.62, b: 10, h: 0 },         // Rampe hinab; Feld shops
    { art: "rampe", w: 63.38, r: 110.36, d: 64.43, b: 4, h: -4 },         // Klappe hinab (steil); Feld schnittstellen
    { art: "rampe", w: 93.81, r: 101.61, d: 118.42, b: 10, h: 3 },        // Rampe hinauf (um 22° aus der Radialen gedreht); Feld gestaltung, betreuung, werdegang
    { art: "treppe", w: 203.8, r: 122.92, d: 202.63, b: 10, n: 5, h: 8 }  // Papiertreppe, fünf Stufen; Feld zusammenarbeit, kontakt
  ]
};
// RIG: Vorgaben der Kamera. chase =Mausperspektive im Fluss (hinter dem Punkt: back, Höhe h, Blick voraus ahead auf Höhe ty), follow = in der Insel (feste Blickrichtung
//   der Szene; side/tx seitlich), je d (Breitbild) und n (hochkant). rampIn/rampOut/rampMid: weiche Übergänge zu und von Lesestellen (vh), join: nahe Lesestellen gehen ohne
//   Zwischenstellung ineinander über (vh), lambda: Wechsel Fluss ↔ Insel (vh), yawK/yawWin: im Fluss folgt der Blick zu yawK der Richtung des Fadens, sonst der über ±yawWin vh
//   gemittelten Richtung, smooth: Glättung (vh), frame: Rahmen für den Punkt (NDC; außerhalb dreht der Blick weich mit).
export const RIG = {
  chase: { d: { back: 4.6, h: .85, ahead: 9, ty: .25 }, n: { back: 5.6, h: 1.0, ahead: 11, ty: .25 } },
  follow: { d: { back: 8, h: 2.7, ahead: 3, ty: .6, side: 0, tx: 0 }, n: { back: 10.5, h: 3.4, ahead: 3, ty: .8, side: 0, tx: 0 } },
  rampIn: 150, rampOut: 150, rampMid: 90, join: 150, lambda: 150, yawK: .15, yawWin: 260, smooth: 7,
  frame: { x: .82, y0: -.76, y1: .74 }
};
// Inseln (27.10.2026, Regiebuch: kürzere Szenen): Radius je Szene rund 3 Einheiten über dem Inhalt (vorher überall 18), Türen mit dem Radius skaliert; so läuft der Punkt
//   vom Rand nur kurz zur ersten Station und von der letzten zum Ausgang.
// STATIONEN je Szene (Name wie in folge.js):
//   len    Scrollweg der Szene in vh (d/n); so gewählt, dass der Punkt dort mit DOT_V läuft (kern.js meldet Abweichungen über 12 % mit dem passenden Wert)
//          Szenen mit Haltepunkten (haltepunkte/<szene>.js): len bleibt hier die einzige Quelle; der letzte Haltepunkt (Rezept, t) muss darin liegen, haltepunkte-bauen.mjs, haltepunkte-pruefen.mjs und kern.js (Konsole) melden eine Abweichung
//   R      Radius der Insel; door [Eingang, Ausgang]: seitliche Lage der Türen im Inselmaß (vorn bzw. hinten am Rand), ctr: Mitte der Insel gegen die Mitte des Inhalts
//   lane   Tiefe der Laufbahn vor den Bauteilen (Szenenkoordinaten z; ohne Angabe gerechnet)
//   view   Rig-Werte in der Insel (überschreibt RIG.follow), faden: { way: [[x, z, k, Gewicht]], free: [[x0, x1, z0, z1]], noGuide }
//   stops  je Lesestelle (Nummer in der Szene ab 1): near [x, z] Wunschlage des Punktes (Umkreis nearR, sonst 1,7 bzw. 2,6 hochkant), at [x, z] feste Station, hold Haltezeit (vh), pose: Werte der Lesestellung (px, tilt, sx, sy, yaw …)
//   Werte mit { d, n } gelten je Breitbild bzw. hochkant.
const STATIONEN_BASIS = {
  // Eröffnung: Tablett (Lesestelle 3) steil von oben, damit die liegende Schrift kaum schräg steht
  // Eröffnung: vom Tablett (steil von oben) langer, weicher Wechsel zur Verfolgung (rampOut, vh)
  eroeffnung: { len: { d: 700, n: 700 }, rampOut: 110, R: 15, door: { d: [0, 9.3], n: [0, 8.0] }, stops: { 3: { pose: { pitch: 83, npitch: 83, px: 28, pxN: 22 } } } },
  gerwing: { len: { d: 900, n: 870 }, R: 21.5, door: { d: [-12, 15], n: [-12, 13] },
    view: { d: { back: 5.2, h: 2.2, ahead: 2.6, ty: .55, side: -.8, tx: .4 }, n: { back: 6.8, h: 2.8, ahead: 2.6, ty: .6, side: -.4, tx: 0 } },
    // durch die Lücke zwischen zweiter und dritter Halle (1,0 breit): dort nur 0,25 Abstand zu den Bauteilen
    // Wand: von links vorn kommend, der Punkt biegt vor der Wand nach rechts und steht beim Lesen links unten an der Wand
    // hub: Pflasterfläche (Steine 0,12 hoch), der Punkt läuft über die Steine (27.10.2026)
    faden: { clear: .25, way: { d: [], n: [] }, free: { d: [[.95, 6.5, -4.5, -1.3, .14]], n: [[1.85, 5.6, -4.9, -.5, .14]] }, hub: { d: [[1.025, 6.425, -4.4, -1.4, .14, .45, .45]], n: [[1.925, 5.525, -4.8, -.6, .14, .45, .45]] } },
    // Wand mit dem Gerwing-Text: frontal (Schräge unter 15°), etwas größere Schrift
    stops: { 1: { near: [-9.8, -4.4], d: { pose: { frontal: true, tilt: 6, yaw: -2, px: 23.8, sy: 0 } } } } },
  // Betreuung: von vorn rechts am Bildschirmfuß vorbei zur Uhr, am Kalender vorbei, rechts um ihn herum nach hinten
  betreuung: { len: { d: 450, n: 430 }, R: 12.5, door: [-4.2, 4.2], faden: { way: [[1.8, 6.5, 0, 2], [12.2, 2.6, 2, 2], [11.6, -5, 2, 2]] } },
  // Modernisierung: der flach gelegte Röhrenmonitor wird schräg von vorn gelesen (76°, Schräge 14°), nicht senkrecht von oben
  modernisierung: { len: { d: 450, n: 480 }, R: 16.5, door: [-5.5, 5.5], faden: { free: [[-5.5, 3.2, 5.2, 7]] }, stops: { 1: { pose: { pitch: 76, npitch: 76 } } } },
  // Shop: Überschrift und Regal werden von links vorn gelesen, der Wechsel vor der Brücke; rechts an den Kartons vorbei nach hinten
  shop: { len: { d: 600, n: 600 }, R: 14, door: [-4.7, 4.7], stops: { 1: { near: [-5.2, 2.6] }, 2: { near: [-3.3, 1.9] }, 3: { near: [0.6, 1.6] } },
    faden: { way: [[-7, 6, 0, 2]] } },
  // Schnittstellen: WBG-Seite (Lesestelle 4) mit größerer Schrift (die Kennzeile ist der kleinste Druck)
  schnittstellen: { len: { d: 800, n: 850 }, R: 19, door: [-12.6, 6.3], stops: { 1: { near: [-5.8, 10.9] }, 2: { near: [2.4, 10.9] }, 3: { near: [5.6, 10.9] }, 4: { near: [10.8, 10.9], d: { pose: { px: 24 } } } }, lane: 10.9,
    faden: { way: [[20.6, 9.5, 4, 2], [20.8, -6, 4, 2]] } },
  // Gestaltung: alle Blätter liegen auf derselben Staffelei (Schrift nach vorn, +z). Sichtbarer Boden beim frontalen Lesen ist der hinter der Staffelei: die Station liegt
  // links hinter ihr vor der Fensterwand (z −2,4), der Punkt kommt links vorn herein, läuft hinter der Staffelei nach rechts und rechts um die Wand nach hinten
  gestaltung: { len: { d: 550, n: 520 }, R: 15.5, door: [-6.9, 7.75], stops: { 1: { near: [-3.0, -1.25] }, 2: { near: [-3.0, -1.25] }, 3: { near: [-3.0, -1.25] }, 4: { near: [-3.0, -1.25] } },
    faden: { way: [[-5.4, 2.6, 0, 2], [-4.6, -.6, 0, 2], [0, -1.3, 4, 2], [3.6, -1.2, 4, 2], [7.8, -1.2, 4, 2], [8.4, -4.6, 4, 2]] } },
  ausserdem: { len: { d: 650, n: 620 }, R: 14.5, door: [-10.5, 8.9] },
  // Wie ich arbeite: Titel vorn, dann in weitem Bogen links herum zu den Armen, an Band und Prüfrahmen entlang nach rechts, rechts nach hinten
  arbeitsweise: { len: { d: 650, n: 660 }, R: 15, door: [-5, 9.2],
    // der Punkt läuft vor den Texten entlang (Station je Text auf gleicher Tiefe vor ihm), so steht er beim Lesen immer mit im Bild
    stops: { 2: { near: [-8.0, 2.6] }, 3: { near: [-6.0, 2.6] }, 4: { near: [-4.0, 2.6] }, 5: { near: [-1.4, 3.4] }, 6: { near: [7.2, 2.6] } },
    faden: { lane: false, way: [[9.8, 1.6, 6, 2], [9.8, -5, 6, 2]] } },
  // Werdegang: Eingang rechts vor dem Titel, der Punkt läuft vor der Treppe nach links und an ihrem Fuß links entlang nach hinten; die Kamera liest jede Setzstufe
  // tief von links (Text oben rechts im Bild, der Punkt unten links auf dem Boden neben der Treppe)
  // frühe Stationen (Lesestellen 2 bis 4) kurz, sie stehen in einer Einstellung zusammen (Regiebuch, Entscheidung 8)
  werdegang: { len: { d: 850, n: 850 }, R: 16, door: [8, -5.3], stops: { 2: { hold: 28 }, 3: { hold: 28 }, 4: { hold: 40 } },
    // Der Faden klettert auf der linken Textkante die Treppe hinauf (def.lift, def.way, def.free in werdegang.js): der Punkt steht an jeder Lesestelle oben links neben dem Text
    faden: def => ({ lane: false, free: [def.free] }) },
  // Zusammenarbeit: ruhiger Weg (Erik: lieber ruhig als um jedes Bauteil): vom Titel links an der linken Station vorbei nach hinten, hinter der Tafel in weitem Bogen nach
  // rechts zur rechten Station und zum Ausgang. Hinter der Tafel ist der Punkt verdeckt, an den Lesestellen steht er links bzw. rechts neben der Wand.
  agenturen: { len: { d: 750, n: 870 }, R: 14.5, door: [-4.8, 4.8],
    // Der Faden läuft vor dem Teamtisch entlang (links, Mitte, rechts, je eine Station vor einer Spalte der Tafel), dann rechts am Tisch vorbei nach hinten: die Kamera zeigt
    // damit den Raum mit den Arbeitsplätzen und der Tafel dahinter, der Punkt steht immer unten im Bild
    stops: { 1: { near: [12.4, 6.8] }, 2: { near: [13.4, 3.6] }, 3: { near: [17.0, 3.6] }, 4: { near: [20.6, 3.6] } },
    faden: { clear: .5, lane: false, way: [[11.6, 5.0, 1, 2], [24.6, 2.0, 4, 2], [24.6, -9.0, 4, 2]] } }
};

// Route aus den Beats (kamera/routen.js, erzeugt von werkzeug/kamera-bauen.mjs) über die Grundwerte mischen: Lesestellen-Wünsche (stops) je Nummer, faden flach (way ersetzt).
function mischen(a = {}, b = {}) {
  const r = { ...a, ...b };
  if (b.stops) { r.stops = { ...(a.stops || {}) }; for (const k of Object.keys(b.stops)) r.stops[k] = { ...(r.stops[k] || {}), ...b.stops[k] }; }
  if (b.faden && typeof a.faden !== "function") r.faden = { ...(a.faden || {}), ...b.faden };
  return r;
}
// Bestand: alle Szenen des alten Aufbaus (Grundwerte plus Route aus den Beats) unter ihren alten Namen; die Eröffnung gehört dazu
const BESTAND = Object.fromEntries([...new Set([...Object.keys(STATIONEN_BASIS), ...Object.keys(ROUTEN)])].map(k => [k, mischen(STATIONEN_BASIS[k], ROUTEN[k])]));
const alt = n => BESTAND[n];

// ---------- Szenen des Bogens „Leben einer Website“ (Phase 0 des Parallelbaus, 09.11.2026) ----------
// Jede der neun Szenen hat hier ihren eigenen Block zwischen „// szene:<name> Anfang“ und „// szene:<name> Ende“ (Zahlen von len, R, door, view, faden, stops wie oben beschrieben). Wer eine Szene baut,
// ändert nur seinen Block. Heute übernimmt jeder Block die Werte der Szene des Bestands, aus der der Platzhalter besteht (alt("<alter Name>")); der Szenenbauer ersetzt sie durch eigene Werte
// (Szenen mit Haltepunkten: len bleibt die einzige Quelle der Szenenlänge, kein Faden und keine Stationen nötig, da der Tron-Weg Stationen überspringt). Jeder Block endet mit einem Komma.
// Testfassung „Schrift frei im Raum“ (neuewebsite-raum.js, Schalter neuewebsite-raum-schalter.js): nur wenn der Schalter an ist, gilt ihre Rechnung der Insel (sonst bleibt alles wie vorher).
// Fest eingebunden statt nachgeladen: reine Rechnung ohne Browser, und die Stationstabelle bleibt ein Modul ohne Wartepunkt
const RAUM = RAUM_AN ? { INSEL: RAUM_INSEL } : null;
const SZENEN = {
  // szene:neuewebsite Anfang
  // Neue Website (Haltepunkte, werkzeug/haltepunkte/neuewebsite.mjs): len ist die einzige Quelle der Szenenlänge, kein Faden und keine Stationen (der Tron-Weg überspringt sie).
  // Eingang vorn in der Mitte (door[0] 0: der Punkt kommt in −z auf die Mitte der Wand zu, Halt „wand“), Ausgang hinten rechts neben dem rechten Ende der Wand
  // Testfassung (Schalter an): Radius, Türen und Mitte rechnet neuewebsite-raum-masse.js (INSEL) aus den Stellgrößen; die Gruppen stehen nebeneinander, die Insel ist größer
  neuewebsite: RAUM ? { len: { d: 640, n: 640 }, R: RAUM.INSEL.R, ctr: { d: RAUM.INSEL.d.ctr, n: RAUM.INSEL.n.ctr }, door: { d: RAUM.INSEL.d.door, n: RAUM.INSEL.n.door } }
    : { len: { d: 640, n: 640 }, R: 15, door: [0, 9] },        // R 15: Wand 23,1 breit samt Klappraum dahinter (Inhalt bis rund 14,3), sonst „Insel zu klein“
  // szene:neuewebsite Ende

  // szene:migration Anfang
  // Haltepunkte (haltepunkte/migration.js): len ist die Szenenlänge (letzter Halt t 485, danach rund 95 vh auf der Schiene zum Ausgang). R und door so, dass der Eingang dicht vor dem
  // Leistungssatz liegt (der Punkt steht beim Halt „satz“ dort) und die Gassen des Tron-Weges (migration.js, WEG) links bzw. rechts an allen Teilen vorbeiführen; kein Faden, keine Stationen.
  // R gilt für beide Formate (Lage der Inseln); im Breitbild ist der Inhalt kleiner, die Insel sitzt dort um ctr nach hinten verschoben.
  migration: { len: { d: 580, n: 580 }, R: 15, ctr: { d: [0, -4.2], n: [0, -.9] }, door: { d: [-5.4, 9.2], n: [0, 4.4] } },
  // szene:migration Ende

  // szene:shops Anfang
  // Shops (Gerwing): Haltepunkte und Tron-Weg (werkzeug/haltepunkte/shops.mjs, gerwing.js); len ist die Szenenlänge (der letzte Haltepunkt „ausgang“ liegt bei t 600), Insel und Türen wie im Bestand,
  // view: Versatz der Schiene am Eingang und hinter dem Ausgang (Bestand). Kein Faden und keine Lesestellen: der Tron-Weg überspringt sie.
  shops: { len: { d: 650, n: 650 }, R: 21.5, door: { d: [-12, 15], n: [-12, 13] },
    view: { d: { back: 5.2, h: 2.2, ahead: 2.6, ty: .55, side: -.8, tx: .4 }, n: { back: 6.8, h: 2.8, ahead: 2.6, ty: .6, side: -.4, tx: 0 } } },
  // szene:shops Ende

  // szene:schnittstellen Anfang
  // Haltepunkte (haltepunkte/schnittstellen.js): len ist die einzige Quelle der Szenenlänge; Insel und Türen wie im Bestand (R 19, Eingang links vorn, Ausgang hinten), damit die Lage der Folgeinseln gleich bleibt
  // (der Punkt läuft von der rechten Brettkante hinter dem Brett zum Ausgang, schnittstellen.js WEG). Kein Faden und keine Stationen (der Tron-Weg überspringt sie).
  schnittstellen: { len: { d: 530, n: 530 }, R: 19, door: { d: [-12.6, 6.3], n: [-12.6, 6.3] } },
  // szene:schnittstellen Ende

  // szene:gestaltung Anfang
  // Gestaltung (Haltepunkte, 09.11.2026): Länge für die Haltepunkte (werkzeug/haltepunkte/gestaltung.mjs, letzter Halt t 600), Insel und Türen wie im Bestand (Lage aller Inseln bleibt);
  // Stationen und Faden entfallen (der Tron-Weg in staffelei.js überspringt sie)
  gestaltung: { len: { d: 650, n: 650 }, R: 15.5, door: [-6.9, 7.75] },
  // szene:gestaltung Ende

  // szene:betreuung Anfang
  // Betreuung (Haltepunkte, Tron-Weg; werkzeug/haltepunkte/betreuung.mjs): len ist die einzige Quelle der Szenenlänge, der letzte Halt (ausgang) liegt davor.
  // Insel: Radius über dem Inhalt (Bogen bis zu den Schildchen und dem Ausgangssatz), Eingang vorn am linken Bogenrand (der Punkt läuft dort nach hinten, neben der Überschrift),
  // Ausgang hinten rechts außerhalb der Schildchen (der Punkt läuft rechts über die Bogenkante nach hinten). Keine Stationen und kein Faden: der Tron-Weg ersetzt sie.
  betreuung: { len: { d: 530, n: 570 }, R: 12, door: { d: [-7.9, 9.3], n: [-6.15, 7.2] } },
  // szene:betreuung Ende

  // szene:werdegang Anfang
  // Werdegang (Szene 7, Haltepunkte und Tron-Weg, Umbau 10.11.2026): len bis über den Ausgang (Rezept werkzeug/haltepunkte/werdegang.mjs, letzter Haltepunkt t 740 bzw. hochkant 870:
  // dort liegen auf der obersten Trittfläche drei Seiten hintereinander). R um die Treppe mit der langen Trittfläche hochkant (werdegang-mass.js, Inhalt bis rund 11,1 von der Mitte).
  // door: Eingang vorn (Breitbild rechts neben den Lettern bei x 2,2, damit die Linie am Halt stufe1 zwischen Fußzeile und Szenenname unten durchläuft; der Punkt läuft vor den Lettern nach links zur Treppe; hochkant links, die Linie bleibt aus dem Streifen der Pfeile rechts unten),
  // Ausgang hinten links (der Punkt kommt an der linken Seitenwand herunter).
  werdegang: { len: { d: 810, n: 940 }, R: 11.8, door: { d: [2.2, -5.8], n: [-2.7, -3.4] } },
  // szene:werdegang Ende

  // szene:zusammenarbeit Anfang
  // Szene mit Haltepunkten (werkzeug/haltepunkte/zusammenarbeit.mjs): len ist die Szenenlänge, kein Faden und keine Stationen (der Tron-Weg steht in zusammenarbeit.js).
  // Insel: Inhalt rund 19,7 × 5,4 (Band links, Tafel rechts), R 15 (Platz rechts der Tafel für den letzten Halt). Türen: Eingang vorn links, wo der Weg links am Band vorbei nach hinten läuft
  // (zusammenarbeit-mass.js, weg.xKreuz); Ausgang hinten rechts, gut 4 Einheiten rechts der Tafel (der Punkt läuft am Boden nach rechts und dort nach hinten zum Fluss Richtung Kontakt).
  zusammenarbeit: { len: { d: 560, n: 560 }, R: 15, door: { d: [-10.15, 14.0], n: [-9.6, 13.1] } },
  // szene:zusammenarbeit Ende

  // szene:kontakt Anfang
  // Endstation mit Haltepunkten und Tron-Weg (kontakt.js): len = letzter Haltepunkt (9.3 liegt am Seitenende, kein Rest auf der Schiene); Insel um Tafel und Klappkarte, Eingang in der Flucht
  // des linken Pfostens, Ausgang hinten rechts (Richtung Eröffnung: Szene +x zeigt in der zweiten Reihe zur ersten)
  kontakt: { len: { d: 360, n: 360 }, R: 9.5, door: { d: [-3.6, 4.4], n: [-2.0, 2.8] } },
  // szene:kontakt Ende
};

// Raumfassungen der übrigen Szenen (raum-schalter.js, 12.11.2026): ist die Fassung einer Szene eingeschaltet, gelten Radius, Türen, Mitte und (falls angegeben) Länge aus ihrer Datei <szene>-raum-masse.js (INSEL).
for (const [n, I] of Object.entries(RAUM_INSELN)) if (I && SZENEN[n]) SZENEN[n] = { ...SZENEN[n], R: I.R, door: { d: I.d.door, n: I.n.door }, ctr: { d: I.d.ctr, n: I.n.ctr }, ...(I.len ? { len: I.len } : {}) };

export const STATIONEN = { ...BESTAND, ...SZENEN };
