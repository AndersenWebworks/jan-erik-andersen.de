// Stationsnavigation der Gesamtfassung (Erik, 24.11.2026: „dezente vor und zurück buttons, die mit nem guten tempo von station zu station fahren, tastatursteuerung und einen dezenten play button,
// der durch alle szenen fährt in einem gut lesbaren speed“). Kein Build, kein Eingriff in die Bühnen: die Seite bleibt eine native Scrollseite, nav.js scrollt sie nur an, wie es der Nutzer sonst mit
// der Hand täte. Es gibt keine Scroll-Locks: Rad, Touch, Tasten und Scrollleiste behalten ihre Wirkung und brechen eine Fahrt oder Play sofort ab.
// Stationen: seite.js navStationen() (Kopfkommentar dort) rechnet sie aus den Abschnitten und Textfenstern der Szenen (ablauf.js *_PLAN, lage.js *.halte, *.rampe, dieselbe Zeitrechnung wie die Seite selbst),
// neu nach jedem Neumessen (Ereignis „seite-neu“ nach alles(): Größenänderung, Schrift geladen, Szene gebaut). Hier steht keine Stelle von Hand.
// Fahrt (Knopf, Pfeil rechts / links): Ziel ist die nächste Station vor bzw. hinter dem jetzigen Scrollstand (Toleranz TOL), Dauer nach Abstand (lage.js NAV.fahrt), Verlauf Sinus (weich an, weich aus).
// Gescrollt wird mit einer eigenen rAF-Fahrt (window.scrollTo je Bild), auch mit Lenis: Lenis folgt dem nativen Scrollstand von selbst (wie bei der Scrollleiste); ein gleitendes Mausrad wird davor mit
// lenis.reset() beendet (Lenis' scrollTo hielte sich nach dem Neuaufbau an keine Zeit, und mit „reduzierter Bewegung“ spränge es). Wird während einer Fahrt erneut gedrückt (gleiche Richtung), geht es
// zur übernächsten Station weiter: das neue Stück beginnt mit der Geschwindigkeit der laufenden Fahrt (auslaufend), statt neu anzufahren. Gegenrichtung: von der jetzigen Stelle zurück.
// Play (Knopf oder P): fährt nacheinander durch alle Stationen bis zur letzten (Kontakt, Wege), an jeder mit einer Lesepause nach Textmenge (lage.js NAV.play.lesen, Wörter aus navStationen) und ruhigen
// Fahrten (NAV.play.fahrt). Am Ende hält es an: die letzte Station liegt vor dem Loop-Flug in die Schleife (NAV.ende), Play löst ihn nie aus. Jede Eingabe (Rad, Touch, Scrollleiste, Tasten außer Play,
// Pfeil links / rechts, Escape) und jeder Wechsel des Tabs stoppt Play; eine Bewegung der Seite, die nicht von hier kommt, ebenso.
// Tasten: Pfeil rechts = nächste, Pfeil links = vorige Station, P = Play / Pause, Escape = Play stoppen. Pfeil auf / ab, Bild auf / ab, Leertaste, Pos1, Ende bleiben natives Scrollen (sie stoppen nur Play).
// Nicht bei Strg, Alt, Meta oder Umschalt (Umschalt nur bei P), nicht in Eingabefeldern, nicht auf Links, Auswahllisten oder Reglern mit eigener Bedeutung.
// Handy (bis lage.js SCHMAL): Knöpfe 40 px, unten rechts; sie blenden sich aus, solange der Finger die Seite bewegt, und kommen kurz danach wieder (nicht über Text, wenn man liest). Druck: ausgeblendet (stil.css).
// Markup: index.html .nav (hidden, bis dieses Skript läuft); Gestaltung stil.css „Stationsnavigation“; Stellgrößen lage.js NAV. Prüfhilfe: window.__nav.
import { NAV, SCHMAL } from "./lage.js";
import { nav as seite } from "./seite.js";

const d = document, $ = (s, r = d) => r.querySelector(s);
const wurzel = $(".nav");
if (NAV.an && wurzel) start();

