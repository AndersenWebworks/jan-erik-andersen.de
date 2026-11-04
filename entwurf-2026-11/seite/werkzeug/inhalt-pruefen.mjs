// Textlängen der Bildschirme der Eröffnung prüfen (Posteingang, Website), Breitbild und hochkant. Rechnet jeden Zustand durch (alle drei Nachrichten mit Antwort, Website oben und ganz unten)
// und meldet jeden Befund aus inhalt/befund.js: zu lange Betreffs, Text plus Antwort höher als der Lesebereich, Kernsatz höher als die Seite, Menü oder Kartentitel zu breit.
// Texte stehen in inhalt/eroeffnung.js. Aufruf im Seitenordner:  node werkzeug/inhalt-pruefen.mjs [--port n]      Rückgabecode 0 = ohne Befund, 1 = Befund
// Braucht nur Schriften und Leinwand zum Messen (ein kurzer Chromium, danach beendet), nicht die 3D-Seite.
import { oeffnen } from "./seite-anbindung.mjs";
import { mitSperre } from "./sperre.mjs";
const argv = process.argv.slice(2), pi = argv.indexOf("--port"), PORT = pi < 0 ? 8957 : +argv[pi + 1];
const BASIS = "/entwurf-2026-11/seite/";
let befunde = [];
await mitSperre(async () => {
  const o = await oeffnen(PORT);
  try {
    const pg = await o.leer({ width: 800, height: 600 });
    await pg.route("**/__leer.html", r => r.fulfill({ contentType: "text/html", body: "<!doctype html><meta charset=utf-8><body></body>" }));
    await pg.goto(`http://127.0.0.1:${PORT}/__leer.html`);
    befunde = await pg.evaluate(async basis => {
      const m = await import(basis + "mockup.js"); await m.ladeMock(location.origin + basis);
      const bf = await import(basis + "inhalt/befund.js"), pe = await import(basis + "posteingang.js"), we = await import(basis + "webseite.js");
      await document.fonts.ready;
      for (const f of ["d", "n"]) { pe.posteingangPruefen(f); we.webseitePruefen(f); }
      return bf.BEFUNDE.slice();
    }, BASIS);
  } finally { await o.zu(); }
}, "inhalt-pruefen");
if (befunde.length) { for (const b of befunde) console.log("BEFUND  " + b); console.log(`${befunde.length} Befund(e)`); process.exit(1); }
console.log("ohne Befund (Posteingang und Website, quer und hochkant)");
