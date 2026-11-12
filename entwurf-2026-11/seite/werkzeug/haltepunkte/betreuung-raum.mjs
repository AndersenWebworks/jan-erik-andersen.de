// Haltepunkte der Raumfassung der Szene „betreuung“ (Szene 6; zweite Runde, 12.11.2026: die alte Szene betreuung.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene betreuung-raum.js, Maße betreuung-raum-masse.js, altes Rezept betreuung.mjs. Die Datei haltepunkte/betreuung-raum.js wird ERZEUGT (im Seitenordner):
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["betreuung"]}' werkzeug/haltepunkte-bauen.mjs betreuung --rezept werkzeug/haltepunkte/betreuung-raum.mjs --aus haltepunkte/betreuung-raum.js --ohne-register
//   (folge.js wählt die Datei über den Schalter raum-schalter.js; das --import schaltet die Raumfassung in Node ein, damit stationen.js die Insel dieser Fassung nimmt)
// Halte und Bauzustände wie die alte Szene: eingang (Durchflug), titel, [update nur hochkant: der Bildschirm im eigenen Halt], uhr, kalender, beleg, ausgang (Durchflug); b aus
// betreuung-raum-masse.js (BAU), Punkt an denselben Marken wie betreuung.mjs (vortitel, monitor_in, uhr_in, kalender_in, beleg, ende).
// Kamera: jeder Inhaltshalt gibt die fertige Stellung der Masse-Datei weiter (Blickpunkt, Abstand, Höhe, frontal az 0), weil die freie Schrift für genau diese Stellung gerechnet ist (KAM).
// rahmen() bekommt dazu nur eine waagerechte Strecke durch den Blickpunkt, deren Bildbreite den Abstand festlegt (Eh). Höhen wie die alte Szene (30°, 12°, 18°, 55°); im Breitbild steht die
// Kamera näher und seitlich versetzt (titel: links die Schrift, rechts der Bildschirm; uhr, kalender: der Nachbar fällt aus dem Bild; beleg: die vier Plätze füllen die Bildmitte).
// Hochkant: die Stellungen der alten Szene, Halt update mit ihrer Rahmung (die ganze Anzeige).
// Fahrten: zum Halt titel bauen sich die Gegenstände auf und die beiden Kopfzeilen stehen aus dem Bogen auf (aufbau bis FAHRT_BAU; bisher endete der Aufbau der Fahrt vor den Lettern),
// das Ereignis (5,6 s statt 7 s) bringt die drei Teilsätze und dann den Bildschirm. Ereignisse uhr 2,6 s, kalender 3 s, beleg 2,8 s wie bisher. Fahrten etwas länger als bisher
// (4,2 · 3,2 · 2,4 · 2,0 · 3,6 s statt 3,2 · 2,6 · 2,4 · 1,8 · 2,4 s): der Anlauf an der Kopflinie entlang ist länger, die Schrift des verlassenen Halts blendet in der Fahrt aus.
// t: Halt titel bei 130 statt 120 (längerer Anlauf), die folgenden Halte im Abstand von 100 wie bisher (hochkant 90); Szenenlänge 560 (hochkant 600) statt 530 (570), steht in INSEL.len.
import { masse, inselLage, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, FOV } from "../../betreuung-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// hochkant Halt „update“: die ganze Anzeige (x −3,6 bis 0, y 1,38 bis 3,63, z −1,6), Rahmung der alten Szene
const UPDATE_N = { rahmen: { box: [[-3.65, 1.3, -1.75], [.05, 3.7, -1.5]], anteil: .8, az: 0, el: 10, maxBreite: .9, versatz: [0, .04] } };
// Anordnung beim Lauf des Werkzeugs in die Konsole (Szenenkoordinaten)
function anordnung(f, M) {
  const a = v => +v.toFixed(2), I = inselLage(f, M);
  for (const nm of ["titel", "uhr", "kalender", "beleg"]) { const H = M.halte[nm]; console.log(f, (nm + ":").padEnd(9), "Kamera", H.kam.pos.map(a).join(", "), "→", H.kam.ziel.map(a).join(", "), "| el", H.el, "| L", H.kam.L); }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| fernste Ecke", a(I.far), "von R", I.R, "| Eingang", I.inn.map(a).join(", "), "| Ausgang", I.out.map(a).join(", "), "| Insel", JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), B = M.boxen, tv = Math.tan(FOV[f] / 2 * Math.PI / 180), b = BAU[f], ES = EREIGNIS_SEK[f], S = FAHRT_SEK[f];
  anordnung(f, M);
  // Fertige Stellung weitergeben: waagerechte Strecke der halben Breite hx durch den Blickpunkt; sie füllt im Abstand L den Anteil hx / (L · tan(FOV/2) · Seitenverhältnis) der Bildbreite
  const strecke = (k, hx, el) => ({ rahmen: { box: [[k.ziel[0] - hx, k.ziel[1], k.ziel[2]], [k.ziel[0] + hx, k.ziel[1], k.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el, maxBreite: +(hx / (k.L * tv * RASPEKT[f])).toFixed(6), versatz: [0, 0] } });
  const Eh = nm => { const k = M.halte[nm].kam; return strecke(k, k.hx * .5, k.el); };   // die halbe Bildbreite am Blickpunkt
  const halt = (name, t, punkt) => ({ name, t, punkt, b: b[name], ereignis: ES[name], E: Eh(name), motiv: box(B[name]) });
  const ein = { name: "eingang", t: 0, punkt: "eingang", b: b.eingang, ereignis: 0, E: { schiene: {} }, motiv: null };
  const aus = t => ({ name: "ausgang", t, punkt: "ende", b: b.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null });
  if (f === "d") return {
    stops: [ein, halt("titel", 130, "vortitel"), halt("uhr", 240, "uhr_in"), halt("kalender", 340, "kalender_in"), halt("beleg", 440, "beleg"), aus(530)],
    fahrten: [
      { sek: S[0], blick: .3, aufbau: [.1, .9, FAHRT_BAU] },   // Gegenstände bauen sich auf, „Betreuung“ und „und Absicherung“ stehen auf; der Punkt läuft an ihrer Bodenlinie entlang
      { sek: S[1], blick: .4, folgen: .1 },                    // Treppe vor den Bildschirm, durch den Fuß, zur Uhr
      { sek: S[2], blick: .4, folgen: .1 },                    // aus der Uhr zum Kalender
      { sek: S[3], blick: .2 },                                // aus dem Kalender vor die Schildchen
      { sek: S[4], blick: .3 }                                 // rechts hinaus
    ]
  };
  return {
    stops: [ein, halt("titel", 100, "vortitel"), { name: "update", t: 190, punkt: "monitor_in", b: b.update, ereignis: ES.update, E: UPDATE_N, motiv: box(B.update) },
      halt("uhr", 280, "uhr_in"), halt("kalender", 370, "kalender_in"), halt("beleg", 460, "beleg"), aus(570)],
    fahrten: [
      { sek: S[0], blick: .3, aufbau: [.1, .9, FAHRT_BAU] },
      { sek: S[1], blick: .3 },
      { sek: S[2], blick: .4, folgen: .1 },
      { sek: S[3], blick: .4, folgen: .1 },
      { sek: S[4], blick: .2 },
      { sek: S[5], blick: .3 }
    ]
  };
}
export default { szene: "betreuung", rand: { d: .06, n: .05 }, len: INSEL.len, d: fmt("d"), n: fmt("n") };
