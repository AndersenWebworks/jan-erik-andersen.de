// Storyboard-Zeichner: zeichnet aus einer Regie-Datei (regie.json) und den Messdaten der Seite ein Storyboard als HTML mit Inline-SVG.
// Kein Browser, kein 3D-Lauf. Aufruf: node werkzeug/storyboard-zeichner.mjs <regie.json> [--szene a,b] [--aus ordner] [--fragment]
//                                      node werkzeug/storyboard-zeichner.mjs --liste <szene>      (Boxen der Messung mit Index)
// Messdaten: _pruefung/motiv/messung-<szene>-<d|n>.json (erzeugt von `node werkzeug/messen.mjs d <szene>` und `... n <szene>`). Beschreibung: README.md, „Storyboard-Zeichner“.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
import { rahmen, anteilVon, ecken, FOV as FOV0, ASPEKT } from "./rahmen.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url)), SEITE = path.resolve(HIER, ".."), MESS = path.join(SEITE, "_pruefung/motiv");
const args = process.argv.slice(2), opt = {}, pos = [];
for (let i = 0; i < args.length; i++) { if (args[i] === "--fragment") opt.fragment = true; else if (args[i].startsWith("--")) opt[args[i].slice(2)] = args[++i]; else pos.push(args[i]); }

// ---------- kleine Helfer ----------
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (...v) => { for (const x of v) if (typeof x === "number" && isFinite(x)) return x; return null; };
const f1 = x => +x.toFixed(1), f2 = x => +x.toFixed(2);
const norm = s => String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]/g, "");
const lies = p => JSON.parse(fs.readFileSync(p, "utf8"));
const R = Math.PI / 180;

// FOV: aus kern.js lesen (fovOf), sonst Standard aus rahmen.mjs
let FOV = { ...FOV0 };
try { const m = fs.readFileSync(path.join(SEITE, "kern.js"), "utf8").match(/fovOf\s*=\s*\(\)\s*=>\s*narrow\s*\?\s*(\d+)\s*:\s*(\d+)/); if (m) FOV = { d: +m[2], n: +m[1] }; } catch {}

// ---------- Messung ----------
function messung(szene, modus) {
  const p = path.join(MESS, `messung-${szene}-${modus}.json`); if (!fs.existsSync(p)) return null;
  const j = lies(p), e = j.M, O = [e[12], e[13], e[14]];
  const loc = P => { const w = [P[0] - O[0], P[1] - O[1], P[2] - O[2]]; return [e[0] * w[0] + e[1] * w[1] + e[2] * w[2], e[4] * w[0] + e[5] * w[1] + e[6] * w[2], e[8] * w[0] + e[9] * w[1] + e[10] * w[2]]; };
  const boxen = j.boxes.map((b, i) => { const c = ecken(b).map(loc); return { i, min: [0, 1, 2].map(k => Math.min(...c.map(q => q[k]))), max: [0, 1, 2].map(k => Math.max(...c.map(q => q[k]))) }; });
  const punkt = (j.dot || []).map(d => ({ u: d.u, p: d.p ? loc(d.p) : null, vis: d.vis }));
  return { v0: j.v0, v1: j.v1, boxen, punkt, stops: j.stops || [] };
}
const vereine = bs => ({ min: [0, 1, 2].map(k => Math.min(...bs.map(b => b.min[k]))), max: [0, 1, 2].map(k => Math.max(...bs.map(b => b.max[k]))) });

