// Schalter der Raumfassungen (12.11.2026): je Szene eine neue Fassung nach dem Muster der Testfassung „Schrift frei im Raum“ von neuewebsite (neuewebsite-raum.js), als eigene Dateien neben der bisherigen Szene:
//   <szene>-raum.js (Szenenmodul), <szene>-raum-masse.js (Stellgrößen und Insel, rein rechnend), haltepunkte/<szene>-raum.js (ERZEUGT aus werkzeug/haltepunkte/<szene>-raum.mjs).
// An: der Szenenname steht in window.RAUM_SZENEN (direkt.html) oder der Hash enthält <szene>=raum (z. B. direkt.html#s=migration&migration=raum). Aus: <szene>=alt im Hash (gilt auch in direkt.html).
// Gelesen wird einmal beim Laden der Seite. In Node (Rezeptlauf, Rechenskripte) ist jeder Schalter aus.
// Die Szene neuewebsite behält ihren eigenen Schalter (neuewebsite-raum-schalter.js, window.NEUEWEBSITE_RAUM).
export const RAUM_SZENEN = ["migration", "shops", "schnittstellen", "gestaltung", "betreuung", "werdegang", "zusammenarbeit", "kontakt"];
const Q = typeof location !== "undefined" ? new URLSearchParams((location.hash || "").replace(/^#/, "")) : new URLSearchParams();
const LISTE = typeof window !== "undefined" && Array.isArray(window.RAUM_SZENEN) ? window.RAUM_SZENEN : [];
export function raumAn(name) {
  if (typeof window === "undefined" || !RAUM_SZENEN.includes(name)) return false;
  if (Q.get(name) === "alt") return false;
  return Q.get(name) === "raum" || LISTE.includes(name);
}
// Inseln der eingeschalteten Raumfassungen: <szene>-raum-masse.js exportiert INSEL = { R, d: { door, ctr }, n: { door, ctr }, len?: { d, n } } (Form wie neuewebsite-raum-masse.js).
// stationen.js übernimmt R, door, ctr und, falls angegeben, len. Die Datei wird beim Laden der Seite geholt (vor dem Bau), darf also nichts vom DOM, von three.js oder von Schriften brauchen.
export const RAUM_INSELN = Object.fromEntries(await Promise.all(RAUM_SZENEN.filter(raumAn).map(n =>
  import(`./${n}-raum-masse.js`).then(m => [n, m.INSEL]).catch(e => { console.error(`[raum-schalter] ${n}-raum-masse.js nicht geladen, die Insel bleibt wie bisher:`, e); return [n, null]; }))));
