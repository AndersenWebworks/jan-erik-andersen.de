// Die Modelle der Szene Betreuung, frei auf der Seite: Bildschirm mit der Plugin-Liste der WordPress-Verwaltung (Schild „Update verfügbar“, Balken, Fehlerbild, „Wiederhergestellt“),
// Tischuhr, deren Zeiger einen Tag durchrasen, Aufstellkalender, dessen Blätter Monat für Monat mit Haken umschlagen, drei Schildchen mit den Bildschirmfotos betreuter Seiten.
// Aus betreuung-raum.js der Szene (entwurf-2026-11/seite/, Stand 13.11.2026) übernommen: alle Modelle, ihre Maße und Bauzeiten in b (ablauf.js BET_BZ, wie betreuung-zeit.js), der Monitor
// (monitor.js), der Bildschirm (betreuung-schirm.js; hier nur als Textur), Zeiger mit Schliere, Kalenderblätter mit Monatsraster, Schildchen, Gerüst und Bleistiftspur.
// Weggelassen: der Bogen mit Raster und die freie Schrift im Raum (Überschrift, Sätze, Namen der Belege): die Texte stehen als HTML in der Seite. Ebenso der Weg des Punktes (die rote
// Linie zeichnet seite.js, buehne3d.js projiziert sie).
// Geändert: Lage in einer Reihe, die Schildchen als Säule hintereinander (lage.js BET), Sonntage im Kalender blau statt rot, Fotos als WebP (bilder/betreuung-*.webp, bildschirm.js bildBereit) statt eingebettet; weiche Schatten.
import * as THREE from "three";
import { bildschirm, bildBereit, skizzenstil } from "./bildschirm.js";
import { monitor } from "./monitor.js";
import { SCHIRM, listeLayout } from "./betreuung-schirm.js";
import { TEXTE } from "./inhalt/betreuung.js";
import { lageBet } from "./lage.js";
import { BET_BZ as B, BET_RATE as RATE, BET_SEK as SEK } from "./ablauf.js";

const ink = a => `rgba(48,48,51,${a})`;
const BLAU = "#3f6db3";                                   // Sonntage (die Szene: Rot; Rot gehört auf der Seite nur Punkt und Linie)
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
// Aufbau: die Fenster des Bestands (b 0 bis .38) auf den Aufbau beim Anrücken gestaucht (b 0 bis B.bau1; wie betreuung-raum.js)
const KB = B.bau1 / .38, kb = v => +(v * KB).toFixed(4);
const FOTO = { gerwing: "bilder/betreuung-gerwing.webp", woodshed: "bilder/betreuung-woodshed.webp", darkfortress: "bilder/betreuung-darkfortress.webp" };

// ---------- Uhr: Front als Druck (Rahmen, Zifferblatt mit zwölf Strichen, keine Ziffern) ----------
// Polish P4 (23.11.2026, Plan C8 Kann „Uhrgehäuse mit Fase“): umlaufende Fase am Rand der Front (oben und links im Licht, unten und rechts im Schatten, Licht von links oben wie die Schatten
// der Seite), Lünette als schmaler Ring mit leichtem Schatten nach innen; kein neues Teil
const clockFront = CLK => (x, W, H) => {
  const s = W / CLK.W, cx = W / 2, cy = (CLK.H - CLK.cv) * s, r = CLK.r * s, f = .09 * s;
  const fase = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
  fase([[0, 0], [W, 0], [W - f, f], [f, f]], "rgba(255,255,255,.55)");
  fase([[0, 0], [f, f], [f, H - f], [0, H]], "rgba(255,255,255,.32)");
  fase([[W, 0], [W, H], [W - f, H - f], [W - f, f]], "rgba(70,90,120,.1)");
  fase([[0, H], [f, H - f], [W - f, H - f], [W, H]], "rgba(70,90,120,.16)");
  x.strokeStyle = ink(.3); x.lineWidth = .014 * s; rr(x, .05 * s, .05 * s, W - .1 * s, H - .1 * s, .04 * s); x.stroke();
  const lu = x.createRadialGradient(cx, cy, r * .9, cx, cy, r * 1.14);
  lu.addColorStop(0, "rgba(70,90,120,.16)"); lu.addColorStop(1, "rgba(70,90,120,0)");
  x.fillStyle = lu; x.beginPath(); x.arc(cx, cy, r * 1.14, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#ffffff"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  const ib = x.createRadialGradient(cx - r * .2, cy - r * .25, r * .6, cx, cy, r);
  ib.addColorStop(0, "rgba(70,90,120,0)"); ib.addColorStop(1, "rgba(70,90,120,.09)");
  x.fillStyle = ib; x.fill();
  x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
  x.strokeStyle = ink(.6); x.lineWidth = .02 * s; x.stroke();
  x.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, big = i % 3 === 0, r0 = (big ? .36 : .41) * s, r1 = .46 * s;
    x.strokeStyle = ink(big ? .78 : .5); x.lineWidth = (big ? .03 : .016) * s;
    x.beginPath(); x.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); x.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1); x.stroke();
  }
  x.fillStyle = ink(.1); x.fillRect(.05 * s, H - .1 * s, W - .1 * s, .045 * s);
};

