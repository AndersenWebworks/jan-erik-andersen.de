// Steuerung der Gesamtfassung (Eröffnung, Neue Website, Migration). Keine Bibliothek, kein Build. Natives Scrollen, kein Scroll-Lock.
// Aufgaben:
//  1. Messen: Lage der Abschnitte, Höhe der Gänge (wie lange eine Bühne steht: lage.js *.halte), Scrollwege der Texte und Ereignisse.
//  2. EINE rote Linie durch die ganze Seite, zusammengesetzt aus Strecken, die nacheinander gezeichnet werden:
//     Seite 1 (Punkt des Namens → Flieger über die Papierstadt und Haus 1 → Landung am Kernsatz → Schiene links hinunter zur Bühne Neue Website, wie entwurf-2026-11-einfach/linie.js),
//     Bühne Neue Website (Schiene, Bodenlinie mit Halt vor jedem Gerät, rechts hinunter), Seite 2 (rechts hinunter, quer über den Auftakt der Migration, links hinunter zur Bühne),
//     Bühne Migration (in den Stecker des Röhrenmonitors, hinüber in den Fuß des Flachbildschirms, heraus und rechts hinunter), Seite 3 (bis zum Ende der Seite).
//     Die Linie folgt dem Scrollen weich (LINIE.nachlauf); genau ein Punkt, genau ein Flieger (nur auf Seite 1, er bleibt am Kernsatz liegen).
//  3. Texte der Bühnen wechseln mit dem Scrollstand (Klasse an), die Bühne steht so lange fest (position: sticky).
//  4. 3D: buehne3d.js (und damit three.js und die Bilder) wird erst geladen, wenn ein Abschnitt naht (IntersectionObserver); je Szene ein eigener Bau.
//     Gezeichnet wird nur, wenn eine Bühne im Bild ist und sich etwas ändert (Scrollen, danach 0,6 s für die Bildschirme); in Ruhe steht die Schleife still.
import { HZ, zeitVon, steigend } from "./ablauf.js";
import { NW, MIG, LINIE, STADT, SCHMAL } from "./lage.js";

const d = document, $ = (s, r = d) => r.querySelector(s);
const klein = matchMedia(`(max-width: ${SCHMAL}px)`);
const f = n => Math.round(n * 10) / 10, kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pos = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, r: r.right + scrollX }; };
const NS = "http://www.w3.org/2000/svg";
const summe = H => H.reduce((a, h) => a + h.weg, 0);
d.documentElement.classList.add("js");

// ---------- Häuser ----------
function mkHaus(sel, cfg, klassen) {
  const sec = $(sel), gang = $(".gang", sec), buehne = $(".buehne", sec), svg = $(".b-faden", sec);
  const texte = cfg.halte.map(h => $(`.text[data-halt="${h.name}"]`, sec));
  texte.forEach((t, i) => t.style.setProperty("--oben", cfg.halte[i].oben * 100 + "%"));
  return { sec, gang, buehne, svg, texte, cfg, pfade: klassen.map(c => $("." + c, svg)), knoten: $(".b-knoten", svg), kugel: $(".b-kugel", svg),
    szene: null, laedt: false, M: null, weg: null, aktiv: -2, sicht: false, key: "" };
}
const NWH = mkHaus("#neue-website", NW, ["b-1"]), MGH = mkHaus("#migration", MIG, ["b-a", "b-b", "b-c"]), HAEUSER = [NWH, MGH];

