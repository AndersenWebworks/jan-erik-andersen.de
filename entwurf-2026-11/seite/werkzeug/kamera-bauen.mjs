// Beats → Route + Kamera-Stützstellen + Probebilder.   Aufruf (im Seitenordner):
//   node werkzeug/kamera-bauen.mjs [szene,szene|alle] [--tag nachher] [--ohne-fotos] [--nur-fotos]
// Eine Korrektur = eine Zeile in werkzeug/beats/<szene>.mjs, danach dieser Befehl. Bilder: _pruefung/motiv/<tag>-<szene>-<nr>-<motiv>-<d|n>.png
// Aufteilung: kamera-kern.mjs (nur Zahlen, wiederverwendbar), seite-anbindung.mjs (Server, Browser, Messen), diese Datei (Seitenregeln: Beats lesen, kamera/*.js und kamera/routen.js schreiben).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { stuetzstellen } from "./kamera-kern.mjs";
import { oeffnen, messen, foto, FORMATE, SEITE } from "./seite-anbindung.mjs";
import { rahmenVon, ecken, zeigtIn, punktIn, proM, fensterVon } from "./beat-fenster.mjs";
import { ereignisseSeite, gruppiereTexte, gruppiereBewegung } from "./ereignisse.mjs";

const args = process.argv.slice(2), flag = n => args.includes(n), opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--tag" && args[i - 1] !== "--modus");
const MODI = opt("--modus", "dn").split("");
const BEATDIR = path.join(SEITE, "werkzeug/beats"), tag = opt("--tag", "nachher");
// Szenen mit von Hand gepflegter kamera/<szene>.js (Haltepunkte, Rezept unter werkzeug/haltepunkte/): hier nie erzeugen, sonst würde die Handarbeit überschrieben (kamera/<szene>.js und ihr Eintrag in kamera/routen.js)
const VON_HAND = new Set(["gestaltung", "betreuung", "schnittstellen", "werdegang", "neuewebsite", "shops", "zusammenarbeit", "kontakt"]);
const alleNamen = (pos[0] && pos[0] !== "alle") ? pos[0].split(",") : fs.readdirSync(BEATDIR).filter(f => f.endsWith(".mjs")).map(f => f.replace(/\.mjs$/, ""));
const namen = alleNamen.filter(n => !VON_HAND.has(n));
for (const n of alleNamen) if (VON_HAND.has(n)) console.log(`Szene ${n} ausgelassen: Kamera von Hand gepflegt (Haltepunkte, werkzeug/haltepunkte/${n}.mjs)`);
const beatsVon = {};
for (const n of namen) beatsVon[n] = (await import(pathToFileURL(path.join(BEATDIR, n + ".mjs")).href + "?t=" + Date.now())).default;

