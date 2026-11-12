// Szene „gestaltung“, Raumfassung (12.11.2026) nach dem Muster neuewebsite-raum.js: Schrift frei im Raum, keine Staffelei, keine Wand, kein Baum. Die alte Fassung (staffelei.js) bleibt unverändert.
// Schalter: gestaltung in window.RAUM_SZENEN (direkt.html) oder #gestaltung=raum; #gestaltung=alt schaltet aus (raum-schalter.js; Auswahl in folge.js und stationen.js).
// Halte: eingang (Durchflug), staffelei (Leistungssatz), novum (Cover 2008), audi (Motiv 1940er, 2009), plakat (Take the Gloves Off), ausgang (Durchflug). Texte wörtlich aus inhalt/gestaltung.js (TEXTE-ABNAHME-2026-11.md).
//
// Vier Plakate nebeneinander am Weg des Punktes (gestaltung-raum-masse.js, PLAKAT): je Halt fügen sich die Teile für die Kamera zum Plakat, unterwegs stehen sie in verschiedenen Tiefen und schieben sich gegeneinander.
// Jedes Teil ist eine ebene Fläche senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt, parallel zur Bildebene: am Halt keine Verzerrung, die Buchstabenstämme stehen senkrecht).
// Stehende Teile (Lettern, K.word mit ang und Scharnier am Boden, ohne Abdruck) und die Drucke der Arbeiten (K.decal auf Papier mit Rand, Unterkante auf dem Boden) stehen hinter der roten Linie; freie Teile (K.print)
// schweben davor. Die rote Linie jedes Plakats ist der Weg des Punktes in z 0, er läuft in +x durch alle vier Plakate und biegt hinter dem letzten nach hinten zum Ausgang ab.
//   staffelei  „Entwurf“ (Inter 100, haushoch, weit hinten) und „Umsetzung“ (900, nah): das Gewicht erzählt den Satz; „und“, der Rest von Satz 1 und Satz 2 klein davor, blenden im Ereignis nacheinander ein.
//   novum      Das Cover (Papierdruck) links auf dem Boden, „NOVUM“ fett weit dahinter (der Anfang, weit weg), „Cover, 2008“ und der Satz rechts davor.
//   audi       Das Motiv quer rechts, „100“ fett hinten, „Jahre Audi“ dünn daneben, Angabe und Satz in der linken Spalte.
//   plakat     Das Plakat hochkant rechts, „Take the“ / „Gloves Off“ fett in zwei Tiefen links, Angabe und Satz darunter.
// Die drei Drucke der Arbeiten entstehen schon in der Fahrt zum ersten Halt (BILD_FRUEH) und bleiben stehen; die Bilder sind vor dem Bau geladen (eingebettet, bilder/staffelei-bilder.js), die Textur zeigt sie vom ersten Zeichnen an.
// Scharf am Halt: über jedem Druck mit Schrift liegt HTML (raumtext, opsz 32). Keine Adressen, keine Links in dieser Szene.
// Stellgrößen, Lage, Zeitfenster, Insel: gestaltung-raum-masse.js; Kamera: werkzeug/haltepunkte/gestaltung-raum.mjs (liest dieselben Zahlen).
import { tronWeg } from "./tron.js";
import { raumtext } from "./raumtext.js";
import { masse, BAU, ORD, HALTE, WORTLAUT, PASSE, fensterHalt, bildFenster } from "./gestaltung-raum-masse.js";

