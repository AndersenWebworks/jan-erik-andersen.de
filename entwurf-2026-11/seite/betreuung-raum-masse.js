// Stellgrößen und Maße der Raumfassung der Szene betreuung (12.11.2026; Szene: betreuung-raum.js, Rezept: werkzeug/haltepunkte/betreuung-raum.mjs). Muster: neuewebsite-raum-masse.js.
// Reine Daten und Rechnung ohne three.js, ohne Browser und ohne Schrift: Szene, Rezept (Kamera) und stationen.js (Insel) rechnen dieselben Zahlen. Darum stehen die Maße des Bildschirms
// (SCHIRM) hier noch einmal: betreuung-schirm.js lädt bildschirm.js, das in Node nicht läuft.
//
// So ändern: eine Zahl in P (unten) ändern, dann `node werkzeug/haltepunkte-bauen.mjs betreuung --rezept werkzeug/haltepunkte/betreuung-raum.mjs --aus haltepunkte/betreuung-raum.js --ohne-register` im Seitenordner,
// Seite neu laden. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0.
//
// Halt titel = Plakat „Betreuung“ im Raum. Typografische Idee aus dem Inhalt: der Dienst hat drei Schritte (sichern, nachsehen, in Ordnung bringen), die Zusage wächst von Schritt zu Schritt; darum stehen die drei
// Teilsätze des Leistungssatzes als drei Zeilen untereinander, je eine Stufe eingerückt, und das Gewicht steigt (200, 450, 800). Darüber „Betreuung“ sehr fett (900) und haushoch auf dem Boden, darunter
// „und Absicherung“ hauchdünn (100) als Gegenpol. Rechts vorn der Papiermonitor mit der Plugin-Liste, auf der am Halt das Update läuft, die Seite bricht und wiederhergestellt wird (Breitbild im Ereignis des Halts titel,
// hochkant im eigenen Halt update rechts neben dem Plakat). Die rote Linie des Plakats zwischen Kopf und Sätzen ist der Weg des Punktes; am Halt steht der Punkt an ihrem rechten Ende, links vom Monitor.
// Rechnung des Plakats im Raum wie im Muster: die Kamera schaut unter el schräg auf den Boden, jede Plakatzeile py liegt in einer Tiefe (tiefen: null = steht mit der Grundlinie auf dem Boden, Zahl = Anteil an tiefe,
// die Fläche schwebt), jede Fläche steht senkrecht zur Blickachse (keine Verzerrung am Halt). Einpassen ins Bezugsfenster: FENSTER, FREI, plakatFit().
//
// Gruppen (Halte uhr, kalender, beleg): je Halt eine Gruppe rechts vom Plakat, der Punkt steht davor in z 0 bei gx. Alle Zeilen stehen auf dem Boden, zur Kamera geneigt (90° − el), in der Tiefe gestaffelt:
// die vorderste Zeile dicht hinter dem Punkt, jede weitere um luecke() dahinter, so dass keine den Fuß der dahinter liegenden verdeckt; im Bild liest man von oben nach unten = von hinten nach vorn.
// Je Gruppe eine fette Zeile (900, steht in der Fahrt dorthin auf, wie der Projektname im Muster) und dünne Zeilen davor und dahinter (blenden im Ereignis ein). Konstrukte aus Papier, wo der Inhalt sie verlangt:
// Tischuhr (Faltschachtel, Zeiger rasen „noch am selben Tag“), Aufstellkalender (die Blätter Jan bis Jun schlagen um, Texte unverändert), vier Kärtchen mit den Bildschirmfotos der betreuten Seiten.
import { TEXTE } from "./inhalt/betreuung.js";

