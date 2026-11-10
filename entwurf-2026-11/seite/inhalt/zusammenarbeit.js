// Alle sichtbaren Texte der Szene „zusammenarbeit“ (Szene 8, Zusammenarbeit). Wortlaut verbindlich aus TEXTE-ABNAHME-2026-11.md (Abschnitt „Szene 8 · Zusammenarbeit“, Stand 10.11.2026).
// Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau). Hier steht nur Text als einfache Daten. Lage und Größe der Karten stehen in zusammenarbeit-mass.js, gebaut wird in zusammenarbeit.js.
//
// So ändern:
//  - Erst den ganzen Satz in SAETZE ändern (Umlaute direkt schreiben), dann die Zeilen in TEXTE so umbrechen, dass sie zusammen wieder genau diesen Satz ergeben. Jede Zeile der Listen ist eine Zeile
//    auf der Karte, getrennt für Breitbild (d) und hochkant (n).
//  - Typografie (raumtext.js, Typosystem): Spaltenköpfe und Satz auf dem Balken in „titel“ (Georgia), Karten in „text“ (Inter). Zeilenabstand und Schrift kommen aus typo(); die Maße rechnen damit.
//  - Wird eine Zeile zu breit für ihre Karte oder eine Karte zu hoch für die Tafel, schneidet nichts still ab: `node werkzeug/inhalt-pruefen.mjs zusammenarbeit` misst jede Zeile in der Schrift
//    des Drucks und nennt den Befund (beide Formate). Dann anders umbrechen.
//  - Nur Text aus TEXTE-ABNAHME: Anrede „Sie“, keine erfundenen Zahlen, Firmen oder Zusagen, keine Kontaktaufforderung (die gibt es nur in der Szene Kontakt). Die Spaltenköpfe bleiben „Agentur“,
//    „Unternehmen“, „Team“ (wie die drei Absender der Eröffnung).
//  - Halt band: Karte am Band (vier Zeilen) und Satz auf dem Balken des Prüfrahmens (drei Zeilen); die Prüfung vergleicht die Zeilenzahl. Halte agentur, unternehmen, team: je eine Spalte der Tafel.
export const SAETZE = {
  karte: "Ich arbeite ganz remote und nehme KI-Werkzeuge dazu, wo sie mir Arbeit abnehmen.",
  balken: "Was die KI vorschlägt, entscheide ich, und raus geht nur, was ich selbst geprüft habe.",
  tafel: [
    "Ich lese mich in Ihr bestehendes Projekt ein und arbeite mit Ihren Abläufen und Werkzeugen. Sie müssen nichts umstellen.",
    "Sie sprechen direkt mit mir. Ist das Vorhaben klar umrissen, bekommen Sie ein Angebot. Wird es größer, erarbeiten wir zuerst ein Konzept und, wo es hilft, einen Prototyp, an dem Sie sehen, wie Ihre Seite wird.",
    "Fehlt Ihrem Webteam eine Hand, arbeite ich mit: in Teilzeit, remote, gern auf Zeit, auch angestellt."
  ]
};
const beide = l => ({ d: l, n: l });
export const TEXTE = {
  band: {
    karte: beide(["Ich arbeite ganz remote", "und nehme KI-Werkzeuge", "dazu, wo sie mir", "Arbeit abnehmen."]),
    balken: beide(["Was die KI vorschlägt,", "entscheide ich, und raus geht nur,", "was ich selbst geprüft habe."])
  },
  // Tafel: drei Spalten, von links nach rechts (Halte agentur, unternehmen, team)
  tafel: [
    { kopf: "Agentur", ...beide(["Ich lese mich in Ihr", "bestehendes Projekt ein", "und arbeite mit Ihren", "Abläufen und Werkzeugen.", "Sie müssen nichts umstellen."]) },
    { kopf: "Unternehmen", ...beide(["Sie sprechen direkt mit mir.", "Ist das Vorhaben klar umrissen,", "bekommen Sie ein Angebot.", "Wird es größer, erarbeiten wir", "zuerst ein Konzept und, wo es", "hilft, einen Prototyp, an dem", "Sie sehen, wie Ihre Seite wird."]) },
    { kopf: "Team", ...beide(["Fehlt Ihrem Webteam eine Hand,", "arbeite ich mit: in Teilzeit,", "remote, gern auf Zeit,", "auch angestellt."]) }
  ]
};
// Zeilenzahl, die TEXTE-ABNAHME für den Halt band vorgibt
export const ZEILEN = { karte: 4, balken: 3 };

