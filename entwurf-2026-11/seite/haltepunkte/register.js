// Register der Haltepunkte aller Szenen (haltepunkte/<szene>.js). ERZEUGT von werkzeug/haltepunkte-bauen.mjs, nicht von Hand ändern; folge.js liest es.
// HALT: fest eingebunden (nur die Eröffnung, sie macht das erste Bild). HALT_LADER: alle übrigen Szenen, geholt beim Laden der Szene (ladeSzene in folge.js); je Szene ein eigener Block (Parallelbau).
import eroeffnung from "./eroeffnung.js";
export const HALT = { eroeffnung };
export const HALT_LADER = {
  // szene:neuewebsite Anfang
  neuewebsite: () => import("./neuewebsite.js").then(m => m.default),
  // szene:neuewebsite Ende

  // szene:migration Anfang
  migration: () => import("./migration.js").then(m => m.default),
  // szene:migration Ende

  // szene:shops Anfang
  shops: () => import("./shops.js").then(m => m.default),
  // szene:shops Ende

  // szene:schnittstellen Anfang
  schnittstellen: () => import("./schnittstellen.js").then(m => m.default),
  // szene:schnittstellen Ende

  // szene:gestaltung Anfang
  gestaltung: () => import("./gestaltung.js").then(m => m.default),
  // szene:gestaltung Ende

  // szene:betreuung Anfang
  betreuung: () => import("./betreuung.js").then(m => m.default),
  // szene:betreuung Ende

  // szene:werdegang Anfang
  werdegang: () => import("./werdegang.js").then(m => m.default),
  // szene:werdegang Ende

  // szene:zusammenarbeit Anfang
  zusammenarbeit: () => import("./zusammenarbeit.js").then(m => m.default),
  // szene:zusammenarbeit Ende

  // szene:kontakt Anfang
  kontakt: () => import("./kontakt.js").then(m => m.default),
  // szene:kontakt Ende
};
