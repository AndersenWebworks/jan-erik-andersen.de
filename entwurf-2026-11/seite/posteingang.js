// Posteingang auf dem Tablett: Inhalt für bildschirm.js (Elementliste in Entwurfs-px). Alle Texte stehen in inhalt/eroeffnung.js (POSTEINGANG), hier nur Layout:
// Umbrüche und Höhen ergeben sich aus der Breite; passt ein Text nicht, meldet inhalt/befund.js einen Befund (Konsole, werkzeug/inhalt-pruefen.mjs), nichts wird still abgeschnitten.
// Format "d" (quer, 600 × 436): links die Liste (Absender, Betreff, Vorschau), rechts der Lesebereich (Betreff, Absender, Text, Antwortkasten).
// Format "n" (hochkant, 250 × 262, kleine Fläche bei gleicher Schrift = große Schrift im Bild, gemessen ≥ 15 px bei 390 × 844): oben eine Leiste, darunter entweder die Liste
// (Absender, Betreff) oder, sobald eine Nachricht offen ist, der Lesebereich; die Leiste zeigt dann die drei Absender als Reiter. Ist Text plus Antwort höher als der Lesebereich,
// scrollt der Lesebereich in der Ereigniszeit sanft so weit, dass der Betreff aus dem Bild läuft (er steht schon in der Liste) und Text und Antwort ganz sichtbar sind.
// Zustand z = { sel: -1|0|1|2 (geöffnet), auf: 0…1 (Betreff und Text einblenden), ant: 0…1 (Antwort einblenden), scroll: 0…1 (Lesebereich hochscrollen, nur n), leiste: 0…1 (n: Liste → Reiter),
//   gelesen: [b,b,b], hover: -1|0|1|2, cur: { x, y, o, klick } }. Fehlen ant, scroll, leiste, gilt der Endzustand (ant 1, scroll 1, leiste 1 sobald geöffnet).
import { breite, umbrechen } from "./bildschirm.js";
import { POSTEINGANG as C } from "./inhalt/eroeffnung.js";
import { befund } from "./inhalt/befund.js";

// hochkant (04.11.2026, Erik: Tablett am Handy „plump“): eigene Gestaltung, Entwurfsfläche so groß wie die Anzeige im Bild (rund 1 Entwurfs-px = 1 Bild-px bei 390 × 844): feinere, leichtere Schrift (Gewicht 400 bis 500),
// schmale Ränder, mehr Luft zwischen den Blöcken; kleinste Schrift 14,8 Entwurfs-px (gemessen ≥ 15 px im Bild)
export const POST = { d: { W: 600, H: 436 }, n: { W: 288, H: 302 } };
const TEXT = "#1a1a18", GRAU = "#66645e", GRAU2 = "#7a7972", LINIE = "#e6e5de", AKZ = "#a83a3a", ROT = "#d40235", WEISS = "#ffffff", PAPIER = "#f7f6f2", HOVER = "#f1f0ea", KASTEN = "#faf9f6";
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });
const hr = (x, y, w, c = LINIE, o) => ({ t: "r", x, y: y + .5, w, h: .5, f: c, ...(o !== undefined ? { o } : {}) });
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const geo = {
  d: { kopf: 48, liste: 236, zeile: 129 },       // Kopfhöhe, Breite der Liste, Höhe einer Zeile
  n: { bar: 36, zeile: 86 }                      // Höhe der Leiste (Kopf bzw. Reiter), Höhe einer Listenzeile
};
const N = () => C.nachrichten.length;

// Betreff einer Listenzeile: höchstens zwei Zeilen; mehr gibt einen Befund, die zweite Zeile endet dann sichtbar mit „…“
function betreffZeilen(s, z, wt, b, wo) {
  const l = umbrechen(s, z, wt, "inter", b);
  if (l.length <= 2) return l;
  befund(wo, `Betreff „${s}“ braucht ${l.length} Zeilen (erlaubt 2)`);
  let z2 = l[1]; while (z2.length > 1 && breite(z2 + "…", z, wt, "inter") > b) z2 = z2.slice(0, -1);
  return [l[0], z2 + "…"];
}
// Anfang des Textes, der in die Breite passt, mit „…“ (die Vorschau ist von Natur aus gekürzt)
function vorschau(satz, z, b) {
  const ws = satz.split(" "); let s = "";
  for (const w of ws) { const t = s ? s + " " + w : w; if (breite(t + "…", z, 400, "inter") > b) break; s = t; }
  return s + "…";
}
function zuBreit(zeilen, z, wt, b, wo, was) {
  for (const s of zeilen) if (breite(s, z, wt, "inter") > b + .5) befund(wo, `${was}: „${s}“ ist breiter als der Platz (${Math.round(b)} px)`);
}

