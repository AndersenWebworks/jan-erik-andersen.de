// Register der Haltepunkte aller Szenen (haltepunkte/<szene>.js). ERZEUGT von werkzeug/haltepunkte-bauen.mjs, nicht von Hand ändern; folge.js liest es.
// HALT: fest eingebunden (nur die Eröffnung, sie macht das erste Bild). HALT_LADER: alle übrigen Szenen, geholt beim Laden der Szene (ladeSzene in folge.js).
import eroeffnung from "./eroeffnung.js";
export const HALT = { eroeffnung };
export const HALT_LADER = {};
