// abspieler.js — Rohschnitt: Uhr, Bedienung, Zeichnen, window.FILM. Die Bahn (bahn.js) kennt nur die Filmzeit t; hier läuft die Zeit.
import * as THREE from "three";
import * as D from "./film.js";
import { bahnBauen } from "./bahn.js";
import { weltBauen } from "./welt.js";

// ---------- Stellschrauben ----------
const BEDIENUNG = {
  fahrtSekunden: 1.5,     // schneller Vorlauf zu einem Nachbarkapitel (Anfahren, Bremsen)
  fahrtMax: 12.5,         // weiter entfernte Ziele: überblenden statt fahren (s Filmzeit)
  blendeMs: 170,          // Dauer der Überblendung (Ausblenden; dann Einblenden)
  radSekundenJePixel: .01, // Mausrad: Filmsekunden je Pixel Rollweg (100 Pixel = 1 s)
  radGlaetten: 12,        // Nachlauf des Spulens (1 / s)
  radRuhe: 600            // nach so vielen ms ohne Rad läuft der Film weiter, wenn er vor dem Spulen lief
};

const $ = id => document.getElementById(id);
const canvas = $("c"), B = bahnBauen(D), dauer = B.dauer;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const welt = weltBauen(B, D, renderer);

// ---------- Zustand der Wiedergabe ----------
let t = 0, spielt = false, fahrt = null, radZiel = null, radLetzte = 0, spieltVorher = false, halt = false, schmutzig = true, raf = 0, letzteUhr = 0, gezeichnet = -1, scrub = null;
const fpsFenster = []; let calls = 0, tri = 0;
const fmt = x => x.toFixed(1).replace(".", ",");
const kapitel = B.kapitel;

// ---------- Zeichnen: genau das Bild zur Zeit t ----------
function zeichne(zeit) {
  t = Math.min(dauer, Math.max(0, zeit));
  const z = B.zustand(t);
  welt.anwenden(z, t);
  renderer.render(welt.scene, welt.cam);
  calls = renderer.info.render.calls; tri = renderer.info.render.triangles;
  gezeichnet = t; schmutzig = false; oberflaecheAktualisieren();
}
function groesse() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h); welt.cam.aspect = w / h; welt.cam.updateProjectionMatrix(); schmutzig = true; anfordern();
}

// ---------- Oberfläche ----------
const spur = $("spur"), fort = $("fort"), uhr = $("uhr"), name = $("name"), bPlay = $("bPlay"), pPlay = $("pPlay"), blende = $("blende"), hud = $("hud");
const PLAY = "M7 4l13 8-13 8z", PAUSE = "M6 4h4v16H6zM14 4h4v16h-4z";
const zeit = $("zeit");
kapitel.forEach(k => {
  const b = document.createElement("button"); b.type = "button"; b.className = "marke"; b.style.left = (k.t / dauer * 100) + "%";
  b.setAttribute("aria-label", `Kapitel ${k.nr}: ${k.name}, bei ${fmt(k.t)} Sekunden`); b.title = `${k.nr} · ${k.name}`; b.dataset.nr = k.nr;
  b.addEventListener("click", () => springe(k.t)); zeit.appendChild(b);
});
spur.setAttribute("aria-valuemax", String(Math.round(dauer)));
const kapitelJetzt = zeit => { let i = 0; B.haeuser.forEach((h, j) => { if (zeit >= h.T0) i = j; }); return i; };   // Kapitel = Haus, dessen Abschnitt (Flug und Raum) die Zeit enthält
function oberflaecheAktualisieren() {
  fort.style.width = (t / dauer * 100) + "%"; uhr.textContent = `${fmt(t)} / ${fmt(dauer)} s`;
  spur.setAttribute("aria-valuenow", t.toFixed(1)); spur.setAttribute("aria-valuetext", `${fmt(t)} Sekunden`);
  const i = kapitelJetzt(t); name.textContent = `Kapitel ${kapitel[i].nr} · ${kapitel[i].name}`;
  zeit.querySelectorAll(".marke").forEach((m, j) => m.classList.toggle("jetzt", j === i));
}
const laeuft = () => spielt || spieltVorher;   // läuft oder läuft nach dem Vorlauf bzw. Spulen weiter
function spielenAnzeigen() { pPlay.setAttribute("d", laeuft() ? PAUSE : PLAY); bPlay.setAttribute("aria-label", laeuft() ? "Pause" : "Wiedergabe starten"); }

