// Schalter der Testfassung „Schrift frei im Raum“ der Szene neuewebsite (11.11.2026). Eigene kleine Datei, damit folge.js und stationen.js nur dies laden, solange der Schalter aus ist.
// An: window.NEUEWEBSITE_RAUM === true (direkt.html) oder der Hash enthält neuewebsite=raum (z. B. index.html#neuewebsite=raum). Aus: neuewebsite=alt im Hash (gilt auch in direkt.html).
// Gelesen wird einmal beim Laden der Seite. In Node (Rezeptlauf) ist der Schalter aus.
const H = typeof location !== "undefined" ? location.hash || "" : "";
export const RAUM_AN = typeof window !== "undefined" && (window.NEUEWEBSITE_RAUM === true || /(^|[#&])neuewebsite=raum(&|$)/.test(H)) && !/(^|[#&])neuewebsite=alt(&|$)/.test(H);
