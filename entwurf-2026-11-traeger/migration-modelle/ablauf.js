// Zeitachse der Modelle: aus dem Scrollstand werden die Zeit der Haltepunkte (szT) und der Bauzustand (b) der Szene Migration.
// Reine Rechnung ohne three.js und ohne DOM; seite.js (Scroll) und szene.js (3D) lesen dieselben Zahlen.
//
// Die Szene Migration (entwurf-2026-11/seite/migration-raum-masse.js) kennt vier Halte: satz, alt, mit, neu. Ihre Bauzustände in Ruhe: satz .12, alt .30, mit .62, neu 1.
// Im Ereignis eines Halts läuft b gleichmäßig vom Wert des vorigen zu dem des Halts (e2b), dazwischen (Fahrt) steht b still.
// Die Bildschirme (schirme.js) rechnen ihre Abläufe aus K.szT und K.hz.stops (an = Beginn, ru = Ende des Ereignisses); die Einheit von szT ist hier beliebig, nur die Verhältnisse zählen.
// Der Scrollstand legt fest, wann welches Ereignis läuft (seite.js, EREIGNIS in lage.js).

export const BZ = { satz: .12, alt: .30, mit: .62, neu: 1 };
export const e2b = (halt, prev, e) => BZ[prev] + (BZ[halt] - BZ[prev]) * e;

// Haltepunkte in szT. satz: Aufbau der Bastelspur beim Anrücken der Bühne; alt, mit, neu: die drei Ereignisse (Röhrenmonitor, Transfer, Onlinekatalog).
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
    if (s.ru <= s.an) { continue; }
    if (t <= s.an) return prev;
    if (t < s.ru) return prev + (s.b - prev) * (t - s.an) / (s.ru - s.an);
    prev = s.b;
    b = s.b;
  }
  return b;
}

// Zeit aus dem Scrollstand: Stützstellen [scrollY, szT] aufsteigend, dazwischen linear, außerhalb gehalten
export function zeitVon(y, punkte) {
  const n = punkte.length;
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