// ---- 1. Route schreiben (kamera/routen.js, von stationen.js über die Grundwerte gemischt)
function routenSchreiben() {
  const datei = path.join(SEITE, "kamera/routen.js");
  const alt = fs.existsSync(datei) ? fs.readFileSync(datei, "utf8") : "";
  const bisher = alt.includes("ROUTEN") ? JSON.parse(alt.slice(alt.indexOf("= ") + 2, alt.lastIndexOf(";"))) : {};
  for (const n of namen) {
    const B = beatsVon[n], stops = {}, way = { d: [...((B.weg && B.weg.d) || B.weg || [])], n: [...((B.weg && B.weg.n) || B.weg || [])] };
    for (const b of B.beats) if (b.stop !== undefined && b.punkt) { const ort = m => ({ near: punktIn(b, m), ...(b.fest ? { at: punktIn(b, m) } : {}), ...(b.nearR ? { nearR: b.nearR } : {}) }); stops[b.stop] = { d: ort("d"), n: ort("n") }; }   // near gewinnt in kern.js vor at, überschreibt so auch Grundwerte aus stationen.js; fest: true setzt zusätzlich at
    // Beats ohne Lesestelle: Wegpunkt nach der zuletzt davor liegenden Lesestelle
    let zuletzt = 0;
    for (const b of B.beats) if (b.stop !== undefined) zuletzt = b.stop; else if (b.punkt) for (const m of ["d", "n"]) way[m].push([...punktIn(b, m), zuletzt, b.gewicht || 8]);
    const r = {};
    if (Object.keys(stops).length) r.stops = stops;
    if (way.d.length || B.faden) r.faden = { ...(B.faden || {}), ...(way.d.length ? { way } : {}) };
    // Zeitplan aus der Regie (Haltefenster und Bauzustand in vh, kern.js timelineZeit): unverändert durchgereicht
    if (B.zeit) r.zeit = B.zeit;
    bisher[n] = r;
  }
  const zeilen = Object.keys(bisher).map(k => ` ${JSON.stringify(k)}: ${JSON.stringify(bisher[k])}`).join(",\n");
  fs.writeFileSync(datei, "// ERZEUGT von werkzeug/kamera-bauen.mjs aus werkzeug/beats/*.mjs, nicht von Hand ändern.\n// Route des Punktes je Szene (Lesestelle Nr. -> Wunschlage near [x, z]; Wegpunkte faden.way [x, z, nach-k-Lesestellen, Gewicht]); stationen.js mischt sie über die Grundwerte.\nexport const ROUTEN = {\n" + zeilen + "\n};\n");
}

