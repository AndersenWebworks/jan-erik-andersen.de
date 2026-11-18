// Szene „shops“ (Szene 3, Beleg Gerwing), Raumfassung der zweiten Runde (12.11.2026; Auftrag _pruefung/plan-2026-11-12/AUFTRAG-BESTAND-RAUM.md).
// Grundlage ist die alte Szene gerwing.js (Stand 10.11.2026): alle Modelle, ihre Lage je Format, ihre Ereignisse, die Halte und der Weg des Punktes stammen von dort, der Modellcode ist
// übernommen. Neu ist nur, wie die Schrift steht: kein Text mehr auf einem Träger, die Schrift steht frei im Raum in der Typografie des Musters (neuewebsite-raum.js): Inter variabel als
// „Inter Plakat“, hauchdünn gegen sehr fett, Tinte #303033, Rot nur die Linie des Punktes. gerwing.js bleibt unverändert; Schalter: raum-schalter.js (#shops=raum bzw. window.RAUM_SZENEN).
//
// Ablauf je Halt (Halte und Bauzustände wie gerwing.js; Rezept werkzeug/haltepunkte/shops-raum.mjs):
//   eingang  Durchflug. In der Fahrt zum Halt wand stehen Kennzeile, „Pflaster nach“ und „Fläche“ aus dem Bogen auf (Aufbau in der Fahrt).
//   wand     NEU statt der Giebelwand: Plakat „Fläche“ (Typografie der ersten Runde): Kennzeile klein, „Pflaster nach“ hauchdünn, „Fläche“ sehr groß und sehr fett als Ankerzeile auf der roten
//            Linie; im Ereignis blendet der Satz des Halts ein, danach „bestellen“ am Ende der Linie, dort steht der Punkt. Das Plakat steht links neben der Modellreihe. Die Giebelwand entfällt.
//   laptop   ALT: der Punkt steckt vorn in den Laptop, Laptop und Handy mit den echten Fotos des Shops, dahinter die Pflasterfläche (Kontur mit Eckmarken), der Lieferschein steht auf, Stempel
//            „Fläche“, die Steine legen sich Reihe für Reihe im Läuferverband, Stempel „ganze Steine“. NEU: der Satz steht frei über dem Laptop (das Schild hinter der Fläche entfällt); über dem
//            Lieferschein, in seiner Breite, das Zahlenpaar „24 m²“ hauchdünn über „672 Stück“ sehr fett: jede Zeile erscheint mit ihrem Stempel (der Lieferschein in zwei Größen).
//   palette  ALT: Palette mit Steinstapel, Lage für Lage, Stempel „Gewicht“ und „Fracht“. NEU: der Satz steht frei über dem Stapel (die Karte auf dem Stapel entfällt); über dem Lieferschein
//            das Zahlenpaar „3.494 kg“ über „3 Paletten“, wieder mit den Stempeln.
//   hallen   ALT: in der Fahrt bauen sich Hallen, Weiche, Haus, Terrasse und Deko auf, das Rolltor der mittleren Halle fährt hoch, der Punkt läuft über die Weiche durch die Halle zum Haus,
//            der Lieferschein nimmt den Weg durch die Lücke; am Halt Haken „an Händler“, der letzte Stein legt sich in die Terrasse, Haken „geliefert“. NEU: der Schriftzug an der Hauswand
//            entfällt (das Haus bleibt, die Wand ist nur noch so hoch wie Türen und Fenster es brauchen: HAUS_H); links neben dem Haus steht eine Spalte frei im Raum: oben „an Händler“ hauchdünn
//            über „geliefert“ sehr fett, darunter der Satz (13.11.2026, Erik); jede große Zeile erscheint mit dem Häkchen ihrer Zeile im Lieferschein (haken, erscheinen).
//            Lieferschein als Beleg in Inter (shops-schirme.js lieferscheinBeleg). Kamera am Halt el 16 statt 9: die Hallen im Vordergrund bleiben unter dem Bildrand.
//   ausgang  Durchflug: vom Haus rechts hinaus zum Ausgang der Insel.
// Freie Schrift: Flächen senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt). Plakat: stehende Lettern (K.word mit ang) und der Satz als freie Fläche; Halte laptop,
// palette, hallen: freie Flächen auf einer gedachten Tafel je Halt (shops-raum-masse.js TAFEL), Lage in Bildpunkten des Bezugsfensters gerechnet: Modell und Schrift teilen ein Raster.
// Am Halt liegt über jedem Druck HTML (raumtext, opsz 32). Der Lieferschein ist wie bisher ein Bildschirm (bildschirm.js). Texte wörtlich aus inhalt/shops-raum.js, beim Bau geprüft (warn).
// Korrekturrunde 12.11.2026: jede Schrift vergeht in der Fahrt zum nächsten Halt (nach, ZEIT.AUS), Halt palette von el 14 auf 24, Halt hallen mit Satz über und Zahlenpaar unter der Hinterkante des Bogens,
// Plakat 35 px tiefer, Gerüst der Hallen erst nach dem Halt palette (Einzelheiten und Gründe: shops-raum-masse.js, Commit).
// Stellgrößen, Maße, Zeitfenster, Tron-Wegpunkte, Insel: shops-raum-masse.js. Gestaltet ist das Breitbild; hochkant behält die Struktur je Format und zeigt alle Texte, mehr nicht.
import { keyboard } from "./zeichnungen.js";
import { dtPflanze } from "./schreibtisch.js";
import { tronWeg } from "./tron.js";
import { bildschirm, bildBereit } from "./bildschirm.js";
import { raumtext, typo } from "./raumtext.js";
import { TEXTE, BILD } from "./inhalt/shops-raum.js";
import { SCHIRM, BELEG, scheinHB, laptopLayout, handyLayout, lieferscheinBeleg } from "./shops-schirme.js";
import { masse, weg as wegPunkte, BAU, NAMEN, TITEL, ZEIT, STEMPEL, SCHEIN_MASS, PAAR, SATZ } from "./shops-raum-masse.js";

