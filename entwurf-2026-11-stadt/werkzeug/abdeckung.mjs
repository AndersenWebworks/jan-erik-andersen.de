// Messlatte Abdeckung, Linie und Fahrt (28.10.2026, Vorgaben von Erik: „jedes Objekt mit Text oder inhaltlicher Aussage kommt ganz und groß genug ins Bild, und die
// Punkt-Linie führt dorthin“, „weiche Kurven, nie Knicke“, „die Kamera steht nie still, kein hartes Bremsen“).
// Aufruf im Seitenordner: node werkzeug/abdeckung.mjs [--modus dn] [--hash kam=schiene] [--root <Arbeitsbaum>] [--tag name] [--alle-zeilen]
//   --root: anderen Stand ausliefern (z. B. git worktree eines früheren Commits), nur die Grundschnittstelle der Seite (__seite: inst, dot, poseOf, stateAt) wird benutzt.
// 1 Abdeckung: je Szene alle Inhaltsobjekte (Drucke mit Text, Bilder ab 0,45 Einheiten, beieinander liegende zu einem Objekt zusammengefasst, Endzustand der Szene) und je Objekt
//   (a) im Fahrtverlauf (Anflug und Szene, je vh die echte Kamera) mindestens einmal ganz im nutzbaren Fenster und groß genug (Text ≥ 14 px Schrifthöhe, sonst ≥ 20 % der
//   Bildbreite oder -höhe), (b) die Punkt-Linie der Szene kommt dem Objekt auf höchstens eine Objektgröße (mindestens 1 Einheit) nahe.
// 2 Linie: je Szene kleinster waagerechter Krümmungsradius (Kreis durch Punkte im Abstand 0,5 längs der Linie, nur wo sie waagerecht läuft) und größter Knickwinkel
//   (Winkel zwischen aufeinanderfolgenden Sehnen von 0,3, auch senkrecht).
// 3 Fahrt: Tempo der Kamera je vh über die ganze Seite (Ort, dazu Drehung des Blicks), kleinstes, Median, größtes; größte Beschleunigung (zweite Differenz) und größter
//   Beschleunigungssprung (dritte Differenz); Stillstand = Ort unter 0,004 Einheiten je vh und Blick unter 0,02 ° je vh.
import fs from "node:fs";
import path from "node:path";
import { oeffnen, FORMATE, SEITE } from "./seite-anbindung.mjs";

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const MODI = opt("--modus", "dn").split(""), HASH = opt("--hash", ""), ROOT2 = opt("--root", null), TAG = opt("--tag", "abdeckung"), ALLE = args.includes("--alle-zeilen");
const OUTD = path.join(SEITE, "_pruefung/abdeckung"); fs.mkdirSync(OUTD, { recursive: true });
const G = { textPx: 14, bild: .2, still: .004, stillDeg: .02 };

