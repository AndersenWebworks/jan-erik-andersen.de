// Bewegung messen: eine Szene mit Haltepunkten (Standard Eröffnung) im echten Browser in Echtzeit (keine virtuelle Uhr, wenn möglich mit GPU), je Fahrt Bildzeiten, Kameraruck, Scroll-Reaktion und Ruhe der Renderschleife.
// Aufruf im Seitenordner:  node werkzeug/bewegung-messen.mjs <d|n> [szene] [--szene name] [--root <Ordner>] [--tag name] [--hash x=y] [--gpu aus] [--port n]      (d = 1440 × 900, n = 390 × 844; --root: anderen Stand ausliefern, Ordner mit entwurf-2026-11/seite darin; --gpu aus: SwiftShader statt GPU)
// Ablauf wie „weiter“ in haltepunkte-film.mjs: je Haltepunkt j auf ru[j-1] + 0,23·(ru[j]-ru[j-1]) scrollen, warten bis die Fahrt in Ruhe ist, 1,2 s halten, 2 s Ruhe zählen, dann zum Haltepunkt weiterscrollen.
// Gemessen wird an den rAF-Rückrufen der Seite (eingehängt vor dem Laden): Bildzeit = Abstand zweier gezeichneter Bilder (Zeitstempel des Rückrufs), Kameraruck = dritte Ableitung von Kameraposition und Blickrichtung
//   (Winkelruck: Vektor der Drehgeschwindigkeit, rad/s³) nach der Zeit, Scroll-Reaktion = Zeit vom scrollTo bis zur ersten Kamerabewegung > 1e-4, Ruhe = Rückrufe und gezeichnete Bilder (WebGL-Zeichenaufrufe) in 2 s ohne Eingabe.
// Ausgabe: Tabelle auf der Konsole und _pruefung/bewegung/bewegung-<tag>-<d|n>.json (Renderer, Kennzahlen je Fahrt, Rohproben Zeit/Kamera/Blickpunkt). Ein Browser, niedrige Priorität (seite-anbindung.mjs: schonen), Server und Browser werden am Ende geschlossen.
import { createRequire } from "node:module";
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { SEITE, ROOT, FORMATE, SEITE_HTML, schonen } from "./seite-anbindung.mjs";
import { sperreHolen, sperreFrei } from "./sperre.mjs";
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, "node_modules/playwright"));
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const SZ = opt("--szene") || pos[1] || "eroeffnung", MODUS = args[0] === "n" ? "n" : "d", TAG = opt("--tag") || "lauf", HASH = opt("--hash") || "", PORT = +opt("--port") || 8957, SERVROOT = opt("--root") ? path.resolve(opt("--root")) : ROOT, GPU = opt("--gpu") !== "aus";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".css": "text/css", ".jpg": "image/jpeg", ".webp": "image/webp" };

// Einhängen vor dem Laden: jeder rAF-Rückruf der Seite wird vermessen (Zeitstempel, ob gezeichnet wurde, Kamera danach)
const INIT = `(() => {
  const raf = window.requestAnimationFrame.bind(window); let drew = false;
  for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (C) for (const m of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) { const f = C.prototype[m]; if (f) C.prototype[m] = function () { drew = true; return f.apply(this, arguments); }; }
  window.__bm = { an: false, rueck: 0, bilder: 0, proben: [] };
  window.requestAnimationFrame = cb => raf(t => {
    drew = false; cb(t); const B = window.__bm;
    if (drew) B.bilder++;
    B.rueck++;
    if (B.an && window.__seite && window.__seite.magnet) { const m = window.__seite.magnet(); B.proben.push([t, drew ? 1 : 0, m.cam[0], m.cam[1], m.cam[2], m.tgt[0], m.tgt[1], m.tgt[2], m.c, m.rate]); }
  });
})();`;

