// Szene „neuewebsite“ (Szene 1 im Bogen „Leben einer Website“, Drehbuch konzept/drehbuecher/1-neue-website.md): eine Wand aus Geräten mit drei echten, laufenden Websites, die Erik gebaut hat.
// Bestand: platzhalter.js (Funktion ausserdem, „Wand aus Geräten“; bleibt unverändert liegen): Rückwand, Ablage, Front, Geräte (Maße SPEC), Druck von Titel, Satz und Adresse auf der Front,
// verlinken() für klickbare Drucke. Nach dem Muster der Eröffnung (SZENENBAU.md): Haltepunkte (Rezept werkzeug/haltepunkte/neuewebsite.mjs), Tron-Weg, Ereignisse bei Ankunft,
// Bildschirmfotos als echtes HTML am Halt (bildschirm.js), Text im Typosystem mit scharfem HTML am Halt (raumtext.js).
//
// Halte: eingang (Durchflug, Stellung der Schiene), wand (Wand, Ablage, Front und die drei Geräte mit ihren Bildschirmfotos haben sich in der Fahrt dorthin aufgebaut, also schon im
// Überflug aus der Eröffnung; im Ereignis erscheinen Eyebrow „Neue Website“ und Leistungssatz auf der Rückwand), onkologie (Monitor), soundhealing (Laptop), baeckerei (Handy), ausgang (Durchflug, Übergabe an die Migration).
// Je Gerät: im Ereignis seines Halts erscheinen Titel, kurze Akzentlinie, Satz und Adresse auf der Front (Typografie der bisherigen jan-erik-andersen.de: Georgia, Inter, Akzent #A83A3A). Text und Bildschirmfoto bleiben danach stehen (Erik, 10.11.2026); die Geräte stehen so weit auseinander,
// dass am Halt eines Geräts vom Nachbarn nichts angeschnitten im Bild liegt (neuewebsite-schirme.js, PITCH). Der Leistungssatz steht nur am Halt „wand“ (an den Geräten läge er oben angeschnitten).
// Alles folgt aus dem Bauzustand b (kern.js, haltTimeline: in der Fahrt mit aufbau und im Ereignis läuft b) bzw. aus K.szT und K.hz: Zurückscrollen spult zurück, nichts hängt an einer eigenen Uhr.
// Aufbau in kleinen Schritten (Generator, yield je Teil; kern.js buildG).
//
// Weg des Punktes (Tron, tron.js): vom Eingang der Insel in −z bis vor die Mitte der Wand (Halt wand, gut vier Einheiten vor der Front), dann als Kehre nach links und zurück in die Spur vor
// der Front, in +x an den drei Geräten entlang (der Punkt steht unter der Front wie ein Lesezeichen, nie im Gerät), hinter dem rechten Ende der Wand nach hinten und zum Ausgang der Insel.
// Die Kehre liegt so weit vorn, dass Anfahrt und Kehre an den Geräte-Halten unter dem Bildrand bleiben (sonst liefe die Linie dort durch Bildmitte, Knöpfe und Fußzeile).
//
// Texte: inhalt/neuewebsite.js. Maße und Zeiten: neuewebsite-schirme.js (gemeinsam mit dem Rezept). Gehört der Szene neuewebsite (SZENENBAU.md, Parallelbau).
import { keyboard } from "./zeichnungen.js";
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { raumtext, typo, typoZeilen, AKZENT } from "./raumtext.js";
import { masse, BAU, WAND_BAU, EREIGNIS, schirmLayout, SCHIRM } from "./neuewebsite-schirme.js";
import { KOPF, WAND, PROJEKTE, LINK_LABEL } from "./inhalt/neuewebsite.js";

const ink = a => `rgba(48,48,51,${a})`;
const SCR = "#3a3a3e";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const teil = (e, a, b) => { const x = cl((e - a) / Math.max(1e-6, b - a)); return x * x * (3 - 2 * x); };

// Klickbarer Druck bzw. Bildschirm (wie platzhalter.js): Adresse in userData.href, Raycast und Zeiger übernimmt kern.js (K.link)
function verlinken(K, pr, href) { if (!pr || !href) return pr; pr.mesh.userData.href = href; return K.link(pr, href); }

