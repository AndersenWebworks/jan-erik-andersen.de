// Haltepunkte der Szene „neuewebsite“ (Szene 1, Neue Website; Drehbuch konzept/drehbuecher/1-neue-website.md, Abschnitte 2, 4, 5 und „Handy hochkant“; Anleitung SZENENBAU.md Abschnitt 4).
// Aufbau wie werkzeug/haltepunkte/eroeffnung.mjs. `node werkzeug/haltepunkte-bauen.mjs neuewebsite` rechnet daraus die Kamerastellungen (haltepunkte/neuewebsite.js, ERZEUGT).
//
// Halte: eingang (t 0, Stellung der Schiene: der Punkt kommt aus dem Fluss der Eröffnung, kein Schnitt), wand (Leistungssatz), onkologie (Monitor), soundhealing (Laptop), baeckerei (Handy und
// Link „Kontakt“), ausgang (Stellung der Schiene am Ausgang der Insel, dort übernimmt sie ohne Sprung zur Migration; kein Text). Die vier Halte des Drehbuchs sind wand bis baeckerei.
// Maße (Motivboxen) und Bauzustände kommen aus neuewebsite-schirme.js, derselben Datei, aus der die Szene baut: eine Änderung der Maße wirkt auf Szene und Kamera zugleich.
// Kamera je Halt frontal vor Gerät und Front (az 0), Rand .06 (Breitbild) bzw. .05 (hochkant). Hochkant steiler (el 18 statt 8), damit Gerät und Front übereinander das Hochformat füllen,
// und um versatz .08 nach oben gerückt: die rote Spur vor der Front bleibt über der Halteleiste und den Pfeilen unten rechts (SZENENBAU.md 9.5, Abstand mindestens 20 px zu y 752).
// Zeiten (Drehbuch, Tempo): Fahrten 2,5 / 2 / 2 / 2 s, Ereignisse 2,4 / 1,6 / 1,6 / 1,9 s; zum Ausgang 2 s ohne Ereignis.
import { masse, BAU, EREIGNIS } from "../../neuewebsite-schirme.js";

const r3 = v => +v.toFixed(3);
const box = (a, b) => [a.map(r3), b.map(r3)];
function fmt(f) {
  const M = masse(f), N = f === "n", F = M.F;
  // Halt wand: Breitbild die ganze Wand mit Front und dem Punkt davor; hochkant die Mitte der Wand mit dem Leistungssatz, darunter der Laptop (Umriss) und die Front (die Box endet an der Front:
  // reicht sie bis zum Punkt vor der Front, ziehen ihre vorderen Ecken die Kamera zurück und die Schrift fällt unter 15 px; der Punkt steht trotzdem im Bild, haltepunkte-pruefen.mjs)
  const wand = N ? box([-M.wx - .15, 0, M.ZW], [M.wx + .15, M.HW, M.ZF + .05]) : box([M.X0, 0, M.ZW], [-M.X0, M.HW, M.z1 + .1]);
  // Halt je Gerät: Gerät samt Front (Textblock), der Punkt auf der Spur davor; beim Handy bis zum Link „Kontakt“ am rechten Rand
  const geraet = i => {
    const g = M.geraete[i], b = Math.max(g.W, F.breite) / 2 + .05, x1 = i === 2 ? Math.max(g.cx + b, M.kontaktX1 + .05) : g.cx + b;
    const zHinten = g.zP - g.Hs * Math.sin(g.s.lean) - .05;
    return box([g.cx - b, 0, zHinten], [x1, g.top + .05, M.zL + .05]);
  };
  const G = [0, 1, 2].map(geraet);
  // Breitbild ebenfalls nach oben gerückt (versatz .12): der Punkt steht sonst unten in der Mitte auf der Halteleiste und den Pfeilen
  const E = (b, el, wand) => ({ rahmen: { box: b, anteil: N ? .78 : wand ? .84 : .74, az: 0, el, maxBreite: N ? .9 : .86, versatz: N ? [0, .1] : wand ? [0, .06] : [0, .12] } });
  const elG = N ? 18 : 8, elW = N ? 12 : 8;
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: 120, punkt: "wand", b: BAU.wand, ereignis: EREIGNIS.wand.sek, E: E(wand, elW, true), motiv: wand },
      { name: "onkologie", t: 230, punkt: "onkologie", b: BAU.onkologie, ereignis: EREIGNIS.geraet.sek, E: E(G[0], elG), motiv: G[0] },
      { name: "soundhealing", t: 340, punkt: "soundhealing", b: BAU.soundhealing, ereignis: EREIGNIS.geraet.sek, E: E(G[1], elG), motiv: G[1] },
      { name: "baeckerei", t: 450, punkt: "baeckerei", b: BAU.baeckerei, ereignis: EREIGNIS.baeckerei.sek, E: E(G[2], elG), motiv: G[2] },
      { name: "ausgang", t: 540, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 2.5, blick: .3, bogen: .6 },                 // Eintritt: vom Fluss auf die Mitte der Wand zu, die Kamera hebt sich und zieht zurück
      { sek: 2.0, blick: .35, folgen: .15, bogen: .3 },   // Kehre nach links und zurück in die Spur vor der Front, zum Monitor
      { sek: 2.0, blick: .2 },
      { sek: 2.0, blick: .2 },
      { sek: 2.0, blick: .3 }                             // hinter dem rechten Ende der Wand nach hinten zum Ausgang
    ]
  };
}
export default { szene: "neuewebsite", rand: { d: .06, n: .05 }, len: { d: 600, n: 600 }, d: fmt("d"), n: fmt("n") };