// ---------- Objektzuordnung ----------
// 1. storyboard/objekte.json (Szene, dann "*"): Name -> [Box-Indizes] | { boxen } | { box }   2. Motive der Beat-Datei beats/<szene>.mjs   3. Gesamtbox der Szene
const objDatei = path.join(HIER, "storyboard/objekte.json");
const objekte = fs.existsSync(objDatei) ? lies(objDatei) : {};
const beatMotive = {};
async function motive(szene, modus) {
  const k = szene + modus; if (k in beatMotive) return beatMotive[k];
  const p = path.join(HIER, "beats", szene + ".mjs"); let r = {};
  if (fs.existsSync(p)) { try { const m = (await import(pathToFileURL(p).href)).default; const q = m.motive?.[modus] || m.motive?.d || {}; for (const [n, v] of Object.entries(q)) if (v.box) r[n] = { min: v.box[0], max: v.box[1] }; } catch { r = {}; } }
  return beatMotive[k] = r;
}
async function zuordnen(name, szene, modus, ms) {
  const alle = vereine(ms.boxen), gesamt = { box: alle, text: "ganze Szene" };
  const teile = Array.isArray(name) ? name : String(name ?? "").split(/\s*(?:,|\+|&|\bund\b)\s*/i).filter(Boolean);
  if (!teile.length) return { ...gesamt, hinweis: "Objekt nicht zugeordnet (kein Objekt in der Einstellung)" };
  const bm = await motive(szene, modus), bo = [], gef = [], fehl = [];
  for (const t of teile) {
    const n = norm(t);
    if (/^(gesamt|szene|alles|ganze|uebersicht|ueberblick|raum)/.test(n)) { bo.push(alle); gef.push(`${t} = ganze Szene`); continue; }
    const tab = { ...(objekte["*"] || {}), ...(objekte[szene] || {}) }, schl = Object.keys(tab).find(k => !k.startsWith("_") && norm(k) === n);
    if (schl) {
      const v = tab[schl], idx = Array.isArray(v) ? v : v.boxen;
      if (v.box) { bo.push({ min: v.box[0], max: v.box[1] }); gef.push(`${t} = objekte.json (Box)`); continue; }
      const sel = (idx || []).map(i => ms.boxen[i]).filter(Boolean); if (sel.length) { bo.push(vereine(sel)); gef.push(`${t} = objekte.json (${sel.length} Boxen)`); continue; }
    }
    const k2 = Object.keys(bm).find(k => norm(k) === n) || Object.keys(bm).find(k => n.length >= 4 && norm(k).length >= 4 && (norm(k).includes(n) || n.includes(norm(k))));
    if (k2) { bo.push(bm[k2]); gef.push(`${t} = Beat-Motiv „${k2}“`); continue; }
    fehl.push(t);
  }
  if (!bo.length) return { ...gesamt, hinweis: `Objekt nicht zugeordnet (${teile.join(", ")}), Gesamtbox der Szene` };
  return { box: vereine(bo), text: gef.join("; "), hinweis: fehl.length ? `Objekt nicht zugeordnet: ${fehl.join(", ")}` : null };
}

// ---------- Blickrichtung ----------
function blick(b, def = { az: 0, el: 10 }) {
  if (b && typeof b === "object") return { az: num(b.az) ?? def.az, el: num(b.el) ?? def.el, quelle: `az ${num(b.az) ?? def.az}, el ${num(b.el) ?? def.el}` };
  const s = String(b ?? ""), n = norm(s), m = {};
  for (const mm of s.matchAll(/(az|el)\s*[=:]?\s*(-?\d+(?:[.,]\d+)?)/gi)) m[mm[1].toLowerCase()] = parseFloat(mm[2].replace(",", "."));
  let az = m.az, el = m.el;
  if (az === undefined) az = /links/.test(n) ? -30 : /rechts/.test(n) ? 30 : /schraeg/.test(n) ? 30 : def.az;
  if (el === undefined) el = /draufsicht|vogel/.test(n) ? 85 : /vonoben|obersicht|aufsicht/.test(n) ? 55 : /untersicht|frosch|vonunten/.test(n) ? -12 : /augenhoehe|frontal|gerade|eben/.test(n) ? 4 : /schraeg/.test(n) ? 20 : def.el;
  return { az, el, quelle: b ? `„${typeof b === "string" ? b : "?"}“ -> az ${az}, el ${el}` : `Standard az ${az}, el ${el}` };
}

