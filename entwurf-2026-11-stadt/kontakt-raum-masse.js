// Stellgrößen und Maße der Raumfassung der Szene kontakt (zweite Runde, 12.11.2026: die alte Szene kontakt.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene: kontakt-raum.js, Rezept: werkzeug/haltepunkte/kontakt-raum.mjs, Maße des Modells: kontakt-mass.js (unverändert, geo()). Reine Rechnung ohne three.js, DOM und Schrift:
// Szene, Rezept (Kamera) und stationen.js (Insel, INSEL) rechnen dieselben Zahlen; Rechenskripte laufen in Node.
//
// So ändern: eine Zahl in STELL (unten) ändern, dann im Seitenordner
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["kontakt"]}' werkzeug/haltepunkte-bauen.mjs kontakt --rezept werkzeug/haltepunkte/kontakt-raum.mjs --aus haltepunkte/kontakt-raum.js --ohne-register
// und die Seite neu laden. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Die Tafel steht bei z = ZB (0), die rote Linie C0 davor (zf).
//
// Bild je Halt (Breitbild): die Kamera steht frontal (az 0) unter el 4° wie in der alten Szene, Blickpunkt auf der Höhe der Kartenmitte (yRef, dort steht der Punkt). Jede Schrift ist eine
// Fläche senkrecht zur Blickachse (um 90° − el gegen den Boden geneigt), gelegt in die Ebene durch die Linie der Tafel (punkt(x, y): x in der Szene, y in Höhe der Tafel gelesen).
//   kontakt: [Schriftblock | Tafel]. „Schreiben Sie mir,“ (Inter 100) über „worum es geht“ (900), beide gleich breit (W), rechts bündig vor dem linken Pfosten; die Oberkante der Anrede liegt
//            auf der Tafeloberkante (by1), die Grundlinie der fetten Zeile ist die Unterkante des Punktes: der Punkt der Seite steht als Schlusspunkt hinter „geht“ auf dem linken Rand der
//            Tafel (Marke „geht“ an der Ecke des Wegs, Kehle Rand → Karte; der Bestand druckte dort einen Schlusspunkt in der Karte). Der Satz (300) einzeilig in der Breite W, Grundlinie
//            auf der Unterkante der Karte (ky0). Raster: Tafeloberkante, Kartenmitte (Punkt), Kartenunterkante.
//   links:   [Tafel | Kontaktwege], dieselbe Kamera, nach rechts gerückt. Drei Paare „dünn über fett“ (Art 100 über Wert 700 in Tinte), Wert-Grundlinien im Abstand zeile um die Kartenmitte
//            (die mittlere ist die Linie des Punktes, er steht auf dem rechten Rand der Tafel, Marke „links“), darunter der Ort (300, Größe des Satzes) auf der Höhe des Tafelfußes (fuss).
//            Die Werte werden im Ereignis zu Links: rote Unterstreichung, die Zeile für Zeile wächst (Ereignis der alten Szene, kontakt-karte.js).
// Hochkant (nur: lädt ohne Fehler und zeigt alle Texte): die Schrift steht gestapelt über der Tafel in der Breite der Tafel, Kamera frontal auf den Stapel.
import { TEXTE } from "./inhalt/kontakt.js";
import { geo, ZB, C0 } from "./kontakt-mass.js";

export const FOV = { d: 32, n: 44 };                                 // senkrechtes Blickfeld in Grad (kern.js fovOf, rahmen.mjs FOV)
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };   // Bezugsfenster (CSS-px): Breitbild 1440 × 900, hochkant ein Handy
const RAD = Math.PI / 180, PAD = 1.2;                               // PAD: Rand der Parzelle um den Inhalt (kern.js)
const CAP = .727, DESC = .22;                                        // Inter: Versalhöhe und Unterlänge in em (opsz 32)
export const ROT = "#d40235";                                        // Rot der Linie (kontakt-mass.js ROT; nur für die Unterstreichung)

