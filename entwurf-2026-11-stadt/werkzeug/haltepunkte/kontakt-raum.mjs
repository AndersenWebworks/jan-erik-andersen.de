// Haltepunkte der Raumfassung der Szene „kontakt“ (Szene 9; zweite Runde, 12.11.2026: die alte Szene kontakt.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene kontakt-raum.js, Maße kontakt-raum-masse.js, altes Rezept kontakt.mjs. Die Datei haltepunkte/kontakt-raum.js wird ERZEUGT (im Seitenordner):
//   node --import 'data:text/javascript,globalThis.window={RAUM_SZENEN:["kontakt"]}' werkzeug/haltepunkte-bauen.mjs kontakt --rezept werkzeug/haltepunkte/kontakt-raum.mjs --aus haltepunkte/kontakt-raum.js --ohne-register
//   (folge.js wählt die Datei über den Schalter raum-schalter.js. Das --import schaltet die Raumfassung in Node ein, damit stationen.js die Szenenlänge aus INSEL.len dieser Fassung nimmt
//   (Breitbild 510 vh); ohne das meldet das Werkzeug die alte Länge 360 als Abweichung, schreibt die Datei aber trotzdem.)
// Halte und Bauzustände wie die alte Szene (kontakt.mjs): eingang (Durchflug, Stellung der Schiene: der Punkt kommt aus dem Fluss der Szene 8 ohne Sprung; Tafel steht, Karte zu), kontakt (Ereignis
// 1,5 s: die Karte klappt auf, der Satz erscheint; der Punkt steht als Schlusspunkt hinter „geht“ auf dem linken Rand der Tafel, Marke „geht“), links (Ereignis 1,5 s statt 1 s: die drei Werte werden
// Zeile für Zeile zu Links, der Ort erscheint; der Punkt steht auf dem rechten Rand der Tafel, Marke „links“ – die alte Szene blieb an „geht“ stehen), kreis (Schluss der Seite, SZENENBAU 10.1
// „Schluss und Schleife“: Stellung des Halts „start“ der Eröffnung (E.szene, kern.js haltPose), der Punkt läuft über die Rückfahrt (kontakt-raum.js heimWeg) zum Namen; Ereignis 1,5 s: die Linie
// läuft in den Punkt zurück, die Eröffnung steht wie im Startbild (kern.js bRueck, BZ_VOR); danach die Schleife).
// Kamera: frontal unter el 4° wie die alte Szene; jeder Inhaltshalt gibt die fertige Stellung der Masse-Datei weiter (Blickpunkt, Abstand L), weil die freie Schrift für genau diese Stellung gerechnet
// ist. rahmen() bekommt dazu nur eine waagerechte Strecke durch den Blickpunkt, deren Bildbreite den Abstand festlegt (strecke).
//   kontakt  neu: Schriftblock links, Tafel rechts im Bild (bisher die Karte allein, formatfüllend)
//   links    neu: Tafel links, Kontaktwege rechts im Bild, dieselbe Kamera nach rechts gerückt (bisher Ausschnitt auf die Kontaktwege in der Karte)
// Fahrten: eingang → kontakt 2,6 s (alt 2 s; der Punkt läuft am Boden weiter nach rechts zur Tafel), kontakt → links 2,0 s (alt 1,2 s; der Punkt läuft durch die Karte und über den Rand der Tafel
// zur Marke „links“), blick/folgen wie kontakt.mjs. Kein aufbau: die Schrift hängt an der Uhr der Halte (K.szT, ZEIT in der Masse-Datei), das Modell am Bauzustand wie bisher.
// Zum Schluss die Rückfahrt (HEIM_SEK unten: 9,6 s Breitbild, 2,4 s hochkant; blick/folgen/bogen wie die alte Fassung). t von eingang, kontakt, links wie die alte Fassung; kreis liegt am Ende
// der Szene, t = LEN (kontakt-raum-masse.js: Breitbild 510 vh, hochkant 360 vh).
import { masse, inselLage, INSEL, BAU, EREIGNIS_SEK, FAHRT_SEK, FOV, T, LEN } from "../../kontakt-raum-masse.js";
import { ASPEKT as RASPEKT, rahmen } from "../rahmen.mjs";

