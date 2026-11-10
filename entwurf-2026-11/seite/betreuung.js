// Szene „betreuung“ (Szene 6, Betreuung und Absicherung) nach dem Muster der Eröffnung: Haltepunkte, Tron-Weg, Ereignisse bei Ankunft.
// Drehbuch: konzept/drehbuecher/6-betreuung.md; Texte wörtlich: TEXTE-ABNAHME-2026-11.md (inhalt/betreuung.js); Rezept der Haltepunkte: werkzeug/haltepunkte/betreuung.mjs;
// Zeitplan in b: betreuung-zeit.js; Bildschirm (Plugin-Liste, Update, Fehlerbild, Wiederhergestellt): betreuung-schirm.js über bildschirm.js (scharfes HTML am Halt, unterwegs Textur).
// Umbau 10.11.2026 (Erik, Review): Der Bildschirm zeigt, was Betreuung praktisch heißt: ein Update läuft, die Seite bricht mit dem WordPress-Fehlerbild, und sie wird wiederhergestellt.
// Die Lesetexte stehen im Typosystem (raumtext.js: Inter für Text, JetBrains Mono als Eyebrow, Georgia für Titel) und liegen am Halt als scharfes HTML über dem Druck.
// Der Aufbau der Gegenstände (Bogen, Raster, Gerüst, Bildschirm, Uhr, Kalender, vier Schildchen) läuft in der Fahrt zum ersten Halt (Rezept: aufbau), nicht mehr im Ereignis.
// Die Schildchen stehen von Anfang an (keine liegenden Teile mehr im Bild des Kalender-Halts, Erik: „liegt komisch auf dem Boden“); am Halt „beleg“ drucken sich die Belege darauf:
// Bildschirmfotos der Live-Seiten (bilder/betreuung-bilder.js) mit Beschriftung, dazu die Eyebrow-Zeile „laufend betreut“ und der Satz davor. Kein Link mehr (Kontakt nur in der Szene Kontakt).
// Halte (Breitbild): eingang (Durchflug), titel (Lettern, Leistungssatz, Bildschirm), uhr, kalender, beleg, ausgang (Durchflug). Hochkant dazu „update“ (der Bildschirm im eigenen Halt).
// Rot nur für den Weg, das Update-Schild und sparsam für die Sonntage im Kalenderraster; Akzent des Typosystems (#A83A3A) nur als Punkt der Eyebrow.
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { raumtext, typo, typoZeilen } from "./raumtext.js";
import { TEXTE } from "./inhalt/betreuung.js";
import { SCHIRM, listeLayout } from "./betreuung-schirm.js";
import { B, RATE, SEK } from "./betreuung-zeit.js";

// Bildschirmfotos der Belege (ImageBitmap), eingebettet (die Vorschau-Sandbox sperrt Nachladungen). Fehlt ein Bild, bleibt eine neutrale Fläche, kein fremder Inhalt.
const BMP = {};
try {
  const { BILDER } = await import("./bilder/betreuung-bilder.js");
  await Promise.all(Object.entries(BILDER).map(async ([k, b64]) => {
    const bin = atob(b64), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    BMP[k] = await createImageBitmap(new Blob([buf], { type: "image/jpeg" }));
  }));
} catch (e) { console.warn("betreuung: Bilder der Belege fehlen (bilder/betreuung-bilder.js), neutrale Flächen", e && e.message); }

const ink = a => `rgba(48,48,51,${a})`;
const RED = "#d40235";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
// Aufbau: die Fenster des Bestands (b 0 bis .38) auf den Aufbau in der Fahrt zum Halt „titel“ gestaucht (b 0 bis B.bau1)
const KB = B.bau1 / .38, kb = v => +(v * KB).toFixed(4);

