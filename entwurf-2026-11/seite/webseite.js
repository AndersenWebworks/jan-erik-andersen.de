// Website auf dem Monitor: Inhalt für bildschirm.js (Elementliste in Entwurfs-px), Texte und Farben aus mockup.js (Mock der normalen Website).
// Beide Formate zeigen 1000 × 625 (16:10). Format "d": Desktop-Seite über die volle Breite, Kopfzeile bleibt stehen, Inhalt scrollt (Scrollweg 350).
// Format "n": grauer Hintergrund und mittig ein Mobil-Fenster 400 breit (x 300–700) mit der Mobil-Fassung; scrollt innerhalb des Fensters.
// Zustand z = { scroll: px, hover: null|"menu:Leistungen"|"menu:Projekte"|…|"knopf"|"knopf:kopf"|"karte:0".."karte:2", cur: { x, y, o, klick } }.
import { TEXTE } from "./mockup.js";
import { breite, umbrechen } from "./bildschirm.js";

export const WEB = { d: { W: 1000, H: 625 }, n: { W: 1000, H: 625 } };
const TEXT = "#1a1a18", MENUCOL = "#4a4a46", GRAU = "#66645e", LINIE = "#e2e1da", AKZ = "#a83a3a", AKZ2 = "#8c2d2d", WEISS = "#ffffff", BAND = "#f5f4ee", AUSSEN = "#e9e9e6";
const MENU = ["Leistungen", "Projekte", "Preise", "FAQ", "Über mich", "Kontakt"];
const SAETZE = [TEXTE.satz1, TEXTE.satz2, TEXTE.satz3];
const ORT = TEXTE.ort.toUpperCase();
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const CAP = .73;                                              // Versalhöhe Inter: Text in der Mitte einer Höhe setzen

// Maße und Positionen beider Formate (Inhaltskoordinaten: Bildschirmkoordinaten bei scroll 0)
function geo(fmt) {
  const g = { fmt, H: 625 };
  if (fmt === "d") {
    g.kopf = 84; g.x0 = 0; g.b = 1000;
    // Menü
    let x = 250; g.menu = MENU.map(s => { const w = breite(s, 17, 400, "inter"), m = { s, x, w, y: 50 }; x += w + 24; return m; });
    const kw = breite("Erstgespräch", 17, 600, "inter") + 48; g.kk = { x: 1000 - 40 - kw, y: 22, w: kw, h: 44, s: "Erstgespräch" };
    // Hero
    g.ort = { x: 78, y: 141, dx: 64, dy: 136 };
    g.kern = umbrechen(TEXTE.kern, 38, 600, "inter", 520, -.02); g.kernX = 60; g.kernY = 200; g.kernLH = 48;
    const lb = g.kernY + (g.kern.length - 1) * g.kernLH, kbw = breite("Erstgespräch vereinbaren", 18, 600, "inter") + 60;
    g.kn = { x: 60, y: lb + 38, w: kbw, h: 54 };
    g.pk = { x: 660, y: 126, w: 280, h: 400 };
    g.band = 600; g.ende = 975;
    g.karten = [0, 1, 2].map(i => ({ x: 60 + i * 304, y: 650, w: 272, h: 190 }));
    g.ks = { z: 24, lh: 32, pad: 24, ty: 80, ly: 26 };
  } else {
    g.kopf = 64; g.x0 = 300; g.b = 400;
    g.burger = { x: 668, y: 31 };
    g.ort = { x: 338, y: 106, dx: 324, dy: 100 }; g.ortZ = umbrechen(ORT, 18, 400, "mono", 342, .06); g.ortLH = 26;
    const oe = g.ort.y + (g.ortZ.length - 1) * g.ortLH;
    g.kern = umbrechen(TEXTE.kern, 30, 600, "inter", 360, -.015); g.kernX = 320; g.kernY = oe + 54; g.kernLH = 38;
    const lb = g.kernY + (g.kern.length - 1) * g.kernLH;
    g.kn = { x: 320, y: lb + 30, w: 360, h: 56 };
    g.pk = { x: 320, y: g.kn.y + g.kn.h + 40, w: 360, h: 412 };
    g.band = g.pk.y + g.pk.h + 40;
    g.karten = [0, 1, 2].map(i => ({ x: 320, y: g.band + 40 + i * 166, w: 360, h: 150 }));
    g.ks = { z: 22, lh: 30, pad: 24, ty: 72, ly: 26 };
    g.ende = g.karten[2].y + 150 + 40;
  }
  g.scrollMax = g.ende - g.H;
  return g;
}

function knopf(els, r, s, z, hover, o = {}) {
  els.push({ t: "r", x: r.x, y: r.y, w: r.w, h: r.h, f: hover ? AKZ2 : AKZ, r: 8 });
  els.push(tx(r.x + r.w / 2, r.y + r.h / 2 + z * CAP / 2, z, 600, WEISS, s, { al: "c", ...o }));
}

