// Haltepunkte: Filmchen der Fahrt, Bild für Bild mit deterministischer Zeit (Playwright-Uhr), ein Headless-Browser, niedrige Priorität (seite-anbindung.mjs: schonen).
// Aufruf im Seitenordner:  node werkzeug/haltepunkte-film.mjs <d|n> [ablauf] [fps] [--szene name]      (Standard Szene eroeffnung; jede Szene mit Haltepunkten, Scrollwege ab ihrem Anfang)
//   ablauf: "weiter" (Standard: von Haltepunkt zu Haltepunkt, Scroll jeweils knapp über der 20-%-Schwelle, Halt bis zur Ruhe), "schnell" (ein Sprung ans Ende des Magnetbereichs: Fahrt in fester Zeit
//   durch alle Haltepunkte), "umkehr" (Scroll zu über 20 %, dann früh zurück: die Fahrt kehrt um), "ausgang" (bis zum letzten Haltepunkt, dann weiter in die Schiene), "alt" (#magnet=aus, nur Scroll)
//   fps: Bilder je Sekunde der Szenenuhr (Standard 12)
// OHNEBILD=1 (Umgebung): nur Messwerte (film-*.json), keine Bilder, kein MP4 (schnell; für die Ruckmessung).
// Ausgabe: _pruefung/haltepunkte-<szene>/film-<ablauf>-<d|n>.mp4 (und .gif), Standbilder an Ankunft/Ruhe jedes Haltepunkts: stand-<ablauf>-<d|n>-<nr>.png, Messwerte: film-<ablauf>-<d|n>.json
// (Bild für Bild: Kamera, Punkt, Uhr, Ziel). Die Bilder liegen zuerst in tmp/film-<ablauf>-<d|n>/ (nicht in Git).
import { oeffnen, SEITE } from "./seite-anbindung.mjs";
import fs from "node:fs"; import path from "node:path"; import cp from "node:child_process";
const argv = process.argv.slice(2), si = argv.indexOf("--szene"), SZ = si >= 0 ? argv.splice(si, 2)[1] : "eroeffnung";
const [modus = "d", ablauf = "weiter", fpsArg = "12"] = argv, fps = +fpsArg;
const AUS = path.join(SEITE, "_pruefung/haltepunkte-" + SZ), TMP = path.join(SEITE, "tmp", SZ === "eroeffnung" ? `film-${ablauf}-${modus}` : `film-${SZ}-${ablauf}-${modus}`);
fs.mkdirSync(AUS, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
for (const f of fs.readdirSync(TMP)) if (f.endsWith(".jpg")) fs.unlinkSync(path.join(TMP, f));
// Eigene Uhr in der Seite (statt der Playwright-Uhr, deren Bildaufnahmen minutenlang hingen): bis zum Umschalten laufen performance.now und requestAnimationFrame echt (Aufbau der Seite),
// danach nur noch auf Schritt: __schritt(ms) lässt die Zeit um ms vorrücken, führt die wartenden Bild-Rückrufe einmal aus und liefert das Bild der Leinwand (im selben Aufruf, solange der Puffer gilt)
const INIT = `(() => {
  const realRAF = window.requestAnimationFrame.bind(window), realNow = performance.now.bind(performance), pend = new Map();
  let virt = false, vt = 0, q = [], idc = 1;
  performance.now = () => virt ? vt : realNow();
  window.requestAnimationFrame = cb => { const id = idc++; if (virt) { q.push([id, cb]); return id; } pend.set(id, realRAF(t => { if (!pend.has(id)) return; pend.delete(id); if (virt) q.push([id, cb]); else cb(t); })); return id; };
  window.cancelAnimationFrame = id => { q = q.filter(e => e[0] !== id); pend.delete(id); };
  window.__virt = () => { vt = realNow(); virt = true; };
  window.__schritt = ms => {
    vt += ms; window.dispatchEvent(new Event("scroll"));
    const l = q; q = []; for (const [id, cb] of l) { try { cb(vt); } catch (e) { console.error(e); } }
    return ${JSON.stringify(!!process.env.OHNEBILD)} ? "," : document.getElementById("stage").toDataURL("image/jpeg", .9);
  };
})();`;
const o = await oeffnen(+process.env.PORT || 8953);
try {
  const pg = await o.seite(modus, ablauf === "alt" ? "magnet=aus&ratio=fest" : "ratio=fest", p => p.addInitScript(INIT));
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => window.__virt());
  const dt = 1000 / fps, daten = [];
  let n = 0;
  const hole = () => pg.evaluate(sz => { const A = window.__seite, m = A.magnet(sz), d = A.dot(A.p() * A.total()); return { m: { aktiv: m.aktiv, c: m.c, rate: m.rate, ziel: m.ziel, an: m.an, ru: m.ru, C: m.C, st: m.st }, cam: m.cam, tgt: m.tgt, p: m.p, dot: d ? d.p : null, dotVis: d ? d.vis : null, scroll: scrollY, vh: innerHeight, tot: A.total() }; }, SZ);
  const bild = async (marke) => {
    const url = await pg.evaluate(ms => window.__schritt(ms), dt);
    const w = await hole();
    if (!process.env.OHNEBILD) fs.writeFileSync(path.join(TMP, `f${String(n).padStart(5, "0")}.jpg`), Buffer.from(url.split(",")[1], "base64"));
    daten.push({ n, zeit: +(n / fps).toFixed(3), marke: marke || null, c: w.m.c, ziel: w.m.ziel, rate: w.m.rate, p: w.p, cam: w.cam, tgt: w.tgt, dot: w.dot, scroll: w.scroll });
    n++; return w;
  };
  let V0 = 0;                                                    // Beginn der Szene auf dem Scrollweg (vh); t der Abläufe zählt ab Szenenanfang
  const scroll = async t => { await pg.evaluate(([t, v0]) => { const A = window.__seite; window.scrollTo(0, (v0 + t) / A.total() * (document.documentElement.scrollHeight - innerHeight)); }, [t, V0]); await pg.waitForTimeout(60); };
  const warteBis = async (bed, max = 40, marke) => { for (let i = 0; i < max * fps; i++) { const w = await bild(marke); if (bed(w)) return w; } return null; };
  const ruhe = w => !w.m.aktiv || Math.abs(w.m.rate) < .001 && Math.abs(w.m.c - w.m.C[w.m.ziel]) < .005;
  const halt = async (s, marke) => { for (let i = 0; i < s * fps; i++) await bild(marke); };
  if (SZ !== "eroeffnung") {                                       // spätere Szene: an ihren ersten Haltepunkt springen, Sperre des Sprungs lösen
    const v = await pg.evaluate(sz => { const A = window.__seite, I = A.inst().find(q => q.name === sz), m = A.magnet(sz); if (!I || !m.ru) return null; A.setP((I.body.v0 + m.ru[0]) / A.total()); window.dispatchEvent(new Event("pointerdown")); return I.body.v0; }, SZ);
    if (v === null) { console.log("Szene " + SZ + " hat keine Haltepunkte"); await o.zu(); process.exit(2); }
    V0 = v; await pg.waitForTimeout(500);
  }
  const info = (await hole()).m;
  console.log("an", info.an && info.an.map(x => +x.toFixed(1)).join(" "), "ru", info.ru && info.ru.map(x => +x.toFixed(1)).join(" "), "C", info.C && info.C.map(x => +x.toFixed(1)).join(" "));
  await halt(1.2, "start");
  if (ablauf === "weiter" || ablauf === "ausgang") {
    const ru = info.ru, last = ru.length - 1;
    for (let j = 1; j <= last; j++) {
      const t = ru[j - 1] + .23 * (ru[j] - ru[j - 1]);          // knapp über 20 %
      await scroll(t); await bild("scroll-" + j);
      await warteBis(w => w.m.ziel === j, 3);
      const w = await warteBis(ruhe, 40, "fahrt-" + j);
      await halt(1.4, "ruhe-" + j);
      await scroll(ru[j]); await halt(.3);                      // der Besucher scrollt bis zum Haltepunkt weiter, nichts ändert sich
    }
    if (ablauf === "ausgang") { await scroll(ru[last] + 40); await halt(5, "ausgang"); await scroll(ru[last] + 120); await halt(5, "ausgang-2"); }
  } else if (ablauf === "schnell") {
    const ru = info.ru, last = ru.length - 1;
    await scroll(ru[last]); await bild("sprung");
    await warteBis(ruhe, 60, "fahrt");
    await halt(1.5, "ruhe-end");
  } else if (ablauf === "umkehr") {
    const ru = info.ru;
    await scroll(ru[0] + .3 * (ru[1] - ru[0])); await halt(1.0, "los");
    await scroll(ru[0] + .1 * (ru[1] - ru[0])); await halt(2.0, "zurueck");
    await warteBis(ruhe, 20, "ruhe-0");
    await halt(.8);
    await scroll(ru[1] + .3 * (ru[2] - ru[1])); await halt(2.6, "los-2");
    await scroll(ru[1] + .05 * (ru[2] - ru[1])); await halt(3, "zurueck-2");
    await warteBis(ruhe, 20, "ruhe-1");
    await halt(.8);
  } else if (ablauf === "alt") {
    const T = (await hole()).tot, v = 750;
    for (let t = 0; t <= 750; t += 5) { await scroll(t); await bild("t" + t); await bild(); }
  }
  fs.writeFileSync(path.join(AUS, `film-${ablauf}-${modus}.json`), JSON.stringify({ fps, modus, ablauf, info, bilder: daten }));
  // Standbilder an markierten Stellen
  const marken = process.env.OHNEBILD ? [] : daten.filter(d => d.marke && /^(start|ruhe-|ausgang)/.test(d.marke));
  const gesehen = new Set(); let k = 0;
  for (const d of marken) { if (gesehen.has(d.marke)) continue; gesehen.add(d.marke); const mitte = daten.filter(e => e.marke === d.marke); const e = mitte[Math.floor(mitte.length / 2)]; fs.copyFileSync(path.join(TMP, `f${String(e.n).padStart(5, "0")}.jpg`), path.join(AUS, `stand-${ablauf}-${modus}-${String(k++).padStart(2, "0")}-${d.marke}.jpg`)); }
} finally { await o.zu(); }
if (process.env.OHNEBILD) process.exit(0);
const mp4 = path.join(AUS, `film-${ablauf}-${modus}.mp4`);
const r = cp.spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(fps), "-i", path.join(TMP, "f%05d.jpg"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", mp4], { stdio: "inherit" });
console.log(r.status === 0 ? "Film: " + mp4 : "ffmpeg Fehler " + r.status);
