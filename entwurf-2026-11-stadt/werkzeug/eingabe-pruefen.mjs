// Eingabe prüfen: „ein Halt je Geste“ in einer Szene mit Haltepunkten (kern.js: Abschnitt „Ein Halt je Geste“, haltStep, gestIn).
// Echte Eingaben über Playwright: mouse.wheel, keyboard, Touch über CDP (Input.dispatchTouchEvent), Klicks auf #next und #prev. Je Fall wird der erreichte Haltname nach dem Ausrollen protokolliert.
// Aufruf im Seitenordner:  node werkzeug/eingabe-pruefen.mjs [d|n|alle] [--faelle a,b] [--szene name] [--tag name] [--root <Ordner>] [--vergleich <json>] [--port n]
//   d = 1440 × 900 (Maus, Tastatur, Klicks), n = 390 × 844 (zusätzlich Touch); alle = beide hintereinander (ein Browser nach dem anderen, unter der Browser-Sperre).
//   --root: anderen Stand ausliefern (Ordner mit entwurf-2026-11/seite/, z. B. ein git-archive-Auszug des früheren Standes), um die Fälle „vorher“ zu messen.
// Fälle (erwartet): klick5 (5 Klicks auf Weiter in 300 ms: 1 bis 2 Halte, jeder dazwischen angefahren), rad (20 × 120 in 200 ms: 1), pad (Trackpad, 60 Ereignisse abklingend über 1 s: 1), touch (nur n, Fling: 1),
//   leer2 (Leertaste zweimal im Abstand 1,5 s: 2), jeweils auch rückwärts (r-…), rad2 (zwei Radstöße im Abstand 1,2 s: 2), scroll (scrollTo weit nach hinten: wie bisher, Vergleich mit --vergleich),
//   austritt (Radstoß am letzten Halt: Magnet gibt frei, kein Durchlauf), reaktion (Zeit von der ersten Eingabe bis zur ersten Kamerabewegung und bis zum Umspringen der Halteleiste).
// Zusätzlich wird geprüft, ob die echte Scrollposition zum erreichten Halt passt (Abweichung in Pixeln) und ob die Halteleiste (#halte) den erreichten Halt rot zeigt.
// Ausgabe: Tabelle auf der Konsole und _pruefung/eingabe/eingabe-<tag>-<d|n>.json. Rückgabecode 1, wenn ein Fall mit Erwartung nicht stimmt.
import fs from "node:fs"; import path from "node:path";
import { oeffnen, SEITE, SEITE_HTML, FORMATE } from "./seite-anbindung.mjs";
import { mitSperre } from "./sperre.mjs";

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const pos = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const MODI = pos[0] === "d" ? ["d"] : pos[0] === "n" ? ["n"] : ["d", "n"];
const SZ = opt("--szene") || "eroeffnung", TAG = opt("--tag") || "lauf", PORT = +opt("--port") || 8975;
const FAELLE = opt("--faelle") ? opt("--faelle").split(",") : null, soll = n => !FAELLE || FAELLE.includes(n);     // --faelle klick5,rad: nur diese Fälle
const ROOTARG = opt("--root") ? path.resolve(opt("--root")) : undefined;
const VERGLEICH = opt("--vergleich") ? JSON.parse(fs.readFileSync(path.resolve(opt("--vergleich")), "utf8")) : null;
const schlaf = ms => new Promise(r => setTimeout(r, ms));
const r1 = (v, n = 1) => v == null ? null : +v.toFixed(n);

// Im Browser: Aufzeichnung je Bild (angefahrene Halte, erste Kamerabewegung, Umspringen der Halteleiste), Eingaben stempeln den Beginn
const INIT = szene => `(() => {
  window.__e = null;
  const stamp = () => { const e = window.__e; if (e && e.t0 === null) { e.t0 = performance.now(); const m = window.__seite.magnet(${JSON.stringify(szene)}); e.cam0 = m.cam.slice(); e.tgt0 = m.tgt.slice(); e.mark0 = mark(); } };
  for (const t of ["wheel", "keydown", "pointerdown", "touchstart"]) addEventListener(t, stamp, { capture: true, passive: true });
  const mark = () => { const k = [...document.querySelectorAll("#halte i")]; return k.findIndex(i => i.classList.contains("on")); };
  const loop = t => {
    const e = window.__e, A = window.__seite;
    if (e && A) {
      const m = A.magnet(${JSON.stringify(szene)});
      if (m.C) for (let j = 0; j < m.C.length; j++) if (Math.abs(m.c - m.C[j]) < 1e-3 && !e.vis.includes(j)) e.vis.push(j);
      if (e.t0 !== null) {
        if (e.tMove === null && Math.hypot(m.cam[0] - e.cam0[0], m.cam[1] - e.cam0[1], m.cam[2] - e.cam0[2]) + Math.hypot(m.tgt[0] - e.tgt0[0], m.tgt[1] - e.tgt0[1], m.tgt[2] - e.tgt0[2]) > 1e-4) e.tMove = t;
        if (e.tMark === null && mark() !== e.mark0 && mark() >= 0) e.tMark = t;
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();`;

