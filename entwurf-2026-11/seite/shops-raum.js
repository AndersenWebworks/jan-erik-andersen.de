// Szene „shops“ (Beleg Gerwing), Raumfassung (12.11.2026) nach dem Muster neuewebsite-raum.js: Schrift frei im Raum, kein Träger. Die alte Fassung (gerwing.js) bleibt unverändert;
// Schalter: raum-schalter.js (#shops=raum bzw. window.RAUM_SZENEN in direkt.html). Halte wie bisher: eingang (Durchflug), wand, laptop, palette, hallen, ausgang (Durchflug).
//
// Halt wand = Plakat „Fläche“: Kennzeile klein und weit hinten, „Pflaster nach“ hauchdünn, „Fläche“ haushoch und sehr fett auf dem Boden (Ankerzeile); die rote Linie am Fuß ist der Weg des Punktes.
// Im Ereignis kommt der Leistungssatz als freie Fläche links unten dazu, danach „bestellen“ rechts unter dem Ende der Linie, dort steht der Punkt. Jedes Teil ist eine Fläche senkrecht zur Blickachse
// der Haltekamera (um 90° − el geneigt; stehende Lettern mit Scharnier am Boden, K.word mit ang; der Satz als freie Fläche, frei()); unterwegs stehen sie weit hintereinander, am Halt fügen sie sich zum Plakat.
// Halte laptop, palette, hallen = Posten des Lieferscheins im Raum (Werte sind Beispiele, inhalt/shops-raum.js): ein stehendes Zahlenpaar in der Schrift des Plakats, Eingabe hauchdünn über Ergebnis
// sehr fett („24 m²“ über „672 Stück“, „3.494 kg“ über „3 Paletten“, „an Händler“ über „geliefert“), darunter klein die Zeile des Lieferscheins mit dem Vermerk „Beispiel“; davor der Satz des Halts.
// Am Halt laptop stehen links Laptop und Handy als Papiergeräte mit den echten Bildschirmfotos des Shops (vor dem Bau geladen, vom ersten Zeichnen an und dauerhaft sichtbar), am Halt palette ein
// Papierstapel auf einer Palette (Konstrukt aus Papier, Lage für Lage). Kein Lieferschein mehr als Blatt, keine Hallen, kein Haus, keine Deko.
// Alle Flächen der Posten sind ebenfalls um 90° − el geneigt (Buchstabenstämme bleiben am Halt senkrecht, siehe Kopf von neuewebsite-raum.js). Scharf: am Halt liegt über jedem Druck HTML (raumtext, opsz 32).
// Stellgrößen, Maße, Insel: shops-raum-masse.js; Kamera: werkzeug/haltepunkte/shops-raum.mjs (liest dieselben Zahlen).
import { keyboard } from "./zeichnungen.js";
import { tronWeg } from "./tron.js";
import { bildschirm, bildBereit } from "./bildschirm.js";
import { raumtext, typo } from "./raumtext.js";
import { TEXTE, BILD } from "./inhalt/shops-raum.js";
import { masse, BAU, ORD, NAMEN, BASIS, TITEL, STAPEL, fensterWand, fensterGeraet } from "./shops-raum-masse.js";

// Inter (variabel) aus fonts/ der Seite als „Inter Plakat“ (wie das Muster; der Bau der Drucke und das Messen brauchen die geladene Schrift: Wartepunkt auf oberster Ebene)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[shops-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, das Plakat steht in der Ersatzschrift:", e); }
// Bildschirmfotos vor dem Bau laden (höchstens 4 s): die Textur jedes Bildschirms zeigt das Foto vom ersten Zeichnen an
await Promise.race([Promise.all(Object.values(BILD).map(bildBereit)), new Promise(r => setTimeout(r, 4000))]);

const SCR = "#3a3a3e";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

