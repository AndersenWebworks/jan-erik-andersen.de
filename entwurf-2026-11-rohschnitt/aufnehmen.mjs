// aufnehmen.mjs — nimmt den Rohschnitt als Video auf: node entwurf-2026-11-rohschnitt/aufnehmen.mjs (vom Projektordner aus).
// Eigener kleiner http-Server auf 127.0.0.1 (freier Port, Wurzel = Projektordner), Chromium ohne Fenster bei 1280 x 720, je Bild FILM.setze(i / 30) und ein Bildschirmfoto,
// die Bilder gehen über stdin direkt in ffmpeg (H.264, yuv420p, crf 20, +faststart, 6 Threads), keine Einzelbilder auf der Platte. Ergebnis: film/rohschnitt.mp4.
// GPU=aus nimmt die Software-Darstellung statt der Grafikkarte.
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import cp from "node:child_process";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HIER, "..");
const AUS = path.join(HIER, "film", "rohschnitt.mp4");
const SEITE = "entwurf-2026-11-rohschnitt/index.html#aufnahme";
const BILD = { breite: 1280, hoehe: 720, fps: 30 };
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, "node_modules/playwright"));
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".css": "text/css" };

// Rechner schonen: höchstens 12 von 16 Kernen, niedrigere Priorität (vererbt sich an Chromium und ffmpeg)
cp.spawnSync("powershell", ["-NoProfile", "-Command", `$p=Get-Process -Id ${process.pid}; $p.ProcessorAffinity=0x0FFF; $p.PriorityClass='BelowNormal'`]);

let srv = null, browser = null, ffmpeg = null, ffFehler = "";
const fehler = [];
const start = Date.now();
try {
  srv = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0].split("#")[0]));
    if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); r.end(b); });
  });
  await new Promise(r => srv.listen(0, "127.0.0.1", r));
  const port = srv.address().port;
  console.log(`Server auf 127.0.0.1:${port}`);

  const gpu = process.env.GPU !== "aus";
  browser = await chromium.launch({ args: gpu ? ["--use-angle=d3d11", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: BILD.breite, height: BILD.hoehe }, deviceScaleFactor: 1 });
  let seitenfehler; const seitenfehlerP = new Promise((_, rej) => { seitenfehler = rej; });
  seitenfehlerP.catch(() => {});
  page.on("pageerror", e => { fehler.push("pageerror: " + e.message); console.log("pageerror", e.message); seitenfehler(new Error("Seitenfehler: " + e.message)); });
  page.on("console", m => { if (m.type() === "error" || m.type() === "warning") { fehler.push(`${m.type()}: ${m.text()}`); console.log(m.type(), m.text()); } });
  page.on("requestfailed", q => { fehler.push("requestfailed: " + q.url()); console.log("requestfailed", q.url()); });
  await page.goto(`http://127.0.0.1:${port}/${SEITE}`);
  await Promise.race([page.waitForFunction(() => window.FILM && typeof window.FILM.setze === "function", null, { timeout: 120000 }), seitenfehlerP]);
  await page.evaluate(() => { window.FILM.setze(10); window.FILM.setze(30); });   // erste Bilder: Shader übersetzen, Fehler früh melden
  if (fehler.some(f => /error/i.test(f))) throw new Error("Fehler beim ersten Zeichnen, keine Aufnahme: " + fehler.join(" | "));
  const info = await page.evaluate(() => ({ dauer: window.FILM.dauer, gl: !!document.getElementById("c").getContext("webgl2") }));
  console.log("Film", JSON.stringify(info));
  const mass = await page.evaluate(() => window.FILM.mass());
  fs.mkdirSync(path.dirname(AUS), { recursive: true });
  fs.writeFileSync(path.join(path.dirname(AUS), "mass.json"), JSON.stringify(mass, null, 1));

  const n = Math.round(info.dauer * BILD.fps);
  ffmpeg = cp.spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(BILD.fps), "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", "-movflags", "+faststart", "-threads", "6", AUS], { stdio: ["pipe", "inherit", "pipe"] });
  ffmpeg.stderr.on("data", d => { ffFehler += d; });
  const ffEnde = new Promise(r => ffmpeg.on("close", c => r(c)));
  ffmpeg.stdin.on("error", () => {});
  for (let i = 0; i < n; i++) {
    await page.evaluate(k => { window.FILM.setze(k / 30); return new Promise(r => requestAnimationFrame(() => r())); }, i);
    const png = await page.screenshot({ type: "png" });
    if (!ffmpeg.stdin.write(png)) await new Promise(r => ffmpeg.stdin.once("drain", r));
    if (ffmpeg.exitCode !== null) throw new Error("ffmpeg beendet: " + ffFehler);
    if (i % 300 === 0) console.log(`Bild ${i} von ${n} (${((Date.now() - start) / 1000).toFixed(0)} s)`);
  }
  ffmpeg.stdin.end();
  const code = await ffEnde;
  if (code !== 0) throw new Error(`ffmpeg Code ${code}: ${ffFehler}`);
  const gr = fs.statSync(AUS).size;
  console.log(`Fertig: ${AUS} · ${n} Bilder · ${(gr / 1048576).toFixed(1)} MB · Aufnahme ${((Date.now() - start) / 1000).toFixed(0)} s · Seitenfehler ${fehler.length}`);
} catch (e) {
  console.error("FEHLER:", e && e.message ? e.message : e); process.exitCode = 1;
} finally {
  try { if (ffmpeg && ffmpeg.exitCode === null) ffmpeg.kill(); } catch {}
  try { if (browser) await browser.close(); } catch {}
  try { if (srv) srv.close(); } catch {}
  if (fehler.length) console.log("Meldungen der Seite:\n" + fehler.join("\n"));
}
