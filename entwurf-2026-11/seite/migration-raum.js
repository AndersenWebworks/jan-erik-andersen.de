// Szene „migration“, Raumfassung (12.11.2026; Muster: neuewebsite-raum.js, Testfassung „Schrift frei im Raum“). Schalter: raum-schalter.js (#migration=raum bzw. window.RAUM_SZENEN); die alte Fassung
// (migration.js) bleibt unverändert und ist der Standard. Texte wörtlich aus inhalt/migration.js (TEXTE-ABNAHME-2026-11.md, Szene 2), Bildschirme und Flug: migration-raum-schirme.js, Stellgrößen:
// migration-raum-masse.js, Kamera: werkzeug/haltepunkte/migration-raum.mjs (liest dieselben Zahlen).
//
// Die Szene erzählt den Umzug vom alten zum neuen Stand von links nach rechts am Weg des Punktes entlang. Halte: eingang (Durchflug), satz, alt, mit, neu, ausgang (Durchflug).
//  satz  Plakat frei im Raum. Titelzeile „Modernisierung und Migration“ kippt vom hauchdünnen zum schwarzen Gewicht (der dünne Teil schwebt, „Migration“ steht hinten auf dem Boden; unterwegs schieben
//        sich beide gegeneinander, am Halt fügen sie sich zur Zeile). Darunter zwei Listen in fetten Wörtern: links, was anders wird (System, Server, Shop), rechts, was mitkommt (Inhalte, Adressen,
//        Google); zuunterst steht dünn der Satz danach. Die rote Linie unter dem Plakat ist der Weg des Punktes. Jedes Teil ist eine Fläche senkrecht zur Blickachse der Haltekamera (frei) oder
//        stehende Lettern (stehend, Scharnier am Boden, Fläche um 90° − el geneigt); keine aufrechten Flächen (Kopfkommentar von neuewebsite-raum.js).
//  alt   Textspalte links, rechts der Röhrenmonitor aus Papier (Keilschachtel) mit dem gedruckten Katalog im PDF-Betrachter: Umschlag von Anfang an, am Halt blättern, Zoom, Kringel.
//  mit   zwischen den Geräten nur Schrift; die Stücke der Druckseite fliegen über sie hinweg in den Onlinekatalog.
//  neu   Flachbildschirm aus Papier mit dem Onlinekatalog, Textspalte rechts.
// Jeder Lesetext beginnt mit einem Wortpaar aus seinen eigenen ersten Wörtern als stehende Lettern (LEAD: Der / Katalog, Abtippen / kam nicht in Frage., Im neuen / Onlinekatalog; hauchdünn gegen
// schwarz), der Rest steht als freie Fläche davor (Typosystem text in Inter 300). Scharf am Halt: über jedem Druck HTML (raumtext, opsz 32). Bildschirmfotos vor dem Bau geladen, Geräte entstehen in
// der Fahrt zum Halt satz und bleiben stehen. Welt aus Papier: Bogen, Papiergeräte, keine Deko. Linie nach dem Tron-Prinzip (Ecken .45), der Punkt läuft in z 0 vor allem her.
import { tronWeg } from "./tron.js";
import { bildBereit } from "./bildschirm.js";
import { raumtext, typo } from "./raumtext.js";
import { ALT, NEU } from "./migration-schirme.js";
import { TEXTE } from "./inhalt/migration.js";
import { schirme, stueckeFliegen, BILD_LISTE } from "./migration-raum-schirme.js";
import { masse, BAU, ORD, HALTE, REST, BASIS, TITEL, fensterPlakat, fensterHalt, fensterGeraet } from "./migration-raum-masse.js";
import HP from "./haltepunkte/migration-raum.js";      // Haltekameras (ERZEUGT aus dem Rezept): die Wortpaare werden am Halt in die Bildspalte der Textkante gestellt (flucht)

// Inter (variabel) aus fonts/ der Seite als „Inter Plakat“ (wie das Muster; Wartepunkt auf oberster Ebene, der Bau der Drucke misst in der geladenen Schrift)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  if (![...document.fonts].some(f => f.family === "Inter Plakat")) {
    const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
    document.fonts.add(await ff.load());
  }
} catch (e) { console.warn("[migration-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Schrift steht in der Ersatzschrift:", e); }
// Bilder beider Bildschirme (Katalogseiten, Produkt- und Katalogseite des Formats) vor dem Bau laden (höchstens 4 s): die Texturen zeigen sie vom ersten Zeichnen an
const FMT0 = (document.documentElement.clientWidth || innerWidth) < innerHeight ? "n" : "d";
await Promise.race([Promise.all(BILD_LISTE(FMT0).map(bildBereit)), new Promise(r => setTimeout(r, 4000))]);

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
const RAD = Math.PI / 180;

