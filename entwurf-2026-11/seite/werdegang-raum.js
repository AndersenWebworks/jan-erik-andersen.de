// Raumfassung der Szene 7 „werdegang“ (zweite Runde, 12.11.2026): die alte Szene werdegang.js (Stand 10.11.2026) ist die Grundlage, nur die Schrift steht frei im Raum.
// Maße der Schrift und Kamerastellungen: werdegang-raum-masse.js; Treppe wie bisher werdegang-mass.js; Halte: werkzeug/haltepunkte/werdegang-raum.mjs (haltepunkte/werdegang-raum.js erzeugt).
//
// Ablauf je Halt (Breitbild; hochkant dieselbe Folge mit den drei Halten oben, felder, stack der alten Szene):
//   eingang   Durchflug. ALT: Raster, Bastellinien, Lettern „Werdegang“ liegen im Bogen. NEU: Lettern in Inter Plakat 900 statt Newsreader (Aufstehen, Abdruck und Uhr wie bisher).
//   stufe1…5  ALT: die Stufe hebt sich in der Fahrt (Teleskop, Setzstufe, Seitenwände, Gerüst, Bleistiftspur), der Punkt klettert die Setzstufe hinauf, am Halt steht das Zeichen auf der Trittstufe auf
//             (Pixelkachel mit Raster und Mauszeiger, Steuerkreuz, Laptop mit Website, Tangram, zwei Browserfenster) mit allen Drucken und Zeiten der alten Szene; das Zeichen legt sich wie bisher in
//             der Fahrt zum übernächsten Halt flach. NEU: kein Text auf der Setzstufe. Über der Trittstufe steht eine Tafel senkrecht zur Blickachse: links die Ordnungszahl „01“ … „05“ hauchdünn
//             (Inter 100, Versalhöhe 1,05 Einheiten, die Idee der ersten Runde), rechts daneben auf derselben Grundlinie der Stationsname sehr fett (Inter 800; Zeiträume dünn, Inter 300),
//             darunter der Satz des Halts (Inter 300, 16 px). Zahl und Name stehen in der Fahrt auf (ab der Hälfte), der Satz blendet im Ereignis ein; alles blendet in der ersten Hälfte der
//             nächsten Fahrt aus (nichts hängt am nächsten Halt angeschnitten im Bild). Die Kamera steht frontal wie bisher (el 16), aber höher: die Kante der Trittstufe liegt in der Bildmitte,
//             die Setzstufe ist die ruhige Fläche darunter, unten im Bild die vorige Trittstufe mit ihrem Zeichen (bei Stufe 1 die Lettern): der Weg bis hierher.
//   oben      ALT: der Punkt läuft auf die oberste Trittstufe, das Zeichen der Stufe 5 bleibt stehen. NEU: die Seite „Womit ich arbeite“ liegt nicht mehr flach auf der Trittfläche, sie steht als
//             Tafel über der obersten Stufe: Überschrift (Inter 800), darunter drei Spalten (Text; die fünf Felder mit Name fett und Satz; Leitzeile und Stack), Aufbau „Nach Aufgaben, Stack darunter“
//             als Spalten nebeneinander. Die Kamera steht darum frontal (el 16) statt senkrecht von oben (el 78); die Browserfenster legen sich nicht mehr flach (das galt der alten Kamera von oben).
//             Überschrift und Leitzeile stehen in der Fahrt auf, die Spalten blenden im Ereignis Zeile für Zeile ein; alles blendet in der Fahrt zum Ausgang aus.
//   ausgang   Durchflug. ALT: über die linke Kante die Seitenwand hinunter, am Boden zum Ausgang (Tron-Weg der alten Szene, werdegang-raum-masse.js wegPunkte).
// Schrift: Inter variabel aus fonts/ als „Inter Plakat“ (Wartepunkt auf oberster Ebene), Tinte #303033; am Halt HTML über jedem Druck (raumtext, opsz 32). Texte wörtlich aus inhalt/werdegang.js
// (TEXTE-ABNAHME-2026-11.md, Szene 7), beim Bau geprüft (warn). Umbruch nach gemessener Breite (K.measure). Aufbau als Generator: nach jeder Stufe, jedem Zeichen und jeder Tafel gibt der Aufbau ab.
import { tronWeg } from "./tron.js";
import { raumtext } from "./raumtext.js";
import { TITEL, STUFEN, OBEN, STACK_TRENNER } from "./inhalt/werdegang.js";
import { MASS, NS, zf as zfVon, zb as zbVon } from "./werdegang-mass.js";
import { masse, wegPunkte, wegFehler, BAU, SETZ, OBEN_SETZ, CAP, B0, S } from "./werdegang-raum-masse.js";

