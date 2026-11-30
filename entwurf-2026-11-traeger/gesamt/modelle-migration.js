// Die Modelle der Szene Migration, frei auf der Seite: Röhrenmonitor (Keilgehäuse aus Papier, klappt auf, zerfällt am Ende Teil für Teil), Flachbildschirm (monitor.js, klappt hoch),
// die beiden Bildschirme (PDF-Betrachter mit Katalog, Onlinekatalog) und der Transfer (sechs Stücke und die Leiste lösen sich von der Druckseite und rasten im Onlinekatalog ein).
// Aus migration-raum.js der Szene (entwurf-2026-11/seite/) übernommen: Gehäuse, Gläser, Rückklappen, Monitor, Bildschirme, Stücke und Bleistiftspur unverändert, Bauzustände wie dort (ablauf.js).
// Weggelassen: Schrift im Raum (der Text steht als HTML in der Seite), Bogen, Raster, Weg des Punktes (die rote Linie ist in der Seite gezeichnet, buehne3d.js rechnet sie aus lage.js).
// Neu: weicher Schatten unter jedem Gerät, solange es steht (K.schatten, kern-klein.js). Maße und Stellung der Geräte: lage.js (MIG, geraeteMig).
// Gesamtfassung (19.11.2026): Kopie von entwurf-2026-11-traeger/migration-modelle/modelle.js; geändert sind nur die Herkunft der Maße (geraeteMig) und die Auflösung der Bildschirmtexturen (2 statt 1,5: die Geräte stehen größer).
import { monitor } from "./monitor.js";
import { bildBereit } from "./bildschirm.js";
import { ALT } from "./migration-schirme.js";
import { NEU_R } from "./migration-raum-layout.js";
import { schirme, stueckeFliegen, BILD_LISTE } from "./schirme.js";
import { BZ, e2b, bVon } from "./ablauf.js";
import { geraeteMig, MIG, migHebung, migMatrix } from "./lage.js";
import { fliegerMigration } from "./flieger3d.js";

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

