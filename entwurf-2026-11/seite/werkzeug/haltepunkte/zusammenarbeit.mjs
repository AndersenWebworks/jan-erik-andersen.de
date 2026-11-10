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
  // Tafel (Erik, 10.11.2026: „viel zu wenig von dem Tisch und den Arbeitsplätzen“): Motivbox ist die Tafelfläche vorn (z ab ZBd + .01: Punkte hinter der Fläche zählten in haltepunkte-pruefen.mjs
  // als verdeckt), nicht der Tisch: mit dem Tisch in der Box stünde die Kamera so weit weg, dass die Schrift unter 15 px fiele (gerechnet 14 px Breitbild, 13 px hochkant). Stattdessen blickt
  // die Kamera von schräg oben (el) und der Versatz hebt die Tafel ins obere Bilddrittel, darunter stehen Tisch, Monitore und Platzsets im Bild; die Tischvorderkante darf unten aus dem Bild laufen.
  // Breitbild an allen drei Halten die ganze Tafel (kein Text angeschnitten, die Kamera schwenkt leicht zur Spalte); hochkant je Halt eine Spalte mit ihrem Platz darunter.
  const SP = i => n ? box([T.cardL[i] - .2, T.FB0, T.ZBd + .01], [T.cardL[i] + T.CW + .2, T.FB1 - .26, T.ZBd + .1])
    : box([T.OX - T.BWh, T.FB0, T.ZBd + .01], [T.OX + T.BWh, T.FB1 - .26, T.ZBd + .1]);
  const sp = i => ({ rahmen: { box: SP(i), anteil: .8, az: n ? 0 : [-4, 0, 4][i], el: n ? 15 : 16, maxBreite: n ? .9 : .86, versatz: n ? [0, .14] : [0, .19] } });   // Versatz: Tafel oben, darunter Tisch und Monitore frei von Knöpfen und Fortschrittsbalken
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .5, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "band", t: 110, punkt: n ? "rahmen" : "arm_in", b: .6, ereignis: 3, E: { rahmen: { box: BAND, anteil: n ? .8 : .72, az: n ? 0 : 9, el: n ? 12 : 16, maxBreite: n ? .9 : .86 } }, motiv: BAND },   // Breitbild leicht von rechts vorn (az 9, el 16): Arm, Rahmen und Karte staffeln sich in die Tiefe, weniger leere Fläche darüber; maxBreite .86 (bei .88 Rand 5,7 % in 1280 × 900)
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
