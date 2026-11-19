// Kopie aus entwurf-2026-11/seite/ (über entwurf-2026-11-traeger/migration-modelle, 19.11.2026), unverändert, damit die Gesamtfassung eigenständig läuft.
// Befunde zu den Bildschirmtexten (Posteingang, Website): Wird ein Text zu lang für seinen Platz, schneidet nichts still ab, sondern der Layoutcode ruft befund().
// Jeder Befund steht einmal in der Konsole (console.warn, Vorspann "[inhalt]") und in window.__inhaltBefunde; werkzeug/inhalt-pruefen.mjs prüft alle Zustände beider
// Formate und gibt die Befunde aus (Rückgabecode 1, wenn es welche gibt).
const gesehen = new Set();
export const BEFUNDE = [];
export function befund(wo, text) {
  const s = `${wo}: ${text}`;
  if (gesehen.has(s)) return;
  gesehen.add(s); BEFUNDE.push(s);
  if (typeof console !== "undefined") console.warn("[inhalt] " + s);
  if (typeof window !== "undefined") window.__inhaltBefunde = BEFUNDE;
}