// ---------- Stellgrößen ----------
// Formate: d = Breitbild, n = hochkant. el: Kamerahöhe in Grad (titel = Plakat, gruppe = Halte uhr/kalender/beleg, update = Monitor hochkant). kamera: Bildanteil, größte Breite, Versatz (Rezept, rahmen.mjs) der Gruppen.
// plakat: tiefe Abstand der Haltekamera zur Ankerzeile („Betreuung“) entlang der Blickachse = Maßstab (größer: alles größer gebaut, Kamera höher, Insel größer); tiefen je Ebene (null = auf dem Boden);
//   gruppeNach freier Abstand Plakat → erste Gruppe; einRand Abstand des Eingangs links neben dem Bildrand.
// monitor: k Maßstab des Geräts; Breitbild: Fuß (Scharnier) in Plakatmaß (x Mitte, y); hochkant: rechts neben dem Plakat außerhalb des Bildes (abstand zum Bildrand in Welteinheiten, y Plakatzeile des Fußes).
// g: punkt Abstand der vordersten Zeile zum Punkt, gruppe freier Abstand zwischen zwei Gruppen (so groß, dass am Halt einer Gruppe die Nachbarn außerhalb des Bildes bleiben: der Rahmen ist breiter als die Motivbox, hinten mehr als vorn), e Schriftgrößen (fett / dünn / satz / label), karte Breite der Kärtchen, spalt Abstand Konstrukt → Textspalte.
export const P = {
  d: {
    el: { titel: 28, gruppe: 24 }, kamera: { anteil: .8, maxBreite: .86, versatz: [0, .12] },
    plakat: { tiefe: 22, versatz: 0, tiefen: { kopf: null, und: null, c1: .64, c2: .52, c3: .40 }, gruppeNach: 5.0, einRand: 1.2 },
    monitor: { k: .92, x: 78.5, y: 52.6 },
    g: { punkt: 1.1, gruppe: 4.0, e: { fett: .6, duenn: .25, satz: .23, label: .19, kopf: .5 }, karte: 1.55, kartenSpalt: .22, spalt: .9 }
  },
  n: {
    el: { titel: 30, gruppe: 28, update: 10 }, kamera: { anteil: .8, maxBreite: .9, versatz: [0, .1] },
    plakat: { tiefe: 18, versatz: 0, tiefen: { kopf: null, und: null, c1: .70, c2: .56, c3: .43 }, gruppeNach: 3.5, einRand: 1.2 },
    monitor: { k: .82, abstand: .9, y: 41 },
    g: { punkt: 1.0, gruppe: 2.5, e: { fett: .5, duenn: .22, satz: .2, label: .19, kopf: .44 }, karte: 1.7, kartenSpalt: .2, spalt: .6 }
  }
};
export const FOV = { d: 32, n: 44 };                                 // senkrechtes Blickfeld in Grad (kern.js fovOf, rahmen.mjs FOV)
// Bezugsfenster des Plakats (Halt titel), CSS-px, wie im Muster: Breitbild Eriks Fenster (Seitenverhältnis 1,845), hochkant ein Handy
export const FENSTER = { d: { w: 2450, h: 1328 }, n: { w: 390, h: 844 } };
// Freie Höhe (Kopfleiste oben, ruhiger Rand unten), Grenzen der Plakatbreite im Bezugsfenster (fMax .66: das Plakat füllt rund zwei Drittel der Bildbreite, Muster)
export const FREI = { d: { oben: 68, unten: 190, fMin: .94, fMax: .66 }, n: { oben: 76, unten: 190, fMin: 1 } };
export const SPALT = .25;          // Luft zwischen dem Fuß der hinteren und der Oberkante der vorderen Zeile im Bild (Einheiten)
export const PERSP = 4;            // Grad, die für die Staffel von der Kamerahöhe abgezogen werden (nahe Zeilen werden flacher gesehen)
export const BASIS = .2;           // Grundlinie über dem Boden in Schrifthöhen (Unterlängen bleiben über dem Bogen)
export const LH = 1.2;             // Zeilenabstand mehrzeiliger Drucke (Schrifthöhen)
export const ZUGANG = 9;           // Eingang der Insel mindestens so weit vor dem Weg des Punktes (z)
export const AUSGANG_RAND = 1.5;   // der Weg biegt so weit rechts hinter der letzten Gruppe nach hinten ab
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)
const FUSS = .02;                  // Grundlinie stehender Lettern über dem Boden
const RAD = Math.PI / 180;

// Bildschirm der Plugin-Liste (betreuung-schirm.js SCHIRM: 600 × 375 Entwurfs-px auf 3,6 × 2,25 Welteinheiten; hier doppelt, weil die Datei in Node nicht lädt)
export const SCHIRM = { W: 600, H: 375, DX: 3.6, DY: 2.25 };
// Papiermonitor wie im Muster (neuewebsite-schirme.js SPEC.monitor), Anzeige = SCHIRM
export const MONITOR = { bx: .1, bt: .1, bb: .17, neck: .42, nw: .46, rad: .07 };
// Tischuhr (Faltschachtel) und Aufstellkalender (Zelt), Welteinheiten (Zahlen der alten Fassung, Uhr etwas kleiner)
export const UHR = { W: 1.7, D: .58, H: 2.1, cv: 1.57, r: .42 };
export const KAL = { CW: 2.0, L: 2.1, AL: 68 * RAD, PU0: .1, PL: 1.2 };
// Kärtchen der Belege: Bildschirmfoto 2,5 : 1 (bilder/betreuung-<name>.jpg, 1080 × 432) auf einer leicht zurückgelehnten Papierkarte
export const KARTE = { rand: .08, lean: .17, bild: { W: 540, H: 216 } };
export const BILD = { gerwing: "bilder/betreuung-gerwing.jpg", woodshed: "bilder/betreuung-woodshed.jpg", darkfortress: "bilder/betreuung-darkfortress.jpg" };

