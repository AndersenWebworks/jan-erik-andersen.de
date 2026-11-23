// Kopie aus entwurf-2026-11/seite/ (über entwurf-2026-11-traeger/migration-modelle, 19.11.2026). Zwei Änderungen für die Gesamtfassung: eine HTML-Wurzel je Szene (wurzel(K)) und die Bildmitte der Kamera bei einem Bildausschnitt (setViewOffset).
// Scharfe Bildschirminhalte in der 3D-Szene: derselbe Inhalt (Elementliste in Entwurfs-px) erscheint (a) als Canvas-Textur auf einer Fläche im Modell
// und (b) als echtes HTML exakt deckungsgleich darüber (CSS-3D-Transform aus Kamera- und Objektmatrix, wie three.js CSS3DRenderer). Das HTML liegt in
// einem gemeinsamen Overlay div#bildschirme über dem WebGL-Canvas (unter Kopfzeile und Navigation), nimmt keine Mausereignisse und ist für Hilfstechnik
// verborgen (aria-hidden). Ausnahme: Elemente vom Typ "a" (echte Links) und nur, solange cfg.aktiv() gilt (am Haltepunkt): dann ist der Bildschirm bedienbar
// (Maus, Touch, Tastatur), sonst inert und verborgen. Die Textur bleibt als Rückfall und für das Überblenden: ist das Overlay nicht ganz deckend, wird sie mit demselben Zustand
// nachgezeichnet, damit beide beim Blenden übereinstimmen.
//
// Schnittstelle: bildschirm(K, cfg) → { pr, el, zeichne(), get deckkraft }
//   K   { THREE, camera, canvas, decal(wpx, hpx, draw, w, h, on) → pr, post(fn) } vom Kern
//   cfg { name, W, H (Entwurfsgröße in CSS-px), w, h (Weltgröße der Fläche), layout(z) → Elemente, zustand() → z, sicht() → Ziel-Deckkraft 0…1,
//         aufsetzen(pr) (hängt die Fläche ins Modell), textur (Faktor der Texturauflösung, Vorgabe 2), aktiv() → bool (optional: Links bedienbar),
//         klippen (Vorgabe true; false = overflow visible: Chrome trifft Links in einem 3D-transformierten Element mit overflow hidden nicht, belegt 04.11.2026; dann darf nichts über die Fläche ragen, inhalt-pruefen.mjs prüft das) }
// Elemente (Entwurfs-px, y nach unten):
//   {t:"r", x,y,w,h, f, s, sw, r, o}        Rechteck (Strich liegt innen, wie CSS-Rahmen)
//   {t:"x", x,y (Grundlinie), z, wt, c, s, ff:"inter"|"mono"|"serif"|"grotesk", tr (em), al:"l"|"r"|"c", o}   eine Zeile Text
//   {t:"k", x,y,r,f,o}                      Kreis
//   {t:"i", x,y,w,h,r, src, o}              Bild (cover, Fokus 20 % von oben), src relativ zum Seitenordner
//   {t:"g", x,y,w,h, dy, kids}              Ausschnitt; kids in Entwurfskoordinaten, Inhalt um dy nach oben geschoben (Scrollen)
//   {t:"cur", x,y,o, klick}                 roter Mauszeiger, Spitze bei x,y; klick 0…1 = Ring beim Klicken
//   {t:"p", d, len, p, s, sw, o}            Linienzug (SVG-Pfad d in Entwurfskoordinaten, Länge len), bis zum Anteil p 0…1 gezeichnet, Enden rund
//   {t:"a", x,y,w,h, href, scene, label, target, rel}    Link (nur im HTML, unsichtbare Trefferfläche; scene = data-scene für den Sprungweg des Kerns), Hover und Fokusrahmen per CSS;
//                                           target (z. B. "_blank") und rel sind optional; bei target "_blank" ohne rel gilt "noopener"
//   {t:"w", x,y,w,h, src, bw,bh, label}     Website (nur im HTML, die Textur zeichnet sie nicht; darunter liegt das Foto als Typ "i"): iframe der Seite src (relativ zum Seitenordner) in Seitengröße bw × bh, auf w × h skaliert.
//                                           Zunächst nicht bedienbar (iframe ohne Zeigerereignisse, Zeigerhand über der Fläche: die Seite scrollt natives Rad und Touch weiter); ein Klick oder Fokus schaltet ihn
//                                           bedienbar; Zeiger außerhalb der Fläche, Tippen daneben oder Ende von cfg.aktiv() schalten ihn wieder ab (Fokus geht zurück an die Seite). cfg.vorab = true baut das HTML
//                                           schon vor dem ersten Einblenden (Seite lädt dann vorher, nicht mitten in der Fahrt). Blockiert die Vorschau den Rahmen (CSP frame-src), bleibt das Foto stehen.

