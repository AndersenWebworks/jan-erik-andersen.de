// Szene „shops“ (Gerwing): Layout ohne Text, getrennt vom Wortlaut (inhalt/shops.js). Vier Teile:
//  - SCHILD: Maße der Textträger je Format (Breite der Zeile in Welteinheiten, Schriftgröße e = Geviert in Welteinheiten, Platz in Zeilen); gerwing.js baut Wand, Schilder und Hauswand danach,
//    inhalt/shops.js prüft damit die Textlängen (werkzeug/inhalt-pruefen.mjs shops).
//  - umbrechenDruck, umbrechenKennzeile: Zeilenumbruch mit der Schrift des Typosystems (raumtext.js: typo), Breite in Geviert.
//  - Bildschirme von Laptop und Handy (bildschirm.js: Textur unterwegs, scharfes HTML am Haltepunkt): Elementlisten in Entwurfs-px, zeigen echte Bildschirmfotos des Shops
//    (bilder/shops-laptop.jpg: Produktseite am Desktop, bilder/shops-handy.jpg: dieselbe Seite am Handy).
//  - Lieferschein (seit 10.11.2026 ebenfalls ein Bildschirm: scharfes HTML am Halt, Stempel als Elemente): lieferscheinLayout.
import { typo, AKZENT } from "./raumtext.js";
import { breite, umbrechen } from "./bildschirm.js";

// Textträger. wand: Giebelwand (Halt 1), laptop: Schild hinter der Pflasterfläche (Halt 2), palette: Schild auf dem Steinstapel (Halt 3), hallen: Schriftzug an der Hauswand (Halt 4).
// e ist so gewählt, dass die Schrift am Halt mindestens 15 px groß ist (raumtext.js misst und meldet; haltepunkte-pruefen.mjs berichtet je Halt). kennzeile: Schriftgröße der Kennzeile über dem Titel.
// Gemessen (haltepunkte-pruefen, 10.11.2026): Breitbild laptop e .1 gab 14,3 px, darum .12; hochkant laptop e .19 gab 10,6 px (Fläche jetzt schmaler, Schild e .24), hochkant hallen e .33 gab 11,2 px
// (Haus jetzt 7,0 breit, nur Haus und Terrasse im Bild, e .42).
export const SCHILD = {
  d: { wand: { breite: 4.3, e: .15, zeilen: 6 }, kennzeile: { e: .1 }, titel: { e: .3 }, laptop: { breite: 3.5, e: .12, zeilen: 4 }, palette: { breite: 2.0, e: .09, zeilen: 4 }, hallen: { breite: 5.8, e: .19, zeilen: 5 } },
  n: { wand: { breite: 3.6, e: .23, zeilen: 13 }, kennzeile: { e: .2 }, titel: { e: .36 }, laptop: { breite: 2.7, e: .24, zeilen: 9 }, palette: { breite: 1.95, e: .19, zeilen: 8 }, hallen: { breite: 6.2, e: .42, zeilen: 9 } }
};

// Breite einer Zeile in Geviert mit der Schrift einer Art des Typosystems (wie printTex: Schrift, Gewicht, Laufweite; Versalien für die Kennzeile)
const PXEM = 120;
let mc = null;
const breiteEm = (s, art) => {
  const t = typo(art); if (!mc) mc = document.createElement("canvas").getContext("2d");
  mc.font = `${t.wt} ${PXEM}px ${t.fam}`; mc.letterSpacing = (t.track * PXEM) + "px";
  return mc.measureText(t.caps ? s.toLocaleUpperCase("de-DE") : s).width / PXEM;
};
// Umbruch an Leerzeichen; Ergebnis { zeilen, breit (breiteste Zeile in Geviert) }; art: Art des Typosystems (Vorgabe "text")
export function umbrechenDruck(text, maxEm, art = "text") {
  const zeilen = []; let cur = "";
  for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && breiteEm(t, art) > maxEm) { zeilen.push(cur); cur = w; } else cur = t; }
  if (cur) zeilen.push(cur);
  return { zeilen, breit: Math.max(...zeilen.map(z => breiteEm(z, art))) };
}
// Kennzeile (Eyebrow, Teile mit „ · “ getrennt): bricht nur zwischen den Teilen um, der Trenner steht nie am Zeilenende. Der Einzug des roten Punkts (1,17 em) zählt zur ersten Zeile.
export function umbrechenKennzeile(text, maxEm) {
  const teile = text.split(" · "), zeilen = []; let cur = "";
  for (const w of teile) { const t = cur ? cur + " · " + w : w; if (cur && breiteEm(t, "eyebrow") + (zeilen.length ? 0 : 1.17) > maxEm) { zeilen.push(cur); cur = w; } else cur = t; }
  if (cur) zeilen.push(cur);
  return { zeilen, breit: Math.max(...zeilen.map((z, i) => breiteEm(z, "eyebrow") + (i ? 0 : 1.17))) };
}

