#!/usr/bin/env node
// Startseite aus den Quellen in den Stamm des Live-Arbeitsbaums übertragen (ohne Abhängigkeiten).
// Das Skript liegt im Quellzweig (fundament-2026-11), nicht im Live-Stand: GitHub Pages liefert alles aus, was im Live-Zweig liegt.
//
// Aufruf (im Quell-Arbeitsbaum):
//   node scripts/live-bauen.mjs [QUELLORDNER] [--ziel=ZIELORDNER] [--trocken]
//   QUELLORDNER  Standard: entwurf-2026-11-traeger/gesamt neben diesem Skript
//   --ziel=…     Standard: ../jea-live-2026-12 neben dem Quell-Arbeitsbaum (Zweig live-2026-12)
//   --trocken    nur melden, nichts schreiben oder löschen
//
// Was es tut:
//   - kopiert alle Dateien des Quellordners in den Stamm, außer tmp/, _pruefung/, node_modules/, .gitignore,
//     Punktdateien, Thumbs.db und allem, was Git in der Quelle ignoriert
//   - formt index.html um wie beim Livegang (0474278, bestätigt an 85d2daa und c320147, byte-genau):
//       1. <meta name="robots" content="noindex"> (samt Kommentar dahinter) -> content="index, follow, max-image-preview:large"
//       2. jeder HTML-Kommentar wird gestrichen, samt Einrückung davor und Zeilenende danach
//   - prüft index.html: genau eine Importmap, und sie steht vor jedem modulepreload; kein noindex, kein Kommentar übrig
//   - führt die Liste der verwalteten Dateien in scripts/live-bauen.liste (hier im Quellzweig); löscht im Ziel nur
//     Dateien, die dort standen und in der Quelle nicht mehr vorkommen
//   - überträgt außerdem 1:1 aus dem Stamm des Quellzweigs: die Rechtsseiten de/impressum.html, de/datenschutz.html,
//     de/barrierefreiheit.html und 404.html (STAMM); sie werden nie gelöscht
//   - meldet nur, ohne zu kopieren, wenn robots.txt, sitemap.xml, llms.txt oder llms-full.txt abweichen
//   - fasst sonst nie an: Weiterleitungs- und Themenseiten (Ordner mit index.html im Stamm), de/, marke/,
//     CNAME, .nojekyll, themen.css, .git*
//   - bricht ab, wenn das Ziel kein Arbeitsbaum auf live-2026-12 ist, die Quelle fehlt oder eine Prüfung scheitert
//
// Danach: git status, git diff prüfen, selbst committen. Das Skript committet und pusht nicht.

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, unlinkSync, rmdirSync } from "node:fs";
import { join, dirname, resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ZWEIG = "live-2026-12";
const HIER = dirname(fileURLToPath(import.meta.url));
const STAMM_QUELLE = resolve(HIER, "..");
const QUELLE_STANDARD = join(STAMM_QUELLE, "entwurf-2026-11-traeger", "gesamt");
const ZIEL_STANDARD = resolve(STAMM_QUELLE, "..", "jea-live-2026-12");
const zielArg = process.argv.slice(2).find(a => a.startsWith("--ziel="));
const ZIEL = resolve(zielArg ? zielArg.slice(7) : ZIEL_STANDARD);
const LISTE = join(HIER, "live-bauen.liste");
// Dateien aus dem Stamm des Quellzweigs, die 1:1 in den Stamm des Ziels gehören
const STAMM = ["de/impressum.html", "de/datenschutz.html", "de/barrierefreiheit.html", "404.html"];
// nur vergleichen und melden
const STAMM_MELDEN = ["robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt"];

const AUSLASSEN_ORDNER = new Set(["tmp", "_pruefung", "node_modules", ".git"]);
const AUSLASSEN_DATEI = new Set([".gitignore", "Thumbs.db", ".DS_Store", "desktop.ini"]);
const GESCHUETZT = new Set(["CNAME", ".nojekyll", "404.html", "robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt",
  "themen.css", ".gitignore", ".gitattributes", ".git", "de", "marke", "scripts"]);
const TEXT = /\.(html|css|js|mjs|json|webmanifest|svg|txt|xml)$/i;

const ROBOTS_ALT = /<meta name="robots" content="noindex">(?:<!--[\s\S]*?-->)?/g;
const ROBOTS_NEU = '<meta name="robots" content="index, follow, max-image-preview:large">';
const KOMMENTAR = /[ \t]*<!--[\s\S]*?-->(?:\r?\n|$)/g;

function abbruch(text) { console.error("ABBRUCH: " + text); process.exit(1); }
function git(cwd, ...args) { return execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim(); }
function gitOk(cwd, ...args) { try { return git(cwd, ...args); } catch { return null; } }
const posix = p => p.split(sep).join("/");

// Umformung von index.html; liefert neuen Text und Bericht, bricht bei Regelbruch ab
export function umformen(html) {
  const bericht = [];
  const robots = html.match(ROBOTS_ALT) || [];
  if (robots.length !== 1) abbruch(`index.html der Quelle: erwartet genau ein <meta name="robots" content="noindex">, gefunden ${robots.length}. Regel prüfen.`);
  html = html.replace(ROBOTS_ALT, ROBOTS_NEU);
  bericht.push(`robots: noindex -> "index, follow, max-image-preview:large"`);
  let n = 0, zeilen = 0;
  html = html.replace(KOMMENTAR, m => { n++; zeilen += m.split("\n").length - (m.endsWith("\n") ? 1 : 0); return ""; });
  bericht.push(`HTML-Kommentare gestrichen: ${n} (${zeilen} Zeilen)`);
  pruefen(html);
  return { html, bericht };
}

// Feste Prüfungen am Ergebnis
export function pruefen(html) {
  const fehler = [];
  const maps = [...html.matchAll(/<script\b[^>]*type=["']importmap["']/gi)];
  if (maps.length !== 1) fehler.push(`genau eine Importmap erwartet, gefunden ${maps.length}`);
  const pre = [...html.matchAll(/<link\b[^>]*rel=["']modulepreload["']/gi)];
  if (maps.length && pre.some(p => p.index < maps[0].index)) fehler.push("ein modulepreload steht vor der Importmap (Neuladen bricht)");
  const mod = html.search(/<script\b[^>]*type=["']module["']/i);
  if (maps.length && mod >= 0 && mod < maps[0].index) fehler.push("ein Modulskript steht vor der Importmap");
  if (/noindex/i.test(html)) fehler.push("noindex steht noch in index.html");
  if (!html.includes(ROBOTS_NEU)) fehler.push("meta robots index, follow fehlt");
  if (html.includes("<!--")) fehler.push("HTML-Kommentar übrig");
  if (fehler.length) abbruch("index.html: " + fehler.join("; "));
}

function dateienDerQuelle(quelle) {
  const liste = [];
  (function lauf(ordner) {
    for (const e of readdirSync(ordner, { withFileTypes: true })) {
      const voll = join(ordner, e.name);
      if (e.isDirectory()) { if (!AUSLASSEN_ORDNER.has(e.name)) lauf(voll); continue; }
      if (!e.isFile() || AUSLASSEN_DATEI.has(e.name) || e.name.startsWith(".")) continue;
      liste.push(posix(relative(quelle, voll)));
    }
  })(quelle);
  // was Git in der Quelle ignoriert, gehört nicht zur Seite
  if (gitOk(quelle, "rev-parse", "--is-inside-work-tree") === "true" && liste.length) {
    let ignoriert = "";
    try { ignoriert = execFileSync("git", ["-C", quelle, "check-ignore", "--stdin"], { input: liste.join("\n"), encoding: "utf8" }); }
    catch (e) { ignoriert = e.stdout || ""; }   // Rückgabe 1 = nichts ignoriert
    const weg = new Set(ignoriert.split(/\r?\n/).filter(Boolean).map(p => posix(p)));
    return liste.filter(p => !weg.has(p)).sort();
  }
  return liste.sort();
}

function geschuetzt(pfad) {
  const erstes = pfad.split("/")[0];
  if (GESCHUETZT.has(erstes)) return true;
  // Ordner im Stamm, die eine eigene Seite tragen (Weiterleitungen, Themenseiten, en/ …)
  if (pfad.includes("/") && existsSync(join(ZIEL, erstes, "index.html"))) return true;
  return pfad.endsWith(".html") && pfad !== "index.html";
}

// Unterschied nur im Zeilenende zählt nicht (Git gleicht ihn beim Commit an)
function gleich(a, b, pfad) {
  if (a.equals(b)) return true;
  const text = TEXT.test(pfad) || !/\.[^/]+$/.test(pfad) && !a.subarray(0, 8000).includes(0) && !b.subarray(0, 8000).includes(0);
  if (!text) return false;
  return a.toString("utf8").replace(/\r\n/g, "\n") === b.toString("utf8").replace(/\r\n/g, "\n");
}

// ---- Hauptlauf -----------------------------------------------------------
function main() {
  const args = process.argv.slice(2);
  const trocken = args.includes("--trocken");
  const quelle = resolve(args.find(a => !a.startsWith("--")) || QUELLE_STANDARD);

  // Ziel prüfen
  const top = gitOk(ZIEL, "rev-parse", "--show-toplevel");
  if (!top || resolve(top).toLowerCase() !== ZIEL.toLowerCase()) abbruch(`Ziel ${ZIEL} ist kein Git-Arbeitsbaum (Stamm).`);
  const zweig = gitOk(ZIEL, "rev-parse", "--abbrev-ref", "HEAD");
  if (zweig !== ZWEIG) abbruch(`Ziel steht auf Zweig "${zweig}", erwartet "${ZWEIG}".`);
  for (const f of ["CNAME", ".nojekyll", "404.html"]) if (!existsSync(join(ZIEL, f))) abbruch(`Ziel sieht nicht nach Live-Stamm aus (${f} fehlt).`);

  // Quelle prüfen
  if (!existsSync(quelle) || !statSync(quelle).isDirectory()) abbruch(`Quelle fehlt: ${quelle}`);
  if (!existsSync(join(quelle, "index.html"))) abbruch(`Quelle ohne index.html: ${quelle}`);
  if (resolve(quelle).toLowerCase() === ZIEL.toLowerCase()) abbruch("Quelle und Ziel sind derselbe Ordner.");

  const dateien = dateienDerQuelle(quelle);
  const verboten = dateien.filter(geschuetzt);
  if (verboten.length) abbruch("Quelle enthält Pfade, die das Skript nicht anfassen darf:\n  " + verboten.join("\n  "));

  const alt = existsSync(LISTE) ? readFileSync(LISTE, "utf8").split(/\r?\n/).filter(l => l && !l.startsWith("#")) : null;
  const neuSet = new Set(dateien);
  const weg = (alt || []).filter(p => !neuSet.has(p) && !geschuetzt(p));

  // offene Änderungen im Ziel an verwalteten Dateien würden überschrieben
  const offen = (gitOk(ZIEL, "status", "--porcelain", "--untracked-files=all") || "").split(/\r?\n/).filter(Boolean)
    .map(z => z.slice(3).replace(/^"|"$/g, "")).filter(p => neuSet.has(p) || weg.includes(p) || STAMM.includes(p));
  if (offen.length) abbruch("Im Ziel gibt es nicht committete Änderungen an verwalteten Dateien:\n  " + offen.join("\n  "));

  // Stand der Quelle
  const qGit = gitOk(quelle, "rev-parse", "--is-inside-work-tree") === "true";
  const qStand = qGit ? `${gitOk(quelle, "rev-parse", "--abbrev-ref", "HEAD")} @ ${gitOk(quelle, "rev-parse", "--short", "HEAD")}` : "kein Git";
  const qOffen = qGit ? (gitOk(quelle, "status", "--porcelain", "--", ".") || "").split(/\r?\n/).filter(Boolean) : [];

  const neu = [], geaendert = [], gleiche = [];
  let indexBericht = [];
  for (const p of dateien) {
    let inhalt = readFileSync(join(quelle, p));
    if (p === "index.html") {
      const r = umformen(inhalt.toString("utf8"));
      inhalt = Buffer.from(r.html, "utf8"); indexBericht = r.bericht;
    }
    const ziel = join(ZIEL, p);
    if (existsSync(ziel)) {
      if (gleich(readFileSync(ziel), inhalt, p)) { gleiche.push(p); continue; }
      geaendert.push(p);
    } else neu.push(p);
    if (!trocken) { mkdirSync(dirname(ziel), { recursive: true }); writeFileSync(ziel, inhalt); }
  }
  // Stammdateien (Rechtsseiten, 404) 1:1
  const stammGeaendert = [], stammAnders = [];
  for (const p of STAMM) {
    const von = join(STAMM_QUELLE, p), ziel = join(ZIEL, p);
    if (!existsSync(von)) abbruch(`Stammdatei fehlt in der Quelle: ${p}`);
    const inhalt = readFileSync(von);
    if (existsSync(ziel) && gleich(readFileSync(ziel), inhalt, p)) continue;
    stammGeaendert.push(p);
    if (!trocken) { mkdirSync(dirname(ziel), { recursive: true }); writeFileSync(ziel, inhalt); }
  }
  for (const p of STAMM_MELDEN) {
    const von = join(STAMM_QUELLE, p), ziel = join(ZIEL, p);
    if (existsSync(von) && existsSync(ziel) && !gleich(readFileSync(ziel), readFileSync(von), p)) stammAnders.push(p);
  }
  const geloescht = [];
  for (const p of weg) {
    const ziel = join(ZIEL, p);
    if (!existsSync(ziel)) continue;
    geloescht.push(p);
    if (trocken) continue;
    unlinkSync(ziel);
    for (let o = dirname(ziel); o !== ZIEL && o.startsWith(ZIEL) && readdirSync(o).length === 0; o = dirname(o)) rmdirSync(o);
  }
  if (!trocken) writeFileSync(LISTE, "# Von scripts/live-bauen.mjs verwaltete Dateien (aus der Quelle kopiert). Nicht von Hand pflegen.\n" + dateien.join("\n") + "\n");

  // Bericht
  const z = (t, l) => console.log(`${t} (${l.length})${l.length ? ":\n  " + l.join("\n  ") : ""}`);
  console.log(`${trocken ? "TROCKENLAUF – nichts geschrieben\n" : ""}Quelle: ${quelle} (${qStand})`);
  if (qOffen.length) console.log("ACHTUNG, Quelle hat nicht committete Änderungen (werden mit übertragen):\n  " + qOffen.join("\n  "));
  console.log(`Ziel:   ${ZIEL} (${zweig})`);
  console.log(`Dateien der Seite: ${dateien.length}, unverändert ${gleiche.length}`);
  z("neu", neu); z("geändert", geaendert); z("gelöscht (stand in der Liste, fehlt in der Quelle)", geloescht);
  z("Stammdateien übertragen (Rechtsseiten, 404)", stammGeaendert);
  if (stammAnders.length) z("ACHTUNG, weicht ab und wird nicht übertragen (von Hand entscheiden)", stammAnders);
  console.log("index.html umgeformt:\n  " + indexBericht.join("\n  "));
  console.log("Prüfung index.html: Importmap vor jedem modulepreload, kein noindex, keine Kommentare – bestanden");
  if (!alt) console.log(`Liste scripts/live-bauen.liste ${trocken ? "würde" : "wurde"} neu angelegt (erster Lauf, nichts gelöscht).`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
