// Bildschirm der Szene „betreuung“: Plugin-Liste der WordPress-Verwaltung als Elementliste (bildschirm.js zeichnet sie als Textur und als scharfes HTML am Halt).
// Fläche SCHIRM.W × SCHIRM.H Entwurfs-px, entspricht der Anzeige DX × DY = 3,6 × 2,25 Welteinheiten. Texte nur aus inhalt/betreuung.js (bildschirm).
// Drei Zustände (TEXTE-ABNAHME, Szene 6; Erik, 10.11.2026: „eher einen Fehler darstellen … dass durch ein Update was kaputt geht“):
//   1. Schild „Update verfügbar“ springt an der Zeile auf, der Balken läuft durch die Zeile (das Update läuft)
//   2. Fehlerbild im Stil von WordPress: weiße Seite, Kasten mit dem Satz „Es gab einen kritischen Fehler auf Ihrer Website.“
//   3. Die Plugin-Liste ist zurück, das Schild heißt „Wiederhergestellt“ und trägt einen Haken
// Zustand z = { p, g, f, m }: p Schild springt auf (0 … 1, kleiner Überschwung), g Balken (0 … 1), f Fehlerbild deckt (0 … 1), m wiederhergestellt (0 … 1: Fehlerbild weicht, Schild wird zum Haken).
// Ein Layout für beide Formate: Breitbild zeigt den Bildschirm als Teil des Bildes am Halt „titel“ (rund 0,58 Bild-px je Entwurfs-px), hochkant den ganzen Bildschirm am Halt „update“
// (rund 0,57 Bild-px je Entwurfs-px); Schild und Fehlersatz sind so groß gesetzt, dass sie in beiden Fällen mindestens 15 px im Bild haben (haltepunkte-pruefen.mjs misst).
import { TEXTE } from "./inhalt/betreuung.js";
import { breite, umbrechen } from "./bildschirm.js";

export const SCHIRM = { W: 600, H: 375, DX: 3.6, DY: 2.25 };
const ink = a => `rgba(48,48,51,${a})`, ROT = "#d40235", INK = "#303033";
// Raster der Liste in ganzen Entwurfs-px (12.11.2026, Erik: „screenmockup noch sauberer“; vorher Maße in Welteinheiten mit krummen Pixelwerten, Strichstärken von 0,8 bis 2 px):
// eine Strichstärke LW für Rahmen, Kästchen und Linien, zwei Balkenhöhen (Name 8, Text 5), fünf Zeilen im Abstand RH, drei Spalten (Kästchen, Name, Beschreibung) bündig.
const LW = 1.5, RH = 56, R0 = 76, ROWS = [0, 1, 2, 3, 4].map(i => R0 + i * RH), GR = 1;
const SB = 100, KX = 120, NX = 142, DX0 = 272, RE = 590, TOP = 16;                     // Seitenleiste, Spalten, rechter Rand der Liste, Werkzeugleiste
const NAME_W = [92, 80, 98, 74, 86], D1 = [267, 233, 277, 250, 263], D2 = [200, 250, 167, 217, 183];
// Update-Feld: Beschreibungsspalte der zweiten Zeile (zwischen ihren Trennlinien), in Entwurfs-px; Schild und Balken sitzen darin
export const FELD = { x: DX0 - 8, y: ROWS[GR] + 2, w: RE - (DX0 - 8), h: RH - 4 };
// Schild: Pille in Höhe der Namenszeile (Mitte cy = Mitte des Namensbalkens), Schrift 18 px; Fortschrittsbalken darunter, bündig mit der Pille, ohne Überstand
const SCH = { z: 18, zH: 18, wt: 600, pad: 11, h: 26, cy: 20, bh: 6, by: 41, bw: 250, dx: 8 };
// Fehlerbild: Kasten wie die WordPress-Fehlerseite (schmaler Rahmen, Text links, Systemschrift), zwei Zeilen
const FK = { x: 60, y: 62, w: 480, pad: 28, z: 28, wt: 400, lh: 40, col: "#3c434a", rahmen: "#ccd0d4" };
const back = v => { const c1 = 1.70158, c3 = c1 + 1, t = v - 1; return 1 + c3 * t * t * t + c1 * t * t; };
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const bar = (x, y, w, h, a) => ({ t: "r", x, y, w, h, r: h / 2, f: ink(a) });

