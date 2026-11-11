// Stellgrößen und Maße der Testfassung „Schrift frei im Raum“ der Szene neuewebsite (Testfassung vom 11.11.2026, Szene: neuewebsite-raum.js, Rezept: werkzeug/haltepunkte/neuewebsite-raum.mjs).
// Reine Daten und Rechnung ohne three.js und ohne Browser (wie neuewebsite-schirme.js): Szene, Rezept (Kamera) und stationen.js (Insel) rechnen dieselben Zahlen. Darum stehen die Stellgrößen hier und nicht
// in neuewebsite-raum.js (die Szene lädt raumtext.js und bildschirm.js, die in Node nicht laufen).
//
// So ändern: eine Zahl in P (unten) ändern, dann `node werkzeug/haltepunkte-bauen.mjs neuewebsite --rezept werkzeug/haltepunkte/neuewebsite-raum.mjs --aus haltepunkte/neuewebsite-raum.js` im Seitenordner,
// Seite neu laden. Lage, Staffelung, Kamera und Insel folgen den Zahlen. Koordinaten: x rechts, z zur Kamera (vorn = +z), y oben. Der Weg des Punktes liegt in z 0; alles andere steht dahinter (z < 0).
//
// Ordnung: Die Schrift steht frei auf dem Bogen. Je Halt eine Gruppe, in der Tiefe gestaffelt, hinten die Überschrift (und beim Gerät das Gerät), davor Satz, ganz vorn Adresse, davor der Punkt.
// Staffel: Eine Zeile verdeckt aus der Kamerahöhe el den Boden dahinter auf die Länge Höhe / tan(el); darum liegt jede Schrift hinter der vorderen um luecke() = Höhe · cot(el − PERSP) + SPALT,
// und keine verdeckt den Fuß der anderen (Regel aus betreuung.js). Die Höhen kommen aus den Zeilenzahlen (satzZeilen, Höchstwerte; die Szene meldet in der Konsole, wenn ein Satz mehr Zeilen braucht).
// Breitbild (d): Gerät links, daneben der Projektname, davor Satz und Adresse in der Spalte rechts vom Gerät. Hochkant (n): Gerät hinten, davor Projektname, Satz und Adresse in einer Spalte.
import { masse as masseAlt, druckH } from "./neuewebsite-schirme.js";
import { KOPF, SAETZE, PROJEKTE } from "./inhalt/neuewebsite.js";

