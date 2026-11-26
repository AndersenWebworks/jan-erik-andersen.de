// Weiche Ecken der flachen Linie (26.11.2026, Erik: „das mit der Flugbahn so fixen wie du meintest“, die Linie soll organisch und weich wirken statt wie aus Geraden und abgerundeten Ecken).
// Vorher: achsparallele Geraden und Viertelkreise (quadratische Kurve mit der Ecke als Stützpunkt, Radius r). An jedem Übergang springt dort die Krümmung von 0 auf 1/r und wieder auf 0: das Auge liest
// eine runde Ecke, keinen Schwung. Jetzt: Übergangsbogen mit stetiger Krümmung. Die Geraden bleiben exakt achsparallel (Tron-Regel, keine Diagonalen, keine freien Splines über die Strecke), nur die
// Ecke ändert ihre Form: die Krümmung steigt von 0 an der Geraden weich (smoothstep) auf ihren Höchstwert und fällt ebenso weich wieder auf 0 (Profil: Anstieg über 40 % der Bogenlänge, 20 % Plateau,
// Abfall über 40 %; Gesamtdrehung genau 90 Grad). Die Kurve wird einmal aus ihrer Krümmung aufgebaut (Integration), auf die Setzstrecke T (Abstand Beginn und Ende des Bogens von der Ecke) skaliert
// und in TEILE kubische Bézierstücke zerlegt (Tangenten und Griffe aus dem Drehwinkel, Abweichung von der Kurve unter 2/10000 der Setzstrecke); die Stücke schließen mit Ort und Richtung und
// (bis auf diese Näherung) Krümmung aneinander an. Eine Ecke mit Setzstrecke T ist rund 1,69 · T lang (der Polygonzug über die Ecke 2 · T), ihr engster Krümmungsradius ist rund .62 · T.
// Platz: ein Bogen mit Setzstrecke T = ECKE.faktor · r (r = der bisherige Radius der Ecke, Vorgabe in lage.js LINIE.radius, HANDY.linie.radius, …) braucht von der Ecke aus T auf jeder der beiden Geraden,
// vorher r. Er wird wie vorher höchstens so groß, wie die Geraden hergeben (die halbe Gerade, an Anfang und Ende des Weges die ganze).
// Reine Rechnung ohne three.js und ohne DOM (gelesen von seite.js, buehne3d.js, flug3d.js).
export const ECKE = { faktor: 1.5, flach: .4, teile: 8 };

const ss = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const profil = u => { const q = ECKE.flach; return u < q ? ss(u / q) : u > 1 - q ? ss((1 - u) / q) : 1; };

// Einheitsecke: Bogenlänge u (0 … 1) → Drehwinkel th, Ort (X, Y) in Einheiten der Setzstrecke (Beginn des Bogens im Ursprung, erste Gerade entlang X, zweite entlang Y, Ende bei (1, 1))
const TAB = (() => {
  const N = 2000, th = new Float64Array(N + 1), X = new Float64Array(N + 1), Y = new Float64Array(N + 1);
  let I = 0; for (let i = 0; i < N; i++) I += profil((i + .5) / N) / N;
  const km = Math.PI / 2 / I;
  for (let i = 0; i < N; i++) {
    th[i + 1] = th[i] + km * profil((i + .5) / N) / N;
    const m = (th[i] + th[i + 1]) / 2;
    X[i + 1] = X[i] + Math.cos(m) / N; Y[i + 1] = Y[i] + Math.sin(m) / N;
  }
  const T0 = (X[N] + Y[N]) / 2;                                                       // Setzstrecke der Einheitsecke (X und Y enden gleich: Symmetrie)
  for (let i = 0; i <= N; i++) { X[i] /= T0; Y[i] /= T0; }
  return { N, th, X, Y, S: 1 / T0 };
})();

