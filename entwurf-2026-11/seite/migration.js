// Szene „migration“ (Szene 2 im Bogen „Leben einer Website“): Modernisierung und Migration, Beleg CASARO Textil. Drehbuch: konzept/drehbuecher/2-migration.md; Texte: inhalt/migration.js;
// Bildschirme: migration-schirme.js; Haltepunkte: werkzeug/haltepunkte/migration.mjs. Gehört der Szene migration (SZENENBAU.md, Parallelbau).
// Umbau 10.11.2026 (Eriks Auftrag, AUFTRAEGE-SZENEN.md Abschnitt E migration): echte Seiten des Druckkatalogs im Röhrenmonitor, echte Bildschirmfotos des Onlinekatalogs im Flachbildschirm,
// Lesetexte scharf im Typosystem (raumtext.js) auf Pulten, und die Flugidee: Stücke derselben Produktseite (Jersey Kissenbezüge, Seiten 46/47) lösen sich aus der Druckseite und landen
// in ihren Feldern auf der Produktseite des Onlinekatalogs; der Block „Blau“ mit den Nummern des Nachbarprodukts wird im Flug zur berichtigten Zeile.
//
// Vier Halte (Prinzip HALTEPUNKTE ZUERST, SZENENBAU.md):
//  1 satz  Überschrift „Modernisierung und Migration“ steht auf, Bastellinien beider Geräte zeichnen sich, der Leistungssatz druckt sich vorn auf den Bogen. Der Aufbau läuft auf dem Flug
//          in die Szene (Bauzustand b 0 → .12, kern.js bOf: „Flug in die Szene“), weil der erste Halt t 0 hat und dort keine Ereigniszeit hat.
//  2 alt   Röhrenmonitor klappt auf, der PDF-Betrachter zeigt den Umschlag, blättert zweimal (Doppelseiten 6–7, 46–47), zoomt auf den Block „Blau“ der Seite 47, der Zeiger kringelt die
//          drei falschen Artikelnummern rot ein. Lesetext auf einem Pult vor dem Gerät.
//  3 mit   Flachbildschirm klappt hoch (Produktseite mit leeren Feldern), sechs Stücke (Breitbild; hochkant drei) heben sich von der Druckseite ab, wenden sich (vorn Druck, hinten Onlinekatalog),
//          wandern hinüber und rasten in ihren Feldern ein. Lesetext auf einem Pult.
//  4 neu   Onlinekatalog (HTML): Katalogseite mit Suchfeld und Filtern, der Zeiger tippt die Artikelnummer ein, die Produktseite blendet ein, die Zeile Blau wird hervorgehoben; danach legt
//          sich der Röhrenmonitor flach und der Schlusstext druckt sich auf das Pult vor dem Flachbildschirm.
// Danach läuft der Punkt ohne Halt aus dem Fuß des Flachbildschirms (Marke „puls“, Zierfigur Treppe) zum Ausgang der Insel; die Schiene übernimmt.
// Breitbild: Röhrenmonitor links, Flachbildschirm rechts. Hochkant: hintereinander (Röhrenmonitor hinten, Flachbildschirm vorn), eigene Gerätemaße und Bildschirmentwürfe.
import { tronWeg } from "./tron.js";
import { raumtext, typo, AKZENT } from "./raumtext.js";
import { TEXTE as T, SCHIRM as SC, BILDER } from "./inhalt/migration.js";
import { migrationSchirme, altLage, altBar, neuBar, feldPx, FELDER, STUECKE, ALT, NEU, KRINGEL, kringel, malen } from "./migration-schirme.js";

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// Bauzustand b je Halt (Rezept: werkzeug/haltepunkte/migration.mjs, Feld b): satz .12, alt .30, mit .62, neu 1. Im Ereignis eines Halts läuft b gleichmäßig mit der Ereigniszeit e.
export const BZ = { satz: .12, alt: .30, mit: .62, neu: 1 };