// ---------- Stellgrößen ----------
// el Kamerahöhe (Grad, frontal), yRef Höhe der Blickachse an der Tafel (Kartenmitte), rand freier Rand links und rechts des Bilds (Einheiten am Blickpunkt), lh Zeilenabstand der Anrede über der
// fetten Zeile (in Schrifthöhen der fetten Zeile), luft Abstand „geht“ → Punkt, gap Abstand Tafel → Kontaktwege, eWert Schrifthöhe der Werte (Einheiten), artF Art zu Wert, zeile Abstand der
// Wert-Grundlinien, artLh Grundlinie der Art über der des Werts (in eWert), satzWt Gewicht von Satz und Ort, linie Höhe der Unterstreichung (Einheiten), linieAb Abstand unter der Grundlinie (in eWert)
export const STELL = {
  // Korrekturrunde 12.11.2026: tafel .72 = die Tafel (Pfosten, Fläche, Karte, Weg) ist auf 72 % verkleinert (sie ist leer und stand als großer Kasten im Bild), die Schrift bleibt so groß wie vorher: tH = Höhe von
  // der Kartenmitte bis zur Tafeloberkante im Bestand (1,45) bestimmt die Schriftgröße, nicht mehr die verkleinerte Tafel; yRef = Kartenmitte der verkleinerten Tafel (2,45 · .72), ortAb = Abstand der Grundlinie
  // des Orts unter der Grundlinie der untersten Zeile (vorher durch den Tafelfuß gegeben). luft .30 statt .07: Abstand der Schrift zum Punkt und zur roten Linie am Pfosten (Satz stand 11 px davor).
  // zeile 1,0 (halbe Kartenhöhe des Bestands): die Wert-Grundlinien liegen im Abstand 1,0 um die Kartenmitte (die mittlere ist die Linie des Punktes); Art so groß wie der Wert (dünn über fett), 18 px Luft zur Unterstreichung darüber
  d: { el: 4, yRef: 1.764, tafel: .72, tH: 1.45, ortAb: .45, rand: 1.2, lh: 1.12, luft: .30, gap: .35, eWert: .40, artF: 1.0, zeile: 1.0, artLh: 1.05, satzWt: 300, linie: .024, linieAb: .16 },
  n: { el: 4, yRef: 2.45, tafel: 1, rand: 1.0, lh: 1.1, luft: .07, gap: .35, eWert: .30, artF: 1.15, zeile: .7, artLh: 1.0, satzWt: 300, linie: .02, linieAb: .16, oben: .5, satzLh: 1.35 }
};
// Radien des Wegs (alte Szene): Boden RB, Kehle Boden → Tafel RH, auf der Tafel RT, Stecker in der Karte RK
export const RADIEN = { RB: .35, RH: .15, RT: .1, RK: .05 };

// ---------- Bauzustand und Zeiten ----------
// Bauzustand b der Szene wie die alte Szene (kontakt.js B): Tafel steht im Flug in die Szene auf (Eingang .24, Karte zugeklappt), die Karte klappt im Ereignis des Halts kontakt auf (.24 → .5),
// danach steht alles. Die Schrift hängt nicht an b, sondern an der Uhr der Halte (K.szT, ZEIT unten: Fahrt- und Ereignisanteile).
export const B_MODELL = { spur: .005, geruest: [.01, .06], tafel: [.05, .08], zu: [.13, .08], auf: [.27, .12] };
export const BAU = { eingang: .24, kontakt: .5, links: .6, kreis: .6 };
export const EREIGNIS_SEK = { kontakt: 2.0, links: 3.0, kreis: 1.5 };   // Pacing 13.11.2026 (Regel: werkzeug/README.md): kontakt 2,0 statt 1,5 s (Karte klappt in 0,9 s statt 0,6 s auf), links 3,0 statt 1,5 s (jede Unterstreichung wächst 0,8 s statt 0,5 s, Versatz 0,6 s statt 0,25 s)     // Ereignisse: Karte klappt auf und der Satz erscheint; die Werte werden Zeile für Zeile zu Links, der Ort erscheint; Schluss
export const FAHRT_SEK = { d: [2.6, 2.0], n: [2.6, 2.0] };                 // Fahrten eingang → kontakt (Weg am Boden, länger als in der alten Szene), kontakt → links (durch die Karte und über den Rand)
export const T = { eingang: 0, kontakt: 120, links: 200 };                 // Scrollweg der Halte (vh) wie die alte Szene; kreis liegt am Ende (LEN)
// Szenenlänge (vh; stationen.js übernimmt INSEL.len): Breitbild 510 wegen des Rückflugs (9,6 s + 1,5 s), hochkant 360 (unverändert, Commit 6569aab)
export const LEN = { d: 510, n: 360 };
// Zeitfenster der Schrift als Anteile [von, bis]: fahrt = Anteil der Fahrt zum genannten Halt (0 Abfahrt … 1 Ankunft), ev = Anteil des Ereignisses am Halt
export const ZEIT = {
  kopf: { fahrt: [.3, .75] },                     // Anrede und „worum es geht“ erscheinen auf der Fahrt zum Halt kontakt
  satz: { ev: [.5, .9] },                         // der Satz erscheint, während die Karte offen ist (Ereignis kontakt; die Karte klappt b .27 … .39 auf, das Ereignis läuft b .24 → .5)
  weg: { fahrt: [0, .35] },                       // Anrede, Kopf und Satz vergehen am Anfang der Fahrt zum Halt links
  art: { fahrt: [.3, .55], stufe: .12 },           // die drei Arten erscheinen nacheinander auf der Fahrt zum Halt links
  wert: { fahrt: [.45, .7], stufe: .12 },          // die drei Werte folgen
  link: { ev: [.06, .34], stufe: .22 },            // Ereignis links (3,0 s): die Unterstreichung wächst Zeile für Zeile, je 0,84 s, Versatz 0,66 s (alte Szene: teil(g, .08 + .17 i, .4 + .17 i) in 1,5 s)
  ort: { ev: [.8, 1] },                            // der Ort erscheint am Ende des Ereignisses
  aus: { fahrt: [0, .1] }                          // alles vergeht am Anfang der Rückfahrt (Halt kreis)
};