// Inter (variabel, Gewichte 100 bis 900, SIL OFL) aus fonts/ der Seite, als eigene Familie wie im Muster; der Bau der Drucke und das Messen brauchen die geladene Schrift (Wartepunkt auf oberster Ebene).
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[gestaltung-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, das Plakat steht in der Ersatzschrift:", e); }
// Bilder der drei Arbeiten (eingebettet wie in staffelei.js; die Vorschau-Sandbox sperrt Nachladungen) vor dem Bau als ImageBitmap, höchstens 4 s: der Druck zeigt das Bild vom ersten Zeichnen an.
// Fehlt ein Bild, bleibt das Papier mit Rand leer (kein Platzhaltertext).
const BMP = {};
await Promise.race([(async () => {
  try {
    const { BILDER } = await import("./bilder/staffelei-bilder.js");
    await Promise.all(Object.entries(BILDER).map(async ([k, b64]) => {
      const bin = atob(b64), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      BMP[k] = await createImageBitmap(new Blob([buf], { type: "image/jpeg" }));
    }));
  } catch (e) { console.warn("[gestaltung-raum] Bilder (bilder/staffelei-bilder.js) nicht geladen:", e && e.message); }
})(), new Promise(r => setTimeout(r, 4000))]);

const ink = a => `rgba(48,48,51,${a})`;

export default function* (K) {
  const { THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt);

  // raumtext erst im ersten Animationsschritt anmelden (kern.js: K.fx steht beim Direkteinstieg erst nach dem Bau; wie das Muster)
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  // ---------- Bogen unter der Szene ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  // Bogenanker: der Kern schneidet den Bogen auf die Parzelle um den Inhalt (kern.js contentRect zählt Modell und Drucke, nicht den Bogen). Ohne Anker läge die hintere Kante des Bogens an den
  // Werkhalten im Bild genau auf der Versalhöhe der Titel (angesehen 12.11.2026). Ein leerer, unsichtbarer Druck flach am hinteren Rand des Bogens zieht die Parzelle bis dorthin (BOGEN_HINTEN).
  { const a = K.decal(4, 4, () => {}, .2, .2, -1); a.mesh.rotation.x = -Math.PI / 2; a.mesh.position.set((M.inhalt.x0 + M.inhalt.x1) / 2, .001, M.sheet.z0 + 1.3); a.mesh.updateMatrix(); }
  yield "bogen";

  // ---------- Plakate ----------
  // Fläche senkrecht zur Blickachse: Achsen X (rechts) und Y (Bildhoch, um el geneigt); die Mitte aus dem linken unteren Bezugspunkt B des Teils
  const EL = M.Q.el * Math.PI / 180, SE = Math.sin(EL), CE = Math.cos(EL), ANG = Math.PI / 2 - EL;
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, CE, -SE), AZ = new THREE.Vector3().crossVectors(AX, AY);
  const QU = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(AX, AY, AZ));
  const lege = (mesh, B, u, v) => { mesh.quaternion.copy(QU); mesh.position.set(B[0], B[1], B[2]).addScaledVector(AX, u).addScaledVector(AY, v); mesh.updateMatrix(); };
  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: 0, col: INK, lh: t.lh || 1.2, hi: t.hi });
  // Zeitfenster eines Teils: slot −1 steht in der Fahrt auf (titel), 0/1 blendet im Ereignis ein
  const zeitVon = (fen, t) => t.slot < 0 ? { t0: fen.titel.t0, d: fen.titel.d, on: fen.titel.t0, fade: fen.titel.d * .5 } : { t0: fen.slots[t.slot].on, d: fen.slots[t.slot].fade, on: fen.slots[t.slot].on, fade: fen.slots[t.slot].fade };
  // Kein Abdruck (noImprint): bei geneigten, in der Tiefe gestaffelten Wörtern erschiene er versetzt als blasses Doppel (Muster)
  const stehend = (W, t, z, grp) => K.word(t.zeilen, t.e, W.gx + t.B[0], t.zb, z.t0, z.d, { ...schrift(t), clock: "b", on: z.on, fade: z.fade, over: .05, grp, ang: ANG, base: t.base, noImprint: true });
  const frei = (W, t, z, grp) => {
    const pr = K.print(t.zeilen, t.e, z.on, { ...schrift(t), fade: z.fade, grp });
    lege(pr.mesh, [W.gx + t.B[0], t.B[1], t.B[2]], pr.w / 2 - pr.t.padX * t.e, pr.h / 2 - pr.t.bfb * t.e);
    return pr;
  };
  // Druck einer Arbeit: Papier mit Rand (PASSE), darin das Bild, Haarlinien als Kanten; Unterkante auf dem Boden, Fläche wie alle Teile senkrecht zur Blickachse
  const PXB = 1100;
  const druck = (W, t, i) => {
    const fen = bildFenster(i), im = BMP[t.id], wpx = PXB, hpx = Math.round(PXB * t.H / t.W);
    const pr = K.decal(wpx, hpx, (x, Wp, Hp) => {
      x.fillStyle = "#f9fafc"; x.fillRect(0, 0, Wp, Hp);
      const m = PASSE * Wp, bw = Wp - 2 * m, bh = Hp - 2 * m;
      if (im) { x.imageSmoothingQuality = "high"; x.drawImage(im, m, m, bw, bh); }
      x.strokeStyle = ink(.2); x.lineWidth = Math.max(1, Wp * .0012); x.strokeRect(m + .5, m + .5, bw - 1, bh - 1);
      x.strokeStyle = ink(.3); x.lineWidth = Math.max(1, Wp * .0014); x.strokeRect(.5, .5, Wp - 1, Hp - 1);
    }, t.W, t.H, fen.on, fen.fade);
    lege(pr.mesh, [W.gx + t.B[0], t.B[1], t.B[2]], t.W / 2, t.H / 2);
    return pr;
  };
  // Wortlaut: die von Hand gesetzten Zeilen müssen je Textstelle zusammengesetzt wörtlich den Text ergeben
  for (const W of M.plakate) for (const [key, soll] of Object.entries(WORTLAUT[W.name])) {
    const ist = W.teile.filter(t => t.key === key).flatMap(t => t.zeilen).join(" ");
    if (soll !== ist) console.warn(`[gestaltung-raum] Wortlaut ${W.name} ${key} weicht ab: „${ist}“ statt „${soll}“`);
  }
  const drucke = {};
  let bildIdx = 0;
  for (let k = 0; k < M.plakate.length; k++) {
    const W = M.plakate[k], fen = fensterHalt(k), grp = "gr-" + W.name;
    drucke[W.name] = [];
    for (const t of W.teile) {
      let pr;
      if (t.art === "bild") pr = druck(W, t, bildIdx++);
      else {
        pr = t.stehend ? stehend(W, t, zeitVon(fen, t), grp) : frei(W, t, zeitVon(fen, t), grp);
        if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) console.warn(`[gestaltung-raum] ${W.name} ${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); em in PLAKAT (gestaltung-raum-masse.js) stimmt nicht mit der geladenen Schrift überein (Ersatzschrift?)`);
        rt(pr, { halte: [W.name], opsz: true });
      }
      t.pr = pr; drucke[W.name].push(pr);
      yield W.name + "-" + t.id;
    }
  }
  if (typeof window !== "undefined") window.__gestaltungRaum = { M, drucke };          // Prüfhilfe

  // ---------- Tron-Weg ----------
  // Ecken .45 (je zwei Ecken mindestens 1,0 auseinander). Von links neben dem Bildrand des ersten Plakats (Eingang der Insel) in z 0 nach rechts: die rote Linie jedes Plakats, Halt am rechten Ende,
  // weiter in +x zum nächsten Plakat; hinter dem letzten nach hinten zum Ausgang (liegt er nicht auf dieser Flucht, hinter allem quer hinüber). Nirgends durch Schrift oder Druck (alles steht dahinter oder schwebt).
  const RB = .45, c0 = .035;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o }), gx = M.dots, last = gx[gx.length - 1];
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB })];
    HALTE.forEach((nm, i) => pts.push(w(gx[i], 0, { name: nm })));
    const xe = out[0] > last + RB + .05 ? out[0] : last + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und gestaltung-raum-masse.js müssen gleich sein)
  K.post(() => { if (K.__grGeprueft || !K.hz) return; K.__grGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[gestaltung-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    // Raster wie auf einer Schneidematte, zieht mit dem Aufbau ein und verblasst, bevor der Leistungssatz kommt
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .05, out: .22 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, drucke, ORD }
  };
}
