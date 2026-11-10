// Haltepunkte der Szene „schnittstellen“ (Szene 4, Drehbuch konzept/drehbuecher/4-schnittstellen.md; Muster werkzeug/haltepunkte/eroeffnung.mjs, Felder dort erklärt).
// `node werkzeug/haltepunkte-bauen.mjs schnittstellen` rechnet daraus mit rahmen.mjs die Kamerastellungen und schreibt haltepunkte/schnittstellen.js (ERZEUGT).
//
// Sechs Haltepunkte: eingang (t 0, Stellung der Schiene: der Punkt kommt ohne Sprung vom Ausgang der Vorgängerszene), vier Halte des Drehbuchs, ausgang (Stellung der Schiene, dort übernimmt sie).
//   geraete  Website-Bildschirm, Gerätebrett mit CRM, Warenwirtschaft, Bewerbermanagement, Falzseite 1 (Leistungssatz). Punkt steckt im Fuß des Website-Bildschirms.
//   erp      Warenwirtschaft mit runder Buchse und Zwischenstück, Falzseite 2. Punkt wartet vor der Buchse.
//   wbg      Portal „Sales Center“ und Drehteller, Falzseite 3 (WBG Pooling). Punkt steckt im Fuß des Portal-Bildschirms. Anker #s=wbg (folge.js).
//   login    Login-Tafel mit Schloss, Kabel zu CRM (Salesforce) und Bewerbermanagement (Concludis), Falzseite 4 mit dem Link „Mail schreiben“. Punkt steht vor der Tafel.
// Bauzustand b je Halt aus schnittstellen.js (B): eingang .15 (alles Feste steht), geraete .30, erp .50, wbg .70, login .90. Das Ereignis eines Halts läuft b vom vorigen auf den eigenen Wert.
// Zeiten nach dem Drehbuch (Abschnitt 5): Fahrten 2,5 / 2,0 / 2,5 / 2,0 s, Austritt 3,4 s statt 2,5 (der Weg zum Ausgang der Insel ist rund 25 Einheiten lang: mit 2,5 s lief der Punkt bis 20 Einheiten/s, Ruck 122), Ereignisse 2,0 / 2,5 / 2,0 / 2,0 s (Halt 4: 1,5 s Schloss und Kabel, danach 0,5 s der Link).
// Hochkant (Drehbuch „Handy hochkant“): je Halt ein Motiv, die Falzseite frontal davor; die Kamera dreht sich (az) so, dass Seite und Motiv hintereinander stehen.
// Motivboxen (Szenenkoordinaten, vorn = +z): Falzseiten stehen bei z 5,9 bis 7,1 (Leporello ab x 2,0, je Seite 4,23 breit), Höhe LH (schnittstellen-schirme.js: Breitbild 2,72, hochkant 3,3).
const SEITE = k => [2.0 + 4.23 * k, 4.23 * (k + 1) + 2.0];
const LH = { d: 2.72, n: 3.3 };
const box = (x0, x1, y1, z0, f) => [[x0, 0, z0], [x1, Math.max(y1, LH[f] + .02), 7.12]];
const M = {
  d: {
    geraete: box(-5.85, 6.45, 3.45, -1.6, "d"),
    erp: box(2.2, SEITE(1)[1], 2.1, -1.6, "d"),
    wbg: box(SEITE(1)[0], 16.2, 3.45, -2.5, "d"),
    login: box(SEITE(3)[0], 18.95, 3.45, -2.7, "d")
  },
  n: {
    geraete: box(SEITE(0)[0], SEITE(0)[1], 3.3, 5.9, "n"),
    erp: box(SEITE(1)[0] + 1.17, SEITE(1)[1], 3.3, 5.9, "n"),
    wbg: box(SEITE(2)[0], 15.4, 4.55, -2.5, "n"),
    login: box(SEITE(3)[0], 18.95, 3.05, -2.2, "n")
  }
};
const halt = (name, t, punkt, b, ereignis, mo, rahmen) => ({ name, t, punkt, b, ereignis, E: { rahmen: { box: mo, ...rahmen } }, motiv: mo });
export default {
  szene: "schnittstellen",
  rand: { d: .06, n: .05 },
  len: { d: 530, n: 530 },
  d: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .15, ereignis: 0, E: { schiene: {} }, motiv: null },
      halt("geraete", 100, "m1_in", .30, 2.0, M.d.geraete, { anteil: .8, az: 0, el: 19, maxBreite: .88 }),
      halt("erp", 190, "erp", .50, 2.5, M.d.erp, { anteil: .8, az: 0, el: 30, maxBreite: .86 }),
      halt("wbg", 285, "m2_in", .70, 2.0, M.d.wbg, { anteil: .84, az: 0, el: 24, maxBreite: .86 }),
      halt("login", 375, "login", .90, 2.0, M.d.login, { anteil: .7, az: 15, el: 21, maxBreite: .94, versatz: [.0, .1] }),
      { name: "ausgang", t: 465, punkt: "ende", b: .90, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, blick: .4 },
      { sek: 2.0, blick: .3 },
      { sek: 2.5, blick: .3 },
      { sek: 2.0, blick: .2 },
      { sek: 3.4, blick: .3 }
    ]
  },
  n: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .15, ereignis: 0, E: { schiene: {} }, motiv: null },
      halt("geraete", 100, "m1_in", .30, 2.0, M.n.geraete, { anteil: .9, az: 20, el: 45, maxBreite: .9, versatz: [0, -.25] }),
      halt("erp", 190, "erp", .50, 2.5, M.n.erp, { anteil: .7, az: 20, el: 60, maxBreite: .76, versatz: [-.1, -.1] }),
      halt("wbg", 285, "m2_in", .70, 2.0, M.n.wbg, { anteil: .84, az: 6, el: 26, maxBreite: .9 }),
      halt("login", 375, "login", .90, 2.0, M.n.login, { anteil: .8, az: -8, el: 26, maxBreite: .9 }),
      { name: "ausgang", t: 465, punkt: "ende", b: .90, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, blick: .4 },
      { sek: 2.0, blick: .3 },
      { sek: 2.5, blick: .3 },
      { sek: 2.0, blick: .2 },
      { sek: 3.4, blick: .3 }
    ]
  }
};
