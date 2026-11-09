// Karte auf dem Monitor: Inhalt für bildschirm.js (Elementliste in Entwurfs-px). Texte stehen in inhalt/eroeffnung.js (KARTE), hier nur Layout.
// Der Bildschirm zeigt eine Website im Browser (04.11.2026): oben eine schmale, dezente Browserleiste mit der Adresse, darunter die Kopfzeile wie auf der echten Seite (Wortmarke links, rechts „Übersicht“
// und „Kontakt“), dann die Überschrift „Übersicht“ und der Linienplan (Entwurf A, U-Bahn-Stil) als Seiteninhalt. Rot ist der einzige Akzent: die Linie, der Start, die Endstation, das Unterstrichene der Kopfzeile.
// Stationen: Start (Eröffnung, „Sie sind hier“), neun Stationen, die letzte (Kontakt) ist die Endstation. Nur achsparallele Geraden und Viertelkreise, keine Diagonalen.
//
// Format "d" (quer): 1000 × 625, ein Desktop-Fenster. Eine rote Linie in Leserichtung durch drei Reihen mit runden Wenden: Reihe 1 nach rechts (Start, 1, 2, 3), Wende rechts, Reihe 2 nach links (4, 5, 6),
// Wende links, Reihe 3 nach rechts (7, 8, 9). Station = weißer Kreis mit Tintenrand, darüber die Nummer, darunter Name (kräftig) und die gedämpfte zweite Zeile; Start und Ende sind rote Punkte,
// der Start trägt den dünnen Ring „Sie sind hier“.
// Format "n" (Handy, 320 × 370, eigene Gestaltung): der Monitor steht hochkant (Seitenverhältnis wie die Entwurfsfläche), die Seite ist ein schmales Browserfenster. Die Linie läuft als U in zwei Spalten:
// links abwärts (Start, 1 bis 4), unten rund herum, rechts aufwärts (5 bis 9, Kontakt oben rechts). Die Nummer steht im Kreis der Station, der Name rechts daneben (feine Schrift, keine zweite Zeile, kein Hinweis).
// Die Stationen sind Links (Typ "a" in bildschirm.js): Trefferfläche hochkant 44 px hoch im Bild.
// Zustand z = { lauf: 0 … 1 }: Fortschritt der roten Linie vom Start bis Kontakt; eine Station erscheint, wenn die Linie sie erreicht.
import { breite } from "./bildschirm.js";
import { KARTE as C } from "./inhalt/eroeffnung.js";
import { befund } from "./inhalt/befund.js";

export const KART = { d: { W: 1000, H: 625 }, n: { W: 320, H: 370 } };
// Skalierung Entwurfs-px → Bildschirmpixel, mit der die Mindestschrift (15 px) gerechnet wird: Breitbild bei 1440 × 900 gemessen, hochkant bei 390 × 844 (Anzeige rund 350 px breit; gemessene kleinste Schrift 0,98 Bild-px je Entwurfs-px, werkzeug/haltepunkte-pruefen.mjs)
export const KART_SK = { d: .8, n: .98 };
const TEXT = "#303033", GRAU = "#66666a", ROT = "#d40235", PAPIER = "#f5f6f8", WEISS = "#ffffff", LEISTE = "#eceef2", RAND = "#d9dce1", HAAR = "#e2e1da", PUNKT = "#cfd2d8";
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const CAP = .73;                                                // Versalhöhe Inter

