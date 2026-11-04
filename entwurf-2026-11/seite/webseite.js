// Website auf dem Monitor: Inhalt für bildschirm.js (Elementliste in Entwurfs-px). Alle Texte stehen in inhalt/eroeffnung.js (WEBSEITE), hier nur Layout: Umbrüche, Höhen und Breiten
// ergeben sich aus den Texten; passt etwas nicht, meldet inhalt/befund.js einen Befund (Konsole, werkzeug/inhalt-pruefen.mjs), nichts wird still abgeschnitten.
// Beide Formate zeigen eine Desktopseite mit Kopfzeile (Wortmarke, Menü, Knopf), Hero (Kernsatz und Knopf links, Portrait rechts) und drei Karten nebeneinander; die Kopfzeile bleibt stehen, der Inhalt scrollt.
// Format "d" (quer): 1000 × 625. Format "n" (hochkant, 640 × 400, gleiche Fläche im Modell, kleinere Entwurfsfläche = größere Schrift im Bild): Desktopfassung mit großer Schrift (≥ 30 Entwurfs-px,
// das sind am Handy mindestens 15 px) und weniger Text: weniger Menüpunkte, kein Kopfknopf, keine Ortszeile, am Portrait nur die Zeile, Karten nur mit Titel (siehe `hochkant` in inhalt/eroeffnung.js).
// Zustand z = { scroll: px, hover: null|"menu:<Punkt>"|"knopf"|"knopf:kopf"|"karte:0".."karte:2", cur: { x, y, o, klick } }.
import { breite, umbrechen } from "./bildschirm.js";
import { WEBSEITE as C } from "./inhalt/eroeffnung.js";
import { befund } from "./inhalt/befund.js";

export const WEB = { d: { W: 1000, H: 625 }, n: { W: 640, H: 400 } };
const TEXT = "#1a1a18", MENUCOL = "#4a4a46", GRAU = "#66645e", LINIE = "#e2e1da", AKZ = "#a83a3a", AKZ2 = "#8c2d2d", WEISS = "#ffffff", BAND = "#f5f4ee";
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const CAP = .73;                                              // Versalhöhe Inter: Text in der Mitte einer Höhe setzen

