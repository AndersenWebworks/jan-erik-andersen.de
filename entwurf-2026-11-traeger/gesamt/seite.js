// Steuerung der Gesamtfassung. Keine Bibliothek, kein Build. Natives Scrollen, kein Scroll-Lock.
// Aufgaben:
//  1. Messen: Lage der Abschnitte, Höhe der Gänge (wie lange eine Bühne steht: lage.js *.halte), Scrollwege der Texte und Ereignisse.
//  2. EINE rote Linie durch die ganze Seite, zusammengesetzt aus Strecken, die nacheinander gezeichnet werden (Liste STR, Reihenfolge = Reihenfolge auf der Seite):
//     Flug (Punkt des Namens → Flieger am Schreibtisch vorbei, quer vor seinen Beinen → Landung am Kernsatz, dort faltet sich der Flieger in den Punkt; Schiene links hinunter zur ersten Bühne),
//     dann je Bühne ihre Strecken (in der Bühne, SVG .b-faden) und danach ein Verbinder in der Seite (SVG .faden): aus dem Ausgang der Bühne hinunter, quer über den Vorlauf
//     der nächsten Bühne, an deren Schiene hinunter. Nach der letzten Bühne (Kontakt) schließt der Verbinder den Kreis: quer über den Schluss und von oben in den Punkt hinter dem Namen
//     (.schluss .ziel); dort kommt der Punkt zur Ruhe. Ohne Schluss liefe er bis ans Seitenende (Anschluss, lage.js LINIE.anschluss).
//     Linie, 3D-Szenen und Texte folgen dem Scrollen gemeinsam weich (geglätteter Scrollstand yS, LINIE.glatt); genau ein Punkt (auf der letzten begonnenen Strecke; im Gerät ist er der Zeiger im Bildschirm), der Flieger nur im Flug.
//     Aufbaustrecke und Höchsttempo (lage.js ANIM): der Aufbau des Modells beginnt, wenn die Bühne sticky steht, und läuft über eine eigene Strecke (messen(): Sticky-Länge = Aufbaustrecke + Halte,
//     alle Halte um sie nach hinten, zeit() der Arten, aufbauHalten() hält die erste Strecke der Linie dort an); IN der Bühne läuft ein eigener nachgeführter Scrollstand (fuehren(), yh(h)),
//     der dem echten höchstens mit dem Tempo Aufbaustrecke / ANIM.mindest folgt; Modell, Text, Punkt und Linie der Bühne lesen yh(h), alles andere yS. Beim Verlassen der Strecke springt yh auf yS.
//  3. Texte der Bühnen wechseln mit dem Scrollstand (Klasse an), die Bühne steht dabei sticky (Träger). Die Slomo der Bühne (lage.js SLOMO, slomo(), schieben()) ist aus;
//     die Verbinder der Seite ziehen an den Bühnengrenzen mit der Sticky-Lage mit (ziehen()), damit die Linie keine Lücke hat.
//     Der Punkt steht an den Knoten nicht still, sondern kriecht in Zeitlupe hindurch (lage.js KRIECHEN, kriechen(), lauf()); die Ereignisse der Halte klingen in die Ruhe hinein aus (klang()).
//  4. 3D: buehne3d.js (und damit three.js und die Bilder) wird nach dem Auftakt der Linie geladen (zuerst der Schreibtisch der Eröffnung, ER), die Szenen erst, wenn ihr Abschnitt naht; je Szene ein eigener Bau, nacheinander.
//     Eröffnung (ER, lage.js EROEFFNUNG): der Tisch baut sich nach dem Laden in einigen Sekunden auf (wer scrollt, holt den Aufbau ein) und dreht sich mit dem Scrollen von schräg oben fast frontal (Pseudokamera: das Modell dreht sich).
//     Gezeichnet wird nur, wenn eine Bühne im Bild ist und sich etwas ändert (Scrollen, danach 0,6 s für die Bildschirme); in Ruhe steht die Schleife still.
//
// Neue Szene einfügen (z. B. Werdegang zwischen Betreuung und Kontakt):
//  - index.html: <section class="haus" id="…" data-haus="<art>"> mit optional .vorlauf (Überschrift, Sätze; der Verbinder quert oben darüber) oder dem Auftakt als erstem Halt der Bühne
//    (<div class="text auftakt" data-halt="vorspann"> vorn in der .tafel, oben am Abschnitt ein Innenabstand: darin quert der Verbinder), .gang mit .tafel (Texte .text[data-halt])
//    und .buehne mit <svg class="b-faden"> (je Strecke ein <path class="b-linie">, dazu <g class="b-knoten"> und <circle class="b-kugel" r="7">). Sie gehört VOR <section id="kontakt">:
//    Kontakt ist die letzte Szene, danach kommt nur der Schluss (Name, Ende der Linie). An Kontakt und am Schluss ist dafür nichts zu ändern.
//  - lage.js: Stellgrößen der Art (halte mit weg/oben, buehne, kamera, Geräte), wie NW und MIG.
//  - buehne3d.js: export async function <bau>({ narrow }) → { fmt, passen(W, H, region), weg(railX, exitX, r), zeichne(zustand, lage), verbergen, bewegt }.
//  - hier: ART.<art> = { cfg, bau, region(h), zeit(h), weg(h, r), strecken(h, s0), knoten(h) } (Muster: nw, mig). Die Bühnenlinie beginnt oben an der Schiene x = V.sL (y −6)
//    und endet unten (y Bühnenhöhe + 30) bei weg().exitX; Verbinder davor und danach baut bauePfad() von selbst, der Anschluss am Seitenende wandert mit nach unten.
//  - Feste Kamera ohne Fahrt mit Text rechts (Gestaltung): wie nw, die Bühne liefert punkte() (Bildpunkte der Bodenlinie, der Ablage und der Halte), weg() misst die Länge bis zu jedem Halt. Muster: ges.
//  - Fährt die Kamera einer Szene (Shops), ändert sich der Weg der Linie in der Bühne mit dem Scrollstand. Dann zusätzlich: vorher(h) (je Bild vor dem Zeichnen: Pfade neu setzen,
//    Längen der Strecken nachführen, Strecke mit dyn markieren), laenge(h, strecke, v) (gezeichnete Länge aus dem Fortschritt v der Scrollmarken), optional textBei(h, y, i)
//    (welcher Text steht; −1 = keiner, etwa während einer Kamerafahrt). Muster: shop.
//  - Schiebt sich nur das Bild als Ganzes (Schnittstellen: feste Kamera, breiter Fries), bleiben die Pfade fest: vorher(h) setzt dann nur transform auf .b-faden (gleich weit wie der
//    Bildausschnitt der Kamera, buehne3d.js pan). Muster: sst.
//  - Fahrende Kamera mit eigenem Ausschnitt je Halt (Betreuung: Text links, je Halt ein Motiv groß rechts daneben): region(h) liefert zusätzlich Teilausschnitte je Haltname
//    ({ …, titel: {…}, uhr: {…} }), die Baufunktion nimmt reg[halt] || reg. Muster: bet (dazu Namen der Belege als HTML in der Tafel, Lage aus der Projektion).
//  - Feste Kamera mit einer Treppenfigur und Ecken verschiedener Größe (Werdegang): ecken(a, e, r) nimmt für r auch eine Liste (je Ecke). Muster: wer.
//  - Vorspann als erster Halt über einem Modell, das den Ausschnitt sonst ganz füllt (Zusammenarbeit, Kontakt): region(h) beginnt unter dem Vorspann (vorspannUnten); Halte nach Namen
//    (halt, textVon), nicht nach Stelle. Muster: zus, kon.
//  - Sollen mehrere Texte zugleich stehen (Kontakt: Überschrift und Kontaktwege auf derselben Karte), liefert texteAn(h, y) je Text wahr/falsch statt textBei. Muster: kon.
//  - Text rechts oben, Modelle in voller Breite darunter, zwei Motive in einer Reihe mit seitlicher Verschiebung des ganzen Bildes (wie sst) und einer leichten Drehung des Blicks beim Anrücken
//    (Zusammenarbeit): die Linie ist EINE feste Strecke aus punkte(), der Punkt fährt mit der Verschiebung gleich weich mit. Muster: zus.
import { HZ, zeitVon, steigend, SHOP_SZ, SHOP_PUNKT, SST_SZ, BET_SZ, BET_PUNKT, KON_BZ, GES_BZ, WER_BZ, WER_B } from "./ablauf.js";
import { NW, MIG, SHOP, SST, GES, BET, WER, KON, LINIE, EROEFFNUNG, SCHMAL, TEMPO, WEICH, SLOMO, KRIECHEN, ANIM } from "./lage.js";
import Lenis from "./vendor/lenis.mjs";
import { ZUS_SZ } from "./ablauf.js";
import { ZUS } from "./lage.js";

const d = document, $ = (s, r = d) => r.querySelector(s);
const klein = matchMedia(`(max-width: ${SCHMAL}px)`);
const f = n => Math.round(n * 10) / 10, kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pos = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, r: r.right + scrollX }; };
const NS = "http://www.w3.org/2000/svg";
const summe = H => H.reduce((a, h) => a + h.weg, 0);
// Faktor auf den Scrollweg je Halt (lage.js TEMPO: standzeit, gedeckelt auf hoechstens Fensterhöhen je Bühne)
const dehnung = H => Math.min(TEMPO.standzeit, TEMPO.hoechstens / Math.max(.01, summe(H)));
// Aufbaustrecke einer Szene in Fensterhöhen (lage.js ANIM; hochkant und bei ANIM.an false keine: dann Aufbau wie vorher beim Anrücken)
const aufbauWeg = (id, k) => !ANIM.an || k ? 0 : Math.max(0, ANIM.szene[id] ?? ANIM.weg);
// Fenster [von, bis] des Aufbaus im Scrollstand: bei Aufbaustrecke ab dem Anschlag der Bühne über M.aufbau px, sonst wie vorher relativ zum Anschlag (X.aufbau von/bis in Fensterhöhen)
const aufbauFenster = (M, X) => M.aufbau > 0 ? [M.gTop, M.gTop + M.aufbau] : [M.gTop + X.aufbau.von * M.bh, M.gTop + X.aufbau.bis * M.bh];
// Ereignis eines Halts mit Ausklang (lage.js KRIECHEN.ausklang): statt linear von (a, va) bis (b, vb) und danach Ruhe bis e läuft es bis b + ausklang · (e − b), gegen Ende immer
// langsamer (1 − (1 − u)², ohne Knick in die Ruhe). Stützstellen [Scrollstand, Wert]; die letzte ist das neue Ende des Ereignisses.
function klang(a, va, b, vb, e) {
  const A = KRIECHEN.an ? KRIECHEN.ausklang : 0, b2 = b + A * Math.max(0, e - b - 2);
  if (b2 <= b + 1 || b <= a) return [[a, va], [b, vb]];
  const n = 10, out = [];
  for (let i = 0; i <= n; i++) { const u = i / n; out.push([a + (b2 - a) * u, va + (vb - va) * (1 - (1 - u) * (1 - u))]); }
  return out;
}
// Nähe zum Knoten, in der er leuchtet: so weit kommt der kriechende Punkt vor dem Knoten an (kriechen(), s.nah px)
const nah = s => Math.max(1, (s.nah || 0) + 1);
d.documentElement.classList.add("js");
let V = null;                                    // Maße der Seite (messen)

