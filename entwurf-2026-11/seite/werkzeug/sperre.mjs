// Browser-Sperre: auf dem Rechner laufen höchstens drei Browser gleichzeitig (Erik, 10.11.2026; vorher einer, Absprache mit den anderen Läufen und mit Annemaries Arbeit am selben Rechner).
// Je Platz eine Sperrdatei (browser.lock, browser.lock.2, browser.lock.3); ist keine frei, wird alle 20 s erneut geprüft; sonst wird ein Platz angelegt, fn() läuft, im finally wird er gelöscht.
// BROWSER_PLAETZE setzt die Zahl der Plätze (1 = altes Verhalten). Ältere Kopien dieses Werkzeugs kennen nur browser.lock und teilen sich damit Platz 1.
// Die Dateien liegen immer im Hauptrepo (entwurf-2026-11/seite/tmp/), auch wenn das Werkzeug aus einem git worktree läuft (09.11.2026, Parallelbau):
// das Hauptrepo ergibt sich aus `git rev-parse --git-common-dir`; BROWSER_LOCK setzt einen anderen Pfad.
// Wiedereintritt: hält dieser Prozess die Sperre schon (mitSperre um oeffnen() herum), wird nur gezählt.
import fs from "node:fs"; import path from "node:path"; import cp from "node:child_process"; import { fileURLToPath } from "node:url";
const HIER = path.dirname(fileURLToPath(import.meta.url));
function lockPfad() {
  if (process.env.BROWSER_LOCK) return path.resolve(process.env.BROWSER_LOCK);
  try {
    const common = cp.execSync("git rev-parse --path-format=absolute --git-common-dir", { cwd: HIER, encoding: "utf8" }).trim();
    return path.join(path.dirname(common), "entwurf-2026-11/seite/tmp/browser.lock");
  } catch { return path.resolve(HIER, "../tmp/browser.lock"); }
}
export const LOCK = lockPfad();
const PLAETZE = Math.max(1, Math.min(8, +process.env.BROWSER_PLAETZE || 3));
const PFADE = Array.from({ length: PLAETZE }, (_, i) => i ? `${LOCK}.${i + 1}` : LOCK);
let tiefe = 0, wer0 = "", platz = "";
// Platz versuchen; eine verwaiste Datei (Prozess beendet) wird freigegeben. Liefert true, wenn der Platz jetzt diesem Prozess gehört.
function versuche(p, ich) {
  try { fs.writeFileSync(p, ich, { flag: "wx" }); return true; }                     // wx: atomar, scheitert, wenn die Datei da ist
  catch (e) {
    if (e.code !== "EEXIST") throw e;
    let von = ""; try { von = fs.readFileSync(p, "utf8").trim(); } catch {}
    const pid = +((von.match(/pid (\d+)/) || [])[1] || 0);
    if (pid) { let lebt = true; try { process.kill(pid, 0); } catch (k) { lebt = k.code === "EPERM"; } if (!lebt) { try { fs.unlinkSync(p); } catch {} return versuche(p, ich); } }
    return false;
  }
}
export async function sperreHolen(wer = "pruefer") {
  if (tiefe > 0) { tiefe++; return sperreFrei; }
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  const ich = `${wer} pid ${process.pid} ${HIER}`;
  for (;;) {
    const frei1 = PFADE.find(p => versuche(p, ich));
    if (frei1) { platz = frei1; break; }
    console.log(`Browser-Sperre: alle ${PLAETZE} Plätze belegt, nächste Prüfung in 20 s …`); await new Promise(r => setTimeout(r, 20000));
  }
  tiefe = 1; wer0 = ich;
  process.once("SIGINT", sig); process.once("SIGTERM", sig); process.once("exit", frei);
  return sperreFrei;
}
function frei() { try { if (platz && fs.readFileSync(platz, "utf8") === wer0) fs.unlinkSync(platz); } catch {} }
function sig() { frei(); process.exit(130); }
export function sperreFrei() {
  if (tiefe <= 0) return;
  if (--tiefe > 0) return;
  frei(); process.off("SIGINT", sig); process.off("SIGTERM", sig); process.off("exit", frei);
}
export async function mitSperre(fn, wer = "pruefer") {
  await sperreHolen(wer);
  try { return await fn(); } finally { sperreFrei(); }
}
