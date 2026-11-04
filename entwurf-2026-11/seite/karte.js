// Karte auf dem Monitor: Inhalt für bildschirm.js (Elementliste in Entwurfs-px). Texte stehen in inhalt/eroeffnung.js (KARTE), hier nur Layout.
// Entwurf A (konzept/karte/KONZEPT.md, Abschnitt 3): ein Linienplan im U-Bahn-Stil. Eine rote Linie (fein) läuft in Leserichtung durch drei Reihen: Reihe 1 nach rechts (Start, Station 1, 2),
// runde Wende rechts (Halbkreis aus zwei Viertelkreisen), Reihe 2 nach links (3, 4, 5), runde Wende links, Reihe 3 nach rechts (6, 7, Ende). Nur achsparallele Geraden und Viertelkreise, keine Diagonalen.
// Stationen: weißer Kreis mit Tintenrand, darüber die Nummer, darunter Name (kräftig) und im Breitbild eine gedämpfte zweite Zeile. Start und Ende sind rote Punkte; der Start trägt den dünnen Ring „Sie sind hier“.
// Format "d" (quer): 1000 × 625. Format "n" (Handy, 640 × 400, gleiche Fläche im Modell, kleinere Entwurfsfläche = größere Schrift im Bild): dieselbe Zeichnung, aber nur die Namen (Schrift 28 Entwurfs-px, im Bild
// ≥ 15 px bei Skalierung 0,55), „Sie sind hier“ über dem Start. Der Monitor ist auch am Handy ein Querformat, darum laufen die Reihen auch dort waagerecht (siehe DREHBUCH.md, Abschnitt Karte).
// Die Stationen sind Links (Typ "a" in bildschirm.js): Trefferfläche hochkant ≥ 84 Entwurfs-px (im Bild ≥ 44 px).
// Zustand z = { lauf: 0 … 1 }: Fortschritt der roten Linie vom Start bis Kontakt; eine Station erscheint, wenn die Linie sie erreicht.
import { breite } from "./bildschirm.js";
import { KARTE as C } from "./inhalt/eroeffnung.js";
import { befund } from "./inhalt/befund.js";

export const KART = { d: { W: 1000, H: 625 }, n: { W: 640, H: 400 } };
const TEXT = "#303033", GRAU = "#66666a", ROT = "#d40235", PAPIER = "#f5f6f8", WEISS = "#ffffff";
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const CAP = .73;                                                // Versalhöhe Inter