export function webseiteLayout(z, fmt = "d") {
  const g = geo(fmt), d = fmt === "d", els = [], hv = z.hover || "";
  const sc = Math.max(0, Math.min(g.scrollMax, z.scroll || 0)), kids = [];
  // Seitenhintergrund und Inhalt (scrollt)
  els.push({ t: "r", x: 0, y: 0, w: 1000, h: 625, f: d ? WEISS : AUSSEN });
  if (!d) els.push({ t: "r", x: g.x0, y: 0, w: g.b, h: g.H, f: WEISS });
  // Hero
  kids.push({ t: "k", x: g.ort.dx, y: g.ort.dy, r: 4, f: AKZ });
  (d ? [ORT] : g.ortZ).forEach((s, i) => kids.push(tx(g.ort.x, g.ort.y + i * (g.ortLH || 0), d ? 16 : 18, 400, GRAU, s, { ff: "mono", tr: d ? .12 : .06 })));
  const kz = d ? 38 : 30;
  g.kern.forEach((s, i) => kids.push(tx(g.kernX, g.kernY + i * g.kernLH, kz, 600, TEXT, s, { tr: d ? -.02 : -.015 })));
  knopf(kids, g.kn, "Erstgespräch vereinbaren", d ? 18 : 19, hv === "knopf");
  // Porträtkarte
  const p = g.pk;
  kids.push({ t: "r", x: p.x, y: p.y, w: p.w, h: p.h, f: WEISS, s: LINIE, sw: 1, r: 14 });
  const bw = p.w - 32, bh = d ? 290 : 300;
  kids.push({ t: "i", x: p.x + 16, y: p.y + 16, w: bw, h: bh, r: 8, src: "bilder/portrait.webp" });
  kids.push(tx(p.x + 16, p.y + 16 + bh + (d ? 34 : 36), d ? 20 : 22, 600, TEXT, "Jan-Erik Andersen"));
  kids.push(tx(p.x + 16, p.y + 16 + bh + (d ? 62 : 66), d ? 16 : 18, 400, GRAU, "Webentwickler & Berater", { ff: "mono", tr: .02 }));
  // Band mit drei Karten
  kids.push({ t: "r", x: g.x0, y: g.band, w: g.b, h: g.ende - g.band, f: BAND });
  kids.push({ t: "r", x: g.x0, y: g.band, w: g.b, h: 1, f: LINIE });
  g.karten.forEach((k, i) => {
    const on = hv === "karte:" + i, s = g.ks;
    kids.push({ t: "r", x: k.x, y: k.y, w: k.w, h: k.h, f: WEISS, s: on ? AKZ : LINIE, sw: on ? 2 : 1, r: 10 });
    kids.push({ t: "r", x: k.x + s.pad, y: k.y + s.ly, w: 28, h: 3, f: AKZ });
    umbrechen(SAETZE[i], s.z, 400, "inter", k.w - 2 * s.pad, -.01).forEach((l, j) => kids.push(tx(k.x + s.pad, k.y + s.ty + j * s.lh, s.z, 400, TEXT, l, { tr: -.01 })));
  });
  els.push({ t: "g", x: g.x0, y: 0, w: g.b, h: g.H, dy: sc, kids });
  // Kopfzeile (bleibt stehen)
  els.push({ t: "r", x: g.x0, y: 0, w: g.b, h: g.kopf, f: WEISS });
  els.push({ t: "r", x: g.x0, y: g.kopf - 1, w: g.b, h: 1, f: LINIE });
  if (d) {
    els.push({ t: "r", x: 40, y: 22, w: 6, h: 40, f: AKZ, r: 3 });
    els.push(tx(58, 34, 16, 600, TEXT, "JAN-ERIK", { tr: .1 }));
    els.push(tx(58, 64, 30, 600, TEXT, "Andersen", { tr: -.01 }));
    els.push({ t: "k", x: 58 + breite("Andersen", 30, 600, "inter", -.01) + 8, y: 61, r: 4.5, f: AKZ });
    g.menu.forEach(m => {
      els.push(tx(m.x, m.y, 17, 400, hv === "menu:" + m.s ? TEXT : MENUCOL, m.s));
      if (hv === "menu:" + m.s) els.push({ t: "r", x: m.x, y: m.y + 6, w: m.w, h: 2, f: TEXT });
    });
    knopf(els, g.kk, g.kk.s, 17, hv === "knopf:kopf");
  } else {
    els.push(tx(320, 42, 26, 600, TEXT, "Andersen", { tr: -.01 }));
    els.push({ t: "k", x: 320 + breite("Andersen", 26, 600, "inter", -.01) + 7, y: 39, r: 4, f: AKZ });
    const bc = hv.startsWith("menu") ? AKZ : TEXT;
    [-9, 0, 9].forEach(dy => els.push({ t: "r", x: g.burger.x - 12, y: g.burger.y + dy - 1.5, w: 24, h: 3, f: bc, r: 1.5 }));
  }
  if (z.cur && z.cur.o > 0) els.push({ t: "cur", x: z.cur.x, y: z.cur.y, o: z.cur.o, klick: z.cur.klick || 0 });
  return els;
}

// Ziele: menu (Mitte „Leistungen“, im Format n das Menü-Symbol), knopf (Mitte „Erstgespräch vereinbaren“ bei scroll 0), karte (Mitten in Inhaltskoordinaten),
// scrollMax und rand(seite, anteil) für Punkte am Rand der Anzeige
export function webseiteZiele(fmt = "d") {
  const g = geo(fmt), { W, H } = WEB[fmt], m = fmt === "d" ? { x: g.menu[0].x + g.menu[0].w / 2, y: g.menu[0].y - 6 } : { ...g.burger };
  return {
    menu: m, knopf: { x: g.kn.x + g.kn.w / 2, y: g.kn.y + g.kn.h / 2 },
    karte: g.karten.map(k => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 })), scrollMax: g.scrollMax,
    rand: (seite, a) => seite === "unten" ? { x: a * W, y: H } : seite === "links" ? { x: 0, y: a * H } : { x: W, y: a * H }
  };
}