// ---------- Bildschirme ----------
// Anzeigefläche in Welteinheiten (gerwing.js: Laptop LW × SHT, Handy PWD × PHG, jeweils ohne Rahmen) und Entwurfsgröße (400 Entwurfs-px je Einheit)
const PXU = 400;
const fl = (w, h) => ({ w, h, W: Math.round(w * PXU), H: Math.round(h * PXU) });
export const SCHIRM = {
  d: { laptop: fl(1.7 - .12, 1.05 - .12), handy: fl(.5 - .06, .94 - .066 - .045) },
  n: { laptop: fl(1.5 - .12, .93 - .12), handy: fl(.5 - .06, .94 - .066 - .045) }
};
const BILD = { laptop: "bilder/shops-laptop.jpg", handy: "bilder/shops-handy.jpg" };
// Laptop: Browserleiste (ohne Adresse), darunter die Produktseite randvoll (Bild füllt die Fläche, Ausschnitt oben)
export function laptopLayout(f) {
  const { W, H } = SCHIRM[f].laptop, bar = 28;
  return [
    { t: "r", x: 0, y: 0, w: W, h: H, f: "#ffffff" },
    { t: "r", x: 0, y: 0, w: W, h: bar, f: "#efefef" },
    { t: "r", x: W * .25, y: bar * .22, w: W * .5, h: bar * .56, r: bar * .28, f: "#dadada" },
    { t: "i", x: 0, y: bar, w: W, h: H - bar, src: BILD.laptop }
  ];
}
// Handy: die mobile Ansicht der Produktseite randvoll
export function handyLayout(f) {
  const { W, H } = SCHIRM[f].handy;
  return [
    { t: "r", x: 0, y: 0, w: W, h: H, f: "#ffffff" },
    { t: "i", x: 0, y: 0, w: W, h: H, src: BILD.handy }
  ];
}

