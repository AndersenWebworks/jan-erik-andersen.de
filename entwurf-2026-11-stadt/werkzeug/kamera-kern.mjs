// Kern: aus Beats (Motivpunkte, Blickwinkel, Zeitfenster) und Bildformat die Kameraposen und Stützstellen rechnen.
// Kennt nur Zahlen: Koordinaten (rechts, hoch, voraus) in einem Rahmen, den die Anbindung vorgibt. Keine Seite, keine Dateien.
const R = Math.PI / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => mul(a, 1 / Math.hypot(...a));

// Bildausschnitt: Rahmen so stellen, dass alle Punkte im nutzbaren Fenster (Bild minus Ränder in px) liegen.
// fmt: { width, height, fov (senkrecht, Grad), rand: { o, u, l, r } }; az = Blick von rechts (Grad, 0 = von hinten), el = Blick von oben (Grad)
export function rahmen(punkte, fmt, { az = 0, el = 12, knapp = 1.05, minL = 4 } = {}) {
  const th = Math.tan(fmt.fov * R / 2), asp = fmt.width / fmt.height, W = fmt.rand;
  const wx0 = -1 + 2 * W.l / fmt.width, wx1 = 1 - 2 * W.r / fmt.width, wy0 = -1 + 2 * W.u / fmt.height, wy1 = 1 - 2 * W.o / fmt.height;
  const d = [Math.sin(az * R) * Math.cos(el * R), Math.sin(el * R), -Math.cos(az * R) * Math.cos(el * R)];      // von Ziel zur Kamera
  const f = mul(d, -1), r = norm(cross([0, 1, 0], f)), u = cross(f, r);
  let T = [0, 0, 0]; for (const p of punkte) T = add(T, mul(p, 1 / punkte.length));
  let L = 12;
  for (let it = 0; it < 40; it++) {
    const C = add(T, mul(d, L));
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of punkte) { const q = sub(p, C), z = dot(q, f); if (z < .3) { L *= 1.5; x0 = null; break; } const nx = dot(q, r) / (z * th * asp), ny = dot(q, u) / (z * th); x0 = Math.min(x0, nx); x1 = Math.max(x1, nx); y0 = Math.min(y0, ny); y1 = Math.max(y1, ny); }
    if (x0 === null) continue;
    // Mitte des Motivs auf die Mitte des Fensters schieben, dann Abstand so, dass die Ausdehnung gerade passt
    const sx = (x0 + x1) / 2 - (wx0 + wx1) / 2, sy = (y0 + y1) / 2 - (wy0 + wy1) / 2;
    T = add(add(T, mul(r, sx * L * th * asp)), mul(u, sy * L * th));
    const k = Math.max((x1 - x0) / (wx1 - wx0), (y1 - y0) / (wy1 - wy0)) * knapp;
    L = Math.max(minL, L * k);
    if (Math.abs(k - 1) < .003 && Math.abs(sx) < .003 && Math.abs(sy) < .003) break;
  }
  const C = add(T, mul(d, L));
  return { C, T, L, pxProEinheit: fmt.height / (2 * L * th) };
}

