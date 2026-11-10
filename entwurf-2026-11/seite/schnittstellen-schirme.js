// Flächen der Szene „schnittstellen“: der Satz der vier Falzseiten des Leporellos (Drucke im Typosystem, seit 10.11.2026), dazu für bildschirm.js (Elementlisten in Entwurfs-px, y nach unten)
// der Website-Bildschirm, das Portal „Sales Center“ und die Login-Tafel. Texte stehen in inhalt/schnittstellen.js, hier nur Layout. Am Halt liegt jede Fläche als scharfes HTML über dem Modell, unterwegs als Textur (bildschirm.js).
//
// Website, Portal und Login-Tafel zeigen eine Desktopseite als Bild ohne Kleinschrift (Balken, Flächen, Symbole): neben der Falzseite stehen sie im Bild zu klein für lesbare Schrift
// (Portal am Halt 3 rund 0,4 Bild-px je Entwurfs-px). Lesbar ist nur, was mindestens 15 px groß ankommt: der Titel „Sales Center“ im Breitbild.
import { breite } from "./bildschirm.js";
import { SEITEN, PORTAL as PT } from "./inhalt/schnittstellen.js";
import { befund } from "./inhalt/befund.js";

const TEXT = "#303033", GRAU = "#66666a", ROT = "#d40235", WEISS = "#ffffff";
const ink = a => `rgba(48,48,51,${a})`;
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });

// ---------- Falzseiten: Drucke im Typosystem (raumtext.js), nicht mehr Bildschirme ----------
// Die Seiten tragen echten Druck (K.print mit typo()), am eigenen Halt liegt das scharfe HTML von raumtext.js darüber. Hier steht nur der Satz: Umbruch nach der Breite der Seite,
// Schriftgröße e in Welteinheiten je Seite und Format (1 em am Halt mindestens 15 px am Bildschirm, gemessen mit haltepunkte-pruefen.mjs bzw. raumtext px), Ränder mx/my.
// Seite 1 und 2 (Leistungssätze) in Georgia (typo „titel“), Seite 3 und 4 (Beleg WBG) in Inter (typo „text“) mit grauer Kopf- bzw. Belegzeile (typo „eyebrow“).
export const SEITE = { d: { W: 440, H: 272 }, n: { W: 440, H: 330 } };                 // Weltmaß der Seiten mal 100 (schnittstellen.js: LW 4,4, LH 2,72 bzw. 3,3)
export const SATZ = {
  d: { mx: .36, my: .34, e: [.215, .215, .178, .178], ek: .132, gap: .07, lh: 1.5 },
  n: { mx: .28, my: .26, e: [.25, .25, .205, .205], ek: .19, gap: .07, lh: 1.45 }
};
const ART = ["titel", "titel", "text", "text"];
const mess = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
// Breite einer Zeile in em wie printTex im Kern (Laufweite je Zeichen, erste Zeile mit Eyebrow-Punkt 1,17 em Einzug)
function emBreite(s, o) { mess.font = `${o.wt} 100px ${o.fam}`; mess.letterSpacing = ((o.track || 0) * 100) + "px"; return mess.measureText(o.caps ? s.toLocaleUpperCase("de-DE") : s).width / 100; }
// Eyebrow-Zeilen brechen nur an „ · “ (Kopf „WBG Pooling · 2023 bis 2025“ hochkant: Name und Zeitraum je eine Zeile), Fließtext an Leerzeichen
function umbruch(text, o, maxEm) {
  const sep = o.punkt ? " · " : " ", w = text.split(o.punkt ? " · " : /\s+/), out = []; let z = "";
  for (const x of w) { const t = z ? z + sep + x : x; if (!z || emBreite(t, o) + (o.punkt && !out.length ? 1.17 : 0) <= maxEm) z = t; else { out.push(z); z = x; } }
  if (z) out.push(z); return out;
}
// Höhe eines Drucks in em wie printTex: padY .1 oben und unten, 1,18 em für die letzte Zeile, dazwischen lh je Zeile
export const druckHoehe = (n, lh) => .2 + (n - 1) * lh + 1.18;
// Satz der Seite k: Blöcke von oben nach unten { art, zeilen, e }; befund, wenn er nicht in die Seite passt
export function seiteSatz(k, fmt, typo, typoZeilen) {
  const P = SEITEN[k], S = SATZ[fmt], LW = SEITE[fmt].W / 100, LH = SEITE[fmt].H / 100, b = LW - 2 * S.mx, bl = [];
  const block = (art, text, e) => { const o = typo(art, art === "text" ? { lh: S.lh } : {}), zeilen = typoZeilen(art, umbruch(text, o, b / e - .32)); bl.push({ art, o, zeilen, e, h: druckHoehe(zeilen.length, o.lh) * e }); };
  if (P.kopf) block("eyebrow", P.kopf, S.ek);
  block(ART[k], P.text, S.e[k]);
  if (P.beleg) block("eyebrow", P.beleg, S.ek);
  const hoch = bl.reduce((a, q) => a + q.h, 0) + S.gap * (bl.length - 1);
  if (hoch > LH - 2 * S.my + 1e-6) befund(`Seite ${k + 1} (${fmt})`, `Satz ${hoch.toFixed(2)} hoch, Platz ${(LH - 2 * S.my).toFixed(2)} (${bl.map(q => q.zeilen.length + " Zeilen").join(", ")})`);
  for (const q of bl) for (const [i, z] of q.zeilen.entries()) { const o = q.o; if ((emBreite(z, o) + .32 + (o.punkt && !i ? 1.17 : 0)) * q.e > b + 1e-6) befund(`Seite ${k + 1} (${fmt})`, `Zeile „${z}“ breiter als die Seite`); }
  return { bloecke: bl, hoch, mx: S.mx, my: S.my, gap: S.gap };
}