export async function modelle(K, fmt, handy = false) {
  const { F, R, THREE, sm } = K, N = fmt === "n", G = geraeteMig(fmt, handy);
  // Hebung (lage.js MIG.hebung; Erik, 24.11.2026): nach dem Transfer rücken Flachbildschirm (hoch, größer, gedreht) und Röhrenmonitor (links unten, kleiner) am Modell, ohne Kamerafahrt. Jedes Gerät hängt an einer Hülle
  // (Schiebeknoten ohne Lauf, falt.js bleibt unberührt) und einem Fühler gleich dahinter: der Fühler rechnet bei jedem Zustand die Abbildung migMatrix aus dem Scrollstand (K.szT, szT) in die Matrix der Hülle ein, alles
  // darunter (Wände, Drucke, Bildschirme, Gerüst, Schatten) geht mit. Hülle und Fühler stehen vor dem Lauf der Teile (t0 weit hinter dem Bauzustand: kein Beitrag zu Farbe und Haarkanten). Handy: keine Hülle.
  const huelle = (par, dev) => {
    if (handy) return par;
    const h = F.slide(par, [0, 0, 0], 10, 1, { ease: () => 0 });
    F.slide(h, [0, 0, 0], 10, 1, { ease: () => {
      const u = migHebung(K.szT); if (!(u > 0)) return 0;
      const A = migMatrix(u, dev, G), M = h.M, m = M.slice();
      for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) M[r * 4 + q] = A[r * 4] * m[q] + A[r * 4 + 1] * m[4 + q] + A[r * 4 + 2] * m[8 + q] + (q === 3 ? A[r * 4 + 3] : 0);
      return 0;
    } });
    return h;
  };
  if (!handy) Object.defineProperty(K, "takt", { configurable: true, get: () => 1e-6 * migHebung(K.szT) });   // ändert sich mit der Hebung: falt.js update rechnet den Lauf dann neu (b steht still)
  // Schriften und Bilder vor dem Bau (höchstens 4 s): die Texturen der Bildschirme zeigen sie vom ersten Zeichnen an
  const lade = f => document.fonts && document.fonts.load ? document.fonts.load(f).catch(() => {}) : Promise.resolve();
  await Promise.race([Promise.all([lade('400 20px "Inter"'), lade('500 20px "Inter"'), ...BILD_LISTE(fmt).map(bildBereit)]), new Promise(r => setTimeout(r, 4000))]);

  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BODY = c3("#d7dadf"), FRONTC = c3("#cdd0d5");
  const { CW, ISX, TOPI, CHIN, DW, DH, CHT, HB, DEP, X0, X1, ZF, XN, ZFB, NH, NW, FW, DX, DY, CH, BZB, SW, LEAN } = G;
  const U = x => x + NW / 2;
  const bAlt = e => e2b("alt", "satz", e), b3 = e => e2b("mit", "alt", e);

  // ---------- Röhrenmonitor ----------
  F.part("crt", .016, .05);
  const HR = huelle(R, "roehre");
  // Aufklappen im Ereignis alt (e 0 … .3), Zerfall im Ereignis neu (e .72 … 1; eigener Schritt neu-flach, ablauf.js MIG_PLAN)
  const crt = K.box(HR, X0, X1, ZF, ZF - DEP, CHT, bAlt(0), (BZ.alt - BZ.satz) * .3, { col: BODY, fcol: FRONTC, hf: CHT, hb: HB, over: .05 });
  // Gesamtfassung (Halt vorspann, lage.js MIG: die Überschrift steht oben links über dem Röhrenmonitor, während er aufklappt). In der Reihenfolge der Faltschachtel (Rückwand, dann Deckel)
  // stünde der Deckel kurz senkrecht auf der fertigen Rückwand, rund 160 px über dem Gerät, mitten in der Überschrift. Hier schwenkt der Deckel zuerst über die flach liegende Rückwand
  // in die Lage, die er am Ende hat (geneigt nach vorn), und bleibt so, während die Rückwand aufsteht (Winkel des Deckels gegen die Rückwand gerechnet). Zeitfenster und Endzustand bleiben.
  {
    const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, T = .35, A = crt.bk.ang, B = crt.top.ang, wb = x => sm((x - T) / (1 - T));
    crt.bk.t0 = crt.top.t0 = bAlt(0); crt.bk.d = crt.top.d = (BZ.alt - BZ.satz) * .3;
    crt.bk.ease = wb;
    crt.top.ease = x => x < T ? (A + B) / B * sm(x / T) : (A + B - A * wb(x)) / B;
  }
  const PX = N ? 170 : 200;                    // Auflösung der Gehäusedrucke (Bildpunkte je Einheit)
  const glass = K.decal(Math.round(CW * PX), Math.round(CHT * PX), (x, W) => {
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
  // Zerfall (Abschnitt neu-flach, Ereignis neu e .72 … 1; Erik, 20.11.2026: „das auseinanderfallen muss auch etwas komplexer“). Vorher legte sich alles in einem Rutsch zurück; jetzt geht
  // jedes Teil für sich, mit Gewicht: lösen (kippt an, fängt sich), fallen (beschleunigt), zweimal abprallen, dann wird es wieder Papier. Erst die rechte Seitenwand nach außen, dann
  // die Frontwand mit dem Bildschirm nach vorn; der Deckel verliert dabei sein Auflager, rutscht an ihrer Innenseite hinunter und schlägt mit der Spitze auf dem Boden auf (Pultdach von
  // der Rückwand). Dann fällt die Rückwand nach hinten, der Deckel bleibt mit der Spitze am Boden und faltet sich flach auf sie. Zuletzt steht nur die linke Seitenwand, zögert und fällt
  // nach innen auf den frei gewordenen Boden (nach außen läge sie über dem Rand der Bühne). Was liegt, geht ins Papier der Seite über. Zeiten und Prallhöhen: lage.js MIG.zerfall (Anteile des Abschnitts neu-flach). Gerechnet aus dem Scrollstand (K.szT), vorwärts wie rückwärts.
  // Technik: die Winkel kommen über die Knotenoption ease (falt.js; im Aufbau läuft sie wie vorher), die Blende über dn: sie setzt so, dass Farbe und Kanten erst weggehen, wenn das Teil
  // liegt (dn dämpft den Winkel, ease rechnet das heraus).
  const Z = MIG.zerfall, DN = e2b("neu", "mit", .72), B1 = BZ.neu, bU = u => DN + (B1 - DN) * u;
  const uJetzt = () => K.szT === undefined ? null : (bVon(K.szT) - DN) / (B1 - DN);
  const prallT = A => Z.prallZeit * Math.sqrt(A / .1);
  const liegt = z => z.fall[1] + z.prall.reduce((s, A) => s + prallT(A), 0);
  // Stellung eines Teils (1 steht, 0 liegt außen, mit innen 2: liegt innen) im Abschnitt u
  const sturz = (z, u) => z.innen ? 2 - fallen(z, u) : fallen(z, u);
  const fallen = (z, u) => {
    const [a, b] = z.los, [c, d] = z.fall, w0 = 1 - z.kipp * .6;
    if (u <= a) return 1;
    if (u < b) { const p = (u - a) / (b - a); return 1 - z.kipp * (sm(p / .5) - .4 * sm((p - .55) / .45)); }
    if (u <= c) return w0;
    if (u < d) { const p = (u - c) / (d - c); return w0 * (1 - p * p); }
    let t = u - d;
    for (const A of z.prall) { const T = prallT(A); if (t < T) { const q = t / T; return A * 4 * q * (1 - q); } t -= T; }
    return 0;
  };
  // Blende: Farbe und Kanten gehen in blass weg, sobald das Teil liegt (falt.js: im letzten Fünftel von dn)
  const blende = z => { const s = liegt(z), F = Z.blass; return { t0: bU(s - 4 * F), d: (B1 - DN) * 5 * F }; };
  const dnFaktor = (dn, b) => { const y = Math.min(1, Math.max(0, (b - dn.t0) / dn.d)); return 1 - y * y * (3 - 2 * y); };
  const lauf = (nd, auf, stellung) => {
    nd.ease = x => {
      const u = uJetzt(); if (u === null || u <= 0) return auf(x);
      const w = stellung(u); if (w === 0) return 0;
      return w / Math.max(1e-4, dnFaktor(nd.dn, bU(u)));
    };
  };
  const mechOf = nd => x => K.mech(x, nd.over);
  crt.lf.dn = blende(Z.links); crt.rt.dn = blende(Z.rechts); crt.fr.dn = blende(Z.front); crt.bk.dn = crt.top.dn = blende(Z.rueck);
  lauf(crt.lf, mechOf(crt.lf), u => sturz(Z.links, u));
  lauf(crt.rt, mechOf(crt.rt), u => sturz(Z.rechts, u));
  lauf(crt.fr, mechOf(crt.fr), u => sturz(Z.front, u));
  lauf(crt.bk, crt.bk.ease, u => sturz(Z.rueck, u));
  // Deckel im Seitenriss (z nach vorn, y hoch): Winkel phi seiner Richtung (−cos phi, sin phi) ab der Rückwand-Bodenrichtung; relativ zur Rückwand psi = phi − Rückwandwinkel
  {
    const QQ = Math.PI / 2, zB = ZF - DEP, Lz = crt.topL, Bt = crt.top.ang;
    const phiVon = u => {
      const tb = QQ * sturz(Z.rueck, u), tf = QQ * sturz(Z.front, u);
      const Tz = zB - HB * Math.cos(tb), Ty = HB * Math.sin(tb);
      const phi0 = tb + Bt, phiBoden = Math.PI + Math.asin(Math.min(1, Ty / Lz));
      // an der Innenseite der Frontwand: Schnitt des Kreises um die Oberkante der Rückwand mit der Frontwand (von ihrem Scharnier aus, höchstens bis zur Oberkante)
      const cf = Math.cos(tf), sf = Math.sin(tf), dz = ZF - Tz, dy = -Ty, bq = dz * cf + dy * sf, cq = dz * dz + dy * dy - Lz * Lz, D = bq * bq - cq;
      let phiFront = null;
      if (D >= 0) {
        const s = -bq + Math.sqrt(D);
        if (s > CHT + 1e-6) phiFront = phi0;
        else if (s >= 0) { const Pz = ZF + s * cf, Py = s * sf; phiFront = Math.atan2(Py - Ty, Tz - Pz); if (phiFront < 0) phiFront += 2 * Math.PI; }
      }
      return Math.max(phi0, phiFront === null ? phiBoden : Math.min(phiFront, phiBoden));
    };
    // Aufschlag des Deckels: erster Anteil, an dem er nicht mehr an der Frontwand hängt; danach ein Prall (deckelPrall im Bogenmaß)
    let uAuf = 1;
    for (let u = Z.front.los[0]; u < 1; u += .002) { const tf = QQ * sturz(Z.front, u), tb = QQ * sturz(Z.rueck, u), Ty = HB * Math.sin(tb); if (Ty / Lz < 1 && phiVon(u) >= Math.PI + Math.asin(Ty / Lz) - 1e-4 && tf < QQ * .9) { uAuf = u; break; } }
    const TD = prallT(Z.deckelPrall * 1.25);
    lauf(crt.top, crt.top.ease, u => {
      const tb = QQ * sturz(Z.rueck, u); let phi = phiVon(u);
      const t = u - uAuf; if (t > 0 && t < TD) { const q = t / TD; phi -= Z.deckelPrall * 4 * q * (1 - q); }
      return (phi - tb) / Bt;
    });
  }
  // Lüftungsschlitze auf dem Deckel: liegt er gefaltet mit der Außenseite nach oben auf der Rückwand, gehen sie mit seiner Farbe weg
  vent.sched = b => 1 - sm((b - crt.bk.dn.t0 - .8 * crt.bk.dn.d) / (.2 * crt.bk.dn.d));

  // ---------- Flachbildschirm: der gemeinsame Monitor (monitor.js) steht im Ereignis mit auf (e 0 … .2) ----------
  F.part("neu", .03, .05);
  const HF = huelle(R, "flach");
  // Polish R2 (Restpunkt „beim Hochklappen kurz eine leere helle Fläche vor dem Rahmen“): Rahmen und Anzeige drucken sich schon, während das Blatt aufsteht (ab rund einem Achtel
  // seines Aufklappens an, bis es zur Hälfte steht), nicht erst, wenn es fast steht; das Blatt selbst ist gehäusegrau (blatt), seine Rückseite war beim Aufklappen leeres helles Papier
  const RAHMEN_AB = b3(.084), RAHMEN_D = b3(.096) - b3(.084);
  const MON = monitor(K, { par: HF, x: XN, z: ZFB, breite: DX, hoehe: DY, kinn: CH, hals: NH, halsBreite: NW, fuss: FW, fussTiefe: NH, rand: G.rand, rahmen: BZB, neigung: LEAN, px: N ? PX : 260, blatt: N ? undefined : "#cdd0d5",
    zeit: { fuss: [b3(0), b3(.08) - b3(0)], hals: [b3(.03), b3(.12) - b3(.03)], schirm: [b3(.08), b3(.2) - b3(.08)], rahmen: [RAHMEN_AB, RAHMEN_D] } });
  const { scr } = MON;
  // Polish C4 (Sollte, 23.11.2026; Befund: heller Rahmen plus dunkler Innenrahmen, Fuß blass): Rahmen einfarbig wie der Monitor der Neuen Website – ein Druck über dem ganzen Blatt in
  // RAHMEN_NEU mit der Anzeige ausgespart (die Bildschirme liegen darüber), blendet mit dem Rahmendruck von monitor.js ein; Fuß und Hals bekommen einen kräftigeren Druck (FUSS_NEU, Haarkante)
  const RAHMEN_NEU = "#3a3d42", FUSS_NEU = "#c1c4c9";
  if (!N) {
    const PXR = 220, { SL: SLm } = MON.M, rx = (SW - DX) / 2, ry = SLm - CH - DY;
    const rahmenNeu = K.decal(Math.round(SW * PXR), Math.round(SLm * PXR), (x, Wp, Hp) => {
      const q = Wp / SW;
      x.fillStyle = RAHMEN_NEU; rr(x, 0, 0, Wp, Hp, .1 * q); x.fill();
      x.clearRect(rx * q, ry * q, DX * q, DY * q);
      x.fillStyle = "#55585e"; rr(x, Wp / 2 - .05 * q, Hp - CH * q * .55, .1 * q, .1 * q, .05 * q); x.fill();   // Lämpchen im Kinn
    }, SW, SLm, RAHMEN_AB, RAHMEN_D);
    K.onPanel(scr, rahmenNeu, U(0), SLm / 2, -1, null, .017);
    const fuss = K.decal(Math.round(FW * 160), Math.round(NH * 160), (x, Wp, Hp) => {
      x.fillStyle = FUSS_NEU; rr(x, 0, 0, Wp, Hp, Hp * .22); x.fill();
      x.strokeStyle = ink(.34); x.lineWidth = Math.max(1.5, Hp * .025); rr(x, 1, 1, Wp - 2, Hp - 2, Hp * .22); x.stroke();
    }, FW, NH, b3(.06), .03);
    K.onFlat(HF, fuss, XN, ZFB + NH / 2, .046);
    const hals = K.decal(Math.round(NW * 220), Math.round(NH * 220), (x, Wp, Hp) => {
      x.fillStyle = FUSS_NEU; x.fillRect(0, 0, Wp, Hp);
      x.strokeStyle = ink(.3); x.lineWidth = Math.max(1.5, Wp * .03); x.beginPath(); x.moveTo(1, 0); x.lineTo(1, Hp); x.moveTo(Wp - 1, 0); x.lineTo(Wp - 1, Hp); x.stroke();
    }, NW, NH, b3(.1), .03);
    K.onPanel(MON.neck, hals, NW / 2, NH / 2, -1, null, .012);
  }

  // ---------- Schatten: weiches Oval unter jedem Gerät, solange es steht (die Seite ist der Boden) ----------
  // Flachbildschirm (Polish P2): unter dem Fuß (seiner Standfläche), nicht unter dem ganzen Bildschirm (vorher eine breite Wolke rechts neben dem Fuß)
  const schatten = K.schatten;
  schatten(X0, X1, ZF - DEP, ZF, b => sm((b - bAlt(.1)) / (bAlt(.3) - bAlt(.1))) * (1 - sm((b - bU(Z.schatten[0])) / (bU(Z.schatten[1]) - bU(Z.schatten[0])))), HR);
  schatten(XN - FW / 2, XN + FW / 2, ZFB, ZFB + NH, b => sm((b - b3(.06)) / (b3(.2) - b3(.06))), HF);

  // ---------- Bildschirme: HTML im Ereignis, Textur unterwegs (schirme.js; Ablauf wie migration-schirme.js) ----------
  const kA = DW / ALT[fmt].W, kN = DX / NEU_R[fmt].W;
  const uvAlt = (px, py) => [ISX + px * kA, CHIN + DH - py * kA], uvNeu = (px, py) => [U(-DX / 2 + px * kN), CH + DY - py * kN];
  const S = schirme(K, {
    alt: { nd: crt.fr, u: ISX + DW / 2, v: CHIN + DH / 2, w: DW, h: DH },
    neu: { nd: scr, u: U(0), v: CH + DY / 2, w: DX, h: DY },
    plugAlt: 0, plugNeu: NEU_R[fmt].W / 2,
    an: { alt: [bAlt(0), bAlt(.1)], neu: [b3(.086), b3(.1)] }, textur: 2
  });

  // ---------- Transfer: von der Druckseite im Röhrenmonitor in die Felder der Produktseite (Ereignis mit, nach dem Hochklappen des Flachbildschirms) ----------
  // Das Fenster des Flugs beginnt, wenn der Flachbildschirm steht (b3(.2), Ende seines Hochklappens im Schritt flach): erst klappt er hoch, dann fliegen die Stücke (Schritt transfer), nie beides zugleich
  // Handy (30.11.2026): schirme.js liest MIG.transfer.d (die Szene baut im Format d); für den Bau stehen dort die Werte MIG.handy.transfer (lage.js), danach wieder die des Breitbilds
  const TR0 = MIG.transfer.d, TRH = handy && MIG.handy.transfer;
  if (TRH) MIG.transfer.d = { ...TR0, ...TRH };
  let stuecke;
  try { stuecke = stueckeFliegen(K, { crtFr: crt.fr, scr, uvAlt, uvNeu, kA, kN, fenster: { b1: b3(.2), e: BZ.mit - b3(.2) }, lift: .03 }); }
  finally { if (TRH) MIG.transfer.d = TR0; }

  // ---------- Bleistiftspur auf den Flächen beider Geräte ----------
  F.spur({ tags: ["crt", "neu"], quiet: [crt.fr, scr], a: .3 });
  // Gerüst des Flachbildschirms (Reparaturrunde 3, M2: der Punkt fuhr ins leere Papier): Haarlinien des stehenden Geräts wie bei Neue Website. Sie zeichnen sich im Ereignis alt (b .2 … .27,
  // szT rund 22 … 28), während die Vorschau aus ist (lage.js MIG.vorschau), und kommen mit ihr zu Beginn der Fahrt zum Flachbildschirm als Ganzes; jede Kante geht, wenn ihr Teil steht
  F.geruest({ tags: ["neu"], t0: .2, t1: .27, du: .012, a: .5 });
  // ---------- FLIEGER (20.11.2026, flieger3d.js): im Transfer faltet sich eine Katalogseite vor dem Röhrenmonitor zum Papierflieger und segelt mit hinüber in den Flachbildschirm (Breitbild und Handy, dort mit FLIEGER.mig.handy) ----------
  fliegerMigration(K, { crtFr: crt.fr, scr, uvAlt, neuMitte: uvNeu(NEU_R[fmt].W / 2, NEU_R[fmt].H / 2), kA, handy });
  return { G, crt, MON, S, stuecke };
}
