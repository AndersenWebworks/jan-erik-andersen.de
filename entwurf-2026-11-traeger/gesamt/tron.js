// Kopie aus entwurf-2026-11/seite/ (über entwurf-2026-11-traeger/migration-modelle, 19.11.2026), unverändert, damit die Gesamtfassung eigenständig läuft.
// Tron-Linie (03.11.2026, Erik: „nur gerade Stücke parallel zu den Achsen, dazwischen Viertelkreise mit festem Mindestradius, keine Diagonalen, keine freien Splines“).
// Ein Weg ist eine Folge von Wegpunkten, von denen je zwei aufeinanderfolgende sich in genau EINER Achse unterscheiden (x, z am Boden und auf dem Tisch, y beim Klettern).
// An jedem Wegpunkt, an dem die Richtung um 90 Grad wechselt, sitzt ein Viertelkreis mit dem Radius des Wegpunkts (r, sonst der Vorgabe); die Geraden dazwischen bleiben
// exakt achsparallel. Es wird nichts interpoliert: die Punkte der Bögen liegen genau auf dem Kreis (alle 3 Grad), die Geraden nur an ihren Enden.
// Reine Rechnung ohne three.js (die Prüfung werkzeug/linie-pruefen.mjs nutzt dieselbe Datei).
//
// Wegpunkt: { p: [x, y, z], r: Radius der Ecke, name: Marke (Bogenlänge an der Ecke bzw. am Punkt), aus: true (ab hier keine Linie, der Punkt ist im Gerät), an: true (ab hier wieder Linie) }
// Ergebnis: { pts: [[x, y, z]], len, stuecke: [{ art: "gerade" | "bogen", s0, s1, a, b, achse | c, r, n }], marken: { name: s }, versteckt: [[s0, s1]], fehler: [] }
export const TRON = { R_MIN: .045 };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const len3 = a => Math.hypot(a[0], a[1], a[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const AX = ["x", "y", "z"];
// Richtung als Achse mit Vorzeichen; null, wenn das Stück nicht achsparallel ist
function achse(a, b) {
  const d = sub(b, a), L = len3(d); if (L < 1e-9) return null;
  const k = [0, 1, 2].filter(i => Math.abs(d[i]) > 1e-6);
  if (k.length !== 1) return null;
  const u = [0, 0, 0]; u[k[0]] = Math.sign(d[k[0]]); return { u, L, i: k[0] };
}
export function tronWeg(wp, o = {}) {
  const R0 = o.r !== undefined ? o.r : .3, step = (o.grad || 3) * Math.PI / 180, fehler = [];
  const pts = [], stuecke = [], marken = {}, schalter = [];
  let s = 0, cur = wp[0].p.slice();
  const push = q => { const l = pts[pts.length - 1]; if (l) { const d = len3(sub(q, l)); if (d < 1e-9) return; s += d; } pts.push(q.slice()); };
  push(cur);
  const dir = [];
  for (let i = 0; i < wp.length - 1; i++) {
    const a = achse(wp[i].p, wp[i + 1].p);
    if (!a) fehler.push(`Stück ${i} → ${i + 1} (${wp[i].name || ""} → ${wp[i + 1].name || ""}) nicht achsparallel: ${wp[i].p.map(v => +v.toFixed(3))} → ${wp[i + 1].p.map(v => +v.toFixed(3))}`);
    dir.push(a);
  }
  if (fehler.length) return { pts: wp.map(w => w.p.slice()), len: 0, stuecke, marken, versteckt: [], fehler };
  // Radius je Ecke (0 an geraden Durchgängen)
  const rad = wp.map((w, i) => {
    if (i === 0 || i === wp.length - 1) return 0;
    const d1 = dir[i - 1].u, d2 = dir[i].u, c = dot(d1, d2);
    if (c > .5) return 0;
    if (c < -.5) { fehler.push(`Umkehr an Wegpunkt ${i} (${w.name || ""})`); return 0; }
    return w.r !== undefined ? w.r : R0;
  });
  for (let i = 0; i < wp.length - 1; i++) {
    const need = rad[i] + rad[i + 1];
    if (dir[i].L < need - 1e-9) fehler.push(`Gerade ${i} → ${i + 1} (${wp[i].name || ""} → ${wp[i + 1].name || ""}) zu kurz: ${dir[i].L.toFixed(3)} < ${need.toFixed(3)} (Radien ${rad[i]} + ${rad[i + 1]})`);
    if (rad[i] && rad[i] < TRON.R_MIN - 1e-9) fehler.push(`Radius ${rad[i]} an Wegpunkt ${i} unter dem Mindestradius ${TRON.R_MIN}`);
  }
  const mark = (w, sv) => { if (w.name) marken[w.name] = sv; if (w.aus) schalter.push(["aus", sv]); if (w.an) schalter.push(["an", sv]); };
  mark(wp[0], 0);
  for (let i = 0; i < wp.length - 1; i++) {
    const A = wp[i], B = wp[i + 1], d = dir[i].u;
    // Gerade vom Ende des Bogens an A bis zum Anfang des Bogens an B
    const p0 = add(A.p, mul(d, rad[i])), p1 = add(B.p, mul(d, -rad[i + 1])), s0 = s;
    push(p0); push(p1);
    if (len3(sub(p1, p0)) > 1e-9) stuecke.push({ art: "gerade", s0, s1: s, a: p0, b: p1, achse: AX[dir[i].i] });
    if (i + 1 === wp.length - 1) { mark(B, s); break; }
    const r = rad[i + 1];
    if (!r) { mark(B, s); continue; }
    // Viertelkreis an B: Mitte C = B − d·r + d2·r, Punkte C + (T1 − C)·cos θ + (T2 − C)·sin θ
    const d2 = dir[i + 1].u, T1 = add(B.p, mul(d, -r)), T2 = add(B.p, mul(d2, r)), C = add(T1, mul(d2, r)), e1 = sub(T1, C), e2 = sub(T2, C);
    const n = Math.max(2, Math.ceil(Math.PI / 2 / step)), sb = s;
    let sMid = s;
    for (let k = 1; k <= n; k++) { const th = k / n * Math.PI / 2; push(add(C, add(mul(e1, Math.cos(th)), mul(e2, Math.sin(th))))); if (k === n >> 1) sMid = s; }
    stuecke.push({ art: "bogen", s0: sb, s1: s, c: C, r, n, ebene: [AX[dir[i].i], AX[dir[i + 1].i]] });
    mark(B, sMid);
  }
  // Schalter aus/an zu Bereichen ohne Linie
  const versteckt = []; let auf = null;
  for (const [k, sv] of schalter.sort((p, q) => p[1] - q[1])) { if (k === "aus" && auf === null) auf = sv; if (k === "an" && auf !== null) { versteckt.push([auf, sv]); auf = null; } }
  if (auf !== null) versteckt.push([auf, s]);
  return { pts, len: s, stuecke, marken, versteckt, fehler };
}
// Prüfung eines Laufs aus Punkten (z. B. der gerenderten Mittellinie): jedes Stück zwischen zwei Abtastpunkten liegt auf einer Geraden des Weges oder auf einem seiner Bögen.
// Liefert die größte Abweichung der Punkte von ihrem Stück (Geraden: Abstand zur Achse, Bögen: Abstand zum Radius).
export function abweichung(weg, P) {
  let max = 0, at = null;
  for (const q of P) {
    let best = 1e9;
    for (const st of weg.stuecke) {
      if (st.art === "gerade") {
        const ab = sub(st.b, st.a), L = len3(ab), t = Math.max(0, Math.min(1, dot(sub(q, st.a), ab) / (L * L || 1))), f = add(st.a, mul(ab, t));
        best = Math.min(best, len3(sub(q, f)));
      } else {
        const v = sub(q, st.c), ax = st.ebene.map(a => AX.indexOf(a)), off = [0, 1, 2].find(i => !ax.includes(i));
        const rr = Math.hypot(v[ax[0]], v[ax[1]]); best = Math.min(best, Math.hypot(rr - st.r, v[off]));
      }
    }
    if (best > max) { max = best; at = q; }
  }
  return { max, at };
}