// ---------- Zeichnen ----------
const GRAU = ["#e6e6e6", "#cfcfcf", "#b9b9b9"], ROT = "#e5002b";
function clipNear(poly, zmin) {   // Polygon im Kameraraum (x,y,z) am Nahbereich z >= zmin schneiden
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], ina = a[2] >= zmin, inb = b[2] >= zmin;
    if (ina) out.push(a);
    if (ina !== inb) { const t = (zmin - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, zmin]); }
  }
  return out;
}
const FLAECHEN = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];  // Indizes in ecken() (x,y,z -> Bits 4,2,1)
function skizze(k, W, H, boxen, extra = {}) {
  const tv = Math.tan(k.fov * R / 2), th = tv * k.aspekt;
  const pt = P => { const r = [P[0] - k.pos[0], P[1] - k.pos[1], P[2] - k.pos[2]]; return [r[0] * k.right[0] + r[1] * k.right[1] + r[2] * k.right[2], r[0] * k.up[0] + r[1] * k.up[1] + r[2] * k.up[2], r[0] * k.fwd[0] + r[1] * k.fwd[1] + r[2] * k.fwd[2]]; };
  const bild = q => [W / 2 + q[0] / (q[2] * th) * W / 2, H / 2 - q[1] / (q[2] * tv) * H / 2];
  const poly = (q, fill, extraAttr = "") => { const c = clipNear(q, .05); return c.length > 1 ? `<polygon points="${c.map(v => bild(v).map(f1).join(",")).join(" ")}" ${fill} ${extraAttr}/>` : ""; };
  const grup = [];
  for (const b of boxen) {
    const c = ecken(b), d = b.max.map((v, i) => v - b.min[i]), flach = d.some(v => v < .02), fl = flach ? Math.max(d[0] * d[1], d[0] * d[2], d[1] * d[2]) : 0;
    const cq = pt([0, 1, 2].map(i => (b.min[i] + b.max[i]) / 2)), hinten = flach && fl > 6;     // große Platten (Boden, Wand) zuerst
    const fa = FLAECHEN.map((ix, n) => { const q = ix.map(i => pt(c[i])); return { q, cz: q.reduce((s, v) => s + v[2], 0) / 4, ton: n < 2 ? 2 : n === 3 ? 0 : 1 }; });
    grup.push({ key: hinten ? 1e9 : cq[2], fa: fa.sort((a, b2) => b2.cz - a.cz) });
  }
  grup.sort((a, b) => b.key - a.key);
  let s = "";
  for (const g of grup) for (const f of g.fa) s += poly(f.q, `fill="${GRAU[f.ton]}" fill-opacity=".92" stroke="#4a4a4a" stroke-width=".7" stroke-linejoin="round"`);
  if (extra.motiv) { const c = ecken(extra.motiv); const kan = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]; for (const [i, j] of kan) { const q = clipNear([pt(c[i]), pt(c[j])], .05); if (q.length === 2) s += `<line x1="${f1(bild(q[0])[0])}" y1="${f1(bild(q[0])[1])}" x2="${f1(bild(q[1])[0])}" y2="${f1(bild(q[1])[1])}" stroke="#1d4ed8" stroke-width="1" stroke-dasharray="3 2"/>`; } }
  for (const t of extra.text || []) {          // Textbalken auf der Vorderseite (+z) der Box, schematisch
    const b = t.box, w = b.max[0] - b.min[0], h = b.max[1] - b.min[1], zf = b.max[2];
    for (let i = 0; i < t.zeilen; i++) {
      const y = b.min[1] + h * (.7 - i * .14), x0 = b.min[0] + w * .1, x1 = x0 + w * (i === t.zeilen - 1 ? .5 : .8);
      s += poly([[x0, y], [x1, y], [x1, y - h * .05], [x0, y - h * .05]].map(([x, yy]) => pt([x, yy, zf])), 'fill="#333"');
    }
  }
  if (extra.linie && extra.linie.length > 1) {
    const q = extra.linie.map(pt).filter(v => v[2] > .05).map(bild);
    if (q.length > 1) s += `<polyline points="${q.map(v => v.map(f1).join(",")).join(" ")}" fill="none" stroke="${ROT}" stroke-width="${Math.max(1.2, W / 160)}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
  }
  let imBild = null;
  if (extra.punkt) {
    const q = pt(extra.punkt);
    if (q[2] > .05) { const [x, y] = bild(q), r = Math.max(2.5, .1 / (q[2] * tv) * H / 2); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${ROT}" stroke="#fff" stroke-width="1"/>`; imBild = x > 0 && x < W && y > 0 && y < H; } else imBild = false;
  }
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(extra.alt || "Skizze")}"><defs><clipPath id="${extra.id}"><rect width="${W}" height="${H}"/></clipPath></defs><rect width="${W}" height="${H}" fill="#fafaf7"/><g clip-path="url(#${extra.id})">${s}</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" fill="none" stroke="#222"/></svg>`, punktImBild: imBild };
}

