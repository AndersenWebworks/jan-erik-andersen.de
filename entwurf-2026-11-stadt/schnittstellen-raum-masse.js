// Stellgrößen und Maße der Raumfassung der Szene „schnittstellen“ (zweite Runde, 12.11.2026: die alte Szene schnittstellen.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene: schnittstellen-raum.js, Rezept: werkzeug/haltepunkte/schnittstellen-raum.mjs. Reine Daten und Rechnung ohne three.js, ohne DOM, ohne Schrift: Szene, Rezept (Kamera) und
// stationen.js (Insel) rechnen dieselben Zahlen.
//
// So ändern: eine Zahl hier ändern, dann im Seitenordner
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["schnittstellen"]}' werkzeug/haltepunkte-bauen.mjs schnittstellen --rezept werkzeug/haltepunkte/schnittstellen-raum.mjs --aus haltepunkte/schnittstellen-raum.js --ohne-register
// Koordinaten wie schnittstellen.js: x rechts, z zur Kamera (vorn = +z), y oben.
//
// Aufbau der Datei:
//   lage(f)        Lage aller Modelle je Format, unverändert aus schnittstellen.js (Block „Lage“); das Leporello entfällt (es trug nur Text)
//   BAU, ZEIT      Bauzustand je Halt (wie die alte Szene) und Zeitfenster der freien Schrift in b; die Modellzeiten (TT) stehen in der Szene
//   KAM, TAFEL     je Inhaltshalt die Kamera (Stand der alten Szene, frontal) und eine gedachte Tafel senkrecht zur Blickachse; darauf stehen Satz, Kopf, Beleg in Bildpunkten des
//                  Bezugsfensters (FENSTER), daraus die Lage im Raum. Die große Zeile (Halt login) steht als stehende Zeile (K.word) auf dem Boden vor dem Brett.
//   SCHILD         Namen der drei Geräte als freie Schilder über den Geräten (sie standen auf den Fronten)
//   weg(f, out, inn)  Wegpunkte des Tron-Weges, unverändert aus schnittstellen.js (WEG)
//   INSEL          unverändert die Werte der ersten Runde (stationen.js: SCHLEIFE und BLATT sind damit gerechnet)
import { SEITEN, GERAETE } from "./inhalt/schnittstellen.js";

const RAD = Math.PI / 180;
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
export const FOV = { d: 32, n: 44 };
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };
export const INK = "#303033", GRAU = "#66666b";
// Satz: Gewicht 300, Zeilenabstand 1,55; Kopf und Beleg kleiner, Gewicht 500, grau; große Zeile sehr fett
export const TITEL = { satz: 300, satzLh: 1.55, klein: 500, fett: 900 };
export const NAMEN = ["geraete", "erp", "wbg", "login"];
export const ORD = ["eingang", ...NAMEN, "ausgang"];

// ---------- Lage der Modelle je Format (aus schnittstellen.js, unverändert) ----------
export function lage(f) {
  const N = f === "n", DEG = RAD, LW = 4.4, hh = 16 * DEG, A0 = [2.0, 7.1];
  const STEP = LW * Math.cos(hh);
  const M1X = N ? -2.8 : -4.0, DW = 2.8, DH = 1.5, DD = 1.5, DEVX = [-.9, 2.3, 5.6];
  const SOCK = [.26, .74];
  const SWM = N ? 2.8 : 3.6, TR = N ? 2.0 : 2.3, LBW = 2.4, LBH = 2.5;
  const BZF = 3.3, BZB = -3.0, BH = .5;
  const XC0 = A0[0] + 2 * STEP + .1;
  const ZR = -2.2, ZL = -2.0, TZ = .8, M2X = XC0 + SWM / 2 + .1, TX = XC0 + (N ? 2.5 : 3.3), LGX = TX + (N ? 2.6 : 3.0);
  const BX0 = DEVX[0] - .5, BX1 = Math.max(DEVX[2] + DW + .5, LGX + LBW / 2 + .5);
  const sockX = (i, k) => DEVX[i] + DW * SOCK[k];
  const FW = 1.5, FD = .6;
  const IE = 2, IB = 1;
  // Website-Bildschirm (monitor in der Szene): Schirm SW = DX + .4 breit, Oberkante rund NH + SL über dem Hals
  const DX1 = SWM - .4, DY1 = DX1 / 1.6, M1TOP = .75 + .58 + DY1 + .1, M1W = DX1 + .4;
  const DX2 = N ? 2.0 : SWM - .4, DY2 = N ? 2.6 : DX2 / 1.6, M2TOP = BH + .75 + .58 + DY2 + .1, M2W = DX2 + .4;
  return { N, LW, hh, A0, STEP, M1X, DW, DH, DD, DEVX, SOCK, SWM, TR, LBW, LBH, BZF, BZB, BH, XC0, ZR, ZL, TZ, M2X, TX, LGX, BX0, BX1, sockX, FW, FD, IE, IB, DX1, DY1, M1TOP, M1W, DX2, DY2, M2TOP, M2W };
}

