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
      // Überlauf: kein Element darf über die Bildschirmfläche W × H hinausgehen (Rechtecke, Kreise, Textzeilen mit gemessener Breite); in Ausschnitten (g, Scrollen) gilt nur die Breite
      const bs = await import(basis + "bildschirm.js"), C = await import(basis + "inhalt/eroeffnung.js");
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
      for (const f of ["d", "n"]) {
        const P = pe.POST[f], wo = `Überlauf Posteingang ${f === "d" ? "quer" : "hochkant"}`;
        for (const sel of [-1, 0, 1, 2]) for (const sc of [0, 1]) for (const hover of [-1, 0, 1, 2]) {
          pruefe(pe.posteingangLayout({ sel, auf: 1, ant: 1, scroll: sc, leiste: sel >= 0 ? 1 : 0, gelesen: [false, true, false], hover, cur: { x: 0, y: 0, o: 0, klick: 0 } }, f), P.W, P.H, `${wo}, Nachricht ${sel + 1}, scroll ${sc}`);
        }
        const Wb = we.WEB[f], zi = we.webseiteZiele(f);
        for (const scroll of [0, zi.scrollMax / 2, zi.scrollMax]) for (const hover of [null, "knopf", "karte:0", "karte:1", "karte:2", "menu:" + zi.menuName]) {
          pruefe(we.webseiteLayout({ scroll, hover, cur: { x: 0, y: 0, o: 0, klick: 0 } }, f), Wb.W, Wb.H, `Überlauf Website ${f === "d" ? "quer" : "hochkant"}, scroll ${Math.round(scroll)}`);
        }
      }
      return bf.BEFUNDE.slice();
    }, BASIS);
  } finally { await o.zu(); }
}, "inhalt-pruefen");
if (befunde.length) { for (const b of befunde) console.log("BEFUND  " + b); console.log(`${befunde.length} Befund(e)`); process.exit(1); }
console.log("ohne Befund (Posteingang und Website, quer und hochkant)");
