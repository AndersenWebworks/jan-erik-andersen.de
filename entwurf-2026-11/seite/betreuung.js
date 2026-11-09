// Szene „betreuung“ (Szene 6, Betreuung und Absicherung) nach dem Muster der Eröffnung: Haltepunkte, Tron-Weg, Ereignisse bei Ankunft.
// Drehbuch: konzept/drehbuecher/6-betreuung.md; Rezept der Haltepunkte: werkzeug/haltepunkte/betreuung.mjs; Texte: inhalt/betreuung.js; Zeitplan in b: betreuung-zeit.js;
// Bildschirm (Plugin-Liste mit Update-Schild): betreuung-schirm.js über bildschirm.js (scharfes HTML am Halt, unterwegs Textur).
// Bestand übersetzt (betreuung.js bis 09.11.2026): Bogen, liegende Überschrift, Bildschirm im Stil der Eröffnung, Tischuhr (Faltschachtel), Aufstellkalender (Zelt), Lage unverändert
// (Bildschirm Mitte x -1,8, Uhr x 2,6 bis 4,7, Kalender x 6,4 bis 8,6). Neu: Leistungssatz unter der Überschrift, drei Schildchen (Zeltaufsteller wie der Kalender) mit Zeile
// „laufend betreut“, Ausgangssatz mit Link zum Kontakt, der Tron-Weg des Punktes und die Haltepunkte.
// Halte (Breitbild): eingang (Übernahme vom Fluss), titel (Aufbau, Überschrift, Leistungssatz, Update-Schild am Bildschirm), uhr, kalender, beleg, ausgang (Übergabe an die Schiene).
// Hochkant ist Halt 1 geteilt: titel (Aufbau, Überschrift, Leistungssatz) und update (Kamera nah an der Zeile, der Punkt steckt im Fuß des Bildschirms), Drehbuch Abschnitt 7.
// Rot nur für den Weg, das Update-Schild, den Link und sparsam für die Sonntage im Kalenderraster.
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { TEXTE } from "./inhalt/betreuung.js";
import { SCHIRM, listeLayout } from "./betreuung-schirm.js";
import { B } from "./betreuung-zeit.js";

const ink = a => `rgba(48,48,51,${a})`;
const RED = "#d40235";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
// Aufbau: die Fenster des Bestands (b 0 bis .38) auf den Aufbau zu Beginn von Halt 1 gestaucht (b 0 bis B.bau1)
const KB = B.bau1 / .38, kb = v => +(v * KB).toFixed(4);

// ---------- Bildschirm: Rahmen (Druck), die Anzeige selbst trägt der Bildschirm „plugins“ (bildschirm.js) ----------
const DX = SCHIRM.DX, DY = SCHIRM.DY;

// ---------- Uhr: Front als Druck (Rahmen, Zifferblatt mit zwölf Strichen, keine Ziffern) ----------
const CLK = { W: 2.1, D: .7, H: 2.3, cv: 1.64, r: .52 };
function clockFront(x, W, H) {
  const s = W / CLK.W, cx = W / 2, cy = (CLK.H - CLK.cv) * s, r = CLK.r * s;
  x.strokeStyle = ink(.3); x.lineWidth = .014 * s; rr(x, .05 * s, .05 * s, W - .1 * s, H - .1 * s, .04 * s); x.stroke();
  x.fillStyle = "#ffffff"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = ink(.6); x.lineWidth = .02 * s; x.stroke();
  x.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, big = i % 3 === 0, r0 = (big ? .36 : .41) * s, r1 = .46 * s;
    x.strokeStyle = ink(big ? .78 : .5); x.lineWidth = (big ? .03 : .016) * s;
    x.beginPath(); x.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); x.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1); x.stroke();
  }
  x.fillStyle = ink(.1); x.fillRect(.05 * s, H - .1 * s, W - .1 * s, .045 * s);
}