// ---- 1b. Ereignis-Vorlauf (27.10.2026, Erik: „die kamera hat null fokus auf die orte wo grad was passiert oder text erscheint“). Texte, die erscheinen, und Teile, die sich
// bewegen (ereignisse.mjs, gleiche Suche wie die Messlatte fokus.mjs), gehören zu dem Beat, in dessen Motiv sie liegen. Beginnt ein Ereignis vor dem Fenster seines Beats
// (Text erscheint, bevor die Kamera da ist), rückt der Anfang des Fensters bis kurz vor das Ereignis, höchstens bis hinter das Fenster des vorigen Beats; liegt es nach dem
// letzten Fenster seines Motivs (Pakete fahren nach dem Lesen ins Regal), reicht das Ende bis dahin. Beat-Felder: vorlauf: false (Beat bleibt), Szene: ereignisse: false.
const VOR = { lead: .008, gap: .014, max: .15 };
async function vorlauf(pg, n, m, B, beats, me, R) {
  const E = await ereignisseSeite(pg, n, 400), A = me.bAuf, len = me.v1 - me.v0;
  const uVonB = bb => { const i = A.findIndex(q => q.b >= bb - 1e-9); if (i < 1) return null; const p = A[i - 1], q = A[i]; return p.u + (q.u - p.u) * (bb - p.b) / Math.max(1e-9, q.b - p.b); };
  const evs = [];
  for (const g of gruppiereTexte(E.texts)) evs.push({ art: "Text", lab: g.lab, b: [g.s, g.f], box: g.box });
  for (const g of gruppiereBewegung(E.runs)) evs.push({ art: "Bewegung", lab: `${g.n} Teile`, b: [g.s, g.e], box: g.box });
  const ord = beats.map((b, i) => ({ b, i, B: B.beats[i] })).filter(q => !q.b.behalten && !q.b.aus && q.B.vorlauf !== false).sort((p, q) => p.b.u[0] - q.b.u[0]);
  const alle = beats.filter(b => !b.behalten && !b.aus).map(b => b.u.slice()).sort((p, q) => p[0] - q[0]);
  // Motivbox im Rahmen (rechts, hoch, voraus) je Beat
  const mb = new Map(ord.map(q => { const P = q.b.punkte; return [q, [0, 1, 2].map(k => [Math.min(...P.map(p => p[k])), Math.max(...P.map(p => p[k]))])]; }));
  const ext = new Map(ord.map(q => [q, q.b.u.slice()])), frei = [];
  for (const ev of evs) {
    const us = uVonB(ev.b[0]), ue = uVonB(ev.b[1]); if (us === null || ue === null || us < 0 || us > 1.05) continue;
    const c = R.rahW([(ev.box[0] + ev.box[3]) / 2, (ev.box[1] + ev.box[4]) / 2, (ev.box[2] + ev.box[5]) / 2]), gr = Math.max(ev.box[3] - ev.box[0], ev.box[4] - ev.box[1], ev.box[5] - ev.box[2]);
    const in_ = q => { const M = mb.get(q), dm = Math.max(...M.map(r => r[1] - r[0])); return c[0] >= M[0][0] - .3 && c[0] <= M[0][1] + .3 && c[2] >= M[2][0] - .3 && c[2] <= M[2][1] + .3 && c[1] >= M[1][0] - .3 && c[1] <= M[1][1] + .5 && gr <= 1.2 * dm + 1; };
    const kand = ord.filter(in_);
    if (!kand.length) { frei.push(`${ev.art} ${ev.lab} b ${ev.b.map(x => x.toFixed(3)).join("–")}`); continue; }
    if (kand.some(q => q.b.u[0] <= us + 1e-6 && q.b.u[1] >= us)) continue;                 // schon im Fenster seines Motivs
    const nach = kand.find(q => q.b.u[0] > us), vor = [...kand].reverse().find(q => q.b.u[1] < us);
    if (nach) {
      // Ende der Fenster davor; ein Fenster, das in den Kandidaten hineinreicht (Überblick ohne Vorlauf), zählt bis zu dessen Anfang
      const davor = alle.filter(w => w[0] < nach.b.u[0] - 1e-6).reduce((a, w) => Math.max(a, Math.min(w[1], nach.b.u[0])), -1);
      if (us > davor) { const e = ext.get(nach); e[0] = Math.max(Math.min(e[0], us - VOR.lead), davor + VOR.gap, nach.b.u[0] - VOR.max, 0); continue; }
    }
    if (vor) {
      const danach = alle.filter(w => w[1] > vor.b.u[1] + 1e-6).reduce((a, w) => Math.min(a, Math.max(w[0], vor.b.u[1])), 9);
      if (ue < danach) { const e = ext.get(vor); e[1] = Math.min(Math.max(e[1], ue + VOR.lead), danach - VOR.gap, vor.b.u[1] + VOR.max); continue; }
    }
    frei.push(`${ev.art} ${ev.lab} b ${ev.b.map(x => x.toFixed(3)).join("–")} (zwischen anderen Fenstern)`);
  }
  for (const [q, e] of ext) if (e[0] < q.b.u[0] - 1e-4 || e[1] > q.b.u[1] + 1e-4) {
    console.log(`${n} ${m} Vorlauf ${q.b.name}: u ${q.b.u.map(x => x.toFixed(3)).join("–")} → ${e.map(x => x.toFixed(3)).join("–")} (${Math.round((q.b.u[0] - e[0]) * len)} vh davor, ${Math.round((e[1] - q.b.u[1]) * len)} vh danach)`);
    q.b.uKern = q.b.u; q.b.u = e;
  }
  if (frei.length) console.log(`${n} ${m} Ereignisse ohne Beat (kein Motiv, das sie zeigt): ${frei.length}\n  ` + frei.slice(0, 12).join("\n  "));
}

