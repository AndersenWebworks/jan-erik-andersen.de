// Szene 5 „Gestaltung“ (Umbau auf Haltepunkte, 09.11.2026; Drehbuch konzept/drehbuecher/5-gestaltung.md, Rezept werkzeug/haltepunkte/gestaltung.mjs).
// Eine Atelier-Staffelei steht vor einer Wand mit Fenster, draußen steht ein Baum aus Papier. Beim Eintreten liegt alles noch als Bleistiftplan auf dem Bogen, das Gerüst der Staffelei
// steht in Haarlinien im Raum (Entwurf); am ersten Halt steht alles auf (Umsetzung), das Deckblatt trägt den Leistungssatz und die Bleistiftskizze des Baums im Fenster.
// Danach klappen über die Kopfklemme nacheinander die Tafeln mit den echten Arbeiten nach vorn (Rückprall, jede bedeckt die vorige):
//   Halt 2 Take the Gloves Off, Halt 3 NOVUM und „100 Jahre Audi“ (zwei Tafeln in einem Bild: die Audi-Tafel ist kleiner und klappt auf den freien Teil der NOVUM-Tafel),
//   Halt 4 diese Website (Bildschirmfoto der Eröffnung) mit dem Link „Kontakt“.
// Der Satz jedes Haltes steht auf dem Schriftbrett, das unter der Ablage an ihrer Vorderkante hängt (Schrift an der Staffelei); die Bildunterschriften stehen auf den Tafeln.
// Kein Rückzug der Staffelei (Drehbuch: „danach rückt die Staffelei zurück“): die rote Linie liegt auf der Ablage und an der Staffelei; rückte sie weg, bliebe die Linie in der Luft stehen bzw. die Staffelei
// liefe durch die Linie (linie-pruefen, 09.11.2026). Nach Halt 4 bleibt das Bild „Diese Website“ stehen, der Punkt verlässt die Szene rechts an der Wand vorbei nach hinten.
// Texte: inhalt/gestaltung.js (nur dort ändern). Satz der Tafeln (Lage von Bild, Unterschrift, Satz): gestaltung-tafeln.js.
//
// Punkt (Tron-Weg, tron.js; def.weg): übernimmt den Punkt im Eingang der Insel (links vorn), läuft als Treppe (Zierfigur) vor die Staffelei, steht am ersten Halt links vor ihr auf dem Bogen,
// steigt links neben der Ablage senkrecht hinauf, läuft auf der Ablage vor den Tafeln von Halt zu Halt nach rechts, steigt rechts hinunter, läuft mit einer Zacke (Zierfigur) nach rechts,
// rechts an der Wand vorbei nach hinten zum Ausgang (Anschluss an die nächste Szene). Marken: eingang, staffelei, plakat, werke, seite, ende.
//
// Aufbau (aus dem Bogen geklappt, Faltplan flach in x/z; Bestand von 2026-11 übersetzt):
// - Staffelei (lehnt 76°): Vorderbeine, Mittelmast, Fußquerholm, Ablage mit Vorderkante und Schriftbrett, Kopfklemme, Stützbein. Holz 4 cm hinter der Ebene der Tafeln.
// - Tafeln liegen zuerst hinten auf dem Stützbein und klappen über die Klemme nach vorn (drei Knoten am selben Scharnier: Anschlag, kurz zurück, einrasten).
// - Wand mit Fensteröffnung, Laibung, Fensterbank, Rahmen; Baum draußen (drei Lagen, Pop-up).
// Genutzte Kern-API: K.sheet, K.word, K.print, K.decal, K.onPanel, K.panel, K.rect, K.P, K.measure, K.link, F.part, F.sketch, F.geruest, F.spur.
// Rückgabe wie bisher ({ fov, fovN, track, grid, stops, keys, names, dbg, info }) und dazu weg (Tron-Weg). Einhängen: default (K, o): o.x, o.z, o.b0/o.b1, o.sheet, o.heading wie bisher.
import { tronWeg } from "./tron.js";
import { TEXTE } from "./inhalt/gestaltung.js";
import { tafeln, brett, messer, MASSE } from "./gestaltung-tafeln.js";

const ink = a => `rgba(48,48,51,${a})`;
const IMPRINT = { fill: "#edeff5", col: "#c9cbd1", line: 2.2 };

// Bilder (ImageBitmap): drei Arbeiten (bilder/staffelei-bilder.js) und das Bildschirmfoto dieser Seite (bilder/gestaltung-bilder.js), eingebettet (die Vorschau-Sandbox sperrt Nachladungen).
// Fehlt ein Bild, bleibt ein neutraler Platzhalter (Passermarken), kein fremder Inhalt.
const BMP = {};
const ladeBilder = async pfad => {
  try {
    const { BILDER } = await import(pfad);
    await Promise.all(Object.entries(BILDER).map(async ([k, b64]) => {
      const bin = atob(b64), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      BMP[k] = await createImageBitmap(new Blob([buf], { type: "image/jpeg" }));
    }));
  } catch (e) { console.warn("gestaltung: Bilder fehlen (" + pfad + "), Platzhalter", e && e.message); }
};
await Promise.all([ladeBilder("./bilder/staffelei-bilder.js"), ladeBilder("./bilder/gestaltung-bilder.js")]);

