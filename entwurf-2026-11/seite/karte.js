// Karte auf dem Monitor: Inhalt für bildschirm.js (Elementliste in Entwurfs-px). Texte stehen in inhalt/eroeffnung.js (KARTE, ALT), hier nur Layout.
// Der Bildschirm zeigt die bisherige jan-erik-andersen.de im Browser (10.11.2026, Erik: „so als gäbe es in meiner alten Webseite das neue Menü“): oben eine schmale Browserleiste mit der Adresse, darunter die
// Kopfzeile der bisherigen Website in deren Gestalt (css/header.css: Wortmarke „● JAN-ERIK ANDERSEN“ in Serifen-Versalien mit Laufweite, Nachname im Akzentrot; Hauptmenü in Inter-Versalien, Laufweite .05 em),
// dann die Überschrift „Übersicht“ in der Serife und der Linienplan (U-Bahn-Stil) als Seiteninhalt. Farben sind die der bisherigen Website (css/tokens.css): Tinte #1A1A18, Zweittext #4A4A46, Hellgrau #86857D,
// Akzent #A83A3A, Rahmen #E2E1DA. Rot ist der einzige Akzent: Punkt der Marke, Linie, Start, Endstation. Die Menüpunkte sind Links auf die Seiten der bisherigen Website (index.html öffnet sie im Blatt
// „Bisherige Website“). Keine eigene Kopfzeile dieser Seite mehr im Bildschirm (Review B20: „Übersicht/Kontakt“ doppelt, fremde Wortmarke).
// Stationen: Start (Eröffnung, „Sie sind hier“), neun Stationen, die letzte (Kontakt) ist die Endstation. Nur achsparallele Geraden und Viertelkreise, keine Diagonalen.
//
// Format "d" (quer): 1000 × 625, ein Desktop-Fenster. Die Linie läuft in zwei Reihen mit einer runden Wende rechts: Reihe 1 nach rechts (Start, 1 bis 4), Wende, Reihe 2 nach links (5 bis 8) und endet bei
// Kontakt (9) genau unter dem Start: die Seite endet in der Schleife am Anfang. Station = weißer Kreis mit Tintenrand, darüber die Nummer, darunter Name (kräftig) und die gedämpfte zweite Zeile, bei Bedarf in
// zwei, höchstens drei Zeilen umbrochen (die zweiten Zeilen der Abnahme sind bis zu 36 Zeichen lang; drei Reihen zu drei Stationen gaben ihnen keinen Platz). Start und Ende sind rote Punkte, der Start trägt den dünnen Ring
// „Sie sind hier“.
// Format "n" (Handy, 320 × 370, eigene Gestaltung): der Monitor steht hochkant (Seitenverhältnis wie die Entwurfsfläche), die Seite ist ein schmales Browserfenster: Kopfzeile wie die bisherige Website am Handy
// (Marke links, Menüknopf rechts; der Knopf öffnet die bisherige Website im Blatt). Die Linie läuft als U in zwei Spalten: links abwärts (Start, 1 bis 4), unten rund herum, rechts aufwärts (5 bis 9, Kontakt
// oben rechts). Die Nummer steht im Kreis der Station, der Name rechts daneben (feine Schrift, keine zweite Zeile, kein Hinweis).
// Die Stationen sind Links (Typ "a" in bildschirm.js): Trefferfläche hochkant 44 px hoch im Bild.
// Zustand z = { lauf: 0 … 1 }: Fortschritt der roten Linie vom Start bis Kontakt; eine Station erscheint, wenn die Linie sie erreicht.
import { breite, umbrechen } from "./bildschirm.js";
import { KARTE as C, ALT, WEBSITE } from "./inhalt/eroeffnung.js";
import { befund } from "./inhalt/befund.js";

