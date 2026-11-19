// Zeitachsen der beiden Bühnen: aus dem Scrollstand wird der Bauzustand b (und bei der Migration die Zeit der Haltepunkte szT). Reine Rechnung ohne three.js und ohne DOM.
// seite.js rechnet aus dem Scrollstand die Stützstellen (Lage der Halte im Dokument, lage.js), buehne3d.js zeichnet mit den Werten. Zurückscrollen spult alles zurück: nichts hängt an einer Uhr.
//
// Neue Website: b läuft beim Anrücken der Bühne von 0 auf 1 (Gerüst, Geräte klappen aus dem Papier auf, Bildschirmfotos blenden ein), danach steht das Bild; NW_BAU sind die Fenster je Gerät in b.
// Migration (wie entwurf-2026-11-traeger/migration-modelle/ablauf.js, Szene entwurf-2026-11/seite/migration-raum-masse.js): vier Halte satz, alt, mit, neu mit den Bauzuständen satz .12, alt .30,
// mit .62, neu 1; dazu in der Gesamtfassung vorspann .174 (der Röhrenmonitor steht schon, solange Überschrift und Einleitung stehen). Im Ereignis eines Halts läuft b gleichmäßig vom Wert des vorigen zu dem des Halts (e2b), dazwischen steht b still. Die Bildschirme (schirme.js) rechnen ihre Abläufe aus szT.

// ---------- Neue Website ----------
// Gerät i (0 Monitor, 1 Laptop, 2 Handy): Gerüst (Haarlinien des fertigen Geräts), Aufbau (Flächen klappen auf), Foto (Bildschirm blendet ein); gestaffelt, alles steht bei b = .9
export const NW_BAU = {
  geruest: i => [.02 + .1 * i, .2 + .1 * i],
  geraet: i => [.12 + .1 * i, .52 + .1 * i],
  foto: i => [.5 + .1 * i, .66 + .1 * i],
  schatten: i => [.3 + .1 * i, .55 + .1 * i]
};

// ---------- Migration ----------
// vorspann (Halt mit Überschrift und Einleitung, Gesamtfassung): der Röhrenmonitor klappt auf und steht, bevor der Katalog am Halt alt aufgeht. .174 = Ende des Aufklappens
// in der Szene (modelle-migration.js: e2b("alt", "satz", .3)); im Ereignis alt läuft b danach nur noch bis .30, der Katalog rechnet aus szT (schirme.js ev("alt")).
export const BZ = { satz: .12, vorspann: .174, alt: .30, mit: .62, neu: 1 };
export const e2b = (halt, prev, e) => BZ[prev] + (BZ[halt] - BZ[prev]) * e;
// Haltepunkte in szT (Einheit beliebig, nur die Verhältnisse zählen)
export const HZ = {
  T: 80,
  stops: [
    { name: "eingang", an: 0, ru: 0, b: 0 },
    { name: "satz", an: 0, ru: 10, b: BZ.satz },
    { name: "vorspann", an: 12, ru: 18, b: BZ.vorspann },
    { name: "alt", an: 20, ru: 30, b: BZ.alt },
    { name: "mit", an: 40, ru: 50, b: BZ.mit },
    { name: "neu", an: 60, ru: 70, b: BZ.neu }
  ]
};
// Bauzustand zur Zeit t: vor dem Ereignis eines Halts der Wert des vorigen, im Ereignis linear, danach der Wert des Halts
export function bVon(t) {
  let b = 0, prev = 0;
  for (const s of HZ.stops) {
    if (s.ru <= s.an) continue;
    if (t <= s.an) return prev;
    if (t < s.ru) return prev + (s.b - prev) * (t - s.an) / (s.ru - s.an);
    prev = s.b; b = s.b;
  }
  return b;
}

