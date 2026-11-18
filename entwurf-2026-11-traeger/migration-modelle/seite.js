// Steuerung der Seite „Modernisierung und Migration“ (Beispiel mit echten Modellen). Keine Bibliothek, kein Build.
// Vier Aufgaben:
//  1. Scrollstand → Zeit der Haltepunkte (ablauf.js) → 3D-Bühne zeichnen (szene.js). three.js, Bilder und die Modelle werden erst geladen, wenn der Abschnitt naht (IntersectionObserver);
//     gezeichnet wird nur, solange die Bühne im Bild ist und sich etwas ändert (Scrollen, danach noch 0,5 s für die HTML-Flächen der Bildschirme).
//  2. Rote Linie der Seite (Punkt des Namens → Flieger → Schiene neben der Textspalte bis zur Bühne), gerechnet aus der Lage der Elemente wie in entwurf-2026-11-einfach/linie.js.
//  3. Rote Linie in der Bühne (an den Geräten andocken): drei Stücke aus szene.js weg(), gezeichnet nach dem Scrollstand; zwischen den Stücken ist der Punkt im Gerät.
//  4. Texte der Halte blenden ein, sobald ihr Abschnitt ins Bild kommt.
// Maße und Scrollweg: lage.js (BUEHNE, EREIGNIS, ANKUNFT) und die Höhen --weg der Halte in index.html.
import { HZ, zeitVon } from "./ablauf.js";
import { BUEHNE, EREIGNIS, ANKUNFT } from "./lage.js";

const d = document, $ = (s, r = d) => r.querySelector(s);
const klein = matchMedia("(max-width: 820px)");
const gang = $(".gang"), buehne = $(".buehne"), cv = $(".buehne canvas"), schritte = $(".schritte"), halte = [...d.querySelectorAll(".halt")];
const svg = $(".faden"), linie = $(".linie"), kugel = $(".kugel"), flieger = $(".flieger"), fSchatten = $(".fl-schatten");
const bsvg = $(".b-faden"), pa = $(".b-a"), pb = $(".b-b"), pc = $(".b-c"), dock1 = $(".b-d1"), dock2 = $(".b-d2"), kugelB = $(".b-kugel");
const f = n => Math.round(n * 10) / 10, kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pos = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
d.documentElement.classList.add("js");

let szene = null, laedt = false, sichtbarBuehne = false, gezeichnet = "", bewegtBis = 0, wartet = false;
let M = null;                                   // Maße und Scrollmarken (messen)
let L2 = null;                                  // Stücke der Linie in der Bühne (la, lb, lc)

// ---------- Messen: Scrollmarken der Ereignisse, Ausschnitt der Bühne ----------
function messen() {
  const vh = innerHeight, W = buehne.clientWidth, H = buehne.clientHeight, gTop = pos(gang).y, gBot = gTop + gang.offsetHeight;
  const sr = schritte.getBoundingClientRect().right, k = klein.matches;
  const ev = {};
  for (const h of halte) { const p = pos(h), n = h.dataset.halt; ev[n] = { an: p.y - EREIGNIS.vor * vh, ru: p.y + h.offsetHeight - EREIGNIS.nach * vh, top: p.y }; }
  // Stützstellen Scrollstand → szT: Anrücken der Bühne (Bastelspur, satz), danach die drei Ereignisse; aufsteigend halten
  const st = n => HZ.stops.find(s => s.name === n), pts = [[gTop - ANKUNFT.von * vh, st("satz").an], [gTop - ANKUNFT.bis * vh, st("satz").ru]];
  for (const n of ["alt", "mit", "neu"]) pts.push([ev[n].an, st(n).an], [ev[n].ru, st(n).ru]);
  for (let i = 1; i < pts.length; i++) if (pts[i][0] <= pts[i - 1][0]) pts[i][0] = pts[i - 1][0] + 1;
  const entlastet = gBot - vh;                  // ab hier steht die Bühne nicht mehr
  M = {
    W, H, vh, gTop, gBot, zeit: pts, ev,
    altAn: ev.alt.an, altAus: ev.alt.ru, mitAn: ev.mit.an, neuAus: ev.neu.ru, ende: Math.max(ev.neu.ru + 60, entlastet - 8),
    start: M ? M.start : gTop - .56 * vh,
    // Ausschnitt der Geräte in der Bühne (Pixel) und Schiene der Linie zwischen Textspalte und Geräten
    region: k ? { x0: BUEHNE.handy.rand, x1: W - BUEHNE.handy.rand, y0: H * BUEHNE.handy.oben, y1: H * (1 - BUEHNE.handy.unten) }
              : { x0: sr + BUEHNE.spalte, x1: W - BUEHNE.rechts, y0: H * BUEHNE.oben, y1: H * (1 - BUEHNE.unten) },
    railX: sr + BUEHNE.spalte / 2, textRechts: sr
  };
  buehne.style.setProperty("--maske-l", (k ? 0 : sr + 6) + "px");
}

