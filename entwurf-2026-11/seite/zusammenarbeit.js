// Szene „zusammenarbeit“ (Szene 8 im Bogen, Drehbuch konzept/drehbuecher/8-zusammenarbeit.md, Stand 09.11.2026): „Wie ich arbeite“ und „Zusammenarbeit“ als EINE Szene mit Haltepunkten
// (Muster der Eröffnung, SZENENBAU.md). Bestand übersetzt aus abschluss.js (Fließband mit Greifarm, Karte und Prüfrahmen; Teamtisch mit drei Plätzen und Projekttafel); abschluss.js selbst bleibt
// unverändert (Szene 9 Kontakt nutzt ihn parallel), die gebrauchten Teile stehen hier als Kopie. Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau).
//
// Haltepunkte (werkzeug/haltepunkte/zusammenarbeit.mjs): eingang (Übernahme des Punktes aus dem Werdegang), band (8.1), agentur (8.2), unternehmen (8.3), team (8.4), ausgang (Übergabe an Kontakt).
//  8.1 Prüfstrecke: ein kurzes Band mit einem Tor, der Balken trägt den Satz zur Verantwortung; die Karte mit dem Satz zur Arbeitsweise erscheint links, fährt auf dem Band durch das Tor und
//      hält mittig darin und bekommt den roten Haken (ein Gegenstand, beide Sätze übereinander). Die rote Linie ist die Mittellinie des Bandes, der Punkt hält im Tor links neben der Karte.
//      Der Arm aus abschluss.js ist entfallen (Abnahme 10.11.2026: wirkte wie ein Rest, Kamera zu weit weg).
//  8.2 bis 8.4 Tafel: Spalten Agentur, Unternehmen, Team (Namen der drei Absender der Eröffnung); die Spaltenköpfe stehen von Anfang an, bei Ankunft heftet sich die Karte an. Der Punkt steht am linken Rand der Karte.
//      Vor jeder Spalte steht ihr Arbeitsplatz (Monitor, Platzset) genau darunter; die Kamera zeigt an der Tafel Tisch und Plätze mit (Erik, 10.11.2026).
// Text im Typosystem (raumtext.js): Spaltenköpfe und Balken „titel“, Karten „text“; am Halt liegt echtes HTML deckungsgleich über den Drucken (scharf), unterwegs die Textur.
// Alle Texte: inhalt/zusammenarbeit.js. Alle Maße (auch für das Rezept): zusammenarbeit-mass.js.
// Bauzustand b: alle Bauteile stehen ab b .45 (der Punkt kommt aus dem Fluss an eine fertig aufgebaute Insel); die Ereignisse laufen in festen Fenstern von b, die Uhr der Haltepunkte treibt b nur
// im Ereignis (kern.js, haltTimeline): eingang .5, band .6, agentur .65, unternehmen .7, team .75, ausgang .75. Rückwärts scrollen spult rückwärts (alles hängt an b).
import { dtTastatur, dtMaus, dtTasse, dtBecher, dtPflanze, dtLampe } from "./schreibtisch.js";
import { tronWeg } from "./tron.js";
import { TEXTE } from "./inhalt/zusammenarbeit.js";
import { MASS } from "./zusammenarbeit-mass.js";
import { raumtext, typo } from "./raumtext.js";

const ink = a => `rgba(48,48,51,${a})`;
const RED = "#d40235";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
// b je Haltepunkt (Ruhe); die Ereignisse eines Haltepunkts laufen von b des vorigen bis zu seinem
export const B_HALT = { eingang: .5, band: .6, agentur: .65, unternehmen: .7, team: .75, ausgang: .75 };

