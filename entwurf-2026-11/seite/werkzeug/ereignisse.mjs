// Ereignisorte einer Szene (gemeinsam für fokus.mjs und kamera-bauen.mjs): Texte, die erscheinen, und Teile, die sich bewegen, über den Bauzustand b gemessen in der Seite,
// dann gruppiert. Boxen in Welt [x0, y0, z0, x1, y1, z1].
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const boxGap = (a, b) => { let g = 0; for (let q = 0; q < 3; q++) g = Math.max(g, a[q] - b[q + 3], b[q] - a[q + 3]); return g; };
export const boxU = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])];
export const boxEcken = b => { const o = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) o.push([x, y, z]); return o; };

// ---------------- Seite: Ereignisse einer Szene über den Bauzustand b ----------------
// Texte (Drucke mit Schrift): Beginn, vollständig (Deckkraft × sichtbare Breite, auch Wisch wie auf dem Tablett), Lage und Schrifthöhe; Bewegung: je Teil des Faltmodells und
// je Zusatzobjekt (Stift, Kabel, Pakete) die Läufe, in denen sich seine Umgrenzung ändert.
export const ereignisseSeite = (pg, szene, N) => pg.evaluate(([sc, N]) => {
  const A = window.__seite, THREE = A.THREE, I = A.inst().find(q => q.name === sc), V = THREE.Vector3;
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const inv = new THREE.Matrix4().copy(I.M4).invert(), clip = I.clip, inClip = p => !clip || (p.x >= clip[0] && p.x <= clip[1] && p.z >= clip[2] && p.z <= clip[3]);
  const skip = new Set([I.M.geoT, I.M.geoL, I.M.geoR, I.M.geoG].filter(Boolean)), prM = new Set(I.prints.map(p => p.mesh));
  const kids = I.group.children.filter(ch => !(ch.geometry && skip.has(ch.geometry)) && !I.sheets.includes(ch) && !prM.has(ch));
  const isText = pr => (pr.t && pr.t.rows) || pr.textual;
  const opa = (pr, b) => { let o = pr.sched ? pr.sched(b) : (pr.on < 0 ? 1 : sm((b - pr.on) / pr.fade)); if (!pr.sched && pr.off !== undefined) o *= 1 - sm((b - pr.off) / .03); return o; };
  const wfr = pr => { const P = pr.mesh.geometry.attributes.position; let a = 1e9, z = -1e9; for (let i = 0; i < P.count; i++) { a = Math.min(a, P.getX(i)); z = Math.max(z, P.getX(i)); } return (z - a) / pr.w; };
  const texts = I.prints.map((pr, j) => ({ j, pr, s: null, f: null, g: null, geo: null })).filter(q => isText(q.pr));
  const b0 = I.b0, b1 = I.bMax;
  const M4 = I.M4.elements, W = (x, y, z) => [M4[0] * x + M4[4] * y + M4[8] * z + M4[12], M4[1] * x + M4[5] * y + M4[9] * z + M4[13], M4[2] * x + M4[6] * y + M4[10] * z + M4[14]];
  const toW = bx => { const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const x of [bx[0], bx[3]]) for (const y of [bx[1], bx[4]]) for (const z of [bx[2], bx[5]]) { const p = W(x, y, z); for (let q = 0; q < 3; q++) { mn[q] = Math.min(mn[q], p[q]); mx[q] = Math.max(mx[q], p[q]); } } return [...mn, ...mx]; };
  let prev = null; const runs = new Map(), done = [], v = new V(), bx3 = new THREE.Box3();
  const close = (id, r) => { if (r.disp >= .1) done.push({ id, s: r.s, e: r.e, box: r.loc ? toW(r.box) : r.box, disp: +r.disp.toFixed(2) }); runs.delete(id); };
  for (let k = 0; k <= N; k++) {
    const b = b0 + (b1 - b0) * k / N;
    I.M.update(b, 1e9); for (const a of I.anims) a(b, 1e9); I.group.updateMatrixWorld(true);
    const { posT, nT, nodes } = I.M.dbg, cur = new Map();
    for (let j = 0; j < nT.length; j++) {
      const nd = nT[j]; if (nodes[nd] === nodes[0]) continue;
      v.set(posT[j * 3], posT[j * 3 + 1], posT[j * 3 + 2]);
      if (clip && (v.x < clip[0] || v.x > clip[1] || v.z < clip[2] || v.z > clip[3])) continue;
      let q = cur.get(nd); if (!q) { q = { loc: 1, bx: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }; cur.set(nd, q); }
      const B = q.bx; if (v.x < B[0]) B[0] = v.x; if (v.y < B[1]) B[1] = v.y; if (v.z < B[2]) B[2] = v.z; if (v.x > B[3]) B[3] = v.x; if (v.y > B[4]) B[4] = v.y; if (v.z > B[5]) B[5] = v.z;
    }
    kids.forEach((ch, i) => {
      if (!ch.visible) return; bx3.setFromObject(ch); if (bx3.isEmpty()) return;
      const c = bx3.getCenter(new V()).applyMatrix4(inv); if (!inClip(c)) return;
      cur.set("k" + i, { loc: 0, bx: [bx3.min.x, bx3.min.y, bx3.min.z, bx3.max.x, bx3.max.y, bx3.max.z] });
    });
    if (prev) for (const [id, q] of cur) {
      const p = prev.get(id); if (!p) continue;
      let d = 0; for (let c = 0; c < 6; c++) d = Math.max(d, Math.abs(q.bx[c] - p.bx[c]));
      if (d < .003) continue;
      let r = runs.get(id);
      if (r && k - r.last > 4) { close(id, r); r = null; }
      if (!r) { r = { s: b0 + (b1 - b0) * (k - 1) / N, e: b, last: k, disp: 0, loc: q.loc, box: p.bx.slice() }; runs.set(id, r); }
      r.e = b; r.last = k; r.disp += d; for (let c = 0; c < 3; c++) { r.box[c] = Math.min(r.box[c], q.bx[c]); r.box[c + 3] = Math.max(r.box[c + 3], q.bx[c + 3]); }
    }
    for (const [id, r] of runs) if (k - r.last > 4) close(id, r);
    prev = cur;
    // Texte: Anteil = Deckkraft nach b × sichtbare Breite der Fläche
    for (const q of texts) {
      const a = opa(q.pr, b) * wfr(q.pr);
      if (q.s === null && a > .02) q.s = b;
      if (q.s !== null && q.f === null && a >= .98) {
        q.f = b; const pr = q.pr, e = pr.e, hw = pr.w / 2 - (pr.t ? pr.t.padX * e : 0), hh = pr.h / 2 - (pr.t && pr.t.padY ? pr.t.padY * e : 0), m = pr.mesh.matrixWorld;
        const cs = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => v.set(x, y, 0).applyMatrix4(m).toArray());
        const c0 = v.set(0, 0, 0).applyMatrix4(m).toArray(), c1 = v.set(0, e, 0).applyMatrix4(m).toArray(), cl = new V(...c0).applyMatrix4(inv);
        q.geo = { cs, c0, c1, inClip: inClip(cl) };
      }
      if (q.f !== null && q.g === null && a < .5) q.g = b;
    }
  }
  for (const [id, r] of [...runs]) close(id, r);
  I.M.update(b0, 0);
  const lab = pr => pr.t && pr.t.lines ? pr.t.lines.map(String).join(" / ").slice(0, 46) : (pr.textual ? "Karte" : "Druck");
  const tx = texts.filter(q => q.s !== null && q.s > b0 + 1e-6 && q.geo && q.geo.inClip).map(q => ({ j: q.j, s: q.s, f: q.f, g: q.g, grp: q.pr.grp || null, lab: lab(q.pr), cs: q.geo.cs, c0: q.geo.c0, c1: q.geo.c1, imprint: !!(q.pr.mat && q.pr.mat.blending === THREE.CustomBlending) }));
  return { b0, b1, texts: tx, runs: done };
}, [szene, N]);

