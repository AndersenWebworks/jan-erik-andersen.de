// Haltepunkte der Raumfassung der Szene „gestaltung“ (12.11.2026; Szene gestaltung-raum.js, Muster: neuewebsite-raum.mjs). Die Datei haltepunkte/gestaltung-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs gestaltung --rezept werkzeug/haltepunkte/gestaltung-raum.mjs --aus haltepunkte/gestaltung-raum.js --ohne-register     (im Seitenordner; folge.js wählt die Datei über den Schalter)
// Halte: eingang (Durchflug), staffelei, novum, audi, plakat, ausgang (Durchflug). Szenenlänge 650 (stationen.js), letzter Halt t 590.
// Jeder Inhaltshalt ist ein Plakat im Raum (gestaltung-raum-masse.js, PLAKAT): die Kamera steht frontal (az 0) unter der Kamerahöhe el, so dass die Plakatbreite das Bezugsfenster (FENSTER) bis auf den Rand
// von plakatFit() füllt. Das Rezept gibt die fertige Stellung der Masse weiter (Blickpunkt in der Mitte des Plakats, Abstand L; eine Strecke von 2 · hx am Blickpunkt ist die Plakatbreite): rahmen() bekommt nur diese
// Strecke, maxBreite gleicht das Verhältnis zur Bezugsform von rahmen.mjs aus, so dass der Abstand genau L wird (wie im Muster).
// Fahrten: zum Halt staffelei stehen „Entwurf“ und „Umsetzung“ auf und die drei Drucke der Arbeiten entstehen (aufbau bis FAHRT_BAU.staffelei); zu jedem Werkhalt stellt sich der Titel auf (FAHRT_BAU.werk);
// das Ereignis am Halt blendet den Rest ein (staffelei 2,0 s: „und“ mit dem Rest von Satz 1, dann Satz 2; Werkhalt 1,4 s: Angabe, dann Satz). Fahrten 3,2 / 3,0 / 2,6 / 2,6 / 2,0 s.
import { masse, INSEL, BAU, HALTE, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, FOV } from "../../gestaltung-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
function anordnung(f, M) {
  const a = v => +v.toFixed(2);
  for (const W of M.plakate) {
    const k = W.kam;
    console.log(f, W.name.padEnd(9), "Breite", a(W.fit.breite * 100) + " % des Bezugsfensters, oberste Zeile", a(W.fit.obenPx), "px vom oberen, unterste", a(W.fit.untenPx), "px vom unteren Rand | Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| gx", a(W.gx), "| Punkt x", a(W.gx + W.dot), "| x", a(W.gx + W.x0), "…", a(W.gx + W.x1), "z", a(W.zMin), "…", a(W.zMax));
    for (const t of W.teile) console.log(f, ("  " + t.id).padEnd(13), "d", String(a(t.d)).padStart(6), "e", String(t.e ? a(t.e) : "-").padStart(5), "B", t.B.map(a).join(", ").padEnd(22), t.stehend ? "steht: Scharnier z " + a(t.zb) : t.art);
  }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Eingang x", a(M.einX), "z", a(M.zugang), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), Q = M.Q;
  anordnung(f, M);
  // Plakat: Strecke der Breite 2 · hx durch den Blickpunkt, quer zur Blickachse (waagerecht in x); maxBreite 1 = sie füllt die ganze Bildbreite, Höhe und Bildanteil bleiben außen vor
  const Ew = W => {
    const k = W.kam, mb = k.hx / (k.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]), gx = W.gx;
    return { rahmen: { box: [[gx + k.ziel[0] - k.hx, k.ziel[1], k.ziel[2]], [gx + k.ziel[0] + k.hx, k.ziel[1], k.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: Q.el, maxBreite: +mb.toFixed(6), versatz: [0, 0] } };
  };
  const W0 = M.plakate[0];
  // Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links und etwas von oben quer über das erste Plakat im Raum („Entwurf“ weit hinten, „Umsetzung“ nah, die kleinen Zeilen davor):
  // von der Seite sieht man die Zeilen hintereinander stehen. Die Box fasst alle Teile, damit keine Schrift angeschnitten wird (kern.js textFactor).
  const VIA_D = { rahmen: { box: box([[W0.gx + W0.x0 - .3, 0, W0.zMin - .3], [W0.gx + W0.x1 + .3, W0.top + .3, W0.zMax + .3]]), anteil: .62, az: -58, el: 13, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 };
  const T = [130, 250, 370, 490], B = M.boxen;
  const stops = [{ name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null }];
  HALTE.forEach((nm, i) => stops.push({ name: nm, t: T[i], punkt: nm, b: BAU[nm], ereignis: i ? EREIGNIS_SEK.werk : EREIGNIS_SEK.staffelei, E: Ew(M.plakate[i]), motiv: box(B[nm]) }));
  stops.push({ name: "ausgang", t: 590, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null });
  return {
    stops,
    fahrten: [
      f === "d" ? { sek: FAHRT_SEK[0], blick: .3, via: VIA_D, aufbau: [.04, .6, FAHRT_BAU.staffelei] } : { sek: FAHRT_SEK[0], blick: .3, bogen: .6, aufbau: [.04, .9, FAHRT_BAU.staffelei] },
      { sek: FAHRT_SEK[1], blick: .2, aufbau: [.05, .9, BAU.staffelei + FAHRT_BAU.werk] },             // am Weg entlang zum Cover; „NOVUM“ stellt sich auf
      { sek: FAHRT_SEK[2], blick: .2, aufbau: [.05, .9, BAU.novum + FAHRT_BAU.werk] },                 // zum Motiv; „100“ stellt sich auf
      { sek: FAHRT_SEK[3], blick: .2, aufbau: [.05, .9, BAU.audi + FAHRT_BAU.werk] },                  // zum Plakat; „Take the“ / „Gloves Off“ stellen sich auf
      { sek: FAHRT_SEK[4], blick: .3 }                                                                 // hinter dem letzten Plakat nach hinten zum Ausgang
    ]
  };
}
export default { szene: "gestaltung", rand: { d: .06, n: .05 }, len: { d: 650, n: 650 }, d: fmt("d"), n: fmt("n") };
