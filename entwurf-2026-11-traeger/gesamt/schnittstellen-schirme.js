// Flächen der Szene Schnittstellen für bildschirm.js (Elementlisten in Entwurfs-px, y nach unten): Website-Bildschirm, Portal „Sales Center“ und Login-Tafel.
// Kopie aus entwurf-2026-11/seite/schnittstellen-schirme.js (19.11.2026), Layouts unverändert; weggelassen ist der Satz der Falzseiten (SEITE, SATZ, seiteSatz): die Texte stehen in der Gesamtfassung als HTML.
// Die Flächen zeigen nur Balken, Flächen und Symbole; lesbar ist allein der Titel „Sales Center“ (inhalt/schnittstellen.js PORTAL).
import { breite } from "./bildschirm.js";
import { PORTAL as PT } from "./inhalt/schnittstellen.js";
import { befund } from "./inhalt/befund.js";

// ROT: Akzent der Flächen, in der Gesamtfassung ein Blau (Rot ist nur Punkt und Linie); der Name bleibt wie in der Szene
const TEXT = "#303033", GRAU = "#66666a", ROT = "#5f86c0", WEISS = "#ffffff";
const ink = a => `rgba(48,48,51,${a})`;
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });

// ---------- Website-Bildschirm (Halt 1): Kopfzeile, Überschrift, Text, Knopf, Produktbild, drei Produktkarten; keine Schrift ----------
// Polish P3 (23.11.2026, C6 „graues Wireframe wirkt wie ein Platzhalter“; ein Bildschirmfoto der WBG-Startseite liegt nicht vor): im Stil der Plugin-Liste der Betreuung gezeichnet
// (betreuung-schirm.js: ganze Entwurfs-px, eine Strichstärke LW, Balken mit runden Enden, zwei Grautöne für Titel und Text) statt dicker Blöcke und Bergbild. Das Bild zeigt, was die Seite
// verkauft: einen Mehrwegbehälter mit Griffloch und Rippen, darunter der Bogen der 360-Grad-Ansicht (wie die Produktkarten im Portal), unten drei Produktkarten mit kleinen Behältern.
export const WEBSITE = { d: { W: 500, H: 313 }, n: { W: 500, H: 313 } };
const LW = 1.5;
const balken = (x, y, w, h, a) => ({ t: "r", x, y, w, h, r: h / 2, f: ink(a) });
// Mehrwegbehälter (schräg von vorn rechts): Vorderseite cx − a … cx + .7a, Tiefe nach rechts oben; Griffloch und Rippen auf der Vorderseite
function kiste(cx, cy, a, sw, c, fein) {
  const L = cx - a, Rr = cx + .7 * a, T = cy - .35 * a, B = cy + .65 * a, dx = .45 * a, dy = -.35 * a, g = .5 * a, gh = .13 * a, gx = (L + Rr) / 2 - g / 2, gy = T + .14 * a;
  const out = [{ t: "r", x: L, y: T, w: Rr - L, h: B - T, f: ink(.05) },
    { t: "p", d: `M${L} ${T} L${Rr} ${T} L${Rr} ${B} L${L} ${B} Z M${L} ${T} L${L + dx} ${T + dy} L${Rr + dx} ${T + dy} L${Rr + dx} ${B + dy} L${Rr} ${B} M${Rr} ${T} L${Rr + dx} ${T + dy}`, len: 12 * a, p: 1, s: c, sw }];
  // Öffnung oben (Rand nach innen), Griffloch
  const k = .16;
  out.push({ t: "p", d: `M${L + dx * k + .08 * a} ${T + dy * k} L${Rr + dx * k - .04 * a} ${T + dy * k} L${Rr + dx * (1 - k) - .04 * a} ${T + dy * (1 - k)} L${L + dx * (1 - k) + .08 * a} ${T + dy * (1 - k)} Z`, len: 6 * a, p: 1, s: fein, sw },
    { t: "r", x: gx, y: gy, w: g, h: gh, r: gh / 2, s: c, sw });
  // Rippen auf der Vorderseite
  for (let i = 1; i < 5; i++) { const x = L + (Rr - L) * i / 5; out.push({ t: "p", d: `M${x} ${gy + gh + .12 * a} L${x} ${B - .1 * a}`, len: a, p: 1, s: fein, sw }); }
  return out;
}
export function websiteLayout(z, fmt) {
  const { W, H } = WEBSITE[fmt], out = [{ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS }];
  // Kopfzeile: Zeichen und Name, vier Menüpunkte, Trennlinie
  out.push({ t: "r", x: 24, y: 14, w: 12, h: 12, r: 3, f: ROT }, balken(42, 16, 58, 8, .82));
  [36, 40, 34, 38].forEach((w, i) => out.push(balken(276 + i * 52, 17, w, 6, .38)));
  out.push({ t: "r", x: 0, y: 40, w: W, h: LW, f: ink(.1) });
  // Aufmacher links: Kennzeile, Überschrift in zwei Balken, drei Zeilen Text, Knopf
  out.push(balken(24, 64, 70, 5, .3), balken(24, 80, 190, 15, .82), balken(24, 101, 140, 15, .82));
  [196, 182, 120].forEach((w, i) => out.push(balken(24, 128 + i * 11, w, 5, .3)));
  out.push({ t: "r", x: 24, y: 172, w: 84, h: 22, r: 11, f: ROT }, { t: "r", x: 40, y: 180, w: 52, h: 6, r: 3, f: "rgba(255,255,255,.92)" });
  // Produktbild rechts: Karte mit Behälter, Bogen der 360-Grad-Ansicht, Schild
  const cx = 372, cy = 128;
  out.push({ t: "r", x: 266, y: 56, w: 210, h: 148, r: 8, f: ink(.03), s: ink(.2), sw: LW });
  out.push(...kiste(cx - 6, cy - 4, 46, LW, ink(.62), ink(.32)));
  out.push({ t: "p", d: `M${cx - 64} ${cy + 46} A66 13 0 1 0 ${cx + 60} ${cy + 41}`, len: 260, p: 1, s: ink(.3), sw: LW },
    { t: "p", d: `M${cx + 52} ${cy + 36} L${cx + 60} ${cy + 41} L${cx + 52} ${cy + 47}`, len: 30, p: 1, s: ink(.3), sw: LW },
    { t: "r", x: 438, y: 66, w: 28, h: 12, r: 6, f: ROT });
  // Trennlinie und drei Produktkarten
  out.push({ t: "r", x: 24, y: 222, w: W - 48, h: LW, f: ink(.1) });
  for (let c = 0; c < 3; c++) {
    const X = 24 + c * 154, Y = 236;
    out.push({ t: "r", x: X, y: Y, w: 142, h: 60, r: 6, s: ink(.3), sw: LW }, ...kiste(X + 26, Y + 32, 14, LW, ink(.55), ink(.28)),
      balken(X + 54, Y + 18, [62, 54, 66][c], 7, .78), balken(X + 54, Y + 32, 48, 5, .3), balken(X + 54, Y + 42, 34, 5, .3));
  }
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