// ---------- Messen ----------
let V = null;                                    // Maße der Seite
function messen() {
  const vh = innerHeight, W = d.documentElement.clientWidth, k = klein.matches;
  for (const h of HAEUSER) {
    const bh = h.buehne.offsetHeight || vh, sum = summe(h.cfg.halte);
    h.gang.style.setProperty("--gang", Math.round(bh * (1 + sum)) + "px");
  }
  const rand = pos($(".kern .lande")).x, sL = rand - Math.min(LINIE.rand, rand * .5);
  V = { vh, W, k, sL, exitX: W - sL };
  for (const h of HAEUSER) {
    const g = pos(h.gang), bh = h.buehne.offsetHeight || vh, BW = h.buehne.clientWidth || W, cfg = h.cfg;
    let c = 0;
    const halte = cfg.halte.map(q => { const a = g.y + c * bh; c += q.weg; return { name: q.name, a, e: g.y + c * bh, w: q.weg * bh }; });
    // Ausschnitt der Geräte in der Bühne (Bühnenpixel)
    let region;
    const hb = cfg.buehne.handy;
    if (k) region = { x0: hb.rand, x1: BW - hb.rand, y0: bh * hb.oben, y1: bh * (1 - hb.unten) };
    else if (h === NWH) {
      const br = h.buehne.getBoundingClientRect().left, tr = Math.max(...h.texte.map(t => t.getBoundingClientRect().right)) - br;
      region = { x0: tr + cfg.buehne.spalte, x1: BW - cfg.buehne.rechts, y0: bh * cfg.buehne.oben, y1: bh * (1 - cfg.buehne.unten) };
    } else region = { x0: rand + cfg.buehne.links, x1: BW - cfg.buehne.rechts, y0: bh * cfg.buehne.oben, y1: bh * (1 - cfg.buehne.unten) };
    h.M = { gTop: g.y, gBot: g.y + g.h, bh, BW, halte, region };
  }
  // Zeitachsen der 3D-Szenen (Scrollstand → b bzw. szT)
  const N = NWH.M;
  N.bau = [[N.gTop + NW.aufbau.von * N.bh, 0], [N.gTop + NW.aufbau.bis * N.bh, 1]];
  const Mg = MGH.M, st = n => HZ.stops.find(s => s.name === n), E = MIG.ereignis;
  const zt = [[Mg.gTop + MIG.ankunft.von * Mg.bh, st("satz").an], [Mg.gTop + MIG.ankunft.bis * Mg.bh, st("satz").ru]];
  Mg.ev = {};
  for (const q of Mg.halte) { const an = q.a + q.w * E.vor, ru = q.a + q.w * E.nach; Mg.ev[q.name] = { an, ru }; zt.push([an, st(q.name).an], [ru, st(q.name).ru]); }
  Mg.zeit = steigend(zt);
}

// ---------- 3D laden, einrichten ----------
let B3 = null, B3laedt = null, introBis = 0;
const dprFuer = (W, H) => { let p = Math.min(devicePixelRatio || 1, 1.75); while (p > 1 && W * H * p * p > 4.2e6) p -= .25; return Math.max(1, p); };
const leer = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1200 }) : setTimeout(r, 200));
const canvas = $("canvas.raum");
let cw = 0, ch = 0;
async function basis() {
  if (B3laedt) return B3laedt;
  B3laedt = (async () => {
    // erst die Seite fertig und der Auftakt der Linie geflogen: der Aufbau der Modelle blockiert sonst den Flug
    if (d.readyState !== "complete") await new Promise(r => addEventListener("load", r, { once: true }));
    const warte = introBis - performance.now();
    if (warte > 0 && scrollY < 4) await new Promise(r => { const t = setTimeout(r, warte); addEventListener("scroll", () => { clearTimeout(t); r(); }, { once: true, passive: true }); });
    await leer();
    const mod = await import("./buehne3d.js");
    cw = d.documentElement.clientWidth; ch = innerHeight;
    mod.start(canvas, dprFuer(cw, ch)); mod.groesse(cw, ch);
    B3 = mod; return mod;
  })();
  return B3laedt;
}
async function laden(h) {
  if (h.laedt) return; h.laedt = true;
  try {
    const mod = await basis();
    if (!NWH.szene && h === MGH && NWH.laedt) await new Promise(r => { const t = setInterval(() => { if (NWH.szene || NWH.fehler) { clearInterval(t); r(); } }, 60); });   // nacheinander bauen
    h.szene = await (h === NWH ? mod.neueWebsite({ narrow: klein.matches }) : mod.migration({ narrow: klein.matches }));
    h.fmt = klein.matches ? "n" : "d";
    alles();
  } catch (e) { h.fehler = true; console.error("[gesamt] 3D nicht gestartet:", e); d.documentElement.classList.add("kein3d"); alles(); }
}