// Maße und Positionen beider Formate (Inhaltskoordinaten: Bildschirmkoordinaten bei scroll 0)
function geo(fmt) {
  const d = fmt === "d", { W, H } = WEB[fmt], wo = `Website ${d ? "quer" : "hochkant"}`, hk = C.hochkant, g = { fmt, W, H, d, wo };
  const menu = d ? C.menu : hk.menu, kopfknopf = d ? C.kopfknopf : null;
  const passt = (s, z, wt, b, was, tr = 0) => { if (breite(s, z, wt, "inter", tr) > b + .5) befund(wo, `${was} „${s}“ ist breiter als der Platz (${Math.round(b)} px)`); };
  if (d) {
    g.kopf = 84; g.mz = 17; g.mw = 400; g.kz = 38; g.klh = 48; g.rx = 40;
    g.wm = { x: 58, name: C.wortmarke.name, vor: C.wortmarke.vor };
    g.kk = kopfknopf ? (() => { const kw = breite(kopfknopf, 17, 600, "inter") + 48; return { x: W - 40 - kw, y: 22, w: kw, h: 44, s: kopfknopf }; })() : null;
    let x = 250; g.menu = menu.map(s => { const w = breite(s, g.mz, 400, "inter"), m = { s, x, w, y: 50 }; x += w + 32; return m; });
    const grenze = (g.kk ? g.kk.x : W - 40) - 24, ende = g.menu.length ? g.menu[g.menu.length - 1].x + g.menu[g.menu.length - 1].w : 250;
    if (ende > grenze) befund(wo, `Menü reicht bis x ${Math.round(ende)}, die Kopfzeile lässt nur bis ${Math.round(grenze)} (zu viele oder zu lange Menüpunkte)`);
    // Hero
    g.ort = { x: 78, y: 141, dx: 64, dy: 136, s: C.ort.toUpperCase() };
    g.kernX = 60; g.kernY = 200; g.kernB = 520;
    g.pk = { x: 660, y: 126, w: 280, h: 400, ih: 290, ix: 16 };
    g.knZ = 18; g.knH = 54; g.knPad = 60;
  } else {
    g.kopf = 64; g.mz = 30; g.mw = 400; g.kz = 30; g.klh = 37; g.rx = 24;
    g.wm = { x: 24, name: C.wortmarke.name, vor: null };
    g.kk = null;
    let x = W - 24; g.menu = menu.slice().reverse().map(s => { const w = breite(s, g.mz, 400, "inter"), m = { s, x: x - w, w, y: 43 }; x -= w + 36; return m; }).reverse();
    const wmEnde = g.wm.x + breite(C.wortmarke.name, 30, 600, "inter", -.01) + 20;
    if (g.menu.length && g.menu[0].x < wmEnde + 24) befund(wo, `Menü (ab x ${Math.round(g.menu[0].x)}) stößt an die Wortmarke (bis x ${Math.round(wmEnde)})`);
    g.ort = null;
    g.kernX = 24; g.kernY = g.kopf + 46; g.kernB = 324;
    g.pk = { x: 372, y: g.kopf + 20, w: 244, h: 0, ih: 160, ix: 12 };
    g.knZ = 30; g.knH = 52; g.knPad = 24;
  }
  g.kern = umbrechen(C.kern, g.kz, 600, "inter", g.kernB, -.02);
  g.kern.forEach(s => passt(s, g.kz, 600, g.kernB, "Kernsatz", -.02));
  const lb = g.kernY + (g.kern.length - 1) * g.klh, kbw = breite(C.knopf, g.knZ, 600, "inter") + 2 * g.knPad;
  g.kn = { x: g.kernX, y: lb + (d ? 38 : 26), w: kbw, h: g.knH };
  // Portrait
  const p = g.pk, zeileZ = d ? 16 : 30, zeileFF = d ? "mono" : "inter";
  if (d) {
    g.pName = { y: p.y + p.ix + p.ih + 34 }; g.pZeile = { y: p.y + p.ix + p.ih + 62 };
  } else {
    g.pName = null; g.pZeile = { y: p.y + p.ix + p.ih + 40 }; p.h = p.ix + p.ih + 56;
  }
  g.pZ = { z: zeileZ, ff: zeileFF, s: C.portrait.zeile };
  if (breite(C.portrait.zeile, zeileZ, d ? 400 : 400, zeileFF, d ? .02 : 0) > p.w - 2 * p.ix) befund(wo, `Portraitzeile „${C.portrait.zeile}“ ist breiter als die Karte`);
  if (d && breite(C.portrait.name, 20, 600, "inter") > p.w - 2 * p.ix) befund(wo, `Portraitname „${C.portrait.name}“ ist breiter als die Karte`);
  // erste Bildschirmhöhe: Kernsatz und Knopf müssen ohne Scrollen sichtbar sein und dürfen das Portrait nicht berühren
  g.heroEnde = Math.max(g.kn.y + g.kn.h, p.y + p.h);
  if (g.kn.y + g.kn.h > H - (d ? 45 : 8)) befund(wo, `Kernsatz (${g.kern.length} Zeilen) und Knopf enden bei y ${Math.round(g.kn.y + g.kn.h)}, die erste Bildschirmhöhe reicht bis ${H}`);
  if (g.kn.x + g.kn.w > p.x - 4 && g.kn.y < p.y + p.h + 4 && g.kn.y + g.kn.h > p.y) befund(wo, `Knopf „${C.knopf}“ stößt an das Portrait`);
  g.band = d ? 600 : Math.max(H, g.kn.y + g.kn.h + 26);
  // Karten
  if (d) {
    const kz = 21, kl = 28, pad = 20, tz = 26, bw = 272, n = C.karten.length;
    g.ks = { z: kz, lh: kl, pad, tz, ty: 68, ly: 26 };
    g.kText = C.karten.map(k => umbrechen(k.text, kz, 400, "inter", bw - 2 * pad, -.01));
    C.karten.forEach((k, i) => { passt(k.titel, tz, 600, bw - 2 * pad, "Kartentitel", 0); g.kText[i].forEach(s => passt(s, kz, 400, bw - 2 * pad, "Kartentext", -.01)); });
    const kh = Math.max(...g.kText.map(l => 104 + (l.length - 1) * kl + 28));
    g.karten = C.karten.map((k, i) => ({ x: 60 + i * ((W - 120 - bw) / Math.max(1, n - 1)), y: g.band + 50, w: bw, h: kh }));
    g.ende = g.band + 50 + kh + 50;
  } else {
    const tz = 30, n = C.karten.length, gap = 12, links = 24, rechts = W - 24;
    g.ks = { tz };
    const ws = C.karten.map(k => breite(k.titel, tz, 600, "inter"));
    let pad = 14; const frei = () => rechts - links - (n - 1) * gap - ws.reduce((a, b) => a + b, 0) - 2 * pad * n;
    if (frei() < 0) pad = 8;
    if (frei() < 0) befund(wo, `die Kartentitel ${C.karten.map(k => `„${k.titel}“`).join(", ")} passen nicht nebeneinander (fehlen ${Math.ceil(-frei())} px)`);
    const extra = Math.max(0, frei()) / n; let x = links;
    g.karten = C.karten.map((k, i) => { const w = ws[i] + 2 * pad + extra, q = { x, y: g.band + 24, w, h: 64 }; x += w + gap; return q; });
    g.ende = g.band + 24 + 64 + 36;
  }
  g.scrollMax = Math.max(0, g.ende - H);
  return g;
}

