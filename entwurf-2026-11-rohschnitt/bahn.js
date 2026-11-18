// bahn.js — Bahn des Rohschnitts. Rein rechnend (kein DOM, kein three): Zeitplan, Kurven, Tempoprofil, zustand(t), mass().
// Grundsatz: der ganze Zustand ist eine reine Funktion der Filmzeit t. Kein Nachlaufen, keine Dämpfung, keine Bildrate.
//   Flieger, Kamera und Blickpunkt sind je EINE durchgehende Kurve über den ganzen Film: ein kubischer Spline (C2) durch die Stützpunkte aus film.js,
//   zentripetal parametriert und nach Bogenlänge neu parametriert. Die Zeit läuft über das Tempoprofil: ein zweiter kubischer Spline S(t) durch
//   (Ankerzeit, Bogenlänge am Anker). Geschwindigkeit und Beschleunigung sind damit stetig; die Anker bestimmen, wann der Flieger wo ist.
const RAD = Math.PI / 180, DEG = 180 / Math.PI;
const klemme = (x, a, b) => Math.min(b, Math.max(a, x));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], laenge = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = laenge(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mitte = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
const glattStufe = x => x * x * (3 - 2 * x), clamp01 = x => Math.min(1, Math.max(0, x));
const rund = (x, n = 3) => Math.round(x * 10 ** n) / 10 ** n;
const winkel = (a, b) => Math.acos(klemme(dot(a, b), -1, 1)) * DEG;

// ---------- Kubischer Spline in einer Dimension (zweite Ableitung stetig). d0 / d1: Steigung am Anfang / Ende, null = natürliches Ende ----------
function spline1(ts, ys, d0, d1) {
  const n = ts.length, h = [], M = new Float64Array(n);
  for (let i = 0; i < n - 1; i++) h.push(ts[i + 1] - ts[i]);
  const a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), r = new Float64Array(n);
  for (let i = 1; i < n - 1; i++) { a[i] = h[i - 1]; b[i] = 2 * (h[i - 1] + h[i]); c[i] = h[i]; r[i] = 6 * ((ys[i + 1] - ys[i]) / h[i] - (ys[i] - ys[i - 1]) / h[i - 1]); }
  if (d0 == null) { b[0] = 1; c[0] = 0; r[0] = 0; } else { b[0] = 2 * h[0]; c[0] = h[0]; r[0] = 6 * ((ys[1] - ys[0]) / h[0] - d0); }
  if (d1 == null) { a[n - 1] = 0; b[n - 1] = 1; r[n - 1] = 0; } else { a[n - 1] = h[n - 2]; b[n - 1] = 2 * h[n - 2]; r[n - 1] = 6 * (d1 - (ys[n - 1] - ys[n - 2]) / h[n - 2]); }
  for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; r[i] -= w * r[i - 1]; }
  M[n - 1] = r[n - 1] / b[n - 1];
  for (let i = n - 2; i >= 0; i--) M[i] = (r[i] - c[i] * M[i + 1]) / b[i];
  return t => {   // → [Wert, 1. Ableitung, 2. Ableitung]
    let lo = 0, hi = n - 1;
    t = klemme(t, ts[0], ts[n - 1]);
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= t) lo = m; else hi = m; }
    const H = h[lo], A = (ts[hi] - t) / H, B = (t - ts[lo]) / H;
    return [A * ys[lo] + B * ys[hi] + ((A ** 3 - A) * M[lo] + (B ** 3 - B) * M[hi]) * H * H / 6,
      (ys[hi] - ys[lo]) / H - (3 * A * A - 1) / 6 * H * M[lo] + (3 * B * B - 1) / 6 * H * M[hi],
      A * M[lo] + B * M[hi]];
  };
}