// Stützstellen aus Beats. beats: [{ name, punkte (Rahmenkoordinaten), u: [a, b], az, el, text (Höhe in Einheiten), behalten }]
// punktBei(u) → Position des Punktes im Rahmen; alt: bisherige Stützstellen (relativ zum Punkt) für Anlauf und Auslauf; fmt wie oben
// Weg des Punktes im Fenster (Einheiten), ab dem die Kamera als Kette im Raum hält, statt als Paar mit dem Punkt mitzufahren
const HALT_WEG = .15;
export function stuetzstellen(beats, fmt, punktBei, alt = [], { anlauf = .07, auslauf = .07 } = {}) {
  const keys = [], info = [];
  const a0 = Math.min(...beats.map(b => b.u[0])) - anlauf, a1 = Math.max(...beats.map(b => b.u[1])) + auslauf;
  const rd = x => +x.toFixed(2), ru = x => +x.toFixed(4);
  for (const k of alt) if (k.u < a0 || k.u > a1) keys.push({ ...k, c: k.c.slice(), t: k.t.slice() });
  for (const [bi, b] of beats.entries()) {
    if (b.behalten) { for (const k of alt) if (k.u >= b.u[0] - .02 && k.u <= b.u[1] + .02) keys.push({ ...k }); continue; }
    const um = (b.u[0] + b.u[1]) / 2, D = punktBei(um), pts = [...b.punkte];
    // Lage des Punktes über das Fenster (9 Proben): Weg messen; im Bild halten (ohne ohnePunkt) über das eigentliche Fenster (uKern: vor dem Ereignis-Vorlauf von kamera-bauen),
    // im Vorlauf steht die Kamera schon auf dem Ereignis und der Punkt läuft ins Bild (sonst wüchse der Ausschnitt mit seinem ganzen Weg, die Schrift würde klein)
    const us = Array.from({ length: 9 }, (_, k) => b.u[0] + (b.u[1] - b.u[0]) * k / 8), Ds = us.map(punktBei), weg = Math.max(...Ds.map(P => Math.hypot(...sub(P, D))));
    const uk = b.uKern || b.u, Dk = Array.from({ length: 9 }, (_, k) => punktBei(uk[0] + (uk[1] - uk[0]) * k / 8));
    if (!b.ohnePunkt) pts.push(...Dk);
    const fr = rahmen(pts, fmt, { az: b.az, el: b.el });
    const rel = P => { const c = sub(fr.C, P), t = sub(fr.T, P); return { c: [rd(c[0]), rd(c[1]), rd(-c[2])], t: [rd(t[0]), rd(t[1]), rd(t[2])] }; };
    const o = b.ohnePunkt ? { o: 1 } : {};   // o = 1 an beiden Stützstellen: der Punkt darf hier aus dem Bild laufen, der Text hat Vorrang
    // eigentliches Fenster wie bisher: ein Paar gleicher Stellung relativ zum Punkt (steht er, steht die Kamera; läuft er, fährt sie mit, wie in den Beats vorgesehen)
    const Dm = punktBei((uk[0] + uk[1]) / 2), uk0 = Math.max(b.u[0], uk[0]), uk1 = Math.min(b.u[1], uk[1]);
    const vorW = Math.hypot(...sub(punktBei(b.u[0]), punktBei(uk0))), nachW = Math.hypot(...sub(punktBei(b.u[1]), punktBei(uk1))), kernW = Math.max(...Dk.map(P => Math.hypot(...sub(P, Dm))));
    const vor = uk0 - b.u[0] >= 1e-3 && vorW > HALT_WEG, nach = b.u[1] - uk1 >= 1e-3 && nachW > HALT_WEG;
    // Lesestelle (halt): steht der Punkt im Fenster nicht still (hochkant rückt er an der Station noch nach), hält die Kamera im Raum, sonst wanderte das Motiv mit ihm aus dem Bild
    if (b.halt && kernW > HALT_WEG) {
      const n = Math.max(2, Math.min(24, Math.ceil((vorW + kernW * 2 + nachW) / .25) + 1));
      for (let k = 0; k <= n; k++) {
        const u = b.u[0] + (b.u[1] - b.u[0]) * k / n, P = punktBei(u), r = rel(P), aussen = u < uk0 - 1e-6 || u > uk1 + 1e-6;
        keys.push({ u: ru(u), c: r.c, t: r.t, l: 1, h: bi + 1, ...(aussen ? { o: 1 } : o) });
      }
      info.push({ weg: +weg.toFixed(2), name: b.name, C: fr.C.map(rd), T: fr.T.map(rd), L: +fr.L.toFixed(2), px: b.text ? +(b.text * fr.pxProEinheit).toFixed(1) : null, kameraHoehe: +fr.C[1].toFixed(2), punktSichtbar: true });
      continue;
    }
    const { c: C, t: T } = rel(Dm), h = vor || nach ? { h: bi + 1 } : {};
    // Vorlauf und Nachlauf (27.10.2026, Fokus): vor bzw. nach dem eigentlichen Fenster steht die Kamera im Raum dort, wo das Fenster beginnt bzw. endet, auch wenn der Punkt noch
    // läuft (die Stützstellen sind auf den Punkt bezogen, ohne Kette führe sie mit ihm mit und das Ereignis wanderte aus der Mitte). Kette gleicher Weltstellung, je Glied relativ
    // zum Punkt an seiner Stelle; h = Nummer des Beats an allen Stützstellen des Beats: die Schiene bindet Vor-, Haupt- und Nachlauf als ein Fenster.
    const kette = (ua, ub, ufix, wg, mitA, mitB) => {
      const P0 = punktBei(ufix), W = [[P0[0] + C[0], P0[1] + C[1], P0[2] - C[2]], [P0[0] + T[0], P0[1] + T[1], P0[2] + T[2]]], n = Math.max(2, Math.min(16, Math.ceil(wg / .25) + 1));
      for (let k = mitA ? 0 : 1; k <= (mitB ? n : n - 1); k++) {
        const u = ua + (ub - ua) * k / n, P = punktBei(u);
        keys.push({ u: ru(u), c: [rd(W[0][0] - P[0]), rd(W[0][1] - P[1]), rd(-(W[0][2] - P[2]))], t: [rd(W[1][0] - P[0]), rd(W[1][1] - P[1]), rd(W[1][2] - P[2])], l: 1, ...h, o: 1 });
      }
    };
    if (vor) kette(b.u[0], uk0, uk0, vorW, true, false);
    keys.push({ u: ru(vor ? uk0 : b.u[0]), c: C, t: T, l: 1, ...h, ...o }, { u: ru(nach ? uk1 : b.u[1]), c: C.slice(), t: T.slice(), l: 1, ...h, ...o });
    if (nach) kette(uk1, b.u[1], uk1, nachW, false, true);
    info.push({ weg: +weg.toFixed(2), name: b.name, C: fr.C.map(rd), T: fr.T.map(rd), L: +fr.L.toFixed(2), px: b.text ? +(b.text * fr.pxProEinheit).toFixed(1) : null, kameraHoehe: +fr.C[1].toFixed(2), punktSichtbar: true });
  }
  keys.sort((p, q) => p.u - q.u);
  // gleiche u vermeiden (die Kurve braucht streng steigende Stellen)
  for (let i = 1; i < keys.length; i++) if (keys[i].u <= keys[i - 1].u + 1e-4) keys[i].u = ru(keys[i - 1].u + 1e-3);
  return { keys, info };
}
