// Haltepunkte der Raumfassung der Szene „zusammenarbeit“ (12.11.2026; Szene zusammenarbeit-raum.js, Muster: neuewebsite-raum.mjs). Die Datei haltepunkte/zusammenarbeit-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs zusammenarbeit --rezept werkzeug/haltepunkte/zusammenarbeit-raum.mjs --aus haltepunkte/zusammenarbeit-raum.js --ohne-register     (im Seitenordner; folge.js wählt die Datei über den Schalter)
// Halte wie die alte Fassung: eingang (Durchflug), band, agentur, unternehmen, team, ausgang (Durchflug); t 115, 225, 335, 445, 530 (Szenenlänge 560 wie bisher, stationen.js), Bauzustände b aus zusammenarbeit-raum-masse.js (BAU).
// Halt band: Plakat „Selbst geprüft“ im Raum (PLAKAT). Die Kamera steht frontal (az 0) unter der Kamerahöhe el plakat, so dass die Plakatbreite das Bezugsfenster (FENSTER) bis auf den Rand von plakatFit() füllt:
// das Rezept gibt die fertige Stellung der Masse weiter (Blickpunkt in der Mitte des Plakats, Abstand L; eine Strecke von 2 · hx am Blickpunkt ist die Plakatbreite); rahmen() bekommt nur diese Strecke,
// maxBreite gleicht die Bezugsform von rahmen.mjs aus, so dass der Abstand genau L wird (wie das Muster).
// Halte der Gruppen: Kamera je Halt frontal (az 0) vor Name und Satz (Motiv ganz im Bild), Kamerahöhe el gruppe (Breitbild 24°, hochkant 28°: aus flacher Höhe verdeckt jede Schrift den Boden weit dahinter).
// Fahrten: vor dem Halt band stellt die Fahrt „Zusammenarbeit“, „selbst“ und „geprüft“ auf (bis FAHRT_BAU.plakat), vor jeder Gruppe ihren Namen (FAHRT_BAU.gruppe); das Ereignis am Halt blendet die Sätze ein
// (band: Satz 1, Anfang von Satz 2, „habe.“, 2,4 s; Gruppe: der Satz, 1,0 s).
import { masse, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, FOV } from "../../zusammenarbeit-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Generators in die Konsole (Szenenkoordinaten, Weg des Punktes in z 0)
function anordnung(f, M) {
  const a = v => +v.toFixed(2), W = M.plakat, k = W.kam;
  console.log(f, "Plakat: Breite", a(W.fit.breite * 100) + " % des Bezugsfensters, oberste Zeile", a(W.fit.obenPx), "px vom oberen, unterste", a(W.fit.untenPx), "px vom unteren Rand | Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| el", W.el, "| Linie x", a(W.xL), "…", a(W.dot), "| Eingang x", a(W.einX), "| Boden am unteren Bildrand z", a(W.bildUnten));
  for (const t of W.teile) console.log(f, ("  " + t.id).padEnd(12), "d", String(a(t.d)).padStart(6), "e", String(a(t.e)).padStart(5), "B", t.B.map(a).join(", ").padEnd(22), t.stehend ? "steht: Scharnier z " + a(t.zb) : "frei");
  console.log(f, "Plakat: x", a(W.x0), "…", a(W.x1), "z", a(W.zMin), "…", a(W.zMax), "Höhe bis", a(W.top), "| Eingang z", a(M.zugang));
  for (const G of M.gruppen) console.log(f, ("Gruppe " + G.p.id + ":").padEnd(22), "Punkt x", a(G.gx), "| Name x", a(G.gx + G.titel.x), "z", a(G.titel.z), "| Satz x", a(G.gx + G.satz.x), "z", a(G.satz.z), "| Breite", a(G.x1 - G.x0));
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), Q = M.Q, K = Q.kamera;
  anordnung(f, M);
  const E = (b, el) => ({ rahmen: { box: box(b), anteil: K.anteil, az: 0, el, maxBreite: K.maxBreite, versatz: K.versatz } });
  // Plakat: Strecke der Breite 2 · hx durch den Blickpunkt, quer zur Blickachse; maxBreite 1 = sie füllt die ganze Bildbreite, Höhe und Bildanteil bleiben außen vor
  const W = M.plakat.kam, mb = W.hx / (W.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]);
  const Ew = { rahmen: { box: [[W.ziel[0] - W.hx, W.ziel[1], W.ziel[2]], [W.ziel[0] + W.hx, W.ziel[1], W.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: Q.el.plakat, maxBreite: +mb.toFixed(6), versatz: [0, 0] } };
  const B = M.boxen, eg = Q.el.gruppe, sekG = EREIGNIS_SEK.gruppe;
  // Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links und etwas von oben quer über das ganze Plakat im Raum; die Box fasst alle Teile, damit keine Schrift angeschnitten wird (kern.js textFactor)
  const PW = M.plakat, VIA = { rahmen: { box: box([[PW.x0 - .5, 0, PW.zMin - .5], [PW.x1 + .5, PW.top + .5, PW.zMax + .5]]), anteil: .62, az: -58, el: 13, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 };
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "band", t: 115, punkt: "band", b: BAU.band, ereignis: EREIGNIS_SEK.plakat, E: Ew, motiv: box(B.band) },
      { name: "agentur", t: 225, punkt: "agentur", b: BAU.agentur, ereignis: sekG, E: E(B.agentur, eg), motiv: box(B.agentur) },
      { name: "unternehmen", t: 335, punkt: "unternehmen", b: BAU.unternehmen, ereignis: sekG, E: E(B.unternehmen, eg), motiv: box(B.unternehmen) },
      { name: "team", t: 445, punkt: "team", b: BAU.team, ereignis: sekG, E: E(B.team, eg), motiv: box(B.team) },
      { name: "ausgang", t: 530, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      // Eintritt: Breitbild über die linke Seite (Zwischenstellung: die Teile stehen weit hintereinander im Raum), dann nach vorn in die Plakatstellung; hochkant bleibt der Bogen
      f === "d" ? { sek: FAHRT_SEK[0], blick: .3, via: VIA, aufbau: [.04, .6, FAHRT_BAU.plakat] } : { sek: FAHRT_SEK[0], blick: .3, bogen: .6, aufbau: [.04, .9, FAHRT_BAU.plakat] },
      { sek: FAHRT_SEK[1], blick: .2, aufbau: [.05, .9, BAU.band + FAHRT_BAU.gruppe] },                 // am Weg entlang zur ersten Gruppe; ihr Name stellt sich auf
      { sek: FAHRT_SEK[2], blick: .2, aufbau: [.05, .9, BAU.agentur + FAHRT_BAU.gruppe] },
      { sek: FAHRT_SEK[3], blick: .2, aufbau: [.05, .9, BAU.unternehmen + FAHRT_BAU.gruppe] },
      { sek: FAHRT_SEK[4], blick: .3 }                                                                  // hinter der letzten Gruppe nach hinten zum Ausgang
    ]
  };
}
export default { szene: "zusammenarbeit", rand: { d: .06, n: .05 }, len: { d: 560, n: 560 }, d: fmt("d"), n: fmt("n") };
