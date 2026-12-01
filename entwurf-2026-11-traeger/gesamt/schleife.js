// Schleife (Erik, 20.11.2026: „wenn auch die Seite wieder ein Loop wäre, also wenn man am Schluss wieder am Anfang ankommt … identisch zur Eröffnung“).
// Unter Kontakt steht der Abschnitt .schleife: ein Übergang (.schleife-vor, das Papier geht in den Himmel der Eröffnung über), dann .schleife-bild, genau eine Fensterhöhe hoch, mit einer Kopie des
// ersten Fensters der Seite, wie es bei Scroll 0 aussieht, darunter etwas Scrollweg (.schleife-nach). Steht die Oberkante von .schleife-bild an der Oberkante des Fensters (oder darüber), füllt die
// Kopie das Fenster genau wie die Seite bei Scroll 0: die Seite springt im selben Bild unsichtbar an den Anfang (Scrollstand − Oberkante, ein Rest der Lenis-Gleitfahrt läuft weiter), man scrollt
// einfach weiter. Rückwärts (24.11.2026) siehe unten; während die Scrollleiste gezogen wird, wartet sie bis zum Loslassen (sonst zöge die Leiste die
// Seite immer wieder hinunter). Ende-Taste: landet in .schleife-nach und springt mit. Breitbild nur mit Lenis (Maus); an breiten Touchgeräten nicht (der Sprung bräche dort den Schwung des Fingers ab),
// dort ist .schleife ausgeblendet und die Seite endet nach Kontakt. Am Handy seit 01.12.2026 wieder an (siehe „Handy“ unten: dort führen die Schritte des Wischens, kein Schwung). Impressum und Datenschutz stehen vorher im Kontakt (index.html #kontakt .recht).
//
// Schnittstelle zur Eröffnung (generisch, keine festen Bilder; wer die Eröffnung umbaut, hält nur diese Punkte ein):
//  1. HTML: kopiert werden .eroeffnung und alle Blöcke in <main>, die bei Scroll 0 im ersten Fenster beginnen (tief geklont, ohne id, aria-hidden, inert). Sie müssen ihr Bild bei Scroll 0 aus Markup
//     und CSS zeigen (Zustände, die ein Skript beim Scrollen an diese Elemente schreibt, nimmt die Kopie im Zustand des Kopierens mit; Kopie entsteht bei jedem Neuaufbau, seite.js alles()).
//     Braucht die Eröffnung dafür etwas, setzt sie es in startHtml(klon) (Option, seite.js: vorerst nichts zu tun).
//  2. Linie, Punkt, Flieger: seite.js schleifeLinie() zeichnet die Linie der Seite für yS = 0 (zeichneLinie mit dem Scrollstand 0, Intro fertig), kopiert die Ebene .faden und zeichnet danach wieder für
//     den echten Scrollstand. Die Eröffnung muss dafür nur ihr Bild der Linie aus yS rechnen (nicht aus scrollY).
//  3. 3D: seite.js zeichne3d zeichnet den Tisch der Eröffnung (ER.szene) zusätzlich in das Feld .tisch der Kopie, im Zustand erZustand(jetzt, 0) (Bauzustand und Drehung bei Scroll 0), Maße ER.M.
//     Wer die Eröffnung umbaut: ER.szene.zeichne(zustand, lage), ER.M und erZustand(jetzt, y) beibehalten, oder dort den Startzustand liefern.
//  4. Rot: solange der Schlusspunkt hinter „geht“ (letzter Punkt der Seite) im Fenster steht, ist die Linie der Kopie unsichtbar, danach blendet sie bis zur Sprungstelle ein (höchstens ein roter Punkt
//     im Bild). Der Papierflieger-Helfer kann das ersetzen: Option rot(u, o) liefert die Deckkraft (u = Weg vom Verschwinden des Schlusspunkts bis zur Sprungstelle, 0 … 1).
//     Loop-Flug (24.11.2026, seite.js): rot ist gesetzt – die Linie der Kopie (dort nur der Punkt hinter „Andersen“) erscheint erst, wenn der Flieger in ihm angekommen ist; bis dahin gleitet er im
//     Raum auf den Namen zu und trägt den Punkt als Kugel (flug3d.js fliegerRaum, Ankunft; lage.js SCHLEIFE.flug). An der Sprungstelle steht so genau das Bild bei Scroll 0.
//
// Rückwärts (Erik, 24.11.2026: „von der eröffnung aus den loop rückwärts auch machen können“): steht die Seite ganz oben (Scroll 0, Lenis ohne Rest) und kommt echte Absicht nach oben (Mausrad deltaY < 0,
// Wisch nach unten, Pfeil auf, Bild auf; Pos1 nicht), springt sie unsichtbar an die Sprungstelle im Abbild der Eröffnung am Seitenende (oben(): dort füllt die Kopie das Fenster genau wie die
// Seite bei Scroll 0, derselbe Weg wie vorwärts, nur umgekehrt) und scrollt von dort ganz normal weiter nach oben: die bestehende Seite rückwärts (Flieger löst sich vom Namen, fliegt in die
// Tafel, Karte, Kontakt …). Absicht = aufsummierter Weg nach oben (lage.js SCHLEIFE.rueck ruck innerhalb fenster ms); sie zählt nur, wenn die Geste oben beginnt (pause ms Stille davor, Zeitfenster fenster ms), damit der
// Schwung eines Trackpads, das gerade erst oben ankam, nicht ans Ende wirft. Die Eingaben sind nur passive Zuhörer, der Sprung selbst geschieht im Bildtakt (sprung, nach lenis.raf, nach allen
// Zuhörern des Rades: Lenis hat das Ereignis dann schon verarbeitet). Lenis: erst sofort auf die Sprungstelle (scrollTo immediate), dann die gesammelte Bewegung als weiches Weitergleiten
// (programmatic false, wie beim Vorwärtssprung): kein Zurückschnappen. Sperre: direkt nach dem Sprung steht die Seite genau auf der Sprungstelle, dort würde der Vorwärtssprung sofort wieder greifen
// (Ping-Pong); er wartet, bis die Seite darüber steht (oder sperre ms). Sprung nur, wenn alle Szenen gebaut sind (sonst lädt schleife.lade sie, ein zweiter Ruck springt; die Szenen laden von oben
// nach unten, Kontakt als letzte). Stationen (nav.js) rechnen aus scrollY, ihre Fahrt bricht bei einem Sprung von selbst ab; Pfeil links an Station 0 springt nicht.
// Stellgrößen: lage.js SCHLEIFE (an, vor, nach, rueck, flug).
//
// Handy (01.12.2026, Erik: „das ist als letztes bild der seite nicht gut, sollte doch auch ein loop sein?“; lage.js SCHLEIFE.handy): dieselbe Schleife auch ohne Lenis, wenn das Fenster schmal ist
// (V.k). Der Sprung geschieht mit window.scrollTo, aber nie, solange ein Finger liegt: „Ein Wisch, ein Schritt“ (nav.js) zieht die Seite beim Wischen bis an die Sprungstelle, spränge sie dann, holte
// der nächste touchmove sie zurück. Mit dem Loslassen weckt die Schleife die Bildschleife, die springt im nächsten Bild. Rückwärts von Scroll 0 aus nur mit Lenis (am Handy gehört der Zug am oberen
// Rand dem Browser). Den Punkt hinter „Andersen“ zeigt am Handy der Punkt der Kopie selbst (.punkt, punkt(o)), nicht eine kopierte Linie: die Linie des Handys steht bei Scroll 0 nur als dieser Punkt da.
import { SCHLEIFE } from "./lage.js";

