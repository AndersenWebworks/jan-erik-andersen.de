// Kopie aus entwurf-2026-11/seite/ (über entwurf-2026-11-traeger/migration-modelle, 19.11.2026), unverändert, damit die Gesamtfassung eigenständig läuft.
// Bildschirme der Szene „migration“ (Drehbuch konzept/drehbuecher/2-migration.md; Umbau 10.11.2026 nach Eriks Auftrag: echte Seiten statt Nachbildungen):
// Röhrenmonitor mit dem gedruckten Katalog im PDF-Betrachter (Halt 2) und Flachbildschirm mit dem Onlinekatalog (Halt 3 als Textur, Halt 4 als HTML). Texte: inhalt/migration.js (SCHIRM, BILDER).
// Gehört der Szene migration (SZENENBAU.md, Parallelbau).
//
// Alt (Röhrenmonitor): dunkler PDF-Betrachter, Leiste mit der Seitenzahl, darunter die Seiten des Druckkatalogs als Bilder (PDF Abz36, bilder/migration-seite-*.jpg). Breitbild Doppelseiten
//  (Umschlag, 6–7, 46–47), hochkant Einzelseiten (Umschlag, 7, 47; die Seite steht in Breite eingepasst, der untere Teil ist abgeschnitten). Im Ereignis des Halts „alt“: der Umschlag erscheint,
//  zwei Blätterschritte (die rechte Seite klappt zum Bund, die neue linke Seite klappt aus dem Bund), dann zoomt der Betrachter auf den Block „Blau“ der Seite 47, und der Zeiger kringelt die drei
//  Artikelnummern rot ein: Sie sind die Nummern des Nachbarprodukts Titan (gedruckt 122_31 bis 122_33, berichtigt 122_34 bis 122_36; Quelle casarotex-produktkatalog, Stammdatenabgleich).
// Neu (Flachbildschirm): Browserleiste mit der Domain, darunter Bildschirmfotos der Produktseite „Jersey Kissenbezüge“ (Halt 3: die Stücke der Druckseite landen in ihren Feldern) und der
//  Katalogseite mit Suchfeld und Filtern (Halt 4: der Zeiger tippt die Artikelnummer ins Suchfeld, die Produktseite blendet ein, die Zeile Blau wird hervorgehoben).
// Je Bildschirm Texturen (statisch, liegen im Modell, wechseln nur in der Ruhe oder per Deckkraft) und eine HTML-Fläche (am Halt scharf über dem Bildschirm). Alles Bewegte der HTML-Fläche steht im
// Feld `cur` des Zustands, damit ihre eigene Textur nie nachgezeichnet wird. Die wandernden Stücke (migration.js) sind Decals im Raum; ihre Ausschnitte (STUECKE) liegen hier.
import { bildschirm, breite } from "./bildschirm.js";
import { SCHIRM as C, BILDER } from "./inhalt/migration.js";
import { befund } from "./inhalt/befund.js";

// Entwurfsflächen (CSS-px) und Schriftgrößen des Chroms. Breitbild: rund 1 Entwurfs-px = 1 Bild-px bei 1440 × 900; gemessen wird die kleinste Schrift im Bild (haltepunkte-pruefen.mjs, Soll 15 px
// auch bei 1366 × 768). Hochkant 390 × 844: rund 1 : 1.
// ALT: Betrachter (bar = Leiste oben, m = Rand um die Seiten). NEU: Browserleiste (bar) plus das Bildschirmfoto (img: Bildmaße der Datei; die Fläche darunter hat dasselbe Verhältnis).
export const ALT = { d: { W: 470, H: 325, z: 21, bar: 36, m: 8 }, n: { W: 250, H: 268, z: 18, bar: 28, m: 6 } };
export const NEU = { d: { W: 520, H: 470, z: 23, bar: 40, img: [1500, 1239] }, n: { W: 240, H: 521, z: 16.5, bar: 26, img: [780, 1610] } };
const PA = 419.5 / 595.3;                                            // Seitenverhältnis A5 (Breite / Höhe), wie die gerenderten Seiten
const SPREADS = { d: [[null, 1], [6, 7], [46, 47]], n: [[null, 1], [null, 7], [null, 47]] };     // je Schritt [links, rechts]; Umschlag nur rechts
// Block „Blau“ auf Seite 47 (Anteile der Seite: x0, y0, x1, y1) und die Ellipse um seine drei Artikelnummern (Mitte, Radien, Anteile)
export const BLAU = [.735, .72, .93, .935], KRINGEL = { cx: .882, cy: .905, rx: .062, ry: .038 };

