// Haltepunkte der Raumfassung der Szene „betreuung“ (12.11.2026; Szene betreuung-raum.js, Muster: neuewebsite-raum.mjs, Felder erklärt in eroeffnung.mjs). Die Datei haltepunkte/betreuung-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs betreuung --rezept werkzeug/haltepunkte/betreuung-raum.mjs --aus haltepunkte/betreuung-raum.js --ohne-register     (im Seitenordner; folge.js wählt die Datei über raum-schalter.js)
// Halte: eingang (Durchflug), titel (Plakat), [update nur hochkant: der Monitor im eigenen Halt], uhr, kalender, beleg, ausgang (Durchflug). Bauzustände b aus betreuung-raum-masse.js (BAU), eine Quelle für Szene und Rezept.
// Halt titel: Plakat im Raum (betreuung-raum-masse.js, PLAKAT). Die Kamera steht frontal (az 0) unter el titel so, dass die Plakatbreite das Bezugsfenster (FENSTER) bis auf den Rand von plakatFit() füllt:
// das Rezept gibt die fertige Stellung der Masse weiter (Blickpunkt, Abstand L; eine Strecke von 2 · hx am Blickpunkt ist die Plakatbreite); rahmen() bekommt nur diese Strecke, maxBreite gleicht das Verhältnis
// zur Bezugsform von rahmen.mjs aus, so dass der Abstand genau L wird.
// Halte der Gruppen: Kamera frontal (az 0) vor der Gruppe (Motivbox aus der Masse, Zeilen samt Konstrukt und Punkt), Kamerahöhe el gruppe (Breitbild 24°, hochkant 28°: aus flacher Höhe würde die Staffel in der Tiefe
// unbezahlbar lang). Halt update (hochkant): die ganze Anzeige des Monitors, flach von vorn (el 10) wie in der alten Fassung.
// Fahrten: zum Halt titel stehen „Betreuung“ und „und Absicherung“ auf und alle Konstrukte samt Fotos entstehen (aufbau bis FAHRT_BAU.titel); zu jeder Gruppe steht die fette Zeile auf (FAHRT_BAU.gruppe);
// die Ereignisse blenden die übrigen Zeilen ein (Sekunden: EREIGNIS_SEK).
import { masse, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, FOV } from "../../betreuung-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links und etwas von oben quer über das Plakat im Raum (wie im Muster: man sieht die Zeilen weit hintereinander stehen), dann Schwenk nach vorn in die Plakatstellung
function via(M) {
  const T = M.titel, b = [[T.x0 - .5, 0, T.zMin - .5], [T.x1 + .5, T.top + .5, T.zMax + .5]];
  return { rahmen: { box: box(b), anteil: .62, az: -58, el: 13, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 };
}
function anordnung(f, M) {
  const a = v => +v.toFixed(2), W = M.titel, k = W.kam;
  console.log(f, "Plakat: Breite", a(W.fit.breite * 100) + " % des Bezugsfensters, oberste Zeile", a(W.fit.obenPx), "px vom oberen, unterste", a(W.fit.untenPx), "px vom unteren Rand | Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| el", W.el, "| Linie x", a(W.xL), "…", a(W.dot), "| Eingang x", a(W.einX), "z", a(M.zugang));
  for (const t of W.teile) console.log(f, ("  " + t.id).padEnd(8), "d", String(a(t.d)).padStart(6), "e", String(a(t.e)).padStart(5), "B", t.B.map(a).join(", ").padEnd(22), t.stehend ? "steht: Scharnier z " + a(t.zb) : "frei");
  console.log(f, "  Monitor x", a(W.monitor.x), "z", a(W.monitor.z), "W", a(W.monitor.W), "H", a(W.monitor.H));
  for (const G of M.gruppen) console.log(f, ("Gruppe " + G.name).padEnd(16), "Punkt x", a(G.gx), "| Box", JSON.stringify(M.boxen[G.name].map(p => p.map(a))), "| Zeilen z", G.zeilen.map(t => a(t.z)).join(", "));
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), Q = M.Q, K = Q.kamera, B = BAU[f], FB = FAHRT_BAU, S = FAHRT_SEK[f];
  anordnung(f, M);
  const E = (b, el) => ({ rahmen: { box: box(b), anteil: K.anteil, az: 0, el, maxBreite: K.maxBreite, versatz: K.versatz } });
  const W = M.titel.kam, mb = W.hx / (W.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]);
  const Et = { rahmen: { box: [[W.ziel[0] - W.hx, W.ziel[1], W.ziel[2]], [W.ziel[0] + W.hx, W.ziel[1], W.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: Q.el.titel, maxBreite: +mb.toFixed(6), versatz: [0, 0] } };
  const X = M.boxen, eg = Q.el.gruppe;
  const stops = [{ name: "eingang", t: 0, punkt: "eingang", b: B.eingang, ereignis: 0, E: { schiene: {} }, motiv: null }];
  const fahrten = [];
  if (f === "d") {
    stops.push({ name: "titel", t: 120, punkt: "titel", b: B.titel, ereignis: EREIGNIS_SEK.titel.d, E: Et, motiv: box(X.titel) });
    fahrten.push({ sek: S[0], blick: .3, via: via(M), aufbau: [.04, .6, FB.titel.d] });
    stops.push({ name: "uhr", t: 230, punkt: "uhr", b: B.uhr, ereignis: EREIGNIS_SEK.uhr, E: E(X.uhr, eg), motiv: box(X.uhr) }); fahrten.push({ sek: S[1], blick: .2, aufbau: [.05, .9, B.titel + FB.gruppe] });
    stops.push({ name: "kalender", t: 340, punkt: "kalender", b: B.kalender, ereignis: EREIGNIS_SEK.kalender, E: E(X.kalender, eg), motiv: box(X.kalender) }); fahrten.push({ sek: S[2], blick: .2, aufbau: [.05, .9, B.uhr + FB.gruppe] });
    stops.push({ name: "beleg", t: 450, punkt: "beleg", b: B.beleg, ereignis: EREIGNIS_SEK.beleg, E: E(X.beleg, eg), motiv: box(X.beleg) }); fahrten.push({ sek: S[3], blick: .2, aufbau: [.05, .9, B.kalender + FB.gruppe] });
    stops.push({ name: "ausgang", t: 530, punkt: "ende", b: B.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }); fahrten.push({ sek: S[4], blick: .3 });
  } else {
    stops.push({ name: "titel", t: 100, punkt: "titel", b: B.titel, ereignis: EREIGNIS_SEK.titel.n, E: Et, motiv: box(X.titel) });
    fahrten.push({ sek: S[0], blick: .3, bogen: .6, aufbau: [.04, .9, FB.titel.n] });
    // Monitor flach von vorn, die ganze Anzeige im Bild (Schild und Fehlersatz mindestens 15 px)
    stops.push({ name: "update", t: 190, punkt: "update", b: B.update, ereignis: EREIGNIS_SEK.update, E: { rahmen: { box: box(X.update), anteil: .8, az: 0, el: Q.el.update, maxBreite: .9, versatz: [0, .04] } }, motiv: box(X.update) }); fahrten.push({ sek: S[1], blick: .3 });
    stops.push({ name: "uhr", t: 285, punkt: "uhr", b: B.uhr, ereignis: EREIGNIS_SEK.uhr, E: E(X.uhr, eg), motiv: box(X.uhr) }); fahrten.push({ sek: S[2], blick: .2, aufbau: [.05, .9, B.update + FB.gruppe] });
    stops.push({ name: "kalender", t: 380, punkt: "kalender", b: B.kalender, ereignis: EREIGNIS_SEK.kalender, E: E(X.kalender, eg), motiv: box(X.kalender) }); fahrten.push({ sek: S[3], blick: .2, aufbau: [.05, .9, B.uhr + FB.gruppe] });
    stops.push({ name: "beleg", t: 475, punkt: "beleg", b: B.beleg, ereignis: EREIGNIS_SEK.beleg, E: E(X.beleg, eg), motiv: box(X.beleg) }); fahrten.push({ sek: S[4], blick: .2, aufbau: [.05, .9, B.kalender + FB.gruppe] });
    stops.push({ name: "ausgang", t: 560, punkt: "ende", b: B.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }); fahrten.push({ sek: S[5], blick: .3 });
  }
  return { stops, fahrten };
}
export default { szene: "betreuung", rand: { d: .06, n: .05 }, len: { d: 530, n: 570 }, d: fmt("d"), n: fmt("n") };
