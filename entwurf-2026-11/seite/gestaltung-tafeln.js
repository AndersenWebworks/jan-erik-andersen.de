// Satz der Tafeln der Szene „gestaltung“ (Szene 5): wo auf jeder Tafel Bild, Bildunterschrift und Satz stehen, je Format (Breitbild d, hochkant n).
// Reine Rechnung ohne three.js; staffelei.js baut daraus die Drucke, inhalt/gestaltung.js prüft damit, dass nichts über seine Fläche ragt.
// Texte kommen aus inhalt/gestaltung.js, hier stehen nur Maße. Koordinaten auf einer Tafel: u von links nach rechts, v von der Oberkante (Klemme) nach unten, in Welteinheiten.
// Textblock: { key, lines, e (Schriftgröße, em), font ("grotesk" | "marke"), lh (Zeilenabstand in em), track, col, u (linke Kante), b1 (erste Grundlinie) }.
// mess(text, font, track) liefert die Breite in em (wie printTex im Kern: Schibsted Grotesk 500 bzw. Newsreader N4 380).
export const MASSE = {
  // Tafel (Breitbild quer, hochkant hoch), Rand, Schriftgrößen (so gewählt, dass im Bild jede Schrift mindestens 15 px groß ist, gemessen in 1366 × 768 bis 1920 × 1080 und 390 × 844): Satz (s), Titel der Bildunterschrift (t), Angabe (a), Leistungssatz in der Marke (m) und darunter (m2)
  d: { SW: 3.44, SH: 2.78, M: .24, eS: .128, eT: .125, eA: .121, eM: .23, eM2: .135, lh: 1.36 },
  n: { SW: 2.3, SH: 3.3, M: .17, eS: .144, eT: .135, eA: .133, eM: .2, eM2: .148, lh: 1.34 }
};
// Seitenverhältnis Breite : Höhe der Bilder (bilder/staffelei-*.jpg, bilder/gestaltung-seite-*.jpg)
export const IAR = { plakat: 1109 / 1600, novum: 1109 / 1600, audi: 1600 / 1130, seite_d: 1600 / 1000, seite_n: 624 / 1350 };
const CAP = .74, DESC = .24;                         // Versalhöhe und Unterlänge in em (Schibsted Grotesk, gerundet), für Ober- und Unterkante eines Blocks

// Zeilen nach Breite umbrechen (Wort für Wort; ein Wort, das allein zu breit ist, steht allein)
export function umbruch(text, e, breite, mess, font = "grotesk", track = 0) {
  const w = text.split(/\s+/).filter(Boolean), out = [];
  let cur = "";
  for (const x of w) { const t = cur ? cur + " " + x : x; if (!cur || mess(t, font, track) * e <= breite) cur = t; else { out.push(cur); cur = x; } }
  if (cur) out.push(cur);
  return out;
}
const block = (key, lines, e, o) => ({ key, lines, e, font: o.font || "grotesk", lh: o.lh || 1.36, track: o.track || 0, col: o.col, u: o.u, b1: o.b1, align: o.align });
export const oben = B => B.b1 - CAP * B.e;
export const unten = B => B.b1 + (B.lines.length - 1) * B.lh * B.e + DESC * B.e;
export const breiteVon = (B, mess) => Math.max(...B.lines.map(l => mess(l, B.font, B.track))) * B.e;
const GRAU = "#5f5f63";

// Bildunterschrift (Titel und Angabe, zweistufig) mit Oberkante bei v0 bzw. Unterkante bei v1
// (Titel und Angabe brechen um, wenn die Breite nicht reicht)
function unterschrift(T, m, u, v, vonUnten, mess, breite = 9) {
  const lt = umbruch(T.titel, m.eT, breite, mess), la = umbruch(T.angabe, m.eA, breite, mess), L = 1.3;
  const hT = (lt.length - 1) * L * m.eT, hA = (la.length - 1) * L * m.eA, b2off = hT + L * m.eT;     // b2off: erste Grundlinie der Angabe unter der ersten des Titels
  const b1 = vonUnten ? v - DESC * m.eA - hA - b2off : v + CAP * m.eT;
  return [block("titel", lt, m.eT, { u, b1, lh: L }), block("angabe", la, m.eA, { u, b1: b1 + b2off, col: GRAU, lh: L })];
}