// ---------- Wortlaut und gemessene Breiten ----------
const W = TEXTE.wege;
export const WORTE = { kopf: TEXTE.kopf.join(" "), satz: TEXTE.satz, ort: TEXTE.ort, ...Object.fromEntries(W.flatMap((w, i) => [["art" + i, w.art], ["wert" + i, w.wert]])) };
// Breiten in em (Inter, opsz 32, Summe der Vorschubbreiten ohne Kerning, mit fontTools an der Instanz gemessen, erste Runde): obere Grenze; die Szene misst die echte Breite (K.measure) und
// passt Satz und Ort danach ein, bei Anrede, Kopf und Werten meldet sie Abweichungen über 3 %.
export const EM = {
  100: { "Schreiben Sie mir,": 7.143, Mail: 1.629, Telefon: 3.041, LinkedIn: 3.364 },
  300: { [TEXTE.satz]: 29.467, "Derzeit habe ich Kapazität frei,": 12.303, "Konditionen nenne ich Ihnen": 11.725, "auf Anfrage.": 4.981, [TEXTE.ort]: 12.8 },
  700: { [W[0].wert]: 13.94, [W[1].wert]: 8.819, [W[2].wert]: 6.513 },
  900: { "worum es geht": 7.191 }
};
const em = (wt, z) => EM[wt][z] || z.length * .6;

// ---------- Kamera und Ebene der Schrift ----------
// Kamera frontal: Blickpunkt ziel, Abstand L, Höhe el; hx halbe Bildbreite am Blickpunkt (Bezugsfenster)
function kamera(f, ziel, L) {
  const S = STELL[f], e = S.el * RAD, Fe = FENSTER[f];
  return { ziel: ziel.slice(), L, el: S.el, pos: [ziel[0], ziel[1] + L * Math.sin(e), ziel[2] + L * Math.cos(e)], hx: L * Math.tan(FOV[f] / 2 * RAD) * Fe.w / Fe.h };
}
// Bildpunkt (px von links, py von oben, Bezugsfenster) eines Orts für die Kamera k
function bild(f, k, Pt) {
  const e = k.el * RAD, se = Math.sin(e), ce = Math.cos(e), Fe = FENSTER[f], tv = Math.tan(FOV[f] / 2 * RAD), th = tv * Fe.w / Fe.h, c = k.pos;
  const d = -(Pt[1] - c[1]) * se - (Pt[2] - c[2]) * ce, u = (Pt[1] - c[1]) * ce - (Pt[2] - c[2]) * se;
  return [Fe.w / 2 * (1 + (Pt[0] - c[0]) / (d * th)), Fe.h / 2 * (1 - u / (d * tv)), d];
}
// Ebene der Schrift: senkrecht zur Blickachse (Achsen X rechts, Y = (0, cos el, −sin el)), durch die Linie der Tafel (y = yRef, z = zf). punkt(x, y): Ort zum Tafelpunkt (y wie an der Tafel gelesen)
function ebene(f) {
  const S = STELL[f], e = S.el * RAD, se = Math.sin(e), ce = Math.cos(e), zf = ZB + C0;
  return { el: S.el, X: [1, 0, 0], Y: [0, ce, -se], punkt: (x, y) => [x, S.yRef + (y - S.yRef) * ce, zf - (y - S.yRef) * se], zf };
}

