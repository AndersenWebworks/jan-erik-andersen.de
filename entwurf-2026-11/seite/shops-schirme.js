// Szene „shops“ (Gerwing): Layout ohne Text, getrennt vom Wortlaut (inhalt/shops.js). Drei Teile:
//  - SCHILD: Maße der Textträger je Format (Breite der Zeile in Welteinheiten, Schriftgröße e = Geviert in Welteinheiten, Platz in Zeilen); gerwing.js baut Wand, Schilder und Hauswand danach,
//    inhalt/shops.js prüft damit die Textlängen (werkzeug/inhalt-pruefen.mjs shops).
//  - umbrechenDruck: Zeilenumbruch mit der Schrift der Drucke (kern.js printTex: Schibsted Grotesk 500), Breite in Geviert.
//  - Bildschirme von Laptop und Handy (bildschirm.js: Textur unterwegs, scharfes HTML am Haltepunkt): Elementlisten in Entwurfs-px, zeigen die echten Bildschirmfotos des Shops (bilder/bilder.js).
import { BILDER } from "./bilder/bilder.js";

// Textträger. wand: Giebelwand (Halt 1), laptop: Schild hinter der Pflasterfläche (Halt 2), palette: Schild auf dem Steinstapel (Halt 3), hallen: Schriftzug an der Hauswand (Halt 4),
// kontakt: Kontaktzeile unter dem Schriftzug. Gemessen am Haltepunkt (haltepunkte-pruefen.mjs, eigenes Messskript): Schrift im Bild mindestens 16 px (Drehbuch: Schilder ab 16 px, Wand 18,5 px hochkant).
export const SCHILD = {
  d: { wand: { breite: 4.3, e: .15, zeilen: 6 }, laptop: { breite: 5.0, e: .22, zeilen: 4 }, palette: { breite: 2.08, e: .125, zeilen: 4 }, hallen: { breite: 7.2, e: .34, zeilen: 6 }, kontakt: { breite: 7.2, e: .26 } },
  n: { wand: { breite: 3.5, e: .24, zeilen: 13 }, laptop: { breite: 3.4, e: .31, zeilen: 8 }, palette: { breite: 2.12, e: .195, zeilen: 8 }, hallen: { breite: 5.1, e: .35, zeilen: 9 }, kontakt: { breite: 5.1, e: .26 } }
};

// Breite einer Zeile in Geviert (wie printTex: 500 120px "Schibsted Grotesk" bzw. für font "serif" 300 120px "Newsreader", ohne Laufweite)
const PXEM = 120;
let mc = null;
const breiteEm = (s, font) => { if (!mc) mc = document.createElement("canvas").getContext("2d"); mc.font = font === "serif" ? `300 ${PXEM}px "Newsreader"` : `500 ${PXEM}px "Schibsted Grotesk"`; return mc.measureText(s).width / PXEM; };
// Umbruch an Leerzeichen; Ergebnis { zeilen, breit (breiteste Zeile in Geviert) }
export function umbrechenDruck(text, maxEm, font) {
  const zeilen = []; let cur = "";
  for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && breiteEm(t, font) > maxEm) { zeilen.push(cur); cur = w; } else cur = t; }
  if (cur) zeilen.push(cur);
  return { zeilen, breit: Math.max(...zeilen.map(z => breiteEm(z, font))) };
}

// ---------- Bildschirme ----------
// Anzeigefläche in Welteinheiten (gerwing.js: Laptop LW × SHT, Handy PWD × PHG, jeweils ohne Rahmen) und Entwurfsgröße (400 Entwurfs-px je Einheit)
const PXU = 400;
const fl = (w, h) => ({ w, h, W: Math.round(w * PXU), H: Math.round(h * PXU) });
export const SCHIRM = {
  d: { laptop: fl(1.7 - .12, 1.05 - .12), handy: fl(.5 - .06, .94 - .066 - .045) },
  n: { laptop: fl(1.5 - .12, .93 - .12), handy: fl(.5 - .06, .94 - .066 - .045) }
};
const src = k => BILDER[k] ? "data:image/jpeg;base64," + BILDER[k] : "";
// Bildschirmfotos: prod 1185 × 496 (Produktseite Pflastersteine), order 805 × 575 (Abmessungen, Warenkorb, Muster)
const FOTO = { prod: [1185, 496], order: [805, 575] };
// Laptop: Browserleiste (ohne Adresse), darunter die Produktseite in voller Breite, darunter weiß
export function laptopLayout(f) {
  const { W, H } = SCHIRM[f].laptop, bar = 32, ih = Math.min(H - bar - 12, W * FOTO.prod[1] / FOTO.prod[0]);
  return [
    { t: "r", x: 0, y: 0, w: W, h: H, f: "#ffffff" },
    { t: "r", x: 0, y: 0, w: W, h: bar, f: "#efefef" },
    { t: "r", x: W * .25, y: bar * .22, w: W * .5, h: bar * .56, r: bar * .28, f: "#d8d8d8" },
    { t: "i", x: 0, y: bar + 12, w: W, h: ih, src: src("prod") }
  ];
}
// Handy: das ganze Bild der Bestellung (Abmessungen, Warenkorb, Muster) in voller Breite, mittig
export function handyLayout(f) {
  const { W, H } = SCHIRM[f].handy, ih = Math.min(H, W * FOTO.order[1] / FOTO.order[0]);
  return [
    { t: "r", x: 0, y: 0, w: W, h: H, f: "#ffffff" },
    { t: "i", x: 0, y: (H - ih) / 2, w: W, h: ih, src: src("order") }
  ];
}
