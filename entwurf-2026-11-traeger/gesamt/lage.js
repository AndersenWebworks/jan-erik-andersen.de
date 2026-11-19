// Lage der Modelle und Stellgrößen beider Bühnen in EINER Datei: wer einen Gegenstand anders setzen, die Kamera anders stellen oder den Scrollweg ändern will, ändert nur hier.
// Reine Daten und Rechnung ohne three.js und ohne DOM. Gelesen von modelle-neuewebsite.js, modelle-migration.js, modelle-shops.js, modelle-schnittstellen.js, buehne3d.js (Kamera, Linie) und seite.js (Scrollweg).
//
// Koordinaten wie in den Szenen (entwurf-2026-11/seite/): x rechts, y oben, z zum Betrachter (vorn = +z), Einheit ungefähr 1 dm am Gerät. Formate: d = Breitbild, n = hochkant (Handy, nur technisch).
//
// So setzt man etwas anders:
//   - Gerät verschieben: NW.geraete bzw. MIG.geraete (x Mitte, z Standkante). Bei Neue Website darf der Laptop vor dem Monitor stehen (er verdeckt ihn ein Stück, wie in entwurf-2026-11-einfach).
//   - Größe auf der Seite: *.buehne (welcher Teil der Bühne von den Geräten gefüllt wird, Pixel bzw. Anteile der Höhe). Die Kamera wird auf diesen Ausschnitt gerechnet (buehne3d.js, passen()).
//   - Blick: *.kamera (el = Höhe in Grad, fov = Sichtfeld in Grad).
//   - Scrollweg: *.halte (weg = wie lange die Bühne für diesen Text steht, in Fensterhöhen), *.aufbau, MIG.ereignis.
//   - Transfer (Höhepunkt der Migration): MIG.transfer.
//   - Shops: SHOP (Lage je Format, Kamera je Halt, Ausschnitt, Halte und Phasen); Ablauf in szT: ablauf.js SHOP_*.
//   - Schnittstellen: SST (Verschub des zweiten Bretts, Kamera, Ausschnitt, Halte und Phasen); Ablauf in szT: ablauf.js SST_*.
import { monitorMass } from "./monitor.js";

// Unter dieser Fensterbreite gilt das Format n (Modelle über dem Text, keine rote Linie)
export const SCHMAL = 820;

// ---------- Rote Linie der Seite (wie entwurf-2026-11-einfach/linie.js) ----------
// hoehe: auf welcher Höhe des Fensters der Punkt läuft (Anteil), kFlug/kWeg: Scrollweg je Pixel Linie im Flug bzw. auf den Schienen, glatt: Zeitkonstante (s), mit der Linie, 3D-Szenen und Texte dem Scrollen weich folgen (größer = weicher, 0,15 … 0,35),
// rand: Abstand der Schiene links neben dem Text (px, höchstens), radius: Ecken der Schienen (px)
// Tempo der Szenen (Bremse im Seitenbau und Tempolimit; seite.js messen() und glaetten()):
//   standzeit: Faktor auf alle *.halte[].weg (die Bühne steht länger, Aufbau und Ereignisse bekommen mehr Scrollweg), hoechstens: Standzeit einer Bühne höchstens so viele Fensterhöhen.
//   max: Tempolimit in Fensterhöhen je Sekunde, solange eine Bühne läuft (Animationen laufen höchstens so schnell, egal wie schnell gescrollt wird).
//   frei: ab so viel Rückstand (Fensterhöhen) zieht das Tempo an, damit nach einem schnellen Sprung nichts lange nachläuft.
export const TEMPO = { standzeit: 1.2, hoechstens: 2.9, max: .7, frei: .6 };

