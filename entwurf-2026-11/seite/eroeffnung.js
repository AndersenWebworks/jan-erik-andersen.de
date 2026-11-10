// Variante C – Vom Entwurf zur Technik, aus dem Bogen (Eröffnung).
// Ein Schreibtisch hebt sich aus dem Bogen, auf der Platte zeichnet sich eine Website-Skizze in Haarlinien;
// das Blatt steht auf Fuß und Hals auf und wird zum Bildschirm (zeigt die fertige Website, das Kinn bleibt leer).
// Ein Kabel läuft hinten über die Platte, am Tischbein hinunter und über den Bogen zum Rechner (anbinden; es ist Objekt, die rote Linie läuft vorn sichtbar daneben),
// einem Mini-Tower mit Laufwerk, Einschalter und tickendem Statuspunkt (betreuen).
// Der Kernsatz („Ich baue Websites und Onlineshops, verbinde sie mit dem, was bei Ihnen schon läuft, und bleibe dran, solange sie laufen.“, TEXTE-ABNAHME-2026-11.md) steht
// als ein Druck, dreizeilig (hochkant vierzeilig), auf der Vorderseite des Podests unter der Unterzeile; Lesestelle 1 (kern) zeigt Name und Kernsatz zusammen.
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
import { tronWeg } from "./tron.js";
import { schirme } from "./schirme.js";
import { POST } from "./posteingang.js";
import { raumtext } from "./raumtext.js";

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
  const STEP = N ? c3("#f6f8fe").map((v, i) => v * [1.14, 1.14, 1.1][i]) : c3("#f0f3f8"), PL = 2 * PW, pt = N ? { clock: "t", over: .04 } : { clock: "b", over: .04 }, PT0 = N ? -5 : 0, PD = N ? .01 : PB;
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
  // Unterzeile (TEXTE-ABNAHME-2026-11.md, Halt start): breit eine Zeile, hochkant zwei
  const KT = N ? ["Websites, Shops und alles dazwischen", "Raum Plau am See · remote"] : ["Websites, Shops und alles dazwischen · Raum Plau am See · remote"];
  const ko = { track: .05, col: "#66666a", align: "center", lh: 1.45, grp: "kern" };
  // gedruckt, mittig auf der Vorderseite (Mitte des Drucks = Mitte des Versalblocks)
  // Die Unterzeile sitzt wie bisher (gleicher Abstand unter der Stufenkante wie vorher: Handy deckt das HTML-Vorbild, Desktop bleibt der J-Haken über der Fläche frei von der Zeile), der Kernsatz steht
  // als ein Druck darunter: drei Zeilen je ein Satzglied, eine Stufe größer als die Unterzeile (Faktor 1,18) und mit deutlichem Absatz davon (Lesestellung: Desktop 19 bis 21 px, Handy 16 px).
  // Hinweis: Handy ist die Unterzeile bei fertigem Hochfahren schon sichtbar, der Kernsatz blendet erst mit dem ersten Scrollen ein (b .0005).
  const ke = N ? .2 : .15, kickP = K.print(KT, ke, N ? .0005 : -1, N ? { ...ko, fade: .0015 } : ko), kv = N ? H1 - .425 : H1 - .25, kick = K.onPanel(face1, kickP, PW, kv, 1);
  // Kernsatz (TEXTE-ABNAHME-2026-11.md, Halt kern): breit drei Zeilen je ein Satzglied, hochkant vier (die zweite Zeile wäre dort breiter als das Bild)
  const KSZ = N ? ["Ich baue Websites und Onlineshops,", "verbinde sie mit dem,", "was bei Ihnen schon läuft,", "und bleibe dran, solange sie laufen."]
    : ["Ich baue Websites und Onlineshops,", "verbinde sie mit dem, was bei Ihnen schon läuft,", "und bleibe dran, solange sie laufen."];
  // Höhe eines Drucks: (0,2 + (Zeilen − 1) · lh + 1,18) · e (kern.js, printTex). Hochkant vier Zeilen bei e .205 und lh 1,16: Druck 1,0 hoch, Unterkante bei rund 0,11 über der Podestkante
  // (bei e .224 und lh 1,22 liefe er bis −0,09 unter die Kante); Schrift im Bild rund 15,8 px (Halt kern, 390 × 844). Breitbild drei Zeilen wie bisher (Unterkante 0,17).
  const ke2 = N ? .19 : .15, ks = N ? .205 : ke2 * 1.18, lhK = N ? 1.16 : 1.22, ksGap = N ? .12 : .8 * 1.22 * ke2, KS = K.print(KSZ, ks, N ? .0005 : -1,
    { lh: lhK, align: "center", track: .005, fade: N ? .0015 : undefined, grp: "kern" });
  K.onPanel(face1, KS, PW, kv - kickP.h / 2 + .07 * ke - ksGap - KS.h / 2, 1);
  // Am Halt „kern“ liegen Name, Unterzeile und Kernsatz als echtes HTML über den Drucken (raumtext.js, 10.11.2026, Fundament): scharf wie Seitentext, unterwegs die Textur
  for (const pr of [...mark.prints, kickP, KS]) raumtext(K, pr, { halte: ["kern"] });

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
  // Handy (04.11.2026, Erik: Monitor am Handy „plump“): der Monitor steht hochkant (Anzeige 1,6 × 1,85, Seitenverhältnis wie die Entwurfsfläche 320 × 370 in karte.js). Er füllt das Hochkantbild besser als das
  // Querformat, das nur ein Drittel der Bildhöhe nutzte; das Blatt (Länge SL) reicht bis z 1,55, die Tischkante liegt bei 1,7
  const FW = 1.5, ZFB = -1.78, NH = .8, NW = .34, CH = .58, DX = N ? 1.6 : 3.2, DY = N ? 1.85 : DX / 1.6, SW = DX + .3, SL = CH + DY + .1;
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
    // Rand des Monitors .04 (vorher .055): dünner, passend zum feinen Rand des Tabletts (schreibtisch.js, RX .04), 09.11.2026
    const bz = .04 * PXU, dx = (SW - DX) / 2 * PXU, dy = (SL - CH - DY) * PXU;
    x.fillStyle = ink(.84); rr(x, dx - bz, dy - bz, DX * PXU + 2 * bz, DY * PXU + 2 * bz, bz * .5); x.fill();
    // Breitbild: das Mockup der Website (Kopfzeile, Menü, Ortszeile, Kernsatz, Button, drei Karten); hochkant trägt das Smartphone den Text, der Monitor zeigt dort keine Schrift
    // die Anzeige selbst trägt der Bildschirm „website“ (schirme.js: Textur und scharfes HTML), hier nur die helle Fläche darunter
    x.fillStyle = "#ffffff"; x.fillRect(dx, dy, DX * PXU, DY * PXU);
  }, SW, SL, .405, .05), U(0), SL / 2, -1);
  // Das Kinn bleibt leer (der Kernsatz steht ganz auf dem Podest)

  // ---------- Rechner: Mini-Tower neben dem Tisch auf dem Bogen ----------
  F.part("rechner", .1, .08);
  const PZ0 = .1, { W: TW, D: TD, H: TH } = TOWER;
  const pc = K.box(R, PX0, PX0 + TW, PZ0, PZ0 - TD, TH, .31, .09, { col: CASE, fcol: FRONTC });
  K.onPanel(pc.fr, K.decal(Math.round(TW * 700), Math.round(TH * 700), towerFront, TW, TH, .17), TW / 2, TH / 2, -1);
  K.ticker(pc.fr, .045, pc.fr.uv(TOWER.led[0], TOWER.led[1]), [0, 1], -1, .62).userData.traegtLinie = true;      // der Punkt kommt hier an (Blinken, Haltepunkt „rechner“)
  const ty = HT + .026, xe = X1 + .05, zd = -.6, gap = PX0 - xe;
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
  // Display-Tablet (03.11.2026): Posteingang statt Schreiben mit Stift; die Anzeigefläche bekommt der Bildschirm „posteingang“ (unten)
  let TABS = null;
  const DK = schreibtisch(K, { top, HT, MX, aspekt: POST[N ? "n" : "d"].W / POST[N ? "n" : "d"].H, anzeige: (nd, f) => { TABS = { nd, ...f }; } });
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
    faden: { prints: TA.length ? TA : [KS], e0: TA.length ? sa : ks, b: .845, px: 25, pxN: 15.5, pitch: 40, npitch: 48, yaw: 0, nyaw: 0, sx: (W, H) => -Math.max(.2, Math.min(.6, 335 / (W / 2))), nsx: -.27, sy: (W, H) => -Math.max(.2, Math.min(.45, 135 / (H / 2))), nsy: -.3 }
  };
  // ---------- Tron-Weg (Wegpunkte, je zwei aufeinanderfolgende unterscheiden sich in genau einer Achse) ----------
  // c0: Abstand der Mittellinie von der Fläche (der Schlauch .03 liegt auf). Radien: RB am Boden, RT auf der Platte, RH in Kehlen (Boden → Wand), RK über Kanten (Mitte knapp in der Kante).
  const c0 = .035, yT = HT + c0, RB = .5, RT = .2, RH = .15, RK = .05, TB = DK.tablet, ZFN = ZFB + NH, PXI = PX0 + .4, ZQ = -2.6;
  const WEG = out => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
    const lx = N ? X0 + .15 : X0 + .1, fz = N ? 2.45 : 2.5, zf0 = ZF + c0;
    // 1. Start am Namen (04.11.2026, Erik: „warum fängt der rote Punkt nicht bei meinem namen an“): der Punkt sitzt im Schlusspunkt von „Andersen.“ (Mitte der gedruckten Scheibe),
    // löst sich, läuft an der Vorderkante des Decks nach rechts (hinter dem Ende des Namens ist nichts mehr), die Vorderseite des Podests neben dem Kernsatz hinunter (xs), am Boden
    // um die Ecke des Podests (xo) und dann als Treppe (Zierfigur 1: nur Geraden und Viertelkreise) schräg nach links vorn auf die Höhe des Tisches (fz); vor dem Tisch nach links,
    // am linken Vorderbein hinauf, über die Vorderkante auf die Platte. Lage: zp .045 vor der Vorderseite (Abstand zur Fläche mindestens .025, linie-pruefen), xo .4 neben dem Podest (außerhalb seiner Breite PW),
    // die Treppe beginnt erst hinter dem Schatten der Rückwand des Podests (Kamera des Haltepunkts „bau“: Rückwand verdeckt den Boden dahinter bis rund 1,8 Einheiten Breitbild bzw. 3,7 hochkant)
    // und bleibt östlich von Tisch und Zacke der Fahrt zum Rechner (x ≥ 3,3 bzw. 1,8; die Linie kreuzt sich nirgends selbst)
    const xp = N ? .2 + mark.l2 / 2 - mark.dotR : mark.w / 2 - mark.dotR, yp = H1 + mark.dotR, zp = PZ + .045, xs = PW - .5, xo = PW + .4, RS = N ? .3 : .4;
    const stair = N ? [[xo, 6], [xo - 1, 6], [xo - 1, 4.6], [xo - 2, 4.6], [xo - 2, fz]] : [[xo, 4.8], [4.5, 4.8], [4.5, 3.7], [3.3, 3.7], [3.3, fz]];
    const A = [w(xp, yp, zp, { name: "name" }), w(xs, yp, zp, { r: .3 }), w(xs, c0, zp, { r: RH }), w(xo, c0, zp, { r: RB }), ...stair.map(([x, z]) => w(x, c0, z, { r: RS })),
      w(lx, c0, fz, { r: RB }), w(lx, c0, zf0, { r: RH }), w(lx, yT, zf0, { r: RK })];
    // 2. Tablett: Breitbild Stecker an der Vorderkante (zwei Stellen), hochkant an der linken Kante; dazwischen im Gerät (ohne Linie)
    const xi = TB.x0 + .45 * (TB.x1 - TB.x0) - .1, xo2 = xi + .7, zi = .5, zo = 0;
    const B = N
      ? [w(lx, yT, zi, { r: RT }), w(TB.x0, yT, zi, { name: "tablett_in", aus: true }), w(TB.x0 + .3, yT, zi, { r: RT }), w(TB.x0 + .3, yT, zo, { r: RT }), w(TB.x0, yT, zo, { name: "tablett_aus", an: true }),
         w(lx, yT, zo, { r: RT }), w(lx, yT, -.5, { r: RT }), w(MX, yT, -.5, { r: RT })]
      : [w(lx, yT, 1.45, { r: RT }), w(xi, yT, 1.45, { r: RT }), w(xi, yT, TB.z1, { name: "tablett_in", aus: true }), w(xi, yT, TB.z1 - .3, { r: RT }), w(xo2, yT, TB.z1 - .3, { r: RT }),
         w(xo2, yT, TB.z1, { name: "tablett_aus", an: true }), w(xo2, yT, 1.5, { r: RT }), w(-.33, yT, 1.5, { r: RT }), w(-.33, yT, -.4, { r: RT }), w(MX, yT, -.4, { r: RT })];
    // 3. Monitor → Rechner (04.11.2026, Erik: „warum sieht man ihn schlecht, wenn er vom bildschirm zum rechner läuft“): Stecker vorn am Fuß, Austritt seitlich rechts aus dem Fuß
    // (aus Sicht der Kamera offen), über die Platte (Zierfigur 2: kleine Treppe), am rechten Vorderbein (zur Kamera hin) hinunter, am Boden mit einer Zacke (Zierfigur 3) zur Front des Rechners
    // und unten in die Front hinein; im Rechner (ohne Linie) nach hinten, hinten als Datenimpuls hinaus (Marke puls), in Laufrichtung zum Ausgang der Insel
    const zE = ZFB + NH / 2, xA = MX + FW / 2 + .03, xr = X1 - .1, rP = N ? .15 : .2, RZ = N ? .3 : .4;
    const plate = N ? [[2.1, zE], [2.1, -.8], [xr, -.8]] : [[2.2, zE], [2.2, -.75], [2.8, -.75], [2.8, -.1], [xr, -.1]];
    const zack = N ? [3.3, 4.4, 3] : [4.3, 5.5, 3.1];
    const C = [w(MX, yT, ZFN, { name: "monitor_in", aus: true }), w(MX, yT, zE, { r: .2 }), w(xA, yT, zE, { name: "monitor_aus", an: true }), ...plate.map(([x, z]) => w(x, yT, z, { r: rP })),
      w(xr, yT, zf0, { r: RK }), w(xr, c0, zf0, { r: RH }), w(zack[0], c0, zf0, { r: RZ }), w(zack[0], c0, zack[2], { r: RZ }), w(zack[1], c0, zack[2], { r: RZ }), w(zack[1], c0, zf0, { r: RZ }),
      w(PXI, c0, zf0, { r: RB }), w(PXI, c0, PZ0, { name: "rechner_in", aus: true }), w(PXI, c0, PZ0 - TD, { name: "puls", an: true }), w(PXI, c0, ZQ, { r: RB }), w(out[0], c0, ZQ, { r: RB }), w(out[0], c0, out[1], { name: "ende" })];
    return [...A, ...B, ...C];
  };
  // Kabel (Objekt, hinten): vom Monitor über die hintere Tischkante hinunter, am Boden zum Rechner (Papierrohr, grau). Die Linie läuft nicht mehr darauf: sie geht sichtbar über die Platte und
  // vorn am Tisch hinunter. Das Kabel zieht sich beim Aufbau vom Monitor aus (b .44 … .49).
  {
    const KB = [{ p: [MX, yT, ZFB - .03] }, { p: [MX, yT, ZB - c0], r: RK }, { p: [MX, c0, ZB - c0], r: RH }, { p: [PX0 - .6, c0, ZB - c0], r: RB }, { p: [PX0 - .6, c0, -.8], r: RB }, { p: [PX0, c0, -.8] }];
    const KW = tronWeg(KB, { r: .3 });
    const P = KW.pts.map(q => V(q[0], q[1], q[2])), RS = 8, rr0 = .026, pos = [], idx = [];
    let nrm = null; const Tn = V(), Bn = V();
    for (let i = 0; i < P.length; i++) {
      Tn.subVectors(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
      if (!nrm) nrm = Math.abs(Tn.y) < .9 ? V().crossVectors(V(0, 1, 0), Tn).normalize() : V(1, 0, 0); else nrm.addScaledVector(Tn, -nrm.dot(Tn)).normalize();
      Bn.crossVectors(Tn, nrm);
      for (let k = 0; k < RS; k++) { const a = k / RS * 2 * Math.PI, ca = Math.cos(a) * rr0, sa = Math.sin(a) * rr0; pos.push(P[i].x + nrm.x * ca + Bn.x * sa, P[i].y + nrm.y * ca + Bn.y * sa, P[i].z + nrm.z * ca + Bn.z * sa); }
      if (i) for (let k = 0; k < RS; k++) { const a = (i - 1) * RS + k, a2 = (i - 1) * RS + (k + 1) % RS, b = i * RS + k, b2 = i * RS + (k + 1) % RS; idx.push(a, b, a2, a2, b, b2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const mesh = K.add(new THREE.Mesh(geo, K.paperMaterial("#88898d"))); mesh.userData.traegtLinie = true;
    K.anim(b => { const k = sm(K.win(b, .44, .05)); geo.setDrawRange(0, Math.floor(k * (P.length - 1)) * RS * 6); mesh.visible = k > 0; });
    if (KW.fehler.length) console.error("Kabel:", KW.fehler);
  }
  // Übergabe am Namen: der gedruckte Schlusspunkt gibt den Punkt ab, sobald dieser (Haltepunkt „kern“, Ende der Ereignisse) voll da ist; rückwärts steht er wieder
  {
    const dp = mark.dot;
    K.post(() => { const hz = K.hz, S = hz && hz.stops.find(q => q.name === "kern"); if (S && K.szT >= S.ru - 1e-6) dp.mat.opacity = 0; });
  }
  // Statuspunkt blinkt, wenn der Punkt im Rechner ankommt (Ereignis des Haltepunkts „rechner“): drei kurze Schläge, ein Ring wächst mit
  {
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.RingGeometry(.06, .085, 40), new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
    g.add(m); K.add(g); g.position.set(LED.x, LED.y, PZ0 + .02); g.visible = false; g.userData.traegtLinie = true;
    K.anim(() => {
      const hz = K.hz, t = K.szT; if (!hz) return;
      const S = hz.stops.find(q => q.name === "rechner"); if (!S) return;
      const e = (t - S.an) / Math.max(1e-6, S.ru - S.an), on = e >= 0 && e <= 1, ph = on ? (e * 3) % 1 : 0;
      g.visible = on; m.material.opacity = on ? .8 * (1 - ph) : 0; m.scale.setScalar(1 + ph * 1.6);
    });
  }
  // ---------- Bildschirme: Posteingang auf dem Tablett, Website auf dem Monitor (schirme.js) ----------
  {
    const MK = tronWeg(WEG([PXI + 2, ZQ - 2])).marken, ta = TABS, xi = TB.x0 + .45 * (TB.x1 - TB.x0) - .1;
    const plugT = N ? { seite: "links", ein: (.5 - ta.z0) / (ta.z1 - ta.z0), aus: (0 - ta.z0) / (ta.z1 - ta.z0) } : { seite: "unten", ein: (xi - ta.x0) / (ta.x1 - ta.x0), aus: (xi + .7 - ta.x0) / (ta.x1 - ta.x0) };
    schirme(K, { tab: ta, mon: { nd: scr, u: U(0), v: CH + DY / 2, w: DX, h: DY }, plug: { tablett: plugT, monitor: .5 }, marken: MK });
  }
  return {
    // Sichtfeld Breitbild 32° statt 36° (Kamera rund 12 % weiter weg, Bogen weniger trapezförmig verzerrt); hochkant 44° wie bisher
    fov: 32, fovN: 44,
    // hochkant (03.11.2026): Haarkanten erst mit dem Aufbau (b .15), am Kernsatz lief die Kante der Podeststufe sonst genau durch den Fuß von „Andersen“
    track: 700, linesFrom: N ? .15 : LINES_B,
    // Raster wie auf einer Schneidematte, auf den Bogen gedruckt: Teilung 0,5, jede fünfte Linie kräftiger; zieht als Welle von links
    // nach rechts mit den Bastellinien ein (b ab .004, voll bis rund .085), geht auf den Teilen weg, sobald sie hochklappen, verblasst b .40–.46
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: N ? .004 : PB + .002, wave: .0025, d: .04, out: .40 },
    thread: THR,
    // Roter Faden als Tron-Weg (03.11.2026, Erik; Start am Namen und sichtbarer Weg zum Rechner 04.11.2026): nur achsparallele Geraden und Viertelkreise (tron.js).
    // Der Punkt sitzt im Schlusspunkt von „Andersen.“ (die gedruckte Scheibe gibt ihn ab, sobald er voll da ist), rollt an der Vorderkante des Decks nach rechts, die Vorderseite des Podests
    // hinunter, am Boden um die Ecke und als Treppe (Zierfigur 1) vor den Tisch, klettert am linken Vorderbein, läuft auf der Platte zum Tablett und steckt dort ein (Stecker, im Display ist er
    // der Mauszeiger), tritt am selben Rand wieder aus, läuft zum Fuß des Monitors, steckt ein, tritt rechts aus dem Fuß aus, läuft über die Platte (Zierfigur 2, kleine Treppe), das rechte
    // Vorderbein hinunter und am Boden mit einer Zacke (Zierfigur 3) zur Front des Rechners, steckt unten ein (Statuspunkt blinkt), tritt hinten als Datenimpuls aus und läuft in Laufrichtung
    // zum Ausgang der Insel (Anschluss an den Fluss zur nächsten Szene). Marken: Haltepunkte (werkzeug/haltepunkte/eroeffnung.mjs).
    // r: am Anfang hat der Punkt die Größe des gedruckten Schlusspunkts (er löst sich aus „Andersen.“)
    dotStart: { tron: ({ out }) => tronWeg(WEG(out), { r: .3 }), bHead: .7, r: mark.dotR, p: [0, 0], t: [0, -1] },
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
