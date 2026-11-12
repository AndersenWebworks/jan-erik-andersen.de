// Szene „werdegang“, Raumfassung (12.11.2026, nach dem Muster neuewebsite-raum.js): Schrift frei im Raum, kein Text auf Setzstufen oder Wänden. Die alte Fassung (werdegang.js) bleibt unverändert.
// Schalter: raum-schalter.js (window.RAUM_SZENEN in direkt.html oder #werdegang=raum; #werdegang=alt schaltet aus). Auswahl in folge.js und stationen.js.
//
// Idee: Der Werdegang ist ein Aufstieg. Eine Treppe aus Papier (fünf Stufen, oben ein Plateau) steht in der Fahrt zum ersten Halt komplett auf; auf jeder Trittstufe steht ein Plakat frei im Raum:
// links die hauchdünne Ordnungszahl „01“ … „05“ (Inter 100, riesig) und rechts der Stationsname sehr fett (Inter 800, Zeilen an „ · “), beide als stehende Lettern (K.word, Scharnier auf der
// Trittstufe, um 90° − el geneigt), davor schwebt der Satz (Inter 300) als Fläche senkrecht zur Blickachse der Haltekamera. In der Fahrt stehen die Teile in verschiedenen Tiefen gegeneinander,
// am Halt fügen sie sich zum Plakat. Der Titel „Werdegang“ (Inter 900) steht am Fuß der Treppe auf dem Bogen, unten im Plakat von Stufe 1; die rote Linie läuft links an ihm vorbei zur Treppe.
// Plateau: Halt oben („Womit ich arbeite“ stehend, Text und fünf Felder schwebend), Halt stack (Leitzeile stehend, Liste schwebend); hochkant sind die Felder ein eigener Halt (felder).
// Halte: eingang (Durchflug), stufe1 … stufe5, oben, (felder,) stack, ausgang (Durchflug). Alle Teile eines Halts blenden früh in der Fahrt zum nächsten aus (von dort aus lägen sie unter dem
// ruhigen Rand), die Treppe zeigt den Weg bis hierher. Der Punkt klettert an der linken Kante (x 0) Setzstufe für Setzstufe hinauf, läuft über das Plateau nach hinten und an der linken Seitenwand hinunter.
// Typografie: Inter variabel (fonts/Inter.ttf, „Inter Plakat“), hartes Raster, Tinte #303033, Rot nur die Linie; scharfes HTML am Halt über jedem Druck (raumtext, opsz 32).
// Stellgrößen, Plakate, Treppe, Kamera und Insel: werdegang-raum-masse.js; Rezept der Halte: werkzeug/haltepunkte/werdegang-raum.mjs (liest dieselben Zahlen). Texte wörtlich aus inhalt/werdegang.js.
import { tronWeg } from "./tron.js";
import { raumtext } from "./raumtext.js";
import { STUFEN, OBEN, TITEL, STACK_TRENNER } from "./inhalt/werdegang.js";
import { masse, fenster, ORD, BAU, INK, wortlautName } from "./werdegang-raum-masse.js";

