// Haltepunkte der Szene „kontakt“ (Szene 9, Endstation; Drehbuch konzept/drehbuecher/9-kontakt.md; Prinzip und Felder wie werkzeug/haltepunkte/eroeffnung.mjs, Anleitung SZENENBAU.md Abschnitt 4).
// Maße aus kontakt-mass.js (dieselben Zahlen wie das Modell kontakt.js). Bauen: `node werkzeug/haltepunkte-bauen.mjs kontakt` schreibt haltepunkte/kontakt.js (ERZEUGT).
//
// Halte: eingang (t 0, Stellung der Schiene: der Punkt kommt aus dem Fluss der Szene 8 ohne Sprung, Tafel steht, Karte zu), kontakt = 9.1 (Kontaktkarte frontal, Überschrift groß; Ereignis 1,5 s: die Karte
// klappt auf, der Punkt setzt sich als Schlusspunkt hinter „geht“), links = 9.2 (Ausschnitt auf die Kontaktwege; Ereignis 1 s: die drei Zeilen werden zu Links), kreis = 9.3 (der Punkt löst sich von der
// Karte und läuft zum Ausgang der Insel in Richtung Eröffnung; VORLÄUFIG am Rand dieser Insel, bis der Kern die Rückfahrt zum Podest der Eröffnung trägt, siehe Kopf von kontakt.js).
// Tempo laut Drehbuch: Fahrt zu 9.1 2 s, Ereignis 1,5 s; zu 9.2 1,2 s, Ereignis 1 s; zu 9.3 etwa 5 s mit dem Weg bis zum Podest (vorläufig 3,5 s bis zum Rand der Insel), Ereignis 1,5 s.
// 9.3 liegt am Seitenende (t = Szenenlänge in stationen.js): Weiterscrollen auf 9.3 tut nichts (Drehbuch, offener Punkt 3, Vorschlag).
import { geo, ZB } from "../../kontakt-mass.js";
const D = geo("d"), N = geo("n");
// 9.3 (vorläufig): Tafel und der Weg am Boden bis zum Ausgang der Insel (hinten rechts); z des Ausgangs aus der Lage der Insel (stationen.js: R 9,5, door; Mitte der Insel gemessen, siehe Meldung)
const AUS = { d: [4.4, -10.15], n: [2.8, -12.2] };
const KREIS = { d: [[D.bx0, 0, AUS.d[1]], [D.xa + .2, D.by1, ZB + .4]], n: [[N.bx0, 0, AUS.n[1]], [N.xa + .2, N.by1, ZB + .4]] };
export default {
  szene: "kontakt",
  rand: { d: .06, n: .05 },
  len: { d: 360, n: 360 },
  d: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .24, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "kontakt", t: 120, punkt: "geht", b: .5, ereignis: 1.5, E: { rahmen: { box: D.karte, anteil: .56, az: 0, el: 4, maxBreite: .82 } }, motiv: D.karte },
      { name: "links", t: 200, punkt: "geht", b: .6, ereignis: 1, E: { rahmen: { box: D.wege, anteil: .54, az: 0, el: 3, maxBreite: .9 } }, motiv: D.wege },
      { name: "kreis", t: 360, punkt: "ende", b: .6, ereignis: 1.5, E: { rahmen: { box: KREIS.d, anteil: .62, az: 38, el: 24, maxBreite: .86 } }, motiv: KREIS.d }
    ],
    fahrten: [
      { sek: 2, blick: .3, folgen: .1 },
      { sek: 1.2 },
      { sek: 3.5, blick: .45, folgen: .25, bogen: .5 }
    ]
  },
  n: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .24, ereignis: 0, E: { schiene: {} }, motiv: null },
      // hochkant: die Karte ganz im Bild, die Ränder der Tafel mit der Linie und den Steckern bleiben sichtbar (maxBreite .82); 9.2 dieselbe Karte, etwas tiefer, Blick auf die Kontaktwege
      { name: "kontakt", t: 120, punkt: "geht", b: .5, ereignis: 1.5, E: { rahmen: { box: N.karte, anteil: .62, az: 0, el: 4, maxBreite: .82 } }, motiv: N.karte },
      { name: "links", t: 200, punkt: "geht", b: .6, ereignis: 1, E: { rahmen: { box: N.karte, anteil: .62, az: 0, el: -2, maxBreite: .82, versatz: [0, .03] } }, motiv: N.karte },
      { name: "kreis", t: 360, punkt: "ende", b: .6, ereignis: 1.5, E: { rahmen: { box: KREIS.n, anteil: .6, az: 30, el: 26, maxBreite: .9 } }, motiv: KREIS.n }
    ],
    fahrten: [
      { sek: 2, blick: .3, folgen: .1 },
      { sek: 1.2 },
      { sek: 3.5, blick: .45, folgen: .25, bogen: .6 }
    ]
  }
};