// Draufsicht (Szenenplan)
function plan(ms, kameras, linieCam, punktLinie, W = 640) {
  const pts = [...ms.boxen.flatMap(b => [[b.min[0], b.min[2]], [b.max[0], b.max[2]]]), ...kameras.map(k => [k.ziel[0], k.ziel[2]])];
  let x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), z0 = Math.min(...pts.map(p => p[1])), z1 = Math.max(...pts.map(p => p[1]));
  const mx = (x1 - x0) * .25 + .5, mz = (z1 - z0) * .25 + .5; x0 -= mx; x1 += mx; z0 -= mz; z1 += mz;   // Kameras weit außerhalb laufen aus dem Plan (Ausschnitt)
  const sc = (W - 20) / (x1 - x0), H = Math.round((z1 - z0) * sc + 34), X = x => 10 + (x - x0) * sc, Z = z => 10 + (z - z0) * sc;
  let s = `<defs><marker id="pf" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1d4ed8"/></marker></defs>`;
  for (const b of [...ms.boxen].sort((a, c) => a.max[1] - c.max[1])) s += `<rect x="${f1(X(b.min[0]))}" y="${f1(Z(b.min[2]))}" width="${f1(Math.max(.6, (b.max[0] - b.min[0]) * sc))}" height="${f1(Math.max(.6, (b.max[2] - b.min[2]) * sc))}" fill="${b.max[1] > 1.2 ? "#b9b9b9" : "#dcdcdc"}" fill-opacity=".6" stroke="#666" stroke-width=".5"/>`;
  if (punktLinie.length > 1) s += `<polyline points="${punktLinie.map(p => f1(X(p[0])) + "," + f1(Z(p[2]))).join(" ")}" fill="none" stroke="${ROT}" stroke-width="2" opacity=".8"/>`;
  if (linieCam.length > 1) s += `<polyline points="${linieCam.map(c => f1(X(c.pos[0])) + "," + f1(Z(c.pos[2]))).join(" ")}" fill="none" stroke="#1d4ed8" stroke-width="1.4" stroke-dasharray="6 4"/>`;
  for (const k of kameras) {
    const h = Math.atan(Math.tan(k.fov * R / 2) * k.aspekt), a = Math.atan2(k.ziel[0] - k.pos[0], -(k.ziel[2] - k.pos[2])), L = Math.hypot(k.ziel[0] - k.pos[0], k.ziel[2] - k.pos[2]);
    const e = s2 => [k.pos[0] + Math.sin(a + s2) * L, k.pos[2] - Math.cos(a + s2) * L], l = e(-h), r = e(h);
    s += `<polygon points="${f1(X(k.pos[0]))},${f1(Z(k.pos[2]))} ${f1(X(l[0]))},${f1(Z(l[1]))} ${f1(X(r[0]))},${f1(Z(r[1]))}" fill="#1d4ed8" fill-opacity=".07" stroke="#1d4ed8" stroke-width=".8"/>`;
    s += `<line x1="${f1(X(k.pos[0]))}" y1="${f1(Z(k.pos[2]))}" x2="${f1(X(k.ziel[0]))}" y2="${f1(Z(k.ziel[2]))}" stroke="#1d4ed8" stroke-width="1.4" marker-end="url(#pf)"/>`;
    s += `<circle cx="${f1(X(k.pos[0]))}" cy="${f1(Z(k.pos[2]))}" r="9" fill="#1d4ed8"/><text x="${f1(X(k.pos[0]))}" y="${f1(Z(k.pos[2]) + 4)}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${esc(k.nr)}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Szenenplan, Draufsicht"><defs><clipPath id="pc"><rect width="${W}" height="${H - 24}"/></clipPath></defs><rect width="${W}" height="${H}" fill="#fafaf7"/><g clip-path="url(#pc)">${s}</g><text x="12" y="${H - 8}" font-size="11" fill="#555">Draufsicht, vorn (zum Betrachter) unten. Blau: Kameras, Blickpfeile, Fahrt gestrichelt. Rot: Weg des Punktes. Ausschnitt: weit entfernte Kameras laufen aus dem Plan.</text></svg>`;
}

