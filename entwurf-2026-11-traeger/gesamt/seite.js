// Steuerung der Gesamtfassung. Kein Build. Zwischen den Bühnen scrollt die Seite (Lenis glättet das Mausrad), in den Bühnen spielt jede Geste einen Schritt (schritte.js, lage.js SCHRITT).
// Aufgaben:
//  1. Messen: Lage der Abschnitte, Höhe der Gänge (wie lange eine Bühne steht: Zahl der Schritte · SCHRITT.anker), Lage der Schritte im Scrollstand (Anker).
//  2. EINE rote Linie durch die ganze Seite, zusammengesetzt aus Strecken, die nacheinander gezeichnet werden (Liste STR, Reihenfolge = Reihenfolge auf der Seite):
//     Flug (Punkt des Namens → Flieger am Schreibtisch vorbei, quer vor seinen Beinen → Landung am Kernsatz, dort faltet sich der Flieger in den Punkt; Schiene links hinunter zur ersten Bühne),
//     dann je Bühne ihre Strecken (in der Bühne, SVG .b-faden) und danach ein Verbinder in der Seite (SVG .faden): aus dem Ausgang der Bühne hinunter, quer über den Vorlauf
//     der nächsten Bühne, an deren Schiene hinunter. Nach der letzten Bühne (Kontakt) schließt der Verbinder den Kreis: quer über den Schluss und von oben in den Punkt hinter dem Namen
//     (.schluss .ziel); dort kommt der Punkt zur Ruhe. Ohne Schluss liefe er bis ans Seitenende (Anschluss, lage.js LINIE.anschluss).
//     Linie, 3D-Szenen und Texte lesen im selben Bild denselben Scrollstand yS (schritte.js stand(): im Schritt der genaue, nicht gerundete Wert); genau ein Punkt (auf der letzten begonnenen
//     Strecke; im Gerät ist er der Zeiger im Bildschirm), der Flieger nur im Flug.
//     Schritte (ablauf.js *_PLAN; Erik, 19.11.2026: „INNERHALB der szenen kein echtes scrollen“): jede Bühne ist eine Folge von Schritten, streng nacheinander (messen(): M.st, je Schritt a … e im
//     Scrollstand, SCHRITT.anker lang): Fahrt (nur der Punkt fährt), Animation (ein Modell, eine Kamerafahrt; der Punkt steht), Halt (ein Text kommt dazu). zeit() der Arten rechnet aus den Schritten
//     Zeit bzw. Bauzustand, strecken() die Marken des Punktes (marken()), texte() den Text. schritte.js fährt den Scrollstand je Geste von Anker zu Anker in der Dauer des Schritts (schrittDauer():
//     lage.js *.dauer, SCHRITT.anim, Fahrten mit fester Geschwindigkeit SCHRITT.fahrt); zonen() meldet ihm die Anker. Die Fahrt ausgang endet an der Ecke des Ausgangs (eckLaenge()), hinunter
//     läuft der Punkt dann mit der Seite.
//  3. Texte der Bühnen wechseln mit dem Scrollstand (Klasse an), die Bühne steht dabei sticky (Träger). Am Anker gilt der Text des Schritts davor (nach einer Kamerafahrt ohne Text der des nächsten).
//     Die Verbinder der Seite ziehen an den Bühnengrenzen mit der Sticky-Lage mit (ziehen()), damit die Linie keine Lücke hat.
//  4. 3D: buehne3d.js (und damit three.js und die Bilder) wird nach dem Auftakt der Linie geladen (zuerst der Schreibtisch der Eröffnung, ER), die Szenen erst, wenn ihr Abschnitt naht; je Szene ein eigener Bau, nacheinander.
//     Eröffnung (ER, lage.js EROEFFNUNG): der Tisch baut sich nach dem Laden in einigen Sekunden an (Skizze); der Rest baut sich im Haltepunkt der Eröffnung (EROEFFNUNG.halt: das Feld .kopf klebt sticky,
//     der Flieger hält) mit der ersten Geste in SCHRITT.tisch Sekunden auf und dreht sich dabei von schräg oben fast frontal (Pseudokamera: das Modell dreht sich); die nächste lässt ihn weiterfliegen.
//     Gezeichnet wird nur, wenn eine Bühne im Bild ist und sich etwas ändert (Scrollen, danach 0,6 s für die Bildschirme); in Ruhe steht die Schleife still.
//
// Ausnahme Neue Website (Mitlauf, Erik, 19.11.2026: „REAL nach unten scrollen aber die modelle laufen mit“): keine Bühne, kein Sticky, keine Schritte und keine Anker (schritte.js kennt sie nicht, Lenis wird nicht angefasst).
//    Die Szene ist ein Fluss aus Blöcken (index.html: Vorspann, dann je Gerät ein Block mit .feld und Text, Seiten im Wechsel). Je Gerät hat buehne3d.js eine Kamera auf sein Feld; der Fortschritt u
//    (mitlaufU, lage.js MITLAUF) kommt aus der Lage des Feldes im Fenster, der Aufbau (ablauf.js NW_BAU) und die Drehung des Geräts hängen direkt daran, vorwärts wie rückwärts. Die Texte laufen über --an ein
//    (mitlaufTexte). Die Linie ist EINE Strecke (ART.nw) über den ganzen Gang: Schiene links, Standlinie vor jedem Gerät im Wechsel nach rechts und links, Schiene rechts, hinaus; ihre Scrollmarken
//    liegen so, dass die Standlinie eines Blocks gezeichnet wird, während sie im Fenster von MITLAUF.linie.von bis bis hinaufwandert (das Gerät ist dann fertig).
//
// Ausnahme Migration (Mitlauf wie Neue Website, Erik, 20.11.2026: „So bauen“): drei Blöcke (Katalog, Abtippen, Onlinekatalog) nach dem Vorspann, EIN Bild und EINE Kamera über alle drei (ART.mig, h.stage);
//    die Zeit szT der Szene (ablauf.js MIG_PLAN, HZ) kommt aus dem Scrollstand über die Tabelle lage.js MIG.lauf, die Linie ist das Kabel (A in den Stecker der Röhre, B hinunter in den Fuß des Flachbildschirms, C hinaus, D Brücke).
//
// Neue Szene einfügen (z. B. Werdegang zwischen Betreuung und Kontakt):
//  - index.html: <section class="haus" id="…" data-haus="<art>"> mit optional .vorlauf (Überschrift, Sätze; der Verbinder quert oben darüber) oder dem Auftakt als erstem Halt der Bühne
//    (<div class="text auftakt" data-halt="vorspann"> vorn in der .tafel, oben am Abschnitt ein Innenabstand: darin quert der Verbinder), .gang mit .tafel (Texte .text[data-halt])
//    und .buehne mit <svg class="b-faden"> (je Strecke ein <path class="b-linie">, dazu <g class="b-knoten"> und <circle class="b-kugel" r="7">). Sie gehört VOR <section id="kontakt">:
//    Kontakt ist die letzte Szene, danach kommt nur der Schluss (Name, Ende der Linie). An Kontakt und am Schluss ist dafür nichts zu ändern.
//  - lage.js: Stellgrößen der Art (halte mit name/oben für die Texte, dauer je Schritt, buehne, kamera, Geräte), wie NW und MIG; ablauf.js: die Schritte der Art (*_PLAN) und in PLAN eintragen.
//  - buehne3d.js: export async function <bau>({ narrow }) → { fmt, passen(W, H, region), weg(railX, exitX, r), zeichne(zustand, lage), verbergen, bewegt }.
//  - hier: ART.<art> = { cfg, bau, region(h), zeit(h), weg(h, r), strecken(h, s0), knoten(h) } (Muster: nw, mig). Die Bühnenlinie beginnt oben an der Schiene x = V.sL (y −6)
//    und endet unten (y Bühnenhöhe + 30) bei weg().exitX; Verbinder davor und danach baut bauePfad() von selbst, der Anschluss am Seitenende wandert mit nach unten.
//  - Feste Kamera ohne Fahrt mit Text rechts (Gestaltung): wie nw, die Bühne liefert punkte() (Bildpunkte der Bodenlinie, der Ablage und der Halte), weg() misst die Länge bis zu jedem Halt. Muster: ges.
//  - Fährt die Kamera einer Szene (Shops), ändert sich der Weg der Linie in der Bühne mit dem Scrollstand. Dann zusätzlich: vorher(h) (je Bild vor dem Zeichnen: Pfade neu setzen,
//    Längen der Strecken nachführen, Strecke mit dyn markieren), laenge(h, strecke, v) (gezeichnete Länge aus dem Fortschritt v der Scrollmarken). Kamerafahrten sind eigene Schritte (ablauf.js, art "anim", tx: null
//    nimmt den Text weg). Muster: shop.
//  - Schiebt sich nur das Bild als Ganzes (Schnittstellen: feste Kamera, breiter Fries), bleiben die Pfade fest: vorher(h) setzt dann nur transform auf .b-faden (gleich weit wie der
//    Bildausschnitt der Kamera, buehne3d.js pan). Muster: sst.
//  - Fahrende Kamera mit eigenem Ausschnitt je Halt (Betreuung: Text links, je Halt ein Motiv groß rechts daneben): region(h) liefert zusätzlich Teilausschnitte je Haltname
//    ({ …, titel: {…}, uhr: {…} }), die Baufunktion nimmt reg[halt] || reg. Muster: bet (dazu Namen der Belege als HTML in der Tafel, Lage aus der Projektion).
//  - Feste Kamera mit einer Treppenfigur und Ecken verschiedener Größe (Werdegang): ecken(a, e, r) nimmt für r auch eine Liste (je Ecke). Muster: wer.
//  - Vorspann als erster Halt über einem Modell, das den Ausschnitt sonst ganz füllt (Zusammenarbeit, Kontakt): region(h) beginnt unter dem Vorspann (vorspannUnten); Schritte und Texte nach Namen
//    (S, textVon), nicht nach Stelle. Muster: zus, kon.
//  - Sollen mehrere Texte zugleich stehen (Kontakt: Überschrift und Kontaktwege auf derselben Karte), liefert texteAn(h, y) je Text wahr/falsch statt der Texte aus ablauf.js (tx). Muster: kon.
//  - Text rechts oben, Modelle in voller Breite darunter, zwei Motive in einer Reihe mit seitlicher Verschiebung des ganzen Bildes (wie sst) und einer leichten Drehung des Blicks beim Anrücken
//    (Zusammenarbeit): die Linie ist EINE feste Strecke aus punkte(), der Punkt fährt mit der Verschiebung gleich weich mit. Muster: zus.
import { zeitVon, steigend, PLAN, SHOP_PUNKT, BET_PUNKT, WER_BZ, WER_B } from "./ablauf.js";
import { NW, MITLAUF, MIG, SHOP, SST, GES, BET, WER, KON, ZUS, LINIE, EROEFFNUNG, SCHMAL, WEICH, SCHRITT } from "./lage.js";
import { schrittRegler } from "./schritte.js";
import Lenis from "./vendor/lenis.mjs";

const d = document, $ = (s, r = d) => r.querySelector(s);
const klein = matchMedia(`(max-width: ${SCHMAL}px)`);
const f = n => Math.round(n * 10) / 10, kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pos = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, r: r.right + scrollX }; };
const NS = "http://www.w3.org/2000/svg";
// Schritt (Haltepunkt) einer Bühne nach Namen: { n, art, a / e (Scrollstand von / bis = Anker), w (px), t0 / t1 (Zeit szT), tx (Text) }; messen() baut sie aus ablauf.js *_PLAN und lage.js SCHRITT.anker
const S = (h, n) => h.M.sN[n];
// Scrollmarken [Scrollstand, Länge] des Punktes auf der ersten Strecke einer Bühne: Anlauf (s0 bis zum Anschlag gTop: der Punkt fährt mit der Schiene hinunter, in der Höhe wie vorher, höchstens bis zur
// halben Länge lErst bis zum ersten Haltepunkt), danach je Fahrt [Schritt, Länge am Ende]; zwischen den Fahrten (Animation, Halt) steht der Punkt. aus: [Schritt, Scrollstand, Länge, Länge an der Ecke]
// = letzte Fahrt hinaus: im Schritt bis an die Ecke des Ausgangs (eckLaenge), danach mit der Seite hinunter bis über das Ende des Stickys.
function marken(h, s0, lErst, folge, aus) {
  const M = h.M, kn = [[s0, 0]];
  let l = Math.min(Math.max(0, M.gTop - s0), .5 * lErst);
  kn.push([M.gTop, l]);
  for (const [n, len] of folge) { const q = S(h, n); kn.push([q.a, l], [q.e, len]); l = len; }
  if (aus) { const [n, y, len, eck] = aus, q = S(h, n); kn.push([q.a, l]); if (eck !== undefined) kn.push([q.e, eck]); kn.push([y, len]); }
  return steigend(kn);
}
// Länge auf dem Pfad el (Länge len), an der die letzte Senkrechte des Ausgangs beginnt (dort, wo er die x-Lage seines Endes erreicht; ab: frühestens hier, z. B. am letzten Halt).
// Bis hierher fährt der Punkt im Schritt ausgang, den Rest hinunter läuft er mit der Seite.
function eckLaenge(el, len, ab = 0) {
  const X = el.getPointAtLength(len).x; let lo = Math.max(0, Math.min(ab, len)), hi = len;
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (el.getPointAtLength(m).x >= X - .5) hi = m; else lo = m; }
  return hi;
}
d.documentElement.classList.add("js");
let V = null;                                    // Maße der Seite (messen)

