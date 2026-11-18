// Haltepunkte: aus werkzeug/haltepunkte/<szene>.mjs (Rezepte) die Kamerastellungen rechnen und haltepunkte/<szene>.js schreiben (ERZEUGT, nicht von Hand ändern).
// Aufruf im Seitenordner: node werkzeug/haltepunkte-bauen.mjs <szene>   (eroeffnung, neuewebsite, migration, shops, schnittstellen, gestaltung, betreuung, werdegang, zusammenarbeit, kontakt)    (reine Rechnung, ohne Browser; Boxen und Ränder stehen im Rezept)
// PACING (13.11.2026, Regel mit Begründung und Rechnung in werkzeug/README.md „Pacing der Ereignisse“; gilt für `ereignis` und `fahrten[].aufbau` in jedem Rezept und für die Zeitfenster der Teile in den Szenen): (1) eine Teilbewegung, die man verfolgen soll, dauert mindestens 0,6 s, ein langer Weg (Kabel über eine Bildbreite) 1,0 bis 1,4 s; (2) aufeinander folgende Teile beginnen mindestens 0,3 s versetzt (Kabel 0,5 s), laufen höchstens zur Hälfte gleichzeitig, keine Lücke über 0,5 s, Text höchstens 0,5 s nach der Ankunft; (3) `ereignis` = Ende des letzten Teils + 0,3 s, Richtwert 3 bis 6 s (ein einziger Teil mindestens 2 s, nur Text 1,2 s), Aufbau in der Fahrt in Gruppen von mindestens 0,5 s (aufbau bis höchstens .9 der Fahrt).
// Ankunft je Haltepunkt: der Abschnitt des Scrollweges von der vorigen Ruhe bis zur eigenen wird nach Sekunden geteilt (Fahrt : Ereignis).
// Danach wird haltepunkte/register.js neu erzeugt (alle vorhandenen haltepunkte/<szene>.js; die Eröffnung ist fest eingebunden, die übrigen werden von folge.js beim Laden der Szene per import() geholt):
// nichts in folge.js von Hand eintragen. Die Szenenlänge steht in stationen.js (len, d und n); das Rezept darf sie als `len: { d, n }` wiederholen, dann wird die Abweichung gemeldet (Rückgabecode 1);
// geprüft wird immer: Haltepunkte aufsteigend, der letzte liegt in der Szene, Fahrten = Haltepunkte − 1.
// Weitere Angaben: --rezept <Datei> (anderes Rezept, z. B. ein Probelauf außerhalb des Seitenstands), --aus <Datei> (andere Ausgabedatei), --ohne-register (register.js nicht anfassen).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
import { rahmen, FOV, ASPEKT } from "./rahmen.mjs";
const HIER = path.dirname(fileURLToPath(import.meta.url)), SEITE = path.resolve(HIER, "..");
const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; }, flag = n => { const i = args.indexOf(n); return i < 0 ? false : !!args.splice(i, 1); };
const rezeptDatei = opt("--rezept"), ausDatei = opt("--aus"), ohneRegister = flag("--ohne-register");
const name = args[0] || "eroeffnung";
// Szenen des Bogens in der Reihenfolge der Seite (folge.js, RAW; ohne die Eröffnung). Neue Szene: hier, in folge.js, stationen.js und index.html eintragen (SZENENBAU.md, „Parallelbau“)
const SZENEN = ["neuewebsite", "migration", "shops", "schnittstellen", "gestaltung", "betreuung", "werdegang", "zusammenarbeit", "kontakt"];
const R = (await import(pathToFileURL(rezeptDatei ? path.resolve(rezeptDatei) : path.join(HIER, "haltepunkte", name + ".mjs")).href)).default;
let fehlerZahl = 0; const fehler = t => { fehlerZahl++; console.error("FEHLER: " + t); };
if (name !== "eroeffnung" && !SZENEN.includes(name)) fehler("unbekannte Szene „" + name + "“ (bekannt: eroeffnung, " + SZENEN.join(", ") + ")");
// Szenenlänge aus stationen.js (der Aufbau der Seite liest sie von dort, siehe folge.js)
const LEN = ((await import(pathToFileURL(path.join(SEITE, "stationen.js")).href)).STATIONEN[name] || {}).len;
for (const m of ["d", "n"]) {
  const st = R[m].stops, F = R[m].fahrten, L = LEN && LEN[m];
  if (F.length !== st.length - 1) fehler(m + ": " + F.length + " Fahrten für " + st.length + " Haltepunkte (nötig: " + (st.length - 1) + ")");
  st.forEach((o, j) => { if (j && !(o.t > st[j - 1].t)) fehler(m + ": Haltepunkt " + o.name + " (t " + o.t + ") liegt nicht hinter " + st[j - 1].name + " (t " + st[j - 1].t + ")"); });
  if (R.len && R.len[m] !== undefined && L !== undefined && R.len[m] !== L) fehler(m + ": Szenenlänge im Rezept " + R.len[m] + " weicht von stationen.js (" + L + ") ab");
  if (L === undefined) console.log("Hinweis: keine Szenenlänge in stationen.js für " + name + " (len), nicht geprüft");
  else { const t = st[st.length - 1].t; if (t > L) fehler(m + ": letzter Haltepunkt (t " + t + ") liegt hinter der Szenenlänge " + L + " (stationen.js)"); else console.log(m, "Szenenlänge", L, "vh (stationen.js), letzter Haltepunkt t", t, "→ Rest", L - t, "vh auf der Schiene"); }
}
const r2 = v => v.map(x => +x.toFixed(3));
const out = {};
for (const m of ["d", "n"]) {
  // Fahrt mit Zwischenstellung (via: { rahmen, x, u, v }): die Kamera gleitet durch eine zweite Stellung, ohne zu halten; hier wird sie wie die Stellung eines Haltepunkts gerechnet
  const F = R[m].fahrten.map((f, j) => {
    if (!f.via) return f;
    const k = rahmen({ ...f.via.rahmen, box: { min: f.via.rahmen.box[0], max: f.via.rahmen.box[1] }, fov: FOV[m], aspekt: ASPEKT[m] });
    console.log(m, ("Fahrt " + (j + 1) + " via").padEnd(9), "pos", r2(k.pos).join(","), "ziel", r2(k.ziel).join(","), "Bildanteil h", (k.anteilH * 100).toFixed(0) + "%", "b", (k.anteilB * 100).toFixed(0) + "%");
    return { ...f, via: { c: r2(k.pos), t: r2(k.ziel), x: f.via.x, u: f.via.u, v: f.via.v } };
  });
  out[m] = { rand: R.rand[m], stops: [], fahrten: F };
  if (R[m].erscheint) out[m].erscheint = R[m].erscheint;              // ohne Angabe ist der Punkt schon da (Übernahme von der Vorgängerszene)
  R[m].stops.forEach((s, j) => {
    const prev = j ? R[m].stops[j - 1].t : 0, fa = j ? F[j - 1].sek : 0, an = j ? prev + (s.t - prev) * fa / Math.max(1e-6, fa + s.ereignis) : (s.ereignis > 0 && s.anT !== undefined ? s.anT : s.t);       // erster Halt mit Ereignis: anT = Szenenweg (vh), an dem es beginnt
    const o = { name: s.name, an: { t: +an.toFixed(2) }, ruhe: { t: s.t }, ereignis: s.ereignis, punkt: s.punkt, b: s.b, mit: 0, motiv: s.motiv };
    if (s.rand !== undefined) o.rand = s.rand;
    // Durchflug (10.11.2026, Fundament): Rand-Halte an der Schiene (erster oder letzter Halt mit E.schiene, „eingang“/„ausgang“) sind keine Halte mehr; der Kern fliegt ohne Stopp
    // vom letzten Inhaltshalt einer Szene zum ersten der nächsten. Im Rezept mit durch: false abschaltbar, mit durch: true auch für andere Halte setzbar.
    const rand = (j === 0 || j === R[m].stops.length - 1) && s.E.schiene;
    if (s.durch !== undefined ? s.durch : rand) o.durch = true;
    if (j === 0 && s.bVor !== undefined) o.bVor = s.bVor;                 // erster Halt mit Ereignis: Bauzustand zu Beginn des Ereignisses (kern.js, haltTimeline)
    if (j === 0 && s.ereignis > 0 && !(an < s.t)) fehler(m + ": erster Haltepunkt " + s.name + " hat ein Ereignis (" + s.ereignis + " s), aber anT liegt nicht vor t (" + s.t + ")");
    if (s.E.legacy !== undefined) o.E = { legacy: s.E.legacy };
    else if (s.E.schiene) o.E = { schiene: s.E.schiene };
    else if (s.E.szene) o.E = { szene: s.E.szene, halt: s.E.halt };        // Stellung eines Halts einer anderen Szene (Rückfahrt zum Namen, Szene kontakt); das Motiv steht dann in deren Koordinaten
    else {
      const k = rahmen({ ...s.E.rahmen, box: { min: s.E.rahmen.box[0], max: s.E.rahmen.box[1] }, fov: FOV[m], aspekt: ASPEKT[m] });
      o.E = { c: r2(k.pos), t: r2(k.ziel) };
      console.log(m, s.name.padEnd(9), "pos", o.E.c.join(","), "ziel", o.E.t.join(","), "Bildanteil h", (k.anteilH * 100).toFixed(0) + "%", "b", (k.anteilB * 100).toFixed(0) + "%");
    }
    out[m].stops.push(o);
  });
}
const kopf = `// Haltepunkte Szene „${name}“: Kamerastellungen (Szenenkoordinaten, vorn = +z) und Zeitfenster. ERZEUGT von werkzeug/haltepunkte-bauen.mjs aus ${rezeptDatei ? path.relative(SEITE, path.resolve(rezeptDatei)).split(path.sep).join("/") : "werkzeug/haltepunkte/" + name + ".mjs"}, dort ändern (Erklärung der Felder steht in der Rezeptdatei).\n`;
const ziel = ausDatei ? path.resolve(ausDatei) : path.join(SEITE, "haltepunkte", name + ".js");
fs.mkdirSync(path.dirname(ziel), { recursive: true });
fs.writeFileSync(ziel, kopf + "export default " + JSON.stringify(out, null, 1).replace(/\n\s+(?=[\d\-\[\]"{}])/g, m => m.includes("\n") ? " " : m).replace(/ {2,}/g, " ") + ";\n");
console.log("geschrieben: " + path.relative(SEITE, ziel).split(path.sep).join("/"));
// Register der vorhandenen Szenen (folge.js): die Eröffnung macht das erste Bild und ist fest eingebunden, alle übrigen kommen beim Laden ihrer Szene per import().
// Parallelbau (09.11.2026): jede der neun Szenen hat im Register ihren eigenen Block („// szene:<name> Anfang“ … „Ende“, Leerzeile dazwischen), auch solange sie kein Rezept hat (dann steht dort nur ein Kommentar).
// Dadurch ändert das Bauen einer Szene nur ihren Block, und Zweige verschiedener Szenen überlappen im Register nicht.
if (!ausDatei && !ohneRegister) {
  const FEST = ["eroeffnung"], alle = fs.readdirSync(path.join(SEITE, "haltepunkte")).filter(f => f.endsWith(".js") && f !== "register.js").map(f => f.slice(0, -3)).sort();
  const NL = "\n", lader = n => `${n}: () => import("./${n}.js").then(m => m.default),`;
  const block = n => ["  // szene:" + n + " Anfang", "  " + (alle.includes(n) ? lader(n) : "// noch kein Rezept (werkzeug/haltepunkte/" + n + ".mjs)"), "  // szene:" + n + " Ende"].join(NL);
  const fremd = alle.filter(n => !FEST.includes(n) && !SZENEN.includes(n));
  const reg = [
    "// Register der Haltepunkte aller Szenen (haltepunkte/<szene>.js). ERZEUGT von werkzeug/haltepunkte-bauen.mjs, nicht von Hand ändern; folge.js liest es.",
    "// HALT: fest eingebunden (nur die Eröffnung, sie macht das erste Bild). HALT_LADER: alle übrigen Szenen, geholt beim Laden der Szene (ladeSzene in folge.js); je Szene ein eigener Block (Parallelbau).",
    ...alle.filter(n => FEST.includes(n)).map(n => `import ${n} from "./${n}.js";`),
    `export const HALT = { ${alle.filter(n => FEST.includes(n)).join(", ")} };`,
    "export const HALT_LADER = {",
    [...SZENEN.map(block), ...fremd.map(n => "  // weitere Szene " + n + NL + "  " + lader(n))].join(NL + NL),
    "};", ""
  ].join(NL);
  fs.writeFileSync(path.join(SEITE, "haltepunkte", "register.js"), reg);
  console.log("geschrieben: haltepunkte/register.js (" + alle.join(", ") + ")");
}
if (fehlerZahl) { console.error(fehlerZahl + " Fehler"); process.exit(1); }
