// Haltepunkte der Raumfassung der Szene „zusammenarbeit“ (Szene 8; zweite Runde, 12.11.2026: die alte Szene zusammenarbeit.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene zusammenarbeit-raum.js, Maße zusammenarbeit-raum-masse.js, altes Rezept zusammenarbeit.mjs. Die Datei haltepunkte/zusammenarbeit-raum.js wird ERZEUGT (im Seitenordner):
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["zusammenarbeit"]}' werkzeug/haltepunkte-bauen.mjs zusammenarbeit --rezept werkzeug/haltepunkte/zusammenarbeit-raum.mjs --aus haltepunkte/zusammenarbeit-raum.js --ohne-register
//   (folge.js wählt die Datei über den Schalter raum-schalter.js; das --import schaltet die Raumfassung in Node ein, damit stationen.js die Insel dieser Fassung nimmt)
// Halte wie die alte Szene: eingang (Durchflug), band, agentur, unternehmen, team, ausgang (Durchflug); b aus zusammenarbeit-raum-masse.js (BAU: eingang 0 statt .5, die Anfahrt baut bis .5,
// die Ereignisse laufen wie bisher .5 → .6 → .65 → .7 → .75).
// Kamera: jeder Inhaltshalt gibt die fertige Stellung der Masse-Datei weiter (Blickpunkt, Abstand, Höhe, frontal az 0), weil die freie Schrift für genau diese Stellung gerechnet ist (KAM).
// rahmen() bekommt dazu nur eine waagerechte Strecke durch den Blickpunkt, deren Bildbreite den Abstand festlegt (Eh).
//   band       Abstand und Höhe der alten Szene, Blickpunkt 1,93 nach links und 0,35 höher: das Tor steht rechts, links davon die Schriftspalte
//   agentur, unternehmen, team   Stellung der alten Szene am Halt unternehmen, frontal; die Kamera rückt um −0,45 / 0 / 0,45 zur Spalte (bisher Schwenk −4° / 0 / 4°)
// Fahrten: die Anfahrt baut die Insel auf (aufbau bis B_FAHRT; „selbst“ und „geprüft“ stehen auf, die Namen blenden ein), 4,2 s statt 2,5 s (rund 40 Einheiten Weg vom Eingang der großen
// Insel bis ins Tor); die übrigen Fahrten wie zusammenarbeit.mjs. Ereignisse band 3 s, Spalten 1 s wie bisher.
// t: Halt band bei 140 statt 110 (längere Anfahrt), die Spalten bei 240, 330, 420 (Abstände wie bisher), Ausgang 500; Szenenlänge 560 wie bisher.
import { masse, inselLage, INSEL, BAU, B_FAHRT, EREIGNIS_SEK, FAHRT_SEK, T_HALT, LEN, FOV, NAMEN } from "../../zusammenarbeit-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Werkzeugs in die Konsole (Szenenkoordinaten; Bild = Bildpunkte des Bezugsfensters)
function anordnung(f, M) {
  const a = v => +v.toFixed(2), r = v => Math.round(v), B = M.band, I = inselLage(f, M);
  console.log(f, "band:    Kamera", B.kam.pos.map(a).join(", "), "→", B.kam.ziel.map(a).join(", "), "| el", B.el, "| Spalte Bild x", r(B.bild.x0), "…", r(B.bild.x1), "y", r(B.bild.y0), "…", r(B.bild.y1), "| Balkenunterkante y", r(B.bild.yBalken), "| Held", B.teile.selbst.px, "px, Satz", B.teile.satz1.px, "px");
  for (const s of M.spalten) console.log(f, (s.id + ":").padEnd(9), "Kamera", s.kam.pos.map(a).join(", "), "→", s.kam.ziel.map(a).join(", "), "| el", s.el, "| Name", r(s.nameE * s.tafel.ppu), "px, Satz", r(s.satzE * s.tafel.ppu), "px, Bild x", r(s.tafel.bild(s.nameB)[0]), "y", r(s.tafel.bild(s.oben)[1]), "…", r(s.tafel.bild(s.unten)[1]));
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| fernste Ecke", a(I.far), "von R", I.R, "| Eingang", I.inn.map(a).join(", "), "| Ausgang", I.out.map(a).join(", "), "| Insel", JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), B = M.boxen, tv = Math.tan(FOV[f] / 2 * Math.PI / 180), S = FAHRT_SEK[f];
  anordnung(f, M);
  // Fertige Stellung weitergeben: waagerechte Strecke der halben Breite hx durch den Blickpunkt; sie füllt im Abstand L den Anteil hx / (L · tan(FOV/2) · Seitenverhältnis) der Bildbreite
  const strecke = (k, hx, el) => ({ rahmen: { box: [[k.ziel[0] - hx, k.ziel[1], k.ziel[2]], [k.ziel[0] + hx, k.ziel[1], k.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el, maxBreite: +(hx / (k.L * tv * RASPEKT[f])).toFixed(6), versatz: [0, 0] } });
  const Eh = nm => { const k = M.halte[nm].kam; return strecke(k, k.hx * .5, k.el); };
  return {
    stops: [
      { name: "eingang", t: T_HALT.eingang, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "band", t: T_HALT.band, punkt: "band", b: BAU.band, ereignis: EREIGNIS_SEK.band, E: Eh("band"), motiv: box(B.band) },
      ...NAMEN.map(nm => ({ name: nm, t: T_HALT[nm], punkt: nm, b: BAU[nm], ereignis: EREIGNIS_SEK[nm], E: Eh(nm), motiv: box(B[nm]) })),
      { name: "ausgang", t: T_HALT.ausgang, punkt: "ausgang", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: S[0], blick: .5, folgen: .2, aufbau: [.04, .9, B_FAHRT] },   // Anfahrt (Pacing 13.11.2026: Aufbau bis .9 der Fahrt statt .6, Regel werkzeug/README.md): Band, Tor, Tisch bauen sich auf, „selbst“ und „geprüft“ stehen auf
      { sek: S[1], blick: .6, folgen: .3 },                                // durchs Tor, hinauf zur ersten Spalte
      { sek: S[2], blick: .3 },
      { sek: S[3], blick: .3 },
      { sek: S[4], blick: .4 }                                             // hinter der dritten Spalte hinunter und hinaus
    ]
  };
}
export default { szene: "zusammenarbeit", rand: { d: .06, n: .05 }, len: LEN, d: fmt("d"), n: fmt("n") };
