// Haltepunkte der Raumfassung der Szene „shops“ (Beleg Gerwing; 12.11.2026; Szene shops-raum.js, Maße shops-raum-masse.js; Muster: neuewebsite-raum.mjs). Die Datei haltepunkte/shops-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs shops --rezept werkzeug/haltepunkte/shops-raum.mjs --aus haltepunkte/shops-raum.js --ohne-register     (im Seitenordner; folge.js wählt die Datei über den Schalter raum-schalter.js)
// Halte wie die alte Fassung (gerwing.js): eingang (Durchflug), wand, laptop, palette, hallen, ausgang (Durchflug); Bauzustände b aus shops-raum-masse.js (BAU).
// Halt wand: Plakat „Fläche“ im Raum. Die Kamera steht frontal (az 0) unter el wand so, dass die Plakatbreite das Bezugsfenster (FENSTER, 1440 × 900 bzw. Handy) bis auf den Rand von plakatFit() füllt; das Rezept gibt
// die fertige Stellung der Masse weiter (Blickpunkt in der Plakatmitte, Abstand L; rahmen() bekommt nur die Strecke der Plakatbreite, maxBreite gleicht die Bezugsform von rahmen.mjs aus, wie im Muster).
// Halte der Posten: Kamera frontal vor der Gruppe aus Geräten (bzw. Stapel), Zahlenpaar und Satz; Kamerahöhe el geraet (24° / 28°), Boxen aus shops-raum-masse.js (boxen).
// Fahrten: vor dem Halt wand stehen Kennzeile, „Pflaster nach“ und „Fläche“ auf (FAHRT_BAU.wand), Laptop, Handy und Stapel entstehen dabei schon (GERAET_FRUEH); vor jedem Posten stellt sich das Zahlenpaar auf
// (FAHRT_BAU.geraet); das Ereignis am Halt blendet Leistungssatz und „bestellen“ (wand, 2,0 s) bzw. Notiz und Satz (Posten, 1,2 s) ein.
import { masse, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, FOV, NAMEN } from "../../shops-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
function anordnung(f, M) {
  const a = v => +v.toFixed(2), W = M.wand, k = W.kam;
  console.log(f, "Plakat: Breite", a(W.fit.breite * 100) + " % des Bezugsfensters, oberste Zeile", a(W.fit.obenPx), "px vom oberen, unterste", a(W.fit.untenPx), "px vom unteren Rand | Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| el", W.el, "| Kamerahöhe", a(W.h), "| Linie x", a(W.xL), "…", a(W.dot), "| Eingang x", a(W.einX), "| Boden am unteren Bildrand z", a(W.bildUnten));
  for (const t of W.teile) console.log(f, ("  " + t.id).padEnd(14), "d", String(a(t.d)).padStart(6), "e", String(a(t.e)).padStart(5), "B", t.B.map(a).join(", ").padEnd(22), t.stehend ? "steht: Scharnier z " + a(t.zb) : "frei");
  console.log(f, "Plakat: x", a(W.x0), "…", a(W.x1), "z", a(W.zMin), "…", a(W.zMax), "Höhe bis", a(W.top), "| Eingang z", a(M.zugang));
  for (const G of M.gruppen) console.log(f, ("Anordnung " + G.p.id + ":").padEnd(20), "Punkt x", a(G.gx), "| Geräte z", a(G.dev.z), "Breite", a(G.dev.W), "| Paar x", a(G.gx + G.titel.x), "z", a(G.titel.z), "| Satz z", a(G.satz.z), "| Breite", a(G.x1 - G.x0));
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), Q = M.Q, K = Q.kamera, Wd = M.wand;
  anordnung(f, M);
  const E = (b, el) => ({ rahmen: { box: box(b), anteil: K.anteil, az: 0, el, maxBreite: K.maxBreite, versatz: K.versatz } });
  const W = Wd.kam, mb = W.hx / (W.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]);
  const Ew = { rahmen: { box: [[W.ziel[0] - W.hx, W.ziel[1], W.ziel[2]], [W.ziel[0] + W.hx, W.ziel[1], W.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: Q.el.wand, maxBreite: +mb.toFixed(6), versatz: [0, 0] } };
  // Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links und etwas von oben quer über das ganze Plakat (die Zeilen stehen weit hintereinander); Box fasst alle Teile (kein Anschnitt, kern.js textFactor)
  const via = { rahmen: { box: box([[Wd.x0 - .5, 0, Wd.zMin - .5], [Wd.x1 + .5, Wd.top + .3, Wd.zMax + .5]]), anteil: .62, az: -58, el: 13, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 };
  const B = M.boxen, eg = Q.el.geraet, sekG = EREIGNIS_SEK.geraet, T = [130, 250, 370, 490];
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: T[0], punkt: "wand", b: BAU.wand, ereignis: EREIGNIS_SEK.wand, E: Ew, motiv: box(B.wand) },
      ...NAMEN.map((nm, i) => ({ name: nm, t: T[i + 1], punkt: nm, b: BAU[nm], ereignis: sekG, E: E(B[nm], eg), motiv: box(B[nm]) })),
      { name: "ausgang", t: 580, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      f === "d" ? { sek: FAHRT_SEK[0], blick: .3, via, aufbau: [.04, .6, FAHRT_BAU.wand] } : { sek: FAHRT_SEK[0], blick: .3, bogen: .6, aufbau: [.04, .9, FAHRT_BAU.wand] },
      { sek: FAHRT_SEK[1], blick: .2, aufbau: [.05, .9, BAU.wand + FAHRT_BAU.geraet] },
      { sek: FAHRT_SEK[2], blick: .2, aufbau: [.05, .9, BAU.laptop + FAHRT_BAU.geraet] },
      { sek: FAHRT_SEK[3], blick: .2, aufbau: [.05, .9, BAU.palette + FAHRT_BAU.geraet] },
      { sek: FAHRT_SEK[4], blick: .3 }
    ]
  };
}
export default { szene: "shops", rand: { d: .06, n: .05 }, len: { d: 650, n: 650 }, d: fmt("d"), n: fmt("n") };
