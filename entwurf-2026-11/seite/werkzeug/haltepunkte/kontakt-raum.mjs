// Haltepunkte der Raumfassung der Szene „kontakt“ (12.11.2026; Szene kontakt-raum.js, Muster: neuewebsite-raum.mjs, alte Fassung: kontakt.mjs). Die Datei haltepunkte/kontakt-raum.js wird ERZEUGT:
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["kontakt"]}' werkzeug/haltepunkte-bauen.mjs kontakt --rezept werkzeug/haltepunkte/kontakt-raum.mjs --aus haltepunkte/kontakt-raum.js --ohne-register
//   (im Seitenordner; folge.js wählt die Datei über den Schalter. Das --import schaltet die Raumfassung in Node ein (raum-schalter.js liest window.RAUM_SZENEN), damit stationen.js die Szenenlänge aus
//   INSEL.len dieser Fassung nimmt (Breitbild 510 vh); ohne das meldet das Werkzeug die alte Länge 360 als Abweichung, schreibt die Datei aber trotzdem.)
// Halte: eingang (Durchflug, Stellung der Schiene: der Punkt kommt aus dem Fluss der Szene 8 ohne Sprung), kontakt (Plakat „Schreiben Sie mir, worum es geht“, der Punkt als Schlusspunkt hinter „geht“;
// Ereignis 1,6 s: der Satz blendet ein), links (Plakat der Kontaktwege; Ereignis 1,6 s: Werte und Ort blenden ein, die Werte sind Links), kreis (Schluss der Seite, SZENENBAU 10.1 „Schluss und Schleife“:
// Stellung des Halts „start“ der Eröffnung (E.szene, kern.js haltPose), der Punkt läuft über die Rückfahrt (kontakt-raum.js heimWeg) zum Namen; Ereignis 1,5 s: die Linie läuft in den Punkt zurück,
// die Eröffnung steht wie im Startbild (kern.js bRueck, BZ_VOR); danach die Schleife).
// Plakate: Kamera frontal (az 0) unter el, so dass die Plakatbreite das Bezugsfenster (FENSTER, 1,845 bzw. Handy) bis auf den Rand von plakatFit() füllt: das Rezept gibt die fertige Stellung der Masse
// weiter (Blickpunkt in der Plakatmitte, Abstand L; eine Strecke von 2 · hx am Blickpunkt ist die Plakatbreite), rahmen() bekommt nur diese Strecke, maxBreite gleicht die Bezugsform aus (wie das Muster).
// Fahrten: zum Halt kontakt stehen Anrede und „worum es geht“ auf (bis FAHRT_BAU.kontakt), Breitbild über eine Zwischenstellung von links (VIA: man sieht die Zeilen hintereinander im Raum stehen);
// zum Halt links stehen die drei Arten auf (FAHRT_BAU.links); zum Schluss die Rückfahrt (HEIM_SEK unten: 9,6 s Breitbild, 2,4 s hochkant; blick/folgen/bogen wie die alte Fassung). t von eingang,
// kontakt, links wie die alte Fassung; kreis liegt am Ende der Szene, t = LEN (kontakt-raum-masse.js: Breitbild 510 vh, hochkant 360 vh; T.kreis dort ist der alte Wert und wird hier nicht mehr gelesen).
import { masse, INSEL, BAU, FAHRT_BAU, EREIGNIS_SEK, FAHRT_SEK, FOV, T, LEN } from "../../kontakt-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

