// Die Modelle der Szene Werdegang, frei auf der Seite: Pop-up-Treppe mit fünf Stufen (Teleskop aus Hubplatten, Setzstufen und Wangen klappen aus der Lage unter der Platte hoch) und
// je Stufe ein Zeichen auf der Trittstufe: Pixelkachel mit Raster und Mauszeiger (Pixel Arrays), Steuerkreuz (Games), Laptop mit Website (Webprojekte), Tangram (Tangram, Andersen Webworks),
// zwei Browserfenster (Runden Group).
// Aus werdegang.js der Szene (entwurf-2026-11/seite/, Stand 10.11.2026) übernommen: Modellcode der Treppe und der Zeichen mit ihren Drucken und Abläufen, Gerüst und Bleistiftspur.
// Aus der Raumfassung (werdegang-raum.js, 12.11.2026) zurückgeholt (Erik, 20.11.2026: „Alte Details zurück“): das Teleskop Stufe für Stufe (jede Stufe hebt sich auf dem Weg zu ihrem Halt, ablauf.js
// WER_PLAN bau<k>, mit Gerüst und Bleistiftspur), das Raster der Schneidematte vor der ersten Stufe (Druck auf dem Boden, geht, wenn Stufe 1 steht), und je Stufe ein Druck auf der vorderen Wange:
// Ordnungszahl hauchdünn (Inter 100), daneben auf derselben Grundlinie der Stationsname sehr fett (Inter 800) mit dünnen Zeiträumen (Inter 300), Texte aus inhalt/werdegang.js; Zahl und Name
// drucken sich nacheinander im Ereignis des Halts (Zeiten der alten Szene). Lage und Maße der Drucke: lage.js WER.druck, WER.raster.
// Weggelassen: Bogen, Lettern „Werdegang“, der Satz des Halts auf der Stufe und die Seite „Womit ich arbeite“ (Texte stehen als HTML in der Seite), der Weg des Punktes (die Linie zeichnet seite.js).
// Geändert: die Treppe steht von der Seite gesehen und steigt nach rechts (Grundriss der Szene um 90° gedreht: dort lief sie nach hinten), schmaler und mit kurzer oberster Trittfläche
// (lage.js WER); die Zeichen bleiben stehen (die Kamera sieht die ganze Treppe: der Weg bis hierher), etwas größer; die Zeichen stehen in ihrem Halt auf (Zeit aus szT, lage.js WER.phase);
// helles Papier statt grauer Flächen; weicher Schatten. Keine roten Teile (Rot gehört auf der Seite nur Punkt und Linie).
import * as THREE from "three";
import { WER, lageWer } from "./lage.js";
import { WER_BZ } from "./ablauf.js";
import { STUFEN } from "./inhalt/werdegang.js";

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
// Tinte (#303033) mit Deckkraft a auf Papier (#f3f6fb) als feste Farbe (Tangram-Teile als eigene Flächen)
const mischTon = a => "#" + [[0x30, 0xf3], [0x30, 0xf6], [0x33, 0xfb]].map(([i, p]) => Math.round(p + (i - p) * a).toString(16).padStart(2, "0")).join("");