// ---------- Arten der Bühnen ----------
// region(h): Ausschnitt der Geräte in der Bühne (Bühnenpixel, Breitbild), zeit(h): Stützstellen Scrollstand → Zustand der 3D-Szene, weg(h, r): Weg der Linie in der Bühne
// ({ d: [Pfad je .b-linie], knoten: [[x, y]], exitX }), strecken(h, s0): Strecken der Linie ab dem Scrollstand s0, knoten(h): Knoten an den Geräten schalten.
// Halt und Text einer Bühne nach Namen (Werdegang, Zusammenarbeit, Kontakt: vorn steht der Halt vorspann); Unterkante des Vorspanns in Bühnenpixeln (Tafel und Bühne teilen die Rasterzelle)
const halt = (h, n) => h.M.halte.find(q => q.name === n);
const textVon = (h, n) => h.texte[h.cfg.halte.findIndex(q => q.name === n)];
const vorspannUnten = h => { const t = textVon(h, "vorspann"); return t ? t.offsetTop + t.offsetHeight : 0; };
const ART = {
  // Haus 1: Neue Website. Bodenlinie unten bündig unter dem untersten Text, Halt vor jedem Gerät, rechts hinunter.
  nw: {
    cfg: NW, bau: "neueWebsite",
    region(h) {
      const M = h.M, B = NW.buehne, bh = M.bh, br = h.buehne.getBoundingClientRect();
      // unterster Text: liegt er zu tief für die Linie, rücken die Texte hinauf
      const unten = () => Math.max(...h.texte.map(t => t.offsetTop + t.offsetHeight));
      h.texte.forEach(t => { t.style.top = ""; });
      const zuviel = unten() + B.luft - bh * (1 - B.unten);
      if (zuviel > 0) h.texte.forEach(t => { t.style.top = Math.max(bh * .03, t.offsetTop - zuviel) + "px"; });
      // rechte Kante der Schrift (nicht der Spalte)
      let tr = 0;
      for (const t of h.texte) { const rg = d.createRange(); rg.selectNodeContents(t); for (const r of rg.getClientRects()) if (r.width > 1) tr = Math.max(tr, r.right - br.left); }
      return { x0: tr + B.spalte, x1: M.BW - B.rechts, y0: bh * B.oben, y1: Math.min(bh * (1 - B.unten), unten() + B.luft), anker: "unten" };
    },
    zeit(h) { const M = h.M, [a0, a1] = aufbauFenster(M, NW); return [[a0, 0], [a1, 1]]; },
    weg(h, r) {
      const M = h.M;
      if (!h.szene) {                                                              // Ersatz ohne 3D: Bodenlinie unten im Ausschnitt
        const y = M.region.y1, xs = [.3, .62, .9].map(u => M.region.x0 + (M.region.x1 - M.region.x0) * u), quer = (y + 6 - r) + Math.PI * r / 2;
        const dd = `M${f(V.sL)},-6L${f(V.sL)},${f(y - r)}Q${f(V.sL)},${f(y)} ${f(V.sL + r)},${f(y)}L${f(V.exitX - r)},${f(y)}Q${f(V.exitX)},${f(y)} ${f(V.exitX)},${f(y + r)}L${f(V.exitX)},${f(M.bh + 30)}`;
        h.halte = xs.map(x => ({ x, y, l: quer + x - V.sL - r }));
        return { d: [dd], knoten: h.halte.map(q => [q.x, q.y]), exitX: V.exitX };
      }
      // der letzte Halt (Handy) muss frei vor der Abbiegung liegen: sonst rückt der Ausschnitt rechts ein und die Kamera wird neu gerechnet
      let w;
      for (let i = 0; i < 4; i++) {
        w = h.szene.weg(V.sL, V.exitX, r);
        const last = w.halte[w.halte.length - 1].x, frei = V.exitX - r - LINIE.frei - 6;
        if (last <= frei + .5) break;
        M.region.x1 -= last - frei + 1; h.szene.passen(M.BW, M.bh, M.region);
      }
      h.halte = w.halte;
      return { d: [w.d], knoten: w.halte.map(q => [q.x, q.y]), exitX: V.exitX };
    },
    // eine Strecke: Schiene, Bodenlinie mit Halt an jedem Gerät, solange sein Text steht (Halt i + 1 gehört zu Gerät i), rechts hinunter
    strecken(h, s0) {
      const M = h.M, H = NW.halt, l0 = h.weg.len[0], kn = [[s0, 0]];
      M.halte.slice(1).forEach((q, i) => { const l = h.halte[i].l; kn.push([q.a + q.w * H.an, l], [q.a + q.w * H.ab, l]); });
      kn.push([M.gBot - LINIE.hoehe * V.vh, l0]);
      return [{ el: h.pfade[0], len: l0, kn: steigend(kn), kugel: h.kugel }];
    },
    knoten(h) { const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i].classList.toggle("an", s.l >= q.l - nah(s))); }
  },
  // Haus 2: Modernisierung und Migration. Erster Halt vorspann (Überschrift und Einleitung, kein Vorlauf; der Verbinder quert im oberen Abstand des Abschnitts): der Röhrenmonitor klappt
  // daneben auf (MIG.vorspann.bau), A läuft in seinen Stecker (MIG.vorspann.dock). B in den Fuß des Flachbildschirms, D Brücke (blendet ein, wenn der Röhrenmonitor flach liegt), C hinaus.
  mig: {
    cfg: MIG, bau: "migration",
    region(h) { const M = h.M, B = MIG.buehne; return { x0: V.rand + B.links, x1: M.BW - B.rechts, y0: M.bh * B.oben, y1: M.bh * (1 - B.unten) }; },
    zeit(h) {
      const M = h.M, st = n => HZ.stops.find(s => s.name === n), E = MIG.ereignis, VS = MIG.vorspann;
      const zt = [], Ab = MIG.aufbau, au = u => M.gTop + M.aufbau * u;
      if (M.aufbau > 0) zt.push([au(Ab.spur[0]), st("satz").an], [au(Ab.spur[1]), st("satz").ru], [au(Ab.bau[0]), st("vorspann").an], [au(Ab.bau[1]), st("vorspann").ru]);   // Aufbaustrecke: Bastelspur, dann klappt der Röhrenmonitor auf
      else zt.push([M.gTop + MIG.ankunft.von * M.bh, st("satz").an], [M.gTop + MIG.ankunft.bis * M.bh, st("satz").ru]);
      M.ev = {};
      for (const q of M.halte) {
        if (q.name === "vorspann" && M.aufbau > 0) { M.ev.vorspann = { an: q.a, ru: q.a }; continue; }   // das Aufklappen lief schon in der Aufbaustrecke
        const [u0, u1] = q.name === "vorspann" ? VS.bau : [E.vor, E.nach], an = q.a + q.w * u0;
        const k = klang(an, st(q.name).an, q.a + q.w * u1, st(q.name).ru, q.e), ru = k[k.length - 1][0];   // Ereignis klingt in die Ruhe aus
        M.ev[q.name] = { an, ru }; zt.push(...k);
      }
      const v = M.halte.find(q => q.name === "vorspann"); M.dock = v ? v.a + v.w * VS.dock : M.ev.alt.an;
      return steigend(zt);
    },
    weg(h) {
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`, "M0,0", "M0,0", "M0,0"], knoten: [], exitX: V.sL };
      const w = h.szene.weg(V.sL, V.exitX, 22);
      return { d: [w.A, w.B, w.C, w.D], knoten: [w.docks.alt, w.docks.mit], exitX: w.exitX };
    },
    strecken(h, s0) {
      const M = h.M, ev = M.ev, L = h.weg.len, P = h.pfade, Br = MIG.bruecke, n = ev.neu, k = h.kugel;
      return [
        { el: P[0], len: L[0], kn: steigend([[s0, 0], [M.dock, L[0]]]), kugel: k, innen: true },
        { el: P[1], len: L[1], kn: steigend([[ev.alt.ru, 0], [ev.mit.an, L[1]]]), kugel: k, innen: true },
        { el: P[3], len: L[3], kn: steigend([[n.an + (n.ru - n.an) * Br[0], 0], [n.an + (n.ru - n.an) * Br[1], 1]]), blende: true },
        { el: P[2], len: L[2], kn: steigend([[n.ru, 0], [M.gBot - LINIE.hoehe * V.vh, L[2]]]), kugel: k }
      ];
    },
    knoten(h) { h.weg.knoten.forEach((c, j) => c.classList.toggle("an", h.str[j].l >= h.str[j].len - Math.max(.5, h.str[j].nah || 0))); }
  },
  // Haus 3: Shops. Erster Halt vorspann (Überschrift und Einleitung, wie nw wand; kein Vorlauf, der Verbinder quert im oberen Abstand des Abschnitts): die Kamera steht am Laptop, er baut
  // sich daneben auf, A läuft in ihn hinein. Dann fährt die Kamera von Halt zu Halt (laptop, palette, an den Hallen vorbei zur Terrasse), der Text steht rechts und nur, solange die Kamera steht. Die Linie in der Bühne
  // wird darum je Bild neu projiziert (vorher): A Schiene und Lauflinie bis in den Laptop, B aus dem Laptop bis ins Tor der mittleren Halle, C daneben heraus zur Terrasse und rechts hinaus.
  // Fortschritt: A in px (während A läuft, steht die Kamera), B und C als Bogenlänge im Raum (sie laufen während der Fahrten); C hinter dem Ende des Weges (Ausgang) wieder in px.
  shop: {
    cfg: SHOP, bau: "shops",
    region(h) {
      const M = h.M, B = SHOP.buehne, tl = Math.min(...h.texte.map(t => t.offsetLeft || M.BW));
      return { x0: V.rand + B.links, x1: tl - B.luft, y0: M.bh * B.oben, y1: M.bh * (1 - B.unten) };
    },
    // Scrollstand → szT (ablauf.js SHOP_SZ): Aufbau beim Anrücken, je Halt Ankunft, Ende des Ereignisses, Ende der Ruhe
    zeit(h) {
      const M = h.M, Hh = M.halte, P = SHOP.phase, Z = SHOP_SZ, at = (q, u) => q.a + q.w * u;
      const [a0, a1] = aufbauFenster(M, SHOP), zt = [[a0, Z.aufbau[0]], [a1, Z.aufbau[1]]];
      Hh.forEach((q, i) => { const n = q.name, z = Z[n]; zt.push(...klang(at(q, P[n][0]), z[1], at(q, P[n][1]), z[2], q.e), [q.e, z[3]]); });
      steigend(zt);
      M.inv = zt.map(([y, t]) => [t, y]);
      return zt;
    },
    weg(h, r) {
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`, "M0,0", "M0,0"], knoten: [], exitX: V.sL };
      h.wegS = h.szene.weg(V.sL, V.exitX, 22);
      const g = h.szene.linie(zeitVon(yh(h), h.M.zeit));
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
      const M = h.M, P = h.pfade, k = h.kugel;
      if (!h.szene) return [{ el: P[0], len: h.weg.len[0], kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, h.weg.len[0]]]), kugel: k }];
      const sv = t => zeitVon(t, M.inv), Z = SHOP_SZ, mk = h.wegS.marken;
      const lA = this.geo(h, (Z.laptop[0] + Z.laptop[1]) / 2).len[0];                    // Kamera am Halt laptop (steht, solange A läuft; A endet im Halt vorspann bei szT Z.laptop[1])
      const L = this.geo(h, zeitVon(yh(h), M.zeit)).len;                               // Pfade und Längen für den jetzigen Scrollstand
      const iB = SHOP_PUNKT.findIndex(q => q[1] === "laptop_aus"), jB = SHOP_PUNKT.findIndex(q => q[1] === "halle"), jC = SHOP_PUNKT.findIndex(q => q[1] === "halle_aus");
      // C: Bogenlänge ab halle_aus mit dem Punkt (ablauf.js SHOP_PUNKT), nach der Ruhe am Halt hallen bis ans Ende des Weges (mk.ende) und den Ausgang (mk.ende + 1)
      const kC = SHOP_PUNKT.slice(jC).map(([t, n]) => [sv(t), mk[n]]);
      kC.push([sv(Z.hallen[3]), kC[kC.length - 1][1]], [M.gBot - LINIE.hoehe * V.vh, mk.ende + 1]);
      return [
        { el: P[0], dyn: 0, len: L[0], kn: steigend([[s0, 0], [sv(Z.laptop[1]), lA]]), kugel: k, innen: true },
        { el: P[1], dyn: 1, len: L[1], kn: steigend(SHOP_PUNKT.slice(iB, jB + 1).map(([t, n]) => [sv(t), mk[n]])), kugel: k, innen: true },
        { el: P[2], dyn: 2, len: L[2], kn: steigend(kC), kugel: k }
      ];
    },
    // je Bild: Kamera folgt dem Scrollstand, die Linie wird neu projiziert (nur, wenn die Bühne nahe ist)
    vorher(h) {
      if (!h.szene || !h.M || !h.str.length) return;
      const y = yh(h); if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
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
    knoten(h) { if (!h.szene) return; h.weg.knoten.forEach((c, j) => c.classList.toggle("an", h.str[j].l >= h.str[j].len - Math.max(.5, h.str[j].nah || 0))); },
    // Text des Halts erst bei der Ankunft der Kamera (während einer Fahrt steht kein Text; lage.js SHOP.textVor: so viel vor der Ankunft blendet er schon ein)
    textBei(h, y, i) { const q = h.M.halte[i], an = SHOP.phase[q.name][0] - (SHOP.textVor[q.name] || 0); return i > 0 && y < q.a + q.w * an ? -1 : i; }
  },
  // Haus 4: Schnittstellen. Die Modelle stehen als Fries über den Texten (Texte darunter links). Erster Halt vorspann (Überschrift und Zeile unter dem Fries, kein Vorlauf, wie shop):
  // das erste Brett baut sich darüber auf, A läuft in den Fuß des Website-Bildschirms. Feste Kamera; zwischen erp und wbg gleitet das Bild als Ganzes von Lage 1 (erstes Brett,
  // hoch im Bild) zu Lage 2 (zweites Brett, eigener Maßstab): Bildausschnitt der Kamera (buehne3d.js lage) und die Ebene der Bühnenlinie (Pfade, Knoten, Schilder; hier per transform)
  // rücken gleich, die Pfade selbst bleiben fest. Strich, Punkt und Knoten werden gegen den Maßstab gerechnet (--sk), damit sie so stark bleiben wie die Linie der Seite.
  // A Schiene von oben links in den Fuß des Website-Bildschirms, B vorn hinaus auf die Bodenlinie, Halt vor der Warenwirtschaft, mit der Verschiebung zum Fuß des Portals, C vor die Login-Tafel und rechts hinaus.
  sst: {
    cfg: SST, bau: "schnittstellen",
    region(h) {
      const M = h.M, B = SST.buehne, y1 = Math.round(M.bh * (1 - B.unten));
      h.texte.forEach(t => { t.style.top = y1 + B.luft + "px"; });                  // Texte unter der Bodenlinie
      return { x0: V.rand + B.links, x1: M.BW - B.rechts, y0: M.bh * B.oben, y1, aus: V.exitX - LINIE.radius - LINIE.frei - 40 };
    },
    // Scrollstand → szT (ablauf.js SST_SZ): Aufbau beim Anrücken, je Halt Ankunft, Ende des Ereignisses, Ende der Ruhe
    zeit(h) {
      const M = h.M, P = SST.phase, Z = SST_SZ, at = (q, u) => q.a + q.w * u;
      const [a0, a1] = aufbauFenster(M, SST), zt = [[a0, Z.aufbau[0]], [a1, Z.aufbau[1]]];
      M.halte.forEach(q => { const n = q.name, z = Z[n]; zt.push(...klang(at(q, P[n][0]), z[1], at(q, P[n][1]), z[2], q.e), [q.e, z[3]]); });
      steigend(zt);
      M.inv = zt.map(([y, t]) => [t, y]);
      return zt;
    },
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
      const [L1] = h.szene.lagen, iW = h.M.halte.findIndex(q => q.name === "wbg"), y1 = h.M.region.y1;
      h.texte.forEach((t, i) => { t.style.top = Math.round(y1 + (i < iW ? L1.y : 0) + SST.buehne.luft) + "px"; });
      return { d: [w.A, w.B, w.C], knoten: w.knoten, exitX: w.exitX };
    },
    strecken(h, s0) {
      const M = h.M, P = h.pfade, k = h.kugel, L = h.weg.len;
      if (!h.szene) return [{ el: P[0], len: L[0], kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, L[0]]]), kugel: k }];
      const sv = t => zeitVon(t, M.inv), Z = SST_SZ, w = h.wegS, sm = u => u * u * (3 - 2 * u);
      // B: vor die Warenwirtschaft, dort warten, dann mit der Verschiebung des Bildes (gleich weich) bis in den Fuß des Portals
      const kB = [[sv(Z.erp[0]), 0], [sv(Z.erp[1]), w.lErp], [sv(Z.wbg[0]), w.lErp]];
      for (let i = 1; i <= 10; i++) kB.push([sv(Z.wbg[0] + (Z.wbg[1] - Z.wbg[0]) * i / 10), w.lErp + (L[1] - w.lErp) * sm(i / 10)]);
      return [
        { el: P[0], len: L[0], kn: steigend([[s0, 0], [sv(Z.vorspann[2]), L[0]]]), kugel: k, innen: true },      // A endet im Halt vorspann (der Punkt ist im Fuß)
        { el: P[1], len: L[1], kn: steigend(kB), kugel: k, innen: true },
        { el: P[2], len: L[2], kn: steigend([[sv(Z.login[0]), 0], [sv(Z.login[1]), w.lLogin], [sv(Z.login[3]), w.lLogin], [M.gBot - LINIE.hoehe * V.vh, L[2]]]), kugel: k }
      ];
    },
    // Knoten: Fuß des Website-Bildschirms, Halt vor der Warenwirtschaft, Fuß des Portals, Halt vor der Login-Tafel
    knoten(h) {
      if (!h.szene) return;
      const [A, B, C] = h.str, K = h.weg.knoten, w = h.wegS;
      [A.l >= A.len - .5, B.l >= w.lErp - nah(B), B.l >= B.len - .5, C.l >= w.lLogin - nah(C)].forEach((an, j) => K[j] && K[j].classList.toggle("an", an));
    },
    // je Bild: Ebene der Linie mit dem Bild verschieben, Schilder mit den Geräten zeigen (nur, wenn die Bühne nahe ist)
    vorher(h) {
      if (!h.szene || !h.M) return;
      const y = yh(h); if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const t = zeitVon(y, h.M.zeit), g = h.szene.lage(t), b = h.szene.bAt(t), sk = g.k.toFixed(4), p = f(g.x) + "," + f(g.y) + "," + sk;
      if (p !== h.pan) {
        h.pan = p; const st = h.svg.style;
        st.transformOrigin = "0 0"; st.transform = `translate(${f(g.x)}px,${f(g.y)}px) scale(${sk})`; st.setProperty("--sk", sk);
        h.kugel.setAttribute("r", f(7 / g.k)); h.weg.knoten.forEach(c => c.setAttribute("r", f(5 / g.k)));
      }
      for (const q of h.schilder || []) { const an = b >= q.on; if (an !== q.an) { q.an = an; q.el.classList.toggle("an", an); } }
    },
    // Text eines Halts erst bei der Ankunft (in der Verschiebung steht kein Text)
    textBei(h, y, i) { const q = h.M.halte[i], an = SST.phase[q.name][0]; return i > 0 && y < q.a + q.w * (an - .05) ? -1 : i; }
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
    // Scrollstand → b (ablauf.js GES_BZ): Aufbau beim Anrücken, je Halt das Ereignis (b läuft vom Wert des vorigen Halts zu seinem), dazwischen steht das Bild
    zeit(h) {
      const M = h.M, P = GES.phase, Z = GES_BZ;
      const [a0, a1] = aufbauFenster(M, GES), zt = [[a0, 0], [a1, Z.aufbau]];
      let vor = Z.aufbau;
      for (const q of M.halte) {
        const ph = P[q.name], e = ph.ev; if (!e) continue;
        zt.push(...klang(q.a + q.w * e[0], vor, q.a + q.w * e[1], Z[q.name], ph.ab ? q.a + q.w * ph.ab : q.e)); vor = Z[q.name];   // Ereignis klingt bis zum Aufbruch aus
      }
      return steigend(zt);
    },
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
    // Halt i: der Punkt kommt bei an unter der Tafel an und steht bis zum Ende des Halts (plakat: bis ab), danach rechts hinunter und hinaus
    strecken(h, s0) {
      const M = h.M, P = GES.phase, l0 = h.weg.len[0], kn = [[s0, 0]];
      if (!h.szene) return [{ el: h.pfade[0], len: l0, kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, l0]]), kugel: h.kugel }];
      const j0 = M.halte[0].name === "vorspann" ? 1 : 0;                              // vorspann und staffelei: derselbe Halt der Ablage
      M.halte.forEach((q, i) => { const ph = P[q.name], l = h.halte[Math.max(0, i - j0)].l; kn.push([q.a + q.w * ph.an, l], [ph.ab ? q.a + q.w * ph.ab : q.e, l]); });
      kn.push([M.gBot - LINIE.hoehe * V.vh, l0]);
      return [{ el: h.pfade[0], len: l0, kn: steigend(kn), kugel: h.kugel }];
    },
    knoten(h) { if (!h.szene) return; const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i] && h.weg.knoten[i].classList.toggle("an", s.l >= q.l - nah(s))); }
  },
  // Haus 5: Betreuung. Der Text steht links, die Kamera fährt von Motiv zu Motiv (Bildschirm, Uhr, Kalender, Schildchen; Muster shop), jedes Motiv füllt den Ausschnitt rechts der Textspalte. Die Linie wird je Bild neu projiziert (vorher): A Schiene und Bodenlinie in den Fuß des Bildschirms, B in den Fuß der Uhr, C in den Fuß
  // des Kalenders, D vor die Schildchen, E rechts hinaus. A und E in px (die Kamera steht, solange sie laufen), B bis D als Bogenlänge im Raum (sie laufen während der Fahrten).
  // Die Namen der Belege stehen als HTML (.belege li im Text beleg) rechts neben den Schildchen, Lage aus der Kamera des Halts beleg, Zeit aus b.
  // Erster Halt vorspann (Überschrift und Zeile, wie shop; kein Vorlauf, der Verbinder quert im oberen Abstand des Abschnitts): die Kamera steht am Bildschirm, er baut sich daneben auf,
  // A läuft in seinen Fuß (A endet im Halt vorspann bei szT BET_SZ.titel[1]).
  // Links der Schiene zeichnet die Bühne nichts (buehne3d.js linie: die Bodenlinie beginnt an der Ecke der Schiene, Knoten dort sind aus).
  bet: {
    cfg: BET, bau: "betreuung",
    region(h) {
      const M = h.M, B = BET.buehne, y1 = Math.round(M.bh * (1 - B.unten));
      const rechts = Math.max(...h.texte.map(t => t.offsetLeft + t.offsetWidth));
      return { x0: rechts + B.spalte, x1: M.BW - B.rechts, y0: M.bh * B.oben, y1 };
    },
    // Scrollstand → szT (ablauf.js BET_SZ): Aufbau beim Anrücken, je Halt Ankunft, Ende des Ereignisses, Ende der Ruhe
    zeit(h) {
      const M = h.M, P = BET.phase, Z = BET_SZ, at = (q, u) => q.a + q.w * u;
      const [a0, a1] = aufbauFenster(M, BET), zt = [[a0, Z.aufbau[0]], [a1, Z.aufbau[1]]];
      M.halte.forEach(q => { const n = q.name, z = Z[n]; zt.push(...klang(at(q, P[n][0]), z[1], at(q, P[n][1]), z[2], q.e), [q.e, z[3]]); });
      steigend(zt);
      M.inv = zt.map(([y, t]) => [t, y]);
      return zt;
    },
    weg(h, r) {
      if (!h.szene) return { d: [`M${f(V.sL)},-6L${f(V.sL)},${f(h.M.bh + 30)}`], knoten: [], exitX: V.sL };
      h.wegS = h.szene.weg(V.sL, V.exitX, 22);
      this.belege(h);
      const g = h.szene.linie(zeitVon(yh(h), h.M.zeit));
      // Ausgang: wie ihn die Kamera am letzten Halt zeigt (dort läuft E hinaus)
      return { d: [g.A, g.B, g.C, g.D, g.E], knoten: g.knoten, exitX: h.szene.linie(BET_SZ.beleg[3]).exitX };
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
      const M = h.M, P = h.pfade, k = h.kugel;
      if (!h.szene) return [{ el: P[0], len: h.weg.len[0], kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, h.weg.len[0]]]), kugel: k }];
      const sv = t => zeitVon(t, M.inv), Z = BET_SZ, mk = h.wegS.marken;
      // Marken des Punktes von a bis b (ablauf.js BET_PUNKT) als Scrollmarken [scrollY, Bogenlänge]
      const folge = (a, b) => { const i = BET_PUNKT.findIndex(q => q[1] === a), j = BET_PUNKT.findIndex(q => q[1] === b); return steigend(BET_PUNKT.slice(i, j + 1).map(([t, n]) => [sv(t), mk[n]])); };
      const lA = this.geo(h, Z.titel[1]).len[0];                                          // Kamera am Halt titel (steht, solange A läuft)
      const lE = this.geo(h, Z.beleg[3]).len[4];                                          // Kamera am Halt beleg (steht, solange E läuft)
      const L = this.geo(h, zeitVon(yh(h), M.zeit)).len;                                // Pfade und Längen für den jetzigen Scrollstand
      return [
        { el: P[0], dyn: 0, len: L[0], kn: steigend([[s0, 0], [sv(Z.titel[1]), lA]]), kugel: k, innen: true },
        { el: P[1], dyn: 1, bogen: true, len: L[1], kn: folge("monitor_aus", "uhr_in"), kugel: k, innen: true },
        { el: P[2], dyn: 2, bogen: true, len: L[2], kn: folge("uhr_aus", "kal_in"), kugel: k, innen: true },
        { el: P[3], dyn: 3, bogen: true, len: L[3], kn: folge("kal_aus", "beleg"), kugel: k },
        { el: P[4], dyn: 4, len: L[4], kn: steigend([[sv(Z.beleg[3]), 0], [M.gBot - LINIE.hoehe * V.vh, lE]]), kugel: k }
      ];
    },
    // je Bild: Kamera folgt dem Scrollstand, die Linie wird neu projiziert, die Namen der Belege erscheinen mit ihren Fotos (nur, wenn die Bühne nahe ist)
    vorher(h) {
      if (!h.szene || !h.M || !h.str.length) return;
      const y = yh(h); if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const t = zeitVon(y, h.M.zeit), b = h.szene.bAt(t);
      for (const q of h.belegeLi || []) { const an = b >= q.on; if (an !== q.an) { q.an = an; q.el.classList.toggle("an", an); } }
      if (h.geo && h.geo.t === t) return;
      const G = this.geo(h, t);
      h.str.forEach((s, i) => { s.len = G.len[i]; s.ist = -2; });
      G.g.knoten.forEach((p, j) => { const c = h.weg.knoten[j]; if (c) { c.setAttribute("cx", f(p[0])); c.setAttribute("cy", f(p[1])); c.style.display = p[0] < V.sL + LINIE.radius ? "none" : ""; } });
    },
    // gezeichnete Länge einer Strecke aus ihrem Fortschritt v (A, E: px; B, C, D: Bogenlänge im Raum)
    laenge(h, s, v) { return s.bogen ? h.geo.g.len[s.dyn](v) : Math.min(v, s.len); },
    knoten(h) { if (!h.szene) return; h.weg.knoten.forEach((c, j) => c.classList.toggle("an", h.str[j].l >= h.str[j].len - Math.max(.5, h.str[j].nah || 0))); },
    // Text des Halts erst bei der Ankunft der Kamera (während einer Fahrt steht kein Text)
    textBei(h, y, i) { const q = h.M.halte[i], an = BET.phase[q.name][0]; return i > 0 && y < q.a + q.w * (an - .05) ? -1 : i; }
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
    // Scrollstand → szT (ablauf.js WER): Aufbau −10 … 0, Halt i von 10 · i bis 10 · i + 10 (Halt 0 vorspann; der Aufbau endet in ihm, steigend hält die Stützstellen aufsteigend)
    zeit(h) {
      const M = h.M, [a0, a1] = aufbauFenster(M, WER), zt = [[a0, -10], [a1, 0]];
      M.halte.forEach((q, i) => zt.push([q.a, 10 * i], [q.e, 10 * i + 10]));
      return steigend(zt);
    },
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
    // vorspann: der Punkt steht bei an am Fuß der Setzstufe 1. Stufe i: der Punkt klettert die Setzstufe hinauf, kommt bei an vor dem Zeichen an und steht bis zum Ende des Halts
    // (stufe5: bis ab), danach über die oberste Trittfläche hinaus
    strecken(h, s0) {
      const M = h.M, P = WER.phase, l0 = h.weg.len[0], kn = [[s0, 0]];
      if (!h.szene) return [{ el: h.pfade[0], len: l0, kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, l0]]), kugel: h.kugel }];
      const v = halt(h, "vorspann"); if (v) kn.push([v.a + v.w * P.vorspann.an, h.lFuss], [v.e, h.lFuss]);
      M.halte.filter(q => q !== v).forEach((q, i) => { const ph = P[q.name], l = h.halte[i].l; kn.push([q.a + q.w * ph.an, l], [ph.ab ? q.a + q.w * ph.ab : q.e, l]); });
      kn.push([M.gBot - LINIE.hoehe * V.vh, l0]);
      return [{ el: h.pfade[0], len: l0, kn: steigend(kn), kugel: h.kugel }];
    },
    // Knoten vor den Zeichen; ein Knoten erscheint erst, wenn seine Stufe steht (sonst hinge er beim Aufbau in der Luft)
    knoten(h) {
      if (!h.szene) return;
      const s = h.str[0], b = zeitVon(zeitVon(yh(h), h.M.zeit), WER_B);
      h.halte.forEach((q, i) => { const c = h.weg.knoten[i]; if (!c) return; c.classList.toggle("an", s.l >= q.l - nah(s)); c.style.display = b >= WER_BZ.B0 + (i + 1) * WER_BZ.S - .01 ? "" : "none"; });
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
    // Scrollstand → szT (ablauf.js ZUS_SZ): Aufbau beim Anrücken, je Halt Ankunft, Ende des Ereignisses, Ende der Ruhe
    zeit(h) {
      const M = h.M, P = ZUS.phase, Z = ZUS_SZ, at = (q, u) => q.a + q.w * u;
      const [a0, a1] = aufbauFenster(M, ZUS), zt = [[a0, Z.aufbau[0]], [a1, Z.aufbau[1]]];
      M.halte.forEach(q => { const n = q.name, z = Z[n]; zt.push(...klang(at(q, P[n][0]), z[1], at(q, P[n][1]), z[2], q.e), [q.e, z[3]]); });
      steigend(zt);
      M.inv = zt.map(([y, t]) => [t, y]);
      return zt;
    },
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
    // Halt vorspann: der Punkt kommt vor dem Tor an (szT ZUS_SZ.band[1] = Ende des Laufs im Vorspann), band: dort steht er; agentur: mit der Verschiebung des Bildes (gleich weich) an den ersten Platz; unternehmen, team: zum Platz; danach rechts hinaus (ZUS.phase.ab)
    strecken(h, s0) {
      const M = h.M, l0 = h.weg.len[0], k = h.kugel;
      if (!h.szene) return [{ el: h.pfade[0], len: l0, kn: steigend([[s0, 0], [M.gBot - LINIE.hoehe * V.vh, l0]]), kugel: k }];
      const sv = t => zeitVon(t, M.inv), Z = ZUS_SZ, L = h.halte.map(q => q.l), sm = u => u * u * (3 - 2 * u);
      const kn = [[s0, 0], [sv(Z.band[1]), L[0]], [sv(Z.agentur[0]), L[0]]];
      for (let i = 1; i <= 10; i++) kn.push([sv(Z.agentur[0] + (Z.agentur[1] - Z.agentur[0]) * i / 10), L[0] + (L[1] - L[0]) * sm(i / 10)]);
      kn.push([sv(Z.unternehmen[0]), L[1]], [sv(Z.unternehmen[1]), L[2]], [sv(Z.team[0]), L[2]], [sv(Z.team[1]), L[3]]);
      const q = halt(h, "team");
      kn.push([q.a + q.w * ZUS.phase.ab, L[3]], [M.gBot - LINIE.hoehe * V.vh, l0]);
      return [{ el: h.pfade[0], len: l0, kn: steigend(kn), kugel: k }];
    },
    knoten(h) { if (!h.szene) return; const s = h.str[0]; h.halte.forEach((q, i) => h.weg.knoten[i] && h.weg.knoten[i].classList.toggle("an", s.l >= q.l - nah(s))); },
    // je Bild: dieselbe Abbildung wie der Bildausschnitt der Kamera auf die Ebene der Linie (nur, wenn die Bühne nahe ist); Punkt, Knoten und Strich behalten ihre Größe (--s, stil.css)
    vorher(h) {
      if (!h.szene || !h.M) return;
      const y = yh(h); if (h.M.gTop - y > 2 * V.vh || y - h.M.gBot > V.vh) return;
      const A = h.szene.ansicht(zeitVon(y, h.M.zeit)), s = Math.round(A.s * 1e4) / 1e4, tr = `translate(${f(-A.P[0])}px,${f(-A.P[1])}px) scale(${s})`;
      if (tr === h.pan) return;
      h.pan = tr; h.svg.style.transform = tr; h.svg.style.setProperty("--s", s);
      h.kugel.setAttribute("r", f(7 / s)); for (const c of h.knotenG.children) c.setAttribute("r", f(5 / s));
    },
    // Text agentur erst, wenn das Bild am Tisch steht (während der Verschiebung steht kein Text)
    textBei(h, y, i) { const q = h.M.halte[i]; return q.name === "agentur" && y < q.a + q.w * (ZUS.phase.agentur[0] - .05) ? -1 : i; }
  },
  // Haus 9: Kontakt (letzte Szene). Feste Kamera, die Tafel mit der Klappkarte über die ganze Breite. Überschrift und Satz (Text karte) und Kontaktwege (Text wege) liegen als HTML auf den
  // beiden Hälften der Karte (Lage aus der Projektion der Kartenecken, Schriftgröße über --s = Bildpunkte je Entwurfs-px). A: Schiene von oben, am Boden zum linken Pfosten, davor hinauf und
  // auf der Höhe des Schlusspunkts in den linken Kartenrand (dort steckt der Punkt: er ist dann der rote Schlusspunkt hinter „geht“, .schlusspunkt). B: oben über dem Schlusspunkt aus der Karte,
  // im Rand der Tafel nach rechts, vor dem rechten Pfosten hinunter, am Boden rechts hinaus und hinunter; danach schließt der Verbinder den Kreis am Namen (verbinder, .schluss .ziel).
  // Erster Halt vorspann (Überschrift und Zeile links oben, die Tafel darunter; kein Vorlauf): die Tafel baut sich auf, A läuft bis an den Fuß des linken Pfostens und steigt im Halt karte hinauf.
  kon: {
    cfg: KON, bau: "kontakt",
    region(h) {
      const M = h.M, B = KON.buehne;
      return { x0: V.sL + LINIE.radius + B.innen, x1: V.exitX - LINIE.radius - B.innen, y0: Math.max(M.bh * B.oben, vorspannUnten(h) + B.luftV), y1: M.bh * (1 - B.unten) };
    },
    // Scrollstand → b (ablauf.js KON_BZ): Aufbau (die Tafel steht auf, das Blatt klappt zu; fertig im Halt vorspann), am Halt karte klappt die Karte auf
    zeit(h) {
      const M = h.M, P = KON.phase.karte, Z = KON_BZ, q = halt(h, "karte"), at = u => q.a + q.w * u;
      const [a0, a1] = aufbauFenster(M, KON);
      return steigend([[a0, 0], [a1, Z.eingang], [at(P.auf[0]), Z.eingang], [at(P.auf[1]), Z.offen]]);
    },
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
    // A bis an den Fuß des linken Pfostens (Halt vorspann), dann hinauf bis in den Kartenrand (der Punkt steckt), B ab dem Halt wege: bis zum Ende des Halts am Boden rechts, danach mit der Bühne hinaus
    strecken(h, s0) {
      const M = h.M, Pp = h.pfade, k = h.kugel, L = h.weg.len, ende = M.gBot - LINIE.hoehe * V.vh;
      if (!h.szene) return [{ el: Pp[0], len: L[0], kn: steigend([[s0, 0], [ende, L[0]]]), kugel: k }];
      const qv = halt(h, "vorspann"), q0 = halt(h, "karte"), q1 = halt(h, "wege"), P = KON.phase, lb = Math.min(L[1] - 1, h.lBBoden);
      return [
        { el: Pp[0], len: L[0], kn: steigend([[s0, 0], [qv.a + qv.w * P.vorspann.an, h.lFuss], [qv.e, h.lFuss], [q0.a + q0.w * P.karte.an, L[0]]]), kugel: k, innen: true },
        { el: Pp[1], len: L[1], kn: steigend([[q1.a + q1.w * P.wege.los, 0], [q1.e, lb], [ende, L[1]]]), kugel: k }
      ];
    },
    // Knoten am Kartenrand (A steckt) und oben an der Karte (B tritt aus); der Schlusspunkt hinter „geht“ steht, solange der Punkt in der Karte ist
    knoten(h) {
      if (!h.szene) return;
      const [A, B] = h.str, K = h.weg.knoten, steckt = A.l >= A.len - .5, raus = yh(h) >= B.kn[0][0], drin = steckt && !raus;
      if (K[0]) K[0].classList.toggle("an", steckt);
      if (K[1]) { K[1].classList.toggle("an", raus); K[1].style.display = textVon(h, "karte").classList.contains("an") ? "" : "none"; }   // erst an der offenen Karte
      if (h.punktK && drin !== h.punktAn) { h.punktAn = drin; h.punktK.classList.toggle("an", drin); }
    },
    // Vorspann bis zum Ende seines Halts; Überschrift und Satz, sobald die Karte offen ist; die Kontaktwege kommen am Halt wege dazu (beide bleiben stehen). Je Text in der Reihenfolge von h.texte
    texteAn(h, y) {
      const P = KON.phase, an = { vorspann: q => y < q.e, karte: q => y >= q.a + q.w * P.karte.text, wege: q => y >= q.a + q.w * P.wege.text };
      return h.M.halte.map(q => an[q.name](q));
    }
  }
};

