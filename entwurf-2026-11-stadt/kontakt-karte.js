// Kontaktkarte der Szene „kontakt“: Inhalt der beiden Bildschirmflächen für bildschirm.js (Elementlisten in Entwurfs-px). Texte: inhalt/kontakt.js, Maße: kontakt-mass.js. Hier nur Layout.
// Die Karte trägt drei Dinge: die Überschrift (Druck im Modell, kontakt.js), den Satz darunter (Fläche „satz“) und die Kontaktwege (Fläche „wege“, auf dem Blatt der Klappkarte).
// Am Halt liegen Satz und Kontaktwege als echtes HTML auf der Karte (scharf, Links bedienbar), unterwegs als Textur. Gestaltung wie das Kontaktblatt der Kopfzeile (index.html): feine Trennlinien,
// links die Art (gedämpft), rechts der Wert (kräftig) mit roter Unterstreichung; hochkant steht die Art über dem Wert. Kein Hintergrund: das Papier der Karte ist das Modell.
// Zustand der Fläche „wege“: { lnk: [0 … 1] je Kontaktweg } = Fortschritt der roten Unterstreichung (Halt 9.2: die Zeilen werden zu Links).
import { breite, umbrechen } from "./bildschirm.js";
import { TEXTE as T } from "./inhalt/kontakt.js";
import { MASS, ROT } from "./kontakt-mass.js";
import { befund } from "./inhalt/befund.js";

const TEXT = "#303033", GRAU = "#66666a", LINIE = "rgba(48,48,51,.16)";
// Skalierung Entwurfs-px → Bildschirmpixel am Halt (für Mindestschrift und Tippfläche gerechnet; gemessen mit werkzeug/haltepunkte-pruefen.mjs: Breitbild 1440 × 900, hochkant 390 × 844)
export const KONTAKT_SK = { d: 1.18, n: .98 };
export const FLAECHEN = { d: { satz: { W: MASS.d.satz.W, H: MASS.d.satz.H }, wege: { W: MASS.d.wege.W, H: MASS.d.wege.H } }, n: { satz: { W: MASS.n.satz.W, H: MASS.n.satz.H }, wege: { W: MASS.n.wege.W, H: MASS.n.wege.H } } };
const tx = (x, y, z, wt, c, s, o = {}) => ({ t: "x", x, y, z, wt, c, s, ff: "inter", tr: 0, al: "l", ...o });

function satzZeilen(f) { const S = MASS[f].satz; return umbrechen(T.satz, S.z, S.wt, "inter", S.W); }
// Zeilen der Kontaktwege: Lage je Zeile (in der Fläche „wege“)
function zeilen(f) {
  const Z = MASS[f].zeilen;
  return [...T.wege.map((w, i) => ({ ...w, i, top: Z.y0 + i * Z.h })), { ort: T.ort, i: T.wege.length, top: Z.y0 + T.wege.length * Z.h }];
}
export function layout(name, z = {}, f = "d") {
  const M = MASS[f], els = [];
  if (name === "satz") {
    const S = M.satz;
    satzZeilen(f).forEach((l, i) => els.push(tx(0, S.lh * (i + 1) - (S.lh - S.z) / 2 - 2, S.z, S.wt, TEXT, l)));
    return els;
  }
  const Z = M.zeilen, lnk = z.lnk || [], links = [];
  for (const r of zeilen(f)) {
    els.push({ t: "r", x: Z.x0, y: r.top, w: Z.x1 - Z.x0, h: 1, f: LINIE });
    if (r.ort) { els.push(tx(Z.x0, r.top + (Z.stapel ? Z.base + 12 : Z.base), Z.zOrt, 400, GRAU, r.ort)); continue; }
    const yW = r.top + (Z.stapel ? Z.base2 : Z.base), ww = breite(r.wert, Z.zWert, 500, "inter");
    els.push(tx(Z.x0, r.top + Z.base, Z.zArt, 400, GRAU, r.art));
    els.push(tx(Z.wertX, yW, Z.zWert, 500, TEXT, r.wert));
    const p = Math.max(0, Math.min(1, lnk[r.i] || 0));
    if (p > 0) els.push({ t: "r", x: Z.wertX, y: yW + 5, w: ww * p, h: 1.6, f: ROT });
    // Link: die ganze Zeile (Art und Wert), Höhe der Zeile; nur im HTML (unsichtbare Trefferfläche, Fokusrahmen per CSS aus bildschirm.js)
    links.push({ t: "a", x: Z.x0 - 8, y: r.top + 2, w: Z.x1 - Z.x0 + 16, h: Z.h - 3, href: r.href, ...(/^https?:/.test(r.href) ? { target: "_blank", rel: "noopener" } : {}), label: `${r.art}: ${r.wert}` });
  }
  return [...els, ...links];
}
// Zustände für die Prüfung auf Überlauf
export function zustaende(name) { return name === "satz" ? [{}] : [{ lnk: [0, 0, 0] }, { lnk: [.5, .5, .5] }, { lnk: [1, 1, 1] }]; }

