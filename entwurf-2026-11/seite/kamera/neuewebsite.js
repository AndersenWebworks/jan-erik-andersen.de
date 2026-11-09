// Kamera-Stützstellen Szene „neuewebsite“ (Szene 1, Neue Website; Szenenzeit u: 0 = Szenenanfang, 1 = Szenenende). Gehört der Szene neuewebsite (SZENENBAU.md, Parallelbau).
// Die Szene hat Haltepunkte (werkzeug/haltepunkte/neuewebsite.mjs): zwischen dem ersten und dem letzten Haltepunkt führt die Kamera der Haltepunkte, diese Stützstellen gelten nur
// am Eingang (Stellung der Schiene am Halt „eingang“, Übernahme aus dem Fluss der Eröffnung), hinter dem letzten Haltepunkt (Halt „ausgang“, Übergabe an die Migration) und mit #magnet=aus.
// Werte wie die Verfolgung im Fluss (stationen.js, RIG.chase), RELATIV ZUM PUNKT in der Blickrichtung der Szene: c = [rechts, hoch, zurück], t = [rechts, hoch, voraus].
// Klein gehalten: die Datei wird mit der Eröffnung sofort geladen (folge.js, KAM_NEUEWEBSITE).
export default {
  d: [
    { u: 0, c: [0, .95, 4.8], t: [0, .3, 9] },
    { u: .04, c: [0, 1.1, 5.2], t: [0, .35, 9] },
    { u: .9, c: [0, 1.1, 5.2], t: [0, .35, 9] },
    { u: 1, c: [0, .9, 4.6], t: [0, .25, 9] }
  ],
  n: [
    { u: 0, c: [0, 1.1, 5.8], t: [0, .3, 11] },
    { u: .04, c: [0, 1.3, 6.4], t: [0, .35, 11] },
    { u: .9, c: [0, 1.3, 6.4], t: [0, .35, 11] },
    { u: 1, c: [0, 1.0, 5.6], t: [0, .25, 11] }
  ]
};