export const LINIE = { hoehe: .56, kFlug: .2, kWeg: .28, glatt: .24, rand: 40, radius: 28,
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

// ---------- Haus 3: Shops (Beleg Gerwing: Laptop und Handy mit dem Shop, Pflasterfläche, Palette, drei Händlerhallen, Haus mit Terrasse, Lieferschein) ----------
// Anders als Neue Website und Migration steht die Kamera nicht still: sie fährt am Scrollweg von Halt zu Halt die Modellreihe entlang (wie die Haltekameras der Szene), der Text steht rechts.
export const SHOP = {
  // Lage der Modelle je Format: Zahlen aus entwurf-2026-11/seite/shops-raum-masse.js (LAGE, dort unverändert aus gerwing.js). NC × NR Steine, PX0 linke Kante der Fläche, ZFR Vorderkante von Laptop,
  // Palette und Hallen (die Lauflinie des Punktes liegt 0,75 davor), P2X/P3X Mitte des Lieferscheins an Halt laptop/palette, HL Hallen [x0, Breite, Tiefe, Höhe], ZH, HX0, HX1 Hauswand.
  // Breitbild neu (19.11.2026): die Kamera fährt, darum stehen die Motive weiter auseinander als in der Szene (dort lagen sie außerhalb der Haltekameras): Laptop, Handy, Fläche und Lieferschein
  // 7 weiter links (PX0, LX0, PHX0, P2X), die Palette 5 (AX0, P3X). Sonst ragt am Halt palette die Pflasterfläche und am Halt hallen die Palette angeschnitten ins Bild.
  lage: {
    d: { NC: 7, NR: 8, PX0: -9.3, ZFR: -1.4, ZPAV: 1.25, LW: 1.7, SHT: 1.05, LX0: -9.3, PHX0: -7.35, P2X: -5.95, AX0: 1.1, P3X: .15,
      HL: [[9.4, 2.2, 1.2, .8], [12.3, 2.4, 1.2, .95], [15.7, 2.2, 1.2, .8]], ZH: -10.4, HX0: 12.1, HX1: 20 },
    n: { NC: 5, NR: 10, PX0: 1.925, ZFR: -.6, ZPAV: 1.2, LW: 1.5, SHT: .93, LX0: 2.0, PHX0: 3.75, P2X: 5.05, AX0: 7.65, P3X: 8.85,
      HL: [[10.95, 2.2, 1.2, .8], [13.85, 2.4, 1.2, .95], [17.25, 2.2, 1.2, .8]], ZH: -10.4, HX0: 13.3, HX1: 20.3 }
  },
  hausH: 3.1,                                           // Höhe der Hauswand (shops-raum-masse.js HAUS_H)
  // Lieferschein: Entwurfsmaß 344 × 388 (shops-schirme.js BELEG, scheinHB), Breite im Raum, Neigung nach hinten, Abstand des Blatts hinter dem Fußpunkt
  schein: { W: 344, H: 388, welt: { d: 1.66, n: 1.62 }, kipp: .1, tief: .16 },
  // Kamera je Halt: Höhe el in Grad (die Szene: laptop 22, palette 28, hallen 16; hier hallen 24, damit Lieferschein und Linie hinter den Hallen frei über deren Dächern liegen), Sichtfeld fov
  kamera: { el: { laptop: 22, palette: 26, hallen: 24 }, fov: { d: 30, n: 40 } },
  // Ausschnitt der Modelle je Halt (Breitbild): links ab dem Textrand der Seite + links px, rechts bis luft px vor der Textspalte (rechts), oben Anteil der Bühnenhöhe; die Lauflinie
  // (Vorderkante, dort läuft die rote Linie) liegt unten bündig bei (1 − unten) der Höhe, an allen Halten gleich hoch. Hochkant: volle Breite, Text darunter (nur technisch).
  buehne: { links: 24, luft: 48, oben: .1, unten: .13, handy: { oben: .05, unten: .5, rand: 14 } },
  // Texte, für die die Bühne steht (data-halt), weg in Fensterhöhen, oben: Lage des Textes (Anteil der Höhe)
  halte: [
    { name: "laptop", weg: .7, oben: .17 },
    { name: "palette", weg: .65, oben: .17 },
    { name: "hallen", weg: .8, oben: .17 }
  ],
  // Aufbau von Laptop und Handy beim Anrücken der Bühne (Fensterhöhen relativ zum Anschlag der Bühne)
  aufbau: { von: -.95, bis: -.1 },
  // je Halt: [Ende der Fahrt (Ankunft), Ende des Ereignisses] als Anteile seines Scrollwegs; danach Ruhe. laptop: die Kamera steht, der Punkt läuft bis zum Stecker.
  // Der Text eines Halts steht ab der Ankunft (während einer Kamerafahrt steht kein Text: nichts fährt unter ihm durch)
  phase: { laptop: [.12, .5], palette: [.34, .64], hallen: [.32, .74] },
  // rote Linie: so weit über dem Dach einer Halle muss sie hinter der Halle im Bild liegen, bevor sie wieder gezeichnet wird (px); Ausgang rechts neben dem Haus (Einheiten)
  linie: { dach: 10, rechts: 1.1 }
};
// Lage aller Teile der Szene (wie lage() in shops-raum-masse.js; nur die Herkunft der Zahlen ist SHOP.lage)
export function lageShop(f) {
  const N = f === "n", LG = SHOP.lage[f];
  const CW = .6, RH = .3, NC = LG.NC, NR = LG.NR, PX0 = LG.PX0, PX1 = PX0 + NC * CW, SH = .12, G = .012;
  const ZFR = LG.ZFR, ZL = ZFR + .75, ZFF = ZFR - LG.ZPAV, PZB = ZFF - NR * RH, PZF = PZB + (NR - .5) * RH;
  const LW = LG.LW, LD = 1.0, LH = .07, SHT = LG.SHT, LX0 = LG.LX0, LZF = ZFR, LX1 = LX0 + LW, LZB = LZF - LD, LEAN = .2;
  const PWD = .5, PHG = .94, PHX0 = LG.PHX0, PHZ = ZFR + (N ? .1 : 0);
  const AX0 = LG.AX0, AX1 = AX0 + 2.4, AZ0 = ZFR, AZ1 = ZFR - 1.4, AH = 1.42, AP = .3, NL = 8;
  const HL = LG.HL.map(([x0, w, d, h]) => [x0, ZFR, w, d, h]);
  const gate = i => HL[i][0] + HL[i][2] / 2;
  const GX = (HL[1][0] + HL[1][2] + HL[2][0]) / 2;
  const ZH = LG.ZH, TX0 = 14.3, TX1 = 19.5, TZB = ZH, TZF = ZH + 3.2, TH = .24, SX0 = TX0 + 2.9, SX1 = TX0 + 4.5, NS = 2, RS = TH / NS, TS = .36;
  const HX0 = LG.HX0, HX1 = LG.HX1, HD = 1.8, HWL = HX1 - HX0, HHS = SHOP.hausH;
  const ZHS = ZH + 4.1, XHS = (SX0 + SX1) / 2;
  const P2X = LG.P2X, P3X = LG.P3X, S = SHOP.schein;
  const SW = S.welt[f], SHT2 = SW * S.H / S.W, KIPP = S.kipp;
  const SN = { x: SX0 - 1.5, z: ZHS + .25, born: .7 };
  return { N, CW, RH, NC, NR, PX0, PX1, SH, G, ZFR, ZL, ZFF, PZB, PZF, LW, LD, LH, SHT, LX0, LX1, LZF, LZB, LEAN, PWD, PHG, PHX0, PHZ, AX0, AX1, AZ0, AZ1, AH, AP, NL, HL, gate, GX,
    ZH, TX0, TX1, TZB, TZF, TH, SX0, SX1, NS, RS, TS, HX0, HX1, HD, HWL, HHS, ZHS, XHS, P2X, P3X, SW, SHT2, KIPP, SN, XR: HX1 + SHOP.linie.rechts, c0: .035 };
}
// Umriss des stehenden Lieferscheins bei (x, z) (das Blatt steht tief hinter dem Fußpunkt und ist um kipp nach hinten geneigt)
const scheinBox = (G, x, z) => { const zt = z - SHOP.schein.tief - G.SHT2 * Math.sin(G.KIPP); return [[x - G.SW / 2, 0, z], [x + G.SW / 2, 0, z], [x - G.SW / 2, G.SHT2 * Math.cos(G.KIPP), zt], [x + G.SW / 2, G.SHT2 * Math.cos(G.KIPP), zt]]; };
const quader = (x0, x1, y1, z0, z1) => { const P = []; for (const x of [x0, x1]) for (const z of [z0, z1]) P.push([x, 0, z], [x, y1, z]); return P; };
// Punkte, die am Halt im Ausschnitt stehen sollen (aufgebaut), je Halt; dazu die Lauflinie vorn (unten bündig im Ausschnitt)
export function fassungShop(G) {
  const lauf = (x0, x1) => [[x0, 0, G.ZL], [x1, 0, G.ZL]];
  return {
    laptop: [...quader(G.PX0, G.PX1, .15, G.PZB, G.PZF), ...quader(G.LX0, G.LX1, G.LH + G.SHT * Math.cos(G.LEAN), G.LZB - G.SHT * Math.sin(G.LEAN), G.LZF),
      ...quader(G.PHX0, G.PHX0 + G.PWD, G.PHG, G.PHZ - .32, G.PHZ - .28), ...scheinBox(G, G.P2X, G.ZL), ...lauf(G.PX0, G.P2X + G.SW / 2)],
    palette: [...quader(G.AX0, G.AX1, G.AH, G.AZ1, G.AZ0), ...scheinBox(G, G.P3X, G.ZL), ...lauf(G.P3X - G.SW / 2, G.AX1)],
    hallen: [...G.HL.flatMap(([x0, z0, w, d, h]) => quader(x0, x0 + w, h, z0 - d, z0)), ...quader(G.HX0, G.HX1, G.HHS, G.ZH - G.HD, G.ZH), ...quader(G.TX0, G.TX1, .95, G.TZB, G.TZF + .8),
      ...scheinBox(G, G.GX, G.ZHS), [G.XR, 0, G.ZHS], ...lauf(G.HL[0][0] - .3, G.XR)]
  };
}
// Weg der roten Linie in der Szene (Tron: achsparallele Geraden und Viertelkreise, tron.js; wie weg() in shops-raum-masse.js ohne das Plakat): von xs auf der Lauflinie (dort kommt die Schiene
// der Seite an) in den Laptop (Marke laptop, der Punkt ist im Gerät), daneben wieder hinaus (laptop_aus), auf der Lauflinie am Lieferschein (ls_a) und an der Palette (palette) vorbei, über die
// Weiche (ls_t) zum Tor der mittleren Halle (halle), durch die Halle, hinten hinaus (halle_aus), vor der Treppe des Hauses entlang (ls_b, haus), rechts am Haus vorbei und nach vorn auf die
// Lauflinie (ende). Marken ls_a, ls_t, ls_b: Weg des Lieferscheins (modelle-shops.js).
export function wegShop(G, xs) {
  const RB = .5, R2 = .3, R1 = .15, w = (x, z, o = {}) => ({ p: [x, G.c0, z], ...o });
  const xL = G.LX0 + .4, xL2 = xL + .7, zI = G.LZF - .3, xT = G.gate(1);
  return [
    w(xs, G.ZL, { name: "start" }),
    w(xL, G.ZL, { r: R2 }), w(xL, G.LZF, { name: "laptop", aus: true }),
    w(xL, zI, { r: R1 }), w(xL2, zI, { r: R1 }),
    w(xL2, G.LZF, { name: "laptop_aus", an: true }), w(xL2, G.ZL, { r: R2 }),
    w(G.P2X, G.ZL, { name: "ls_a" }), w(G.P3X, G.ZL, { name: "palette" }), w(xT - .6, G.ZL, { name: "ls_t" }),
    w(xT, G.ZL, { r: R2 }), w(xT, G.ZFR, { name: "halle", aus: true }), w(xT, G.ZFR - G.HL[1][3], { name: "halle_aus", an: true }),
    w(xT, G.ZHS, { r: RB }), w(G.GX, G.ZHS, { name: "ls_b" }), w(G.XHS, G.ZHS, { name: "haus" }),
    w(G.XR, G.ZHS, { r: RB }), w(G.XR, G.ZL, { name: "ende" })
  ];
}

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

// ---------- Haus 4: Schnittstellen (Beleg WBG Pooling: Website-Bildschirm, Brett mit Kundendaten, Bewerbungen und Warenwirtschaft, rotes Zwischenstück; Portal, Drehteller, Login-Tafel) ----------
// Die Modelle stehen als ein breiter Fries über der Textspalte (die Texte stehen darunter links). EINE feste Kamera, frontal, lange Brennweite; zwischen den Halten erp und wbg schiebt
// sich das Bild als Ganzes zum zweiten Brett (2D, ablauf.js SST_PAN): Modelle, Linie und Schilder rücken gemeinsam, der Weg der Linie bleibt fest.
// Gegenüber der Szene (entwurf-2026-11/seite/schnittstellen-raum-masse.js lage(), Zahlen sonst unverändert):
//   - zwei Bretter statt einem: Brett 1 trägt die drei Geräte, Brett 2 (der Teil WBG Pooling) Portal, Drehteller und Login-Tafel; Brett 2 steht um verschub weiter rechts,
//     damit im Bild am ersten Halt nichts vom zweiten und am zweiten nichts vom ersten angeschnitten ist
//   - Vorderkante beider Bretter vorn, Drehteller bei z drehteller: die rote Linie liegt in der Seite über den Modellen, sie darf darum nirgends hinter einem Modell laufen
//     (hinter dem Drehteller verliefe sie sonst im Bild über ihm). Sie läuft auf der Bodenlinie (linie.vorn vor den Brettern) und steigt nur links am Drehteller vorbei zum Portal.
export const SST = {
  verschub: { d: 3.4, n: 3.4 },
  vorn: 4.0,
  drehteller: 1.8,
  // rote Linie: Bodenlinie so weit vor den Brettern (Einheiten)
  linie: { vorn: .5 },
  // Kamera: Höhe el in Grad, Sichtfeld fov (lang: der Fries ist rund zwei Fensterbreiten breit, ein weites Sichtfeld verzöge die Ränder)
  kamera: { el: 24, fov: { d: 10, n: 16 } },
  // Ausschnitt (Breitbild): links ab dem Textrand + links px, rechts bis rechts px vor dem Rand (erstes Brett), oben Anteil der Höhe; die Bodenlinie liegt bei (1 − unten) der Höhe,
  // die Texte stehen luft px darunter; schild: Grundlinie der Gerätenamen so viele px über der hinteren Oberkante der Geräte. Hochkant: volle Breite, Text darunter (nur technisch).
  buehne: { links: 0, rechts: 70, oben: .05, unten: .37, luft: 40, schild: 12, handy: { oben: .05, unten: .5, rand: 14 } },
  halte: [
    { name: "geraete", weg: .55, oben: .66 },
    { name: "erp", weg: .55, oben: .66 },
    { name: "wbg", weg: .85, oben: .66 },
    { name: "login", weg: .6, oben: .66 }
  ],
  aufbau: { von: -.95, bis: -.1 },
  // je Halt: [Ende der Fahrt (Ankunft), Ende des Ereignisses] als Anteile seines Scrollwegs, danach Ruhe; wbg: in der Fahrt schiebt sich das Bild zum zweiten Brett
  phase: { geraete: [.1, .62], erp: [.24, .7], wbg: [.46, .8], login: [.24, .7] }
};
const C225 = Math.cos(22.5 * Math.PI / 180);
// Lage aller Teile (wie lage() in schnittstellen-raum-masse.js, Abweichungen oben)
export function lageSst(f) {
  const N = f === "n", S = SST.verschub[f], STEP = 4.4 * Math.cos(16 * Math.PI / 180);
  const M1X = N ? -2.8 : -4.0, DW = 2.8, DH = 1.5, DD = 1.5, DEVX = [-.9, 2.3, 5.6], SOCK = [.26, .74];
  const SWM = N ? 2.8 : 3.6, TR = N ? 2.0 : 2.3, LBW = 2.4, LBH = 2.5;
  const BZF = SST.vorn, BZB = -3.0, BH = .5;
  const XC0 = 2.0 + 2 * STEP + .1 + S;
  const ZR = -2.2, ZL = -2.0, TZ = SST.drehteller, M2X = XC0 + SWM / 2 + .1, TX = XC0 + (N ? 2.5 : 3.3), LGX = TX + (N ? 2.6 : 3.0);
  const BX0 = DEVX[0] - .5, BX1 = DEVX[2] + DW + .5;
  const XP = TX - TR * C225 - .7;                                    // dort steigt die Linie links am Drehteller vorbei aufs zweite Brett
  const B2X0 = Math.min(XP - .5, M2X - SWM / 2 - .4), B2X1 = LGX + LBW / 2 + .5;
  const sockX = (i, k) => DEVX[i] + DW * SOCK[k];
  const FW = 1.5, FD = .6, IE = 2, IB = 1;
  const DX1 = SWM - .4, DY1 = DX1 / 1.6, M1TOP = .75 + .58 + DY1 + .1, M1W = DX1 + .4;
  const DX2 = N ? 2.0 : SWM - .4, DY2 = N ? 2.6 : DX2 / 1.6, M2TOP = BH + .75 + .58 + DY2 + .1, M2W = DX2 + .4;
  return { N, M1X, DW, DH, DD, DEVX, SOCK, SWM, TR, LBW, LBH, BZF, BZB, BH, XC0, ZR, ZL, TZ, M2X, TX, LGX, BX0, BX1, B2X0, B2X1, XP, sockX, FW, FD, IE, IB, DX1, DY1, M1TOP, M1W, DX2, DY2, M2TOP, M2W,
    FL: BZF + SST.linie.vorn, c0: .035 };
}
// Punkte, die im Bild stehen sollen (aufgebaut): g1 erstes Brett mit Bildschirm, g2 zweites Brett; dazu die Bodenlinie (unten bündig im Ausschnitt)
export function fassungSst(G) {
  const P1 = [], P2 = [], q = (P, x0, x1, y1, z0, z1) => { for (const x of [x0, x1]) for (const z of [z0, z1]) P.push([x, 0, z], [x, y1, z]); };
  q(P1, G.M1X - G.M1W / 2, G.M1X + G.M1W / 2, G.M1TOP, -.15, G.FD);
  q(P1, G.BX0, G.BX1, G.BH, G.BZB, G.BZF);
  q(P1, G.DEVX[0], G.DEVX[2] + G.DW, G.BH + G.DH + .45, -G.DD, 0);
  P1.push([G.M1X - G.M1W / 2, 0, G.FL], [G.BX1, 0, G.FL]);
  q(P2, G.B2X0, G.B2X1, G.BH, G.BZB, G.BZF);
  q(P2, G.M2X - G.M2W / 2, G.M2X + G.M2W / 2, G.M2TOP, G.ZR - .45, G.ZR + G.FD);
  q(P2, G.LGX - G.LBW / 2, G.LGX + G.LBW / 2, G.BH + G.LBH, G.ZL - .05, G.ZL);
  P2.push([G.B2X0, 0, G.FL], [G.B2X1, 0, G.FL]);
  return { g1: P1, g2: P2, alle: [...P1, ...P2] };
}
// Weg der roten Linie (Tron, tron.js): von xs (unter der Schiene der Seite) links in den Fuß des Website-Bildschirms (m1_in, der Punkt ist im Gerät), vorn wieder hinaus (m1_aus), auf die Bodenlinie
// vor den Brettern, dort vor der Warenwirtschaft warten (erp), weiter bis links neben den Drehteller, die Vorderkante des zweiten Bretts hinauf und hinten in den Fuß des Portals (m2_in),
// rechts hinaus (m2_aus), vor die Login-Tafel (login), rechts bis an die Kante des Bretts (ende; von dort rechnet buehne3d.js in der Ebene des Bildes weiter: rechts, hinunter).
export function wegSst(G, xs) {
  const { M1X, FW, FD, FL, BZF, BH, XP, M2X, LGX, B2X1, c0, ZR } = G, yB = BH + c0, ZF1 = FD / 2, XO = M1X - .35, ZB2 = ZR + FD / 2, XG = LGX - 1.56, ZG = -1.45;
  const XE = G.sockX(G.IE, 1), w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  return [
    w(xs, c0, ZF1, { name: "start" }), w(M1X - FW / 2, c0, ZF1, { name: "m1_in", aus: true }), w(XO, c0, ZF1, { r: .1 }),
    w(XO, c0, FD, { name: "m1_aus", an: true }), w(XO, c0, FL, { r: .5 }),
    w(XE, c0, FL, { name: "erp" }), w(XP, c0, FL, { r: .3 }), w(XP, c0, BZF + c0, { r: .15 }), w(XP, yB, BZF + c0, { r: .05 }),
    w(XP, yB, ZB2, { r: .3 }), w(M2X - FW / 2, yB, ZB2, { name: "m2_in", aus: true }), w(M2X + FW / 2, yB, ZB2, { name: "m2_aus", an: true }),
    w(XG, yB, ZB2, { r: .2 }), w(XG, yB, ZG, { r: .2 }), w(LGX - .2, yB, ZG, { name: "login" }), w(B2X1 - .02, yB, ZG, { name: "ende" })
  ];
}

// ---------- Haus 5: Betreuung (Bildschirm mit der Plugin-Liste, Tischuhr, Aufstellkalender, drei Schildchen mit den Bildschirmfotos betreuter Seiten) ----------
// Wie Shops fährt die Kamera von Halt zu Halt (titel, uhr, kalender, beleg), je Halt ein Motiv groß im Bild; der Text steht links (die Seite bekommt so Rhythmus: links, volle Breite, rechts,
// darunter, links mit Fahrt). Am Halt beleg stehen die drei Schildchen als Säule hintereinander (die Kamera blickt steiler von oben), ihre Namen rechts daneben.
// Gegenüber der Szene (entwurf-2026-11/seite/betreuung-raum-masse.js lage(), Maße der Modelle sonst unverändert): alle Motive in EINER Reihe, Vorderkanten auf derselben Linie z 0
// (die rote Linie läuft auf einer Bodenlinie davor und steckt kurz in den Fuß jedes Geräts), weit auseinander (an jedem Halt liegt der Nachbar außerhalb des Fensters, nie unter dem Text);
// die Schildchen breiter (cwk), hintereinander im Abstand dz statt nebeneinander (nebeneinander standen sie in voller Breite nur rund 280 px breit, darüber leeres Papier), ohne das vierte
// Schildchen („und viele mehr“ steht als Schrift der Seite unter den Namen).
export const BET = {
  lage: {
    d: { MX: 0, CX0: 7.6, KX0: 15.2, KX: 22.6, CWK: 1.7, DZ: 1.15 },
    n: { MX: 0, CX0: 7.6, KX0: 15.2, KX: 22.6, CWK: 1.7, DZ: 1.15 }
  },
  // Kamera je Halt: Höhe el in Grad (Bildschirm und Kalender sind um rund 22° zurückgeneigt: so blickt die Kamera fast senkrecht darauf; beleg steil, damit die Schildchen der Säule
  // übereinander frei stehen), Sichtfeld fov
  kamera: { el: { titel: 20, uhr: 14, kalender: 18, beleg: 46 }, fov: { d: 30, n: 40 } },
  // Luft links und rechts des Motivs (Einheiten), damit es nicht randvoll steht; namen: Platz rechts der Schildchen für ihre Namen
  rahmen: { titel: .1, uhr: .35, kalender: .35, beleg: .1, namen: 1.05 },
  // rote Linie: Bodenlinie so weit vor den Vorderkanten (Einheiten); Stecker so weit links/rechts der Mitte des Fußes, so tief hinein
  linie: { vorn: .55, stecker: .32, tief: .3 },
  // Ausschnitt (Breitbild): links ab der Textspalte + spalte px, rechts bis rechts px vor dem Rand, oben Anteil der Höhe; die Bodenlinie liegt bei (1 − unten) der Höhe, an allen Halten gleich.
  // Hochkant: volle Breite, Text darunter (nur technisch).
  buehne: { spalte: 56, rechts: 70, oben: .07, unten: .12, handy: { oben: .05, unten: .5, rand: 14 } },
  halte: [
    { name: "titel", weg: .65, oben: .24 },
    { name: "uhr", weg: .55, oben: .24 },
    { name: "kalender", weg: .55, oben: .24 },
    { name: "beleg", weg: .6, oben: .24 }
  ],
  // Aufbau der Modelle beim Anrücken der Bühne (Fensterhöhen relativ zum Anschlag der Bühne)
  aufbau: { von: -.95, bis: -.1 },
  // je Halt: [Ende der Fahrt (Ankunft), Ende des Ereignisses] als Anteile seines Scrollwegs, danach Ruhe (titel: die Kamera steht, der Punkt läuft bis in den Fuß)
  phase: { titel: [.14, .72], uhr: [.3, .72], kalender: [.3, .72], beleg: [.3, .68] }
};
const RAD_B = Math.PI / 180;
// Lage aller Teile (Maße wie betreuung-raum-masse.js lage(), Stellung aus BET.lage)
export function lageBet(f) {
  const N = f === "n", P = BET.lage[f], DX = 3.6, DY = 2.25, ZF = 0;
  const RAND = .1, MX = P.MX, FW = 1.6, NH = .8, ZFB = ZF - NH, NW = .34, CH = .58, SW = DX + 2 * RAND, SL = CH + DY + RAND, TILT = .4;
  const CLK = { W: 2.1, D: .7, H: 1.6, cv: .92, r: .52 }, CX0 = P.CX0, CZ0 = ZF;
  const KX0 = P.KX0, CW = 2.2, KZ = ZF, L = 1.65, AL = 68 * RAD_B, PL = 1.3, PU0 = .1, PWc = CW - .2;
  const CWK = P.CWK, CAK = 68 * RAD_B, DZ = P.DZ, IW = CWK - .14, IH = IW / 2.5, CLK2 = IH + .14, KX = P.KX, TIEF = 2 * CLK2 * Math.cos(CAK);
  const KPOS = [0, 1, 2].map(k => [KX, ZF - (2 - k) * DZ]);                           // k 0 hinten (oben im Bild) … 2 vorn
  const KXM = KX + CWK / 2, ZL = ZF + BET.linie.vorn;
  return { N, DX, DY, ZF, RAND, MX, FW, ZFB, NH, NW, CH, SW, SL, TILT, CLK, CX0, CZ0, KX0, CW, KZ, L, AL, PL, PU0, PWc, CWK, CAK, DZ, IW, IH, CLK2, KX, TIEF, KPOS, KXM, ZL, c0: .035,
    kasten: {
      monitor: [[MX - SW / 2, 0, ZFB - SL * Math.sin(TILT) - .05], [MX + SW / 2, NH + SL * Math.cos(TILT), ZF]],
      uhr: [[CX0, 0, CZ0 - CLK.D], [CX0 + CLK.W, CLK.H, CZ0]],
      kalender: [[KX0, 0, KZ - 2 * L * Math.cos(AL)], [KX0 + CW, L * Math.sin(AL), KZ]],
      schildchen: [[KX, 0, KPOS[0][1] - TIEF], [KX + CWK, CLK2 * Math.sin(CAK), ZF]]
    } };
}
// Punkte, die am Halt im Ausschnitt stehen sollen (aufgebaut): Kasten des Motivs mit Luft links und rechts, dazu die Bodenlinie davor (unten bündig im Ausschnitt)
export function fassungBet(G) {
  const R = BET.rahmen, K = G.kasten, box = ([a, b], l, r = l) => { const P = []; for (const x of [a[0] - l, b[0] + r]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) P.push([x, y, z]); P.push([a[0] - l, 0, G.ZL], [b[0] + r, 0, G.ZL]); return P; };
  return { titel: box(K.monitor, R.titel), uhr: box(K.uhr, R.uhr), kalender: box(K.kalender, R.kalender), beleg: box(K.schildchen, R.beleg, R.namen) };
}
// Weg der roten Linie (Tron, tron.js): von xs auf der Bodenlinie (dort kommt die Schiene der Seite an) je Gerät kurz nach hinten in die Mitte der Vorderkante seines Fußes (*_in, der Punkt ist
// im Gerät), daneben wieder heraus (*_aus) und auf der Bodenlinie weiter: Bildschirm, Uhr, Kalender; vor der Mitte der Schildchen (beleg) und rechts hinaus (ende; von dort rechnet buehne3d.js in
// der Ebene des Bildes weiter: rechts, hinunter).
export function wegBet(G, xs) {
  const { ZF, ZL, c0 } = G, S = BET.linie.stecker, zi = ZF - BET.linie.tief, w = (x, z, o = {}) => ({ p: [x, c0, z], ...o });
  const stecker = (x, n) => [w(x - S, ZL, { r: .3 }), w(x - S, ZF, { name: n + "_in", aus: true }), w(x - S, zi, { r: .12 }), w(x + S, zi, { r: .12 }), w(x + S, ZF, { name: n + "_aus", an: true }), w(x + S, ZL, { r: .3 })];
  return [w(xs, ZL, { name: "start" }), ...stecker(G.MX, "monitor"), ...stecker(G.CX0 + G.CLK.W / 2, "uhr"), ...stecker(G.KX0 + G.CW / 2, "kal"),
    w(G.KXM, ZL, { name: "beleg" }), w(G.KX + G.CWK + BET.rahmen.namen, ZL, { name: "ende" })];
}

// ---------- Haus 4b: Gestaltung (Atelier-Staffelei mit vier Tafeln: Deckblatt mit der Skizze des Baums, NOVUM, 100 Jahre Audi, Take the Gloves Off; Papierbaum daneben) ----------
// Feste Kamera, frontal (wie Kontakt), keine Fahrt: zwischen dem Fries der Schnittstellen und der Fahrt der Betreuung steht das Bild ruhig. Links die Staffelei groß, rechts dahinter der Baum,
// der Text rechts in einer Spalte (wie Shops). Maße der Staffelei und der Tafeln unverändert aus entwurf-2026-11/seite/gestaltung-raum-masse.js lage() (= staffelei.js).
// Geändert gegenüber der Szene: ohne Wand und Fenster (sie machten die Staffelei klein; die Modelle stehen frei auf dem Papier), der Baum steht frei rechts neben der Staffelei und erst NACH der
// Skizze auf (Entwurf, dann Umsetzung: was die Skizze zeigt, steht danach so da); ohne Lettern und freie Schrift (die Texte sind HTML).
export const GES = {
  // Tafeln: Breite SW, Höhe SH, Rand M (gestaltung-tafeln.js MASSE); Seitenverhältnis der Bilder (IAR, wie die Bilddateien)
  tafel: { d: { SW: 3.44, SH: 2.78, M: .24 }, n: { SW: 2.3, SH: 3.7, M: .17 } },
  iar: { plakat: 1109 / 1600, novum: 1109 / 1600, audi: 1600 / 1130 },
  // Baum: x Mitte, z Scharnier am Boden (er klappt von hinten hoch), s Maßstab gegenüber der Szene (dort stand er groß draußen vor dem Fenster)
  baum: { d: { x: 3.0, z: -.5, s: 1 }, n: { x: 1.9, z: -1.6, s: .7 } },
  kamera: { el: 7, fov: { d: 26, n: 40 } },
  // Ausschnitt (Breitbild): links ab dem Textrand der Seite + links px, rechts bis luft px vor der Textspalte (rechts), oben Anteil der Höhe; die Bodenlinie liegt unten bündig bei (1 − unten).
  // Hochkant: volle Breite, Text darunter (nur technisch).
  // links 90: im Klappen ragt die Tafel perspektivisch nach vorn und links über ihre Kante hinaus, sie bleibt so rechts der Schiene
  buehne: { links: 90, luft: 50, oben: .06, unten: .075, handy: { oben: .05, unten: .5, rand: 14 } },
  // rote Linie: Bodenlinie so weit vor dem Fuß der Staffelei (Einheiten); Halt des ersten Textes so weit rechts vom linken Ende der Ablage
  linie: { vorn: .4, ersterHalt: .3 },
  halte: [
    { name: "staffelei", weg: .85, oben: .2 },
    { name: "novum", weg: .55, oben: .2 },
    { name: "audi", weg: .55, oben: .2 },
    { name: "plakat", weg: .6, oben: .2 }
  ],
  // Aufbau der Staffelei beim Anrücken der Bühne (Fensterhöhen relativ zum Anschlag der Bühne): Bleistiftplan, Gerüst, die Staffelei steht auf, die Tafeln liegen auf
  aufbau: { von: -.95, bis: -.1 },
  // je Halt (Anteile seines Scrollwegs): an = der Punkt kommt auf der Ablage unter der Tafel an, ev = [Anfang, Ende] des Ereignisses (staffelei: Skizze, dann der Baum; sonst: die Tafel klappt
  // weg und gibt die nächste frei), danach Ruhe. Der Punkt fährt mit dem Ende des Halts weiter (plakat: bei ab).
  phase: { staffelei: { an: .36, ev: [.4, .88] }, novum: { an: .16, ev: [.2, .7] }, audi: { an: .16, ev: [.2, .7] }, plakat: { an: .16, ev: [.2, .7], ab: .86 } }
};
// Lage aller Teile (lage() aus gestaltung-raum-masse.js ohne Wand, Fenster und Überschrift; Baum aus GES.baum). Koordinaten: x rechts, z zum Betrachter, y oben.
export function lageGes(f) {
  const N = f === "n", MS = GES.tafel[f], R = Math.PI / 180;
  // Staffelei (lehnt FB, Stützbein FRr): Brett vom Scharnier ZB nach hinten; VB Ablage, HUB Luft unter den Tafeln, VS Unterkante der Tafeln, VH Kopfklemme (Maße entlang des Bretts)
  const ZB = 2.0, FB = 76 * R, FRr = 68 * R, SW = MS.SW, SH = MS.SH, MR = MS.M;
  const VB = N ? 1.72 : 1.92, HUB = .12, VS = VB + HUB, VH = VS + SH, GAP = .035;
  const RY = VH * Math.sin(FB), LEGL = RY / Math.sin(FRr), LEGW = .16, ZR = ZB - VH;
  const BWH = 2.2, FS = N ? .92 : 1.08, TSX = .3, LW = .15, MW = .13, CL = N ? .38 : .44, CH = .065, VT = VH - CH;
  const DL = -.046, DM = -.041, DQ = -.036, LIPW = N ? .98 : 1.3, LIPD = .3, LIPF = .05;
  const L0 = VB + SH * Math.sin(GAP) * Math.cos(FB) / Math.sin(FB);
  const yAb = L0 * Math.sin(FB), zAb = ZB - L0 * Math.cos(FB), zKl = ZB - VH * Math.cos(FB), zTaf = zKl + SH * Math.cos(FB), yTaf = VS * Math.sin(FB);
  const zFuss = zKl - LEGL * Math.cos(FRr);                                       // Fuß des Stützbeins
  // Laufbahn des Punktes: auf der Ablage (zL, yL), Enden der Ablage (xL, xR), Halte an den Werktafeln (xSt), Bodenlinie zF vor den Füßen
  const c0 = .035, zL = zTaf + .135, yL = yAb + c0 + .004, xL = -(LIPW + .13), xR = LIPW + .13, xSt = N ? [-.5, 0, .5] : [-.65, 0, .65], zF = ZB + GES.linie.vorn;
  const B = GES.baum[f];
  return { N, ZB, FB, FRr, SW, SH, MR, VB, HUB, VS, VH, GAP, RY, LEGL, LEGW, ZR, BWH, FS, TSX, LW, MW, CL, CH, VT, DL, DM, DQ, LIPW, LIPD, LIPF, L0, yAb, zAb, zKl, zTaf, yTaf, zFuss,
    c0, zL, yL, xL, xR, xSt, zF, docks: [xL + GES.linie.ersterHalt, ...xSt], XT: B.x, ZT: B.z, TS: B.s };
}
// Bildfläche je Werktafel (Tafelkoordinaten: u von links, v von der Klemme nach unten): das Bild mittig im Rand M, so groß wie sein Seitenverhältnis zulässt; Fläche der Skizze auf dem Deckblatt
export function bildflaecheGes(f, id) {
  const { SW, SH, M } = GES.tafel[f], ar = GES.iar[id], w = Math.min(SW - 2 * M, (SH - 2 * M) * ar), h = w / ar;
  return { id, u: (SW - w) / 2, v: (SH - h) / 2, w, h };
}
export const skizzeGes = f => { const { SW, SH, M } = GES.tafel[f]; return [M, M, SW - M, SH - M]; };
// Punkte, die im Ausschnitt stehen sollen (aufgebaut): Tafeln, Füße, Stützbein, Baum, die Bodenlinie davor (unten bündig)
export function fassungGes(G) {
  const P = [];
  for (const x of [-G.SW / 2, G.SW / 2]) P.push([x, G.RY + G.CH, G.zKl], [x, G.yTaf, G.zTaf]);
  for (const x of [-(G.FS + G.LW / 2), G.FS + G.LW / 2]) P.push([x, 0, G.ZB]);
  P.push([0, 0, G.zFuss], [G.xL - .1, 0, G.zF], [G.xR + .1, 0, G.zF]);
  const bx = .95 * G.TS;
  for (const x of [G.XT - bx, G.XT + bx]) P.push([x, 0, G.ZT], [x, 3.75 * G.TS, G.ZT]);
  return P;
}

// ---------- Haus 7: Werdegang (Treppe mit fünf Stufen, älteste unten; je Stufe ein Zeichen: Pixelkachel, Steuerkreuz, Laptop, Tangram, zwei Browserfenster) ----------
// Treppe und Zeichen aus der Szene (entwurf-2026-11/seite/werdegang.js, Maße werdegang-mass.js). Geändert: die Treppe steht von der Seite gesehen und steigt nach rechts oben (der Werdegang
// liest sich als Zeitfolge von links unten nach rechts oben), ihre Breite geht in die Tiefe; schmaler und mit kürzerer oberster Trittfläche (dort lag in der Szene die Seite „Womit ich arbeite“,
// hier steht sie als Text der Seite unter der Bühne). Feste Kamera ohne Fahrt (nach der Fahrt der Betreuung Ruhe), die ganze Treppe groß im Bild, sie steht beim Anrücken auf;
// je Halt klettert der Punkt eine Stufe hinauf, dann steht das Zeichen der Stufe auf. Der Text steht links oben in der freien Ecke über der Treppe.
// Koordinaten: x die Treppe hinauf (Setzstufe 1 bei x 0), y oben, z zum Betrachter (Vorderkante der Stufen bei z W/2).
export const WER = {
  // H Höhe einer Stufe, D Auftritt, W Breite (in die Tiefe), EXT Verlängerung der obersten Trittfläche hinter dem Zeichen der Stufe 5
  treppe: { d: { H: .92, D: 1.74, W: 2.5, EXT: .6 }, n: { H: .92, D: 1.74, W: 2.5, EXT: .6 } },
  // Zeichen: Maßstab gegenüber der Szene, Lage auf dem Auftritt (Anteil von der Setzstufe; Stufe 5: das Fensterpaar ist breiter), in der Tiefe (z der Mitte), Höhe ohne Maßstab (für den Ausschnitt)
  zeichen: { sc: 1.34, x: [.5, .5, .5, .5, .62], z: .15, hoch: [.8, .62, .74, .82, .72] },
  kamera: { el: 17, fov: { d: 16, n: 30 } },
  // rote Linie: Mittellinie über der Fläche (c0), so weit hinter der Vorderkante der Stufen (hinten), Ecken an den Stufen (klein, px)
  linie: { c0: .035, hinten: .16, klein: 10 },
  // Ausschnitt (Breitbild): links ab dem Textrand der Seite + links px, rechts bis rechts px vor der Ecke der Linie am Ausgang, oben und unten Anteile der Höhe (die Treppe steht unten bündig)
  buehne: { links: 90, rechts: 14, oben: .045, unten: .07, handy: { oben: .05, unten: .5, rand: 14 } },
  halte: [
    { name: "stufe1", weg: .55, oben: .12 },
    { name: "stufe2", weg: .5, oben: .12 },
    { name: "stufe3", weg: .45, oben: .12 },
    { name: "stufe4", weg: .5, oben: .12 },
    { name: "stufe5", weg: .45, oben: .12 }
  ],
  // Aufbau der Treppe beim Anrücken der Bühne (Fensterhöhen relativ zum Anschlag der Bühne): Gerüst, Stufe für Stufe hebt sich
  aufbau: { von: -1.0, bis: -.08 },
  // je Halt (Anteile seines Scrollwegs): an = der Punkt kommt vor dem Zeichen an (er klettert davor die Setzstufe hinauf), ev = [Anfang, Ende] des Ereignisses (das Zeichen steht auf); stufe5: ab = der Punkt läuft weiter
  phase: { stufe1: { an: .3, ev: [.32, .8] }, stufe2: { an: .22, ev: [.25, .75] }, stufe3: { an: .22, ev: [.25, .75] }, stufe4: { an: .22, ev: [.25, .75] }, stufe5: { an: .24, ev: [.27, .75], ab: .88 } }
};
// Lage aller Teile: Setzstufe k bei s(k), Ende der obersten Trittfläche SB, Vorderkante ZF, Linie ZL, Zeichen je Stufe (x Mitte, z, Höhe mit Maßstab)
export function lageWer(f) {
  const T = WER.treppe[f], { H, D, W, EXT } = T, NS = 5, s = k => (k - 1) * D, SB = NS * D + EXT, ZF = W / 2, Z = WER.zeichen;
  const zeichen = [1, 2, 3, 4, 5].map(k => ({ k, x: s(k) + D * Z.x[k - 1], z: Z.z, h: Z.hoch[k - 1] * Z.sc }));
  return { N: f === "n", NS, H, D, W, EXT, s, SB, ZF, ZB: -W / 2, ZL: ZF - WER.linie.hinten, c0: WER.linie.c0, SC: Z.sc, zeichen, docks: zeichen.map(q => q.x) };
}
// Punkte, die im Ausschnitt stehen sollen (aufgebaut): Vorderkante unten (unten bündig), Setzstufe 1, oberste Trittfläche hinten, die Zeichen mit ihrer Höhe
export function fassungWer(G) {
  const P = [[0, 0, G.ZF], [G.SB, 0, G.ZF], [0, G.H, G.ZF], [G.s(G.NS), G.NS * G.H, G.ZB], [G.SB, G.NS * G.H, G.ZB]];
  for (const q of G.zeichen) P.push([q.x, q.k * G.H + q.h, q.z]);
  return P;
}

// ---------- Haus 8: Zusammenarbeit (Prüfstrecke: Band mit Tor, die Karte fährt hindurch und bekommt den Haken; Teamtisch mit drei Arbeitsplätzen für Agentur, Unternehmen, Team) ----------
// Modelle aus der Szene (entwurf-2026-11/seite/zusammenarbeit-raum.js, Maße zusammenarbeit-mass.js und zusammenarbeit-raum-masse.js). Geändert: ohne Projekttafel und ohne Schrift im Raum (die Texte
// sind HTML in einer Spalte rechts), das Band läuft in die Tiefe (die Karte kommt von hinten auf den Betrachter zu und hält im Tor; so steht die Prüfstrecke hoch und groß links neben dem Text),
// der Tisch steht rechts daneben, die drei Plätze enger (tisch.abstand). EINE feste Kamera (frontal, sehr lange Brennweite), mittig zwischen Band und Tisch; jedes Motiv füllt am Halt den Ausschnitt
// über einen eigenen Bildausschnitt (Maßstab und Verschiebung, rein zweidimensional): zwischen band und agentur zieht das Bild zurück und schiebt sich zum Tisch (ablauf.js zusPan), die Linie
// bekommt dieselbe Abbildung. Beim Anrücken dreht sich der Blick leicht um das Band ein (kamera.schwenk, ablauf.js zusSchwenk), bevor die Linie dort ankommt.
// Koordinaten: x rechts, y oben, z zum Betrachter; Tor in der Ebene z = 0 bei x 0, Band von z ZB0 (hinten) bis ZB1 (vorn), Tisch von X0 bis X1 (Mitte TX, Tiefe um TZ).
export const ZUS = {
  // Karte (Breite, Höhe; ohne Satz, mit stiller Seitenzeichnung), Pfosten des Tors, Höhe des Sturzes, Weg der Karte hinter dem Tor, Bandlänge vor dem Tor
  band: { CW: 2.35, CH: 1.35, PO: .28, balken: .16, anlauf: 3.0, vorn: .9 },
  // Tisch: Abstand der Plätze, Rand außen vom äußeren Platz bis zur Tischkante, Höhe, halbe Tiefe, Breite der Anzeige der Monitore, Lücke zwischen Tor und Tisch
  tisch: { abstand: 2.35, rand: 1.15, HT: 1.25, tiefe: 1.3, monitor: 1.85, luecke: 3.0 },
  // rote Linie: so weit vor dem Bandende am Boden, so weit hinter der Tischkante auf der Platte, Höhe über der Fläche, Ecken am Tisch (px am Halt)
  linie: { vorn: .2, kante: .06, c0: .035, klein: 12 },
  // L: Abstand der Kamera (nur die Stärke der Perspektive; die Größe macht der Bildausschnitt), schwenk: Drehung des Blicks um das Band zu Beginn des Anrückens (Grad, von links)
  kamera: { el: 26, fov: { d: 8, n: 12 }, L: 46, schwenk: 9 },
  // Ausschnitt (Breitbild): links ab dem Textrand der Seite + links px, rechts bis luft px vor der Textspalte, oben und unten Anteile der Höhe; jedes Motiv steht darin mittig
  buehne: { links: 40, luft: 56, oben: .07, unten: .08, handy: { oben: .05, unten: .5, rand: 14 } },
  halte: [
    { name: "band", weg: .7, oben: .2 },
    { name: "agentur", weg: .55, oben: .2 },
    { name: "unternehmen", weg: .6, oben: .2 },
    { name: "team", weg: .55, oben: .2 }
  ],
  // Aufbau beim Anrücken der Bühne (Fensterhöhen relativ zum Anschlag der Bühne): Band, Tor, Tisch, Monitore und Schreibtischdinge stehen auf, der Blick dreht sich ein
  aufbau: { von: -1.0, bis: -.1 },
  // je Halt [Ankunft, Ende des Ereignisses] als Anteile seines Scrollwegs (ablauf.js ZUS_SZ). band: der Punkt hält links vor dem Tor, dann fährt die Karte hindurch und bekommt den Haken;
  // agentur: bis zur Ankunft zieht das Bild zum Tisch (der Punkt fährt mit), dann geht der Bildschirm des Platzes an; unternehmen, team: der Punkt läuft zum Platz, der Bildschirm geht an.
  // ab: Anteil des Halts team, ab dem der Punkt rechts hinunter und hinaus läuft
  phase: { band: [.3, .75], agentur: [.45, .72], unternehmen: [.25, .6], team: [.25, .6], ab: .88 }
};
// Lage aller Teile (Karte und Tor wie zusammenarbeit-mass.js format("d"); Band quer: halbe Breite BXh, Karte fährt von ZC0 nach ZCE)
export function lageZus(f) {
  const B = ZUS.band, T = ZUS.tisch, L = ZUS.linie, { CW, CH, PO } = B;
  const FZ = .12, BK = .26, ZG = 0, BXh = CW / 2 + .25, FO = BXh + PO + .12, HP = Math.max(1.3, CH + .34), XG = 0;
  const ZCE = ZG + .05, ZC0 = ZG - B.anlauf, ZB0 = ZC0 - BK - .4, ZB1 = ZG + B.vorn, zL = ZB1 + L.vorn;
  const TW = T.abstand + T.rand, X0 = FO + T.luecke, TX = X0 + TW, X1 = TX + TW, TZ = zL - .08 - T.tiefe;   // Vorderkante des Tisches knapp hinter der Bodenlinie
  const mon = monitorMass({ breite: T.monitor, neigung: .1 });
  return { N: f === "n", CW, CH, PO, HP, BALKEN: B.balken, FO, XG, BXh, FZ, BK, ZG, ZC0, ZCE, ZB0, ZB1, Y0: .008,
    zL, c0: L.c0, bandHalt: XG - CW / 2 - .14, piv: [0, 0, (ZB0 + ZB1) / 2],
    HT: T.HT, ZF: T.tiefe, ZB: -T.tiefe, TW, X0, X1, TX, TZ, LW: .18, platz: [-1, 0, 1].map(i => TX + i * T.abstand), DXM: T.monitor, MZ: -.1, mon,
    zTop: TZ + T.tiefe - L.kante };
}
// Punkte, die im Ausschnitt stehen sollen: band (Tor, Band, die Karte am Anfang ihres Wegs, Bodenlinie davor), tisch (Tisch, Oberkanten der Monitore, Bodenlinie davor)
export function fassungZus(G) {
  const band = [[-G.FO, G.HP + G.BALKEN, G.ZG], [G.FO, G.HP + G.BALKEN, G.ZG], [-G.BXh, 0, G.ZB0], [G.BXh, 0, G.ZB0], [-G.CW / 2, G.CH, G.ZC0], [G.CW / 2, G.CH, G.ZC0],
    [-G.FO, 0, G.zL], [G.FO, 0, G.zL]];
  const zM = G.TZ + G.MZ - G.mon.zurueck, top = G.HT + G.mon.hoeheOben;
  const tisch = [[G.X0, 0, G.zL], [G.X1, 0, G.zL], [G.X0, G.HT, G.TZ + G.ZB], [G.X1, G.HT, G.TZ + G.ZB]];
  for (const x of G.platz) tisch.push([x - G.DXM / 2, top, zM], [x + G.DXM / 2, top, zM]);
  return { band, tisch, alle: [...band, ...tisch] };
}

// ---------- Haus 9: Kontakt (Tafel mit Klappkarte, wie entwurf-2026-11/seite/kontakt.js und kontakt-mass.js) ----------
// Die letzte Szene der Seite. Eine Tafel aus Papier (zwei Pfosten, Tafelfläche) steht aus dem Papier auf, darauf eine Klappkarte (Falz senkrecht in der Mitte); beim Aufbau klappt das Blatt zu,
// am Halt karte klappt es auf. Überschrift, Satz und Kontaktwege stehen als HTML auf der Karte (Lage aus der Projektion der Kartenecken, seite.js ART.kon). Feste Kamera, frontal.
// Geändert gegenüber der Szene: Karte etwas höher (H 340 statt 300, Platz für die Überschrift als HTML), Pfosten etwas kürzer (fuss .9 statt 1.0), keine Drucke im Modell (die Texte sind HTML).
export const KON = {
  // Karte in Entwurfs-px (k Welt je E-px), Falz bei x = falz; Tafel: Rand um die Karte, Breite der Pfosten, Höhe der Pfosten (Unterkante der Tafelfläche) in Welteinheiten
  mass: { k: 1 / 150, W: 1000, H: 340, falz: 500, rand: .45, pfosten: .32, fuss: .9 },
  // Innenabstand der Texte auf der Karte (E-px)
  innen: { x: 46, y: 42 },
  kamera: { el: 7, fov: { d: 22, n: 34 } },
  // Ausschnitt (Breitbild): links/rechts px innerhalb der Schiene bzw. des Ausgangs der Linie, oben/unten Anteile der Bühnenhöhe (die Bodenlinie liegt unten bündig)
  buehne: { innen: 64, oben: .08, unten: .16, handy: { oben: .05, unten: .5, rand: 14 } },
  // Ecken der Linie an der Tafel (px): klein am Kartenrand, sonst LINIE.radius
  linie: { klein: 12 },
  halte: [
    { name: "karte", weg: .8, oben: .2 },
    { name: "wege", weg: .8, oben: .55 }
  ],
  // Aufbau beim Anrücken der Bühne (Fensterhöhen relativ zum Anschlag der Bühne): Gerüst, die Tafel steht auf, das Blatt klappt zu
  aufbau: { von: -.95, bis: -.12 },
  // Anteile des Scrollwegs je Halt. karte: an = der Punkt steckt am Kartenrand, auf = die Karte klappt auf, text = Überschrift und Satz erscheinen (der Punkt ist dann ihr Schlusspunkt).
  // wege: text = die Kontaktwege erscheinen, los = der Punkt löst sich von der Karte (oben aus der Karte, im Rand nach rechts, am rechten Pfosten hinunter; Ende des Halts: am Boden)
  phase: { karte: { an: .3, auf: [.32, .66], text: .6 }, wege: { text: .04, los: .56 } }
};
// Lage der Tafel und der Karte (Welt). Die Tafel steht mit der Vorderseite bei z = 0, die Karte liegt mittig darauf; Linie C0 vor der Fläche.
export function lageKon() {
  const M = KON.mass, k = M.k, cw = M.W * k, ch = M.H * k;
  const kx0 = -cw / 2, kx1 = cw / 2, ky0 = M.fuss + M.rand, ky1 = ky0 + ch;
  const bw = cw + 2 * M.rand, bx0 = -bw / 2, bx1 = bw / 2, by1 = ky1 + M.rand;
  return { M, k, cw, ch, kx0, kx1, ky0, ky1, bw, bx0, bx1, by1, ZB: 0, C0: .035, falzX: kx0 + M.falz * k,
    X: px => kx0 + px * k, Y: py => ky1 - py * k,                              // E-px der Karte → Welt
    xl: bx0 + M.pfosten / 2, xr: bx1 - M.pfosten / 2, yRand: ky1 + M.rand / 2 };  // Linie vor den Pfosten, im oberen Rand der Tafel
}
// Punkte, die im Ausschnitt stehen sollen: die ganze Tafel und der Boden davor
export function fassungKon(G) {
  const P = [];
  for (const x of [G.bx0, G.bx1]) for (const y of [0, G.by1]) P.push([x, y, 0], [x, y, .05]);
  P.push([G.bx0, 0, .4], [G.bx1, 0, .4]);
  return P;
}
