// Szenenfolge der durchgehenden Seite (entwurf-2026-11/seite/): Reihenfolge, Ausschnitte, Längen, Inseln und Faden je Szene.
// Reihenfolge nach dem Gesamtdrehbuch (konzept/GESAMTDREHBUCH.md, Abschnitt 3, „Leben einer Website“, Erik 05.11.2026): Eröffnung, dann neun Szenen: 1 Neue Website, 2 Migration, 3 Shops, 4 Schnittstellen,
// 5 Gestaltung, 6 Betreuung, 7 Werdegang, 8 Zusammenarbeit, 9 Kontakt (Endstation, danach zurück zum Namen). Eigenes Modul, damit die Prüfskripte dieselbe Folge rechnen wie die Seite.
//
// PARALLELBAU (Phase 0, 09.11.2026): Jede der neun Szenen hat in dieser Datei ihre eigenen, abgegrenzten Blöcke zwischen „// szene:<name> Anfang“ und „// szene:<name> Ende“ (je Abschnitt: Import der Kamera,
// RAW, KAM, LADER, KAMLADER, Hilfsfunktionen). Wer eine Szene baut, ändert nur seine Blöcke (SZENENBAU.md, Abschnitt „Parallelbau: Dateiaufteilung je Szene“). Zwischen den Blöcken steht eine Leerzeile,
// jeder Eintrag endet mit einem Komma. Die Eröffnung gehört zu keinem Block und bleibt unverändert.
import eroeffnung from "./eroeffnung.js";
import { STATIONEN } from "./stationen.js";
import { HALT, HALT_LADER } from "./haltepunkte/register.js";
import KAM_EROEFFNUNG from "./kamera/eroeffnung.js";

// szene:neuewebsite Anfang
// Kamera der ersten Szene nach der Eröffnung: steht sofort da (der Aufbau der Eröffnung liest auch die Kamera der Nachbarszene)
import KAM_NEUEWEBSITE from "./kamera/neuewebsite.js";
// Schalter der Testfassung „Schrift frei im Raum“ (neuewebsite-raum.js): window.NEUEWEBSITE_RAUM oder #neuewebsite=raum; #neuewebsite=alt schaltet aus
import { RAUM_AN } from "./neuewebsite-raum-schalter.js";
// szene:neuewebsite Ende

// Raumfassungen der übrigen acht Szenen (raum-schalter.js, 12.11.2026): window.RAUM_SZENEN in direkt.html oder #<szene>=raum; #<szene>=alt schaltet aus. Lader und Haltepunkte wählen dann <szene>-raum.js
// und haltepunkte/<szene>-raum.js (siehe LADER und HALT_RAUM).
import { raumAn, RAUM_SZENEN } from "./raum-schalter.js";

