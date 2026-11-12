// Stellgrößen und Maße der Raumfassung der Szene „werdegang“ (12.11.2026, Szene: werdegang-raum.js, Rezept: werkzeug/haltepunkte/werdegang-raum.mjs; Muster: neuewebsite-raum-masse.js).
// Reine Daten und Rechnung ohne three.js, DOM und Schrift: Szene, Rezept (Kamera) und stationen.js (Insel, INSEL unten) rechnen dieselben Zahlen.
//
// So ändern: eine Zahl in P oder PLAKAT (unten) ändern, dann im Seitenordner
//   node werkzeug/haltepunkte-bauen.mjs werdegang --rezept werkzeug/haltepunkte/werdegang-raum.mjs --aus haltepunkte/werdegang-raum.js --ohne-register
// und die Seite neu laden. Lage, Treppe, Kamera und Insel folgen den Zahlen. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Die Vorderkante der ersten Setzstufe liegt in z 0,
// die Kletterspur des Punktes in x 0 (xt); die Treppe steigt nach hinten (−z), jede Stufe um H.
//
// Idee: Der Werdegang ist ein Aufstieg, darum eine Treppe aus Papier (Konstrukt, das der Inhalt verlangt; SZENENBAU 9.8, Auftrag Raumfassung). Auf jeder Trittstufe steht ein Plakat frei im Raum,
// kein Text auf einer Setzstufe oder Wand: links die hauchdünne Ordnungszahl „01“ … „05“ (Inter 100, riesig), rechts der Stationsname sehr fett (Inter 800) in Zeilen an „ · “, beide als stehende
// Lettern (K.word, Scharnier auf der Trittstufe) auf EINER Scharnierlinie (so braucht die Trittstufe wenig Tiefe), davor schwebt der Satz (Inter 300) als Fläche senkrecht zur Blickachse der Haltekamera.
// Der Titel „Werdegang“ (Inter 900) steht am Fuß der Treppe auf dem Bogen, unten im Plakat von Stufe 1. Auf dem Plateau oben: „Womit ich arbeite“ (Überschrift stehend, Text und fünf Felder schwebend),
// dahinter die Stack-Liste (Leitzeile stehend, Liste schwebend); hochkant sind die Felder ein eigener Halt (felder). Alle Teile eines Halts blenden früh in der Fahrt zum nächsten Halt aus: von dort aus
// lägen sie unter dem ruhigen Rand (gerechnet: die Oberkante der Zahl der vorigen Stufe stünde bei 751 px von 900), den Weg bis hierher zeigt die Treppe selbst. Der letzte Halt (stack) bleibt stehen.
//
// Rechnung des Plakats (wie neuewebsite-raum-masse.js): Die Kamera am Halt schaut unter el schräg nach unten. Jede Plakatzeile py steht im Bild bei vv(py); ein Punkt (px, py) auf einer Fläche in der
// Tiefe d liegt bei x = xk + (px − 50)/50 · d · th, y = h − d · nenn(py), z = cz − d · (cos el + vv · tv · sin el). Anker ist der Punkt (der Erzähler) am Halt: er steht in der Plakatzeile dot.y bei dot.x
// auf der Kante der Trittstufe, in der Tiefe tiefe vor der Kamera; daraus folgen Kamerahöhe und Fußpunkt. Stehende Teile (boden "stufe": Trittstufe des Halts, "boden": Bogen, eine Stufe tiefer)
// bekommen die Tiefe, in der ihre Grundlinienzeile den Boden trifft; freie Teile (tiefe: Anteil an tiefe) schweben davor. Einpassen ins Bezugsfenster: FENSTER, FREI, plakatFit().
import { STUFEN, OBEN, TITEL, STACK_TRENNER } from "./inhalt/werdegang.js";

