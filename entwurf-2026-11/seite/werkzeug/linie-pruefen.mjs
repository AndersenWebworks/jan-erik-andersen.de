// Linie: geometrische Prüfung der Linienregeln (Szene eroeffnung, optional andere Szene), ein Befehl, kurze Antwort.
// Aufruf im Seitenordner:  node werkzeug/linie-pruefen.mjs [szene] [--n] [--hash x=y] [--alle] [--root <Ordner>]      (--n: hochkant 390 × 844, sonst Breitbild 1440 × 900)        Rückgabecode 0 = ohne Befund, 1 = Befund
// Gemessen wird an der Linie, die die Seite wirklich baut (Mittellinie des Schlauchs, kern.js ribbon) in den Bauzuständen, in denen sie gezeigt wird, nicht an Rezeptzahlen.
// Regeln (Quellen in werkzeug/README.md, Abschnitt Linie):
//   1 Form      weich, stetige Krümmung, keine Knicke (FASSUNG-2026-11.md:298 (1), :340): größter Knickwinkel zweier Sehnen von 0,3 und kleinster Radius (Kreis durch drei Punkte im Abstand 0,5)
//               gegen die Radien aus stationen.js (BAHN.R_KNICK im Raum, BAHN.R_MIN in der Ebene; Radius der Rundung darf höchstens 10 % unterschritten werden)
//   2 Lage      nie durch Bauteile (FASSUNG-2026-11.md:298 (2), :302): Mittellinie durchstößt keine Fläche der Faltteile (Dreiecke im jeweiligen Bauzustand)
//   3 Höhe      Linie und Punkt liegen über jeder flachen Fläche unter ihnen mindestens THREAD_Y (kern.js:2355; Toleranz 0,005: bis zu drei Ebenen · EPS) und nie knapp darunter
//   4 Bastellinien  Schnitt- und Falzlinien mindestens eine Ebene (EPS) über ihrem Besitzer (falt.js:9, DREHBUCH.md:111), dazu lift
//   5 Breite    der Querschnitt hat aus jeder Blickrichtung dieselbe Breite (kern.js ribbon): Schlauch statt flachem Band, geprüft an der Abweichung der Ringradien
import { oeffnen, SEITE } from "./seite-anbindung.mjs";
import fs from "node:fs"; import path from "node:path";
const args = process.argv.slice(2), hi = args.indexOf("--hash"), HASH = hi >= 0 ? args[hi + 1] : "ratio=fest";
const MODUS = args.includes("--n") ? "n" : "d", ALLE = args.includes("--alle"), ri = args.indexOf("--root"), ROOT2 = ri >= 0 ? path.resolve(args[ri + 1]) : undefined;      // --root: anderen Stand ausliefern (Vergleich vorher/nachher, Ordner mit entwurf-2026-11/seite darin)
const szene = args.find((a, i) => !a.startsWith("--") && (hi < 0 || i !== hi + 1) && (ri < 0 || i !== ri + 1)) || "eroeffnung";
const src = fs.readFileSync(path.join(SEITE, "stationen.js"), "utf8"), konst = n => +(src.match(new RegExp(n + ":\\s*([0-9.]+)")) || [])[1];
const R_KNICK = konst("R_KNICK"), R_MIN = konst("R_MIN"), R_BODEN = konst("R_BODEN") || R_KNICK, KNICK_MAX = 2 * Math.asin(.15 / R_KNICK) * 180 / Math.PI;      // größter Winkel zweier Sehnen von 0,3 bei der kleinsten Rundung R_KNICK
const o = await oeffnen(8955, ROOT2);
let befund = 0; const zeilen = [];
const melde = (ok, text, einzel = []) => { if (!ok) befund++; zeilen.push((ok ? "ok      " : "BEFUND  ") + text); for (const e of einzel.slice(0, ALLE ? 1e9 : 4)) zeilen.push("          " + e); if (!ALLE && einzel.length > 4) zeilen.push(`          … und ${einzel.length - 4} weitere`); };
try {
  const pg = await o.seite(MODUS, HASH);
  const r = await pg.evaluate(async ([name, RK, RM, RB, KMAX]) => {
    const A = window.__seite, T = A.THREE, I = A.inst().find(q => q.name === name), tot = A.total(), V = (a, b) => new T.Vector3().subVectors(a, b);
    const F = await import("/entwurf-2026-11/seite/falt.js"), EPS = F.EPS;
    const pc = A.pieces().filter(q => q.i === I.idx && q.kind === "route")[0];
    if (!pc) return { fehler: "keine Linie in " + name };
    const sp = pc.sp, N = pc.N, L = pc.curve.getLength(), ds = L / N, out = { N, L: +L.toFixed(2), THREAD_Y: .02 };
    const fmt = q => q.map(v => +v.toFixed(2)).join(",");
    // 1 Form
    const kk = Math.max(1, Math.round(.3 / ds)), kr = Math.max(1, Math.round(.5 / ds)); let knick = [], rad = [];
    for (let i = kk; i + kk <= N; i++) { const d1 = V(sp[i], sp[i - kk]), d2 = V(sp[i + kk], sp[i]); const ang = Math.acos(Math.max(-1, Math.min(1, d1.normalize().dot(d2.normalize())))) * 180 / Math.PI; knick.push([ang, i]); }
    for (let i = kr; i + kr <= N; i++) {
      const a = sp[i - kr], b = sp[i], c = sp[i + kr], ab = a.distanceTo(b), bc = b.distanceTo(c), ca = c.distanceTo(a), ar = V(b, a).cross(V(c, a)).length();
      if (ar > 1e-9) rad.push([ab * bc * ca / (2 * ar), i, Math.abs(c.y - a.y) < .05 && Math.abs(b.y - a.y) < .05]);
    }
    const headF = I.route.headN ? I.route.cum[I.route.headN - 1] / I.route.len : 0, imKopf = i => i / N < headF;          // Vorlauf im Raum (dotStart.head) gegen Szenenlauf
    { const km = knick.reduce((m, q) => q[0] > m[0] ? q : m, [0, 0]); out.knickMax = [km[0], fmt(sp[km[1]].toArray())]; }
    out.knickEng = []; { let c = null; for (const [ang, i] of knick) if (ang > KMAX + 1) { if (c && i - c.i1 <= 3) { c.i1 = i; c.a = Math.max(c.a, ang); } else { c = { i0: i, i1: i, a: ang, P: fmt(sp[i].toArray()) }; out.knickEng.push(c); } } }
    out.knickEng = out.knickEng.map(e => `Knick ${e.a.toFixed(0)}° > ${KMAX.toFixed(0)}° bei ${e.P}${imKopf(e.i0) ? " (Vorlauf)" : ""}`);
    // Radius: waagerecht gegen R_MIN, sonst gegen R_KNICK; Stellen mit zu engem Radius, zusammengefasst
    const eng = []; let cur = null;
    for (const [rr, i, flach] of rad) { const lim = (imKopf(i) ? RK : (flach ? RM : RK)) * .9; if (rr < lim) { if (cur && i - cur.i1 <= 3) { cur.i1 = i; cur.r = Math.min(cur.r, rr); } else { cur = { i0: i, i1: i, r: rr, lim, flach, P: fmt(sp[i].toArray()) }; eng.push(cur); } } }
    out.eng = eng.map(e => `r ${e.r.toFixed(2)} < ${e.lim.toFixed(2)} (${e.flach ? (imKopf(e.i0) ? "Vorlauf, R_KNICK" : "Ebene, R_MIN") : "Raum, R_KNICK"}) bei ${e.P}`);
    // 2 und 3: Zustände über den Scrollweg der Szene
    const nodes = I.M.dbg.nodes, durch = new Map(), tief = new Map();
    for (let v = 0; v <= I.body.v1 - I.body.v0; v += 3) {
      A.at((I.body.v0 + v) / tot);
      const idx = Math.floor(pc.g.drawRange.count / pc.ips); if (idx <= 1) continue;
      const { posT, nT } = I.M.dbg, nt = nT.length / 3, tri = [];
      for (let j = 0; j < nt; j++) {
        const a = [0, 1, 2].map(k => new T.Vector3(posT[(3 * j + k) * 3], posT[(3 * j + k) * 3 + 1], posT[(3 * j + k) * 3 + 2]).applyMatrix4(I.M4));
        const n = V(a[1], a[0]).cross(V(a[2], a[0])), ar = n.length(); if (ar < 1e-8 || nodes[nT[3 * j]] === nodes[0]) continue; n.divideScalar(ar);
        const v1 = V(a[1], a[0]), v2 = V(a[2], a[0]); tri.push({ a, n, v1, v2, d00: v1.dot(v1), d01: v1.dot(v2), d11: v2.dot(v2), nd: nodes[nT[3 * j]] });
      }
      const bary = (t, X) => { const w = V(X, t.a[0]), d20 = w.dot(t.v1), d21 = w.dot(t.v2), den = t.d00 * t.d11 - t.d01 * t.d01, bv = (t.d11 * d20 - t.d01 * d21) / den, bw = (t.d00 * d21 - t.d01 * d20) / den; return [1 - bv - bw, bv, bw]; };
      for (let i = 0; i < Math.min(idx, N); i++) {
        const P = sp[i], Q = sp[i + 1];
        for (const t of tri) {
          const dP = V(P, t.a[0]).dot(t.n), dQ = V(Q, t.a[0]).dot(t.n);
          if (dP * dQ < 0) { const X = P.clone().lerp(Q, dP / (dP - dQ)), b = bary(t, X); if (b[0] > 0 && b[1] > 0 && b[2] > 0) { const key = t.nd.tag + "|" + Math.round(i / 6); if (!durch.has(key)) durch.set(key, { tag: t.nd.tag, v, i, P: fmt(X.toArray()) }); } }
          if (Math.abs(t.n.y) > .95) {                                  // flache Fläche: Abstand der Mittellinie darüber
            const X = P.clone().addScaledVector(t.n, -dP), b = bary(t, X); if (b[0] > 0 && b[1] > 0 && b[2] > 0) {
              const h = (P.y - t.a[0].y) * Math.sign(t.n.y || 1) * 1; const hh = P.y - t.a[0].y;
              if (hh > -.12 && hh < .02 - .005) { const key = t.nd.tag + "|" + Math.round(i / 6); const o0 = tief.get(key); if (!o0 || hh < o0.h) tief.set(key, { tag: t.nd.tag, v, i, h: hh, P: fmt(P.toArray()) }); }
            }
          }
        }
      }
    }
    out.durch = [...durch.values()].map(e => `durch "${e.tag}" bei v ${e.v}, Stelle ${e.i}/${N}, ${e.P}`);
    out.tief = [...tief.values()].map(e => `Höhe ${e.h.toFixed(3)} über "${e.tag}" bei v ${e.v}, Stelle ${e.i}/${N}, ${e.P}`);
    // 4 Bastellinien
    A.at(I.body.v0 / tot); const segs = I.M.dbg.segs, bad = [];
    let nS = 0, minM = 1e9;
    for (const s of segs) { if (s.kind !== "c" && s.kind !== "f") continue; nS++; const m = (s.y - s.own.lvl * EPS) / EPS; minM = Math.min(minM, m); if (m < 1 - 1e-6) bad.push(`Teil "${s.ch.tag}" ${s.kind} y ${s.y.toFixed(5)} Besitzer-Ebene ${s.own.lvl}: nur ${m.toFixed(2)} Ebenen darüber`); }
    out.bast = { n: nS, min: +minM.toFixed(2), bad };
    // 5 Querschnitt: Ringradien aus den Vertices der Linie
    const pos = pc.g.getAttribute("position").array, vs = pc.vs; let rmin = 1e9, rmax = 0;
    if (vs > 3) for (let i = 2; i < N - 2; i += 7) { const c = sp[i]; for (let k = 0; k < vs; k++) { const d = Math.hypot(pos[(i * vs + k) * 3] - c.x, pos[(i * vs + k) * 3 + 1] - c.y, pos[(i * vs + k) * 3 + 2] - c.z); rmin = Math.min(rmin, d); rmax = Math.max(rmax, d); } }
    out.quer = { vs, rmin: +rmin.toFixed(4), rmax: +rmax.toFixed(4) };
    return out;
  }, [szene, R_KNICK, R_MIN, R_BODEN, KNICK_MAX]);
  if (r.fehler) { console.log(r.fehler); process.exit(2); }
  melde(!r.eng.length && !r.knickEng.length, `Form: Radien mindestens 90 % von R_MIN ${R_MIN} (Szenenlauf) bzw. R_KNICK ${R_KNICK} (Vorlauf im Raum; R_BODEN ${R_BODEN} ist nur die Obergrenze der Rundung); größter Knick ${r.knickMax[0].toFixed(1)}° bei ${r.knickMax[1]} (Grenze ${KNICK_MAX.toFixed(0)}°, Sehnen 0,3), Länge ${r.L}`, [...r.knickEng, ...r.eng]);
  melde(!r.durch.length, `Lage: Linie durchstößt ${r.durch.length} Fläche(n)`, r.durch);
  melde(!r.tief.length, `Höhe: ${r.tief.length} Stelle(n) knapp über oder unter einer flachen Fläche (Soll mindestens THREAD_Y ${r.THREAD_Y}, Toleranz 0,005: bis zu drei Ebenen · EPS)`, r.tief);
  melde(!r.bast.bad.length, `Bastellinien: ${r.bast.n} Schnitt- und Falzlinien, kleinster Abstand ${r.bast.min} Ebene(n) über dem Besitzer (Soll ≥ 1)`, r.bast.bad);
  melde(r.quer.vs > 3 && r.quer.rmax - r.quer.rmin < 1e-3, `Breite: Querschnitt ${r.quer.vs > 3 ? r.quer.vs + "-eckiger Schlauch, Ringradius " + r.quer.rmin + " bis " + r.quer.rmax : "flaches Band (#band=flach)"}`);
} finally { await o.zu(); }
for (const z of zeilen) console.log(z);
console.log(befund ? befund + " Befund(e)" : "ohne Befund");
fs.mkdirSync(path.join(SEITE, "_pruefung/linie"), { recursive: true });
if (!ROOT2) fs.writeFileSync(path.join(SEITE, "_pruefung/linie/linie-" + szene + (MODUS === "n" ? "-n" : "") + ".txt"), zeilen.join("\n") + `\n${befund ? befund + " Befund(e)" : "ohne Befund"}\n`);
process.exit(befund ? 1 : 0);