// ---------- Häuser (in der Reihenfolge der Seite) ----------
function mkHaus(sec) {
  const art = ART[sec.dataset.haus], cfg = art.cfg, gang = $(".gang", sec), buehne = $(".buehne", sec), svg = $(".b-faden", sec);
  const texte = cfg.halte.map(h => $(`.text[data-halt="${h.name}"]`, sec));
  texte.forEach((t, i) => t.style.setProperty("--oben", cfg.halte[i].oben * 100 + "%"));
  return { sec, id: sec.dataset.haus, art, gang, buehne, tafel: $(".tafel", sec), ver: 0, svg, texte, cfg, vorlauf: $(".vorlauf", sec), pfade: [...svg.querySelectorAll(".b-linie")], knotenG: $(".b-knoten", svg), kugel: $(".b-kugel", svg),
    szene: null, laedt: false, M: null, weg: null, str: [], aktiv: -2, sicht: false, key: "", yB: undefined, drin: false };
}
const HAEUSER = [...d.querySelectorAll("section.haus[data-haus]")].map(mkHaus);
// Eröffnung: der Schreibtisch im Feld .tisch unter dem Namen (kein Haus: keine Bühne, kein Halt, keine Linie in einer Bühne; die Linie fliegt als Flug der Seite an ihm vorbei)
const ER = { feld: $(".kopf .tisch"), szene: null, laedt: null, fehler: false, M: null, t0: 0, sicht: false, key: "", p: null, tz: 0, laeuft: false };
const EA = EROEFFNUNG.aufbau, ED = EROEFFNUNG.drehung;
const sanft = x => { x = kl(x); return x * x * (3 - 2 * x); };
// Drehung zum Scrollstand y (0 = schräg von oben, 1 = fast frontal) und Bauzustand b (Zeit seit dem Laden oder Scrollweg, je nachdem, was weiter ist)
const erDreh = y => sanft((y / V.vh - ED.von) / (ED.bis - ED.von));
// Bauzustand: Skizze in der Zeit (EA.skizze), der Rest am Scrollweg; hoch gescrollt baut er sich bis zur Skizze wieder ab.
// Der Scrollteil folgt dem Scrollstand höchstens so schnell, dass der ganze Aufbau EA.mindest Sekunden dauert: wer zügig scrollt, sieht ihn trotzdem in Ruhe (auch rückwärts).
const erZustand = (jetzt, y) => {
  const zt = ER.t0 < 0 ? 1 : ER.t0 ? sanft((jetzt - ER.t0) / (EA.dauer * 1000)) : 0, ziel = kl(y / (EA.scroll * V.vh));
  const dt = ER.tz ? Math.min(.1, (jetzt - ER.tz) / 1000) : 0, schritt = EA.mindest > 0 ? dt / EA.mindest : Infinity; ER.tz = jetzt;
  if (ER.p === null) ER.p = ziel;                                              // beim Laden tiefer in der Seite: gleich im passenden Zustand
  ER.p += Math.max(-schritt, Math.min(schritt, ziel - ER.p)); ER.laeuft = Math.abs(ziel - ER.p) > 1e-4;
  return { b: EA.b[0] + (EA.b[1] - EA.b[0]) * (EA.skizze * zt + (1 - EA.skizze) * sanft(ER.p)), u: erDreh(y) };
};