// Bildfläche: das Bild füllt die Fläche (gleiches Verhältnis, nichts gestaucht), feine Haarlinie als Kante; ohne Bild Passermarken und Diagonalen
function drawWork(x, W, H, im) {
  if (im) {
    x.drawImage(im, 0, 0, W, H);
    x.strokeStyle = "rgba(48,48,51,.22)"; x.lineWidth = Math.max(1, H * .0016); x.strokeRect(.5, .5, W - 1, H - 1);
    return;
  }
  const m = .05 * Math.min(W, H), x0 = m, y0 = m, x1 = W - m, y1 = H - m, tick = Math.min(W, H) * .1;
  x.strokeStyle = ink(.34); x.lineWidth = Math.max(1.2, H * .004); x.lineCap = "round";
  for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    x.beginPath(); x.moveTo(cx + sx * tick, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + sy * tick); x.stroke();
  }
  x.strokeStyle = ink(.1); x.lineWidth = Math.max(1, H * .0028);
  x.beginPath(); x.moveTo(x0 + tick * 1.3, y0 + tick * 1.3); x.lineTo(x1 - tick * 1.3, y1 - tick * 1.3); x.moveTo(x1 - tick * 1.3, y0 + tick * 1.3); x.lineTo(x0 + tick * 1.3, y1 - tick * 1.3); x.stroke();
}

