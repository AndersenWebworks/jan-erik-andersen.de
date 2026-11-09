// Haltepunkte der Szene „werdegang“ (Szene 7, Drehbuch konzept/drehbuecher/7-werdegang.md; Muster werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt). Bauen: node werkzeug/haltepunkte-bauen.mjs werdegang
//
// Halte: eingang (t 0, Stellung der Schiene: der Punkt kommt aus Szene 6 im Eingang der Insel an, kein Schnitt), stufe1 … stufe5 (Halte 7.1 bis 7.5, je eine Stufe, der Punkt oben links
// neben dem Text), oben (7.6, Übersicht „Womit ich arbeite“ auf der obersten Trittfläche), ausgang (Stellung der Schiene, Übergabe an Szene 8).
// Fahrt zu stufe k: im ersten Teil hebt sich die Stufe (aufbau, Bauzustand b von der vorigen Ruhe auf p0(k) + S, werdegang.js), danach klettert der Punkt (lauf); die Kamera steigt mit.
// Ereignis bei Ankunft (ereignis, s): Stationsname und Satz drucken sich auf die Setzstufe, das Zeichen steht auf (werdegang.js, Uhr der Haltepunkte). Tempo laut Drehbuch, Abschnitt 5:
// 7.1 Fahrt 2,5 s (Lettern stehen dabei auf), Ereignis 1,5 s; 7.2 bis 7.5 je 1,8 s und 1,2 s; 7.6 2 s und 2,5 s (Zeile für Zeile).
// Maße wie werdegang.js: Breitbild W 7,2, Stufenhöhe 1,2, Auftritt 1,9, Setzstufen bei z 4 / 2,1 / 0,2 / −1,7 / −3,6, oberste Trittfläche bis z −8,1, Lettern bei z 5,3;
// hochkant W 3,0, Stufenhöhe 1,95, Auftritt 2,2, Setzstufen bei z 4 / 1,8 / −0,4 / −2,6 / −4,8, Trittfläche bis z −10,4, Lettern bei z 5,0.
// Blick von links vorn schräg oben (Breitbild az −6°, el 32°, Motiv etwas tiefer im Bild; hochkant frontal, el 30°): das Zeichen der Stufe darunter steht unter der Setzstufe, nicht vor ihrem Text.
const M = {
  d: { W: 7.2, H: 1.2, D: 1.9, Z1: 4, ZB: -8.1, HZ: 5.3, SH: .85, SD: 1.05 },
  n: { W: 3.0, H: 1.95, D: 2.2, Z1: 4, ZB: -10.4, HZ: 5.0, SH: .75, SD: .95 }
};
const zf = (m, k) => M[m].Z1 - (k - 1) * M[m].D;
// Stufe k: Setzstufe mit Text, Trittfläche mit Zeichen (Höhe SH über der Trittfläche, Tiefe SD hinter der Kante); Stufe 1 mit den Lettern davor
const STUFE = (m, k) => { const { W, H, SH, SD, HZ } = M[m]; return [[-W / 2, (k - 1) * H, zf(m, k) - SD], [W / 2, k * H + SH, k === 1 ? HZ + .05 : zf(m, k)]]; };
// oberste Trittfläche (Breitbild ganz, mit den Browserfenstern vorn; hochkant nur die Übersicht, damit die Schrift groß genug bleibt) und der Punkt hinten links neben der Überschrift
const OBEN = { d: [[-3.6, 6.0, -8.1], [3.6, 6.8, -3.6]], n: [[-1.5, 9.75, -10.4], [1.5, 9.77, -6.7]] };
const B = k => +(.1 + k * .17).toFixed(2);                      // Ruhe nach Stufe k (werdegang.js: B0 .1, S .17)
const T = [0, 110, 210, 310, 410, 510, 615, 720];
const stops = m => {
  const R = m === "d" ? { anteil: .8, az: -6, el: 32, maxBreite: .85, versatz: [0, -.15] } : { anteil: .8, az: 0, el: 30, maxBreite: .9 };
  return [
    { name: "eingang", t: T[0], punkt: "eingang", b: .06, ereignis: 0, E: { schiene: {} }, motiv: null },
    ...[1, 2, 3, 4, 5].map(k => ({ name: "stufe" + k, t: T[k], punkt: "stufe" + k, b: B(k), ereignis: k === 1 ? 1.5 : 1.2, E: { rahmen: { box: STUFE(m, k), ...R } }, motiv: STUFE(m, k) })),
    { name: "oben", t: T[6], punkt: "oben", b: B(5), ereignis: 2.5, E: { rahmen: m === "d" ? { box: OBEN.d, anteil: .85, az: -4, el: 52, maxBreite: .88, versatz: [0, .08] } : { box: OBEN.n, anteil: .85, az: 0, el: 58, maxBreite: .9 } }, motiv: OBEN[m] },
    { name: "ausgang", t: T[7], punkt: "ende", b: B(5), ereignis: 0, E: { schiene: {} }, motiv: null }
  ];
};
const fahrten = () => [
  // vom Eingang zur ersten Stufe: Lettern und Stufe 1 stehen auf (aufbau), der Punkt läuft vor den Lettern nach links und klettert (lauf), die Kamera zieht zum Punkt (blick)
  { sek: 2.5, aufbau: [.04, .45], lauf: .35, zug: [.35, 1], blick: .35 },
  ...[2, 3, 4, 5].map(() => ({ sek: 1.8, aufbau: [0, .42], lauf: .4, zug: [.4, 1], blick: .2 })),
  // auf die Trittfläche: der Punkt läuft an der Übersicht entlang nach hinten
  { sek: 2, blick: .25 },
  // über die linke Kante die Seitenwand hinunter zum Ausgang hinten links
  { sek: 2.4, blick: .3 }
];
export default {
  szene: "werdegang",
  len: { d: 790, n: 790 },
  rand: { d: .06, n: .05 },
  d: { stops: stops("d"), fahrten: fahrten() },
  n: { stops: stops("n"), fahrten: fahrten() }
};
