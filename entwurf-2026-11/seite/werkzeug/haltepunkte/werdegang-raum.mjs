// Haltepunkte der Raumfassung der Szene „werdegang“ (12.11.2026; Szene werdegang-raum.js, Muster: neuewebsite-raum.mjs). Die Datei haltepunkte/werdegang-raum.js wird ERZEUGT:
//   node werkzeug/haltepunkte-bauen.mjs werdegang --rezept werkzeug/haltepunkte/werdegang-raum.mjs --aus haltepunkte/werdegang-raum.js --ohne-register     (im Seitenordner; folge.js wählt die Datei über den Schalter)
// Halte: eingang (Durchflug), stufe1 … stufe5, oben, (hochkant: felder,) stack, ausgang (Durchflug). Scrollweg T und Bauzustände BAU stehen in werdegang-raum-masse.js (die Szene prüft sie gegen diese Datei).
// Kamera je Halt: frontal (az 0) unter el, so dass das Plakat des Halts das Bezugsfenster (FENSTER) bis auf den Rand von plakatFit() füllt (Breitbild rund zwei Drittel der Bildbreite): das Rezept gibt die
// fertige Stellung der Masse weiter (Blickpunkt in der Tiefe L vor der Kamera; eine Strecke von 2 · hx dort ist die Plakatbreite). rahmen() bekommt nur diese Strecke, maxBreite gleicht die Bezugsform von
// rahmen.mjs aus, so dass der Abstand genau L wird. Die Stellung ist fest (kern.js zoomt am Halt nicht nach).
// Fahrten: eingang → stufe1 baut die ganze Treppe, den Titel und Zahl und Name der ersten Stufe (aufbau bis BAU − EV); jede weitere Fahrt baut Zahl und Name (bzw. Überschrift, Leitzeile) des nächsten Halts;
// das Ereignis am Halt blendet die schwebenden Teile ein (Satz; Text und Felder; Liste). Die Teile des vorigen Halts blenden früh in der Fahrt aus (pr.off in der Szene).
import { masse, INSEL, BAU, ORD, EV, EREIGNIS_SEK, FAHRT_SEK, FOV, T, LEN } from "../../werdegang-raum-masse.js";
import { ASPEKT as RASPEKT } from "../rahmen.mjs";

const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Generators in die Konsole (Szenenkoordinaten; Punkt am Halt stufe k in (0, k · H, zf(k)))
function anordnung(f, M) {
  const a = v => +v.toFixed(2), Tr = M.treppe;
  console.log(f, "Treppe x", a(Tr.X0), "…", a(Tr.X1), "| Stufe H", a(Tr.H), "D", a(Tr.D), "| Plateau bis z", a(Tr.ZB), "| Titel-Scharnier z", a(M.titel.zb), "| Weg vorn z", a(M.zA), "hinten z", a(M.zE), "| Eingang x", a(M.einX), "z", a(M.zugang), "| Ausgang x", a(M.xExit));
  for (const hn of M.halte) {
    const Hh = M.halt[hn], k = Hh.kam;
    console.log(f, hn.padEnd(7), "Punkt", [0, Hh.lage.y, Hh.lage.z].map(a).join(", "), "| Plakat", a(Hh.fit.breite * 100) + " %", "oberste Zeile", a(Hh.fit.obenPx), "px von oben, unterste", a(Hh.fit.untenPx), "px von unten | Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| el", Hh.el);
    for (const t of Hh.teile) console.log(f, ("  " + t.id).padEnd(10), t.stehend ? "steht" : "frei ", "d", String(a(t.d)).padStart(6), "e", String(a(t.e)).padStart(5), "px/em", String(a(Hh.fit.pxEm(t.s))).padStart(6), "Zeilen", t.n, t.stehend ? "Scharnier z " + a(Hh.lage.z + t.zb) : "", t.warn ? "WARNUNG " + t.warn : "");
  }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| Insel R", INSEL.R, JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), O = ORD[f], B = BAU[f], t = T[f];
  anordnung(f, M);
  // Strecke der Breite 2 · hx durch den Blickpunkt, quer zur Blickachse (waagerecht in x); maxBreite so, dass rahmen() genau den Abstand L liefert
  const E = hn => {
    const W = M.halt[hn].kam, mb = W.hx / (W.L * Math.tan(FOV[f] / 2 * Math.PI / 180) * RASPEKT[f]);
    return { rahmen: { box: [[W.ziel[0] - W.hx, W.ziel[1], W.ziel[2]], [W.ziel[0] + W.hx, W.ziel[1], W.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el: M.halt[hn].el, maxBreite: +mb.toFixed(6), versatz: [0, 0] } };
  };
  const sek = hn => hn === "stufe1" ? EREIGNIS_SEK.stufe1 : /^stufe/.test(hn) ? EREIGNIS_SEK.stufe : EREIGNIS_SEK[hn];
  const stops = O.map((hn, j) => {
    if (j === 0) return { name: "eingang", t: t[0], punkt: "eingang", b: B.eingang, ereignis: 0, E: { schiene: {} }, motiv: null };
    if (j === O.length - 1) return { name: "ausgang", t: t[j], punkt: "ende", b: B.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null };
    return { name: hn, t: t[j], punkt: hn, b: B[hn], ereignis: sek(hn), E: E(hn), motiv: box(M.halt[hn].box) };
  });
  const fahrten = O.slice(1).map(hn => {
    if (hn === "ausgang") return { sek: FAHRT_SEK.ausgang, blick: .3 };                                          // über die linke Kante die Seitenwand hinunter zum Ausgang
    const s = hn === "stufe1" ? FAHRT_SEK.eingang : /^stufe/.test(hn) ? FAHRT_SEK.stufe : hn === "oben" ? FAHRT_SEK.oben : FAHRT_SEK.plateau;
    // Fahrt baut bis BAU − EV: erste Fahrt Treppe, Titel, Zahl und Name (ab Uhr .04); danach Zahl und Name des nächsten Halts (ab .05); der Punkt klettert, die Kamera steigt mit
    return { sek: s, blick: hn === "stufe1" ? .3 : .2, aufbau: [hn === "stufe1" ? .04 : .05, .9, +(B[hn] - EV).toFixed(4)] };
  });
  return { stops, fahrten };
}
export default { szene: "werdegang", rand: { d: .06, n: .05 }, len: LEN, d: fmt("d"), n: fmt("n") };
