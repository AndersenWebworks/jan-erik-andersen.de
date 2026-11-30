// Die Modelle der Szene „Neue Website“, frei auf der Seite: Monitor (Onkologie Laatzen), Laptop (Soundhealing Hamburg) und Handy (Bäckerei Behrens) als Papiergeräte mit den Bildschirmfotos.
// Bau der Geräte aus entwurf-2026-11/seite/neuewebsite-raum.js (Abschnitt „Geräte mit Projektname, Satz und Adresse“) übernommen: Rahmen und helle Fläche als Druck, Monitor mit Hals und Standfuß,
// Laptop mit Tastaturteil (Platte mit Randstreifen, Tastatur als Druck) und Deckel, der sich an der Hinterkante aufstellt, Handy als stehendes Blatt; Gerüst (Haarlinien des fertigen Geräts)
// und Bleistiftspur wie dort. Die Bildschirme sind die von bildschirm.js (Textur mit dem Bildschirmfoto; schirmLayout und SCHIRM aus entwurf-2026-11/seite/neuewebsite-schirme.js).
// Weggelassen: Plakat, Projektnamen als Lettern, Satz und Adresse als Druck (die Texte stehen als HTML in der Seite), Bogen, Raster, Weg des Punktes (seite.js zeichnet die Linie).
// Kein scharfes HTML über den Bildschirmen: der Laptop verdeckt den Monitor ein Stück, ein HTML-Bildschirm läge darüber. Die Links stehen im Text daneben.
// Neu: weicher Schatten unter jedem Gerät, solange es steht. Stellung der Geräte: lage.js (NW), Zeiten des Aufbaus: ablauf.js (NW_BAU).
import { bildschirm, bildBereit } from "./bildschirm.js";
import { PROJEKTE, LINK_LABEL } from "./inhalt/neuewebsite.js";
import { geraeteNW } from "./lage.js";
import { NW_BAU, NW_B, nwDreh, zeitVon } from "./ablauf.js";