// ---------- Stellgrößen ----------
// Formate: d = Breitbild, n = hochkant. el: Kamerahöhe in Grad (Halt wand / Halte der Geräte). kamera: Bildanteil der Höhe, größte Breite, Versatz (Rezept, rahmen.mjs).
// wand: titelE Schrifthöhe von „Neue Website“ (Welteinheiten je em), satzE der drei Sätze, satzBreite Zeilenbreite der Sätze, satzZeilen Höchstzahl der Zeilen je Satz, dx seitlicher Versatz je Satz
//   (0 = bündig links), titelDx des Titels, punkt Abstand des Punktes zum vordersten Satz.
// g (Geräte): layout "neben" | "vor", titelE / satzE / adrE Schrifthöhen von Projektname, Satz und Adresse, satzBreite Breite der Textspalte, satzZeilen Höchstzahl der Zeilen je Satz (onkologie,
//   soundhealing, baeckerei), spalt Abstand Gerät zur Textspalte (nur neben), punkt Abstand Punkt zur Adresse, gruppe freier Abstand zwischen zwei Gruppen.
export const P = {
  d: {
    el: { wand: 28, geraet: 24 }, kamera: { anteil: .8, maxBreite: .86, versatz: [0, .12] },
    wand: { titelE: 1.2, satzE: .42, satzBreite: 12.5, satzZeilen: [2, 2, 1], dx: [0, 0, 0], titelDx: 0, punkt: 1.3 },
    g: { layout: "neben", titelE: .52, satzE: .21, adrE: .23, satzBreite: 6, satzZeilen: [3, 5, 3], spalt: .8, punkt: 1.1, gruppe: 1.5 }
  },
  n: {
    el: { wand: 30, geraet: 28 }, kamera: { anteil: .8, maxBreite: .9, versatz: [0, .1] },
    wand: { titelE: .52, satzE: .26, satzBreite: 3.5, satzZeilen: [4, 4, 2], dx: [0, 0, 0], titelDx: 0, punkt: 1.2 },
    g: { layout: "vor", titelE: .46, satzE: .2, adrE: .22, satzBreite: 3.8, satzZeilen: [5, 7, 4], spalt: 0, punkt: 1, gruppe: 1.2 }
  }
};
export const SPALT = .35;          // Zuschlag zur Tiefenstaffel (Einheiten), Luft zwischen dem Fuß der hinteren und der Oberkante der vorderen Schrift im Bild
export const PERSP = 4;            // Grad, die für die Staffel von der Kamerahöhe abgezogen werden: nahe Schrift wird unter flacherem Winkel gesehen als die Bildmitte
export const BASIS = .2;           // Grundlinie über dem Boden in Schrifthöhen (wie K.word: Unterlängen bleiben über dem Bogen)
export const ABDRUCK = true;       // Lettern mit Abdruck im Bogen (schließt sich nach dem Aufstehen, wie die Köpfe von migration.js); false = ohne
export const ZUGANG = 9;           // Eingang der Insel liegt so weit vor dem Weg des Punktes (Einheiten, z), damit der Weg bis zum ersten Halt kurz bleibt
export const AUSGANG_RAND = 1.5;   // der Weg biegt so weit rechts hinter der letzten Gruppe nach hinten zum Ausgang ab
const TLH = 1.2, SLH = 1.55;       // Zeilenabstand von typo("titel") und typo("text") / typo("link") (raumtext.js)
const PAD = 1.2;                   // Rand der Parzelle um den Inhalt (kern.js)

// ---------- Bauplan (Bauzustand b) ----------
// Haltewerte wie die Wandfassung: eingang 0, wand .3, onkologie .5, soundhealing .7, baeckerei .9, ausgang .9. Halt wand: Die Fahrt dorthin baut bis FAHRT_BAU.wand (Titel steht auf), das Ereignis
// von da bis .3 blendet die drei Sätze nacheinander ein. Halt eines Geräts: die Fahrt dorthin baut FAHRT_BAU.geraet (Gerüst, Gerät, Bildschirmfoto, Projektname), das Ereignis den Rest (Satz, Adresse).
export const BAU = { eingang: 0, wand: .3, onkologie: .5, soundhealing: .7, baeckerei: .9, ausgang: .9 };
export const ORD = ["eingang", "wand", "onkologie", "soundhealing", "baeckerei", "ausgang"];
export const NAMEN = ["onkologie", "soundhealing", "baeckerei"];
export const FAHRT_BAU = { wand: .22, geraet: .12 };
export const EREIGNIS_SEK = { wand: 2.4, geraet: 1.2 };            // Sekunden des Ereignisses (drei Sätze, bzw. Satz und Adresse)
export const FAHRT_SEK = [3.2, 3, 2.6, 2.6, 2];                    // Fahrten eingang → wand → onkologie → soundhealing → baeckerei → ausgang
// Fenster in b: Titel von „Neue Website“ (t0, d: Aufstehen), Sätze (on, fade: Einblenden), nacheinander im Ereignis
export function fensterWand() {
  const b0 = FAHRT_BAU.wand, s = (BAU.wand - b0) / SAETZE.length;
  return { titel: { t0: .03, d: .1 }, saetze: SAETZE.map((_, k) => ({ on: b0 + s * k + .003, fade: s * .8 })) };
}
// Fenster in b für das Gerät i (0 … 2): Gerüst, Aufbau des Geräts, Projektname (Lettern), Bildschirmfoto in der Fahrt; Satz und Adresse im Ereignis
export function fensterGeraet(i) {
  const p = BAU[ORD[1 + i]], b1 = p + FAHRT_BAU.geraet, e = BAU[NAMEN[i]] - b1;
  return { p, geruest: [p, p + .035], geraet: [p + .025, p + .075], titel: { t0: p + .05, d: .045 }, foto: [p + .07, p + .105], satz: { on: b1 + e * .08, fade: e * .45 }, adr: { on: b1 + e * .45, fade: e * .45 } };
}

