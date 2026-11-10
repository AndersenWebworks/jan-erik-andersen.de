// Zeitplan der Szene „betreuung“ in Bauzustand b (reine Zahlen, ohne Browser; gelesen von betreuung.js und vom Rezept werkzeug/haltepunkte/betreuung.mjs).
// Die Ereignisse laufen bei Ankunft an einem Halt; dort steigt b gleichmäßig mit der Zeit (kern.js, haltTimeline). Darum ist b hier aus Sekunden gerechnet:
// RATE b je Sekunde Ereignis, überall gleich, Breitbild und hochkant.
// Aufbau (Bogen, Raster, Gerüst, Bildschirm, Uhr, Kalender, Schildchen stehen auf) läuft seit dem Umbau vom 10.11.2026 in der FAHRT zum ersten Halt (Rezept: aufbau in Fahrt 1,
// SZENENBAU 10.1: der erste Inhaltshalt steht nach der Ankunft nicht vor leerer Fläche). Das Ereignis von „titel“ beginnt bei b BAU1.
// Breitbild: Halt „titel“ zeigt Bogen und Bildschirm in einem Bild, sein Ereignis läuft von den Lettern bis zum wiederhergestellten Bildschirm (b HEIL).
// Hochkant: Halt „titel“ endet nach dem Leistungssatz (b TITEL_N), der Bildschirm (Schild, Update, Fehler, Wiederhergestellt) läuft im eigenen Halt „update“.
export const RATE = .06;
export const SEK = { bau: 2.6, lettern: 1.4, satz: 1.0, schild: .5, balken: 1.7, fehler: 1.7, heil: .7, uhr: 2.6, uhrSatz: .5, rasen: 1.6, kalender: 3.0, blaetter: 2.1, beleg: 2.8, karte: .28 };
const b = s => +(s * RATE).toFixed(4);
let t = 0;
const at = s => { t += s; return b(t); };
const BAU1 = at(SEK.bau), LETTERN1 = at(SEK.lettern), TITEL_N = at(SEK.satz);
const SCHILD1 = at(SEK.schild), BALKEN1 = at(SEK.balken), FEHLER1 = at(SEK.fehler), HEIL = at(SEK.heil);
const UHR_SATZ = b(t + SEK.uhrSatz), RASEN1 = b(t + SEK.uhrSatz + SEK.rasen), UHR = at(SEK.uhr);
const BLATT0 = b(t + .1), BLATT1 = b(t + .1 + SEK.blaetter), KALENDER = at(SEK.kalender);
const KARTEN0 = b(t + .1), BELEG_SATZ = b(t + .1 + 4 * SEK.karte + .25), BELEG = at(SEK.beleg);
// B: Bauzustand an den Stellen des Ablaufs
export const B = {
  bau0: 0, bau1: BAU1,                        // Aufbau: Raster, Gerüst, Gegenstände stehen auf (in der Fahrt zum Halt „titel“)
  lettern: BAU1, lettern1: LETTERN1,          // Überschrift steht aus dem Bogen auf
  satz: LETTERN1, titelN: TITEL_N,            // Leistungssatz erscheint; hochkant Ruhe von Halt „titel“
  schild: TITEL_N, schild1: SCHILD1,          // Schild „Update verfügbar“ springt auf
  balken1: BALKEN1,                           // Balken läuft durch die Zeile (das Update läuft)
  fehler1: FEHLER1,                           // Fehlerbild im Stil von WordPress steht (kippt in den ersten .3 s ein)
  heil: HEIL, update: HEIL,                   // Seite wiederhergestellt, Schild mit Haken; Ruhe Halt „titel“ (Breitbild) bzw. „update“ (hochkant)
  uhrSatz: UHR_SATZ, rasen1: RASEN1, uhr: UHR,   // Satz an der Uhr, Zeiger rasen bis rasen1; Ruhe Halt „uhr“
  blatt0: BLATT0, blatt1: BLATT1, kalSatz: BLATT1, kalender: KALENDER,   // Blätter schlagen um, danach der Satz; Ruhe Halt „kalender“
  karten0: KARTEN0, belegSatz: BELEG_SATZ, beleg: BELEG                   // Belege drucken sich auf die Schildchen, danach der Satz; Ruhe Halt „beleg“
};
// Dauer der Ereignisse je Halt (Sekunden) für das Rezept: Breitbild und hochkant (der Aufbau liegt in der Fahrt, nicht im Ereignis)
const r2 = v => +v.toFixed(2);
export const EREIGNIS = {
  d: { titel: r2(SEK.lettern + SEK.satz + SEK.schild + SEK.balken + SEK.fehler + SEK.heil), uhr: SEK.uhr, kalender: SEK.kalender, beleg: SEK.beleg },
  n: { titel: r2(SEK.lettern + SEK.satz), update: r2(SEK.schild + SEK.balken + SEK.fehler + SEK.heil), uhr: SEK.uhr, kalender: SEK.kalender, beleg: SEK.beleg }
};
