// Szene „betreuung“ (Szene 6, Betreuung und Absicherung), Raumfassung der zweiten Runde (12.11.2026; Auftrag _pruefung/plan-2026-11-12/AUFTRAG-BESTAND-RAUM.md).
// Grundlage ist die alte Szene betreuung.js (Stand 10.11.2026): alle Modelle, ihre Lage je Format, ihre Ereignisse, die Halte und der Weg des Punktes stammen von dort, der Modellcode ist
// übernommen. Neu ist nur, wie die Schrift steht: kein Text mehr auf einem Träger, die Schrift steht frei im Raum in der Typografie des Musters (neuewebsite-raum.js): Inter variabel als
// „Inter Plakat“, hauchdünn gegen sehr fett, Tinte #303033, Rot nur die Linie des Punktes. betreuung.js bleibt unverändert; Schalter: raum-schalter.js (#betreuung=alt bzw. window.RAUM_SZENEN).
//
// Ablauf je Halt (Halte und Bauzustände wie betreuung.js; Rezept werkzeug/haltepunkte/betreuung-raum.mjs):
//   eingang   Durchflug. In der Fahrt zum Halt titel bauen sich Bogen, Raster, Gerüst, Bildschirm, Uhr, Kalender und Schildchen auf (ALT), danach stehen „Betreuung“ (sehr fett) und
//             „und Absicherung“ (hauchdünn) aus dem Bogen auf (ALT: die Lettern der Überschrift; NEU: links im Bild, groß, in Inter Plakat; die rote Linie des Punktes läuft an ihrer
//             Bodenlinie entlang und unterstreicht sie, der Punkt steht an ihrem Ende).
//   titel     ALT: der Leistungssatz steht Zeile für Zeile auf, dann der Bildschirm: Schild „Update verfügbar“, Balken, Fehlerbild, „Wiederhergestellt“ (bildschirm.js, unverändert).
//             NEU: der Satz steht in drei Teilsätzen unter der Überschrift, jeder eine Stufe nach rechts gerückt und eine Stufe fetter (200, 450, 800): vorher, nachher, wenn es hakt.
//   update    nur hochkant, ALT: der Bildschirm im eigenen Halt.
//   uhr       ALT: der Punkt steckt in die Uhr, die Zeiger rasen einen Tag durch. NEU: der Satz steht frei über der Uhr, linksbündig mit ihr; „noch am selben Tag.“ sehr fett in der Breite
//             der Uhr, sie erscheint mit dem Rasen der Zeiger; der Schlusssatz, wenn die Zeiger stehen. Der Satz stand auf der unteren Front der Uhr: das Gehäuse ist nur noch 1,6 hoch.
//   kalender  ALT: der Punkt steckt in den Kalender, fünf Monatsblätter schlagen um, jedes mit Haken. NEU: der Satz steht frei über dem First, linksbündig mit der vorderen Kante;
//             „bei mir im Kalender.“ sehr fett in der Breite des Kalenders, sie erscheint mit dem Blättern. Der Satz stand auf dem Fuß: das Zelt ist nur noch 1,65 lang.
//   beleg     ALT: drei Schildchen, die Bildschirmfotos der betreuten Seiten drucken sich eines nach dem anderen darauf, der Punkt läuft davor entlang. NEU: „laufend betreut“ sehr fett über
//             dem zweiten und dritten Schildchen (links neben dem ersten läuft die Linie), der Satz dünn rechts daneben auf derselben Grundlinie; unter jedem Foto seine Beschriftung (Name fett, „seit …“ dünn), sie erscheint mit dem Foto; das vierte
//             Schildchen („und viele mehr“, trug nur Text) entfällt, die Zeile steht hauchdünn an seinem Platz. Die Schildchen sind nur noch so hoch wie ihr Foto.
//   ausgang   Durchflug: rechts über die Bogenkante zum Ausgang der Insel.
// Freie Schrift: Flächen senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt). Halt titel: stehende Lettern (K.word mit ang); Halte uhr, kalender, beleg: freie
// Flächen (K.print) auf einer gedachten Tafel je Halt, Lage in Bildpunkten des Bezugsfensters gerechnet (betreuung-raum-masse.js): Modell und Schrift teilen ein Raster. Jede Schrift blendet
// in der Fahrt zum nächsten Halt aus (nach), nichts schneidet in das Bild des Nachbarn. Am Halt liegt über jedem Druck HTML (raumtext, opsz 32). Texte wörtlich aus inhalt/betreuung.js,
// beim Bau geprüft (warn). Stellgrößen, Maße, Zeitfenster, Tron-Wegpunkte, Insel: betreuung-raum-masse.js. Gestaltet ist das Breitbild; hochkant behält die Struktur je Format und zeigt
// alle Texte, mehr nicht.
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { raumtext } from "./raumtext.js";
import { TEXTE } from "./inhalt/betreuung.js";
import { SCHIRM, listeLayout } from "./betreuung-schirm.js";
import { B, RATE, SEK } from "./betreuung-zeit.js";
import { masse, weg as wegPunkte, BAU, ZEIT, WORTLAUT, SCHIRM_MASS, labelZeilen } from "./betreuung-raum-masse.js";

