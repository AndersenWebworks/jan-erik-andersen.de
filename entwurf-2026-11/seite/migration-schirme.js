// Bildschirme der Szene „migration“ (Drehbuch konzept/drehbuecher/2-migration.md): Röhrenmonitor mit einer Katalogseite im PDF-Betrachter (Halt 2) und Flachbildschirm mit dem
// Onlinekatalog (Halt 3 als Textur, Halt 4 als HTML). Texte: inhalt/migration.js (SCHIRM). Gehört der Szene migration (SZENENBAU.md, Parallelbau).
//
// Aufbau: Beide Seiten bestehen aus fünf Bausteinen (bar, kopf, bild, text, karten), die in Halt 3 als 3D-Papierstücke vom alten zum neuen Gerät wandern (migration.js).
//  - alt (PDF-Betrachter, A5-Seite hochkant): bar = Leiste mit „Seite 7 von 80“, kopf = Familienkopf, bild = Produktfoto-Platzhalter, text = Tabelle Artikelnummer und Größe (dicht, drei Fehler),
//    karten = Farbfelder. Die Bleistiftkringel (Tintenfarbe, kein Rot) liegen auf der Tabelle: doppelte Artikelnummer, „30x150 cm“ mit weißer Ziffer (sichtbar 30x50), Lücke.
//  - neu (Onlinekatalog): bar = Adresszeile mit der Domain (kein Link), kopf = Familienkopf über dem Kachelraster, bild = erste Kachel, text = Tabelle (luftig, berichtigt, Lücke gefüllt),
//    karten = Farbkreise im Filter. In Halt 4 zeichnen sich Suchfeld, Anmeldung und Filterleiste (Größe, Design), der Zeiger wählt eine Farbe, die Kacheln filtern sich, das Feld Händlerpreis
//    wechselt von gesperrt auf freigegeben. Kein Warenkorb, kein Kaufen-Knopf.
// Je Bildschirm zwei Instanzen von bildschirm(K, cfg): eine Textur (liegt im Modell, zeigt die Seite ohne die wandernden Bausteine bzw. den Endzustand, ändert sich nur in Ruhe) und eine
// HTML-Fläche (am Halt scharf über dem Bildschirm, ihre eigene Textur bleibt unsichtbar). Alles Bewegte der HTML-Fläche steht im Feld `cur` des Zustands, damit ihre Textur nie nachgezeichnet wird.
// Bausteine als Textur: blockMalen() zeichnet dieselbe Elementliste auf eine Leinwand (Kopie von malen() aus bildschirm.js, ohne Bilder).
import { bildschirm, breite } from "./bildschirm.js";
import { SCHIRM as C } from "./inhalt/migration.js";
import { befund } from "./inhalt/befund.js";

// Entwurfsflächen (CSS-px) und Schriftgrößen. Breitbild: rund 1 Entwurfs-px = 1 Bild-px bei 1440 × 900, Schrift 21 (alt, Blick 30° von oben) bzw. 18 (neu); gemessen wird die kleinste Schrift
// im Bild (haltepunkte-pruefen.mjs, Soll 15 px auch bei 1366 × 768). Hochkant 390 × 844: rund 1 : 1, Schrift 17 bzw. 16,5.
export const ALT = { d: { W: 470, H: 325, z: 21 }, n: { W: 250, H: 268, z: 18 } };
export const NEU = { d: { W: 520, H: 325, z: 19.5 }, n: { W: 240, H: 370, z: 16.5 } };
export const KEYS = ["kopf", "bild", "text", "karten", "bar"];          // Reihenfolge der Wanderung (wie im Bestand: Kopf, Bild, Text, Karten, zuletzt die Leiste)

const TEXT = "#1a1a18", GRAU = "#66645e", GRAU2 = "#8a8983", LINIE = "#e3e2db", WEISS = "#ffffff", PAPIER = "#f7f6f2", HAAR = "#d9d8d1";
const DUNKEL = "#3d4045", LEISTE_ALT = "#2b2d31", SEITE_ALT = "#f3f1ea", ALTGRAU = "#9a9b9f", TINTE = "#34486a", NEULEISTE = "#eef0f3";
// Farben der Ware (Sansibar-Heimtextilien): gedämpft, kein Rot (Rot bleibt Weg und Punkt)
const FARBEN = ["#c8b596", "#b4714f", "#3f5a7a", "#8a9a7b", "#cf9f48"];
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const teil = (e, a, b) => ss((e - a) / (b - a));
const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
// Elemente (ohne Pfade) um dx, dy verschieben
const verschieben = (els, dx, dy) => els.map(e => e.t === "p" ? e : { ...e, x: e.x + dx, y: e.y + dy });