// ---------- 3D laden, einrichten ----------
const dprFuer = (W, H) => { let p = Math.min(devicePixelRatio || 1, 1.75); while (p > 1 && W * H * p * p > 4.2e6) p -= .25; return Math.max(1, p); };
const leer = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 300));
async function laden() {
  if (laedt) return; laedt = true;
  try {
    // erst die Seite fertig und der Hauptstrang frei: der Aufbau der Modelle blockiert sonst den Auftakt der Linie
    if (d.readyState !== "complete") await new Promise(r => addEventListener("load", r, { once: true }));
    await leer();
    const mod = await import("./szene.js");
    szene = await mod.start({ canvas: cv, narrow: klein.matches, dpr: dprFuer(buehne.clientWidth, buehne.clientHeight) });
    anpassen();
    gezeichnet = ""; sichtbarBuehne = false; ruf();
  } catch (e) { console.error("[migration-modelle] 3D nicht gestartet:", e); d.documentElement.classList.add("kein3d"); }
}
function anpassen() {
  if (!szene || !M) return;
  const { W, H } = M;
  szene.groesse(W, H, dprFuer(W, H));
  szene.passen(M.region);
  bsvg.setAttribute("width", W); bsvg.setAttribute("height", H);
  L2 = null;
  if (!klein.matches) {
    const w = szene.weg(M.railX);
    pa.setAttribute("d", w.A); pb.setAttribute("d", w.B); pc.setAttribute("d", w.C);
    L2 = { la: pa.getTotalLength(), lb: pb.getTotalLength(), lc: pc.getTotalLength() };
    for (const [p, l] of [[pa, L2.la], [pb, L2.lb], [pc, L2.lc]]) { p.style.strokeDasharray = `${f(l)} ${f(l)}`; p.style.strokeDashoffset = f(l); }
    for (const [c, q] of [[dock1, w.docks.alt], [dock2, w.docks.mit]]) { c.setAttribute("cx", f(q[0])); c.setAttribute("cy", f(q[1])); }
    bsvg.classList.add("bereit");
  }
  gezeichnet = "";
}