// ---------- Shops ----------
// Zeit szT der Szene (seite.js rechnet sie aus dem Scrollstand: lage.js SHOP.halte, SHOP.aufbau, SHOP.phase). −10 … 0 Aufbau von Laptop und Handy beim Anrücken der Bühne, dann je Halt Fahrt, Ereignis, Ruhe:
//   vorspann 0–10 der Punkt läuft zum Stecker (die Kamera steht; Halt mit Überschrift und Einleitung, die Zeiten der Szene bleiben, nur der Halt ist neu)
//   laptop  10–20 Ereignis (Lieferschein steht auf, Stempel, Steine legen sich), 20–30 Ruhe
//   palette 30–40 Fahrt (Kamera und Punkt), 40–50 Ereignis (Stapel Lage für Lage, Stempel Gewicht und Fracht), 50–60 Ruhe
//   hallen  60–70 Fahrt: die Kamera fährt zu den Hallen (sie bauen sich auf, das Rolltor fährt hoch), hält kurz, der Punkt geht ins Tor („an Händler“) und kommt daneben wieder heraus,
//           dann fährt sie seitlich weiter zur Terrasse (das Haus steht auf), der Lieferschein fährt mit; 70–80 Ereignis an der Terrasse (Unterbau, Platten Reihe für Reihe, Treppe, Deko,
//           dann geht der Punkt vor die Treppe, Haken „geliefert“, der letzte Stein legt sich in die Lücke), 80–90 Ruhe
// Bauzustand b wie in der Szene (Ruhe: laptop .435 statt .45: das Gerüst der Palette beginnt bei .445, palette .62), am Halt hallen neu geteilt (modelle-shops.js): Hallen bis .75, Haus bis .84
// (in der Fahrt), Terrasse ab .845, Platten .872–.95, Treppe .93–.96, Deko .955–1 (am Halt). Kamera als Folge von Halten, Punkt als Folge von Marken des Weges (lage.js wegShop)
export const SHOP_SZ = { aufbau: [-10, 0], vorspann: [0, 0, 10, 10], laptop: [10, 10, 20, 30], palette: [30, 40, 50, 60], hallen: [60, 70, 80, 90] };
export const SHOP_B = [[-10, 0], [0, .17], [10, .17], [20, .435], [40, .435], [50, .62], [61, .62], [64.5, .75], [69.4, .84], [71.8, .875], [76, .95], [78, 1]];
export const SHOP_KAM = [[30, "laptop"], [40, "palette"], [60, "palette"], [64.5, "hallen"], [66.3, "hallen"], [69.4, "terrasse"]];
// ls_b bei 68, vor der Ankunft der Kamera (69,4): Punkt und Lieferschein fahren der Kamera voraus; kämen sie mit ihr an, liefe die Karte im Bild links über die Schiene der Seite (Linie durch Schrift)
export const SHOP_PUNKT = [[10, "laptop"], [20, "laptop_aus"], [30, "laptop_aus"], [40, "palette"], [60, "palette"], [63.4, "ls_t"], [64.9, "halle"], [66.1, "halle_aus"], [68, "ls_b"],
  [78, "ls_b"], [79, "haus"]];
// Häkchen „an Händler“ (der Punkt erreicht das Tor) und „geliefert“ (der Punkt steht vor der Treppe), letzter Stein der Terrasse: [Anfang, Dauer] in szT
export const SHOP_HAKEN = [[64.7, 1.2], [79, 1.2]], SHOP_STEIN = [79.2, 1.4];
// Kamera zur Zeit t aus einer Folge [szT, Halt] (fahrende Kamera: Shops, Betreuung): [Halt a, Halt b, Anteil 0 … 1 (weich)]
export function kamFolge(K, t) {
  if (t <= K[0][0]) return [K[0][1], K[0][1], 0];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return [K[i - 1][1], K[i][1], u * u * (3 - 2 * u)]; }
  const z = K[K.length - 1][1]; return [z, z, 0];
}
export const shopKamBei = t => kamFolge(SHOP_KAM, t);

// ---------- gemeinsam ----------
// Wert aus dem Scrollstand: Stützstellen [scrollY, Wert] aufsteigend, dazwischen linear, außerhalb gehalten
export function zeitVon(y, punkte) {
  const n = punkte.length;
  if (!n) return 0;
  if (y <= punkte[0][0]) return punkte[0][1];
  if (y >= punkte[n - 1][0]) return punkte[n - 1][1];
  for (let i = 1; i < n; i++) {
    if (y <= punkte[i][0]) {
      const [y0, t0] = punkte[i - 1], [y1, t1] = punkte[i];
      return y1 > y0 ? t0 + (t1 - t0) * (y - y0) / (y1 - y0) : t1;
    }
  }
  return punkte[n - 1][1];
}
// Stützstellen aufsteigend halten (gleiche Scrollstände um 1 px auseinander)
export function steigend(pts) { for (let i = 1; i < pts.length; i++) if (pts[i][0] <= pts[i - 1][0]) pts[i][0] = pts[i - 1][0] + 1; return pts; }