const med = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
const pq = (a, q) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)]; };
const mx = a => a.length ? a.reduce((m, v) => v > m ? v : m, -Infinity) : null;
const r = (v, n = 3) => v == null ? null : +v.toFixed(n);
// Ableitung eines Vektorverlaufs (ungleiche Zeitabstände): liefert { t (Mitte), v }
const abl = (t, V) => { const T = [], W = []; for (let i = 1; i < t.length; i++) { const dt = (t[i] - t[i - 1]) / 1000; if (dt <= 0) continue; T.push((t[i] + t[i - 1]) / 2); W.push(V[i].map((x, k) => (x - V[i - 1][k]) / dt)); } return { t: T, v: W }; };
const norm = v => Math.hypot(...v);
// Ruck = dritte Ableitung der Position; Winkelruck = zweite Ableitung der Drehgeschwindigkeit ω = d(i-1) × d(i) / dt
function ruck(t, P, Tg) {
  const out = {};
  const v1 = abl(t, P), a1 = abl(v1.t, v1.v), j1 = abl(a1.t, a1.v); out.pos = j1.v.map(norm);
  const d = P.map((p, i) => { const q = [Tg[i][0] - p[0], Tg[i][1] - p[1], Tg[i][2] - p[2]], l = norm(q) || 1; return q.map(x => x / l); });
  const om = [], ot = []; for (let i = 1; i < t.length; i++) { const dt = (t[i] - t[i - 1]) / 1000; if (dt <= 0) continue; const a = d[i - 1], b = d[i]; om.push([(a[1] * b[2] - a[2] * b[1]) / dt, (a[2] * b[0] - a[0] * b[2]) / dt, (a[0] * b[1] - a[1] * b[0]) / dt]); ot.push((t[i] + t[i - 1]) / 2); }
  const a2 = abl(ot, om), j2 = abl(a2.t, a2.v); out.winkel = j2.v.map(norm);
  return out;
}
function kennzahlen(proben, t0, ende) {
  // nur gezeichnete Bilder, die zur Fahrt gehören
  const S = proben.filter(p => p[1] && p[0] >= t0 && p[0] <= ende);
  const t = S.map(p => p[0]), dt = []; for (let i = 1; i < t.length; i++) dt.push(t[i] - t[i - 1]);
  const R = ruck(t, S.map(p => [p[2], p[3], p[4]]), S.map(p => [p[5], p[6], p[7]]));
  const dauer = t.length > 1 ? t[t.length - 1] - t[0] : 0;
  return { bilder: S.length, dauer_ms: r(dauer, 0), fps: r(dt.length ? 1000 * dt.length / dauer : 0, 1), dt_median: r(med(dt), 2), dt_p95: r(pq(dt, .95), 2), dt_max: r(mx(dt), 2), ueber33: dt.filter(x => x > 33).length, ueber20: dt.filter(x => x > 20).length, ruckPos_median: r(med(R.pos), 3), ruckPos_max: r(mx(R.pos), 3), ruckWinkel_median: r(med(R.winkel), 4), ruckWinkel_max: r(mx(R.winkel), 4) };
}