// ---------- Bauzustand und Zeitfenster ----------
// eingang .10 (statt .15): die Geräte stehen erst im Ereignis des Halts geraete auf (Szene TT.dev, Kabel TT.cab1), nicht schon vor der Ankunft
export const BAU = { eingang: .10, geraete: .30, erp: .50, wbg: .70, login: .90, ausgang: .90 };
// Ereignisse (s) und Fahrten (s). Pacing (13.11.2026, Erik: „manche animationen wie die kabel laufen zu schnell ab im verhältnis“): die Ereignisse sind länger als in der alten Szene (3,0 / 2,5 / 2,0 / 1,6 s),
// jede Teilbewegung hat in der Szene (schnittstellen-raum.js, TT) ein Zeitfenster in Sekunden ab Ereignisbeginn (bS unten); Regel in werkzeug/README.md, Abschnitt „Pacing der Ereignisse“.
export const EREIGNIS_SEK = { geraete: 4.6, erp: 5.1, wbg: 4.3, login: 4.3 };
// Sekunden im Ereignis eines Halts → b. Die Uhr der Halte (kern.js haltAt) läuft im Ereignis nicht ganz gleichmäßig (ye = y + .35 · (sm(y) − y): Anfang und Ende 35 % langsamer), das gilt hier mit.
// Ereignisbeginn: b des vorigen Halts, bei login der Zielwert des aufbau der Fahrt (ZEIT.login.fahrt, die Fahrt baut die große Zeile).
const B_FAHRT_LOGIN = .716, VOR = { geraete: BAU.eingang, erp: BAU.geraete, wbg: BAU.erp, login: B_FAHRT_LOGIN };
const yeU = y => { y = Math.max(0, Math.min(1, y)); return y + .35 * (y * y * (3 - 2 * y) - y); };
export const bS = (halt, s) => +(VOR[halt] + (BAU[halt] - VOR[halt]) * yeU(s / EREIGNIS_SEK[halt])).toFixed(4);
// Freie Schrift (über b): Schilder mit den Gerätefronten (Szene TT.dev); Sätze kurz nach dem Ereignisbeginn des Halts; wbg: Kopf vor dem Satz; login: die große Zeile steht in der Fahrt
// zum Halt auf (fahrt: Zielwert des aufbau im Rezept, Fenster gross), danach im Ereignis die Tafel (rise: Fenster in Sekunden, nach hinten gerückt, damit die Zeile vor ihr steht),
// der dünne Satz und zuletzt mit den Kabeln der Beleg. Die Texte (on, fade) stehen unverändert in b: sie kommen auch nach der Verlängerung der Ereignisse früh (0,1 bis 0,3 s nach der Ankunft).
export const ZEIT = {
  geraete: { satz: { on: .11, fade: .04 } },
  erp: { satz: { on: .305, fade: .04 } },
  wbg: { kopf: { on: .505, fade: .03 }, satz: { on: .515, fade: .04 } },
  login: { gross: { t0: .70, d: .015 }, fahrt: B_FAHRT_LOGIN, rise: [bS("login", .1), +(bS("login", .8) - bS("login", .1)).toFixed(4)], satz: { on: .725, fade: .035 }, beleg: { on: .80, fade: .03 } }
};
export const FAHRT_SEK = { d: [2.5, 2.0, 2.5, 2.0, 3.4], n: [2.5, 2.0, 2.5, 2.0, 3.4] };