// ---------- Stellgrößen ----------
// el: Kamerahöhe in Grad; tiefe: Abstand Kamera → Punkt am Halt entlang der Blickachse (Maßstab der ganzen Gruppe); treppe: H Stufenhöhe, rand Luft der Treppe links und rechts vom Plakat, luft Luft
// zwischen den Plakaten auf dem Plateau und hinter dem letzten; einRand Abstand des Eingangs links neben dem Bildrand; frei: Tiefe schwebender Flächen als Anteil an tiefe (stufe: Satz; plateau: Text, Felder, Liste).
export const P = {
  d: { el: 24, tiefe: 18, treppe: { H: 1.2, rand: 1.1, luft: .6 }, einRand: 1.2, frei: { stufe: .6, plateau: .4 } },
  n: { el: 28, tiefe: 13, treppe: { H: 1.0, rand: .7, luft: .5 }, einRand: 1.0, frei: { stufe: .45, plateau: .35 } }
};
export const FOV = { d: 32, n: 44 };                                  // senkrechtes Blickfeld in Grad (kern.js fovOf, rahmen.mjs FOV)
// Bezugsfenster (CSS-px): Breitbild 1440 × 900 (Auftrag: dort wird angesehen), hochkant ein Handy. Für dieses Fenster steht das Plakat so im Bild, wie FREI es sagt; breitere Fenster zeigen mehr Rand.
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };
// Freie Höhe: oben die Kopfleiste (72 px), unten der ruhige Rand (150 bis 210 px). fMax: Plakatbreite im Bezugsfenster (rund zwei Drittel, Muster); ist der Inhalt höher als die freie Höhe, wird das
// Plakat schmaler, nicht unter fMin (die Schrift bliebe sonst unter 15 px; die Szene meldet das über raumtext).
export const FREI = { d: { oben: 92, unten: 190, fMin: .5, fMax: .66 }, n: { oben: 90, unten: 190, fMin: 1, fMax: 1 } };   // oben: Kopfleiste 72 px plus Luft (die Überschrift „Womit ich arbeite“ stand sonst dicht darunter)
export const INK = "#303033";
export const ZUGANG = 7;           // Eingang der Insel liegt mindestens so weit vor der ersten Setzstufe (Einheiten, z)
const ZUGANG_LUFT = 1.6;           // und so weit vor der Vorderkante des Inhalts (samt PAD), sonst findet die Inselsuche keinen Radius
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
const FUSS = .02;                  // Grundlinie stehender Lettern über dem Boden (Einheiten)
const CAP = .73;                   // Versalhöhe von Inter in em (Oberkante der Zeile über der Grundlinie)
const UNTER = .22;                 // stehende Lettern: Grundlinie so weit (em) über dem Scharnier, die Unterlängen bleiben über dem Papier (wie BASIS im Muster); je Teil mit unter überschreibbar
const RAD = Math.PI / 180;

