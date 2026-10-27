// Messlatte Fokus (27.10.2026, Erik: „die kamera hat null fokus auf die orte wo grad was passiert oder text erscheint, wie zB beim tablet“).
// Für jede Szene entlang des Scrollwegs: Ereignisorte (Lesestellen der Beats, Text erscheint, Teile bewegen sich) und je vh die echte Kamera der Seite (poseOf, wie gezeichnet).
// Je Ereignis über sein Zeitfenster: im Bild (ganz im nutzbaren Fenster), nahe der Mitte (Mitte der Bildfläche des Ereignisses in den mittleren 50 % je Achse),
// groß genug (Text: Schrifthöhe e ≥ 14 px; Motiv und Bewegung: ≥ 25 % der Bildhöhe oder -breite). Dazu Ruck der Kamera je Szene (dritte Differenz je vh) und Punkt im Bild.
// Aufruf im Seitenordner: node werkzeug/fokus.mjs [szene,szene|alle] [--modus dn] [--var neu,alt] [--tag vorher] [--alle-zeilen]
//   var: neu = Seite wie sie ist, alt = #rail=aus (Stückspur vor der Schiene), h:<hash> = Seite mit Prüfhilfen der Adresse (z. B. h:rail_kanteT=.1&rail_kanteC=.5). Ergebnis: Tabelle in der Konsole, Rohdaten _pruefung/fokus/<tag>-<var>-<d|n>.json
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { oeffnen, messen, FORMATE, SEITE } from "./seite-anbindung.mjs";
import { rahmenVon, ecken, zeigtIn, motiveIn, fensterVon } from "./beat-fenster.mjs";
import { ereignisseSeite, gruppiereTexte, gruppiereBewegung, boxEcken } from "./ereignisse.mjs";

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith("--") && !["--tag", "--modus", "--var"].includes(args[i - 1]));
const MODI = opt("--modus", "dn").split(""), VARS = opt("--var", "neu,alt").split(","), TAG = opt("--tag", "mess"), ALLE = args.includes("--alle-zeilen");
const OUTD = path.join(SEITE, "_pruefung/fokus"); fs.mkdirSync(OUTD, { recursive: true });
const BEATDIR = path.join(SEITE, "werkzeug/beats");
const GRENZE = { textPx: 14, motiv: .25, mitte: .5, anteil: .8 };     // Fokusanteil unter 80 % des Fensters = Verfehler
const NACH_TEXT = 20;                                                 // vh nach dem vollständigen Erscheinen eines Textes, die noch zum Ereignis zählen

// ---------------- Seite: Kamera je vh ----------------
const kameraSpur = pg => pg.evaluate(() => {
  const A = window.__seite, T = A.total(), V = A.THREE.Vector3, c = new V(), t = new V(), INST = A.inst();
  const n = Math.floor(T) + 1, cam = new Float64Array(3 * n), tgt = new Float64Array(3 * n), fov = new Float64Array(n), sc = new Int16Array(n), b = new Float64Array(n), dot = new Array(n);
  for (let v = 0; v < n; v++) {
    const st = A.stateAt(Math.min(1, v / T)); fov[v] = A.poseOf(st, c, t);
    cam[3 * v] = c.x; cam[3 * v + 1] = c.y; cam[3 * v + 2] = c.z; tgt[3 * v] = t.x; tgt[3 * v + 1] = t.y; tgt[3 * v + 2] = t.z;
    sc[v] = st.i; const I = INST[st.i]; b[v] = I.built ? A.bOf(I, st) : -1;
    const d = A.dot(v); dot[v] = d && d.vis ? d.p : null;
  }
  const szenen = INST.map(I => ({ name: I.name, va: I.trIn ? I.trIn.v0 : 0, v0: I.body.v0, v1: I.body.v1, keyed: !!I.cfg.keyed }));
  return { T, cam: [...cam], tgt: [...tgt], fov: [...fov], sc: [...sc], b: [...b], dot, szenen, aspect: innerWidth / innerHeight, W: innerWidth, H: innerHeight, rail: A.rail() };
});

// ---------------- Rechnung in Node ----------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };

