// Schleife (Erik, 20.11.2026: „wenn auch die Seite wieder ein Loop wäre, also wenn man am Schluss wieder am Anfang ankommt … identisch zur Eröffnung“).
// Unter Kontakt steht der Abschnitt .schleife: ein Übergang (.schleife-vor, das Papier geht in den Himmel der Eröffnung über), dann .schleife-bild, genau eine Fensterhöhe hoch, mit einer Kopie des
// ersten Fensters der Seite, wie es bei Scroll 0 aussieht, darunter etwas Scrollweg (.schleife-nach). Steht die Oberkante von .schleife-bild an der Oberkante des Fensters (oder darüber), füllt die
// Kopie das Fenster genau wie die Seite bei Scroll 0: die Seite springt im selben Bild unsichtbar an den Anfang (Scrollstand − Oberkante, ein Rest der Lenis-Gleitfahrt läuft weiter), man scrollt
// einfach weiter. Rückwärts greift die Schleife nie (am Seitenanfang nach oben geschieht nichts); während die Scrollleiste gezogen wird, wartet sie bis zum Loslassen (sonst zöge die Leiste die
// Seite immer wieder hinunter). Ende-Taste: landet in .schleife-nach und springt mit. Nur Breitbild mit Lenis (Maus); am Handy und an Touchgeräten nicht (der Sprung bräche dort den Schwung des Fingers ab),
// dort ist .schleife ausgeblendet und die Seite endet nach Kontakt. Impressum und Datenschutz stehen vorher im Kontakt (index.html #kontakt .recht).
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
// Stellgrößen: lage.js SCHLEIFE (an, vor, nach).
import { SCHLEIFE } from "./lage.js";

export function schleife({ wurzel, lenis, letzter, weck, startHtml = null, rot = null }) {
  const d = document;
  if (!wurzel) return null;
  const vor = wurzel.querySelector(".schleife-vor"), bild = wurzel.querySelector(".schleife-bild"), nach = wurzel.querySelector(".schleife-nach");
  let aktiv = false, gen = 0, linieGen = -1, klonSvg = null, tisch = null, zieht = false, opIst = -1;

  // Scrollleiste: Maustaste rechts neben dem Inhalt (dort liegt die Leiste) → bis zum Loslassen kein Sprung
  addEventListener("mousedown", e => { if (e.clientX >= d.documentElement.clientWidth) zieht = true; }, { passive: true });
  addEventListener("mouseup", () => { if (zieht) { zieht = false; if (weck) weck(); } }, { passive: true });

  const oben = () => bild.getBoundingClientRect().top + scrollY;           // Sprungstelle (Seitenpixel)

  // Neuaufbau (seite.js alles, nach messen): Höhen, Kopie des ersten Fensters
  function neu(V) {
    aktiv = SCHLEIFE.an && !V.k && !!lenis;
    wurzel.classList.toggle("aus", !aktiv);
    gen++; klonSvg = null; tisch = null;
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
      frag.appendChild(k);
    }
    bild.textContent = ""; bild.appendChild(frag);
    if (startHtml) startHtml(bild);
    tisch = bild.querySelector(".tisch");
  }

  // Sprung (seite.js rahmen, nach lenis.raf und vor dem Zeichnen): nur vorwärts über die Sprungstelle, nie beim Ziehen der Leiste
  function sprung() {
    if (!aktiv || zieht || api.pause) return false;
    const y = scrollY, t = oben();
    if (y < t - .5) return false;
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

  // pause: Prüfhilfe (tmp/, Standbild der Kopie an der Sprungstelle ohne Sprung)
  const api = { neu, sprung, tischFeld, linie, get aktiv() { return aktiv; }, oben, pause: false };
  return api;
}
