// Zeitachsen der beiden Bühnen: aus dem Scrollstand wird der Bauzustand b (und bei der Migration die Zeit der Haltepunkte szT). Reine Rechnung ohne three.js und ohne DOM.
// seite.js rechnet aus dem Scrollstand die Stützstellen (Lage der Halte im Dokument, lage.js), buehne3d.js zeichnet mit den Werten. Zurückscrollen spult alles zurück: nichts hängt an einer Uhr.
//
// Neue Website: b läuft beim Anrücken der Bühne von 0 auf 1 (Gerüst, Geräte klappen aus dem Papier auf, Bildschirmfotos blenden ein), danach steht das Bild; NW_BAU sind die Fenster je Gerät in b.
// Migration (wie entwurf-2026-11-traeger/migration-modelle/ablauf.js, Szene entwurf-2026-11/seite/migration-raum-masse.js): vier Halte satz, alt, mit, neu mit den Bauzuständen satz .12, alt .30,
// mit .62, neu 1. Im Ereignis eines Halts läuft b gleichmäßig vom Wert des vorigen zu dem des Halts (e2b), dazwischen steht b still. Die Bildschirme (schirme.js) rechnen ihre Abläufe aus szT.

// ---------- Neue Website ----------
// Gerät i (0 Monitor, 1 Laptop, 2 Handy): Gerüst (Haarlinien des fertigen Geräts), Aufbau (Flächen klappen auf), Foto (Bildschirm blendet ein); gestaffelt, alles steht bei b = .9
export const NW_BAU = {
  geruest: i => [.02 + .1 * i, .2 + .1 * i],
  geraet: i => [.12 + .1 * i, .52 + .1 * i],
  foto: i => [.5 + .1 * i, .66 + .1 * i],
  schatten: i => [.3 + .1 * i, .55 + .1 * i]
};

// ---------- Migration ----------
export const BZ = { satz: .12, alt: .30, mit: .62, neu: 1 };
export const e2b = (halt, prev, e) => BZ[prev] + (BZ[halt] - BZ[prev]) * e;
// Haltepunkte in szT (Einheit beliebig, nur die Verhältnisse zählen)
export const HZ = {
  T: 80,
  stops: [
    { name: "eingang", an: 0, ru: 0, b: 0 },
    { name: "satz", an: 0, ru: 10, b: BZ.satz },
    { name: "alt", an: 20, ru: 30, b: BZ.alt },
    { name: "mit", an: 40, ru: 50, b: BZ.mit },
    { name: "neu", an: 60, ru: 70, b: BZ.neu }
  ]
};
// Bauzustand zur Zeit t: vor dem Ereignis eines Halts der Wert des vorigen, im Ereignis linear, danach der Wert des Halts
export function bVon(t) {
  let b = 0, prev = 0;
  for (const s of HZ.stops) {
    if (s.ru <= s.an) continue;
    if (t <= s.an) return prev;
    if (t < s.ru) return prev + (s.b - prev) * (t - s.an) / (s.ru - s.an);
    prev = s.b; b = s.b;
  }
  return b;
}

// ---------- gemeinsam ----------
// Wert aus dem Scrollstand: Stützstellen [scrollY, Wert] aufsteigend, dazwischen linear, außerhalb gehalten
export function zeitVon(y, punkte) {
  const n = punkte.length;
  if (!n) return 0;
  if (y <= punkte[0][0]) return punkte[0][1];
  if (y >= punkte[n - 1][0]) return punkte[n - 1][1];
  for (let i = 1; i < n; i++) {
    if (y <= punkte[i][0]) {
      const [y0, t0] = punkte[i - 1], [y1, t1] = punkte[i];
      return y1 > y0 ? t0 + (t1 - t0) * (y - y0) / (y1 - y0) : t1;
    }
  }
  return punkte[n - 1][1];
}
// Stützstellen aufsteigend halten (gleiche Scrollstände um 1 px auseinander)
export function steigend(pts) { for (let i = 1; i < pts.length; i++) if (pts[i][0] <= pts[i - 1][0]) pts[i][0] = pts[i - 1][0] + 1; return pts; }