// ---------- Schnittstellen ----------
// Zeit szT der Szene (seite.js rechnet sie aus dem Scrollstand: lage.js SST.halte, SST.aufbau, SST.phase). −10 … 0 Aufbau von Brettern und Website-Bildschirm beim Anrücken, dann je Halt Fahrt, Ereignis, Ruhe:
//   vorspann 0–10 der Punkt läuft in den Fuß des Website-Bildschirms (Halt mit Überschrift und Zeile, wie Shops; die Zeiten der Szene bleiben, nur der Halt ist neu)
//   geraete 10–20 Ereignis (Geräte stehen auf, drei Kabel laufen), 20–30 Ruhe
//   erp     30–40 der Punkt läuft auf der Bodenlinie vor die Warenwirtschaft, 40–50 Ereignis (Stecker stößt an, das rote Zwischenstück faltet sich auf, Stecker steckt), 50–60 Ruhe
//   wbg     60–70 Fahrt: das Bild schiebt sich zum zweiten Brett (SST_PAN), der Punkt läuft mit in den Fuß des Portals, 70–80 Ereignis (Portal, Drehteller, Produkt), 80–90 Ruhe
//   login   90–100 der Punkt läuft vor die Login-Tafel, 100–110 Ereignis (Tafel, Schloss, Kabel zu Kundendaten und Bewerbungen, Haken im Portal), 110–120 Ruhe
// Bauzustand b wie in der Szene (entwurf-2026-11/seite/schnittstellen-raum-masse.js BAU: eingang .10, geraete .30, erp .50, wbg .70, login .90; die Fahrt zum Halt login baut dort nichts mehr)
export const SST_SZ = { aufbau: [-10, 0], vorspann: [0, 0, 10, 10], geraete: [10, 10, 20, 30], erp: [30, 40, 50, 60], wbg: [60, 70, 80, 90], login: [90, 100, 110, 120] };
export const SST_B = [[-10, 0], [0, .10], [10, .10], [20, .30], [40, .30], [50, .50], [70, .50], [80, .70], [90, .70], [100, .716], [110, .90]];
// Verschiebung des Bildes (0 = erstes Brett, 1 = zweites Brett), weich
export const SST_PAN = [[60, 0], [70, 1]];
export function sstPan(t) { const u = zeitVon(t, SST_PAN); return u * u * (3 - 2 * u); }
// Uhr der Ereignisse wie die Szene (schnittstellen-raum-masse.js bS): Sekunden im Ereignis eines Halts → b, Anfang und Ende 35 % langsamer
export const SST_BAU = { eingang: .10, geraete: .30, erp: .50, wbg: .70, login: .90 };
export const SST_SEK = { geraete: 4.6, erp: 5.1, wbg: 4.3, login: 4.3 };
const SST_VOR = { geraete: SST_BAU.eingang, erp: SST_BAU.geraete, wbg: SST_BAU.erp, login: .716 };
const yeU = y => { y = Math.max(0, Math.min(1, y)); return y + .35 * (y * y * (3 - 2 * y) - y); };
export const sstS = (halt, s) => +(SST_VOR[halt] + (SST_BAU[halt] - SST_VOR[halt]) * yeU(s / SST_SEK[halt])).toFixed(4);

