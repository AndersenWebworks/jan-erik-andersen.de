// Haltepunkte der Raumfassung der Szene „gestaltung“ (Szene 5; zweite Runde, 12.11.2026: die alte Szene staffelei.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene gestaltung-raum.js, Maße gestaltung-raum-masse.js, altes Rezept gestaltung.mjs. Die Datei haltepunkte/gestaltung-raum.js wird ERZEUGT (im Seitenordner):
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["gestaltung"]}' werkzeug/haltepunkte-bauen.mjs gestaltung --rezept werkzeug/haltepunkte/gestaltung-raum.mjs --aus haltepunkte/gestaltung-raum.js --ohne-register
//   (folge.js wählt die Datei über den Schalter raum-schalter.js; das --import schaltet die Raumfassung in Node ein, damit stationen.js die Insel dieser Fassung nimmt)
// Halte, t und Bauzustände wie gestaltung.mjs: eingang (Durchflug, t 0), staffelei (150), novum (260), audi (370), plakat (480), ausgang (600, Durchflug); b aus gestaltung-raum-masse.js (BAU).
// Kamera: jeder Inhaltshalt gibt die fertige Stellung der Masse-Datei weiter (KAM: Abstand, Höhe el, Seite az; Blickpunkt so gerechnet, dass die linke obere Ecke der Tafeln am Bildpunkt
// KAM.ecke steht), weil die freie Schrift für genau diese Stellung gerechnet ist. rahmen() bekommt dazu nur eine waagerechte Strecke durch den Blickpunkt quer zur Blickachse, deren Bildbreite
// den Abstand festlegt.
//   staffelei  näher als bisher (10,4 statt 13,1) und von rechts (az 7 statt −4): links der Tafel die Lesespalte (Korrekturrunde: der Satz steht ganz in ihr), rechts das Fenster mit dem Baum, Wand als Grund
//   novum, audi, plakat  Korrekturrunde: Abstand 10,4 wie staffelei, el 5, Schwenk 7°, 7,5°, 8° (vorher 9,6 und 3° bis 5°: die Tafel verdeckte den linken Fensterrahmen); Blickpunkt links der Tafelmitte
// Fahrten wie gestaltung.mjs; die erste ist im Breitbild länger (4,2 statt 3 s), weil der Weg vom Eingang der großen Insel bis vor die Staffelei rund 31 Einheiten lang ist (aufbau bis .34:
// Staffelei, Wand und Baum stehen auf, „Entwurf“ und „Umsetzung“ erscheinen). Ereignisse staffelei 2,4 s, Werkhalte 1,4 s wie bisher. Szenenlänge 650 wie bisher.
import { masse, inselLage, INSEL, BAU, ZEIT, EREIGNIS_SEK, FAHRT_SEK, FOV, HALTE } from "../../gestaltung-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Werkzeugs in die Konsole (Szenenkoordinaten; Bild = Bildpunkte des Bezugsfensters [x0, y0, x1, y1])
function anordnung(f, M) {
  const a = v => +v.toFixed(2), r = v => Math.round(v), I = inselLage(f, M);
  for (const nm of HALTE) { const H = M.halte[nm]; console.log(f, (nm + ":").padEnd(10), "Kamera", H.kam.pos.map(a).join(", "), "→", H.kam.ziel.map(a).join(", "), "| el", H.kam.el, "az", H.kam.az, "| Tafel Bild", H.tafelBild.map(r).join(" "), "| Schrift Bild", H.bild.map(r).join(" "), "| Fenster", H.fenster.map(r).join(" ")); }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| fernste Ecke", a(I.far), "von R", I.R, "| Eingang", I.inn.map(a).join(", "), "| Ausgang", I.out.map(a).join(", "), "| Insel", JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), B = M.boxen, tv = Math.tan(FOV[f] / 2 * Math.PI / 180);
  anordnung(f, M);
  // Fertige Stellung weitergeben: waagerechte Strecke der halben Breite hx quer zur Blickachse durch den Blickpunkt; sie füllt im Abstand L den Anteil hx / (L · tan(FOV/2) · Seitenverhältnis)
  // der Bildbreite (bei gedrehter Kamera als achsparallele Box ihrer Endpunkte; die Strecke ist kurz, die Box entscheidet über die Breite, nicht über die Tiefe)
  const strecke = k => {
    const hx = .05 * k.L * tv * RASPEKT[f], p = [k.ziel[0] - hx * k.X[0], k.ziel[1], k.ziel[2] - hx * k.X[2]], q = [k.ziel[0] + hx * k.X[0], k.ziel[1], k.ziel[2] + hx * k.X[2]];
    return { rahmen: { box: [[Math.min(p[0], q[0]), k.ziel[1], Math.min(p[2], q[2])], [Math.max(p[0], q[0]), k.ziel[1], Math.max(p[2], q[2])]].map(v => v.map(r3)), anteil: .5, az: k.az, el: k.el, maxBreite: +(hx / (k.L * tv * RASPEKT[f])).toFixed(6), versatz: [0, 0] } };
  };
  const E = nm => strecke(M.halte[nm].kam);
  const S = FAHRT_SEK[f];
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "staffelei", t: 150, punkt: "staffelei", b: BAU.staffelei, ereignis: EREIGNIS_SEK.staffelei, E: E("staffelei"), motiv: box(B.staffelei) },
      { name: "novum", t: 260, punkt: "novum", b: BAU.novum, ereignis: EREIGNIS_SEK.werk, E: E("novum"), motiv: box(B.novum) },
      { name: "audi", t: 370, punkt: "audi", b: BAU.audi, ereignis: EREIGNIS_SEK.werk, E: E("audi"), motiv: box(B.audi) },
      { name: "plakat", t: 480, punkt: "plakat", b: BAU.plakat, ereignis: EREIGNIS_SEK.werk, E: E("plakat"), motiv: box(B.plakat) },
      { name: "ausgang", t: 600, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: S[0], blick: .45, folgen: .15, bogen: .5, aufbau: [.15, .85, ZEIT.aufbauBis] },   // Staffelei, Wand und Baum stehen auf; „Entwurf“, dann „Umsetzung“
      { sek: S[1], blick: .2 },                                                                 // auf der Ablage nach rechts, das Deckblatt klappt im Ereignis
      { sek: S[2], blick: .2 },
      { sek: S[3], blick: .2 },
      { sek: S[4], blick: .3, folgen: .1 }                                                      // rechts hinunter, Zacke, an der Wand vorbei hinaus
    ]
  };
}
export default { szene: "gestaltung", rand: { d: .06, n: .05 }, len: { d: 650, n: 650 }, d: fmt("d"), n: fmt("n") };
