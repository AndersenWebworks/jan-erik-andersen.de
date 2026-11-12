// Scharfer Text im Raum (10.11.2026, Fundament): Ein Druck (K.print, Canvas-Textur auf einer Fläche) bekommt am Haltepunkt echtes HTML deckungsgleich darüber,
// per CSS-3D-Transform aus Kamera- und Objektmatrix wie die Bildschirme (bildschirm.js). Steht die Kamera am Halt, blendet das HTML in 0,4 s ein und die Textur
// darunter aus (erst wenn das HTML ganz deckt: kein Doppelbild); fährt sie los, ist die Textur sofort wieder da und das HTML blendet aus. Unterwegs bleibt es die Textur.
// Zeilen, Schrift, Größe, Laufweite, Zeilenabstand und Ausrichtung kommen aus dem Druck selbst (gleiche Rechnung wie printTex im Kern), darum liegt jede Zeile auf der Grundlinie der Textur.
//
// Schnittstelle (Szenenmodul):
//   import { raumtext, typo } from "./raumtext.js";
//   const pr = K.print(["Zeile 1", "Zeile 2"], e, on, { ...typo("text"), align: "center" });   // Druck im Typosystem (oder jeder bestehende Druck)
//   raumtext(K, pr, { halte: ["kern"] });                                                      // HTML an diesen Halten der eigenen Szene (ohne halte: an jedem Halt)
//   → { el, get deckkraft, get px }   px = Schriftgröße am Bildschirm (CSS-px) beim letzten Bild mit HTML
// Typosystem (typo(art) liefert die Druckoptionen, dieselben Werte stehen als CSS-Klassen .rt-<art> im Dokument):
//   "titel"    Georgia, Überschrift          "text"  Inter, Fließtext          "eyebrow"  JetBrains Mono, Versalien, roter Punkt davor
//   "link"     Inter in Akzentfarbe mit feiner Unterstreichung              Akzent #A83A3A, Text #1A1A18 / #4A4A46, Eyebrow #86857D
// Mindestschrift am Bildschirm 15 px: raumtext meldet unterschreitende Drucke einmal in der Konsole (console.warn) und in px.

const TYPO = {
  titel:   { fam: "Georgia, \"Times New Roman\", serif", wt: 400, track: -.01, col: "#1A1A18", lh: 1.2 },
  text:    { fam: "\"Inter\", system-ui, sans-serif", wt: 400, track: 0, col: "#4A4A46", lh: 1.55 },
  eyebrow: { fam: "\"JetBrains Mono\", ui-monospace, monospace", wt: 500, track: .06, col: "#86857D", lh: 1.3, caps: true, punkt: "#A83A3A" },
  link:    { fam: "\"Inter\", system-ui, sans-serif", wt: 500, track: 0, col: "#A83A3A", lh: 1.55, unter: true }
};
export const AKZENT = "#A83A3A", MIN_PX = 15;
// Druckoptionen einer Art des Typosystems (für K.print); caps: die Zeilen selbst in Versalien übergeben (typoZeilen)
export function typo(art, o = {}) { const t = TYPO[art]; if (!t) throw new Error("raumtext: unbekannte Art " + art); return { ...t, art, ...o }; }
export const typoZeilen = (art, lines) => TYPO[art] && TYPO[art].caps ? lines.map(l => l.toLocaleUpperCase("de-DE")) : lines;

// Schrift eines Drucks wie printTex im Kern (kern.js): Wortmarke N4, Newsreader, Schibsted Grotesk, oder Typosystem (fam, wt)
function schrift(o) {
  const mk = o.font === "marke";
  const fam = o.fam || (mk ? '"Newsreader N4", "Newsreader", serif' : o.font === "serif" ? '"Newsreader"' : '"Schibsted Grotesk"');
  const wt = o.wt || (mk ? (o.italic ? 340 : 380) : o.font === "serif" ? 300 : 500);
  const track = o.track !== undefined ? o.track : mk ? -.018 : 0;
  return { fam, wt, track, italic: !!o.italic };
}
const mc = document.createElement("canvas").getContext("2d");
function metrik(s, z) {
  mc.font = `${s.italic ? "italic " : ""}${s.wt} ${z}px ${s.fam}`; mc.letterSpacing = "0px";
  const t = mc.measureText("Hg"); return { a: Math.round(t.fontBoundingBoxAscent), d: Math.round(t.fontBoundingBoxDescent) };
}