// ---------- Texte (wörtlich aus inhalt/schnittstellen.js) ----------
export const GROSS = "Niemand pflegt etwas zweimal.";
const T3 = SEITEN[3].text, dünn = T3.endsWith(" " + GROSS) ? T3.slice(0, T3.length - GROSS.length - 1) : T3;
export const SATZ = { geraete: SEITEN[0].text, erp: SEITEN[1].text, wbg: SEITEN[2].text, login: dünn };
export const KOPF = SEITEN[2].kopf, BELEG = SEITEN[3].beleg;
export { GERAETE };
const EM_SATZ = .44;                // mittlere Zeichenbreite des Satzes in em (Schätzung der Zeilenzahl; die Szene bricht mit der echten Schrift um und hält bei „top“ die Oberkante)
const EM_GROSS = 16.4;              // Breite der großen Zeile in em (Inter 900, opsz 32, Schätzung; die Szene misst und passt die Höhe an)

// ---------- Kamera je Halt ----------
// Breitbild: die Stellungen der alten Szene (Abstand und Höhe), aber frontal (az 0; die alte Szene schaute ±16° schräg auf die Falzseiten) und mit dem Blickpunkt so, dass links und rechts
// Platz für die Schrift ist: geraete zeigt Bildschirm, Brett und die drei Geräte (Satz davor auf dem Boden), erp alle drei Geräte ganz (Korrekturrunde: el 22 statt 26, Blickpunkt höher; Satz oben im Bild über den Geräten; die Bogenkante läuft dann unter den Schildern statt durch sie; näher
// geht es nicht: die Geräte stehen so dicht, dass der Bildrand sonst „Bewerbungen“ samt Schild schneidet; der Bildschirm der Website bleibt links außerhalb), wbg Portal und Drehteller (Spalte rechts des Bildschirms; die Warenwirtschaft bleibt links außerhalb), login Portal, Drehteller und Tafel mit der großen Zeile davor.
// Hochkant: die Stellungen der alten Szene, frontal.
export const KAM = {
  d: { geraete: { ziel: [1.05, .9, 2.0], L: 17.5, el: 26 }, erp: { ziel: [6.65, 1.6, 2.0], L: 16.5, el: 22 }, wbg: { ziel: [15.65, 1.7, -.5], L: 13.6, el: 29 }, login: { ziel: [17.75, .6, .6], L: 18.0, el: 25 } },
  n: { geraete: { ziel: [4.1, 1.5, 5.9], L: 19.4, el: 34 }, erp: { ziel: [8.5, 1.6, 5.9], L: 14.5, el: 36 }, wbg: { ziel: [12.5, 1.6, 5.8], L: 14.6, el: 36 }, login: { ziel: [16.9, 1.6, 5.9], L: 14.8, el: 34 } }
};
export function kamera(f, k) {
  const e = k.el * RAD, Fe = FENSTER[f];
  return { ziel: k.ziel.slice(), L: k.L, el: k.el, pos: [k.ziel[0], k.ziel[1] + k.L * Math.sin(e), k.ziel[2] + k.L * Math.cos(e)], hx: k.L * Math.tan(FOV[f] / 2 * RAD) * Fe.w / Fe.h };
}
// Tafel: gedachte Ebene senkrecht zur Blickachse durch den Punkt anker. punkt(px, py): Ort im Raum zu einem Bildpunkt des Bezugsfensters; bild(P): Bildpunkt und Tiefe eines Orts;
// ppu: Bildpunkte je Einheit auf der Tafel; X, Y: Achsen der Tafel (rechts, oben)
export function tafel(f, kam, anker) {
  const e = kam.el * RAD, se = Math.sin(e), ce = Math.cos(e), Fe = FENSTER[f], tv = Math.tan(FOV[f] / 2 * RAD), th = tv * Fe.w / Fe.h, c = kam.pos;
  const tiefeVon = Pt => -(Pt[1] - c[1]) * se - (Pt[2] - c[2]) * ce;
  const bild = Pt => { const d = tiefeVon(Pt), u = (Pt[1] - c[1]) * ce - (Pt[2] - c[2]) * se; return [Fe.w / 2 * (1 + (Pt[0] - c[0]) / (d * th)), Fe.h / 2 * (1 - u / (d * tv)), d]; };
  const tiefe = tiefeVon(anker);
  const punkt = (px, py) => { const a = (px / Fe.w * 2 - 1) * th * tiefe, b = (1 - py / Fe.h * 2) * tv * tiefe; return [c[0] + a, c[1] - tiefe * se + b * ce, c[2] - tiefe * ce - b * se]; };
  // Ort auf der Höhe y0 (Boden: 0) unter dem Bildpunkt (Strahl der Kamera)
  const boden = (px, py, y0 = 0) => { const a = (px / Fe.w * 2 - 1) * th, b = (1 - py / Fe.h * 2) * tv, dy = -se + b * ce, d = (y0 - c[1]) / dy; return [c[0] + d * a, y0, c[2] + d * (-ce - b * se)]; };
  return { tiefe, ppu: Fe.h / (2 * tiefe * tv), punkt, bild, boden, X: [1, 0, 0], Y: [0, ce, -se], el: kam.el };
}