// Maße beider Formate. R1 bis R3: Höhe der drei Reihen (Abstand 2 r), r Wenderadius, xs: x der drei Stationsspalten, ext: Strecke der Linie hinter der letzten Spalte bis zum Beginn der Wende
function geo(fmt) {
  const d = fmt === "d", { W, H } = KART[fmt];
  const g = d
    ? { fmt, W, H, d, kopf: 64, R1: 185, r: 75, xs: [235, 505, 775], ext: 110, sw: 4.5, sr: 10, rim: 3.5, z: 26, zh: 20, zn: 20, mt: 46, fuss: H - 27, zf: 20 }
    : { fmt, W, H, d, kopf: 64, R1: 121, r: 50, xs: [125, 329, 520], ext: 50, sw: 9, sr: 13, rim: 4.5, z: 28, zh: 0, zn: 28, mt: 84, fuss: H - 8, zf: 28, sh: { 2: -30, 5: 30 } };
  g.R2 = g.R1 + 2 * g.r; g.R3 = g.R2 + 2 * g.r;
  g.xL = g.xs[0] - g.ext; g.xR = g.xs[2] + g.ext;
  const { R1, R2, R3, r, xs, xL, xR } = g;
  // Linie als Pfad (Entwurfskoordinaten), Länge und Länge bis zu jeder Station
  g.pfad = `M${xs[0]} ${R1}H${xR}A${r} ${r} 0 0 1 ${xR + r} ${R1 + r}A${r} ${r} 0 0 1 ${xR} ${R2}H${xL}A${r} ${r} 0 0 0 ${xL - r} ${R2 + r}A${r} ${r} 0 0 0 ${xL} ${R3}H${xs[2]}`;
  const q = Math.PI * r / 2, r1 = xR - xs[0], r2 = xR - xL, r3 = xs[2] - xL;
  g.len = r1 + 2 * q + r2 + 2 * q + r3;
  const a1 = r1 + 2 * q;                                             // Länge am Ende von Wende 1 (x = xR, Reihe 2)
  const a2 = a1 + r2 + 2 * q;                                        // Länge am Ende von Wende 2 (x = xL, Reihe 3)
  // Stationen 0 bis 8 in Leserichtung: Lage und Länge entlang der Linie
  const pos = [
    [xs[0], R1, 0], [xs[1], R1, xs[1] - xs[0]], [xs[2], R1, xs[2] - xs[0]],
    [xs[2], R2, a1 + xR - xs[2]], [xs[1], R2, a1 + xR - xs[1]], [xs[0], R2, a1 + xR - xs[0]],
    [xs[0], R3, a2 + xs[0] - xL], [xs[1], R3, a2 + xs[1] - xL], [xs[2], R3, a2 + xs[2] - xL]
  ];
  const n = C.stationen.length;
  if (n !== 8) befund(`Karte ${d ? "quer" : "hochkant"}`, `${n} Stationen, die Linie hat acht Plätze`);
  g.st = pos.map(([x, y, pl], i) => {
    const e = i === 0 ? { name: C.start.name, zeile: C.start.hier } : C.stationen[i - 1] || { name: "?", zeile: "" };
    const rad = i === 0 || i === 8 ? g.sr + (d ? 4 : 5) : g.sr;
    // Beschriftung: Nummer über dem Punkt (Start hochkant: „Sie sind hier“), Name darunter, im Breitbild die zweite Zeile
    const t = { num: null, name: null, zeile: null };
    if (i > 0) t.num = { x, y: y - (d ? 17 : 21), z: g.zn, s: String(i), wt: 600 };
    const ny = y + (d ? 42 : 39);
    const sh = (g.sh && g.sh[i]) || 0;                                  // Beschriftung zur Streckenmitte hin verschoben, wo die Wende sonst im Weg wäre
    t.name = { x: x + sh, y: ny, z: g.z, s: e.name, wt: 600 };
    if (d) t.zeile = { x: x + sh, y: ny + 30, z: g.zh, s: e.zeile, wt: 400 };
    else if (i === 0) t.num = { x, y: y - 30, z: g.zn, s: e.zeile, wt: 400 };
    for (const o of [t.num, t.name, t.zeile]) if (o) o.w = breite(o.s, o.z, o.wt, "inter", o === t.name ? -.005 : 0);
    const bs = [t.num, t.name, t.zeile].filter(Boolean).map(o => ({ x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y - CAP * o.z, y1: o.y + .22 * o.z }));
    const lb = { x0: Math.min(...bs.map(b => b.x0)), x1: Math.max(...bs.map(b => b.x1)), y0: Math.min(...bs.map(b => b.y0)), y1: Math.max(...bs.map(b => b.y1)) };
    const dot = { x0: x - rad - (i === 0 ? 12 : 3), x1: x + rad + (i === 0 ? 12 : 3), y0: y - rad - (i === 0 ? 12 : 3), y1: y + rad + (i === 0 ? 12 : 3) };
    // Trefferfläche: Beschriftung und Punkt zusammen, mindestens mt × mt
    let bx0 = Math.min(lb.x0, dot.x0) - 8, bx1 = Math.max(lb.x1, dot.x1) + 8, by0 = Math.min(lb.y0, dot.y0) - 8, by1 = Math.max(lb.y1, dot.y1) + 8;
    if (bx1 - bx0 < g.mt) { const m = (bx0 + bx1) / 2; bx0 = m - g.mt / 2; bx1 = m + g.mt / 2; }
    if (by1 - by0 < g.mt) { const m = (by0 + by1) / 2; by0 = m - g.mt / 2; by1 = m + g.mt / 2; }
    const hit = { x: Math.max(0, bx0), y: Math.max(g.kopf, by0), w: 0, h: 0 }; hit.w = Math.min(W, bx1) - hit.x; hit.h = Math.min(H, by1) - hit.y;
    return { ...e, i, x, y, pl, rad, t, lb, dot, hit };
  });
  return g;
}
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function karteLayout(z, fmt = "d") {
  const g = geo(fmt), { W, H } = KART[fmt], els = [], lauf = cl(z.lauf || 0);
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: PAPIER });
  // Überschrift (Newsreader): breit unter der Kopfzeile, hochkant in der Kopfzeile rechts (weiter unten)
  if (g.d) els.push(tx(48, 126, 40, 400, TEXT, C.titel, { ff: "serif", tr: -.01 }));
  // Linie: läuft vom Start bis Kontakt
  els.push({ t: "p", d: g.pfad, len: g.len, p: lauf, s: ROT, sw: g.sw });
  // Stationen: erscheinen, wenn die Linie sie erreicht (der Start steht von Anfang an)
  const strecke = lauf * g.len;
  for (const s of g.st) {
    const op = s.i === 0 || lauf >= 1 ? 1 : cl((strecke - s.pl + 8) / (g.d ? 50 : 36));
    if (op <= 0) continue;
    const o = op < 1 ? { o: op } : {};
    if (s.i === 0) {
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad + (g.d ? 11 : 13), f: ROT, o: .2 });
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad + (g.d ? 9 : 11), f: PAPIER });
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad, f: ROT });
    } else if (s.i === 8) {
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad, f: ROT, ...o });
    } else {
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad, f: TEXT, ...o });
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad - g.rim, f: WEISS, ...o });
    }
    const T = s.t;
    if (T.num) els.push(tx(T.num.x, T.num.y, T.num.z, T.num.wt, GRAU, T.num.s, { al: "c", ...o }));
    els.push(tx(T.name.x, T.name.y, T.name.z, 600, TEXT, T.name.s, { al: "c", tr: -.005, ...o }));
    if (T.zeile) els.push(tx(T.zeile.x, T.zeile.y, T.zeile.z, 400, GRAU, T.zeile.s, { al: "c", ...o }));
  }
  // Kopfzeile (schlank, die Wortmarke)
  els.push({ t: "r", x: 0, y: 0, w: W, h: g.kopf, f: WEISS });
  els.push({ t: "r", x: 0, y: g.kopf - 1, w: W, h: 1, f: "#e2e1da" });
  if (g.d) {
    els.push({ t: "r", x: 40, y: 18, w: 6, h: 30, f: ROT, r: 3 });
    els.push(tx(58, 29, 14, 600, TEXT, C.wortmarke.vor, { tr: .1 }));
    els.push(tx(58, 52, 26, 600, TEXT, C.wortmarke.name, { tr: -.01 }));
    els.push({ t: "k", x: 58 + breite(C.wortmarke.name, 26, 600, "inter", -.01) + 7, y: 49, r: 4, f: ROT });
  } else {
    els.push(tx(24, 43, 30, 600, TEXT, C.wortmarke.name, { tr: -.01 }));
    els.push({ t: "k", x: 24 + breite(C.wortmarke.name, 30, 600, "inter", -.01) + 8, y: 40, r: 4.5, f: ROT });
    els.push(tx(W - 24, 43, 30, 400, TEXT, C.titel, { ff: "serif", tr: -.01, al: "r" }));
  }
  // Hinweiszeile unten
  els.push(tx(W / 2, g.fuss, g.zf, 400, GRAU, C.hinweis, { al: "c" }));
  // Links zuletzt: liegen oben, nur im HTML (unsichtbare Trefferflächen)
  for (const s of g.st.slice(1)) els.push({ t: "a", x: s.hit.x, y: s.hit.y, w: s.hit.w, h: s.hit.h, href: "#s=" + s.ziel, scene: s.ziel, label: `${s.name}${s.zeile ? ", " + s.zeile : ""}, Station ${s.i} von 8` });
  return els;
}