// Kamera-Umbau 23.10.2026 (kern.js: Lage der Inseln, Szenenlauf, Zeitplan, Kameraspur). Je Szene:
// - len: Scrollweg der Szene in vh (d: Breitbild, n: hochkant), fest, damit #p schon vor dem Bau aller Szenen gilt. So gewählt, dass der Punkt in der Szene fast genau
//   mit DOT_V läuft (kern.js meldet in der Konsole, wenn das Tempo mehr als 12 % abweicht, mit der passenden Länge). Flüge (Fluss) rechnet kern.js aus ihrer Länge.
// - R: Radius der Insel (alle gleich, Gerwing als Leitreferenz größer). door: seitliche Lage von Eingang (vorn) und Ausgang (hinten) im Inselmaß, fest (nicht vom Inhalt
//   abhängig), damit die Lage aller Inseln beim Laden feststeht. ctr: Mitte der Insel gegen die Mitte des Inhalts verschoben.
// - faden: Wegpunkte (way: [x, z, k] nach k Lesestellen), Teile ohne Hindernis (free), Bahn der Stationen (lane); view: Grundstellung der Kamera in der Insel.
// - keyed (nur Eröffnung): Startbild, Podest, Aufbau und Tablett fahren die eigenen Schlüssel der Szene, danach läuft der Punkt vom Statuspunkt zum Ausgang.
const RAW = [
  { name: "eroeffnung", label: "Eröffnung", short: "Eröffnung", mod: eroeffnung, keyed: true,
    // Schlüssel bis zum Tablett (Lesestelle „faden“); danach Verfolgung
    keys: d => d.keys.slice(0, d.keys.findIndex(k => k.stop && k.stop === d.stops[2]) + 1) },

  // szene:neuewebsite Anfang
  // Neue Website: Wand aus Geräten mit drei Live-Projekten (neuewebsite.js, Haltepunkte über haltepunkte/register.js). alias: alte Anker (#s=ausserdem) führen hierher
  { name: "neuewebsite", label: "Neue Website", short: "Neue Website", lade: "neuewebsite", alias: ["ausserdem"] },
  // szene:neuewebsite Ende

  // szene:migration Anfang
  // Modernisierung und Migration (migration.js, Haltepunkte haltepunkte/migration.js über register.js). alias: alte Anker #s=modernisierung und #s=shop
  { name: "migration", label: "Modernisierung und Migration", short: "Migration", lade: "migration", alias: ["modernisierung", "shop"] },
  // szene:migration Ende

  // szene:shops Anfang
  // Gerwing bleibt die Datei der Szene (gerwing.js). alias: alter Anker #s=gerwing
  { name: "shops", label: "Shops", short: "Shops", lade: "shops", alias: ["gerwing"] },
  // szene:shops Ende

  // szene:schnittstellen Anfang
  // Schnittstellen und WBG Pooling (Haltepunkte, haltepunkte/schnittstellen.js). #s=wbg soll auf den Halt „wbg“ (WBG-Satz) zeigen: { halt: "wbg" } braucht dafür anchorsOf in kern.js
  // (Wunsch an den Hauptlauf); bis dahin führt der Anker an den Anfang der Szene.
  { name: "schnittstellen", label: "Schnittstellen und eigene Werkzeuge", short: "Schnittstellen", lade: "schnittstellen",
    anchors: { wbg: { halt: "wbg" } } },
  // szene:schnittstellen Ende

  // szene:gestaltung Anfang
  { name: "gestaltung", label: "Gestaltung", short: "Gestaltung", lade: "gestaltung" },
  // szene:gestaltung Ende

  // szene:betreuung Anfang
  // Betreuung schließt das Leben der Website ab (Scheitelinsel)
  { name: "betreuung", label: "Betreuung und Absicherung", short: "Betreuung", lade: "betreuung" },
  // szene:betreuung Ende

  // szene:werdegang Anfang
  { name: "werdegang", label: "Werdegang", short: "Werdegang", lade: "werdegang" },
  // szene:werdegang Ende

  // szene:zusammenarbeit Anfang
  // Eigene Szene mit Haltepunkten (zusammenarbeit.js: Fließband mit Prüfrahmen, Teamtisch und Tafel; Rezept werkzeug/haltepunkte/zusammenarbeit.mjs). alias: alte Anker #s=arbeitsweise und #s=agenturen
  { name: "zusammenarbeit", label: "Zusammenarbeit", short: "Zusammenarbeit", lade: "zusammenarbeit", alias: ["arbeitsweise", "agenturen"] },
  // szene:zusammenarbeit Ende

  // szene:kontakt Anfang
  // Endstation (kontakt.js, Drehbuch konzept/drehbuecher/9-kontakt.md): Tafel mit Klappkarte, Haltepunkte und Tron-Weg (werkzeug/haltepunkte/kontakt.mjs). ende: letzte Szene der Seite; danach führt der Punkt
  // zurück zum Namen (vorläufig bis zum Ausgang der Insel, der Rest ist Kernbedarf). #s=kontakt springt an den Anfang der Szene (erster Haltepunkt), kein Raster (Gerüst und Spur bleiben)
  { name: "kontakt", label: "Kontakt", short: "Kontakt", lade: "kontakt", grid: false, ende: true },
  // szene:kontakt Ende
];

