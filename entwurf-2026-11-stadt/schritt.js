// Schrittmodus (Testmodus der Datei direkt.html, 13.11.2026, Erik: „ich würd gern mal nen modus testen, bei dem man gar nicht mehr direkt scrollt, sondern jede art von scroll einfach gewertet
// wird wie ein trigger für einen sanften move zum nächsten haltepunkt oder zurück, aber kein echtes scrollen mehr“).
//
// Jede Scroll-Eingabe (Mausrad, Trackpad, Pfeil-, Bild- und Leertaste, Wischen) ist nur ein Auslöser mit Richtung: vorwärts = zum nächsten Halt mit Text, rückwärts = zum vorigen (Durchgangsmarken wie
// eingang, ausgang, rechner sind nie Ziel). Die Fahrt läuft dann von selbst: erst die Fahrt bis zur Ankunft am Ziel-Halt (ein Zug mit weichem Anfang und Ende; die Dauer folgt aus dem Weg der Kamera bei gleichbleibender Höchstgeschwindigkeit, siehe VC und WR unten),
// dann das Ereignis am Ziel-Halt in den Sekunden des Rezepts (Uhr des Halts, Pacing-Regel in werkzeug/README.md, nichts wird verkürzt). Rückwärts läuft kein Ereignis, der frühere Halt steht fertig da.
// - Eine Geste (Trackpad: viele Wheel-Ereignisse; Mausrad-Schub; Taste; Wischen) ist ein Schritt: sie endet nach GESTE_RUHE ms ohne Ereignis, mit Richtungswechsel oder (Trackpad) mit einem neuen kräftigen
//   Schub nach abgeklungenem Schwung. Während einer Fahrt werden Eingaben derselben Richtung nicht gestapelt; ab VORMERKEN_AB der Fahrt (samt Ereignis) merkt eine neue Geste genau einen weiteren Schritt vor.
//   Eine Eingabe in Gegenrichtung kehrt sofort um (zum Halt, von dem die Fahrt kam).
// - Kein natives Scrollen: wheel, touchmove und die Scrolltasten werden abgefangen (passive: false). Der Scrollstand (scrollY) wird aber je Bild auf die Fahrt gesetzt, damit Scrollleiste, Szenenzähler,
//   Fortschrittsbalken, Navigation und Anker weiter laufen. Wird der Scrollstand von außen verstellt (Scrollleiste ziehen, Sprung über Navigation, Anker), folgt p ihm wie im Direktmodus; steht er
//   EXT_RUHE ms still, rastet die Seite auf den nächsten Halt mit Text ein (Fahrt dorthin, bei einer Stelle mitten im Ereignis läuft es zu Ende).
// - Schalter: window.FAHRT_SCHRITT.an (Checkbox „Schrittmodus“ im Reglerfeld der direkt.html, Voreinstellung an; #schritt=aus / #schritt=an in der Adresse). Aus: alles wie im Direktmodus.
// - Tempo-Regler (Reglerfeld der direkt.html, Adresse #fahrt=…&wechsel=…&aufbau=…&weich=…): Fahrtdauer, Szenenwechsel, Aufbau am Halt, Weichheit; sie gelten ab dem nächsten Schritt (siehe tempo()).
// Schnittstelle zu kern.js (schrittAnbinden, in kern.js einmal aufgerufen): frame(now) liefert je Bild das Ziel von p (Zahl) oder null (Schrittmodus aus); exakt = p ist das Ziel (kein Nachlauf).
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Zeiten (Sekunden) und Schwellen; alles Prüfwerte, die sich am Gefühl ausrichten
const FLUSS = 90;                  // v/s: Tempo der Schiene zwischen den Szenen (wie TR_SCHIENE in kern.js)
const EREIGNIS_VOR = 3;            // ein beim Zurückfahren oder Überfahren durchlaufenes Ereignis läuft so viel schneller als in seinen Rezept-Sekunden
const FAHRT_K = .7, FAHRT_KNICK = 2.5, FAHRT_LANG = .5;        // nur noch die Untergrenze aus den Fahrtsekunden des Rezepts (0,7 ×, was über 2,5 s hinausgeht zählt zur Hälfte), keine Obergrenze mehr
const FAHRT_MIN = 1.2, FAHRT_MIN_SZENE = 2.8;                  // Untergrenze für sehr kurze Fahrten (dann langsamer, nie schneller) innerhalb einer Szene bzw. über eine Szenengrenze
// Kamerageschwindigkeit (Erik, 13.11.2026: „das darf nie vorkommen, der speed darf nicht an länge liegen“): Die Fahrt läuft mit gleichbleibender Höchstgeschwindigkeit der Kamera, egal wie lang sie ist: VC Welteinheiten je s
// Ort und WR Grad je s Blickdrehung bei Fahrtdauer-Regler 1,6 (der Regler ist ein Faktor auf die Zeit, also umgekehrt auf die Geschwindigkeit). Die Dauer folgt aus dem Weg der fertigen Kamera (kern.js, kamMass),
// Anfahren und Bremsen in RAMPE s je Weichheits-Einheit mit stetiger Beschleunigung, dazwischen konstantes Tempo. REZ_ANTEIL: Anteil der Rezeptzeit, der als Mindestzeit je vh bleibt (steht die Kamera, läuft der Punkt trotzdem).
const VC = 20, WR = 75, RAMPE = .45, REZ_ANTEIL = .3;
const AUSLAUF = .25;               // s: das Ereignis läuft in seinen letzten 0,25 s auf Tempo 0 aus (kein Abbruch mit Restgeschwindigkeit)
const GESTE_RUHE = 250, GESTE_TOT = 6, TOUCH_TOT = 24;          // ms Ruhe beendet eine Geste; Totzone (Pixel) für Rad und Wischen
const UMKEHR_TAU = .25;            // s: Ausklingen der alten Geschwindigkeit bei Umkehr mitten in der Fahrt (Weg höchstens Geschwindigkeit × TAU / e)
const VORMERKEN_AB = .6;           // Anteil der Fahrt samt Ereignis, ab dem eine neue Geste in Fahrtrichtung genau einen Schritt vormerkt
const EXT_RUHE = 350;             // ms: steht der Scrollstand von außen so lange still, rastet die Seite ein
const EPS = 1.5;                   // v (rund 13 Pixel): „steht am Halt“
// Tempo-Regler (direkt.html, Reglerfeld; Adresse #fahrt=1.6&wechsel=1&aufbau=1&weich=2.8): window.FAHRT_SCHRITT.fahrt / wechsel / aufbau / weich, gelesen beim Start jeder Fahrt (ein laufender Schritt behält seine Werte).
// Die Standardwerte stehen auch in direkt.html (Reglerfeld); fehlt ein Wert, gelten diese:
const STANDARD = { fahrt: 1.6, wechsel: 1, aufbau: 1, weich: 2.8 };
const BEREICH = { fahrt: [.2, 6], wechsel: [.2, 6], aufbau: [.25, 4], weich: [1, 8] };
const KEYDIR = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };

