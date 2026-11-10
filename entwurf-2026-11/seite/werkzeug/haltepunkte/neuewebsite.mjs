// Haltepunkte der Szene „neuewebsite“ (Szene 1, Neue Website; Drehbuch konzept/drehbuecher/1-neue-website.md; Anleitung SZENENBAU.md Abschnitte 4 und 10).
// Aufbau wie werkzeug/haltepunkte/eroeffnung.mjs. `node werkzeug/haltepunkte-bauen.mjs neuewebsite` rechnet daraus die Kamerastellungen (haltepunkte/neuewebsite.js, ERZEUGT).
//
// Halte: eingang (t 0, Stellung der Schiene, Durchflug), wand (Leistungssatz), onkologie (Monitor), soundhealing (Laptop), baeckerei (Handy), ausgang (Stellung der Schiene am Ausgang
// der Insel, Durchflug zur Migration; kein Text).
// Halt „wand“: Wand, Ablage, Front und die drei Geräte mit Bildschirmfoto bauen sich in der Fahrt vom Eingang auf (aufbau bis WAND_AUFBAU, neuewebsite-schirme.js), also im Überflug aus der
// Eröffnung; am Halt erscheint im Ereignis nur noch der Leistungssatz. So steht die Kamera nach der Ankunft nie vor einer leeren Fläche (SZENENBAU.md 10.1).
// Maße (Motivboxen) und Bauzustände kommen aus neuewebsite-schirme.js, derselben Datei, aus der die Szene baut: eine Änderung der Maße wirkt auf Szene und Kamera zugleich.
// Kamera je Halt frontal vor Gerät und Front (az 0). Hochkant steiler (el 18 statt 8), damit Gerät und Front übereinander das Hochformat füllen, und nach oben gerückt (versatz): die rote Spur
// vor der Front bleibt über dem Fortschrittsbalken und den Pfeilen unten rechts (SZENENBAU.md 9.5 und 10.1).
// Zeiten: Fahrten 3,2 / 3,0 / 2,4 / 2,4 s (die Geräte stehen weit auseinander, die Kehre liegt weit vor der Wand), Ereignisse 1,2 / 1,0 s; zum Ausgang 2 s ohne Ereignis.
import { masse, BAU, EREIGNIS, WAND_AUFBAU } from "../../neuewebsite-schirme.js";

const r3 = v => +v.toFixed(3);
const box = (a, b) => [a.map(r3), b.map(r3)];
function fmt(f) {
  const M = masse(f), N = f === "n", F = M.F;
  // Halt wand: Breitbild die ganze Wand mit Front; hochkant die Mitte der Wand mit dem Leistungssatz, darunter der Laptop und die Front. Die Box endet in beiden Formaten an der Front:
  // reicht sie bis zum Punkt davor, ziehen ihre vorderen Ecken die Kamera zurück und die Schrift wird kleiner; der Punkt (gut vier Einheiten vor der Front) steht trotzdem im Bild (haltepunkte-pruefen.mjs)
  const wand = N ? box([-M.wx - .15, 0, M.ZW], [M.wx + .15, M.HW, M.ZF + .05]) : box([M.X0, 0, M.ZW], [-M.X0, M.HW, M.ZF + .05]);
  // Halt je Gerät: Gerät samt Front (Textblock), der Punkt auf der Spur davor
  const geraet = i => {
    const g = M.geraete[i], b = Math.max(g.W, F.breite) / 2 + .05;
    const zHinten = g.zP - g.Hs * Math.sin(g.s.lean) - .05;
    return box([g.cx - b, 0, zHinten], [g.cx + b, g.top + .05, M.zL + .05]);
  };
  const G = [0, 1, 2].map(geraet);
  const E = (b, el, wand) => ({ rahmen: { box: b, anteil: N ? .78 : wand ? .84 : .8, az: 0, el, maxBreite: N ? .9 : .86, versatz: N ? [0, .1] : wand ? [0, .06] : [0, .07] } });
  const elG = N ? 18 : 8, elW = N ? 12 : 8;
  const sekG = EREIGNIS.geraet.sek;
  return {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: BAU.eingang, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "wand", t: 130, punkt: "wand", b: BAU.wand, ereignis: EREIGNIS.wand.sek, E: E(wand, elW, true), motiv: wand },
      { name: "onkologie", t: 250, punkt: "onkologie", b: BAU.onkologie, ereignis: sekG, E: E(G[0], elG), motiv: G[0] },
      { name: "soundhealing", t: 370, punkt: "soundhealing", b: BAU.soundhealing, ereignis: sekG, E: E(G[1], elG), motiv: G[1] },
      { name: "baeckerei", t: 490, punkt: "baeckerei", b: BAU.baeckerei, ereignis: sekG, E: E(G[2], elG), motiv: G[2] },
      { name: "ausgang", t: 580, punkt: "ende", b: BAU.ausgang, ereignis: 0, E: { schiene: {} }, motiv: null }
    ],
    fahrten: [
      { sek: 3.2, blick: .3, bogen: .6, aufbau: [.04, .9, WAND_AUFBAU] },   // Eintritt: vom Fluss auf die Mitte der Wand zu; Wand und Geräte bauen sich dabei auf
      { sek: 3.0, blick: .35, folgen: .15, bogen: .3 },   // Kehre nach links (weit vor der Wand) und zurück in die Spur vor der Front, zum Monitor
      { sek: 2.4, blick: .2 },
      { sek: 2.4, blick: .2 },
      { sek: 2.0, blick: .3 }                             // hinter dem rechten Ende der Wand nach hinten zum Ausgang
    ]
  };
}
export default { szene: "neuewebsite", rand: { d: .06, n: .05 }, len: { d: 640, n: 640 }, d: fmt("d"), n: fmt("n") };