export default function* (K) {
  const { F, R, Q, THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), GP = M.Q.g;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const GERC = c3("#d8dbe1"), LAPC = c3("#dee1e6"), PALC = c3("#cfd2d8"), LAGE = [c3("#e6e9ee"), c3("#dcdfe5")];

  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau); opsz 32 am HTML festhalten (wie das Muster)
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  // Achsen einer Fläche senkrecht zur Blickachse einer Kamera mit der Höhe el (rad): X nach rechts, Y nach oben auf der geneigten Fläche
  const achsen = el => ({ X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, Math.cos(el), -Math.sin(el)) });
  const richten = (pr, B, X, Y, e) => {
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.copy(B).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };
  const warn = s => console.warn("[shops-raum] " + s);

  // ---------- Bogen ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Halt wand: Plakat „Fläche“ (Teile und Maße: M.wand.teile) ----------
  const FW = fensterWand(), WA = M.wand, grpW = "sr-wand", ELW = WA.el * Math.PI / 180, AW = achsen(ELW);
  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: t.track || 0, col: INK, lh: t.lh || 1.2, ...(t.hi ? { hi: t.hi } : {}) });
  const zeiten = new Map();
  for (const t of WA.teile) {
    if (t.satz < 0) { const slot = FW.titel.d * .3, t0 = FW.titel.t0 + (t.stufe || 0) * slot; zeiten.set(t, { t0, d: FW.titel.d, on: t0, fade: FW.titel.d * .5 }); continue; }
    const w = FW.saetze[t.satz]; zeiten.set(t, { t0: w.on, d: w.fade, on: w.on, fade: w.fade });
  }
  const stehend = (t, z) => K.word(t.zeilen, t.e, t.B[0], t.zb, z.t0, z.d, { ...schrift(t), clock: "b", on: z.on, fade: z.fade, over: .05, grp: grpW, ang: WA.ang, base: t.base, noImprint: true });
  const frei = (t, z) => richten(K.print(t.zeilen, t.e, z.on, { ...schrift(t), fade: z.fade, grp: grpW }), new THREE.Vector3(...t.B), AW.X, AW.Y, t.e);
  // Wortlaut: Kennzeile, Überschrift (pflaster + flaeche + bestellen) und Text der Wand müssen wörtlich den Texten entsprechen
  const teil = id => WA.teile.find(t => t.id === id), zeilenVon = ids => ids.flatMap(id => teil(id).zeilen).join(" ");
  for (const [was, soll, ist] of [["Kennzeile", TEXTE.wand.kennzeile, zeilenVon(["kenn"])], ["Überschrift", TEXTE.wand.titel, zeilenVon(["pflaster", "flaeche", "bestellen"])], ["Text", TEXTE.wand.text, zeilenVon(["satz"])]]) if (soll !== ist) warn(`Wortlaut ${was} weicht ab: „${ist}“ statt „${soll}“`);
  let bJetzt = 0;
  const druckeW = [];
  for (const t of WA.teile) {
    const z = zeiten.get(t), pr = t.stehend ? stehend(t, z) : frei(t, z);
    if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) warn(`${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); em in PLAKAT (shops-raum-masse.js) stimmt nicht mit der geladenen Schrift überein`);
    rt(pr, { halte: ["wand"], opsz: true });
    t.pr = pr; druckeW.push(pr);
    yield "plakat";
  }
  { const p0 = teil("satz").pr; p0.sched = b => { bJetzt = b; return sm((b - p0.on) / p0.fade); }; }

  const I0 = druckeW[0].I;
  const amHalt = () => { const h = K.halt ? K.halt() : null; return h && !h.bewegt && h.I === I0 && ORD.includes(h.name) ? h.name : null; };

  // ---------- Posten: Geräte bzw. Stapel, Zahlenpaar, Notiz, Satz ----------
  const quiet = [], geruest = [], schirme = [], gruppen = [];
  const PX = N ? 150 : 170, FOTO = { foto: 1 }, ELG = M.el.geraet * Math.PI / 180, AG = achsen(ELG), ANG = Math.PI / 2 - ELG;
  const oS = typo("text", { fam: PLAKAT_FAM, wt: TITEL.satz, col: INK }), oN = { fam: PLAKAT_FAM, wt: TITEL.notiz, track: .01, col: INK, lh: 1.3 };
  // Zeile der Lettern (K.word) auf dem gemeinsamen Scharnier z, geneigt, Grundlinie base über dem Scharnier, ohne Abdruck
  const lettern = (zeile, e, x, z, t0, d, o, base, grp) => K.word([zeile], e, x, z, t0, d, { fam: PLAKAT_FAM, track: 0, col: INK, lh: TITEL.lh, clock: "b", on: t0, fade: d * .5, over: .05, grp, base, noImprint: true, ang: ANG, ...o });
  // Satz als geneigte Fläche, links bündig bei x, Grundlinie der letzten Zeile BASIS · e über dem Scharnier z
  const neig = (pr, x, z, e) => richten(pr, new THREE.Vector3(x, 0, z).addScaledVector(AG.Y, BASIS * e), AG.X, AG.Y, e);
  const schirmLayout = (art, S) => [{ t: "r", x: 0, y: 0, w: S.W, h: S.H, f: "#eef1f6" }, { t: "i", x: 0, y: 0, w: S.W, h: S.H, src: BILD[art], o: 1 }];
  for (const G of M.gruppen) {
    const i = G.i, p = G.p, nm = p.id, gx = G.gx, fw = fensterGeraet(i), grp = "sr-" + nm, tag = "sr-g" + i;
    const bs = u => fw.geraet[0] + (fw.geraet[1] - fw.geraet[0]) * u, ds = (a, b) => bs(b) - bs(a);
    if (G.ger.length) { F.part(tag, fw.geraet[0] - .02, .015); geruest.push(tag); }
    for (const g of G.ger) {
      const cx = gx + G.dev.x + g.x, zP = G.dev.z;
      if (g.art === "stapel") {
        // Palette (flach) und Lagen des Stapels (Papier), Lage für Lage gehoben; Vorderkante bei zP
        const S = STAPEL, x0 = cx - S.W / 2, x1 = cx + S.W / 2, zF = zP, zB = zP - S.D, n = S.lagen;
        let par = K.slab(R, x0, x1, zF, zB, S.pal, bs(.02), ds(.02, .3), { walls: "flrb", col: PALC, over: .03 });
        for (let k = 0; k < n; k++) par = K.slab(par, x0 + .05, x1 - .05, zF - .04, zB + .04, S.lage, bs(.3 + k * .15), ds(.3, .45), { walls: "flrb", col: LAGE[k % 2], top: LAGE[(k + 1) % 2], over: .03, own: R });
        continue;
      }
      const s = g.s, k = g.k, W = g.W, Hs = g.Hs;
      const face = () => K.decal(Math.round(W * PX), Math.round(Hs * PX), (x, Wp, Hp) => {
        const q = Wp / W;
        x.fillStyle = SCR; rr(x, 0, 0, Wp, Hp, s.rad * q); x.fill();
        if (g.art === "handy") { x.fillStyle = "#55555a"; rr(x, Wp / 2 - .14 * q, .05 * q, .28 * q, .032 * q, .016 * q); x.fill(); }
        x.fillStyle = "#eef1f6"; rr(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, Math.min(s.dw, s.dh) * q * .018); x.fill();
      }, W, Hs, bs(.7), ds(.7, 1));
      let nd, vDisp;
      if (g.art === "laptop") {
        const Wb = W + .1 * k, bx0 = cx - Wb / 2, bx1 = bx0 + Wb, zB = zP, zF = zB + s.bd;
        const base = K.slab(R, bx0, bx1, zF, zB, s.base, bs(.02), ds(.02, .4), { walls: "flr", col: LAPC, over: .03 });
        const KBD = s.bd * .6;
        K.onFlat(base, K.decal(600, Math.round(600 * KBD / (Wb - .2)), keyboard, Wb - .2, KBD, bs(.3), ds(.3, .5)), (bx0 + bx1) / 2, zB + .07 + KBD / 2, .004);
        nd = K.panel(base, [bx0 + .05 * k, zB], [bx1 - .05 * k, zB], [0, -1], bs(.35), ds(.35, 1), Q - s.lean, { over: .03, own: R });
        K.rect(nd, 0, 0, W, Hs, GERC, .5);
        K.onPanel(nd, face(), W / 2, Hs / 2, 1, null, .004);
        vDisp = Hs - s.bt - s.dh / 2;
      } else {
        // Handy: steht wie die Lettern geneigt auf dem Bogen (parallel zur Bildebene am Halt)
        nd = K.panel(R, [cx - W / 2, zP], [cx + W / 2, zP], [0, -1], bs(.05), ds(.05, 1), ANG, { over: .03 });
        K.rect(nd, 0, 0, W, Hs, GERC, .5);
        K.onPanel(nd, face(), W / 2, Hs / 2, 1, null, .004);
        vDisp = Hs - s.bt - s.dh / 2;
      }
      quiet.push(nd);
      const S = g.schirm;
      const B = bildschirm(K, {
        name: "shops-raum-" + g.art, W: S.W, H: S.H, w: s.dw, h: s.dh, layout: () => schirmLayout(g.art, S), zustand: () => FOTO,
        sicht: () => amHalt() && bJetzt >= fw.foto[1] - 1e-6 ? 1 : 0, klippen: false, textur: 1,
        aufsetzen: pr => K.onPanel(nd, pr, W / 2, vDisp, 1, null, .008)
      });
      B.pr.on = fw.foto[0]; B.pr.fade = fw.foto[1] - fw.foto[0];
      schirme.push(B);
    }
    yield "geraet";

    // Zahlenpaar: Eingabe (dünn) über Ergebnis (fett), darunter die Notiz; alle auf einem Scharnier, kurz nacheinander aufgestellt; die Notiz kommt im Ereignis
    const bn = G.titel.basen, xT = gx + G.titel.x, zT = G.titel.z, tE = G.titel.e;
    const titel = [
      lettern(G.tl[0], tE, xT, zT, fw.titel.t0, fw.titel.d * .7, { wt: TITEL.duenn[fmt], hi: 2 }, bn.duenn, grp),
      lettern(G.tl[1], tE, xT, zT, fw.titel.t0 + fw.titel.d * .3, fw.titel.d * .7, { wt: TITEL.fett, hi: 2 }, bn.fett, grp)
    ];
    if (p.notiz) titel.push(lettern(p.notiz, GP.notizE, xT, zT, fw.notiz.on, fw.notiz.fade, { ...oN, hi: 2 }, bn.notiz, grp));
    for (const pr of titel) {
      if (pr.t.tw * pr.e > G.cw + 1e-3) warn(`Posten ${nm}, „${pr.t.lines[0]}“: ${(pr.t.tw * pr.e).toFixed(2)} breit, Spalte ${G.cw.toFixed(2)} (${fmt}); titelE in shops-raum-masse.js verkleinern`);
      rt(pr, { halte: [nm], opsz: true });
    }
    const sl = umbruch(p.satz, G.satz.breite / GP.satzE, oS);
    if (sl.length > G.satz.zeilen) warn(`Satz ${nm}: ${sl.length} Zeilen (höchstens ${G.satz.zeilen}, ${fmt}); satzZeilen in shops-raum-masse.js erhöhen, sonst verdeckt der Satz den Fuß der Schrift dahinter`);
    if (sl.join(" ") !== p.satz) warn(`Wortlaut Satz ${nm} weicht ab`);
    const satz = neig(K.print(sl, GP.satzE, fw.satz.on, { ...oS, fade: fw.satz.fade, grp }), gx + G.satz.x, G.satz.z, GP.satzE);
    rt(satz, { halte: [nm], opsz: true });
    gruppen.push({ G, p, nm, titel, satz, fw });
    yield "text";
  }
  if (typeof window !== "undefined") window.__shopsRaum = { schirme, M, saetze: gruppen.map(q => q.satz.t.lines), paare: gruppen.map(q => q.titel.map(pr => [pr.t.lines[0], +(pr.t.tw * pr.e).toFixed(3)])), wand: WA.teile.map(t => [t.id, +(t.pr.t.tw * t.e).toFixed(3), +t.W.toFixed(3)]) };

  // ---------- Konstruktionsphase: Gerüst und Bleistiftspur der Geräte ----------
  for (let i = 0; i < gruppen.length; i++) { if (!gruppen[i].G.ger.length) continue; const w = gruppen[i].fw; F.geruest({ tags: ["sr-g" + i], t0: w.geruest[0], t1: w.geruest[1], du: .012, a: .5 }); }
  F.spur({ tags: geruest, quiet, a: .3 });

  // ---------- Tron-Weg: von links neben dem Bildrand in z 0 am Fuß von „Fläche“ entlang bis zum Halt wand, dann vor allen Posten in +x, hinter dem letzten nach hinten zum Ausgang ----------
  const RB = .45, c0 = .035;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o }), gx = M.dots, last = gx[gx.length - 1];
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB }), w(gx[0], 0, { name: "wand" })];
    NAMEN.forEach((nm, i) => pts.push(w(gx[i + 1], 0, { name: nm })));
    const xe = out[0] > last + RB + .05 ? out[0] : last + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  K.post(() => { if (K.__srGeprueft || !K.hz) return; K.__srGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[shops-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .05, out: .22 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, gruppen, wand: WA.teile }
  };
}
