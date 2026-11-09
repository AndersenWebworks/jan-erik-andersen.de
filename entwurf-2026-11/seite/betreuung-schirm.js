// Bildschirm der Szene „betreuung“: Plugin-Liste der WordPress-Verwaltung als Elementliste (bildschirm.js zeichnet sie als Textur und als scharfes HTML am Halt).
// Übersetzt aus dem Bestand (betreuung.js bis 09.11.2026, drawList und ovDraw auf der Leinwand): dieselben Balken in denselben Lagen, jetzt in Entwurfs-px
// (Fläche SCHIRM.W × SCHIRM.H, entspricht der Anzeige DX × DY = 3,6 × 2,25 Welteinheiten). Text: nur das Schild aus inhalt/betreuung.js.
// Zustand z = { p, g, m }: p Schild springt auf (0 … 1, mit kleinem Überschwung), g Fortschritt des Balkens (0 … 1), m Schild wird zum Haken (0 … 1).
// Monitore zeigen Desktopseiten auch am Handy: ein Layout für beide Formate.
import { TEXTE } from "./inhalt/betreuung.js";
import { breite } from "./bildschirm.js";

export const SCHIRM = { W: 600, H: 375, DX: 3.6, DY: 2.25 };
const S = SCHIRM.W / SCHIRM.DX;                        // Entwurfs-px je Welteinheit (166,7)
const ink = a => `rgba(48,48,51,${a})`, ROT = "#d40235";
const RH = .34, ROWS = [.5, .84, 1.18, 1.52, 1.86], GR = 1;
// Update-Feld: rechter Teil der zweiten Zeile (Beschreibung und Version), etwas eingerückt (wie im Bestand), in Entwurfs-px
// Zwei Größen des Schilds (Schrift in Entwurfs-px so gewählt, dass sie am Halt im Bild mindestens 15 px hat, gemessen):
// hochkant (Halt „update“, Kamera nah an der Zeile, rund 1 Bild-px je Entwurfs-px) die Zeile wie im Bestand; Breitbild (Halt „titel“, Bildschirm als Teil des Bildes,
// rund 0,58 Bild-px je Entwurfs-px) ein größeres Schild über die ganze Zeilenhöhe, der Balken läuft am Fuß der Zeile.
const FELDER = {
  n: { x: 1.56 * S, y: (ROWS[GR] + .03) * S, w: (3.42 - 1.56) * S, h: (RH - .06) * S },
  d: { x: 1.4 * S, y: ROWS[GR] * S + .5, w: (3.45 - 1.4) * S, h: RH * S - 1 }
};
const SCHILDE = { n: { z: 19, wt: 700, pad: 15, h: 30, bh: 6, by: 38, dx: 10, dy: 4 }, d: { z: 34, wt: 700, pad: 9, h: 49, bh: 5, by: 50.8, dx: 4, dy: 1 } };
export const FELD = FELDER.n;
const back = v => { const c1 = 1.70158, c3 = c1 + 1, t = v - 1; return 1 + c3 * t * t * t + c1 * t * t; };
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const bar = (x, y, w, h, a) => ({ t: "r", x: x * S, y: y * S, w: w * S, h: h * S, r: h * S / 2, f: ink(a) });

// Elementliste des Bildschirms zum Zustand z
export function listeLayout(z, gross = false) {
  const L = [{ t: "r", x: 0, y: 0, w: SCHIRM.W, h: SCHIRM.H, f: "#ffffff" }];
  // Werkzeugleiste oben, Seitenleiste links (dunkel, Menüpunkte hell, „Plugins“ hervorgehoben)
  L.push({ t: "r", x: 0, y: 0, w: SCHIRM.W, h: .09 * S, f: ink(.9) });
  L.push({ t: "r", x: 0, y: .09 * S, w: .6 * S, h: (SCHIRM.DY - .09) * S, f: ink(.8) });
  for (let i = 0; i < 11; i++) {
    const Y = .2 + i * .17;
    if (i === 5) L.push({ t: "r", x: 0, y: (Y - .05) * S, w: .6 * S, h: .14 * S, f: "rgba(255,255,255,.18)" });
    L.push({ t: "r", x: .1 * S, y: Y * S, w: (i % 3 ? .3 : .38) * S, h: .04 * S, r: .02 * S, f: `rgba(255,255,255,${i === 5 ? .9 : .38})` });
  }
  // Seitentitel und Knopf
  L.push(bar(.72, .19, .5, .07, .82));
  L.push({ t: "r", x: 1.32 * S, y: .175 * S, w: .46 * S, h: .1 * S, r: .02 * S, s: ink(.5), sw: .012 * S });
  L.push(bar(1.4, .21, .3, .03, .45));
  // Tabellenkopf
  L.push({ t: "r", x: .66 * S, y: .46 * S, w: (SCHIRM.DX - .7) * S, h: Math.max(1, .006 * S), f: ink(.14) });
  L.push(bar(.84, .405, .3, .03, .32), bar(1.62, .405, .45, .03, .32));
  ROWS.forEach((Y, i) => {
    L.push({ t: "r", x: .71 * S, y: (Y + .085) * S, w: .06 * S, h: .06 * S, s: ink(.5), sw: Math.max(1, .01 * S) });
    L.push(bar(.84, Y + .085, [.56, .48, .6, .44, .52][i], .055, .78));
    L.push(bar(.84, Y + .2, .16, .03, .3), bar(1.04, Y + .2, .2, .03, .3));
    L.push(bar(1.62, Y + .09, [1.6, 1.4, 1.66, 1.5, 1.58][i], .032, .36));
    L.push(bar(1.62, Y + .155, [1.2, 1.5, 1.0, 1.3, 1.1][i], .032, .36));
    L.push(bar(1.62, Y + .235, .62, .026, .22));
    L.push({ t: "r", x: .66 * S, y: (Y + RH) * S, w: (SCHIRM.DX - .7) * S, h: Math.max(1, .005 * S), f: ink(.1) });
  });
  L.push(...schildLayout(z, gross));
  return L;
}

