// Das Modell der Szene Kontakt, frei auf der Seite: eine Tafel aus Papier (zwei Pfosten, Tafelfläche) steht aus dem Papier auf, darauf eine Klappkarte mit senkrechtem Falz in der Mitte.
// Beim Aufbau klappt das Blatt (rechte Hälfte) über die linke zu, am Halt karte klappt es wieder auf (Knotenoption dn). Aus kontakt.js der Szene (entwurf-2026-11/seite/, Bestand abschluss.js)
// übernommen: Tafel, Pfosten, Karte, Blatt, Farben, Bauzeiten in b (ablauf.js KON_BZ), Gerüst und Bleistiftspur.
// Weggelassen: der Bogen, die Drucke der Überschrift und des Schlusspunkts, die Bildschirmflächen für Satz und Kontaktwege (alles steht als HTML auf der Karte, seite.js ART.kon), der Weg des
// Punktes (die rote Linie zeichnet seite.js aus der Projektion, buehne3d.js kontakt) und die Hochkant-Karte (hochkant nur technisch: dieselbe Karte).
// Geändert: Maße aus lage.js KON (Karte etwas höher, Pfosten etwas kürzer), weicher Schatten unter der Tafel. Das Blatt klappt im Schritt auf nicht mehr flach, sondern bleibt um
// KON.blatt.offen Grad angelehnt stehen (Erik, 20.11.2026: man soll die Klappkarte im fertigen Zustand sehen), dazu sein Schatten auf der Tafel.
// Für den Papierflieger (eigener Helfer): die Rückgabe karte = { blatt (Knoten des Blatts), tafel (Knoten der Tafel), G (Lage in Welt: kx0 … ky1, falzX, ZB), winkel (Endwinkel des Blatts, rad) };
// buehne3d.js kontakt().karte() reicht sie mit Kamera und Projektion weiter. Faltung und Flug baut flieger3d.js fliegerKontakt (Schritt abflug, ablauf.js KON_BZ.abflug; Rückgabe flieger, buehne3d.js nase());
// hier nur: das echte Blatt schließt im Abflug auf 180° (lauf), Schein und Keil (K.konSchein, K.konKeil) gehen mit der Karte.
import * as THREE from "three";
import { lageKon, KON, fliegerKonHalb } from "./lage.js";
import { KON_BZ as B } from "./ablauf.js";
import { fliegerKontakt } from "./flieger3d.js";

