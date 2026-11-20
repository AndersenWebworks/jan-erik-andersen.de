// STILLGELEGT (20.11.2026, Erik: „Alle wie Migration“): wird von keiner Szene mehr gebraucht und nicht mehr geladen (seite.js importiert es nicht). Alle Szenen stehen sticky und laufen am Scrollen, ohne Haltepunkte, Schritte und Eingriff
// in Rad, Touch oder Tasten. Die Datei bleibt nur zur Erinnerung liegen; sie importiert lage.js SCHRITT, das es nicht mehr gibt, und liefe darum auch nicht mehr.
// Schritt-Scrollen in den Bühnen (Erik, 19.11.2026: „INNERHALB der szenen kein echtes scrollen sondern scroll triggered move der linie zum haltepunkt bzw volles abspielen der jeweiligen
// animation in festen speed“). Reine Steuerung ohne Zeichnen: seite.js meldet je Bühne ihre Anker (Scrollstand jedes Haltepunkts) und die Dauer jedes Schritts, dieser Regler fährt den
// Scrollstand selbst von Anker zu Anker. Modelle, Linie und Texte hängen weiter am Scrollstand (seite.js liest stand()), Scrollleiste und Zustand stimmen darum immer überein.
//   - Geste: Mausrad (über Lenis, virtualScroll), Touch-Wisch, Tasten (Pfeile, Bild auf/ab, Leertaste). Eine Geste = genau ein Schritt vor oder zurück; Trackpad-Nachgleiten bleibt eine Geste
//     (Ende nach SCHRITT.luecke ms Ruhe, neue Geste mitten im Nachgleiten nur bei deutlichem Anstieg). Läuft ein Schritt, wird höchstens ein weiterer vorgemerkt.
//   - Rand: am ersten Anker rückwärts und am letzten vorwärts gibt eine neue Geste die Seite frei (Lenis scrollt wie zwischen den Bühnen). Wer von außen anrückt, gleitet bis an den Rand, rastet ein,
//     und der erste (bzw. von unten der letzte) Schritt beginnt mit derselben Geste.
//   - Fremdes Scrollen (Scrollleiste, Sprungmarke, Laden mitten in einer Bühne): nach SCHRITT.ruhe ms fährt die Bühne zum nächsten Anker (im Tempo des Schritts). Eigene Scrollstände werden am Wert
//     erkannt (gesetzt), so gibt es keine Schleife mit dem eigenen Scrollen.
// Stellgrößen: lage.js SCHRITT.
import { SCHRITT } from "./lage.js";

const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sanft = u => u * u * (3 - 2 * u);

