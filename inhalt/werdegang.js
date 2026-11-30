// Kopie aus entwurf-2026-11/seite/inhalt/werdegang.js (20.11.2026), nur Titel und Stationen (STUFEN), Texte unverändert; OBEN und die Prüfung pruefen() sind weggelassen.
// In der Gesamtfassung stehen Stationsnamen und Sätze als HTML in index.html (#werdegang, wörtlich von hier); diese Datei liefert die Drucke auf den Wangen der Treppe (modelle-werdegang.js):
// Ordnungszahl und Stationsname mit seinen Zeiträumen, wie die Raumfassung (werdegang-raum.js) sie setzte. Text hier und in index.html gleich halten.
//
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
    satz: "Danach habe ich wieder für Kunden gebaut: Websites für Künstler und Entertainer (MediaPunk) und Onlineshops (Commodule). Kurz war ich im Support bei YOOtheme, deren Baukasten ich bis heute einsetze."
  },
  {
    halt: "stufe4", stufe: "Tangram · 2017 bis 2023 · Andersen Webworks · 2018 bis 2026",
    satz: "Von 2017 bis 2023 habe ich bei der Werbeagentur Tangram gebaut, was Besucher auf den Seiten sehen, unter anderem für Nissen, EMPORE und den Shop von BIG Arbeitsschutz. Nebenher war ich ab 2018 unter dem Namen Andersen Webworks selbstständig. Seit 2026 arbeite ich unter meinem eigenen Namen."
  },
  {
    halt: "stufe5", stufe: "Runden Group · 2023 bis 2025",
    satz: "Zwei Jahre lang war ich freier Partner der Runden Group und habe viele Websites und Anwendungen der Firmengruppe umgesetzt."
  }
];
