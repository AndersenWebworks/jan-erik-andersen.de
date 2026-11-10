// Szene „zusammenarbeit“ (Szene 8 im Bogen, Drehbuch konzept/drehbuecher/8-zusammenarbeit.md, Stand 09.11.2026): „Wie ich arbeite“ und „Zusammenarbeit“ als EINE Szene mit Haltepunkten
// (Muster der Eröffnung, SZENENBAU.md). Bestand übersetzt aus abschluss.js (Fließband mit Greifarm, Karte und Prüfrahmen; Teamtisch mit drei Plätzen und Projekttafel); abschluss.js selbst bleibt
// unverändert (Szene 9 Kontakt nutzt ihn parallel), die gebrauchten Teile stehen hier als Kopie. Gehört der Szene zusammenarbeit (SZENENBAU.md, Parallelbau).
//
// Haltepunkte (werkzeug/haltepunkte/zusammenarbeit.mjs): eingang (Übernahme des Punktes aus dem Werdegang), band (8.1), agentur (8.2), unternehmen (8.3), team (8.4), ausgang (Übergabe an Kontakt).
//  8.1 Fließband: Ein Arm legt die Karte aufs Band, sie fährt durch den Prüfrahmen (Satz auf dem Balken) und bekommt den roten Haken. Breitbild fährt sie ganz hindurch, hochkant hält sie im Rahmen.
//      Das Band trägt nur noch eine Karte, ein Arm bleibt (Drehbuch, Abschnitt 3). Der Punkt steckt am Sockel des Arms ein (Stecker).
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
function monDraw(scrFrac) {
  return (x, W, H) => {
    const bz = W * .035, sh = H * scrFrac;
    x.fillStyle = ink(.86); rr(x, 0, 0, W, sh, bz * .6); x.fill();
    x.save(); x.beginPath(); x.rect(bz, bz, W - 2 * bz, sh - 2 * bz); x.clip(); x.translate(bz, bz); themeDraw(x, W - 2 * bz, sh - 2 * bz); x.restore();
  };
}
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
  K.sheet(A.BX0 - 4, T.OX + T.BWh + 4, A.AZ - 3, 4);

  // Keine Überschrift im Raum: jede Stelle, an der sie stand, schnitt sie an einem der Haltebilder an (Text nur ganz im Bild); der Szenenname steht in der Kopfzeile der Seite
  // (Beschriftung der Szene) und im Text für Screenreader (index.html). Frage an Erik in der Meldung.

  // =====================================================================================================
  // Fließband (Halt 8.1)
  // =====================================================================================================
  const B0 = B_HALT.eingang, B1 = B_HALT.band;
  {
    const { ZH, BZ, ZC, FZ, BK, ZG, E, EB, CW, CH, PO, HP, LI, FO, XG, AX, XE, BX0, BX1, BWd, BHt, GW, L1, L2, TH1, TH2, YK, FNL, AZ, Y0, YHOLD } = A;
    const TOPT = { ...typo("text"), align: "center" };
    // Papierband: flacher Streifen auf dem Bogen
    F.poly(R, [[BX0, ZH - BZ], [BX1, ZH - BZ], [BX1, ZH + BZ], [BX0, ZH + BZ]], c3("#e4e7ec"), .5, .0004);
    K.onFlat(R, K.decal(Math.round(240 * (BX1 - BX0)), Math.round(240 * 2 * BZ), bandDraw, BX1 - BX0, 2 * BZ, -1, .02), (BX0 + BX1) / 2, ZH, .001);

    // Greifarm aus Papier hinter dem Band (Sockel, Glied 1, Glied 2, Gabel mit zwei Zinken, die die Karte oben hält)
    F.part("arm", .045, .05);
    const FW = (CW + .12 - GW) / 2, t = .045;
    const base = K.panel(R, [AX - BWd / 2, AZ], [AX + BWd / 2, AZ], [0, 1], t, .03, Q, { over: .05 });
    K.rect(base, 0, 0, BWd, BHt, ARM2);
    const g1 = K.panel(base, base.uv(BWd / 2 - GW / 2, BHt), base.uv(BWd / 2 + GW / 2, BHt), [0, 1], t + .02, .03, TH1 - Q, { over: .05 });
    K.rect(g1, 0, 0, GW, L1, ARM);
    const g2 = K.panel(g1, g1.uv(0, L1), g1.uv(GW, L1), [0, 1], t + .035, .035, TH2 - TH1, { over: .05 });
    K.P(g2, [[0, 0], [GW, 0], [GW, L2 - YK], [0, L2 - YK]], ARM2, [.5, .5, 0, .5]);
    K.rect(g2, -FW, L2 - YK, GW + FW, L2, ARM2);
    for (const [u0, u1] of [[-FW, -FW + .1], [GW + FW - .1, GW + FW]]) {
      const fi = K.panel(g2, g2.uv(u0, L2), g2.uv(u1, L2), [0, 1], t + .05, .025, -Q - TH2, { over: .05 });
      K.rect(fi, 0, 0, u1 - u0, FNL, ARM);
    }
    const joint = (nd, v) => K.onPanel(nd, K.decal(128, 128, (c, Wc, Hc) => { c.strokeStyle = ink(.7); c.lineWidth = Wc * .07; c.beginPath(); c.arc(Wc / 2, Hc / 2, Wc * .38, 0, 7); c.stroke(); c.fillStyle = ink(.75); c.beginPath(); c.arc(Wc / 2, Hc / 2, Wc * .13, 0, 7); c.fill(); }, .24, .24, .1, .02), GW / 2, v, -1);
    joint(g1, .17); joint(g1, L1 - .17);
    // Buchse am Sockel: dort steckt der Punkt ein (Halt „band“ im Breitbild)
    K.onPanel(base, K.decal(160, 96, (c, Wc, Hc) => { c.strokeStyle = ink(.5); c.lineWidth = Hc * .08; rr(c, Wc * .08, Hc * .14, Wc * .84, Hc * .72, Hc * .2); c.stroke(); }, .62, .2, .07, .02), BWd / 2, .16, 1);

    // Prüfrahmen hinter dem Band: zwei Pfosten und ein Balken mit dem Satz zur Verantwortung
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
    const place = (x, y) => { g.position.set(x, y, ZC); pr.mesh.position.set(x, y + CH / 2, ZC + FZ + .0125); ck.mesh.position.set(x + CW / 2 - .1, y + CH - .1, ZC + FZ + .013); };
    // Ablauf im Ereignis (e 0 … 1 über b B0 … B1): erscheint im Griff, fällt aufs Band, fährt durch den Rahmen, Haken
    const XPASS = XG + FO - .35;
    const state = b => {
      const e = win(b, B0, B1), k0 = sm(e / .1), d = clamp((e - .12) / .13, 0, 1), p = sm(clamp((e - .3) / .5, 0, 1));
      const x = AX + (XE - AX) * p, y = YHOLD - (YHOLD - Y0) * d * d;
      const kc = N ? sm((e - .84) / .12) : sm((x - XPASS) / .5) * sm((e - .7) / .1);
      return { e, k0, x, y, kc };
    };
    pr.sched = b => state(b).k0 > .5 ? 1 : 0;
    ck.sched = b => state(b).kc > .02 ? 1 : 0;
    place(AX, YHOLD); for (const m of [g, pr.mesh, ck.mesh]) m.updateMatrix();
    K.anim(b => {
      const s = state(b);
      g.visible = s.k0 > 0; g.scale.setScalar(Math.max(.001, s.k0));
      place(s.x, s.y);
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
    const monDecal = (m, on) => K.onPanel(m, K.decal(Math.round(MW * 400), Math.round((CHN + SHT) * 400), monDraw(SHT / (CHN + SHT)), MW, CHN + SHT, on, .02), MW / 2, NK + (CHN + SHT) / 2, 1);
    const matDecal = (xk, on, kb) => K.onFlat(top, K.decal(Math.round(1.9 * 400), Math.round(.9 * 400), matDraw(kb), 1.9, .9, on, .02), xk, .78);
    const PL = T.colX;                          // je Spalte ein Platz genau darunter
    F.part("monitore", .07, .05);
    PL.forEach((xk, i) => { const m = monitor(xk, .17 + .008 * i); monDecal(m, .20 + .01 * i); matDecal(xk, .20 + .01 * i, i !== 1); });
    yield "tisch";

    // Schreibtischdinge (Bauteile aus schreibtisch.js, helle Papiertöne, kein Text): je Platz eine andere Mischung
    const HELL = {
      lampe: { base: "#c5c8cd", baseTop: "#d3d6db", stem: "#c9ccd1", shade: "#e7eaef" },
      becher: { side: "#cdcfd5", top: "#9fa1a6", pens: ["#f1f3f9", "#bfc1c7", "#dadde2", "#dfe2e7"] }
    };
    const [P1, P2, P3] = PL, ZM = .78;
    dtPflanze(K, { top, cx: X0 + .4, cz: -.75, t: [.20, .05], tl: [.245, .04], tag: "d1pflanze", tagL: "d1blaetter" });
    dtTasse(K, { top, cx: P1 - .82, cz: ZM, t: [.235, .045], th: [.275, .02], tag: "d1tasse", tagH: "d1henkel" });
    dtMaus(K, { top, cx: P1 + .8, cz: ZM + .02, t: [.25, .025], tag: "d1maus" });
    dtLampe(K, { top, cx: (P1 + P2) / 2 + .05, cz: -.2, tb: [.24, .025], ts: [.255, .045], ta: [.30, .03], tsh: [.328, .03], tag: "d2lampe", col: HELL.lampe });
    dtTastatur(K, { top, x0: P2 - .62, x1: P2 + .5, z0: ZM - .22, z1: ZM + .22, t: [.245, .035], tag: "d2tastatur" });
    dtMaus(K, { top, cx: P2 + .82, cz: ZM + .02, t: [.265, .025], tag: "d2maus" });
    dtTasse(K, { top, cx: (P2 + P3) / 2, cz: .15, t: [.28, .045], th: [.32, .02], tag: "d3tasse", tagH: "d3henkel" });
    dtBecher(K, { top, cx: P3 - .78, cz: ZM + .05, t: [.30, .045], tp: [.34, .025], tag: "d3becher", tagP: "d3stifte", col: HELL.becher });
    dtPflanze(K, { top, cx: X1 - .4, cz: -.75, t: [.285, .05], tl: [.325, .04], tag: "d3pflanze", tagL: "d3blaetter" });
    yield "platzsets";

    // Projekttafel aus Papier hinter den Plätzen: zwei Pfosten (an ihnen klettert der Punkt), Fläche mit drei Spalten
    F.part("tafel", .14, .06);
    const { BW, BWh, FB0, FB1, PO2, ZBd } = T;
    const bd = K.panel(R, [OX - BWh, ZBd], [OX + BWh, ZBd], [0, -1], .16, .05, Q, { over: .05 });
    K.P(bd, [[0, 0], [PO2, 0], [PO2, FB0], [0, FB0]], FRAMEC, [.5, .5, 0, .5]);
    K.P(bd, [[BW - PO2, 0], [BW, 0], [BW, FB0], [BW - PO2, FB0]], FRAMEC, [.5, .5, 0, .5]);
    K.P(bd, [[0, FB0], [BW, FB0], [BW, FB1], [0, FB1]], BOARD);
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
  // Eingang vorn links (Übernahme aus dem Werdegang), links am Band vorbei nach hinten, zum Sockel des Arms (Stecker, Halt 8.1 Breitbild), hinten wieder heraus, zwischen Band und Prüfrahmen
  // nach rechts (der Punkt läuft mit der Karte durch den Rahmen; hochkant hält er dort am rechten Pfosten), hinter dem Tisch zum linken Pfosten der Tafel, an ihm hinauf, unter den Spaltenköpfen von
  // Spalte zu Spalte (Halt am linken Rand jeder Karte), am rechten Pfosten hinunter, am Boden nach rechts (Halt „ausgang“) und rechts der Tafel nach hinten zum Ausgang der Insel (Übergabe an Kontakt).
  const WEG = (out, inn) => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o }), c0 = W.c0, P = [];
    P.push(w(inn[0], c0, inn[1], { name: "eingang" }));
    // Einlauf: links am Band vorbei (xKreuz liegt .35 links vom Bandanfang). Liegt die Tür weiter links, läuft der Weg dort gerade hinein; liegt sie rechts davon, ein Versatz nach links
    // (Radien nach der Länge des Versatzes, sonst „Gerade zu kurz“). Vorher lief der Weg bei einer Tür bis .9 rechts von xKreuz gerade durch das Band (hochkant, linie-pruefen).
    let xc = W.xKreuz;
    if (inn[0] <= xc + .1) xc = inn[0];
    else { const zJ = Math.min(inn[1] - 1, A.ZH + A.BZ + 1.4), rj = Math.min(.4, Math.max(.06, (inn[0] - xc) / 2.1)); P.push(w(inn[0], c0, zJ, { r: rj }), w(xc, c0, zJ, { r: rj })); }
    P.push(w(xc, c0, W.zHinten, { r: .3 }), w(W.xIn, c0, W.zHinten, { r: .25 }),
      w(W.xIn, c0, A.AZ + c0, { name: "arm_in", aus: true }), w(W.xIn, c0, A.AZ - .25, { r: .06 }), w(W.xAus, c0, A.AZ - .25, { r: .06 }), w(W.xAus, c0, A.AZ + c0, { name: "arm_aus", an: true }),
      w(W.xAus, c0, W.zRahmen, { r: .2 }), w(W.xRahmen, c0, W.zRahmen, { name: "rahmen" }),
      w(W.xLinks, c0, W.zRahmen, { r: .4 }), w(W.xLinks, c0, W.zTafel, { r: .15 }), w(W.xLinks, T.linieY, W.zTafel, { r: .2 }),
      w(W.marke[0], T.linieY, W.zTafel, { name: "agentur" }), w(W.marke[1], T.linieY, W.zTafel, { name: "unternehmen" }), w(W.marke[2], T.linieY, W.zTafel, { name: "team" }),
      w(W.xRechts, T.linieY, W.zTafel, { r: .2 }), w(W.xRechts, c0, W.zTafel, { r: .15 }));
    // Ausgang (letzter Halt, Stellung der Schiene) gut 3 Einheiten rechts der Tafel: von dort sieht die Kamera den Punkt, aber keinen angeschnittenen Text der Tafel.
    // Zur Tür: liegt sie weit genug rechts, läuft der Weg gerade bis unter sie und dann nach hinten; sonst erst bis xo (mindestens eine Einheit rechts der Tür, damit der Versatz
    // zurück zwei Viertelkreise r .5 trägt), nach hinten bis zJ (mindestens eine Einheit hinter der Tafel) und dort zur Tür (vorher: Versatz .175 → tronWeg „Gerade zu kurz“, Knick 178°)
    let xo = out[0];
    if (xo < W.xRechts + 3.7) xo = Math.max(out[0] + 1.05, W.xRechts + 4.0);
    P.push(w(W.xRechts + 3.2, c0, W.zTafel, { name: "ausgang" }), w(xo, c0, W.zTafel, { r: .5 }));
    if (xo !== out[0]) { const zJ = Math.max(Math.min(out[1] + 1.2, W.zTafel - 1.05), out[1] + .55); P.push(w(xo, c0, zJ, { r: .5 }), w(out[0], c0, zJ, { r: .5 })); }
    P.push(w(out[0], c0, out[1], { name: "ende" }));
    return P;
  };
  {
    // Prüfung beim Bau (Konsole): Weg im Mittel der Insel (die echte Lage von Eingang und Ausgang kommt vom Kern)
    const probe = tronWeg(WEG([W.xRechts + 3, A.AZ - 6], [A.BX0 - 3, 6]), { r: .3 });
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
