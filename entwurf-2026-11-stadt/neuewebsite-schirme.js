// Maße, Bauplan und Bildschirme der Szene „neuewebsite“ (Szene 1, Neue Website). Reine Daten und Rechnung ohne three.js und ohne Browser: neuewebsite.js (Szene), inhalt/neuewebsite.js (Prüfung)
// und das Rezept werkzeug/haltepunkte/neuewebsite.mjs (Motivboxen) rechnen dieselben Zahlen. Gehört der Szene neuewebsite (SZENENBAU.md, Parallelbau).
//
// Szenenkoordinaten wie im Bestand (platzhalter.js, „Wand aus Geräten“): Rückwand bei z ZW, Ablage davor (Tiefe DS) in der Höhe HF, Front von der Vorderkante der Ablage bis zum Boden,
// Geräte nebeneinander auf der Ablage (x cxs, links nach rechts in der Reihenfolge der Halte), vorn = +z.

// ---------- Geräte (Anzeige dw × dh, Rahmen bx seitlich, bt oben, bb unten; lean: Rückneigung in rad), Bestand platzhalter.js ----------
export const SPEC = {
  monitor: { dw: 3.0, dh: 1.875, bx: .1, bt: .1, bb: .17, neck: .42, nw: .46, rad: .07, lean: 0 },
  laptop: { dw: 2.4, dh: 1.5, bx: .1, bt: .1, bb: .1, base: .06, bd: .75, rad: .08, lean: .17 },
  handy: { dw: .86, dh: 1.86, bx: .07, bt: .14, bb: .12, rad: .13, lean: 0 }
};
// Größe je Gerät und Format (hochkant steht das Handy größer: es füllt das Hochkantbild am besten, Drehbuch „Handy hochkant“)
const GROESSE = { d: { monitor: 1, laptop: 1, handy: 1 }, n: { monitor: 1, laptop: 1, handy: 1.45 } };

// Druck auf der Front (Welteinheiten), Typosystem raumtext.js: Schrift (e) von Titel („titel“, Georgia), Satz („text“, Inter), Adresse („link“), Breite des Textblocks, Zeilen des Satzes
// höchstens, Zeilenabstand des Satzes (lh, wie typo("text")), Abstände (gapN Titel zum Satz mit der kurzen Akzentlinie strich darin, gap Satz zur Adresse, mT Rand oben und unten).
// Rückwand: Eyebrow „Neue Website“ (Szenentitel, „eyebrow“: eE) über dem Leistungssatz („titel“: eW, Breite, Zeilen, Zeilenabstand lhW), Abstand gapE. Mindestens 15 px am Bildschirm in 1440 × 900 und 390 × 844.
export const FRONT = {
  d: { eN: .2, eS: .13, eA: .13, breite: 3.4, zeilenMax: 4, lh: 1.55, gapN: .3, gap: .14, mT: .18, strich: { w: .5, h: .02 }, eW: .6, wandBreite: 20.5, wandZeilen: 3, lhW: 1.25, eE: .38, gapE: .36 },
  n: { eN: .23, eS: .17, eA: .17, breite: 2.75, zeilenMax: 6, lh: 1.55, gapN: .3, gap: .14, mT: .18, strich: { w: .5, h: .024 }, eW: .44, wandBreite: 6.0, wandZeilen: 7, lhW: 1.25, eE: .31, gapE: .3 }
};
// Höhe eines Drucks mit z Zeilen (kern.js, printTex: Rand .1 em oben und unten, Zeilenabstand lh, letzte Zeile 1,18 em)
export const druckH = (e, z, lh = 1.3) => e * (.2 + lh * (z - 1) + 1.18);

// Bauzustand b in Ruhe je Haltepunkt (gleich im Rezept, werkzeug/haltepunkte/neuewebsite.mjs, das ihn von hier liest): eingang 0, wand .3, onkologie .5, soundhealing .7, baeckerei .9, ausgang .9.
// Halt „wand“: Wand, Ablage, Front und die drei Geräte mit ihren Bildschirmfotos bauen sich in der Fahrt dorthin auf (Rezept: aufbau bis WAND_AUFBAU), also schon im Überflug aus der
// Eröffnung; im Ereignis am Halt erscheint nur noch der Leistungssatz (SZENENBAU.md 10.1: kein Halt vor leerer Fläche). WAND_BAU: Anteile des Fensters b 0 … .3 (u 0 … 1).
// Halte der Geräte: im Ereignis (b vom vorigen Wert auf den eigenen) erscheinen Titel, Satz und Adresse auf der Front; sie bleiben danach stehen wie die Bildschirmfotos (Erik, 10.11.2026).
export const BAU = { eingang: 0, wand: .3, onkologie: .5, soundhealing: .7, baeckerei: .9, ausgang: .9 };
export const WAND_BAU = { wand: [.02, .26], shelf: [.22, .36], front: [.32, .48], geraet: i => [.44 + .1 * i, .62 + .1 * i], foto: i => [.6 + .1 * i, .7 + .1 * i], kopf: [.9, .95], satz: [.92, 1] };
export const WAND_AUFBAU = .3 * WAND_BAU.kopf[0];
export const EREIGNIS = {
  wand: { sek: 1.2 },                                                // nur Eyebrow und Leistungssatz (der Rest steht schon)
  geraet: { sek: 1.0, text: [.1, .8] }                               // Titel, Satz und Adresse blenden ein (Anteile des Ereignisses)
};