function knopf(els, r, s, z, hover, o = {}) {
  els.push({ t: "r", x: r.x, y: r.y, w: r.w, h: r.h, f: hover ? AKZ2 : AKZ, r: 8 });
  els.push(tx(r.x + r.w / 2, r.y + r.h / 2 + z * CAP / 2, z, 600, WEISS, s, { al: "c", ...o }));
}

export function webseiteLayout(z, fmt = "d") {
  const g = geo(fmt), d = g.d, els = [], hv = z.hover || "", { W, H } = g;
  const sc = Math.max(0, Math.min(g.scrollMax, z.scroll || 0)), kids = [], p = g.pk;
  // Seitenhintergrund und Inhalt (scrollt)
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS });
  // Hero
  if (g.ort) {
    kids.push({ t: "k", x: g.ort.dx, y: g.ort.dy, r: 4, f: AKZ });
    kids.push(tx(g.ort.x, g.ort.y, 16, 400, GRAU, g.ort.s, { ff: "mono", tr: .12 }));
  }
  g.kern.forEach((s, i) => kids.push(tx(g.kernX, g.kernY + i * g.klh, g.kz, 600, TEXT, s, { tr: -.02 })));
  knopf(kids, g.kn, C.knopf, g.knZ, hv === "knopf");
  // Porträtkarte
  kids.push({ t: "r", x: p.x, y: p.y, w: p.w, h: p.h, f: WEISS, s: LINIE, sw: 1, r: d ? 14 : 12 });
  kids.push({ t: "i", x: p.x + p.ix, y: p.y + p.ix, w: p.w - 2 * p.ix, h: p.ih, r: 8, src: "bilder/portrait.webp" });
  if (g.pName) kids.push(tx(p.x + p.ix, g.pName.y, 20, 600, TEXT, C.portrait.name));
  kids.push(d ? tx(p.x + p.ix, g.pZeile.y, 16, 400, GRAU, g.pZ.s, { ff: "mono", tr: .02 }) : tx(p.x + p.ix, g.pZeile.y, g.pZ.z, 400, GRAU, g.pZ.s));
  // Band mit drei Karten
  kids.push({ t: "r", x: 0, y: g.band, w: W, h: g.ende - g.band, f: BAND });
  kids.push({ t: "r", x: 0, y: g.band, w: W, h: 1, f: LINIE });
  g.karten.forEach((k, i) => {
    const on = hv === "karte:" + i, c = C.karten[i];
    kids.push({ t: "r", x: k.x, y: k.y, w: k.w, h: k.h, f: WEISS, s: on ? AKZ : LINIE, sw: on ? 2 : 1, r: 10 });
    if (d) {
      const s = g.ks;
      kids.push({ t: "r", x: k.x + s.pad, y: k.y + s.ly, w: 28, h: 3, f: AKZ });
      kids.push(tx(k.x + s.pad, k.y + s.ty, s.tz, 600, TEXT, c.titel));
      g.kText[i].forEach((l, j) => kids.push(tx(k.x + s.pad, k.y + 104 + j * s.lh, s.z, 400, TEXT, l, { tr: -.01 })));
    } else {
      kids.push({ t: "r", x: k.x + 14, y: k.y + 12, w: 28, h: 3, f: AKZ });
      kids.push(tx(k.x + k.w / 2, k.y + 47, g.ks.tz, 600, TEXT, c.titel, { al: "c" }));
    }
  });
  els.push({ t: "g", x: 0, y: 0, w: W, h: H, dy: sc, kids });
  // Kopfzeile (bleibt stehen)
  els.push({ t: "r", x: 0, y: 0, w: W, h: g.kopf, f: WEISS });
  els.push({ t: "r", x: 0, y: g.kopf - 1, w: W, h: 1, f: LINIE });
  if (d) {
    els.push({ t: "r", x: 40, y: 22, w: 6, h: 40, f: AKZ, r: 3 });
    els.push(tx(58, 34, 16, 600, TEXT, g.wm.vor, { tr: .1 }));
    els.push(tx(58, 64, 30, 600, TEXT, g.wm.name, { tr: -.01 }));
    els.push({ t: "k", x: 58 + breite(g.wm.name, 30, 600, "inter", -.01) + 8, y: 61, r: 4.5, f: AKZ });
  } else {
    els.push(tx(24, 43, 30, 600, TEXT, g.wm.name, { tr: -.01 }));
    els.push({ t: "k", x: 24 + breite(g.wm.name, 30, 600, "inter", -.01) + 8, y: 40, r: 4.5, f: AKZ });
  }
  g.menu.forEach(m => {
    const on = hv === "menu:" + m.s;
    els.push(tx(m.x, m.y, g.mz, 400, on ? TEXT : MENUCOL, m.s));
    if (on) els.push({ t: "r", x: m.x, y: m.y + (d ? 6 : 8), w: m.w, h: d ? 2 : 3, f: TEXT });
  });
  if (g.kk) knopf(els, g.kk, g.kk.s, 17, hv === "knopf:kopf");
  if (z.cur && z.cur.o > 0) els.push({ t: "cur", x: z.cur.x, y: z.cur.y, o: z.cur.o, klick: z.cur.klick || 0 });
  return els;
}

