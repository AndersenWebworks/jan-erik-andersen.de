// Zeitachsen der Bühnen: aus dem Scrollstand wird der Bauzustand b (und bei Migration, Shops, Schnittstellen, Betreuung, Werdegang, Zusammenarbeit die Zeit szT der Abschnitte). Reine Rechnung ohne three.js und ohne DOM.
// seite.js rechnet aus dem Scrollstand die Stützstellen (Lage der Abschnitte im Dokument, je Abschnitt sein Anteil am Scrollweg der Szene, lage.js *.strecke und *.anteil), buehne3d.js zeichnet mit den Werten.
// Zurück spult alles zurück: nichts hängt an einer Uhr. Alle Szenen stehen sticky im Fenster, der Scrollstand treibt den Ablauf stufenlos an (Erik, 20.11.2026: „Alle wie Migration“).
//
// Jede Bühne ist eine Folge von ABSCHNITTEN (Schritten), streng nacheinander, nie zwei zugleich; jeder hat seinen Anteil am Scrollweg (lage.js *.anteil je Name):
//   "fahrt": nur der Punkt (die Linie) fährt zum nächsten Haltepunkt; kein Modell animiert, die Kamera steht.
//   "anim":  eine Animation läuft (Aufbau eines Modells, ein Ereignis am Gerät, eine Kamerafahrt oder Verschiebung des Bildes); der Punkt steht. Steckt er im Gerät (Zeiger im Bildschirm), gehört das
//            zur Animation.
//   "halt":  nichts bewegt sich, nur ein Text kommt dazu (Kontakt: die Kontaktwege).
// Je Abschnitt: n Name (Schlüssel in lage.js *.anteil), art (siehe oben), tx Text ab diesem Schritt (Name des Halts in der Seite; null = kein Text, fehlt = der Text bleibt), dt Länge in der Zeitachse (Einheit beliebig, nur
// die Verhältnisse zählen; t: [von, bis] setzt sie von Hand) und die Kanäle, die er bewegt: b Bauzustand [von, bis], kam Kamerahalt [von, nach], pan Verschiebung des Bildes [0, 1], punkt Marken des
// Weges [von, nach] (oder Folge [[Marke, Anteil]]). Alle Kanäle stehen, wo der Schritt sie nicht bewegt: kanal() bildet daraus die Folgen SHOP_B, SHOP_KAM, SHOP_PUNKT, SST_B, SST_PAN … für buehne3d.js.
import { WER, SCHMAL, NW, MIG, SST } from "./lage.js";
const an = (n, o = {}) => ({ n, art: "anim", ...o });
const fa = (n, o = {}) => ({ n, art: "fahrt", ...o });
const ha = (n, o = {}) => ({ n, art: "halt", ...o });
// Schritte mit ihrer Zeit t0 … t1 (fortlaufend ab t0, je dt, oder von Hand mit t)
function zeitplan(liste, t0 = 0, dt = 10) {
  let t = t0;
  return liste.map(q => { const [a, b] = q.t || [t, t + (q.dt === undefined ? dt : q.dt)]; t = b; return { ...q, t0: a, t1: b }; });
}
const tabelle = P => Object.fromEntries(P.map(q => [q.n, [q.t0, q.t1]]));
// Handy (30.11.2026, Rundgang: „Station 27 hält mitten in der Überblendung, Station 29 mit halb umgeblättertem Kalender“): am Handy blendet der Text der Station eine Rampe vor dem Ende des
// Abschnitts aus (lage.js HANDY.rampe), die Station liegt davor. Die Folge [[b, Anteil]] eines Ereignisses läuft darum bis zum Anteil f des Abschnitts und steht dann auf ihrem Endwert; im Breitbild unverändert.
const HANDY_PLAN = typeof matchMedia === "function" && matchMedia(`(max-width: ${SCHMAL}px)`).matches;
const frueher = (folge, f) => HANDY_PLAN ? [...folge.map(([b, a]) => [b, +(a * f).toFixed(4)]), [folge[folge.length - 1][0], 1]] : folge;
// Handy, streng nacheinander (01.12.2026, Erik: „irgendwie beissen sich deine zooms jetzt hart mit der linie die durch die szene läuf teilweise wie zwei gegenläufige ideen“, Wahl „Streng nacheinander“):
// am Halt fährt die Kamera zum Gerät, während die Linie ruht; danach fährt sie zurück aufs Ganze, und erst dann läuft die Linie weiter. Kanal fok (nur am Handy gelesen) als Folge [[Station, Anteil]]:
//   zwischen(a, ganz, b, aus, ein): in einer Fahrt von Gerät a zu Gerät b erst zurück aufs Ganze (0 … aus), dort stehen (aus … ein), dann groß auf b (ein … 1)
const zwischen = (a, ganz, b, aus, ein) => [[a, 0], [ganz, aus], [ganz, ein], [b, 1]];
// Folge [[t, Wert]] eines Kanals k aus den Schritten (am Anfang und am Ende jedes Schritts, der ihn bewegt; dazwischen steht der Kanal)
function kanal(P, k) {
  const out = [];
  for (const q of P) {
    const v = q[k]; if (!v) continue;
    if (Array.isArray(v[0])) for (const [n, u] of v) out.push([q.t0 + (q.t1 - q.t0) * u, n]);
    else out.push([q.t0, v[0]], [q.t1, v[1]]);
  }
  return out;
}

