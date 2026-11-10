// Szene 4 „Schnittstellen und eigene Werkzeuge“ mit WBG Pooling als Beleg (Drehbuch konzept/drehbuecher/4-schnittstellen.md, gebaut 09.11.2026 nach dem Muster der Eröffnung, SZENENBAU.md).
// Vier Halte (werkzeug/haltepunkte/schnittstellen.mjs), dazu Eingang und Ausgang: Der Punkt kommt vom Ausgang der Vorgängerszene in den Eingang der Insel (def.weg, start „eingang“),
//   (1) „geraete“: steckt in den Fuß des Website-Bildschirms; Seite 1 des Leporellos steht auf, die Kabel laufen vom Bildschirm über die linke Brettkante und stecken in CRM und
//       Bewerbermanagement, das Kabel zur Warenwirtschaft bleibt lose liegen.
//   (2) „erp“: wartet vor der runden Buchse der Warenwirtschaft (die Linie endet wie ein Stecker); Seite 2 klappt auf, der Stecker stößt an, zieht sich zurück, das rote Zwischenstück klappt
//       aus dem Brett zum Kasten auf (Front, Seiten, Deckel nach innen), dann steckt der Stecker.
//   (3) „wbg“: steckt in den Fuß des Portal-Bildschirms „Sales Center“; Seite 3 steht auf, der Drehteller hebt sich, das Produkt faltet sich auf und dreht sich.
//   (4) „login“: steht vor der Login-Tafel; Seite 4 steht auf, der Bügel des Schlosses rastet ein, zwei Kabel laufen von der Tafel hinter den Geräten entlang und stecken in die zweiten Buchsen von
//       Kundendaten (Salesforce) und Bewerbungen (Concludis). Kein Link: Kontaktaufforderungen stehen nur in der Szene Kontakt (Review B5, B6).
//   Danach läuft der Punkt über die rechte Brettkante hinunter zum Ausgang der Insel.
// Alle Texte stehen in inhalt/schnittstellen.js (wörtlich aus TEXTE-ABNAHME-2026-11.md). Die Falzseiten tragen Drucke im Typosystem (raumtext.js, Satz in schnittstellen-schirme.js seiteSatz),
//   die Geräte Namensschilder im selben System; am Halt liegt beides als scharfes HTML über dem Druck (raumtext). Website, Portal und Login-Tafel sind Bildschirme (bildschirm.js), am Halt HTML,
//   unterwegs Textur. Kein Text auf Bildschirmkinn, Gerätedeckeln oder Zarge; die Geräte tragen nur ihr Namensschild.
// Ereignisse laufen über den Bauzustand b (in jedem Halt von b des vorigen auf b des eigenen, kern.js haltTimeline); in der Fahrt steht b. Bestand (Modelle, Lage, Kabel, Adapter, Drehteller)
//   aus der früheren Szene (eine Bahn mit Lesestellen), übersetzt auf Haltepunkte; der Titel in Lettern und der Halt davor sind entfallen (Drehbuch, Änderung 2).
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { GERAETE } from "./inhalt/schnittstellen.js";
import { raumtext, typo, typoZeilen } from "./raumtext.js";
import { SEITE, seiteSatz, WEBSITE, websiteLayout, PORTALF, portalLayout, LOGIN, loginLayout } from "./schnittstellen-schirme.js";

const ink = a => `rgba(48,48,51,${a})`;
const ADSEITE = 1;                                                 // Seite der Adapterfront, auf der das Buchsenbild sitzt (Front liegt nach innen, steht nach außen auf)
const PI = Math.PI;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// Front eines Geräts (Druck, oben = Oberkante): Rahmen, Lüftungsschlitze, zwei Buchsen. kind: "rect" passt zum Stecker, "round" nicht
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
// Front des Adapters (rot): Buchse für den rechteckigen Stecker in Weiß
function adapterFront(x, W, H, dw, dh) {
  const s = W / dw, cx = W / 2, cy = (dh - .36) * s;
  x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 4.5; rr(x, cx - .2 * s, cy - .12 * s, .4 * s, .24 * s, .02 * s); x.stroke();
  x.fillStyle = "rgba(255,255,255,.9)"; x.fillRect(cx - .13 * s, cy - .02 * s, .26 * s, .04 * s);
  x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 2.5; x.strokeRect(.1 * s, .1 * s, W - .2 * s, H - .2 * s);
}

