// Szene „neuewebsite“ (Szene 1 im Bogen „Leben einer Website“, Drehbuch konzept/drehbuecher/1-neue-website.md): eine Wand aus Geräten mit drei echten, laufenden Websites, die Erik gebaut hat und betreut.
// Bestand: platzhalter.js (Funktion ausserdem, „Wand aus Geräten“; bleibt unverändert liegen): Rückwand, Ablage, Front, Geräte (Maße SPEC), Druck von Titel, Satz und Adresse auf der Front,
// verlinken() für klickbare Drucke. Neu nach dem Muster der Eröffnung (SZENENBAU.md): Haltepunkte (Rezept werkzeug/haltepunkte/neuewebsite.mjs), Tron-Weg, Ereignisse bei Ankunft,
// Bildschirmfotos als echtes HTML am Halt (bildschirm.js), Leistungssatz auf der Rückwand, kleiner Link „Kontakt“ am rechten Rand der Front unter dem Handy.
//
// Halte (Drehbuch, Abschnitt 2): eingang (Übernahme des Punktes von der Eröffnung, Stellung der Schiene), wand (Wand, Ablage und Front klappen auf, die drei Geräte stehen als Umriss da,
// der Leistungssatz erscheint auf der Rückwand), onkologie (Monitor), soundhealing (Laptop), baeckerei (Handy, danach der Link „Kontakt“), ausgang (Übergabe an die Migration, Stellung der Schiene).
// Je Gerät: es klappt aus seinem Umriss auf, das Bildschirmfoto der Startseite blendet ein, Titel, Satz und Adresse erscheinen auf der Front. Unterwegs passiert nichts.
// Alles folgt aus dem Bauzustand b (kern.js, haltTimeline: im Ereignis läuft b) bzw. aus K.szT und K.hz (Bildschirme): Zurückscrollen spult zurück, nichts hängt an einer eigenen Uhr.
//
// Weg des Punktes (Tron, tron.js): vom Eingang der Insel in −z bis vor die Mitte der Front (Halt wand), dann als Kehre nach links und zurück in die Spur vor der Front, in +x an den drei Geräten
// entlang (der Punkt steht unter der Adresse wie ein Lesezeichen, nie im Gerät), hinter dem rechten Ende der Wand nach hinten und zum Ausgang der Insel. Die Kehre weicht vom Drehbuch („Viertelkreis
// nach rechts“) ab: Halt 1 steht vor der Mitte, das erste Gerät links davon; so läuft der Punkt ohne Umkehr in einer Richtung an allen Geräten vorbei.
//
// Texte: inhalt/neuewebsite.js. Maße und Zeiten: neuewebsite-schirme.js (gemeinsam mit dem Rezept). Gehört der Szene neuewebsite (SZENENBAU.md, Parallelbau).
import { keyboard } from "./zeichnungen.js";
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { masse, BAU, EREIGNIS, schirmLayout, SCHIRM } from "./neuewebsite-schirme.js";
import { WAND, PROJEKTE, KONTAKT, LINK_LABEL } from "./inhalt/neuewebsite.js";

const ink = a => `rgba(48,48,51,${a})`;
const RED_TXT = "#d40235", SATZ_TXT = "#3d3d41", INK_TXT = "#303033", SCR = "#3a3a3e";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const teil = (e, a, b) => { const x = cl((e - a) / Math.max(1e-6, b - a)); return x * x * (3 - 2 * x); };

// Klickbarer Druck bzw. Bildschirm (wie platzhalter.js): Adresse in userData.href, Raycast und Zeiger übernimmt kern.js (K.link)
function verlinken(K, pr, href) { if (!pr || !href) return pr; pr.mesh.userData.href = href; return K.link(pr, href); }

// Reihenfolge der Halte und Ereignisfenster in b: Halt j läuft im Ereignis von BAU[vorher] auf BAU[j]
const ORD = ["eingang", "wand", "onkologie", "soundhealing", "baeckerei", "ausgang"];
const sekOf = n => n === "wand" ? EREIGNIS.wand.sek : n === "baeckerei" ? EREIGNIS.baeckerei.sek : EREIGNIS.geraet.sek;
// b zur Sekunde s im Ereignis des Halts n
const bAm = (n, s) => { const b0 = BAU[ORD[ORD.indexOf(n) - 1]], b1 = BAU[n]; return b0 + (b1 - b0) * cl(s / sekOf(n)); };
const bDauer = (n, s0, s1) => bAm(n, s1) - bAm(n, s0);

