// Objekt rahmen (wie in Cinemachine): aus einer Box, dem gewünschten Bildanteil, der Blickrichtung, dem Blickfeld und dem Seitenverhältnis
// die Kameraposition und den Blickpunkt berechnen. Reine Mathematik, keine Abhängigkeiten; Koordinaten wie die Szene (x rechts, y oben, z zum Betrachter).
//
//   import { rahmen, kameraBasis, projiziere, GROESSEN, FOV } from "./rahmen.mjs";
//   const k = rahmen({ box: { min: [-4, 0, -1.4], max: [-.5, 2.8, .1] }, anteil: "halbtotale", az: 0, el: 12, fov: FOV.d, aspekt: 1440 / 900 });
//   k.pos, k.ziel   // Kamera und Blickpunkt (Szenenkoordinaten), k.dist Abstand, k.anteilH / k.anteilB tatsächlich erreichter Bildanteil (0..1)
//
// Blickrichtung: az = Grad von rechts (0 = von vorn, +z), el = Grad von oben (0 = Augenhöhe, 90 = Draufsicht). Wie in den Beat-Dateien (blick: { az, el }).
// fov = senkrechtes Blickfeld in Grad (Seite: 32 breit, 44 hochkant, kern.js fovOf). aspekt = Breite / Höhe.
// Bildanteil = Höhe der Umgrenzung der projizierten Box im Verhältnis zur Bildhöhe; ist die Box breiter als maxBreite des Bildes, bestimmt die Breite.

export const FOV = { d: 32, n: 44 };                       // Quelle: kern.js `fovOf = () => narrow ? 44 : 32`, seite-anbindung.mjs FORMATE
export const ASPEKT = { d: 1440 / 900, n: 390 / 844 };      // 16:10 und 390:844
export const GROESSEN = { totale: .25, halbtotale: .6, halbnah: .75, nah: .9, detail: 1 };   // Totale 20-30 %, Halbtotale 50-70 %, Nah 85-95 %, Detail füllend

const R = Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const ecken = b => { const c = []; for (const x of [b.min[0], b.max[0]]) for (const y of [b.min[1], b.max[1]]) for (const z of [b.min[2], b.max[2]]) c.push([x, y, z]); return c; };

// Zahl oder Name der Einstellungsgröße (Totale, Halbtotale, Nah, Detail ...) -> Bildanteil; null, wenn unbekannt
export function anteilVon(g) {
  if (typeof g === "number") return g > 1 ? g / 100 : g;
  const s = String(g ?? "").toLowerCase().replace(/ä/g, "ae").replace(/[^a-z0-9.,%]/g, "");
  const m = s.match(/^(\d+(?:[.,]\d+)?)%?$/); if (m) { const v = parseFloat(m[1].replace(",", ".")); return v > 1 ? v / 100 : v; }
  if (s.startsWith("halbtotal")) return GROESSEN.halbtotale;
  if (s.startsWith("halbnah")) return GROESSEN.halbnah;
  if (s.startsWith("total") || s.startsWith("ueberblick") || s.startsWith("weit")) return GROESSEN.totale;
  if (s.startsWith("nah") || s.startsWith("gross")) return GROESSEN.nah;
  if (s.startsWith("detail")) return GROESSEN.detail;
  return null;
}

// Kamerabasis aus Position und Ziel (Hochachse y; bei Draufsicht bestimmt az die Rechts-Richtung)
export function kameraBasis(pos, ziel, az = 0) {
  let f = sub(ziel, pos); const l = Math.hypot(...f); f = f.map(x => x / l);
  let r = cross(f, [0, 1, 0]); const rl = Math.hypot(...r);
  r = rl < 1e-4 ? [Math.cos(az * R), 0, -Math.sin(az * R)] : r.map(x => x / rl);
  return { fwd: f, right: r, up: cross(r, f) };
}

// Punkt in Bildkoordinaten: x, y in Bildbruchteilen (-1..1, y oben), z Tiefe vor der Kamera
export function projiziere(P, k) {
  const rel = sub(P, k.pos), x = dot(rel, k.right), y = dot(rel, k.up), z = dot(rel, k.fwd);
  const tv = Math.tan(k.fov * R / 2), th = tv * k.aspekt;
  return { x: x / (z * th), y: y / (z * tv), z };
}

function umgrenzung(corners, k) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const c of corners) { const p = projiziere(c, k); if (p.z <= 1e-3) return null; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  return { x0, x1, y0, y1, h: (y1 - y0) / 2, b: (x1 - x0) / 2, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

export function rahmen({ box, anteil = GROESSEN.halbtotale, az = 0, el = 10, fov = FOV.d, aspekt = ASPEKT.d, maxBreite = .94, versatz = [0, 0] }) {
  const a = anteilVon(anteil) ?? GROESSEN.halbtotale, ca = Math.cos(el * R), c = ecken(box);
  const d = [Math.sin(az * R) * ca, Math.sin(el * R), Math.cos(az * R) * ca];       // vom Ziel zur Kamera
  let ziel = [0, 1, 2].map(i => (box.min[i] + box.max[i]) / 2), dist = 1, u = null;
  const kam = () => { const pos = ziel.map((v, i) => v + d[i] * dist), b = kameraBasis(pos, ziel, az); return { pos, ziel, fov, aspekt, ...b }; };
  const radius = Math.max(...c.map(p => Math.hypot(...sub(p, ziel))));
  for (let runde = 0; runde < 6; runde++) {
    // Abstand per Halbierung: größter Wert aus Höhen- und Breitenanteil soll Ziel treffen (je größer der Abstand, desto kleiner das Motiv)
    let lo = radius * .3, hi = radius * 4000;
    const f = D => { dist = D; const e = umgrenzung(c, kam()); return e ? Math.max(e.h / a, e.b / maxBreite) : 1e9; };
    for (let i = 0; i < 80; i++) { const mid = Math.sqrt(lo * hi); if (f(mid) > 1) lo = mid; else hi = mid; }
    dist = hi; u = umgrenzung(c, kam());
    if (!u) break;
    // Umgrenzung in die Bildmitte schieben (Perspektive verschiebt sie), Kamera und Ziel zusammen
    const k = kam(), tv = Math.tan(fov * R / 2), th = tv * aspekt;
    const dx = u.cx * dist * th, dy = u.cy * dist * tv;
    if (Math.abs(u.cx) < 1e-4 && Math.abs(u.cy) < 1e-4) break;
    ziel = ziel.map((v, i) => v + k.right[i] * dx + k.up[i] * dy);
  }
  if (versatz[0] || versatz[1]) { const k = kam(), tv = Math.tan(fov * R / 2), th = tv * aspekt; ziel = ziel.map((v, i) => v - k.right[i] * versatz[0] * dist * th - k.up[i] * versatz[1] * dist * tv); }
  const k = kam(), e = umgrenzung(c, k);
  return { pos: k.pos, ziel: k.ziel, dist, fov, aspekt, az, el, right: k.right, up: k.up, fwd: k.fwd, anteilH: e ? e.h : null, anteilB: e ? e.b : null };
}