// ---- 2. Kamera rechnen (je Bildformat eine Messung der Seite)
const kameras = {}, berichte = [];
async function rechnen(o, m) {
  const pg = await o.seite(m), fmt = FORMATE[m];
  for (const n of namen) {
    const B = beatsVon[n], me = await messen(pg, n, 240), R = rahmenVon(me);
    console.log(`${n} ${m} Stationen (Abstand des Laufs zur Station, Weise): ` + me.st.map((o, i) => `${i + 1}: ${o.d} ${o.how}`).join(" | "));
    const dots = me.dot.filter(d => d.p).map(d => ({ u: d.u, p: R.rahW(d.p) }));
    const punktBei = u => { let i = 0; while (i < dots.length - 2 && dots[i + 1].u < u) i++; const a = dots[i], b = dots[i + 1], t = Math.max(0, Math.min(1, (u - a.u) / (b.u - a.u))); return a.p.map((v, k) => v + (b.p[k] - v) * t); };
    const stops = me.stops.slice().sort((a, b) => a.u0 - b.u0);
    const beats = B.beats.map(b => {
      const z = zeigtIn(b, m), pts = [];
      let text = 0;
      if (!(b.nur && b.nur !== m)) for (const k of z) { const MO = B.motive.d ? B.motive[m] : B.motive, mo = MO[k]; if (!mo) throw new Error(`${n}: Motiv "${k}" fehlt`); pts.push(...ecken(mo.box).map(R.lok)); text = Math.max(text, mo.text || 0); }
      const bl = b.blick || {}, ba = bl[m] || bl, bb = B.blick || {}, bm = bb[m] || bb;
      return { name: z.join("+"), aus: !!(b.nur && b.nur !== m), halt: b.stop !== undefined || b.halten === true, punkte: pts, u: fensterVon(b, stops, dots, R, n, m, me.bAuf), az: ba.az ?? bm.az ?? 0, el: ba.el ?? bm.el ?? 12, text, behalten: proM(b.behalten, m), ohnePunkt: b.ohnePunkt && (b.ohnePunkt === true || b.ohnePunkt[m]) };
    });
    if (B.ereignisse !== false) await vorlauf(pg, n, m, B, beats, me, R);
    // überlappende Haltefenster (nahe Lesestellen gehen ineinander über) in der Mitte der Überlappung trennen
    const ord = beats.filter(b => !b.behalten && !b.aus).sort((a, b) => a.u[0] - b.u[0]);
    for (let i = 1; i < ord.length; i++) { const p = ord[i - 1], q = ord[i]; if (q.u[0] < p.u[1] + .012) { const mid = (Math.max(q.u[0], p.u[0] + .02) + Math.min(p.u[1], q.u[1])) / 2; p.u = [p.u[0], Math.max(p.u[0] + .01, mid - .006)]; q.u = [Math.max(mid + .006, p.u[1] + .012), Math.max(q.u[1], mid + .02)]; } }
    (kameras[n] ||= { fenster: {} }).ende = { ...(kameras[n].ende || {}), [m]: { v: me.v0 + Math.max(...ord.map(b => b.u[1])) * (me.v1 - me.v0), alle: me.alle } };
    const altDat = (await import(pathToFileURL(path.join(SEITE, "kamera", n + ".js")).href + "?t=" + Date.now())).default[m];
    const erg = stuetzstellen(beats.filter(b => !b.aus), fmt, punktBei, altDat);
    (kameras[n] ||= { fenster: {} })[m] = erg.keys;
    kameras[n].fenster[m] = beats.map(b => b.u);
    berichte.push({ szene: n, modus: m, info: erg.info.map(x => ({ ...x, u: beats.find(b => b.name === x.name).u.map(v => +v.toFixed(3)) })) });
    (kameras[n] ||= { fenster: {} }).soll = { ...(kameras[n].soll || {}), [m]: Object.fromEntries(erg.info.map(x => [x.name, x])) };
  }
  await pg.close();
}

