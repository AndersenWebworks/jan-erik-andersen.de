// Haltepunkte der Raumfassung der Szene „schnittstellen“ (12.11.2026; Szene schnittstellen-raum.js, Muster: neuewebsite-raum.mjs). Die Datei haltepunkte/schnittstellen-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs schnittstellen --rezept werkzeug/haltepunkte/schnittstellen-raum.mjs --aus haltepunkte/schnittstellen-raum.js --ohne-register     (im Seitenordner)
// Halte wie die alte Fassung: eingang (Durchflug), geraete, erp, wbg, login, ausgang (Durchflug); gleiche t (Scrollweg, Szenenlänge 530 in stationen.js), gleiche Bauzustände b.
// Jeder Inhaltshalt ist ein Plakat im Raum (schnittstellen-raum-masse.js, PLAKAT): die Kamera steht frontal (az 0) unter el, so dass die Plakatbreite das Bezugsfenster (FENSTER) bis auf den Rand
// von plakatFit() füllt. Das Rezept gibt die fertige Stellung der Masse weiter (Blickpunkt in der Plakatmitte, Abstand L; eine Strecke von 2 · hx am Blickpunkt ist die Plakatbreite): rahmen()
// bekommt nur diese Strecke, maxBreite gleicht das Verhältnis zur Bezugsform von rahmen.mjs aus, so dass der Abstand genau L wird (wie das Muster, Halt wand).
// Fahrten: vor dem ersten Halt baut die Fahrt Geräte und die großen Wörter des ersten Plakats (bis FAHRT_BAU.erster), vor jedem weiteren Halt die großen Wörter (FAHRT_BAU.weiter), das Ereignis
// am Halt blendet die Zeilen ein. Breitbild: die Kamera kommt über die linke Seite (Zwischenstellung VIA) und schwenkt dann nach vorn in die Plakatstellung.
import { masse, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, FOV, HALTE } from "../../schnittstellen-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Generators in die Konsole (Szenenkoordinaten, Weg des Punktes in z 0)
function anordnung(f, M) {
  const a = v => +v.toFixed(2);
  for (const G of M.plakate) {
    console.log(f, ("Plakat " + G.name + ":").padEnd(16), "Mitte x", a(G.gx), "| Breite", a(G.fit.breite * 100) + " % des Bezugsfensters, oberste Zeile", a(G.fit.obenPx), "px von oben, unterste", a(G.fit.untenPx), "px von unten | Kamera", G.kam.pos.map(a).join(", "), "→", G.kam.ziel.map(a).join(", "), "| Punkt x", a(G.gx + G.dot), "| x", a(G.gx + G.x0), "…", a(G.gx + G.x1), "z", a(G.zMin), "…", a(G.zMax), "Höhe bis", a(G.top));
    for (const t of G.teile) console.log(f, ("  " + t.id).padEnd(12), "d", String(a(t.d)).padStart(6), "e", String(a(t.e)).padStart(5), "B", t.B.map(a).join(", ").padEnd(22), t.stehend ? "steht: Scharnier z " + a(t.zb) : "frei");
    for (const g of G.geraete) console.log(f, ("  [" + g.art + "]").padEnd(12), g.art === "adapter" ? "x " + a(G.gx + g.x0) + " … " + a(G.gx + g.x1) + " auf der Linie" : "Mitte x " + a(G.gx + g.cx) + " z " + a(g.zF) + " Breite " + a(g.W) + " Höhe " + a(g.H));
  }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Eingang x", a(M.einX), "z", a(M.zugang), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f);
  anordnung(f, M);
  // Plakat: Strecke der Breite 2 · hx durch den Blickpunkt, quer zur Blickachse (waagerecht in x); maxBreite 1 = sie füllt die ganze Bildbreite, Höhe und Bildanteil bleiben außen vor
  const Ew = G => {
    const W = G.kam, mb = W.hx / (W.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]);
    return { rahmen: { box: [[G.gx + W.ziel[0] - W.hx, W.ziel[1], W.ziel[2]], [G.gx + W.ziel[0] + W.hx, W.ziel[1], W.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: G.el, maxBreite: +mb.toFixed(6), versatz: [0, 0] } };
  };
  const B = M.boxen, G = Object.fromEntries(M.plakate.map(q => [q.name, q]));
  // Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links vorn und etwas von oben quer über das erste Plakat im Raum (man sieht die Teile hintereinander stehen); die Box fasst alle Teile
  const via = f === "d" ? { rahmen: { box: box([[B.geraete[0][0] - .5, 0, B.geraete[0][2] - .5], [B.geraete[1][0] + .5, B.geraete[1][1], B.geraete[1][2] + .5]]), anteil: .62, az: -55, el: 14, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 } : null;
  const T = { geraete: 100, erp: 200, wbg: 300, login: 400 };
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      ...HALTE.map(n => ({ name: n, t: T[n], punkt: n, b: BAU[n], ereignis: EREIGNIS_SEK[n], E: Ew(G[n]), motiv: box(B[n]) })),
      { name: "ausgang", t: 465, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      f === "d" ? { sek: FAHRT_SEK[0], blick: .3, via, aufbau: [.04, .6, FAHRT_BAU.erster] } : { sek: FAHRT_SEK[0], blick: .3, bogen: .6, aufbau: [.04, .9, FAHRT_BAU.erster] },
      { sek: FAHRT_SEK[1], blick: .2, aufbau: [.05, .9, BAU.geraete + FAHRT_BAU.weiter] },               // am Weg entlang zum Zwischenstück; „Adapter.“ stellt sich auf
      { sek: FAHRT_SEK[2], blick: .2, aufbau: [.05, .9, BAU.erp + FAHRT_BAU.weiter] },                   // durch das Zwischenstück zum Monitor; „Bei WBG Pooling,“
      { sek: FAHRT_SEK[3], blick: .2, aufbau: [.05, .9, BAU.wbg + FAHRT_BAU.weiter] },                   // zum letzten Plakat; „Niemand pflegt etwas zweimal.“ stellt sich auf
      { sek: FAHRT_SEK[4], blick: .3 }                                                                   // hinter dem letzten Plakat nach hinten zum Ausgang
    ]
  };
}
export default { szene: "schnittstellen", rand: { d: .06, n: .05 }, len: { d: 530, n: 530 }, d: fmt("d"), n: fmt("n") };