// ---------- Zeitleiste ----------
const vonBis = e => { const a = num(e?.von_vh, e?.von, e?.vh_von, e?.start), b = num(e?.bis_vh, e?.bis, e?.vh_bis, e?.ende); return a === null && b === null ? null : [a ?? b, b ?? a]; };
const ueberlapp = (a, b) => (a[0] < b[1] && b[0] < a[1]) || (a[0] === a[1] && a[0] >= b[0] && a[0] <= b[1]) || (b[0] === b[1] && b[0] >= a[0] && b[0] <= a[1]);
function zeitleiste(spuren, ein, hinweise, zeit) {
  const lanes = [["kamera", "Kamera"], ["objekte", "Objekte"], ["punkt", "Punkt und Linie"], ["text", "Text"]];
  const eintraege = {}; let lo = 1e18, hi = -1e18;
  for (const [k] of lanes) {
    eintraege[k] = (Array.isArray(spuren?.[k]) ? spuren[k] : spuren?.[k] ? [spuren[k]] : []).map(e => typeof e === "string" ? { beschreibung: e } : e).map(e => ({ e, t: vonBis(e), txt: e.beschreibung ?? e.text ?? e.name ?? "" }));
    for (const x of eintraege[k]) { if (!x.t) hinweise.push(`Spur ${k}: Eintrag ohne vh-Angabe („${String(x.txt).slice(0, 40)}“), nicht in der Zeitleiste`); else { lo = Math.min(lo, x.t[0]); hi = Math.max(hi, x.t[1]); } }
  }
  for (const e of ein) if (e.t) { lo = Math.min(lo, e.t[0]); hi = Math.max(hi, e.t[1]); }
  if (lo > hi) return { svg: "<p class=hint>Keine vh-Angaben für eine Zeitleiste.</p>", n: 0 };
  if (hi === lo) hi = lo + 1;
  // Abdeckung: Kamera-Spur, sonst die Fenster der Einstellungen
  const kamT = eintraege.kamera.filter(x => x.t).map(x => x.t), quelle = kamT.length ? "Kamera-Spur" : "Fenster der Einstellungen";
  const abdeckung = kamT.length ? kamT : ein.filter(e => e.t).map(e => e.t);
  const konf = new Set(), meld = [];
  for (const k of ["objekte", "punkt", "text"]) for (const x of eintraege[k]) if (x.t && !abdeckung.some(t => ueberlapp(t, x.t))) { konf.add(x); meld.push(`${k} ${x.t[0]}–${x.t[1]} vh: ${quelle} deckt das Ereignis nicht ab`); }
  // gleichzeitig an verschiedenen Orten: nur für Einträge mit Feld „ort“ oder „objekt“
  const ort = x => x.e.ort ?? x.e.objekt ?? null, mitOrt = ["objekte", "punkt", "text"].flatMap(k => eintraege[k].filter(x => x.t && ort(x) != null).map(x => ({ k, x })));
  for (let i = 0; i < mitOrt.length; i++) for (let j = i + 1; j < mitOrt.length; j++) {
    const a = mitOrt[i], b = mitOrt[j], v0 = Math.max(a.x.t[0], b.x.t[0]), v1 = Math.min(a.x.t[1], b.x.t[1]);
    if (a.k !== b.k && norm(ort(a.x)) !== norm(ort(b.x)) && v1 > v0) { konf.add(a.x); konf.add(b.x); meld.push(`${a.k} und ${b.k} ${f1(v0)}–${f1(v1)} vh: gleichzeitig an verschiedenen Orten („${ort(a.x)}“ / „${ort(b.x)}“)`); }
  }
  const ets = ein.filter(e => e.t);
  for (let i = 0; i < ets.length; i++) for (let j = i + 1; j < ets.length; j++) if (ets[i].t[1] > ets[j].t[0] && ets[j].t[1] > ets[i].t[0]) meld.push(`Einstellungen ${ets[i].nr} und ${ets[j].nr} überlappen in der Zeit (${f1(Math.max(ets[i].t[0], ets[j].t[0]))}–${f1(Math.min(ets[i].t[1], ets[j].t[1]))} vh)`);
  const W = 900, L = 120, Hz = 34, H = 30 + lanes.length * Hz + 26, X = v => L + (v - lo) / (hi - lo) * (W - L - 10);
  let s = "";
  const schritt = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find(v => (hi - lo) / v <= 10) || 1000;
  for (let v = Math.ceil(lo / schritt) * schritt; v <= hi; v += schritt) s += `<line x1="${f1(X(v))}" y1="22" x2="${f1(X(v))}" y2="${H - 22}" stroke="#ddd"/><text x="${f1(X(v))}" y="${H - 8}" font-size="10" text-anchor="middle" fill="#555">${v}</text>`;
  lanes.forEach(([k, n], i) => {
    const y = 30 + i * Hz; s += `<text x="6" y="${y + 19}" font-size="12" fill="#222">${n}</text><line x1="${L}" y1="${y + Hz - 2}" x2="${W - 10}" y2="${y + Hz - 2}" stroke="#ccc"/>`;
    const liste = k === "kamera" && !kamT.length ? ein.filter(e => e.t).map(e => ({ t: e.t, txt: `${e.nr} ${e.ereignis || ""}`, e: {} })) : eintraege[k];
    liste.filter(x => x.t).forEach((x, n2) => {
      const w = Math.max(3, X(x.t[1]) - X(x.t[0])), bad = konf.has(x), dy = (n2 % 2) * 3;
      s += `<g><title>${esc(`${x.t[0]}–${x.t[1]} vh: ${x.txt}`)}</title><rect x="${f1(X(x.t[0]))}" y="${y + 3 + dy}" width="${f1(w)}" height="${Hz - 12}" rx="3" fill="${bad ? "#fde1e6" : "#e3e8f0"}" stroke="${bad ? ROT : "#6b7a90"}" stroke-width="${bad ? 2 : 1}"/><text x="${f1(X(x.t[0]) + 3)}" y="${y + 18 + dy}" font-size="10" fill="#222">${esc(String(x.txt).slice(0, Math.max(0, Math.floor((w - 6) / 5.4))))}</text></g>`;
    });
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Zeitleiste"><rect width="${W}" height="${H}" fill="#fafaf7"/><text x="${L}" y="14" font-size="11" fill="#555">Zeit in vh (${zeit === "abs" ? "absolute Scrollwerte" : "ab Szenenanfang"}); Abdeckung geprüft gegen: ${quelle}. Rot: Konfliktstelle.</text>${s}</svg>`;
  return { svg: svg + (meld.length ? `<ul class="konflikt">${meld.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : `<p class="ok">Keine Konfliktstellen gefunden (Überlappungsprüfung der Zeiträume, keine Inhaltsprüfung).</p>`), n: meld.length };
}

// ---------- Änderungen (frei, ausklappbar) ----------
function frei(v) {
  if (v == null || v === "") return "";
  if (typeof v !== "object") return `<p>${esc(v)}</p>`;
  const it = x => typeof x === "object" && x ? frei(x) : esc(x);
  return Array.isArray(v) ? `<ul>${v.map(x => `<li>${it(x)}</li>`).join("")}</ul>` : `<ul>${Object.entries(v).map(([k, x]) => `<li><b>${esc(k)}:</b> ${it(x)}</li>`).join("")}</ul>`;
}

// ---------- Szene ----------
async function szeneBauen(sz, nr0) {
  const name = sz.name || `szene${nr0 + 1}`, hinweise = [], hz = [];
  if (!sz.name) hinweise.push("Szene ohne name");
  const md = messung(name, "d"), mn = messung(name, "n"), fehlt = [!md && "d (breit)", !mn && "n (hochkant)"].filter(Boolean);
  const eins = Array.isArray(sz.einstellungen) ? sz.einstellungen : [];
  if (!eins.length) hinweise.push("Keine Einstellungen in der Szene");
  if (!sz.erzaehlt) hinweise.push("Feld erzaehlt fehlt");
  const aend = frei(sz.aenderungen), aendHtml = aend ? `<details><summary>Szenenvorschläge und Änderungen</summary>${aend}</details>` : "";
  if (!md && !mn) {
    hinweise.push("keine Messdaten");
    return { name, erz: sz.erzaehlt, info: { name, n: eins.length, daten: "--", hinweise },
      html: `<section class="szene" id="s-${esc(name)}"><h2>${nr0 + 1}. ${esc(name)}</h2><p class="erz">${esc(sz.erzaehlt || "")}</p><p class="konflikt">Keine Messdaten vorhanden. Erzeugen mit <code>node werkzeug/messen.mjs d ${esc(name)}</code> und <code>node werkzeug/messen.mjs n ${esc(name)}</code> (Playwright nötig), danach erneut zeichnen.</p>${aendHtml}</section>` };
  }
  if (fehlt.length) hinweise.push(`Messdatei fehlt: ${fehlt.join(", ")}; die vorhandene Datei steht als Ersatz (Geometrie des anderen Formats)`);
  const ref = md || mn, ts0 = eins.map(vonBis).filter(Boolean).map(t => t[0]);
  const abs = sz.zeit ? sz.zeit : ts0.length && Math.min(...ts0) >= ref.v0 - 400 ? "abs" : "rel";   // vh-Angaben: absolute Scrollwerte der Messung oder ab Szenenanfang
  const zuAbs = v => abs === "abs" ? v : v + ref.v0;
  const uVon = (ms, vh) => (zuAbs(vh) - ms.v0) / (ms.v1 - ms.v0);
  const pfadPkte = (ms, a, b) => { const u0 = uVon(ms, a), u1 = uVon(ms, b); return ms.punkt.filter(d => d.p && d.u >= Math.min(u0, u1) - 1e-4 && d.u <= Math.max(u0, u1) + 1e-4).map(d => d.p); };
  const dotBei = (ms, vh) => { const u = uVon(ms, vh), P = ms.punkt; for (let i = 0; i + 1 < P.length; i++) if (P[i].u <= u && u <= P[i + 1].u && P[i].p && P[i + 1].p) { const t = (u - P[i].u) / (P[i + 1].u - P[i].u); return [0, 1, 2].map(k => P[i].p[k] + (P[i + 1].p[k] - P[i].p[k]) * t); } return null; };
  const kameras = [], karten = [], einT = [];
  for (let i = 0; i < eins.length; i++) {
    const e = eins[i], nr = e.id ?? i + 1, t = vonBis(e), w = [], fehl = [];
    for (const f of ["ereignis", "objekt", "groesse", "blickrichtung"]) if (e[f] == null) fehl.push(f);
    if (!t) fehl.push("von_vh/bis_vh");
    if (fehl.length) w.push(`Felder fehlen: ${fehl.join(", ")}`);
    const a = anteilVon(e.groesse); if (a === null) w.push(`Größe „${e.groesse ?? ""}“ unbekannt, Halbtotale (60 %) angenommen`);
    const bl = blick(e.blickrichtung), hv = e.halt_vh;
    const formate = [["d", md || mn], ...((e.handy_anders || e.hochkant) ? [["n", mn || md]] : [])];
    const bilder = [];
    for (const [m, ms] of formate) {
      const zu = await zuordnen(e.objekt, name, m, ms); if (zu.hinweis && m === formate[0][0]) w.push(zu.hinweis);
      const hand = e.handy_anders && typeof e.handy_anders === "object" && m === "n" ? e.handy_anders : {};
      const a2 = anteilVon(hand.groesse) ?? a ?? .6, bl2 = hand.blickrichtung ? blick(hand.blickrichtung) : bl;
      const k = rahmen({ box: zu.box, anteil: a2, az: bl2.az, el: bl2.el, fov: FOV[m], aspekt: ASPEKT[m] });
      const vh = Array.isArray(hv) ? (hv[0] + hv[1]) / 2 : num(hv, t ? (t[0] + t[1]) / 2 : null), fenster = Array.isArray(hv) ? hv : t;
      const dp = vh !== null ? dotBei(ms, vh) : null, lin = fenster ? pfadPkte(ms, fenster[0], fenster[1]) : [];
      const tx = e.text ? [{ box: zu.box, zeilen: Math.min(5, Math.max(2, Math.ceil(String(e.text).split(/\s+/).length / 4))) }] : null;
      const W = m === "d" ? 320 : 130, H = m === "d" ? 200 : Math.round(130 * 844 / 390);
      const sk = skizze(k, W, H, ms.boxen, { id: `c${nr0}-${i}-${m}`, punkt: dp, linie: lin, text: tx, motiv: zu.box, alt: `Einstellung ${nr}, ${m === "d" ? "breit" : "hochkant"}` });
      if (dp === null) w.push(`${m === "d" ? "breit" : "hochkant"}: kein Punkt zur Zeit ${vh ?? "?"} vh in der Messung`); else if (sk.punktImBild === false) w.push(`${m === "d" ? "breit" : "hochkant"}: Punkt liegt außerhalb des Bildes`);
      if (k.anteilH !== null && Math.abs(k.anteilH - a2) > .03) w.push(`${m === "d" ? "breit" : "hochkant"}: Bildanteil ${Math.round(k.anteilH * 100)} % statt ${Math.round(a2 * 100)} % (Breite begrenzt, ${Math.round(k.anteilB * 100)} % der Bildbreite)`);
      if (m === "n" && !mn) w.push("Hochkant mit der Breitbild-Messung gezeichnet (messung-…-n.json fehlt)");
      if (m === "d" && !md) w.push("Breitbild mit der Hochkant-Messung gezeichnet (messung-…-d.json fehlt)");
      if (bilder.length === 0) kameras.push({ ...k, nr });
      bilder.push({ svg: sk.svg, quelle: zu.text, tx: !!tx });
    }
    einT.push({ nr, t, ereignis: e.ereignis });
    hz.push(...w.map(x => `Einstellung ${nr}: ${x}`));
    karten.push(`<figure class="karte"><div class="paar">${bilder.map(b => b.svg).join("")}</div><figcaption><b>${esc(nr)}</b> ${esc(e.ereignis || "(kein Ereignis angegeben)")}<br><span>${esc(e.groesse ?? "?")} · ${esc(e.objekt ?? "?")} · ${esc(bl.quelle)}${bilder[0].tx ? " · Textbalken schematisch" : ""}</span><br><span>${t ? `Fahrt ${t[0]}–${t[1]} vh` : "keine vh-Angabe"}${hv != null ? `, Halt ${esc(Array.isArray(hv) ? hv.join("–") : hv)} vh` : ""}${bilder.length > 1 ? " · breit und hochkant" : ""}</span>${e.begruendung ? `<br><i>${esc(e.begruendung)}</i>` : ""}${e.punkt ? `<br><span>Punkt: ${esc(typeof e.punkt === "string" ? e.punkt : JSON.stringify(e.punkt))}</span>` : ""}<br><span class="zu">Zuordnung: ${esc(bilder[0].quelle)}</span>${w.length ? `<ul class="konflikt">${w.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</figcaption></figure>`);
  }
  const start = nr => einT.find(x => x.nr === nr)?.t?.[0] ?? 0, linieCam = kameras.slice().sort((p, q) => start(p.nr) - start(q.nr));
  const allePunkte = ref.punkt.filter(d => d.p && d.u >= 0 && d.u <= 1).map(d => d.p);
  const zl = zeitleiste(sz.spuren, einT, hinweise, abs);
  const html = `<section class="szene" id="s-${esc(name)}"><h2>${nr0 + 1}. ${esc(name)}</h2><p class="erz">${esc(sz.erzaehlt || "")}</p>
${hinweise.length ? `<ul class="konflikt">${hinweise.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
<h3>Szenenplan</h3>${kameras.length ? plan(ref, kameras, linieCam, allePunkte) : "<p class=hint>Keine Einstellungen.</p>"}<h3>Bildstreifen</h3><div class="streifen">${karten.join("")}</div><h3>Zeitleiste</h3>${zl.svg}
${aendHtml}</section>`;
  return { name, erz: sz.erzaehlt, html, info: { name, n: eins.length, daten: `${md ? "d" : "-"}${mn ? "n" : "-"}`, hinweise: [...hinweise, ...hz], konflikte: zl.n } };
}

// ---------- Hauptlauf ----------
const CSS = `body{font:14px/1.45 system-ui,Segoe UI,Arial,sans-serif;color:#222;background:#fff;margin:0;padding:16px;max-width:1500px}h1{font-size:22px}h2{font-size:18px;margin:28px 0 4px;border-top:2px solid #222;padding-top:10px}h3{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#555;margin:16px 0 6px}
.erz{font-size:15px;margin:0 0 8px}.streifen{display:flex;flex-wrap:wrap;gap:14px}.karte{margin:0;width:max-content;max-width:470px}.paar{display:flex;gap:6px;align-items:flex-start}.paar svg{display:block}
figcaption{font-size:12px;margin-top:4px}figcaption span{color:#555}.zu{font-size:11px}.konflikt{color:#b00020;margin:4px 0;padding-left:18px;font-size:12px}.ok{color:#2a6f2a;font-size:12px}.hint{color:#555}
table{border-collapse:collapse;font-size:13px}td,th{border:1px solid #bbb;padding:3px 8px;text-align:left}details{margin:10px 0;background:#f4f4f0;padding:6px 10px}summary{cursor:pointer;font-weight:600}code{background:#eee;padding:0 3px}svg{max-width:100%;height:auto}`;

if (opt.liste) {
  const ms = messung(opt.liste, "d"); if (!ms) { console.error("Keine Messung für " + opt.liste + " (messen.mjs d " + opt.liste + ")"); process.exit(1); }
  ms.boxen.forEach(b => console.log(b.i, b.min.map(f2).join(","), "->", b.max.map(f2).join(","))); process.exit(0);
}
const quelle = pos[0];
if (!quelle) { console.error("Aufruf: node werkzeug/storyboard-zeichner.mjs <regie.json> [--szene a,b] [--aus ordner] [--fragment]\n       node werkzeug/storyboard-zeichner.mjs --liste <szene>"); process.exit(1); }
let regie; try { regie = lies(path.resolve(quelle)); } catch (e) { console.error("regie.json nicht lesbar: " + e.message); process.exit(1); }
const szenen = Array.isArray(regie) ? regie : regie.szenen || [];
if (!szenen.length) { console.error("Keine Szenen in der Regie-Datei (erwartet: { szenen: [ ... ] })"); process.exit(1); }
const nurDie = opt.szene ? opt.szene.split(",").map(norm) : null;
const aus = path.resolve(opt.aus || path.join(SEITE, "_pruefung/storyboard")); fs.mkdirSync(aus, { recursive: true });
const teile = [];
for (let i = 0; i < szenen.length; i++) { if (nurDie && !nurDie.includes(norm(szenen[i].name || ""))) continue; teile.push(await szeneBauen(szenen[i], i)); }
if (!teile.length) { console.error("Keine passende Szene (--szene " + opt.szene + ")"); process.exit(1); }
const daten = d => d === "dn" ? "breit + hochkant" : d === "d-" ? "nur breit" : d === "-n" ? "nur hochkant" : '<span class="konflikt">keine</span>';
const uebersicht = `<h1>${esc(regie.titel || "Storyboard")}</h1><p>${teile.length} Szene(n). Gezeichnet aus Messdaten (Boxen im Endzustand) und Regie-Angaben; Skizzen, keine Renderbilder.</p><table><tr><th>Szene</th><th>Erzählt</th><th>Einstellungen</th><th>Messdaten</th><th>Hinweise</th><th>Zeitleisten-Meldungen</th></tr>${teile.map(t => `<tr><td><a href="#s-${esc(t.name)}">${esc(t.name)}</a></td><td>${esc(String(t.erz || "").slice(0, 110))}</td><td>${t.info.n}</td><td>${daten(t.info.daten)}</td><td>${t.info.hinweise.length}</td><td>${t.info.konflikte ?? "-"}</td></tr>`).join("")}</table>`;
const koerper = uebersicht + teile.map(t => t.html).join("\n");
const out = opt.fragment ? `<style>${CSS}</style>\n<div class="storyboard">${koerper}</div>\n` : `<!doctype html>\n<html lang="de"><head><meta charset="utf-8"><title>${esc(regie.titel || "Storyboard")}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>${CSS}</style></head><body>${koerper}</body></html>\n`;
const datei = path.join(aus, opt.fragment ? "storyboard-fragment.html" : "STORYBOARD.html"); fs.writeFileSync(datei, out);
for (const t of teile) { console.log(`${t.info.name}: ${t.info.n} Einstellungen, Messdaten ${t.info.daten}`); t.info.hinweise.forEach(h => console.log("  - " + h)); }
console.log("->", datei);