export function schleife({ wurzel, lenis, letzter, weck, startHtml = null, rot = null, bereit = null, lade = null, halt = null }) {
  const d = document;
  if (!wurzel) return null;
  const vor = wurzel.querySelector(".schleife-vor"), bild = wurzel.querySelector(".schleife-bild"), nach = wurzel.querySelector(".schleife-nach");
  let aktiv = false, gen = 0, linieGen = -1, klonSvg = null, tisch = null, zieht = false, opIst = -1;
  const R = SCHLEIFE.rueck;
  let summe = 0, letzte = 0, anfang = 0, scharf = false, bitte = 0, sperre = 0, touchY = null, finger = 0, punktK = null, punktO = -1;
  // Handy: liegt ein Finger, wartet der Sprung (siehe oben); beim Loslassen an oder hinter der Sprungstelle die Bildschleife wecken
  const fingerZaehlen = e => { const vor = finger; finger = e.touches.length; if (vor && !finger && aktiv && !lenis && weck && scrollY >= oben() - .5) weck(); };
  addEventListener("touchstart", fingerZaehlen, { passive: true, capture: true });
  addEventListener("touchend", fingerZaehlen, { passive: true, capture: true });
  addEventListener("touchcancel", fingerZaehlen, { passive: true, capture: true });
  // seit wann die Seite oben steht (ms; 0 = nicht oben): wer weiter nach oben scrollt, muss nicht erst innehalten, rand ms oben genügen (Erik, 24.11.2026: „zuviel nach oben scrollen“)
  let randSeit = scrollY <= .5 ? performance.now() : 0;
  addEventListener("scroll", () => { if (scrollY > .5) randSeit = 0; else if (!randSeit) randSeit = performance.now(); }, { passive: true });

  // Scrollleiste: Maustaste rechts neben dem Inhalt (dort liegt die Leiste) → bis zum Loslassen kein Sprung
  addEventListener("mousedown", e => { if (e.clientX >= d.documentElement.clientWidth) zieht = true; }, { passive: true });
  addEventListener("mouseup", () => { if (zieht) { zieht = false; if (weck) weck(); } }, { passive: true });

  // ---------- Rückwärts: Absicht an der Oberkante ----------
  const amRand = () => scrollY <= .5 && (!lenis || lenis.targetScroll <= .5);
  // px > 0: Weg nach oben. Eine Geste beginnt nach pause ms Stille, sie zählt nur, wenn sie am Rand beginnt und dort bleibt
  function absicht(px, jetzt) {
    if (!R || !R.an || !aktiv || !lenis || zieht || api.pause) return;
    // Zeitfenster der Geste (fenster ms): sie beginnt nur nach pause ms Stille der Eingabe und am Rand; fortlaufender Schwung (Abstände unter pause) beginnt nie eine neue
    const lange = R.rand !== undefined && randSeit && jetzt - randSeit > R.rand;
    if (jetzt - anfang > R.fenster) { summe = 0; anfang = jetzt; scharf = amRand() && (jetzt - letzte > R.pause || lange); }
    else if (!scharf && lange && amRand()) { summe = 0; anfang = jetzt; scharf = true; }   // durchgehend weiter nach oben: scharf, sobald die Seite rand ms oben steht
    letzte = jetzt;
    if (!scharf) return;
    if (!amRand()) { scharf = false; summe = 0; return; }
    summe += px;
    if (summe < R.ruck || bitte) return;
    if (bereit && !bereit()) { if (lade) lade(); summe = 0; scharf = false; return; }
    bitte = summe; summe = 0; scharf = false;
    if (weck) weck();
  }
  const TEXT = "input, textarea, select, [contenteditable], [contenteditable] *, [role='textbox'], [role='slider'], [role='spinbutton'], [role='combobox']";
  addEventListener("wheel", e => {
    if (e.ctrlKey) return;                                                  // Zoomen per Trackpad
    if (e.deltaY < 0) absicht(-e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1), performance.now());
    else if (e.deltaY > 0) { summe = 0; letzte = performance.now(); }
  }, { passive: true });
  // Tastatur (Barrierefreiheitsprüfung 01.12.2026): war die letzte Eingabe vor der Sprungstelle ein Bild ab, die Leertaste, Pfeil ab oder Ende, springt die Seite nicht an den Anfang (sprung()): wer mit der
  // Tastatur liest, wurde ohne Ansage nach oben geworfen. Sie bleibt dann am Ende stehen (halt() = letzte Station, sonst unmittelbar vor der Sprungstelle). Rad, Wischen, Maus und Scrollleiste setzen das zurück.
  const ABWAERTS = ["PageDown", " ", "Spacebar", "ArrowDown", "End"];
  let tastatur = false;
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !(e.target instanceof Element) || e.target.closest(TEXT)) return;
    if (ABWAERTS.includes(e.key)) tastatur = true;
  }, { passive: true, capture: true });
  for (const art of ["wheel", "touchstart", "mousedown"]) addEventListener(art, () => { tastatur = false; }, { passive: true, capture: true });
  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !(e.target instanceof Element)) return;
    if (e.key !== "ArrowUp" && e.key !== "PageUp") return;
    if (e.target.closest(TEXT)) return;
    absicht(e.key === "PageUp" ? R.seite * innerHeight : R.pfeil, performance.now());
  }, { passive: true });
  addEventListener("touchstart", e => { touchY = e.touches.length === 1 && aktiv && lenis && amRand() ? e.touches[0].clientY : null; }, { passive: true });
  addEventListener("touchmove", e => {
    if (touchY === null) return;
    if (e.touches.length !== 1 || !amRand()) { touchY = null; return; }
    if (e.touches[0].clientY - touchY >= R.touch && R.an && aktiv && !bitte && !zieht && !api.pause) {                // Finger zieht nach unten
      touchY = null;
      if (bereit && !bereit()) { if (lade) lade(); return; }
      bitte = R.touch; if (weck) weck();
    }
  }, { passive: true });
  addEventListener("touchend", () => { touchY = null; }, { passive: true });
  addEventListener("touchcancel", () => { touchY = null; }, { passive: true });

  const oben = () => bild.getBoundingClientRect().top + scrollY;           // Sprungstelle (Seitenpixel)

  // Neuaufbau (seite.js alles, nach messen): Höhen, Kopie des ersten Fensters
  function neu(V) {
    aktiv = SCHLEIFE.an && (V.k ? !!(SCHLEIFE.handy && SCHLEIFE.handy.an) : !!lenis);       // Handy (01.12.2026): auch ohne Lenis
    wurzel.classList.toggle("aus", !aktiv);
    gen++; klonSvg = null; tisch = null; punktK = null; punktO = -1;
    if (!aktiv) { bild.textContent = ""; return; }
    const hv = Math.round(SCHLEIFE.vor * V.vh);
    vor.style.height = hv + "px";
    bild.style.height = V.vh + "px";
    nach.style.height = Math.round(SCHLEIFE.nach * V.vh) + "px";
    // die Kopie auf ganze Pixel setzen (die Gänge darüber enden oft bei Bruchteilen): an der Sprungstelle steht sie dann pixelgenau wie die Seite bei Scroll 0
    // (Layout rechnet in 1/64 px: die Höhe in diesen Schritten, nachgemessen)
    for (let i = 0, h = hv; i < 3; i++) {
      const t = oben(), rest = t - Math.floor(t + 1 / 128);
      if (Math.abs(rest) < 1 / 128) break;
      h += Math.round((1 - rest) * 64) / 64; vor.style.height = h + "px";
    }
    // Blöcke des ersten Fensters bei Scroll 0: die Eröffnung und, falls sie kürzer ist als das Fenster, was in <main> darunter beginnt
    const quellen = [d.querySelector(".eroeffnung"), ...[...d.querySelectorAll("main > *")].filter(el => el !== wurzel && el.getBoundingClientRect().top + scrollY < V.vh)].filter(Boolean);
    const frag = d.createDocumentFragment();
    for (const q of quellen) {
      const k = q.cloneNode(true);
      k.removeAttribute("id"); for (const e of k.querySelectorAll("[id]")) e.removeAttribute("id");
      // Die Kopie ist nur Bild (Abschnitt aria-hidden, inert): keine zweite h1 im Dokument (Überschriftenfolge für Hilfstechnik und Suchmaschinen), die Schrift hängt an .marke
      for (const h of k.querySelectorAll("h1")) { const n = d.createElement("div"); n.className = h.className; n.append(...h.childNodes); h.replaceWith(n); }
      frag.appendChild(k);
    }
    bild.textContent = ""; bild.appendChild(frag);
    if (startHtml) startHtml(bild);
    tisch = bild.querySelector(".tisch");
    punktK = V.k ? bild.querySelector(".marke .punkt") : null;
  }

  // Rückwärtssprung: an die Sprungstelle im Abbild, die gesammelte Bewegung nach oben läuft als weiches Weitergleiten weiter
  function rueck() {
    const c = bitte; bitte = 0;
    if (!c || !amRand()) return false;
    const t = oben(), mit = Math.min(c, R.mit * innerHeight);
    lenis.scrollTo(t, { immediate: true, force: true });
    lenis.scrollTo(t - mit, { programmatic: false, lerp: lenis.options.lerp, force: true });
    sperre = performance.now();
    return true;
  }

  // Sprung (seite.js rahmen, nach lenis.raf und vor dem Zeichnen): vorwärts über die Sprungstelle (nie beim Ziehen der Leiste), rückwärts von Scroll 0 aus (rueck)
  function sprung() {
    if (!aktiv || zieht || api.pause) { bitte = 0; return false; }
    if (bitte && lenis && rueck()) return true;
    const y = scrollY, t = oben();
    if (sperre) { if (y < t - 1.5 || performance.now() - sperre > R.sperre) sperre = 0; else return false; }
    if (y < t - .5) return false;
    if (!lenis && finger) return false;                                       // Handy: erst nach dem Loslassen (fingerZaehlen weckt dann)
    if (tastatur) {                                                           // Tastatur: nicht zurückspringen, am Ende stehen bleiben (siehe oben)
      const h = halt ? halt() : null, ziel = h != null && h < t - 1 ? h : t - 1;
      if (Math.abs(y - ziel) > .5) { if (lenis) lenis.scrollTo(ziel, { immediate: true, force: true }); else scrollTo({ top: ziel, behavior: "instant" }); }
      return true;
    }
    const ny = Math.max(0, y - t);
    if (lenis) {
      const rest = lenis.isScrolling === "smooth" ? lenis.targetScroll - lenis.animatedScroll : 0;
      lenis.scrollTo(ny, { immediate: true, force: true });
      if (rest > .5) lenis.scrollTo(ny + rest, { programmatic: false, lerp: lenis.options.lerp, force: true });
    } else scrollTo({ top: ny, behavior: "instant" });
    return true;
  }

  // Feld des Tisches in der Kopie (Lage im Fenster), wenn es im Bild ist (seite.js zeichne3d zeichnet den Tisch der Eröffnung dorthin)
  function tischFeld(ch) {
    if (!aktiv || !tisch) return null;
    const r = tisch.getBoundingClientRect();
    // Reparaturrunde 5 (S1): solange der Flieger auf dem Weg zur Kopie ist (SCHLEIFE.flug.weg Fensterhöhen vor der Sprungstelle), zeichnet die Szene auch, wenn die Kopie noch unter dem Fenster steht
    const vor = SCHLEIFE.flug ? SCHLEIFE.flug.weg * ch : 0;
    return r.bottom > -80 && r.top < ch + 80 + vor ? r : null;
  }

  // Linie der Kopie (seite.js rahmen, nach zeichneLinie): holen() = Ebene .faden, gezeichnet für Scroll 0; neu, sobald die Kopie naht und die Seite neu gerechnet wurde. Dazu die Deckkraft (Punkt 4 oben).
  function linie(holen) {
    if (!aktiv) return;
    const rb = bild.getBoundingClientRect(), vh = innerHeight;
    if (rb.top > 2.5 * vh || rb.bottom < -vh) return;
    if (linieGen !== gen || !klonSvg) {
      const k = holen(); if (!k) return;
      k.classList.remove("roh"); k.classList.add("schleife-faden"); k.setAttribute("aria-hidden", "true");
      if (klonSvg) klonSvg.remove();
      bild.appendChild(k); klonSvg = k; linieGen = gen; opIst = -1;
    }
    const lp = letzter ? letzter() : null, rl = lp ? lp.getBoundingClientRect() : null;
    const span = rl && rl.height ? Math.max(1, rb.top - rl.bottom) : Math.max(1, SCHLEIFE.vor * vh);
    const u = Math.min(1, Math.max(0, 1 - rb.top / span));
    let o = rot ? rot(u) : u * u * (3 - 2 * u);
    o = Math.round(o * 100) / 100;
    if (o !== opIst) { opIst = o; klonSvg.style.opacity = o; }
  }

  // Handy: Punkt hinter „Andersen“ in der Kopie (seite.js rahmen, o = 1, sobald der Flieger der Ankunft in ihm angekommen ist; vorher trägt er ihn als Kugel). Bei Scroll 0 zeichnet ihn die Linie
  // als Kreis (seite.js setzeLinie); die Kopie zeigt denselben Kreis an derselben Stelle (k = { x, y, r } im Fenster bei Scroll 0 = in der Kopie an der Sprungstelle), nicht den Punkt der Schrift:
  // dessen runde Ecken glätten anders, der Punkt sah an der Sprungstelle um rund einen Pixel größer aus (gemessen bei 390 × 844)
  function punkt(o, k) {
    if (!aktiv || !punktK || !k) return;
    if (!punktK.kreis) {
      const NS = "http://www.w3.org/2000/svg", s = d.createElementNS(NS, "svg"), c = d.createElementNS(NS, "circle");
      s.setAttribute("class", "schleife-punkt"); s.setAttribute("aria-hidden", "true"); c.setAttribute("class", "kugel"); s.appendChild(c); bild.appendChild(s); punktK.kreis = c; punktO = -1;
    }
    const c = punktK.kreis, key = o + "|" + k.x + "|" + k.y + "|" + k.r;
    if (key === punktO) return; punktO = key;
    c.setAttribute("cx", k.x); c.setAttribute("cy", k.y); c.setAttribute("r", k.r); c.style.opacity = String(o);
  }
  // pause: Prüfhilfe (tmp/, Standbild der Kopie an der Sprungstelle ohne Sprung)
  const api = { neu, sprung, tischFeld, linie, punkt, get aktiv() { return aktiv; }, oben, pause: false };
  return api;
}