// Szene auf ihre Bühne rechnen und den Weg der Linie in der Bühne bauen (ohne 3D: einfacher Ersatzweg)
function anpassen(h) {
  const M = h.M, r = LINIE.radius;
  if (h.szene) h.szene.passen(M.BW, M.bh, M.region);
  if (V.k) { h.weg = null; return; }                                            // hochkant: keine Linie
  h.svg.setAttribute("width", M.BW); h.svg.setAttribute("height", M.bh); h.svg.setAttribute("viewBox", `0 0 ${M.BW} ${M.bh}`);
  h.knoten.textContent = "";
  const kreis = (x, y) => { const c = d.createElementNS(NS, "circle"); c.setAttribute("cx", f(x)); c.setAttribute("cy", f(y)); c.setAttribute("r", 5); h.knoten.appendChild(c); return c; };
  if (h === NWH) {
    let w;
    if (h.szene) w = h.szene.weg(V.sL, V.exitX, r);
    else {                                                                         // Ersatz ohne 3D: Bodenlinie unten im Ausschnitt
      const y = M.region.y1 + 20, xs = [.3, .62, .9].map(u => M.region.x0 + (M.region.x1 - M.region.x0) * u), quer = (y + 6 - r) + Math.PI * r / 2;
      w = { d: `M${f(V.sL)},-6L${f(V.sL)},${f(y - r)}Q${f(V.sL)},${f(y)} ${f(V.sL + r)},${f(y)}L${f(V.exitX - r)},${f(y)}Q${f(V.exitX)},${f(y)} ${f(V.exitX)},${f(y + r)}L${f(V.exitX)},${f(M.bh + 30)}`,
        halte: xs.map(x => ({ x, y, l: quer + x - V.sL - r })) };
    }
    const p = h.pfade[0]; p.setAttribute("d", w.d);
    const len = p.getTotalLength();
    h.weg = { len: [len], halte: w.halte.map(q => ({ ...q, el: kreis(q.x, q.y) })), exitX: V.exitX };
  } else {
    let w;
    if (h.szene) w = h.szene.weg(V.sL, V.exitX, 22);
    else w = { A: `M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`, B: "M0,0", C: "M0,0", docks: null, exitX: V.sL };
    h.pfade[0].setAttribute("d", w.A); h.pfade[1].setAttribute("d", w.B); h.pfade[2].setAttribute("d", w.C);
    h.weg = { len: h.pfade.map(p => p.getTotalLength()), docks: w.docks ? [kreis(...w.docks.alt), kreis(...w.docks.mit)] : [], exitX: w.exitX };
  }
  for (let i = 0; i < h.pfade.length; i++) { const l = h.weg.len[i] || 0; h.pfade[i].style.strokeDasharray = `${f(l + 1)} ${f(l + 1)}`; h.pfade[i].style.strokeDashoffset = f(l + 1); }
  h.svg.classList.add("bereit");
  h.key = "";
}

