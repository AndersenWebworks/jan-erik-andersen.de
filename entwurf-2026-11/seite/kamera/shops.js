// Kamera-Stützstellen Szene „shops“ (Gerwing, Haltepunkte seit 09.11.2026). In der Szene führen die Haltepunkte die Kamera (werkzeug/haltepunkte/shops.mjs, kern.js Abschnitt „Haltepunkte“);
// die Schiene (kern.js buildFolge) gilt nur im Flug davor, am ersten Haltepunkt „eingang“ (Stellung der Schiene am Szenenanfang) und hinter dem letzten „ausgang“ (Anschluss Schnittstellen).
// Zwei Einstellungen (je ein Paar gleicher Stützstellen, l = 1, bindet die Schiene), Werte RELATIV ZUM PUNKT in Blickrichtung der Szene: c = [rechts, hoch, zurück], t = [rechts, hoch, voraus].
//   Eingang (u um 0): Überblick von hinten oben über den flachen Bogen, der Punkt steht im unteren Drittel, nicht im Streifen der Halteleiste und Pfeile (SZENENBAU.md 9.5).
//   Kamera rechts versetzt: die Linie hinter dem Punkt (zur Kamera hin) läuft nach links unten aus dem Bild, nicht durch Halteleiste und Pfeile rechts unten.
//   Hochkant steht die Kamera am Ausgang weiter rechts (5): die Fahrt vom Haus dorthin läuft rechts am Haus vorbei statt hindurch.
//   Ausgang (u um 600/650): hinter dem Punkt am Rand der Insel, Blick voraus zur nächsten Szene; der Punkt steht über dem Streifen der Bedienung.
// Fenster breit genug für den Vorgriff der Federn der Schiene (kern.js buildFolge, rund 14 vh). Ohne diese Einstellungen stand die Kamera der Schiene am Eingang knapp über dem Papier und der Punkt unten im Bild (Befund des Probelaufs, SZENENBAU.md 4.4).
// Von Hand gesetzt (nicht von kamera-bauen.mjs erzeugt). Gehört der Szene shops (SZENENBAU.md, Parallelbau). Die Stützstellen der früheren Szene Gerwing (kamera/gerwing.js) sind nicht mehr eingebunden.
const paar = (u0, u1, c, t) => [{ u: u0, c, t, l: 1 }, { u: u1, c, t, l: 1 }];
export default {
  d: [...paar(-.06, .07, [2.5, 9, 9], [-.8, 0, 3]), ...paar(.88, 1, [2.5, 4.5, 7], [-.5, 0, 3])],
  n: [...paar(-.06, .07, [2.5, 9, 8], [-1, 0, 4]), ...paar(.88, 1, [5, 5, 7], [-1.5, 0, 4])]
};