// ---- 2b. Nachbarszene: ihre Kurve übernimmt die Kamera ab ihrer ersten Stützstelle (dort beginnt der Anlauf im Flug). Beginnt sie schon vor dem letzten Halt dieser Szene,
// wird sie weggenommen: die erste Stützstelle rückt (mit gleicher Stellung, die ist die Verfolgungsstellung) hinter den Halt. Gilt für beide Formate.
const nachbarn = {};
async function nachbarnAnpassen() {
  for (const n of namen) for (const m of MODI) {
    const e = kameras[n].ende[m], i = e.alle.findIndex(q => q.name === n), nx = e.alle[i + 1];
    if (!nx) continue;
    let dat = kameras[nx.name] && kameras[nx.name][m];
    if (!dat) { dat = (await import(pathToFileURL(path.join(SEITE, "kamera", nx.name + ".js")).href + "?t=" + Date.now())).default[m].map(k => ({ ...k, c: k.c.slice(), t: k.t.slice() })); }
    const len = nx.v1 - nx.v0, x0 = nx.v0 + dat[0].u * len, frei = e.v + 30;
    if (x0 < frei) {
      const u1 = +((frei - nx.v0) / len).toFixed(4), erste = dat[0];
      const rest = dat.filter((k, j) => j > 0 && k.u > u1 + .005);
      dat.splice(0, dat.length, { ...erste, u: u1 }, ...rest);
      console.log(`Nachbar ${nx.name} (${m}): Anlauf beginnt jetzt bei u ${u1} statt vor dem letzten Halt von ${n}`);
      if (!kameras[nx.name]) (nachbarn[nx.name] ||= {})[m] = dat;
    }
  }
}

// ---- 3. Kamera schreiben (Kopfkommentar der Datei bleibt)
const fmtKey = k => `{ u: ${k.u}, c: [${k.c.join(", ")}], t: [${k.t.join(", ")}]${k.l ? ", l: 1" : ""}${k.h ? `, h: ${k.h}` : ""}${k.o ? ", o: 1" : ""} }`;
function kameraSchreiben(n) {
  const f = path.join(SEITE, "kamera", n + ".js"), alt = fs.readFileSync(f, "utf8"), kopf = alt.slice(0, alt.indexOf("export default"));
  const neuerKopf = kopf.includes("ERZEUGT") ? kopf : kopf + `// ERZEUGT von werkzeug/kamera-bauen.mjs aus werkzeug/beats/${n}.mjs: die Lesestellen-Stützstellen (l = 1) entstehen aus den Beats, Handänderungen dort gehen beim nächsten Lauf verloren.\n`;
  const blk = k => "[\n" + k.map(x => "    " + fmtKey(x)).join(",\n") + "\n  ]";
  fs.writeFileSync(f, neuerKopf + "export default {\n  d: " + blk(kameras[n].d) + ",\n  n: " + blk(kameras[n].n) + "\n};\n");
}

async function nachbarnSchreiben() {
  for (const nx of Object.keys(nachbarn)) {
    const f = path.join(SEITE, "kamera", nx + ".js"), alt = fs.readFileSync(f, "utf8"), kopf = alt.slice(0, alt.indexOf("export default"));
    const dat = (await import(pathToFileURL(f).href + "?t=" + Date.now())).default, blk = k => "[\n" + k.map(x => "    " + fmtKey(x)).join(",\n") + "\n  ]";
    fs.writeFileSync(f, kopf + "export default {\n  d: " + blk(nachbarn[nx].d || dat.d) + ",\n  n: " + blk(nachbarn[nx].n || dat.n) + "\n};\n");
  }
}