// ---------- Rote Linie der Seite ----------
const svg = $(".faden"), lp = [$(".l-1"), $(".l-2"), $(".l-3")], kugel = $(".kugel"), flieger = $(".flieger"), fSchatten = $(".fl-schatten");
let tab = [], len1 = 0, lAuftakt = 0, lLande = 0, gebaut = false, t0 = 0;
let STR = [];                                    // Strecken der Linie in ihrer Reihenfolge
// freie Kurve durch alle Punkte (Catmull-Rom als Bezier), a und z geben nur die Richtung am Anfang und am Ende (wie linie.js)
const kurve = (p, a, z) => {
  const q = [a, ...p, z]; let s = "";
  for (let i = 1; i < q.length - 2; i++) {
    const [p0, p1, p2, p3] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
    s += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return s;
};
// rechtwinkliger Weg mit runden Ecken (ab dem Punkt a durch die Ecken e bis zum letzten Punkt)
const ecken = (a, e, r) => {
  let s = "", v = a;
  for (let i = 0; i < e.length; i++) {
    const c = e[i], n = e[i + 1];
    if (!n) { s += `L${f(c[0])},${f(c[1])}`; break; }
    const d1 = Math.hypot(c[0] - v[0], c[1] - v[1]), d2 = Math.hypot(n[0] - c[0], n[1] - c[1]), rr = Math.min(r, d1 / 2, d2 / 2);
    const e1 = [c[0] - (c[0] - v[0]) / d1 * rr, c[1] - (c[1] - v[1]) / d1 * rr], e2 = [c[0] + (n[0] - c[0]) / d2 * rr, c[1] + (n[1] - c[1]) / d2 * rr];
    s += `L${f(e1[0])},${f(e1[1])}Q${f(c[0])},${f(c[1])} ${f(e2[0])},${f(e2[1])}`; v = c;
  }
  return s;
};
// Länge des Weges am nächsten Tabellenpunkt zu p (ab dem letzten Fund)
function abtaster(el) {
  const L = el.getTotalLength(), n = Math.max(2, Math.ceil(L / 4)), pts = new Array(n + 1);
  for (let i = 0; i <= n; i++) { const q = el.getPointAtLength(L * i / n); pts[i] = [q.x, q.y]; }
  let ab = 0;
  const laengeBei = p => { let best = ab, bd = Infinity; for (let i = ab; i <= n; i++) { const dd = (pts[i][0] - p[0]) ** 2 + (pts[i][1] - p[1]) ** 2; if (dd < bd) { bd = dd; best = i; } } ab = best; return L * best / n; };
  return { L, pts, laengeBei };
}

function bauePfad() {
  const { vh, W, sL, exitX } = V, r = LINIE.radius, Hd = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight);
  svg.setAttribute("width", W); svg.setAttribute("height", Hd); svg.style.height = Hd + "px";
  const Mk = pos($(".marke")), D = pos($(".punkt")), S = pos($(".stadt")), La = pos($(".kern .lande"));
  const N = NWH.M, Mg = MGH.M, vor = pos($("#migration .vorlauf")), cs = parseFloat(getComputedStyle($("#migration .vorlauf")).paddingTop) || 120;

  // Haus 1 im Stadtbild (object-fit: cover, oben ausgerichtet)
  const img = $(".stadt img"), posX = (parseFloat(getComputedStyle(img).objectPosition) || 50) / 100, sc = Math.max(S.w / 1920, S.h / 1080);
  const haus = [S.x + (S.w - 1920 * sc) * posX + STADT.haus[0] * sc, S.y + STADT.haus[1] * sc];
  // Flug (wie linie.js): vom Punkt des Namens unter dem Namen entlang, Kehre, über die Stadt zum Haus, hinunter, Landung über dem Kernsatz
  const p0 = [D.x + D.w / 2, D.y + D.h / 2], yU = Mk.y + Mk.h * 1.07, e = Mk.h, land = [La.x, La.y + La.h * .5];
  const links = Math.max(28, Mk.x - e * .3);
  const flug = [p0, [p0[0] - e * .7, yU - e * .02], [Mk.x + Mk.w * .5, yU + 2], [Mk.x + e * .2, yU], [links, yU + e * .78], [Mk.x + e * .95, yU + e * 1.8],
    [W * .42, S.y + S.h * .62], [W * .68, S.y + S.h * .575], haus, [haus[0] + W * .017, S.y + S.h * .86],
    [W * .8, S.y + S.h + (land[1] - S.y - S.h) * .34], [W * .5, land[1] - (land[1] - S.y - S.h) * .42], [land[0] + Math.min(280, W * .3), land[1] - 18], land];
  const r1 = [[sL, land[1]], [sL, N.gTop]];
  lp[0].setAttribute("d", `M${f(p0[0])},${f(p0[1])}` + kurve(flug.slice(1), p0, [land[0] - 200, land[1]]) + ecken(land, r1, r));
  // Seite 2: aus der Bühne Neue Website rechts hinunter, oben über den Auftakt der Migration nach links, links hinunter zur Bühne
  const a2 = [NWH.weg ? NWH.weg.exitX : exitX, N.gBot], yQ = vor.y + cs * .42, r2 = [[a2[0], yQ], [sL, yQ], [sL, Mg.gTop]];
  lp[1].setAttribute("d", `M${f(a2[0])},${f(a2[1])}` + ecken(a2, r2, r));
  // Seite 3: aus der Bühne Migration hinunter bis ans Ende der Seite
  const a3 = [MGH.weg ? MGH.weg.exitX : exitX, Mg.gBot], yE = Hd - 18;
  lp[2].setAttribute("d", `M${f(a3[0])},${f(a3[1])}L${f(a3[0])},${f(yE)}`);

  // Scrollmarken (wie linie.js): die Spitze steht bei LINIE.hoehe der Fensterhöhe, waagerechte Strecken bekommen eigenen Scrollweg
  const { hoehe, kFlug, kWeg } = LINIE;
  const T1 = abtaster(lp[0]); tab = T1.pts; len1 = T1.L;
  lAuftakt = T1.laengeBei(flug[5]);
  const lHaus = T1.laengeBei(haus); lLande = T1.laengeBei(land);
  const marken = [[0, lAuftakt]];
  const dazu = (mk, l, y, k) => { const v = mk[mk.length - 1]; mk.push([Math.max(y - hoehe * vh, v[0] + (l - v[1]) * k), l]); };
  dazu(marken, lHaus, haus[1], kFlug); dazu(marken, lLande, land[1], kFlug);
  for (const p of r1) dazu(marken, T1.laengeBei(p), p[1], kWeg);
  const s1 = marken[marken.length - 1][0];

  // Bühne Neue Website: Schiene und Bodenlinie, Halt an jedem Gerät, solange sein Text steht
  const WN = NWH.weg, kn = [[s1, 0]], H = NW.halt;
  N.halte.slice(1).forEach((q, i) => { const l = WN.halte[i].l; kn.push([q.a + q.w * H.an, l], [q.a + q.w * H.ab, l]); });
  kn.push([N.gBot - hoehe * vh, WN.len[0]]);
  // Seite 2
  const T2 = abtaster(lp[1]), m2 = [[N.gBot - hoehe * vh, 0]];
  for (const p of r2) dazu(m2, T2.laengeBei(p), p[1], kWeg);
  const s2 = m2[m2.length - 1][0];
  // Bühne Migration: A bis zum Beginn des Ereignisses alt, B zwischen alt und mit, C nach dem Ereignis neu
  const WM = MGH.weg, ev = Mg.ev;
  // Seite 3 (bis ans Ende erreichbar)
  const T3 = abtaster(lp[2]), maxS = Math.max(1, Hd - vh), sC = Mg.gBot - hoehe * vh;
  const m3 = [[sC, 0], [Math.min(maxS, Math.max(sC + 1, yE - hoehe * vh)), T3.L]];

  STR = [
    { el: lp[0], len: len1, kn: marken, eins: true, kugel },
    { el: NWH.pfade[0], len: WN.len[0], kn: steigend(kn), kugel: NWH.kugel, haus: NWH },
    { el: lp[1], len: T2.L, kn: steigend(m2), kugel },
    { el: MGH.pfade[0], len: WM.len[0], kn: steigend([[s2, 0], [ev.alt.an, WM.len[0]]]), kugel: MGH.kugel, innen: true, dock: 0 },
    { el: MGH.pfade[1], len: WM.len[1], kn: steigend([[ev.alt.ru, 0], [ev.mit.an, WM.len[1]]]), kugel: MGH.kugel, innen: true, dock: 1 },
    { el: MGH.pfade[2], len: WM.len[2], kn: steigend([[ev.neu.ru, 0], [sC, WM.len[2]]]), kugel: MGH.kugel },
    { el: lp[2], len: T3.L, kn: m3, kugel }
  ];
  for (const s of STR) if (!s.eins) { s.el.style.strokeDasharray = `${f(s.len + 1)} ${f(s.len + 1)}`; s.el.style.strokeDashoffset = f(s.len + 1); s.ist = -1; }
  lp[0].style.strokeDasharray = `${f(len1)} ${f(len1)}`;
  svg.classList.remove("roh");
  if (!gebaut) { gebaut = true; t0 = performance.now(); introBis = t0 + 1800; }
}