// Ziffernfolge als Platzhalter einer Artikelnummer (keine echten Nummern): Kästchen, Breiten je Ziffer in em
const NUMMERN = [[1, 1, 1, .5, 1, 1, 1], [1, 1, 1, .5, 1, 1, .7], [1, 1, .7, .5, 1, 1, 1], [1, .7, 1, .5, 1, 1, 1]];
function nummer(x, y, z, muster, farbe, o) {
  const out = []; let px = x; const h = z * .46, w = z * .34;
  for (const m of muster) { if (m === .5) { px += z * .2; continue; } out.push({ t: "r", x: px, y: y - h, w: w * m, h, f: farbe, r: 1.5, ...(o !== undefined ? { o } : {}) }); px += w * m + z * .12; }
  return out;
}
const nummerBreite = (z, m) => m.reduce((a, v) => a + (v === .5 ? z * .2 : z * .34 * v + z * .12), 0);
// Pfad eines Kreises (SVG) um (cx, cy) mit Radius r
const kreisPfad = (cx, cy, r) => `M${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy}`;
// Bleistiftkringel: Ellipse mit Überschwung, leicht unrund; Punkte für den Zeiger, Pfad für die Zeichnung
function kringel(cx, cy, rx, ry, seed) {
  const P = [], n = 64, a0 = -2.4 + seed * .7;
  for (let k = 0; k <= n; k++) { const u = k / n, a = a0 + u * (Math.PI * 2 + .45), f = 1 + .05 * Math.sin(3 * a + seed) + .04 * u; P.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]); }
  let len = 0; for (let k = 1; k < P.length; k++) len += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
  const d = "M" + P.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join(" L");
  const at = p => { const f = cl(p) * n, k = Math.min(n - 1, Math.floor(f)), u = f - k; return { x: P[k][0] + (P[k + 1][0] - P[k][0]) * u, y: P[k][1] + (P[k + 1][1] - P[k][1]) * u }; };
  return { d, len, at };
}
// Schloss: Bügel (Pfad) und Körper; offen = Bügel rechts angehoben
function schloss(x, y, s, offen, farbe, o = 1) {
  const bw = s * .78, bh = s * .62, bx = x, by = y - bh, r = bw * .32, cx = bx + bw / 2, lift = offen * s * .32;
  const d = `M${(cx - r).toFixed(2)} ${by.toFixed(2)} V${(by - s * .22).toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(cx + r).toFixed(2)} ${(by - s * .22 - lift).toFixed(2)} V${(by - lift - (offen ? s * .02 : 0)).toFixed(2)}`;
  return [{ t: "p", d, len: s * 2, p: 1, s: farbe, sw: s * .13, o }, { t: "r", x: bx, y: by, w: bw, h: bh, f: farbe, r: s * .1, o }];
}
const lupe = (x, y, r, farbe, o = 1) => [{ t: "p", d: kreisPfad(x, y, r), len: 7 * r, p: 1, s: farbe, sw: r * .32, o }, { t: "p", d: `M${x + r * .72} ${y + r * .72} L${x + r * 1.5} ${y + r * 1.5}`, len: r, p: 1, s: farbe, sw: r * .34, o }];
const winkel = (x, y, s, farbe, o = 1) => ({ t: "p", d: `M${x} ${y - s * .25} L${x + s * .45} ${y + s * .2} L${x + s * .9} ${y - s * .25}`, len: s * 1.4, p: 1, s: farbe, sw: s * .16, o });

