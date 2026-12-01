// Die Modelle der Szene Shops (Beleg Gerwing), frei auf der Seite: Pflasterfläche mit Kontur und ganzen Steinen im Läuferverband, Laptop und Handy mit den echten Bildschirmfotos des Shops,
// Palette mit Steinstapel, drei Händlerhallen mit Weiche und Rolltor, Haus mit Terrasse, Treppe und Deko, der letzte Stein und der Lieferschein, der mit dem Punkt reist und gestempelt wird.
// Aus shops-raum.js der Szene (entwurf-2026-11/seite/, Stand 13.11.2026) übernommen: alle Modelle, ihre Bauzeiten in b, Drucke, Gerüst und Bleistiftspur, Lieferschein mit Stempeln und Weg.
// Weggelassen: Plakat und freie Schrift im Raum (der Text steht als HTML in der Seite), Bogen und Raster, Weg des Punktes (die rote Linie zeichnet seite.js, buehne3d.js projiziert sie).
// Neu: weiche Schatten unter den Modellen, sobald sie stehen (K.schatten); die Zeit der Ereignisse kommt nicht von den Haltepunkten des Kerns, sondern aus K.zs (buehne3d.js setzt es je Bild:
// Punkt auf dem Weg, Häkchen, letzter Stein). Lage aller Teile: lage.js lageShop (SHOP).
// Neu am Halt hallen (19.11.2026): die Terrasse baut sich auf, während die Kamera vor ihr steht: Unterbau, Platten Reihe für Reihe, Treppe, Deko, zuletzt der Stein in der Lücke.
import { bildschirm, bildBereit } from "./bildschirm.js";
import { SCHIRM, BELEG, BILD_LISTE, scheinHB, laptopLayout, handyLayout, lieferscheinBeleg } from "./shops-schirme.js";
import { LIEFERSCHEIN } from "./inhalt/shops.js";
import { fliegerShops } from "./flieger3d.js";
import { SHOP, lageShop } from "./lage.js";

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
// Tastatur des Laptops (aus zeichnungen.js der Szene)
function keyboard(x, W, H) {
  const cols = 14, rows = 5, g = W * .006, kw = (W - g * (cols + 1)) / cols, kh = (H * .78 - g * (rows + 1)) / rows;
  x.strokeStyle = ink(.32); x.lineWidth = Math.max(1, W * .0016);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let X = g + c * (kw + g), w = kw;
    if (r === rows - 1 && c >= 4 && c <= 9) { if (c !== 4) continue; w = kw * 6 + g * 5; }
    rr(x, X, g + r * (kh + g), w, kh, kw * .12); x.stroke();
  }
}
// Pflanzkübel (aus schreibtisch.js der Szene, dtPflanze mit dem Werkzeug block und flap): Topf als Achteck mit Erde, acht Blätter klappen auf
function pflanze(K, o) {
  const { F, THREE, Q } = K, PI = Math.PI, BUR = .06, LV = -40;
  const c = s => { const k = new THREE.Color(s); return [k.r, k.g, k.b]; };
  const oct = (cx, cz, r) => { const R = r / Math.cos(PI / 8); return Array.from({ length: 8 }, (_, k) => [cx + R * Math.cos(PI / 8 + k * PI / 4), cz + R * Math.sin(PI / 8 + k * PI / 4)]); };
  const block = (par, pts, hs, t0, d, oo) => {
    let cur = par, Lh = null; const dt = d / hs.length, n = pts.length; let cx = 0, cz = 0; for (const p of pts) { cx += p[0]; cz += p[1]; } cx /= n; cz /= n;
    hs.forEach((h0, i) => {
      const h = h0 + (i ? 0 : BUR), t = t0 + i * dt, lv = LV + 2 * i;
      for (let k = 0; k < n; k++) {
        const p = pts[k], q = pts[(k + 1) % n]; let nx = p[1] - q[1], nz = q[0] - p[0]; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
        if ((cx - p[0]) * nx + (cz - p[1]) * nz > 0) { nx = -nx; nz = -nz; }
        K.rect(K.panel(cur, p, q, [nx, nz], t, dt, Q, { lv, nocut: true, nofold: true, over: .05 }), 0, 0, l, h, oo.side);
      }
      Lh = F.lift(cur, h, t, dt, { lv: lv + 1, over: .04 });
      F.poly(Lh, pts, i === hs.length - 1 ? oo.top : oo.side, .5, 0, undefined, i ? { nocut: true } : undefined);
      cur = Lh;
    });
    return Lh;
  };
  const flap = (par, a, b, n, t0, d, ang, lv) => K.panel(par, a, b, n, t0, d, ang, { lv, nocut: true, nofold: true, over: .04 });
  const T = o.t, TL = o.tl, plx = o.cx, plz = o.cz, PTR = .26;
  F.part(o.tag, T[0], T[1]);
  const pot = block(o.top, oct(plx, plz, PTR), [.18, .18], T[0], T[1], { side: c("#c9ccd1"), top: c("#66676a") });
  F.part(o.tagL, TL[0], TL[1]);
  const lc = ["#b9c6ab", "#c4cfb7"];
  [[-.4, .62, 1.0], [.5, .56, 1.15], [1.35, .66, .95], [2.25, .5, 1.2], [3.0, .64, 1.05], [3.85, .55, 1.12], [4.75, .6, .98], [5.5, .48, 1.2]].forEach(([az, len, ang], k) => {
    const dx = Math.cos(az), dz = Math.sin(az), tx = -dz, tz = dx, hc = [plx + dx * .05, plz + dz * .05], wd = .12;
    const lf = flap(pot, [hc[0] - tx * wd / 2, hc[1] - tz * wd / 2], [hc[0] + tx * wd / 2, hc[1] + tz * wd / 2], [dx, dz], TL[0] + k * .004, TL[1] - .004 * 4, ang, LV + 4 + k);
    K.P(lf, [[.015, 0], [wd - .015, 0], [wd + .07, len * .45], [wd / 2, len], [-.07, len * .45]], k % 2 ? c(lc[1]) : c(lc[0]));
  });
}

