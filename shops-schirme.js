// Bildschirme der Szene Shops (Beleg Gerwing): Laptop und Handy mit den echten Bildschirmfotos des Shops, dazu der Lieferschein als Beleg.
// Kopie aus entwurf-2026-11/seite/shops-schirme.js (19.11.2026), gekürzt auf das, was die Gesamtfassung braucht: SCHIRM, laptopLayout, handyLayout, BELEG, scheinHB, lieferscheinBeleg.
// Geändert: Bilder als WebP (bilder/shops-*.webp), die Häkchen im Lieferschein in Tinte statt Rot (Rot gehört auf der Seite nur Punkt und Linie), keine Abhängigkeit von raumtext.js.
import { breite, umbrechen } from "./bildschirm.js";
import { SHOP } from "./lage.js";

// Anzeigefläche in Welteinheiten (Laptop LW × SHT, Handy PWD × PHG aus lage.js SHOP.lage, jeweils ohne Rahmen) und Entwurfsgröße (400 Entwurfs-px je Einheit)
const PXU = 400;
const fl = (w, h) => ({ w, h, W: Math.round(w * PXU), H: Math.round(h * PXU) });
const schirm = L => ({ laptop: fl(L.LW - .12, L.SHT - .12), handy: fl((L.PWD || .5) - .06, (L.PHG || .94) - .066 - .045) });
export const SCHIRM = { d: schirm(SHOP.lage.d), n: schirm(SHOP.lage.n) };
const BILD = { laptop: "bilder/shops-laptop.webp", handy: "bilder/shops-handy.webp" };
export const BILD_LISTE = Object.values(BILD);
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

// ---------- Lieferschein als Beleg (wie shops-raum.js der Szene) ----------
// Nur Inter, je Zeile eine Haarlinie darunter, Ziffern in fester Breite und rechtsbündig; Bezeichnung links, Zahl und Einheit rechtsbündig, Häkchen bündig daneben.
// ps[i] 0…1: Fortschritt des Stempels der Zeile i. Elementfolge in jedem Zustand gleich.
const INK = a => `rgba(48,48,51,${a})`;
export const BELEG = { W: 344, pad: 18, kopf: 56, zeile: 40, notiz: 28, unten: 8, labelBreit: 150, welt: { d: 1.66, n: 1.62 },
  z: { titel: 28, hinweis: 22, label: 22, wert: 25, einheit: 25, notiz: 22 } };
const trenne = v => { const i = v.indexOf(" "); return i < 0 ? [v, ""] : [v.slice(0, i), v.slice(i + 1)]; };
function belegSatz(L) {
  const z = BELEG.z;
  return L.zeilen.map(r => {
    const lab = umbrechen(r.l, z.label, 500, "inter", BELEG.labelBreit), [num, einh] = r.chk ? ["", ""] : trenne(r.v);
    return { r, lab, num, einh, h: BELEG.zeile + (lab.length - 1 + (r.n ? 1 : 0)) * BELEG.notiz };
  });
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
    out.push({ t: "r", x: W - pad - (r.chk ? 24 : 64), y: yb - 2, w: r.chk ? 24 : 64, h: 1.5, f: INK(.28), o: 1 - Math.min(1, p * 2.5) });
    if (r.chk) {
      const cx = W - pad - 14, cy = yb - 8;
      out.push({ t: "p", d: `M${cx - 11} ${cy + 1} L${cx - 3} ${cy + 9} L${cx + 12} ${cy - 9}`, len: 36, p: Math.min(1, p / .55), s: "#303033", sw: 4, o: al });
    } else {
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