// lenis: Lenis-Instanz (zwischen den Bühnen), ruf: nächstes Bild anfordern
export function schrittRegler({ lenis, ruf }) {
  let Z = [];                 // Bühnen: { id, P: [Anker], dauer(i), weich(i) }; Schritt i führt von P[i] nach P[i + 1]
  let lauf = null;            // laufender Schritt { id, k0 (null: vom Stand y0), k1, y0, D (s), w, t0 }
  let vor = 0;                // vorgemerkte Richtung (höchstens ein Schritt)
  let einfahrt = null;        // { id, k, dir }: die Seite gleitet an den Rand einer Bühne, danach beginnt der Schritt
  let ruhe = null;            // { id, k }: steht auf diesem Anker
  let geste = null;           // Rad-Geste { t0, t, dir, spitze, letzt, used }
  let tasteG = null, wisch = null;
  let gesetzt = null, stand = null;
  let fremd = performance.now(), fremdT = 0, touchBis = 0, yAlt = scrollY;

  const zone = id => Z.find(z => z.id === id);
  // Lage zum Scrollstand y: Bühne, Anker k (−1 = zwischen zwei Ankern), unterer Anker lo
  function ort(y) {
    for (const z of Z) {
      const P = z.P, n = P.length - 1;
      if (y < P[0] - 1.5 || y > P[n] + 1.5) continue;
      for (let k = 0; k <= n; k++) if (Math.abs(y - P[k]) <= 1.5) return { z, k, lo: k };
      let lo = 0; while (lo < n - 1 && y > P[lo + 1]) lo++;
      return { z, k: -1, lo };
    }
    return null;
  }
  function setzen(y) {
    stand = y;
    lenis.scrollTo(y, { immediate: true, force: true });
    gesetzt = scrollY; yAlt = scrollY;
  }
  // Schritt von Anker k0 (oder vom Stand y0) zu Anker k1
  function starte(z, k0, k1, y0) {
    const n = z.P.length - 1; if (k1 < 0 || k1 > n || k0 === k1) return false;
    const von = k0 === null ? y0 : z.P[k0], i = k0 === null ? (z.P[k1] > von ? k1 - 1 : k1) : Math.min(k0, k1);
    let D = z.dauer(i);
    if (k0 === null) D *= Math.abs(z.P[k1] - von) / Math.max(1, Math.abs(z.P[i + 1] - z.P[i]));
    lauf = { id: z.id, k0, k1, y0: von, D: Math.max(.05, D), w: z.weich(i), t0: null };
    ruhe = null; ruf();
    return true;
  }
  function einfahren(z, k, dir, g, weich) {
    g.used = true;
    if (!weich) { setzen(z.P[k]); starte(z, k, k + dir); return; }
    einfahrt = { id: z.id, k, dir };
    lenis.scrollTo(z.P[k], { force: true });
    ruf();
  }
  // Wird die Seite von basis nach ziel bewegt, kreuzt sie dabei den Rand einer Bühne? → { z, k, dir }
  function kreuzt(basis, ziel, dir) {
    for (const z of Z) {
      const P0 = z.P[0], Pn = z.P[z.P.length - 1];
      if (dir > 0 && basis < P0 - .5 && ziel >= P0 - .5) return { z, k: 0, dir: 1 };
      if (dir < 0 && basis > Pn + .5 && ziel <= Pn + .5) return { z, k: z.P.length - 1, dir: -1 };
    }
    return null;
  }
  // Eine Geste (g: { used }) in Richtung dir; neu: beginnt sie gerade? basis/ziel: wohin sie die Seite frei bewegen würde. Ergebnis wahr = abgefangen (nichts scrollt nativ)
  function geste1(g, dir, neu, basis, ziel, weich) {
    if (lauf) { if (neu) vor = dir; return true; }
    if (einfahrt) {
      if (dir === einfahrt.dir) return true;
      einfahrt = null; g.used = false; return false;                             // Umkehr beim Anrücken: frei
    }
    const o = ort(scrollY);
    if (o) {
      const { z, k, lo } = o, n = z.P.length - 1;
      if (k >= 0) {
        if (dir > 0 && k === n || dir < 0 && k === 0) {                          // Rand: eine neue Geste gibt frei
          if (!neu && g.used) return true;
          g.used = false; return false;
        }
        if (!neu && g.used) return true;                                          // dieselbe Geste hat ihren Schritt schon
        g.used = true; starte(z, k, k + dir); return true;
      }
      g.used = true; starte(z, null, dir > 0 ? lo + 1 : lo, scrollY); return true; // zwischen zwei Ankern (Scrollleiste): zum nächsten in Richtung der Geste
    }
    const x = kreuzt(basis, ziel, dir);
    if (x) { einfahren(x.z, x.k, x.dir, g, weich); return true; }
    return false;
  }

  // Mausrad (Lenis virtualScroll; false = Lenis lässt das Ereignis liegen)
  function rad(data) {
    const e = data.event;
    if (!e || e.type !== "wheel" || e.ctrlKey) return true;
    const d = data.deltaY; if (!d || Math.abs(data.deltaX) > Math.abs(d)) return true;
    // Zeit des Ereignisses (nicht der Bearbeitung): hängt die Seite kurz, bleibt eine Trackpad-Serie trotzdem eine Geste
    const jetzt = e.timeStamp || performance.now(), dir = Math.sign(d), a = Math.abs(d);
    let neu = !geste || jetzt - geste.t > SCHRITT.luecke || dir !== geste.dir;
    // neuer Wisch mitten im Nachgleiten: deutlicher Anstieg, nachdem das Nachgleiten schon abgeklungen war
    if (!neu && a >= 10 && a > geste.letzt * SCHRITT.anstieg && geste.letzt < geste.spitze * .5 && jetzt - geste.t0 > SCHRITT.anstiegAb) neu = true;
    if (neu) geste = { t0: jetzt, t: jetzt, dir, spitze: a, letzt: a, used: false };
    else { geste.t = jetzt; geste.spitze = Math.max(geste.spitze, a); geste.letzt = a; }
    if (geste1(geste, dir, neu, lenis.targetScroll, lenis.targetScroll + d, true)) { if (e.cancelable) e.preventDefault(); return false; }
    return true;
  }
  // Tasten: Pfeile, Bild auf/ab, Leertaste (gedrückt halten = dieselbe Geste)
  function taste(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = e.target;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName))) return;
    const vh = innerHeight, T = { ArrowDown: [1, SCHRITT.taste], ArrowUp: [-1, SCHRITT.taste], PageDown: [1, SCHRITT.seite * vh], PageUp: [-1, SCHRITT.seite * vh], " ": [e.shiftKey ? -1 : 1, SCHRITT.seite * vh] }[e.key];
    if (!T) return;
    const [dir, weit] = T, neu = !e.repeat || !tasteG;
    if (neu) tasteG = { used: false };
    if (geste1(tasteG, dir, neu, scrollY, scrollY + dir * weit, true)) e.preventDefault();
  }
  // Touch: in einer Bühne ist ein Wisch eine Geste; am Rand in Richtung hinaus bleibt die Berührung nativ
  function tStart(e) {
    touchBis = performance.now() + 1500;
    wisch = e.touches.length === 1 ? { y0: e.touches[0].clientY, block: null, dir: 0, g: { used: false } } : null;
  }
  function tZug(e) {
    if (!wisch || e.touches.length !== 1) return;
    touchBis = performance.now() + 1500;
    const dy = wisch.y0 - e.touches[0].clientY;
    if (wisch.block === null) {
      if (Math.abs(dy) < 1) return;
      const dir = Math.sign(dy);
      if (lauf || einfahrt) wisch.block = true;
      else {
        const o = ort(scrollY);
        wisch.block = !!o && !(o.k >= 0 && (dir > 0 && o.k === o.z.P.length - 1 || dir < 0 && o.k === 0));
      }
    }
    if (!wisch.block) return;
    if (e.cancelable) e.preventDefault();
    if (!wisch.dir && Math.abs(dy) >= SCHRITT.wisch) { wisch.dir = Math.sign(dy); geste1(wisch.g, wisch.dir, true, scrollY, scrollY, false); }
  }
  function tEnde() { wisch = null; }
  addEventListener("keydown", taste);
  addEventListener("touchstart", tStart, { passive: true });
  addEventListener("touchmove", tZug, { passive: false });
  addEventListener("touchend", tEnde, { passive: true });
  addEventListener("touchcancel", tEnde, { passive: true });

  // Scroll-Ereignis der Seite: fremdes Scrollen erkennen (Scrollleiste, Sprungmarke, nativer Touch-Schwung)
  function scroll() {
    const y = scrollY, jetzt = performance.now();
    if (gesetzt !== null && Math.abs(y - gesetzt) < 1.5) return;                  // eigener Scrollstand
    if (lenis.isScrolling === "smooth") return;                                   // Lenis (Rad zwischen den Bühnen, Anrücken)
    if (lauf) { lauf = null; vor = 0; }                                           // wer selbst zieht, übernimmt
    einfahrt = null; ruhe = null; gesetzt = null; stand = null;
    // nativer Touch-Schwung über den Rand einer Bühne: dort einrasten
    if (jetzt < touchBis) { const x = kreuzt(yAlt, y, Math.sign(y - yAlt)); if (x) { einfahren(x.z, x.k, x.dir, { used: true }, false); return; } }
    yAlt = y; fremd = jetzt;
    clearTimeout(fremdT); fremdT = setTimeout(ruf, SCHRITT.ruhe + 30);
  }

  // je Bild (vor dem Zeichnen, nach lenis.raf): Schritt fahren, Einrasten, Rand beim Rad zwischen den Bühnen. Wahr = es läuft etwas (nächstes Bild)
  function rahmen(t) {
    const jetzt = performance.now();
    // wer den Anker verlassen hat (Rad am Rand, Lenis), steht nicht mehr auf ihm
    if (ruhe && !lauf) { const z = zone(ruhe.id); if (!z || Math.abs(scrollY - z.P[ruhe.k]) > 1.5) ruhe = null; }
    if (einfahrt) {
      const z = zone(einfahrt.id);
      if (!z) einfahrt = null;
      else {
        const P = z.P[einfahrt.k];
        if (Math.abs(scrollY - P) > SCHRITT.einrasten && lenis.isScrolling === "smooth") return true;
        const { k, dir } = einfahrt; einfahrt = null; setzen(P); starte(z, k, k + dir);
      }
    }
    // Lenis gleitet über den Rand einer Bühne (Rad, das vor dem Messen begann): dort einrasten
    if (!lauf && lenis.isScrolling === "smooth") {
      const y = scrollY, x = kreuzt(yAlt, y, Math.sign(y - yAlt));
      if (x) { setzen(x.z.P[x.k]); starte(x.z, x.k, x.k + x.dir); }
    }
    if (lauf) {
      const z = zone(lauf.id);
      if (!z) { lauf = null; return false; }
      if (lauf.t0 === null) lauf.t0 = t;
      const u = kl((t - lauf.t0) / (lauf.D * 1000)), a = lauf.k0 === null ? lauf.y0 : z.P[lauf.k0], b = z.P[lauf.k1];
      setzen(a + (b - a) * (u + lauf.w * (sanft(u) - u)));
      if (u >= 1) {
        const k = lauf.k1; lauf = null; ruhe = { id: z.id, k };
        if (vor) { const d = vor; vor = 0; starte(z, k, k + d); }                 // vorgemerkt; am Rand verfällt er
      }
      return true;
    }
    yAlt = scrollY;
    // nach fremdem Scrollen: mitten in einer Bühne zum nächsten Anker
    if (fremd && jetzt - fremd > SCHRITT.ruhe && lenis.isScrolling !== "smooth") {
      fremd = 0;
      const y = scrollY, o = ort(y);
      if (o && o.k < 0) { const P = o.z.P, k = y - P[o.lo] <= P[o.lo + 1] - y ? o.lo : o.lo + 1; starte(o.z, null, k, y); return true; }
      if (o) ruhe = { id: o.z.id, k: o.k };
    }
    return false;
  }

  return {
    rad, scroll, rahmen,
    // Scrollstand für Modelle, Linie und Texte: im Schritt und am Anker der genaue Wert (nicht auf Pixel gerundet)
    stand() { return stand !== null && gesetzt !== null && Math.abs(scrollY - gesetzt) < 1.5 ? stand : scrollY; },
    laeuft() { return !!(lauf || einfahrt); },
    // neue Anker (nach dem Messen): steht die Seite auf einem Anker, bleibt sie auf ihm
    zonen(liste) {
      Z = liste;
      if (ruhe && !lauf) { const z = zone(ruhe.id); if (z && z.P[ruhe.k] !== undefined && Math.abs(scrollY - z.P[ruhe.k]) > .5) setzen(z.P[ruhe.k]); }
      if (einfahrt) { const z = zone(einfahrt.id); if (z) lenis.scrollTo(z.P[einfahrt.k], { force: true }); else einfahrt = null; }
      ruf();
    },
    // Prüfhilfe: Zustand
    lage() { const o = ort(scrollY), u = lauf && lauf.t0 !== null ? (performance.now() - lauf.t0) / (lauf.D * 1000) : null; return { lauf: lauf && { ...lauf, u }, vor, einfahrt, ruhe, zone: o && o.z.id, k: o ? o.k : null, y: scrollY, stand: this.stand() }; }
  };
}