export async function modelle(K) {
  const { F, R, Q, sm } = K;
  const PI = Math.PI, G = lageKon(), M = G.M, ZB = G.ZB;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BOARD = c3("#e9ecf1"), FRAMEC = c3("#d9dce1"), TILE = c3("#f6f8fe");
  // Ruhelage: die Tafel liegt hinter ihrem Scharnier (z = ZB) flach; ein Punkt (x, y) der stehenden Tafel liegt in Ruhe bei (x, ZB − y)
  const R2 = (x, y) => [x, ZB - y];

  // ---------- Tafel: Tafelfläche mit zwei Pfosten ----------
  F.part("tafel", B.spur, .03);
  const sm3 = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // Abbau (Runde 4, 22.11.2026, lage.js KON.abbau; nur Breitbild, am Handy bleibt die Karte offen stehen). Runde 3: die Tafel kippte samt Pfosten um die Füße nach hinten, zwischen den Pfosten
  // blieb die Lücke – das las sich als Tischplatte mit Beinen. Jetzt klappt sie zusammen wie eine Aufstelltafel: erst (Anteil beine des Abbaus) klappen die Pfosten an der Unterkante der Fläche nach
  // hinten ein, die Füße gleiten dabei am Boden nach hinten und die Fläche sinkt um die Pfostenhöhe auf das Papier (Gleitknoten flaeche: Senkung 1 − cos des Pfostenwinkels, die Füße bleiben
  // genau am Boden); danach legt sich die Fläche um ihre Unterkante (das Scharnier der Tafel) flach ins Papier zurück, die Pfosten gleiten flach darunter. Farbe, Kanten, Rahmen und das zugeklappte
  // Blatt blassen dabei mit aus (falt.js dn; Kinder erben das nicht, siehe blassen unten): danach bleibt nichts liegen.
  const [bA0, bA1] = B.abflug, AB = KON.abbau, bAt = u => bA0 + (bA1 - bA0) * u;
  const ab = K.narrow || !AB.an ? null : { t0: bAt(AB.von), tm: bAt(AB.von + (AB.bis - AB.von) * AB.beine), t1: bAt(AB.bis) };
  const uBeine = b => ab ? sm3((b - ab.t0) / (ab.tm - ab.t0)) : 0, uLegen = b => ab ? sm3((b - ab.tm) / (ab.t1 - ab.tm)) : 0;
  const dnLegen = ab ? { t0: ab.tm, d: ab.t1 - ab.tm } : null;
  // eigene Kurve fn = dieselbe Mechanik wie ohne fn (falt.js mech); sie stellt zugleich das Ausblassen der Kinder (blassen), bevor diese im selben Bild gerechnet werden
  const kinder = [];
  const blass = b => dnLegen ? 1 - Math.min(1, Math.max(0, ((b - dnLegen.t0) / dnLegen.d - .8) / .2)) : 1;            // wie falt.js dn: Haarkanten und Farbe gehen im letzten Fünftel
  // Runde 6 (C2 „zwei Striche in der flach liegenden Tafel“): die Karte – ihre feste Hälfte (eigener ruhender Knoten karte, unten) und das zugeklappte Blatt, das deckungsgleich darauf liegt –
  // blasst schon in der ersten Hälfte des Einklappens der Pfosten aus (die Karte ist dann als Flieger fort); vorher blieben ihre Ober- und Unterkante bis zum letzten Fünftel als zwei Striche
  // in der flach liegenden Tafel. fresh: im Abbau zählt nur der eigene Anteil, nicht der der Fläche (falt.js mv)
  const frueh = [];
  const blassK = b => ab ? 1 - sm3((b - ab.t0) / ((ab.tm - ab.t0) * .5)) : 1;
  const blassen = b => {
    for (const nd of kinder) { const m = Math.min(1, Math.max(0, (b - nd.t0o) / nd.d * 7)) * blass(b); nd.t0 = ab && b >= ab.tm ? b - m / 7 * nd.d : nd.t0o; }
    for (const nd of frueh) { const an = b >= ab.t0, m = Math.min(1, Math.max(0, (b - nd.t0o) / nd.d * 7)) * blassK(b); nd.t0 = an ? b - m / 7 * nd.d : nd.t0o; nd.fresh = an || nd.fresh0; }
  };
  const bd = K.panel(R, [G.bx0, ZB], [G.bx1, ZB], [0, -1], B.tafel[0], B.tafel[1], Q, { over: .05, dn: dnLegen, fn: b => { blassen(b); return K.mech((b - B.tafel[0]) / B.tafel[1], .05); } });
  // Fläche (mit Karte, Blatt, Drucken): gleitet beim Einklappen der Pfosten um deren Höhe hinunter (Ruhelage: + z = abwärts der stehenden Tafel)
  const flaeche = ab ? F.slide(bd, [0, 0, M.fuss], B.tafel[0], B.tafel[1], { fn: b => 1 - Math.cos(Q * uBeine(b)) }) : bd;
  if (flaeche !== bd) Object.assign(flaeche, { uv: bd.uv, n: bd.n, L: bd.L, dir: bd.dir });
  const bw = G.bw, P = M.pfosten;
  // Pfosten: hängen an der Unterkante der Fläche, klappen nach hinten (−π: zur Rückseite) – erst bis waagerecht (beine), dann mit dem Zurücklegen weiter, so dass sie flach am Boden bleiben
  const pfosten = x0 => {
    const p = K.panel(flaeche, [x0, ZB - M.fuss], [x0 + P, ZB - M.fuss], [0, 1], B.tafel[0], B.tafel[1], -PI, { over: 0, nofold: true, fn: b => .5 * uBeine(b) + .5 * uLegen(b) });
    K.P(p, [[0, M.fuss], [P, M.fuss], [P, 0], [0, 0]], FRAMEC, [.5, .5, 0, .5]);
    return p;
  };
  const pf = [pfosten(G.bx0), pfosten(G.bx1 - P)];
  K.P(flaeche, [[0, M.fuss], [bw, M.fuss], [bw, G.by1], [0, G.by1]], BOARD);

  // ---------- Klappkarte: fester Teil links, Blatt am Falz (klappt beim Aufbau zu, am Halt karte wieder auf; Rest .05 rad Spalt, damit nichts durchscheint) ----------
  const xF = G.falzX;
  // feste Hälfte auf einem eigenen ruhenden Knoten (fresh: Haarkanten und Farbe nach eigenem Anteil, blassen oben), im Aufbau wie die Fläche
  const karte = ab ? F.slide(flaeche, [0, 0, 0], B.tafel[0], B.tafel[1], { fresh: true, fn: () => 0 }) : null;
  F.poly(karte || flaeche, [R2(G.kx0, G.ky0), R2(xF, G.ky0), R2(xF, G.ky1), R2(G.kx0, G.ky1)], TILE, [.5, 0, .5, .5], .0008);
  // Lauf des Blatts in b (eigene Kurve fn statt Mechanik und dn, falt.js): zu von B.zu, wieder auf von B.auf bis auf den Rest w1 (= KON.blatt.offen Grad vor der Tafel); im Schritt abflug (B.abflug,
  // Papierflieger) schließt es im Fenster des Zuklappens des Fliegers (lage.js fliegerKonHalb) ganz auf 180° (hinter das Deckblatt des Fliegers, flieger3d.js fliegerKontakt). t0/d bleiben das Fenster
  // zu … auf: nur darin laufen die Bastellinien des Blatts (mit fn klappt es später, ohne dass sie wieder erscheinen)
  const ZU = PI - .05, w1 = KON.blatt.offen * PI / 180 / ZU, t0 = B.zu[0], dT = B.auf[0] + B.auf[1] - t0;
  const [bH0, bH1] = fliegerKonHalb().map(u => bA0 + (bA1 - bA0) * u);
  const zuEnde = PI / ZU - w1;                                                  // auch am Handy (30.11.2026): die Karte schließt im Abflug, der Flieger im Feld faltet sich aus ihr (flieger3d.js fliegerKontakt, FLIEGER.kon.handy)
  const lauf = b => sm3((b - B.zu[0]) / B.zu[1]) - (1 - w1) * sm3((b - B.auf[0]) / B.auf[1]) + zuEnde * sm3((b - bH0) / (bH1 - bH0));
  const leaf = K.panel(flaeche, R2(xF, G.ky0), R2(xF, G.ky1), [1, 0], t0, dT, ZU, { over: 0, fn: lauf });
  F.poly(leaf, [R2(xF, G.ky0), R2(G.kx1, G.ky0), R2(G.kx1, G.ky1), R2(xF, G.ky1)], TILE, [.5, .5, .5, .35]);
  // Ausblassen im Abbau: Gleitknoten, Pfosten und Blatt (falt.js: mv = größer von Eltern und eigenem Anteil, ihr eigener bliebe 1) – ihr Fenster t0 wird im Zurücklegen so gelegt, dass ihr Anteil mit der Tafel ausgeht
  if (ab) for (const nd of [flaeche, ...pf]) { nd.t0o = nd.t0; kinder.push(nd); }
  if (ab) for (const nd of [karte, leaf]) { nd.t0o = nd.t0; nd.fresh0 = nd.fresh; frueh.push(nd); }

  // ---------- Tiefe (Feinschliff 20.11.2026: die Tafel wirkte flach): zwei Drucke auf der Tafel, weiche Schatten ----------
  // Rahmenlinie nahe am Rand der Tafel (wie die Kante eines dicken Kartons; die Linie der Seite läuft mit Abstand dazwischen im Rand) und der Schatten der Karte auf der Tafel (die Karte liegt auf ihr),
  // dieser erst, wenn die Karte aufgeklappt ist; ohne Schrift, nur Formen (die Texte stehen als HTML auf der Karte).
  {
    const PXE = 150, rahmenH = G.by1 - M.fuss, inset = .1, sh = .2, dw = G.cw + 4 * sh, dh = G.ch + 4 * sh;
    const rahmen = K.decal(Math.round(G.bw * PXE), Math.round(rahmenH * PXE), (x, W, H) => {
      x.strokeStyle = "rgba(48,48,51,.2)"; x.lineWidth = Math.max(1.2, W * .0016);
      x.beginPath(); x.roundRect(inset * PXE, inset * PXE, W - 2 * inset * PXE, H - 2 * inset * PXE, .05 * PXE); x.stroke();
    }, G.bw, rahmenH, B.tafel[0] + B.tafel[1] * .6, .03);
    K.onPanel(flaeche, rahmen, G.bw / 2, M.fuss + rahmenH / 2, 1, null, .0011);
    if (ab) rahmen.sched = b => sm((b - rahmen.on) / rahmen.fade) * blass(b);                  // Runde 4: der Rahmen geht mit der Tafel (blieb sonst flach liegen)
    const schein = K.decal(Math.round(dw * PXE), Math.round(dh * PXE), (x, W, H) => {
      const k = W / dw;
      x.save(); x.shadowColor = "rgba(70,115,180,.55)"; x.shadowBlur = sh * k * 1.3; x.shadowOffsetY = sh * .45 * k;
      x.fillStyle = "#4673b4"; x.fillRect(2 * sh * k, 2 * sh * k, G.cw * k, G.ch * k); x.restore();
      x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; x.fillRect(2 * sh * k, 2 * sh * k, G.cw * k, G.ch * k);    // unter der Karte selbst bleibt nichts stehen
    }, dw, dh, B.auf[0] + B.auf[1] * .75, .025);
    K.onPanel(flaeche, schein, G.bw / 2, (G.ky0 + G.ky1) / 2, 1, null, .0012);
    K.konSchein = schein;                                                         // FLIEGER: der Schein geht mit der Karte, wenn sie als Papierflieger losfliegt
    // Polish P5 (23.11.2026, Plan C11: vor dem Aufklappen war die Tafel flächig grau und leer): solange die Karte zugeklappt liegt (Schritte lauf bis auf), wirft sie einen leichten Schatten
    // auf die Tafel, und rechts daneben steht mit Bleistift vorgezeichnet, wohin ihr Blatt aufklappt (Umriss mit Überstand und zweitem Strich, wie das Gerüst); beides geht, wenn sie aufklappt
    const vor = K.decal(Math.round(dw * PXE), Math.round(dh * PXE), (x, W, H) => {
      const k = W / dw, o = 2 * sh * k, hw = G.cw / 2 * k, ch = G.ch * k;
      x.save(); x.shadowColor = "rgba(70,115,180,.4)"; x.shadowBlur = sh * k * .9; x.shadowOffsetY = sh * .3 * k;
      x.fillStyle = "#4673b4"; x.fillRect(o, o, hw, ch); x.restore();
      x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000"; x.fillRect(o, o, hw, ch); x.globalCompositeOperation = "source-over";
      const strich = (x0, y0, x1, y1, a, lw) => { x.strokeStyle = `rgba(48,48,51,${a})`; x.lineWidth = lw; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
      const X0 = o + hw, X1 = o + 2 * hw, Y0 = o, Y1 = o + ch, ue = .16 * k, lw = Math.max(1.2, W * .0016), v = .035 * k;
      strich(X0 + v, Y0, X1 + ue, Y0, .3, lw); strich(X1, Y0 - ue, X1, Y1 + ue * .7, .3, lw); strich(X1 + ue * .8, Y1, X0 + v, Y1, .3, lw);
      strich(X0 + v * 2, Y0 + v, X1 + ue * .4, Y0 + v * 1.3, .16, lw); strich(X1 - v, Y0 - ue * .3, X1 - v * 1.4, Y1 + ue * .3, .16, lw); strich(X1 + ue * .3, Y1 - v, X0 + v * 2, Y1 - v * 1.2, .16, lw);
    }, dw, dh, 0, .03);
    K.onPanel(flaeche, vor, G.bw / 2, (G.ky0 + G.ky1) / 2, 1, null, .0011);
    vor.sched = b => sm((b - (B.zu[0] + B.zu[1] * .55)) / (B.zu[1] * .45)) * (1 - sm((b - B.auf[0]) / (B.auf[1] * .35)));
  }

  // Schatten des angelehnten Blatts auf der Tafel: ein Keil, der vom Falz nach rechts dunkler wird und etwas über die Kante hinausreicht (wo das Blatt die Tafel nicht mehr deckt); erst, wenn es aufgeklappt ist
  {
    const PXE = 150, w = G.cw / 2 + .35, h = G.ch + .2;
    const keil = K.decal(Math.round(w * PXE), Math.round(h * PXE), (x, W, H) => {
      const g = x.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, "rgba(70,115,180,0)"); g.addColorStop(.55, `rgba(70,115,180,${.16 * KON.blatt.schatten})`); g.addColorStop(.86, `rgba(70,115,180,${.42 * KON.blatt.schatten})`); g.addColorStop(1, "rgba(70,115,180,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      const v = x.createLinearGradient(0, 0, 0, H); v.addColorStop(0, "rgba(0,0,0,1)"); v.addColorStop(.12, "rgba(0,0,0,0)"); v.addColorStop(.88, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,1)");
      x.globalCompositeOperation = "destination-out"; x.fillStyle = v; x.fillRect(0, 0, W, H);
    }, w, h, B.auf[0] + B.auf[1] * .7, .05);
    K.onPanel(flaeche, keil, xF - G.bx0 + w / 2 + .02, (G.ky0 + G.ky1) / 2 + .04, 1, null, .0010);
    K.konKeil = keil;                                                             // FLIEGER: der Schatten des Blatts geht, wenn die Karte zuklappt
  }

  // ---------- Schatten: weiches Oval unter der Tafel, solange sie steht (die Seite ist der Boden); etwas weiter nach vorn gezogen, damit die Tafel auf dem Papier steht ----------
  const t1 = B.tafel[0] + B.tafel[1];
  K.schatten(G.bx0, G.bx1, ZB - .1, ZB + .4, b => sm((b - (t1 - .03)) / .05) * (ab ? 1 - sm((b - ab.t0) / ((ab.t1 - ab.t0) * .6)) : 1));

  // ---------- Konstruktionsphase: Gerüst der Tafel vor dem Aufstehen, Bleistiftspur (Flächen mit Text nur Eckmarken) ----------
  F.geruest({ tags: ["tafel"], t0: B.geruest[0], t1: B.geruest[1], du: .02, a: .5 });
  F.spur({ tags: ["tafel"], quiet: [flaeche, leaf, ...(karte ? [karte] : [])], a: .3 });
  // ---------- FLIEGER (20.11.2026, flieger3d.js): im Schritt abflug (ablauf.js KON_BZ.abflug) klappt die Karte zu, faltet sich zum Papierflieger und fliegt mit dem Punkt hinaus (nur Breitbild).
  // Das echte Blatt schließt dabei im selben Fenster von KON.blatt.offen auf 180° (lauf oben), der Flieger beginnt bei KON.blatt.offen; sein Deckblatt deckt die Karte, Schein und Keil gehen mit ----------
  // Deckblatt des Fliegers (Tafelfarbe über der Karte, flieger3d.js): Runde 4 – es bleibt bis zum Ende des Abbaus liegen und blasst mit der Tafel aus (vorher verschwand es bei .8 des Zurücklegens,
  // darunter erschien kurz die schon weggeflogene Karte als helles Rechteck). Das Mesh wird beim Bau abgefangen (K.add), flieger3d.js bleibt unverändert.
  const neu = [], addAlt = K.add; K.add = o => { neu.push(o); return addAlt(o); };
  const fl = fliegerKontakt(K, { G, schein: K.konSchein, keil: K.konKeil, halbVon: KON.blatt.offen, tafel: flaeche, ausAb: ab ? ab.t1 : undefined });
  K.add = addAlt;
  const deck = neu.find(o => o.isMesh && o.material && o.material.uniforms && o.material.uniforms.uCol && o.geometry.parameters && Math.abs(o.geometry.parameters.width - (G.cw + .03)) < 1e-6);
  if (deck) {
    const P0 = K.COL.PAPER, col = deck.material.uniforms.uCol.value;
    K.anim(b => { const k = blass(b); col.setRGB(P0[0] + (BOARD[0] - P0[0]) * k, P0[1] + (BOARD[1] - P0[1]) * k, P0[2] + (BOARD[2] - P0[2]) * k); });
  }
  // ---------- Aushang (24.11.2026, lage.js KON.aushang): nach dem Abflug steht auf der Tafel, wo die Karte lag, die Überschrift und die Kontaktwege ----------
  // Es ist dasselbe HTML wie auf der Karte (#kontakt .karte-kopf, .karte-wege: Mail, Telefon, LinkedIn als echte Links, Ortszeile), kein zweiter Satz. seite.js blendet es mit dem Beginn von abflug aus
  // (txIv, Karte und Druck auf dem Flieger gehen ineinander über); hier kehrt es zurück, sobald der Flieger die Karte verlassen hat, flach auf der Tafel (ohne die Schräge des angelehnten Blatts,
  // die Karte ist fort; die Tafel steht frontal). Deckkraft, Maus und Lage setzt dieser Lauf inline je Bild aus dem Scrollstand (x wie der Flieger: fl.xAussen, sonst aus b), nie mit Zeit; die Werte
  // von seite.js (--an, Klasse an) bleiben unberührt: vorher gilt deren Stand. Mit Tastatur bleibt alles erreichbar (stil.css :focus-within).
  const AH = KON.aushang, tk = document.querySelector("#kontakt .karte-kopf"), tw = document.querySelector("#kontakt .karte-wege"), ort = tw && tw.querySelector("li.ort");
  if (AH && AH.an && fl && tk && tw && !K.narrow) {                               // Handy: die Texte stehen unter dem Feld und bleiben stehen (kein Aushang auf der Tafel)
    // halo: die Spur des Fliegers (der rote Schlauch im Canvas, flug3d.js) bleibt, bis sich die Bühne löst, und quert die Tafel hinter den Kontaktwegen; ein Hof in der Farbe der Tafel um die Buchstaben
    // lässt sie dahinter durchlaufen, statt durch die Schrift zu schneiden (wirkt nur, wo sie sich kreuzen)
    const [b0, b1] = B.abflug, g = AH.grund, halo = `0 0 2px ${g}, 0 0 3px ${g}, 0 0 5px ${g}, 0 0 8px ${g}, 0 0 8px ${g}`; let alt = "";
    K.anim(b => {
      const x = Number.isFinite(fl.xAussen) ? fl.xAussen : (b - b0) / (b1 - b0), n = Math.round(sm3((x - AH.von) / (AH.bis - AH.von)) * 1000) / 1000;
      // Kontaktwege um dy Kartenhöhen versetzt (seite.js legt sie mittig auf die rechte Kartenhälfte; --s = Bildpunkte je Entwurfs-px): die Ortszeile sitzt für sich bei ortBei Kartenhöhen (von der Oberkante der Karte; 1 = Unterkante), tief auf der Tafel unter der Spur (sie liegt je nach Fenstergröße verschieden tief)
      const s = parseFloat(tk.parentNode.style.getPropertyValue("--s")) || 1, dy = Math.round(AH.dy * KON.mass.H * s * 10) / 10, dOrt = ort ? Math.round(((tk.offsetTop + tk.offsetHeight / 2 + (AH.ortBei - .5) * KON.mass.H * s) - (tw.offsetTop + ort.offsetTop + ort.offsetHeight / 2) - dy) * 10) / 10 : 0, key = n + "|" + dy + "|" + dOrt;
      if (key === alt) return; alt = key;
      if (ort) ort.style.transform = n > 0 && dOrt ? `translateY(${dOrt}px)` : "";
      for (const el of [tk, tw]) {
        const an = Number(el.dataset.an) || 0;
        if (n > 0) { el.style.opacity = String(Math.max(an, n)); el.style.pointerEvents = n > .5 ? "auto" : ""; el.style.transform = el === tw && dy ? `translateY(${dy}px)` : "none"; el.style.textShadow = halo; }
        else { el.style.opacity = ""; el.style.pointerEvents = ""; el.style.transform = ""; el.style.textShadow = ""; }
      }
    });
  }
  return { G, karte: { blatt: leaf, tafel: flaeche, G, winkel: w1 * ZU }, flieger: fl };
}
