// Haltepunkte der Szene „zusammenarbeit“ (Szene 8; Drehbuch konzept/drehbuecher/8-zusammenarbeit.md, Stand 09.11.2026; Muster werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt).
// Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau). `node werkzeug/haltepunkte-bauen.mjs zusammenarbeit` schreibt haltepunkte/zusammenarbeit.js (ERZEUGT).
// Maße kommen aus zusammenarbeit-mass.js (dieselben Zahlen baut das Szenenmodul), darum stehen die Motivboxen immer dort, wo Band, Rahmen und Tafel stehen.
//
// Halte (Drehbuch, Abschnitt 2 und 5): eingang (t 0, Stellung der Schiene: Übernahme des Punktes aus dem Werdegang ohne Schnitt), band = 8.1 (Fahrt 2,5 s, Ereignis 3 s: Karte durch den
// Prüfrahmen, roter Haken), agentur = 8.2 (2 s, 1 s), unternehmen = 8.3 (1,8 s, 1 s), team = 8.4 (1,8 s, 1 s), ausgang (Fahrt 2 s, Stellung der Schiene: Übergabe an Kontakt).
// Punkt: Breitbild steckt er bei 8.1 am Sockel des Arms ein (arm_in, Stecker im Bild), hochkant steht er am rechten Pfosten des Rahmens (rahmen; das Hochkantbild zeigt nur Rahmen und Karte).
// An den Spalten steht er am linken Rand der Karte (agentur, unternehmen, team). Bauzustand b je Halt: zusammenarbeit.js, B_HALT.
import { MASS } from "../../zusammenarbeit-mass.js";

const box = (a, b) => [a, b];
function format(m) {
  const { band: A, tafel: T } = MASS[m], n = m === "n";
  // 8.1 Breitbild: Arm, Band mit Start- und Endlage der Karte, Rahmen mit Balken; hochkant: Rahmen mit der Karte darin und dem Punkt am rechten Pfosten
  const BAND = n ? box([A.XG - A.FO, 0, A.ZG - .05], [A.XG + A.FO, A.HP + A.LI, A.ZH + A.BZ])
    : box([A.AX - A.CW / 2 - .05, 0, A.AZ - .05], [A.XE + A.CW / 2 + .05, A.HP + A.LI, A.ZH + A.BZ]);
  // Box vorn auf der Tafel (z ab ZBd + .01: Punkte hinter der Fläche zählten in haltepunkte-pruefen.mjs als verdeckt)
  // Hochkant Spalte i (Kopf, Regel, Karte, links davon der Punkt); Breitbild an allen drei Halten die ganze Tafel mit allen Karten (kein Text angeschnitten, die Kamera schwenkt leicht zur Spalte)
  const SP = i => n ? box([T.cardL[i] - .27, T.FB1 - T.HDR - T.cardH[i] - .1, T.ZBd + .01], [T.cardL[i] + T.CW + .08, T.FB1 - .26, T.ZBd + .1])
    : box([T.cardL[0] - .3, T.FB1 - T.HDR - T.maxH - .1, T.ZBd + .01], [T.cardL[2] + T.CW + .1, T.FB1 - .26, T.ZBd + .1]);
  const sp = i => ({ rahmen: { box: SP(i), anteil: n ? .7 : .62, az: n ? 0 : [-5, 0, 5][i], el: n ? 9 : 10, maxBreite: n ? .9 : .86 } });
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .5, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "band", t: 110, punkt: n ? "rahmen" : "arm_in", b: .6, ereignis: 3, E: { rahmen: { box: BAND, anteil: n ? .8 : .72, az: 0, el: n ? 12 : 20, maxBreite: n ? .9 : .88 } }, motiv: BAND },
      { name: "agentur", t: 210, punkt: "agentur", b: .65, ereignis: 1, E: sp(0), motiv: SP(0) },
      { name: "unternehmen", t: 300, punkt: "unternehmen", b: .7, ereignis: 1, E: sp(1), motiv: SP(1) },
      { name: "team", t: 390, punkt: "team", b: .75, ereignis: 1, E: sp(2), motiv: SP(2) },
      { name: "ausgang", t: 480, punkt: "ausgang", b: .75, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, blick: .5, folgen: .2 },
      { sek: 2, blick: .6, folgen: .3 },
      { sek: 1.8, blick: .3 },
      { sek: 1.8, blick: .3 },
      { sek: 2, blick: .4 }
    ]
  };
}
export default {
  szene: "zusammenarbeit",
  rand: { d: .06, n: .05 },
  len: { d: 560, n: 560 },
  d: format("d"),
  n: format("n")
};
