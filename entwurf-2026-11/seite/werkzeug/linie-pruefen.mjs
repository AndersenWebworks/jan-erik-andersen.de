// Linie: geometrische Prüfung der Linienregeln (Standard Szene eroeffnung; jede Szene mit Tron-Weg, def.weg.tron bzw. def.dotStart.tron), ein Befehl, kurze Antwort.
// Aufruf im Seitenordner:  node werkzeug/linie-pruefen.mjs [szene] [--n] [--hash x=y] [--alle] [--root <Ordner>] [--ab <haltepunkt>] [--port n]
//   --ab: Haltepunkt, ab dessen Bauzustand b die Linie gezeigt wird und geprüft ist (Standard „bau“, falls vorhanden, sonst der erste Haltepunkt); --port: Port des Prüfservers (Standard 8955)      (--n: hochkant 390 × 844, sonst Breitbild 1440 × 900)        Rückgabecode 0 = ohne Befund, 1 = Befund
// Gemessen wird an der Linie, die die Seite wirklich baut (Mittellinie des Schlauchs, kern.js ribbon) in den Bauzuständen, in denen sie gezeigt wird, nicht an Rezeptzahlen.
// Regeln (Quellen in werkzeug/README.md, Abschnitt Linie):
//   1 Form      weich, stetige Krümmung, keine Knicke (FASSUNG-2026-11.md:298 (1), :340): größter Knickwinkel zweier Sehnen von 0,3 und kleinster Radius (Kreis durch drei Punkte im Abstand 0,5)
//               gegen die Radien aus stationen.js (BAHN.R_KNICK im Raum, BAHN.R_MIN in der Ebene; Radius der Rundung darf höchstens 10 % unterschritten werden)
//   2 Lage      nie durch Bauteile (FASSUNG-2026-11.md:298 (2), :302): Mittellinie durchstößt keine Fläche der Faltteile (Dreiecke im jeweiligen Bauzustand)
//   3 Höhe      Linie und Punkt liegen über jeder flachen Fläche unter ihnen mindestens THREAD_Y (kern.js:2355; Toleranz 0,005: bis zu drei Ebenen · EPS) und nie knapp darunter
//   4 Bastellinien  Schnitt- und Falzlinien mindestens eine Ebene (EPS) über ihrem Besitzer (falt.js:9, DREHBUCH.md:111), dazu lift
//   5 Breite    der Querschnitt hat aus jeder Blickrichtung dieselbe Breite (kern.js ribbon): Schlauch statt flachem Band, geprüft an der Abweichung der Ringradien
import { oeffnen, SEITE } from "./seite-anbindung.mjs";
import { mitSperre } from "./sperre.mjs";
import fs from "node:fs"; import path from "node:path";
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const HASH = opt("--hash") || "ratio=fest", AB = opt("--ab"), PORT = +(opt("--port") || 8955), ROOTARG = opt("--root");
const MODUS = args.includes("--n") ? "n" : "d", ALLE = args.includes("--alle"), ROOT2 = ROOTARG ? path.resolve(ROOTARG) : undefined;      // --root: anderen Stand ausliefern (Vergleich vorher/nachher, Ordner mit entwurf-2026-11/seite darin)
const szene = args.find(a => !a.startsWith("--")) || "eroeffnung";
const src = fs.readFileSync(path.join(SEITE, "stationen.js"), "utf8"), konst = n => +(src.match(new RegExp(n + ":\\s*([0-9.]+)")) || [])[1];
const R_KNICK = konst("R_KNICK"), R_MIN = konst("R_MIN"), R_BODEN = konst("R_BODEN") || R_KNICK, KNICK_MAX = 2 * Math.asin(.15 / R_KNICK) * 180 / Math.PI;      // größter Winkel zweier Sehnen von 0,3 bei der kleinsten Rundung R_KNICK
let befund = 0; const zeilen = [];
const melde = (ok, text, einzel = []) => { if (!ok) befund++; zeilen.push((ok ? "ok      " : "BEFUND  ") + text); for (const e of einzel.slice(0, ALLE ? 1e9 : 4)) zeilen.push("          " + e); if (!ALLE && einzel.length > 4) zeilen.push(`          … und ${einzel.length - 4} weitere`); };
let abbruch = null;
await mitSperre(async () => {
const o = await oeffnen(PORT, ROOT2);
try {
  const pg = await o.seite(MODUS, HASH);
  const r = await pg.evaluate(async ([name, RK, RM, RB, KMAX, AB]) => {
    const A = window.__seite, T = A.THREE, I = A.inst().find(q => q.name === name), tot = A.total(), V = (a, b) => new T.Vector3().subVectors(a, b);
    const F = await import("/entwurf-2026-11/seite/falt.js"), EPS = F.EPS;
    const pc = A.pieces().filter(q => q.i === I.idx && q.kind === "route")[0];
    if (!pc) return { fehler: "keine Linie in " + name };
    const sp = pc.sp, N = pc.N, L = pc.curve.getLength(), ds = L / N, out = { N, L: +L.toFixed(2), THREAD_Y: .02 };
    const fmt = q => q.map(v => +v.toFixed(2)).join(",");
    if (I.route.exact) {
      // Tron-Weg (tron.js, 03.11.2026): neue Regeln statt „weich geschwungen“
      const Tn = await import("/entwurf-2026-11/seite/tron.js"), W = I.route.tron, tl = I.tl, hid = I.route.hidden || [], Minv = I.M4.clone().invert(), RMIN = Tn.TRON.R_MIN, GR = +(.03 - .005).toFixed(3);
      const cum = [0]; for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + sp[i].distanceTo(sp[i - 1]));
      const inHid = (s, e = 0) => hid.some(h => s > h[0] - e && s < h[1] + e);
      const marken = Object.entries(W.marken), P3 = q => q.map(v => +v.toFixed(3)).join(", ");
      const loc = i => { const s = cum[i], q = sp[i], l = q.clone().applyMatrix4(Minv); let nm = "", dm = 1e9; for (const [k, ms] of marken) if (Math.abs(ms - s) < Math.abs(dm)) { dm = ms - s; nm = k; } return `s ${s.toFixed(3)}${nm ? " (Marke " + nm + (dm > 0 ? " −" : " +") + Math.abs(dm).toFixed(3) + ")" : ""}, Szene (${P3(l.toArray())}), Welt (${P3(q.toArray())})`; };
      const X = { fehler: W.fehler.slice(), form: [], abw: [], knick: [], durch: [], boxen: [], tief: [], N, len: +W.len.toFixed(3), lenSp: +cum[N].toFixed(3), rMin: RMIN, abstandMin: GR, versteckt: hid.length ? "versteckt " + hid.map(h => `s ${h[0].toFixed(2)}–${h[1].toFixed(2)}`).join(", ") : "keine versteckten Bereiche" };
      X.nStuecke = W.stuecke.length; X.nGerade = W.stuecke.filter(q => q.art === "gerade").length; X.nBogen = X.nStuecke - X.nGerade;
      if (Math.abs(W.len - cum[N]) > .02) X.fehler.push(`Länge der gerenderten Mittellinie ${cum[N].toFixed(3)} weicht von der Weglänge ${W.len.toFixed(3)} ab`);
      // (b) Stücke: gerade achsparallel, Bogen genau ein Viertelkreis mit r >= R_MIN
      let rKlein = 99;
      for (const q of W.stuecke) {
        if (q.art === "gerade") {
          const d = [0, 1, 2].map(k => Math.abs(q.b[k] - q.a[k])), ax = "xyz".indexOf(q.achse), fremd = Math.max(...d.filter((_, k) => k !== ax));
          if (fremd > 1e-6) X.form.push(`Gerade s ${q.s0.toFixed(3)}–${q.s1.toFixed(3)} nicht achsparallel (Abweichung ${fremd.toExponential(1)}), ${P3(q.a)} → ${P3(q.b)}`);
          if (Math.abs((q.s1 - q.s0) - Math.hypot(...d)) > 1e-4) X.form.push(`Gerade s ${q.s0.toFixed(3)}–${q.s1.toFixed(3)}: Länge passt nicht zu den Enden`);
        } else {
          rKlein = Math.min(rKlein, q.r);
          if (q.r < RMIN - 1e-9) X.form.push(`Bogen s ${q.s0.toFixed(3)}–${q.s1.toFixed(3)} bei ${P3(q.c)}: r ${q.r} < R_MIN ${RMIN}`);
          const soll = Math.PI * q.r / 2; if (Math.abs((q.s1 - q.s0) - soll) / soll > 2e-3) X.form.push(`Bogen s ${q.s0.toFixed(3)}–${q.s1.toFixed(3)} bei ${P3(q.c)}: kein Viertelkreis (Länge ${(q.s1 - q.s0).toFixed(4)}, Soll ${soll.toFixed(4)})`);
        }
      }
      X.rKlein = rKlein === 99 ? "-" : rKlein;
      // gerenderte Mittellinie (piece.sp, Welt) in Szenenkoordinaten gegen den Weg
      let cur = null; X.abwMax = 0;
      for (let i = 0; i <= N; i++) {
        const q = sp[i].clone().applyMatrix4(Minv), a = Tn.abweichung(W, [q.toArray()]).max; X.abwMax = Math.max(X.abwMax, a);
        if (a > 1e-3) { if (cur && i - cur.i1 <= 2) { cur.i1 = i; if (a > cur.a) { cur.a = a; cur.i = i; } } else { cur = { i0: i, i1: i, a, i }; X.abw.push(cur); } }
      }
      X.abw = X.abw.map(e => `Abweichung ${e.a.toExponential(2)} vom Weg, Stellen ${e.i0}–${e.i1}, größte bei ${loc(e.i)}`);
      // (c) Knicke zwischen aufeinanderfolgenden Abtaststücken
      X.knickMax = [0, "-"]; cur = null;
      for (let i = 1; i < N; i++) {
        const d1 = V(sp[i], sp[i - 1]), d2 = V(sp[i + 1], sp[i]); if (d1.length() < 1e-9 || d2.length() < 1e-9 || inHid(cum[i])) continue;
        const ang = Math.acos(Math.max(-1, Math.min(1, d1.normalize().dot(d2.normalize())))) * 180 / Math.PI;
        if (ang > X.knickMax[0]) X.knickMax = [ang, loc(i)];
        if (ang > 3.5) { if (cur && i - cur.i1 <= 2) { cur.i1 = i; if (ang > cur.a) { cur.a = ang; cur.i = i; } } else { cur = { i1: i, a: ang, i }; X.knick.push(cur); } }
      }
      X.knick = X.knick.map(e => `Knick ${e.a.toFixed(1)}° > 3,5° bei ${loc(e.i)}`);
      // (d), (e): Zustände über den Scrollweg; der Bauzustand ändert sich nur in den Ereignisphasen, geprüft wird je Zustand alles Gezeichnete (neue Stellen, bei geändertem Bauzustand alle)
      // Bauzustand, ab dem die Linie gezeigt wird: der des Haltepunkts AB (Standard „bau“, sonst der erste); ohne Haltepunkte (Tron-Weg mit normaler Zeitleiste) 0
      const hzs = tl.hz ? tl.hz.stops : [], stAb = hzs.find(q => q.name === (AB || "bau")) || (AB ? null : hzs[0]);
      if (AB && !stAb) return { fehler: "Haltepunkt " + AB + " (--ab) gibt es in " + name + " nicht" };
      const bBau = stAb ? stAb.b : 0, ts = new Set([0, tl.T]); for (const q of hzs) { ts.add(q.an); ts.add(q.ru); } for (let t = 0; t <= tl.T; t += 2) ts.add(t);
      const nodes = I.M.dbg.nodes, grp = new Map(), grpT = new Map(), bset = [];
      let lastB = null, chk = 0, tri = [], dMin = 1e9;
      const Tr = new T.Triangle(), Cp = new T.Vector3();
      for (const t of [...ts].sort((a, b) => a - b)) {
        const b = tl.bAt(t), s = tl.sAt(t); if (b < bBau - 1e-4) continue;
        let nD = 0; while (nD <= N && cum[nD] <= s + 1e-9) nD++; if (nD < 2) continue;
        if (lastB === null || Math.abs(b - lastB) > 1e-5) {
          A.at((I.body.v0 + t) / tot); lastB = b; chk = 0; bset.push(+b.toFixed(3));
          const { posT, nT } = I.M.dbg, nt = nT.length / 3; tri = [];
          for (let j = 0; j < nt; j++) {
            if (nodes[nT[3 * j]] === nodes[0]) continue;
            const a = [0, 1, 2].map(k => new T.Vector3(posT[(3 * j + k) * 3], posT[(3 * j + k) * 3 + 1], posT[(3 * j + k) * 3 + 2]).applyMatrix4(I.M4));
            const n = V(a[1], a[0]).cross(V(a[2], a[0])), ar = n.length(); if (ar < 1e-8) continue; n.divideScalar(ar);
            const v1 = V(a[1], a[0]), v2 = V(a[2], a[0]);
            tri.push({ a, n, v1, v2, d00: v1.dot(v1), d01: v1.dot(v2), d11: v2.dot(v2), tag: nodes[nT[3 * j]].tag, flach: Math.abs(n.y) > .95,
              lo: [Math.min(a[0].x, a[1].x, a[2].x) - GR, Math.min(a[0].y, a[1].y, a[2].y) - GR, Math.min(a[0].z, a[1].z, a[2].z) - GR], hi: [Math.max(a[0].x, a[1].x, a[2].x) + GR, Math.max(a[0].y, a[1].y, a[2].y) + GR, Math.max(a[0].z, a[1].z, a[2].z) + GR] });
          }
          X.nTri = tri.length;
        }
        for (let i = chk; i < nD; i++) {
          if (inHid(cum[i], .08)) continue;
          const Pp = sp[i];
          for (const q of tri) {
            // (e) flache Fläche unter bzw. über dem Punkt: Höhe der Mittellinie darüber
            if (q.flach) {
              const w = V(Pp, q.a[0]), dd = w.dot(q.n), X0 = Pp.clone().addScaledVector(q.n, -dd), w2 = V(X0, q.a[0]), d20 = w2.dot(q.v1), d21 = w2.dot(q.v2), den = q.d00 * q.d11 - q.d01 * q.d01, bv = (q.d11 * d20 - q.d01 * d21) / den, bw = (q.d00 * d21 - q.d01 * d20) / den;
              if (bv > 0 && bw > 0 && 1 - bv - bw > 0) { const hh = Pp.y - q.a[0].y; if (hh > -.12 && hh < GR) { const key = q.tag + "|" + Math.round(cum[i] / .15), o0 = grpT.get(key); if (!o0 || hh < o0.h) grpT.set(key, { tag: q.tag, h: hh, i, b }); } }
            }
            if (Pp.x < q.lo[0] || Pp.x > q.hi[0] || Pp.y < q.lo[1] || Pp.y > q.hi[1] || Pp.z < q.lo[2] || Pp.z > q.hi[2]) continue;
            Tr.set(q.a[0], q.a[1], q.a[2]); Tr.closestPointToPoint(Pp, Cp); const d = Cp.distanceTo(Pp); dMin = Math.min(dMin, d);
            if (d < GR) { const key = q.tag + "|" + Math.round(cum[i] / .15), o0 = grp.get(key); if (!o0 || d < o0.d) grp.set(key, { tag: q.tag, d, i, b }); }
          }
        }
        chk = nD;
      }
      X.zustaende = bset.join(" und "); X.dMin = dMin > 1e8 ? "-" : dMin.toFixed(3);
      X.durch = [...grp.values()].sort((p, q) => p.i - q.i).map(e => `Abstand ${e.d.toFixed(3)} zu "${e.tag}" (b ${e.b.toFixed(3)}) bei ${loc(e.i)}`);
      X.tief = [...grpT.values()].sort((p, q) => p.i - q.i).map(e => `Höhe ${e.h.toFixed(3)} über "${e.tag}" (b ${e.b.toFixed(3)}) bei ${loc(e.i)}`);
      // Boxen der Bauteile (Welt; Anfangs- und Endzustand), grob: Abstand der Mittellinie zur Box
      X.nBox = I.boxes.length; const bgrp = new Map();       // je Box eine Zeile: Bereich der Bogenlänge, Zahl der Stellen, kleinster Abstand
      for (let i = 0; i <= N; i++) {
        if (inHid(cum[i], .08)) continue; const Pp = sp[i];
        I.boxes.forEach((bx, k) => {
          const dx = Math.max(bx.min.x - Pp.x, 0, Pp.x - bx.max.x), dy = Math.max(bx.min.y - Pp.y, 0, Pp.y - bx.max.y), dz = Math.max(bx.min.z - Pp.z, 0, Pp.z - bx.max.z), d = Math.hypot(dx, dy, dz);
          if (d < GR) { const o0 = bgrp.get(k) || { k, bx, n: 0, d: 1e9, innen: 0, i0: i, i1: i, im: i }; o0.n++; o0.i1 = i; if (d < o0.d) { o0.d = d; o0.im = i; } if (dx + dy + dz === 0) o0.innen++; bgrp.set(k, o0); }
        });
      }
      X.boxen = [...bgrp.values()].sort((p, q) => p.i0 - q.i0).map(e => `Box ${e.k} [${e.bx.min.toArray().map(v => +v.toFixed(2))} .. ${e.bx.max.toArray().map(v => +v.toFixed(2))}]: ${e.n} Stellen unter ${GR} (davon ${e.innen} innerhalb), s ${cum[e.i0].toFixed(2)}–${cum[e.i1].toFixed(2)}, kleinster Abstand ${e.d.toFixed(3)} bei ${loc(e.im)}`);
      out.exakt = X;
    } else {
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
    }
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
  }, [szene, R_KNICK, R_MIN, R_BODEN, KNICK_MAX, AB]);
  if (r.fehler) { console.log(r.fehler); abbruch = 2; return; }
  if (r.exakt) {
    const X = r.exakt;
    melde(!X.fehler.length, `Weg (tron.js): ${X.nStuecke} Stücke (${X.nGerade} gerade, ${X.nBogen} Bögen), Länge ${X.len} (gerenderte Mittellinie ${X.lenSp}), ${X.fehler.length} Fehler von tronWeg`, X.fehler);
    melde(!X.form.length, `Form: jedes Stück achsparallel, jeder Bogen genau ein Viertelkreis mit r ≥ R_MIN ${X.rMin} (kleinster Radius ${X.rKlein})`, X.form);
    melde(!X.abw.length, `Abweichung der gerenderten Mittellinie (${X.N} Abtastpunkte) vom Weg: größte ${X.abwMax.toExponential(1)} (Grenze 1e-3)`, X.abw);
    melde(!X.knick.length, `Knicke: größter Richtungswechsel zweier Abtaststücke ${X.knickMax[0].toFixed(2)}° bei ${X.knickMax[1]} (Grenze 3,5°, außerhalb der versteckten Bereiche; ${X.versteckt})`, X.knick);
    melde(!X.durch.length, `Abstand zu den Dreiecken der Bauteile (Bauzustände b ${X.zustaende}, ${X.nTri} Dreiecke): ${X.durch.length} Stelle(n) unter ${X.abstandMin} (Schlauchradius .03 − .005; Stecker ±.08 und versteckte Bereiche ausgenommen), kleinster Abstand ${X.dMin}`, X.durch);
    melde(!X.boxen.length, `Abstand zu den Boxen der Bauteile (grob, Anfangs- und Endzustand, ${X.nBox} Boxen): ${X.boxen.length} Stelle(n) unter ${X.abstandMin}`, X.boxen);
    melde(!X.tief.length, `Höhe: ${X.tief.length} Stelle(n) über flachen Flächen mit weniger als ${X.abstandMin} Abstand oder darunter (Schlauch liegt auf, sinkt nicht ein)`, X.tief);
  } else melde(!r.eng.length && !r.knickEng.length, `Form: Radien mindestens 90 % von R_MIN ${R_MIN} (Szenenlauf) bzw. R_KNICK ${R_KNICK} (Vorlauf im Raum; R_BODEN ${R_BODEN} ist nur die Obergrenze der Rundung); größter Knick ${r.knickMax[0].toFixed(1)}° bei ${r.knickMax[1]} (Grenze ${KNICK_MAX.toFixed(0)}°, Sehnen 0,3), Länge ${r.L}`, [...r.knickEng, ...r.eng]);
  if (!r.exakt) {
  melde(!r.durch.length, `Lage: Linie durchstößt ${r.durch.length} Fläche(n)`, r.durch);
  melde(!r.tief.length, `Höhe: ${r.tief.length} Stelle(n) knapp über oder unter einer flachen Fläche (Soll mindestens THREAD_Y ${r.THREAD_Y}, Toleranz 0,005: bis zu drei Ebenen · EPS)`, r.tief);
  }
  melde(!r.bast.bad.length, `Bastellinien: ${r.bast.n} Schnitt- und Falzlinien, kleinster Abstand ${r.bast.min} Ebene(n) über dem Besitzer (Soll ≥ 1)`, r.bast.bad);
  melde(r.quer.vs > 3 && r.quer.rmax - r.quer.rmin < 1e-3, `Breite: Querschnitt ${r.quer.vs > 3 ? r.quer.vs + "-eckiger Schlauch, Ringradius " + r.quer.rmin + " bis " + r.quer.rmax : "flaches Band (#band=flach)"}`);
} finally { await o.zu(); }
});
if (abbruch) process.exit(abbruch);
for (const z of zeilen) console.log(z);
console.log(befund ? befund + " Befund(e)" : "ohne Befund");
fs.mkdirSync(path.join(SEITE, "_pruefung/linie"), { recursive: true });
if (!ROOT2) fs.writeFileSync(path.join(SEITE, "_pruefung/linie/linie-" + szene + (MODUS === "n" ? "-n" : "") + ".txt"), zeilen.join("\n") + `\n${befund ? befund + " Befund(e)" : "ohne Befund"}\n`);
process.exit(befund ? 1 : 0);