// ---------- Druckbilder (aus abschluss.js) ----------
function checkDraw(x, W, H) {
  x.fillStyle = RED; x.beginPath(); x.arc(W / 2, H / 2, W * .46, 0, Math.PI * 2); x.fill();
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
function monDraw(scrFrac, screen = themeDraw) {
  return (x, W, H) => {
    const bz = W * .035, sh = H * scrFrac;
    x.fillStyle = ink(.86); rr(x, 0, 0, W, sh, bz * .6); x.fill();
    x.save(); x.beginPath(); x.rect(bz, bz, W - 2 * bz, sh - 2 * bz); x.clip(); x.translate(bz, bz); screen(x, W - 2 * bz, sh - 2 * bz); x.restore();
  };
}
// Bildschirme der drei Plätze, je nach Spalte (nur Formen, keine Namen, Zahlen oder Kundendaten): Agentur = Editor mit Projektdateien und Code, Unternehmen = Entwurf der Website (themeDraw),
// Team = Aufgabentafel mit drei Spalten und Kärtchen
function codeDraw(x, W, H) {
  const s = W / 1000, S = H / 625;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = ink(.82); x.fillRect(0, 0, 150 * s, H);                                                            // Dateileiste
  x.fillStyle = "rgba(255,255,255,.55)"; [60, 100, 80, 110, 70, 95, 60].forEach((w, i) => { rr(x, 22 * s, (40 + i * 44) * S, w * s, 10 * S, 5 * S); x.fill(); });
  x.fillStyle = ink(.06); x.fillRect(150 * s, 0, W - 150 * s, 44 * S);                                               // Reiter
  x.fillStyle = ink(.35); rr(x, 175 * s, 17 * S, 90 * s, 10 * S, 5 * S); x.fill(); x.fillStyle = ink(.18); rr(x, 285 * s, 17 * S, 70 * s, 10 * S, 5 * S); x.fill();
  const L = [[0, 120, .55], [1, 210, .3], [1, 160, .3], [2, 240, .3], [2, 90, .3], [1, 60, .55], [0, 0, 0], [0, 140, .55], [1, 190, .3], [2, 150, .3], [2, 220, .3], [1, 70, .55]];
  L.forEach(([ind, w, a], i) => {                                                                                    // Zeilennummern und Codezeilen, eine Zeile rot (die geänderte)
    const y = (72 + i * 40) * S; x.fillStyle = ink(.2); rr(x, 170 * s, y, 22 * s, 9 * S, 4 * S); x.fill();
    if (!w) return; x.fillStyle = i === 3 ? RED : ink(a); rr(x, (215 + ind * 40) * s, y, w * s, 10 * S, 5 * S); x.fill();
  });
}
function boardDraw(x, W, H) {
  const s = W / 1000, S = H / 625;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = ink(.8); rr(x, 50 * s, 36 * S, 150 * s, 18 * S, 2 * s); x.fill();
  x.fillStyle = ink(.3); [0, 1, 2].forEach(i => { x.beginPath(); x.arc((900 - i * 34) * s, 45 * S, 13 * s, 0, 7); x.fill(); });
  const cols = [[3, 2], [2, 1], [3, 0]];
  cols.forEach(([n, hot], c) => {
    const X = (50 + c * 310) * s; x.fillStyle = ink(.07); rr(x, X, 90 * S, 280 * s, H - 120 * S, 6 * s); x.fill();
    x.fillStyle = ink(.55); rr(x, X + 18 * s, 108 * S, 120 * s, 12 * S, 6 * S); x.fill();
    for (let k = 0; k < n; k++) {
      const Y = (140 + k * 118) * S; x.fillStyle = "#fff"; rr(x, X + 16 * s, Y, 248 * s, 100 * S, 4 * s); x.fill();
      x.fillStyle = ink(.22); rr(x, X + 32 * s, Y + 22 * S, 170 * s, 9 * S, 4 * S); x.fill(); rr(x, X + 32 * s, Y + 44 * S, 120 * s, 9 * S, 4 * S); x.fill();
      x.fillStyle = k === hot ? RED : ink(.3); rr(x, X + 32 * s, Y + 70 * S, 46 * s, 12 * S, 6 * S); x.fill();
    }
  });
}
const SCREENS = [codeDraw, themeDraw, boardDraw];
// Tafel: Papierton mit feinem Punktraster und zarter Kante (Material und Tiefe, ohne mit den Karten zu konkurrieren)
const tafelDraw = (x, W, H) => {
  x.fillStyle = "#eaecef"; x.fillRect(0, 0, W, H);
  const g = W / 1000 * 28;                                                                                           // Rasterweite
  x.fillStyle = ink(.13);
  for (let Y = g; Y < H - g / 2; Y += g) for (let X = g; X < W - g / 2; X += g) { x.beginPath(); x.arc(X, Y, W / 1000 * 1.1, 0, 7); x.fill(); }
  x.strokeStyle = ink(.16); x.lineWidth = W / 1000 * 1.4; x.strokeRect(g * .55, g * .55, W - g * 1.1, H - g * 1.1);
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(255,255,255,.22)"); gr.addColorStop(1, "rgba(48,48,51,.05)");
  x.fillStyle = gr; x.fillRect(0, 0, W, H);
};
// Regel unter dem Spaltenkopf und Heftpunkt der Karte
const ruleDraw = (x, W, H) => { x.fillStyle = "rgba(196,199,204,1)"; x.fillRect(0, 0, W, H); };
const pinDraw = (x, W, H) => { x.fillStyle = ink(.55); x.beginPath(); x.arc(W / 2, H / 2, W * .42, 0, Math.PI * 2); x.fill(); x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.arc(W * .42, H * .4, W * .12, 0, Math.PI * 2); x.fill(); };

export default function* (K) {          // Generator: zwischen Band, Tisch, Platzsets und Tafel gibt der Aufbau ab (kern.js buildG, SZENENBAU 8 Grundsatz 3: kein Schritt über rund 18 ms)
  const { F, R, V, Q, sm, mech, clamp, THREE, narrow: N } = K;
  const PI = Math.PI;
  const M = MASS[N ? "n" : "d"], A = M.band, T = M.tafel, W = M.weg, fm = N ? "n" : "d";
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const DESK = c3("#dee1e6"), LEG = c3("#d7d9df"), METAL = c3("#d4d7dc"), FRAMEC = c3("#d9dce1"),
    ARM = c3("#d4d7dc"), ARM2 = c3("#ced1d6"), LIGHT = c3("#f3f6fb"), BOARD = c3("#e9ecf1");
  const carriers = [];
  const win = (b, b0, b1) => clamp((b - b0) / Math.max(1e-6, b1 - b0), 0, 1);
  // HTML-Overlays (raumtext) erst beim ersten Bild anlegen, nicht beim Bau: raumtext liest beim Anlegen K.fx() für die Farbangleichung, und beim Direkteinstieg (#s=…) baut der Kern die
  // Szenen, bevor fxMode in kern.js initialisiert ist („Cannot access 'fxMode' before initialization“, Konsole). Beim ersten Bild steht die Kamera, alles ist initialisiert. (Wunsch an den Kern)
  const spaeter = []; let spaeterOk = false;
  const raumtextSpaeter = (pr, cfg) => spaeter.push(() => raumtext(K, pr, cfg));
  K.anim(() => { if (spaeterOk) return; spaeterOk = true; for (const f of spaeter) f(); spaeter.length = 0; });

  // Bogen: ein Streifen unter Band und Tisch (fitSheets schneidet ihn auf die Parzelle zu)
  K.sheet(A.BX0 - 4, T.OX + T.BWh + 4, T.ZBd - 4.4, 4);

  // Keine Überschrift im Raum: jede Stelle, an der sie stand, schnitt sie an einem der Haltebilder an (Text nur ganz im Bild); der Szenenname steht in der Kopfzeile der Seite
  // (Beschriftung der Szene) und im Text für Screenreader (index.html). Frage an Erik in der Meldung.

  // =====================================================================================================
  // Prüfstrecke (Halt 8.1): Band, Tor mit dem Satz auf dem Balken, Karte fährt hindurch und bekommt den Haken
  // =====================================================================================================
  const B0 = B_HALT.eingang, B1 = B_HALT.band;
  {
    const { ZH, BZ, ZC, FZ, BK, ZG, E, EB, CW, CH, PO, HP, LI, FO, XG, XE, X0K, BX0, BX1, Y0 } = A;
    const TOPT = { ...typo("text"), align: "center" };
    // Band: flacher Streifen auf dem Bogen; die rote Linie läuft auf seiner Mitte (zusammenarbeit-mass.js, ZL)
    F.poly(R, [[BX0, ZH - BZ], [BX1, ZH - BZ], [BX1, ZH + BZ], [BX0, ZH + BZ]], c3("#e4e7ec"), .5, .0004);
    K.onFlat(R, K.decal(Math.round(240 * (BX1 - BX0)), Math.round(240 * 2 * BZ), bandDraw, BX1 - BX0, 2 * BZ, -1, .02), (BX0 + BX1) / 2, ZH, .001);

    // Tor über dem Band: zwei Pfosten und ein Balken mit dem Satz zur Verantwortung („titel“, Georgia)
    F.part("rahmen", .03, .05);
    const FHt = HP + LI;
    const fr = K.panel(R, [XG - FO, ZG], [XG + FO, ZG], [0, -1], .075, .04, Q, { over: .05 });
    K.P(fr, [[0, 0], [PO, 0], [PO, HP], [0, HP]], FRAMEC, [.5, .5, 0, .5]);
    K.P(fr, [[2 * FO - PO, 0], [2 * FO, 0], [2 * FO, HP], [2 * FO - PO, HP]], FRAMEC, [.5, .5, 0, .5]);
    K.P(fr, [[0, HP], [2 * FO, HP], [2 * FO, FHt], [0, FHt]], FRAMEC);
    const TB = K.print(TEXTE.band.balken[fm], EB, .11, typo("titel", { align: "center" }));
    K.onPanel(fr, TB, FO, HP + LI / 2, 1);

    // Karte: bewegtes Papierkärtchen (Vorderseite mit dem Satz, Stütze dahinter, wie eine Tischkarte), Text und Haken laufen mit
    const edge = geo => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .38, depthWrite: false }));
    const g = new THREE.Group(), fg = new THREE.BoxGeometry(CW, CH, .022), front = new THREE.Mesh(fg, K.paperMaterial("#f3f6fb"));
    front.position.set(0, CH / 2, FZ); front.add(edge(fg));
    const sl = Math.hypot(CH - .02, FZ + BK), sg = new THREE.BoxGeometry(CW * .96, sl, .016), st = new THREE.Mesh(sg, K.paperMaterial("#e2e5ea"));
    st.position.set(0, (CH + .01) / 2, (FZ - BK) / 2); st.rotation.x = Math.atan2(FZ + BK, CH - .02); st.add(edge(sg));
    g.add(front, st); K.add(g);
    const pr = K.print(TEXTE.band.karte[fm], E, 0, TOPT), ck = K.decal(128, 128, checkDraw, .34, .34, 0, .01);
    const place = x => { g.position.set(x, Y0, ZC); pr.mesh.position.set(x, Y0 + CH / 2, ZC + FZ + .0125); ck.mesh.position.set(x + CW / 2 - .1, Y0 + CH - .1, ZC + FZ + .013); };
    // Ablauf im Ereignis (e 0 … 1 über b B0 … B1): die Karte erscheint links vor dem Tor, fährt auf dem Band ins Tor, hält dort und bekommt den Haken
    const state = b => {
      const e = win(b, B0, B1), k0 = sm(e / .1), p = sm(clamp((e - .12) / .62, 0, 1));
      const x = X0K + (XE - X0K) * p;
      const kc = sm((e - .84) / .12);
      return { e, k0, x, kc };
    };
    pr.sched = b => state(b).k0 > .5 ? 1 : 0;
    ck.sched = b => state(b).kc > .02 ? 1 : 0;
    place(XE); for (const m of [g, pr.mesh, ck.mesh]) m.updateMatrix();
    K.anim(b => {
      const s = state(b);
      g.visible = s.k0 > 0; g.scale.setScalar(Math.max(.001, s.k0));
      place(s.x);
      ck.mesh.scale.setScalar(Math.max(.001, s.kc * (1 + .3 * Math.sin(clamp(s.kc, 0, 1) * PI))));
    });
    for (const p of [TB, pr]) raumtextSpaeter(p, { halte: ["band"] });
    carriers.push({ n: "balken", nodes: [fr], prints: [TB] }, { n: "karte", nodes: [], prints: [pr] });
  }
  yield "band";

  // =====================================================================================================
  // Teamtisch und Tafel (Halte 8.2 bis 8.4)
  // =====================================================================================================
  {
    const { OX, HT, ZF, ZB, MW, MZ } = T, LW = .18, AP = .5, X0 = OX - T.TW, X1 = OX + T.TW;
    const NK = .42, CHN = .26, SHT = .8, MH = NK + CHN + SHT;
    const down = { own: R, over: .035 };
    // Teamtisch: drei Plätze, Zarge leer (Bauzeiten aus abschluss.js, um .3 vorgezogen: alles steht, bevor der Punkt ankommt)
    F.part("tisch", .06, .05);
    const top = F.lift(R, HT, .10, .05, { over: .02 });
    F.poly(top, [[X0, ZF], [X1, ZF], [X1, ZB], [X0, ZB]], DESK, .5);
    const lt = .10 + .05 * .55;
    for (const [p, q] of [[X0, X0 + LW], [X1 - LW, X1]]) {
      K.rect(K.panel(top, [p, ZF], [q, ZF], [0, 1], lt, .05, -Q, down), 0, 0, LW, HT, LEG);
      K.rect(K.panel(top, [p, ZB], [q, ZB], [0, -1], lt + .004, .05, -Q, down), 0, 0, LW, HT, LEG);
    }
    K.rect(K.panel(top, [X0, ZF], [X0, ZF - LW], [-1, 0], lt + .002, .05, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [X0, ZB + LW], [X0, ZB], [-1, 0], lt + .012, .05, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [X1, ZF], [X1, ZF - LW], [1, 0], lt + .002, .05, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [X1, ZB + LW], [X1, ZB], [1, 0], lt + .012, .05, -Q, down), 0, 0, LW, HT, LEG);
    const apron = K.panel(top, [X0 + LW, ZF], [X1 - LW, ZF], [0, 1], lt + .01, .045, -Q, down);
    K.rect(apron, 0, 0, X1 - X0 - 2 * LW, AP, LEG);

    // drei Arbeitsplätze: Monitor mit Seite, Platzset
    function monitor(xk, t0) {
      const m = K.panel(top, [xk - MW / 2, MZ], [xk + MW / 2, MZ], [0, -1], t0, .04, Q, { over: .05 });
      K.P(m, [[MW / 2 - .16, 0], [MW / 2 + .16, 0], [MW / 2 + .16, NK], [MW / 2 - .16, NK]], METAL, [.5, .5, 0, .5]);
      K.P(m, [[0, NK], [MW, NK], [MW, MH], [0, MH]], LIGHT);
      return m;
    }
    const monDecal = (m, on, i) => K.onPanel(m, K.decal(Math.round(MW * 400), Math.round((CHN + SHT) * 400), monDraw(SHT / (CHN + SHT), SCREENS[i]), MW, CHN + SHT, on, .02), MW / 2, NK + (CHN + SHT) / 2, 1);
    const matDecal = (xk, on, kb) => K.onFlat(top, K.decal(Math.round(1.9 * 400), Math.round(.9 * 400), matDraw(kb), 1.9, .9, on, .02), xk, .78);
    const PL = T.colX;                          // je Spalte ein Platz genau darunter
    F.part("monitore", .07, .05);
    // Tastaturen an Platz 1 und 3, der mittlere Platz hat nur eine aufgezeichnete (Breitbild liegen die Knöpfe der Bedienung vor dem mittleren Platz; eine Tastatur dort stand dahinter)
    PL.forEach((xk, i) => { const m = monitor(xk, .17 + .008 * i); monDecal(m, .20 + .01 * i, i); matDecal(xk, .20 + .01 * i, i === 1); });
    yield "tisch";

    // Schreibtischdinge (Bauteile aus schreibtisch.js, helle Papiertöne, kein Text): je Platz eine andere Mischung
    const HELL = {
      lampe: { base: "#c5c8cd", baseTop: "#d3d6db", stem: "#c9ccd1", shade: "#e7eaef" },
      becher: { side: "#cdcfd5", top: "#9fa1a6", pens: ["#f1f3f9", "#bfc1c7", "#dadde2", "#dfe2e7"] }
    };
    const [P1, P2, P3] = PL, ZM = .78;
    dtPflanze(K, { top, cx: X0 + .4, cz: -.75, t: [.20, .05], tl: [.245, .04], tag: "d1pflanze", tagL: "d1blaetter" });
    dtTasse(K, { top, cx: P1 - 1.0, cz: ZM - .1, t: [.235, .045], th: [.275, .02], tag: "d1tasse", tagH: "d1henkel" });
    dtTastatur(K, { top, x0: P1 - .56, x1: P1 + .56, z0: ZM - .22, z1: ZM + .22, t: [.245, .035], tag: "d1tastatur" });
    dtMaus(K, { top, cx: P1 + .86, cz: ZM + .02, t: [.25, .025], tag: "d1maus" });
    dtLampe(K, { top, cx: (P1 + P2) / 2 + .05, cz: -.2, tb: [.24, .025], ts: [.255, .045], ta: [.30, .03], tsh: [.328, .03], tag: "d2lampe", col: HELL.lampe });
    dtMaus(K, { top, cx: P2 + .82, cz: ZM + .02, t: [.265, .025], tag: "d2maus" });
    dtTasse(K, { top, cx: (P2 + P3) / 2, cz: .15, t: [.28, .045], th: [.32, .02], tag: "d3tasse", tagH: "d3henkel" });
    dtBecher(K, { top, cx: P3 - 1.0, cz: ZM - .08, t: [.30, .045], tp: [.34, .025], tag: "d3becher", tagP: "d3stifte", col: HELL.becher });
    dtTastatur(K, { top, x0: P3 - .56, x1: P3 + .56, z0: ZM - .22, z1: ZM + .22, t: [.305, .035], tag: "d3tastatur" });
    dtPflanze(K, { top, cx: X1 - .4, cz: -.75, t: [.285, .05], tl: [.325, .04], tag: "d3pflanze", tagL: "d3blaetter" });
    yield "platzsets";

    // Projekttafel aus Papier hinter den Plätzen: zwei Pfosten (an ihnen klettert der Punkt), Fläche mit drei Spalten
    F.part("tafel", .14, .06);
    const { BW, BWh, FB0, FB1, PO2, ZBd } = T;
    const bd = K.panel(R, [OX - BWh, ZBd], [OX + BWh, ZBd], [0, -1], .16, .05, Q, { over: .05 });
    K.P(bd, [[0, 0], [PO2, 0], [PO2, FB0], [0, FB0]], FRAMEC, [.5, .5, 0, .5]);
    K.P(bd, [[BW - PO2, 0], [BW, 0], [BW, FB0], [BW - PO2, FB0]], FRAMEC, [.5, .5, 0, .5]);
    K.P(bd, [[0, FB0], [BW, FB0], [BW, FB1], [0, FB1]], BOARD);
    K.onPanel(bd, K.decal(Math.round(BW * 180), Math.round((FB1 - FB0) * 180), tafelDraw, BW - .02, FB1 - FB0 - .02, .22, .02), BW / 2, (FB0 + FB1) / 2, 1);
    // Spalten: Kopf und Regel stehen von Anfang an (die Tafel zeigt ihre drei Wege, bevor der Punkt ankommt; vorher hefteten sie sich mit der Karte an, und am ersten Halt stand
    // zwei Drittel der Tafel leer); im Ereignis des Haltepunkts heftet sich die Karte an (fällt mit leichter Drehung auf die Tafel), danach der Heftpunkt
    const edge = geo => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .3, depthWrite: false }));
    const ZF0 = ZBd + .004;                     // Vorderseite der Tafel (die Fläche steht senkrecht bei ZBd, Vorderseite nach +z)
    const halt = ["agentur", "unternehmen", "team"], bPrev = { agentur: B_HALT.band, unternehmen: B_HALT.agentur, team: B_HALT.unternehmen };
    TEXTE.tafel.forEach((sp, i) => {
      const x = T.colX[i], h = T.cardH[i], yTop = T.kartenOben, b0 = bPrev[halt[i]], b1 = B_HALT[halt[i]];
      const hp = K.print([sp.kopf], T.EK, 0, typo("titel"));
      const rule = K.decal(512, 8, ruleDraw, T.CW, .02, 0, .01);
      const geo = new THREE.BoxGeometry(T.CW, h, .012), tile = new THREE.Mesh(geo, K.paperMaterial("#f6f8fe")); tile.add(edge(geo)); K.add(tile);
      const pr = K.print(sp[fm], T.E, 0, typo("text"));
      const pin = K.decal(96, 96, pinDraw, .07, .07, 0, .01);
      const at = k => {
        const e = win(k, b0, b1), kh = 1, kc = clamp((e - .15) / .6, 0, 1), m = mech(kc, .08), kp = sm((e - .8) / .15);
        return { e, kh, kc, m, kp };
      };
      hp.sched = b => at(b).kh; rule.sched = b => at(b).kh;
      pr.sched = b => at(b).kc > .55 ? 1 : 0; pin.sched = b => at(b).kp > .5 ? 1 : 0;
      const set = b => {
        const s = at(b), dz = .5 * (1 - s.m), dy = .12 * (1 - s.m);
        hp.mesh.position.set(x, T.kopfY + .06 * (1 - s.kh), ZF0 + .014);
        rule.mesh.position.set(x, T.regelY, ZF0 + .006); rule.mesh.scale.set(Math.max(.001, s.kh), 1, 1);
        tile.visible = s.kc > 0; tile.position.set(x, yTop - h / 2 + dy, ZF0 + .006 + dz); tile.rotation.x = -.25 * (1 - s.m); tile.scale.setScalar(.94 + .06 * s.m);
        pr.mesh.position.set(x, yTop - h / 2 + dy, ZF0 + .019 + dz); pr.mesh.rotation.x = tile.rotation.x;
        pin.mesh.position.set(x, yTop - .055, ZF0 + .02); pin.mesh.scale.setScalar(Math.max(.001, s.kp));
      };
      // Ausgangslage für die Rechnungen beim Bau (Boxen der Bauteile, Inhalt der Insel): angeheftet; im Bild setzt K.anim die Lage nach b
      set(1); for (const m of [hp.mesh, rule.mesh, tile, pr.mesh, pin.mesh]) m.updateMatrix();
      K.anim(b => set(b));
      // HTML am Halt: Breitbild an der eigenen und den späteren Spalten (die Tafel bleibt ganz im Bild), hochkant nur an der eigenen
      const halte = N ? [halt[i]] : halt.slice(i);
      for (const p of [hp, pr]) raumtextSpaeter(p, { halte });
      carriers.push({ n: "spalte" + (i + 1), nodes: [bd], prints: [hp, pr] });
    });
  }
  yield "tafel";

  // ---------- Tron-Weg des Punktes (Wegpunkte, je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse) ----------
  // Eingang vorn links (Übernahme aus dem Werdegang), links vor dem Bandanfang auf die Mittellinie des Bandes, auf ihr nach rechts durch das Tor (Halt „band“ links neben der Karte), weiter
  // bis vor den linken Pfosten der Tafel (zwischen Tisch und Tafel nach hinten), an ihm hinauf, unter den Spaltenköpfen von Spalte zu Spalte (Halt am linken Rand jeder Karte), am rechten
  // Pfosten hinunter, am Boden nach rechts (Halt „ausgang“) und rechts der Tafel nach hinten zum Ausgang der Insel (Übergabe an Kontakt).
  const WEG = (out, inn) => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o }), c0 = W.c0, P = [];
    P.push(w(inn[0], c0, inn[1], { name: "eingang" }));
    // Einlauf: liegt die Tür links vom Bandanfang, läuft der Weg dort gerade auf die Linie des Bandes; sonst ein Versatz nach links (Radien nach der Länge des Versatzes)
    let xc = W.xBand0;
    if (inn[0] <= xc + .15) xc = inn[0];
    else { const zJ = Math.min(inn[1] - 1, W.zLinie + 1.4), rj = Math.min(.4, Math.max(.06, (inn[0] - xc) / 2.1)); P.push(w(inn[0], c0, zJ, { r: rj }), w(xc, c0, zJ, { r: rj })); }
    P.push(w(xc, c0, W.zLinie, { r: .4 }), w(W.bandHalt, c0, W.zLinie, { name: "band" }),
      w(W.xLinks, c0, W.zLinie, { r: .3 }), w(W.xLinks, c0, W.zTafel, { r: .15 }), w(W.xLinks, T.linieY, W.zTafel, { r: .2 }),
      w(W.marke[0], T.linieY, W.zTafel, { name: "agentur" }), w(W.marke[1], T.linieY, W.zTafel, { name: "unternehmen" }), w(W.marke[2], T.linieY, W.zTafel, { name: "team" }),
      w(W.xRechts, T.linieY, W.zTafel, { r: .2 }), w(W.xRechts, c0, W.zTafel, { r: .15 }));
    // Ausgang (letzter Halt, Stellung der Schiene) gut 3 Einheiten rechts der Tafel: von dort sieht die Kamera den Punkt, aber keinen angeschnittenen Text der Tafel.
    // Zur Tür: liegt sie weit genug rechts, läuft der Weg gerade bis unter sie und dann nach hinten; sonst erst bis xo (mindestens eine Einheit rechts der Tür, damit der Versatz
    // zurück zwei Viertelkreise r .5 trägt), nach hinten bis zJ (mindestens eine Einheit hinter der Tafel) und dort zur Tür
    let xo = out[0];
    if (xo < W.xRechts + 3.7) xo = Math.max(out[0] + 1.05, W.xRechts + 4.0);
    P.push(w(W.xRechts + 3.2, c0, W.zTafel, { name: "ausgang" }), w(xo, c0, W.zTafel, { r: .5 }));
    if (xo !== out[0]) { const zJ = Math.max(Math.min(out[1] + 1.2, W.zTafel - 1.05), out[1] + .55); P.push(w(xo, c0, zJ, { r: .5 }), w(out[0], c0, zJ, { r: .5 })); }
    P.push(w(out[0], c0, out[1], { name: "ende" }));
    return P;
  };
  {
    // Prüfung beim Bau (Konsole): Weg im Mittel der Insel (die echte Lage von Eingang und Ausgang kommt vom Kern)
    const probe = tronWeg(WEG([W.xRechts + 3, -7], [A.BX0 - 3, 6]), { r: .3 });
    if (probe.fehler.length) console.error("zusammenarbeit, Weg:", probe.fehler);
  }

  return {
    fov: 32, fovN: 44, track: 900, grid: false,
    // keine Lesestellen: die Haltepunkte setzen die Kamera (haltepunkte/zusammenarbeit.js); Schlüssel nur für den Bauzustand
    stops: [],
    keys: [{ w: 0, b: B_HALT.eingang }, { w: 1, b: B_HALT.ausgang }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: B_HALT.ausgang, start: "eingang" },
    carriers
  };
}
