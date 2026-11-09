// Texte der Szene „schnittstellen“ (Szene 4, Schnittstellen; Drehbuch konzept/drehbuecher/4-schnittstellen.md). PLATZHALTER (Phase 0, 09.11.2026): die Szene hat noch keine eigene Textdatei; Bestand und Texte stehen vorerst im Szenenmodul.
// Gehört der Szene schnittstellen (SZENENBAU.md, Parallelbau): Wer die Szene baut, legt hier alle sichtbaren Texte der Bildschirme und Geräte als einfache Daten ab (Vorbild inhalt/eroeffnung.js, Kopfkommentar „so ändern“).
// Nur Text aus Bestand und Drehbuch, Anrede „Sie“, keine erfundenen Zahlen, Firmen oder Zusagen.
//
// Prüfung: `node werkzeug/inhalt-pruefen.mjs schnittstellen` lädt diese Datei. Optional exportiert sie
//  - `pruefen(ctx)` (darf async sein): szenenspezifische Prüfung; ctx = { basis, befund, bs (bildschirm.js), pruefe (Überlauf einer Elementliste: pruefe(liste, W, H, wo, nurX)), formate: ["d", "n"] }.
//    Befunde meldet sie über ctx.befund(wo, text);
//  - `ELEMENTLISTEN`: Liste von { wo, W, H, nurX, liste: () => Elemente } (Elementlisten im Stil von posteingang.js/karte.js); das Werkzeug prüft jede auf Überlauf der Fläche W × H.
// Ohne beides meldet das Werkzeug „keine szenenspezifischen Prüfungen“ (ohne Befund).
export const TEXTE = {};
