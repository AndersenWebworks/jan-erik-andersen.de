// Haltepunkte der Szene „migration“ (Drehbuch konzept/drehbuecher/2-migration.md; Bauanleitung SZENENBAU.md; Felder wie in werkzeug/haltepunkte/eroeffnung.mjs, dort erklärt).
// `node werkzeug/haltepunkte-bauen.mjs migration` rechnet daraus die Kamerastellungen und schreibt haltepunkte/migration.js (ERZEUGT). Gehört der Szene migration (SZENENBAU.md, Parallelbau).
//
// Vier Halte: satz (t 0, Anschluss von Szene 1: der Punkt steht im Eingang der Insel vor dem Leistungssatz; Überschrift, Bastellinien und Satz bauen sich auf dem Anflug auf, migration.js),
// alt (Röhrenmonitor mit der Katalogseite), mit (beide Geräte, die Bausteine wandern), neu (Onlinekatalog und Schlusstext auf dem Pult vor dem Flachbildschirm). Bauzustand b je Halt wie BZ in migration.js.
// Ereignisse (s), Umbau 10.11.2026 (migration-schirme.js, ZEIT): alt 6,5 (Aufklappen, Umschlag, zweimal Blättern, Zoom auf den Block „Blau“, Kringel), mit 6,0 (Hochklappen, sechs bzw. drei
// Stücke im Abstand 0,6 s mit 0,85 s Flug, Leiste zuletzt), neu 6,0 (Zeiger ins Suchfeld, Tippen, Produktseite, Zeile Blau, Flachlegen des Röhrenmonitors, Druck). Fahrten 2,4 / 2,2 / 2,0 s.
// Kein Halt „ausgang“ (Drehbuch: entfällt): hinter dem Halt „neu“ läuft der Punkt auf der Schiene zum Ausgang der Insel; die Kamera gleitet dabei von der Stellung des Halts auf die Schiene
// (kern.js magnetCamera), kamera/migration.js setzt die Schiene an dieser Stelle auf dieselbe Stellung.
// Motivboxen (Szenenkoordinaten, vorn = +z) aus den Maßen in migration.js.
// Flachbildschirm seit dem Umbau höher (Anzeige 520 × 464 Entwurfs-px, DY 3,57): Boxen mit und neu bis y 4,7, hinten bis z −1,7 (der Schirm neigt sich zurück)
const D = {
  satz: [[-4.6, 0, 5.4], [3.6, 2.4, 10.6]],             // nur das Pult mit Überschrift und Leistungssatz (x −4,4 … 3,4, z 5,8 … 7,8, bis y 2,25); flacher Blick (el 30), damit das Pult die flach liegenden Teile dahinter verdeckt
  alt: [[-4.75, 0, -.65], [-.45, 2.95, 5.05]],
  mit: [[-4.75, 0, -1.7], [7.15, 4.7, 4.3]],
  neu: [[2.25, 0, -1.7], [7.15, 4.7, 4.3]]
};
// hochkant: Boxen schmal genug, dass das vordere, nähere Teil (Pult) nicht die Bildbreite bestimmt; die Geräte dahinter liegen in der Perspektive innerhalb
// (die Box ist niedrig genug, dass ihre vorderen oberen Ecken, die in der Szene leer sind, nicht näher an der Kamera liegen als das Pult; die hohen Teile stehen weiter hinten)
const Nb = {
  satz: [[-1.25, 0, 10.4], [1.25, 1.0, 15.8]],
  alt: [[-1.2, 0, -5.05], [1.2, 2.95, 1.4]],
  mit: [[-2.05, 0, -5.05], [2.05, 5.8, 7.9]],
  neu: [[-1.3, 0, .4], [1.3, 5.8, 5.7]]
};
export default {
  szene: "migration",
  len: { d: 580, n: 580 },
  rand: { d: .06, n: .05 },
  d: {
    stops: [
      { name: "satz", t: 0, punkt: "eingang", b: .12, ereignis: 0, E: { rahmen: { box: D.satz, anteil: .78, az: 0, el: 30, maxBreite: .8, versatz: [0, .03] } }, motiv: D.satz },
      { name: "alt", t: 150, punkt: "alt_in", b: .30, ereignis: 6.5, E: { rahmen: { box: D.alt, anteil: .85, az: 0, el: 12, maxBreite: .86 } }, motiv: D.alt },
      { name: "mit", t: 315, punkt: "mit_in", b: .62, ereignis: 6, E: { rahmen: { box: D.mit, anteil: .84, az: 0, el: 18, maxBreite: .88 } }, motiv: D.mit },
      { name: "neu", t: 485, punkt: "mit_in", b: 1, ereignis: 6, E: { rahmen: { box: D.neu, anteil: .84, az: 0, el: 28, maxBreite: .86, versatz: [0, .035] } }, motiv: D.neu }
    ],
    fahrten: [
      { sek: 2.4, blick: .3 },
      { sek: 2.2, blick: .25 },
      { sek: 2.0 }
    ]
  },
  n: {
    stops: [
      { name: "satz", t: 0, punkt: "eingang", b: .12, ereignis: 0, E: { rahmen: { box: Nb.satz, anteil: .8, az: 0, el: 58, maxBreite: .88, versatz: [0, .1] } }, motiv: Nb.satz },
      { name: "alt", t: 150, punkt: "alt_in", b: .30, ereignis: 6.5, E: { rahmen: { box: Nb.alt, anteil: .84, az: 0, el: 32, maxBreite: .88 } }, motiv: Nb.alt },
      { name: "mit", t: 315, punkt: "mit_in", b: .62, ereignis: 6, E: { rahmen: { box: Nb.mit, anteil: .8, az: 0, el: 55, maxBreite: .88, versatz: [0, .1] } }, motiv: Nb.mit },
      { name: "neu", t: 485, punkt: "mit_in", b: 1, ereignis: 6, E: { rahmen: { box: Nb.neu, anteil: .84, az: 0, el: 26, maxBreite: .88 } }, motiv: Nb.neu }
    ],
    fahrten: [
      { sek: 2.4, blick: .3 },
      { sek: 2.2, blick: .25 },
      { sek: 2.0 }
    ]
  }
};