async function lauf(o, modus) {
  const f = FORMATE[modus], pg = await o.seite(modus, "", async p => { await p.addInitScript(INIT(SZ)); });
  const cdp = await pg.context().newCDPSession(pg);
  if (modus === "n") await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  const konsole = []; pg.on("pageerror", e => { konsole.push(e.message); console.log("pageerror", e.message); }); pg.on("console", m => { if (m.type() === "error") { konsole.push(m.text()); console.log("Konsolenfehler:", m.text().slice(0, 200)); } });
  const info = await pg.evaluate(sz => { const A = window.__seite, m = A.magnet(sz), I = A.inst().find(q => q.name === sz); return m.ru && I ? { ru: m.ru, C: m.C, names: m.D.stops.map(s => s.name), v0: I.body.v0, total: A.total() } : null; }, SZ);
  if (!info) throw new Error("Szene " + SZ + " hat keine Haltepunkte");
  const N = info.ru.length, cx = f.width / 2, cy = f.height / 2;
  const zustand = () => pg.evaluate(sz => {
    const A = window.__seite, m = A.magnet(sz), ms = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const k = [...document.querySelectorAll("#halte i")], h = document.getElementById("halte");
    return { aktiv: m.aktiv, c: m.c, rate: m.rate, ziel: m.ziel, C: m.C, ru: m.ru, p: m.p, target: m.target, scrollY, ms, total: A.total(), v0: A.inst().find(q => q.name === sz).body.v0,
      leiste: k.length ? k.findIndex(i => i.classList.contains("on")) : null, leisteAn: h ? h.classList.contains("an") : null };
  }, SZ);
  const haltOf = z => { let b = 0, bd = 1e9; for (let j = 0; j < z.C.length; j++) { const d = Math.abs(z.c - z.C[j]); if (d < bd) { bd = d; b = j; } } return { j: b, d: bd }; };
  // warten, bis die Uhr an einem Halt steht und eine Weile nichts mehr passiert (vorgemerkte Schritte starten kurz nach der Ankunft)
  async function ruhe(maxMs = 40000) {
    const t0 = Date.now(); let still = 0, z;
    while (Date.now() - t0 < maxMs) {
      await schlaf(150); z = await zustand();
      const h = haltOf(z); const steht = z.aktiv ? (h.d < 1e-3 && Math.abs(z.rate) < 1e-3) : Math.abs(z.p - (z.alt ?? z.p)) < 1e-7;
      z.alt = z.p;
      still = steht ? still + 1 : 0;
      if (still >= 5) return z;
    }
    return z;
  }
  // Ausgangslage: auf Halt k springen (Sprung wie ein Anker), Zeit zum Setzen lassen, Aufzeichnung neu
  async function start(k) {
    await pg.evaluate(([v0, ru, tot]) => { window.__seite.setP((v0 + ru) / tot); }, [info.v0, info.ru[k], info.total]);
    await schlaf(600); await ruhe();
    await pg.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    await pg.mouse.move(cx, cy);
    await pg.evaluate(() => { window.__e = { t0: null, tMove: null, tMark: null, vis: [], cam0: null, mark0: null }; });
    await schlaf(300);
  }
  const ende = async (k0, extra = {}) => {
    const z = await ruhe(), h = haltOf(z), e = await pg.evaluate(() => window.__e);
    const soll = (info.v0 + info.ru[h.j]) / info.total * z.ms, abw = z.scrollY - soll;
    return { start: k0, ende: h.j, name: info.names[h.j], schritte: h.j - k0, besucht: e.vis.map(j => info.names[j]), scrollAbw_px: r1(abw), aktiv: z.aktiv, leiste: z.leiste, leisteOk: z.leiste === null ? null : z.leiste === h.j, e, z, ...extra };
  };
  // Eingaben
  const rad = async (n, dy, schritt) => { const t = []; for (let i = 0; i < n; i++) { t.push(pg.mouse.wheel(0, dy)); await schlaf(schritt); } await Promise.all(t); };
  const pad = async (dir, n = 60, dauer = 1000) => { const t = []; for (let i = 0; i < n; i++) { t.push(pg.mouse.wheel(0, dir * Math.max(1, Math.round(60 * Math.exp(-i / 20))))); await schlaf(dauer / n); } await Promise.all(t); };
  const touch = async dir => {   // dir 1 = Seite nach unten (Finger wandert nach oben)
    const x = cx, y0 = dir > 0 ? f.height * .72 : f.height * .28, send = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
    await send("touchStart", y0);
    for (let i = 1; i <= 10; i++) { await schlaf(8); await send("touchMove", y0 - dir * 25 * i); }
    await send("touchEnd", 0);
  };
  const klicks = async (id, n, abstand) => { const b = await pg.locator(id).boundingBox(); for (let i = 0; i < n; i++) { await pg.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await schlaf(abstand); } await pg.mouse.move(cx, cy); };
  const out = [];
  const fall = async (name, erwartet, k0, tun, pruef) => {
    if (!soll(name)) return null;
    await start(k0); await tun(); const a = await ende(k0);
    a.name_fall = name; a.erwartet = erwartet; a.ok = pruef ? pruef(a) : null;
    // Zusätzliche Prüfungen: Scrollposition passt zum Halt, Leiste zeigt den Halt
    a.scrollOk = Math.abs(a.scrollAbw_px) <= 3; out.push(a);
    console.log(name.padEnd(14), String(erwartet).padEnd(9), `${info.names[k0]} -> ${a.name} (${a.schritte >= 0 ? "+" : ""}${a.schritte})`.padEnd(40), "besucht", a.besucht.join(">").padEnd(60), "Scroll", String(a.scrollAbw_px).padStart(6), "px", "Leiste", a.leisteOk === null ? "–" : a.leisteOk ? "ok" : "FALSCH", a.ok === null ? "" : a.ok ? "OK" : "FEHLER");
    return a;
  };
  const folge = (a, richt) => { const lo = Math.min(a.start, a.ende), hi = Math.max(a.start, a.ende); for (let j = lo; j <= hi; j++) if (!a.besucht.includes(info.names[j])) return false; return true; };
  const genau = n => a => a.schritte === n && folge(a);
  const mid = Math.min(6, N - 2);
  console.log(`--- ${modus} ${f.width}x${f.height}, Szene ${SZ}, ${N} Halte: ${info.names.join(", ")} ---`);
  await fall("klick5", "1..2", 0, () => klicks("#next", 5, 40), a => a.schritte >= 1 && a.schritte <= 2 && folge(a));
  await fall("r-klick5", "-1..-2", mid, () => klicks("#prev", 5, 40), a => a.schritte <= -1 && a.schritte >= -2 && folge(a));
  await fall("rad", "+1", 0, () => rad(20, 120, 10), genau(1));
  await fall("r-rad", "-1", mid, () => rad(20, -120, 10), genau(-1));
  await fall("pad", "+1", 0, () => pad(1), genau(1));
  await fall("r-pad", "-1", mid, () => pad(-1), genau(-1));
  if (modus === "n") { await fall("touch", "+1", 0, () => touch(1), genau(1)); await fall("r-touch", "-1", mid, () => touch(-1), genau(-1)); }
  await fall("leer2", "+2", 0, async () => { await pg.keyboard.press("Space"); await schlaf(1500); await pg.keyboard.press("Space"); }, genau(2));
  await fall("r-leer2", "-2", mid, async () => { await pg.keyboard.press("Shift+Space"); await schlaf(1500); await pg.keyboard.press("Shift+Space"); }, genau(-2));
  await fall("pfeil2", "+2", 0, async () => { await pg.keyboard.press("ArrowDown"); await schlaf(1500); await pg.keyboard.press("ArrowDown"); }, genau(2));
  await fall("bild2", "+2", 0, async () => { await pg.keyboard.press("PageDown"); await schlaf(1500); await pg.keyboard.press("PageDown"); }, genau(2));
  await fall("r-bild2", "-2", mid, async () => { await pg.keyboard.press("PageUp"); await schlaf(1500); await pg.keyboard.press("PageUp"); }, genau(-2));
  await fall("rad2", "+2", 0, async () => { await rad(6, 120, 12); await schlaf(1200); await rad(6, 120, 12); }, genau(2));
  await fall("r-rad2", "-2", mid, async () => { await rad(6, -120, 12); await schlaf(1200); await rad(6, -120, 12); }, genau(-2));
  await fall("klick-umkehr", "0", 3, async () => { await klicks("#next", 1, 700); await klicks("#prev", 1, 0); }, a => a.schritte === 0);   // Umkehr mitten in der Fahrt: endet am Halt, von dem sie kam
  // scrollTo weit nach hinten: wie bisher (Vergleich mit dem früheren Stand über --vergleich)
  if (soll("scroll")) {
    await start(0);
    await pg.evaluate(() => { window.dispatchEvent(new Event("pointerdown")); const ms = document.documentElement.scrollHeight - innerHeight; scrollTo(0, ms * 0.55); });     // pointerdown löst die Sperre des Sprungs (wie ein Griff an die Scrollleiste)
    const a = await ende(0); a.name_fall = "scroll"; a.erwartet = "wie bisher"; out.push(a);
    const v = VERGLEICH && VERGLEICH.faelle.find(x => x.name_fall === "scroll");
    a.ok = v ? v.ende === a.ende && v.aktiv === a.aktiv : null;
    console.log("scroll".padEnd(14), "bisher".padEnd(9), `${info.names[0]} -> ${a.name} (${a.schritte >= 0 ? "+" : ""}${a.schritte})`.padEnd(40), "aktiv", a.aktiv, "p", r1(a.z.p, 4), "Scroll", a.scrollAbw_px, "px", a.ok === null ? "" : a.ok ? "OK (gleich wie vorher)" : "FEHLER (anders als vorher)");
  }
  // Austritt: ein Radstoß am letzten Halt führt in die Schiene, nicht in einem Zug durch die nächste Szene
  if (soll("austritt")) {
    await start(N - 1);
    const p0 = (await zustand()).p;
    await rad(20, 120, 10); await schlaf(3000);
    const z = await ruhe(15000); const a = { name_fall: "austritt", erwartet: "Schiene", aktiv: z.aktiv, dp: z.p - p0, p: z.p, leisteAn: z.leisteAn, scrollAbw_px: 0, ende: -1 };
    a.ok = !z.aktiv && z.p > p0; out.push(a);
    console.log("austritt".padEnd(14), "Schiene".padEnd(9), `letzter Halt -> aktiv ${z.aktiv}, p +${r1(a.dp * info.total, 1)} (Szenenweg), Leiste an ${z.leisteAn}`.padEnd(70), a.ok ? "OK" : "FEHLER");
  }
  // Reaktion: Radstoß (alle 30 ms 120), Zeit von der ersten Eingabe bis zur ersten Kamerabewegung und bis zum Umspringen der Halteleiste, je Fahrt mit bewegter Kamera (Halte 0, 1, 4, 6, 7 als Start)
  if (soll("reaktion")) {
    const rk = [];
    for (const k0 of [0, 1, 4, 6, 7].filter(k => k < N - 1)) {
      await start(k0);
      await rad(8, 120, 30);
      await schlaf(1200);
      const e = await pg.evaluate(() => window.__e);
      rk.push({ von: info.names[k0], kamera_ms: e.tMove != null && e.t0 != null ? r1(e.tMove - e.t0) : null, leiste_ms: e.tMark != null && e.t0 != null ? r1(e.tMark - e.t0) : null });
      await ruhe();
    }
    const med = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
    const a = { name_fall: "reaktion", erwartet: "-", kamera_ms: med(rk.map(x => x.kamera_ms)), leiste_ms: med(rk.map(x => x.leiste_ms)), roh: rk, ende: -1 };
    out.push(a);
    console.log("reaktion".padEnd(14), "".padEnd(9), `Radstoß: bis erste Kamerabewegung ${a.kamera_ms} ms (Median), bis Umspringen der Leiste ${a.leiste_ms ?? "–"} ms; je Fahrt: ` + rk.map(x => `${x.von} ${x.kamera_ms}`).join(", "));
  }
  await pg.close();
  console.log(`Konsolenfehler beim Laden und Prüfen: ${konsole.length}`);
  const fehler = out.filter(a => a.ok === false);
  console.log(`${modus}: ${out.filter(a => a.ok === true).length} Fälle in Ordnung, ${fehler.length} mit Befund${fehler.length ? ": " + fehler.map(a => a.name_fall).join(", ") : ""}; Scrollposition passt in ${out.filter(a => a.scrollOk).length} von ${out.filter(a => a.scrollOk !== undefined).length} Schrittfällen`);
  return { modus, szene: SZ, halte: info.names, konsolenfehler: konsole.length, faelle: out.map(a => { const { z, e, ...rest } = a; return rest; }), fehler: fehler.map(a => a.name_fall) };
}

let rc = 0;
await mitSperre(async () => {
  const o = await oeffnen(PORT, ROOTARG);
  try {
    const ergebnis = { tag: TAG, datum: new Date().toISOString(), root: ROOTARG || "Arbeitsstand", seite: SEITE_HTML, laeufe: [] };
    for (const m of MODI) {
      const l = await lauf(o, m); ergebnis.laeufe.push(l); if (l.fehler.length || l.konsolenfehler) rc = 1;
      const dir = path.join(SEITE, "_pruefung/eingabe"); fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `eingabe-${TAG}-${m}.json`), JSON.stringify({ tag: TAG, datum: ergebnis.datum, root: ergebnis.root, faelle: l.faelle, halte: l.halte, fehler: l.fehler }, null, 1));
    }
  } finally { await o.zu(); }
}, "eingabe");
process.exit(rc);
