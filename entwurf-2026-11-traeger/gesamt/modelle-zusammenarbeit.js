// Die Modelle der Szene Zusammenarbeit, frei auf der Seite: die Prüfstrecke (Band mit Tor; die Karte erscheint links, fährt auf dem Band ins Tor, hält mittig darin und bekommt den Haken)
// und der Teamtisch mit drei Arbeitsplätzen (gemeinsamer Monitor, Platzset, Schreibtischdinge) für Agentur, Unternehmen, Team.
// Aus zusammenarbeit-raum.js der Szene (entwurf-2026-11/seite/, Stand 13.11.2026; die Raumfassung der Stadthaus-Fassung) übernommen: Band entlang x, Tor mit schmalem Sturz, Karte mit Stütze
// und stiller Seitenzeichnung, Haken, Tisch mit Beinen und Zarge, Monitore (monitor.js) mit den Seiten der Plätze (Editor, Entwurf, Aufgabentafel), Platzsets, Schreibtischdinge (schreibtisch.js),
// der Ablauf der Karte in b. Weggelassen: Bogen, Schrift im Raum (die Sätze stehen als HTML in der Seite, seite.js ART.zus), der Tron-Weg des Punktes (die Linie zeichnet seite.js).
// Geändert (20.11.2026, Fassung nach der Raumfassung): das Band steht vor dem Tisch und links der Mitte (lage.js ZUS); der Tisch baut sich erst nach dem Halt band auf, während das Bild zu ihm
// hinaufgleitet (alle Zeiten des Tisches um OT = tisch0 − .04 verschoben, ablauf.js ZUS_BZ). Haken und Akzente blau statt rot (Rot nur Punkt und Linie), Pflanzenblätter grau-blau,
// die Bildschirme gehen erst am Halt ihres Platzes an (vorher hell und leer), weiche Schatten, Gerüst und Bleistiftspur beim Aufbau.
// Runde 4 (22.11.2026, Befund „Tisch-Skelett am rechten Fensterrand angeschnitten“): im Breitbild baut sich der Tisch erst auf, wenn er ins Bild passt (lage.js ZUS.pan.tisch), dafür
// gestaucht bis zum selben Ende (b tisch); am Handy wie bisher (tt unten).
// Runde 1 (22.11.2026): das Band ist ein Druck und verblasst im Schritt pan mit dem Flachlegen des Tores (die Linie läuft danach dort, wo es lag).
import * as THREE from "three";
import { lageZus, ZUS } from "./lage.js";
import { ZUS_BZ } from "./ablauf.js";
import { monitor as monitorBau } from "./monitor.js";
import { dtTastatur, dtMaus, dtTasse, dtBecher, dtPflanze, dtLampe } from "./schreibtisch.js";