// ---------- Halte und Bauplan (Bauzustand b) ----------
export const ORD = {
  d: ["eingang", "stufe1", "stufe2", "stufe3", "stufe4", "stufe5", "oben", "stack", "ausgang"],
  n: ["eingang", "stufe1", "stufe2", "stufe3", "stufe4", "stufe5", "oben", "felder", "stack", "ausgang"]
};
export const BAU = {
  d: { eingang: 0, stufe1: .2, stufe2: .34, stufe3: .48, stufe4: .62, stufe5: .76, oben: .86, stack: .94, ausgang: .94 },
  n: { eingang: 0, stufe1: .2, stufe2: .34, stufe3: .48, stufe4: .62, stufe5: .74, oben: .82, felder: .89, stack: .96, ausgang: .96 }
};
export const EV = .04;             // Anteil von b, den das Ereignis am Halt baut (schwebende Sätze, Felder, Liste); der Rest der Strecke baut sich in der Fahrt (aufbau im Rezept)
export const EREIGNIS_SEK = { stufe1: 1.4, stufe: 1.2, oben: 2.0, felder: 1.6, stack: 1.4 };
export const FAHRT_SEK = { eingang: 3.0, stufe: 1.8, oben: 2.4, plateau: 1.6, ausgang: 2.2 };
// Scrollweg der Halte (vh; Szenenlänge in stationen.js: d 810, n 940, unverändert)
export const T = { d: [0, 110, 200, 290, 380, 470, 580, 660, 740], n: [0, 110, 200, 290, 380, 470, 580, 660, 740, 870] };
export const LEN = { d: 810, n: 940 };
// Fenster in b eines Halts: p Ruhe des vorigen Halts, an Beginn des Ereignisses (Ende der Fahrt), ruhe Ruhe des Halts. Stehende Teile stehen in der Fahrt auf (t0, d), schwebende blenden im Ereignis ein (on, fade).
// Halt stufe1: zuerst die Treppe (treppe: Beginn und Abstand je Stufe, Dauer), dann der Titel, dann Zahl und Name.
export function fenster(f, halt) {
  const O = ORD[f], B = BAU[f], j = O.indexOf(halt), p = B[O[j - 1]], ruhe = B[halt], an = ruhe - EV, span = an - p;
  const erst = halt === "stufe1";
  return {
    p, an, ruhe,
    treppe: erst ? { ab: p + .08 * span, schritt: .085 * span, d: .22 * span } : null,
    titel: erst ? { t0: p + .6 * span, d: .18 * span } : null,
    steht: erst ? { t0: p + .76 * span, d: .22 * span } : { t0: p + .3 * span, d: .4 * span },
    frei: { on: an + .002, fade: EV * .75 },
    aus: ruhe + .005                                                   // Teile des Halts blenden ab hier aus (kern.js: pr.off, über .03 b), früh in der Fahrt zum nächsten Halt
  };
}

// ---------- Schriftbreiten (Schätzung) ----------
// Inter, Breite je Zeichen in em nach Gewicht (Mittel aus den mit fontTools gemessenen Zeilen des Plakats A, neuewebsite-raum-masse.js: 200 ≈ .40 … .47, 700 ≈ .48, 900 ≈ .52 … .58; Ziffern .62).
// Nur für Ausdehnung, Insel und Zeilenschätzung; die Szene misst die echte Breite (K.measure) und meldet, wenn sie größer ist.
const EMC = { 100: .50, 200: .47, 300: .48, 400: .50, 500: .52, 700: .54, 800: .61, 900: .61 };   // 800/900 nach der Messung im Browser (12.11.2026) angehoben
export const emVon = (s, wt) => { const c = EMC[wt] || .5; let w = 0; for (const ch of s) w += /[0-9]/.test(ch) ? .62 : ch === " " ? .28 : /[A-ZÄÖÜW]/.test(ch) ? c * 1.25 : c; return w; };
// Zeilenzahl eines Fließtexts bei maxEm je Zeile (Schätzung, Umbruch an Wortgrenzen wie umbruch() in der Szene)
export function zeilenVon(text, maxEm, wt) {
  let n = 1, cur = 0;
  for (const w of text.split(" ")) { const b = emVon(w, wt); if (cur && cur + .28 + b > maxEm) { n++; cur = b; } else cur = cur ? cur + .28 + b : b; }
  return n;
}
// Einträge einer Liste (Stack) umbrechen: nur zwischen Einträgen, Trenner „ · “ (Schätzung der Zeilenzahl)
export function listeZeilen(items, maxEm, wt) {
  const sep = emVon(STACK_TRENNER, wt); let n = 1, cur = 0;
  for (const it of items) { const b = emVon(it, wt); if (cur && cur + sep + b > maxEm) { n++; cur = b; } else cur = cur ? cur + sep + b : b; }
  return n;
}