// Reihenfolge der Halte; Halt j läuft im Ereignis von BAU[vorher] auf BAU[j]
const ORD = ["eingang", "wand", "onkologie", "soundhealing", "baeckerei", "ausgang"];
const NAMEN = ["onkologie", "soundhealing", "baeckerei"];
// Fenster b 0 … .3 (Aufbau der Wand in der Fahrt zum Halt „wand“, Leistungssatz im Ereignis), Anteil u 0 … 1 (WAND_BAU)
const bw = u => BAU.wand * u, dw = (u0, u1) => BAU.wand * (u1 - u0);
// Halt eines Geräts: b zum Anteil x seines Ereignisses
const bAm = (n, x) => { const b0 = BAU[ORD[ORD.indexOf(n) - 1]], b1 = BAU[n]; return b0 + (b1 - b0) * cl(x); };

export default function* (K) {
  const { F, R, Q, THREE, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), Fr = M.F, WB = WAND_BAU;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // Geräte als Papiergeräte: Körper im Papierton, Rahmen und Anzeige als Druck auf der Vorderseite
  const WALLC = c3("#e4e7ec"), SHELFC = c3("#e0e3e8"), FRONTC = c3("#eceff4"), GERC = c3("#d8dbe1"), LAPC = c3("#dee1e6"), STEMC = c3("#c1c4c9");
  const { X0, WL, ZW, DS, HF, HW, cxs, c0, zL, zA, z1, xL, xR } = M;

  // ---------- Bogen unter der Szene ----------
  const BZ0 = ZW - HW - 1.0, BZ1 = z1 + 1.2;
  K.sheet(X0 - .9, -X0 + .9, BZ0, BZ1, "#f5f8fd");

  // ---------- Wand: Rückwand, Ablage (klappt aus der Rückwand nach vorn), Front (klappt von der Ablage zum Boden); baut sich in der Fahrt zum Halt „wand“ auf ----------
  F.part("nw-wand", bw(WB.wand[0]), dw(WB.wand[0], WB.wand[0] + .12));
  const wall = K.panel(R, [X0, ZW], [-X0, ZW], [0, -1], bw(WB.wand[0] + .06), dw(WB.wand[0] + .06, WB.wand[1]), Q, { over: .02 });
  K.rect(wall, 0, 0, WL, HW, WALLC, .5);
  const shelf = K.panel(wall, wall.uv(0, HF), wall.uv(WL, HF), [0, 1], bw(WB.shelf[0]), dw(...WB.shelf), Q, { over: 0 });
  K.rect(shelf, 0, 0, WL, DS, SHELFC, .5);
  const front = K.panel(shelf, shelf.uv(0, DS), shelf.uv(WL, DS), [0, 1], bw(WB.front[0]), dw(...WB.front), -Q, { over: 0 });
  K.rect(front, 0, 0, WL, HF, FRONTC, .5);
  yield "wand";

  // Satz umbrechen (Breite in em des Drucks), gemessen in der Schrift des Drucks (Typosystem)
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };

  // Leistungssatz: erscheint im Ereignis (b), steht in der Ruhe und blendet in der Fahrt zum nächsten Halt aus (Anteil .05 bis .35 der Fahrt); zurückgescrollt kehrt sich alles um (K.szT, K.hz)
  function nurAmHalt(pr, halt) {
    const on = pr.on, fd = pr.fade;
    pr.sched = b => {
      const S = K.hz && K.hz.stops, t = K.szT, ein = on < 0 ? 1 : cl((b - on) / fd) ** 2 * (3 - 2 * cl((b - on) / fd));
      if (!S) return ein;
      const j = S.findIndex(q => q.name === halt), q = S[j], n2 = S[j + 1];
      if (!q || !n2 || t <= q.ru) return ein;
      return ein * (1 - teil((t - q.ru) / Math.max(1e-6, n2.an - q.ru), .05, .35));
    };
    return pr;
  }
  // Leistungssatz auf der Rückwand, über den Geräten (Typosystem „titel“), scharfes HTML am Halt „wand“
  const oW = typo("titel", { align: "center", lh: Fr.lhW });
  const wZ = umbruch(WAND, Fr.wandBreite / Fr.eW, oW);
  if (wZ.length !== Fr.wandZeilen) console.warn(`[neuewebsite] Leistungssatz ${wZ.length} statt ${Fr.wandZeilen} Zeilen (${fmt}); Maße in neuewebsite-schirme.js anpassen`);
  const satzW = K.print(wZ, Fr.eW, bw(WB.satz[0]), { ...oW, fade: dw(...WB.satz), grp: "nw-wand" });
  K.onPanel(wall, satzW, WL / 2, M.wandY0 + satzW.h / 2, 1, [0, -1], .004);
  nurAmHalt(satzW, "wand");
  raumtext(K, satzW, { halte: ["wand"] });
  // Eyebrow über dem Leistungssatz: Szenentitel in Versalien mit rotem Punkt (Typosystem „eyebrow“), erscheint kurz vor dem Satz
  const kopfW = K.print(typoZeilen("eyebrow", [KOPF]), Fr.eE, bw(WB.kopf[0]), { ...typo("eyebrow", { align: "center" }), fade: dw(...WB.kopf), grp: "nw-wand" });
  K.onPanel(wall, kopfW, WL / 2, M.kopfY0 + kopfW.h / 2, 1, [0, -1], .004);
  nurAmHalt(kopfW, "wand");
  raumtext(K, kopfW, { halte: ["wand"] });
  // Bauzustand b der Szene für die Bildschirme (der Druck bekommt ihn je Bild über sched)
  let bJetzt = 0;
  { const s0 = satzW.sched; satzW.sched = b => { bJetzt = b; return s0(b); }; }
  yield "satz";

  // ---------- Text je Gerät auf der Front: Titel, Satz, Adresse (Link, neuer Tab); erscheint im Ereignis seines Halts und bleibt danach stehen ----------
  const ET = EREIGNIS.geraet.text;
  const oN = typo("titel", { align: "center" }), oS = typo("text", { align: "center", lh: Fr.lh }), oA = typo("link", { align: "center" });
  const items = [];
  for (let i = 0; i < PROJEKTE.length; i++) {
    const p = PROJEKTE[i], nm = NAMEN[i], on = bAm(nm, ET[0]), fade = bAm(nm, ET[1]) - on, grp = "nw-" + i;
    const name = K.print([p.titel], Fr.eN, on, { ...oN, fade, grp });
    const sz = umbruch(p.satz, Fr.breite / Fr.eS, oS);
    if (sz.length > Fr.zeilenMax) console.warn(`[neuewebsite] Satz ${p.id} ${sz.length} Zeilen (höchstens ${Fr.zeilenMax}, ${fmt})`);
    const satz = K.print(sz, Fr.eS, on, { ...oS, fade, grp });
    const adr = K.print([p.adresse], Fr.eA, on, { ...oA, fade, grp });
    // scharfes HTML am eigenen Halt und an den folgenden (dort steht der Text weiter)
    const halte = ORD.slice(ORD.indexOf(nm), ORD.length - 1);
    for (const pr of [name, satz, adr]) raumtext(K, pr, { halte });
    items.push({ p, nm, name, satz, adr, on, fade });
    yield "text";
  }
  const hBlock = it => it.name.h + it.satz.h + it.adr.h + Fr.gapN + Fr.gap;
  const hMax = Math.max(...items.map(hBlock));
  if (hMax + 2 * Fr.mT > HF + 1e-3) console.warn(`[neuewebsite] Text der Front ${hMax.toFixed(2)} höher als die Front ${HF} (${fmt})`);
  items.forEach((it, i) => {
    const u = cxs[i] - X0;
    let v = Fr.mT + (HF - 2 * Fr.mT - hBlock(it)) / 2, vAdr = 0;          // Block senkrecht mittig auf der Front
    for (const pr of [it.name, it.satz, it.adr]) {
      K.onPanel(front, pr, u, v + pr.h / 2, 1, [0, -1], .004);
      if (pr === it.adr) vAdr = v + pr.h / 2;
      if (pr === it.name) {
        // kurze Akzentlinie zwischen Titel und Satz (wie die Zierlinien der bisherigen Seite), mittig im Abstand gapN; erscheint mit dem Text
        const st = Fr.strich, strich = K.decal(256, 12, (x, Wp, Hp) => { x.fillStyle = AKZENT; x.fillRect(0, 0, Wp, Hp); }, st.w, st.h, it.on, it.fade);
        K.onPanel(front, strich, u, v + pr.h + Fr.gapN / 2, 1, [0, -1], .004);
        v += pr.h + Fr.gapN;
      } else v += pr.h + Fr.gap;
    }
    verlinken(K, it.adr, it.p.url);
    // Trefferfläche der Adresse mindestens 44 px (Drehbuch, Handy): unsichtbare Fläche um die Adresse, ebenfalls Link
    const hit = K.decal(4, 4, () => {}, it.adr.t.tw * Fr.eA + .3, Math.max(N ? .65 : .5, it.adr.h + .2), it.on, it.fade);
    K.onPanel(front, hit, u, vAdr, 1, [0, -1], .006);
    verlinken(K, hit, it.p.url);
  });
  yield "front";

  // ---------- Geräte: stellen sich in der Fahrt zum Halt „wand“ nacheinander auf (davor als Umriss im Gerüst), dann blendet das Bildschirmfoto ein ----------
  const quiet = [front, wall], geruest = [], schirme = [];
  // Auflösung der Gerätedrucke (px je Einheit): Rahmen und helle Fläche sind einfache Formen, klein halten
  const PX = N ? 150 : 170;
  const FOTO = { foto: 1 };
  // Halt der Szene, an dem die Kamera gerade steht (null in der Fahrt oder in einer anderen Szene)
  const amHalt = () => { const h = K.halt ? K.halt() : null; return h && !h.bewegt && h.I === satzW.I && ORD.includes(h.name) ? h.name : null; };
  for (const g of M.geraete) {
    const i = g.i, p = PROJEKTE[i], nm = NAMEN[i], s = g.s, k = g.k, [g0, g1] = WB.geraet(i), [f0, f1] = WB.foto(i);
    const bs = u => bw(g0 + (g1 - g0) * u), ds = (a, b) => bs(b) - bs(a);
    const W = g.W, Hs = g.Hs, U = g.cx - X0, tag = "nw-g" + i;
    F.part(tag, bw(g0 - .14), dw(g0 - .14, g0 - .04)); geruest.push(tag);
    // Rahmen des Geräts; die Anzeige selbst trägt der Bildschirm (bildschirm.js: Textur und scharfes HTML), hier nur die helle Fläche darunter
    const face = () => K.decal(Math.round(W * PX), Math.round(Hs * PX), (x, Wp, Hp) => {
      const q = Wp / W;
      x.fillStyle = SCR; rr(x, 0, 0, Wp, Hp, s.rad * q); x.fill();
      if (g.art === "handy") { x.fillStyle = "#55555a"; rr(x, Wp / 2 - .14 * q, .05 * q, .28 * q, .032 * q, .016 * q); x.fill(); }
      x.fillStyle = "#eef1f6"; rr(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, Math.min(s.dw, s.dh) * q * .018); x.fill();
    }, W, Hs, bs(.7), ds(.7, 1));
    let nd, vDisp;
    if (g.art === "laptop") {
      // Tastaturteil (flache Platte mit Randstreifen) und Deckel, der sich an der Hinterkante aufstellt
      const Wb = W + .1 * k;
      const bx0 = shelf.uv(U - Wb / 2, 0)[0], bx1 = bx0 + Wb, zF = shelf.uv(0, g.vF)[1], zB = shelf.uv(0, g.vB)[1];
      const base = K.slab(shelf, bx0, bx1, zF, zB, s.base, bs(.02), ds(.02, .4), { walls: "flr", col: LAPC, over: .03 });
      const KBD = s.bd * .6;
      K.onFlat(base, K.decal(600, Math.round(600 * KBD / (Wb - .2)), keyboard, Wb - .2, KBD, bs(.3), ds(.3, .5)), (bx0 + bx1) / 2, zB + .07 + KBD / 2, .004);
      nd = K.panel(base, [bx0 + .05 * k, zB], [bx1 - .05 * k, zB], [0, -1], bs(.35), ds(.35, 1), Q - s.lean, { over: .03, own: R });
      K.rect(nd, 0, 0, W, Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, Hs / 2, 1, null, .004);
      vDisp = Hs - s.bt - s.dh / 2;
    } else {
      const neck = s.neck || 0;
      nd = K.panel(shelf, shelf.uv(U - W / 2, g.vz), shelf.uv(U + W / 2, g.vz), [0, -1], bs(.05), ds(.05, 1), Q - s.lean, { over: .03 });
      if (neck) K.rect(nd, W / 2 - s.nw / 2, 0, W / 2 + s.nw / 2, neck + .02, STEMC, .5);
      K.rect(nd, 0, neck, W, neck + Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, neck + Hs / 2, 1, null, .004);
      vDisp = neck + Hs - s.bt - s.dh / 2;
      if (neck) {                                                                  // Standfuß des Monitors auf der Ablage
        const fw = 1.15 * k, fd = .5 * k;
        K.onPanel(shelf, K.decal(Math.round(fw * 120), Math.round(fd * 120), (x, Wp, Hp) => {
          x.fillStyle = "#c1c4c9"; rr(x, 0, 0, Wp, Hp, Hp * .35); x.fill();
          x.strokeStyle = ink(.28); x.lineWidth = Math.max(1.2, Hp * .03); rr(x, 1, 1, Wp - 2, Hp - 2, Hp * .35); x.stroke();
        }, fw, fd, bs(.05), ds(.05, .3)), U, g.vz - .02, 1, null, .004);
      }
    }
    quiet.push(nd);
    // Bildschirm: zeigt immer das Bildschirmfoto (die Textur wird einmal gezeichnet, nie in einer Fahrt); die Fläche blendet ein, wenn das Gerät steht. Steht die Kamera an einem Halt der Szene
    // und ist das Foto da, liegt das scharfe HTML darüber (auch an den Halten der Nachbarn: das Foto bleibt stehen); bedienbar (Link, neuer Tab) nur am eigenen Halt.
    const SS = SCHIRM[g.art][fmt];
    const B = bildschirm(K, {
      name: "neuewebsite-" + p.id, W: SS.W, H: SS.H, w: s.dw, h: s.dh, layout: z => schirmLayout(z, p, fmt, LINK_LABEL(p)), zustand: () => FOTO,
      sicht: () => amHalt() && bJetzt >= bw(f1) - 1e-6 ? 1 : 0,
      aktiv: () => amHalt() === nm, klippen: false, textur: 1,          // Textur nur für unterwegs (am Halt liegt das HTML darüber): einfache Auflösung, schnell gezeichnet und hochgeladen
      aufsetzen: pr => K.onPanel(nd, pr, W / 2, vDisp, 1, null, .008)
    });
    B.pr.on = bw(f0); B.pr.fade = dw(f0, f1);
    verlinken(K, B.pr, p.url);
    schirme.push(B);
    yield "geraet";
  }
  if (typeof window !== "undefined") window.__neuewebsite = { schirme, M, wZ, saetze: items.map(it => it.satz.t.lines) };          // Prüfhilfe (Zeilen der Drucke)

  // ---------- Konstruktionsphase wie in der Eröffnung: Raster, Gerüst der Wand, Umrisse der Geräte (bleiben stehen, bis das Gerät sich aufstellt), Bleistiftspur ----------
  F.geruest({ tags: ["nw-wand"], t0: bw(0), t1: bw(.12), du: dw(0, .1), a: .5 });
  F.geruest({ tags: geruest, t0: bw(.28), t1: bw(.42), du: dw(0, .1), a: .5 });
  F.spur({ tags: ["nw-wand", ...geruest], quiet, a: .3 });

  // ---------- Tron-Weg ----------
  // Radien: Boden .45 (je zwei Ecken der Kehre liegen 1,0 auseinander); zQ: Querweg hinter der Wand zum Ausgang
  const RB = .45, zQ = ZW - 1.4;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o }), ix = inn[0];
    const pts = [w(ix, inn[1], { name: "eingang" }), w(ix, z1, { name: "wand" }), w(ix, zA, { r: RB }), w(xL, zA, { r: RB }), w(xL, zL, { r: RB }),
      w(cxs[0], zL, { name: "onkologie" }), w(cxs[1], zL, { name: "soundhealing" }), w(cxs[2], zL, { name: "baeckerei" }), w(xR, zL, { r: RB })];
    // hinter dem rechten Ende der Wand nach hinten, dann zum Ausgang der Insel (liegt er seitlich daneben, hinter der Wand quer hinüber)
    if (Math.abs(out[0] - xR) > 2 * RB + .05) pts.push(w(xR, zQ, { r: RB }), w(out[0], zQ, { r: RB }), w(out[0], out[1], { name: "ende" }));
    else pts.push(w(xR, out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und neuewebsite-schirme.js müssen gleich sein)
  K.post(() => { if (K.__nwGeprueft || !K.hz) return; K.__nwGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[neuewebsite] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    // Raster wie auf einer Schneidematte, zieht mit dem Aufbau der Wand ein und verblasst, bevor der Leistungssatz kommt
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: bw(0), wave: .0012, d: dw(0, .2), out: bw(.8) },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: X0 - .9, x1: -X0 + .9, z0: BZ0, z1: BZ1, b0: 0, b1: 1, heights: { ridge: HW } },
    dbg: { wall, shelf, front, items, M }
  };
}
