// Die Modelle der Szene Gestaltung, frei auf der Seite: Atelier-Staffelei (Vorderbeine, Mast, Querholm, Ablage mit Vorderkante, Kopfklemme, Stützbein) mit vier gleich großen Tafeln,
// die Bleistiftskizze des Baums auf dem Deckblatt, dahinter ein Stück Wand mit Fenster, durch das man den Papierbaum (Pop-up: Stammblatt mit Ästen, zwei Kronen aus je zwei Hälften) sieht.
// Aus gestaltung-raum.js der Szene (entwurf-2026-11/seite/, Stand 13.11.2026; dort aus staffelei.js) übernommen: Modellcode der Staffelei, der Tafeln (klappen über die Klemme nach hinten
// auf das Stützbein, mit Anschlag und Rückprall), der Bildflächen, der Skizze mit Schraffur, des Baums, Bleistiftplan und Gerüst.
// Übernommen auch die Wand mit Fenster (Laibung, Brüstung, Fensterkreuz), aber freigestellt: ein Stück Wand auf dem Papier statt eines Raums (lage.js GES.wand), steht beim Anrücken auf.
// Weggelassen: Bogen, Raster, Lettern „Gestaltung“, freie Schrift im Raum, Bleistiftspur und der Weg des Punktes (Texte stehen als HTML in der Seite, die Linie zeichnet seite.js).
// Geändert: der Baum steht kleiner und näher hinter dem Fenster (lage.js GES.baum) und erst nach der Skizze auf (ablauf.js GES_BZ.baum); Bilder als WebP (bilder/gestaltung-*.webp)
// statt eingebettet; das Bild einer Tafel geht über sched, wenn sie wegklappt; weiche Schatten. Keine roten Teile (Rot gehört auf der Seite nur Punkt und Linie).
import * as THREE from "three";
import { bildBereit } from "./bildschirm.js";
import { TEXTE } from "./inhalt/gestaltung.js";
import { GES, lageGes, bildflaecheGes, skizzeGes } from "./lage.js";
import { GES_BZ as Z } from "./ablauf.js";

const BILD = { novum: "bilder/gestaltung-novum.webp", audi: "bilder/gestaltung-audi.webp", plakat: "bilder/gestaltung-plakat.webp" };

// Bildfläche (staffelei.js): das Bild füllt die Fläche (gleiches Verhältnis), feine Haarlinie als Kante. Ohne Bild eine typografische Tafel mit dem Zeichen aus dem Satz.
function drawWork(x, W, H, im, zeichen) {
  if (im) {
    x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, W, H);
    x.strokeStyle = "rgba(48,48,51,.22)"; x.lineWidth = Math.max(1, H * .0016); x.strokeRect(.5, .5, W - 1, H - 1);
    return;
  }
  x.fillStyle = "#eceef4"; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(48,48,51,.2)"; x.lineWidth = Math.max(1, Math.min(W, H) * .004); x.strokeRect(.5, .5, W - 1, H - 1);
  if (!zeichen) return;
  let em = Math.min(W, H) * .62;
  x.font = `380 ${em}px "Newsreader N4", Georgia, serif`;
  let m = x.measureText(zeichen);
  if (m.width > W * .72) { em *= W * .72 / m.width; x.font = `380 ${em}px "Newsreader N4", Georgia, serif`; m = x.measureText(zeichen); }
  x.fillStyle = "rgba(48,48,51,.86)"; x.textBaseline = "alphabetic";
  x.fillText(zeichen, (W - m.width) / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}

// ---------- Baum (Pop-up, staffelei.js), mit Maßstab s ----------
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
const skal = (c, s) => ({ ...c, y0: c.y0 * s, y1: c.y1 * s, parts: c.parts.map(p => ({ pts: p.pts.map(([x, y]) => [x * s, y * s]), e: p.e })) });
const insideConvex = (P, x, y) => {
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (Math.abs(c) < 1e-12) continue;
    if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false;
  }
  return true;
};

