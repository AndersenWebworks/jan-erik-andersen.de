// Szene 5 „Gestaltung“, Raumfassung der zweiten Runde (12.11.2026; Auftrag _pruefung/plan-2026-11-12/AUFTRAG-BESTAND-RAUM.md).
// Grundlage ist die alte Szene staffelei.js (Stand 10.11.2026): alle Modelle, ihre Lage je Format, ihre Ereignisse, die Halte und der Weg des Punktes stammen von dort, der Modellcode ist
// übernommen. Neu ist nur, wie die Schrift steht: kein Text mehr auf den Tafeln, die Schrift steht frei im Raum in der Typografie des Musters (neuewebsite-raum.js): Inter variabel als
// „Inter Plakat“, hauchdünn gegen sehr fett, Tinte #303033, Rot nur die Linie des Punktes. staffelei.js bleibt unverändert; Schalter: raum-schalter.js (#gestaltung=raum bzw. window.RAUM_SZENEN).
//
// Ablauf je Halt (Halte und Bauzustände wie staffelei.js; Rezept werkzeug/haltepunkte/gestaltung-raum.mjs; Stellgrößen gestaltung-raum-masse.js):
//   eingang    ALT: Durchflug. Bleistiftplan von Staffelei und Wand auf dem Bogen, Raster, die Lettern „Gestaltung“ (Marke) stehen am Scharnier, das Gerüst der Staffelei in Haarlinien.
//              In der Fahrt zum ersten Halt (Rezept aufbau) stehen Staffelei, Wand und Baum auf, die Lettern gehen. NEU: mit dem Gerüst erscheint „Entwurf“ hauchdünn links, mit dem fertigen Aufbau „Umsetzung“ sehr fett darunter: das Gewicht der Schrift erzählt den Satz, bevor er gelesen wird.
//              Korrekturrunde: beides steht mit dem Rest des Satzes in einer Spalte links der Tafel und liest sich von oben nach unten in einem Zug.
//   staffelei  ALT: der Punkt steht links auf der Ablage; im Ereignis zeichnet sich die Bleistiftskizze des Baums auf dem Deckblatt (jetzt mittig und größer, die Tafel trägt nur sie).
//              NEU: im Ereignis kommen „und“ hinter „Entwurf“, der Rest von Satz 1 als Lesespalte links neben der Tafel, nach der Skizze Satz 2 darunter. Der Leistungssatz stand bisher
//              auf dem Deckblatt.
//   novum      ALT: das Deckblatt klappt über die Klemme nach hinten (Anschlag, Rückprall, Einrasten) und gibt die Tafel NOVUM frei, ihr Bild blendet ein (Bild oder, nach ZEIGE, die
//              typografische Fläche mit dem C). NEU: Angabe dünn und Titel sehr fett über der Tafel, der Satz als Lesespalte links; Tafelschrift und Satz auf der Tafel entfallen.
//   audi       ALT: NOVUM klappt, Audi frei (Bild quer, mittig). NEU: wie novum („Motiv 1940er, 2009“ über „100 Jahre Audi“).
//   plakat     ALT: Audi klappt, Take the Gloves Off frei (Bild). NEU: wie novum. Die letzte Tafel bleibt liegen (kein Rückzug, siehe staffelei.js).
//   ausgang    ALT: Durchflug: rechts hinunter, Zacke, rechts an der Wand vorbei zum Ausgang der Insel.
// Freie Schrift: Flächen senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt, um az gedreht), auf einer gedachten Tafel in der Tiefe der Tafeln der Staffelei;
// Lage in Bildpunkten des Bezugsfensters gerechnet (gestaltung-raum-masse.js SCHRIFT, KAM): Tafel, Fenster und Schrift teilen ein Raster, dessen Ursprung die linke obere Ecke der Tafeln
// ist. Am Halt liegt über jedem Druck HTML (raumtext, opsz 32). Texte wörtlich aus inhalt/gestaltung.js, beim Bau geprüft (warn). Jede Schrift blendet in der Fahrt zum nächsten Halt aus
// (kein Text bleibt nach seinem Halt stehen) und beim Zurückscrollen wieder ein.
// Gestaltet ist das Breitbild; hochkant behält die Struktur je Format (Schrift als Spalte oben, Staffelei darunter) und zeigt alle Texte, mehr nicht.
// Bilder: ZEIGE wie staffelei.js (plakat ja, novum und audi nein, bis Erik sie bestätigt); ohne Bild die typografische Fläche mit dem Zeichen (drawWork).
// Genutzte Kern-API: K.sheet, K.word, K.print, K.decal, K.onPanel, K.panel, K.rect, K.P, K.measure, K.anim, K.post, K.hz, K.szT, F.part, F.sketch, F.geruest, F.spur; raumtext/typo aus raumtext.js.
import { tronWeg } from "./tron.js";
import { TEXTE } from "./inhalt/gestaltung.js";
import { raumtext, typo } from "./raumtext.js";
import { masse, weg as wegPunkte, bildflaeche, skizzenflaeche, BAU, FL, FD, AUF, ZEIT, HALTE, TAFEL_VON, WORTLAUT } from "./gestaltung-raum-masse.js";

