// Stellgrößen und Maße der Raumfassung der Szene shops (Beleg Gerwing; 12.11.2026, Muster: neuewebsite-raum-masse.js). Szene: shops-raum.js, Rezept: werkzeug/haltepunkte/shops-raum.mjs.
// Reine Daten und Rechnung ohne three.js und ohne Browser: Szene, Rezept (Kamera) und stationen.js (Insel) rechnen dieselben Zahlen.
//
// So ändern: eine Zahl in P (unten) ändern, dann `node werkzeug/haltepunkte-bauen.mjs shops --rezept werkzeug/haltepunkte/shops-raum.mjs --aus haltepunkte/shops-raum.js --ohne-register` im Seitenordner,
// Seite neu laden. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0.
//
// Halt wand = Plakat „Fläche“ im Raum: Kennzeile klein, „Pflaster nach“ hauchdünn, „Fläche“ haushoch und sehr fett (steht auf dem Boden, Ankerzeile), die rote Linie darunter ist der Weg des Punktes,
// der Leistungssatz als freie Fläche links unten, „bestellen“ rechts unter dem Ende der Linie, wo der Punkt am Halt steht. Jedes Teil steht in eigener Tiefe (Rechnung wie im Muster: plakatBauen).
// Halte laptop, palette, hallen = Posten des Lieferscheins im Raum: je Halt ein stehendes Zahlenpaar in der Schrift des Plakats (Eingabe hauchdünn über Ergebnis sehr fett, darunter die kleine Zeile
// des Lieferscheins mit dem Vermerk „Beispiel“), davor der Satz; am Halt laptop links daneben Laptop und Handy mit dem echten Shop, am Halt palette ein Papierstapel auf einer Palette.
import { SPEC, SCHIRM, druckH } from "./neuewebsite-schirme.js";
import { TEXTE } from "./inhalt/shops-raum.js";