// ---------- Uhr ----------
function anfordern() { if (!raf) raf = requestAnimationFrame(schritt); }
let vorher = 0;
function schritt(jetzt) {
  raf = 0;
  const dt = vorher ? Math.min(.1, (jetzt - vorher) / 1000) : 1 / 60; vorher = jetzt;
  if (dt > 0) { fpsFenster.push(dt); if (fpsFenster.length > 40) fpsFenster.shift(); }
  let weiter = false;
  if (halt) weiter = true;
  else if (fahrt) {   // Vorlauf: weich anfahren und bremsen (Hermite-Ease, 6x^5 − 15x^4 + 10x^3)
    const x = Math.min(1, (jetzt - fahrt.start) / (fahrt.dauer * 1000)), e = x * x * x * (x * (6 * x - 15) + 10);
    t = fahrt.von + (fahrt.nach - fahrt.von) * e;
    if (x >= 1) { t = fahrt.nach; fahrt = null; if (spieltVorher) { spielt = true; spieltVorher = false; spielenAnzeigen(); } }
    weiter = true; schmutzig = true;
  } else if (radZiel !== null) {   // Spulen mit dem Rad: weicher Nachlauf der Anzeige
    const a = 1 - Math.exp(-dt * BEDIENUNG.radGlaetten); t += (radZiel - t) * a; if (Math.abs(radZiel - t) < .002) t = radZiel;
    schmutzig = true; weiter = true;
    if (t === radZiel && jetzt - radLetzte > BEDIENUNG.radRuhe) { radZiel = null; if (spieltVorher) { spielt = true; spieltVorher = false; spielenAnzeigen(); } }
  } else if (spielt) {
    t += dt; schmutzig = true; weiter = true;
    if (t >= dauer) { t = dauer; spielt = false; spielenAnzeigen(); }
  }
  if (schmutzig || t !== gezeichnet) zeichne(t);
  if (weiter || spielt) anfordern();
}

// ---------- Bedienung ----------
function play(an) {
  if (an && !fahrt) { if (t >= dauer - .01) t = 0; }
  spielt = an; spieltVorher = false; radZiel = null; spielenAnzeigen(); schmutzig = true; anfordern();
}
function fahrtZu(ziel) {
  ziel = Math.min(dauer, Math.max(0, ziel));
  if (!fahrt) spieltVorher = spieltVorher || spielt;
  spielt = false; radZiel = null; fahrt = { von: t, nach: ziel, start: performance.now(), dauer: BEDIENUNG.fahrtSekunden }; spielenAnzeigen(); anfordern();
}
function springe(ziel) {
  const von = fahrt ? fahrt.nach : t;
  if (Math.abs(ziel - von) <= BEDIENUNG.fahrtMax) return fahrtZu(ziel);
  if (!fahrt) spieltVorher = spieltVorher || spielt;
  fahrt = null; radZiel = null; spielt = false; halt = true; spielenAnzeigen(); blende.classList.add("an");
  setTimeout(() => { t = Math.min(dauer, Math.max(0, ziel)); schmutzig = true; blende.classList.remove("an"); halt = false; if (spieltVorher) { spielt = true; spieltVorher = false; spielenAnzeigen(); } anfordern(); }, BEDIENUNG.blendeMs);
  anfordern();
}
function nachbar(richtung) {
  const ref = fahrt ? fahrt.nach : t;
  if (richtung > 0) { const z = kapitel.find(k => k.t > ref + .25); fahrtZu(z ? z.t : dauer); }
  else { const z = [...kapitel].reverse().find(k => k.t < ref - .5); fahrtZu(z ? z.t : 0); }
}
bPlay.addEventListener("click", () => play(!laeuft()));
$("bZurueck").addEventListener("click", () => nachbar(-1));
$("bWeiter").addEventListener("click", () => nachbar(1));
window.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const knopf = e.target instanceof HTMLElement && e.target.tagName === "BUTTON";
  if (e.code === "Space" && !knopf) { e.preventDefault(); play(!laeuft()); }
  else if (e.code === "ArrowRight") { e.preventDefault(); nachbar(1); }
  else if (e.code === "ArrowLeft") { e.preventDefault(); nachbar(-1); }
});
window.addEventListener("wheel", e => {   // Mausrad und Trackpad spulen die Filmzeit, der Film pausiert dabei
  e.preventDefault();
  const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
  if (fahrt) { spieltVorher = spieltVorher || false; fahrt = null; }
  if (radZiel === null && spielt) spieltVorher = true;
  spielt = false; radLetzte = performance.now(); radZiel = Math.min(dauer, Math.max(0, (radZiel ?? t) + d * BEDIENUNG.radSekundenJePixel)); spielenAnzeigen(); anfordern();
}, { passive: false });
// Zeitleiste: Klick springt (fährt oder blendet), Ziehen spult
const zuZeit = e => { const r = spur.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * dauer; };
zeit.addEventListener("pointerdown", e => {
  if (e.target.closest(".marke")) return;
  zeit.setPointerCapture(e.pointerId); scrub = { x: e.clientX, bewegt: false, spielte: spielt || spieltVorher };
});
zeit.addEventListener("pointermove", e => {
  if (!scrub) return;
  if (!scrub.bewegt && Math.abs(e.clientX - scrub.x) > 4) { scrub.bewegt = true; fahrt = null; radZiel = null; spielt = false; spielenAnzeigen(); }
  if (scrub.bewegt) { t = zuZeit(e); schmutzig = true; anfordern(); }
});
const scrubEnde = e => {
  if (!scrub) return;
  const s = scrub; scrub = null;
  if (s.bewegt) { if (s.spielte) play(true); } else springe(zuZeit(e));
};
zeit.addEventListener("pointerup", scrubEnde); zeit.addEventListener("pointercancel", () => { scrub = null; });
window.addEventListener("resize", groesse);