const ink = a => `rgba(48,48,51,${a})`;
const SCR = "#3a3a3e";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// Entwurfsfläche je Gerät und Format in CSS-px (W × H), Seitenverhältnis wie die Anzeige (aus neuewebsite-schirme.js)
const SCHIRM = {
  monitor: { d: { W: 600, H: 375 }, n: { W: 320, H: 200 } },
  laptop: { d: { W: 480, H: 300 }, n: { W: 272, H: 170 } },
  handy: { d: { W: 190, H: 411 }, n: { W: 160, H: 346 } }
};
const PAPIER = "#eef1f6";
// z = { foto: 0 … 1 }, p = Projekt, f = Format, label = Beschriftung des Links (aus neuewebsite-schirme.js, unverändert)
function schirmLayout(z, p, f, label, src = p.bild) {
  const { W, H } = SCHIRM[p.geraet][f];
  return [
    { t: "r", x: 0, y: 0, w: W, h: H, f: PAPIER },
    { t: "i", x: 0, y: 0, w: W, h: H, src, o: +z.foto.toFixed(3) },
    { t: "a", x: 0, y: 0, w: W, h: H, href: p.url, target: "_blank", rel: "noopener", label }
  ];
}
// Bleistiftskizze auf der noch leeren Anzeige (Polish C3, Muss; Befund: weiße Bildschirme bis zum Halt): ein Seitenentwurf in feinen Strichen, wie mit dem Bleistift auf das Papier gezogen
// (Kopfleiste mit Navigation, Bildfläche mit Kreuz, Zeilen, drei Karten; hochkant untereinander). Keine Schrift. Das Bildschirmfoto blendet darüber ein, wenn der Punkt zum Gerät fährt.
// X, Y, w, h: Anzeige in Bildpunkten des Drucks; hoch: Handy
function skizze(x, X, Y, w, h, hoch) {
  const lw = Math.max(1, Math.min(w, h) * .006), m = Math.min(w, h) * (hoch ? .07 : .05);
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip();
  x.lineCap = "round"; x.lineJoin = "round";
  // Strich mit kleinem Überstand an beiden Enden (Bleistift), leicht versetzter zweiter Zug bei langen Linien
  const zug = (a, b, c, d, al = .26) => {
    const L = Math.hypot(c - a, d - b) || 1, ux = (c - a) / L, uy = (d - b) / L, o = lw * 2.2;
    x.strokeStyle = ink(al); x.lineWidth = lw; x.beginPath(); x.moveTo(a - ux * o, b - uy * o); x.lineTo(c + ux * o, d + uy * o); x.stroke();
    if (L > w * .3) { x.strokeStyle = ink(al * .45); x.beginPath(); x.moveTo(a + ux * L * .04, b + uy * L * .04 + lw * .9); x.lineTo(c - ux * L * .1, d - uy * L * .1 + lw * .7); x.stroke(); }
  };
  const box = (a, b, c, d, al) => { zug(a, b, c, b, al); zug(c, b, c, d, al); zug(c, d, a, d, al); zug(a, d, a, b, al); };
  const zeilen = (a, b, c, n, g, al = .2) => { for (let i = 0; i < n; i++) zug(a, b + i * g, i === n - 1 ? a + (c - a) * .62 : c, b + i * g, al); };
  const x0 = X + m, x1 = X + w - m, y0 = Y + m;
  if (!hoch) {
    const kh = h * .12;
    zug(X, Y + kh, X + w, Y + kh, .22);                                                          // Kopfleiste
    box(x0, Y + kh * .32, x0 + w * .1, Y + kh * .68, .3);                                       // Marke
    for (let i = 0; i < 4; i++) { const a = x1 - w * (.36 - i * .09); zug(a, Y + kh * .5, a + w * .055, Y + kh * .5, .22); }
    const hy0 = Y + kh + m, hy1 = hy0 + h * .42, hx1 = x0 + w * .52;
    box(x0, hy0, hx1, hy1, .28); zug(x0, hy0, hx1, hy1, .12); zug(hx1, hy0, x0, hy1, .12);     // Bildfläche mit Kreuz
    const tx = hx1 + w * .05; zug(tx, hy0 + h * .04, x1, hy0 + h * .04, .34);                    // Titel und Zeilen daneben
    zeilen(tx, hy0 + h * .12, x1, 4, h * .055);
    box(tx, hy1 - h * .085, tx + w * .16, hy1, .3);                                             // Knopf
    const cy0 = hy1 + m * 1.2, cy1 = Y + h - m * .6, cw = (x1 - x0 - 2 * m) / 3;
    for (let i = 0; i < 3; i++) { const a = x0 + i * (cw + m); box(a, cy0, a + cw, cy1, .22); }
  } else {
    const kh = h * .07;
    zug(X, Y + kh, X + w, Y + kh, .22);
    box(x0, Y + kh * .3, x0 + w * .22, Y + kh * .7, .3);
    for (let i = 0; i < 3; i++) zug(x1 - w * .14, Y + kh * (.34 + i * .16), x1, Y + kh * (.34 + i * .16), .24);   // Menü
    const hy0 = Y + kh + m, hy1 = hy0 + h * .3;
    box(x0, hy0, x1, hy1, .28); zug(x0, hy0, x1, hy1, .12); zug(x1, hy0, x0, hy1, .12);
    zug(x0, hy1 + h * .05, x1 - w * .1, hy1 + h * .05, .34);
    zeilen(x0, hy1 + h * .1, x1, 5, h * .04);
    box(x0, hy1 + h * .33, x0 + w * .5, hy1 + h * .38, .3);
    box(x0, hy1 + h * .44, x1, Y + h - m, .2);
  }
  x.restore();
}
// Tastatur des Laptops (aus entwurf-2026-11/seite/zeichnungen.js, keyboard)
function tastatur(x, W, H) {
  const cols = 14, rows = 5, g = W * .006, kw = (W - g * (cols + 1)) / cols, kh = (H * .78 - g * (rows + 1)) / rows;
  x.strokeStyle = ink(.32); x.lineWidth = Math.max(1, W * .0016);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    let X = g + c * (kw + g), w = kw;
    if (r === rows - 1 && c >= 4 && c <= 9) { if (c !== 4) continue; w = kw * 6 + g * 5; }
    rr(x, X, g + r * (kh + g), w, kh, kw * .12); x.stroke();
  }
}

