// Texte der Szene „werdegang“ (Szene 7, Werdegang; Drehbuch konzept/drehbuecher/7-werdegang.md, freigegeben bis 09.11.2026). Hier steht nur Text als einfache Daten; Lage, Größe und Ablauf
// rechnet werdegang.js. Alle Sätze wörtlich aus dem Drehbuch, Abschnitt 2 (nichts ergänzt, keine weiteren Jahreszahlen: Zeiträume nur, wo sie im Drehbuch stehen).
//
// So ändern:
//  - Satz ändern: `satz` ändern UND die Zeilen `d` (Breitbild) und `n` (hochkant) so umbrechen, dass sie zusammen wieder genau den Satz ergeben (Zeilen werden mit einem Leerzeichen
//    verbunden; endet eine Zeile mit „-“, ohne Leerzeichen, z. B. „Pro-“ + „Framework“). `node werkzeug/inhalt-pruefen.mjs werdegang` prüft das und meldet jeden Unterschied.
//  - Setzstufe (`stufe`): trägt nur den Stationsnamen und den belegten Zeitraum, Teile mit „ · “ getrennt; `stufeN` ist der Umbruch hochkant (Zeilen werden mit „ · “ verbunden).
//  - Zu lange Zeilen schneidet nichts still ab: werdegang.js meldet in der Konsole „[inhalt] werdegang …“, wenn eine Zeile über die Setzstufe (bzw. die Trittfläche) hinausläuft. Dann anders umbrechen.
//  - Die Reihenfolge der Stufen ist die Reihenfolge der Halte 7.1 bis 7.5 (unten die älteste Station); die Übersicht „Womit ich arbeite“ ist Halt 7.6 auf der obersten Trittfläche.
//  - Keine Zahlen, Firmennamen, Zeiträume oder Zusagen erfinden (SZENENBAU.md, Abschnitt 6).

export const TITEL = "Werdegang";

export const STUFEN = [
  {
    halt: "7.1", stufe: "Pixel Arrays · HTK Hamburg",
    satz: "Angefangen habe ich mit Gestaltung: Mit Pixel Arrays war ich zum ersten Mal selbstständig, mit Webdesign und Fansites für Spiele. Dazu kam das Zertifikat in Multimedia Design bei der HTK Hamburg.",
    d: ["Angefangen habe ich mit Gestaltung: Mit Pixel Arrays war ich zum ersten", "Mal selbstständig, mit Webdesign und Fansites für Spiele. Dazu kam das", "Zertifikat in Multimedia Design bei der HTK Hamburg."],
    n: ["Angefangen habe ich mit", "Gestaltung: Mit Pixel", "Arrays war ich zum ersten", "Mal selbstständig, mit", "Webdesign und Fansites für", "Spiele. Dazu kam das", "Zertifikat in Multimedia", "Design bei der HTK", "Hamburg."]
  },
  {
    halt: "7.2", stufe: "Gamersunity · PahuPahu · Games",
    satz: "Bei Gamersunity habe ich Portale für Spielefansites gestaltet, Redaktion gemacht und Verantwortung für ein Team getragen. Eigene Spielprototypen entstanden als PahuPahu in Flash und Haxe, später kam Qualitätssicherung bei Goodgame Studios und Deep Silver FISHLABS dazu.",
    d: ["Bei Gamersunity habe ich Portale für Spielefansites gestaltet, Redaktion", "gemacht und Verantwortung für ein Team getragen. Eigene Spielprototypen", "entstanden als PahuPahu in Flash und Haxe, später kam Qualitätssicherung", "bei Goodgame Studios und Deep Silver FISHLABS dazu."],
    n: ["Bei Gamersunity habe ich", "Portale für Spielefansites", "gestaltet, Redaktion", "gemacht und Verantwortung", "für ein Team getragen.", "Eigene Spielprototypen", "entstanden als PahuPahu in", "Flash und Haxe, später kam", "Qualitätssicherung bei", "Goodgame Studios und Deep", "Silver FISHLABS dazu."]
  },
  {
    halt: "7.3", stufe: "MediaPunk · Commodule · YOOtheme", stufeN: ["MediaPunk · Commodule", "YOOtheme"],
    satz: "Danach habe ich Websites für Künstler und Entertainer gebaut (MediaPunk) und Onlineshops (Commodule). Kurz war ich außerdem im Produktsupport bei YOOtheme, dessen Pro-Framework ich bis heute einsetze.",
    d: ["Danach habe ich Websites für Künstler und Entertainer gebaut (MediaPunk)", "und Onlineshops (Commodule). Kurz war ich außerdem im Produktsupport bei", "YOOtheme, dessen Pro-Framework ich bis heute einsetze."],
    n: ["Danach habe ich Websites", "für Künstler und", "Entertainer gebaut", "(MediaPunk) und", "Onlineshops (Commodule).", "Kurz war ich außerdem im", "Produktsupport bei", "YOOtheme, dessen", "Pro-Framework ich bis", "heute einsetze."]
  },
  {
    halt: "7.4", stufe: "Tangram · 2017 bis 2023 · Andersen Webworks · seit 2018", stufeN: ["Tangram · 2017 bis 2023", "Andersen Webworks · seit 2018"],
    satz: "Bei der Werbeagentur Tangram war ich von 2017 bis 2023 Frontend-Entwickler, unter anderem für Nissen, EMPORE und das Shop-Frontend von BIG Arbeitsschutz. Seit 2018 arbeite ich daneben selbstständig als Andersen Webworks.",
    d: ["Bei der Werbeagentur Tangram war ich von 2017 bis 2023 Frontend-", "Entwickler, unter anderem für Nissen, EMPORE und das Shop-Frontend von", "BIG Arbeitsschutz. Seit 2018 arbeite ich daneben selbstständig als", "Andersen Webworks."],
    n: ["Bei der Werbeagentur", "Tangram war ich von 2017", "bis 2023", "Frontend-Entwickler, unter", "anderem für Nissen, EMPORE", "und das Shop-Frontend von", "BIG Arbeitsschutz. Seit", "2018 arbeite ich daneben", "selbstständig als Andersen", "Webworks."]
  },
  {
    halt: "7.5", stufe: "Runden Group · 2023 bis 2025",
    satz: "Für die Runden Group habe ich als freier Partner viele Websites und Anwendungen der Firmengruppe umgesetzt.",
    d: ["Für die Runden Group habe ich als freier Partner viele Websites und", "Anwendungen der Firmengruppe umgesetzt."],
    n: ["Für die Runden Group habe", "ich als freier Partner", "viele Websites und", "Anwendungen der", "Firmengruppe umgesetzt."]
  }
];