// ---------- Raumkurve durch Punkte, nach Bogenlänge parametriert ----------
const TEILE = 64;   // Stützstellen je Abschnitt der Bogenlängentabelle
function raumKurve(P) {
  const n = P.length, tau = [0];
  for (let i = 1; i < n; i++) tau.push(tau[i - 1] + Math.sqrt(Math.max(1e-4, laenge(sub(P[i], P[i - 1])))));   // zentripetal
  const sp = [0, 1, 2].map(k => spline1(tau, P.map(p => p[k]), null, null));
  const punkt = t => [sp[0](t)[0], sp[1](t)[0], sp[2](t)[0]], ableitung = t => [sp[0](t)[1], sp[1](t)[1], sp[2](t)[1]];
  const tauT = [], sT = [], gT = [], sAnker = [0];
  let s = 0, gAlt = 0;
  for (let k = 0; k < n - 1; k++) {
    for (let j = 0; j <= TEILE; j++) {
      if (k > 0 && j === 0) continue;
      const t = tau[k] + (tau[k + 1] - tau[k]) * j / TEILE, g = laenge(ableitung(t));
      if (tauT.length) s += (g + gAlt) / 2 * (t - tauT[tauT.length - 1]);
      tauT.push(t); sT.push(s); gT.push(g); gAlt = g;
    }
    sAnker.push(s);
  }
  const tauVonS = bogen => {   // Hermite-Umkehr: τ(s) mit den Steigungen 1 / |P'|
    bogen = klemme(bogen, 0, s);
    let lo = 0, hi = sT.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (sT[m] <= bogen) lo = m; else hi = m; }
    const h = sT[hi] - sT[lo]; if (h <= 0) return tauT[lo];
    const x = (bogen - sT[lo]) / h, x2 = x * x, x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * tauT[lo] + (x3 - 2 * x2 + x) * h / gT[lo] + (-2 * x3 + 3 * x2) * tauT[hi] + (x3 - x2) * h / gT[hi];
  };
  return { L: s, sAnker, punkt, ableitung, tauVonS };
}

// ---------- Bahn über der Zeit: Anker { t, p } → Funktionen ort(t), richtung(t), tempo(t). ruheEnde: Geschwindigkeit am Ende 0, sonst frei ----------
function bahnKurve(anker, ruheEnde) {
  for (let i = 1; i < anker.length; i++) if (!(anker[i].t > anker[i - 1].t + 1e-6)) throw new Error(`Anker nicht aufsteigend bei t = ${anker[i].t} (nach ${anker[i - 1].t}, ${anker[i].name || ""})`);
  const K = raumKurve(anker.map(a => a.p)), ts = anker.map(a => a.t);
  const S = spline1(ts, K.sAnker, 0, ruheEnde ? 0 : null);
  const lies = t => { const [s, v, a] = S(t); return { tau: K.tauVonS(s), v, a }; };
  return {
    t0: ts[0], t1: ts[ts.length - 1], L: K.L, anker,
    ort: t => K.punkt(lies(t).tau),
    richtung: t => norm(K.ableitung(lies(t).tau)),
    tempo: t => lies(t).v
  };
}