// ---------- Bauplan (Bauzustand b) ----------
// Halte: eingang 0, titel .3 (hochkant titel .2, update .3), uhr .5, kalender .7, beleg .9, ausgang .9. Fahrt zum Halt titel baut bis FAHRT_BAU.titel (Kopf steht auf, Monitor, Uhr, Kalender und Kärtchen samt Fotos
// entstehen früh und bleiben), das Ereignis blendet die drei Teilsätze ein und spielt (Breitbild) die Geschichte des Bildschirms; hochkant spielt sie im Ereignis des Halts update. Fahrt zu einer Gruppe: die fette Zeile
// steht auf (FAHRT_BAU.gruppe), das Ereignis blendet die dünnen Zeilen ein (Uhr: Zeiger rasen; Kalender: Blätter schlagen um; Belege: Satz).
export const BAU = {
  d: { eingang: 0, titel: .3, uhr: .5, kalender: .7, beleg: .9, ausgang: .9 },
  n: { eingang: 0, titel: .2, update: .3, uhr: .5, kalender: .7, beleg: .9, ausgang: .9 }
};
export const ORD = { d: ["eingang", "titel", "uhr", "kalender", "beleg", "ausgang"], n: ["eingang", "titel", "update", "uhr", "kalender", "beleg", "ausgang"] };
export const GRUPPEN = ["uhr", "kalender", "beleg"];
export const FAHRT_BAU = { titel: { d: .14, n: .12 }, gruppe: .12 };
// Sekunden der Ereignisse: titel Breitbild = Teilsätze 1,4 s + Bildschirm (Schild .5, Update 1.5, Fehler 1.3, Wiederhergestellt .7 = 4,0 s); hochkant titel nur die Teilsätze, update der Bildschirm
export const SCHIRM_SEK = { schild: .5, balken: 1.5, fehler: 1.3, heil: .7 };
const SCHIRM_GES = SCHIRM_SEK.schild + SCHIRM_SEK.balken + SCHIRM_SEK.fehler + SCHIRM_SEK.heil;
export const EREIGNIS_SEK = { titel: { d: +(1.4 + SCHIRM_GES).toFixed(2), n: 1.4 }, update: SCHIRM_GES, uhr: 2.6, kalender: 3.0, beleg: 1.8 };
export const FAHRT_SEK = { d: [3.2, 3.0, 2.6, 2.6, 2.0], n: [3.2, 2.4, 2.6, 2.6, 2.6, 2.0] };      // eingang → titel (→ update) → uhr → kalender → beleg → ausgang
// Fenster in b, Halt titel: Kopf (steht in der Fahrt auf), Teilsätze (blenden nacheinander ein), Bildschirm (Schild, Balken, Fehlerbild, Wiederhergestellt; Breitbild nach den Sätzen, hochkant im Halt update)
export function fensterTitel(f) {
  const B = BAU[f], b0 = FAHRT_BAU.titel[f], bT = B.titel;
  const rateT = (bT - b0) / EREIGNIS_SEK.titel[f], sT = 1.4 * rateT / 3;                            // drei Teilsätze in 1,4 s
  const saetze = [0, 1, 2].map(k => ({ on: b0 + sT * k + .002, fade: sT * .9 }));
  let s0, rate;
  if (f === "d") { s0 = b0 + 1.4 * rateT; rate = rateT; } else { s0 = B.titel; rate = (B.update - B.titel) / EREIGNIS_SEK.update; }
  const seg = (a, sek) => [a, +(a + sek * rate).toFixed(5)];
  const schild = seg(s0, SCHIRM_SEK.schild), balken = seg(schild[1], SCHIRM_SEK.balken), fehler = seg(balken[1], SCHIRM_SEK.fehler), heil = seg(fehler[1], SCHIRM_SEK.heil);
  return { kopf: { t0: .03, d: .08 }, und: { t0: .07, d: .06 }, saetze, schirm: { schild, balken, fehler, heil, kipp: .3 * rate } };
}
// Fenster in b der frühen Konstrukte (alle in der Fahrt zum Halt titel, unter FAHRT_BAU.titel): Gerüst, Gerät, Foto je Konstrukt i (0 Monitor, 1 Uhr, 2 Kalender, 3 … 6 Kärtchen)
export function fensterKonstrukt(f, i) {
  const ende = FAHRT_BAU.titel[f] - .005, ab = .02, n = 7, s = (ende - ab) / (n + 2), g = ab + s * i;
  return { geruest: [g, g + s * 1.2], geraet: [g + s * .8, g + s * 2.4], foto: [g + s * 2.2, g + s * 3] };
}
// Fenster in b einer Gruppe: fette Zeile(n) in der Fahrt, dünne Zeilen im Ereignis nacheinander (k = Reihenfolge im Ereignis, n = Zahl), dazu Sonderfenster (Zeiger, Blätter)
export function fensterGruppe(f, name) {
  const O = ORD[f], j = O.indexOf(name), p = BAU[f][O[j - 1]], b1 = p + FAHRT_BAU.gruppe, b = BAU[f][name], e = b - b1;
  const frei = (k, n) => ({ on: b1 + e * (.04 + .55 * k / Math.max(1, n - 1)), fade: e * .35 });
  return { p, b1, b, e, fett: { t0: p + .03, d: .07 }, frei, rasen: [b1 + e * .15, b1 + e * .9], blatt: [b1 + e * .04, b1 + e * .66] };
}

