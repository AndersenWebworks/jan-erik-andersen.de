// Haltepunkte der Testfassung „Schrift frei im Raum“ der Szene „neuewebsite“ (Testfassung vom 11.11.2026; Szene neuewebsite-raum.js, Muster: neuewebsite.mjs). Die Datei haltepunkte/neuewebsite-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs neuewebsite --rezept werkzeug/haltepunkte/neuewebsite-raum.mjs --aus haltepunkte/neuewebsite-raum.js     (im Seitenordner; --aus: das Register bleibt unberührt, folge.js wählt die Datei über den Schalter)
// Halte wie die Wandfassung: eingang (Durchflug), wand, onkologie, soundhealing, baeckerei, ausgang (Durchflug); gleiche t (Scrollweg), gleiche Bauzustände b.
// Kamera je Halt frontal (az 0) vor der Gruppe aus Gerät und Schrift (Motiv ganz im Bild, die Schrift im Raum ist die Bildunterschrift). Die Kamerahöhe ist höher als in der Wandfassung (Breitbild 24 bis 28°, hochkant
// 28 bis 30° statt 8 bis 18°): aus flacher Höhe verdeckt jede Schrift den Boden weit dahinter, die Staffel in der Tiefe würde unbezahlbar lang (neuewebsite-raum-masse.js, luecke()). Boxen, Höhen, Bildanteil und Versatz
// stehen in neuewebsite-raum-masse.js (P): eine Änderung wirkt auf Szene und Kamera zugleich. Versatz: die rote Spur vor der Gruppe bleibt über dem ruhigen Rand unten (SZENENBAU.md 9.5 und 10.1).
// Fahrten: vor dem Halt wand baut die Fahrt „Neue Website“ auf (bis FAHRT_BAU.wand), vor jedem Gerät baut die Fahrt Gerüst, Gerät, Bildschirmfoto und Projektnamen (FAHRT_BAU.geraet), das Ereignis am Halt blendet
// Sätze (wand: drei Sätze nacheinander, 2,4 s) bzw. Satz und Adresse (Gerät, 1,2 s) ein. Fahrten 3,2 / 3,0 / 2,6 / 2,6 / 2,0 s (Gruppen stehen weiter auseinander als die Geräte der Wandfassung).
import { masse, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK } from "../../neuewebsite-raum-masse.js";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Generators in die Konsole (x, z der Punkt am Halt gx; Schrift: linke Kante x, Ebene z; Gerät: Mitte x, Scharnier z; alles in Szenenkoordinaten, Weg des Punktes in z 0)
function anordnung(f, M) {
  const a = v => +v.toFixed(2), W = M.wand;
  console.log(f, "Anordnung wand: Punkt x", a(W.gx), "| Titel x", a(W.titel.x), "z", a(W.titel.z), "| Sätze z", W.saetze.map(s => a(s.z)).join(" / "), "x", W.saetze.map(s => a(s.x)).join(" / "), "| Breite", a(W.x1 - W.x0));
  for (const G of M.gruppen) console.log(f, ("Anordnung " + G.p.id + ":").padEnd(26), "Punkt x", a(G.gx), "| Gerät x", a(G.gx + G.dev.x), "z", a(G.dev.z), "| Titel x", a(G.gx + G.titel.x), "z", a(G.titel.z), "| Satz x", a(G.gx + G.satz.x), "z", a(G.satz.z), "| Adresse x", a(G.gx + G.adr.x), "z", a(G.adr.z), "| Breite", a(G.x1 - G.x0));
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), Q = M.Q, K = Q.kamera;
  anordnung(f, M);
  const E = (b, el) => ({ rahmen: { box: box(b), anteil: K.anteil, az: 0, el, maxBreite: K.maxBreite, versatz: K.versatz } });
  const B = M.boxen, ew = Q.el.wand, eg = Q.el.geraet, sekG = EREIGNIS_SEK.geraet;
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: 130, punkt: "wand", b: BAU.wand, ereignis: EREIGNIS_SEK.wand, E: E(B.wand, ew), motiv: box(B.wand) },
      { name: "onkologie", t: 250, punkt: "onkologie", b: BAU.onkologie, ereignis: sekG, E: E(B.onkologie, eg), motiv: box(B.onkologie) },
      { name: "soundhealing", t: 370, punkt: "soundhealing", b: BAU.soundhealing, ereignis: sekG, E: E(B.soundhealing, eg), motiv: box(B.soundhealing) },
      { name: "baeckerei", t: 490, punkt: "baeckerei", b: BAU.baeckerei, ereignis: sekG, E: E(B.baeckerei, eg), motiv: box(B.baeckerei) },
      { name: "ausgang", t: 580, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: FAHRT_SEK[0], blick: .3, bogen: .6, aufbau: [.04, .9, FAHRT_BAU.wand] },                    // Eintritt: vom Fluss auf den Halt wand zu; „Neue Website“ steht dabei auf
      { sek: FAHRT_SEK[1], blick: .2, aufbau: [.05, .9, BAU.wand + FAHRT_BAU.geraet] },                   // am Weg entlang zum Monitor; Gerüst, Monitor, Foto, Projektname bauen sich
      { sek: FAHRT_SEK[2], blick: .2, aufbau: [.05, .9, BAU.onkologie + FAHRT_BAU.geraet] },              // zum Laptop
      { sek: FAHRT_SEK[3], blick: .2, aufbau: [.05, .9, BAU.soundhealing + FAHRT_BAU.geraet] },           // zum Handy
      { sek: FAHRT_SEK[4], blick: .3 }                                                                    // hinter der letzten Gruppe nach hinten zum Ausgang
    ]
  };
}
export default { szene: "neuewebsite", rand: { d: .06, n: .05 }, len: { d: 640, n: 640 }, d: fmt("d"), n: fmt("n") };