// Pfad aus Geraden und Viertelkreisen: Zeichenkette für SVG, Länge und Abtastpunkte (Abstand etwa 3 Entwurfs-px, für die Prüfung der Beschriftungen und die Lage der Stationen entlang der Linie)
function pfadBauen(x0, y0) {
  let d = `M${x0} ${y0}`, len = 0, x = x0, y = y0; const P = [[x, y, 0]];
  const gerade = (x1, y1) => {
    const l = Math.hypot(x1 - x, y1 - y), n = Math.max(1, Math.ceil(l / 3));
    for (let k = 1; k <= n; k++) P.push([x + (x1 - x) * k / n, y + (y1 - y) * k / n, len + l * k / n]);
    d += x1 === x ? `V${y1}` : `H${x1}`; len += l; x = x1; y = y1;
  };
  // Bogen um (cx, cy) vom Winkel a0 zum Winkel a1 (Grad, y nach unten; wachsender Winkel = im Uhrzeigersinn)
  const bogen = (cx, cy, r, a0, a1) => {
    const l = Math.abs(a1 - a0) * Math.PI / 180 * r, n = Math.max(2, Math.ceil(l / 3)), ex = cx + r * Math.cos(a1 * Math.PI / 180), ey = cy + r * Math.sin(a1 * Math.PI / 180);
    for (let k = 1; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a), len + l * k / n]); }
    d += `A${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${+ex.toFixed(3)} ${+ey.toFixed(3)}`; len += l; x = ex; y = ey;
  };
  return { gerade, bogen, fertig: () => ({ d, len, P }) };
}
// Länge der Linie bis zu dem Punkt der Abtastung, der (x, y) am nächsten liegt
const entlang = (P, x, y) => { let b = 1e9, l = 0; for (const [px, py, pl] of P) { const e = Math.hypot(px - x, py - y); if (e < b) { b = e; l = pl; } } return l; };