// Alle Tafeln eines Formats. T = TEXTE (inhalt/gestaltung.js). Ergebnis je Tafel: { w, h, x0 (linke Kante der Tafel in Szenen-x, mittig 0 = Mitte der Staffelei), bilder: [{ id, u, v, w, h }], texte: [Block], rahmen: [[u0, v0, u1, v1]] }
export function tafeln(N, T, mess) {
  const m = MASSE[N ? "n" : "d"], { SW, SH, M } = m, X0 = -SW / 2;
  const t = {};
  // Deckblatt: Leistungssatz, erster Satz in der Marke, zweiter in Grotesk; Breitbild links neben der Skizze, hochkant darüber (die Skizze rechnet staffelei.js in die freie Fläche)
  {
    const colW = N ? SW - 2 * M : SW * .55 - M;
    const l1 = umbruch(T.leistung.satz1, m.eM, colW, mess, "marke", -.018), l2 = umbruch(T.leistung.satz2, m.eM2, colW, mess);
    const lh1 = 1.12, gap = .55 * m.eM, h = CAP * m.eM + (l1.length - 1) * lh1 * m.eM + .2 * m.eM + gap + CAP * m.eM2 + (l2.length - 1) * m.lh * m.eM2 + DESC * m.eM2;
    const top = N ? M + .16 : (SH - h) / 2 - .04;
    const b1 = top + CAP * m.eM, b2 = b1 + (l1.length - 1) * lh1 * m.eM + .2 * m.eM + gap + CAP * m.eM2;
    const A = block("satz1", l1, m.eM, { font: "marke", lh: lh1, track: -.018, u: M + (N ? 0 : .08), b1 }), B = block("satz2", l2, m.eM2, { u: M + (N ? 0 : .08), b1: b2 });
    t.deck = { w: SW, h: SH, x0: X0, bilder: [], texte: [A, B], skizze: N ? [M, unten(B) + .3, SW - M, SH - .24] : [SW * .6, .3, SW - .26, SH - .3] };
  }
  // Plakat (Take the Gloves Off): Breitbild Bild links in voller Höhe, Bildunterschrift rechts unten, bündig mit der Unterkante des Bildes; hochkant Bild oben, Unterschrift darunter
  {
    const P = T.plakat;
    if (!N) {
      const h = SH - 2 * M - .38, w = h * IAR.plakat, u = M + w + .26, v = (SH - h) / 2;
      t.plakat = { w: SW, h: SH, x0: X0, bilder: [{ id: "plakat", u: M, v, w, h }], texte: unterschrift(P, m, u, v + h, true, mess, SW - M - u) };
    } else {
      // erst die Unterschrift setzen (sie darf umbrechen), dann bekommt das Bild die übrige Höhe
      const probe = unterschrift(P, m, M, 0, false, mess, SW - 2 * M), capH = unten(probe[1]) + .14;
      const h = Math.min(SH - 2 * M - capH, (SW - 2 * M) / IAR.plakat), w = h * IAR.plakat;
      t.plakat = { w: SW, h: SH, x0: X0, bilder: [{ id: "plakat", u: M, v: M, w, h }], texte: unterschrift(P, m, M, M + h + .14, false, mess, SW - 2 * M) };
    }
  }
  // NOVUM und „100 Jahre Audi“: zwei Tafeln in einem Bild. Die NOVUM-Tafel ist ganz groß, die Audi-Tafel kleiner und klappt danach über ihren freien Teil
  // (Breitbild rechts, als Diptychon: beide Bilder unten bündig, Bildunterschriften auf einer Grundlinie; hochkant oben, NOVUM darunter mit der Unterschrift daneben)
  {
    const W = T.werke;
    if (!N) {
      const xa = 1.66, wa = SW - .12 - xa, ma = .12, aw = wa - 2 * ma, ah = aw / IAR.audi;
      const nw = xa - .16 - M, nh = nw / IAR.novum, bot = M + nh;
      const capV = bot + .12;
      t.novum = { w: SW, h: SH, x0: X0, bilder: [{ id: "novum", u: M, v: M, w: nw, h: nh }], texte: unterschrift(W.novum, m, M, capV, false, mess, xa - .12 - M) };
      const capA = unterschrift(W.audi, m, ma, capV, false, mess, wa - 2 * ma), ha = unten(capA[1]) + ma + .02;
      t.audi = { w: wa, h: ha, x0: X0 + xa, bilder: [{ id: "audi", u: ma, v: bot - ah, w: aw, h: ah }], texte: capA };
    } else {
      const ma = .1, wa = SW - .2, aw = wa - 2 * ma, ah = aw / IAR.audi;
      const capA = unterschrift(W.audi, m, ma, ma + ah + .12, false, mess, wa - 2 * ma), ha = unten(capA[1]) + ma + .02;
      const v0 = ha + .16, nh = SH - M - v0, nw = nh * IAR.novum;
      t.audi = { w: wa, h: ha, x0: X0 + .1, bilder: [{ id: "audi", u: ma, v: ma, w: aw, h: ah }], texte: capA };
      t.novum = { w: SW, h: SH, x0: X0, bilder: [{ id: "novum", u: M, v: v0, w: nw, h: nh }], texte: unterschrift(W.novum, m, M + nw + .16, v0 + nh, true, mess, SW - M - (M + nw + .16)) };
    }
  }
  // Diese Website: Bildschirmfoto (Breitbild quer, hochkant das Hochkantfoto), darunter „Diese Website“ und rechts bündig der Link „Kontakt“
  {
    const S = T.seite, id = N ? "seite_n" : "seite_d", capH = 1.3 * m.eT + .12;
    let h = SH - 2 * M - capH - .1, w = h * IAR[id];
    if (w > SW - 2 * M) { w = SW - 2 * M; h = w / IAR[id]; }
    const u = N ? (SW - w) / 2 : M, b1 = M + h + .14 + CAP * m.eT;
    // Titel und Link auf einer Grundlinie: links und rechts bündig mit dem Rand der Tafel (hochkant ist das Bild schmaler als die Zeile)
    const titel = block("titel", [S.titel], m.eT, { u: M, b1 }), link = block("link", [S.link], m.eT, { u: SW - M, b1, align: "r" });
    t.seite = { w: SW, h: SH, x0: X0, bilder: [{ id, u, v: M, w, h }], texte: [titel, link] };
  }
  return t;
}