// Ort und Richtung auf Seite 1 bei der Länge l (Tabelle)
const bei = l => {
  const n = tab.length - 1, x = Math.min(n, Math.max(0, l / len1 * n)), i = Math.min(n - 1, Math.floor(x)), u = x - i, a = tab[i], b = tab[i + 1];
  const v = tab[Math.max(0, i - 3)], w = tab[Math.min(n, i + 4)];
  return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, w: Math.atan2(w[1] - v[1], w[0] - v[0]) * 180 / Math.PI };
};
let yL = scrollY;
// zeichnet die Linie für den (weich nachgeführten) Scrollstand; gibt wahr zurück, solange sie noch nachläuft
function zeichneLinie(t) {
  if (!gebaut || V.k) return false;
  const y = scrollY;
  yL += (y - yL) * LINIE.nachlauf; if (Math.abs(y - yL) < .5) yL = y;
  const auftakt = Math.min(1, (t - t0) / 1700), intro = auftakt < 1 && y < 4, weich = 1 - Math.pow(1 - auftakt, 3);
  let punkt = null;
  for (let i = 0; i < STR.length; i++) {
    const s = STR[i];
    let l = kl(zeitVon(yL, s.kn), 0, s.len);
    if (s.eins) {
      if (intro) l = lAuftakt * weich;
      s.el.style.strokeDashoffset = f(len1 - l);
      // Flieger: faltet sich am Punkt des Namens auf, trägt den Punkt bis zur Landung und bleibt dort liegen
      const lf = Math.min(l, lLande), F = bei(lf), gr = Math.min(1, l / 150) * (1 - .12 * Math.min(1, Math.max(0, 1 - (lLande - lf) / 260))), hoch = 16 * Math.min(1, (lLande - lf) / 320);
      flieger.setAttribute("transform", `translate(${f(F.x)},${f(F.y)}) rotate(${f(F.w)}) scale(${f(gr * 100) / 100})`);
      fSchatten.setAttribute("transform", `translate(${f(F.x + hoch * .35)},${f(F.y + hoch)}) rotate(${f(F.w)}) scale(${f(gr * 100) / 100})`);
    } else if (Math.abs(l - s.ist) > .05) { s.ist = l; s.el.style.strokeDashoffset = f(s.len + 1 - l); }
    s.l = l;
    // der Punkt sitzt auf der letzten Strecke, die schon begonnen hat; im Gerät (Ende von A und B, solange die nächste nicht läuft) ist er der Zeiger im Bildschirm
    if (intro ? i === 0 : yL >= s.kn[0][0] || i === 0) punkt = { s, l, i };
  }
  // Knoten an den Geräten
  if (NWH.weg && NWH.weg.halte) { const s = STR[1]; for (const q of NWH.weg.halte) q.el.classList.toggle("an", s.l >= q.l - 1); }
  if (MGH.weg && MGH.weg.docks) MGH.weg.docks.forEach((c, j) => c.classList.toggle("an", STR[3 + j].l >= STR[3 + j].len - .5));
  // Punkt zeichnen (nur einer)
  for (const k of [kugel, NWH.kugel, MGH.kugel]) k.style.display = "none";
  if (punkt) {
    const { s, l } = punkt, drin = s.innen && l >= s.len - .5;
    if (!drin && s.len > 0) {
      const P = s.eins ? bei(l) : s.el.getPointAtLength(l);
      s.kugel.style.display = ""; s.kugel.setAttribute("cx", f(P.x)); s.kugel.setAttribute("cy", f(P.y));
    }
  }
  return intro || yL !== y;
}

