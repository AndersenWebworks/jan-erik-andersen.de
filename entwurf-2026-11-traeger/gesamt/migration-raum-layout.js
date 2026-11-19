// Kopie aus entwurf-2026-11/seite/ (über entwurf-2026-11-traeger/migration-modelle, 19.11.2026), unverändert, damit die Gesamtfassung eigenständig läuft.
// Layouts der beiden Bildschirme der Szene migration, Raumfassung (13.11.2026; Erik: „ein Monitor für alle“). Zeichnet nichts selbst, rechnet nur Elementlisten (bildschirm.js zeichnet sie als Textur und HTML).
// Grundlage ist migration-schirme.js (bleibt unverändert, die alte Szene migration.js nutzt sie weiter); hier stehen die Abweichungen der Raumfassung:
//  - Flachbildschirm (neu): der gemeinsame Monitor (monitor.js) hat die Anzeige 16:10. Die Bildschirmfotos des Onlinekatalogs (1500 × 1239) sind höher als breit, darum liegen sie verbreitert in
//    bilder/migration-produkt-breit.jpg und migration-katalog-breit.jpg (2178 × 1239: das Foto unverändert, links 263 und rechts 415 Bildpunkte Rand aus den Randspalten bzw. gespiegelt, oben das Foto des
//    Kopfstreifens gespiegelt; erzeugt aus den beiden Fotos mit einem Wegwerfskript). Die Seite steht damit im 16:10-Rahmen wie auf einem breiten Bildschirm: der Inhalt in der Mitte, die Kopfstreifen laufen
//    über die ganze Breite. Die Felder der wandernden Stücke und der Zeiger rechnen mit dem Versatz OFF.
//  - Röhrenmonitor (alt): der Zoom auf den Block „Blau“ rückt so, dass die Fläche ganz in der Seite 47 liegt (rechter Seitenrand bündig, linker Rand des Fensters bei .48 der Seitenbreite): vorher lag der Block
//    in der Mitte, rechts blieb ein dunkles Feld neben der Seite und links schnitt die Spalte „Titan“ an. Jetzt zeigt das Fenster nur die Spalten Titan und Blau samt Rand der Seite.
// Hochkant bleibt in beiden Geräten wie in migration-schirme.js (nur dort, wo der Monitor hochformatig ist).
import { ALT, NEU, FELDER, BLAU, KRINGEL, altLage, altBar, kringel, neuLayout, neuBar, feldPx, neuZiele } from "./migration-schirme.js";
import { SCHIRM as C, BILDER } from "./inhalt/migration.js";
import { breite } from "./bildschirm.js";
import { befund } from "./inhalt/befund.js";

const DUNKEL = "#3d4045", NEULEISTE = "#eef0f3", HAAR = "#d9d8d1", WEISS = "#ffffff", GRAU = "#66645e", TEXT = "#1a1a18", ROT = "#d40235";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const PA = 419.5 / 595.3;
const SPREADS = { d: [[null, 1], [6, 7], [46, 47]], n: [[null, 1], [null, 7], [null, 47]] };
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });

// ---------- Flachbildschirm ----------
// Breitbild 16:10 (640 × 400 Entwurfs-px, Leiste 36), Foto in der Höhe der Fläche eingepasst; hochkant wie migration-schirme.js
export const NEU_R = { d: { W: 640, H: 400, bar: 36, z: 20, img: [2178, 1239] }, n: NEU.n };
export const OFF = 263;                                                         // Versatz des Originalfotos im verbreiterten Foto (Bildpunkte)
export const BILD_NEU = { produkt: { d: "bilder/migration-produkt-breit.jpg", n: BILDER.produkt.n }, katalog: { d: "bilder/migration-katalog-breit.jpg", n: BILDER.katalog.n } };
// Felder auf dem (verbreiterten) Foto in Bildpunkten der Datei
export const FELDER_R = {
  d: Object.fromEntries(Object.entries(FELDER.d).map(([k, F]) => [k, k === "suche" ? { ...F, feld: [F.feld[0] + OFF, F.feld[1], F.feld[2] + OFF, F.feld[3]], x: F.x + OFF } : [F[0] + OFF, F[1], F[2] + OFF, F[3]]])),
  n: FELDER.n
};
export function neuLageR(fmt) {
  const { W, H, bar, img } = NEU_R[fmt];
  return { W, H, bar, k: W / img[0], bild: { x: 0, y: bar, w: W, h: H - bar } };
}
export function feldPxR(fmt, key) { if (fmt === "n") return feldPx(fmt, key); const L = neuLageR(fmt), F = FELDER_R[fmt][key]; return { x: F[0] * L.k, y: L.bar + F[1] * L.k, w: (F[2] - F[0]) * L.k, h: (F[3] - F[1]) * L.k }; }
export function neuBarR(fmt) {
  if (fmt === "n") return neuBar(fmt);
  const { W, bar, z } = NEU_R.d, out = [], wo = "Onlinekatalog Breitbild, Adresszeile";
  out.push({ t: "r", x: 0, y: 0, w: W, h: bar, f: NEULEISTE }, { t: "r", x: 0, y: bar - 1, w: W, h: 1, f: HAAR });
  for (let i = 0; i < 3; i++) out.push({ t: "k", x: 14 + i * 13, y: bar / 2, r: 4, f: "#c4c7cc" });
  const ax = 66, aw = W - ax - 66, ph = bar - 12;
  out.push({ t: "r", x: ax, y: 6, w: aw, h: ph, f: WEISS, r: ph / 2 });
  out.push(tx(ax + 14, bar / 2 + z * .36, z, 400, GRAU, C.adresse));
  if (breite(C.adresse, z, 400, "inter") > aw - 20) befund(wo, `„${C.adresse}“ passt nicht`);
  return out;
}
// Ganze Anzeige (Zustand wie migration-schirme.js neuLayout)
export function neuLayoutR(z, fmt) {
  if (fmt === "n") return neuLayout(z, fmt);
  const L = neuLageR(fmt), { W, H, bar, k } = L, els = [], v = { ...z, ...(z.cur || {}) }, F = FELDER_R.d;
  const blend = v.blend !== undefined ? v.blend : (v.seite === "katalog" ? 0 : 1), tipp = v.tipp || 0, mark = v.mark || 0;
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS });
  els.push({ t: "i", x: 0, y: bar, w: W, h: H - bar, src: BILD_NEU.katalog.d, o: 1 });
  els.push({ t: "i", x: 0, y: bar, w: W, h: H - bar, src: BILD_NEU.produkt.d, o: blend });
  // getippte Artikelnummer im Suchfeld der Katalogseite (echtes Feld im Foto; nur das Getippte ist gezeichnet)
  const S = F.suche, n = Math.round(tipp * C.suche.length), s = C.suche.slice(0, n), sz = 17;
  const sx = S.x * k, sy = bar + S.y * k;
  if (n > 0) {
    const w = breite(s, sz, 500, "inter");
    els.push({ t: "r", x: sx - 4, y: sy - sz * .85, w: w + 8, h: sz * 1.2, f: WEISS, o: 1 - blend });
    els.push(tx(sx, sy, sz, 500, TEXT, s, { o: 1 - blend }));
    if (sx + w > S.feld[2] * k) befund("Onlinekatalog Breitbild, Suchfeld", `„${C.suche}“ passt nicht ins Suchfeld`);
  } else els.push({ t: "r", x: sx - 4, y: sy - sz * .85, w: 1, h: 1, f: WEISS, o: 0 }, tx(sx, sy, sz, 500, TEXT, "", { o: 0 }));
  // Zeile Blau hervorgehoben
  const Zl = F.zeile;
  els.push({ t: "r", x: Zl[0] * k - 5, y: bar + Zl[1] * k, w: (Zl[2] - Zl[0]) * k + 10, h: (Zl[3] - Zl[1]) * k, f: ROT, r: 3, o: .12 * mark * blend });
  els.push(...neuBarR(fmt));
  if (v.o > 0 && z.cur) els.push({ t: "cur", x: v.x, y: v.y, o: v.o, klick: v.klick || 0 });
  return els;
}
export function neuZieleR(fmt) {
  if (fmt === "n") return neuZiele(fmt);
  const L = neuLageR(fmt), F = FELDER_R.d, S = F.suche.feld, Z = F.zeile;
  return { suche: { x: (S[0] + 40) * L.k + 22, y: L.bar + (S[1] + S[3]) / 2 * L.k }, zeile: { x: (Z[0] + (Z[2] - Z[0]) * .35) * L.k, y: L.bar + (Z[1] + Z[3]) / 2 * L.k } };
}