// ---------- Maße ----------
// Teil (ein Druck): id, wort (Schlüssel in WORTE), zeilen, wt, e (Schrifthöhe; satz/ort: Obergrenze, die Szene passt in W ein), W (Breite, in die der Druck passen muss), B (linker Punkt der
// Grundlinie der letzten Zeile), lh, hi (Texturauflösung), i (Zeile der Kontaktwege), href (Link), bild [x0, y0, x1, y1] (Bildpunkte des Bezugsfensters am eigenen Halt)
// Tafel verkleinert (STELL.tafel): alle Längen der Tafel um den Faktor s um x = 0 (Mitte) und y = 0 (Boden); Ausgangsbogen xa bleibt .65 hinter der Tafelkante
function tafelKlein(G, s) {
  if (s === 1) return G;
  const o = { ...G };
  for (const k of ["cw", "ch", "kx0", "kx1", "ky0", "ky1", "bw", "bx0", "bx1", "by1", "xl", "xr", "falzX", "falzY"]) if (typeof G[k] === "number") o[k] = G[k] * s;
  o.xa = o.bx1 + .65; o.M = { ...G.M, pfosten: G.M.pfosten * s, fuss: G.M.fuss * s };
  return o;
}
export function masse(f) {
  const N = f === "n", S = STELL[f], G = tafelKlein(geo(f), S.tafel), M = G.M, E = ebene(f), R = RADIEN, zf = E.zf;
  if (S.tafel !== 1 && Math.abs(S.yRef - (G.ky0 + G.ky1) / 2) > 1e-6) console.warn("[kontakt-raum-masse] yRef " + S.yRef + " ist nicht die Kartenmitte " + (G.ky0 + G.ky1) / 2);
  const tv = Math.tan(FOV[f] / 2 * RAD), A = FENSTER[f].w / FENSTER[f].h;
  // Der Punkt am Halt kontakt: Marke „geht“ an der Ecke (xl, yP) des Wegs (Radius RT), der Punkt steht in der Mitte des Bogens; seine Mitte liegt auf yRef
  const q = 1 - Math.SQRT1_2, dotX = G.xl + q * R.RT, yP = S.yRef + q * R.RT;
  // Mitte der Karte (x) für den Stecker in der Karte (die alte Szene steckte am Schlusspunkt im Kopf der Karte; hier ist die Karte leer, die Lage liegt im linken Drittel wie dort)
  const xPc = G.kx0 + .36 * G.cw;
  const teile = [], halte = {};
  const teil = o => { teile.push(o); return o; };
  let kam, L = 17.6, dotR = .11;
  const K1 = TEXTE.kopf[0], K2 = TEXTE.kopf[1];
  if (!N) {
    // Halt kontakt: Schriftblock links der Tafel (zwei Durchgänge: der Radius des Punktes hängt vom Kameraabstand ab, kern.js: .0065 · Abstand)
    let x0 = 0, Wk = 0, e1 = 0, e2 = 0, base2 = 0, base1 = 0;
    for (let pass = 0; pass < 2; pass++) {
      base2 = S.yRef - dotR;                                                  // Grundlinie der fetten Zeile = Unterkante des Punktes
      e2 = (S.tH + dotR) / (S.lh + CAP);                                      // Schriftgröße wie im Bestand (tH über der Kartenmitte; die Oberkante der Anrede liegt über der verkleinerten Tafel)
      e1 = e2 * em(900, K2) / em(100, K1);                                    // gleich breit
      Wk = em(900, K2) * e2; base1 = base2 + S.lh * e2;
      const xR = dotX - dotR - S.luft; x0 = xR - Wk;
      const ziel = [(x0 + G.bx1) / 2, S.yRef, zf];
      L = (G.bx1 - x0 + 2 * S.rand) / (2 * tv * A);
      kam = kamera(f, ziel, L);
      dotR = Math.max(.05, .0065 * Math.hypot(L, dotX - ziel[0]));
    }
    halte.kontakt = { kam, x0, x1: G.bx1, W: Wk, yP, dotX, dotR };
    teil({ id: "anrede", wort: "kopf", halt: "kontakt", zeilen: [K1], wt: 100, e: e1, W: Wk, B: E.punkt(x0, base1), hi: 2 });
    teil({ id: "kopf", wort: "kopf", halt: "kontakt", zeilen: [K2], wt: 900, e: e2, W: Wk, B: E.punkt(x0, base2), hi: 3 });
    const eS = Wk / em(S.satzWt, TEXTE.satz);
    teil({ id: "satz", wort: "satz", halt: "kontakt", zeilen: [TEXTE.satz], wt: S.satzWt, e: eS, W: Wk, einpassen: true, B: E.punkt(x0, G.ky0), hi: 2 });
    // Halt links: Kontaktwege rechts der Tafel, dieselbe Kamera nach rechts gerückt
    const xL0 = G.bx1 + S.gap, eW = S.eWert, Wb = em(700, W[0].wert) * eW, eA = eW * S.artF;
    for (let i = 0; i < 3; i++) {
      const yW = S.yRef + (1 - i) * S.zeile;
      teil({ id: "art" + i, wort: "art" + i, halt: "links", i, zeilen: [W[i].art], wt: 100, e: eA, W: Wb, B: E.punkt(xL0, yW + S.artLh * eW), hi: 2 });
      teil({ id: "wert" + i, wort: "wert" + i, halt: "links", i, zeilen: [W[i].wert], wt: 700, e: eW, W: Wb, B: E.punkt(xL0, yW), hi: 2, href: W[i].href, linie: { y: yW - S.linieAb * eW, h: S.linie } });
    }
    teil({ id: "ort", wort: "ort", halt: "links", zeilen: [TEXTE.ort], wt: S.satzWt, e: eS, W: Wb, einpassen: true, B: E.punkt(xL0, S.yRef - S.zeile - S.ortAb), hi: 2 });
    const zielL = [(G.bx0 + xL0 + Wb) / 2, S.yRef, zf];
    halte.links = { kam: kamera(f, zielL, L), x0: G.bx0, x1: xL0 + Wb, W: Wb, yL: S.yRef, dotX: G.xr };
  } else {
    // Hochkant: Stapel über der Tafel in Tafelbreite (nicht gestaltet). Reihenfolge von oben: Anrede, Kopf, Satz (drei Zeilen); am Halt links: drei Paare, zuunterst der Ort.
    const Wk = G.bw, x0 = G.bx0, y0 = G.by1 + S.oben;
    const eS = Wk / Math.max(...["Derzeit habe ich Kapazität frei,", "Konditionen nenne ich Ihnen", "auf Anfrage."].map(z => em(S.satzWt, z)));
    const satzZ = ["Derzeit habe ich Kapazität frei,", "Konditionen nenne ich Ihnen", "auf Anfrage."];
    const e2 = Wk / em(900, K2), e1 = e2 * em(900, K2) / em(100, K1), base2 = y0 + 2 * S.satzLh * eS + CAP * eS + .5 * e2 + DESC * e2, base1 = base2 + S.lh * e2;
    teil({ id: "anrede", wort: "kopf", halt: "kontakt", zeilen: [K1], wt: 100, e: e1, W: Wk, B: E.punkt(x0, base1), hi: 2 });
    teil({ id: "kopf", wort: "kopf", halt: "kontakt", zeilen: [K2], wt: 900, e: e2, W: Wk, B: E.punkt(x0, base2), hi: 3 });
    teil({ id: "satz", wort: "satz", halt: "kontakt", zeilen: satzZ, wt: S.satzWt, e: eS, W: Wk, einpassen: true, lh: S.satzLh, B: E.punkt(x0, y0), hi: 2 });
    const topK = base1 + CAP * e1, zielK = [0, topK / 2, zf];
    L = (Wk + 2 * S.rand) / (2 * tv * A);
    kam = kamera(f, zielK, L);
    halte.kontakt = { kam, x0, x1: G.bx1, W: Wk, yP, dotX, dotR: Math.max(.05, .0065 * L) };
    const eW = S.eWert, eA = eW * S.artF, Wb = Wk, eO = Wk / em(S.satzWt, TEXTE.ort);
    teil({ id: "ort", wort: "ort", halt: "links", zeilen: [TEXTE.ort], wt: S.satzWt, e: eO, W: Wb, einpassen: true, B: E.punkt(x0, y0), hi: 2 });
    let yW = y0 + CAP * eO + .5 * eW + DESC * eW;
    for (let i = 2; i >= 0; i--) {
      teil({ id: "wert" + i, wort: "wert" + i, halt: "links", i, zeilen: [W[i].wert], wt: 700, e: eW, W: Wb, B: E.punkt(x0, yW), hi: 2, href: W[i].href, linie: { y: yW - S.linieAb * eW, h: S.linie } });
      teil({ id: "art" + i, wort: "art" + i, halt: "links", i, zeilen: [W[i].art], wt: 100, e: eA, W: Wb, B: E.punkt(x0, yW + S.artLh * eW), hi: 2 });
      yW += S.artLh * eW + CAP * eA + S.zeile;
    }
    const topL = yW - S.zeile;                                                // Oberkante der obersten Art
    halte.links = { kam: kamera(f, [0, topL / 2, zf], L), x0, x1: G.bx1, W: Wb, yL: S.yRef, dotX: G.xr };
  }
  // Umgrenzung der Drucke (Welt) und Bildpunkte am eigenen Halt
  const ext = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 };
  const nimm = p => { ext.x0 = Math.min(ext.x0, p[0]); ext.x1 = Math.max(ext.x1, p[0]); ext.y0 = Math.min(ext.y0, p[1]); ext.y1 = Math.max(ext.y1, p[1]); ext.z0 = Math.min(ext.z0, p[2]); ext.z1 = Math.max(ext.z1, p[2]); };
  const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k];
  for (const t of teile) {
    const n = t.zeilen.length, hoch = ((n - 1) * (t.lh || 1) + CAP) * t.e, tief = DESC * t.e;
    const ecken = [add(t.B, E.Y, -tief), add(add(t.B, E.X, t.W), E.Y, -tief), add(add(t.B, E.X, t.W), E.Y, hoch), add(t.B, E.Y, hoch)];
    ecken.forEach(nimm);
    const k = halte[t.halt].kam, b = ecken.map(p => bild(f, k, p));
    t.bild = [Math.min(...b.map(p => p[0])), Math.min(...b.map(p => p[1])), Math.max(...b.map(p => p[0])), Math.max(...b.map(p => p[1]))];
    t.px = t.e * FENSTER[f].h / (2 * k.L * tv);                              // Schrifthöhe in px am Halt (Tiefe ≈ L)
  }
  // Inhalt, wie ihn kern.js contentRect etwa misst (Tafel liegend und stehend, Blatt, alle Drucke)
  const inhalt = { x0: Math.min(ext.x0, G.bx0), x1: Math.max(ext.x1, G.bx1), z0: Math.min(ext.z0, ZB - G.by1), z1: Math.max(ext.z1, ZB + .05) };
  const box = h => [[halte[h].x0, 0, Math.min(ext.z0, ZB) - .05], [halte[h].x1, Math.max(G.by1, ext.y1) + .05, ZB + .1]];
  return {
    f, N, G, M, S, E, R, zf, teile, halte, ext, inhalt, xPc, yP, top: Math.max(G.by1, ext.y1),
    boxen: { kontakt: box("kontakt"), links: box("links") },
    sheet: { x0: Math.min(inhalt.x0, G.bx0 - 3) - 1.6, x1: Math.max(inhalt.x1, G.bx1 + 3.5) + 1.6, z0: ZB - G.by1 - 1.5, z1: ZB + 8 }
  };
}

