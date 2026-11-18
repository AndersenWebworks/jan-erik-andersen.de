// Alle sichtbaren Texte der Szene „neuewebsite“ (Szene 1, Neue Website). Wortlaut: abgenommene Fassung TEXTE-ABNAHME-2026-11.md, Szene 1 (Stand 10.11.2026). Gehört der Szene neuewebsite (SZENENBAU.md, Parallelbau).
// Hier steht nur Text als einfache Daten. Lage, Umbruch und Schriftgröße rechnet neuewebsite.js aus der Breite der Front; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter. Denselben Text im Screenreader-Block von index.html (section#neuewebsite) nachziehen.
//  - KOPF: Eyebrow über dem Leistungssatz (Szenentitel, wie die Überschrift der Szene in index.html und die Karte), Typosystem „eyebrow“ (Versalien, roter Punkt).
//  - WAND: der Leistungssatz auf der Rückwand (Halt „wand“), Typosystem „titel“ (Georgia).
//  - PROJEKTE: Reihenfolge = Reihenfolge an der Wand von links nach rechts und Reihenfolge der Halte onkologie, soundhealing, baeckerei. Je Projekt Titel (Typosystem „titel“), Satz („text“),
//    Adresse („link“, Link auf url, neuer Tab), Gerät (monitor, laptop, handy) und Bildschirmfoto (Datei unter bilder/, WebP in doppelter Auflösung: Desktop 2400 × 1500 für Monitor und Laptop,
//    mobile Ansicht 936 × 2028 für das Handy; frisch von den Live-Seiten am 10.11.2026, tmp/umbau-neuewebsite/shots/shots.mjs und klein2.py).
//  - Keine Zahlen, Jahre, Uhrzeiten, Firmennamen oder Zusagen ergänzen, die nicht in der Textabnahme stehen (SZENENBAU.md Abschnitt 6). Anrede „Sie“, keine Geviertstriche, keine Kontaktaufforderung
//    (die gibt es nur in der Szene Kontakt).
//
// Prüfung: `node werkzeug/inhalt-pruefen.mjs neuewebsite` (Textregeln, Umbruch der Sätze auf der Front und der Wand, Bildschirmflächen beider Formate).
import { SCHIRM, FRONT, schirmLayout } from "../neuewebsite-schirme.js";

export const KOPF = "Neue Website";
// SAETZE: der Leistungssatz als drei einzelne Sätze (die Testfassung neuewebsite-raum.js zeigt sie nacheinander); WAND setzt sie mit einem Leerzeichen zusammen (Wortlaut wie vorher)
export const SAETZE = ["Sie erzählen mir, was Sie vorhaben, und am Ende steht Ihre Website im Netz.", "Alles dazwischen mache ich selbst: Konzept, Gestaltung, Technik, Text.", "Danach bin ich weiter für Sie da."];
export const WAND = SAETZE.join(" ");

export const PROJEKTE = [
  {
    id: "onkologie", titel: "Onkologie Laatzen", geraet: "monitor",
    satz: "Eine Praxis für Hämatologie und Onkologie braucht eine ruhige, klare Seite. In Laatzen habe ich sie gebaut, und ich betreue sie bis heute.",
    url: "https://onkolaatzen.de/", adresse: "onkolaatzen.de", bild: "bilder/neuewebsite-onkologie.webp"
  },
  {
    id: "soundhealing", titel: "Soundhealing Hamburg", geraet: "laptop",
    satz: "Wer mit Klang arbeitet, braucht eine Seite mit Ruhe darin und einen Shop, der einfach funktioniert. Beides habe ich für Mindblossom und Soundhealing Hamburg gebaut und betreue es.",
    url: "https://soundhealing-hamburg.de/", adresse: "soundhealing-hamburg.de", bild: "bilder/neuewebsite-soundhealing.webp"
  },
  {
    id: "baeckerei", titel: "Bäckerei Behrens", geraet: "handy",
    satz: "Die Bäckerei Behrens ist bei mir um die Ecke, in Plau am See. Die neue Website habe ich gebaut.",
    url: "https://baeckerei-behrens-plau.de/", adresse: "baeckerei-behrens-plau.de", bild: "bilder/neuewebsite-baeckerei.webp"
  }
];