// ---------- Website-Bildschirm (Halt 1): Kopfzeile, Überschrift, Text, Knopf, Bild, drei Karten; keine Schrift ----------
export const WEBSITE = { d: { W: 500, H: 313 }, n: { W: 500, H: 313 } };
export function websiteLayout(z, fmt) {
  const { W, H } = WEBSITE[fmt], s = W / 1000, S = H / 625, R = (x, y, w, h, f, r = 0) => ({ t: "r", x: x * s, y: y * S, w: w * s, h: h * S, f, r });
  const out = [R(0, 0, 1000, 625, WEISS), R(60, 46, 118, 22, ink(.85), 2)];
  for (let i = 0; i < 4; i++) out.push(R(600 + i * 88, 52, 62, 10, ink(.4), 5));
  out.push(R(0, 100, 1000, 2, ink(.12)), R(60, 150, 430, 42, ink(.82), 2), R(60, 204, 300, 42, ink(.82), 2));
  [400, 380, 260].forEach((w, i) => out.push(R(60, 276 + i * 24, w, 10, ink(.3), 5)));
  out.push(R(60, 362, 150, 44, ROT, 4), R(90, 379, 90, 10, "rgba(255,255,255,.92)", 5));
  out.push(R(560, 140, 380, 280, ink(.07)), { t: "p", d: `M${560 * s} ${420 * S} L${(560 + 380 * .32) * s} ${(140 + 280 * .45) * S} L${(560 + 380 * .55) * s} ${(140 + 280 * .72) * S} L${(560 + 380 * .7) * s} ${(140 + 280 * .58) * S} L${940 * s} ${420 * S}`, len: 900, p: 1, s: ink(.3), sw: 2.5 * s },
    { t: "k", x: (560 + 380 * .74) * s, y: (140 + 280 * .28) * S, r: 24 * s, f: ink(.18) });
  for (let c = 0; c < 3; c++) { const X = 60 + c * 300; out.push(R(X, 470, 150, 14, ink(.7), 2)); [240, 220, 170].forEach((w, i) => out.push(R(X, 500 + i * 20, w, 8, ink(.26), 4))); }
  out.push(R(0, 590, 1000, 2, ink(.12)));
  return out;
}

