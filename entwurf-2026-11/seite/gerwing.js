// Szene „shops“ (Szene 3 des Bogens „Leben einer Website“, Beleg Gerwing; Drehbuch konzept/drehbuecher/3-shops.md). Datei der Szene bleibt gerwing.js (SZENENBAU.md, Abschnitt 9).
// Umbau auf Haltepunkte (09.11.2026, Muster Eröffnung): sechs Haltepunkte (Rezept werkzeug/haltepunkte/shops.mjs), Tron-Weg (def.weg), Texte aus inhalt/shops.js, Bildschirme von Laptop und Handy
// als scharfes HTML am Halt (bildschirm.js, Layout shops-schirme.js). Ablauf:
//   eingang  Ankunft aus dem Fluss der Migration (Stellung der Schiene), der Bogen liegt flach, Kennzeile und Überschrift der Wand sind schon lesbar
//   wand     Halt 1: die Giebelwand steht auf, Leistungssatz und Beleg erscheinen; der Punkt steht vor der Wand
//   laptop   Halt 2: der Punkt steckt vorn in den Laptop (Bestellung), Laptop und Handy mit dem echten Shop stehen auf, das Schild hinter der Fläche mit dem Satz, der Lieferschein
//            steht auf, Stempel Fläche, die Steine legen sich Reihe für Reihe im Läuferverband, Stempel ganze Steine
//   palette  Halt 3: Palette mit Steinstapel, Lage für Lage, Schild auf dem Stapel, Stempel Gewicht und Fracht
//   hallen   Halt 4: in der Fahrt dorthin bauen sich Hallen und Haus auf, das Rolltor der mittleren Halle fährt hoch, dann läuft der Punkt über die Weiche durch die Halle zum Haus
//            (der Lieferschein nimmt den Weg durch die Lücke zwischen zweiter und dritter Halle); am Halt: Haken „an Händler“, Schriftzug an der Hauswand, der letzte Stein legt sich in
//            die Terrasse, Haken „geliefert“, Kontaktzeile (Link)
//   ausgang  vom Haus rechts hinaus zum Ausgang der Insel, dort übernimmt die Schiene (Anschluss Schnittstellen)
// Hochkant eigene Anordnung (Handy zuerst): Laptop und Handy stehen vor der Pflasterfläche (Motiv gestapelt: Gerät vorn, Steine, Schild dahinter), das Haus ist schmaler und trägt den
// Schriftzug in größerer Schrift; die Fahrt zum Halt 4 gleitet durch eine Ansicht der Hallen (Rezept: via).
// Bestand übernommen: Wand, Pflasterfläche mit Kontur und Läuferverband, Laptop und Handy mit den Bildschirmfotos, Palette mit Lattung und Lagen, drei Händlerhallen mit Rolltor, Weiche,
// Haus mit Glastüren, Terrasse mit Treppe, Pflanzkübeln, Tisch und Stühlen, Lieferschein mit Stempeln. Neu: Schilder für die Sätze der Halte 2 bis 4, Haken „geliefert“, Kontaktzeile.
import { keyboard } from "./zeichnungen.js";
import { dtPflanze } from "./schreibtisch.js";
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { TEXTE } from "./inhalt/shops.js";
import { SCHILD, SCHIRM, umbrechenDruck, laptopLayout, handyLayout } from "./shops-schirme.js";

// Shopbilder (ImageBitmap), beim Laden der Szene aus bilder/bilder.js dekodiert (folge.js, Block szene:shops); die Bildschirme selbst nehmen die Bilder als Adresse (shops-schirme.js)
let BMP = {};
export function setBilder(b) { BMP = b || {}; }

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

