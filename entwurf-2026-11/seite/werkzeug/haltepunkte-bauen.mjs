// Haltepunkte: aus werkzeug/haltepunkte/<szene>.mjs (Rezepte) die Kamerastellungen rechnen und haltepunkte/<szene>.js schreiben (ERZEUGT, nicht von Hand ändern).
// Aufruf im Seitenordner: node werkzeug/haltepunkte-bauen.mjs eroeffnung    (reine Rechnung, ohne Browser; Boxen und Ränder stehen im Rezept)
// Ankunft je Haltepunkt: der Abschnitt des Scrollweges von der vorigen Ruhe bis zur eigenen wird nach Sekunden geteilt (Fahrt : Ereignis).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
import { rahmen, FOV, ASPEKT } from "./rahmen.mjs";
const HIER = path.dirname(fileURLToPath(import.meta.url)), SEITE = path.resolve(HIER, "..");
const name = process.argv[2] || "eroeffnung";
const R = (await import(pathToFileURL(path.join(HIER, "haltepunkte", name + ".mjs")).href)).default;
const r2 = v => v.map(x => +x.toFixed(3));
const out = {};
for (const m of ["d", "n"]) {
  const F = R[m].fahrten;
  out[m] = { rand: R.rand[m], stops: [], fahrten: F, erscheint: R[m].erscheint || "bau" };
  R[m].stops.forEach((s, j) => {
    const prev = j ? R[m].stops[j - 1].t : 0, fa = j ? F[j - 1].sek : 0, an = j ? prev + (s.t - prev) * fa / Math.max(1e-6, fa + s.ereignis) : s.t;
    const o = { name: s.name, an: { t: +an.toFixed(2) }, ruhe: { t: s.t }, ereignis: s.ereignis, punkt: s.punkt, b: s.b, mit: 0, motiv: s.motiv };
    if (s.rand !== undefined) o.rand = s.rand;
    if (s.E.legacy !== undefined) o.E = { legacy: s.E.legacy };
    else if (s.E.schiene) o.E = { schiene: s.E.schiene };
    else {
      const k = rahmen({ ...s.E.rahmen, box: { min: s.E.rahmen.box[0], max: s.E.rahmen.box[1] }, fov: FOV[m], aspekt: ASPEKT[m] });
      o.E = { c: r2(k.pos), t: r2(k.ziel) };
      console.log(m, s.name.padEnd(9), "pos", o.E.c.join(","), "ziel", o.E.t.join(","), "Bildanteil h", (k.anteilH * 100).toFixed(0) + "%", "b", (k.anteilB * 100).toFixed(0) + "%");
    }
    out[m].stops.push(o);
  });
}
const kopf = `// Haltepunkte Szene „${name}“: Kamerastellungen (Szenenkoordinaten, vorn = +z) und Zeitfenster. ERZEUGT von werkzeug/haltepunkte-bauen.mjs aus werkzeug/haltepunkte/${name}.mjs, dort ändern (Erklärung der Felder steht in der Rezeptdatei).\n`;
fs.writeFileSync(path.join(SEITE, "haltepunkte", name + ".js"), kopf + "export default " + JSON.stringify(out, null, 1).replace(/\n\s+(?=[\d\-\[\]"{}])/g, m => m.includes("\n") ? " " : m).replace(/ {2,}/g, " ") + ";\n");
console.log("geschrieben: haltepunkte/" + name + ".js");
