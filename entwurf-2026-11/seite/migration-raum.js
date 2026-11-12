// Szene „migration“ (Szene 2: Modernisierung und Migration, Beleg CASARO Textil), Raumfassung, zweite Runde (12.11.2026): die alte Szene migration.js und ihr Drehbuch
// (konzept/drehbuecher/2-migration.md) sind die Grundlage, neu ist nur, wie die Schrift steht. Schalter: raum-schalter.js (#migration=raum bzw. window.RAUM_SZENEN); die alte Fassung
// bleibt unverändert und ist der Standard. Texte wörtlich aus inhalt/migration.js (TEXTE-ABNAHME-2026-11.md, Szene 2). Maße, Kamera, Schriftlagen, Weg und Insel: migration-raum-masse.js;
// Bildschirme und Flug der Stücke: migration-raum-schirme.js (Zeichnungen aus migration-schirme.js); Haltepunkte: werkzeug/haltepunkte/migration-raum.mjs (liest dieselben Zahlen).
//
// Ablauf je Halt (Namen und Bauzustände wie migration.js: satz .12, alt .30, mit .62, neu 1; eingang und ausgang sind Durchflüge):
//  eingang  Der Punkt kommt im Eingang der Insel an, läuft nach hinten auf die Lauflinie (die Scharnierkante des Röhrenmonitors, z 1,235) und auf ihr nach rechts.
//  satz     ALT: Raster der Schneidematte, Bastellinien beider Geräte zeichnen sich (b .016 … .08, jetzt in der Fahrt und rechts außerhalb des Bildes dieses Halts).
//           NEU: die Überschrift steht als stehende Lettern frei auf der Lauflinie links neben den Geräten („Modernisierung und“ hauchdünn über „Migration“ schwarz) und stellt sich in der
//           Fahrt auf; im Ereignis (1,6 s) blendet der Leistungssatz darunter ein. Der Punkt läuft unter dem Plakat her und hält an seinem rechten Ende. Entfallen: das Pult mit Überschrift,
//           Akzentstrich und Satz (Breitbild), Lettern mit Abdruck und flacher Druck (hochkant).
//  alt      ALT: Röhrenmonitor (Keilgehäuse aus Papier) klappt auf (e 0 … .3), der PDF-Betrachter zeigt den Umschlag, blättert zweimal (6–7, 46–47), zoomt auf den Block „Blau“, der Zeiger
//           (der Punkt, im Gerät) kringelt die drei falschen Artikelnummern ein. NEU: links neben dem Gerät stehen „Der“ (hauchdünn) über „Katalog“ (schwarz) als stehende Lettern auf, wenn
//           das Gehäuse steht (e .3, dort stand das Pult auf); der übrige Text steht darunter als freie Fläche. Entfallen: das Pult vor dem Gerät.
//  mit      ALT: Flachbildschirm klappt hoch (Fuß, Hals, Schirm, e 0 … .2), sechs Stücke (hochkant drei) und die Leiste lösen sich von der Druckseite, wenden sich, wandern hinüber und
//           rasten in ihren Feldern ein. NEU: links neben beiden Geräten „Abtippen“ (schwarz) über „kam nicht in Frage.“ (hauchdünn), darunter der übrige Text. Entfallen: das Pult rechts.
//  neu      ALT: Onlinekatalog: Zeiger ins Suchfeld, tippt die Artikelnummer, Produktseite blendet ein, Zeile Blau; der Röhrenmonitor legt sich flach (e .6 … .9). NEU: rechts neben dem
//           Flachbildschirm „Im neuen“ (hauchdünn) über „Onlinekatalog“ (schwarz) von Anfang des Halts an, der übrige Text erscheint wie bisher nach dem Flachlegen (e .9).
//  ausgang  ALT: der Punkt verlässt den Fuß als Datenimpuls (Marke „puls“), Zierfigur Treppe, Ausgang der Insel.
// Typografische Idee (eine, aus der ersten Raumfassung): das Kippen vom hauchdünnen zum schwarzen Gewicht in den ersten Wörtern. Jeder Text beginnt mit einem Wortpaar aus seinen eigenen
// ersten Wörtern als stehende Lettern (Fläche um 90° − el geneigt, also senkrecht zur Blickachse der Haltekamera), der Rest steht als freie Fläche auf demselben gedachten Bogen darunter
// (Inter 300, 17 px; Leistungssatz 18 px). Kopf, Text und Gerät teilen im Bild ein Raster; die rote Linie des Punktes läuft unter der Spalte her.
// Jede Schrift blendet im ersten Drittel der Fahrt zum nächsten Halt aus (die Überschrift später, sie läuft vorher aus dem Bild): kein Text steht in ein Nachbarbild.
// Scharf am Halt: über jedem Druck HTML (raumtext, opsz 32). Bildschirmfotos vor dem Bau geladen; die Texturen zeigen sie, sobald das Gerät steht.
import { tronWeg } from "./tron.js";
import { bildBereit } from "./bildschirm.js";
import { raumtext, typo } from "./raumtext.js";
import { ALT, NEU } from "./migration-schirme.js";
import { TEXTE } from "./inhalt/migration.js";
import { schirme, stueckeFliegen, BILD_LISTE } from "./migration-raum-schirme.js";
import { masse, weg as wegPunkte, BZ, BAU, HALTE, ZEIT, TITEL, e2b } from "./migration-raum-masse.js";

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
const warn = s => console.warn("[migration-raum] " + s);