export async function modelle(K, fmt) {
  const { F, R, PI, Q, sm } = K;
  const G = lageGes(fmt), N = fmt === "n";
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const WOOD = c3("#d2d4da"), WOOD2 = c3("#c6c9ce"), WOOD3 = c3("#dcdee4"), CLAMP = c3("#b4b6bb"), KNOB = c3("#97999d"), PAGE = c3("#f6f8fe");
  const CROWN_B = c3("#cdd6c1"), CROWN_F = c3("#dfe5d3"), BARK = c3("#bbbec3");
  const WALL = c3("#e1e4e9"), REVEAL = c3("#d5d7dd"), SILL = c3("#eaedf2"), FRAME = c3("#f3f5fb"), PLINTH = c3("#cfd2d7");
  const { ZW, WX0, WX1, WH, O0, O1, S0, S1, WT } = G;
  const { ZB, FB, FRr, SW, SH, VH, GAP, LEGL, LEGW, ZR, BWH, FS, TSX, LW, MW, CL, CH, VT, DL, DM, DQ, LIPW, LIPD, LIPF, L0, XT, ZT, TS } = G;
  // AUF: das Bild der nächsten Tafel blendet ein, sobald die Tafel darüber sich zu heben beginnt (die Szene: FD · .3; hier früher, damit unter der klappenden Tafel kein leeres Blatt steht)
  const FL = Z.fl, FD = Z.fd, AUF = { novum: FL.deck + FD * .12, audi: FL.novum + FD * .12, plakat: FL.audi + FD * .12 };
  // Bilder der Arbeiten vorab laden (fehlt eines, bleibt die typografische Tafel)
  const BMP = {};
  await Promise.all(Object.entries(BILD).map(async ([k, src]) => { const im = await bildBereit(src); if (im && im.naturalWidth) BMP[k] = im; }));
  // Schrift der Kennzeilen auf den Tafeln (Inter) muss geladen sein, bevor die Drucke gezeichnet werden
  if (!N && typeof document !== "undefined" && document.fonts) { try { await document.fonts.load('500 40px "Inter"'); } catch (e) { /* Ersatzschrift */ } }

  const uu = x => BWH + x, legX = v => FS + (TSX - FS) * v / VT;
  const FLAT = { nocut: 1, nofold: 1 };
  const TREE0 = treeModel(), TREE = { ...TREE0, H1: TREE0.H1 * TS, top: TREE0.top * TS,
    trunk: TREE0.trunk.map(p => ({ ...p, pts: p.pts.map(([x, y]) => [x * TS, y * TS]) })), back: TREE0.back.map(c => skal(c, TS)), front: TREE0.front.map(c => skal(c, TS)) };

  // ---------- Staffelei (Bestand): Vorderbeine, Mast, Querholm, Ablage, Kopfklemme, Stützbein ----------
  F.part("gest-staffelei", .01, .04);
  const tB = .06, dB = .09;
  const board = K.panel(R, [-BWH, ZB], [BWH, ZB], [0, -1], tB, dB, FB, { over: .025, nocut: 1 });
  const starr = () => K.panel(board, [-BWH, ZB], [BWH, ZB], [0, -1], 0, .01, 0, { over: 0, ...FLAT });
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
  const lip = K.panel(board, board.uv(uu(-LIPW), L0), board.uv(uu(LIPW), L0), [0, 1], tB + .12, .05, FB, { over: 0, ...FLAT });
  K.rect(lip, 0, DL * .97, 2 * LIPW, LIPD, WOOD3, .5);
  const lipF = K.panel(lip, lip.uv(0, LIPD), lip.uv(2 * LIPW, LIPD), [0, 1], tB + .15, .04, Q, { over: 0, ...FLAT });
  K.rect(lipF, 0, 0, 2 * LIPW, LIPF, WOOD3, .5);
  const VHk = VH;
  K.P(obenNd, [[uu(-CL), VHk - CH], [uu(CL), VHk - CH], [uu(CL), VHk + CH], [uu(-CL), VHk + CH]], CLAMP, .5, CH);
  K.P(obenNd, [[uu(-CL), VHk - CH], [uu(CL), VHk - CH], [uu(CL), VHk + CH], [uu(-CL), VHk + CH]], CLAMP, .5, -CH);
  K.P(obenNd, [[uu(-.05), VHk - .04], [uu(.05), VHk - .04], [uu(.05), VHk + .04], [uu(-.05), VHk + .04]], KNOB, .5, CH + .004);
  for (const v of [VHk - CH, VHk + CH]) {
    const f = K.panel(board, board.uv(uu(-CL), v), board.uv(uu(CL), v), [0, -1], tB + .06, .05, Q, { over: 0, ...FLAT });
    K.rect(f, 0, -CH, 2 * CL, CH, CLAMP, .5);
  }
  for (const sd of [-1, 1]) {
    const f = K.panel(board, board.uv(uu(sd * CL), VHk - CH), board.uv(uu(sd * CL), VHk + CH), [sd, 0], tB + .06, .05, Q, { over: 0, ...FLAT });
    K.rect(f, 0, -CH, 2 * CH, CH, CLAMP, .5);
  }
  // Stützbein klappt gleichzeitig mit dem Brett (Runde 1, 22.11.2026; vorher ab tB + .06: es stand dann als Verlängerung des Bretts senkrecht über der Klemme und ragte beim Hereinscrollen
  // durch den Text der Schnittstellen). Gleiches Fenster: es bleibt hinten auf dem Boden (Winkel −FRr · Fortschritt), der Fuß kommt nie über die Klemme.
  const leg = K.panel(board, board.uv(uu(-LEGW / 2), VHk), board.uv(uu(LEGW / 2), VHk), [0, -1], tB, dB, -(FB + FRr), { over: 0, lv: 1, nocut: 1 });
  K.rect(leg, 0, 0, LEGW, LEGL, WOOD2, .5);

  // ---------- Wand mit Fenster (gestaltung-raum.js, freigestellt): steht auf, sobald die Staffelei steht; Laibung, Brüstung, Fensterkreuz ----------
  F.part("gest-wand", .12, .04);
  const tW = .15, dW = .07, WW = WX1 - WX0, o0 = O0 - WX0, o1 = O1 - WX0, OW = O1 - O0, OH = S1 - S0, FD2 = .15, FWB = .08, SD = .24;
  const wall = K.panel(R, [WX0, ZW], [WX1, ZW], [0, -1], tW, dW, Q, { over: .02, nocut: 1 });
  K.P(wall, [[0, 0], [o0, 0], [o0, S0], [o0, S1], [o0, WH], [0, WH]], WALL, [.5, 0, .5, 0, .5, .5]);
  K.P(wall, [[o1, 0], [WW, 0], [WW, WH], [o1, WH], [o1, S1], [o1, S0]], WALL, [.5, .5, .5, 0, .5, 0]);
  K.P(wall, [[o0, 0], [o1, 0], [o1, S0], [o0, S0]], WALL, [.5, 0, .5, 0]);
  K.P(wall, [[o0, S1], [o1, S1], [o1, WH], [o0, WH]], WALL, [.5, 0, .5, 0]);
  K.P(wall, [[0, 0], [WW, 0], [WW, .16], [0, .16]], PLINTH, .5, .012);
  const tWc = tW + .04, dWc = .04;
  K.rect(K.panel(wall, wall.uv(0, WH), wall.uv(WW, WH), [0, -1], tWc, dWc, -Q, { over: 0, ...FLAT }), 0, 0, WW, WT, WALL, .5);
  K.rect(K.panel(wall, wall.uv(0, 0), wall.uv(0, WH), [-1, 0], tWc, dWc, -Q, { over: 0, ...FLAT }), 0, 0, WH, WT, WALL, .5);
  K.rect(K.panel(wall, wall.uv(WW, 0), wall.uv(WW, WH), [1, 0], tWc, dWc, -Q, { over: 0, ...FLAT }), 0, 0, WH, WT, WALL, .5);
  K.rect(K.panel(wall, wall.uv(o0, S0), wall.uv(o0, S1), [1, 0], tWc + .01, dWc, -Q, { over: 0, ...FLAT }), 0, 0, OH, WT, REVEAL, .5);
  K.rect(K.panel(wall, wall.uv(o1, S0), wall.uv(o1, S1), [-1, 0], tWc + .01, dWc, -Q, { over: 0, ...FLAT }), 0, 0, OH, WT, REVEAL, .5);
  K.rect(K.panel(wall, wall.uv(o0, S1), wall.uv(o1, S1), [0, 1], tWc + .01, dWc, -Q, { over: 0, ...FLAT }), 0, 0, OW, WT, REVEAL, .5);
  const rB = K.panel(wall, wall.uv(o0, S0), wall.uv(o1, S0), [0, -1], tWc + .01, dWc, -Q, { over: 0, ...FLAT });
  K.rect(rB, 0, 0, OW, WT, REVEAL, .5);
  const sill = K.panel(wall, wall.uv(o0, S0), wall.uv(o1, S0), [0, -1], tWc + .025, dWc, Q, { over: 0, ...FLAT });
  K.rect(sill, -.1, 0, OW + .1, SD, SILL, .5);
  K.rect(K.panel(sill, sill.uv(-.1, SD), sill.uv(OW + .1, SD), [0, -1], tWc + .04, .035, Q, { over: 0, ...FLAT }), 0, 0, OW + .2, .05, SILL, .5);
  const fr = K.panel(rB, rB.uv(0, FD2), rB.uv(OW, FD2), [0, -1], tWc + .04, dWc, Q, { over: 0, ...FLAT });
  const bar = (u0, v0, u1, v1) => K.P(fr, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], FRAME, .4);
  const KV = OH * .72, MID = OW / 2;
  bar(0, 0, FWB, OH); bar(OW - FWB, 0, OW, OH); bar(FWB, 0, OW - FWB, FWB); bar(FWB, OH - FWB, OW - FWB, OH);
  bar(FWB, KV - .045, OW - FWB, KV + .045);
  bar(MID - .04, FWB, MID + .04, KV - .045); bar(MID - .032, KV + .045, MID + .032, OH - FWB);
  const SV = FWB + (KV - .045 - FWB) / 2;
  bar(FWB, SV - .022, MID - .04, SV + .022); bar(MID + .04, SV - .022, OW - FWB, SV + .022);
  // Polish P4 (23.11.2026, Plan C7, Raumfassung gestaltung-h01: „Wand mit Raumtiefe, Fenster mit Himmel und Licht“): Licht und Tiefe als Drucke, ohne neue Teile.
  //  - Himmel: Glas hinter dem Fensterkreuz, oben über der Krone Himmelblau, darunter schnell klar (die Krone bleibt so grün wie vorher), ein zarter Glanzstreifen
  //  - Wand: von links oben her heller (Licht wie die Schatten der Seite), unten über dem Sockel ein Hauch dunkler (Tiefe zum Boden), unter der Fensterbank ein weicher Schatten; die
  //    Fensteröffnung bleibt frei. (Laibung und Boden bekommen kein eigenes Licht: frontal sind die Laibungen nur Kanten, der Boden ist das Papier der Seite.)
  const WAND_AN = b => sm((b - (tW + .06)) / .03), GLAS_AN = b => sm((b - (tWc + .06)) / .03), PXW = 120;
  const glas = K.decal(Math.round(OW * 160), Math.round(OH * 160), (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(160,192,234,.74)"); g.addColorStop(.2, "rgba(184,208,240,.46)"); g.addColorStop(.38, "rgba(206,223,245,.16)"); g.addColorStop(.7, "rgba(226,236,250,.07)"); g.addColorStop(1, "rgba(232,240,251,.05)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const s = x.createLinearGradient(0, 0, W, H * .55);
    s.addColorStop(.18, "rgba(255,255,255,0)"); s.addColorStop(.3, "rgba(255,255,255,.26)"); s.addColorStop(.36, "rgba(255,255,255,0)"); s.addColorStop(.44, "rgba(255,255,255,.13)"); s.addColorStop(.48, "rgba(255,255,255,0)");
    x.fillStyle = s; x.fillRect(0, 0, W, H);
  }, OW, OH, 0, .02);
  glas.sched = GLAS_AN;
  K.onPanel(wall, glas, o0 + OW / 2, S0 + OH / 2, 1, [0, -1], -(FD2 + .04));
  // Wand: ganze Fläche ohne die Öffnung (Leinwand: oben = Oberkante der Wand; u läuft auf der Leinwand von links nach rechts)
  const putz = K.decal(Math.round(WW * PXW), Math.round(WH * PXW), (x, W, H) => {
    const s = W / WW, Y = v => H - v * s;
    const l = x.createRadialGradient(W * .1, H * .05, 0, W * .1, H * .05, W * 1.05);
    l.addColorStop(0, "rgba(255,255,255,.24)"); l.addColorStop(.55, "rgba(255,255,255,.08)"); l.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = l; x.fillRect(0, 0, W, H);
    const u = x.createLinearGradient(0, Y(1.3), 0, Y(.16));
    u.addColorStop(0, "rgba(70,92,128,0)"); u.addColorStop(1, "rgba(70,92,128,.13)");
    x.fillStyle = u; x.fillRect(0, Y(1.3), W, Y(.16) - Y(1.3));
    const sb = x.createLinearGradient(0, Y(S0), 0, Y(S0 - .42));
    sb.addColorStop(0, "rgba(60,82,118,.17)"); sb.addColorStop(1, "rgba(60,82,118,0)");
    x.fillStyle = sb; x.fillRect(o0 * s - .06 * s, Y(S0), (OW + .12) * s, Y(S0 - .42) - Y(S0));
    x.clearRect(o0 * s, Y(S1), OW * s, Y(S0) - Y(S1));
  }, WW, WH, 0, .02);
  putz.sched = WAND_AN;
  K.onPanel(wall, putz, WW / 2, WH / 2, 1, [0, -1], .004);

  // ---------- Baum (Bestand, kleiner): steht hinter dem Fenster nach der Skizze auf (Entwurf, dann Umsetzung) ----------
  F.part("gest-baum", Z.baum - .02, .04);
  const tTree = Z.baum, XO = 1.6 * TS;
  const tree = K.panel(R, [XT - XO, ZT], [XT + XO, ZT], [0, -1], tTree, .05, Q, { over: .03, nocut: 1, lv: 2 });
  for (const pc of TREE.trunk) K.P(tree, pc.pts.map(([x, y]) => [x + XO, y]), pc.leaf ? CROWN_B : BARK, pc.e);
  const half = (c, sd, ang, t0, col) => {
    const nd = K.panel(tree, tree.uv(XO, c.y0), tree.uv(XO, c.y1), [sd, 0], t0, .04, ang, { over: .04, ...FLAT, lv: ang < 0 ? 1 : 3 });
    for (const pc of c.parts) K.P(nd, pc.pts.map(([x, y]) => [y - c.y0, Math.abs(x)]), col, pc.e);
    return nd;
  };
  half(TREE.back[0], 1, -TREE.AB, tTree + .045, CROWN_B); half(TREE.back[1], -1, -TREE.AB, tTree + .045, CROWN_B);
  half(TREE.front[0], 1, TREE.AF, tTree + .06, CROWN_F); half(TREE.front[1], -1, TREE.AF, tTree + .06, CROWN_F);

  // ---------- Tafeln (Bestand): liegen gestaffelt auf dem Brett (Deckblatt zuoberst), klappen über die Klemme nach hinten auf das Stützbein (Anschlag, Rückprall) ----------
  F.part("gest-tafeln", .1, .05);
  const ORDER = ["deck", "novum", "audi", "plakat"], NP = ORDER.length, STEP = 4, RB = N ? .02 : .025, LIFT = .0012, KL = { ...GES.klapp, e: GES.klapp.winkel * PI / 180 };
  const X0 = -SW / 2;
  const sheetOf = k => {
    const lv = 2 + (NP - 1 - k) * STEP, a = [X0, ZR], b = [X0 + SW, ZR], f = FL[ORDER[k]];
    const mkN = (par, ang, t0, d) => K.panel(par, a, b, [0, 1], t0, d, ang, { nocut: 1, nofold: 1, over: 0, lv });
    let C;
    if (f === undefined) C = mkN(board, 0, 0, .01);
    else {
      // Runde 5 (22.11.2026, Erik: Staffelei wieder in alter Größe, ohne dass ein Blatt über den oberen Fensterrand klappt): die Tafel schwingt nicht mehr senkrecht über die Klemme
      // (Spitze eine ganze Tafelhöhe darüber), sondern hebt sich nach vorn bis knapp über waagerecht (KL.heb, von vorn fast nur noch eine Kante), gleitet flach und um KL.hub
      // angehoben über die Klemme nach hinten (KL.schub, der Hub geht mit dem Ende des Schubs zurück) und legt sich dort auf das Stützbein (KL.ab, Rückprall wie vorher). Höchster Punkt: Klemme + SH · sin(KL.e) + KL.hub.
      // Bild und Skizze blassen aus, während sie sich hebt (KL.blass), flach von oben zeigt sie nur noch Papier
      const [h0, h1] = KL.heb, [s0, s1] = KL.schub, [a0, a1] = KL.ab, e = KL.e;
      const A = mkN(board, FB + e, f + FD * h0, FD * (h1 - h0));
      const S0 = F.slide(A, [0, 0, -SH], f + FD * s0, FD * (s1 - s0), { lv, over: 0, nocut: 1, nofold: 1 });
      // Hub über die Klemme: hebt sich mit dem Anfang des Schubs ab und setzt sich mit seinem Ende wieder auf (hinten liegt die Tafel wie vorher an der Klemme, kein Streifen darüber)
      const hb = (cv, u0, u1) => sm((cv - f - FD * u0) / (FD * (u1 - u0)));
      const S = F.slide(S0, [0, KL.hub, 0], f + FD * s0, FD * (s1 - s0), { lv, nocut: 1, nofold: 1, fn: cv => hb(cv, s0, s0 + .14) * (1 - hb(cv, s1 - .12, s1 + .04)) });
      // Scharnier jetzt an der früheren Unterkante (sie liegt nach dem Schub an der Klemme); negativ: der hintere Teil senkt sich zur Rückseite der Tafel hin
      const mkH = (par, ang, t0, d) => K.panel(par, [X0, ZR + SH], [X0 + SW, ZR + SH], [0, -1], t0, d, ang, { nocut: 1, nofold: 1, over: 0, lv });
      const Ab = mkH(S, -(FRr - GAP - e), f + FD * a0, FD * (a1 - a0)), Bn = mkH(Ab, RB, f + FD + .004, .014), Cn = mkH(Bn, -RB, f + FD + .02, .018);
      C = mkN(Cn, 0, 0, .001);                                                       // Fläche im Rahmen der Tafel (Bild und Skizze stehen richtig herum)
    }
    K.rect(C, 0, 0, SW, SH, PAGE, .5);
    return C;
  };
  // Bild einer Tafel: blendet ein, sobald die Tafel darüber sie freigibt, und geht, wenn sie selbst wegklappt (Runde 5: während sie sich nach vorn hebt, lage.js GES.klapp.blass)
  // Polish P4 (23.11.2026, Plan C7/E1.9 „Szene ist Träger“): im Breitbild steht unter dem Bild die Kennzeile des Werks als Druck auf der Tafel (Wortlaut aus inhalt/gestaltung.js, angabe =
  // .kennzeile des Halts in index.html; dort ist sie im Breitbild nur noch für Vorleser da, stil.css #gestaltung), grau wie die Kennzeile der Seite, bündig mit der linken Bildkante; sie kommt und
  // geht mit dem Bild
  const bild = (nd, k) => {
    const b = bildflaecheGes(fmt, k), PXU = 520, on = AUF[k], off = FL[k] !== undefined ? FL[k] + FD * KL.blass : null;
    const pr = K.decal(Math.round(b.w * PXU), Math.round(b.h * PXU), (x, W, H) => drawWork(x, W, H, BMP[k], TEXTE[k] && TEXTE[k].zeichen), b.w, b.h, on, .02);
    pr.sched = bb => sm((bb - on) / .02) * (off === null ? 1 : 1 - sm((bb - off) / .01));
    K.onPanel(nd, pr, b.u + b.w / 2, b.v + b.h / 2, 1, [0, -1], LIFT * .5);
    const angabe = TEXTE[k] && TEXTE[k].angabe;
    if (b.kv !== null && angabe) {
      const ks = GES.tafel[fmt].ks, kw = SW - b.ku - GES.tafel[fmt].M, kh = ks * 2.2, KPX = 900;
      const kz = K.decal(Math.round(kw * KPX), Math.round(kh * KPX), (x, W, H) => {
        // Reparaturrunde 5 (Sichtprüfung: „Logo und Styleguide, ehrenamtli“ – die Kennzeile lief über den rechten Rand des Drucks und war abgeschnitten): reicht die Breite nicht,
        // wird die Schrift so weit kleiner, dass die ganze Zeile auf der Tafel steht (Wortlaut unverändert)
        const s = W / kw, setze = g => { x.font = `500 ${ks * s * g}px "Inter", system-ui, sans-serif`; if ("letterSpacing" in x) x.letterSpacing = (ks * .06 * s * g) + "px"; };
        setze(1); x.textBaseline = "middle"; x.fillStyle = "#6c6c70";
        const bw = x.measureText(angabe).width; if (bw > W * .985) setze(W * .985 / bw);
        x.fillText(angabe, 0, H / 2);
      }, kw, kh, on, .02);
      kz.sched = pr.sched;
      K.onPanel(nd, kz, b.ku + kw / 2, b.kv, 1, [0, -1], LIFT * .5);
    }
    return pr;
  };
  const sheets = {};
  for (const k of ORDER) { const C = sheetOf(ORDER.indexOf(k)); if (k !== "deck") bild(C, k); sheets[k] = C; }

  // Deckblatt (Bestand): Bleistiftskizze des Baums mittig auf der ganzen Tafel, zeichnet sich am Halt staffelei, geht, wenn das Deckblatt wegklappt
  {
    const C = sheets.deck, area = skizzeGes(fmt), T0 = TREE0, TOPY = T0.top;
    const sc = Math.min((area[2] - area[0]) / 3.2, (area[3] - area[1]) / (TOPY + .1));
    const cxS = (area[0] + area[2]) / 2, gyS = area[1] + (area[3] - area[1] + (TOPY + .1) * sc) / 2 - .05 * sc;
    const X = tx => cxS + tx * sc, Y = ty => gyS - ty * sc;
    const proj = (c, ang) => c.parts.map(p => ({ pts: p.pts.map(([x, y]) => [x * Math.cos(ang), y]), e: p.e }));
    const FR2 = [...proj(T0.front[0], T0.AF), ...proj(T0.front[1], T0.AF)], BK = [...proj(T0.back[0], T0.AB), ...proj(T0.back[1], T0.AB)];
    const inF = (x, y) => FR2.some(p => insideConvex(p.pts, x, y));
    const inT = (x, y) => T0.trunk.some(p => insideConvex(p.pts, x, y));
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
    outline(FR2, () => false); outline(T0.trunk, inF); outline(BK, (x, y) => inF(x, y) || inT(x, y));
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
    // Tafel liegt im Plan von der Klemme (ZR) nach +z; v nach unten = +z
    const seg = s => [[X0 + X(s[0]), ZR + Y(s[1])], [X0 + X(s[2]), ZR + Y(s[3])]];
    const skFade = b => 1 - sm((b - (FL.deck + FD * KL.blass)) / .012);   // Runde 5: geht mit dem Heben des Deckblatts (vorher FD · .3 … + .02)
    F.sketch(C, raw.map(seg), Z.skizze[0], Z.skizze[1], { a: .62, dy: .0009, fade: skFade });
    F.sketch(C, hatch.map(seg), Z.schraffur[0], Z.schraffur[1], { a: .32, dy: .0009, fade: skFade });
  }

  // ---------- Schatten: weiches Oval unter der Staffelei und am Fuß der Wand, solange sie stehen (die Seite ist der Boden; der Baum steht verdeckt hinter der Wand) ----------
  const auf = (b0, b1) => b => sm((b - b0) / (b1 - b0));
  K.schatten(-FS, FS, G.zFuss, ZB, auf(.1, .22));
  K.schatten(WX0, WX1, ZW - .1, ZW + .35, auf(tW + .03, tW + .1));

  // ---------- Konstruktionsphase (Bestand): Bleistiftplan auf dem Papier, Gerüst der Staffelei in Haarlinien ----------
  const plan = pts => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
  F.sketch(R, [
    ...plan([[-FS - LW / 2, ZB], [FS + LW / 2, ZB], [TSX + LW / 2, ZR], [-TSX - LW / 2, ZR]]),
    ...plan([[-LEGW / 2, ZR], [LEGW / 2, ZR], [LEGW / 2, ZR - LEGL], [-LEGW / 2, ZR - LEGL]]),
    ...plan([[-SW / 2, ZR], [SW / 2, ZR], [SW / 2, ZR + SH], [-SW / 2, ZR + SH]])
  ], 0, .04, { a: .34, fade: b => 1 - sm((b - (tB + .01)) / .04) });
  F.sketch(R, [...plan([[WX0, ZW], [WX1, ZW], [WX1, ZW - WH], [WX0, ZW - WH]]), ...plan([[O0, ZW - S0], [O1, ZW - S0], [O1, ZW - S1], [O0, ZW - S1]])],
    .012, .04, { a: .3, fade: b => 1 - sm((b - (tW + .005)) / .04) });
  // Runde 4 (22.11.2026, C2 „Staffelei als dünner Mast unter dem Text der Schnittstellen“): das Gerüst der Staffelei zeichnet sich mit dem der Wand (vorher .01 … .055: beim Hereinscrollen
  // stand nur seine Spitze als hohes Linienbündel allein am unteren Fensterrand)
  // Runde 6 (22.11.2026, C6 „Gerüstreste am unteren Rand im Anlauf“): beide Gerüste beginnen später (vorher .085 bzw. .09: bei rund .7 Fensterhöhen vor der Bühne standen die ersten
  // Striche der Klemme allein am Fensterrand), erst wenn die Spitze der Staffelei ein Stück im Fenster steht; Größe und Bauzeiten der Staffelei unverändert
  F.geruest({ tags: ["gest-staffelei"], t0: .115, t1: .145, du: .022, a: .5, bAt: .3 });
  F.geruest({ tags: ["gest-wand"], t0: .115, t1: .155, du: .025, a: .45 });
  return { G };
}