// Elementliste des Bildschirms zum Zustand z
export function listeLayout(z) {
  const L = [{ t: "r", x: 0, y: 0, w: SCHIRM.W, h: SCHIRM.H, f: "#ffffff" }];
  // Werkzeugleiste oben, Seitenleiste links (dunkel, Menüpunkte hell, „Plugins“ hervorgehoben); beide heller als der Rahmen des Geräts, damit sie nicht in ihn laufen
  L.push({ t: "r", x: 0, y: 0, w: SCHIRM.W, h: TOP, f: ink(.8) });
  L.push({ t: "r", x: 0, y: TOP, w: SB, h: SCHIRM.H - TOP, f: ink(.72) });
  for (let i = 0; i < 11; i++) {
    const Y = 34 + i * 28;
    if (i === 5) L.push({ t: "r", x: 0, y: Y - 9, w: SB, h: 24, f: "rgba(255,255,255,.16)" });
    L.push({ t: "r", x: 16, y: Y, w: [60, 46, 54][i % 3], h: 6, r: 3, f: `rgba(255,255,255,${i === 5 ? .92 : .42})` });
  }
  // Seitentitel und Knopf (auf einer Mittellinie)
  L.push(bar(KX, 30, 84, 13, .82));
  L.push({ t: "r", x: 220, y: 28, w: 77, h: 17, r: 3, s: ink(.5), sw: LW });
  L.push(bar(233, 34, 50, 5, .45));
  // Tabellenkopf: Spaltentitel über Name und Beschreibung, Linie darunter (zugleich obere Linie der ersten Zeile)
  L.push(bar(NX, 62, 50, 5, .32), bar(DX0, 62, 75, 5, .32));
  ROWS.forEach((Y, i) => {
    L.push({ t: "r", x: KX, y: Y + 17, w: 10, h: 10, r: 1.5, s: ink(.5), sw: LW });
    L.push(bar(NX, Y + 18, NAME_W[i], 8, .78));
    L.push(bar(NX, Y + 34, 27, 5, .3), bar(NX + 33, Y + 34, 33, 5, .3));
    L.push(bar(DX0, Y + 15, D1[i], 5, .36));
    L.push(bar(DX0, Y + 26, D2[i], 5, .36));
    L.push(bar(DX0, Y + 37, 103, 5, .22));
  });
  // Linien: eine Stärke, bündig von der Spalte der Kästchen (10 px Abstand zur Seitenleiste) bis zum rechten Rand
  for (let i = 0; i <= ROWS.length; i++) L.push({ t: "r", x: SB + 10, y: R0 + i * RH, w: RE - SB - 10, h: LW, f: ink(i === 0 ? .14 : .1) });
  L.push(...schildLayout(z));
  L.push(...fehlerLayout(z));
  return L;
}

// Schild an der Zeile: Feld wird weiß, rote Pille „Update verfügbar“ springt auf (kleiner Überschwung), Balken läuft durch die Zeile;
// nach dem Fehlerbild (m) wird die Pille dunkel, heißt „Wiederhergestellt“ und trägt einen Haken
function schildLayout(z) {
  const { p = 0, g = 0, f = 0, m = 0 } = z || {}, out = [];
  if (p <= 0) return out;
  const F = FELD, T = TEXTE.bildschirm, twU = breite(T.schild, SCH.z, SCH.wt, "inter"), twH = breite(T.heil, SCH.zH, SCH.wt, "inter");
  out.push({ t: "r", x: F.x, y: F.y, w: F.w, h: F.h, f: "#ffffff" });
  const sc = Math.max(.01, back(cl(p))), ph = SCH.h, hk = cl(m);
  const pwU = twU + 2 * SCH.pad, pwH = twH + 2 * SCH.pad + SCH.h * .62, pw = pwU + (pwH - pwU) * hk;
  const cy = F.y + SCH.cy, x0 = F.x + SCH.dx;
  const w = Math.min(pw * sc, F.w - 2 * SCH.dx), h = ph * Math.min(sc, 1.12);
  // Pille: Rot für das Update, Tinte für den wiederhergestellten Stand (Rot bleibt dem Weg und dem Alarm)
  out.push({ t: "r", x: x0, y: cy - h / 2, w, h, r: h / 2, f: hk < .5 ? ROT : INK });
  const tz = SCH.z * sc, ty = cy + SCH.z * .36 * sc;
  if (hk < .5) out.push({ t: "x", x: x0 + w / 2, y: ty, z: tz, wt: SCH.wt, c: "#ffffff", s: T.schild, ff: "inter", al: "c", o: 1 - cl(hk * 2) });
  else {
    // Haken links in der Pille, Text rechts daneben
    const k = SCH.h / 30, hx = x0 + SCH.pad + 7 * k, ha = cl((hk - .5) / .5);
    out.push({ t: "p", d: `M${hx - 6 * k} ${cy + .3 * k} L${hx - 1.5 * k} ${cy + 5 * k} L${hx + 6.8 * k} ${cy - 4.5 * k}`, len: 20 * k, p: ha, s: "#ffffff", sw: 4 * k, o: ha });
    out.push({ t: "x", x: x0 + SCH.pad + SCH.h * .62, y: cy + SCH.zH * .36 * sc, z: SCH.zH * sc, wt: SCH.wt, c: "#ffffff", s: T.heil, ff: "inter", al: "l", o: ha });
  }
  // Balken: Spur über die Breite des Feldes, rote Füllung wächst, verschwindet mit dem Fehlerbild
  const ba = cl(p) * (1 - cl(f * 1.6)) * (1 - hk);
  if (ba > .01) {
    const bx = F.x + SCH.dx, bw = SCH.bw, by = F.y + SCH.by, bh = SCH.bh;
    out.push({ t: "r", x: bx, y: by, w: bw, h: bh, r: bh / 2, f: ink(.12), o: ba });
    if (g > 0) out.push({ t: "r", x: bx, y: by, w: Math.max(bh, bw * g), h: bh, r: bh / 2, f: ROT, o: ba });
  }
  return out;
}

