// Das Modell der Szene Kontakt, frei auf der Seite: eine Tafel aus Papier (zwei Pfosten, Tafelfläche) steht aus dem Papier auf, darauf eine Klappkarte mit senkrechtem Falz in der Mitte.
// Beim Aufbau klappt das Blatt (rechte Hälfte) über die linke zu, am Halt karte klappt es wieder auf (Knotenoption dn). Aus kontakt.js der Szene (entwurf-2026-11/seite/, Bestand abschluss.js)
// übernommen: Tafel, Pfosten, Karte, Blatt, Farben, Bauzeiten in b (ablauf.js KON_BZ), Gerüst und Bleistiftspur.
// Weggelassen: der Bogen, die Drucke der Überschrift und des Schlusspunkts, die Bildschirmflächen für Satz und Kontaktwege (alles steht als HTML auf der Karte, seite.js ART.kon), der Weg des
// Punktes (die rote Linie zeichnet seite.js aus der Projektion, buehne3d.js kontakt) und die Hochkant-Karte (hochkant nur technisch: dieselbe Karte).
// Geändert: Maße aus lage.js KON (Karte etwas höher, Pfosten etwas kürzer), weicher Schatten unter der Tafel.
import * as THREE from "three";
import { lageKon } from "./lage.js";
import { KON_BZ as B } from "./ablauf.js";
import { fliegerKontakt } from "./flieger3d.js";

export async function modelle(K) {
  const { F, R, Q, sm } = K;
  const PI = Math.PI, G = lageKon(), M = G.M, ZB = G.ZB;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BOARD = c3("#e9ecf1"), FRAMEC = c3("#d9dce1"), TILE = c3("#f6f8fe");
  // Ruhelage: die Tafel liegt hinter ihrem Scharnier (z = ZB) flach; ein Punkt (x, y) der stehenden Tafel liegt in Ruhe bei (x, ZB − y)
  const R2 = (x, y) => [x, ZB - y];

  // ---------- Tafel: zwei Pfosten und die Tafelfläche, ein Teil ----------
  F.part("tafel", B.spur, .03);
  const bd = K.panel(R, [G.bx0, ZB], [G.bx1, ZB], [0, -1], B.tafel[0], B.tafel[1], Q, { over: .05 });
  const bw = G.bw, P = M.pfosten;
  K.P(bd, [[0, 0], [P, 0], [P, M.fuss], [0, M.fuss]], FRAMEC, [.5, .5, 0, .5]);
  K.P(bd, [[bw - P, 0], [bw, 0], [bw, M.fuss], [bw - P, M.fuss]], FRAMEC, [.5, .5, 0, .5]);
  K.P(bd, [[0, M.fuss], [bw, M.fuss], [bw, G.by1], [0, G.by1]], BOARD);

  // ---------- Klappkarte: fester Teil links, Blatt am Falz (klappt beim Aufbau zu, am Halt karte wieder auf; Rest .05 rad Spalt, damit nichts durchscheint) ----------
  const xF = G.falzX;
  F.poly(bd, [R2(G.kx0, G.ky0), R2(xF, G.ky0), R2(xF, G.ky1), R2(G.kx0, G.ky1)], TILE, [.5, 0, .5, .5], .0008);
  const leaf = K.panel(bd, R2(xF, G.ky0), R2(xF, G.ky1), [1, 0], B.zu[0], B.zu[1], PI - .05, { over: 0, dn: { t0: B.auf[0], d: B.auf[1] } });
  F.poly(leaf, [R2(xF, G.ky0), R2(G.kx1, G.ky0), R2(G.kx1, G.ky1), R2(xF, G.ky1)], TILE, [.5, .5, .5, .35]);

  // ---------- Tiefe (Feinschliff 20.11.2026: die Tafel wirkte flach): zwei Drucke auf der Tafel, weiche Schatten ----------
  // Rahmenlinie nahe am Rand der Tafel (wie die Kante eines dicken Kartons; die Linie der Seite läuft mit Abstand dazwischen im Rand) und der Schatten der Karte auf der Tafel (die Karte liegt auf ihr),
  // dieser erst, wenn die Karte aufgeklappt ist; ohne Schrift, nur Formen (die Texte stehen als HTML auf der Karte).
  {
    const PXE = 150, rahmenH = G.by1 - M.fuss, inset = .1, sh = .2, dw = G.cw + 4 * sh, dh = G.ch + 4 * sh;
    const rahmen = K.decal(Math.round(G.bw * PXE), Math.round(rahmenH * PXE), (x, W, H) => {
      x.strokeStyle = "rgba(48,48,51,.2)"; x.lineWidth = Math.max(1.2, W * .0016);
      x.beginPath(); x.roundRect(inset * PXE, inset * PXE, W - 2 * inset * PXE, H - 2 * inset * PXE, .05 * PXE); x.stroke();
    }, G.bw, rahmenH, B.tafel[0] + B.tafel[1] * .6, .03);
    K.onPanel(bd, rahmen, G.bw / 2, M.fuss + rahmenH / 2, 1, null, .0011);
    const schein = K.decal(Math.round(dw * PXE), Math.round(dh * PXE), (x, W, H) => {
      const k = W / dw;
      x.save(); x.shadowColor = "rgba(70,115,180,.55)"; x.shadowBlur = sh * k * 1.3; x.shadowOffsetY = sh * .45 * k;
      x.fillStyle = "#4673b4"; x.fillRect(2 * sh * k, 2 * sh * k, G.cw * k, G.ch * k); x.restore();
      x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; x.fillRect(2 * sh * k, 2 * sh * k, G.cw * k, G.ch * k);    // unter der Karte selbst bleibt nichts stehen
    }, dw, dh, B.auf[0] + B.auf[1] * .75, .025);
    K.onPanel(bd, schein, G.bw / 2, (G.ky0 + G.ky1) / 2, 1, null, .0012);
    K.konSchein = schein;                                                         // FLIEGER: der Schein geht mit der Karte, wenn sie als Papierflieger losfliegt
  }

  // ---------- Schatten: weiches Oval unter der Tafel, solange sie steht (die Seite ist der Boden); etwas weiter nach vorn gezogen, damit die Tafel auf dem Papier steht ----------
  const t1 = B.tafel[0] + B.tafel[1];
  K.schatten(G.bx0 - .5, G.bx1 + .5, ZB - .45, ZB + .85, b => sm((b - (t1 - .03)) / .05));

  // ---------- Konstruktionsphase: Gerüst der Tafel vor dem Aufstehen, Bleistiftspur (Flächen mit Text nur Eckmarken) ----------
  F.geruest({ tags: ["tafel"], t0: B.geruest[0], t1: B.geruest[1], du: .02, a: .5 });
  F.spur({ tags: ["tafel"], quiet: [bd, leaf], a: .3 });
  // ---------- FLIEGER (20.11.2026, flieger3d.js): nach dem Schlusspunkt (Schritt abflug) klappt die Karte zu, faltet sich zum Papierflieger und fliegt hinaus (nur Breitbild) ----------
  fliegerKontakt(K, { G, schein: K.konSchein });
  return { G };
}