// ---------- Rote Linie der Seite (aus linie.js der einfachen Fassung) ----------
const NS = "http://www.w3.org/2000/svg";
let pts = [], len = 0, marken = [], lLande = 0, lAuftakt = 0, ist = 0, auftakt = 0, t0 = 0, gebaut = false, seitenEnde = 0;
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
function bauePfad() {
  if (klein.matches) { svg.style.display = "none"; return; }
  svg.style.display = "";
  const W = d.documentElement.clientWidth, H = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight), vh = innerHeight;
  svg.setAttribute("width", W); svg.setAttribute("height", H); svg.style.height = H + "px";
  const Mk = pos($(".marke")), D = pos($(".punkt")), La = pos($(".lande")), S = pos($(".saetze")), gTop = pos(gang).y;
  const p0 = [D.x + D.w / 2, D.y + D.h / 2], e = Mk.h, yU = Mk.y + Mk.h * 1.07, land = [La.x, La.y + La.h * .5], links = Math.max(28, Mk.x - e * .3);
  const yK = yU + e * .5, kehre = [links, yK], yM = Math.max(yK + 14, (yK + land[1]) / 2);
  // Flug: vom Punkt des Namens unter dem Namen entlang, Kehre, zum Landeplatz neben der Überschrift
  const flug = [p0, [p0[0] - e * .7, yU - e * .02], [Mk.x + Mk.w * .5, yU + 2], [Mk.x + e * .2, yU], kehre, [(links + land[0]) / 2, yM], land];
  let weg = `M${f(p0[0])},${f(p0[1])}` + kurve(flug.slice(1), p0, [land[0] - 60, land[1] + 20]);
  // danach rechtwinklig: linke Schiene neben der Überschrift hinunter, unter den Sätzen nach rechts, die Schiene zwischen Text und Geräten hinunter bis zur Bühne
  const sL = land[0] - Math.min(40, land[0] * .5), ySatz = S.y + S.h + Math.min(60, vh * .07), rx = M.railX, r = 28;
  weg += ecken(land, [[sL, land[1]], [sL, ySatz], [rx, ySatz], [rx, gTop]], r);
  linie.setAttribute("d", weg);
  len = linie.getTotalLength(); linie.style.strokeDasharray = `${len} ${len}`;
  const n = Math.ceil(len / 4); pts = new Array(n + 1);
  for (let i = 0; i <= n; i++) { const q = linie.getPointAtLength(len * i / n); pts[i] = [q.x, q.y]; }
  let ab = 0;
  const laengeBei = p => { let best = ab, bd = Infinity; for (let i = ab; i <= n; i++) { const dd = (pts[i][0] - p[0]) ** 2 + (pts[i][1] - p[1]) ** 2; if (dd < bd) { bd = dd; best = i; } } ab = best; return len * best / n; };
  lAuftakt = laengeBei(kehre); lLande = laengeBei(land);
  // Scrollstand je Marke: die Spitze steht bei gut der halben Fensterhöhe, waagerechte Strecken bekommen eigenen Scrollweg
  const hoehe = .56, kFlug = .2, kWeg = .28;
  marken = [{ s: 0, l: lAuftakt }];
  const dazu = (l, y, k) => { const v = marken[marken.length - 1]; marken.push({ s: Math.max(y - hoehe * vh, v.s + (l - v.l) * k), l }); };
  dazu(lLande, land[1], kFlug);
  for (const p of [[sL, land[1]], [sL, ySatz], [rx, ySatz], [rx, gTop]]) dazu(laengeBei(p), p[1], kWeg);
  seitenEnde = marken[marken.length - 1].s;
  M.start = seitenEnde;
  kugel.setAttribute("r", 7);
  svg.classList.remove("roh");
  if (!gebaut) { gebaut = true; t0 = performance.now(); }
  ist = Math.min(ist, len);
}
const zielLaenge = y => {
  let i = 0; while (i < marken.length - 2 && marken[i + 1].s <= y) i++;
  const a = marken[i], b = marken[i + 1], u = kl((y - a.s) / Math.max(1, b.s - a.s));
  return a.l + (b.l - a.l) * u;
};
const bei = l => {
  const n = pts.length - 1, x = Math.min(n, Math.max(0, l / len * n)), i = Math.min(n - 1, Math.floor(x)), u = x - i, a = pts[i], b = pts[i + 1];
  const v = pts[Math.max(0, i - 3)], w = pts[Math.min(n, i + 4)];
  return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, w: Math.atan2(w[1] - v[1], w[0] - v[0]) * 180 / Math.PI };
};
// gibt wahr zurück, solange die Linie noch nachläuft
function zeichnePfad(t, y) {
  if (!gebaut || klein.matches) return false;
  auftakt = Math.min(1, (t - t0) / 1700);
  const weich = 1 - Math.pow(1 - auftakt, 3), intro = auftakt < 1 && y < 4;
  const soll = Math.max(zielLaenge(y), 0) * (intro ? weich : 1);
  ist += (soll - ist) * (intro ? 1 : .13);
  if (Math.abs(soll - ist) < .4) ist = soll;
  const P = bei(ist);
  linie.style.strokeDashoffset = f(len - ist);
  // ab dem Ende der Seitenlinie übernimmt die Linie der Bühne den Punkt
  const uebergeben = y >= seitenEnde - 2 && ist >= len - .5;
  kugel.style.display = uebergeben ? "none" : "";
  kugel.setAttribute("cx", f(P.x)); kugel.setAttribute("cy", f(P.y));
  // Flieger: faltet sich am Punkt des Namens auf, trägt den Punkt bis zum Landeplatz und bleibt dort liegen
  const lf = Math.min(ist, lLande), F = bei(lf), gr = Math.min(1, ist / 150) * (1 - .12 * Math.min(1, Math.max(0, 1 - (lLande - lf) / 260)));
  const hoch = 16 * Math.min(1, (lLande - lf) / 320);
  flieger.setAttribute("transform", `translate(${f(F.x)},${f(F.y)}) rotate(${f(F.w)}) scale(${f(gr * 100) / 100})`);
  fSchatten.setAttribute("transform", `translate(${f(F.x + hoch * .35)},${f(F.y + hoch)}) rotate(${f(F.w)}) scale(${f(gr * 100) / 100})`);
  return auftakt < 1 || ist !== soll;
}

