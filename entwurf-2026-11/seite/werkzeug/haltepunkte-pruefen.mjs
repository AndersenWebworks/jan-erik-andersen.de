// Haltepunkte: geometrische Prüfung ohne Film. Liegt das Pflichtmotiv jedes Haltepunkts im Frustum der Haltepunkt-Kamera, mit Sicherheitsrand rundum (Breitbild 1440 x 900 UND
// hochkant 390 x 844, dazu zwei weitere Größen)? Steht der Punkt im Bild? Verdeckt etwas das Motiv (Sehstrahlen zu Punkten der Motivbox gegen die Bauteilboxen)? Ein Befehl, kurze Antwort.
// Aufruf im Seitenordner:  node werkzeug/haltepunkte-pruefen.mjs [d|n|alle]      Rückgabecode 0 = ohne Befund, 1 = Befund
// Gemessen wird an der Kamera, die die Seite wirklich zeigt (Sprung auf die Ruhe des Haltepunkts, ein Bild abwarten), nicht an den Rezeptzahlen.
import { oeffnen, SEITE, FORMATE } from "./seite-anbindung.mjs";
import fs from "node:fs"; import path from "node:path";
const wahl = process.argv[2] || "alle";
const GROESSEN = [["d", 1440, 900], ["n", 390, 844], ["d", 1920, 1080], ["d", 1280, 720], ["n", 360, 740]].filter(g => wahl === "alle" || (wahl === g[0] && g[1] === FORMATE[wahl].width));
const o = await oeffnen(8953);
let befund = 0; const bericht = [];
try {
  for (const [modus, W, H] of GROESSEN) {
    const pg = await o.leer({ width: W, height: H });
    await pg.goto(`http://127.0.0.1:8953/entwurf-2026-11/seite/index.html`);
    await pg.waitForFunction(() => window.__seite && window.__seite.inst().every(I => I.built), null, { timeout: 240000 });
    await pg.waitForTimeout(800);
    const r = await pg.evaluate(async () => {
      const A = window.__seite, T = A.THREE, I = A.inst()[0], m0 = A.magnet(), D = m0.D, out = [];
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const bl = I.boxes.map(b => ({ min: b.min.toArray(), max: b.max.toArray() }));
      const inBox = (P, b, e = .03) => P.x > b.min[0] - e && P.x < b.max[0] + e && P.y > b.min[1] - e && P.y < b.max[1] + e && P.z > b.min[2] - e && P.z < b.max[2] + e;
      const schnitt = (a, b, bx) => {                                  // Strecke a-b gegen Box (Slab-Test), Anteil des Eintritts oder null
        let t0 = 0, t1 = 1; for (const k of ["x", "y", "z"]) { const i = k === "x" ? 0 : k === "y" ? 1 : 2, d = b[k] - a[k]; if (Math.abs(d) < 1e-9) { if (a[k] < bx.min[i] || a[k] > bx.max[i]) return null; } else { let u0 = (bx.min[i] - a[k]) / d, u1 = (bx.max[i] - a[k]) / d; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return null; } }
        return t0;
      };
      for (let j = 0; j < D.stops.length; j++) {
        const S = D.stops[j], ruT = m0.ru[j];
        A.setP((I.body.v0 + ruT) / A.total());
        await wait(2200);                                              // zwei Bilder: Kamera ohne Gleiten (Sprung)
        const m = A.magnet(), cam = A.camera; cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const P = new T.Vector3(), proj = v => { P.copy(v).applyMatrix4(I.M4); const q = P.clone(); q.project(cam); return { x: q.x, y: q.y, z: P.clone().applyMatrix4(cam.matrixWorldInverse).z }; };
        const mn = S.motiv[0], mx = S.motiv[1], ecken = []; for (const x of [mn[0], mx[0]]) for (const y of [mn[1], mx[1]]) for (const z of [mn[2], mx[2]]) ecken.push(new T.Vector3(x, y, z));
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9, hinter = 0; for (const e of ecken) { const q = proj(e); if (q.z > -.05) hinter++; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
        const w = innerWidth, h = innerHeight, px = (a, b) => [(a + 1) / 2 * w, (1 - b) / 2 * h];
        const [l, o2] = px(x0, y1), [r, u] = px(x1, y0);
        // Punkt
        const d = A.dot(A.p() * A.total()), dq = d ? (() => { const q = new T.Vector3(...d.p).project(cam); return { x: q.x, y: q.y }; })() : null;
        // Sehstrahlen: Mitte und acht Punkte der Motivbox (Mitte der Flächen, 80 % der Ecken) gegen Bauteile außer denen, die den Punkt selbst enthalten
        // Punkte auf den der Kamera zugewandten Flächen der Motivbox (Mitte und vier innere Punkte je Fläche)
        const cw = cam.position.clone(), cl = cam.position.clone().applyMatrix4(new T.Matrix4().copy(I.M4).invert()), pts = [];
        const ax = [[0, mn[0], -1], [0, mx[0], 1], [1, mn[1], -1], [1, mx[1], 1], [2, mn[2], -1], [2, mx[2], 1]];
        for (const [a, v, sg] of ax) {
          if ((cl.getComponent(a) - v) * sg <= 0) continue;
          const o1 = (a + 1) % 3, o2 = (a + 2) % 3;
          for (const [f1, f2] of [[.5, .5], [.15, .15], [.85, .15], [.15, .85], [.85, .85]]) { const q = [0, 0, 0]; q[a] = v; q[o1] = mn[o1] + (mx[o1] - mn[o1]) * f1; q[o2] = mn[o2] + (mx[o2] - mn[o2]) * f2; pts.push(q); }
        }
        let verdeckt = 0; const wer = new Set();
        for (const q of pts) { const Q = new T.Vector3(...q).applyMatrix4(I.M4); let hit = null; for (const b of bl) { if (inBox(Q, b, .08)) continue; const t = schnitt(cw, Q, b); if (t !== null && t < .999) { hit = b; break; } } if (hit) { verdeckt++; wer.add(hit.min.map(v => +v.toFixed(1)).join(",") + ".." + hit.max.map(v => +v.toFixed(1)).join(",")); } }
        out.push({ j, name: S.name, rand: S.rand !== undefined ? S.rand : D.rand, links: l, oben: o2, rechts: w - r, unten: h - u, breite: r - l, hoehe: u - o2, hinter, dotx: dq && dq.x, doty: dq && dq.y, punkt: d && d.vis, verdeckt, von: pts.length, wer: [...wer], cam: m.cam.map(v => +v.toFixed(2)), w, h });
      }
      return out;
    });
    await pg.close();
    for (const s of r) {
      const rd = Math.min(...[s.links, s.rechts].map(v => v / s.w), ...[s.oben, s.unten].map(v => v / s.h)), soll = s.rand;
      const probs = [];
      if (s.hinter) probs.push("Motiv hinter der Kamera");
      if (rd < soll) probs.push(`Rand ${(rd * 100).toFixed(1)} % < ${(soll * 100).toFixed(0)} %`);
      if (s.punkt && s.dotx !== null && (Math.abs(s.dotx) > .94 || Math.abs(s.doty) > .94)) probs.push("Punkt aus dem Bild");
      if (s.verdeckt > 1) probs.push(`${s.verdeckt}/${s.von} Sehstrahlen verdeckt (${s.wer.slice(0, 2).join(" | ")})`);
      if (probs.length) befund++;
      const zeile = `${modus} ${W}x${H}  ${String(s.j).padEnd(2)}${s.name.padEnd(8)} Motiv ${Math.round(s.breite)}x${Math.round(s.hoehe)} px, Rand l${Math.round(s.links)} r${Math.round(s.rechts)} o${Math.round(s.oben)} u${Math.round(s.unten)} px (min ${(rd * 100).toFixed(1)} %)  Punkt ${s.dotx === null ? "-" : `(${s.dotx.toFixed(2)}, ${s.doty.toFixed(2)})`}  verdeckt ${s.verdeckt}/${s.von}  ${probs.length ? "BEFUND: " + probs.join("; ") : "ok"}`;
      console.log(zeile); bericht.push(zeile);
    }
  }
} finally { await o.zu(); }
fs.mkdirSync(path.join(SEITE, "_pruefung/haltepunkte-eroeffnung"), { recursive: true });
fs.writeFileSync(path.join(SEITE, "_pruefung/haltepunkte-eroeffnung/geometrie.txt"), bericht.join("\n") + `\n${befund ? befund + " Befund(e)" : "ohne Befund"}\n`);
console.log(befund ? befund + " Befund(e)" : "ohne Befund");
process.exit(befund ? 1 : 0);