// ---------- Tron-Weg des Punktes (Wegpunkte; tron.js rechnet die Linie): der Weg der alten Szene (kontakt.js WEG) ----------
// Eingang → geradeaus zur Tafel (liegt der Eingang nicht vor dem linken Pfosten, ein Versatz am Boden bei zJ) → vor dem linken Pfosten hinauf → Marke „geht“ an der Ecke zum Kartenrand (Halt kontakt,
// der Punkt ist der Schlusspunkt) → in der Karte ohne Linie (karte_in … karte_aus) zum Stecker xPc und hinauf zum oberen Kartenrand → im Rand der Tafel nach rechts → vor dem rechten Pfosten hinunter,
// Marke „links“ auf der Höhe der Kartenmitte (Halt links; die alte Szene hielt dort noch einmal an „geht“) → am Boden um das Ende der Tafel → Ausgang (Laufrichtung −z, Marke „ausgang“; die Rückfahrt
// zur Eröffnung hängt die Szene an, kontakt-raum.js mitHeim/heimWeg).
export function weg(f, out, inn, M = masse(f)) {
  const G = M.G, { RB, RH, RT, RK } = RADIEN, zf = M.zf, yP = M.yP, xPc = M.xPc, yA = G.ky1 + .2, yL = M.halte.links.yL;
  const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
  const A = [w(inn[0], C0, inn[1], { name: "eingang" })];
  let xl = G.xl; const dx = G.xl - inn[0];
  if (Math.abs(dx) <= G.M.pfosten / 2 - .06) xl = inn[0];
  else { const r = Math.max(.05, Math.min(RB, Math.abs(dx) / 2.2)), zJ = 2.4; A.push(w(inn[0], C0, zJ, { r }), w(G.xl, C0, zJ, { r })); }
  A.push(w(xl, C0, zf, { r: RH }), w(xl, yP, zf, { r: RT, name: "geht" }));
  const B1 = [w(G.kx0, yP, zf, { name: "karte_in", aus: true }), w(xPc, yP, zf, { r: RK }), w(xPc, G.ky1, zf, { name: "karte_aus", an: true })];
  const ex = out[0] - G.xa, xa = Math.abs(ex) < .45 && out[0] > G.bx1 + RB + .05 ? out[0] : G.xa;
  const C = [w(xPc, yA, zf, { r: RT }), w(G.xr, yA, zf, { r: RT }), w(G.xr, yL, zf, { name: "links" }), w(G.xr, C0, zf, { r: RH }), w(xa, C0, zf, { r: RB })];
  if (xa !== out[0]) { const r = Math.max(.05, Math.min(RB, Math.abs(ex) / 2.2)), zJ = Math.max(out[1] + 1.5, -G.by1 - 1.2); C.push(w(xa, C0, zJ, { r }), w(out[0], C0, zJ, { r })); }
  C.push(w(out[0], C0, out[1], { name: "ausgang" }));
  return [...A, ...B1, ...C];
}