function projektor(K, v, fmt) {
  const c = K.cam.slice(3 * v, 3 * v + 3), t = K.tgt.slice(3 * v, 3 * v + 3), f = nrm(sub(t, c)), r = nrm(cross(f, [0, 1, 0])), u = cross(r, f);
  const tv = Math.tan(K.fov[v] * Math.PI / 360), th = tv * K.aspect;
  return P => { const q = sub(P, c), z = dot3(q, f); if (z < .05) return null; return [dot3(q, r) / (z * th), dot3(q, u) / (z * tv)]; };
}
// Rechteck der projizierten Punkte (NDC); null, wenn ein Punkt hinter der Kamera liegt
const rechteck = (pr, pts) => { const ps = pts.map(pr); if (ps.some(p => !p)) return null; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of ps) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return { x0, x1, y0, y1 }; };
// Bewertung eines Ereignisses in einem Bild. Text und Motiv (Lesestelle, Beat): ganz im nutzbaren Fenster. Bewegung: Mitte im Fenster und mindestens die Hälfte ihrer Bildfläche darin
// (Teile, die größer als das Bild sind, etwa die Zufahrt in gerwing). Mitte: Mitte der Bildfläche in den mittleren 50 % je Achse. Größe: Text Schrifthöhe in px; Motiv Anteil an
// Bildhöhe oder -breite; Bewegung in einem Motiv an dessen Größe gemessen (ein Stift auf dem Tablett ist klein, das Tablett muss groß genug sein), sonst mindestens 10 %.
function bewerte(pr, ev, fmt, win) {
  const R = rechteck(pr, ev.pts); if (!R) return { bild: false, mitte: false, gross: false, d: 9, g: 0 };
  const cx = Math.max(-1.5, Math.min(1.5, (R.x0 + R.x1) / 2)), cy = Math.max(-1.5, Math.min(1.5, (R.y0 + R.y1) / 2)), d = Math.max(Math.abs(cx), Math.abs(cy));
  let bild;
  if (ev.art === "Bewegung") { const ix = Math.max(0, Math.min(R.x1, win.x1) - Math.max(R.x0, win.x0)), iy = Math.max(0, Math.min(R.y1, win.y1) - Math.max(R.y0, win.y0)), A = Math.max(1e-9, (R.x1 - R.x0) * (R.y1 - R.y0)); bild = cx > win.x0 && cx < win.x1 && cy > win.y0 && cy < win.y1 && ix * iy / A >= .5; }
  else bild = R.x0 >= win.x0 - .01 && R.x1 <= win.x1 + .01 && R.y0 >= win.y0 - .01 && R.y1 <= win.y1 + .01;
  let g, gross;
  if (ev.tx) { const a = pr(ev.tx[0]), b = pr(ev.tx[1]); g = a && b ? Math.hypot((b[0] - a[0]) * fmt.width / 2, (b[1] - a[1]) * fmt.height / 2) : 0; gross = g >= GRENZE.textPx; }
  else { const M = ev.motivPts ? rechteck(pr, ev.motivPts) : R; g = M ? Math.max((M.y1 - M.y0) / 2, (M.x1 - M.x0) / 2) : 0; gross = g >= (ev.art === "Bewegung" && !ev.motivPts ? .1 : GRENZE.motiv); }
  return { bild, mitte: d <= GRENZE.mitte, gross, d, g };
}

// Zeitfenster in vh aus dem Bauzustand der Szene (nur, solange die Kamera in dieser Szene bzw. ihrem Anflug ist)
function vFenster(K, si, bs, be) {
  let a = null, z = null;
  for (let v = 0; v < K.sc.length; v++) if (K.sc[v] === si && K.b[v] >= bs - 1e-9) { if (a === null) a = v; if (K.b[v] <= be + 1e-9) z = v; else break; }
  if (a === null) return null; if (z === null || z < a) z = a; return [a, z];
}