// ---------- Rote Linie in der Bühne ----------
function zeichneBuehnenLinie(y) {
  if (!L2 || !M) return;
  const u = (a, b) => kl((y - a) / Math.max(1, b - a));
  const ua = u(M.start, M.altAn), ub = u(M.altAus, M.mitAn), uc = u(M.neuAus, M.ende);
  pa.style.strokeDashoffset = f(L2.la * (1 - ua)); pb.style.strokeDashoffset = f(L2.lb * (1 - ub)); pc.style.strokeDashoffset = f(L2.lc * (1 - uc));
  // Punkt: auf dem Stück, das gerade läuft; im Gerät (Röhrenmonitor im Ereignis alt, Flachbildschirm von mit bis neu) ist er der Zeiger im Bildschirm
  let P = null;
  if (y >= M.start - 2) {
    if (y < M.altAn) P = pa.getPointAtLength(L2.la * ua);
    else if (y >= M.altAus && y < M.mitAn) P = pb.getPointAtLength(L2.lb * ub);
    else if (y >= M.neuAus) P = pc.getPointAtLength(L2.lc * uc);
  }
  kugelB.style.display = P ? "" : "none";
  if (P) { kugelB.setAttribute("cx", f(P.x)); kugelB.setAttribute("cy", f(P.y)); }
  dock1.classList.toggle("an", ua >= 1); dock2.classList.toggle("an", ub >= 1);
}

// ---------- Bild ----------
function rahmen(t) {
  wartet = false;
  const y = scrollY, jetzt = performance.now();
  for (const h of halte) h.classList.toggle("an", h.getBoundingClientRect().top < innerHeight * .8);
  let weiter = zeichnePfad(t, y);
  if (szene && M) {
    const r = gang.getBoundingClientRect(), sicht = r.bottom > -80 && r.top < innerHeight + 80;
    if (sicht) {
      const szT = zeitVon(y, M.zeit), key = szT.toFixed(3);
      if (key !== gezeichnet || jetzt < bewegtBis || !sichtbarBuehne) { szene.zeichne(szT); gezeichnet = key; }
      zeichneBuehnenLinie(y);
      sichtbarBuehne = true;
    } else if (sichtbarBuehne) { szene.verbergen(); sichtbarBuehne = false; }
    if (sicht && jetzt < bewegtBis) weiter = true;
  }
  if (weiter) ruf();
}
const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(rahmen); } };
addEventListener("scroll", () => { bewegtBis = performance.now() + 500; if (szene) szene.bewegt(160); ruf(); }, { passive: true });

// ---------- Start, Größenänderung ----------
let warten = 0;
function neu() { clearTimeout(warten); warten = setTimeout(start, 120); }
function start() { messen(); bauePfad(); anpassen(); ruf(); }
addEventListener("resize", neu);
addEventListener("load", start);
if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { if (d.readyState === "complete") start(); });
if (window.ResizeObserver) new ResizeObserver(neu).observe(d.body);
// 3D erst laden, wenn der Abschnitt naht: eine Fensterhöhe vorher
if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); laden(); } }, { rootMargin: "100% 0px" }); io.observe(gang); }
else laden();
