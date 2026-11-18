// Satz der Tafeln der Szene „gestaltung“ (Szene 5): wo auf jeder Tafel Bildfläche, Tafelschrift und Satz stehen, je Format (Breitbild d, hochkant n). Umbau 10.11.2026:
// vier gleich große Tafeln (deck, novum, audi, plakat) im Typosystem der Seite (raumtext.js: titel Georgia, text Inter, eyebrow JetBrains Mono in Versalien mit rotem Punkt).
// Reine Rechnung ohne three.js; staffelei.js baut daraus die Drucke, inhalt/gestaltung.js prüft damit, dass nichts über seine Fläche ragt.
// Texte kommen aus inhalt/gestaltung.js, hier stehen nur Maße. Koordinaten auf einer Tafel: u von links nach rechts, v von der Oberkante (Klemme) nach unten, in Welteinheiten.
// Textblock: { key, art ("titel" | "text" | "eyebrow"), lines, e (Schriftgröße, em), lh (Zeilenabstand in em), track (em), u (linke Kante), b1 (erste Grundlinie), align }.
// mess(text, art, track) liefert die Breite in em (wie printTex im Kern mit denselben Schriftfamilien und Gewichten wie raumtext.js, TYPO).
//
// Aufbau einer Werktafel (novum, audi, plakat): oben links der Kicker (angabe, Versalien), darunter der Titel; Breitbild darunter links die Bildfläche (Spalte PW) und rechts der Satz,
// hochkant darunter der Satz über die ganze Breite und unten die Bildfläche. Die Bildfläche trägt das Bild der Arbeit oder, solange es fehlt, eine typografische Tafel (staffelei.js, drawWork).
export const MASSE = {
  // Tafel (Breitbild quer, hochkant hoch), Rand M, Schriftgrößen je Art (so gewählt, dass im Bild jede Schrift mindestens 15 px groß ist; raumtext misst am Bildschirm: Breitbild 1440 × 900 Werktafeln
  // rund 200 px je Einheit, Deckblatt 165, hochkant rund 125; gemessen 10.11.2026),
  // Bildspalte PW (Breitbild), Mindestgrößen je Art (inhalt-pruefen), Zeilenabstände wie raumtext.js (titel 1.2, text etwas enger als 1.55: Absatz auf einer Tafel)
  d: { SW: 3.44, SH: 2.78, M: .24, PW: 1.0, e: { titel: .24, text: .125, eyebrow: .115, satz1: .23, satz2: .135 }, min: { titel: .2, text: .115, eyebrow: .11 } },
  n: { SW: 2.3, SH: 3.7, M: .17, PW: 0, e: { titel: .22, text: .13, eyebrow: .13, satz1: .21, satz2: .15 }, min: { titel: .19, text: .125, eyebrow: .125 } }
};
export const LH = { titel: 1.2, text: 1.5, eyebrow: 1.3 };
// Laufweite je Art wie raumtext.js (TYPO): titel −.01, text 0, eyebrow .06 em
export const TRACK = { titel: -.01, text: 0, eyebrow: .06 };
// Seitenverhältnis Breite : Höhe der Bildflächen: wie die Dateien bilder/staffelei-*.jpg, damit ein später eingesetztes Bild dieselbe Fläche füllt
export const IAR = { plakat: 1109 / 1600, novum: 1109 / 1600, audi: 1600 / 1130 };
// Versalhöhe und Unterlänge in em je Art (Georgia, Inter, JetBrains Mono Versalien; gerundet), für Ober- und Unterkante eines Blocks
const METRIK = { titel: { cap: .69, desc: .22 }, text: { cap: .73, desc: .24 }, eyebrow: { cap: .73, desc: .12 } };
const VERSAL = l => l.toLocaleUpperCase("de-DE");           // wie typoZeilen("eyebrow", …) in raumtext.js

// Zeilen nach Breite umbrechen (Wort für Wort; ein Wort, das allein zu breit ist, steht allein)
export function umbruch(text, e, breite, mess, art = "text", track = TRACK[art] || 0) {
  const w = text.split(/\s+/).filter(Boolean), out = [];
  let cur = "";
  for (const x of w) { const t = cur ? cur + " " + x : x; if (!cur || mess(t, art, track) * e <= breite) cur = t; else { out.push(cur); cur = x; } }
  if (cur) out.push(cur);
  return out;
}
const block = (key, art, lines, e, o) => ({ key, art, lines, e, lh: o.lh || LH[art], track: TRACK[art] || 0, u: o.u, b1: o.b1, align: o.align });
export const oben = B => B.b1 - METRIK[B.art].cap * B.e;
export const unten = B => B.b1 + (B.lines.length - 1) * B.lh * B.e + METRIK[B.art].desc * B.e;
export const breiteVon = (B, mess) => Math.max(...B.lines.map(l => mess(l, B.art, B.track))) * B.e;