// Maße und Zeilen des Lesebereichs für Nachricht i (Entwurfskoordinaten)
function lese(i, fmt) {
  const m = C.nachrichten[i], d = fmt === "d", P = POST[fmt], g = geo[fmt], wo = `Posteingang ${fmt === "d" ? "quer" : "hochkant"}, Nachricht ${i + 1} (${m.von})`;
  const pad = d ? 28 : 16, lx = d ? g.liste + 1 : 0, b = P.W - lx - 2 * pad, x = lx + pad, py = d ? g.kopf + 1 : g.bar;
  const zB = d ? 20 : 16.5, lhB = d ? 26 : 21, zT = d ? 17 : 14.8, lhT = d ? 27 : 22, zL = d ? 16 : 14.8;
  const L = { m, d, x, b, py, zB, lhB, zT, lhT, zL, wo };
  L.wtB = 500; L.betreff = umbrechen(m.betreff, zB, L.wtB, "inter", b);
  if (L.betreff.length > 2) befund(wo, `Betreff braucht ${L.betreff.length} Zeilen (erlaubt 2)`);
  L.text = umbrechen(m.text, zT, 400, "inter", b);
  L.wtA = d ? 400 : 500; L.einzug = d ? 16 : 15; L.ant = umbrechen(m.antwort, zT, L.wtA, "inter", b - L.einzug - (d ? 8 : 4));
  zuBreit(L.betreff, zB, L.wtB, b, wo, "Betreff"); zuBreit(L.text, zT, 400, b, wo, "Text"); zuBreit(L.ant, zT, L.wtA, b - L.einzug - (d ? 8 : 4), wo, "Antwort");
  L.betrY0 = py + (d ? 44 : 30); const betrYn = L.betrY0 + (L.betreff.length - 1) * lhB;
  if (d) { L.vonY = betrYn + 30; L.hrY = L.vonY + 14; L.textY0 = L.hrY + 34; } else L.textY0 = betrYn + 34;
  const textYn = L.textY0 + (L.text.length - 1) * lhT;
  L.top = textYn + (d ? 30 : 22); L.antY0 = d ? L.top + 36 : L.top + 27;
  const antYn = L.antY0 + (L.ant.length - 1) * lhT; L.ende = antYn + (d ? 20 : 13);
  // Platz: quer muss alles stehen, hochkant darf der Lesebereich bis zum Textanfang scrollen
  const unten = P.H - (d ? 10 : 6), ueber = L.ende - unten;
  L.S = 0;
  if (ueber > 0) {
    if (d) befund(wo, `Betreff, Text und Antwort sind ${Math.ceil(ueber)} px höher als der Lesebereich`);
    else {
      const s0 = L.textY0 - zT * .98 - py - 6;                  // Textanfang an den oberen Rand: der Betreff läuft heraus
      if (s0 < ueber) befund(wo, `Text und Antwort sind auch ohne Betreff ${Math.ceil(ueber - s0)} px höher als der Lesebereich`);
      L.S = Math.max(s0, ueber);
    }
  }
  return L;
}

