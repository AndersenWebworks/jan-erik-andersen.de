// Browser-Sperre: auf dem Rechner läuft höchstens ein Browser (Absprache mit den anderen Läufen und mit Annemaries Arbeit am selben Rechner).
// Gibt es die Sperrdatei, wird alle 20 s erneut geprüft; sonst wird sie angelegt, fn() läuft, im finally wird sie gelöscht.
// Die Datei liegt immer im Hauptrepo (entwurf-2026-11/seite/tmp/browser.lock), auch wenn das Werkzeug aus einem git worktree läuft (09.11.2026, Parallelbau):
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
let tiefe = 0, wer0 = "";
export async function sperreHolen(wer = "pruefer") {
  if (tiefe > 0) { tiefe++; return sperreFrei; }
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  const ich = `${wer} pid ${process.pid} ${HIER}`;
  for (;;) {
    try { fs.writeFileSync(LOCK, ich, { flag: "wx" }); break; }                      // wx: atomar, scheitert, wenn die Datei da ist
    catch (e) {
      if (e.code !== "EEXIST") throw e;
      let von = ""; try { von = fs.readFileSync(LOCK, "utf8").trim(); } catch {}
      // verwaiste Sperre (Prozess beendet): freigeben
      const pid = +((von.match(/pid (\d+)/) || [])[1] || 0);
      if (pid) { let lebt = true; try { process.kill(pid, 0); } catch (k) { lebt = k.code === "EPERM"; } if (!lebt) { try { fs.unlinkSync(LOCK); } catch {} continue; } }
      console.log(`Browser-Sperre belegt (${von || "?"}), nächste Prüfung in 20 s …`); await new Promise(r => setTimeout(r, 20000));
    }
  }
  tiefe = 1; wer0 = ich;
  process.once("SIGINT", sig); process.once("SIGTERM", sig); process.once("exit", frei);
  return sperreFrei;
}
function frei() { try { if (fs.readFileSync(LOCK, "utf8") === wer0) fs.unlinkSync(LOCK); } catch {} }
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