export const KART = { d: { W: 1000, H: 625 }, n: { W: 320, H: 370 } };
// Skalierung Entwurfs-px → Bildschirmpixel, mit der die Mindestschrift (15 px) gerechnet wird: Breitbild bei 1440 × 900 gemessen, hochkant bei 390 × 844 (Anzeige rund 350 px breit; gemessene kleinste Schrift 0,98 Bild-px je Entwurfs-px, werkzeug/haltepunkte-pruefen.mjs)
export const KART_SK = { d: .8, n: .98 };
const TEXT = "#1a1a18", TEXT2 = "#4a4a46", GRAU = "#86857d", ROT = "#a83a3a", WEISS = "#ffffff", LEISTE = "#f5f4ee", RAND = "#e2e1da", HAAR = "#e2e1da", PUNKT = "#cdcbc1";
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const CAP = .73;                                                // Versalhöhe Inter
const VERS = s => s.toLocaleUpperCase("de-DE");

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
  // d: bar Browserleiste, kopf Unterkante der Kopfzeile (72 hoch wie die bisherige Website), mx Seitenrand, R1/R2 Reihen, r Radius der Wende, x0 Start und Ende, xs Stationen 1 bis 4,
  //    z Name, zh zweite Zeile (Zeilenabstand lhh, Umbruch bei lb), zn Nummer, mt kleinste Trefferfläche, fuss Grundlinie des Hinweises (= Überschrift), zf Schrift des Hinweises
  const g = d
    ? { fmt, W, H, d, bar: 40, kopf: 112, mx: 40, titelY: 186, R1: 282, r: 92, x0: 140, xs: [320, 500, 680, 860], extR: 36, sw: 4.5, sr: 10, rim: 3.5, z: 19, zh: 19, lhh: 23, lb: 168, zn: 19, mt: 56, fuss: 186, zf: 19 }
    : { fmt, W, H, d, bar: 26, kopf: 78, mx: 18, titelY: 114, xA: 27, xB: 167, y0: 158, pitch: 43.5, q: 14, sw: 4, sr: 12, rim: 2.4, z: 15.5, zn: 15.5, mt: 44 / KART_SK.n, zh: 0, zf: 0 };
  let pf, pos;
  if (d) {
    const { R1, r, xs, x0, extR } = g, p = pfadBauen(x0, R1);
    g.R2 = R1 + 2 * r; g.xR = xs[xs.length - 1] + extR;
    p.gerade(g.xR, R1); p.bogen(g.xR, R1 + r, r, -90, 90); p.gerade(x0, g.R2);
    pf = p.fertig();
    // Stationen 0 (Start) bis 9 in Leserichtung; 9 (Kontakt, Endstation) unter dem Start
    pos = [[x0, R1], ...xs.map(x => [x, R1]), ...[...xs].reverse().map(x => [x, g.R2]), [x0, g.R2]];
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
      T.push({ x, y: y + 40, z: g.z, wt: 600, s: e.name, al: "c", art: "name", tr: -.005 });
      // zweite Zeile: bei Bedarf zwei, höchstens drei Zeilen (Umbruch an Leerzeichen bei lb Entwurfs-px; die Spalten stehen 180 auseinander, breiter geht nicht ohne Berührung; drei Zeilen enden bei y + 110, die nächste Reihe beginnt 2r = 184 tiefer)
      const zl = umbrechen(e.zeile, g.zh, 400, "inter", g.lb);
      if (zl.length > 3) befund(wo, `Zweite Zeile „${e.zeile}“ braucht ${zl.length} Zeilen (erlaubt 3)`);
      zl.forEach((s, k) => T.push({ x, y: y + 64 + k * g.lhh, z: g.zh, wt: 400, s, al: "c", art: "zeile" }));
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
    const mr = d ? 6 : 3, ml = d ? 6 : 5;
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

// Kopfzeile der bisherigen Website: Maße je Format (für Layout und Prüfung). d: Marke links (Punkt, Vorname, Nachname), Hauptmenü rechts; n: Marke und Menüknopf (drei Striche)
// Schriftgrößen (Entwurfs-px, im Bild mindestens 15 px): Marke 19 (bisherige Website 15 CSS-px bei 12,5 fürs Menü), Menü 18,75 = Mindestmaß; der Abstand der Menüpunkte richtet sich nach dem Platz (16 bis 30)
function kopfMasse(g) {
  const { W, d, mx } = g, zm = d ? 19 : 15.5, trm = .1, zn = d ? 18.75 : 0, trn = .05, lh = g.kopf - g.bar, ym = g.bar + lh / 2 + .36 * zm;
  const vor = VERS(ALT.wortmarke.vor), name = VERS(ALT.wortmarke.name), wv = breite(vor, zm, 700, "serif", trm), wn = breite(name, zm, 700, "serif", trm);
  const pr = zm * .34, px = mx + pr, tx0 = px + pr + zm * .5, nx = tx0 + wv + zm * .3;
  const marke = { zm, trm, ym, pr, px, py: ym - zm * .33, vor, name, tx0, nx, x1: nx + wn };
  if (!d) return { marke, menue: [], knopf: { x: W - mx - 22, y: g.bar + lh / 2, w: 22 } };
  const items = ALT.menue.map(m => ({ ...m, s0: m.s, s: VERS(m.s), w: breite(VERS(m.s), zn, 500, "inter", trn) })), sum = items.reduce((a, m) => a + m.w, 0);
  const gap = Math.min(30, Math.max(16, (W - mx - (marke.x1 + 36) - sum) / Math.max(1, items.length - 1)));
  let x = W - mx; const menue = [];
  for (const m of [...items].reverse()) { x -= m.w; menue.unshift({ ...m, x, zn, trn, y: g.bar + lh / 2 + .36 * zn }); x -= gap; }
  return { marke, menue, zn, gap };
}

// Browserleiste und Kopfzeile (die Seite bleibt hier ruhig: feine Linien, viel Luft); liefert die Links der Kopfzeile
function chrome(g, els) {
  const { W, d, mx } = g;
  // Browserleiste: drei kleine Punkte, Adresszeile mit der Adresse
  els.push({ t: "r", x: 0, y: 0, w: W, h: g.bar, f: LEISTE });
  els.push({ t: "r", x: 0, y: g.bar - 1, w: W, h: 1, f: RAND });
  const pz = d ? 19 : 15.5, pb = breite(C.adresse, pz, 400, "inter"), ph = d ? 26 : 20, pw = pb + (d ? 56 : 28), py = (g.bar - ph) / 2 - .5;
  for (let k = 0; k < 3; k++) els.push({ t: "k", x: (d ? 22 : 12) + k * (d ? 17 : 11), y: g.bar / 2 - .5, r: d ? 5 : 3.4, f: PUNKT });
  els.push({ t: "r", x: W / 2 - pw / 2, y: py, w: pw, h: ph, f: WEISS, s: RAND, sw: 1, r: ph / 2 });
  els.push(tx(W / 2, py + ph / 2 + .36 * pz, pz, 400, TEXT2, C.adresse, { al: "c" }));
  // Kopfzeile der bisherigen Website: weiße Zeile mit Haarlinie, Marke links
  els.push({ t: "r", x: 0, y: g.bar, w: W, h: g.kopf - g.bar, f: WEISS });
  els.push({ t: "r", x: 0, y: g.kopf - 1, w: W, h: 1, f: HAAR });
  const K = kopfMasse(g), M = K.marke;
  els.push({ t: "k", x: M.px, y: M.py, r: M.pr, f: ROT });
  els.push(tx(M.tx0, M.ym, M.zm, 700, TEXT, M.vor, { ff: "serif", tr: M.trm }));
  els.push(tx(M.nx, M.ym, M.zm, 700, ROT, M.name, { ff: "serif", tr: M.trm }));
  const links = [];
  if (d) {
    // Hauptmenü rechts: Inter-Versalien, Laufweite .05 em, Zweittextfarbe; jeder Punkt ein Link auf die Seite der bisherigen Website (Trefferfläche: Wort plus Rand, Höhe der Kopfzeile ohne die Haarlinie)
    const hy = g.bar + 8, hh = g.kopf - g.bar - 16, px = 12;
    for (const m of K.menue) {
      els.push(tx(m.x, m.y, m.zn, 500, TEXT2, m.s, { tr: m.trn }));
      links.push({ t: "a", x: m.x - px, y: hy, w: m.w + 2 * px, h: hh, href: ALT.basis + m.pfad, label: `${m.s0}, Seite der bisherigen Website` });
    }
  } else {
    // Menüknopf wie am Handy der bisherigen Website: drei Striche in einem feinen Rahmen; der Knopf öffnet die bisherige Website im Blatt
    const k = K.knopf, b = 36, x0 = k.x - 7, y0 = k.y - b / 2;
    els.push({ t: "r", x: x0, y: y0, w: b, h: b, f: WEISS, s: PUNKT, sw: 1, r: 7 });
    for (let i = 0; i < 3; i++) els.push({ t: "r", x: x0 + 8, y: y0 + 11 + i * 6.5, w: b - 16, h: 1.8, f: TEXT, r: 1 });
    const mt = g.mt, cx = x0 + b / 2, cy = y0 + b / 2;
    links.push({ t: "a", x: Math.min(W - mt, cx - mt / 2), y: cy - mt / 2, w: mt, h: mt, href: ALT.basis, label: ALT.knopf });
  }
  // Überschrift der Seite (Serife wie die Überschriften der bisherigen Website), breit mit dem Hinweis rechts auf derselben Grundlinie
  els.push(tx(mx, g.titelY, d ? 46 : 30, 400, TEXT, C.titel, { ff: "serif", tr: -.01 }));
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
      els.push({ t: "k", x: s.x, y: s.y, r: s.rad + (g.d ? 11 : 8), f: ROT, o: .18 });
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

// Testfassung statt der Karte (window.EROEFFNUNG_WEBSITE, schirme.js): die bisherige Website selbst. Unten das Bildschirmfoto ihrer Startseite (Textur unterwegs, im HTML darunter als Rückfall), darüber der Rahmen
// (Typ „w“ in bildschirm.js: iframe in Seitengröße WEBSITE[fmt].bw × bh, auf die Fläche W × H skaliert; erst nach einem Klick bedienbar). Keine Texte, keine Stationen, keine Links der Karte.
export function websiteLayout(z, fmt = "d") {
  const { W, H } = KART[fmt], S = WEBSITE[fmt];
  return [
    { t: "i", x: 0, y: 0, w: W, h: H, src: S.foto },
    { t: "w", x: 0, y: 0, w: W, h: H, src: WEBSITE.start, bw: S.bw, bh: S.bh, label: WEBSITE.titel }
  ];
}

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs): Beschriftungen innerhalb der Fläche, ohne Berührung untereinander, mit fremden Stationen, mit der Linie und mit dem Hinweis;
// Trefferflächen groß genug und ohne Überlappung; Textgrößen für das Bild (Handy mindestens 15 px bei KART_SK.n, Breitbild bei KART_SK.d); Kopfzeile: Marke und Menü passen nebeneinander
export function kartePruefen(fmt) {
  const g = geo(fmt), wo = `Karte ${g.d ? "quer" : "hochkant"}`, { W, H } = KART[fmt];
  const schnitt = (p, q, m = 0) => p.x0 < q.x1 + m && q.x0 < p.x1 + m && p.y0 < q.y1 + m && q.y0 < p.y1 + m;
  const sk = KART_SK[fmt], mind = 15 / sk;
  // Schriften aller Textelemente (Überschrift ausgenommen: sie ist größer) gegen die Mindestschrift
  const kl = [];
  const els = karteLayout({ lauf: 1 }, fmt);
  for (const e of els) if (e.t === "x" && e.z < mind - .5) kl.push(`„${e.s}“ ${e.z} Entwurfs-px = ${(e.z * sk).toFixed(1)} px im Bild`);
  for (const k of [...new Set(kl)]) befund(wo, `Schrift zu klein: ${k} (nötig 15)`);
  // Kopfzeile: Marke und Menü (bzw. Knopf) dürfen sich nicht berühren
  const K = kopfMasse(g), rechts = g.d ? (K.menue[0] ? K.menue[0].x : W) : K.knopf.x - 7;
  if (K.marke.x1 + (g.d ? 36 : 12) > rechts + .5) befund(wo, `Kopfzeile: Marke (bis x ${K.marke.x1.toFixed(0)}) und Menü (ab x ${rechts.toFixed(0)}) stoßen zusammen`);
  if (g.d && K.gap < 16.5) befund(wo, `Kopfzeile: Menüpunkte zu eng (Abstand ${K.gap.toFixed(1)} px)`);
  const hinweis = g.d ? (() => { const b = breite(C.hinweis, g.zf, 400, "inter"); return { x0: W - g.mx - b, x1: W - g.mx, y0: g.fuss - CAP * g.zf, y1: g.fuss + .22 * g.zf, b }; })() : null;
  if (hinweis && hinweis.x0 < g.mx + breite(C.titel, 46, 400, "serif", -.01) + 40) befund(wo, `Hinweiszeile ist zu breit neben der Überschrift (${Math.round(hinweis.b)} px)`);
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
  const erwartet = C.stationen.length + (g.d ? ALT.menue.length : 1);
  if (al.length !== erwartet) befund(wo, `${al.length} Links, erwartet ${erwartet}`);
  karteLayout({ lauf: 0 }, fmt); karteLayout({ lauf: .5 }, fmt); karteLayout({ lauf: 1 }, fmt);
}

// Stationen für Prüfungen: Name, Ziel (Anker), Mitte der Trefferfläche in Entwurfskoordinaten
export function karteStationen(fmt = "d") { return geo(fmt).st.slice(1).map(s => ({ name: s.name, ziel: s.ziel, x: s.hit.x + s.hit.w / 2, y: s.hit.y + s.hit.h / 2, w: s.hit.w, h: s.hit.h })); }