// Prüfung (node werkzeug/inhalt-pruefen.mjs zusammenarbeit): Zeilen ergeben wörtlich den Satz, Zeilenzahl am Band, keine verbotenen Zeichen, jede Zeile passt in ihre Karte, jeder Kopf in seine Spalte,
// jede Karte auf die Tafel. Gemessen in der Schrift des Drucks (Typosystem: Inter, Georgia), wie printTex im Kern.
export async function pruefen(ctx) {
  const { MASS } = await import(ctx.basis + "zusammenarbeit-mass.js");
  const { typo } = await import(ctx.basis + "raumtext.js");
  await document.fonts.load('400 120px "Inter"', "Ag");
  const cv = document.createElement("canvas").getContext("2d");
  const breite = (l, e, art) => { const t = typo(art); cv.font = `${t.wt} 120px ${t.fam}`; cv.letterSpacing = (t.track * 120) + "px"; return cv.measureText(l).width / 120 * e; };
  const verboten = /[—―]|[\u{1F300}-\u{1FAFF}☀-➿]|im Web seit|Web-Betreuer|[Ss]chreiben Sie mir|\bdu\b|\bdein/u;
  const gleich = (ls, satz, wo) => { if (ls.join(" ") !== satz) ctx.befund(wo, `Zeilen ergeben nicht den Satz aus TEXTE-ABNAHME: „${ls.join(" ")}“`); };
  for (const m of ctx.formate) {
    const M = MASS[m], A = M.band, T = M.tafel, wo = s => "zusammenarbeit " + m + " " + s;
    const alle = [...TEXTE.band.karte[m], ...TEXTE.band.balken[m], ...TEXTE.tafel.flatMap(sp => [sp.kopf, ...sp[m]])];
    for (const t of alle) if (verboten.test(t)) ctx.befund(wo("Text"), `unzulässiges Zeichen oder Wort in „${t}“`);
    gleich(TEXTE.band.karte[m], SAETZE.karte, wo("Karte am Band"));
    gleich(TEXTE.band.balken[m], SAETZE.balken, wo("Balken"));
    TEXTE.tafel.forEach((sp, i) => gleich(sp[m], SAETZE.tafel[i], wo("Spalte " + sp.kopf)));
    if (TEXTE.band.karte[m].length !== ZEILEN.karte) ctx.befund(wo("Karte am Band"), `Zeilenzahl ${TEXTE.band.karte[m].length} statt ${ZEILEN.karte}`);
    if (TEXTE.band.balken[m].length !== ZEILEN.balken) ctx.befund(wo("Balken"), `Zeilenzahl ${TEXTE.band.balken[m].length} statt ${ZEILEN.balken}`);
    for (const l of TEXTE.band.karte[m]) { const w = breite(l, A.E, "text"); if (w > A.CW - 2 * A.PAD + 1e-3) ctx.befund(wo("Karte am Band"), `Zeile „${l}“ ${w.toFixed(3)} breiter als die Karte (${(A.CW - 2 * A.PAD).toFixed(3)})`); }
    for (const l of TEXTE.band.balken[m]) { const w = breite(l, A.EB, "titel"); if (w > 2 * A.FO - 2 * A.PAD + 1e-3) ctx.befund(wo("Balken"), `Zeile „${l}“ ${w.toFixed(3)} breiter als der Balken (${(2 * A.FO - 2 * A.PAD).toFixed(3)})`); }
    TEXTE.tafel.forEach((sp, i) => {
      for (const l of sp[m]) { const w = breite(l, T.E, "text"); if (w > T.CW - 2 * T.PAD + 1e-3) ctx.befund(wo("Spalte " + sp.kopf), `Zeile „${l}“ ${w.toFixed(3)} breiter als die Karte (${(T.CW - 2 * T.PAD).toFixed(3)})`); }
      const wk = breite(sp.kopf, T.EK, "titel"); if (wk > T.COLW - .2) ctx.befund(wo("Spalte " + sp.kopf), `Spaltenkopf ${wk.toFixed(3)} breiter als die Spalte`);
      if (T.cardH[i] > T.maxH + 1e-6) ctx.befund(wo("Spalte " + sp.kopf), "Karte höher als die Tafel");
    });
  }
}