// ---------- Plakat (Halt titel) ----------
// Maße in Prozent der Plakatbreite (Breite 100): x linke Kante der Schrift, y Grundlinie(n), s Schriftgröße, wt Gewicht, lh Zeilenabstand in Schrifthöhen, zeilen von Hand gesetzt, em Breite der breitesten Zeile in em
// (Inter, Vorschubbreiten der Standardinstanz aus fonts/Inter.ttf, je Gewicht an den gemessenen Werten des Musters kalibriert, ohne Kerning: obere Grenze), h Plakathöhe, inhalt (y0 Oberkante der obersten Schrift,
// y1 Unterkante der untersten bzw. Fuß des Monitors), anker Plakatzeile in der Tiefe tiefe (Grundlinie von „Betreuung“), linie die rote Linie (y Mitte, x0 … x1, der Punkt steht am Halt bei x1).
// Teil: ebene (gemeinsame Tiefe), satz (−1 Kopf, 0 Leistungssatz, stufe = Reihenfolge), stehend (Lettern auf Scharnier am Boden, ohne Abdruck) oder freie Fläche (K.print), hi (Texturauflösung, Vielfaches von 120 px je em).
const L = TEXTE.leistung;
export const PLAKAT = {
  d: {
    h: 100 * 9 / 16, inhalt: { y0: 9.8, y1: 52.6 }, anker: 22.5, linie: { y: 36.0, x0: 6, x1: 57 },
    ebenen: { kopf: { boden: 22.5 }, und: { boden: 31.0 }, c1: {}, c2: {}, c3: {} },
    teile: [
      { id: "kopf", ebene: "kopf", satz: -1, stufe: 0, stehend: true, zeilen: ["Betreuung"], em: 5.175, x: 5.6, y: [22.5], s: 17.5, wt: 900, hi: 5 },
      { id: "und", ebene: "und", satz: -1, stufe: 1, stehend: true, zeilen: ["und Absicherung"], em: 7.241, x: 6.1, y: [31.0], s: 6.0, wt: 100, hi: 2 },
      { id: "c1", ebene: "c1", satz: 0, stufe: 0, stehend: false, zeilen: ["Vor jedem Update sichere ich Ihre Seite,"], em: 16.704, x: 6.0, y: [41.0], s: 2.5, wt: 200, hi: 2 },
      { id: "c2", ebene: "c2", satz: 0, stufe: 1, stehend: false, zeilen: ["danach sehe ich nach, ob alles noch läuft."], em: 19.757, x: 9.0, y: [46.0], s: 2.5, wt: 450, hi: 2 },
      { id: "c3", ebene: "c3", satz: 0, stufe: 2, stehend: false, zeilen: ["Hakt etwas, bringe ich es in Ordnung."], em: 17.989, x: 12.0, y: [51.0], s: 2.5, wt: 800, hi: 2 }
    ]
  },
  n: {
    h: 100 * 16 / 9, inhalt: { y0: 17.6, y1: 106.5 }, anker: 30, linie: { y: 47.0, x0: 8, x1: 72 },
    ebenen: { kopf: { boden: 30 }, und: { boden: 40 }, c1: {}, c2: {}, c3: {} },
    teile: [
      { id: "kopf", ebene: "kopf", satz: -1, stufe: 0, stehend: true, zeilen: ["Betreuung"], em: 5.175, x: 5.6, y: [30], s: 17.0, wt: 900, hi: 5 },
      { id: "und", ebene: "und", satz: -1, stufe: 1, stehend: true, zeilen: ["und Absicherung"], em: 7.241, x: 6.5, y: [40], s: 6.8, wt: 100, hi: 2 },
      { id: "c1", ebene: "c1", satz: 0, stufe: 0, stehend: false, zeilen: ["Vor jedem Update", "sichere ich Ihre Seite,"], em: 8.949, x: 6.0, y: [58, 65], s: 4.6, wt: 200, lh: 7 / 4.6, hi: 2 },
      { id: "c2", ebene: "c2", satz: 0, stufe: 1, stehend: false, zeilen: ["danach sehe ich nach,", "ob alles noch läuft."], em: 10.574, x: 9.0, y: [78, 85], s: 4.6, wt: 450, lh: 7 / 4.6, hi: 2 },
      { id: "c3", ebene: "c3", satz: 0, stufe: 2, stehend: false, zeilen: ["Hakt etwas, bringe", "ich es in Ordnung."], em: 8.977, x: 12.0, y: [98, 105], s: 4.6, wt: 800, lh: 7 / 4.6, hi: 2 }
    ]
  }
};
// Wortlaut der Teile (Prüfung in der Szene): Kopf = TEXTE.titel.d zusammengesetzt, Leistungssatz = TEXTE.leistung
export const KOPF = TEXTE.titel.d.join(" ");
export const LEISTUNG = L;

