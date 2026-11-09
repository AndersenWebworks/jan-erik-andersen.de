// Texte der Szene „shops“ (Szene 3, Shops, Beleg Gerwing; Drehbuch konzept/drehbuecher/3-shops.md). Alle sichtbaren Texte der Szene als einfache Daten, das Szenenmodul (gerwing.js) liest nur von hier.
// So ändern: Text hier tauschen, Umbrüche rechnet der Layoutcode (shops-schirme.js, umbrechenDruck) aus der Breite des Schildes; passt ein Text nicht mehr auf sein Schild, meldet
// `node werkzeug/inhalt-pruefen.mjs shops` einen Befund (Rückgabecode 1). Danach `node werkzeug/haltepunkte-pruefen.mjs alle shops` für die Lage im Bild.
// Wortlaut aus dem Drehbuch (Abschnitt 2, „Text je Halt“). Zahlen auf dem Lieferschein sind Beispielwerte aus dem Bestand (keine Gerwing-Zahlen) und als „Beispiel“ gekennzeichnet.
// Anrede „Sie“, keine erfundenen Zahlen, Firmen oder Zusagen.
import { umbrechenDruck, SCHILD, laptopLayout, handyLayout, SCHIRM } from "../shops-schirme.js";

export const TEXTE = {
  // Halt 1 „wand“: Giebelwand mit Kennzeile und Überschrift, darunter der Leistungssatz und der Beleg
  wand: {
    kennzeile: "Gerwing · WooCommerce · seit 2023",
    titel: "Pflaster nach Fläche bestellen",
    text: "WooCommerce-Shops, die mit Ihrem Geschäft wachsen: Produkte, Zahlungsarten und die Anbindung an Ihre Warenwirtschaft. Für Gerwing habe ich 2023 einen Shop gebaut, der Pflastersteine, Terrassenplatten und Mauersteine so verkauft, wie man sie bestellt: nach Fläche."
  },
  // Halt 2 „laptop“: Schild hinter der Fläche
  laptop: "Kunden geben ihre Quadratmeter ein, und der Shop rechnet sie in ganze Steine um, auf Wunsch mit Verschnitt. Das tut kein Standardformular.",
  // Halt 3 „palette“: Schild auf dem Steinstapel
  palette: "Aus dem Gewicht der Steine und der Postleitzahl berechnet der Shop die Fracht, noch bevor jemand bestellt.",
  // Halt 4 „hallen“: Schriftzug an der Hauswand, darunter die Kontaktzeile (Link)
  hallen: "Die Bestellung geht an den nächstgelegenen Händler, und Kunden finden ihn auch selbst über die Händlersuche. Verkaufen Sie etwas, das sich nicht in ein Formular zwängen lässt, schreiben Sie mir, was es ist.",
  kontakt: { text: "Mail: mail@andersen-webworks.de", href: "mailto:mail@andersen-webworks.de" },
  // Lieferschein (Bestand): reist mit dem Punkt, je Station ein Stempel. Werte sind Beispiele.
  lieferschein: {
    titel: "Lieferschein", hinweis: "Beispiel",
    zeilen: [
      { l: "Fläche", v: "24 m²" },
      { l: "ganze Steine", v: "672 Stück", n: "inkl. 5 % Verschnitt" },
      { l: "Gewicht", v: "3.494 kg", n: "672 × 5,2 kg" },
      { l: "Fracht nach PLZ 19395", v: "3 Paletten" },
      { l: "an Händler", chk: true },
      { l: "geliefert", chk: true }
    ]
  }
};

// Prüfung (werkzeug/inhalt-pruefen.mjs shops): jeder Schildtext passt in beiden Formaten in die Zeilenzahl seines Schildes (Breite und Höhe aus SCHILD, gemessen mit der Schrift der Drucke),
// keine Zeile ist breiter als das Schild; die Bildschirme von Laptop und Handy ragen nicht über ihre Fläche.
export async function pruefen(ctx) {
  try { await document.fonts.load('500 120px "Schibsted Grotesk"', "ÄÖÜäöüß"); await document.fonts.load('300 120px "Newsreader"', "Pflaster"); } catch (e) { /* ohne Schriftenschnittstelle */ }
  for (const f of ctx.formate) {
    for (const [name, text] of [["wand", TEXTE.wand.text], ["laptop", TEXTE.laptop], ["palette", TEXTE.palette], ["hallen", TEXTE.hallen]]) {
      const S = SCHILD[f][name], u = umbrechenDruck(text, S.breite / S.e);
      if (u.zeilen.length > S.zeilen) ctx.befund(`shops ${f} ${name}`, `${u.zeilen.length} Zeilen, Platz für ${S.zeilen} (Breite ${S.breite}, Schrift ${S.e})`);
      if (u.breit * S.e > S.breite + 1e-6) ctx.befund(`shops ${f} ${name}`, `Zeile ${(u.breit * S.e).toFixed(2)} breiter als das Schild ${S.breite}`);
    }
    const k = SCHILD[f].kontakt, uk = umbrechenDruck(TEXTE.kontakt.text, 1e9);
    if (uk.breit * k.e > k.breite + 1e-6) ctx.befund(`shops ${f} kontakt`, `Kontaktzeile ${(uk.breit * k.e).toFixed(2)} breiter als ${k.breite}`);
    ctx.pruefe(laptopLayout(f), SCHIRM[f].laptop.W, SCHIRM[f].laptop.H, `shops ${f} laptop`);
    ctx.pruefe(handyLayout(f), SCHIRM[f].handy.W, SCHIRM[f].handy.H, `shops ${f} handy`);
  }
}
