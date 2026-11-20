// Die Modelle der Szene Zusammenarbeit, frei auf der Seite: die Prüfstrecke (Band mit Tor; die Karte erscheint links, fährt auf dem Band ins Tor, hält mittig darin und bekommt den Haken)
// und der Teamtisch mit drei Arbeitsplätzen (gemeinsamer Monitor, Platzset, Schreibtischdinge) für Agentur, Unternehmen, Team.
// Aus zusammenarbeit-raum.js der Szene (entwurf-2026-11/seite/, Stand 13.11.2026) übernommen: Band, Tor mit schmalem Sturz, Karte mit Stütze und stiller Seitenzeichnung, Haken, Tisch mit Beinen
// und Zarge, Monitore (monitor.js) mit den Seiten der Plätze (Editor, Entwurf, Aufgabentafel), Platzsets, Schreibtischdinge (schreibtisch.js), Bauzeiten und der Ablauf der Karte in b.
// Weggelassen: Bogen, Schrift im Raum (die Sätze stehen als HTML in der Seite), der Tron-Weg des Punktes (die Linie zeichnet seite.js).
// Geändert: das Band läuft in die Tiefe (die Karte kommt von hinten durchs Tor), der Tisch steht rechts daneben, Plätze enger (lage.js ZUS), Haken und Akzente blau statt rot (Rot nur Punkt und Linie), Pflanzenblätter grau-blau,
// die Bildschirme gehen erst am Halt ihres Platzes an (vorher hell und leer), weiche Schatten, Gerüst und Bleistiftspur beim Aufbau.
import * as THREE from "three";
import { lageZus } from "./lage.js";
import { ZUS_BZ } from "./ablauf.js";
import { monitor as monitorBau } from "./monitor.js";
import { dtTastatur, dtMaus, dtTasse, dtBecher, dtPflanze, dtLampe } from "./schreibtisch.js";

