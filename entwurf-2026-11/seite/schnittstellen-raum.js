// Szene 4 „Schnittstellen und eigene Werkzeuge“ (Beleg WBG Pooling), Raumfassung, zweite Runde (12.11.2026): die alte Szene schnittstellen.js ist die Grundlage, alle Modelle, Ereignisse,
// Halte und der Weg des Punktes bleiben; nur die Schrift steht frei im Raum (Inter Plakat, am Halt scharfes HTML darüber, raumtext.js). Maße: schnittstellen-raum-masse.js,
// Rezept: werkzeug/haltepunkte/schnittstellen-raum.mjs. Die alte Fassung bleibt unverändert und ist der Standard; Schalter raum-schalter.js (#schnittstellen=alt schaltet aus).
//
// Ablauf je Halt (ALT: wie schnittstellen.js, NEU: diese Fassung):
//   eingang  ALT Punkt kommt aus dem Eingang der Insel, gerade nach hinten, steckt links in den Fuß des Website-Bildschirms. NEU unverändert.
//   geraete  ALT Seite 1 des Leporellos steht auf, Kabel vom Bildschirm zu Kundendaten und Bewerbungen, das Kabel der Warenwirtschaft bleibt lose.
//            NEU kein Leporello; der Satz steht auf dem Boden vor dem Brett (Fläche senkrecht zur Blickachse, linke Kante bündig mit dem ersten Gerät), Kabel wie bisher.
//            Die Namen der Geräte stehen als freie Schilder über den Geräten (bisher Druck auf der Front; sie erscheinen mit der Front und bleiben).
//   erp      ALT Seite 2 klappt auf; Stecker stößt an, zieht sich zurück, das rote Zwischenstück klappt aus dem Brett auf, Stecker steckt.
//            NEU Satz groß (24 px) oben im Bild über den Geräten, linke Kante bündig mit dem Schild des ersten Geräts; das Bild zeigt alle drei Geräte ganz (näher schnitte der Bildrand „Bewerbungen“), Ereignis unverändert.
//   wbg      ALT Seite 3 steht auf; Hals und Schirm des Portals stehen auf, Drehteller hebt sich, Produkt faltet sich auf und dreht sich.
//            NEU Kopf (klein, grau) und Satz als Spalte rechts neben dem Portal-Schirm auf dessen Ebene, Kopf bündig mit der Oberkante der Anzeige; Ereignis unverändert.
//   login    ALT Seite 4 steht auf; Login-Tafel steht auf (b .70), Bügel rastet ein, zwei Kabel zu Salesforce und Concludis, Haken im Portal.
//            NEU „Niemand pflegt etwas zweimal.“ als eine stehende, sehr fette Zeile (K.word) auf dem Boden vor dem Brett, steht in der Fahrt zum Halt auf (Idee der ersten Raumfassung);
//            der übrige Satz dünn und der Beleg grau als Spalte rechts neben der Tafel auf deren Ebene. Die Tafel steht erst bei b .72 auf (bisher .70: die Zeile steht vor ihr).
//   ausgang  ALT über die rechte Brettkante hinunter zum Ausgang der Insel. NEU unverändert.
// Sätze, Kopf und Beleg stehen nur um ihren Halt (Wechsel in der Fahrt zwischen 10 und 40 %, wie die Falzseiten der alten Szene); Schilder und die große Zeile bleiben.
// Kamera: alle Halte frontal (az 0; bisher ±16° schräg auf die Falzseiten), Abstand und Höhe wie bisher, Blickpunkt mit Platz für die Schrift (KAM in der Masse-Datei).
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { raumtext, typo } from "./raumtext.js";
import { WEBSITE, websiteLayout, PORTALF, portalLayout, LOGIN, loginLayout } from "./schnittstellen-schirme.js";
import { SEITEN } from "./inhalt/schnittstellen.js";
import { masse, weg as wegPunkte, BAU, NAMEN, ORD, ZEIT, bS, TITEL, INK, GRAU, SATZ, KOPF, BELEG, GROSS, GERAETE, SCHILD } from "./schnittstellen-raum-masse.js";

