// Lage der Modelle und Stellgrößen beider Bühnen in EINER Datei: wer einen Gegenstand anders setzen, die Kamera anders stellen oder den Scrollweg ändern will, ändert nur hier.
// Reine Daten und Rechnung ohne three.js und ohne DOM. Gelesen von modelle-neuewebsite.js, modelle-migration.js, buehne3d.js (Kamera, Linie) und seite.js (Scrollweg).
//
// Koordinaten wie in den Szenen (entwurf-2026-11/seite/): x rechts, y oben, z zum Betrachter (vorn = +z), Einheit ungefähr 1 dm am Gerät. Formate: d = Breitbild, n = hochkant (Handy, nur technisch).
//
// So setzt man etwas anders:
//   - Gerät verschieben: NW.geraete bzw. MIG.geraete (x Mitte, z Standkante). Bei Neue Website darf der Laptop vor dem Monitor stehen (er verdeckt ihn ein Stück, wie in entwurf-2026-11-einfach).
//   - Größe auf der Seite: *.buehne (welcher Teil der Bühne von den Geräten gefüllt wird, Pixel bzw. Anteile der Höhe). Die Kamera wird auf diesen Ausschnitt gerechnet (buehne3d.js, passen()).
//   - Blick: *.kamera (el = Höhe in Grad, fov = Sichtfeld in Grad).
//   - Scrollweg: *.halte (weg = wie lange die Bühne für diesen Text steht, in Fensterhöhen), *.aufbau, MIG.ereignis.
//   - Transfer (Höhepunkt der Migration): MIG.transfer.
import { monitorMass } from "./monitor.js";

// Unter dieser Fensterbreite gilt das Format n (Modelle über dem Text, keine rote Linie)
export const SCHMAL = 820;

// ---------- Rote Linie der Seite (wie entwurf-2026-11-einfach/linie.js) ----------
// hoehe: auf welcher Höhe des Fensters der Punkt läuft (Anteil), kFlug/kWeg: Scrollweg je Pixel Linie im Flug bzw. auf den Schienen, nachlauf: wie weich die Linie dem Scrollen folgt,
// rand: Abstand der Schiene links neben dem Text (px, höchstens), radius: Ecken der Schienen (px)
export const LINIE = { hoehe: .56, kFlug: .2, kWeg: .28, nachlauf: .16, rand: 40, radius: 28,
  // landen: auf den letzten so vielen px des Flugs faltet sich der Flieger in den Punkt zusammen (danach führt nur der Punkt)
  landen: 170,
  // Verbinder zwischen zwei Bühnen (seite.js, verbinder()): aus dem Ausgang der oberen Bühne hinunter, quer auf Höhe quer, an der Schiene der nächsten Bühne hinunter.
  // quer: Anteil des oberen Innenabstands des Vorlaufs (.vorlauf) bzw. ohne Vorlauf Anteil der Lücke zwischen den Gängen
  quer: .42,
  // Anschluss am Seitenende: die letzte Strecke läuft vom Ausgang der letzten Bühne senkrecht bis Seitenhöhe − ende. Eine neue Szene darunter übernimmt diesen Punkt
  // (seite.js baut dann statt des Auslaufs einen Verbinder zur neuen Bühne; nichts weiter zu tun)
  anschluss: { ende: 18 },
  // Abstand eines Knotens/Halts zur Abbiegung am Ausgang einer Bühne (px, zusätzlich zum Radius): sonst sitzen Knoten und Ecke übereinander
  frei: 22 };
// Haus 1 im Stadtbild (Bildpunkte bei 1920 × 1080): dort berührt der Flieger das Dach
export const STADT = { haus: [1705, 505] };