// ---- 4. Fotos mit Prüfung (Motivpunkte und Punkt durch die echte Kamera der Seite projiziert)
async function fotos(o, m) {
  const pg = await o.seite(m), fmt = FORMATE[m], W = fmt.rand;
  const win = { x0: -1 + 2 * W.l / fmt.width, x1: 1 - 2 * W.r / fmt.width, y0: -1 + 2 * W.u / fmt.height, y1: 1 - 2 * W.o / fmt.height };
  for (const n of namen) {
    const B = beatsVon[n], me = await messen(pg, n, 240), R = rahmenVon(me), stops = me.stops.slice().sort((a, b) => a.u0 - b.u0);
    const dots = me.dot.filter(d => d.p).map(d => ({ u: d.u, p: R.rahW(d.p) }));
    for (let i = 0; i < B.beats.length; i++) {
      const b = B.beats[i], z = zeigtIn(b, m);
      if (b.ohneFoto || (b.nur && b.nur !== m)) continue;
      const u = (kameras[n] && kameras[n].fenster[m] && kameras[n].fenster[m][i]) || fensterVon(b, stops, dots, R, n, m, me.bAuf), um = (u[0] + u[1]) / 2;
      const welt = []; for (const k of z) welt.push(...ecken((B.motive.d ? B.motive[m] : B.motive)[k].box).map(P => R.welt(P)));
      const fn = `${tag}-${n}-${String(i + 1).padStart(2, "0")}-${z.join("+")}-${m}.png`;
      await foto(pg, n, um, fn, 1500);
      const chk = await pg.evaluate(([n, um, welt]) => {
        const A = window.__seite, I = A.inst().find(q => q.name === n), V = A.THREE.Vector3, cam = A.camera;
        cam.updateMatrixWorld(true);
        const pr = P => { const v = new V(...P).project(cam); return [v.x, v.y, v.z]; };
        const ps = welt.map(pr), d = A.dot(I.body.v0 + um * (I.body.v1 - I.body.v0));
        const cp = cam.position.toArray(), tp = A.camTgt().toArray();
        return { cp, tp, x0: Math.min(...ps.map(p => p[0])), x1: Math.max(...ps.map(p => p[0])), y0: Math.min(...ps.map(p => p[1])), y1: Math.max(...ps.map(p => p[1])), dot: d ? pr(d.p) : null };
      }, [n, um, welt]);
      const soll = kameras[n] && kameras[n].soll && kameras[n].soll[m] && kameras[n].soll[m][z.join("+")];
      let abw = "";
      if (soll) { const a = R.rahW(chk.cp), t = R.rahW(chk.tp); abw = `  Kamera ist-soll ${a.map((v, k) => (v - soll.C[k]).toFixed(2)).join(",")} Ziel ${t.map((v, k) => (v - soll.T[k]).toFixed(2)).join(",")}`; }
      const ausser = Math.max(0, win.x0 - chk.x0, chk.x1 - win.x1, win.y0 - chk.y0, chk.y1 - win.y1);
      const dotIn = chk.dot && chk.dot[0] > win.x0 && chk.dot[0] < win.x1 && chk.dot[1] > win.y0 && chk.dot[1] < win.y1;
      const frei = [(chk.x0 - win.x0) / (win.x1 - win.x0), (win.x1 - chk.x1) / (win.x1 - win.x0), (chk.y0 - win.y0) / (win.y1 - win.y0), (win.y1 - chk.y1) / (win.y1 - win.y0)].map(v => Math.round(v * 100));
      console.log(`${fn}  u ${um.toFixed(3)}  motiv ${ausser <= .01 ? "ganz im Bild" : "ABGESCHNITTEN um " + ausser.toFixed(2)}  Rand frei l/r/u/o % ${frei.join("/")}  punkt ${dotIn ? "im Bild" : "NICHT im Bild"}${chk.dot ? ` (${chk.dot[0].toFixed(2)}, ${chk.dot[1].toFixed(2)})` : ""}${abw}`);
    }
  }
  await pg.close();
}

// --nur-route: nur kamera/routen.js schreiben (Route, Zeitplan), ohne Browser; die Kamera-Stützstellen bleiben (für Probeläufe des Zeitplans)
if (flag("--nur-route")) { routenSchreiben(); console.log("kamera/routen.js geschrieben"); process.exit(0); }
const t0 = Date.now(), o = await oeffnen();
try {
  if (!flag("--nur-fotos")) {
    routenSchreiben();
    for (const m of MODI) await rechnen(o, m);
    await nachbarnAnpassen();
    for (const n of namen) for (const m of ["d", "n"]) if (!kameras[n][m]) kameras[n][m] = (await import(pathToFileURL(path.join(SEITE, "kamera", n + ".js")).href + "?t=" + Date.now())).default[m];
    for (const n of namen) kameraSchreiben(n);
    await nachbarnSchreiben();
    for (const b of berichte) console.log(b.szene, b.modus, JSON.stringify(b.info));
  }
  if (!flag("--ohne-fotos")) { for (const m of MODI) await fotos(o, m); }
} finally { await o.zu(); }
console.log(`fertig in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