// ---------- Maße je Format ----------
export function masse(f) {
  const N = f === "n", SC = N ? .82 : 1, F = FRONT[f];
  const PITCH = N ? 5.4 : 7.4, cxs = [-PITCH, 0, PITCH], WL = 3 * PITCH + .9, X0 = -WL / 2;      // Breitbild 7,4: auch in 16:9 (1920 × 1080, 1366 × 768) ragt am Halt eines Geräts kein Nachbar ins Bild
  const ZW = -2.0, DS = N ? 1.2 : 1.3, ZF = ZW + DS, HF = N ? 3.0 : 2.1;
  const geraete = ["monitor", "laptop", "handy"].map((g, i) => {
    const sp = SPEC[g], k = SC * GROESSE[f][g], s = {};
    for (const key of Object.keys(sp)) s[key] = key === "lean" ? sp[key] : sp[key] * k;
    const W = s.dw + 2 * s.bx, Hs = s.dh + s.bt + s.bb, cx = cxs[i];
    // Lage auf der Ablage: Monitor und Handy stehen bei v = .6 DS (ab der Wand), der Laptop mit dem Scharnier des Deckels an der Hinterkante des Tastaturteils
    let zP, top, vz = DS * .6, vF = 0, vB = 0;
    if (g === "laptop") { vF = DS - .1; vB = vF - s.bd; zP = ZW + vB; top = HF + s.base + Hs * Math.cos(s.lean); }
    else { zP = ZW + vz; top = HF + (s.neck || 0) + Hs; }
    return { art: g, i, s, k, W, Hs, cx, zP, vz, vF, vB, top, x0: cx - W / 2, x1: cx + W / 2 };
  });
  // Leistungssatz auf der Rückwand: über den Geräten, deren Breite er überdeckt; darüber das Eyebrow (kopfY0 … kopfY1)
  const hW = druckH(F.eW, F.wandZeilen, F.lhW), hE = druckH(F.eE, 1, 1.3), wx = F.wandBreite / 2;
  const unter = Math.max(HF, ...geraete.filter(g => g.x1 > -wx && g.x0 < wx).map(g => g.top));
  const wandY0 = unter + .3, wandY1 = wandY0 + hW, kopfY0 = wandY1 + F.gapE, kopfY1 = kopfY0 + hE, HW = kopfY1 + .42;
  // Weg des Punktes am Boden (y c0): Spur vor der Front (zL), Kehre (zA) weit vor der Wand, damit Anfahrt und Kehre an den Geräte-Halten unter dem Bildrand liegen (die Linie läuft dort sonst
  // durch Bildmitte, Knöpfe und Fußzeile); Halt „wand“ kurz vor der Kehre (z1); links und rechts der Wand (xL, xR)
  const c0 = .035, zL = ZF + .35, zA = zL + 4.2, z1 = zA + .6, xL = X0 + .5, xR = -X0 + .6;
  return { N, SC, PITCH, cxs, WL, X0, ZW, DS, ZF, HF, HW, geraete, hW, hE, wandY0, wandY1, kopfY0, kopfY1, wx, c0, zL, zA, z1, xL, xR, F };
}

// ---------- Bildschirme (bildschirm.js) ----------
// SCHIRM: Entwurfsfläche je Gerät und Format in CSS-px (W × H), so gewählt, dass am Halt 1 Entwurfs-px ungefähr 1 Bild-px ist (1440 × 900 bzw. 390 × 844).
// Das Seitenverhältnis ist das der Anzeige des Geräts (SPEC) und das der Bildschirmfotos (Monitor und Laptop 16:10, Handy 390:845).
// Die Anzeige zeigt das Bildschirmfoto der Startseite; davor (das Gerät klappt gerade auf) eine ruhige Papierfläche ohne Text. Die ganze Fläche ist am Halt ein Link (neuer Tab).
export const SCHIRM = {
  monitor: { d: { W: 600, H: 375 }, n: { W: 320, H: 200 } },
  laptop: { d: { W: 480, H: 300 }, n: { W: 272, H: 170 } },
  handy: { d: { W: 190, H: 411 }, n: { W: 160, H: 346 } }
};
const PAPIER = "#eef1f6";
// z = { foto: 0 … 1 } (Bildschirmfoto blendet ein), p = Projekt (inhalt/neuewebsite.js), f = "d" | "n", label = Beschriftung des Links (inhalt/neuewebsite.js, LINK_LABEL)
export function schirmLayout(z, p, f, label) {
  const { W, H } = SCHIRM[p.geraet][f];
  return [
    { t: "r", x: 0, y: 0, w: W, h: H, f: PAPIER },
    { t: "i", x: 0, y: 0, w: W, h: H, src: p.bild, o: +z.foto.toFixed(3) },          // immer in der Liste (feste Reihenfolge der Knoten in bildschirm.js), unsichtbar bis zur Ankunft
    { t: "a", x: 0, y: 0, w: W, h: H, href: p.url, target: "_blank", rel: "noopener", label }
  ];
}