const DUNKEL = "#3d4045", LEISTE_ALT = "#2b2d31", NEULEISTE = "#eef0f3", HAAR = "#d9d8d1", WEISS = "#ffffff", GRAU = "#66645e", TEXT = "#1a1a18", ROT = "#d40235", PAPIER = "#f7f6f2";
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const teil = (e, a, b) => ss((e - a) / (b - a));
const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const kreisPfad = (cx, cy, r) => `M${cx + r} ${cy} A${r} ${r} 0 1 1 ${cx - r} ${cy} A${r} ${r} 0 1 1 ${cx + r} ${cy}`;
// Bleistift-Ellipse mit Überschwung (leicht unrund): Pfad, Länge, Punkt bei Anteil p
export function kringel(cx, cy, rx, ry, seed = 2) {
  const P = [], n = 64, a0 = -2.4 + seed * .7;
  for (let k = 0; k <= n; k++) { const u = k / n, a = a0 + u * (Math.PI * 2 + .45), f = 1 + .05 * Math.sin(3 * a + seed) + .04 * u; P.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]); }
  let len = 0; for (let k = 1; k < P.length; k++) len += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
  const d = "M" + P.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join(" L");
  const at = p => { const f = cl(p) * n, k = Math.min(n - 1, Math.floor(f)), u = f - k; return { x: P[k][0] + (P[k + 1][0] - P[k][0]) * u, y: P[k][1] + (P[k + 1][1] - P[k][1]) * u }; };
  return { d, len, at };
}
const lupe = (x, y, r, farbe, o = 1) => [{ t: "p", d: kreisPfad(x, y, r), len: 7 * r, p: 1, s: farbe, sw: r * .32, o }, { t: "p", d: `M${x + r * .72} ${y + r * .72} L${x + r * 1.5} ${y + r * 1.5}`, len: r, p: 1, s: farbe, sw: r * .34, o }];

