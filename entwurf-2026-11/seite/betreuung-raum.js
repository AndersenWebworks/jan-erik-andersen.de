// Szene „betreuung“ (Szene 6, Betreuung und Absicherung), Raumfassung (12.11.2026) nach dem Muster von neuewebsite-raum.js: keine Tafel, kein Träger. Die Schrift steht frei im Raum, die Teile einer Aussage
// stehen in verschiedenen Tiefen und schieben sich in der Fahrt gegeneinander; am Halt fügen sie sich für die Kamera zum Plakat. Schalter: raum-schalter.js (#betreuung=raum); die alte Fassung (betreuung.js) bleibt.
// Gleich geblieben: Szenenname, Haltnamen (eingang, titel, [update hochkant], uhr, kalender, beleg, ausgang), Texte (inhalt/betreuung.js, wörtlich TEXTE-ABNAHME Szene 6), der Bildschirm mit der Plugin-Liste
// und seinen drei Zuständen (betreuung-schirm.js über bildschirm.js), Kalenderblätter Jan bis Jun mit Mo bis So.
//
// Halt titel = Plakat „Betreuung“ im Raum (Maße und Rechnung: betreuung-raum-masse.js, PLAKAT, P.plakat). „Betreuung“ (900) haushoch auf dem Boden, davor „und Absicherung“ (100) auf dem Boden, davor schwebend die
// drei Teilsätze des Leistungssatzes in drei Tiefen, je eine Stufe eingerückt, das Gewicht steigt mit der Zusage (200, 450, 800). Rechts vorn der Papiermonitor (Plugin-Liste, Foto-Textur vom ersten Zeichnen an).
// Flächen: stehende Lettern (K.word, Scharnier am Boden, um 90° − el geneigt) oder freie Flächen senkrecht zur Blickachse der Haltekamera (frei), keine aufrechten 90°-Flächen unter der geneigten Kamera.
// Breitbild: das Ereignis am Halt blendet die drei Sätze ein und spielt danach die Geschichte des Bildschirms (Schild „Update verfügbar“, Balken, Fehlerbild, „Wiederhergestellt“ mit Haken); hochkant steht
// der Monitor rechts neben dem Plakat und spielt sie im eigenen Halt update.
// Gruppen uhr, kalender, beleg rechts vom Plakat (Breitbild Konstrukt links neben der Textspalte, hochkant dahinter), alle Zeilen auf dem Boden, zur Kamera geneigt, in der Tiefe gestaffelt (luecke): im Bild liest
// man von oben nach unten. Die fette Zeile steht in der Fahrt zum Halt auf, die dünnen blenden im Ereignis ein; an der Uhr rasen dazu die Zeiger („noch am selben Tag“), am Kalender schlagen die Blätter um,
// bei den Belegen stehen vier Kärtchen mit den Bildschirmfotos der betreuten Seiten (bilder/betreuung-*.jpg, Bildschirm = scharf am Halt) über ihren Beschriftungen.
// Weg des Punktes (Tron): vom Eingang links neben dem Bildrand nach hinten auf z 0, dann die rote Linie des Plakats bis zum Halt titel (links vom Monitor), weiter in +x vor allen Gruppen (hochkant mit Halt update
// vor dem Monitor), hinter der letzten Gruppe nach hinten zum Ausgang. Ecken .45, keine Diagonalen, nirgends durch Schrift oder Gerät.
// Scharf am Halt: über jedem Druck liegt HTML (raumtext, opsz 32); Bildschirme über bildschirm.js. Stellgrößen und Kamera: betreuung-raum-masse.js und werkzeug/haltepunkte/betreuung-raum.mjs (lesen dieselben Zahlen).
import { tronWeg } from "./tron.js";
import { bildschirm, bildBereit } from "./bildschirm.js";
import { raumtext } from "./raumtext.js";
import { listeLayout } from "./betreuung-schirm.js";
import { TEXTE } from "./inhalt/betreuung.js";
import { masse, BAU, ORD, GRUPPEN, BASIS, LH, SCHIRM, UHR, KAL, KARTE, BILD, KOPF, LEISTUNG, WORTLAUT, EREIGNIS_SEK, fensterTitel, fensterKonstrukt, fensterGruppe } from "./betreuung-raum-masse.js";

