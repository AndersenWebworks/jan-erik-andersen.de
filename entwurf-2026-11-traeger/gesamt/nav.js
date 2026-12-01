// Stationsnavigation der Gesamtfassung (Erik, 24.11.2026: „dezente vor und zurück buttons, die mit nem guten tempo von station zu station fahren, sowie tastatursteuerung“; Play am selben Tag
// wieder entfernt: „play wird zu tüdelig mit timing, raus damit und die buttons dafür unten mittig und etwas schicker und intuitiver gestaltet“; danach „die animationen werden im next / prev mode
// etwas zu schnell abgespielt“: die Fahrten sind länger, lage.js NAV.fahrt).
// Kein Eingriff in die Bühnen: die Seite bleibt eine native Scrollseite, nav.js scrollt sie nur an, wie es der Nutzer sonst mit der Hand täte. Keine Scroll-Locks: Rad, Touch, Tasten und Scrollleiste
// behalten ihre Wirkung und brechen eine Fahrt sofort ab.
// Stationen: seite.js navStationen() (Kopfkommentar dort) rechnet sie aus den Abschnitten und Textfenstern der Szenen, neu nach jedem Neumessen (Ereignis „seite-neu“). Hier steht keine Stelle von Hand.
// Fahrt (Knopf, Pfeil rechts / links): Ziel ist die nächste Station vor bzw. hinter dem jetzigen Scrollstand (Toleranz TOL), Dauer nach Abstand (lage.js NAV.fahrt), Verlauf Sinus. Eigene rAF-Fahrt
// (window.scrollTo je Bild), auch mit Lenis (lenis.reset() beendet vorher ein gleitendes Mausrad). Erneuter Druck in dieselbe Richtung: zur übernächsten Station, mit der Geschwindigkeit der laufenden Fahrt.
// Anzeige (Erik, 24.11.2026: „die Leiste wird die Seite im Kleinen“; lage.js NAV „Zeitleiste“, stil.css, Markup index.html .nav): senkrecht am rechten Rand, oben der Menüknopf, Pfeil hoch, die Zeitleiste, Pfeil runter.
// Zeitleiste: ein feiner Strich (NAV.laenge der Fensterhöhe); die Kapitel sitzen als Marken darauf, im Abstand ihrer echten Länge auf der Seite (Scrollstand der ersten Station des Kapitels, bezogen auf die Seitenlänge
// bis zur Sprungstelle der Schleife; neu gerechnet nach jedem „seite-neu“), die Stationen als feinere Striche dazwischen. Der rote Punkt zeigt den Stand und folgt dem Scrollen direkt (Scrollereignis, keine Verzögerung).
// Kapitelnamen: nur aus dem HTML gelesen (Überschrift jeder Sektion .haus; NAV.start nennt die erste Marke). Beim Überfahren der Leiste oder bei Tastaturfokus darin klappen links alle Namen zugleich auf (CSS);
// Klick auf Name oder Marke fährt wie die Pfeile (Dauer NAV.fahrt) zur ersten Station des Kapitels. Das Kapitel des Stands (während einer Fahrt das Ziel) steht kräftiger, aria-current.
// Menü: der Knopf (drei Striche) öffnet eine Liste in Klarschrift: die Kapitel, abgesetzt Impressum, Datenschutz und Barrierefreiheit (Links der Kontakt-Sektion .recht, hier nicht doppelt gepflegt; am Handy der Weg zu den Rechtsseiten). Escape und Klick daneben schließen,
// der Fokus geht beim Öffnen in die Liste und beim Schließen mit Escape zurück auf den Knopf, Pfeil auf / ab, Pos1 und Ende laufen durch die Liste, aria-expanded am Knopf.
// Loop rückwärts (24.11.2026, schleife.js): Pfeil links / Zurück an Station 0 springt nicht in den Rückwärts-Loop (bleibt deaktiviert); Pfeil auf und Bild auf lösen ihn dort aus (schleife.js), nicht diese Leiste.
// Tasten: Pfeil rechts = nächste, Pfeil links = vorige Station. Pfeil auf / ab, Bild auf / ab, Leertaste, Pos1, Ende bleiben natives Scrollen. Nicht bei Strg, Alt, Meta, Umschalt, in Eingabefeldern, auf Links.
// Magnet (24.11.2026, Erik: „die haltepunkte müssen ein wenig magnetisch sein“; lage.js MAGNET): kommt das Scrollen zur Ruhe (MAGNET.ruhe ms ohne Rad, Scroll, Touch, Taste) und liegt der Stand in einer Bühne nah an einer
// Station (Fang = Anteil der Strecke zum Nachbarn, höchstens MAGNET.max Bildschirmhöhen), gleitet die Seite in 0,4 … 0,7 s (ease-out) genau darauf. Die Stationen sind dieselben wie für die Knöpfe (stationen()). Kein Fang
// zwischen den Szenen (seite.js nav.buehne), nicht hinter der letzten Station einer Bühne (Ausgang), nicht beim Ziehen der Scrollleiste, nicht während einer Knopffahrt, nicht an der Sprungstelle der Schleife.
// Desktop: lenis.scrollTo (eigene Easing-Kurve, wird von Rad und Tasten wie jede Lenis-Bewegung abgelöst); ohne Lenis (Handy, schmale Fenster): eigene Fahrt (window.scrollTo je Bild) nach dem Ende des Wischs.
// Jede Eingabe (Rad, Touch, Taste, Scrollleiste) bricht die Fahrt sofort ab.
// Handy (bis lage.js SCHMAL): keine Leiste (Erik 24.11.2026: „Am Handy weglassen“), nur der Menüknopf, fest oben rechts, mit derselben Liste (stil.css). Druck: ausgeblendet.
// Handy-Schritte (29.11.2026, lage.js SCHRITT): ein Wisch fährt zur nächsten bzw. vorigen Station; dort ersetzt das den Magneten und den Nachschwung. Die Richtung entscheidet die erste Fingerbewegung,
// weil der Browser ein schon begonnenes natives Scrollen nicht mehr abgibt. Ein erneuter Wisch während der Fahrt in dieselbe Richtung geht zur übernächsten Station, ein Tippen lässt die Fahrt weiterlaufen.
import { NAV, MAGNET, SCHMAL, SCHRITT } from "./lage.js";
import { nav as seite } from "./seite.js";