// ---------- alte Seite (PDF-Betrachter) ----------
// Lage der Bausteine (Entwurfs-px der Anzeige des Röhrenmonitors)
export function altLage(fmt) {
  const { W, H, z } = ALT[fmt], d = fmt === "d", bar = d ? 36 : 28, mt = d ? 6 : 6;
  const ph = H - bar - 2 * mt, pw = Math.round(ph / 1.414), px = (W - pw) / 2, py = bar + mt, m = d ? 9 : 6, iw = pw - 2 * m;
  const kH = d ? 30 : 26, bH = d ? 56 : 58, tH = d ? 116 : 104, kaH = d ? 24 : 22, g = d ? 6 : 4;
  const y1 = py + m, y2 = y1 + kH + g, y3 = y2 + bH + g, y4 = y3 + tH + g;
  return { W, H, z, seite: { x: px, y: py, w: pw, h: ph }, bloecke: {
    bar: { x: 0, y: 0, w: W, h: bar }, kopf: { x: px + m, y: y1, w: iw, h: kH }, bild: { x: px + m, y: y2, w: iw, h: bH }, text: { x: px + m, y: y3, w: iw, h: tH }, karten: { x: px + m, y: y4, w: iw, h: kaH } } };
}
// Tabelle (alt): Kopf und vier dichte Zeilen; liefert Elemente relativ zum Baustein und die Lage der Kringel
function altTabelle(fmt, B, ox = 0, oy = 0) {
  const d = fmt === "d", z = d ? 19 : 17, NM = d ? NUMMERN : NUMMERN.map(m => m.slice(1)), out = [], wo = `Katalogseite ${d ? "Breitbild" : "hochkant"}, Tabelle`;
  const kopfY = d ? 21 : 18, z0 = d ? 43 : 38, zh = d ? 22.5 : 20, xN = d ? 5 : 4;
  // Größe rechtsbündig in ihrer Spalte (die breiteste Angabe „30x150 cm“ bestimmt die Spalte), Artikelnummer links
  const gw = breite(C.groesseAlt.join(""), z, 400, "inter"), xG = Math.round(B.w - gw - (d ? 8 : 6));
  out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: "#eceae2" });
  out.push(tx(xN, kopfY, z, 600, "#2e2e2c", C.tabelleKopf[0]), tx(B.w - (d ? 8 : 6), kopfY, z, 600, "#2e2e2c", C.tabelleKopf[1], { al: "r" }));
  out.push({ t: "r", x: 0, y: kopfY + (d ? 7 : 5), w: B.w, h: 1.5, f: "#7d7d78" });
  const gA = breite(C.groesseAlt[0], z, 400, "inter"), g1 = breite(C.groesseAlt[1], z, 400, "inter"), gB = breite(C.groesseAlt[2], z, 400, "inter");
  if (xN + nummerBreite(z, NM[1]) > xG - 4) befund(wo, "die Nummer stößt an die Spalte Größe");
  if (xN + breite(C.tabelleKopf[0], z, 600, "inter") + 8 > B.w - (d ? 8 : 6) - breite(C.tabelleKopf[1], z, 600, "inter")) befund(wo, `Kopf „${C.tabelleKopf.join(" ")}“ passt nicht in eine Zeile`);
  const zeile = i => z0 + i * zh;
  // Zeile 0: Nummer, Größe als Balken; Zeile 1: Nummer B, „30x150 cm“ mit weißer 1; Zeile 2: Nummer B doppelt (gehört zum Nachbarprodukt), Balken; Zeile 3: Lücke
  out.push(...nummer(xN, zeile(0), z, NM[0], "#6f6f6a"), { t: "r", x: xG, y: zeile(0) - z * .46, w: z * 3.2, h: z * .46, f: "#bdbcb5", r: 1.5 });
  out.push(...nummer(xN, zeile(1), z, NM[1], "#6f6f6a"));
  out.push(tx(xG, zeile(1), z, 400, "#2e2e2c", C.groesseAlt[0]), tx(xG + gA, zeile(1), z, 400, "#f1f0ea", C.groesseAlt[1]), tx(xG + gA + g1, zeile(1), z, 400, "#2e2e2c", C.groesseAlt[2]));
  out.push(...nummer(xN, zeile(2), z, NM[1], "#6f6f6a"), { t: "r", x: xG, y: zeile(2) - z * .46, w: z * 2.6, h: z * .46, f: "#bdbcb5", r: 1.5 });
  for (let i = 0; i < 3; i++) out.push({ t: "r", x: 0, y: zeile(i) + (d ? 6 : 5), w: B.w, h: .75, f: "#cfcdc4" });
  // Kringel: um die doppelte Nummer, um die Größe, um die Lücke
  const nb = nummerBreite(z, NM[1]), ry = zh * .6, gx = (gA + g1 + gB) / 2, rg = Math.min(gx + (d ? 5 : 4), (B.w - (xG + gx)) / 1.1);
  const K = [kringel(ox + xN + nb / 2, oy + zeile(2) - z * .23, nb / 2 + (d ? 6 : 4), ry, 1), kringel(ox + xG + gx, oy + zeile(1) - z * .3, rg, ry, 2),
    kringel(ox + B.w / 2, oy + zeile(3) - z * .25, B.w / 2 - (d ? 8 : 6), ry * .9, 3)];
  return { els: out, kringel: K };
}
// Inhalt eines Bausteins der alten Seite (Elemente relativ zur linken oberen Ecke des Bausteins; Pfade schon um ox, oy verschoben, die übrigen Elemente verschiebt der Aufrufer);
// kr: Fortschritt der drei Kringel (nur Baustein text)
export function altBlock(fmt, key, kr = [1, 1, 1], ox = 0, oy = 0) {
  const L = altLage(fmt), B = L.bloecke[key], z = L.z, d = fmt === "d", out = [];
  if (key === "bar") {
    out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: LEISTE_ALT }, { t: "r", x: 0, y: B.h - 1, w: B.w, h: 1, f: "#17181a" });
    const ic = d ? 16 : 12, iy = (B.h - ic) / 2;
    for (let i = 0; i < 2; i++) out.push({ t: "r", x: (d ? 12 : 8) + i * (ic + 6), y: iy, w: ic, h: ic, f: "#55585e", r: 2 });
    const s = C.pdfSeite, bw = breite(s, z, 500, "inter");
    if (bw > B.w - 2 * (d ? 70 : 44)) befund(`Katalogseite ${d ? "Breitbild" : "hochkant"}, Leiste`, `„${s}“ passt nicht in die Leiste`);
    out.push(tx(B.w / 2, B.h / 2 + z * .36, z, 500, "#e9eaec", s, { al: "c" }));
    for (let i = 0; i < 2; i++) out.push({ t: "r", x: B.w - (d ? 12 : 8) - (i + 1) * ic - i * 6, y: iy, w: ic, h: ic, f: "#55585e", r: 2 });
  } else if (key === "kopf") {
    out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: "#5d6066" });
    out.push({ t: "r", x: d ? 8 : 6, y: B.h * .32, w: B.w * .3, h: B.h * .36, f: "#c9cbd0", r: 2 });
    out.push(tx(B.w - (d ? 8 : 6), B.h / 2 + z * .36, z, 600, "#e4e5e8", C.marke, { al: "r", tr: .04 }));
    if (breite(C.marke, z, 600, "inter", .04) > B.w * .62) befund(`Katalogseite ${d ? "Breitbild" : "hochkant"}, Kopf`, `„${C.marke}“ passt nicht`);
  } else if (key === "bild") {
    out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: "#d8d6cf" }, { t: "r", x: 0, y: 0, w: B.w, h: B.h, s: "#8d8c86", sw: 1.5 });
    out.push({ t: "p", d: `M${ox} ${oy} L${ox + B.w} ${oy + B.h} M${ox + B.w} ${oy} L${ox} ${oy + B.h}`, len: 3 * (B.w + B.h), p: 1, s: "#a9a7a0", sw: 1.2 });
  } else if (key === "text") {
    const T = altTabelle(fmt, B, ox, oy); out.push(...T.els);
    T.kringel.forEach((k, i) => { if (kr[i] > 0) out.push({ t: "p", d: k.d, len: k.len, p: kr[i], s: TINTE, sw: d ? 2.4 : 2, o: .9 }); });
  } else if (key === "karten") {
    out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: "#eceae2" });
    const n = 6, q = B.h - (d ? 6 : 4), gp = (B.w - n * q) / (n - 1);
    for (let i = 0; i < n; i++) out.push({ t: "r", x: i * (q + gp), y: (B.h - q) / 2, w: q, h: q, f: FARBEN[i % 5], s: "#5f5f5a", sw: 1 });
  }
  return out;
}
// Lage der Kringel in Entwurfs-px der Anzeige (für den Zeiger)
export function altKringel(fmt) { const L = altLage(fmt), B = L.bloecke.text; return altTabelle(fmt, B, B.x, B.y).kringel; }
// Ganze Anzeige: z = { bloecke: Inhalte der Bausteine zeigen, kr: [p, p, p] Kringel, cur }
export function altLayout(z, fmt) {
  const L = altLage(fmt), { W, H } = L, S = L.seite, d = fmt === "d", els = [];
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: DUNKEL });
  els.push({ t: "r", x: S.x + 3, y: S.y + 4, w: S.w, h: S.h, f: "#2a2c30" }, { t: "r", x: S.x, y: S.y, w: S.w, h: S.h, f: SEITE_ALT });
  // Fußzeile der Seite: Seitenzahl als Strich, zwei Balken
  els.push({ t: "r", x: S.x + (d ? 12 : 8), y: S.y + S.h - (d ? 14 : 10), w: S.w * .3, h: d ? 4 : 3, f: "#c9c7bf", r: 2 }, { t: "r", x: S.x + S.w - (d ? 30 : 20), y: S.y + S.h - (d ? 14 : 10), w: d ? 18 : 12, h: d ? 4 : 3, f: "#c9c7bf", r: 2 });
  const kr = (z.cur && z.cur.kr) || [0, 0, 0];
  for (const k of KEYS) {
    const B = L.bloecke[k];
    if (z.bloecke) els.push(...verschieben(altBlock(fmt, k, k === "text" ? kr : undefined, B.x, B.y), B.x, B.y));
    else if (k === "bar") els.push({ t: "r", x: 0, y: 0, w: W, h: B.h, f: "#26282b" });
    else els.push({ t: "r", x: B.x, y: B.y, w: B.w, h: B.h, f: "#e6e4dc", s: "#c6c4bb", sw: 1 });
  }
  if (z.cur && z.cur.o > 0) els.push({ t: "cur", x: z.cur.x, y: z.cur.y, o: z.cur.o, klick: z.cur.klick || 0 });
  return els;
}