const srv = http.createServer((q, s) => {
  const f = path.join(SERVROOT, decodeURIComponent(q.url.split("?")[0].split("#")[0]));
  if (!f.startsWith(SERVROOT)) { s.writeHead(403); return s.end(); }
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); s.end(b); });
});
schonen();
await sperreHolen("bewegung-messen");             // ein Browser auf dem ganzen Rechner (sperre.mjs)
await new Promise(res => srv.listen(PORT, "127.0.0.1", res));
const browser = await chromium.launch({ args: GPU ? ["--use-angle=d3d11", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const ergebnis = { tag: TAG, modus: MODUS, hash: HASH, root: SERVROOT, datum: new Date().toISOString() };
try {
  const f = FORMATE[MODUS], pg = await browser.newPage({ viewport: { width: f.width, height: f.height } });
  await pg.addInitScript(INIT);
  let fehler; const fp = new Promise((_, rej) => { fehler = rej; });
  pg.on("pageerror", e => { console.log("pageerror", e.message); fehler(e); });
  await pg.goto(`http://127.0.0.1:${PORT}/${SEITE_HTML}#${[HASH, "bau=sofort"].filter(Boolean).join("&")}`);   // bau=sofort: Szenen sofort bauen (sonst im Leerlauf nach und nach)
  await Promise.race([pg.waitForFunction(() => window.__seite && window.__seite.inst().every(I => I.built), null, { timeout: 240000 }), fp]);
  await pg.waitForTimeout(2500);
  ergebnis.renderer = await pg.evaluate(() => { const g = document.getElementById("stage").getContext("webgl2") || document.getElementById("stage").getContext("webgl"); const e = g && g.getExtension("WEBGL_debug_renderer_info"); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : "unbekannt"; });
  ergebnis.hz = await pg.evaluate(() => new Promise(res => { let n = 0, t0; const k = t => { if (t0 === undefined) t0 = t; if (++n > 60) return res(+(1000 * 60 / (t - t0)).toFixed(1)); requestAnimationFrame(k); }; requestAnimationFrame(k); }));
  console.log("Renderer:", ergebnis.renderer, "· rAF-Takt der Seite grob", ergebnis.hz, "Hz · Format", MODUS, `${f.width}×${f.height}`, "· Stand", SERVROOT === ROOT ? "Arbeitsstand" : SERVROOT);
  // Szene mit Haltepunkten: Beginn auf dem Scrollweg (v0), Zeiten ru je Haltepunkt als Szenenweg ab v0
  const info = await pg.evaluate(sz => { const A = window.__seite, m = A.magnet(sz), I = A.inst().find(q => q.name === sz); return m.ru && I ? { an: m.an, ru: m.ru, C: m.C, v0: I.body.v0 } : null; }, SZ);
  if (!info) { console.log("Szene " + SZ + " hat keine Haltepunkte (cfg.halt) oder gibt es nicht"); process.exit(2); }
  ergebnis.ru = info.ru; ergebnis.szene = SZ; ergebnis.v0 = info.v0;
  // spätere Szene: erst an ihren ersten Haltepunkt springen (Anker) und die Sperre des Sprungs lösen, damit Scrollen wieder zählt
  if (info.v0 > 0) { await pg.evaluate(([v0, ru0]) => { const A = window.__seite; A.setP((v0 + ru0) / A.total()); window.dispatchEvent(new Event("pointerdown")); }, [info.v0, info.ru[0]]); await pg.waitForTimeout(2500); }
  const zaehle = async s => { await pg.evaluate(() => { const B = window.__bm; B.rueck = 0; B.bilder = 0; }); await pg.waitForTimeout(s * 1000); return pg.evaluate(() => ({ rueck: window.__bm.rueck, bilder: window.__bm.bilder })); };
  // Ruhe am Start (nach Aufbau und Einschwingen)
  await pg.waitForTimeout(1500);
  ergebnis.ruheStart = { sekunden: 2, ...(await zaehle(2)) };
  const fahrten = [], ruhen = [];
  const scrollJs = ([t, v0]) => { const A = window.__seite; window.scrollTo(0, (v0 + t) / A.total() * (document.documentElement.scrollHeight - innerHeight)); };
  for (let j = 1; j < info.ru.length; j++) {
    const ziel = info.ru[j - 1] + .23 * (info.ru[j] - info.ru[j - 1]);
    // Vorlage: Kamera steht (vorherige Ruhe). Proben leeren, Aufnahme an, scrollen, Zeit des Aufrufs in der Seite merken
    await pg.evaluate(() => { window.__bm.proben = []; window.__bm.an = true; });
    const tScroll = await pg.evaluate(([v0, t]) => { const A = window.__seite; const t0 = performance.now(); window.scrollTo(0, (v0 + t) / A.total() * (document.documentElement.scrollHeight - innerHeight)); return t0; }, [info.v0, ziel]);
    // warten bis Ziel = j und Ruhe (wie haltepunkte-film.mjs), höchstens 25 s
    let ende = null;
    const start = Date.now();
    while (Date.now() - start < 25000) {
      await pg.waitForTimeout(80);
      const w = await pg.evaluate(sz => { const m = window.__seite.magnet(sz); return { aktiv: m.aktiv, c: m.c, rate: m.rate, ziel: m.ziel, C: m.C, t: performance.now() }; }, SZ);
      if (w.ziel === j && (!w.aktiv || Math.abs(w.rate) < .001 && Math.abs(w.c - w.C[w.ziel]) < .005)) { ende = w.t; break; }
    }
    const proben = await pg.evaluate(() => { window.__bm.an = false; return window.__bm.proben; });
    // Kamera noch ein Stück weiterbewegt nach „Ruhe“? Ende der Fahrt = letztes Bild mit Kamerabewegung > 1e-4 (Rest bis zur Ruhe zählt nicht als Ruckquelle)
    const bewegt = (a, b) => Math.hypot(a[2] - b[2], a[3] - b[3], a[4] - b[4]) > 1e-4 || Math.hypot(a[5] - b[5], a[6] - b[6], a[7] - b[7]) > 1e-4;
    let erste = null, letzte = null;
    for (let i = 1; i < proben.length; i++) if (bewegt(proben[i], proben[i - 1])) { if (erste == null) erste = proben[i][0]; letzte = proben[i][0]; }
    const kz = erste != null ? kennzahlen(proben, erste - 17, letzte + 17) : { bilder: 0 };
    kz.fahrt = j; kz.reaktion_ms = erste != null ? r(erste - tScroll, 1) : null; kz.fahrtzeit_ms = erste != null ? r(letzte - erste, 0) : null; kz.ruheErreicht = ende != null; kz.bisRuhe_ms = ende != null ? r(ende - tScroll, 0) : null;
    kz.roh = proben.filter(p => p[0] >= (erste ?? 0) - 40).map(p => [r(p[0] - tScroll, 1), p[1], ...p.slice(2, 8).map(x => r(x, 5)), r(p[8], 4)]);
    fahrten.push(kz);
    // Ruhe an diesem Haltepunkt: 1,2 s halten (Schleife darf auslaufen), dann 2 s zählen
    await pg.waitForTimeout(1200);
    ruhen.push({ haltepunkt: j, sekunden: 2, ...(await zaehle(2)) });
    await pg.evaluate(scrollJs, [info.ru[j], info.v0]); await pg.waitForTimeout(300);
  }
  ergebnis.fahrten = fahrten; ergebnis.ruhe = ruhen;
  const aus = path.join(SEITE, "_pruefung/bewegung"); fs.mkdirSync(aus, { recursive: true });
  const datei = path.join(aus, SZ === "eroeffnung" ? `bewegung-${TAG}-${MODUS}.json` : `bewegung-${TAG}-${SZ}-${MODUS}.json`);
  fs.writeFileSync(datei, JSON.stringify(ergebnis));
  const pad = (v, n) => String(v ?? "–").padStart(n);
  console.log("Fahrt   fps  dt-med  dt-p95  dt-max  >33  >20  RuckPos med/max   RuckWinkel med/max  Reaktion  Fahrzeit  Bilder");
  for (const k of fahrten) console.log(pad(k.fahrt, 5), pad(k.fps, 6), pad(k.dt_median, 7), pad(k.dt_p95, 7), pad(k.dt_max, 7), pad(k.ueber33, 4), pad(k.ueber20, 4), pad(k.ruckPos_median, 8), pad(k.ruckPos_max, 8), pad(k.ruckWinkel_median, 10), pad(k.ruckWinkel_max, 9), pad(k.reaktion_ms, 9), pad(k.fahrtzeit_ms, 9), pad(k.bilder, 7), k.ruheErreicht ? "" : " (Ruhe nicht erreicht)");
  console.log("Ruhe (2 s ohne Eingabe) Rückrufe/gezeichnet:  Start", ergebnis.ruheStart.rueck + "/" + ergebnis.ruheStart.bilder, " ", ruhen.map(x => `H${x.haltepunkt} ${x.rueck}/${x.bilder}`).join("  "));
  console.log("JSON:", datei);
} finally { await browser.close(); srv.close(); sperreFrei(); }
process.exit(0);