// ---------- Betreuung ----------
// Uhr der Ereignisse wie die Szene (entwurf-2026-11/seite/betreuung-zeit.js): b aus Sekunden, RATE b je Sekunde; der Aufbau (Bildschirm, Uhr, Kalender, Schildchen stehen auf) bis bau1.
// Weggelassen gegenüber der Szene: die Lettern der Überschrift und der Leistungssatz im Raum (stehen als HTML in der Seite); ihre Zeit (bau1 … schild) läuft mit dem Punkt zum Bildschirm, dort baut nichts.
// Fotos der Belege im Abstand von 0,42 s (Pacing der Raumfassung, betreuung-raum-masse.js ZEIT.beleg).
export const BET_RATE = .06;
export const BET_SEK = { bau: 2.6, lettern: 1.4, satz: 1.0, schild: .5, balken: 1.7, fehler: 1.7, heil: .7, uhr: 2.6, uhrSatz: .5, rasen: 1.6, kalender: 3.0, blaetter: 2.1, beleg: 2.8, karte: .42 };
export const BET_BZ = (() => {
  const S = BET_SEK, b = s => +(s * BET_RATE).toFixed(4);
  let t = 0; const at = s => { t += s; return b(t); };
  const bau1 = at(S.bau), lettern1 = at(S.lettern), schild = at(S.satz), schild1 = at(S.schild), balken1 = at(S.balken), fehler1 = at(S.fehler), heil = at(S.heil);
  const uhrSatz = b(t + S.uhrSatz), rasen1 = b(t + S.uhrSatz + S.rasen), uhr = at(S.uhr);
  const blatt0 = b(t + .1), blatt1 = b(t + .1 + S.blaetter), kalender = at(S.kalender);
  const karten0 = b(t + .1), beleg = at(S.beleg);
  return { bau1, lettern1, schild, schild1, balken1, fehler1, heil, update: heil, uhrSatz, rasen1, uhr, blatt0, blatt1, kalender, karten0, karte: b(S.karte), beleg };
})();
// Zeit szT der Szene (seite.js rechnet sie aus dem Scrollstand: lage.js BET.halte, BET.aufbau, BET.phase). −10 … 0 Aufbau beim Anrücken der Bühne, dann je Halt Fahrt, Ereignis, Ruhe:
//   vorspann  0–10 der Punkt läuft in den Fuß des Bildschirms (die Kamera steht; Halt mit Überschrift und Zeile, die Zeiten der Szene bleiben, nur der Halt ist neu)
//   titel    10–20 Ereignis (Schild „Update verfügbar“, Balken, Fehlerbild, „Wiederhergestellt“), 20–30 Ruhe
//   uhr      30–40 Fahrt (Kamera und Punkt) zur Tischuhr, 40–50 Ereignis (die Zeiger rasen einen Tag durch), 50–60 Ruhe
//   kalender 60–70 Fahrt zum Aufstellkalender, 70–80 Ereignis (fünf Blätter schlagen um, jedes mit Haken), 80–90 Ruhe
//   beleg    90–100 Fahrt zu den drei Schildchen, 100–110 Ereignis (die Fotos der betreuten Seiten drucken sich darauf, die Namen erscheinen), 110–120 Ruhe; danach läuft die Linie hinaus
export const BET_SZ = { aufbau: [-10, 0], vorspann: [0, 0, 10, 10], titel: [10, 10, 20, 30], uhr: [30, 40, 50, 60], kalender: [60, 70, 80, 90], beleg: [90, 100, 110, 120] };
export const BET_B = (() => { const Z = BET_BZ; return [[-10, 0], [0, Z.bau1], [10, Z.schild], [20, Z.heil], [40, Z.heil], [50, Z.uhr], [70, Z.uhr], [80, Z.kalender], [100, Z.kalender], [110, Z.beleg]]; })();
export const BET_KAM = [[30, "titel"], [40, "uhr"], [60, "uhr"], [70, "kalender"], [90, "kalender"], [100, "beleg"]];
export const betKamBei = t => kamFolge(BET_KAM, t);
// Punkt als Folge von Marken des Weges (lage.js wegBet): im Gerät zwischen *_in und *_aus (dort ist er der Zeiger im Bildschirm bzw. steckt), vor den Schildchen bei beleg
export const BET_PUNKT = [[10, "monitor_in"], [20, "monitor_aus"], [30, "monitor_aus"], [40, "uhr_in"], [50, "uhr_aus"], [60, "uhr_aus"], [70, "kal_in"], [80, "kal_aus"], [90, "kal_aus"], [100, "beleg"]];

// ---------- Gestaltung ----------
// Bauzustand b (staffelei.js bzw. gestaltung-raum-masse.js BAU, FL, AUF; ab dem Baum um .12 später, weil der Baum hier erst nach der Skizze aufsteht): Aufbau beim Anrücken bis .34
// (Bleistiftplan, Gerüst, Staffelei, Tafeln, Wand mit Fenster .15 bis .22, Laibung und Fensterkreuz bis .27; das Modell dreht sich dabei aus lage.js GES.dreh in die Frontalansicht; fertig im
// Halt vorspann, dort ändert sich b nicht mehr, der Punkt läuft nur bis auf die Ablage), Halt staffelei bis .52 (Skizze .36 bis .40, Baum .40 bis .50), novum bis .63 (Deckblatt klappt ab .535 nach hinten, Rückprall), audi bis .74,
// plakat bis .85. fl: Anfang des Wegklappens je Tafel, fd: Dauer bis zum Anschlag (danach Rückprall bis fd + .038).
export const GES_BZ = { aufbau: .34, staffelei: .52, novum: .63, audi: .74, plakat: .85,
  skizze: [.36, .028], schraffur: [.381, .019], baum: .40, fl: { deck: .535, novum: .645, audi: .755 }, fd: .05 };