export default function* (K) {
  const { F, R, Q, THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), GP = M.Q.g;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BODY = c3("#d7dadf"), FRONTC = c3("#cdd0d5"), FACE = c3("#f3f6fb"), METAL = c3("#d4d7dc");

  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau), optische Größe 32 wie im Muster
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); if (cfg.opsz) r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  const schrift = (wt, lh = 1.2, hi) => ({ fam: PLAKAT_FAM, wt, track: 0, col: INK, lh, ...(hi ? { hi } : {}) });
  // freie Fläche senkrecht zur Blickachse einer Kamera der Höhe el (Grad): linker Punkt der Grundlinie der letzten Zeile bei B (x, y, z)
  const achsen = el => { const E = el * RAD; return { X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, Math.cos(E), -Math.sin(E)) }; };
  const frei = (pr, B, e, el) => {
    const { X, Y } = achsen(el);
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.set(B[0], B[1], B[2]).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };
  // stehende Lettern (eine Zeile): Scharnier zb am Boden, Fläche um 90° − el geneigt, Grundlinie base über dem Scharnier, ohne Abdruck
  const stehend = (zeilen, e, x, zb, t0, d, o, el, base, grp) => K.word(zeilen, e, x, zb, t0, d, { ...o, clock: "b", on: t0, fade: d * .5, over: .05, grp, ang: Math.PI / 2 - el * RAD, base, noImprint: true });

  // ---------- Bogen unter der Szene ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Halt satz: das Plakat im Raum (Teile und Maße: M.wand.teile, migration-raum-masse.js) ----------
  const FW = fensterPlakat(), WA = M.wand, grpW = "mr-plakat";
  const zeiten = new Map();
  for (const t of WA.teile) {
    if (t.satz < 0) { const n = WA.teile.filter(q => q.satz < 0).length, slot = FW.titel.d * .25; zeiten.set(t, { t0: FW.titel.t0 + (t.stufe || 0) * slot, d: FW.titel.d - (n - 1) * slot, on: FW.titel.t0 + (t.stufe || 0) * slot, fade: (FW.titel.d - (n - 1) * slot) * .5 }); continue; }
    const w = FW.saetze[t.satz], n = WA.teile.filter(q => q.satz === t.satz).length, slot = w.fade * .15, t0 = w.on + (t.stufe || 0) * slot, d = w.fade * .4;
    zeiten.set(t, n === 1 ? { t0: w.on, d: w.fade, on: w.on, fade: w.fade } : { t0, d, on: t0, fade: d * .6 });
  }
  // Wortlaut: die gesetzten Zeilen ergeben zusammen den Titel und den Leistungssatz (drei Sätze)
  const wortlaut = k => WA.teile.filter(t => t.satz === k).flatMap(t => t.zeilen).join(" ");
  if (wortlaut(-1) !== TEXTE.ueberschrift.d[0]) console.warn(`[migration-raum] Wortlaut Titel weicht ab: „${wortlaut(-1)}“`);
  if ([0, 1, 2].map(wortlaut).join(" ") !== TEXTE.satz.text) console.warn(`[migration-raum] Wortlaut Leistungssatz weicht ab: „${[0, 1, 2].map(wortlaut).join(" ")}“`);
  const teilVon = id => WA.teile.find(t => t.id === id);
  const spaceEm = o => K.measure(["a a"], o).tw - K.measure(["aa"], o).tw;
  for (const t of WA.teile) {
    const z = zeiten.get(t), o = schrift(t.wt, t.lh || 1.2, t.hi);
    // nach: linke Kante = rechte Kante des genannten Teils plus Wortzwischenraum, aus dessen gemessener Breite (in Plakatprozent), in die eigene Tiefe projiziert
    if (t.nach) { const v = teilVon(t.nach); const pxR = v.px + (v.pr.t.tw + spaceEm(schrift(v.wt))) * v.s; t.px = pxR; t.B[0] = WA.xW(pxR, t.d); }
    let pr;
    if (t.stehend) pr = stehend(t.zeilen, t.e, t.B[0], t.zb, z.t0, z.d, o, WA.el, t.base, grpW);
    else pr = frei(K.print(t.zeilen, t.e, z.on, { ...o, fade: z.fade, grp: grpW }), t.B, t.e, WA.el);
    if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) console.warn(`[migration-raum] ${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); em in PLAKAT (migration-raum-masse.js) stimmt nicht mit der geladenen Schrift überein`);
    rt(pr, { halte: ["satz"], opsz: true });
    t.pr = pr;
    yield "plakat";
  }

  // ---------- Geräte aus Papier: Röhrenmonitor (alt) und Flachbildschirm (neu), entstehen in der Fahrt zum Halt satz ----------
  const [GA, GM, GN] = M.gruppen, geruest = [], quiet = [];
  const PX = N ? 150 : 170;
  // Röhrenmonitor: Keilschachtel, Frontwand = Bildschirm mit Kinn
  const C = GA.dev, CX = GA.gx + C.x, X0 = CX - C.CW / 2, X1 = CX + C.CW / 2, ZF = C.z, fwA = fensterGeraet(0);
  F.part("mr-crt", fwA.geruest[0] - .02, .015); geruest.push("mr-crt");
  const crt = K.box(R, X0, X1, ZF, ZF - C.DEP, C.CHT, fwA.geraet[0], fwA.geraet[1] - fwA.geraet[0], { col: BODY, fcol: FRONTC, hf: C.CHT, hb: C.HB, over: .05 });
  const glass = K.decal(Math.round(C.CW * PX), Math.round(C.CHT * PX), (x, W, H) => {
    const k = W / C.CW;
    x.fillStyle = ink(.07); rr(x, (C.ISX - .11) * k, (C.TOPI - .11) * k, (C.DW + .22) * k, (C.DH + .22) * k, .2 * k); x.fill();
    x.strokeStyle = ink(.28); x.lineWidth = 3; rr(x, (C.ISX - .11) * k, (C.TOPI - .11) * k, (C.DW + .22) * k, (C.DH + .22) * k, .2 * k); x.stroke();
    x.fillStyle = "#3a3d42"; rr(x, C.ISX * k, C.TOPI * k, C.DW * k, C.DH * k, .1 * k); x.fill();
    x.strokeStyle = ink(.6); x.lineWidth = 4; rr(x, C.ISX * k, C.TOPI * k, C.DW * k, C.DH * k, .1 * k); x.stroke();
    const cy = (C.CHT - C.CHIN / 2) * k;
    for (const cx of [C.CW - .55, C.CW - .3]) { x.strokeStyle = ink(.5); x.lineWidth = 3.5; x.beginPath(); x.arc(cx * k, cy, .1 * k, 0, Math.PI * 2); x.stroke(); }
    x.strokeStyle = ink(.26); x.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo((C.CW - .67 + i * .12) * k, cy + .19 * k); x.lineTo((C.CW - .67 + i * .12) * k, cy + .25 * k); x.stroke(); }
  }, C.CW, C.CHT, -1);
  K.onPanel(crt.fr, glass, C.CW / 2, C.CHT / 2, -1);
  const vent = K.decal(Math.round(C.CW * PX), Math.round(crt.topL * PX), (x, W) => {
    const k = W / C.CW; x.strokeStyle = ink(.3); x.lineWidth = 3.5; x.lineCap = "round";
    for (let r = 0; r < 6; r++) { const y = (crt.topL - .35 - r * .14) * k; for (const [a, b] of [[.45, 1.4], [C.CW - 1.4, C.CW - .45]]) { x.beginPath(); x.moveTo(a * k, y); x.lineTo(b * k, y); x.stroke(); } }
  }, C.CW, crt.topL, -1);
  K.onPanel(crt.top, vent, C.CW / 2, crt.topL / 2, -1);
  quiet.push(crt.fr);
  yield "crt";
  // Flachbildschirm: Fuß, Hals, zurückgeneigter Schirm mit Kinn
  const D = GN.dev, XN = GN.gx + D.x, ZFB = D.z, fwN = fensterGeraet(1), U = x => x + D.NW / 2;
  F.part("mr-flach", fwN.geruest[0] - .02, .015); geruest.push("mr-flach");
  const bN = u => fwN.geraet[0] + (fwN.geraet[1] - fwN.geraet[0]) * u, dN = (a, b) => bN(b) - bN(a);
  const foot = K.slab(R, XN - D.FW / 2, XN + D.FW / 2, ZFB + D.NH, ZFB, .04, bN(0), dN(0, .3), { col: METAL, top: METAL, walls: "lrb" });
  const neck = K.panel(foot, [XN - D.NW / 2, ZFB], [XN + D.NW / 2, ZFB], [0, 1], bN(.1), dN(.1, .45), Q, { over: .04 });
  K.P(neck, [[0, 0], [D.NW, 0], [D.NW, D.NH], [0, D.NH]], METAL, [.5, .5, 0, .5]);
  const scr = K.panel(neck, neck.uv(0, D.NH), neck.uv(D.NW, D.NH), [0, 1], bN(.35), dN(.35, 1), D.LEAN, { own: R, over: .3 });
  const uL = -D.SW / 2 + D.NW / 2, uR = D.SW / 2 + D.NW / 2;
  K.P(scr, [[uL, 0], [0, 0], [D.NW, 0], [uR, 0], [uR, D.SL], [uL, D.SL]], FACE, [.5, 0, .5, .5, .5, .5]);
  const bezel = K.decal(Math.round(D.SW * PX), Math.round(D.SL * PX), (x, W, H) => {
    const k = W / D.SW, bz = D.BZB * k, X = (D.SW - D.DX) / 2 * k, Y = (D.SL - D.CH - D.DY) * k, w = D.DX * k, h = D.DY * k;
    x.fillStyle = ink(.84); rr(x, X - bz, Y - bz, w + 2 * bz, h + 2 * bz, bz * .5); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(X, Y, w, h);
  }, D.SW, D.SL, bN(.6), dN(.6, .9));
  K.onPanel(scr, bezel, U(0), D.SL / 2, -1);
  quiet.push(scr);
  yield "flach";

  // ---------- Bildschirme (Textur unterwegs, HTML am Halt) ----------
  const kA = C.DW / ALT[fmt].W, kN = D.DX / NEU[fmt].W;
  const uvAlt = (px, py) => [C.ISX + px * kA, C.CHIN + C.DH - py * kA], uvNeu = (px, py) => [U(-D.DX / 2 + px * kN), D.CH + D.DY - py * kN];
  const S = schirme(K, {
    alt: { nd: crt.fr, u: C.ISX + C.DW / 2, v: C.CHIN + C.DH / 2, w: C.DW, h: C.DH },
    neu: { nd: scr, u: U(0), v: D.CH + D.DY / 2, w: D.DX, h: D.DY },
    plugAlt: 0, plugNeu: NEU[fmt].W / 2, an: { alt: fwA.foto, neu: fwN.foto }, textur: 1.5
  });
  yield "schirme";

  // ---------- Wortpaar und Text je Halt (alt, mit, neu): stehende Lettern hinten, freie Fläche davor; scharfes HTML am eigenen Halt ----------
  // Flucht: das Wortpaar steht weiter hinten als der Text; in Weltkoordinaten bündig stünde es im Bild rechts versetzt (Perspektive zur Bildmitte). Darum bekommt es die x-Lage, in der es am Halt in derselben
  // Bildspalte steht wie die linke Kante des Texts: x = cx + (xRef − cx) · d / dRef (Kamera frontal, az 0; d, dRef Tiefen entlang der Blickachse), Kamera aus haltepunkte/migration-raum.js.
  const flucht = (halt, xRef, yRef, zRef, y, z) => {
    const s = HP[fmt].stops.find(q => q.name === halt); if (!s || !s.E || !s.E.c) return xRef;
    const c = s.E.c, f = [s.E.t[0] - c[0], s.E.t[1] - c[1], s.E.t[2] - c[2]], L = Math.hypot(...f), tiefe = (py, pz) => ((py - c[1]) * f[1] + (pz - c[2]) * f[2]) / L;
    return c[0] + (xRef - c[0]) * tiefe(y, z) / tiefe(yRef, zRef);
  };
  const gruppen = [];
  for (const G of M.gruppen) {
    const h = G.name, fw = fensterHalt(h), grp = "mr-" + h, tl = G.tl, n = tl.length, xT = G.gx + G.satz.x;
    const x = flucht(h, xT, BASIS * G.satz.e, G.satz.z, 0, G.titel.z);
    const titel = tl.map(([zeile, wt], k) => {
      // Grundlinie der Zeile k über dem Scharnier (entlang der geneigten Fläche): die unterste Zeile knapp über der Oberkante des Texts (G.titel.base), die obere um den Zeilenabstand höher
      const pr = stehend([zeile], GP.titelE, x, G.titel.z, fw.titel.t0 + k * fw.titel.d * .3, fw.titel.d * .7, schrift(wt, TITEL.lh, wt < 300 ? 2 : undefined), G.el, G.titel.base + (n - 1 - k) * TITEL.lh * GP.titelE, grp);     // dünne Gewichte zweifach aufgelöst (kern.js printTex, o.hi als Zahl)
      if (pr.t.tw * GP.titelE > G.cw + 1e-3) console.warn(`[migration-raum] Wortpaar ${h}, „${zeile}“: ${(pr.t.tw * GP.titelE).toFixed(2)} breit, Spalte ${G.cw.toFixed(2)} (${fmt}); titelE in migration-raum-masse.js verkleinern`);
      rt(pr, { halte: [h], opsz: true });
      return pr;
    });
    const oS = typo("text", { fam: PLAKAT_FAM, wt: TITEL.satz, col: INK });
    const zeilen = umbruch(REST[h], G.satz.breite / G.satz.e, oS);
    if (zeilen.length > G.satz.zeilen) console.warn(`[migration-raum] Text ${h}: ${zeilen.length} Zeilen (höchstens ${G.satz.zeilen}, ${fmt}); zeilen in migration-raum-masse.js erhöhen, sonst verdeckt der Text den Fuß der Lettern dahinter`);
    if ((tl.map(z => z[0]).join(" ") + " " + zeilen.join(" ")) !== TEXTE[h].text) console.warn(`[migration-raum] Wortlaut ${h} weicht ab`);
    const satz = frei(K.print(zeilen, G.satz.e, fw.satz.on, { ...oS, fade: fw.satz.fade, grp }), [xT, BASIS * G.satz.e, G.satz.z], G.satz.e, G.el);
    rt(satz, { halte: [h], opsz: true });
    gruppen.push({ G, titel, satz, zeilen });
    yield "text";
  }

  // ---------- Flug der Stücke (Halt mit): von der Druckseite im Röhrenmonitor in die Felder der Produktseite ----------
  const stuecke = stueckeFliegen(K, { crtFr: crt.fr, scr, uvAlt, uvNeu, kA, kN, fenster: fensterHalt("mit"), lift: .03 });
  yield "stuecke";
  if (typeof window !== "undefined") window.__migrationRaum = { M, S, stuecke, teile: WA.teile.map(t => ({ id: t.id, em: +(t.pr.t.tw).toFixed(3), emSoll: t.em, px: t.px })), texte: gruppen.map(q => ({ halt: q.G.name, zeilen: q.zeilen, lead: q.titel.map(p => +(p.t.tw).toFixed(3)) })) };

  // ---------- Konstruktionsphase: Gerüst und Bleistiftspur der Geräte ----------
  F.geruest({ tags: ["mr-crt"], t0: fwA.geruest[0], t1: fwA.geruest[1], du: .012, a: .5 });
  F.geruest({ tags: ["mr-flach"], t0: fwN.geruest[0], t1: fwN.geruest[1], du: .012, a: .5 });
  F.spur({ tags: geruest, quiet, a: .3 });

  // ---------- Tron-Weg: Ecken .45 (je zwei mindestens 1,0 auseinander). Vom Eingang links neben dem Bildrand in z 0 nach rechts: die rote Linie des Plakats bis zum Halt satz, dann vor den Gruppen
  // (vor den Textflächen, z 0) von Halt zu Halt in +x, hinter der letzten Gruppe nach hinten zum Ausgang ----------
  const RB = .45, c0 = .035, dots = M.dots;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o });
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB }), w(dots.satz, 0, { name: "satz" })];
    for (const h of HALTE) pts.push(w(dots[h], 0, { name: h }));
    const xe = out[0] > dots.neu + RB + .05 ? out[0] : dots.neu + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  K.post(() => { if (K.__mrGeprueft || !K.hz) return; K.__mrGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[migration-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .05, out: .22 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, gruppen, wand: WA.teile, ORD }
  };
}
