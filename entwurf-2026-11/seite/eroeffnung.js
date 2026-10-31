// Variante C – Vom Entwurf zur Technik, aus dem Bogen (Eröffnung).
// Ein Schreibtisch hebt sich aus dem Bogen, auf der Platte zeichnet sich eine Website-Skizze in Haarlinien;
// das Blatt steht auf Fuß und Hals auf und wird zum Bildschirm (zeigt die fertige Website, das Kinn bleibt leer).
// Ein Kabel läuft hinten über die Platte, am Tischbein hinunter und über den Bogen zum Rechner (anbinden),
// einem Mini-Tower mit Laufwerk, Einschalter und tickendem Statuspunkt (betreuen).
// Der Kernsatz („Ich entwickle Websites und Onlineshops, binde sie an Ihre übrigen Systeme an und betreue sie, solange sie laufen.“) steht
// als ein Druck, dreizeilig, auf der Vorderseite des Podests unter der Unterzeile; Lesestelle 1 (kern) zeigt Name und Kernsatz zusammen.
// Satz zwei steht in drei Sätzen auf dem Grafiktablett auf dem Tisch und wird beim Scrollen von einem Stift geschrieben (Lesestelle „faden“, schreibtisch.js; dort auch
// Tastatur, Maus, Tasse, Pflanze, Lampe, Stiftebecher). Zarge, Monitor, Rechnerseite und Deckel tragen keinen Text.
// Pop-up-Logik: Die Tischplatte hebt sich parallel, Beine (L-Profil) und Zarge schwenken von ihren Kanten nach unten;
// Fuß, Hals und Bildschirm sind aus der Tischplatte geschnitten. Im Bogen bleibt der Abdruck.
// Der Name kommt aus wortmarke.js (eine Stelle, später tauschbar).
// Kopie von entwurf-2026-11/bogen/c-entwurf.js für die durchgehende Seite (entwurf-2026-11/seite/). Geändert: kein zweiter Bogen mit dem
// Anriss „Gerwing“ und keine Lesestelle dort (die echte Gerwing-Szene liegt dahinter in der Welt), der rote Faden endet an der
// Hinterkante des Bogens (von dort führt der gemeinsame Faden der Seite weiter).
import { wortmarke, faltkante } from "./wortmarke.js";
import { schreibtisch } from "./schreibtisch.js";
import { MOCK_D, MOCK_H, zeichneMock } from "./mockup.js";

