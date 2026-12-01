// Die Modelle der Szene Schnittstellen (Beleg WBG Pooling), frei auf der Seite: Website-Bildschirm, Brett mit den Geräten Kundendaten, Bewerbungen und Warenwirtschaft, Kabel mit Steckern,
// das rote Zwischenstück vor der runden Buchse; auf dem zweiten Brett das Portal „Sales Center“, der Drehteller mit dem Produkt und die Login-Tafel mit Schloss und zwei Kabeln.
// Aus schnittstellen-raum.js der Szene (entwurf-2026-11/seite/, Stand 13.11.2026) übernommen: alle Modelle, ihre Bauzeiten in b (Uhr der Ereignisse: ablauf.js sstS), Kabel und Stecker,
// Gerüst und Bleistiftspur, die Bildschirme (schnittstellen-schirme.js; hier nur als Textur, die Geräte stehen auf der Seite kleiner als in der Welt).
// Weggelassen: die freie Schrift im Raum (Sätze, Kopf, Beleg, große Zeile) und die Schilder als Druck: die Texte stehen als HTML in der Seite, die Namen der Geräte als Schilder in der
// Linienebene der Bühne (seite.js, aus schilder unten). Ebenso Bogen, Raster und Weg des Punktes (die rote Linie zeichnet seite.js, buehne3d.js projiziert sie).
// Neu: zwei Bretter statt einem (lage.js SST), die Kabel der Login-Tafel laufen hinten über die Lücke zum ersten Brett; weiche Schatten unter Brettern und Bildschirm (K.schatten).
import * as THREE from "three";
import { tronWeg } from "./tron.js";
import { bildschirm, skizzenstil } from "./bildschirm.js";            // skizzenstil: Reparaturrunde 4, K12
import { monitor as monitorBau } from "./monitor.js";
import { WEBSITE, websiteLayout, PORTALF, portalLayout, LOGIN, loginLayout } from "./schnittstellen-schirme.js";
import { GERAETE } from "./inhalt/schnittstellen.js";
import { lageSst } from "./lage.js";
import { sstS as bS } from "./ablauf.js";

const ink = a => `rgba(48,48,51,${a})`;
const PI = Math.PI, ADSEITE = 1;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// Front eines Geräts (Druck, oben = Oberkante): Rahmen, Lüftungsschlitze, zwei Buchsen (schnittstellen.js)
function deviceFront(socks) {
  return (x, W, H, dw, dh) => {
    const s = W / dw, Y = v => (dh - v) * s;
    x.strokeStyle = ink(.34); x.lineWidth = 3; rr(x, .05 * s, .05 * s, W - .1 * s, H - .1 * s, .03 * s); x.stroke();
    x.strokeStyle = ink(.28); x.lineWidth = .026 * s; x.lineCap = "round";
    for (let r = 0; r < 3; r++) { const yy = Y(dh - .2 - r * .075); for (let c = 0; c < 9; c++) { const x0 = (.24 + c * (dw - .6) / 9) * s; x.beginPath(); x.moveTo(x0, yy); x.lineTo(x0 + .09 * s, yy); x.stroke(); } }
    for (const k of socks) {
      const cx = k.u * dw * s, cy = Y(.36);
      x.strokeStyle = ink(.6); x.lineWidth = 4;
      if (k.kind === "round") { x.beginPath(); x.arc(cx, cy, .15 * s, 0, PI * 2); x.stroke(); x.beginPath(); x.arc(cx, cy, .055 * s, 0, PI * 2); x.stroke(); }
      else { rr(x, cx - .2 * s, cy - .12 * s, .4 * s, .24 * s, .02 * s); x.stroke(); x.fillStyle = ink(.5); x.fillRect(cx - .13 * s, cy - .02 * s, .26 * s, .04 * s); }
      x.strokeStyle = ink(.3); x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy + .3 * s, .028 * s, 0, PI * 2); x.stroke();
    }
  };
}
function adapterFront(x, W, H, dw, dh) {
  const s = W / dw, cx = W / 2, cy = (dh - .36) * s;
  x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 4.5; rr(x, cx - .2 * s, cy - .12 * s, .4 * s, .24 * s, .02 * s); x.stroke();
  x.fillStyle = "rgba(255,255,255,.9)"; x.fillRect(cx - .13 * s, cy - .02 * s, .26 * s, .04 * s);
  x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2.5; x.strokeRect(.1 * s, .1 * s, W - .2 * s, H - .2 * s);
}

