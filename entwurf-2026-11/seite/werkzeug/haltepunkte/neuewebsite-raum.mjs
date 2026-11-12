// Haltepunkte der Testfassung „Schrift frei im Raum“ der Szene „neuewebsite“ (Testfassung vom 11.11.2026; Szene neuewebsite-raum.js, Muster: neuewebsite.mjs). Die Datei haltepunkte/neuewebsite-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs neuewebsite --rezept werkzeug/haltepunkte/neuewebsite-raum.mjs --aus haltepunkte/neuewebsite-raum.js     (im Seitenordner; --aus: das Register bleibt unberührt, folge.js wählt die Datei über den Schalter)
// Halte wie die Wandfassung: eingang (Durchflug), wand, onkologie, soundhealing, baeckerei, ausgang (Durchflug); gleiche t (Scrollweg), gleiche Bauzustände b.
// Halt wand: Plakat A „Streng“ im Raum (neuewebsite-raum-masse.js, PLAKAT). Die Kamera steht frontal (az 0) unter der Kamerahöhe el wand, so dass die Plakatbreite das Bezugsfenster (FENSTER, 1,845 bzw. Handy) bis auf
// den Rand von plakatFit() füllt: das Rezept gibt die fertige Stellung der Masse weiter (Blickpunkt in der Mitte des Plakats, Abstand L; eine Strecke von 2 · hx am Blickpunkt ist die Plakatbreite). rahmen() bekommt
// dafür nur diese Strecke (keine Höhe, kein Bildanteil); rahmen.mjs rechnet mit der Bezugsform 1,6 bzw. 0,462, maxBreite gleicht das Verhältnis aus (Plakatbreite / Bildbreite der Bezugsform), so dass der Abstand
// genau L wird und die Stellung dieselbe ist wie neuewebsite-raum-masse.js (kam). Die Stellung ist fest: andere Fensterverhältnisse zoomt kern.js am Halt nicht nach (siehe Bericht, Vorschlag fov).
// Halte der Geräte: Kamera je Halt frontal (az 0) vor der Gruppe aus Gerät und Schrift (Motiv ganz im Bild, die Schrift im Raum ist die Bildunterschrift). Die Kamerahöhe ist höher als in der Wandfassung (Breitbild
// 24°, hochkant 28° statt 8 bis 18°): aus flacher Höhe verdeckt jede Schrift den Boden weit dahinter, die Staffel in der Tiefe würde unbezahlbar lang (neuewebsite-raum-masse.js, luecke()). Boxen, Höhen, Bildanteil und Versatz
// stehen in neuewebsite-raum-masse.js (P): eine Änderung wirkt auf Szene und Kamera zugleich. Versatz: die rote Spur vor der Gruppe bleibt über dem ruhigen Rand unten (SZENENBAU.md 9.5 und 10.1).
// Fahrten: vor dem Halt wand baut die Fahrt „Neue“ und „Website“ auf (bis FAHRT_BAU.wand), vor jedem Gerät baut die Fahrt Gerüst, Gerät, Bildschirmfoto und Projektnamen (FAHRT_BAU.geraet), das Ereignis am Halt blendet
// Sätze (wand: drei Sätze nacheinander, 2,4 s) bzw. Satz und Adresse (Gerät, 1,2 s) ein. Fahrten 3,2 / 3,0 / 2,6 / 2,6 / 2,0 s (Gruppen stehen weiter auseinander als die Geräte der Wandfassung).
import { masse, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, FOV } from "../../neuewebsite-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

// Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links und etwas von oben quer über das ganze Plakat im Raum („Neue“ steht bei z ≈ -13, „Website“ bei z ≈ -.9, die kleinen Zeilen bis z ≈ 6,5):
// von der Seite sieht man, dass die Zeilen weit hintereinander stehen und verschieden groß sind. Die Box fasst alle Teile, damit keine Schrift angeschnitten wird (der Kern blendet angeschnittenen Text aus,
// kern.js textFactor; eine Fahrt dicht an den Lettern entlang ließ „Website“ deshalb mitten in der Fahrt verschwinden). x, u: Mitte der Fahrt; v: Tempo dort (1 = mittleres Tempo, kein Halt)
const VIA_D = { rahmen: { box: [[-8.2, 0, -13], [8.4, 4.6, 6.5]], anteil: .62, az: -58, el: 13, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 };
const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Generators in die Konsole (alles in Szenenkoordinaten, Weg des Punktes in z 0). Plakat: je Teil Tiefe d vor der Kamera, Schrifthöhe e (Welteinheiten je em), linker Punkt der Grundlinie B;
// Gruppen: x, z der Punkt am Halt gx; Schrift: linke Kante x, Ebene z; Gerät: Mitte x, Scharnier z.
function anordnung(f, M) {
  const a = v => +v.toFixed(2), W = M.wand, k = W.kam;
  console.log(f, "Plakat: Breite", a(W.fit.breite * 100) + " % des Bezugsfensters, oberste Zeile", a(W.fit.obenPx), "px vom oberen, unterste", a(W.fit.untenPx), "px vom unteren Rand | Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| el", W.el, "| Kamerahöhe", a(W.h), "| Linie x", a(W.xL), "…", a(W.dot), "| Eingang x", a(W.einX), "| Boden am unteren Bildrand z", a(W.bildUnten), "| Fläche geneigt", a(W.ang * 180 / Math.PI) + "°");
  for (const t of W.teile) console.log(f, ("  " + t.id).padEnd(14), "d", String(a(t.d)).padStart(6), "e", String(a(t.e)).padStart(5), "B", t.B.map(a).join(", ").padEnd(22), t.stehend ? "steht: Scharnier z " + a(t.zb) + ", Grundlinie " + a(t.base) + " über dem Boden" : "frei");
  console.log(f, "Plakat: x", a(W.x0), "…", a(W.x1), "z", a(W.zMin), "…", a(W.zMax), "Höhe bis", a(W.top), "| Eingang z", a(M.zugang));
  for (const G of M.gruppen) console.log(f, ("Anordnung " + G.p.id + ":").padEnd(26), "Punkt x", a(G.gx), "| Gerät x", a(G.gx + G.dev.x), "z", a(G.dev.z), "| Titel x", a(G.gx + G.titel.x), "z", a(G.titel.z), "| Satz x", a(G.gx + G.satz.x), "z", a(G.satz.z), "| Adresse x", a(G.gx + G.adr.x), "z", a(G.adr.z), "| Breite", a(G.x1 - G.x0));
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), Q = M.Q, K = Q.kamera;
  anordnung(f, M);
  const E = (b, el) => ({ rahmen: { box: box(b), anteil: K.anteil, az: 0, el, maxBreite: K.maxBreite, versatz: K.versatz } });
  // Plakat: Strecke der Breite 2 · hx durch den Blickpunkt, quer zur Blickachse (waagerecht in x); maxBreite 1 = sie füllt die ganze Bildbreite, Höhe und Bildanteil bleiben außen vor
  const W = M.wand.kam, mb = W.hx / (W.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]);
  const Ew = { rahmen: { box: [[W.ziel[0] - W.hx, W.ziel[1], W.ziel[2]], [W.ziel[0] + W.hx, W.ziel[1], W.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: Q.el.wand, maxBreite: +mb.toFixed(6), versatz: [0, 0] } };
  const B = M.boxen, eg = Q.el.geraet, sekG = EREIGNIS_SEK.geraet;
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: 130, punkt: "wand", b: BAU.wand, ereignis: EREIGNIS_SEK.wand, E: Ew, motiv: box(B.wand) },
      { name: "onkologie", t: 250, punkt: "onkologie", b: BAU.onkologie, ereignis: sekG, E: E(B.onkologie, eg), motiv: box(B.onkologie) },
      { name: "soundhealing", t: 370, punkt: "soundhealing", b: BAU.soundhealing, ereignis: sekG, E: E(B.soundhealing, eg), motiv: box(B.soundhealing) },
      { name: "baeckerei", t: 490, punkt: "baeckerei", b: BAU.baeckerei, ereignis: sekG, E: E(B.baeckerei, eg), motiv: box(B.baeckerei) },
      { name: "ausgang", t: 580, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      // Pacing (13.11.2026): Aufbau bis .9 der Fahrt statt .6 (Breitbild, wie hochkant): Gerüst, Gerät und Foto der drei Geräte (je .05 in b) dauern damit 0,6 s statt 0,4 s, ihr Versatz 0,36 s statt 0,24 s.
      // Eintritt: vom Fluss auf den Halt wand zu; „Neue Website“ steht dabei auf. Breitbild (Erik, 11.11.2026, Test): die Kamera kommt über die linke Seite (Zwischenstellung VIA_D: man sieht die Zeilen
      // weit hintereinander im Raum stehen) und schwenkt dann nach vorn in die Plakatstellung, in der sich alles zum Plakat fügt. Hochkant bleibt der Bogen.
      f === "d" ? { sek: FAHRT_SEK[0], blick: .3, via: VIA_D, aufbau: [.04, .9, FAHRT_BAU.wand] } : { sek: FAHRT_SEK[0], blick: .3, bogen: .6, aufbau: [.04, .9, FAHRT_BAU.wand] },
      { sek: FAHRT_SEK[1], blick: .2, aufbau: [.05, .9, BAU.wand + FAHRT_BAU.geraet] },                   // am Weg entlang zum Monitor; Gerüst, Monitor, Foto, Projektname bauen sich
      { sek: FAHRT_SEK[2], blick: .2, aufbau: [.05, .9, BAU.onkologie + FAHRT_BAU.geraet] },              // zum Laptop
      { sek: FAHRT_SEK[3], blick: .2, aufbau: [.05, .9, BAU.soundhealing + FAHRT_BAU.geraet] },           // zum Handy
      { sek: FAHRT_SEK[4], blick: .3 }                                                                    // hinter der letzten Gruppe nach hinten zum Ausgang
    ]
  };
}
export default { szene: "neuewebsite", rand: { d: .06, n: .05 }, len: { d: 640, n: 640 }, d: fmt("d"), n: fmt("n") };