export function posteingangLayout(z, fmt = "d") {
  const { W, H } = POST[fmt], g = geo[fmt], d = fmt === "d", els = [], n = N();
  const sel = z.sel, ung = z.gelesen.filter(b => !b).length, auf = z.auf !== undefined ? z.auf : 1;
  const ant = z.ant !== undefined ? z.ant : 1, sc = z.scroll !== undefined ? z.scroll : 1, leiste = d ? 0 : z.leiste !== undefined ? z.leiste : (sel >= 0 ? 1 : 0);
  els.push({ t: "r", x: 0, y: 0, w: W, h: H, f: WEISS });
  const zaehler = ung ? `${ung} ${C.neu}` : C.alleGelesen;
  if (d) {
    // Kopf
    els.push(tx(28, 31, 18, 500, TEXT, C.titel, { tr: .01 }));
    els.push(tx(W - 28, 30, 16, 500, ung ? AKZ : GRAU, zaehler, { al: "r" }));
    els.push(hr(0, g.kopf, W));
    // Liste
    const y0 = g.kopf + 1, bw = g.liste - 26 - 14;
    els.push({ t: "r", x: 0, y: y0, w: g.liste, h: H - y0, f: PAPIER });
    C.nachrichten.forEach((m, i) => {
      const y = y0 + i * g.zeile, ungel = !z.gelesen[i], col = ungel ? TEXT : "#4a4a46", aktiv = sel === i, wo = `Posteingang quer, Liste, Nachricht ${i + 1} (${m.von})`;
      if (aktiv) els.push({ t: "r", x: 0, y, w: g.liste, h: g.zeile, f: WEISS });
      else if (z.hover === i) els.push({ t: "r", x: 0, y, w: g.liste, h: g.zeile, f: HOVER });
      if (aktiv) els.push({ t: "r", x: 0, y: y + 10, w: 2, h: g.zeile - 21, f: AKZ });
      if (ungel) els.push({ t: "k", x: 14, y: y + 28, r: 3, f: ROT });
      if (breite(m.von, 17, 600, "inter") > bw) befund(wo, `Absender „${m.von}“ ist breiter als die Liste`);
      els.push(tx(26, y + 33, 17, ungel ? 600 : 500, col, m.von));
      betreffZeilen(m.betreff, 16, 400, bw, wo).forEach((s, k) => els.push(tx(26, y + 58 + k * 19, 16, 400, col, s)));
      els.push(tx(26, y + 106, 16, 400, GRAU2, vorschau(m.text, 16, bw)));
      els.push(hr(0, y + g.zeile - 1, g.liste));
    });
    els.push({ t: "r", x: g.liste, y: y0, w: 1, h: H - y0, f: LINIE });
  } else {
    // Liste (Absender, Betreff), blendet aus, sobald eine Nachricht offen ist
    const y0 = g.bar, bw = W - 18 - 16, oL = 1 - leiste;
    if (oL > 0) C.nachrichten.forEach((m, i) => {
      const y = y0 + i * g.zeile, ungel = !z.gelesen[i], col = ungel ? TEXT : "#4a4a46", wo = `Posteingang hochkant, Liste, Nachricht ${i + 1} (${m.von})`;
      if (z.hover === i) els.push({ t: "r", x: 0, y, w: W, h: g.zeile, f: HOVER, o: oL });
      if (ungel) els.push({ t: "k", x: 9, y: y + 26, r: 2.8, f: ROT, o: oL });
      if (breite(m.von, 14.8, 600, "inter") > bw) befund(wo, `Absender „${m.von}“ ist breiter als die Liste`);
      els.push(tx(18, y + 31, 14.8, ungel ? 600 : 500, col, m.von, { o: oL }));
      betreffZeilen(m.betreff, 14.8, 400, bw, wo).forEach((s, k) => els.push(tx(18, y + 54 + k * 20, 14.8, 400, ungel ? col : GRAU, s, { o: oL })));
      els.push(hr(18, y + g.zeile - 1, W - 36, LINIE, oL));
    });
  }
  // Lesebereich
  if (sel < 0) {
    if (d) els.push(tx((g.liste + 1 + W) / 2, 250, 16, 400, GRAU2, C.keine, { al: "c" }));
  } else if (auf > 0) {
    const L = lese(sel, fmt), oT = d ? auf : ss((auf - .35) / .65), dy = d ? (1 - auf) * 8 : 0, kids = d ? els : [];
    const m = L.m;
    L.betreff.slice(0, 2).forEach((s, k) => kids.push(tx(L.x, L.betrY0 + k * L.lhB + dy, L.zB, L.wtB, TEXT, s, { o: oT, tr: d ? -.005 : 0 })));
    if (d) {
      kids.push(tx(L.x, L.vonY + dy, L.zL, 400, GRAU, `${C.von}: ${m.von}`, { o: oT }));
      kids.push(hr(L.x, L.hrY + dy, L.b, LINIE, oT));
    }
    L.text.forEach((s, k) => kids.push(tx(L.x, L.textY0 + k * L.lhT + dy, L.zT, 400, TEXT, s, { o: oT })));
    if (ant > 0) {
      const bh = L.ende - L.top, oA = ant, ya = (1 - ant) * 6;
      // dezenter Kasten: hauchdünne Kontur, kaum getönt, ein feiner Akzentstrich links (hochkant wie bisher in Akzentfarbe geschrieben, quer in Textfarbe)
      kids.push({ t: "r", x: L.x, y: L.top + ya, w: L.b, h: bh, f: d ? KASTEN : KASTEN, s: LINIE, sw: 1, r: d ? 6 : 5, o: oA });
      kids.push({ t: "r", x: L.x, y: L.top + ya + (d ? 9 : 8), w: 2, h: bh - (d ? 18 : 16), f: AKZ, o: oA });
      L.ant.forEach((s, k) => kids.push(tx(L.x + L.einzug, L.antY0 + k * L.lhT + ya, L.zT, L.wtA, d ? TEXT : AKZ, s, { o: oA })));
    }
    if (!d) els.push({ t: "g", x: 0, y: L.py, w: W, h: H - L.py, dy: L.S * ss(sc), kids });
  }
  // Leiste (hochkant): Kopf oder Reiter; quer: nur der Kopf oben (schon gezeichnet)
  if (!d) {
    els.push({ t: "r", x: 0, y: 0, w: W, h: g.bar, f: WEISS });
    els.push(hr(0, g.bar - 1, W));
    if (leiste < 1) {
      els.push(tx(18, 23.5, 15, 500, TEXT, C.titel, { o: 1 - leiste, tr: .01 }));
      els.push(tx(W - 18, 23.5, 14.8, 500, ung ? AKZ : GRAU, zaehler, { al: "r", o: 1 - leiste }));
    }
    if (leiste > 0) reiter(n, z, els, leiste, sel);
  }
  if (z.cur && z.cur.o > 0) els.push({ t: "cur", x: z.cur.x, y: z.cur.y, o: z.cur.o, klick: z.cur.klick || 0 });
  return els;
}