// ---------- Stationsnamen als Zeilen (von Hand, Umbruch an „ · “; eine Einheit darf in Unterzeilen stehen, wortlaut() prüft gegen STUFEN[k].stufe) ----------
// Spalte rechts neben der Zahl (Breitbild 53 %, hochkant 61 % der Plakatbreite): „Andersen Webworks“ passt dort nicht in eine Zeile, alles andere schon (beide Formate gleich).
const NAMEN_ZEILEN = [[["Pixel Arrays"], ["HTK Hamburg"]], [["Gamersunity"], ["PahuPahu"], ["Games"]], [["MediaPunk"], ["Commodule"], ["YOOtheme"]], [["Tangram"], ["2017 bis 2023"], ["Andersen", "Webworks"], ["seit 2018"]], [["Runden Group"], ["2023 bis 2025"]]];
export const NAMEN = { d: NAMEN_ZEILEN, n: NAMEN_ZEILEN };
export const nameZeilen = (f, k) => NAMEN[f][k].flat();
export const wortlautName = (f, k) => NAMEN[f][k].map(u => u.join(" ")).join(STACK_TRENNER);
export const ZAHL = k => String(k + 1).padStart(2, "0");              // Ordnungszahl der Liste (index.html: <ol>), kein Text aus der Quelle

