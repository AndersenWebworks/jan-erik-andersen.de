// Szene „neuewebsite“, Testfassung „Schrift frei im Raum“ (Testfassung vom 11.11.2026, Erik): keine Wand mehr. Die Schrift steht frei und fest auf dem Bogen am Weg des Punktes, wie ein Schild in der
// Landschaft, die Kamera fährt daran vorbei, eine Aussage je Einstellung. Die Wandfassung (neuewebsite.js) bleibt unverändert und ist der Standard.
// Schalter: window.NEUEWEBSITE_RAUM === true (direkt.html) oder #neuewebsite=raum in der Adresse; #neuewebsite=alt schaltet sie auch dann aus (neuewebsite-raum-schalter.js, Auswahl in folge.js und stationen.js).
// Gleich geblieben (Wandfassung): Szenenname, Haltnamen (eingang, wand, onkologie, soundhealing, baeckerei, ausgang), Bauzustände je Halt (BAU), Texte (inhalt/neuewebsite.js), die drei Geräte mit ihren
// Bildschirmfotos (neuewebsite-schirme.js, bildschirm.js), Bogen als Boden, Raster, roter Weg des Punktes (Tron, neu geführt), Typosystem und scharfes HTML am Halt (raumtext.js).
// Neu: Rückwand, Ablage und Front entfallen, nichts trägt Text. Überschriften als stehende Lettern (K.word, Uhr b: sie stehen mit dem Scrollweg auf, im Stil der Köpfe von migration.js), Sätze und Adressen
// als frei stehende Drucke auf dem Bogen ohne Hintergrund (K.print aufrecht), Unterkante auf dem Bogen.
//
// Halte: eingang (Durchflug), wand („Neue Website“ als Lettern, davor die drei Sätze des Leistungssatzes nacheinander, jeder für sich in der Tiefe gestaffelt: Satz 1 hinten, Satz 3 vorn), onkologie (Monitor),
// soundhealing (Laptop), baeckerei (Handy), ausgang (Durchflug). Je Gerät: Gerät und Projektname stehen am Weg (Breitbild nebeneinander, hochkant Gerät hinten, Name davor), Satz und Adresse davor.
// Fahrt zum Halt: Gerüst, Gerät, Bildschirmfoto und Lettern bauen sich; Ereignis am Halt: Satz und Adresse blenden ein (b läuft wie in der Wandfassung durch haltTimeline, kern.js: Zurückscrollen spult zurück).
// Weg des Punktes: vom Eingang der Insel in −z bis zum Halt wand, dann in +x vor allen Gruppen entlang (z 0, vor der Adresse), hinter der letzten Gruppe nach hinten zum Ausgang.
//
// Stellgrößen (Position, Seite, Schriftgrößen, Staffelabstände, Geräte): neuewebsite-raum-masse.js (P, SPALT, PERSP …); Kamera: werkzeug/haltepunkte/neuewebsite-raum.mjs (liest dieselben Zahlen).
import { keyboard } from "./zeichnungen.js";
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { raumtext, typo } from "./raumtext.js";
import { SCHIRM, schirmLayout } from "./neuewebsite-schirme.js";
import { PROJEKTE, LINK_LABEL } from "./inhalt/neuewebsite.js";
import { masse, BAU, ORD, NAMEN, BASIS, ABDRUCK, fensterWand, fensterGeraet } from "./neuewebsite-raum-masse.js";

const ink = a => `rgba(48,48,51,${a})`;
const SCR = "#3a3a3e";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// Klickbarer Druck bzw. Bildschirm (wie neuewebsite.js): Adresse in userData.href, Raycast und Zeiger übernimmt kern.js (K.link)
function verlinken(K, pr, href) { if (!pr || !href) return pr; pr.mesh.userData.href = href; return K.link(pr, href); }