// Zahlen (Länge, Insel, Türen, Rig-Werte, Lesestellen) aus der Stationstabelle (stationen.js)
// halt: Haltepunkte (kern.js, Abschnitt Haltepunkte; #magnet=aus schaltet sie ab). HALT (die Eröffnung, macht das erste Bild) und HALT_LADER (alle übrigen Szenen, per import() beim Laden der Szene)
// kommen aus haltepunkte/register.js, das werkzeug/haltepunkte-bauen.mjs aus den vorhandenen haltepunkte/<szene>.js erzeugt: nichts von Hand eintragen.
// Kamera-Stützstellen: Eröffnung und die erste Szene danach stehen sofort da (der Aufbau der Eröffnung liest auch die Kamera der Nachbarszene), die übrigen kommen mit dem Laden der Szene
const KAM = {
  eroeffnung: KAM_EROEFFNUNG,

  // szene:neuewebsite Anfang
  neuewebsite: KAM_NEUEWEBSITE,
  // szene:neuewebsite Ende
};
export const SEQ = RAW.map(c => ({ ...c, ...(STATIONEN[c.name] || {}), mod: c.mod, kamera: KAM[c.name], halt: HALT[c.name] }));

// ---------- Nachladen ----------
// Nur die Eröffnung ist fest eingebunden (sie macht das erste Bild). Alle übrigen Szenenmodule (mit ihren Bildern und der Kamera ihrer Nachbarszene) werden erst geladen, wenn der Kern sie
// anfordert (ladeSzene): im Hintergrund nach dem ersten Bild, in der Reihenfolge der Seite, oder auf einmal beim Einstieg mitten in der Seite (#s=, #p=, gemerkte Scrollposition).
// LADER: Schlüssel = cfg.lade der Szene (RAW), Wert = Funktion, die das Szenenmodul (die Funktion der Szene) liefert. KAMLADER: Kamera-Stützstellen je Szenenname (kamera/<szene>.js).
const LADER = {
  // szene:neuewebsite Anfang
  neuewebsite: () => (RAUM_AN ? import("./neuewebsite-raum.js") : import("./neuewebsite.js")).then(m => m.default),
  // szene:neuewebsite Ende

  // szene:migration Anfang
  migration: () => (raumAn("migration") ? import("./migration-raum.js") : import("./migration.js")).then(m => m.default),
  // szene:migration Ende

  // szene:shops Anfang
  shops: () => (raumAn("shops") ? import("./shops-raum.js") : import("./gerwing.js")).then(m => m.default),
  // szene:shops Ende

  // szene:schnittstellen Anfang
  schnittstellen: () => (raumAn("schnittstellen") ? import("./schnittstellen-raum.js") : import("./schnittstellen.js")).then(m => m.default),
  // szene:schnittstellen Ende

  // szene:gestaltung Anfang
  gestaltung: () => (raumAn("gestaltung") ? import("./gestaltung-raum.js") : import("./staffelei.js")).then(m => m.default),
  // szene:gestaltung Ende

  // szene:betreuung Anfang
  betreuung: () => (raumAn("betreuung") ? import("./betreuung-raum.js") : import("./betreuung.js")).then(m => m.default),
  // szene:betreuung Ende

  // szene:werdegang Anfang
  werdegang: () => (raumAn("werdegang") ? import("./werdegang-raum.js") : import("./werdegang.js")).then(m => m.default),
  // szene:werdegang Ende

  // szene:zusammenarbeit Anfang
  zusammenarbeit: () => (raumAn("zusammenarbeit") ? import("./zusammenarbeit-raum.js") : import("./zusammenarbeit.js")).then(m => m.default),
  // szene:zusammenarbeit Ende

  // szene:kontakt Anfang
  kontakt: () => (raumAn("kontakt") ? import("./kontakt-raum.js") : import("./kontakt.js")).then(m => m.default),
  // szene:kontakt Ende
};
const KAMLADER = {
  // szene:neuewebsite Anfang
  neuewebsite: () => import("./kamera/neuewebsite.js"),
  // szene:neuewebsite Ende

  // szene:migration Anfang
  migration: () => import("./kamera/migration.js"),
  // szene:migration Ende

  // szene:shops Anfang
  shops: () => import("./kamera/shops.js"),
  // szene:shops Ende

  // szene:schnittstellen Anfang
  schnittstellen: () => import("./kamera/schnittstellen.js"),
  // szene:schnittstellen Ende

  // szene:gestaltung Anfang
  gestaltung: () => import("./kamera/gestaltung.js"),
  // szene:gestaltung Ende

  // szene:betreuung Anfang
  betreuung: () => import("./kamera/betreuung.js"),
  // szene:betreuung Ende

  // szene:werdegang Anfang
  werdegang: () => import("./kamera/werdegang.js"),
  // szene:werdegang Ende

  // szene:zusammenarbeit Anfang
  zusammenarbeit: () => import("./kamera/zusammenarbeit.js"),
  // szene:zusammenarbeit Ende

  // szene:kontakt Anfang
  kontakt: () => import("./kamera/kontakt.js"),
  // szene:kontakt Ende
};