// Bilder für die wandernden Stücke (dieselben Dateien wie die Bildschirme, bildschirm.js lädt sie für sich): nach dem Laden werden die Decals neu gezeichnet
const BILD = new Map();
function bild(src, cb) {
  let im = BILD.get(src);
  if (!im) { im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async"; im._cbs = [];          // crossOrigin: siehe bildschirm.js (Vorschau-Sandbox, sonst sperrt das Bild das Canvas) im.onload = () => { const l = im._cbs; im._cbs = []; for (const f of l) f(); }; im.src = new URL(src, import.meta.url).href; BILD.set(src, im); }
  if (im.complete && im.naturalWidth) cb(); else im._cbs.push(cb);
  return im;
}
const geladen = im => im.complete && im.naturalWidth > 0;

export default function (K) {
  const { F, R, V, Q, sm, mech, win, clamp, THREE, narrow: N } = K;
  const fmt = N ? "n" : "d";
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BODY = c3("#d7dadf"), FRONTC = c3("#cdd0d5"), FACE = c3("#f3f6fb"), METAL = c3("#d4d7dc"), PULT = c3("#f1f2f5");
  const e2b = (halt, prev, e) => BZ[prev] + (BZ[halt] - BZ[prev]) * e;           // Ereignisanteil e des Halts → Bauzustand
  const PRINT_L = .014;                                                          // Abstand der Drucke zur Fläche (kern.js, PRINT_LIFT)
  // Zeilenumbruch beim Bau (inhalt/migration.js: nur der Text ist Daten): Wörter so lange anfügen, wie die Zeile höchstens maxEm em breit ist
  const umbruch = (text, maxEm, o) => { const out = []; let cur = ""; for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; };
  const TEXT = { ...typo("text", { lh: 1.42 }) };
  // raumtext erst nach dem Bau anmelden (10.11.2026): raumtext() liest K.fx() sofort, und beim Einstieg per #s=migration baut der Kern die Szene, bevor fxMode in kern.js initialisiert ist
  // (ReferenceError, Wunsch an den Kern). Nach dem ersten gezeichneten Bild ist alles da.
  const spaet = []; let spaetDran = false;
  const raumtextSpaet = (pr, cfg) => { spaet.push([pr, cfg]); if (!spaetDran) { spaetDran = true; K.post(() => { while (spaet.length) { const [p, c] = spaet.shift(); try { raumtext(K, p, c); } catch (e) { console.error("migration raumtext:", e); } } }); } };

  // ---------- Maße ----------
  // Röhrenmonitor: Keilgehäuse (vorn hoch, hinten niedrig), Frontwand = Bildschirm mit Kinn. Die Anzeige hat das Seitenverhältnis der Entwurfsfläche (migration-schirme.js, ALT).
  // Hochkant steht er hochformatig (Erik 04.11.2026 zum Monitor der Eröffnung: am Handy hochkant statt verkleinertem Querformat).
  const CW = N ? 3.2 : 3.5, ISX = N ? .3 : .36, TOPI = .22, CHIN = N ? .8 : .76, DW = CW - 2 * ISX, DH = DW * ALT[fmt].H / ALT[fmt].W, CHT = TOPI + DH + CHIN, HB = N ? 1.6 : 1.5, DEP = N ? 2.4 : 1.8;
  const CX = N ? 0 : -2.6, X0 = CX - CW / 2, X1 = CX + CW / 2, ZF = N ? -2.6 : 1.2;
  // Flachbildschirm: Fuß, Hals, Schirm mit Kinn; der Schirm neigt sich zurück (LEAN), damit er am Halt „neu“ der Kamera von schräg oben zugewandt ist (Schrift im Bild ≥ 15 px)
  const XN = N ? 0 : 4.7, ZFB = N ? 3.2 : .25, NH = .8, NW = .34, FW = 1.5, DX = N ? 2.3 : 4.0, DY = DX * NEU[fmt].H / NEU[fmt].W, CH = N ? .45 : .5, BZB = .05, SW = DX + .2, SL = CH + DY + .08;
  const LEAN = N ? .5 : .35;                                                        // Breitbild flacher geneigt als vorher (.45): die Adresszeile oben am Schirm bleibt ≥ 15 px
  const U = x => x + NW / 2;
  // Überschrift, Leistungssatz: Lage auf dem Bogen
  const HZ = N ? 11.3 : 3.8, HCX = N ? 0 : -.6, HW = N ? 3.0 : 8.4;                      // Breitbild: Lettern weiter hinten (z 3,8), damit sie über dem Pult des Leistungssatzes frei stehen
  const SATZ = N ? { x: 0, z: 12.1, e: .2, b: 15 } : { x: -.6, z: 9.1, e: .33, b: 23 };   // Breitbild: Mitte z 9,1, damit der Satz (2,8 hoch) frei vor den stehenden Lettern (HZ 6,6) liegt und der Inhalt im Inselradius 15 bleibt (Unterkante z 10,5 + ctr 4,2)

  // ---------- Bogen ----------
  K.sheet(...(N ? [-5.5, 5.5, -11, 16] : [-8.4, 10.8, -6.6, 9.4]));

  // ---------- Überschrift: Lettern stehen aus dem Bogen auf (am Anflug), legen sich beim Aufklappen des Röhrenmonitors (Halt 2) zurück, ihr Abdruck bleibt ----------
  // Breitbild (Umbau 10.11.2026, Abnahme Erik): Überschrift und Leistungssatz stehen zusammen auf dem Pult des ersten Halts (ruhiges, geschlossenes Bild wie an den anderen Halten);
  // die Lettern aus dem Bogen gibt es nur noch hochkant.
  if (N) {
    const HEAD = T.ueberschrift[fmt], HE = HW / K.measure(HEAD, { font: "serif" }).tw;
    const head = K.word(HEAD, HE, HCX - HW / 2, HZ, .004, .01, { font: "serif", foot: 1, clock: "b", on: .004, over: .05, align: "center",
      imprint: { fill: "#edeff5", col: "#c9cbd1", line: 2.2, closeB: .01 } });
    head.node.dn = { t0: .125, d: .03 };
    head.sched = b => sm((b - .004) / .01) * (1 - sm((b - .14) / .02));
    raumtextSpaet(head, { halte: ["satz"] });
  }
  const TITEL = { ...typo("titel") };

  // ---------- Leistungssatz (Halt 1): Breitbild auf einem Pult vor den Lettern (PULTE, unten), hochkant als Druck flach auf dem Bogen; verblasst beim Aufklappen des Röhrenmonitors ----------
  // Flach liegender Text zeigt aus der Kamerahöhe des Halts (el 42°) die Fluchtung der senkrechten Striche: links der Mitte lehnen sie nach rechts, man liest es als Kursive (Belegbild
  // _pruefung/umbau-migration/kursiv-html.png, gleich in Textur und HTML). Ein der Kamera zugewandtes Pult hat das nicht.
  if (N) {
    const satz = K.print(umbruch(T.satz.text, SATZ.b, TEXT), SATZ.e, .055, { ...TEXT, align: "center", fade: .03, off: .14 });
    K.onFlat(R, satz, SATZ.x, SATZ.z);
    raumtextSpaet(satz, { halte: ["satz"] });
  }

  // ---------- Röhrenmonitor ----------
  F.part("crt", .016, .05);
  // Aufklappen im Ereignis des Halts „alt“ (e 0 … .3), Zurückklappen im Ereignis des Halts „neu“ (e .6 … .9)
  const crt = K.box(R, X0, X1, ZF, ZF - DEP, CHT, e2b("alt", "satz", 0), (BZ.alt - BZ.satz) * .3, { col: BODY, fcol: FRONTC, hf: CHT, hb: HB, over: .05 });
  const PX = 300;
  const glass = K.decal(Math.round(CW * PX), Math.round(CHT * PX), (x, W, H) => {
    const k = W / CW;
    x.fillStyle = ink(.07); rr(x, (ISX - .11) * k, (TOPI - .11) * k, (DW + .22) * k, (DH + .22) * k, .2 * k); x.fill();
    x.strokeStyle = ink(.28); x.lineWidth = 3; rr(x, (ISX - .11) * k, (TOPI - .11) * k, (DW + .22) * k, (DH + .22) * k, .2 * k); x.stroke();
    x.fillStyle = "#3a3d42"; rr(x, ISX * k, TOPI * k, DW * k, DH * k, .1 * k); x.fill();
    x.strokeStyle = ink(.6); x.lineWidth = 4; rr(x, ISX * k, TOPI * k, DW * k, DH * k, .1 * k); x.stroke();
    x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 5; x.lineCap = "round";
    x.beginPath(); x.arc((ISX + .3) * k, (TOPI + .3) * k, .18 * k, Math.PI * 1.05, Math.PI * 1.5); x.stroke();
    const cy = (CHT - CHIN / 2) * k;
    for (const cx of [CW - .55, CW - .3]) {
      x.strokeStyle = ink(.5); x.lineWidth = 3.5; x.beginPath(); x.arc(cx * k, cy, .1 * k, 0, Math.PI * 2); x.stroke();
      x.lineWidth = 3; x.beginPath(); x.moveTo(cx * k, cy - .02 * k); x.lineTo(cx * k + .035 * k, cy - .075 * k); x.stroke();
    }
    x.strokeStyle = ink(.26); x.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo((CW - .67 + i * .12) * k, cy + .19 * k); x.lineTo((CW - .67 + i * .12) * k, cy + .25 * k); x.stroke(); }
  }, CW, CHT, -1);
  K.onPanel(crt.fr, glass, CW / 2, CHT / 2, -1);
  const vent = K.decal(Math.round(CW * PX), Math.round(crt.topL * PX), (x, W) => {
    const k = W / CW; x.strokeStyle = ink(.3); x.lineWidth = 3.5; x.lineCap = "round";
    for (let r = 0; r < 7; r++) {
      const y = (crt.topL - .4 - r * .14) * k;
      for (const [a, b] of [[.45, 1.5], [CW - 1.5, CW - .45]]) { x.beginPath(); x.moveTo(a * k, y); x.lineTo(b * k, y); x.stroke(); }
    }
  }, CW, crt.topL, -1);
  K.onPanel(crt.top, vent, CW / 2, crt.topL / 2, -1);
  // Zurücklegen (Halt 4, e .6 … .9): Rückwand zuerst, dann Deckel, Seiten, zuletzt die Frontwand (sie liegt dann mit der Innenseite nach oben vor dem Gerät)
  const DN = e2b("neu", "mit", .6), DD = (BZ.neu - BZ.mit) * .1;
  crt.bk.dn = { t0: DN, d: DD }; crt.top.dn = { t0: DN + DD * .4, d: DD }; crt.lf.dn = { t0: DN + DD * .55, d: DD }; crt.rt.dn = { t0: DN + DD * .65, d: DD };
  crt.fr.dn = { t0: DN + DD * 1.1, d: DD * 1.5 };

  // ---------- Flachbildschirm: Fuß, Hals, Schirm (Halt 3, e 0 … .2) ----------
  F.part("neu", .03, .05);
  const b3 = e => e2b("mit", "alt", e);
  const foot = K.slab(R, XN - FW / 2, XN + FW / 2, ZFB + NH, ZFB, .04, b3(0), b3(.08) - b3(0), { col: METAL, top: METAL, walls: "lrb" });
  const neck = K.panel(foot, [XN - NW / 2, ZFB], [XN + NW / 2, ZFB], [0, 1], b3(.03), b3(.12) - b3(.03), Q, { over: .04 });
  K.P(neck, [[0, 0], [NW, 0], [NW, NH], [0, NH]], METAL, [.5, .5, 0, .5]);
  const scr = K.panel(neck, neck.uv(0, NH), neck.uv(NW, NH), [0, 1], b3(.08), b3(.2) - b3(.08), LEAN, { own: R, over: .3 });
  const uL = -SW / 2 + NW / 2, uR = SW / 2 + NW / 2;
  K.P(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]], FACE, [.5, 0, .5, .5, .5, .5]);
  const PXU = 300;
  const bezel = K.decal(Math.round(SW * PXU), Math.round(SL * PXU), (x, W, H) => {
    const k = W / SW, bz = BZB * k, X = (SW - DX) / 2 * k, Y = (SL - CH - DY) * k, w = DX * k, h = DY * k;
    x.fillStyle = ink(.84); rr(x, X - bz, Y - bz, w + 2 * bz, h + 2 * bz, bz * .5); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(X, Y, w, h);
  }, SW, SL, b3(.14), .03);
  K.onPanel(scr, bezel, U(0), SL / 2, -1);

  // ---------- Lesetexte auf Pulten (Halte alt, mit, neu) ----------
  // Pult: ein Streifen aus dem Bogen, Scharnier an seiner Unterkante, liegt in Ruhe davor (+z) und stellt sich über die Senkrechte hinaus zurückgeneigt auf (lean): die Schrift steht der Kamera
  // des Halts zugewandt. Es legt sich wieder, wenn der nächste Text an anderer Stelle steht. Hochkant trägt ein Pult vor dem Flachbildschirm nacheinander die Texte der Halte mit und neu, im
  // Breitbild das Pult der Fahrt mit ebenso. Text im Typosystem (Inter), linksbündig mit einem kurzen Akzentstrich darüber; am Halt als HTML scharf (raumtext.js).
  const bAlt = e => e2b("alt", "satz", e), bNeu = e => e2b("neu", "mit", e);
  const PULTE = N ? [
    { x0: -1.2, x1: 1.2, z: 1.35, h: 2.2, lean: .35, auf: bAlt(.3), d: (BZ.alt - BZ.satz) * .12, ab: b3(.02), texte: [{ halt: "alt", text: T.alt.text, e: .135, b: 16.4 }] },
    { x0: -1.3, x1: 1.3, z: 7.8, h: 2.1, lean: .9, auf: b3(.25), d: (BZ.mit - BZ.alt) * .08, ab: bNeu(.02), texte: [{ halt: "mit", text: T.mit.text, e: .14, b: 17.2 }] },
    { x0: -1.3, x1: 1.3, z: 5.6, h: 2.5, lean: .42, auf: bNeu(.62), d: (BZ.neu - BZ.mit) * .08, ab: null, texte: [{ halt: "neu", text: T.neu.text, e: .14, b: 17.2, an: bNeu(.9) }] }
  ] : [
    // Leistungssatz: Pult vor den Lettern, der Kamera des Halts (el 42°) zugewandt (lean .73); stellt sich auf dem Anflug auf und legt sich, wenn der Röhrenmonitor aufklappt
    // Überschrift (Georgia) oben, Akzentstrich, Leistungssatz darunter; der Kamera des Halts (el 42°) zugewandt (lean .73) verdeckt das Pult die flach liegenden Teile dahinter (z 3,3 … 5,8)
    { x0: -4.4, x1: 3.4, z: 7.8, h: 3.0, lean: .73, auf: .055, d: .03, ab: BZ.satz, texte: [
      { halt: "satz", text: T.ueberschrift.d[0], e: .4, b: 30, mitte: true, titel: true },
      { halt: "satz", text: T.satz.text, e: .24, b: 25, mitte: true }], stapel: .22 },
    { x0: -4.7, x1: -.5, z: 4.2, h: .95, lean: .2, auf: bAlt(.3), d: (BZ.alt - BZ.satz) * .12, ab: b3(.02), texte: [{ halt: "alt", text: T.alt.text, e: .1, b: 40 }] },
    // trägt nacheinander die Texte der Halte mit und neu
    // Schrift größer als auf dem Pult links: der Halt „mit“ rahmt beide Geräte (11,9 Einheiten breit), der Halt „neu“ den hohen Flachbildschirm; Soll ≥ 15 px auch bei 1366 × 768
    { x0: 1.9, x1: 7.3, z: 4.2, h: 2.0, lean: .75, auf: b3(.25), d: (BZ.mit - BZ.alt) * .08, ab: null, texte: [{ halt: "mit", text: T.mit.text, e: .2, b: 26, aus: bNeu(.02) }, { halt: "neu", text: T.neu.text, e: .16, b: 32.5, an: bNeu(.9) }] }
  ];
  F.part("pulte", .02, .04);
  for (const P of PULTE) {
    const L = P.x1 - P.x0, nd = K.panel(R, [P.x0, P.z], [P.x1, P.z], [0, 1], P.auf, P.d, Q + P.lean, { over: .03 });
    if (P.ab !== null) nd.dn = { t0: P.ab, d: P.d };
    K.P(nd, [[0, 0], [L, 0], [L, P.h], [0, P.h]], PULT, .5);
    // Drucke zuerst setzen (ihre Höhe steht erst dann fest); P.stapel: die Texte stehen untereinander mit diesem Abstand, oben und unten derselbe Rand (nichts läuft über die Tafel)
    const drucke = P.texte.map(X => {
      const on = X.an !== undefined ? X.an : P.auf + P.d * .9, off = X.aus !== undefined ? X.aus : P.ab !== null ? P.ab : undefined;
      const TY = X.titel ? TITEL : TEXT, zeilen = umbruch(X.text, X.b, TY);
      return { X, on, off, pr: K.print(zeilen, X.e, on, { ...TY, align: X.mitte ? "center" : "left", fade: .02, ...(off !== undefined ? { off } : {}) }) };
    });
    let vOben = null;
    if (P.stapel !== undefined) { const ges = drucke.reduce((a, q) => a + q.pr.h, 0) + P.stapel * (drucke.length - 1); vOben = P.h - (P.h - ges) / 2; if (ges > P.h - .2) console.warn("migration: Texte höher als das Pult", ges.toFixed(2), P.h); }
    for (const { X, on, off, pr } of drucke) {
      let vC = P.h / 2;
      if (vOben !== null) { vC = vOben - pr.h / 2; vOben -= pr.h + P.stapel; }
      // Text mittig auf dem Pult (oder gestapelt); der Akzentstrich sitzt über der ersten Zeile am linken Textrand (bei mittigem Satz über der Mitte), die Überschrift hat keinen
      K.onPanel(nd, pr, L / 2, vC, -1);
      if (!X.titel) {
        const strich = K.decal(240, 12, (x, W, H) => { x.fillStyle = AKZENT; x.fillRect(0, 0, W, H); }, X.e * 1.6, X.e * .07, on, .02);
        if (off !== undefined) strich.off = off;
        K.onPanel(nd, strich, X.mitte ? L / 2 : L / 2 - pr.w / 2 + pr.t.padX * X.e + X.e * .8, vC + pr.h / 2 - pr.t.padY * X.e + X.e * (X.mitte ? .4 : .22), -1, null, PRINT_L + .001);
      }
      raumtextSpaet(pr, { halte: [X.halt] });
    }
  }

  // ---------- Bildschirme: HTML am Halt, Textur unterwegs (migration-schirme.js) ----------
  const crtPlugX = X0 - .06;                  // Stecker an der linken unteren Ecke der Frontwand (außerhalb des Bereichs, den die Wände beim Auf- und Zuklappen überstreichen)
  const S = migrationSchirme(K, {
    alt: { nd: crt.fr, u: ISX + DW / 2, v: CHIN + DH / 2, w: DW, h: DH },
    neu: { nd: scr, u: U(0), v: CH + DY / 2, w: DX, h: DY },
    plugAlt: 0, plugNeu: NEU[fmt].W / 2
  });

  // ---------- Stücke: heben sich von der Druckseite ab, wenden sich (vorn Druck, hinten Onlinekatalog), wandern hinüber und rasten in ihren Feldern ein (Halt 3) ----------
  // Je Stück zwei Decals Rücken an Rücken, Lage aus Ankern an der Frontwand des Röhrenmonitors (Seite im Betrachter, ohne Zoom) bzw. am Flachbildschirm (Feld auf der Produktseite, F.attach).
  // Flugbahn: weg vom Bildschirm und etwas nach oben, Wendung in der Mitte, kleines Überschwingen beim Einrasten. Das Feld auf dem Flachbildschirm ist bis zur Landung mit einem weißen
  // Deckblatt (Decal) abgedeckt; die Textur darunter ändert sich nie. Danach ist das Stück fort und das Bildschirmfoto zeigt dieselbe Stelle.
  const LIFT = .03, AL = altLage(fmt), kA = DW / ALT[fmt].W, kN = DX / NEU[fmt].W;
  const poseOf = (nd, u, v) => { const o = new THREE.Object3D(); F.attach(nd, o, nd.uv(u, v), nd.n, -1, LIFT); return o; };
  const uvAlt = (px, py) => [ISX + px * kA, CHIN + DH - py * kA], uvNeu = (px, py) => [U(-DX / 2 + px * kN), CH + DY - py * kN];
  const seiteRect = n => (fmt === "d" && n % 2 === 0) ? AL.l : AL.r;                      // Lage der Seite n im Betrachter (ohne Zoom): links gerade, rechts ungerade; hochkant immer rechts
  const SCHRITT = N ? { anthrazit: .3, blau: .5, bar: .7 } : { band: .22, kopf: .31, bild: .4, karten: .49, text: .58, blau: .67, bar: .78 }, FD = N ? .17 : .17;
  const BEW = N ? { hover: .5, rise: 1.0 } : { hover: 1.1, rise: 1.7 };          // Breitbild: höher und weiter zur Kamera, damit die Stücke im weiten Bild des Halts „mit“ zu sehen sind
  const SEITE = N ? -1.6 : 0;               // hochkant schwenken die Stücke zur Seite aus (links; der Weg des Punktes liegt rechts)
  const tmp = { pa: new THREE.Vector3(), pb: new THREE.Vector3(), qa: new THREE.Quaternion(), qb: new THREE.Quaternion(), s: new THREE.Vector3(), q: new THREE.Quaternion(), p: new THREE.Vector3(), n: new THREE.Vector3() };
  const flipY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  const neuZeichnen = pr => { const cv = pr.mk(pr.sc); pr.map.image = cv; pr.map.needsUpdate = true; };
  // Decal aus einem Bildausschnitt (Bild-px sx, sy, sw, sh), dazu optional eine Zeichnung (fn) darüber; wird nach dem Laden des Bildes neu gezeichnet
  const bildDecal = (src, sx, sy, sw, sh, w, h, fn) => {
    let pr = null;
    const im = bild(src, () => { if (pr) neuZeichnen(pr); });
    pr = K.decal(Math.round(Math.max(64, Math.min(1024, sw))), Math.round(Math.max(64, Math.min(1024, sh))), (x, W, H) => {
      if (geladen(im)) { x.imageSmoothingQuality = "high"; x.drawImage(im, sx, sy, sw, sh, 0, 0, W, H); } else { x.fillStyle = "#f3f1ea"; x.fillRect(0, 0, W, H); }
      if (fn) fn(x, W, H);
    }, w, h, -1);
    if (geladen(im)) neuZeichnen(pr);
    return pr;
  };
  const stuecke = [...STUECKE[fmt].map(s => ({ ...s })), { key: "bar" }];
  const decks = {};
  for (const st of stuecke) {
    let A, B, rA, rB;
    if (st.key === "bar") {
      rA = { x: 0, y: 0, w: ALT[fmt].W, h: ALT[fmt].bar }; rB = { x: 0, y: 0, w: NEU[fmt].W, h: NEU[fmt].bar };
      const sc = 3, lab = SC.pdfSeite[fmt][2];
      A = K.decal(Math.round(rA.w * sc), Math.round(rA.h * sc), (x, W, H) => { x.save(); x.scale(W / rA.w, H / rA.h); malen(x, altBar(fmt, lab)); x.restore(); }, rA.w * kA, rA.h * kA, -1);
      B = K.decal(Math.round(rB.w * sc), Math.round(rB.h * sc), (x, W, H) => { x.save(); x.scale(W / rB.w, H / rB.h); malen(x, neuBar(fmt)); x.restore(); }, rB.w * kN, rB.h * kN, -1);
    } else {
      const R0 = seiteRect(st.seite), v = st.von;
      rA = { x: R0.x + v[0] * R0.w, y: R0.y + v[1] * R0.h, w: (v[2] - v[0]) * R0.w, h: (v[3] - v[1]) * R0.h };
      rB = feldPx(fmt, st.key);
      const srcA = BILDER.seiten[st.seite], imA = bild(srcA, () => {}), srcB = BILDER.produkt[fmt];
      // Vorderseite: Ausschnitt der Druckseite (Bild-px aus den Anteilen); beim Block „Blau“ dazu der rote Kringel um die drei Nummern
      const zeichne = st.key === "blau" ? (x, W, H) => {
        const k = kringel((KRINGEL.cx - v[0]) / (v[2] - v[0]) * W, (KRINGEL.cy - v[1]) / (v[3] - v[1]) * H, KRINGEL.rx / (v[2] - v[0]) * W, KRINGEL.ry / (v[3] - v[1]) * H, 2);
        x.strokeStyle = "#d40235"; x.lineWidth = Math.max(1.5, W * .006); x.lineCap = "round"; x.globalAlpha = .9; x.stroke(new Path2D(k.d));
      } : null;
      const mk = () => { const nw = imA.naturalWidth || 2098, nh = imA.naturalHeight || 2977; return [v[0] * nw, v[1] * nh, (v[2] - v[0]) * nw, (v[3] - v[1]) * nh]; };
      // Bildmaße erst nach dem Laden bekannt: der Ausschnitt wird beim Zeichnen gerechnet
      A = K.decal(Math.round(Math.max(64, Math.min(1024, rA.w * 3))), Math.round(Math.max(64, Math.min(1024, rA.h * 3))), (x, W, H) => {
        if (geladen(imA)) { const [sx, sy, sw, sh] = mk(); x.imageSmoothingQuality = "high"; x.drawImage(imA, sx, sy, sw, sh, 0, 0, W, H); } else { x.fillStyle = "#f3f1ea"; x.fillRect(0, 0, W, H); }
        if (zeichne) zeichne(x, W, H);
      }, rA.w * kA, rA.h * kA, -1);
      bild(srcA, () => neuZeichnen(A));
      // Rückseite: dasselbe Feld aus dem Bildschirmfoto der Produktseite (Bild-px, FELDER)
      const Fr = FELDER[fmt][st.key];
      B = bildDecal(srcB, Fr[0], Fr[1], Fr[2] - Fr[0], Fr[3] - Fr[1], rB.w * kN, rB.h * kN, null);
    }
    const g = new THREE.Group();
    A.mesh.position.z = .004; B.mesh.rotation.y = Math.PI; B.mesh.position.z = -.004;
    A.mesh.renderOrder = B.mesh.renderOrder = 4;                   // nach den Bildschirmen (renderOrder 3), die ohne Tiefe gezeichnet werden
    g.add(A.mesh, B.mesh); K.add(g);
    const poseA = poseOf(crt.fr, ...uvAlt(rA.x + rA.w / 2, rA.y + rA.h / 2)), poseB = poseOf(scr, ...uvNeu(rB.x + rB.w / 2, rB.y + rB.h / 2));
    const t0 = b3(SCHRITT[st.key]), d = b3(SCHRITT[st.key] + FD) - t0, { hover, rise } = BEW;
    const wA = rA.w * kA, hA = rA.h * kA, wN = rB.w * kN, hN = rB.h * kN;
    const dabei = b => { const k = win(b, t0, d); return k > 0 && k < 1 ? 1 : 0; };
    A.sched = B.sched = dabei;
    // Deckblatt über dem Feld auf dem Flachbildschirm (ohne die Leiste: sie ist Chrom und steht ohnehin), verschwindet mit der Landung
    if (st.key !== "bar") {
      const deck = K.decal(256, Math.max(8, Math.round(256 * rB.h / rB.w)), (x, W, H) => { x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(48,48,51,.14)"; x.lineWidth = 2; x.strokeRect(1, 1, W - 2, H - 2); }, wN + .01, hN + .01, -1);
      deck.mesh.renderOrder = 4;
      K.onPanel(scr, deck, ...uvNeu(rB.x + rB.w / 2, rB.y + rB.h / 2), -1, null, LIFT * .8);
      deck.sched = b => sm((b - b3(.14)) / .03) * (1 - sm((b - (t0 + d * .96)) / (d * .08)));
      decks[st.key] = deck;
    }
    K.anim(b => {
      g.visible = dabei(b) > 0;
      if (!g.visible) return;
      poseA.matrix.decompose(tmp.pa, tmp.qa, tmp.s); poseB.matrix.decompose(tmp.pb, tmp.qb, tmp.s);
      const k = win(b, t0, d), e = mech(k, .01), ka = clamp(k / .8, 0, 1), kr = sm(clamp((k - .08) / .62, 0, 1));
      tmp.q.copy(tmp.qa).slerp(tmp.qb.clone().multiply(flipY), kr);
      tmp.p.lerpVectors(tmp.pa, tmp.pb, e);
      tmp.n.set(0, 0, 1).applyQuaternion(tmp.qa);
      const arc = Math.sin(Math.PI * ka);
      tmp.p.addScaledVector(tmp.n, hover * arc).y += rise * arc; tmp.p.x += SEITE * arc;
      g.position.copy(tmp.p); g.quaternion.copy(tmp.q);
      // Größe: vorn Druck → Feld, hinten Feld (Rücken an Rücken gleich groß, beim Wenden kein Sprung)
      A.mesh.scale.set(1 + (wN / wA - 1) * kr, 1 + (hN / hA - 1) * kr, 1); B.mesh.scale.set(wA / wN + (1 - wA / wN) * kr, hA / hN + (1 - hA / hN) * kr, 1);
    });
  }
  // ---------- Konstruktionsphase: Gerüst beider Geräte im Raum (Halt 1, auf dem Anflug), Bleistiftspur auf den Flächen ----------
  // Kein Gerüst mehr (Abnahme Erik 10.11.2026: die Drahtgitterrahmen um das Pult des ersten Halts wirkten wie nicht gebaute Teile); die Bleistiftspur auf den Flächen bleibt
  F.spur({ tags: ["crt", "neu"], quiet: [crt.fr, scr], a: .3 });

  // ---------- Weg des Punktes (Tron: achsparallele Geraden und Viertelkreise, Radius ≥ TRON.R_MIN), auf der Kameraseite ----------
  // Eintritt im Eingang der Insel (start „eingang“, erste Strecke −z), am Rand an Überschrift, Satz und Pulten vorbei bis an die Scharnierkante des Röhrenmonitors, an ihr entlang zum
  // Stecker unten an der Frontwand (im Gerät ist der Punkt der Zeiger), Austritt rechts am Gehäuserand, an der Scharnierkante weiter (Breitbild) bzw. rechts nach vorn (hochkant) zum Fuß
  // des Flachbildschirms, Stecker; nach Halt 4 als Datenimpuls aus dem Fuß (Marke „puls“), Zierfigur Treppe auf dem Bogen, zum Ausgang der Insel.
  const c0 = .035, RB = .5, RH = .15, zL = ZF + c0, yIn = .3;
  const WEG = (out, inn) => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
    const xi = inn[0], zi = inn[1], xo = out[0];
    // Breitbild: Eingang links, gerade nach hinten bis an die Scharnierkante. Hochkant: Eingang mittig vor dem Satz, dort links herum in die Gasse x −2,4.
    const vor = N ? [w(xi, c0, zi, { name: "eingang" }), w(xi, c0, 13.6, { r: RB }), w(-2.4, c0, 13.6, { r: RB }), w(-2.4, c0, zL, { r: RB })]
      : [w(xi, c0, zi, { name: "eingang" }), w(xi, c0, zL, { r: RB })];
    const A = [...vor, w(crtPlugX, c0, zL, { r: RH }), w(crtPlugX, yIn, zL, { name: "alt_in", aus: true, r: .09 }),
      w(X1 + .2, yIn, zL, { name: "alt_aus", an: true, r: .09 }), w(X1 + .2, c0, zL, { r: .09 })];
    if (!N) {
      // links am liegenden Schirm vorbei (zwischen ihm und dem Bereich, den die rechte Seitenwand des Röhrenmonitors beim Klappen überstreicht), hinter seinem Scharnier in den Fuß; Austritt rechts
      const zm = ZFB + NH / 2, xl = XN - SW / 2 - .06, xs = XN + FW / 2 + .06;
      return [...A, w(xl, c0, zL, { r: .15 }), w(xl, c0, zm, { r: .15 }), w(XN - FW / 2 - .05, c0, zm, { name: "mit_in", aus: true }), w(xs, c0, zm, { name: "puls", an: true }),
        w(xs + .8, c0, zm, { r: .2 }), w(xs + .8, c0, .15, { r: .2 }), w(xs + 1.4, c0, .15, { r: .2 }), w(xs + 1.4, c0, -.35, { r: .2 }), w(xo, c0, -.35, { r: RB }), w(xo, c0, out[1], { name: "ende" })];
    }
    const xr = 2.4, zm = ZFB + NH / 2, zv = ZFB + NH + .06;
    return [...A, w(xr, c0, zL, { r: RB }), w(xr, c0, zm, { r: RB }), w(FW / 2 + .03, c0, zm, { name: "mit_in", aus: true }), w(XN, c0, zm, { r: .1 }), w(XN, c0, zv, { name: "puls", an: true }),
      w(XN, c0, 4.35, { r: .2 }), w(2.8, c0, 4.35, { r: .2 }), w(2.8, c0, 3.95, { r: .2 }), w(3.6, c0, 3.95, { r: .2 }), w(3.6, c0, 3.55, { r: .2 }), w(xo, c0, 3.55, { r: RB }), w(xo, c0, out[1], { name: "ende" })];
  };

  return {
    fov: 32, fovN: 44,
    // Raster wie auf einer Schneidematte, zieht mit dem Anflug ein, verblasst vor dem Aufklappen
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: .004, wave: .0025, d: .04, out: .2 },
    // ohne Lesestellen (die Haltepunkte setzen die Kamera); die Schlüssel tragen nur den Bauzustand am Anfang und am Ende
    stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: BZ.mit, start: "eingang" }
  };
}