// Inter (variabel) aus fonts/ der Seite, eigener Familienname wie im Muster; der Bau der Drucke braucht die geladene Schrift (Wartepunkt auf oberster Ebene, folge.js baut die Szene danach)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[betreuung-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, das Plakat steht in der Ersatzschrift:", e); }
// Bildschirmfotos der Belege vor dem Bau laden (höchstens 4 s): die Textur jedes Kärtchens zeigt das Foto vom ersten Zeichnen an
await Promise.race([Promise.all(Object.values(BILD).map(bildBereit)), new Promise(r => setTimeout(r, 4000))]);

const ink = a => `rgba(48,48,51,${a})`;
const SCR = "#3a3a3e", RED = "#d40235";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

// Zifferblatt der Tischuhr (Front als Druck: Rahmen, weiße Scheibe, zwölf Striche, keine Ziffern), Maße UHR
function clockFront(x, W, H) {
  const s = W / UHR.W, cx = W / 2, cy = (UHR.H - UHR.cv) * s, r = UHR.r * s;
  x.strokeStyle = ink(.3); x.lineWidth = .014 * s; rr(x, .05 * s, .05 * s, W - .1 * s, H - .1 * s, .04 * s); x.stroke();
  x.fillStyle = "#ffffff"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  x.strokeStyle = ink(.6); x.lineWidth = .02 * s; x.stroke();
  x.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, big = i % 3 === 0, r0 = (big ? .29 : .33) * s, r1 = .37 * s;
    x.strokeStyle = ink(big ? .78 : .5); x.lineWidth = (big ? .03 : .016) * s;
    x.beginPath(); x.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); x.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1); x.stroke();
  }
  x.fillStyle = ink(.1); x.fillRect(.05 * s, H - .1 * s, W - .1 * s, .045 * s);
}