export async function modelle(K, fmt) {
  const { F, R, COL, Q, sm, mech, win, clamp } = K, N = fmt === "n";
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // Zwischenstück blau statt rot (in der Gesamtfassung ist Rot nur Punkt und Linie)
  const DEV = c3("#dde0e5"), DECK = c3("#eaedf2"), REDC = c3("#9db9df"), PLATE = c3("#e1e4e9");
  const WALL = c3("#d9dce1"), PROD = c3("#e6e9ee"), PRODT = c3("#f0f3f8"), BOARD = c3("#f3f6fb");
  const G = lageSst(fmt);
  const { M1X, DW, DH, DD, DEVX, SOCK, SWM, TR, LBW, LBH, BZF, BZB, BH, ZR, ZL, TZ, M2X, TX, LGX, BX0, BX1, B2X0, B2X1, sockX, FW, FD, IE, IB } = G;

  // ---------- Zeitplan (b), wie schnittstellen-raum.js; bd(halt, von, bis) = [Beginn, Dauer], bp = [Beginn, Ende], von und bis in Sekunden ab Ereignisbeginn ----------
  const bd = (h, a, c) => [bS(h, a), +(bS(h, c) - bS(h, a)).toFixed(4)], bp = (h, a, c) => [bS(h, a), bS(h, c)];
  const TT = {
    m1: { line: [.004, .03], foot: [.02, .03], neck: [.03, .04], scr: [.05, .04] },
    bd: { line: [.004, .03], lift: [.01, .05] },
    dev: { line: bd("geraete", .3, 1.3), fr: [.4, .8, 1.2].map(t => bS("geraete", t)), fe: [.9, 1.3, 1.7].map(t => bS("geraete", t)), en: [1.4, 1.8, 2.2].map(t => bS("geraete", t)) },
    m2: { line: [.02, .03], foot: [.06, .03], neck: bd("wbg", .1, .7), scr: bd("wbg", .4, 1.0) },
    lg: { line: [.04, .03], rise: [bS("login", .1), +(bS("login", .8) - bS("login", .1)).toFixed(4)] },
    cab1: { crm: bp("geraete", 1.8, 3.2), bew: bp("geraete", 2.3, 3.7), erp1: bp("geraete", 2.8, 4.2) },
    erp: { push: bp("erp", .3, 1.2), back: bp("erp", 1.3, 2.0), fr: bd("erp", 2.1, 2.7), sw: bd("erp", 2.4, 3.1), dk: bd("erp", 3.0, 3.7), erp2: bp("erp", 3.7, 4.8) },
    tt: { line: bd("wbg", .8, 1.4), walls: bS("wbg", .9), wstep: +(bS("wbg", .97) - bS("wbg", .9)).toFixed(4), wd: +(bS("wbg", 1.5) - bS("wbg", .9)).toFixed(4), plate: bd("wbg", 1.6, 2.4), prodLine: bd("wbg", 2.3, 2.7), prod: bd("wbg", 2.5, 3.3), spin: bd("wbg", 2.9, 4.0) },
    lg2: { buegel: bd("login", .9, 1.6), sf: bp("login", 1.7, 3.1), co: bp("login", 2.2, 3.6), haken: bd("login", 3.4, 4.0) }
  };
  let curB = 0;
  K.anim(b => { curB = b; });

  // ---------- Bildschirm: der gemeinsame Monitor (monitor.js) ----------
  function monitor(cx, zh, T, name, par, DX, DY) {
    F.part(name, T.line[0], T.line[1]);
    const mo = monitorBau(K, { par, x: cx, z: zh, breite: DX, hoehe: DY, kinn: .58, hals: .75, halsBreite: .34, fuss: FW, fussTiefe: FD, rand: { x: .2, y: .1 }, rahmen: .04, neigung: .1, px: 300,
      zeit: { fuss: T.foot, hals: T.neck, schirm: T.scr, rahmen: [T.scr[0] + T.scr[1] * .6, .03] } });
    return { neck: mo.neck, scr: mo.scr, NW: .34, CH: .58, DX, DY };
  }
  const flaeche = (nd, u, v, side, q) => pr => K.onPanel(nd, pr, u, v, side, q, .012);

  // ---------- Zwei Bretter: Platte mit Zarge ringsum, hebt sich parallel aus dem Papier ----------
  const BRDC = c3("#dde0e5"), ZARC = c3("#d7d9df");
  function brett(tag, x0, x1, t) {
    F.part(tag, TT.bd.line[0], TT.bd.line[1]);
    const op = { over: .04 }, W = x1 - x0;
    const zarge = K.panel(R, [x0, BZF], [x1, BZF], [0, 1], t[0], t[1], Q, op);
    K.rect(zarge, 0, 0, W, BH, ZARC);
    K.rect(K.panel(R, [x0, BZB], [x1, BZB], [0, -1], t[0], t[1], Q, op), 0, 0, W, BH, ZARC);
    K.rect(K.panel(R, [x0, BZF], [x0, BZB], [-1, 0], t[0], t[1], Q, op), 0, 0, BZF - BZB, BH, ZARC);
    K.rect(K.panel(R, [x1, BZF], [x1, BZB], [1, 0], t[0], t[1], Q, op), 0, 0, BZF - BZB, BH, ZARC);
    const top = F.lift(R, BH, t[0], t[1], { over: .04 });
    F.poly(top, [[x0, BZF], [x1, BZF], [x1, BZB], [x0, BZB]], BRDC, .5);
    return { top, zarge };
  }
  const B1 = brett("brett", BX0, BX1, TT.bd.lift), B2 = brett("brett2", B2X0, B2X1, [TT.bd.lift[0] + .006, TT.bd.lift[1]]);
  const BOARD_T = B1.top, BOARD2_T = B2.top;

  // ---------- Website-Bildschirm (Halt geraete) ----------
  const m1 = monitor(M1X, 0, TT.m1, "m1", R, SWM - .4, (SWM - .4) / 1.6);

  // ---------- Geräte: Front steht auf, Deckel klappt nach hinten; die Namen stehen als Schilder über den Geräten (seite.js, Lage und Zeit aus schilder) ----------
  F.part("geraete", TT.dev.line[0], TT.dev.line[1]);
  const schilder = [];
  function device(i, label, socks) {
    const x0 = DEVX[i], tFr = TT.dev.fr[i], tFront = TT.dev.fe[i];
    // Breitbild, Prüfung 01.12.2026 (M5): die rechte Wand der Warenwirtschaft lag bis zu ihrem Aufstehen flach rechts neben dem Gerät und ragte 1,2 Einheiten über die Brettkante hinaus
    // (am Halt vorspann ein halbdurchsichtiger Balken bis an den Fensterrand). Sie ist jetzt erst kurz vor ihrem Aufstehen da (opt.vor wie die Hallen der Shops) und klappt aus dem Brett auf.
    // Handy unverändert (dort steht die Warenwirtschaft am Halt vorspann nicht im Bild).
    const rechtsSpaet = i === IE && !N;
    const dk = TT.dev.en[i] - tFr, bx = K.box(BOARD_T, x0, x0 + DW, 0, -DD, DH, tFr, dk, { col: DEV, roof: DECK, over: .05, walls: i === 0 ? "fbr" : rechtsSpaet ? "fbl" : "fblr" });
    if (i === 0) K.P(K.panel(BOARD_T, [x0, 0], [x0, -DD], [1, 0], tFr + dk * .12, dk * .55, Q, { over: .05 }), [[0, 0], [DD, 0], [DD, DH], [0, DH]], DEV);
    if (rechtsSpaet) K.P(K.panel(BOARD_T, [x0 + DW, 0], [x0 + DW, -DD], [1, 0], tFr + dk * .12, dk * .55, Q, { over: .05, vor: .002 }), [[0, 0], [DD, 0], [DD, DH], [0, DH]], DEV);
    K.onPanel(bx.fr, K.decal(Math.round(DW * 300), Math.round(DH * 300), (x, W, H) => deviceFront(socks)(x, W, H, DW, DH), DW, DH, tFront), DW / 2, DH / 2, -1);
    schilder.push({ text: label, p: [x0 + DW / 2, BH + DH, -DD], on: tFront + .01 });          // über der hinteren Oberkante
    return { fr: bx.fr, dk: bx.top, x0 };
  }
  const crm = device(0, GERAETE.crm, [{ u: SOCK[0], kind: "rect" }, { u: SOCK[1], kind: "rect" }]);
  const bew = device(IB, GERAETE.bew, [{ u: SOCK[0], kind: "rect" }, { u: SOCK[1], kind: "rect" }]);
  const erp = device(IE, GERAETE.erp, [{ u: SOCK[0], kind: "round" }, { u: SOCK[1], kind: "round" }]);

  // ---------- Rotes Zwischenstück vor der Buchse der Warenwirtschaft (Halt erp) ----------
  F.part("adapter", TT.erp.fr[0] - .01, .02);
  const AW = 1.5, AH = .68, AD = .68, ax = sockX(IE, 0), ax0 = ax - AW / 2, ax1 = ax + AW / 2;
  const adF = K.panel(BOARD_T, [ax0, AD], [ax1, AD], [0, -1], TT.erp.fr[0], TT.erp.fr[1], Q, { over: .06, lv: 2 });
  K.rect(adF, 0, 0, AW, AH, REDC);
  const adL = K.panel(BOARD_T, [ax0, 0], [ax0, AD], [1, 0], TT.erp.sw[0], TT.erp.sw[1], Q, { over: .06, lv: 1 });
  K.rect(adL, 0, 0, AD, AH, REDC);
  const adR = K.panel(BOARD_T, [ax1, AD], [ax1, 0], [-1, 0], TT.erp.sw[0] + .006, TT.erp.sw[1], Q, { over: .06, lv: 1 });
  K.rect(adR, 0, 0, AD, AH, REDC);
  const adB = K.panel(BOARD_T, [ax0, 0], [ax1, 0], [0, 1], TT.erp.sw[0] + .003, TT.erp.sw[1], Q, { over: .06, lv: 1 });
  K.rect(adB, 0, 0, AW, AH, REDC);
  const adD = K.panel(adF, adF.uv(0, AH), adF.uv(AW, AH), [0, -1], TT.erp.dk[0], TT.erp.dk[1], -Q, { lv: 3, over: .04, nocut: true });
  K.rect(adD, 0, 0, AW, AD, REDC);
  K.onPanel(adF, K.decal(Math.round(AW * 300), Math.round(AH * 300), (x, W, H) => adapterFront(x, W, H, AW, AH), AW, AH, TT.erp.fr[0]), AW / 2, AH / 2, ADSEITE);

  // ---------- Kabel mit Stecker, der vorn mitläuft ----------
  const PLUGL = .465;
  const MK = { tube: K.paperMaterial("#88898d"), body: K.paperMaterial("#4b4a4e"), neck: K.paperMaterial("#66686b"), prong: K.paperMaterial("#c1c4c9"),
    edge: new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .45, depthWrite: false }), gBody: new THREE.BoxGeometry(.345, .225, .3), gNeck: new THREE.BoxGeometry(.195, .15, .075), gProng: new THREE.BoxGeometry(.05, .03, .165) };
  MK.gEdge = new THREE.EdgesGeometry(MK.gBody);
  function cable(pts, stages, opt = {}) {
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", .5), TS = opt.ts || 200, RS = 8;
    const geo = new THREE.TubeGeometry(curve, TS, opt.r || .024, RS, false);
    const tube = K.add(new THREE.Mesh(geo, MK.tube)), plug = new THREE.Group();
    const body = new THREE.Mesh(MK.gBody, MK.body); body.position.set(0, 0, -.315);
    const neckp = new THREE.Mesh(MK.gNeck, MK.neck); neckp.position.set(0, 0, -.5);
    plug.add(body, neckp);
    for (const sx of [-.075, .075]) { const pr = new THREE.Mesh(MK.gProng, MK.prong); pr.position.set(sx, 0, -.08); plug.add(pr); }
    body.add(new THREE.LineSegments(MK.gEdge, MK.edge));
    K.add(plug);
    for (const o of [tube, plug]) o.frustumCulled = false;
    const tmp = new THREE.Vector3(), tg = new THREE.Vector3(), ZERO = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0), LM = new THREE.Matrix4();
    let kAlt = -1;
    K.anim(b => {
      let k = 0;
      for (const s of stages) {
        if (b < s.b0) continue;
        const x = clamp((b - s.b0) / (s.b1 - s.b0), 0, 1);
        k = s.k0 + (s.k1 - s.k0) * (s.lin ? sm(x) : mech(x, s.over === undefined ? .02 : s.over));
      }
      k = clamp(k, 0, 1);
      if (k === kAlt) return; kAlt = k;
      tube.visible = k > .004; plug.visible = k > .004;
      geo.setDrawRange(0, Math.floor(k * TS) * RS * 6);
      curve.getPointAt(k, tmp); curve.getTangentAt(k, tg);
      plug.position.copy(tmp).addScaledVector(tg, PLUGL);
      plug.quaternion.setFromRotationMatrix(LM.lookAt(tg, ZERO, UPV));
    });
    return { curve, plug, tube };
  }
  // Kabel vom Bildschirm über die linke Brettkante, als Bündel an der Vorderkante entlang, gerade auf die Buchse (unverändert die Szene)
  const xvL = [-3.3, -3.45, -3.6], SYB = BH + .36, LZL = [2.4, 2.8, 3.2], hyL = [.2, .2, .2], gzL = [2.4, 2.8, 3.2];
  function path1(i, zEnd) {
    const xs = sockX(i, 0), ox = M1X, yL = BH + hyL[i], gz = gzL[i], LZ = LZL[i], bz = .5, xv = xvL[i];
    return [V(ox + .2, .36, .05), V(ox + .3, .14, .35), V(xv, .06, .85), V(xv, .045, gz - .7), V(xv + .45, .05, gz), V(-2.4, .08, gz), V(-1.95, BH * .4 + .12, (gz + LZ) / 2), V(BX0 - .1, yL + .05, LZ),
      V(xs - .9, yL, LZ), V(xs - .4, yL, LZ), V(xs - .12, yL + (SYB - yL) * .45, LZ - .22), V(xs, SYB, LZ - bz), V(xs, SYB, zEnd + 1.0), V(xs, SYB, zEnd)];
  }
  cable(path1(0, PLUGL), [{ b0: TT.cab1.crm[0], b1: TT.cab1.crm[1], k0: 0, k1: 1, over: .03 }]);
  cable(path1(IB, PLUGL), [{ b0: TT.cab1.bew[0], b1: TT.cab1.bew[1], k0: 0, k1: 1, over: .03 }]);
  {
    const eP = path1(IE, PLUGL), c0 = new THREE.CatmullRomCurve3(eP, false, "centripetal", .5), L = c0.getLength(), zr = eP[eP.length - 1].z;
    const kBack = zb => 1 - (zb - zr) / L, kLos = kBack(zr + 1.7);
    cable(eP, [
      { b0: TT.cab1.erp1[0], b1: TT.cab1.erp1[1], k0: 0, k1: kLos, over: .0 },
      { b0: TT.erp.push[0], b1: TT.erp.push[1], k0: kLos, k1: 1, over: .0 },
      { b0: TT.erp.back[0], b1: TT.erp.back[1], k0: 1, k1: kLos, over: .0 },
      { b0: TT.erp.erp2[0], b1: TT.erp.erp2[1], k0: kLos, k1: kBack(AD + PLUGL), over: .03 }
    ]);
  }

  // ---------- Portal-Bildschirm „Sales Center“ (Halt wbg), auf dem zweiten Brett ----------
  const m2 = N ? monitor(M2X, ZR, TT.m2, "m2", BOARD2_T, 2.0, 2.6) : monitor(M2X, ZR, TT.m2, "m2", BOARD2_T, SWM - .4, (SWM - .4) / 1.6);

  // ---------- Drehteller mit Produkt ----------
  F.part("tt", TT.tt.line[0], TT.tt.line[1]);
  const oct = []; for (let k = 0; k < 8; k++) { const a = (22.5 + 45 * k) * PI / 180; oct.push([TX + TR * Math.sin(a), TZ + TR * Math.cos(a)]); }
  const TH = .5;
  oct.forEach((p, k) => {
    const q = oct[(k + 1) % 8], mx = (p[0] + q[0]) / 2 - TX, mz = (p[1] + q[1]) / 2 - TZ, ml = Math.hypot(mx, mz);
    const wl = K.panel(BOARD2_T, p, q, [mx / ml, mz / ml], TT.tt.walls + k * TT.tt.wstep, TT.tt.wd, Q, { over: .03 });
    const Lw = Math.hypot(q[0] - p[0], q[1] - p[1]), cut = TH * Math.tan(22.5 * PI / 180);
    K.P(wl, [[0, 0], [Lw, 0], [Lw - cut, TH], [cut, TH]], WALL);
  });
  const plate = F.lift(BOARD2_T, TH, TT.tt.plate[0], TT.tt.plate[1], { over: .04 });
  F.poly(plate, oct, PLATE, .5);
  const spin = F.spin(plate, [TX, TZ], PI, TT.tt.spin[0], TT.tt.spin[1], { lin: true });
  F.part("produkt", TT.tt.prodLine[0], TT.tt.prodLine[1]);
  const PWd = .9, PDp = .8, PHf = .45, PHb = .8;
  K.box(spin, TX - PWd / 2, TX + PWd / 2, TZ + PDp / 2, TZ - PDp / 2, PHf, TT.tt.prod[0], TT.tt.prod[1], { hf: PHf, hb: PHb, col: PROD, roof: PRODT, own: plate, mvOwn: true });
  const scale = K.decal(900, 900, (x, W) => {
    x.translate(W / 2, W / 2); x.strokeStyle = ink(.45); x.lineWidth = 6;
    for (let k = 0; k < 36; k++) { const a = k * PI / 18, r0 = W * (k % 3 ? .445 : .43), r1 = W * .465; x.beginPath(); x.moveTo(r0 * Math.sin(a), r0 * Math.cos(a)); x.lineTo(r1 * Math.sin(a), r1 * Math.cos(a)); x.stroke(); }
    x.strokeStyle = ink(.7); x.lineWidth = 12; x.beginPath(); x.moveTo(0, W * .405); x.lineTo(0, W * .47); x.stroke();
  }, 2 * (TR - .2), 2 * (TR - .2), TT.tt.plate[0] + TT.tt.plate[1], .02);
  K.onFlat(spin, scale, TX, TZ, .004);

  // ---------- Login-Tafel (Halt login) und ihre Kabel zu den zweiten Buchsen von Kundendaten und Bewerbungen ----------
  F.part("login", TT.lg.line[0], TT.lg.line[1]);
  const tafel = K.panel(BOARD2_T, [LGX - LBW / 2, ZL], [LGX + LBW / 2, ZL], [0, -1], TT.lg.rise[0], TT.lg.rise[1], Q, { over: .05 });
  K.rect(tafel, 0, 0, LBW, LBH, BOARD);
  const YK = BH + .045, YF = .045;
  const tronKabel = wp => { const W = tronWeg(wp.map(([x, y, z, r]) => ({ p: [x, y, z], r })), { r: .3 }); if (W.fehler.length) console.error("[gesamt] Kabel Schnittstellen:", W.fehler); return W.pts.map(q => V(q[0], q[1], q[2])); };
  const zuBuchse = (xs, xc, zv) => [[xc, YK, zv, .3], [xs, YK, zv, .15], [xs, YK, 1.0, .15], [xs, SYB, 1.0, .15], [xs, SYB, PLUGL]];
  const gapX = i => DEVX[i] + DW + (DEVX[i + 1] - DEVX[i] - DW) / 2;
  // hinten über die Lücke: an der linken Kante des zweiten Bretts hinunter, am Boden entlang, an der rechten Kante des ersten Bretts hinauf
  const luecke = z => [[B2X0 - .12, YK, z, .15], [B2X0 - .12, YF, z, .15], [BX1 + .12, YF, z, .15], [BX1 + .12, YK, z, .15]];
  const CO = tronKabel([[LGX - .5, YK, ZL - .1], [LGX - .5, YK, -2.4, .2], ...luecke(-2.4), [gapX(IB), YK, -2.4, .3], ...zuBuchse(sockX(IB, 1), gapX(IB), 1.4)]);
  const SF = tronKabel([[LGX - .9, YK, ZL - .1], [LGX - .9, YK, -2.65, .2], ...luecke(-2.65), [gapX(0), YK, -2.65, .3], ...zuBuchse(sockX(0, 1), gapX(0), 1.4)]);
  cable(SF, [{ b0: TT.lg2.sf[0], b1: TT.lg2.sf[1], k0: 0, k1: 1, over: .03 }], { ts: 420 });
  cable(CO, [{ b0: TT.lg2.co[0], b1: TT.lg2.co[1], k0: 0, k1: 1, over: .03 }], { ts: 380 });

  // ---------- Bildschirme (bildschirm.js): Website, Portal, Login-Tafel; nur Textur (Faktor textur: scharf auch bei rund 80 px je Einheit) ----------
  const DA = m => ({ w: m.DX, h: m.DY, aufsetzen: flaeche(m.scr, m.NW / 2, m.CH + m.DY / 2, -1, null) });
  const website = bildschirm(K, { name: "schnittstellen-website", W: WEBSITE[fmt].W, H: WEBSITE[fmt].H, textur: 2.5, ...DA(m1), layout: z => skizzenstil(websiteLayout(z, fmt)), zustand: () => ({}), sicht: () => 0 });
  const portal = bildschirm(K, { name: "schnittstellen-portal", W: PORTALF[fmt].W, H: PORTALF[fmt].H, textur: 2.5, ...DA(m2), layout: z => skizzenstil(portalLayout(z, fmt)),
    zustand: () => ({ an: curB >= TT.lg2.haken[0] ? 1 : 0 }), sicht: () => 0 });
  const login = bildschirm(K, { name: "schnittstellen-login", W: LOGIN[fmt].W, H: LOGIN[fmt].H, textur: 3, w: LBW, h: LBH, layout: z => skizzenstil(loginLayout(z, fmt)),
    zustand: () => ({ buegel: +mech(win(curB, TT.lg2.buegel[0], TT.lg2.buegel[1]), .12).toFixed(3) }), sicht: () => 0, aufsetzen: flaeche(tafel, LBW / 2, LBH / 2, 1, null) });
  website.pr.on = TT.m1.scr[0] + TT.m1.scr[1] * .6; portal.pr.on = TT.m2.scr[0] + TT.m2.scr[1] * .6; login.pr.on = TT.lg.rise[0] + TT.lg.rise[1] * .6;

  // ---------- Schatten: weiches Oval unter Brettern und Bildschirm, solange sie stehen (die Seite ist der Boden) ----------
  const auf = (b0, b1) => b => sm((b - b0) / (b1 - b0));
  K.schatten(M1X - (SWM - .4) / 2, M1X + (SWM - .4) / 2, -.2, FD, auf(.05, .09));
  K.schatten(BX0, BX1, BZB, BZF, auf(.03, .06));
  K.schatten(B2X0, B2X1, BZB, BZF, auf(.03, .066));

  // ---------- Konstruktionsphase ----------
  F.geruest({ tags: ["adapter"], t0: TT.erp.fr[0] - .025, t1: TT.erp.fr[0] + .01, du: .015, a: .5 });
  F.geruest({ tags: ["tt"], t0: TT.tt.walls - .02, t1: TT.tt.walls + .02, du: .015, a: .5 });
  F.spur({ tags: ["m1", "brett", "brett2", "geraete", "adapter", "m2", "tt", "login"], quiet: [m1.scr, m2.scr, B1.zarge, B2.zarge, BOARD_T, BOARD2_T, crm.fr, erp.fr, bew.fr, crm.dk, erp.dk, bew.dk, adF, tafel], a: .3 });

  return { G, schilder };
}