// ---------- Schilder der Geräte: freie Flächen über den Geräten ----------
// B: linker Punkt der Grundlinie (über der linken Vorderkante, hinter der Front über dem Deckel), Fläche um 90° − el geneigt: el der Halte geraete und erp (beide 26°), die Schilder stehen dort senkrecht zur Blickachse
export const SCHILD = { d: { e: .19, el: 26, y: 2.55, dz: -.75, dx: .05, wt: 600 }, n: { e: .22, el: 35, y: 2.55, dz: -.75, dx: .05, wt: 600 } };

// ---------- Tafel je Halt: anker und die Blöcke in Bildpunkten des Bezugsfensters ----------
//   satz { x linke Kante, y Grundlinie der LETZTEN Zeile oder top Oberkante der ersten Zeile (oben: die Szene hält die Oberkante bei anderer Zeilenzahl), breite, px }, kopf / beleg { x, y Grundlinie, breite, px } (eine Zeile, grau, Gewicht 500),
//   gross { x0, x1 Bildpunkte der Zeilenbreite auf dem Boden, y Grundlinie im Bild } (stehende Zeile auf dem Boden; die Szene rechnet die Höhe aus der gemessenen Breite)
const TAFEL = {
  d: {
    // Satz vor dem Brett auf dem Boden (Tafel durch den Bodenpunkt z 5.8), linke Kante im Bild bündig mit der linken Vorderkante des ersten Geräts. Die Tafel steht senkrecht zur Blickachse und schneidet den Boden in der
    // Bildzeile ihres Ankers (z 4.9: Zeile 664): was darunter lag, steckte im Boden, die dritte Zeile (Grundlinie 684) fehlte (Befund 12.11.2026). Bei z 5.8 liegt die Bodenzeile bei 718, die letzte Grundlinie rund 0,28 über dem Boden
    geraete(G, T0) { const T = T0([G.DEVX[0], 0, 5.8]), x = T.bild([G.DEVX[0], 0, 0])[0]; return { T, satz: { x, y: 684, breite: 540, px: 17 } }; },
    // Satz oben im Bild über den Geräten (Korrekturrunde 12.11.2026: unter dem Brett war er klein und das obere Drittel leer), linke Kante bündig mit dem Schild des ersten Geräts, 24 px, zwei Zeilen (Breite 940; bei 800 stand „dazu.“ allein in der dritten); Tafel durch den Blickpunkt
    erp(G, T0) { const T = T0(KAM.d.erp.ziel), x = T.bild([G.DEVX[0] + SCHILD.d.dx, SCHILD.d.y, SCHILD.d.dz])[0]; return { T, satz: { x, top: 160, breite: 940, px: 24 } }; },
    // Spalte rechts neben dem Schirm des Portals auf dessen Ebene (z ZR): Kopf 30 px über der Oberkante der Anzeige (Korrekturrunde: die Kante des Bogens lief sonst knapp unter der letzten Satzzeile durch), Satz darunter
    wbg(G, T0) { const xl = G.M2X + G.M2W / 2 + .45, T = T0([xl, 2, G.ZR]), p = T.bild([xl, G.M2TOP - .1, G.ZR]), x1 = T.bild([19.6, 0, G.ZR])[0];
      const yK = p[1] + .74 * 15.5 - 30; return { T, kopf: { x: p[0], y: yK, breite: x1 - p[0], px: 15.5 }, satz: { x: p[0], top: yK + 24, breite: x1 - p[0], px: 17 } }; },
    // Große Zeile stehend auf dem Boden vor dem Brett (z 4.4, im Bild frei unter der Vorderkante des Bretts) von der linken Kante des Portals bis zur rechten Brettkante; dünner Satz und Beleg
    // rechts neben der Tafel auf deren Ebene, Satz mit der Oberkante der Tafel bündig und ganz über der Kante des Bogens (dy 78: der Beleg steht wie zuvor unter ihr), große Zeile z 4,9 (war 4,65; die Grundlinie steht seit 12.11.2026 um die Unterlänge über dem Scharnier, damit p und g nicht im Boden stecken, z gleicht das aus; frei unter der Kante des Bogens der Brettkante)
    login(G, T0) { const xl = G.LGX + G.LBW / 2 + .5, T = T0([xl, 1.5, G.ZL]), p = T.bild([xl, G.BH + G.LBH, G.ZL]), x1 = T.bild([23.6, 0, G.ZL])[0];
      return { T, satz: { x: p[0], top: p[1] - 18, breite: x1 - p[0], px: 17 }, beleg: { x: p[0], dy: 78, breite: x1 - p[0], px: 15.5 }, gross: { xw0: 11.6, xw1: 19.4, z: 4.9 } }; }
  },
  n: {
    geraete(G, T0) { const T = T0([G.DEVX[0], 0, 5.9]); return { T, satz: { x: 24, y: 330, breite: 342, px: 15.5 } }; },
    erp(G, T0) { const T = T0([G.DEVX[G.IE], 0, 5.9]); return { T, satz: { x: 24, y: 330, breite: 342, px: 15.5 } }; },
    wbg(G, T0) { const T = T0([G.M2X, 0, 5.8]); return { T, kopf: { x: 24, y: 230, breite: 342, px: 14 }, satz: { x: 24, y: 400, breite: 342, px: 15.5 } }; },
    login(G, T0) { const T = T0([G.LGX, 0, 5.9]); return { T, satz: { x: 24, y: 300, breite: 342, px: 15.5 }, beleg: { x: 24, y: 340, breite: 342, px: 14 }, gross: { xw0: G.LGX - 1.4, xw1: G.LGX + 4.2, z: 6.6 } }; }
  }
};
export function halt(f, nm, G) {
  const kam = kamera(f, KAM[f][nm]), S = TAFEL[f][nm](G, anker => tafel(f, kam, anker)), T = S.T, lh = TITEL.satzLh;
  const H = { name: nm, kam, tafel: T, el: kam.el };
  const s = S.satz, e = s.px / T.ppu, maxEm = s.breite / s.px, zeilen = Math.ceil(SATZ[nm].length * EM_SATZ / maxEm * 1.06);
  if (s.top !== undefined) s.y = s.top + .76 * s.px + (zeilen - 1) * lh * s.px;
  if (S.beleg && S.beleg.dy !== undefined) S.beleg.y = s.y + S.beleg.dy;
  H.satz = { text: SATZ[nm], e, px: s.px, maxEm, B: T.punkt(s.x, s.y), zeilen, oben: s.top !== undefined, bild: [s.x, s.y - ((zeilen - 1) * lh + .76) * s.px, s.x + s.breite, s.y + .24 * s.px] };
  const zeile = (q, text) => q ? { text, e: q.px / T.ppu, px: q.px, maxEm: q.breite / q.px, B: T.punkt(q.x, q.y), bild: [q.x, q.y - .76 * q.px, q.x + q.breite, q.y + .24 * q.px] } : null;
  H.kopf = zeile(S.kopf, KOPF); H.beleg = zeile(S.beleg, BELEG); if (H.beleg) H.beleg.folgt = S.beleg.dy !== undefined;   // folgt: steht dy unter der letzten Zeile des Satzes
  if (S.gross) {
    // stehende Zeile: Grundlinie am Boden bei (xw0, 0, z), Breite xw1 − xw0; Höhe e aus der Breite; Bildgröße aus der Tiefe dieses Bodenpunkts
    const g = S.gross, W = g.xw1 - g.xw0, e = W / EM_GROSS, el = kam.el * RAD, q = T.bild([g.xw0, 0, g.z]), ppu = FENSTER[f].h / (2 * q[2] * Math.tan(FOV[f] / 2 * RAD));
    H.gross = { text: GROSS, B: [g.xw0, 0, g.z], W, e, px: e * ppu, zb: g.z, ang: Math.PI / 2 - el, bild: [q[0], q[1] - .76 * e * ppu, T.bild([g.xw1, 0, g.z])[0], q[1] + .24 * e * ppu] };
  }
  // Umgrenzung der Schrift im Raum (Motiv, Insel)
  const pts = [];
  for (const b of [H.satz, H.kopf, H.beleg]) if (b) for (const [px, py] of [[b.bild[0], b.bild[1]], [b.bild[2], b.bild[1]], [b.bild[0], b.bild[3]], [b.bild[2], b.bild[3]]]) pts.push(T.punkt(px, py));
  if (H.gross) { const g = H.gross, ce = Math.cos(kam.el * RAD), se = Math.sin(kam.el * RAD); for (const x of [g.B[0], g.B[0] + g.W]) { pts.push([x, 0, g.zb]); pts.push([x, .8 * g.e * ce, g.zb - .8 * g.e * se]); } }
  H.ext = { x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])), z0: Math.min(...pts.map(p => p[2])), z1: Math.max(...pts.map(p => p[2])) };
  return H;
}