// Inter (variabel) aus fonts/ der Seite als „Inter Plakat“ (wie das Muster; der Bau der Drucke und das Messen brauchen die geladene Schrift: Wartepunkt auf oberster Ebene)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[gestaltung-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Schrift steht in der Ersatzschrift:", e); }

const IMPRINT = { fill: "#edeff5", col: "#c9cbd1", line: 2.2 };

// Bilder (ImageBitmap) aus bilder/staffelei-bilder.js (eingebettet; die Vorschau-Sandbox sperrt Nachladungen). Fehlt ein Bild, bleibt die typografische Tafel.
// ZEIGE: welche Bilddatei gezeigt wird (Stand wie staffelei.js). NOVUM und Audi stehen in TEXTE-ABNAHME (10.11.2026) als „Bild noch nicht vorhanden“; die Dateien staffelei-novum.jpg und
// staffelei-audi.jpg aus dem Bestand bleiben liegen und werden erst gezeigt, wenn Erik sie bestätigt: dann hier auf true setzen, sonst nichts zu ändern.
const ZEIGE = { plakat: true, novum: false, audi: false };
const BMP = {};
const ladeBilder = async pfad => {
  try {
    const { BILDER } = await import(pfad);
    await Promise.all(Object.entries(BILDER).map(async ([k, b64]) => {
      if (!ZEIGE[k]) return;
      const bin = atob(b64), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      BMP[k] = await createImageBitmap(new Blob([buf], { type: "image/jpeg" }));
    }));
  } catch (e) { console.warn("gestaltung-raum: Bilder fehlen (" + pfad + "), typografische Tafeln", e && e.message); }
};
await ladeBilder("./bilder/staffelei-bilder.js");

// Bildfläche (staffelei.js): das Bild füllt die Fläche (gleiches Verhältnis, nichts gestaucht), feine Haarlinie als Kante.
// Ohne Bild eine typografische Tafel: leicht getöntes Feld mit Haarlinie, darin groß das Zeichen aus dem Satz in der Marke (Newsreader N4), optisch mittig; nichts wirkt leer oder „fehlt“.
function drawWork(x, W, H, im, zeichen) {
  if (im) {
    x.drawImage(im, 0, 0, W, H);
    x.strokeStyle = "rgba(48,48,51,.22)"; x.lineWidth = Math.max(1, H * .0016); x.strokeRect(.5, .5, W - 1, H - 1);
    return;
  }
  x.fillStyle = "#eceef4"; x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(48,48,51,.2)"; x.lineWidth = Math.max(1, Math.min(W, H) * .004); x.strokeRect(.5, .5, W - 1, H - 1);
  if (!zeichen) return;
  let em = Math.min(W, H) * .62;
  x.font = `380 ${em}px "Newsreader N4", "Newsreader", serif`; x.letterSpacing = (-.018 * em) + "px";
  let m = x.measureText(zeichen);
  if (m.width > W * .72) { em *= W * .72 / m.width; x.font = `380 ${em}px "Newsreader N4", "Newsreader", serif`; x.letterSpacing = (-.018 * em) + "px"; m = x.measureText(zeichen); }
  const cx = (W - m.width) / 2, cy = H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  x.fillStyle = "rgba(48,48,51,.86)"; x.textBaseline = "alphabetic"; x.fillText(zeichen, cx, cy);
}

// ---------- Baum (Pop-up, staffelei.js): Stammblatt mit Ästen und Leittrieb, zwei Kronen aus je zwei Hälften ----------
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

export { BAU };

