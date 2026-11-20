// Die Modelle der Szene Migration, frei auf der Seite: Röhrenmonitor (Keilgehäuse aus Papier, klappt auf, legt sich am Ende flach), Flachbildschirm (monitor.js, klappt hoch),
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
import { BZ, e2b } from "./ablauf.js";
import { geraeteMig } from "./lage.js";

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

export async function modelle(K, fmt) {
  const { F, R, THREE, sm } = K, N = fmt === "n", G = geraeteMig(fmt);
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
  // Aufklappen im Ereignis alt (e 0 … .3), Zurückklappen im Halt weg (b .64 … .75, szT 50 … 53; ablauf.js HZ, MIG_PLAN neu-flach)
  const crt = K.box(R, X0, X1, ZF, ZF - DEP, CHT, bAlt(0), (BZ.alt - BZ.satz) * .3, { col: BODY, fcol: FRONTC, hf: CHT, hb: HB, over: .05 });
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
  // Zurücklegen (Halt weg, ablauf.js: b .64 … .75, szT 50 … 53): Rückwand zuerst, dann Deckel, Seiten, zuletzt die Frontwand. Es beginnt gleich nach dem Transfer (Erik, 20.11.2026, Mitlauf: „darf gleichzeitig statt nacheinander laufen“):
  // die Röhre steht dann noch am oberen Rand des Fensters und legt sich dort flach, während unten der Onlinekatalog erscheint (vorher am Ende des Bedienens, wo sie längst hinausgescrollt wäre)
  const DN = BZ.mit + .02, DD = (BZ.neu - BZ.mit) * .1;
  crt.bk.dn = { t0: DN, d: DD }; crt.top.dn = { t0: DN + DD * .4, d: DD }; crt.lf.dn = { t0: DN + DD * .55, d: DD }; crt.rt.dn = { t0: DN + DD * .65, d: DD };
  crt.fr.dn = { t0: DN + DD * 1.1, d: DD * 1.5 };

  // ---------- Flachbildschirm: der gemeinsame Monitor (monitor.js) steht im Ereignis mit auf (e 0 … .2) ----------
  F.part("neu", .03, .05);
  const MON = monitor(K, { par: R, x: XN, z: ZFB, breite: DX, hoehe: DY, kinn: CH, hals: NH, halsBreite: NW, fuss: FW, fussTiefe: NH, rand: G.rand, rahmen: BZB, neigung: LEAN, px: N ? PX : 260,
    zeit: { fuss: [b3(0), b3(.08) - b3(0)], hals: [b3(.03), b3(.12) - b3(.03)], schirm: [b3(.08), b3(.2) - b3(.08)], rahmen: [b3(.14), .03] } });
  const { scr } = MON;

  // ---------- Schatten: weiches Oval unter jedem Gerät, solange es steht (die Seite ist der Boden) ----------
  const schatten = K.schatten;
  schatten(X0 - .5, X1 + 1.3, ZF - DEP - .6, ZF + .7, b => sm((b - bAlt(.1)) / (bAlt(.3) - bAlt(.1))) * (1 - sm((b - DN) / (DD * 2.2))));
  schatten(XN - SW / 2 - .5, XN + SW / 2 + 1.3, ZFB - G.zurueck - .5, ZFB + NH + .7, b => sm((b - b3(.06)) / (b3(.2) - b3(.06))));

  // ---------- Bildschirme: HTML im Ereignis, Textur unterwegs (schirme.js; Ablauf wie migration-schirme.js) ----------
  const kA = DW / ALT[fmt].W, kN = DX / NEU_R[fmt].W;
  const uvAlt = (px, py) => [ISX + px * kA, CHIN + DH - py * kA], uvNeu = (px, py) => [U(-DX / 2 + px * kN), CH + DY - py * kN];
  const S = schirme(K, {
    alt: { nd: crt.fr, u: ISX + DW / 2, v: CHIN + DH / 2, w: DW, h: DH },
    neu: { nd: scr, u: U(0), v: CH + DY / 2, w: DX, h: DY },
    plugAlt: 0, plugNeu: NEU_R[fmt].W / 2,
    an: { alt: [bAlt(0), bAlt(.1)], neu: [b3(.1), b3(.16)] }, textur: 2
  });

  // ---------- Transfer: von der Druckseite im Röhrenmonitor in die Felder der Produktseite (Ereignis mit, nach dem Hochklappen des Flachbildschirms) ----------
  // Das Fenster des Flugs beginnt, wenn der Flachbildschirm steht (b3(.2), Ende seines Hochklappens im Schritt flach): erst klappt er hoch, dann fliegen die Stücke (Schritt transfer), nie beides zugleich
  const stuecke = stueckeFliegen(K, { crtFr: crt.fr, scr, uvAlt, uvNeu, kA, kN, fenster: { b1: b3(.2), e: BZ.mit - b3(.2) }, lift: .03 });

  // ---------- Bleistiftspur auf den Flächen beider Geräte ----------
  F.spur({ tags: ["crt", "neu"], quiet: [crt.fr, scr], a: .3 });
  return { G, crt, MON, S, stuecke };
}