// ---------- Plakate (Maße in Prozent der Plakatbreite; x linke Kante der Schrift, y Grundlinie, s Schriftgröße, wt Gewicht, lh Zeilenabstand in Schrifthöhen) ----------
// Teil: id, stehend (Lettern auf Scharnier, K.word; mehrere Zeilen stehen auf demselben Scharnier, y ist die Grundlinie der UNTERSTEN Zeile), sonst frei (K.print, Fläche senkrecht zur Blickachse,
// y Grundlinie der ERSTEN Zeile, weitere Zeilen wachsen nach unten), boden "stufe" | "boden" (stehend) bzw. tiefe (frei, Anteil an P.tiefe), zeilen (fest) oder text + maxEm (Umbruch in der Szene,
// zeilenMax für die Ausdehnung), xLinie: x nicht in Prozent, sondern als Abstand rechts der Kletterspur des Punktes in Einheiten (Titel: die Linie läuft links an ihm vorbei zur Treppe).
// dot: Lage des Punktes am Halt im Plakat (x, y); er steht auf der Kante der Trittstufe.
function plakatStufe(f, k) {
  const d = f === "d", T = STUFEN[k], zl = nameZeilen(f, k), n = zl.length;
  // Zahl und Name auf einer Scharnierzeile yH; der Punkt (Vorderkante der Trittstufe) wenig darunter (yD), der Satz schwebt vor der Setzstufe; Satzspalte: Breitbild rechts neben der Zahl, hochkant die ganze Breite
  const sZ = d ? 26 : 19, sN = 6.2, lhN = 1.04, xN = d ? 45 : 37, sS = d ? 2.0 : 4.1, lhS = 1.45, yH = d ? 34 : 30, yD = d ? 39 : 35, yS = d ? 41 : 39;
  const xS = d ? xN : 0, maxEm = (d ? 100 - xN - 2 : 100) / sS, frei = P[f].frei.stufe;
  const teile = [
    { id: "zahl", stehend: true, boden: "stufe", zeilen: [ZAHL(k)], xLinie: d ? .45 : .3, y: yH, s: sZ, wt: 100, hi: 3, unter: .04 },
    { id: "name", stehend: true, boden: "stufe", zeilen: zl, x: xN, y: yH, s: sN, wt: 800, lh: lhN, hi: 2 },
    { id: "satz", stehend: false, tiefe: frei, text: T.satz, maxEm, zeilenMax: d ? 5 : 7, x: xS, y: yS, s: sS, wt: 300, lh: lhS }
  ];
  if (k === 0) teile.push({ id: "titel", stehend: true, boden: "boden", zeilen: [TITEL], xLinie: d ? .5 : .3, y: d ? 69 : 100, s: d ? 17 : 15, wt: 900, hi: 3 });
  return { teile, dot: { x: d ? 1.5 : 1, y: yD } };
}
function plakatOben(f) {
  const d = f === "d", s = d ? 2.0 : 4.1, x0 = d ? 8 : 6, frei = P[f].frei.plateau;   // Punkt eine Zeile unter dem Scharnier der Überschrift
  const teile = [{ id: "kopf", stehend: true, boden: "stufe", zeilen: [OBEN.titel], x: x0, y: 10, s: d ? 6.5 : 8.5, wt: 800, hi: 2 }];
  if (d) {
    teile.push({ id: "text", stehend: false, tiefe: frei, text: OBEN.text, maxEm: 44 / s, zeilenMax: 11, x: x0, y: 19, s, wt: 300, lh: 1.45 });
    felder(teile, 56, 19, 44 / s, s, 1.4, 2.4, frei);
  } else teile.push({ id: "text", stehend: false, tiefe: frei, text: OBEN.text, maxEm: 94 / s, zeilenMax: 12, x: x0, y: 21, s, wt: 300, lh: 1.45 });
  return { teile, dot: { x: d ? 1.5 : 1, y: 12.5 } };
}
// Fünf Felder untereinander: Name (700) und Satz (300), je ein Druck; y der Grundlinien aus der geschätzten Zeilenzahl (die Szene setzt die Felder nach den echten Zeilen, Stapel von oben)
function felder(teile, x, y0, maxEm, s, lh, gap, tiefe) {
  let y = y0;
  OBEN.felder.forEach((F, i) => {
    teile.push({ id: "feld" + i + "n", stehend: false, tiefe, zeilen: [F.name], x, y, s, wt: 700, feld: i });
    y += s * 1.3;
    const n = zeilenVon(F.satz, maxEm, 300);
    teile.push({ id: "feld" + i + "s", stehend: false, tiefe, text: F.satz, maxEm, zeilenMax: n + 1, x, y, s, wt: 300, lh, feld: i });
    y += s * lh * (n - 1) + s * lh + gap;
  });
  return y;
}
function plakatFelder(f) {                                            // nur hochkant
  const s = 4.1, teile = [];
  felder(teile, 6, 9, 94 / s, s, 1.4, 3.5, P.n.frei.plateau);
  return { teile, dot: { x: 1, y: 10 } };
}
function plakatStack(f) {
  const d = f === "d", s = d ? 2.4 : 4.1, sL = d ? 2.2 : 4.1, x0 = d ? 4 : 6;
  return {
    teile: [
      { id: "leit", stehend: true, boden: "stufe", zeilen: [OBEN.leitzeile], x: x0, y: d ? 6 : 8, s: sL, wt: 500 },
      { id: "liste", stehend: false, tiefe: P[f].frei.plateau, liste: OBEN.stack, maxEm: (100 - x0 - 2) / s, zeilenMax: listeZeilen(OBEN.stack, (100 - x0 - 2) / s, 300) + 1, x: x0, y: d ? 12.5 : 16, s, wt: 300, lh: d ? 1.5 : 1.45 }
    ],
    dot: { x: d ? .5 : 1, y: d ? 7 : 9 }
  };
}
export function plakat(f, halt) {
  const m = /^stufe(\d)$/.exec(halt);
  const PL = m ? plakatStufe(f, +m[1] - 1) : halt === "oben" ? plakatOben(f) : halt === "felder" ? plakatFelder(f) : plakatStack(f);
  // Ausdehnung des Inhalts in Plakatzeilen (y0 Oberkante der obersten Schrift, y1 Unterkante der untersten), aus den (geschätzten) Zeilenzahlen; Breite je Teil in em
  let y0 = 1e9, y1 = -1e9;
  for (const t of PL.teile) {
    const lh = t.lh || 1.2, n = t.zeilen ? t.zeilen.length : t.liste ? t.zeilenMax : Math.min(t.zeilenMax, zeilenVon(t.text, t.maxEm, t.wt));
    t.n = n;
    t.em = t.zeilen ? Math.max(...t.zeilen.map(z => emVon(z, t.wt))) : t.maxEm;
    const top = t.stehend ? t.y - (n - 1) * lh * t.s - CAP * t.s : t.y - CAP * t.s, bot = t.stehend ? t.y + .25 * t.s : t.y + (n - 1) * lh * t.s + .25 * t.s;
    t.top = top; t.bot = bot; y0 = Math.min(y0, top); y1 = Math.max(y1, bot);
  }
  PL.inhalt = { y0, y1 }; PL.h = y1 - y0; PL.halt = halt;
  return PL;
}