export async function modelle(K, fmt) {
  const { F, R, COL, Q, THREE, sm } = K, N = fmt === "n", PI = Math.PI, SC = SCHIRM[fmt];
  // Schriften und Bilder vor dem Bau (höchstens 4 s): die Texturen zeigen sie vom ersten Zeichnen an
  const lade = f => document.fonts && document.fonts.load ? document.fonts.load(f).catch(() => {}) : Promise.resolve();
  await Promise.race([Promise.all([lade('500 20px "Inter"'), lade('600 20px "Inter"'), lade('700 20px "Inter"'), ...BILD_LISTE.map(bildBereit)]), new Promise(r => setTimeout(r, 4000))]);

  const G = lageShop(fmt);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const HOUSEC = c3("#eaedf2"), STONE = COL.STONE, STONE2 = COL.STONE2, OLD = COL.OLD;
  const TERR = c3("#dcdfe4"), TERRTOP = c3("#e7eaef"), PALC = c3("#dfe2e7"), HALLC = c3("#e9ecf1"), ROOFC = c3("#d5d8dd");
  const LAPC = c3("#dee1e6"), SCRC = c3("#3a3a3e");
  const { CW, RH, NR, PX0, PX1, SH, G: FUGE, ZFR, ZL, PZB, PZF, LW, LH, SHT, LX0, LX1, LZF, LZB, LEAN, PWD, PHG, PHX0, PHZ, AX0, AX1, AZ0, AZ1, AH, AP, NL, HL, FH, GX,
    ZH, TX0, TX1, TZB, TZF, TH, TB, SX0, SX1, NS, RS, TS, HX0, HX1, HD, HWL, HHS, P2X, SW, SHT2, KIPP, SN, XT, XB } = G;
  // Zustand der Ereignisse (buehne3d.js setzt K.zs vor jedem Bild): s Punkt auf dem Weg, mk Marken des Weges, haken(i) 0 … 1
  const zs = () => K.zs || { s: 0, mk: null, haken: [0, 0], ruhe: false };

  // ---------- Fläche: Kontur mit Eckmarken (Quadratmeter) ----------
  const tick = .32, cm = [];
  const ln = (a, b) => cm.push([a, b]);
  ln([PX0, PZB], [PX1, PZB]); ln([PX1, PZB], [PX1, PZF]); ln([PX1, PZF], [PX0, PZF]); ln([PX0, PZF], [PX0, PZB]);
  for (const [x, z, dx, dz] of [[PX0, PZB, -1, -1], [PX1, PZB, 1, -1], [PX0, PZF, -1, 1], [PX1, PZF, 1, 1]]) {
    ln([x + dx * .18, z], [x + dx * (.18 + tick), z]); ln([x, z + dz * .18], [x, z + dz * (.18 + tick)]);
  }
  F.sketch(R, cm, .2, .035, { a: .62 });
  // ---------- Ganze Steine im Läuferverband, Reihe für Reihe (Halt laptop) ----------
  function slab(par, x0, x1, z0, z1, h, t0, d, o = {}) {
    const walls = o.walls || "", col = o.col, D = z0 - z1, W = x1 - x0, thin = h < .15;
    const op = { over: o.over, nocut: thin, nofold: thin, own: o.own, vor: o.vor }, r = {};
    if (walls.includes("f")) { r.fr = K.panel(par, [x0, z0], [x1, z0], [0, 1], t0, d, Q, op); K.rect(r.fr, 0, 0, W, h, o.fcol || col); }
    if (walls.includes("b")) { r.bk = K.panel(par, [x0, z1], [x1, z1], [0, -1], t0, d, Q, op); K.rect(r.bk, 0, 0, W, h, col); }
    if (walls.includes("l")) { r.lf = K.panel(par, [x0, z0], [x0, z1], [-1, 0], t0, d, Q, op); K.rect(r.lf, 0, 0, D, h, col); }
    if (walls.includes("r")) { r.rt = K.panel(par, [x1, z0], [x1, z1], [1, 0], t0, d, Q, op); K.rect(r.rt, 0, 0, D, h, col); }
    r.top = F.lift(par, h, t0, d, { over: o.over !== undefined ? o.over : .04, own: o.own, vor: o.vor });
    F.poly(r.top, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], o.top || col, .5);
    return r;
  }
  // Block (Deko auf der Terrasse, Ruhelage knapp unter der tragenden Platte)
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
      slab(R, xa + FUGE / 2, xb - FUGE / 2, zf - FUGE / 2, za + FUGE / 2, SH, .245 + r * DR + (xa - PX0) * .0008, .028, { walls, col, over: .06 });
    }
  }

  // ---------- Hauswand mit Glastüren und Fenstern (Rückwand der Terrasse), Seitenwände und Dach ----------
  F.part("haus", .74, .05);
  const house = K.panel(R, [HX0, ZH], [HX1, ZH], [0, -1], .745, .07, Q, { over: .04 });
  K.rect(house, 0, 0, HWL, HHS, HOUSEC);
  const houseFace = (x, W, H) => {
    const s = W / HWL, Y = v => H - v * s, line = Math.max(1.5, .012 * s);
    x.fillStyle = ink(.1); x.fillRect(0, 0, W, .1 * s);
    x.fillStyle = ink(.05); x.fillRect(0, .1 * s, W, .16 * s); x.fillStyle = ink(.3); x.fillRect(0, .26 * s, W, line);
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
    if (wd > .3) for (let i = 0; i < 2; i++) {
      const a = .3 + i * (wd + .2); if (a + wd < TX0 - HX0 - .1) {
        glass(a, a + wd, 1.5, 2.65);
        x.fillStyle = ink(.1); x.fillRect((a - .05) * s, Y(1.5) + .07 * s, (wd + .1) * s, .05 * s);
        x.fillStyle = "#f3f5f8"; x.fillRect((a - .08) * s, Y(1.5), (wd + .16) * s, .07 * s);
        x.strokeStyle = ink(.5); x.lineWidth = line; x.strokeRect((a - .08) * s, Y(1.5), (wd + .16) * s, .07 * s);
        x.fillStyle = ink(.08); x.fillRect((a - .05) * s, Y(2.65) - .06 * s, (wd + .1) * s, .06 * s);
      }
    }
    // Wandlampe rechts neben der letzten Tür (aufgemalt)
    const lx = (HWL - .3) * s, ly = Y(1.7);
    for (let k = 5; k >= 1; k--) { x.fillStyle = `rgba(255,226,150,${.07 * (6 - k) / 2})`; x.beginPath(); x.arc(lx, ly + .12 * s, k * .11 * s, 0, 2 * PI); x.fill(); }
    x.fillStyle = ink(.5); x.fillRect(lx - .035 * s, ly - .2 * s, .07 * s, .4 * s);
    x.fillStyle = "#f6e4ae"; x.fillRect(lx - .08 * s, ly - .08 * s, .16 * s, .26 * s);
    x.strokeStyle = ink(.6); x.lineWidth = line; x.strokeRect(lx - .08 * s, ly - .08 * s, .16 * s, .26 * s);
    x.fillStyle = ink(.62); x.fillRect(lx - .11 * s, ly - .13 * s, .22 * s, .05 * s); x.fillRect(lx - .1 * s, ly + .18 * s, .2 * s, .03 * s);
  };
  {
    // Seitenwände und Dach etwas früher als in der Szene: das Haus steht, wenn die Kamera an der Terrasse ankommt (ablauf.js SHOP_B)
    const sd = { own: R, over: .03 };
    K.rect(K.panel(house, [HX0, ZH], [HX0, ZH - HHS], [-1, 0], .785, .045, -Q, sd), 0, 0, HHS, HD, HOUSEC);
    K.rect(K.panel(house, [HX1, ZH], [HX1, ZH - HHS], [1, 0], .785, .045, -Q, sd), 0, 0, HHS, HD, HOUSEC);
    K.rect(K.panel(house, [HX0, ZH - HHS], [HX1, ZH - HHS], [0, -1], .795, .045, -Q, sd), 0, 0, HWL, HD, ROOFC);
  }
  K.onPanel(house, K.decal(Math.min(2400, Math.round(HWL * 280)), Math.min(2400, Math.round(HHS * 280)), houseFace, HWL, HHS, .765), HWL / 2, HHS / 2, 1, null, .005);

  // ---------- Terrasse vor der Hauswand: Unterbau, Platten Reihe für Reihe, Treppe (Halt hallen, die Kamera steht davor) ----------
  // Neu gegenüber der Szene (Erik, 19.11.2026: „nicht genug vom Terrassenaufbau“): statt einer Platte mit aufgemalten Fugen legen sich die Platten einzeln auf den Unterbau, Reihe für Reihe
  // von der Hauswand nach vorn (wie die Steine der Fläche am Halt laptop), erst nach dem Haken „geliefert“ (ablauf.js SHOP_PLAN).
  const TE = SHOP.terrasse, PW = TE.platte.w, PT = TE.platte.t, PL = TE.platte.d, NRP = Math.round((TZF - TZB) / PT);
  const BED = c3("#cfd2d7"), PLATTE2 = c3("#e1e4e9");
  // Reparaturrunde 5 (S6, Befund Schlussdurchsicht 2 „Hausbau kopflastig“: das Haus stand oben, darunter rund eine Fensterhöhe nur Papier, Punkt und Flieger): der Unterbau der Terrasse
  // (Splittbett, Ränder) steht schon mit dem Haus auf (b .79 … .835 statt .845 … .885, im Schritt haus-bau), die Platten aus der Lieferung legen sich erst nach dem Haken „geliefert“
  const T0 = .79;
  F.part("terrasse", T0 - .005, .04);
  const top = F.lift(R, TB, T0, .03, { over: .02 });
  F.poly(top, [[TX0, TZF], [SX0, TZF], [SX1, TZF], [TX1, TZF], [TX1, TZB], [TX0, TZB]], BED, .5);
  const down = { own: R, over: .03 };
  K.rect(K.panel(top, [TX0, TZF], [TX0, TZB], [-1, 0], T0 + .01, .03, -Q, down), 0, 0, TZF - TZB, TB, TERR);
  K.rect(K.panel(top, [TX1, TZF], [TX1, TZB], [1, 0], T0 + .01, .03, -Q, down), 0, 0, TZF - TZB, TB, TERR);
  K.rect(K.panel(top, [TX0, TZF], [SX0, TZF], [0, 1], T0 + .015, .03, -Q, down), 0, 0, SX0 - TX0, TB, TERR);
  K.rect(K.panel(top, [SX1, TZF], [TX1, TZF], [0, 1], T0 + .015, .03, -Q, down), 0, 0, TX1 - SX1, TB, TERR);
  {
    let p = top, z = TZF;
    const n = 2 * NS - 1;
    for (let i = 0; i < n; i++) {
      const riser = i % 2 === 0, len = riser ? RS : TS;
      const nd = K.panel(p, [SX0, z], [SX1, z], [0, 1], .93 + Math.floor(i / 2) * .012, .03, riser ? -Q : Q, { own: R, over: .05 });
      K.rect(nd, 0, 0, SX1 - SX0, len, riser ? TERR : STONE);
      p = nd; z += len;
    }
  }
  // Platten: Reihe j von der Hauswand (0) nach vorn (NRP − 1), Läuferverband (die vorderste Reihe beginnt mit einer ganzen Platte), Fugen wie die Fläche
  for (let j = 0; j < NRP; j++) {
    const za = TZB + j * PT, zf = za + PT, vorn = NRP - 1 - j, odd = vorn % 2 === 1;
    F.part("platten" + j, .872 + j * .06 / (NRP - 1), .02);
    const xs = [TX0]; let x = TX0 + (odd ? PW / 2 : PW);
    while (x < TX1 - 1e-6) { xs.push(x); x += PW; }
    xs.push(TX1);
    for (let k = 0; k < xs.length - 1; k++) {
      const xa = xs[k], xb = xs[k + 1];
      const walls = (j === 0 ? "b" : "") + (j === NRP - 1 ? "f" : "") + (k === 0 ? "l" : "") + (k === xs.length - 2 ? "r" : "");
      // Reparaturrunde 5 (S6): vor .004 (falt.js opt.vor) – die Platte ist erst kurz vor dem Legen da; vorher lagen alle flach auf dem Unterbau und er sah gepflastert aus, bevor geliefert war
      slab(top, xa + FUGE / 2, xb - FUGE / 2, zf - FUGE / 2, za + FUGE / 2, PL, .872 + j * .06 / (NRP - 1) + (xa - TX0) * .001, .016, { walls, col: (j * 3 + k) % 5 === 0 ? PLATTE2 : TERRTOP, over: .05, vor: .004 });
    }
  }

  // ---------- Deko auf der Terrasse: zwei Pflanzkübel, Tisch und zwei Stühle (helle Möbel, graue Kübel, blasses Grün; nichts Rotes), Lage relativ zur Terrasse ----------
  const DT = .955;
  for (const [i, cx, cz] of [[0, TX0 + 2.6, TZB + .5], [1, TX0 + 4.8, TZB + .5]]) pflanze(K, { top, cx, cz, t: [DT + i * .004, .018], tl: [DT + .014 + i * .004, .03], tag: "kuebel" + i, tagL: "kuebelgruen" + i });
  F.part("moebel", DT, .04);
  const WOOD = c3("#d3d6db"), WOOD2 = c3("#e0e2e8"), CHR = c3("#cacdd2");
  {
    const tz = TZB + 2.0, tc = TX0 + 3.65;
    const ped = blk(top, tc - .15, tc + .15, tz + .15, tz - .15, [.56], DT + .006, .014, WOOD, WOOD2);
    blk(ped, tc - .38, tc + .38, tz + .3, tz - .3, [.05], DT + .02, .014, WOOD2, WOOD2, ped.lvTop + 1);
    for (const [xa, xb, back] of [[tc - 1.1, tc - .68, "l"], [tc + .68, tc + 1.1, "r"]]) {
      const seat = blk(top, xa, xb, tz + .21, tz - .21, [.34], DT + .01, .014, CHR, WOOD2);
      const bx = back === "l" ? [xa, xa + .07] : [xb - .07, xb];
      blk(seat, bx[0], bx[1], tz + .21, tz - .21, [.3], DT + .024, .014, CHR, CHR, seat.lvTop + 1);
    }
  }
  // ---------- Laptop und Handy: der echte Shop auf den Bildschirmen (Halt laptop) ----------
  F.part("laptop", .1, .04);
  const base = slab(R, LX0, LX1, LZF, LZB, LH, .102, .03, { walls: "flr", col: LAPC, over: .03 });
  const KBD = .55 * G.LD;                                // Tastatur wächst mit der Tiefe des Unterteils (lage.js SHOP.lage LD)
  K.onFlat(base.top, K.decal(1000, Math.round(1000 * KBD / (LW - .2)), keyboard, LW - .2, KBD, .13), LX0 + LW / 2, LZB + .08 + KBD / 2, .004);
  const scr = K.panel(base.top, [LX0, LZB], [LX1, LZB], [0, -1], .115, .045, Q - LEAN, { over: .05 });
  K.rect(scr, 0, 0, LW, SHT, SCRC);
  const SPX = 560;
  K.onPanel(scr, K.decal(Math.round(LW * SPX), Math.round(SHT * SPX), (x, W, H) => {
    const bz = .06 * SPX;
    x.fillStyle = "#2f2f33"; rr(x, 0, 0, W, H, .04 * SPX); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(bz, bz, W - 2 * bz, H - 2 * bz);
  }, LW, SHT, .1), LW / 2, SHT / 2, 1, null, .004);   // .1 statt .14 (Runde 1, 22.11.2026: „schwarzer Klotz beim Laptop-Aufbau“): Rahmen und helle Fläche stehen schon, während der Deckel aufklappt (.115 … .16)
  const ph = K.panel(R, [PHX0, PHZ - .3], [PHX0 + PWD, PHZ - .3], [0, -1], .125, .04, Q, { over: .05 });
  K.rect(ph, 0, 0, PWD, PHG, SCRC);
  const PPX = 560;
  K.onPanel(ph, K.decal(Math.round(PWD * PPX), Math.round(PHG * PPX), (x, W, H) => {
    x.fillStyle = "#2f2f33"; rr(x, 0, 0, W, H, .06 * PPX); x.fill();
    const bz = .03 * PPX, iy = bz * 2.2; x.fillStyle = "#ffffff"; x.fillRect(bz, iy, W - 2 * bz, H - iy - bz * 1.5);
  }, PWD, PHG, .11), PWD / 2, PHG / 2, 1, null, .004);   // .11 statt .15: wie der Laptop, das Handy steht nicht als dunkler Block auf (Flächen ab .125)
  // Bildschirme (bildschirm.js): Textur mit dem Foto, sobald der Bildschirm steht (wie Neue Website ohne HTML darüber: die Geräte stehen auf der Seite kleiner als in der Welt)
  bildschirm(K, { name: "shops-laptop", W: SC.laptop.W, H: SC.laptop.H, w: SC.laptop.w, h: SC.laptop.h, layout: () => laptopLayout(fmt), zustand: () => ({}), sicht: () => 0, textur: 1.8,
    aufsetzen: pr => { pr.on = fmt === "n" ? .135 : .15; if (fmt === "n") pr.fade = .02; K.onPanel(scr, pr, LW / 2, SHT / 2, 1, null, .006); } });
  bildschirm(K, { name: "shops-handy", W: SC.handy.W, H: SC.handy.H, w: SC.handy.w, h: SC.handy.h, layout: () => handyLayout(fmt), zustand: () => ({}), sicht: () => 0, textur: 2.5,
    aufsetzen: pr => { pr.on = fmt === "n" ? .135 : .16; if (fmt === "n") pr.fade = .02; K.onPanel(ph, pr, PWD / 2, .045 + SC.handy.h / 2, 1, null, .006); } });   // Runde 26 (24.11.2026, Befund „Handy-Bildschirm bleibt weiß, der Laptop zeigt schon sein Bild“): am Handy blenden beide Fotos zusammen bei b .135 ein (fertig .155, vor dem Ende des Aufbaus bei .17); Breitbild unverändert (.15 / .16)

  // ---------- Steinstapel auf Palette (Halt palette): erst die Holzpalette, dann Lage für Lage die Steine ----------
  // Polish P3 (23.11.2026, C5 „glatter Klotz mit Fugenlinien, wirkt wie ein Glaskasten“): statt eines Quaders mit aufgedruckten Lagen eine Palette aus Brettern und Klötzen (drei Bodenbretter,
  // neun Klötze, fünf Deckbretter; durch die Gabelöffnungen sieht man hindurch) und darauf NL Lagen Steine, jede ein eigener Stapel mit Läuferfugen an den Seiten, der sich auf die vorige setzt.
  // Die Folie ist nur eine Hülle aus Haarlinien, die sich legt, wenn der Stapel steht.
  F.part("palette", .45, .04);
  const HOLZ = c3("#d9d4cc"), HOLZ2 = c3("#cfc9c0"), STEINC = c3("#e4e7ec");
  const PW0 = AX1 - AX0, PD0 = AZ0 - AZ1, BB = .05, KL = .18, DB = AP - BB - KL;             // Bodenbrett, Klotz, Deckbrett (zusammen AP)
  const zRow = [AZ0, (AZ0 + AZ1) / 2 + .11, AZ1 + .22], KB = .26, KT = .22;                 // Reihen der Bretter und Klötze (Vorderkante), Klotz breit × tief
  const palQuiet = [];
  const unten = F.lift(R, 0, .455, .001);
  zRow.forEach((z, i) => slab(unten, AX0, AX1, z, z - KT, BB, .455 + i * .004, .012, { walls: "flrb", col: HOLZ2, over: .03 }));
  const klotzBasis = F.lift(R, BB, .462, .001);
  for (const z of zRow) for (const x of [AX0, (AX0 + AX1 - KB) / 2, AX1 - KB]) slab(klotzBasis, x, x + KB, z, z - KT, KL, .462 + (AZ0 - z) * .004, .014, { walls: "flrb", col: HOLZ, over: .03 });
  const deck = F.lift(R, BB + KL, .474, .001), NB = 5, BG = .05, BT = (PD0 - (NB - 1) * BG) / NB;
  for (let i = 0; i < NB; i++) { const z = AZ0 - i * (BT + BG); slab(deck, AX0, AX1, z, z - BT, DB, .474 + i * .003, .012, { walls: "flrb", col: i % 2 ? HOLZ2 : HOLZ, over: .03 }); }
  // Steinlagen: ein wenig eingerückt (so liegt die Palette als Rand sichtbar unter dem Stapel), je Lage Läuferverband an Front und Seiten
  const EIN = .05, QX0 = AX0 + EIN, QX1 = AX1 - EIN, QZ0 = AZ0 - EIN, QZ1 = AZ1 + EIN, SWm = QX1 - QX0, SDm = QZ0 - QZ1, PXU = 420, LHT = (AH - AP) / NL;
  const rowFace = (Wm, cwm, k) => (x, W, H) => {
    const s = W / Wm, cw = cwm * s;
    x.fillStyle = k % 3 === 1 ? "#e1e4e9" : "#e7eaef"; x.fillRect(0, 0, W, H);
    x.strokeStyle = ink(.3); x.lineWidth = Math.max(1.5, .011 * s);
    x.beginPath(); x.moveTo(0, H - 1); x.lineTo(W, H - 1); x.stroke();                                      // Lagerfuge unten
    for (let X = (k % 2 ? cw / 2 : cw); X < W - 2; X += cw) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, H); x.stroke(); }
    x.fillStyle = ink(.05); x.fillRect(0, 0, W, H * .18);                                                    // leichte Kante oben: die Lage darüber wirft einen Hauch Schatten
  };
  // VOR (Polish R2, falt.js opt.vor): eine Lage ist erst kurz vor ihrem Absetzen da; vorher lagen alle noch kommenden Lagen als flaches, durchsichtiges Netz (wie ein Tablett) auf dem Stapel
  const TL0 = .495, TLD = .011, VOR = .0005, SETZ = .45;
  // eigenes Teil: das Gerüst der Palette (F.geruest palette) zeigt nur Bretter und Klötze, nicht acht Rahmen übereinander; die Lagen tragen keine Bleistiftspur (F.spur)
  F.part("stapel", TL0 - .005, .02);
  let lage = deck, oben = null;
  for (let k = 0; k < NL; k++) {
    // Polish R2: jede Lage kommt fertig gefaltet von oben (SETZ über ihrem Platz) und setzt sich auf die vorige (kein halb offenes Netz mehr auf dem Stapel); vorher ist sie nicht da (VOR)
    const t = TL0 + k * TLD, hoch = F.lift(lage, SETZ, 0, .001), ab = F.lift(hoch, -SETZ, t, .009, { vor: VOR, over: .02 });
    const r = slab(ab, QX0, QX1, QZ0, QZ1, LHT, t - .003, .001, { walls: "flrb", col: STEINC, over: 0 });
    for (const [nd, Wm, cwm] of [[r.fr, SWm, .6], [r.lf, SDm, .3], [r.rt, SDm, .3]]) { K.onPanel(nd, K.decal(Math.round(Wm * PXU), Math.round(LHT * PXU), rowFace(Wm, cwm, k), Wm, LHT, t - .002, .002), Wm / 2, LHT / 2, -1, null, .004); palQuiet.push(nd); }
    lage = r.top; oben = r;
  }
  // Oberseite der obersten Lage: Steine im Läuferverband
  K.onFlat(oben.top, K.decal(Math.round(SWm * PXU), Math.round(SDm * PXU), (x, W, H) => {
    const s = W / SWm, cw = .6 * s, rh = .3 * s;
    x.fillStyle = "#e7eaef"; x.fillRect(0, 0, W, H);
    x.strokeStyle = ink(.2); x.lineWidth = Math.max(1.5, .01 * s);
    for (let y = rh; y < H - 2; y += rh) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    for (let r = 0; r * rh < H; r++) for (let X = (r % 2 ? cw / 2 : cw); X < W - 2; X += cw) { x.beginPath(); x.moveTo(X, r * rh); x.lineTo(X, Math.min(H, (r + 1) * rh)); x.stroke(); }
  }, SWm, SDm, TL0 + NL * TLD), (QX0 + QX1) / 2, (QZ0 + QZ1) / 2, .004);
  // Folie: Haarlinien-Hülle knapp um den Stapel und zwei Umreifungsbänder, legt sich, wenn die letzte Lage steht
  {
    const FO = .025, hb = new THREE.BoxGeometry(SWm + 2 * FO, AH - AP + FO, SDm + 2 * FO), hm = new THREE.LineBasicMaterial({ color: 0x5a6b85, transparent: true, opacity: 0, depthWrite: false });
    const huelle = new THREE.LineSegments(new THREE.EdgesGeometry(hb), hm); huelle.position.set((QX0 + QX1) / 2, AP + (AH - AP + FO) / 2, (QZ0 + QZ1) / 2);
    const P = [], y0 = AP + .02, y1 = AH + FO, za = QZ0 + FO, zb = QZ1 - FO;
    for (const u of [.3, .7]) { const x = QX0 + SWm * u; P.push(x, y0, za, x, y1, za, x, y1, za, x, y1, zb); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    const band = new THREE.LineSegments(bg, hm);
    K.add(huelle); K.add(band);
    const T_FOLIE = TL0 + NL * TLD + .004;
    K.anim(b => { const o = .32 * sm((b - T_FOLIE) / .012); hm.opacity = o; huelle.visible = band.visible = o > .002; });
  }

  // ---------- Lager: drei Händlerhallen, zuständige Halle mit Rolltor (Aufbau in der Fahrt zum Halt hallen) ----------
  // Runde 2 (22.11.2026, Erik: „die Hallen wirken klotzig … etwas Charakter, Proportion, Dachkante, Tor“): statt Würfeln mit flachem Deckel flache Hallen mit Satteldach (lage.js SHOP.halle.dach):
  // Giebelwände vorn und hinten, Seitenwände in Traufhöhe, zwei Dachflächen klappen von den Seitenwänden zum First (wie der Deckel einer Faltschachtel); auf dem Dach Trapezblech, im Giebel eine
  // Lüftung, über dem Tor eine Blende. Die Weiche (graue Haarlinien zu den Toren der anderen Hallen) ist weg: sie lag schräg unter den Hallen und sah wie ein Fehler aus.
  F.part("haendler", .62, .05);
  const B_TOR = .70;   // .70 statt .72 (Abnahme 20.11.2026): hallen-bau endet bei .735, bevor das Haus beginnt (ablauf.js SHOP_PLAN); das Tor ist dann offen
  const DACH = SHOP.halle.dach * PI / 180;
  // Vorderseite (Giebelwand) als Druck: Tor, Blende darüber, Sockel, im Giebel eine Lüftung; Wm × Hm = Breite × Firsthöhe, h Traufhöhe
  const gateDraw = open => (Wm, Hm, h) => (x, W, H) => {
    const s = W / Wm, Y = v => H - v * s, gw0 = Math.min(1.5 * s, W * .56), gh = Math.min(1.0 * s, h * s * .66), X = (W - gw0) / 2, Yt = H - gh;
    x.fillStyle = ink(.07); x.fillRect(0, H - .1 * s, W, .1 * s);                                       // Sockel
    if (open) {
      x.fillStyle = "#505153"; x.fillRect(X, Yt, gw0, gh);
      x.fillStyle = "#d2d5da"; x.fillRect(X, Yt, gw0, gh * .2);
      x.strokeStyle = ink(.26); x.lineWidth = Math.max(1, .008 * s); for (let k = 1; k < 3; k++) { x.beginPath(); x.moveTo(X, Yt + k * gh * .2 / 3); x.lineTo(X + gw0, Yt + k * gh * .2 / 3); x.stroke(); }
    } else {
      x.fillStyle = "#d2d5da"; x.fillRect(X, Yt, gw0, gh);
      x.strokeStyle = ink(.26); x.lineWidth = Math.max(1, .008 * s); for (let k = 1; k < 8; k++) { x.beginPath(); x.moveTo(X, Yt + k * gh / 8); x.lineTo(X + gw0, Yt + k * gh / 8); x.stroke(); }
    }
    x.strokeStyle = ink(.42); x.lineWidth = Math.max(1.5, .012 * s); x.strokeRect(X, Yt, gw0, gh);
    if (open) return;                                                                                // das offene Tor liegt als zweiter Druck über dem geschlossenen
    x.fillStyle = ink(.1); x.fillRect(X - .1 * s, Yt - .2 * s, gw0 + .2 * s, .1 * s);                  // Blende über dem Tor
    x.fillStyle = ink(.08); x.fillRect(.12 * s, Y(h) , W - .24 * s, .05 * s);                          // Traufkante
    const lr = .17 * s, ly = Y(h + (Hm - h) * .42);                                                   // Lüftung im Giebel
    x.fillStyle = "#e1e4e9"; x.beginPath(); x.arc(W / 2, ly, lr, 0, 2 * PI); x.fill();
    x.strokeStyle = ink(.4); x.lineWidth = Math.max(1.2, .01 * s); x.stroke();
    x.strokeStyle = ink(.28); for (let k = -2; k <= 2; k++) { const yy = ly + k * lr * .36, hw = Math.sqrt(Math.max(0, lr * lr - (k * lr * .36) ** 2)) * .8; x.beginPath(); x.moveTo(W / 2 - hw, yy); x.lineTo(W / 2 + hw, yy); x.stroke(); }
  };
  // Trapezblech: Rippen in Fallrichtung (v vom Scharnier weg), Wm × Hm = Tiefe × Länge der Dachfläche
  const blech = (Wm, Hm) => (x, W, H) => {
    const s = W / Wm; x.strokeStyle = ink(.16); x.lineWidth = Math.max(1, .008 * s);
    for (let u = .22; u < Wm - .1; u += .22) { x.beginPath(); x.moveTo(u * s, .04 * s); x.lineTo(u * s, H - .02 * s); x.stroke(); }
    x.fillStyle = ink(.1); x.fillRect(0, H - .05 * s, W, .05 * s);                                     // First
  };
  const halls = [];
  for (let i = 0; i < HL.length; i++) {
    const [x0, z0, w, d, h] = HL[i], x1 = x0 + w, z1 = z0 - d, fh = FH(w), t0 = [.635, .625, .645][i], dd = .032, op = { over: .03, vor: .001 };          // vor (Polish R2): kein flaches Netz in der Kamerafahrt, die Halle klappt aus dem Boden auf
    const giebel = [[0, 0], [w, 0], [w, h], [w / 2, h + fh], [0, h]];
    const fr = K.panel(R, [x0, z0], [x1, z0], [0, 1], t0, dd, Q, op); K.P(fr, giebel, HALLC);
    const bk = K.panel(R, [x0, z1], [x1, z1], [0, -1], t0, dd, Q, op); K.P(bk, giebel, HALLC);
    const lf = K.panel(R, [x0, z0], [x0, z1], [-1, 0], t0 + .006, dd, Q, op); K.rect(lf, 0, 0, d, h, HALLC);
    const rt = K.panel(R, [x1, z0], [x1, z1], [1, 0], t0 + .006, dd, Q, op); K.rect(rt, 0, 0, d, h, HALLC);
    // Dachflächen: an der Oberkante der Seitenwände, um (90° − Neigung) nach innen geklappt, treffen sich im First
    const L = w / 2 / Math.cos(DACH) - .004, td = t0 + .012;                                         // klappt schon, während die Wände stehen (sonst ragt die Fläche kurz senkrecht über die Wand)
    for (const [wd, xa] of [[lf, x0 - h], [rt, x1 + h]]) {
      const n = wd === lf ? [-1, 0] : [1, 0], dach = K.panel(wd, [xa, z0], [xa, z1], n, td, .03, Q - DACH, op);
      K.rect(dach, 0, 0, d, L, ROOFC);
      K.onPanel(dach, K.decal(Math.round(d * 300), Math.round(L * 300), blech(d, L), d, L, td + .02), d / 2, L / 2, -1, null, .004);
    }
    const on = [.665, .655, .675][i], dc = K.decal(Math.round(w * 360), Math.round((h + fh) * 360), gateDraw(false)(w, h + fh, h), w, h + fh, on);
    K.onPanel(fr, dc, w / 2, (h + fh) / 2, -1, null, .004);
    // Rolltor der mittleren (zuständigen) Halle: fährt bei B_TOR hoch (das geschlossene Tor blendet aus, das offene ein)
    if (i === 1) { dc.sched = b => sm((b - on) / .025) * (1 - sm((b - B_TOR) / .03)); K.onPanel(fr, K.decal(Math.round(w * 360), Math.round((h + fh) * 360), gateDraw(true)(w, h + fh, h), w, h + fh, B_TOR, .03), w / 2, (h + fh) / 2, -1, null, .0075); }
    halls.push({ fr });
  }

  // ---------- Schatten: weiches Oval unter den Modellen, solange sie stehen (die Seite ist der Boden) ----------
  const auf = (b0, b1) => b => sm((b - b0) / (b1 - b0));
  K.schatten(LX0, PHX0 + PWD, LZB, LZF, auf(.11, .15));
  K.schatten(AX0, AX1, AZ1, AZ0, auf(.46, .5));
  K.schatten(HL[0][0], HL[2][0] + HL[2][2], Math.min(...HL.map(q => q[1] - q[3])), ZFR, auf(.64, .68));
  K.schatten(HX0, HX1, ZH - HD, ZH, auf(.76, .84));

  // ---------- Konstruktionsphase: Gerüst je Bauabschnitt kurz vor dem Hochklappen, Bleistiftspur auf den Flächen ----------
  F.geruest({ tags: ["laptop"], t0: .095, t1: .13, du: .025, a: .5 });
  // Prüfung Breitbild 01.12.2026 (M8, 2560 × 1440 Halt palette: freie Skizzenstriche rechts neben der Leiste): derselbe Fehler wie beim Haus (Runde 6, unten): t1 − t0 − 1,9 · du war
  // bei den Hallen negativ (.04 − .057), die Striche der rechten Halle begannen ab b ≈ .608, also schon am Halt palette (b .62), wo die Hallen im breiten Rand angeschnitten stehen; bei
  // der Palette ebenso (ab b ≈ .4325, am Halt laptop b .435). Im Breitbild du so, dass kein Strich vor t0 beginnt; Handy unverändert
  const DU = fmt === "n" ? { palette: .025, haendler: .03 } : { palette: .018, haendler: .02 };
  F.geruest({ tags: ["palette"], t0: .445, t1: .48, du: DU.palette, a: .5 });
  F.geruest({ tags: ["haendler"], t0: .625, t1: .665, du: DU.haendler, a: .5 });
  // t0 .745 statt .735 (Abnahme 20.11.2026): das Gerüst stand sonst im Blick auf die Hallen (b .735, ablauf.js) rechts angeschnitten.
  // Runde 6 (22.11.2026, Befund „zwei Haarlinien oben rechts in kamera-terrasse“): t1 .80 statt .78, du .02 statt .03. falt.js geruestOf verteilt die Striche auf t1 − t0 − 1,9 · du;
  // mit .78/.03 war das negativ, die rechten Kanten des Hauses begannen schon bei b ≈ .723, also während der Fahrt (b .735) ohne Haus
  F.geruest({ tags: ["haus"], t0: .745, t1: .80, du: .02, a: .5 });
  F.geruest({ tags: ["terrasse"], t0: .77, t1: .81, du: .02, a: .5 });     // Reparaturrunde 5 (S6): mit dem Unterbau früher (vorher .832 … .86)
  F.spur({ tags: ["haus", "terrasse", "laptop", "palette", "haendler"], quiet: [house, scr, ph, ...palQuiet, base.top, ...halls.map(h => h.fr)], a: .3 });

  // ---------- Der Lieferschein: Papierblatt auf Stützstreifen, steht am Halt laptop auf und reist mit dem Punkt ----------
  // Inhalt ist ein Bildschirm (Textur; bildschirm.js, Layout shops-schirme.js lieferscheinBeleg), je Station ein Stempel
  const LS = LIEFERSCHEIN, ROWS = LS.zeilen, SCW = BELEG.W, SCH = scheinHB(LS);
  if (SCW !== SHOP.schein.W || SCH !== SHOP.schein.H) console.warn(`[gesamt] Lieferschein ${SCW} × ${SCH}, lage.js SHOP.schein rechnet mit ${SHOP.schein.W} × ${SHOP.schein.H}`);
  const STEMPEL = { b: [.225, .405, .565, .6], d: .02, born: .19 };
  const edgeOf = geo => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .4, depthWrite: false }));
  const slip = new THREE.Group(), blatt = new THREE.Group();
  {
    const bg = new THREE.BoxGeometry(SW, SHT2, .018), bm = new THREE.Mesh(bg, K.paperMaterial("#f6f8fe")); bm.position.y = SHT2 / 2; bm.add(edgeOf(bg));
    blatt.add(bm); blatt.position.set(0, 0, -SHOP.schein.tief); blatt.rotation.x = -KIPP; slip.add(blatt);
    const tp = new THREE.Vector3(0, (SHT2 - .12) * Math.cos(KIPP), -SHOP.schein.tief - (SHT2 - .12) * Math.sin(KIPP) - .03), foot = new THREE.Vector3(0, 0, -SHOP.schein.tief - SHT2 * .36);
    const len = tp.distanceTo(foot), sg = new THREE.BoxGeometry(SW * .8, len, .014), st = new THREE.Mesh(sg, K.paperMaterial("#e2e5ea"));
    st.position.copy(tp).add(foot).multiplyScalar(.5); st.rotation.x = Math.atan2(tp.z - foot.z, tp.y - foot.y); st.add(edgeOf(sg)); slip.add(st);
    slip.visible = false; K.add(slip);
  }
  // Runde 8 (C3 „Quadrat am Handy“): der Lieferschein erscheint und vergeht über die Deckkraft in voller Größe, nicht mehr über den Maßstab (er wuchs aus einem Punkt und stand am Handy bei
  // haus-bau ≈ .9 als 12-px-Quadrat unter dem Haus, im Breitbild am Anfang von laptop ebenso klein). Das Papier hat im Kern keine Deckkraft (falt.js PAPER_FRAG schreibt 1.0): seine beiden
  // Materialien bekommen hier eine eigene (uA), durchsichtig nur während des Ein- und Ausblendens; die Kanten gehen mit (Grundwert .4), der Beleg (bildschirm.js) über pr.sched.
  const slipMats = [], slipKanten = [];
  slip.traverse(o => { if (o.isLineSegments) slipKanten.push(o.material); else if (o.isMesh && o.material.uniforms) slipMats.push(o.material); });
  for (const m of slipMats) {
    m.uniforms.uA = { value: 1 };
    m.fragmentShader = m.fragmentShader.replace("void main() {", "uniform float uA;\n  void main() {").replace("gl_FragColor = vec4(mix(vec3(1.0), c, k), 1.0);", "gl_FragColor = vec4(mix(vec3(1.0), c, k), uA);");
  }
  let slipOp = 1;
  const slipDeckkraft = o => {
    o = o > .999 ? 1 : o; if (o === slipOp) return; slipOp = o;
    const t = o < 1;
    for (const m of slipMats) { m.uniforms.uA.value = o; if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; } }
    for (const m of slipKanten) m.opacity = .4 * o;
  };
  // Ruckler (01.12.2026): den durchsichtigen Zustand beim Vorwärmen mit übersetzen (kern-klein.js vorwaermenAsync), sonst linkt er erst beim ersten Einblenden
  { let vor = 1; if (K.variante) K.variante(an => { if (an) { vor = slipOp; slipDeckkraft(.5); } else slipDeckkraft(vor); }); }
  let PS = ROWS.map(() => 0);
  const lsBeleg = bildschirm(K, { name: "shops-lieferschein", W: SCW, H: SCH, w: SW, h: SHT2, layout: z => lieferscheinBeleg(LS, z.ps).el, zustand: () => ({ ps: PS.map(q => Math.round(q * 40) / 40) }),
    sicht: () => 0, textur: 3,
    aufsetzen: pr => { pr.on = -1; pr.mat.opacity = 1; pr.sched = () => slipOp; pr.mesh.position.set(0, SHT2 / 2, .0105); blatt.add(pr.mesh); } });
  // Weg des Lieferscheins (Marken des Weges): bis ls_a steht er an seiner Station am Halt laptop, von ls_a bis ls_t läuft er mit dem Punkt auf der Lauflinie und wartet links vor dem Tor
  // der mittleren Halle (XT), solange der Punkt in der Halle ist; ab halle_aus fährt er auf der Lauflinie mit zur Terrasse und steht ab ls_b links vor ihr (XB)
  // Handy (Runde 4): an den Hallen bei SN, ab SN.weg[1] links vor der Terrasse (XB auf der Lauflinie, wie im Breitbild)
  // Runde 8 (B2 „Lieferschein angeschnitten am rechten Rand“): das Stück ls_a → palette legt er nicht mehr in an-palette zurück (die Kamera steht dann noch am Laptop, die Palettenstation P3X
  // liegt bei 1366/1440 genau am rechten Fensterrand, dort stand er angeschnitten, bis die Kamera anfuhr), sondern im Takt der Kamerafahrt laptop → palette (kam: ablauf.js shopKamBei):
  // er bleibt neben dem Laptop stehen, während der Punkt vorausläuft, und ist in beiden Halten ganz im Bild. Ab palette wie zuvor mit dem Punkt.
  const slipXZ = (s, MK, out, b, kam) => {
    if (N) return b < SN.weg[1] ? out.set(SN.x, 0, SN.z) : out.set(XB, 0, ZL);
    if (!MK || s <= MK.ls_a) return out.set(P2X, 0, ZL);
    if (s <= MK.ls_t) {
      const v = !kam || kam[0] !== "laptop" ? 1 : kam[1] === "palette" ? kam[2] : 0;
      const x = P2X + (Math.min(s, MK.palette) - MK.ls_a) * v + Math.max(0, s - MK.palette);
      // Reparaturrunde 5 (M1): solange die Kamera an der Palette steht (dort steht der Text palette), fährt er höchstens bis G.lsFrei (buehne3d.js shops frei: unter der Schrift frei);
      // in der Kamerafahrt zu den Hallen rückt er im Takt der Kamera an seinen Platz
      const xf = Math.min(x, G.lsFrei === undefined ? Infinity : G.lsFrei), u = !kam || kam[0] === "laptop" ? 0 : kam[0] === "palette" ? (kam[1] === "hallen" ? kam[2] : 0) : 1;
      return out.set(xf + (x - xf) * u, 0, ZL);
    }
    if (s <= MK.halle_aus) return out.set(XT, 0, ZL);
    const u = Math.min(1, (s - MK.halle_aus) / Math.max(1e-6, MK.ls_b - MK.halle_aus));
    return out.set(XT + (XB - XT) * u, 0, ZL);
  };
  const tmpP = new THREE.Vector3();
  K.anim(b => {
    const born = N ? (b < SN.weg[1] ? sm((b - SN.born) / .03) * (1 - sm((b - SN.weg[0]) / (SN.weg[1] - SN.weg[0]))) : sm((b - SN.neu[0]) / (SN.neu[1] - SN.neu[0])))
      : sm((b - STEMPEL.born) / .025);
    slip.visible = born > .001; if (!slip.visible) return;
    const Z = zs();
    slipXZ(Z.s, Z.mk, tmpP, b, Z.kam);
    slip.position.set(tmpP.x, 0, tmpP.z); slipDeckkraft(born);
    // Größe (Polish P3, lage.js SHOP.schein.gross): am Laptop und an der Palette SK0, auf der Fahrt zu den Hallen (palette → ls_t) wächst er auf die volle Größe SW, in der ihn der Flieger faltet
    // Reparaturrunde 5 (M1, Befund: am Ende des Halts palette wuchs er in flachen Fenstern über die Satzzeilen): er wächst erst in der Kamerafahrt zu den Hallen (kam palette → hallen),
    // wenn der Text palette ausgeblendet ist, im Takt der Kamera; danach volle Größe
    const MK = Z.mk, kam = Z.kam, ug = !MK || Z.s < MK.ls_t - 1e-6 || !kam ? 0 : kam[0] === "palette" ? (kam[1] === "hallen" ? kam[2] : 0) : kam[0] === "laptop" ? 0 : 1;
    const gr = N || !MK ? (N ? 1 : G.SK0) : G.SK0 + (1 - G.SK0) * (Z.s > MK.ls_t + 1e-6 ? 1 : ug);
    if (slip.scale.x !== gr) slip.scale.setScalar(gr);
    PS = [...STEMPEL.b.map(t0 => K.win(b, t0, STEMPEL.d)), Z.haken[0], Z.haken[1]];
    const bump = Math.max(...PS.map(q => Math.sin(PI * K.win(q, .38, .3))));
    blatt.rotation.x = -KIPP - .035 * bump;
  });
  // ---------- FLIEGER (20.11.2026, flieger3d.js): der Flieger bringt den Lieferschein (faltet sich vor der Halle, fliegt nach dem Hausbau zur Terrasse, entfaltet sich dort). Handy (30.11.2026): ebenso, er faltet sich bei SN (FLIEGER.shop.handy); solange er Flieger ist, ist der feste Lieferschein (slip, SN.weg/neu oben) aus, die Übergabe ist nahtlos (gleiche Lage ab SN, am Ende gleiche Lage bei XB) ----------
  fliegerShops(K, { slip, druck: lsBeleg.pr.map, G });
  return { G };
}