function start() {
  const zurueck = $(".nav-zurueck", wurzel), vor = $(".nav-vor", wurzel), spielt = $(".nav-play", wurzel);
  const klein = matchMedia(`(max-width: ${SCHMAL}px)`);
  const TOL = 6;                                                   // px: so nah an einer Station gilt man als dort
  const lenis = seite.lenis;
  let L = null;                                                    // Stationen (null = neu rechnen)
  let fahrt = null;                                                // laufende Fahrt { von, nach, dir, dauer, ease, t0, letzt, v, id, fertig }
  let play = false, timer = 0, ruhe = 0;                           // ruhe: Scrollstand, an dem Play seine Pause hält
  let still = 0;                                                   // Handy: Zeitgeber zum Wiedereinblenden

  const stationen = () => L || (L = seite.stationen());
  const sanft = u => .5 - Math.cos(Math.PI * u) / 2;
  const aus = u => 1 - (1 - u) ** 3;
  const dauer = (abstand, q) => Math.min(q.max, q.min + q.je * abstand / innerHeight) * 1000;

  // ---------- Anzeige ----------
  function zustand() {
    const S = stationen(), y = scrollY;
    const hinten = S.some(s => s.y < y - TOL), vorn = S.some(s => s.y > y + TOL);
    setze(zurueck, hinten); setze(vor, vorn); setze(spielt, vorn || play);
  }
  const setze = (b, an) => { const v = String(!an); if (b.getAttribute("aria-disabled") !== v) b.setAttribute("aria-disabled", v); };
  const spielAnzeige = () => { spielt.setAttribute("aria-pressed", String(play)); spielt.title = play ? "Anhalten (P, Esc)" : "Automatisch durch alle Stationen (P)"; };
  let warte = 0;
  const bald = () => { if (!warte) warte = requestAnimationFrame(() => { warte = 0; zustand(); }); };

  // ---------- Fahrt ----------
  function stopFahrt() { if (fahrt) { cancelAnimationFrame(fahrt.id); fahrt = null; } }
  function stopPlay() { clearTimeout(timer); timer = 0; if (play) { play = false; spielAnzeige(); bald(); } }
  function stopAlles() { stopFahrt(); stopPlay(); }
  // nach y fahren; q = Dauern (lage.js NAV.fahrt / play.fahrt); folge: eine laufende Fahrt in dieselbe Richtung setzt sich mit ihrer Geschwindigkeit fort
  function fahre(y, q, fertig, folge = false) {
    const von = scrollY, v0 = folge && fahrt ? fahrt.v : 0, dir = Math.sign(y - von);
    stopFahrt();
    if (lenis) lenis.reset();                                      // gleitet das Mausrad noch, endet es hier; Lenis folgt danach dem nativen Stand
    const s = Math.abs(y - von);
    if (s < 1) { if (fertig) fertig(); return; }
    // Fortsetzung: auslaufend (1 − (1 − u)³ beginnt mit Steigung 3), Dauer so, dass die Anfangsgeschwindigkeit der laufenden Fahrt entspricht; sonst weich an, weich aus
    const fort = v0 > .2;
    const T = fort ? Math.min(q.max * 1000, Math.max(q.min * 600, 3 * s / v0)) : dauer(s, q);
    fahrt = { von, nach: y, dir, dauer: T, ease: fort ? aus : sanft, t0: 0, letzt: von, v: 0, tz: 0, id: 0, fertig };
    fahrt.id = requestAnimationFrame(tick);
  }
  function tick(t) {
    const f = fahrt; if (!f) return;
    if (!f.t0) { f.t0 = t; f.tz = t; }
    if (Math.abs(scrollY - f.letzt) > 24) { stopAlles(); return; }  // die Seite hat sich woanders hin bewegt (Scrollleiste, Sprungmarke): nicht dagegen anfahren
    const u = Math.min(1, (t - f.t0) / f.dauer), y = f.von + (f.nach - f.von) * f.ease(u);
    if (t > f.tz) f.v = Math.abs(y - f.letzt) / (t - f.tz);        // px je ms (für die Fortsetzung)
    f.tz = t; f.letzt = y;
    scrollTo({ top: y, left: 0, behavior: "instant" });
    seite.weck();
    if (u >= 1) { fahrt = null; bald(); if (f.fertig) f.fertig(); } else f.id = requestAnimationFrame(tick);
  }
  const nahe = (S, y) => S.reduce((b, s, i) => Math.abs(s.y - y) < Math.abs(S[b].y - y) ? i : b, 0);

  // Knopf, Taste: eine Station weiter (dir 1) oder zurück (−1)
  function schritt(dir) {
    const S = stationen(); if (!S.length) return;
    let i;
    if (fahrt && fahrt.dir === dir) i = nahe(S, fahrt.nach) + dir;  // läuft schon eine Fahrt in diese Richtung: die übernächste
    else if (dir > 0) i = S.findIndex(s => s.y > scrollY + TOL);
    else { i = -1; S.forEach((s, k) => { if (s.y < scrollY - TOL) i = k; }); }
    if (i < 0 || i >= S.length) return;
    fahre(S[i].y, NAV.fahrt, null, !!fahrt && fahrt.dir === dir);
  }

  // ---------- Play ----------
  const lesezeit = s => { const q = NAV.play.lesen; return (s && s.w ? Math.min(q.max, q.basis + q.wort * s.w) : q.leer) * 1000; };
  function spiele(erst) {
    if (!play) return;
    const S = stationen(), i = S.findIndex(s => s.y > scrollY + TOL);
    if (i < 0) { stopPlay(); return; }
    const los = () => fahre(S[i].y, NAV.play.fahrt, () => ankunft(S[i], i === S.length - 1));
    if (erst) timer = setTimeout(los, NAV.play.start * 1000); else los();
  }
  function ankunft(s, letzte) {
    if (!play) return;
    if (letzte) { stopPlay(); return; }                            // Kontakt erreicht: anhalten, ohne den Loop auszulösen
    ruhe = scrollY;
    timer = setTimeout(() => spiele(false), lesezeit(s));
  }
  function playAn() { if (play) return; stopFahrt(); if (lenis) lenis.reset(); ruhe = scrollY; play = true; spielAnzeige(); bald(); spiele(true); }
  const playUm = () => { if (play) stopPlay(); else playAn(); };

  // ---------- Eingaben ----------
  zurueck.addEventListener("click", () => { stopPlay(); schritt(-1); });
  vor.addEventListener("click", () => { stopPlay(); schritt(1); });
  spielt.addEventListener("click", playUm);

  // Eingabe des Nutzers (Rad, Touch, Scrollleiste): Fahrt und Play brechen ab; am Handy blendet sich die Leiste für die Dauer der Geste aus
  addEventListener("wheel", stopAlles, { passive: true, capture: true });
  addEventListener("touchstart", e => {
    if (e.target instanceof Element && e.target.closest(".nav")) return;                // ein Tippen auf die Knöpfe ist keine Geste auf der Seite
    stopAlles();
    if (klein.matches) { clearTimeout(still); wurzel.classList.add("still"); }
  }, { passive: true, capture: true });
  const lose = () => { if (wurzel.classList.contains("still")) { clearTimeout(still); still = setTimeout(() => wurzel.classList.remove("still"), 1100); } };
  addEventListener("touchend", lose, { passive: true, capture: true });
  addEventListener("touchcancel", lose, { passive: true, capture: true });
  addEventListener("mousedown", e => { if (e.clientX >= d.documentElement.clientWidth) stopAlles(); }, { passive: true, capture: true });   // Scrollleiste
  addEventListener("scroll", () => {
    if (fahrt && Math.abs(scrollY - fahrt.letzt) > 24) stopAlles();                     // woanders hin bewegt (die Fahrt prüft es auch je Bild)
    else if (play && !fahrt && Math.abs(scrollY - ruhe) > 8) stopAlles();               // in der Lesepause weggescrollt
    bald();
  }, { passive: true });
  d.addEventListener("visibilitychange", () => { if (d.hidden) stopAlles(); });
  d.addEventListener("seite-neu", () => { L = null; bald(); });

  // Tasten
  const TEXT = "input, textarea, select, [contenteditable], [contenteditable] *, [role='textbox'], [role='slider'], [role='spinbutton'], [role='combobox']";
  const SCROLLTASTEN = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Spacebar"];
  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || !(e.target instanceof Element)) return;
    const t = e.target, k = e.key, imText = t.closest(TEXT), aufLink = t.closest("a[href], summary, audio, video");
    if (k === "p" || k === "P") { if (imText || e.repeat) return; e.preventDefault(); playUm(); return; }
    if (e.shiftKey) return;
    if (k === "Escape") { if (play) { stopPlay(); stopFahrt(); } return; }
    if (k === "ArrowRight" || k === "ArrowLeft") {
      if (imText || aufLink) return;
      e.preventDefault();
      if (e.repeat) return;
      stopPlay(); schritt(k === "ArrowRight" ? 1 : -1);
      return;
    }
    // Rad, Pfeil auf / ab, Bild auf / ab, Leertaste, Pos1, Ende: natives Scrollen, Play (und eine Fahrt) weichen; Leertaste auf dem Play-Knopf schaltet ihn
    if (SCROLLTASTEN.includes(k) && !imText && !(t === spielt && (k === " " || k === "Spacebar"))) stopAlles();
  });

  spielAnzeige();
  zustand();
  wurzel.hidden = false;
  window.__nav = { stationen, schritt, playUm, zustand: () => ({ y: scrollY, play, fahrt: !!fahrt, stationen: stationen().length }) };
}
