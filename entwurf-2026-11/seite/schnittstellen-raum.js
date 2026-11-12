// Szene „schnittstellen“, Raumfassung (12.11.2026, nach dem Muster neuewebsite-raum.js): keine Falzseiten, kein Brett, keine Kabel mehr. Die Schrift steht frei im Raum, vier Plakate nebeneinander,
// je Halt eines; am Halt fügen sich die Teile für die Kamera zum Plakat, unterwegs stehen sie in verschiedenen Tiefen und schieben sich gegeneinander.
// Die alte Fassung (schnittstellen.js) bleibt unverändert und ist der Standard. Schalter: raum-schalter.js (window.RAUM_SZENEN in direkt.html oder #schnittstellen=raum; #schnittstellen=alt schaltet aus).
// Gleich geblieben: Szenenname, Haltnamen (eingang, geraete, erp, wbg, login, ausgang; der Anker #s=wbg zeigt auf wbg), Texte (inhalt/schnittstellen.js, wörtlich aus TEXTE-ABNAHME-2026-11.md),
// der Bildschirm „Sales Center“ (schnittstellen-schirme.js portalLayout, bildschirm.js), Bogen als Boden, roter Weg des Punktes (Tron), Typosystem und scharfes HTML am Halt (raumtext.js).
//
// Halte und ihre Idee (Maße: schnittstellen-raum-masse.js, PLAKAT):
//   geraete  „hier,“ nah und „dort,“ fern, beide groß und fett, der Satz dünn dazwischen; darunter die drei Systeme als Papierkästen mit ihren Schildern (Kundendaten, Warenwirtschaft, Bewerbungen),
//            die rote Linie läuft vor allen dreien entlang: „Ich verbinde die Systeme“.
//   erp      „Adapter.“ als haushohe Lettern auf dem Boden; vor ihm sitzt ein Zwischenstück aus Papier auf der Linie. Der Punkt wartet davor („Passt der Stecker nicht“) und fährt beim Weiterfahren hindurch.
//   wbg      Kopfzeile klein, „Bei WBG Pooling,“ als fetter Einstieg, der Satz in einer Spalte, rechts der Papiermonitor mit dem Sales Center (Produkte, 360°, Anbindungen).
//   login    Zwei Richtungen als zwei gegeneinander versetzte Blöcke in zwei Tiefen (Anfragen hinein, Stellen heraus), „Niemand pflegt etwas zweimal.“ als stehende fette Zeile, Beleg klein darunter.
// Jedes Teil ist eine Fläche senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt, parallel zur Bildebene: am Halt keine Verzerrung, die Stämme stehen senkrecht) oder eine
// stehende Letter (K.word mit ang, Scharnier am Boden). Kästen, Zwischenstück und Monitor sind Papiergeräte auf dem Boden; die Schilder der Kästen stehen auf ihren Fronten.
// Fahrt zum Halt geraete: Kästen, Zwischenstück, Monitor (mit Bildschirm) und die großen Wörter des ersten Plakats entstehen unterwegs und bleiben stehen; das Ereignis am Halt blendet die Zeilen ein.
// Vor jedem weiteren Halt stellt die Fahrt die großen Wörter auf, das Ereignis blendet den Rest ein (Fenster: fensterPlakat in schnittstellen-raum-masse.js).
// Weg des Punktes: von links neben dem Bildrand in z 0 vor allen Plakaten entlang von Halt zu Halt (+x), durch das Zwischenstück (aus/an), hinter dem letzten Plakat nach hinten zum Ausgang.
// Texturen kräftig (Tinte #303033, Gewichte 300 bis 900; der alte Stand war zu blass), am Halt liegt scharfes HTML darüber (raumtext, opsz 32).
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { raumtext } from "./raumtext.js";
import { portalLayout } from "./schnittstellen-schirme.js";
import { masse, BAU, ORD, HALTE, TEXTE, PLAKAT, INK, GERAET_FRUEH, fensterPlakat, PORTAL_PX } from "./schnittstellen-raum-masse.js";