// Reiter (hochkant): die Absender in einer Zeile, der geöffnete mit Strich in Akzentfarbe; Mitten der Reiter = Ziele des Zeigers
function reiterMasse() {
  const { W } = POST.n, g = geo.n, z = 14.8, ws = C.nachrichten.map(m => breite(m.von, z, 600, "inter")), sum = ws.reduce((a, b) => a + b, 0), rand = 6;
  const pad = (W - 2 * rand - sum) / (2 * ws.length);
  if (pad < 4) befund("Posteingang hochkant, Reiter", `die Absender ${C.nachrichten.map(m => `„${m.von}“`).join(", ")} passen nicht nebeneinander in die Leiste`);
  let x = rand; const r = ws.map((w, i) => { const q = { x: x + pad, w, x0: x, x1: x + w + 2 * pad, mitte: x + pad + w / 2 }; x += w + 2 * pad; return q; });
  return { r, z, h: g.bar };
}
function reiter(n, z, els, o, sel) {
  const M = reiterMasse();
  M.r.forEach((q, i) => {
    const ungel = !z.gelesen[i], aktiv = sel === i;
    els.push(tx(q.x, 23.5, M.z, aktiv ? 600 : 500, aktiv || ungel ? TEXT : GRAU, C.nachrichten[i].von, { o }));
    if (aktiv) els.push({ t: "r", x: q.x0 + 4, y: M.h - 2.5, w: q.x1 - q.x0 - 8, h: 2, f: AKZ, o });
  });
}

// Ziele für Mauszeiger und Kamera (Spitze des Zeigers): zeile = je Listenzeile die freie Stelle rechts neben dem Absender auf dessen Zeile (Review B19/B47, 10.11.2026: in der Zeilenmitte verdeckte der
// Zeiger Betreff und Vorschau, etwa das „g“ in „gesucht“; neben dem kurzen Absender steht kein Wort, und der Zeiger reicht nach unten nicht bis an die Versalhöhe des Betreffs), reiter = hochkant rechts
// neben dem Absender im Reiter (vorher auf dem Wort), quer gleich der Zeile; rand = Punkte am Rand der Anzeige
export function posteingangZiele(fmt = "d") {
  const { W, H } = POST[fmt], g = geo[fmt], d = fmt === "d", y0 = (d ? g.kopf : g.bar) + 1;
  const zeile = C.nachrichten.map((m, i) => ({ x: (d ? 26 : 18) + breite(m.von, d ? 17 : 14.8, 600, "inter") + (d ? 14 : 12), y: y0 + i * g.zeile + (d ? 19 : 16) }));
  const reiterZ = d ? zeile : reiterMasse().r.map(q => ({ x: q.x + q.w + 4, y: 11 }));
  return {
    zeile, reiter: reiterZ,
    rand: (seite, a) => seite === "unten" ? { x: a * W, y: H } : seite === "links" ? { x: 0, y: a * H } : { x: W, y: a * H }
  };
}

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs): rechnet den Lesebereich jeder Nachricht in diesem Format durch (löst die Befunde aus)
export function posteingangPruefen(fmt) {
  C.nachrichten.forEach((_, i) => { lese(i, fmt); });
  const gelesen = [false, false, false];
  posteingangLayout({ sel: -1, auf: 0, gelesen, hover: -1 }, fmt);
  C.nachrichten.forEach((_, i) => posteingangLayout({ sel: i, auf: 1, gelesen: [true, true, true], hover: -1 }, fmt));
  if (fmt === "n") reiterMasse();
}