// Maße beider Formate: Browserleiste, Kopfzeile, Überschrift, Stationen und Linie
function geo(fmt) {
  const d = fmt === "d", { W, H } = KART[fmt], n = C.stationen.length;
  const wo = `Karte ${d ? "quer" : "hochkant"}`;
  if (n !== 9) befund(wo, `${n} Stationen, die Linie hat neun Plätze`);
  const g = d
    ? { fmt, W, H, d, bar: 40, kopf: 112, titelY: 172, R1: 250, r: 65, xs: [280, 565, 850], xs0: 76, ext: 110, extR: 40, sw: 4.5, sr: 10, rim: 3.5, z: 26, zh: 19, zn: 20, mt: 56, fuss: 172, zf: 19 }
    : { fmt, W, H, d, bar: 26, kopf: 78, titelY: 114, xA: 27, xB: 167, y0: 158, pitch: 43.5, q: 14, sw: 4, sr: 12, rim: 2.4, z: 15.5, zn: 15.5, mt: 44 / KART_SK.n, zh: 0, zf: 0 };
  let pf, pos;
  if (d) {
    const { R1, r, xs, xs0, ext, extR } = g, p = pfadBauen(xs0, R1);
    g.R2 = R1 + 2 * r; g.R3 = g.R2 + 2 * r; g.xL = xs[0] - ext; g.xR = xs[2] + extR;
    p.gerade(g.xR, R1); p.bogen(g.xR, R1 + r, r, -90, 90); p.gerade(g.xL, g.R2); p.bogen(g.xL, g.R2 + r, r, -90, -270); p.gerade(xs[2], g.R3);
    pf = p.fertig();
    // Stationen 0 (Start) bis 9 in Leserichtung
    pos = [[xs0, R1], ...xs.map(x => [x, R1]), ...[...xs].reverse().map(x => [x, g.R2]), ...xs.map(x => [x, g.R3])];
  } else {
    const { xA, xB, y0, pitch, q } = g, ys = [0, 1, 2, 3, 4].map(k => y0 + k * pitch);
    g.ys = ys; g.yb = ys[4] + g.sr + 10;
    const p = pfadBauen(xA, ys[0]);
    p.gerade(xA, g.yb - q); p.bogen(xA + q, g.yb - q, q, 180, 90); p.gerade(xB - q, g.yb); p.bogen(xB - q, g.yb - q, q, 90, 0); p.gerade(xB, ys[0]);
    pf = p.fertig();
    pos = [...ys.map(y => [xA, y]), ...[4, 3, 2, 1, 0].map(k => [xB, ys[k]])];
  }
  g.pfad = pf.d; g.len = pf.len; g.P = pf.P;
  g.st = pos.map(([x, y], i) => {
    const e = i === 0 ? { name: C.start.name, zeile: C.start.hier } : C.stationen[i - 1] || { name: "?", zeile: "" };
    const rad = d ? (i === 0 || i === 9 ? g.sr + 4 : g.sr) : (i === 0 ? g.sr - 2 : g.sr);
    const T = [];                                                         // Texte außerhalb des Kreises: { x, y (Grundlinie), z, wt, s, al, art }
    let num = null;                                                       // Nummer: breit über dem Punkt, hochkant im Kreis
    if (d) {
      if (i > 0) num = { x, y: y - 17, z: g.zn, wt: 600, s: String(i), al: "c", art: "num" };
      T.push({ x, y: y + 42, z: g.z, wt: 600, s: e.name, al: "c", art: "name", tr: -.005 });
      T.push({ x, y: y + 72, z: g.zh, wt: 400, s: e.zeile, al: "c", art: "zeile" });
    } else if (i === 0) {
      T.push({ x: x + rad + 10, y: y - 1.5, z: g.z, wt: 450, s: e.name, al: "l", art: "name", tr: -.01 });
      T.push({ x: x + rad + 10, y: y + 17, z: g.z, wt: 400, s: e.zeile, al: "l", art: "zeile" });
    } else {
      num = { x, y: y + .36 * g.zn, z: g.zn, wt: 600, s: String(i), al: "c", art: "num" };
      T.push({ x: x + rad + 8, y: y + .36 * g.z, z: g.z, wt: 450, s: e.name, al: "l", art: "name", tr: -.01 });
    }
    const alle = num && d ? [num, ...T] : T;
    for (const o of [...alle, ...(num && !d ? [num] : [])]) o.w = breite(o.s, o.z, o.wt, "inter", o.tr || 0);
    const box = o => { const x0 = o.al === "c" ? o.x - o.w / 2 : o.x; return { x0, x1: x0 + o.w, y0: o.y - CAP * o.z, y1: o.y + .22 * o.z }; };
    const bs = alle.map(box);
    const lb = { x0: Math.min(...bs.map(b => b.x0)), x1: Math.max(...bs.map(b => b.x1)), y0: Math.min(...bs.map(b => b.y0)), y1: Math.max(...bs.map(b => b.y1)) };
    const dm = i === 0 ? (d ? 12 : 8) : 3;
    const dot = { x0: x - rad - dm, x1: x + rad + dm, y0: y - rad - dm, y1: y + rad + dm };
    // Trefferfläche: Beschriftung und Punkt zusammen, mindestens mt × mt (hochkant: rechts nur wenig Rand, damit die Spalten sich nicht berühren)
    const mr = d ? 8 : 3, ml = d ? 8 : 5;
    let bx0 = Math.min(lb.x0, dot.x0) - ml, bx1 = Math.max(lb.x1, dot.x1) + mr, by0 = Math.min(lb.y0, dot.y0) - (d ? 8 : 2), by1 = Math.max(lb.y1, dot.y1) + (d ? 8 : 2);
    // hochkant: die Trefferfläche der rechten Spalte beginnt knapp links vom Kreis (1 px statt ml), damit sie die langen Namen der linken Spalte nicht überlappt; nur die unsichtbare Fläche, nicht das Bild
    if (!d && x === g.xB) bx0 = Math.max(bx0, dot.x0 - 1);
    if (bx1 - bx0 < g.mt) { const m = (bx0 + bx1) / 2; bx0 = m - g.mt / 2; bx1 = m + g.mt / 2; }
    if (by1 - by0 < g.mt) { const m = (by0 + by1) / 2; by0 = m - g.mt / 2; by1 = m + g.mt / 2; }
    const hit = { x: Math.max(0, bx0), y: Math.max(g.kopf, by0), w: 0, h: 0 }; hit.w = Math.min(W, bx1) - hit.x; hit.h = Math.min(H, by1) - hit.y;
    return { ...e, i, x, y, pl: entlang(g.P, x, y), rad, num, T, lb, dot, hit };
  });
  return g;
}
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Browserleiste und Kopfzeile (die Seite bleibt hier ruhig: feine Linien, viel Luft)
function chrome(g, els) {
  const { W, d } = g;
  // Browserleiste: drei kleine Punkte, Adresszeile mit der Adresse
  els.push({ t: "r", x: 0, y: 0, w: W, h: g.bar, f: LEISTE });
  els.push({ t: "r", x: 0, y: g.bar - 1, w: W, h: 1, f: RAND });
  const pz = d ? 19 : 15.5, pb = breite(C.adresse, pz, 400, "inter"), ph = d ? 26 : 20, pw = pb + (d ? 56 : 28), py = (g.bar - ph) / 2 - .5;
  for (let k = 0; k < 3; k++) els.push({ t: "k", x: (d ? 22 : 12) + k * (d ? 17 : 11), y: g.bar / 2 - .5, r: d ? 5 : 3.4, f: PUNKT });
  els.push({ t: "r", x: W / 2 - pw / 2, y: py, w: pw, h: ph, f: WEISS, s: RAND, sw: 1, r: ph / 2 });
  els.push(tx(W / 2, py + ph / 2 + .36 * pz, pz, 400, GRAU, C.adresse, { al: "c" }));
  // Kopfzeile: Wortmarke links, rechts die Seiten (Übersicht ist die aktive)
  els.push({ t: "r", x: 0, y: g.bar, w: W, h: g.kopf - g.bar, f: WEISS });
  els.push({ t: "r", x: 0, y: g.kopf - 1, w: W, h: 1, f: HAAR });
  const [l1, l2] = C.kopfLinks, lz = d ? 20 : 15.5, mx = d ? 48 : 18, lb = g.bar + (d ? 44 : 32);
  const w2 = breite(l2, lz, 400, "inter"), w1 = breite(l1, lz, 500, "inter"), x2 = W - mx - w2, x1 = x2 - (d ? 44 : 18) - w1;
  els.push(tx(x1, lb, lz, 500, TEXT, l1));
  els.push({ t: "r", x: x1, y: g.kopf - 3, w: w1, h: d ? 3 : 2.5, f: ROT });
  els.push(tx(x2, lb, lz, 400, GRAU, l2));
  // Beide Seiten der Kopfzeile sind Links (Trefferfläche: Wortbreite plus Rand, Höhe der Kopfzeile ohne die rote Unterstreichung); Übersicht führt zum Halt „karte“, Kontakt zur Szene Kontakt
  const px = d ? 14 : 8, hy = g.bar + 2, hh = g.kopf - g.bar - 4, Z = C.kopfZiele || [];
  const links = [[x1, w1, l1, Z[0]], [x2, w2, l2, Z[1]]].filter(q => q[3]).map(([x, w, s, z]) => ({ t: "a", x: x - px, y: hy, w: w + 2 * px, h: hh, href: z.href, scene: z.scene, label: `${s}, Seite in der Kopfzeile` }));
  if (d) {
    const vb = g.bar + 46, vw = breite(C.wortmarke.vor, 19, 600, "inter", .1), nx = mx + vw + 14;
    els.push(tx(mx, vb, 19, 600, TEXT, C.wortmarke.vor, { tr: .1 }));
    els.push(tx(nx, vb, 28, 600, TEXT, C.wortmarke.name, { tr: -.01 }));
    els.push({ t: "k", x: nx + breite(C.wortmarke.name, 28, 600, "inter", -.01) + 7, y: vb - 3, r: 4, f: ROT });
  } else {
    els.push(tx(mx, g.bar + 20, 15.5, 600, TEXT, C.wortmarke.vor, { tr: .1 }));
    els.push(tx(mx, g.bar + 44, 24, 600, TEXT, C.wortmarke.name, { tr: -.01 }));
    els.push({ t: "k", x: mx + breite(C.wortmarke.name, 24, 600, "inter", -.01) + 6, y: g.bar + 41, r: 3.5, f: ROT });
  }
  // Überschrift der Seite (Newsreader), breit mit dem Hinweis rechts auf derselben Grundlinie
  els.push(tx(mx, g.titelY, d ? 40 : 30, 400, TEXT, C.titel, { ff: "serif", tr: -.01 }));
  if (d) els.push(tx(W - mx, g.fuss, g.zf, 400, GRAU, C.hinweis, { al: "r" }));
  return links;
}

