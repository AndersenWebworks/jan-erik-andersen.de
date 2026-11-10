// Haltepunkte der Szene „werdegang“ (Szene 7; Muster werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt). Bauen: node werkzeug/haltepunkte-bauen.mjs werdegang
// Maße kommen aus werdegang-mass.js (dieselben Zahlen baut das Szenenmodul), darum stehen die Motivboxen immer dort, wo Setzstufen, Zeichen und Seiten stehen.
//
// Halte: eingang (t 0, Stellung der Schiene, Durchflug: der Punkt kommt aus der Betreuung im Eingang der Insel an), stufe1 … stufe5 (je eine Setzstufe, Kamera frontal davor),
// oben („Womit ich arbeite“ auf der obersten Trittfläche, Kamera senkrecht darüber wie auf ein Blatt; hochkant drei Halte oben, felder, stack), ausgang (Stellung der Schiene, Durchflug zu Szene 8).
// Kamera (Erik, 10.11.2026: angenehmer zu lesen, andere Winkel): an den Setzstufen frontal (az 0, el 16 bzw. 18), Setzstufe und Zeichen ganz im Bild; im Breitbild dazu die vorige Setzstufe
// mit ihrem Text unten im Bild (Motivbox reicht eine Stufe tiefer), bei Stufe 1 die Lettern davor. Auf der Fahrt zur obersten Stufe eine Zwischenstellung (via) hoch über der ganzen Treppe:
// ein Blick zurück auf alle fünf Stationen, dann kippt die Kamera senkrecht auf die Trittfläche (el 78 bzw. 80).
// Fahrt zu stufe k: im ersten Teil hebt sich die Stufe (aufbau, Bauzustand b von der vorigen Ruhe auf p0(k) + S, werdegang.js), danach klettert der Punkt (lauf); die Kamera steigt mit.
// Ereignis bei Ankunft (s): Eyebrow, Stationsname und Satz drucken sich auf die Setzstufe, das Zeichen steht auf; auf der Trittfläche die Seite Zeile für Zeile.
import { MASS, NS, zf, zb, SEITEN } from "../../werdegang-mass.js";
const M = MASS, B = k => +(.1 + k * .17).toFixed(2);                       // Ruhe nach Stufe k (werdegang.js: B0 .1, S .17)
// Stufe k: Setzstufe mit Text, Zeichen auf der Trittstufe dahinter (Höhe SH, Tiefe SD); Breitbild ab Stufe 2 mit der Setzstufe darunter (ihr Text steht unten im Bild), Stufe 1 mit den Lettern davor
const STUFE = (m, k) => { const { W, H, SH, SD, HZ } = M[m], vor = m === "d" && k > 1; return [[-W / 2, (vor ? k - 2 : k - 1) * H, zf(m, k) - SD], [W / 2, k * H + SH, k === 1 ? HZ + .05 : vor ? zf(m, k - 1) + .02 : zf(m, k)]]; };
// Seiten auf der obersten Trittfläche (werdegang-mass.js SEITEN): Breitbild die ganze Seite mit dem Zeichen der Stufe 5 vorn rechts; hochkant je Halt eine Seite (oben mit dem Zeichen davor)
const SEITE = (m, halt, mitZeichen) => { const { W, H, SH } = M[m], s = SEITEN[m][halt]; return [[-W / 2, NS * H, s[0] - .15], [W / 2, NS * H + (mitZeichen ? SH : .02), mitZeichen ? zf(m, NS) - .25 : s[1] + .2]]; };
// Zwischenstellung der Fahrt stufe5 → oben: die ganze Treppe von vorn oben (alle fünf Setzstufen mit Text), ohne Halt durchgleiten (x Uhr der Fahrt, u Lage auf der Parabel, v Tempo dort)
const VIA = m => { const { W, H, SH, HZ } = M[m]; return { rahmen: { box: [[-W / 2, 0, zb(m)], [W / 2, NS * H + SH, HZ + .05]], anteil: .8, az: m === "d" ? -8 : 0, el: m === "d" ? 40 : 46, maxBreite: .9 }, x: .45, u: .5, v: .3 }; };
const T = { d: [0, 110, 210, 310, 410, 510, 625, 740], n: [0, 110, 210, 310, 410, 510, 625, 700, 775, 870] };
const stops = m => {
  const R = m === "d" ? { anteil: .78, az: 0, el: 16, maxBreite: .86, versatz: [0, .02] } : { anteil: .72, az: 0, el: 18, maxBreite: .92, versatz: [0, .03] };
  const t = T[m];
  const st = [
    { name: "eingang", t: t[0], punkt: "eingang", b: .06, ereignis: 0, E: { schiene: {} }, motiv: null },
    ...[1, 2, 3, 4, 5].map(k => ({ name: "stufe" + k, t: t[k], punkt: "stufe" + k, b: B(k), ereignis: k === 1 ? 1.5 : 1.2, E: { rahmen: { box: STUFE(m, k), ...R } }, motiv: STUFE(m, k) }))
  ];
  if (m === "d") st.push({ name: "oben", t: t[6], punkt: "oben", b: B(5), ereignis: 2.5, E: { rahmen: { box: SEITE("d", "oben", true), anteil: .82, az: 0, el: 78, maxBreite: .9, versatz: [0, .02] } }, motiv: SEITE("d", "oben", true) });
  else {
    const O = { anteil: .74, az: 0, el: 80, maxBreite: .92, versatz: [0, .03] };
    st.push({ name: "oben", t: t[6], punkt: "oben", b: B(5), ereignis: 1.8, E: { rahmen: { box: SEITE("n", "oben", true), ...O } }, motiv: SEITE("n", "oben", true) });
    st.push({ name: "felder", t: t[7], punkt: "felder", b: B(5), ereignis: 2.2, E: { rahmen: { box: SEITE("n", "felder", false), ...O } }, motiv: SEITE("n", "felder", false) });
    st.push({ name: "stack", t: t[8], punkt: "stack", b: B(5), ereignis: 2.0, E: { rahmen: { box: SEITE("n", "stack", false), ...O } }, motiv: SEITE("n", "stack", false) });
  }
  st.push({ name: "ausgang", t: t[t.length - 1], punkt: "ende", b: B(5), ereignis: 0, E: { schiene: {} }, motiv: null });
  return st;
};
const fahrten = m => [
  // vom Eingang zur ersten Stufe: Lettern und Stufe 1 stehen auf (aufbau), der Punkt läuft vor den Lettern nach links und klettert (lauf), die Kamera zieht zum Punkt (blick)
  { sek: 2.5, aufbau: [.04, .45], lauf: .35, zug: [.35, 1], blick: .35 },
  ...[2, 3, 4, 5].map(() => ({ sek: 1.8, aufbau: [0, .42], lauf: .4, zug: [.4, 1], blick: .2 })),
  // auf die Trittfläche: hoch über die Treppe (Blick zurück, via), dann senkrecht auf die Seite; der Punkt läuft an der Seite entlang nach hinten
  { sek: 3.4, via: VIA(m), blick: .15 },
  // hochkant: weiter zur nächsten Seite
  ...(m === "n" ? [{ sek: 1.4, blick: .2 }, { sek: 1.4, blick: .2 }] : []),
  // über die linke Kante die Seitenwand hinunter zum Ausgang hinten links
  { sek: 2.4, blick: .3 }
];
export default {
  szene: "werdegang",
  len: { d: 810, n: 940 },
  rand: { d: .06, n: .05 },
  d: { stops: stops("d"), fahrten: fahrten("d") },
  n: { stops: stops("n"), fahrten: fahrten("n") }
};