export default function* (K) {
  const { F, R, Q, THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BODY = c3("#d7dadf"), FRONTC = c3("#cdd0d5"), FACE = c3("#f3f6fb"), METAL = c3("#d4d7dc");
  // Maße der Geräte (migration-raum-masse.js lage(): die Zahlen aus migration.js)
  const { CW, ISX, TOPI, CHIN, DW, DH, CHT, HB, DEP, X0, X1, ZF, XN, ZFB, NH, NW, FW, DX, DY, CH, BZB, SW, SL, LEAN } = M.G;
  const U = x => x + NW / 2;
  const bAlt = e => e2b("alt", "satz", e), b3 = e => e2b("mit", "alt", e);

  // ---------- Freie Schrift: Werkzeug (wie das Muster) ----------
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
  const schrift = (wt, lh = 1.2) => ({ fam: PLAKAT_FAM, wt, track: 0, col: INK, lh, ...(wt < 300 ? { hi: 2 } : {}) });     // dünne Gewichte zweifach aufgelöst (kern.js printTex)
  // freie Fläche senkrecht zur Blickachse einer frontalen Kamera der Höhe el (Grad): linker Punkt der Grundlinie der letzten Zeile bei B (x, y, z)
  const frei = (pr, B, e, el) => {
    const E = el * RAD, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, Math.cos(E), -Math.sin(E));
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.set(B[0], B[1], B[2]).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };
  // stehende Lettern (eine Zeile): Scharnier zb am Boden, Fläche um 90° − el geneigt, Grundlinie base über dem Scharnier (entlang der Fläche), ohne Abdruck
  const stehend = (zeile, e, x, zb, t0, d, o, el, base, grp) => K.word([zeile], e, x, zb, t0, d, { ...o, clock: "b", on: t0, fade: d * .5, over: .05, grp, ang: Math.PI / 2 - el * RAD, base, noImprint: true });
  // Fahrt zum Halt name: 0 davor, 0 … 1 unterwegs, 1 danach; null ohne Haltepunkte
  const fahrtZu = name => {
    const st = K.hz ? K.hz.stops : [], j = st.findIndex(q => q.name === name), t = K.szT; if (j < 1 || t === undefined) return null;
    const a = st[j - 1].ru, b = st[j].an; return t <= a ? 0 : t >= b ? 1 : (t - a) / Math.max(1e-6, b - a);
  };
  // Schrift des Halts nm geht in der Fahrt zum nächsten Halt (Fenster x0 … x1 der Fahrt); ohne Haltepunkte ersatzweise über den Bauzustand
  const NACH = { satz: "alt", alt: "mit", mit: "neu", neu: "ausgang" };
  const bleibt = (nm, b, x0 = 0, x1 = .3) => { const x = fahrtZu(NACH[nm]); if (x === null) return nm === "neu" ? 1 : 1 - sm((b - BAU[nm] - .004) / .02); return 1 - sm((x - x0) / (x1 - x0)); };

  // ---------- Bogen ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1);
  yield "bogen";

  // ---------- Schrift je Halt (NEU): Kopf als stehende Lettern, darunter der Text als freie Fläche; beide auf dem gedachten Bogen des Halts (M.halte, migration-raum-masse.js) ----------
  // satz: Überschrift (stellt sich in der Fahrt auf) und Leistungssatz (Ereignis). alt, mit, neu: Wortpaar aus den ersten Wörtern des Texts und der übrige Text.
  const oS = typo("text", { fam: PLAKAT_FAM, wt: TITEL.satz, col: INK, lh: TITEL.satzLh });
  const texte = {};
  for (const nm of HALTE) {
    const H = M.halte[nm], Z = ZEIT[nm], grp = "mr-" + nm, zl = H.kopf.zeilen;
    const zeilen = umbruch(H.satz.text, H.satz.maxEm, oS);
    // Wortlaut: Kopf und Text ergeben zusammen den abgenommenen Text (satz: Überschrift und Leistungssatz je für sich)
    const kopfText = zl.map(q => q.zeile).join(" ");
    if (nm === "satz") {
      if (kopfText !== TEXTE.ueberschrift[fmt].join(" ")) warn(`Wortlaut Überschrift weicht ab: „${kopfText}“`);
      if (zeilen.join(" ") !== TEXTE.satz.text) warn("Wortlaut Leistungssatz weicht ab");
    } else if (kopfText + " " + zeilen.join(" ") !== TEXTE[nm].text) warn(`Wortlaut ${nm} weicht ab`);
    // braucht der Text mehr oder weniger Zeilen als gerechnet, rückt der Kopf entsprechend (seine Grundlinien liegen auf demselben Bogen über demselben Scharnier)
    const mehr = (zeilen.length - H.satz.zeilen) * TITEL.satzLh * H.satz.e;
    if (zeilen.length !== H.satz.zeilen) warn(`Text ${nm}: ${zeilen.length} Zeilen, gerechnet ${H.satz.zeilen} (${fmt}); der Kopf rückt mit`);
    const satz = frei(K.print(zeilen, H.satz.e, Z.satz.on, { ...oS, fade: Z.satz.fade, grp }), H.satz.B, H.satz.e, H.el);
    satz.sched = b => sm((b - Z.satz.on) / Z.satz.fade) * bleibt(nm, b);
    rt(satz, { halte: [nm] });
    // Kopf: die breiteste Zeile füllt höchstens die Spalte (gemessen in der geladenen Schrift)
    const os = zl.map(q => schrift(q.wt, TITEL.lh)), twMax = Math.max(...zl.map((q, i) => K.measure([q.zeile], os[i]).tw));
    const e = Math.min(H.kopf.e, H.kopf.W / twMax);
    const kopf = zl.map((q, i) => {
      const t0 = nm === "satz" ? Z.titel.t0 + i * Z.titel.stufe : Z.kopf.t0 + i * Z.kopf.d * .3, d = nm === "satz" ? Z.titel.d : Z.kopf.d * .7;
      const pr = stehend(q.zeile, e, q.B[0], q.zb, t0, d, os[i], H.el, q.base + mehr, grp);
      // die Überschrift bleibt stehen, bis die Kamera an ihr vorbei ist (sie läuft aus dem Bild), alles andere geht im ersten Drittel der Fahrt
      pr.sched = nm === "satz" ? b => sm((b - t0) / (d * .5)) * bleibt(nm, b, .55, .95) : b => sm((b - t0) / (d * .5)) * bleibt(nm, b);
      rt(pr, { halte: [nm] });
      return pr;
    });
    texte[nm] = { zeilen, satz, kopf, e };
    yield "schrift-" + nm;
  }

  // ---------- Röhrenmonitor (ALT, aus migration.js) ----------
  F.part("crt", .016, .05);
  // Aufklappen im Ereignis des Halts „alt“ (e 0 … .3), Zurückklappen im Ereignis des Halts „neu“ (e .6 … .9)
  const crt = K.box(R, X0, X1, ZF, ZF - DEP, CHT, bAlt(0), (BZ.alt - BZ.satz) * .3, { col: BODY, fcol: FRONTC, hf: CHT, hb: HB, over: .05 });
  const PX = N ? 170 : 200;                    // Auflösung der Gehäusedrucke (Bildpunkte je Einheit): am Halt alt stehen im Breitbild rund 160 Bildpunkte je Einheit
  const glass = K.decal(Math.round(CW * PX), Math.round(CHT * PX), (x, W, H) => {
    const k = W / CW, s = PX / 300;
    x.fillStyle = ink(.07); rr(x, (ISX - .11) * k, (TOPI - .11) * k, (DW + .22) * k, (DH + .22) * k, .2 * k); x.fill();
    x.strokeStyle = ink(.28); x.lineWidth = 3 * s; rr(x, (ISX - .11) * k, (TOPI - .11) * k, (DW + .22) * k, (DH + .22) * k, .2 * k); x.stroke();
    x.fillStyle = "#3a3d42"; rr(x, ISX * k, TOPI * k, DW * k, DH * k, .1 * k); x.fill();
    x.strokeStyle = ink(.6); x.lineWidth = 4 * s; rr(x, ISX * k, TOPI * k, DW * k, DH * k, .1 * k); x.stroke();
    x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 5 * s; x.lineCap = "round";
    x.beginPath(); x.arc((ISX + .3) * k, (TOPI + .3) * k, .18 * k, Math.PI * 1.05, Math.PI * 1.5); x.stroke();
    const cy = (CHT - CHIN / 2) * k;
    for (const cx of [CW - .55, CW - .3]) {
      x.strokeStyle = ink(.5); x.lineWidth = 3.5 * s; x.beginPath(); x.arc(cx * k, cy, .1 * k, 0, Math.PI * 2); x.stroke();
      x.lineWidth = 3 * s; x.beginPath(); x.moveTo(cx * k, cy - .02 * k); x.lineTo(cx * k + .035 * k, cy - .075 * k); x.stroke();
    }
    x.strokeStyle = ink(.26); x.lineWidth = 2.5 * s;
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo((CW - .67 + i * .12) * k, cy + .19 * k); x.lineTo((CW - .67 + i * .12) * k, cy + .25 * k); x.stroke(); }
  }, CW, CHT, -1);
  K.onPanel(crt.fr, glass, CW / 2, CHT / 2, -1);
  const vent = K.decal(Math.round(CW * PX), Math.round(crt.topL * PX), (x, W) => {
    const k = W / CW; x.strokeStyle = ink(.3); x.lineWidth = 3.5 * PX / 300; x.lineCap = "round";
    for (let r = 0; r < 7; r++) {
      const y = (crt.topL - .4 - r * .14) * k;
      for (const [a, b] of [[.45, 1.5], [CW - 1.5, CW - .45]]) { x.beginPath(); x.moveTo(a * k, y); x.lineTo(b * k, y); x.stroke(); }
    }
  }, CW, crt.topL, -1);
  K.onPanel(crt.top, vent, CW / 2, crt.topL / 2, -1);
  // Zurücklegen (Halt neu, e .6 … .9): Rückwand zuerst, dann Deckel, Seiten, zuletzt die Frontwand (sie liegt dann mit der Innenseite nach oben vor dem Gerät)
  const DN = e2b("neu", "mit", .6), DD = (BZ.neu - BZ.mit) * .1;
  crt.bk.dn = { t0: DN, d: DD }; crt.top.dn = { t0: DN + DD * .4, d: DD }; crt.lf.dn = { t0: DN + DD * .55, d: DD }; crt.rt.dn = { t0: DN + DD * .65, d: DD };
  crt.fr.dn = { t0: DN + DD * 1.1, d: DD * 1.5 };
  yield "crt";

  // ---------- Flachbildschirm (ALT, aus migration.js): Fuß, Hals, Schirm (Halt mit, e 0 … .2) ----------
  F.part("neu", .03, .05);
  const foot = K.slab(R, XN - FW / 2, XN + FW / 2, ZFB + NH, ZFB, .04, b3(0), b3(.08) - b3(0), { col: METAL, top: METAL, walls: "lrb" });
  const neck = K.panel(foot, [XN - NW / 2, ZFB], [XN + NW / 2, ZFB], [0, 1], b3(.03), b3(.12) - b3(.03), Q, { over: .04 });
  K.P(neck, [[0, 0], [NW, 0], [NW, NH], [0, NH]], METAL, [.5, .5, 0, .5]);
  const scr = K.panel(neck, neck.uv(0, NH), neck.uv(NW, NH), [0, 1], b3(.08), b3(.2) - b3(.08), LEAN, { own: R, over: .3 });
  const uL = -SW / 2 + NW / 2, uR = SW / 2 + NW / 2;
  K.P(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]], FACE, [.5, 0, .5, .5, .5, .5]);
  const bezel = K.decal(Math.round(SW * PX), Math.round(SL * PX), (x, W, H) => {
    const k = W / SW, bz = BZB * k, X = (SW - DX) / 2 * k, Y = (SL - CH - DY) * k, w = DX * k, h = DY * k;
    x.fillStyle = ink(.84); rr(x, X - bz, Y - bz, w + 2 * bz, h + 2 * bz, bz * .5); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(X, Y, w, h);
  }, SW, SL, b3(.14), .03);
  K.onPanel(scr, bezel, U(0), SL / 2, -1);
  yield "flach";

  // ---------- Bildschirme: HTML am Halt, Textur unterwegs (migration-raum-schirme.js; ALT: Ablauf wie migration-schirme.js) ----------
  const kA = DW / ALT[fmt].W, kN = DX / NEU[fmt].W;
  const uvAlt = (px, py) => [ISX + px * kA, CHIN + DH - py * kA], uvNeu = (px, py) => [U(-DX / 2 + px * kN), CH + DY - py * kN];
  const S = schirme(K, {
    alt: { nd: crt.fr, u: ISX + DW / 2, v: CHIN + DH / 2, w: DW, h: DH },
    neu: { nd: scr, u: U(0), v: CH + DY / 2, w: DX, h: DY },
    plugAlt: 0, plugNeu: NEU[fmt].W / 2,
    an: { alt: [bAlt(0), bAlt(.1)], neu: [b3(.1), b3(.16)] }, textur: 1.5
  });
  yield "schirme";

  // ---------- Flug der Stücke (ALT, Halt mit): von der Druckseite im Röhrenmonitor in die Felder der Produktseite ----------
  const stuecke = stueckeFliegen(K, { crtFr: crt.fr, scr, uvAlt, uvNeu, kA, kN, fenster: { b1: BZ.alt, e: BZ.mit - BZ.alt }, lift: .03 });
  yield "stuecke";

  // ---------- Konstruktionsphase (ALT): Bleistiftspur auf den Flächen beider Geräte ----------
  F.spur({ tags: ["crt", "neu"], quiet: [crt.fr, scr], a: .3 });

  // Bauzustände des Rezepts gegen die der Szene prüfen (einmal, sobald die Haltepunkte da sind)
  K.post(() => { if (K.__mrGeprueft || !K.hz) return; K.__mrGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[migration-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });
  if (typeof window !== "undefined") window.__migrationRaum = { M, S, stuecke, texte };

  // ---------- Weg des Punktes (ALT; Tron: achsparallele Geraden und Viertelkreise): Wegpunkte aus migration-raum-masse.js weg() ----------
  // Wie migration.js, vorn um das Stück unter dem Plakat verlängert (Marke „satz“ auf der Lauflinie am rechten Ende der Überschrift).
  return {
    fov: 32, fovN: 44, track: 600,
    // Raster wie auf einer Schneidematte, zieht mit dem Anflug ein, verblasst vor dem Aufklappen
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: .004, wave: .0025, d: .04, out: .2 },
    // ohne Lesestellen (die Haltepunkte setzen die Kamera); die Schlüssel tragen nur den Bauzustand am Anfang und am Ende
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => { const W = tronWeg(wegPunkte(fmt, out, inn, M), { r: .3 }); if (W.fehler && W.fehler.length) warn("Tron-Weg: " + JSON.stringify(W.fehler)); return W; }, bHead: BZ.mit, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, texte }
  };
}