// ---------- neue Seite (Onlinekatalog) ----------
export function neuLage(fmt) {
  const { W, H, z } = NEU[fmt];
  if (fmt === "d") {
    const tx0 = 164, tw = 50, th = 62, step = 56, ty0 = 130;
    const kacheln = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) kacheln.push({ x: tx0 + c * step, y: ty0 + r * (th + 8), w: tw, h: th, farbe: [0, 2, 1, 0, 3, 2][r * 3 + c] });
    return { W, H, z, kopfY: 36, kopfH: 44, sucheX: 172, sucheW: 196, filterX: 16, filterW: 132, filterY: [182, 216], preis: { x: 334, y: 240, w: 180, h: 34 }, kacheln, wahl: 0,
      bloecke: { bar: { x: 0, y: 0, w: W, h: 34 }, kopf: { x: 164, y: 92, w: 162, h: 30 }, bild: { ...kacheln[0] }, text: { x: 334, y: 92, w: 180, h: 136 }, karten: { x: 12, y: 92, w: 138, h: 60 } } };
  }
  const tw = 70, step = 77, ty0 = 172;
  const kacheln = [0, 1, 2].map(c => ({ x: 8 + c * step, y: ty0, w: tw, h: 62, farbe: [0, 2, 0][c] }));
  return { W, H, z, kopfY: 26, kopfH: 30, sucheX: 10, sucheW: 220, sucheY: 60, filterY: [140], preis: { x: 8, y: 338, w: 224, h: 28 }, kacheln, wahl: 0,
    bloecke: { bar: { x: 0, y: 0, w: W, h: 26 }, kopf: { x: 8, y: 150, w: 224, h: 18 }, bild: { ...kacheln[0] }, text: { x: 8, y: 238, w: 224, h: 96 }, karten: { x: 8, y: 90, w: 224, h: 26 } } };
}
// Kachel: Foto-Platzhalter (leicht in der Farbe der Ware getönt), Namensbalken, Farbpunkt
function kachel(B, farbe, z, d, ox = 0, oy = 0) {
  const ph = Math.min(B.w, B.h - 10), out = [];
  out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: WEISS, s: LINIE, sw: 1, r: 4 });
  out.push({ t: "r", x: 3, y: 3, w: B.w - 6, h: ph - 6, f: "#ecebe6", r: 3 });
  const P = (a, b) => `${(ox + a).toFixed(2)} ${(oy + b).toFixed(2)}`;
  out.push({ t: "p", d: `M${P(3, ph - 4)} L${P(B.w * .38, ph * .5)} L${P(B.w * .6, ph * .72)} L${P(B.w * .74, ph * .6)} L${P(B.w - 3, ph - 4)}`, len: B.w * 2, p: 1, s: "#b9b8b1", sw: 1.3 });
  out.push({ t: "k", x: B.w * .74, y: ph * .3, r: B.w * .07, f: FARBEN[farbe] });
  out.push({ t: "r", x: 4, y: ph + 2, w: B.w * .6, h: Math.max(3, B.h - ph - 6), f: "#cfcec8", r: 2 });
  return out;
}
export function neuBlock(fmt, key, ox = 0, oy = 0) {
  const L = neuLage(fmt), B = L.bloecke[key], z = L.z, d = fmt === "d", out = [], wo = `Onlinekatalog ${d ? "Breitbild" : "hochkant"}`;
  if (key === "bar") {
    out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: NEULEISTE }, { t: "r", x: 0, y: B.h - 1, w: B.w, h: 1, f: HAAR });
    const r = d ? 4.5 : 3.5; for (let i = 0; i < 3; i++) out.push({ t: "k", x: (d ? 14 : 10) + i * (d ? 14 : 11), y: B.h / 2, r, f: "#c4c7cc" });
    const ax = d ? 70 : 46, aw = B.w - ax - (d ? 70 : 12);
    out.push({ t: "r", x: ax, y: (d ? 6 : 4), w: aw, h: B.h - (d ? 12 : 8), f: WEISS, r: (B.h - (d ? 12 : 8)) / 2 });
    out.push(tx(ax + (d ? 14 : 10), B.h / 2 + z * .36, z, 400, GRAU, C.adresse));
    if (breite(C.adresse, z, 400, "inter") > aw - 20) befund(wo + ", Adresszeile", `„${C.adresse}“ passt nicht`);
  } else if (key === "kopf") {
    out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: WEISS });
    out.push({ t: "r", x: 0, y: B.h * .22, w: B.w * .5, h: B.h * .34, f: "#3a3a37", r: 3 }, { t: "r", x: 0, y: B.h * .7, w: B.w * .3, h: B.h * .16, f: "#cfcec8", r: 2 });
  } else if (key === "bild") {
    out.push(...kachel(B, L.kacheln[0].farbe, z, d, ox, oy));
  } else if (key === "text") {
    const kopfY = d ? 22 : 16, z0 = d ? 50 : 35, zh = d ? 26 : 18.5, xN = d ? 2 : 2, xG = Math.round(xN + Math.max(nummerBreite(z, NUMMERN[0]), breite(C.tabelleKopf[0], z, 600, "inter")) + (d ? 6 : 10));
    out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: WEISS });
    out.push(tx(xN, kopfY, z, 600, TEXT, C.tabelleKopf[0]), tx(xG, kopfY, z, 600, TEXT, C.tabelleKopf[1]));
    out.push({ t: "r", x: 0, y: kopfY + (d ? 9 : 6), w: B.w, h: 1, f: HAAR });
    for (const [i, s] of C.tabelleKopf.entries()) if ((i ? xG : xN) + breite(s, z, 600, "inter") > (i ? B.w : xG - 4)) befund(wo + ", Tabelle", `Kopf „${s}“ passt nicht`);
    if (xG + breite(C.groesseNeu, z, 400, "inter") > B.w) befund(wo + ", Tabelle", `„${C.groesseNeu}“ ist breiter als die Spalte`);
    const zeile = i => z0 + i * zh;
    for (let i = 0; i < 4; i++) {
      out.push(...nummer(xN, zeile(i), z, NUMMERN[i], "#7b7a74"));
      if (i === 1) out.push(tx(xG, zeile(i), z, 400, TEXT, C.groesseNeu)); else out.push({ t: "r", x: xG, y: zeile(i) - z * .44, w: z * (2.4 + .4 * (i % 2)), h: z * .44, f: "#d2d1cb", r: 2 });
      if (i < 3) out.push({ t: "r", x: 0, y: zeile(i) + (d ? 8 : 5.5), w: B.w, h: .75, f: LINIE });
    }
    if (zeile(3) + 4 > B.h) befund(wo + ", Tabelle", "die Zeilen sind höher als der Baustein");
  } else if (key === "karten") {
    out.push({ t: "r", x: 0, y: 0, w: B.w, h: B.h, f: WEISS });
    const lab = C.filter[0];
    if (d) {
      out.push(tx(4, 20, z, 600, TEXT, lab));
      for (let i = 0; i < 5; i++) out.push({ t: "k", x: 4 + 10 + i * 26, y: 44, r: 10, f: FARBEN[i] });
    } else {
      out.push(tx(4, B.h / 2 + z * .36, z, 600, TEXT, lab));
      const x0 = Math.max(70, breite(lab, z, 600, "inter") + 18);
      for (let i = 0; i < 5; i++) out.push({ t: "k", x: x0 + i * 24, y: B.h / 2, r: 8.5, f: FARBEN[i] });
      if (x0 + 4 * 24 + 9 > B.w) befund(wo + ", Farbe", "die Farbkreise passen nicht in die Zeile");
    }
    if (breite(lab, z, 600, "inter") + 4 > (d ? B.w : 66)) befund(wo + ", Filter", `„${lab}“ passt nicht`);
  }
  return out;
}
// Mitte des Farbkreises i (Entwurfs-px der Anzeige)
export function neuFarbkreis(fmt, i) {
  const L = neuLage(fmt), B = L.bloecke.karten, d = fmt === "d";
  if (d) return { x: B.x + 14 + i * 26, y: B.y + 44, r: 10 };
  const x0 = Math.max(70, breite(C.filter[0], L.z, 600, "inter") + 18); return { x: B.x + x0 + i * 24, y: B.y + B.h / 2, r: 8.5 };
}
export function neuAnmelden(fmt) { const L = neuLage(fmt), w = breite(C.anmelden, L.z, 500, "inter"); return { x: L.W - (fmt === "d" ? 18 : 10) - w / 2, y: L.kopfY + L.kopfH / 2 }; }
// Ganze Anzeige. z = { bloecke, slots, cur: { such, filt, wahl, kach, login, preis, x, y, o, klick } } (Werte 0 … 1; bei der Textur stehen sie außerhalb von cur)
export function neuLayout(z, fmt) {
  const L = neuLage(fmt), { W, H } = L, d = fmt === "d", zs = L.z, els = [], v = { ...z, ...(z.cur || {}) }, wo = `Onlinekatalog ${d ? "Breitbild" : "hochkant"}`;
  const such = v.such || 0, filt = v.filt || 0, wahl = v.wahl || 0, kach = v.kach || 0, login = v.login || 0, preis = v.preis || 0;
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS });
  // Kopfzeile: Marke links (steht), Suchfeld und Anmelden zeichnen sich (Halt 4)
  const ky = L.kopfY, kh = L.kopfH;
  els.push(tx(d ? 18 : 10, ky + kh / 2 + (zs + 2) * .36, zs + 2, 600, TEXT, C.marke, { tr: .12 }));
  els.push({ t: "r", x: 0, y: ky + kh, w: W, h: 1, f: LINIE });
  if (such > 0) {
    const sx = L.sucheX, sw = L.sucheW, sy = d ? ky + 7 : L.sucheY, sh = d ? kh - 14 : 26;
    els.push({ t: "r", x: sx, y: sy, w: sw, h: sh, f: PAPIER, s: HAAR, sw: 1, r: sh / 2, o: such });
    els.push(...lupe(sx + sh * .55, sy + sh * .48, sh * .2, GRAU, such));
    els.push(tx(sx + sh * 1.05, sy + sh / 2 + zs * .36, zs, 400, GRAU2, C.suche, { o: such }));
    if (sh * 1.05 + breite(C.suche, zs, 400, "inter") > sw - 6) befund(wo + ", Suchfeld", `„${C.suche}“ passt nicht`);
    const aw = breite(C.anmelden, zs, 500, "inter");
    els.push(tx(W - (d ? 18 : 10), ky + kh / 2 + zs * .36, zs, 500, login > .5 ? GRAU : TEXT, C.anmelden, { al: "r", o: such }));
    if (aw + breite(C.marke, zs + 2, 600, "inter", .12) + (d ? 36 + L.sucheW + 16 : 30) > W) befund(wo + ", Kopfzeile", "Marke, Suchfeld und Anmelden passen nicht nebeneinander");
  }
  // Filterleiste: Größe und Design zeichnen sich (Halt 4)
  if (filt > 0) {
    if (d) {
      els.push({ t: "r", x: 12, y: 160, w: 136, h: 1, f: LINIE, o: filt });
      L.filterY.forEach((y, i) => { const s = C.filter[i + 1]; els.push(tx(16, y, zs, 600, TEXT, s, { o: filt }), winkel(124, y - zs * .3, 10, GRAU, filt)); if (16 + breite(s, zs, 600, "inter") > 118) befund(wo + ", Filter", `„${s}“ passt nicht`); });
      els.push({ t: "r", x: 156, y: 88, w: 1, h: H - 100, f: LINIE, o: filt });
    } else {
      const y = L.filterY[0]; let x = 12;
      for (const s of C.filter.slice(1)) { const w = breite(s, zs, 500, "inter"); els.push({ t: "r", x, y: y - zs * .95, w: w + 30, h: zs * 1.35, f: PAPIER, s: HAAR, sw: 1, r: 6, o: filt }, tx(x + 8, y, zs, 500, TEXT, s, { o: filt }), winkel(x + w + 13, y - zs * .3, 9, GRAU, filt)); x += w + 40; }
      if (x > W) befund(wo + ", Filter", "Größe und Design passen nicht in die Zeile");
    }
  }
  // Kacheln (die erste ist der Baustein bild): nach der Farbwahl bleiben die Kacheln der gewählten Farbe, die übrigen treten zurück
  L.kacheln.forEach((K, i) => {
    if (i === 0) return;
    const weg = K.farbe !== L.wahl ? kach : 0;
    els.push(...verschieben(kachel(K, K.farbe, zs, d, K.x, K.y), K.x, K.y).map(e => ({ ...e, o: (e.o !== undefined ? e.o : 1) * (1 - .82 * weg) })));
  });
  // Bausteine: Inhalt (HTML, Endzustand der Textur) oder leere Felder (Textur in Halt 3, darüber liegen die wandernden Bausteine)
  for (const k of KEYS) {
    const B = L.bloecke[k];
    if (v.bloecke) els.push(...verschieben(neuBlock(fmt, k, B.x, B.y), B.x, B.y));
    else if (v.slots) els.push({ t: "r", x: B.x, y: B.y, w: B.w, h: B.h, f: "#f4f4f1", s: "#d6d5ce", sw: 1, r: 3 });
  }
  // gewählte Farbe: Ring um den Kreis
  if (wahl > 0) { const q = neuFarbkreis(fmt, L.wahl); els.push({ t: "p", d: kreisPfad(q.x, q.y, q.r + (d ? 4 : 3.5)), len: 2 * Math.PI * (q.r + 4), p: wahl, s: TEXT, sw: d ? 2 : 1.8 }); }
  // Händlerpreis: Feld mit Schloss, nach der Anmeldung offen (Preis als Platzhalter-Balken, keine Zahl)
  if (such > 0) {
    const P = L.preis, s = zs, o = such;
    els.push({ t: "r", x: P.x, y: P.y, w: P.w, h: P.h, f: preis > .5 ? WEISS : PAPIER, s: preis > .5 ? "#9a9992" : HAAR, sw: 1, r: 5, o });
    els.push(...schloss(P.x + 10, P.y + P.h / 2 + s * .42, s * .95, preis, preis > .5 ? TEXT : GRAU, o));
    els.push(tx(P.x + 10 + s * 1.2, P.y + P.h / 2 + s * .36, s, 500, preis > .5 ? TEXT : GRAU, C.haendlerpreis, { o }));
    const pw = breite(C.haendlerpreis, s, 500, "inter");
    if (preis > 0) els.push({ t: "r", x: P.x + 10 + s * 1.2 + pw + 10, y: P.y + P.h / 2 - s * .22, w: Math.max(0, P.w - (10 + s * 1.2 + pw + 10) - 10) * preis, h: s * .44, f: "#8b8a84", r: 2, o });
    if (10 + s * 1.2 + pw + 14 > P.w) befund(wo + ", Händlerpreis", `„${C.haendlerpreis}“ passt nicht ins Feld`);
  }
  if (v.o > 0 && z.cur) els.push({ t: "cur", x: v.x, y: v.y, o: v.o, klick: v.klick || 0 });
  return els;
}