const ink = a => `rgba(48,48,51,${a})`;
const BLAU = "#3f6db3";                                   // Haken und Akzente (die Szene: Rot)
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// ---------- Druckbilder (zusammenarbeit-raum.js; Rot → Blau) ----------
function checkDraw(x, W, H) {
  x.fillStyle = BLAU; x.beginPath(); x.arc(W / 2, H / 2, W * .46, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = W * .1; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(W * .3, H * .52); x.lineTo(W * .45, H * .66); x.lineTo(W * .72, H * .36); x.stroke();
}
function bandDraw(x, W, H) {
  x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(0, 0, W, H);
  x.strokeStyle = ink(.16); x.lineWidth = Math.max(1, H * .012);
  x.beginPath(); x.moveTo(0, H * .1); x.lineTo(W, H * .1); x.moveTo(0, H * .9); x.lineTo(W, H * .9); x.stroke();
  x.strokeStyle = ink(.11); x.lineWidth = Math.max(1, H * .01);
  const n = Math.round(W / H * 8);
  for (let i = 1; i < n; i++) { const X = W * i / n; x.beginPath(); x.moveTo(X, H * .1); x.lineTo(X, H * .9); x.stroke(); }
}
// dasselbe Band quer: Kanten links und rechts, Teilung von vorn nach hinten (das Band läuft hier in die Tiefe)
function bandDrawZ(x, W, H) {
  x.save(); x.translate(W, 0); x.rotate(Math.PI / 2); bandDraw(x, H, W); x.restore();
}
function themeDraw(x, W, H) {
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  const s = W / 1000, S = H / 625;
  x.fillStyle = ink(.8); rr(x, 60 * s, 46 * S, 118 * s, 22 * S, 2 * s); x.fill();
  x.fillStyle = ink(.35); for (let i = 0; i < 3; i++) { rr(x, (620 + i * 100) * s, 52 * S, 70 * s, 10 * S, 5 * S); x.fill(); }
  x.fillStyle = ink(.12); x.fillRect(0, 100 * S, W, 2 * S);
  x.fillStyle = ink(.78); rr(x, 60 * s, 150 * S, 430 * s, 42 * S, 2 * s); x.fill(); rr(x, 60 * s, 204 * S, 300 * s, 42 * S, 2 * s); x.fill();
  x.fillStyle = ink(.26); [400, 380, 260].forEach((w, i) => { rr(x, 60 * s, (276 + i * 24) * S, w * s, 10 * S, 5 * S); x.fill(); });
  x.fillStyle = ink(.07); x.fillRect(560 * s, 140 * S, 380 * s, 280 * S);
  x.strokeStyle = ink(.3); x.lineWidth = 3 * s; x.strokeRect(560 * s, 140 * S, 380 * s, 280 * S);
  for (let c = 0; c < 3; c++) { x.fillStyle = ink(.65); rr(x, (60 + c * 300) * s, 470 * S, 150 * s, 14 * S, 2 * s); x.fill(); x.fillStyle = ink(.22); [240, 220, 170].forEach((w, i) => { rr(x, (60 + c * 300) * s, (500 + i * 20) * S, w * s, 8 * S, 4 * S); x.fill(); }); }
}
function matDraw(kb) {
  return (x, W, H) => {
    x.strokeStyle = ink(.28); x.lineWidth = H * .012; rr(x, H * .01, H * .01, W - H * .02, H - H * .02, H * .05); x.stroke();
    if (!kb) return;
    const kx = W * .22, kw = W * .56, ky = H * .62, kh = H * .3;
    x.strokeStyle = ink(.4); x.lineWidth = H * .012; rr(x, kx, ky, kw, kh, H * .02); x.stroke();
    x.strokeStyle = ink(.2); x.lineWidth = H * .007;
    for (let r = 1; r < 4; r++) { x.beginPath(); x.moveTo(kx, ky + kh * r / 4); x.lineTo(kx + kw, ky + kh * r / 4); x.stroke(); }
    for (let c = 1; c < 14; c++) { x.beginPath(); x.moveTo(kx + kw * c / 14, ky); x.lineTo(kx + kw * c / 14, ky + kh); x.stroke(); }
  };
}
// Bildschirme der drei Plätze (nur Formen, keine Namen, Zahlen oder Kundendaten): Agentur = Editor mit Projektdateien und Code, Unternehmen = Entwurf der Website, Team = Aufgabentafel
function codeDraw(x, W, H) {
  const s = W / 1000, S = H / 625;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = ink(.82); x.fillRect(0, 0, 150 * s, H);
  x.fillStyle = "rgba(255,255,255,.55)"; [60, 100, 80, 110, 70, 95, 60].forEach((w, i) => { rr(x, 22 * s, (40 + i * 44) * S, w * s, 10 * S, 5 * S); x.fill(); });
  x.fillStyle = ink(.06); x.fillRect(150 * s, 0, W - 150 * s, 44 * S);
  x.fillStyle = ink(.35); rr(x, 175 * s, 17 * S, 90 * s, 10 * S, 5 * S); x.fill(); x.fillStyle = ink(.18); rr(x, 285 * s, 17 * S, 70 * s, 10 * S, 5 * S); x.fill();
  const L = [[0, 120, .55], [1, 210, .3], [1, 160, .3], [2, 240, .3], [2, 90, .3], [1, 60, .55], [0, 0, 0], [0, 140, .55], [1, 190, .3], [2, 150, .3], [2, 220, .3], [1, 70, .55]];
  L.forEach(([ind, w, a], i) => {                                                    // Zeilennummern und Codezeilen, eine Zeile blau (die geänderte)
    const y = (72 + i * 40) * S; x.fillStyle = ink(.2); rr(x, 170 * s, y, 22 * s, 9 * S, 4 * S); x.fill();
    if (!w) return; x.fillStyle = i === 3 ? BLAU : ink(a); rr(x, (215 + ind * 40) * s, y, w * s, 10 * S, 5 * S); x.fill();
  });
}
function boardDraw(x, W, H) {
  const s = W / 1000, S = H / 625;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = ink(.8); rr(x, 50 * s, 36 * S, 150 * s, 18 * S, 2 * s); x.fill();
  x.fillStyle = ink(.3); [0, 1, 2].forEach(i => { x.beginPath(); x.arc((900 - i * 34) * s, 45 * S, 13 * s, 0, 7); x.fill(); });
  [[3, 2], [2, 1], [3, 0]].forEach(([n, hot], c) => {
    const X = (50 + c * 310) * s; x.fillStyle = ink(.07); rr(x, X, 90 * S, 280 * s, H - 120 * S, 6 * s); x.fill();
    x.fillStyle = ink(.55); rr(x, X + 18 * s, 108 * S, 120 * s, 12 * S, 6 * S); x.fill();
    for (let k = 0; k < n; k++) {
      const Y = (140 + k * 118) * S; x.fillStyle = "#fff"; rr(x, X + 16 * s, Y, 248 * s, 100 * S, 4 * s); x.fill();
      x.fillStyle = ink(.22); rr(x, X + 32 * s, Y + 22 * S, 170 * s, 9 * S, 4 * S); x.fill(); rr(x, X + 32 * s, Y + 44 * S, 120 * s, 9 * S, 4 * S); x.fill();
      x.fillStyle = k === hot ? BLAU : ink(.3); rr(x, X + 32 * s, Y + 70 * S, 46 * s, 12 * S, 6 * S); x.fill();
    }
  });
}
const SCREENS = [codeDraw, themeDraw, boardDraw];

export async function modelle(K, fmt) {
  const { F, R, Q, sm, clamp, PI } = K;
  const N = fmt === "n", G = lageZus(fmt), Z = ZUS_BZ;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const DESK = c3("#dee1e6"), LEG = c3("#d7d9df"), FRAMEC = c3("#d9dce1");
  const win = (b, b0, b1) => clamp((b - b0) / Math.max(1e-6, b1 - b0), 0, 1);

  // ---------- Prüfstrecke (Halt band): das Band läuft in die Tiefe, die Karte kommt von hinten durch das Tor ----------
  const { FZ, BK, ZG, CW, CH, PO, HP, FO, XG, BXh, ZC0, ZCE, ZB0, ZB1, Y0 } = G;
  // Band: flacher Streifen auf dem Papier (Kanten und Teilung quer gedreht: das Band läuft nach hinten)
  F.poly(R, [[-BXh, ZB0], [BXh, ZB0], [BXh, ZB1], [-BXh, ZB1]], c3("#e4e7ec"), .5, .0004);
  K.onFlat(R, K.decal(Math.round(240 * 2 * BXh), Math.round(240 * (ZB1 - ZB0)), bandDrawZ, 2 * BXh, ZB1 - ZB0, .02, .03), 0, (ZB0 + ZB1) / 2, .001);
  // Tor über dem Band: zwei Pfosten und ein schmaler Sturz
  F.part("rahmen", .03, .05);
  const fr = K.panel(R, [XG - FO, ZG], [XG + FO, ZG], [0, -1], .075, .07, Q, { over: .05 });
  K.P(fr, [[0, 0], [PO, 0], [PO, HP], [0, HP]], FRAMEC, [.5, .5, 0, .5]);
  K.P(fr, [[2 * FO - PO, 0], [2 * FO, 0], [2 * FO, HP], [2 * FO - PO, HP]], FRAMEC, [.5, .5, 0, .5]);
  K.P(fr, [[0, HP], [2 * FO, HP], [2 * FO, HP + G.BALKEN], [0, HP + G.BALKEN]], FRAMEC);
  // Karte: Papierkärtchen mit Stütze (wie eine Tischkarte), darauf eine stille Seitenzeichnung; der Haken läuft mit
  {
    const edge = geo => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .38, depthWrite: false }));
    const g = new THREE.Group(), fg = new THREE.BoxGeometry(CW, CH, .022), front = new THREE.Mesh(fg, K.paperMaterial("#f3f6fb"));
    front.position.set(0, CH / 2, FZ); front.add(edge(fg));
    const sl = Math.hypot(CH - .02, FZ + BK), sg = new THREE.BoxGeometry(CW * .96, sl, .016), st = new THREE.Mesh(sg, K.paperMaterial("#e2e5ea"));
    st.position.set(0, (CH + .01) / 2, (FZ - BK) / 2); st.rotation.x = Math.atan2(FZ + BK, CH - .02); st.add(edge(sg));
    g.add(front, st); K.add(g);
    const RAND = .07, seite = K.decal(Math.round((CW - 2 * RAND) * 300), Math.round((CH - 2 * RAND) * 300), themeDraw, CW - 2 * RAND, CH - 2 * RAND, 0, .01);
    const ck = K.decal(128, 128, checkDraw, .34, .34, 0, .01);
    const place = zc => { g.position.set(0, Y0, zc); seite.mesh.position.set(0, Y0 + CH / 2, zc + FZ + .0125); ck.mesh.position.set(CW / 2 - .1, Y0 + CH - .1, zc + FZ + .013); };
    // Ablauf im Ereignis (e 0 … 1 über b aufbau … band): die Karte erscheint hinten auf dem Band, fährt nach vorn ins Tor, hält dort und bekommt den Haken.
    // Feinschliff (tote Strecken): die Fenster füllen e ganz (erscheinen 0 … .08, Fahrt .08 … .76, Haken .78 … .98); vorher blieb die Karte von .74 bis .84 und nach .96 ohne Veränderung stehen.
    const state = b => {
      const e = win(b, Z.aufbau, Z.band), k0 = sm(e / .08), p = sm(clamp((e - .08) / .68, 0, 1));
      return { k0, z: ZC0 + (ZCE - ZC0) * p, kc: sm((e - .78) / .2) };
    };
    seite.sched = b => state(b).k0 > .5 ? 1 : 0;
    ck.sched = b => state(b).kc > .02 ? 1 : 0;
    place(ZCE); for (const m of [g, seite.mesh, ck.mesh]) m.updateMatrix();
    K.anim(b => {
      const s = state(b);
      g.visible = s.k0 > 0; g.scale.setScalar(Math.max(.001, s.k0));
      place(s.z);
      ck.mesh.scale.setScalar(Math.max(.001, s.kc * (1 + .3 * Math.sin(clamp(s.kc, 0, 1) * PI))));
    });
  }

  // ---------- Teamtisch mit drei Plätzen (Halte agentur, unternehmen, team) ----------
  const z = v => G.TZ + v;                                    // Tiefe relativ zur Tischmitte (Maße der Szene) → Welt
  const { HT, LW, TX } = G, X0 = G.X0, X1 = G.X1, ZF = z(G.ZF), ZB = z(G.ZB), AP = .5;
  const down = { own: R, over: .035 };
  F.part("tisch", .06, .05);
  const top = F.lift(R, HT, .10, .08, { over: .02 });
  F.poly(top, [[X0, ZF], [X1, ZF], [X1, ZB], [X0, ZB]], DESK, .5);
  const lt = .10 + .08 * .55, TD = .08;
  for (const [p, q] of [[X0, X0 + LW], [X1 - LW, X1]]) {
    K.rect(K.panel(top, [p, ZF], [q, ZF], [0, 1], lt, TD, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [p, ZB], [q, ZB], [0, -1], lt + .004, TD, -Q, down), 0, 0, LW, HT, LEG);
  }
  K.rect(K.panel(top, [X0, ZF], [X0, ZF - LW], [-1, 0], lt + .002, TD, -Q, down), 0, 0, LW, HT, LEG);
  K.rect(K.panel(top, [X0, ZB + LW], [X0, ZB], [-1, 0], lt + .012, TD, -Q, down), 0, 0, LW, HT, LEG);
  K.rect(K.panel(top, [X1, ZF], [X1, ZF - LW], [1, 0], lt + .002, TD, -Q, down), 0, 0, LW, HT, LEG);
  K.rect(K.panel(top, [X1, ZB + LW], [X1, ZB], [1, 0], lt + .012, TD, -Q, down), 0, 0, LW, HT, LEG);
  K.rect(K.panel(top, [X0 + LW, ZF], [X1 - LW, ZF], [0, 1], lt + .01, .075, -Q, down), 0, 0, X1 - X0 - 2 * LW, AP, LEG);

  // Arbeitsplätze: der gemeinsame Monitor (monitor.js) mit heller, leerer Anzeige; die Seite des Platzes geht im Ereignis seines Halts an. Platzset davor.
  const HALTE = ["agentur", "unternehmen", "team"], vorher = { agentur: Z.band, unternehmen: Z.agentur, team: Z.unternehmen };
  const PX = 400, matDecal = (xk, on, kb) => K.onFlat(top, K.decal(Math.round(1.9 * PX), Math.round(.9 * PX), matDraw(kb), 1.9, .9, on, .02), xk, z(.78));
  F.part("monitore", .07, .05);
  G.platz.forEach((xk, i) => {
    const t0 = .17 + .008 * i;
    const m = monitorBau(K, { par: top, x: xk, z: z(G.MZ), breite: G.DXM, neigung: .1, px: PX,
      zeit: { fuss: [t0 - .03, .05], hals: [t0 - .01, .07], schirm: [t0 + .04, .07], rahmen: [t0 + .06, .03] } });
    const A = m.anzeige, schirm = K.decal(Math.round(A.w * PX), Math.round(A.h * PX), SCREENS[i], A.w, A.h, 0, .01), b0 = vorher[HALTE[i]], b1 = Z[HALTE[i]];
    schirm.sched = b => sm(win(b, b0, b1) * 1.2 - .1);                    // Feinschliff: geht über fast den ganzen Schritt an (vorher von .16 bis .78, davor und danach dasselbe Bild)
    m.aufsetzen(schirm, .02);
    matDecal(xk, .20 + .01 * i, i === 1);
  });

  // Schreibtischdinge (schreibtisch.js, helle Papiertöne, kein Text): je Platz eine andere Mischung (wie die Szene; die Deko gilt hier, K.schlicht nicht)
  const HELL = {
    lampe: { base: "#c5c8cd", baseTop: "#d3d6db", stem: "#c9ccd1", shade: "#e7eaef" },
    becher: { side: "#cdcfd5", top: "#9fa1a6", pens: ["#f1f3f9", "#bfc1c7", "#dadde2", "#dfe2e7"] },
    pflanze: { pot: "#c9ccd1", soil: "#8d9096", leaves: ["#b4c3d8", "#c6d2e4"] }              // Blätter im Grau-Blau der Seite (die Szene: Oliv)
  };
  const [P1, P2, P3] = G.platz, ZM = z(.78), KD = Object.create(K, { schlicht: { value: false } });
  dtPflanze(KD, { top, cx: X0 + .4, cz: z(-.75), t: [.20, .05], tl: [.245, .04], tag: "d1pflanze", tagL: "d1blaetter", col: HELL.pflanze });
  dtTasse(KD, { top, cx: P1 - .85, cz: ZM - .1, t: [.235, .045], th: [.275, .02], tag: "d1tasse", tagH: "d1henkel" });
  dtTastatur(K, { top, x0: P1 - .56, x1: P1 + .56, z0: ZM - .22, z1: ZM + .22, t: [.245, .035], tag: "d1tastatur" });
  dtMaus(K, { top, cx: P1 + .86, cz: ZM + .02, t: [.25, .025], tag: "d1maus" });
  dtLampe(KD, { top, cx: (P1 + P2) / 2 + (N ? .05 : 0), cz: z(-.2), tb: [.24, .025], ts: [.255, .045], ta: [.30, .03], tsh: [.328, .03], tag: "d2lampe", col: HELL.lampe });
  dtMaus(K, { top, cx: P2 + .82, cz: ZM + .02, t: [.265, .025], tag: "d2maus" });
  dtTasse(KD, { top, cx: (P2 + P3) / 2, cz: z(.15), t: [.28, .045], th: [.32, .02], tag: "d3tasse", tagH: "d3henkel" });
  dtBecher(KD, { top, cx: P3 - .95, cz: ZM - .08, t: [.30, .045], tp: [.34, .025], tag: "d3becher", tagP: "d3stifte", col: HELL.becher });
  dtTastatur(K, { top, x0: P3 - .56, x1: P3 + .56, z0: ZM - .22, z1: ZM + .22, t: [.305, .035], tag: "d3tastatur" });
  dtPflanze(KD, { top, cx: X1 - .4, cz: z(-.75), t: [.285, .05], tl: [.325, .04], tag: "d3pflanze", tagL: "d3blaetter", col: HELL.pflanze });

  // Konstruktionsphase: Gerüst vor dem Aufstehen, Bleistiftspur (wie Werdegang)
  F.geruest({ tags: ["rahmen"], t0: .02, t1: .075, du: .02, a: .5 });
  F.geruest({ tags: ["tisch"], t0: .04, t1: .10, du: .02, a: .5 });
  F.spur({ tags: ["rahmen", "tisch"], a: .3 });

  // weiche Schatten unter Tor und Tisch, sobald sie stehen (die Seite ist der Boden)
  K.schatten(XG - FO - .4, XG + FO + .4, ZB0, ZB1 + .3, b => sm((b - .08) / .1) * .7);
  K.schatten(X0 - .4, X1 + .4, ZB - .5, ZF + .45, b => sm((b - .12) / .15));
  void TX;
  return { G };
}