// ---------- Lieferschein ----------
// Entwurfsfläche in px (1 Entwurfs-px ≈ 1 Bildpunkt am Halt, Grundschrift 16 px); Weltbreite je Format (gerwing.js), Höhe aus dem Seitenverhältnis.
// Zeile: Bezeichnung links, Stempel rechts; Anmerkung (n) klein unter der Bezeichnung, erscheint mit dem Stempel. ps[i] 0…1: Fortschritt des Stempels der Zeile i.
// Schriften: kleinste 16 Entwurfs-px (Anmerkung, Hinweis), Bezeichnung 17, Wert 18, Titel 30. Am Halt „laptop“ ist 1 Entwurfs-px in 1366 × 768 rund 0,95 Bildpunkte (Weltbreite d 1,66; mit 1,36 waren es 0,8:
// Schrift 12 px, Befund). Stempel in der Akzentfarbe des Typosystems (raumtext.js AKZENT), wie Strich und Kennzeilenpunkt der Szene.
const INK = a => `rgba(48,48,51,${a})`, ROT = AKZENT;
export const SCHEIN = { W: 344, pad: 18, kopf: 72, zeile: 42, notiz: 20, unten: 12, welt: { d: 1.66, n: 1.62 } };
const zeileH = r => SCHEIN.zeile + (r.n ? SCHEIN.notiz : 0);
export const scheinH = L => SCHEIN.kopf + L.zeilen.reduce((a, r) => a + zeileH(r), 0) + SCHEIN.unten;
export function lieferscheinLayout(L, ps) {
  const { W, pad } = SCHEIN, H = scheinH(L), out = [];
  out.push({ t: "x", x: pad, y: 40, z: 30, wt: 400, ff: "serif", c: INK(.92), s: L.titel });
  out.push({ t: "x", x: W - pad, y: 38, z: 16, wt: 500, ff: "mono", tr: .04, c: "#66666a", s: L.hinweis, al: "r" });
  out.push({ t: "r", x: pad, y: 54, w: W - 2 * pad, h: 2, f: INK(.4) });
  let y = SCHEIN.kopf;
  L.zeilen.forEach((r, i) => {
    const p = ps[i] || 0, bh = 32, by = y + 5, q = 1 - Math.pow(1 - Math.min(1, p / .5), 3), sc = 1 + .5 * (1 - q), al = Math.min(1, p * 3.2);
    out.push({ t: "x", x: pad, y: y + 27, z: 17, wt: 500, ff: "inter", c: INK(p > 0 ? .78 : .6), s: r.l });
    // Platzhalter rechts (gepunktete Linie als feine Linie), verschwindet beim Stempeln
    out.push({ t: "r", x: W - pad - 104, y: y + 31, w: 104, h: 1.5, f: INK(.28), o: 1 - Math.min(1, p * 2.5) });
    const tw = r.chk ? 30 : Math.max(44, breite(r.v, 18, 600, "inter")), bw = tw + 24, cx = W - pad - bw / 2, cy = by + bh / 2, w = bw * sc, h = bh * sc;
    const col = r.chk ? ROT : "rgb(48,48,51)";
    out.push({ t: "r", x: cx - w / 2, y: cy - h / 2, w, h, r: 7 * sc, s: col, sw: 2.4, o: p > 0 ? al : 0 });
    if (r.chk) {
      const d = `M${cx - 9 * sc} ${cy + 1 * sc} L${cx - 2.5 * sc} ${cy + 7.5 * sc} L${cx + 10 * sc} ${cy - 8 * sc}`;
      out.push({ t: "p", d, len: 34 * sc, p: p > 0 ? 1 : 0, s: col, sw: 4, o: al });
    } else out.push({ t: "x", x: cx, y: cy + 6.5 * sc, z: 18 * sc, wt: 600, ff: "inter", c: col, s: r.v, al: "c", o: p > 0 ? al : 0 });
    if (p > .5) { const k = (p - .5) / .5, g = 3 + k * 9; out.push({ t: "r", x: cx - w / 2 - g, y: cy - h / 2 - g, w: w + 2 * g, h: h + 2 * g, r: 10 + k * 5, s: col, sw: 1.6, o: .3 * (1 - k) }); }
    else out.push({ t: "r", x: cx, y: cy, w: 0, h: 0, o: 0 });                    // gleiche Elementfolge in jedem Zustand (stabile Knoten im HTML)
    if (r.n) out.push({ t: "x", x: pad, y: y + SCHEIN.zeile + 13, z: 16, wt: 400, ff: "inter", c: INK(.62), s: r.n, o: Math.min(1, Math.max(0, (p - .5) * 3)) });
    y += zeileH(r);
  });
  return { W, H, el: out };
}

// ---------- Lieferschein als Beleg (Raumfassung shops-raum.js; 13.11.2026) ----------
// Nur Inter (vorher Serifen-Überschrift, Schreibmaschine, Inter), keine Kästchen um die Werte, je Zeile eine Haarlinie darunter, Ziffern in fester Breite und rechtsbündig
// (jede Ziffer in einer Zelle von der Breite der breitesten Ziffer: wie font-variant-numeric tabular-nums, aber auch in der Textur des Bildschirms, die kein tnum kennt).
// Spalten: Bezeichnung links; Zahl und Einheit als ein rechtsbündiger Block an der rechten Kante (13.11.2026, Nachbesserung), Häkchen (rot) bündig daneben; Zeilenabstand der zweiten Zeile 28 Entwurfs-px (1,25), Luft von der Grundlinie zur Haarlinie 11 px. Kleinste Schrift 22 Entwurfs-px, Werte 25: am Halt hallen
// (Lieferschein rund 0,64 Bildpunkte je Entwurfs-px im Breitbild 1440 × 900) 13,8 px, Werte 15,7 px. Die Weltbreite bleibt (1,66), die Höhe wächst mit dem Inhalt (scheinHB).
// Die Fracht-Zeile bricht ihre Bezeichnung um (zweite Zeile unter der ersten), „ganze Steine“ und „Gewicht“ tragen die Anmerkung. Elementfolge in jedem Zustand gleich.
export const BELEG = { W: 344, pad: 18, kopf: 56, zeile: 40, notiz: 28, unten: 8, labelBreit: 150, welt: { d: 1.66, n: 1.62 },
  z: { titel: 28, hinweis: 22, label: 22, wert: 25, einheit: 25, notiz: 22 } };