// Bézierstücke der Einheitsecke: je Stück Anfangs- und Endpunkt, Tangentenwinkel und die beiden Grifflängen. Die Griffe sind je Stück nach kleinsten Quadraten an die Kurve angepasst (Schneider: die Kurve
// wächst am Anfang und Ende kubisch aus der Geraden, mit Griffen von einem Drittel der Länge schwänge das erste Stück 4 % der Setzstrecke von ihr weg)
const STUECKE = (() => {
  const { N, th, X, Y, S } = TAB, n = ECKE.teile, out = [];
  const bern = t => { const u = 1 - t; return [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; };
  for (let j = 0; j < n; j++) {
    const a = Math.round(j / n * N), b = Math.round((j + 1) / n * N), p0 = [X[a], Y[a]], p3 = [X[b], Y[b]], t0 = [Math.cos(th[a]), Math.sin(th[a])], t3 = [Math.cos(th[b]), Math.sin(th[b])];
    const Q = [], tt = []; for (let i = a; i <= b; i++) { Q.push([X[i], Y[i]]); tt.push((i - a) / (b - a)); }
    let h0 = (b - a) / N * S / 3, h1 = h0;
    for (let it = 0; it < 6; it++) {
      let c11 = 0, c12 = 0, c22 = 0, x1 = 0, x2 = 0;
      for (let i = 0; i < Q.length; i++) {
        const [b0, b1, b2, b3] = bern(tt[i]), r = [Q[i][0] - (p0[0] * (b0 + b1) + p3[0] * (b2 + b3)), Q[i][1] - (p0[1] * (b0 + b1) + p3[1] * (b2 + b3))];
        c11 += b1 * b1; c22 += b2 * b2; c12 -= b1 * b2 * (t0[0] * t3[0] + t0[1] * t3[1]);
        x1 += b1 * (t0[0] * r[0] + t0[1] * r[1]); x2 -= b2 * (t3[0] * r[0] + t3[1] * r[1]);
      }
      const det = c11 * c22 - c12 * c12;
      if (Math.abs(det) > 1e-12) { const g0 = (x1 * c22 - x2 * c12) / det, g1 = (c11 * x2 - c12 * x1) / det; if (g0 > 0 && g1 > 0) { h0 = g0; h1 = g1; } }
      // Parameter nachführen (Newton auf den Abstand der Kurve zum Messpunkt)
      const c1 = [p0[0] + h0 * t0[0], p0[1] + h0 * t0[1]], c2 = [p3[0] - h1 * t3[0], p3[1] - h1 * t3[1]];
      for (let i = 1; i < Q.length - 1; i++) {
        const t = tt[i], u = 1 - t, B = [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * p3[k]);
        const d1 = [0, 1].map(k => 3 * (u * u * (c1[k] - p0[k]) + 2 * u * t * (c2[k] - c1[k]) + t * t * (p3[k] - c2[k])));
        const d2 = [0, 1].map(k => 6 * (u * (c2[k] - 2 * c1[k] + p0[k]) + t * (p3[k] - 2 * c2[k] + c1[k])));
        const e = [B[0] - Q[i][0], B[1] - Q[i][1]], num = e[0] * d1[0] + e[1] * d1[1], den = d1[0] * d1[0] + d1[1] * d1[1] + e[0] * d2[0] + e[1] * d2[1];
        if (Math.abs(den) > 1e-12) tt[i] = Math.min(1, Math.max(0, t - num / den));
      }
    }
    out.push({ p0, p3, t0: th[a], t1: th[b], h0, h1 });
  }
  return out;
})();
const griffe = q => [[q.p0[0] + q.h0 * Math.cos(q.t0), q.p0[1] + q.h0 * Math.sin(q.t0)], [q.p3[0] - q.h1 * Math.cos(q.t1), q.p3[1] - q.h1 * Math.sin(q.t1)]];
// Länge einer Ecke je Einheit der Setzstrecke (aus den Bézierstücken gemessen, nicht aus dem Integral: so stimmt sie mit dem gezeichneten Pfad überein)
ECKE.laenge = (() => {
  let L = 0;
  for (const q of STUECKE) {
    const [c1, c2] = griffe(q);
    let v = q.p0;
    for (let i = 1; i <= 24; i++) {
      const t = i / 24, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t, p = [a * q.p0[0] + b * c1[0] + c * c2[0] + d * q.p3[0], a * q.p0[1] + b * c1[1] + c * c2[1] + d * q.p3[1]];
      L += Math.hypot(p[0] - v[0], p[1] - v[1]); v = p;
    }
  }
  return L;
})();
// Setzstrecke eines Bogens zum Radius r der alten Viertelkreis-Ecke (Abstand des Beginns vom Eckpunkt)
export const eckSatz = r => ECKE.faktor * r;
// Ort der Einheitsecke bei Tangentenwinkel w (Bogenmaß, 0 … π/2): [X, Y] in Einheiten der Setzstrecke (X entlang der ersten, Y entlang der zweiten Geraden); Flug: Bogen am Schlusspunkt (flug3d.js)
export function eckePunkt(w) {
  const { N, th, X, Y } = TAB;
  if (w <= 0) return [0, 0];
  if (w >= th[N]) return [1, 1];
  let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (th[m] <= w) lo = m; else hi = m; }
  const f = (w - th[lo]) / Math.max(1e-12, th[hi] - th[lo]);
  return [X[lo] + (X[hi] - X[lo]) * f, Y[lo] + (Y[hi] - Y[lo]) * f];
}