export function schrittAnbinden(K) {
  const cfg = () => window.FAHRT_SCHRITT;
  // Tempo-Faktoren: Fahrtdauer (Faktor auf die Zeit, also umgekehrt auf die Zielgeschwindigkeit der Kamera, Standard 1,6 = VC und WR), Szenenwechsel (zusätzlich für Fahrten über eine Szenengrenze), Aufbau am Halt (× Dauer des Ereignisses, Rezept bleibt), Weichheit (Länge von Anfahren und Bremsen: RAMPE × Weichheit s)
  const tempo = () => { const c = cfg() || {}, P = {}; for (const k in STANDARD) { const v = c[k]; P[k] = v != null && v !== "" && Number.isFinite(+v) ? clamp(+v, BEREICH[k][0], BEREICH[k][1]) : STANDARD[k]; } return P; };
  const ist = () => !!(cfg() && cfg().an);
  let pLetzt = null, tLetzt = 0, pGeschw = 0;       // letztes Bild: p, Zeit und Geschwindigkeit (vh/s), für die Umkehr mitten in der Fahrt
  let aktiv = false, modus = "ruhe", route = null, pRest = 0, yErw = -1, queue = 0, extT = 0, extY = 0, ziel = "", halt = "", exakt = false;

  // ---------- Halte ----------
  const rastV = (H, j) => H.v0 + H.ru[j];
  // nächster Halt mit Text von vA in Richtung dir (Ruhe um mehr als eps dahinter); baut die Nachbarszene notfalls sofort (wie kern.js naechsterHalt); null = keiner
  function naechster(dir, vA, eps) {
    const INST = K.INST(), T = K.total(), i0 = K.stateAt(clamp(vA / T, 0, 1)).i;
    for (let k = dir > 0 ? Math.max(0, i0 - 1) : Math.min(INST.length - 1, i0 + 1); k >= 0 && k < INST.length; k += dir) {
      if (!INST[k].built && !K.ensure(k)) return null;
      const H = K.haltSetup(INST[k]); if (!H) continue;
      if (dir > 0) { for (let j = 0; j < H.N; j++) if (!K.istDurch(H, j) && rastV(H, j) > vA + eps) return { H, j }; }
      else for (let j = H.N - 1; j >= 0; j--) if (!K.istDurch(H, j) && rastV(H, j) < vA - eps) return { H, j };
    }
    return null;
  }
  const erster = () => { const I = K.INST(); for (let k = 0; k < I.length; k++) { if (!I[k].built && !K.ensure(k)) return null; const H = K.haltSetup(I[k]); if (H) for (let j = 0; j < H.N; j++) if (!K.istDurch(H, j)) return { H, j }; } return null; };
  const letzter = () => { const I = K.INST(); if (!K.ensure(I.length - 1)) return null; for (let k = I.length - 1; k >= 0; k--) { const H = K.haltSetup(I[k]); if (H) for (let j = H.N - 1; j >= 0; j--) if (!K.istDurch(H, j)) return { H, j }; } return null; };
  const cAnkunft = (H, j) => j > 0 ? H.C[j] - H.D.stops[j].ereignis : 0;
  const benennung = h => h ? h.H.I.name + "/" + h.H.D.stops[h.j].name : "";

  // ---------- Fahrt ----------
  // natürliche Zeit je Scrollweg (Sekunden je v) an der Stelle v: Fahrt zwischen zwei Halten = Fahrtsekunden des Rezepts über den Weg, Ereignis (nur beim Zurück- und Überfahren) in
  // Rezept-Sekunden durch EREIGNIS_VOR, sonst die Schiene mit FLUSS (wie trGewicht in kern.js)
  function gewicht(v) {
    const st = K.stateAt(clamp(v / K.total(), 0, 1)), I = K.INST()[st.i], H = st.kind === "b" && I ? K.haltSetup(I) : null;
    if (H) {
      const t = v - H.v0;
      if (t > H.ru[0] && t < H.ru[H.N - 1]) {
        let j = 0; while (j < H.N - 2 && t >= H.ru[j + 1]) j++;
        if (t < H.an[j + 1]) return H.D.fahrten[j].sek / Math.max(1, H.an[j + 1] - H.ru[j]);
        const dE = H.ru[j + 1] - H.an[j + 1];
        return dE > 1e-6 ? H.D.stops[j + 1].ereignis / EREIGNIS_VOR / dE : .002;
      }
    }
    return 1 / FLUSS;
  }
  // Kamera-Maß (Welteinheiten und Grad je vh) aus kern.js (window.FAHRT_KAMERA.mass); fehlt es, zählt nur das Rezept
  const kamMass = v => { const F = window.FAHRT_KAMERA; return F && F.mass ? F.mass(v) : { l: 0, a: 0 }; };
  // Film (flug.js, Weg Eröffnung → Haus 1): dort gibt die Einstellungsfolge die Sekunden je vh vor (0 = kein Film), unabhängig von den Reglern
  const filmZeit = v => { const F = window.FAHRT_KAMERA; return F && F.film ? F.film(v) : 0; };
  // Fortschritt (0 … 1) der Fahrt zur Zeit s: Anfahren in Tr s (Beschleunigung stetig: Geschwindigkeit über smoother), konstantes Tempo, Bremsen in Tr s; G = Stammfunktion von smoother
  const Gs = u => { u = clamp(u, 0, 1); const u2 = u * u; return u2 * u2 * (u2 - 3 * u + 2.5); };
  function profil(s, T, Tr) {
    if (s <= 0) return 0; if (s >= T) return 1;
    const vp = 1 / (T - Tr);
    if (s < Tr) return vp * Tr * Gs(s / Tr);
    if (s > T - Tr) return 1 - vp * Tr * Gs((T - s) / Tr);
    return vp * (s - Tr / 2);
  }
  // Fahrt von vA zum Halt h in Richtung dir: vorwärts bis zur Ankunft (an), danach das Ereignis in Rezept-Sekunden; rückwärts bis zur Ruhe
  function bauen(vA, h, dir, now) {
    const P = tempo(), { H, j } = h, T = K.total(), rast = rastV(H, j), an = H.v0 + H.an[j];
    const v1 = dir > 0 ? Math.max(vA, Math.min(rast, an)) : rast;
    let ev = null;
    if (dir > 0) {
      const c0 = vA >= an ? Math.max(cAnkunft(H, j), K.haltCt(H, vA - H.v0)) : cAnkunft(H, j), R = H.C[j] - c0;
      if (R > .02) ev = { H, j, c0, c1: H.C[j], Te: R > .3 ? R + AUSLAUF / 2 : R, R };
    }
    const dv = v1 - vA, n = clamp(Math.ceil(Math.abs(dv)), 2, 1200), cum = new Float64Array(n + 1);
    const kreuz = K.stateAt(clamp(vA / T, 0, 1)).i !== K.stateAt(clamp(v1 / T, 0, 1)).i, sk = P.fahrt / STANDARD.fahrt * (kreuz ? P.wechsel : 1), dk = Math.abs(dv) / n;
    // Zeit je vh bei Höchsttempo: Kamera (Ort / VC, Drehung / WR, das größere) plus ein Anteil der Rezeptzeit; die Summe ist die Zeit bei Höchsttempo (nat), die Rezeptzeit allein (rez) die Untergrenze innerhalb einer Szene
    let rez = 0;
    if (Math.abs(dv) > .5) for (let k = 1; k <= n; k++) {
      const v = vA + dv * (k - .5) / n, fz = filmZeit(v);
      if (fz > 0) { cum[k] = cum[k - 1] + fz * dk; continue; }
      const m = kamMass(v), g = gewicht(v);
      cum[k] = cum[k - 1] + (Math.max(m.l / VC, m.a / WR) * sk + REZ_ANTEIL * g * FAHRT_K * P.fahrt) * dk; rez += g * dk;
    }
    const nat = cum[n];
    let rezT = rez * FAHRT_K; if (rezT > FAHRT_KNICK) rezT = FAHRT_KNICK + (rezT - FAHRT_KNICK) * FAHRT_LANG; rezT *= P.fahrt;
    const Tr0 = clamp(RAMPE * P.weich, .3, 3), Tmin = kreuz ? FAHRT_MIN_SZENE * P.fahrt * P.wechsel : Math.max(FAHRT_MIN * P.fahrt, rezT);
    const Tg = Math.max(nat + Tr0, Tmin), Tt = Math.abs(dv) <= .5 ? 0 : Math.abs(dv) < 3 ? .25 : Tg, Tr = Math.min(Tr0, Tt / 2);
    route = { H, j, dir, vA, v1, dv, n, cum, nat, Tt, Tr, ev, t0: now === undefined ? null : now, Te: ev ? ev.Te * P.aufbau : 0, aufbau: P.aufbau, weich: P.weich };
    ziel = benennung(h); modus = "fahrt";
  }
  function starte(dir, now) {
    const vA = K.p() * K.total(), h = naechster(dir, vA, EPS);
    if (!h) return false;
    const alt = modus === "fahrt" && route ? pGeschw : 0;         // Umkehr: die Geschwindigkeit der alten Fahrt klingt aus (Bremsweg), kein Sprung auf Tempo 0
    bauen(vA, h, dir, null); queue = 0; yErw = -1; K.wake();
    if (alt) route.vel0 = alt;
    return true;
  }
  const gesamt = r => r.Tt + r.Te;
  function anteil(now) { return route && route.t0 !== null && gesamt(route) > 0 ? clamp((now - route.t0) / 1000 / gesamt(route), 0, 1) : 0; }
  // Stellung zur Zeit now: p, oder null (Fahrt zu Ende, p = Ruhe des Ziel-Halts)
  function lauf(r, now) {
    const T = K.total(), s = (now - r.t0) / 1000;
    if (s < r.Tt) {
      const tau = profil(s, r.Tt, r.Tr) * r.nat; let lo = 0, hi = r.n;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.cum[m] <= tau) lo = m; else hi = m; }
      const f = r.cum[hi] > r.cum[lo] ? (tau - r.cum[lo]) / (r.cum[hi] - r.cum[lo]) : 0;
      return clamp((r.vA + r.dv * (lo + f) / r.n + (r.vel0 ? r.vel0 * s * Math.exp(-s / UMKEHR_TAU) : 0)) / T, 0, 1);
    }
    if (r.ev) {
      const e = r.ev, se = (s - r.Tt) / r.aufbau;       // Uhr des Ereignisses in Rezept-Sekunden; der Aufbau-Faktor dehnt oder staucht nur die Wanduhr
      if (se < e.Te) {
        const lin = e.R > .3 ? e.R - AUSLAUF / 2 : e.R;                                     // bis hierher Tempo 1; danach läuft die Uhr in AUSLAUF s auf 0 aus (legt AUSLAUF / 2 zurück)
        const d = se - lin, c = e.R > .3 && d > 0 ? e.c0 + lin + d - d * d / (2 * AUSLAUF) : e.c0 + se;
        return clamp((e.H.v0 + K.haltAt(e.H, Math.min(e.c1, c)).t) / T, 0, 1);
      }
    }
    return null;
  }
  const scrollSetzen = (p, ms, ganz) => { scrollTo({ top: ganz ? Math.ceil(p * ms - 1e-6) : p * ms, behavior: "instant" }); yErw = clamp(scrollY, 0, ms); };
  function ruhe(p, ms) { modus = "ruhe"; route = null; pRest = p; scrollSetzen(p, ms, true); }

  // Einrasten nach einer Verstellung von außen: nächster Halt mit Text, mitten im Ereignis dieses Halts läuft es zu Ende
  // Maßgeblich ist der Scrollstand (wohin die Scrollleiste gezogen oder gesprungen wurde, vY), nicht die Stelle, bis zu der p ihm schon nachgelaufen ist (vA); die Fahrt beginnt bei p
  function einrasten(ms, now) {
    const T = K.total(), vA = K.p() * T, vY = clamp(scrollY / ms, 0, 1) * T, f = naechster(1, vY, -EPS), b = naechster(-1, vY, -EPS);
    let h = null;
    if (f && b) { const df = rastV(f.H, f.j) - vY, db = vY - rastV(b.H, b.j); h = vY >= f.H.v0 + f.H.an[f.j] - 1e-6 && df >= 0 ? f : db < df ? b : f; }       // mitten im Ereignis eines Halts läuft es zu Ende
    else h = f || b;
    if (!h) { ruhe(clamp(scrollY / ms, 0, 1), ms); return; }
    halt = benennung(h);
    const rast = rastV(h.H, h.j);
    if (Math.abs(rast - vA) <= EPS) { ruhe(rast / T, ms); return; }
    bauen(vA, h, rast >= vA ? 1 : -1, now); yErw = -1;
  }

  // ---------- Bild ----------
  function einschalten() { aktiv = true; route = null; queue = 0; modus = "folgen"; extT = performance.now(); extY = scrollY; yErw = -1; K.sync(); }
  function frame(now) {
    if (!ist()) { if (aktiv) { aktiv = false; route = null; modus = "ruhe"; queue = 0; K.sync(); } exakt = false; return null; }
    const ms = K.ms(), y = clamp(scrollY, 0, ms);
    if (!aktiv) einschalten();
    // Scrollstand von außen verstellt (Scrollleiste, Sprung, Anker): die Fahrt endet, p folgt dem Scrollstand
    if (modus !== "folgen" && yErw >= 0 && Math.abs(y - yErw) > 2.5) { route = null; queue = 0; modus = "folgen"; extT = now; extY = y; }
    if (modus === "folgen") {
      if (Math.abs(y - extY) > .5) { extY = y; extT = now; }
      if (now - extT >= EXT_RUHE) einrasten(ms, now);
      else { exakt = false; return y / ms; }
    }
    exakt = true;
    if (modus === "fahrt" && route) {
      if (route.t0 === null) route.t0 = now;
      const pp = lauf(route, now);
      if (pp !== null) {
        const dtp = (now - tLetzt) / 1000; pGeschw = pLetzt !== null && dtp > .004 && dtp < .12 ? (pp - pLetzt) * K.total() / dtp : 0; pLetzt = pp; tLetzt = now;
        scrollSetzen(pp, ms, false); return pp;
      }
      pGeschw = 0; pLetzt = null;
      halt = benennung(route);
      const pz = (route.H.v0 + route.H.ru[route.j]) / K.total();
      ruhe(pz, ms);
      if (queue) { const q = queue; queue = 0; starte(q, now); }
      return pz;
    }
    return pRest;
  }

  // ---------- Eingaben ----------
  function eingabe(dir, now) {
    if (!ist() || K.busy()) return;
    if (!aktiv) einschalten();
    if (modus === "fahrt" && route) {
      if (dir === route.dir) { if (anteil(now) >= VORMERKEN_AB) queue = dir; return; }       // gleiche Richtung: nichts stapeln, nur ein Schritt kurz vor Schluss
      starte(dir, now);                                                                       // Gegenrichtung: kehrt um zum Ausgangshalt
      return;
    }
    starte(dir, now);
  }
  function geheZu(dir) {      // Pos1 / Ende
    if (!ist() || K.busy()) return;
    if (!aktiv) einschalten();
    const h = dir > 0 ? letzter() : erster(); if (!h) return;
    const vA = K.p() * K.total(), rast = rastV(h.H, h.j);
    if (Math.abs(rast - vA) <= EPS) return;
    bauen(vA, h, rast >= vA ? 1 : -1, null); queue = 0; yErw = -1; K.wake();
  }
  const frei = ev => ev.target && ev.target.closest && ev.target.closest("#direkt-regler");
  // Rad und Trackpad: eine Geste = ein Schritt
  const G = { dir: 0, last: -1e9, acc: 0, used: false, peak: 0, lastMag: 0, abgeklungen: false };
  addEventListener("wheel", ev => {
    if (!ist() || ev.ctrlKey || ev.defaultPrevented || frei(ev)) return;
    const d = ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? innerHeight : 1);
    if (!d || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    ev.preventDefault();
    const now = performance.now(), dir = Math.sign(d), mag = Math.abs(d);
    const schub = G.abgeklungen && mag > G.lastMag * 2.5 && mag > 40;                          // neuer kräftiger Schub nach abgeklungenem Schwung (Trackpad)
    if (dir !== G.dir || now - G.last > GESTE_RUHE || schub) { G.dir = dir; G.acc = 0; G.used = false; G.peak = 0; G.abgeklungen = false; }
    G.last = now; G.lastMag = mag; G.peak = Math.max(G.peak, mag); if (mag < G.peak * .35) G.abgeklungen = true;
    G.acc += mag;
    if (!G.used && G.acc >= GESTE_TOT) { G.used = true; eingabe(dir, now); }
  }, { passive: false });
  addEventListener("keydown", ev => {
    if (!ist() || ev.defaultPrevented || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    const leer = ev.key === " " || ev.code === "Space";
    let dir = KEYDIR[ev.key] || (leer ? (ev.shiftKey ? -1 : 1) : 0), ende = ev.key === "End" ? 1 : ev.key === "Home" ? -1 : 0;
    if (!dir && !ende) return;
    if (ev.shiftKey && !leer) return;
    const tg = ev.target;       // Eingabefelder behalten ihre Tasten; Leertaste auf Knopf oder Link bleibt dessen Klick
    if (tg && tg.closest && (tg.closest("input,textarea,select,[contenteditable]") || (leer && tg.closest("a,button,summary,[role=button]")))) return;
    ev.preventDefault();
    if (ev.repeat) return;            // gehaltene Taste: kein weiterer Schritt
    if (ende) geheZu(ende); else eingabe(dir, performance.now());
  }, { passive: false });
  // Wischen: ein Wischen (ab TOUCH_TOT Pixel) ist ein Schritt; Wischen nach oben = vorwärts
  let tY = null, tX0 = 0, tY0 = 0, tAcc = 0, tUsed = false, tDir = null;
  addEventListener("touchstart", ev => { if (ev.touches.length !== 1) { tY = null; return; } const t = ev.touches[0]; tY = tY0 = t.clientY; tX0 = t.clientX; tAcc = 0; tUsed = false; tDir = null; }, { passive: true });
  addEventListener("touchmove", ev => {
    if (!ist() || tY === null || ev.touches.length !== 1 || frei(ev)) return;
    const t = ev.touches[0];
    if (tDir === null) tDir = Math.abs(t.clientX - tX0) > 1.2 * Math.abs(t.clientY - tY0) + 2 ? "h" : "v";
    if (tDir !== "v") return;
    if (ev.cancelable) ev.preventDefault();
    tAcc += tY - t.clientY; tY = t.clientY;
    if (!tUsed && Math.abs(tAcc) >= TOUCH_TOT) { tUsed = true; eingabe(Math.sign(tAcc), performance.now()); }
  }, { passive: false });
  const tEnde = () => { tY = null; tDir = null; };
  addEventListener("touchend", tEnde, { passive: true }); addEventListener("touchcancel", tEnde, { passive: true });
  addEventListener("schritt", () => K.wake());         // direkt.html meldet das Umschalten der Checkbox

  const S = {
    frame,
    get exakt() { return exakt; },
    // Standzeile in direkt.html und Prüfhilfe
    stand() { if (!ist()) return "Schritt aus"; return "Schritt " + (modus === "fahrt" && route ? "Fahrt zu " + ziel + " " + Math.round(anteil(performance.now()) * 100) + " %" + (queue ? " (+1)" : "") : modus === "folgen" ? "folgt dem Scrollstand" : "Ruhe" + (halt ? " bei " + halt : "")); },
    zustand() { return { an: ist(), modus, ziel, halt, dir: route ? route.dir : 0, Tt: route ? route.Tt : 0, Te: route ? route.Te : 0, vorgemerkt: queue }; },
    schritt(dir) { eingabe(dir, performance.now()); }
  };
  window.__schritt = S;
  return S;
}
