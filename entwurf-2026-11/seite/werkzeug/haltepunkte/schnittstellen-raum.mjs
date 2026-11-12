// Haltepunkte der Raumfassung der Szene „schnittstellen“ (zweite Runde, 12.11.2026: die alte Szene schnittstellen.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene schnittstellen-raum.js, Maße schnittstellen-raum-masse.js, altes Rezept schnittstellen.mjs. Die Datei haltepunkte/schnittstellen-raum.js wird ERZEUGT (im Seitenordner):
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["schnittstellen"]}' werkzeug/haltepunkte-bauen.mjs schnittstellen --rezept werkzeug/haltepunkte/schnittstellen-raum.mjs --aus haltepunkte/schnittstellen-raum.js --ohne-register
// Halte, Punkte, t, Bauzustände und Ereignisse wie die alte Szene: eingang (Durchflug), geraete (m1_in), erp (erp), wbg (m2_in), login (login), ausgang (ende).
// Kamera: jeder Inhaltshalt gibt die fertige Stellung der Masse-Datei weiter (Blickpunkt, Abstand, Höhe, frontal az 0; bisher ±16° schräg auf die Falzseiten), weil die freie Schrift
// für genau diese Stellung gerechnet ist. rahmen() bekommt nur eine waagerechte Strecke durch den Blickpunkt, deren Bildbreite den Abstand festlegt (Eh).
// Fahrten wie schnittstellen.mjs; die erste ohne aufbau (das Leporello, das dort in der Fahrt aufstand, entfällt); in der Fahrt wbg → login steht die große Zeile auf (aufbau bis ZEIT.login.fahrt).
import { masse, inselLage, INSEL, BAU, ZEIT, EREIGNIS_SEK, FAHRT_SEK, FOV, NAMEN } from "../../schnittstellen-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
function anordnung(f, M) {
  const a = v => +v.toFixed(2), r = v => Math.round(v), I = inselLage(f, M);
  for (const nm of NAMEN) { const H = M.halte[nm]; console.log(f, (nm + ":").padEnd(9), "Kamera", H.kam.pos.map(a).join(", "), "→", H.kam.ziel.map(a).join(", "), "| el", H.el, "| Satz", H.satz.px, "px, Bild", H.satz.bild.map(r).join(" "), H.gross ? "| große Zeile " + a(H.gross.px) + " px, Bild " + H.gross.bild.map(r).join(" ") : ""); }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| fernste Ecke", a(I.far), "von R", I.R, "| Eingang", I.inn.map(a).join(", "), "| Ausgang", I.out.map(a).join(", "), "| Insel", JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), B = M.boxen, tv = Math.tan(FOV[f] / 2 * Math.PI / 180);
  anordnung(f, M);
  const strecke = (k, hx, el) => ({ rahmen: { box: [[k.ziel[0] - hx, k.ziel[1], k.ziel[2]], [k.ziel[0] + hx, k.ziel[1], k.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el, maxBreite: +(hx / (k.L * tv * RASPEKT[f])).toFixed(6), versatz: [0, 0] } });
  const Eh = nm => { const k = M.halte[nm].kam; return strecke(k, k.hx * .5, k.el); };
  const S = FAHRT_SEK[f];
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "geraete", t: 100, punkt: "m1_in", b: BAU.geraete, ereignis: EREIGNIS_SEK.geraete, E: Eh("geraete"), motiv: box(B.geraete) },
      { name: "erp", t: 190, punkt: "erp", b: BAU.erp, ereignis: EREIGNIS_SEK.erp, E: Eh("erp"), motiv: box(B.erp) },
      { name: "wbg", t: 285, punkt: "m2_in", b: BAU.wbg, ereignis: EREIGNIS_SEK.wbg, E: Eh("wbg"), motiv: box(B.wbg) },
      { name: "login", t: 375, punkt: "login", b: BAU.login, ereignis: EREIGNIS_SEK.login, E: Eh("login"), motiv: box(B.login) },
      { name: "ausgang", t: 465, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: S[0], blick: .4 },                                              // vom Eingang in den Fuß des Website-Bildschirms
      { sek: S[1], blick: .3 },                                              // am Boden und auf dem Brett vor den Geräten entlang zur Buchse der Warenwirtschaft
      { sek: S[2], blick: .3 },                                              // links am Drehteller vorbei in den Fuß des Portals
      { sek: S[3], blick: .2, aufbau: [.25, .85, ZEIT.login.fahrt] },        // hinter dem Drehteller zur Login-Tafel; „Niemand pflegt etwas zweimal.“ steht auf
      { sek: S[4], blick: .3 }                                               // über die rechte Brettkante hinunter zum Ausgang
    ]
  };
}
export default { szene: "schnittstellen", rand: { d: .06, n: .05 }, len: { d: 530, n: 530 }, d: fmt("d"), n: fmt("n") };