export default function (K) {
  const { F, R, V, COL, Q, PI, sm, THREE, narrow: N } = K;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const FACE = c3("#f3f6fb"), METAL = c3("#d4d7dc"), CASE = c3("#e6e9ee"), FRONTC = c3("#e0e3e8"), CALC = c3("#e0e3e8"), PAGE = c3("#f6f8fe"), CARD = c3("#e6e9ee");
  // Bauzustand des letzten gezeichneten Bildes (für die Bildschirme, die nach den Animationen gelesen werden)
  let curB = 0; K.anim(b => { curB = b; });
  // Haltepunkt nach Name und Fortschritt (Ereignis e 0 … 1 bzw. Fahrt dorthin x 0 … 1) aus Szenenweg und Haltepunkten (K.szT, K.hz): rückwärts spult rückwärts
  const hp = name => K.hz && K.hz.stops.find(q => q.name === name);
  const teil = (e, a, b) => { const x = cl01((e - a) / (b - a)); return x * x * (3 - 2 * x); };
  // Sichtbarkeit eines Bildschirms am Halt `name`: blendet am Ende der Fahrt dorthin ein, bleibt im Ereignis und in der Ruhe, blendet zu Beginn der nächsten Fahrt aus
  const amHalt = name => {
    const S = K.hz ? K.hz.stops : null; if (!S) return 0;
    const j = S.findIndex(q => q.name === name); if (j < 1) return 0;
    const t = K.szT, q = S[j], pv = S[j - 1], nx = S[j + 1];
    if (t < pv.ru) return 0;
    if (t < q.an) return teil((t - pv.ru) / Math.max(1e-6, q.an - pv.ru), .8, 1);
    if (t <= q.ru + 1e-4 || !nx) return 1;
    return 1 - teil((t - q.ru) / Math.max(1e-6, nx.an - q.ru), .1, .25);
  };

  // ---------- Bogen ----------
  // Breitbild: rechts bis hinter die Schildchen und den Ausgang, vorn bis unter den Ausgangssatz; hochkant tiefer (Schildchen untereinander, Ausgangssatz davor)
  K.sheet(-5.9, N ? 10.3 : 12.4, -3.6, N ? 7.95 : 5.6);

  // ---------- Halt 1: Überschrift, Lettern stehen aus dem Bogen auf (Breitbild eine Zeile, hochkant zwei) ----------
  F.part("titel", 0, .004);
  const MX = -1.8, he = N ? .5 : .42, ho = { font: "marke", clock: "b", foot: 1, imprint: { fill: "#edeff5", col: "#c9cbd1", line: 2.2, closeB: .004 } };
  const HL = TEXTE.titel[N ? "n" : "d"].map(l => [l]);
  const ZT = 3.4, ZT2 = .62;
  const heads = HL.map((l, i) => {
    const w = K.measure(l, { font: "marke" }).tw * he;
    return K.word(l, he, MX - w / 2, ZT + i * ZT2, B.lettern + i * .012, B.lettern1 - B.lettern - .012 * (HL.length - 1), ho);
  });
  // Leistungssatz (TEXTE-LEISTUNGEN.md, nur hier): Druck liegend auf dem Bogen vor der stehenden Überschrift, erscheint nach den Lettern
  const LS_E = N ? .25 : .255, LSL = TEXTE.leistung[N ? "n" : "d"];
  const LS = K.print(LSL, LS_E, B.satz, { align: "center", lh: 1.24, fade: .03 });
  const zLS = ZT + (HL.length - 1) * ZT2 + .14 + LS.h / 2;
  K.onFlat(R, LS, MX, zLS);

  // ---------- Bildschirm: Fuß, Hals, Bildschirm (wie in der Eröffnung), steht direkt auf dem Bogen ----------
  F.part("monitor", kb(.03), kb(.08));
  const FW = 1.6, ZFB = -1.6, NH = .8, NW = .34, CH = .58, SW = DX + .3, SL = CH + DY + .1;
  K.slab(R, MX - FW / 2, MX + FW / 2, ZFB + NH, ZFB, .04, kb(.04), kb(.2), { col: METAL, top: METAL, walls: "lrb" });
  const neck = K.panel(R, [MX - NW / 2, ZFB], [MX + NW / 2, ZFB], [0, 1], kb(.22), kb(.08), Q, { over: .04 });
  K.P(neck, [[0, 0], [NW, 0], [NW, NH], [0, NH]], METAL, [.5, .5, 0, .5]);
  const scr = K.panel(neck, neck.uv(0, NH), neck.uv(NW, NH), [0, 1], kb(.3), kb(.06), .1, { own: R, over: .3 });
  const U = x => x + NW / 2, uL = U(-SW / 2), uR = U(SW / 2);
  F.poly(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]].map(q => scr.uv(q[0], q[1])), FACE, [.5, 0, .5, .5, .5, .5], 0, COL.INK, { nocut: 1 });
  // Rahmen (Druck): dunkler Rand und helle Anzeige; die Plugin-Liste liegt als Bildschirm „plugins“ darüber
  const PXU = 420, bz = .055, SCR_ON = kb(.29);
  K.onPanel(scr, K.decal(Math.round(SW * PXU), Math.round(SL * PXU), (x, W, H) => {
    const ox = (SW - DX) / 2 * PXU, oy = (SL - CH - DY) * PXU;
    x.fillStyle = ink(.84); rr(x, ox - bz * PXU, oy - bz * PXU, (DX + 2 * bz) * PXU, (DY + 2 * bz) * PXU, bz * PXU * .5); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(ox, oy, DX * PXU, DY * PXU);
  }, SW, SL, SCR_ON, kb(.04)), U(0), SL / 2, -1);
  // Zustand der Plugin-Liste aus b: Schild springt auf (B.schild … schild1), Balken (schild1 … balken1), Haken (balken1 … update)
  const q3 = v => Math.round(v * 400) / 400;
  const listeZ = () => {
    const b = curB;
    return { p: q3(sm((b - B.schild) / (B.schild1 - B.schild))), g: q3(sm((b - B.schild1) / (B.balken1 - B.schild1 - .006))), m: q3(sm((b - B.balken1) / (B.update - B.balken1))) };
  };
  const PLUG_HALT = N ? "update" : "titel";
  const MS = bildschirm(K, { name: "plugins", W: SCHIRM.W, H: SCHIRM.H, w: DX, h: DY, layout: z => listeLayout(z, !N), zustand: listeZ,
    // erst, wenn der Bildschirm steht (Ende des Aufbaus), sonst läge das HTML auf der noch liegenden Fläche
    sicht: () => amHalt(PLUG_HALT) * sm((curB - B.bau1 + .004) / .006),
    aufsetzen: pr => { pr.on = SCR_ON; pr.fade = kb(.04); K.onPanel(scr, pr, U(0), CH + DY / 2, -1, null, .02); } });

  // ---------- Halt 2: Tischuhr (Faltschachtel) rechts neben dem Bildschirm, Zeiger rasen ----------
  F.part("uhr", kb(.07), kb(.08));
  const CX0 = 2.6, CZ0 = .3, { W: TW, D: TD, H: TH } = CLK;
  const ck = K.box(R, CX0, CX0 + TW, CZ0, CZ0 - TD, TH, kb(.24), kb(.1), { col: CASE, fcol: FRONTC });
  K.onPanel(ck.fr, K.decal(Math.round(TW * 600), Math.round(TH * 600), clockFront, TW, TH, kb(.31), kb(.04)), TW / 2, TH / 2, -1);
  // Satz der Uhr (Patchstack 2026, Gesamtdrehbuch Abschnitt 5 Punkt 3) in fünf Zeilen unter dem Zifferblatt
  const T1 = K.print(TEXTE.uhr, .125, B.uhrSatz, { align: "center", lh: 1.18, fade: .03 });
  K.onPanel(ck.fr, T1, TW / 2, .6, -1);
  const hands = new THREE.Group(); K.add(hands);
  F.attach(ck.fr, hands, ck.fr.uv(TW / 2, CLK.cv), [0, 1], -1, .006);
  const hm = () => new THREE.MeshBasicMaterial({ color: "#303033", transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const hand = (w, l, tail, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l + tail).translate(0, (l - tail) / 2, z), hm()); m.renderOrder = 5; hands.add(m); return m; };
  const hH = hand(.05, .27, .06, 0), hMin = hand(.03, .42, .07, .0005);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(.04, 24).translate(0, 0, .001), hm()); cap.renderOrder = 5; hands.add(cap);
  // Schliere: rast der Minutenzeiger (mehr als rund 20° je Bild), zeigt eine zarte Scheibe seinen Weg statt springender Einzelbilder
  const fan = new THREE.Mesh(new THREE.CircleGeometry(.42, 48).translate(0, 0, .0003), hm()); fan.renderOrder = 5; hands.add(fan);
  // Zeit: ruhiger Grundlauf über die ganze Szene; im Ereignis von Halt „uhr“ rasen die Zeiger, solange der Satz einblendet (24 Runden des Minutenzeigers = ein Tag,
  // der Stundenzeiger läuft zweimal herum; Drehbuch Abschnitt 3, Vorschlag), Anlauf und Auslauf weich
  const G0 = B.uhrSatz, G1 = B.rasen1, TURNS = 24;
  const sm5 = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * v * (v * (v * 6 - 15) + 10);
  const sm5d = v => v <= 0 || v >= 1 ? 0 : 30 * v * v * (v - 1) * (v - 1);
  const minutes = b => .35 * b + TURNS * sm5((b - G0) / (G1 - G0));
  const H_ON = kb(.33), H_D = kb(.03);
  K.anim(b => {
    const o = sm((b - H_ON) / H_D), m = minutes(b);
    // Drehung je Bild bei laufender Uhr der Haltepunkte (1 s Ereignis je s): Runden je b mal b je Bild
    const perFrame = TURNS * sm5d((b - G0) / (G1 - G0)) / (G1 - G0) * (B.uhr - B.update) / (2.4 * 60), f = cl01((perFrame - .05) / .12);
    for (const h of [hH, cap]) { h.material.opacity = o; h.visible = o > .001; }
    hMin.material.opacity = o * (1 - .75 * f); hMin.visible = hMin.material.opacity > .001;
    fan.material.opacity = o * .14 * f; fan.visible = fan.material.opacity > .001;
    hMin.rotation.z = -m * 2 * PI;
    hH.rotation.z = -(10 + m) / 12 * 2 * PI; // Beginn 10 Uhr
  });

  // ---------- Halt 3: Aufstellkalender (Zelt), Blätter schlagen Monat für Monat über den Rücken um ----------
  F.part("kalender", kb(.1), kb(.08));
  const KX0 = 6.4, CW = 2.2, KZ = 1.7, L = 2.3, AL = 68 * PI / 180, ko = { over: .03 };
  const cf = K.panel(R, [KX0, KZ], [KX0 + CW, KZ], [0, -1], kb(.28), kb(.07), AL, ko);
  K.rect(cf, 0, 0, CW, L, CALC, .5);
  const cb = K.panel(cf, cf.uv(0, L), cf.uv(CW, L), [0, -1], kb(.28), kb(.07), -2 * AL, ko);
  K.rect(cb, 0, 0, CW, L, CALC, .5);
  const T2 = K.print(TEXTE.kalender, .14, B.kalSatz, { align: "center", lh: 1.18, fade: .03 });
  K.onPanel(cf, T2, CW / 2, .5, 1, [0, -1]);
  F.part("blaetter", kb(.36), .004);
  const MON = TEXTE.monate, NP = MON.length, PU0 = .1, PWc = CW - .2, PL = 1.3, PA = PI + 2 * AL - .06, PFD0 = 1.4, PFS = (B.blatt1 - B.blatt0) / (NP - 2 + PFD0), PFD = PFS * PFD0;   // fünf Blätter schlagen um (Jan bis Mai), Jun bleibt oben
  // Kalenderblatt (Hochformat PWc × PL, Ursprung oben links): Kopf mit zwei Ringen, Monatsname, Raster der Monatstage (Wochentag des Ersten und Länge des Monats aus Date, 2026), Sonntage in Rot
  const GRID = { x0: .17, x1: PWc - .17, yH: .565, y1: .64, dy: .1 };
  const pageBase = k => (x, W, H) => {
    const s = W / PWc, fam = '"Schibsted Grotesk", sans-serif';
    x.fillStyle = ink(.8); x.fillRect(0, 0, W, .17 * s);
    x.fillStyle = "#ffffff"; for (const u of [.42, PWc - .42]) { x.beginPath(); x.arc(u * s, .085 * s, .035 * s, 0, 2 * Math.PI); x.fill(); }
    x.fillStyle = ink(.96); x.font = `700 ${.22 * s}px ${fam}`; x.textAlign = "left"; x.textBaseline = "alphabetic";
    x.fillText(MON[k].toUpperCase(), GRID.x0 * s, .42 * s);
    const cw = (GRID.x1 - GRID.x0) / 7, lead = (new Date(2026, k, 1).getDay() + 6) % 7, nd = new Date(2026, k + 1, 0).getDate();
    x.textAlign = "center";
    x.fillStyle = ink(.3); x.fillRect(GRID.x0 * s, (GRID.yH + .035) * s, (GRID.x1 - GRID.x0) * s, .008 * s);
    x.font = `600 ${.066 * s}px ${fam}`; if ("letterSpacing" in x) x.letterSpacing = (.012 * s) + "px";
    TEXTE.wochentage.forEach((d, i) => { x.fillStyle = i === 6 ? RED : ink(.66); x.fillText(d, (GRID.x0 + (i + .5) * cw) * s, GRID.yH * s); });
    if ("letterSpacing" in x) x.letterSpacing = "0px";
    x.font = `500 ${.09 * s}px ${fam}`;
    for (let d = 1; d <= nd; d++) {
      const c = (lead + d - 1) % 7, r = Math.floor((lead + d - 1) / 7);
      x.fillStyle = c === 6 ? RED : ink(.9); x.fillText(String(d), (GRID.x0 + (c + .5) * cw) * s, (GRID.y1 + r * GRID.dy + .085) * s);
    }
  };
  // Haken des Nachsehens: rechts neben dem Monatsnamen
  const pageCheck = (x, W, H) => {
    const s = W / PWc; x.strokeStyle = ink(.86); x.lineWidth = .05 * s; x.lineCap = "round"; x.lineJoin = "round";
    const c = PWc - .5; x.beginPath(); x.moveTo((c - .15) * s, .27 * s); x.lineTo((c - .04) * s, .37 * s); x.lineTo((c + .17) * s, .15 * s); x.stroke();
  };
  const pages = [];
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
    pages.push(pg);
  }

  // ---------- Halt 4: drei Schildchen (Zeltaufsteller wie der Kalender) vor dem Kalender, Zeile „laufend betreut“, Ausgangssatz mit Link ----------
  // Breitbild nebeneinander rechts vor dem Kalender; hochkant untereinander (hintereinander gestaffelt, von oben gesehen untereinander), Reihenfolge von oben nach unten
  F.part("schildchen", kb(.12), kb(.06));         // Schnittlinien mit dem Aufbau, damit die liegenden Schildchen von Anfang an als Teile im Bogen stehen
  const CWK = N ? 1.3 : 1.25, CLK2 = .62, CAK = 68 * PI / 180, KX = 7.1;
  const KPOS = N ? [[KX, 3.0], [KX, 4.3], [KX, 5.6]] : [[KX, 3.4], [KX + 1.35, 3.4], [KX + 2.7, 3.4]];
  const karten = TEXTE.beleg.schildchen.map((zeilen, k) => {
    const [x0, zf] = KPOS[k], t0 = B.karten0 + k * .018;
    const f = K.panel(R, [x0, zf], [x0 + CWK, zf], [0, -1], t0, .026, CAK, ko);
    K.rect(f, 0, 0, CWK, CLK2, CARD, .5);
    const bk = K.panel(f, f.uv(0, CLK2), f.uv(CWK, CLK2), [0, -1], t0, .026, -2 * CAK, ko);
    K.rect(bk, 0, 0, CWK, CLK2, CARD, .5);
    const pr = K.print(zeilen, N ? .14 : .13, t0 + .016, { align: "center", lh: 1.22, fade: .02 });
    K.onPanel(f, pr, CWK / 2, CLK2 * .52, 1, [0, -1]);
    return { f, bk, pr };
  });
  const KXM = N ? KX + CWK / 2 : KX + 1.35 + CWK / 2, zK1 = Math.max(...KPOS.map(p => p[1]));
  const UEB = K.print([TEXTE.beleg.ueberschrift], N ? .15 : .18, B.karten0 + .006, { align: "center", track: .06, col: "#66666a", fade: .03 });
  K.onFlat(R, UEB, KXM, zK1 + .1 + UEB.h / 2);
  // Ausgangssatz: Druck (Schibsted wie alle Drucke der Szene), „schreiben Sie mir“ in Rot mit Unterstrich; darüber liegt am Halt ein echter Link (bildschirm.js, Typ a)
  const ZL = N ? 6.15 : 3.95;                                     // Laufbahn des Punktes vor den Schildchen (Weg, Teil 4)
  const SZ = TEXTE.schluss[N ? "n" : "d"], SE = N ? .2 : .2, PXE = 220, FAM = '"Schibsted Grotesk", sans-serif', LH = 1.3, PAD = .16;
  const mc = document.createElement("canvas").getContext("2d"); mc.font = `500 ${PXE}px ${FAM}`;
  const teile = SZ.map(z => z.map(p => typeof p === "string" ? { s: p, w: mc.measureText(p).width } : { s: p.link, link: true, w: mc.measureText(p.link).width }));
  const zw = teile.map(z => z.reduce((a, p) => a + p.w, 0)), wMax = Math.max(...zw);
  const SW2 = (wMax / PXE + 2 * PAD) * SE, SH2 = ((SZ.length - 1) * LH + 1.18 + 2 * .1) * SE;
  let linkR = null;
  const schlussDraw = (x, W, H) => {
    const k = W / SW2 * SE / PXE;                                  // Leinwand-px je Mess-px
    x.font = `500 ${PXE * k}px ${FAM}`; x.textBaseline = "alphabetic"; x.textAlign = "left";
    teile.forEach((z, i) => {
      let X = (PAD * PXE + (wMax - zw[i]) / 2) * k; const Y = (.1 + .94 + i * LH) * PXE * k;
      for (const p of z) {
        x.fillStyle = p.link ? RED : ink(.92); x.fillText(p.s, X, Y);
        if (p.link) { x.fillStyle = RED; x.fillRect(X, Y + .1 * PXE * k, p.w * k, .045 * PXE * k); }
        X += p.w * k;
      }
    });
  };
  // Lage des Links auf dem Druck (Welteinheiten, Ursprung oben links): Zeile mit dem Link
  teile.forEach((z, i) => { let X = PAD * PXE + (wMax - zw[i]) / 2; for (const p of z) { if (p.link) linkR = { x: X / PXE * SE, w: p.w / PXE * SE, y: (.1 + .94 + i * LH) / 1 * SE, i }; X += p.w; } });
  const SCHL = K.decal(Math.round(SW2 * 600), Math.round(SH2 * 600), schlussDraw, SW2, SH2, B.belegSatz, .03);
  SCHL.textual = true;
  const zS = ZL + .32 + SH2 / 2;
  K.onFlat(R, SCHL, KXM, zS, .002);
  // Link: unsichtbare Trefferfläche über „schreiben Sie mir“, bedienbar nur am Halt „beleg“ (Maus, Touch, Tastatur), Ziel Szene Kontakt. Fläche großzügig (Tippfläche hochkant mindestens 44 px)
  const LW = 600, LHpx = Math.round(LW * SH2 / SW2), lk = LW / SW2, ZIEL = TEXTE.schluss.ziel;
  const linkZ = () => ({ an: amHalt("beleg") > .5 ? 1 : 0 });
  const padX = .25 * SE * lk, padY = (N ? .55 : .45) * SE * lk;
  const linkL = () => [{ t: "a", x: Math.max(0, linkR.x * lk - padX), y: Math.max(0, (linkR.y - .82 * SE) * lk - padY), w: Math.min(LW, linkR.w * lk + 2 * padX), h: Math.min(LHpx, (1.04 * SE) * lk + 2 * padY), href: ZIEL.href, scene: ZIEL.scene, label: ZIEL.label }];
  const LINK = bildschirm(K, { name: "kontaktlink", W: LW, H: LHpx, w: SW2, h: SH2, layout: linkL, zustand: linkZ, klippen: false,
    sicht: () => amHalt("beleg") * sm((curB - B.belegSatz) / .02),
    aktiv: () => { const q = hp("beleg"); return !!q && K.szT >= q.an && K.szT <= q.ru + 1e-4 && curB >= B.belegSatz + .01; },
    aufsetzen: pr => { pr.on = B.belegSatz; K.onFlat(R, pr, KXM, zS, .004); } });

  // ---------- Konstruktionsphase wie in der Eröffnung: Raster auf dem Bogen, Gerüst der festen Teile im Raum ----------
  F.geruest({ tags: ["monitor", "uhr", "kalender"], t0: kb(.1), t1: kb(.24), du: kb(.03), a: .5 });
  F.spur({ tags: ["monitor", "uhr", "kalender", "schildchen"], quiet: [ck.fr, cf, ...karten.map(k => k.f)], filter: nd => nd !== scr, a: .3 });

  // ---------- Tron-Weg des Punktes (Wegpunkte, je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse) ----------
  // c0: Abstand der Mittellinie vom Bogen (der Schlauch .03 liegt auf). Alle Strecken vorn auf der Kameraseite (Drehbuch Abschnitt 4):
  // 1. Eingang vorn links (Übernahme vom Fluss), am linken Bogenrand nach hinten; Halt „titel“ (Breitbild und hochkant) neben der Überschrift (Marke vortitel).
  // 2. Treppe (Zierfigur) nach rechts hinten vor den Bildschirm, Stecker vorn in den Fuß (z -0,8), im Fuß nach hinten, rechts seitlich hinaus (hochkant: Halt „update“).
  // 3. Rechts am Fuß vorbei nach vorn, vor der Uhr nach rechts, Stecker unten in die Front der Uhr (Halt „uhr“), im Gehäuse nach hinten, rechts hinaus.
  // 4. Zacke am Boden (Zierfigur), links vor dem Kalender in seinen Fuß (Halt „kalender“), im Kalender ein kurzes U, vorn wieder hinaus und nach vorn vor die Schildchen (Halt „beleg“).
  // 5. Rechts über die Bogenkante, an der rechten Seite nach hinten zum Ausgang der Insel (Übergabe an den Fluss zur Werdegang-Treppe).
  const c0 = .035, ZFN = ZFB + NH, zE = ZFB + NH / 2, xA = MX + FW / 2 + .03, zV = N ? 4.75 : 4.5;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o });
    const xi = inn[0], st = (MX - xi - .7) / 2, rs = Math.min(.4, st / 2);   // Treppe vom linken Rand bis vor den Bildschirm (Radius nach der Stufenbreite)
    const A = [w(xi, inn[1], { name: "eingang" }), w(xi, zV, { name: "vortitel" }), w(xi, 1.9, { r: rs }), w(xi + st, 1.9, { r: rs }), w(xi + st, 1.1, { r: rs }),
      w(xi + 2 * st, 1.1, { r: rs }), w(xi + 2 * st, .3, { r: rs }), w(MX, .3, { r: .25 }),
      w(MX, ZFN, { name: "monitor_in", aus: true }), w(MX, zE, { r: .2 }), w(xA, zE, { name: "monitor_aus", an: true })];
    const xU = CX0 + TW / 2, zU = CZ0 - .35;
    const Bw = [w(-.2, zE, { r: .4 }), w(-.2, 1.0, { r: .4 }), w(xU, 1.0, { r: .4 }), w(xU, CZ0, { name: "uhr_in", aus: true }), w(xU, zU, { r: .15 }), w(CX0 + TW + .03, zU, { name: "uhr_aus", an: true })];
    const xK0 = KX0 + .15, xK1 = KX0 + .45;
    const C = [w(5.3, zU, { r: .3 }), w(5.3, 3.0, { r: .3 }), w(5.95, 3.0, { r: .3 }), w(5.95, 2.3, { r: .25 }), w(xK0, 2.3, { r: .25 }),
      w(xK0, KZ, { name: "kalender_in", aus: true }), w(xK0, KZ - .32, { r: .15 }), w(xK1, KZ - .32, { r: .15 }), w(xK1, KZ, { name: "kalender_aus", an: true })];
    const xB = KXM;
    const D = [w(xK1, ZL, { r: .3 }), w(xB, ZL, { name: "beleg" }), w(out[0], ZL, { r: .5 }), w(out[0], out[1], { name: "ende" })];
    return [...A, ...Bw, ...C, ...D];
  };

  // Lesestellen des alten Aufbaus (nur Prüfhilfen und #magnet=aus lesen sie; die Kamera setzen die Haltepunkte): Uhr, Kalender
  const pxD = (W, H) => Math.min(30, Math.max(27, 27 + (H - 900) / 540 * 2.5));
  const S = {
    t1: { prints: [T1], px: pxD, frontal: true, tilt: 3, sx: .3, sy: .3, b: B.uhr, ntilt: 3, nsx: 0, nsy: .3 },
    t2: { prints: [T2], px: pxD, frontal: true, tilt: 20, sx: .1, sy: .3, b: B.kalender, ntilt: 20, nsx: 0, nsy: .3 }
  };
  return {
    fov: 32, fovN: 44,
    // Raster auf dem Bogen: zieht mit dem Aufbau ein (Werte des Bestands auf den Aufbau gestaucht), verblasst mit dem Aufstehen der Lettern
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: kb(.004), wave: kb(.0025), d: kb(.04), out: kb(.4) },
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: .95, start: "eingang" },
    stops: Object.values(S),
    dbg: { schlussE: SE, heads, LS, scr, MS, ck, cf, cb, pages, hands, T1, T2, minutes, karten, UEB, SCHL, LINK, WEG },
    keys: [{ w: 0, b: 0 }, { w: 1, b: B.beleg }]
  };
}