// Ereignisse gruppieren: Texte nach Gruppe bzw. Zeitpunkt und Nähe, Bewegung nach Beginn und Nähe
export function gruppiereTexte(tx) {
  const out = [];
  for (const q of tx.filter(q => !q.imprint).sort((a, b) => a.s - b.s)) {
    const bx = [Math.min(...q.cs.map(p => p[0])), Math.min(...q.cs.map(p => p[1])), Math.min(...q.cs.map(p => p[2])), Math.max(...q.cs.map(p => p[0])), Math.max(...q.cs.map(p => p[1])), Math.max(...q.cs.map(p => p[2]))];
    const g = out.find(o => (q.grp && o.grp === q.grp) || (Math.abs(o.s - q.s) <= .006 && boxGap(o.box, bx) <= .8));
    const eh = Math.hypot(...sub(q.c1, q.c0));
    if (g) { g.box = boxU(g.box, bx); g.f = Math.max(g.f ?? q.s, q.f ?? q.s); g.n++; if (eh < g.eh) { g.eh = eh; g.tx = [q.c0, q.c1]; } }
    else out.push({ art: "Text", lab: q.lab, grp: q.grp, s: q.s, f: q.f ?? q.s, box: bx, n: 1, eh, tx: [q.c0, q.c1] });
  }
  return out;
}
export function gruppiereBewegung(runs) {
  let cl = [];
  for (const r of runs.slice().sort((a, b) => a.s - b.s)) {
    const g = cl.find(o => Math.abs(o.s - r.s) <= .02 && boxGap(o.box, r.box) <= .6);
    if (g) { g.box = boxU(g.box, r.box); g.e = Math.max(g.e, r.e); g.n++; g.disp += r.disp; } else cl.push({ art: "Bewegung", s: r.s, e: r.e, box: r.box.slice(), n: 1, disp: r.disp });
  }
  for (let ch = true; ch;) {
    ch = false;
    for (let i = 0; i < cl.length && !ch; i++) for (let j = i + 1; j < cl.length && !ch; j++) {
      const a = cl[i], b = cl[j], ov = Math.min(a.e, b.e) - Math.max(a.s, b.s), kurz = Math.min(a.e - a.s, b.e - b.s);
      if (ov > .5 * Math.max(kurz, .004) && boxGap(a.box, b.box) <= .3) { a.box = boxU(a.box, b.box); a.s = Math.min(a.s, b.s); a.e = Math.max(a.e, b.e); a.n += b.n; a.disp += b.disp; cl.splice(j, 1); ch = true; }
    }
  }
  return cl.filter(c => c.disp >= .3);
}