// Inter (variabel) aus fonts/ der Seite als „Inter Plakat“ (wie das Muster; der Bau der Drucke und das Messen brauchen die geladene Schrift: Wartepunkt auf oberster Ebene)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[betreuung-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Schrift steht in der Ersatzschrift:", e); }

// Bildschirmfotos der Belege (ImageBitmap), eingebettet (betreuung.js). Fehlt ein Bild, bleibt eine neutrale Fläche, kein fremder Inhalt.
const BMP = {};
try {
  const { BILDER } = await import("./bilder/betreuung-bilder.js");
  await Promise.all(Object.entries(BILDER).map(async ([k, b64]) => {
    const bin = atob(b64), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    BMP[k] = await createImageBitmap(new Blob([buf], { type: "image/jpeg" }));
  }));
} catch (e) { console.warn("[betreuung-raum] Bilder der Belege fehlen (bilder/betreuung-bilder.js), neutrale Flächen", e && e.message); }

const ink = a => `rgba(48,48,51,${a})`;
const RED = "#d40235";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
// Aufbau: die Fenster des Bestands (b 0 bis .38) auf den Aufbau in der Fahrt zum Halt „titel“ gestaucht (b 0 bis B.bau1; betreuung.js)
const KB = B.bau1 / .38, kb = v => +(v * KB).toFixed(4);

// ---------- Uhr: Front als Druck (Rahmen, Zifferblatt mit zwölf Strichen, keine Ziffern; betreuung.js, Maße CLK aus der Masse-Datei) ----------
const clockFront = CLK => (x, W, H) => {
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
};