// ---------- Drucke der Zeichen (Canvas, oben = Oberkante des Teils; Bestand) ----------
const CURSOR = ["1000000000", "1100000000", "1110000000", "1111000000", "1111100000", "1111110000", "1111111000", "1111100000", "1101100000", "1000110000", "0000110000"];
function drawRaster(x, W, H) {
  const n = 12, c = W / n;
  x.strokeStyle = ink(.12); x.lineWidth = Math.max(1, W / 400);
  for (let i = 1; i < n; i++) { x.beginPath(); x.moveTo(i * c, 0); x.lineTo(i * c, H); x.stroke(); x.beginPath(); x.moveTo(0, i * c); x.lineTo(W, i * c); x.stroke(); }
}
function drawCursor(x, W, H) {
  const c = W / 12; x.fillStyle = ink(.82);
  CURSOR.forEach((row, r) => [...row].forEach((v, k) => { if (v === "1") x.fillRect((k + 3) * c + 1, (r + .5) * c + 1, c - 2, c - 2); }));
}
function drawPad(x, W, H) {
  const s = W / 1.25, Y = v => (.62 - v) * s;
  x.fillStyle = ink(.72);
  const cx = .3 * s, cy = Y(.42), a = .055 * s, b = .16 * s;
  x.fillRect(cx - b / 2, cy - a / 2, b, a); x.fillRect(cx - a / 2, cy - b / 2, a, b);
  x.strokeStyle = ink(.7); x.lineWidth = .016 * s;
  for (const [dx, dy] of [[0, -.07], [.07, 0], [0, .07], [-.07, 0]]) { x.beginPath(); x.arc(.95 * s + dx * s, Y(.42) + dy * s, .032 * s, 0, Math.PI * 2); x.stroke(); }
  x.fillStyle = ink(.4);
  rr(x, .5 * s, Y(.47), .09 * s, .03 * s, .015 * s); x.fill(); rr(x, .66 * s, Y(.47), .09 * s, .03 * s, .015 * s); x.fill();
}
function drawSite(x, X, Y, W, H) {
  x.fillStyle = "#ffffff"; x.fillRect(X, Y, W, H);
  const P = (u, v, w, h, a, r = 0) => { x.fillStyle = ink(a); rr(x, X + u * W, Y + v * H, w * W, h * H, r * Math.min(W, H)); x.fill(); };
  P(.06, .07, .16, .06, .8, .01); for (let i = 0; i < 3; i++) P(.6 + i * .12, .085, .08, .03, .35, .015);
  x.fillStyle = ink(.1); x.fillRect(X, Y + .19 * H, W, Math.max(1, .006 * H));
  P(.06, .28, .42, .07, .8, .01); P(.06, .38, .3, .07, .8, .01);
  for (let i = 0; i < 3; i++) P(.06, .52 + i * .06, [.4, .37, .26][i], .025, .3, .012);
  P(.06, .74, .14, .07, .65, .02);
  P(.56, .26, .38, .5, .08);
  x.strokeStyle = ink(.28); x.lineWidth = Math.max(1, .008 * W); x.beginPath();
  x.moveTo(X + .56 * W, Y + .76 * H); x.lineTo(X + .68 * W, Y + .5 * H); x.lineTo(X + .78 * W, Y + .64 * H); x.lineTo(X + .85 * W, Y + .56 * H); x.lineTo(X + .94 * W, Y + .76 * H); x.stroke();
}
// Laptop: Rahmen mit dunkler Anzeige (aus), darüber die Website (ein)
function drawScreenAus(x, W, H) { const bz = .045 * W; x.fillStyle = ink(.86); rr(x, 0, 0, W, H, bz * .6); x.fill(); x.fillStyle = ink(.95); x.fillRect(bz, bz, W - 2 * bz, H - 2.4 * bz); }
function drawScreenEin(x, W, H) { const bz = .045 * W; drawSite(x, bz, bz, W - 2 * bz, H - 2.4 * bz); }
function drawKeys(x, W, H) {
  x.fillStyle = ink(.16);
  const cols = 12, kw = W * .82 / cols, x0 = W * .09;
  for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) { rr(x, x0 + c * kw + kw * .1, H * (.1 + r * .1), kw * .8, H * .075, kw * .12); x.fill(); }
  rr(x, x0 + kw * 3, H * .5, kw * 6, H * .075, kw * .12); x.fill();
  x.strokeStyle = ink(.22); x.lineWidth = Math.max(1, W * .004); rr(x, W * .36, H * .66, W * .28, H * .26, W * .015); x.stroke();
}
const TANGRAM = [
  [[[0, 0], [4, 0], [2, 2]], .34], [[[0, 0], [2, 2], [0, 4]], .22], [[[4, 0], [4, 2], [3, 1]], .5],
  [[[3, 1], [4, 2], [3, 3], [2, 2]], .14], [[[2, 2], [3, 3], [1, 3]], .42], [[[0, 4], [1, 3], [3, 3], [2, 4]], .28], [[[2, 4], [4, 2], [4, 4]], .1]
];
// höchste Lage eines Tangram-Teils beim Einflug (Einheiten der Tafel ohne Maßstab, die Tafel ist .82 hoch): knapp über ihrer Oberkante, im Band über der Treppe (Reparaturrunde 3, S7)
const TANGRAM_OBEN = .98;
function drawWindow(x, W, H) {
  x.fillStyle = ink(.1); x.fillRect(0, 0, W, H * .16);
  x.fillStyle = ink(.45); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(W * (.06 + i * .055), H * .08, H * .025, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = "#ffffff"; rr(x, W * .28, H * .04, W * .56, H * .08, H * .04); x.fill();
  drawSite(x, 0, H * .16, W, H * .84);
  x.strokeStyle = ink(.35); x.lineWidth = Math.max(1, W * .006); x.strokeRect(0, 0, W, H);
}

// ---------- Drucke auf den Wangen (Raumfassung: Ordnungszahl hauchdünn, Name sehr fett, Zeiträume dünn; werdegang-raum.js istZeitraum) ----------
const istZeitraum = s => /^(\d{4}|seit )/.test(s);
const schrift = (wt, e) => `${wt} ${e}px Inter, system-ui, sans-serif`;
const messLw = document.createElement("canvas").getContext("2d");
// Leistung (25.11.2026): gleiche Messung nur einmal (Schrift setzen und messen kostete am Handy 128 ms im Bau der Szene); die Schrift ist vor dem Bau geladen (modelle: document.fonts.load)
const breiten = new Map();
const breite = (t, wt, e) => { const k = wt + "|" + e + "|" + t; let w = breiten.get(k); if (w === undefined) { messLw.font = schrift(wt, e); w = messLw.measureText(t).width; breiten.set(k, w); } return w; };
// Satz eines Stationsnamens in Einheiten: Zeilen aus Teilen („ · “), Zeiträume dünn; die Teile laufen in einer Zeile, solange sie in max passen, ein Zeitraum bleibt bei seinem Namen
function satzName(stufe, e, max) {
  const teile = stufe.split(" · ").map(t => ({ t, wt: istZeitraum(t) ? 300 : 800 })), sep = breite(" · ", 300, e), zeilen = [];
  for (const q of teile) {
    const w = breite(q.t, q.wt, e), z = zeilen[zeilen.length - 1];
    if (z && (z.w + sep + w <= max || q.wt === 300 && z.w + sep + w <= max * 1.15)) { z.teile.push(q); z.w += sep + w; } else zeilen.push({ teile: [q], w });
  }
  return { zeilen, w: Math.max(...zeilen.map(z => z.w)), sep };
}

export async function modelle(K, fmt) {
  const { F, R, PI, Q, EPS, sm, clamp } = K;
  F.edgeOwn(true);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // helles Papier wie die Raumfassung (vorher graue Wangen #d9dce1, Trittstufen #e3e6eb: ein Stapel grauer Kisten); die Drucke stehen in Tinte darauf
  const TREAD = c3("#eaedf2"), RISER = c3("#f6f8fe"), WANGE = c3("#eef1f6"), BLATT = c3("#f1f4f9");
  const CARD = "#f3f6fb", GREY = "#d4d7dc";
  const G = lageWer(fmt), { NS, H, D, W, SB } = G, ZB = -W / 2, ZF = W / 2;
  const { B0, S } = WER_BZ, p0 = k => B0 + (k - 1) * S;

  // ---------- Uhr der Ereignisse: Halt i läuft in szT von 10 · i bis 10 · i + 10 (ablauf.js WER), das Zeichen steht im Fenster WER.phase[name].ev auf; rückwärts läuft sie zurück ----------
  const evOf = name => {
    const i = WER.halte.findIndex(q => q.name === name), P = WER.phase[name].ev, t = K.szT === undefined ? -10 : K.szT;
    return clamp((t - 10 * i - 10 * P[0]) / (10 * (P[1] - P[0])), 0, 1);
  };
  const win = (e, a, d) => clamp((e - a) / d, 0, 1), es = (e, a, d) => sm(win(e, a, d));

  // ---------- Stufen (Bestand, Grundriss gedreht): Setzstufe k bei x = s(k), Wangen hinten (z ZB) und vorn (z ZF), Hubplatte mit der Trittstufe bis zum Ende SB ----------
  let par = R;
  const steps = [];
  for (let k = 1; k <= NS; k++) {
    const a = p0(k), x = G.s(k);
    F.part("stufe" + k, .005 + k * .006, .02);
    const riser = K.panel(par, [x, ZB], [x, ZF], [1, 0], a + .45 * S, .32 * S, Q, { nocut: 1, nofold: 1, over: .035, lv: par.lvl + 1 });
    K.rect(riser, 0, 0, W, H, RISER);
    const sw = { nocut: 1, nofold: 1, over: .035, lv: par.lvl + 1 };
    K.rect(K.panel(par, [SB, ZB], [x, ZB], [0, 1], a + .47 * S, .3 * S, Q, sw), 0, 0, SB - x, H, WANGE);
    const vorn = K.panel(par, [x, ZF], [SB, ZF], [0, -1], a + .47 * S, .3 * S, Q, sw); K.rect(vorn, 0, 0, SB - x, H, WANGE);
    const L = F.lift(par, H - 2 * EPS, a + .12 * S, .4 * S, { over: .03, lv: par.lvl + 2 });
    F.poly(L, [[x, ZB], [x, ZF], [SB, ZF], [SB, ZB]], k === NS ? BLATT : TREAD, .5);
    steps.push({ k, a, x, riser, vorn, L });
    par = L;
  }
  // Konstruktionsphase: Gerüst je Stufe kurz vor ihrem Heben, Bleistiftspur (auf den Setzstufen nur Eckmarken)
  // Polish P5 (23.11.2026, Plan C9: im Anlauf stand nur das Raster): das Gerüst der ganzen Treppe zeichnet sich schon im Aufbau (b bis B0 − ruhe, ablauf.js WER_PLAN aufbau), als Welle von links
  // nach rechts; jede Stufe hebt sich später in ihr Gerüst hinein, dessen Striche gehen, wenn sie steht (vorher zeichnete sich das Gerüst jeder Stufe erst kurz vor ihrem Heben).
  // Je Stufe ein eigenes Gerüst (gestaffelt): sonst würden Kanten verschiedener Stufen auf einer Geraden zu einer Linie, die erst mit der letzten Stufe geht (lief über die fertigen Stufen)
  const g0 = .012, g1 = B0 - WER_BZ.ruhe - .004, gw = (g1 - g0) * .45;
  steps.forEach((st, i) => F.geruest({ tags: ["stufe" + st.k], t0: g0 + (g1 - g0 - gw) * i / (NS - 1), t1: g0 + (g1 - g0 - gw) * i / (NS - 1) + gw, du: .012, a: .4 }));
  F.spur({ tags: steps.map(st => "stufe" + st.k), quiet: steps.map(st => st.riser), a: .3 });

  // ---------- Raster der Schneidematte vor der ersten Stufe (Raumfassung: die Treppe entsteht auf der Matte; im Aufbau ein, geht, während Stufe 1 sich hebt) ----------
  {
    const RA = WER.raster, x0 = -RA.rand, x1 = SB + RA.rand, z0 = ZB - RA.rand, z1 = ZF + RA.rand, w = x1 - x0, d = z1 - z0, PXR = 160;
    const pr = K.decal(Math.round(w * PXR), Math.round(d * PXR), (x, cw, ch) => {
      const c = RA.zelle * PXR, n = RA.n;
      for (let i = 0; i * c <= cw; i++) { x.strokeStyle = ink(i % n ? .07 : .14); x.lineWidth = i % n ? 1 : 1.6; x.beginPath(); x.moveTo(i * c, 0); x.lineTo(i * c, ch); x.stroke(); }
      for (let j = 0; j * c <= ch; j++) { x.strokeStyle = ink(j % n ? .07 : .14); x.lineWidth = j % n ? 1 : 1.6; x.beginPath(); x.moveTo(0, j * c); x.lineTo(cw, j * c); x.stroke(); }
      // weich zum Rand hin (keine Kante, kein Rahmen)
      x.globalCompositeOperation = "destination-in";
      const gx = x.createLinearGradient(0, 0, cw, 0); gx.addColorStop(0, "rgba(0,0,0,0)"); gx.addColorStop(.12, "#000"); gx.addColorStop(.88, "#000"); gx.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = gx; x.fillRect(0, 0, cw, ch);
      const gy = x.createLinearGradient(0, 0, 0, ch); gy.addColorStop(0, "rgba(0,0,0,0)"); gy.addColorStop(.25, "#000"); gy.addColorStop(.75, "#000"); gy.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = gy; x.fillRect(0, 0, cw, ch);
    }, w, d, 0);
    K.onFlat(R, pr, (x0 + x1) / 2, (z0 + z1) / 2, .003);
    pr.sched = b => sm(b / .05) * (1 - sm((b - B0) / S));
  }

  // ---------- Drucke auf den vorderen Wangen: Ordnungszahl und Stationsname mit Zeiträumen, je Stufe im Ereignis ihres Halts (Zahl zuerst, dann der Name) ----------
  if (document.fonts) { try { await Promise.all([100, 300, 800].map(wt => document.fonts.load(schrift(wt, 64)))); } catch (e) { /* Ersatzschrift */ } }
  const DR = WER.druck, PXD = DR.px;
  // Prüfung Breitbild 01.12.2026 (K3): die dünnen Zeiträume (Inter 300) standen in Tinte .78 und kamen im Bild bei 1280 × 720 auf rund 4,66 : 1, bei 1024 × 768 darunter (Erklärung zur
  // Barrierefreiheit: mindestens rund 4,7 : 1). Im Breitbild jetzt .9 wie die Namen (dünn bleiben sie durch das Gewicht), die Trennpunkte im selben Verhältnis dunkler; Handy unverändert
  const TON = fmt === "n" ? { zeit: .78, trenner: .5 } : { zeit: .9, trenner: .6 };
  for (const st of steps) {
    const name = "stufe" + st.k, T = STUFEN[st.k - 1], lb = SB - st.x, E = 100;                  // E: Messgröße in px je Einheit Schrift
    const zahl = String(st.k).padStart(2, "0"), zw = breite(zahl, 100, E) / E * DR.zahl, cap = .727 * DR.zahl;
    // Platz für den Namen: bis vor das Ende der Wange (oberste Stufe: kurz), höchstens DR.breit; passt ein Teil nicht, wird der Name kleiner
    const platz = lb - DR.rand - DR.ende - zw - DR.luft, max = Math.min(DR.breit, platz);
    let en = DR.name, sn = satzName(T.stufe, E, max / en * E);
    const teilMax = Math.max(...T.stufe.split(" · ").map(t => breite(t, istZeitraum(t) ? 300 : 800, E) / E));
    if (teilMax * en > max) { en = max / teilMax; sn = satzName(T.stufe, E, max / en * E); }
    // Prüfung Breitbild 01.12.2026 (M4): satzName lässt einen Zeitraum bis 15 % über max bei seinem Namen; auf Stufe 4 lief „Andersen Webworks · 2018 bis 2026“ dadurch über das Ende
    // der Wange (2,85 statt 2,73 Einheiten). Die gesetzte Zeile (samt Trennern) darf im Breitbild nie länger sein als der Platz auf der Wange; sonst wird der Name so weit kleiner (Umbruch bleibt;
    // Stufe 4 rund 4 % kleiner). Handy bewusst unverändert (Auftrag: Handy-Fassung bleibt; dort läuft dieselbe Zeile gleich weit über, offen für die Handy-Runde)
    // Handy (Prüfrunde Handy 01.12.2026, M8): derselbe Weg; dort endet die Zeile nicht an der Wange, sondern am rechten Rand des Bildausschnitts (der Zoom auf die Stufe, buehne3d.js
    // werdegang fokusBei, zeigt von der Wange rund ZEILE_HANDY Einheiten hinter dem Namensanfang): bei 320 und 390 Breite stand „Andersen Webworks · 2018 bis 20“, der Rest lag hinter dem Rand.
    const ZEILE_HANDY = 2.4, lim = fmt === "n" ? Math.min(platz, ZEILE_HANDY) : platz;
    // Handy (Feinschliff 01.12.2026): statt die ganze Zeile auf lim zu verkleinern (Stufe 4: „2018 bis 2026“ nur 7–8 px), erst am Handy-Rand umbrechen, dann nur so weit verkleinern wie nötig
    if (fmt === "n" && sn.w / E * en > lim) sn = satzName(T.stufe, E, lim / en * E);
    if (sn.w / E * en > lim) en = lim * E / sn.w;
    const lh = en * DR.zeile, bas = (H + cap) / 2;                                                 // Grundlinie der Zahl und der letzten Namenszeile (von oben)
    const wName = sn.w / E * en, wp = DR.rand + zw + DR.luft + wName + .1;
    const zd = K.decal(Math.round(wp * PXD), Math.round(H * PXD), (x, cw) => {
      const s = cw / wp; x.fillStyle = ink(.92); x.font = schrift(100, DR.zahl * s); x.textBaseline = "alphabetic"; x.fillText(zahl, DR.rand * s, bas * s);
    }, wp, H, 0);
    const nd = K.decal(Math.round(wp * PXD), Math.round(H * PXD), (x, cw) => {
      const s = cw / wp, e = en * s, x0 = (DR.rand + zw + DR.luft) * s; x.textBaseline = "alphabetic";
      sn.zeilen.forEach((z, i) => {
        let u = x0; const y = (bas - (sn.zeilen.length - 1 - i) * lh) * s;
        z.teile.forEach((q, j) => {
          if (j) { x.font = schrift(300, e); x.fillStyle = ink(TON.trenner); x.fillText(" · ", u, y); u += x.measureText(" · ").width; }
          x.font = schrift(q.wt, e); x.fillStyle = ink(q.wt === 300 ? TON.zeit : .9); x.fillText(q.t, u, y); u += x.measureText(q.t).width;
        });
      });
    }, wp, H, 0);
    for (const pr of [zd, nd]) K.onPanel(st.vorn, pr, wp / 2, H / 2, DR.seite || 1);
    zd.sched = () => es(evOf(name), ...DR.zeit.zahl); nd.sched = () => es(evOf(name), ...DR.zeit.name);
  }

  // ---------- Zeichen auf den Trittstufen (Bestand): eigene Papierteile, stehen im Ereignis ihres Halts auf ----------
  const PX = 600;
  const edge = g => new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .38, depthWrite: false }));
  const polyGeo = pts0 => {
    const ar = pts0.reduce((a, q, i) => { const r = pts0[(i + 1) % pts0.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), pts = ar < 0 ? pts0.slice().reverse() : pts0, p = []; for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) p.push(q[0], q[1], 0);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
  };
  const flaeche = (pts, col) => { const g = polyGeo(pts), m = new THREE.Mesh(g, K.paperMaterial(col)); m.add(edge(g)); return m; };
  const rechteck = (w, h, col, u0 = -w / 2) => flaeche([[u0, 0], [u0 + w, 0], [u0 + w, h], [u0, h]], col);
  // Halter an der Hubplatte: Lage (x, z) auf der Trittstufe; im Halter zeigt x nach rechts, y nach oben, z nach vorn (zur Kamera)
  const halter = (L, x, z, sc) => {
    const Gr = new THREE.Group(); K.add(Gr); F.attach(L, Gr, [x, z], [0, -1], 1, .004);
    const Sg = new THREE.Group(); Sg.rotation.x = PI / 2; Sg.scale.setScalar(sc); Gr.add(Sg); Gr.visible = false;
    return { G: Gr, S: Sg };
  };
  // Scharnier: Kinder stehen bei Winkel 0 senkrecht; −π/2 liegt das Teil flach nach hinten auf der Trittstufe
  const scharnier = (pa, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); pa.add(g); return g; };
  const druck = (pa, draw, w, h, u, v, z = .006) => { const pr = K.decal(Math.round(w * PX), Math.round(h * PX), draw, w, h, 2, .02); pa.add(pr.mesh); pr.mesh.position.set(u, v, z); return pr; };
  const auf = (g, e, a, d, ziel = -.08) => { g.rotation.x = -PI / 2 + (ziel + PI / 2) * es(e, a, d); };
  const ort = k => G.zeichen[k - 1];
  const zeichen = [
    // 7.1 Pixel Arrays: Kachel steht auf, Raster und Pixel-Mauszeiger drucken sich
    (L, k, name) => {
      const h = halter(L, ort(k).x, ort(k).z, ort(k).sc), hg = scharnier(h.S, 0, 0, 0);
      hg.add(rechteck(.8, .8, CARD));
      const r = druck(hg, drawRaster, .8, .8, 0, .4), c = druck(hg, drawCursor, .8, .8, 0, .4, .008);
      r.sched = () => es(evOf(name), .3, .3); c.sched = () => es(evOf(name), .5, .4);
      K.anim(() => { const e = evOf(name); h.G.visible = e > 0; auf(hg, e, 0, .4); });
    },
    // 7.2 Games: Steuerkreuz (Gamepad als Silhouette) faltet auf, Kreuz und Knöpfe drucken sich
    (L, k, name) => {
      const h = halter(L, ort(k).x, ort(k).z, ort(k).sc), hg = scharnier(h.S, 0, 0, 0), u = q => q.map(([a, b]) => [a - .625, b]);
      for (const sh of [[[.15, .62], [1.1, .62], [1.23, .45], [1.15, .22], [.89, .22], [.36, .22], [.1, .22], [.02, .45]], [[.1, .22], [.06, 0], [.24, 0], [.36, .22]], [[.89, .22], [1.01, 0], [1.19, 0], [1.15, .22]]]) hg.add(flaeche(u(sh), GREY));
      const p = druck(hg, drawPad, 1.25, .62, 0, .31);
      p.sched = () => es(evOf(name), .45, .4);
      K.anim(() => { const e = evOf(name); h.G.visible = e > 0; auf(hg, e, 0, .5); });
    },
    // 7.3 Webprojekte: Laptop, Deckel klappt auf, der Bildschirm schaltet die Website ein
    (L, k, name) => {
      const h = halter(L, ort(k).x, ort(k).z + .35, ort(k).sc), BD = .78;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, .06, BD), K.paperMaterial(GREY)); base.add(edge(base.geometry)); base.position.set(0, .03, -BD / 2); h.S.add(base);
      const keys = druck(h.S, drawKeys, 1.2, BD, 0, .0615, -BD / 2); keys.mesh.rotation.x = -PI / 2;
      const lid = scharnier(h.S, 0, .06, -BD);
      lid.add(rechteck(1.2, .76, GREY));
      const aus = druck(lid, drawScreenAus, 1.2, .76, 0, .38), ein = druck(lid, drawScreenEin, 1.2, .76, 0, .38, .008);
      // Runde 2 (22.11.2026, Befund „Laptop auf Stufe 3 steht kurz mit schwarzem Bildschirm“): die Website geht an, während der Deckel aufklappt (vorher erst ab .62, dazwischen lag die dunkle Anzeige lang da)
      keys.sched = () => es(evOf(name), .05, .2); aus.sched = () => es(evOf(name), .15, .15); ein.sched = () => es(evOf(name), .3, .22);
      K.anim(() => { const e = evOf(name); h.G.visible = e > 0; base.scale.y = Math.max(.02, es(e, 0, .15)); lid.rotation.x = PI / 2 - (PI / 2 + .3) * es(e, .1, .45); });
    },
    // 7.4 Tangram: Tafel steht auf, sieben Teile legen sich zu einem Quadrat zusammen
    (L, k, name) => {
      const h = halter(L, ort(k).x, ort(k).z, ort(k).sc), hg = scharnier(h.S, 0, 0, 0), s = .82 / 4;
      hg.add(rechteck(.82, .82, CARD));
      const teile = TANGRAM.map(([pts, a], i) => {
        const P = pts.map(([x, y]) => [(x - 2) * s, (4 - y) * s]), cx = P.reduce((q, p) => q + p[0], 0) / P.length, cy = P.reduce((q, p) => q + p[1], 0) / P.length;
        // Fuge: jedes Teil um 7 % zur eigenen Mitte geschrumpft (helle Fugen wie im Bestand)
        const m = flaeche(P.map(([x, y]) => [cx + (x - cx) * .93 - cx, cy + (y - cy) * .93 - cy]), mischTon(a + .08));
        const g = new THREE.Group(); g.add(m); hg.add(g);
        // Start: auseinandergelegt (nach außen und nach vorn), leicht gedreht
        // Reparaturrunde 3 (S7, 23.11.2026: zwei Dreiecke kamen von weit oben und standen über der Bildkante): kein Teil beginnt höher als TANGRAM_OBEN über dem Fuß der Tafel (ganz, in jeder
        // Drehung: Mitte + größter Abstand einer Ecke von ihr); was darüber läge, rückt um denselben Betrag zur Seite, so kommen die oberen Teile von links und rechts statt von oben
        const ang = Math.atan2(cy - .41, cx) || i, r0 = .55 + .12 * (i % 3), R = Math.max(...P.map(([x, y]) => Math.hypot(x - cx, y - cy)));
        let sx = cx + Math.cos(ang) * r0, sy = cy + Math.sin(ang) * r0 * .6 + .1;
        const ueber = Math.max(0, sy + R - TANGRAM_OBEN); sy -= ueber; sx += (cx < 0 ? -1 : 1) * ueber;
        return { g, cx, cy, sx, sy, rz: (i % 2 ? 1 : -1) * (.6 + .2 * i) };
      });
      K.anim(() => {
        const e = evOf(name); h.G.visible = e > 0; auf(hg, e, 0, .3);
        teile.forEach((T, i) => { const q = es(e, .25 + i * .06, .34); T.g.visible = q > 0; T.g.position.set(T.sx + (T.cx - T.sx) * q, T.sy + (T.cy - T.sy) * q, .004 + .12 * (1 - q)); T.g.rotation.z = T.rz * (1 - q); });
      });
    },
    // 7.5 Runden Group: zwei Browserfenster; das hintere steht auf, das vordere öffnet sich
    (L, k, name) => {
      const h = halter(L, ort(k).x, ort(k).z + .25, ort(k).sc);
      const hint = scharnier(h.S, .25, 0, -.7), vorn = scharnier(h.S, -.25, 0, 0);
      hint.add(rechteck(.9, .72, CARD)); const dh = druck(hint, drawWindow, .9, .72, 0, .36);
      const fen = new THREE.Group(); fen.position.set(0, .3, 0); vorn.add(fen);
      const kar = rechteck(.9, .6, CARD, -.45); kar.position.y = -.3; fen.add(kar); const dv = druck(fen, drawWindow, .9, .6, 0, 0);
      dh.sched = () => es(evOf(name), .2, .3); dv.sched = () => es(evOf(name), .45, .3);
      K.anim(() => {
        const e = evOf(name); h.G.visible = e > 0; auf(hint, e, 0, .4);
        const o = es(e, .35, .45); vorn.rotation.x = -.08; fen.visible = o > 0; fen.scale.set(.15 + .85 * o, .15 + .85 * o, 1);
      });
    }
  ];
  steps.forEach(st => zeichen[st.k - 1](st.L, st.k, "stufe" + st.k));

  // ---------- Schatten: weiches Oval unter der Treppe, sobald sie steht (die Seite ist der Boden) ----------
  K.schatten(0, SB, ZB, ZF, b => .55 * sm((b - B0) / S) + .45 * sm((b - B0 - S) / (WER_BZ.fertig - B0 - S)));
  return { G };
}
