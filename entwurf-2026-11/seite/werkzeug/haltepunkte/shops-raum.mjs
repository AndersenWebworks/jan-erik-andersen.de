// Haltepunkte der Raumfassung der Szene „shops“ (Beleg Gerwing; zweite Runde, 12.11.2026: die alte Szene gerwing.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene shops-raum.js, Maße shops-raum-masse.js, altes Rezept shops.mjs. Die Datei haltepunkte/shops-raum.js wird ERZEUGT (im Seitenordner):
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["shops"]}' werkzeug/haltepunkte-bauen.mjs shops --rezept werkzeug/haltepunkte/shops-raum.mjs --aus haltepunkte/shops-raum.js --ohne-register
//   (folge.js wählt die Datei über den Schalter raum-schalter.js; das --import schaltet die Raumfassung in Node ein, damit stationen.js die Insel dieser Fassung nimmt)
// Halte und Bauzustände wie die alte Szene: eingang (Durchflug), wand, laptop, palette, hallen (Punkt an der Marke „haus“), ausgang (Durchflug); b aus shops-raum-masse.js (BAU).
// Kamera: jeder Inhaltshalt gibt die fertige Stellung der Masse-Datei weiter (Blickpunkt, Abstand, Höhe, frontal az 0), weil die freie Schrift für genau diese Stellung gerechnet ist
// (Plakat: plakat(); Halte laptop, palette, hallen: KAM und TAFEL). rahmen() bekommt dazu nur eine waagerechte Strecke durch den Blickpunkt, deren Bildbreite den Abstand festlegt (Ew, Eh).
//   wand     neu: frontal vor dem Plakat „Fläche“ (bisher frontal vor der Giebelwand)
//   laptop   Stellung der alten Szene
//   palette  wie die alte Szene, aber frontal (bisher 9° von links), Blickpunkt zwischen Lieferschein und Stapel; Korrekturrunde: Breitbild el 28 statt 14 (die Hinterkante des Bogens liegt dann über dem Bild)
//   hallen   wie die alte Szene, Blickpunkt 1,7 nach links und Abstand 13,3 statt 12,39 (links neben dem Haus steht die Spalte aus Zahlenpaar und Satz); Breitbild el 16 statt 9 (13.11.2026: die Hallen im Vordergrund liegen dann unter dem Bild)
// Fahrten: zur Wand stehen Kennzeile, „Pflaster nach“ und „Fläche“ auf (aufbau bis ZEIT.plakat.fahrt; Breitbild über eine Zwischenstellung von links: man sieht die Zeilen hintereinander im Raum
// stehen), das Ereignis (2,0 s) blendet den Satz und „bestellen“ ein. Die übrigen Fahrten wie shops.mjs: zum Halt hallen bauen sich Hallen und Haus in der ersten Hälfte auf, das Tor fährt hoch,
// dann läuft der Punkt los (lauf), die Kamera zieht über die Zwischenstellung vor den Hallen mit. Ereignisse laptop 3 s, palette 2,5 s, hallen 4,5 s wie bisher.
// t: Halt wand bei 130 statt 100 (längerer Weg am Plakat entlang), die folgenden Halte um dieselben 30 vh später; Szenenlänge 650 wie bisher.
import { masse, inselLage, INSEL, BAU, ZEIT, EREIGNIS_SEK, FAHRT_SEK, FOV, NAMEN } from "../../shops-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Zwischenstellung der Fahrt palette → hallen (aus shops.mjs): vor den drei Hallen, etwas von oben
const VIA_HALLEN = {
  d: { rahmen: { box: [[9.3, 0, -2.6], [18, 1.0, -.4]], anteil: .9, az: 0, el: 30, maxBreite: .9 }, x: .5, u: .5, v: 1 },
  n: { rahmen: { box: [[10.4, 0, -1.9], [19.5, 1.2, .35]], anteil: .9, az: 0, el: 34, maxBreite: .9 }, x: .55, u: .5, v: 1 }
};
// Anordnung beim Lauf des Werkzeugs in die Konsole (Szenenkoordinaten; Bild = Bildpunkte des Bezugsfensters [x0, y0, x1, y1])
function anordnung(f, M) {
  const a = v => +v.toFixed(2), r = v => Math.round(v), W = M.wand, I = inselLage(f, M);
  console.log(f, "Plakat:", a(W.fit.breite * 100) + " % des Bezugsfensters | Kamera", W.kam.pos.map(a).join(", "), "→", W.kam.ziel.map(a).join(", "), "| el", W.el, "| Linie x", a(W.xL), "…", a(W.dot), "z", a(W.zLinie), "| x", a(W.x0), "…", a(W.x1), "z", a(W.zMin), "…", a(W.zMax));
  for (const nm of NAMEN) { const H = M.halte[nm]; console.log(f, (nm + ":").padEnd(9), "Kamera", H.kam.pos.map(a).join(", "), "→", H.kam.ziel.map(a).join(", "), "| el", H.el, "| Paar", H.paar ? a(H.paar.px) + " px, Bild " + H.paar.bild.map(r).join(" ") : "–", "| Satz", H.satz.px, "px, Bild", H.satz.bild.map(r).join(" ")); }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| fernste Ecke", a(I.far), "von R", I.R, "| Eingang", I.inn.map(a).join(", "), "| Ausgang", I.out.map(a).join(", "), "| Insel", JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), Wd = M.wand, B = M.boxen, tv = Math.tan(FOV[f] / 2 * Math.PI / 180);
  anordnung(f, M);
  // Fertige Stellung weitergeben: waagerechte Strecke der halben Breite hx durch den Blickpunkt; sie füllt im Abstand L den Anteil hx / (L · tan(FOV/2) · Seitenverhältnis) der Bildbreite
  const strecke = (k, hx, el) => ({ rahmen: { box: [[k.ziel[0] - hx, k.ziel[1], k.ziel[2]], [k.ziel[0] + hx, k.ziel[1], k.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el, maxBreite: +(hx / (k.L * tv * RASPEKT[f])).toFixed(6), versatz: [0, 0] } });
  const Ew = strecke(Wd.kam, Wd.kam.hx, Wd.el);                     // Plakat: die Strecke ist die Plakatbreite
  const Eh = nm => { const k = M.halte[nm].kam; return strecke(k, k.hx * .5, k.el); };   // Halte: die halbe Bildbreite am Blickpunkt
  // Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links und etwas von oben quer über das ganze Plakat; die Box fasst alle Teile (kein Anschnitt, kern.js textFactor)
  const via = { rahmen: { box: box([[Wd.x0 - .5, 0, Wd.zMin - .5], [Wd.x1 + .5, Wd.top + .3, Wd.zMax + .5]]), anteil: .62, az: -58, el: 13, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 };
  const S = FAHRT_SEK[f];
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "anfang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: 130, punkt: "wand", b: BAU.wand, ereignis: EREIGNIS_SEK.wand, E: Ew, motiv: box(B.wand) },
      { name: "laptop", t: 250, punkt: "laptop", b: BAU.laptop, ereignis: EREIGNIS_SEK.laptop, E: Eh("laptop"), motiv: box(B.laptop) },
      { name: "palette", t: 370, punkt: "palette", b: BAU.palette, ereignis: EREIGNIS_SEK.palette, E: Eh("palette"), motiv: box(B.palette) },
      { name: "hallen", t: 530, punkt: "haus", b: BAU.hallen, ereignis: EREIGNIS_SEK.hallen, E: Eh("hallen"), motiv: box(B.hallen) },
      { name: "ausgang", t: 630, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      f === "d" ? { sek: S[0], blick: .3, via, aufbau: [.04, .6, ZEIT.plakat.fahrt] } : { sek: S[0], blick: .3, bogen: .6, aufbau: [.04, .9, ZEIT.plakat.fahrt] },   // der Kopf des Plakats steht auf
      { sek: S[1], blick: .4 },                                                                       // vom Linienende des Plakats auf der Lauflinie zum Laptop
      { sek: S[2], blick: .4 },                                                                       // an Handy und Lieferschein entlang zur Palette
      { sek: S[3], via: VIA_HALLEN[f], aufbau: [0, .42], lauf: .3, zug: [.3, 1], blick: .2 },         // Hallen und Haus bauen sich auf, Tor fährt hoch, dann läuft der Punkt durch die Halle
      { sek: S[4], blick: .3, bogen: 6 }                                                              // vom Haus rechts hinaus
    ]
  };
}
export default { szene: "shops", rand: { d: .06, n: .05 }, len: { d: 650, n: 650 }, d: fmt("d"), n: fmt("n") };