export default function* (K) {          // Generator: an den schweren Teilen (bildschirm()-Flächen) gibt der Aufbau ab (kern.js buildG, SZENENBAU 8 Grundsatz 3)
  const T0 = performance.now();
  const { F, R, V, COL, Q, sm, mech, win, clamp, THREE, narrow: N } = K;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const METAL = c3("#d4d7dc"), FACE = c3("#f3f6fb"), DEV = c3("#dde0e5"), DECK = c3("#eaedf2"), REDC = c3("#d40235"), PLATE = c3("#e1e4e9");
  const WALL = c3("#d9dce1"), PROD = c3("#e6e9ee"), PRODT = c3("#f0f3f8"), BOARD = c3("#f3f6fb");
  const fmt = N ? "n" : "d";

  // ---------- Lage (Bestand; Brett x −1,3 bis 18,6, hochkant bis 17,8) ----------
  const DEG = PI / 180, LW = 4.4, hh = 16 * DEG, gam = PI - 2 * hh, A0 = [2.0, 7.1];
  const LH = SEITE[fmt].H / 100;                                // Höhe der Falzseiten (Entwurf 100 px je Einheit, schnittstellen-schirme.js)
  const STEP = LW * Math.cos(hh);                                // Fußabstand zweier Seiten in x
  // Geräte 2,8 breit (vorher 2,4): das Schild „Warenwirtschaft“ braucht die Breite für 15 px am Halt; enger gesetzt, damit die Warenwirtschaft hochkant hinter Seite 2 und 3 ganz bzw. gar nicht im Bild steht.
  // Website-Bildschirm hochkant näher an der Platte, damit er am Halt 1 links über Seite 1 ins Bild passt (10.11.2026)
  const M1X = N ? -2.8 : -4.0, DW = 2.8, DH = 1.5, DD = 1.5, DEVX = [-.9, 2.3, 5.6];
  const SOCK = [.26, .74];                                       // erste Buchse (Kabel vom Bildschirm), zweite Buchse (WBG) als Anteil der Breite
  const SWM = N ? 2.8 : 3.6, TR = N ? 2.0 : 2.3, LBW = 2.4, LBH = 2.5;             // Drehteller hochkant kleiner und Tafel näher (unten): beides muss hochkant neben der eigenen Falzseite ins Bild
  const BZF = 3.3, BZB = -3.0, BH = .5;
  const XC0 = A0[0] + 2 * STEP + .1;
  const ZR = -2.2, ZL = -2.0, TZ = .8, M2X = XC0 + SWM / 2 + .1, TX = XC0 + (N ? 2.5 : 3.3), LGX = TX + (N ? 2.6 : 3.0);
  const BX0 = DEVX[0] - .5, BX1 = Math.max(DEVX[2] + DW + .5, LGX + LBW / 2 + .5);
  const sockX = (i, k) => DEVX[i] + DW * SOCK[k];
  const FW = 1.5, FD = .6;                                       // Fuß der Bildschirme (wie in der Eröffnung: flache Platte vor dem Hals, der Punkt steckt seitlich ein)
  K.sheet(-9.5, Math.max(17, BX1 + 1.8), -7, 19);

  // ---------- Zeitplan (b): Aufbau vor dem Eingang, je Halt ein Fenster ----------
  // B0: alles Feste steht, wenn der Punkt die Insel erreicht (Bildschirme, Brett, Geräte, Login-Tafel); in jedem Halt läuft b von b des vorigen auf b des eigenen (Rezept)
  const B = { ein: .15, geraete: .30, erp: .50, wbg: .70, login: .90 };
  const TT = {
    m1: { line: [.004, .03], foot: [.02, .03], neck: [.03, .04], scr: [.05, .04] },
    bd: { line: [.004, .03], lift: [.01, .05] },
    dev: { line: [.03, .05], fr: [.04, .05, .06], dk: [.07, .08, .09], dur: .04, durD: .04 },
    // Portal-Bildschirm: der Fuß liegt von Anfang an (dort steckt der Punkt in Halt 3 ein), Hals und Schirm stehen im Ereignis von Halt 3 auf; die Login-Tafel steht im Ereignis von Halt 4 auf.
    // So steht in Halt 1 und 2 rechts im Bild nichts Angeschnittenes, nur flach liegendes Papier.
    m2: { line: [.02, .03], foot: [.06, .03], neck: [.505, .03], scr: [.52, .03] },
    lg: { line: [.04, .03], rise: [.70, .03] },
    // Halt 1: Seite 1 steht auf, Kabel zu CRM und Bewerbermanagement, das Kabel der Warenwirtschaft bleibt lose
    lp: { line: [.15, .01], p0: [.155, .055], hinge: [.30, .50, .70], dur: .06 },
    cab1: { crm: [.215, .27], bew: [.225, .28], erp1: [.235, .29] },
    // Halt 2: Seite 2 klappt auf, Stecker stößt an, zieht sich zurück, Zwischenstück faltet auf und rastet ein, Stecker steckt
    erp: { push: [.37, .395], back: [.40, .415], fr: [.415, .035], sw: [.428, .03], dk: [.452, .03], erp2: [.468, .495] },
    // Halt 3: Seite 3 steht auf, Drehteller hebt sich, Produkt faltet sich auf und dreht sich
    tt: { line: [.56, .03], walls: .565, plate: [.59, .04], prodLine: [.62, .02], prod: [.625, .635, .645, .655], spin: [.64, .055] },
    // Halt 4: Seite 4 steht auf, Bügel rastet ein, Kabel zu Salesforce und Concludis, Haken im Portal
    lg2: { buegel: [.76, .035], sf: [.775, .84], co: [.785, .845], haken: [.835, .02] }
  };
  let curB = B.ein;
  K.anim(b => { curB = b; });
  // raumtext erst im ersten Animationsschritt anmelden: Beim Direkteinstieg (#s=schnittstellen) baut die Szene, bevor kern.js fxMode angelegt hat; raumtext() ruft beim Anlegen K.fx()
  // (Farbangleich), und das warf dort „Cannot access 'fxMode' before initialization“ (10.11.2026). Wunsch an den Kern: K.fx vor dem Szenenbau gültig machen. Bis dahin sammelt rt() die Drucke.
  const rtWarte = []; let rtAn = false;
  const rt = (pr, cfg) => { if (rtAn) raumtext(K, pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) raumtext(K, pr, cfg); rtWarte.length = 0; });

  // ---------- Haltepunkte (K.hz, K.szT): Sichtbarkeit der scharfen Flächen ----------
  const ssf = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const teil = (e, a, b) => ssf((e - a) / (b - a));
  const halt = name => K.hz && K.hz.stops.find(q => q.name === name);
  const fahrt = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name), t = K.szT; if (j < 1) return null; const a = S[j - 1].ru, b = S[j].an; return t <= a ? -1 : t >= b ? 2 : (t - a) / Math.max(1e-6, b - a); };
  const nach = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name); return j >= 0 && j + 1 < S.length ? S[j + 1].name : null; };
  // Deckkraft des HTML am Halt name: blendet am Ende der Fahrt dorthin ein, am Anfang der Abfahrt aus
  const amHalt = name => {
    const fi = fahrt(name), fo = nach(name) ? fahrt(nach(name)) : 2;
    if (fi === null || fi === -1) return 0;
    if (fi < 2) return teil(fi, .8, 1);
    if (fo === -1) return 1;
    if (fo < 2) return 1 - teil(fo, .1, .25);
    return 0;
  };
  const ruht = name => { const q = halt(name), t = K.szT; return !!q && t >= q.an && t <= q.ru + 1e-4; };

  // ---------- Bildschirm (Fuß, Hals, Schirm wie in der Eröffnung, nach hinten gefaltet; Kinn ohne Text) ----------
  function monitor(cx, zh, T, name, par, DX, DY) {
    F.part(name, T.line[0], T.line[1]);
    const SW = DX + .4, NW = .34, NH = .75, CH = .58, SL = CH + DY + .1, PXU = 300;
    K.slab(par, cx - FW / 2, cx + FW / 2, zh + FD, zh, .04, T.foot[0], T.foot[1], { col: METAL, top: METAL, walls: "flr" });
    const neck = K.panel(par, [cx - FW / 2, zh], [cx + FW / 2, zh], [0, -1], T.neck[0], T.neck[1], Q, { over: .04 });
    K.P(neck, [[0, 0], [FW, 0], [FW / 2 + NW / 2, NH], [FW / 2 - NW / 2, NH]], METAL, [.5, .5, 0, .5]);
    const scr = K.panel(neck, neck.uv(FW / 2 - NW / 2, NH), neck.uv(FW / 2 + NW / 2, NH), [0, -1], T.scr[0], T.scr[1], -.1, { over: .25 });
    const uL = -(SW - NW) / 2, uR = NW + (SW - NW) / 2;
    K.P(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]], FACE, [.5, 0, .5, .5, .5, .5]);
    // Rahmen und helle Anzeigefläche (der Inhalt liegt als eigener Bildschirm darüber)
    K.onPanel(scr, K.decal(SW * PXU, SL * PXU, (x, W, H) => {
      const bz = .04 * PXU, dx = (SW - DX) / 2 * PXU, dy = (SL - CH - DY) * PXU;
      x.fillStyle = ink(.84); rr(x, dx - bz, dy - bz, DX * PXU + 2 * bz, DY * PXU + 2 * bz, bz * .5); x.fill();
      x.fillStyle = "#ffffff"; x.fillRect(dx, dy, DX * PXU, DY * PXU);
    }, SW, SL, T.scr[0] + T.scr[1] * .6, .03), NW / 2, SL / 2, 1);
    return { neck, scr, cx, zh, NW, CH, DX, DY, SL };
  }
  const flaeche = (nd, u, v, side, q) => pr => K.onPanel(nd, pr, u, v, side, q, .012);

  // ---------- Gerätebrett: flache Platte mit Zarge, hebt sich parallel aus dem Bogen (wie die Tischplatte der Eröffnung) ----------
  const BRDC = c3("#dde0e5"), ZARC = c3("#d7d9df"), BW = BX1 - BX0;
  F.part("brett", TT.bd.line[0], TT.bd.line[1]);
  const bOp = { over: .04 }, bt0 = TT.bd.lift[0], bd0 = TT.bd.lift[1];
  const zarge = K.panel(R, [BX0, BZF], [BX1, BZF], [0, 1], bt0, bd0, Q, bOp);
  K.rect(zarge, 0, 0, BW, BH, ZARC);
  K.rect(K.panel(R, [BX0, BZB], [BX1, BZB], [0, -1], bt0, bd0, Q, bOp), 0, 0, BW, BH, ZARC);
  K.rect(K.panel(R, [BX0, BZF], [BX0, BZB], [-1, 0], bt0, bd0, Q, bOp), 0, 0, BZF - BZB, BH, ZARC);
  K.rect(K.panel(R, [BX1, BZF], [BX1, BZB], [1, 0], bt0, bd0, Q, bOp), 0, 0, BZF - BZB, BH, ZARC);
  const BOARD_T = F.lift(R, BH, bt0, bd0, { over: .04 });
  F.poly(BOARD_T, [[BX0, BZF], [BX1, BZF], [BX1, BZB], [BX0, BZB]], BRDC, .5);

  // ---------- Website-Bildschirm (Halt 1) ----------
  const m1 = monitor(M1X, 0, TT.m1, "m1", R, SWM - .4, (SWM - .4) / 1.6);

  // ---------- Geräte: Front steht auf, Deckel klappt nach hinten; Namensschild auf der Front ----------
  F.part("geraete", TT.dev.line[0], TT.dev.line[1]);
  // Namensschild im Typosystem (Eyebrow: Mono-Versalien mit rotem Punkt), alle drei in derselben Größe, so groß, wie das längste auf die Front passt; am Halt scharf als HTML (raumtext.js)
  // Ohne roten Punkt (Rot nur für den Weg und echte Akzente; art „schild“, damit das HTML keinen Eyebrow-Punkt bekommt), Größe so, dass das längste Schild in die Front passt (Breitbild rund 16 px)
  const SCH = typo("eyebrow", { col: "#5E5D57", punkt: null, art: "schild", track: .03 }), schildE = Math.min(.28, ...Object.values(GERAETE).map(t => (DW - .3) / K.measure(typoZeilen("eyebrow", [t]), SCH).w));
  function device(i, label, socks) {
    const x0 = DEVX[i], tFr = TT.dev.fr[i], tDk = TT.dev.dk[i], tFront = tFr + TT.dev.dur;
    const dk = tDk + TT.dev.durD - tFr, bx = K.box(BOARD_T, x0, x0 + DW, 0, -DD, DH, tFr, dk, { col: DEV, roof: DECK, over: .05, walls: i === 0 ? "fbr" : "fblr" });
    // CRM: die linke Wand liegt in Ruhe nach innen (auf der Grundfläche des Geräts) statt über die linke Brettkante hinaus; dort klettert der Punkt aufs Brett (linie-pruefen.mjs: Box des Bretts)
    if (i === 0) K.P(K.panel(BOARD_T, [x0, 0], [x0, -DD], [1, 0], tFr + dk * .12, dk * .55, Q, { over: .05 }), [[0, 0], [DD, 0], [DD, DH], [0, DH]], DEV);
    K.onPanel(bx.fr, K.decal(Math.round(DW * 300), Math.round(DH * 300), (x, W, H) => deviceFront(socks)(x, W, H, DW, DH), DW, DH, tFront), DW / 2, DH / 2, -1);
    const pr = K.print(typoZeilen("eyebrow", [label]), schildE, tFront + .01, SCH);
    K.onPanel(bx.fr, pr, DW / 2, DH * .64, -1);
    rt(pr, { halte: ["geraete", "erp"], sicht: () => !N });                   // hochkant stehen die Geräte zu weit hinten für 15 px: dort bleibt das Schild Textur
    return { fr: bx.fr, dk: bx.top, x0 };
  }
  // Reihenfolge links nach rechts: Kundendaten, Bewerbungen, Warenwirtschaft (seit 10.11.2026; vorher stand die Warenwirtschaft in der Mitte). So steht die Warenwirtschaft mit ihrem Zwischenstück
  // genau hinter Falzseite 2: am Halt „erp“ sieht die Kamera frontal auf die Seite und hat das Zwischenstück dahinter im Bild, auch hochkant.
  const IE = 2, IB = 1;
  const crm = device(0, GERAETE.crm, [{ u: SOCK[0], kind: "rect" }, { u: SOCK[1], kind: "rect" }]);
  const bew = device(IB, GERAETE.bew, [{ u: SOCK[0], kind: "rect" }, { u: SOCK[1], kind: "rect" }]);
  const erp = device(IE, GERAETE.erp, [{ u: SOCK[0], kind: "round" }, { u: SOCK[1], kind: "round" }]);

  // ---------- Rotes Zwischenstück vor der Buchse der Warenwirtschaft (Halt 2): ein Kasten, der sich aus dem Brett aufklappt ----------
  // Front und Seitenwände liegen vorher nach innen auf der Grundfläche (rote Fläche vor dem Gerät), stehen nacheinander auf, dann klappt der Deckel von der Innenseite der Front nach hinten.
  // So schwenkt nichts nach vorn durch Kabel und Stecker (die liegen zurückgezogen davor) und nichts steht über dem Kasten vor dem Schild der Warenwirtschaft (Erik, 10.11.2026: Clipping-Fehler).
  F.part("adapter", TT.erp.fr[0] - .01, .02);
  const AW = 1.5, AH = .68, AD = .68, ax = sockX(IE, 0), ax0 = ax - AW / 2, ax1 = ax + AW / 2;
  const adF = K.panel(BOARD_T, [ax0, AD], [ax1, AD], [0, -1], TT.erp.fr[0], TT.erp.fr[1], Q, { over: .06, lv: 2 });
  K.rect(adF, 0, 0, AW, AH, REDC);
  const adL = K.panel(BOARD_T, [ax0, 0], [ax0, AD], [1, 0], TT.erp.sw[0], TT.erp.sw[1], Q, { over: .06, lv: 1 });
  K.rect(adL, 0, 0, AD, AH, REDC);
  const adR = K.panel(BOARD_T, [ax1, AD], [ax1, 0], [-1, 0], TT.erp.sw[0] + .006, TT.erp.sw[1], Q, { over: .06, lv: 1 });
  K.rect(adR, 0, 0, AD, AH, REDC);
  const adD = F.hinge(adF, adF.uv(0, AH), adF.uv(AW, AH), adF.uv(AW / 2, AH / 2), PI / 2, TT.erp.dk[0], TT.erp.dk[1], { lv: 3, over: .04 });
  adD.uv = adF.uv; adD.n = adF.n;
  F.poly(adD, [[0, 0], [AW, 0], [AW, AH], [0, AH]].map(q => adF.uv(q[0], q[1])), REDC, .5, 0, COL.INK, { nocut: true });
  K.onPanel(adF, K.decal(Math.round(AW * 300), Math.round(AH * 300), (x, W, H) => adapterFront(x, W, H, AW, AH), AW, AH, TT.erp.fr[0]), AW / 2, AH / 2, ADSEITE);

  // ---------- Kabel mit Stecker, der vorn mitläuft ----------
  const PLUGL = .465, kabel = [];                               // Stecker drei Viertel der früheren Größe (Kabel filigraner, Erik 10.11.2026)
  // Werkstoffe und Formen der Stecker einmal für alle Kabel (spart beim Aufbau rund die Hälfte der Zeit je Kabel)
  const MK = { tube: K.paperMaterial("#88898d"), body: K.paperMaterial("#4b4a4e"), neck: K.paperMaterial("#66686b"), prong: K.paperMaterial("#c1c4c9"),
    edge: new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .45, depthWrite: false }), gBody: new THREE.BoxGeometry(.345, .225, .3), gNeck: new THREE.BoxGeometry(.195, .15, .075), gProng: new THREE.BoxGeometry(.05, .03, .165) };
  MK.gEdge = new THREE.EdgesGeometry(MK.gBody);
  function cable(pts, stages, opt = {}) {
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", .5), total = curve.getLength(), TS = opt.ts || 200, RS = 8;
    const geo = new THREE.TubeGeometry(curve, TS, opt.r || .024, RS, false);
    const tube = K.add(new THREE.Mesh(geo, MK.tube));
    const plug = new THREE.Group();
    const body = new THREE.Mesh(MK.gBody, MK.body); body.position.set(0, 0, -.315);
    const neckp = new THREE.Mesh(MK.gNeck, MK.neck); neckp.position.set(0, 0, -.5);
    plug.add(body, neckp);
    for (const sx of [-.075, .075]) { const pr = new THREE.Mesh(MK.gProng, MK.prong); pr.position.set(sx, 0, -.08); plug.add(pr); }
    body.add(new THREE.LineSegments(MK.gEdge, MK.edge));
    K.add(plug);
    // Kabel tragen die Linie nicht, sind aber auch kein Hindernis für sie (linie-pruefen.mjs): die Linie läuft unter den frei hängenden Enden hindurch
    tube.userData.traegtLinie = true; plug.traverse(o => { o.userData.traegtLinie = true; });
    const tmp = new THREE.Vector3(), tg = new THREE.Vector3(), ZERO = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0), LM = new THREE.Matrix4();
    let kAlt = -1;
    // k: Anteil der Kabellänge, bei dem der Anfang des Steckers (seine Rückseite) sitzt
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
      // Ausrichtung im Raum der Szene (Object3D.lookAt rechnet in Weltkoordinaten)
      plug.quaternion.setFromRotationMatrix(LM.lookAt(tg, ZERO, UPV));
    });
    const c = { curve, total, plug, tube }; kabel.push(c); return c;
  }
  // Kabel vom Website-Bildschirm (Bestand): Anfang am Hals, über den Boden und die linke Brettkante, auf dem Brett in drei Spuren entlang der Zarge (hinten Kundendaten, Mitte Bewerbungen,
  // vorn Warenwirtschaft; die Reihenfolge bleibt bis zu den Buchsen gleich, nichts kreuzt sich), vor dem Gerät im Bogen gerade auf die Buchse
  const xvL = [-3.3, -3.45, -3.6];
  const SY = .36, SYB = BH + SY, LZL = [2.4, 2.8, 3.2], hyL = [.2, .2, .2], gzL = [2.4, 2.8, 3.2];
  function path1(i, zEnd) {
    const xs = sockX(i, 0), ox = M1X, yL = BH + hyL[i], gz = gzL[i], LZ = LZL[i], bz = .5, xv = xvL[i];
    return [V(ox + .2, .36, .05), V(ox + .3, .14, .35), V(xv, .06, .85), V(xv, .045, gz - .7), V(xv + .45, .05, gz), V(-2.4, .08, gz), V(-1.95, BH * .4 + .12, (gz + LZ) / 2), V(BX0 - .1, yL + .05, LZ),
      V(xs - .9, yL, LZ), V(xs - .4, yL, LZ), V(xs - .12, yL + (SYB - yL) * .45, LZ - .22), V(xs, SYB, LZ - bz), V(xs, SYB, zEnd + 1.0), V(xs, SYB, zEnd)];
  }
  cable(path1(0, PLUGL), [{ b0: TT.cab1.crm[0], b1: TT.cab1.crm[1], k0: 0, k1: 1, over: .03 }]);
  cable(path1(IB, PLUGL), [{ b0: TT.cab1.bew[0], b1: TT.cab1.bew[1], k0: 0, k1: 1, over: .03 }]);
  // Warenwirtschaft: läuft in Halt 1 bis vor das Gerät und bleibt lose liegen; in Halt 2 stößt der Stecker an der runden Buchse an (k = 1), zieht sich zurück und steckt später in das Zwischenstück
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

  // ---------- Portal-Bildschirm „Sales Center“ (Halt 3; hochkant steht er hochkant, wie der Monitor der Eröffnung am Handy) ----------
  const m2 = N ? monitor(M2X, ZR, TT.m2, "m2", BOARD_T, 2.0, 2.6) : monitor(M2X, ZR, TT.m2, "m2", BOARD_T, SWM - .4, (SWM - .4) / 1.6);

  // ---------- Drehteller: Achteck, Wände stehen am Rand, Platte hebt sich, darauf faltet sich das Produkt und dreht sich (Halt 3) ----------
  F.part("tt", TT.tt.line[0], TT.tt.line[1]);
  const oct = []; for (let k = 0; k < 8; k++) { const a = (22.5 + 45 * k) * PI / 180; oct.push([TX + TR * Math.sin(a), TZ + TR * Math.cos(a)]); }
  const TH = .5;
  oct.forEach((p, k) => {
    const q = oct[(k + 1) % 8], mx = (p[0] + q[0]) / 2 - TX, mz = (p[1] + q[1]) / 2 - TZ, ml = Math.hypot(mx, mz);
    const wl = K.panel(BOARD_T, p, q, [mx / ml, mz / ml], TT.tt.walls + k * .003, .025, Q, { over: .03 });
    const Lw = Math.hypot(q[0] - p[0], q[1] - p[1]), cut = TH * Math.tan(22.5 * PI / 180);
    K.P(wl, [[0, 0], [Lw, 0], [Lw - cut, TH], [cut, TH]], WALL);
  });
  const plate = F.lift(BOARD_T, TH, TT.tt.plate[0], TT.tt.plate[1], { over: .04 });
  F.poly(plate, oct, PLATE, .5);
  const spin = F.spin(plate, [TX, TZ], PI, TT.tt.spin[0], TT.tt.spin[1], { lin: true });
  F.part("produkt", TT.tt.prodLine[0], TT.tt.prodLine[1]);
  const PWd = .9, PDp = .8, PHf = .45, PHb = .8;
  K.box(spin, TX - PWd / 2, TX + PWd / 2, TZ + PDp / 2, TZ - PDp / 2, PHf, TT.tt.prod[0], .03, { hf: PHf, hb: PHb, col: PROD, roof: PRODT, own: plate, mvOwn: true });
  const scale = K.decal(900, 900, (x, W) => {
    x.translate(W / 2, W / 2); x.strokeStyle = ink(.45); x.lineWidth = 6;
    for (let k = 0; k < 36; k++) { const a = k * PI / 18, r0 = W * (k % 3 ? .445 : .43), r1 = W * .465; x.beginPath(); x.moveTo(r0 * Math.sin(a), r0 * Math.cos(a)); x.lineTo(r1 * Math.sin(a), r1 * Math.cos(a)); x.stroke(); }
    x.strokeStyle = "#d40235"; x.lineWidth = 12; x.beginPath(); x.moveTo(0, W * .405); x.lineTo(0, W * .47); x.stroke();
  }, 2 * (TR - .2), 2 * (TR - .2), TT.tt.plate[0] + TT.tt.plate[1], .02);
  K.onFlat(spin, scale, TX, TZ, .004);

  // ---------- Login-Tafel (Halt 4): steht auf dem Brett, ihr Inhalt (Felder, Schaltfläche, Schloss mit Bügel) ist ein Bildschirm ----------
  F.part("login", TT.lg.line[0], TT.lg.line[1]);
  const tafel = K.panel(BOARD_T, [LGX - LBW / 2, ZL], [LGX + LBW / 2, ZL], [0, -1], TT.lg.rise[0], TT.lg.rise[1], Q, { over: .05 });
  K.rect(tafel, 0, 0, LBW, LBH, BOARD);

  // Kabel von der Login-Tafel (Halt 4): unter der Tafel nach hinten, hinter Drehteller, Portal und Geräten entlang (Concludis in der vorderen, Salesforce in der hinteren Spur), zwischen den Geräten
  // nach vorn und von der Seite vor die zweite Buchse von Bewerbermanagement (Concludis) bzw. CRM (Salesforce). Die Linie des Punktes kreuzen sie nicht. Form wie die Linie: Geraden und Viertelkreise.
  const YK = BH + .045;
  const tronKabel = wp => { const W = tronWeg(wp.map(([x, y, z, r]) => ({ p: [x, y, z], r })), { r: .3 }); if (W.fehler.length) console.error("Kabel schnittstellen:", W.fehler); return W.pts.map(q => V(q[0], q[1], q[2])); };
  const zuBuchse = (xs, xc, zv) => [[xc, YK, zv, .3], [xs, YK, zv, .15], [xs, YK, 1.0, .15], [xs, SYB, 1.0, .15], [xs, SYB, PLUGL]];
  const gapX = i => DEVX[i] + DW + (DEVX[i + 1] - DEVX[i] - DW) / 2;            // Mitte der Lücke zwischen Gerät i und i+1
  const CO = tronKabel([[LGX - .5, YK, ZL - .1], [LGX - .5, YK, -2.4, .2], [gapX(IB), YK, -2.4, .3], ...zuBuchse(sockX(IB, 1), gapX(IB), 1.4)]);
  const SF = tronKabel([[LGX - .9, YK, ZL - .1], [LGX - .9, YK, -2.65, .2], [gapX(0), YK, -2.65, .3], ...zuBuchse(sockX(0, 1), gapX(0), 1.4)]);
  cable(SF, [{ b0: TT.lg2.sf[0], b1: TT.lg2.sf[1], k0: 0, k1: 1, over: .03, lin: false }], { ts: 280 });
  cable(CO, [{ b0: TT.lg2.co[0], b1: TT.lg2.co[1], k0: 0, k1: 1, over: .03, lin: false }], { ts: 240 });

  // ---------- Leporello vor dem Brett (Faltweise aus stimmen.js): vier Seiten, je Halt eine (Seite 1 steht auf, 2 bis 4 schlagen an der abwechselnd rechten und linken Kante auf) ----------
  // Die Seiten liegen im Bogen deckungsgleich vor dem Brett (um −hh gedreht, damit das aufgeschlagene Zickzack quer zum Bild läuft); Seiten mit ungerader Nummer zeigen ihre Unterseite.
  const d0 = [Math.cos(hh), -Math.sin(hh)], eb = [-Math.sin(hh), -Math.cos(hh)];
  const lp = (u, v) => [A0[0] + d0[0] * u + eb[0] * v, A0[1] + d0[1] * u + eb[1] * v];
  const PG = ["#f6f8fe", "#ebedf3", "#f6f8fe", "#ebedf3"].map(c3);
  F.part("leporello", TT.lp.line[0], TT.lp.line[1], { lift: .014 });
  // LEAN: Neigung des Leporellos nach hinten (0 = senkrecht). Hochkant war 18° angedacht (hohe Kamera, Seite sonst als Trapez und Oberkante verdeckt die Platte), ist aber nicht geprüft;
  // die Handy-Fassung bekommt eine eigene Runde (Erik, 10.11.2026), darum vorerst beide Formate senkrecht.
  const LEAN = 0;
  const p0 = K.panel(R, lp(0, 0), lp(LW, 0), eb, TT.lp.p0[0], TT.lp.p0[1], Q + LEAN, { over: .05, lv: 1 });
  K.rect(p0, 0, 0, LW, LH, PG[0], .5);
  const pg = [p0], rect = [[0, 0], [LW, 0], [LW, LH], [0, LH]].map(q => p0.uv(q[0], q[1]));
  for (let k = 1; k < 4; k++) {
    const u = k % 2 ? LW : 0;
    const nd = F.hinge(pg[k - 1], p0.uv(u, 0), p0.uv(u, LH), p0.uv(LW / 2, LH / 2), gam, TT.lp.hinge[k - 1], TT.lp.dur, { lv: 1 + 2 * k, over: .05 });
    nd.uv = p0.uv; nd.n = p0.n;
    F.poly(nd, rect, PG[k], .5, 0, COL.INK, { nocut: true });
    pg.push(nd);
  }
  // Ende des Aufstehens bzw. Aufschlagens je Seite (b): erst danach liegt das scharfe HTML darüber
  const seiteSteht = [TT.lp.p0[0] + TT.lp.p0[1], ...TT.lp.hinge.map(t => t + TT.lp.dur)];
  const HALTE = ["geraete", "erp", "wbg", "login"];
  // Text der Seite k steht nur an Halt k (Nachbarseiten bleiben unbedrucktes Papier: kein halber Satz am Bildrand, kein schräger zweiter Text im Bild); Wechsel in der Fahrt (10 bis 40 %)
  const seiteZeigt = (k, j) => j === k + 1 ? 1 : 0;
  const seiteText = k => { const hz = K.hz; if (!hz) return 1; const q = hz.evAt(K.szT); return q.x === null || q.j < 1 ? seiteZeigt(k, q.j) : seiteZeigt(k, q.j - 1) + (seiteZeigt(k, q.j) - seiteZeigt(k, q.j - 1)) * teil(q.x, .1, .4); };

  // ---------- Satz der Falzseiten: Drucke im Typosystem, am eigenen Halt scharf als HTML (raumtext.js); Umbruch und Größen in schnittstellen-schirme.js (seiteSatz) ----------
  const LWp = SEITE[fmt].W / 100;
  for (let k = 0; k < 4; k++) {
    yield "seite" + (k + 1);
    const side = k % 2 ? -1 : 1, steht = seiteSteht[k], sz = seiteSatz(k, fmt, typo, typoZeilen);
    let v = LH - sz.my;
    for (const q of sz.bloecke) {
      const pr = K.print(q.zeilen, q.e, steht, q.o);
      // linksbündig: Seiten mit ungerader Nummer zeigen ihre Unterseite, dort läuft die Lesrichtung gegen u (falt.js attach, X = −Kante)
      K.onPanel(pg[k], pr, side > 0 ? sz.mx + pr.w / 2 : LWp - sz.mx - pr.w / 2, v - pr.h / 2, side, eb, .008);
      v -= pr.h + sz.gap;
      pr.sched = b => ssf((b - steht + .02) / .02) * seiteText(k);
      rt(pr, { halte: [HALTE[k]] });
    }
  }

  // ---------- Bildschirme (bildschirm.js): Website, Portal, Login-Tafel ----------
  const schirme = {};
  // Auflösung der Texturen (Faktor auf die Entwurfsgröße): unterwegs sind die Flächen höchstens rund 500 px breit im Bild, am Halt liegt das scharfe HTML darüber (SZENENBAU.md Abschnitt 8)
  const TEX = 1.25;
  const DA = m => ({ w: m.DX, h: m.DY, aufsetzen: flaeche(m.scr, m.NW / 2, m.CH + m.DY / 2, 1, null) });
  yield "website";
  schirme.website = bildschirm(K, { name: "schnittstellen-website", W: WEBSITE[fmt].W, H: WEBSITE[fmt].H, textur: TEX, ...DA(m1), layout: z => websiteLayout(z, fmt), zustand: () => ({}), sicht: () => amHalt("geraete") });
  yield "portal";
  schirme.portal = bildschirm(K, { name: "schnittstellen-portal", W: PORTALF[fmt].W, H: PORTALF[fmt].H, textur: N ? 2 : TEX, ...DA(m2), layout: z => portalLayout(z, fmt),
    zustand: () => ({ an: curB >= TT.lg2.haken[0] ? 1 : 0 }), sicht: () => amHalt("wbg") * clamp((curB - TT.m2.scr[0] - TT.m2.scr[1]) / .01, 0, 1) });
  yield "login";
  schirme.login = bildschirm(K, { name: "schnittstellen-login", W: LOGIN[fmt].W, H: LOGIN[fmt].H, textur: 2, w: LBW, h: LBH, layout: z => loginLayout(z, fmt),
    zustand: () => ({ buegel: +mech(win(curB, TT.lg2.buegel[0], TT.lg2.buegel[1]), .12).toFixed(3) }), sicht: () => amHalt("login") * clamp((curB - TT.lg.rise[0] - TT.lg.rise[1]) / .01, 0, 1), aufsetzen: flaeche(tafel, LBW / 2, LBH / 2, 1, null) });
  // Texturen der Bildschirme erst, wenn sie stehen (liegend zeigte die Fläche sonst ihren Inhalt flach auf dem Brett)
  schirme.website.pr.on = TT.m1.scr[0] + TT.m1.scr[1] * .6; schirme.portal.pr.on = TT.m2.scr[0] + TT.m2.scr[1] * .6; schirme.login.pr.on = TT.lg.rise[0] + TT.lg.rise[1] * .6;
  if (typeof window !== "undefined") window.__schnittstellen = { schirme, B };

  // ---------- Tron-Weg des Punktes (Wegpunkte, je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse) ----------
  // c0: Abstand der Mittellinie von der Fläche (der Schlauch .03 liegt auf). Radien wie in der Eröffnung: Boden .5, Brett .3/.2, Kehle (Boden zur Wand) .15, über Kanten .05.
  const c0 = .035, yB = BH + c0, RH = .15, RK = .05, LZ0 = 2.2, ZF1 = FD / 2, XE = sockX(IE, 1), XU = DEVX[IE] + DW + .45;
  const XP = N ? TX - TR * Math.cos(22.5 * DEG) - .65 : TX - TR * Math.cos(22.5 * DEG) - .7, ZB2 = -1.9, XG = LGX - 1.56, ZG = -1.45;
  const WEG = (out, inn) => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
    // 1. Eintritt: aus dem Eingang der Insel gerade nach hinten (−z), vor dem Website-Bildschirm nach rechts, steckt links in dessen Fuß (Halt 1)
    const A = [w(inn[0], c0, inn[1], { name: "eingang" }), w(inn[0], c0, ZF1, { r: .5 }), w(M1X - FW / 2, c0, ZF1, { name: "m1_in", aus: true }), w(M1X + FW / 2, c0, ZF1, { name: "m1_aus", an: true })];
    // 2. zu Halt 2: rechts aus dem Fuß, am Boden vor den Kabeln nach rechts, vor dem Brett nach vorn, an der linken Brettseite hinauf und auf dem Brett vor den Geräten entlang (unter den Kabeln hindurch)
    //    bis vor die runde Buchse der Warenwirtschaft: dort endet die Linie wie ein Stecker; danach kehrt sie in einem Bogen um (Zierfigur, nur in der Fahrt)
    // hochkant steht der Website-Bildschirm näher an der Platte (M1X −2,8): zwischen Fuß und Plattenkante bleibt nur ein kurzes Stück, darum dort ein kleiner Bogen
    const xg = BX0 - .45, rg = N ? .2 : .5;
    const Bw = [w(xg, c0, ZF1, { r: rg }), w(xg, c0, LZ0, { r: .2 }), w(BX0 - c0, c0, LZ0, { r: RH }), w(BX0 - c0, yB, LZ0, { r: RK }),
      w(XE, yB, LZ0, { r: .3 }), w(XE, yB, 1.0, { name: "erp" }), w(XE, yB, .45, { r: .2 }), w(XU, yB, .45, { r: .2 }), w(XU, yB, LZ0, { r: .3 })];
    // 3. zu Halt 3: weiter vor den Geräten entlang, links am Drehteller vorbei nach hinten, hinter ihm nach rechts in den Fuß des Portal-Bildschirms
    const C = [w(XP, yB, LZ0, { r: .3 }), w(XP, yB, ZB2, { r: .3 }), w(M2X - FW / 2, yB, ZB2, { name: "m2_in", aus: true }), w(M2X + FW / 2, yB, ZB2, { name: "m2_aus", an: true })];
    // 4. zu Halt 4: rechts aus dem Fuß, hinter dem Drehteller (Kante .5 entfernt) nach rechts, vor die Login-Tafel
    const D = [w(XG, yB, ZB2, { r: .2 }), w(XG, yB, ZG, { r: .2 }), w(LGX - .2, yB, ZG, { name: "login" })];
    // 5. Ausgang: über die rechte Brettkante hinunter, am Boden zum Ausgang der Insel (letzte Strecke in −z, dort übernimmt der Fluss zur nächsten Szene)
    const xr = BX1 + c0, E = [w(xr, yB, ZG, { r: RK }), w(xr, c0, ZG, { r: RH })];
    if (out[0] >= xr + .8) E.push(w(out[0], c0, ZG, { r: .5 }), w(out[0], c0, out[1], { name: "ende" }));
    else { const xa = xr + .7, zq = Math.min(BZB - .8, out[1] + 1.2); E.push(w(xa, c0, ZG, { r: .5 }), w(xa, c0, zq, { r: .5 }), w(out[0], c0, zq, { r: .5 }), w(out[0], c0, out[1], { name: "ende" })); }
    return [...A, ...Bw, ...C, ...D, ...E];
  };

  // ---------- Konstruktionsphase: Gerüst für die Teile, die in den Halten aufstehen; Bleistiftspur auf den Flächen ----------
  F.geruest({ tags: ["adapter"], t0: TT.erp.fr[0] - .025, t1: TT.erp.fr[0] + .01, du: .015, a: .5 });
  F.geruest({ tags: ["tt"], t0: TT.tt.walls - .02, t1: TT.tt.walls + .02, du: .015, a: .5 });
  F.spur({ tags: ["m1", "brett", "geraete", "leporello", "adapter", "m2", "tt", "login"], quiet: [m1.scr, m2.scr, zarge, BOARD_T, ...pg, crm.fr, erp.fr, bew.fr, crm.dk, erp.dk, bew.dk, adF, tafel], a: .3 });

  if (typeof window !== "undefined") window.__schnittstellen.ms = performance.now() - T0;     // Prüfhilfe: Rechenzeit des Moduls am Stück (SZENENBAU.md Abschnitt 8, Soll unter rund 18 ms)
  return {
    fov: 32, fovN: 44, track: 1000,
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: B.login, start: "eingang" },
    // Bauzustand vor dem Eingang und am Ende (die Haltepunkte setzen ihn in der Szene, kern.js haltTimeline)
    stops: [],
    keys: [{ w: 0, b: B.ein }, { w: 1, b: B.login }]
  };
}
