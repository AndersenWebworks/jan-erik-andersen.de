// Haltepunkte der Szene „schnittstellen“ (Szene 4, Drehbuch konzept/drehbuecher/4-schnittstellen.md; Muster werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt).
// `node werkzeug/haltepunkte-bauen.mjs schnittstellen` rechnet daraus mit rahmen.mjs die Kamerastellungen und schreibt haltepunkte/schnittstellen.js (ERZEUGT).
//
// Sechs Haltepunkte: eingang (t 0, Stellung der Schiene, Durchflug), vier Inhaltshalte, ausgang (Stellung der Schiene, Durchflug; SZENENBAU 10.1).
//   geraete  Website-Bildschirm, Gerätebrett mit Kundendaten, Warenwirtschaft, Bewerbungen, Falzseite 1 (Leistungssatz). Punkt steckt im Fuß des Website-Bildschirms.
//   erp      Warenwirtschaft (rechts, genau hinter Falzseite 2) mit runder Buchse und Zwischenstück, Falzseite 2. Punkt wartet vor der Buchse.
//   wbg      Portal „Sales Center“ und Drehteller, Falzseite 3 (WBG Pooling). Punkt steckt im Fuß des Portal-Bildschirms. Anker #s=wbg (folge.js).
//   login    Login-Tafel mit Schloss, Portal mit den Haken der Anbindungen, Falzseite 4. Punkt steht vor der Tafel.
// Bauzustand b je Halt aus schnittstellen.js (B): eingang .15 (alles Feste steht), geraete .30, erp .50, wbg .70, login .90. Das Ereignis eines Halts läuft b vom vorigen auf den eigenen Wert.
// Die Fahrt zum ersten Inhaltshalt baut schon Seite 1 auf (aufbau bis b .215), damit nach der Ankunft der Satz steht und nichts vor leerer Fläche wartet (SZENENBAU 10.1).
//
// Frontal statt schräg (Review B14, 10.11.2026): Die Falzseiten stehen im Zickzack um ±16° gedreht. Je Halt wird az so gesucht, dass die Kamera genau senkrecht auf die Mitte der eigenen Seite
// blickt (Seite 1 und 3 von rechts vorn, 2 und 4 von links vorn; die Abweichung der Seite von der Bildmitte ist mitgerechnet, frontal()). el bleibt flach (15 bis 20°), damit die Seiten nicht als
// Trapez stehen und die Geräte über den Seiten noch zu sehen sind.
// Motivboxen (Szenenkoordinaten, vorn = +z): Falzseiten stehen bei z 5,9 bis 7,1 (Leporello ab x 2,0, je Seite 4,23 breit), Höhe LH (schnittstellen-schirme.js: Breitbild 2,72, hochkant 3,3).
import { rahmen, FOV, ASPEKT } from "../rahmen.mjs";
const HH = 16, LW = 4.4, DX = LW * Math.cos(HH * Math.PI / 180), DZ = LW * Math.sin(HH * Math.PI / 180);
const SEITE = k => [2.0 + DX * k, 2.0 + DX * (k + 1)];
const LH = { d: 2.72, n: 3.3 };
// Mitte und Sollrichtung (az, vom Ziel zur Kamera) der Seite k: gerade Seiten laufen nach hinten rechts (Blick von rechts vorn), ungerade nach vorn rechts
const mitte = (k, f) => [2.0 + DX * (k + .5), LH[f] / 2, 7.1 - DZ / 2];
const azSoll = k => k % 2 ? -HH : HH;
// az so wählen, dass die Kamera waagerecht senkrecht auf die Seite blickt (Strahl Kamera → Seitenmitte parallel zur Normalen)
function frontal(f, k, box, o) {
  const c = mitte(k, f); let az = azSoll(k);
  for (let i = 0; i < 12; i++) {
    const r = rahmen({ ...o, az, box: { min: box[0], max: box[1] }, fov: FOV[f], aspekt: ASPEKT[f] });
    const ist = Math.atan2(r.pos[0] - c[0], r.pos[2] - c[2]) * 180 / Math.PI, d = ist - azSoll(k);
    if (Math.abs(d) < .05) break;
    az -= d * .9;
  }
  return +az.toFixed(2);
}
const box = (x0, x1, y1, z0, f) => [[x0, 0, z0], [x1, Math.max(y1, LH[f] + .02), 7.12]];
// Breitbild: Motivbox je Halt mit dem, was hinter der Seite steht (Geräte, Portal, Tafel). Hochkant: nur die eigene Seite (flach, z ab 5.5): eine tiefe Box schob die Kamera so weit zurück,
// dass der Satz bei 12 bis 13 px lag; was hinter der Seite steht, liegt bei der höheren Kamera (el) ohnehin über der Seite im Bild (10.11.2026, Belegbilder).
const M = {
  d: {
    geraete: box(-5.85, 8.9, 3.45, -1.6, "d"),
    erp: box(5.3, SEITE(1)[1] + .1, 2.1, -1.6, "d"),
    wbg: box(10.0, 16.2, 3.45, -2.5, "d"),
    login: box(SEITE(3)[0] - 1.2, 18.95, 3.45, -2.7, "d")
  },
  n: {
    // hochkant vorläufig (Handy bekommt eine eigene Runde, Erik 10.11.2026): nur die eigene Seite, lauffähig und ohne Befund gehalten, keine Feinarbeit
    geraete: box(SEITE(0)[0], SEITE(0)[1], 3.2, 4.5, "n"),
    erp: box(SEITE(1)[0], SEITE(1)[1], 3.2, 4.5, "n"),
    wbg: box(SEITE(2)[0], SEITE(2)[1], 3.2, 4.5, "n"),
    login: box(SEITE(3)[0], SEITE(3)[1], 3.2, 4.5, "n")
  }
};
// azOff: Drehung der Kamera aus der Frontalen (Grad, positiv nach rechts vorn); hochkant am Halt 1 so, dass der Website-Bildschirm mit dem steckenden Punkt links über der Seite im Bild steht
const halt = (f, k, name, t, punkt, b, ereignis, mo, r) => ({ name, t, punkt, b, ereignis, E: { rahmen: { box: mo, ...r, az: +(frontal(f, k, mo, r) + (r.azOff || 0)).toFixed(2) } }, motiv: mo });
// maxBreite höchstens .86: bei 1280 × 900 wird das Breitbild-Motiv anteilig breiter als bei 1440 × 900, mit .9 blieb dort nur 4 % Rand (Soll 6 %, haltepunkte-pruefen.mjs)
// el: hoch genug, dass die Platte hinter der Seite im Bild steht (Zwischenstück am Halt 2, wartender Punkt, Drehteller); bei 17 bis 20° verdeckte die Seite alles hinter sich (Belegbilder 10.11.2026).
const RD = { geraete: { anteil: .8, el: 26, maxBreite: .86 }, erp: { anteil: .8, el: 31, maxBreite: .86 }, wbg: { anteil: .84, el: 29, maxBreite: .86 }, login: { anteil: .78, el: 25, maxBreite: .86 } };
// Hochkant: azOff je Halt so, dass die Bildkante hinter der Seite in die Lücke zwischen den Geräten fällt (kein angeschnittenes Schild) und Monitor (Halt 1), Zwischenstück (2), Drehteller (3),
// Tafel (4) ganz im Bild stehen; Halt 1 mit kleinerem Bildanteil, damit der Website-Bildschirm mit dem Punkt links über der Seite Platz hat (Satz dort e .27, 16 px).
const RN = { geraete: { anteil: .9, el: 34, maxBreite: .72, azOff: 12 }, erp: { anteil: .9, el: 36, maxBreite: .9, azOff: 8 }, wbg: { anteil: .9, el: 36, maxBreite: .9, azOff: -12 }, login: { anteil: .9, el: 34, maxBreite: .9, azOff: 4 } };
const stops = f => {
  const R = f === "d" ? RD : RN;
  return [
    { name: "eingang", t: 0, punkt: "eingang", b: .15, ereignis: 0, E: { schiene: {} }, motiv: null },
    halt(f, 0, "geraete", 100, "m1_in", .30, 2.0, M[f].geraete, R.geraete),
    halt(f, 1, "erp", 190, "erp", .50, 2.5, M[f].erp, R.erp),
    halt(f, 2, "wbg", 285, "m2_in", .70, 2.0, M[f].wbg, R.wbg),
    halt(f, 3, "login", 375, "login", .90, 1.6, M[f].login, R.login),
    { name: "ausgang", t: 465, punkt: "ende", b: .90, ereignis: 0, E: { schiene: {} }, motiv: null }
  ];
};
const fahrten = () => [
  { sek: 2.5, blick: .4, aufbau: [.45, .95, .215] },
  { sek: 2.0, blick: .3 },
  { sek: 2.5, blick: .3 },
  { sek: 2.0, blick: .2 },
  { sek: 3.4, blick: .3 }
];
export default {
  szene: "schnittstellen",
  rand: { d: .06, n: .05 },
  len: { d: 530, n: 530 },
  d: { stops: stops("d"), fahrten: fahrten() },
  n: { stops: stops("n"), fahrten: fahrten() }
};