// Ziele: menu (Mitte des ersten Menüpunkts), knopf (Mitte des Knopfes im Hero bei scroll 0), karte (Zeigerziel in der Karte, Inhaltskoordinaten),
// scrollMax und rand(seite, anteil) für Punkte am Rand der Anzeige; menuName = Name des ersten Punkts für z.hover
export function webseiteZiele(fmt = "d") {
  const g = geo(fmt), { W, H } = WEB[fmt], m0 = g.menu[0];
  return {
    menu: { x: m0.x + m0.w / 2, y: m0.y - g.mz * .3 }, menuName: m0.s, knopf: { x: g.kn.x + g.kn.w / 2, y: g.kn.y + g.kn.h / 2 },
    karte: g.karten.map(k => ({ x: k.x + k.w * .72, y: k.y + k.h * .8 })),      // Zeiger im unteren Teil der Karte, damit er den Titel nicht verdeckt
    scrollMax: g.scrollMax,
    rand: (seite, a) => seite === "unten" ? { x: a * W, y: H } : seite === "links" ? { x: 0, y: a * H } : { x: W, y: a * H }
  };
}

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs): rechnet Maße und Layout in beiden Zuständen (oben, ganz unten) durch und löst damit die Befunde aus
export function webseitePruefen(fmt) {
  const g = geo(fmt); webseiteLayout({ scroll: 0, hover: null }, fmt); webseiteLayout({ scroll: g.scrollMax, hover: "karte:1" }, fmt);
}