const seiteLesen = pg => pg.evaluate(() => {
  const A = window.__seite, T = A.total(), THREE = A.THREE, V = THREE.Vector3, INST = A.inst();
  const n = Math.floor(T) + 1, cam = [], tgt = [], fov = [], dot = [], c = new V(), t = new V();
  for (let v = 0; v < n; v++) { const st = A.stateAt(Math.min(1, v / T)); fov.push(A.poseOf(st, c, t)); cam.push(c.x, c.y, c.z); tgt.push(t.x, t.y, t.z); const d = A.dot(v); dot.push(d ? d.p : null); }
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const szenen = INST.map(I => {
    const bE = I.bMax;
    I.M.update(bE, 1e9); for (const a of I.anims) a(bE, 1e9); I.group.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(I.M4).invert(), objs = [];
    for (const pr of I.prints) {
      const isText = !!(pr.t && pr.t.rows && pr.t.lines && pr.t.lines.join("").trim()), isBild = !pr.t && Math.max(pr.w, pr.h) >= .45;
      if (!isText && !isBild) continue;
      if (pr.mat && pr.mat.blending === THREE.CustomBlending) continue;                // Abdruck der Lettern
      if (pr.off !== undefined || pr.tOff !== undefined) continue;                       // blendet wieder aus (Überschrift, die nur kurz steht)
      const o = pr.sched ? pr.sched(bE) : pr.on < 0 ? 1 : sm((bE - pr.on) / (pr.fade || .02)); if (o < .5 || !pr.mesh.visible) continue;
      const m = pr.mesh.matrixWorld, cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => new V(sx * pr.w / 2, sy * pr.h / 2, 0).applyMatrix4(m));
      const ce = new V(0, 0, 0).applyMatrix4(m), loc = ce.clone().applyMatrix4(inv);
      if (I.clip && (loc.x < I.clip[0] || loc.x > I.clip[1] || loc.z < I.clip[2] || loc.z > I.clip[3])) continue;
      const up = new V().setFromMatrixColumn(m, 1).normalize();
      objs.push({ lab: isText ? pr.t.lines.map(String).join(" / ").slice(0, 40) : `Bild ${pr.w.toFixed(1)}×${pr.h.toFixed(1)}`, text: isText, cs: cs.map(q => q.toArray()), c0: ce.toArray(), c1: isText ? ce.clone().addScaledVector(up, pr.e).toArray() : null });
    }
    I.M.update(I.b0, 0);
    const route = I.route ? I.route.pts.map(p => p.clone().applyMatrix4(I.M4).toArray()) : [];
    return { name: I.name, va: I.trIn ? I.trIn.v0 : 0, v0: I.body.v0, v1: I.body.v1, objs, route };
  });
  return { T, n, cam, tgt, fov, dot, szenen, aspect: innerWidth / innerHeight };
});

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
const at = (arr, v) => arr.slice(3 * v, 3 * v + 3);
function proj(K, v) {
  const c = at(K.cam, v), t = at(K.tgt, v), f = nrm(sub(t, c)), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f), tv = Math.tan(K.fov[v] * Math.PI / 360), th = tv * K.aspect;
  return P => { const q = sub(P, c), z = dot3(q, f); if (z < .05) return null; return [dot3(q, r) / (z * th), dot3(q, u) / (z * tv)]; };
}
// Objekte zusammenfassen: Umgrenzungen mit höchstens 0,25 Abstand bilden ein Objekt (Schild mit mehreren Zeilen, Bildschirm mit Kinn)
function gruppen(objs) {
  const box = o => { const xs = o.cs.map(p => p[0]), ys = o.cs.map(p => p[1]), zs = o.cs.map(p => p[2]); return [Math.min(...xs), Math.min(...ys), Math.min(...zs), Math.max(...xs), Math.max(...ys), Math.max(...zs)]; };
  const gap = (a, b) => { let g = 0; for (let q = 0; q < 3; q++) g = Math.max(g, a[q] - b[q + 3], b[q] - a[q + 3]); return g; };
  const gs = objs.map(o => ({ teile: [o], box: box(o) }));
  for (let ch = true; ch;) { ch = false; for (let i = 0; i < gs.length && !ch; i++) for (let j = i + 1; j < gs.length && !ch; j++) if (gap(gs[i].box, gs[j].box) <= .25) { gs[i].teile.push(...gs[j].teile); for (let q = 0; q < 3; q++) { gs[i].box[q] = Math.min(gs[i].box[q], gs[j].box[q]); gs[i].box[q + 3] = Math.max(gs[i].box[q + 3], gs[j].box[q + 3]); } gs.splice(j, 1); ch = true; } }
  return gs;
}
function abstandBox(P, b) { let s = 0; for (let q = 0; q < 3; q++) { const d = Math.max(b[q] - P[q], 0, P[q] - b[q + 3]); s += d * d; } return Math.sqrt(s); }
function linie(pts) {
  if (pts.length < 3) return { rMin: null, knick: null };
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + len(sub(pts[i], pts[i - 1])));
  const L = cum[cum.length - 1], atS = s => { s = Math.max(0, Math.min(L, s)); let i = 0; while (i < pts.length - 2 && cum[i + 1] < s) i++; const d = cum[i + 1] - cum[i], f = d > 1e-9 ? (s - cum[i]) / d : 0; return pts[i].map((x, k) => x + (pts[i + 1][k] - x) * f); };
  let rMin = 1e9, rAt = 0, kn = 0, knAt = 0;
  for (let s = .5; s <= L - .5; s += .1) {
    const a = atS(s - .5), b = atS(s), c = atS(s + .5);
    if (Math.abs(a[1] - b[1]) < .05 && Math.abs(c[1] - b[1]) < .05) {
      const ab = Math.hypot(b[0] - a[0], b[2] - a[2]), bc = Math.hypot(c[0] - b[0], c[2] - b[2]), ca = Math.hypot(a[0] - c[0], a[2] - c[2]), ar = Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]));
      if (ar > 1e-9 && ab > .2 && bc > .2) { const r = ab * bc * ca / (2 * ar); if (r < rMin) { rMin = r; rAt = s; } }
    }
    const p = atS(s - .3), q = atS(s), w = atS(s + .3), d1 = sub(q, p), d2 = sub(w, q);
    if (len(d1) > .1 && len(d2) > .1) { const ang = Math.acos(Math.max(-1, Math.min(1, dot3(d1, d2) / (len(d1) * len(d2))))) * 180 / Math.PI; if (ang > kn) { kn = ang; knAt = s; } }
  }
  return { rMin: rMin < 1e9 ? +rMin.toFixed(2) : null, rBei: +rAt.toFixed(1), knick: +kn.toFixed(1), knickBei: +knAt.toFixed(1), laenge: +L.toFixed(1) };
}

