// Alle sichtbaren Texte der Szene „gestaltung“ (Szene 5, Gestaltung; Drehbuch konzept/drehbuecher/5-gestaltung.md, Abschnitt 2, wörtlich).
// Hier steht nur Text als einfache Daten. Wo er auf den Tafeln steht, Umbrüche und Größen rechnet gestaltung-tafeln.js aus der Breite der Tafel; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (typografische Anführungszeichen „ “ und Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - Halt 1 (Deckblatt): der Leistungssatz, erster Satz in der Marke, zweiter darunter in Grotesk. Er steht nur hier, nirgends sonst auf der Seite.
//  - Halt 2 bis 4: je ein Satz auf dem Schriftbrett unter der Ablage, dazu die Bildunterschrift auf der Tafel (Titel und Angabe).
//  - Zu lang? `node werkzeug/inhalt-pruefen.mjs gestaltung` meldet jeden Text, der über seine Fläche ragt (beide Formate), und jede Schrift unter der Mindestgröße.
//  - Keine Auszeichnungen, Preise, Auftraggeber oder Jahreszahlen ergänzen: nichts davon ist belegt (Drehbuch, Hinweise zum Text).
export const TEXTE = {
  leistung: {
    satz1: "Entwurf und Umsetzung aus einer Hand.",
    satz2: "Was gestaltet wird, wird auch genau so gebaut."
  },
  plakat: {
    satz: "Für das Musiktheaterstück „Take the Gloves Off“ habe ich Logo und Styleguide entworfen, ehrenamtlich.",
    titel: "Take the Gloves Off",
    angabe: "Logo und Styleguide, ehrenamtlich"
  },
  werke: {
    satz: "Das Cover für NOVUM und das Ausstellungsmotiv für „100 Jahre Audi“ habe ich gestaltet.",
    novum: { titel: "NOVUM", angabe: "Cover" },
    audi: { titel: "100 Jahre Audi", angabe: "Ausstellungsmotiv" }
  },
  seite: {
    satz: "Auch diese Seite habe ich selbst entworfen und gebaut.",
    titel: "Diese Website",
    link: "Kontakt",
    ziel: "#s=kontakt"                   // wie „Kontakt“ in der Karte der Eröffnung (inhalt/eroeffnung.js, kopfZiele): zur Szene Kontakt
  }
};

// Prüfung (werkzeug/inhalt-pruefen.mjs gestaltung): Satz der Tafeln in beiden Formaten mit den echten Schriften, nichts ragt über seine Tafel, Texte berühren keine Bilder,
// das Schriftbrett trägt höchstens vier Zeilen (hochkant fünf), Schriftgrößen nicht unter der Mindestgröße (Welteinheiten; die Größe im Bild misst haltepunkte-pruefen.mjs bzw. das Prüfskript der Szene),
// keine Geviertstriche, keine Emojis.
export async function pruefen(ctx) {
  const { basis, befund } = ctx;
  const { SCHIBSTED } = await import(basis + "fonts/schibsted.js");
  const bin = atob(SCHIBSTED), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  const fs = [new FontFace("Schibsted Grotesk", buf.buffer), new FontFace("Newsreader N4", `url(${basis}fonts/NewsreaderN4.woff2)`, { weight: "200 800" })];
  for (const f of fs) { await f.load(); document.fonts.add(f); }
  await document.fonts.load('380 120px "Newsreader N4"', "Entwurf");
  const T = await import(basis + "gestaltung-tafeln.js"), mess = T.messer();
  const alle = JSON.stringify(TEXTE);
  if (/—/.test(alle)) befund("gestaltung", "Geviertstrich im Text");
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(alle)) befund("gestaltung", "Emoji im Text");
  for (const N of [false, true]) {
    const f = N ? "n" : "d", m = T.MASSE[f], tf = T.tafeln(N, TEXTE, mess);
    for (const [name, t] of Object.entries(tf)) {
      const wo = `gestaltung ${f} Tafel ${name}`, q = .005;
      for (const b of t.bilder) if (b.u < -q || b.v < -q || b.u + b.w > t.w + q || b.v + b.h > t.h + q) befund(wo, `Bild ${b.id} ragt über die Tafel`);
      for (const B of t.texte) {
        const w = T.breiteVon(B, mess), u0 = B.align === "r" ? B.u - w : B.u, o = T.oben(B), un = T.unten(B);
        if (u0 < -q || u0 + w > t.w + q || o < -q || un > t.h + q) befund(wo, `Text „${B.lines.join(" ")}“ ragt über die Tafel (u ${u0.toFixed(3)} … ${(u0 + w).toFixed(3)}, v ${o.toFixed(3)} … ${un.toFixed(3)}, Tafel ${t.w} × ${t.h.toFixed(3)})`);
        for (const b of t.bilder) if (u0 < b.u + b.w && u0 + w > b.u && o < b.v + b.h && un > b.v) befund(wo, `Text „${B.lines.join(" ")}“ berührt das Bild ${b.id}`);
        if (B.e < (N ? .125 : .11)) befund(wo, `Schrift ${B.e} unter der Mindestgröße`);
      }
    }
    // Texte einer Tafel berühren einander nicht
    for (const [name, t] of Object.entries(tf)) {
      const R = t.texte.map(B => { const w = T.breiteVon(B, mess), u0 = B.align === "r" ? B.u - w : B.u; return [u0 - .03, T.oben(B), u0 + w + .03, T.unten(B), B.lines.join(" ")]; });
      for (let i = 0; i < R.length; i++) for (let k = i + 1; k < R.length; k++) if (R[i][0] < R[k][2] && R[i][2] > R[k][0] && R[i][1] < R[k][3] && R[i][3] > R[k][1]) befund(`gestaltung ${f} Tafel ${name}`, `„${R[i][4]}“ berührt „${R[k][4]}“`);
      for (const B of t.texte) if (T.unten(B) > t.h - (name === "audi" ? .05 : m.M * .6)) befund(`gestaltung ${f} Tafel ${name}`, `„${B.lines.join(" ")}“ zu nah am unteren Rand`);
    }
    // Audi-Tafel liegt auf dem freien Teil der NOVUM-Tafel: sie darf NOVUM und seine Unterschrift nicht verdecken
    { const a = tf.audi, nv = tf.novum, ax0 = a.x0 - nv.x0; for (const r of [...nv.bilder.map(b => [b.u, b.v, b.u + b.w, b.v + b.h]), ...nv.texte.map(B => [B.u, T.oben(B), B.u + T.breiteVon(B, mess), T.unten(B)])]) if (r[0] < ax0 + a.w && r[2] > ax0 && r[1] < a.h && r[3] > 0) befund(`gestaltung ${f}`, "Audi-Tafel verdeckt einen Teil der NOVUM-Tafel"); }
    const br = T.brett(N, TEXTE, mess, N ? 1.96 : 2.6);
    if (br.nMax > (N ? 5 : 4)) befund(`gestaltung ${f} Schriftbrett`, `${br.nMax} Zeilen (höchstens ${N ? 5 : 4})`);
    for (const B of br.texte) { const w = T.breiteVon(B, mess); if (B.u + w > br.w - .02) befund(`gestaltung ${f} Schriftbrett`, `Satz „${B.key}“ zu breit`); }
  }
}