export default function (K) {
  const { F, R, V, COL, Q, PI, THREE, narrow: N } = K;
  void BMP;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const fmt = N ? "n" : "d", SL = SCHILD[fmt], SC = SCHIRM[fmt];
  const WALLC = c3("#eceff4"), HOUSEC = c3("#eaedf2"), STONE = COL.STONE, STONE2 = COL.STONE2, OLD = COL.OLD;
  const TERR = c3("#dcdfe4"), TERRTOP = c3("#e7eaef"), PALC = c3("#dfe2e7"), HALLC = c3("#e9ecf1"), ROOFC = c3("#d5d8dd"), SIGNC = c3("#eef1f6");
  const LAPC = c3("#dee1e6"), SCRC = c3("#3a3a3e");
  const MUTED = "#66666a", REDC = "#d40235";

  // ---------- Haltepunkte (Szenenweg t, K.szT; Rezept werkzeug/haltepunkte/shops.mjs) ----------
  // Fortschritt des Ereignisses am Haltepunkt name: 0 vor der Ankunft, 0 … 1 im Ereignis, 1 danach (rückwärts scrollen spult rückwärts)
  const evN = name => { const q = K.hz && K.hz.stops.find(s => s.name === name); if (!q) return 0; const t = K.szT || 0; return t <= q.an ? 0 : t >= q.ru ? 1 : (t - q.an) / Math.max(1e-6, q.ru - q.an); };
  // Bauzustand je Halt in Ruhe (Rezept, b): eingang 0, wand .1, laptop .45, palette .62, hallen 1 (Hallen und Haus bauen sich in der Fahrt dorthin auf, Rezept: aufbau)

  // ---------- Lage (Bogen: x nach rechts, z zum Betrachter) ----------
  // Flucht der Vorderkanten ZFR (Laptop, Palette, Hallen), Lauflinie des Punktes ZL 0,75 davor. Breitbild: Wand, Laptop und Handy, Fläche, Palette, Hallen auf einer Flucht von links
  // nach rechts, hinten rechts das Haus. Hochkant: Laptop und Handy vor der Fläche (die Fläche rückt um 1,2 nach hinten).
  const CW = .6, RH = .3, NC = N ? 6 : 9, NR = N ? 14 : 10, PX0 = N ? 1.925 : 1.025, PX1 = PX0 + NC * CW, SH = .12, G = .012;
  const ZFR = N ? -.6 : -1.4, ZL = ZFR + .75, ZFF = N ? ZFR - 1.2 : ZFR, PZB = ZFF - NR * RH, PZF = PZB + (NR - .5) * RH;
  const WX0 = N ? -9.4 : -9.8, WW = N ? 4.2 : 5.2, ZW = -5.2;
  const LW = N ? 1.5 : 1.7, LD = 1.0, LH = .07, SHT = N ? .93 : 1.05, LX0 = N ? 2.0 : -2.6, LZF = ZFR;
  const PWD = .5, PHG = .94, PHX0 = N ? 3.75 : -.7, PHZ = ZFR + (N ? .1 : 0);
  const AX0 = 7.65, AX1 = 10.05, AZ0 = ZFR, AZ1 = ZFR - 1.4, AH = 1.42, AP = .3, NL = 8;
  const HL = [[10.95, ZFR, 2.2, 1.2, .8], [13.85, ZFR, 2.4, 1.2, .95], [17.25, ZFR, 2.2, 1.2, .8]];
  const gate = i => HL[i][0] + HL[i][2] / 2;
  const GX = (HL[1][0] + HL[1][2] + HL[2][0]) / 2;               // Lücke zwischen zweiter und dritter Halle (1,0 breit): Weg des Lieferscheins
  const ZH = -10.4, TX0 = 14.3, TX1 = 19.5, TZB = ZH, TZF = ZH + 3.2, TH = .24, SX0 = TX0 + 2.9, SX1 = TX0 + 4.5, NS = 2, RS = TH / NS, TS = .36;
  const HX0 = N ? 14.0 : 12.1, HX1 = N ? 19.8 : 20, HD = 1.8, HWL = HX1 - HX0;
  const ZHS = -6.3, XHS = (SX0 + SX1) / 2;                          // Reihe vor der Treppe: dort steht der Punkt am Halt 4
  // Stationen des Lieferscheins: Halt 2 (rechts neben dem Handy bzw. hochkant rechts neben ihm vor der Fläche), Halt 3 links vor der Palette; Halt 4 in der Reihe vor der Treppe (über die Lücke)
  const P2X = N ? 4.85 : .45, P3X = 7.0;

  // ---------- Texte der Wand und der Schilder (inhalt/shops.js), Umbruch nach der Breite des Trägers (shops-schirme.js) ----------
  const lines = (text, S, font) => umbrechenDruck(text, S.breite / S.e, font).zeilen;
  const uL = (pr, u0) => u0 + pr.w / 2 - pr.t.padX * pr.e;        // Druck links bündig an u0: Mitte des Drucks
  const ZEILE = 1.3;                                               // Zeilenabstand der Schilder (Geviert)
  const W1 = SL.wand, eM = N ? .21 : .13, eT = N ? .36 : .3;
  const mt = K.print([TEXTE.wand.kennzeile], eM, -1, { track: .03, col: MUTED, grp: "wand" });
  const hd = K.print(umbrechenDruck(TEXTE.wand.titel, W1.breite / eT, "serif").zeilen, eT, -1, { font: "serif", lh: 1.08, grp: "wand" });
  const t1 = K.print(lines(TEXTE.wand.text, W1), W1.e, .07, { lh: ZEILE, fade: .025, grp: "wand" });
  const stack = [[mt, 0], [hd, N ? .06 : .04], [t1, N ? .2 : .16]];
  const MT = .36, MB = .44, M0 = (WW - W1.breite) / 2;
  let ys = 0; const yc = stack.map(([pr, g]) => { ys += g; const c = ys + pr.h / 2; ys += pr.h; return c; });
  const HW = Math.round((MT + ys + MB) * 20) / 20;
  // Schild 2 (hinter der Fläche), Schild 3 (auf dem Steinstapel), Schriftzug und Kontaktzeile an der Hauswand
  const S2 = SL.laptop, S3 = SL.palette, S4 = SL.hallen, S5 = SL.kontakt;
  const p2 = K.print(lines(TEXTE.laptop, S2), S2.e, .18, { lh: ZEILE, fade: .03 });
  const p3 = K.print(lines(TEXTE.palette, S3), S3.e, .515, { lh: ZEILE, fade: .025 });
  const p4 = K.print(lines(TEXTE.hallen, S4), S4.e, 2, { lh: ZEILE });
  const PADS = .16;
  const H2 = Math.round((p2.h + 2 * PADS) * 100) / 100, H3 = Math.round((p3.h + 2 * PADS * .7) * 100) / 100;
  // Hauswand: Türen bis TH + 2,1; darüber der Schriftzug, darunter die Kontaktzeile (Trefferfläche mindestens rund 44 px, Drehbuch: Handy)
  const KH = N ? .9 : .8, V4 = TH + 2.1 + .2, HHS = Math.round((V4 + KH + .05 + p4.h + .3) * 100) / 100;
  const ZBACK = Math.min(ZW - HW, ZH - HHS - HD, PZB - .25 - H2) - .4;

  // ---------- Bogen ----------
  K.sheet(-11.6, 24, ZBACK, 3.4);

  // ---------- 1 Wand: liegt flach (Kennzeile und Überschrift lesbar), steht auf, der Satz erscheint ----------
  F.part("wand", 0, .03);
  const wall = K.panel(R, [WX0, ZW], [WX0 + WW, ZW], [0, -1], .01, .055, Q, { over: .04 });
  K.rect(wall, 0, 0, WW, HW, WALLC);
  stack.forEach(([pr], i) => K.onPanel(wall, pr, uL(pr, M0 + (pr === hd ? -.03 : 0)), HW - MT - yc[i], 1, null, .006));

  // ---------- 2 Fläche: Kontur mit Eckmarken (Quadratmeter) ----------
  const tick = .32, cm = [];
  const ln = (a, b) => cm.push([a, b]);
  ln([PX0, PZB], [PX1, PZB]); ln([PX1, PZB], [PX1, PZF]); ln([PX1, PZF], [PX0, PZF]); ln([PX0, PZF], [PX0, PZB]);
  for (const [x, z, dx, dz] of [[PX0, PZB, -1, -1], [PX1, PZB, 1, -1], [PX0, PZF, -1, 1], [PX1, PZF, 1, 1]]) {
    ln([x + dx * .18, z], [x + dx * (.18 + tick), z]); ln([x, z + dz * .18], [x, z + dz * (.18 + tick)]);
  }
  F.sketch(R, cm, .2, .035, { a: .62 });
  // ---------- 3 Ganze Steine im Läuferverband, Reihe für Reihe (Halt 2) ----------
  function slab(par, x0, x1, z0, z1, h, t0, d, o = {}) {
    const walls = o.walls || "", col = o.col, D = z0 - z1, W = x1 - x0, thin = h < .15;
    const op = { over: o.over, nocut: thin, nofold: thin, own: o.own }, r = {};
    if (walls.includes("f")) { r.fr = K.panel(par, [x0, z0], [x1, z0], [0, 1], t0, d, Q, op); K.rect(r.fr, 0, 0, W, h, o.fcol || col); }
    if (walls.includes("b")) { r.bk = K.panel(par, [x0, z1], [x1, z1], [0, -1], t0, d, Q, op); K.rect(r.bk, 0, 0, W, h, col); }
    if (walls.includes("l")) { r.lf = K.panel(par, [x0, z0], [x0, z1], [-1, 0], t0, d, Q, op); K.rect(r.lf, 0, 0, D, h, col); }
    if (walls.includes("r")) { r.rt = K.panel(par, [x1, z0], [x1, z1], [1, 0], t0, d, Q, op); K.rect(r.rt, 0, 0, D, h, col); }
    r.top = F.lift(par, h, t0, d, { over: o.over !== undefined ? o.over : .04, own: o.own });
    F.poly(r.top, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], o.top || col, .5);
    return r;
  }
  // Block wie in schreibtisch.js (Deko auf der Terrasse, Ruhelage knapp unter der tragenden Platte)
  const BUR = .06;
  function blk(par, x0, x1, z0, z1, hs, t0, d, side, topc, lv0 = -40) {
    const pts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dt = d / hs.length;
    let cur = par, Lh = null;
    hs.forEach((h0, i) => {
      const h = h0 + (i ? 0 : BUR), t = t0 + i * dt, lv = lv0 + 2 * i;
      for (let k = 0; k < 4; k++) {
        const a = pts[k], b2 = pts[(k + 1) % 4]; let nx = a[1] - b2[1], nz = b2[0] - a[0]; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
        if ((cx - a[0]) * nx + (cz - a[1]) * nz > 0) { nx = -nx; nz = -nz; }
        K.rect(K.panel(cur, a, b2, [nx, nz], t, dt, Q, { lv, nocut: true, nofold: true, over: .05 }), 0, 0, l, h, side);
      }
      Lh = F.lift(cur, h, t, dt, { lv: lv + 1, over: .04 });
      F.poly(Lh, pts, i === hs.length - 1 ? topc : side, .5, 0, undefined, i ? { nocut: true } : undefined);
      cur = Lh;
    });
    Lh.lvTop = lv0 + 2 * (hs.length - 1) + 1;
    return Lh;
  }
  const DR = .12 / NR;
  for (let r = 0; r < NR; r++) {
    F.part("reihe" + r, .24 + r * DR, .028);
    const za = PZB + r * RH, zf = za + RH, odd = r % 2 === 1;
    const xs = [PX0]; let x = PX0 + (odd ? CW / 2 : CW);
    while (x < PX1 - 1e-6) { xs.push(x); x += CW; }
    xs.push(PX1);
    for (let k = 0; k < xs.length - 1; k++) {
      const xa = xs[k], xb = xs[k + 1];
      const walls = (r === 0 ? "b" : "") + (r === NR - 1 ? "f" : "") + (k === 0 ? "l" : "") + (k === xs.length - 2 ? "r" : "");
      const col = (r * 3 + k) % 5 === 0 ? OLD : (r * 7 + k) % 4 === 0 ? STONE2 : STONE;
      slab(R, xa + G / 2, xb - G / 2, zf - G / 2, za + G / 2, SH, .245 + r * DR + (xa - PX0) * .0008, .028, { walls, col, over: .06 });
    }
  }
  // Schild 2 hinter der Fläche (Halt 2): Papierstreifen steht aus dem Bogen auf, trägt den Satz
  F.part("schild2", .14, .04);
  const s2x0 = N ? PX0 - .1 : PX0, s2x1 = N ? PX1 + .1 : PX1, s2z = PZB - .25, sign2 = K.panel(R, [s2x0, s2z], [s2x1, s2z], [0, -1], .145, .04, Q, { over: .04 });
  K.rect(sign2, 0, 0, s2x1 - s2x0, H2, SIGNC);
  K.onPanel(sign2, p2, uL(p2, (s2x1 - s2x0 - S2.breite) / 2), H2 / 2, 1, null, .006);

  // ---------- Hauswand mit Glastüren (Rückwand der Terrasse), darüber der Schriftzug ----------
  F.part("haus", .74, .05);
  const house = K.panel(R, [HX0, ZH], [HX1, ZH], [0, -1], .745, .07, Q, { over: .04 });
  K.rect(house, 0, 0, HWL, HHS, HOUSEC);
  const houseFace = (x, W, H) => {
    const s = W / HWL, Y = v => H - v * s, line = Math.max(1.5, .012 * s);
    x.fillStyle = ink(.1); x.fillRect(0, 0, W, .1 * s);
    x.fillStyle = ink(.06); x.fillRect(0, Y(TH), W, TH * s);
    const glass = (u0, u1, v0, v1) => {
      const X = u0 * s, w = (u1 - u0) * s, Yt = Y(v1), h = (v1 - v0) * s;
      x.fillStyle = "#dde5e8"; x.fillRect(X, Yt, w, h);
      x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = .05 * s;
      x.beginPath(); x.moveTo(X + w * .18, Yt + h); x.lineTo(X + w * .55, Yt); x.moveTo(X + w * .5, Yt + h); x.lineTo(X + w * .82, Yt + h * .22); x.stroke();
      x.strokeStyle = ink(.5); x.lineWidth = line; x.strokeRect(X, Yt, w, h);
      x.beginPath(); x.moveTo(X + w / 2, Yt); x.lineTo(X + w / 2, Yt + h); x.stroke();
    };
    const du0 = TX0 - HX0 + .15, dw = (TX1 - TX0 - .3 - .4) / 3;
    for (let i = 0; i < 3; i++) {
      const a = du0 + i * (dw + .2); glass(a, a + dw, TH, TH + 2.1);
      x.strokeStyle = ink(.34); x.lineWidth = line; x.beginPath(); x.moveTo(a * s, Y(TH + 1.7)); x.lineTo((a + dw) * s, Y(TH + 1.7)); x.stroke();
      x.fillStyle = ink(.5); x.fillRect((a + dw / 2 - .08) * s, Y(TH + 1.05), .03 * s, .24 * s); x.fillRect((a + dw / 2 + .05) * s, Y(TH + 1.05), .03 * s, .24 * s);
    }
    const wd = Math.min(.9, (TX0 - HX0 - .5) / 2 - .1);
    if (wd > .3) for (let i = 0; i < 2; i++) { const a = .3 + i * (wd + .2); if (a + wd < TX0 - HX0 - .1) glass(a, a + wd, 1.5, 2.65); }
    // Wandlampe rechts neben der letzten Tür
    const lx = (HWL - .3) * s, ly = Y(1.7);
    for (let k = 5; k >= 1; k--) { x.fillStyle = `rgba(255,226,150,${.07 * (6 - k) / 2})`; x.beginPath(); x.arc(lx, ly + .12 * s, k * .11 * s, 0, 2 * PI); x.fill(); }
    x.fillStyle = ink(.5); x.fillRect(lx - .035 * s, ly - .2 * s, .07 * s, .4 * s);
    x.fillStyle = "#f6e4ae"; x.fillRect(lx - .08 * s, ly - .08 * s, .16 * s, .26 * s);
    x.strokeStyle = ink(.6); x.lineWidth = line; x.strokeRect(lx - .08 * s, ly - .08 * s, .16 * s, .26 * s);
    x.fillStyle = ink(.62); x.fillRect(lx - .11 * s, ly - .13 * s, .22 * s, .05 * s); x.fillRect(lx - .1 * s, ly + .18 * s, .2 * s, .03 * s);
  };
  {
    const sd = { own: R, over: .03 };
    K.rect(K.panel(house, [HX0, ZH], [HX0, ZH - HHS], [-1, 0], .81, .05, -Q, sd), 0, 0, HHS, HD, HOUSEC);
    K.rect(K.panel(house, [HX1, ZH], [HX1, ZH - HHS], [1, 0], .81, .05, -Q, sd), 0, 0, HHS, HD, HOUSEC);
    K.rect(K.panel(house, [HX0, ZH - HHS], [HX1, ZH - HHS], [0, -1], .83, .05, -Q, sd), 0, 0, HWL, HD, ROOFC);
  }
  K.onPanel(house, K.decal(Math.min(2400, Math.round(HWL * 280)), Math.min(2400, Math.round(HHS * 280)), houseFace, HWL, HHS, .765), HWL / 2, HHS / 2, 1, null, .005);
  // Schriftzug (Halt 4): erscheint im Ereignis des Haltepunkts „hallen“ (nicht über b: der Bauzustand steht dort schon bei 1)
  const KON = TEXTE.kontakt, uM = (HWL - S4.breite) / 2;
  K.onPanel(house, p4, uL(p4, uM), V4 + KH + .05 + p4.h / 2, 1, null, .007);
  p4.sched = () => K.sm((evN("hallen") - .05) / .12);
  // Kontaktzeile: Druck mit großer Trefferfläche (Link, kern.js K.link), Text links bündig wie der Schriftzug
  {
    const ek = S5.e, pxe = 160, tw = K.measure([KON.text], {}).tw, kw = Math.min(S5.breite, tw * ek + .1), wpx = Math.round(kw / ek * pxe), hpx = Math.round(KH / ek * pxe);
    const kd = K.decal(wpx, hpx, (x, W, H) => {
      x.clearRect(0, 0, W, H); x.font = `500 ${pxe}px "Schibsted Grotesk"`; x.textBaseline = "alphabetic"; x.fillStyle = ink(.92);
      const y = H / 2 + pxe * .34; x.fillText(KON.text, 0, y);
      x.fillStyle = REDC; x.fillRect(0, y + pxe * .14, Math.min(W, x.measureText(KON.text).width), Math.max(2, pxe * .045));
    }, kw, KH, 2);
    kd.textual = true; kd.sched = () => K.sm((evN("hallen") - .55) / .1);
    K.onPanel(house, kd, uM + kw / 2, V4 + KH / 2, 1, null, .007);
    K.link(kd, KON.href);
  }

  // ---------- 5 Terrasse mit Platten und Treppe (vor der Hauswand) ----------
  const T0 = .78;
  F.part("terrasse", T0 - .005, .06);
  const top = F.lift(R, TH, T0, .07, { over: .02 });
  F.poly(top, [[TX0, TZF], [SX0, TZF], [SX1, TZF], [TX1, TZF], [TX1, TZB], [TX0, TZB]], TERRTOP, .5);
  for (let z = TZF - .3; z > TZB + .05; z -= .3) F.line(top, [TX0, z], [TX1, z], .22);
  for (let r = 0, z = TZF; z > TZB + .05; r++, z -= .3) for (let x = TX0 + (r % 2 ? .3 : .6); x < TX1 - .05; x += .6) F.line(top, [x, z], [x, Math.max(TZB, z - .3)], .22);
  const down = { own: R, over: .03 };
  K.rect(K.panel(top, [TX0, TZF], [TX0, TZB], [-1, 0], T0 + .045, .06, -Q, down), 0, 0, TZF - TZB, TH, TERR);
  K.rect(K.panel(top, [TX1, TZF], [TX1, TZB], [1, 0], T0 + .045, .06, -Q, down), 0, 0, TZF - TZB, TH, TERR);
  K.rect(K.panel(top, [TX0, TZF], [SX0, TZF], [0, 1], T0 + .05, .06, -Q, down), 0, 0, SX0 - TX0, TH, TERR);
  K.rect(K.panel(top, [SX1, TZF], [TX1, TZF], [0, 1], T0 + .05, .06, -Q, down), 0, 0, TX1 - SX1, TH, TERR);
  {
    let p = top, z = TZF;
    const n = 2 * NS - 1;
    for (let i = 0; i < n; i++) {
      const riser = i % 2 === 0, len = riser ? RS : TS;
      const nd = K.panel(p, [SX0, z], [SX1, z], [0, 1], T0 + .09 + Math.floor(i / 2) * .014, .05, riser ? -Q : Q, { own: R, over: .05 });
      K.rect(nd, 0, 0, SX1 - SX0, len, riser ? TERR : STONE);
      p = nd; z += len;
    }
  }
  // Lücke für den letzten Stein (eine Zelle im Läuferverband, vorn links), dunkler gezeichnet; der Stein selbst ist ein eigenes Teil (unten), er legt sich am Halt 4
  const LK = [15.2, 15.8, TZF - .3, TZF - .6];
  F.poly(top, [[LK[0], LK[2]], [LK[1], LK[2]], [LK[1], LK[3]], [LK[0], LK[3]]], c3("#cbcdd3"), .5, .0012, undefined, { nocut: true });

  // ---------- Deko auf der Terrasse: Pflanzkübel, Tisch und zwei Stühle ----------
  const DT = .9;
  for (const [i, cx] of [[0, 14.75], [1, 19.1]]) dtPflanze(K, { top, cx, cz: TZB + .75, t: [DT + i * .004, .018], tl: [DT + .014 + i * .004, .04], tag: "kuebel" + i, tagL: "kuebelgruen" + i });
  F.part("moebel", DT, .05);
  const WOOD = c3("#d3d6db"), WOOD2 = c3("#e0e2e8"), CHR = c3("#cacdd2");
  {
    const tz = TZB + 1.8;
    const ped = blk(top, 15.25, 15.55, tz + .15, tz - .15, [.56], DT + .006, .014, WOOD, WOOD2);
    blk(ped, 14.95, 15.85, tz + .32, tz - .32, [.05], DT + .02, .014, WOOD2, WOOD2, ped.lvTop + 1);
    for (const [xa, xb, back] of [[14.45, 14.87, "l"], [16.0, 16.42, "r"]]) {
      const seat = blk(top, xa, xb, tz + .21, tz - .21, [.34], DT + .01, .014, CHR, WOOD2);
      const bx = back === "l" ? [xa, xa + .07] : [xb - .07, xb];
      blk(seat, bx[0], bx[1], tz + .21, tz - .21, [.3], DT + .024, .014, CHR, CHR, seat.lvTop + 1);
    }
  }
  // Der letzte Stein: legt sich im Ereignis von Halt 4 in die Lücke (eigenes Teil, Zeit aus dem Haltepunkt; vorher unsichtbar)
  {
    const sw = LK[1] - LK[0] - .024, sd = LK[2] - LK[3] - .024, g = new THREE.BoxGeometry(sw, .03, sd), st = new THREE.Mesh(g, K.paperMaterial("#e3e8ee"));
    st.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .35, depthWrite: false })));
    const x0 = (LK[0] + LK[1]) / 2, z0 = (LK[2] + LK[3]) / 2; st.visible = false; K.add(st);
    K.anim(() => {
      const k = K.sm((evN("hallen") - .18) / .2); st.visible = k > .001;
      if (st.visible) { st.position.set(x0, TH + .015 + .9 * (1 - k) * (1 - k), z0); st.rotation.z = .25 * (1 - k); }
    });
  }

  // ---------- 2 Laptop und Handy: echter Shop auf den Bildschirmen (Halt 2) ----------
  F.part("laptop", .1, .04);
  const LX1 = LX0 + LW, LZB = LZF - LD;
  const base = slab(R, LX0, LX1, LZF, LZB, LH, .102, .03, { walls: "flr", col: LAPC, over: .03 });
  const KBD = .55;
  K.onFlat(base.top, K.decal(1000, Math.round(1000 * KBD / (LW - .2)), keyboard, LW - .2, KBD, .13), LX0 + LW / 2, LZB + .08 + KBD / 2, .004);
  const scr = K.panel(base.top, [LX0, LZB], [LX1, LZB], [0, -1], .115, .045, Q - .2, { over: .05 });
  K.rect(scr, 0, 0, LW, SHT, SCRC);
  const SPX = 560;
  K.onPanel(scr, K.decal(Math.round(LW * SPX), Math.round(SHT * SPX), (x, W, H) => {
    const bz = .06 * SPX;
    x.fillStyle = "#2f2f33"; rr(x, 0, 0, W, H, .04 * SPX); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(bz, bz, W - 2 * bz, H - 2 * bz);
  }, LW, SHT, .14), LW / 2, SHT / 2, 1, null, .004);
  const ph = K.panel(R, [PHX0, PHZ - .3], [PHX0 + PWD, PHZ - .3], [0, -1], .125, .04, Q, { over: .05 });
  K.rect(ph, 0, 0, PWD, PHG, SCRC);
  const PPX = 560;
  K.onPanel(ph, K.decal(Math.round(PWD * PPX), Math.round(PHG * PPX), (x, W, H) => {
    x.fillStyle = "#2f2f33"; rr(x, 0, 0, W, H, .06 * PPX); x.fill();
    const bz = .03 * PPX, iy = bz * 2.2; x.fillStyle = "#ffffff"; x.fillRect(bz, iy, W - 2 * bz, H - iy - bz * 1.5);
  }, PWD, PHG, .15), PWD / 2, PHG / 2, 1, null, .004);
  // Bildschirme (bildschirm.js): Textur unterwegs, scharfes HTML am Halt „laptop“; die Textur erscheint, wenn der Bildschirm steht
  {
    const sicht = () => {
      const S = K.hz ? K.hz.stops : [], q2 = S.find(q => q.name === "laptop"), q3 = S.find(q => q.name === "palette"), t = K.szT || 0;
      if (!q2 || !q3 || t < q2.an) return 0;
      if (t <= q2.ru) return K.sm(((t - q2.an) / Math.max(1e-6, q2.ru - q2.an) - .12) / .15);
      return 1 - K.sm((t - q2.ru) / Math.max(1e-6, (q3.an - q2.ru) * .25));            // in der Fahrt zur Palette über das erste Viertel aus
    };
    bildschirm(K, { name: "shops-laptop", W: SC.laptop.W, H: SC.laptop.H, w: SC.laptop.w, h: SC.laptop.h, layout: () => laptopLayout(fmt), zustand: () => ({}), sicht,
      aufsetzen: pr => { pr.on = .15; K.onPanel(scr, pr, LW / 2, SHT / 2, 1, null, .006); } });
    bildschirm(K, { name: "shops-handy", W: SC.handy.W, H: SC.handy.H, w: SC.handy.w, h: SC.handy.h, layout: () => handyLayout(fmt), zustand: () => ({}), sicht,
      aufsetzen: pr => { pr.on = .16; K.onPanel(ph, pr, PWD / 2, .045 + SC.handy.h / 2, 1, null, .006); } });
  }

  // ---------- 7 Steinstapel auf Palette mit Lattung (Halt 3): Lagen setzen sich nacheinander, Schild auf dem Stapel ----------
  F.part("palette", .45, .04);
  const pal = slab(R, AX0, AX1, AZ0, AZ1, AH, .455, .045, { walls: "flrb", col: PALC, over: .04 });
  const PXU = 420, LHT = (AH - AP) / NL;
  const palFace = Wm => (x, W, H) => {
    const s = W / Wm;
    x.fillStyle = "#d0d2d8"; x.fillRect(0, 0, W, H);
    x.fillStyle = ink(.1); x.fillRect(0, 0, W, H * .22); x.fillRect(0, H * .8, W, H * .2);
    x.fillStyle = "#696a6d";
    const bw = W * .2, gaps = [[bw, W / 2 - bw / 2], [W / 2 + bw / 2, W - bw]];
    for (const [a, b] of gaps) x.fillRect(a, H * .24, b - a, H * .54);
    x.strokeStyle = ink(.45); x.lineWidth = Math.max(1.5, .01 * s); x.strokeRect(1, 1, W - 2, H - 2);
  };
  const rowFace = (Wm, cwm, k) => (x, W, H) => {
    const s = W / Wm, cw = cwm * s;
    x.fillStyle = k % 3 === 1 ? "#e1e3e9" : "#e6e9ee"; x.fillRect(0, 0, W, H);
    x.strokeStyle = ink(.36); x.lineWidth = Math.max(1.5, .012 * s);
    x.beginPath(); x.moveTo(0, 1); x.lineTo(W, 1); x.moveTo(0, H - 1); x.lineTo(W, H - 1); x.stroke();
    for (let X = (k % 2 ? cw / 2 : cw); X < W - 2; X += cw) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, H); x.stroke(); }
  };
  const faceW = AX1 - AX0, faceD = AZ0 - AZ1;
  for (const [nd, Wm, cwm] of [[pal.fr, faceW, .6], [pal.lf, faceD, .3], [pal.rt, faceD, .3]]) {
    K.onPanel(nd, K.decal(Math.round(Wm * PXU), Math.round(AP * PXU), palFace(Wm), Wm, AP, .49), Wm / 2, AP / 2, -1, null, .004);
    for (let k = 0; k < NL; k++) K.onPanel(nd, K.decal(Math.round(Wm * PXU), Math.round(LHT * PXU), rowFace(Wm, cwm, k), Wm, LHT, .5 + k * .011, .011), Wm / 2, AP + (k + .5) * LHT, -1, null, .004);
  }
  K.onFlat(pal.top, K.decal(Math.round(faceW * PXU), Math.round(faceD * PXU), (x, W, H) => {
    const s = W / faceW, cw = .6 * s, rh = .3 * s;
    x.fillStyle = "#e6e9ee"; x.fillRect(0, 0, W, H);
    x.strokeStyle = ink(.2); x.lineWidth = Math.max(1.5, .01 * s);
    for (let y = rh; y < H - 2; y += rh) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    for (let r = 0; r * rh < H; r++) for (let X = (r % 2 ? cw / 2 : cw); X < W - 2; X += cw) { x.beginPath(); x.moveTo(X, r * rh); x.lineTo(X, Math.min(H, (r + 1) * rh)); x.stroke(); }
  }, faceW, faceD, .59), (AX0 + AX1) / 2, (AZ0 + AZ1) / 2, .004);
  // Schild 3: Karte an der Vorderkante des Stapels, steht auf dem Stapel auf (liegt vorher flach auf ihm)
  const c3x0 = AX0 + .08, c3x1 = AX1 - .08, c3z = AZ0 - .08;
  const card = K.panel(pal.top, [c3x0, c3z], [c3x1, c3z], [0, -1], .49, .03, Q, { over: .04 });
  K.rect(card, 0, 0, c3x1 - c3x0, H3, SIGNC);
  K.onPanel(card, p3, uL(p3, (c3x1 - c3x0 - S3.breite) / 2), H3 / 2, 1, null, .006);

  // ---------- 8 Lager: drei Händlerhallen hinter der Zufahrt, Weiche, zuständige Halle (Aufbau in der Fahrt zu Halt 4) ----------
  F.part("haendler", .62, .05);
  const B_TOR = .72;
  const gateDraw = open => (Wm, Hm) => (x, W, H) => {
    const s = W / Wm, gw0 = 1.15 * s, gh = Math.min(.58 * s, H * .72), X = (W - gw0) / 2, Y = H - gh;
    if (open) {
      x.fillStyle = "#505153"; x.fillRect(X, Y, gw0, gh);
      x.fillStyle = "#d2d5da"; x.fillRect(X, Y, gw0, gh * .2);
      x.strokeStyle = ink(.26); x.lineWidth = Math.max(1, .008 * s); for (let k = 1; k < 3; k++) { x.beginPath(); x.moveTo(X, Y + k * gh * .2 / 3); x.lineTo(X + gw0, Y + k * gh * .2 / 3); x.stroke(); }
    } else {
      x.fillStyle = "#d2d5da"; x.fillRect(X, Y, gw0, gh);
      x.strokeStyle = ink(.26); x.lineWidth = Math.max(1, .008 * s); for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(X, Y + k * gh / 8); x.lineTo(X + gw0, Y + k * gh / 8); x.stroke(); }
    }
    x.strokeStyle = ink(.42); x.lineWidth = Math.max(1.5, .012 * s); x.strokeRect(X, Y, gw0, gh);
    x.fillStyle = ink(.12); x.fillRect(.18 * s, .08 * s, W - .36 * s, .1 * s);
  };
  const halls = HL.map(([x0, z0, w, d, h], i) => {
    const hl = slab(R, x0, x0 + w, z0, z0 - d, h, [.635, .625, .645][i], .05, { walls: "flrb", col: HALLC, top: ROOFC, over: .03 });
    const on = [.665, .655, .675][i], dc = K.decal(Math.round(w * 360), Math.round(h * 360), gateDraw(false)(w, h), w, h, on);
    K.onPanel(hl.fr, dc, w / 2, h / 2, -1, null, .004);
    if (i === 1) { dc.off = B_TOR; K.onPanel(hl.fr, K.decal(Math.round(w * 360), Math.round(h * 360), gateDraw(true)(w, h), w, h, B_TOR, .03), w / 2, h / 2, -1, null, .0075); }
    return hl;
  });
  // Weiche an der Lauflinie vor der ersten Halle: Haarlinie zum Tor der ersten und der dritten Halle; rot (Weg des Punktes) zur zuständigen zweiten
  const WJ = [HL[0][0] + .15, ZL], g0 = gate(0), g2 = gate(2), LV2 = ZL + .38;
  F.sketch(R, [
    [[WJ[0] + .1, ZL - .1], [g0, ZL - .48]], [[g0, ZL - .48], [g0, ZFR]],
    [[WJ[0] + .12, ZL + .06], [WJ[0] + .5, LV2]], [[WJ[0] + .5, LV2], [g2 - .5, LV2]], [[g2 - .5, LV2], [g2, LV2 - .38]], [[g2, LV2 - .38], [g2, ZFR]]
  ], .69, .04, { a: .55 });

  // ---------- Konstruktionsphase: Gerüst je Bauabschnitt kurz vor dem Hochklappen, Bleistiftspur auf den Flächen ----------
  F.geruest({ tags: ["laptop"], t0: .095, t1: .13, du: .025, a: .5 });
  F.geruest({ tags: ["palette"], t0: .445, t1: .48, du: .025, a: .5 });
  F.geruest({ tags: ["haendler"], t0: .615, t1: .66, du: .03, a: .5 });
  F.geruest({ tags: ["haus", "terrasse"], t0: .735, t1: .78, du: .03, a: .5 });
  F.spur({ tags: ["haus", "terrasse", "laptop", "palette", "haendler"], quiet: [house, scr, ph, pal.fr, pal.lf, pal.rt, base.top, sign2, card, ...halls.map(h => h.fr)], a: .3 });

  // ---------- Der Lieferschein: Papierblatt auf Stützstreifen, steht am Halt 2 auf und reist mit dem Punkt ----------
  const L = TEXTE.lieferschein, ROWS = L.zeilen;
  const SW = .9, SCW = 512, SCH = 720, SHT2 = SW * SCH / SCW;
  const SANS = '"Schibsted Grotesk"', SERIF = '"Newsreader"';
  const ease = q => 1 - Math.pow(1 - Math.min(1, Math.max(0, q)), 3);
  function slipDraw(x, W, H, ps) {
    x.clearRect(0, 0, W, H);
    x.textBaseline = "alphabetic"; x.textAlign = "left";
    x.fillStyle = ink(.92); x.font = `300 52px ${SERIF}`; x.fillText(L.titel, 34, 66);
    x.textAlign = "right"; x.fillStyle = MUTED; x.font = `500 19px ${SANS}`; x.fillText(L.hinweis, W - 34, 62); x.textAlign = "left";
    x.strokeStyle = ink(.4); x.lineWidth = 2; x.setLineDash([]); x.beginPath(); x.moveTo(34, 90); x.lineTo(W - 34, 90); x.stroke();
    ROWS.forEach((r, i) => {
      const y0 = 118 + i * 100, p = ps[i];
      x.font = `500 24px ${SANS}`; x.fillStyle = ink(p > 0 ? .7 : .5); x.textAlign = "left"; x.fillText(r.l, 36, y0 + 23);
      x.strokeStyle = ink(.3 * (1 - Math.min(1, p * 2.5))); x.lineWidth = 2; x.setLineDash([2, 7]);
      x.beginPath(); x.moveTo(36, y0 + 72); x.lineTo(W - 36, y0 + 72); x.stroke(); x.setLineDash([]);
      if (p <= 0) return;
      const q = ease(p / .5), sc = 1 + .5 * (1 - q), al = Math.min(1, p * 3.2), rot = (i % 2 ? 1 : -1) * (.02 + (1 - q) * .05);
      x.font = `500 38px ${SANS}`;
      const tw = r.chk ? 50 : x.measureText(r.v).width, bw = tw + 34, bh = 56, bx = 40, by = y0 + 28, cx = bx + bw / 2, cy = by + bh / 2;
      x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(sc, sc); x.globalAlpha = al;
      const col = r.chk ? REDC : "rgb(48,48,51)";
      x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 3.2;
      x.beginPath(); x.roundRect(-bw / 2, -bh / 2, bw, bh, 9); x.stroke();
      if (r.chk) { x.lineWidth = 7; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(-15, 1); x.lineTo(-4, 13); x.lineTo(17, -14); x.stroke(); }
      else { x.textAlign = "center"; x.fillText(r.v, 0, 13); }
      if (p > .5) { const k = (p - .5) / .5; x.globalAlpha = .3 * (1 - k); x.lineWidth = 2; x.beginPath(); x.roundRect(-bw / 2 - 3 - k * 12, -bh / 2 - 3 - k * 12, bw + 6 + k * 24, bh + 6 + k * 24, 12 + k * 6); x.stroke(); }
      x.restore(); x.globalAlpha = 1;
      if (r.n) { x.font = `500 21px ${SANS}`; x.textAlign = "left"; x.fillStyle = ink(.56 * Math.min(1, Math.max(0, (p - .5) * 3))); x.fillText(r.n, bx + bw + 16, by + 36); }
    });
  }
  const slipCv = document.createElement("canvas"); slipCv.width = SCW; slipCv.height = SCH;
  const slipTex = new THREE.CanvasTexture(slipCv); slipTex.colorSpace = THREE.SRGBColorSpace; slipTex.anisotropy = 8; slipTex.minFilter = THREE.LinearMipmapLinearFilter;
  const slipMat = new THREE.MeshBasicMaterial({ map: slipTex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const edgeOf = geo => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .4, depthWrite: false }));
  const slip = new THREE.Group(), blatt = new THREE.Group();
  {
    const bg = new THREE.BoxGeometry(SW, SHT2, .018), bm = new THREE.Mesh(bg, K.paperMaterial("#f6f8fe")); bm.position.y = SHT2 / 2; bm.add(edgeOf(bg));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(SW, SHT2), slipMat); face.position.set(0, SHT2 / 2, .0105); face.renderOrder = 4; face.frustumCulled = false;
    blatt.add(bm, face); blatt.position.set(0, 0, -.16); blatt.rotation.x = -.1; slip.add(blatt);
    const tp = new THREE.Vector3(0, (SHT2 - .12) * Math.cos(.1), -.16 - (SHT2 - .12) * Math.sin(.1) - .03), foot = new THREE.Vector3(0, 0, -.62);
    const len = tp.distanceTo(foot), sg = new THREE.BoxGeometry(SW * .8, len, .014), st = new THREE.Mesh(sg, K.paperMaterial("#e2e5ea"));
    st.position.copy(tp).add(foot).multiplyScalar(.5); st.rotation.x = Math.atan2(tp.z - foot.z, tp.y - foot.y); st.add(edgeOf(sg)); slip.add(st);
    // beim Bau weit unter dem Bogen geparkt (kern.js partBoxes nimmt sonst eine feste Box am Ursprung der Szene als Hindernis); die Animation setzt die Lage
    slip.position.y = -50; slip.visible = false; K.add(slip);
  }
  // Weg des Lieferscheins (Marken des Tron-Weges, siehe WEG): bis ls_a steht er an seiner Station am Halt 2, von ls_a bis ls_t läuft er mit dem Punkt auf der Lauflinie, von ls_t bis ls_b nimmt er
  // den Weg durch die Lücke zwischen zweiter und dritter Halle (gleich lang wie der Weg des Punktes durch die Halle), danach steht er vor der Terrasse
  let MK = null;
  const TRK = [[gate(1) - .6, ZL], [GX, ZL], [GX, ZHS]], TRL = [0, GX - TRK[0][0], GX - TRK[0][0] + (ZL - ZHS)];
  const slipXZ = (s, out) => {
    if (!MK) return out.set(P2X, 0, ZL);
    if (s <= MK.ls_a) return out.set(P2X, 0, ZL);
    if (s <= MK.ls_t) return out.set(P2X + (s - MK.ls_a), 0, ZL);
    const d = Math.min(1, (s - MK.ls_t) / Math.max(1e-6, MK.ls_b - MK.ls_t)) * TRL[2];
    if (d <= TRL[1]) return out.set(TRK[0][0] + d, 0, ZL);
    return out.set(GX, 0, ZL - (d - TRL[1]));
  };
  // Stempel: Fläche und ganze Steine im Ereignis von Halt 2, Gewicht und Fracht im Ereignis von Halt 3 (über den Bauzustand b), an Händler und geliefert im Ereignis von Halt 4 (über die Zeit des Halts)
  const STAMP_B = [.225, .405, .565, .6], STAMP_D = .02, B_BORN = .19;
  let slipKey = "";
  const tmpP = new THREE.Vector3();
  K.anim(b => {
    const born = K.sm((b - B_BORN) / .025);
    slip.visible = born > .001; if (!slip.visible) { slip.position.y = -50; return; }
    slipXZ(K.dotS || 0, tmpP);
    slip.position.set(tmpP.x, 0, tmpP.z); slip.scale.setScalar(Math.max(.001, born));
    const e4 = evN("hallen"), ps = [...STAMP_B.map(t0 => K.win(b, t0, STAMP_D)), K.win(e4, .02, .1), K.win(e4, .42, .1)];
    const bump = Math.max(...ps.map(q => Math.sin(PI * K.win(q, .38, .3))));
    blatt.rotation.x = -.1 - .035 * bump;
    const key2 = ps.map(q => Math.round(q * 40)).join();
    if (key2 === slipKey) return; slipKey = key2;
    slipDraw(slipCv.getContext("2d"), SCW, SCH, ps); slipTex.needsUpdate = true;
  });

  // ---------- Tron-Weg des Punktes (tron.js): nur achsparallele Geraden und Viertelkreise ----------
  // Vom Eingang der Insel (Übernahme vom Fluss der Migration) nach hinten bis vor die Wand (Halt 1), vor ihr nach rechts, nach vorn auf die Lauflinie, vorn in den Laptop (Stecker, Halt 2),
  // daneben wieder hinaus, auf der Lauflinie an Handy, Fläche und Palette (Halt 3) entlang über die Weiche zum Tor der mittleren Halle (Stecker), durch die Halle, hinten hinaus nach hinten,
  // vor der Treppe des Hauses entlang (Halt 4) und rechts am Haus vorbei zum Ausgang der Insel (Anschluss Schnittstellen). Wege liegen auf der Kameraseite.
  const c0 = .035;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o });
    const RB = .5, R2 = .3, R1 = .15;
    const xi = inn[0], zW = ZW + .6, xA = N ? 1.2 : -3.3, xL = LX0 + .4, xL2 = xL + .7, zI = LZF - .3, xT = gate(1), XR = Math.abs(out[0] - 21) < .6 ? out[0] : 21, zJ = ZH - HD - 1.6;
    return [
      w(xi, inn[1], { name: "anfang" }),
      w(xi, zW, { r: RB, name: "wand" }),
      w(xA, zW, { r: RB }),
      w(xA, ZL, { r: R2 }),
      w(xL, ZL, { r: R2 }),
      w(xL, LZF, { name: "laptop", aus: true }),
      w(xL, zI, { r: R1 }), w(xL2, zI, { r: R1 }),
      w(xL2, LZF, { name: "laptop_aus", an: true }),
      w(xL2, ZL, { r: R2 }),
      w(P2X, ZL, { name: "ls_a" }),
      w(P3X, ZL, { name: "palette" }),
      w(xT - .6, ZL, { name: "ls_t" }),
      w(xT, ZL, { r: R2 }),
      w(xT, ZFR, { name: "halle", aus: true }),
      w(xT, ZFR - HL[1][3], { name: "halle_aus", an: true }),
      w(xT, ZHS, { r: RB }),
      w(GX, ZHS, { name: "ls_b" }),
      w(XHS, ZHS, { name: "haus" }),
      w(XR, ZHS, { r: RB }),
      ...(XR !== out[0] ? [w(XR, zJ, { r: RB }), w(out[0], zJ, { r: RB })] : []),
      w(out[0], out[1], { name: "ende" })
    ];
  };
  const weg = { start: "eingang", bHead: 1, tron: ({ out, inn }) => { const W = tronWeg(WEG(out, inn), { r: .3 }); MK = W.marken; return W; } };

  return {
    fov: 32, fovN: 44,
    // Raster (Bestand): zieht mit den ersten Bastellinien ein und ist weg, bevor der Satz der Wand erscheint
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: .004, wave: .0025, d: .04, out: .06 },
    weg,
    stops: [],
    // Bauzustand kommt aus den Haltepunkten (Rezept); die Schlüssel tragen nur Anfang und Ende
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }]
  };
}