// Schluss: Stellung und Motiv stehen in der Eröffnung (Koordinaten der Szene eroeffnung; Motiv wie Halt „start“ in haltepunkte/eroeffnung.mjs: Startbild, nur die Wortmarke; aus kontakt.mjs übernommen)
const NAME = { d: [[-3.73, 1.01, 7.85], [3.73, 2.32, 7.95]], n: [[-2.15, 1.6, 11.4], [2.18, 4.14, 12.55]] };
// Dauer der Rückfahrt links → kreis (12.11.2026; vorher 5 s aus der alten Fassung für rund 30 Einheiten Tron-Weg). Seit dem Rückflug (kontakt-raum.js heimWeg) ist der Weg: links → ausgang (Tron,
// 20,0 / hochkant 32,5) plus Rückweg zur Eröffnung: Breitbild mit Blatt der Flug des Papierfliegers (218,0; flache Schleife ohne Blatt S-Bogen 30,6), hochkant S-Bogen am Boden (25,6); zusammen 238
// (Blatt), 51 (flach) und 58 (hochkant) Einheiten, nachgerechnet mit heimWeg in Node (Lage der Inseln wie kern.js layoutOf aus SCHLEIFE, Matrizen wie setXf; Flug 210,7 wie im Commit 5aad989).
// Tempo wie die Überflüge zwischen den Szenen (SZENENBAU 10.1, kern.js ueberflug): auf der Schiene TR_SCHIENE 90 vh/s · DOT_V 0,17 Einheiten/vh = 15,3 Einheiten/s, mit TR_K 0,62 gestaucht
// 24,7 Einheiten/s; so schnell fliegt der Punkt überall sonst von Insel zu Insel. Breitbild: 238 / 24,7 = 9,6 s (der Deckel TR_MAX 4,2 s gilt den Überflügen, hier hieße er 57 Einheiten/s, mehr als
// das Doppelte jedes Flugs der Seite; die flache Schleife läuft mit derselben Zahl 51 Einheiten in 9,6 s, also im Tempo der Fahrten in der Szene, rund 5 Einheiten/s wie kontakt → links).
// Hochkant: 58 / 24,7 = 2,35 s, auf den Boden der Überflüge TR_MIN 2,4 s gehoben. Das Ereignis des Halts kreis (EREIGNIS_SEK.kreis 1,5 s, Ausklang mindestens rund 1 s) bleibt.
const HEIM_SEK = { d: 9.6, n: 2.4 };
const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Generators in die Konsole (Szenenkoordinaten, Weg des Punktes in z 0): je Plakat Kamera, Linie, Teile (Tiefe d, Schrifthöhe e, linker Punkt der Grundlinie B)
function anordnung(f, M) {
  const a = v => +v.toFixed(2);
  for (const G of [M.kontakt, M.links]) {
    const k = G.kam;
    console.log(f, G.name + ":", "Plakat", a(G.fit.breite * 100) + " % des Bezugsfensters, oberste Zeile", a(G.fit.obenPx), "px von oben, unterste", a(G.fit.untenPx), "px von unten | Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| el", G.el, "| Höhe", a(G.h), "| Punkt x", a(G.dot), "| Eingang x", a(G.einX), "| Boden am unteren Bildrand z", a(G.bildUnten));
    for (const t of G.teile) console.log(f, ("  " + t.id).padEnd(10), "d", String(a(t.d)).padStart(6), "e", String(a(t.e)).padStart(5), "B", t.B.map(a).join(", ").padEnd(22), t.stehend ? "steht: Scharnier z " + a(t.zb) + ", Grundlinie " + a(t.base) + " darüber" : "frei");
    console.log(f, "  x", a(G.x0), "…", a(G.x1), "z", a(G.zMin), "…", a(G.zMax), "Höhe bis", a(G.top));
  }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Eingang z", a(M.zugang), "| Ausgang-Flucht x", a(M.xExit), "| Insel", JSON.stringify(INSEL.R), JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f);
  anordnung(f, M);
  // Plakat: Strecke der Breite 2 · hx durch den Blickpunkt, quer zur Blickachse (waagerecht in x); maxBreite 1 = sie füllt die ganze Bildbreite, Höhe und Bildanteil bleiben außen vor
  const Ew = G => { const W = G.kam, mb = W.hx / (W.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]); return { rahmen: { box: [[W.ziel[0] - W.hx, W.ziel[1], W.ziel[2]], [W.ziel[0] + W.hx, W.ziel[1], W.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: G.el, maxBreite: +mb.toFixed(6), versatz: [0, 0] } }; };
  // Zwischenstellung der Eintrittsfahrt (Breitbild): Blick von links und etwas von oben quer über das erste Plakat (Anrede weit hinten, Lettern an der Linie, Satz vorn); die Box fasst alle Teile, damit
  // keine Schrift angeschnitten wird (kern.js textFactor blendet angeschnittenen Text aus). x, u: Mitte der Fahrt; v: Tempo dort (1 = mittleres Tempo, kein Halt)
  const G1 = M.kontakt, via = { rahmen: { box: [[G1.x0 - .3, 0, G1.zMin - .3], [G1.x1 + .3, G1.top + .4, G1.zMax + .3]], anteil: .62, az: -58, el: 13, maxBreite: .86, versatz: [0, 0] }, x: .5, u: .5, v: .9 };
  const B = M.boxen;
  return {
    stops: [
      { name: "eingang", t: T.eingang, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "kontakt", t: T.kontakt, punkt: "kontakt", b: BAU.kontakt, ereignis: EREIGNIS_SEK.kontakt, E: Ew(M.kontakt), motiv: box(B.kontakt) },
      { name: "links", t: T.links, punkt: "links", b: BAU.links, ereignis: EREIGNIS_SEK.links, E: Ew(M.links), motiv: box(B.links) },
      { name: "kreis", t: LEN[f], punkt: "ende", b: BAU.kreis, ereignis: EREIGNIS_SEK.kreis, ...(f === "d" ? { rand: .05 } : {}), E: { szene: "eroeffnung", halt: "start" }, motiv: NAME[f] }
    ],
    fahrten: [
      f === "d" ? { sek: FAHRT_SEK[0], blick: .3, via, aufbau: [.04, .6, FAHRT_BAU.kontakt] } : { sek: FAHRT_SEK[0], blick: .3, bogen: .6, aufbau: [.04, .9, FAHRT_BAU.kontakt] },
      { sek: FAHRT_SEK[1], blick: .2, aufbau: [.05, .9, BAU.kontakt + FAHRT_BAU.links] },           // am Weg entlang zu den Kontaktwegen; die Arten stehen auf
      { sek: HEIM_SEK[f], blick: .55, folgen: .35, bogen: 18, kamera: [0, 1] }                      // Rückfahrt zum Namen (Dauer: HEIM_SEK oben), Kamera endet im Startbild
    ]
  };
}
export default { szene: "kontakt", rand: { d: .06, n: .05 }, len: LEN, d: fmt("d"), n: fmt("n") };
