// Gemeinsame Rechnung der Beats für kamera-bauen.mjs (Bau) und fokus.mjs (Messlatte): Rahmen der Szene, Motive und Punkt je Format, Zeitfenster eines Beats.
// Nur Zahlen aus messen() (seite-anbindung.mjs), keine Seite, keine Dateien.

// ---- Rahmen: Szenenkoordinaten → Welt → (rechts, hoch, voraus) der Szene
export const rahmenVon = m => {
  const e = m.M, c = Math.cos(m.yaw), s = Math.sin(m.yaw);
  const welt = P => [e[0] * P[0] + e[4] * P[1] + e[8] * P[2] + e[12], e[1] * P[0] + e[5] * P[1] + e[9] * P[2] + e[13], e[2] * P[0] + e[6] * P[1] + e[10] * P[2] + e[14]];
  const rahW = W => [W[0] * c + W[2] * s, W[1], W[0] * s - W[2] * c];
  return { welt, lok: P => rahW(welt(P)), rahW };
};
export const ecken = b => { const o = []; for (const x of [b[0][0], b[1][0]]) for (const y of [b[0][1], b[1][1]]) for (const z of [b[0][2], b[1][2]]) o.push([x, y, z]); return o; };

// Motive eines Beats für ein Bildformat: Name, Liste oder { d: ..., n: ... }
export const zeigtIn = (b, m) => { const z = b.zeigt && !Array.isArray(b.zeigt) && typeof b.zeigt === "object" ? b.zeigt[m] : b.zeigt; return Array.isArray(z) ? z : [z]; };
// Punkt eines Beats für ein Bildformat: [x, z] oder { d: [x, z], n: [x, z] }
export const punktIn = (b, m) => Array.isArray(b.punkt) ? b.punkt : b.punkt[m];
// Wert je Bildformat: Zahl bzw. Liste oder { d: ..., n: ... }
export const proM = (v, m) => v && !Array.isArray(v) && typeof v === "object" ? v[m] : v;
// Motivtabelle eines Formats
export const motiveIn = (B, m) => B.motive.d ? B.motive[m] : B.motive;

// Zeitfenster eines Beats: u von Hand | Lesestelle (stop; ohne Haltefenster ±halb, nach = Verlängerung) | Bauzustand (bei: b, ± halb) | nächste Annäherung des Punktes an punkt.
// Danach (alle Arten außer u): ab: b setzt den Beginn auf den Bauzustand b, bis: b das Ende (Fenster über ein Ereignis legen, z. B. das Schreiben auf dem Tablett).
export function fensterVon(b, stops, dots, R, n, m, bAuf = []) {
  const u = proM(b.u, m), hw0 = proM(b.halb, m);
  if (u) return u;
  const uBei = bb => { const i = bAuf.findIndex(q => q.b >= bb); if (i < 1) throw new Error(`${n}: Bauzustand ${bb} wird nicht erreicht`); const p = bAuf[i - 1], q = bAuf[i]; return p.u + (q.u - p.u) * (bb - p.b) / Math.max(1e-9, q.b - p.b); };
  let w;
  if (b.stop !== undefined) {
    const s = stops[b.stop - 1]; if (!s) throw new Error(`${n}: Lesestelle ${b.stop} gibt es nicht (${stops.length})`);
    let a = s.u0, e = s.u1;
    if (e - a < .004) { const hw = hw0 || .015; a -= hw; e += hw; }   // Lesestelle ohne Haltefenster (Eröffnung: Schlüsselfahrt)
    // bisStop: eine Einstellung über mehrere Lesestellen (Werdegang: die frühen Stationen zusammen), das Fenster reicht bis zum Ende der Lesestelle bisStop
    if (b.bisStop !== undefined) { const s2 = stops[b.bisStop - 1]; if (!s2) throw new Error(`${n}: Lesestelle ${b.bisStop} gibt es nicht (${stops.length})`); e = Math.max(e, s2.u1); }
    w = [a, e + (proM(b.nach, m) || 0)];
  } else if (proM(b.bei, m) !== undefined) {
    const hw = hw0 || .013, uc = uBei(proM(b.bei, m)); w = [uc - hw, uc + hw];
  } else {
    const pp = punktIn(b, m), P = R.lok([pp[0], 0, pp[1]]); let best = 1e9, bu = .5;
    for (const d of dots) { if (d.u < 0 || d.u > 1) continue; const dd = Math.hypot(d.p[0] - P[0], d.p[2] - P[2]); if (dd < best) { best = dd; bu = d.u; } }
    const hw = hw0 || .035; w = [bu - hw, bu + hw];
  }
  const ab = proM(b.ab, m), bis = proM(b.bis, m);
  if (ab !== undefined) w[0] = uBei(ab);
  if (bis !== undefined) w[1] = uBei(bis);
  return w;
}