const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[werdegang-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Schrift steht in der Ersatzschrift:", e); }

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
// Tinte (#303033) mit Deckkraft a auf Papier (#f3f6fb) als feste Farbe (Tangram-Teile als eigene Flächen)
const mischTon = a => "#" + [[0x30, 0xf3], [0x30, 0xf6], [0x33, 0xfb]].map(([i, p]) => Math.round(p + (i - p) * a).toString(16).padStart(2, "0")).join("");

// ---------- Drucke der Zeichen (Canvas, oben = Oberkante des Teils; ALT, unverändert aus werdegang.js) ----------
const CURSOR = ["1000000000", "1100000000", "1110000000", "1111000000", "1111100000", "1111110000", "1111111000", "1111100000", "1101100000", "1000110000", "0000110000"];
function drawRaster(x, W, H) {
  const n = 12, c = W / n;
  x.strokeStyle = ink(.12); x.lineWidth = Math.max(1, W / 400);
  for (let i = 1; i < n; i++) { x.beginPath(); x.moveTo(i * c, 0); x.lineTo(i * c, H); x.stroke(); x.beginPath(); x.moveTo(0, i * c); x.lineTo(W, i * c); x.stroke(); }
}
function drawCursor(x, W, H) {
  const c = W / 12; x.fillStyle = ink(.82);
  CURSOR.forEach((row, r) => [...row].forEach((v, k) => { if (v === "1") x.fillRect((k + 3) * c + 1, (r + .5) * c + 1, c - 2, c - 2); }));
}
function drawPad(x, W, H) {
  const s = W / 1.25, Y = v => (.62 - v) * s;
  x.fillStyle = ink(.72);
  const cx = .3 * s, cy = Y(.42), a = .055 * s, b = .16 * s;
  x.fillRect(cx - b / 2, cy - a / 2, b, a); x.fillRect(cx - a / 2, cy - b / 2, a, b);
  x.strokeStyle = ink(.7); x.lineWidth = .016 * s;
  for (const [dx, dy] of [[0, -.07], [.07, 0], [0, .07], [-.07, 0]]) { x.beginPath(); x.arc(.95 * s + dx * s, Y(.42) + dy * s, .032 * s, 0, Math.PI * 2); x.stroke(); }
  x.fillStyle = ink(.4);
  rr(x, .5 * s, Y(.47), .09 * s, .03 * s, .015 * s); x.fill(); rr(x, .66 * s, Y(.47), .09 * s, .03 * s, .015 * s); x.fill();
}
function drawSite(x, X, Y, W, H) {
  x.fillStyle = "#ffffff"; x.fillRect(X, Y, W, H);
  const P = (u, v, w, h, a, r = 0) => { x.fillStyle = ink(a); rr(x, X + u * W, Y + v * H, w * W, h * H, r * Math.min(W, H)); x.fill(); };
  P(.06, .07, .16, .06, .8, .01); for (let i = 0; i < 3; i++) P(.6 + i * .12, .085, .08, .03, .35, .015);
  x.fillStyle = ink(.1); x.fillRect(X, Y + .19 * H, W, Math.max(1, .006 * H));
  P(.06, .28, .42, .07, .8, .01); P(.06, .38, .3, .07, .8, .01);
  for (let i = 0; i < 3; i++) P(.06, .52 + i * .06, [.4, .37, .26][i], .025, .3, .012);
  P(.06, .74, .14, .07, .65, .02);
  P(.56, .26, .38, .5, .08);
  x.strokeStyle = ink(.28); x.lineWidth = Math.max(1, .008 * W); x.beginPath();
  x.moveTo(X + .56 * W, Y + .76 * H); x.lineTo(X + .68 * W, Y + .5 * H); x.lineTo(X + .78 * W, Y + .64 * H); x.lineTo(X + .85 * W, Y + .56 * H); x.lineTo(X + .94 * W, Y + .76 * H); x.stroke();
}
function drawScreenAus(x, W, H) { const bz = .045 * W; x.fillStyle = ink(.86); rr(x, 0, 0, W, H, bz * .6); x.fill(); x.fillStyle = ink(.95); x.fillRect(bz, bz, W - 2 * bz, H - 2.4 * bz); }
function drawScreenEin(x, W, H) { const bz = .045 * W; drawSite(x, bz, bz, W - 2 * bz, H - 2.4 * bz); }
function drawKeys(x, W, H) {
  x.fillStyle = ink(.16);
  const cols = 12, kw = W * .82 / cols, x0 = W * .09;
  for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) { rr(x, x0 + c * kw + kw * .1, H * (.1 + r * .1), kw * .8, H * .075, kw * .12); x.fill(); }
  rr(x, x0 + kw * 3, H * .5, kw * 6, H * .075, kw * .12); x.fill();
  x.strokeStyle = ink(.22); x.lineWidth = Math.max(1, W * .004); rr(x, W * .36, H * .66, W * .28, H * .26, W * .015); x.stroke();
}
const TANGRAM = [
  [[[0, 0], [4, 0], [2, 2]], .34], [[[0, 0], [2, 2], [0, 4]], .22], [[[4, 0], [4, 2], [3, 1]], .5],
  [[[3, 1], [4, 2], [3, 3], [2, 2]], .14], [[[2, 2], [3, 3], [1, 3]], .42], [[[0, 4], [1, 3], [3, 3], [2, 4]], .28], [[[2, 4], [4, 2], [4, 4]], .1]
];
function drawWindow(x, W, H) {
  x.fillStyle = ink(.1); x.fillRect(0, 0, W, H * .16);
  x.fillStyle = ink(.45); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(W * (.06 + i * .055), H * .08, H * .025, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = "#ffffff"; rr(x, W * .28, H * .04, W * .56, H * .08, H * .04); x.fill();
  drawSite(x, 0, H * .16, W, H * .84);
  x.strokeStyle = ink(.35); x.lineWidth = Math.max(1, W * .006); x.strokeRect(0, 0, W, H);
}
const IMPRINT = { fill: "#edeff5", col: "#c9cbd1", line: 2.2 };
// Zeiträume im Stationsnamen (dünn gesetzt): „2017 bis 2023“, „seit 2018“, „2023 bis 2025“
const istZeitraum = s => /^(\d{4}|seit )/.test(s);

export default function* (K) {
  const { F, R, V, Q, PI, EPS, THREE, sm, clamp, narrow: N } = K;
  F.edgeOwn(true);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const TREAD = c3("#e3e6eb"), RISER = c3("#f6f8fe"), WANGE = c3("#d9dce1"), BLATT = c3("#eef1f6");
  const CARD = "#f3f6fb", GREY = "#d4d7dc";
  const m = N ? "n" : "d", M = masse(m), Z = SETZ[m], OS = OBEN_SETZ[m];

  // ---------- Maße (werdegang-mass.js; Szenenkoordinaten, vorn = +z) ----------
  const { W, H, Z1, HZ } = MASS[m];
  const X0 = -W / 2, X1 = W / 2, Zf = k => zfVon(m, k), ZB = zbVon(m);
  const { xt, XL } = M.spur;
  const p0 = k => B0 + (k - 1) * S;
  const warn = t => console.warn("[werdegang-raum] " + t);

  // ---------- Uhr der Ereignisse (ALT): 0 vor der Ankunft, 0 … 1 im Ereignis, 1 danach; fahrtOf: Fortschritt der Fahrt zu einem Halt ----------
  const evOf = name => {
    const hz = K.hz; if (!hz) return 0;
    const S0 = hz.stops.find(q => q.name === name); if (!S0) return 0;
    const t = K.szT; return t >= S0.ru ? 1 : t <= S0.an ? 0 : (t - S0.an) / Math.max(1e-6, S0.ru - S0.an);
  };
  const fahrtOf = name => {
    const hz = K.hz; if (!hz) return 0;
    const j = hz.stops.findIndex(q => q.name === name); if (j < 1) return 0;
    const a = hz.stops[j - 1].ru, b = hz.stops[j].an, t = K.szT; return t >= b ? 1 : t <= a ? 0 : (t - a) / Math.max(1e-6, b - a);
  };
  const win = (e, a, d) => clamp((e - a) / d, 0, 1), es = (e, a, d) => sm(win(e, a, d));

  // ---------- Freie Schrift: Werkzeug (wie das Muster neuewebsite-raum.js und die Szene shops) ----------
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });
  const schrift = (wt, o = {}) => ({ fam: PLAKAT_FAM, wt, track: 0, col: INK, lh: 1.3, ...o });
  const T_ZAHL = schrift(100, { hi: 3 }), T_NAME = schrift(800, { hi: 2 }), T_ZEIT = schrift(300, { hi: 2 }), T_SATZ = schrift(300, { lh: Z.satzLh }), T_KOPF = schrift(800, { hi: 2 });
  const T_TEXT = schrift(300, { lh: OS.lh }), T_FELD = schrift(700, { lh: OS.lh }), T_LEIT = schrift(500, { lh: OS.lh });
  // Fließtext auf höchstens maxEm je Zeile (Wortgrenzen; kein einzelnes Wort allein in der letzten Zeile)
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    if (lines.length > 1 && !lines[lines.length - 1].includes(" ")) { const prev = lines[lines.length - 2].split(" "); if (prev.length > 2) { const w = prev.pop(); lines[lines.length - 2] = prev.join(" "); lines[lines.length - 1] = w + " " + lines[lines.length - 1]; } }
    return lines;
  };
  // Einträge (Stack-Liste) umbrechen: nur zwischen Einträgen, der Trenner entfällt am Zeilenende; ein Eintrag, der allein zu breit ist, bricht an Wortgrenzen
  const umbruchListe = (items, maxEm, o, sep) => {
    const lines = []; let cur = "";
    const ab = () => { if (!cur) return; if (K.measure([cur], o).tw > maxEm) lines.push(...umbruch(cur, maxEm, o)); else lines.push(cur); cur = ""; };
    for (const it of items) { const t = cur ? cur + sep + it : it; if (cur && K.measure([t], o).tw > maxEm) { ab(); cur = it; } else cur = t; }
    ab(); return lines;
  };
  // Achsen einer Fläche senkrecht zur Blickachse der frontalen Haltekamera (el rad): X nach rechts, Y nach oben auf der geneigten Fläche
  const achsen = el => ({ X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, Math.cos(el), -Math.sin(el)) });
  // Druck so stellen, dass der linke Punkt der letzten Grundlinie bei B liegt
  const richten = (pr, B, X, Y, e) => {
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.copy(B).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };
  // Tafel eines Halts: Drucke in der Ebene E (werdegang-raum-masse.js ebene): setze(zeilen, e, o, x, sBase) mit sBase = Grundlinie der letzten Zeile (Einheiten über der Bildmitte)
  const tafel = hn => {
    const Hh = M.halt[hn], E = Hh.E, A = achsen(E.el * PI / 180), grp = "wr-" + hn, prs = [];
    const setze = (zeilen, e, o, x, sBase) => { const pr = richten(K.print(zeilen, e, 2, { ...o, grp }), new THREE.Vector3(...E.welt(x, sBase)), A.X, A.Y, e); prs.push(pr); return pr; };
    // Zeilen von oben: sCap Versalhöhe der ersten Zeile; liefert die Grundlinie der letzten Zeile, darunter beginnt der nächste Block
    const block = (zeilen, e, o, x, sCap) => { const pr = setze(zeilen, e, o, x, sCap - CAP * e - (zeilen.length - 1) * o.lh * e); return { pr, sEnde: sCap - CAP * e - (zeilen.length - 1) * o.lh * e }; };
    return { Hh, E, A, grp, prs, setze, block };
  };
  const breit = (pr, maxW, wo) => { const w = pr.t.tw * pr.e; if (w > maxW + 1e-3) warn(`${wo}: Zeile zu breit (${w.toFixed(2)} statt höchstens ${maxW.toFixed(2)}): „${pr.t.lines[pr.t.rows.indexOf(Math.max(...pr.t.rows))]}“`); };

  // ---------- Lettern „Werdegang“ (ALT: liegen im Bogen vor der ersten Stufe und stehen in der Fahrt zu 7.1 auf; NEU: Inter Plakat 900) ----------
  const HE = N ? .34 : .45, T_TITEL = schrift(900, { hi: 2 }), M_TITEL = K.measure([TITEL], T_TITEL), HW = M_TITEL.tw * HE;
  K.sheet(X0 - 3.4, Math.max(X1, HW / 2) + 2.2, ZB - 2.6, HZ + 2.4);
  F.part("titel", .02, .02);
  const head = K.word([TITEL], HE, -HW / 2, HZ, .05, .04, { ...T_TITEL, base: .215 * HE, clock: "b", imprint: { ...IMPRINT, closeB: .02 } });
  if (!N) head.sched = () => Math.max(1 - es(fahrtOf("stufe2"), 0, .35), es(fahrtOf("oben"), .15, .3));

  // ---------- Stufen (ALT: Teleskop, Platte hebt sich, Setzstufe und Seitenwände klappen aus der Lage unter der Platte hoch) ----------
  let par = R;
  const steps = [];
  for (let k = 1; k <= NS; k++) {
    const a = p0(k), z = Zf(k);
    F.part("stufe" + k, .005 + k * .006, .02);
    const riser = K.panel(par, [X0, z], [X1, z], [0, -1], a + .45 * S, .32 * S, Q, { nocut: 1, nofold: 1, over: .035, lv: par.lvl + 1 });
    K.rect(riser, 0, 0, W, H, RISER);
    const sw = { nocut: 1, nofold: 1, over: .035, lv: par.lvl + 1 };
    K.rect(K.panel(par, [X0, ZB], [X0, z], [1, 0], a + .47 * S, .3 * S, Q, sw), 0, 0, z - ZB, H, WANGE);
    K.rect(K.panel(par, [X1, z], [X1, ZB], [-1, 0], a + .47 * S, .3 * S, Q, sw), 0, 0, z - ZB, H, WANGE);
    const L = F.lift(par, H - 2 * EPS, a + .12 * S, .4 * S, { over: .03, lv: par.lvl + 2 });
    F.poly(L, [[X0, z], [X1, z], [X1, ZB], [X0, ZB]], k === NS ? BLATT : TREAD, .5, 0, undefined, { nocut: 1 });   // ohne Schnittlinie und Abdruck: die Umrisse der nächsten Stufen auf der Trittstufe liefen quer durch Zahl, Name und Satz
    steps.push({ k, a, z, riser, L });
    par = L;
  }
  // Gerüst der Stufe k: die Striche laufen von links nach rechts und beginnen wegen du .02 bis .0216 vor t0; t0 wie bisher (a + .004) ließ die Striche der nächsten Stufe schon im Halt
  // der Stufe k zeichnen (Bild stufe3: Linien von Stufe 4 quer durch Zahl und Name). Jetzt beginnt der erste Strich bei a + .004, der Halt (b = a) bleibt frei.
  steps.forEach(st => F.geruest({ tags: ["stufe" + st.k], t0: st.a + .004 + .0216, t1: st.a + .12 * S + .0216, du: .02, a: .5 }));
  F.spur({ tags: steps.map(st => "stufe" + st.k), quiet: steps.flatMap(st => [st.riser, st.L]), a: .3 });   // Setzstufe und Trittstufe tragen nur Eckmarken: die langen Bleistiftstriche entlang ihrer Kanten liefen quer durch Zahl, Name und Satz (Korrekturrunde)
  yield "treppe";

  // ---------- Tafeln der Stufen (NEU): Ordnungszahl, Stationsname, Satz frei über der Trittstufe ----------
  const naechster = k => k < NS ? "stufe" + (k + 1) : "oben";
  for (const st of steps) {
    const T = STUFEN[st.k - 1], name = "stufe" + st.k, tf = tafel(name), Hh = tf.Hh;
    // Ordnungszahl: Versalhöhe Z.zahlCap, Grundlinie sZahl, linke Kante XL
    const zahl = tf.setze([String(st.k).padStart(2, "0")], Hh.zahlE, T_ZAHL, Hh.xL, Hh.sZahl);
    // Stationsname: je Eintrag eine Zeile (Zeiträume dünn), Block so groß wie möglich, nicht höher als die Zahl, nicht breiter als die Spalte bis nameR
    const eintraege = T.stufe.split(STACK_TRENNER), bN = Hh.nameR - Hh.nameX;
    let eN = Math.min(Z.nameE, Z.zahlCap / (CAP + (eintraege.length - 1) * Z.nameLh));
    const zeilenVon = e => eintraege.map(s => umbruch(s, bN / e, istZeitraum(s) ? T_ZEIT : T_NAME));
    let zN = zeilenVon(eN), n = () => zN.reduce((q, z) => q + z.length, 0);
    while (n() > eintraege.length && (CAP + (n() - 1) * Z.nameLh) * eN > Z.zahlCap && eN > .12) { eN = +(eN - .01).toFixed(3); zN = zeilenVon(eN); }
    const nameZeilen = zN.flatMap((z, i) => z.map(s => ({ s, o: istZeitraum(eintraege[i]) ? T_ZEIT : T_NAME })));
    nameZeilen.forEach((q, i) => { const pr = tf.setze([q.s], eN, { ...q.o, lh: Z.nameLh }, Hh.nameX, Hh.sZahl + (nameZeilen.length - 1 - i) * Z.nameLh * eN); breit(pr, bN, `Stufe ${st.k}, Name`); });
    // Satz unter der Zahl
    const satz = tf.block(umbruch(T.satz, (Hh.satzR - Hh.xL) / Z.satzE, T_SATZ), Z.satzE, T_SATZ, Hh.xL, Hh.sSatz);
    breit(satz.pr, Hh.satzR - Hh.xL, `Stufe ${st.k}, Satz`);
    if (satz.sEnde < Hh.sUnten - 1e-3) warn(`Stufe ${st.k}: der Satz reicht bis s ${satz.sEnde.toFixed(2)}, Platz bis ${Hh.sUnten.toFixed(2)} (Kante der Trittstufe)`);
    // Wortlaut
    const istName = zN.map(z => z.join(" ")).join(STACK_TRENNER), istSatz = satz.pr.t.lines.join(" ");
    if (istName !== T.stufe) warn(`Wortlaut Stationsname ${st.k} weicht ab: „${istName}“ statt „${T.stufe}“`);
    if (istSatz !== T.satz) warn(`Wortlaut Satz ${st.k} weicht ab: „${istSatz}“ statt „${T.satz}“`);
    // Uhr: Zahl und Name stehen in der zweiten Hälfte der Fahrt auf (die Stufe ist dann oben), der Satz kommt im Ereignis; alles geht in der ersten Hälfte der nächsten Fahrt
    const weg = () => 1 - es(fahrtOf(naechster(st.k)), 0, .3);
    for (const pr of tf.prs) { pr.sched = pr === satz.pr ? () => es(evOf(name), .15, .5) * weg() : () => es(fahrtOf(name), .55, .35) * weg(); rt(pr, { halte: [name] }); }
    zahl.mesh.renderOrder = 2;                                           // die hauchdünne Zahl liegt unter dem Namen, falls sich beide berühren
    yield "tafel" + st.k;
  }

  // ---------- Zeichen auf den Trittstufen (ALT: eigene Papierteile, stehen im Ereignis ihres Halts auf) ----------
  const PX = 600;
  const edge = g => new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .38, depthWrite: false }));
  const polyGeo = pts0 => {
    const ar = pts0.reduce((a, q, i) => { const r = pts0[(i + 1) % pts0.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), pts = ar < 0 ? pts0.slice().reverse() : pts0, p = []; for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) p.push(q[0], q[1], 0);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
  };
  const flaeche = (pts, col) => { const g = polyGeo(pts), m = new THREE.Mesh(g, K.paperMaterial(col)); m.add(edge(g)); return m; };
  const rechteck = (w, h, col, u0 = -w / 2) => flaeche([[u0, 0], [u0 + w, 0], [u0 + w, h], [u0, h]], col);
  const halter = (L, x, zh, sc) => {
    const G = new THREE.Group(); K.add(G); F.attach(L, G, [x, zh], [0, -1], 1, .004);
    const Sg = new THREE.Group(); Sg.rotation.x = PI / 2; Sg.scale.setScalar(sc); G.add(Sg); G.visible = false;
    return { G, S: Sg };
  };
  const scharnier = (par, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); return g; };
  const druck = (par, draw, w, h, u, v, z = .006) => { const pr = K.decal(Math.round(w * PX), Math.round(h * PX), draw, w, h, 2, .02); par.add(pr.mesh); pr.mesh.position.set(u, v, z); return pr; };
  const auf = (g, e, a, d, ziel = -.08) => { g.rotation.x = -PI / 2 + (ziel + PI / 2) * es(e, a, d); };
  const EX = N ? 0 : X1 - 1.1, SC = N ? .85 : 1, zh = k => Zf(k) - .3;
  // Uhr eines Zeichens (ALT): steht im Ereignis seiner Stufe auf und legt sich in der Fahrt zum übernächsten Halt (Breitbild; hochkant zum nächsten) wieder flach
  const haltNach = k => (N ? k + 1 : k + 2) <= NS ? "stufe" + (N ? k + 1 : k + 2) : "oben";
  const evZ = (name, k) => evOf(name) * (k < NS ? 1 - es(fahrtOf(haltNach(k)), 0, .4) : 1);
  const zeichen = [
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC), hg = scharnier(h.S, 0, 0, 0);
      hg.add(rechteck(.8, .8, CARD));
      const r = druck(hg, drawRaster, .8, .8, 0, .4), c = druck(hg, drawCursor, .8, .8, 0, .4, .008);
      r.sched = () => es(evOf(name), .3, .3); c.sched = () => es(evOf(name), .5, .4);
      K.anim(() => { const e = evZ(name, k); h.G.visible = e > 0; auf(hg, e, 0, .4); });
    },
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC), hg = scharnier(h.S, 0, 0, 0), u = q => q.map(([a, b]) => [a - .625, b]);
      for (const sh of [[[.15, .62], [1.1, .62], [1.23, .45], [1.15, .22], [.89, .22], [.36, .22], [.1, .22], [.02, .45]], [[.1, .22], [.06, 0], [.24, 0], [.36, .22]], [[.89, .22], [1.01, 0], [1.19, 0], [1.15, .22]]]) hg.add(flaeche(u(sh), GREY));
      const p = druck(hg, drawPad, 1.25, .62, 0, .31);
      p.sched = () => es(evOf(name), .45, .4);
      K.anim(() => { const e = evZ(name, k); h.G.visible = e > 0; auf(hg, e, 0, .5); });
    },
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC), BD = .78;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, .06, BD), K.paperMaterial(GREY)); base.add(edge(base.geometry)); base.position.set(0, .03, -BD / 2); h.S.add(base);
      const keys = druck(h.S, drawKeys, 1.2, BD, 0, .0615, -BD / 2); keys.mesh.rotation.x = -PI / 2;
      const lid = scharnier(h.S, 0, .06, -BD);
      lid.add(rechteck(1.2, .76, GREY));
      const aus = druck(lid, drawScreenAus, 1.2, .76, 0, .38), ein = druck(lid, drawScreenEin, 1.2, .76, 0, .38, .008);
      keys.sched = () => es(evOf(name), .05, .2); aus.sched = () => es(evOf(name), .15, .15); ein.sched = () => es(evOf(name), .62, .3);
      K.anim(() => { const e = evZ(name, k); h.G.visible = e > 0; base.scale.y = Math.max(.02, es(e, 0, .15)); lid.rotation.x = PI / 2 - (PI / 2 + .3) * es(e, .1, .45); });
    },
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC), hg = scharnier(h.S, 0, 0, 0), s = .82 / 4;
      hg.add(rechteck(.82, .82, CARD));
      const teile = TANGRAM.map(([pts, a], i) => {
        const P = pts.map(([x, y]) => [(x - 2) * s, (4 - y) * s]), cx = P.reduce((q, p) => q + p[0], 0) / P.length, cy = P.reduce((q, p) => q + p[1], 0) / P.length;
        const m = flaeche(P.map(([x, y]) => [cx + (x - cx) * .93 - cx, cy + (y - cy) * .93 - cy]), mischTon(a + .08));
        const g = new THREE.Group(); g.add(m); hg.add(g);
        const ang = Math.atan2(cy - .41, cx) || i, r0 = .55 + .12 * (i % 3);
        return { g, cx, cy, sx: cx + Math.cos(ang) * r0, sy: cy + Math.sin(ang) * r0 * .6 + .1, rz: (i % 2 ? 1 : -1) * (.6 + .2 * i) };
      });
      K.anim(() => {
        const e = evZ(name, k); h.G.visible = e > 0; auf(hg, e, 0, .3);
        teile.forEach((T, i) => { const q = es(e, .25 + i * .06, .34); T.g.visible = q > 0; T.g.position.set(T.sx + (T.cx - T.sx) * q, T.sy + (T.cy - T.sy) * q, .004 + .12 * (1 - q)); T.g.rotation.z = T.rz * (1 - q); });
      });
    },
    // 7.5 Runden Group: zwei Browserfenster; das hintere steht auf, das vordere öffnet sich. NEU: sie bleiben am Halt oben stehen (die Kamera steht nicht mehr senkrecht darüber)
    (L, k, name) => {
      const h = halter(L, EX, zh(k), SC);
      const hint = scharnier(h.S, .25, 0, -.7), vorn = scharnier(h.S, -.25, 0, 0);
      hint.add(rechteck(.9, .72, CARD)); const dh = druck(hint, drawWindow, .9, .72, 0, .36);
      const fen = new THREE.Group(); fen.position.set(0, .3, 0); vorn.add(fen);
      const kar = rechteck(.9, .6, CARD, -.45); kar.position.y = -.3; fen.add(kar); const dv = druck(fen, drawWindow, .9, .6, 0, 0);
      dh.sched = () => es(evOf(name), .2, .3); dv.sched = () => es(evOf(name), .45, .3);
      K.anim(() => {
        const e = evOf(name); h.G.visible = e > 0; auf(hint, e, 0, .4);
        const o = es(e, .35, .45); vorn.rotation.x = -.08; fen.visible = o > 0; fen.scale.set(.15 + .85 * o, .15 + .85 * o, 1);
      });
    }
  ];
  steps.forEach(st => zeichen[st.k - 1](st.L, st.k, "stufe" + st.k));
  yield "zeichen";

  // ---------- „Womit ich arbeite“ als Tafel über der obersten Stufe (NEU; Aufbau „Nach Aufgaben, Stack darunter“: Text, Felder, Leitzeile mit Stack) ----------
  // Breitbild ein Halt mit Überschrift und drei Spalten; hochkant drei Halte (oben: Überschrift und Text; felder; stack) wie die alte Szene, je eine schmale Tafel.
  // Zeitplan: Kopfzeilen (Überschrift, Leitzeile) stehen in der Fahrt auf, die übrigen Zeilen im Ereignis des Halts gestaffelt; alles geht in der Fahrt zum Halt `nach`.
  const zeitplan = (tf, halt, nach, kopf) => {
    const weg = () => 1 - es(fahrtOf(nach), 0, .3), rest = tf.prs.filter(pr => !kopf.includes(pr));
    kopf.forEach(pr => { pr.sched = () => es(fahrtOf(halt), .6, .3) * weg(); });
    rest.forEach((pr, i) => { const a = .05 + i / Math.max(1, rest.length) * .7; pr.sched = () => es(evOf(halt), a, .22) * weg(); });
    for (const pr of tf.prs) rt(pr, { halte: [halt] });
  };
  const ab = (tf, s, wo) => { if (s < tf.Hh.sUnten - 1e-3) warn(`${wo}: die Spalte reicht bis s ${s.toFixed(2)}, Platz bis ${tf.Hh.sUnten.toFixed(2)}`); };
  const spalteText = (tf, x, sCap) => { const b = tf.block(umbruch(OBEN.text, tf.Hh.spW / OS.e, T_TEXT), OS.e, T_TEXT, x, sCap); breit(b.pr, tf.Hh.spW, "Text"); if (b.pr.t.lines.join(" ") !== OBEN.text) warn("Wortlaut Text (oben) weicht ab"); return b.sEnde; };
  const spalteFelder = (tf, x, sCap) => {
    let s = sCap;
    OBEN.felder.forEach((fd, i) => {
      const nm = tf.block([fd.name], OS.nameE, T_FELD, x, s), sa = tf.block(umbruch(fd.satz, tf.Hh.spW / OS.e, T_TEXT), OS.e, T_TEXT, x, nm.sEnde - (OS.lh - CAP) * OS.e - .02);
      breit(nm.pr, tf.Hh.spW, "Feld " + (i + 1)); breit(sa.pr, tf.Hh.spW, "Feld " + (i + 1));
      if (nm.pr.t.lines[0] !== fd.name || sa.pr.t.lines.join(" ") !== fd.satz) warn(`Wortlaut Feld ${i + 1} weicht ab`);
      s = sa.sEnde - (OS.lh - CAP) * OS.e - OS.feldAb;
    });
    return s + OS.feldAb;
  };
  const spalteStack = (tf, x, sCap) => {
    const le = tf.block([OBEN.leitzeile], OS.e, T_LEIT, x, sCap), li = tf.block(umbruchListe(OBEN.stack, tf.Hh.spW / OS.e, T_TEXT, STACK_TRENNER), OS.e, T_TEXT, x, le.sEnde - (OS.lh - CAP) * OS.e - .03);
    breit(le.pr, tf.Hh.spW, "Leitzeile"); breit(li.pr, tf.Hh.spW, "Stack");
    // Wortlaut: die Wörter in ihrer Folge (der Trenner entfällt am Zeilenende, ein breiter Eintrag darf an Wortgrenzen brechen)
    if (li.pr.t.lines.join(" ").split(STACK_TRENNER).join(" ") !== OBEN.stack.join(" ") || le.pr.t.lines[0] !== OBEN.leitzeile) warn("Wortlaut Leitzeile oder Stack weicht ab");
    return { le: le.pr, sEnde: li.sEnde };
  };
  const kopfzeile = (tf, x, sTop) => { const b = tf.block([OBEN.titel], OS.kopfE, T_KOPF, x, sTop); if (b.pr.t.lines[0] !== OBEN.titel) warn("Wortlaut Überschrift (oben) weicht ab"); return b; };
  if (!N) {
    const tf = tafel("oben"), Hh = tf.Hh, kopf = kopfzeile(tf, Hh.x0, Hh.sTop), sS = kopf.sEnde - OS.kopfAb, xs = i => Hh.x0 + i * (Hh.spW + OS.gut);
    ab(tf, spalteText(tf, xs(0), sS), "Text");
    ab(tf, spalteFelder(tf, xs(1), sS), "Felder");
    const st = spalteStack(tf, xs(2), sS); ab(tf, st.sEnde, "Stack");
    zeitplan(tf, "oben", "ausgang", [kopf.pr, st.le]);
    yield "oben";
  } else {
    const t1 = tafel("oben"), k1 = kopfzeile(t1, t1.Hh.x0, t1.Hh.sTop);
    ab(t1, spalteText(t1, t1.Hh.x0, k1.sEnde - OS.kopfAb), "Text"); zeitplan(t1, "oben", "felder", [k1.pr]);
    yield "oben";
    const t2 = tafel("felder"); ab(t2, spalteFelder(t2, t2.Hh.x0, t2.Hh.sTop), "Felder"); zeitplan(t2, "felder", "stack", []);
    yield "felder";
    const t3 = tafel("stack"), st = spalteStack(t3, t3.Hh.x0, t3.Hh.sTop); ab(t3, st.sEnde, "Stack"); zeitplan(t3, "stack", "ausgang", [st.le]);
    yield "stack";
  }

  // ---------- Tron-Weg (ALT; Wegpunkte in werdegang-raum-masse.js wegPunkte, Lage von Ein- und Ausgang geprüft wie bisher) ----------
  const wegVon = ({ out, inn }) => { const Wg = tronWeg(wegPunkte(m, out, inn, M), { r: .3 }); Wg.fehler.push(...wegFehler(m, out, inn, HW / 2, M)); return Wg; };

  // Bauzustände des Rezepts gegen BAU prüfen (einmal, nach dem ersten gezeichneten Bild)
  K.post(() => { if (K.__werdegangRaumGeprueft || !K.hz) return; K.__werdegangRaumGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[werdegang-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  const SH = { prints: [head], e0: HE, b: 0 };
  return {
    fov: 32, fovN: 44,
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: .004, wave: .0025, d: .04, out: .12 },
    weg: { tron: wegVon, bHead: 1, start: "eingang" },
    stops: [SH],
    keys: [
      { w: 0, stop: SH, noWarp: true },
      { w: 1, b: 1, cam: V(0, 9, 20), tgt: V(0, 2, -2), camN: V(0, 12, 26), tgtN: V(0, 3, -3) }
    ],
    dbg: { M }
  };
}
