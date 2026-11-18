// Texte der Szene „shops“ (Szene 3, Shops, Beleg Gerwing). Alle sichtbaren Texte der Szene als einfache Daten, das Szenenmodul (gerwing.js) liest nur von hier.
// Wortlaut: TEXTE-ABNAHME-2026-11.md, Abschnitt „Szene 3 · Shops“ (abgenommen 10.11.2026). Überschrift und Lieferschein (Titel, Hinweis, Zeilen, Werte) unverändert aus dem Bestand.
// Dieselben Sätze stehen im Screenreader-Text der Szene in index.html (Block szene:shops); beides gemeinsam ändern.
// So ändern: Text hier tauschen, Umbrüche rechnet der Layoutcode (shops-schirme.js, umbrechenDruck) aus der Breite des Schildes; passt ein Text nicht mehr auf sein Schild, meldet
// `node werkzeug/inhalt-pruefen.mjs shops` einen Befund (Rückgabecode 1). Danach `node werkzeug/haltepunkte-pruefen.mjs alle shops` für die Lage im Bild.
// Zahlen auf dem Lieferschein sind Beispielwerte (keine Gerwing-Zahlen) und als „Beispiel“ gekennzeichnet. Anrede „Sie“; keine Kontaktzeile in dieser Szene (Kontakt hat eine eigene Szene).
import { umbrechenDruck, umbrechenKennzeile, SCHILD, laptopLayout, handyLayout, SCHIRM, lieferscheinLayout } from "../shops-schirme.js";

export const TEXTE = {
  // Halt 1 „wand“: Giebelwand mit Kennzeile und Überschrift, darunter der Satz
  wand: {
    kennzeile: "Gerwing · Onlineshop · seit 2023",
    titel: "Pflaster nach Fläche bestellen",
    text: "Ein Shop soll so verkaufen, wie Ihre Kunden einkaufen. Für Gerwing habe ich 2023 einen gebaut, in dem man Pflastersteine, Terrassenplatten und Mauersteine nach Fläche bestellt, so wie man sie braucht."
  },
  // Halt 2 „laptop“: Schild hinter der Fläche
  laptop: "Ihre Kunden tippen ein, wie viele Quadratmeter sie brauchen. Der Shop rechnet das in ganze Steine um, auf Wunsch gleich mit Verschnitt. Ein Standardformular kann das nicht.",
  // Halt 3 „palette“: Schild auf dem Steinstapel
  palette: "Der Shop kennt das Gewicht der Steine und die Postleitzahl und nennt die Fracht, bevor jemand bestellt.",
  // Halt 4 „hallen“: Schriftzug an der Hauswand
  hallen: "Die Bestellung geht an den nächsten Händler, und wer lieber selbst vorbeifährt, findet ihn über die Händlersuche. Sie verkaufen etwas, das in kein Standardformular passt? Dafür baue ich Ihnen den Shop.",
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

// Prüfung (werkzeug/inhalt-pruefen.mjs shops): jeder Schildtext passt in beiden Formaten in die Zeilenzahl seines Schildes (Breite und Höhe aus SCHILD, gemessen mit der Schrift
// des Typosystems), keine Zeile ist breiter als das Schild, die Kennzeile passt auf die Wand; die Bildschirme von Laptop, Handy und Lieferschein ragen nicht über ihre Fläche
// (Lieferschein im Endzustand mit allen Stempeln).
export async function pruefen(ctx) {
  try { for (const f of ['400 120px "Inter"', '500 120px "JetBrains Mono"', '600 120px "Inter"', '500 120px "Inter"']) await document.fonts.load(f, "ÄÖÜäöüß"); } catch (e) { /* ohne Schriftenschnittstelle */ }
  for (const f of ctx.formate) {
    for (const [name, text] of [["wand", TEXTE.wand.text], ["laptop", TEXTE.laptop], ["palette", TEXTE.palette], ["hallen", TEXTE.hallen]]) {
      const S = SCHILD[f][name], u = umbrechenDruck(text, S.breite / S.e);
      if (u.zeilen.length > S.zeilen) ctx.befund(`shops ${f} ${name}`, `${u.zeilen.length} Zeilen, Platz für ${S.zeilen} (Breite ${S.breite}, Schrift ${S.e})`);
      if (u.breit * S.e > S.breite + 1e-6) ctx.befund(`shops ${f} ${name}`, `Zeile ${(u.breit * S.e).toFixed(2)} breiter als das Schild ${S.breite}`);
    }
    const kz = SCHILD[f].kennzeile, uk = umbrechenKennzeile(TEXTE.wand.kennzeile, SCHILD[f].wand.breite / kz.e);
    if (uk.breit * kz.e > SCHILD[f].wand.breite + 1e-6) ctx.befund(`shops ${f} kennzeile`, `Kennzeile ${(uk.breit * kz.e).toFixed(2)} breiter als die Wand ${SCHILD[f].wand.breite}`);
    ctx.pruefe(laptopLayout(f), SCHIRM[f].laptop.W, SCHIRM[f].laptop.H, `shops ${f} laptop`);
    ctx.pruefe(handyLayout(f), SCHIRM[f].handy.W, SCHIRM[f].handy.H, `shops ${f} handy`);
  }
  const L = lieferscheinLayout(TEXTE.lieferschein, TEXTE.lieferschein.zeilen.map(() => 1));
  ctx.pruefe(L.el, L.W, L.H, "shops lieferschein");
}