// Beschriftung der Links für Hilfstechnik (Bildschirm am Halt)
export const LINK_LABEL = p => `${p.titel}: ${p.adresse} öffnen (neuer Tab)`;

export const TEXTE = { KOPF, WAND, PROJEKTE };

// ---------- Prüfung (werkzeug/inhalt-pruefen.mjs) ----------
// Bildschirmflächen: Bild und Link je Gerät und Format liegen ganz in der Fläche W × H
export const ELEMENTLISTEN = PROJEKTE.flatMap(p => ["d", "n"].map(f => {
  const S = SCHIRM[p.geraet][f];
  return { wo: `${p.id} ${f}`, W: S.W, H: S.H, liste: () => schirmLayout({ foto: 1 }, p, f, LINK_LABEL(p)) };
}));
export async function pruefen(ctx) {
  const alle = [KOPF, WAND, ...PROJEKTE.flatMap(p => [p.titel, p.satz, p.adresse])];
  for (const s of alle) {
    if (/—/.test(s)) ctx.befund("Text", `Geviertstrich in „${s}“`);
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s)) ctx.befund("Text", `Emoji in „${s}“`);
    if (/\s{2,}|^\s|\s$/.test(s)) ctx.befund("Text", `überzählige Leerzeichen in „${s}“`);
    if (/\b(du|dich|dir|dein\w*)\b/i.test(s)) ctx.befund("Text", `Anrede „du“ in „${s}“ (die Seite siezt)`);
  }
  for (const p of PROJEKTE) {
    if (!/^https:\/\//.test(p.url)) ctx.befund(p.id, "Adresse ohne https://");
    if (p.url.replace(/^https:\/\//, "").replace(/\/$/, "") !== p.adresse) ctx.befund(p.id, `angezeigte Adresse „${p.adresse}“ passt nicht zu ${p.url}`);
    if (!SCHIRM[p.geraet]) ctx.befund(p.id, `unbekanntes Gerät ${p.geraet}`);
    const r = await fetch(ctx.basis + p.bild, { method: "HEAD" }).catch(() => null);
    if (!r || !r.ok) ctx.befund(p.id, `Bildschirmfoto fehlt: ${p.bild}`);
  }
  if (PROJEKTE.length !== 3) ctx.befund("Projekte", `${PROJEKTE.length} statt 3 Projekte (die Szene hat drei Geräte-Halte)`);
  // Umbruch auf der Front und der Wand in den Schriften des Typosystems (raumtext.js: Georgia für Titel und Wand, Inter für Satz und Adresse), wie neuewebsite.js
  try { const ff = new FontFace("Inter", `url(${ctx.basis}fonts/Inter.woff2)`, { weight: "100 900" }); await ff.load(); document.fonts.add(ff); }
  catch (e) { ctx.befund("Schrift", "Inter nicht geladen: " + e.message); }
  const c = document.createElement("canvas").getContext("2d");
  const breite = (s, font) => { c.font = font; return c.measureText(s).width / 120; };
  const GEO = '400 120px Georgia, "Times New Roman", serif', INT = '400 120px "Inter", system-ui, sans-serif', INL = '500 120px "Inter", system-ui, sans-serif';
  const zeilen = (text, maxEm, font) => { const out = []; let cur = ""; for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && breite(t, font) > maxEm) { out.push(cur); cur = w; } else cur = t; } out.push(cur); return out; };
  for (const fm of ctx.formate) {
    const F = FRONT[fm];
    for (const p of PROJEKTE) {
      const z = zeilen(p.satz, F.breite / F.eS, INT);
      if (z.length > F.zeilenMax) ctx.befund(`${p.id} ${fm}`, `Satz auf der Front ${z.length} Zeilen (höchstens ${F.zeilenMax})`);
      if (breite(p.titel, GEO) * F.eN > F.breite) ctx.befund(`${p.id} ${fm}`, "Titel breiter als die Front");
      if (breite(p.adresse, INL) * F.eA > F.breite) ctx.befund(`${p.id} ${fm}`, "Adresse breiter als die Front");
    }
    const zw = zeilen(WAND, F.wandBreite / F.eW, GEO);
    if (zw.length > F.wandZeilen) ctx.befund(`Wand ${fm}`, `Leistungssatz ${zw.length} Zeilen (höchstens ${F.wandZeilen})`);
  }
}