// ---------- Maße ----------
const cot = g => 1 / Math.tan((g - PERSP) * Math.PI / 180);
export const luecke = (h, g) => h * cot(g) + SPALT;                // Tiefenabstand hinter einer Schrift der Höhe h, in dem die dahinter liegende Schrift frei im Bild steht
// geschätzte Breite von Georgia in em (mit gut 3 % Zuschlag), je Wort; Adressen: Inter, 0,56 em je Zeichen. Die Szene misst die echte Breite und meldet, wenn sie größer ist.
const EM = { Neue: 2.5, Website: 3.8, Onkologie: 4.7, Laatzen: 3.7, Soundhealing: 6.3, Hamburg: 4.4, "Bäckerei": 4.05, Behrens: 3.8 };
const emZeile = s => { const w = s.split(" "); return w.reduce((a, t) => a + (EM[t] || t.length * .55), 0) + .25 * (w.length - 1); };

export function masse(f) {
  const N = f === "n", Q = P[f], A = masseAlt(f), el = Q.el, wd = Q.wand, gp = Q.g;
  // ----- Gruppe am Halt wand: Titel hinten, Sätze davor (Satz 1 hinten, Satz 3 vorn), Punkt ganz vorn -----
  const hS = SAETZE.map((_, k) => druckH(wd.satzE, wd.satzZeilen[k], TLH)), hT = druckH(wd.titelE, 1, TLH);
  const zS = [0, 0, -wd.punkt];
  zS[1] = zS[2] - luecke(hS[2], el.wand); zS[0] = zS[1] - luecke(hS[1], el.wand);
  const zT = zS[0] - luecke(hS[0], el.wand), xl = -wd.satzBreite / 2, wT = emZeile(KOPF) * wd.titelE;
  const wand = {
    art: "wand", gx: 0, e: { titel: wd.titelE, satz: wd.satzE },
    titel: { lines: [KOPF], x: xl + wd.titelDx, z: zT, h: hT, w: wT },
    saetze: SAETZE.map((text, k) => ({ text, x: xl + wd.dx[k], z: zS[k], h: hS[k], zeilen: wd.satzZeilen[k], breite: wd.satzBreite })),
    x0: Math.min(xl + wd.titelDx, ...wd.dx.map(d => xl + d)), x1: Math.max(xl + wd.titelDx + wT, ...wd.dx.map(d => xl + d + wd.satzBreite)),
    top: Math.max(hT, ...hS), zBack: zT, zMin: zT - hT, zMax: zS[2]
  };
  // ----- Gruppen der Geräte -----
  const gruppen = PROJEKTE.map((p, i) => {
    const g = A.geraete[i], s = g.s, W = g.W;
    const Hdev = g.art === "monitor" ? s.neck + g.Hs : g.art === "laptop" ? s.base + g.Hs * Math.cos(s.lean) : g.Hs;       // Höhe des Geräts
    const rest = g.art === "monitor" ? s.neck + g.Hs : g.Hs;                                                             // Länge des Teils, das aus dem Bogen aufsteht (Abdruck hinter dem Scharnier)
    const tl = N ? p.titel.split(" ") : [p.titel], hTit = druckH(gp.titelE, tl.length, TLH), wTit = Math.max(...tl.map(emZeile)) * gp.titelE;
    const hSat = druckH(gp.satzE, gp.satzZeilen[i], SLH), hAdr = druckH(gp.adrE, 1, SLH), wAdr = p.adresse.length * .56 * gp.adrE;
    const cw = Math.max(gp.satzBreite, wTit, wAdr);
    const zAdr = -gp.punkt, zSat = zAdr - luecke(hAdr, el.geraet);
    const zTit = zSat - luecke(hSat, el.geraet);
    const neben = gp.layout === "neben";
    const zRow = neben ? zTit : zTit - luecke(hTit, el.geraet);                 // Scharnier des Geräts (Laptop: des Deckels)
    const xText = neben ? W / 2 + gp.spalt : -cw / 2;
    const x0 = Math.min(-W / 2, xText), x1 = Math.max(W / 2, xText + cw);
    return {
      art: g.art, i, g, p, gx: 0, tl, x0, x1, cw, xText,
      dev: { x: 0, z: zRow, W, H: Hdev, rest },
      titel: { lines: tl, x: xText, z: zTit, h: hTit, w: wTit },
      satz: { x: xText, z: zSat, h: hSat, zeilen: gp.satzZeilen[i], breite: gp.satzBreite },
      adr: { x: xText, z: zAdr, h: hAdr, w: wAdr },
      top: Math.max(Hdev, hTit), zBack: zRow - (g.art === "laptop" ? g.Hs * Math.sin(s.lean) : 0),
      zMin: Math.min(zRow - rest, zTit - hTit), zMax: zAdr
    };
  });
  // ----- Lage der Gruppen nebeneinander: der Punkt steht an den Halten bei gx -----
  let rechts = wand.x1;
  for (const G of gruppen) { G.gx = rechts + gp.gruppe - G.x0; rechts = G.gx + G.x1; }
  const alle = [wand, ...gruppen];
  const inhalt = { x0: wand.x0, x1: rechts, z0: Math.min(...alle.map(G => G.zMin)), z1: Math.max(...alle.map(G => G.zMax)) };
  // ----- Motivboxen der Halte (Szenenkoordinaten): ganze Gruppe samt Punkt davor -----
  const box = G => [[G.gx + G.x0, 0, G.zBack - .05], [G.gx + G.x1, G.top + .05, .05]];
  const boxen = { wand: box(wand), onkologie: box(gruppen[0]), soundhealing: box(gruppen[1]), baeckerei: box(gruppen[2]) };
  return {
    N, Q, el, wand, gruppen, inhalt, boxen, xExit: rechts + AUSGANG_RAND, dots: alle.map(G => G.gx),
    sheet: { x0: inhalt.x0 - PAD - .6, x1: inhalt.x1 + PAD + .6, z0: inhalt.z0 - PAD - .6, z1: 1.5 }, top: Math.max(...alle.map(G => G.top))
  };
}

