// Szene 5 „Gestaltung“ (Umbau 10.11.2026 auf vier Halte nach TEXTE-ABNAHME-2026-11.md; Rezept werkzeug/haltepunkte/gestaltung.mjs; Umbau auf Haltepunkte 09.11.2026).
// Eine Atelier-Staffelei steht vor einer Wand mit Fenster, draußen steht ein Baum aus Papier. Beim Eintreten liegt alles noch als Bleistiftplan auf dem Bogen, das Gerüst der Staffelei
// steht in Haarlinien im Raum (Entwurf); in der Fahrt zum ersten Halt steht alles auf (Umsetzung, Rezept: aufbau in der Fahrt), am Halt „staffelei“ erscheinen der Leistungssatz und
// die Bleistiftskizze des Baums auf dem Deckblatt. Der Punkt steht dort schon auf der Ablage (links), nicht am Boden: der untere Bildrand liegt im Verlauf des Fundaments.
// Die Staffelei trägt einen Block aus vier gleich großen Tafeln, an der Kopfklemme gehalten wie ein Flipchart: Deckblatt, NOVUM, Audi, Take the Gloves Off (Reihenfolge = Werdegang:
// Heft 2008, Ausstellung 2009, ganzes Erscheinungsbild heute). An jedem weiteren Halt klappt die oberste Tafel über die Klemme nach hinten (kurzer Rückprall, legt sich auf das Stützbein)
// und gibt die nächste frei; zurückscrollen klappt sie wieder nach vorn (der Kern spult die Uhr rückwärts). Die Tafeln hängen 12 cm über der Ablage, damit die Unterkante beim Klappen
// weder die Ablage noch die rote Linie auf ihr schneidet. Kein Schriftbrett mehr: Tafelschrift (Kicker und Titel), Satz und Bildfläche stehen auf jeder Tafel (Satz: gestaltung-tafeln.js).
// Bildfläche: Bild der Arbeit (ZEIGE) oder, solange ein Bild fehlt, eine typografische Tafel mit dem Zeichen aus dem Satz (NOVUM: das C, Audi: 1940er); ein Bild ersetzt sie später an derselben Stelle.
// Text im Raum im Typosystem der Seite (raumtext.js: titel Georgia, text Inter, eyebrow JetBrains Mono mit rotem Punkt); am Halt liegt scharfes HTML über jedem Druck (raumtext).
// Kein Rückzug der Staffelei: die rote Linie liegt auf der Ablage und an der Staffelei; rückte sie weg, bliebe die Linie in der Luft stehen (linie-pruefen, 09.11.2026).
// Texte: inhalt/gestaltung.js (nur dort ändern). Satz der Tafeln (Lage von Bildfläche, Tafelschrift, Satz): gestaltung-tafeln.js.
//
// Punkt (Tron-Weg, tron.js; def.weg): übernimmt den Punkt im Eingang der Insel (links vorn), läuft als Treppe (Zierfigur) vor die Staffelei, steht am ersten Halt links vor ihr auf dem Bogen,
// steigt links neben der Ablage senkrecht hinauf, steht am ersten Halt am linken Ende der Ablage (sichtbar über dem Bildrand-Verlauf des Fundaments), läuft auf der Ablage vor den Tafeln von Halt zu Halt nach rechts, steigt rechts hinunter, läuft mit einer Zacke (Zierfigur) nach rechts,
// rechts an der Wand vorbei nach hinten zum Ausgang (Anschluss an die nächste Szene). Marken: eingang, staffelei, novum, audi, plakat, ende.
//
// Aufbau (aus dem Bogen geklappt, Faltplan flach in x/z; Bestand von 2026-11 übersetzt):
// - Staffelei (lehnt 76°): Vorderbeine, Mittelmast, Fußquerholm, Ablage mit Vorderkante, Kopfklemme, Stützbein. Holz 4 cm hinter der Ebene der Tafeln.
// - Tafeln liegen auf dem Brett (vorn, gestaffelt) und klappen über die Klemme nach hinten (drei Knoten am selben Scharnier: Anschlag, kurz zurück, einrasten).
// - Wand mit Fensteröffnung, Laibung, Fensterbank, Rahmen; Baum draußen (drei Lagen, Pop-up).
// Generator (kern.js buildG): nach Wand, Baum, jeder Tafel und der Skizze gibt der Aufbau ab (SZENENBAU 8, Grundsatz 3).
// Genutzte Kern-API: K.sheet, K.word, K.print, K.decal, K.onPanel, K.panel, K.rect, K.P, K.measure, F.part, F.sketch, F.geruest, F.spur; raumtext/typo aus raumtext.js.
// Rückgabe wie bisher ({ fov, fovN, track, grid, stops, keys, names, dbg, info }) und dazu weg (Tron-Weg). Einhängen: default (K, o): o.x, o.z, o.b0/o.b1, o.sheet, o.heading wie bisher.
import { tronWeg } from "./tron.js";
import { TEXTE } from "./inhalt/gestaltung.js";
import { tafeln, messer, MASSE } from "./gestaltung-tafeln.js";
import { raumtext, typo } from "./raumtext.js";