// Fehlerbild: deckt die Liste (Deckkraft f, weicht mit m), Kasten mit dem Satz in zwei Zeilen
export function fehlerZeilen() { return umbrechen(TEXTE.bildschirm.fehler, FK.z, FK.wt, "inter", FK.w - 2 * FK.pad); }
function fehlerLayout(z) {
  const { f = 0, m = 0 } = z || {}, o = cl(f) * (1 - cl(m * 1.4));
  if (o <= .01) return [];
  const zeilen = fehlerZeilen(), kh = 2 * FK.pad + zeilen.length * FK.lh - (FK.lh - FK.z) * .5;
  const out = [{ t: "r", x: 0, y: 0, w: SCHIRM.W, h: SCHIRM.H, f: "#ffffff", o }];
  out.push({ t: "r", x: FK.x, y: FK.y, w: FK.w, h: kh, f: "#ffffff", s: FK.rahmen, sw: 1.5, o });
  zeilen.forEach((s, i) => out.push({ t: "x", x: FK.x + FK.pad, y: FK.y + FK.pad + FK.z * .82 + i * FK.lh, z: FK.z, wt: FK.wt, c: FK.col, s, ff: "inter", al: "l", o }));
  return out;
}

// Zustände für inhalt-pruefen.mjs: vor dem Schild, Aufspringen (mit Überschwung), Balken halb, Balken voll, Fehlerbild halb und ganz, Wiederherstellung halb und ganz
export const PRUEFZUSTAENDE = [
  { p: 0, g: 0, f: 0, m: 0 }, { p: .5, g: 0, f: 0, m: 0 }, { p: .8, g: 0, f: 0, m: 0 }, { p: 1, g: .5, f: 0, m: 0 }, { p: 1, g: 1, f: 0, m: 0 },
  { p: 1, g: 1, f: .5, m: 0 }, { p: 1, g: 1, f: 1, m: 0 }, { p: 1, g: 1, f: 1, m: .5 }, { p: 1, g: 1, f: 1, m: .7 }, { p: 1, g: 1, f: 1, m: 1 }
];
// Schild in seiner Zeile: Pille (auch im Überschwung), Haken, Text und Balken innerhalb des Feldes; der Fehlerkasten innerhalb der Fläche
export function schildPruefen(z) {
  const out = [], F = FELD;
  for (const e of schildLayout(z)) {
    if (e === undefined || e.t === "p" || (e.o !== undefined && e.o < .5)) continue;
    let x0, x1, y0, y1;
    if (e.t === "r") { x0 = e.x; x1 = e.x + e.w; y0 = e.y; y1 = e.y + e.h; }
    else if (e.t === "x") { const w = breite(e.s, e.z, e.wt, e.ff); x0 = e.al === "l" ? e.x : e.x - w / 2; x1 = x0 + w; y0 = e.y - .75 * e.z; y1 = e.y + .25 * e.z; }
    else continue;
    if (x0 < F.x - .5 || x1 > F.x + F.w + .5 || y0 < F.y - .5 || y1 > F.y + F.h + .5) out.push(`Schild ragt aus seiner Zeile (Zustand ${JSON.stringify(z)}): ${e.t} x ${x0.toFixed(1)}…${x1.toFixed(1)}, y ${y0.toFixed(1)}…${y1.toFixed(1)}; Feld x ${F.x.toFixed(1)}…${(F.x + F.w).toFixed(1)}, y ${F.y.toFixed(1)}…${(F.y + F.h).toFixed(1)}`);
  }
  for (const e of fehlerLayout(z)) {
    if (e.t !== "x") continue;
    const w = breite(e.s, e.z, e.wt, e.ff);
    if (e.x + w > FK.x + FK.w - FK.pad + .5) out.push(`Fehlersatz ragt aus dem Kasten (Zustand ${JSON.stringify(z)}): „${e.s}“ bis x ${(e.x + w).toFixed(1)}, Kasten bis ${(FK.x + FK.w - FK.pad).toFixed(1)}`);
  }
  if (fehlerZeilen().length > 2) out.push(`Fehlersatz braucht ${fehlerZeilen().length} Zeilen (vorgesehen: höchstens 2)`);
  return out;
}
