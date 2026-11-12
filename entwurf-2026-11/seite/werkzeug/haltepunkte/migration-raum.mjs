// Haltepunkte der Raumfassung der Szene „migration“ (zweite Runde, 12.11.2026: die alte Szene migration.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene migration-raum.js, Maße migration-raum-masse.js, altes Rezept migration.mjs. Die Datei haltepunkte/migration-raum.js wird ERZEUGT (im Seitenordner):
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["migration"]}' werkzeug/haltepunkte-bauen.mjs migration --rezept werkzeug/haltepunkte/migration-raum.mjs --aus haltepunkte/migration-raum.js --ohne-register
//   (folge.js wählt die Datei über den Schalter raum-schalter.js; das --import schaltet die Raumfassung in Node ein, damit stationen.js die Insel dieser Fassung nimmt)
// Halte und Bauzustände wie die alte Szene: satz (.12), alt (.30), mit (.62), neu (1); neu dazu eingang und ausgang als Durchflüge (bisher stand der Punkt am Halt satz im Eingang der Insel
// und lief nach dem Halt neu ohne Halt hinaus). Punkt: satz an der Marke „satz“ (rechtes Ende der Überschrift auf der Lauflinie), alt „alt_in“, mit und neu „mit_in“ wie bisher.
// Kamera: jeder Inhaltshalt gibt die fertige Stellung der Masse-Datei weiter (Blickpunkt, Abstand, Höhe, frontal az 0), weil die freie Schrift für genau diese Stellung gerechnet ist (KAM, BLOCK).
// rahmen() bekommt dazu nur eine waagerechte Strecke durch den Blickpunkt, deren Bildbreite den Abstand festlegt (strecke). Höhen wie migration.mjs (Breitbild satz 30°, alt 12°, mit 18°, neu 28°);
// Blickpunkte und Abstände für die Spalte neben dem Gerät verschoben (migration-raum-masse.js, Kommentar zu KAM).
// Fahrten: zum Halt satz stellt sich die Überschrift auf (aufbau bis ZEIT.satz.fahrt), das Ereignis (1,6 s) blendet den Leistungssatz ein. Ereignisse alt 6,5 s, mit 6 s, neu 6 s wie bisher;
// Fahrten 3,0 (am Plakat entlang zum Röhrenmonitor) / 2,4 / 2,2 s (bisher 2,4 / 2,2 / 2,0), Ein- und Ausfahrt 4,2 und 3,2 s.
import { masse, inselLage, INSEL, BAU, ZEIT, EREIGNIS_SEK, FAHRT_SEK, HALT_T, LEN, FOV, HALTE } from "../../migration-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Werkzeugs in die Konsole (Szenenkoordinaten; Bild = Bildpunkte des Bezugsfensters [x0, y0, x1, y1])
function anordnung(f, M) {
  const a = v => +v.toFixed(2), r = v => Math.round(v), I = inselLage(f, M);
  for (const nm of HALTE) { const H = M.halte[nm]; console.log(f, (nm + ":").padEnd(6), "Kamera", H.kam.pos.map(a).join(", "), "→", H.kam.ziel.map(a).join(", "), "| L", H.kam.L, "el", H.el, "| Kopf", a(H.kopf.px), "px, Bild", H.kopf.bild.map(r).join(" "), "| Text", H.satz.px, "px, Bild", H.satz.bild.map(r).join(" ")); }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| fernste Ecke", a(I.far), "von R", I.R, "| Eingang", I.inn.map(a).join(", "), "| Ausgang", I.out.map(a).join(", "), "| Insel", JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), B = M.boxen, tv = Math.tan(FOV[f] / 2 * Math.PI / 180), S = FAHRT_SEK[f];
  anordnung(f, M);
  // Fertige Stellung weitergeben: waagerechte Strecke der halben Breite hx durch den Blickpunkt; sie füllt im Abstand L den Anteil hx / (L · tan(FOV/2) · Seitenverhältnis) der Bildbreite
  const strecke = (k, hx, el) => ({ rahmen: { box: [[k.ziel[0] - hx, k.ziel[1], k.ziel[2]], [k.ziel[0] + hx, k.ziel[1], k.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el, maxBreite: +(hx / (k.L * tv * RASPEKT[f])).toFixed(6), versatz: [0, 0] } });
  const Eh = nm => { const k = M.halte[nm].kam; return strecke(k, k.hx * .5, k.el); };   // die halbe Bildbreite am Blickpunkt
  return {
    stops: [
      { name: "eingang", t: HALT_T.eingang, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "satz", t: HALT_T.satz, punkt: "satz", b: BAU.satz, ereignis: EREIGNIS_SEK.satz, E: Eh("satz"), motiv: box(B.satz) },
      { name: "alt", t: HALT_T.alt, punkt: "alt_in", b: BAU.alt, ereignis: EREIGNIS_SEK.alt, E: Eh("alt"), motiv: box(B.alt) },
      { name: "mit", t: HALT_T.mit, punkt: "mit_in", b: BAU.mit, ereignis: EREIGNIS_SEK.mit, E: Eh("mit"), motiv: box(B.mit) },
      { name: "neu", t: HALT_T.neu, punkt: "mit_in", b: BAU.neu, ereignis: EREIGNIS_SEK.neu, E: Eh("neu"), motiv: box(B.neu) },
      { name: "ausgang", t: HALT_T.ausgang, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: S[0], blick: .3, aufbau: [.04, .9, ZEIT.satz.fahrt] },      // vom Eingang auf die Lauflinie und unter dem Plakat her; die Überschrift stellt sich auf
      { sek: S[1], blick: .3 },                                          // auf der Lauflinie zum Stecker des Röhrenmonitors
      { sek: S[2], blick: .25 },                                         // rechts aus dem Gehäuse, am liegenden Schirm vorbei in den Fuß des Flachbildschirms
      { sek: S[3] },                                                     // der Punkt bleibt im Fuß, nur die Kamera fährt
      { sek: S[4], blick: .3 }                                           // Datenimpuls aus dem Fuß, Treppe, Ausgang
    ]
  };
}
export default { szene: "migration", rand: { d: .06, n: .05 }, len: LEN, d: fmt("d"), n: fmt("n") };