// ---------- alte Seite: Lage der Seiten im Betrachter ----------
// Eingepasste Lage (zoom 0): Breitbild die Doppelseite in der Höhe eingepasst, mittig; hochkant eine Seite in der Breite eingepasst (unten abgeschnitten).
// Liefert die Rechtecke { l, r } (links, rechts; Entwurfs-px, y nach unten) der Seiten, den Bund (x) und die Fläche unter der Leiste.
export function altLage(fmt) {
  const { W, H, bar, m } = ALT[fmt], d = fmt === "d", area = { x: 0, y: bar, w: W, h: H - bar };
  let pw, ph, x0, y0;
  if (d) { ph = area.h - 2 * m; pw = ph * PA; x0 = (W - 2 * pw) / 2; y0 = bar + m; }
  else { pw = W - 2 * m; ph = pw / PA; x0 = m; y0 = bar + m; }
  const r = { x: d ? x0 + pw : x0, y: y0, w: pw, h: ph }, l = d ? { x: x0, y: y0, w: pw, h: ph } : null;
  return { W, H, bar, m, area, l, r, bund: d ? x0 + pw : x0, pw, ph };
}
// Lage bei zoom z (0 … 1): die rechte Seite (47) wird so vergrößert, dass der Block „Blau“ die Fläche zu 82 % füllt und in der Mitte steht; die linke Seite hängt an ihr
export function altZoomLage(fmt, z) {
  const L = altLage(fmt), { area } = L, s = ss(z);
  const bw = (BLAU[2] - BLAU[0]) * L.pw, bh = (BLAU[3] - BLAU[1]) * L.ph;
  const k = Math.min(area.w * .82 / bw, area.h * .82 / bh), pw1 = L.pw * k, ph1 = L.ph * k;
  const cx = area.x + area.w / 2, cy = area.y + area.h / 2;
  const x1 = cx - (BLAU[0] + BLAU[2]) / 2 * pw1, y1 = cy - (BLAU[1] + BLAU[3]) / 2 * ph1;
  const r = { x: L.r.x + (x1 - L.r.x) * s, y: L.r.y + (y1 - L.r.y) * s, w: L.pw + (pw1 - L.pw) * s, h: L.ph + (ph1 - L.ph) * s };
  const l = L.l ? { x: r.x - r.w, y: r.y, w: r.w, h: r.h } : null;
  return { ...L, r, l, zoom: s };
}
// Bild einer Seite als Ausschnitt (g) mit festem Clip-Rechteck; src aus BILDER
const seiteEl = (n, rect, clip, o) => ({ t: "g", x: clip.x, y: clip.y, w: Math.max(0, clip.w), h: Math.max(0, clip.h), dy: 0, o, kids: [{ t: "i", x: rect.x, y: rect.y, w: rect.w, h: rect.h, src: BILDER.seiten[n] }] });
const schnitt = (a, b) => { const x0 = Math.max(a.x, b.x), y0 = Math.max(a.y, b.y), x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h); return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) }; };
// Leiste des Betrachters (Elemente relativ zur Leiste; auch Vorderseite des Stücks „bar“)
export function altBar(fmt, label, o = 1) {
  const { W, bar, z } = ALT[fmt], d = fmt === "d", out = [];
  out.push({ t: "r", x: 0, y: 0, w: W, h: bar, f: LEISTE_ALT }, { t: "r", x: 0, y: bar - 1, w: W, h: 1, f: "#17181a" });
  const ic = d ? 16 : 12, iy = (bar - ic) / 2;
  for (let i = 0; i < 2; i++) out.push({ t: "r", x: (d ? 12 : 8) + i * (ic + 6), y: iy, w: ic, h: ic, f: "#55585e", r: 2 });
  for (let i = 0; i < 2; i++) out.push({ t: "r", x: W - (d ? 12 : 8) - (i + 1) * ic - i * 6, y: iy, w: ic, h: ic, f: "#55585e", r: 2 });
  if (breite(label, z, 500, "inter") > W - 2 * (d ? 70 : 44)) befund(`Katalog ${d ? "Breitbild" : "hochkant"}, Leiste`, `„${label}“ passt nicht in die Leiste`);
  out.push(tx(W / 2, bar / 2 + z * .36, z, 500, "#e9eaec", label, { al: "c", o }));
  return out;
}
// Ganze Anzeige. z = { schritt (0 dunkel, 1 Umschlag, 2 zweite, 3 dritte Doppelseite), blatt (0 … 1 Blättern zum nächsten Schritt), zoom (0 … 1), kr (0 … 1 Kringel), cur }
export function altLayout(z, fmt) {
  const d = fmt === "d", Z = altZoomLage(fmt, z.zoom || 0), { W, H, bar, area } = Z, els = [], v = { ...z, ...(z.cur || {}) };
  const schritt = v.schritt || 0, blatt = v.blatt || 0, labels = C.pdfSeite[fmt];
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: DUNKEL });
  const A = schritt >= 1 ? SPREADS[fmt][schritt - 1] : null, B = schritt >= 1 && schritt < 3 && blatt > 0 ? SPREADS[fmt][schritt] : null;
  const f1 = ss(blatt / .5), f2 = ss((blatt - .5) / .5);                 // erste Hälfte: rechte Seite klappt zum Bund; zweite Hälfte: neue linke Seite klappt auf
  const schatten = r => ({ t: "r", x: r.x + 3, y: r.y + 4, w: r.w, h: r.h, f: "#2a2c30" });
  const seiten = [];                                                     // [n, rect, clip]
  if (A) {
    if (d) {
      if (A[0]) seiten.push([A[0], Z.l, schnitt(Z.l, area)]);
      if (B && B[1]) seiten.push([B[1], Z.r, schnitt(Z.r, area)]);
      seiten.push([A[1], Z.r, schnitt({ x: Z.r.x, y: Z.r.y, w: Z.r.w * (1 - f1), h: Z.r.h }, area)]);
      if (B && B[0]) seiten.push([B[0], Z.l, schnitt({ x: Z.bund - Z.l.w * f2, y: Z.l.y, w: Z.l.w * f2, h: Z.l.h }, area)]);
    } else {
      if (B) seiten.push([B[1], Z.r, schnitt(Z.r, area)]);
      seiten.push([A[1], Z.r, schnitt({ x: Z.r.x, y: Z.r.y, w: Z.r.w * (1 - ss(blatt)), h: Z.r.h }, area)]);
    }
  }
  // Schatten unter der sichtbaren Doppelseite (nur ohne Zoom sichtbar), dann die Seiten in Malreihenfolge
  if (A) { const sr = d ? { x: Z.l.x, y: Z.l.y, w: 2 * Z.l.w, h: Z.l.h } : Z.r; const s = schnitt(schatten(sr), area); els.push({ t: "r", ...s, f: "#2a2c30", o: (1 - Z.zoom) * (v.auf !== undefined ? v.auf : 1) }); }
  for (const [n, rect, clip] of seiten) els.push(seiteEl(n, rect, clip, v.auf !== undefined ? v.auf : 1));
  els.push(...altBar(fmt, labels[Math.max(0, Math.min(2, (blatt >= .5 ? schritt : schritt - 1)))], schritt >= 1 ? 1 : 0));
  // Kringel um die drei Nummern des Blocks „Blau“ (Lage aus dem Rechteck der Seite 47)
  const kr = v.kr || 0;
  if (kr > 0 && schritt === 3) { const k = altKringel(fmt, z.zoom || 0); els.push({ t: "p", d: k.d, len: k.len, p: kr, s: ROT, sw: Math.max(1.6, Z.r.w * .004), o: .9 }); }
  if (v.o > 0 && z.cur) els.push({ t: "cur", x: v.x, y: v.y, o: v.o, klick: v.klick || 0 });
  return els;
}
// Kringel in Entwurfs-px bei zoom z (für den Zeiger)
export function altKringel(fmt, zoom) { const Z = altZoomLage(fmt, zoom), r = Z.r; return kringel(r.x + KRINGEL.cx * r.w, r.y + KRINGEL.cy * r.h, KRINGEL.rx * r.w, KRINGEL.ry * r.h, 2); }