// ---------- Texte der Bühnen ----------
function texte() {
  const y = scrollY;
  for (const h of HAEUSER) {
    if (!h.M) continue;
    const H = h.M.halte; let i = 0;
    while (i < H.length - 1 && y >= H[i].e) i++;
    if (i !== h.aktiv) { h.aktiv = i; h.texte.forEach((t, j) => t.classList.toggle("an", j === i)); }
  }
}

// ---------- Bild ----------
let wartet = false, bewegtBis = 0, schmutzig = false;
function zeichne3d(jetzt) {
  if (!B3) return false;
  const vis = []; let aend = false;
  for (const h of HAEUSER) {
    if (!h.szene || !h.M) continue;
    const r = h.buehne.getBoundingClientRect(), sicht = r.bottom > -80 && r.top < ch + 80;
    if (!sicht) { if (h.sicht) { h.szene.verbergen(); h.sicht = false; schmutzig = true; } continue; }
    const z = h === NWH ? zeitVon(scrollY, h.M.bau) : zeitVon(scrollY, h.M.zeit);
    const key = z.toFixed(4) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch;
    if (key !== h.key || jetzt < bewegtBis || !h.sicht) aend = true;
    vis.push({ h, z, r, key });
  }
  if (aend || schmutzig) {
    B3.leeren(); schmutzig = false;
    for (const v of vis) {
      const M = v.h.M;
      v.h.szene.zeichne(v.z, { W: M.BW, H: M.bh, x: v.r.left, y: v.r.top, cw, ch });
      v.h.key = v.key; v.h.sicht = true;
    }
  }
  return vis.length > 0 && jetzt < bewegtBis;
}
function rahmen(t) {
  wartet = false;
  if (!V) return;
  const jetzt = performance.now();
  // 3D laden, wenn ein Abschnitt naht (zusätzlich zum IntersectionObserver: in einem iframe wirkt dessen rootMargin nicht)
  for (const h of HAEUSER) if (!h.laedt && h.M && h.M.gTop - scrollY < 2.2 * V.vh) laden(h);
  texte();
  let weiter = zeichneLinie(t);
  if (zeichne3d(jetzt)) weiter = true;
  if (weiter) ruf();
}
const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(rahmen); } };
addEventListener("scroll", () => { bewegtBis = performance.now() + 600; for (const h of HAEUSER) if (h.szene) h.szene.bewegt(160); ruf(); }, { passive: true });