// ---------- Haus 1: Neue Website (Monitor, Laptop, Handy mit den Bildschirmfotos der drei Projekte) ----------
export const NW = {
  // Standort je Gerät: x = Mitte, z = Scharnier am Boden (Monitor und Handy: Unterkante; Laptop: Scharnier des Deckels, die Tastatur liegt davor)
  geraete: {
    // Breitbild eng gestellt (Erik, 19.11.2026: Geräte zu klein): der Laptop steht vor der rechten unteren Ecke des Monitors, das Handy vor der rechten Kante des Laptops
    d: { monitor: { x: 0, z: -.7 }, laptop: { x: 2.05, z: .5 }, handy: { x: 3.4, z: 1.4 } },
    n: { monitor: { x: 0, z: -.7 }, laptop: { x: 2.3, z: .45 }, handy: { x: 3.78, z: .98 } }
  },
  kamera: { el: 13, fov: { d: 28, n: 34 } },
  // Ausschnitt der Geräte in der Bühne. Breitbild: links ab der Textspalte (rechte Kante aus dem DOM) + spalte px, rechts bis rechts px vor dem Rand; oben/unten: Anteile der Bühnenhöhe.
  // Hochkant: volle Breite (rand px), oben/unten Anteile (der Text steht darunter).
  // Die Bodenlinie (Unterkante des Ausschnitts, die Geräte stehen unten bündig darauf) liegt luft px unter dem untersten Text der Bühne, höchstens bei (1 − unten) der Höhe:
  // die Linie schneidet so nie Text, auch bei niedrigem Fenster. Rechts rückt der Ausschnitt so weit ein, dass der Halt am Handy frei vor der Abbiegung liegt (LINIE.frei).
  buehne: { spalte: 40, rechts: 10, oben: .07, unten: .05, luft: 44, handy: { oben: .05, unten: .5, rand: 14 } },
  // Bodenlinie der roten Linie: so weit vor der vordersten Gerätekante (Einheiten)
  linie: { vorn: .5 },
  // Texte, für die die Bühne steht (Reihenfolge = Reihenfolge im HTML, data-halt), weg in Fensterhöhen. oben: Lage des Textes in der Bühne (Anteil der Höhe).
  halte: [
    { name: "wand", weg: .45, oben: .13 },
    { name: "onkologie", weg: .4, oben: .32 },
    { name: "soundhealing", weg: .4, oben: .32 },
    { name: "baeckerei", weg: .5, oben: .32 }
  ],
  // Aufbau der Geräte (b 0 → 1): von bis, in Fensterhöhen relativ zu dem Stand, an dem die Bühne oben anschlägt (negativ = davor)
  aufbau: { von: -.62, bis: .22 },
  // Punkt an einem Gerät: kommt bei an (Anteil des Textes) an und fährt bei ab weiter
  halt: { an: .16, ab: .78 }
};

// ---------- Haus 2: Modernisierung und Migration (Röhrenmonitor, Flachbildschirm, Transfer der Stücke) ----------
export const MIG = {
  // Breitbild: Röhrenmonitor links, Flachbildschirm rechts auf einer Linie (der Transfer fliegt quer über die Seite). Hochkant: Stellung der Szene (Flachbildschirm vorn).
  // roehre: x Mitte, z Vorderkante; flach: x Mitte des Fußes, z Hinterkante des Fußes (dort steht der Hals)
  geraete: {
    d: { roehre: { x: 0, z: 0 }, flach: { x: 5.3, z: .3 } },
    n: { roehre: { x: 0, z: -2.6 }, flach: { x: 0, z: 3.2 } }
  },
  kamera: { el: 19, fov: { d: 30, n: 38 } },
  // Ausschnitt: links/rechts px vom Rand der Bühne (Breitbild), oben/unten Anteile der Bühnenhöhe; der Text steht oben links über dem Röhrenmonitor
  buehne: { links: 0, rechts: 46, oben: .24, unten: .075, handy: { oben: .04, unten: .5, rand: 14 } },
  halte: [
    { name: "alt", weg: .6, oben: .1 },
    { name: "mit", weg: .75, oben: .1 },
    { name: "neu", weg: .6, oben: .1 }
  ],
  // Ereignis je Halt: läuft von vor bis nach (Anteile des Scrollwegs des Haltes); davor und danach steht das Bild (Ruhe, solange der Text steht)
  ereignis: { vor: .06, nach: .7 },
  // Bastelspur (Halt satz der Szene): zeichnet sich, während die Bühne anrückt (Fensterhöhen relativ zum Anschlag der Bühne)
  ankunft: { von: -.95, bis: -.08 },
  // Brücke der Linie: legt sich der Röhrenmonitor im Ereignis neu flach, blendet zwischen seinen beiden Anschlüssen die Linie ein (Anteile des Ereignisses neu), damit sie nicht abreißt
  bruecke: [.72, .9],
  // Transfer: hover = wie weit die Stücke zum Betrachter abheben, rise = wie hoch sie steigen, seite = seitlich, gross = Vergrößerung auf dem Scheitel des Flugs,
  // dauer = Flugzeit eines Stücks (Anteil des Ereignisses; die Szene hatte .17). Die Starts werden so gestaucht, dass das letzte Stück mit dem Ereignis landet: es sind mehr Stücke zugleich in der Luft.
  // wende = wann sich ein Stück vom Druck zum Onlinekatalog wendet (Anteile seines Flugs; die Szene: .08 … .7). Breitbild erst nach dem Scheitel: oben zeigt es groß den Druck, beim Sinken wird es online.
  // Breitbild (Erik, 19.11.2026: Stücke flogen durch den Text): die Stücke steigen wenig und kommen weit nach vorn; so fliegen sie groß durch die freie Mitte zwischen den Geräten,
  // unter der Textspalte und über der Linie am Boden. breitMax: breiter als so viele Einheiten wird ein Stück im Flug nicht (die Leiste wächst darum nicht).
  transfer: { d: { hover: 6.2, rise: 1.3, seite: 0, gross: 1.9, breitMax: 2.6, dauer: .34, wende: [.45, .8] }, n: { hover: .8, rise: 1.2, seite: -1.6, gross: 1.2, dauer: .2, wende: [.08, .7] } }
};