export default function (K) {
  const { F, R, Q, THREE, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), Fr = M.F;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // Geräte als Papiergeräte: Körper im Papierton (bis zum Halt liegen sie hell in der Ablage), Rahmen und Anzeige als Druck auf der Vorderseite
  const WALLC = c3("#e4e7ec"), SHELFC = c3("#e0e3e8"), FRONTC = c3("#eceff4"), GERC = c3("#d8dbe1"), LAPC = c3("#dee1e6"), STEMC = c3("#c1c4c9");
  const { X0, WL, ZW, DS, HF, HW, cxs, c0, zL, zA, z1, xL, xR } = M;

  // ---------- Bogen unter der Szene ----------
  const BZ0 = ZW - HW - 1.0, BZ1 = z1 + 1.2;
  K.sheet(X0 - .9, -X0 + .9, BZ0, BZ1, "#f5f8fd");

  // ---------- Wand: Rückwand, Ablage (klappt aus der Rückwand nach vorn), Front (klappt von der Ablage zum Boden); Halt „wand“ ----------
  const bw = s => bAm("wand", s), dw = (s0, s1) => bDauer("wand", s0, s1);
  F.part("nw-wand", bw(.05), dw(.05, .4));
  const wall = K.panel(R, [X0, ZW], [-X0, ZW], [0, -1], bw(.2), dw(.2, .8), Q, { over: .02 });
  K.rect(wall, 0, 0, WL, HW, WALLC, .5);
  const shelf = K.panel(wall, wall.uv(0, HF), wall.uv(WL, HF), [0, 1], bw(.72), dw(.72, 1.08), Q, { over: 0 });
  K.rect(shelf, 0, 0, WL, DS, SHELFC, .5);
  const front = K.panel(shelf, shelf.uv(0, DS), shelf.uv(WL, DS), [0, 1], bw(.98), dw(.98, 1.38), -Q, { over: 0 });
  K.rect(front, 0, 0, WL, HF, FRONTC, .5);

  // Satz umbrechen (Breite in em des Drucks, wie platzhalter.js)
  const umbruch = (text, maxEm) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], {}).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  // Leistungssatz auf der Rückwand, über den Geräten
  const wZ = umbruch(WAND, Fr.wandBreite / Fr.eW);
  if (wZ.length !== Fr.wandZeilen) console.warn(`[neuewebsite] Leistungssatz ${wZ.length} statt ${Fr.wandZeilen} Zeilen (${fmt}); Maße in neuewebsite-schirme.js anpassen`);
  const satzW = K.print(wZ, Fr.eW, bw(1.4), { align: "center", lh: 1.3, col: SATZ_TXT, fade: dw(1.4, 2.3), grp: "nw-wand" });
  K.onPanel(wall, satzW, WL / 2, M.wandY0 + satzW.h / 2, 1, [0, -1], .004);
  nurAmHalt(satzW, "wand");

  // Text steht nur an seinem Halt (Fokus auf den Ort, an dem etwas passiert; angeschnittene Texte der Nachbarn bleiben aus dem Bild): er erscheint im Ereignis (b), steht in der Ruhe
  // und blendet in der Fahrt zum nächsten Halt aus (Anteil .05 bis .35 der Fahrt); zurückgescrollt kehrt sich alles um (K.szT, K.hz)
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

  // ---------- Text je Gerät auf der Front: Titel, Satz, Adresse (rot, Link); erscheint im Ereignis seines Halts ----------
  const NAMEN = ["onkologie", "soundhealing", "baeckerei"];
  const items = PROJEKTE.map((p, i) => {
    const nm = NAMEN[i], on = bAm(nm, 1.3), fade = bDauer(nm, 1.3, 1.6), grp = "nw-" + i;
    const name = K.print([p.titel], Fr.eN, on, { align: "center", fade, grp });
    const sz = umbruch(p.satz, Fr.breite / Fr.eS);
    if (sz.length > Fr.zeilenMax) console.warn(`[neuewebsite] Satz ${p.id} ${sz.length} Zeilen (höchstens ${Fr.zeilenMax}, ${fmt})`);
    const satz = K.print(sz, Fr.eS, on, { align: "center", lh: Fr.lh, col: SATZ_TXT, fade, grp });
    const adr = K.print([p.adresse], Fr.eA, on, { align: "center", col: RED_TXT, fade, grp });
    for (const pr of [name, satz, adr]) nurAmHalt(pr, nm);
    return { p, nm, name, satz, adr, on, fade };
  });
  const hBlock = Math.max(...items.map(it => it.name.h + it.satz.h + it.adr.h + 2 * Fr.gap));
  if (hBlock + 2 * Fr.mT > HF + 1e-3) console.warn(`[neuewebsite] Text der Front ${hBlock.toFixed(2)} höher als die Front ${HF} (${fmt})`);
  let vAdr = 0, vEnde = 0;
  items.forEach((it, i) => {
    const u = cxs[i] - X0;
    let v = Fr.mT;
    for (const pr of [it.name, it.satz, it.adr]) {
      K.onPanel(front, pr, u, v + pr.h / 2, 1, [0, -1], .004);
      if (pr === it.adr) vAdr = v + pr.h / 2;
      v += pr.h + Fr.gap;
    }
    vEnde = v;
    verlinken(K, it.adr, it.p.url);
    // Trefferfläche der Adresse mindestens 44 px (Drehbuch, Handy): unsichtbare Fläche um die Adresse, ebenfalls Link
    const hit = nurAmHalt(K.decal(4, 4, () => {}, it.adr.t.tw * Fr.eA + .3, Math.max(N ? .65 : .5, it.adr.h + .2), it.on, it.fade), it.nm);
    // hochkant steht der Kontakt-Link unter der Adresse: dort sitzt die Trefferfläche der Adresse etwas höher, damit sie ihn nicht überdeckt
    K.onPanel(front, hit, u, v - Fr.gap - it.adr.h / 2 - (M.kontaktUnter ? .12 : 0), 1, [0, -1], .006);
    verlinken(K, hit, it.p.url);
  });
  // Kontakt-Link: klein am rechten Rand der Front, auf der Höhe der Adressen, ohne Satz (Halt 4, nach dem Text)
  const bk = s => bAm("baeckerei", s), ek = EREIGNIS.baeckerei, kOn = bk(ek.auf + ek.foto + ek.text), kFade = bDauer("baeckerei", ek.auf + ek.foto + ek.text, ek.sek);
  const kontakt = nurAmHalt(K.print([KONTAKT.text], Fr.eK, kOn, { col: INK_TXT, fade: kFade, grp: "nw-kontakt" }), "baeckerei");
  const kW = kontakt.t.tw * Fr.eK, kU = M.kontaktX1 - kW / 2 - X0, vK = M.kontaktUnter ? vEnde + kontakt.h / 2 - .02 : vAdr;
  if (M.kontaktUnter && vK + kontakt.h / 2 > HF - .08) console.warn(`[neuewebsite] Kontakt-Link ragt unten aus der Front (${fmt})`);
  K.onPanel(front, kontakt, kU, vK, 1, [0, -1], .004);
  const kStrich = nurAmHalt(K.decal(64, 4, (x, W, H) => { x.fillStyle = RED_TXT; x.fillRect(0, 0, W, H); }, kW, Fr.eK * .08, kOn, kFade), "baeckerei");
  K.onPanel(front, kStrich, kU, vK + Fr.eK * .5, 1, [0, -1], .005);
  verlinken(K, kontakt, KONTAKT.href);
  const kHit = nurAmHalt(K.decal(4, 4, () => {}, kW + .3, Math.max(N ? .65 : .5, kontakt.h + .2), kOn, kFade), "baeckerei");
  K.onPanel(front, kHit, kU, vK + (M.kontaktUnter ? .08 : 0), 1, [0, -1], .008);          // etwas näher an der Kamera als die Trefferfläche der Adresse: bei Überlappung gewinnt der Kontakt
  verlinken(K, kHit, KONTAKT.href);

  // ---------- Geräte: liegen bis zu ihrem Halt flach in der Ablage (Umriss als Gerüst ab Halt wand), klappen bei Ankunft auf ----------
  const quiet = [front, wall], geruest = [], schirme = [];
  // Auflösung der Gerätedrucke (px je Einheit): Rahmen und helle Fläche sind einfache Formen, klein halten (das Hochladen beim ersten Zeigen fällt in das Ereignis am Halt)
  const PX = N ? 150 : 170;
  M.geraete.forEach((g, i) => {
    const p = PROJEKTE[i], nm = NAMEN[i], E = nm === "baeckerei" ? EREIGNIS.baeckerei : EREIGNIS.geraet, s = g.s, k = g.k;
    const bs = t => bAm(nm, t), ds = (a, b) => bDauer(nm, a, b);
    const W = g.W, Hs = g.Hs, U = g.cx - X0, tag = "nw-g" + i;
    F.part(tag, bs(0), ds(0, .3)); geruest.push(tag);
    const onFace = bs(E.auf * .7);
    // Rahmen des Geräts; die Anzeige selbst trägt der Bildschirm (bildschirm.js: Textur und scharfes HTML), hier nur die helle Fläche darunter
    const face = () => K.decal(Math.round(W * PX), Math.round(Hs * PX), (x, Wp, Hp) => {
      const q = Wp / W;
      x.fillStyle = SCR; rr(x, 0, 0, Wp, Hp, s.rad * q); x.fill();
      if (g.art === "handy") { x.fillStyle = "#55555a"; rr(x, Wp / 2 - .14 * q, .05 * q, .28 * q, .032 * q, .016 * q); x.fill(); }
      x.fillStyle = "#eef1f6"; rr(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, Math.min(s.dw, s.dh) * q * .018); x.fill();
    }, W, Hs, onFace, ds(E.auf * .7, E.auf));
    let nd, vDisp;
    if (g.art === "laptop") {
      // Tastaturteil (flache Platte mit Randstreifen) und Deckel, der sich an der Hinterkante aufstellt
      const Wb = W + .1 * k;
      const bx0 = shelf.uv(U - Wb / 2, 0)[0], bx1 = bx0 + Wb, zF = shelf.uv(0, g.vF)[1], zB = shelf.uv(0, g.vB)[1];
      const base = K.slab(shelf, bx0, bx1, zF, zB, s.base, bs(.02), ds(.02, .4), { walls: "flr", col: LAPC, over: .03 });
      const KBD = s.bd * .6;
      K.onFlat(base, K.decal(600, Math.round(600 * KBD / (Wb - .2)), keyboard, Wb - .2, KBD, bs(.3), ds(.3, .5)), (bx0 + bx1) / 2, zB + .07 + KBD / 2, .004);
      nd = K.panel(base, [bx0 + .05 * k, zB], [bx1 - .05 * k, zB], [0, -1], bs(.35), ds(.35, E.auf), Q - s.lean, { over: .03, own: R });
      K.rect(nd, 0, 0, W, Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, Hs / 2, 1, null, .004);
      vDisp = Hs - s.bt - s.dh / 2;
    } else {
      const neck = s.neck || 0;
      nd = K.panel(shelf, shelf.uv(U - W / 2, g.vz), shelf.uv(U + W / 2, g.vz), [0, -1], bs(.05), ds(.05, E.auf), Q - s.lean, { over: .03 });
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
    // Bildschirm: Papierfläche, ab dem Aufstellen das Bildschirmfoto (Ereignis), am Halt als scharfes HTML mit Link (neuer Tab), unterwegs als Textur
    const eAuf = E.auf / E.sek, eFoto = (E.auf + E.foto) / E.sek, nx = ORD[ORD.indexOf(nm) + 1];
    const SS = SCHIRM[g.art][fmt];
    const lage = () => {
      const S = K.hz ? K.hz.stops : null, t = K.szT; if (!S) return { e: null, f: null };
      const j = S.findIndex(q => q.name === nm), q = S[j]; if (!q) return { e: null, f: null };
      const e = t < q.an ? -1 : t > q.ru ? 2 : (t - q.an) / Math.max(1e-6, q.ru - q.an);
      const n2 = S[j + 1], f = !n2 ? null : t <= q.ru ? -1 : t >= n2.an ? 2 : (t - q.ru) / Math.max(1e-6, n2.an - q.ru);
      return { e, f, aktiv: t >= q.an && t <= q.ru + 1e-4 };
    };
    const zustand = () => { const { e } = lage(); return { foto: e === null || e < 0 ? 0 : e >= 2 ? 1 : teil(e, eAuf, eFoto) }; };
    const sicht = () => {
      const { e, f } = lage();
      if (e === null || e < 0) return 0;
      if (e < 2) return teil(e, eAuf - .14, eAuf);
      if (f === null || f < 0) return 1;
      return f < 2 ? 1 - teil(f, .1, .25) : 0;
    };
    const B = bildschirm(K, {
      name: "neuewebsite-" + p.id, W: SS.W, H: SS.H, w: s.dw, h: s.dh, layout: z => schirmLayout(z, p, fmt, LINK_LABEL(p)), zustand, sicht,
      aktiv: () => lage().aktiv, klippen: false, textur: 1,          // Textur nur für unterwegs (am Halt liegt das HTML darüber): einfache Auflösung, schnell gezeichnet und hochgeladen
      aufsetzen: pr => K.onPanel(nd, pr, W / 2, vDisp, 1, null, .008)
    });
    // die Textur liegt erst auf, wenn das Gerät steht (vorher läge sie flach in der Ablage)
    B.pr.on = bs(E.auf * .85); B.pr.fade = ds(E.auf * .85, E.auf);
    verlinken(K, B.pr, p.url);
    schirme.push({ B, nx });
  });
  // Links der Bildschirme öffnen das Projekt in einem neuen Tab (bildschirm.js kennt kein target; hier nachgetragen, Kernwunsch in der Meldung)
  K.post(() => { for (const { B } of schirme) { if (B.el.style.display === "none") continue; for (const a of B.el.querySelectorAll("a")) if (a.target !== "_blank") { a.target = "_blank"; a.rel = "noopener"; } } });
  if (typeof window !== "undefined") window.__neuewebsite = { schirme: schirme.map(q => q.B), M };          // Prüfhilfe

  // ---------- Konstruktionsphase wie in der Eröffnung: Raster, Gerüst der Wand, Umrisse der Geräte (bleiben stehen, bis das Gerät aufklappt), Bleistiftspur ----------
  F.geruest({ tags: ["nw-wand"], t0: bw(.02), t1: bw(.45), du: dw(0, .3), a: .5 });
  F.geruest({ tags: geruest, t0: bw(.95), t1: bw(1.5), du: dw(0, .3), a: .5 });
  F.spur({ tags: ["nw-wand", ...geruest], quiet, a: .3 });

  // ---------- Tron-Weg ----------
  // Radien: Boden .45 (je zwei Ecken der Kehre liegen 1,0 auseinander); zQ: Querweg hinter der Wand zum Ausgang
  const RB = .45, zQ = ZW - 1.4;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o }), ix = inn[0];
    const pts = [w(ix, inn[1], { name: "eingang" }), w(ix, z1, { name: "wand" }), w(ix, zA, { r: RB }), w(xL, zA, { r: RB }), w(xL, zL, { r: RB }),
      w(cxs[0], zL, { name: "onkologie" }), w(cxs[1], zL, { name: "soundhealing" }), w(cxs[2], zL, { name: "baeckerei" }), w(xR, zL, { r: RB })];
    // hinter dem rechten Ende der Wand nach hinten, dann zum Ausgang der Insel (liegt er weiter rechts, quer hinüber)
    if (out[0] > xR + 2 * RB + .05) pts.push(w(xR, zQ, { r: RB }), w(out[0], zQ, { r: RB }), w(out[0], out[1], { name: "ende" }));
    else pts.push(w(xR, out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und neuewebsite-schirme.js müssen gleich sein)
  K.post(() => { if (K.__nwGeprueft || !K.hz) return; K.__nwGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[neuewebsite] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    // Raster wie auf einer Schneidematte, zieht im Ereignis des Halts wand ein und verblasst, bevor der Leistungssatz kommt
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: bw(.01), wave: .0012, d: dw(0, .5), out: bw(1.3) },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: X0 - .9, x1: -X0 + .9, z0: BZ0, z1: BZ1, b0: 0, b1: 1, heights: { ridge: HW } },
    dbg: { wall, shelf, front, items, M }
  };
}