// ---------- Plakat im Raum (Rechnung wie im Muster) ----------
export function plakatFit(f) {
  const Fe = FENSTER[f], Fr = FREI[f], PL = PLAKAT[f], Aw = Fe.w / Fe.h;
  const C = PL.inhalt.y1 - PL.inhalt.y0, frei = Fe.h - Fr.oben - Fr.unten;
  const breite = Math.min(Fr.fMax || 1, Math.max(Fr.fMin, Math.min(1, frei / (C / 100 * Fe.w)))), A = Aw * breite;
  const cpx = C / 100 * breite * Fe.w, obenPx = Fr.oben + Math.max(0, (frei - cpx) / 2);
  const vMitte = 1 - 2 * (obenPx + cpx / 2) / Fe.h;
  return { breite, A, versatz: vMitte + ((PL.inhalt.y0 + PL.inhalt.y1) / 2 - PL.h / 2) * A / 50, obenPx, untenPx: Fe.h - obenPx - cpx };
}
export const monitorMasse = f => {
  const k = P[f].monitor.k, M = MONITOR, dw = SCHIRM.DX * k, dh = SCHIRM.DY * k;
  const s = { dw, dh, bx: M.bx * k, bt: M.bt * k, bb: M.bb * k, neck: M.neck * k, nw: M.nw * k, rad: M.rad * k };
  return { k, s, W: dw + 2 * s.bx, Hs: dh + s.bt + s.bb, H: s.neck + dh + s.bt + s.bb };
};
function plakatBauen(f) {
  const Q = P[f], pl = Q.plakat, PL = PLAKAT[f], fit = plakatFit(f), A = fit.A;
  const tv = Math.tan(FOV[f] / 2 * RAD), th = tv * A;
  const el = Q.el.titel * RAD, se = Math.sin(el), ce = Math.cos(el), te = Math.tan(el);
  const vv = py => pl.versatz + fit.versatz - (py - PL.h / 2) * A / 50;
  const nenn = py => se - vv(py) * tv * ce;
  const h = pl.tiefe * nenn(PL.anker);                                                        // Kamerahöhe: die Ankerzeile liegt in der Tiefe tiefe auf dem Boden
  const cz = h * (ce + vv(PL.linie.y) * tv * se) / nenn(PL.linie.y);                           // Fußpunkt der Kamera so, dass die rote Linie bei z 0 auf dem Boden liegt
  const xW = (px, d) => (px - 50) / 50 * d * th, yW = (py, d) => h - d * nenn(py), zW = (py, d) => cz - d * (ce + vv(py) * tv * se);
  const bodenD = py => h / nenn(py);                                                           // Tiefe des Bodens unter der Plakatzeile py
  const ebene = {};
  for (const [name, def] of Object.entries(PL.ebenen)) { const k = pl.tiefen[name]; ebene[name] = k == null ? (h - FUSS) / nenn(def.boden) : k * pl.tiefe; }
  const teile = PL.teile.map(def => {
    const d = ebene[def.ebene], n = def.zeilen.length, yl = def.y[n - 1], e = def.s * d * th / 50;
    const t = { ...def, d, e, n, B: [xW(def.x, d), yW(yl, d), zW(yl, d)] };                   // B: linker Punkt der Grundlinie der letzten Zeile
    if (def.stehend) { t.zb = t.B[2] + t.B[1] * te; t.base = t.B[1] / ce; }                   // Scharnier am Boden (z) und Grundlinie darüber, gemessen auf der geneigten Fläche
    else if (d > bodenD(yl) - .3) t.warn = `${def.id}: schwebt nur ${(bodenD(yl) - d).toFixed(2)} vor dem Boden (Tiefe ${d.toFixed(1)}, Boden ${bodenD(yl).toFixed(1)}); tiefen in P verkleinern`;
    return t;
  });
  const ext = { x0: 1e9, x1: -1e9, y1: 0, z0: 1e9, z1: -1e9 };
  const nimm = (x, y, z) => { ext.x0 = Math.min(ext.x0, x); ext.x1 = Math.max(ext.x1, x); ext.y1 = Math.max(ext.y1, y); ext.z0 = Math.min(ext.z0, z); ext.z1 = Math.max(ext.z1, z); };
  const X = [1, 0, 0], Y = [0, ce, -se];
  for (const t of teile) {
    const pitch = (t.lh || 1) * t.e, w = t.em * t.e; t.W = w;
    for (const [a, b] of [[0, -.25 * t.e], [w, -.25 * t.e], [w, (t.n - 1) * pitch + .8 * t.e], [0, (t.n - 1) * pitch + .8 * t.e]]) nimm(...[0, 1, 2].map(i => t.B[i] + X[i] * a + Y[i] * b));
  }
  // Monitor: Breitbild mit dem Fuß im Plakat (rechts vorn), hochkant rechts neben dem Bild (Halt update); Scharnier des Geräts (Fuß) in z, Mitte x
  const mm = monitorMasse(f), MO = Q.monitor;
  let mx, mz;
  if (f === "d") { const d = bodenD(MO.y); mx = xW(MO.x, d); mz = zW(MO.y, d); }
  else { const d = bodenD(MO.y); mz = zW(MO.y, d); mx = d * tv * FENSTER[f].w / FENSTER[f].h + MO.abstand + mm.W / 2; }
  const monitor = { x: mx, z: mz, W: mm.W, H: mm.H, Hs: mm.Hs, s: mm.s, k: mm.k, x0: mx - mm.W / 2 - .1, x1: mx + mm.W / 2 + .1, zMin: mz - .3, zMax: mz + .35, box: [[mx - mm.W / 2 - .05, 0, mz - .3], [mx + mm.W / 2 + .05, mm.H + .05, mz + .3]] };
  if (f === "d") { nimm(monitor.x0, monitor.H, monitor.zMin); nimm(monitor.x1, 0, monitor.zMax); }
  // Weg des Punktes: Linie in z 0, der Punkt steht am Halt am rechten Ende, der Eingang liegt links neben dem Bildrand
  const dW = h / nenn(PL.linie.y), xR = xW(PL.linie.x1, dW), xL = xW(PL.linie.x0, dW);
  const einX = Math.min(-dW * tv * FENSTER[f].w / FENSTER[f].h - pl.einRand, ext.x0 - PAD - .4);
  const bildUnten = cz - h * (ce - tv * se) / (se + tv * ce);                                  // Boden am unteren Bildrand (z): davor muss die Insel noch Boden haben
  nimm(xR, 0, 0);
  const Lk = pl.tiefe;
  // Plakatmaß der Monitorbreite (nur zur Kontrolle in der Anordnung): 1 % der Plakatbreite = d · th / 50 Welteinheiten an der Tiefe des Fußes
  const dM = bodenD(f === "d" ? MO.y : MO.y), monitorPct = mm.W / (dM * th / 50);
  return {
    art: "titel", fit, gx: 0, dot: xR, xL, einX, teile, h, cz, el: Q.el.titel, ang: Math.PI / 2 - el, th, tv, bildUnten, ebene, monitor, monitorPct,
    kam: { pos: [0, h, cz], ziel: [0, h - Lk * se, cz - Lk * ce], L: Lk, hx: Lk * th },
    x0: ext.x0, x1: Math.max(ext.x1, f === "n" ? monitor.x1 : -1e9), top: ext.y1, zBack: ext.z0, zMin: Math.min(ext.z0, monitor.zMin), zMax: Math.max(ext.z1, 0, monitor.zMax)
  };
}