const t0 = Date.now(), o = await oeffnen(8963, ROOT2 ? path.resolve(ROOT2) : undefined), erg = {};
try {
  for (const m of MODI) {
    const fmt = FORMATE[m], W = fmt.rand, win = { x0: -1 + 2 * W.l / fmt.width, x1: 1 - 2 * W.r / fmt.width, y0: -1 + 2 * W.u / fmt.height, y1: 1 - 2 * W.o / fmt.height };
    const pg = await o.seite(m, HASH), K = await seiteLesen(pg); await pg.close();
    const res = { abdeckung: [], linie: [], fahrt: null };
    for (const S of K.szenen) {
      for (const g of gruppen(S.objs)) {
        const cs = g.teile.flatMap(t => t.cs), txt = g.teile.filter(t => t.text);
        let best = 0, okV = null, ganz = false;
        for (let v = Math.max(0, Math.floor(S.va)); v <= Math.min(K.n - 1, Math.ceil(S.v1)); v++) {
          const pr = proj(K, v), ps = cs.map(pr); if (ps.some(p => !p)) continue;
          const x0 = Math.min(...ps.map(p => p[0])), x1 = Math.max(...ps.map(p => p[0])), y0 = Math.min(...ps.map(p => p[1])), y1 = Math.max(...ps.map(p => p[1]));
          if (x0 < win.x0 - .01 || x1 > win.x1 + .01 || y0 < win.y0 - .01 || y1 > win.y1 + .01) continue;
          ganz = true;
          let gr;
          if (txt.length) gr = Math.min(...txt.map(t => { const a = pr(t.c0), b = pr(t.c1); return a && b ? Math.hypot((b[0] - a[0]) * fmt.width / 2, (b[1] - a[1]) * fmt.height / 2) : 0; })) / G.textPx;
          else gr = Math.max((x1 - x0) / 2, (y1 - y0) / 2) / G.bild;
          if (gr > best) best = gr;
          if (gr >= 1 && okV === null) okV = v;
        }
        const groesse = Math.max(g.box[3] - g.box[0], g.box[4] - g.box[1], g.box[5] - g.box[2]), nah = Math.min(1e9, ...S.route.map(P => abstandBox(P, g.box)));
        res.abdeckung.push({ szene: S.name, objekt: g.teile.map(t => t.lab).slice(0, 2).join(" | ") + (g.teile.length > 2 ? ` (+${g.teile.length - 2})` : ""), text: txt.length > 0, a: okV !== null, ganz, groesse: +(best * (txt.length ? G.textPx : G.bild * 100)).toFixed(1), b: nah <= Math.max(1, groesse), linie: +nah.toFixed(2), objGroesse: +groesse.toFixed(2), bei: okV === null ? null : Math.round(okV - S.v0) });
      }
      res.linie.push({ szene: S.name, ...linie(S.route) });
    }
    // Fahrt über die ganze Seite
    const sp = [], ang = [], acc = [], jerk = [];
    const dir = v => nrm(sub(at(K.tgt, v), at(K.cam, v)));
    for (let v = 1; v < K.n; v++) { sp.push(len(sub(at(K.cam, v), at(K.cam, v - 1)))); ang.push(Math.acos(Math.max(-1, Math.min(1, dot3(dir(v), dir(v - 1))))) * 180 / Math.PI); }
    for (let v = 2; v < K.n; v++) acc.push(len([0, 1, 2].map(q => K.cam[3 * v + q] - 2 * K.cam[3 * v - 3 + q] + K.cam[3 * v - 6 + q])));
    for (let v = 3; v < K.n; v++) jerk.push(len([0, 1, 2].map(q => K.cam[3 * v + q] - 3 * K.cam[3 * v - 3 + q] + 3 * K.cam[3 * v - 6 + q] - K.cam[3 * v - 9 + q])));
    const still = sp.map((s, i) => s < G.still && ang[i] < G.stillDeg), srt = sp.slice().sort((a, b) => a - b), arg = (a, f) => a.reduce((bi, x, i) => f(x, a[bi]) ? i : bi, 0);
    const iMin = arg(sp, (x, y) => x < y), iA = arg(acc, (x, y) => x > y), iJ = arg(jerk, (x, y) => x > y);
    res.fahrt = { tempoMin: +sp[iMin].toFixed(4), tempoMinBei: iMin + 1, tempoMedian: +srt[Math.floor(srt.length / 2)].toFixed(3), tempoMax: +srt[srt.length - 1].toFixed(3), beschlMax: +acc[iA].toFixed(4), beschlMaxBei: iA + 2, sprungMax: +jerk[iJ].toFixed(4), sprungMaxBei: iJ + 3, stillVh: still.filter(Boolean).length, stillStrecken: (() => { const r = []; let a = -1; still.forEach((x, i) => { if (x && a < 0) a = i; if ((!x || i === still.length - 1) && a >= 0) { r.push([a + 1, i]); a = -1; } }); return r.filter(q => q[1] - q[0] >= 3).map(q => q.join("–")).slice(0, 12).join(" "); })(), unterSchwelleVh: sp.filter(s => s < G.still).length };
    erg[m] = res;
    fs.writeFileSync(path.join(OUTD, `${TAG}-${m}.json`), JSON.stringify(res, null, 1));
  }
} finally { await o.zu(); }