// ---------- Maße der Migrationsgeräte (wie lage() der Szene entwurf-2026-11/seite/migration-raum-masse.js, nur die Stellung kommt aus MIG.geraete) ----------
const ALT_ABM = { d: { W: 470, H: 325 }, n: { W: 250, H: 268 } }, NEU_ABM = { n: { W: 240, H: 521 } };
export function geraeteMig(f) {
  const N = f === "n", P = MIG.geraete[f];
  // Röhrenmonitor: Keilgehäuse (vorn hoch, hinten niedrig), Frontwand = Bildschirm mit Kinn; hochkant hochformatig
  const CW = N ? 3.2 : 3.5, ISX = N ? .3 : .36, TOPI = .22, CHIN = N ? .8 : .76, DW = CW - 2 * ISX, DH = DW * ALT_ABM[f].H / ALT_ABM[f].W, CHT = TOPI + DH + CHIN, HB = N ? 1.6 : 1.5, DEP = N ? 2.4 : 1.8;
  const CX = P.roehre.x, X0 = CX - CW / 2, X1 = CX + CW / 2, ZF = P.roehre.z;
  // Flachbildschirm: der gemeinsame Monitor (monitor.js), Anzeige 16:10 (hochkant hochformatig), zurückgeneigt (LEAN)
  const XN = P.flach.x, ZFB = P.flach.z;
  const MM = N ? monitorMass({ breite: 2.3, hoehe: 2.3 * NEU_ABM.n.H / NEU_ABM.n.W, kinn: .45, hals: .8, halsBreite: .34, fuss: 1.5, rand: { x: .1, y: .08 }, rahmen: .05, neigung: .5 }) : monitorMass({ breite: 4.2, neigung: .35 });
  const { NH, NW: NWh, FW, DX, DY, CH, SW, SL, rand } = MM, BZB = MM.rahmen, LEAN = MM.neigung;
  // Weg des Punktes: Lauflinie zL knapp vor der Frontwand, Stecker an der linken unteren Ecke der Frontwand
  const c0 = .035, zL = ZF + c0, crtPlugX = X0 - .06, yIn = .3;
  return { N, CW, ISX, TOPI, CHIN, DW, DH, CHT, HB, DEP, CX, X0, X1, ZF, XN, ZFB, NH, NW: NWh, FW, DX, DY, CH, BZB, SW, SL, LEAN, rand, c0, zL, crtPlugX, yIn, hoeheOben: MM.hoeheOben, zurueck: MM.zurueck };
}
// Punkte, die in der Fassung stehen sollen: beide Geräte aufgebaut. Der Flug der Stücke gehört nicht dazu (er darf über die Seite hinausfliegen).
export function fassungMig(G) {
  const P = [], { X0, X1, ZF, DEP, CHT, HB, XN, ZFB, SW, FW, NH } = G;
  for (const x of [X0, X1]) P.push([x, 0, ZF], [x, CHT, ZF], [x, HB, ZF - DEP], [x, 0, ZF - DEP]);
  for (const x of [XN - SW / 2, XN + SW / 2]) P.push([x, G.hoeheOben + .1, ZFB - G.zurueck], [x, 0, ZFB + NH + .05]);
  P.push([XN - FW / 2, 0, ZFB + NH], [XN + FW / 2, 0, ZFB + NH]);
  return P;
}
// Weg der roten Linie in der Migration (Tron: achsparallele Geraden und Viertelkreise, tron.js): von xs (links des Röhrenmonitors, auf der Lauflinie) zum Stecker (alt_in: der Punkt ist im Gerät der Zeiger),
// rechts wieder hinaus (alt_aus), in den Fuß des Flachbildschirms (mit_in), nach dem Ereignis neu als Datenimpuls heraus (puls). Ab puls rechnet buehne3d.js den Rest in der Ebene des Bildes (rechts, dann hinunter).
export function wegMig(G, xs) {
  const { X1, XN, ZFB, NH, FW, SW, c0, zL, crtPlugX, yIn } = G, RH = .15;
  const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  const A = [w(xs, c0, zL, { name: "start" }), w(crtPlugX, c0, zL, { r: RH }), w(crtPlugX, yIn, zL, { name: "alt_in", aus: true, r: .09 }),
    w(X1 + .2, yIn, zL, { name: "alt_aus", an: true, r: .09 }), w(X1 + .2, c0, zL, { r: .09 })];
  const zm = ZFB + NH / 2, xl = XN - SW / 2 - .06;
  if (xl >= X1 + .2 + .4) return [...A, w(xl, c0, zL, { r: .15 }), w(xl, c0, zm, { r: .15 }), w(XN - FW / 2 - .05, c0, zm, { name: "mit_in", aus: true }), w(XN + FW / 2 + .06, c0, zm, { name: "puls", an: true })];
  // hochkant: rechts am Schirm vorbei, von rechts in den Fuß
  const xv = Math.max(X1 + .2 + .6, XN + SW / 2 + .35);
  return [...A, w(xv, c0, zL, { r: .5 }), w(xv, c0, zm, { r: .5 }), w(XN + FW / 2 + .03, c0, zm, { name: "mit_in", aus: true }), w(XN, c0, zm, { r: .1 }), w(XN, c0, ZFB + NH + .06, { name: "puls", an: true })];
}

