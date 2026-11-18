// Haltepunkte: geometrische Prüfung ohne Film. Liegt das Pflichtmotiv jedes Haltepunkts im Frustum der Haltepunkt-Kamera, mit Sicherheitsrand rundum (Breitbild 1440 x 900 UND
// hochkant 390 x 844, dazu zwei weitere Größen)? Steht der Punkt im Bild? Verdeckt etwas das Motiv (Sehstrahlen zu Punkten der Motivbox gegen die Bauteilboxen)? Ein Befehl, kurze Antwort.
// Aufruf im Seitenordner:  node werkzeug/haltepunkte-pruefen.mjs [d|n|alle] [szene] [--szene a,b] [--alle-szenen] [--port n]      Rückgabecode 0 = ohne Befund, 1 = Befund
//   szene: Szene mit Haltepunkten (Standard eroeffnung; alte Aufrufe ohne Szene gelten für sie); --alle-szenen: jede Szene, die Haltepunkte hat (haltepunkte/register.js). Ergebnis je Szene
//   in _pruefung/haltepunkte-<szene>/geometrie.txt. Dazu die Szenenlänge (stationen.js, len) gegen den letzten Haltepunkt.
// Gemessen wird an der Kamera, die die Seite wirklich zeigt (Sprung auf die Ruhe des Haltepunkts, ein Bild abwarten), nicht an den Rezeptzahlen.
import { oeffnen, SEITE, SEITE_HTML } from "./seite-anbindung.mjs";
import { mitSperre } from "./sperre.mjs";
import fs from "node:fs"; import path from "node:path";
const argv = process.argv.slice(2), opt = n => { const i = argv.indexOf(n); return i < 0 ? null : argv.splice(i, 2)[1]; }, flag = n => { const i = argv.indexOf(n); return i < 0 ? false : !!argv.splice(i, 1); };
const PORT = +(opt("--port") || 8953), SZ_OPT = opt("--szene"), ALLE_SZ = flag("--alle-szenen");
// Schrift der Drucke im Raum (Stand 09.11.2026): Standard nur Bericht (kleinste Schrifthöhe im Bild je Haltepunkt); mit --druck-min <px> wird eine kleinere Schrift zum Befund
const DRUCK_MIN = +(opt("--druck-min") || 0);
const wahl = argv.find(a => ["d", "n", "alle"].includes(a)) || "alle", SZENEN = ALLE_SZ ? null : (SZ_OPT ? SZ_OPT.split(",") : [argv.find(a => !["d", "n", "alle"].includes(a)) || "eroeffnung"]);
// Fenstergrößen (03.11.2026): vier Breitbild (Format d) und hochkant 390 x 844 (Format n); d bzw. n wählt alle Größen des Formats
const GROESSEN = [["d", 1440, 900], ["d", 1280, 900], ["d", 1920, 1080], ["d", 1366, 768], ["n", 390, 844]].filter(g => wahl === "alle" || wahl === g[0]);
let befund = 0; const berichte = {};
await mitSperre(async () => {
const o = await oeffnen(PORT);
try {
  for (const [modus, W, H] of GROESSEN) {
    const pg = await o.leer({ width: W, height: H });
    await pg.goto(`http://127.0.0.1:${PORT}/${SEITE_HTML}#bau=sofort`);
    await pg.waitForFunction(() => window.__seite && window.__seite.inst().every(I => I.built), null, { timeout: 240000 });
    await pg.waitForTimeout(800);
    const szenen = SZENEN || await pg.evaluate(() => window.__seite.inst().filter(q => q.cfg.halt).map(q => q.name));
    for (const sz of szenen) {
    const bericht = berichte[sz] || (berichte[sz] = []);
    const r = await pg.evaluate(async sz => {
      const A = window.__seite, T = A.THREE, I = A.inst().find(q => q.name === sz), m0 = A.magnet(sz), D = m0.D, out = [];
      if (!D) return [{ fehlt: true }];
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const bl = I.boxes.map(b => ({ min: b.min.toArray(), max: b.max.toArray() }));
      const inBox = (P, b, e = .03) => P.x > b.min[0] - e && P.x < b.max[0] + e && P.y > b.min[1] - e && P.y < b.max[1] + e && P.z > b.min[2] - e && P.z < b.max[2] + e;
      const schnitt = (a, b, bx) => {                                  // Strecke a-b gegen Box (Slab-Test), Anteil des Eintritts oder null
        let t0 = 0, t1 = 1; for (const k of ["x", "y", "z"]) { const i = k === "x" ? 0 : k === "y" ? 1 : 2, d = b[k] - a[k]; if (Math.abs(d) < 1e-9) { if (a[k] < bx.min[i] || a[k] > bx.max[i]) return null; } else { let u0 = (bx.min[i] - a[k]) / d, u1 = (bx.max[i] - a[k]) / d; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return null; } }
        return t0;
      };
      for (let j = 0; j < D.stops.length; j++) {
        const S = D.stops[j], ruT = m0.ru[j];
        const IX = S.E && S.E.szene ? A.inst().find(q => q.name === S.E.szene) : I;                  // E.szene: Motiv in Koordinaten dieser Szene (Rückfahrt zum Namen), Sehstrahlen gegen deren Bauteile
        const blX = IX === I ? bl : IX.boxes.map(b => ({ min: b.min.toArray(), max: b.max.toArray() }));
        A.setP((I.body.v0 + ruT) / A.total());
        await wait(2200);                                              // zwei Bilder: Kamera ohne Gleiten (Sprung)
        // Sehstrahlen nur gegen Teile, die am Halt gebaut sind: Boxen aus dem aktuellen Bauzustand (M.dbg, wie partBoxes in kern.js), nicht aus b0/bMax; nicht aufgebaute oder eingeklappte Teile (in einer Achse ohne Ausdehnung) zählen nicht
        const jetzt = X => { const g = X.M && X.M.dbg; if (!g || !g.posT) return X.boxes.map(b => ({ min: b.min.toArray(), max: b.max.toArray() })); const per = new Map(), v = new T.Vector3();
          for (let k = 0; k < g.nT.length; k++) { const nd = g.nodes[g.nT[k]]; if (nd === g.nodes[0]) continue; v.set(g.posT[k * 3], g.posT[k * 3 + 1], g.posT[k * 3 + 2]);
            if (X.clip && (v.x < X.clip[0] || v.x > X.clip[1] || v.z < X.clip[2] || v.z > X.clip[3])) continue; let bx = per.get(nd); if (!bx) { bx = new T.Box3(); per.set(nd, bx); } bx.expandByPoint(v.clone().applyMatrix4(X.M4)); }
          return [...per.values()].filter(b => { const d = b.max.clone().sub(b.min); return Math.min(d.x, d.y, d.z) > 1e-4; }).map(b => ({ min: b.min.toArray(), max: b.max.toArray() })); };
        const blJ = jetzt(IX);
        const m = A.magnet(sz), cam = A.camera; cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const P = new T.Vector3(), proj = v => { P.copy(v).applyMatrix4(IX.M4); const q = P.clone(); q.project(cam); return { x: q.x, y: q.y, z: P.clone().applyMatrix4(cam.matrixWorldInverse).z }; };
        // Bildschirm mit Zeiger (bildschirm.js): steckt der Punkt im Tablett oder Monitor, ist er dort der Mauszeiger; das scharfe HTML darüber muss im Bild stehen
        // kleinste Schrift im Bild (px): je Textelement Schriftgröße × Verkürzung (Höhe der projizierten Zeile / Zeilenhöhe), nur sichtbare Elemente
        const schirm = [...document.querySelectorAll("#bildschirme [data-name]")].filter(e => e.style.display !== "none" && +getComputedStyle(e).opacity > .5).map(e => {
          const b = e.getBoundingClientRect(); let px = 1e9;
          for (const n of e.querySelectorAll("div")) { if (n._t !== "x" || !n.textContent.trim() || +getComputedStyle(n).opacity < .5) continue; const r = n.getBoundingClientRect(), lh = parseFloat(n.style.lineHeight), f = parseFloat(n.style.fontSize); if (r.width < 1 || r.bottom < Math.max(0, b.top) || r.top > Math.min(innerHeight, b.bottom) || r.right < 0 || r.left > innerWidth) continue; px = Math.min(px, f * r.height / lh); }
          return { name: e.dataset.name, im: b.width > 20 && b.right > 0 && b.bottom > 0 && b.left < innerWidth && b.top < innerHeight, px: px < 1e9 ? +px.toFixed(1) : null }; });
        // Drucke im Raum (mkPrint, kern.js): em in Bildpunkten = e (Welteinheiten je em) × Bildpunkte je Welteinheit entlang der Zeile bzw. der Spalte des Drucks (kleinerer Wert = mit Verkürzung); nur sichtbare Drucke mit Text,
        // deren Mitte im Bild steht (ohne Abdrücke der Lettern: Deckkraft über 0,5 und mindestens eine Zeile)
        const druck = (() => {
          const W2 = innerWidth, H2 = innerHeight, mp = new T.Vector3(), q0 = new T.Vector3(), q1 = new T.Vector3(); let kl = 1e9, wer = null, n = 0;
          const pxAt = (v, o) => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W2, (1 - q.y) / 2 * H2, q.z]; };
          for (const pr of I.prints) {
            if (!pr.t || !pr.mesh || !pr.mesh.parent || !pr.mesh.parent.visible || pr.mat.opacity < .5 || pr.t.tw < 1e-6) continue;
            pr.mesh.updateWorldMatrix(true, false); const M = pr.mesh.matrixWorld;
            mp.setFromMatrixPosition(M); const c = pxAt(mp); if (c[2] > 1 || c[0] < 0 || c[0] > W2 || c[1] < 0 || c[1] > H2) continue;
            const ex = new T.Vector3(1, 0, 0).transformDirection(M), ey = new T.Vector3(0, 1, 0).transformDirection(M), sc = new T.Vector3().setFromMatrixScale(M).x;
            q0.copy(mp).addScaledVector(ex, pr.e * sc); q1.copy(mp).addScaledVector(ey, pr.e * sc);
            const a = pxAt(q0), b = pxAt(q1), sx = Math.hypot(a[0] - c[0], a[1] - c[1]), sy = Math.hypot(b[0] - c[0], b[1] - c[1]), px = Math.min(sx, sy);
            n++; if (px < kl) { kl = px; wer = (pr.t.lines && pr.t.lines[0] ? String(pr.t.lines[0]).slice(0, 24) : "?"); }
          }
          return { n, px: n ? +kl.toFixed(1) : null, wer };
        })();
        const dK = I.tl.dotK(ruT), sRu = I.tl.sAt(ruT), hid = (I.route.hidden || []).find(h => sRu >= h[0] - 1e-6 && sRu <= h[1] + 1e-6), imGeraet = !!hid && dK < .02, nochNicht = !hid && dK < .02;
        // Punkt im Gerät: Stecker (Enden des versteckten Bereichs) bzw. Rand des Geräts statt Punkt prüfen
        const stecker = hid ? hid.map(sv => { const q = I.route.at(sv, new T.Vector3()).applyMatrix4(I.M4).project(cam); return { s: sv, x: q.x, y: q.y, im: Math.abs(q.x) < .94 && Math.abs(q.y) < .94 }; }) : null;
        const d = A.dot(A.p() * A.total()), dq = d ? (() => { const q = new T.Vector3(...d.p).project(cam); return { x: q.x, y: q.y }; })() : null;
        if (!S.motiv) { out.push({ j, name: S.name, motiv: false, dotx: dq && dq.x, doty: dq && dq.y, punkt: d && d.vis, dK, imGeraet, nochNicht, stecker, schirm, druck, cam: m.cam.map(v => +v.toFixed(2)), w: innerWidth, h: innerHeight }); continue; }
        const mn = S.motiv[0], mx = S.motiv[1], ecken = []; for (const x of [mn[0], mx[0]]) for (const y of [mn[1], mx[1]]) for (const z of [mn[2], mx[2]]) ecken.push(new T.Vector3(x, y, z));
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9, hinter = 0; for (const e of ecken) { const q = proj(e); if (q.z > -.05) hinter++; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
        const w = innerWidth, h = innerHeight, px = (a, b) => [(a + 1) / 2 * w, (1 - b) / 2 * h];
        const [l, o2] = px(x0, y1), [r, u] = px(x1, y0);
        // Sehstrahlen: Mitte und acht Punkte der Motivbox (Mitte der Flächen, 80 % der Ecken) gegen Bauteile außer denen, die den Punkt selbst enthalten
        // Punkte auf den der Kamera zugewandten Flächen der Motivbox (Mitte und vier innere Punkte je Fläche)
        const cw = cam.position.clone(), cl = cam.position.clone().applyMatrix4(new T.Matrix4().copy(IX.M4).invert()), pts = [];
        const ax = [[0, mn[0], -1], [0, mx[0], 1], [1, mn[1], -1], [1, mx[1], 1], [2, mn[2], -1], [2, mx[2], 1]];
        for (const [a, v, sg] of ax) {
          if ((cl.getComponent(a) - v) * sg <= 0) continue;
          const o1 = (a + 1) % 3, o2 = (a + 2) % 3;
          for (const [f1, f2] of [[.5, .5], [.15, .15], [.85, .15], [.15, .85], [.85, .85]]) { const q = [0, 0, 0]; q[a] = v; q[o1] = mn[o1] + (mx[o1] - mn[o1]) * f1; q[o2] = mn[o2] + (mx[o2] - mn[o2]) * f2; pts.push(q); }
        }
        let verdeckt = 0; const wer = new Set();
        for (const q of pts) { const Q = new T.Vector3(...q).applyMatrix4(IX.M4); let hit = null; for (const b of blJ) { if (inBox(Q, b, .08)) continue; const t = schnitt(cw, Q, b); if (t !== null && t < .999) { hit = b; break; } } if (hit) { verdeckt++; wer.add(hit.min.map(v => +v.toFixed(1)).join(",") + ".." + hit.max.map(v => +v.toFixed(1)).join(",")); } }
        out.push({ j, name: S.name, rand: S.rand !== undefined ? S.rand : D.rand, links: l, oben: o2, rechts: w - r, unten: h - u, breite: r - l, hoehe: u - o2, hinter, dotx: dq && dq.x, doty: dq && dq.y, punkt: d && d.vis, dK, imGeraet, nochNicht, stecker, schirm, druck, verdeckt, von: pts.length, wer: [...wer], cam: m.cam.map(v => +v.toFixed(2)), w, h });
      }
      const T0 = I.tl.T, last = m0.ru[m0.ru.length - 1]; out.push({ laenge: true, T: T0, last });
      return out;
    }, sz);
    for (const s of r) {
      if (s.fehlt) { befund++; const z = `${modus} ${W}x${H}  Szene ${sz}: keine Haltepunkte (cfg.halt fehlt oder Szene nicht gebaut)  BEFUND`; console.log(z); bericht.push(z); continue; }
      if (s.laenge) { const bad = s.last > s.T + 1e-6; if (bad) befund++; const z = `${modus} ${W}x${H}  Szenenlänge ${s.T} vh (stationen.js), letzter Haltepunkt t ${s.last}, Rest ${+(s.T - s.last).toFixed(1)} vh auf der Schiene  ${bad ? "BEFUND: letzter Haltepunkt hinter der Szenenlänge" : "ok"}`; console.log(z); bericht.push(z); continue; }
      const punktTest = () => {                                    // [Befund?, Text]
        if (s.imGeraet && s.schirm && s.schirm.some(q => q.im)) { const k = Math.min(...s.schirm.filter(q => q.im && q.px).map(q => q.px)); return [k < 15 ? `Schrift auf dem Bildschirm ${k} px (< 15)` : null, "Punkt im Gerät, Zeiger auf dem Bildschirm (" + s.schirm.filter(q => q.im).map(q => q.name + " " + q.px + " px").join(", ") + ") ganz im Bild"]; }
        if (s.imGeraet) return s.stecker.some(q => q.im) ? [null, "Punkt im Gerät (nicht sichtbar), Stecker im Bild: " + s.stecker.map(q => `s ${q.s.toFixed(2)} (${q.x.toFixed(2)}, ${q.y.toFixed(2)}) ${q.im ? "im Bild" : "außerhalb"}`).join("; ")] : ["Punkt im Gerät, kein Stecker im Bild (" + s.stecker.map(q => `s ${q.s.toFixed(2)} (${q.x.toFixed(2)}, ${q.y.toFixed(2)})`).join("; ") + ")", ""];
        if (s.nochNicht) return [null, "Punkt noch nicht erschienen (Punkt-Test ausgelassen)"];
        if (s.punkt && s.dotx !== null && (Math.abs(s.dotx) > .94 || Math.abs(s.doty) > .94)) return ["Punkt aus dem Bild", ""];
        return [null, ""];
      };
      const dr = s.druck && s.druck.px !== null ? ` Druckschrift min ${s.druck.px} px ("${s.druck.wer}", ${s.druck.n} Drucke im Bild)` : "";
      const drBad = DRUCK_MIN && s.druck && s.druck.px !== null && s.druck.px < DRUCK_MIN ? `Druckschrift ${s.druck.px} px < ${DRUCK_MIN}` : null;
      if (s.motiv === false) {
        const [pb, pn] = punktTest(), probs = pb ? [pb] : []; if (drBad) probs.push(drBad);
        if (probs.length) befund++;
        const zeile = `${modus} ${W}x${H}  ${String(s.j).padEnd(2)}${s.name.padEnd(8)} ohne Motiv (Stellung aus der Schiene), Punkt ${s.dotx === null || s.dotx === undefined ? "-" : `(${s.dotx.toFixed(2)}, ${s.doty.toFixed(2)})`}  ${pn}${dr}  ${probs.length ? "BEFUND: " + probs.join("; ") : "ok"}`;
        console.log(zeile); bericht.push(zeile); continue;
      }
      const rd = Math.min(...[s.links, s.rechts].map(v => v / s.w), ...[s.oben, s.unten].map(v => v / s.h)), soll = s.rand;
      const probs = [];
      if (s.hinter) probs.push("Motiv hinter der Kamera");
      // Toleranz 0,1 % (rund 0,4 px hochkant): bei maxBreite .9 liegt der Rand rechnerisch genau auf .05, die Rundung der Projektion schlug dort an (Karte hochkant, 09.11.2026)
      if (rd < soll - 1e-3) probs.push(`Rand ${(rd * 100).toFixed(1)} % < ${(soll * 100).toFixed(0)} %`);
      const [pb, pn] = punktTest(); if (pb) probs.push(pb); if (drBad) probs.push(drBad);
      if (s.verdeckt > 1) probs.push(`${s.verdeckt}/${s.von} Sehstrahlen verdeckt (${s.wer.slice(0, 2).join(" | ")})`);
      if (probs.length) befund++;
      const zeile = `${modus} ${W}x${H}  ${String(s.j).padEnd(2)}${s.name.padEnd(8)} Motiv ${Math.round(s.breite)}x${Math.round(s.hoehe)} px, Rand l${Math.round(s.links)} r${Math.round(s.rechts)} o${Math.round(s.oben)} u${Math.round(s.unten)} px (min ${(rd * 100).toFixed(1)} %)  Punkt ${s.dotx === null ? "-" : `(${s.dotx.toFixed(2)}, ${s.doty.toFixed(2)})`}${pn ? " [" + pn + "]" : ""}  verdeckt ${s.verdeckt}/${s.von}${dr}  ${probs.length ? "BEFUND: " + probs.join("; ") : "ok"}`;
      console.log(zeile); bericht.push(zeile);
    }
    }
    await pg.close();
  }
} finally { await o.zu(); }
});
for (const [sz, bericht] of Object.entries(berichte)) {
  const dir = path.join(SEITE, "_pruefung/haltepunkte-" + sz); fs.mkdirSync(dir, { recursive: true });
  const n = bericht.filter(z => /BEFUND/.test(z)).length;
  fs.writeFileSync(path.join(dir, "geometrie.txt"), bericht.join("\n") + `\n${n ? n + " Befund(e)" : "ohne Befund"}\n`);
}
console.log(befund ? befund + " Befund(e)" : "ohne Befund");
process.exit(befund ? 1 : 0);