// Inter (variabel) aus fonts/ der Seite als „Inter Plakat“ (der Bau der Drucke und das Messen brauchen die geladene Schrift: Wartepunkt auf oberster Ebene)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif';
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[schnittstellen-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Schrift steht in der Ersatzschrift:", e); }

const ink = a => `rgba(48,48,51,${a})`;
const ADSEITE = 1;
const PI = Math.PI;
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

export default function* (K) {
  const T0 = performance.now();
  const { F, R, V, COL, Q, sm, mech, win, clamp, THREE, narrow: N } = K;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const METAL = c3("#d4d7dc"), FACE = c3("#f3f6fb"), DEV = c3("#dde0e5"), DECK = c3("#eaedf2"), REDC = c3("#d40235"), PLATE = c3("#e1e4e9");
  const WALL = c3("#d9dce1"), PROD = c3("#e6e9ee"), PRODT = c3("#f0f3f8"), BOARD = c3("#f3f6fb");
  const fmt = N ? "n" : "d", M = masse(fmt);
  const warn = s => console.warn("[schnittstellen-raum] " + s);

  // ---------- Lage (schnittstellen-raum-masse.js lage(): die Zahlen aus schnittstellen.js) ----------
  const { M1X, DW, DH, DD, DEVX, SOCK, SWM, TR, LBW, LBH, BZF, BZB, BH, ZR, ZL, TZ, M2X, TX, LGX, BX0, BX1, sockX, FW, FD, IE, IB } = M.G;
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1);

  // ---------- Zeitplan (b): Modell vor dem ersten Ereignis wie schnittstellen.js; Ereignisse nach dem Pacing (13.11.2026) in Sekunden ab Ereignisbeginn ----------
  // bd(halt, von, bis) = [Beginn, Dauer] in b, bp(halt, von, bis) = [Beginn, Ende] in b; von und bis in Sekunden (bS in der Masse-Datei, mit der Uhr der Halte). Regel: werkzeug/README.md „Pacing der Ereignisse“:
  // Teil mindestens 0,6 s, Kabel 1,0 bis 1,4 s, Beginn aufeinander folgender Teile mindestens 0,3 s (Kabel 0,5 s) versetzt, keine Lücke über 0,5 s, Ereignis = letzter Teil + 0,3 s.
  const B = BAU;
  const bd = (h, a, c) => [bS(h, a), +(bS(h, c) - bS(h, a)).toFixed(4)], bp = (h, a, c) => [bS(h, a), bS(h, c)];
  const TT = {
    m1: { line: [.004, .03], foot: [.02, .03], neck: [.03, .04], scr: [.05, .04] },
    bd: { line: [.004, .03], lift: [.01, .05] },
    // Halt 1 (Ereignis b .10 bis .30, 4,6 s): Gerüst 0,3 s, dann stehen die drei Geräte nacheinander auf (Beginn 0,4 / 0,8 / 1,2 s, je 1,0 s: Front 0,5 s, danach der Deckel), dann laufen die drei Kabel
    // (Beginn 1,8 / 2,3 / 2,8 s, je 1,4 s; sichtbar bewegt sich ein Kabel rund 1 s, der Rest ist weiches Anlaufen und Ausrollen); vorher steht nur das Brett mit dem Bildschirm. fr: Beginn der Box, fe: Front steht (Schild, Bild), en: Deckel liegt.
    dev: { line: bd("geraete", .3, 1.3), fr: [.4, .8, 1.2].map(t => bS("geraete", t)), fe: [.9, 1.3, 1.7].map(t => bS("geraete", t)), en: [1.4, 1.8, 2.2].map(t => bS("geraete", t)) },
    // Halt 3 (Ereignis b .50 bis .70, 4,3 s): Hals 0,6 s ab 0,1 s, Schirm 0,6 s ab 0,4 s, Drehteller: Gerüst 0,8, acht Wände (je 0,6 s, Versatz 0,07 s), Platte hebt sich 1,6 bis 2,4 s, Produkt faltet sich 2,5 bis 3,3 s auf, Drehung 2,9 bis 4,0 s
    m2: { line: [.02, .03], foot: [.06, .03], neck: bd("wbg", .1, .7), scr: bd("wbg", .4, 1.0) },
    lg: { line: [.04, .03], rise: ZEIT.login.rise },
    cab1: { crm: bp("geraete", 1.8, 3.2), bew: bp("geraete", 2.3, 3.7), erp1: bp("geraete", 2.8, 4.2) },
    // Halt 2 (Ereignis b .30 bis .50, 5,1 s): Stecker stößt an (0,9 s, ab 0,3 s), zieht sich zurück (0,7 s), das rote Zwischenstück klappt aus dem Brett auf (Front 0,6 s ab 2,1 s, Seiten 0,7 s ab 2,4 s, Deckel 0,7 s ab 3,0 s), Stecker steckt (1,1 s ab 3,7 s)
    erp: { push: bp("erp", .3, 1.2), back: bp("erp", 1.3, 2.0), fr: bd("erp", 2.1, 2.7), sw: bd("erp", 2.4, 3.1), dk: bd("erp", 3.0, 3.7), erp2: bp("erp", 3.7, 4.8) },
    tt: { line: bd("wbg", .8, 1.4), walls: bS("wbg", .9), wstep: +(bS("wbg", .97) - bS("wbg", .9)).toFixed(4), wd: +(bS("wbg", 1.5) - bS("wbg", .9)).toFixed(4), plate: bd("wbg", 1.6, 2.4), prodLine: bd("wbg", 2.3, 2.7), prod: bd("wbg", 2.5, 3.3), spin: bd("wbg", 2.9, 4.0) },
    // Halt 4 (Ereignis b .716 bis .90, 4,3 s): Tafel steht auf (0,7 s ab 0,1 s), Bügel rastet ein (0,7 s ab 0,9 s), Kabel zu Salesforce (1,4 s ab 1,7 s) und Concludis (1,4 s ab 2,2 s), Haken im Portal ab 3,4 s
    lg2: { buegel: bd("login", .9, 1.6), sf: bp("login", 1.7, 3.1), co: bp("login", 2.2, 3.6), haken: bd("login", 3.4, 4.0) }
  };
  let curB = B.eingang;
  K.anim(b => { curB = b; });
  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau); opsz 32 am HTML festhalten
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  // ---------- Haltepunkte (K.hz, K.szT) ----------
  const ssf = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const teil = (e, a, b) => ssf((e - a) / (b - a));
  const halt = name => K.hz && K.hz.stops.find(q => q.name === name);
  const fahrt = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name), t = K.szT; if (j < 1) return null; const a = S[j - 1].ru, b = S[j].an; return t <= a ? -1 : t >= b ? 2 : (t - a) / Math.max(1e-6, b - a); };
  const nach = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name); return j >= 0 && j + 1 < S.length ? S[j + 1].name : null; };
  const amHalt = name => {
    const fi = fahrt(name), fo = nach(name) ? fahrt(nach(name)) : 2;
    if (fi === null || fi === -1) return 0;
    if (fi < 2) return teil(fi, .8, 1);
    if (fo === -1) return 1;
    if (fo < 2) return 1 - teil(fo, .1, .25);
    return 0;
  };
  // Text des Halts k (0 … 3) steht nur an seinem Halt (Wechsel in der Fahrt zwischen 10 und 40 %, wie die Falzseiten der alten Szene)
  const zeigt = (k, j) => j === k + 1 ? 1 : 0;
  const haltText = k => { const hz = K.hz; if (!hz) return 1; const q = hz.evAt(K.szT); return q.x === null || q.j < 1 ? zeigt(k, q.j) : zeigt(k, q.j - 1) + (zeigt(k, q.j) - zeigt(k, q.j - 1)) * teil(q.x, .1, .4); };

  // ---------- Freie Schrift: Werkzeug ----------
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  const achsen = el => ({ X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, Math.cos(el), -Math.sin(el)) });
  // Druck so stellen, dass der linke Punkt der (letzten) Grundlinie bei B liegt
  const richten = (pr, B, X, Y, e) => {
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.copy(B).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };
  const oS = { ...typo("text", { fam: PLAKAT_FAM, wt: TITEL.satz, col: INK }), lh: TITEL.satzLh, hi: 2 };
  const oK = { fam: PLAKAT_FAM, wt: TITEL.klein, track: .01, col: GRAU, lh: 1.3, hi: 2 };
  const oSch = { fam: PLAKAT_FAM, wt: SCHILD[fmt].wt, track: 0, col: INK, lh: 1.2, hi: 2 };
  const oG = { fam: PLAKAT_FAM, wt: TITEL.fett, track: -.01, col: INK, lh: 1.2, hi: 2 };

  // ---------- Bildschirm (Fuß, Hals, Schirm; Kinn ohne Text) ----------
  function monitor(cx, zh, T, name, par, DX, DY) {
    F.part(name, T.line[0], T.line[1]);
    const SW = DX + .4, NW = .34, NH = .75, CH = .58, SL = CH + DY + .1, PXU = 300;
    K.slab(par, cx - FW / 2, cx + FW / 2, zh + FD, zh, .04, T.foot[0], T.foot[1], { col: METAL, top: METAL, walls: "flr" });
    const neck = K.panel(par, [cx - FW / 2, zh], [cx + FW / 2, zh], [0, -1], T.neck[0], T.neck[1], Q, { over: .04 });
    K.P(neck, [[0, 0], [FW, 0], [FW / 2 + NW / 2, NH], [FW / 2 - NW / 2, NH]], METAL, [.5, .5, 0, .5]);
    const scr = K.panel(neck, neck.uv(FW / 2 - NW / 2, NH), neck.uv(FW / 2 + NW / 2, NH), [0, -1], T.scr[0], T.scr[1], -.1, { over: .25 });
    const uL = -(SW - NW) / 2, uR = NW + (SW - NW) / 2;
    K.P(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]], FACE, [.5, 0, .5, .5, .5, .5]);
    K.onPanel(scr, K.decal(SW * PXU, SL * PXU, (x, W, H) => {
      const bz = .04 * PXU, dx = (SW - DX) / 2 * PXU, dy = (SL - CH - DY) * PXU;
      x.fillStyle = ink(.84); rr(x, dx - bz, dy - bz, DX * PXU + 2 * bz, DY * PXU + 2 * bz, bz * .5); x.fill();
      x.fillStyle = "#ffffff"; x.fillRect(dx, dy, DX * PXU, DY * PXU);
    }, SW, SL, T.scr[0] + T.scr[1] * .6, .03), NW / 2, SL / 2, 1);
    return { neck, scr, cx, zh, NW, CH, DX, DY, SL };
  }
  const flaeche = (nd, u, v, side, q) => pr => K.onPanel(nd, pr, u, v, side, q, .012);

  // ---------- Gerätebrett ----------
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
  yield "brett";

  // ---------- Website-Bildschirm (Halt 1) ----------
  const m1 = monitor(M1X, 0, TT.m1, "m1", R, SWM - .4, (SWM - .4) / 1.6);
  yield "m1";

  // ---------- Geräte: Front steht auf, Deckel klappt nach hinten; der Name steht frei über dem Gerät (Fläche, geneigt wie die Tafel eines mittleren Halts) ----------
  F.part("geraete", TT.dev.line[0], TT.dev.line[1]);
  const schilder = [], AS = achsen(SCHILD[fmt].el * PI / 180);
  function device(i, label, socks) {
    const x0 = DEVX[i], tFr = TT.dev.fr[i], tFront = TT.dev.fe[i];
    const dk = TT.dev.en[i] - tFr, bx = K.box(BOARD_T, x0, x0 + DW, 0, -DD, DH, tFr, dk, { col: DEV, roof: DECK, over: .05, walls: i === 0 ? "fbr" : "fblr" });
    if (i === 0) K.P(K.panel(BOARD_T, [x0, 0], [x0, -DD], [1, 0], tFr + dk * .12, dk * .55, Q, { over: .05 }), [[0, 0], [DD, 0], [DD, DH], [0, DH]], DEV);
    K.onPanel(bx.fr, K.decal(Math.round(DW * 300), Math.round(DH * 300), (x, W, H) => deviceFront(socks)(x, W, H, DW, DH), DW, DH, tFront), DW / 2, DH / 2, -1);
    const pr = richten(K.print([label], SCHILD[fmt].e, tFront + .01, { ...oSch, fade: .02, grp: "sr-schild" }), new THREE.Vector3(...M.schild[i]), AS.X, AS.Y, SCHILD[fmt].e);
    if (pr.t.tw * SCHILD[fmt].e > DW - .2) warn(`Schild „${label}“ ${(pr.t.tw * SCHILD[fmt].e).toFixed(2)} breit, Gerät ${DW} (${fmt})`);
    rt(pr, { halte: ["geraete", "erp"], sicht: () => !N });                   // hochkant zu klein für 15 px: dort bleibt das Schild Textur
    schilder.push(pr);
    return { fr: bx.fr, dk: bx.top, x0 };
  }
  const crm = device(0, GERAETE.crm, [{ u: SOCK[0], kind: "rect" }, { u: SOCK[1], kind: "rect" }]);
  yield "geraet";
  const bew = device(IB, GERAETE.bew, [{ u: SOCK[0], kind: "rect" }, { u: SOCK[1], kind: "rect" }]);
  yield "geraet";
  const erp = device(IE, GERAETE.erp, [{ u: SOCK[0], kind: "round" }, { u: SOCK[1], kind: "round" }]);
  yield "geraet";

  // ---------- Rotes Zwischenstück vor der Buchse der Warenwirtschaft (Halt 2) ----------
  F.part("adapter", TT.erp.fr[0] - .01, .02);
  const AW = 1.5, AH = .68, AD = .68, ax = sockX(IE, 0), ax0 = ax - AW / 2, ax1 = ax + AW / 2;
  const adF = K.panel(BOARD_T, [ax0, AD], [ax1, AD], [0, -1], TT.erp.fr[0], TT.erp.fr[1], Q, { over: .06, lv: 2 });
  K.rect(adF, 0, 0, AW, AH, REDC);
  const adL = K.panel(BOARD_T, [ax0, 0], [ax0, AD], [1, 0], TT.erp.sw[0], TT.erp.sw[1], Q, { over: .06, lv: 1 });
  K.rect(adL, 0, 0, AD, AH, REDC);
  const adR = K.panel(BOARD_T, [ax1, AD], [ax1, 0], [-1, 0], TT.erp.sw[0] + .006, TT.erp.sw[1], Q, { over: .06, lv: 1 });
  K.rect(adR, 0, 0, AD, AH, REDC);
  // Rückwand an der Gerätefront: liegt wie die Seiten im Grundriss und steht mit ihnen auf; die Box ist rundum geschlossen
  const adB = K.panel(BOARD_T, [ax0, 0], [ax1, 0], [0, 1], TT.erp.sw[0] + .003, TT.erp.sw[1], Q, { over: .06, lv: 1 });
  K.rect(adB, 0, 0, AW, AH, REDC);
  // Deckel: hängt an der Oberkante der Vorderwand und liegt in der Ruhelage hinter ihr (v über AH hinaus, Tiefe AD). Die Vorderwand liegt im Grundriss
  // und steht auf, ihre Oberseite zeigt dann nach außen; der Deckel klappt deshalb mit negativem Winkel zur Unterseite, also über den Innenraum, und schließt
  // auf den Oberkanten der vier Wände (Höhe AH). Erst nach den Wänden (dk), eigene Ruhelage ohne Schnitt (liegt über dem Gerät).
  const adD = K.panel(adF, adF.uv(0, AH), adF.uv(AW, AH), [0, -1], TT.erp.dk[0], TT.erp.dk[1], -Q, { lv: 3, over: .04, nocut: true });
  K.rect(adD, 0, 0, AW, AD, REDC);
  K.onPanel(adF, K.decal(Math.round(AW * 300), Math.round(AH * 300), (x, W, H) => adapterFront(x, W, H, AW, AH), AW, AH, TT.erp.fr[0]), AW / 2, AH / 2, ADSEITE);
  yield "adapter";

  // ---------- Kabel mit Stecker, der vorn mitläuft ----------
  const PLUGL = .465, kabel = [];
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
    tube.userData.traegtLinie = true; plug.traverse(o => { o.userData.traegtLinie = true; });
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
    const c = { curve, total, plug, tube }; kabel.push(c); return c;
  }
  const xvL = [-3.3, -3.45, -3.6];
  const SY = .36, SYB = BH + SY, LZL = [2.4, 2.8, 3.2], hyL = [.2, .2, .2], gzL = [2.4, 2.8, 3.2];
  function path1(i, zEnd) {
    const xs = sockX(i, 0), ox = M1X, yL = BH + hyL[i], gz = gzL[i], LZ = LZL[i], bz = .5, xv = xvL[i];
    return [V(ox + .2, .36, .05), V(ox + .3, .14, .35), V(xv, .06, .85), V(xv, .045, gz - .7), V(xv + .45, .05, gz), V(-2.4, .08, gz), V(-1.95, BH * .4 + .12, (gz + LZ) / 2), V(BX0 - .1, yL + .05, LZ),
      V(xs - .9, yL, LZ), V(xs - .4, yL, LZ), V(xs - .12, yL + (SYB - yL) * .45, LZ - .22), V(xs, SYB, LZ - bz), V(xs, SYB, zEnd + 1.0), V(xs, SYB, zEnd)];
  }
  cable(path1(0, PLUGL), [{ b0: TT.cab1.crm[0], b1: TT.cab1.crm[1], k0: 0, k1: 1, over: .03 }]);
  yield "kabel";
  cable(path1(IB, PLUGL), [{ b0: TT.cab1.bew[0], b1: TT.cab1.bew[1], k0: 0, k1: 1, over: .03 }]);
  yield "kabel";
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
  yield "kabel";

  // ---------- Portal-Bildschirm „Sales Center“ (Halt 3) ----------
  const m2 = N ? monitor(M2X, ZR, TT.m2, "m2", BOARD_T, 2.0, 2.6) : monitor(M2X, ZR, TT.m2, "m2", BOARD_T, SWM - .4, (SWM - .4) / 1.6);
  yield "m2";

  // ---------- Drehteller ----------
  F.part("tt", TT.tt.line[0], TT.tt.line[1]);
  const oct = []; for (let k = 0; k < 8; k++) { const a = (22.5 + 45 * k) * PI / 180; oct.push([TX + TR * Math.sin(a), TZ + TR * Math.cos(a)]); }
  const TH = .5;
  oct.forEach((p, k) => {
    const q = oct[(k + 1) % 8], mx = (p[0] + q[0]) / 2 - TX, mz = (p[1] + q[1]) / 2 - TZ, ml = Math.hypot(mx, mz);
    const wl = K.panel(BOARD_T, p, q, [mx / ml, mz / ml], TT.tt.walls + k * TT.tt.wstep, TT.tt.wd, Q, { over: .03 });
    const Lw = Math.hypot(q[0] - p[0], q[1] - p[1]), cut = TH * Math.tan(22.5 * PI / 180);
    K.P(wl, [[0, 0], [Lw, 0], [Lw - cut, TH], [cut, TH]], WALL);
  });
  const plate = F.lift(BOARD_T, TH, TT.tt.plate[0], TT.tt.plate[1], { over: .04 });
  F.poly(plate, oct, PLATE, .5);
  const spin = F.spin(plate, [TX, TZ], PI, TT.tt.spin[0], TT.tt.spin[1], { lin: true });
  F.part("produkt", TT.tt.prodLine[0], TT.tt.prodLine[1]);
  const PWd = .9, PDp = .8, PHf = .45, PHb = .8;
  K.box(spin, TX - PWd / 2, TX + PWd / 2, TZ + PDp / 2, TZ - PDp / 2, PHf, TT.tt.prod[0], TT.tt.prod[1], { hf: PHf, hb: PHb, col: PROD, roof: PRODT, own: plate, mvOwn: true });
  const scale = K.decal(900, 900, (x, W) => {
    x.translate(W / 2, W / 2); x.strokeStyle = ink(.45); x.lineWidth = 6;
    for (let k = 0; k < 36; k++) { const a = k * PI / 18, r0 = W * (k % 3 ? .445 : .43), r1 = W * .465; x.beginPath(); x.moveTo(r0 * Math.sin(a), r0 * Math.cos(a)); x.lineTo(r1 * Math.sin(a), r1 * Math.cos(a)); x.stroke(); }
    x.strokeStyle = "#d40235"; x.lineWidth = 12; x.beginPath(); x.moveTo(0, W * .405); x.lineTo(0, W * .47); x.stroke();
  }, 2 * (TR - .2), 2 * (TR - .2), TT.tt.plate[0] + TT.tt.plate[1], .02);
  K.onFlat(spin, scale, TX, TZ, .004);
  yield "drehteller";

  // ---------- Login-Tafel (Halt 4) ----------
  F.part("login", TT.lg.line[0], TT.lg.line[1]);
  const tafel = K.panel(BOARD_T, [LGX - LBW / 2, ZL], [LGX + LBW / 2, ZL], [0, -1], TT.lg.rise[0], TT.lg.rise[1], Q, { over: .05 });
  K.rect(tafel, 0, 0, LBW, LBH, BOARD);
  const YK = BH + .045;
  const tronKabel = wp => { const W = tronWeg(wp.map(([x, y, z, r]) => ({ p: [x, y, z], r })), { r: .3 }); if (W.fehler.length) console.error("Kabel schnittstellen:", W.fehler); return W.pts.map(q => V(q[0], q[1], q[2])); };
  const zuBuchse = (xs, xc, zv) => [[xc, YK, zv, .3], [xs, YK, zv, .15], [xs, YK, 1.0, .15], [xs, SYB, 1.0, .15], [xs, SYB, PLUGL]];
  const gapX = i => DEVX[i] + DW + (DEVX[i + 1] - DEVX[i] - DW) / 2;
  const CO = tronKabel([[LGX - .5, YK, ZL - .1], [LGX - .5, YK, -2.4, .2], [gapX(IB), YK, -2.4, .3], ...zuBuchse(sockX(IB, 1), gapX(IB), 1.4)]);
  const SF = tronKabel([[LGX - .9, YK, ZL - .1], [LGX - .9, YK, -2.65, .2], [gapX(0), YK, -2.65, .3], ...zuBuchse(sockX(0, 1), gapX(0), 1.4)]);
  cable(SF, [{ b0: TT.lg2.sf[0], b1: TT.lg2.sf[1], k0: 0, k1: 1, over: .03, lin: false }], { ts: 280 });
  yield "kabel";
  cable(CO, [{ b0: TT.lg2.co[0], b1: TT.lg2.co[1], k0: 0, k1: 1, over: .03, lin: false }], { ts: 240 });
  yield "kabel";

  // ---------- Freie Schrift der Halte (Masse-Datei: Tafel je Halt, Lage in Bildpunkten des Bezugsfensters) ----------
  // Wortlaut: Sätze wörtlich aus inhalt/schnittstellen.js; der Satz des Halts login und die große Zeile ergeben zusammen den Text der Seite 4
  if (SATZ.login + " " + GROSS !== SEITEN[3].text) warn("Wortlaut Halt login: dünner Satz und große Zeile ergeben nicht den Text");
  const texte = {};
  // Druck über b, sichtbar nur um den eigenen Halt
  const druck = (k, zeilen, e, z, o, grp) => { const pr = K.print(zeilen, e, z.on, { ...o, fade: z.fade, grp }); pr.sched = b => sm((b - z.on) / z.fade) * haltText(k); return pr; };
  for (const [k, nm] of NAMEN.entries()) {
    const H = M.halte[nm], AX = achsen(H.el * PI / 180), Z = ZEIT[nm], grp = "sr-" + nm;
    const sl = umbruch(SATZ[nm], H.satz.maxEm, oS);
    if (sl.join(" ") !== SATZ[nm]) warn(`Wortlaut Satz ${nm} weicht ab`);
    if (sl.length > H.satz.zeilen && !H.satz.oben) warn(`Satz ${nm}: ${sl.length} Zeilen, gerechnet ${H.satz.zeilen} (${fmt}); der Block reicht höher als in schnittstellen-raum-masse.js gerechnet`);
    // „top“ in der Masse-Datei: die Oberkante gilt; weicht die echte Zeilenzahl von der Schätzung ab, rückt die letzte Grundlinie (und ein Beleg, der ihr folgt) um die Differenz
    const hoch = H.satz.oben ? (H.satz.zeilen - sl.length) * TITEL.satzLh * H.satz.e : 0;
    const satz = richten(druck(k, sl, H.satz.e, Z.satz, oS, grp), new THREE.Vector3(...H.satz.B).addScaledVector(AX.Y, hoch), AX.X, AX.Y, H.satz.e);
    rt(satz, { halte: [nm] });
    texte[nm] = { satz };
    yield "text";
    for (const [was, Hq, z] of [["kopf", H.kopf, Z.kopf], ["beleg", H.beleg, Z.beleg]]) if (Hq && z) {
      if (K.measure([Hq.text], oK).tw > Hq.maxEm) warn(`${was} ${nm} breiter als die Spalte (${fmt})`);
      const pr = richten(druck(k, [Hq.text], Hq.e, z, oK, grp), new THREE.Vector3(...Hq.B).addScaledVector(AX.Y, Hq.folgt ? hoch : 0), AX.X, AX.Y, Hq.e);
      rt(pr, { halte: [nm] }); texte[nm][was] = pr;
      yield "text";
    }
    if (H.gross) {
      // stehende Zeile (K.word): Scharnier am Boden bei B, Fläche um 90° − el geneigt, Höhe aus der gemessenen Breite (höchstens 15 % über der Schätzung)
      const g = H.gross, tw = K.measure([g.text], oG).tw, e = Math.min(g.W / tw, g.e * 1.15);
      if (e < g.e * .85) warn(`Große Zeile: Schrift ${(e / g.e * 100).toFixed(0)} % der gerechneten Höhe (${fmt}); EM_GROSS in schnittstellen-raum-masse.js stimmt nicht mit der geladenen Schrift überein`);
      // base: Grundlinie über dem Scharnier um die gemessene Unterlänge (p, g) plus 3 % der Höhe; sonst steckten die Unterlängen im Boden und waren abgeschnitten (12.11.2026)
      const mx = document.createElement("canvas").getContext("2d"); mx.font = `${TITEL.fett} 200px ${PLAKAT_FAM}`; const unter = mx.measureText(g.text).actualBoundingBoxDescent / 200;
      const pr = K.word([g.text], e, g.B[0], g.zb, Z.gross.t0, Z.gross.d, { ...oG, clock: "b", on: Z.gross.t0, fade: Z.gross.d, over: .05, grp, ang: g.ang, base: (unter + .03) * e, noImprint: true });
      rt(pr, { halte: [nm] }); texte[nm].gross = pr;
      yield "text";
    }
  }

  // ---------- Bildschirme (bildschirm.js): Website, Portal, Login-Tafel ----------
  const schirme = {};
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
  schirme.website.pr.on = TT.m1.scr[0] + TT.m1.scr[1] * .6; schirme.portal.pr.on = TT.m2.scr[0] + TT.m2.scr[1] * .6; schirme.login.pr.on = TT.lg.rise[0] + TT.lg.rise[1] * .6;
  if (typeof window !== "undefined") window.__schnittstellen = { schirme, B, M, texte, schilder };

  // ---------- Konstruktionsphase ----------
  F.geruest({ tags: ["adapter"], t0: TT.erp.fr[0] - .025, t1: TT.erp.fr[0] + .01, du: .015, a: .5 });
  F.geruest({ tags: ["tt"], t0: TT.tt.walls - .02, t1: TT.tt.walls + .02, du: .015, a: .5 });
  F.spur({ tags: ["m1", "brett", "geraete", "adapter", "m2", "tt", "login"], quiet: [m1.scr, m2.scr, zarge, BOARD_T, crm.fr, erp.fr, bew.fr, crm.dk, erp.dk, bew.dk, adF, tafel], a: .3 });

  // Bauzustände der Haltepunkte prüfen (Rezept und Masse-Datei müssen gleich sein)
  K.post(() => { if (K.__srGeprueft || !K.hz) return; K.__srGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[schnittstellen-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  if (typeof window !== "undefined") window.__schnittstellen.ms = performance.now() - T0;
  return {
    fov: 32, fovN: 44, track: 1000,
    weg: { tron: ({ out, inn }) => { const W = tronWeg(wegPunkte(fmt, out, inn, M), { r: .3 }); if (W.fehler && W.fehler.length) warn("Tron-Weg: " + JSON.stringify(W.fehler)); return W; }, bHead: B.login, start: "eingang" },
    stops: [],
    keys: [{ w: 0, b: B.eingang }, { w: 1, b: B.login }],
    dbg: { M, ORD }
  };
}