export function karteLayout(z, fmt = "d") {
  const g = geo(fmt), { W, H } = KART[fmt], els = [], lauf = cl(z.lauf || 0);
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS });
  const kopfLinks = chrome(g, els);
  // Linie: läuft vom Start bis Kontakt
  els.push({ t: "p", d: g.pfad, len: g.len, p: lauf, s: ROT, sw: g.sw });
  // Stationen: erscheinen, wenn die Linie sie erreicht (der Start steht von Anfang an)
  const strecke = lauf * g.len, ende = g.st.length - 1;
  for (const s of g.st) {
    const op = s.i === 0 || lauf >= 1 ? 1 : cl((strecke - s.pl + 8) / (g.d ? 50 : 36));
    if (op <= 0) continue;
    const o = op < 1 ? { o: op } : {};
    if (s.i === 0) {
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad + (g.d ? 11 : 8), f: ROT, o: .2 });
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad + (g.d ? 9 : 6), f: WEISS });
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad, f: ROT });
    } else if (s.i === ende) {
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad, f: ROT, ...o });
    } else {
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad, f: TEXT, ...o });
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad - g.rim, f: WEISS, ...o });
    }
    if (s.num) els.push(tx(s.num.x, s.num.y, s.num.z, s.num.wt, !g.d && s.i === ende ? WEISS : g.d ? GRAU : TEXT, s.num.s, { al: "c", ...o }));
    for (const t of s.T) els.push(tx(t.x, t.y, t.z, t.wt, t.art === "zeile" ? GRAU : TEXT, t.s, { al: t.al, tr: t.tr || 0, ...o }));
  }
  // Links zuletzt: liegen oben, nur im HTML (unsichtbare Trefferflächen); erst die Kopfzeile, dann die Stationen (Tabulatorfolge)
  els.push(...kopfLinks);
  for (const s of g.st.slice(1)) els.push({ t: "a", x: s.hit.x, y: s.hit.y, w: s.hit.w, h: s.hit.h, href: "#s=" + s.ziel, scene: s.ziel, label: `${s.name}${s.zeile ? ", " + s.zeile : ""}, Station ${s.i} von ${C.stationen.length}` });
  return els;
}

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs): Beschriftungen innerhalb der Fläche, ohne Berührung untereinander, mit fremden Stationen, mit der Linie und mit dem Hinweis;
// Trefferflächen groß genug und ohne Überlappung; Textgrößen für das Bild (Handy mindestens 15 px bei KART_SK.n, Breitbild bei KART_SK.d)
export function kartePruefen(fmt) {
  const g = geo(fmt), wo = `Karte ${g.d ? "quer" : "hochkant"}`, { W, H } = KART[fmt];
  const schnitt = (p, q, m = 0) => p.x0 < q.x1 + m && q.x0 < p.x1 + m && p.y0 < q.y1 + m && q.y0 < p.y1 + m;
  const sk = KART_SK[fmt], mind = 15 / sk;
  // Schriften aller Textelemente (Kopfzeile, Adresse, Überschrift ausgenommen: sie ist größer) gegen die Mindestschrift
  const kl = [];
  const els = karteLayout({ lauf: 1 }, fmt);
  for (const e of els) if (e.t === "x" && e.z < mind - .5) kl.push(`„${e.s}“ ${e.z} Entwurfs-px = ${(e.z * sk).toFixed(1)} px im Bild`);
  for (const k of [...new Set(kl)]) befund(wo, `Schrift zu klein: ${k} (nötig 15)`);
  const hinweis = g.d ? (() => { const b = breite(C.hinweis, g.zf, 400, "inter"); return { x0: W - 48 - b, x1: W - 48, y0: g.fuss - CAP * g.zf, y1: g.fuss + .22 * g.zf, b }; })() : null;
  if (hinweis && hinweis.b > W - 48 - 260) befund(wo, `Hinweiszeile ist zu breit neben der Überschrift (${Math.round(hinweis.b)} px)`);
  const rand = g.sw / 2 + 5, pts = g.P;
  const aufLinie = b => pts.some(([x, y]) => x > b.x0 - rand && x < b.x1 + rand && y > b.y0 - rand && y < b.y1 + rand);
  if (Math.min(...pts.map(p => p[0])) - g.sw / 2 < 4 || Math.max(...pts.map(p => p[0])) + g.sw / 2 > W - 4 || Math.max(...pts.map(p => p[1])) + g.sw / 2 > H - 4) befund(wo, "Die Linie ragt über den Rand");
  const tb = o => { const x0 = o.al === "c" ? o.x - o.w / 2 : o.x; return { x0, x1: x0 + o.w, y0: o.y - CAP * o.z, y1: o.y + .22 * o.z }; };
  g.st.forEach((s, i) => {
    const l = s.lb, nm = s.name;
    if (l.x0 < 8 || l.x1 > W - 8 || l.y0 < g.kopf + 4 || l.y1 > H) befund(wo, `Beschriftung „${nm}“ ragt über den Rand (x ${l.x0.toFixed(0)}…${l.x1.toFixed(0)}, y ${l.y0.toFixed(0)}…${l.y1.toFixed(0)})`);
    for (const t of g.st.slice(i + 1)) {
      if (schnitt(l, t.lb, g.d ? 10 : 6)) befund(wo, `Beschriftungen „${nm}“ und „${t.name}“ berühren sich`);
      if (schnitt(s.hit, t.hit)) befund(wo, `Trefferflächen „${nm}“ und „${t.name}“ überlappen`);
    }
    for (const t of g.st) if (t !== s && schnitt(l, t.dot, 4)) befund(wo, `Beschriftung „${nm}“ liegt auf der Station „${t.name}“`);
    for (const o of s.T) if (aufLinie(tb(o))) befund(wo, `Text „${o.s}“ (Station ${nm}) liegt auf der Linie`);
    if (s.num && g.d && aufLinie(tb(s.num))) befund(wo, `Nummer ${s.num.s} liegt auf der Linie`);
    if (hinweis && schnitt(l, hinweis, 5)) befund(wo, `Beschriftung „${nm}“ berührt die Hinweiszeile`);
    if (i > 0 && (s.hit.w < g.mt - .5 || s.hit.h < g.mt - .5)) befund(wo, `Trefferfläche „${nm}“ ist zu klein (${s.hit.w.toFixed(0)} × ${s.hit.h.toFixed(0)}, nötig ${g.mt.toFixed(0)})`);
    if (s.hit.x + s.hit.w > W + .5 || s.hit.y + s.hit.h > H + .5) befund(wo, `Trefferfläche „${nm}“ ragt über die Fläche`);
    // Beschriftung innerhalb der eigenen Trefferfläche
    if (i > 0 && (l.x0 < s.hit.x - .5 || l.x1 > s.hit.x + s.hit.w + .5 || l.y0 < s.hit.y - .5 || l.y1 > s.hit.y + s.hit.h + .5)) befund(wo, `Beschriftung „${nm}“ ragt aus ihrer Trefferfläche`);
  });
  // alle Links (Kopfzeile und Stationen): Tippfläche groß genug (Handy mindestens 44 px im Bild), innerhalb der Fläche, ohne Überlappung untereinander (Toleranz 3 Entwurfs-px: die Stationen der hochkanten Karte berühren sich im Abstand von 43,5 px)
  const al = els.filter(e => e.t === "a"), ak = al.map(e => ({ x0: e.x, x1: e.x + e.w, y0: e.y, y1: e.y + e.h }));
  al.forEach((e, i) => {
    if (e.w < g.mt - .5 || e.h < g.mt - .5) befund(wo, `Link „${e.label}“ ist zu klein (${e.w.toFixed(0)} × ${e.h.toFixed(0)}, nötig ${g.mt.toFixed(0)})`);
    if (e.x < -.5 || e.y < -.5 || e.x + e.w > W + .5 || e.y + e.h > H + .5) befund(wo, `Link „${e.label}“ ragt über die Fläche`);
    for (let j = i + 1; j < al.length; j++) if (schnitt(ak[i], ak[j], -3)) befund(wo, `Links „${e.label}“ und „${al[j].label}“ überlappen`);
  });
  if (al.length !== C.stationen.length + (C.kopfZiele || []).length) befund(wo, `${al.length} Links, erwartet ${C.stationen.length + (C.kopfZiele || []).length}`);
  karteLayout({ lauf: 0 }, fmt); karteLayout({ lauf: .5 }, fmt); karteLayout({ lauf: 1 }, fmt);
}

// Stationen für Prüfungen: Name, Ziel (Anker), Mitte der Trefferfläche in Entwurfskoordinaten
export function karteStationen(fmt = "d") { return geo(fmt).st.slice(1).map(s => ({ name: s.name, ziel: s.ziel, x: s.hit.x + s.hit.w / 2, y: s.hit.y + s.hit.h / 2, w: s.hit.w, h: s.hit.h })); }
