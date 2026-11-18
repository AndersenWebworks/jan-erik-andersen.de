// Lage der Modelle und Stellgrößen der Bühne: alles, was man ändert, um einen Gegenstand anders zu setzen, steht hier als benannter Wert.
// Reine Daten und Rechnung ohne three.js und ohne DOM (szene.js rechnet damit Kamera, Modelle und Weg der roten Linie).
//
// Koordinaten wie in der Szene Migration (entwurf-2026-11/seite/migration-raum-masse.js): x rechts, z zum Betrachter (vorn = +z), y oben, Einheit ungefähr 1 dm am Gerät.
// Die Maße der Geräte (Gehäuse, Bildschirme, Monitor) sind unverändert aus lage() der Szene; geändert ist nur, wo sie stehen (GERAETE) und wie die Kamera sie fasst (KAMERA, BUEHNE).
//
// So setzt man etwas anders:
//   - Gerät verschieben: GERAETE.d.roehre bzw. .flach (x Mitte, z Vorderkante des Röhrenmonitors bzw. Hinterkante des Fußes des Flachbildschirms).
//     Abstand beachten: die Bastelspur beider Geräte (flach liegender Plan) darf sich nicht überlagern; der Röhrenmonitor steht darum hinter dem Flachbildschirm (z kleiner).
//   - Ausschnitt: KAMERA (Höhe in Grad, Sichtfeld) und BUEHNE (welcher Teil der Bühne die Geräte füllen sollen). Die Kamera wird auf diesen Ausschnitt gerechnet (szene.js, passen()).
//   - Scrollweg: EREIGNIS (wann ein Ereignis beginnt und endet) und die Höhen der Abschnitte (--weg in index.html).
import { monitorMass } from "../../entwurf-2026-11/seite/monitor.js";

// Stellung der Geräte je Format (d Breitbild, n hochkant). Breitbild: Röhrenmonitor hinten links, Flachbildschirm vorn rechts (Treppe), hochkant die Stellung der Szene.
export const GERAETE = {
  d: { roehre: { x: 0, z: -3.0 }, flach: { x: 4.95, z: .25 } },
  n: { roehre: { x: 0, z: -2.6 }, flach: { x: 0, z: 3.2 } }
};

// Kamera: feste Blickrichtung geradeaus von vorn, el = Höhe in Grad, fov = Sichtfeld in Grad
export const KAMERA = { el: 24, fov: { d: 30, n: 38 } };

// Ausschnitt in der Bühne (Anteile von Breite und Höhe der Bühne, ohne den Text): die Geräte füllen ihn so groß wie möglich.
// spalte: Abstand zwischen Textspalte und Geräten in Pixeln, rechts: Luft rechts in Pixeln (Breitbild); oben/unten: Anteile der Höhe.
export const BUEHNE = { spalte: 48, rechts: 28, oben: .09, unten: .08, handy: { oben: .04, unten: .04, rand: 14 } };

// Scrollweg: ein Ereignis beginnt, wenn die Oberkante seines Abschnitts bei `vor` Fensterhöhen von oben steht, und endet, wenn die Unterkante bei `nach` steht.
// ankunft: Anrücken der Bühne (Bastelspur zeichnet sich): von bis in Fensterhöhen vor dem Stand, an dem die Bühne oben anschlägt.
// auslauf: Strecke der Linie nach dem letzten Ereignis bis zum Ende der Bühne, in Fensterhöhen (solange steht die Bühne noch).
export const EREIGNIS = { vor: .35, nach: .62 };
export const ANKUNFT = { von: .9, bis: .05 };