// ---------- Portal „Sales Center“ (Halt 3) ----------
// Breitbild: Kopfleiste mit Titel und Anmeldestatus, Seitenleiste, zwei Produktkarten mit 360-Grad-Ansicht, Anbindungen (zwei Statuskarten mit Haken); Beschriftungen als Balken, nur der Titel als Schrift.
// Hochkant (Monitor hochkant): Kopfleiste, eine Produktkarte, zwei Statuskarten; keine Schrift. z.an 0 … 1: die Haken der Anbindungen erscheinen (Halt 4: Kabel stecken).
export const PORTALF = { d: { W: 480, H: 300, titel: 38 }, n: { W: 220, H: 286, titel: 0 } };
function wuerfel(cx, cy, a, sw, c) {
  return [{ t: "p", d: `M${cx - a} ${cy - a * .25} L${cx} ${cy - a * .75} L${cx + a} ${cy - a * .25} L${cx + a} ${cy + a * .65} L${cx} ${cy + a * 1.15} L${cx - a} ${cy + a * .65} Z M${cx - a} ${cy - a * .25} L${cx} ${cy + a * .25} L${cx + a} ${cy - a * .25} M${cx} ${cy + a * .25} L${cx} ${cy + a * 1.15}`, len: 20 * a, p: 1, s: c, sw }];
}
function haken(x, y, r, o) {
  return [{ t: "k", x, y, r, f: ink(.82), o }, { t: "p", d: `M${x - r * .5} ${y} L${x - r * .12} ${y + r * .38} L${x + r * .55} ${y - r * .4}`, len: 3 * r, p: 1, s: WEISS, sw: Math.max(2, r * .24), o }];
}
export function portalLayout(z, fmt) {
  const { W, H, titel } = PORTALF[fmt], out = [{ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS }], an = Math.max(0, Math.min(1, z.an === undefined ? 1 : z.an));
  if (fmt === "d") {
    out.push({ t: "r", x: 0, y: 0, w: W, h: 56, f: ink(.92) }, { t: "r", x: 14, y: 14, w: 28, h: 28, f: ROT, r: 5 });
    out.push(tx(54, 42, titel, 700, "rgba(255,255,255,.95)", PT.titel));
    if (52 + breite(PT.titel, titel, 700, "inter") > W - 70) befund("Portal (d)", "Titel zu breit für die Kopfleiste");
    // Anmeldestatus: Schloss und Balken
    out.push({ t: "r", x: W - 56, y: 22, w: 14, h: 12, s: "rgba(255,255,255,.75)", sw: 2.4, r: 2 }, { t: "p", d: `M${W - 53} 22 L${W - 53} 18 A4 4 0 0 1 ${W - 45} 18 L${W - 45} 22`, len: 20, p: 1, s: "rgba(255,255,255,.75)", sw: 2.4 },
      { t: "r", x: W - 36, y: 24, w: 24, h: 8, f: "rgba(255,255,255,.5)", r: 4 });
    // Seitenleiste
    out.push({ t: "r", x: 0, y: 56, w: 110, h: H - 56, f: ink(.8) });
    PT.menue.forEach((_, i) => {
      const Y = 82 + i * 34, on = i === PT.aktiv;
      if (on) out.push({ t: "r", x: 0, y: Y - 12, w: 110, h: 30, f: "rgba(255,255,255,.16)" }, { t: "r", x: 0, y: Y - 12, w: 4, h: 30, f: ROT });
      out.push({ t: "r", x: 16, y: Y - 4, w: 12, h: 12, f: on ? "rgba(255,255,255,.95)" : "rgba(255,255,255,.4)", r: 2 }, { t: "r", x: 36, y: Y - 1, w: [44, 52, 48, 40][i], h: 7, f: on ? "rgba(255,255,255,.9)" : "rgba(255,255,255,.45)", r: 3.5 });
    });
    // Produktkarten mit 360-Grad-Ansicht
    for (let c = 0; c < 2; c++) {
      const X = 126 + c * 116, Y = 70, w = 104, h = 114;
      out.push({ t: "r", x: X, y: Y, w, h, f: ink(.045), s: ink(.3), sw: 2, r: 6 }, ...wuerfel(X + w / 2, Y + 46, 18, 2.4, ink(.55)),
        { t: "p", d: `M${X + w / 2 - 34} ${Y + 66} A34 10 0 1 0 ${X + w / 2 + 30} ${Y + 61}`, len: 120, p: 1, s: ink(.32), sw: 2 },
        { t: "r", x: X + w - 34, y: Y + 8, w: 26, h: 13, f: ROT, r: 6.5 }, { t: "r", x: X + 12, y: Y + 90, w: [62, 54][c], h: 9, f: ink(.75), r: 4.5 }, { t: "r", x: X + 12, y: Y + 102, w: 36, h: 5, f: ink(.28), r: 2.5 });
    }
    out.push({ t: "r", x: 360, y: 70, w: 104, h: 114, f: ink(.03), s: ink(.18), sw: 2, r: 6 }, { t: "r", x: 372, y: 86, w: 70, h: 8, f: ink(.25), r: 4 }, { t: "r", x: 372, y: 102, w: 54, h: 8, f: ink(.18), r: 4 });
    // Anbindungen: zwei Statuskarten mit Haken
    out.push({ t: "r", x: 126, y: 202, w: 90, h: 10, f: ink(.7), r: 5 });
    for (let i = 0; i < 2; i++) {
      const X = 126 + i * 170, Y = 224, w = 158, h = 62;
      out.push({ t: "r", x: X, y: Y, w, h, s: ink(.4), sw: 2, r: 7 }, ...haken(X + 28, Y + 31, 15, .25 + .75 * an), { t: "r", x: X + 54, y: Y + 20, w: [78, 70][i], h: 10, f: ink(.82), r: 5 }, { t: "r", x: X + 54, y: Y + 37, w: 52, h: 7, f: ink(.4), r: 3.5 });
    }
  } else {
    out.push({ t: "r", x: 0, y: 0, w: W, h: 34, f: ink(.92) }, { t: "r", x: 10, y: 9, w: 16, h: 16, f: ROT, r: 3 }, { t: "r", x: 34, y: 13, w: 84, h: 8, f: "rgba(255,255,255,.85)", r: 4 },
      { t: "r", x: W - 30, y: 12, w: 12, h: 10, s: "rgba(255,255,255,.75)", sw: 2, r: 2 });
    const X = 14, Y = 48, w = W - 28, h = 116;
    out.push({ t: "r", x: X, y: Y, w, h, f: ink(.045), s: ink(.3), sw: 2, r: 6 }, ...wuerfel(X + w / 2, Y + 46, 22, 2.6, ink(.55)),
      { t: "p", d: `M${X + w / 2 - 44} ${Y + 72} A44 12 0 1 0 ${X + w / 2 + 38} ${Y + 66}`, len: 150, p: 1, s: ink(.32), sw: 2 }, { t: "r", x: X + w - 40, y: Y + 10, w: 30, h: 14, f: ROT, r: 7 });
    for (let i = 0; i < 2; i++) {
      const Yc = 178 + i * 52;
      out.push({ t: "r", x: X, y: Yc, w, h: 42, s: ink(.4), sw: 2, r: 7 }, ...haken(X + 22, Yc + 21, 12, .25 + .75 * an), { t: "r", x: X + 44, y: Yc + 13, w: [96, 84][i], h: 9, f: ink(.82), r: 4.5 }, { t: "r", x: X + 44, y: Yc + 27, w: 48, h: 6, f: ink(.4), r: 3 });
    }
  }
  return out;
}

