// Zeitplan der Szene „betreuung“ in Bauzustand b (reine Zahlen, ohne Browser; gelesen von betreuung.js und vom Rezept werkzeug/haltepunkte/betreuung.mjs).
// Die Ereignisse laufen bei Ankunft an einem Halt; dort steigt b gleichmäßig mit der Zeit (kern.js, haltTimeline). Darum ist b hier aus Sekunden gerechnet:
// RATE b je Sekunde Ereignis, überall gleich, Breitbild und hochkant. Sekunden nach dem Drehbuch (konzept/drehbuecher/6-betreuung.md, Abschnitt 5), dazu der Aufbau
// der Gegenstände zu Beginn von Halt 1 (Bogen, Raster, Gerüst, Bildschirm, Uhr, Kalender stehen auf; Vorbild: Aufbau des Tisches in der Eröffnung).
// Breitbild: Halt 1 „titel“ zeigt Bogen und Bildschirm in einem Bild, sein Ereignis läuft vom Aufbau bis zum Haken (bis b UPDATE).
// Hochkant: Halt 1 „titel“ endet nach dem Leistungssatz (b TITEL_N), das Update-Schild läuft im eigenen Halt „update“ (Kamera nah an der Zeile, Drehbuch Abschnitt 7).
export const RATE = .06;
export const SEK = { bau: 2.6, lettern: 1.4, satz: 1.0, schild: .5, balken: 1.7, haken: .4, uhr: 2.4, uhrSatz: .5, rasen: 1.6, kalender: 3.0, blaetter: 2.1, beleg: 2.2, karte: .3 };
const b = s => +(s * RATE).toFixed(4);
let t = 0;
const at = s => { t += s; return b(t); };
const BAU1 = at(SEK.bau), LETTERN1 = at(SEK.lettern), TITEL_N = at(SEK.satz);
const SCHILD1 = at(SEK.schild), BALKEN1 = at(SEK.balken), UPDATE = at(SEK.haken);
const UHR_SATZ = b(t + SEK.uhrSatz), RASEN1 = b(t + SEK.uhrSatz + SEK.rasen), UHR = at(SEK.uhr);
const BLATT0 = b(t + .1), BLATT1 = b(t + .1 + SEK.blaetter), KALENDER = at(SEK.kalender);
const KARTEN0 = b(t + .1), BELEG_SATZ = b(t + .1 + 3 * SEK.karte + .2), BELEG = at(SEK.beleg);
// B: Bauzustand an den Stellen des Ablaufs
export const B = {
  bau0: 0, bau1: BAU1,                        // Aufbau: Raster, Gerüst, Gegenstände stehen auf
  lettern: BAU1, lettern1: LETTERN1,          // Überschrift steht aus dem Bogen auf
  satz: LETTERN1, titelN: TITEL_N,            // Leistungssatz erscheint; hochkant Ruhe von Halt „titel“
  schild: TITEL_N, schild1: SCHILD1,          // Schild „Update verfügbar“ springt auf
  balken1: BALKEN1, update: UPDATE,           // Balken läuft durch die Zeile, Schild wird zum Haken; Ruhe Halt „titel“ (Breitbild) bzw. „update“ (hochkant)
  uhrSatz: UHR_SATZ, rasen1: RASEN1, uhr: UHR,   // Satz an der Uhr, Zeiger rasen bis rasen1; Ruhe Halt „uhr“
  blatt0: BLATT0, blatt1: BLATT1, kalSatz: BLATT1, kalender: KALENDER,   // Blätter schlagen um, danach der Satz; Ruhe Halt „kalender“
  karten0: KARTEN0, belegSatz: BELEG_SATZ, beleg: BELEG                   // Schildchen klappen auf, danach der Ausgangssatz; Ruhe Halt „beleg“
};
// Dauer der Ereignisse je Halt (Sekunden) für das Rezept: Breitbild und hochkant
const r2 = v => +v.toFixed(2);
export const EREIGNIS = {
  d: { titel: r2(SEK.bau + SEK.lettern + SEK.satz + SEK.schild + SEK.balken + SEK.haken), uhr: SEK.uhr, kalender: SEK.kalender, beleg: SEK.beleg },
  n: { titel: r2(SEK.bau + SEK.lettern + SEK.satz), update: r2(SEK.schild + SEK.balken + SEK.haken), uhr: SEK.uhr, kalender: SEK.kalender, beleg: SEK.beleg }
};
