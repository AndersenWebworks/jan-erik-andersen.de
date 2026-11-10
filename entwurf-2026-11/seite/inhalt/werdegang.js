// Texte der Szene „werdegang“ (Szene 7, Werdegang). Quelle, wörtlich: TEXTE-ABNAHME-2026-11.md, Abschnitt „Szene 7 · Werdegang“ (Stand 10.11.2026).
// Hier steht nur Text als einfache Daten; Lage, Größe, Spalten und Zeilenumbrüche rechnet werdegang.js (Umbruch nach Breite der Fläche, keine Umbrüche von Hand).
//
// So ändern:
//  - Texte nur aus TEXTE-ABNAHME übernehmen; nichts umformulieren, keine Zahlen, Zeiträume oder Kundenangaben erfinden (SZENENBAU.md, Abschnitt 6).
//  - `stufe` ist der Stationsname der Setzstufe (Teile mit „ · “ getrennt; werdegang.js bricht hochkant an „ · “ um), `satz` der Lesetext des Halts.
//  - `OBEN.stack` ist die Stack-Liste als Einträge; gesetzt wird sie mit „ · “ (STACK_TRENNER), Umbrüche nur zwischen Einträgen.
//  - Derselbe Text steht für Screenreader und Fallback ohne 3D in index.html (Block szene:werdegang); dort mitändern. `node werkzeug/inhalt-pruefen.mjs werdegang` prüft Zeichen und Aufbau.
//  - Offen laut TEXTE-ABNAHME (Nr. 6 bis 8): Ergänzungen zur Stack-Liste fehlen; Klammerzusätze wie „(Umzug)“ sind so gebaut, wie sie dort stehen; die fünf Feldsätze sind nicht einzeln abgenommen.

export const TITEL = "Werdegang";

// Halte 7.1 bis 7.5, unten die älteste Station. Die Nummer (01 bis 05) ist die Zählung der Liste (index.html: <ol>), kein Text aus der Quelle.
export const STUFEN = [
  {
    halt: "stufe1", stufe: "Pixel Arrays · HTK Hamburg",
    satz: "Angefangen habe ich mit Gestaltung. Mit Pixel Arrays war ich zum ersten Mal selbstständig und habe Websites und Fansites für Spiele gebaut. Dazu kam das Zertifikat in Multimedia Design an der HTK Hamburg."
  },
  {
    halt: "stufe2", stufe: "Gamersunity · PahuPahu · Games",
    satz: "Dann kamen die Spiele. Bei Gamersunity habe ich Portale für Fansites gestaltet, Redaktion gemacht und ein Team geführt. Als PahuPahu habe ich eigene Spielprototypen gebaut. Später habe ich bei Goodgame Studios und Deep Silver FISHLABS Spiele getestet, bevor Spieler sie in die Finger bekamen."
  },
  {
    halt: "stufe3", stufe: "MediaPunk · Commodule · YOOtheme",
    satz: "Danach kamen Kunden: Websites für Künstler und Entertainer (MediaPunk) und Onlineshops (Commodule). Kurz war ich im Support bei YOOtheme, deren Baukasten ich bis heute einsetze."
  },
  {
    halt: "stufe4", stufe: "Tangram · 2017 bis 2023 · Andersen Webworks · seit 2018",
    satz: "Von 2017 bis 2023 habe ich bei der Werbeagentur Tangram gebaut, was Besucher auf den Seiten sehen, unter anderem für Nissen, EMPORE und den Shop von BIG Arbeitsschutz. Nebenher habe ich 2018 Andersen Webworks gegründet."
  },
  {
    halt: "stufe5", stufe: "Runden Group · 2023 bis 2025",
    satz: "Zwei Jahre lang war ich freier Partner der Runden Group und habe viele Websites und Anwendungen der Firmengruppe umgesetzt."
  }
];