export default function* (K) {
  const { F, R, Q, PI, THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), B = BAU[fmt], O = ORD[fmt], RAD = PI / 180;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const GERC = c3("#d8dbe1"), STEMC = c3("#c1c4c9"), CASE = c3("#e6e9ee"), FRONTC = c3("#e0e3e8"), CALC = c3("#e0e3e8"), PAGE = c3("#f6f8fe"), CARD = c3("#eef0f4");

  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau); opsz 32 am HTML wie im Muster
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  // Bauzustand des letzten Bildes (Bildschirm, Zeiger)
  let bJetzt = 0;
  K.anim(b => { bJetzt = b; if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  const schrift = (wt, o = {}) => ({ fam: PLAKAT_FAM, wt, track: 0, col: INK, lh: LH, ...o });
  // Freie Fläche senkrecht zur Blickachse einer Kamera mit Höhe el: B = linker Punkt der Grundlinie der letzten Zeile (Textur: Rand padX, Unterkante bfb)
  const ausrichten = (pr, Bp, el) => {
    const se = Math.sin(el), ce = Math.cos(el), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, ce, -se);
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.set(Bp[0], Bp[1], Bp[2]).addScaledVector(X, pr.w / 2 - pr.t.padX * pr.e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * pr.e);
    pr.mesh.updateMatrix(); return pr;
  };
  // Stehende Lettern: eine Zeile, Scharnier am Boden bei z, Fläche um ang geneigt, Grundlinie base über dem Scharnier (auf der Fläche gemessen), ohne Abdruck (im Plakat läge er versetzt und zeigte ein blasses Doppel)
  const lettern = (zeile, e, x, z, t0, d, wt, base, grp, ang, o = {}) => K.word([zeile], e, x, z, t0, d, { ...schrift(wt, { lh: 1.08 }), ...o, clock: "b", on: t0, fade: d * .5, over: .05, grp, base, noImprint: true, ang });
  const breiteWarnen = (pr, soll, was) => { if (pr.t.tw * pr.e > soll * 1.03 + 1e-3) console.warn(`[betreuung-raum] ${was}: ${(pr.t.tw * pr.e).toFixed(2)} breit, gerechnet ${soll.toFixed(2)} (${fmt}); em in betreuung-raum-masse.js stimmt nicht mit der geladenen Schrift überein (Ersatzschrift?)`); };

  // ---------- Bogen ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Halt titel: Plakat (Teile und Maße: M.titel.teile) ----------
  const FT = fensterTitel(fmt), TI = M.titel, grpT = "br-titel", ELT = TI.el * RAD;
  const wortlaut = (soll, ist, was) => { if (soll !== ist) console.warn(`[betreuung-raum] Wortlaut ${was} (${fmt}) weicht ab: „${ist}“ statt „${soll}“`); };
  const teileVon = k => TI.teile.filter(t => t.satz === k).sort((a, b) => a.stufe - b.stufe);
  wortlaut(KOPF, teileVon(-1).flatMap(t => t.zeilen).join(" "), "Kopf");
  wortlaut(LEISTUNG, teileVon(0).flatMap(t => t.zeilen).join(" "), "Leistungssatz");
  for (const k of ["uhr", "kalender", "belegKopf", "belegSatz"]) wortlaut(WORTLAUT[k].soll, WORTLAUT[k][fmt].join(" "), k);
  const druckeT = [];
  for (const t of TI.teile) {
    let pr;
    const o = schrift(t.wt, { lh: t.lh || 1.2, ...(t.hi ? { hi: t.hi } : {}) });
    if (t.stehend) {
      const z = t.id === "kopf" ? FT.kopf : FT.und;
      pr = K.word(t.zeilen, t.e, t.B[0], t.zb, z.t0, z.d, { ...o, clock: "b", on: z.t0, fade: z.d * .5, over: .05, grp: grpT, ang: TI.ang, base: t.base, noImprint: true });
    } else {
      const z = FT.saetze[t.stufe];
      pr = ausrichten(K.print(t.zeilen, t.e, z.on, { ...o, fade: z.fade, grp: grpT }), t.B, ELT);
    }
    breiteWarnen(pr, t.W, t.id);
    rt(pr, { halte: ["titel"], opsz: true });
    t.pr = pr; druckeT.push(pr);
    yield "plakat";
  }
  for (const t of TI.teile) if (t.warn) console.warn("[betreuung-raum] " + t.warn);          // schwebende Fläche zu dicht am Boden (betreuung-raum-masse.js, plakatBauen)

  // Halt der Szene, an dem die Kamera gerade steht (null in der Fahrt oder in einer anderen Szene)
  const I0 = druckeT[0].I;
  const amHalt = () => { const h = K.halt ? K.halt() : null; return h && !h.bewegt && h.I === I0 && O.includes(h.name) ? h.name : null; };

  // ---------- Papiermonitor mit der Plugin-Liste (Breitbild im Plakat rechts vorn, hochkant rechts neben dem Bild, Halt update) ----------
  const PX = N ? 150 : 170, quiet = [], geruest = [];
  const bs = (w, u) => w[0] + (w[1] - w[0]) * u, ds = (w, a, b) => bs(w, b) - bs(w, a);
  {
    const mo = TI.monitor, s = mo.s, W = mo.W, Hs = mo.Hs, cx = mo.x, zP = mo.z, kf = fensterKonstrukt(fmt, 0), tag = "br-monitor";
    F.part(tag, kf.geruest[0] - .02, .015); geruest.push(tag);
    const face = K.decal(Math.round(W * PX), Math.round(Hs * PX), (x, Wp, Hp) => {
      const q = Wp / W;
      x.fillStyle = SCR; rr(x, 0, 0, Wp, Hp, s.rad * q); x.fill();
      x.fillStyle = "#eef1f6"; rr(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, Math.min(s.dw, s.dh) * q * .018); x.fill();
    }, W, Hs, bs(kf.geraet, .7), ds(kf.geraet, .7, 1));
    const neck = s.neck;
    const nd = K.panel(R, [cx - W / 2, zP], [cx + W / 2, zP], [0, -1], bs(kf.geraet, .05), ds(kf.geraet, .05, 1), Q, { over: .03 });
    K.rect(nd, W / 2 - s.nw / 2, 0, W / 2 + s.nw / 2, neck + .02, STEMC, .5);
    K.rect(nd, 0, neck, W, neck + Hs, GERC, .5);
    K.onPanel(nd, face, W / 2, neck + Hs / 2, 1, null, .004);
    const vDisp = neck + Hs - s.bt - s.dh / 2;
    const fw2 = 1.15 * mo.k, fd = .5 * mo.k;
    K.onFlat(R, K.decal(Math.round(fw2 * 120), Math.round(fd * 120), (x, Wp, Hp) => {
      x.fillStyle = "#c1c4c9"; rr(x, 0, 0, Wp, Hp, Hp * .35); x.fill();
      x.strokeStyle = ink(.28); x.lineWidth = Math.max(1.2, Hp * .03); rr(x, 1, 1, Wp - 2, Hp - 2, Hp * .35); x.stroke();
    }, fw2, fd, bs(kf.geraet, .05), ds(kf.geraet, .05, .3)), cx, zP - .02, .004);
    quiet.push(nd);
    // Zustand der Plugin-Liste aus b (Fenster FT.schirm): p Schild springt auf, g Balken, f Fehlerbild kippt ein (kipp), m Wiederherstellung; auf 1/400 gerundet, damit das HTML nicht in jedem Bild neu gesetzt wird
    const S = FT.schirm, q3 = v => Math.round(v * 400) / 400;
    const listeZ = () => { const b = bJetzt; return { p: q3(sm((b - S.schild[0]) / (S.schild[1] - S.schild[0]))), g: q3(sm((b - S.balken[0]) / (S.balken[1] - S.balken[0] - .002))), f: q3(sm((b - S.fehler[0]) / S.kipp)), m: q3(sm((b - S.heil[0]) / (S.heil[1] - S.heil[0]))) }; };
    const MS = bildschirm(K, {
      name: "betreuung-raum-plugins", W: SCHIRM.W, H: SCHIRM.H, w: s.dw, h: s.dh, layout: z => listeLayout(z), zustand: listeZ,
      sicht: () => amHalt() ? 1 : 0, textur: 1.5,
      aufsetzen: pr => K.onPanel(nd, pr, W / 2, vDisp, 1, null, .008)
    });
    MS.pr.on = kf.foto[0]; MS.pr.fade = kf.foto[1] - kf.foto[0];
    F.geruest({ tags: [tag], t0: kf.geruest[0], t1: kf.geruest[1], du: .012, a: .5 });
  }
  yield "monitor";

  // ---------- Gruppen: Zeilen auf dem Boden, zur Kamera geneigt, in der Tiefe gestaffelt ----------
  const ELG = M.el.gruppe * RAD, ANG_G = PI / 2 - ELG, SG = Math.sin(ELG), CG = Math.cos(ELG);
  // Zeile einer Gruppe: fett = stehende Lettern (Fahrt), sonst freie Fläche, die im Ereignis einblendet
  const zeileBauen = (G, t, fw, grp) => {
    const x = G.gx + t.x;
    if (t.fett) {
      const n = t.zeilen.length;
      return t.zeilen.map((zl, k) => { const pr = lettern(zl, t.e, x, t.z, fw.fett.t0 + k * fw.fett.d * .3, fw.fett.d * .7, t.wt, (BASIS + (n - 1 - k) * 1.08) * t.e, grp, ANG_G, { hi: 2 }); rt(pr, { halte: [G.name], opsz: true }); return pr; });
    }
    const w = fw.frei(t.reihe, t.n), pr = K.print(t.zeilen, t.e, w.on, { ...schrift(t.wt, { hi: 2 }), fade: w.fade, grp });
    ausrichten(pr, [x, BASIS * t.e * CG, t.z - BASIS * t.e * SG], ELG);
    rt(pr, { halte: [G.name], opsz: true });
    return [pr];
  };
  // Faltschachtel wie K.box, aber ohne Schnittlöcher im Bogen (nocut): K.box ließ um die Schachtel ein Kreuz aus vier Löchern, das von den Nachbarhalten aus als flache Flecken im Bild lag, und das Loch der
  // Front lag am Halt uhr als großer heller Fleck vor der Uhr. Den Schnitt im Bogen behält nur der Monitor (wie die Geräte im Muster).
  const schachtel = (x0, x1, z0, z1, H, t0, d, col, fcol) => {
    const W = x1 - x0, Dp = z0 - z1, tw = d * .55, ts = d * .12, on = { over: .03, nocut: 1, nofold: 1 };
    const fr = K.panel(R, [x0, z0], [x1, z0], [0, 1], t0, tw, Q, on); K.rect(fr, 0, 0, W, H, fcol);
    const bk = K.panel(R, [x0, z1], [x1, z1], [0, -1], t0, tw, Q, on); K.rect(bk, 0, 0, W, H, col);
    const lf = K.panel(R, [x0, z0], [x0, z1], [-1, 0], t0 + ts, tw, Q, on); K.P(lf, [[0, 0], [Dp, 0], [Dp, H], [0, H]], col);
    const rt2 = K.panel(R, [x1, z0], [x1, z1], [1, 0], t0 + ts, tw, Q, on); K.P(rt2, [[0, 0], [Dp, 0], [Dp, H], [0, H]], col);
    const top = K.panel(bk, bk.uv(0, H), bk.uv(W, H), [0, -1], t0 + d * .5, d * .5, Q, on); K.rect(top, 0, 0, W, Dp, col);
    return { fr, bk, lf, rt: rt2, top };
  };
  const gruppenBau = {};
  for (const G of M.gruppen) {
    const fw = fensterGruppe(fmt, G.name), grp = "br-" + G.name, nFrei = G.zeilen.filter(t => !t.fett).length;
    const drucke = [];
    for (const t of G.zeilen) { t.n = nFrei; const ps = zeileBauen(G, t, fw, grp); for (const pr of ps) breiteWarnen(pr, t.w, `${G.name} ${t.id}`); drucke.push(...ps); }
    gruppenBau[G.name] = { G, fw, drucke };
    yield "gruppe";

    if (G.uhr) {
      // ----- Tischuhr: Faltschachtel, Front zur Kamera, Zifferblatt als Druck; die Zeiger rasen im Ereignis (24 Runden des Minutenzeigers = ein Tag), Anlauf und Auslauf weich -----
      const U = G.uhr, kf = fensterKonstrukt(fmt, 1), tag = "br-uhr", x0 = G.gx + U.x0, z0 = U.z;
      F.part(tag, kf.geruest[0] - .02, .015); geruest.push(tag);
      const ck = schachtel(x0, x0 + U.W, z0, z0 - U.D, U.H, bs(kf.geraet, 0), ds(kf.geraet, 0, 1), CASE, FRONTC);
      K.onPanel(ck.fr, K.decal(Math.round(U.W * 600), Math.round(U.H * 600), clockFront, U.W, U.H, bs(kf.foto, 0), ds(kf.foto, 0, 1)), U.W / 2, U.H / 2, -1);
      quiet.push(ck.fr);
      const hands = new THREE.Group(); K.add(hands);
      F.attach(ck.fr, hands, ck.fr.uv(U.W / 2, UHR.cv), [0, 1], -1, .006);
      const hm = () => new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const hand = (w, l, tail, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l + tail).translate(0, (l - tail) / 2, z), hm()); m.renderOrder = 5; hands.add(m); return m; };
      const sc = UHR.r / .52, hH = hand(.05 * sc, .27 * sc, .06 * sc, 0), hMin = hand(.03 * sc, .42 * sc, .07 * sc, .0005);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(.04 * sc, 24).translate(0, 0, .001), hm()); cap.renderOrder = 5; hands.add(cap);
      const fan = new THREE.Mesh(new THREE.CircleGeometry(.42 * sc, 48).translate(0, 0, .0003), hm()); fan.renderOrder = 5; hands.add(fan);
      const [G0, G1] = fw.rasen, TURNS = 24, H_ON = kf.foto[0], H_D = kf.foto[1] - kf.foto[0];
      const sm5 = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * v * (v * (v * 6 - 15) + 10), sm5d = v => v <= 0 || v >= 1 ? 0 : 30 * v * v * (v - 1) * (v - 1);
      const minutes = b => .35 * b + TURNS * sm5((b - G0) / (G1 - G0));
      const bProBild = (fw.b - fw.b1) / (EREIGNIS_SEK.uhr * 60);
      K.anim(b => {
        const o = sm((b - H_ON) / H_D), m = minutes(b);
        const perFrame = TURNS * sm5d((b - G0) / (G1 - G0)) / (G1 - G0) * bProBild, f = cl01((perFrame - .05) / .12);     // Schliere, wenn der Minutenzeiger mehr als rund 20° je Bild läuft
        for (const h of [hH, cap]) { h.material.opacity = o; h.visible = o > .001; }
        hMin.material.opacity = o * (1 - .75 * f); hMin.visible = hMin.material.opacity > .001;
        fan.material.opacity = o * .14 * f; fan.visible = fan.material.opacity > .001;
        hMin.rotation.z = -m * 2 * PI;
        hH.rotation.z = -(10 + m) / 12 * 2 * PI;
      });
      F.geruest({ tags: [tag], t0: kf.geruest[0], t1: kf.geruest[1], du: .012, a: .5 });
      yield "uhr";
    }
    if (G.kal) {
      // ----- Aufstellkalender (Zelt): Vorderseite am Fuß, Rückseite über den Rücken; die Blätter (Jan bis Jun) schlagen im Ereignis über den Rücken um, Jun bleibt oben -----
      const C = G.kal, kf = fensterKonstrukt(fmt, 2), tag = "br-kalender", x0 = G.gx + C.x0, z0 = C.z, CW = C.CW, L = C.L, AL = C.AL, ko = { over: .03, nocut: 1, nofold: 1 };     // ohne Schnittloch im Bogen (es lag als heller Fleck neben dem Zelt)
      F.part(tag, kf.geruest[0] - .02, .015); geruest.push(tag);
      const cf = K.panel(R, [x0, z0], [x0 + CW, z0], [0, -1], bs(kf.geraet, 0), ds(kf.geraet, 0, .8), AL, ko);
      K.rect(cf, 0, 0, CW, L, CALC, .5);
      const cb = K.panel(cf, cf.uv(0, L), cf.uv(CW, L), [0, -1], bs(kf.geraet, 0), ds(kf.geraet, 0, .8), -2 * AL, ko);
      K.rect(cb, 0, 0, CW, L, CALC, .5);
      quiet.push(cf);
      F.part("br-blaetter", kf.foto[0], .004);
      const MON = TEXTE.monate, NP = MON.length, PU0 = KAL.PU0, PWc = CW - 2 * PU0, PL = KAL.PL, PA = PI + 2 * AL - .06, PFD0 = 1.4;
      const [b0, b1] = fw.blatt, PFS = (b1 - b0) / (NP - 2 + PFD0), PFD = PFS * PFD0;
      const GRID = { x0: .15, x1: PWc - .15, yH: .52, y1: .59, dy: .092 };
      const pageBase = k => (x, W, H) => {
        const s = W / PWc, fam = '"Inter", system-ui, sans-serif';
        x.fillStyle = ink(.8); x.fillRect(0, 0, W, .16 * s);
        x.fillStyle = "#ffffff"; for (const u of [.4, PWc - .4]) { x.beginPath(); x.arc(u * s, .08 * s, .033 * s, 0, 2 * Math.PI); x.fill(); }
        x.fillStyle = ink(.96); x.font = `700 ${.2 * s}px ${fam}`; x.textAlign = "left"; x.textBaseline = "alphabetic";
        x.fillText(MON[k].toUpperCase(), GRID.x0 * s, .39 * s);
        const cw = (GRID.x1 - GRID.x0) / 7, lead = (new Date(2026, k, 1).getDay() + 6) % 7, nd = new Date(2026, k + 1, 0).getDate();
        x.textAlign = "center";
        x.fillStyle = ink(.3); x.fillRect(GRID.x0 * s, (GRID.yH + .032) * s, (GRID.x1 - GRID.x0) * s, .007 * s);
        x.font = `600 ${.06 * s}px ${fam}`; if ("letterSpacing" in x) x.letterSpacing = (.011 * s) + "px";
        TEXTE.wochentage.forEach((d, i) => { x.fillStyle = i === 6 ? RED : ink(.66); x.fillText(d, (GRID.x0 + (i + .5) * cw) * s, GRID.yH * s); });
        if ("letterSpacing" in x) x.letterSpacing = "0px";
        x.font = `500 ${.082 * s}px ${fam}`;
        for (let d = 1; d <= nd; d++) {
          const c = (lead + d - 1) % 7, r = Math.floor((lead + d - 1) / 7);
          x.fillStyle = c === 6 ? RED : ink(.9); x.fillText(String(d), (GRID.x0 + (c + .5) * cw) * s, (GRID.y1 + r * GRID.dy + .078) * s);
        }
      };
      const pageCheck = (x, W, H) => {
        const s = W / PWc; x.strokeStyle = ink(.86); x.lineWidth = .045 * s; x.lineCap = "round"; x.lineJoin = "round";
        const c = PWc - .46; x.beginPath(); x.moveTo((c - .14) * s, .25 * s); x.lineTo((c - .04) * s, .34 * s); x.lineTo((c + .16) * s, .14 * s); x.stroke();
      };
      for (let k = 0; k < NP; k++) {
        const last = k === NP - 1, t0 = last ? 9 : b0 + k * PFS;
        const pg = K.panel(cf, cf.uv(PU0, L), cf.uv(PU0 + PWc, L), [0, 1], t0, PFD, PA, { nocut: 1, nofold: 1, lv: cf.lvl + 2 * (NP - k), bounce: .03 });
        K.rect(pg, 0, 0, PWc, PL, PAGE, .5);
        const base = K.decal(Math.round(PWc * 500), Math.round(PL * 500), pageBase(k), PWc, PL, -1, .02);
        const chk = K.decal(Math.round(PWc * 500), Math.round(PL * 500), pageCheck, PWc, PL, -1, .015);
        chk.mesh.renderOrder = 4; base.mat.polygonOffset = false; chk.mat.polygonOffset = false;           // Druck dicht über seinem Blatt, der Tiefentest verdeckt ihn hinter dem Blatt darüber
        K.onPanel(pg, base, PWc / 2, PL / 2, 1, [0, -1], .0008);
        K.onPanel(pg, chk, PWc / 2, PL / 2, 1, [0, -1], .0011);
      }
      F.geruest({ tags: [tag], t0: kf.geruest[0], t1: kf.geruest[1], du: .012, a: .5 });
      yield "kalender";
    }
    if (G.karten) {
      // ----- Belege: vier Kärtchen (Papier, leicht zurückgelehnt) mit den Bildschirmfotos der Live-Seiten als Bildschirm (scharf am Halt), darunter die Beschriftung als Wortpaar (Name fett, „seit …“ dünn) -----
      const tags = [];
      for (const kk of G.karten) {
        const kf = fensterKonstrukt(fmt, 3 + kk.i), x0 = G.gx + kk.x0, xLab = G.gx + kk.xLab;
        if (kk.bild) {
          const tag = "br-karte" + kk.i; F.part(tag, kf.geruest[0] - .02, .015); geruest.push(tag); tags.push(tag);
          const nd = K.panel(R, [x0, kk.zKarte], [x0 + kk.CW, kk.zKarte], [0, -1], bs(kf.geraet, 0), ds(kf.geraet, 0, 1), Q - KARTE.lean, { over: .03, nocut: 1, nofold: 1 });
          K.rect(nd, 0, 0, kk.CW, kk.CH, CARD, .5);
          quiet.push(nd);
          const src = BILD[kk.bild], Wb = KARTE.bild.W, Hb = KARTE.bild.H;
          const BS = bildschirm(K, {
            name: "betreuung-raum-" + kk.bild, W: Wb, H: Hb, w: kk.IW, h: kk.IH, layout: () => [{ t: "r", x: 0, y: 0, w: Wb, h: Hb, f: "#e4e7ec" }, { t: "i", x: 0, y: 0, w: Wb, h: Hb, src }], zustand: () => ({ foto: 1 }),
            sicht: () => amHalt() ? 1 : 0, textur: 1.5,
            aufsetzen: pr => K.onPanel(nd, pr, kk.CW / 2, kk.CH / 2, 1, null, .008)
          });
          BS.pr.on = kf.foto[0]; BS.pr.fade = kf.foto[1] - kf.foto[0];
        }
        const n = kk.zeilen.length;
        kk.zeilen.forEach((q, k) => { const pr = lettern(q.z, kk.e, xLab, kk.zLab, fw.fett.t0 + .01 + k * fw.fett.d * .3, fw.fett.d * .7, q.wt, (BASIS + (n - 1 - k) * 1.08) * kk.e, grp, ANG_G, { hi: 2 }); breiteWarnen(pr, kk.w, "Beschriftung " + kk.i); rt(pr, { halte: [G.name], opsz: true }); });
      }
      for (const tg of tags) { const kf = fensterKonstrukt(fmt, 3 + +tg.slice(-1)); F.geruest({ tags: [tg], t0: kf.geruest[0], t1: kf.geruest[1], du: .012, a: .5 }); }
      yield "belege";
    }
  }
  F.spur({ tags: geruest, quiet, a: .3 });
  if (typeof window !== "undefined") window.__betreuungRaum = { M, teile: TI.teile.map(t => [t.id, t.pr.t.lines]) };

  // ---------- Tron-Weg ----------
  // Ecken .45 (je zwei Ecken mindestens 1,0 auseinander). Vom Eingang links neben dem Bildrand nach hinten auf z 0, als rote Linie des Plakats nach rechts bis zum Halt titel (links vom Monitor), weiter in +x
  // vor allen Gruppen von Halt zu Halt (hochkant mit Halt update vor dem Monitor), hinter der letzten Gruppe nach hinten zum Ausgang. Nirgends durch Schrift oder Gerät (Monitor steht vor bzw. hinter z 0).
  const RB = .45, c0 = .035, D = M.dots;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o });
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB }), w(D.titel, 0, { name: "titel" })];
    if (N) pts.push(w(D.update, 0, { name: "update" }));
    for (const nm of GRUPPEN) pts.push(w(D[nm], 0, { name: nm }));
    const last = M.gruppen[M.gruppen.length - 1], xLast = last.gx + last.x1;
    const xe = out[0] > xLast + RB + .05 ? out[0] : xLast + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und Masse müssen gleich sein)
  K.post(() => { if (K.__brGeprueft || !K.hz) return; K.__brGeprueft = true; for (const q of K.hz.stops) if (B[q.name] !== undefined && Math.abs(B[q.name] - q.b) > 1e-6) console.error(`[betreuung-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${B[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .05, out: .22 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, gruppen: gruppenBau, teile: TI.teile }
  };
}
