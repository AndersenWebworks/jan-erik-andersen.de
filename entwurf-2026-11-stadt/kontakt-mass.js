// Maße der Szene „kontakt“ (Szene 9, Drehbuch konzept/drehbuecher/9-kontakt.md): eine Stelle für alle Zahlen, die Modell (kontakt.js), Kontaktkarte (kontakt-karte.js),
// Rezept der Haltepunkte (werkzeug/haltepunkte/kontakt.mjs) und Prüfung (inhalt/kontakt.js) gemeinsam brauchen. Reine Zahlen, ohne three.js und ohne DOM (läuft auch in node).
//
// Szenenkoordinaten (wie jede Szene, vorn = +z, y oben): die Tafel steht mit ihrer Vorderseite bei z = ZB (Scharnier am Boden), die Kontaktkarte liegt mittig auf ihr.
// Die Karte ist gefaltet wie eine Klappkarte und klappt am Halt 9.1 auf: Breitbild links die Überschrift und der Satz, rechts (Blatt, Falz senkrecht in der Mitte) die Kontaktwege;
// hochkant oben Überschrift und Satz, unten (Blatt, Falz waagerecht) die Kontaktwege. Entwurfs-px (E-px) der Karte: x nach rechts, y nach unten, Ursprung oben links; k = Welt je E-px.
// Eine Zahl ändern: hier, danach `node werkzeug/haltepunkte-bauen.mjs kontakt` (die Rahmungen der Haltepunkte lesen dieselben Zahlen).
export const ZB = 0;                  // Lage der Tafel (z ihrer Vorderseite)
export const C0 = .035;               // Mittellinie der roten Linie über der Fläche (Schlauch .03 liegt auf)
export const ROT = "#d40235";

export const MASS = {
  d: {
    k: 1 / 150, W: 1000, H: 300,      // Karte 6,67 × 2,0
    rand: .45, pfosten: .32, fuss: 1.0, // Tafel: Rand um die Karte, Breite der Pfosten, Höhe der Pfosten (Unterkante der Tafelfläche)
    falz: { x: 500 },                 // senkrechter Falz (E-px): rechts davon das Blatt mit den Kontaktwegen
    kopf: { x: 44, base: [90, 154], em: 49, breit: 376 },   // Überschrift: linke Kante, Grundlinien der zwei Zeilen, Schriftgröße (E-px, höchstens), verfügbare Breite
    satz: { x: 44, y: 182, W: 376, H: 96, z: 18, lh: 26, wt: 400 },                 // Fläche des Satzes (Bildschirm „kontakt-satz“, scharfes HTML am Halt)
    wege: { x: 500, y: 0, W: 500, H: 300 },                                     // Fläche der Kontaktwege (Bildschirm „kontakt-wege“ auf dem Blatt)
    // Zeilen der Kontaktwege (in der Fläche wege): links, rechts, Oberkante der ersten Zeile, Zeilenhöhe, Spalte der Werte, Schriftgrößen, Grundlinie in der Zeile
    zeilen: { x0: 80, x1: 456, y0: 36, h: 56, wertX: 178, zArt: 16, zWert: 18, zOrt: 17, base: 35, stapel: false }
  },
  n: {
    k: 1 / 100, W: 330, H: 470,       // Karte 3,3 × 4,7 (hochkant)
    rand: .45, pfosten: .3, fuss: 1.0,
    falz: { y: 220 },                 // waagerechter Falz: darunter das Blatt mit den Kontaktwegen
    kopf: { x: 22, base: [66, 110], em: 37.5, breit: 286 },
    satz: { x: 22, y: 128, W: 286, H: 80, z: 17, lh: 24, wt: 400 },
    wege: { x: 0, y: 220, W: 330, H: 250 },
    // hochkant: Art über dem Wert (gestapelt), Zeilenhöhe 60 E-px (Tippfläche mindestens 44 px im Bild)
    zeilen: { x0: 18, x1: 312, y0: 8, h: 60, wertX: 18, zArt: 16, zWert: 17.5, zOrt: 16.5, base: 23, base2: 47, stapel: true }
  }
};

// Abgeleitete Lagen (Welt, Szenenkoordinaten) je Format
export function geo(f) {
  const M = MASS[f], k = M.k, cw = M.W * k, ch = M.H * k;
  const kx0 = -cw / 2, kx1 = cw / 2, ky0 = M.fuss + M.rand, ky1 = ky0 + ch;
  const bw = cw + 2 * M.rand, bx0 = -bw / 2, bx1 = bw / 2, by1 = ky1 + M.rand;
  const X = px => kx0 + px * k, Y = py => ky1 - py * k;                // E-px der Karte → Welt
  // Linie: steigt vor dem linken Pfosten auf, steckt am linken Kartenrand ein (Höhe des Schlusspunkts), tritt am rechten Rand aus und läuft vor dem rechten Pfosten hinunter
  const xl = bx0 + M.pfosten / 2, xr = bx1 - M.pfosten / 2, xa = bx1 + .65;
  return { M, k, cw, ch, kx0, kx1, ky0, ky1, bw, bx0, bx1, by1, X, Y, xl, xr, xa,
    falzX: M.falz.x !== undefined ? X(M.falz.x) : null, falzY: M.falz.y !== undefined ? Y(M.falz.y) : null,
    // Boxen für die Rahmung (Rezept): ganze Karte, Kontaktwege (Zeilen), ganze Tafel
    karte: [[kx0, ky0, ZB], [kx1, ky1, ZB + .03]],
    wege: (() => { const Z = M.zeilen, W = M.wege, y0 = W.y + Z.y0, y1 = W.y + Z.y0 + 4 * Z.h; return [[X(W.x + Z.x0 - 8), Y(y1), ZB], [X(W.x + Z.x1 + 8), Y(y0), ZB + .03]]; })(),
    tafel: [[bx0, 0, ZB], [bx1, by1, ZB + .03]]
  };
}