// Halt oben (hochkant: oben, felder, stack): „Womit ich arbeite“, Aufbau „Nach Aufgaben, Stack darunter“ (Entscheidung Erik).
export const STACK_TRENNER = " · ";
export const OBEN = {
  titel: "Womit ich arbeite",
  text: "Fragen Sie mich ruhig, ob ich Ihr System kann. Die Antwort ist fast immer Ja. Auswendig konnte ich zwar nie alles, aber ich wusste immer, welches Werkzeug die Arbeit macht. Das stärkste davon ist heute KI: Sie schlägt schneller nach, als ich je geblättert habe. Die bessere Frage ist ohnehin, ob am Ende etwas Gutes herauskommt. Das entscheide weiter ich. Dafür übe ich seit 1998.",
  felder: [
    { name: "Websites und Shops", satz: "Auf dem System, das zur Aufgabe passt, oder auf dem, das schon da ist." },
    { name: "Anbindungen", satz: "Ihre Website spricht mit den Systemen, in denen Ihre Daten liegen." },
    { name: "Gestaltung", satz: "Ich entwerfe Oberflächen und baue sie genau so." },
    { name: "Spiele und Interaktives", satz: "Baue ich seit den Flash-Zeiten." },
    { name: "KI-native Arbeit", satz: "Ich arbeite jeden Tag mit KI. Deshalb gibt es kaum ein System, in das ich mich nicht schnell einarbeite." }
  ],
  leitzeile: "Damit habe ich zuletzt gebaut:",
  stack: ["WordPress", "WooCommerce", "YOOtheme Pro", "Germanized", "Shopify (Umzug)", "HTML", "CSS", "JavaScript", "three.js", "SVG", "Schema.org", "JSON-LD", "WCAG", "statisches HTML", "GitHub Pages",
    "Salesforce (Web-to-Lead)", "Concludis (Job-Board-API)", "WebDeck (eigene Lösung)", "WebRotate 360°", "Figma-Entwürfe umsetzen", "Flash", "ActionScript 3", "Haxe", "HaxeFlixel", "Box2D", "Flashpunk", "Flixel", "Playtomic",
    "Claude und weitere KI-Werkzeuge", "Deutsch (Muttersprache)", "Englisch (verhandlungssicher)"]
};

// Prüfung für werkzeug/inhalt-pruefen.mjs: keine verbotenen Zeichen, Aufbau vollständig, Stack-Liste wörtlich wie in TEXTE-ABNAHME (dort in einer Zeile mit „ · “)
export function pruefen(ctx) {
  const f = ctx.befund;
  const zeichen = (wo, s) => {
    if (typeof s !== "string" || !s.trim()) { f(wo, "Text fehlt"); return; }
    if (/[—]/.test(s)) f(wo, "Geviertstrich in „" + s + "“"); if (/[\u{1F300}-\u{1FAFF}]/u.test(s)) f(wo, "Emoji in „" + s + "“"); if (/ {2}|^ | $/.test(s)) f(wo, "doppeltes oder randständiges Leerzeichen in „" + s + "“");
    if (/im Web seit|Web-Betreuer/i.test(s)) f(wo, "verbotene Formulierung in „" + s + "“");
  };
  if (STUFEN.length !== 5) f("werdegang", STUFEN.length + " Stufen (erwartet 5)");
  STUFEN.forEach((S, i) => { const wo = "werdegang Stufe " + (i + 1) + " (" + S.halt + ")"; zeichen(wo, S.satz); zeichen(wo, S.stufe); if (S.halt !== "stufe" + (i + 1)) f(wo, "Haltname " + S.halt); });
  zeichen("werdegang oben Titel", OBEN.titel); zeichen("werdegang oben Text", OBEN.text); zeichen("werdegang oben Leitzeile", OBEN.leitzeile);
  if (OBEN.felder.length !== 5) f("werdegang oben", OBEN.felder.length + " Felder (erwartet 5)");
  OBEN.felder.forEach((F, i) => { zeichen("werdegang Feld " + (i + 1), F.name); zeichen("werdegang Feld " + (i + 1), F.satz); });
  OBEN.stack.forEach(s => { zeichen("werdegang Stack", s); if (s.includes(STACK_TRENNER.trim())) f("werdegang Stack", "Trennzeichen im Eintrag „" + s + "“"); });
  const soll = "WordPress · WooCommerce · YOOtheme Pro · Germanized · Shopify (Umzug) · HTML · CSS · JavaScript · three.js · SVG · Schema.org · JSON-LD · WCAG · statisches HTML · GitHub Pages · Salesforce (Web-to-Lead) · Concludis (Job-Board-API) · WebDeck (eigene Lösung) · WebRotate 360° · Figma-Entwürfe umsetzen · Flash · ActionScript 3 · Haxe · HaxeFlixel · Box2D · Flashpunk · Flixel · Playtomic · Claude und weitere KI-Werkzeuge · Deutsch (Muttersprache) · Englisch (verhandlungssicher)";
  if (OBEN.stack.join(STACK_TRENNER) !== soll) f("werdegang Stack", "Liste weicht von TEXTE-ABNAHME ab");
}