const trenne = v => { const i = v.indexOf(" "); return i < 0 ? [v, ""] : [v.slice(0, i), v.slice(i + 1)]; };
function belegSatz(L) {
  const z = BELEG.z, zeilen = L.zeilen.map(r => {
    const lab = umbrechen(r.l, z.label, 500, "inter", BELEG.labelBreit), [num, einh] = r.chk ? ["", ""] : trenne(r.v);
    return { r, lab, num, einh, h: BELEG.zeile + (lab.length - 1 + (r.n ? 1 : 0)) * BELEG.notiz };
  });
  return zeilen;
}
export const scheinHB = L => BELEG.kopf + belegSatz(L).reduce((a, q) => a + q.h, 0) + BELEG.unten;
export function lieferscheinBeleg(L, ps) {
  const { W, pad } = BELEG, z = BELEG.z, H = scheinHB(L), rows = belegSatz(L), out = [];
  const zelle = Math.max(...[..."0123456789"].map(d => breite(d, z.wert, 600, "inter")));
  out.push({ t: "x", x: pad, y: 38, z: z.titel, wt: 700, ff: "inter", c: INK(.94), s: L.titel, tr: -.01 });
  out.push({ t: "x", x: W - pad, y: 38, z: z.hinweis, wt: 600, ff: "inter", tr: .08, c: INK(.55), s: L.hinweis.toLocaleUpperCase("de-DE"), al: "r" });
  out.push({ t: "r", x: pad, y: 50, w: W - 2 * pad, h: 2, f: INK(.85) });
  let y = BELEG.kopf;
  rows.forEach((q, i) => {
    const r = q.r, p = ps[i] || 0, yb = y + 29, al = Math.min(1, p * 3.2), ink = INK(.92);
    q.lab.forEach((t, k) => out.push({ t: "x", x: pad, y: yb + k * BELEG.notiz, z: z.label, wt: 500, ff: "inter", c: INK(p > 0 ? .84 : .62), s: t }));
    // Platzhalter rechts (feine Linie), verschwindet beim Stempeln
    out.push({ t: "r", x: W - pad - (r.chk ? 24 : 64), y: yb - 2, w: r.chk ? 24 : 64, h: 1.5, f: INK(.28), o: 1 - Math.min(1, p * 2.5) });
    if (r.chk) {
      const cx = W - pad - 14, cy = yb - 8;
      out.push({ t: "p", d: `M${cx - 11} ${cy + 1} L${cx - 3} ${cy + 9} L${cx + 12} ${cy - 9}`, len: 36, p: Math.min(1, p / .55), s: ROT, sw: 4, o: al });
    } else {
      // Block aus Zahl und Einheit rechtsbündig an der rechten Kante (bündig mit dem Häkchen): Einheit zuletzt, davor die Zahl, jede Ziffer mittig in einer Zelle gleicher Breite
      const xE = W - pad - breite(q.einh, z.einheit, 500, "inter");
      let xr = xE - 8;
      for (let k = q.num.length - 1; k >= 0; k--) {
        const ch = q.num[k], w = /\d/.test(ch) ? zelle : breite(ch, z.wert, 600, "inter");
        out.push({ t: "x", x: xr - w / 2, y: yb, z: z.wert, wt: 600, ff: "inter", c: ink, s: ch, al: "c", o: al }); xr -= w;
      }
      out.push({ t: "x", x: xE, y: yb, z: z.einheit, wt: 500, ff: "inter", c: INK(.78), s: q.einh, o: al });
    }
    if (r.n) out.push({ t: "x", x: pad, y: yb + BELEG.notiz, z: z.notiz, wt: 400, ff: "inter", c: INK(.6), s: r.n, o: Math.min(1, Math.max(0, (p - .5) * 3)) });
    out.push({ t: "r", x: pad, y: y + q.h - .75, w: W - 2 * pad, h: 1.5, f: INK(.16) });
    y += q.h;
  });
  return { W, H, el: out };
}
