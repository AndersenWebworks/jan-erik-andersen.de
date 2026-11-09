// Textlängen und Flächen der Bildschirme einer Szene prüfen, Breitbild und hochkant. Rechnet jeden Zustand durch und meldet jeden Befund aus inhalt/befund.js.
// Aufruf im Seitenordner:  node werkzeug/inhalt-pruefen.mjs [szene] [--port n]      Rückgabecode 0 = ohne Befund, 1 = Befund, 2 = Szene unbekannt. Ohne Angabe gilt die Eröffnung (alte Aufrufe laufen unverändert).
// Die Szenen (eroeffnung, neuewebsite, migration, shops, schnittstellen, gestaltung, betreuung, werdegang, zusammenarbeit, kontakt) prüfen ihre Texte selbst: Das Werkzeug lädt inhalt/<szene>.js, die der
// Szene gehört (Parallelbau, SZENENBAU.md), und nutzt, was die Datei optional exportiert:
//   pruefen(ctx)      async erlaubt; szenenspezifische Prüfung. ctx = { basis, befund(wo, text), bs (bildschirm.js), pruefe(liste, W, H, wo, nurX), formate: ["d", "n"] }
//   ELEMENTLISTEN     [{ wo, W, H, nurX, liste: () => Elemente }]: Elementlisten im Stil von posteingang.js/karte.js; jede wird auf Überlauf der Fläche W × H geprüft (nurX: nur die Breite)
// Fehlt beides, meldet das Werkzeug „keine szenenspezifischen Prüfungen“ (ohne Befund). Die Eröffnung ist der bestehende Fall: inhalt/eroeffnung.js prüft Posteingang und Karte (Textlängen, Berührungen,
// Trefferflächen, Überlauf in allen Zuständen).
// Braucht nur Schriften und Leinwand zum Messen (ein kurzer Chromium, danach beendet), nicht die 3D-Seite.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { oeffnen } from "./seite-anbindung.mjs";
import { mitSperre } from "./sperre.mjs";
const argv = process.argv.slice(2), pi = argv.indexOf("--port"), PORT = pi < 0 ? 8957 : +argv[pi + 1];
if (pi >= 0) argv.splice(pi, 2);
const SZENE = argv.find(a => !a.startsWith("--")) || "eroeffnung";
const BASIS = "/entwurf-2026-11/seite/";
const SEITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (!/^[a-z]+$/.test(SZENE) || !fs.existsSync(path.join(SEITE, "inhalt", SZENE + ".js"))) {
  const da = fs.readdirSync(path.join(SEITE, "inhalt")).filter(f => f.endsWith(".js") && f !== "befund.js").map(f => f.slice(0, -3));
  console.error(`Unbekannte Szene „${SZENE}“ (inhalt/${SZENE}.js fehlt). Vorhanden: ${da.join(", ")}`); process.exit(2);
}
let erg = { befunde: [], hat: false };
await mitSperre(async () => {
  const o = await oeffnen(PORT);
  try {
    const pg = await o.leer({ width: 800, height: 600 });
    await pg.route("**/__leer.html", r => r.fulfill({ contentType: "text/html", body: "<!doctype html><meta charset=utf-8><body></body>" }));
    await pg.goto(`http://127.0.0.1:${PORT}/__leer.html`);
    erg = await pg.evaluate(async ([basis, szene]) => {
      const m = await import(basis + "mockup.js"); await m.ladeMock(location.origin + basis);
      const bf = await import(basis + "inhalt/befund.js"), bs = await import(basis + "bildschirm.js");
      await document.fonts.ready;
      // Überlauf: kein Element darf über die Bildschirmfläche W × H hinausgehen (Rechtecke, Kreise, Textzeilen mit gemessener Breite); in Ausschnitten (g, Scrollen) gilt nur die Breite
      const pruefe = (liste, W, H, wo, nurX = false) => {
        const f = (e, was, v) => bf.befund(wo, `${was} ragt über die Fläche (${W} × ${H}): ${v}`);
        for (const e of liste) {
          if (e.t === "cur" || e.o === 0) continue;
          let x0, x1, y0, y1, was;
          if (e.t === "r" || e.t === "i" || e.t === "g") { x0 = e.x; x1 = e.x + e.w; y0 = e.y; y1 = e.y + e.h; was = `Rechteck bei x ${e.x}, y ${e.y}`; }
          else if (e.t === "k") { x0 = e.x - e.r; x1 = e.x + e.r; y0 = e.y - e.r; y1 = e.y + e.r; was = "Kreis"; }
          else if (e.t === "x") { const w = bs.breite(e.s, e.z, e.wt, e.ff, e.tr || 0); x0 = e.al === "r" ? e.x - w : e.al === "c" ? e.x - w / 2 : e.x; x1 = x0 + w; y0 = e.y - .75 * e.z; y1 = e.y + .25 * e.z; was = `Text „${e.s}“`; }
          else continue;
          const q = .01;
          if (x0 < -q || x1 > W + q || (!nurX && (y0 < -q || y1 > H + q))) f(e, was, `x ${x0.toFixed(1)}…${x1.toFixed(1)}, y ${y0.toFixed(1)}…${y1.toFixed(1)}`);
          if (e.t === "g") pruefe(e.kids, W, H, wo, true);
        }
      };
      const mod = await import(basis + "inhalt/" + szene + ".js");
      const ctx = { basis, befund: bf.befund, bs, pruefe, formate: ["d", "n"] };
      let hat = false;
      if (typeof mod.pruefen === "function") { hat = true; await mod.pruefen(ctx); }
      for (const L of mod.ELEMENTLISTEN || []) { hat = true; pruefe(L.liste(), L.W, L.H, L.wo, !!L.nurX); }
      return { befunde: bf.BEFUNDE.slice(), hat };
    }, [BASIS, SZENE]);
  } finally { await o.zu(); }
}, "inhalt-pruefen");
if (erg.befunde.length) { for (const b of erg.befunde) console.log("BEFUND  " + b); console.log(`${erg.befunde.length} Befund(e) (Szene ${SZENE})`); process.exit(1); }
console.log(erg.hat ? `ohne Befund (Szene ${SZENE}${SZENE === "eroeffnung" ? ": Posteingang und Karte, quer und hochkant" : ""})` : `ohne Befund (Szene ${SZENE}: keine szenenspezifischen Prüfungen, inhalt/${SZENE}.js exportiert weder pruefen noch ELEMENTLISTEN)`);
