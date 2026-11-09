// Alle sichtbaren Texte der Szene „zusammenarbeit“ (Szene 8, Zusammenarbeit; Drehbuch konzept/drehbuecher/8-zusammenarbeit.md, Stand 09.11.2026). Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau).
// Hier steht nur Text als einfache Daten. Lage und Größe der Karten stehen in zusammenarbeit-mass.js, gebaut wird in zusammenarbeit.js; für Textänderungen muss kein Layoutcode angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (Umlaute direkt schreiben), speichern, Seite neu laden. Jede Zeile der Listen ist eine Zeile auf der Karte (Umbruch von Hand), getrennt für Breitbild (d) und
//    hochkant (n); heute in beiden gleich. Die Zeilen sind kurz, weil das Breitbild die ganze Tafel auf einmal zeigt und das Handy je Halt eine Spalte, beide mit Schrift von mindestens 15 px.
//  - Wird eine Zeile zu breit für ihre Karte oder eine Karte zu hoch für die Tafel, schneidet nichts still ab: `node werkzeug/inhalt-pruefen.mjs zusammenarbeit` misst jede Zeile in der Schrift
//    der Seite und nennt den Befund (beide Formate). Dann anders umbrechen oder kürzen.
//  - Nur Text aus dem Drehbuch: Anrede „Sie“, keine erfundenen Zahlen, Firmen oder Zusagen. Die drei Spaltenköpfe heißen wie die drei Absender der Eröffnung (inhalt/eroeffnung.js, POSTEINGANG).
//  - Halt 8.1 (Fließband): eine Karte, die durch den Prüfrahmen fährt, und der Satz auf dem Balken des Rahmens. Halte 8.2 bis 8.4: je eine Spalte der Tafel mit Kopf und Karte.
export const TEXTE = {
  band: {
    karte: {
      d: ["Ich arbeite vollständig", "remote und nutze", "aktuelle KI-Werkzeuge,", "wo sie helfen."],
      n: ["Ich arbeite vollständig", "remote und nutze", "aktuelle KI-Werkzeuge,", "wo sie helfen."]
    },
    balken: {
      d: ["Entscheidungen und Verantwortung", "bleiben bei mir, und ausgeliefert", "wird nur, was ich geprüft habe."],
      n: ["Entscheidungen und Verantwortung", "bleiben bei mir, und ausgeliefert", "wird nur, was ich geprüft habe."]
    }
  },
  // Tafel: drei Spalten, von links nach rechts (Halte 8.2, 8.3, 8.4)
  tafel: [
    {
      kopf: "Agentur",
      d: ["Ich arbeite mich in Ihr", "bestehendes Projekt mit", "seinen Themes und Plugins", "ein und halte mich an Ihre", "Abläufe und Werkzeuge."],
      n: ["Ich arbeite mich in Ihr", "bestehendes Projekt mit", "seinen Themes und Plugins", "ein und halte mich an Ihre", "Abläufe und Werkzeuge."]
    },
    {
      kopf: "Unternehmen",
      d: ["Als Unternehmen sprechen Sie", "direkt mit mir. Für einfache", "Vorhaben bekommen Sie ein", "Angebot, für größere zuerst", "ein Konzept und, wo es hilft,", "einen Prototyp, an dem Sie", "sehen, wie Ihre Seite wird."],
      n: ["Als Unternehmen sprechen Sie", "direkt mit mir. Für einfache", "Vorhaben bekommen Sie ein", "Angebot, für größere zuerst", "ein Konzept und, wo es hilft,", "einen Prototyp, an dem Sie", "sehen, wie Ihre Seite wird."]
    },
    {
      kopf: "Team",
      d: ["In Ihrem Webteam arbeite", "ich auch angestellt in", "Teilzeit mit, remote und", "gern auf Zeit."],
      n: ["In Ihrem Webteam arbeite", "ich auch angestellt in", "Teilzeit mit, remote und", "gern auf Zeit."]
    }
  ]
};

// Ganzer Satz je Karte (zum Gegenlesen gegen das Drehbuch; die Prüfung vergleicht die Zeilen beider Formate damit)
export const SAETZE = {
  karte: "Ich arbeite vollständig remote und nutze aktuelle KI-Werkzeuge, wo sie helfen.",
  balken: "Entscheidungen und Verantwortung bleiben bei mir, und ausgeliefert wird nur, was ich geprüft habe.",
  tafel: [
    "Ich arbeite mich in Ihr bestehendes Projekt mit seinen Themes und Plugins ein und halte mich an Ihre Abläufe und Werkzeuge.",
    "Als Unternehmen sprechen Sie direkt mit mir. Für einfache Vorhaben bekommen Sie ein Angebot, für größere zuerst ein Konzept und, wo es hilft, einen Prototyp, an dem Sie sehen, wie Ihre Seite wird.",
    "In Ihrem Webteam arbeite ich auch angestellt in Teilzeit mit, remote und gern auf Zeit."
  ]
};