// ---------- Login-Tafel (Halt 4): Titelzeile, zwei Felder, Schaltfläche, Schloss; der Bügel rastet ein (z.buegel 0 offen … 1 zu) ----------
// Weltmaß der Tafel LBW 2,4 × LBH 2,5 (schnittstellen.js); Entwurf 100 px je Einheit
export const LOGIN = { d: { W: 240, H: 250 }, n: { W: 240, H: 250 } };
export function loginLayout(z, fmt) {
  const { W, H } = LOGIN[fmt], s = 100, bu = Math.max(0, Math.min(1, z.buegel || 0)), out = [{ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS }];
  out.push({ t: "r", x: 5, y: 5, w: W - 10, h: H - 10, s: ink(.34), sw: 3, r: 3 }, { t: "r", x: .24 * s, y: .24 * s, w: 100, h: 9, f: ink(.82), r: 4.5 }, { t: "r", x: .24 * s, y: .46 * s, w: W - 48, h: 2, f: ink(.12) });
  for (let i = 0; i < 2; i++) {
    out.push({ t: "r", x: .24 * s, y: (.62 + i * .36) * s, w: W - 48, h: 26, s: ink(.45), sw: 3, r: 2 });
    if (i) for (let d = 0; d < 6; d++) out.push({ t: "k", x: (.4 + d * .17) * s, y: 1.11 * s, r: 2.8, f: ink(.55) });
    else out.push({ t: "r", x: .36 * s, y: .72 * s, w: 90, h: 6, f: ink(.28), r: 3 });
  }
  out.push({ t: "r", x: .24 * s, y: 1.42 * s, w: 86, h: 26, f: ROT, r: 3 }, { t: "r", x: .4 * s, y: 1.52 * s, w: 54, h: 6, f: "rgba(255,255,255,.92)", r: 3 });
  // Schloss: Körper und Bügel (der Bügel steht offen um .3 Einheiten höher und senkt sich beim Einrasten)
  const lx = W - .74 * s, ly = 1.56 * s, hub = (1 - bu) * 22, r = 13;
  out.push({ t: "p", d: `M${lx - r} ${ly + 2 - hub} L${lx - r} ${ly - 10 - hub} A${r} ${r} 0 0 1 ${lx + r} ${ly - 10 - hub} L${lx + r} ${ly + 2 - (bu < 1 ? hub + 8 * (1 - bu) : 0)}`, len: 90, p: 1, s: ink(.82), sw: 7 });
  out.push({ t: "r", x: lx - 27, y: ly, w: 54, h: 40, f: ink(.82), r: 5 }, { t: "k", x: lx, y: ly + 15, r: 4.5, f: WEISS }, { t: "r", x: lx - 1.6, y: ly + 16, w: 3.2, h: 12, f: WEISS });
  return out;
}