// Motive der Halte (Modelle, Szenenkoordinaten) für das Rezept; die Schrift kommt in masse() dazu
const MOTIV = G => ({
  geraete: [[G.M1X - G.M1W / 2, 0, -G.DD], [G.DEVX[2] + G.DW, G.M1TOP, G.FD]],
  erp: [[G.DEVX[G.IE] - .2, 0, -G.DD], [G.DEVX[G.IE] + G.DW + .2, G.DH + G.BH, .7]],
  wbg: [[G.M2X - G.M2W / 2, 0, G.ZR - .3], [G.TX + G.TR, G.M2TOP, G.TZ + G.TR]],
  login: [[G.M2X - G.M2W / 2, 0, G.ZR - .3], [G.LGX + G.LBW / 2, G.M2TOP, G.TZ + G.TR]]
});
export function masse(f) {
  const G = lage(f), halte = {}, boxen = {}, mot = MOTIV(G);
  for (const nm of NAMEN) {
    const H = halte[nm] = halt(f, nm, G), m = mot[nm], x = H.ext;
    boxen[nm] = [[Math.min(m[0][0], x.x0), 0, Math.min(m[0][2], x.z0)], [Math.max(m[1][0], x.x1), Math.max(m[1][1], x.y1), Math.max(m[1][2], x.z1)]];
  }
  const schild = G.DEVX.map(x => [x + SCHILD[f].dx, SCHILD[f].y, SCHILD[f].dz]);
  const sheet = { x0: -9.5, x1: Math.max(f === "n" ? 20 : 26, G.BX1 + 1.8, ...NAMEN.map(nm => halte[nm].ext.x1 + 1.5)), z0: -7, z1: 19 };
  // Inhalt, wie ihn kern.js contentRect etwa misst (Teile in allen Bauzuständen, alle Drucke)
  const inhalt = {
    x0: Math.min(G.M1X - G.M1W / 2, ...NAMEN.map(nm => halte[nm].ext.x0)), x1: Math.max(G.BX1, ...NAMEN.map(nm => halte[nm].ext.x1)),
    z0: Math.min(G.BZB, G.ZR - G.M2TOP, ...NAMEN.map(nm => halte[nm].ext.z0)), z1: Math.max(G.BZF, G.FD, ...NAMEN.map(nm => halte[nm].ext.z1))
  };
  return { f, G, halte, boxen, schild, sheet, inhalt, top: Math.max(G.M2TOP, ...NAMEN.map(nm => halte[nm].ext.y1)) };
}