// ---------- Einpassen ins Bezugsfenster ----------
// breite = Anteil der Bildbreite, den die Plakatbreite füllt (fMax, kleiner nur, wenn der Inhalt sonst höher als die freie Höhe wäre, nicht unter fMin), A = Seitenverhältnis des Plakatmaßstabs (1 % der
// Plakatbreite = A / 50 halbe Bildhöhen), versatz = Lage der Inhaltsmitte gegen die Bildmitte (halbe Bildhöhen, + = oben): der Inhalt steht mittig in der freien Höhe. obenPx / untenPx: Abstand der
// obersten bzw. untersten Zeile vom Fensterrand (px im Bezugsfenster).
export function plakatFit(f, PL) {
  const Fe = FENSTER[f], Fr = FREI[f], Aw = Fe.w / Fe.h, C = PL.inhalt.y1 - PL.inhalt.y0, frei = Fe.h - Fr.oben - Fr.unten;
  const breite = Math.min(Fr.fMax || 1, Math.max(Fr.fMin, Math.min(1, frei / (C / 100 * Fe.w)))), A = Aw * breite;
  const cpx = C / 100 * breite * Fe.w, obenPx = Fr.oben + Math.max(0, (frei - cpx) / 2), vMitte = 1 - 2 * (obenPx + cpx / 2) / Fe.h;
  return { breite, A, vMitte, yMitte: (PL.inhalt.y0 + PL.inhalt.y1) / 2, obenPx, untenPx: Fe.h - obenPx - cpx, pxEm: s => s / 100 * breite * Fe.w };
}

