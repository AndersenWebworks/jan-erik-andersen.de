// Haltepunkte der Raumfassung der Szene „migration“ (12.11.2026; Szene migration-raum.js, Muster: neuewebsite-raum.mjs). Die Datei haltepunkte/migration-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs migration --rezept werkzeug/haltepunkte/migration-raum.mjs --aus haltepunkte/migration-raum.js --ohne-register     (im Seitenordner; folge.js wählt die Datei über raum-schalter.js)
// Halte: eingang (Durchflug), satz (Plakat), alt (Röhrenmonitor mit Text), mit (Flug zwischen den Geräten, Text), neu (Flachbildschirm mit Text), ausgang (Durchflug). Scrollweg HALT_T, Bauzustände BAU (migration-raum-masse.js).
// Halt satz: das Rezept gibt die Stellung der Masse weiter (Blickpunkt in der Mitte des Plakats, Abstand L; eine Strecke von 2 · hx am Blickpunkt ist die Plakatbreite), rahmen.mjs rechnet mit der Bezugsform,
// maxBreite gleicht das Verhältnis aus (wie das Muster). Halte alt und neu: Kamera frontal (az 0) vor der Gruppe aus Gerät, Wortpaar und Text; Halt mit (Breitbild): die Box reicht von der linken Kante des
// Röhrenmonitors bis zur rechten des Flachbildschirms, flacher Blick (el mit): der Flug der Stücke ist das Motiv, der Text davor die Bildunterschrift; hochkant nur die Spalte des Halts.
// Fahrten: zum Halt satz steht die Titelzeile auf (bis FAHRT_BAU.satz), dahinter entstehen die Geräte samt Bildern (GERAET_FRUEH); zu alt, mit, neu stellt sich das Wortpaar auf (FAHRT_BAU.geraet); die Ereignisse blenden
// die Texte ein und spielen Katalog (alt, 5,5 s), Flug (mit, 5,5 s) und Suche (neu, 5 s).
import { masse, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, HALT_T, FOV, HALTE } from "../../migration-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
function anordnung(f, M) {
  const a = v => +v.toFixed(2), W = M.wand, k = W.kam;
  console.log(f, "Plakat: Breite", a(W.fit.breite * 100) + " % des Bezugsfensters, oberste Zeile", a(W.fit.obenPx), "px vom oberen, unterste", a(W.fit.untenPx), "px vom unteren Rand | Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| el", W.el, "| Kamerahöhe", a(W.h), "| Linie x", a(W.xL), "…", a(W.dot), "| Eingang x", a(W.einX), "| Boden am unteren Bildrand z", a(W.bildUnten));
  for (const t of W.teile) console.log(f, ("  " + t.id).padEnd(14), "d", String(a(t.d)).padStart(6), "e", String(a(t.e)).padStart(5), "B", t.B.map(a).join(", ").padEnd(22), t.stehend ? "steht: Scharnier z " + a(t.zb) : "frei");
  console.log(f, "Plakat: x", a(W.x0), "…", a(W.x1), "z", a(W.zMin), "…", a(W.zMax), "Höhe bis", a(W.top), "| Eingang z", a(M.zugang));
  for (const G of M.gruppen) console.log(f, ("Gruppe " + G.name + ":").padEnd(14), "Punkt x", a(G.dot), "| Lettern x", a(G.gx + G.titel.x), "z", a(G.titel.z), "| Text x", a(G.gx + G.satz.x), "z", a(G.satz.z), G.dev ? "| Gerät x " + a(G.gx + G.dev.x) + " z " + a(G.dev.z) : "", "| Breite", a(G.x1 - G.x0));
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), Q = M.Q, KA = Q.kamera, KM = Q.kameraMit;
  anordnung(f, M);
  const E = (b, el, Kq) => ({ rahmen: { box: box(b), anteil: Kq.anteil, az: 0, el, maxBreite: Kq.maxBreite, versatz: Kq.versatz } });
  // Plakat: Strecke der Breite 2 · hx durch den Blickpunkt, quer zur Blickachse; maxBreite so, dass der Abstand genau L wird (wie das Muster)
  const W = M.wand.kam, mb = W.hx / (W.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]);
  const Ew = { rahmen: { box: [[W.ziel[0] - W.hx, W.ziel[1], W.ziel[2]], [W.ziel[0] + W.hx, W.ziel[1], W.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: Q.el.plakat, maxBreite: +mb.toFixed(6), versatz: [0, 0] } };
  const B = M.boxen;
  // Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links vorn und etwas von oben quer über das Plakat im Raum (die Teile stehen weit hintereinander); die Box fasst alle Teile, damit keine Schrift angeschnitten wird
  const Wd = M.wand, via = { rahmen: { box: box([[Wd.x0 - .3, 0, Wd.zMin - .3], [Wd.x1 + .3, Wd.top + .3, Wd.zMax + .3]]), anteil: .62, az: -58, el: 13, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 };
  return {
    stops: [
      { name: "eingang", t: HALT_T.eingang, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "satz", t: HALT_T.satz, punkt: "satz", b: BAU.satz, ereignis: EREIGNIS_SEK.satz, E: Ew, motiv: box(B.satz) },
      { name: "alt", t: HALT_T.alt, punkt: "alt", b: BAU.alt, ereignis: EREIGNIS_SEK.alt, E: E(B.alt, Q.el.geraet, KA), motiv: box(B.alt) },
      { name: "mit", t: HALT_T.mit, punkt: "mit", b: BAU.mit, ereignis: EREIGNIS_SEK.mit, E: E(B.mit, Q.el.mit, KM), motiv: box(B.mit) },
      { name: "neu", t: HALT_T.neu, punkt: "neu", b: BAU.neu, ereignis: EREIGNIS_SEK.neu, E: E(B.neu, Q.el.geraet, KA), motiv: box(B.neu) },
      { name: "ausgang", t: HALT_T.ausgang, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      f === "d" ? { sek: FAHRT_SEK[0], blick: .3, via, aufbau: [.04, .6, FAHRT_BAU.satz] } : { sek: FAHRT_SEK[0], blick: .3, bogen: .6, aufbau: [.04, .9, FAHRT_BAU.satz] },
      { sek: FAHRT_SEK[1], blick: .2, aufbau: [.05, .9, BAU.satz + FAHRT_BAU.geraet] },        // zum Röhrenmonitor; das Wortpaar stellt sich auf
      { sek: FAHRT_SEK[2], blick: .2, aufbau: [.05, .9, BAU.alt + FAHRT_BAU.geraet] },         // zwischen die Geräte
      { sek: FAHRT_SEK[3], blick: .2, aufbau: [.05, .9, BAU.mit + FAHRT_BAU.geraet] },         // zum Flachbildschirm
      { sek: FAHRT_SEK[4], blick: .3 }                                                          // hinter der letzten Gruppe nach hinten zum Ausgang
    ]
  };
}
export default { szene: "migration", rand: { d: .06, n: .05 }, len: { d: 580, n: 580 }, d: fmt("d"), n: fmt("n") };