const ink = a => `rgba(48,48,51,${a})`;
const IMPRINT = { fill: "#edeff5", col: "#c9cbd1", line: 2.2 };

// Bilder (ImageBitmap) aus bilder/staffelei-bilder.js (eingebettet; die Vorschau-Sandbox sperrt Nachladungen). Fehlt ein Bild, bleibt die typografische Tafel.
// ZEIGE: welche Bilddatei gezeigt wird. NOVUM und Audi stehen in TEXTE-ABNAHME (10.11.2026) als „Bild noch nicht vorhanden“; die Dateien staffelei-novum.jpg und staffelei-audi.jpg aus dem
// Bestand (Commit 39be917, „echte Bilder“) bleiben liegen und werden erst gezeigt, wenn Erik sie bestätigt: dann hier auf true setzen, sonst nichts zu ändern.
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
  } catch (e) { console.warn("gestaltung: Bilder fehlen (" + pfad + "), typografische Tafeln", e && e.message); }
};
await ladeBilder("./bilder/staffelei-bilder.js");

// Bildfläche: das Bild füllt die Fläche (gleiches Verhältnis, nichts gestaucht), feine Haarlinie als Kante.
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
  // Größe: so, dass das Zeichen rund 62 % der kleineren Kante bzw. 72 % der Breite einnimmt (ein Buchstabe groß, ein Wort wie „1940er“ als Zeile)
  let em = Math.min(W, H) * .62;
  x.font = `380 ${em}px "Newsreader N4", "Newsreader", serif`; x.letterSpacing = (-.018 * em) + "px";
  let m = x.measureText(zeichen);
  if (m.width > W * .72) { em *= W * .72 / m.width; x.font = `380 ${em}px "Newsreader N4", "Newsreader", serif`; x.letterSpacing = (-.018 * em) + "px"; m = x.measureText(zeichen); }
  const cx = (W - m.width) / 2, cy = H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  x.fillStyle = "rgba(48,48,51,.86)"; x.textBaseline = "alphabetic"; x.fillText(zeichen, cx, cy);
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
// eingang .055: Bleistiftplan, Raster, Überschrift, Gerüst der Staffelei stehen | Fahrt zum ersten Halt: Staffelei, Wand, Baum stehen auf (bis .34, Rezept aufbau)
// staffelei .40: Leistungssatz und Skizze auf dem Deckblatt | novum .51 (Deckblatt klappt nach hinten) | audi .62 (NOVUM klappt) | plakat .73 (Audi klappt) | ausgang .73 (kein Rückzug, siehe Kopf)
export const BAU = { eingang: .055, staffelei: .40, novum: .51, audi: .62, plakat: .73, ausgang: .73, kopf: .73 };
const FL = { deck: .415, novum: .525, audi: .635 }, FD = .05;       // Anfang des Wegklappens je Tafel (Anschlag nach FD, Rückprall bis FD + .038)
const AUF = { deck: .35, novum: FL.deck + FD * .3, audi: FL.novum + FD * .3, plakat: FL.audi + FD * .3 };      // Drucke einer Tafel blenden ein, sobald die Tafel darüber sie freigibt