// ---------- Neue Website ----------
// b läuft im Abschnitt aufbau von 0 auf .6 (Gerüst, Geräte klappen aus dem Papier auf, Schatten), danach blendet je Gerät sein Bildschirmfoto ein, wenn der Punkt bei ihm angekommen ist (Abschnitte monitor,
// laptop, handy: b .6 → .733 → .867 → 1); NW_BAU sind die Fenster je Gerät in b. Gerät i (0 Monitor, 1 Laptop, 2 Handy): Gerüst (Haarlinien des fertigen Geräts), Aufbau (Flächen klappen auf), Foto (Bildschirm blendet ein).
export const NW_BAU = {
  geruest: i => [.02 + .07 * i, .2 + .07 * i],
  geraet: i => [.1 + .07 * i, .46 + .07 * i],
  foto: i => [.6 + .1333 * i, .7333 + .1333 * i],
  schatten: i => [.26 + .06 * i, .48 + .06 * i]
};
// Abschnitte der Bühne (Scrollweg: lage.js NW.anteil): der Aufbau der drei Geräte, dann fährt der Punkt von Gerät zu Gerät (der Text des Projekts kommt mit der Fahrt dorthin), an jedem zeigt sich sein Bildschirmfoto
// (Abschnitte monitor, laptop, handy; der Punkt steht), zuletzt rechts hinunter.
// Polish P2 (23.11.2026):
//  - Lesestrecke (Erik: „der Vorspann verschwindet zu früh, bevor Onkologie kommt“): nach dem Aufbau (Anlauf, vor dem Anschlag der Bühne) folgt die Fahrt vorspann, eine halbe Fensterhöhe im stehenden Bild,
//    in der Überschrift und Einleitung stehen bleiben, während der Punkt die Schiene hinunter und um die Ecke auf die Bodenlinie läuft und sich das Handy fertig aufbaut (b .5 → .6). Kein Halt:
//    Punkt, Aufbau und Drehung (lage.js NW.dreh) laufen weiter; erst mit der Fahrt zum Monitor blendet der Text zu Onkologie über.
//  - Foto mit der Fahrt (Polish C3, Muss; Befund: der Text wechselte, während das Gerät noch leer war): das Bildschirmfoto eines Geräts blendet ein, während der Punkt zu ihm fährt (an-monitor,
//    an-laptop, an-handy: b je ein Fenster von NW_BAU.foto), und steht ganz, wenn er ankommt. Die Halte monitor, laptop, handy sind Lesestrecken (nur die Drehung läuft).
//  Die Zeit der Bühne ist szT (zeitplan, je Abschnitt 10); b und die Drehung kommen daraus (NW_B, nwDreh; modelle-neuewebsite.js bVon/drehVon).
// fok (Handy, 01.12.2026, Eriks Wahl „Kamerafahrt je Gerät“; nur dort gelesen, buehne3d.js neueWebsite): Bildausschnitt als Folge von Stationen. Hochkant erschienen die Geräte rund ein Drittel so groß
// wie am Rechner, die Bildschirme waren nicht zu lesen. Mit der Fahrt zu einem Gerät gleitet das Bild groß auf dessen Bildschirm (Station = Name des Geräts), am Ausgang zurück aufs ganze Bild (alle).
// Streng nacheinander (Handy, 01.12.2026): von Gerät zu Gerät erst zurück aufs ganze Bild, dann zum nächsten (zwischen, lage.js NW.handy.streng); vorher glitt das Bild direkt von Bildschirm zu Bildschirm
const NW_ST = NW.handy.streng;
export const NW_PLAN = zeitplan([
  an("aufbau", { b: [0, .5], tx: "wand", fok: ["alle", "alle"] }),
  fa("vorspann", { b: [.5, .6] }),
  fa("an-monitor", { tx: "onkologie", b: [.6, .7333], fok: ["alle", "monitor"] }),
  ha("monitor"),
  fa("an-laptop", { tx: "soundhealing", b: [.7333, .8667], fok: zwischen("monitor", "alle", "laptop", NW_ST.aus, NW_ST.ein) }),
  ha("laptop"),
  fa("an-handy", { tx: "baeckerei", b: [.8667, 1], fok: zwischen("laptop", "alle", "handy", NW_ST.aus, NW_ST.ein) }),
  ha("handy"),
  fa("ausgang", { fok: ["handy", "alle"] })
]);
export const NW_B = kanal(NW_PLAN, "b");
export const NW_FOKUS = kanal(NW_PLAN, "fok");
export const nwFokusBei = t => kamFolge(NW_FOKUS, t);
// Pseudokamera (lage.js NW.dreh): Anteil 0 … 1 der Drehung zur Zeit t, gleichmäßig vom Anfang des Aufbaus bis zum Ende des Halts handy, weich an beiden Enden
const NW_T = tabelle(NW_PLAN);
export const nwDreh = t => { const a = NW_T.aufbau[0], e = NW_T.handy[1], u = Math.min(1, Math.max(0, (t - a) / (e - a))); return u * u * (3 - 2 * u); };