// ---------- CSS: Typosystem und Wurzel ----------
function stil() {
  if (document.getElementById("raumtext-stil")) return;
  const css = Object.entries(TYPO).map(([k, t]) => `.rt-${k}{font-family:${t.fam};font-weight:${t.wt};letter-spacing:${t.track}em;color:${t.col};line-height:${t.lh}${t.caps ? ";text-transform:uppercase" : ""}${t.unter ? `;text-decoration:underline;text-decoration-thickness:.06em;text-underline-offset:.15em;text-decoration-color:${t.col}` : ""}}`).join("")
    + `.rt-eyebrow::before{content:"";display:inline-block;width:.5em;height:.5em;margin-right:.67em;border-radius:50%;background:${AKZENT};vertical-align:.12em}`
    + `.rt-titel,.rt-text,.rt-eyebrow,.rt-link{font-size:max(15px,1em)}`
    + `#raumtext .rt-zeile{position:absolute;margin:0;white-space:pre;font-size:inherit;line-height:inherit;text-decoration:none}#raumtext .rt-zeile::before{content:none}`;
  const el = document.createElement("style"); el.id = "raumtext-stil"; el.textContent = css; document.head.appendChild(el);
}
function wurzel() {
  let r = document.getElementById("raumtext");
  if (!r) {
    stil();
    r = document.createElement("div"); r.id = "raumtext"; r.setAttribute("aria-hidden", "true");
    // über dem Canvas wie #bildschirme (z-index 1), unter Kopfzeile und Bedienung; keine Mausereignisse (der Text steht auch im Dokument, main.sr)
    Object.assign(r.style, { position: "fixed", zIndex: "1", overflow: "hidden", pointerEvents: "none", userSelect: "none", perspectiveOrigin: "50% 50%" });
    const c = document.createElement("div");
    Object.assign(c.style, { position: "absolute", left: "0", top: "0", width: "0", height: "0", transformOrigin: "0 0", transformStyle: "preserve-3d" });
    r.appendChild(c);
    const kopf = document.querySelector("header.top"); if (kopf) kopf.after(r); else document.body.appendChild(r);
  }
  return r;
}
const EPS = v => Math.abs(v) < 1e-10 ? 0 : v;
function st(n, k, v) { const c = n._c || (n._c = {}); if (c[k] !== v) { c[k] = v; n.style[k] = v; } }
// Farbe so, wie die Nachbearbeitung des 3D-Bildes sie zeigt (kern.js: makePost, FX): voll = Abstimmung (tint), Überstrahlung (lift), Neutral-Tonemapping, sRGB;
// leicht (Handy) = Belichtung 1,2 und Neutral-Tonemapping. Nachgerechnet und gemessen 10.11.2026: #303033 kommt als (16, 17, 25) an, Weiß als (244, 245, 248) wie in bildschirm.js.
// Ohne diese Angleichung wäre das HTML deutlich heller als die Textur, und der Wechsel am Halt spränge.
const FXV = { lift: .45, tint: [.99, 1, 1.025], exposure: 1.2 };
const lin = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4), srgb = c => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
function neutral(c, ex) {
  c = c.map(v => v * ex); const x = Math.min(...c), off = x < .08 ? x - 6.25 * x * x : .04; c = c.map(v => v - off);
  const peak = Math.max(...c), S = .76; if (peak < S) return c;
  const d = 1 - S, np = 1 - d * d / (peak + d - S); c = c.map(v => v * np / peak);
  const g = 1 - 1 / (.15 * (peak - np) + 1); return c.map(v => v + (np - v) * g);
}
export function nachbearbeitet(hex, modus = "voll") {
  const m = /^#([0-9a-f]{6})$/i.exec(hex || "") || /^#([0-9a-f]{3})$/i.exec(hex || ""); if (!m) return hex;
  const h = m[1].length === 3 ? [...m[1]].map(x => x + x).join("") : m[1];
  let c = [0, 2, 4].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  if (modus === "aus") return hex;
  if (modus === "voll") { c = c.map((v, k) => v * FXV.tint[k]); const l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2], t = Math.min(1, Math.max(0, (l - .5) / .5)), k = 1 + FXV.lift * t * t * (3 - 2 * t); c = c.map(v => v * k); }
  c = neutral(c, modus === "voll" ? 1 : FXV.exposure);
  return `rgb(${c.map(v => Math.round(Math.min(1, Math.max(0, srgb(Math.max(0, v)))) * 255)).join(",")})`;
}