const FAM = { grotesk: '"Schibsted Grotesk", sans-serif', inter: '"Inter", system-ui, sans-serif', mono: '"JetBrains Mono", ui-monospace, monospace', serif: '"Newsreader N4", "Newsreader", Georgia, serif' };
const font = (z, wt, ff) => `${wt} ${z}px ${FAM[ff] || FAM.inter}`;
const BASE = import.meta.url;
const CUR = "M0 0 L0 20.6 L5.1 16.2 L8.5 24 L11.8 22.6 L8.4 14.9 L15 14.9 Z", ROT = "#d40235";
const EPS = v => Math.abs(v) < 1e-10 ? 0 : v;

// ---------- Messen (gleiche Schrift wie beim Zeichnen) ----------
const mc = document.createElement("canvas").getContext("2d"), cache = new Map();
const geladen = f => { try { return document.fonts.check(f); } catch (e) { return true; } };
// Breite einer Zeile in Entwurfs-px (mit Laufweite tr in em)
export function breite(text, z, wt, ff, tr = 0) {
  const f = font(z, wt, ff), k = `${f}|${tr}|${text}`;
  let w = cache.get(k); if (w !== undefined) return w;
  mc.font = f; mc.letterSpacing = (tr * z) + "px"; w = mc.measureText(text).width;
  if (geladen(f)) cache.set(k, w); return w;
}
// Ascent und Descent der Schrift (fontBoundingBox) bei Größe z, auf ganze Pixel gerundet (so setzt auch der Browser die Grundlinie der Zeile)
export function metrik(z, wt, ff) {
  const k = `m|${wt}|${ff}`; let m = cache.get(k);
  if (!m) {
    const f = font(100, wt, ff); mc.font = f; mc.letterSpacing = "0px"; const t = mc.measureText("Hg");
    m = { a: t.fontBoundingBoxAscent / 100, d: t.fontBoundingBoxDescent / 100 }; if (geladen(f)) cache.set(k, m);
  }
  return { a: Math.round(m.a * z), d: Math.round(m.d * z) };     // ganze Pixel, wie Chrome Ascent/Descent der Zeilenbox rundet
}
// Umbruch an Leerzeichen in Zeilen höchstens breite breit
export function umbrechen(text, z, wt, ff, b, tr = 0) {
  const out = []; let cur = "";
  for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && breite(t, z, wt, ff, tr) > b) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}