const fmtP = (K, v) => (v / K.T).toFixed(4);
async function laufen() {
  const o = await oeffnen(), ergebnis = {};
  try {
    for (const m of MODI) {
      const fmt = FORMATE[m], W = fmt.rand, win = { x0: -1 + 2 * W.l / fmt.width, x1: 1 - 2 * W.r / fmt.width, y0: -1 + 2 * W.u / fmt.height, y1: 1 - 2 * W.o / fmt.height };   // nutzbares Fenster (Kopf und Fuß frei) wie kamera-bauen
      let ereig = null;
      for (const va of VARS) {
        const pg = await o.seite(m, va === "alt" ? "rail=aus" : va.startsWith("h:") ? va.slice(2) : "");
        const K = await kameraSpur(pg);
        if (!ereig) {
          ereig = {};
          const namen = (pos[0] && pos[0] !== "alle") ? pos[0].split(",") : K.szenen.map(s => s.name);
          for (const n of namen) {
            const si = K.szenen.findIndex(s => s.name === n); if (si < 0) throw new Error("Szene fehlt: " + n);
            const sz = K.szenen[si], liste = [];
            // Lesestellen und Stationen aus den Beats
            const bf = path.join(BEATDIR, n + ".mjs");
            if (fs.existsSync(bf)) {
              const B = (await import(pathToFileURL(bf).href)).default, me = await messen(pg, n, 240), R = rahmenVon(me), stops = me.stops.slice().sort((a, b) => a.u0 - b.u0);
              const dots = me.dot.filter(d => d.p).map(d => ({ u: d.u, p: R.rahW(d.p) })), len = me.v1 - me.v0;
              B.beats.forEach((b, i) => {
                if (b.nur && b.nur !== m) return;
                const z = zeigtIn(b, m), u = fensterVon(b, stops, dots, R, n, m, me.bAuf), um = (u[0] + u[1]) / 2, hw = (u[1] - u[0]) * .3;
                const pts = []; for (const k of z) pts.push(...ecken(motiveIn(B, m)[k].box).map(R.welt));
                liste.push({ art: b.stop !== undefined ? "Lesestelle" : "Beat", lab: `${i + 1} ${z.join("+")}`, v: [Math.round(me.v0 + (um - hw) * len), Math.round(me.v0 + (um + hw) * len)], pts });
              });
              // nur zur Messung: Motive, die in einem Fenster im Fokus stehen müssen, ohne eigenes Beat (pruefen in der Beat-Datei, ganzes Fenster)
              (B.pruefen || []).forEach(b => {
                const z = zeigtIn(b, m), u = fensterVon(b, stops, dots, R, n, m, me.bAuf), pts = [];
                for (const k of z) pts.push(...ecken(motiveIn(B, m)[k].box).map(R.welt));
                liste.push({ art: "Beat", lab: `Prüfmotiv ${z.join("+")}`, v: [Math.round(me.v0 + u[0] * len), Math.round(me.v0 + u[1] * len)], pts });
              });
            }
            const E = await ereignisseSeite(pg, n, 500);
            for (const g of gruppiereTexte(E.texts)) { const vw = vFenster(K, si, g.s, g.f); if (vw) liste.push({ art: "Text", lab: `${g.lab}${g.n > 1 ? ` (+${g.n - 1})` : ""}`, b: [+g.s.toFixed(3), +g.f.toFixed(3)], v: [vw[0], vw[1] + NACH_TEXT], pts: boxEcken(g.box), tx: g.tx }); }
            for (const g of gruppiereBewegung(E.runs)) {
              const vw = vFenster(K, si, g.s, g.e); if (!vw) continue;
              const c = [(g.box[0] + g.box[3]) / 2, (g.box[1] + g.box[4]) / 2, (g.box[2] + g.box[5]) / 2];
              const motiv = liste.find(x => (x.art === "Lesestelle" || x.art === "Beat") && (() => { const xs = x.pts; return c[0] >= Math.min(...xs.map(p => p[0])) - .2 && c[0] <= Math.max(...xs.map(p => p[0])) + .2 && c[2] >= Math.min(...xs.map(p => p[2])) - .2 && c[2] <= Math.max(...xs.map(p => p[2])) + .2 && c[1] <= Math.max(...xs.map(p => p[1])) + .3; })());
              liste.push({ art: "Bewegung", lab: `${g.n} Teile${motiv ? " bei " + motiv.lab.replace(/^\d+ /, "") : ""} (${(g.box[3] - g.box[0]).toFixed(1)}×${(g.box[4] - g.box[1]).toFixed(1)}×${(g.box[5] - g.box[2]).toFixed(1)})`, b: [+g.s.toFixed(3), +g.e.toFixed(3)], v: vw, pts: boxEcken(g.box), motivPts: motiv ? motiv.pts : null });
            }
            ereig[n] = { si, liste };
          }
        }
        // Bewertung je Ereignis und Ruck je Szene
        const res = {};
        for (const n of Object.keys(ereig)) {
          const { si, liste } = ereig[n], sz = K.szenen[si], zeilen = [];
          for (const ev of liste) {
            let N = 0, ok = 0, nb = 0, nm = 0, ng = 0, dMax = 0, gMin = 1e9, vSchlecht = null;
            for (let v = Math.max(0, ev.v[0]); v <= Math.min(K.sc.length - 1, ev.v[1]); v++) {
              const r = bewerte(projektor(K, v, fmt), ev, fmt, win); N++;
              if (r.bild) nb++; if (r.mitte) nm++; if (r.gross) ng++;
              if (r.bild && r.mitte && r.gross) ok++; else if (vSchlecht === null) vSchlecht = v;
              dMax = Math.max(dMax, r.d); gMin = Math.min(gMin, r.g);
            }
            if (!N) continue;
            zeilen.push({ art: ev.art, lab: ev.lab, b: ev.b || null, p: [fmtP(K, ev.v[0]), fmtP(K, ev.v[1])], N, anteil: +(ok / N).toFixed(2), bild: +(nb / N).toFixed(2), mitte: +(nm / N).toFixed(2), gross: +(ng / N).toFixed(2), dMax: +dMax.toFixed(2), gMin: +gMin.toFixed(ev.tx ? 1 : 2), erstFehl: vSchlecht === null ? null : fmtP(K, vSchlecht) });
          }
          // Ruck: dritte Differenz von Ort und Blickpunkt je vh über Anflug und Szene; Tempo; Drehung des Blicks (zweite Differenz von Gier und Neigung, Grad je vh²)
          const a = Math.max(3, Math.floor(sz.va)), z = Math.min(K.sc.length - 1, Math.floor(sz.v1));
          let j2 = 0, jmax = 0, jt2 = 0, jtmax = 0, vmax = 0, rmax = 0, cnt = 0, dotIn = 0, dotN = 0, vAt = 0, jAt = 0;
          const P = (arr, v, q) => arr[3 * v + q], ang = v => { const f = nrm(sub(K.tgt.slice(3 * v, 3 * v + 3), K.cam.slice(3 * v, 3 * v + 3))); return [Math.atan2(f[0], -f[2]), Math.asin(f[1])]; };
          for (let v = a; v <= z; v++) {
            let s = 0, st = 0, sp = 0; for (let q = 0; q < 3; q++) { const d3 = P(K.cam, v, q) - 3 * P(K.cam, v - 1, q) + 3 * P(K.cam, v - 2, q) - P(K.cam, v - 3, q), dt3 = P(K.tgt, v, q) - 3 * P(K.tgt, v - 1, q) + 3 * P(K.tgt, v - 2, q) - P(K.tgt, v - 3, q), d1 = P(K.cam, v, q) - P(K.cam, v - 1, q); s += d3 * d3; st += dt3 * dt3; sp += d1 * d1; }
            j2 += s; jt2 += st; if (Math.sqrt(s) > jmax) jAt = v; jmax = Math.max(jmax, Math.sqrt(s)); jtmax = Math.max(jtmax, Math.sqrt(st)); if (Math.sqrt(sp) > vmax) vAt = v; vmax = Math.max(vmax, Math.sqrt(sp)); cnt++;
            const A0 = ang(v), A1 = ang(v - 1), A2 = ang(v - 2), wr = x => { x = (x + Math.PI) % (2 * Math.PI); if (x < 0) x += 2 * Math.PI; return x - Math.PI; };
            rmax = Math.max(rmax, Math.hypot(wr(A0[0] - 2 * A1[0] + A2[0]), A0[1] - 2 * A1[1] + A2[1]) * 180 / Math.PI);
            if (v >= sz.v0 && K.dot[v]) { dotN++; const pp = projektor(K, v, fmt)(K.dot[v]); if (pp && pp[0] > win.x0 && pp[0] < win.x1 && pp[1] > win.y0 && pp[1] < win.y1) dotIn++; }
          }
          res[n] = { zeilen, ruck: { rms: +(Math.sqrt(j2 / cnt) * 1e3).toFixed(2), max: +(jmax * 1e3).toFixed(2), zielRms: +(Math.sqrt(jt2 / cnt) * 1e3).toFixed(2), zielMax: +(jtmax * 1e3).toFixed(2), tempoMax: +vmax.toFixed(3), tempoBeiP: +(vAt / K.T).toFixed(4), ruckBeiP: +(jAt / K.T).toFixed(4), drehMax: +rmax.toFixed(3) }, punktAusBild: dotN ? +(100 * (1 - dotIn / dotN)).toFixed(1) : null };
        }
        await pg.close();
        const vn = va.replace(/[^a-z0-9.=_-]+/gi, "_");
        ergebnis[`${vn}-${m}`] = res;
        fs.writeFileSync(path.join(OUTD, `${TAG}-${vn}-${m}.json`), JSON.stringify({ rail: K.rail, res }, null, 1));
      }
    }
  } finally { await o.zu(); }
  return ergebnis;
}

