// Alle sichtbaren Texte der Szene „neuewebsite“ (Szene 1, Neue Website; Drehbuch konzept/drehbuecher/1-neue-website.md, Stand 09.11.2026). Gehört der Szene neuewebsite (SZENENBAU.md, Parallelbau).
// Hier steht nur Text als einfache Daten. Lage, Umbruch und Schriftgröße rechnet neuewebsite.js aus der Breite der Front; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - WAND: der Leistungssatz auf der Rückwand (Halt 1 „wand“). Er bricht im Breitbild in zwei, hochkant in vier Zeilen um.
//  - PROJEKTE: Reihenfolge = Reihenfolge an der Wand von links nach rechts und Reihenfolge der Halte 2 bis 4. Je Projekt Titel (eigene Zeile), Satz, Adresse (rot, Link auf url, neuer Tab),
//    Gerät (monitor, laptop, handy) und Bildschirmfoto (Datei unter bilder/, Desktop-Ansicht für Monitor und Laptop, mobile Ansicht für das Handy; aufgenommen 09.11.2026).
//  - KONTAKT: der kleine Link am rechten Rand der Front unter dem Handy (Halt 4), ohne Satz. Ziel: Szene 9 (Kontakt).
//  - Keine Zahlen, Jahre, Uhrzeiten, Firmennamen oder Zusagen ergänzen, die nicht im Drehbuch stehen (SZENENBAU.md Abschnitt 6). Anrede „Sie“, keine Geviertstriche.
//
// Prüfung: `node werkzeug/inhalt-pruefen.mjs neuewebsite` (Textregeln, Umbruch der Sätze auf der Front und der Wand, Bildschirmflächen beider Formate).
import { SCHIRM, schirmLayout } from "../neuewebsite-schirme.js";

export const WAND = "Vom ersten Gespräch bis zum Livegang aus einer Hand: Konzept, Gestaltung, Technik und Texte. Danach bleibe ich Ihr Ansprechpartner.";

export const PROJEKTE = [
  {
    id: "onkologie", titel: "Onkologie Laatzen", geraet: "monitor",
    satz: "Für die hämatologisch-onkologische Praxis in Laatzen habe ich die Website gebaut und betreue sie.",
    url: "https://onkolaatzen.de/", adresse: "onkolaatzen.de", bild: "bilder/neuewebsite-onkologie.jpg"
  },
  {
    // Titel „Soundhealing Hamburg“, Mindblossom im Satz (Vorschlag des Drehbuchs, Offene Punkte 4; Erik bestätigt oder wünscht „Mindblossom“ im Titel)
    id: "soundhealing", titel: "Soundhealing Hamburg", geraet: "laptop",
    satz: "Für Mindblossom und Soundhealing Hamburg habe ich Website und WooCommerce-Shop gebaut und betreue beides.",
    url: "https://soundhealing-hamburg.de/", adresse: "soundhealing-hamburg.de", bild: "bilder/neuewebsite-soundhealing.jpg"
  },
  {
    id: "baeckerei", titel: "Bäckerei Behrens", geraet: "handy",
    satz: "Für die Bäckerei Behrens in Plau am See habe ich die neue Website gebaut und betreue sie.",
    url: "https://baeckerei-behrens-plau.de/", adresse: "baeckerei-behrens-plau.de", bild: "bilder/neuewebsite-baeckerei.jpg"
  }
];

// Kontakt-Link in Halt 4 (Drehbuch, Offene Punkte 5: Ziel offen; Vorschlag: Szene 9, wie „Kontakt“ in der Kopfzeile der Karte am Monitor der Eröffnung)
export const KONTAKT = { text: "Kontakt", href: "#s=kontakt" };

// Beschriftung der Links für Hilfstechnik (Bildschirm am Halt)
export const LINK_LABEL = p => `${p.titel}: ${p.adresse} öffnen (neuer Tab)`;

export const TEXTE = { WAND, PROJEKTE, KONTAKT };

