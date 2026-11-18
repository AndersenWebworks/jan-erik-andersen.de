// aufnehmen.mjs — nimmt den Film Bild für Bild auf und schreibt probe/probe.mp4 (H.264, 1920 × 1080, 30 Bilder je s).
// Start vom Projektordner: node entwurf-2026-11-film/aufnehmen.mjs
// Braucht Playwright (node_modules des Projekts) und ffmpeg im Pfad. Der Film ist eine reine Funktion der Zeit (FILM.setze), deshalb ist die Aufnahme unabhängig vom Tempo des Rechners.
// Der Rechner bleibt benutzbar: ein einziger Browser, 12 von 16 Kernen, niedrigere Priorität, ffmpeg mit 6 Fäden.
import { createRequire } from "node:module";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import cp from "node:child_process";
import { fileURLToPath } from "node:url";

const ORDNER = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(ORDNER, "..");
const SEITE = "/entwurf-2026-11-film/index.html#aufnahme", AUS = path.join(ORDNER, "probe", "probe.mp4");
const B = 1920, H = 1080, FPS = 30;
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, "node_modules/playwright"));
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".css": "text/css", ".mp4": "video/mp4" };
cp.spawnSync("powershell", ["-NoProfile", "-Command", `$p=Get-Process -Id ${process.pid}; $p.ProcessorAffinity=0x0FFF; $p.PriorityClass='BelowNormal'`]);

const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0].split("#")[0]));
  if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); r.end(b); });
});
await new Promise(r => srv.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
let fehler = null, ff = null;
try {
  const page = await browser.newPage({ viewport: { width: B, height: H }, deviceScaleFactor: 1 });
  page.on("pageerror", e => { fehler = e; });
  await page.goto(`http://127.0.0.1:${srv.address().port}${SEITE}`);
  await page.waitForFunction(() => window.FILM && typeof window.FILM.setze === "function", null, { timeout: 60000 });
  const dauer = await page.evaluate(() => window.FILM.dauer), bilder = Math.round(dauer * FPS);
  const setze = t => page.evaluate(k => { window.FILM.setze(k); return new Promise(f => requestAnimationFrame(() => f())); }, t);
  for (const t of [0, dauer / 2, 0]) await setze(t);          // aufwärmen: Shader und Texturen
  fs.mkdirSync(path.dirname(AUS), { recursive: true });
  ff = cp.spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium", "-movflags", "+faststart", "-threads", "6", AUS], { stdio: ["pipe", "inherit", "inherit"] });
  const ende = new Promise((f, n) => { ff.on("close", c => c === 0 ? f() : n(new Error("ffmpeg endet mit " + c))); ff.on("error", n); });
  const start = Date.now();
  for (let i = 0; i < bilder; i++) {
    await setze(i / FPS);
    if (fehler) throw fehler;
    const png = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once("drain", r));
    if (i % 90 === 0) console.log(`Bild ${i} von ${bilder} · ${((Date.now() - start) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end(); await ende;
  console.log(`fertig: ${AUS} · ${bilder} Bilder · ${(bilder / FPS).toFixed(2)} s · ${((Date.now() - start) / 1000).toFixed(0)} s Aufnahmezeit`);
} catch (e) {
  if (ff) { try { ff.stdin.destroy(); ff.kill(); } catch {} }
  console.error("Aufnahme abgebrochen:", e.message); process.exitCode = 1;
} finally { await browser.close(); srv.close(); }