// ---------- Start, Größenänderung ----------
function alles() {
  messen();
  for (const h of HAEUSER) anpassen(h);
  if (!V.k) bauePfad();
  if (B3) { const w = d.documentElement.clientWidth, hh = innerHeight; if (w !== cw || hh !== ch) { cw = w; ch = hh; B3.groesse(cw, ch, dprFuer(cw, ch)); } }
  for (const h of HAEUSER) { h.key = ""; h.aktiv = -2; }
  bewegtBis = performance.now() + 600;
  ruf();
}
let warten = 0, zuletzt = "";
function neu() {
  clearTimeout(warten);
  warten = setTimeout(() => {
    const k = d.documentElement.clientWidth + "x" + innerHeight + "|" + d.body.scrollHeight;
    if (k === zuletzt) return; zuletzt = k;
    // Wechsel zwischen Breitbild und hochkant: die Szenen sind für ein Format gebaut, dann neu laden
    if (HAEUSER.some(h => h.szene && h.fmt !== (klein.matches ? "n" : "d"))) { location.reload(); return; }
    alles();
  }, 140);
}
addEventListener("resize", neu);
addEventListener("load", () => { zuletzt = ""; neu(); });
if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { zuletzt = ""; neu(); });
if (window.ResizeObserver) new ResizeObserver(neu).observe(d.body);
alles();
// 3D erst laden, wenn ein Abschnitt naht
if ("IntersectionObserver" in window) {
  for (const h of HAEUSER) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); laden(h); } }, { rootMargin: "60% 0px" }); io.observe(h.gang); }
} else HAEUSER.forEach(laden);