// ---------- neue Seite: Browser mit Bildschirmfoto ----------
export function neuLage(fmt) {
  const { W, H, bar, img } = NEU[fmt];
  const k = W / img[0];                                                 // Entwurfs-px je Bild-px
  return { W, H, bar, k, bild: { x: 0, y: bar, w: W, h: H - bar } };
}
// Felder auf dem Bildschirmfoto der Produktseite (Bild-px der Datei), in die die Stücke der Druckseite fliegen; dazu das Suchfeld der Katalogseite (Bild-px) und die Zeile „Blau“
export const FELDER = {
  d: { band: [160, 62, 400, 118], kopf: [765, 190, 1365, 258], bild: [173, 187, 699, 694], karten: [765, 400, 1300, 445], text: [1030, 492, 1480, 582], blau: [768, 1168, 1480, 1224],
       suche: { feld: [178, 269, 1105, 324], x: 230, y: 305, z: 20 }, zeile: [768, 1168, 1480, 1224] },
  n: { anthrazit: [20, 270, 680, 342], blau: [20, 1295, 680, 1380],
       suche: { feld: [30, 350, 665, 430], x: 120, y: 405, z: 18 }, zeile: [20, 1295, 680, 1380] }
};
// Wandernde Stücke je Format: Ausschnitt der Druckseite (Anteile der Seite n) und Feld auf der Produktseite (Schlüssel in FELDER); Reihenfolge = Reihenfolge der Wanderung
export const STUECKE = {
  d: [
    { key: "band", seite: 47, von: [0, .16, .62, .235] },
    { key: "kopf", seite: 46, von: [.455, .295, .87, .39] },
    { key: "bild", seite: 46, von: [.03, .26, .46, .68] },
    { key: "karten", seite: 47, von: [.07, .275, .80, .305] },
    { key: "text", seite: 46, von: [.455, .39, .945, .472] },
    { key: "blau", seite: 47, von: [.735, .72, .93, .935] }
  ],
  n: [
    { key: "anthrazit", seite: 47, von: [.07, .72, .27, .935] },
    { key: "blau", seite: 47, von: [.735, .72, .93, .935] }
  ]
};
// Feld in Entwurfs-px der Anzeige
export function feldPx(fmt, key) { const L = neuLage(fmt), F = FELDER[fmt][key]; return { x: F[0] * L.k, y: L.bar + F[1] * L.k, w: (F[2] - F[0]) * L.k, h: (F[3] - F[1]) * L.k }; }
// Browserleiste (Elemente relativ zur Leiste; auch Rückseite des Stücks „bar“)
export function neuBar(fmt) {
  const { W, bar, z } = NEU[fmt], d = fmt === "d", out = [], wo = `Onlinekatalog ${d ? "Breitbild" : "hochkant"}, Adresszeile`;
  out.push({ t: "r", x: 0, y: 0, w: W, h: bar, f: NEULEISTE }, { t: "r", x: 0, y: bar - 1, w: W, h: 1, f: HAAR });
  const r = d ? 4.5 : 3.5; for (let i = 0; i < 3; i++) out.push({ t: "k", x: (d ? 14 : 10) + i * (d ? 14 : 11), y: bar / 2, r, f: "#c4c7cc" });
  const ax = d ? 70 : 46, aw = W - ax - (d ? 70 : 12);
  out.push({ t: "r", x: ax, y: (d ? 6 : 4), w: aw, h: bar - (d ? 12 : 8), f: WEISS, r: (bar - (d ? 12 : 8)) / 2 });
  out.push(tx(ax + (d ? 14 : 10), bar / 2 + z * .36, z, 400, GRAU, C.adresse));
  if (breite(C.adresse, z, 400, "inter") > aw - 20) befund(wo, `„${C.adresse}“ passt nicht`);
  return out;
}
// Ganze Anzeige. z = { seite: "produkt" | "katalog" (Textur), cur: { blend (0 Katalogseite … 1 Produktseite), tipp (0 … 1 getippte Zeichen), mark (0 … 1 Zeile Blau), x, y, o, klick } }
export function neuLayout(z, fmt) {
  const L = neuLage(fmt), { W, H, bar, k } = L, d = fmt === "d", els = [], v = { ...z, ...(z.cur || {}) }, F = FELDER[fmt];
  const blend = v.blend !== undefined ? v.blend : (v.seite === "katalog" ? 0 : 1), tipp = v.tipp || 0, mark = v.mark || 0;
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS });
  els.push({ t: "i", x: 0, y: bar, w: W, h: H - bar, src: BILDER.katalog[fmt], o: 1 });
  els.push({ t: "i", x: 0, y: bar, w: W, h: H - bar, src: BILDER.produkt[fmt], o: blend });
  // getippte Artikelnummer im Suchfeld der Katalogseite (echtes Feld im Bildschirmfoto; nur das Getippte ist gezeichnet)
  const S = F.suche, n = Math.round(tipp * C.suche.length), s = C.suche.slice(0, n);
  const sx = S.x * k, sy = bar + S.y * k, sz = S.z;
  if (n > 0) {
    const w = breite(s, sz, 500, "inter");
    els.push({ t: "r", x: sx - 4, y: sy - sz * .85, w: w + 8, h: sz * 1.2, f: WEISS, o: 1 - blend });   // deckt den Platzhaltertext des Felds
    els.push(tx(sx, sy, sz, 500, TEXT, s, { o: 1 - blend }));
    if (sx + w > (S.feld[2]) * k) befund(`Onlinekatalog ${d ? "Breitbild" : "hochkant"}, Suchfeld`, `„${C.suche}“ passt nicht ins Suchfeld`);
  } else els.push({ t: "r", x: sx - 4, y: sy - sz * .85, w: 1, h: 1, f: WEISS, o: 0 }, tx(sx, sy, sz, 500, TEXT, "", { o: 0 }));
  // Zeile Blau hervorgehoben (zarter Grund in der Akzentfarbe)
  const Zl = F.zeile;
  els.push({ t: "r", x: Zl[0] * k - 6, y: bar + Zl[1] * k, w: (Zl[2] - Zl[0]) * k + 12, h: (Zl[3] - Zl[1]) * k, f: ROT, r: 3, o: .12 * mark * blend });
  els.push(...neuBar(fmt));
  if (v.o > 0 && z.cur) els.push({ t: "cur", x: v.x, y: v.y, o: v.o, klick: v.klick || 0 });
  return els;
}
// Mitte des Suchfelds und der Zeile Blau (Entwurfs-px, für den Zeiger)
export function neuZiele(fmt) { const L = neuLage(fmt), F = FELDER[fmt], S = F.suche.feld, Z = F.zeile; return { suche: { x: (S[0] + 40) * L.k + (fmt === "d" ? 26 : 30), y: L.bar + (S[1] + S[3]) / 2 * L.k }, zeile: { x: (Z[0] + (Z[2] - Z[0]) * .35) * L.k, y: L.bar + (Z[1] + Z[3]) / 2 * L.k } }; }