// ---------- Hauptfunktion ----------
export function bahnBauen(D) {
  const { ZEIT, FOV, HAEUSER, RAEUME, FLUG, RUECK, TOR, BUEHNE } = D;
  // --- Zeitplan ---
  const H = HAEUSER.map(h => ({ ...h }));
  let tt = 0;
  H.forEach((h, i) => {
    h.T0 = tt; h.ein = i === 0 ? ZEIT.totale : tt + h.flug; h.aus = h.ein + h.raum; tt = h.aus;
    h.kap = h.ein + h.raum * (h.kapitel ?? ZEIT.kapitelAnteil);
    h.einR = h.tor?.ein ?? TOR.eingangR; h.ausR = h.tor?.aus ?? TOR.hintenR;
    h.buehneR = RAEUME[h.raeume].ausflug === "hinten" ? h.einR + BUEHNE.versatzHinten : RAEUME[h.raeume].buehneR;
    h.buehneR += h.buehneDr || 0; h.theta = h.kurs * RAD; h.s = Math.round(Math.sin(h.theta)); h.c = Math.round(Math.cos(h.theta)); h.mir = h.ausgang === "links" ? 1 : -1;
  });
  const dauer = tt + ZEIT.rueckflug;
  // Hauskoordinaten [r, y, z] → Welt (Punkt) bzw. Richtung (ohne Verschiebung); r zur Ausgangsseite
  const welt = (h, p) => { const lx = h.mir * p[0], lz = p[2]; return [h.x + lx * h.c + lz * h.s, h.y + p[1], h.z - lx * h.s + lz * h.c]; };
  const weltDir = (h, p) => { const lx = h.mir * p[0], lz = p[2]; return [lx * h.c + lz * h.s, p[1], -lx * h.s + lz * h.c]; };
  const weltBox = (h, r0, r1, y0, y1, z0, z1) => {   // Quader im H-Rahmen → Weltquader [x0, y0, z0, x1, y1, z1] (Winkel sind Vielfache von 90)
    const a = welt(h, [r0, y0, z0]), b = welt(h, [r1, y1, z1]);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
  };

  // --- Hülle der Häuser: Boden bis Stadtboden, Wände aus Platten mit Öffnungen, Decke ---
  const W = 13, I = 12.5, HOCH = 12, tr = TOR.breite / 2, th = TOR.hoehe;
  H.forEach(h => {
    const R = [], k = (r0, r1, y0, y1, z0, z1) => R.push(weltBox(h, r0, r1, y0, y1, z0, z1)), e = h.einR, a = TOR.seiteZ, hr = h.ausR;
    k(-W, W, -h.y, 0, -W, W);                                      // Turm bis zum Stadtboden (Oberseite = Raumboden)
    k(-W, W, HOCH, HOCH + .5, -W, W);                              // Decke
    k(-W, e - tr, 0, HOCH, -W, -I); k(e + tr, W, 0, HOCH, -W, -I); k(e - tr, e + tr, th, HOCH, -W, -I);   // Vorderwand mit Eingang
    if (RAEUME[h.raeume].ausflug === "seite") { k(I, W, 0, HOCH, -I, a - tr); k(I, W, 0, HOCH, a + tr, I); k(I, W, th, HOCH, a - tr, a + tr); k(-W, W, 0, HOCH, I, W); }   // Seitenwand mit Ausflug, Rückwand voll
    else { k(I, W, 0, HOCH, -I, I); k(-W, hr - tr, 0, HOCH, I, W); k(hr + tr, W, 0, HOCH, I, W); k(hr - tr, hr + tr, th, HOCH, I, W); }   // Seitenwand voll, Rückwand mit Ausflug
    k(-W, -I, 0, HOCH, -I, I);                                     // gegenüberliegende Seitenwand
    h.huelle = R;
    h.fuss = weltBox(h, -W, W, 0, 1, -W, W);                       // Grundfläche (Stadt räumt darunter)
  });

  // --- Flieger: Anker aus den Räumen und den Flügen ---
  const wo = (h, u) => h.ein + u * h.raum;
  // Flug zwischen zwei Toren: Hermite-Kurve (Start E mit Richtung dE, Ziel N mit Richtung dN), Zwischenpunkte zu gleichen Zeitabständen, Weg dazu aus einem Tempoprofil
  // v(u) = a + (1 − a) sin(π u): langsamer an den Toren, schneller in der Mitte; G(u) = Weganteil bei Zeitanteil u
  const wegAnteil = (u, a) => (a * u + (1 - a) * (1 - Math.cos(Math.PI * u)) / Math.PI) / (a + 2 * (1 - a) / Math.PI);
  const flugAnker = (E, dE, N, dN, o, T0, dt, name) => {
    const ch = Math.hypot(N[0] - E[0], N[2] - E[2]), m1 = ch * (o.spannung ?? 1), m2 = ch * (o.spannung ?? 1), S = 80, xz = [], cum = [0];
    const herm = f => { const f2 = f * f, f3 = f2 * f, a = 2 * f3 - 3 * f2 + 1, b = f3 - 2 * f2 + f, c = -2 * f3 + 3 * f2, d = f3 - f2;
      return [a * E[0] + b * m1 * dE[0] + c * N[0] + d * m2 * dN[0], a * E[2] + b * m1 * dE[2] + c * N[2] + d * m2 * dN[2]]; };
    for (let j = 0; j <= S; j++) { xz.push(herm(j / S)); if (j) cum.push(cum[j - 1] + Math.hypot(xz[j][0] - xz[j - 1][0], xz[j][1] - xz[j - 1][1])); }
    const out = [];
    for (let k = 1; k <= o.punkte; k++) {
      const u = k / (o.punkte + 1), g = wegAnteil(u, o.tempoEnden) * cum[S];
      let j = 1; while (j < S && cum[j] < g) j++;
      const q = (g - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1), x = xz[j - 1][0] + (xz[j][0] - xz[j - 1][0]) * q, z = xz[j - 1][1] + (xz[j][1] - xz[j - 1][1]) * q, ga = g / cum[S];
      const dy = N[1] - E[1], fy = dy > 0 ? glattStufe(clamp01((ga - o.steigVerzug) / (1 - o.steigVerzug))) : ga;   // Steigen erst, wenn die Kamera aus dem Haus ist
      out.push({ t: T0 + u * dt, p: [x, E[1] + dy * fy + o.hochMitte * Math.sin(Math.PI * clamp01((ga - o.steigVerzug) / (1 - o.steigVerzug))), z], name: `${name} ${k}` });
    }
    return out;
  };
  const fl = [];   // { t, p, name }
  // Tor-Verschiebung der Häuser: Eingang und Ausflug (hinten) weichen von der Vorgabe ab, die Flieger-Punkte wandern mit (linear über u)
  const raumFlieger = (h) => RAEUME[h.raeume].flieger.map(([u, r, y, z]) => {
    const g = klemme(u, 0, 1), dr = (h.einR - TOR.eingangR) * (1 - g) + (RAEUME[h.raeume].ausflug === "hinten" ? (h.ausR - TOR.hintenR) * g : 0);
    return { t: wo(h, u), p: welt(h, [r + dr, y + (h.fliegerDy || 0) * Math.sin(Math.PI * klemme(u, 0, 1)), z]), name: `Haus ${h.nr} Raum u=${u}` };
  });
  const flugOpt = i => ({ ...FLUG.standard, ...(FLUG.nach[i] || {}) });
  const waagrecht = (a, b) => norm([b[0] - a[0], 0, b[2] - a[2]]);
  let vorP = null;
  H.forEach((h, i) => {
    const P = raumFlieger(h);
    if (i > 0) {   // Flug vom Ausflug des vorigen Hauses zum Eingang dieses Hauses; Richtungen an den Toren aus den Räumen
      const vor = H[i - 1];
      fl.push(...flugAnker(vorP[vorP.length - 1].p, waagrecht(vorP[vorP.length - 2].p, vorP[vorP.length - 1].p), P[0].p, waagrecht(P[0].p, P[1].p), flugOpt(i), vor.aus, h.ein - vor.aus, `Flug ${i}`));
    }
    fl.push(...P); vorP = P;
  });
  {   // Rückflug von Haus 9 zu Haus 0: endet vor dem Eingang von Haus 0
    const h9 = H[H.length - 1], h0 = H[0], E = fl[fl.length - 1].p, N = welt(h0, RUECK.ende), dt = ZEIT.rueckflug;
    fl.push(...flugAnker(E, waagrecht(vorP[vorP.length - 2].p, vorP[vorP.length - 1].p), N, norm(weltDir(h0, [0, 0, 1])), { ...FLUG.standard, ...RUECK.flug }, h9.aus, dt, "Rückflug"));
    fl.push({ t: h9.aus + dt, p: N, name: "Rückflug Ende" });
  }
  const F = bahnKurve(fl, false);

  // --- Kamera und Blick: feste Punkte (Haus) und relative Punkte (zum Flieger) ---
  const heading = t => { const d = F.richtung(t), hd = [d[0], 0, d[2]]; return laenge(hd) > 1e-3 ? norm(hd) : [0, 0, 1]; };
  const relK = (t, zur, hoch, seite) => { const p = F.ort(t), hd = heading(t), rt = [-hd[2], 0, hd[0]]; return add(add(sub(p, mul(hd, zur)), [0, hoch, 0]), mul(rt, seite)); };
  const relB = (t, vor, hoch) => { const p = F.ort(t), hd = heading(t); return add(add(p, mul(hd, vor)), [0, hoch, 0]); };
  const relK0 = (t, p) => { const f = F.ort(t), hd = heading(t), rt = [-hd[2], 0, hd[0]], d = sub(p, f); return [-dot(d, hd), d[1], dot(d, rt)]; };   // Umkehrung von relK
  const relB0 = (t, p) => { const f = F.ort(t), hd = heading(t), d = sub(p, f); return [dot(d, hd), d[1]]; };                                        // Umkehrung von relB
  const punkteRaum = (h, liste, art) => liste.map(q => {
    const t = wo(h, q[1]), n = `Haus ${h.nr} ${art} u=${q[1]}`, dy = art === "kamera" ? (h.kameraDy || 0) : 0;
    if (q[0] === "v") return { t, p: art === "kamera" ? relK(t, q[2], q[3] + dy, q[4]) : relB(t, q[2], q[3]), name: n };
    const r0 = q[0] === "e" ? h.einR : q[0] === "b" ? h.buehneR : q[0] === "x" ? h.ausR : 0;
    return { t, p: welt(h, [r0 + q[2], q[3] + dy, q[4]]), name: n };
  });
  // Raumkamera: feste Punkte der Ruhelage (Liste in film.js) und weiche Übergänge am Anfang (anflug: vom Verfolger zur Ruhelage) und am Ende (abloesung: von der Ruhelage zum Verfolger).
  // Beide Übergänge sind dichte Punkte im Abstand von UEBERGANG s: Mischung (Ruhelage, Verfolger) mit smootherstep, am Rand mit Steigung 0 gegenüber dem Verfolger.
  const UEBERGANG = .3, smoother = x => x * x * (3 - 2 * x);
  const raumKamera = (h, R, art) => {
    const liste = punkteRaum(h, art === "kamera" ? R.kamera : R.blick, art), ersterU = (art === "kamera" ? R.kamera : R.blick)[0][1], letzterU = (art === "kamera" ? R.kamera : R.blick).slice(-1)[0][1];
    const dy = art === "kamera" ? (h.kameraDy || 0) : 0, folge = (t, m) => art === "kamera" ? relK(t, m[0], m[1] + dy, m[2]) : relB(t, m[0], m[1]);
    const out = [], mischen = (a, b, f) => mitte(a, b, f);
    if (R.anflug && ersterU > 0) {
      const n = Math.max(2, Math.round(ersterU * h.raum / UEBERGANG)), m = R.anflug[art];
      for (let k = 0; k < n; k++) { const u = ersterU * k / n, t = wo(h, u); out.push({ t, p: mischen(folge(t, m), liste[0].p, smoother(k / n)), name: `Haus ${h.nr} ${art} Anflug ${k}` }); }
    }
    out.push(...liste);
    if (R.abloesung) {
      const n = Math.max(2, Math.round((1 - letzterU) * h.raum / UEBERGANG)), m = R.abloesung[art], rest = liste[liste.length - 1].p;
      for (let k = 1; k <= n; k++) { const u = letzterU + (1 - letzterU) * k / n, t = wo(h, u); out.push({ t, p: mischen(rest, folge(t, m), smoother(k / n)), name: `Haus ${h.nr} ${art} Abloesung ${k}` }); }
    }
    return out;
  };
  const ka = [], bl = [];
    const schluessel = (liste, links, rechts) => { const k = [[0, ...links], ...liste, [1, ...rechts]]; return u => { let i = 0; while (i < k.length - 2 && k[i + 1][0] <= u) i++; const f = glattStufe(klemme((u - k[i][0]) / (k[i + 1][0] - k[i][0]), 0, 1)); return k[i].slice(1).map((v, j) => v + (k[i + 1][j + 1] - v) * f); }; };
  H.forEach((h, i) => {
    if (i > 0) {   // Flug: Verfolger in dichten Abständen, Maße aus dem Ende des vorigen und dem Anfang dieses Raums, dazwischen die Schlüssel aus film.js
      const o = flugOpt(i), vor = H[i - 1], T0 = vor.aus, dt = h.ein - T0, Rv = RAEUME[vor.raeume], Rh = RAEUME[h.raeume];
      const kh = Rh.anflug.kamera, bh = Rh.anflug.blick;   // Anfang des nächsten Raums: Verfolger-Maße des Anflugs; Ende des vorigen: aus den Punkten zurückgerechnet
      const fk = schluessel(o.kamera, relK0(T0, ka[ka.length - 1].p), [kh[0], kh[1] + (h.kameraDy || 0), kh[2]]), fb = schluessel(o.blick, relB0(T0, bl[bl.length - 1].p), [bh[0], bh[1]]);
      const n = Math.max(2, Math.round(dt / o.kameraAbstand));
      for (let k = 1; k < n; k++) {
        const u = k / n, t = T0 + u * dt, c = fk(u), b = fb(u);
        ka.push({ t, p: relK(t, c[0], c[1], c[2] + (o.seite || 0) * Math.sin(Math.PI * u)), name: `Flug ${i} Kamera u=${u.toFixed(2)}` });
        bl.push({ t, p: relB(t, b[0], b[1]), name: `Flug ${i} Blick u=${u.toFixed(2)}` });
      }
    }
    const R = RAEUME[h.raeume];
    ka.push(...raumKamera(h, R, "kamera")); bl.push(...raumKamera(h, R, "blick"));
  });
  {   // Rückflug: Verfolger, ab RUECK.von gleitet die Kamera (und der Blick) weich in die Schlusstotale; am Ende Ruhe
    const h9 = H[H.length - 1], h0 = H[0], T0 = h9.aus, dt = ZEIT.rueckflug, n = Math.round(dt / UEBERGANG), ziel = { kamera: welt(h0, RUECK.kameraEnde), blick: welt(h0, RUECK.blickEnde) };
    for (let k = 1; k <= n; k++) {
      const u = k / n, t = T0 + u * dt, s = smoother(clamp01((u - RUECK.von) / (1 - RUECK.von)));
      ka.push({ t, p: mitte(relK(t, ...RUECK.folge.kamera), ziel.kamera, s), name: `Rück Kamera ${k}` });
      bl.push({ t, p: mitte(relB(t, ...RUECK.folge.blick), ziel.blick, s), name: `Rück Blick ${k}` });
    }
  }
  ka.sort((a, b) => a.t - b.t); bl.sort((a, b) => a.t - b.t);
  const C = bahnKurve(ka, true), L = bahnKurve(bl, true);

  // --- Bildwinkel: natürlicher Spline durch Werte an den Flugmitten und Kapitelmarken ---
  const fv = [{ t: 0, v: FOV.totale }];
  H.forEach((h, i) => { if (i > 0) fv.push({ t: (H[i - 1].aus + h.ein) / 2, v: FOV.flug }); fv.push({ t: h.kap, v: h.fov ?? FOV.raum }); });
  fv.push({ t: dauer - ZEIT.rueckflug / 2, v: FOV.flug }, { t: dauer, v: FOV.ende });
  const fovS = spline1(fv.map(a => a.t), fv.map(a => a.v), null, null);

  // --- Zustand ---
  const zustand = t => {
    t = klemme(t, 0, dauer);
    const p = F.ort(t), d = F.richtung(t), ta = Math.max(0, t - .12), tb = Math.min(dauer, t + .12);
    const da = F.richtung(ta), db = F.richtung(tb);
    let dpsi = Math.atan2(db[0], db[2]) - Math.atan2(da[0], da[2]); dpsi = Math.atan2(Math.sin(dpsi), Math.cos(dpsi));
    const rate = tb > ta ? dpsi / (tb - ta) : 0;
    return { t, flieger: { p, d, roll: klemme(-rate * .75, -.6, .6) }, kamera: C.ort(t), ziel: L.ort(t), fov: fovS(t)[0] };
  };
  const fliegerOrt = t => F.ort(klemme(t, 0, dauer)), fliegerTempo = t => F.tempo(klemme(t, 0, dauer));

  // --- Kapitel, Sichtbarkeit der Innenräume ---
  const kapitel = H.map(h => ({ nr: h.nr, name: h.szene, t: rund(h.kap, 4), ein: h.ein, aus: h.aus }));
  const sichtbar = (t, i) => { const h = H[i]; return (t >= h.T0 - 1 && t <= h.aus + 4) || (i === 0 && t >= dauer - ZEIT.rueckflug - 1); };

  // --- Proben des Weges (für die Stadt: Luftraum) ---
  const proben = (dt = .1) => { const o = []; for (let t = 0; t <= dauer + 1e-9; t += dt) o.push({ f: F.ort(t), k: C.ort(t) }); return o; };

  // --- Messung: Film in Schritten von 1/30 s ---
  const bildAbstand = 1 / 30;
  function mass() {
    const n = Math.round(dauer / bildAbstand), Cp = [], Lp = [], Fp = [], Zs = [];
    for (let k = 0; k <= n; k++) { const t = k * bildAbstand, z = zustand(t); Cp.push(z.kamera); Lp.push(z.ziel); Fp.push(z.flieger.p); Zs.push(z); }
    const dirs = Cp.map((c, k) => norm(sub(Lp[k], c)));
    const v = [], w = [], a = [], wa = [], beschl = [];
    for (let k = 0; k < n; k++) { v.push(laenge(sub(Cp[k + 1], Cp[k])) / bildAbstand); w.push(winkel(dirs[k], dirs[k + 1]) / bildAbstand); }
    for (let k = 0; k < n - 1; k++) {
      a.push(Math.abs(v[k + 1] - v[k]) / bildAbstand); wa.push(Math.abs(w[k + 1] - w[k]) / bildAbstand);
      beschl.push(laenge(add(sub(Cp[k + 2], mul(Cp[k + 1], 2)), Cp[k])) / bildAbstand ** 2);
    }
    const raeume = H.map(h => [h.ein, h.aus]), mitten = H.map(h => [h.kap - ZEIT.ruhig * h.raum, h.kap + ZEIT.ruhig * h.raum]);
    const imFenster = (t, F) => F.some(([a0, a1]) => t >= a0 && t <= a1);
    const gruppen = { gesamt: () => true, flug: t => !imFenster(t, raeume), raum: t => imFenster(t, raeume), raumMitte: t => imFenster(t, mitten) };
    const aus = {};
    const hoechst = (arr, versatz, ok) => { let b = { wert: 0, t: 0 }; arr.forEach((x, k) => { const t = (k + versatz) * bildAbstand; if (ok(t) && x > b.wert) b = { wert: x, t }; }); return { wert: rund(b.wert, 2), t: rund(b.t, 2) }; };
    for (const g in gruppen) aus[g] = {
      kameraTempo: hoechst(v, .5, gruppen[g]), kameraBeschleunigung: hoechst(beschl, 1, gruppen[g]), kameraTempoAenderung: hoechst(a, 1, gruppen[g]),
      blickDrehrate: hoechst(w, .5, gruppen[g]), blickDrehrateAenderung: hoechst(wa, 1, gruppen[g])
    };
    // Flieger im Bild (Bildseitenverhältnis 16:9): größter Abstand von der Bildmitte in Anteilen der halben Bildseite (1 = Rand), kleinste Höhe, hinter der Kamera
    const asp = 16 / 9; let ml = { wert: 0, t: 0 }, mh = { wert: 0, t: 0 }, tief = { wert: 9, t: 0 }, hinter = 0, imBildFlug = { wert: 9, t: 0 };
    Zs.forEach((z, k) => {
      const t = k * bildAbstand, f = norm(sub(z.ziel, z.kamera)), rt = norm(kreuz(f, [0, 1, 0])), up = kreuz(rt, f), q = sub(z.flieger.p, z.kamera), tf = Math.tan(z.fov * RAD / 2), tiefe = dot(q, f);
      if (tiefe <= .2) { hinter++; return; }
      const x = dot(q, rt) / tiefe / (tf * asp), y = dot(q, up) / tiefe / tf;
      if (Math.abs(x) > ml.wert) ml = { wert: Math.abs(x), t }; if (Math.abs(y) > mh.wert) mh = { wert: Math.abs(y), t };
      if (y < tief.wert) tief = { wert: y, t };
    });
    aus.fliegerBild = { maxX: { wert: rund(ml.wert, 2), t: rund(ml.t, 2) }, maxY: { wert: rund(mh.wert, 2), t: rund(mh.t, 2) }, minY: { wert: rund(tief.wert, 2), t: rund(tief.t, 2) }, hinterKamera: hinter };
    aus.fliegerTempo = { max: rund(Math.max(...Fp.slice(1).map((p, k) => laenge(sub(p, Fp[k])) / bildAbstand)), 2) };
    aus.schritt = bildAbstand;
    return aus;
  }

  return { dauer, haeuser: H, kapitel, zustand, fliegerOrt, fliegerTempo, sichtbar, proben, mass, welt, weltDir, weltBox, fl, ka, bl, F, C, L, raumEinheit: { W, I, HOCH } };
}