// ---------- Migration ----------
// Wie entwurf-2026-11-traeger/migration-modelle/ablauf.js (Szene entwurf-2026-11/seite/migration-raum-masse.js): vier Halte satz, alt, mit, neu mit den Bauzuständen satz .12, alt .30, mit .62, neu 1;
// dazu in der Gesamtfassung vorspann .174 (der Röhrenmonitor steht schon, solange Überschrift und Einleitung stehen). Im Ereignis eines Halts läuft b gleichmäßig vom Wert des vorigen zu dem des
// Halts (e2b), dazwischen steht b still. Die Bildschirme (schirme.js) rechnen ihre Abläufe aus szT. Die Abschnitte (MIG_PLAN unten) teilen diese Zeit; jeder bekommt am Scrollweg seinen Anteil (lage.js MIG.anteil, MIG.strecke), die Zeit läuft darin gleichmäßig
// mit dem Scrollstand (kein Haltepunkt, keine Schritte). Die Stops von HZ bleiben, wie die Bildschirme sie lesen.
// vorspann (Halt mit Überschrift und Einleitung, Gesamtfassung): der Röhrenmonitor klappt auf und steht, bevor der Katalog am Halt alt aufgeht. .174 = Ende des Aufklappens
// in der Szene (modelle-migration.js: e2b("alt", "satz", .3)); im Ereignis alt läuft b danach nur noch bis .30, der Katalog rechnet aus szT (schirme.js ev("alt")).
export const BZ = { satz: .12, vorspann: .174, alt: .30, mit: .62, neu: 1 };
export const e2b = (halt, prev, e) => BZ[prev] + (BZ[halt] - BZ[prev]) * e;
// Haltepunkte in szT (Einheit beliebig, nur die Verhältnisse zählen); vorspann beginnt gleich nach der Bastelspur (an 10; vorher 12: zwei Einheiten, in denen nichts geschah)
export const HZ = {
  T: 80,
  stops: [
    { name: "eingang", an: 0, ru: 0, b: 0 },
    { name: "satz", an: 0, ru: 10, b: BZ.satz },
    { name: "vorspann", an: 10, ru: 18, b: BZ.vorspann },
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
// Abschnitte der Migration (Zeit szT wie HZ; tx = Text, der ab hier steht): die Bastelspur zeichnet sich (b 0 → .12), der Röhrenmonitor klappt auf, der Punkt läuft in seinen Stecker; Katalog (Blättern, Zoom, Zeiger,
// Kringel), Abgang (der Betrachter zoomt heraus, der Zeiger fährt hinaus: schirme.js fahrt("mit") 0 … .26), der Punkt fährt zum Flachbildschirm; er klappt hoch (Ereignis mit 0 … .2),
// Transfer (die Stücke fliegen, .2 … 1), der Bildschirm wechselt von der Produktseite zur Katalogseite (fahrt("neu") .3 … .6) und der Onlinekatalog erscheint (.8 … 1); Onlinekatalog bedienen
// (Ereignis neu 0 … .72: Zeiger, Suche, Tippen, Produktseite, Zeile Blau), der Röhrenmonitor zerfällt Teil für Teil (.72 … 1, lage.js MIG.zerfall; Brücke der Linie), der Punkt fährt hinaus. Die Lücken in t (50 … 53, 56 … 58)
// sind Zeit, in der nichts geschieht.
// fok: Bildausschnitt am Handy (nur dort gelesen, buehne3d.js migration): bis zur Fahrt zum Flachbildschirm groß auf dem Röhrenmonitor, dann beide Geräte (Stationen lage.js / buehne3d.js fokus)
// fokD: Bildausschnitt im Breitbild (Polish C4/A3, 23.11.2026, Befund: am Halt alt blieb die rechte Hälfte zwei Fensterhöhen leer): nach dem Auftakt gleitet das Bild im eigenen Schritt nah
// (Text alt kommt, der Katalog wartet noch: szT 20 … 20,6 = Ereignis alt e 0 … .06, vor dem Aufgehen des HTML) groß auf den Röhrenmonitor rechts neben den Text (lage.js MIG.fokus), im Schritt
// abgang („der Betrachter zoomt heraus“) zurück auf beide Geräte; erst dann fährt der Punkt zum Flachbildschirm (nie zwei Bewegungen zugleich)
export const MIG_PLAN = zeitplan([
  an("spur", { t: [0, 10], tx: "vorspann", fok: ["roehre", "roehre"], fokD: ["beide", "beide"] }),
  an("roehre", { t: [10, 18] }),
  fa("stecker", { t: [18, 20] }),
  an("nah", { t: [20, 20.6], tx: "alt", fokD: ["beide", "roehre"], fok: ["roehre", "katalog"] }),
  an("katalog", { t: [20.6, 30], fok: [["katalog", 0], ["katalog", .62], ["blau", .9]] }),
  // Streng nacheinander (Handy, 01.12.2026; lage.js MIG.handy.streng): in fahrt-mit zieht das Bild erst zurück auf beide Geräte (der Punkt steckt noch im Röhrenmonitor), dann fährt der Punkt
  // im stehenden ganzen Bild zum Flachbildschirm (seite.js fahrtAb); vorher zog es über die ganze Fahrt zurück, während der Punkt schon lief. Im Schritt abgang bleibt das Bild groß
  // (dort liegt die Station des Halts alt, seite.js navStationen: Ende der letzten Animation im Fenster des Textes)
  an("abgang", { t: [30, 32.6], fokD: ["roehre", "beide"] }),
  fa("fahrt-mit", { t: [32.6, 40], fok: [["blau", 0], ["beide", MIG.handy.streng["fahrt-mit"]]] }),
  an("flach", { t: [40, 42], tx: "mit" }),
  an("transfer", { t: [42, 50], fok: [["beide", 0], ["beide", .5], ["online", .8]] }),
  an("wechsel-seite", { t: [53, 56], tx: "neu" }),
  an("wechsel-html", { t: [58, 60] }),
  an("neu-bedienen", { t: [60, 67.2], fok: [["online", 0], ["suche", .28], ["suche", .6], ["zeile", .9]] }),
  an("neu-flach", { t: [67.2, 70], fok: [["zeile", 0], ["beide", .3]] }),
  fa("ausgang", { t: [70, 80] })
]);

// Bildausschnitt am Handy als Folge [szT, Station] (kamFolge): Station "roehre" = groß auf dem Röhrenmonitor, "beide" = ganzes Bild; breit: die Folge des Breitbilds (fokD)
// Kamerafahrt je Gerät (Handy, 01.12.2026, Eriks Wahl; Befund: Katalog rund 10 px, Onlinekatalog rund 5 px Schrift): im Schritt nah gleitet das Bild vom Röhrenmonitor weiter auf seinen Bildschirm
// (Station "katalog") und, während der Zeiger zum Kringel fährt, auf Tabelle und Kringel der Seite 47 ("blau"); am Ende des Transfers folgt es den Stücken groß auf den Bildschirm des Flachbildschirms (Station "online"); beim Bedienen geht es näher auf das Suchfeld ("suche", während
// getippt wird) und dann auf die markierte Zeile ("zeile", während der Zeiger zu ihr fährt, schirme.js ZEIT.neu) und bleibt dort bis zum Ende von neu-bedienen; mit dem Zerfall
// des Röhrenmonitors (neu-flach, bis .3, vor der Brücke der Linie lage.js MIG.bruecke) zieht es zurück aufs ganze Bild. Station des Halts neu am Handy: Ende von neu-bedienen (lage.js NAV.endeHandy).
export const MIG_FOKUS = kanal(MIG_PLAN, "fok"), MIG_FOKUS_D = kanal(MIG_PLAN, "fokD");
export const migFokusBei = (t, breit = false) => kamFolge(breit ? MIG_FOKUS_D : MIG_FOKUS, t);

// ---------- Shops ----------
// Zeit szT der Szene, als Folge von Schritten (SHOP_PLAN; seite.js rechnet aus dem Scrollstand die Zeit, lage.js SHOP.anteil gibt jedem seinen Anteil am Scrollweg). Streng nacheinander (Erik, 19.11.2026:
// „jede einzelanimation braucht einen“ [Haltepunkt]); die Kamera fährt in eigenen Schritten (ein Modell zeigt sich), der Punkt und der Lieferschein fahren ihr voraus:
//   aufbau (b .085 → .17: Laptop und Handy; das Gerüst beginnt bei .095, davor wäre der Scrollweg leer), vorspann (Fahrt: der Punkt läuft zum Stecker; Überschrift und Einleitung), laptop (Ereignis: Lieferschein steht auf, Stempel, Steine legen sich; der
//   Punkt ist als Zeiger im Gerät), an-palette (Fahrt, der Lieferschein fährt mit), kamera-palette, palette (Ereignis: Stapel Lage für Lage, Stempel Gewicht und Fracht), an-hallen (Fahrt vor das Tor
//   der mittleren Halle), kamera-hallen, hallen-bau (die drei Hallen bauen sich auf, das Rolltor fährt hoch), an-tor (Fahrt), haendler (der Punkt in der Halle, Haken „an Händler“), heraus (Fahrt
//   zur Terrasse, der Lieferschein fährt mit), kamera-terrasse, haus-bau, geliefert (Haken „geliefert“, der Punkt steht am Lieferschein), terrasse-bau (aus der
//   Lieferung: Unterbau, Platten Reihe für Reihe, Treppe, Deko), an-haus (Fahrt vor die Treppe), ausgang (Fahrt hinaus). Erst liefern, dann verlegen (Erik, 20.11.2026; vorher stand die Terrasse
//   fertig, bevor geliefert war, und ein einzelner letzter Stein kam nach).
// Bauzustand b wie in der Szene (laptop .435 statt .45: das Gerüst der Palette beginnt bei .445, palette .62); die Hallen bis .75, das Haus bis .84 (modelle-shops.js), Terrasse ab .845
// (Platten .872–.95, Treppe .93–.96, Deko .955–1). Kamera als Folge von Halten, Punkt als Folge von Marken des Weges (lage.js wegShop).
// Feinschliff 20.11.2026: b läuft in hallen-bau und terrasse-bau nicht gleichmäßig, sondern straft Strecken ohne sichtbare Veränderung: in hallen-bau steht das Bild von b .69 (Hallen fertig) bis .70
// (das Rolltor beginnt, modelle-shops.js B_TOR) still, in terrasse-bau legen sich die Platten (b .872–.95) kaum sichtbar auf das schon gezeichnete Fugenbild; beides läuft schneller (Folge [[b, Anteil des Abschnitts]]).
export const SHOP_PLAN = zeitplan([
  an("aufbau", { dt: 10, b: [.085, .17], tx: "vorspann" }),
  fa("vorspann", { dt: 10 }),
  an("laptop", { dt: 10, b: [.17, .435], punkt: ["laptop", "laptop_aus"], tx: "laptop" }),
  fa("an-palette", { dt: 6, punkt: ["laptop_aus", "palette"] }),
  // Runde 4 (22.11.2026, Befund „fast leere Bilder in den Fahrten“): Palette und Hallen beginnen in der zweiten Hälfte ihrer Kamerafahrt aufzustehen (wie das Haus in kamera-terrasse)
  // Polish P3: schon ab rund einem Viertel der Fahrt (die Motive stehen näher, das neue kommt im Anschnitt herein, während das alte noch im Bild ist)
  // Polish P3 (C5): die Palette (Bretter und Klötze, modelle-shops.js) baut sich schon während der Fahrt (ab ihrer Mitte steht sie im Anschnitt), im Schritt palette setzen sich die Lagen Steine auf
  an("kamera-palette", { dt: 6, kam: ["laptop", "palette"], tx: null, b: [[.435, 0], [.47, .5], [.49, 1]] }),
  an("palette", { dt: 10, b: [.49, .62], tx: "palette" }),
  fa("an-hallen", { dt: 5, punkt: ["palette", "ls_t"] }),
  // Polish R2 (Restpunkt „Hallen in der Fahrt halb als Faltnetze“): die Hallen klappen im ersten Teil der Fahrt auf, noch rechts am Rand (b bis .70 bei 45 %), und stehen, wenn sie ins Bild kommen;
  // flach liegen sie vorher nicht (modelle-shops.js vor)
  an("kamera-hallen", { dt: 6, kam: ["palette", "hallen"], tx: null, b: [[.62, 0], [.70, .45]] }),
  // hallen-bau endet bei b .735, nicht .75 (Abnahme 20.11.2026): ab .735 beginnen Gerüst und Wände des Hauses (modelle-shops.js), die im Blick auf die Hallen rechts angeschnitten als lose Striche
  // standen; das Tor fährt dafür bei .70 hoch (B_TOR), das Haus baut sich erst in haus-bau vor der Terrassenkamera
  // Polish P3 (A2/C5): ab hallen-bau steht der Text haendler (Platz für den neuen Inhalt; der Ausschnitt der Hallen endet vor der Textspalte, seite.js ART.shop.region), bis die Kamera zur Terrasse fährt
  an("hallen-bau", { dt: 8, b: [[.70, 0], [.735, 1]], tx: "haendler" }),
  fa("an-tor", { dt: 3, punkt: ["ls_t", "halle"] }),
  an("haendler", { dt: 1.4, punkt: ["halle", "halle_aus"] }),
  fa("heraus", { dt: 4, punkt: ["halle_aus", "ls_b"] }),
  // Runde 1 (22.11.2026, Befund „fast leeres Bild beim Halt kamera-terrasse“): das Haus beginnt sich in der zweiten Hälfte der Fahrt aufzubauen (die Hallen sind dann aus dem Bild), sonst kam die Kamera
  // an einer leeren Fläche an
  an("kamera-terrasse", { dt: 6, kam: ["hallen", "terrasse"], tx: null, b: [[.735, .25], [.78, 1]] }),
  an("haus-bau", { dt: 5, b: [.78, .84] }),
  // FLIEGER (20.11.2026, flieger3d.js fliegerShops): der Flieger bringt den Lieferschein. Er hat sich im Schritt heraus vor der Halle gefaltet und fliegt nach dem Hausbau zur Terrasse, dort entfaltet er sich
  // Polish P3 (A2): der Text hallen steht schon, während der Flieger anfliegt (er fliegt links der Textspalte über dem Haus; vorher erst ab geliefert, rund 1,5 Fensterhöhen mehr ohne Text)
  // Reparatur R3 (M3, 23.11.2026): der Flug beginnt schon in heraus gleich nach dem Falten (lage.js FLIEGER.shop flug); der Flieger begleitet den Punkt durch kamera-terrasse und haus-bau
  // in Sichtweite und kreist über der Terrassenfläche, anflug ist nur noch der Gleitflug zur Landung
  an("anflug", { dt: 4, tx: "hallen" }),
  an("geliefert", { dt: 1.6 }),
  // Reparaturrunde 5 (S6): der Unterbau steht schon seit haus-bau (modelle-shops.js T0); hier legen sich nur noch Platten, Treppe und Deko (vorher lag in den ersten 30 % der Unterbau)
  // Die Platten sind erst beim Legen da (modelle-shops.js vor) und legen sich sichtbar Reihe für Reihe: sie bekommen knapp die Hälfte des Schritts
  an("terrasse-bau", { dt: 10, b: [[.866, 0], [.95, .45], [1, 1]] }),
  fa("an-haus", { dt: 3, punkt: ["ls_b", "haus"] }),
  fa("ausgang", { dt: 5, punkt: ["haus", "ende"] })
], -10);
export const SHOP_T = tabelle(SHOP_PLAN);
export const SHOP_B = kanal(SHOP_PLAN, "b");
export const SHOP_KAM = kanal(SHOP_PLAN, "kam");
export const SHOP_PUNKT = kanal(SHOP_PLAN, "punkt");
// Häkchen „an Händler“ (der Punkt steht im Tor, Schritt haendler) und „geliefert“ (der Punkt steht am Lieferschein, Schritt geliefert, vor dem Terrassenbau): [Anfang, Dauer] in szT
export const SHOP_HAKEN = [[SHOP_T.haendler[0], 1.2], [SHOP_T.geliefert[0], 1.2]];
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
// Zeit szT der Szene, als Folge von Schritten (SST_PLAN; lage.js SST.anteil gibt jedem seinen Anteil am Scrollweg), streng nacheinander (Erik, 19.11.2026: „jede einzelanimation braucht einen“ [Haltepunkt]):
//   aufbau (b 0 → .10: Bretter und Website-Bildschirm), vorspann (Fahrt: der Punkt läuft in den Fuß des Website-Bildschirms; Überschrift und Zeile), geraete (Ereignis: Geräte stehen auf, drei Kabel
//   laufen), an-erp (Fahrt auf der Bodenlinie vor die Warenwirtschaft), erp (Ereignis: Stecker stößt an, das rote Zwischenstück faltet sich auf, Stecker steckt), an-wbg (Fahrt vor und in den Fuß des
//   Portals, rechts außerhalb des Bildes), pan (das Bild schiebt sich zum zweiten Brett, SST_PAN), wbg (Ereignis: Portal, Drehteller, Produkt), an-login (Fahrt vor die Login-Tafel),
//   login (Ereignis: Tafel, Schloss, Kabel zu Kundendaten und Bewerbungen, Haken im Portal), ausgang (Fahrt hinaus).
// Bauzustand b wie in der Szene (entwurf-2026-11/seite/schnittstellen-raum-masse.js BAU: eingang .10, geraete .30, erp .50, wbg .70, login .90; die Fahrt zum Halt login baut dort nichts mehr
// sichtbar: b läuft in ihr von .70 auf .716, wo die Uhr des Ereignisses login beginnt). Feinschliff 20.11.2026: in erp ist das Zwischenstück ab b .452 gesteckt, in login stehen die Bilder von b .767
// bis .793 und ab .843 still; diese Strecken laufen schneller (Folge [[b, Anteil des Abschnitts]]).
// fok: Bildausschnitt am Handy (nur dort gelesen, buehne3d.js schnittstellen): web (Website-Bildschirm groß), geraete (die drei Geräte), alle (das erste Brett ganz; ungenutzt), erp (Warenwirtschaft), b2 (zweites Brett ganz, bis zum Ende)
// Streng nacheinander (Handy, 01.12.2026; lage.js SST.handy.streng): der Punkt fährt nur im ganzen Bild (geraete am ersten, b2 am zweiten Brett), die Kamera nur, solange er steht. Am Gerät
// fährt sie im ersten Teil des Ereignisses groß heran (bis streng.ein; das Ereignis beginnt damit, sonst stünde die Login-Tafel während des Zooms als leeres Blatt im Bild), in der Fahrt danach erst
// zurück aufs Ganze, dann läuft der Punkt (seite.js fahrtAb). Die Verschiebung zum zweiten Brett (pan) bleibt eine Fahrt hinter dem Punkt her (er führt, das Bild folgt ihm in seiner Richtung),
// sie beginnt jetzt im ganzen ersten Brett statt groß an der Warenwirtschaft.
const SST_ST = SST.handy.streng;
export const SST_PLAN = zeitplan([
  an("aufbau", { b: [0, .10], tx: "vorspann", fok: ["web", "web"] }),
  fa("vorspann"),
  // Handy (Abnahme 20.11.2026): statt auf das ganze erste Brett hinauszuzoomen (die Geräte wären rund 50 px hoch) fährt der Blick vom Bildschirm an den drei Geräten entlang (fok geraete, buehne3d.js fokusSst)
  an("geraete", { b: [.10, .30], tx: "geraete", fok: [["web", 0], ["web", .3], ["geraete", .75], ["geraete", 1]] }),
  fa("an-erp", { tx: "erp", fok: ["geraete", "geraete"] }),
  an("erp", { b: [[.30, 0], [.452, .9], [.50, 1]], fok: [["geraete", 0], ["erp", SST_ST.ein]] }),
  fa("an-wbg", { fok: [["erp", 0], ["geraete", SST_ST["an-wbg"]]] }),
  // Reparatur R3 (S5, 23.11.2026, Befund „Verschub mit halbleerem Bild, der Punkt läuft eine halbe Fensterbreite ohne Modell“): das Portal steht schon auf, während das zweite Brett
  // hereinkommt (wie Palette und Hallen bei Shops in ihrer Kamerafahrt): b .50 → .54 in der zweiten Hälfte von pan (Hals und Bildschirm, modelle-schnittstellen.js TT.m2), wbg baut ab dort weiter
  an("pan", { pan: [0, 1], tx: null, fok: ["geraete", "b2"], b: [[.50, .4], [.54, 1]] }),
  an("wbg", { b: [.54, .70], tx: "wbg", fok: [["b2", 0], ["wbg", SST_ST.ein]] }),
  fa("an-login", { b: [.70, .716], tx: "login", fok: [["wbg", 0], ["b2", SST_ST["an-login"]]] }),
  an("login", { b: [[.716, 0], [.7675, .478], [.7933, .495], [.843, .956], [.90, 1]], fok: [["b2", 0], ["login", SST_ST.ein]] }),
  fa("ausgang", { fok: [["login", 0], ["b2", SST_ST.ausgang]] })
], -10);
export const SST_B = kanal(SST_PLAN, "b");
// Bildausschnitt am Handy als Folge [szT, Station]
export const SST_FOKUS = kanal(SST_PLAN, "fok");
export const sstFokusBei = t => kamFolge(SST_FOKUS, t);
// Verschiebung des Bildes (0 = erstes Brett, 1 = zweites Brett), weich
export const SST_PAN = kanal(SST_PLAN, "pan");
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
// Zeit szT der Szene, als Folge von Schritten (BET_PLAN; lage.js BET.anteil gibt jedem seinen Anteil am Scrollweg), streng nacheinander (Erik, 19.11.2026: „jede einzelanimation braucht einen“ [Haltepunkt]);
// die Kamera fährt in eigenen Schritten, der Punkt fährt ihr voraus. Feinschliff 20.11.2026: b läuft in titel, uhr, kalender und beleg nicht gleichmäßig, sondern straft Strecken ohne sichtbare Veränderung
// (titel: der Balken schleicht, der Fehler steht still; uhr: die Zeiger stehen schon; kalender: die Blätter liegen; beleg: die Fotos sind gedruckt; Folge [[b, Anteil des Abschnitts]]):
//   aufbau (b 0 → bau1: Bildschirm, Uhr, Kalender und Schildchen stehen auf), vorspann (Fahrt: der Punkt läuft in den Fuß des Bildschirms; Überschrift und Zeile; b läuft von bau1 auf schild: dort
//   baut nichts sichtbar), titel (Ereignis: Schild „Update verfügbar“, Balken, Fehlerbild, „Wiederhergestellt“; der Punkt steckt im Gerät), kamera-uhr (Kamerafahrt, der Punkt fährt mit zur Tischuhr),
//   uhr (Ereignis: die Zeiger rasen einen Tag durch), kamera-kalender, kalender (Ereignis: fünf Blätter schlagen um, jedes mit Haken), kamera-beleg (vor die drei Schildchen),
//   beleg (Ereignis: die Fotos der betreuten Seiten drucken sich darauf, die Namen erscheinen), ausgang (Fahrt hinaus).
export const BET_PLAN = (() => {
  const Z = BET_BZ;
  return zeitplan([
    an("aufbau", { b: [0, Z.bau1], tx: "vorspann" }),
    fa("vorspann", { b: [Z.bau1, Z.schild] }),
    an("titel", { b: frueher([[Z.schild, 0], [Z.schild1, .189], [Z.balken1, .496], [Z.fehler1, .751], [Z.heil, 1]], .78), punkt: ["monitor_in", "monitor_aus"], tx: "titel" }),
    // Reparaturrunde 5 (S4, Befund Schlussdurchsicht 2: „der Punkt fährt in jeder Fahrt bis an den Spaltenrand ins Leere“, erst danach kam das nächste Motiv): keine eigene Fahrt des Punktes
    // mehr vor der Kamerafahrt; er fährt IN ihr im Takt der Kamera von Knoten zu Knoten (seite.js ART.bet strecken): das alte Motiv läuft links hinaus, das neue kommt ihm von rechts entgegen
    an("kamera-uhr", { kam: ["titel", "uhr"], punkt: ["monitor_aus", "uhr_in"], tx: null }),
    an("uhr", { b: frueher([[Z.heil, 0], [Z.heil + .14 * (Z.uhr - Z.heil), .1124], [Z.heil + .78 * (Z.uhr - Z.heil), .9213], [Z.uhr, 1]], .8), punkt: ["uhr_in", "uhr_aus"], tx: "uhr" }),
    an("kamera-kalender", { kam: ["uhr", "kalender"], punkt: ["uhr_aus", "kal_in"], tx: null }),
    an("kalender", { b: frueher([[Z.uhr, 0], [Z.uhr + .71 * (Z.kalender - Z.uhr), .934], [Z.kalender, 1]], .72), punkt: ["kal_in", "kal_aus"], tx: "kalender" }),
    an("kamera-beleg", { kam: ["kalender", "beleg"], punkt: ["kal_aus", "beleg"], tx: null }),
    an("beleg", { b: [[Z.kalender, 0], [Z.kalender + .52 * (Z.beleg - Z.kalender), .88], [Z.beleg, 1]], tx: "beleg" }),
    fa("ausgang")
  ], -10);
})();
export const BET_T = tabelle(BET_PLAN);                 // Schritt → [Anfang, Ende] in szT (lage.js BET.dreh: von, bis)
export const BET_B = kanal(BET_PLAN, "b");
export const BET_KAM = kanal(BET_PLAN, "kam");
export const betKamBei = t => kamFolge(BET_KAM, t);
// Punkt als Folge von Marken des Weges (lage.js wegBet): im Gerät zwischen *_in und *_aus (dort ist er der Zeiger im Bildschirm bzw. steckt), vor den Schildchen bei beleg
export const BET_PUNKT = kanal(BET_PLAN, "punkt");

// ---------- Gestaltung ----------
// Bauzustand b (staffelei.js bzw. gestaltung-raum-masse.js BAU, FL, AUF; ab dem Baum um .12 später, weil der Baum hier erst nach der Skizze aufsteht): Aufbau bis .34
// (Bleistiftplan, Gerüst, Staffelei, Tafeln, Wand mit Fenster .15 bis .22, Laibung und Fensterkreuz bis .27; das Modell dreht sich dabei aus lage.js GES.dreh in die Frontalansicht; fertig im
// Schritt aufbau, danach läuft der Punkt nur bis auf die Ablage), die Skizze .36 bis .40, der Baum .40 bis .50 (staffelei bis .52), novum bis .63 (Deckblatt klappt ab .535 nach hinten, Rückprall),
// audi bis .74, plakat bis .85. fl: Anfang des Wegklappens je Tafel, fd: Dauer bis zum Anschlag (danach Rückprall bis fd + .038).
// Feinschliff (20.11.2026, tote Strecken): jeder Schritt bekommt nur das b-Fenster, in dem das Modell wirklich etwas baut, sonst standen am Anfang und Ende der Schritte Bilder ohne Veränderung:
// aufbau bis .30 (die Drehung in die Frontalansicht endet bei lage.js GES.dreh.bis = .30, Wand und Fensterkreuz stehen ab .27; vorher bis .34), skizze ab .358 (die erste Linie beginnt bei .36),
// je Tafel von zwei Tausendstel vor dem Wegklappen (GES_BZ.fl) bis zwei Tausendstel nach dem Rückprall (fl + fd + .038; vorher .53 … .63 mit .015 leer am Anfang und .007 am Ende).
export const GES_BZ = { aufbau: .30,
  skizze: [.36, .028], schraffur: [.381, .019], baum: .40, fl: { deck: .535, novum: .645, audi: .755 }, fd: .05,
  tafel: { novum: [.532, .626], audi: [.642, .736], plakat: [.752, .846] } };
// Schritte (lage.js GES.anteil gibt jedem seinen Anteil am Scrollweg), streng nacheinander (Erik, 19.11.2026: „jede einzelanimation braucht einen“ [Haltepunkt]): aufbau (Staffelei, Tafeln, Wand mit Fenster, die
// Drehung in die Frontalansicht), lauf (Fahrt: der Punkt läuft auf die Ablage), skizze (die Skizze des Baums auf dem Deckblatt), baum (der Baum steht im Fenster auf), je Tafel (novum, audi,
// plakat) eine Fahrt an die Tafel und das Ereignis (die Tafel davor klappt weg und gibt sie frei), ausgang (Fahrt: rechts hinunter und hinaus). Zwischen .30 und .358, .50 und .532 sowie zwischen den
// Tafeln baut das Modell nichts: b springt dort an der Schrittgrenze (in den Fahrten steht das Bild).
export const GES_PLAN = zeitplan([
  an("aufbau", { b: [0, GES_BZ.aufbau], tx: "vorspann" }),
  fa("lauf"),
  an("skizze", { b: [GES_BZ.skizze[0] - .002, GES_BZ.baum], tx: "staffelei" }),
  an("baum", { b: [GES_BZ.baum, .50] }),
  fa("an-novum", { tx: "novum" }),
  an("novum", { b: GES_BZ.tafel.novum }),
  fa("an-audi", { tx: "audi" }),
  an("audi", { b: GES_BZ.tafel.audi }),
  fa("an-plakat", { tx: "plakat" }),
  an("plakat", { b: GES_BZ.tafel.plakat }),
  fa("ausgang")
]);

// ---------- Werdegang ----------
// Zeit szT der Szene: −10 … 0 Aufbau der Treppe, Halt i läuft von 10 · i bis 10 · i + 10 (Halt 0 ist der Vorspann ohne Ereignis, stufe1 … stufe5 laufen 10 … 60; modelle-werdegang.js zählt die Halte
// ebenso aus WER.halte und lässt das Zeichen der Stufe im Fenster lage.js WER.phase[name].ev des Halts aufstehen).
// Bauzustand b wie die Szene (werdegang.js): Raster und Bastellinien bis B0, Stufe k im Fenster [B0 + (k − 1) · S, B0 + k · S] (Gerüst, Hubplatte hebt sich, Setzstufe und Wangen klappen hoch).
// Teleskop der Raumfassung (Erik, 20.11.2026: „Alte Details zurück“): die Treppe baut sich nicht mehr in einem Zug auf, jede Stufe hebt sich auf dem Weg zu ihrem Halt. Im Aufbau (Anlauf beim
// Hereinscrollen; die Treppe steht unten in der Bühne und käme erst im letzten Augenblick ins Bild) liegt nur das Raster der Schneidematte; Stufe k hebt sich im Schritt bau<k> am Anfang ihres Halts
// (der Punkt wartet davor am Boden bzw. auf der Trittstufe darunter), danach klettert er hinauf (hoch<k>). b kommt aus den Schritten (Kanal b, WER_B). ruhe: so weit vor dem Fenster der nächsten Stufe
// steht b zwischen zwei bau<k> (ihr Gerüst beginnt kurz vor dem Fenster und stünde sonst schon im Bild; seite.js ART.wer.knoten rechnet damit). An den Halten ändert sich b nicht (die Zeichen und Drucke
// rechnen ihr Ereignis aus szT und lage.js WER.phase).
export const WER_BZ = { B0: .1, S: .17, fertig: .95, ruhe: .025 };
// Schritte (lage.js WER.anteil gibt jedem seinen Anteil am Scrollweg), streng nacheinander (Erik, 19.11.2026: „jede einzelanimation braucht einen“ [Haltepunkt]): aufbau (Raster; Anlauf), lauf (Fahrt die
// Schiene hinunter und am Boden bis an den Fuß der Setzstufe 1), dann je Stufe k bau<k> (Animation: Gerüst, die Stufe hebt sich aus der vorigen, der Text des Halts kommt), hoch<k> (Fahrt: der Punkt
// klettert die Setzstufe hinauf bis vor das Zeichen) und stufe<k> (das Zeichen steht auf, der Druck auf der Wange erscheint: Zeit im Fenster WER.phase[stufe<k>].ev des Halts), zuletzt ausgang
// (Fahrt über die oberste Trittfläche hinaus). bau<k> nimmt den Anteil lage.js WER.bauZeit der Zeit vor dem Ereignis, hoch<k> den Rest.
// fok: Bildausschnitt am Handy (nur dort gelesen, buehne3d.js werdegang): alle (die ganze Treppe), s1 … s5 (groß auf dem Zeichen der Stufe, mit den Nachbarn). Zoom nur bei stehendem Punkt (01.12.2026,
// wie NW, MIG, SST): lauf fährt im ganzen Bild, bau1 zoomt auf Stufe 1, bau<k> gleitet zur neuen Stufe, hoch<k> steht dort; am Handy zieht weit (Animation, nach stufe5) zurück aufs ganze Bild,
// danach fährt der Punkt hinaus (ausgang). Im Breitbild gibt es weit nicht (lage.js WER.anteil unverändert)
export const WER_PLAN = (() => {
  const { B0, S, ruhe, fertig } = WER_BZ, p0 = k => B0 + (k - 1) * S;
  const liste = [an("aufbau", { t: [-10, 0], tx: "vorspann", b: [0, B0 - ruhe], fok: ["alle", "alle"] }), fa("lauf", { t: [0, 10], fok: ["alle", "alle"] })];
  for (let k = 1; k <= 5; k++) {
    const n = "stufe" + k, i = WER.halte.findIndex(q => q.name === n), e = WER.phase[n].ev, tb = 10 * i + 10 * e[0] * WER.bauZeit;
    liste.push(an("bau" + k, { t: [10 * i, tb], tx: n, b: [p0(k) - ruhe, k === 5 ? fertig : p0(k + 1) - ruhe], fok: [k === 1 ? "alle" : "s" + (k - 1), "s" + k] }),
      fa("hoch" + k, { t: [tb, 10 * i + 10 * e[0]], fok: ["s" + k, "s" + k] }), an(n, { t: [10 * i + 10 * e[0], 10 * i + 10 * e[1]] }));
  }
  const e5 = 10 * (WER.halte.length - 1) + 10 * WER.phase.stufe5.ev[1];
  if (HANDY_PLAN) liste.push(an("weit", { t: [e5, 10 * WER.halte.length], fok: ["s5", "alle"] }));
  liste.push(fa("ausgang", { t: [10 * WER.halte.length, 10 * WER.halte.length + 10], fok: ["alle", "alle"] }));
  return zeitplan(liste);
})();
export const WER_B = kanal(WER_PLAN, "b");
export const WER_FOKUS = kanal(WER_PLAN, "fok");
export const werFokusBei = t => kamFolge(WER_FOKUS, t);

// ---------- Zusammenarbeit (ZUS) ----------
// Zeit szT der Szene als Folge von Schritten (ZUS_PLAN; lage.js ZUS.anteil gibt jedem seinen Anteil am Scrollweg), streng nacheinander:
//   aufbau (b 0 → bau: Band und Tor stehen auf; der Blick dreht sich ein), vorspann (Fahrt: der Punkt läuft am Boden vor die Karte; Überschrift und Zeile), band (Ereignis: die Karte fährt ins Tor
//   und bekommt den Haken), pan (das Bild gleitet hinauf zum Tisch, der Tisch baut sich hinter dem Band auf: b tisch0 → tisch), an-agentur (Fahrt: links neben dem Tisch hinauf, unter „Agentur“),
//   agentur (Ereignis: der Bildschirm des Platzes geht an, der Satz fällt in seine Lage), an-unternehmen (Fahrt), unternehmen, an-team (Fahrt), team, ausgang (Fahrt rechts hinunter und hinaus).
// Bauzustand b (Fassung nach der Raumfassung, 20.11.2026): erst nur die Prüfstrecke (bis bau), die Karte im Fenster aufbau … band, danach der Tisch (tisch0 … tisch, Zeiten der Teile in
// modelle-zusammenarbeit.js um tisch0 − .04 verschoben), dann die Bildschirme der Plätze bis agentur, unternehmen, team. Zwischen den Fenstern ändert sich nichts (Sprünge von b dort sind unsichtbar).
export const ZUS_BZ = { bau: .15, aufbau: .16, band: .26, tisch0: .28, tisch: .64, agentur: .72, unternehmen: .81, team: .9 };
export const ZUS_PLAN = (() => {
  const Z = ZUS_BZ;
  return zeitplan([
    an("aufbau", { b: [0, Z.bau], tx: "vorspann" }),
    fa("vorspann"),
    an("band", { b: [Z.aufbau, Z.band], tx: "band" }),
    an("pan", { pan: [0, 1], b: [Z.tisch0, Z.tisch], tx: null }),
    fa("an-agentur", { tx: "agentur" }),
    an("agentur", { b: [Z.tisch, Z.agentur] }),
    fa("an-unternehmen", { tx: "unternehmen" }),
    an("unternehmen", { b: [Z.agentur, Z.unternehmen] }),
    fa("an-team", { tx: "team" }),
    an("team", { b: [Z.unternehmen, Z.team] }),
    fa("ausgang")
  ], -10);
})();
const ZUS_T = tabelle(ZUS_PLAN);
export const ZUS_B = kanal(ZUS_PLAN, "b");
const zusWeich = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
// Verschiebung des Bildes (0 am Band … 1 am Tisch) und Drehung des Blicks beim Anrücken (1 … 0)
export const zusPan = t => zusWeich(t, ZUS_T.pan[0], ZUS_T.pan[1]);
// Handy (Runde 2): Verschiebung nur im Fenster w = [von, bis] (Anteile des Schritts pan), lage.js ZUS.handy.pan
export const zusPanIn = (t, w) => { const [a, e] = ZUS_T.pan, d = e - a; return zusWeich(t, a + d * w[0], a + d * w[1]); };
export const zusSchwenk = t => 1 - zusWeich(t, ZUS_T.aufbau[0], ZUS_T.aufbau[1]);

// ---------- Kontakt ----------
// Bauzustand b wie die Szene (entwurf-2026-11/seite/kontakt.js B): Bleistiftspur, Gerüst der Tafel, die Tafel steht auf, das Blatt der Klappkarte klappt zu (bis eingang, im Schritt aufbau),
// im Schritt auf klappt es wieder auf (bis offen; es bleibt angelehnt, lage.js KON.blatt). seite.js rechnet b direkt aus dem Scrollstand (KON_PLAN).
// Feinschliff (20.11.2026, tote Strecken): eingang .215 statt .24 (das Blatt ist bei .21 zu), der Schritt auf läuft von .268 bis offen .392; dazwischen (.215 … .268) baut das Modell nichts.
// abflug [von, bis]: b im Schritt abflug (Papierflieger, flieger3d.js fliegerKontakt; Erik 20.11.2026): die Karte klappt zu, faltet sich zum Flieger und fliegt oben rechts hinaus, zur Eröffnung
// (Schleife). konAbflug(b) = Fortschritt 0 … 1 darin; die Anteile des Faltens und des Flugs stehen in lage.js FLIEGER.kon.
export const KON_BZ = { spur: .005, geruest: [.01, .06], tafel: [.05, .08], zu: [.13, .08], auf: [.27, .12], eingang: .215, aufVon: .268, offen: .392, abflug: [.392, 1] };
export const konAbflug = b => Math.min(1, Math.max(0, (b - KON_BZ.abflug[0]) / (KON_BZ.abflug[1] - KON_BZ.abflug[0])));
// Schritte (lage.js KON.anteil gibt jedem seinen Anteil am Scrollweg), streng nacheinander: aufbau (die Tafel steht auf, dreht sich in die Frontale, das Blatt klappt zu; Überschrift und Zeile),
// lauf (Fahrt: Schiene, Boden, linker Pfosten, unterer Rand der Tafel bis unter den Schlusspunkt an die Unterkante der Karte), auf (die Karte klappt auf; die Überschrift erscheint, lage.js KON.text),
// setzen (Fahrt: die Linie steigt in den Schlusspunkt hinter „geht“, dort endet sie), wege (Halt: die Kontaktwege und Impressum · Datenschutz erscheinen),
// einzug (Fahrt, Runde 2, 22.11.2026: „die Schiene endet ohne Punkt, Ende im Leeren“): die Linie wird von ihrem Anfang an der Schiene her in den Schlusspunkt eingezogen, der Punkt bleibt an ihrem Ende,
// abflug (Animation: die Karte klappt zu und faltet sich zum Flieger, der sich zum Betrachter hebt und über dem Linienende steht, die Nase im Punkt; er fliegt auf den Betrachter zu und zieht die Linie als Schlauch hinaus; die leere Tafel legt sich
// zum Schluss flach ins Papier zurück, lage.js KON.abbau).
export const KON_PLAN = zeitplan([
  an("aufbau", { b: [0, KON_BZ.eingang] }),
  fa("lauf"),
  an("auf", { b: [KON_BZ.aufVon, KON_BZ.offen] }),
  fa("setzen"),
  ha("wege"),
  fa("einzug"),
  an("abflug", { b: KON_BZ.abflug })
]);

// ---------- Abschnitte aller Bühnen (Schlüssel wie data-haus in der Seite) ----------
export const PLAN = { nw: NW_PLAN, mig: MIG_PLAN, shop: SHOP_PLAN, sst: SST_PLAN, ges: GES_PLAN, bet: BET_PLAN, wer: WER_PLAN, zus: ZUS_PLAN, kon: KON_PLAN };