// ---------- Prüfung (werkzeug/inhalt-pruefen.mjs) ----------
// Bildschirmflächen: Bild und Link je Gerät und Format liegen ganz in der Fläche W × H
export const ELEMENTLISTEN = PROJEKTE.flatMap(p => ["d", "n"].map(f => {
  const S = SCHIRM[p.geraet][f];
  return { wo: `${p.id} ${f}`, W: S.W, H: S.H, liste: () => schirmLayout({ foto: 1 }, p, f, LINK_LABEL(p)) };
}));
export async function pruefen(ctx) {
  const alle = [WAND, KONTAKT.text, ...PROJEKTE.flatMap(p => [p.titel, p.satz, p.adresse])];
  for (const s of alle) {
    if (/—/.test(s)) ctx.befund("Text", `Geviertstrich in „${s}“`);
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s)) ctx.befund("Text", `Emoji in „${s}“`);
    if (/\s{2,}|^\s|\s$/.test(s)) ctx.befund("Text", `überzählige Leerzeichen in „${s}“`);
  }
  for (const p of PROJEKTE) {
    if (!/^https:\/\//.test(p.url)) ctx.befund(p.id, "Adresse ohne https://");
    if (p.url.replace(/^https:\/\//, "").replace(/\/$/, "") !== p.adresse) ctx.befund(p.id, `angezeigte Adresse „${p.adresse}“ passt nicht zu ${p.url}`);
    if (!SCHIRM[p.geraet]) ctx.befund(p.id, `unbekanntes Gerät ${p.geraet}`);
    const r = await fetch(ctx.basis + p.bild, { method: "HEAD" }).catch(() => null);
    if (!r || !r.ok) ctx.befund(p.id, `Bildschirmfoto fehlt: ${p.bild}`);
  }
  if (PROJEKTE.length !== 3) ctx.befund("Projekte", `${PROJEKTE.length} statt 3 Projekte (die Szene hat drei Geräte-Halte)`);
  // Umbruch auf der Front (Schrift der Drucke: Schibsted Grotesk 500, wie kern.js printTex): höchstens so viele Zeilen, wie die Front trägt
  const { FRONT } = await import(ctx.basis + "neuewebsite-schirme.js");
  const f500 = '500 120px "Schibsted Grotesk"';
  // dieselbe Schrift wie die Drucke (kern.js lädt sie aus fonts/schibsted.js); ohne sie wäre der Umbruch mit einer Ersatzschrift gemessen
  try {
    const { SCHIBSTED } = await import(ctx.basis + "fonts/schibsted.js"), bin = Uint8Array.from(atob(SCHIBSTED), c => c.charCodeAt(0));
    const ff = new FontFace("Schibsted Grotesk", bin, { weight: "500" }); await ff.load(); document.fonts.add(ff);
  } catch (e) { ctx.befund("Schrift", "Schibsted Grotesk nicht geladen: " + e.message); }
  const c = document.createElement("canvas").getContext("2d"); c.font = f500;
  const zeilen = (text, maxEm) => { const out = []; let cur = ""; for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && c.measureText(t).width / 120 > maxEm) { out.push(cur); cur = w; } else cur = t; } out.push(cur); return out; };
  for (const fm of ctx.formate) {
    const F = FRONT[fm];
    for (const p of PROJEKTE) {
      const z = zeilen(p.satz, F.breite / F.eS);
      if (z.length > F.zeilenMax) ctx.befund(`${p.id} ${fm}`, `Satz auf der Front ${z.length} Zeilen (höchstens ${F.zeilenMax})`);
      if (c.measureText(p.titel).width / 120 * F.eN > F.breite) ctx.befund(`${p.id} ${fm}`, "Titel breiter als die Front");
      if (c.measureText(p.adresse).width / 120 * F.eA > F.breite) ctx.befund(`${p.id} ${fm}`, "Adresse breiter als die Front");
    }
    const zw = zeilen(WAND, F.wandBreite / F.eW);
    if (zw.length > F.wandZeilen) ctx.befund(`Wand ${fm}`, `Leistungssatz ${zw.length} Zeilen (höchstens ${F.wandZeilen})`);
  }
}