// Tonwert je Bildschirmfoto (Reparaturrunde 3, K4; Befund Schlussdurchsicht: das Foto der Onkologie wirkte neben den beiden anderen dunkel, das Praxisfoto darin liegt im
// Mittel bei 137 von 255): Anhebung der Mitteltöne, Weiß und Schwarz bleiben (Kurve v + a · v · (1 − v)). Die Datei bleibt unverändert, die Textur bekommt eine getönte Kopie.
const TONWERT = { onkologie: .3 };
async function getoent(src, a) {
  try {
    const im = new Image(); im.crossOrigin = "anonymous"; im.src = new URL(src, document.baseURI).href; await im.decode();
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data, lut = new Uint8ClampedArray(256);
    for (let i = 0; i < 256; i++) { const v = i / 255; lut[i] = Math.round(255 * (v + a * v * (1 - v))); }
    // in Stücken (Ladezeit, 30.11.2026): das Foto am Stück umzurechnen war eine einzelne Aufgabe von rund 100 ms, jetzt gibt der Browser nach jedem Stück den Hauptthread frei
    for (let i = 0, ende = 0; i < p.length; i = ende) { ende = Math.min(p.length, i + 4 * 120000); for (; i < ende; i += 4) { p[i] = lut[p[i]]; p[i + 1] = lut[p[i + 1]]; p[i + 2] = lut[p[i + 2]]; } if (ende < p.length) await new Promise(r => setTimeout(r)); }
    x.putImageData(d, 0, 0);
    const blob = await new Promise(r => c.toBlob(r, "image/webp", .92));
    return blob ? URL.createObjectURL(blob) : src;
  } catch { return src; }
}