export default function* (K, o = {}) {
  const { F, R, V, Q, PI, sm, THREE, narrow: N } = K;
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
  const mess = messer(), TF = tafeln(N, TEXTE, mess), MS = MASSE[N ? "n" : "d"];

  // ---------- Maße der Staffelei (Bestand; Tafeln seit 10.11.2026 um HUB über der Ablage) ----------
  const ZB = 2.0;
  const FBd = 76, FRd = 68, FB = FBd * PI / 180, FRr = FRd * PI / 180;
  const SW = MS.SW, SH = MS.SH;
  const VB = N ? 1.72 : 1.92;                         // Ablage (Oberkante) auf dem Brett
  const HUB = .12, VS = VB + HUB;                     // Unterkante der Tafeln: über der Ablage, frei von Vorderkante und Linie beim Klappen
  const VH = VS + SH;                                 // Klemme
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
  const zKl = ZB - VH * Math.cos(FB), zTaf = zKl + SH * Math.cos(FB);

  // ---------- Maße Wand, Fenster, Baum (Bestand; hochkant Wand weiter hinten, damit die klappende Tafel sie nicht streift) ----------
  const ZW = N ? -3.3 : -2.4, WT = .3;
  const WX0 = N ? -4.6 : -5.7, WX1 = N ? 5.8 : 6.9, WH = N ? 6.6 : 6.4;
  const O0 = N ? 1.7 : 2.15, O1 = N ? 4.5 : 5.15, S0 = N ? 1.2 : 1.15, S1 = N ? 4.95 : 4.65;
  const OW = O1 - O0, OH = S1 - S0, FD2 = .15, FWB = .09, SD = .26;
  const XT = (O0 + O1) / 2 + (N ? .3 : .45), ZT = ZW - WT - (N ? 4.4 : 4.6);
  const TREE = treeModel(), TOPY = TREE.top;

  const BZ0 = Math.min(ZR - LEGL, ZW - WH - WT, ZT - TOPY) - .8, BZ1 = N ? 7.4 : 6.6;
  const BX0 = -6.4, BX1 = 7.4;
  if (o.sheet !== false) K.sheet(BX0 + ox, BX1 + ox, BZ0 + oz, BZ1 + oz, "#f5f8fd", o.sheetFrom !== undefined ? o.sheetFrom : -1);

  // ---------- Überschrift: Lettern „Gestaltung“ stehen schon beim Eintreten (Bogen mit Plan), gehen, wenn die Staffelei aufsteht ----------
  // Grundlinie um die Unterlänge der Marke (gemessen am Wort, plus Luft) über dem Scharnier: das g schlägt nach unten aus und darf nicht im Boden stecken (Erik, 10.11.2026)
  part("gest-titel", 0, .01);
  let head = null;
  if (o.heading !== false) {
    const he = N ? .5 : .42, w = K.measure(["Gestaltung"], { font: "marke" }).tw * he;
    const mc = document.createElement("canvas").getContext("2d"); mc.font = '380 120px "Newsreader N4", "Newsreader", serif';
    const desc = Math.max(.2, mc.measureText("Gestaltung").actualBoundingBoxDescent / 120) + .05;
    head = K.word(["Gestaltung"], he, -w / 2 + ox, (N ? 6.0 : 5.4) + oz, T(.004), D(.045), { font: "marke", clock: "b", base: desc * he, imprint: { ...IMPRINT, closeB: .01 } });
    head.off = T(.13);
  }

  // ---------- Staffelei: Vorderbeine, Mast, Querholm, Ablage, Kopfklemme, Stützbein ----------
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
  yield "wand";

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
  yield "baum";

  // ---------- Tafeln: liegen gestaffelt auf dem Brett (Deckblatt zuoberst), klappen über die Klemme nach hinten auf das Stützbein (Rückprall). Reihenfolge = Reihenfolge des Klappens ----------
  part("gest-tafeln", .1, .05);
  const ORDER = ["deck", "novum", "audi", "plakat"], NP = ORDER.length, STEP = 4, PA = PI + FB + FRr - GAP, RB = N ? .02 : .025, LIFT = .0012;
  const HALT = { deck: "staffelei", novum: "novum", audi: "audi", plakat: "plakat" };
  const sheetOf = (k, x0, w, h) => {
    const lv = 2 + (NP - 1 - k) * STEP, a = [x0, ZR], b = [x0 + w, ZR], f = FL[ORDER[k]];
    const mkN = (par, ang, t0, d) => K.panel(par, rp(a), rp(b), [0, 1], T(t0), D(d), ang, { nocut: 1, nofold: 1, over: 0, lv });
    // letzte Tafel: bleibt liegen (starr); jede andere: Anschlag hinten (A), kurz zurück (Bn), einrasten (C)
    let C;
    if (f === undefined) C = mkN(board, 0, 0, .01);
    else { const A = mkN(board, PA, f, FD), Bn = mkN(A, -RB, f + FD + .004, .014); C = mkN(Bn, RB, f + FD + .02, .018); }
    K.rect(C, 0, 0, w, h, PAGE, .5);
    return C;
  };
  // Textblock (gestaltung-tafeln.js) als Druck im Typosystem auf die Vorderseite der Tafel: linke Kante und erste Grundlinie wie im Satz; am Halt der Tafel scharfes HTML (raumtext)
  const druck = (nd, B, on, grp, halt) => {
    const pr = K.print(B.lines, B.e, on, { ...typo(B.art, { lh: B.lh, track: B.track }), grp, fade: D(.02) });
    const uL = B.align === "r" ? B.u - pr.t.tw * B.e : B.u;
    K.onPanel(nd, pr, uL + pr.w / 2 - pr.t.padX * B.e, B.b1 - (pr.t.padY + .94) * B.e + pr.h / 2, 1, [0, -1], LIFT);
    pr.B = B; rtListe.push([pr, halt]); return pr;
  };
  const bild = (nd, b, on) => {
    const PXU = 520, fr2 = K.decal(Math.round(b.w * PXU), Math.round(b.h * PXU), (x, W, H) => drawWork(x, W, H, BMP[b.id], b.zeichen), b.w, b.h, on, D(.02));
    K.onPanel(nd, fr2, b.u + b.w / 2, b.v + b.h / 2, 1, [0, -1], LIFT * .5);
    return fr2;
  };
  const sheets = {}, prints = {}, rtListe = [];
  const centerOf = prs => { const cs = prs.filter(p => p.B).map(p => [p.B.u, p.B.b1]); return cs.reduce((a, c) => [a[0] + c[0] / cs.length, a[1] + c[1] / cs.length], [0, 0]); };
  for (const k of ORDER) {
    const t = TF[k], C = sheetOf(ORDER.indexOf(k), t.x0, t.w, t.h), on = T(AUF[k]);
    prints[k] = [...t.bilder.map(b => bild(C, b, on)), ...t.texte.map(B => druck(C, B, on, "gest-" + k, HALT[k]))];
    sheets[k] = C;
    yield "tafel-" + k;
  }
  // Deckblatt: Bleistiftskizze des Baums (zeichnet sich im Ereignis des ersten Halts, geht, wenn das Deckblatt wegklappt)
  {
    const t = TF.deck, C = sheets.deck, area = t.skizze;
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
    const seg = s => [rp([t.x0 + X(s[0]), ZR + Y(s[1])]), rp([t.x0 + X(s[2]), ZR + Y(s[3])])];
    const skFade = b => 1 - sm((b - T(FL.deck + FD * .3)) / .02);
    F.sketch(C, raw.map(seg), T(.36), D(.028), { a: .62, dy: .0009, fade: skFade });
    F.sketch(C, hatch.map(seg), T(.383), D(.01), { a: .32, dy: .0009, fade: skFade });
    yield "skizze";
  }
  // raumtext erst aus dem ersten gezeichneten Bild heraus anmelden (K.post läuft nach dem Zeichnen): beim Direkteinstieg (#s=gestaltung) wird die Szene gebaut und animiert, bevor kern.js
  // fxMode initialisiert hat, und raumtext liest K.fx() schon beim Anlegen (sonst ReferenceError „Cannot access 'fxMode' before initialization“, die Seite wird nie bereit).
  // Schlägt das Anlegen noch fehl, kommt der Rest im nächsten Bild dran. Kernwunsch: raumtext die Farbe erst beim ersten Bild rechnen lassen.
  let rtI = 0;
  K.post(() => { while (rtI < rtListe.length) { const [pr, h] = rtListe[rtI]; try { raumtext(K, pr, { halte: [h] }); } catch (e) { return; } rtI++; } });
  // Drucke einer Tafel gehen, wenn sie wegklappt (die Rückseite zeigt nach vorn; die Textur bliebe sonst beim Zurückblättern einen Moment stehen)
  for (const k of ["deck", "novum", "audi"]) for (const pr of prints[k]) pr.off = T(FL[k] + FD * .35);

  // ---------- Konstruktionsphase: Bleistiftplan auf dem Bogen, Gerüst im Raum, Bleistiftspur (Bestand, Zeiten an den Halt „staffelei“ angepasst) ----------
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

  // ---------- Weg des Punktes (Tron-Prinzip: nur achsparallele Geraden und Viertelkreise; tron.js) ----------
  // c0: Mittellinie über der Fläche (der Schlauch .03 liegt auf). zL: Laufbahn vor der Staffelei (Boden) und auf der Ablage, vor der Unterkante der Tafeln und hinter der Vorderkante der Ablage.
  const c0 = .035, zL = zTaf + .135, yL = yAb + c0 + .004, xL = -(LIPW + .13), xR = LIPW + .13, RB0 = .5, RS = .3, RH = .15, RK = .1;
  const xSt = N ? [-.5, 0, .5] : [-.65, 0, .65];
  const WEG = (out, inn) => {
    const w = (x, y, z, q = {}) => ({ p: [x, y + 0, z], ...q });
    const zA = N ? 4.4 : 4.2, s1 = N ? -3.2 : -3.6, s2 = N ? -2.5 : -2.8, zS = zA - .9;
    const A = [w(inn[0], c0, inn[1], { name: "eingang" }), w(inn[0], c0, zA, { r: RB0 }), w(s1, c0, zA, { r: RS }), w(s1, c0, zS, { r: RS }), w(s2, c0, zS, { r: RS }), w(s2, c0, zL, { r: RS }),
      w(xL, c0, zL, { r: RH }), w(xL, yL, zL, { r: RK }), w(xL + .3, yL, zL, { name: "staffelei" }),
      w(xSt[0], yL, zL, { name: "novum" }), w(xSt[1], yL, zL, { name: "audi" }), w(xSt[2], yL, zL, { name: "plakat" }), w(xR, yL, zL, { r: RK }), w(xR, c0, zL, { r: RH })];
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
  const S = { g0: stopOf(prints.deck, BAU.staffelei), g1: stopOf(prints.novum, BAU.novum), g2: stopOf(prints.audi, BAU.audi), g3: stopOf(prints.plakat, BAU.plakat) };
  const look = (tx, ty, tz, el, az, dist) => { const e = el * PI / 180, a = az * PI / 180; return P3(tx + dist * Math.cos(e) * Math.sin(a), ty + dist * Math.sin(e), tz + dist * Math.cos(e) * Math.cos(a)); };
  const key = (w, b, t, el, az, d, tN, dN) => ({ w, b: T(b), cam: look(...t, el, az, d), tgt: P3(...t), camN: look(...tN, el, az * .7, dN), tgtN: P3(...tN) });
  return {
    fov: 32, fovN: 44, track: 640,
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: T(.004), wave: .0025 * SP, d: .04 * SP, out: T(.33) },
    // Tron-Weg im fertigen Aufbau (Halt „plakat“); start „eingang“: der Punkt kommt ohne Sprung aus der Vorgängerszene
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: T(BAU.kopf), start: "eingang" },
    names: S, stops: Object.values(S),
    info: { x0: BX0 + ox, x1: BX1 + ox, z0: BZ0 + oz, z1: BZ1 + oz, b0: B0, b1: B1, heights: { ridge: RY, easel: RY + CH, wall: WH }, bounds: { pages: [SW, SW, SW, SW], SH } },
    dbg: { head, board, leg, lip, lipF, wall, fr, sill, tree, crowns, sheets, prints, ZR, ZB, ZW, ZT, XT, VH, VB, VS, L0, RY, LEGL, SW, SH, GAP, CH, zL, yL, xL, xR, yAb, zAb, zAbV, zTaf },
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
