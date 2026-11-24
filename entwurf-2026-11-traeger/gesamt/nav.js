// Stationsnavigation der Gesamtfassung (Erik, 24.11.2026: „dezente vor und zurück buttons, die mit nem guten tempo von station zu station fahren, sowie tastatursteuerung“; Play am selben Tag
// wieder entfernt: „play wird zu tüdelig mit timing, raus damit und die buttons dafür unten mittig und etwas schicker und intuitiver gestaltet“; danach „die animationen werden im next / prev mode
// etwas zu schnell abgespielt“: die Fahrten sind länger, lage.js NAV.fahrt).
// Kein Eingriff in die Bühnen: die Seite bleibt eine native Scrollseite, nav.js scrollt sie nur an, wie es der Nutzer sonst mit der Hand täte. Keine Scroll-Locks: Rad, Touch, Tasten und Scrollleiste
// behalten ihre Wirkung und brechen eine Fahrt sofort ab.
// Stationen: seite.js navStationen() (Kopfkommentar dort) rechnet sie aus den Abschnitten und Textfenstern der Szenen, neu nach jedem Neumessen (Ereignis „seite-neu“). Hier steht keine Stelle von Hand.
// Fahrt (Knopf, Pfeil rechts / links): Ziel ist die nächste Station vor bzw. hinter dem jetzigen Scrollstand (Toleranz TOL), Dauer nach Abstand (lage.js NAV.fahrt), Verlauf Sinus. Eigene rAF-Fahrt
// (window.scrollTo je Bild), auch mit Lenis (lenis.reset() beendet vorher ein gleitendes Mausrad). Erneuter Druck in dieselbe Richtung: zur übernächsten Station, mit der Geschwindigkeit der laufenden Fahrt.
// Anzeige: Leiste unten mittig; zwischen den Pfeilen der Name des Kapitels (Überschrift der Szene, davor „Start“) und darunter ein feiner Fortschrittsstrich über alle Stationen.
// Loop rückwärts (24.11.2026, schleife.js): Pfeil links / Zurück an Station 0 springt nicht in den Rückwärts-Loop (bleibt deaktiviert); Pfeil auf und Bild auf lösen ihn dort aus (schleife.js), nicht diese Leiste.
// Tasten: Pfeil rechts = nächste, Pfeil links = vorige Station. Pfeil auf / ab, Bild auf / ab, Leertaste, Pos1, Ende bleiben natives Scrollen. Nicht bei Strg, Alt, Meta, Umschalt, in Eingabefeldern, auf Links.
// Handy (bis lage.js SCHMAL): größere Flächen, die Leiste blendet sich aus, solange der Finger die Seite bewegt. Druck: ausgeblendet. Markup index.html .nav, Gestaltung stil.css „Stationsnavigation“.
import { NAV, SCHMAL } from "./lage.js";
import { nav as seite } from "./seite.js";

const d = document, $ = (s, r = d) => r.querySelector(s);
const wurzel = $(".nav");
if (NAV.an && wurzel) start();