// ---------- Maße der Geräte (wie lage() der Szene, nur die Stellung kommt aus GERAETE) ----------
const ALT_ABM = { d: { W: 470, H: 325 }, n: { W: 250, H: 268 } }, NEU_ABM = { n: { W: 240, H: 521 } };
export function geraete(f) {
  const N = f === "n", P = GERAETE[f];
  // Röhrenmonitor: Keilgehäuse (vorn hoch, hinten niedrig), Frontwand = Bildschirm mit Kinn; hochkant hochformatig
  const CW = N ? 3.2 : 3.5, ISX = N ? .3 : .36, TOPI = .22, CHIN = N ? .8 : .76, DW = CW - 2 * ISX, DH = DW * ALT_ABM[f].H / ALT_ABM[f].W, CHT = TOPI + DH + CHIN, HB = N ? 1.6 : 1.5, DEP = N ? 2.4 : 1.8;
  const CX = P.roehre.x, X0 = CX - CW / 2, X1 = CX + CW / 2, ZF = P.roehre.z;
  // Flachbildschirm: der gemeinsame Monitor (monitor.js), Anzeige 16:10 (hochkant hochformatig), zurückgeneigt (LEAN)
  const XN = P.flach.x, ZFB = P.flach.z;
  const MM = N ? monitorMass({ breite: 2.3, hoehe: 2.3 * NEU_ABM.n.H / NEU_ABM.n.W, kinn: .45, hals: .8, halsBreite: .34, fuss: 1.5, rand: { x: .1, y: .08 }, rahmen: .05, neigung: .5 }) : monitorMass({ breite: 4.2, neigung: .35 });
  const { NH, NW, FW, DX, DY, CH, SW, SL, rand } = MM, BZB = MM.rahmen, LEAN = MM.neigung;
  // Weg des Punktes: Lauflinie zL knapp vor der Frontwand, Stecker an der linken unteren Ecke der Frontwand
  const c0 = .035, zL = ZF + c0, crtPlugX = X0 - .06, yIn = .3;
  return { N, CW, ISX, TOPI, CHIN, DW, DH, CHT, HB, DEP, CX, X0, X1, ZF, XN, ZFB, NH, NW, FW, DX, DY, CH, BZB, SW, SL, LEAN, rand, c0, zL, crtPlugX, yIn, hoeheOben: MM.hoeheOben, zurueck: MM.zurueck };
}

// Punkte, die in der Fassung stehen sollen (Kamera passt sich daran an): beide Geräte aufgebaut samt der Höhe, die die wandernden Stücke erreichen
export function fassung(G) {
  const P = [], { X0, X1, ZF, DEP, CHT, HB, XN, ZFB, SW, FW, NH, SL, LEAN } = G, hub = G.N ? 1.0 : 1.7, vor = G.N ? .5 : 1.1;
  for (const x of [X0, X1]) P.push([x, 0, ZF], [x, CHT, ZF], [x, HB, ZF - DEP], [x, 0, ZF - DEP], [x, CHT + hub, ZF + vor]);
  for (const x of [XN - SW / 2, XN + SW / 2]) P.push([x, G.hoeheOben + .15, ZFB - G.zurueck], [x, 0, ZFB + NH + .1], [x, 2.2 + hub, ZFB + vor]);
  P.push([XN - FW / 2, 0, ZFB + NH], [XN + FW / 2, 0, ZFB + NH]);
  return P;
}

// ---------- Weg der roten Linie (Tron: achsparallele Geraden und Viertelkreise; tron.js rechnet die Linie) ----------
// Wie weg() der Szene, ohne den Vorlauf: von xs (links der Geräte, auf der Lauflinie vor dem Röhrenmonitor) zum Stecker (Marke alt_in: der Punkt ist im Gerät der Zeiger), rechts wieder hinaus (alt_aus),
// an dem Flachbildschirm vorbei in dessen Fuß (mit_in), nach dem Ereignis als Datenimpuls heraus (puls), nach vorn aus dem Bild (ende). zEnde: wie weit nach vorn die Linie läuft (der Rest wird in 2D bis zum Rand verlängert).
export function wegPunkte(G, xs, zEnde) {
  const { X1, XN, ZFB, NH, FW, SW, c0, zL, crtPlugX, yIn } = G, RH = .15;
  const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  const A = [w(xs, c0, zL, { name: "start" }), w(crtPlugX, c0, zL, { r: RH }), w(crtPlugX, yIn, zL, { name: "alt_in", aus: true, r: .09 }),
    w(X1 + .2, yIn, zL, { name: "alt_aus", an: true, r: .09 }), w(X1 + .2, c0, zL, { r: .09 })];
  const zm = ZFB + NH / 2, zv = ZFB + NH + .06, xl = XN - SW / 2 - .06;
  if (xl >= X1 + .2 + .4) {
    // links am (liegenden) Schirm vorbei in den Fuß, rechts wieder heraus, dann nach vorn
    const xr = XN + FW / 2 + .06;
    return [...A, w(xl, c0, zL, { r: .15 }), w(xl, c0, zm, { r: .15 }), w(XN - FW / 2 - .05, c0, zm, { name: "mit_in", aus: true }), w(xr, c0, zm, { name: "puls", an: true }),
      w(xr + .8, c0, zm, { r: .2 }), w(xr + .8, c0, zEnde, { name: "ende" })];
  }
  // hochkant: rechts am Schirm vorbei, von rechts in den Fuß, vorn heraus
  const xv = Math.max(X1 + .2 + .6, XN + SW / 2 + .35);
  return [...A, w(xv, c0, zL, { r: .5 }), w(xv, c0, zm, { r: .5 }), w(XN + FW / 2 + .03, c0, zm, { name: "mit_in", aus: true }), w(XN, c0, zm, { r: .1 }),
    w(XN, c0, zv, { name: "puls", an: true }), w(XN, c0, zEnde, { name: "ende" })];
}