const t0 = Date.now(), E = await laufen();
// ---------------- Ausgabe ----------------
const schl = z => z.anteil < GRENZE.anteil;
for (const key of Object.keys(E)) {
  const R = E[key];
  console.log(`\n==== ${key}  (Fokus = im Bild + Mitte ±${GRENZE.mitte} + Größe: Text ≥ ${GRENZE.textPx} px, Motiv ≥ ${GRENZE.motiv * 100} %; Verfehler: Fokusanteil < ${GRENZE.anteil * 100} %)`);
  console.log("Szene            | Verfehler/Ereignisse: Lesest.+Beat | Text  | Bewegung | Ruck rms/max (Ort, 1e-3/vh³) | Ziel rms/max | Tempo max | Dreh max °/vh² | Punkt aus Bild %");
  const zahl = (zs, arts) => { const a = zs.filter(z => arts.includes(z.art)); return `${a.filter(schl).length}/${a.length}`; };
  for (const n of Object.keys(R)) { const r = R[n]; console.log(`${n.padEnd(16)} | ${zahl(r.zeilen, ["Lesestelle", "Beat"]).padStart(32)} | ${zahl(r.zeilen, ["Text"]).padStart(5)} | ${zahl(r.zeilen, ["Bewegung"]).padStart(8)} | ${String(r.ruck.rms).padStart(7)} / ${String(r.ruck.max).padStart(7)} | ${String(r.ruck.zielRms).padStart(6)} / ${String(r.ruck.zielMax).padStart(6)} | ${String(r.ruck.tempoMax).padStart(9)} | ${String(r.ruck.drehMax).padStart(14)} | ${r.punktAusBild}`); }
  console.log("Verfehler (Szene | Art | Ereignis | b | p von–bis | Fokus | im Bild | Mitte | groß | Abstand Mitte max | Größe min | erster Fehl-p):");
  for (const n of Object.keys(R)) for (const z of R[n].zeilen) if (ALLE || schl(z)) console.log(`  ${n} | ${z.art} | ${z.lab} | ${z.b ? z.b.join("–") : "-"} | ${z.p.join("–")} | ${z.anteil} | ${z.bild} | ${z.mitte} | ${z.gross} | ${z.dMax} | ${z.gMin}${z.art === "Text" ? " px" : ""} | ${z.erstFehl ?? "-"}`);
}
console.log(`\nfertig in ${((Date.now() - t0) / 1000).toFixed(0)} s, Rohdaten ${OUTD}`);
