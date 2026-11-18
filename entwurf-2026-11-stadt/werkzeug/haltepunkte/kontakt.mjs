// Haltepunkte der Szene „kontakt“ (Szene 9, Endstation; Drehbuch konzept/drehbuecher/9-kontakt.md; Prinzip und Felder wie werkzeug/haltepunkte/eroeffnung.mjs, Anleitung SZENENBAU.md Abschnitt 4).
// Maße aus kontakt-mass.js (dieselben Zahlen wie das Modell kontakt.js). Bauen: `node werkzeug/haltepunkte-bauen.mjs kontakt` schreibt haltepunkte/kontakt.js (ERZEUGT).
//
// Halte: eingang (t 0, Stellung der Schiene: der Punkt kommt aus dem Fluss der Szene 8 ohne Sprung, Tafel steht, Karte zu), kontakt = 9.1 (Kontaktkarte frontal, Überschrift groß; Ereignis 1,5 s: die Karte
// klappt auf, der Punkt setzt sich als Schlusspunkt hinter „geht“), links = 9.2 (Ausschnitt auf die Kontaktwege; Ereignis 1 s: die drei Zeilen werden zu Links), kreis = 9.3 (der Punkt löst sich von der
// Karte und läuft über die Speiche zum Podest der Eröffnung; die Stellung kommt aus dem Halt „start“ der Eröffnung (E.szene, Kern: haltPose), der Punkt setzt sich hinter „Andersen.“).
// Bauzustand der Eröffnung (kern.js bRueck): sie bleibt auf der Fahrt zunächst fertig gebaut (der Punkt läuft am Tisch vorbei), baut sich dann bis BZ_VOR (kern.js) zurück (alles bis auf das Podest), im Ereignis
// auf b des Halts „start“ (Podest flach, nur die Wortmarke); der Faden der Eröffnung läuft dabei zum Namen zurück, der gedruckte Schlusspunkt erscheint am Ende wieder.
// Tempo laut Drehbuch: Fahrt zu 9.1 2 s, Ereignis 1,5 s; zu 9.2 1,2 s, Ereignis 1 s; zu 9.3 etwa 5 s mit dem Weg bis zum Podest, Ereignis 1,5 s.
// 9.3 liegt am Seitenende (t = Szenenlänge in stationen.js): Weiterscrollen auf 9.3 tut nichts (Drehbuch, offener Punkt 3, Vorschlag).
import { geo, ZB } from "../../kontakt-mass.js";
const D = geo("d"), N = geo("n");
// 9.3: Stellung und Motiv stehen in der Eröffnung (Koordinaten der Szene eroeffnung; Motiv wie Halt „start“ in haltepunkte/eroeffnung.mjs: Startbild, nur die Wortmarke, Drehbuch 9.3)
const NAME = { d: [[-3.73, 1.01, 7.85], [3.73, 2.32, 7.95]], n: [[-2.15, 1.6, 11.4], [2.18, 4.14, 12.55]] };
export default {
  szene: "kontakt",
  rand: { d: .06, n: .05 },
  len: { d: 360, n: 360 },
  d: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .24, ereignis: 0, E: { schiene: {} }, motiv: null },
      { name: "kontakt", t: 120, punkt: "geht", b: .5, ereignis: 1.5, E: { rahmen: { box: D.karte, anteil: .56, az: 0, el: 4, maxBreite: .82 } }, motiv: D.karte },
      { name: "links", t: 200, punkt: "geht", b: .6, ereignis: 1, E: { rahmen: { box: D.wege, anteil: .54, az: 0, el: 3, maxBreite: .9 } }, motiv: D.wege },
      { name: "kreis", t: 360, punkt: "ende", b: .6, ereignis: 1.5, rand: .05, E: { szene: "eroeffnung", halt: "start" }, motiv: NAME.d }
    ],
    fahrten: [
      { sek: 2, blick: .3, folgen: .1 },
      { sek: 1.2 },
      { sek: 5, blick: .55, folgen: .35, bogen: 18, kamera: [0, 1] }
    ]
  },
  n: {
    stops: [
      { name: "eingang", t: 0, punkt: "eingang", b: .24, ereignis: 0, E: { schiene: {} }, motiv: null },
      // hochkant: die Karte ganz im Bild, die Ränder der Tafel mit der Linie und den Steckern bleiben sichtbar (maxBreite .82); 9.2 dieselbe Karte, etwas tiefer, Blick auf die Kontaktwege
      { name: "kontakt", t: 120, punkt: "geht", b: .5, ereignis: 1.5, E: { rahmen: { box: N.karte, anteil: .62, az: 0, el: 4, maxBreite: .82 } }, motiv: N.karte },
      { name: "links", t: 200, punkt: "geht", b: .6, ereignis: 1, E: { rahmen: { box: N.karte, anteil: .62, az: 0, el: -2, maxBreite: .82, versatz: [0, .03] } }, motiv: N.karte },
      { name: "kreis", t: 360, punkt: "ende", b: .6, ereignis: 1.5, E: { szene: "eroeffnung", halt: "start" }, motiv: NAME.n }
    ],
    fahrten: [
      { sek: 2, blick: .3, folgen: .1 },
      { sek: 1.2 },
      { sek: 5, blick: .55, folgen: .35, bogen: 18, kamera: [0, 1] }
    ]
  }
};