const ink = a => `rgba(48,48,51,${a})`;
const BLAU = "#3f6db3";                                   // Haken und Akzente (die Szene: Rot)
const TISCH_SCHATTEN = { rand: .35, hinten: .55, a: .5 };  // Schatten unter dem Tisch: Einzug unter die Platte (Welt), Deckkraft gegenüber K.schatten (Reparaturrunde 3, K9)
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
// Skizzenstil (Reparaturrunde 4, K12): wie bildschirm.js skizzenstil – keine dunklen Flächen, Tinte höchstens SK deckend, die Seitenleiste des Editors hell mit feinem Rand
const SK = .42;
function themeDraw(x, W, H) {
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  const s = W / 1000, S = H / 625;
  x.fillStyle = ink(SK); rr(x, 60 * s, 46 * S, 118 * s, 22 * S, 2 * s); x.fill();
  x.fillStyle = ink(.35); for (let i = 0; i < 3; i++) { rr(x, (620 + i * 100) * s, 52 * S, 70 * s, 10 * S, 5 * S); x.fill(); }
  x.fillStyle = ink(.12); x.fillRect(0, 100 * S, W, 2 * S);
  x.fillStyle = ink(SK); rr(x, 60 * s, 150 * S, 430 * s, 42 * S, 2 * s); x.fill(); rr(x, 60 * s, 204 * S, 300 * s, 42 * S, 2 * s); x.fill();
  x.fillStyle = ink(.26); [400, 380, 260].forEach((w, i) => { rr(x, 60 * s, (276 + i * 24) * S, w * s, 10 * S, 5 * S); x.fill(); });
  x.fillStyle = ink(.07); x.fillRect(560 * s, 140 * S, 380 * s, 280 * S);
  x.strokeStyle = ink(.3); x.lineWidth = 2 * s; x.strokeRect(560 * s, 140 * S, 380 * s, 280 * S);
  x.strokeStyle = ink(.14); x.beginPath(); x.moveTo(560 * s, 140 * S); x.lineTo(940 * s, 420 * S); x.moveTo(940 * s, 140 * S); x.lineTo(560 * s, 420 * S); x.stroke();   // Bildfläche mit Kreuz wie die Seitenentwürfe der Neuen Website
  for (let c = 0; c < 3; c++) { x.fillStyle = ink(SK); rr(x, (60 + c * 300) * s, 470 * S, 150 * s, 14 * S, 2 * s); x.fill(); x.fillStyle = ink(.22); [240, 220, 170].forEach((w, i) => { rr(x, (60 + c * 300) * s, (500 + i * 20) * S, w * s, 8 * S, 4 * S); x.fill(); }); }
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
  x.fillStyle = ink(.045); x.fillRect(0, 0, 150 * s, H); x.fillStyle = ink(.24); x.fillRect(150 * s - 1.5 * s, 0, 1.5 * s, H);   // Seitenleiste hell mit feinem Rand (Skizzenstil)
  x.fillStyle = ink(.26); [60, 100, 80, 110, 70, 95, 60].forEach((w, i) => { rr(x, 22 * s, (40 + i * 44) * S, w * s, 10 * S, 5 * S); x.fill(); });
  x.fillStyle = ink(.06); x.fillRect(150 * s, 0, W - 150 * s, 44 * S);
  x.fillStyle = ink(.35); rr(x, 175 * s, 17 * S, 90 * s, 10 * S, 5 * S); x.fill(); x.fillStyle = ink(.18); rr(x, 285 * s, 17 * S, 70 * s, 10 * S, 5 * S); x.fill();
  const L = [[0, 120, .55], [1, 210, .3], [1, 160, .3], [2, 240, .3], [2, 90, .3], [1, 60, .55], [0, 0, 0], [0, 140, .55], [1, 190, .3], [2, 150, .3], [2, 220, .3], [1, 70, .55]];
  L.forEach(([ind, w, a], i) => {                                                    // Zeilennummern und Codezeilen, eine Zeile blau (die geänderte)
    const y = (72 + i * 40) * S; x.fillStyle = ink(.2); rr(x, 170 * s, y, 22 * s, 9 * S, 4 * S); x.fill();
    if (!w) return; x.fillStyle = i === 3 ? BLAU : ink(Math.min(a, SK)); rr(x, (215 + ind * 40) * s, y, w * s, 10 * S, 5 * S); x.fill();
  });
}
function boardDraw(x, W, H) {
  const s = W / 1000, S = H / 625;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = ink(SK); rr(x, 50 * s, 36 * S, 150 * s, 18 * S, 2 * s); x.fill();
  x.fillStyle = ink(.3); [0, 1, 2].forEach(i => { x.beginPath(); x.arc((900 - i * 34) * s, 45 * S, 13 * s, 0, 7); x.fill(); });
  [[3, 2], [2, 1], [3, 0]].forEach(([n, hot], c) => {
    const X = (50 + c * 310) * s; x.fillStyle = ink(.07); rr(x, X, 90 * S, 280 * s, H - 120 * S, 6 * s); x.fill();
    x.fillStyle = ink(SK); rr(x, X + 18 * s, 108 * S, 120 * s, 12 * S, 6 * S); x.fill();
    for (let k = 0; k < n; k++) {
      const Y = (140 + k * 118) * S; x.fillStyle = "#fff"; rr(x, X + 16 * s, Y, 248 * s, 100 * S, 4 * s); x.fill(); x.strokeStyle = ink(.2); x.lineWidth = 1.5 * s; x.stroke();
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

  // ---------- Prüfstrecke (Halt band): das Band läuft nach rechts durch das Tor, die Karte kommt von links (wie die Raumfassung) ----------
  const { FZ, BK, ZG, ZH, BZ, ZC, CW, CH, PO, HP, FO, XG, X0K, XE, BX0, BX1, Y0 } = G;
  // Tor über dem Band: zwei Pfosten und ein schmaler Sturz. Ist die Karte geprüft, legt es sich am Anfang des Schritts pan nach hinten flach (dn; wie ein Pop-up-Buch beim Umblättern),
  // die Karte geht mit: so steht beim Blick auf den Tisch nichts davor (das Band steht vor dem Tisch, lage.js ZUS.band.vor)
  // Polish P5 (23.11.2026, Plan A5, nur Breitbild): Tor und Karte bleiben stehen, bis der Tisch kommt, und legen sich bei pan ≈ .33 … .47 flach (b tisch0 + .36 · Anteil; vorher bis pan ≈ .28,
  // danach stand das Bild leer). Am Handy wie bisher (dort gleitet das Bild erst danach, lage.js ZUS.handy.pan)
  const PB = u => Z.tisch0 + (Z.tisch - Z.tisch0) * u;
  const LEGEN = N ? { t0: Z.tisch0, d: .1 } : { t0: PB(.33), d: PB(.47) - PB(.33) }, weg = b => 1 - sm(clamp((b - LEGEN.t0) / LEGEN.d, 0, 1));
  // Band: flacher Streifen auf dem Papier mit Kanten und Teilung, als Druck (Runde 1, 22.11.2026; vorher F.poly im Faltmodell, das nicht verblassen kann): er verblasst, während sich das Tor
  // flach legt (VERBLASSEN, im Schritt pan), bevor der Punkt links neben dem Tisch aufsteigt. Sonst läge die Linie im Verschub über dem Band (Aufstieg und Boden, seite.js ART.zus.geo).
  // Runde 6 (Befund B2, leeres Fenster im Schritt pan): t0 tisch0 + .05 statt + .02, also pan ≈ .14 … .33 statt .055 … .25 – das Band bleibt sichtbar, während sich das Tor flach legt, und ist fort,
  // bevor sich der Boden der Linie hebt (lage.js ZUS.pan.heben ab .36) oder unten anschlägt (frühestens pan ≈ .39 bei 1440 × 900)
  // Polish P5 (23.11.2026, Plan A5, nur Breitbild): pan ≈ .42 … .5 – das Band steht, bis das Gerüst des Tisches im Bild ist (lage.js ZUS.pan.tisch .4), der Boden der Linie hebt sich erst
  // danach (ZUS.pan.heben ab .5). Am Handy wie bisher
  const VERBLASSEN = N ? { t0: Z.tisch0 + .05, d: .07 } : { t0: PB(.42), d: PB(.5) - PB(.42) };
  const band = K.decal(Math.round(240 * (BX1 - BX0)), Math.round(240 * 2 * BZ), (x, W, H) => {
    x.fillStyle = "#e4e7ec"; x.fillRect(0, 0, W, H);
    x.strokeStyle = ink(.42); x.lineWidth = 2; x.strokeRect(1, 1, W - 2, H - 2);
    bandDraw(x, W, H);
  }, BX1 - BX0, 2 * BZ, .02, .03);
  band.sched = b => sm(clamp((b - .02) / .03, 0, 1)) * (1 - sm(clamp((b - VERBLASSEN.t0) / VERBLASSEN.d, 0, 1)));
  K.onFlat(R, band, (BX0 + BX1) / 2, ZH, .001);
  F.part("rahmen", .03, .05);
  const fr = K.panel(R, [XG - FO, ZG], [XG + FO, ZG], [0, -1], .075, .07, Q, { over: .05, dn: LEGEN });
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
    const place = x => { g.position.set(x, Y0, ZC); seite.mesh.position.set(x, Y0 + CH / 2, ZC + FZ + .0125); ck.mesh.position.set(x + CW / 2 - .1, Y0 + CH - .1, ZC + FZ + .013); };
    // Ablauf im Ereignis (e 0 … 1 über b aufbau … band): die Karte erscheint links vor dem Tor, fährt auf dem Band ins Tor, hält mittig und bekommt den Haken.
    // Die Fenster füllen e ganz (erscheinen 0 … .08, Fahrt .08 … .76, Haken .78 … .98): keine toten Strecken.
    const state = b => {
      const e = win(b, Z.aufbau, Z.band), w = weg(b), k0 = sm(e / .08) * w, p = sm(clamp((e - .08) / .68, 0, 1));
      return { k0, x: X0K + (XE - X0K) * p, kc: sm((e - .78) / .2) * w };
    };
    seite.sched = b => state(b).k0 > .5 ? 1 : 0;
    ck.sched = b => state(b).kc > .02 ? 1 : 0;
    place(XE); for (const m of [g, seite.mesh, ck.mesh]) m.updateMatrix();
    K.anim(b => {
      const s = state(b);
      g.visible = s.k0 > 0; g.scale.setScalar(Math.max(.001, s.k0));
      place(s.x);
      ck.mesh.scale.setScalar(Math.max(.001, s.kc * (1 + .3 * Math.sin(clamp(s.kc, 0, 1) * PI))));
    });
  }

  // ---------- Teamtisch mit drei Plätzen (Halte agentur, unternehmen, team) ----------
  // Bauzeiten wie die Szene, um OT verschoben: der Tisch baut sich im Schritt pan auf (b tisch0 … tisch), hinter dem Band, während das Bild zu ihm hinaufgleitet
  // tt(a): Bauzeit a der Szene (a .04 … .365: Gerüst bis Stifte) → b; td(d): Dauer. Handy: um OT = tisch0 − .04 verschoben wie bisher. Breitbild (Runde 4): ab dem Anteil ZUS.pan.tisch des Schritts pan
  // (vorher stand das Gerüst schon bei pan .05 rechts außerhalb und lief hart über den Fensterrand), gestaucht so, dass er bei b tisch fertig ist
  // Runde 6b (Handy, Befund: das Gerüst stand bei pan .1 im Ausschnitt des Bandes und lief rechts oben aus dem Bild): am Handy ebenso, ab dem Anteil ZUS.handy.tisch (nach Tor, Band und Gleiten)
  // Reparaturrunde 3 (K9: im Pan stand lange nur das Gerüst): im Breitbild ist der Tisch schon beim Anteil ZUS.pan.tischBis des Schritts fertig, Platte und Beine stehen so in der Mitte des Pans
  const A0 = .04, A1 = .365, T0 = PB(N ? ZUS.handy.tisch : ZUS.pan.tisch), T1 = N ? Z.tisch : PB(ZUS.pan.tischBis), TS = (T1 - .004 - T0) / (A1 - A0);
  const tt = a => T0 + (a - A0) * TS, td = d => d * TS;
  const z = v => G.TZ + v;                                    // Tiefe relativ zur Tischmitte (Maße der Szene) → Welt
  const { HT, LW } = G, X0 = G.X0, X1 = G.X1, ZF = z(G.ZF), ZB = z(G.ZB), AP = .5;
  const down = { own: R, over: .035 };
  F.part("tisch", tt(.06), td(.05));
  const top = F.lift(R, HT, tt(.10), td(.08), { over: .02 });
  F.poly(top, [[X0, ZF], [X1, ZF], [X1, ZB], [X0, ZB]], DESK, .5);
  const lt = tt(.10 + .08 * .55), TD = td(.08);
  for (const [p, q] of [[X0, X0 + LW], [X1 - LW, X1]]) {
    K.rect(K.panel(top, [p, ZF], [q, ZF], [0, 1], lt, TD, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [p, ZB], [q, ZB], [0, -1], lt + td(.004), TD, -Q, down), 0, 0, LW, HT, LEG);
  }
  // Stirnseiten der Beine: liegen vor dem Abklappen flach nach außen, um die Beinlänge über die Tischkanten hinaus (Runde 4: rechts bis über den Fensterrand). Im Breitbild bleiben sie
  // dabei unsichtbar (eigener Bewegungszustand statt dem der gehobenen Platte, ohne Schnitt- und Falzlinien: flach liegendes Papier hat die Farbe der Seite) und erscheinen erst beim Abklappen
  // (sie klappen dazu schnell an und langsam aus: wenn ihre Kanten erscheinen, im ersten Siebtel ihres Fensters, stehen sie schon steil, statt waagerecht über den Fensterrand zu ragen)
  // Runde 6b: am Handy ebenso (vorher lagen sie dort bei pan .3 … .4 flach über die Ränder des Feldes hinaus)
  const stirn = t => ({ ...down, fresh: true, nocut: true, nofold: true, fn: b => { const x = clamp((b - t) / TD, 0, 1); return 1 - (1 - x) ** 5; } });
  K.rect(K.panel(top, [X0, ZF], [X0, ZF - LW], [-1, 0], lt + td(.002), TD, -Q, stirn(lt + td(.002))), 0, 0, LW, HT, LEG);
  K.rect(K.panel(top, [X0, ZB + LW], [X0, ZB], [-1, 0], lt + td(.012), TD, -Q, stirn(lt + td(.012))), 0, 0, LW, HT, LEG);
  K.rect(K.panel(top, [X1, ZF], [X1, ZF - LW], [1, 0], lt + td(.002), TD, -Q, stirn(lt + td(.002))), 0, 0, LW, HT, LEG);
  K.rect(K.panel(top, [X1, ZB + LW], [X1, ZB], [1, 0], lt + td(.012), TD, -Q, stirn(lt + td(.012))), 0, 0, LW, HT, LEG);
  K.rect(K.panel(top, [X0 + LW, ZF], [X1 - LW, ZF], [0, 1], lt + td(.01), td(.075), -Q, down), 0, 0, X1 - X0 - 2 * LW, AP, LEG);

  // Arbeitsplätze: der gemeinsame Monitor (monitor.js) mit heller, leerer Anzeige; die Seite des Platzes geht im Ereignis seines Halts an. Platzset davor.
  const HALTE = ["agentur", "unternehmen", "team"], vorher = { agentur: Z.tisch, unternehmen: Z.agentur, team: Z.unternehmen };
  const PX = 400, matDecal = (xk, on, kb) => K.onFlat(top, K.decal(Math.round(1.9 * PX), Math.round(.9 * PX), matDraw(kb), 1.9, .9, on, .02), xk, z(.78));
  F.part("monitore", tt(.07), td(.05));
  G.platz.forEach((xk, i) => {
    const t0 = .17 + .008 * i;
    const m = monitorBau(K, { par: top, x: xk, z: z(G.MZ), breite: G.DXM, neigung: .1, px: PX,
      zeit: { fuss: [tt(t0 - .03), td(.05)], hals: [tt(t0 - .01), td(.07)], schirm: [tt(t0 + .04), td(.07)], rahmen: [tt(t0 + .06), td(.03)] } });
    const A = m.anzeige, schirm = K.decal(Math.round(A.w * PX), Math.round(A.h * PX), SCREENS[i], A.w, A.h, 0, .01), b0 = vorher[HALTE[i]], b1 = Z[HALTE[i]];
    schirm.sched = b => sm(win(b, b0, b1) * 1.2 - .1);                    // geht über fast den ganzen Schritt des Platzes an
    m.aufsetzen(schirm, .02);
    matDecal(xk, tt(.20 + .01 * i), i === 1);
  });

  // Schreibtischdinge (schreibtisch.js, helle Papiertöne, kein Text): je Platz eine andere Mischung (wie die Szene; die Deko gilt hier, K.schlicht nicht)
  const HELL = {
    lampe: { base: "#c5c8cd", baseTop: "#d3d6db", stem: "#c9ccd1", shade: "#e7eaef" },
    becher: { side: "#cdcfd5", top: "#9fa1a6", pens: ["#f1f3f9", "#bfc1c7", "#dadde2", "#dfe2e7"] },
    pflanze: { pot: "#c9ccd1", soil: "#8d9096", leaves: ["#b4c3d8", "#c6d2e4"] }              // Blätter im Grau-Blau der Seite (die Szene: Oliv)
  };
  const [P1, P2, P3] = G.platz, ZM = z(.78), KD = Object.create(K, { schlicht: { value: false } }), o = ([a, d]) => [tt(a), td(d)];
  dtPflanze(KD, { top, cx: X0 + .4, cz: z(-.75), t: o([.20, .05]), tl: o([.245, .04]), tag: "d1pflanze", tagL: "d1blaetter", col: HELL.pflanze });
  dtTasse(KD, { top, cx: P1 - .85, cz: ZM - .1, t: o([.235, .045]), th: o([.275, .02]), tag: "d1tasse", tagH: "d1henkel" });
  dtTastatur(K, { top, x0: P1 - .56, x1: P1 + .56, z0: ZM - .22, z1: ZM + .22, t: o([.245, .035]), tag: "d1tastatur" });
  dtMaus(K, { top, cx: P1 + .86, cz: ZM + .02, t: o([.25, .025]), tag: "d1maus" });
  dtLampe(KD, { top, cx: (P1 + P2) / 2 + (N ? .05 : .1), cz: z(-.2), tb: o([.24, .025]), ts: o([.255, .045]), ta: o([.30, .03]), tsh: o([.328, .03]), tag: "d2lampe", col: HELL.lampe });
  dtMaus(K, { top, cx: P2 + .82, cz: ZM + .02, t: o([.265, .025]), tag: "d2maus" });
  // Breitbild: Tasse rechts neben dem dritten Platz, Stiftebecher in der Lücke zwischen zweitem und drittem Monitor: ohne die Bildschirme zu überdecken (25.11.2026); Handy wie vorher
  dtTasse(KD, { top, cx: N ? (P2 + P3) / 2 : P3 + .7, cz: N ? z(.15) : ZM - .1, t: o([.28, .045]), th: o([.32, .02]), tag: "d3tasse", tagH: "d3henkel" });
  dtBecher(KD, { top, cx: N ? P3 - .95 : (P2 + P3) / 2, cz: ZM - .08, t: o([.30, .045]), tp: o([.34, .025]), tag: "d3becher", tagP: "d3stifte", col: HELL.becher });
  dtTastatur(K, { top, x0: P3 - .56, x1: P3 + .56, z0: ZM - .22, z1: ZM + .22, t: o([.305, .035]), tag: "d3tastatur" });
  dtPflanze(KD, { top, cx: X1 - .4, cz: z(-.75), t: o([.285, .05]), tl: o([.325, .04]), tag: "d3pflanze", tagL: "d3blaetter", col: HELL.pflanze });

  // Konstruktionsphase: Gerüst vor dem Aufstehen, Bleistiftspur (wie Werdegang)
  F.geruest({ tags: ["rahmen"], t0: .02, t1: .075, du: .02, a: .5 });
  F.geruest({ tags: ["tisch"], t0: tt(.04), t1: tt(.10), du: .02, a: .5 });
  F.spur({ tags: ["rahmen", "tisch"], a: .3 });

  // weiche Schatten unter Tor und Tisch, sobald sie stehen (die Seite ist der Boden)
  K.schatten(XG - FO, XG + FO, ZH - BZ, ZH + BZ, b => sm((b - .06) / .08) * .7 * weg(b));
  // Reparaturrunde 3 (K9, 23.11.2026: unter dem Tisch lag ein breiter blauer Teppich, breiter und satter als jeder andere Schatten der Seite): die Platte steht hoch auf Beinen, man sieht
  // den ganzen Schatten statt nur seines Saums wie unter Treppe, Geräten und Brettern; darum kleiner als die Platte (TISCH_SCHATTEN.rand rundum ein, hinten tiefer) und blasser (a)
  const SCH = TISCH_SCHATTEN;
  K.schatten(X0 + SCH.rand, X1 - SCH.rand, ZB + SCH.hinten, ZF - SCH.rand, b => SCH.a * sm((b - tt(.12)) / td(.15)));
  return { G };
}
