// Flächen der Szene „schnittstellen“ für bildschirm.js (Elementlisten in Entwurfs-px, y nach unten): die vier Falzseiten des Leporellos, der Website-Bildschirm, das Portal „Sales Center“
// und die Login-Tafel. Texte stehen in inhalt/schnittstellen.js, hier nur Layout. Am Halt liegt jede Fläche als scharfes HTML über dem Modell, unterwegs als Textur (bildschirm.js).
//
// Maßstab: 100 Entwurfs-px je Welteinheit auf den Falzseiten (Seite LW 4,4 breit). `sk` = gemessene Bild-px je Entwurfs-px am eigenen Halt (werkzeug/haltepunkte-pruefen.mjs bzw.
// tmp/schnittstellen/halte-mess.mjs), daraus die Schriftgrößen (Soll im Bild mindestens 15 px, hochkant 15,5 px) und die Trefferfläche des Links (mindestens 44 px im Bild).
// Website, Portal und Login-Tafel zeigen eine Desktopseite als Bild ohne Kleinschrift (Balken, Flächen, Symbole): neben der Falzseite stehen sie im Bild zu klein für lesbare Schrift
// (Portal am Halt 3 rund 0,4 Bild-px je Entwurfs-px). Lesbar ist nur, was mindestens 15 px groß ankommt: der Titel „Sales Center“ im Breitbild.
import { umbrechen, breite } from "./bildschirm.js";
import { SEITEN, PORTAL as PT } from "./inhalt/schnittstellen.js";
import { befund } from "./inhalt/befund.js";

const TEXT = "#303033", GRAU = "#66666a", ROT = "#d40235", WEISS = "#ffffff";
const ink = a => `rgba(48,48,51,${a})`;
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });

// ---------- Falzseiten ----------
// W × H: Entwurfsfläche einer Seite (Weltmaß LW × LH der Seite in schnittstellen.js mal 100). fs: Schriftgröße des Satzes je Seite, fk: Kopfzeile, lh: Zeilenabstand, mx/my: Ränder.
// Gemessene Schrift im Bild (09.11.2026, tmp/schnittstellen/halte-mess.mjs): siehe sk je Seite unten.
export const SEITE = {
  d: { W: 440, H: 272, mx: 30, my: 28, lh: 1.3, fs: [20, 24, 20, 22], fk: 17, linkZ: 22, linkH: 100, sk: .48 },
  n: { W: 440, H: 330, mx: 28, my: 30, lh: 1.3, fs: [27, 30, 25, 27], fk: 22, linkZ: 27, linkH: 80, sk: .6 }
};
export function seiteLayout(k, z, fmt) {
  const S = SEITE[fmt], P = SEITEN[k], out = [], b = S.W - 2 * S.mx, fs = S.fs[k];
  let y = S.my;
  if (P.kopf) {
    y += Math.round(S.fk * .76);
    out.push(tx(S.mx, y, S.fk, 600, GRAU, P.kopf, { tr: .06 }));
    if (breite(P.kopf, S.fk, 600, "inter", .06) > b + .5) befund(`Seite ${k + 1} (${fmt})`, `Kopfzeile „${P.kopf}“ breiter als die Seite`);
    y += Math.round(S.fk * .9);
  }
  const zeilen = umbrechen(P.text, fs, 450, "inter", b);
  zeilen.forEach((s, i) => out.push(tx(S.mx, y + Math.round(fs * .76) + Math.round(i * fs * S.lh), fs, 450, TEXT, s)));
  y += Math.round(fs * .76) + Math.round((zeilen.length - 1) * fs * S.lh) + Math.round(fs * .3);
  if (P.link) {
    const o = Math.max(0, Math.min(1, z.link || 0)), tw = breite(P.link.text, S.linkZ, 600, "inter"), y0 = y + Math.round(fs * .5), h = S.linkH;
    // Link: rote Schrift mit Unterstrich, Trefferfläche über die ganze Zeile (Soll mindestens 44 px im Bild)
    out.push(tx(S.mx, y0 + Math.round(h / 2 + S.linkZ * .36), S.linkZ, 600, ROT, P.link.text, { o }));
    out.push({ t: "r", x: S.mx, y: y0 + Math.round(h / 2 + S.linkZ * .36) + 5, w: tw, h: 2, f: ROT, o });
    out.push({ t: "a", x: S.mx - 10, y: y0, w: tw + 20, h, href: P.link.href, scene: P.link.ziel, label: P.link.text, o });
    y = y0 + h;
  }
  if (y > S.H - S.my * .5 + .5) befund(`Seite ${k + 1} (${fmt})`, `Satz und Link ${y.toFixed(0)} px hoch, die Seite ${S.H} px (bei ${zeilen.length} Zeilen zu ${fs} px)`);
  return out;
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