export default function* (K) {
  const { F, R, COL, Q, PI, sm, THREE, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), G = M.G;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const FACE = c3("#f3f6fb"), METAL = c3("#d4d7dc"), CASE = c3("#e6e9ee"), FRONTC = c3("#e0e3e8"), CALC = c3("#e0e3e8"), PAGE = c3("#f6f8fe"), CARD = c3("#eef0f4");
  const warn = s => console.warn("[betreuung-raum] " + s);
  // Bauzustand des letzten gezeichneten Bildes (für die Bildschirme, die nach den Animationen gelesen werden)
  let curB = 0; K.anim(b => { curB = b; });
  // Haltepunkt nach Name und Fortschritt aus Szenenweg und Haltepunkten (K.szT, K.hz): rückwärts spult rückwärts (betreuung.js)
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
  // NEU: Anteil, zu dem die Schrift des Halts `name` vergangen ist: 0 bis zum Ende seiner Ruhe, wächst in den ersten 30 % der Fahrt zum nächsten Halt auf 1 (ohne Haltepunkte, beim Bau: 0)
  const nach = name => {
    const S = K.hz ? K.hz.stops : null; if (!S) return 0;
    const j = S.findIndex(q => q.name === name), q = S[j], nx = S[j + 1]; if (j < 0 || !nx) return 0;
    const t = K.szT || 0; if (t <= q.ru) return 0;
    return teil((t - q.ru) / Math.max(1e-6, nx.an - q.ru), ZEIT.AUS[0], ZEIT.AUS[1]);
  };
  // Deckkraft eines Drucks: blendet im Bauzustand b ein (on, fade) und vergeht nach seinem Halt
  const sicht = (pr, name, on, fade) => { pr.sched = b => sm((b - on) / fade) * (1 - nach(name)); return pr; };

  // ---------- Freie Schrift: Werkzeug (wie das Muster und shops-raum.js) ----------
  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau); opsz 32 am HTML festhalten
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });
  // Achsen einer Fläche senkrecht zur Blickachse einer frontalen Kamera mit der Höhe el (rad): X nach rechts, Y nach oben auf der geneigten Fläche
  const achsen = el => ({ X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, Math.cos(el), -Math.sin(el)) });
  // Druck so stellen, dass der linke Punkt der (letzten) Grundlinie bei B liegt
  const richten = (pr, Bp, X, Y, e) => {
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.copy(Bp).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };
  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: 0, col: INK, lh: t.lh || 1.2, ...(t.hi > 1 ? { hi: t.hi } : {}) });
  // Schrifthöhe: fette Zeilen füllen die gerechnete Breite mit der geladenen Schrift (höchstens 10 % über der gerechneten Höhe); alle anderen stehen in der gerechneten Größe
  const hoehe = t => { if (!t.fett) return t.e; const tw = K.measure(t.zeilen, schrift(t)).tw, e = Math.min(t.W / tw, t.e * 1.1); if (e < t.e * .9) warn(`${t.id}: Schrift ${(e / t.e * 100).toFixed(0)} % der gerechneten Höhe (${fmt}); EM in betreuung-raum-masse.js stimmt nicht mit der geladenen Schrift überein`); return e; };
  const breite = (pr, t, e) => { if (pr.t.tw * e > t.W * 1.04 + 1e-3) warn(`${t.id}: ${(pr.t.tw * e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); EM in betreuung-raum-masse.js stimmt nicht mit der geladenen Schrift überein`); };
  // freie Fläche auf der Tafel des Halts nm: Zeile t der Masse-Datei, Zeitfenster [on, fade]
  const frei = (t, nm, AX, z) => {
    const e = hoehe(t), pr = richten(K.print(t.zeilen, e, z[0], { ...schrift(t), fade: z[1], grp: "br-" + nm }), new THREE.Vector3(...t.B), AX.X, AX.Y, e);
    sicht(pr, nm, z[0], z[1]); breite(pr, t, e); rt(pr, { halte: [nm], opsz: true }); t.pr = pr; return pr;
  };

  // Wortlaut: die gesetzten Zeilen ergeben zusammen wörtlich die Texte aus inhalt/betreuung.js
  for (const [k, w] of Object.entries(WORTLAUT)) if (w[fmt].join(" ") !== w.soll) warn(`Wortlaut ${k} weicht ab: „${w[fmt].join(" ")}“ statt „${w.soll}“`);
  for (const s of TEXTE.beleg.schildchen) if (labelZeilen(s.text).map(q => q.z).join(" ") !== s.text) warn(`Wortlaut Beschriftung weicht ab: „${s.text}“`);
  if (SCHIRM.DX !== SCHIRM_MASS.DX || SCHIRM.DY !== SCHIRM_MASS.DY) warn(`Bildschirm ${SCHIRM.DX} × ${SCHIRM.DY} (betreuung-schirm.js); betreuung-raum-masse.js rechnet mit ${SCHIRM_MASS.DX} × ${SCHIRM_MASS.DY}`);

  // ---------- Lage der Modelle (betreuung-raum-masse.js lage(): die Zahlen aus betreuung.js) ----------
  const DX = SCHIRM.DX, DY = SCHIRM.DY;
  const { RAND, MX, FW, ZFB, NH, NW, CH, SW, SL, TILT, CLK, CX0, CZ0, KX0, CW, KZ, L, AL, PL, PU0, PWc, CWK, CAK, IW, IH, CLK2, KPOS } = G;

  // ---------- Bogen ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1);
  yield "bogen";

  // ---------- Halt „titel“: Überschrift und Leistungssatz als Lettern, die aus dem Bogen aufstehen (ALT: K.word; NEU: Lage, Größe und Schnitt aus M.halte.titel) ----------
  // Jede Zeile hängt an der Bodenlinie ihrer Tafel (zb) und steht um 90° − el auf: senkrecht zur Blickachse des Halts. Kopf in der Fahrt (Rezept: aufbau), die Sätze im Ereignis.
  F.part("titel", 0, .004);
  const HT = M.halte.titel, ZT = ZEIT.titel, druckeT = [];
  for (const t of HT.teile) {
    const kopf = t.tafel === "kopf", t0 = kopf ? ZT.kopf.t0 + t.stufe * ZT.kopf.stufe : ZT.satz.t0 + t.satz * ZT.satz.dt, d = kopf ? ZT.kopf.d : ZT.satz.dt * 1.5;
    const pr = K.word(t.zeilen, t.e, t.B[0], t.zb, t0, d, { ...schrift(t), clock: "b", on: t0, fade: d * .5, over: .05, grp: "br-titel", ang: t.ang, base: t.base, noImprint: true });
    sicht(pr, "titel", t0, d * .5); breite(pr, t, t.e); rt(pr, { halte: ["titel"], opsz: true });
    t.pr = pr; druckeT.push(pr);
    yield "titel";
  }

  // ---------- Bildschirm: Fuß, Hals, Bildschirm (wie in der Eröffnung), steht direkt auf dem Bogen (betreuung.js, unverändert) ----------
  F.part("monitor", kb(.03), kb(.08));
  K.slab(R, MX - FW / 2, MX + FW / 2, ZFB + NH, ZFB, .04, kb(.04), kb(.2), { col: METAL, top: METAL, walls: "flrb" });
  const neck = K.panel(R, [MX - NW / 2, ZFB], [MX + NW / 2, ZFB], [0, 1], kb(.22), kb(.08), Q, { over: .04 });
  K.P(neck, [[0, 0], [NW, 0], [NW, NH], [0, NH]], METAL, [.5, .5, 0, .5]);
  const scr = K.panel(neck, neck.uv(0, NH), neck.uv(NW, NH), [0, 1], kb(.3), kb(.06), TILT, { own: R, over: .3 });
  const U = x => x + NW / 2, uL = U(-SW / 2), uR = U(SW / 2);
  F.poly(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]].map(q => scr.uv(q[0], q[1])), FACE, [.5, 0, .5, .5, .5, .5], 0, COL.INK, { nocut: 1 });
  // Rahmen (Druck): schmaler dunkler Rahmen (BZ) um die helle Anzeige; der Abstand vom Gehäuserand zum Rahmen ist oben, links und rechts gleich (RAND − BZ), unten das Kinn (CH).
  // Die Plugin-Liste liegt als Bildschirm „plugins“ darüber (betreuung-schirm.js); Gehäuse und Anzeige haben dieselbe Mitte (U(0)) und achsparallele Kanten auf einer Fläche.
  const PXU = 420, BZ = .04, SCR_ON = kb(.29);
  const rahmen = K.decal(Math.round(SW * PXU), Math.round(SL * PXU), (x, W, H) => {
    const ox = (SW - DX) / 2 * PXU, oy = (SL - CH - DY) * PXU, b = BZ * PXU;
    x.fillStyle = ink(.92); rr(x, ox - b, oy - b, DX * PXU + 2 * b, DY * PXU + 2 * b, b * .6); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(ox, oy, DX * PXU, DY * PXU);
  }, SW, SL, SCR_ON, kb(.04));
  K.onPanel(scr, rahmen, U(0), SL / 2, -1);
  if (Math.abs((SW - DX) / 2 - RAND) > 1e-9 || Math.abs(SL - CH - DY - RAND) > 1e-9) warn(`Bildschirm: Rand links/rechts ${(SW - DX) / 2}, oben ${SL - CH - DY}, gerechnet ${RAND}`);
  // Zustand des Bildschirms aus b: Schild springt auf (B.schild … schild1), Balken (schild1 … balken1), Fehlerbild kippt in .6 s ein (balken1 …), bleibt bis fehler1,
  // Wiederherstellung (fehler1 … heil): Fehlerbild weicht, Schild wird dunkel mit Haken
  const q3 = v => Math.round(v * 400) / 400;
  const listeZ = () => {
    const b = curB;
    return {
      p: q3(sm((b - B.schild) / (B.schild1 - B.schild + .2 * RATE))),       // Schild springt 0,7 s statt 0,5 s auf (Pacing 13.11.2026; die letzten 0,2 s laufen schon mit dem Balken)
      g: q3(sm((b - B.schild1) / (B.balken1 - B.schild1 - .006))),
      f: q3(sm((b - B.balken1) / (.6 * RATE))),       // Fehlerbild kippt in 0,6 s ein (vorher 0,3 s)
      m: q3(sm((b - B.fehler1) / (B.heil - B.fehler1)))
    };
  };
  const PLUG_HALT = N ? "update" : "titel";
  const MS = bildschirm(K, { name: "plugins", W: SCHIRM.W, H: SCHIRM.H, w: DX, h: DY, layout: z => listeLayout(z), zustand: listeZ,
    // erst, wenn der Bildschirm steht (Ende des Aufbaus), sonst läge das HTML auf der noch liegenden Fläche
    sicht: () => amHalt(PLUG_HALT) * sm((curB - B.bau1 + .004) / .006),
    // Textur der Anzeige (Rückfall und Überblendung): mindestens 2 Pixel je Entwurfs-px (1200 × 750), bei großen oder dichten Bildschirmen bis 3 (1800 × 1125, 8 MB)
    textur: Math.min(3, Math.max(2, Math.ceil(Math.max(320, window.innerWidth) * (window.devicePixelRatio || 1) * .8 / SCHIRM.W * 4) / 4)),
    aufsetzen: pr => { pr.on = SCR_ON; pr.fade = kb(.04); K.onPanel(scr, pr, U(0), CH + DY / 2, -1, null, .02); } });
  yield "monitor";

  // ---------- Halt „uhr“: Tischuhr (Faltschachtel) rechts neben dem Bildschirm, Zeiger rasen (betreuung.js; das Gehäuse ohne die Textfläche unter dem Zifferblatt) ----------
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
  // Schliere: rast der Minutenzeiger (mehr als rund 20° je Bild), zeigt eine zarte Scheibe seinen Weg statt springender Einzelbilder
  const fan = new THREE.Mesh(new THREE.CircleGeometry(.42, 48).translate(0, 0, .0003), hm()); fan.renderOrder = 5; hands.add(fan);
  // Zeit: ruhiger Grundlauf über die ganze Szene; im Ereignis von Halt „uhr“ rasen die Zeiger (24 Runden des Minutenzeigers = ein Tag, der Stundenzeiger läuft zweimal herum), Anlauf und Auslauf weich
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
  yield "uhr";

  // ---------- Halt „kalender“: Aufstellkalender (Zelt), Blätter schlagen Monat für Monat über den Rücken um (betreuung.js; das Zelt ohne die Textfläche am Fuß) ----------
  F.part("kalender", kb(.1), kb(.08));
  const ko = { over: .03 };
  const cf = K.panel(R, [KX0, KZ], [KX0 + CW, KZ], [0, -1], kb(.28), kb(.07), AL, ko);
  K.rect(cf, 0, 0, CW, L, CALC, .5);
  const cb = K.panel(cf, cf.uv(0, L), cf.uv(CW, L), [0, -1], kb(.28), kb(.07), -2 * AL, ko);
  K.rect(cb, 0, 0, CW, L, CALC, .5);
  yield "kalender";
  F.part("blaetter", kb(.36), .004);
  const MON = TEXTE.monate, NP = MON.length, PA = PI + 2 * AL - .06, PFD0 = 1.4, PFS = (B.blatt1 - B.blatt0) / (NP - 2 + PFD0), PFD = PFS * PFD0;   // fünf Blätter schlagen um (Jan bis Mai), Jun bleibt oben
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
    yield "blatt";
  }

  // ---------- Halt „beleg“: drei Schildchen (Zeltaufsteller wie der Kalender) mit den Bildschirmfotos der betreuten Seiten (betreuung.js) ----------
  // Die Schildchen stehen mit dem Aufbau; die Fotos drucken sich erst am Halt „beleg“ darauf, eines nach dem anderen. Ohne Beschriftung (sie steht frei darunter), darum nur so hoch wie
  // das Foto; das vierte Schildchen („und viele mehr“) trug nur Text und entfällt.
  F.part("schildchen", kb(.12), kb(.06));
  const BPX = 900, ZB = ZEIT.beleg;
  // Bild auf dem Schildchen: Bildschirmfoto der Live-Seite (Ausschnitt 2,5 : 1), feine Haarlinie; ohne Bild eine neutrale Fläche
  const bildDraw = key => (x, W, H) => {
    const im = key && BMP[key];
    if (im) { x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, W, H); } else { x.fillStyle = "#e4e7ec"; x.fillRect(0, 0, W, H); }
    x.strokeStyle = "rgba(48,48,51,.3)"; x.lineWidth = Math.max(1, H * .004); x.strokeRect(.5, .5, W - 1, H - 1);
  };
  const fotos = TEXTE.beleg.schildchen.filter(s => s.bild);
  if (fotos.length !== KPOS.length) warn(`${fotos.length} Belege mit Bild, gerechnet sind ${KPOS.length} Schildchen`);
  const karten = [];
  for (let k = 0; k < Math.min(fotos.length, KPOS.length); k++) {
    const [x0, zf] = KPOS[k], t0 = kb(.3) + k * kb(.006), on = ZB.karten0 + k * ZB.karte;
    const f = K.panel(R, [x0, zf], [x0 + CWK, zf], [0, -1], t0, kb(.05), CAK, ko);
    K.rect(f, 0, 0, CWK, CLK2, CARD, .5);
    const bk = K.panel(f, f.uv(0, CLK2), f.uv(CWK, CLK2), [0, -1], t0, kb(.05), -2 * CAK, ko);
    K.rect(bk, 0, 0, CWK, CLK2, CARD, .5);
    const bild = K.decal(Math.round(IW * BPX), Math.round(IH * BPX), bildDraw(fotos[k].bild), IW, IH, on, .03);
    K.onPanel(f, bild, CWK / 2, CLK2 - .07 - IH / 2, 1, [0, -1]);
    karten.push({ f, bk, bild });
    yield "schildchen";
  }

  // ---------- Konstruktionsphase wie in der Eröffnung: Raster auf dem Bogen, Gerüst der festen Teile im Raum (betreuung.js) ----------
  F.geruest({ tags: ["monitor", "uhr", "kalender", "schildchen"], t0: kb(.1), t1: kb(.24), du: kb(.03), a: .5 });
  // Bleistiftspur ohne den Bildschirm: Fuß, Hals und Gehäuse bleiben ruhig, keine Eckmarken und Doppelstriche an ihren Kanten (Erik, 12.11.2026)
  F.spur({ tags: ["uhr", "kalender", "schildchen"], quiet: [ck.fr, cf, ...karten.map(k => k.f)], filter: nd => nd !== scr, a: .3 });
  yield "geruest";

  // ---------- Halte uhr, kalender: der Satz als Stapel freier Flächen über dem Modell (NEU; Lage: M.halte, Zeitfenster: ZEIT) ----------
  const texte = { titel: druckeT };
  for (const nm of ["uhr", "kalender"]) {
    const H = M.halte[nm], AX = achsen(H.el * PI / 180);
    texte[nm] = [];
    for (const t of H.teile) { texte[nm].push(frei(t, nm, AX, ZEIT[nm][t.id])); yield "text"; }
  }
  // ---------- Halt beleg: Kopf, Satz, Beschriftungen und „und viele mehr“ frei im Raum (NEU) ----------
  {
    const H = M.halte.beleg, AX = achsen(H.el * PI / 180);
    texte.beleg = [frei(H.kopf, "beleg", AX, ZB.kopf)];
    yield "text";
    H.labels.forEach((zl, k) => { for (const t of zl) texte.beleg.push(frei(t, "beleg", AX, [ZB.karten0 + k * ZB.karte + ZB.label[0], ZB.label[1]])); });
    yield "text";
    texte.beleg.push(frei(H.mehr, "beleg", AX, ZB.mehr), frei(H.satz, "beleg", AX, ZB.satz));
    yield "text";
  }

  // ---------- Tron-Weg des Punktes (tron.js; Wegpunkte: betreuung-raum-masse.js weg): nur achsparallele Geraden und Viertelkreise ----------
  // Wie betreuung.js (Treppe vor den Bildschirm, Stecker in Fuß, Uhr und Kalender, vor den Schildchen entlang, rechts hinaus), nur der Anfang ist neu: vom Eingang der Insel auf die
  // Bodenlinie der Überschrift und auf ihr bis hinter „Betreuung“ (Halt titel, Marke vortitel)
  const weg = { start: "eingang", bHead: .95, tron: ({ out, inn }) => { const W = tronWeg(wegPunkte(fmt, out, inn, M), { r: .3 }); if (W.fehler && W.fehler.length) warn("Tron-Weg: " + JSON.stringify(W.fehler)); return W; } };

  // Bauzustände der Halte: Rezept und Szene müssen dieselben Zahlen tragen (die Zeitfenster der Modelle und der Schrift hängen daran)
  K.post(() => { if (K.__betreuungRaumGeprueft || !K.hz) return; K.__betreuungRaumGeprueft = true; for (const q of K.hz.stops) if (BAU[fmt][q.name] !== undefined && Math.abs(BAU[fmt][q.name] - q.b) > 1e-6) console.error(`[betreuung-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[fmt][q.name]}`); });
  if (typeof window !== "undefined") window.__betreuungRaum = { M, texte: Object.fromEntries(Object.entries(texte).map(([k, v]) => [k, v.map(pr => [pr.t.lines.join(" / "), +(pr.t.tw * pr.e).toFixed(3)])])) };

  return {
    fov: 32, fovN: 44, track: 600,
    // Raster auf dem Bogen: zieht mit dem Aufbau ein (Werte des Bestands auf den Aufbau gestaucht), verblasst mit dem Aufstehen der Lettern
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: kb(.004), wave: kb(.0025), d: kb(.04), out: kb(.4) },
    names: {}, stops: [],
    // Bauzustand kommt aus den Haltepunkten (Rezept); die Schlüssel tragen nur Anfang und Ende
    keys: [{ w: 0, b: 0 }, { w: 1, b: B.beleg }],
    weg,
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: B.beleg, heights: { ridge: M.top } },
    dbg: { M, texte, scr, rahmen, MS, ck, cf, cb, pages, hands, minutes, karten }
  };
}