// ---------- Maße der Geräte von Neue Website (Bestand entwurf-2026-11/seite/neuewebsite-schirme.js, SPEC: Anzeige dw × dh, Rahmen bx seitlich, bt oben, bb unten, lean Rückneigung in rad) ----------
export const NW_SPEC = {
  // Monitor größer als im Bestand (3,0 × 1,875), Seitenverhältnis gleich (Bildschirmfoto 600 × 375); Hals und Fuß wachsen mit (modelle-neuewebsite.js)
  monitor: { dw: 3.6, dh: 2.25, bx: .11, bt: .11, bb: .19, neck: .5, nw: .54, rad: .08, lean: 0 },
  laptop: { dw: 2.4, dh: 1.5, bx: .1, bt: .1, bb: .1, base: .06, bd: .75, rad: .08, lean: .17 },
  handy: { dw: .86, dh: 1.86, bx: .07, bt: .14, bb: .12, rad: .13, lean: 0 }
};
// Je Gerät: Maße, Standort (NW.geraete) und Umriss im aufgebauten Zustand (box: x0 … x1, Höhe y1, z0 … z1)
export function geraeteNW(f) {
  const P = NW.geraete[f];
  return ["monitor", "laptop", "handy"].map((art, i) => {
    const s = NW_SPEC[art], W = s.dw + 2 * s.bx, Hs = s.dh + s.bt + s.bb, cx = P[art].x, zP = P[art].z;
    let box;
    if (art === "laptop") { const Wb = W + .1; box = { x0: cx - Wb / 2, x1: cx + Wb / 2, y1: s.base + Hs * Math.cos(s.lean), z0: zP - Hs * Math.sin(s.lean), z1: zP + s.bd }; }
    else if (art === "monitor") { const k = s.dw / 3; box = { x0: cx - W / 2, x1: cx + W / 2, y1: s.neck + Hs, z0: zP - .27 * k, z1: zP + .23 * k }; }  // Standfuß (1,15 × 0,5 mal k) liegt mittig unter dem Scharnier
    else box = { x0: cx - W / 2, x1: cx + W / 2, y1: Hs, z0: zP - .02, z1: zP + .02 };
    return { art, i, s, W, Hs, cx, zP, box };
  });
}
// Bodenlinie der roten Linie (z) und Halte des Punktes vor den Geräten (x)
export function linieNW(GS) { return { z: Math.max(...GS.map(g => g.box.z1)) + NW.linie.vorn, xs: GS.map(g => g.cx) }; }
// Punkte, die in der Fassung stehen sollen: alle drei Geräte aufgebaut und die Bodenlinie davor
export function fassungNW(GS) {
  const P = [], L = linieNW(GS);
  for (const { box: b } of GS) for (const x of [b.x0, b.x1]) for (const z of [b.z0, b.z1]) P.push([x, 0, z], [x, b.y1, z]);
  P.push([Math.min(...GS.map(g => g.box.x0)), 0, L.z], [Math.max(...GS.map(g => g.box.x1)), 0, L.z]);
  return P;
}
