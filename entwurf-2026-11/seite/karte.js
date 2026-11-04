// Karte auf dem Monitor: Inhalt für bildschirm.js (Elementliste in Entwurfs-px). Texte stehen in inhalt/eroeffnung.js (KARTE), hier nur Layout.
// Drehbuch Netz (konzept/netz/DREHBUCH-NETZ.md, Abschnitt 1) und Entwurf A (konzept/karte/KONZEPT.md): ein Netzplan im Tron-Raster, nur achsparallele Geraden und Viertelkreise.
// In der Mitte der Tisch der Eröffnung als Station „Start“ (roter Punkt, Ring „Sie sind hier“), um ihn ein Ring mit acht Stationen (abgerundetes Rechteck), vier Speichen
// vom Tisch zu den Seitenmitten des Rings. Stationen im Uhrzeigersinn ab oben; die Eckstationen sitzen auf der Mitte des Viertelkreises. Darüber eine schlanke Kopfzeile
// mit der Wortmarke, darunter die Zeile „Station wählen oder weiterscrollen“. Die Stationen sind Links (Typ "a" in bildschirm.js): Trefferfläche mindestens 44 px im Bild.
// Beide Formate zeigen dieselbe Zeichnung. Format "d" (quer): 1000 × 625. Format "n" (hochkant, 640 × 400, gleiche Fläche im Modell, kleinere Entwurfsfläche = größere Schrift
// im Bild): Schrift ≥ 28 Entwurfs-px (am Handy mindestens 15 px), die Beschriftungen sitzen so, dass keine einer anderen oder einer Linie in die Quere kommt (Prüfung unten).
// Zustand z = { lauf: 0 … 1 } (Fortschritt der roten Netzlinie: erst die Speichen vom Tisch aus, dann beide Ringhälften von oben nach unten).
import { breite } from "./bildschirm.js";
import { KARTE as C } from "./inhalt/eroeffnung.js";
import { befund } from "./inhalt/befund.js";

export const KART = { d: { W: 1000, H: 625 }, n: { W: 640, H: 400 } };
const TEXT = "#303033", GRAU = "#66666a", ROT = "#d40235", PAPIER = "#f5f6f8", RASTER = "#6a7584", GEISTER = "#dfe2e8", WEISS = "#ffffff";
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const CAP = .73;                                                // Versalhöhe Inter
const W4 = Math.SQRT1_2;