// ---------- Slomo (lage.js SLOMO) ----------
// Strecke [a, b] mittig um die Sticky-Strecke [top, top + S]: dort läuft die Bühne mit k statt fest; je eine Rampe (Länge R) ohne Knick in der Geschwindigkeit.
// Länge S / (1 − k) + R, damit der verlorene Weg genau S ist und die Bühne danach wieder genau dort steht, wo sticky sie lässt.
function slomo(top, S, bh) {
  if (!SLOMO.an || S < 1) return null;
  const k = SLOMO.k, R = Math.min(SLOMO.rampe * bh, S / (1 - k)), L = S / (1 - k) + R, a = top + S / 2 - L / 2;
  return { a, b: a + L, R, k, S, top };
}
// verlorener Weg bis y (0 vor, S nach der Slomo): Oberkante der Bühne in der Seite = top + verloren(y). Geschwindigkeit der Bühne im Fenster: −1 + (1 − k) · w, w weich 0 → 1 → 0.
function verloren(F, y) {
  if (y <= F.a) return 0;
  if (y >= F.b) return F.S;
  const R = F.R, ram = x => R * (x * x * x - x * x * x * x / 2);                 // Integral von smoothstep über die Rampe
  const w = y < F.a + R ? ram((y - F.a) / R) : y > F.b - R ? F.b - F.a - R - ram((F.b - y) / R) : R / 2 + (y - F.a - R);
  return (1 - F.k) * w;
}
// Oberkante der Bühne in der Seite und Versatz gegen die Sticky-Lage beim Scrollstand y
const bTop = (h, y) => { const M = h.M; return M.gTop + (M.slomo ? verloren(M.slomo, y) : kl(y - M.gTop, 0, M.gBot - M.gTop - M.bh)); };
const versatz = (h, y) => { const F = h.M && h.M.slomo; return F ? verloren(F, y) - kl(y - F.top, 0, F.S) : 0; };
// Tafel und Bühne verschieben: am echten Scrollstand wie sticky selbst (sonst ein Knick an der Sticky-Kante); Animationen bleiben am geglätteten yS.
// 3D (zeichne3d) und die Bildschirme folgen über getBoundingClientRect der Bühne von selbst.
function schieben() {
  const y = scrollY;
  for (const h of HAEUSER) {
    if (!h.M) continue;
    const t = Math.round(versatz(h, y) * 10) / 10;
    if (t === h.ver) continue;
    h.ver = t; const tr = t ? `translate3d(0,${t}px,0)` : "";
    h.buehne.style.transform = tr; if (h.tafel) h.tafel.style.transform = tr;
  }
}