// ---------- Tron-Weg des Punktes: Wegpunkte (unverändert schnittstellen.js WEG; tron.js rechnet die Linie) ----------
export function weg(f, out, inn, M = masse(f)) {
  const G = M.G, N = G.N, { M1X, FW, FD, BX0, BX1, BH, DEVX, DW, IE, TX, TR, M2X, LGX, BZB } = G;
  const c0 = .035, yB = BH + c0, RH = .15, RK = .05, LZ0 = 2.2, ZF1 = FD / 2, XE = G.sockX(IE, 1), XU = DEVX[IE] + DW + .45;
  const XP = N ? TX - TR * Math.cos(22.5 * RAD) - .65 : TX - TR * Math.cos(22.5 * RAD) - .7, ZB2 = -1.9, XG = LGX - 1.56, ZG = -1.45;
  const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  const A = [w(inn[0], c0, inn[1], { name: "eingang" }), w(inn[0], c0, ZF1, { r: .5 }), w(M1X - FW / 2, c0, ZF1, { name: "m1_in", aus: true }), w(M1X + FW / 2, c0, ZF1, { name: "m1_aus", an: true })];
  const xg = BX0 - .45, rg = N ? .2 : .5;
  const Bw = [w(xg, c0, ZF1, { r: rg }), w(xg, c0, LZ0, { r: .2 }), w(BX0 - c0, c0, LZ0, { r: RH }), w(BX0 - c0, yB, LZ0, { r: RK }),
    w(XE, yB, LZ0, { r: .3 }), w(XE, yB, 1.0, { name: "erp" }), w(XE, yB, .45, { r: .2 }), w(XU, yB, .45, { r: .2 }), w(XU, yB, LZ0, { r: .3 })];
  const C = [w(XP, yB, LZ0, { r: .3 }), w(XP, yB, ZB2, { r: .3 }), w(M2X - FW / 2, yB, ZB2, { name: "m2_in", aus: true }), w(M2X + FW / 2, yB, ZB2, { name: "m2_aus", an: true })];
  const D = [w(XG, yB, ZB2, { r: .2 }), w(XG, yB, ZG, { r: .2 }), w(LGX - .2, yB, ZG, { name: "login" })];
  const xr = BX1 + c0, E = [w(xr, yB, ZG, { r: RK }), w(xr, c0, ZG, { r: RH })];
  if (out[0] >= xr + .8) E.push(w(out[0], c0, ZG, { r: .5 }), w(out[0], c0, out[1], { name: "ende" }));
  else { const xa = xr + .7, zq = Math.min(BZB - .8, out[1] + 1.2); E.push(w(xa, c0, ZG, { r: .5 }), w(xa, c0, zq, { r: .5 }), w(out[0], c0, zq, { r: .5 }), w(out[0], c0, out[1], { name: "ende" })); }
  return [...A, ...Bw, ...C, ...D, ...E];
}