// ---------- Bausteine als Textur (Kopie von malen() aus bildschirm.js, ohne Bilder und Zeiger) ----------
const FAM = { inter: '"Inter", system-ui, sans-serif', mono: '"JetBrains Mono", ui-monospace, monospace', serif: '"Newsreader N4", "Newsreader", Georgia, serif' };
const font = (z, wt, ff) => `${wt} ${z}px ${FAM[ff] || FAM.inter}`;
function pfad(x, X, Y, w, h, r) { x.beginPath(); if (r > 0) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); }
export function malen(x, list) {
  for (const e of list) {
    x.save(); if (e.o !== undefined) x.globalAlpha *= e.o;
    if (e.t === "r") {
      if (e.f) { pfad(x, e.x, e.y, e.w, e.h, e.r || 0); x.fillStyle = e.f; x.fill(); }
      if (e.s) { const sw = e.sw || 1; pfad(x, e.x + sw / 2, e.y + sw / 2, e.w - sw, e.h - sw, Math.max(0, (e.r || 0) - sw / 2)); x.strokeStyle = e.s; x.lineWidth = sw; x.stroke(); }
    } else if (e.t === "x") {
      const w = breite(e.s, e.z, e.wt, e.ff, e.tr || 0), px = e.al === "r" ? e.x - w : e.al === "c" ? e.x - w / 2 : e.x;
      x.font = font(e.z, e.wt, e.ff); x.letterSpacing = ((e.tr || 0) * e.z) + "px"; x.fillStyle = e.c; x.textBaseline = "alphabetic"; x.textAlign = "left";
      x.fillText(e.s, px, e.y);
    } else if (e.t === "k") {
      x.beginPath(); x.arc(e.x, e.y, e.r, 0, Math.PI * 2); x.fillStyle = e.f; x.fill();
    } else if (e.t === "p") {
      if (e.p > 0) { x.strokeStyle = e.s; x.lineWidth = e.sw; x.lineCap = "round"; x.lineJoin = "round"; if (e.p < 1) x.setLineDash([e.len * e.p, e.len * 2]); x.stroke(new Path2D(e.d)); }
    }
    x.restore();
  }
}

