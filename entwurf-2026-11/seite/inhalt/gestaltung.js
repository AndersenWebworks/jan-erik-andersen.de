// Alle sichtbaren Texte der Szene „gestaltung“ (Szene 5, Gestaltung; verbindlich: TEXTE-ABNAHME-2026-11.md, Abschnitt „Szene 5 · Gestaltung“, wörtlich).
// Hier steht nur Text als einfache Daten. Wo er auf den Tafeln steht, Umbrüche und Größen rechnet gestaltung-tafeln.js aus der Breite der Tafel; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// Reihenfolge der Halte (TEXTE-ABNAHME, 10.11.2026): staffelei (Deckblatt, Leistungssatz), novum (Cover 2008), audi (Motiv 1940er, 2009), plakat (Take the Gloves Off).
// Der frühere Halt „seite“ (diese Website, Link „Kontakt“) ist entfallen (Entscheidung Erik), der frühere Halt „werke“ in novum und audi geteilt.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (typografische Anführungszeichen „ “ und Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Halt 1 (Deckblatt): der Leistungssatz, erster Satz als Titel (Georgia), zweiter darunter als Text (Inter). Er steht nur hier, nirgends sonst auf der Seite.
//  - Halt 2 bis 4: je eine Tafel mit Tafelschrift (angabe als Kicker in Versalien, titel groß) und dem Satz (text), dazu die Bildfläche (Bild oder typografische Tafel).
//  - Zu lang? `node werkzeug/inhalt-pruefen.mjs gestaltung` meldet jeden Text, der über seine Fläche ragt (beide Formate), und jede Schrift unter der Mindestgröße.
//  - Keine Angaben ergänzen, die nicht in TEXTE-ABNAHME stehen.
export const TEXTE = {
  leistung: {
    satz1: "Entwurf und Umsetzung bekommen Sie von mir aus einer Hand.",
    satz2: "Was ich Ihnen vorher zeige, steht hinterher genau so im Netz."
  },
  novum: {
    text: "Angefangen hat es mit Print: Das Designmagazin NOVUM ließ Studierende je einen Buchstaben als Titel gestalten. Mein C lag gedruckt am Kiosk.",
    titel: "NOVUM",
    angabe: "Cover, 2008",
    zeichen: "C"                        // typografische Tafel, solange das Bild des Covers fehlt: der Buchstabe aus dem Satz
  },
  audi: {
    text: "Zum Jubiläum „100 Jahre Audi“ ließ Audi Hamburg uns Studierende zehn Epochen der Firmengeschichte gestalten. Von über 120 Arbeiten wurde mein Motiv für die 1940er ausgezeichnet.",
    titel: "100 Jahre Audi",
    angabe: "Motiv 1940er, 2009",
    zeichen: "1940er"                   // typografische Tafel, solange das Bild des Motivs fehlt: die Epoche aus der Angabe
  },
  plakat: {
    text: "Heute entwerfe ich ganze Erscheinungsbilder. Für das Musiktheaterstück „Take the Gloves Off“ habe ich Logo und Styleguide entworfen, ehrenamtlich.",
    titel: "Take the Gloves Off",
    angabe: "Logo und Styleguide, ehrenamtlich"
  }
};

// Prüfung (werkzeug/inhalt-pruefen.mjs gestaltung): Satz der Tafeln in beiden Formaten mit den echten Schriften (Georgia, Inter, JetBrains Mono wie raumtext.js), nichts ragt über seine Tafel,
// Texte berühren keine Bildfläche und einander nicht, Schriftgrößen nicht unter der Mindestgröße (Welteinheiten; die Größe im Bild misst haltepunkte-pruefen.mjs bzw. raumtext),
// keine Geviertstriche, keine Emojis.
export async function pruefen(ctx) {
  const { basis, befund } = ctx;
  const { SCHIBSTED } = await import(basis + "fonts/schibsted.js");
  const bin = atob(SCHIBSTED), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  const fs = [
    new FontFace("Schibsted Grotesk", buf.buffer),
    new FontFace("Newsreader N4", `url(${basis}fonts/NewsreaderN4.woff2)`, { weight: "200 800" }),
    new FontFace("Inter", `url(${basis}fonts/Inter.woff2)`, { weight: "100 900" }),
    new FontFace("JetBrains Mono", `url(${basis}fonts/JetBrainsMono.woff)`, { weight: "100 900" })
  ];
  for (const f of fs) { await f.load(); document.fonts.add(f); }
  await Promise.all(['380 120px "Newsreader N4"', '400 120px "Inter"', '500 120px "JetBrains Mono"', '400 120px Georgia'].map(f => document.fonts.load(f, "Entwurf")));
  const T = await import(basis + "gestaltung-tafeln.js"), mess = T.messer();
  const alle = JSON.stringify(TEXTE);
  if (/—/.test(alle)) befund("gestaltung", "Geviertstrich im Text");
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(alle)) befund("gestaltung", "Emoji im Text");
  for (const N of [false, true]) {
    const f = N ? "n" : "d", m = T.MASSE[f], tf = T.tafeln(N, TEXTE, mess);
    for (const [name, t] of Object.entries(tf)) {
      const wo = `gestaltung ${f} Tafel ${name}`, q = .005;
      for (const b of t.bilder) if (b.u < -q || b.v < -q || b.u + b.w > t.w + q || b.v + b.h > t.h + q) befund(wo, `Bildfläche ${b.id} ragt über die Tafel`);
      for (const B of t.texte) {
        const w = T.breiteVon(B, mess), u0 = B.align === "r" ? B.u - w : B.u, o = T.oben(B), un = T.unten(B);
        if (u0 < -q || u0 + w > t.w + q || o < -q || un > t.h + q) befund(wo, `Text „${B.lines.join(" ")}“ ragt über die Tafel (u ${u0.toFixed(3)} … ${(u0 + w).toFixed(3)}, v ${o.toFixed(3)} … ${un.toFixed(3)}, Tafel ${t.w} × ${t.h.toFixed(3)})`);
        for (const b of t.bilder) if (u0 < b.u + b.w && u0 + w > b.u && o < b.v + b.h && un > b.v) befund(wo, `Text „${B.lines.join(" ")}“ berührt die Bildfläche ${b.id}`);
        if (B.e < m.min[B.art] - 1e-9) befund(wo, `Schrift ${B.e} (${B.art}) unter der Mindestgröße ${m.min[B.art]}`);
        if (un > t.h - m.M * .6 + 1e-9) befund(wo, `„${B.lines.join(" ")}“ zu nah am unteren Rand`);
      }
      // Texte einer Tafel berühren einander nicht
      const R = t.texte.map(B => { const w = T.breiteVon(B, mess), u0 = B.align === "r" ? B.u - w : B.u; return [u0 - .03, T.oben(B), u0 + w + .03, T.unten(B), B.lines.join(" ")]; });
      for (let i = 0; i < R.length; i++) for (let k = i + 1; k < R.length; k++) if (R[i][0] < R[k][2] && R[i][2] > R[k][0] && R[i][1] < R[k][3] && R[i][3] > R[k][1]) befund(wo, `„${R[i][4]}“ berührt „${R[k][4]}“`);
      if (t.skizze) { const s = t.skizze; if (s[2] - s[0] < .6 || s[3] - s[1] < .8) befund(wo, `Fläche der Skizze zu klein (${(s[2] - s[0]).toFixed(2)} × ${(s[3] - s[1]).toFixed(2)})`); }
    }
  }
}