// ---------- Gruppen ----------
// Höhe eines Drucks mit z Zeilen (kern.js printTex: Rand .1 em oben und unten, letzte Zeile 1,18 em)
export const druckH = (e, z, lh = LH) => e * (.2 + lh * (z - 1) + 1.18);
// Tiefenabstand hinter einer zur Kamera geneigten Zeile der Höhe h (Einheiten), in dem die dahinter liegende Zeile im Bild frei über ihr steht:
// die Fläche steht senkrecht zur Blickachse, ihre Höhe h erscheint im Bild wie Bodentiefe h / sin(el); PERSP und SPALT als Reserve
export const luecke = (h, el) => (h + SPALT) / Math.sin((el - PERSP) * RAD);
// em-Breiten der Zeilen (Inter, wie PLAKAT.em gemessen: obere Grenze; die Szene misst die echte Breite und meldet, wenn sie größer ist)
const EM = {
  "Wird in einem WordPress-Plugin eine Lücke bekannt,": 22.073, "Wird in einem WordPress-Plugin": 13.3, "eine Lücke bekannt,": 8.85,
  "beginnen die ersten Angriffe oft": 13.229, "beginnen die ersten": 8.0, "Angriffe oft": 5.3, "noch am selben Tag.": 10.413, "noch am": 3.95, "selben Tag.": 6.5,
  "Warten ist riskant, blindes Aktualisieren auch.": 21.303, "Warten ist riskant,": 8.6, "blindes Aktualisieren auch.": 12.8,
  "Deshalb steht Ihre Seite": 10.543, "Deshalb steht": 5.9, "Ihre Seite": 4.7, "bei mir im Kalender.": 9.909, "bei mir im": 4.9, "Kalender.": 5.1, "Sie müssen nicht daran denken.": 13.247, "Sie müssen nicht": 7.1, "daran denken.": 6.2,
  "laufend betreut": 7.622, "laufend": 3.9, "betreut": 3.8, "Gerwing,": 4.135, "seit 2023": 3.883, "Woodshed Studio,": 8.442, "Dark Fortress,": 6.492, "seit 2018": 3.706, "und viele mehr": 6.133,
  "Bei diesen Seiten fällt niemandem auf,": 16.949, "dass jemand nachsieht. Genau so soll es sein.": 20.355, "Bei diesen Seiten fällt": 10.2, "niemandem auf, dass jemand": 12.2, "nachsieht. Genau so soll es sein.": 14.5
};
const emVon = z => EM[z] !== undefined ? EM[z] : z.length * .55;
// Zeilenvorrat je Gruppe und Format: Reihenfolge = Lesefolge (hinten = oben im Bild … vorn = unten); fett steht in der Fahrt auf, der Rest blendet im Ereignis ein (reihe = Reihenfolge dort).
// wortlaut: zusammengesetzt müssen die Zeilen aller Teile wörtlich den Text ergeben (Prüfung in der Szene).
const T = TEXTE;
const ZEILEN = {
  uhr: {
    d: [
      { id: "u1", zeilen: ["Wird in einem WordPress-Plugin eine Lücke bekannt,"], wt: 200, e: "duenn", reihe: 0 },
      { id: "u2", zeilen: ["beginnen die ersten Angriffe oft"], wt: 200, e: "duenn", reihe: 1 },
      { id: "u3", zeilen: ["noch am selben Tag."], wt: 900, e: "fett", fett: true },
      { id: "u4", zeilen: ["Warten ist riskant, blindes Aktualisieren auch."], wt: 500, e: "satz", reihe: 2 }
    ],
    n: [
      { id: "u1", zeilen: ["Wird in einem WordPress-Plugin", "eine Lücke bekannt,"], wt: 200, e: "duenn", reihe: 0 },
      { id: "u2", zeilen: ["beginnen die ersten", "Angriffe oft"], wt: 200, e: "duenn", reihe: 1 },
      { id: "u3", zeilen: ["noch am", "selben Tag."], wt: 900, e: "fett", fett: true },
      { id: "u4", zeilen: ["Warten ist riskant,", "blindes Aktualisieren auch."], wt: 500, e: "satz", reihe: 2 }
    ],
    soll: T.uhr
  },
  kalender: {
    d: [
      { id: "k1", zeilen: ["Deshalb steht Ihre Seite"], wt: 300, e: "duenn", reihe: 0 },
      { id: "k2", zeilen: ["bei mir im Kalender."], wt: 900, e: "fett", fett: true },
      { id: "k3", zeilen: ["Sie müssen nicht daran denken."], wt: 200, e: "satz", reihe: 1 }
    ],
    n: [
      { id: "k1", zeilen: ["Deshalb steht", "Ihre Seite"], wt: 300, e: "duenn", reihe: 0 },
      { id: "k2", zeilen: ["bei mir im", "Kalender."], wt: 900, e: "fett", fett: true },
      { id: "k3", zeilen: ["Sie müssen nicht", "daran denken."], wt: 200, e: "satz", reihe: 1 }
    ],
    soll: T.kalender
  },
  // Belege: Kopfzeile (fett), dann die Reihe der Kärtchen mit ihren Beschriftungen (Wortpaar: Name fett über „seit …“ dünn), davor der Satz
  belegKopf: { d: [{ id: "bk", zeilen: ["laufend betreut"], wt: 900, e: "kopf", fett: true }], n: [{ id: "bk", zeilen: ["laufend", "betreut"], wt: 900, e: "kopf", fett: true }], soll: T.beleg.ueberschrift },
  belegSatz: {
    d: [{ id: "bs", zeilen: ["Bei diesen Seiten fällt niemandem auf,", "dass jemand nachsieht. Genau so soll es sein."], wt: 300, e: "satz", reihe: 0 }],
    n: [{ id: "bs", zeilen: ["Bei diesen Seiten fällt", "niemandem auf, dass jemand", "nachsieht. Genau so soll es sein."], wt: 300, e: "satz", reihe: 0 }],
    soll: T.beleg.satz
  }
};
export const WORTLAUT = Object.fromEntries(["uhr", "kalender", "belegKopf", "belegSatz"].map(k => [k, { soll: ZEILEN[k].soll, d: ZEILEN[k].d.flatMap(t => t.zeilen), n: ZEILEN[k].n.flatMap(t => t.zeilen) }]));
// Beschriftungen der Kärtchen: erstes Wort bis zum Komma fett, der Rest dünn (zwei Zeilen); ohne Komma eine dünne Zeile
export const labelZeilen = s => { const i = s.indexOf(","); return i < 0 ? [{ z: s, wt: 200 }] : [{ z: s.slice(0, i + 1), wt: 700 }, { z: s.slice(i + 1).trim(), wt: 200 }]; };