// Halt 7.6: Übersicht auf der Trittfläche der obersten Stufe (Drehbuch: „Womit ich arbeite. Plattformen: …“). Überschrift, je Gruppe Name und Einträge; `n`: Umbruch hochkant.
export const UEBERSICHT = {
  titel: "Womit ich arbeite",
  gruppen: [
    { name: "Plattformen", eintrag: "WordPress, WooCommerce, YOOtheme Pro", n: ["WordPress, WooCommerce,", "YOOtheme Pro"] },
    { name: "Anbindungen", eintrag: "Salesforce, Concludis" },
    { name: "Frontend", eintrag: "HTML, CSS, JavaScript" },
    { name: "Arbeitsweise", eintrag: "Kundenabstimmung, Projektorganisation, QA und Fehleranalyse", n: ["Kundenabstimmung,", "Projektorganisation, QA und", "Fehleranalyse"] },
    { name: "Sprachen", eintrag: "Deutsch (Muttersprache), Englisch (verhandlungssicher)", n: ["Deutsch (Muttersprache),", "Englisch (verhandlungssicher)"] }
  ]
};

// Zeilen zu einem Text verbinden (Regel oben)
export const verbinde = zs => zs.reduce((a, z) => a ? (a.endsWith("-") ? a + z : a + " " + z) : z, "");

// Prüfung für werkzeug/inhalt-pruefen.mjs: Umbrüche ergeben den Satz, keine verbotenen Zeichen, Zeilenzahl je Format im Rahmen der Setzstufe (werdegang.js: höchstens 4 Zeilen breit, 12 hochkant)
export function pruefen(ctx) {
  const f = ctx.befund, MAX = { d: 4, n: 12 };
  const zeichen = (wo, s) => { if (/[—]/.test(s)) f(wo, "Geviertstrich in „" + s + "“"); if (/[\u{1F300}-\u{1FAFF}]/u.test(s)) f(wo, "Emoji in „" + s + "“"); if (/ {2}|^ | $/.test(s)) f(wo, "doppeltes oder randständiges Leerzeichen in „" + s + "“"); };
  STUFEN.forEach((S, i) => {
    const wo = "werdegang Stufe " + (i + 1) + " (Halt " + S.halt + ")";
    zeichen(wo, S.satz); zeichen(wo, S.stufe);
    for (const m of ["d", "n"]) {
      const z = S[m]; if (!Array.isArray(z) || !z.length) { f(wo, "Zeilen " + m + " fehlen"); continue; }
      z.forEach(l => zeichen(wo + " " + m, l));
      if (verbinde(z) !== S.satz) f(wo, "Zeilen " + m + " ergeben nicht den Satz: „" + verbinde(z) + "“");
      if (z.length > MAX[m]) f(wo, z.length + " Zeilen " + m + " (höchstens " + MAX[m] + ")");
    }
    if (S.stufeN && S.stufeN.join(" · ") !== S.stufe) f(wo, "Setzstufe hochkant ergibt nicht „" + S.stufe + "“");
  });
  for (const g of UEBERSICHT.gruppen) { zeichen("werdegang Übersicht", g.eintrag); if (g.n && verbinde(g.n) !== g.eintrag) f("werdegang Übersicht " + g.name, "Zeilen hochkant ergeben nicht „" + g.eintrag + "“"); }
}
