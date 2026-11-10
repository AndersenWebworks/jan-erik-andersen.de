// Alle sichtbaren Texte der Szene „schnittstellen“ (Szene 4, Schnittstellen und eigene Werkzeuge; Drehbuch konzept/drehbuecher/4-schnittstellen.md, Stand 05.11.2026; Texte 10.11.2026).
// Hier steht nur Text als einfache Daten. Layout, Umbrüche und Größen rechnet schnittstellen-schirme.js aus der Breite der Flächen; Layoutcode muss für Textänderungen nicht angefasst werden.
//
// So ändern:
//  - Text in den Anführungszeichen ändern (typografische Anführungszeichen „ “ und Umlaute direkt schreiben), speichern, Seite neu laden. Nichts weiter.
//  - SEITEN: die vier Falzseiten des Leporellos, je Halt eine (Reihenfolge = Halt 1 bis 4). `kopf` ist die kleine graue Zeile über dem Satz (nur Seite 3), `beleg` die kleine graue Zeile darunter (nur Seite 4).
//    Alle Sätze wörtlich aus TEXTE-ABNAHME-2026-11.md (Szene 4, Stand 10.11.2026); kein Link mehr auf den Seiten (Kontaktaufforderungen nur in der Szene Kontakt).
//  - GERAETE: Namensschilder auf den Fronten der drei Geräte (kein Text auf Deckeln, Kinn oder Zarge).
//  - PORTAL: Beschriftungen des Bildschirms „Sales Center“ (nur allgemeine Beschriftungen, keine Zahlen oder Kundennamen).
//  - Wird ein Text zu lang für seinen Platz (Satz höher als die Seite, Beschriftung breiter als ihr Feld), schneidet nichts still ab: Es erscheint eine Warnung „[inhalt] …“ in der Konsole, und
//    `node werkzeug/inhalt-pruefen.mjs schnittstellen` nennt jeden Befund (beide Formate, alle Zustände). Dann kürzen.
//  - Keine Uhrzeiten, Daten, Firmennamen oder Zahlen erfinden (SZENENBAU.md Abschnitt 6). Beleg ist nur WBG Pooling mit Salesforce und Concludis; Warenwirtschaft steht nur im Leistungssatz
//    und als Schild am Gerät (Angebot, kein ERP-Projekt).
//
// Prüfung: `node werkzeug/inhalt-pruefen.mjs schnittstellen` ruft pruefen(ctx) unten auf (Satz der Falzseiten, Bildschirme in beiden Formaten und allen Zuständen auf Überlauf).

export const SEITEN = [
  { text: "Die Kundendaten stehen hier, die Bestellungen dort, und Ihre Website weiß von beidem nichts? Dann tippt jemand alles doppelt ein. Ich verbinde die Systeme, damit das aufhört." },
  { text: "Passt der Stecker nicht, braucht es einen Adapter. Gibt es den nirgends zu kaufen, baue ich ihn. Und wo keine fertige Software passt, auch das Werkzeug dazu." },
  { kopf: "WBG Pooling · 2023 bis 2025", text: "Bei WBG Pooling, einem Anbieter von Mehrwegbehältern, drehen Kunden die Produkte am Bildschirm von allen Seiten, als hielten sie sie in der Hand. Dazu kam ein geschützter Bereich für den Vertrieb, in den nur kommt, wer dazugehört." },
  { text: "Anfragen von der Website landen direkt im Kundensystem der Firma, und offene Stellen holt sich die Seite selbst aus dem Bewerbersystem. Niemand pflegt etwas zweimal.", beleg: "WebDeck · Salesforce · Concludis" }
];

export const GERAETE = { crm: "Kundendaten", erp: "Warenwirtschaft", bew: "Bewerbungen" };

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

// Prüfung (werkzeug/inhalt-pruefen.mjs): Satz der vier Falzseiten (Umbruch, Höhe, Zeilenbreite; seiteSatz meldet selbst) und alle Bildschirme beider Formate in allen Zuständen
export async function pruefen(ctx) {
  const L = await import(ctx.basis + "schnittstellen-schirme.js"), RT = await import(ctx.basis + "raumtext.js");
  await document.fonts.load("400 20px Inter"); await document.fonts.load("500 20px \"JetBrains Mono\"");
  for (const f of ctx.formate) {
    for (let k = 0; k < SEITEN.length; k++) {
      const sz = L.seiteSatz(k, f, RT.typo, RT.typoZeilen);
      // Eyebrow-Zeilen (Kopf, Beleg) brechen nur an „ · “ (seiteSatz umbruch); beim Vergleich wieder damit zusammensetzen
      const t = sz.bloecke.map(q => q.zeilen.join(q.art === "eyebrow" ? " · " : " ")).join(" ").replace(/\s+/g, " "), soll = [SEITEN[k].kopf, SEITEN[k].text, SEITEN[k].beleg].filter(Boolean).join(" ");
      if (t.toLocaleUpperCase("de-DE") !== soll.toLocaleUpperCase("de-DE")) ctx.befund(`Seite ${k + 1} (${f})`, "Satz weicht vom Text ab");
      const z = sz.bloecke.find(q => q.art !== "eyebrow"); if (z && z.zeilen.length < 2) ctx.befund(`Seite ${k + 1} (${f})`, "Satz in einer Zeile: Schrift zu klein für die Seite?");
    }
    for (const z of [{ an: 0 }, { an: 1 }]) { const P = L.PORTALF[f]; ctx.pruefe(L.portalLayout(z, f), P.W, P.H, `Portal (${f})`); }
    const Wb = L.WEBSITE[f]; ctx.pruefe(L.websiteLayout({}, f), Wb.W, Wb.H, `Website (${f})`);
    for (const z of [{ buegel: 0 }, { buegel: 1 }]) { const Lg = L.LOGIN[f]; ctx.pruefe(L.loginLayout(z, f), Lg.W, Lg.H, `Login (${f})`); }
  }
}