export default function* (K, o = {}) {
  const { F, R, V, Q, PI, sm, THREE, narrow: N } = K;
  const fmt = N ? "n" : "d";
  const warn = s => console.warn("[gestaltung-raum] " + s);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const WOOD = c3("#d2d4da"), WOOD2 = c3("#c6c9ce"), WOOD3 = c3("#dcdee4"), CLAMP = c3("#b4b6bb"), KNOB = c3("#97999d");
  const PAGE = c3("#f6f8fe"), WALL = c3("#e1e4e9"), REVEAL = c3("#d5d7dd"), SILL = c3("#eaedf2"), FRAME = c3("#f3f5fb"), PLINTH = c3("#cfd2d7");
  const CROWN_B = c3("#cdd6c1"), CROWN_F = c3("#dfe5d3"), BARK = c3("#bbbec3");

  // ---------- Verschiebung im Bogen und Zeitabbildung (Szene 0 … 1 -> Baufortschritt b0 … b1) ----------
  const ox = o.x || 0, oz = o.z || 0, B0 = o.b0 || 0, B1 = o.b1 === undefined ? 1 : o.b1, SP = B1 - B0;
  const T = t => B0 + t * SP, D = d => d * SP;
  const rp = a => [a[0] + ox, a[1] + oz];
  const P3 = (x, y, z) => V(x + ox, y, z + oz);
  const hinge = (par, a, b, n, t0, d, ang, opt) => K.panel(par, par === R ? rp(a) : a, par === R ? rp(b) : b, n, T(t0), D(d), ang, opt);
  const part = (name, t0, d) => F.part(name, T(t0), D(d));
  const FLAT = { nocut: 1, nofold: 1 };

  // ---------- Maße (gestaltung-raum-masse.js lage(): die Zahlen aus staffelei.js) und Schriftsatz mit der geladenen Schrift gemessen ----------
  const mess = (s, wt) => K.measure([s], { fam: PLAKAT_FAM, wt, track: 0 }).tw;
  const M = masse(fmt, mess), G = M.G;
  const { ZB, FB, FRr, SW, SH, VB, VS, VH, GAP, RY, LEGL, LEGW, ZR, BWH, FS, TSX, LW, MW, CL, CH, VT, DL, DM, DQ, LIPW, LIPD, LIPF, L0, yAb, zAb, zAbV, zKl, zTaf,
    ZW, WT, WX0, WX1, WH, O0, O1, S0, S1, XT, ZT, KOPF_E, KOPF_Z, zL, yL, xL, xR } = G;
  const uu = x => BWH + x, legX = v => FS + (TSX - FS) * v / VT;
  const OW = O1 - O0, OH = S1 - S0, FD2 = .15, FWB = .09, SD = .26;
  const TREE = treeModel(), TOPY = TREE.top;

  if (o.sheet !== false) K.sheet(M.sheet.x0 + ox, M.sheet.x1 + ox, M.sheet.z0 + oz, M.sheet.z1 + oz, "#f5f8fd", o.sheetFrom !== undefined ? o.sheetFrom : -1);

  // ---------- Überschrift (ALT): Lettern „Gestaltung“ stehen schon beim Eintreten (Bogen mit Plan), gehen, wenn die Staffelei aufsteht ----------
  part("gest-titel", 0, .01);
  let head = null;
  if (o.heading !== false) {
    const he = KOPF_E, w = K.measure(["Gestaltung"], { font: "marke" }).tw * he;
    const mc = document.createElement("canvas").getContext("2d"); mc.font = '380 120px "Newsreader N4", "Newsreader", serif';
    const desc = Math.max(.2, mc.measureText("Gestaltung").actualBoundingBoxDescent / 120) + .05;
    head = K.word(["Gestaltung"], he, -w / 2 + ox, KOPF_Z + oz, T(.004), D(.045), { font: "marke", clock: "b", base: desc * he, imprint: { ...IMPRINT, closeB: .01 } });
    head.off = T(.13);
  }

  // ---------- Staffelei (ALT): Vorderbeine, Mast, Querholm, Ablage, Kopfklemme, Stützbein ----------
  part("gest-staffelei", .01, .04);
  const tB = .06, dB = .09;
  const board = hinge(R, [-BWH, ZB], [BWH, ZB], [0, -1], tB, dB, FB, { over: .025, nocut: 1 });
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
  yield "staffelei";

  // ---------- Wand mit Fenster (ALT): steht auf, wenn die Staffelei ihren Faltplan geräumt hat ----------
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
  yield "wand";

  // ---------- Baum draußen (ALT) ----------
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
  yield "baum";

  // ---------- Tafeln (ALT): liegen gestaffelt auf dem Brett (Deckblatt zuoberst), klappen über die Klemme nach hinten auf das Stützbein (Rückprall). Reihenfolge = Reihenfolge des Klappens ----------
  // NEU: die Tafeln tragen nur noch das Bild der Arbeit (mittig) bzw. die Skizze; keine Drucke mehr auf ihnen.
  part("gest-tafeln", .1, .05);
  const ORDER = ["deck", "novum", "audi", "plakat"], NP = ORDER.length, STEP = 4, PA = PI + FB + FRr - GAP, RB = N ? .02 : .025, LIFT = .0012;
  const X0 = -SW / 2;
  const sheetOf = (k, x0, w, h) => {
    const lv = 2 + (NP - 1 - k) * STEP, a = [x0, ZR], b = [x0 + w, ZR], f = FL[ORDER[k]];
    const mkN = (par, ang, t0, d) => K.panel(par, rp(a), rp(b), [0, 1], T(t0), D(d), ang, { nocut: 1, nofold: 1, over: 0, lv });
    let C;
    if (f === undefined) C = mkN(board, 0, 0, .01);
    else { const A = mkN(board, PA, f, FD), Bn = mkN(A, -RB, f + FD + .004, .014); C = mkN(Bn, RB, f + FD + .02, .018); }
    K.rect(C, 0, 0, w, h, PAGE, .5);
    return C;
  };
  const bild = (nd, b, on) => {
    const PXU = 520, fr2 = K.decal(Math.round(b.w * PXU), Math.round(b.h * PXU), (x, W, H) => drawWork(x, W, H, BMP[b.id], b.zeichen), b.w, b.h, on, D(.02));
    K.onPanel(nd, fr2, b.u + b.w / 2, b.v + b.h / 2, 1, [0, -1], LIFT * .5);
    return fr2;
  };
  const sheets = {}, bilder = {};
  for (const k of ORDER) {
    const C = sheetOf(ORDER.indexOf(k), X0, SW, SH);
    if (k !== "deck") bilder[k] = bild(C, bildflaeche(fmt, k), T(AUF[k]));
    sheets[k] = C;
    yield "tafel-" + k;
  }
  // Bild einer Tafel geht, wenn sie wegklappt (die Rückseite zeigt nach vorn; die Textur bliebe sonst beim Zurückblättern einen Moment stehen)
  for (const k of ["novum", "audi"]) bilder[k].off = T(FL[k] + FD * .35);
  // Deckblatt (ALT): Bleistiftskizze des Baums (zeichnet sich im Ereignis des ersten Halts, geht, wenn das Deckblatt wegklappt); NEU mittig auf der ganzen Tafel
  {
    const C = sheets.deck, area = skizzenflaeche(fmt);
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
    // Tafel liegt im Plan von der Klemme (ZR) nach +z; v nach unten = +z
    const seg = s => [rp([X0 + X(s[0]), ZR + Y(s[1])]), rp([X0 + X(s[2]), ZR + Y(s[3])])];
    const skFade = b => 1 - sm((b - T(FL.deck + FD * .3)) / .02);
    F.sketch(C, raw.map(seg), T(.36), D(.028), { a: .62, dy: .0009, fade: skFade });
    F.sketch(C, hatch.map(seg), T(.383), D(.01), { a: .32, dy: .0009, fade: skFade });
    yield "skizze";
  }

  // ---------- Freie Schrift (NEU): je Halt die Teile aus gestaltung-raum-masse.js (Zeilen, Größe, Gewicht, Ort der Grundlinie, Zeitfenster) ----------
  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau); opsz 32 am HTML festhalten
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });
  // Druck so stellen, dass der linke Punkt der (letzten) Grundlinie bei B liegt; X, Y die Achsen der Fläche senkrecht zur Blickachse der Haltekamera
  const richten = (pr, B, X, Y, e) => {
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.copy(B).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };
  const optionen = t => t.rolle === "text" ? { ...typo("text", { fam: PLAKAT_FAM, wt: t.wt, col: INK }), lh: t.lh } : { fam: PLAKAT_FAM, wt: t.wt, track: 0, col: INK, lh: t.lh, hi: 2 };
  // Deckkraft: ein über b (on, fade), aus mit dem Wegklappen der Tafel des Halts (b, Rückfallweg ohne Haltepunkte) und in der Fahrt zum nächsten Halt (K.szT: in den ersten ZEIT.aus der
  // Fahrt; zurückscrollen holt die Schrift wieder). Die Schrift eines Halts steht so nie im Bild des nächsten.
  const stopsVon = nm => { const S = K.hz && K.hz.stops; if (!S) return null; const i = S.findIndex(s => s.name === nm); return i < 0 ? null : [S[i], S[i + 1]]; };
  const deckkraft = (nm, z, offB) => b => {
    let a = sm((b - T(z.on)) / D(z.fade));
    if (offB !== undefined) a *= 1 - sm((b - T(offB)) / D(ZEIT.ausB));
    const q = stopsVon(nm);
    if (q && q[1]) a *= 1 - sm(((K.szT || 0) - q[0].ru) / Math.max(1e-6, ZEIT.aus * (q[1].an - q[0].ru)));
    return a;
  };
  const texte = {};
  for (const nm of HALTE) {
    const H = M.halte[nm], X = new THREE.Vector3(...H.kam.X), Y = new THREE.Vector3(...H.kam.Y), grp = "gr-" + nm;
    const tafel = TAFEL_VON[nm], offB = FL[tafel] !== undefined ? FL[tafel] + FD * .35 : undefined;
    // Wortlaut: die gesetzten Zeilen müssen wörtlich den Texten entsprechen
    const zeilenVon = ids => H.teile.filter(t => ids.includes(t.id)).flatMap(t => t.zeilen).join(" ");
    const soll = WORTLAUT(nm), ist = nm === "staffelei" ? { satz1: zeilenVon(["entwurf", "und", "umsetzung", "rest"]), satz2: zeilenVon(["satz2"]) } : { angabe: zeilenVon(["angabe"]), titel: zeilenVon(["titel"]), text: zeilenVon(["text"]) };
    for (const k of Object.keys(soll)) if (soll[k] !== ist[k]) warn(`Wortlaut ${k} (Halt ${nm}) weicht ab: „${ist[k]}“ statt „${soll[k]}“`);
    texte[nm] = [];
    for (const t of H.teile) {
      const pr = K.print(t.zeilen, t.e, 2, { ...optionen(t), grp });
      pr.sched = deckkraft(nm, t.zeit, offB);
      richten(pr, new THREE.Vector3(t.B[0] + ox, t.B[1], t.B[2] + oz), X, Y, t.e);
      rt(pr, { halte: [nm], opsz: true });
      texte[nm].push(pr);
    }
    yield "schrift-" + nm;
  }

  // ---------- Konstruktionsphase (ALT): Bleistiftplan auf dem Bogen, Gerüst im Raum, Bleistiftspur ----------
  const plan = (pts, closed = true) => { const s = []; for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) s.push([rp(pts[i]), rp(pts[(i + 1) % pts.length])]); return s; };
  const easelPlan = [
    ...plan([[-FS - LW / 2, ZB], [FS + LW / 2, ZB], [TSX + LW / 2, ZR], [-TSX - LW / 2, ZR]]),
    ...plan([[-LEGW / 2, ZR], [LEGW / 2, ZR], [LEGW / 2, ZR - LEGL], [-LEGW / 2, ZR - LEGL]]),
    ...plan([[-SW / 2, ZR], [SW / 2, ZR], [SW / 2, ZR + SH], [-SW / 2, ZR + SH]])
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

  // ---------- Weg des Punktes (ALT; Wegpunkte: gestaltung-raum-masse.js weg): nur achsparallele Geraden und Viertelkreise (tron.js) ----------
  const weg = { start: "eingang", bHead: T(BAU.kopf), tron: ({ out, inn }) => {
    const W = tronWeg(wegPunkte(fmt, [out[0] - ox, out[1] - oz], [inn[0] - ox, inn[1] - oz], M).map(p => ({ ...p, p: [p.p[0] + ox, p.p[1], p.p[2] + oz] })), { r: .3 });
    if (W.fehler && W.fehler.length) warn("Tron-Weg: " + JSON.stringify(W.fehler));
    return W;
  } };

  // Bauzustände der Halte: Rezept und Szene müssen dieselben Zahlen tragen (die Zeitfenster der Modelle und der Schrift hängen daran)
  K.post(() => { if (K.__gestaltungRaumGeprueft || !K.hz) return; K.__gestaltungRaumGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(T(BAU[q.name]) - q.b) > 1e-6) console.error(`[gestaltung-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${T(BAU[q.name])}`); });

  return {
    fov: 32, fovN: 44, track: 640,
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: T(.004), wave: .0025 * SP, d: .04 * SP, out: T(.33) },
    weg, names: {}, stops: [],
    info: { x0: M.sheet.x0 + ox, x1: M.sheet.x1 + ox, z0: M.sheet.z0 + oz, z1: M.sheet.z1 + oz, b0: B0, b1: B1, heights: { ridge: RY, easel: RY + CH, wall: WH }, bounds: { pages: [SW, SW, SW, SW], SH } },
    dbg: { head, board, leg, lip, lipF, wall, fr, sill, tree, crowns, sheets, bilder, texte, M, ZR, ZB, ZW, ZT, XT, VH, VB, VS, L0, RY, LEGL, SW, SH, GAP, CH, zL, yL, xL, xR, yAb, zAb, zAbV, zTaf },
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }]
  };
}