// Inter (variabel, fonts/Inter.ttf, SIL OFL) als eigene Familie „Inter Plakat“; der Bau der Drucke braucht die geladene Schrift: Wartepunkt auf oberster Ebene wie im Muster
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif';
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[schnittstellen-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Plakate stehen in der Ersatzschrift:", e); }

const ink = a => `rgba(48,48,51,${a})`;
const SCR = "#3a3a3e";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

export default function* (K) {
  const { F, R, Q, THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), PI = Math.PI;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // Papiergeräte: Körper im Papierton, Rahmen und Anzeige als Druck (Monitor wie das Muster); Kästen etwas heller mit hellem Deckel; Zwischenstück dunkler, damit es als Gerät auf der Linie liest
  const GERC = c3("#d8dbe1"), STEMC = c3("#c1c4c9"), KASTC = c3("#dde0e6"), DECKC = c3("#eaedf2"), ADC = c3("#b7bac1"), ADDK = c3("#c6c9d0");

  // raumtext erst im ersten Animationsschritt anmelden (kern.js: K.fx steht beim Direkteinstieg erst nach dem Bau); opsz der variablen Schrift am HTML auf 32 festhalten (wie das Muster)
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); if (cfg.opsz) r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  let bJetzt = 0;
  K.anim(b => { bJetzt = b; if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  // ---------- Bogen unter der Szene ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Plakate: Teile im Raum ----------
  const EL = M.Q.el * PI / 180, SE = Math.sin(EL), CE = Math.cos(EL);
  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: 0, col: t.col || INK, lh: t.lh || 1.2, ...(t.hi ? { hi: t.hi } : {}) });
  // Stehende Teile (Lettern, K.word): Scharnier am Boden, Fläche um 90° − el geneigt, Grundlinie base über dem Scharnier, ohne Abdruck (bei geneigten Flächen läge er versetzt daneben)
  const stehend = (G, t, z, grp) => K.word(t.zeilen, t.e, G.gx + t.B[0], t.zb, z.t0, z.d, { ...schrift(t), clock: "b", on: z.on, fade: z.fade, over: .05, grp, ang: G.ang, base: t.base, noImprint: true });
  // Freie Teile (K.print): Fläche senkrecht zur Blickachse, Mitte aus dem linken Punkt der Grundlinie B der letzten Zeile (Textur: Rand padX, Unterkante bfb)
  const frei = (G, t, z, grp) => {
    const pr = K.print(t.zeilen, t.e, z.on, { ...schrift(t), fade: z.fade, grp });
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, CE, -SE);
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.set(G.gx + t.B[0], t.B[1], t.B[2]).addScaledVector(X, pr.w / 2 - pr.t.padX * t.e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * t.e);
    pr.mesh.updateMatrix(); return pr;
  };
  // Zeitfenster je Teil: Fahrt (phase f) und Ereignis (phase e), die Teile einer Phase nacheinander in ihrer stufe, innerhalb des Fensters des Halts
  const zeiten = (G, k) => {
    const fw = fensterPlakat(k), z = new Map();
    for (const ph of ["f", "e"]) {
      const T = G.teile.filter(t => t.phase === ph).sort((a, b) => (a.stufe || 0) - (b.stufe || 0)), [a, b] = ph === "f" ? fw.fahrt : fw.ereignis, slot = (b - a) / Math.max(1, T.length);
      T.forEach((t, i) => { const t0 = a + i * slot * .85, d = slot * (ph === "f" ? .9 : .8); z.set(t, { t0, d, on: t0, fade: ph === "f" ? d * .5 : d }); });
    }
    return z;
  };
  // Wortlaut: die von Hand gesetzten Zeilen müssen zusammengesetzt wörtlich die Textstücke ergeben
  for (const [k, G] of M.plakate.entries()) TEXTE[k].forEach((soll, j) => {
    const ist = G.teile.filter(t => t.satz === j).flatMap(t => t.zeilen).join(" ");
    if (soll !== ist) console.warn(`[schnittstellen-raum] Wortlaut ${G.name} ${j}: „${ist}“ statt „${soll}“`);
  });
  const drucke = [], gruppen = [];
  for (const [k, G] of M.plakate.entries()) {
    const grp = "sr-" + G.name, z = zeiten(G, k), prs = [];
    for (const t of G.teile) {
      const pr = t.stehend ? stehend(G, t, z.get(t), grp) : frei(G, t, z.get(t), grp);
      if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) console.warn(`[schnittstellen-raum] ${G.name} ${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, geschätzt ${t.W.toFixed(2)} (${fmt}); emVon in schnittstellen-raum-masse.js stimmt nicht mit der geladenen Schrift überein (Ersatzschrift?)`);
      rt(pr, { halte: [G.name], opsz: true });
      t.pr = pr; prs.push(pr); drucke.push(pr);
    }
    gruppen.push({ G, prs });
    yield "plakat";
  }
  // Halt der Szene, an dem die Kamera gerade steht (null in der Fahrt oder in einer anderen Szene)
  const I0 = drucke[0].I;
  const amHalt = () => { const h = K.halt ? K.halt() : null; return h && !h.bewegt && h.I === I0 && ORD.includes(h.name) ? h.name : null; };

  // ---------- Geräte: Papierkästen mit Schild, Zwischenstück auf der Linie, Papiermonitor mit dem Sales Center ----------
  const quiet = [], tags = [], schirme = [];
  let nK = 0, adapter = null;
  const PX = N ? 150 : 170;                                              // Auflösung der Gerätedrucke (px je Einheit)
  for (const G of M.plakate) for (const g of G.geraete) {
    if (g.art === "kasten") {
      const kf = GERAET_FRUEH.kasten, t0 = kf.ab + kf.schritt * nK++, d = kf.d, tag = "sr-k-" + g.id, cx = G.gx + g.cx;
      F.part(tag, t0 - .02, .015); tags.push(tag);
      const bx = K.box(R, cx - g.W / 2, cx + g.W / 2, g.zF, g.zB, g.H, t0, d, { col: KASTC, roof: DECKC, over: .05 });
      // Schild auf der Front (Inter, Gewicht wie im Entwurf), am Halt scharf als HTML; Außenseite der Front ist side −1
      const pr = K.print([g.label], g.e, t0 + d, { fam: PLAKAT_FAM, wt: g.wt, track: 0, col: INK, lh: 1.2 });
      if (pr.t.tw * g.e > g.W - .12) console.warn(`[schnittstellen-raum] Schild ${g.label}: ${(pr.t.tw * g.e).toFixed(2)} breit, Kasten ${g.W.toFixed(2)} (${fmt}); w in PLAKAT.geraete erhöhen`);
      K.onPanel(bx.fr, pr, g.W / 2, g.H * .54, -1);
      rt(pr, { halte: [G.name], opsz: true });
      quiet.push(bx.fr, bx.top);
      yield "kasten";
    } else if (g.art === "adapter") {
      const [t0, d] = GERAET_FRUEH.adapter, tag = "sr-adapter";
      F.part(tag, t0 - .02, .015); tags.push(tag);
      const bx = K.box(R, G.gx + g.x0, G.gx + g.x1, g.zF, g.zB, g.H, t0, d, { col: ADC, roof: ADDK, over: .04 });
      // Buchse auf der Seite zum Punkt (linke Wand, Außenseite): Ring mit Loch, dort steckt die Linie ein
      const bu = Math.min(g.D, g.H) * .62;
      K.onPanel(bx.lf, K.decal(96, 96, (x, Wp) => { x.strokeStyle = ink(.62); x.lineWidth = Wp * .07; x.beginPath(); x.arc(Wp / 2, Wp / 2, Wp * .4, 0, 2 * PI); x.stroke(); x.fillStyle = ink(.7); x.beginPath(); x.arc(Wp / 2, Wp / 2, Wp * .16, 0, 2 * PI); x.fill(); }, bu, bu, t0 + d), g.D / 2, g.H / 2, -1);
      quiet.push(bx.fr, bx.top, bx.lf);
      adapter = { x0: G.gx + g.x0, x1: G.gx + g.x1 };
      yield "adapter";
    } else if (g.art === "monitor") {
      const mf = GERAET_FRUEH.monitor, tag = "sr-monitor", s = g.s, W = g.W, Hs = g.Hs, cx = G.gx + g.cx, zP = g.zF, neck = s.neck;
      F.part(tag, mf.geraet[0] - .02, .015); tags.push(tag);
      F.geruest({ tags: [tag], t0: mf.geruest[0], t1: mf.geruest[1], du: .012, a: .5 });
      const bs = u => mf.geraet[0] + (mf.geraet[1] - mf.geraet[0]) * u, ds = (a, b) => bs(b) - bs(a);
      // Rahmen des Geräts; die Anzeige selbst trägt der Bildschirm (bildschirm.js), hier nur die helle Fläche darunter
      const face = K.decal(Math.round(W * PX), Math.round(Hs * PX), (x, Wp, Hp) => {
        const q = Wp / W;
        x.fillStyle = SCR; rr(x, 0, 0, Wp, Hp, s.rad * q); x.fill();
        x.fillStyle = "#eef1f6"; rr(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, Math.min(s.dw, s.dh) * q * .018); x.fill();
      }, W, Hs, bs(.7), ds(.7, 1));
      const nd = K.panel(R, [cx - W / 2, zP], [cx + W / 2, zP], [0, -1], bs(.05), ds(.05, 1), Q, { over: .03 });
      K.rect(nd, W / 2 - s.nw / 2, 0, W / 2 + s.nw / 2, neck + .02, STEMC, .5);
      K.rect(nd, 0, neck, W, neck + Hs, GERC, .5);
      K.onPanel(nd, face, W / 2, neck + Hs / 2, 1, null, .004);
      const vDisp = neck + Hs - s.bt - s.dh / 2;
      // Standfuß des Monitors auf dem Bogen
      K.onFlat(R, K.decal(Math.round(g.fuss.w * 120), Math.round(g.fuss.d * 120), (x, Wp, Hp) => {
        x.fillStyle = "#c1c4c9"; rr(x, 0, 0, Wp, Hp, Hp * .35); x.fill();
        x.strokeStyle = ink(.28); x.lineWidth = Math.max(1.2, Hp * .03); rr(x, 1, 1, Wp - 2, Hp - 2, Hp * .35); x.stroke();
      }, g.fuss.w, g.fuss.d, bs(.05), ds(.05, .3)), cx, zP - .02, .004);
      quiet.push(nd);
      // Bildschirm „Sales Center“ (schnittstellen-schirme.js, Breitbild-Entwurf in beiden Formaten): Textur steht, sobald der Monitor steht, und bleibt; am Halt der Szene das scharfe HTML darüber.
      // Kein Link, nichts bedienbar; die Haken der Anbindungen sind gesetzt (keine Zustandsänderung unterwegs).
      const B = bildschirm(K, {
        name: "schnittstellen-raum-portal", W: PORTAL_PX.W, H: PORTAL_PX.H, w: s.dw, h: s.dh, layout: z => portalLayout(z, "d"), zustand: () => ({ an: 1 }),
        sicht: () => amHalt() && bJetzt >= mf.foto[1] - 1e-6 ? 1 : 0, klippen: false, textur: N ? 1.5 : 1.25,
        aufsetzen: pr => K.onPanel(nd, pr, W / 2, vDisp, 1, null, .008)
      });
      B.pr.on = mf.foto[0]; B.pr.fade = mf.foto[1] - mf.foto[0];
      schirme.push(B);
      yield "monitor";
    }
  }
  if (typeof window !== "undefined") window.__schnittstellenRaum = { M, schirme, plakate: M.plakate.map(G => [G.name, G.teile.map(t => [t.id, t.pr.t.lines])]) };          // Prüfhilfe (Zeilen der Drucke)

  // ---------- Konstruktionsphase: Bleistiftspur der Geräte ----------
  F.spur({ tags, quiet, a: .3 });

  // ---------- Tron-Weg ----------
  // Radius der Ecken .45 (je zwei Ecken mindestens 1,0 auseinander). Von links neben dem Bildrand des ersten Halts (Eingang der Insel) in z 0 nach rechts, vor allen Plakaten entlang von Halt zu Halt;
  // zwischen erp und wbg durch das Zwischenstück (aus: der Punkt ist im Gerät, an: wieder draußen); hinter dem letzten Plakat nach hinten zum Ausgang der Insel.
  const RB = .45, c0 = .035;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o }), D = M.dots;
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB }), w(D.geraete, 0, { name: "geraete" }), w(D.erp, 0, { name: "erp" })];
    if (adapter) pts.push(w(adapter.x0, 0, { name: "zwischen_in", aus: true }), w(adapter.x1, 0, { name: "zwischen_aus", an: true }));
    pts.push(w(D.wbg, 0, { name: "wbg" }), w(D.login, 0, { name: "login" }));
    const xe = out[0] > D.login + RB + .05 ? out[0] : D.login + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und schnittstellen-raum-masse.js müssen gleich sein)
  K.post(() => { if (K.__srGeprueft || !K.hz) return; K.__srGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[schnittstellen-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .05, out: .22 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, gruppen, HALTE, PLAKAT }
  };
}