// ---------- Insel (stationen.js) ----------
// Unverändert die Werte der ersten Runde (Commit 6569aab; Karte, Schleife, Blatt und Rückflug sind damit gerechnet). Die Szene der zweiten Runde ist kleiner und steht als Ganzes darin:
// kern.js legt die Mitte der Scheibe in die Mitte des Inhalts (+ ctr), Eingang und Ausgang ergeben sich daraus; der Weg nimmt beide entgegen (weg oben).
export const INSEL = { R: 21.5, d: { door: [-19.37, 15.95], ctr: [0, 3.57] }, n: { door: [-7.63, 7.53], ctr: [0, -9.66] }, len: LEN };
// Wo Eingang und Ausgang nach dieser Rechnung liegen (Schätzung des Inhalts, kern.js misst genau): für Rechenskripte und die Anzeige im Rezept
export function inselLage(f, M = masse(f)) {
  const c = M.inhalt, I = INSEL[f], R = INSEL.R, cx = (c.x0 + c.x1) / 2 + I.ctr[0], cz = (c.z0 + c.z1) / 2 + I.ctr[1];
  const far = Math.max(...[[c.x0 - PAD, c.z0 - PAD], [c.x0 - PAD, c.z1 + PAD], [c.x1 + PAD, c.z0 - PAD], [c.x1 + PAD, c.z1 + PAD]].map(([x, z]) => Math.hypot(x - cx, z - cz)));
  return { cx, cz, far, R, inn: [cx + I.door[0], cz + Math.sqrt(R * R - I.door[0] ** 2)], out: [cx + I.door[1], cz - Math.sqrt(R * R - I.door[1] ** 2)] };
}