const f2 = v => String(Math.round(v * 100) / 100);
// Bézierstücke der Ecke von e1 (Beginn des Bogens) in der Richtung d1 (Einheitsvektor) zur Richtung d2 (senkrecht dazu) mit der Setzstrecke T: "C…" bis zum Ende des Bogens e1 + T · (d1 + d2)
function eckePfad(e1, d1, d2, T) {
  let s = "";
  const P = (x, y) => `${f2(e1[0] + T * (d1[0] * x + d2[0] * y))},${f2(e1[1] + T * (d1[1] * x + d2[1] * y))}`;
  for (const q of STUECKE) {
    const [c1, c2] = griffe(q);
    s += `C${P(c1[0], c1[1])} ${P(c2[0], c2[1])} ${P(q.p3[0], q.p3[1])}`;
  }
  return s;
}

// Setzstrecke je Ecke eines Weges ab a durch die Ecken e (letzter Punkt = Ende, dort 0); r: ein Radius für alle Ecken oder je Ecke eine Liste (0 = scharfe Ecke, T-Stoß)
//  o.ganz: die erste und die letzte Ecke dürfen die ganze Gerade zu Anfang bzw. Ende des Weges nutzen (buehne3d.js), sonst teilt sich jede Ecke ihre Geraden zur Hälfte mit der Nachbarin (seite.js)
//  o.ohneEnde: ohne die letzte Gerade zum Endpunkt (der Pfad endet am Ende der letzten Ecke; der Endpunkt gibt nur die Richtung)
//  o.satz: r sind schon Setzstrecken (tron2d: sie sind dort an den Längen des Bildes gerechnet), nicht mehr begrenzt
export function eckSaetze(a, e, r, o = {}) {
  const T = []; let v = a;
  for (let i = 0; i < e.length; i++) {
    const c = e[i], n = e[i + 1];
    if (!n) { T.push(0); break; }
    const ri = Array.isArray(r) ? r[i] : r, d1 = Math.hypot(c[0] - v[0], c[1] - v[1]), d2 = Math.hypot(n[0] - c[0], n[1] - c[1]);
    T.push(!(ri > 0) || !(d1 > 1e-9) || !(d2 > 1e-9) ? 0 : o.satz ? ri : Math.min(eckSatz(ri), d1 / (o.ganz && i === 0 ? 1 : 2), d2 / (o.ganz && i === e.length - 2 ? 1 : 2)));
    v = c;
  }
  return T;
}
// Pfad (SVG, ohne das führende M) ab a durch die Ecken e mit weichen Ecken (r, o wie eckSaetze); ist der Winkel an einer Ecke kein rechter, bleibt dort die alte quadratische Ecke (Radius = Setzstrecke)
export function ecken(a, e, r, o = {}) {
  const T = eckSaetze(a, e, r, o); let s = "", v = a;
  for (let i = 0; i < e.length; i++) {
    const c = e[i], n = e[i + 1];
    if (!n) { if (!o.ohneEnde) s += `L${f2(c[0])},${f2(c[1])}`; break; }
    const t = T[i];
    if (!(t > 1e-6)) { s += `L${f2(c[0])},${f2(c[1])}`; v = c; continue; }
    const d1 = [(c[0] - v[0]), (c[1] - v[1])], d2 = [(n[0] - c[0]), (n[1] - c[1])], l1 = Math.hypot(...d1), l2 = Math.hypot(...d2);
    d1[0] /= l1; d1[1] /= l1; d2[0] /= l2; d2[1] /= l2;
    const e1 = [c[0] - d1[0] * t, c[1] - d1[1] * t], e2 = [c[0] + d2[0] * t, c[1] + d2[1] * t];
    s += `L${f2(e1[0])},${f2(e1[1])}`;
    s += Math.abs(d1[0] * d2[0] + d1[1] * d2[1]) < .01 ? eckePfad(e1, d1, d2, t) : `Q${f2(c[0])},${f2(c[1])} ${f2(e2[0])},${f2(e2[1])}`;
    v = c;
  }
  return s;
}
// Längen der ersten und der letzten Geraden eines Weges aus ecken() (a Anfang, e Ecken, r wie dort)
export function geraden(a, e, r, o = {}) {
  const n = e.length, T = eckSaetze(a, e, r, o), v = n > 1 ? e[n - 2] : a;
  return { erste: Math.hypot(e[0][0] - a[0], e[0][1] - a[1]) - T[0], letzte: Math.hypot(e[n - 1][0] - v[0], e[n - 1][1] - v[1]) - (n > 1 ? T[n - 2] : 0) };
}

