// Browser-Sperre: auf dem Rechner läuft höchstens ein Browser (Absprache mit den anderen Läufen).
// Gibt es tmp/browser.lock, wird alle 20 s erneut geprüft; sonst wird die Datei angelegt, fn() läuft, im finally wird sie gelöscht.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const LOCK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../tmp/browser.lock");
export async function mitSperre(fn, wer = "pruefer") {
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  for (;;) {
    try { fs.writeFileSync(LOCK, wer, { flag: "wx" }); break; }                      // wx: atomar, scheitert, wenn die Datei da ist
    catch (e) { if (e.code !== "EEXIST") throw e; let von = ""; try { von = fs.readFileSync(LOCK, "utf8").trim(); } catch {} console.log(`Browser-Sperre belegt (${von || "?"}), nächste Prüfung in 20 s …`); await new Promise(r => setTimeout(r, 20000)); }
  }
  const frei = () => { try { if (fs.readFileSync(LOCK, "utf8") === wer) fs.unlinkSync(LOCK); } catch {} };
  const sig = () => { frei(); process.exit(130); }; process.once("SIGINT", sig); process.once("SIGTERM", sig);
  try { return await fn(); } finally { frei(); process.off("SIGINT", sig); process.off("SIGTERM", sig); }
}