// Schild an der Zeile: Feld wird weiß, rote Pille „Update verfügbar“ springt auf (kleiner Überschwung), Balken läuft durch die Zeile, zum Schluss Kreis mit weißem Haken
function schildLayout(z, gross = false) {
  const { p = 0, g = 0, m = 0 } = z || {}, out = [], SCH = SCHILDE[gross ? "d" : "n"];
  if (p <= 0) return out;
  const F = FELDER[gross ? "d" : "n"], txt = TEXTE.update.schild, tw = breite(txt, SCH.z, SCH.wt, "inter");
  out.push({ t: "r", x: F.x, y: F.y, w: F.w, h: F.h, f: "#ffffff" });
  const sc = Math.max(.01, back(cl(p))), pw0 = tw + 2 * SCH.pad, pw = pw0 + (SCH.h - pw0) * m, ph = SCH.h;
  // Mitte der Pille: beim Schrumpfen zum Kreis bleibt das linke Ende stehen, der Haken steht am Anfang der Zeile
  const cy = F.y + SCH.dy + ph / 2;
  const mx = F.x + SCH.dx + pw / 2;
  const w = Math.min(pw * sc, F.w - 2 * SCH.dx), h = ph * Math.min(sc, (F.h - 2 * SCH.dy) / ph + .02);
  // Aufspringen vom linken Ende aus (der Überschwung reicht nach rechts in die Zeile, nicht über ihren Anfang)
  const x0 = F.x + SCH.dx;
  out.push({ t: "r", x: x0, y: cy - h / 2, w, h, r: h / 2, f: ROT });
  const ta = 1 - cl(m * 6);
  if (ta > .01) out.push({ t: "x", x: x0 + w / 2, y: cy + SCH.z * .36 * sc, z: SCH.z * sc, wt: SCH.wt, c: "#ffffff", s: txt, ff: "inter", al: "c", o: ta });
  const ca = cl((m - .45) / .55);
  if (ca > .01) {
    const k = SCH.h / 30;
    out.push({ t: "p", d: `M${mx - 6 * k} ${cy + .3 * k} L${mx - 1.5 * k} ${cy + 5 * k} L${mx + 6.8 * k} ${cy - 4.5 * k}`, len: 20 * k, p: 1, s: "#ffffff", sw: 4 * k, o: ca });
  }
  // Balken: Spur über die Breite des Feldes, rote Füllung wächst, verschwindet mit dem Haken
  const ba = cl(p) * (1 - cl(m * 1.6));
  if (ba > .01) {
    const bx = F.x + SCH.dx, bw = F.w - 2 * SCH.dx, by = F.y + SCH.by, bh = SCH.bh;
    out.push({ t: "r", x: bx, y: by, w: bw, h: bh, r: bh / 2, f: ink(.12), o: ba });
    if (g > 0) out.push({ t: "r", x: bx, y: by, w: Math.max(bh, bw * g), h: bh, r: bh / 2, f: ROT, o: ba });
  }
  return out;
}

// Zustände für inhalt-pruefen.mjs: vor dem Schild, Aufspringen (mit Überschwung), Balken halb, Haken
export const PRUEFZUSTAENDE = [{ p: 0, g: 0, m: 0 }, { p: .5, g: 0, m: 0 }, { p: .8, g: 0, m: 0 }, { p: 1, g: .5, m: 0 }, { p: 1, g: 1, m: .3 }, { p: 1, g: 1, m: 1 }];
// Schild in seiner Zeile: Pille (auch im Überschwung) und Balken innerhalb des Feldes
export function schildPruefen(z, gross = false) {
  const out = [], F = FELDER[gross ? "d" : "n"];
  for (const e of schildLayout(z, gross)) {
    if (e === undefined || e.t === "p" || (e.o !== undefined && e.o < .5)) continue;
    let x0, x1, y0, y1;
    if (e.t === "r") { x0 = e.x; x1 = e.x + e.w; y0 = e.y; y1 = e.y + e.h; }
    else if (e.t === "x") { const w = breite(e.s, e.z, e.wt, e.ff); x0 = e.x - w / 2; x1 = e.x + w / 2; y0 = e.y - .75 * e.z; y1 = e.y + .25 * e.z; }
    else continue;
    if (x0 < F.x - .5 || x1 > F.x + F.w + .5 || y0 < F.y - 4 || y1 > F.y + F.h + .5) out.push(`Schild ragt aus seiner Zeile (Zustand ${JSON.stringify(z)}): ${e.t} x ${x0.toFixed(1)}…${x1.toFixed(1)}, y ${y0.toFixed(1)}…${y1.toFixed(1)}; Feld x ${F.x.toFixed(1)}…${(F.x + F.w).toFixed(1)}, y ${F.y.toFixed(1)}…${(F.y + F.h).toFixed(1)}`);
  }
  return out;
}