// Schluss: Stellung und Motiv stehen in der Eröffnung (Koordinaten der Szene eroeffnung; Motiv wie Halt „start“ in haltepunkte/eroeffnung.mjs: Startbild, nur die Wortmarke; aus kontakt.mjs übernommen)
const NAME = { d: [[-3.73, 1.01, 7.85], [3.73, 2.32, 7.95]], n: [[-2.15, 1.6, 11.4], [2.18, 4.14, 12.55]] };
// Dauer der Rückfahrt links → kreis (12.11.2026; vorher 5 s aus der alten Fassung für rund 30 Einheiten Tron-Weg). Seit dem Rückflug (kontakt-raum.js heimWeg) ist der Weg: links → ausgang (Tron,
// 20,0 / hochkant 32,5) plus Rückweg zur Eröffnung: Breitbild mit Blatt der Flug des Papierfliegers (218,0; flache Schleife ohne Blatt S-Bogen 30,6), hochkant S-Bogen am Boden (25,6); zusammen 238
// (Blatt), 51 (flach) und 58 (hochkant) Einheiten, nachgerechnet mit heimWeg in Node (Lage der Inseln wie kern.js layoutOf aus SCHLEIFE, Matrizen wie setXf; Flug 210,7 wie im Commit 5aad989).
// Tempo wie die Überflüge zwischen den Szenen (SZENENBAU 10.1, kern.js ueberflug): auf der Schiene TR_SCHIENE 90 vh/s · DOT_V 0,17 Einheiten/vh = 15,3 Einheiten/s, mit TR_K 0,62 gestaucht
// 24,7 Einheiten/s; so schnell fliegt der Punkt überall sonst von Insel zu Insel. Breitbild: 238 / 24,7 = 9,6 s (der Deckel TR_MAX 4,2 s gilt den Überflügen, hier hieße er 57 Einheiten/s, mehr als
// das Doppelte jedes Flugs der Seite; die flache Schleife läuft mit derselben Zahl 51 Einheiten in 9,6 s, also im Tempo der Fahrten in der Szene, rund 5 Einheiten/s wie kontakt → links).
// Hochkant: 58 / 24,7 = 2,35 s, auf den Boden der Überflüge TR_MIN 2,4 s gehoben. Das Ereignis des Halts kreis (EREIGNIS_SEK.kreis 1,5 s, Ausklang mindestens rund 1 s) bleibt.
const HEIM_SEK = { d: 9.6, n: 2.4 };
// Kamera der Rückfahrt (Breitbild, Korrekturrunde 12.11.2026): vorher lief die Kamera gerade von der Stellung links zur Startstellung der Eröffnung, der Papierflieger war in keinem Bild (Bild x 928 bis 2691,
// y −210 bis 64), und bei Fahrt 0,9 lag die Kamera 0,89 unter dem Papier des Kontakt-Felds (y 8,51 gegen 9,40), davor mitten in der Tafel. Jetzt gleitet sie durch eine Zwischenstellung (via) hoch über dem
// Blatt: vom Halt links steigt sie über die Tafel und die Feldkante des Kontakt-Felds (Papier 9,6, die Kante liegt bei x −22 bis −25) hinaus auf rund 46 Einheiten Höhe (Blick von oben auf die Schale des
// Blatts), der Blick (blick 1) folgt dem Flieger die ganze Runde, danach sinkt sie hinter der Feldkante (ab x −23) zur Startstellung der Eröffnung. Gerechnet (tmp/korrektur-kontakt/sim.mjs, Nachbau von
// haltDesired in kern.js, mit Läufen im Browser verglichen; opt.mjs suchte die Zwischenstellung): der Flieger bleibt im Bild (x 290 bis 1230, y 240 bis 570 von 1440 × 900), die Kamera nie unter dem
// Papier (mindestens 3 darüber bis zur Kante) und nie in der Tafel, und die Sichtlinie zum Flieger liegt nirgends im Papier (der Flieger verschwindet nicht hinter der Feldkante; eine erste Fassung mit
// niedrigerer Kamera hatte ihn bei Fahrt 0,88 dahinter verloren). Der Flieger wächst mit dem Abstand (kontakt-raum.js FERN), damit er aus 90 Einheiten noch zu sehen ist. Die Zwischenstellung steht hier
// in Weltkoordinaten und wird in Szenenkoordinaten umgerechnet mit der Lage der Szene kontakt in der Schleife (WELT_KONTAKT: Ursprung der Szene, gemessen mit I.M4 im Browser: Szenen-x = Welt-z − oz,
// Szenen-y = Welt-y − oy, Szenen-z = −(Welt-x − ox)). Ändert sich die Karte (INSEL, SCHLEIFE, BLATT) oder die Lage des Inhalts der Szene, ist die Zwischenstellung neu zu messen.
const WELT_KONTAKT = { ox: -48.3014, oy: 9.6, oz: -17.49968 };
const szene = w => [w[2] - WELT_KONTAKT.oz, w[1] - WELT_KONTAKT.oy, -(w[0] - WELT_KONTAKT.ox)].map(v => +v.toFixed(3));
const VIA_WELT = { c: [-28.68, 36.12, -6.34], t: [-20.04, 2.29, 3.01], x: 0.6305, u: 0.716, v: 0.25 };
// Zwischenstellung für das Werkzeug (das rechnet eine via aus einem Rahmen): ein kleiner Würfel um den Blickpunkt, Richtung (az, el) und Abstand so gelegt, dass rahmen() genau Ort c und Ziel t liefert
function viaStellung(f, q) {
  const c = szene(q.c), t = szene(q.t), d = c.map((v, i) => v - t[i]), L = Math.hypot(...d), R = Math.PI / 180, h = .05;
  const el = Math.asin(d[1] / L) / R, az = Math.atan2(d[0], d[2]) / R, tv = Math.tan(FOV[f] / 2 * R), th = tv * RASPEKT[f], box = [t.map(v => +(v - h).toFixed(4)), t.map(v => +(v + h).toFixed(4))];
  let mb = h / (L * th);
  for (let i = 0; i < 12; i++) { const k = rahmen({ box: { min: box[0], max: box[1] }, anteil: .5, az, el, fov: FOV[f], aspekt: RASPEKT[f], maxBreite: mb, versatz: [0, 0] }); mb *= k.dist / L; }
  return { rahmen: { box, anteil: .5, az: +az.toFixed(6), el: +el.toFixed(6), maxBreite: +mb.toFixed(9), versatz: [0, 0] }, x: q.x, u: q.u, v: q.v };
}
const HEIM_FAHRT = {
  d: { blick: 1, folgen: 0, kamera: [0, 1], via: viaStellung("d", VIA_WELT) },
  n: { blick: .55, folgen: .35, bogen: 18, kamera: [0, 1] }                                       // hochkant (ohne Blatt, S-Bogen am Boden) unverändert
};
const r3 = v => +v.toFixed(3);
const box = b => [b[0].map(r3), b[1].map(r3)];
// Anordnung beim Lauf des Werkzeugs in die Konsole (Szenenkoordinaten; Bild = Bildpunkte des Bezugsfensters [x0, y0, x1, y1] am eigenen Halt)
function anordnung(f, M) {
  const a = v => +v.toFixed(2), r = v => Math.round(v), I = inselLage(f, M);
  for (const nm of ["kontakt", "links"]) {
    const H = M.halte[nm], k = H.kam;
    console.log(f, (nm + ":").padEnd(9), "Kamera", k.pos.map(a).join(", "), "→", k.ziel.map(a).join(", "), "| el", k.el, "| L", a(k.L), "| halbe Bildbreite", a(k.hx), "| x", a(H.x0), "…", a(H.x1), "| Punkt x", a(H.dotX));
    for (const t of M.teile.filter(t => t.halt === nm)) console.log(f, ("  " + t.id).padEnd(9), "wt", t.wt, "e", String(a(t.e)).padStart(5), "=", String(a(t.px)).padStart(5), "px | B", t.B.map(a).join(", ").padEnd(20), "| Bild", t.bild.map(r).join(" "));
  }
  console.log(f, "Inhalt x", a(M.inhalt.x0), "…", a(M.inhalt.x1), "z", a(M.inhalt.z0), "…", a(M.inhalt.z1), "| fernste Ecke", a(I.far), "von R", I.R, "| Eingang", I.inn.map(a).join(", "), "| Ausgang", I.out.map(a).join(", "), "| Insel", JSON.stringify(INSEL[f]));
}
function fmt(f) {
  const M = masse(f), B = M.boxen, tv = Math.tan(FOV[f] / 2 * Math.PI / 180);
  anordnung(f, M);
  // Fertige Stellung weitergeben: waagerechte Strecke der halben Breite hx durch den Blickpunkt; sie füllt im Abstand L den Anteil hx / (L · tan(FOV/2) · Seitenverhältnis) der Bildbreite
  const strecke = (k, hx, el) => ({ rahmen: { box: [[k.ziel[0] - hx, k.ziel[1], k.ziel[2]], [k.ziel[0] + hx, k.ziel[1], k.ziel[2]]].map(p => p.map(r3)), anteil: .5, az: 0, el, maxBreite: +(hx / (k.L * tv * RASPEKT[f])).toFixed(6), versatz: [0, 0] } });
  const Eh = nm => { const k = M.halte[nm].kam; return strecke(k, k.hx * .5, k.el); };   // die halbe Bildbreite am Blickpunkt
  const S = FAHRT_SEK[f];
  return {
    stops: [
      { name: "eingang", t: T.eingang, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "kontakt", t: T.kontakt, punkt: "geht", b: BAU.kontakt, ereignis: EREIGNIS_SEK.kontakt, E: Eh("kontakt"), motiv: box(B.kontakt) },
      { name: "links", t: T.links, punkt: "links", b: BAU.links, ereignis: EREIGNIS_SEK.links, E: Eh("links"), motiv: box(B.links) },
      { name: "kreis", t: LEN[f], punkt: "ende", b: BAU.kreis, ereignis: EREIGNIS_SEK.kreis, ...(f === "d" ? { rand: .05 } : {}), E: { szene: "eroeffnung", halt: "start" }, motiv: NAME[f] }
    ],
    fahrten: [
      { sek: S[0], blick: .3, folgen: .1 },                                                         // vom Eingang am Boden zur Tafel und den linken Pfosten hinauf; Anrede und Kopf erscheinen
      { sek: S[1] },                                                                                // durch die Karte und über den Rand der Tafel zum rechten Rand; die Kontaktwege erscheinen
      { sek: HEIM_SEK[f], ...HEIM_FAHRT[f] }                                                          // Rückfahrt zum Namen (Dauer: HEIM_SEK, Kamera: HEIM_FAHRT oben), endet im Startbild
    ]
  };
}
export default { szene: "kontakt", rand: { d: .06, n: .05 }, len: LEN, d: fmt("d"), n: fmt("n") };