// ---------- Stellgrößen ----------
// el: Kamerahöhe in Grad (Halt wand / Halte der Posten). kamera: Bildanteil der Höhe, größte Breite, Versatz (Rezept, rahmen.mjs), nur für die Halte der Posten.
// plakat: tiefe Abstand der Haltekamera zur Ankerfläche („Fläche“), tiefen Tiefe der freien Flächen als Anteil an tiefe (null = steht auf dem Boden), gruppeNach freier Abstand Plakat → erste Gruppe, einRand Eingang links neben dem Bildrand.
// g: layout "neben" (Gerät links, Schrift rechts) | "vor" (Gerät hinten, Schrift davor), notizE / satzE Schrifthöhen, je Posten (laptop, palette, hallen): titelE Schrifthöhe des Zahlenpaars, satzBreite Breite der Textspalte, satzZeilen Höchstzahl der Zeilen
//   (hallen hat kein Gerät: Spalte breiter und Paar größer, sonst rückt die Kamera so nah, dass der Satz doppelt so groß steht wie an den anderen Halten), spalt Gerät → Schrift, punkt Abstand Punkt → Satz, gruppe Abstand der Gruppen, geraet Maßstab der Geräte.
export const P = {
  d: {
    el: { wand: 28, geraet: 24 }, kamera: { anteil: .8, maxBreite: .86, versatz: [0, .12] },
    plakat: { tiefe: 22, versatz: 0, tiefen: { kenn: null, pflaster: null, flaeche: null, bestellen: null, satz: .45 }, gruppeNach: 7.5, einRand: 1.2 },
    g: { layout: "neben", titelE: [.66, .66, .9], notizE: .2, satzE: .21, satzBreite: [6, 6, 10], satzZeilen: [4, 3, 4], spalt: .8, punkt: 1.1, gruppe: 5, geraet: { laptop: 1, handy: 1 } }
  },
  n: {
    el: { wand: 30, geraet: 28 }, kamera: { anteil: .8, maxBreite: .9, versatz: [0, .1] },
    plakat: { tiefe: 18, versatz: 0, tiefen: { kenn: null, pflaster: null, flaeche: null, bestellen: null, satz: .6 }, gruppeNach: 3, einRand: 1.2 },
    g: { layout: "vor", titelE: [.46, .46, .6], notizE: .18, satzE: .2, satzBreite: [3.8, 3.8, 3.8], satzZeilen: [6, 4, 7], spalt: 0, punkt: 1, gruppe: 1.2, geraet: { laptop: .78, handy: .95 } }
  }
};
export const FOV = { d: 32, n: 44 };
// Bezugsfenster des Plakats (Halt wand) in CSS-px: Breitbild 1440 × 900 (das Prüfformat; der alte Stand schnitt dort die Überschrift an), hochkant ein Handy. In breiteren Fenstern steht das Plakat mit mehr Rand.
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };
// Freie Höhe: oben Kopfleiste (72 px), unten der ruhige Rand (.rand, 150 bis 210 px). fMax: das Plakat füllt höchstens zwei Drittel der Bildbreite (Muster).
export const FREI = { d: { oben: 68, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
export const SPALT = .35;          // Zuschlag zur Tiefenstaffel (Einheiten)
export const PERSP = 4;            // Grad, die für die Staffel von der Kamerahöhe abgezogen werden
export const BASIS = .2;           // Grundlinie über dem Boden in Schrifthöhen
// Zahlenpaar an den Posten: obere Zeile hauchdünn (Eingabe), untere sehr fett (Ergebnis), darunter die Notiz; lh Abstand der Grundlinien in Schrifthöhen; Gewichte
export const TITEL = { lh: 1.08, fett: 900, duenn: { d: 100, n: 200 }, notiz: 300, satz: 300 };
export const ZUGANG = 9;
export const AUSGANG_RAND = 1.5;
const SLH = 1.55;                  // Zeilenabstand von typo("text") (raumtext.js)
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)

// ---------- Posten (Halte laptop, palette, hallen): Zeilen aus dem Lieferschein (inhalt/shops.js, Werte sind Beispiele) ----------
// titel: [Eingabe (dünn), Ergebnis (fett)], notiz: kleine Zeile darunter (Bezeichnung bzw. Anmerkung des Lieferscheins mit dem Hinweis „Beispiel“), satz: Text des Halts, geraet: Papiergeräte des Halts
const LS = TEXTE.lieferschein, Z = LS.zeilen, BSP = " · " + LS.hinweis;
export const POSTEN = [
  { id: "laptop", titel: [Z[0].v, Z[1].v], notiz: Z[1].n + BSP, satz: TEXTE.laptop, geraet: ["laptop", "handy"] },
  { id: "palette", titel: [Z[2].v, Z[3].v], notiz: Z[3].l + BSP, satz: TEXTE.palette, geraet: ["stapel"] },
  { id: "hallen", titel: [Z[4].l, Z[5].l], notiz: null, satz: TEXTE.hallen, geraet: [] }
];
export const NAMEN = POSTEN.map(p => p.id);
export const ORD = ["eingang", "wand", ...NAMEN, "ausgang"];
// Bauplan (Bauzustand b) wie im Muster: Fahrt zum Halt wand baut bis FAHRT_BAU.wand (Kennzeile, „Pflaster nach“, „Fläche“ stehen auf; Geräte und Stapel entstehen früh), das Ereignis blendet Satz und „bestellen“ ein.
// Halt eines Postens: die Fahrt dorthin stellt das Zahlenpaar auf (FAHRT_BAU.geraet), das Ereignis blendet Notiz und Satz ein.
export const BAU = { eingang: 0, wand: .3, laptop: .5, palette: .7, hallen: .9, ausgang: .9 };
export const FAHRT_BAU = { wand: .22, geraet: .12 };
export const EREIGNIS_SEK = { wand: 2.0, geraet: 1.2 };
export const FAHRT_SEK = [3.2, 3, 2.6, 2.6, 2];
export const GERAET_FRUEH = { ab: .03, schritt: .03 };
// Fenster in b: Teile des Plakats mit satz < 0 (Kopf) stehen in der Fahrt auf, die übrigen (Satz 0: Leistungssatz, Satz 1: „bestellen“) blenden im Ereignis nacheinander ein
export function fensterWand() {
  const b0 = FAHRT_BAU.wand, n = 2, s = (BAU.wand - b0) / n;
  return { titel: { t0: .03, d: .1 }, saetze: Array.from({ length: n }, (_, k) => ({ on: b0 + s * k + .003, fade: s * .8 })) };
}
export function fensterGeraet(i) {
  const p = BAU[ORD[1 + i]], b1 = p + FAHRT_BAU.geraet, e = BAU[NAMEN[i]] - b1, g = GERAET_FRUEH.ab + GERAET_FRUEH.schritt * i;
  return { p, geruest: [g, g + .035], geraet: [g + .025, g + .075], titel: { t0: p + .03, d: .06 }, foto: [g + .07, g + .105], notiz: { on: b1 + e * .08, fade: e * .4 }, satz: { on: b1 + e * .3, fade: e * .5 } };
}

// ---------- Plakat „Fläche“ (Maße in Prozent der Plakatbreite; Felder wie PLAKAT im Muster: x linke Kante, y Grundlinie(n), s Schriftgröße, wt Gewicht, lh, em breiteste Zeile in em (Inter, opsz 32, ohne Kerning), ebene, satz, stehend, hi) ----------
// satz: −1 Kopf (steht in der Fahrt auf), 0 Leistungssatz (Ereignis, zuerst), 1 „bestellen“ (Ereignis, danach). wortlaut: Kopf = Kennzeile + Überschrift, Satz 0 = Text der Wand.
export const PLAKAT = {
  d: {
    h: 100 * 9 / 16, inhalt: { y0: 6.1, y1: 57.1 }, anker: 38.6, linie: { y: 40.8, x0: 6, x1: 94 },
    ebenen: { kenn: { boden: 7.4 }, pflaster: { boden: 15.8 }, flaeche: { boden: 38.6 }, bestellen: { boden: 48.9 }, satz: {} },
    teile: [
      { id: "kenn", ebene: "kenn", satz: -1, stufe: 0, stehend: true, zeilen: ["Gerwing · Onlineshop · seit 2023"], em: 13.742, x: 6.0, y: [7.4], s: 1.75, wt: 300, track: .04, hi: 2 },
      { id: "pflaster", ebene: "pflaster", satz: -1, stufe: 1, stehend: true, zeilen: ["Pflaster nach"], em: 5.131, x: 5.8, y: [15.8], s: 5.2, wt: 100, hi: 2 },
      { id: "flaeche", ebene: "flaeche", satz: -1, stufe: 2, stehend: true, zeilen: ["Fläche"], em: 3.251, x: 6.0, y: [38.6], s: 24.5, wt: 900, hi: 5 },
      { id: "bestellen", ebene: "bestellen", satz: 1, stehend: true, zeilen: ["bestellen"], em: 3.586, x: 75.3, y: [48.9], s: 5.2, wt: 100, hi: 2 },
      { id: "satz", ebene: "satz", satz: 0, stehend: false, zeilen: ["Ein Shop soll so verkaufen, wie Ihre", "Kunden einkaufen. Für Gerwing habe ich", "2023 einen gebaut, in dem man Pflastersteine,", "Terrassenplatten und Mauersteine nach", "Fläche bestellt, so wie man sie braucht."], em: 19.085, x: 6.0, y: [45.0, 47.9, 50.8, 53.7, 56.6], s: 2.0, wt: 200, lh: 2.9 / 2.0, hi: 2 }
    ]
  },
  n: {
    h: 100 * 16 / 9, inhalt: { y0: 8.8, y1: 108.8 }, anker: 52, linie: { y: 55.2, x0: 8, x1: 80 },
    ebenen: { kenn: { boden: 12 }, pflaster: { boden: 26 }, flaeche: { boden: 52 }, bestellen: { boden: 66 }, satz: {} },
    teile: [
      { id: "kenn", ebene: "kenn", satz: -1, stufe: 0, stehend: true, zeilen: ["Gerwing · Onlineshop · seit 2023"], em: 13.742, x: 8.0, y: [12], s: 4.2, wt: 300, track: .04, hi: 2 },
      { id: "pflaster", ebene: "pflaster", satz: -1, stufe: 1, stehend: true, zeilen: ["Pflaster nach"], em: 5.131, x: 7.6, y: [26], s: 9.0, wt: 100, hi: 2 },
      { id: "flaeche", ebene: "flaeche", satz: -1, stufe: 2, stehend: true, zeilen: ["Fläche"], em: 3.251, x: 7.6, y: [52], s: 26.5, wt: 900, hi: 5 },
      { id: "bestellen", ebene: "bestellen", satz: 1, stehend: true, zeilen: ["bestellen"], em: 3.586, x: 7.6, y: [66], s: 9.0, wt: 100, hi: 2 },
      { id: "satz", ebene: "satz", satz: 0, stehend: false, zeilen: ["Ein Shop soll so verkaufen, wie Ihre Kunden", "einkaufen. Für Gerwing habe ich 2023 einen", "gebaut, in dem man Pflastersteine,", "Terrassenplatten und Mauersteine nach", "Fläche bestellt, so wie man sie braucht."], em: 18.212, x: 8.0, y: [80, 86.9, 93.8, 100.7, 107.6], s: 4.6, wt: 200, lh: 6.9 / 4.6, hi: 2 }
    ]
  }
};
const FUSS = .02;
const RAD = Math.PI / 180;

// ---------- Plakat im Raum (Rechnung wie im Muster, siehe dort) ----------
export function plakatFit(f) {
  const Fe = FENSTER[f], Fr = FREI[f], PL = PLAKAT[f], Aw = Fe.w / Fe.h;
  const C = PL.inhalt.y1 - PL.inhalt.y0, frei = Fe.h - Fr.oben - Fr.unten;
  const breite = Math.min(Fr.fMax || 1, Math.max(Fr.fMin, Math.min(1, frei / (C / 100 * Fe.w)))), A = Aw * breite;
  const cpx = C / 100 * breite * Fe.w, obenPx = Fr.oben + Math.max(0, (frei - cpx) / 2);
  const vMitte = 1 - 2 * (obenPx + cpx / 2) / Fe.h;
  return { breite, A, versatz: vMitte + ((PL.inhalt.y0 + PL.inhalt.y1) / 2 - PL.h / 2) * A / 50, obenPx, untenPx: Fe.h - obenPx - cpx };
}
function plakatBauen(f) {
  const Q = P[f], pl = Q.plakat, PL = PLAKAT[f], fit = plakatFit(f), A = fit.A;
  const tv = Math.tan(FOV[f] / 2 * RAD), th = tv * A;
  const el = Q.el.wand * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el);
  const vv = py => pl.versatz + fit.versatz - (py - PL.h / 2) * A / 50;
  const nenn = py => se - vv(py) * tv * ce;
  const h = pl.tiefe * nenn(PL.anker);
  const cz = h * (ce + vv(PL.linie.y) * tv * se) / nenn(PL.linie.y);
  const xW = (px, d) => (px - 50) / 50 * d * th, yW = (py, d) => h - d * nenn(py), zW = (py, d) => cz - d * (ce + vv(py) * tv * se);
  const ebene = {};
  for (const [name, def] of Object.entries(PL.ebenen)) { const k = pl.tiefen[name]; ebene[name] = k == null ? (h - FUSS) / nenn(def.boden) : k * pl.tiefe; }
  const teile = PL.teile.map(def => {
    const d = ebene[def.ebene], n = def.zeilen.length, yl = def.y[n - 1], e = def.s * d * th / 50;
    const t = { ...def, d, e, n, B: [xW(def.x, d), yW(yl, d), zW(yl, d)] };
    if (def.stehend) { t.zb = t.B[2] + t.B[1] * te; t.base = t.B[1] / ce; }
    return t;
  });
  const ext = { x0: 1e9, x1: -1e9, y1: 0, z0: 1e9, z1: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  const X = [1, 0, 0], Y = [0, ce, -se];
  for (const t of teile) {
    const pitch = (t.lh || 1) * t.e, w = (t.em + (t.track || 0) * Math.max(...t.zeilen.map(z => z.length))) * t.e;    // Laufweite: je Zeichen track em dazu
    t.W = w;
    for (const [a, b] of [[0, -.25 * t.e], [w, -.25 * t.e], [w, (t.n - 1) * pitch + .8 * t.e], [0, (t.n - 1) * pitch + .8 * t.e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
  }
  const dW = h / nenn(PL.linie.y), xR = xW(PL.linie.x1, dW), xL = xW(PL.linie.x0, dW);
  const einX = Math.min(-dW * tv * FENSTER[f].w / FENSTER[f].h - pl.einRand, ext.x0 - PAD - .4);
  const bildUnten = cz - h * (ce - tv * se) / (se + tv * ce);
  nimm(xR, 0, 0);
  const L = pl.tiefe;
  return {
    art: "wand", fit, gx: 0, dot: xR, xL, einX, teile, h, cz, el: Q.el.wand, ang: Math.PI / 2 - el, th, tv, bildUnten, ebene,
    kam: { pos: [0, h, cz], ziel: [0, h - L * se, cz - L * ce], L, hx: L * th },
    x0: ext.x0, x1: ext.x1, top: ext.y1, zBack: ext.z0, zMin: ext.z0, zMax: Math.max(ext.z1, 0)
  };
}

const cot = g => 1 / Math.tan((g - PERSP) * Math.PI / 180);
export const luecke = (h, g) => h * cot(g) + SPALT;
// Zeilenbreiten in em (Inter, gemessen ohne Kerning: tmp-Skript am Variablenschrift-Instanz; die Szene misst die echte Breite und meldet, wenn sie größer ist)
const EM = { "24 m²": 2.502, "672 Stück": 4.93, "3.494 kg": 3.585, "3 Paletten": 4.952, "an Händler": 4.388, "geliefert": 4.192, "inkl. 5 % Verschnitt · Beispiel": 11.943, "Fracht nach PLZ 19395 · Beispiel": 13.8 };
const emZeile = s => EM[s] !== undefined ? EM[s] : s.length * .58;

// ---------- Geräte (Papier): Laptop und Handy wie im Muster (SPEC), der Stapel auf der Palette als Konstrukt aus Papier ----------
export const STAPEL = { W: 1.6, D: 1.1, pal: .12, lagen: 4, lage: .24 };          // Breite, Tiefe, Palette (flach), Lagen und Höhe je Lage
function geraet(art, f) {
  const Q = P[f];
  if (art === "stapel") { const S = STAPEL; return { art, W: S.W, D: S.D, H: S.pal + S.lagen * S.lage, rest: S.pal + S.lagen * S.lage, k: 1 }; }
  const sp = SPEC[art], k = Q.g.geraet[art], s = {};
  for (const key of Object.keys(sp)) s[key] = key === "lean" ? sp[key] : sp[key] * k;
  const W = s.dw + 2 * s.bx, Hs = s.dh + s.bt + s.bb;
  const H = art === "laptop" ? s.base + Hs * Math.cos(s.lean) : Hs, rest = Hs, D = art === "laptop" ? s.bd : .05;
  return { art, s, k, W, Hs, H, rest, D, schirm: SCHIRM[art][f] };
}

export function masse(f) {
  const N = f === "n", Q = P[f], el = Q.el, gp = Q.g, GAP = N ? .3 : .45;
  const wand = plakatBauen(f);
  const gruppen = POSTEN.map((p, i) => {
    const ger = p.geraet.map(a => geraet(a, f));
    // Geräte nebeneinander, Mitte bei dev.x 0; der Punkt steht am Halt bei gx unter der Mitte der Geräte (bzw. des Textblocks, wenn keine da sind)
    const Wdev = ger.reduce((a, g) => a + g.W, 0) + GAP * Math.max(0, ger.length - 1), Hdev = Math.max(0, ...ger.map(g => g.H)), Ddev = Math.max(0, ...ger.map(g => g.D));
    let xg = -Wdev / 2; for (const g of ger) { g.x = xg + g.W / 2; xg += g.W + GAP; }
    const tl = p.titel, eN = gp.notizE, eT = gp.titelE[i];
    // Block aus Notiz (unten, klein), Ergebnis (fett) und Eingabe (dünn) auf einem Scharnier: Grundlinien über dem Scharnier
    const bN = p.notiz ? BASIS * eN : 0, bF = p.notiz ? bN + eN * 1.3 + BASIS * eT * .4 : BASIS * eT, bD = bF + TITEL.lh * eT;
    const hTit = bD + .8 * eT, wTit = Math.max(...tl.map(emZeile)) * eT, wNot = p.notiz ? emZeile(p.notiz) * eN : 0;
    const hSat = druckH(gp.satzE, gp.satzZeilen[i], SLH);
    const sb = gp.satzBreite[i], cw = Math.max(sb, wTit, wNot);
    const zSat = -gp.punkt, zTit = zSat - luecke(hSat, el.geraet);
    const neben = gp.layout === "neben" && ger.length > 0;
    const zRow = ger.length ? (neben ? zTit : zTit - luecke(hTit, el.geraet)) : zTit;           // Scharnier der Geräte (Laptop: des Deckels; Stapel: Hinterkante)
    const xText = ger.length ? (neben ? Wdev / 2 + gp.spalt : -cw / 2) : -cw / 2;
    const x0 = Math.min(ger.length ? -Wdev / 2 : 0, xText), x1 = Math.max(ger.length ? Wdev / 2 : 0, xText + cw);
    return {
      i, p, gx: 0, tl, x0, x1, cw, xText, ger,
      dev: { x: 0, z: zRow, W: Wdev, H: Hdev, D: Ddev },
      titel: { lines: tl, x: xText, z: zTit, h: hTit, w: wTit, e: eT, basen: { duenn: bD, fett: bF, notiz: bN } },
      satz: { x: xText, z: zSat, h: hSat, zeilen: gp.satzZeilen[i], breite: sb },
      top: Math.max(Hdev, hTit), zBack: zRow - Ddev,
      zMin: Math.min(zRow - Ddev, zTit - hTit), zMax: zSat
    };
  });
  let rechts = wand.x1;
  gruppen.forEach((G, i) => { G.gx = rechts + (i ? gp.gruppe : Q.plakat.gruppeNach) - G.x0; rechts = G.gx + G.x1; });
  const alle = [wand, ...gruppen];
  const inhalt = { x0: wand.x0, x1: rechts, z0: Math.min(...alle.map(G => G.zMin)), z1: Math.max(...alle.map(G => G.zMax)) };
  const box = G => [[G.gx + G.x0, 0, G.zBack - .05], [G.gx + G.x1, G.top + .05, .05]];
  const boxen = { wand: [[wand.x0, 0, wand.zMin - .05], [wand.x1, wand.top + .05, wand.zMax + .05]] };
  gruppen.forEach(G => { boxen[G.p.id] = box(G); });
  return {
    N, Q, el, wand, gruppen, inhalt, boxen, xExit: rechts + AUSGANG_RAND, dots: [wand.dot, ...gruppen.map(G => G.gx)],
    zugang: Math.max(ZUGANG, inhalt.z1 + PAD + .5, wand.bildUnten + 1.5),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: inhalt.z0 - PAD - .6, z1: inhalt.z1 + PAD }, top: Math.max(...alle.map(G => G.top))
  };
}

// ---------- Insel (stationen.js): wie im Muster, so klein wie möglich ----------
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.wand.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 16; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80) };
})();