// Tafelschrift einer Werktafel: Kicker (angabe, Versalien, roter Punkt davor: Einzug 1,17 em wie printTex) und Titel darunter, Oberkante des Kickers bei v0; liefert die Blöcke und die Unterkante
function kopf(T, m, u, v0, breite, mess) {
  const eK = m.e.eyebrow, eT = m.e.titel;
  const lk = umbruch(VERSAL(T.angabe), eK, breite - 1.17 * eK, mess, "eyebrow"), lt = umbruch(T.titel, eT, breite, mess, "titel");
  const b1 = v0 + METRIK.eyebrow.cap * eK;
  const K = block("angabe", "eyebrow", lk, eK, { u, b1 });
  const b2 = unten(K) + .14 + METRIK.titel.cap * eT;
  const Ti = block("titel", "titel", lt, eT, { u, b1: b2 });
  return { texte: [K, Ti], unten: unten(Ti) };
}
// Bildfläche in eine Spalte (Breite w, Höhe h) einpassen, oben links anschlagen
const flaeche = (id, iar, u, v, w, h, zeichen) => { const bw = Math.min(w, h * iar), bh = bw / iar; return { id, u, v, w: bw, h: bh, zeichen }; };

// Alle Tafeln eines Formats. T = TEXTE (inhalt/gestaltung.js). Ergebnis je Tafel: { w, h, x0 (linke Kante der Tafel in Szenen-x, mittig 0 = Mitte der Staffelei), bilder: [{ id, u, v, w, h, zeichen }], texte: [Block], skizze? }
export function tafeln(N, T, mess) {
  const m = MASSE[N ? "n" : "d"], { SW, SH, M } = m, X0 = -SW / 2, innen = SW - 2 * M;
  const t = {};
  // Deckblatt: Leistungssatz, erster Satz als Titel (Georgia), zweiter als Text (Inter); Breitbild links neben der Skizze, hochkant darüber (die Skizze rechnet staffelei.js in die freie Fläche)
  {
    const e1 = m.e.satz1, e2 = m.e.satz2, colW = N ? innen : SW * .55 - M;
    const l1 = umbruch(T.leistung.satz1, e1, colW, mess, "titel"), l2 = umbruch(T.leistung.satz2, e2, colW, mess, "text");
    const lh1 = 1.15, gap = .5 * e1, h = METRIK.titel.cap * e1 + (l1.length - 1) * lh1 * e1 + METRIK.titel.desc * e1 + gap + METRIK.text.cap * e2 + (l2.length - 1) * LH.text * e2 + METRIK.text.desc * e2;
    const top = N ? M + .14 : (SH - h) / 2 - .04, u = M + (N ? 0 : .06);
    const b1 = top + METRIK.titel.cap * e1, b2 = b1 + (l1.length - 1) * lh1 * e1 + METRIK.titel.desc * e1 + gap + METRIK.text.cap * e2;
    const A = block("satz1", "titel", l1, e1, { lh: lh1, u, b1 }), B = block("satz2", "text", l2, e2, { u, b1: b2 });
    t.deck = { w: SW, h: SH, x0: X0, bilder: [], texte: [A, B], skizze: N ? [M, unten(B) + .3, SW - M, SH - .24] : [SW * .6, .3, SW - .26, SH - .3] };
  }
  // Werktafeln
  for (const k of ["novum", "audi", "plakat"]) {
    const W = T[k], K = kopf(W, m, M, M, innen, mess), texte = [...K.texte];
    if (!N) {
      // Breitbild: Bildspalte links (PW breit), Satz rechts daneben, beide mit derselben Oberkante
      const vR = K.unten + .22, uT = M + m.PW + .26, wT = SW - M - uT, hMax = SH - M - vR;
      const lt = umbruch(W.text, m.e.text, wT, mess, "text");
      texte.push(block("text", "text", lt, m.e.text, { u: uT, b1: vR + METRIK.text.cap * m.e.text }));
      t[k] = { w: SW, h: SH, x0: X0, bilder: [flaeche(k, IAR[k], M, vR, m.PW, hMax, W.zeichen)], texte };
    } else {
      // hochkant: Satz über die ganze Breite, darunter die Bildfläche in der übrigen Höhe
      const vT = K.unten + .2, lt = umbruch(W.text, m.e.text, innen, mess, "text");
      const Tx = block("text", "text", lt, m.e.text, { u: M, b1: vT + METRIK.text.cap * m.e.text });
      texte.push(Tx);
      const vB = unten(Tx) + .24, hB = SH - M - vB;
      t[k] = { w: SW, h: SH, x0: X0, bilder: [flaeche(k, IAR[k], M, vB, innen, hB, W.zeichen)], texte };
    }
  }
  return t;
}

// Mess-Funktion für den Browser (gleiche Schriften wie printTex im Kern bzw. raumtext.js, TYPO): art "titel" | "text" | "eyebrow" | "grotesk" | "marke"
const FONT = {
  titel: '400 120px Georgia, "Times New Roman", serif',
  text: '400 120px "Inter", system-ui, sans-serif',
  eyebrow: '500 120px "JetBrains Mono", ui-monospace, monospace',
  grotesk: '500 120px "Schibsted Grotesk"',
  marke: '380 120px "Newsreader N4", "Newsreader", serif'
};
export function messer() {
  const x = document.createElement("canvas").getContext("2d"), EM = 120, cache = new Map();
  return (text, art = "text", track = 0) => {
    const k = art + "|" + track + "|" + text; if (cache.has(k)) return cache.get(k);
    x.font = FONT[art] || FONT.text;
    x.letterSpacing = track ? (track * EM) + "px" : "0px";
    const w = x.measureText(text).width / EM; cache.set(k, w); return w;
  };
}