// ---------- Ablauf: Sichtbarkeit, Zeiger, Zustände aus K.szT und K.hz ----------
// o: { alt: { nd, u, v, w, h }, neu: { nd, u, v, w, h } (Anzeigeflächen auf den Knoten, Druck auf side −1), plugAlt: [x, x2] (Entwurfs-px am unteren Rand: Ein- und Austritt), plugNeu: x }
export function migrationSchirme(K, o) {
  const fmt = K.narrow ? "n" : "d", A = ALT[fmt], N = NEU[fmt];
  const hp = name => K.hz && K.hz.stops.find(q => q.name === name);
  // Fortschritt e im Ereignis des Halts (0 … 1), −1 davor, 2 danach; Fahrt dorthin x (0 … 1), −1 davor, 2 danach
  const ev = name => { const q = hp(name), t = K.szT; if (!q) return -1; return t < q.an ? -1 : t > q.ru ? 2 : (t - q.an) / Math.max(1e-6, q.ru - q.an); };
  const fahrt = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name); if (j < 1) return -1; const a = S[j - 1].ru, b = S[j].an, t = K.szT; return t <= a ? -1 : t >= b ? 2 : (t - a) / Math.max(1e-6, b - a); };
  const nach = name => { const q = hp(name); return q && K.hz ? (K.szT - q.ru) / Math.max(1e-6, K.hz.T - q.ru) : -1; };
  // Seite im Röhrenmonitor steht ab e .3 des Halts „alt“; die Bausteine liegen auf ihr, bis sie in Halt 4 der Endzustand ersetzt (e .5)
  const seiteAn = () => { const e = ev("alt"); return e === 2 || e >= .3 ? 1 : 0; };
  const endzustand = () => { const e = ev("neu"); return e === 2 || e >= .5 ? 1 : 0; };

  // Röhrenmonitor: Textur (Seite ohne Bausteine)
  const altT = bildschirm(K, { name: "katalogseite-textur", W: A.W, H: A.H, w: o.alt.w, h: o.alt.h, layout: z => altLayout(z, fmt), zustand: () => ({ bloecke: false }), sicht: () => 0,
    aufsetzen: pr => K.onPanel(o.alt.nd, pr, o.alt.u, o.alt.v, -1, null, .02) });
  altT.pr.sched = () => seiteAn();
  // Röhrenmonitor: HTML am Halt „alt“ (Seite mit Bausteinen, Kringel, Zeiger)
  const KR = altKringel(fmt), einA = { x: o.plugAlt[0], y: A.H }, ausA = { x: A.W, y: A.H * .92 };
  const altZ = () => {
    const e = ev("alt"), fm = fahrt("mit"), c = { x: einA.x, y: einA.y, o: 0, klick: 0, kr: [0, 0, 0] };
    if (e === -1) return { bloecke: true, cur: c };
    const ee = e === 2 ? 1 : e;
    // drei Kringel nacheinander: Zeiger erscheint am Stecker (e .40), fährt zum Anfang des Kringels, zieht ihn, fährt zum nächsten
    const F = [[.48, .62], [.68, .8], [.85, .97]], vor = [[.4, .48], [.62, .68], [.8, .85]];
    c.o = teil(ee, .38, .44);
    let p = einA;
    for (let i = 0; i < 3; i++) {
      if (ee < vor[i][0]) break;
      const k = KR[i], s0 = k.at(0);
      if (ee < vor[i][1]) { p = mix(p, s0, teil(ee, vor[i][0], vor[i][1])); break; }
      const q = cl((ee - F[i][0]) / (F[i][1] - F[i][0])); c.kr[i] = q; p = k.at(q);
      if (ee < F[i][1]) break;
    }
    c.x = p.x; c.y = p.y;
    // Abfahrt zum Flachbildschirm: der Zeiger fährt zum rechten Rand hinaus, während das HTML ausblendet
    if (e === 2 && fm !== -1) { const u = fm === 2 ? 1 : fm; const q = mix(p, ausA, teil(u, 0, .2)); c.x = q.x; c.y = q.y; c.o = 1 - teil(u, .15, .25); }
    return { bloecke: true, cur: c };
  };
  const altSicht = () => { const e = ev("alt"), fm = fahrt("mit"); if (e === -1) return 0; if (e !== 2) return e >= .4 ? 1 : 0; if (fm === -1) return 1; if (fm === 2) return 0; return 1 - teil(fm, .1, .25); };
  const altH = bildschirm(K, { name: "katalogseite", W: A.W, H: A.H, w: o.alt.w, h: o.alt.h, layout: z => altLayout(z, fmt), zustand: altZ, sicht: altSicht,
    aufsetzen: pr => K.onPanel(o.alt.nd, pr, o.alt.u, o.alt.v, -1, null, .022) });
  altH.pr.sched = () => 0;

  // Flachbildschirm: Textur (Halt 3: leere Felder, darüber die Bausteine; ab Halt 4 e .5: Endzustand)
  const neuT = bildschirm(K, { name: "onlinekatalog-textur", W: N.W, H: N.H, w: o.neu.w, h: o.neu.h, layout: z => neuLayout(z, fmt),
    zustand: () => endzustand() ? { bloecke: true, slots: false, such: 1, filt: 1, wahl: 1, kach: 1, login: 1, preis: 1 } : { bloecke: false, slots: true }, sicht: () => 0,
    aufsetzen: pr => K.onPanel(o.neu.nd, pr, o.neu.u, o.neu.v, -1, null, .02) });
  // Flachbildschirm: HTML am Halt „neu“
  const einN = { x: o.plugNeu, y: N.H }, FK = neuFarbkreis(fmt, neuLage(fmt).wahl), AN = neuAnmelden(fmt);
  const neuZ = () => {
    const e = ev("neu"), c = { such: 0, filt: 0, wahl: 0, kach: 0, login: 0, preis: 0, x: einN.x, y: einN.y, o: 0, klick: 0 };
    if (e === -1) return { bloecke: true, cur: c };
    const ee = e === 2 ? 1 : e;
    c.such = teil(ee, 0, .1); c.filt = teil(ee, .04, .14);
    // Zeiger: erscheint am Stecker, fährt zur Farbe (Klick e .25), die Kacheln filtern sich (.27 bis .38), dann zu „Anmelden“ (Klick .46), das Schloss öffnet sich (.48 bis .55)
    c.o = teil(ee, 0, .05);
    let p = mix(einN, FK, teil(ee, .1, .23));
    c.klick = ee > .23 && ee < .29 ? (ee - .23) / .06 : ee > .44 && ee < .5 ? (ee - .44) / .06 : 0;
    c.wahl = teil(ee, .23, .28); c.kach = teil(ee, .27, .38);
    p = mix(p, AN, teil(ee, .36, .44)); c.login = teil(ee, .44, .46); c.preis = teil(ee, .47, .55);
    c.x = p.x; c.y = p.y;
    return { bloecke: true, cur: c };
  };
  const neuSicht = () => { const fn = fahrt("neu"), e = ev("neu"); if (fn === -1 && e === -1) return 0; if (e === -1) return teil(fn === 2 ? 1 : fn, .8, 1); if (e !== 2) return 1; const a = nach("neu"); return a < 0 ? 1 : 1 - teil(a, .02, .12); };
  const neuH = bildschirm(K, { name: "onlinekatalog", W: N.W, H: N.H, w: o.neu.w, h: o.neu.h, layout: z => neuLayout(z, fmt), zustand: neuZ, sicht: neuSicht,
    aufsetzen: pr => K.onPanel(o.neu.nd, pr, o.neu.u, o.neu.v, -1, null, .022) });
  neuH.pr.sched = () => 0;
  if (typeof window !== "undefined") window.__migrationSchirme = { altT, altH, neuT, neuH };
  return { altT, altH, neuT, neuH, seiteAn, endzustand };
}

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs migration, über inhalt/migration.js): alle Zustände beider Bildschirme in diesem Format; Befunde über inhalt/befund.js, Überlauf über pruefe
export function schirmePruefen(fmt, pruefe) {
  const A = ALT[fmt], N = NEU[fmt], f = fmt === "d" ? "Breitbild" : "hochkant";
  for (const b of [false, true]) for (const kr of [[0, 0, 0], [1, 1, 1]]) pruefe(altLayout({ bloecke: b, cur: { kr, o: 0 } }, fmt), A.W, A.H, `Katalogseite ${f}`);
  for (const k of KEYS) { const B = altLage(fmt).bloecke[k]; pruefe(altBlock(fmt, k), B.w, B.h, `Katalogseite ${f}, Baustein ${k}`); const B2 = neuLage(fmt).bloecke[k]; pruefe(neuBlock(fmt, k), B2.w, B2.h, `Onlinekatalog ${f}, Baustein ${k}`); }
  for (const v of [0, .5, 1]) pruefe(neuLayout({ bloecke: v > 0, slots: v === 0, cur: { such: v, filt: v, wahl: v, kach: v, login: v, preis: v, o: 0 } }, fmt), N.W, N.H, `Onlinekatalog ${f}, Stand ${v}`);
}
