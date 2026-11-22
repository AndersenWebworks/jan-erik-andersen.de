// Eröffnung der Gesamtfassung: der Schreibtisch aus der Ursprungseröffnung (entwurf-2026-11/seite/eroeffnung.js), frei auf dem Papier unter dem Namen.
// Übernommen: Tischplatte hebt sich parallel (b .20–.33, kleines Überschwingen), L-Beine und Zarge schwenken von ihren Kanten nach unten (b .27–.37), Gerüst (Haarlinien des fertigen
// Tisches, b .09–.25) und Bleistiftspur, darauf die Teile aus schreibtisch.js (Tastatur, Maus, Tablett, Tasse, Stiftebecher, Pflanze, Lampe; b .50–.68). Wahlweise der Monitor der
// Eröffnung (monitor.js, b .345–.475) mit einem Bild auf der Anzeige (lage.js EROEFFNUNG.monitor, bild).
// Weggelassen (gehören zur Welt der Ursprungsfassung oder sind Schrift im Raum): Bogen, Podest mit Name und Kernsatz, Rechner mit Kabel, Raster, Tron-Weg, Skizze auf dem Blatt, Posteingang
// und Schrift auf dem Tablett (die Anzeige bleibt hell). Dazu neu: ein weicher Schatten unter dem Tisch (wie in den übrigen Szenen), sobald er steht.
// Schnittstelle: await modelle(K, fmt) → { G } mit den Maßen (X0, X1, ZF, ZB, HT, mitMonitor, hoch = hohe Punkte für das Einpassen, lage.js fassungEroeffnung).
import { schreibtisch } from "./schreibtisch.js";
import { monitor } from "./monitor.js";
import { EROEFFNUNG as E } from "./lage.js";

// Bild für die Anzeige (crossOrigin wie bildschirm.js: in der abgeschotteten Vorschau gilt jedes Bild als fremd, ohne CORS ließe sich die Textur nicht hochladen)
const ladeBild = src => new Promise(r => {
  if (!src) return r(null);
  const im = new Image(), t = setTimeout(() => r(null), 4000);
  im.crossOrigin = "anonymous";
  im.onload = () => { clearTimeout(t); r(im); };
  im.onerror = () => { clearTimeout(t); console.warn("[gesamt] Bild für den Monitor nicht geladen:", src); r(null); };
  im.src = new URL(src, import.meta.url).href;
});
// Bild füllt die Anzeige, oben bündig (bei Bildschirmfotos liegt der Kopf der Seite oben)
const fuellen = im => (x, W, H) => {
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
  x.imageSmoothingQuality = "high"; x.drawImage(im, (W - w) / 2, 0, w, h);
};

