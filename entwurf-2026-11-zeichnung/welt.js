// Probe „Zeichnung“: Schrägansicht, Quader und die gerechnete Papierstadt.
import { SCHRAEG, FARBE, STADT } from "./stationen.js";

const { kx, ky } = SCHRAEG;

// Welt → Zeichnung (Einheiten, y nach unten)
export const P = (x, y, z) => [x + z * kx, -(y + z * ky)];

export const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const weich = t => t * t * (3 - 2 * t);
export const mix = (a, b, t) => a + (b - a) * t;

// Farbmischung "#rrggbb"
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function mische(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return "#" + A.map((v, i) => Math.round(mix(v, B[i], t)).toString(16).padStart(2, "0")).join("");
}

// Töne der Stadt in Dunststufen: TON[fläche][stufe], fläche 0 Dach, 1 vorn, 2 rechts
export const STUFEN = 8;
const TON = [FARBE.licht, FARBE.lichtSeite, FARBE.schatten].map(f =>
  Array.from({ length: STUFEN + 1 }, (_, s) => mische(f, FARBE.dunst, s / STUFEN)));

export function vieleck(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

// Quader: sichtbar sind Dach, Vorderseite und rechte Seite. farben = [dach, vorn, rechts], linie = Haarlinie ja/nein
export function quader(ctx, x0, y0, z0, x1, y1, z1, farben, linie = true) {
  const a = P(x0, y1, z0), b = P(x1, y1, z0), c = P(x1, y1, z1), d = P(x0, y1, z1);
  const e = P(x1, y0, z0), f = P(x1, y0, z1), g = P(x0, y0, z0);
  vieleck(ctx, [a, b, c, d]); ctx.fillStyle = farben[0]; ctx.fill(); if (linie) ctx.stroke();
  vieleck(ctx, [b, c, f, e]); ctx.fillStyle = farben[2]; ctx.fill(); if (linie) ctx.stroke();
  vieleck(ctx, [g, e, b, a]); ctx.fillStyle = farben[1]; ctx.fill(); if (linie) ctx.stroke();
}

// Fester Zufall (mulberry32)
function zufall(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Stadt bauen: je Grundstück höchstens ein Quader, manchmal mit Aufsatz. Reihenfolge = Malreihenfolge (hinten zuerst, links vor rechts).
export function stadtBauen() {
  const r = zufall(STADT.seed), G = STADT.raster, liste = [];
  const spalten = Math.ceil((STADT.x[1] - STADT.x[0]) / G), reihen = Math.ceil((STADT.z[1] - STADT.z[0]) / G);
  const frei = (x0, x1, z0, z1) => STADT.frei.some(f => x1 > f[0] && x0 < f[1] && z1 > f[2] && z0 < f[3]);
  for (let zi = reihen - 1; zi >= 0; zi--) {
    for (let xi = 0; xi < spalten; xi++) {
      const cx = STADT.x[0] + xi * G, cz = STADT.z[0] + zi * G;
      const w = 5 + r() * 4.6, t = 5 + r() * 4.6, lage = r(), lage2 = r(), hz = r(), leer = r(), auf = r(), aufH = r();
      if (leer < STADT.leer) continue;
      const x0 = cx + 1.6 + lage * (G - 3.2 - w), z0 = cz + 1.6 + lage2 * (G - 3.2 - t);
      if (frei(x0, x0 + w, z0, z0 + t)) continue;
      const h = mix(STADT.hoehe[0], STADT.hoehe[1], hz * hz);
      liste.push(kasten(x0, 0, z0, x0 + w, h, z0 + t, zi, xi));
      if (auf < STADT.aufsatz) {
        const m = 1 + aufH * 1.2;
        liste.push(kasten(x0 + m, h, z0 + m, x0 + w - m * .6, h + 1.2 + aufH * 3, z0 + t - m * .6, zi, xi));
      }
    }
  }
  return liste;
}

function kasten(x0, y0, z0, x1, y1, z1, reihe, spalte) {
  const [sa, sb] = STADT.schatten, h = y1;
  return {
    x0, y0, z0, x1, y1, z1, reihe, spalte,
    // Hüllkasten in der Zeichnung, samt Schatten
    l: x0 + z0 * kx, r: x1 + h * sa + (z1 + h * sb) * kx, o: -(y1 + z1 * ky), u: -(z0 * ky),
    // Schlagschatten auf dem Boden (nur für Quader, die am Boden stehen)
    schatten: y0 > 0 ? null : [P(x1, 0, z0), P(x1 + h * sa, 0, z0 + h * sb), P(x1 + h * sa, 0, z1 + h * sb), P(x0 + h * sa, 0, z1 + h * sb), P(x0, 0, z1), P(x1, 0, z1)]
  };
}

// Stadt malen. sicht = { l, r, o, u } in Zeichnungseinheiten, tiefe = z des Blickpunkts, haeuser = [{ reihe, spalte, malen }]
export function stadtMalen(ctx, liste, sicht, tiefe, zoom, haeuser) {
  const [d0, d1] = STADT.dunst;
  const stufe = z => Math.round(klemme((z - tiefe - d0) / (d1 - d0)) * STUFEN);
  const drin = k => k.r > sicht.l && k.l < sicht.r && k.u > sicht.o && k.o < sicht.u;

  // Schatten zuerst, alle auf den Boden
  ctx.fillStyle = FARBE.schatten;
  for (const k of liste) {
    if (!k.schatten || !drin(k)) continue;
    const s = stufe(k.z0);
    if (s >= STUFEN) continue;
    ctx.globalAlpha = .5 * (1 - s / STUFEN);
    vieleck(ctx, k.schatten); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Haarlinie: aus der Nähe deutlich, in der Übersicht nur ein Hauch
  ctx.lineWidth = 1 / zoom;
  ctx.lineJoin = "round";
  const tinte = klemme((zoom - 4) / 30, .1, .42);
  let h = 0;
  const haus = (reihe, spalte) => {
    while (h < haeuser.length && (haeuser[h].reihe > reihe || (haeuser[h].reihe === reihe && haeuser[h].spalte <= spalte))) haeuser[h++].malen();
  };
  for (const k of liste) {
    haus(k.reihe, k.spalte);
    if (!drin(k)) continue;
    const s = stufe(k.z0);
    ctx.strokeStyle = `rgba(48,48,51,${(tinte * (1 - s / STUFEN)).toFixed(3)})`;
    quader(ctx, k.x0, k.y0, k.z0, k.x1, k.y1, k.z1, [TON[0][s], TON[1][s], TON[2][s]], s < STUFEN - 1);
  }
  haus(-1, 0);
}

export const reiheVon = z => Math.floor((z - STADT.z[0]) / STADT.raster);
export const spalteVon = x => Math.floor((x - STADT.x[0]) / STADT.raster);