// ---------- Werdegang ----------
// Zeit szT der Szene (seite.js rechnet sie aus dem Scrollstand: lage.js WER.halte, WER.aufbau): −10 … 0 Aufbau beim Anrücken der Bühne, Halt i läuft von 10 · i bis 10 · i + 10
// (Halt 0 ist der Vorspann ohne Ereignis, stufe1 … stufe5 laufen 10 … 60; modelle-werdegang.js zählt die Halte ebenso aus WER.halte).
// Bauzustand b wie die Szene (werdegang.js): Raster und Bastellinien bis B0, Stufe k im Fenster [B0 + (k − 1) · S, B0 + k · S]; hier steht die ganze Treppe beim Anrücken auf (fertig),
// an den Halten ändert sich b nicht mehr (die Zeichen rechnen ihr Ereignis aus szT und lage.js WER.phase).
export const WER_BZ = { B0: .1, S: .17, fertig: .95 };
export const WER_B = [[-10, 0], [0, WER_BZ.fertig]];

// ---------- Zusammenarbeit ----------
// Zeit szT der Szene (seite.js ART.zus rechnet sie aus dem Scrollstand: lage.js ZUS.halte, ZUS.aufbau, ZUS.phase): −10 … 0 Aufbau beim Anrücken (der Blick dreht sich ein), dann je Halt
// [Anfang, Ankunft, Ende des Ereignisses, Ende der Ruhe]: vorspann 0–10 der Punkt läuft vor das Tor (Halt mit Überschrift und Zeile; die Zeiten der Szene bleiben, nur der Halt ist neu),
// band 10–20 die Karte fährt hindurch und bekommt den Haken, 20–30 Ruhe; agentur 30–40 das Bild schiebt sich zum Tisch
// (der Punkt fährt mit), 40–50 der Bildschirm des Platzes geht an; unternehmen und team je: der Punkt läuft zum Platz, dann geht dessen Bildschirm an.
// Bauzustand b wie die Szene (zusammenarbeit-raum-masse.js BAU, B_FAHRT): alle Teile stehen bis .5, das Ereignis band läuft .5 → .6, die Plätze .6 → .65 → .7 → .75.
export const ZUS_SZ = { aufbau: [-10, 0], vorspann: [0, 0, 10, 10], band: [10, 10, 20, 30], agentur: [30, 40, 50, 60], unternehmen: [60, 70, 80, 90], team: [90, 100, 110, 120] };
export const ZUS_BZ = { aufbau: .5, band: .6, agentur: .65, unternehmen: .7, team: .75 };
export const ZUS_B = (() => { const Z = ZUS_BZ; return [[-10, 0], [0, Z.aufbau], [10, Z.aufbau], [20, Z.band], [40, Z.band], [50, Z.agentur], [70, Z.agentur], [80, Z.unternehmen], [100, Z.unternehmen], [110, Z.team]]; })();
const zusWeich = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
// Verschiebung des Bildes (0 am Band … 1 am Tisch) und Drehung des Blicks beim Anrücken (1 … 0)
export const zusPan = t => zusWeich(t, ZUS_SZ.agentur[0], ZUS_SZ.agentur[1]);
export const zusSchwenk = t => 1 - zusWeich(t, ZUS_SZ.aufbau[0], ZUS_SZ.aufbau[1]);

// ---------- Kontakt ----------
// Bauzustand b wie die Szene (entwurf-2026-11/seite/kontakt.js B): Bleistiftspur, Gerüst der Tafel, die Tafel steht auf, das Blatt der Klappkarte klappt zu (bis eingang, beim Anrücken der Bühne),
// am Halt karte klappt es wieder auf (bis offen). seite.js rechnet b direkt aus dem Scrollstand (lage.js KON.aufbau, KON.phase).
export const KON_BZ = { spur: .005, geruest: [.01, .06], tafel: [.05, .08], zu: [.13, .08], auf: [.27, .12], eingang: .24, offen: .42 };
