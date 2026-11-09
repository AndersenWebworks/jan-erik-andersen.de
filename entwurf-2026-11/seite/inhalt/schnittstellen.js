// Alle sichtbaren Texte der Szene „schnittstellen“ (Szene 4, Schnittstellen und eigene Werkzeuge; Drehbuch konzept/drehbuecher/4-schnittstellen.md, Stand 05.11.2026).
// Hier steht nur Text als einfache Daten. Layout, Umbrüche und Größen rechnet schnittstellen-schirme.js aus der Breite der Flächen; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (typografische Anführungszeichen „ “ und Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - SEITEN: die vier Falzseiten des Leporellos, je Halt eine (Reihenfolge = Halt 1 bis 4). `kopf` ist die kleine graue Zeile über dem Satz (nur Seite 3), `link` der Link unter dem Satz (nur Seite 4).
//  - GERAETE: Namensschilder auf den Fronten der drei Geräte (kein Text auf Deckeln, Kinn oder Zarge).
//  - PORTAL: Beschriftungen des Bildschirms „Sales Center“ (nur allgemeine Beschriftungen, keine Zahlen oder Kundennamen).
//  - Wird ein Text zu lang für seinen Platz (Satz höher als die Seite, Beschriftung breiter als ihr Feld), schneidet nichts still ab: Es erscheint eine Warnung „[inhalt] …“ in der Konsole, und
//    `node werkzeug/inhalt-pruefen.mjs schnittstellen` nennt jeden Befund (beide Formate, alle Zustände). Dann kürzen.
//  - Keine Uhrzeiten, Daten, Firmennamen oder Zahlen erfinden (SZENENBAU.md Abschnitt 6). Beleg ist nur WBG Pooling mit Salesforce und Concludis; Warenwirtschaft steht nur im Leistungssatz
//    und als Schild am Gerät (Angebot, kein ERP-Projekt).
//
// Prüfung: `node werkzeug/inhalt-pruefen.mjs schnittstellen` ruft pruefen(ctx) unten auf (alle Flächen der Szene in beiden Formaten und allen Zuständen auf Überlauf, Zeilenzahl, Trefferfläche).

export const SEITEN = [
  { text: "Wenn Website, CRM und Warenwirtschaft nicht miteinander reden, baue ich die Verbindung. Und wo keine Standardsoftware passt, das Werkzeug dazu." },
  { text: "Passt der Anschluss nicht, baue ich das Zwischenstück, das ihn passend macht." },
  { kopf: "WBG Pooling · 2023 bis 2025", text: "Bei WBG Pooling, einem Teilprojekt im Verbund der Runden Group, habe ich 360-Grad-Produktansichten und ein geschütztes Sales Center für den Vertrieb umgesetzt." },
  { text: "Das Sales Center beruhte auf meiner eigenen WebDeck-Lösung und war an Salesforce und Concludis angebunden.", link: { text: "Mail schreiben", ziel: "kontakt", href: "#kontakt" } }
];

export const GERAETE = { crm: "CRM", erp: "Warenwirtschaft", bew: "Bewerbermanagement" };

export const PORTAL = {
  titel: "Sales Center",
  status: "Angemeldet",
  menue: ["Übersicht", "Produkte", "Dokumente", "Anfragen"],
  aktiv: 1,
  ueberschrift: "Produkte",
  rund: "360°",
  anbindungen: "Anbindungen",
  systeme: ["Salesforce", "Concludis"],
  verbunden: "verbunden"
};

export const TEXTE = { SEITEN, GERAETE, PORTAL };

// Prüfung (werkzeug/inhalt-pruefen.mjs): alle Flächen beider Formate in allen Zuständen
export async function pruefen(ctx) {
  const L = await import(ctx.basis + "schnittstellen-schirme.js");
  for (const f of ctx.formate) {
    for (let k = 0; k < SEITEN.length; k++) for (const link of [0, .5, 1]) { const S = L.SEITE[f]; ctx.pruefe(L.seiteLayout(k, { link }, f), S.W, S.H, `Seite ${k + 1} (${f}, link ${link})`); }
    for (const z of [{ an: 0 }, { an: 1 }]) { const P = L.PORTALF[f]; ctx.pruefe(L.portalLayout(z, f), P.W, P.H, `Portal (${f})`); }
    const Wb = L.WEBSITE[f]; ctx.pruefe(L.websiteLayout({}, f), Wb.W, Wb.H, `Website (${f})`);
    for (const z of [{ buegel: 0 }, { buegel: 1 }]) { const Lg = L.LOGIN[f]; ctx.pruefe(L.loginLayout(z, f), Lg.W, Lg.H, `Login (${f})`); }
    // Zeilen und Link der Seiten: die Seite meldet selbst (befund), wenn der Satz nicht in die Seite passt; dazu die Trefferfläche des Links (Soll mindestens 44 px im Bild)
    const k4 = L.seiteLayout(3, { link: 1 }, f).find(e => e.t === "a");
    if (!k4) ctx.befund(`Seite 4 (${f})`, "Link „Mail schreiben“ fehlt");
    else if (k4.h * L.SEITE[f].sk < 44) ctx.befund(`Seite 4 (${f})`, `Trefferfläche des Links ${(k4.h * L.SEITE[f].sk).toFixed(1)} px hoch im Bild (Soll mindestens 44)`);
  }
}