// Maße beider Formate: Kopfzeile, Ring (Mitte cx cy, halbe Breite a, halbe Höhe b, Eckenradius r), Linienstärke, Stationsradius, Schriftgrößen, Mindestgröße der Trefferfläche
function geo(fmt) {
  const d = fmt === "d", { W, H } = KART[fmt];
  const g = d
    ? { fmt, W, H, d, kopf: 64, cx: 500, cy: 322, a: 400, b: 170, r: 72, sw: 10, sr: 15, z: 24, zh: 20, mt: 46, rand: 24, fuss: H - 30, gap: 12 }
    : { fmt, W, H, d, kopf: 64, cx: 320, cy: 215, a: 292, b: 92, r: 56, sw: 8, sr: 13, z: 28, zh: 28, mt: 84, rand: 14, fuss: H - 16, gap: 10 };
  g.x0 = g.cx - g.a; g.x1 = g.cx + g.a; g.y0 = g.cy - g.b; g.y1 = g.cy + g.b;
  // Stationen im Uhrzeigersinn ab oben: Seitenmitte oben, Ecke rechts oben, Seitenmitte rechts, Ecke rechts unten, unten, Ecke links unten, links, Ecke links oben
  const e = g.r * (1 - W4);
  g.slots = [
    { x: g.cx, y: g.y0, ort: "o" }, { x: g.x1 - e, y: g.y0 + e, ort: "ro" }, { x: g.x1, y: g.cy, ort: "r" }, { x: g.x1 - e, y: g.y1 - e, ort: "ru" },
    { x: g.cx, y: g.y1, ort: "u" }, { x: g.x0 + e, y: g.y1 - e, ort: "lu" }, { x: g.x0, y: g.cy, ort: "l" }, { x: g.x0 + e, y: g.y0 + e, ort: "lo" }
  ];
  const n = C.stationen.length;
  if (n !== 8) befund(`Karte ${d ? "quer" : "hochkant"}`, `${n} Stationen, der Ring hat acht Plätze`);
  g.st = C.stationen.slice(0, 8).map((s, i) => {
    const q = g.slots[i], w = breite(s.name, g.z, 600, "inter", -.005), ca = CAP * g.z, ab = g.sr + g.gap;
    // Beschriftung: oben und unten mittig über bzw. unter der Station, in den Ecken zur Außenseite hin bündig, an den Seiten innen über der Speiche
    let lx, ly, al;
    if (q.ort === "o") { lx = q.x; ly = q.y - ab; al = "c"; }
    else if (q.ort === "u") { lx = q.x; ly = q.y + ab + ca; al = "c"; }
    // Ecken: über bzw. unter der Ringlinie (nicht auf der Linie), bündig mit dem äußeren Rand der Station
    else if (q.ort === "ro") { lx = q.x + g.sr; ly = g.y0 - ab; al = "r"; }
    else if (q.ort === "lo") { lx = q.x - g.sr; ly = g.y0 - ab; al = "l"; }
    else if (q.ort === "ru") { lx = q.x + g.sr; ly = g.y1 + ab + ca; al = "r"; }
    else if (q.ort === "lu") { lx = q.x - g.sr; ly = g.y1 + ab + ca; al = "l"; }
    else if (q.ort === "r") { lx = q.x - g.sr - g.gap; ly = q.y - g.sw / 2 - g.gap - 4; al = "r"; }
    else { lx = q.x + g.sr + g.gap; ly = q.y - g.sw / 2 - g.gap - 4; al = "l"; }
    const lw = w, l0 = al === "r" ? lx - lw : al === "c" ? lx - lw / 2 : lx;
    const lb = { x0: l0, x1: l0 + lw, y0: ly - ca, y1: ly + .22 * g.z };            // Rechteck der Beschriftung (Versalhöhe bis Unterlänge)
    const dot = { x0: q.x - g.sr - 3, x1: q.x + g.sr + 3, y0: q.y - g.sr - 3, y1: q.y + g.sr + 3 };
    // Trefferfläche: Beschriftung und Station zusammen, mindestens mt × mt, innerhalb der Fläche
    let bx0 = Math.min(lb.x0, dot.x0) - 6, bx1 = Math.max(lb.x1, dot.x1) + 6, by0 = Math.min(lb.y0, dot.y0) - 6, by1 = Math.max(lb.y1, dot.y1) + 6;
    if (bx1 - bx0 < g.mt) { const m = (bx0 + bx1) / 2; bx0 = m - g.mt / 2; bx1 = m + g.mt / 2; }
    if (by1 - by0 < g.mt) { const m = (by0 + by1) / 2; by0 = m - g.mt / 2; by1 = m + g.mt / 2; }
    const hit = { x: Math.max(0, bx0), y: Math.max(g.kopf, by0), w: 0, h: 0 }; hit.w = Math.min(W, bx1) - hit.x; hit.h = Math.min(H, by1) - hit.y;
    return { ...s, i, q, lx, ly, al, lb, dot, hit };
  });
  // Pfade (absolute Entwurfskoordinaten); jede Ringhälfte beginnt oben in der Mitte und läuft bis unten in die Mitte
  const { cx, cy, a, b, r, x0, x1, y0, y1 } = g, A = (sweep, x, y) => `A ${r} ${r} 0 0 ${sweep} ${x} ${y}`;
  const hl = 2 * (a - r) + Math.PI * r + 2 * b - 2 * r;
  g.pfade = {
    spokes: [[`M${cx} ${cy}V${y0}`, b], [`M${cx} ${cy}H${x1}`, a], [`M${cx} ${cy}V${y1}`, b], [`M${cx} ${cy}H${x0}`, a]],
    ring: [
      [`M${cx} ${y0}H${x1 - r}${A(1, x1, y0 + r)}V${y1 - r}${A(1, x1 - r, y1)}H${cx}`, hl],
      [`M${cx} ${y0}H${x0 + r}${A(0, x0, y0 + r)}V${y1 - r}${A(0, x0 + r, y1)}H${cx}`, hl]
    ]
  };
  return g;
}
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };

export function karteLayout(z, fmt = "d") {
  const g = geo(fmt), { W, H } = KART[fmt], els = [], lauf = cl(z.lauf || 0);
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: PAPIER });
  // Tron-Raster: feine Linien alle 40 Entwurfs-px (nur Zierde, ruhig)
  const rs = 40;
  for (let x = rs; x < W; x += rs) els.push({ t: "r", x, y: g.kopf, w: 1, h: H - g.kopf, f: RASTER, o: .09 });
  for (let y = g.kopf + rs - ((g.kopf) % rs || 0); y < H; y += rs) els.push({ t: "r", x: 0, y, w: W, h: 1, f: RASTER, o: .09 });
  // Netz: erst blass vorgezeichnet (die Strecke ist da), darüber läuft die rote Linie
  const alle = [...g.pfade.spokes, ...g.pfade.ring];
  for (const [d, len] of alle) els.push({ t: "p", d, len, p: 1, s: GEISTER, sw: g.sw });
  const ps = ss(lauf / .35), pr = cl((lauf - .3) / .7);
  g.pfade.spokes.forEach(([d, len]) => els.push({ t: "p", d, len, p: ps, s: ROT, sw: g.sw }));
  g.pfade.ring.forEach(([d, len]) => els.push({ t: "p", d, len, p: pr, s: ROT, sw: g.sw }));
  // Start: roter Punkt mit Ring „Sie sind hier“
  const sr = g.sr + 2;
  els.push({ t: "r", x: g.cx - sr * 2.1, y: g.cy - sr * 2.1, w: sr * 4.2, h: sr * 4.2, s: ROT, sw: g.d ? 3 : 3, r: sr * 2.1, o: .4 });
  els.push({ t: "k", x: g.cx, y: g.cy, r: sr, f: ROT });
  const sx = g.cx + sr * 2.1 + g.gap + 2, sy = g.cy + g.gap + CAP * g.z + 6;
  els.push(tx(sx, sy, g.z, 600, TEXT, C.start.name, { tr: -.005 }));
  els.push(tx(sx, sy + g.zh * 1.35, g.zh, 400, GRAU, C.start.hier));
  // Stationen: weißer Kreis mit Rand in Tinte, Beschriftung
  for (const s of g.st) {
    els.push({ t: "k", x: s.q.x, y: s.q.y, r: g.sr, f: TEXT });
    els.push({ t: "k", x: s.q.x, y: s.q.y, r: g.sr - (g.d ? 4.5 : 4), f: WEISS });
    els.push(tx(s.lx, s.ly, g.z, 600, TEXT, s.name, { tr: -.005, al: s.al }));
  }
  // Kopfzeile (schlank, nur die Wortmarke)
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
  }
  // Hinweiszeile unter der Karte
  els.push(tx(g.cx, g.fuss, g.zh, 400, GRAU, C.hinweis, { al: "c" }));
  // Links zuletzt: liegen oben, nur im HTML (unsichtbare Trefferflächen)
  for (const s of g.st) els.push({ t: "a", x: s.hit.x, y: s.hit.y, w: s.hit.w, h: s.hit.h, href: "#s=" + s.ziel, scene: s.ziel, label: `${s.name}, Station ${s.i + 1} von 8` });
  return els;
}

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs): Beschriftungen innerhalb der Fläche, ohne Berührung untereinander, mit den Stationen, mit den Linien und mit dem Hinweis;
// Trefferflächen groß genug (Entwurfs-px; im Bild ≥ 44 px bei der kleinsten Skalierung der Prüfung, siehe Aufruf); Textgrößen für das Bild
export function kartePruefen(fmt) {
  const g = geo(fmt), wo = `Karte ${g.d ? "quer" : "hochkant"}`, { W, H } = KART[fmt];
  const schnitt = (p, q, m = 0) => p.x0 < q.x1 + m && q.x0 < p.x1 + m && p.y0 < q.y1 + m && q.y0 < p.y1 + m;
  const sw = g.sw / 2 + 3;
  // Linien als dünne Rechtecke (Speichen und die vier Seiten des Rings)
  const linien = [
    { x0: g.cx - sw, x1: g.cx + sw, y0: g.y0, y1: g.y1 }, { x0: g.x0, x1: g.x1, y0: g.cy - sw, y1: g.cy + sw },
    { x0: g.x0 + g.r, x1: g.x1 - g.r, y0: g.y0 - sw, y1: g.y0 + sw }, { x0: g.x0 + g.r, x1: g.x1 - g.r, y0: g.y1 - sw, y1: g.y1 + sw },
    { x0: g.x0 - sw, x1: g.x0 + sw, y0: g.y0 + g.r, y1: g.y1 - g.r }, { x0: g.x1 - sw, x1: g.x1 + sw, y0: g.y0 + g.r, y1: g.y1 - g.r }
  ];
  const sk = (g.sr + 2) * 2.1, sx = g.cx + sk + g.gap + 2, sbr = Math.max(breite(C.start.name, g.z, 600, "inter"), breite(C.start.hier, g.zh, 400, "inter"));
  const start = [{ x0: g.cx - sk, x1: g.cx + sk, y0: g.cy - sk, y1: g.cy + sk }, { x0: sx, x1: sx + sbr, y0: g.cy + g.sw / 2, y1: g.cy + g.gap + CAP * g.z + 6 + g.zh * 1.35 + .22 * g.zh }];
  const hinweisB = breite(C.hinweis, g.zh, 400, "inter"), hinweis = { x0: g.cx - hinweisB / 2, x1: g.cx + hinweisB / 2, y0: g.fuss - CAP * g.zh, y1: g.fuss + .22 * g.zh };
  if (hinweisB > W - 2 * g.rand) befund(wo, `Hinweiszeile ist breiter als die Fläche (${Math.round(hinweisB)} px)`);
  g.st.forEach((s, i) => {
    const l = s.lb;
    if (l.x0 < g.rand - .5 || l.x1 > W - g.rand + .5 || l.y0 < g.kopf + 4 || l.y1 > H) befund(wo, `Beschriftung „${s.name}“ ragt über den Rand (x ${l.x0.toFixed(0)}…${l.x1.toFixed(0)}, y ${l.y0.toFixed(0)}…${l.y1.toFixed(0)})`);
    for (const t of g.st.slice(i + 1)) if (schnitt(l, t.lb, 8)) befund(wo, `Beschriftungen „${s.name}“ und „${t.name}“ berühren sich`);
    for (const t of g.st) if (t !== s && schnitt(l, t.dot, 4)) befund(wo, `Beschriftung „${s.name}“ liegt auf der Station „${t.name}“`);
    linien.forEach((ln, k) => { if (schnitt(l, ln, 3)) befund(wo, `Beschriftung „${s.name}“ liegt auf einer Linie (${k})`); });
    if (start.some(q => schnitt(l, q, 4))) befund(wo, `Beschriftung „${s.name}“ liegt auf der Station Start`);
    if (schnitt(l, hinweis, 6)) befund(wo, `Beschriftung „${s.name}“ berührt die Hinweiszeile`);
    if (s.hit.w < g.mt - .5 || s.hit.h < g.mt - .5) befund(wo, `Trefferfläche „${s.name}“ ist zu klein (${s.hit.w.toFixed(0)} × ${s.hit.h.toFixed(0)}, nötig ${g.mt})`);
  });
  const sb = breite(C.start.hier, g.zh, 400, "inter");
  if (g.cx + (g.sr + 2) * 2.1 + g.gap + 2 + sb > g.x1 - g.sw) befund(wo, `„${C.start.hier}“ reicht bis an die Ringlinie`);
  karteLayout({ lauf: 0 }, fmt); karteLayout({ lauf: .5 }, fmt); karteLayout({ lauf: 1 }, fmt);
}

// Stationen für Prüfungen: Name, Ziel (Anker), Mitte der Trefferfläche in Entwurfskoordinaten
export function karteStationen(fmt = "d") { return geo(fmt).st.map(s => ({ name: s.name, ziel: s.ziel, x: s.hit.x + s.hit.w / 2, y: s.hit.y + s.hit.h / 2, w: s.hit.w, h: s.hit.h })); }