export default function* (K) {
  const { F, R, Q, THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), GP = M.Q.g, WD = M.Q.wand;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // Geräte als Papiergeräte: Körper im Papierton, Rahmen und Anzeige als Druck auf der Vorderseite (wie die Wandfassung)
  const GERC = c3("#d8dbe1"), LAPC = c3("#dee1e6"), STEMC = c3("#c1c4c9");

  // raumtext erst im ersten Animationsschritt anmelden (kern.js: K.fx steht beim Direkteinstieg erst nach dem Bau; wie betreuung.js)
  const rtWarte = []; let rtAn = false;
  const rt = (pr, cfg) => { if (rtAn) raumtext(K, pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) raumtext(K, pr, cfg); rtWarte.length = 0; });

  // Satz umbrechen (Breite in em des Drucks), gemessen in der Schrift des Drucks (Typosystem)
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  // Lettern: stehen aus dem Bogen auf (Uhr b), im Bogen bleibt kurz ihr Abdruck (Stil der Köpfe in migration.js); x = linke Kante der Schrift, z = Grundlinie der letzten Zeile
  const lettern = (lines, e, x, z, fw, grp) => K.word(lines, e, x, z, fw.t0, fw.d, { ...typo("titel"), clock: "b", on: fw.t0, fade: fw.d * .5, over: .05, grp,
    ...(ABDRUCK ? { imprint: { fill: "#edeff5", col: "#c9cbd1", line: 2.2, closeB: .01 } } : { noImprint: true }) });
  // frei stehender Druck: aufrecht auf dem Bogen, links bündig bei x, Grundlinie der letzten Zeile BASIS · e über dem Boden (die Unterkante des Drucks liegt nur im durchsichtigen Rand), Ebene z
  const stell = (pr, x, z, e) => {
    pr.mesh.position.set(x - pr.t.padX * e + pr.w / 2, BASIS * e - pr.t.bfb * e + pr.h / 2, z);
    pr.mesh.updateMatrix(); return pr;
  };
  const warnZeilen = (lines, max, was) => { if (lines.length > max) console.warn(`[neuewebsite-raum] ${was}: ${lines.length} Zeilen (höchstens ${max}, ${fmt}); satzZeilen in neuewebsite-raum-masse.js erhöhen, sonst verdeckt der Satz den Fuß der Schrift dahinter`); };

  // ---------- Bogen unter der Szene ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Halt wand: „Neue Website“ als Lettern hinten, davor die drei Sätze (Satz 1 hinten, Satz 3 vorn); jeder Satz steht für sich, sie erscheinen nacheinander mit b ----------
  const FW = fensterWand(), oW = typo("titel"), WA = M.wand, grpW = "nr-wand";
  const titelW = lettern(WA.titel.lines, WD.titelE, WA.titel.x, WA.titel.z, FW.titel, grpW);
  rt(titelW, { halte: ["wand"] });
  yield "titel";
  // Bauzustand b der Szene für die Bildschirme (der erste Satz bekommt ihn je Bild über sched)
  let bJetzt = 0;
  const saetzeW = WA.saetze.map((s, k) => {
    const lines = umbruch(s.text, s.breite / WD.satzE, oW);
    warnZeilen(lines, s.zeilen, "Leistungssatz " + (k + 1));
    const pr = stell(K.print(lines, WD.satzE, FW.saetze[k].on, { ...oW, fade: FW.saetze[k].fade, grp: grpW }), s.x, s.z, WD.satzE);
    rt(pr, { halte: ["wand"] });
    return pr;
  });
  { const p0 = saetzeW[0]; p0.sched = b => { bJetzt = b; return sm((b - p0.on) / p0.fade); }; }
  yield "saetze";

  // Halt der Szene, an dem die Kamera gerade steht (null in der Fahrt oder in einer anderen Szene)
  const I0 = saetzeW[0].I;
  const amHalt = () => { const h = K.halt ? K.halt() : null; return h && !h.bewegt && h.I === I0 && ORD.includes(h.name) ? h.name : null; };

  // ---------- Geräte mit Projektname, Satz und Adresse ----------
  const quiet = [], geruest = [], schirme = [], gruppen = [];
  const PX = N ? 150 : 170;                                             // Auflösung der Gerätedrucke (px je Einheit): Rahmen und helle Fläche sind einfache Formen, klein halten
  const FOTO = { foto: 1 };
  const oN = typo("titel"), oS = typo("text"), oA = typo("link");
  for (const G of M.gruppen) {
    const i = G.i, p = PROJEKTE[i], nm = NAMEN[i], g = G.g, s = g.s, k = g.k, W = g.W, Hs = g.Hs, gx = G.gx, fw = fensterGeraet(i), grp = "nr-" + i;
    const cx = gx + G.dev.x, zP = G.dev.z, tag = "nr-g" + i;
    const bs = u => fw.geraet[0] + (fw.geraet[1] - fw.geraet[0]) * u, ds = (a, b) => bs(b) - bs(a);
    F.part(tag, fw.geraet[0] - .02, .015); geruest.push(tag);
    // Rahmen des Geräts; die Anzeige selbst trägt der Bildschirm (bildschirm.js: Textur und scharfes HTML), hier nur die helle Fläche darunter
    const face = () => K.decal(Math.round(W * PX), Math.round(Hs * PX), (x, Wp, Hp) => {
      const q = Wp / W;
      x.fillStyle = SCR; rr(x, 0, 0, Wp, Hp, s.rad * q); x.fill();
      if (g.art === "handy") { x.fillStyle = "#55555a"; rr(x, Wp / 2 - .14 * q, .05 * q, .28 * q, .032 * q, .016 * q); x.fill(); }
      x.fillStyle = "#eef1f6"; rr(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, Math.min(s.dw, s.dh) * q * .018); x.fill();
    }, W, Hs, bs(.7), ds(.7, 1));
    let nd, vDisp;
    if (g.art === "laptop") {
      // Tastaturteil (flache Platte mit Randstreifen) und Deckel, der sich an der Hinterkante aufstellt; das Scharnier des Deckels liegt bei z zP
      const Wb = W + .1 * k, bx0 = cx - Wb / 2, bx1 = bx0 + Wb, zB = zP, zF = zB + s.bd;
      const base = K.slab(R, bx0, bx1, zF, zB, s.base, bs(.02), ds(.02, .4), { walls: "flr", col: LAPC, over: .03 });
      const KBD = s.bd * .6;
      K.onFlat(base, K.decal(600, Math.round(600 * KBD / (Wb - .2)), keyboard, Wb - .2, KBD, bs(.3), ds(.3, .5)), (bx0 + bx1) / 2, zB + .07 + KBD / 2, .004);
      nd = K.panel(base, [bx0 + .05 * k, zB], [bx1 - .05 * k, zB], [0, -1], bs(.35), ds(.35, 1), Q - s.lean, { over: .03, own: R });
      K.rect(nd, 0, 0, W, Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, Hs / 2, 1, null, .004);
      vDisp = Hs - s.bt - s.dh / 2;
    } else {
      const neck = s.neck || 0;
      nd = K.panel(R, [cx - W / 2, zP], [cx + W / 2, zP], [0, -1], bs(.05), ds(.05, 1), Q - s.lean, { over: .03 });
      if (neck) K.rect(nd, W / 2 - s.nw / 2, 0, W / 2 + s.nw / 2, neck + .02, STEMC, .5);
      K.rect(nd, 0, neck, W, neck + Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, neck + Hs / 2, 1, null, .004);
      vDisp = neck + Hs - s.bt - s.dh / 2;
      if (neck) {                                                                  // Standfuß des Monitors auf dem Bogen
        const fw2 = 1.15 * k, fd = .5 * k;
        K.onFlat(R, K.decal(Math.round(fw2 * 120), Math.round(fd * 120), (x, Wp, Hp) => {
          x.fillStyle = "#c1c4c9"; rr(x, 0, 0, Wp, Hp, Hp * .35); x.fill();
          x.strokeStyle = ink(.28); x.lineWidth = Math.max(1.2, Hp * .03); rr(x, 1, 1, Wp - 2, Hp - 2, Hp * .35); x.stroke();
        }, fw2, fd, bs(.05), ds(.05, .3)), cx, zP - .02, .004);
      }
    }
    quiet.push(nd);
    // Bildschirm: zeigt immer das Bildschirmfoto (die Textur wird einmal gezeichnet, nie in einer Fahrt); die Fläche blendet ein, wenn das Gerät steht. Steht die Kamera an einem Halt der Szene
    // und ist das Foto da, liegt das scharfe HTML darüber; bedienbar (Link, neuer Tab) nur am eigenen Halt.
    const SS = SCHIRM[g.art][fmt];
    const B = bildschirm(K, {
      name: "neuewebsite-raum-" + p.id, W: SS.W, H: SS.H, w: s.dw, h: s.dh, layout: z => schirmLayout(z, p, fmt, LINK_LABEL(p)), zustand: () => FOTO,
      sicht: () => amHalt() && bJetzt >= fw.foto[1] - 1e-6 ? 1 : 0,
      aktiv: () => amHalt() === nm, klippen: false, textur: 1,          // Textur nur für unterwegs (am Halt liegt das HTML darüber): einfache Auflösung, schnell gezeichnet und hochgeladen
      aufsetzen: pr => K.onPanel(nd, pr, W / 2, vDisp, 1, null, .008)
    });
    B.pr.on = fw.foto[0]; B.pr.fade = fw.foto[1] - fw.foto[0];
    verlinken(K, B.pr, p.url);
    schirme.push(B);
    yield "geraet";

    // Projektname als Lettern neben (hochkant vor) dem Gerät, Satz und Adresse davor, alles frei auf dem Bogen; scharfes HTML am eigenen Halt
    const titel = lettern(G.titel.lines, GP.titelE, gx + G.titel.x, G.titel.z, fw.titel, grp);
    rt(titel, { halte: [nm] });
    const sl = umbruch(p.satz, G.satz.breite / GP.satzE, oS);
    warnZeilen(sl, G.satz.zeilen, "Satz " + p.id);
    const satz = stell(K.print(sl, GP.satzE, fw.satz.on, { ...oS, fade: fw.satz.fade, grp }), gx + G.satz.x, G.satz.z, GP.satzE);
    const adr = stell(K.print([p.adresse], GP.adrE, fw.adr.on, { ...oA, fade: fw.adr.fade, grp }), gx + G.adr.x, G.adr.z, GP.adrE);
    if (adr.t.tw * GP.adrE > G.adr.w + 1e-3) console.warn(`[neuewebsite-raum] Adresse ${p.id}: ${(adr.t.tw * GP.adrE).toFixed(2)} breit, geschätzt ${G.adr.w.toFixed(2)} (${fmt})`);
    for (const pr of [satz, adr]) rt(pr, { halte: [nm] });
    verlinken(K, adr, p.url);
    // Trefferfläche der Adresse mindestens 44 px (Drehbuch, Handy): unsichtbare Fläche um die Adresse, ebenfalls Link (der Druck selbst ist am Halt unter dem HTML unsichtbar und trifft nicht)
    const hit = K.decal(4, 4, () => {}, adr.t.tw * GP.adrE + .3, Math.max(N ? .65 : .5, adr.h + .2), fw.adr.on, fw.adr.fade);
    hit.mesh.position.set(gx + G.adr.x + adr.t.tw * GP.adrE / 2, adr.mesh.position.y, G.adr.z + .012); hit.mesh.updateMatrix();
    verlinken(K, hit, p.url);
    gruppen.push({ G, p, nm, titel, satz, adr, hit, fw });
    yield "text";
  }
  if (typeof window !== "undefined") window.__neuewebsiteRaum = { schirme, M, saetze: gruppen.map(q => q.satz.t.lines), wand: saetzeW.map(q => q.t.lines) };          // Prüfhilfe (Zeilen der Drucke)

  // ---------- Konstruktionsphase: Raster, Gerüst und Bleistiftspur der Geräte (Umrisse bauen sich, bevor das Gerät steht) ----------
  for (let i = 0; i < gruppen.length; i++) { const w = gruppen[i].fw; F.geruest({ tags: ["nr-g" + i], t0: w.geruest[0], t1: w.geruest[1], du: .012, a: .5 }); }
  F.spur({ tags: geruest, quiet, a: .3 });

  // ---------- Tron-Weg ----------
  // Radius der Ecken .45 (je zwei Ecken liegen mindestens 1,0 auseinander). Der Weg läuft in z 0 vor allen Gruppen (vor den Adressen) von Halt zu Halt in +x, nirgends durch Schrift oder Gerät.
  const RB = .45, c0 = .035;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o }), gx = M.dots;
    // Halt wand in der Flucht des Eingangs (kleine Abweichung: der Punkt steht bei inn[0]); sonst eine Ecke vor dem Halt
    const xW = Math.abs(inn[0] - gx[0]) < 1 ? inn[0] : gx[0], pts = [w(inn[0], inn[1], { name: "eingang" })];
    if (Math.abs(inn[0] - xW) > 1e-6) pts.push(w(inn[0], 0, { r: RB }));
    pts.push(w(xW, 0, { name: "wand" }));
    NAMEN.forEach((nm, i) => pts.push(w(gx[i + 1], 0, { name: nm })));
    // hinter der letzten Gruppe nach hinten zum Ausgang der Insel (liegt er nicht auf dieser Flucht, hinter allem quer hinüber)
    const xe = out[0] > gx[3] + RB + .05 ? out[0] : gx[3] + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und neuewebsite-raum-masse.js müssen gleich sein)
  K.post(() => { if (K.__nrGeprueft || !K.hz) return; K.__nrGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[neuewebsite-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    // Raster wie auf einer Schneidematte, zieht mit dem Aufbau ein und verblasst, bevor der Leistungssatz kommt
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .05, out: .22 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, gruppen, saetzeW, titelW }
  };
}