// Prüfung (node werkzeug/inhalt-pruefen.mjs zusammenarbeit): Zeilen ergeben wörtlich den Satz, keine verbotenen Zeichen, jede Zeile passt in ihre Karte, jede Karte auf die Tafel (Schrift der Seite gemessen)
export async function pruefen(ctx) {
  const { MASS } = await import(ctx.basis + "zusammenarbeit-mass.js");
  const s = await import(ctx.basis + "fonts/schibsted.js");
  const bin = atob(s.SCHIBSTED), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const ff = new FontFace("Schibsted Grotesk", u.buffer); await ff.load(); document.fonts.add(ff);
  const cv = document.createElement("canvas").getContext("2d"); cv.font = '500 120px "Schibsted Grotesk"';
  const breite = (l, e) => cv.measureText(l).width / 120 * e;            // Breite einer Zeile in Welteinheiten bei Schrifthöhe e (wie K.print, kern.js printTex)
  const verboten = /[—―]|[\u{1F300}-\u{1FAFF}☀-➿]/u;
  const gleich = (ls, satz, wo) => { if (ls.join(" ") !== satz) ctx.befund(wo, `Zeilen ergeben nicht den Satz des Drehbuchs: „${ls.join(" ")}“`); };
  for (const m of ctx.formate) {
    const M = MASS[m];
    const alle = [...TEXTE.band.karte[m], ...TEXTE.band.balken[m], ...TEXTE.tafel.flatMap(sp => [sp.kopf, ...sp[m]])];
    for (const t of alle) if (verboten.test(t)) ctx.befund("zusammenarbeit " + m, `verbotenes Zeichen in „${t}“`);
    gleich(TEXTE.band.karte[m], SAETZE.karte, "zusammenarbeit " + m + " Karte am Band");
    gleich(TEXTE.band.balken[m], SAETZE.balken, "zusammenarbeit " + m + " Balken");
    TEXTE.tafel.forEach((sp, i) => gleich(sp[m], SAETZE.tafel[i], "zusammenarbeit " + m + " Spalte " + sp.kopf));
    // Karte am Band und Balken des Prüfrahmens
    for (const l of TEXTE.band.karte[m]) { const w = breite(l, M.band.E); if (w > M.band.CW - 2 * M.band.PAD + 1e-3) ctx.befund("zusammenarbeit " + m + " Karte am Band", `Zeile „${l}“ ${w.toFixed(3)} breiter als die Karte (${(M.band.CW - 2 * M.band.PAD).toFixed(3)})`); }
    if (TEXTE.band.karte[m].length !== M.band.NK) ctx.befund("zusammenarbeit " + m + " Karte am Band", `Zeilenzahl ${TEXTE.band.karte[m].length} statt ${M.band.NK} (zusammenarbeit-mass.js rechnet die Höhe aus TEXTE)`);
    for (const l of TEXTE.band.balken[m]) { const w = breite(l, M.band.EB); if (w > 2 * M.band.FO - 2 * M.band.PAD + 1e-3) ctx.befund("zusammenarbeit " + m + " Balken", `Zeile „${l}“ ${w.toFixed(3)} breiter als der Balken (${(2 * M.band.FO - 2 * M.band.PAD).toFixed(3)})`); }
    if ((TEXTE.band.balken[m].length - 1) * 1.22 * M.band.EB + 1.18 * M.band.EB > M.band.LI - .1) ctx.befund("zusammenarbeit " + m + " Balken", "Satz zu hoch für den Balken");
    // Tafel: Kopf und Karte je Spalte
    TEXTE.tafel.forEach((sp, i) => {
      const wo = "zusammenarbeit " + m + " Spalte " + sp.kopf;
      for (const l of sp[m]) { const w = breite(l, M.tafel.E); if (w > M.tafel.CW - 2 * M.tafel.PAD + 1e-3) ctx.befund(wo, `Zeile „${l}“ ${w.toFixed(3)} breiter als die Karte (${(M.tafel.CW - 2 * M.tafel.PAD).toFixed(3)})`); }
      cv.font = '380 240px "Newsreader N4", "Newsreader", serif';
      const wk = cv.measureText(sp.kopf).width / 240 * M.tafel.EK; cv.font = '500 120px "Schibsted Grotesk"';
      if (wk > M.tafel.COLW - .2) ctx.befund(wo, `Spaltenkopf ${wk.toFixed(3)} breiter als die Spalte`);
      if (M.tafel.cardH[i] > M.tafel.maxH + 1e-6) ctx.befund(wo, "Karte höher als die Tafel");
    });
  }
}