// Inter (variabel, 100 bis 900, SIL OFL) aus fonts/ der Seite, eigener Familienname wie im Muster; der Bau der Drucke und das Messen brauchen die geladene Schrift (Wartepunkt auf oberster Ebene)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif';
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[werdegang-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Plakate stehen in der Ersatzschrift:", e); }

export default function* (K) {
  const { F, R, Q, THREE, EPS, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), O = ORD[fmt], B = BAU[fmt];
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const TREAD = c3("#e6e9ee"), RISER = c3("#f6f8fe"), WANGE = c3("#dadde2"), PLATEAU = c3("#eef1f6");
  const warn = t => console.warn("[werdegang-raum] " + t);

  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau; wie das Muster); opsz 32 am HTML festhalten
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, halt) => { const cfg = { halte: [halt] }; if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: 0, col: INK, lh: t.lh || 1.2, ...(t.hi ? { hi: t.hi } : {}) });
  // Umbruch nach Breite in em des Drucks, gemessen in der Schrift des Drucks (kein einzelnes Wort allein in der letzten Zeile)
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    if (lines.length > 1 && !lines[lines.length - 1].includes(" ")) { const prev = lines[lines.length - 2].split(" "); if (prev.length > 2) { const w = prev.pop(); lines[lines.length - 2] = prev.join(" "); lines[lines.length - 1] = w + " " + lines[lines.length - 1]; } }
    return lines;
  };
  // Einträge der Stack-Liste: Umbruch nur zwischen Einträgen, der Trenner entfällt am Zeilenende
  const umbruchListe = (items, maxEm, o) => {
    const lines = []; let cur = "";
    for (const it of items) { const t = cur ? cur + STACK_TRENNER + it : it; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = it; } else cur = t; }
    if (cur) lines.push(cur); return lines;
  };

  // ---------- Bogen ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Treppe aus Papier (Bestand der alten Fassung: Teleskop aus Hubplatten, Setzstufen und Seitenwände klappen aus der Lage unter der Platte hoch) ----------
  // Alle fünf Stufen stehen in der Fahrt zum Halt stufe1 nacheinander auf (fenster().treppe); die oberste Trittstufe ist das Plateau bis ZB
  const { X0, X1, H, ZB, zf, W } = M.treppe, NS = 5, FT = fenster(fmt, "stufe1").treppe;
  let par = R; const lifts = [], risers = [];
  for (let k = 1; k <= NS; k++) {
    const t0 = FT.ab + (k - 1) * FT.schritt, d = FT.d, z = zf(k);
    F.part("stufe" + k, .003 + k * .004, .02);
    const riser = K.panel(par, [X0, z], [X1, z], [0, -1], t0 + .45 * d, .32 * d, Q, { nocut: 1, nofold: 1, over: .035, lv: par.lvl + 1 });
    K.rect(riser, 0, 0, W, H, RISER); risers.push(riser);
    const sw = { nocut: 1, nofold: 1, over: .035, lv: par.lvl + 1 };
    K.rect(K.panel(par, [X0, ZB], [X0, z], [1, 0], t0 + .47 * d, .3 * d, Q, sw), 0, 0, z - ZB, H, WANGE);
    K.rect(K.panel(par, [X1, z], [X1, ZB], [-1, 0], t0 + .47 * d, .3 * d, Q, sw), 0, 0, z - ZB, H, WANGE);
    const L = F.lift(par, H - 2 * EPS, t0 + .12 * d, .4 * d, { over: .03, lv: par.lvl + 2 });
    F.poly(L, [[X0, z], [X1, z], [X1, ZB], [X0, ZB]], k === NS ? PLATEAU : TREAD, .5);
    lifts.push(L); par = L;
  }
  for (let k = 1; k <= NS; k++) F.geruest({ tags: ["stufe" + k], t0: FT.ab + (k - 1) * FT.schritt + .003, t1: FT.ab + (k - 1) * FT.schritt + .12 * FT.d, du: .02, a: .5 });
  F.spur({ tags: lifts.map((_, i) => "stufe" + (i + 1)), quiet: risers, a: .3 });
  yield "treppe";

  // ---------- Plakate je Halt ----------
  // Stehende Teile: K.word auf der Trittstufe des Halts (par = Hubplatte, hochkant und Breitbild gleich), Fläche um 90° − el geneigt, Grundlinie base über dem Scharnier, ohne Abdruck (wie im Muster:
  // bei geneigten, in der Tiefe gestaffelten Wörtern erscheint er als blasses Doppel). Mehrere Zeilen eines Teils stehen auf demselben Scharnier, die obere um den Zeilenabstand höher.
  // Freie Teile: K.print, Fläche senkrecht zur Blickachse der Haltekamera, Mitte aus dem linken Punkt der Grundlinie der ERSTEN Zeile (Textur: Rand padX, Oberkante bis Grundlinie padY + .94 em).
  const grpVon = halt => "wr-" + halt;
  const stehend = (t, par0, lageZ, fen, halt, ang) => {
    const o = { ...schrift(t), clock: "b", on: fen.t0, fade: fen.d * .5, over: .05, grp: grpVon(halt), ang, noImprint: true, par: par0 };
    const n = t.zeilen.length, lh = t.lh || 1.2, prs = [];
    t.zeilen.forEach((zeile, i) => {
      const pr = K.word([zeile], t.e, t.B[0], lageZ + t.zb, fen.t0 + i * fen.d * .25, fen.d * .75, { ...o, base: t.base + (n - 1 - i) * lh * t.e });
      prs.push(pr);
    });
    return prs;
  };
  const freiBasis = (el, X, Y) => { X.set(1, 0, 0); Y.set(0, Math.cos(el), -Math.sin(el)); };
  const frei = (t, lines, lage, fen, halt, el, on, fade) => {
    const pr = K.print(lines, t.e, on, { ...schrift(t), fade, grp: grpVon(halt) });
    const X = new THREE.Vector3(), Y = new THREE.Vector3(); freiBasis(el, X, Y);
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.set(t.B[0], t.B[1] + lage.y, t.B[2] + lage.z).addScaledVector(X, pr.w / 2 - pr.t.padX * t.e).addScaledVector(Y, -(pr.h / 2 - (pr.t.padY + .94) * t.e));
    pr.mesh.updateMatrix(); return pr;
  };
  // Zeilen eines freien Teils: fest, aus Text (Umbruch nach maxEm) oder aus der Liste
  const zeilenVon = t => t.zeilen ? t.zeilen : t.liste ? umbruchListe(t.liste, t.maxEm, schrift(t)) : umbruch(t.text, t.maxEm, schrift(t));
  const zuBreit = (pr, t, halt) => { const w = pr.t.tw * t.e; if (w > t.W * 1.03 + 1e-3) warn(`${halt} ${t.id}: ${w.toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); EMC in werdegang-raum-masse.js stimmt nicht mit der geladenen Schrift überein`); };
  // Wortlaut: die von Hand gesetzten Zeilen müssen zusammengesetzt wörtlich den Text aus inhalt/werdegang.js ergeben
  STUFEN.forEach((S, k) => { const ist = wortlautName(fmt, k); if (ist !== S.stufe) warn(`Wortlaut Stationsname ${k + 1} weicht ab: „${ist}“ statt „${S.stufe}“`); });

  const alle = [], halte = {};
  for (const halt of M.halte) {
    const Hm = M.halt[halt], fen = fenster(fmt, halt), lage = Hm.lage, el = Hm.el * Math.PI / 180, k = /^stufe(\d)$/.test(halt) ? +RegExp.$1 : 0;
    const par0 = k ? lifts[k - 1] : lifts[NS - 1], prs = [], letzter = halt === O[O.length - 2];
    const teile = Hm.teile;
    // Felder (oben bzw. felder): Name und Satz je Feld stapeln sich nach den echten Zeilen von oben (die Masse schätzt sie nur); Zeile = d · th / 50 Einheiten auf der Fläche
    let feldZeile = 0, feldStart = null;
    for (const t of teile) {
      const istTitel = t.id === "titel", fs = istTitel ? fen.titel : fen.steht;
      if (t.stehend) {
        const ps = stehend(t, istTitel ? R : par0, lage.z, fs, halt, Hm.ang);
        for (const pr of ps) { zuBreit(pr, t, halt); rt(pr, halt); prs.push(pr); }
        if (t.warn) warn(halt + " " + t.warn);
      } else {
        const lines = zeilenVon(t);
        if (t.text && lines.join(" ") !== t.text) warn(`${halt} ${t.id}: Wortlaut weicht ab: „${lines.join(" ")}“`);
        if (t.liste && lines.join(STACK_TRENNER) !== t.liste.join(STACK_TRENNER)) warn(`${halt} ${t.id}: Liste weicht ab`);
        if (t.zeilenMax && lines.length > t.zeilenMax) warn(`${halt} ${t.id}: ${lines.length} Zeilen (gerechnet höchstens ${t.zeilenMax}, ${fmt}); zeilenMax in werdegang-raum-masse.js erhöhen`);
        let on = fen.frei.on, fade = fen.frei.fade, T = t;
        if (t.feld !== undefined) {
          // Felder nacheinander im Ereignis; Lage aus dem Stapel der echten Zeilen (ab dem ersten Feld)
          const i = t.feld, istName = /n$/.test(t.id);
          on = fen.an + .002 + i * (fen.ruhe - fen.an) * .16; fade = (fen.ruhe - fen.an) * .3;
          if (feldStart === null) { feldStart = t; feldZeile = 0; }
          const rowUnit = t.d * Hm.th / 50, X = new THREE.Vector3(), Y = new THREE.Vector3(); freiBasis(el, X, Y);
          const B0 = new THREE.Vector3(feldStart.B[0], feldStart.B[1], feldStart.B[2]).addScaledVector(Y, -feldZeile * rowUnit);
          T = { ...t, B: [B0.x, B0.y, B0.z] };
          feldZeile += istName ? t.s * 1.3 : (lines.length - 1) * (t.lh || 1.2) * t.s + (t.lh || 1.2) * t.s + (N ? 3.5 : 2.4);
        } else if (t.id === "text" && halt === "oben") { on = fen.an + .002; fade = (fen.ruhe - fen.an) * .45; }
        const pr = frei(T, lines, lage, fen, halt, el, on, fade);
        zuBreit(pr, t, halt); rt(pr, halt); prs.push(pr);
        if (t.warn) warn(halt + " " + t.warn);
      }
    }
    // Ausblenden früh in der Fahrt zum nächsten Halt (kern.js: pr.off blendet über .03 b aus); der letzte Inhaltshalt bleibt stehen
    if (!letzter) for (const pr of prs) pr.off = fen.aus;
    halte[halt] = { prs, teile, fen };
    alle.push(...prs);
    yield halt;
  }
  if (typeof window !== "undefined") window.__werdegangRaum = { M, halte: Object.fromEntries(Object.entries(halte).map(([h, v]) => [h, v.prs.map(p => [p.t.lines, +(p.t.tw * p.e).toFixed(3)])])) };     // Prüfhilfe

  // ---------- Tron-Weg ----------
  // Eingang vorn links (links neben dem Bildrand am Halt stufe1), am Boden nach rechts bis zur Kletterspur (x 0) vor dem Titel, dann nach hinten zur Setzstufe 1, Setzstufe für Setzstufe hinauf
  // (Treppenfigur aus Geraden und Viertelkreisen, Halt stufe k oben an der Setzstufe), über das Plateau nach hinten (Halte oben, felder, stack), über die linke Kante die Seitenwand hinunter
  // und am Boden zum Ausgang hinten links. Radien: Boden .5 (je zwei Ecken mindestens 1,0 auseinander), Kehle .15, über Kanten .05. Nirgends durch Schrift: alle Teile stehen rechts von x 0.
  const c0 = N ? .04 : .035, RB = .5, RH = .15, RK = .05, RO = N ? .11 : .15;
  const WEG = (out, inn) => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
    const Pt = [w(inn[0], c0, inn[1], { name: "eingang" }), w(inn[0], c0, M.zA, { r: RB }), w(0, c0, M.zA, { r: RB }), w(0, c0, zf(1) + c0, { r: RH })];
    for (let k = 1; k <= NS; k++) {
      Pt.push(w(0, k * H + c0, zf(k) + c0, { r: RK, name: "stufe" + k }));
      if (k < NS) Pt.push(w(0, k * H + c0, zf(k + 1) + c0, { r: RH }));
    }
    const yo = NS * H + c0;
    for (const halt of M.plateau) Pt.push(w(0, yo, M.lage[halt].z, { name: halt }));
    Pt.push(w(0, yo, M.zE, { r: RO }), w(X0 - c0, yo, M.zE, { r: RK }), w(X0 - c0, c0, M.zE, { r: RH }), w(out[0], c0, M.zE, { r: RB }), w(out[0], c0, out[1], { name: "ende" }));
    return Pt;
  };
  const wegVon = ({ out, inn }) => {
    const Wg = tronWeg(WEG(out, inn), { r: .3 });
    if (!(inn[0] < -2 * RB) || !(inn[1] > M.zA + RB)) Wg.fehler.push("Eingang (" + inn.map(v => +v.toFixed(2)) + ") liegt nicht links vor dem Titel (werdegang-raum-masse.js, INSEL)");
    if (!(out[0] < X0 - c0 - RH - RB && out[1] < M.zE - RB)) Wg.fehler.push("Ausgang (" + out.map(v => +v.toFixed(2)) + ") liegt nicht links hinter der Treppe (werdegang-raum-masse.js, INSEL)");
    return Wg;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und Masse müssen gleich sein)
  K.post(() => { if (K.__wrGeprueft || !K.hz) return; K.__wrGeprueft = true; for (const q of K.hz.stops) if (B[q.name] !== undefined && Math.abs(B[q.name] - q.b) > 1e-6) console.error(`[werdegang-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${B[q.name]}`); });

  return {
    fov: 32, fovN: 44,
    // Raster wie auf einer Schneidematte, zieht mit dem Aufbau ein und verblasst, bevor die Treppe steht
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .04, out: .12 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: wegVon, bHead: 1, start: "eingang" },
    dbg: { M, halte }
  };
}