for (const m of Object.keys(erg)) {
  const R = erg[m], A = R.abdeckung;
  console.log(`\n==== ${m}${HASH ? " #" + HASH : ""}${ROOT2 ? " root " + ROOT2 : ""}: Abdeckung ${A.filter(x => x.a && x.b).length}/${A.length} Objekte ja/ja (a ganz und groß genug im Bild: ${A.filter(x => x.a).length}, b Linie nah: ${A.filter(x => x.b).length})`);
  for (const x of A) if (ALLE || !(x.a && x.b)) console.log(`  ${x.szene} | ${x.objekt} | a ${x.a ? "ja" : "NEIN"}${x.a ? "" : x.ganz ? ` (ganz im Bild, aber höchstens ${x.groesse}${x.text ? " px" : " %"})` : " (nie ganz im Bild)"} | b ${x.b ? "ja" : "NEIN"} (Linie ${x.linie}, Objekt ${x.objGroesse})`);
  console.log("Linie (kleinster waagerechter Radius, bei s | größter Knick °, bei s | Länge):");
  for (const l of R.linie) console.log(`  ${l.szene.padEnd(15)} r ${l.rMin} bei ${l.rBei} | Knick ${l.knick} bei ${l.knickBei} | ${l.laenge}`);
  const F = R.fahrt;
  console.log(`Fahrt: Tempo min ${F.tempoMin} (bei ${F.tempoMinBei} vh), Median ${F.tempoMedian}, max ${F.tempoMax} Einheiten/vh; Beschleunigung max ${F.beschlMax} (bei ${F.beschlMaxBei}); Beschleunigungssprung max ${F.sprungMax} (bei ${F.sprungMaxBei}); Stillstand ${F.stillVh} vh (Strecken ${F.stillStrecken || "-"}), Ort unter ${G.still}: ${F.unterSchwelleVh} vh`);
}
console.log(`\nfertig in ${((Date.now() - t0) / 1000).toFixed(0)} s, Rohdaten ${OUTD}`);