// Prüfhilfe (werkzeug/inhalt-pruefen.mjs kontakt): Satz passt in seine Fläche, Werte und Arten in ihre Spalten, Mailadresse ohne Umbruch, Tippflächen groß genug (hochkant mindestens 44 px im Bild),
// keine Schrift unter 15 px im Bild (bei KONTAKT_SK), Links überlappen nicht
export function kartePruefen(f) {
  const M = MASS[f], Z = M.zeilen, S = M.satz, wo = `Kontaktkarte ${f === "d" ? "quer" : "hochkant"}`, sk = KONTAKT_SK[f];
  const sz = satzZeilen(f);
  if (sz.length * S.lh > S.H + .5) befund(wo, `Satz braucht ${sz.length} Zeilen (${sz.length * S.lh} E-px), die Fläche ist ${S.H} hoch`);
  for (const l of sz) if (breite(l, S.z, S.wt, "inter") > S.W + .5) befund(wo, `Satzzeile „${l}“ ist breiter als die Fläche`);
  for (const r of zeilen(f)) {
    if (r.ort) { const w = breite(r.ort, Z.zOrt, 400, "inter"); if (Z.x0 + w > Z.x1 + .5) befund(wo, `„${r.ort}“ ragt über die Zeile (${Math.round(w)} E-px)`); continue; }
    const wa = breite(r.art, Z.zArt, 400, "inter"), wv = breite(r.wert, Z.zWert, 500, "inter");
    if (!Z.stapel && Z.x0 + wa > Z.wertX - 10) befund(wo, `Art „${r.art}“ berührt den Wert`);
    if (Z.wertX + wv > Z.x1 + .5) befund(wo, `Wert „${r.wert}“ ragt über die Zeile (${Math.round(Z.wertX + wv)} > ${Z.x1}), kein Umbruch erlaubt`);
  }
  const kl = []; for (const e of [...layout("satz", {}, f), ...layout("wege", { lnk: [1, 1, 1] }, f)]) if (e.t === "x" && e.z * sk < 15) kl.push(`„${e.s}“ ${e.z} E-px = ${(e.z * sk).toFixed(1)} px`);
  for (const k of [...new Set(kl)]) befund(wo, `Schrift zu klein im Bild: ${k} (nötig 15)`);
  const al = layout("wege", { lnk: [1, 1, 1] }, f).filter(e => e.t === "a"), mt = 44 / sk;
  al.forEach((e, i) => {
    if (f === "n" && e.h < mt - .5) befund(wo, `Link „${e.label}“ ist ${e.h.toFixed(0)} E-px hoch = ${(e.h * sk).toFixed(0)} px im Bild (nötig 44)`);
    if (e.x < -.5 || e.y < -.5 || e.x + e.w > M.wege.W + .5 || e.y + e.h > M.wege.H + .5) befund(wo, `Link „${e.label}“ ragt über die Fläche`);
    for (const g of al.slice(i + 1)) if (e.x < g.x + g.w && g.x < e.x + e.w && e.y < g.y + g.h && g.y < e.y + e.h) befund(wo, `Links „${e.label}“ und „${g.label}“ überlappen`);
  });
  if (al.length !== T.wege.length) befund(wo, `${al.length} Links, erwartet ${T.wege.length}`);
}
// Überschrift (Druck im Modell, Schrift der Marke): passt in ihre Spalte bei der Schriftgröße des Rezepts (kontakt.js verkleinert sonst still; das soll hier auffallen)
export async function kopfPruefen(formate, basis) {
  const u = n => new URL(n, location.origin + basis).href;
  try {
    for (const [s, st] of [["fonts/NewsreaderN4.woff2", "normal"], ["fonts/NewsreaderN4-Italic.woff2", "italic"]]) { const ff = new FontFace("Newsreader N4", `url(${u(s)})`, { style: st, weight: "200 800" }); await ff.load(); document.fonts.add(ff); }
  } catch (e) { befund("Kontaktkarte", "Schrift der Marke nicht geladen: " + e.message); return; }
  const c = document.createElement("canvas").getContext("2d"), wd = (t, it) => { c.font = `${it ? "italic 340" : "380"} 100px "Newsreader N4"`; c.letterSpacing = "-1.8px"; return c.measureText(t).width / 100; };
  for (const f of formate) {
    const K = MASS[f].kopf, w1 = wd(T.kopf[0]) * K.em, w2 = (wd(T.kopf[1], true) + .01 + 2 * .085) * K.em;
    const w = Math.max(w1, w2);
    if (w > K.breit + .5) befund(`Kontaktkarte ${f === "d" ? "quer" : "hochkant"}`, `Überschrift ${Math.round(w)} E-px breit bei ${K.em} E-px Schrift, Spalte ${K.breit}: kontakt.js setzt sie auf ${(K.em * K.breit / w).toFixed(1)} E-px`);
  }
}