// Schriftbrett unter der Ablage (hängt an ihrer Vorderkante): der Satz des Haltes, je Halt einer, links bündig, senkrecht mittig. B = Breite des Bretts
export function brett(N, T, mess, B) {
  const m = MASSE[N ? "n" : "d"], pad = N ? .12 : .16, w = B - 2 * pad, e = m.eS;
  const saetze = { plakat: T.plakat.satz, werke: T.werke.satz, seite: T.seite.satz };
  const lines = Object.fromEntries(Object.entries(saetze).map(([k, s]) => [k, umbruch(s, e, w, mess)]));
  const nMax = Math.max(...Object.values(lines).map(l => l.length));
  const H = pad * 1.5 + CAP * e + (nMax - 1) * m.lh * e + DESC * e;
  const texte = Object.entries(lines).map(([k, l]) => { const hB = CAP * e + (l.length - 1) * m.lh * e + DESC * e; return block(k, l, e, { u: pad, b1: (H - hB) / 2 + CAP * e }); });
  return { w: B, h: H, texte, nMax };
}

// Mess-Funktion für den Browser (gleiche Schriften wie printTex im Kern)
export function messer() {
  const x = document.createElement("canvas").getContext("2d"), EM = 120, cache = new Map();
  return (text, font = "grotesk", track = 0) => {
    const k = font + "|" + track + "|" + text; if (cache.has(k)) return cache.get(k);
    x.font = font === "marke" ? `380 ${EM}px "Newsreader N4", "Newsreader", serif` : `500 ${EM}px "Schibsted Grotesk"`;
    x.letterSpacing = track ? (track * EM) + "px" : "0px";
    const w = x.measureText(text).width / EM; cache.set(k, w); return w;
  };
}