// ---------- Insel (stationen.js): Radius, Türen und Mitte so, dass der Eingang kurz vor dem Punkt des Halts wand liegt und die Inhalte beider Formate hineinpassen ----------
// Die Insel ist größer als die der Wandfassung (R 15): die Gruppen stehen nebeneinander. Eingang in der Flucht des Punkts am Halt wand (x 0), z = ZUGANG; Ausgang hinten in der Flucht des Wegs rechts der letzten Gruppe.
function inselFuer(f, R) {
  const M = masse(f), c = M.inhalt, x0 = c.x0 - PAD, x1 = c.x1 + PAD, z0 = c.z0 - PAD, z1 = c.z1 + PAD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const d0 = Math.max(-R + 1, Math.min(R - 1, M.dots[0] - cx)), ctrZ = ZUGANG - cz - Math.sqrt(R * R - d0 * d0), icz = cz + ctrZ;
  const far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(icz - z0, z1 - icz)), xx = M.xExit - cx;
  return { ok: far <= R - .6 && Math.abs(xx) <= R - 1, door: [+d0.toFixed(2), +xx.toFixed(2)], ctr: [0, +ctrZ.toFixed(2)] };
}
export const INSEL = (() => {
  for (let R = 16; R < 80; R += .5) { const d = inselFuer("d", R), n = inselFuer("n", R); if (d.ok && n.ok) return { R, d, n }; }
  return { R: 80, d: inselFuer("d", 80), n: inselFuer("n", 80) };
})();