let RAUM = null;
const AUS = /(^|[#&])raumtext=aus(&|$)/.test(location.hash);              // Prüfung: #raumtext=aus zeigt nur die Textur (Vorher-Bild)
export function raumtext(K, pr, cfg = {}) {
  const { THREE } = K;
  if (!pr || !pr.t || !pr.t.lines) throw new Error("raumtext: Druck ohne Zeilen (K.print)");
  const o = pr.o || {}, s = schrift(o), t = pr.t, lh = o.lh || 1.3, w = pr.w, h = pr.h;
  const modus = () => (K.fx ? K.fx() : K.narrow ? "leicht" : "voll"), farbe = c => nachbearbeitet(c, modus());
  const root = RAUM || (RAUM = wurzel()), cam = root.firstChild;
  const el = document.createElement("div"); el.className = "rt" + (o.art ? " rt-" + o.art : ""); el.dataset.zeilen = t.lines.join(" / ");
  Object.assign(el.style, { position: "absolute", left: "0", top: "0", transformOrigin: "0 0", display: "none", fontFamily: s.fam, fontWeight: String(s.wt), fontStyle: s.italic ? "italic" : "normal", letterSpacing: s.track + "em", color: farbe(o.col || "#303033") });
  cam.appendChild(el);
  const zeilen = t.lines.map(l => { const d = document.createElement("div"); d.className = "rt-zeile"; d.textContent = l; el.appendChild(d); return d; });
  const punkt = o.punkt ? (() => { const d = document.createElement("div"); Object.assign(d.style, { position: "absolute", borderRadius: "50%", background: farbe(o.punkt) }); el.appendChild(d); return d; })() : null;
  const unter = o.unter ? zeilen.map(() => { const d = document.createElement("div"); Object.assign(d.style, { position: "absolute", background: farbe(o.col || "#303033") }); el.appendChild(d); return d; }) : [];
  let Z = 0, op = 0, t0 = performance.now(), px = 0, gewarnt = false;
  const M = new THREE.Matrix4(), S = new THREE.Matrix4(), T = new THREE.Matrix4(), MV = new THREE.Matrix4(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  // Satz in Elementpixeln bei Schriftgröße z (1 em = z px): Grundlinie jeder Zeile wie printTex (padY + 0,94 em + i · lh), links padX (+ Einzug bei Mitte und Eyebrow-Punkt)
  function setzen(z) {
    Z = z; const m = metrik(s, z), ind = o.punkt ? 1.17 : 0;
    st(el, "width", t.w * z + "px"); st(el, "height", t.h * z + "px"); st(el, "fontSize", z + "px"); st(el, "lineHeight", (m.a + m.d) + "px");
    zeilen.forEach((d, i) => {
      const x = t.padX + (o.align === "center" ? (t.tw - t.rows[i]) / 2 : 0) + (i === 0 ? ind : 0), y = t.padY + .94 + i * lh;
      st(d, "left", x * z + "px"); st(d, "top", (y * z - m.a) + "px");
      if (unter[i]) { st(unter[i], "left", x * z + "px"); st(unter[i], "top", (y + .15) * z + "px"); st(unter[i], "width", (t.rows[i] - (i === 0 ? ind : 0)) * z + "px"); st(unter[i], "height", .06 * z + "px"); }
    });
    if (punkt) { const x = t.padX + (o.align === "center" ? (t.tw - t.rows[0]) / 2 : 0), y = t.padY + .94; st(punkt, "left", x * z + "px"); st(punkt, "top", (y - .37 - .25) * z + "px"); st(punkt, "width", .5 * z + "px"); st(punkt, "height", .5 * z + "px"); }
    S.makeScale(w / (t.w * z), -h / (t.h * z), 1); T.makeTranslation(-t.w * z / 2, -t.h * z / 2, 0);
  }
  // Gilt das HTML gerade? Kamera steht an einem der Halte (cfg.halte) dieser Szene, der Druck ist ganz eingeblendet
  const amHalt = () => { const hz = K.halt ? K.halt() : null; return !!hz && hz.I === pr.I && !hz.bewegt && (!cfg.halte || cfg.halte.includes(hz.name)); };
  K.post(sichtbar => {
    const jetzt = performance.now(), dt = Math.min(.25, (jetzt - t0) / 1000); t0 = jetzt;
    const ziel = !AUS && sichtbar !== false && pr.mesh.visible && pr.mat.opacity > .999 && (!pr.klapp || pr.klapp.aus || pr.klapp.fertig) && amHalt() && (!cfg.sicht || cfg.sicht()) ? 1 : 0;       // Zeilen klappen noch auf: erst danach das HTML (nahtlos, gleiche Stellung)
    op = ziel ? Math.min(1, op + 2.5 * dt) : 0;                                         // ein: 0,4 s über der Textur; aus: sofort (die Textur steht darunter schon)
    if (op <= 0) { st(el, "display", "none"); return; }
    const cs = K.canvas.getBoundingClientRect(), cw = cs.width, ch = cs.height, cmr = K.camera;
    // Rückseite oder hinter der Kamera: kein HTML
    MV.copy(cmr.matrixWorldInverse).multiply(pr.mesh.matrixWorld);
    const e = MV.elements; let davor = -(e[8] * e[12] + e[9] * e[13] + e[10] * e[14]) > 0;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(sx * w / 2, sy * h / 2, 0).applyMatrix4(MV); if (v.z > -1e-3) davor = false; }
    if (!davor) { op = 0; st(el, "display", "none"); return; }
    // Schriftgröße am Bildschirm (CSS-px je em) und Satzgröße in Gerätepixeln (scharf: das Element wird nur verkleinert, nie aufgezogen; höchstens 4096 px breit)
    a.set(0, 0, 0).applyMatrix4(pr.mesh.matrixWorld).project(cmr); b.set(pr.e, 0, 0).applyMatrix4(pr.mesh.matrixWorld).project(cmr);
    px = Math.hypot((b.x - a.x) * cw / 2, (b.y - a.y) * ch / 2);
    if (px < MIN_PX && !gewarnt) { gewarnt = true; console.warn(`raumtext: Schrift ${px.toFixed(1)} px am Bildschirm, unter ${MIN_PX} px: „${t.lines[0]}“`); }
    const zWunsch = Math.min(4096 / t.w, Math.max(4, Math.ceil(px * (window.devicePixelRatio || 1) * 1.1)));
    if (!Z || Math.abs(zWunsch / Z - 1) > .08) setzen(zWunsch);
    const f = cmr.projectionMatrix.elements[5] * ch / 2;
    st(root, "left", cs.left + "px"); st(root, "top", cs.top + "px"); st(root, "width", cw + "px"); st(root, "height", ch + "px"); st(root, "perspective", f + "px");
    const ce = cmr.matrixWorldInverse.elements;
    st(cam, "transform", `translate(${cw / 2}px,${ch / 2}px) translateZ(${f}px) matrix3d(${[ce[0], -ce[1], ce[2], ce[3], ce[4], -ce[5], ce[6], ce[7], ce[8], -ce[9], ce[10], ce[11], ce[12], -ce[13], ce[14], ce[15]].map(EPS).join(",")})`);
    M.copy(pr.mesh.matrixWorld).multiply(S).multiply(T);
    st(el, "transform", `matrix3d(${M.elements.map(EPS).join(",")})`); st(el, "opacity", String(op)); st(el, "display", "block");
    // Textur erst ausblenden, wenn das HTML ganz deckt (dieses Bild zeigt dann nur noch das HTML)
    if (op >= 1) pr.mesh.visible = false;
  });
  return { el, get deckkraft() { return op; }, get px() { return px; } };
}