// ---------- Adresse: #t=12.5, #kapitel=3, #hud, #aufnahme (ohne Leiste) ----------
function adresse() {
  const p = new URLSearchParams(location.hash.slice(1));
  hud.hidden = !p.has("hud"); document.body.classList.toggle("aufnahme", p.has("aufnahme"));
  if (p.has("t")) { const x = parseFloat(p.get("t").replace(",", ".")); if (isFinite(x)) { fahrt = null; radZiel = null; t = Math.min(dauer, Math.max(0, x)); schmutzig = true; } }
  else if (p.has("kapitel")) { const k = kapitel[+p.get("kapitel")]; if (k) { fahrt = null; radZiel = null; t = k.t; schmutzig = true; } }
  anfordern();
}
window.addEventListener("hashchange", adresse);

// ---------- HUD ----------
function hudAktualisieren() {
  if (hud.hidden) return;
  const dt = 1 / 30, a = B.zustand(Math.max(0, t - dt)), b = B.zustand(Math.min(dauer, t + dt)), d = Math.min(dauer, t + dt) - Math.max(0, t - dt) || dt;
  const nr = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, ra = nr(a.ziel.map((x, i) => x - a.kamera[i])), rb = nr(b.ziel.map((x, i) => x - b.kamera[i]));
  const v = Math.hypot(...b.kamera.map((x, i) => x - a.kamera[i])) / d, w = Math.acos(Math.min(1, ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2])) * 180 / Math.PI / d;
  const mittel = fpsFenster.length ? fpsFenster.reduce((s, x) => s + x, 0) / fpsFenster.length : 0, f = x => x.toLocaleString("de-DE");
  hud.textContent = `Rohschnitt  t ${fmt(t)} s\nBild ${mittel ? Math.round(1 / mittel) : "–"} fps · Aufrufe ${calls} · Dreiecke ${f(tri)}\nKamera ${v.toFixed(1)} E/s · Blick ${w.toFixed(1)} °/s\nStadt ${f(welt.instanzen.stadt)} Quader`;
}
setInterval(hudAktualisieren, 250);

// ---------- Schnittstelle für Werkzeuge ----------
window.FILM = {
  dauer, kapitel: kapitel.map(k => ({ nr: k.nr, name: k.name, t: k.t })),
  setze(zeit) { fahrt = null; radZiel = null; zeichne(zeit); return t; },   // zeichnet genau das Bild zur Zeit zeit (Sekunden)
  mass: () => B.mass(), zustand: zeit => B.zustand(zeit)
};

groesse(); adresse(); spielenAnzeigen(); zeichne(t);