// ---------- Plakat im Raum, relativ zum Punkt am Halt (Punkt in (0, 0, 0), Trittstufe y 0, Boden eine Stufe tiefer bei −H) ----------
// Liefert Teile mit Welt-Lage: B linker Punkt der Grundlinie (stehend: der untersten Zeile, frei: der ersten), d Tiefe, e Schrifthöhe (Einheiten je em); stehend: zb Scharnier (z), base Grundlinie
// über dem Scharnier auf der geneigten Fläche; Kamera kam relativ zum Punkt; xk Kamera-x relativ zur Kletterspur; Ausdehnung ext; tiefe hinter dem Punkt, die die Stufe braucht (tritt).
export function plakatBauen(f, PL) {
  const Q = P[f], fit = plakatFit(f, PL), A = fit.A, tv = Math.tan(FOV[f] / 2 * RAD), th = tv * A;
  const el = Q.el * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el), H = Q.treppe.H;
  const vv = py => fit.vMitte - (py - fit.yMitte) * A / 50, nenn = py => se - vv(py) * tv * ce;
  const L = Q.tiefe, h = L * nenn(PL.dot.y);                                                // Kamerahöhe über der Trittstufe: der Punkt liegt in der Tiefe tiefe
  const cz = L * (ce + vv(PL.dot.y) * tv * se), xk = -(PL.dot.x - 50) / 50 * L * th;         // Fußpunkt und seitliche Lage der Kamera (Punkt in x 0, z 0)
  const xW = (px, d) => xk + (px - 50) / 50 * d * th, yW = (py, d) => h - d * nenn(py), zW = (py, d) => cz - d * (ce + vv(py) * tv * se);
  const ext = { x0: 1e9, x1: -1e9, y1: -1e9, z0: 1e9, z1: -1e9 }, nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  let tritt = 0, lean = 0;
  const teile = PL.teile.map(def => {
    const yG = def.boden === "boden" ? -H : 0, lh = def.lh || 1.2;
    // stehend: die Grundlinie liegt UNTER em über dem Scharnier (Unterlängen bleiben über dem Papier), die Schrifthöhe wächst mit der Tiefe, darum steht d im Nenner mit
    const unter = def.unter !== undefined ? def.unter : UNTER;                            // Ziffern haben keine Unterlängen: die Zahl steht fast auf dem Scharnier
    const d = def.stehend ? (h - yG - FUSS) / (nenn(def.y) + unter * def.s * th * ce / 50) : def.tiefe * L, e = def.s * d * th / 50;
    const px = def.xLinie !== undefined ? 50 + (def.xLinie - xk) / (d * th) * 50 : def.x;
    const t = { ...def, d, e, px, B: [xW(px, d), yW(def.y, d), zW(def.y, d)], W: def.em * e };
    if (def.stehend) {
      t.zb = t.B[2] + (t.B[1] - yG) * te; t.base = (t.B[1] - yG) / ce;                       // Scharnier am Boden und Grundlinie darüber, gemessen auf der geneigten Fläche
      const hoch = ((t.n - 1) * lh + CAP) * e + t.base;                                   // Höhe des Teils über dem Scharnier (geneigt)
      if (def.boden === "stufe") { tritt = Math.max(tritt, -t.zb); lean = Math.max(lean, hoch * se); }
      for (const [a, b] of [[0, -.25 * e], [t.W, -.25 * e], [t.W, hoch], [0, hoch]]) nimm(t.B[0] + a, yG + b * ce, t.zb - b * se);
    } else {
      const X = [1, 0, 0], Y = [0, ce, -se], hoch = ((t.n - 1) * lh) * e;                   // Zeilen wachsen nach unten (−Y), die erste Grundlinie ist B
      for (const [a, b] of [[0, CAP * e], [t.W, CAP * e], [t.W, -hoch - .25 * e], [0, -hoch - .25 * e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
      // schwebt die Fläche über dem Boden? (sonst läge sie hinter der Trittstufe, unsichtbar)
      const dBoden = (h - FUSS) / nenn(def.y + (t.n - 1) * lh * def.s);
      if (d > dBoden * .92) t.warn = `${def.id}: Tiefe ${d.toFixed(2)} fast am Boden (${dBoden.toFixed(2)}), P.frei verkleinern`;
    }
    return t;
  });
  // Boden am unteren Bildrand (z, relativ zum Punkt; Höhe der Trittstufe): davor muss die Insel noch Boden haben
  const bildUnten = cz - (h + H) * (ce - tv * se) / (se + tv * ce);
  return {
    halt: PL.halt, fit, teile, h, cz, xk, el: Q.el, ang: Math.PI / 2 - el, th, tv, tritt, lean, bildUnten,
    kam: { pos: [xk, h, cz], ziel: [xk, h - L * se, cz - L * ce], L, hx: L * th },
    x0: ext.x0, x1: ext.x1, top: ext.y1, zMin: ext.z0, zMax: Math.max(ext.z1, 0)
  };
}

// ---------- Maße der Szene: Treppe, Lage der Plakate, Kameras, Inhalt ----------
export function masse(f) {
  const N = f === "n", Q = P[f], H = Q.treppe.H, O = ORD[f], halte = O.slice(1, -1);
  const PK = Object.fromEntries(halte.map(hn => [hn, plakatBauen(f, plakat(f, hn))]));
  const stufen = halte.filter(hn => /^stufe/.test(hn)), plateau = halte.filter(hn => !/^stufe/.test(hn));
  // Tiefe einer Trittstufe: hinter dem Punkt (Vorderkante) das Scharnier der stehenden Teile, deren Neigung nach hinten und Luft; für alle Stufen gleich
  const D = Math.max(...stufen.map(hn => PK[hn].tritt + PK[hn].lean)) + Q.treppe.luft;
  const zf = k => -(k - 1) * D;                                                             // Vorderkante der Setzstufe k (Punkt am Halt stufe k)
  // Plateau: Punkte der Halte oben (, felder), stack hintereinander, je hinter dem vorigen Plakat
  const lage = {}; let z = zf(5) - D - Q.treppe.luft * .5;
  for (const hn of plateau) { lage[hn] = { y: 5 * H, z }; z -= PK[hn].tritt + PK[hn].lean + Q.treppe.luft + (N ? .4 : .8); }
  const ZB = z - Q.treppe.luft;                                                             // hintere Kante des Plateaus
  stufen.forEach((hn, i) => { lage[hn] = { y: (i + 1) * H, z: zf(i + 1) }; });
  // Kamera je Halt (Szenenkoordinaten), Ausdehnung, Motivbox
  const halt = {};
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, top = 0;
  for (const hn of halte) {
    const B = PK[hn], L0 = lage[hn], v = p => [p[0], p[1] + L0.y, p[2] + L0.z];
    halt[hn] = { ...B, lage: L0, kam: { ...B.kam, pos: v(B.kam.pos), ziel: v(B.kam.ziel) }, box: [[B.x0, L0.y - (hn === "stufe1" ? H : 0), L0.z + B.zMin], [B.x1, L0.y + B.top, L0.z + B.zMax]] };
    x0 = Math.min(x0, B.x0); x1 = Math.max(x1, B.x1); z0 = Math.min(z0, L0.z + B.zMin); z1 = Math.max(z1, L0.z + B.zMax); top = Math.max(top, L0.y + B.top);
  }
  // Treppe: so breit wie das breiteste Plakat samt Rand, von der Vorderkante der Stufe 1 (z 0) bis ZB; Kletterspur bei x 0
  const S1 = halt.stufe1, X0 = Math.min(-Q.treppe.rand, Math.min(...stufen.map(hn => PK[hn].x0)) - Q.treppe.rand), X1 = Math.max(...halte.map(hn => PK[hn].x1)) + Q.treppe.rand;
  const treppe = { X0, X1, H, D, ZB, Z1: 0, zf, W: X1 - X0 };
  // Titel am Fuß der Treppe: der Weg des Punktes läuft davor (zA) nach links und dann an der Kletterspur zur Setzstufe 1
  const titel = S1.teile.find(t => t.id === "titel"), zA = titel.zb + .7;
  const inhalt = { x0: Math.min(x0, X0), x1: Math.max(x1, X1), z0: Math.min(z0, ZB), z1: Math.max(z1, zA) };
  // Eingang links neben dem Bildrand am Halt stufe1 (des Bezugsfensters) und links vom Inhalt; Ausgang hinten links (der Punkt kommt an der linken Seitenwand herunter)
  const einX = Math.min(S1.xk - S1.kam.L * S1.tv * FENSTER[f].w / FENSTER[f].h - Q.einRand, inhalt.x0 - PAD - .4);
  const zE = ZB + .5, xExit = X0 - 1.9;
  const zugang = Math.max(ZUGANG, inhalt.z1 + PAD + ZUGANG_LUFT, S1.bildUnten + 1.5);
  return {
    N, Q, H, D, halt, halte, stufen, plateau, lage, treppe, titel, zA, zE, xExit, einX, zugang, inhalt, top,
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: inhalt.z0 - PAD - .6, z1: zugang + .4 }
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte, so dass der Eingang vorn links liegt und der Ausgang hinten links hinter dem Ende des Wegs (zE) ----------
// Mitte der Insel = Mitte des Inhalts (kern.js contentRect: Treppe und Drucke, + PAD) + ctr; door: seitliche Lage von Eingang (vorn) und Ausgang (hinten) gegen die Mitte.
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const xx = Math.max(-R + 1, M.xExit - cx), zOut = icz - Math.sqrt(Math.max(0, R * R - xx * xx));
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz));
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1 && zOut < M.zE - 1.2, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 12; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80) };
})();