const ink = a => `rgba(48,48,51,${a})`;
const RED = "#d40235";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// ---------- Website: eine Vorlage für Skizze (Haarlinien) und Bildschirmdruck, Koordinaten 1000 × 625 ----------
const WEB = (() => {
  const L = [{ t: "box", x: 60, y: 46, w: 118, h: 22, a: .85 }];
  for (let i = 0; i < 4; i++) L.push({ t: "txt", x: 600 + i * 88, y: 52, w: 62, h: 10, a: .4 });
  L.push({ t: "rule", y: 100 });
  L.push({ t: "box", x: 60, y: 150, w: 430, h: 42, a: .82 }, { t: "box", x: 60, y: 204, w: 300, h: 42, a: .82 });
  [400, 380, 260].forEach((w, i) => L.push({ t: "txt", x: 60, y: 276 + i * 24, w, h: 10, a: .3 }));
  L.push({ t: "btn", x: 60, y: 362, w: 150, h: 44 });
  L.push({ t: "img", x: 560, y: 140, w: 380, h: 280 });
  for (let c = 0; c < 3; c++) {
    const X = 60 + c * 300;
    L.push({ t: "box", x: X, y: 470, w: 150, h: 14, a: .7 });
    [240, 220, 170].forEach((w, i) => L.push({ t: "txt", x: X, y: 500 + i * 20, w, h: 8, a: .26 }));
  }
  L.push({ t: "rule", y: 590 });
  return L;
})();
function webDraw(x, W, H) {
  const s = W / 1000, S = H / 625;
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H);
  for (const o of WEB) {
    if (o.t === "rule") { x.fillStyle = ink(.12); x.fillRect(0, o.y * S, W, 2 * S); continue; }
    const X = o.x * s, Y = o.y * S, w = o.w * s, h = o.h * S;
    if (o.t === "box" || o.t === "txt") { x.fillStyle = ink(o.a); rr(x, X, Y, w, h, o.t === "txt" ? h / 2 : 2 * s); x.fill(); }
    else if (o.t === "btn") { x.fillStyle = RED; rr(x, X, Y, w, h, 4 * s); x.fill(); x.fillStyle = "rgba(255,255,255,.92)"; rr(x, X + 30 * s, Y + h / 2 - 5 * S, w - 60 * s, 10 * S, 5 * S); x.fill(); }
    else if (o.t === "img") {
      x.fillStyle = ink(.07); x.fillRect(X, Y, w, h);
      x.strokeStyle = ink(.3); x.lineWidth = 2.5 * s; x.lineJoin = "round";
      x.beginPath(); x.moveTo(X, Y + h); x.lineTo(X + w * .32, Y + h * .45); x.lineTo(X + w * .55, Y + h * .72); x.lineTo(X + w * .7, Y + h * .58); x.lineTo(X + w, Y + h); x.stroke();
      x.beginPath(); x.arc(X + w * .74, Y + h * .28, 24 * s, 0, Math.PI * 2); x.stroke();
    }
  }
}
// dieselbe Seite als Skizze: Blöcke als Rahmen, Textzeilen als Strich, Bild als Rahmen mit Kreuz
function sketchSegs(P) {
  const segs = [], line = (x0, y0, x1, y1) => segs.push([P(x0, y0), P(x1, y1)]);
  const rect = (x, y, w, h) => { line(x, y, x + w, y); line(x + w, y, x + w, y + h); line(x + w, y + h, x, y + h); line(x, y + h, x, y); };
  rect(0, 0, 1000, 625);
  for (const o of WEB) {
    if (o.t === "rule") line(0, o.y, 1000, o.y);
    else if (o.t === "txt") line(o.x, o.y + o.h / 2, o.x + o.w, o.y + o.h / 2);
    else if (o.t === "box") rect(o.x, o.y, o.w, o.h);
    else if (o.t === "btn") { rect(o.x, o.y, o.w, o.h); line(o.x + 30, o.y + o.h / 2, o.x + o.w - 30, o.y + o.h / 2); }
    else if (o.t === "img") { rect(o.x, o.y, o.w, o.h); line(o.x, o.y, o.x + o.w, o.y + o.h); line(o.x + o.w, o.y, o.x, o.y + o.h); }
  }
  return segs;
}
// Front des Mini-Towers (Druck, oben = Oberkante): Rahmen, Laufwerk, Kartenleser, Einschalter, zwei Buchsen, Lüftung, Sockel.
// LED: Lage des Statuspunkts (u, v von unten), dort bleibt im Druck ein feiner Ring als Fassung.
const TOWER = { W: 1.1, D: 1.7, H: 1.85, led: [.86, 1.24] };
function towerFront(x, W, H) {
  const s = W / TOWER.W, Y = v => (TOWER.H - v) * s;
  x.strokeStyle = ink(.34); x.lineWidth = 3; rr(x, .05 * s, .05 * s, W - .1 * s, H - .1 * s, .03 * s); x.stroke();
  // Laufwerk mit Schlitz und Auswurftaste
  x.strokeStyle = ink(.5); x.lineWidth = 3; rr(x, .14 * s, Y(1.73), .82 * s, .16 * s, .015 * s); x.stroke();
  x.fillStyle = ink(.55); x.fillRect(.22 * s, Y(1.645), .5 * s, .012 * s);
  rr(x, .84 * s, Y(1.663), .07 * s, .026 * s, .01 * s); x.fill();
  // Kartenleser
  x.strokeStyle = ink(.42); x.lineWidth = 2.5; rr(x, .14 * s, Y(1.52), .42 * s, .07 * s, .012 * s); x.stroke();
  x.fillStyle = ink(.45); x.fillRect(.2 * s, Y(1.485), .3 * s, .01 * s);
  // Einschalter: Ring mit Symbol
  const bx = .26 * s, by = Y(TOWER.led[1]), br = .085 * s;
  x.strokeStyle = ink(.62); x.lineWidth = 4; x.beginPath(); x.arc(bx, by, br, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 3.5; x.lineCap = "round";
  x.beginPath(); x.arc(bx, by + br * .08, br * .48, -Math.PI * .32, Math.PI * 1.32); x.stroke();
  x.beginPath(); x.moveTo(bx, by - br * .58); x.lineTo(bx, by - br * .05); x.stroke();
  // Fassung des Statuspunkts
  x.strokeStyle = ink(.3); x.lineWidth = 2.5; x.beginPath(); x.arc(TOWER.led[0] * s, Y(TOWER.led[1]), .062 * s, 0, Math.PI * 2); x.stroke();
  // zwei Buchsen zwischen Einschalter und Statuspunkt
  x.strokeStyle = ink(.45); x.lineWidth = 2.5;
  for (let i = 0; i < 2; i++) { rr(x, (.45 + i * .15) * s, Y(TOWER.led[1] + .022), .1 * s, .044 * s, .008 * s); x.stroke(); }
  // Lüftung: Langlöcher im Raster
  x.strokeStyle = ink(.3); x.lineWidth = .028 * s; x.lineCap = "round";
  for (let r = 0; r < 11; r++) {
    const yy = Y(.98 - r * .07), off = r % 2 ? .1 : 0;
    for (let c = 0; c < 4; c++) { const x0 = (.18 + off + c * .2) * s; if (x0 + .12 * s > W - .14 * s) continue; x.beginPath(); x.moveTo(x0, yy); x.lineTo(x0 + .12 * s, yy); x.stroke(); }
  }
  // Sockel
  x.fillStyle = ink(.1); x.fillRect(.05 * s, Y(.07), W - .1 * s, .045 * s);
}

export default function (K) {
  const { F, R, V, COL, Q, sm, THREE, narrow: N } = K;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // Papierfarben: Tisch warm, Beine und Zarge eine Spur tiefer, Bildschirm hell, Fuß und Hals grau, Rechner kühler
  const DESK = c3("#dee1e6"), LEG = c3("#d7d9df"), FACE = c3("#f3f6fb"), METAL = c3("#d4d7dc"), CASE = c3("#e6e9ee"), FRONTC = c3("#dbdee3");

  // Am Handy schmalerer Tisch und Rechner näher dran: das Hochkantbild ist sonst breitenbegrenzt und bleibt oben und unten leer
  const X1 = N ? 2.65 : 3.6, X0 = -X1, PX0 = N ? 5.1 : 6.2;
  // Monitor (Fuß, Hals, Skizzenblatt) steht um MX nach rechts verschoben: links bleibt Platz für Tablett, Pflanze, Lampe (schreibtisch.js)
  const MX = 1.0;
  // ---------- Bogen ----------
  // Der Bogen endet knapp vor dem Podest (PZ): die Startkamera steht auf Höhe der Stufenkante, vor dem Podest darf kein Papier liegen
  // ---------- Podest (Kameradrehbuch „Podest“ in docs/FASSUNG-2026-11.md) ----------
  // Ein Streifen aus dem Bogen faltet sich zur Stufe: Vorderseite schwenkt am Scharnier PZ hoch, das Deck bleibt waagerecht und hebt sich,
  // die Rückseite klappt hinten auf den Bogen herab (Parallelfalz, in jeder Zwischenlage stimmig). Der Streifen liegt in Ruhe hinter PZ,
  // im Bogen bleibt sein Abdruck hinter dem Podest. Am Handy zwei Stufen: Vorderseite, Deck 1 („Andersen.“), Setzstufe, Deck 2 („Jan-Erik“), Rückseite.
  // Breite: breiter als das Startbild (sonst läge links und rechts wieder Bogen im Bild); startD() hält die Kamera so nah, dass das auch bei
  // Breitbild gilt. Lage: der Streifen braucht hinter PZ D1 + 2·H1 (Handy D1 + D2 + 2·H2) Platz bis zu den liegenden Vorderbeinen (z 4,1).
  // Die Vorderseite trägt unter der Unterzeile den Kernsatz (dreizeilig): Desktop H1 1,33 (vorher .5), Handy H1 1,92 und H2 3,07 (vorher .85 und 2,0;
  // die Setzstufe bleibt 1,15 hoch, die Marke steht relativ zur Startkamera wie bisher); PZ rückt entsprechend nach hinten, damit der Streifen
  // hinter PZ weiter bis zu den liegenden Vorderbeinen (z 4,1) reicht.
  const PZ = N ? 12.5 : 7.9, PW = N ? 3.4 : 5.4, H1 = N ? 1.92 : 1.33, D1 = 1.05, H2 = N ? 3.07 : 2.0, D2 = 1.12, K1 = 1.083;
  const LINES_B = .002;
  const bogen = K.sheet(X0 - 2.9, PX0 + 3.7, -5.6, PZ + .05);
  // Desktop: das Startbild blickt flach über den Bogen (Kamera auf Papierhöhe). Die 0,03 dicke Vorderkante des Bogens stünde dort als
  // 3 bis 4 px hoher Streifen über die ganze Breite genau unter der Grundlinie und schnitte Überhänge und Unterlängen der Lettern an:
  // Vorderseite und ihre Kantenlinien fallen weg (die Oberseite steht auf Kante und ist unsichtbar, die Dicke ist von oben nicht zu sehen).
  if (!N) {
    const g = bogen.geometry, ix = g.index.array, keep = [];
    for (let i = 0; i < ix.length; i++) if (i < 24 || i >= 30) keep.push(ix[i]); // BoxGeometry: Fläche 4 (Indizes 24 bis 29) ist die Vorderseite (+z)
    g.setIndex(keep);
    const zf = g.parameters.depth / 2, ln = bogen.children[0], ps = ln.geometry.attributes.position, out = [];
    for (let i = 0; i < ps.count; i += 2) if (!(Math.abs(ps.getZ(i) - zf) < 1e-4 && Math.abs(ps.getZ(i + 1) - zf) < 1e-4))
      out.push(ps.getX(i), ps.getY(i), ps.getZ(i), ps.getX(i + 1), ps.getY(i + 1), ps.getZ(i + 1));
    ln.geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
    // auch die übrigen Kanten des Bogens liegen auf Papierhöhe (Seiten und Rückkante laufen im Startbild als Linie über den Horizont): erst mit dem Hochfahren sichtbar
    K.anim(b => { ln.visible = b >= LINES_B; });
  }
  // Schnitt- und Falzlinien des Podests: Handy stehen schon (es ist beim Laden aufgestanden); Desktop zeichnen sie sich erst beim Hochfahren
  // (b ab .003), flach bei Kamerahöhe 0 lägen sie sonst als Linien auf dem Horizont durch die Grundlinie der Marke
  F.part("podest", N ? -.02 : .003, .01);
  // Desktop (Erik, 22.10.): im Startbild liegt das Podest noch flach im Bogen, man sieht nur die Marke; es fährt mit dem ersten Scrollen
  // hoch (Uhr b, Fenster 0 bis PB, siehe Schlüssel 1). Handy: zwei Stufen, flach lägen beide Zeilen hintereinander, daher wie bisher beim Laden.
  const PB = .012;
  // Handy: die Stufenflächen stehen im Papierton des Bogens (#f5f8fd bei 0,967 Licht); senkrechte Flächen bekommen im Shader nur 0,927,
  // daher hellere Grundfarbe, sonst steht „Andersen“ auf einem grauen Band („Etikett“), während „Jan-Erik“ auf Weiß steht;
  // zusätzlich je Kanal um 4 bis 7,5 % über den Dunst (#f3f8fd) angehoben, damit die Stufe unter der Kamera nicht als grauer Streifen vor dem Dunst endet (27.10.2026)
  const STEP = N ? c3("#f6f8fe").map((v, i) => v * [1.075, 1.075, 1.04][i]) : c3("#f0f3f8"), PL = 2 * PW, pt = N ? { clock: "t", over: .04 } : { clock: "b", over: .04 }, PT0 = N ? -5 : 0, PD = N ? .01 : PB;
  const face1 = K.panel(R, [-PW, PZ], [PW, PZ], [0, -1], PT0, PD, Q, pt);
  K.P(face1, [[0, 0], [PL, 0], [PL, H1], [0, H1]], STEP, [.35, .5, 0, .5]);
  const deck1 = K.panel(face1, face1.uv(0, H1), face1.uv(PL, H1), [0, -1], PT0, PD, -Q, pt);
  K.P(deck1, [[0, 0], [PL, 0], [PL, D1], [0, D1]], STEP, [0, .5, .5, .5]);
  let deck2 = null, riser = null, back;
  if (N) {
    riser = K.panel(deck1, deck1.uv(0, D1), deck1.uv(PL, D1), [0, -1], PT0, PD, Q, pt);
    K.P(riser, [[0, 0], [PL, 0], [PL, H2 - H1], [0, H2 - H1]], STEP, [.35, .5, 0, .5]);
    deck2 = K.panel(riser, riser.uv(0, H2 - H1), riser.uv(PL, H2 - H1), [0, -1], PT0, PD, -Q, pt);
    K.P(deck2, [[0, 0], [PL, 0], [PL, D2], [0, D2]], STEP, [0, .5, .5, .5]);
    back = K.panel(deck2, deck2.uv(0, D2), deck2.uv(PL, D2), [0, -1], PT0, PD, -Q, pt);
    K.P(back, [[0, 0], [PL, 0], [PL, H2], [0, H2]], STEP, [.35, .5, .5, .5]);
  } else {
    back = K.panel(deck1, deck1.uv(0, D1), deck1.uv(PL, D1), [0, -1], PT0, PD, -Q, pt);
    K.P(back, [[0, 0], [PL, 0], [PL, H1], [0, H1]], STEP, [.35, .5, .5, .5]);
  }

  // ---------- Name (wortmarke.js) auf dem Podest, Unterzeile auf seiner Vorderseite ----------
  F.part("name", 0, .01);
  // Lettern stehen an der Vorderkante des Decks (Ruhelage z PZ - H1); am Handy „Jan-Erik“ auf Deck 2 (Ruhelage PZ - D1 - H2)
  // Handy: die Lettern stehen 0,02 Welteinheiten vor der Stufenfläche (Ebene von Setzstufe bzw. Vorderseite), sonst fällt der Fuß mit ihr zusammen und
  // Überhang und J-Haken unter der Grundlinie verschwinden in der Fläche
  const LF = .02;
  const mark = N ? wortmarke(K, { cx: 0, narrow: true, par: deck2, zb: PZ - D1 - H2 + LF, par2: deck1, zb2: PZ - H1 + LF, k1: K1, falz: false, steht: true })
    : wortmarke(K, { cx: 0, zb: PZ - H1, narrow: false, par: deck1, falz: false, steht: true });
  // keine gestrichelte Falz unter dem Namen: das Podest steht beim Laden fertig da (falz: false)
  const KT = N ? ["Webentwicklung", "Raum Plau am See · remote"] : ["Webentwicklung · Raum Plau am See · remote"];
  const ko = { track: .05, col: "#66666a", align: "center", lh: 1.45, grp: "kern" };
  // gedruckt, mittig auf der Vorderseite (Mitte des Drucks = Mitte des Versalblocks)
  // Die Unterzeile sitzt wie bisher (gleicher Abstand unter der Stufenkante wie vorher: Handy deckt das HTML-Vorbild, Desktop bleibt der J-Haken über der Fläche frei von der Zeile), der Kernsatz steht
  // als ein Druck darunter: drei Zeilen je ein Satzglied, eine Stufe größer als die Unterzeile (Faktor 1,18) und mit deutlichem Absatz davon (Lesestellung: Desktop 19 bis 21 px, Handy 16 px).
  // Hinweis: Handy ist die Unterzeile bei fertigem Hochfahren schon sichtbar, der Kernsatz blendet erst mit dem ersten Scrollen ein (b .0005).
  const ke = N ? .19 : .15, kickP = K.print(KT, ke, N ? .0005 : -1, N ? { ...ko, fade: .0015 } : ko), kv = N ? H1 - .425 : H1 - .25, kick = K.onPanel(face1, kickP, PW, kv, 1);
  const ks = ke * 1.18, ksGap = .8 * 1.22 * ke, KS = K.print(["Ich entwickle Websites und Onlineshops,", "binde sie an Ihre übrigen Systeme an", "und betreue sie, solange sie laufen."], ks, N ? .0005 : -1,
    { lh: 1.22, align: "center", track: .005, fade: N ? .0015 : undefined, grp: "kern" });
  K.onPanel(face1, KS, PW, kv - kickP.h / 2 + .07 * ke - ksGap - KS.h / 2, 1);

  // ---------- Schreibtisch: Platte hebt sich, L-Beine und Zarge schwenken nach unten ----------
  F.part("tisch", .015, .08);
  const ZF = 1.7, ZB = -1.9, HT = 2.4, LW = .2, AP = .46;
  // Zeitplan (Kameradrehbuch in docs/FASSUNG-2026-11.md): Platte hebt sich ruhig über b .20–.33 (rund 0,4 Bildschirmhöhen),
  // kleines Überschwingen; Beine schwenken erst, wenn die Platte rund neun Zehntel ihrer Höhe erreicht hat, die Zarge danach
  const top = F.lift(R, HT, .2, .13, { over: .02 });
  F.poly(top, [[X0, ZF], [X0 + LW, ZF], [X1 - LW, ZF], [X1, ZF], [X1, ZF - LW], [X1, ZB + LW], [X1, ZB], [X1 - LW, ZB], [X0 + LW, ZB], [X0, ZB], [X0, ZB + LW], [X0, ZF - LW]], DESK, .5);
  const down = { own: R, over: .035 };
  // Beine: je Ecke eine Leiste von der Vorder- bzw. Hinterkante und eine von der Seitenkante (L-Profil)
  for (const [xa, xb] of [[X0, X0 + LW], [X1 - LW, X1]]) {
    K.rect(K.panel(top, [xa, ZF], [xb, ZF], [0, 1], .27, .085, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [xa, ZB], [xb, ZB], [0, -1], .276, .085, -Q, down), 0, 0, LW, HT, LEG);
  }
  for (const [xs, sd] of [[X0, -1], [X1, 1]]) {
    K.rect(K.panel(top, [xs, ZF], [xs, ZF - LW], [sd, 0], .273, .085, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [xs, ZB + LW], [xs, ZB], [sd, 0], .279, .085, -Q, down), 0, 0, LW, HT, LEG);
  }
  const apron = K.panel(top, [X0 + LW, ZF], [X1 - LW, ZF], [0, 1], .29, .075, -Q, down);
  K.rect(apron, 0, 0, X1 - X0 - 2 * LW, AP, LEG);
  K.rect(K.panel(top, [X0 + LW, ZB], [X1 - LW, ZB], [0, -1], .29, .075, -Q, down), 0, 0, X1 - X0 - 2 * LW, AP, LEG);
  K.rect(K.panel(top, [X0, ZF - LW], [X0, ZB + LW], [-1, 0], .296, .075, -Q, down), 0, 0, ZF - ZB - 2 * LW, AP, LEG);
  K.rect(K.panel(top, [X1, ZF - LW], [X1, ZB + LW], [1, 0], .296, .075, -Q, down), 0, 0, ZF - ZB - 2 * LW, AP, LEG);
  // Satz 2 liegt nicht mehr auf der Zarge (sie trägt keinen Text), sondern auf den drei Armen des roten Fadens (siehe unten, „Faden verzweigt sich“)

  // ---------- Skizzenblatt, das zum Bildschirm wird: Fuß, Hals, Bildschirm ----------
  F.part("blatt", .05, .06);
  // am Handy etwas schmalerer Bildschirm, damit er bei 16 px Kinnschrift ganz ins Hochkantbild passt
  const FW = 1.5, ZFB = -1.78, NH = .8, NW = .34, CH = .58, DX = N ? 2.56 : 3.2, DY = DX / 1.6, SW = DX + .3, SL = CH + DY + .1;
  // Fuß: flache Platte ohne Vorderwand (dort liegt in Ruhe das Bildschirmblatt an)
  const foot = K.slab(top, MX - FW / 2, MX + FW / 2, ZFB + NH, ZFB, .04, .345, .04, { col: METAL, top: METAL, walls: "lrb" });
  // Hals: liegt auf dem Fuß, steht an dessen Hinterkante auf; seine Oberkante geht nahtlos in den Bildschirm über
  const neck = K.panel(foot, [MX - NW / 2, ZFB], [MX + NW / 2, ZFB], [0, 1], .37, .07, Q, { over: .04 });
  K.P(neck, [[0, 0], [NW, 0], [NW, NH], [0, NH]], METAL, [.5, .5, 0, .5]);
  const scr = K.panel(neck, neck.uv(0, NH), neck.uv(NW, NH), [0, 1], .435, .04, .1, { own: top, over: .3 });
  const uL = -SW / 2 + NW / 2, uR = SW / 2 + NW / 2, U = x => x + NW / 2;
  K.P(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]], FACE, [.5, 0, .5, .5, .5, .5]);
  // Skizze liegt lesbar von vorn auf dem Blatt (Seitenkopf hinten), zeichnet sich in Phase 1, geht beim Aufstehen
  const D0 = CH;
  const P = (x, y) => scr.uv(U(-DX / 2 + DX * x / 1000), D0 + DY * y / 625);
  // dy .004: Abstand zum Papier größer als dessen Tiefenversatz, sonst scheint die Skizze beim Aufstehen kopfüber nach vorn durch;
  // sie verblasst, bevor die Vorderseite zur Kamera dreht (rund 30° Aufstellwinkel)
  F.sketch(scr, sketchSegs(P), .08, .1, { a: .58, dy: .004, fade: b => 1 - sm((b - .365) / .03) });
  // Bildschirmseite (Unterseite, nach dem Aufstehen vorn): Rahmen und fertige Website, im Kinn Satzteil 1
  const PXU = 500;
  K.onPanel(scr, K.decal(SW * PXU, SL * PXU, (x, W, H) => {
    const bz = .055 * PXU, dx = (SW - DX) / 2 * PXU, dy = (SL - CH - DY) * PXU;
    x.fillStyle = ink(.84); rr(x, dx - bz, dy - bz, DX * PXU + 2 * bz, DY * PXU + 2 * bz, bz * .5); x.fill();
    // Breitbild: das Mockup der Website (Kopfzeile, Menü, Ortszeile, Kernsatz, Button, drei Karten); hochkant trägt das Smartphone den Text, der Monitor zeigt dort keine Schrift
    x.save(); x.translate(dx, dy); x.beginPath(); x.rect(0, 0, DX * PXU, DY * PXU); x.clip();
    if (N) webDraw(x, DX * PXU, DY * PXU); else zeichneMock(x, DX * PXU, DY * PXU, MOCK_D, "#f5f4ee");
    x.restore();
  }, SW, SL, .405, .05), U(0), SL / 2, -1);
  // Das Kinn bleibt leer (der Kernsatz steht ganz auf dem Podest)

  // ---------- Rechner: Mini-Tower neben dem Tisch auf dem Bogen ----------
  F.part("rechner", .1, .08);
  const PZ0 = .1, { W: TW, D: TD, H: TH } = TOWER;
  const pc = K.box(R, PX0, PX0 + TW, PZ0, PZ0 - TD, TH, .31, .09, { col: CASE, fcol: FRONTC });
  K.onPanel(pc.fr, K.decal(Math.round(TW * 700), Math.round(TH * 700), towerFront, TW, TH, .17), TW / 2, TH / 2, -1);
  K.ticker(pc.fr, .045, pc.fr.uv(TOWER.led[0], TOWER.led[1]), [0, 1], -1, .62);
  // Kabel: hinter dem Hals auf die Platte, schräg zur rechten Kante, dort über die Kante und zwischen den Beinen
  // auf den Bogen fallend (von vorn sichtbar), über den Bogen zur linken Seitenwand des Rechners
  const ty = HT + .026, xe = X1 + .05, zd = -.6, gap = PX0 - xe;
  K.cable([V(MX, 2.62, ZFB - .05), V(MX + .15, ty, ZFB - .08), V(Math.max(X1 * .5, MX + .75), ty, ZFB - .02), V(X1 * .82, ty, -1.25), V(X1 - .14, ty, zd - .12), V(X1 - .01, ty - .004, zd - .02),
    V(xe, HT - .1, zd), V(xe + .02, 1.4, zd + .02), V(xe + .05, .3, zd + .03), V(xe + .22, .025, zd), V(xe + gap * .45, .025, zd - .12), V(PX0 - .3, .03, -.78), V(PX0 - .07, .12, -.8), V(PX0, .2, -.8)], .024, "#88898d", .44, .05);

  // ---------- Smartphone (nur hochkant): schmales Gerät aufrecht auf einem kleinen Ständer, trägt das Mockup in der mobilen Fassung ----------
  // 0,62 × 1,30 (Seitenverhältnis wie ein Telefon), dünn, schmaler Rahmen; der Ständer ist eine flache Auflage vor dem Gerät, kein Monitorfuß
  const PHONE = { x: 1.9, z: 1.0, W: .62, H: 1.3, T: .07 };
  if (N) {
    const PH = c3("#4d4f55"), pb = K.box(top, PHONE.x - PHONE.W / 2, PHONE.x + PHONE.W / 2, PHONE.z + PHONE.T, PHONE.z, PHONE.H, .33, .07, { col: PH, fcol: PH, roof: PH });
    const sx = .035, sy = .035, SWd = PHONE.W - 2 * sx, SHd = PHONE.H - 2 * sy, PP = 700;
    K.onPanel(pb.fr, K.decal(Math.round(PHONE.W * PP), Math.round(PHONE.H * PP), (x, W, H) => {
      x.fillStyle = "#3a3c42"; rr(x, 0, 0, W, H, .06 * PP); x.fill();
      x.save(); x.translate(sx * PP, sy * PP); x.beginPath(); x.roundRect(0, 0, SWd * PP, SHd * PP, .03 * PP); x.clip();
      zeichneMock(x, SWd * PP, SHd * PP, MOCK_H, "#f5f4ee"); x.restore();
    }, PHONE.W, PHONE.H, .4), PHONE.W / 2, PHONE.H / 2, -1);
    // Auflage: niedrige Platte vor dem Gerät, hält es aufrecht
    K.slab(top, PHONE.x - PHONE.W / 2 - .12, PHONE.x + PHONE.W / 2 + .12, PHONE.z + .3, PHONE.z - .12, .06, .34, .05, { col: METAL, top: METAL });
  }

  // ---------- Roter Faden: eine ruhige Linie ----------
  // Der Faden läuft vom Statuspunkt über den Bogen an der Vorderseite des Tisches vorbei (außen um die Abdrücke der liegenden Vorderbeine herum),
  // quer vor dem Tisch nach links, außen um die Tischbeine herum, hinter dem Tisch entlang und weiter zum Ausgang Richtung Gerwing. Er kreuzt weder
  // Beine noch Kabel noch Rechner und liegt über dem Papier. Stücke und Zeiten laufen über def.thread (kern.js: pts = Anfang bis vor den Tisch, post = Rest bis zum Ausgang).
  // Statuspunkt in Weltkoordinaten (Front z = PZ0)
  const LED = V(PX0 + TOWER.led[0], TOWER.led[1], PZ0 + .012);
  const AY = .004;
  // Die drei Sätze stehen nicht mehr auf dem Faden, sondern werden auf dem Grafiktablett geschrieben (schreibtisch.js, zusammen mit Tastatur, Maus,
  // Tasse, Pflanze, Lampe und Stiftebecher auf der Tischplatte). Der Faden läuft als eine Linie weiter: vor dem Tisch zwischen den Beinabdrücken
  // quer nach links (z ZM), dann wie bisher außen herum und hinter dem Tisch zum Ausgang.
  const DK = schreibtisch(K, { top, HT, MX });
  const TA = DK.prints, sa = DK.e;
  const ZM = 4.6;                                                                  // Durchlauf vor dem Tisch: 0,5 vor den Enden der liegenden Vorderbeine (z 4,1)
  const lx = LED.x, lz = LED.z;
  // Eine ruhige Kurve mit wenigen Stützpunkten: vom Statuspunkt in einem weichen Bogen über die Front des Rechners auf den Bogen, in weitem Bogen
  // nach vorn links, vor dem Tisch geradeaus nach links (z ZM, ohne Stufe), links in weitem Bogen um die Beinabdrücke und nach hinten.
  // Beide Stücke teilen sich Punkt und Richtung bei (0, ZM): die Fortsetzung läuft gerade weiter (kein Knick an der Nahtstelle).
  const THR = {
    pts: N
      ? [LED, V(lx + .05, .78, lz + .08), V(lx + .11, .13, PZ0 + .55), V(lx + .04, AY, PZ0 + 1.15), V(5.4, AY, 2.4), V(4.5, AY, 3.5), V(3.4, AY, 4.25), V(2.0, AY, ZM), V(1.0, AY, ZM), V(0, AY, ZM)]
      : [LED, V(lx + .06, .78, lz + .08), V(lx + .12, .13, PZ0 + .55), V(lx + .08, AY, PZ0 + 1.1), V(6.7, AY, 2.4), V(5.7, AY, 3.6), V(4.4, AY, 4.3), V(2.8, AY, ZM), V(1.4, AY, ZM), V(0, AY, ZM)],
    t0: .50, t1: .66, lin: true,
    // Ende: gerade weiter, links in weitem Bogen um die Beinabdrücke, außen am Tisch nach hinten, hinter Tisch und Rechner entlang zum Ausgang
    post: { pts: N
      ? [V(0, AY, ZM), V(-1.4, AY, ZM), V(-2.9, AY, 4.45), V(-3.7, AY, 3.7), V(-3.9, AY, 2.4), V(-3.9, AY, 0), V(-3.8, AY, -3.2), V(-3.4, AY, -5.0), V(-2.2, AY, -5.4), V(0, AY, -5.4), V(PX0 + 2.0, AY, -5.45)]
      : [V(0, AY, ZM), V(-1.6, AY, ZM), V(-3.2, AY, 4.5), V(-4.3, AY, 3.9), V(-4.9, AY, 2.6), V(-4.9, AY, 0), V(-4.8, AY, -3.2), V(-4.3, AY, -5.0), V(-3.0, AY, -5.4), V(0, AY, -5.4), V(4, AY, -5.4), V(PX0 + 2.0, AY, -5.45)],
      t0: .84, t1: 1, lin: true }
  };

  // ---------- Konstruktionsphase (Drehbuch „Konstruktionsphase“ in docs/FASSUNG-2026-11.md) ----------
  // Gerüst: die Kanten von Tisch, Bildschirm und Rechner im Endzustand (aus dem Faltplan gerechnet) zeichnen sich über b .09–.25
  // Strich für Strich als Welle von links nach rechts im Raum, mit Überständen über die Ecken und zwei bis drei versetzten Strichen;
  // die Teile klappen hinein, beim Einrasten zieht sich der Überstand zurück und die Linie blendet aus.
  F.geruest({ tags: ["tisch", "blatt", "rechner"], t0: .09, t1: .25, du: .03, a: .5 });
  // Bleistiftspur: Eckmarken und zarte Konstruktionskanten auf den Flächen, bleibt stehen; auf Flächen mit Text nur Eckmarken
  F.spur({ tags: ["tisch", "blatt", "rechner"], quiet: [scr, pc.fr], a: .3 });

  // Fließtext Desktop 19–21 px je nach Höhe, Handy 16 px
  const pxD = (W, H) => Math.min(30, Math.max(27, 27 + (H - 900) / 540 * 2.5));
  // niedrige Fenster zeigen bei gleicher Schriftgröße weniger Welt: Text dort tiefer setzen, damit der Monitor oben im Bild bleibt
  const syH = (lo, hi) => (W, H) => Math.min(hi, Math.max(lo, lo + (H - 720) / 180 * .15 * (hi > lo ? 1 : -1)));
  // Abstand D der Startkamera zur Ebene der Lettern (z = PZ). Desktop: Name rund 70 % der Breite, Schrift höchstens H/6, und das Podest
  // reicht seitlich über das Bild hinaus (sonst sähe man daneben den Bogen). Handy: zweizeiliger Name rund 70 % der Breite.
  const NAME_MAX = 1000, Y0 = N ? H1 : 0;
  const tanS = () => Math.tan((N ? 44 : 32) * Math.PI / 360);
  const startD = (W, H) => {
    const T = tanS(), f = H / (2 * T);
    // Obergrenze: beide Vorderseiten (Handy: auch die Setzstufe, sie steht D1 weiter hinten) reichen mit 0,3 Rand über den Bildrand
    const cap = (PW - .3) / (T * W / H) - (N ? D1 : 0);
    if (N) { const l = Math.min(-.2 - mark.w1 / 2, .2 - mark.l2 / 2), r = Math.max(-.2 + mark.w1 / 2, .2 + mark.l2 / 2); return Math.min(cap, (r - l) * f / (.7 * W)); }
    // Desktop: das Podest liegt im Startbild flach, also keine Obergrenze durch seine Breite; der Name ist höchstens NAME_MAX px breit
    // (27 Zoll: sonst über 1800 px), dazu passt im HTML-Vorbild font-size min(…, 137px)
    // Das flache Podest verschiebt die Marke im Startbild um H1 nach hinten; die Rechnung (und das HTML-Vorbild, vorbild.js) gilt für H1 = .5, daher ausgleichen
    return Math.max(3 * mark.e / T, mark.w * f / Math.min(.7 * W, NAME_MAX)) + (.5 - H1);
  };
  // readingPose() übersetzt: Tiefe bis zur Mitte der Drucke, daraus Schriftgröße und Verschiebung so, dass die Kamera bei (0, H1, PZ + D) steht
  const dep = (W, H) => PZ + startD(W, H) - S.name.C.z;
  const startPx = (W, H, s) => s.e * H / (2 * tanS() * dep(W, H));
  const startSx = (W, H) => S.name.C.x / (tanS() * (W / H) * dep(W, H));
  const startSy = (W, H) => (S.name.C.y - Y0) / (tanS() * dep(W, H));
  const S = {
    // Startbild: Kamera genau auf Höhe der vorderen Stufenkante H1, waagerecht und frontal (Neigung 0, Rollen 0): Horizont = Bildmitte = Stufenkante,
    // Deckflächen liegen exakt in Blickhöhe (Desktop) bzw. darüber (Handy, Deck 2), der Bogen liegt ganz hinter der Vorderseite
    // fb 0: Lage bei b = 0 (Desktop: Podest flach, Kamera auf Papierhöhe, die Unterzeile liegt noch und zählt nicht mit)
    name: { prints: N ? [...mark.prints, kick] : [...mark.prints], fb: 0, e0: mark.e, pitch: 0, npitch: 0, b: 0, px: startPx, pxN: startPx, sx: startSx, nsx: startSx, sy: startSy, nsy: startSy },
    // t1: im Breitbild steht der Rechner ganz rechts mit im Bild (Text links der Mitte), sonst bleibt er ganz draußen, nie angeschnitten
    // kern: Name und Kernsatz auf dem Podest (Podest ist hochgefahren: Desktop b = PB, Handy b .004); Schriftgröße nach dem Kernsatz (e0)
    kern: { prints: N ? [...mark.prints, kick, KS] : [...mark.prints, KS], e0: ks, b: N ? .004 : PB, px: pxD, pitch: 6, npitch: 8, sx: 0, nsx: 0, sy: 0, nsy: -.06 },
    // Tablett: die drei geschriebenen Sätze von schräg oben, Tisch mit Tasse, Pflanze, Tastatur im Bild (Neigung wie die Treppenstellen in werdegang.js)
    faden: { prints: TA, e0: sa, b: .845, px: 25, pxN: 15.5, pitch: 40, npitch: 48, yaw: 0, nyaw: 0, sx: (W, H) => -Math.max(.2, Math.min(.6, 335 / (W / 2))), nsx: -.27, sy: (W, H) => -Math.max(.2, Math.min(.45, 135 / (H / 2))), nsy: -.3 }
  };
  return {
    // Sichtfeld Breitbild 32° statt 36° (Kamera rund 12 % weiter weg, Bogen weniger trapezförmig verzerrt); hochkant 44° wie bisher
    fov: 32, fovN: 44,
    track: 750, linesFrom: N ? undefined : LINES_B,
    // Raster wie auf einer Schneidematte, auf den Bogen gedruckt: Teilung 0,5, jede fünfte Linie kräftiger; zieht als Welle von links
    // nach rechts mit den Bastellinien ein (b ab .004, voll bis rund .085), geht auf den Teilen weg, sobald sie hochklappen, verblasst b .40–.46
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: N ? .004 : PB + .002, wave: .0025, d: .04, out: .40 },
    thread: THR,
    // Kamera-Umbau 23.10.2026 (kern.js): der Punkt startet nach dem Tablett am Statuspunkt, fällt an der Front des Rechners auf den Bogen (head, im Raum),
    // schwingt in einem weiten Bogen rechts um den Rechner und läuft an seiner rechten Seite nach hinten zum Ausgang der Insel
    // Startstück: vom Statuspunkt an der Front nach rechts über die Kante des Rechners auf den Bogen (Laufrichtung rechts), dann in einem weiten Bogen
    // an der rechten Seite des Rechners nach hinten zum Ausgang der Insel (kern.js: dotStart, way)
    // Regiebuch, Entscheidung 1 (27.10.2026): der Punkt ist der Schlusspunkt hinter „Andersen.“ und lebt von Anfang an. Nach dem Kernsatz löst er sich (die gedruckte Marke gibt
    // ihn ab, hand), rollt auf der Stufenkante nach rechts, fällt an der Seite des Podests auf den Bogen, läuft vor dem Tisch nach links, klettert am linken Vorderbein auf die
    // Platte und wartet am Tablett, solange geschrieben wird (für wen); danach läuft er an der Vorderkante nach rechts, das Kabel hinunter (anbinden) und an der Front des Rechners
    // zum Statuspunkt (betreuen). Von dort wie bisher zum Ausgang. Zeiten: marks (kern.js timeline: Schlüssel der Fahrt, Ende des Tablett-Halts, Ankunft am Statuspunkt).
    dotStart: (() => {
      const yT = HT + .02, A2 = .02, xa = X1 - .75, lx = X0 + .1, lz = ZF + .07, cz = zd, wait = N ? V(-1.0, yT, .6) : V(-3.0, yT, 1.45), zf = ZF - .08;
      // Statuspunkt (Linienregel 1, 31.10.2026): Auf- und Abstieg sind ein Halbkreis um den Punkt (Halbmesser rH) statt einer Kehre von rund 160 Grad: links die Front hinauf,
      // über dem Statuspunkt der Scheitel, rechts neben dem Rechner hinunter auf den Boden (Austritt wie bisher bei PX0 + TW + .06)
      const rH = PX0 + TW + .06 - LED.x, arcC = V(LED.x, LED.y - rH, LED.z), arc = (a0, a1, n) => Array.from({ length: n + 1 }, (_, k) => { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; return V(arcC.x + rH * Math.cos(a), arcC.y + rH * Math.sin(a), arcC.z); });
      const ledAuf = arc(180, 90, 6).slice(0, -1), rQ = .3, PSI = 30 * Math.PI / 180, RHB = 2.2, ledDown = [...arc(90, 0, 6), V(LED.x + rH, (arcC.y + AY + rQ) / 2, LED.z), ...Array.from({ length: 6 }, (_, k) => { const a = (k + 1) / 6 * Math.PI / 2; return V(LED.x + rH + rQ * (1 - Math.cos(a)), AY + rQ - rQ * Math.sin(a), LED.z); })];      // rechts hinunter und in einem Viertelkreis auf den Boden, Laufrichtung +x
      const ledEnd = ledDown[ledDown.length - 1], ledFall = [...ledDown, ...Array.from({ length: 5 }, (_, k) => { const u = (k + 1) / 5 * PSI; return V(ledEnd.x + RHB * Math.sin(u), AY, ledEnd.z - RHB * (1 - Math.cos(u))); })];       // dann flach in der Ebene um 30° nach hinten, Richtung der Wegpunkte (way)
      const idx = {};
      const head = () => {
        // Schlusspunkt: Mitte der Scheibe (Druck der Marke, Unterkante auf der Grundlinie: 0,265 em unter der Mitte des Drucks), knapp vor den Lettern
        const m = mark.dot.mesh.matrix, P0 = V().setFromMatrixPosition(m), up = V().setFromMatrixColumn(m, 1).normalize(), fw = V().setFromMatrixColumn(m, 2).normalize();
        P0.addScaledVector(up, -.265 * mark.e).addScaledVector(fw, .02);
        const y0 = P0.y, z0 = P0.z, pts = [];
        const add = (name, ...ps) => { pts.push(...ps); if (name) idx[name] = pts.length - 1; };
        add("los", P0);
        add(null, V(P0.x + .3, y0, z0), V((P0.x + PW) / 2, y0, z0));
        add("kante", V(PW - .3, y0, z0), V(PW - .05, y0 - .01, z0));
        add(null, V(PW + .05, y0 - .15, z0), V(PW + .07, y0 * .5, z0), V(PW + .08, .25, z0));
        add("boden", V(PW + .2, A2, z0 - .2), V(PW + .25, A2, z0 - 1.7), V(X1 + 1.1, A2, 5.2), V(0, A2, 4.6));
        // links neben dem liegenden Bein entlang (das Bein hebt sich beim Aufstellen über den Boden, die Linie lag darunter) und von vorn links an den Fuß
        add("vorn", V(lx - .5, A2, 4.6), V(lx - .5, A2, lz + .6), V(lx, A2, lz + .05));
        add(null, V(lx, .25, lz), V(lx, HT * .5, lz));
        add("oben", V(lx, HT + .075, lz - .04), V(lx + .44, yT, zf));
        if (N) add("warten", V(-1.4, yT, zf), V(-.5, yT, zf), V(-.48, yT, .9), wait);     // hochkant wartet der Punkt rechts neben dem Tablett (Haltepunkt tablett: Tablett und Punkt im Bild, Text groß genug)
        else add("warten", V(lx + .48, yT, (zf + wait.z) / 2), wait);
        // nach dem Schreiben: an der Vorderkante nach rechts, an der rechten Kante nach hinten bis zum Kabel, das Kabel hinunter, um die Front des Rechners zum Statuspunkt
        // Linienregel 1: an der Vorderkante entlang, mit großem Bogen nach hinten und von dort über die rechte Kante des Tisches; jede Ecke hat lange Schenkel
        if (N) add(null, V(-.5, yT, .35), V(.8, yT, .35), V(xa, yT, .35));
        else add(null, V(wait.x + .4, yT, zf), V(0, yT, zf), V(xa, yT, zf));
        add(null, V(xa, yT, cz), V(xe + .07, HT + .1, cz), V(xe + .03, 1.4, cz + .02), V(xe + .05, .3, cz + .03),
          V(xe + .22, A2 + .01, cz), V(xe + gap * .45, A2 + .01, cz - .12), V(PX0 - .5, A2, -.6), V(PX0 - .5, A2, PZ0 + .75), V(LED.x - rH, A2, PZ0 + .75));
        add(null, V(LED.x - rH, A2, PZ0 + .25), V(LED.x - rH, .25, PZ0 + .03), V(LED.x - rH, arcC.y - .2, PZ0 + .025), ...ledAuf);
        add("led", LED.clone());
        pts.push(...ledFall.slice(1));
        return pts;
      };
      const o = { head, bHead: N ? .004 : PB, hand: mark.dot, r: mark.dotR, p: [ledFall[ledFall.length - 1].x, ledFall[ledFall.length - 1].z], t: [Math.cos(PSI), -Math.sin(PSI)] };
      // Zeiten (Schlüssel: 0 Startbild, 1 und 2 Kernsatz, 3 Überblick, 4 Tisch hebt sich, 5 Platte oben, 6 Tisch steht, 7 Tablett)
      Object.defineProperty(o, "marks", { get: () => [{ k: idx.los, key: 2 }, { k: idx.kante, key: 2.45 }, { k: idx.boden, key: 2.85 }, { k: idx.vorn, key: 4.3 }, { k: idx.oben, key: 5.4 },
        { k: idx.warten, key: 6.5 }, { k: idx.warten, at: "h1" }, { k: idx.led, at: "dot0" }] });
      return o;
    })(),
    way: [[PX0 + TW + 3.4, PZ0 - 1.6, 0, 1.5]],
    stops: Object.values(S),
    keys: [
      { w: 0, stop: S.name },
      // Kamera hebt sich über den Bogen und gibt die Fläche frei, b bleibt 0 (noch keine Linien): Blickhöhe 0° -> 18°, Abstand 10,8 -> 19;
      // Handy 0° -> 19°, Abstand 13,2 -> 22 (vorher 27,5, dann wieder heran: jetzt wächst der Abstand stetig bis zum nächsten Schlüssel)
      { w: 1, stop: S.kern },
      // Kernsatz: die Kamera steht dort, bis er gelesen ist (zweiter Schlüssel mit derselben Lesestellung)
      { w: .55, stop: S.kern },
      { w: .4, b: N ? .004 : PB, cam: V(.1, 6.6, 21.6), tgt: V(.6, .7, 3.5), camN: V(.5, 8.06, 26.8), tgtN: V(.5, .9, 6.0) },
      // Bastellinien fertig, Tisch beginnt sich zu heben: Überblick über den Bogen (el 38°, az −4°, Abstand 22,7; Handy el 42°, 25,4).
      // Eingepasst bei 1280 × 900 (tmp-Rechnung, Podest eingeschlossen): fertiges Modell, flach liegende Beine, Name und Podest 72 bis 815 px,
      // seitlich mindestens 20 px frei; Handy fertiges Modell, Name und Podest zwischen 150 und 680 px, seitlich 12 px frei. Blickhöhe und Gier wie bisher.
      { w: .5, b: .2, cam: V(.08, 15.69, 19.35), tgt: V(1.35, 1.3, 1), camN: V(1.05, 19.12, 24.19), tgtN: V(1.05, 1.3, 4.41) },
      // Platte oben, Beine rasten ein: eigener Schlüssel, damit das Heben gleichmäßig über rund 0,4 Bildschirmhöhen läuft
      // (el 33°, az −5°, Abstand 22,9; Handy el 36°, 26,7)
      { w: 1, b: .34, cam: V(-.7, 13.74, 19.95), tgt: V(.97, 1.3, .86), camN: V(.98, 17.01, 25.93), tgtN: V(.98, 1.3, 4.32) },
      // Tisch steht, Monitor und Rechner fertig: Kamera ist mit dem Heben auf Augenhöhe eines Stehenden gesunken
      // (el 28°, az −6°, Abstand 22,2; Handy el 30°, 26,8), Monitor-Oberkante ≥ 72 px, Name und Podest über der Leiste
      { w: .8, b: .47, cam: V(-1.64, 11.72, 20.19), tgt: V(.41, 1.3, .69), camN: V(.93, 14.71, 27.45), tgtN: V(.93, 1.3, 4.23) },
      { w: 2.0, stop: S.faden },
      // Überblick, bevor der Punkt losläuft (el 42°, az 6°; Handy el 40°)
      { w: 1, b: .89, cam: V(2.86, 15.1, 16.01), tgt: V(1.29, 1.62, 1.12), camN: V(1.64, 17.93, 21.73), tgtN: V(1.64, 1.2, 1.79) },
      { w: 1, b: .945, cam: V(13, 7, 2), tgt: V(5, 0, -7), camN: V(11, 10, 4), tgtN: V(4, 0, -8) }
    ]
  };
}