// ---------- Bilder ----------
const bilder = new Map(); let bildStand = 0; const NACHLADEN = new Set();
let TON = [1, 1, 1];
// Farbe mal TON (#rgb, #rrggbb, rgb(), rgba()); anderes bleibt
function tonen(c) {
  if (!c || c === "none" || TON[0] === 1 && TON[1] === 1 && TON[2] === 1) return c;
  let r, g, b, a = 1, m;
  if ((m = /^#([0-9a-f]{3})$/i.exec(c))) [r, g, b] = [...m[1]].map(h => parseInt(h + h, 16));
  else if ((m = /^#([0-9a-f]{6})$/i.exec(c))) [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
  else if ((m = /^rgba?\(([^)]+)\)$/i.exec(c))) { const q = m[1].split(",").map(Number); [r, g, b] = q; if (q.length > 3) a = q[3]; }
  else return c;
  return `rgba(${Math.round(r * TON[0])},${Math.round(g * TON[1])},${Math.round(b * TON[2])},${a})`;
}
function bild(src) {
  let im = bilder.get(src);
  // geladen: nur die Bildschirme benachrichtigen, deren Layout dieses Bild enthält (NACHLADEN); sie zeichnen und laden in der Ruhe hoch (Grundsatz 10), nicht im Ladeereignis
  // crossOrigin: in der lokalen Vorschau (Sandbox ohne eigene Herkunft) gilt jedes Bild als fremd; ohne CORS-Anfrage sperrt es das Canvas, die Textur lässt sich nicht hochladen und der Bildschirm
  // bleibt unterwegs leer (das Foto stand dann nur im HTML am Halt; Erik, 11.11.2026: „immernoch verschwinden mockups“). Auf der veröffentlichten Seite (gleiche Herkunft) ändert das nichts.
  if (!im) { im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { for (const f of NACHLADEN) f(src); }; im.src = new URL(src, BASE).href; bilder.set(src, im); }
  return im;
}
// ---------- Skizzenstil (Reparaturrunde 4, K12, 24.11.2026; Befund: drei Bildschirm-Stile nebeneinander, Fotos, dunkles Wireframe mit Schildchen, graues Wireframe) ----------
// Gezeichnete Oberflächen (Schnittstellen: Website, Portal, Login-Tafel; Betreuung: Plugin-Liste) in den ruhigen Ton der Bleistift-Seitenentwürfe der Neuen Website (modelle-neuewebsite.js skizze):
// keine dunklen Flächen mehr, Tinte höchstens deckel deckend (Titelbalken, Haken, Schloss als Graphit statt Schwarz), große dunkle Flächen (Kopf- und Seitenleisten, ab flaeche Entwurfs-px²)
// werden zu einem Hauch Grau mit feinem Rand, was hell auf ihnen stand (Menübalken, Titel), wird Graphit; Striche höchstens strich px. Akzentfarben (Schildchen, Knöpfe) und Schrift auf
// farbigem Grund bleiben, ebenso Linienzüge in Weiß (Haken auf dem Kreis). Liste in, Liste aus (Elemente werden kopiert).
const INK_RE = /^rgba\(48,\s*48,\s*51,\s*([\d.]+)\)$/, WEISS_RE = /^(?:#fff(?:fff)?|rgba\(255,\s*255,\s*255,\s*([\d.]+)\))$/i;
export function skizzenstil(L, o = {}) {
  const deckel = o.deckel ?? .42, flaeche = o.flaeche ?? 2400, strich = o.strich ?? 2, tief = [];
  const tinte = c => { const m = typeof c === "string" && c.match(INK_RE); return m ? +m[1] : null; };
  const weiss = c => { const m = typeof c === "string" && c.match(WEISS_RE); return m ? (m[1] !== undefined ? +m[1] : 1) : null; };
  const auf = e => e.x !== undefined && tief.some(b => e.x >= b.x - .5 && e.y >= b.y - .5 && e.x <= b.x + b.w + .5 && e.y <= b.y + b.h + .5);
  return L.map(e => {
    const q = { ...e }, a = tinte(q.f);
    if (q.t === "r" && a !== null && a >= .6 && q.w * q.h >= flaeche) { tief.push(q); q.f = "rgba(48,48,51,.045)"; if (!q.s) { q.s = "rgba(48,48,51,.24)"; q.sw = 1.5; } return q; }
    const drauf = q.t !== "p" && auf(q);
    for (const k of ["f", "s", "c"]) {
      const t = tinte(q[k]); if (t !== null && t > deckel) q[k] = `rgba(48,48,51,${deckel})`;
      const w = drauf ? weiss(q[k]) : null; if (w !== null) q[k] = `rgba(48,48,51,${(.14 + w * .3).toFixed(2)})`;
    }
    if (q.sw && q.sw > strich && q.sw < 5) q.sw = strich;
    return q;
  });
}
// Bild schon vor dem Bau einer Szene laden (neuewebsite-raum.js): löst auf, sobald es da ist oder nicht lädt. Die Textur eines Bildschirms zeigt das Bild dann schon beim ersten Zeichnen,
// nicht erst nach dem Nachladen in der nächsten Ruhe.
export function bildBereit(src) {
  const im = bild(src);
  if (im.complete) return Promise.resolve(im);
  return new Promise(r => { im.addEventListener("load", () => r(im), { once: true }); im.addEventListener("error", () => r(im), { once: true }); });
}
// Newsreader (Überschrift der Karte) lädt erst bei Gebrauch: nach dem Laden alle Bildschirme neu zeichnen
try { document.fonts.load('400 40px "Newsreader N4"', "Übersicht").then(() => { bildStand++; for (const f of NACHLADEN) f(); }); } catch (e) { /* ohne Schriftenschnittstelle */ }          // Schrift: ohne Bild, alle Bildschirme neu zeichnen
// Vorschau-Sandbox (CSP frame-src 'none') und fremde Richtlinien blockieren Rahmen (Typ "w"): dann den Rahmen ausblenden, das Foto darunter bleibt stehen (statt der grauen Fehlerseite)
try { document.addEventListener("securitypolicyviolation", e => { if (/^(frame|child)-src/.test(e.effectiveDirective)) for (const f of document.querySelectorAll("#bildschirme .bs-w iframe")) f.style.display = "none"; }); } catch (e) { /* ohne Ereignis */ }
const vorladen = (l, set) => { for (const e of l) { if (e.t === "i") { bild(e.src); if (set) set.add(e.src); } else if (e.t === "g") vorladen(e.kids, set); } };

// ---------- Canvas ----------
function pfad(x, X, Y, w, h, r) { x.beginPath(); if (r > 0) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); }
function malen(x, list) {
  for (const e of list) {
    x.save(); if (e.o !== undefined) x.globalAlpha *= e.o;
    if (e.t === "r") {
      if (e.f) { pfad(x, e.x, e.y, e.w, e.h, e.r || 0); x.fillStyle = e.f; x.fill(); }
      if (e.s) { const sw = e.sw || 1; pfad(x, e.x + sw / 2, e.y + sw / 2, e.w - sw, e.h - sw, Math.max(0, (e.r || 0) - sw / 2)); x.strokeStyle = e.s; x.lineWidth = sw; x.stroke(); }
    } else if (e.t === "x") {
      const w = breite(e.s, e.z, e.wt, e.ff, e.tr || 0), px = e.al === "r" ? e.x - w : e.al === "c" ? e.x - w / 2 : e.x;
      x.font = font(e.z, e.wt, e.ff); x.letterSpacing = ((e.tr || 0) * e.z) + "px"; x.fillStyle = e.c; x.textBaseline = "alphabetic"; x.textAlign = "left";
      x.fillText(e.s, px, e.y);
    } else if (e.t === "k") {
      x.beginPath(); x.arc(e.x, e.y, e.r, 0, Math.PI * 2); x.fillStyle = e.f; x.fill();
    } else if (e.t === "i") {
      const im = bild(e.src);
      if (im.complete && im.naturalWidth) {
        const nw = im.naturalWidth, nh = im.naturalHeight, br = e.w / e.h; let sw = nw, sh = nh, sx = 0, sy = 0;
        if (nw / nh > br) { sw = nh * br; sx = (nw - sw) / 2; } else { sh = nw / br; sy = (nh - sh) * .2; }
        pfad(x, e.x, e.y, e.w, e.h, e.r || 0); x.clip(); x.imageSmoothingQuality = "high"; x.drawImage(im, sx, sy, sw, sh, e.x, e.y, e.w, e.h);
      }
    } else if (e.t === "g") {
      pfad(x, e.x, e.y, e.w, e.h, 0); x.clip(); x.translate(0, -(e.dy || 0)); malen(x, e.kids);
    } else if (e.t === "p") {
      if (e.p > 0) { x.strokeStyle = e.s; x.lineWidth = e.sw; x.lineCap = "round"; x.lineJoin = "round"; if (e.p < 1) x.setLineDash([e.len * e.p, e.len * 2]); x.stroke(new Path2D(e.d)); }
    } else if (e.t === "cur") {
      x.translate(e.x, e.y);
      if (e.klick > 0) { x.beginPath(); x.arc(0, 0, 5 + 17 * e.klick, 0, Math.PI * 2); x.globalAlpha *= .9 * (1 - e.klick); x.strokeStyle = ROT; x.lineWidth = 2; x.stroke(); x.globalAlpha = e.o !== undefined ? e.o : 1; }
      const p = new Path2D(CUR); x.fillStyle = ROT; x.fill(p); x.strokeStyle = "#fff"; x.lineWidth = 1.6; x.lineJoin = "round"; x.stroke(p);
    }
    x.restore();
  }
}

// ---------- HTML ----------
// Stilwert nur schreiben, wenn er sich geändert hat
function st(n, k, v, u) { const c = n._c || (n._c = {}); if (c[k] !== v) { c[k] = v; n.style[k] = u ? v + u : v; } }
// Website (Typ "w"): Fläche mit Zeigerhand, darin der iframe; n._an(true/false) schaltet ihn bedienbar bzw. wieder ab
function website(n) {
  n.className = "bs-w"; n.style.pointerEvents = "auto"; n.style.cursor = "pointer";
  const f = document.createElement("iframe");
  Object.assign(f.style, { position: "absolute", left: "0", top: "0", border: "0", background: "#fff", transformOrigin: "0 0", pointerEvents: "none" });
  n.appendChild(f);
  const an = b => {
    if (!!n._bed === b) return;
    n._bed = b; f.style.pointerEvents = b ? "auto" : "none"; n.style.cursor = b ? "auto" : "pointer";
    if (!b && document.activeElement === f) { try { f.blur(); f.contentWindow.blur(); } catch (e) { /* fremder Rahmen */ } }          // Tasten scrollen danach wieder die Seite
  };
  n._an = an;
  n.addEventListener("click", () => an(true));
  n.addEventListener("focusin", () => an(true));
  // Aus dem Rahmen heraus meldet er nichts: Zeiger oder Finger außerhalb der Fläche (Ereignisse der Seite) oder Zeiger aus dem Fenster schalten ab
  const draussen = e => { if (n._bed && n.isConnected && !n.contains(e.target)) an(false); };
  document.addEventListener("pointermove", draussen, { passive: true }); document.addEventListener("pointerdown", draussen, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => an(false));
}
function bauen(t) {
  let n = document.createElement("div"); n._t = t; n.style.position = "absolute"; n.style.margin = "0";
  if (t === "x") { n.style.whiteSpace = "nowrap"; n.appendChild(document.createTextNode("")); }
  else if (t === "g") { n.style.overflow = "hidden"; const i = document.createElement("div"); i.style.position = "absolute"; n.appendChild(i); }
  else if (t === "w") website(n);
  else if (t === "r" || t === "i") n.style.boxSizing = "border-box";
  else if (t === "k") n.style.borderRadius = "50%";
  else if (t === "a") { n = document.createElement("a"); n._t = t; n.className = "bs-a"; n.style.position = "absolute"; n.style.margin = "0"; n.style.pointerEvents = "auto"; n.style.boxSizing = "border-box"; }
  else if (t === "p") {
    n.innerHTML = `<svg width="1" height="1" style="position:absolute;left:0;top:0;overflow:visible"><path fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    n._pf = n.querySelector("path");
  } else if (t === "cur") {
    n.innerHTML = `<svg width="1" height="1" style="position:absolute;left:0;top:0;overflow:visible"><circle cx="0" cy="0" r="0" fill="none" stroke="${ROT}" stroke-width="2"/><path d="${CUR}" fill="${ROT}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    n._ring = n.querySelector("circle");
  }
  if (t !== "a" && t !== "w") n.setAttribute("aria-hidden", "true");          // nur die Links (und die Website) zählen für Hilfstechnik
  return n;
}
function fuellen(n, e) {
  const t = e.t;
  if (t !== "cur") st(n, "opacity", e.o !== undefined ? e.o : 1);
  if (t === "a") {
    st(n, "left", e.x, "px"); st(n, "top", e.y, "px"); st(n, "width", e.w, "px"); st(n, "height", e.h, "px");
    if (n._c.href !== e.href) { n._c.href = e.href; n.setAttribute("href", e.href); }
    if (n._c.scene !== e.scene) { n._c.scene = e.scene; if (e.scene) n.dataset.scene = e.scene; else delete n.dataset.scene; }
    if (n._c.label !== e.label) { n._c.label = e.label; n.setAttribute("aria-label", e.label); }
    if (n._c.target !== e.target) { n._c.target = e.target; if (e.target) n.setAttribute("target", e.target); else n.removeAttribute("target"); }
    const rel = e.rel !== undefined ? e.rel : e.target === "_blank" ? "noopener" : undefined;
    if (n._c.rel !== rel) { n._c.rel = rel; if (rel) n.setAttribute("rel", rel); else n.removeAttribute("rel"); }
    return;
  }
  if (t === "w") {
    st(n, "left", e.x, "px"); st(n, "top", e.y, "px"); st(n, "width", e.w, "px"); st(n, "height", e.h, "px");
    const f = n.firstChild; st(f, "width", e.bw, "px"); st(f, "height", e.bh, "px"); st(f, "transform", `scale(${e.w / e.bw})`);
    if (n._c.label !== e.label) { n._c.label = e.label; f.title = e.label || ""; }
    if (n._c.src !== e.src) { n._c.src = e.src; f.src = new URL(e.src, BASE).href; }          // nur einmal setzen: Navigation im Rahmen bleibt stehen
    return;
  }
  if (t === "p") {
    const k = [e.d, e.s, e.sw, e.len, e.p].join("|");
    if (n._pk !== k) {
      n._pk = k; const p = n._pf; p.setAttribute("d", e.d); p.setAttribute("stroke", tonen(e.s)); p.setAttribute("stroke-width", e.sw);
      if (e.p >= 1) p.removeAttribute("stroke-dasharray"); else p.setAttribute("stroke-dasharray", `${e.len * Math.max(0, e.p)} ${e.len * 2}`);
      p.style.display = e.p > 0 ? "" : "none";
    }
    return;
  }
  if (t === "r") {
    st(n, "left", e.x, "px"); st(n, "top", e.y, "px"); st(n, "width", e.w, "px"); st(n, "height", e.h, "px");
    st(n, "background", tonen(e.f) || "none"); st(n, "borderRadius", e.r || 0, "px");
    st(n, "border", e.s ? `${e.sw || 1}px solid ${tonen(e.s)}` : "none");
  } else if (t === "x") {
    const m = metrik(e.z, e.wt, e.ff), tr = e.tr || 0, w = breite(e.s, e.z, e.wt, e.ff, tr);
    st(n, "left", e.al === "r" ? e.x - w : e.al === "c" ? e.x - w / 2 : e.x, "px"); st(n, "top", e.y - m.a, "px");
    st(n, "fontFamily", FAM[e.ff] || FAM.inter); st(n, "fontWeight", e.wt); st(n, "fontSize", e.z, "px"); st(n, "lineHeight", m.a + m.d, "px");
    st(n, "letterSpacing", tr, "em"); st(n, "color", tonen(e.c));
    if (n._c.s !== e.s) { n._c.s = e.s; n.firstChild.nodeValue = e.s; }
  } else if (t === "k") {
    st(n, "left", e.x - e.r, "px"); st(n, "top", e.y - e.r, "px"); st(n, "width", 2 * e.r, "px"); st(n, "height", 2 * e.r, "px"); st(n, "background", tonen(e.f));
  } else if (t === "i") {
    st(n, "left", e.x, "px"); st(n, "top", e.y, "px"); st(n, "width", e.w, "px"); st(n, "height", e.h, "px"); st(n, "borderRadius", e.r || 0, "px");
    st(n, "backgroundImage", `url("${new URL(e.src, BASE).href}")`); st(n, "backgroundSize", "cover"); st(n, "backgroundPosition", "50% 20%");
  } else if (t === "g") {
    st(n, "left", e.x, "px"); st(n, "top", e.y, "px"); st(n, "width", e.w, "px"); st(n, "height", e.h, "px");
    const i = n.firstChild; st(i, "left", -e.x, "px"); st(i, "top", -e.y - (e.dy || 0), "px"); abgleich(i, e.kids);
  } else if (t === "cur") {
    st(n, "left", e.x, "px"); st(n, "top", e.y, "px"); st(n, "opacity", e.o !== undefined ? e.o : 1);
    const k = e.klick > 0 ? e.klick : 0, r = n._ring; if (n._k !== k) { n._k = k; r.setAttribute("r", k ? 5 + 17 * k : 0); r.setAttribute("stroke-opacity", k ? .9 * (1 - k) : 0); }
  }
}
// Elementliste mit stabiler Reihenfolge auf vorhandene Knoten abbilden (Knoten nur bei geändertem Typ ersetzen)
function abgleich(par, list) {
  let i = 0;
  for (const e of list) {
    let n = par.children[i];
    if (!n || n._t !== e.t) { const neu = bauen(e.t); if (n) par.replaceChild(neu, n); else par.appendChild(neu); n = neu; }
    fuellen(n, e); i++;
  }
  while (par.children.length > i) par.removeChild(par.lastChild);
}

// ---------- Overlay ----------
// Gesamtfassung: eine Wurzel je Szene (K), denn jede Szene hat ihre eigene Kamera; alle tragen die Klasse "bildschirme" (Stil und Ebene in stil.css), die erste auch die id
function wurzel(K) {
  let r = K && K.__bsWurzel;
  if (!r) {
    r = document.createElement("div"); r.className = "bildschirme"; if (!document.getElementById("bildschirme")) r.id = "bildschirme"; if (K) K.__bsWurzel = r;
    // z-index 1: über dem Canvas (#stage, ohne z-index), unter Kopfzeile (2), Hinweisen und Bedienung (2 bis 4)
    Object.assign(r.style, { position: "fixed", zIndex: "1", overflow: "hidden", pointerEvents: "none", perspectiveOrigin: "50% 50%" });
    const c = document.createElement("div");
    Object.assign(c.style, { position: "absolute", left: "0", top: "0", width: "0", height: "0", transformOrigin: "0 0", transformStyle: "preserve-3d" });
    r.appendChild(c);
    // Stil für Links (Hover, Fokusrahmen); Platz im Tabreihenfolge: gleich hinter der Kopfzeile (Tabfolge: Kopfzeile, Bildschirm, Seitentext), sonst am Ende des body
    const stil = document.createElement("style");
    stil.textContent = ".bildschirme a.bs-a{cursor:pointer;border-radius:14px;outline:none;-webkit-tap-highlight-color:transparent;text-decoration:none}.bildschirme a.bs-a:hover{background:rgba(212,2,53,.07)}.bildschirme a.bs-a:focus-visible{outline:4px solid #d40235;outline-offset:2px;background:rgba(212,2,53,.07)}";
    r.appendChild(stil);
    const kopf = document.querySelector("header.top"); if (kopf) kopf.after(r); else document.body.appendChild(r);
  }
  return r;
}

export function bildschirm(K, cfg) {
  const { THREE } = K, W = cfg.W, H = cfg.H, w = cfg.w, h = cfg.h;
  // Schärfe (04.11.2026): Chrome rastert eine 3D-transformierte Ebene in der Größe ihres Elements (hier 600 px) und skaliert sie hoch, wenn die Matrix sie
  // groß aufzieht (belegt: Posteingang bei 2560 × 1440 weich wie eine Textur, obwohl das HTML sichtbar ist). Darum wird das Element in Bildschirmpixeln aufgebaut
  // (Breite W · KF, Inhalt per scale(KF)) und die Matrix zieht es nur noch klein (S durch KF). KF folgt der Bildschirmbreite mal Gerätepixelverhältnis.
  // Die Textur entsteht ebenfalls in Gerätepixeln (Faktor tex), beides höchstens 4096 Pixel.
  const MAXP = 4096, bs = () => { const c = K.canvas.getBoundingClientRect(); return Math.max(320, c.width) * (window.devicePixelRatio || 1); };
  const faktor = (anteil, lo) => Math.max(lo, Math.min(MAXP / Math.max(W, H), Math.ceil(bs() * anteil / W * 4) / 4));
  const tex = cfg.textur || faktor(.6, 1.5);
  let KF = faktor(.7, 2);
  // Textur ohne Mauszeiger: er lebt nur im HTML (sonst bliebe beim Ausblenden ein alter Zeiger in der Textur stehen)
  // srcs: Bilder im zuletzt gezeichneten Layout (nur deren Laden zeichnet diesen Bildschirm neu), schmutz: ein Bild oder eine Schrift ist seit dem letzten Zeichnen angekommen
  let srcs = new Set(), schmutz = false, eigen = 0;
  const draw = (x, wpx, hpx) => { const l = cfg.layout(cfg.zustand()).filter(e => e.t !== "cur"); schmutz = false; srcs = new Set(); vorladen(l, srcs); x.save(); x.scale(wpx / W, hpx / H); malen(x, l); x.restore(); };
  const schluessel = () => { const z = { ...cfg.zustand() }; delete z.cur; return JSON.stringify(z); };
  vorladen(cfg.layout(cfg.zustand()), srcs);
  let texKey = "";
  const pr = K.decal(W * tex, H * tex, (x, a, b) => { texKey = schluessel(); draw(x, a, b); }, w, h, 0);
  cfg.aufsetzen(pr);
  // vor dem Druck des Geräts (Rahmen, helle Fläche) zeichnen: beide sind durchsichtig ohne Tiefe, sonst entscheidet die Sortierung nach Abstand, und die leere Fläche deckt den Inhalt
  pr.mesh.renderOrder = 3;
  const root = wurzel(K), cam = root.firstChild;
  const el = document.createElement("div"); el.dataset.name = cfg.name || "";
  Object.assign(el.style, { position: "absolute", left: "0", top: "0", width: W * KF + "px", height: H * KF + "px", overflow: cfg.klippen === false ? "visible" : "hidden", transformOrigin: "0 0", display: "none", userSelect: "none" });
  el.inert = true; el.setAttribute("aria-hidden", "true");          // bedienbar und für Hilfstechnik sichtbar nur, solange cfg.aktiv() gilt
  // Tab auf einen Link darf den Ausschnitt (overflow hidden) nicht verschieben
  el.addEventListener("focusin", () => { el.scrollLeft = 0; el.scrollTop = 0; root.scrollLeft = 0; root.scrollTop = 0; });
  cam.appendChild(el);
  // Abgleich mit der Nachbearbeitung des 3D-Bildes (Tonemapping, kühle Abstimmung): Weiß kommt dort als #f4f5f8 (Breitbild) bzw. #f5f5f5 (hochkant, leichte Stufe) an
  // (gemessen 03.11.2026). Die Farben des HTML werden damit multipliziert (tonen), damit Textur und HTML beim Überblenden gleich hell sind. Keine Mischfläche darüber:
  // mix-blend-mode kostete beim Ausblenden ein Bild von 33 ms.
  TON = (cfg.ton || (K.narrow ? [245, 245, 245] : [244, 245, 248])).map(v => v / 255);
  const inhalt = document.createElement("div"); Object.assign(inhalt.style, { position: "absolute", left: "0", top: "0", width: W + "px", height: H + "px", transformOrigin: "0 0" });
  el.appendChild(inhalt);
  let op = 0, t0 = performance.now(), inhaltKey = "", matKey = "", letzterKey = "", keySeit = 0;
  const S = new THREE.Matrix4(), T = new THREE.Matrix4();
  const kfSetzen = () => {
    S.makeScale(w / W / KF, -h / H / KF, 1); T.makeTranslation(-W * KF / 2, -H * KF / 2, 0);
    st(el, "width", W * KF, "px"); st(el, "height", H * KF, "px"); st(inhalt, "transform", `scale(${KF})`); matKF = KF;
  };
  let matKF = 0, bsKey = 0;
  const M = new THREE.Matrix4(), V = new THREE.Matrix4(), v = new THREE.Vector3();

  function zeichne() {
    const cv = pr.map.image, x = cv.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
    x.setTransform(cv.width / (W * tex), 0, 0, cv.height / (H * tex), 0, 0);
    texKey = schluessel(); draw(x, W * tex, H * tex);
    pr.map.needsUpdate = true;
  }

  NACHLADEN.add(src => { if (src === undefined || srcs.has(src)) { schmutz = true; eigen++; } });
  const ruhe = () => !K.ruhe || K.ruhe();                                           // Kamera steht (Haltepunkt): Nachzeichnen und Hochladen fallen in keine Fahrt
  K.post(sichtbar => {
    if (matKF !== KF || bsKey !== Math.round(bs())) { bsKey = Math.round(bs()); KF = faktor(.7, 2); kfSetzen(); }
    const jetzt = performance.now(), dt = Math.min(.25, (jetzt - t0) / 1000); t0 = jetzt;
    if (cfg.vorab && !inhaltKey) { inhaltKey = "vorab"; abgleich(inhalt, cfg.layout(cfg.zustand())); }          // Website: HTML und Rahmen gleich bauen, die Seite lädt vor der ersten Fahrt dorthin
    if (sichtbar === false) { st(el, "display", "none"); return; }                 // Szene gerade nicht sichtbar: kein DOM-Update
    const ziel = Math.max(0, Math.min(1, cfg.sicht())), d = 4 * dt;                 // höchstens 1 je 0,25 s
    op += Math.max(-d, Math.min(d, ziel - op));
    const akt = !!cfg.aktiv && cfg.aktiv() && op > .5;
    if (el._akt !== akt) { el._akt = akt; el.inert = !akt; el.setAttribute("aria-hidden", akt ? "false" : "true"); if (!akt) for (const n of el.querySelectorAll(".bs-w")) n._an(false); }          // Website: Ende des Halts schaltet den Rahmen wieder ab
    // Textur nachziehen: sichtbar (Deckkraft < 1) sofort; unter dem HTML erst, wenn der Zustand 50 ms steht (Ende des Ereignisses am Haltepunkt), und dann gleich hochladen (initTexture):
    // so liegt die passende Textur schon bereit, wenn das HTML bei der Abfahrt ausblendet, und das Hochladen fällt nicht in die Fahrt (sonst ein Bild mit 33 ms)
    const sk = schluessel(); if (sk !== letzterKey) { letzterKey = sk; keySeit = jetzt; }
    if (schmutz && (ruhe() || (op > 0 && op < 1))) { zeichne(); if (op >= 1 && K.renderer && K.renderer.initTexture) K.renderer.initTexture(pr.map); }       // Bild/Schrift angekommen: in der Ruhe nachzeichnen und gleich hochladen (sichtbare Textur sofort)
    else if (op < 1 && sk !== texKey) zeichne();
    else if (sk !== texKey && jetzt - keySeit > 50) { zeichne(); if (K.renderer && K.renderer.initTexture) K.renderer.initTexture(pr.map); }
    if (op <= 0) { st(el, "display", "none"); return; }
    // Wurzel an das WebGL-Canvas legen
    const cs = K.canvas.getBoundingClientRect(), cw = cs.width, ch = cs.height, cmr = K.camera;
    const f = cmr.projectionMatrix.elements[5] * ch / 2;                           // = 0,5 · Höhe / tan(fov/2)
    // Gesamtfassung: die Kamera kann einen Bildausschnitt haben (setViewOffset, Lage der Bühne im Fenster); die Bildmitte der Kamera liegt dann nicht in der Mitte des Canvas
    const vw = cmr.view && cmr.view.enabled ? cmr.view : null, mx = vw ? (vw.fullWidth / 2 - vw.offsetX) * cw / vw.width : cw / 2, my = vw ? (vw.fullHeight / 2 - vw.offsetY) * ch / vw.height : ch / 2;
    st(root, "left", cs.left, "px"); st(root, "top", cs.top, "px"); st(root, "width", cw, "px"); st(root, "height", ch, "px"); st(root, "perspective", f, "px"); st(root, "perspectiveOrigin", `${mx}px ${my}px`);
    // Kamera: translate(Mitte) · translateZ(f) · matrixWorldInverse mit gespiegelter y-Zeile (CSS y zeigt nach unten)
    const ce = cmr.matrixWorldInverse.elements;
    const ck = `translate(${mx}px,${my}px) translateZ(${f}px) matrix3d(${[ce[0], -ce[1], ce[2], ce[3], ce[4], -ce[5], ce[6], ce[7], ce[8], -ce[9], ce[10], ce[11], ce[12], -ce[13], ce[14], ce[15]].map(EPS).join(",")})`;
    st(cam, "transform", ck);
    // Objekt: matrixWorld · Skalierung (w/W, −h/H) · Ursprung in die Mitte; Rückseite und Lage hinter der Kamera sind unsichtbar
    V.copy(cmr.matrixWorldInverse).multiply(pr.mesh.matrixWorld);
    const e = V.elements, vorn = -(e[8] * e[12] + e[9] * e[13] + e[10] * e[14]) > 0;
    let davor = true; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(sx * w / 2, sy * h / 2, 0).applyMatrix4(V); if (v.z > -1e-3) davor = false; }
    if (!vorn || !davor) { st(el, "display", "none"); return; }
    M.copy(pr.mesh.matrixWorld).multiply(S).multiply(T);
    st(el, "transform", `matrix3d(${M.elements.map(EPS).join(",")})`); st(el, "opacity", op); st(el, "display", "block");
    // Inhalt: nur neu abgleichen, wenn sich Zustand (mit Cursor), Schriften oder Bilder geändert haben
    const z = cfg.zustand(), ik = JSON.stringify(z) + "|" + (geladen('400 12px "Inter"') ? 1 : 0) + (geladen('400 12px "JetBrains Mono"') ? 1 : 0) + (geladen('400 12px "Newsreader N4"') ? 1 : 0) + (geladen('500 12px "Schibsted Grotesk"') ? 1 : 0) + "|" + bildStand + "." + eigen;
    if (ik !== inhaltKey) { inhaltKey = ik; abgleich(inhalt, cfg.layout(z)); }
  });
  return { pr, el, zeichne, get deckkraft() { return op; } };
}