// Zeilen einer Gruppe in der Tiefe staffeln: items in Lesefolge (hinten → vorn); liefert je Zeile Schrifthöhe e, Breite w, Höhe h, Scharnier z, linke Kante x (Spalte linksbündig ab xText)
function staffeln(items, g, el, xText, zVorn) {
  const out = items.map(t => { const e = g.e[t.e], w = Math.max(...t.zeilen.map(emVon)) * e, h = druckH(e, t.zeilen.length, t.fett ? 1.08 : LH); return { ...t, e, w, h, x: xText }; });
  let z = zVorn;
  for (let k = out.length - 1; k >= 0; k--) { out[k].z = z; if (k) z -= luecke(out[k].h, el); }
  return out;
}

export function masse(f) {
  const N = f === "n", Q = P[f], el = Q.el, g = Q.g, elG = el.gruppe, sG = Math.sin(elG * RAD), cG = Math.cos(elG * RAD);
  // ----- Halt titel: Plakat samt Monitor -----
  const titel = plakatBauen(f);
  // ----- Gruppe uhr: Zeilen rechts der Uhr (Breitbild) bzw. hinter ihr (hochkant: die Uhr steht links vor der Spalte) -----
  const gruppen = [];
  const boxVon = (zeilen, extra) => {
    const b = { x0: 1e9, x1: -1e9, top: 0, zMin: 1e9, zMax: -1e9 };
    const nimm = (x0, x1, top, z0, z1) => { b.x0 = Math.min(b.x0, x0); b.x1 = Math.max(b.x1, x1); b.top = Math.max(b.top, top); b.zMin = Math.min(b.zMin, z0); b.zMax = Math.max(b.zMax, z1); };
    for (const t of zeilen) nimm(t.x, t.x + t.w, t.h * cG + .05, t.z - t.h * sG - .05, t.z + .05);
    for (const x of extra) nimm(...x);
    return b;
  };
  {
    const U = UHR, items = ZEILEN.uhr[f];
    const xText = N ? -1.9 : -2.4;
    const Z = staffeln(items, g, elG, xText, -g.punkt);
    const fett = Z.find(t => t.fett);
    // Uhr links neben der fetten Zeile (Breitbild; Front zur Kamera, Scharnier der Front auf der Tiefe der fetten Zeile) bzw. hinter der Spalte (hochkant: neben der Spalte wäre das Motiv zu breit, die Schrift unter 15 px)
    const breit = Math.max(...Z.map(t => t.w));
    const ux0 = N ? xText + (breit - U.W) / 2 : xText - g.spalt - U.W, ux1 = ux0 + U.W, uz = N ? Z[0].z - luecke(Z[0].h, elG) : fett.z + .3;
    const uhr = { x0: ux0, x1: ux1, z: uz, W: U.W, D: U.D, H: U.H };
    const b = boxVon(Z, [[ux0 - .05, ux1 + .05, U.H + .05, uz - U.D - .05, uz + .05]]);
    gruppen.push({ name: "uhr", gx: 0, zeilen: Z, uhr, ...b, box: [[b.x0, 0, b.zMin], [b.x1, b.top, Math.max(b.zMax, .05)]] });
  }
  // ----- Gruppe kalender: Zeilen rechts des Kalenders -----
  {
    const C = KAL, items = ZEILEN.kalender[f];
    const xText = N ? -1.7 : -2.2;
    const Z = staffeln(items, g, elG, xText, -g.punkt);
    const fett = Z.find(t => t.fett);
    const tief = 2 * C.L * Math.cos(C.AL), hoch = C.L * Math.sin(C.AL), breit = Math.max(...Z.map(t => t.w));
    // Kalender links neben der fetten Zeile (Breitbild) bzw. hinter der Spalte (hochkant, wie die Uhr); kz = Scharnier der Vorderseite (Fuß des Zelts), das Zelt reicht um tief nach hinten
    const kx0 = N ? xText + (breit - C.CW) / 2 : xText - g.spalt - C.CW, kx1 = kx0 + C.CW, kz = N ? Z[0].z - luecke(Z[0].h, elG) : fett.z + .4;
    const kal = { x0: kx0, x1: kx1, z: kz, CW: C.CW, L: C.L, AL: C.AL, tief, hoch };
    const b = boxVon(Z, [[kx0 - .05, kx1 + .05, hoch + C.PL * .5, kz - tief - .4, kz + .05]]);            // Blätter schlagen über den Rücken (etwas höher und weiter hinten)
    gruppen.push({ name: "kalender", gx: 0, zeilen: Z, kal, ...b, box: [[b.x0, 0, b.zMin], [b.x1, b.top, Math.max(b.zMax, .05)]] });
  }
  // ----- Gruppe beleg: Satz vorn, davor der Punkt; dahinter die Reihe der Kärtchen (hochkant zwei Reihen zu zwei) mit Beschriftung, hinten die Kopfzeile -----
  {
    const K = KARTE, CW = g.karte, IW = CW - 2 * K.rand, IH = IW / 2.5, CH = IH + 2 * K.rand, cols = N ? 2 : 4, rows = N ? 2 : 1;
    const satz = staffeln(ZEILEN.belegSatz[f], g, elG, 0, -g.punkt)[0];
    const eL = g.e.label, lhL = 1.08;
    const labels = T.beleg.schildchen.map((s, i) => { const zl = labelZeilen(s.text); return { i, bild: s.bild, zeilen: zl, e: eL, w: Math.max(...zl.map(q => emVon(q.z))) * eL, h: druckH(eL, zl.length, lhL) }; });
    const hLab = Math.max(...labels.map(l => l.h));
    const reiheW = cols * CW + (cols - 1) * g.kartenSpalt, xRow = -reiheW / 2;
    satz.x = xRow + (reiheW - satz.w) / 2;                                                                 // Satz mittig unter der Reihe
    // Tiefen: Satz (vorn) → Beschriftung Reihe r → Kärtchen Reihe r (Karte lehnt zurück: Höhe CH · cos lean) → … → Kopfzeile
    const hKarte = CH * Math.cos(K.lean);
    let z = satz.z - luecke(satz.h, elG);
    const reihen = [];
    for (let r = rows - 1; r >= 0; r--) {                                                                  // hochkant: Reihe 1 (Karten 2, 3) vorn, Reihe 0 (Karten 0, 1) dahinter
      const zLab = z, zKarte = zLab - luecke(hLab, elG); z = zKarte - luecke(hKarte + .1, elG);
      reihen.unshift({ r, zLab, zKarte });
    }
    const kopf = staffeln(ZEILEN.belegKopf[f], g, elG, 0, z)[0];
    kopf.x = xRow + (reiheW - kopf.w) / 2;
    const karten = labels.map(l => {
      const r = Math.floor(l.i / cols), c = l.i % cols, R = reihen[r], x0 = xRow + c * (CW + g.kartenSpalt);
      return { ...l, r, c, x0, x1: x0 + CW, zKarte: R.zKarte, zLab: R.zLab, xLab: x0 + (CW - l.w) / 2, CW, CH, IW, IH };
    });
    const zeilen = [kopf, satz];
    const extra = karten.map(k => [k.x0, k.x1, hKarte + .05, k.zKarte - CH * Math.sin(K.lean) - .1, k.zKarte + .05]);
    for (const k of karten) extra.push([k.xLab, k.xLab + k.w, k.h * cG, k.zLab - k.h * sG - .05, k.zLab + .05]);
    const b = boxVon(zeilen, extra);
    gruppen.push({ name: "beleg", gx: 0, zeilen, karten, kopf, satz, CW, CH, IW, IH, ...b, box: [[b.x0, 0, b.zMin], [b.x1, b.top, Math.max(b.zMax, .05)]] });
  }
  // ----- Lage nebeneinander: Plakat (samt Monitor), dann die Gruppen; der Punkt steht an den Halten bei gx -----
  let rechts = titel.x1;
  gruppen.forEach((G, i) => { G.gx = rechts + (i ? g.gruppe : Q.plakat.gruppeNach) - G.x0; rechts = G.gx + G.x1; });
  const alle = [titel, ...gruppen];
  const inhalt = { x0: titel.x0, x1: rechts, z0: Math.min(...alle.map(G => G.zMin)), z1: Math.max(...alle.map(G => G.zMax)) };
  // Motivboxen der Halte (Szenenkoordinaten): Plakat samt Punkt; Gruppen samt Punkt davor; Monitor (hochkant)
  const boxen = { titel: [[titel.x0, 0, titel.zMin - .05], [titel.x1, titel.top + .05, titel.zMax + .05]], update: titel.monitor.box };
  for (const G of gruppen) boxen[G.name] = [[G.gx + G.box[0][0], 0, G.box[0][2]], [G.gx + G.box[1][0], G.box[1][1], G.box[1][2]]];
  const dots = { titel: titel.dot, update: titel.monitor.x };
  for (const G of gruppen) dots[G.name] = G.gx;
  return {
    N, Q, el, titel, gruppen, inhalt, boxen, dots, xExit: rechts + AUSGANG_RAND,
    zugang: Math.max(ZUGANG, inhalt.z1 + PAD + .5, titel.bildUnten + 1.5),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: inhalt.z0 - PAD - .6, z1: inhalt.z1 + PAD }, top: Math.max(...alle.map(G => G.top))
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte so, dass der Eingang kurz vor dem Punkt des Halts titel liegt und die Inhalte beider Formate hineinpassen ----------
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.titel.einX - cx)), ctrZ = M.zugang - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 14; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80) };
})();
