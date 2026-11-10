// Szene 7 „werdegang“ (Werdegang), gebaut nach konzept/drehbuecher/7-werdegang.md und dem Muster der Eröffnung (SZENENBAU.md): Haltepunkte zuerst, Tron-Weg, Ereignisse bei Ankunft.
// Treppe aus dem Bogen, fünf Stufen (älteste unten), dazu die Trittfläche der obersten Stufe als sechster Halt. Halte (werkzeug/haltepunkte/werdegang.mjs):
//   eingang (Übernahme des Punktes aus Szene 6, Stellung der Schiene), stufe1 … stufe5 (7.1 bis 7.5), oben (7.6, „Womit ich arbeite“), ausgang (Übergabe an Szene 8, Schiene).
// Ablauf je Stufe k (Fahrt zu Halt k): die Platte hebt sich um eine Stufenhöhe, Setzstufe und Seitenwände klappen hoch (Bauzustand b, im ersten Teil der Fahrt: Rezept `aufbau`),
// danach klettert der Punkt an der linken Textkante die Setzstufe hinauf (`lauf`) und steht bei Ankunft oben links neben dem Text. Ereignis bei Ankunft (feste Sekunden, Uhr der Haltepunkte):
// Stationsname und Satz drucken sich auf die Setzstufe, das Zeichen der Station steht auf der Trittfläche auf (Pixelkachel, Steuerkreuz, Laptop, Tangram, Browserfenster).
// Die Zeichen sind eigene Papierteile (three.js-Gruppen an der Hubplatte), weil ihr Ereignis nach dem Heben der Stufe läuft und der Bauzustand im Ereignis steht (siehe Meldung, Kernbedarf).
// Texte: inhalt/werdegang.js (wörtlich aus dem Drehbuch). Bestand übernommen: Pop-up-Treppe (Teleskop aus Hubplatten, Setzstufen und Seitenwände als innere Lagen), Zeichen und ihre Drucke,
// Lettern „Werdegang“, Raster, Gerüst und Bleistiftspur. Entfallen (Drehbuch, Abschnitt 3): Stufe Gerwing, Urkunde (HTK), Sprechblasen (YOOtheme), Pflaster und Shop (Gerwing), alter Faden (def.lift).
import { tronWeg } from "./tron.js";
import { TITEL, STUFEN, UEBERSICHT } from "./inhalt/werdegang.js";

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
function drawWindow(x, W, H) {
  x.fillStyle = ink(.1); x.fillRect(0, 0, W, H * .16);
  x.fillStyle = ink(.45); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(W * (.06 + i * .055), H * .08, H * .025, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = "#ffffff"; rr(x, W * .28, H * .04, W * .56, H * .08, H * .04); x.fill();
  drawSite(x, 0, H * .16, W, H * .84);
  x.strokeStyle = ink(.35); x.lineWidth = Math.max(1, W * .006); x.strokeRect(0, 0, W, H);
}

const IMPRINT = { fill: "#edeff5", col: "#c9cbd1", line: 2.2 };

export default function (K) {
  const { F, R, V, Q, PI, EPS, THREE, sm, clamp, narrow: N } = K;
  F.edgeOwn(true);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const TREAD = c3("#e3e6eb"), RISER = c3("#f6f8fe"), WANGE = c3("#d9dce1");
  const CARD = "#f3f6fb", GREY = "#d4d7dc";

  // ---------- Maße (Szenenkoordinaten, vorn = +z) ----------
  // W Breite, H Stufenhöhe, D Auftritt. Breitbild: Text links auf der Setzstufe (bis vier Zeilen), Zeichen rechts auf der Trittstufe. Hochkant schmal und hoch (bis acht Zeilen
  // über die ganze Breite), das Zeichen steht mittig dahinter. Die Kamera sieht von schräg oben (Breitbild 24°, hochkant 30°): das Zeichen der Stufe darunter steht dann im Bild unter
  // der nächsten Setzstufe statt vor ihrem Text (Stufentiefe D, Zeichen höchstens 0,85 hoch). EXT: die oberste Trittfläche ist tiefer, dort liegt die Übersicht „Womit ich arbeite“.
  const NS = STUFEN.length, W = N ? 3.0 : 7.2, H = N ? 3.4 : 1.2, D = N ? 2.2 : 1.9, EXT = N ? 3.4 : 2.6, Z1 = 4;
  const X0 = -W / 2, X1 = W / 2, Zf = k => Z1 - (k - 1) * D, ZB = Zf(NS) - D - EXT;
  // Linie: Mittellinie c0 über bzw. vor der Fläche (der Schlauch .03 liegt auf). xt: Kletterspur an der linken Textkante, XL: linke Kante der Schrift, TR: rechte Grenze der Schrift (Breitbild: vor dem Zeichen)
  const c0 = N ? .04 : .035, xt = X0 + (N ? .13 : .18), XL = xt + (N ? .11 : .16), TR = N ? X1 - .05 : X1 - 1.9;
  // Bauzustand: Raster und Bastellinien bis b .06 (Halt eingang), Lettern .05 bis .09, Stufe k im Fenster [p0(k), p0(k) + S] (Ruhe nach Stufe k: p0(k) + S, Rezept b)
  const B0 = .1, S = .17, p0 = k => B0 + (k - 1) * S;

  // ---------- Uhr der Ereignisse (Haltepunkte, kern.js K.hz und K.szT): 0 vor der Ankunft, 0 … 1 im Ereignis, 1 danach; rückwärts gespult läuft sie zurück ----------
  const evOf = name => {
    const hz = K.hz; if (!hz) return 0;
    const S0 = hz.stops.find(q => q.name === name); if (!S0) return 0;
    const t = K.szT; return t >= S0.ru ? 1 : t <= S0.an ? 0 : (t - S0.an) / Math.max(1e-6, S0.ru - S0.an);
  };
  // Fortschritt der Fahrt zu einem Halt (0 vor der Abfahrt vom vorigen Halt, 1 bei Ankunft)
  const fahrtOf = name => {
    const hz = K.hz; if (!hz) return 0;
    const j = hz.stops.findIndex(q => q.name === name); if (j < 1) return 0;
    const a = hz.stops[j - 1].ru, b = hz.stops[j].an, t = K.szT; return t >= b ? 1 : t <= a ? 0 : (t - a) / Math.max(1e-6, b - a);
  };
  const win = (e, a, d) => clamp((e - a) / d, 0, 1), es = (e, a, d) => sm(win(e, a, d));
  const warn = t => console.warn("[inhalt] werdegang: " + t);

  // ---------- Lettern „Werdegang“: liegen im Bogen vor der ersten Stufe und stehen in der Fahrt zu 7.1 auf (Bauzustand b .05 bis .09) ----------
  // Lage: mittig vor der ersten Setzstufe, so weit davor (G), dass sie bei der Neigung der Kamera unter der Setzstufe ins Bild kommen und ihren Text nicht verdecken
  const HE = N ? .36 : .5, HZ = Z1 + (N ? 1.0 : 1.3), HW = K.measure([TITEL], { font: "marke" }).tw * HE;
  K.sheet(X0 - 3.4, Math.max(X1, HW / 2) + 2.2, ZB - 2.6, HZ + 2.4);
  F.part("titel", .02, .02);
  const head = K.word([TITEL], HE, -HW / 2, HZ, .05, .04, { font: "marke", foot: 1, clock: "b", imprint: { ...IMPRINT, closeB: .02 } });

  // ---------- Stufen (Bestand: Teleskop, Platte hebt sich, Setzstufe und Seitenwände klappen aus der Lage unter der Platte hoch) ----------
  let par = R;
  const steps = [];
  for (let k = 1; k <= NS; k++) {
    const a = p0(k), z = Zf(k);
    F.part("stufe" + k, .005 + k * .006, .02);
    const riser = K.panel(par, [X0, z], [X1, z], [0, -1], a + .45 * S, .32 * S, Q, { nocut: 1, nofold: 1, over: .035, lv: par.lvl + 1 });
    K.rect(riser, 0, 0, W, H, RISER);
    const sw = { nocut: 1, nofold: 1, over: .035, lv: par.lvl + 1 };
    K.rect(K.panel(par, [X0, ZB], [X0, z], [1, 0], a + .47 * S, .3 * S, Q, sw), 0, 0, z - ZB, H, WANGE);
    K.rect(K.panel(par, [X1, z], [X1, ZB], [-1, 0], a + .47 * S, .3 * S, Q, sw), 0, 0, z - ZB, H, WANGE);
    const L = F.lift(par, H - 2 * EPS, a + .12 * S, .4 * S, { over: .03, lv: par.lvl + 2 });
    F.poly(L, [[X0, z], [X1, z], [X1, ZB], [X0, ZB]], TREAD, .5);
    steps.push({ k, a, z, riser, L });
    par = L;
  }
  // Konstruktionsphase: Gerüst je Stufe in der Fahrt kurz vor ihrem Heben, Bleistiftspur (auf den Setzstufen nur Eckmarken)
  steps.forEach(st => F.geruest({ tags: ["stufe" + st.k], t0: st.a + .004, t1: st.a + .12 * S, du: .02, a: .5 }));
  F.spur({ tags: steps.map(st => "stufe" + st.k), quiet: steps.map(st => st.riser), a: .3 });

  // ---------- Text auf den Setzstufen: Stationsname (Marke), darunter der Satz des Halts (Grotesk); druckt sich im Ereignis des Halts ----------
  const ET = N ? .19 : .13, ES = N ? .17 : .19, GAP = N ? .06 : .06;
  steps.forEach(st => {
    const T = STUFEN[st.k - 1], name = "stufe" + st.k;
    const lab = K.print(N && T.stufeN ? T.stufeN : [T.stufe], ES, 2, { font: "marke", lh: 1.18 });
    const sat = K.print(T[N ? "n" : "d"], ET, 2, { lh: 1.3 });
    // Höhe des Blocks ohne die leeren Ränder der Drucke (padY oben und unten)
    const hoch = pr => pr.h - 2 * pr.t.padY * pr.e, hb = hoch(lab) + GAP + hoch(sat);
    if (hb > H - .16) warn(`Text der Stufe ${st.k} ist ${hb.toFixed(2)} hoch, die Setzstufe ${H}`);
    for (const pr of [lab, sat]) { const w = Math.max(...pr.t.rows) * pr.e; if (XL + w > TR + 1e-3) warn(`Zeile auf Stufe ${st.k} zu breit (${w.toFixed(2)} statt höchstens ${(TR - XL).toFixed(2)}): „${pr.t.lines[pr.t.rows.indexOf(Math.max(...pr.t.rows))]}“`); }
    // Block senkrecht mittig auf der Setzstufe (v von der Unterkante nach oben), Name oben, Satz darunter
    let v = (H + hb) / 2;
    const put = pr => { K.onPanel(st.riser, pr, XL - X0 + pr.w / 2 - pr.t.padX * pr.e, v + pr.t.padY * pr.e - pr.h / 2, 1); v -= hoch(pr) + GAP; };
    put(lab); put(sat);
    // ein Satz auf einmal (Handy zuerst; im Breitbild läge er sonst angeschnitten am unteren Bildrand): der Text einer Stufe blendet aus, sobald die Fahrt zum nächsten Halt beginnt, rückwärts wieder ein
    const nach = st.k < NS ? "stufe" + (st.k + 1) : "oben", weg = () => 1 - es(fahrtOf(nach), 0, .25);
    lab.sched = () => es(evOf(name), .02, .3) * weg();
    sat.sched = () => es(evOf(name), .2, .4) * weg();
  });

  // ---------- Zeichen auf den Trittstufen: eigene Papierteile, stehen im Ereignis ihres Halts auf ----------
  const PX = 600;                                                        // Pixel je Einheit der Drucke
  const edge = g => new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .38, depthWrite: false }));
  // flache Fläche aus einem konvexen Umriss (u nach rechts, v nach oben), Vorderseite +z
  const polyGeo = pts0 => {
    const ar = pts0.reduce((a, q, i) => { const r = pts0[(i + 1) % pts0.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), pts = ar < 0 ? pts0.slice().reverse() : pts0, p = []; for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) p.push(q[0], q[1], 0);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
  };
  const flaeche = (pts, col) => { const g = polyGeo(pts), m = new THREE.Mesh(g, K.paperMaterial(col)); m.add(edge(g)); return m; };
  const rechteck = (w, h, col, u0 = -w / 2) => flaeche([[u0, 0], [u0 + w, 0], [u0 + w, h], [u0, h]], col);
  // Halter an der Hubplatte: Lage (x, zh) auf der Trittstufe; im Halter zeigt x nach rechts, y nach oben, z nach vorn (zur Kamera)
  const halter = (L, x, zh, sc) => {
    const G = new THREE.Group(); K.add(G); F.attach(L, G, [x, zh], [0, -1], 1, .004);
    const Sg = new THREE.Group(); Sg.rotation.x = PI / 2; Sg.scale.setScalar(sc); G.add(Sg); G.visible = false;
    return { G, S: Sg };
  };
  // Scharnier: Kinder stehen bei Winkel 0 senkrecht; −π/2 liegt das Teil flach nach hinten auf der Trittstufe, +π/2 nach vorn (zugeklappter Deckel)
  const scharnier = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); return g; };
  // Druck auf ein Teil: Mitte (u, v), wenig vor der Fläche; Deckkraft über pr.sched (Uhr des Ereignisses)
  const druck = (par, draw, w, h, u, v, z = .006) => { const pr = K.decal(Math.round(w * PX), Math.round(h * PX), draw, w, h, 2, .02); par.add(pr.mesh); pr.mesh.position.set(u, v, z); return pr; };
  const auf = (g, e, a, d, ziel = -.08) => { g.rotation.x = -PI / 2 + (ziel + PI / 2) * es(e, a, d); };
  const EX = N ? 0 : X1 - 1.1, SC = N ? .85 : 1, zh = k => Zf(k) - .3;
  const zeichen = [
    // 7.1 Pixel Arrays: Kachel steht auf, Raster und Pixel-Mauszeiger drucken sich
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC), hg = scharnier(h.S, 0, 0, 0);
      hg.add(rechteck(.8, .8, CARD));
      const r = druck(hg, drawRaster, .8, .8, 0, .4), c = druck(hg, drawCursor, .8, .8, 0, .4, .008);
      r.sched = () => es(evOf(name), .3, .3); c.sched = () => es(evOf(name), .5, .4);
      K.anim(() => { const e = evOf(name); h.G.visible = e > 0; auf(hg, e, 0, .4); });
    },
    // 7.2 Games: Steuerkreuz (Gamepad als Silhouette) faltet auf, Kreuz und Knöpfe drucken sich
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC), hg = scharnier(h.S, 0, 0, 0), u = q => q.map(([a, b]) => [a - .625, b]);
      for (const sh of [[[.15, .62], [1.1, .62], [1.23, .45], [1.15, .22], [.89, .22], [.36, .22], [.1, .22], [.02, .45]], [[.1, .22], [.06, 0], [.24, 0], [.36, .22]], [[.89, .22], [1.01, 0], [1.19, 0], [1.15, .22]]]) hg.add(flaeche(u(sh), GREY));
      const p = druck(hg, drawPad, 1.25, .62, 0, .31);
      p.sched = () => es(evOf(name), .45, .4);
      K.anim(() => { const e = evOf(name); h.G.visible = e > 0; auf(hg, e, 0, .5); });
    },
    // 7.3 Webprojekte: Laptop, Deckel klappt auf, der Bildschirm schaltet die Website ein
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC), BD = .78;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, .06, BD), K.paperMaterial(GREY)); base.add(edge(base.geometry)); base.position.set(0, .03, -BD / 2); h.S.add(base);
      const keys = druck(h.S, drawKeys, 1.2, BD, 0, .0615, -BD / 2); keys.mesh.rotation.x = -PI / 2;
      const lid = scharnier(h.S, 0, .06, -BD);
      lid.add(rechteck(1.2, .76, GREY));
      const aus = druck(lid, drawScreenAus, 1.2, .76, 0, .38), ein = druck(lid, drawScreenEin, 1.2, .76, 0, .38, .008);
      keys.sched = () => es(evOf(name), .05, .2); aus.sched = () => es(evOf(name), .15, .15); ein.sched = () => es(evOf(name), .62, .3);
      K.anim(() => { const e = evOf(name); h.G.visible = e > 0; base.scale.y = Math.max(.02, es(e, 0, .15)); lid.rotation.x = PI / 2 - (PI / 2 + .3) * es(e, .1, .45); });
    },
    // 7.4 Tangram: Tafel steht auf, sieben Teile legen sich zu einem Quadrat zusammen
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC), hg = scharnier(h.S, 0, 0, 0), s = .82 / 4;
      hg.add(rechteck(.82, .82, CARD));
      const teile = TANGRAM.map(([pts, a], i) => {
        const P = pts.map(([x, y]) => [(x - 2) * s, (4 - y) * s]), cx = P.reduce((q, p) => q + p[0], 0) / P.length, cy = P.reduce((q, p) => q + p[1], 0) / P.length;
        // Fuge: jedes Teil um 4 % zur eigenen Mitte geschrumpft (weiße Fugen wie im Bestand)
        const m = flaeche(P.map(([x, y]) => [cx + (x - cx) * .93 - cx, cy + (y - cy) * .93 - cy]), mischTon(a + .08));
        const g = new THREE.Group(); g.add(m); hg.add(g);
        // Start: auseinandergelegt (nach außen und nach vorn), leicht gedreht
        const ang = Math.atan2(cy - .41, cx) || i, r0 = .55 + .12 * (i % 3);
        return { g, cx, cy, sx: cx + Math.cos(ang) * r0, sy: cy + Math.sin(ang) * r0 * .6 + .1, rz: (i % 2 ? 1 : -1) * (.6 + .2 * i) };
      });
      K.anim(() => {
        const e = evOf(name); h.G.visible = e > 0; auf(hg, e, 0, .3);
        teile.forEach((T, i) => { const q = es(e, .25 + i * .06, .34); T.g.visible = q > 0; T.g.position.set(T.sx + (T.cx - T.sx) * q, T.sy + (T.cy - T.sy) * q, .004 + .12 * (1 - q)); T.g.rotation.z = T.rz * (1 - q); });
      });
    },
    // 7.5 Runden Group: zwei Browserfenster; das hintere steht auf, das vordere öffnet sich
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC);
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

  // ---------- Übersicht „Womit ich arbeite“ (Halt 7.6): Druck auf der Trittfläche der obersten Stufe, von hinten nach vorn zu lesen, druckt sich Zeile für Zeile ----------
  // Überschrift in der Marke, je Gruppe der Name klein, gesperrt (wie die Setzstufen des Bestands) direkt über seinen Einträgen; eine gemeinsame linke Kante rechts neben der Linie.
  const TOP = steps[NS - 1].L, OX = XL + (N ? .04 : .2), OR = N ? X1 - .05 : X1 - .3, T0 = ZB + .16;
  const EH = N ? .24 : .27, EN = N ? .095 : .1, EE = N ? .14 : .13, HG = N ? .3 : .3, GG = N ? .16 : .16;
  const onTop = (pr, x, z) => K.onFlat(TOP, pr, x + pr.w / 2 - pr.t.padX * pr.e, z + pr.h / 2);
  const zeilen = [];
  const ph = K.print([UEBERSICHT.titel], EH, 2, { font: "marke" }); onTop(ph, OX, T0); zeilen.push(ph);
  let cur = T0 + ph.h + HG;
  for (const g of UEBERSICHT.gruppen) {
    const nm = K.print([g.name.toUpperCase()], EN, 2, { track: .12, col: "#2b2b2e" }), en = K.print((N && g.n) || [g.eintrag], EE, 2, { lh: 1.25 });
    onTop(nm, OX, cur); onTop(en, OX, cur + nm.h - .01); zeilen.push(nm, en);
    for (const pr of [nm, en]) { const w = Math.max(...pr.t.rows) * pr.e; if (OX + w > OR + 1e-3) warn(`Übersicht: Zeile zu breit (${w.toFixed(2)} statt höchstens ${(OR - OX).toFixed(2)})`); }
    cur += nm.h + en.h - .01 + GG;
  }
  if (cur > Zf(NS) - 1.15) warn(`Übersicht reicht bis z ${cur.toFixed(2)}, das Zeichen der obersten Stufe steht ab ${(Zf(NS) - 1.15).toFixed(2)}`);
  // Zeile für Zeile, Überschrift zuerst (Gruppenname und Einträge kurz nacheinander)
  zeilen.forEach((pr, i) => { const a = i === 0 ? 0 : .12 + (i - 1) / (zeilen.length - 1) * .72; pr.sched = () => es(evOf("oben"), a, .16); });

  // ---------- Tron-Weg (Wegpunkte, je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse) ----------
  // Eingang vorn (Fluss aus Szene 6; Breitbild rechts, am Boden vor den Lettern nach links; hochkant links, damit die Linie am Halt 7.1 nicht durch die Pfeile rechts unten läuft), an der linken Textkante die Setzstufe hinauf, über die Kante, über die Trittstufe zur nächsten
  // Setzstufe (Treppenfigur aus Geraden und Viertelkreisen), oben auf der Trittfläche an der Übersicht entlang nach hinten (Halt 7.6 neben der Überschrift), über die linke Kante
  // die Seitenwand hinunter und am Boden zum Ausgang hinten links (Fluss zu Szene 8). Radien: Boden .5, Kehle (Boden bzw. Trittstufe zur Wand) .15, über Kanten .05.
  // Alle Wege auf der Kameraseite: Setzstufen von vorn, Seitenwand links (die Kamera steht links vorn).
  const RB = .5, RH = .15, RK = .05, RO = N ? .11 : .15;
  const zA = HZ + (N ? .6 : .7), zE = ZB + .35;
  const WEG = (out, inn) => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
    const P = [w(inn[0], c0, inn[1], { name: "eingang" }), w(inn[0], c0, zA, { r: RB }), w(xt, c0, zA, { r: RB }), w(xt, c0, Z1 + c0, { r: RH })];
    for (let k = 1; k <= NS; k++) {
      P.push(w(xt, k * H + c0, Zf(k) + c0, { r: RK, name: "stufe" + k }));
      if (k < NS) P.push(w(xt, k * H + c0, Zf(k + 1) + c0, { r: RH }));
    }
    const xo = out[0];
    P.push(w(xt, NS * H + c0, zE, { r: RO, name: "oben" }), w(X0 - c0, NS * H + c0, zE, { r: RK }), w(X0 - c0, c0, zE, { r: RH }), w(xo, c0, zE, { r: RB }), w(xo, c0, out[1], { name: "ende" }));
    return P;
  };
  // Lage von Ein- und Ausgang (stationen.js, door) gegen den Weg prüfen: sonst entstünde eine Diagonale oder eine Umkehr
  const wegVon = ({ out, inn }) => {
    const Wg = tronWeg(WEG(out, inn), { r: .3 });
    if (!((inn[0] > xt + 2 * RB && inn[0] > HW / 2 + .3) || inn[0] < xt - 2 * RB) || !(inn[1] > zA + RB)) Wg.fehler.push("Eingang (" + inn.map(v => +v.toFixed(2)) + ") liegt nicht rechts vor den Lettern bzw. links der Treppe (stationen.js, door)");
    if (!(out[0] < X0 - c0 - RH - RB && out[1] < zE - RB)) Wg.fehler.push("Ausgang (" + out.map(v => +v.toFixed(2)) + ") liegt nicht links hinter der Treppe (stationen.js, door)");
    return Wg;
  };

  // ---------- Lesestelle (nur für den Kern: Zeitleiste und Prüfhilfen brauchen eine; die Kamera setzen die Haltepunkte) ----------
  const SH = { prints: [head], e0: HE, b: 0 };
  return {
    fov: 32, fovN: 44,
    // Raster wie auf einer Schneidematte (Bestand), weg, bevor die erste Stufe steht
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: .004, wave: .0025, d: .04, out: .12 },
    // Tron-Weg (SZENENBAU 4.4): gerechnet im fertigen Bauzustand, beginnt im Eingang der Insel (Übernahme vom Ausgang der Betreuung)
    weg: { tron: wegVon, bHead: 1, start: "eingang" },
    stops: [SH],
    keys: [
      { w: 0, stop: SH, noWarp: true },
      { w: 1, b: 1, cam: V(0, 9, 20), tgt: V(0, 2, -2), camN: V(0, 12, 26), tgtN: V(0, 3, -3) }
    ]
  };
}
