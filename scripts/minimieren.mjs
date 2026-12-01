// Verkleinert die ausgelieferten Dateien dieses Zweigs an Ort und Stelle: alle *.js im Hauptordner, inhalt/*.js, vendor/lenis.mjs und stil.css.
// Nur Leerraum, Kommentare und Namen lokaler Variablen fallen weg; Aufbau, Reihenfolge und die Namen der Exporte bleiben (kein Bündeln, die Module laden einzeln wie bisher).
// vendor/three.min.js ist schon verkleinert und bleibt unberührt.
//
// Die lesbaren Quellen mit allen Kommentaren liegen im Entwurfsordner (entwurf-2026-11-traeger/gesamt/); main bekommt nach jedem Kopieren von dort einen Lauf dieses Skripts.
// Einmalig: esbuild projektlokal installieren (landet in scripts/node_modules, gehört nicht ins Repo):
//   npm i --prefix scripts esbuild@0.25 --no-package-lock --no-audit --no-fund
// Aufruf (im Quell-Arbeitsbaum, nach scripts/live-bauen.mjs; das Skript liegt wie live-bauen.mjs im Quellzweig, nicht im Live-Stand):
//   node scripts/minimieren.mjs [--ziel=ZIELORDNER]            verkleinert und schreibt
//   node scripts/minimieren.mjs [--ziel=ZIELORDNER] --pruefen  schreibt nichts, meldet Dateien, die noch nicht verkleinert sind (Rückgabewert 1, wenn es welche gibt)
//   --ziel=…  Stamm des Live-Arbeitsbaums, Standard ../jea-live-2026-12 neben dem Quell-Arbeitsbaum (wie live-bauen.mjs)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const quelle = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const zielArg = process.argv.find(a => a.startsWith("--ziel="));
const wurzel = zielArg ? path.resolve(zielArg.slice(7)) : path.resolve(quelle, "..", "jea-live-2026-12");
if (!fs.existsSync(path.join(wurzel, "index.html")) || !fs.existsSync(path.join(wurzel, "inhalt"))) {
  console.error("Ziel ist kein gebauter Live-Stand (index.html und inhalt/ fehlen):", wurzel);
  process.exit(2);
}
const nurPruefen = process.argv.includes("--pruefen");
const esbuild = await import(pathToFileURL(path.join(quelle, "scripts/node_modules/esbuild/lib/main.js")).href).catch(() => {
  console.error("esbuild fehlt. Einmalig: npm i --prefix scripts esbuild@0.25 --no-package-lock --no-audit --no-fund");
  process.exit(2);
});

const liste = [];
for (const f of fs.readdirSync(wurzel)) if (/\.(js|mjs)$/.test(f)) liste.push(f);
for (const f of fs.readdirSync(path.join(wurzel, "inhalt"))) if (f.endsWith(".js")) liste.push("inhalt/" + f);
liste.push("vendor/lenis.mjs", "stil.css");

let vorher = 0, nachher = 0, offen = 0;
for (const rel of liste) {
  const pfad = path.join(wurzel, rel), alt = fs.readFileSync(pfad, "utf8");
  const css = rel.endsWith(".css");
  const { code } = await esbuild.transform(alt, { loader: css ? "css" : "js", minify: true, legalComments: "inline", target: "esnext", charset: "utf8" });
  vorher += Buffer.byteLength(alt); nachher += Buffer.byteLength(code);
  // Verkleinern ist nicht ganz idempotent (ein zweiter Lauf benennt anders); als verkleinert gilt eine Datei, die dabei um weniger als 3 % schrumpft
  if (Buffer.byteLength(code) < Buffer.byteLength(alt) * .97) {
    offen++;
    if (!nurPruefen) fs.writeFileSync(pfad, code);
  }
}
console.log(`${liste.length} Dateien, ${(vorher / 1024).toFixed(0)} KiB -> ${(nachher / 1024).toFixed(0)} KiB`, nurPruefen ? `(${offen} noch nicht verkleinert)` : `(${offen} geschrieben)`);
if (nurPruefen && offen) process.exit(1);