// ---------- Röhrenmonitor: Zoom auf den Block „Blau“ ohne Abschnitt und ohne dunkles Feld ----------
const XL = .48;                                                                 // linker Rand des Fensters im Zoom (Anteil der Seitenbreite): zwischen den Zahlen der Spalte „Stone“ (bis .47) und dem Block „Titan“ (ab .52)
export function altZoomLage(fmt, z) {
  const L = altLage(fmt), { area } = L, s = ss(z);
  const pw1 = area.w / (1 - XL), ph1 = pw1 / PA, FH = Math.min(1, area.h / ph1), top = cl(.724, 0, 1 - FH);       // Fenster von .724 an: „Blau“ samt Kopfzeile oben, der Kringel (bis .945) unten ganz drin
  const x1 = area.x + area.w - pw1, y1 = area.y - top * ph1;                    // rechter Rand der Seite bündig mit der Fläche, Fenster ganz in der Seite
  const r = { x: L.r.x + (x1 - L.r.x) * s, y: L.r.y + (y1 - L.r.y) * s, w: L.pw + (pw1 - L.pw) * s, h: L.ph + (ph1 - L.ph) * s };
  const l = L.l ? { x: r.x - r.w, y: r.y, w: r.w, h: r.h } : null;
  return { ...L, r, l, zoom: s };
}
const seiteEl = (n, rect, clip, o) => ({ t: "g", x: clip.x, y: clip.y, w: Math.max(0, clip.w), h: Math.max(0, clip.h), dy: 0, o, kids: [{ t: "i", x: rect.x, y: rect.y, w: rect.w, h: rect.h, src: BILDER.seiten[n] }] });
const schnitt = (a, b) => { const x0 = Math.max(a.x, b.x), y0 = Math.max(a.y, b.y), x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h); return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) }; };
export function altKringel(fmt, zoom) { const Z = altZoomLage(fmt, zoom), r = Z.r; return kringel(r.x + KRINGEL.cx * r.w, r.y + KRINGEL.cy * r.h, KRINGEL.rx * r.w, KRINGEL.ry * r.h, 2); }
// Ganze Anzeige wie migration-schirme.js altLayout, mit dem Zoom oben
export function altLayout(z, fmt) {
  const d = fmt === "d", Z = altZoomLage(fmt, z.zoom || 0), { W, H, area } = Z, els = [], v = { ...z, ...(z.cur || {}) };
  const schritt = v.schritt || 0, blatt = v.blatt || 0, labels = C.pdfSeite[fmt];
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: DUNKEL });
  const A = schritt >= 1 ? SPREADS[fmt][schritt - 1] : null, B = schritt >= 1 && schritt < 3 && blatt > 0 ? SPREADS[fmt][schritt] : null;
  const f1 = ss(blatt / .5), f2 = ss((blatt - .5) / .5);
  const schatten = r => ({ t: "r", x: r.x + 3, y: r.y + 4, w: r.w, h: r.h, f: "#2a2c30" });
  const seiten = [];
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
  if (A) { const sr = d ? { x: Z.l.x, y: Z.l.y, w: 2 * Z.l.w, h: Z.l.h } : Z.r; const s = schnitt(schatten(sr), area); els.push({ t: "r", ...s, f: "#2a2c30", o: (1 - Z.zoom) * (v.auf !== undefined ? v.auf : 1) }); }
  for (const [n, rect, clip] of seiten) els.push(seiteEl(n, rect, clip, v.auf !== undefined ? v.auf : 1));
  els.push(...altBar(fmt, labels[Math.max(0, Math.min(2, (blatt >= .5 ? schritt : schritt - 1)))], schritt >= 1 ? 1 : 0));
  const kr = v.kr || 0;
  if (kr > 0 && schritt === 3) { const k = altKringel(fmt, z.zoom || 0); els.push({ t: "p", d: k.d, len: k.len, p: kr, s: ROT, sw: Math.max(1.6, Z.r.w * .004), o: .9 }); }
  if (v.o > 0 && z.cur) els.push({ t: "cur", x: v.x, y: v.y, o: v.o, klick: v.klick || 0 });
  return els;
}
