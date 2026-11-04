// Bildschirme der Eröffnung (Drehbuch 03.11.2026, Erik): Tablett mit Posteingang (drei Nachrichten mit Absender, Betreff, Text und Antwort) und Monitor mit der
// fertigen Website (Texte: inhalt/eroeffnung.js). Der rote Punkt steckt am Gehäuserand ein und ist im Display ein roter Mauszeiger. Alles folgt aus dem Szenenweg t und den Haltepunkten (K.szT, K.hz) sowie der
// Lage des Punktes auf dem Weg (K.dotS): rückwärts scrollen spult rückwärts, nichts hängt an einer eigenen Uhr.
// Inhalt und Darstellung (Textur und scharfes HTML darüber): bildschirm.js, posteingang.js, webseite.js. Hier stehen nur Ablauf und Lage.
import { bildschirm } from "./bildschirm.js";
import { posteingangLayout, posteingangZiele, POST } from "./posteingang.js";
import { webseiteLayout, webseiteZiele, WEB } from "./webseite.js";

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
// Abschnitt e eines Ereignisses auf [a, b] abgebildet (0 … 1, weich)
const teil = (e, a, b) => ss((e - a) / (b - a));

// o: { tab: { nd, x0, x1, z0, z1, y } (Anzeigefläche des Tabletts, Szenenkoordinaten), mon: { nd, u, v, w, h } (Anzeige des Monitors auf dem Bildschirmblatt),
//      plug: { tablett: { seite, anteil_in, anteil_aus }, monitor: { anteil } }, marken (Bogenlängen des Weges) }
export function schirme(K, o) {
  const fmt = K.narrow ? "n" : "d";
  // Haltepunkt nach Name: { an, ru } (t), Ereignis e (0 … 1) oder null; Fahrt dorthin x (0 … 1) oder null
  const hp = name => K.hz && K.hz.stops.find(q => q.name === name);
  const lage = () => {
    const t = K.szT, S = K.hz ? K.hz.stops : [];
    const ev = name => { const q = hp(name); if (!q) return null; return t < q.an ? (t < (S[S.indexOf(q) - 1] || q).ru ? -1 : null) : t > q.ru ? 2 : (t - q.an) / Math.max(1e-6, q.ru - q.an); };
    const fahrt = name => { const j = S.findIndex(q => q.name === name); if (j < 1) return null; const a = S[j - 1].ru, b = S[j].an; return t <= a ? -1 : t >= b ? 2 : (t - a) / Math.max(1e-6, b - a); };
    return { t, ev, fahrt };
  };
  // Fortschritt des Punktes durch einen Bereich ohne Linie (im Gerät): 0 am Stecker hinein, 1 am Stecker hinaus
  const imGeraet = (a, b) => cl(((K.dotS || 0) - o.marken[a]) / Math.max(1e-6, o.marken[b] - o.marken[a]), -1, 2);

  // ---------- Tablett: Posteingang ----------
  const PZ = posteingangZiele(fmt), PS = POST[fmt];
  const tabZ = () => {
    const L = lage(), z = { sel: -1, auf: 0, ant: 0, scroll: 0, leiste: 0, gelesen: [false, false, false], hover: -1, cur: { x: 0, y: 0, o: 0, klick: 0 } };
    const ein = PZ.rand(o.plug.tablett.seite, o.plug.tablett.ein), aus = PZ.rand(o.plug.tablett.seite, o.plug.tablett.aus), Z = PZ.zeile, R = PZ.reiter;
    const e1 = L.ev("tablett1"), e2 = L.ev("tablett2"), e3 = L.ev("tablett3"), u = imGeraet("tablett_aus" in o.marken ? "tablett_in" : "tablett_in", "tablett_aus");
    if (e1 === null || e1 < 0) return z;                                   // vor der Ankunft am Tablett
    // Nachricht i öffnet sich im Ereignis e ab t0: Klick, dann Betreff und Text (auf), danach die Antwort (ant) und, wenn der Lesebereich zu niedrig ist (hochkant), sanftes Hochscrollen
    // (scroll). Lesezeit bleibt: Text und Antwort stehen schon in der ersten Hälfte des Ereignisses, am Haltepunkt steht danach der Endzustand.
    const oeffne = (i, e, t0, erste) => {
      z.sel = i; z.auf = teil(e, t0, t0 + .18); z.ant = teil(e, t0 + .2, t0 + .4); z.scroll = teil(e, t0 + .26, t0 + .56); z.leiste = erste ? teil(e, t0, t0 + .12) : 1;
      z.gelesen = z.gelesen.map((g, k) => g || k < i || (k === i && e >= t0));
    };
    const fertig = i => { z.sel = i; z.auf = 1; z.ant = 1; z.scroll = 1; z.leiste = 1; };
    if (e1 <= 1 && (e2 === null || e2 < 0 || e2 === -1)) {
      // Nachricht 1: der Zeiger taucht am Stecker auf, fährt zur ersten Zeile, klickt
      // nach dem Klick rückt der Zeiger auf den Reiter der geöffneten Nachricht (hochkant, sonst bleibt er in der Zeile): so verdeckt er den Text nicht
      z.cur = { ...mix(mix(ein, Z[0], teil(e1, .02, .32)), R[0], teil(e1, .46, .6)), o: teil(e1, 0, .08), klick: e1 > .32 && e1 < .44 ? (e1 - .32) / .12 : 0 };
      z.hover = e1 > .28 ? 0 : -1;
      if (e1 >= .38) oeffne(0, e1, .38, true);
      return z;
    }
    z.gelesen[0] = true; fertig(0);
    if (e2 !== 2) {
      const e = Math.max(0, e2 === null ? 0 : e2);
      z.cur = { ...mix(R[0], R[1], teil(e, 0, .28)), o: 1, klick: e > .28 && e < .4 ? (e - .28) / .12 : 0 };
      z.hover = e > .24 ? 1 : 0;
      if (e >= .34) oeffne(1, e, .34, false);
      return z;
    }
    z.gelesen[1] = true; fertig(1);
    if (e3 !== 2) {
      const e = Math.max(0, e3 === null ? 0 : e3);
      z.cur = { ...mix(R[1], R[2], teil(e, 0, .28)), o: 1, klick: e > .28 && e < .4 ? (e - .28) / .12 : 0 };
      z.hover = e > .24 ? 2 : 1;
      if (e >= .34) oeffne(2, e, .34, false);
      return z;
    }
    // weiter zum Monitor: der Zeiger fährt zum Stecker hinaus, während der Punkt im Gerät ist
    z.gelesen = [true, true, true]; fertig(2);
    if (u < 1) z.cur = { ...mix(R[2], aus, teil(u, 0, .85)), o: 1 - teil(u, .75, 1), klick: 0 };
    return z;
  };
  const tabSicht = () => {
    const L = lage(), f1 = L.fahrt("tablett1"), fm = L.fahrt("monitor");
    if (f1 === -1 || f1 === null) return 0;
    if (f1 < 2) return teil(f1, .82, 1);
    if (fm === -1) return 1;
    if (fm < 2) return 1 - teil(fm, .2, .35);
    return 0;
  };
  let TS = null;
  if (o.tab) TS = bildschirm(K, { name: "posteingang", W: PS.W, H: PS.H, w: o.tab.x1 - o.tab.x0, h: o.tab.z1 - o.tab.z0, layout: z => posteingangLayout(z, fmt), zustand: tabZ, sicht: tabSicht,
    aufsetzen: pr => K.onFlat(o.tab.nd, pr, (o.tab.x0 + o.tab.x1) / 2, (o.tab.z0 + o.tab.z1) / 2, .006) });

  // ---------- Monitor: Website ----------
  const WZ = webseiteZiele(fmt), WS = WEB[fmt];
  const monZ = () => {
    const L = lage(), z = { scroll: 0, hover: null, cur: { x: 0, y: 0, o: 0, klick: 0 } };
    const m1 = L.ev("monitor"), m2 = L.ev("monitor2"), u = imGeraet("monitor_in", "monitor_aus"), ein = WZ.rand("unten", o.plug.monitor);
    if (m1 === null || m1 < 0) return z;
    if (m2 === null || m2 < 0 || m2 === -1) {
      // Haltepunkt monitor (Erik 04.11.2026): der Zeiger fährt vom Stecker direkt zu „Leistungen“, Hover, dann ein sichtbarer Klick (Ring wie im Posteingang); das Ende (Zeiger im Menü, Hover, kein Ring)
      // gilt bis zum Haltepunkt monitor2, in der Fahrt dazwischen ändert sich nichts (ein Wechsel des Hover-Zustands zöge die Textur neu: ein Bild mit 33 ms)
      const k = m1 > .62 && m1 < .8 ? (m1 - .62) / .18 : 0;
      z.cur = { ...mix(ein, WZ.menu, teil(m1, .1, .52)), o: teil(m1, 0, .1), klick: k };
      z.hover = m1 > .46 ? "menu:" + WZ.menuName : null;
      return z;
    }
    // Haltepunkt monitor2 (Erik 04.11.2026): Die Seite scrollt als Folge des Klicks, bis alle drei Karten ganz im Bildschirm stehen (scrollMax: unterer Rand der Seite). Danach geht der Zeiger die Karten
    // nacheinander von links nach rechts ab, jede mit Hover, langsam genug zum Lesen (Ereigniszeit 7 s: Scrollen 1 s, je Karte rund 0,7 s Fahrt und 1,1 s Verweilen). Alle Hover-Wechsel geschehen in diesem
    // Ereignis bei stehender Kamera (ein Wechsel zieht die Textur neu), nie in einer Fahrt.
    const e = m2 === 2 ? 1 : Math.max(0, m2), sc = WZ.scrollMax * teil(e, .02, .15), K3 = WZ.karte.map(k => ({ x: k.x, y: k.y - WZ.scrollMax }));
    const FA = [[.16, .27], [.43, .54], [.70, .81]];       // je Karte: Fahrt von der vorigen Stelle (Menü, Karte 0, Karte 1) bis zur Ankunft
    z.scroll = sc;
    let pos = WZ.menu, hv = e < .16 ? "menu:" + WZ.menuName : null;
    FA.forEach((f, i) => {
      if (e >= f[0]) pos = mix(i ? K3[i - 1] : WZ.menu, K3[i], teil(e, f[0], f[1]));
      const ab = i < 2 ? FA[i + 1][0] + .03 : 2;           // Hover von kurz vor der Ankunft bis kurz nach dem Aufbruch zur nächsten Karte
      if (e >= f[1] - .02 && e < ab) hv = "karte:" + i; else if (e >= f[0] && e < f[1] - .02 && i === 0) hv = null;
    });
    z.cur = { ...pos, o: 1, klick: 0 }; z.hover = hv;
    if (m2 === 2) { z.cur = { ...mix(K3[2], ein, teil(u, 0, .85)), o: u >= 1 ? 0 : 1 - teil(u, .75, 1), klick: 0 }; z.hover = "karte:2"; }      // Hover bleibt beim Hinausfahren: ein Wechsel hier zöge die Textur mitten in der Fahrt neu (ein Bild mit 33 ms)
    return z;
  };
  const monSicht = () => {
    const L = lage(), fm = L.fahrt("monitor"), fr = L.fahrt("rechner");
    if (fm === -1 || fm === null) return 0;
    if (fm < 2) return teil(fm, .8, 1);
    if (fr === -1) return 1;
    if (fr < 2) return 1 - teil(fr, .1, .25);
    return 0;
  };
  let MS = null;
  if (o.mon) MS = bildschirm(K, { name: "website", W: WS.W, H: WS.H, w: o.mon.w, h: o.mon.h, layout: z => webseiteLayout(z, fmt), zustand: monZ, sicht: monSicht,
    aufsetzen: pr => K.onPanel(o.mon.nd, pr, o.mon.u, o.mon.v, -1, null, .02) });
  if (typeof window !== "undefined") window.__schirme = { TS, MS };                     // Prüfhilfe
  return { TS, MS };
}