// ---------- Arten der Bühnen ----------
// region(h): Ausschnitt der Geräte in der Bühne (Bühnenpixel, Breitbild), zeit(h): Stützstellen Scrollstand → Zustand der 3D-Szene, weg(h, r): Weg der Linie in der Bühne
// ({ d: [Pfad je .b-linie], knoten: [[x, y]], exitX }), strecken(h, s0): Strecken der Linie ab dem Scrollstand s0, knoten(h): Knoten an den Geräten schalten.
// Stützstellen Scrollstand → Wert aus den Schritten der Bühne: wert(q) liefert [von, bis] des Schritts (Wert am Anfang und am Ende); liefert sie nichts, steht der Wert des Schritts davor
function stuetz(M, wert) {
  const zt = []; let v = 0;
  for (const q of M.st) { const w = wert(q) || [v, v]; zt.push([q.a, w[0]], [q.e, w[1]]); v = w[1]; }
  return steigend(zt);
}
// Zeit szT aus den Schritten (Migration, Shops, Schnittstellen, Betreuung, Werdegang, Zusammenarbeit); M.inv: Zeit → Scrollstand (für die Marken des Punktes, sv(t))
function zeitT(h) { const zt = stuetz(h.M, q => [q.t0, q.t1]); h.M.inv = zt.map(([y, t]) => [t, y]); return zt; }
// Text einer Bühne nach Namen (Werdegang, Zusammenarbeit, Kontakt: vorn steht der Text vorspann); Unterkante des Vorspanns in Bühnenpixeln (Tafel und Bühne teilen die Rasterzelle)
const textVon = (h, n) => h.texte[h.cfg.halte.findIndex(q => q.name === n)];
const vorspannUnten = h => { const t = textVon(h, "vorspann"); return t ? t.offsetTop + t.offsetHeight : 0; };
const ART = {
  // Haus 1: Neue Website. KEINE Bühne und keine Schritte (Mitlauf, lage.js MITLAUF): die Szene ist ein Fluss aus Blöcken (Vorspann, dann je Gerät ein Block mit dem .feld neben seinem Text, Seiten im Wechsel).
  // Aufbau und Drehung jedes Geräts hängen am Fortschritt u seines Feldes im Fenster (mitlaufU), nicht an einem Schritt. Eine Strecke: Schiene links hinunter, über die Standlinie vor dem Monitor nach
  // rechts, die rechte Schiene hinunter, vor dem Laptop nach links, die linke hinunter, vor dem Handy nach rechts, rechts hinunter und hinaus. Der Punkt läuft mit dem Scrollen: die Standlinie eines Blocks
  // beginnt, wenn sie bei MITLAUF.linie.von Fensterhöhen steht, und ist zu Ende, wenn sie bei bis steht; dazwischen dockt die Linie am Gerät an (Knoten). Kein Stück Linie liegt über Gerät oder Text:
  // die Standlinie liegt unter dem Text des Blocks (vorMessen lässt den Block wachsen, wenn der Text zu tief reicht), das Gerät steht auf ihr.
  nw: {
    cfg: NW, bau: "neueWebsite", mitlauf: true,
    // vor dem Messen des Gangs: Höhe der Blöcke so, dass zwischen dem Text und der Standlinie (1 − unten der Feldhöhe) luft px bleiben
    vorMessen(h) {
      const B = NW.block;
      for (const bl of h.bloecke) {
        bl.el.style.minHeight = "";
        if (klein.matches) continue;
        const t = bl.text, last = t.lastElementChild, unten = t.offsetTop + (last.getBoundingClientRect().bottom - t.getBoundingClientRect().top);
        const H = bl.feld.offsetHeight, need = (unten + B.luft) / (1 - B.unten);
        if (need > H + .5) bl.el.style.minHeight = Math.ceil(bl.el.offsetHeight + need - H) + "px";
      }
    },
    // Feld und Ausschnitt je Gerät (Pixel des Feldes) und Lage der Texte im Dokument
    messen(h) {
      const k = klein.matches, B = k ? NW.block.handy : NW.block;
      h.felder = h.bloecke.map(bl => {
        const W = bl.feld.offsetWidth, H = bl.feld.offsetHeight;
        return { W, H, reg: { x0: B.rand, x1: W - B.rand, y0: H * B.oben, y1: H * (1 - B.unten) } };
      });
      h.bloecke.forEach((bl, i) => { bl.reg = h.felder[i].reg; });
      for (const t of h.texteAlle) t.y0 = pos(t.el).y - (1 - t.an) * 24;
    },
    zeit() { return null; },
    weg(h, r) {
      const M = h.M, g = pos(h.gang), X = V.exitX, sL = V.sL;
      const BL = h.bloecke.map((bl, i) => {
        const f = pos(bl.feld), P = h.szene ? h.szene.punkte(i).dock : null, rg = bl.reg;
        return { rechts: bl.el.classList.contains("rechts"), y: f.y - g.y + rg.y1, x: f.x - g.x + (P ? P[0] : (rg.x0 + rg.x1) / 2) };
      });
      const a = [sL, -6], e = [];
      for (const q of BL) e.push(q.rechts ? [sL, q.y] : [X, q.y], q.rechts ? [X, q.y] : [sL, q.y]);
      e.push([X, M.bh + 30]);
      const dd = `M${f(a[0])},${f(a[1])}` + ecken(a, e, r);
      // Länge bis zu jedem Gerät: Teilweg bis zu seinem Knoten messen
      const p = h.pfade[0];
      h.halte = BL.map((q, j) => { p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, [...e.slice(0, 2 * j + 1), [q.x, q.y]], r)); return { x: q.x, y: q.y, l: p.getTotalLength() }; });
      h.ecken = e; h.grund = BL.map(q => q.y);
      return { d: [dd], knoten: h.halte.map(q => [q.x, q.y]), exitX: X };
    },
    // Scrollmarken [Scrollstand, Länge]: je Block beginnt die Standlinie, wenn sie bei MITLAUF.linie.von steht (Ecke an der Schiene), und endet nach dem Scrollweg d (Ecke an der Gegenseite);
    // zwischen den Blöcken läuft die Länge gleichmäßig mit dem Scrollen. Gleich gefühltes Tempo (Erik, 20.11.2026: „gleichmäßig verteilen“): waagerecht wächst die Linie W/d-mal so schnell wie
    // gescrollt wird, senkrecht H/(H − d)-mal; weil dort die Seite mit nach oben läuft, wandert die Spitze auf dem Bildschirm gleich schnell, wenn W/d = H/(H − d) − 1, also d² + W·d − W·H = 0
    // (W Breite der Standlinie, H Abstand zur nächsten Standlinie, beim letzten Block zur vorigen; die Schiene danach hat H − d Scrollweg). d ist auf MITLAUF.linie.min Fensterhöhen nach unten begrenzt. Ende spätestens am Beginn des Verbinders (gBot − LINIE.hoehe).
    strecken(h, s0) {
      const M = h.M, p = h.pfade[0], T = abtaster(p), g = pos(h.gang), L = MITLAUF.linie, mk = [[s0, 0]], e = h.ecken;
      h.grund.forEach((y, j) => {
        const yp = g.y + y, a = e[2 * j], b = e[2 * j + 1], W = Math.abs(b[0] - a[0]), H = j + 1 < h.grund.length ? h.grund[j + 1] - y : y - (h.grund[j - 1] ?? y);
        const d = H > 0 ? Math.min(L.von - L.min, Math.max(0, (-W + Math.sqrt(W * W + 4 * W * H)) / 2) / V.vh) : L.von - L.min;
        mk.push([yp - L.von * V.vh, T.laengeBei(a)], [yp - (L.von - d) * V.vh, T.laengeBei(b)]);
      });
      mk.push([Math.max(mk[mk.length - 1][0] + 1, M.gBot - LINIE.hoehe * V.vh), T.L]);
      return [{ el: p, len: T.L, kn: steigend(mk), kugel: h.kugel }];
    },
    knoten(h) { const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i].classList.toggle("an", s.l >= q.l - 1)); }
  },
  // Haus 2: Modernisierung und Migration. Mitlauf wie nw (keine Bühne, keine Schritte, lage.js MIG), aber EIN Bild für drei Blöcke: der Canvas zeichnet die Szene in einem Rahmen so breit wie die Seite und so hoch wie
  // die drei Blöcke zusammen (h.stage), mit EINER Kamera; Röhrenmonitor (Block 1, rechts) und Flachbildschirm (Block 2 und 3, links) stehen darin weit auseinander, die Stücke des Transfers fliegen schräg dazwischen.
  // Der Scrollstand bestimmt die Zeit szT der Szene über die Tabelle MIG.lauf (jede Zeile: szT, Standlinie der Röhre oder des Flachbildschirms, Lage im Fenster); vorwärts wie rückwärts. Die Standlinien kommen aus dem
  // Text (Block 1: Unterkante − MIG.block.fuss.roehre, Block 3: Unterkante − fuss.flach), die Kamera wird darauf gestellt (buehne3d.js passen). Die Linie ist das Kabel, vier Pfade wie vorher:
  // A Schiene links, Standlinie der Röhre nach rechts, kurz hinauf in den linken Stecker (der Punkt ist dann der Zeiger im Katalog); B aus dem rechten Stecker, rechte Schiene hinunter, Standlinie des Flachbildschirms
  // nach links in seinen Fuß; C aus dem linken Ende des Fußes nach links und die linke Schiene hinunter (hinaus, weiter zu Shops: der Verbinder beginnt an derselben Schiene); D Brücke zwischen den Steckern
  // (blendet ein, wenn sich die Röhre flach legt). Die Linie liegt nie über Gerät oder Text: die Standlinien liegen unter dem Text der Blöcke, die Schienen außerhalb der Textspalten.
  mig: {
    cfg: MIG, bau: "migration", mitlauf: true, einBild: true, bloecke: ".block.stufe",
    // vor dem Messen des Gangs: Block 1 und 3 bekommen unten Platz für die Luft zum Text und den Fuß der Standlinie (der Text von Block 1 steht unten bündig neben der Röhre); die Linie schneidet nie Text
    vorMessen(h) {
      const B = MIG.block, [b1, b2, b3] = h.bloecke;
      b1.el.style.paddingBottom = b2.el.style.paddingTop = b3.el.style.paddingBottom = "";
      if (klein.matches) return;
      b1.el.style.paddingBottom = (B.fuss.roehre + B.luft) + "px"; b3.el.style.paddingBottom = (B.fuss.flach + B.luft) + "px";
      // Abstand der Standlinien aus dem Text; reicht er nicht für den Flachbildschirm (Maßstab aus dem Abstand der Spalten, bei breiten Fenstern groß), rückt der Text von Block 2 nach unten
      const G = MIG.geraete.d, f0 = pos(b1.feld), f2 = pos(b3.feld), ppu = (f0.x + f0.w / 2 - f2.x - f2.w / 2) / (G.roehre.x - G.flach.x);
      const abstand = (pos(b3.el).y + b3.el.offsetHeight - B.fuss.flach) - (pos(b1.el).y + b1.el.offsetHeight - B.fuss.roehre), noetig = B.hoch * ppu + B.spiel;
      if (noetig > abstand) b2.el.style.paddingTop = Math.ceil(noetig - abstand) + "px";
    },
    // Bild (Stage) über die drei Blöcke, Standlinien und Zeit aus dem Scrollstand (Tabelle MIG.lauf)
    messen(h) {
      const k = klein.matches, B = h.bloecke, P = MIG.block, b1 = pos(B[0].el), b3 = pos(B[2].el);
      const f0 = pos(B[0].feld), f1 = pos((k ? B[1] : B[2]).feld), bot = b3.y + b3.h;
      const rowC = k ? f0.y + f0.h : b1.y + b1.h - P.fuss.roehre, rowF = k ? f1.y + f1.h : bot - P.fuss.flach;
      const xC = f0.x + f0.w / 2, xF = f1.x + f1.w / 2, W = V.W;
      h.stage = { x: 0, y: b1.y, W, H: bot - b1.y, rowC, rowF, ziel: { c: [xC, rowC - b1.y], f: [xF, rowF - b1.y] } };
      if (k) h.stage.ziel.ppu = (W - 28) / 3.4;
      const bei = (dev, fr) => (dev === "c" ? rowC : rowF) - fr * V.vh;
      const zt = steigend(MIG.lauf.map(([t, dev, fr]) => [bei(dev, fr), t]));
      h.M.zeit = zt; h.M.inv = zt.map(([y, t]) => [t, y]);
      for (const t of h.texteAlle) t.y0 = pos(t.el).y - (1 - t.an) * 24;
    },
    passen(h) { if (h.szene) h.szene.passen(h.stage.W, h.stage.H, h.stage.ziel); },
    zeit() { return null; },
    // Wege in Pixeln des Gangs (der Stage beginnt am oberen Rand von Block 1, der Gang etwas höher: Vorspann)
    weg(h, r) {
      const M = h.M, X = V.exitX, sL = V.sL;
      if (!h.szene) return { d: [`M${f(sL)},-6L${f(sL)},${f(M.bh + 2)}`, "M0,0", "M0,0", "M0,0"], knoten: [], exitX: sL };
      const oy = h.stage.y - pos(h.gang).y, P = h.szene.punkte(), Y = p => p[1] + oy;
      const fa = P.a.fuss, sa = P.a.stecker, fb = P.b.fuss, sb = P.b.stecker, yF = Y(P.mR), mx = P.mR[0], mL = P.mL;
      const a0 = [sL, -6], eA = [[sL, Y(fa)], [fa[0], Y(fa)], [fa[0], Y(sa)]];
      const b0 = [sb[0], Y(sb)], eB = [[sb[0], Y(fb)], [X, Y(fb)], [X, yF], [mx, yF]];
      const c0 = [mL[0], Y(mL)], eC = [[sL, Y(mL)], [sL, M.bh + 2]];
      h.ecken = { A: eA, B: eB, C: eC };
      const d = [`M${f(a0[0])},${f(a0[1])}` + ecken(a0, eA, r), `M${f(b0[0])},${f(b0[1])}` + ecken(b0, eB, r), `M${f(c0[0])},${f(c0[1])}` + ecken(c0, eC, r), `M${f(sa[0])},${f(Y(sa))}L${f(sb[0])},${f(Y(sb))}`];
      return { d, knoten: [[fa[0], Y(sa)], [mx, yF], [sb[0], Y(sb)], [mL[0], Y(mL)]], exitX: sL };       // Knoten: linker Stecker (A endet), Fuß rechts (B endet), rechter Stecker (B beginnt), Fuß links (C beginnt)
    },
    // Scrollmarken [Scrollstand, Länge]: A läuft die Schiene hinunter und wird bei MIG.linie.a.von zur Standlinie, im Stecker bei szT 20; B beginnt, wenn der Zeiger den Katalog verlassen hat (szT 32,6), bei schiene an der rechten
    // Schiene, bei unten an ihrem Fuß, bei ende im Fuß des Flachbildschirms; C beginnt nach dem Bedienen (szT 67,2), erreicht bei ende die Schiene und läuft dann mit der Seite hinunter; D blendet in der Zeit bruecke ein
    strecken(h, s0) {
      const M = h.M, S = h.stage, P = h.pfade, k = h.kugel, ende = M.gBot - LINIE.hoehe * V.vh, L = h.weg.len, Li = MIG.linie;
      const bei = ([dev, fr]) => (dev === "c" ? S.rowC : S.rowF) - fr * V.vh, sv = t => zeitVon(t, M.inv);
      if (!h.szene) return [{ el: P[0], len: L[0], kn: steigend([[s0, 0], [ende, L[0]]]), kugel: k }];
      const E = h.ecken, TA = abtaster(P[0]), TB = abtaster(P[1]), TC = abtaster(P[2]);
      const kA = steigend([[s0, 0], [bei(Li.a.von), TA.laengeBei(E.A[0])], [Math.max(sv(20), bei(Li.a.von) + 1), L[0]]]);
      const kB = steigend([[bei(Li.b.start), 0], [bei(Li.b.schiene), TB.laengeBei(E.B[1])], [bei(Li.b.unten), TB.laengeBei(E.B[2])], [bei(Li.b.ende), L[1]]]);
      const c1 = bei(Li.c.ende), kC = steigend([[sv(67.2), 0], [c1, TC.laengeBei(E.C[0])], [Math.max(ende, c1 + 1), L[2]]]);
      return [
        { el: P[0], len: L[0], kn: kA, kugel: k, innen: true },
        { el: P[1], len: L[1], kn: kB, kugel: k, innen: true },
        { el: P[3], len: L[3], kn: steigend([[sv(MIG.bruecke[0]), 0], [sv(MIG.bruecke[1]), 1]]), blende: true },
        { el: P[2], len: L[2], kn: kC, kugel: k }
      ];
    },
    knoten(h) {
      if (!h.szene) return;
      const K = h.weg.knoten, A = h.str[0], B = h.str[1], C = h.str[3];
      K[0].classList.toggle("an", A.l >= A.len - .5); K[1].classList.toggle("an", B.l >= B.len - .5); K[2].classList.toggle("an", B.l > .5); K[3].classList.toggle("an", C.l > .5);
    }
  },
  // Haus 3: Shops. Erster Halt vorspann (Überschrift und Einleitung, wie nw wand; kein Vorlauf, der Verbinder quert im oberen Abstand des Abschnitts): die Kamera steht am Laptop, er baut
  // sich daneben auf, A läuft in ihn hinein. Dann fährt die Kamera von Halt zu Halt (laptop, palette, Hallen, Terrasse; je in eigenem Schritt, der Punkt fährt ihr voraus), der Text steht rechts und nur, solange die Kamera steht. Die Linie in der Bühne
  // wird darum je Bild neu projiziert (vorher): A Schiene und Lauflinie bis in den Laptop, B aus dem Laptop bis ins Tor der mittleren Halle, C daneben heraus zur Terrasse und rechts hinaus.
  // Fortschritt: A in px (während A läuft, steht die Kamera), B und C als Bogenlänge im Raum (die Kamera steht auch dort, wenn der Punkt fährt; die Länge im Bild folgt der Kamera); C hinter dem Ende des Weges (Ausgang) wieder in px.
  shop: {
    cfg: SHOP, bau: "shops",
    region(h) {
      const M = h.M, B = SHOP.buehne, tl = Math.min(...h.texte.map(t => t.offsetLeft || M.BW));
      return { x0: V.rand + B.links, x1: tl - B.luft, y0: M.bh * B.oben, y1: M.bh * (1 - B.unten) };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js SHOP_PLAN, lage.js SHOP.weg)
    zeit(h) { return zeitT(h); },
    weg(h, r) {
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`, "M0,0", "M0,0"], knoten: [], exitX: V.sL };
      h.wegS = h.szene.weg(V.sL, V.exitX, 22);
      const g = h.szene.linie(zeitVon(yS, h.M.zeit));
      return { d: [g.A, g.B, g.C], knoten: g.knoten, exitX: V.exitX };
    },
    // Geometrie der Linie für die Kamera zur Zeit t in die Pfade schreiben; Ergebnis: aktuelle Längen
    geo(h, t) {
      const g = h.szene.linie(t), P = h.pfade;
      P[0].setAttribute("d", g.A); P[1].setAttribute("d", g.B); P[2].setAttribute("d", g.C);
      h.geo = { g, len: [P[0].getTotalLength(), P[1].getTotalLength(), P[2].getTotalLength()], t };
      return h.geo;
    },
    strecken(h, s0) {
      const M = h.M, P = h.pfade, k = h.kugel, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: P[0], len: h.weg.len[0], kn: steigend([[s0, 0], [ende, h.weg.len[0]]]), kugel: k }];
      const sv = t => zeitVon(t, M.inv), mk = h.wegS.marken;
      const lA = this.geo(h, S(h, "vorspann").t1).len[0];                                  // Kamera am Halt laptop (steht, solange A läuft)
      const L = this.geo(h, zeitVon(yS, M.zeit)).len;                               // Pfade und Längen für den jetzigen Scrollstand
      const iB = SHOP_PUNKT.findIndex(q => q[1] === "laptop_aus"), jB = SHOP_PUNKT.findIndex(q => q[1] === "halle"), jC = SHOP_PUNKT.findIndex(q => q[1] === "halle_aus");
      // C: Bogenlänge ab halle_aus mit dem Punkt (ablauf.js SHOP_PUNKT, Schritte heraus, an-haus, ausgang), danach bis ans Ende des Weges (mk.ende) und in den Ausgang (mk.ende + 1)
      const kC = SHOP_PUNKT.slice(jC).map(([t, n]) => [sv(t), mk[n]]);
      // Ende des Schritts ausgang: an der Ecke des Ausgangs (Anteil des Ausgangs in der Ebene des Bildes; Kamera am Halt Terrasse, sie steht im Schritt)
      const Ga = this.geo(h, S(h, "ausgang").t0), eck = eckLaenge(P[2], Ga.len[2], Ga.g.lenC0), qa = kC[kC.length - 1];
      if (Ga.len[2] > Ga.g.lenC0 + 1) qa[1] = mk.ende + kl((eck - Ga.g.lenC0) / (Ga.len[2] - Ga.g.lenC0));
      kC.push([ende, mk.ende + 1]);
      return [
        { el: P[0], dyn: 0, len: L[0], kn: marken(h, s0, lA, [["vorspann", lA]]), kugel: k, innen: true },
        { el: P[1], dyn: 1, len: L[1], kn: steigend(SHOP_PUNKT.slice(iB, jB + 1).map(([t, n]) => [sv(t), mk[n]])), kugel: k, innen: true },
        { el: P[2], dyn: 2, len: L[2], kn: steigend(kC), kugel: k }
      ];
    },
    // je Bild: Kamera folgt dem Scrollstand, die Linie wird neu projiziert (nur, wenn die Bühne nahe ist)
    vorher(h) {
      if (!h.szene || !h.M || !h.str.length) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const t = zeitVon(y, h.M.zeit); if (h.geo && h.geo.t === t) return;
      const G = this.geo(h, t);
      h.str.forEach((s, i) => { s.len = G.len[i]; s.ist = -2; });
      // Knoten links der Schiene (Kamera weiter rechts) ausblenden
      G.g.knoten.forEach((p, j) => { const c = h.weg.knoten[j]; if (c) { c.setAttribute("cx", f(p[0])); c.setAttribute("cy", f(p[1])); c.style.display = p[0] < G.g.links ? "none" : ""; } });
    },
    // gezeichnete Länge einer Strecke aus ihrem Fortschritt v (A: px; B, C: Bogenlänge im Raum; C hinter dem Ende des Weges: Anteil des Ausgangs in der Ebene des Bildes)
    laenge(h, s, v) {
      const g = h.geo.g, mk = h.wegS.marken;
      if (s.dyn === 1) return g.lenB(v);
      if (s.dyn === 2) return v <= mk.ende ? g.lenC(v) : g.lenC0 + (v - mk.ende) * (s.len - g.lenC0);
      return Math.min(v, s.len);
    },
    knoten(h) { if (!h.szene) return; h.weg.knoten.forEach((c, j) => c.classList.toggle("an", h.str[j].l >= h.str[j].len - .5)); }
  },
  // Haus 4: Schnittstellen. Die Modelle stehen als Fries über den Texten (Texte darunter links). Erster Halt vorspann (Überschrift und Zeile unter dem Fries, kein Vorlauf, wie shop):
  // das erste Brett baut sich darüber auf, A läuft in den Fuß des Website-Bildschirms. Feste Kamera; im Schritt pan (zwischen erp und wbg) gleitet das Bild als Ganzes von Lage 1 (erstes Brett,
  // hoch im Bild) zu Lage 2 (zweites Brett, eigener Maßstab): Bildausschnitt der Kamera (buehne3d.js lage) und die Ebene der Bühnenlinie (Pfade, Knoten, Schilder; hier per transform)
  // rücken gleich, die Pfade selbst bleiben fest. Strich, Punkt und Knoten werden gegen den Maßstab gerechnet (--sk), damit sie so stark bleiben wie die Linie der Seite.
  // A Schiene von oben links in den Fuß des Website-Bildschirms, B vorn hinaus auf die Bodenlinie, Halt vor der Warenwirtschaft, dann zum Fuß des Portals (rechts außerhalb des Bildes; erst danach schiebt sich das Bild dorthin), C vor die Login-Tafel und rechts hinaus.
  sst: {
    cfg: SST, bau: "schnittstellen",
    region(h) {
      const M = h.M, B = SST.buehne, y1 = Math.round(M.bh * (1 - B.unten));
      h.texte.forEach(t => { t.style.top = y1 + B.luft + "px"; });                  // Texte unter der Bodenlinie
      return { x0: V.rand + B.links, x1: M.BW - B.rechts, y0: M.bh * B.oben, y1, aus: V.exitX - LINIE.radius - LINIE.frei - 40 };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js SST_PLAN, lage.js SST.weg)
    zeit(h) { return zeitT(h); },
    weg(h, r) {
      const g = h.svg.querySelector(".b-schilder"); if (g) g.textContent = "";
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`, "M0,0", "M0,0"], knoten: [], exitX: V.sL };
      const w = h.wegS = h.szene.weg(V.sL, V.exitX, 22);
      // Namen der Geräte als Schilder über den Geräten (erscheinen mit der Front des Geräts)
      h.schilder = w.schilder.map(q => {
        const t = d.createElementNS(NS, "text"); t.setAttribute("x", f(q.x)); t.setAttribute("y", f(q.y - SST.buehne.schild)); t.textContent = q.text.toLocaleUpperCase("de-DE");
        g.appendChild(t); return { el: t, on: q.on, an: null };
      });
      h.pan = null;
      // Texte luft px unter der Bodenlinie ihrer Lage (Halte vor wbg: Lage 1, das erste Brett steht höher)
      const [L1] = h.szene.lagen, iW = h.cfg.halte.findIndex(q => q.name === "wbg"), y1 = h.M.region.y1;
      h.texte.forEach((t, i) => { t.style.top = Math.round(y1 + (i < iW ? L1.y : 0) + SST.buehne.luft) + "px"; });
      return { d: [w.A, w.B, w.C], knoten: w.knoten, exitX: w.exitX };
    },
    strecken(h, s0) {
      const M = h.M, P = h.pfade, k = h.kugel, L = h.weg.len, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: P[0], len: L[0], kn: steigend([[s0, 0], [ende, L[0]]]), kugel: k }];
      const w = h.wegS, a = S(h, "an-erp"), b = S(h, "an-wbg"), c = S(h, "an-login");
      return [
        { el: P[0], len: L[0], kn: marken(h, s0, L[0], [["vorspann", L[0]]]), kugel: k, innen: true },      // A endet im Schritt vorspann (der Punkt ist im Fuß)
        // B: vor die Warenwirtschaft, dort warten (erp), dann bis in den Fuß des Portals (rechts außerhalb des Bildes; danach schiebt sich das Bild dorthin)
        { el: P[1], len: L[1], kn: steigend([[a.a, 0], [a.e, w.lErp], [b.a, w.lErp], [b.e, L[1]]]), kugel: k, innen: true },
        { el: P[2], len: L[2], kn: steigend([[c.a, 0], [c.e, w.lLogin], [S(h, "ausgang").a, w.lLogin], [S(h, "ausgang").e, eckLaenge(P[2], L[2], w.lLogin)], [ende, L[2]]]), kugel: k }
      ];
    },
    // Knoten: Fuß des Website-Bildschirms, Halt vor der Warenwirtschaft, Fuß des Portals, Halt vor der Login-Tafel
    knoten(h) {
      if (!h.szene) return;
      const [A, B, C] = h.str, K = h.weg.knoten, w = h.wegS;
      [A.l >= A.len - .5, B.l >= w.lErp - 1, B.l >= B.len - .5, C.l >= w.lLogin - 1].forEach((an, j) => K[j] && K[j].classList.toggle("an", an));
    },
    // je Bild: Ebene der Linie mit dem Bild verschieben, Schilder mit den Geräten zeigen (nur, wenn die Bühne nahe ist)
    vorher(h) {
      if (!h.szene || !h.M) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const t = zeitVon(y, h.M.zeit), g = h.szene.lage(t), b = h.szene.bAt(t), sk = g.k.toFixed(4), p = f(g.x) + "," + f(g.y) + "," + sk;
      if (p !== h.pan) {
        h.pan = p; const st = h.svg.style;
        st.transformOrigin = "0 0"; st.transform = `translate(${f(g.x)}px,${f(g.y)}px) scale(${sk})`; st.setProperty("--sk", sk);
        h.kugel.setAttribute("r", f(7 / g.k)); h.weg.knoten.forEach(c => c.setAttribute("r", f(5 / g.k)));
      }
      for (const q of h.schilder || []) { const an = b >= q.on; if (an !== q.an) { q.an = an; q.el.classList.toggle("an", an); } }
    }
  },
  // Haus 4b: Gestaltung. Feste Kamera, keine Fahrt: links die Staffelei mit den vier Tafeln, dahinter die Wand mit Fenster und Baum, rechts die Texte (wie Shops). Eine Strecke: Schiene von oben, Bodenlinie vor den Füßen,
  // links neben der Ablage hinauf, auf der Ablage unter den Tafeln von Halt zu Halt (staffelei, novum, audi, plakat; der Punkt kommt an, dann klappt die Tafel), rechts hinunter, am Boden hinaus.
  // Erster Halt vorspann (Überschrift und Zeile, wie shop; kein Vorlauf, der Verbinder quert im oberen Abstand des Abschnitts): die Staffelei baut sich daneben auf, der Punkt läuft bis auf
  // den ersten Halt der Ablage; staffelei teilt sich diesen Halt (Halt der Ablage j = i − 1, vorspann 0).
  ges: {
    cfg: GES, bau: "gestaltung",
    region(h) {
      const M = h.M, B = GES.buehne, tl = Math.min(...h.texte.map(t => t.offsetLeft || M.BW));
      return { x0: V.rand + B.links, x1: tl - B.luft, y0: M.bh * B.oben, y1: M.bh * (1 - B.unten) };
    },
    // Scrollstand → b aus den Schritten (ablauf.js GES_PLAN, lage.js GES.weg): b läuft nur in den Animationen, in den Fahrten steht das Bild
    zeit(h) { return stuetz(h.M, q => q.b); },
    weg(h, r) {
      const M = h.M, X = V.exitX;
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`], knoten: [], exitX: V.sL };
      const P = h.szene.punkte(), yB = P.boden, yA = P.yAb, a = [V.sL, -6];
      const vorn = [[V.sL, yB], [P.xL, yB], [P.xL, yA]];
      const dd = `M${f(a[0])},${f(a[1])}` + ecken(a, [...vorn, [P.xR, yA], [P.xR, yB], [X, yB], [X, M.bh + 30]], r);
      // Länge bis zu jedem Halt: Teilweg bis dorthin messen (der Halt liegt auf dem geraden Stück der Ablage)
      const p = h.pfade[0];
      h.halte = P.docks.map(x => { p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, [...vorn, [x, yA]], r)); return { x, y: yA, l: p.getTotalLength() }; });
      return { d: [dd], knoten: h.halte.map(q => [q.x, q.y]), exitX: X };
    },
    // Fahrten des Punktes: lauf auf die Ablage unter die erste Tafel, an-novum, an-audi, an-plakat zur nächsten Tafel (in den Animationen steht er unter ihr), ausgang rechts hinunter und hinaus
    strecken(h, s0) {
      const M = h.M, l0 = h.weg.len[0];
      if (!h.szene) return [{ el: h.pfade[0], len: l0, kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, l0]]), kugel: h.kugel }];
      const Lg = h.halte.map(q => q.l);                                                   // Länge bis zu den vier Halten auf der Ablage
      const fo = [["lauf", Lg[0]], ["an-novum", Lg[1]], ["an-audi", Lg[2]], ["an-plakat", Lg[3]]];
      return [{ el: h.pfade[0], len: l0, kn: marken(h, s0, Lg[0], fo, ["ausgang", M.gBot - LINIE.hoehe * V.vh, l0, eckLaenge(h.pfade[0], l0, Lg[3])]), kugel: h.kugel }];
    },
    knoten(h) { if (!h.szene) return; const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i] && h.weg.knoten[i].classList.toggle("an", s.l >= q.l - 1)); }
  },
  // Haus 5: Betreuung. Der Text steht links, die Kamera fährt von Motiv zu Motiv (Bildschirm, Uhr, Kalender, Schildchen; Muster shop), jedes Motiv füllt den Ausschnitt rechts der Textspalte. Die Linie wird je Bild neu projiziert (vorher): A Schiene und Bodenlinie in den Fuß des Bildschirms, B in den Fuß der Uhr, C in den Fuß
  // des Kalenders, D vor die Schildchen, E rechts hinaus. A und E in px (die Kamera steht, solange sie laufen), B bis D als Bogenlänge im Raum (sie laufen während der Fahrten).
  // Die Namen der Belege stehen als HTML (.belege li im Text beleg) rechts neben den Schildchen, Lage aus der Kamera des Halts beleg, Zeit aus b.
  // Erster Halt vorspann (Überschrift und Zeile, wie shop; kein Vorlauf, der Verbinder quert im oberen Abstand des Abschnitts): die Kamera steht am Bildschirm, er baut sich daneben auf,
  // A läuft in seinen Fuß (A endet im Schritt vorspann).
  // Links der Schiene zeichnet die Bühne nichts (buehne3d.js linie: die Bodenlinie beginnt an der Ecke der Schiene, Knoten dort sind aus).
  bet: {
    cfg: BET, bau: "betreuung",
    region(h) {
      const M = h.M, B = BET.buehne, y1 = Math.round(M.bh * (1 - B.unten));
      const rechts = Math.max(...h.texte.map(t => t.offsetLeft + t.offsetWidth));
      return { x0: rechts + B.spalte, x1: M.BW - B.rechts, y0: M.bh * B.oben, y1 };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js BET_PLAN, lage.js BET.weg)
    zeit(h) { return zeitT(h); },
    weg(h, r) {
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`], knoten: [], exitX: V.sL };
      h.wegS = h.szene.weg(V.sL, V.exitX, 22);
      this.belege(h);
      const g = h.szene.linie(zeitVon(yS, h.M.zeit));
      // Ausgang: wie ihn die Kamera am letzten Halt zeigt (dort läuft E hinaus)
      return { d: [g.A, g.B, g.C, g.D, g.E], knoten: g.knoten, exitX: h.szene.linie(S(h, "ausgang").t0).exitX };
    },
    // Namen der Belege über die Schildchen legen (Bühnenpixel → Lage im Text beleg; Tafel und Bühne teilen dieselbe Rasterzelle)
    belege(h) {
      const tb = h.texte[h.cfg.halte.findIndex(q => q.name === "beleg")], li = [...tb.querySelectorAll(".belege li")], P = h.szene.belege();
      h.belegeLi = li.map((el, i) => {
        const q = P[i]; if (!q) return null;
        el.style.left = f(q.x - tb.offsetLeft) + "px"; el.style.top = f(q.y - tb.offsetTop) + "px";
        return { el, on: q.on, an: null };
      }).filter(Boolean);
    },
    // Geometrie der Linie für die Kamera zur Zeit t in die Pfade schreiben; Ergebnis: aktuelle Längen
    geo(h, t) {
      const g = h.szene.linie(t), P = h.pfade, D = [g.A, g.B, g.C, g.D, g.E];
      P.forEach((p, i) => p.setAttribute("d", D[i]));
      h.geo = { g, len: P.map(p => p.getTotalLength()), t };
      return h.geo;
    },
    strecken(h, s0) {
      const M = h.M, P = h.pfade, k = h.kugel, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: P[0], len: h.weg.len[0], kn: steigend([[s0, 0], [ende, h.weg.len[0]]]), kugel: k }];
      const sv = t => zeitVon(t, M.inv), mk = h.wegS.marken;
      // Marken des Punktes von a bis b (ablauf.js BET_PUNKT) als Scrollmarken [scrollY, Bogenlänge]
      const folge = (a, b) => { const i = BET_PUNKT.findIndex(q => q[1] === a), j = BET_PUNKT.findIndex(q => q[1] === b); return steigend(BET_PUNKT.slice(i, j + 1).map(([t, n]) => [sv(t), mk[n]])); };
      const lA = this.geo(h, S(h, "vorspann").t1).len[0];                                 // Kamera am Halt titel (steht, solange A läuft)
      const lE = this.geo(h, S(h, "ausgang").t0).len[4], eE = eckLaenge(P[4], lE);         // Kamera am Halt beleg (steht, solange E läuft); Ecke des Ausgangs
      const L = this.geo(h, zeitVon(yS, M.zeit)).len;                                // Pfade und Längen für den jetzigen Scrollstand
      return [
        { el: P[0], dyn: 0, len: L[0], kn: marken(h, s0, lA, [["vorspann", lA]]), kugel: k, innen: true },
        { el: P[1], dyn: 1, bogen: true, len: L[1], kn: folge("monitor_aus", "uhr_in"), kugel: k, innen: true },
        { el: P[2], dyn: 2, bogen: true, len: L[2], kn: folge("uhr_aus", "kal_in"), kugel: k, innen: true },
        { el: P[3], dyn: 3, bogen: true, len: L[3], kn: folge("kal_aus", "beleg"), kugel: k },
        { el: P[4], dyn: 4, len: L[4], kn: steigend([[S(h, "ausgang").a, 0], [S(h, "ausgang").e, eE], [ende, lE]]), kugel: k }
      ];
    },
    // je Bild: Kamera folgt dem Scrollstand, die Linie wird neu projiziert, die Namen der Belege erscheinen mit ihren Fotos (nur, wenn die Bühne nahe ist)
    vorher(h) {
      if (!h.szene || !h.M || !h.str.length) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const t = zeitVon(y, h.M.zeit), b = h.szene.bAt(t);
      for (const q of h.belegeLi || []) { const an = b >= q.on; if (an !== q.an) { q.an = an; q.el.classList.toggle("an", an); } }
      if (h.geo && h.geo.t === t) return;
      const G = this.geo(h, t);
      h.str.forEach((s, i) => { s.len = G.len[i]; s.ist = -2; });
      G.g.knoten.forEach((p, j) => { const c = h.weg.knoten[j]; if (c) { c.setAttribute("cx", f(p[0])); c.setAttribute("cy", f(p[1])); c.style.display = p[0] < V.sL + LINIE.radius ? "none" : ""; } });
    },
    // gezeichnete Länge einer Strecke aus ihrem Fortschritt v (A, E: px; B, C, D: Bogenlänge im Raum)
    laenge(h, s, v) { return s.bogen ? h.geo.g.len[s.dyn](v) : Math.min(v, s.len); },
    knoten(h) { if (!h.szene) return; h.weg.knoten.forEach((c, j) => c.classList.toggle("an", h.str[j].l >= h.str[j].len - .5)); }
  },
  // Haus 7: Werdegang. Feste Kamera, keine Fahrt: die Treppe steigt von links unten nach rechts oben, der Text steht links oben in der freien Ecke darüber. Erster Halt vorspann (Überschrift
  // und Zeile, wie shop; kein Vorlauf): die Treppe baut sich daneben auf, der Punkt läuft die Schiene hinunter und am Boden bis an den Fuß der Setzstufe 1. Eine Strecke: Schiene von oben,
  // am Boden zur Setzstufe 1, dann als Treppenfigur (Setzstufe hinauf, auf der Trittstufe knapp hinter der Vorderkante nach rechts) von Halt zu Halt (vor dem Zeichen der Stufe),
  // über die oberste Trittfläche hinaus, rechts hinunter. Ecken an den Stufen klein (WER.linie.klein), an Schiene und Ausgang LINIE.radius.
  wer: {
    cfg: WER, bau: "werdegang",
    region(h) {
      const M = h.M, B = WER.buehne;
      h.texte.forEach(t => { t.style.top = ""; });
      return { x0: V.rand + B.links, x1: V.exitX - LINIE.radius - LINIE.frei - B.rechts, y0: M.bh * B.oben, y1: M.bh * (1 - B.unten) };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js WER_PLAN, lage.js WER.weg): Aufbau −10 … 0, Halt i von 10 · i bis 10 · i + 10 (Halt 0 vorspann), die Zeichen stehen im Fenster WER.phase[…].ev auf
    zeit(h) { return zeitT(h); },
    // Texte über den Zeichen halten: reicht ein Text bis an ein Zeichen unter ihm, rücken die Texte hinauf (wie nw)
    luft(h, P) {
      const M = h.M, frei = 26;
      let zuviel = 0;
      for (const t of h.texte) {
        const x0 = t.offsetLeft, x1 = x0 + t.offsetWidth, y1 = t.offsetTop + t.offsetHeight;
        for (const z of P.zeichen) if (z.x1 > x0 && z.x0 < x1) zuviel = Math.max(zuviel, y1 + frei - z.y0);
      }
      if (zuviel > 0) h.texte.forEach(t => { t.style.top = Math.max(M.bh * .03, t.offsetTop - zuviel) + "px"; });
    },
    weg(h, r) {
      const M = h.M, X = V.exitX;
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`], knoten: [], exitX: V.sL };
      const P = h.szene.punkte(), a = [V.sL, -6], k = WER.linie.klein;
      this.luft(h, P);
      // Ecken der Treppenfigur: an der Schiene, am Fuß der Setzstufe 1, dann je Stufe oben an der Setzstufe und am Fuß der nächsten
      const E = [[V.sL, P.boden]], R = [r];
      P.xs.forEach((x, i) => { E.push([x, i ? P.ys[i - 1] : P.boden], [x, P.ys[i]]); R.push(k, k); });
      const dd = `M${f(a[0])},${f(a[1])}` + ecken(a, [...E, [X, P.ys[P.ys.length - 1]], [X, M.bh + 30]], [...R, r, 0]);
      // Länge bis zu jedem Halt: Teilweg bis vor das Zeichen der Stufe i (auf dem geraden Stück der Trittstufe); Halt vorspann: bis vor die Ecke am Fuß der Setzstufe 1
      const p = h.pfade[0];
      p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, E.slice(0, 2), [r, 0])); h.lFuss = p.getTotalLength() - k - 1;
      h.halte = P.docks.map((x, i) => {
        const e = [...E.slice(0, 3 + 2 * i), [x, P.ys[i]]];
        p.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, e, [...R.slice(0, 3 + 2 * i), 0]));
        return { x, y: P.ys[i], l: p.getTotalLength() };
      });
      return { d: [dd], knoten: h.halte.map(q => [q.x, q.y]), exitX: X };
    },
    // Fahrten des Punktes: lauf bis an den Fuß der Setzstufe 1, hoch<k>: der Punkt klettert die Setzstufe hinauf und kommt vor dem Zeichen an (in der Animation stufe<k> steht er dort),
    // ausgang über die oberste Trittfläche hinaus
    strecken(h, s0) {
      const M = h.M, l0 = h.weg.len[0];
      if (!h.szene) return [{ el: h.pfade[0], len: l0, kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, l0]]), kugel: h.kugel }];
      const fo = [["lauf", h.lFuss], ...h.halte.map((q, i) => ["hoch" + (i + 1), q.l])];
      return [{ el: h.pfade[0], len: l0, kn: marken(h, s0, h.lFuss, fo, ["ausgang", M.gBot - LINIE.hoehe * V.vh, l0, eckLaenge(h.pfade[0], l0, h.halte[h.halte.length - 1].l)]), kugel: h.kugel }];
    },
    // Knoten vor den Zeichen; ein Knoten erscheint erst, wenn seine Stufe steht (sonst hinge er beim Aufbau in der Luft)
    knoten(h) {
      if (!h.szene) return;
      const s = h.str[0], b = zeitVon(zeitVon(yS, h.M.zeit), WER_B);
      h.halte.forEach((q, i) => { const c = h.weg.knoten[i]; if (!c) return; c.classList.toggle("an", s.l >= q.l - 1); c.style.display = b >= WER_BZ.B0 + (i + 1) * WER_BZ.S - .01 ? "" : "none"; });
    }
  },
  // Haus 8: Zusammenarbeit. Text rechts in einer Spalte, links daneben groß je Motiv: erst die Prüfstrecke (Halt band), dann zieht das Bild zum Teamtisch (Halte agentur, unternehmen, team;
  // feste Kamera, je Motiv ein eigener Bildausschnitt aus Maßstab s und Verschiebung P, buehne3d.js zusammenarbeit). Eine Strecke im Grundbild F: Schiene von oben, Bodenlinie vor dem Band (Halt
  // links vor dem Tor), weiter zum linken Tischbein, hinauf auf die Vorderkante der Platte, dort von Platz zu Platz, am rechten Tischbein hinunter, am Boden rechts hinaus und hinunter.
  // vorher(h) legt dieselbe Abbildung (Bühnenpixel = s · F − P) auf .b-faden; Schiene und Ausgang sind so gerechnet, dass sie am Band bzw. am Tisch genau auf V.sL bzw. V.exitX stehen.
  // Erster Halt vorspann (Überschrift und Zeile links oben über dem Band; kein Vorlauf): Band und Tisch bauen sich darunter auf, der Blick dreht sich ein, der Punkt läuft bis vor das Tor.
  zus: {
    cfg: ZUS, bau: "zusammenarbeit",
    // Ausschnitt links der Textspalte (ohne den Vorspann, er steht links oben), oben unter dem Vorspann
    region(h) {
      const M = h.M, B = ZUS.buehne, tl = Math.min(...h.texte.filter(t => !t.classList.contains("auftakt")).map(t => t.offsetLeft || M.BW));
      return { x0: V.rand + B.links, x1: tl - B.luft, y0: Math.max(M.bh * B.oben, vorspannUnten(h) + B.luftV), y1: M.bh * (1 - B.unten) };
    },
    // Scrollstand → szT aus den Schritten (ablauf.js ZUS_PLAN, lage.js ZUS.weg)
    zeit(h) { return zeitT(h); },
    weg(h, r) {
      const M = h.M;
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`], knoten: [], exitX: V.sL };
      // Bühnenpixel → Grundbild F für den Ausschnitt am Band (V0) bzw. am Tisch (V1)
      const P = h.szene.punkte(), V0 = h.szene.V0, V1 = h.szene.V1, inv = (A, x, y) => [(x + A.P[0]) / A.s, (y + A.P[1]) / A.s];
      const a = inv(V0, V.sL, -6), yF = P.boden, k = ZUS.linie.klein / V1.s, [X, yE] = inv(V1, V.exitX, M.bh + 30);
      const E = [[a[0], yF], [P.xL, yF], [P.xL, P.yT], [P.xR, P.yT], [P.xR, yF], [X, yF], [X, yE]], R = [r / V0.s, k, k, k, k, r / V1.s, 0];
      const zug = e => `M${f(a[0])},${f(a[1])}` + ecken(a, e, R);
      // Länge bis zu jedem Halt: Teilweg bis dorthin messen (Halt band auf der Bodenlinie, die Plätze auf der Platte)
      const p = h.pfade[0], bis = e => { p.setAttribute("d", zug(e)); return p.getTotalLength(); };
      h.halte = [{ x: P.band, y: yF, l: bis([[a[0], yF], [P.band, yF]]) },
        ...P.docks.map(x => ({ x, y: P.yT, l: bis([[a[0], yF], [P.xL, yF], [P.xL, P.yT], [x, P.yT]]) }))];
      h.pan = null;
      return { d: [zug(E)], knoten: h.halte.map(q => [q.x, q.y]), exitX: V.exitX };
    },
    // Fahrten des Punktes: vorspann vor das Tor, an-agentur zum ersten Platz (rechts außerhalb des Bildes, danach zieht das Bild zum Tisch), an-unternehmen und an-team zu den Plätzen, ausgang rechts hinunter und hinaus; sonst steht er
    strecken(h, s0) {
      const M = h.M, l0 = h.weg.len[0], k = h.kugel, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: h.pfade[0], len: l0, kn: steigend([[s0, 0], [ende, l0]]), kugel: k }];
      const Lg = h.halte.map(q => q.l);                                                   // Länge bis vor das Tor (0) und zu den drei Plätzen (1 … 3)
      const fo = [["vorspann", Lg[0]], ["an-agentur", Lg[1]], ["an-unternehmen", Lg[2]], ["an-team", Lg[3]]];
      return [{ el: h.pfade[0], len: l0, kn: marken(h, s0, Lg[0], fo, ["ausgang", ende, l0, eckLaenge(h.pfade[0], l0, Lg[3])]), kugel: k }];
    },
    knoten(h) { if (!h.szene) return; const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i] && h.weg.knoten[i].classList.toggle("an", s.l >= q.l - 1)); },
    // je Bild: dieselbe Abbildung wie der Bildausschnitt der Kamera auf die Ebene der Linie (nur, wenn die Bühne nahe ist); Punkt, Knoten und Strich behalten ihre Größe (--s, stil.css)
    vorher(h) {
      if (!h.szene || !h.M) return;
      const y = yS; if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const A = h.szene.ansicht(zeitVon(y, h.M.zeit)), s = Math.round(A.s * 1e4) / 1e4, tr = `translate(${f(-A.P[0])}px,${f(-A.P[1])}px) scale(${s})`;
      if (tr === h.pan) return;
      h.pan = tr; h.svg.style.transform = tr; h.svg.style.setProperty("--s", s);
      h.kugel.setAttribute("r", f(7 / s)); for (const c of h.knotenG.children) c.setAttribute("r", f(5 / s));
    }
  },
  // Haus 9: Kontakt (letzte Szene). Feste Kamera, die Tafel mit der Klappkarte über die ganze Breite. Überschrift und Satz (Text karte) und Kontaktwege (Text wege) liegen als HTML auf den
  // beiden Hälften der Karte (Lage aus der Projektion der Kartenecken, Schriftgröße über --s = Bildpunkte je Entwurfs-px). A: Schiene von oben, am Boden zum linken Pfosten, davor hinauf und
  // auf der Höhe des Schlusspunkts in den linken Kartenrand (dort steckt der Punkt: er ist dann der rote Schlusspunkt hinter „geht“, .schlusspunkt). B: oben über dem Schlusspunkt aus der Karte,
  // im Rand der Tafel nach rechts, vor dem rechten Pfosten hinunter, am Boden rechts hinaus und hinunter; danach schließt der Verbinder den Kreis am Namen (verbinder, .schluss .ziel).
  // Erster Halt vorspann (Überschrift und Zeile links oben, die Tafel darunter; kein Vorlauf): die Tafel baut sich auf, A läuft bis an den Fuß des linken Pfostens und steigt hinauf (Schritt lauf).
  kon: {
    cfg: KON, bau: "kontakt",
    region(h) {
      const M = h.M, B = KON.buehne;
      return { x0: V.sL + LINIE.radius + B.innen, x1: V.exitX - LINIE.radius - B.innen, y0: Math.max(M.bh * B.oben, vorspannUnten(h) + B.luftV), y1: M.bh * (1 - B.unten) };
    },
    // Scrollstand → b aus den Schritten (ablauf.js KON_PLAN, lage.js KON.weg): Aufbau (die Tafel steht auf, das Blatt klappt zu), im Schritt auf klappt die Karte auf
    zeit(h) { return stuetz(h.M, q => q.b); },
    // Texte auf die Karte legen (Bühne und Tafel teilen dieselbe Rasterzelle: Bühnenpixel = Lage in der Tafel); Ergebnis: Mitte des Schlusspunkts
    karte(h, K) {
      const s = (K.x1 - K.x0) / KON.mass.W, I = KON.innen, tk = textVon(h, "karte"), tw = textVon(h, "wege"), px = v => f(v) + "px";
      tk.parentNode.style.setProperty("--s", Math.round(s * 1000) / 1000);
      Object.assign(tk.style, { left: px(K.x0 + I.x * s), top: px(K.y0 + I.y * s), width: px(K.xF - K.x0 - 2 * I.x * s) });
      Object.assign(tw.style, { left: px(K.xF + I.x * s), top: px(K.y0 + I.y * s), width: px(K.x1 - K.xF - 2 * I.x * s) });
      let x = 0, y = 0; const sp = h.punktK; for (let e = sp; e && e !== tk.parentNode; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      return [x + sp.offsetWidth / 2, y + sp.offsetHeight / 2];
    },
    weg(h, r) {
      const M = h.M;
      h.punktK = h.punktK || $(".schlusspunkt", h.sec);
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(M.bh + 30)}`, "M0,0"], knoten: [], exitX: V.sL };
      const P = h.szene.punkte(), K = P.karte, [xD, yD] = this.karte(h, K), yB = P.boden, X = V.exitX;
      const zug = (a, e) => `M${f(a[0])},${f(a[1])}` + ecken(a, e, r);
      const A = zug([V.sL, -6], [[V.sL, yB], [P.xl, yB], [P.xl, yD], [K.x0, yD]]);
      // Halt vorspann: A bis vor die Ecke am Fuß des linken Pfostens
      h.pfade[0].setAttribute("d", zug([V.sL, -6], [[V.sL, yB], [P.xl, yB]])); h.lFuss = h.pfade[0].getTotalLength() - r - 1;
      const B = zug([xD, K.y0], [[xD, P.yRand], [P.xr, P.yRand], [P.xr, yB], [X, yB], [X, M.bh + 30]]);
      h.lBBoden = (K.y0 - P.yRand) + (P.xr - xD) + (yB - P.yRand);              // Länge von B bis zum Boden am rechten Pfosten (ungefähr, ohne Ecken)
      return { d: [A, B], knoten: [[K.x0, yD], [xD, K.y0]], exitX: X };
    },
    // A (Schritt lauf) bis an den Fuß des linken Pfostens, dann hinauf bis in den Kartenrand (der Punkt steckt, solange die Karte aufklappt); B (Schritt los): aus der Karte bis an die Ecke des Ausgangs, danach mit der Bühne hinaus
    strecken(h, s0) {
      const M = h.M, Pp = h.pfade, k = h.kugel, L = h.weg.len, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: Pp[0], len: L[0], kn: steigend([[s0, 0], [ende, L[0]]]), kugel: k }];
      const lo = S(h, "los"), lb = eckLaenge(Pp[1], L[1], Math.min(L[1] - 1, h.lBBoden));
      return [
        { el: Pp[0], len: L[0], kn: marken(h, s0, h.lFuss, [["lauf", L[0]]]), kugel: k, innen: true },
        { el: Pp[1], len: L[1], kn: steigend([[lo.a, 0], [lo.e, lb], [ende, L[1]]]), kugel: k }
      ];
    },
    // Knoten am Kartenrand (A steckt) und oben an der Karte (B tritt aus); der Schlusspunkt hinter „geht“ steht, solange der Punkt in der Karte ist
    knoten(h) {
      if (!h.szene) return;
      const [A, B] = h.str, K = h.weg.knoten, steckt = A.l >= A.len - .5, raus = yS > B.kn[0][0] + .5, drin = steckt && !raus;
      if (K[0]) K[0].classList.toggle("an", steckt);
      if (K[1]) { K[1].classList.toggle("an", raus); K[1].style.display = textVon(h, "karte").classList.contains("an") ? "" : "none"; }   // erst an der offenen Karte
      if (h.punktK && drin !== h.punktAn) { h.punktAn = drin; h.punktK.classList.toggle("an", drin); }
    },
    // Vorspann bis zum Ende seines Halts; Überschrift und Satz, sobald die Karte offen ist; die Kontaktwege kommen am Halt wege dazu (beide bleiben stehen). Je Text in der Reihenfolge von h.texte
    texteAn(h, y) {
      const q = S(h, "auf"), w = S(h, "wege");
      return [y <= q.a + .5, y >= q.a + q.w * KON.text.karte, y > w.a + .5];
    }
  }
};

// ---------- Häuser (in der Reihenfolge der Seite) ----------
function mkHaus(sec) {
  const art = ART[sec.dataset.haus], cfg = art.cfg, gang = $(".gang", sec), buehne = $(".buehne", sec), svg = $(".b-faden", sec);
  const texte = cfg.halte.map(h => $(`.text[data-halt="${h.name}"]`, sec));
  if (!art.mitlauf) texte.forEach((t, i) => t.style.setProperty("--oben", cfg.halte[i].oben * 100 + "%"));
  // Mitlauf (Neue Website): Blöcke mit Gerät (.feld), alle Texte mit ihrer Lage im Dokument (y0) und ihrem Einlauf (an, 0 … 1)
  const bloecke = art.mitlauf ? [...sec.querySelectorAll(art.bloecke || ".block.geraet")].map((el, i) => ({ el, i, feld: $(".feld", el), text: $(".text", el), reg: null, key: "" })) : null;
  const texteAlle = art.mitlauf ? [...sec.querySelectorAll(".text")].map(el => ({ el, y0: 0, an: 1 })) : null;
  return { sec, id: sec.dataset.haus, art, gang, buehne, tafel: $(".tafel", sec), svg, texte, cfg, vorlauf: $(".vorlauf", sec), pfade: [...svg.querySelectorAll(".b-linie")], knotenG: $(".b-knoten", svg), kugel: $(".b-kugel", svg),
    bloecke, texteAlle, szene: null, laedt: false, M: null, weg: null, str: [], aktiv: -2, sicht: false, key: "" };
}
const HAEUSER = [...d.querySelectorAll("section.haus[data-haus]")].map(mkHaus);
// Eröffnung: der Schreibtisch im Feld .tisch unter dem Namen (kein Haus: keine Bühne, keine Linie in einer Bühne; die Linie fliegt als Flug der Seite an ihm vorbei)
const ER = { feld: $(".kopf .tisch"), szene: null, laedt: null, fehler: false, M: null, t0: 0, sicht: false, key: "" };
// Haltepunkt der Eröffnung (lage.js EROEFFNUNG.halt; Erik, 19.11.2026: „eröffnung braucht auch einen“): wie eine Bühne mit einem Schritt (Aufbau und Drehung des Tisches, SCHRITT.tisch Sekunden),
// das Feld .kopf klebt dafür sticky (stil.css .eroeffnung, messen() setzt --er-gang). M ist null ohne Haltepunkt (halt.an false); V.er = Länge in px.
const ERH = { id: "er", M: null, szene: null };
const EA = EROEFFNUNG.aufbau, ED = EROEFFNUNG.drehung;
const sanft = x => { x = kl(x); return x * x * (3 - 2 * x); };
// Drehung zum Scrollstand y (0 = schräg von oben, 1 = fast frontal): im Haltepunkt über seinen Schritt (drehung.halt), sonst über Fensterhöhen ab Seitenanfang (drehung.von, bis)
const erDreh = y => V.er > 0 ? sanft((y / V.er - ED.halt[0]) / (ED.halt[1] - ED.halt[0])) : sanft((y / V.vh - ED.von) / (ED.bis - ED.von));
// Bauzustand: Skizze in der Zeit (EA.skizze), der Rest am Scrollstand (im Haltepunkt fährt schritte.js ihn in SCHRITT.tisch Sekunden); zurück baut er sich bis zur Skizze wieder ab.
const erZustand = (jetzt, y) => {
  const zt = ER.t0 < 0 ? 1 : ER.t0 ? sanft((jetzt - ER.t0) / (EA.dauer * 1000)) : 0;
  const rest = V.er > 0 ? sanft(y / V.er) : sanft(y / (EA.scroll * V.vh));
  return { b: EA.b[0] + (EA.b[1] - EA.b[0]) * (EA.skizze * zt + (1 - EA.skizze) * rest), u: erDreh(y) };
};
// Oberkante der Bühne in der Seite beim Scrollstand y (sticky im Gang)
const bTop = (h, y) => { const M = h.M; return M.gTop + kl(y - M.gTop, 0, M.gBot - M.gTop - M.bh); };

// ---------- Messen ----------
// Scrollweg eines Schritts (Anker, lage.js SCHRITT.anker Fensterhöhen)
const wegVon = () => SCHRITT.anker;
function messen() {
  const vh = innerHeight, W = d.documentElement.clientWidth, k = klein.matches;
  // Haltepunkt der Eröffnung: das Feld .kopf klebt sticky für einen Schritt (SCHRITT.anker Fensterhöhen); der Wrapper ist so viel höher
  const er = EROEFFNUNG.halt.an && ER.feld ? Math.round(wegVon() * vh) : 0, ew = $(".eroeffnung"), kopf = $(".kopf");
  if (ew && kopf) ew.style.setProperty("--er-gang", er > 0 ? Math.round(kopf.offsetHeight + er) + "px" : "");
  for (const h of HAEUSER) {
    if (h.art.mitlauf) { h.art.vorMessen(h); continue; }                         // Neue Website: keine Bühne, nur die Höhe der Blöcke
    // Sticky-Länge = Zahl der Schritte · Anker (ablauf.js *_PLAN)
    const bh = h.buehne.offsetHeight || vh, sum = PLAN[h.id].reduce((a, q) => a + wegVon(h, q), 0);
    h.gang.style.setProperty("--gang", Math.round(bh * (1 + sum)) + "px");
  }
  const rand = pos($(".kern .lande")).x, sL = rand - Math.min(LINIE.rand, rand * .5);
  V = { vh, W, k, sL, rand, exitX: W - sL, er };
  ERH.M = er > 0 ? { gTop: 0, sticky: er, st: [{ n: "aufbau", art: "anim", a: 0, e: er, w: er }] } : null;
  for (const h of HAEUSER) {
    if (h.art.mitlauf) {                                                         // Neue Website: der Gang ist ein normaler Fluss; ohne Schritte, ohne Anker (schritte.js steuert sie nicht)
      const g = pos(h.gang);
      h.M = { gTop: g.y, gBot: g.y + g.h, bh: g.h, BW: W, st: [], sN: {}, sticky: g.y, region: null, zeit: null };   // bh = ganzer Gang: kein Versatz gegen die Ruhelage (bVersatz)
      h.art.messen(h);
      continue;
    }
    const g = pos(h.gang), bh = h.buehne.offsetHeight || vh, BW = h.buehne.clientWidth || W;
    // Schritte: je Schritt von a bis e im Scrollstand (ab dem Anschlag der Bühne, streng nacheinander; ganze Pixel: dort steht die Seite zwischen zwei Gesten)
    let c = 0;
    const st = PLAN[h.id].map(q => {
      const w = wegVon(h, q), a = Math.round(g.y + c * bh); c += w;
      const e = Math.round(g.y + c * bh);
      return { ...q, a, e, w: e - a };
    });
    h.M = { gTop: g.y, gBot: g.y + g.h, bh, BW, st, sN: Object.fromEntries(st.map(q => [q.n, q])), sticky: g.y + g.h - bh };
    const hb = h.cfg.buehne.handy;
    h.M.region = k ? { x0: hb.rand, x1: BW - hb.rand, y0: bh * hb.oben, y1: bh * (1 - hb.unten) } : h.art.region(h);
    h.M.zeit = h.art.zeit(h);
  }
  if (ER.feld) {
    const BW = ER.feld.clientWidth || W, bh = ER.feld.offsetHeight || vh, B = EROEFFNUNG.buehne, hb = B.handy;
    ER.M = { BW, bh, region: k ? { x0: hb.rand, x1: BW - hb.rand, y0: bh * hb.y0, y1: bh * hb.y1 } : { x0: BW * B.x0, x1: BW * B.x1, y0: bh * B.y0, y1: bh * B.y1 } };
  }
}

// ---------- 3D laden, einrichten ----------
let B3 = null, B3laedt = null, introBis = 0;
const modulB3 = import("./buehne3d.js");                                          // gleich beim Start holen, parallel zum Rest der Seite
const dprFuer = (W, H) => { let p = Math.min(devicePixelRatio || 1, 1.75); while (p > 1 && W * H * p * p > 4.2e6) p -= .25; return Math.max(1, p); };
const leer = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1200 }) : setTimeout(r, 200));
const canvas = $("canvas.raum");
let cw = 0, ch = 0;
async function basis() {
  if (B3laedt) return B3laedt;
  B3laedt = (async () => {
    // sofort: der Schreibtisch soll stehen, bevor man losscrollt (buehne3d.js und three.js lädt der Kopf schon als modulepreload)
    const mod = await modulB3;
    cw = d.documentElement.clientWidth; ch = innerHeight;
    mod.start(canvas, dprFuer(cw, ch)); mod.groesse(cw, ch);
    B3 = mod; return mod;
  })();
  return B3laedt;
}
async function laden(h) {
  if (h.laedt) return; h.laedt = true;
  try {
    const mod = await basis();
    if (ER.laedt) await ER.laedt;                                               // zuerst der Schreibtisch der Eröffnung
    // nacheinander bauen: erst die Häuser darüber, die schon laden
    for (const v of HAEUSER) { if (v === h) break; if (v.laedt) await new Promise(r => { const t = setInterval(() => { if (v.szene || v.fehler) { clearInterval(t); r(); } }, 60); }); }
    h.szene = await mod[h.art.bau]({ narrow: klein.matches });
    h.fmt = klein.matches ? "n" : "d";
    alles();
  } catch (e) { h.fehler = true; console.error("[gesamt] 3D nicht gestartet:", e); d.documentElement.classList.add("kein3d"); alles(); }
}

// Schreibtisch der Eröffnung laden (nach dem Auftakt der Linie, basis() wartet darauf); der Aufbau läuft ab dann in der Zeit, steht man schon tiefer in der Seite, ist er fertig
function ladenEr() {
  if (ER.laedt || !ER.feld) return;
  ER.laedt = (async () => {
    try {
      const mod = await basis();
      ER.szene = await mod.eroeffnung({ narrow: klein.matches });
      ER.t0 = ER.feld.getBoundingClientRect().bottom > 0 ? performance.now() : -1;
      alles();
    } catch (e) { ER.fehler = true; console.error("[gesamt] Eröffnung nicht gestartet:", e); }
  })();
}

// Szene auf ihre Bühne rechnen und den Weg der Linie in der Bühne bauen (ohne 3D: einfacher Ersatzweg)
function anpassen(h) {
  const M = h.M;
  if (h.szene) { if (h.art.passen) h.art.passen(h); else if (h.art.mitlauf) h.szene.passen(h.felder); else h.szene.passen(M.BW, M.bh, M.region); }
  if (V.k) { h.weg = null; return; }                                            // hochkant: keine Linie
  h.svg.setAttribute("width", M.BW); h.svg.setAttribute("height", M.bh); h.svg.setAttribute("viewBox", `0 0 ${M.BW} ${M.bh}`);
  const w = h.art.weg(h, LINIE.radius);
  h.pfade.forEach((p, i) => p.setAttribute("d", w.d[i] || "M0,0"));
  h.knotenG.textContent = "";
  const kreis = ([x, y]) => { const c = d.createElementNS(NS, "circle"); c.setAttribute("cx", f(x)); c.setAttribute("cy", f(y)); c.setAttribute("r", 5); h.knotenG.appendChild(c); return c; };
  h.weg = { len: h.pfade.map(p => p.getTotalLength()), knoten: w.knoten.map(kreis), exitX: w.exitX };
  for (let i = 0; i < h.pfade.length; i++) { const l = h.weg.len[i] || 0; h.pfade[i].style.strokeDasharray = `${f(l + 1)} ${f(l + 1)}`; h.pfade[i].style.strokeDashoffset = f(l + 1); }
  h.svg.classList.add("bereit");
  h.key = "";
}

// ---------- Rote Linie der Seite ----------
const svg = $(".faden"), lp0 = $(".l-1"), kugel = $(".kugel"), flieger = $(".flieger"), fSchatten = $(".fl-schatten");
// Verbinder in der Seite: einer nach jeder Bühne (zur nächsten bzw. ans Seitenende)
const ZIEL = $(".schluss .ziel");                 // Ende der Linie: Punkt hinter dem Namen im Schluss
const VB = HAEUSER.map(() => { const p = d.createElementNS(NS, "path"); p.setAttribute("class", "linie"); p.setAttribute("fill", "none"); svg.insertBefore(p, fSchatten); return p; });
let tab = [], len1 = 0, lAuftakt = 0, lLande = 0, gebaut = false, t0 = 0;
let STR = [];                                    // Strecken der Linie in ihrer Reihenfolge
// freie Kurve durch alle Punkte (Catmull-Rom als Bezier), a und z geben nur die Richtung am Anfang und am Ende (wie linie.js)
const kurve = (p, a, z) => {
  const q = [a, ...p, z]; let s = "";
  for (let i = 1; i < q.length - 2; i++) {
    const [p0, p1, p2, p3] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
    s += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return s;
};
// rechtwinkliger Weg mit runden Ecken (ab dem Punkt a durch die Ecken e bis zum letzten Punkt); r: ein Radius für alle Ecken oder je Ecke (Liste wie e, Werdegang)
const ecken = (a, e, r) => {
  let s = "", v = a;
  for (let i = 0; i < e.length; i++) {
    const c = e[i], n = e[i + 1];
    if (!n) { s += `L${f(c[0])},${f(c[1])}`; break; }
    const d1 = Math.hypot(c[0] - v[0], c[1] - v[1]), d2 = Math.hypot(n[0] - c[0], n[1] - c[1]), rr = Math.min(Array.isArray(r) ? r[i] : r, d1 / 2, d2 / 2);
    const e1 = [c[0] - (c[0] - v[0]) / d1 * rr, c[1] - (c[1] - v[1]) / d1 * rr], e2 = [c[0] + (n[0] - c[0]) / d2 * rr, c[1] + (n[1] - c[1]) / d2 * rr];
    s += `L${f(e1[0])},${f(e1[1])}Q${f(c[0])},${f(c[1])} ${f(e2[0])},${f(e2[1])}`; v = c;
  }
  return s;
};
// Länge des Weges am nächsten Tabellenpunkt zu p (ab dem letzten Fund)
function abtaster(el) {
  const L = el.getTotalLength(), n = Math.max(2, Math.ceil(L / 4)), pts = new Array(n + 1);
  for (let i = 0; i <= n; i++) { const q = el.getPointAtLength(L * i / n); pts[i] = [q.x, q.y]; }
  let ab = 0;
  const laengeBei = p => { let best = ab, bd = Infinity; for (let i = ab; i <= n; i++) { const dd = (pts[i][0] - p[0]) ** 2 + (pts[i][1] - p[1]) ** 2; if (dd < bd) { bd = dd; best = i; } } ab = best; return L * best / n; };
  return { L, pts, laengeBei };
}
// Scrollmarke (wie linie.js): die Spitze steht bei LINIE.hoehe der Fensterhöhe, waagerechte Strecken bekommen eigenen Scrollweg (k je px)
const dazu = (mk, l, y, k) => { const v = mk[mk.length - 1]; mk.push([Math.max(y - LINIE.hoehe * V.vh, v[0] + (l - v[1]) * k), l]); };

// Längen der ersten und der letzten Geraden eines Weges aus ecken() (a Anfang, e Ecken, r ein Radius)
function geraden(a, e, r) {
  const n = e.length, rr = i => { const v = i ? e[i - 1] : a, c = e[i], w = e[i + 1]; return w ? Math.min(r, Math.hypot(c[0] - v[0], c[1] - v[1]) / 2, Math.hypot(w[0] - c[0], w[1] - c[1]) / 2) : 0; };
  const v = n > 1 ? e[n - 2] : a;
  return { erste: Math.hypot(e[0][0] - a[0], e[0][1] - a[1]) - rr(0), letzte: Math.hypot(e[n - 1][0] - v[0], e[n - 1][1] - v[1]) - (n > 1 ? rr(n - 2) : 0) };
}
// Wie weit eine Bühne gerade gegen ihre Ruhelage in der Seite verschoben ist (px, + tiefer; sticky): am Eingang gegen die Oberkante des Gangs (ende = false), am Ausgang
// gegen die Lage unten im Gang (ende = true). Die Linie in der Bühne (auch mit Kamerafahrt oder Pan) bleibt dabei, wie sie ist.
const bVersatz = (h, ende) => { const M = h.M; return bTop(h, scrollY) - (ende ? M.gBot - M.bh : M.gTop); };
// Wo der Anfang der Bühnenlinie gegen seine Ruhelage (V.sL, −6) steht: Pan (sst, zus) oder Kamerafahrt (shop, bet) rücken die Schiene mitten in der Szene weg.
// Dann zieht sich das Ende des Verbinders mit zurück (höher: um so viel; seitlich weg: bis über den Fensterrand), sonst stünde ein Stummel über der Bühne.
function anfangWeg(h) {
  const s = h.str[0]; if (!s) return { x: 0, y: 0 };
  const p = s.el.getPointAtLength(0), tr = h.svg.style.transform;
  let y = p.y;
  if (tr && tr !== "none") { if (h.trS !== tr) { h.trS = tr; h.trM = new DOMMatrix(tr); } y = h.trM.b * p.x + h.trM.d * p.y + h.trM.f; }
  const x = tr && tr !== "none" ? h.trM.a * p.x + h.trM.c * p.y + h.trM.e : p.x;
  return { x: x - V.sL, y: y + 6 };
}
// An den Bühnengrenzen: steht eine Bühne sticky gegen ihre Ruhelage verschoben (Versatz ≠ 0), wandern Anfang bzw. Ende des Verbinders mit (die erste bzw. letzte Gerade wird länger),
// so schließt die Linie ohne Lücke an die Linie in der Bühne an und der Punkt läuft ohne Sprung hinüber. Die Scrollmarken bleiben, gemessen wird auf dem Grundweg (len0) und
// die Länge stückweise auf den gezogenen Weg (lenD) umgerechnet (ziehL).
function ziehen() {
  const { sL } = V, r = LINIE.radius;
  for (const s of STR) {
    const z = s.zug; if (!z) continue;
    // Anfang höchstens bis kurz vor die erste Ecke, Ende höchstens bis kurz hinter die letzte (der Weg kehrt nie um)
    const e0 = z.e[0], eV = z.n > 1 ? z.e[z.n - 2] : null;
    let yA = z.vorn && z.vorn.M ? z.a[1] + bVersatz(z.vorn, true) : z.a[1], yE = z.e[z.n - 1][1];
    if (z.hinten && z.hinten.M) { const w = anfangWeg(z.hinten); yE += bVersatz(z.hinten, false) + Math.min(0, w.y); if (Math.abs(w.x) > 2) yE = Math.min(yE, scrollY - 20); }
    if (!s.eins && z.n > 1) yA = Math.min(yA, e0[1] - r - 2);
    if (eV) yE = Math.max(yE, eV[1] + r + 2);
    if (Math.abs(yA - z.yA) < .05 && Math.abs(yE - z.yE) < .05) continue;
    z.yA = yA; z.yE = yE;
    if (s.eins) {                                                              // Flug: nur die Schiene am Ende (von der Landung zur ersten Bühne) zieht mit
      const e = [[sL, z.land[1]], [sL, yE]];
      s.el.setAttribute("d", z.kopf + ecken(z.land, e, r));
      z.gD = geraden(z.land, e, r); z.lenD = z.len0 - z.g0.letzte + z.gD.letzte;
    } else {
      const a = [z.a[0], yA], e = z.e.map((p, i) => i === z.n - 1 ? [p[0], yE] : p);
      s.el.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, e, r));
      z.gD = geraden(a, e, r); z.lenD = s.el.getTotalLength();
    }
    s.ist = -3;
  }
}
// Länge l auf dem Grundweg → Länge auf dem gezogenen Weg: erste Gerade gestreckt, Mitte verschoben, letzte Gerade gestreckt (ein einziges Stück: im Ganzen gestreckt)
function ziehL(z, l) {
  if (z.lenD === z.len0) return l;
  if (z.n === 1 && !z.kopf) return l * z.lenD / z.len0;
  const e0 = z.kopf ? 0 : z.g0.erste, e1 = z.kopf ? 0 : z.gD.erste, h0 = z.len0 - z.g0.letzte, h1 = z.lenD - z.gD.letzte;
  if (l <= e0) return e0 ? l * e1 / e0 : 0;
  if (l >= h0) return h1 + (l - h0) * z.gD.letzte / Math.max(1, z.g0.letzte);
  return e1 + (l - e0) * (h1 - e1) / Math.max(1, h0 - e0);
}

// Verbinder nach der Bühne h zur Bühne n; nach der letzten Bühne zum Namen im Schluss (Kreis zum Namen: quer über den oberen Abstand des Schlusses, dann von oben in den Punkt hinter
// „Andersen“, dort endet die Linie und der Punkt bleibt stehen) oder, ohne Schluss, ans Seitenende. Pfad und Scrollmarken ab s0
function verbinder(el, h, n, s0, Hd) {
  const r = LINIE.radius, a = [h.weg ? h.weg.exitX : V.exitX, h.M.gBot];
  let e;
  if (n) {
    // quer im oberen Innenabstand des Vorlaufs, ohne Vorlauf in dem des Abschnitts (Vorspann als erster Halt; nie durch einen Nachlauf darüber), sonst in der Lücke zwischen den Gängen
    const top = n.M.gTop, oben = n.vorlauf || n.sec, pt = parseFloat(getComputedStyle(oben).paddingTop) || 0;
    const yQ = n.vorlauf || pt ? pos(oben).y + (pt || 120) * LINIE.quer : a[1] + (top - a[1]) * LINIE.quer;
    e = Math.abs(a[0] - V.sL) < 1 ? [[V.sL, top]] : [[a[0], yQ], [V.sL, yQ], [V.sL, top]];
  } else if (ZIEL) {
    const z = pos(ZIEL), S = ZIEL.closest(".schluss"), zx = z.x + z.w / 2, zy = z.y + z.h / 2;
    const yQ = pos(S).y + (parseFloat(getComputedStyle(S).paddingTop) || 120) * LINIE.quer;
    e = [[a[0], yQ], [zx, yQ], [zx, zy]];
  } else e = [[a[0], Hd - LINIE.anschluss.ende]];
  el.setAttribute("d", `M${f(a[0])},${f(a[1])}` + ecken(a, e, r));
  const T = abtaster(el), mk = [[s0, 0]];
  for (const p of e) dazu(mk, T.laengeBei(p), p[1], LINIE.kWeg);
  const v = { el, len: T.L, kn: steigend(mk), kugel };
  // Anfang (Ausgang der Bühne h) und Ende (Schiene der Bühne n) ziehen mit den Bühnen mit (ziehen())
  v.zug = { a, e, r, n: e.length, len0: T.L, g0: geraden(a, e, r), vorn: h, hinten: n || null, yA: a[1], yE: e[e.length - 1][1] };
  v.zug.lenD = T.L; v.zug.gD = v.zug.g0;
  if (!n) {
    const maxS = Math.max(1, Hd - V.vh); for (const m of mk) m[0] = Math.min(m[0], maxS);   // das Ende ist erreichbar
    // am Namen: nach der Ankunft blendet die Linie aus, nur der Punkt bleibt (Erik, 10.11.2026); Scrollweg dafür: stil.css .schluss
    if (ZIEL) { const an = mk[mk.length - 1][0]; v.aus = [an + 4, an + 4 + Math.max(40, (maxS - an) * .75)]; }
  }
  return v;
}

function bauePfad() {
  const { W, sL } = V, r = LINIE.radius, Hd = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight);
  svg.setAttribute("width", W); svg.setAttribute("height", Hd); svg.style.height = Hd + "px";
  const Mk = pos($(".marke")), D = pos($(".punkt")), S = pos(ER.feld), La = pos($(".kern .lande"));
  // Das Feld .kopf klebt im Haltepunkt der Eröffnung sticky: gemessen wird seine Lage NACH dem Halt (Seite weitergescrollt), nicht die vom jetzigen Scrollstand
  const kd = V.er > 0 ? V.er - Math.min(scrollY, V.er) : 0;
  for (const q of [Mk, D, S]) q.y += kd;

  // Vorderbeine des Schreibtischs (Seitenpixel): Bildpunkte der Szene in der Lage, in der der Flieger vorbeikommt (Drehung zum Scrollstand des Durchflugs, zweimal genähert);
  // ohne 3D (noch nicht geladen, kein WebGL) die Anteile EROEFFNUNG.flug.ersatz im Ausschnitt
  const FL = EROEFFNUNG.flug, Rg = ER.M.region;
  const beine = () => {
    let l = [Rg.x0 + (Rg.x1 - Rg.x0) * FL.ersatz[0], Rg.y0 + (Rg.y1 - Rg.y0) * FL.ersatz[2]], r = [Rg.x0 + (Rg.x1 - Rg.x0) * FL.ersatz[1], l[1]];
    if (ER.szene) for (let i = 0; i < 2; i++) { const P = ER.szene.punkte(V.er > 0 ? 1 : erDreh(S.y + (l[1] + r[1]) / 2 - LINIE.hoehe * V.vh)); l = P.l; r = P.r; }   // nach dem Haltepunkt der Eröffnung steht der Tisch fertig gedreht
    return { l: [S.x + l[0], S.y + l[1]], r: [S.x + r[0], S.y + r[1]] };
  };
  const B = beine(), yV = (B.l[1] + B.r[1]) / 2;
  // Flug (wie linie.js): vom Punkt des Namens unter dem Namen entlang, Kehre, links vor dem Tisch hinab, quer vor den Beinen nach rechts (vor), rechts vorbei, hinunter,
  // Landung über dem Kernsatz, dann Schiene links hinunter zur ersten Bühne
  const p0 = [D.x + D.w / 2, D.y + D.h / 2], yU = Mk.y + Mk.h * 1.07, e = Mk.h, land = [La.x, La.y + La.h * .5];
  const links = Math.max(28, Mk.x - e * .3), vor = [(B.l[0] + B.r[0]) / 2, yV + FL.durch], unten = S.y + S.h;
  const flug = [p0, [p0[0] - e * .7, yU - e * .02], [Mk.x + Mk.w * .5, yU + 2], [Mk.x + e * .2, yU], [links, yU + e * .78], [Mk.x + e * .95, yU + e * 1.8],
    [B.l[0] - FL.links, B.l[1] - FL.bogen], vor, [B.r[0] + FL.rechts, B.r[1] - FL.bogen * .6],
    [Math.min(W - 40, B.r[0] + FL.rechts * 1.25), unten + (land[1] - unten) * .3], [W * .5, land[1] - (land[1] - unten) * .42], [land[0] + Math.min(280, W * .3), land[1] - 18], land];
  const r1 = [[sL, land[1]], [sL, HAEUSER.length ? HAEUSER[0].M.gTop : Hd - LINIE.anschluss.ende]];
  const kopf = `M${f(p0[0])},${f(p0[1])}` + kurve(flug.slice(1), p0, [land[0] - 200, land[1]]);
  lp0.setAttribute("d", kopf + ecken(land, r1, r));

  const { kFlug, kWeg } = LINIE;
  const T1 = abtaster(lp0); tab = T1.pts; len1 = T1.L;
  lAuftakt = T1.laengeBei(flug[5]);
  const lVor = T1.laengeBei(vor); lLande = T1.laengeBei(land);
  const mFlug = [[0, lAuftakt]];
  if (V.er > 0) mFlug.push([V.er, lAuftakt]);                                   // Haltepunkt der Eröffnung: der Flieger steht, solange der Tisch sich aufbaut
  dazu(mFlug, lVor, vor[1], kFlug); dazu(mFlug, lLande, land[1], kFlug);
  for (const p of r1) dazu(mFlug, T1.laengeBei(p), p[1], kWeg);

  // Strecken: Flug, dann je Bühne ihre Strecken und der Verbinder danach
  STR = [{ el: lp0, len: len1, kn: mFlug, eins: true, kugel }];
  // die Schiene zur ersten Bühne zieht mit ihr mit (ziehen())
  if (HAEUSER.length) { const g = geraden(land, r1, r); STR[0].zug = { kopf, land, n: 2, len0: len1, lenD: len1, g0: g, gD: g, hinten: HAEUSER[0], yA: 0, yE: r1[1][1], a: [0, 0], e: r1 }; }
  let s = mFlug[mFlug.length - 1][0];
  HAEUSER.forEach((h, i) => {
    h.str = h.art.strecken(h, s); h.str.forEach(q => { q.h = h; }); STR.push(...h.str);
    const v = verbinder(VB[i], h, HAEUSER[i + 1], h.M.gBot - LINIE.hoehe * V.vh, Hd); STR.push(v);
    s = v.kn[v.kn.length - 1][0];
  });
  for (const q of STR) {
    if (q.eins) continue;
    if (q.blende) { q.el.style.strokeDasharray = "none"; q.el.style.opacity = 0; q.ist = 0; continue; }
    q.el.style.strokeDasharray = `${f(q.len + 1)} ${f(q.len + 1)}`; q.el.style.strokeDashoffset = f(q.len + 1); q.ist = q.dyn !== undefined ? -2 : -1;
  }
  lp0.style.strokeDasharray = `${f(len1)} ${f(len1)}`;
  ziehen();
  svg.classList.remove("roh");
  if (!gebaut) { gebaut = true; t0 = performance.now(); introBis = t0 + 1800; }
}

// Ort und Richtung auf dem Flug bei der Länge l (Tabelle)
const bei = l => {
  const n = tab.length - 1, x = Math.min(n, Math.max(0, l / len1 * n)), i = Math.min(n - 1, Math.floor(x)), u = x - i, a = tab[i], b = tab[i + 1];
  const v = tab[Math.max(0, i - 3)], w = tab[Math.min(n, i + 4)];
  return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, w: Math.atan2(w[1] - v[1], w[0] - v[0]) * 180 / Math.PI };
};
// Scrollstand yS für Linie, 3D-Szenen, Knoten und Texte, im selben Bild für alle gleich: im Schritt und am Anker der genaue Wert aus schritte.js (stand()), sonst scrollY.
let yS = scrollY;
// zeichnet die Linie für den Scrollstand yS; gibt wahr zurück, solange das Intro läuft
function zeichneLinie(t) {
  if (!gebaut || V.k) return false;
  const y = scrollY;
  // Haltepunkt der Eröffnung: das Feld .kopf steht, während die Seite weiterscrollt; der Weg des Fluges ist auf die Lage NACH dem Halt gerechnet (bauePfad), die Ebene rückt darum um den Rest des Halts hinauf
  const trEr = V.er > 0 && y < V.er ? `translateY(${f(y - V.er)}px)` : "";
  if (trEr !== zeichneLinie.trEr) { zeichneLinie.trEr = trEr; svg.style.transform = trEr; }
  const auftakt = Math.min(1, (t - t0) / 1700), intro = auftakt < 1 && y < 4, weich = 1 - Math.pow(1 - auftakt, 3);
  let punkt = null;
  // Bühnen mit fahrender Kamera (Shops): Linie für den Scrollstand neu projizieren
  for (const h of HAEUSER) if (h.art.vorher && h.weg) h.art.vorher(h);
  ziehen();                                                                      // Verbinder an den Bühnengrenzen mitziehen
  for (let i = 0; i < STR.length; i++) {
    const s = STR[i];
    const yy = yS;
    if (s.blende) { const o = kl(zeitVon(yy, s.kn)); if (Math.abs(o - s.ist) > .005) { s.ist = o; s.el.style.opacity = f(o * 100) / 100; } s.l = o; continue; }
    const v = zeitVon(yy, s.kn);
    let l = kl(v, 0, s.len);
    if (s.dyn !== undefined) {
      // fahrende Kamera: Länge des Pfads ändert sich, Strichmuster je Bild neu
      l = kl(s.h.art.laenge(s.h, s, v), 0, s.len);
      if (s.ist === -2 || Math.abs(l - s.ist) > .05) { s.ist = l; s.el.style.strokeDasharray = `${f(s.len + 1)} ${f(s.len + 1)}`; s.el.style.strokeDashoffset = f(s.len + 1 - l); }
    } else if (s.eins) {
      if (intro) l = lAuftakt * weich;
      const z = s.zug, lz = z ? ziehL(z, l) : l, lg = z ? z.lenD : len1;
      if (s.ist === -3) { s.el.style.strokeDasharray = `${f(lg)} ${f(lg)}`; s.ist = -1; }
      s.el.style.strokeDashoffset = f(lg - lz);
      // Flieger: faltet sich am Punkt des Namens auf, trägt den Punkt an der Spitze und faltet sich bei der Landung wieder in ihn zusammen (danach führt nur der Punkt)
      const lf = Math.min(l, lLande), F = bei(lf), zu = kl((l - (lLande - LINIE.landen)) / LINIE.landen), gr = Math.min(1, l / 150) * (1 - zu * zu * (3 - 2 * zu));
      const hoch = 16 * Math.min(1, (lLande - lf) / 320), sk = f(gr * 100) / 100;
      flieger.style.display = fSchatten.style.display = sk < .01 ? "none" : "";
      flieger.setAttribute("transform", `translate(${f(F.x)},${f(F.y)}) rotate(${f(F.w)}) scale(${sk})`);
      fSchatten.setAttribute("transform", `translate(${f(F.x + hoch * .35)},${f(F.y + hoch)}) rotate(${f(F.w)}) scale(${sk})`);
    } else if (s.zug) {
      // Verbinder (Länge auf dem gezogenen Weg); s.ist −3: Weg neu, Strichmuster neu
      const z = s.zug, lz = ziehL(z, l);
      if (s.ist === -3 || s.ist < 0 || Math.abs(lz - s.ist) > .05) {
        if (s.ist === -3 || s.ist === -1) s.el.style.strokeDasharray = `${f(z.lenD + 1)} ${f(z.lenD + 1)}`;
        s.ist = lz; s.el.style.strokeDashoffset = f(z.lenD + 1 - lz);
      }
    } else if (Math.abs(l - s.ist) > .05) { s.ist = l; s.el.style.strokeDashoffset = f(s.len + 1 - l); }
    if (s.aus) { const o = f(100 * (1 - kl((yy - s.aus[0]) / (s.aus[1] - s.aus[0])))) / 100; if (o !== s.op) { s.op = o; s.el.style.opacity = o; } }
    s.l = l;
    // der Punkt sitzt auf der letzten Strecke, die schon begonnen hat; im Gerät (Ende von A und B, solange die nächste nicht läuft) ist er der Zeiger im Bildschirm
    if (intro ? i === 0 : yy >= s.kn[0][0] || i === 0) punkt = { s, l };
  }
  for (const h of HAEUSER) if (h.weg && h.str.length) h.art.knoten(h);
  // Punkt zeichnen (nur einer)
  kugel.style.display = "none"; for (const h of HAEUSER) h.kugel.style.display = "none";
  if (punkt) {
    const { s, l } = punkt, drin = s.innen && l >= s.len - .5;
    if (!drin && s.len > 0) {
      const z = s.zug, lz = z ? ziehL(z, l) : l;
      const P = s.eins ? (z && lz > z.lenD - z.gD.letzte ? { x: V.sL, y: z.yE - (z.lenD - lz) } : bei(l)) : s.el.getPointAtLength(lz);
      s.kugel.style.display = ""; s.kugel.setAttribute("cx", f(P.x)); s.kugel.setAttribute("cy", f(P.y));
    }
  }
  return intro;
}

// ---------- Texte der Bühnen ----------
function texte() {
  for (const h of HAEUSER) {
    if (!h.M || h.art.mitlauf) continue;
    const y = yS;
    if (h.art.texteAn) {                                                         // mehrere Texte zugleich (Kontakt)
      const an = h.art.texteAn(h, y), k = an.join();
      if (k !== h.aktiv) { h.aktiv = k; h.texte.forEach((t, j) => t.classList.toggle("an", !!an[j])); }
      continue;
    }
    // der Text, den der letzte begonnene Schritt bis y gesetzt hat (ablauf.js tx; null = keiner, etwa in einer Kamerafahrt; fehlt tx, bleibt der Text). Am Anker gilt der Schritt davor
    // (der nächste hat noch nicht begonnen); steht dort nach einer Kamerafahrt kein Text, kommt schon der des nächsten Schritts (die Kamera ist angekommen, der Text gehört zum Motiv).
    let tx = h.M.st[0].tx;
    for (const q of h.M.st) if (q.a < y - .5 && q.tx !== undefined) tx = q.tx;
    if (tx === null) { const q = h.M.st.find(q => Math.abs(q.a - y) <= .5 && q.tx); if (q) tx = q.tx; }
    const i = tx === null || tx === undefined ? -1 : h.cfg.halte.findIndex(q => q.name === tx);
    if (i !== h.aktiv) { h.aktiv = i; h.texte.forEach((t, j) => t.classList.toggle("an", j === i)); }
  }
}

// Mitlauf (Neue Website): die Texte laufen mit der Seite ein, direkt aus ihrer Lage im Fenster (lage.js MITLAUF.texte; --an 0 … 1: Deckkraft und Versatz, stil.css), ohne Übergang mit Zeit
function mitlaufTexte() {
  const T = MITLAUF.texte;
  for (const h of HAEUSER) {
    if (!h.art.mitlauf || !h.M) continue;
    for (const t of h.texteAlle) {
      const o = (t.y0 - scrollY) / V.vh, an = V.k ? 1 : f(kl((T.ein - o) / (T.ein - T.aus)) * 1000) / 1000;
      if (an !== t.an) { t.an = an; t.el.style.setProperty("--an", an); }
    }
  }
}
// Fortschritt u eines Geräts aus der Lage seines Feldes im Fenster (r: Rechteck des Feldes): 0, wenn die Oberkante bei MITLAUF.start Fensterhöhen steht, 1 bei MITLAUF.ende; ungekappt (die Drehung läuft darüber hinaus)
const mitlaufU = r => (MITLAUF.start - r.top / ch) / (MITLAUF.start - MITLAUF.ende);

// ---------- Bild ----------
let wartet = false, bewegtBis = 0, schmutzig = false;
function zeichne3d(jetzt) {
  if (!B3) return false;
  const vis = []; let aend = false;
  // Eröffnung: Bauzustand aus Zeit und Scrollstand, Drehung aus dem Scrollstand
  if (ER.szene && ER.M) {
    const r = ER.feld.getBoundingClientRect(), sicht = r.bottom > -80 && r.top < ch + 80;
    if (!sicht) { if (ER.sicht) { ER.szene.verbergen(); ER.sicht = false; schmutzig = true; } }
    else {
      const z = erZustand(jetzt, yS), key = z.b.toFixed(4) + "|" + z.u.toFixed(4) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch;
      if (key !== ER.key || !ER.sicht) aend = true;
      vis.push({ h: ER, z, r, key });
    }
  }
  for (const h of HAEUSER) {
    if (!h.szene || !h.M) continue;
    if (h.art.einBild) {                                                         // Migration: EIN Bild über die drei Blöcke (h.stage), die Zeit szT der Szene aus dem Scrollstand (lage.js MIG.lauf)
      const S = h.stage, r = h.bloecke[0].el.getBoundingClientRect();
      if (!(r.top + S.H > -80 && r.top < ch + 80)) { if (h.sicht) { h.szene.verbergen(); h.sicht = false; schmutzig = true; } continue; }
      const z = zeitVon(yS, h.M.zeit), key = z.toFixed(4) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch;
      if (key !== h.key || jetzt < bewegtBis || !h.sicht) aend = true;
      vis.push({ h, z, r, key, S });
      continue;
    }
    if (h.art.mitlauf) {                                                         // Neue Website: je Gerät das Feld seines Blocks, eigener Fortschritt, eigene Kamera
      let da = false;
      for (const bl of h.bloecke) {
        const r = bl.feld.getBoundingClientRect(); if (!(r.bottom > -80 && r.top < ch + 80)) continue;
        da = true;
        const u = mitlaufU(r), key = u.toFixed(4) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch;
        if (key !== bl.key || jetzt < bewegtBis || !h.sicht) aend = true;
        vis.push({ h, bl, u, r, key });
      }
      if (!da && h.sicht) { h.szene.verbergen(); h.sicht = false; schmutzig = true; }
      continue;
    }
    const r = h.buehne.getBoundingClientRect(), sicht = r.bottom > -80 && r.top < ch + 80;
    if (!sicht) { if (h.sicht) { h.szene.verbergen(); h.sicht = false; schmutzig = true; } continue; }
    const z = zeitVon(yS, h.M.zeit);
    const key = z.toFixed(4) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch;
    if (key !== h.key || jetzt < bewegtBis || !h.sicht) aend = true;
    vis.push({ h, z, r, key });
  }
  if (aend || schmutzig) {
    B3.leeren(); schmutzig = false;
    for (const v of vis) {
      const M = v.h.M;
      if (v.bl) { v.h.szene.zeichne(v.bl.i, kl(v.u), MITLAUF.dreh * (1 - kl(v.u, -.2, 1 + MITLAUF.nach)), { W: v.bl.feld.offsetWidth, H: v.bl.feld.offsetHeight, x: v.r.left, y: v.r.top, cw, ch }); v.bl.key = v.key; }
      else { const D = v.S || { W: M.BW, H: M.bh }; v.h.szene.zeichne(v.z, { W: D.W, H: D.H, x: v.r.left, y: v.r.top, cw, ch }); v.h.key = v.key; }
      v.h.sicht = true;
    }
  }
  // solange der Tisch sich in der Zeit aufbaut, läuft die Schleife weiter (danach Ruhe)
  const bautEr = ER.sicht && ER.t0 > 0 && jetzt < ER.t0 + EA.dauer * 1000 + 50;
  return (vis.length > 0 && jetzt < bewegtBis) || bautEr;
}
function rahmen(t) {
  wartet = false;
  if (!V) return;
  const jetzt = performance.now();
  // 3D laden, wenn ein Abschnitt naht (zusätzlich zum IntersectionObserver: in einem iframe wirkt dessen rootMargin nicht)
  for (const h of HAEUSER) if (!h.laedt && h.M && h.M.gTop - scrollY < 2.2 * V.vh) laden(h);
  let weiter = false;
  lenis.raf(t); if (lenis.isScrolling) weiter = true;                  // weiches Mausrad zwischen den Bühnen: läuft nur, solange es gleitet
  if (regler.rahmen(t)) weiter = true;                                 // Schritt in einer Bühne: fährt den Scrollstand (nach Lenis, im selben Bild)
  yS = regler.stand();
  texte();
  mitlaufTexte();
  if (zeichneLinie(t)) weiter = true;
  if (zeichne3d(jetzt)) weiter = true;
  if (weiter) ruf();
}
const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(rahmen); } };
// Weiches Mausrad (lage.js WEICH): Lenis glättet das Rad zwischen den Bühnen, getaktet von dieser Schleife (kein eigener Dauertakt); in Ruhe steht alles still.
// In den Bühnen fängt der Schrittregler (schritte.js) das Rad vor Lenis ab (virtualScroll), dazu Touch und Tasten.
const lenis = new Lenis({ lerp: WEICH.lerp, wheelMultiplier: WEICH.rad, autoRaf: false, virtualScroll: data => regler.rad(data) });
const regler = schrittRegler({ lenis, ruf });
addEventListener("wheel", ruf, { passive: true });
addEventListener("scroll", () => { regler.scroll(); bewegtBis = performance.now() + 600; for (const h of HAEUSER) if (h.szene) h.szene.bewegt(160); ruf(); }, { passive: true });
// Dauer eines Schritts (s): lage.js *.dauer, sonst je Art (Eröffnung SCHRITT.tisch, Halt SCHRITT.halt, Animation SCHRITT.anim); eine Fahrt nach der gezeichneten Länge der Linie in diesem Schritt
// (alle Strecken der Bühne) mit fester Geschwindigkeit SCHRITT.fahrt.tempo, zwischen min und max
function schrittDauer(h, q) {
  const o = h.cfg && h.cfg.dauer && h.cfg.dauer[q.n];
  if (o !== undefined) return o;
  if (h === ERH) return SCHRITT.tisch;
  if (q.art === "halt") return SCHRITT.halt;
  if (q.art !== "fahrt") return SCHRITT.anim;
  let px = 0;
  for (const s of h.str) {
    if (s.blende || !s.kn) continue;
    const v0 = zeitVon(q.a, s.kn), v1 = zeitVon(q.e, s.kn); if (v0 === v1) continue;
    px += s.dyn !== undefined && h.geo ? Math.abs(h.art.laenge(h, s, v1) - h.art.laenge(h, s, v0)) : Math.abs(kl(v1, 0, s.len) - kl(v0, 0, s.len));
  }
  const F = SCHRITT.fahrt; return kl(px / F.tempo, F.min, F.max);
}
// Anker der Bühnen an den Schrittregler (nach dem Messen): je Bühne die Scrollstände der Haltepunkte (Anfang des ersten Schritts, Ende jedes Schritts)
function zonen() {
  const L = [];
  for (const h of [ERH, ...HAEUSER]) {
    if (!h.M) continue;
    const st = h.M.st.filter(q => q.e - q.a >= 1); if (!st.length) continue;
    L.push({ id: h.id, P: [st[0].a, ...st.map(q => q.e)], dauer: i => schrittDauer(h, st[i]), weich: i => SCHRITT.weich[st[i].art] ?? 0, name: i => st[i].n });
  }
  regler.zonen(L); zonen.liste = L;
}
// Prüfhilfe (tmp/, Sichtproben): Anker, Schrittnamen und Dauern je Bühne, Zustand des Reglers, welche Szenen gebaut sind
window.__schritte = {
  mig: () => { const h = HAEUSER.find(q => q.id === "mig"); return { stage: h.stage, kamera: h.szene && h.szene.info(), zeit: h.M.zeit, str: h.str.map(q => ({ kn: q.kn, len: q.len })) }; },
  lage: () => regler.lage(),
  anker: () => (zonen.liste || []).map(z => ({ id: z.id, P: z.P, namen: z.P.slice(1).map((_, i) => z.name(i)), dauer: z.P.slice(1).map((_, i) => +z.dauer(i).toFixed(3)) })),
  bereit: () => Object.fromEntries([["er", !!ER.szene], ...HAEUSER.map(h => [h.id, !!h.szene || !!h.fehler])])
};

// ---------- Start, Größenänderung ----------
function alles() {
  messen();
  if (ER.szene && ER.M) ER.szene.passen(ER.M.BW, ER.M.bh, ER.M.region);
  for (const h of HAEUSER) anpassen(h);
  if (!V.k) bauePfad();
  if (B3) { const w = d.documentElement.clientWidth, hh = innerHeight; if (w !== cw || hh !== ch) { cw = w; ch = hh; B3.groesse(cw, ch, dprFuer(cw, ch)); } }
  for (const h of HAEUSER) { h.key = ""; h.aktiv = -2; if (h.bloecke) h.bloecke.forEach(b => { b.key = ""; }); }
  ER.key = "";
  zonen();
  yS = regler.stand();
  bewegtBis = performance.now() + 600;
  ruf();
}
let warten = 0, zuletzt = "";
function neu() {
  clearTimeout(warten);
  warten = setTimeout(() => {
    const k = d.documentElement.clientWidth + "x" + innerHeight + "|" + d.body.scrollHeight;
    if (k === zuletzt) return; zuletzt = k;
    // Wechsel zwischen Breitbild und hochkant: die Szenen sind für ein Format gebaut, dann neu laden
    if (HAEUSER.some(h => h.szene && h.fmt !== (klein.matches ? "n" : "d"))) { location.reload(); return; }
    alles();
  }, 140);
}
addEventListener("resize", neu);
addEventListener("load", () => { zuletzt = ""; neu(); });
if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { zuletzt = ""; neu(); });
if (window.ResizeObserver) new ResizeObserver(neu).observe(d.body);
alles();
// der Schreibtisch der Eröffnung lädt gleich nach dem Auftakt der Linie (basis wartet darauf)
ladenEr();
// 3D der Szenen erst laden, wenn ein Abschnitt naht
if ("IntersectionObserver" in window) {
  for (const h of HAEUSER) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); laden(h); } }, { rootMargin: "60% 0px" }); io.observe(h.gang); }
} else HAEUSER.forEach(laden);
