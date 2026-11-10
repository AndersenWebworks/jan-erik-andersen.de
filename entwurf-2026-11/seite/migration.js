// Szene „migration“ (Szene 2 im Bogen „Leben einer Website“): Modernisierung und Migration, Beleg CASARO Textil. Drehbuch: konzept/drehbuecher/2-migration.md; Texte: inhalt/migration.js;
// Bildschirme: migration-schirme.js; Haltepunkte: werkzeug/haltepunkte/migration.mjs. Gehört der Szene migration (SZENENBAU.md, Parallelbau).
// Übersetzt aus dem Bestand modernisierung.js (Bogen, Überschrift als Lettern, Röhrenmonitor als Keilgehäuse mit Glas und Lüftungsschlitzen, Flachbildschirm aus Fuß, Hals und Schirm,
// fünf wandernde Bausteine mit Flug, Wendung und Einrasten, Zurückklappen des Röhrenmonitors, Gerüst und Bleistiftspur). Die Pakete aus shop.js entfallen
// (Drehbuch, Abschnitt 3: kein Warenkorb, keine Kauffunktion; Karton und Brücke gehören zur Szene Shops).
//
// Vier Halte (Prinzip HALTEPUNKTE ZUERST, SZENENBAU.md):
//  1 satz  Überschrift „Modernisierung und Migration“ steht auf, Bastellinien beider Geräte zeichnen sich, der Leistungssatz druckt sich vorn auf den Bogen. Der Aufbau läuft auf dem Flug
//          in die Szene (Bauzustand b 0 → .12, kern.js bOf: „Flug in die Szene: sie beginnt sich schon aufzubauen“), weil der erste Halt t 0 hat und dort keine Ereigniszeit hat.
//  2 alt   Röhrenmonitor klappt auf, die Katalogseite (PDF, „Seite 7 von 80“) blendet ein, der Zeiger kringelt drei Stellen in Tintenfarbe. Bildunterschrift auf einem Pult vor dem Gerät.
//  3 mit   Flachbildschirm klappt hoch, die fünf Bausteine heben sich ab, drehen sich (alte → neue Gestaltung), wandern hinüber und rasten ein. Bildunterschrift auf einem Pult.
//  4 neu   Onlinekatalog (HTML): Suchfeld, Anmeldung und Filterleiste zeichnen sich, der Zeiger wählt eine Farbe, die Kacheln filtern sich, Händlerpreis wird freigegeben; danach legt
//          sich der Röhrenmonitor flach und der Schlusstext druckt sich auf das Pult vor dem Flachbildschirm („schreiben Sie mir“ ist der Link zur Szene Kontakt).
// Danach läuft der Punkt ohne Halt aus dem Fuß des Flachbildschirms (Datenimpuls, Zierfigur Treppe) zum Ausgang der Insel; die Schiene übernimmt.
// Breitbild: Röhrenmonitor links, Flachbildschirm rechts. Hochkant: hintereinander (Röhrenmonitor hinten, Flachbildschirm vorn), eigene Gerätemaße und Bildschirmentwürfe.
import { tronWeg } from "./tron.js";
import { TEXTE as T, SCHIRM as SC } from "./inhalt/migration.js";
import { migrationSchirme, altLage, neuLage, altBlock, neuBlock, ALT, NEU, KEYS, malen } from "./migration-schirme.js";

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// Bauzustand b je Halt (Rezept: werkzeug/haltepunkte/migration.mjs, Feld b): satz .12, alt .30, mit .62, neu 1. Im Ereignis eines Halts läuft b gleichmäßig mit der Ereigniszeit e.
export const BZ = { satz: .12, alt: .30, mit: .62, neu: 1 };