// ---------- Umbruch: Zeilen eines Satzes, so breit wie die Fläche erlaubt (Welteinheiten bei Schriftgröße e), zum Schluss ausgeglichen (keine kurze letzte Zeile) ----------
const mc = document.createElement("canvas").getContext("2d");
function emBreite(s, o) {
  mc.font = `${o.wt || 400} 100px ${o.fam}`; mc.letterSpacing = ((o.track || 0) * 100) + "px";
  return mc.measureText(s).width / 100;
}
function umbruch(text, e, maxW, o) {
  const words = text.split(" "), bei = W => { const L = []; let cur = ""; for (const w of words) { const t = cur ? cur + " " + w : w; if (cur && emBreite(t, o) * e > W) { L.push(cur); cur = w; } else cur = t; } if (cur) L.push(cur); return L; };
  const L0 = bei(maxW); if (L0.length < 2) return L0;
  // ausgleichen: schmalste Breite, die dieselbe Zeilenzahl ergibt
  let lo = maxW * .55, hi = maxW;
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (bei(m).length === L0.length) hi = m; else lo = m; }
  return bei(hi);
}

// ---------- Bildschirm: Rahmen (Druck), die Anzeige selbst trägt der Bildschirm „plugins“ (bildschirm.js) ----------
const DX = SCHIRM.DX, DY = SCHIRM.DY;