// ---------- Bausteine als Textur (Kopie von malen() aus bildschirm.js, mit Bildern aus übergebenen Image-Objekten) ----------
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
// o: { alt: { nd, u, v, w, h }, neu: { nd, u, v, w, h } (Anzeigeflächen auf den Knoten, Druck auf side −1), plugAlt: x (Entwurfs-px am unteren Rand: Eintritt des Zeigers), plugNeu: x }
// Zeiten im Ereignis des Halts „alt“ (Anteil e, Ereignis 6,5 s): Betrachter .06, Umschlag .12 … .2, Blättern .26 … .36 und .42 … .52, Zoom .56 … .70, Zeiger ab .62, Kringel .74 … .92.
// Halt „neu“ (6 s): Zeiger .02, zum Suchfeld … .2, Klick .2, Tippen .24 … .44, Produktseite .5 … .6, Zeile Blau .62 … .72; danach legt sich der Röhrenmonitor (migration.js).
export const ZEIT = {
  alt: { auf: [.06, .14], umschlag: [.12, .2], blatt1: [.26, .36], blatt2: [.42, .52], zoom: [.56, .7], zeiger: [.62, .66], zuKringel: [.66, .74], kringel: [.74, .92] },
  neu: { zeiger: [.02, .06], zuSuche: [.06, .2], klick: [.2, .25], tipp: [.24, .44], blend: [.5, .6], zuZeile: [.58, .68], mark: [.62, .72] }
};
export function migrationSchirme(K, o) {
  const fmt = K.narrow ? "n" : "d", A = ALT[fmt], N = NEU[fmt], Z = ZEIT;
  const hp = name => K.hz && K.hz.stops.find(q => q.name === name);
  // Fortschritt e im Ereignis des Halts (0 … 1), −1 davor, 2 danach; Fahrt dorthin x (0 … 1), −1 davor, 2 danach
  const ev = name => { const q = hp(name), t = K.szT; if (!q) return -1; return t < q.an ? -1 : t > q.ru ? 2 : (t - q.an) / Math.max(1e-6, q.ru - q.an); };
  const fahrt = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name); if (j < 1) return -1; const a = S[j - 1].ru, b = S[j].an, t = K.szT; return t <= a ? -1 : t >= b ? 2 : (t - a) / Math.max(1e-6, b - a); };
  const nach = name => { const q = hp(name); return q && K.hz ? (K.szT - q.ru) / Math.max(1e-6, K.hz.T - q.ru) : -1; };
  const e01 = e => e === 2 ? 1 : e;
  // Katalog im Röhrenmonitor steht ab e .14 des Halts „alt“ (Betrachter auf); die Doppelseite 46–47 steht ab dem zweiten Blättern
  const seiteAn = () => { const e = ev("alt"); return e === 2 || e >= Z.alt.auf[1] ? 1 : 0; };
  const endzustand = () => { const e = ev("neu"); return e === 2 || e >= Z.neu.blend[1] ? 1 : 0; };

  // Röhrenmonitor: Textur (statisch: dunkel bis zum zweiten Blättern, dann die Doppelseite 46–47 ohne Zoom mit Kringel; wechselt einmal in der Ruhe)
  const altT = bildschirm(K, { name: "katalog-textur", W: A.W, H: A.H, w: o.alt.w, h: o.alt.h, layout: z => altLayout(z, fmt),
    zustand: () => { const e = ev("alt"); return e === 2 || e >= Z.alt.blatt2[1] ? { schritt: 3, blatt: 0, zoom: 0, kr: 1 } : { schritt: 0, blatt: 0, zoom: 0, kr: 0 }; }, sicht: () => 0,
    aufsetzen: pr => K.onPanel(o.alt.nd, pr, o.alt.u, o.alt.v, -1, null, .02) });
  altT.pr.sched = () => seiteAn();
  // Röhrenmonitor: HTML am Halt „alt“ (Umschlag, Blättern, Zoom, Kringel, Zeiger)
  const einA = { x: o.plugAlt, y: A.H };
  const altZ = () => {
    const e = ev("alt"), fm = fahrt("mit"), c = { schritt: 0, blatt: 0, auf: 1, kr: 0, x: einA.x, y: einA.y, o: 0, klick: 0 };
    if (e === -1) return { zoom: 0, cur: c };
    const ee = e01(e), T = Z.alt;
    c.schritt = ee >= T.blatt2[0] ? (ee >= T.blatt2[1] ? 3 : 2) : ee >= T.blatt1[0] ? (ee >= T.blatt1[1] ? 2 : 1) : ee >= T.umschlag[0] ? 1 : 0;
    c.blatt = ee >= T.blatt2[0] && ee < T.blatt2[1] ? teil(ee, ...T.blatt2) : ee >= T.blatt1[0] && ee < T.blatt1[1] ? teil(ee, ...T.blatt1) : 0;
    c.auf = c.schritt === 1 && c.blatt === 0 ? teil(ee, ...T.umschlag) : 1;
    let zoom = teil(ee, ...T.zoom);
    // Zeiger: erscheint am Stecker, fährt zum Anfang des Kringels (mit dem Zoom), zieht ihn, bleibt stehen
    c.o = teil(ee, ...T.zeiger);
    c.kr = teil(ee, ...T.kringel);
    const K0 = altKringel(fmt, zoom), p0 = K0.at(0);
    let p = mix(einA, p0, teil(ee, ...T.zuKringel));
    if (ee >= T.kringel[0]) p = K0.at(c.kr);
    // Abfahrt zum Flachbildschirm: Betrachter zoomt heraus, der Zeiger fährt zum rechten Rand hinaus, danach blendet das HTML aus (Textur darunter: Doppelseite ohne Zoom)
    if (e === 2 && fm !== -1) { const u = e01(fm); zoom = 1 - teil(u, 0, .12); const q = mix(p, { x: A.W + 10, y: A.H * .9 }, teil(u, 0, .12)); p = q; c.o = 1 - teil(u, .06, .12); c.kr = 1; }
    c.x = p.x; c.y = p.y;
    return { zoom: +zoom.toFixed(3), cur: c };
  };
  const altSicht = () => { const e = ev("alt"), fm = fahrt("mit"); if (e === -1) return 0; if (e !== 2) return e >= Z.alt.auf[0] ? 1 : 0; if (fm === -1) return 1; if (fm === 2) return 0; return 1 - teil(fm, .13, .26); };
  const altH = bildschirm(K, { name: "katalog", W: A.W, H: A.H, w: o.alt.w, h: o.alt.h, layout: z => altLayout(z, fmt), zustand: altZ, sicht: altSicht,
    aufsetzen: pr => K.onPanel(o.alt.nd, pr, o.alt.u, o.alt.v, -1, null, .022) });
  altH.pr.sched = () => 0;

  // Flachbildschirm: zwei statische Texturen (Produktseite, Katalogseite), überblendet nach Deckkraft; nie nachgezeichnet
  const neuTP = bildschirm(K, { name: "onlinekatalog-produkt-textur", W: N.W, H: N.H, w: o.neu.w, h: o.neu.h, layout: z => neuLayout(z, fmt), zustand: () => ({ seite: "produkt" }), sicht: () => 0,
    aufsetzen: pr => K.onPanel(o.neu.nd, pr, o.neu.u, o.neu.v, -1, null, .02) });
  const neuTK = bildschirm(K, { name: "onlinekatalog-katalog-textur", W: N.W, H: N.H, w: o.neu.w, h: o.neu.h, layout: z => neuLayout(z, fmt), zustand: () => ({ seite: "katalog" }), sicht: () => 0,
    aufsetzen: pr => K.onPanel(o.neu.nd, pr, o.neu.u, o.neu.v, -1, null, .021) });
  // Produktseite: ab dem Hochklappen (Halt mit) bis in die Fahrt zum Halt neu, dann wieder ab der Produktseite im Ereignis neu; dazwischen die Katalogseite
  const blendT = () => { const fn = fahrt("neu"), e = ev("neu"); if (fn === -1 && e === -1) return 1; if (e === -1) return 1 - teil(e01(fn), .3, .6); return e === 2 ? 1 : teil(e, ...Z.neu.blend); };
  const schirmAn = () => { const e = ev("mit"); return e === 2 || e >= .2 ? 1 : 0; };
  neuTP.pr.sched = () => schirmAn() * blendT();
  neuTK.pr.sched = () => schirmAn() * (1 - blendT());
  // Flachbildschirm: HTML am Halt „neu“
  const einN = { x: o.plugNeu, y: N.H }, ZI = neuZiele(fmt);
  const neuZ = () => {
    const e = ev("neu"), fn = fahrt("neu"), c = { blend: blendT(), tipp: 0, mark: 0, x: einN.x, y: einN.y, o: 0, klick: 0 };
    if (e === -1) { if (fn !== -1) c.blend = +c.blend.toFixed(3); return { cur: c }; }
    const ee = e01(e), T = Z.neu;
    c.o = teil(ee, ...T.zeiger);
    let p = mix(einN, ZI.suche, teil(ee, ...T.zuSuche));
    c.klick = ee > T.klick[0] && ee < T.klick[1] ? (ee - T.klick[0]) / (T.klick[1] - T.klick[0]) : 0;
    c.tipp = teil(ee, ...T.tipp);
    c.blend = +teil(ee, ...T.blend).toFixed(3);
    p = mix(p, ZI.zeile, teil(ee, ...T.zuZeile));
    c.mark = teil(ee, ...T.mark);
    c.x = p.x; c.y = p.y;
    return { cur: c };
  };
  const neuSicht = () => { const fn = fahrt("neu"), e = ev("neu"); if (fn === -1 && e === -1) return 0; if (e === -1) return teil(e01(fn), .8, 1); if (e !== 2) return 1; const a = nach("neu"); return a < 0 ? 1 : 1 - teil(a, .02, .12); };
  const neuH = bildschirm(K, { name: "onlinekatalog", W: N.W, H: N.H, w: o.neu.w, h: o.neu.h, layout: z => neuLayout(z, fmt), zustand: neuZ, sicht: neuSicht,
    aufsetzen: pr => K.onPanel(o.neu.nd, pr, o.neu.u, o.neu.v, -1, null, .022) });
  neuH.pr.sched = () => 0;
  if (typeof window !== "undefined") window.__migrationSchirme = { altT, altH, neuTP, neuTK, neuH };
  return { altT, altH, neuTP, neuTK, neuH, seiteAn, endzustand, ev, fahrt };
}

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs migration, über inhalt/migration.js): alle Zustände beider Bildschirme in diesem Format; Befunde über inhalt/befund.js, Überlauf über pruefe.
// Gezoomte und blätternde Zustände: die Seiten ragen planmäßig über die Fläche und sind in Ausschnitten (g) geklippt; geprüft werden dort nur Chrom und Text.
export function schirmePruefen(fmt, pruefe) {
  const A = ALT[fmt], N = NEU[fmt], f = fmt === "d" ? "Breitbild" : "hochkant";
  const ohneSeiten = l => l.filter(e => e.t !== "g");
  for (const schritt of [0, 1, 2, 3]) for (const blatt of [0, .3, .7]) for (const zoom of [0, 1]) for (const kr of [0, 1]) {
    const l = altLayout({ zoom, cur: { schritt, blatt, kr, o: 0 } }, fmt);
    pruefe(zoom === 0 && blatt === 0 ? l : ohneSeiten(l), A.W, A.H, `Katalog ${f}, Schritt ${schritt}, Blatt ${blatt}, Zoom ${zoom}`);
  }
  for (const blend of [0, .5, 1]) for (const tipp of [0, 1]) for (const mark of [0, 1]) pruefe(neuLayout({ cur: { blend, tipp, mark, o: 0 } }, fmt), N.W, N.H, `Onlinekatalog ${f}, Blend ${blend}, Tipp ${tipp}`);
  for (const S of STUECKE[fmt]) { const F = FELDER[fmt][S.key]; if (!F) befund(`Stücke ${f}`, `Feld „${S.key}“ fehlt`); else if (F[3] > N.img[1] || F[2] > N.img[0]) befund(`Stücke ${f}`, `Feld „${S.key}“ liegt außerhalb des Bildschirmfotos`); }
}