export default function (K) {
  const { F, R, V, Q, sm, mech, win, clamp, THREE, narrow: N } = K;
  const fmt = N ? "n" : "d";
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BODY = c3("#d7dadf"), FRONTC = c3("#cdd0d5"), FACE = c3("#f3f6fb"), METAL = c3("#d4d7dc"), PULT = c3("#eef0f4");
  const e2b = (halt, prev, e) => BZ[prev] + (BZ[halt] - BZ[prev]) * e;           // Ereignisanteil e des Halts → Bauzustand
  const PRINT_L = .014;                                                          // Abstand der Drucke zur Fläche (kern.js, PRINT_LIFT)

  // ---------- Maße ----------
  // Röhrenmonitor: Keilgehäuse (vorn hoch, hinten niedrig), Frontwand = Bildschirm mit Kinn. Die Anzeige hat das Seitenverhältnis der Entwurfsfläche (migration-schirme.js, ALT).
  // Hochkant steht er hochformatig (die A5-Seite füllt die Anzeige, Erik 04.11.2026 zum Monitor der Eröffnung: am Handy hochkant statt verkleinertem Querformat).
  const CW = N ? 3.2 : 3.5, ISX = N ? .3 : .36, TOPI = .22, CHIN = N ? .8 : .76, DW = CW - 2 * ISX, DH = DW * ALT[fmt].H / ALT[fmt].W, CHT = TOPI + DH + CHIN, HB = N ? 1.6 : 1.5, DEP = N ? 2.4 : 1.8;
  const CX = N ? 0 : -2.6, X0 = CX - CW / 2, X1 = CX + CW / 2, ZF = N ? -2.6 : 1.2;
  // Flachbildschirm: Fuß, Hals, Schirm mit Kinn; der Schirm neigt sich zurück (LEAN), damit er am Halt „neu“ der Kamera von schräg oben zugewandt ist (Schrift im Bild ≥ 15 px)
  const XN = N ? 0 : 4.7, ZFB = N ? 3.2 : .25, NH = .8, NW = .34, FW = 1.5, DX = N ? 2.5 : 4.2, DY = DX * NEU[fmt].H / NEU[fmt].W, CH = N ? .45 : .55, BZB = .05, SW = DX + .2, SL = CH + DY + .08;
  const LEAN = N ? .5 : .45;
  const U = x => x + NW / 2;
  // Überschrift, Leistungssatz: Lage auf dem Bogen
  const HZ = N ? 11.3 : 6.6, HCX = N ? 0 : -.6, HW = N ? 3.0 : 8.4;
  const SATZ = N ? { x: 0, z: 12.12, e: .2 } : { x: -.6, z: 7.85, e: .3 };

  // ---------- Bogen ----------
  K.sheet(...(N ? [-5.5, 5.5, -11, 16] : [-8.4, 10.8, -6.6, 9.4]));

  // ---------- Überschrift: Lettern stehen aus dem Bogen auf (am Anflug), legen sich beim Aufklappen des Röhrenmonitors (Halt 2) zurück, ihr Abdruck bleibt ----------
  const HEAD = T.ueberschrift[fmt], HE = HW / K.measure(HEAD, { font: "serif" }).tw;
  const head = K.word(HEAD, HE, HCX - HW / 2, HZ, .004, .01, { font: "serif", foot: 1, clock: "b", on: .004, over: .05, align: "center",
    imprint: { fill: "#edeff5", col: "#c9cbd1", line: 2.2, closeB: .01 } });
  head.node.dn = { t0: .125, d: .03 };
  head.sched = b => sm((b - .004) / .01) * (1 - sm((b - .14) / .02));

  // ---------- Leistungssatz: Druck vorn auf dem Bogen (Halt 1), verblasst beim Aufklappen des Röhrenmonitors ----------
  const satz = K.print(T.satz.zeilen[fmt], SATZ.e, .055, { lh: N ? 1.14 : 1.3, align: "center", fade: .03, off: .14 });
  K.onFlat(R, satz, SATZ.x, SATZ.z);

  // ---------- Röhrenmonitor ----------
  F.part("crt", .016, .05);
  // Aufklappen im Ereignis des Halts „alt“ (e 0 … .33), Zurückklappen im Ereignis des Halts „neu“ (e .55 … .85)
  const crt = K.box(R, X0, X1, ZF, ZF - DEP, CHT, e2b("alt", "satz", 0), (BZ.alt - BZ.satz) * .33, { col: BODY, fcol: FRONTC, hf: CHT, hb: HB, over: .05 });
  const PX = 300;
  const glass = K.decal(Math.round(CW * PX), Math.round(CHT * PX), (x, W, H) => {
    const k = W / CW;
    x.fillStyle = ink(.07); rr(x, (ISX - .11) * k, (TOPI - .11) * k, (DW + .22) * k, (DH + .22) * k, .2 * k); x.fill();
    x.strokeStyle = ink(.28); x.lineWidth = 3; rr(x, (ISX - .11) * k, (TOPI - .11) * k, (DW + .22) * k, (DH + .22) * k, .2 * k); x.stroke();
    x.fillStyle = "#3a3d42"; rr(x, ISX * k, TOPI * k, DW * k, DH * k, .1 * k); x.fill();
    x.strokeStyle = ink(.6); x.lineWidth = 4; rr(x, ISX * k, TOPI * k, DW * k, DH * k, .1 * k); x.stroke();
    x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 5; x.lineCap = "round";
    x.beginPath(); x.arc((ISX + .3) * k, (TOPI + .3) * k, .18 * k, Math.PI * 1.05, Math.PI * 1.5); x.stroke();
    const cy = (CHT - CHIN / 2) * k;
    for (const cx of [CW - .55, CW - .3]) {
      x.strokeStyle = ink(.5); x.lineWidth = 3.5; x.beginPath(); x.arc(cx * k, cy, .1 * k, 0, Math.PI * 2); x.stroke();
      x.lineWidth = 3; x.beginPath(); x.moveTo(cx * k, cy - .02 * k); x.lineTo(cx * k + .035 * k, cy - .075 * k); x.stroke();
    }
    x.strokeStyle = ink(.26); x.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo((CW - .67 + i * .12) * k, cy + .19 * k); x.lineTo((CW - .67 + i * .12) * k, cy + .25 * k); x.stroke(); }
  }, CW, CHT, -1);
  K.onPanel(crt.fr, glass, CW / 2, CHT / 2, -1);
  const vent = K.decal(Math.round(CW * PX), Math.round(crt.topL * PX), (x, W) => {
    const k = W / CW; x.strokeStyle = ink(.3); x.lineWidth = 3.5; x.lineCap = "round";
    for (let r = 0; r < 7; r++) {
      const y = (crt.topL - .4 - r * .14) * k;
      for (const [a, b] of [[.45, 1.5], [CW - 1.5, CW - .45]]) { x.beginPath(); x.moveTo(a * k, y); x.lineTo(b * k, y); x.stroke(); }
    }
  }, CW, crt.topL, -1);
  K.onPanel(crt.top, vent, CW / 2, crt.topL / 2, -1);
  // Zurücklegen (Halt 4, e .55 … .85): Rückwand zuerst, dann Deckel, Seiten, zuletzt die Frontwand (sie liegt dann mit der Innenseite nach oben vor dem Gerät)
  const DN = e2b("neu", "mit", .55), DD = (BZ.neu - BZ.mit) * .1;
  crt.bk.dn = { t0: DN, d: DD }; crt.top.dn = { t0: DN + DD * .4, d: DD }; crt.lf.dn = { t0: DN + DD * .55, d: DD }; crt.rt.dn = { t0: DN + DD * .65, d: DD };
  crt.fr.dn = { t0: DN + DD * 1.1, d: DD * 1.5 };

  // ---------- Flachbildschirm: Fuß, Hals, Schirm (Halt 3, e 0 … .22) ----------
  F.part("neu", .03, .05);
  const b3 = e => e2b("mit", "alt", e);
  const foot = K.slab(R, XN - FW / 2, XN + FW / 2, ZFB + NH, ZFB, .04, b3(0), b3(.08) - b3(0), { col: METAL, top: METAL, walls: "lrb" });
  const neck = K.panel(foot, [XN - NW / 2, ZFB], [XN + NW / 2, ZFB], [0, 1], b3(.03), b3(.12) - b3(.03), Q, { over: .04 });
  K.P(neck, [[0, 0], [NW, 0], [NW, NH], [0, NH]], METAL, [.5, .5, 0, .5]);
  const scr = K.panel(neck, neck.uv(0, NH), neck.uv(NW, NH), [0, 1], b3(.08), b3(.22) - b3(.08), LEAN, { own: R, over: .3 });
  const uL = -SW / 2 + NW / 2, uR = SW / 2 + NW / 2;
  K.P(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]], FACE, [.5, 0, .5, .5, .5, .5]);
  const PXU = 300;
  const bezel = K.decal(Math.round(SW * PXU), Math.round(SL * PXU), (x, W, H) => {
    const k = W / SW, bz = BZB * k, X = (SW - DX) / 2 * k, Y = (SL - CH - DY) * k, w = DX * k, h = DY * k;
    x.fillStyle = ink(.84); rr(x, X - bz, Y - bz, w + 2 * bz, h + 2 * bz, bz * .5); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(X, Y, w, h);
  }, SW, SL, b3(.15), .03);
  K.onPanel(scr, bezel, U(0), SL / 2, -1);

  // ---------- Bildunterschriften auf Pulten (Halte alt und mit, hochkant auch neu) ----------
  // Pult: ein Streifen aus dem Bogen, Scharnier an seiner Unterkante, liegt in Ruhe davor (+z) und stellt sich über die Senkrechte hinaus zurückgeneigt auf (lean): die Schrift steht der Kamera
  // des Halts zugewandt (kein flaches Lesen von schräg oben). Es legt sich wieder, wenn der nächste Text an anderer Stelle steht. Hochkant trägt ein Pult vor dem Flachbildschirm nacheinander
  // die Texte der Halte mit und neu, im Breitbild das Pult der Fahrt mit ebenso (der Text von Halt 4 steht dort statt auf der liegenden Frontwand: neben dem Flachbildschirm wäre die
  // Bildbreite so groß, dass die Schrift des Onlinekatalogs unter 15 px fiele; hochkant wäre er hinter dem stehenden Flachbildschirm verdeckt).
  const bAlt = e => e2b("alt", "satz", e), bNeu = e => e2b("neu", "mit", e);
  const PULTE = N ? [
    { x0: -1.15, x1: 1.15, z: 1.35, h: 1.5, lean: .35, auf: bAlt(.3), d: (BZ.alt - BZ.satz) * .12, ab: b3(.02), texte: [{ zeilen: T.alt.zeilen.n, e: .135 }] },
    { x0: -2.0, x1: 2.0, z: 7.8, h: 2.0, lean: .9, auf: b3(.25), d: (BZ.mit - BZ.alt) * .08, ab: bNeu(.02), texte: [{ zeilen: T.mit.zeilen.n, e: .23 }] },
    // schmal: der Flachbildschirm dahinter bestimmt die Bildbreite (Schrift auf dem Bildschirm ≥ 15 px)
    { x0: -1.4, x1: 1.4, z: 5.6, h: 2.15, lean: .42, auf: bNeu(.55), d: (BZ.neu - BZ.mit) * .08, ab: null, texte: [{ zeilen: T.neu.zeilen.n, e: .14, an: bNeu(.88), link: true }] }
  ] : [
    { x0: -4.6, x1: -.6, z: 4.2, h: .72, lean: .2, auf: bAlt(.3), d: (BZ.alt - BZ.satz) * .12, ab: b3(.02), texte: [{ zeilen: T.alt.zeilen.d, e: .09 }] },
    // trägt nacheinander die Texte der Halte mit und neu (Schlusstext mit dem Link)
    { x0: 2.3, x1: 7.1, z: 4.2, h: 1.5, lean: .75, auf: b3(.25), d: (BZ.mit - BZ.alt) * .08, ab: null, texte: [{ zeilen: T.mit.zeilen.d, e: .14, aus: bNeu(.02) }, { zeilen: T.neu.zeilen.d, e: .13, an: bNeu(.88), link: true }] }
  ];
  F.part("pulte", .02, .04);
  // Link „schreiben Sie mir“: roter Unterstrich und unsichtbare Trefferfläche über genau diesen Worten (Lage aus der gemessenen Zeile; der Druck ist linksbündig).
  // vz: Richtung, in der v auf der Fläche wächst, gemessen in „oben“ der Schrift (+1 Pult, −1 liegende Frontwand)
  const linkAuf = (nd, pr, zeilen, e, uC, vC, side, q, vz, on, lift) => {
    const zi = zeilen.findIndex(s => s.includes(T.neu.link)), s = zeilen[zi], vor = s.slice(0, s.indexOf(T.neu.link));
    const wv = K.measure([vor], {}).tw * e, wl = K.measure([T.neu.link], {}).tw * e, lh = 1.28 * e;
    const x0 = -pr.w / 2 + pr.t.padX * e + wv, yb = pr.h / 2 - pr.t.padY * e - .94 * e - zi * lh;
    const ul = K.decal(256, 16, (x, W, H) => { x.fillStyle = "#d40235"; x.fillRect(0, H * .3, W, H * .4); }, wl, e * .06, on, .03);
    const ziel = K.decal(8, 8, () => {}, wl + .06, e * 1.25, on, .03);
    K.onPanel(nd, ul, uC + x0 + wl / 2, vC + vz * (yb - e * .14), side, q, lift + .001);
    K.onPanel(nd, ziel, uC + x0 + wl / 2, vC + vz * (yb + e * .32), side, q, lift + .002);
    K.link(ziel, T.neu.ziel);
    if (ul.off === undefined && pr.off !== undefined) { ul.off = pr.off; ziel.off = pr.off; }
  };
  for (const P of PULTE) {
    const L = P.x1 - P.x0, nd = K.panel(R, [P.x0, P.z], [P.x1, P.z], [0, 1], P.auf, P.d, Q + P.lean, { over: .03 });
    if (P.ab !== null) nd.dn = { t0: P.ab, d: P.d };
    K.P(nd, [[0, 0], [L, 0], [L, P.h], [0, P.h]], PULT, .5);
    for (const X of P.texte) {
      const on = X.an !== undefined ? X.an : P.auf + P.d * .9, off = X.aus !== undefined ? X.aus : P.ab !== null ? P.ab : undefined;
      const pr = K.print(X.zeilen, X.e, on, { lh: X.link ? 1.28 : 1.3, align: X.link ? "left" : "center", fade: .02, ...(off !== undefined ? { off } : {}) });
      K.onPanel(nd, pr, L / 2, P.h / 2, -1);
      if (X.link) linkAuf(nd, pr, X.zeilen, X.e, L / 2, P.h / 2, -1, null, 1, on, PRINT_L);
    }
  }

  // ---------- Bildschirme: HTML am Halt, Textur unterwegs (migration-schirme.js) ----------
  const crtPlugX = X0 - .06;                  // Stecker an der linken unteren Ecke der Frontwand (außerhalb des Bereichs, den die Wände beim Auf- und Zuklappen überstreichen)
  const S = migrationSchirme(K, {
    alt: { nd: crt.fr, u: ISX + DW / 2, v: CHIN + DH / 2, w: DW, h: DH },
    neu: { nd: scr, u: U(0), v: CH + DY / 2, w: DX, h: DY },
    plugAlt: [0], plugNeu: NEU[fmt].W / 2
  });

  // ---------- Bausteine: heben ab, drehen sich (alte → neue Gestaltung), wandern hinüber und rasten ein (Halt 3) ----------
  // Je Baustein zwei Papierstücke Rücken an Rücken (vorn alt, hinten neu), Lage aus Ankern an der alten Frontwand bzw. am neuen Schirm (F.attach). Flugbahn wie im Bestand: weg vom
  // Bildschirm und etwas nach oben, Wendung in der Mitte, kleines Überschwingen beim Einrasten. Sichtbar, solange die Seite im Röhrenmonitor steht, bis der Endzustand des Onlinekatalogs
  // die Bausteine ersetzt (Halt 4, e .5; das HTML deckt dort alles).
  const LIFT = .03, AL = altLage(fmt), NL = neuLage(fmt), kA = DW / AL.W, kN = DX / NL.W;
  const poseOf = (nd, u, v) => { const o = new THREE.Object3D(); F.attach(nd, o, nd.uv(u, v), nd.n, -1, LIFT); return o; };
  const sichtbar = () => S.seiteAn() && !S.endzustand() ? 1 : 0;
  const FL = { kopf: .25, bild: .36, text: .47, karten: .58, bar: .69 }, FD = .18;
  const BEW = N ? { kopf: [.5, .9], bild: [.6, 1.3], text: [.5, .8], karten: [.5, 1.1], bar: [.5, 1.0] } : { kopf: [.75, 1.3], bild: [.8, 1.8], text: [.75, 1.1], karten: [.75, 1.6], bar: [.75, 1.4] };
  const SEITE = N ? -1.6 : 0;               // hochkant schwenken die Bausteine zur Seite aus (links; der Weg des Punktes liegt rechts)
  const tmp = { pa: new THREE.Vector3(), pb: new THREE.Vector3(), qa: new THREE.Quaternion(), qb: new THREE.Quaternion(), s: new THREE.Vector3(), q: new THREE.Quaternion(), p: new THREE.Vector3(), n: new THREE.Vector3() };
  const flipY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  for (const key of KEYS) {
    const BA = AL.bloecke[key], BN = NL.bloecke[key], wA = BA.w * kA, hA = BA.h * kA, wN = BN.w * kN, hN = BN.h * kN, sc = 3;
    const A = K.decal(Math.round(BA.w * sc), Math.round(BA.h * sc), (x, W, H) => { x.save(); x.scale(W / BA.w, H / BA.h); malen(x, altBlock(fmt, key)); x.restore(); }, wA, hA, -1);
    const B = K.decal(Math.round(BN.w * sc), Math.round(BN.h * sc), (x, W, H) => { x.save(); x.scale(W / BN.w, H / BN.h); malen(x, neuBlock(fmt, key)); x.restore(); }, wN, hN, -1);
    const g = new THREE.Group();
    A.mesh.position.z = .004; B.mesh.rotation.y = Math.PI; B.mesh.position.z = -.004;
    A.mesh.renderOrder = B.mesh.renderOrder = 4;                   // nach den Bildschirmen (renderOrder 3), die ohne Tiefe gezeichnet werden
    g.add(A.mesh, B.mesh); K.add(g);
    A.sched = B.sched = () => sichtbar();
    const poseA = poseOf(crt.fr, ISX + (BA.x + BA.w / 2) * kA, CHIN + DH - (BA.y + BA.h / 2) * kA), poseB = poseOf(scr, U(-DX / 2 + (BN.x + BN.w / 2) * kN), CH + DY - (BN.y + BN.h / 2) * kN);
    const t0 = b3(FL[key]), d = b3(FL[key] + FD) - t0, [hover, rise] = BEW[key];
    K.anim(b => {
      g.visible = sichtbar() > 0 || A.mat.opacity > .001;
      if (!g.visible) return;
      poseA.matrix.decompose(tmp.pa, tmp.qa, tmp.s); poseB.matrix.decompose(tmp.pb, tmp.qb, tmp.s);
      const k = win(b, t0, d), e = mech(k, .01), ka = clamp(k / .8, 0, 1), kr = sm(clamp((k - .08) / .62, 0, 1));
      tmp.q.copy(tmp.qa).slerp(tmp.qb.clone().multiply(flipY), kr);
      tmp.p.lerpVectors(tmp.pa, tmp.pb, e);
      tmp.n.set(0, 0, 1).applyQuaternion(tmp.qa);
      const arc = Math.sin(Math.PI * ka);
      tmp.p.addScaledVector(tmp.n, hover * arc).y += rise * arc; tmp.p.x += SEITE * arc;
      g.position.copy(tmp.p); g.quaternion.copy(tmp.q);
      // Größe: vorn alt → neu, hinten neu (Rücken an Rücken gleich groß, beim Wenden kein Sprung)
      A.mesh.scale.set(1 + (wN / wA - 1) * kr, 1 + (hN / hA - 1) * kr, 1); B.mesh.scale.set(wA / wN + (1 - wA / wN) * kr, hA / hN + (1 - hA / hN) * kr, 1);
    });
  }

  // ---------- Konstruktionsphase: Gerüst beider Geräte im Raum (Halt 1, auf dem Anflug), Bleistiftspur auf den Flächen ----------
  F.geruest({ tags: ["crt", "neu"], t0: .04, t1: .115, du: .025, a: .5, bAt: BZ.mit });
  F.spur({ tags: ["crt", "neu"], quiet: [crt.fr, scr], a: .3 });

  // ---------- Weg des Punktes (Tron: achsparallele Geraden und Viertelkreise, Radius ≥ TRON.R_MIN), auf der Kameraseite ----------
  // Eintritt im Eingang der Insel (start „eingang“, erste Strecke −z), am Rand an Überschrift, Satz und Pulten vorbei bis an die Scharnierkante des Röhrenmonitors, an ihr entlang zum
  // Stecker unten an der Frontwand (im Gerät ist der Punkt der Zeiger), Austritt rechts am Gehäuserand, an der Scharnierkante weiter (Breitbild) bzw. rechts nach vorn (hochkant) zum Fuß
  // des Flachbildschirms, Stecker; nach Halt 4 als Datenimpuls aus dem Fuß (Marke „puls“), Zierfigur Treppe auf dem Bogen, zum Ausgang der Insel.
  const c0 = .035, RB = .5, RH = .15, zL = ZF + c0, yIn = .3;
  const WEG = (out, inn) => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
    const xi = inn[0], zi = inn[1], xo = out[0];
    // Breitbild: Eingang links, gerade nach hinten bis an die Scharnierkante. Hochkant: Eingang mittig vor dem Satz, dort links herum in die Gasse x −2,4.
    const vor = N ? [w(xi, c0, zi, { name: "eingang" }), w(xi, c0, 13.6, { r: RB }), w(-2.4, c0, 13.6, { r: RB }), w(-2.4, c0, zL, { r: RB })]
      : [w(xi, c0, zi, { name: "eingang" }), w(xi, c0, zL, { r: RB })];
    const A = [...vor, w(crtPlugX, c0, zL, { r: RH }), w(crtPlugX, yIn, zL, { name: "alt_in", aus: true, r: .09 }),
      w(X1 + .2, yIn, zL, { name: "alt_aus", an: true, r: .09 }), w(X1 + .2, c0, zL, { r: .09 })];
    if (!N) {
      // links am liegenden Schirm vorbei (zwischen ihm und dem Bereich, den die rechte Seitenwand des Röhrenmonitors beim Klappen überstreicht), hinter seinem Scharnier in den Fuß; Austritt rechts
      const zm = ZFB + NH / 2, xl = XN - SW / 2 - .06, xs = XN + FW / 2 + .06;
      return [...A, w(xl, c0, zL, { r: .15 }), w(xl, c0, zm, { r: .15 }), w(XN - FW / 2 - .05, c0, zm, { name: "mit_in", aus: true }), w(xs, c0, zm, { name: "puls", an: true }),
        w(xs + .8, c0, zm, { r: .2 }), w(xs + .8, c0, .15, { r: .2 }), w(xs + 1.4, c0, .15, { r: .2 }), w(xs + 1.4, c0, -.35, { r: .2 }), w(xo, c0, -.35, { r: RB }), w(xo, c0, out[1], { name: "ende" })];
    }
    const xr = 2.4, zm = ZFB + NH / 2, zv = ZFB + NH + .06;
    return [...A, w(xr, c0, zL, { r: RB }), w(xr, c0, zm, { r: RB }), w(FW / 2 + .03, c0, zm, { name: "mit_in", aus: true }), w(XN, c0, zm, { r: .1 }), w(XN, c0, zv, { name: "puls", an: true }),
      w(XN, c0, 4.35, { r: .2 }), w(2.8, c0, 4.35, { r: .2 }), w(2.8, c0, 3.95, { r: .2 }), w(3.6, c0, 3.95, { r: .2 }), w(3.6, c0, 3.55, { r: .2 }), w(xo, c0, 3.55, { r: RB }), w(xo, c0, out[1], { name: "ende" })];
  };

  return {
    fov: 32, fovN: 44,
    // Raster wie auf einer Schneidematte, zieht mit dem Anflug ein, verblasst vor dem Aufklappen
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: .004, wave: .0025, d: .04, out: .2 },
    // ohne Lesestellen (die Haltepunkte setzen die Kamera); die Schlüssel tragen nur den Bauzustand am Anfang und am Ende
    stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: BZ.mit, start: "eingang" }
  };
}