// ---------- Anflug der Eröffnung: ein langer, ruhiger Bogen (26.11.2026, Erik: „organisch“, die Spur kam als fast gerade Diagonale und bog erst kurz vor dem Text in die Senkrechte) ----------
// Bahn im Bild vom Punkt A (Richtung hA, Bogenmaß: Winkel der Tangente unter der Waagerechten nach links, Bild mit y nach unten, Richtung (−cos, sin)) zur Landung L = A + (dx, dy), dort senkrecht nach unten
// mit Krümmung 0 (Naht zur flachen Schiene). Die Richtung der Tangente über der Bogenlänge u (0 … 1): phi(u) = hA + (90° − hA) · B(u) − D · W(u); B(u) = glatter Schritt (Potenz AN.p), W(u) = ein weicher Hügel
// (sin² über 1 − (1 − u)^AN.q), der die Spur zuerst ein Stück flacher macht, dann zurück. An beiden Enden ist die Krümmung 0 (Beginn: sie läuft aus der Krümmung 0 der Diagonale heraus, Ende: Naht), dazwischen
// wechselt sie einmal das Vorzeichen (leichte Welle) und wächst gleichmäßig zu einem breiten Höchstwert bei rund 75 % der Länge. Gelöst wird nur D (Bisektion: die Sehne der Kurve zeigt zu L), die Länge folgt
// aus dem Abstand. Gerade Stücke gibt es keine (die Krümmung ist nur an den Enden und beim Vorzeichenwechsel nahe 0). Engster Radius gemessen bei 1440 × 900: rund 265 px (vorher kubische Bézierkurve
// mit Griffen auf der Ecke, rund 84 px), bei 1280 × 720 rund 220 (vorher 48), bei 1920 × 1080 rund 305 (vorher 135).
// Rückgabe: { S (Länge), rmin, bei(u) → [x, y] relativ zu A } oder null, wenn es keine Lösung gibt (dann gilt der Rückfall des Aufrufers).
export const AN = { p: 3.5, q: 1.6, n: 2000 };
export function anflugKurve(hA, dx, dy) {
  const { p, q, n } = AN, sm = u => u * u * u * (10 - 15 * u + 6 * u * u);
  const phi = (u, D) => hA + (Math.PI / 2 - hA) * sm(Math.pow(u, p)) - D * Math.pow(Math.sin(Math.PI * (1 - Math.pow(1 - u, q))), 2);
  const lauf = (D, m, X, Y) => { let x = 0, y = 0; for (let i = 0; i < m; i++) { const a = phi((i + .5) / m, D); x -= Math.cos(a) / m; y += Math.sin(a) / m; if (X) { X[i + 1] = x; Y[i + 1] = y; } } return [x, y]; };
  const ziel = Math.atan2(dy, -dx), fehl = D => { const [x, y] = lauf(D, 600); return Math.atan2(y, -x) - ziel; };
  let lo = -.2, hi = 2.4;
  if (!(dx < 0 && dy > 0) || fehl(lo) * fehl(hi) > 0) return null;
  for (let i = 0; i < 48; i++) { const m = (lo + hi) / 2; if (fehl(m) * fehl(lo) > 0) lo = m; else hi = m; }
  const D = (lo + hi) / 2, X = new Float64Array(n + 1), Y = new Float64Array(n + 1), [ex, ey] = lauf(D, n, X, Y), S = Math.hypot(dx, dy) / Math.hypot(ex, ey);
  let km = 0; for (let i = 1; i < n; i++) km = Math.max(km, Math.abs(phi((i + .5) / n, D) - phi((i - .5) / n, D)) * n / S);
  return { S, D, rmin: 1 / Math.max(1e-9, km), bei(u) { const x = Math.min(1, Math.max(0, u)) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return [(X[i] + (X[i + 1] - X[i]) * f) * S, (Y[i] + (Y[i + 1] - Y[i]) * f) * S]; } };
}