const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
const wurzel = $(".nav");
if (NAV.an && wurzel) start();

function start() {
  const zurueck = $(".nav-zurueck", wurzel), vor = $(".nav-vor", wurzel);
  const knopf = $(".nav-menue-knopf", wurzel), menue = $(".nav-menue", wurzel), marken = $(".nav-marken", wurzel), punkt = $(".nav-punkt", wurzel), namen = $(".nav-namen", wurzel);
  const klein = matchMedia(`(max-width: ${SCHMAL}px)`);
  const TOL = 6;                                                   // px: so nah an einer Station gilt man als dort
  const lenis = seite.lenis;
  let L = null, fahrt = null, still = 0;

  const stationen = () => L || (L = seite.stationen());
  const sanft = u => .5 - Math.cos(Math.PI * u) / 2;
  const aus = u => 1 - (1 - u) ** 3;
  const dauer = (abstand, q) => Math.min(q.max, q.min + q.je * abstand / innerHeight) * 1000;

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
    if (!H) baue();
    kapitelMarkieren(y);
  }

  // ---------- Zeitleiste ----------
  // Kapitel: Start (Eröffnung und Kernsatz) und je Sektion .haus; Namen aus den Überschriften, nichts doppelt gepflegt
  const KAP = [{ id: "", ziel: "", name: NAV.start }, ...[...d.querySelectorAll("main .haus[data-haus]")].map(sec => {
    const h = $("h2", sec);
    return { id: sec.dataset.haus, ziel: sec.id, sec, name: (h ? h.textContent : sec.id).replace(/\s+/g, " ").trim() };
  })];
  const el = (tag, attr = {}, text) => { const e = d.createElement(tag); for (const k in attr) e.setAttribute(k, attr[k]); if (text != null) e.textContent = text; return e; };
  let H = 0, G = 1, OBEN = Infinity;                               // H: Länge des Striches (px), G: Länge der Seite bis zur Sprungstelle der Schleife (px), OBEN: Sprungstelle
  let K = [], jetztK = -1;                                         // K: je Kapitel { y (Scrollstand der ersten Station), p (Stelle auf dem Strich, px) }
  wurzel.style.setProperty("--nav-ein", NAV.ein); wurzel.style.setProperty("--nav-aus", NAV.aus); wurzel.style.setProperty("--nav-bleib", NAV.bleib); wurzel.style.setProperty("--nav-menue", NAV.menue);
  // Namen (einmal gebaut; die Stellen setzt baue())
  const nameLi = KAP.map((k, i) => { const li = el("li"), b = el("button", { type: "button", "data-k": i }, k.name); li.append(b); namen.append(li); return li; });
  const laenge = () => {
    const max = Math.max(1, Math.max(d.body.scrollHeight, d.documentElement.scrollHeight) - innerHeight), o = seite.schleifeOben();
    return { G: Math.max(1, isFinite(o) ? Math.min(o, max) : max), oben: o };
  };
  // Maße und Marken neu rechnen: Länge des Striches, Stellen der Kapitel (echte Länge), Striche der Stationen, Stellen der Namen (kleinster Abstand NAV.luecke)
  function baue() {
    const S = stationen(); if (!S.length) return;
    const l = laenge(); G = l.G; OBEN = l.oben;
    H = Math.round(Math.max(NAV.laengeMin, Math.min(NAV.laengeMax, NAV.laenge * innerHeight)));
    wurzel.style.setProperty("--nav-h", H + "px");
    const px = y => Math.max(0, Math.min(H, y / G * H));
    K = KAP.map((k, i) => {
      const s = i ? S.find(q => q.haus === k.id) : S[0];
      const y = s ? s.y : i ? Math.max(0, Math.round(scrollY + k.sec.getBoundingClientRect().top)) : 0;
      return { y, p: px(y), idx: s ? S.indexOf(s) : -1 };
    });
    const eigene = new Set(K.map(k => k.idx));
    const t = [];
    S.forEach((s, i) => { if (!eigene.has(i)) t.push(el("i", { class: "nav-halte", style: `top:${px(s.y).toFixed(1)}px` })); });
    K.forEach((k, i) => t.push(el("span", { class: "nav-m", "data-k": i, style: `top:${k.p.toFixed(1)}px` })));
    marken.replaceChildren(...t);
    // Namen: an der Marke, bei zu engen Kapiteln auseinandergerückt (erst nach unten, am unteren Ende wieder nach oben)
    const n = K.length, a = K.map(k => k.p), g = NAV.luecke;
    for (let i = 1; i < n; i++) a[i] = Math.max(a[i], a[i - 1] + g);
    if (a[n - 1] > H) { a[n - 1] = H; for (let i = n - 2; i >= 0; i--) a[i] = Math.min(a[i], a[i + 1] - g); }
    nameLi.forEach((li, i) => li.style.setProperty("--y", a[i].toFixed(1) + "px"));
    jetztK = -1; punktSetzen();
  }
  // Der rote Punkt: folgt dem Scrollstand direkt (kein Nachziehen über Zeit); an der Sprungstelle der Schleife steht die Eröffnung, der Punkt wieder oben
  let punktT = -1;
  function punktSetzen() {
    if (!H) return;
    const t = (scrollY >= OBEN - 1 ? 0 : Math.min(scrollY, G)) / G * H;
    if (Math.abs(t - punktT) < .05) return;
    punktT = t; punkt.style.transform = `translateY(${t.toFixed(2)}px)`;
  }
  // Kapitel des Standes (während einer Fahrt das Ziel): Marke, Name und Menüeintrag kräftig
  function kapitelMarkieren(y) {
    let k = 0; K.forEach((q, i) => { if (q.y <= y + TOL) k = i; });
    if (k === jetztK || !K.length) return; jetztK = k;
    $$(".nav-m", marken).forEach(m => m.classList.toggle("jetzt", +m.dataset.k === k));
    $$("button", namen).forEach(b => { if (+b.dataset.k === k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    $$("a[data-k]", menue).forEach(a => { if (+a.dataset.k === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  function zuKapitel(k) {
    if (K[k]) fahre(K[k].y, NAV.fahrt);
  }
  namen.addEventListener("click", e => { const b = e.target instanceof Element && e.target.closest("button[data-k]"); if (b) zuKapitel(+b.dataset.k); });
  marken.addEventListener("click", e => { const m = e.target instanceof Element && e.target.closest(".nav-m"); if (m) zuKapitel(+m.dataset.k); });

  // ---------- Menü ----------
  // Liste: die Kapitel, darunter abgesetzt die Rechtslinks der Seite (.recht in Kontakt: Impressum, Datenschutz, Barrierefreiheit)
  const ul = el("ul"), recht = el("ul", { class: "nav-menue-recht" });
  KAP.forEach((k, i) => { const li = el("li"); li.append(el("a", { href: k.ziel ? "#" + k.ziel : "#", "data-k": i }, k.name)); ul.append(li); });
  const rechtHref = new Set();
  $$(".haus .recht a").forEach(a => { const h = a.getAttribute("href"); if (a.closest(".schleife") || rechtHref.has(h)) return; rechtHref.add(h); const li = el("li"); li.append(el("a", { href: h }, a.textContent.trim())); recht.append(li); });
  // Themenseiten (eigene Seiten ohne 3D, Erik 01.12.2026): abgesetzt zwischen Kapiteln und Rechtslinks
  const themen = el("ul", { class: "nav-menue-recht" });
  [["/bfsg-barrierefreiheit/", "Barrierefreiheit und BFSG"], ["/ki-sichtbarkeit/", "KI-Sichtbarkeit"], ["/shops/", "Onlineshops"]].forEach(([h, t]) => { const li = el("li"); li.append(el("a", { href: h }, t)); themen.append(li); });
  menue.append(ul, themen); if (recht.children.length) menue.append(recht);
  let offen = false;
  function menueSchalten(an, zumKnopf = true) {
    if (an === offen) return; offen = an;
    menue.hidden = !an; knopf.setAttribute("aria-expanded", String(an)); wurzel.classList.toggle("menue-offen", an);
    if (an) { jetztK = -1; kapitelMarkieren(fahrt ? fahrt.nach : lage()); (menue.querySelector("a[aria-current]") || menue.querySelector("a")).focus({ preventScroll: true }); }
    else if (zumKnopf) knopf.focus({ preventScroll: true });
  }
  knopf.addEventListener("click", () => menueSchalten(!offen));
  menue.addEventListener("click", e => {
    const a = e.target instanceof Element && e.target.closest("a[data-k]"); if (!a) return;
    e.preventDefault(); menueSchalten(false); if (K[+a.dataset.k]) springe(K[+a.dataset.k].y, +a.dataset.k);
  });
  menue.addEventListener("keydown", e => {
    const L = $$("a", menue), i = L.indexOf(d.activeElement), k = e.key;
    if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || i < 0) return;
    const j = k === "ArrowDown" ? (i + 1) % L.length : k === "ArrowUp" ? (i - 1 + L.length) % L.length : k === "Home" ? 0 : k === "End" ? L.length - 1 : -1;
    if (j >= 0) { e.preventDefault(); L[j].focus({ preventScroll: true }); }
  });
  addEventListener("keydown", e => { if (offen && e.key === "Escape") { e.preventDefault(); menueSchalten(false); } });
  addEventListener("pointerdown", e => { if (offen && e.target instanceof Element && !e.target.closest(".nav-menue, .nav-menue-knopf")) menueSchalten(false, false); }, { passive: true, capture: true });
  wurzel.addEventListener("focusout", e => { if (offen && e.relatedTarget instanceof Element && !menue.contains(e.relatedTarget) && e.relatedTarget !== knopf) menueSchalten(false, false); });

  // ---------- Sprung (Menü) ----------
  // Das Menü fährt nicht durch alle Sektionen: Papier blendet über die Seite, sie springt an das Ziel, Papier blendet wieder weg (lage.js NAV.sprung)
  const blende = el("div", { class: "nav-blende", "aria-hidden": "true" }); d.body.append(blende);
  let sprungId = 0;
  // Fokus nach dem Sprung (Barrierefreiheitsprüfung 01.12.2026): ohne ihn blieb er auf dem Menüknopf bzw. der Wortmarke, und der nächste Tab zog die Seite dorthin zurück. Kapitel k (≥ 1): die h2 des
  // Kapitels, k = 0: die h1 (Name). tabindex -1 erst jetzt, preventScroll, damit der Sprung nicht gestört wird; sichtbar nur bei Tastaturbedienung (stil.css). Ohne k bleibt der Fokus (Ende-Taste).
  function fokusSetzen(k) {
    const z = k ? $("h2", KAP[k] && KAP[k].sec) : $("h1.marke");
    if (!z) return;
    if (!z.hasAttribute("tabindex")) z.setAttribute("tabindex", "-1");
    z.focus({ preventScroll: true });
  }
  function springe(y, fokusK) {
    const Q = NAV.sprung, id = ++sprungId;
    stop(); magnetStop();
    blende.style.transitionDuration = Q.aus + "s"; blende.classList.add("an");
    setTimeout(() => {
      if (id !== sprungId) return;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo({ top: y, left: 0, behavior: "instant" });
      if (fokusK !== undefined) fokusSetzen(fokusK);
      seite.weck(); bald();
      setTimeout(() => { if (id !== sprungId) return; blende.style.transitionDuration = Q.ein + "s"; blende.classList.remove("an"); }, Q.warte * 1000);
    }, Q.aus * 1000);
  }

  // ---------- Kleine Wortmarke (index.html .kleinmarke, stil.css) ----------
  // Sichtbar, solange kein großer Name im Fenster steht (Eröffnung und ihre Kopie in der Schleife); nie zwei Namen zugleich. Klick: Sprung an den Anfang wie im Menü.
  const wortmarke = $(".kleinmarke");
  let kleinWarte = 0;
  function kleinPruefen() {
    kleinWarte = 0; if (!wortmarke) return;
    const gross = $$(".marke").some(m => { const r = m.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; });
    wortmarke.classList.toggle("da", !gross);
  }
  const kleinBald = () => { if (!kleinWarte) kleinWarte = requestAnimationFrame(kleinPruefen); };
  if (wortmarke) {
    wortmarke.hidden = false; kleinPruefen();
    wortmarke.addEventListener("click", e => { e.preventDefault(); springe(0, 0); });
    addEventListener("scroll", kleinBald, { passive: true }); addEventListener("resize", kleinBald, { passive: true }); d.addEventListener("seite-neu", kleinBald);
  }

  // ---------- Fahrt ----------
  const stop = () => { if (fahrt) { cancelAnimationFrame(fahrt.id); fahrt = null; bald(); } };
  function fahre(y, q, folge = false) {
    const von = scrollY, v0 = folge && fahrt ? fahrt.v : 0, dir = Math.sign(y - von);
    if (fahrt) { cancelAnimationFrame(fahrt.id); fahrt = null; }
    magnetStop();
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

  // ---------- Handy: ein Wisch, ein Schritt ----------
  // Registriert vor den übrigen Touch-Hörern: touchstart sieht die laufende Fahrt noch, bevor stop() sie beendet
  const schrittAn = () => SCHRITT.an && !lenis && klein.matches;
  let w = null;                                                    // laufender Wisch: { y0, t0, sy0, vor (Fahrt vor dem Finger), modus: null | "frei" | "schritt", ziel, unten, oben, letztY, letztT, v }
  // Station in Richtung dir: mit laufender Fahrt in dieselbe Richtung die nach deren Ziel, sonst die nächste vom Stand y aus
  function nachbar(S, y, dir, vor) {
    if (vor && vor.dir === dir) { const i = nahe(S, vor.nach) + dir; return S[i] ? S[i].y : null; }
    if (dir > 0) { const s = S.find(s => s.y > y + TOL); return s ? s.y : null; }
    let r = null; S.forEach(s => { if (s.y < y - TOL) r = s.y; }); return r;
  }
  addEventListener("touchstart", e => {
    w = null;
    if (!schrittAn() || offen || e.touches.length > 1 || !(e.target instanceof Element) || e.target.closest(".nav, " + TEXT)) return;
    if (scrollY >= seite.schleifeOben() - 1) return;                // Sprungstelle der Schleife: schleife.js
    const t = e.touches[0];
    w = { y0: t.clientY, t0: e.timeStamp, sy0: scrollY, vor: fahrt ? { dir: fahrt.dir, nach: fahrt.nach } : null, modus: null, letztY: t.clientY, letztT: e.timeStamp, v: 0 };
  }, { passive: true, capture: true });
  addEventListener("touchmove", e => {
    if (!w || w.modus === "frei") return;
    if (e.touches.length > 1) { w.modus = "frei"; return; }          // Zoom
    const t = e.touches[0], dy = w.y0 - t.clientY;                   // > 0: Finger nach oben = Seite weiter
    if (!w.modus) {
      if (Math.abs(dy) < 1) return;
      const S = stationen(), dir = Math.sign(dy), ziel = nachbar(S, w.sy0, dir, w.vor);
      if (ziel == null || !S.length) { w.modus = "frei"; return; }  // keine Station in dieser Richtung: natives Scrollen
      const gegen = nachbar(S, w.sy0, -dir, null);
      w.modus = "schritt"; w.ziel = ziel;
      w.unten = Math.min(w.sy0, ziel, gegen ?? w.sy0); w.oben = Math.max(w.sy0, ziel, gegen ?? w.sy0);
      magnetStop(); clearTimeout(timer);
    }
    e.preventDefault();
    if (e.timeStamp > w.letztT) w.v = (w.letztY - t.clientY) / (e.timeStamp - w.letztT);
    w.letztY = t.clientY; w.letztT = e.timeStamp;
    scrollTo({ top: Math.max(w.unten, Math.min(w.oben, w.sy0 + dy)), left: 0, behavior: "instant" });
    seite.weck();
  }, { passive: false, capture: true });
  const wischEnde = e => {
    const q = w; w = null;
    if (!q || q.modus === "frei") return;
    if (!q.modus) { if (q.vor) fahre(q.vor.nach, SCHRITT.fahrt); return; }   // Tippen während einer Fahrt: sie läuft weiter
    const dy = q.y0 - q.letztY, dir = Math.sign(dy);
    const reicht = Math.abs(dy) >= SCHRITT.wisch || (Math.abs(dy) >= 10 && Math.abs(q.v) >= SCHRITT.schnell && e.timeStamp - q.letztT < 80);
    let ziel = null;
    if (reicht && dir) ziel = dir === Math.sign(q.ziel - q.sy0) ? q.ziel : nachbar(stationen(), q.sy0, dir, null);
    if (ziel == null) ziel = q.vor ? q.vor.nach : q.sy0;          // zu kurz: zurück (bzw. die unterbrochene Fahrt zu Ende)
    fahre(ziel, SCHRITT.fahrt);
  };
  addEventListener("touchend", wischEnde, { passive: true, capture: true });
  addEventListener("touchcancel", wischEnde, { passive: true, capture: true });

  // ---------- Magnet ----------
  const M = () => lenis ? MAGNET : { ...MAGNET, ...MAGNET.handy };
  let timer = 0, anlauf = null, fingerAuf = false, zieht = false;       // anlauf: laufende Magnetfahrt { nach, id }
  const magnetStop = () => {
    if (!anlauf) return;
    if (anlauf.id) cancelAnimationFrame(anlauf.id);
    if (lenis && lenis.isScrolling === "smooth") lenis.reset();
    anlauf = null;
  };
  const arm = () => { clearTimeout(timer); timer = setTimeout(ruhig, M().ruhe); };
  // Nächste Station in Fangweite: nur in einer Bühne, nur zwischen deren Stationen (vor der ersten bis zum Anschlag, nach der letzten nichts); Fang = Anteil der Strecke zum Nachbarn, höchstens max Bildschirmhöhen
  function magnetZiel(y, q) {
    const b = seite.buehne(y); if (!b) return null;
    const T = stationen().filter(s => s.haus === b.id && !s.name.startsWith("nachlauf") && s.y >= b.oben - 1 && s.y <= b.unten);
    let best = null;
    T.forEach((s, i) => {
      const dy = s.y - y, ab = Math.abs(dy);
      let strecke;
      if (dy > 0) strecke = s.y - Math.max(b.oben, i ? T[i - 1].y : b.oben);   // y liegt vor der Station
      else if (i + 1 < T.length) strecke = T[i + 1].y - s.y;                 // hinter ihr, vor der nächsten
      else return;                                                           // hinter der letzten: Ausgang, kein Fang
      const fang = Math.min(q.fang * strecke, q.max * innerHeight);
      if (ab > fang || ab < 1) return;
      if (!best || ab < best.ab) best = { y: s.y, ab, fang };
    });
    return best;
  }
  function ruhig() {
    if (fingerAuf || zieht || fahrt || anlauf || d.hidden || !MAGNET.an || schrittAn()) return;   // am Handy führen die Schritte, nicht der Magnet
    if (lenis && lenis.isScrolling) { arm(); return; }                          // das Rad gleitet noch
    const q = M(), y = scrollY;
    if (y >= seite.schleifeOben() - 1) return;                                  // Sprungstelle der Schleife
    const z = magnetZiel(y, q); if (!z) return;
    const T = (q.dauer.min + (q.dauer.max - q.dauer.min) * Math.min(1, z.ab / z.fang));
    anlauf = { nach: z.y, id: 0 };
    if (lenis) {
      lenis.scrollTo(z.y, { duration: T, easing: aus, lock: false, force: true, onComplete: () => { anlauf = null; bald(); } });
      seite.weck();
    } else {
      const von = y, t0 = performance.now(); let letzt = von;
      const tickM = t => {
        if (!anlauf) return;
        if (Math.abs(scrollY - letzt) > 3) { anlauf = null; return; }          // jemand anders bewegt die Seite
        const u = Math.min(1, (t - t0) / (T * 1000)); letzt = von + (z.y - von) * aus(u);
        scrollTo({ top: letzt, left: 0, behavior: "instant" });
        seite.weck();
        if (u >= 1) { anlauf = null; bald(); } else anlauf.id = requestAnimationFrame(tickM);
      };
      anlauf.id = requestAnimationFrame(tickM);
    }
  }
  // Eingaben des Nutzers: Fahrt abbrechen, Zähler neu starten. Eigene Scrollereignisse der Fahrt zählen nicht.
  const eingabe = () => { magnetStop(); if (MAGNET.an) arm(); };
  addEventListener("wheel", eingabe, { passive: true, capture: true });
  addEventListener("touchstart", e => { if (e.target instanceof Element && e.target.closest(".nav")) return; fingerAuf = true; eingabe(); }, { passive: true, capture: true });
  addEventListener("touchmove", eingabe, { passive: true, capture: true });
  const ende = () => { fingerAuf = false; arm(); };
  addEventListener("touchend", ende, { passive: true, capture: true });
  addEventListener("touchcancel", ende, { passive: true, capture: true });
  addEventListener("mousedown", e => { if (e.clientX >= d.documentElement.clientWidth) { zieht = true; magnetStop(); clearTimeout(timer); } }, { passive: true, capture: true });
  addEventListener("mouseup", () => { zieht = false; }, { passive: true, capture: true });
  addEventListener("scroll", () => {
    if (anlauf && (!lenis || lenis.isScrolling === "smooth")) return;           // die Fahrt selbst
    anlauf = null;
    if (!zieht && MAGNET.an) arm();
  }, { passive: true });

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
  addEventListener("scroll", () => { if (fahrt && Math.abs(scrollY - fahrt.letzt) > 24) stop(); punktSetzen(); bald(); }, { passive: true });
  d.addEventListener("visibilitychange", () => { if (d.hidden) stop(); });
  d.addEventListener("seite-neu", () => { L = null; baue(); bald(); });

  // ---------- Tastaturfokus auf einem Link in einem Text (Barrierefreiheitsprüfung 01.12.2026) ----------
  // Die Texte der Bühnen sind durchsichtig (--an 0), bis man an ihre Stelle scrollt. Springt der Tastaturfokus auf einen Link darin (Tab, Umschalt+Tab, Vorlesegerät), stand die Seite bisher still: der Text erschien
  // über dem noch sichtbaren anderen Text und die Szene blieb auf ihrem Bild. Jetzt fährt die Seite wie bei den Pfeilen (fahre, NAV.fahrt) zur Station dieses Textes (seite.js navStationen, Feld texte: auch
  // Texte, deren Station mit einer nahen zusammengelegt wurde). Nur bei Tastaturfokus (:focus-visible; ein Mausklick trifft nur sichtbare Links) und nur, solange der Text nicht schon fast ganz steht
  // (data-an von seite.js textStetig), sonst zitterte die Seite bei jedem Tab. Findet sich keine Station, bleibt alles wie bisher (Text per :focus-within-Regel in stil.css sichtbar).
  d.addEventListener("focusin", e => {
    const a = e.target instanceof Element && e.target.closest(".tafel .text a[href]");
    if (!a || !a.matches(":focus-visible")) return;
    // erst im nächsten Bild: der Browser rückt den Link beim Fokussieren selbst ins Bild; fahre() merkt sich den Stand, tick() bräche bei einem Sprung über 24 px ab
    requestAnimationFrame(() => {
      if (d.activeElement !== a) return;
      const t = a.closest(".text"), sec = t && t.closest(".haus[data-haus]");
      if (!sec || +(t.dataset.an || 0) > .98) return;
      const S = stationen(), name = t.dataset.halt, s = S.find(q => q.haus === sec.dataset.haus && (q.texte ? q.texte.includes(name) : q.name === name));
      if (!s || Math.abs(s.y - scrollY) < 1) return;
      fahre(s.y, NAV.fahrt);
    });
  });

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
    // Breitbild-Reparatur 01.12.2026 (M6): Ende fuhr ans Seitenende, dort griff die Schleife und warf an den Anfang. Ende springt jetzt wie das Menü (Blende) auf die letzte Station (Kontakt,
    // Wege); Pos1 bleibt nativ (Seitenanfang). Nur Breitbild mit Lenis; am Handy und an Touchgeräten unverändert
    if (k === "End" && !imText && lenis && !klein.matches) { const S = stationen(); if (S.length) { e.preventDefault(); springe(S[S.length - 1].y); return; } }
    // Tastatur am Seitenende (01.12.2026, schleife.js): ab der letzten Station bleibt die Seite bei Bild ab, Leertaste und Pfeil ab stehen, statt in die Schleife zu laufen (wie Ende; Tasten, die auf einem Knopf
    // oder in einer Zusammenfassung etwas auslösen, bleiben unberührt, dort hält schleife.js die Seite vor der Sprungstelle). Nur Breitbild mit Lenis; Maus, Rad und Wischen ändert das nicht
    if ((k === "PageDown" || k === "ArrowDown" || k === " " || k === "Spacebar") && !imText && lenis && !klein.matches && !t.closest("button, summary, audio, video, [role='button']")) {
      const S = stationen(); if (S.length && scrollY >= S[S.length - 1].y - TOL) { e.preventDefault(); return; }
    }
    if (SCROLLTASTEN.includes(k) && !imText) { stop(); eingabe(); }
  });

  // ---------- Größenwechsel (Breitbild-Reparatur 01.12.2026, M7) ----------
  // Nach einem Größenwechsel stand die Seite an derselben Pixelstelle, im neuen Layout also zwischen zwei Halten (halb ausgeblendeter Text, anderer Halt). Gemerkt wird beim Scrollen die Lage zwischen
  // zwei Stationen (Haus und Name der Station davor und danach, Anteil dazwischen) samt Fenstergröße; nach dem Neumessen (seite-neu) mit anderer Größe steht die Seite sofort an derselben Stelle des
  // neuen Layouts (am Halt also am Halt). Während eines Größenwechsels bleibt die alte Lage gemerkt. Nur Breitbild mit Lenis; am Handy (Adressleiste, ein Wisch ein Schritt) unverändert.
  let merk = null;
  const name = s => s ? (s.haus || "") + ":" + s.name : null;
  function merken() {
    if (!lenis || klein.matches) { merk = null; return; }
    if (merk && (merk.w !== innerWidth || merk.h !== innerHeight)) return;
    const S = stationen(), y = scrollY;
    if (!S.length || y >= seite.schleifeOben() - 1) { merk = null; return; }
    let i = -1; S.forEach((s, j) => { if (s.y <= y + .5) i = j; });
    const a = S[i], b = S[i + 1];
    merk = { w: innerWidth, h: innerHeight, a: name(a), b: name(b), u: a && b ? (y - a.y) / Math.max(1, b.y - a.y) : 0, y, max: Math.max(1, d.documentElement.scrollHeight - innerHeight) };
  }
  function wiederher() {
    const m = merk; merk = null;
    if (!m || !lenis || klein.matches || (m.w === innerWidth && m.h === innerHeight)) return;
    const S = stationen(), a = S.find(s => name(s) === m.a), b = S.find(s => name(s) === m.b);
    const y = a && b ? a.y + (b.y - a.y) * m.u : a ? a.y : m.y * Math.max(1, d.documentElement.scrollHeight - innerHeight) / m.max;
    stop(); magnetStop();
    lenis.resize();                                                // Lenis kennt die neue Seitenlänge sonst noch nicht und begrenzte das Ziel auf die alte
    lenis.scrollTo(Math.round(y), { immediate: true, force: true });
    seite.weck(); bald();
  }
  addEventListener("scroll", () => { if (!fahrt) merken(); }, { passive: true });
  d.addEventListener("seite-neu", () => { wiederher(); merken(); });

  // ---------- Handy: Höhenwechsel (Reparatur 01.12.2026, M4) ----------
  // Ändert sich am Handy die Höhe der Bühnen (100svh; die Adressleiste allein ändert sie nicht, seite.js neu), misst seite.js alles neu und die Stationen liegen an anderen Scrollständen. Die Seite
  // stand danach an der alten Pixelstelle (bzw. dort, wohin die Verankerung des Browsers sie schob), eine laufende Fahrt brach ab oder fuhr auf das alte Ziel. Wie im Breitbild (merken/wiederher):
  // Stand, Ziel der Fahrt und Grenzen eines laufenden Wischs werden über die Lage zwischen zwei Stationen (Haus, Name, Anteil) in die neuen Stationen umgerechnet; die Fahrt fährt von dort auf ihr
  // umgerechnetes Ziel weiter. yH: letzter Scrollstand vor dem Neumessen (alte Lage). Nur Handy ohne Lenis; Breitbild unverändert.
  // Ruhig auf einer Station (Schlussprüfung 01.12.2026, Punkt C): schon beim Größenwechsel, vor dem Neumessen, schob die Verankerung des Browsers den Stand um 14 bis 16 px; yH merkte diesen Stand
  // und die Seite landete so weit neben der Station. Darum zählen nach einem resize (höchstens yHfrei ms, bis zum Neumessen) kleine Verschiebungen bis yHklein px nicht, solange keine Eingabe kam
  // (Finger, Rad, Taste); größere Sprünge und jedes Scrollen des Nutzers zählen. Dazu gilt ein Stand bis TOL an einer Station als diese Station
  let Sh = null, yH = scrollY, yHfest = 0;
  const yHfrei = 600, yHklein = 60, los = () => { yHfest = 0; };
  addEventListener("resize", () => { if (!lenis && klein.matches) yHfest = performance.now() + yHfrei; }, { passive: true });
  for (const e of ["touchstart", "wheel", "keydown", "mousedown"]) addEventListener(e, los, { passive: true, capture: true });
  addEventListener("scroll", () => { if (performance.now() >= yHfest || Math.abs(scrollY - yH) > yHklein) yH = scrollY; }, { passive: true });
  d.addEventListener("seite-neu", () => {
    const alt = Sh; Sh = stationen(); yHfest = 0;
    if (lenis || !klein.matches || !alt || !alt.length || !Sh.length) return;
    if (alt.length === Sh.length && alt.every((s, i) => s.y === Sh[i].y && name(s) === name(Sh[i]))) return;   // nichts verschoben
    const um = y => {
      const st = alt.find(s => Math.abs(s.y - y) <= TOL), sn = st && Sh.find(s => name(s) === name(st));
      if (sn) return sn.y;                                                         // auf einer Station: genau auf dieselbe (über den Namen)
      let i = -1; alt.forEach((s, j) => { if (s.y <= y + .5) i = j; });
      const a0 = alt[i], b0 = alt[i + 1], a = a0 && Sh.find(s => name(s) === name(a0)), b = b0 && Sh.find(s => name(s) === name(b0));
      if (a && b) return Math.round(a.y + (b.y - a.y) * (y - a0.y) / Math.max(1, b0.y - a0.y));
      if (a) return a.y;
      if (b) return Math.round(b.y * y / Math.max(1, b0.y));
      return y;
    };
    const f = fahrt, y = um(f ? f.letzt : yH);
    if (f) { cancelAnimationFrame(f.id); fahrt = null; }
    scrollTo({ top: y, left: 0, behavior: "instant" }); yH = y;
    if (w) { w.sy0 = um(w.sy0); if (w.vor) w.vor.nach = um(w.vor.nach); if (w.modus === "schritt") { w.ziel = um(w.ziel); w.unten = um(w.unten); w.oben = um(w.oben); } }
    if (f) fahre(um(f.nach), SCHRITT.fahrt); else seite.weck();
    bald();
  });

  zustand();
  wurzel.hidden = false;
  window.__nav = { stationen, schritt, zustand: () => ({ y: scrollY, fahrt: !!fahrt, stationen: stationen().length }) };
}
