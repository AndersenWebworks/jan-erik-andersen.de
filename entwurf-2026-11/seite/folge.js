// Szenenfolge der durchgehenden Seite (entwurf-2026-11/seite/): Reihenfolge, Ausschnitte, Längen, Inseln und Faden je Szene.
// Reihenfolge nach dem Regiebuch (werkzeug/storyboard/REGIEBUCH.md, Entscheidungen von Erik 27.10.2026): Eröffnung, dann Akt II dem Kernsatz folgend
// (entwickeln: Gerwing, Shop; anbinden: Schnittstellen mit WBG Pooling; erhalten: Modernisierung, Betreuung), Gestaltung, Außerdem, Werdegang, Wie ich arbeite,
// Zusammenarbeit mit der Kontaktkarte als Endbild. Eigenes Modul, damit die Prüfskripte dieselbe Folge rechnen wie die Seite.
import eroeffnung from "./eroeffnung.js";
import { STATIONEN } from "./stationen.js";
import { HALT, HALT_LADER } from "./haltepunkte/register.js";
import KAM_EROEFFNUNG from "./kamera/eroeffnung.js";
import KAM_GERWING from "./kamera/gerwing.js";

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
  { name: "gerwing", label: "Gerwing", short: "Gerwing", lade: "gerwing" },
  { name: "shop", label: "Shops und Shop-Wechsel", short: "Shops", lade: "shop" },
  // Schnittstellen und WBG Pooling: eine durchgehende Szene (b 0 … 1), WBG Pooling als Beleg; #s=wbg zeigt auf die Lesestelle c (WBG-Satz)
  { name: "schnittstellen", label: "Schnittstellen und eigene Werkzeuge", short: "Schnittstellen", lade: "schnittstellen",
    anchors: { wbg: d => d.keys.findIndex(k => k.stop && k.stop === d.names.c) } },
  { name: "modernisierung", label: "Modernisierung", short: "Modernisierung", lade: "modernisierung" },
  // Betreuung schließt Akt II (Scheitelinsel)
  { name: "betreuung", label: "Betreuung und Absicherung", short: "Betreuung", lade: "betreuung" },
  { name: "gestaltung", label: "Gestaltung", short: "Gestaltung", lade: "gestaltung" },
  { name: "ausserdem", label: "Außerdem", short: "Außerdem", lade: "ausserdem" },
  { name: "werdegang", label: "Werdegang", short: "Werdegang", lade: "werdegang" },
  // Abschluss ist ein Modul mit zwei Szenen auf einem langen Bogen: „Wie ich arbeite“ hier, „Zusammenarbeit“ mit der Kontaktkarte am Schluss
  { name: "arbeitsweise", label: "Wie ich arbeite", short: "Wie ich arbeite", lade: "abschluss",
    keys: d => d.keys.slice(0, 7), bMax: .36, clip: [-1e5, 8.5, -1e5, 1e5] },
  { name: "agenturen", label: "Zusammenarbeit", short: "Zusammenarbeit", lade: "abschluss",
    keys: d => [{ w: 0, b: .37 }, ...d.keys.slice(8)],
    clip: [8.5, 26, -1e5, 1e5],
    // kein Raster: die Lesestellen beginnen bei b .43, kurz nach dem Szenenanfang (b .37); Gerüst und Spur bleiben
    grid: false,
    // Ende der Seite: der Lauf endet als Schlusspunkt auf der Kontaktkarte (abschluss.js, dotEnd); #s=kontakt springt ans Ende
    ende: true, anchors: { kontakt: "ende" } }
];

// Zahlen (Länge, Insel, Türen, Rig-Werte, Lesestellen) aus der Stationstabelle (stationen.js)
// halt: Haltepunkte (kern.js, Abschnitt Haltepunkte; #magnet=aus schaltet sie ab). HALT (die Eröffnung, macht das erste Bild) und HALT_LADER (alle übrigen Szenen, per import() beim Laden der Szene)
// kommen aus haltepunkte/register.js, das werkzeug/haltepunkte-bauen.mjs aus den vorhandenen haltepunkte/<szene>.js erzeugt: nichts von Hand eintragen.
// Kamera-Stützstellen: Eröffnung und Gerwing stehen sofort da (der Aufbau der Eröffnung liest auch die Kamera der Nachbarszene), die übrigen kommen mit dem Laden der Szene
const KAM = { eroeffnung: KAM_EROEFFNUNG, gerwing: KAM_GERWING };
export const SEQ = RAW.map(c => ({ ...c, ...(STATIONEN[c.name] || {}), mod: c.mod, kamera: KAM[c.name], halt: HALT[c.name] }));

// ---------- Nachladen ----------
// Nur die Eröffnung ist fest eingebunden (sie macht das erste Bild). Alle übrigen Szenenmodule (mit ihren Bildern und der Kamera ihrer Nachbarszene) werden erst geladen, wenn der Kern sie
// anfordert (ladeSzene): im Hintergrund nach dem ersten Bild, in der Reihenfolge der Seite, oder auf einmal beim Einstieg mitten in der Seite (#s=, #p=, gemerkte Scrollposition).
const LADER = {
  gerwing: async () => {
    const [m, B] = await Promise.all([import("./gerwing.js"), bilderGerwing()]); m.setBilder(B); return m.default;
  },
  shop: () => import("./shop.js").then(m => m.default),
  schnittstellen: () => import("./schnittstellen.js").then(m => m.default),
  modernisierung: () => import("./modernisierung.js").then(m => m.default),
  betreuung: () => import("./betreuung.js").then(m => m.default),
  gestaltung: () => import("./staffelei.js").then(m => m.default),
  ausserdem: () => import("./platzhalter.js").then(m => m.ausserdem),
  werdegang: () => import("./werdegang.js").then(m => m.default),
  abschluss: () => import("./abschluss.js").then(m => m.default)
};
const KAMLADER = {
  shop: () => import("./kamera/shop.js"), schnittstellen: () => import("./kamera/schnittstellen.js"), modernisierung: () => import("./kamera/modernisierung.js"),
  betreuung: () => import("./kamera/betreuung.js"), gestaltung: () => import("./kamera/gestaltung.js"), ausserdem: () => import("./kamera/ausserdem.js"),
  werdegang: () => import("./kamera/werdegang.js"), arbeitsweise: () => import("./kamera/arbeitsweise.js"), agenturen: () => import("./kamera/agenturen.js")
};
// Bilder der Szene Gerwing (Base64-JPEG in bilder/bilder.js) als ImageBitmap
async function bilderGerwing() {
  const { BILDER } = await import("./bilder/bilder.js");
  const out = {};
  await Promise.all(Object.entries(BILDER).map(async ([k, b64]) => {
    const bin = atob(b64), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    out[k] = await createImageBitmap(new Blob([buf], { type: "image/jpeg" }));
  }));
  return out;
}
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
    p = Promise.all([LADER[cfg.lade](), kameraAlle(), opt.schriften ? opt.schriften() : 0, HALT_LADER[cfg.name] ? HALT_LADER[cfg.name]() : null]).then(([mod, , , halt]) => { cfg.mod = mod; if (halt) cfg.halt = halt; return cfg; });
    p.catch(() => geladen.delete(cfg.name));
    geladen.set(cfg.name, p);
  }
  return p;
}