export async function modelle(K, fmt) {
  const { F, R, Q, THREE, sm } = K, N = fmt === "n", T = E.tisch;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // Papierfarben wie eroeffnung.js: Tisch, Beine und Zarge eine Spur tiefer
  const DESK = c3("#dee1e6"), LEG = c3("#d7d9df");
  const X1 = T.x1[fmt], X0 = -X1, ZF = T.zf, ZB = T.zb, HT = T.ht, LW = T.lw, AP = T.ap, MX = T.mx;
  const mitMonitor = E.monitor === "bild", im = mitMonitor ? await ladeBild(E.bild) : null;

  // ---------- Schreibtisch: Platte hebt sich, L-Beine und Zarge schwenken nach unten (eroeffnung.js, Zeiten unverändert) ----------
  F.part("tisch", .015, .08);
  const top = F.lift(R, HT, .2, .13, { over: .02 });
  F.poly(top, [[X0, ZF], [X0 + LW, ZF], [X1 - LW, ZF], [X1, ZF], [X1, ZF - LW], [X1, ZB + LW], [X1, ZB], [X1 - LW, ZB], [X0 + LW, ZB], [X0, ZB], [X0, ZB + LW], [X0, ZF - LW]], DESK, .5);
  const down = { own: R, over: .035 };
  for (const [xa, xb] of [[X0, X0 + LW], [X1 - LW, X1]]) {
    K.rect(K.panel(top, [xa, ZF], [xb, ZF], [0, 1], .27, .085, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [xa, ZB], [xb, ZB], [0, -1], .276, .085, -Q, down), 0, 0, LW, HT, LEG);
  }
  for (const [xs, sd] of [[X0, -1], [X1, 1]]) {
    K.rect(K.panel(top, [xs, ZF], [xs, ZF - LW], [sd, 0], .273, .085, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [xs, ZB + LW], [xs, ZB], [sd, 0], .279, .085, -Q, down), 0, 0, LW, HT, LEG);
  }
  K.rect(K.panel(top, [X0 + LW, ZF], [X1 - LW, ZF], [0, 1], .29, .075, -Q, down), 0, 0, X1 - X0 - 2 * LW, AP, LEG);
  K.rect(K.panel(top, [X0 + LW, ZB], [X1 - LW, ZB], [0, -1], .29, .075, -Q, down), 0, 0, X1 - X0 - 2 * LW, AP, LEG);
  K.rect(K.panel(top, [X0, ZF - LW], [X0, ZB + LW], [-1, 0], .296, .075, -Q, down), 0, 0, ZF - ZB - 2 * LW, AP, LEG);
  K.rect(K.panel(top, [X1, ZF - LW], [X1, ZB + LW], [1, 0], .296, .075, -Q, down), 0, 0, ZF - ZB - 2 * LW, AP, LEG);

  // ---------- Monitor (nur EROEFFNUNG.monitor = "bild"): Maße und Zeiten wie eroeffnung.js ----------
  const hoch = [];
  let scr = null;
  if (mitMonitor) {
    F.part("blatt", .05, .06);
    const FW = 1.5, ZFB = -1.78, NH = .8, NW = .34, CH = .58, DX = N ? 1.6 : 3.2, DY = N ? 1.85 : DX / 1.6, SW = DX + .3, SL = CH + DY + .1;
    const MON = monitor(K, { par: top, x: MX, z: ZFB, breite: DX, hoehe: DY, kinn: CH, hals: NH, halsBreite: NW, fuss: FW, fussTiefe: NH, rand: { x: (SW - DX) / 2, y: SL - CH - DY }, rahmen: .04, neigung: .1, px: 500,
      zeit: { fuss: [.345, .04], hals: [.37, .07], schirm: [.435, .04], rahmen: [.405, .05] }, inhalt: im ? fuellen(im) : undefined, name: "eroeffnung" });
    scr = MON.scr;
    const yO = HT + MON.M.hoeheOben, zO = ZFB - MON.M.zurueck;
    hoch.push([MX - SW / 2, yO, zO], [MX + SW / 2, yO, zO]);
  }

  // ---------- Teile auf der Platte (schreibtisch.js): Tablett mit heller Anzeige (ohne Posteingang und Schrift), ohne Monitor in der Lage aus lage.js ----------
  const ohne = !mitMonitor && !N;
  const DK = schreibtisch(K, { top, HT, MX, anzeige: () => {}, L: ohne ? E.deko.lage : undefined, lampe: ohne ? E.deko.lampe : undefined });
  const [lx, lz] = DK.L.lamp, [px, pz] = DK.L.plant, ld = ohne ? E.deko.lampe : [1, 0];
  // Handy (Runde 2): Gelenk und Schirm der Lampe reichen höher als 1,75; seit der Tisch am Handy je Lage eingepasst wird (EROEFFNUNG.handy.annaeherung), schnitt die Schere oben am Feld den Arm ab
  hoch.push([lx, HT + (N ? 2.1 : 1.75), lz], [lx + ld[0] * 1.15, HT + (N ? 2.0 : 1.6), lz + ld[1] * 1.15], [px, HT + .95, pz]);

  // ---------- Gerüst und Bleistiftspur (eroeffnung.js; ohne Rechner) ----------
  const tags = mitMonitor ? ["tisch", "blatt"] : ["tisch"];
  F.geruest({ tags, t0: .09, t1: .25, du: .03, a: .5 });
  F.spur({ tags, quiet: scr ? [scr] : [], a: .3 });

  // weicher Schatten unter dem Tisch, sobald die Platte oben ist
  K.schatten(X0 - .6, X1 + .6, ZB - .5, ZF + .7, b => .85 * sm((b - .24) / .14));

  return { G: { X0, X1, ZF, ZB, HT, LW, MX, mitMonitor, hoch } };
}