// szene:neuewebsite Anfang
// Haltepunkte der Testfassung statt des Registers (haltepunkte/register.js), nur bei gesetztem Schalter; ERZEUGT mit --rezept werkzeug/haltepunkte/neuewebsite-raum.mjs --aus haltepunkte/neuewebsite-raum.js
const HALT_RAUM = RAUM_AN ? { neuewebsite: () => import("./haltepunkte/neuewebsite-raum.js").then(m => m.default) } : {};
// szene:neuewebsite Ende

// Haltepunkte der Raumfassungen (raum-schalter.js): haltepunkte/<szene>-raum.js, ERZEUGT mit node werkzeug/haltepunkte-bauen.mjs <szene> --rezept werkzeug/haltepunkte/<szene>-raum.mjs --aus haltepunkte/<szene>-raum.js --ohne-register
for (const n of RAUM_SZENEN) if (raumAn(n)) HALT_RAUM[n] = () => import(`./haltepunkte/${n}-raum.js`).then(m => m.default);

// szene:shops Anfang
// Die Szene Shops lädt keine Bilder mehr vorab: Laptop und Handy zeigen bilder/shops-laptop.jpg und bilder/shops-handy.jpg über bildschirm.js (bilder/bilder.js bleibt als Bestand liegen)
// szene:shops Ende

const geladen = new Map();
// Kamera-Stützstellen der übrigen Szenen (zusammen rund 100 KB Quelltext): der Kern liest beim Planen einer Szene auch die Kurven der Nachbarn, darum kommen alle auf einmal
let kameraP = null;
const kameraAlle = () => kameraP || (kameraP = Promise.all(Object.entries(KAMLADER).map(([n, f]) => f().then(m => { const c = SEQ.find(q => q.name === n); if (c) c.kamera = m.default; }))).catch(e => { kameraP = null; throw e; }));
// Lädt Modul, Bilder, Schriften und Kamera der Szene cfg. opt.schriften: Funktion, die die späten Schriften lädt (Kern).
// Liefert ein Versprechen, das nach dem Eintragen von cfg.mod erfüllt ist; scheitert das Laden (Netz), darf ladeSzene erneut gerufen werden.
export function ladeSzene(cfg, opt = {}) {
  if (cfg.mod) return Promise.resolve(cfg);
  let p = geladen.get(cfg.name);
  if (!p) {
    const hl = HALT_RAUM[cfg.name] || HALT_LADER[cfg.name];
    p = Promise.all([LADER[cfg.lade](), kameraAlle(), opt.schriften ? opt.schriften() : 0, hl ? hl() : null]).then(([mod, , , halt]) => { cfg.mod = mod; if (halt) cfg.halt = halt; return cfg; });
    p.catch(() => geladen.delete(cfg.name));
    geladen.set(cfg.name, p);
  }
  return p;
}