export async function modelle(K, fmt) {
  const { F, R, Q, THREE, sm } = K, N = fmt === "n", GS = geraeteNW(fmt);
  // Bildschirmfotos vor dem Bau laden (höchstens 4 s): die Textur zeigt das Foto dann vom ersten Zeichnen an (Erik, 11.11.2026); getönte Kopien (TONWERT) im selben Fenster
  const BILD = Object.fromEntries(PROJEKTE.map(p => [p.id, p.bild]));
  const toenen = Promise.all(PROJEKTE.filter(p => TONWERT[p.id]).map(async p => { const u = await getoent(p.bild, TONWERT[p.id]); BILD[p.id] = u; await bildBereit(u); }));
  await Promise.race([Promise.all([...PROJEKTE.map(p => bildBereit(p.bild)), toenen]), new Promise(r => setTimeout(r, 4000))]);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const GERC = c3("#d8dbe1"), LAPC = c3("#dee1e6"), STEMC = c3("#c1c4c9");
  const PX = N ? 170 : 220;                                             // Auflösung der Gerätedrucke (px je Einheit)
  const FOTO = { foto: 1 };
  const quiet = [], tags = [], schirme = [];

  for (const G of GS) {
    const { i, art, s, W, Hs, cx, zP } = G, p = PROJEKTE[i], tag = "nw-g" + i, k = art === "monitor" ? s.dw / 3 : 1;   // Fuß des Monitors wächst mit der Anzeige (lage.js NW_SPEC)
    const [g0, g1] = NW_BAU.geraet(i), bs = u => g0 + (g1 - g0) * u, ds = (a, b) => bs(b) - bs(a);
    const [f0, f1] = NW_BAU.foto(i);
    F.part(tag, g0 - .02, .015); tags.push(tag);
    // Rahmen des Geräts; die Anzeige selbst trägt der Bildschirm, hier nur die helle Fläche darunter
    const face = () => K.decal(Math.round(W * PX), Math.round(Hs * PX), (x, Wp, Hp) => {
      const q = Wp / W;
      x.fillStyle = SCR; rr(x, 0, 0, Wp, Hp, s.rad * q); x.fill();
      if (art === "handy") { x.fillStyle = "#55555a"; rr(x, Wp / 2 - .14 * q, .05 * q, .28 * q, .032 * q, .016 * q); x.fill(); }
      x.fillStyle = "#eef1f6"; rr(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, Math.min(s.dw, s.dh) * q * .018); x.fill();
      skizze(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, art === "handy");
    }, W, Hs, bs(.7), ds(.7, 1));
    let nd, vDisp;
    if (art === "laptop") {
      // Tastaturteil (flache Platte mit Randstreifen) und Deckel, der sich an der Hinterkante aufstellt; das Scharnier des Deckels liegt bei z zP
      const Wb = W + .1 * k, bx0 = cx - Wb / 2, bx1 = bx0 + Wb, zB = zP, zF = zB + s.bd;
      const base = K.slab(R, bx0, bx1, zF, zB, s.base, bs(.02), ds(.02, .4), { walls: "flr", col: LAPC, over: .03 });
      const KBD = s.bd * .6;
      K.onFlat(base, K.decal(600, Math.round(600 * KBD / (Wb - .2)), tastatur, Wb - .2, KBD, bs(.3), ds(.3, .5)), (bx0 + bx1) / 2, zB + .07 + KBD / 2, .004);
      nd = K.panel(base, [bx0 + .05 * k, zB], [bx1 - .05 * k, zB], [0, -1], bs(.35), ds(.35, 1), Q - s.lean, { over: .03, own: R });
      K.rect(nd, 0, 0, W, Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, Hs / 2, 1, null, .004);
      vDisp = Hs - s.bt - s.dh / 2;
    } else {
      const neck = s.neck || 0;
      nd = K.panel(R, [cx - W / 2, zP], [cx + W / 2, zP], [0, -1], bs(.05), ds(.05, 1), Q - s.lean, { over: .03 });
      if (neck) K.rect(nd, W / 2 - s.nw / 2, 0, W / 2 + s.nw / 2, neck + .02, STEMC, .5);
      K.rect(nd, 0, neck, W, neck + Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, neck + Hs / 2, 1, null, .004);
      vDisp = neck + Hs - s.bt - s.dh / 2;
      if (neck) {                                                                  // Standfuß des Monitors auf dem Papier
        const fw2 = 1.15 * k, fd = .5 * k;
        K.onFlat(R, K.decal(Math.round(fw2 * 140), Math.round(fd * 140), (x, Wp, Hp) => {
          x.fillStyle = "#c1c4c9"; rr(x, 0, 0, Wp, Hp, Hp * .35); x.fill();
          x.strokeStyle = ink(.28); x.lineWidth = Math.max(1.2, Hp * .03); rr(x, 1, 1, Wp - 2, Hp - 2, Hp * .35); x.stroke();
        }, fw2, fd, bs(.05), ds(.05, .3)), cx, zP - .02, .004);
      }
    }
    quiet.push(nd);
    // Bildschirm: Textur mit dem Bildschirmfoto (vor dem Bau geladen, einmal gezeichnet), blendet ein, wenn das Gerät steht
    const SS = SCHIRM[art][fmt];
    const B = bildschirm(K, {
      name: "neuewebsite-" + p.id, W: SS.W, H: SS.H, w: s.dw, h: s.dh, layout: z => schirmLayout(z, p, fmt, LINK_LABEL(p), BILD[p.id]), zustand: () => FOTO,
      sicht: () => 0, aktiv: () => false, klippen: false, textur: fmt === "n" ? 3.5 : 2,          // Handy: am Halt groß im Feld (buehne3d.js neueWebsite fokusNW), Textur darum feiner
      aufsetzen: pr => K.onPanel(nd, pr, W / 2, vDisp, 1, null, .008)
    });
    B.pr.on = f0; B.pr.fade = f1 - f0;
    schirme.push(B);
    // Schatten unter dem Gerät, sobald es steht. Monitor (Polish P2): nur unter dem Standfuß (vorher so breit wie der Bildschirm: ein blauer Streifen links neben dem Fuß im Papier)
    const [s0, s1] = NW_BAU.schatten(i), b = G.box, fb = art === "monitor" ? { x0: cx - .575 * k, x1: cx + .575 * k } : b;
    K.schatten(fb.x0, fb.x1, b.z0, b.z1, x => sm((x - s0) / (s1 - s0)) * .9);
  }

  // Konstruktionsphase: Gerüst (Umrisse des fertigen Geräts bauen sich, bevor das Gerät steht) und Bleistiftspur
  GS.forEach((G, i) => { const w = NW_BAU.geruest(i); F.geruest({ tags: ["nw-g" + i], t0: w[0], t1: w[1], du: .012, a: .5 }); });
  F.spur({ tags, quiet, a: .3 });
  // Zeit der Bühne (szT, ablauf.js NW_PLAN) → Bauzustand b und Anteil der Drehung (lage.js NW.dreh)
  return { GS, schirme, bVon: t => zeitVon(t, NW_B), drehVon: nwDreh };
}