// Inter (variabel) aus fonts/ der Seite als „Inter Plakat“ (wie das Muster; der Bau der Drucke und das Messen brauchen die geladene Schrift: Wartepunkt auf oberster Ebene)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[shops-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Schrift steht in der Ersatzschrift:", e); }
// Bildschirmfotos des Shops vor dem Bau laden (höchstens 4 s): die Textur von Laptop und Handy zeigt das Foto vom ersten Zeichnen an
await Promise.race([Promise.all(Object.values(BILD).map(bildBereit)), new Promise(r => setTimeout(r, 4000))]);

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

export default function* (K) {
  const { F, R, COL, Q, PI, THREE, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), SC = SCHIRM[fmt];
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const HOUSEC = c3("#eaedf2"), STONE = COL.STONE, STONE2 = COL.STONE2, OLD = COL.OLD;
  const TERR = c3("#dcdfe4"), TERRTOP = c3("#e7eaef"), PALC = c3("#dfe2e7"), HALLC = c3("#e9ecf1"), ROOFC = c3("#d5d8dd");
  const LAPC = c3("#dee1e6"), SCRC = c3("#3a3a3e");
  const warn = s => console.warn("[shops-raum] " + s);

  // Fortschritt des Ereignisses am Haltepunkt name: 0 vor der Ankunft, 0 … 1 im Ereignis, 1 danach (rückwärts scrollen spult rückwärts; gerwing.js)
  const evN = name => { const q = K.hz && K.hz.stops.find(s => s.name === name); if (!q) return 0; const t = K.szT || 0; return t <= q.an ? 0 : t >= q.ru ? 1 : (t - q.an) / Math.max(1e-6, q.ru - q.an); };

  // Korrekturrunde (12.11.2026): Anteil, zu dem die Schrift des Halts `name` vergangen ist: 0 bis zum Ende seiner Ruhe, wächst in der Fahrt zum nächsten Halt von ZEIT.AUS[0] bis ZEIT.AUS[1] auf 1
  // (wie betreuung-raum.js; ohne Haltepunkte, beim Bau: 0). Vorher blieb jede Schrift nach ihrem Halt stehen und schnitt in das Bild des nächsten.
  const nach = name => {
    const S = K.hz ? K.hz.stops : null; if (!S) return 0;
    const j = S.findIndex(q => q.name === name), q = S[j], nx = S[j + 1]; if (j < 0 || !nx) return 0;
    const t = K.szT || 0; if (t <= q.ru) return 0;
    return K.sm(((t - q.ru) / Math.max(1e-6, nx.an - q.ru) - ZEIT.AUS[0]) / (ZEIT.AUS[1] - ZEIT.AUS[0]));
  };

  // ---------- Lage der Modelle (shops-raum-masse.js lage(): die Zahlen aus gerwing.js; FUGE = dort G) ----------
  const { CW, RH, NR, PX0, PX1, SH, G: FUGE, ZFR, ZL, PZB, PZF, LW, LH, SHT, LX0, LX1, LZF, LZB, LEAN, PWD, PHG, PHX0, PHZ, AX0, AX1, AZ0, AZ1, AH, AP, NL, HL, gate, GX,
    ZH, TX0, TX1, TZB, TZF, TH, SX0, SX1, NS, RS, TS, HX0, HX1, HD, HWL, HHS, ZHS, P2X, SW, SHT2, KIPP, SN } = M.G;

  // ---------- Freie Schrift: Werkzeug (wie das Muster und die erste Runde) ----------
  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau); opsz 32 am HTML festhalten
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  // Achsen einer Fläche senkrecht zur Blickachse einer frontalen Kamera mit der Höhe el (rad): X nach rechts, Y nach oben auf der geneigten Fläche
  const achsen = el => ({ X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, Math.cos(el), -Math.sin(el)) });
  // Druck so stellen, dass der linke Punkt der (letzten) Grundlinie bei B liegt
  const richten = (pr, B, X, Y, e) => {
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.copy(B).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };

  // ---------- Bogen ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1);
  yield "bogen";

  // ---------- Halt wand: Plakat „Fläche“ (NEU, an Stelle der Giebelwand; Teile und Maße: M.wand.teile) ----------
  // Vor dem ersten F.part gebaut: die Lettern gehören zu keinem Bauabschnitt der Modelle (Gerüst und Bleistiftspur gelten ihnen nicht).
  const WA = M.wand, grpW = "sr-wand", AW = achsen(WA.el * PI / 180), ZP = ZEIT.plakat;
  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: t.track || 0, col: INK, lh: t.lh || 1.2, ...(t.hi ? { hi: t.hi } : {}) });
  // Zeiten: der Kopf steht gestaffelt in der Fahrt auf, der Satz und danach „bestellen“ kommen im Ereignis des Halts
  const zeitVon = t => {
    if (t.satz < 0) { const t0 = ZP.kopf.t0 + (t.stufe || 0) * ZP.kopf.stufe; return { t0, d: ZP.kopf.d, on: t0, fade: ZP.kopf.d * .5 }; }
    const w = t.satz === 0 ? ZP.satz : ZP.bestellen; return { t0: w.on, d: w.fade, on: w.on, fade: w.fade };
  };
  const stehend = (t, z) => K.word(t.zeilen, t.e, t.B[0], t.zb, z.t0, z.d, { ...schrift(t), clock: "b", on: z.on, fade: z.fade, over: .05, grp: grpW, ang: WA.ang, base: t.base, noImprint: true });
  const frei = (t, z) => richten(K.print(t.zeilen, t.e, z.on, { ...schrift(t), fade: z.fade, grp: grpW }), new THREE.Vector3(...t.B), AW.X, AW.Y, t.e);
  // Wortlaut: Kennzeile, Überschrift (pflaster + flaeche + bestellen) und Text des Halts müssen wörtlich den Texten entsprechen
  const teil = id => WA.teile.find(t => t.id === id), zeilenVon = ids => ids.flatMap(id => teil(id).zeilen).join(" ");
  for (const [was, soll, ist] of [["Kennzeile", TEXTE.wand.kennzeile, zeilenVon(["kenn"])], ["Überschrift", TEXTE.wand.titel, zeilenVon(["pflaster", "flaeche", "bestellen"])], ["Text", TEXTE.wand.text, zeilenVon(["satz"])]]) if (soll !== ist) warn(`Wortlaut ${was} (Halt wand) weicht ab: „${ist}“ statt „${soll}“`);
  const druckeW = [];
  for (const t of WA.teile) {
    const z = zeitVon(t), pr = t.stehend ? stehend(t, z) : frei(t, z);
    pr.sched = b => K.sm((b - z.on) / z.fade) * (1 - nach("wand"));          // vergeht in der Fahrt zum Halt laptop
    if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) warn(`Plakat, ${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); em in PLAKAT (shops-raum-masse.js) stimmt nicht mit der geladenen Schrift überein`);
    rt(pr, { halte: ["wand"], opsz: true });
    t.pr = pr; druckeW.push(pr);
    yield "plakat";
  }
  const I0 = druckeW[0].I;                                           // Instanz der Szene (für die Frage „steht die Kamera an einem Halt dieser Szene?“)

  // ---------- Fläche: Kontur mit Eckmarken (Quadratmeter; gerwing.js) ----------
  const tick = .32, cm = [];
  const ln = (a, b) => cm.push([a, b]);
  ln([PX0, PZB], [PX1, PZB]); ln([PX1, PZB], [PX1, PZF]); ln([PX1, PZF], [PX0, PZF]); ln([PX0, PZF], [PX0, PZB]);
  for (const [x, z, dx, dz] of [[PX0, PZB, -1, -1], [PX1, PZB, 1, -1], [PX0, PZF, -1, 1], [PX1, PZF, 1, 1]]) {
    ln([x + dx * .18, z], [x + dx * (.18 + tick), z]); ln([x, z + dz * .18], [x, z + dz * (.18 + tick)]);
  }
  F.sketch(R, cm, .2, .035, { a: .62 });
  // ---------- Ganze Steine im Läuferverband, Reihe für Reihe (Halt laptop; gerwing.js) ----------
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
      slab(R, xa + FUGE / 2, xb - FUGE / 2, zf - FUGE / 2, za + FUGE / 2, SH, .245 + r * DR + (xa - PX0) * .0008, .028, { walls, col, over: .06 });
    }
    yield "reihen";
  }

  // ---------- Hauswand mit Glastüren (Rückwand der Terrasse; gerwing.js, ohne den Schriftzug: Höhe HHS aus der Masse-Datei) ----------
  F.part("haus", .74, .05);
  const house = K.panel(R, [HX0, ZH], [HX1, ZH], [0, -1], .745, .07, Q, { over: .04 });
  K.rect(house, 0, 0, HWL, HHS, HOUSEC);
  const houseFace = (x, W, H) => {
    const s = W / HWL, Y = v => H - v * s, line = Math.max(1.5, .012 * s);
    x.fillStyle = ink(.1); x.fillRect(0, 0, W, .1 * s);
    // Gesims unter dem Dachrand (gemalt, kein eigenes Teil)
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
        // Fensterbank (vorspringende Platte mit Schattenkante) und Sturz
        x.fillStyle = ink(.1); x.fillRect((a - .05) * s, Y(1.5) + .07 * s, (wd + .1) * s, .05 * s);
        x.fillStyle = "#f3f5f8"; x.fillRect((a - .08) * s, Y(1.5), (wd + .16) * s, .07 * s);
        x.strokeStyle = ink(.5); x.lineWidth = line; x.strokeRect((a - .08) * s, Y(1.5), (wd + .16) * s, .07 * s);
        x.fillStyle = ink(.08); x.fillRect((a - .05) * s, Y(2.65) - .06 * s, (wd + .1) * s, .06 * s);
      }
    }
    // Wandlampe rechts neben der letzten Tür (Erik, 12.11.2026: Haus wieder mit Deko; im Druck nur ein aufgemalter Gegenstand, nichts hängt daran)
    {
      const lx = (HWL - .3) * s, ly = Y(1.7);
      for (let k = 5; k >= 1; k--) { x.fillStyle = `rgba(255,226,150,${.07 * (6 - k) / 2})`; x.beginPath(); x.arc(lx, ly + .12 * s, k * .11 * s, 0, 2 * PI); x.fill(); }
      x.fillStyle = ink(.5); x.fillRect(lx - .035 * s, ly - .2 * s, .07 * s, .4 * s);
      x.fillStyle = "#f6e4ae"; x.fillRect(lx - .08 * s, ly - .08 * s, .16 * s, .26 * s);
      x.strokeStyle = ink(.6); x.lineWidth = line; x.strokeRect(lx - .08 * s, ly - .08 * s, .16 * s, .26 * s);
      x.fillStyle = ink(.62); x.fillRect(lx - .11 * s, ly - .13 * s, .22 * s, .05 * s); x.fillRect(lx - .1 * s, ly + .18 * s, .2 * s, .03 * s);
    }
  };
  {
    const sd = { own: R, over: .03 };
    K.rect(K.panel(house, [HX0, ZH], [HX0, ZH - HHS], [-1, 0], .81, .05, -Q, sd), 0, 0, HHS, HD, HOUSEC);
    K.rect(K.panel(house, [HX1, ZH], [HX1, ZH - HHS], [1, 0], .81, .05, -Q, sd), 0, 0, HHS, HD, HOUSEC);
    K.rect(K.panel(house, [HX0, ZH - HHS], [HX1, ZH - HHS], [0, -1], .83, .05, -Q, sd), 0, 0, HWL, HD, ROOFC);
  }
  yield "haus";
  K.onPanel(house, K.decal(Math.min(2400, Math.round(HWL * 280)), Math.min(2400, Math.round(HHS * 280)), houseFace, HWL, HHS, .765), HWL / 2, HHS / 2, 1, null, .005);
  yield "haus";

  // ---------- Terrasse mit Platten und Treppe (vor der Hauswand; gerwing.js) ----------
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
  // Lücke für den letzten Stein (eine Zelle im Läuferverband, vorn links), dunkler gezeichnet; der Stein selbst ist ein eigenes Teil (unten), er legt sich am Halt hallen
  const LK = [15.2, 15.8, TZF - .3, TZF - .6];
  F.poly(top, [[LK[0], LK[2]], [LK[1], LK[2]], [LK[1], LK[3]], [LK[0], LK[3]]], c3("#cbcdd3"), .5, .0012, undefined, { nocut: true });
  yield "terrasse";

  // ---------- Deko auf der Terrasse: zwei Pflanzkübel, Tisch und zwei Stühle (gerwing.js Stand 22.10.2026; Erik, 12.11.2026: „das haus hatten wir in ner alten version schonmal schicker und mit deko auf terasse“) ----------
  // Die Welt „schlicht“ (K.schlicht, Erik 11.11.2026) nahm die Deko der Szenen weg; für diese Terrasse gilt es nicht mehr: sie zeigt, was aus den gelieferten Steinen beim Kunden wird (gedeckter Platz,
  // Pflanzen am Haus). Sie steht dort, wo der Lieferschein sie am Halt nicht verdeckt (sichtbar ab x 16,5; in gerwing.js stand sie links bei x 14,5 bis 16,4, hinter dem Schein). Treppe frei.
  // Nichts Rotes, die Farben sind die der Szene (Möbel hell, Kübel grau, Blätter blass grün aus dtPflanze). Aufbau wie dort: die Teile liegen unter der Platte (BUR) und kommen in der Fahrt durch sie nach oben.
  const DT = .9, KD = Object.create(K, { schlicht: { value: false } });
  for (const [i, cx, cz] of [[0, 16.9, TZB + .5], [1, 19.1, TZB + .5]]) dtPflanze(KD, { top, cx, cz, t: [DT + i * .004, .018], tl: [DT + .014 + i * .004, .04], tag: "kuebel" + i, tagL: "kuebelgruen" + i });
  F.part("moebel", DT, .05);
  const WOOD = c3("#d3d6db"), WOOD2 = c3("#e0e2e8"), CHR = c3("#cacdd2");
  {
    const tz = TZB + 2.0, tc = 17.95;
    const ped = blk(top, tc - .15, tc + .15, tz + .15, tz - .15, [.56], DT + .006, .014, WOOD, WOOD2);
    blk(ped, tc - .38, tc + .38, tz + .3, tz - .3, [.05], DT + .02, .014, WOOD2, WOOD2, ped.lvTop + 1);
    for (const [xa, xb, back] of [[tc - 1.1, tc - .68, "l"], [tc + .68, tc + 1.1, "r"]]) {
      const seat = blk(top, xa, xb, tz + .21, tz - .21, [.34], DT + .01, .014, CHR, WOOD2);
      const bx = back === "l" ? [xa, xa + .07] : [xb - .07, xb];
      blk(seat, bx[0], bx[1], tz + .21, tz - .21, [.3], DT + .024, .014, CHR, CHR, seat.lvTop + 1);
    }
  }
  // Der letzte Stein: legt sich im Ereignis des Halts hallen in die Lücke (eigenes Teil, Zeit aus dem Haltepunkt; vorher unsichtbar)
  {
    const sw = LK[1] - LK[0] - .024, sd = LK[2] - LK[3] - .024, g = new THREE.BoxGeometry(sw, .03, sd), st = new THREE.Mesh(g, K.paperMaterial("#e3e8ee"));
    st.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .35, depthWrite: false })));
    const x0 = (LK[0] + LK[1]) / 2, z0 = (LK[2] + LK[3]) / 2; st.visible = false; K.add(st);
    K.anim(() => {
      const k = K.sm((evN("hallen") - .18) / .2); st.visible = k > .001;
      if (st.visible) { st.position.set(x0, TH + .015 + .9 * (1 - k) * (1 - k), z0); st.rotation.z = .25 * (1 - k); }
    });
  }
  yield "deko";

  // ---------- Laptop und Handy: echter Shop auf den Bildschirmen (Halt laptop; gerwing.js) ----------
  F.part("laptop", .1, .04);
  const base = slab(R, LX0, LX1, LZF, LZB, LH, .102, .03, { walls: "flr", col: LAPC, over: .03 });
  const KBD = .55;
  K.onFlat(base.top, K.decal(1000, Math.round(1000 * KBD / (LW - .2)), keyboard, LW - .2, KBD, .13), LX0 + LW / 2, LZB + .08 + KBD / 2, .004);
  const scr = K.panel(base.top, [LX0, LZB], [LX1, LZB], [0, -1], .115, .045, Q - LEAN, { over: .05 });
  K.rect(scr, 0, 0, LW, SHT, SCRC);
  const SPX = 560;
  K.onPanel(scr, K.decal(Math.round(LW * SPX), Math.round(SHT * SPX), (x, W, H) => {
    const bz = .06 * SPX;
    x.fillStyle = "#2f2f33"; rr(x, 0, 0, W, H, .04 * SPX); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(bz, bz, W - 2 * bz, H - 2 * bz);
  }, LW, SHT, .14), LW / 2, SHT / 2, 1, null, .004);
  yield "laptop";
  const ph = K.panel(R, [PHX0, PHZ - .3], [PHX0 + PWD, PHZ - .3], [0, -1], .125, .04, Q, { over: .05 });
  K.rect(ph, 0, 0, PWD, PHG, SCRC);
  const PPX = 560;
  K.onPanel(ph, K.decal(Math.round(PWD * PPX), Math.round(PHG * PPX), (x, W, H) => {
    x.fillStyle = "#2f2f33"; rr(x, 0, 0, W, H, .06 * PPX); x.fill();
    const bz = .03 * PPX, iy = bz * 2.2; x.fillStyle = "#ffffff"; x.fillRect(bz, iy, W - 2 * bz, H - iy - bz * 1.5);
  }, PWD, PHG, .15), PWD / 2, PHG / 2, 1, null, .004);
  yield "laptop";
  // Bildschirme (bildschirm.js): die Textur mit dem Foto steht, sobald der Bildschirm steht, und bleibt; am Halt laptop liegt scharfes HTML darüber
  {
    const sicht = () => {
      const S = K.hz ? K.hz.stops : [], q2 = S.find(q => q.name === "laptop"), q3 = S.find(q => q.name === "palette"), t = K.szT || 0;
      if (!q2 || !q3 || t < q2.an) return 0;
      if (t <= q2.ru) return K.sm(((t - q2.an) / Math.max(1e-6, q2.ru - q2.an) - .12) / .15);
      return 1 - K.sm((t - q2.ru) / Math.max(1e-6, (q3.an - q2.ru) * .25));            // in der Fahrt zur Palette über das erste Viertel aus
    };
    bildschirm(K, { name: "shops-laptop", W: SC.laptop.W, H: SC.laptop.H, w: SC.laptop.w, h: SC.laptop.h, layout: () => laptopLayout(fmt), zustand: () => ({}), sicht,
      aufsetzen: pr => { pr.on = .15; K.onPanel(scr, pr, LW / 2, SHT / 2, 1, null, .006); } });
    yield "schirm";
    bildschirm(K, { name: "shops-handy", W: SC.handy.W, H: SC.handy.H, w: SC.handy.w, h: SC.handy.h, layout: () => handyLayout(fmt), zustand: () => ({}), sicht,
      aufsetzen: pr => { pr.on = .16; K.onPanel(ph, pr, PWD / 2, .045 + SC.handy.h / 2, 1, null, .006); } });
    yield "schirm";
  }

  // ---------- Steinstapel auf Palette mit Lattung (Halt palette; gerwing.js, ohne die Karte auf dem Stapel): Lagen setzen sich nacheinander ----------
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
    yield "palette";
  }
  K.onFlat(pal.top, K.decal(Math.round(faceW * PXU), Math.round(faceD * PXU), (x, W, H) => {
    const s = W / faceW, cw = .6 * s, rh = .3 * s;
    x.fillStyle = "#e6e9ee"; x.fillRect(0, 0, W, H);
    x.strokeStyle = ink(.2); x.lineWidth = Math.max(1.5, .01 * s);
    for (let y = rh; y < H - 2; y += rh) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    for (let r = 0; r * rh < H; r++) for (let X = (r % 2 ? cw / 2 : cw); X < W - 2; X += cw) { x.beginPath(); x.moveTo(X, r * rh); x.lineTo(X, Math.min(H, (r + 1) * rh)); x.stroke(); }
  }, faceW, faceD, .59), (AX0 + AX1) / 2, (AZ0 + AZ1) / 2, .004);
  yield "palette";

  // ---------- Lager: drei Händlerhallen hinter der Zufahrt, Weiche, zuständige Halle (Aufbau in der Fahrt zum Halt hallen; gerwing.js) ----------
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
  const halls = [];
  for (let i = 0; i < HL.length; i++) {
    const [x0, z0, w, d, h] = HL[i];
    const hl = slab(R, x0, x0 + w, z0, z0 - d, h, [.635, .625, .645][i], .05, { walls: "flrb", col: HALLC, top: ROOFC, over: .03 });
    const on = [.665, .655, .675][i], dc = K.decal(Math.round(w * 360), Math.round(h * 360), gateDraw(false)(w, h), w, h, on);
    K.onPanel(hl.fr, dc, w / 2, h / 2, -1, null, .004);
    // Rolltor der mittleren (zuständigen) Halle: fährt bei B_TOR hoch (das geschlossene Tor blendet aus, das offene ein)
    if (i === 1) { dc.off = B_TOR; K.onPanel(hl.fr, K.decal(Math.round(w * 360), Math.round(h * 360), gateDraw(true)(w, h), w, h, B_TOR, .03), w / 2, h / 2, -1, null, .0075); }
    halls.push(hl);
    yield "hallen";
  }
  // Weiche an der Lauflinie vor der ersten Halle: Haarlinie zum Tor der ersten und der dritten Halle; rot (Weg des Punktes) zur zuständigen zweiten
  const WJ = [HL[0][0] + .15, ZL], g0 = gate(0), g2 = gate(2), LV2 = ZL + .38;
  F.sketch(R, [
    [[WJ[0] + .1, ZL - .1], [g0, ZL - .48]], [[g0, ZL - .48], [g0, ZFR]],
    [[WJ[0] + .12, ZL + .06], [WJ[0] + .5, LV2]], [[WJ[0] + .5, LV2], [g2 - .5, LV2]], [[g2 - .5, LV2], [g2, LV2 - .38]], [[g2, LV2 - .38], [g2, ZFR]]
  ], .69, .04, { a: .55 });

  // ---------- Konstruktionsphase: Gerüst je Bauabschnitt kurz vor dem Hochklappen, Bleistiftspur auf den Flächen (gerwing.js) ----------
  F.geruest({ tags: ["laptop"], t0: .095, t1: .13, du: .025, a: .5 });
  F.geruest({ tags: ["palette"], t0: .445, t1: .48, du: .025, a: .5 });
  F.geruest({ tags: ["haendler"], t0: .625, t1: .665, du: .03, a: .5 });      // Korrekturrunde: t0 .615 → .625; am Halt palette (b .62) standen sonst schon Striche des Gerüsts der Hallen am rechten Bildrand
  F.geruest({ tags: ["haus", "terrasse"], t0: .735, t1: .78, du: .03, a: .5 });
  F.spur({ tags: ["haus", "terrasse", "laptop", "palette", "haendler"], quiet: [house, scr, ph, pal.fr, pal.lf, pal.rt, base.top, ...halls.map(h => h.fr)], a: .3 });
  yield "geruest";

  // ---------- Halte laptop, palette, hallen: Satz und Zahlenpaar frei im Raum (NEU; Lage: M.halte, shops-raum-masse.js TAFEL) ----------
  // Der Satz stand in gerwing.js auf dem Schild hinter der Fläche, auf der Karte am Stapel und an der Hauswand; die Zeitpunkte des Einblendens sind die von dort.
  // Zahlenpaar: zwei Drucke (Eingabe hauchdünn, Ergebnis sehr fett), links bündig, die breiteste Zeile auf die Breite des Blocks eingepasst; laptop und palette schalten über den Bauzustand b
  // (jede Zeile mit ihrem Stempel auf dem Lieferschein), hallen über das Ereignis des Halts (jede Zeile mit ihrem Haken): der Bauzustand steht dort schon bei 1.
  const LS = TEXTE.lieferschein, ROWS = LS.zeilen;
  const SOLL_PAAR = { laptop: [ROWS[0].v, ROWS[1].v], palette: [ROWS[2].v, ROWS[3].v], hallen: [ROWS[4].l, ROWS[5].l] };
  const oS = { ...typo("text", { fam: PLAKAT_FAM, wt: TITEL.satz, col: INK }), lh: TITEL.satzLh };
  const oD = { fam: PLAKAT_FAM, wt: TITEL.duenn[fmt], track: 0, col: INK, lh: TITEL.lh, hi: 2 }, oF = { ...oD, wt: TITEL.fett };
  // Auslöser (getrennt vom Effekt): Fortschritt des Häkchens i im Lieferschein am Halt hallen, 0 davor, 0 … 1 beim Setzen, 1 danach (Fenster STEMPEL.haken im Ereignis des Halts). Der Lieferschein (PS unten)
  // und die große Zeile der gleichen Bezeichnung lesen dieselbe Funktion: „an Händler“ erscheint in dem Bild, in dem das Häkchen bei „an Händler“ zu laufen beginnt, „geliefert“ beim zweiten.
  const haken = i => K.win(evN("hallen"), STEMPEL.haken[i][0], STEMPEL.haken[i][1]);
  // Effekt: das bestehende Erscheinen der Raumschrift (weiches Einblenden der Deckkraft über pr.sched, kern.js; mindestens FADE_T lang). Austauschbar, ohne den Auslöser anzufassen.
  const erscheinen = k => K.sm(k);
  const texte = {};
  for (const nm of NAMEN) {
    const H = M.halte[nm], AX = achsen(H.el * PI / 180), Z = ZEIT[nm], grp = "sr-" + nm, amHalt = Array.isArray(Z.satz);
    // Druck über b (on, fade), über das Ereignis des Halts ([Anfang, Dauer] als Anteil des Ereignisses) oder über einen Auslöser (Funktion, 0 … 1: haken)
    const druck = (zeilen, e, z, o) => {
      // jede Schrift vergeht nach ihrem Halt in der Fahrt zum nächsten (nach)
      if (!amHalt) { const pr = K.print(zeilen, e, z.on, { ...o, fade: z.fade, grp }); pr.sched = b => K.sm((b - z.on) / z.fade) * (1 - nach(nm)); return pr; }
      const pr = K.print(zeilen, e, 2, { ...o, grp });
      pr.sched = typeof z === "function" ? () => erscheinen(z()) * (1 - nach(nm)) : () => K.sm((evN(nm) - z[0]) / z[1]) * (1 - nach(nm)); return pr;
    };
    // Satz des Halts: mit der geladenen Schrift auf die Spaltenbreite umbrochen, letzte Grundlinie links bei H.satz.B
    const sl = umbruch(SATZ[nm], H.satz.maxEm, oS);
    if (sl.join(" ") !== SATZ[nm] || SATZ[nm] !== TEXTE[nm]) warn(`Wortlaut Satz ${nm} weicht ab`);
    if (sl.length > H.satz.zeilen) warn(`Satz ${nm}: ${sl.length} Zeilen, gerechnet ${H.satz.zeilen} (${fmt}); der Block reicht höher als in shops-raum-masse.js gerechnet (TAFEL: Breite oder Schriftgröße des Satzes)`);
    // hängt der Satz unter dem Zahlenpaar (hallen), liegt seine erste Grundlinie fest, die letzte folgt aus der echten Zeilenzahl
    const Bs = H.satz.oben ? H.tafel.punkt(H.satz.x, H.satz.y1 + (sl.length - 1) * TITEL.satzLh * H.satz.px) : H.satz.B;
    const satz = richten(druck(sl, H.satz.e, Z.satz, oS), new THREE.Vector3(...Bs), AX.X, AX.Y, H.satz.e);
    rt(satz, { halte: [nm], opsz: true });
    texte[nm] = { satz, paar: [] };
    yield "text";
    if (H.paar) {
      const [zd, zf] = H.paar.zeilen;
      if (zd !== SOLL_PAAR[nm][0] || zf !== SOLL_PAAR[nm][1]) warn(`Zahlenpaar ${nm} weicht vom Lieferschein ab: „${zd}“ / „${zf}“`);
      // Schrifthöhe: die breiteste Zeile füllt die Breite des Blocks (höchstens 10 % über der gerechneten Höhe, damit der Block nicht nach oben wächst)
      const tw = Math.max(K.measure([zd], oD).tw, K.measure([zf], oF).tw), e = Math.min(H.paar.W / tw, H.paar.e * 1.1);
      if (e < H.paar.e * .9) warn(`Zahlenpaar ${nm}: Schrift ${(e / H.paar.e * 100).toFixed(0)} % der gerechneten Höhe (${fmt}); EM in shops-raum-masse.js stimmt nicht mit der geladenen Schrift überein`);
      const Bf = new THREE.Vector3(...H.paar.B.fett), Bd = Bf.clone().addScaledVector(AX.Y, TITEL.lh * e);
      const fett = richten(druck([zf], e, amHalt ? () => haken(1) : Z.fett, oF), Bf, AX.X, AX.Y, e);
      yield "text";
      const duenn = richten(druck([zd], e, amHalt ? () => haken(0) : Z.duenn, oD), Bd, AX.X, AX.Y, e);
      for (const pr of [duenn, fett]) rt(pr, { halte: [nm], opsz: true });
      texte[nm].paar = [duenn, fett];
      yield "text";
    }
  }

  // ---------- Der Lieferschein: Papierblatt auf Stützstreifen, steht am Halt laptop auf und reist mit dem Punkt (gerwing.js) ----------
  // Inhalt ist ein Bildschirm (bildschirm.js, Layout shops-schirme.js lieferscheinLayout): am Halt scharfes HTML, unterwegs und während des Stempelns die Textur
  const SCW = BELEG.W, SCH = scheinHB(LS);
  if (SCW !== SCHEIN_MASS.W || SCH !== SCHEIN_MASS.H || BELEG.welt[fmt] !== SCHEIN_MASS.welt[fmt]) warn(`Lieferschein ${SCW} × ${SCH}, Breite ${BELEG.welt[fmt]} (shops-schirme.js BELEG); shops-raum-masse.js rechnet mit ${SCHEIN_MASS.W} × ${SCHEIN_MASS.H}, Breite ${SCHEIN_MASS.welt[fmt]}: das Zahlenpaar steht nicht mehr über dem Lieferschein`);
  const edgeOf = geo => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .4, depthWrite: false }));
  const slip = new THREE.Group(), blatt = new THREE.Group();
  {
    const bg = new THREE.BoxGeometry(SW, SHT2, .018), bm = new THREE.Mesh(bg, K.paperMaterial("#f6f8fe")); bm.position.y = SHT2 / 2; bm.add(edgeOf(bg));
    blatt.add(bm); blatt.position.set(0, 0, -SCHEIN_MASS.tief); blatt.rotation.x = -KIPP; slip.add(blatt);
    const tp = new THREE.Vector3(0, (SHT2 - .12) * Math.cos(KIPP), -SCHEIN_MASS.tief - (SHT2 - .12) * Math.sin(KIPP) - .03), foot = new THREE.Vector3(0, 0, -SCHEIN_MASS.tief - SHT2 * .36);
    const len = tp.distanceTo(foot), sg = new THREE.BoxGeometry(SW * .8, len, .014), st = new THREE.Mesh(sg, K.paperMaterial("#e2e5ea"));
    st.position.copy(tp).add(foot).multiplyScalar(.5); st.rotation.x = Math.atan2(tp.z - foot.z, tp.y - foot.y); st.add(edgeOf(sg)); slip.add(st);
    // beim Bau weit unter dem Bogen geparkt (kern.js partBoxes nimmt sonst eine feste Box am Ursprung der Szene als Hindernis); die Animation setzt die Lage
    slip.position.y = -50; slip.visible = false; K.add(slip);
  }
  // Stempel: Fläche und ganze Steine im Ereignis des Halts laptop, Gewicht und Fracht im Ereignis des Halts palette (über den Bauzustand b), an Händler und geliefert im Ereignis des Halts hallen
  let PS = ROWS.map(() => 0);
  bildschirm(K, { name: "shops-lieferschein", W: SCW, H: SCH, w: SW, h: SHT2, layout: z => lieferscheinBeleg(LS, z.ps).el, zustand: () => ({ ps: PS.map(q => Math.round(q * 40) / 40) }),
    // HTML nur, wenn die Kamera an einem der drei Halte steht (während des Stempelns die Textur)
    sicht: () => { const h = K.halt ? K.halt() : null; return h && h.I === I0 && !h.bewegt && NAMEN.includes(h.name) && slip.visible ? 1 : 0; },
    aufsetzen: pr => { pr.on = -1; pr.mat.opacity = 1; pr.mesh.position.set(0, SHT2 / 2, .0105); blatt.add(pr.mesh); } });
  // Weg des Lieferscheins (Marken des Tron-Weges, shops-raum-masse.js weg): bis ls_a steht er an seiner Station am Halt laptop, von ls_a bis ls_t läuft er mit dem Punkt auf der Lauflinie,
  // von ls_t bis ls_b nimmt er den Weg durch die Lücke zwischen zweiter und dritter Halle (gleich lang wie der Weg des Punktes durch die Halle), danach steht er vor der Terrasse
  let MK = null;
  const TRK = [[gate(1) - .6, ZL], [GX, ZL], [GX, ZHS]], TRL = [0, GX - TRK[0][0], GX - TRK[0][0] + (ZL - ZHS)];
  // Hochkant steht der Lieferschein erst am Halt hallen im Bild (gerwing.js SN): er erscheint in der Fahrt dorthin und steht links vor der Terrasse
  const slipXZ = (s, out) => {
    if (N) return out.set(SN.x, 0, SN.z);
    if (!MK) return out.set(P2X, 0, ZL);
    if (s <= MK.ls_a) return out.set(P2X, 0, ZL);
    if (s <= MK.ls_t) return out.set(P2X + (s - MK.ls_a), 0, ZL);
    const d = Math.min(1, (s - MK.ls_t) / Math.max(1e-6, MK.ls_b - MK.ls_t)) * TRL[2];
    if (d <= TRL[1]) return out.set(TRK[0][0] + d, 0, ZL);
    return out.set(GX, 0, ZL - (d - TRL[1]));
  };
  const tmpP = new THREE.Vector3();
  K.anim(b => {
    const born = N ? K.sm((b - SN.born) / .03) : K.sm((b - STEMPEL.born) / .025);
    slip.visible = born > .001; if (!slip.visible) { slip.position.y = -50; return; }
    slipXZ(K.dotS || 0, tmpP);
    slip.position.set(tmpP.x, 0, tmpP.z); slip.scale.setScalar(Math.max(.001, born));
    PS = [...STEMPEL.b.map(t0 => K.win(b, t0, STEMPEL.d)), haken(0), haken(1)];
    const bump = Math.max(...PS.map(q => Math.sin(PI * K.win(q, .38, .3))));
    blatt.rotation.x = -KIPP - .035 * bump;
  });
  yield "lieferschein";

  // ---------- Tron-Weg des Punktes (tron.js; Wegpunkte: shops-raum-masse.js weg): nur achsparallele Geraden und Viertelkreise ----------
  // Wie gerwing.js, nur der Anfang ist neu: vom Eingang der Insel auf die rote Linie des Plakats und auf ihr bis zum Linienende (Halt wand), von dort zum Laptop
  const weg = { start: "eingang", bHead: 1, tron: ({ out, inn }) => { const W = tronWeg(wegPunkte(fmt, out, inn, M), { r: .3 }); MK = W.marken; if (W.fehler && W.fehler.length) warn("Tron-Weg: " + JSON.stringify(W.fehler)); return W; } };

  // Bauzustände der Halte: Rezept und Szene müssen dieselben Zahlen tragen (die Zeitfenster der Modelle und der Schrift hängen daran)
  K.post(() => { if (K.__shopsRaumGeprueft || !K.hz) return; K.__shopsRaumGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[shops-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });
  if (typeof window !== "undefined") window.__shopsRaum = { M, wand: WA.teile.map(t => [t.id, +(t.pr.t.tw * t.e).toFixed(3), +t.W.toFixed(3)]), saetze: NAMEN.map(nm => texte[nm].satz.t.lines), paare: NAMEN.map(nm => texte[nm].paar.map(pr => [pr.t.lines[0], +(pr.t.tw * pr.e).toFixed(3)])) };

  return {
    fov: 32, fovN: 44, track: 600,
    // Raster (Bestand): zieht mit den ersten Bastellinien ein und ist weg, bevor der Satz des Plakats erscheint
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: .004, wave: .0025, d: .04, out: .06 },
    names: {}, stops: [],
    // Bauzustand kommt aus den Haltepunkten (Rezept); die Schlüssel tragen nur Anfang und Ende
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg,
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, texte, wand: WA.teile }
  };
}