function start() {
  const zurueck = $(".nav-zurueck", wurzel), vor = $(".nav-vor", wurzel), titel = $(".nav-titel", wurzel), balken = $(".nav-balken i", wurzel);
  const klein = matchMedia(`(max-width: ${SCHMAL}px)`);
  const TOL = 6;                                                   // px: so nah an einer Station gilt man als dort
  const lenis = seite.lenis;
  let L = null, fahrt = null, still = 0;

  const stationen = () => L || (L = seite.stationen());
  const sanft = u => .5 - Math.cos(Math.PI * u) / 2;
  const aus = u => 1 - (1 - u) ** 3;
  const dauer = (abstand, q) => Math.min(q.max, q.min + q.je * abstand / innerHeight) * 1000;
  // Kapitelname je Szene: die ganze Überschrift („Neue Website“, nicht nur ihr fetter Teil)
  const namen = {};
  d.querySelectorAll("section.haus[data-haus]").forEach(s => { const h = $("h2", s); if (h) namen[s.dataset.haus] = h.textContent.replace(/\s+/g, " ").trim(); });

  // ---------- Anzeige ----------
  let warte = 0;
  const bald = () => { if (!warte) warte = requestAnimationFrame(() => { warte = 0; zustand(); }); };
  const setze = (b, an) => { const v = String(!an); if (b.getAttribute("aria-disabled") !== v) b.setAttribute("aria-disabled", v); };
  // Steht die Kopie der Eröffnung unter Kontakt genau im Fenster (Sprungstelle der Schleife, schleife.js), zeigt die Leiste „Start“ wie bei Scroll 0 (der Sprung, auch der rückwärts, ändert das Bild nicht)
  const lage = () => scrollY >= seite.schleifeOben() - 1 ? 0 : scrollY;
  function zustand() {
    const S = stationen(), sy = lage(), y = fahrt ? fahrt.nach : sy;
    const weiter = S.some(s => s.y > sy + TOL);
    setze(zurueck, S.some(s => s.y < sy - TOL)); setze(vor, weiter);
    wurzel.classList.toggle("ende", !weiter && S.length > 0);
    if (!S.length) return;
    let i = 0; S.forEach((s, k) => { if (s.y <= y + TOL) i = k; });   // aktuelle Station: die letzte erreichte (während einer Fahrt das Ziel)
    const n = S[i].haus ? namen[S[i].haus] || "" : "Start";
    if (titel.textContent !== n) titel.textContent = n;
    balken.style.transform = `scaleX(${S.length > 1 ? (i / (S.length - 1)).toFixed(4) : 1})`;
  }

  // ---------- Fahrt ----------
  const stop = () => { if (fahrt) { cancelAnimationFrame(fahrt.id); fahrt = null; bald(); } };
  function fahre(y, q, folge = false) {
    const von = scrollY, v0 = folge && fahrt ? fahrt.v : 0, dir = Math.sign(y - von);
    if (fahrt) { cancelAnimationFrame(fahrt.id); fahrt = null; }
    if (lenis) lenis.reset();
    const s = Math.abs(y - von);
    if (s < 1) return;
    const fort = v0 > .2;
    const T = fort ? Math.min(q.max * 1000, Math.max(q.min * 600, 3 * s / v0)) : dauer(s, q);
    fahrt = { von, nach: y, dir, dauer: T, ease: fort ? aus : sanft, t0: 0, letzt: von, v: 0, tz: 0, id: 0 };
    fahrt.id = requestAnimationFrame(tick);
    bald();
  }
  function tick(t) {
    const f = fahrt; if (!f) return;
    if (!f.t0) { f.t0 = t; f.tz = t; }
    if (Math.abs(scrollY - f.letzt) > 24) { stop(); return; }       // die Seite hat sich woanders hin bewegt: nicht dagegen anfahren
    const u = Math.min(1, (t - f.t0) / f.dauer), y = f.von + (f.nach - f.von) * f.ease(u);
    if (t > f.tz) f.v = Math.abs(y - f.letzt) / (t - f.tz);
    f.tz = t; f.letzt = y;
    scrollTo({ top: y, left: 0, behavior: "instant" });
    seite.weck();
    if (u >= 1) { fahrt = null; bald(); } else f.id = requestAnimationFrame(tick);
  }
  const nahe = (S, y) => S.reduce((b, s, i) => Math.abs(s.y - y) < Math.abs(S[b].y - y) ? i : b, 0);
  function schritt(dir) {
    const S = stationen(); if (!S.length) return;
    let i;
    if (fahrt && fahrt.dir === dir) i = nahe(S, fahrt.nach) + dir;
    else if (dir > 0) i = S.findIndex(s => s.y > scrollY + TOL);
    else { i = -1; S.forEach((s, k) => { if (s.y < scrollY - TOL) i = k; }); }
    if (i < 0 || i >= S.length) return;
    fahre(S[i].y, NAV.fahrt, !!fahrt && fahrt.dir === dir);
  }

  // ---------- Eingaben ----------
  zurueck.addEventListener("click", () => schritt(-1));
  vor.addEventListener("click", () => schritt(1));
  addEventListener("wheel", stop, { passive: true, capture: true });
  addEventListener("touchstart", e => {
    if (e.target instanceof Element && e.target.closest(".nav")) return;   // ein Tippen auf die Knöpfe ist keine Geste auf der Seite
    stop();
    if (klein.matches) { clearTimeout(still); wurzel.classList.add("still"); }
  }, { passive: true, capture: true });
  const lose = () => { if (wurzel.classList.contains("still")) { clearTimeout(still); still = setTimeout(() => wurzel.classList.remove("still"), 1100); } };
  addEventListener("touchend", lose, { passive: true, capture: true });
  addEventListener("touchcancel", lose, { passive: true, capture: true });
  addEventListener("mousedown", e => { if (e.clientX >= d.documentElement.clientWidth) stop(); }, { passive: true, capture: true });   // Scrollleiste
  addEventListener("scroll", () => { if (fahrt && Math.abs(scrollY - fahrt.letzt) > 24) stop(); bald(); }, { passive: true });
  d.addEventListener("visibilitychange", () => { if (d.hidden) stop(); });
  d.addEventListener("seite-neu", () => { L = null; bald(); });

  const TEXT = "input, textarea, select, [contenteditable], [contenteditable] *, [role='textbox'], [role='slider'], [role='spinbutton'], [role='combobox']";
  const SCROLLTASTEN = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Spacebar"];
  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !(e.target instanceof Element)) return;
    const t = e.target, k = e.key, imText = t.closest(TEXT), aufLink = t.closest("a[href], summary, audio, video");
    if (k === "ArrowRight" || k === "ArrowLeft") {
      if (imText || aufLink) return;
      e.preventDefault();
      if (!e.repeat) schritt(k === "ArrowRight" ? 1 : -1);
      return;
    }
    if (SCROLLTASTEN.includes(k) && !imText) stop();
  });

  zustand();
  wurzel.hidden = false;
  window.__nav = { stationen, schritt, zustand: () => ({ y: scrollY, fahrt: !!fahrt, stationen: stationen().length }) };
}
