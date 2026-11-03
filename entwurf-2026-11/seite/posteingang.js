// Posteingang auf dem Tablett: Inhalt für bildschirm.js (Elementliste in Entwurfs-px). Drei Nachrichten, die drei Sätze der Eröffnung.
// Format "d" (quer, 600 × 436): links Liste mit Vorschau, rechts Lesebereich. Format "n" (fast quadratisch, 340 × 355): oben kompakte Liste, darunter Lesebereich.
// Zustand z = { sel: -1|0|1|2 (geöffnet), auf: 0…1 (Inhalt im Lesebereich einblenden), gelesen: [b,b,b], hover: -1|0|1|2, cur: { x, y, o, klick } }.
import { breite, umbrechen } from "./bildschirm.js";

// hochkant (03.11.2026): kleinere Entwurfsfläche bei gleicher Schrift = größere Schrift im Bild (gemessen ≥ 15 px bei 390 × 844)
export const POST = { d: { W: 600, H: 436 }, n: { W: 250, H: 262 } };
const TEXT = "#1a1a18", GRAU = "#66645e", GRAU2 = "#7a7972", LINIE = "#e2e1da", AKZ = "#a83a3a", ROT = "#d40235", WEISS = "#ffffff", PAPIER = "#f7f6f2", HOVER = "#efeee8";
const MAIL = [
  { von: "Agentur", satz: "Agenturen holen mich als Entwickler ins Projekt." },
  { von: "Unternehmen", satz: "Unternehmen arbeiten direkt mit mir." },
  { von: "Team", satz: "Auf Wunsch arbeite ich auch befristet im Team mit." }
];
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const hr = (x, y, w, c = LINIE) => ({ t: "r", x, y, w, h: 1, f: c });
// Anfang des Satzes, der in die Breite passt, mit „…“
function vorschau(satz, z, b) {
  const ws = satz.split(" "); let s = "";
  for (const w of ws) { const t = s ? s + " " + w : w; if (breite(t + "…", z, 400, "inter") > b) break; s = t; }
  return s + "…";
}
const geo = {
  d: { kopf: 56, liste: 250, zeile: 126 },       // Kopfhöhe, Breite der Liste, Höhe einer Zeile
  n: { kopf: 38, liste: 250, zeile: 33 }
};

export function posteingangLayout(z, fmt = "d") {
  const { W, H } = POST[fmt], g = geo[fmt], d = fmt === "d", els = [];
  const sel = z.sel, ung = z.gelesen.filter(b => !b).length, auf = z.auf !== undefined ? z.auf : 1;
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS });
  // Kopf
  els.push({ t: "r", x: 0, y: 0, w: W, h: g.kopf, f: WEISS });
  els.push(tx(d ? 24 : 14, d ? 36 : 26, d ? 20 : 18, 600, TEXT, "Posteingang"));
  els.push(tx(W - (d ? 24 : 14), d ? 35 : 26, d ? 15 : 16, 600, ung ? AKZ : GRAU, ung ? `${ung} neu` : "Alles gelesen", { al: "r" }));
  els.push(hr(0, g.kopf, W));
  // Liste
  const y0 = g.kopf + 1;
  if (d) els.push({ t: "r", x: 0, y: y0, w: g.liste, h: H - y0, f: PAPIER });
  MAIL.forEach((m, i) => {
    const y = y0 + i * g.zeile, ungel = !z.gelesen[i], gew = ungel ? 700 : 500, col = ungel ? TEXT : "#4a4a46", aktiv = sel === i;
    if (aktiv) els.push({ t: "r", x: 0, y, w: g.liste, h: g.zeile, f: d ? WEISS : PAPIER });
    else if (z.hover === i) els.push({ t: "r", x: 0, y, w: g.liste, h: g.zeile, f: HOVER });
    if (aktiv) els.push({ t: "r", x: 0, y, w: 3, h: g.zeile, f: AKZ });
    if (d) {
      if (ungel) els.push({ t: "k", x: 20, y: y + 30, r: 5, f: ROT });
      els.push(tx(38, y + 36, 17, gew, col, m.von));
      els.push(tx(38, y + 64, 15, 400, GRAU, vorschau(m.satz, 15, g.liste - 38 - 14)));
      els.push(hr(0, y + g.zeile - 1, g.liste));
    } else {
      if (ungel) els.push({ t: "k", x: 16, y: y + 17, r: 4.5, f: ROT });
      els.push(tx(32, y + 23, 17, gew, col, m.von));
      els.push(hr(0, y + g.zeile - 1, W));
    }
  });
  if (d) els.push({ t: "r", x: g.liste, y: y0, w: 1, h: H - y0, f: LINIE });
  // Lesebereich
  const lx = d ? g.liste + 1 : 0, ly = d ? y0 : y0 + 3 * g.zeile, lb = W - lx, pad = d ? 24 : 16;
  if (sel < 0) {
    els.push(tx(lx + lb / 2, d ? 250 : ly + 70, 16, 400, GRAU2, "Keine Nachricht geöffnet", { al: "c" }));
  } else if (auf > 0) {
    const m = MAIL[sel], zs = d ? 26 : 19, lh = d ? 34 : 24, b = lb - 2 * pad, o = auf;
    const dy = (1 - auf) * 8, y1 = d ? 100 : ly + 27;
    els.push(tx(lx + pad, y1 + dy, d ? 15 : 16, 400, GRAU, `Von: ${m.von}`, { o }));
    els.push({ t: "r", x: lx + pad, y: y1 + 16 + dy, w: b, h: 1, f: LINIE, o });
    umbrechen(m.satz, zs, 500, "inter", b).forEach((s, k) => els.push(tx(lx + pad, y1 + (d ? 62 : 42) + k * lh + dy, zs, 500, TEXT, s, { o })));
  }
  if (z.cur && z.cur.o > 0) els.push({ t: "cur", x: z.cur.x, y: z.cur.y, o: z.cur.o, klick: z.cur.klick || 0 });
  return els;
}

// Ziele für Mauszeiger und Kamera: Mitten der Listenzeilen und Punkte am Rand der Anzeige
export function posteingangZiele(fmt = "d") {
  const { W, H } = POST[fmt], g = geo[fmt], y0 = g.kopf + 1;
  return {
    zeile: [0, 1, 2].map(i => ({ x: fmt === "d" ? g.liste / 2 : W / 2, y: y0 + (i + .5) * g.zeile })),
    rand: (seite, a) => seite === "unten" ? { x: a * W, y: H } : seite === "links" ? { x: 0, y: a * H } : { x: W, y: a * H }
  };
}
