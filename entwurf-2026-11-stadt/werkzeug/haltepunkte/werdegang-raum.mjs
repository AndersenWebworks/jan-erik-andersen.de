// Haltepunkte der Raumfassung der Szene „werdegang“ (zweite Runde, 12.11.2026: die alte Szene werdegang.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene werdegang-raum.js, Maße werdegang-raum-masse.js, altes Rezept werdegang.mjs. Die Datei haltepunkte/werdegang-raum.js wird ERZEUGT (im Seitenordner):
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["werdegang"]}' werkzeug/haltepunkte-bauen.mjs werdegang --rezept werkzeug/haltepunkte/werdegang-raum.mjs --aus haltepunkte/werdegang-raum.js --ohne-register
//   (folge.js wählt die Datei über den Schalter raum-schalter.js; das --import schaltet die Raumfassung in Node ein, damit stationen.js die Insel dieser Fassung nimmt)
// Halte, Scrollweg (T), Bauzustände (BAU), Ereignisse und Fahrten wie die alte Szene: eingang (Durchflug), stufe1 … stufe5, oben (hochkant dazu felder, stack), ausgang (Durchflug).
// Kamera: jeder Inhaltshalt gibt die fertige Stellung der Masse-Datei weiter (frontal az 0, el 16, Blickpunkt und Abstand aus ebene()), weil die freie Schrift für genau diese Stellung
// gerechnet ist. rahmen() bekommt nur eine waagerechte Strecke durch den Blickpunkt, deren Bildbreite den Abstand festlegt (strecke).
//   stufe k  wie die alte Szene frontal unter el 16, aber höher: die Kante der Trittstufe k liegt in der Bildmitte (Zeile 450 statt rund 560), die Tafel steht darüber, die Setzstufe darunter
//   oben     NEU frontal unter el 16 statt senkrecht von oben (el 78): die Seite steht als Tafel über der obersten Stufe; Abstand 15,7 (100 px je Einheit) statt 10,6
// Fahrten wie werdegang.mjs: zur ersten Stufe Aufbau von Lettern und Stufe 1, dann klettert der Punkt; je Stufe Aufbau in der ersten Hälfte, dann Lauf; zur obersten Stufe die Zwischenstellung
// über der ganzen Treppe (Blick zurück auf alle fünf Stationen); hochkant zwei Fahrten zu felder und stack; zum Ausgang über die linke Kante hinunter.
import { masse, INSEL, BAU, EREIGNIS_SEK, FOV, T, LEN, HALTE } from "../../werdegang-raum-masse.js";
import { MASS, NS, zb } from "../../werdegang-mass.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Zwischenstellung der Fahrt stufe5 → oben (aus werdegang.mjs): die ganze Treppe von vorn oben, ohne Halt durchgleiten
const VIA = f => { const { W, H, SH, HZ } = MASS[f]; return { rahmen: { box: [[-W / 2, 0, zb(f)], [W / 2, NS * H + SH, HZ + .05]], anteil: .8, az: f === "d" ? -8 : 0, el: f === "d" ? 40 : 46, maxBreite: .9 }, x: .45, u: .5, v: .3 }; };
// Anordnung beim Lauf des Werkzeugs in die Konsole (Szenenkoordinaten)
function anordnung(f, M) {
  const a = v => +v.toFixed(2);
  for (const hn of M.halte) { const H = M.halt[hn]; console.log(f, (hn + ":").padEnd(8), "Kamera", H.kam.pos.map(a).join(", "), "→", H.kam.ziel.map(a).join(", "), "| el", H.el, "| Tafel s", a(H.sUnten), "…", a(H.sTop), H.typ === "stufe" ? "| Zahl e " + a(H.zahlE) + " bei x " + a(H.xL) + ", Name ab x " + a(H.nameX) : "| x " + a(H.x0) + " … " + a(H.x1) + ", Spalte " + a(H.spW)); }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Marken", JSON.stringify(M.marke), "| Insel", INSEL.R, JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), tv = Math.tan(FOV[f] / 2 * Math.PI / 180), t = T[f], O = HALTE[f];
  anordnung(f, M);
  // Fertige Stellung weitergeben: waagerechte Strecke der halben Breite hx durch den Blickpunkt; sie füllt im Abstand L den Anteil hx / (L · tan(FOV/2) · Seitenverhältnis) der Bildbreite
  const E = hn => { const k = M.halt[hn].kam, hx = k.hx * .5; return { rahmen: { box: [[k.ziel[0] - hx, k.ziel[1], k.ziel[2]], [k.ziel[0] + hx, k.ziel[1], k.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: k.el, maxBreite: +(hx / (k.L * tv * RASPEKT[f])).toFixed(6), versatz: [0, 0] } }; };
  const sek = hn => hn === "stufe1" ? EREIGNIS_SEK.stufe1 : /^stufe/.test(hn) ? EREIGNIS_SEK.stufe : hn === "oben" ? EREIGNIS_SEK.oben[f] : EREIGNIS_SEK[hn];
  const stops = O.map((hn, j) => {
    if (j === 0) return { name: "eingang", t: t[0], punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null };
    if (j === O.length - 1) return { name: "ausgang", t: t[j], punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null };
    return { name: hn, t: t[j], punkt: hn, b: BAU[hn], ereignis: sek(hn), E: E(hn), motiv: box(M.halt[hn].box) };
  });
  const fahrten = [
    // Pacing (13.11.2026, Regel werkzeug/README.md): der Aufbau einer Stufe (Tritt, Setzstufe, Seitenwände) lief in 0,3 s und war nicht zu verfolgen; jetzt Fahrt 3,2 / 2,6 s (vorher 2,5 / 1,8 s), Aufbau bis .72 der Fahrt
    // (Stufe 1 mit den Lettern 2,2 s, Stufen 2 bis 5 je 1,9 s: Tritt 0,75 s, Setzstufe 0,6 s), der Punkt läuft erst danach los (lauf, zug mit).
    { sek: 3.2, aufbau: [.04, .72], lauf: .68, zug: [.68, 1], blick: .35 },                   // Lettern und Stufe 1 stehen auf, der Punkt läuft vor den Lettern nach links und klettert
    ...[2, 3, 4, 5].map(() => ({ sek: 2.6, aufbau: [0, .72], lauf: .7, zug: [.7, 1], blick: .2 })),
    { sek: 3.4, via: VIA(f), blick: .15 },                                                     // hoch über die Treppe (Blick zurück), dann vor die Tafel „Womit ich arbeite“
    ...(f === "n" ? [{ sek: 1.4, blick: .2 }, { sek: 1.4, blick: .2 }] : []),
    { sek: 2.4, blick: .3 }                                                                    // über die linke Kante die Seitenwand hinunter zum Ausgang hinten links
  ];
  return { stops, fahrten };
}
export default { szene: "werdegang", rand: { d: .06, n: .05 }, len: LEN, d: fmt("d"), n: fmt("n") };