// ---------- Insel (stationen.js) ----------
// Unverändert die Werte der ersten Runde (stationen.js SCHLEIFE und BLATT stehen darauf). Die Szene ist kleiner als die Insel (Breitbild fernste Ecke rund 19 von R 28): kern.js legt die
// Mitte der Scheibe in die Mitte des Inhalts (+ ctr), Eingang und Ausgang ergeben sich daraus; der Tron-Weg nimmt beide entgegen (weg oben).
export const INSEL = { R: 28, d: { door: [-27, 26.47], ctr: [0, .77] }, n: { door: [-14.66, 14.56], ctr: [0, -13.87] } };
export function inselLage(f, M = masse(f)) {
  const c = M.inhalt, I = INSEL[f], R = INSEL.R, cx = (c.x0 + c.x1) / 2 + I.ctr[0], cz = (c.z0 + c.z1) / 2 + I.ctr[1];
  const far = Math.max(...[[c.x0 - PAD, c.z0 - PAD], [c.x0 - PAD, c.z1 + PAD], [c.x1 + PAD, c.z0 - PAD], [c.x1 + PAD, c.z1 + PAD]].map(([x, z]) => Math.hypot(x - cx, z - cz)));
  return { cx, cz, far, R, inn: [cx + I.door[0], cz + Math.sqrt(R * R - I.door[0] ** 2)], out: [cx + I.door[1], cz - Math.sqrt(R * R - I.door[1] ** 2)] };
}
