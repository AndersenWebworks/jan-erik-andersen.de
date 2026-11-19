// Schreibtischdinge der Szene Zusammenarbeit (Tastatur, Maus, Tasse, Stiftebecher, Pflanze, Lampe): Kopie aus entwurf-2026-11/seite/schreibtisch.js (19.11.2026), die Einzelteile
// dtTastatur bis dtLampe unverändert; weggelassen ist schreibtisch() mit dem Tablett und seinen Schriftzeilen (Schrift im Raum gibt es auf der Seite nicht). Alles aus gefaltetem Papier,
// die Teile hängen als Kinder an der Tischplatte (K.panel, F.lift, F.poly aus falt.js). K.schlicht (kern-klein.js) schaltet die reine Deko ab; modelle-zusammenarbeit.js reicht sie ausdrücklich durch.

const PI = Math.PI;
const BUR = .06, LV = -40, ink = a => `rgba(48,48,51,${a})`;
// Rechteck mit abgeschrägten Ecken (Gegen-/Uhrzeigersinn egal, konvex)
const rrect = (x0, x1, z0, z1, ch) => [[x0 + ch, z0], [x1 - ch, z0], [x1, z0 + ch], [x1, z1 - ch], [x1 - ch, z1], [x0 + ch, z1], [x0, z1 - ch], [x0, z0 + ch]];
// regelmäßiges Achteck, Seitenmitte im Abstand r (Seiten stehen parallel zu den Achsen)
const oct = (cx, cz, r) => { const R = r / Math.cos(PI / 8); return Array.from({ length: 8 }, (_, k) => [cx + R * Math.cos(PI / 8 + k * PI / 4), cz + R * Math.sin(PI / 8 + k * PI / 4)]); };
// Rechteck mit Viertelkreis-Ecken (Radius r, n Teilstücke je Ecke), dieselbe Umlaufrichtung wie rrect; konvex
const rround = (x0, x1, z0, z1, r, n = 4) => {
  const out = [], ecken = [[x1 - r, z0 + r, -PI / 2], [x1 - r, z1 - r, 0], [x0 + r, z1 - r, PI / 2], [x0 + r, z0 + r, PI]];
  for (const [cx, cz, a0] of ecken) for (let k = 0; k <= n; k++) { const a = a0 + (PI / 2) * k / n; out.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
  return out;
};
const hex6 = (cx, cz, r) => Array.from({ length: 6 }, (_, k) => [cx + r * Math.cos(k * PI / 3), cz + r * Math.sin(k * PI / 3)]);

function werkzeug(K) {
  const { F, THREE, Q } = K;
  // F.poly und K.rect erwarten Farben als [r, g, b] (linear), nicht als Text: sonst verschiebt sich das ganze Farbfeld des Faltmodells (schwarze und Debugfarben)
  const c = s => { const k = new THREE.Color(s); return [k.r, k.g, k.b]; };
  // Block aus Stufen: je Stufe Randstreifen an den Kanten der Grundfläche (klappen nach oben) und Platte, die sich parallel hebt. Erste Stufe um BUR länger.
  // o: side (Farbe der Seiten), top (Farbe der Oberseite), inner { pts, col } (zweite Fläche knapp über der Oberseite, z. B. Bildschirm, Kaffee)
  const block = (par, pts0, hs, t0, d, o) => {
    let cur = par; const dt = d / hs.length; let Lh = null;
    hs.forEach((h0, i) => {
      // o.stagePts: eigene (kleinere) Grundfläche je Stufe, so entsteht eine Absatzkante; sonst gilt pts für alle Stufen
      const pts = (o.stagePts && o.stagePts[i]) || pts0, n = pts.length; let cx = 0, cz = 0; for (const p of pts) { cx += p[0]; cz += p[1]; } cx /= n; cz /= n;
      const h = h0 + (i ? 0 : BUR), t = t0 + i * dt, lv = LV + 2 * i;
      for (let k = 0; k < n; k++) {
        const p = pts[k], q = pts[(k + 1) % n]; let nx = p[1] - q[1], nz = q[0] - p[0]; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
        if ((cx - p[0]) * nx + (cz - p[1]) * nz > 0) { nx = -nx; nz = -nz; }
        K.rect(K.panel(cur, p, q, [nx, nz], t, dt, Q, { lv, nocut: true, nofold: true, over: .05 }), 0, 0, l, h, o.side);
      }
      Lh = F.lift(cur, h, t, dt, { lv: lv + 1, over: .04 });
      const last = i === hs.length - 1;
      F.poly(Lh, pts, last ? o.top : (o.ledge || o.side), .5, 0, undefined, i ? { nocut: true } : undefined);
      if (last && o.inner) F.poly(Lh, o.inner.pts, o.inner.col, .5, .0012, undefined, { nocut: true });
      cur = Lh;
    });
    Lh.hTot = hs.reduce((a, b) => a + b, 0); Lh.lvTop = LV + 2 * (hs.length - 1) + 1;
    return Lh;
  };
  // Druck oder Decal auf die Oberseite eines Blocks (knapp über der Fläche, über der zweiten Fläche)
  const onTop = (nd, pr, x, z, lift = .003) => { K.onFlat(nd, pr, x, z, lift); return pr; };
  // schmale hochklappende Fläche (Blatt, Stift, Henkel, Lampenarm): Scharnier a–b auf der Ebene des Elternknotens, Fläche liegt in Ruhe nach n
  const flap = (par, a, b, n, t0, d, ang, lv, ang0) => K.panel(par, a, b, n, t0, d, ang, { lv, nocut: true, nofold: true, over: .04, ang0 });
  return { c, block, onTop, flap };
}

// ---------- Tastatur ----------
// o: top, x0, x1, z0, z1 (Grundfläche), t [t0, d], tag, N (weniger Tasten je Reihe), col { side, top }
export function dtTastatur(K, o) {
  const { F } = K, { c, block, onTop } = werkzeug(K), N = o.N !== undefined ? o.N : K.narrow, T = o.t, col = o.col || {};
  const { x0: kx0, x1: kx1, z0: kz0, z1: kz1 } = o, kcx = (kx0 + kx1) / 2, kcz = (kz0 + kz1) / 2, kw = kx1 - kx0, kd = kz1 - kz0;
  F.part(o.tag || "tastatur", T[0], T[1]);
  const keyb = block(o.top, rrect(kx0, kx1, kz0, kz1, .06), [.09], T[0], T[1], { side: c(col.side || "#ced1d6"), top: c(col.top || "#ebeef3") });
  const PXU = 420, wpx = Math.round(kw * PXU), hpx = Math.round(kd * PXU);
  // Fünf Reihen wie bei einer flachen Tastatur (Zahlen, drei Buchstabenreihen, unten Modifier mit mittiger Leertaste), je 15 Einheiten breit,
  // gleiche Abstände, keine Überlappung (die Reihen teilen sich Breite und Höhe der Fläche gleichmäßig)
  const ROWS = [[...Array(13).fill(1), 2], [1.5, ...Array(12).fill(1), 1.5], [1.75, ...Array(11).fill(1), 2.25], [2.25, ...Array(10).fill(1), 2.75], [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]];
  const dec = K.decal(wpx, hpx, (x, W, H) => {
    const pad = Math.min(.045 * W, .1 * H), uw = (W - 2 * pad) / 15, rh = (H - 2 * pad) / ROWS.length, gap = Math.min(uw, rh) * .14;
    x.strokeStyle = ink(.34); x.fillStyle = "rgba(255,255,255,.7)"; x.lineWidth = Math.max(1.5, .05 * Math.min(uw, rh));
    ROWS.forEach((row, r) => {
      let X = pad;
      for (const wu of row) {
        x.beginPath(); x.roundRect(X + gap / 2, pad + r * rh + gap / 2, wu * uw - gap, rh - gap, .2 * Math.min(uw, rh)); x.fill(); x.stroke();
        X += wu * uw;
      }
    });
  }, kw, kd, T[0] + T[1] + .002, .012);
  onTop(keyb, dec, kcx, kcz);
  return keyb;
}

// ---------- Maus ----------
// o: top, cx, cz, t, tag, col { side, top }
export function dtMaus(K, o) {
  const { F } = K, { c, block, onTop } = werkzeug(K), T = o.t, col = o.col || {};
  const mcx = o.cx, mcz = o.cz, mw = .3, md = .5;
  F.part(o.tag || "maus", T[0], T[1]);
  // abgerundet länglich (Tropfen): vorn (zum Bildschirm, −z) schmaler, hinten (zur Hand) breiter
  const mpts = Array.from({ length: 12 }, (_, k) => { const a = k * PI / 6; return [mcx + (mw / 2) * Math.cos(a) * (1 + .1 * Math.sin(a)), mcz + (md / 2) * Math.sin(a)]; });
  const mouse = block(o.top, mpts, [.11], T[0], T[1], { side: c(col.side || "#ced1d6"), top: c(col.top || "#ebeef3") });
  const PXU = 420, wpx = Math.round(mw * 1.1 * PXU), hpx = Math.round(md * PXU);
  const dec = K.decal(wpx, hpx, (x, W, H) => {
    x.strokeStyle = ink(.4); x.lineWidth = 3; x.lineCap = "round";
    x.beginPath(); x.moveTo(W / 2, H * .1); x.lineTo(W / 2, H * .4); x.stroke();            // Trennfuge der beiden Tasten
    x.beginPath(); x.moveTo(W * .26, H * .4); x.quadraticCurveTo(W / 2, H * .46, W * .74, H * .4); x.stroke();   // Tastenkante
    x.fillStyle = ink(.5); x.beginPath(); x.roundRect(W / 2 - .03 * W, H * .2, .06 * W, .13 * H, .03 * W); x.fill();  // Rad
  }, mw * 1.1, md, T[0] + T[1] + .002, .012);
  onTop(mouse, dec, mcx, mcz);
  return mouse;
}

// ---------- Kaffeetasse (Achteck, zwei Stufen, Henkel) ----------
// o: top, cx, cz, t, th (Henkel), tag, tagH, col { cup, coffee }
export function dtTasse(K, o) {
  if (K.schlicht) return;                                                         // Erik, 11.11.2026: Kreise am Boden und Deko raus (kern.js WELT_SCHLICHT): reine Deko, nichts liest Tasse oder Henkel
  const { F, Q, EPS } = K, { c, block, flap } = werkzeug(K), T = o.t, TH = o.th, col = o.col || {};
  const ccx = o.cx, ccz = o.cz, CR = .2, CH = .38, cup = c(col.cup || "#f1f3f9");
  F.part(o.tag || "tasse", T[0], T[1]);
  block(o.top, oct(ccx, ccz, CR), [CH / 2, CH / 2], T[0], T[1], { side: cup, top: cup, inner: { pts: oct(ccx, ccz, CR * .78), col: c(col.coffee || "#616265") } });
  // Henkel: C-Form aus drei Rechtecken in einer senkrechten Fläche an der rechten Seite (Fläche z = ccz, steht an der Kante x = ccx + CR)
  F.part(o.tagH || "henkel", TH[0], TH[1]);
  // (das Scharnier liegt wie die Standflächen BUR unter der Platte: Höhen um HB nach oben versetzt)
  const hd = flap(o.top, [ccx + CR, ccz], [ccx + CR + .2, ccz], [0, 1], TH[0], TH[1], Q, LV + 6), HB = -(LV + 6) * EPS;
  K.rect(hd, 0, HB + .27, .2, HB + .32, cup); K.rect(hd, 0, HB + .1, .2, HB + .15, cup); K.rect(hd, .15, HB + .1, .2, HB + .32, cup);
}

// ---------- Stiftebecher (Sechseck, zwei Stufen, vier Stifte) ----------
// o: top, cx, cz, t, tp (Stifte), tag, tagP, col { side, top, pens: [4 Farben] }
export function dtBecher(K, o) {
  if (K.schlicht) return;                                                         // Erik, 11.11.2026: Kreise am Boden und Deko raus (kern.js WELT_SCHLICHT)
  const { F, Q } = K, { c, block, flap } = werkzeug(K), T = o.t, TP = o.tp, col = o.col || {};
  const pcx = o.cx, pcz = o.cz, PR = .16;
  F.part(o.tag || "becher", T[0], T[1]);
  const pcup = block(o.top, hex6(pcx, pcz, PR * 1.1), [.19, .19], T[0], T[1], { side: c(col.side || "#5b5b60"), top: c(col.top || "#2f2f33") });
  F.part(o.tagP || "stifte", TP[0], TP[1]);
  const pc = col.pens || ["#f1f3f9", "#3d3d42", "#dadde2", "#f1f3f9"];
  [[Q * .0, .46, pc[0]], [PI * .8, .52, pc[1]], [PI * 1.15, .4, pc[2]], [PI * 1.55, .48, pc[3]]].forEach(([az, len, cl], k) => {
    const dx = Math.cos(az), dz = Math.sin(az), tx = -dz, tz = dx, hc = [pcx + dx * .04, pcz + dz * .04];
    const pn = flap(pcup, [hc[0] - tx * .028, hc[1] - tz * .028], [hc[0] + tx * .028, hc[1] + tz * .028], [dx, dz], TP[0] + k * .004, TP[1], 1.28 + .05 * (k % 2), LV + 4 + k);
    K.P(pn, [[0, 0], [.056, 0], [.056, len * .88], [.028, len], [0, len * .88]], c(cl));
  });
}

// ---------- Pflanze (Topf aus Achteck, Blätter an der Erde) ----------
// o: top, cx, cz, t, tl (Blätter), tag, tagL, col { pot, soil, leaves: [2 Farben] }
export function dtPflanze(K, o) {
  if (K.schlicht) return;                                                         // Erik, 11.11.2026: Kreise am Boden und Deko raus (kern.js WELT_SCHLICHT)
  const { F } = K, { c, block, flap } = werkzeug(K), T = o.t, TL = o.tl, col = o.col || {};
  const plx = o.cx, plz = o.cz, PTR = .26;
  F.part(o.tag || "topf", T[0], T[1]);
  const pot = block(o.top, oct(plx, plz, PTR), [.18, .18], T[0], T[1], { side: c(col.pot || "#c9ccd1"), top: c(col.soil || "#66676a") });
  F.part(o.tagL || "blaetter", TL[0], TL[1]);
  const lc = col.leaves || ["#b9c6ab", "#c4cfb7"];
  [[-.4, .62, 1.0], [.5, .56, 1.15], [1.35, .66, .95], [2.25, .5, 1.2], [3.0, .64, 1.05], [3.85, .55, 1.12], [4.75, .6, .98], [5.5, .48, 1.2]].forEach(([az, len, ang], k) => {
    const dx = Math.cos(az), dz = Math.sin(az), tx = -dz, tz = dx, hc = [plx + dx * .05, plz + dz * .05], wd = .12;
    const lf = flap(pot, [hc[0] - tx * wd / 2, hc[1] - tz * wd / 2], [hc[0] + tx * wd / 2, hc[1] + tz * wd / 2], [dx, dz], TL[0] + k * .004, TL[1] - .004 * 4, ang, LV + 4 + k);
    K.P(lf, [[.015, 0], [wd - .015, 0], [wd + .07, len * .45], [wd / 2, len], [-.07, len * .45]], k % 2 ? c(lc[1]) : c(lc[0]));
  });
}

// ---------- Schreibtischlampe (Fuß, Stiel, Arm, Schirm) ----------
// Arm und Schirm liegen in Ruhe zurückgeklappt (ang0 −π) auf dem Stiel: der Stiel steht als Stab auf, danach klappt der Arm nach vorn, zuletzt der Schirm.
// o: top, cx, cz, tb (Fuß), ts (Stiel), ta (Arm), tsh (Schirm) je [t0, d], tag, col { base, baseTop, stem, shade }
export function dtLampe(K, o) {
  if (K.schlicht) return;                                                         // Erik, 11.11.2026: Kreise am Boden und Deko raus (kern.js WELT_SCHLICHT)
  const { F, Q } = K, { c, block, flap } = werkzeug(K), col = o.col || {};
  const lpx = o.cx, lpz = o.cz, tb = o.tb, ts = o.ts, ta = o.ta, tsh = o.tsh;
  F.part(o.tag || "lampe", tb[0], tsh[0] + tsh[1] - tb[0]);
  const lampBase = block(o.top, rrect(lpx - .3, lpx + .3, lpz - .22, lpz + .22, .07), [.07], tb[0], tb[1], { side: c(col.base || "#55555a"), top: c(col.baseTop || "#6a6a70") });
  const LS = 1.25, LA = .85, LW = .12, LD = .62, lvB = LV + 1;
  const dn = o.dir || [0, 1], du = [dn[1], -dn[0]];                               // Ausladung des Arms (Vorgabe +z), Scharnierrichtung quer dazu
  const stem = flap(lampBase, [lpx - du[0] * LW / 2, lpz - du[1] * LW / 2], [lpx + du[0] * LW / 2, lpz + du[1] * LW / 2], dn, ts[0], ts[1], Q, lvB + 1);
  K.rect(stem, 0, 0, LW, LS, c(col.stem || "#5f5f64"));
  const arm = flap(stem, stem.uv(0, LS), stem.uv(LW, LS), dn, ta[0], ta[1], -1.05, lvB + 2, -PI);
  K.rect(arm, 0, 0, LW, LA, c(col.stem || "#5f5f64"));
  const shade = flap(arm, arm.uv(0, LA), arm.uv(LW, LA), dn, tsh[0], tsh[1], -1.22, lvB + 3, -PI);
  K.P(shade, [[0, 0], [LW, 0], [LW + .2, LD], [-.2, LD]], c(col.shade || "#e6e9ee"));
}