export async function modelle(K, fmt) {
  const { F, R, PI, sm } = K;
  const G = lageBet(fmt);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const CASE = c3("#e6e9ee"), FRONTC = c3("#e0e3e8"), CALC = c3("#e0e3e8"), PAGE = c3("#f6f8fe"), CARD = c3("#eef0f4");
  const { DX, DY, RAND, MX, FW, ZFB, NH, NW, CH, SW, TILT, CLK, CX0, CZ0, KX0, CW, KZ, L, AL, PL, PU0, PWc, CWK, CAK, IW, IH, CLK2, KPOS } = G;
  if (SCHIRM.DX !== DX || SCHIRM.DY !== DY) console.warn(`[gesamt] Betreuung: Bildschirm ${SCHIRM.DX} × ${SCHIRM.DY}, lage.js rechnet mit ${DX} × ${DY}`);
  // Fotos der Belege vorab laden (fehlt eines, bleibt eine neutrale Fläche, kein fremder Inhalt)
  const BMP = {};
  await Promise.all(Object.entries(FOTO).map(async ([k, src]) => { const im = await bildBereit(src); if (im && im.naturalWidth) BMP[k] = im; }));
  let curB = 0; K.anim(b => { curB = b; });

  // ---------- Bildschirm: der gemeinsame Monitor (monitor.js), Plugin-Liste als Textur (betreuung-schirm.js) ----------
  F.part("monitor", kb(.03), kb(.08));
  const BZ = .04, SCR_ON = kb(.29);
  const MONI = monitor(K, { par: R, x: MX, z: ZFB, breite: DX, hoehe: DY, kinn: CH, hals: NH, halsBreite: NW, fuss: FW, fussTiefe: NH, rand: RAND, rahmen: BZ, neigung: TILT, px: 420, ruhig: true,
    zeit: { fuss: [kb(.04), kb(.2)], hals: [kb(.22), kb(.08)], schirm: [kb(.3), kb(.06)], rahmen: [SCR_ON, kb(.04)] } });
  const { scr } = MONI;
  if (Math.abs(MONI.M.SW - SW) > 1e-9) console.warn(`[gesamt] Betreuung: Bildschirmblatt ${MONI.M.SW} breit, lage.js rechnet mit ${SW}`);
  // Zustand des Bildschirms aus b (wie betreuung-raum.js): Schild springt auf, Balken, Fehlerbild kippt ein, Wiederherstellung
  const q3 = v => Math.round(v * 400) / 400;
  const listeZ = () => {
    const b = curB;
    return {
      p: q3(sm((b - B.schild) / (B.schild1 - B.schild + .2 * RATE))),
      g: q3(sm((b - B.schild1) / (B.balken1 - B.schild1 - .006))),
      f: q3(sm((b - B.balken1) / (.6 * RATE))),
      m: q3(sm((b - B.fehler1) / (B.heil - B.fehler1)))
    };
  };
  bildschirm(K, { name: "betreuung-plugins", W: SCHIRM.W, H: SCHIRM.H, w: DX, h: DY, textur: 2.5, layout: z => skizzenstil(listeLayout(z)), zustand: listeZ, sicht: () => 0,
    // Prüfung Breitbild 01.12.2026 (M8): K.schirmSicht (0 … 1, buehne3d.js betreuung, nur Breitbild) blendet die Plugin-Liste aus, solange der Bildschirm vom Fensterrand angeschnitten
    // ist (bei 2560 stand am Halt uhr ein halber Monitor mit abgeschnittenem „…hergestellt“ im Rand); der Monitor selbst bleibt als Bruchstück ohne Schrift
    aufsetzen: pr => { pr.on = SCR_ON; pr.fade = kb(.04); MONI.aufsetzen(pr, .02); pr.sched = b => sm((b - pr.on) / pr.fade) * (K.schirmSicht === undefined ? 1 : K.schirmSicht); } });

  // ---------- Tischuhr (Faltschachtel), Zeiger rasen im Ereignis des Halts uhr ----------
  F.part("uhr", kb(.07), kb(.08));
  const { W: TW, D: TD, H: TH } = CLK;
  const ck = K.box(R, CX0, CX0 + TW, CZ0, CZ0 - TD, TH, kb(.24), kb(.1), { col: CASE, fcol: FRONTC });
  K.onPanel(ck.fr, K.decal(Math.round(TW * 600), Math.round(TH * 600), clockFront(CLK), TW, TH, kb(.31), kb(.04)), TW / 2, TH / 2, -1);
  const hands = new THREE.Group(); K.add(hands);
  F.attach(ck.fr, hands, ck.fr.uv(TW / 2, CLK.cv), [0, 1], -1, .006);
  const hm = () => new THREE.MeshBasicMaterial({ color: "#303033", transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const hand = (w, l, tail, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l + tail).translate(0, (l - tail) / 2, z), hm()); m.renderOrder = 5; hands.add(m); return m; };
  const hH = hand(.05, .27, .06, 0), hMin = hand(.03, .42, .07, .0005);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(.04, 24).translate(0, 0, .001), hm()); cap.renderOrder = 5; hands.add(cap);
  // Schliere: rast der Minutenzeiger, zeigt eine zarte Scheibe seinen Weg statt springender Einzelbilder
  const fan = new THREE.Mesh(new THREE.CircleGeometry(.42, 48).translate(0, 0, .0003), hm()); fan.renderOrder = 5; hands.add(fan);
  // ruhiger Grundlauf; im Ereignis rasen die Zeiger (24 Runden des Minutenzeigers = ein Tag), Anlauf und Auslauf weich
  const G0 = B.uhrSatz, G1 = B.rasen1, TURNS = 24;
  const sm5 = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * v * (v * (v * 6 - 15) + 10);
  const sm5d = v => v <= 0 || v >= 1 ? 0 : 30 * v * v * (v - 1) * (v - 1);
  const minutes = b => .35 * b + TURNS * sm5((b - G0) / (G1 - G0));
  const H_ON = kb(.33), H_D = kb(.03);
  K.anim(b => {
    const o = sm((b - H_ON) / H_D), m = minutes(b);
    const perFrame = TURNS * sm5d((b - G0) / (G1 - G0)) / (G1 - G0) * (B.uhr - B.update) / (SEK.uhr * 60), f = cl01((perFrame - .05) / .12);
    for (const h of [hH, cap]) { h.material.opacity = o; h.visible = o > .001; }
    hMin.material.opacity = o * (1 - .75 * f); hMin.visible = hMin.material.opacity > .001;
    fan.material.opacity = o * .14 * f; fan.visible = fan.material.opacity > .001;
    hMin.rotation.z = -m * 2 * PI;
    hH.rotation.z = -(10 + m) / 12 * 2 * PI;                   // Beginn 10 Uhr
  });

  // ---------- Aufstellkalender (Zelt), Blätter schlagen Monat für Monat über den Rücken um ----------
  F.part("kalender", kb(.1), kb(.08));
  const ko = { over: .03 };
  const cf = K.panel(R, [KX0, KZ], [KX0 + CW, KZ], [0, -1], kb(.28), kb(.07), AL, ko);
  K.rect(cf, 0, 0, CW, L, CALC, .5);
  const cb = K.panel(cf, cf.uv(0, L), cf.uv(CW, L), [0, -1], kb(.28), kb(.07), -2 * AL, ko);
  K.rect(cb, 0, 0, CW, L, CALC, .5);
  F.part("blaetter", kb(.36), .004);
  const MON = TEXTE.monate, NP = MON.length, PA = PI + 2 * AL - .06, PFD0 = 1.4, PFS = (B.blatt1 - B.blatt0) / (NP - 2 + PFD0), PFD = PFS * PFD0;   // Jan bis Mai schlagen um, Jun bleibt oben
  const GRID = { x0: .17, x1: PWc - .17, yH: .565, y1: .64, dy: .1 };
  const pageBase = k => (x, W) => {
    const s = W / PWc, fam = '"Inter", system-ui, sans-serif';
    x.fillStyle = ink(.8); x.fillRect(0, 0, W, .17 * s);
    x.fillStyle = "#ffffff"; for (const u of [.42, PWc - .42]) { x.beginPath(); x.arc(u * s, .085 * s, .035 * s, 0, 2 * Math.PI); x.fill(); }
    x.fillStyle = ink(.96); x.font = `700 ${.22 * s}px ${fam}`; x.textAlign = "left"; x.textBaseline = "alphabetic";
    x.fillText(MON[k].toUpperCase(), GRID.x0 * s, .42 * s);
    const cw = (GRID.x1 - GRID.x0) / 7, lead = (new Date(2026, k, 1).getDay() + 6) % 7, nd = new Date(2026, k + 1, 0).getDate();
    x.textAlign = "center";
    x.fillStyle = ink(.3); x.fillRect(GRID.x0 * s, (GRID.yH + .035) * s, (GRID.x1 - GRID.x0) * s, .008 * s);
    x.font = `600 ${.066 * s}px ${fam}`; if ("letterSpacing" in x) x.letterSpacing = (.012 * s) + "px";
    TEXTE.wochentage.forEach((d, i) => { x.fillStyle = i === 6 ? BLAU : ink(.66); x.fillText(d, (GRID.x0 + (i + .5) * cw) * s, GRID.yH * s); });
    if ("letterSpacing" in x) x.letterSpacing = "0px";
    x.font = `500 ${.09 * s}px ${fam}`;
    for (let d = 1; d <= nd; d++) {
      const c = (lead + d - 1) % 7, r = Math.floor((lead + d - 1) / 7);
      x.fillStyle = c === 6 ? BLAU : ink(.9); x.fillText(String(d), (GRID.x0 + (c + .5) * cw) * s, (GRID.y1 + r * GRID.dy + .085) * s);
    }
  };
  // Haken des Nachsehens rechts neben dem Monatsnamen
  const pageCheck = (x, W) => {
    const s = W / PWc; x.strokeStyle = ink(.86); x.lineWidth = .05 * s; x.lineCap = "round"; x.lineJoin = "round";
    const c = PWc - .5; x.beginPath(); x.moveTo((c - .15) * s, .27 * s); x.lineTo((c - .04) * s, .37 * s); x.lineTo((c + .17) * s, .15 * s); x.stroke();
  };
  for (let k = 0; k < NP; k++) {
    const last = k === NP - 1, t0 = last ? 9 : B.blatt0 + k * PFS;
    const pg = K.panel(cf, cf.uv(PU0, L), cf.uv(PU0 + PWc, L), [0, 1], t0, PFD, PA, { nocut: 1, nofold: 1, lv: cf.lvl + 2 * (NP - k), bounce: .03 });
    K.rect(pg, 0, 0, PWc, PL, PAGE, .5);
    // Druck nur 0,0008 bzw. 0,0011 über seinem Blatt und ohne Tiefenversatz: der Tiefentest verdeckt ihn exakt hinter dem Blatt darüber (Bestand)
    const base = K.decal(Math.round(PWc * 500), Math.round(PL * 500), pageBase(k), PWc, PL, -1, .02);
    const chk = K.decal(Math.round(PWc * 500), Math.round(PL * 500), pageCheck, PWc, PL, -1, .015);
    chk.mesh.renderOrder = 4; base.mat.polygonOffset = false; chk.mat.polygonOffset = false;
    K.onPanel(pg, base, PWc / 2, PL / 2, 1, [0, -1], .0008);
    K.onPanel(pg, chk, PWc / 2, PL / 2, 1, [0, -1], .0011);
  }

  // ---------- Drei Schildchen (Zeltaufsteller) mit den Bildschirmfotos der betreuten Seiten; die Fotos drucken sich am Halt beleg eines nach dem anderen darauf ----------
  F.part("schildchen", kb(.12), kb(.06));
  const BPX = 900;
  const bildDraw = key => (x, W, H) => {
    const im = key && BMP[key];
    if (im) { x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, W, H); } else { x.fillStyle = "#e4e7ec"; x.fillRect(0, 0, W, H); }
    x.strokeStyle = "rgba(48,48,51,.3)"; x.lineWidth = Math.max(1, H * .004); x.strokeRect(.5, .5, W - 1, H - 1);
  };
  const fotos = TEXTE.beleg.schildchen.filter(s => s.bild), karten = [];
  for (let k = 0; k < Math.min(fotos.length, KPOS.length); k++) {
    const [x0, zf] = KPOS[k], t0 = kb(.3) + k * kb(.006), on = B.karten0 + k * B.karte;
    const f = K.panel(R, [x0, zf], [x0 + CWK, zf], [0, -1], t0, kb(.05), CAK, ko);
    K.rect(f, 0, 0, CWK, CLK2, CARD, .5);
    const bk = K.panel(f, f.uv(0, CLK2), f.uv(CWK, CLK2), [0, -1], t0, kb(.05), -2 * CAK, ko);
    K.rect(bk, 0, 0, CWK, CLK2, CARD, .5);
    K.onPanel(f, K.decal(Math.round(IW * BPX), Math.round(IH * BPX), bildDraw(fotos[k].bild), IW, IH, on, .03), CWK / 2, CLK2 - .07 - IH / 2, 1, [0, -1]);
    karten.push(f);
  }

  // ---------- Schatten: weiches Oval unter jedem Gegenstand, solange er steht (die Seite ist der Boden) ----------
  const auf = (b0, b1) => b => sm((b - b0) / (b1 - b0));
  K.schatten(MX - 1.2, MX + 1.2, ZFB - .9, 0, auf(kb(.2), kb(.32)));
  K.schatten(CX0, CX0 + TW, CZ0 - TD, CZ0, auf(kb(.26), kb(.36)));
  K.schatten(KX0, KX0 + CW, KZ - 1.1, KZ, auf(kb(.3), kb(.38)));
  for (const [x0, zf] of KPOS) K.schatten(x0, x0 + CWK, zf - .5, zf, auf(kb(.32), kb(.38)));

  // ---------- Konstruktionsphase: Gerüst der festen Teile, Bleistiftspur ohne den Bildschirm (wie betreuung-raum.js) ----------
  F.geruest({ tags: ["monitor", "uhr", "kalender", "schildchen"], t0: kb(.1), t1: kb(.24), du: kb(.03), a: .5 });
  F.spur({ tags: ["uhr", "kalender", "schildchen"], quiet: [ck.fr, cf, ...karten], filter: nd => nd !== scr, a: .3 });

  // Namen der Belege (HTML in der Seite, seite.js): rechts neben der Mitte jedes Fotos, „und viele mehr“ rechts neben dem Fuß des vorderen Schildchens; Zeit in b, zu der sie mit dem Foto erscheinen
  const vM = CLK2 - .07 - IH / 2, mitte = zf => [vM * Math.sin(CAK), zf - vM * Math.cos(CAK)];
  const belege = [...KPOS.map(([x0, zf], k) => ({ p: [x0 + CWK + .14, ...mitte(zf)], on: B.karten0 + k * B.karte + .004 })),
    { p: [KPOS[2][0] + CWK + .14, .02, KPOS[2][1] + .08], on: B.karten0 + 3 * B.karte, mehr: true }];
  return { G, belege };
}