// ---------- Baum (Pop-up, Bestand): Stammblatt mit Ästen und Leittrieb, zwei Kronen aus je zwei Hälften ----------
function halfCrown(cy, rx, ry, n, bul) {
  const V = [];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + Math.PI * i / (n - 1); V.push([rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  V[0][0] = 0; V[n - 1][0] = 0;
  const parts = [{ pts: V, e: V.map((_, i) => i === n - 1 ? .12 : 0) }];
  for (let i = 0; i < n - 1; i++) {
    const p = V[i], q = V[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
    let nx = dy / L, ny = -dx / L;
    if (((p[0] + q[0]) / 2) * nx + ((p[1] + q[1]) / 2 - cy) * ny < 0) { nx = -nx; ny = -ny; }
    const h = L * bul[i % bul.length], arc = [p];
    for (let j = 1; j < 6; j++) { const t = j / 6, s = Math.sin(Math.PI * t) * h; arc.push([p[0] + dx * t + nx * s, p[1] + dy * t + ny * s]); }
    arc.push(q);
    parts.push({ pts: arc, e: arc.map((_, k) => k === arc.length - 1 ? 0 : .5) });
  }
  return { parts, y0: cy - ry, y1: cy + ry };
}
const mirror = c => ({ ...c, parts: c.parts.map(p => ({ pts: p.pts.map(([x, y]) => [-x, y]), e: p.e })) });
function treeModel() {
  const H1 = 1.42;
  const trunk = [
    { pts: [[-.16, 0], [.16, 0], [.08, H1], [-.08, H1]], e: [.5, .5, 0, .5] },
    { pts: [[-.08, H1], [-.03, H1], [-.43, 2.36], [-.455, 2.35]], e: [0, .4, .4, .4] },
    { pts: [[.03, H1], [.08, H1], [.47, 2.5], [.445, 2.51]], e: [0, .4, .4, .4] },
    { pts: [[-.03, H1], [.03, H1], [.026, 1.6], [-.026, 1.6]], e: [0, .5, 0, .5] },
    { pts: [[-.026, 1.6], [.026, 1.6], [.02, 3.42], [-.02, 3.42]], e: [0, 0, 0, 0], leaf: 1 }
  ];
  const backR = halfCrown(2.6, 1.2, .86, 5, [.2, .3, .24, .32]), backL = mirror(halfCrown(2.6, 1.12, .86, 5, [.18, .32, .26, .3]));
  const frontR = halfCrown(1.86, .72, .44, 4, [.24, .34, .3]), frontL = mirror(halfCrown(1.86, .66, .44, 4, [.22, .32, .3]));
  return { trunk, back: [backR, backL], front: [frontR, frontL], H1, top: 3.75, AB: 40 * Math.PI / 180, AF: 52 * Math.PI / 180 };
}
const insideConvex = (P, x, y) => {
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (Math.abs(c) < 1e-12) continue;
    if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false;
  }
  return true;
};

// ---------- Zeitplan im Bauzustand b (Haltepunkte im Rezept: b in Ruhe je Halt) ----------
// eingang .055: Bleistiftplan, Raster, Überschrift, Gerüst der Staffelei stehen | staffelei .40: Staffelei, Wand, Baum, Deckblatt, Skizze | plakat .51 | werke .71 (NOVUM, dann Audi)
// seite .82 | ausgang .82 (kein Rückzug: die Linie des Punktes liegt auf der Ablage, sie bliebe sonst in der Luft stehen; siehe Kopf)
export const BAU = { eingang: .055, staffelei: .40, plakat: .51, werke: .71, seite: .82, ausgang: .82, kopf: .82 };
const FL = { deck: .30, plakat: .42, novum: .53, audi: .62, seite: .73 }, FD = .05;       // Anfang des Klappens je Tafel (Anschlag nach FD, Rückprall bis FD + .038)

export default function (K, o = {}) {
  const { F, R, V, Q, PI, sm, THREE, narrow: N } = K;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const WOOD = c3("#d2d4da"), WOOD2 = c3("#c6c9ce"), WOOD3 = c3("#dcdee4"), CLAMP = c3("#b4b6bb"), KNOB = c3("#97999d");
  const PAGE = c3("#f6f8fe"), WALL = c3("#e1e4e9"), REVEAL = c3("#d5d7dd"), SILL = c3("#eaedf2"), FRAME = c3("#f3f5fb"), PLINTH = c3("#cfd2d7");
  const CROWN_B = c3("#cdd6c1"), CROWN_F = c3("#dfe5d3"), BARK = c3("#bbbec3"), BRETT = c3("#e4e6ec");

  // ---------- Verschiebung im Bogen und Zeitabbildung (Szene 0 … 1 -> Baufortschritt b0 … b1) ----------
  const ox = o.x || 0, oz = o.z || 0, B0 = o.b0 || 0, B1 = o.b1 === undefined ? 1 : o.b1, SP = B1 - B0;
  const T = t => B0 + t * SP, D = d => d * SP;
  const rp = a => [a[0] + ox, a[1] + oz];
  const P3 = (x, y, z) => V(x + ox, y, z + oz);
  const hinge = (par, a, b, n, t0, d, ang, opt) => K.panel(par, par === R ? rp(a) : a, par === R ? rp(b) : b, n, T(t0), D(d), ang, opt);
  const part = (name, t0, d) => F.part(name, T(t0), D(d));
  const FLAT = { nocut: 1, nofold: 1 };
  const mess = messer(), TF = tafeln(N, TEXTE, mess), MS = MASSE[N ? "n" : "d"];

  // ---------- Maße der Staffelei (Bestand) ----------
  const ZB = 2.0;
  const FBd = 76, FRd = 68, FB = FBd * PI / 180, FRr = FRd * PI / 180;
  const SW = MS.SW, SH = MS.SH;
  const VB = N ? 1.72 : 1.92;
  const VH = VB + SH;
  const GAP = .035;
  const RY = VH * Math.sin(FB), LEGL = RY / Math.sin(FRr), LEGW = .16;
  const ZR = ZB - VH;
  const BWH = 2.2, uu = x => BWH + x;
  const FS = N ? .92 : 1.08, TSX = .3, LW = .15, MW = .13;
  const CL = N ? .38 : .44, CH = .065;
  const VT = VH - CH;
  const DL = -.046, DM = -.041, DQ = -.036;
  const LIPW = N ? .98 : 1.3, LIPD = .3, LIPF = .05;
  const L0 = VB + SH * Math.sin(GAP) * Math.cos(FB) / Math.sin(FB);
  const legX = v => FS + (TSX - FS) * v / VT;
  // Lage im Raum (fertiger Aufbau): Ablage (Oberkante, vordere Kante), Unterkante der Tafeln, Kopfklemme
  const yAb = L0 * Math.sin(FB), zAb = ZB - L0 * Math.cos(FB), zAbV = zAb + LIPD;
  const zKl = ZB - VH * Math.cos(FB), zTaf = zKl + SH * Math.cos(FB - GAP);

  // ---------- Maße Wand, Fenster, Baum (Bestand) ----------
  const ZW = N ? -2.9 : -2.4, WT = .3;
  const WX0 = N ? -4.6 : -5.7, WX1 = N ? 5.8 : 6.9, WH = N ? 6.6 : 6.4;
  const O0 = N ? 1.7 : 2.15, O1 = N ? 4.5 : 5.15, S0 = N ? 1.2 : 1.15, S1 = N ? 4.95 : 4.65;
  const OW = O1 - O0, OH = S1 - S0, FD2 = .15, FWB = .09, SD = .26;
  const XT = (O0 + O1) / 2 + (N ? .3 : .45), ZT = ZW - WT - (N ? 4.4 : 4.6);
  const TREE = treeModel(), TOPY = TREE.top;

  const BZ0 = Math.min(ZR - LEGL, ZW - WH - WT, ZT - TOPY) - .8, BZ1 = N ? 7.4 : 6.6;
  const BX0 = -6.4, BX1 = 7.4;
  if (o.sheet !== false) K.sheet(BX0 + ox, BX1 + ox, BZ0 + oz, BZ1 + oz, "#f5f8fd", o.sheetFrom !== undefined ? o.sheetFrom : -1);

  // ---------- Überschrift: Lettern „Gestaltung“ stehen schon beim Eintreten (Bogen mit Plan), gehen, wenn die Staffelei aufsteht ----------
  part("gest-titel", 0, .01);
  let head = null;
  if (o.heading !== false) {
    const he = N ? .5 : .42, w = K.measure(["Gestaltung"], { font: "marke" }).tw * he;
    head = K.word(["Gestaltung"], he, -w / 2 + ox, (N ? 6.0 : 5.4) + oz, T(.004), D(.045), { font: "marke", clock: "b", foot: 1, imprint: { ...IMPRINT, closeB: .01 } });
    head.off = T(.13);
  }

  // ---------- Staffelei: Vorderbeine, Mast, Querholm, Ablage mit Schriftbrett, Kopfklemme, Stützbein ----------
  part("gest-staffelei", .01, .04);
  const tB = .06, dB = .09;
  const board = hinge(R, [-BWH, ZB], [BWH, ZB], [0, -1], tB, dB, FB, { over: .025, nocut: 1 });
  // Beine, Mast, Fußquerholm und Kopfklemme auf zwei starren Teilflächen des Bretts (Winkel 0), unter und über der Ablage geteilt (verdeckt von Träger und Tafeln): so ist die Umgrenzung je Teil eng und die Linie
  // auf der Ablage liegt außerhalb (linie-pruefen, Abstand zu den Boxen)
  const starr = () => K.panel(board, rp([-BWH, ZB]), rp([BWH, ZB]), [0, -1], T(0), D(.01), 0, { over: 0, ...FLAT });
  const unten = starr(), obenNd = starr(), vU = L0 - .1, vO = L0 + .12;
  const lx = (sd, v, k) => uu(sd * (FS + (TSX - FS) * v / VT) + k * LW / 2);
  for (const sd of [-1, 1]) {
    K.P(unten, [[lx(sd, .012, -1), .012], [lx(sd, .012, 1), .012], [lx(sd, vU, 1), vU], [lx(sd, vU, -1), vU]], WOOD, [.5, .5, 0, .5], DL);
    K.P(obenNd, [[lx(sd, vO, -1), vO], [lx(sd, vO, 1), vO], [uu(sd * TSX + LW / 2), VT], [uu(sd * TSX - LW / 2), VT]], WOOD, [0, .5, .5, .5], DL);
  }
  const vQ0 = .46, vQ1 = .6, xQ = legX((vQ0 + vQ1) / 2) + .02;
  K.P(unten, [[uu(-xQ), vQ0], [uu(xQ), vQ0], [uu(xQ), vQ1], [uu(-xQ), vQ1]], WOOD3, .5, DQ);
  K.P(unten, [[uu(-MW / 2), vQ0], [uu(MW / 2), vQ0], [uu(MW / 2), vU], [uu(-MW / 2), vU]], WOOD2, [.5, .5, 0, .5], DM);
  K.P(obenNd, [[uu(-MW / 2), vO], [uu(MW / 2), vO], [uu(MW / 2), VT], [uu(-MW / 2), VT]], WOOD2, [0, .5, .5, .5], DM);
  K.P(board, [[uu(-LIPW), L0 - .13], [uu(LIPW), L0 - .13], [uu(LIPW), L0], [uu(-LIPW), L0]], WOOD, .5, -.003);
  const lip = hinge(board, board.uv(uu(-LIPW), L0), board.uv(uu(LIPW), L0), [0, 1], tB + .12, .05, FB, { over: 0, ...FLAT });
  K.rect(lip, 0, DL * .97, 2 * LIPW, LIPD, WOOD3, .5);
  const lipF = hinge(lip, lip.uv(0, LIPD), lip.uv(2 * LIPW, LIPD), [0, 1], tB + .15, .04, Q, { over: 0, ...FLAT });
  K.rect(lipF, 0, 0, 2 * LIPW, LIPF, WOOD3, .5);
  // Schriftbrett: klappt von der Vorderkante der Ablage senkrecht nach unten, trägt den Satz des Haltes
  const BR = brett(N, TEXTE, mess, 2 * LIPW);
  const brettNd = hinge(lip, lip.uv(0, LIPD), lip.uv(2 * LIPW, LIPD), [0, 1], tB + .17, .05, -Q, { over: 0, ...FLAT });
  K.rect(brettNd, 0, 0, 2 * LIPW, BR.h, BRETT, .5);
  K.P(obenNd, [[uu(-CL), VH - CH], [uu(CL), VH - CH], [uu(CL), VH + CH], [uu(-CL), VH + CH]], CLAMP, .5, CH);
  K.P(obenNd, [[uu(-CL), VH - CH], [uu(CL), VH - CH], [uu(CL), VH + CH], [uu(-CL), VH + CH]], CLAMP, .5, -CH);
  K.P(obenNd, [[uu(-.05), VH - .04], [uu(.05), VH - .04], [uu(.05), VH + .04], [uu(-.05), VH + .04]], KNOB, .5, CH + .004);
  for (const v of [VH - CH, VH + CH]) {
    const f = hinge(board, board.uv(uu(-CL), v), board.uv(uu(CL), v), [0, -1], tB + .06, .05, Q, { over: 0, ...FLAT });
    K.rect(f, 0, -CH, 2 * CL, CH, CLAMP, .5);
  }
  for (const sd of [-1, 1]) {
    const f = hinge(board, board.uv(uu(sd * CL), VH - CH), board.uv(uu(sd * CL), VH + CH), [sd, 0], tB + .06, .05, Q, { over: 0, ...FLAT });
    K.rect(f, 0, -CH, 2 * CH, CH, CLAMP, .5);
  }
  const leg = hinge(board, board.uv(uu(-LEGW / 2), VH), board.uv(uu(LEGW / 2), VH), [0, -1], tB + .06, .09, -(FB + FRr), { over: 0, lv: 1, nocut: 1 });
  K.rect(leg, 0, 0, LEGW, LEGL, WOOD2, .5);

  // ---------- Wand mit Fenster (Bestand): steht auf, wenn die Staffelei ihren Faltplan geräumt hat ----------
  part("gest-wand", .14, .04);
  const tW = .17, dW = .075;
  const WW = WX1 - WX0, o0 = O0 - WX0, o1 = O1 - WX0;
  const wall = hinge(R, [WX0, ZW], [WX1, ZW], [0, -1], tW, dW, Q, { over: .02, nocut: 1 });
  K.P(wall, [[0, 0], [o0, 0], [o0, S0], [o0, S1], [o0, WH], [0, WH]], WALL, [.5, 0, .5, 0, .5, .5]);
  K.P(wall, [[o1, 0], [WW, 0], [WW, WH], [o1, WH], [o1, S1], [o1, S0]], WALL, [.5, .5, .5, 0, .5, 0]);
  K.P(wall, [[o0, 0], [o1, 0], [o1, S0], [o0, S0]], WALL, [.5, 0, .5, 0]);
  K.P(wall, [[o0, S1], [o1, S1], [o1, WH], [o0, WH]], WALL, [.5, 0, .5, 0]);
  K.P(wall, [[0, 0], [WW, 0], [WW, .16], [0, .16]], PLINTH, .5, .012);
  const tWc = tW + .05, dWc = .04;
  K.rect(hinge(wall, wall.uv(0, WH), wall.uv(WW, WH), [0, -1], tWc, dWc, -Q, { over: 0, ...FLAT }), 0, 0, WW, WT, WALL, .5);
  K.rect(hinge(wall, wall.uv(0, 0), wall.uv(0, WH), [-1, 0], tWc, dWc, -Q, { over: 0, ...FLAT }), 0, 0, WH, WT, WALL, .5);
  K.rect(hinge(wall, wall.uv(WW, 0), wall.uv(WW, WH), [1, 0], tWc, dWc, -Q, { over: 0, ...FLAT }), 0, 0, WH, WT, WALL, .5);
  const rL = hinge(wall, wall.uv(o0, S0), wall.uv(o0, S1), [1, 0], tWc + .01, dWc, -Q, { over: 0, ...FLAT });
  K.rect(rL, 0, 0, OH, WT, REVEAL, .5);
  const rR = hinge(wall, wall.uv(o1, S0), wall.uv(o1, S1), [-1, 0], tWc + .01, dWc, -Q, { over: 0, ...FLAT });
  K.rect(rR, 0, 0, OH, WT, REVEAL, .5);
  const rT = hinge(wall, wall.uv(o0, S1), wall.uv(o1, S1), [0, 1], tWc + .01, dWc, -Q, { over: 0, ...FLAT });
  K.rect(rT, 0, 0, OW, WT, REVEAL, .5);
  const rB = hinge(wall, wall.uv(o0, S0), wall.uv(o1, S0), [0, -1], tWc + .01, dWc, -Q, { over: 0, ...FLAT });
  K.rect(rB, 0, 0, OW, WT, REVEAL, .5);
  const sill = hinge(wall, wall.uv(o0, S0), wall.uv(o1, S0), [0, -1], tWc + .025, dWc, Q, { over: 0, ...FLAT });
  K.rect(sill, -.12, 0, OW + .12, SD, SILL, .5);
  K.rect(hinge(sill, sill.uv(-.12, SD), sill.uv(OW + .12, SD), [0, -1], tWc + .04, .035, Q, { over: 0, ...FLAT }), 0, 0, OW + .24, .055, SILL, .5);
  const fr = hinge(rB, rB.uv(0, FD2), rB.uv(OW, FD2), [0, -1], tWc + .04, dWc, Q, { over: 0, ...FLAT });
  const bar = (u0, v0, u1, v1) => K.P(fr, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], FRAME, .4);
  const KV = OH * .72, MID = OW / 2;
  bar(0, 0, FWB, OH); bar(OW - FWB, 0, OW, OH); bar(FWB, 0, OW - FWB, FWB); bar(FWB, OH - FWB, OW - FWB, OH);
  bar(FWB, KV - .05, OW - FWB, KV + .05);
  bar(MID - .045, FWB, MID + .045, KV - .05); bar(MID - .035, KV + .05, MID + .035, OH - FWB);
  const SV = FWB + (KV - .05 - FWB) / 2;
  bar(FWB, SV - .025, MID - .045, SV + .025); bar(MID + .045, SV - .025, OW - FWB, SV + .025);

  // ---------- Baum draußen (Bestand) ----------
  part("gest-baum", .19, .04);
  const tTree = .22, XO = 1.6;
  const tree = hinge(R, [XT - XO, ZT], [XT + XO, ZT], [0, -1], tTree, .05, Q, { over: .03, nocut: 1, lv: 2 });
  for (const pc of TREE.trunk) K.P(tree, pc.pts.map(([x, y]) => [x + XO, y]), pc.leaf ? CROWN_B : BARK, pc.e);
  const crowns = [];
  const half = (c, sd, ang, t0, col) => {
    const nd = hinge(tree, tree.uv(XO, c.y0), tree.uv(XO, c.y1), [sd, 0], t0, .04, ang, { over: .04, ...FLAT, lv: ang < 0 ? 1 : 3 });
    for (const pc of c.parts) K.P(nd, pc.pts.map(([x, y]) => [y - c.y0, Math.abs(x)]), col, pc.e);
    crowns.push(nd); return nd;
  };
  half(TREE.back[0], 1, -TREE.AB, tTree + .045, CROWN_B); half(TREE.back[1], -1, -TREE.AB, tTree + .045, CROWN_B);
  half(TREE.front[0], 1, TREE.AF, tTree + .06, CROWN_F); half(TREE.front[1], -1, TREE.AF, tTree + .06, CROWN_F);

  // ---------- Tafeln: liegen hinten auf dem Stützbein, klappen über die Klemme nach vorn (Rückprall). Reihenfolge = Reihenfolge des Klappens ----------
  part("gest-tafeln", .1, .05);
  const ORDER = ["deck", "plakat", "novum", "audi", "seite"], NP = ORDER.length, STEP = 4, PA = PI + FB + FRr - GAP, RB = N ? .02 : .025, LIFT = .0012;      // RB: Rückprall klein (Bestand .09), sonst schwingt die Unterkante über die Linie auf der Ablage
  const sheetOf = (k, x0, w, h) => {
    const lv = 2 + (NP - 1 - k) * STEP, a = [x0, ZR], b = [x0 + w, ZR], f = FL[ORDER[k]];
    const mkN = (par, ang, t0, d) => K.panel(par, rp(a), rp(b), [0, -1], T(t0), D(d), ang, { nocut: 1, nofold: 1, over: 0, lv });
    const A = mkN(leg, PA, f, FD), Bn = mkN(A, -RB, f + FD + .004, .014), C = mkN(Bn, RB, f + FD + .02, .018);
    K.rect(C, 0, 0, w, h, PAGE, .5);
    return C;
  };
  // Textblock (gestaltung-tafeln.js) als Druck auf eine Fläche: linke Kante bzw. rechte Kante (align "r") und erste Grundlinie wie im Satz
  const druck = (nd, B, on, side = -1, q = [0, 1], grp) => {
    const pr = K.print(B.lines, B.e, on, { font: B.font === "marke" ? "marke" : undefined, lh: B.lh, track: B.track || undefined, col: B.col, grp });
    const uL = B.align === "r" ? B.u - pr.t.tw * B.e : B.u;
    K.onPanel(nd, pr, uL + pr.w / 2 - pr.t.padX * B.e, B.b1 - (pr.t.padY + .94) * B.e + pr.h / 2, side, q, LIFT);
    pr.B = B; return pr;
  };
  const bild = (nd, b, on) => {
    const PXU = 520, fr2 = K.decal(Math.round(b.w * PXU), Math.round(b.h * PXU), (x, W, H) => drawWork(x, W, H, BMP[b.id]), b.w, b.h, on);
    K.onPanel(nd, fr2, b.u + b.w / 2, b.v + b.h / 2, -1, [0, 1], LIFT * .5);
    return fr2;
  };
  const sheets = {}, prints = {};
  const centerOf = prs => { const cs = prs.filter(p => p.B).map(p => [p.B.u, p.B.b1]); return cs.reduce((a, c) => [a[0] + c[0] / cs.length, a[1] + c[1] / cs.length], [0, 0]); };
  // Deckblatt: Leistungssatz (Satz erscheint, während das Deckblatt nach vorn umschlägt) und Bleistiftskizze des Baums
  {
    const t = TF.deck, C = sheetOf(0, t.x0, t.w, t.h), on = T(FL.deck + FD * .45);
    prints.deck = t.texte.map(B => druck(C, B, on, -1, [0, 1], "gest-deck"));
    sheets.deck = C;
    const area = t.skizze;
    const sc = Math.min((area[2] - area[0]) / 3.2, (area[3] - area[1]) / (TOPY + .1));
    const cxS = (area[0] + area[2]) / 2, gyS = area[1] + (area[3] - area[1] + (TOPY + .1) * sc) / 2 - .05 * sc;
    const X = tx => cxS + tx * sc, Y = ty => gyS - ty * sc;
    const proj = (c, ang) => c.parts.map(p => ({ pts: p.pts.map(([x, y]) => [x * Math.cos(ang), y]), e: p.e }));
    const FR2 = [...proj(TREE.front[0], TREE.AF), ...proj(TREE.front[1], TREE.AF)], BK = [...proj(TREE.back[0], TREE.AB), ...proj(TREE.back[1], TREE.AB)];
    const inF = (x, y) => FR2.some(p => insideConvex(p.pts, x, y));
    const inT = (x, y) => TREE.trunk.some(p => insideConvex(p.pts, x, y));
    const inB = (x, y) => BK.some(p => insideConvex(p.pts, x, y));
    const raw = [];
    const outline = (pcs, hide) => {
      for (const pc of pcs) pc.pts.forEach((p, i) => {
        if (pc.e[i] < .3) return;
        const q = pc.pts[(i + 1) % pc.pts.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .06));
        for (let j = 0; j < n; j++) {
          const a0 = [p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n], a1 = [p[0] + (q[0] - p[0]) * (j + 1) / n, p[1] + (q[1] - p[1]) * (j + 1) / n];
          if (hide((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2)) continue;
          raw.push([a0[0], a0[1], a1[0], a1[1]]);
        }
      });
    };
    outline(FR2, () => false); outline(TREE.trunk, inF); outline(BK, (x, y) => inF(x, y) || inT(x, y));
    raw.push([-1.5, 0, 1.5, 0]);
    const hatch = [];
    for (let k = 0; k < 14; k++) {
      const c = .1 + k * .13; let run = null;
      for (let s = 0; s <= 60; s++) {
        const x = c + s * .025 - .9, y = 2.0 + s * .025 - .45 - k * .02;
        const ok = x > .15 && y < 2.75 && inB(x, y) && !inF(x, y) && !inT(x, y) && x + y > 2.55;
        if (ok && !run) run = [x, y];
        if ((!ok || s === 60) && run) { if (Math.hypot(x - run[0], y - run[1]) > .12) hatch.push([run[0], run[1], x - .025, y - .025]); run = null; }
      }
    }
    for (let k = 0; k < 6; k++) { const y = .18 + k * .19; hatch.push([.03, y, .12, y + .1]); }
    const seg = s => [rp([t.x0 + X(s[0]), ZR - Y(s[1])]), rp([t.x0 + X(s[2]), ZR - Y(s[3])])];
    const skFade = b => 1 - sm((b - T(FL.plakat + FD * .8)) / .03);
    F.sketch(C, raw.map(seg), T(.36), D(.028), { a: .62, dy: -.0009, fade: skFade });
    F.sketch(C, hatch.map(seg), T(.383), D(.01), { a: .32, dy: -.0009, fade: skFade });
  }
  // Arbeiten und diese Website
  for (const k of ["plakat", "novum", "audi", "seite"]) {
    const t = TF[k], C = sheetOf(ORDER.indexOf(k), t.x0, t.w, t.h), on = T(FL[k] - .004);
    prints[k] = [...t.bilder.map(b => bild(C, b, on)), ...t.texte.map(B => druck(C, B, on, -1, [0, 1], "gest-" + k))];
    sheets[k] = C;
  }
  // Link „Kontakt“ (zur Szene Kontakt) mit feiner roter Unterstreichung wie die Links der Kopfzeile
  {
    const lk = prints.seite.find(p => p.B && p.B.key === "link"), B = lk.B, w = lk.t.tw * B.e, h = .012;
    K.link(lk, TEXTE.seite.ziel);
    const ul = K.decal(256, 4, (x, W, H) => { x.fillStyle = "#d40235"; x.fillRect(0, 0, W, H); }, w, h, T(FL.seite - .004));
    K.onPanel(sheets.seite, ul, B.u - w / 2, B.b1 + .16 * B.e, -1, [0, 1], LIFT * .8);
    prints.seite.push(ul);
  }
  // Drucke einer Tafel gehen, wenn die nächste ganze Tafel sie fast ganz bedeckt; die Audi-Tafel liegt nur auf dem freien Teil der NOVUM-Tafel
  const OFF = k => T(FL[k] + FD * .8);
  for (const pr of prints.deck) pr.off = OFF("plakat");
  for (const pr of prints.plakat) pr.off = OFF("novum");
  for (const pr of [...prints.novum, ...prints.audi]) pr.off = OFF("seite");
  // Schriftbrett: der Satz des Haltes blendet ein, wenn seine Tafel klappt, und geht mit der nächsten
  const brettPr = {};
  for (const B of BR.texte) {
    const pr = druck(brettNd, B, T(FL[B.key === "werke" ? "novum" : B.key] + .006), 1, [0, -1], "gest-brett-" + B.key);
    pr.fade = .015; brettPr[B.key] = pr;
  }
  brettPr.plakat.off = T(FL.novum);
  brettPr.werke.off = T(FL.seite);

  // ---------- Konstruktionsphase: Bleistiftplan auf dem Bogen, Gerüst im Raum, Bleistiftspur (Bestand, Zeiten an den Halt „staffelei“ angepasst) ----------
  const plan = (pts, closed = true) => { const s = []; for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) s.push([rp(pts[i]), rp(pts[(i + 1) % pts.length])]); return s; };
  const easelPlan = [
    ...plan([[-FS - LW / 2, ZB], [FS + LW / 2, ZB], [TSX + LW / 2, ZR], [-TSX - LW / 2, ZR]]),
    ...plan([[-LEGW / 2, ZR], [LEGW / 2, ZR], [LEGW / 2, ZR - LEGL], [-LEGW / 2, ZR - LEGL]]),
    ...plan([[-SW / 2, ZR], [SW / 2, ZR], [SW / 2, ZR - SH], [-SW / 2, ZR - SH]])
  ];
  F.sketch(R, easelPlan, T(.0), D(.04), { a: .34, fade: b => 1 - sm((b - T(tB + .01)) / D(.04)) });
  const wallPlan = [
    ...plan([[WX0, ZW], [WX1, ZW], [WX1, ZW - WH], [WX0, ZW - WH]]),
    ...plan([[O0, ZW - S0], [O1, ZW - S0], [O1, ZW - S1], [O0, ZW - S1]])
  ];
  F.sketch(R, wallPlan, T(.012), D(.04), { a: .3, fade: b => 1 - sm((b - T(tW + .005)) / D(.04)) });
  F.geruest({ tags: ["gest-staffelei"], t0: T(.01), t1: T(.055), du: D(.025), a: .5, bAt: BAU.kopf });
  F.geruest({ tags: ["gest-wand"], t0: T(.1), t1: T(.17), du: D(.03), a: .45 });
  F.geruest({ tags: ["gest-baum"], t0: T(.16), t1: T(.22), du: D(.03), a: .4 });
  F.spur({ tags: ["gest-wand"], quiet: [wall], a: .22 });

  // ---------- Weg des Punktes (Tron-Prinzip: nur achsparallele Geraden und Viertelkreise; tron.js) ----------
  // c0: Mittellinie über der Fläche (der Schlauch .03 liegt auf). zL: Laufbahn vor der Staffelei (Boden) und auf der Ablage, vor der Unterkante der Tafeln (mit Abstand für den Rückprall) und hinter der Vorderkante der Ablage.
  const c0 = .035, zL = zTaf + .135, yL = yAb + c0 + .004, xL = -(LIPW + .13), xR = LIPW + .13, RB0 = .5, RS = .3, RH = .15, RK = .1;
  const xSt = N ? [-.5, 0, .5] : [-.65, 0, .65];
  const WEG = (out, inn) => {
    const w = (x, y, z, q = {}) => ({ p: [x, y + 0, z], ...q });
    const zA = N ? 4.4 : 4.2, s1 = N ? -3.2 : -3.6, s2 = N ? -2.5 : -2.8, zS = zA - .9;
    const A = [w(inn[0], c0, inn[1], { name: "eingang" }), w(inn[0], c0, zA, { r: RB0 }), w(s1, c0, zA, { r: RS }), w(s1, c0, zS, { r: RS }), w(s2, c0, zS, { r: RS }), w(s2, c0, zL, { r: RS }),
      w(xL - (N ? .18 : .42), c0, zL, { name: "staffelei" }), w(xL, c0, zL, { r: RH }), w(xL, yL, zL, { r: RK }),
      w(xSt[0], yL, zL, { name: "plakat" }), w(xSt[1], yL, zL, { name: "werke" }), w(xSt[2], yL, zL, { name: "seite" }), w(xR, yL, zL, { r: RK }), w(xR, c0, zL, { r: RH })];
    // Ausgang: Zacke (Zierfigur), dann rechts an der Wand vorbei nach hinten zum Ausgang der Insel
    const z1 = N ? 2.7 : 2.6, x1 = N ? 2.0 : 2.5, x2 = N ? 2.8 : 3.4, xW = Math.max(out[0], WX1 + .8), zJ = ZW - WT - 1.3;
    const B = [w(x1, c0, zL, { r: RS }), w(x1, c0, z1, { r: RS }), w(x2, c0, z1, { r: RS }), w(x2, c0, zL, { r: RS }), w(xW, c0, zL, { r: RB0 })];
    if (Math.abs(xW - out[0]) > 1.05) B.push(w(xW, c0, zJ, { r: RB0 }), w(out[0], c0, zJ, { r: RB0 }));
    else if (Math.abs(xW - out[0]) > 1e-6) { B.pop(); B.push(w(out[0], c0, zL, { r: RB0 })); }
    B.push(w(out[0], c0, out[1], { name: "ende" }));
    return [...A, ...B];
  };

  // ---------- Lesestellen (nur noch für den Kern, die Kamera setzen die Haltepunkte): je Tafel ihre Drucke ----------
  const view = N ? { fh: .66, fw: .96, bx: 0, by: .04 } : { fh: .8, fw: .78, bx: 0, by: .04 };
  const lay = (prs, e) => {
    const [cu, cv] = centerOf(prs), du = cu - SW / 2, dv = -(cv - SH / 2);
    const hp = (W, H) => Math.min(view.fh * H, view.fw * W * SH / SW), px = (W, H) => hp(W, H) * e / SH;
    const sx = (W, H) => view.bx + du * hp(W, H) / SH / (W / 2), sy = (W, H) => view.by + dv * hp(W, H) / SH / (H / 2);
    return { px, pxN: px, sx, sy, nsx: sx, nsy: sy };
  };
  const txt = prs => prs.filter(p => p.B);
  const stopOf = (prs, b) => ({ prints: txt(prs), b: T(b), fb: T(BAU.kopf), ...lay(prs, Math.min(...txt(prs).map(p => p.e))), frontal: true, tilt: 14, ntilt: 14 });
  const S = { g0: stopOf(prints.deck, BAU.staffelei), g1: stopOf(prints.plakat, BAU.plakat), g2: stopOf([...prints.novum, ...prints.audi], BAU.werke), g3: stopOf(prints.seite, BAU.seite) };
  const look = (tx, ty, tz, el, az, dist) => { const e = el * PI / 180, a = az * PI / 180; return P3(tx + dist * Math.cos(e) * Math.sin(a), ty + dist * Math.sin(e), tz + dist * Math.cos(e) * Math.cos(a)); };
  const key = (w, b, t, el, az, d, tN, dN) => ({ w, b: T(b), cam: look(...t, el, az, d), tgt: P3(...t), camN: look(...tN, el, az * .7, dN), tgtN: P3(...tN) });
  return {
    fov: 32, fovN: 44, track: 640,
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: T(.004), wave: .0025 * SP, d: .04 * SP, out: T(.33) },
    // Tron-Weg im fertigen Aufbau (Halt „seite“); start „eingang“: der Punkt kommt ohne Sprung aus der Vorgängerszene
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: T(BAU.kopf), start: "eingang" },
    names: S, stops: Object.values(S),
    info: { x0: BX0 + ox, x1: BX1 + ox, z0: BZ0 + oz, z1: BZ1 + oz, b0: B0, b1: B1, heights: { ridge: RY, easel: RY + CH, wall: WH }, bounds: { pages: [SW, SW, SW, SW], SH } },
    dbg: { head, board, leg, lip, lipF, brettNd, wall, fr, sill, tree, crowns, sheets, prints, brettPr, ZR, ZB, ZW, ZT, XT, VH, VB, L0, RY, LEGL, SW, SH, GAP, CH, zL, yL, xL, xR, yAb, zAb, zAbV, zTaf, BR },
    keys: [
      key(0, BAU.eingang, [.8, .3, -1.6], 40, 0, 26, [.5, .3, -1.6], 30),
      { w: 1, stop: S.g0 },
      { w: 2, stop: S.g1 },
      { w: 2, stop: S.g2 },
      { w: 2, stop: S.g3 },
      key(.9, 1, [.7, 2.6, -.3], 20, 0, 18.5, [.3, 2.8, -.3], 24)
    ]
  };
}