// Punkte der Linie im Abstand von etwa 3 Entwurfs-px (für die Prüfung der Beschriftungen)
function linienpunkte(g) {
  const P = [], { R1, R2, R3, r, xs, xL, xR } = g, run = (a, b, y) => { for (let x = a; x !== b; x += Math.sign(b - a) * Math.min(3, Math.abs(b - x))) P.push([x, y]); P.push([b, y]); };
  const bog = (cx, cy, a0, a1) => { const n = Math.ceil(Math.abs(a1 - a0) * r / 3); for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  run(xs[0], xR, R1); bog(xR, R1 + r, -90, 90); run(xR, xL, R2); bog(xL, R2 + r, -90, -270); run(xL, xs[2], R3);
  return P;
}

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs): Beschriftungen innerhalb der Fläche, ohne Berührung untereinander, mit fremden Stationen, mit der Linie und mit dem Hinweis;
// Trefferflächen groß genug und ohne Überlappung; Textgrößen für das Bild (Handy mindestens 15 px bei Skalierung 0,55, Breitbild bei 0,8)
export function kartePruefen(fmt) {
  const g = geo(fmt), wo = `Karte ${g.d ? "quer" : "hochkant"}`, { W, H } = KART[fmt];
  const schnitt = (p, q, m = 0) => p.x0 < q.x1 + m && q.x0 < p.x1 + m && p.y0 < q.y1 + m && q.y0 < p.y1 + m;
  const sk = g.d ? .8 : .55, mind = 15 / sk;
  for (const [was, z] of [["Name", g.z], ["Nummer", g.zn], ["Hinweis", g.zf], ...(g.d ? [["zweite Zeile", g.zh]] : [])]) if (z < mind - .5) befund(wo, `${was}: Schrift ${z} Entwurfs-px ergibt im Bild nur ${(z * sk).toFixed(1)} px (nötig 15)`);
  const hinweisB = breite(C.hinweis, g.zf, 400, "inter"), hinweis = { x0: W / 2 - hinweisB / 2, x1: W / 2 + hinweisB / 2, y0: g.fuss - CAP * g.zf, y1: g.fuss + .22 * g.zf };
  if (hinweisB > W - 48) befund(wo, `Hinweiszeile ist breiter als die Fläche (${Math.round(hinweisB)} px)`);
  const pts = linienpunkte(g), rand = g.sw / 2 + 5;
  const aufLinie = b => pts.some(([x, y]) => x > b.x0 - rand && x < b.x1 + rand && y > b.y0 - rand && y < b.y1 + rand);
  if (Math.min(...pts.map(p => p[0])) - g.sw / 2 < 4 || Math.max(...pts.map(p => p[0])) + g.sw / 2 > W - 4) befund(wo, "Die Linie ragt über den Rand");
  g.st.forEach((s, i) => {
    const l = s.lb, nm = s.name;
    if (l.x0 < 8 || l.x1 > W - 8 || l.y0 < g.kopf + 4 || l.y1 > H) befund(wo, `Beschriftung „${nm}“ ragt über den Rand (x ${l.x0.toFixed(0)}…${l.x1.toFixed(0)}, y ${l.y0.toFixed(0)}…${l.y1.toFixed(0)})`);
    for (const t of g.st.slice(i + 1)) {
      if (schnitt(l, t.lb, 10)) befund(wo, `Beschriftungen „${nm}“ und „${t.name}“ berühren sich`);
      if (schnitt(s.hit, t.hit)) befund(wo, `Trefferflächen „${nm}“ und „${t.name}“ überlappen`);
    }
    for (const t of g.st) if (t !== s && schnitt(l, t.dot, 4)) befund(wo, `Beschriftung „${nm}“ liegt auf der Station „${t.name}“`);
    for (const o of [s.t.num, s.t.name, s.t.zeile]) if (o && aufLinie({ x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y - CAP * o.z, y1: o.y + .22 * o.z })) befund(wo, `Text „${o.s}“ (Station ${nm}) liegt auf der Linie`);
    if (schnitt(l, hinweis, 5)) befund(wo, `Beschriftung „${nm}“ berührt die Hinweiszeile`);
    if (i > 0 && (s.hit.w < g.mt - .5 || s.hit.h < g.mt - .5)) befund(wo, `Trefferfläche „${nm}“ ist zu klein (${s.hit.w.toFixed(0)} × ${s.hit.h.toFixed(0)}, nötig ${g.mt})`);
    if (s.hit.x + s.hit.w > W + .5 || s.hit.y + s.hit.h > H + .5) befund(wo, `Trefferfläche „${nm}“ ragt über die Fläche`);
  });
  karteLayout({ lauf: 0 }, fmt); karteLayout({ lauf: .5 }, fmt); karteLayout({ lauf: 1 }, fmt);
}

// Stationen für Prüfungen: Name, Ziel (Anker), Mitte der Trefferfläche in Entwurfskoordinaten
export function karteStationen(fmt = "d") { return geo(fmt).st.slice(1).map(s => ({ name: s.name, ziel: s.ziel, x: s.hit.x + s.hit.w / 2, y: s.hit.y + s.hit.h / 2, w: s.hit.w, h: s.hit.h })); }