// ---------- Messen ----------
function messen() {
  const vh = innerHeight, W = d.documentElement.clientWidth, k = klein.matches;
  for (const h of HAEUSER) {
    // Sticky-Länge = Aufbaustrecke + Halte (lage.js ANIM, TEMPO)
    const bh = h.buehne.offsetHeight || vh, sum = aufbauWeg(h.id, k) + summe(h.cfg.halte) * dehnung(h.cfg.halte);
    h.gang.style.setProperty("--gang", Math.round(bh * (1 + sum)) + "px");
  }
  const rand = pos($(".kern .lande")).x, sL = rand - Math.min(LINIE.rand, rand * .5);
  V = { vh, W, k, sL, rand, exitX: W - sL };
  for (const h of HAEUSER) {
    const g = pos(h.gang), bh = h.buehne.offsetHeight || vh, BW = h.buehne.clientWidth || W;
    const A = aufbauWeg(h.id, k); let c = A; const fk = dehnung(h.cfg.halte);     // die Halte beginnen nach der Aufbaustrecke
    const halte = h.cfg.halte.map(q => { const a = g.y + c * bh, w = q.weg * fk; c += w; return { name: q.name, a, e: g.y + c * bh, w: w * bh }; });
    // aufbau: Aufbaustrecke (px) ab dem Anschlag der Bühne, sticky: Scrollstand, bei dem die Bühne wieder abrückt, tempo: Höchsttempo des nachgeführten Scrollstands der Bühne (px je Sekunde)
    h.M = { gTop: g.y, gBot: g.y + g.h, bh, BW, halte, aufbau: A * bh, sticky: g.y + g.h - bh, tempo: A * bh / Math.max(.1, ANIM.mindest) };
    h.M.slomo = slomo(g.y, Math.max(0, g.h - bh), bh);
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
  if (h.szene) h.szene.passen(M.BW, M.bh, M.region);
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
// Wie weit eine Bühne gerade gegen ihre Lage ohne Slomo in der Seite verschoben ist (px, + tiefer): am Eingang gegen die Oberkante des Gangs (ende = false), am Ausgang
// gegen die Lage unten im Gang (ende = true). Die Linie in der Bühne (auch mit Kamerafahrt oder Pan) bleibt dabei, wie sie ist; Verbinder und Bühnenlinie treffen sich wie ohne Slomo.
const bVersatz = (h, ende) => { const M = h.M; return bTop(h, scrollY) - (ende ? M.gBot - M.bh : M.gTop); };
// Wo der Anfang der Bühnenlinie gegen seine Ruhelage (V.sL, −6) steht: Pan (sst, zus) oder Kamerafahrt (shop, bet) rücken die Schiene mitten in der Szene weg.
// Dann zieht sich das Ende des Verbinders mit zurück (höher: um so viel; seitlich weg: bis über den Fensterrand); ohne Slomo lag es zu der Zeit über dem Fenster,
// mit Slomo stünde sonst ein Stummel über der Bühne.
function anfangWeg(h) {
  const s = h.str[0]; if (!s) return { x: 0, y: 0 };
  const p = s.el.getPointAtLength(0), tr = h.svg.style.transform;
  let y = p.y;
  if (tr && tr !== "none") { if (h.trS !== tr) { h.trS = tr; h.trM = new DOMMatrix(tr); } y = h.trM.b * p.x + h.trM.d * p.y + h.trM.f; }
  const x = tr && tr !== "none" ? h.trM.a * p.x + h.trM.c * p.y + h.trM.e : p.x;
  return { x: x - V.sL, y: y + 6 };
}
// Slomo an den Bühnengrenzen: steht eine Bühne tiefer oder höher als sticky (Versatz ≠ 0), wandern Anfang bzw. Ende des Verbinders mit (die erste bzw. letzte Gerade wird länger),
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

// ---------- Punkt kriecht durch die Knoten (lage.js KRIECHEN) ----------
// Jede Strecke hat Scrollmarken kn [Scrollstand, Länge]. Bisher stand der Punkt an einem Knoten, solange mehrere Marken dieselbe Länge hatten (Halt). kriechen() macht daraus eine
// langsame Fahrt: Ankunft px vor dem Knoten, Abfahrt px dahinter (je nach Fahrttempo davor/danach, gedeckelt), lauf() legt eine monotone weiche Kurve durch die Marken
// (Fritsch-Carlson), ohne Knick in der Geschwindigkeit. Wo der Punkt sichtbar am Ende einer Strecke wartet, bis die nächste beginnt (Betreuung: vor den Schildchen),
// kriecht er bis zu ihrem Anfang in das Ende hinein. Im Gerät (innen, am Ende der Strecke) ruht er weiter: dort ist er der Zeiger im Bildschirm bzw. steckt.
function kriechen() {
  const K = KRIECHEN;
  for (const s of STR) { s.m = null; s.nah = 0; }
  if (!K.an) return;
  // gezeichnete Länge (px) zum Wert v beim Scrollstand y. Fahrende Kamera (shop, bet): Bogenlänge im Raum, gemessen in der Projektion der Kamera bei y (am Halt steht sie);
  // links der Schiene zeichnet die Bühne nichts (die Länge ändert sich dort nicht), darum wird der Weg schrittweise abgegangen (gehen)
  const px = (s, v, y) => {
    if (s.dyn === undefined) return v;
    const h = s.h, A = h.art, t = zeitVon(y, h.M.zeit);
    if (!h.geo || h.geo.t !== t) A.geo(h, t);
    const alt = s.len; s.len = h.geo.len[s.dyn]; const r = A.laenge(h, s, v); s.len = alt; return r;
  };
  // vom Wert l aus in Richtung r (±1) höchstens bis um dvMax weiter, bis ziel px gezeichnete Länge erreicht sind; endet, wo sich die Länge nicht mehr ändert
  const gehen = (s, l, r, ziel, dvMax, y) => {
    if (s.dyn === undefined) { const dv = Math.min(ziel, dvMax); return { dv, dp: dv }; }
    const N = 40; let p0 = px(s, l, y), acc = 0, dv = 0;
    for (let k = 1; k <= N; k++) {
      const v1 = l + r * dvMax * k / N, p1 = px(s, v1, y), dp = Math.abs(p1 - p0);
      if (dp < 1e-3) break;
      if (acc + dp >= ziel) { dv += dvMax / N * (ziel - acc) / dp; acc = ziel; break; }
      acc += dp; dv = dvMax * k / N; p0 = p1;
    }
    return { dv, dp: acc };
  };
  for (let i = 0; i < STR.length; i++) {
    const s = STR[i]; if (s.eins || s.blende || s.zug || !s.kn || s.kn.length < 2) continue;
    const kn = s.kn;
    if (!s.innen) {                                                               // sichtbares Warten am Ende bis zur nächsten Strecke
      let t = null; for (let j = i + 1; j < STR.length; j++) if (!STR[j].blende) { t = STR[j]; break; }
      const z = kn[kn.length - 1];
      if (t && t.h === s.h && t.kn[0][0] > z[0] + 2) kn.push([t.kn[0][0], z[1]]);
    }
    const n = kn.length;
    for (let i0 = 0; i0 < n - 1;) {
      if (Math.abs(kn[i0 + 1][1] - kn[i0][1]) > 1e-6) { i0++; continue; }
      let j = i0 + 1; while (j < n - 1 && Math.abs(kn[j + 1][1] - kn[i0][1]) <= 1e-6) j++;
      // Halt: Marken s0 … i1 mit derselben Länge l, davor P, danach next
      const s0 = i0, i1 = j, l = kn[s0][1], D = kn[i1][0] - kn[s0][0], P = s0 > 0 ? kn[s0 - 1] : null, next = i1 < n - 1 ? kn[i1 + 1] : null;
      i0 = i1;
      if (D < 2 || !P && !next) continue;
      const yA = kn[s0][0], yB = kn[i1][0];                                          // Projektion am Anfang bzw. Ende des Halts
      if (s.innen && !next && px(s, l, yB) >= s.len - .5) continue;                  // steckt im Gerät: ruht
      // Fahrttempo davor und danach (px Linie je px Scrollweg)
      const tIn = P ? Math.abs(px(s, l, yA) - px(s, P[1], yA)) / Math.max(1, yA - P[0]) : 0, tOut = next ? Math.abs(px(s, next[1], yB) - px(s, l, yB)) / Math.max(1, next[0] - yB) : 0;
      const tempo = P && next ? (tIn + tOut) / 2 : tIn || tOut;
      const tot = Math.max(K.tempo * tempo, K.mindest) * D;
      // rückwärts und vorwärts je die Hälfte; ist eine Seite begrenzt (Nachbarknoten nah, Rand der Zeichnung), bekommt die andere den Rest
      const voll = (r, ziel) => r < 0 ? (P ? gehen(s, l, -1, ziel, K.vor * (l - P[1]), yA) : { dv: 0, dp: 0 }) : (next ? gehen(s, l, 1, ziel, K.vor * (next[1] - l), yB) : { dv: 0, dp: 0 });
      let A = voll(-1, Math.min(K.px, tot / 2)), B = voll(1, Math.min(K.px, tot - A.dp));
      if (A.dp + B.dp < tot - .5 && A.dp < K.px - .5) A = voll(-1, Math.min(K.px, tot - B.dp));
      for (let k = s0; k <= i1; k++) { const u = (kn[k][0] - kn[s0][0]) / D; kn[k][1] = l - A.dv + (A.dv + B.dv) * u; }
      s.nah = Math.max(s.nah, A.dp, B.dp);
    }
    s.m = tangenten(kn);
  }
  // fahrende Kamera: Pfade und Längen wieder für den jetzigen Scrollstand
  for (const h of HAEUSER) if (h.geo && h.art.geo && h.M) { const G = h.art.geo(h, zeitVon(yh(h), h.M.zeit)); h.str.forEach(q => { if (q.dyn !== undefined) q.len = G.len[q.dyn]; }); }
}
// Steigungen einer monotonen kubischen Kurve durch die Marken (Fritsch-Carlson; gleiche Werte bleiben flach, nie Überschwingen)
function tangenten(kn) {
  const n = kn.length, dl = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) dl.push((kn[i + 1][1] - kn[i][1]) / Math.max(1e-9, kn[i + 1][0] - kn[i][0]));
  m[0] = dl[0]; m[n - 1] = dl[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const a = dl[i - 1], b = dl[i];
    if (a * b <= 0) { m[i] = 0; continue; }
    const h0 = kn[i][0] - kn[i - 1][0], h1 = kn[i + 1][0] - kn[i][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    m[i] = (w1 + w2) / (w1 / a + w2 / b);
  }
  return m;
}
// Wert einer Strecke beim Scrollstand y: weiche Kurve (kriechen) oder wie bisher linear (zeitVon)
function lauf(s, y) {
  const kn = s.kn, m = s.m; if (!m) return zeitVon(y, kn);
  const n = kn.length;
  if (y <= kn[0][0]) return kn[0][1];
  if (y >= kn[n - 1][0]) return kn[n - 1][1];
  let i = 1; while (i < n - 1 && y > kn[i][0]) i++;
  const [y0, v0] = kn[i - 1], [y1, v1] = kn[i], h = y1 - y0; if (h <= 0) return v1;
  const t = (y - y0) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * v0 + (t3 - 2 * t2 + t) * h * m[i - 1] + (-2 * t3 + 3 * t2) * v1 + (t3 - t2) * h * m[i];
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
  // Slomo: Anfang (Ausgang der Bühne h) und Ende (Schiene der Bühne n) ziehen mit den Bühnen mit (ziehen())
  v.zug = { a, e, r, n: e.length, len0: T.L, g0: geraden(a, e, r), vorn: h, hinten: n || null, yA: a[1], yE: e[e.length - 1][1] };
  v.zug.lenD = T.L; v.zug.gD = v.zug.g0;
  if (!n) {
    const maxS = Math.max(1, Hd - V.vh); for (const m of mk) m[0] = Math.min(m[0], maxS);   // das Ende ist erreichbar
    // am Namen: nach der Ankunft blendet die Linie aus, nur der Punkt bleibt (Erik, 10.11.2026); Scrollweg dafür: stil.css .schluss
    if (ZIEL) { const an = mk[mk.length - 1][0]; v.aus = [an + 4, an + 4 + Math.max(40, (maxS - an) * .75)]; }
  }
  return v;
}

// Aufbaustrecke (lage.js ANIM): die erste Strecke der Bühne läuft bis zum Anschlag (gTop) wie vorher (die Knoten nach ihrem Anfang liegen um die Aufbaustrecke später, die Halte sind verschoben),
// steht dann während des Aufbaus still (der Punkt wartet, wo er ist) und läuft erst danach weiter zum ersten Halt: die Linie dockt am fertigen Modell an.
function aufbauHalten(h) {
  const M = h.M, ab = M.aufbau, s = h.str[0];
  if (!(ab > 0) || !s || !s.kn || s.kn.length < 2 || s.kn[0][0] >= M.gTop) return;
  const alt = s.kn.map((k, i) => i ? [k[0] - ab, k[1]] : [k[0], k[1]]);       // Marken, wie sie ohne Aufbaustrecke lagen
  const l = zeitVon(M.gTop, alt);
  s.kn = steigend([s.kn[0], [M.gTop, l], [M.gTop + ab, l], ...s.kn.slice(1)]);
}

function bauePfad() {
  const { W, sL } = V, r = LINIE.radius, Hd = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight);
  svg.setAttribute("width", W); svg.setAttribute("height", Hd); svg.style.height = Hd + "px";
  const Mk = pos($(".marke")), D = pos($(".punkt")), S = pos(ER.feld), La = pos($(".kern .lande"));

  // Vorderbeine des Schreibtischs (Seitenpixel): Bildpunkte der Szene in der Lage, in der der Flieger vorbeikommt (Drehung zum Scrollstand des Durchflugs, zweimal genähert);
  // ohne 3D (noch nicht geladen, kein WebGL) die Anteile EROEFFNUNG.flug.ersatz im Ausschnitt
  const FL = EROEFFNUNG.flug, Rg = ER.M.region;
  const beine = () => {
    let l = [Rg.x0 + (Rg.x1 - Rg.x0) * FL.ersatz[0], Rg.y0 + (Rg.y1 - Rg.y0) * FL.ersatz[2]], r = [Rg.x0 + (Rg.x1 - Rg.x0) * FL.ersatz[1], l[1]];
    if (ER.szene) for (let i = 0; i < 2; i++) { const P = ER.szene.punkte(erDreh(S.y + (l[1] + r[1]) / 2 - LINIE.hoehe * V.vh)); l = P.l; r = P.r; }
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
  const marken = [[0, lAuftakt]];
  dazu(marken, lVor, vor[1], kFlug); dazu(marken, lLande, land[1], kFlug);
  for (const p of r1) dazu(marken, T1.laengeBei(p), p[1], kWeg);

  // Strecken: Flug, dann je Bühne ihre Strecken und der Verbinder danach
  STR = [{ el: lp0, len: len1, kn: marken, eins: true, kugel }];
  // Slomo: die Schiene zur ersten Bühne zieht mit ihr mit (ziehen())
  if (HAEUSER.length) { const g = geraden(land, r1, r); STR[0].zug = { kopf, land, n: 2, len0: len1, lenD: len1, g0: g, gD: g, hinten: HAEUSER[0], yA: 0, yE: r1[1][1], a: [0, 0], e: r1 }; }
  let s = marken[marken.length - 1][0];
  HAEUSER.forEach((h, i) => {
    h.str = h.art.strecken(h, s); aufbauHalten(h); h.str.forEach(q => { q.h = h; }); STR.push(...h.str);
    const v = verbinder(VB[i], h, HAEUSER[i + 1], h.M.gBot - LINIE.hoehe * V.vh, Hd); STR.push(v);
    s = v.kn[v.kn.length - 1][0];
  });
  kriechen();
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
// Geglätteter Scrollstand yS: Linie, 3D-Szenen (Aufbau, Kamerafahrten, Verschiebung), Knoten und Texte laufen alle an ihm, damit sie zusammenbleiben.
// Er folgt dem echten Scrollstand mit der Zeitkonstante LINIE.glatt (s), unabhängig von der Bildrate; schnelles Scrollen wird so zu einer kurzen weichen Fahrt statt eines Sprungs.
// Das Scrollen selbst bleibt nativ; nur die Darstellung läuft einen Hauch nach.
// Tempolimit (lage.js TEMPO): solange eine Bühne läuft (vom Anrücken bis zu ihrem Ende), wandert yS höchstens TEMPO.max Fensterhöhen je Sekunde. Wer schnell scrollt, sieht
// Aufbau und Fahrten in ihrem eigenen Tempo statt im Zeitraffer; ab TEMPO.frei Rückstand zieht das Tempo an (Sprung über die Scrollleiste, Anker), damit nichts lange nachläuft.
let yS = scrollY, tS = 0;
const inBuehne = y => y < ED.bis * V.vh || HAEUSER.some(h => h.M && y > h.M.gTop - h.M.bh && y < h.M.gBot);
// Nähe zu einer laufenden Bühne (0 … 1, weich über WEICH.uebergang Fensterhöhen): steuert den Weg je Raste des Mausrads
function buehnenNaehe(y) {
  const u = WEICH.uebergang * V.vh, rampe = (a, e) => Math.min(kl((y - (a - u)) / u), kl(((e + u) - y) / u));
  let n = rampe(-u, ED.bis * V.vh);
  for (const h of HAEUSER) if (h.M) n = Math.max(n, rampe(h.M.gTop - h.M.bh, h.M.gBot - .3 * h.M.bh));
  return n;
}
let dtB = 0;                                     // Zeit seit dem letzten Bild (s), gleich für glaetten() und fuehren()
function glaetten(t) {
  const dt = tS ? Math.min(.1, (t - tS) / 1000) : 0; tS = t; dtB = dt;
  const y = scrollY, a = LINIE.glatt > 0 ? 1 - Math.exp(-dt / LINIE.glatt) : 1;
  let s = (y - yS) * a;
  if (TEMPO.an && V && !V.k && inBuehne(yS)) {
    const rest = Math.abs(y - yS) / V.vh, v = TEMPO.max * V.vh * (1 + Math.max(0, rest - TEMPO.frei) * 4);
    s = Math.sign(s) * Math.min(Math.abs(s), v * dt);
  }
  yS += s; if (Math.abs(y - yS) < .5) yS = y;
  return yS !== y;
}
// Eigener Scrollstand je Bühne (lage.js ANIM): solange die Bühne sticky steht (von ihrem Anschlag gTop bis zum Abrücken sticky), läuft h.yB dem echten Scrollstand yS höchstens mit dem Tempo
// M.tempo (Aufbaustrecke / ANIM.mindest) nach, vorwärts wie rückwärts. Modell, Text und Punkt in der Bühne lesen yh(h); sonst (Anrücken, Verlassen, Verbinder) gilt yS selbst. Verlässt der Stand die
// Sticky-Strecke, springt yh sofort auf yS (die Linie zwischen den Bühnen hängt nie hinterher); draußen wird yB auf den Rand der Strecke gesetzt, damit ein Eintritt immer dort beginnt.
// Gibt wahr zurück, solange eine Bühne noch aufholt (die Bildschleife läuft weiter; in Ruhe steht sie still).
function yh(h) { return h.drin ? h.yB : yS; }
function fuehren() {
  let weiter = false;
  for (const h of HAEUSER) {
    const M = h.M;
    if (!M || !(M.aufbau > 0)) { h.drin = false; continue; }
    const a = M.gTop, e = M.sticky;
    if (yS <= a || yS >= e) { h.drin = false; h.yB = kl(yS, a, e); continue; }
    if (h.yB === undefined) h.yB = yS;                                           // erster Stand mitten in der Strecke (Laden, Neuaufbau): gleich dort, kein Nachlauf
    h.yB = kl(h.yB, a, e); h.drin = true;
    const dy = yS - h.yB, st = Math.min(Math.abs(dy), M.tempo * dtB);
    h.yB += Math.sign(dy) * st;
    if (Math.abs(yS - h.yB) < .5) h.yB = yS;
    else { weiter = true; if (h.szene) h.szene.bewegt(160); }                    // holt noch auf: Bildschirme der Szene weiter nachzeichnen
  }
  return weiter;
}
// zeichnet die Linie für die Scrollstände (yS, in der Bühne ihr eigener yB); gibt wahr zurück, solange das Intro läuft
function zeichneLinie(t) {
  if (!gebaut || V.k) return false;
  const y = scrollY;
  const auftakt = Math.min(1, (t - t0) / 1700), intro = auftakt < 1 && y < 4, weich = 1 - Math.pow(1 - auftakt, 3);
  let punkt = null;
  // Bühnen mit fahrender Kamera (Shops): Linie für den Scrollstand neu projizieren
  for (const h of HAEUSER) if (h.art.vorher && h.weg) h.art.vorher(h);
  ziehen();                                                                      // Slomo: Verbinder an den Bühnengrenzen mitziehen
  for (let i = 0; i < STR.length; i++) {
    const s = STR[i];
    const yy = s.h ? yh(s.h) : yS;                                              // Strecken einer Bühne laufen an ihrem Stand, Flug und Verbinder am echten
    if (s.blende) { const o = kl(zeitVon(yy, s.kn)); if (Math.abs(o - s.ist) > .005) { s.ist = o; s.el.style.opacity = f(o * 100) / 100; } s.l = o; continue; }
    const v = lauf(s, yy);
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
      // Verbinder (Slomo: Länge auf dem gezogenen Weg); s.ist −3: Weg neu, Strichmuster neu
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
    if (!h.M) continue;
    const y = yh(h);
    const H = h.M.halte; let i = 0;
    while (i < H.length - 1 && y >= H[i].e) i++;
    if (h.art.texteAn) {                                                         // mehrere Texte zugleich (Kontakt)
      const an = h.art.texteAn(h, y), k = an.join();
      if (k !== h.aktiv) { h.aktiv = k; h.texte.forEach((t, j) => t.classList.toggle("an", !!an[j])); }
      continue;
    }
    if (h.art.textBei) i = h.art.textBei(h, y, i);                              // −1: gerade kein Text (Shops: Kamerafahrt)
    if (i !== h.aktiv) { h.aktiv = i; h.texte.forEach((t, j) => t.classList.toggle("an", j === i)); }
  }
}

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
    const r = h.buehne.getBoundingClientRect(), sicht = r.bottom > -80 && r.top < ch + 80;
    if (!sicht) { if (h.sicht) { h.szene.verbergen(); h.sicht = false; schmutzig = true; } continue; }
    const z = zeitVon(yh(h), h.M.zeit);
    const key = z.toFixed(4) + "|" + f(r.top) + "|" + f(r.left) + "|" + cw + "x" + ch;
    if (key !== h.key || jetzt < bewegtBis || !h.sicht) aend = true;
    vis.push({ h, z, r, key });
  }
  if (aend || schmutzig) {
    B3.leeren(); schmutzig = false;
    for (const v of vis) {
      const M = v.h.M;
      v.h.szene.zeichne(v.z, { W: M.BW, H: M.bh, x: v.r.left, y: v.r.top, cw, ch });
      v.h.key = v.key; v.h.sicht = true;
    }
  }
  // solange der Tisch sich in der Zeit aufbaut, läuft die Schleife weiter (danach Ruhe)
  const bautEr = ER.sicht && (ER.laeuft || ER.t0 > 0 && jetzt < ER.t0 + EA.dauer * 1000 + 50);
  return (vis.length > 0 && jetzt < bewegtBis) || bautEr;
}
function rahmen(t) {
  wartet = false;
  if (!V) return;
  const jetzt = performance.now();
  // 3D laden, wenn ein Abschnitt naht (zusätzlich zum IntersectionObserver: in einem iframe wirkt dessen rootMargin nicht)
  for (const h of HAEUSER) if (!h.laedt && h.M && h.M.gTop - scrollY < 2.2 * V.vh) laden(h);
  let weiter = false;
  if (lenis) {                                                         // weiches Mausrad: läuft nur, solange es gleitet; in Bühnen weniger Weg je Raste (WEICH.buehne)
    lenis.virtualScroll.options.wheelMultiplier = WEICH.rad * (1 - (1 - WEICH.buehne) * buehnenNaehe(scrollY));
    lenis.raf(t); if (lenis.isScrolling) weiter = true;
  }
  schieben();                                                          // Slomo: Tafel und Bühne am echten Scrollstand (nach Lenis, im selben Bild)
  if (glaetten(t)) weiter = true;
  if (fuehren()) weiter = true;                                        // eigener Scrollstand je Bühne (ANIM): holt höchstens mit dem Höchsttempo auf
  texte();
  if (zeichneLinie(t)) weiter = true;
  if (zeichne3d(jetzt)) weiter = true;
  if (weiter) ruf();
}
const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(rahmen); } };
// Weiches Mausrad (lage.js WEICH): Lenis glättet nur das Rad, getaktet von dieser Schleife (kein eigener Dauertakt); in Ruhe steht alles still.
const lenis = WEICH.an ? new Lenis({ lerp: WEICH.lerp, wheelMultiplier: WEICH.rad, autoRaf: false }) : null;
if (lenis) addEventListener("wheel", ruf, { passive: true });
addEventListener("scroll", () => { bewegtBis = performance.now() + 600; for (const h of HAEUSER) if (h.szene) h.szene.bewegt(160); ruf(); }, { passive: true });

// ---------- Start, Größenänderung ----------
function alles() {
  messen();
  schieben();
  if (ER.szene && ER.M) ER.szene.passen(ER.M.BW, ER.M.bh, ER.M.region);
  for (const h of HAEUSER) anpassen(h);
  if (!V.k) bauePfad();
  if (B3) { const w = d.documentElement.clientWidth, hh = innerHeight; if (w !== cw || hh !== ch) { cw = w; ch = hh; B3.groesse(cw, ch, dprFuer(cw, ch)); } }
  for (const h of HAEUSER) { h.key = ""; h.aktiv = -2; }
  ER.key = "";
  if (!tS) yS = scrollY;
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