// ---------- Uhr: Front als Druck (Rahmen, Zifferblatt mit zwölf Strichen, keine Ziffern) ----------
const CLK = { W: 2.1, D: .7, H: 2.6, cv: 1.94, r: .52 };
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
  const FACE = c3("#f3f6fb"), METAL = c3("#d4d7dc"), CASE = c3("#e6e9ee"), FRONTC = c3("#e0e3e8"), CALC = c3("#e0e3e8"), PAGE = c3("#f6f8fe"), CARD = c3("#eef0f4");
  // Bauzustand des letzten gezeichneten Bildes (für die Bildschirme, die nach den Animationen gelesen werden)
  let curB = 0; K.anim(b => { curB = b; });
  // Haltepunkt nach Name und Fortschritt aus Szenenweg und Haltepunkten (K.szT, K.hz): rückwärts spult rückwärts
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
  // raumtext erst im ersten Animationsschritt anmelden: beim Direkteinstieg (#s=betreuung) baut die Szene, bevor der Kern die Nachbearbeitung angelegt hat (K.fx)
  const rtWarte = []; let rtAn = false;
  const rt = (pr, cfg) => { if (rtAn) raumtext(K, pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) raumtext(K, pr, cfg); rtWarte.length = 0; });
  const TXT = o => typo("text", { align: "center", fade: .03, ...o });

  // ---------- Bogen ----------
  // Breitbild: rechts bis hinter die Schildchen, vorn bis unter den Satz der Belege; hochkant tiefer (Schildchen zwei mal zwei, Satz davor)
  K.sheet(-5.9, N ? 10.3 : 12.6, -3.6, N ? 8.6 : 8.2);

  // ---------- Halt „titel“: Überschrift, Lettern stehen aus dem Bogen auf (Breitbild eine Zeile, hochkant zwei) ----------
  F.part("titel", 0, .004);
  const MX = -1.8, he = N ? .5 : .42, ho = { font: "marke", clock: "b", foot: 1, imprint: { fill: "#edeff5", col: "#c9cbd1", line: 2.2, closeB: .004 } };
  const HL = TEXTE.titel[N ? "n" : "d"].map(l => [l]);
  const ZT = 3.4, ZT2 = .62;
  const heads = HL.map((l, i) => {
    const w = K.measure(l, { font: "marke" }).tw * he;
    return K.word(l, he, MX - w / 2, ZT + i * ZT2, B.lettern + i * .012, B.lettern1 - B.lettern - .012 * (HL.length - 1), ho);
  });
  for (const pr of heads) rt(pr, { halte: ["titel"] });
  // Stehende Zeilen (10.11.2026): Lesetext liegt in dieser Szene nirgends flach. Liegende Schrift läuft perspektivisch zum Fluchtpunkt (bei Kamera 30° und ±1,8 Einheiten seitlich
  // rund ±11°: links „kursiv“, rechts rückwärts geneigt; gemessen am Leistungssatz, Erik: „Texte schräg“). Stehende Zeilen neigen sich nur noch rund 3°. Jede Zeile steht wie die
  // Überschrift aus dem Bogen auf (K.word, ohne Abdruck), Zeile für Zeile; Abstand dz so, dass die vordere Zeile den Fuß der hinteren aus Kamerasicht nicht verdeckt.
  // ang: Neigung der Zeilenebene zum Bogen; (90° − Kamerahöhe) stellt sie senkrecht zur Blickrichtung (wie ein Schild zur Kamera), dann laufen die Striche zu keinem Fluchtpunkt mehr
  const stehend = (lines, e, cx, z0, dz, t0, dt, d, o, halte, ang = Q) => lines.map((l, i) => {
    const w = K.measure([l], o).tw * e;
    const pr = K.word([l], e, cx - w / 2, z0 + i * dz, t0 + i * dt, d, { ...o, noImprint: true, clock: "b", ang });
    rt(pr, { halte }); return pr;
  });
  const GRAD = PI / 180;
  // Leistungssatz (inhalt/betreuung.js, leistung; OFFEN, dort tauschbar): Zeilen stehen hinter der Überschrift auf (im Bild darunter), nach den Lettern; am Halt scharf als HTML
  // hochkant höchstens 3,3 breit: links davon läuft der Weg des Punktes am Bogenrand (x −3,95) nach hinten, die Linie darf nicht durch den Lesetext laufen
  const LS_E = N ? .25 : .24, LSO = TXT();
  // Breitbild höchstens 5,2 breit und 0,4 nach rechts gerückt (Mitte −1,4, linker Rand −4,0): links bei x −4,65 läuft der Weg am Bogenrand nach hinten, der Punkt steht neben dem Text
  const LSL = umbruch(TEXTE.leistung, LS_E, N ? 3.3 : 5.2, LSO);
  const LS_DT = (B.titelN - B.satz) / (LSL.length + 1), LS_Z0 = ZT + (HL.length - 1) * ZT2 + (N ? .5 : .8), LS_DZ = N ? .5 : .6;
  const LS = stehend(LSL, LS_E, N ? MX : MX + .4, LS_Z0, LS_DZ, B.satz, LS_DT, LS_DT * 1.5, LSO, ["titel"], (N ? 30 : 60) * GRAD);     // Kamera titel: el 60 hochkant, 30 Breitbild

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
  // Zustand des Bildschirms aus b: Schild springt auf (B.schild … schild1), Balken (schild1 … balken1), Fehlerbild kippt in .3 s ein (balken1 …), bleibt bis fehler1,
  // Wiederherstellung (fehler1 … heil): Fehlerbild weicht, Schild wird dunkel mit Haken
  const q3 = v => Math.round(v * 400) / 400;
  const listeZ = () => {
    const b = curB;
    return {
      p: q3(sm((b - B.schild) / (B.schild1 - B.schild))),
      g: q3(sm((b - B.schild1) / (B.balken1 - B.schild1 - .006))),
      f: q3(sm((b - B.balken1) / (.3 * RATE))),
      m: q3(sm((b - B.fehler1) / (B.heil - B.fehler1)))
    };
  };
  const PLUG_HALT = N ? "update" : "titel";
  const MS = bildschirm(K, { name: "plugins", W: SCHIRM.W, H: SCHIRM.H, w: DX, h: DY, layout: z => listeLayout(z), zustand: listeZ,
    // erst, wenn der Bildschirm steht (Ende des Aufbaus), sonst läge das HTML auf der noch liegenden Fläche
    sicht: () => amHalt(PLUG_HALT) * sm((curB - B.bau1 + .004) / .006),
    aufsetzen: pr => { pr.on = SCR_ON; pr.fade = kb(.04); K.onPanel(scr, pr, U(0), CH + DY / 2, -1, null, .02); } });

  // ---------- Halt „uhr“: Tischuhr (Faltschachtel) rechts neben dem Bildschirm, Zeiger rasen ----------
  F.part("uhr", kb(.07), kb(.08));
  const CX0 = 2.6, CZ0 = .3, { W: TW, D: TD, H: TH } = CLK;
  const ck = K.box(R, CX0, CX0 + TW, CZ0, CZ0 - TD, TH, kb(.24), kb(.1), { col: CASE, fcol: FRONTC });
  K.onPanel(ck.fr, K.decal(Math.round(TW * 600), Math.round(TH * 600), clockFront, TW, TH, kb(.31), kb(.04)), TW / 2, TH / 2, -1);
  // Satz der Uhr (inhalt/betreuung.js, uhr) unter dem Zifferblatt, Typosystem, am Halt scharf
  const UE = .125, UO = TXT();
  const T1 = K.print(umbruch(TEXTE.uhr, UE, TW - .34, UO), UE, B.uhrSatz, UO);
  K.onPanel(ck.fr, T1, TW / 2, .64, -1);
  rt(T1, { halte: ["uhr"] });
  const hands = new THREE.Group(); K.add(hands);
  F.attach(ck.fr, hands, ck.fr.uv(TW / 2, CLK.cv), [0, 1], -1, .006);
  const hm = () => new THREE.MeshBasicMaterial({ color: "#303033", transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const hand = (w, l, tail, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l + tail).translate(0, (l - tail) / 2, z), hm()); m.renderOrder = 5; hands.add(m); return m; };
  const hH = hand(.05, .27, .06, 0), hMin = hand(.03, .42, .07, .0005);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(.04, 24).translate(0, 0, .001), hm()); cap.renderOrder = 5; hands.add(cap);
  // Schliere: rast der Minutenzeiger (mehr als rund 20° je Bild), zeigt eine zarte Scheibe seinen Weg statt springender Einzelbilder
  const fan = new THREE.Mesh(new THREE.CircleGeometry(.42, 48).translate(0, 0, .0003), hm()); fan.renderOrder = 5; hands.add(fan);
  // Zeit: ruhiger Grundlauf über die ganze Szene; im Ereignis von Halt „uhr“ rasen die Zeiger, solange der Satz einblendet (24 Runden des Minutenzeigers = ein Tag,
  // der Stundenzeiger läuft zweimal herum), Anlauf und Auslauf weich
  const G0 = B.uhrSatz, G1 = B.rasen1, TURNS = 24;
  const sm5 = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * v * (v * (v * 6 - 15) + 10);
  const sm5d = v => v <= 0 || v >= 1 ? 0 : 30 * v * v * (v - 1) * (v - 1);
  const minutes = b => .35 * b + TURNS * sm5((b - G0) / (G1 - G0));
  const H_ON = kb(.33), H_D = kb(.03);
  K.anim(b => {
    const o = sm((b - H_ON) / H_D), m = minutes(b);
    // Drehung je Bild bei laufender Uhr der Haltepunkte (1 s Ereignis je s): Runden je b mal b je Bild
    const perFrame = TURNS * sm5d((b - G0) / (G1 - G0)) / (G1 - G0) * (B.uhr - B.update) / (SEK.uhr * 60), f = cl01((perFrame - .05) / .12);
    for (const h of [hH, cap]) { h.material.opacity = o; h.visible = o > .001; }
    hMin.material.opacity = o * (1 - .75 * f); hMin.visible = hMin.material.opacity > .001;
    fan.material.opacity = o * .14 * f; fan.visible = fan.material.opacity > .001;
    hMin.rotation.z = -m * 2 * PI;
    hH.rotation.z = -(10 + m) / 12 * 2 * PI; // Beginn 10 Uhr
  });

  // ---------- Halt „kalender“: Aufstellkalender (Zelt), Blätter schlagen Monat für Monat über den Rücken um ----------
  F.part("kalender", kb(.1), kb(.08));
  const KX0 = 6.4, CW = 2.2, KZ = 1.7, L = 2.3, AL = 68 * PI / 180, ko = { over: .03 };
  const cf = K.panel(R, [KX0, KZ], [KX0 + CW, KZ], [0, -1], kb(.28), kb(.07), AL, ko);
  K.rect(cf, 0, 0, CW, L, CALC, .5);
  const cb = K.panel(cf, cf.uv(0, L), cf.uv(CW, L), [0, -1], kb(.28), kb(.07), -2 * AL, ko);
  K.rect(cb, 0, 0, CW, L, CALC, .5);
  const KE = .14, KO = TXT();
  const T2 = K.print(umbruch(TEXTE.kalender, KE, CW - .34, KO), KE, B.kalSatz, KO);
  K.onPanel(cf, T2, CW / 2, .5, 1, [0, -1]);
  rt(T2, { halte: ["kalender"] });
  F.part("blaetter", kb(.36), .004);
  const MON = TEXTE.monate, NP = MON.length, PU0 = .1, PWc = CW - .2, PL = 1.3, PA = PI + 2 * AL - .06, PFD0 = 1.4, PFS = (B.blatt1 - B.blatt0) / (NP - 2 + PFD0), PFD = PFS * PFD0;   // fünf Blätter schlagen um (Jan bis Mai), Jun bleibt oben
  // Kalenderblatt (Hochformat PWc × PL, Ursprung oben links): Kopf mit zwei Ringen, Monatsname, Raster der Monatstage (Wochentag des Ersten und Länge des Monats aus Date, 2026), Sonntage in Rot
  const GRID = { x0: .17, x1: PWc - .17, yH: .565, y1: .64, dy: .1 };
  const pageBase = k => (x, W, H) => {
    const s = W / PWc, fam = '"Inter", system-ui, sans-serif';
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

  // ---------- Halt „beleg“: vier Schildchen (Zeltaufsteller wie der Kalender), Eyebrow „laufend betreut“ dahinter, Satz davor ----------
  // Die Schildchen stehen mit dem Aufbau (keine liegenden Teile im Bild der früheren Halte); die Belege drucken sich erst am Halt „beleg“ darauf, eines nach dem anderen.
  // Breitbild: eigener ruhiger Ort vorn rechts (Erik, 10.11.2026): vier Schildchen in einer Reihe bei z 5,5 (x 7,1 bis 11,6; links läuft der Weg bei x 6,85 am Kalender vorbei, rechts bei
  // x 12,15 zum Ausgang, Tür 9,3), so weit vorn, dass Kalender und Uhr aus dem Rahmen des Halts fallen; darüber die Kennzeile, darunter der Satz;
  // hochkant: vier breite Schildchen hintereinander (von oben gesehen untereinander) in einer Spalte um x 8,15 (Weg links bei 6,85, Ausgang rechts bei 9,4), Beschriftung dort 0,18
  F.part("schildchen", kb(.12), kb(.06));
  const CWK = N ? 1.7 : 1.1, CLK2 = N ? 1.28 : .85, CAK = 68 * PI / 180, GAP = .07;
  const KX = N ? 8.15 - CWK / 2 : 7.1, TIEF = 2 * CLK2 * Math.cos(CAK);
  const KPOS = N ? [0, 1, 2, 3].map(k => [KX, 2.8 + k * (TIEF + .14)]) : [0, 1, 2, 3].map(k => [KX + k * (CWK + GAP), 5.5]);
  const IW = CWK - .14, IH = IW / 2.5, BPX = 900;
  // Bild auf dem Schildchen: Bildschirmfoto der Live-Seite (Ausschnitt 2,5 : 1), feine Haarlinie; ohne Bild eine neutrale Fläche
  const bildDraw = key => (x, W, H) => {
    const im = key && BMP[key];
    if (im) { x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, W, H); } else { x.fillStyle = "#e4e7ec"; x.fillRect(0, 0, W, H); }
    x.strokeStyle = "rgba(48,48,51,.3)"; x.lineWidth = Math.max(1, H * .004); x.strokeRect(.5, .5, W - 1, H - 1);
  };
  const LE = N ? .18 : .1, LO = TXT({ wt: 500, col: "#1A1A18", lh: 1.3 });
  const karten = TEXTE.beleg.schildchen.map((s, k) => {
    const [x0, zf] = KPOS[k], t0 = kb(.3) + k * kb(.006), on = B.karten0 + k * SEK.karte * RATE;
    const f = K.panel(R, [x0, zf], [x0 + CWK, zf], [0, -1], t0, kb(.05), CAK, ko);
    K.rect(f, 0, 0, CWK, CLK2, CARD, .5);
    const bk = K.panel(f, f.uv(0, CLK2), f.uv(CWK, CLK2), [0, -1], t0, kb(.05), -2 * CAK, ko);
    K.rect(bk, 0, 0, CWK, CLK2, CARD, .5);
    const zeilen = umbruch(s.text, LE, CWK - .16, LO);
    const pr = K.print(zeilen, LE, on, LO);
    let bild = null;
    if (s.bild) {
      bild = K.decal(Math.round(IW * BPX), Math.round(IH * BPX), bildDraw(s.bild), IW, IH, on, .03);
      K.onPanel(f, bild, CWK / 2, CLK2 - .07 - IH / 2, 1, [0, -1]);
      K.onPanel(f, pr, CWK / 2, (CLK2 - .14 - IH) / 2 + .01, 1, [0, -1]);
    } else K.onPanel(f, pr, CWK / 2, CLK2 / 2, 1, [0, -1]);
    rt(pr, { halte: ["beleg"] });
    return { f, bk, pr, bild };
  });
  const KXM = N ? KX + CWK / 2 : KX + (4 * CWK + 3 * GAP) / 2;
  const zHinten = Math.min(...KPOS.map(p => p[1])) - TIEF, zVorn = Math.max(...KPOS.map(p => p[1]));
  // Eyebrow „laufend betreut“, Typosystem: Mono-Versalien mit rotem Punkt, als Zeile VOR den Schildchen (zwischen Schildchen und Satz): hinter den Schildchen läge sie im Bild
  // teils hinter den Zelten, und das scharfe HTML am Halt kann nicht verdeckt werden (es stünde über den Bildern); hochkant wäre sie am fernen Ende zudem zu klein (7,7 px bei 0,15)
  const EO = typo("eyebrow", { align: "center", fade: .03 }), EE = N ? .22 : .17;
  const ANG_B = (N ? 32 : 35) * GRAD;                            // Kamera beleg: el 58 hochkant, 55 Breitbild
  const UEB = stehend(typoZeilen("eyebrow", [TEXTE.beleg.ueberschrift]), EE, KXM, zVorn + .3, 0, B.karten0, 0, .02, EO, ["beleg"], ANG_B)[0];
  // Satz vor den Schildchen, hinter der Laufbahn des Punktes; Zeilen stehen auf
  const ZL = zVorn + .3 + (N ? .4 : .9);                         // Laufbahn des Punktes zwischen Eyebrow und Satz (Weg, Teil 4), Breitbild mit Abstand zur Kennzeile
  const SE = N ? .18 : .2, SO = TXT();
  const SZL = umbruch(TEXTE.beleg.satz, SE, N ? 2.9 : 4.6, SO), S_DT = (B.beleg - B.belegSatz) / (SZL.length + 1);
  const SATZ = stehend(SZL, SE, KXM, ZL + .45, N ? .4 : .45, B.belegSatz, S_DT, S_DT * 1.5, SO, ["beleg"], ANG_B);

  // ---------- Konstruktionsphase wie in der Eröffnung: Raster auf dem Bogen, Gerüst der festen Teile im Raum ----------
  F.geruest({ tags: ["monitor", "uhr", "kalender", "schildchen"], t0: kb(.1), t1: kb(.24), du: kb(.03), a: .5 });
  F.spur({ tags: ["monitor", "uhr", "kalender", "schildchen"], quiet: [ck.fr, cf, ...karten.map(k => k.f)], filter: nd => nd !== scr, a: .3 });

  // ---------- Tron-Weg des Punktes (Wegpunkte, je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse) ----------
  // c0: Abstand der Mittellinie vom Bogen (der Schlauch .03 liegt auf). Alle Strecken vorn auf der Kameraseite (Drehbuch Abschnitt 4):
  // 1. Eingang vorn links (Übernahme vom Fluss), am linken Bogenrand nach hinten; Halt „titel“ (Breitbild und hochkant) neben der Überschrift (Marke vortitel).
  // 2. Treppe (Zierfigur) nach rechts hinten vor den Bildschirm, Stecker vorn in den Fuß (z -0,8), im Fuß nach hinten, rechts seitlich hinaus (hochkant: Halt „update“).
  // 3. Rechts am Fuß vorbei nach vorn, vor der Uhr nach rechts, Stecker unten in die Front der Uhr (Halt „uhr“), im Gehäuse nach hinten, rechts hinaus.
  // 4. Zacke am Boden (Zierfigur), links vor dem Kalender in seinen Fuß (Halt „kalender“), im Kalender ein kurzes U, vorn wieder hinaus (links an den Schildchen vorbei) und nach vorn
  //    vor die Schildchen, zwischen Schildchen und Satz nach rechts bis zur Mitte (Halt „beleg“).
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
    dbg: { heads, LS, scr, MS, ck, cf, cb, pages, hands, T1, T2, minutes, karten, UEB, SATZ, WEG },
    keys: [{ w: 0, b: 0 }, { w: 1, b: B.beleg }]
  };
}
