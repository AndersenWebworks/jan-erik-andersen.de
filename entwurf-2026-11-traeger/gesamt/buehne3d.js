// 3D der Seite: EIN WebGL-Renderer mit durchsichtigem Hintergrund auf einem festen Canvas über dem ganzen Fenster, darin der Schreibtisch der Eröffnung und die Szenen Neue Website, Migration, Shops, Schnittstellen, Gestaltung, Betreuung, Werdegang und Kontakt (je ein Faltmodell, eigene Kamera).
// seite.js lädt diese Datei erst, wenn der erste Abschnitt naht (dynamischer Import, damit auch three.js), und ruft dann nur noch auf:
//  - start(canvas, dpr), groesse(cw, ch, dpr), leeren()        Renderer und Canvas
//  - await neueWebsite({ narrow }) / await migration({ narrow }) / await shops({ narrow })   baut eine Szene; Ergebnis: passen(W, H, region), weg(railX, exitX), zeichne(zustand, lage), verbergen(), bewegt(ms)
//    (Shops und Betreuung dazu linie(szT): die Kamera fährt, die Linie wird je Bild neu projiziert; Schnittstellen dazu pan(szT): das Bild schiebt sich als Ganzes; siehe unten)
// passen(): Kamera (Höhe und Sichtfeld aus lage.js, Blick geradeaus von vorn) so, dass die aufgebauten Geräte den Ausschnitt region (Pixel der Bühne W × H) füllen. Beim Zeichnen bekommt die Kamera
// den Bildausschnitt der Bühne im Fenster (lage: Lage der Bühne), die Modelle stehen damit genau im Seitenlayout und scrollen mit ihm.
// weg(): Weg der roten Linie in Bühnenpixeln. Neue Website: Schiene von oben, Bodenlinie vor den Geräten mit drei Halten, rechts hinunter. Migration: drei Stücke wie migration-modelle (A in den
// Stecker des Röhrenmonitors, B in den Fuß des Flachbildschirms, C aus dem Fuß nach rechts und hinunter); dazwischen ist der Punkt im Gerät (Zeiger im Bildschirm). Dazu D, die Brücke zwischen
// den Anschlüssen des Röhrenmonitors, die eingeblendet wird, wenn er sich flach legt (sonst risse die Linie im Endzustand ab).
// Wege im Raum (Migration, Shops, Schnittstellen, Betreuung) werden nicht Punkt für Punkt projiziert, sondern im Bild nach dem Tron-Prinzip neu gebaut (tron2d, unten; Erik, 20.11.2026): nur Waagerechte,
// Senkrechte und Viertelkreise, ein Knoten je Gerät (die Linie kommt aus dem Knoten wieder heraus, in dem sie hineinging).
import * as THREE from "three";
// Leistung (25.11.2026): die Modelle der Szenen (modelle-*.js samt Bildschirmen) und flug3d.js stehen nicht mehr im ersten Ladeweg, sondern kommen beim Bau der jeweiligen Szene per import() (seite.js
// lädt sie nach dem ersten 3D-Bild vor); vor dem ersten Bild brauchte der Handy-Weg sonst 140 KB mehr, die er erst viel später braucht.
// import() mit einem zweiten Versuch (ein fehlgeschlagener Abruf bleibt für dieselbe Adresse sonst im Modulspeicher; die Zusatzzahl macht eine neue daraus): ein kurzer Netzfehler beim Nachladen einer Szene
// schaltet sonst die ganze 3D-Ansicht ab (seite.js laden: kein3d)
const modul = async f => { try { return await import(f); } catch (e) { await new Promise(r => setTimeout(r, 800)); return import(f + "?neu=" + Date.now()); } };
import { kern } from "./kern-klein.js";
export { bau } from "./kern-klein.js";
import { modelle as modelleEr } from "./modelle-eroeffnung.js";
import { HZ, bVon, zeitVon, SHOP_B, SHOP_PUNKT, SHOP_HAKEN, shopKamBei, SST_B, sstPan, sstFokusBei, migFokusBei, nwFokusBei, werFokusBei, SHOP_T, BET_T, BET_B, betKamBei, WER_B } from "./ablauf.js";
import { NW, MIG, SHOP, SST, BET, fassungNW, linieNW, fassungMig, wegMig, migHebung, migPunkt, fassungShop, wegShop, fassungSst, wegSst, fassungBet, wegBet, KON, fassungKon, GES, fassungGes, WER, fassungWer, EROEFFNUNG, fassungEroeffnung, FLIEGER, HANDY } from "./lage.js";
import { tronWeg } from "./tron.js";
import { ecken as eckenK, eckSaetze, eckSatz, ECKE } from "./kurve.js";
import { ZUS_B, zusPan, zusPanIn, zusSchwenk, KON_BZ, konAbflug } from "./ablauf.js";
import { ZUS, fassungZus, SCHLEIFE } from "./lage.js";
import { BZ } from "./ablauf.js";
import { EPS as EPS_F } from "./falt.js";

const RAD = Math.PI / 180, f1 = v => Math.round(v * 10) / 10;
let renderer = null;

export function start(canvas, dpr) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.setPixelRatio(dpr);
  return renderer;
}
export function groesse(cw, ch, dpr) { if (dpr) renderer.setPixelRatio(dpr); renderer.setSize(cw, ch, false); }
export function leeren() { renderer.setScissorTest(false); renderer.clear(); }
// Handy: gezeichnet wird nur in das Rechteck (x, y von oben, Breite, Höhe in CSS-Pixeln des Canvas); klemmeAus hebt es auf
export function klemme(x, y, w, h) {
  const s = renderer.getSize(new THREE.Vector2()), x0 = Math.max(0, x), x1 = Math.min(s.x, x + w), y0 = Math.max(0, y), y1 = Math.min(s.y, y + h);
  renderer.setScissor(x0, s.y - y1, Math.max(0, x1 - x0), Math.max(0, y1 - y0)); renderer.setScissorTest(true);
}
export function klemmeAus() { renderer.setScissorTest(false); }

// Kamera mit fester Blickrichtung (Höhe el), auf einen Ausschnitt der Bühne gerechnet (aus migration-modelle/szene.js, passen)
function kamera(camera, KAM, fmt, punkte, mitte) {
  const el = KAM.el * RAD, fov = KAM.fov[fmt] * RAD, pts = punkte.map(p => new THREE.Vector3(...p));
  const rechts = new THREE.Vector3(1, 0, 0), oben = new THREE.Vector3(0, Math.cos(el), -Math.sin(el)), tmp = new THREE.Vector3();
  let L = 24, W = 1, H = 1;
  const T = new THREE.Vector3(...mitte);
  const stellen = () => {
    camera.fov = KAM.fov[fmt];
    camera.position.set(T.x, T.y + L * Math.sin(el), T.z + L * Math.cos(el));
    camera.lookAt(T); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  };
  const px = v => { tmp.copy(v).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; };
  // Abstand so, dass die Punkte hineinpassen, Blickpunkt so, dass sie darin mittig stehen (einige Durchgänge, die Perspektive wirkt nur schwach nach).
  // reg.anker === "unten": unten bündig statt mittig (Neue Website: die Bodenlinie liegt dann genau auf reg.y1, unter dem Text)
  function passen(w, h, reg) {
    W = w; H = h;
    for (let i = 0; i < 16; i++) {
      stellen();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) { const [x, y] = px(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const s = Math.max((x1 - x0) / (reg.x1 - reg.x0), (y1 - y0) / (reg.y1 - reg.y0));
      L = Math.min(120, Math.max(4, L * s));
      const ppu = H / 2 / (L * Math.tan(fov / 2)), dx = (x0 + x1) / 2 - (reg.x0 + reg.x1) / 2, dy = reg.anker === "unten" ? y1 - reg.y1 : (y0 + y1) / 2 - (reg.y0 + reg.y1) / 2;
      T.addScaledVector(rechts, dx / ppu).addScaledVector(oben, -dy / ppu);
    }
    stellen();
  }
  // Punkt der Ebene z, der im Bild bei (sx, sy) liegt
  const aufEbeneZ = (sx, sy, z) => {
    const n = new THREE.Vector3(sx / W * 2 - 1, 1 - sy / H * 2, .5).unproject(camera), d = n.sub(camera.position), t = (z - camera.position.z) / d.z;
    return camera.position.clone().addScaledVector(d, t);
  };
  return { passen, px: (x, y, z) => px(new THREE.Vector3(x, y, z)), aufEbeneZ, get W() { return W; }, get H() { return H; } };
}

// rechtwinkliger Weg in der Ebene des Bildes mit weichen Ecken (kurve.js: Übergangsbogen mit stetiger Krümmung statt Viertelkreis, 26.11.2026): ab a durch die Ecken e (letzter Punkt = Ende); r: ein Radius
// (der bisherige Radius der Ecke; die Setzstrecke ist eckSatz(r) = ECKE.faktor · r) für alle Ecken oder je Ecke eine Liste (0 = scharfe Ecke, T-Stoß). Anfang und Ende sind keine Ecken: die erste und
// die letzte Ecke dürfen die ganze Gerade dorthin nutzen (Runde 9), sonst teilen sich zwei Ecken eine Gerade. o.satz: r sind schon Setzstrecken.
const ecken = (a, e, r, o) => eckenK(a, e, r, { ganz: true, ...o });

// ---------- Linie im Bild nach dem Tron-Prinzip (Erik, 20.11.2026: „nur gerade Stücke parallel zu den Achsen und Viertelkreise“, Befund: S-Kurve vor dem Laptop) ----------
// Der Weg der Linie liegt im Raum (lage.js weg*, tron.js: achsparallele Geraden, Viertelkreise). Projiziert man ihn Punkt für Punkt, werden Strecken in die Tiefe (z) oder Höhe (y) durch die
// Perspektive schräg und die Bögen zu Ellipsen. Darum wird das Stück im BILD neu gebaut: Geraden entlang x bleiben waagerecht (gleiche Höhe und Tiefe = dieselbe Bildzeile), jede Folge von
// y/z-Geraden wird EINE Senkrechte am Bildpunkt ihres Zielknotens (Stecker, Gerät; ein erster senkrechter Lauf am Bildpunkt seines Anfangs bzw. o.start), dazwischen Viertelkreise mit Radius r
// (px, höchstens die halbe Stücklänge, wie ecken()). Die Bogenlänge s im Raum (Marken, Fortschritt des Punktes, Lieferschein) wird stückweise linear auf die Länge im Bild abgebildet (len(s)).
//   WEG: { pts, s, st: stuecke, mk } aus tronWeg; proj(p) → [x, y] Bildpunkt (Bühnenpixel); q0 … q1 Bogenlängen des Stücks; r Radius der Ecken (px)
//   o.start [x, y]: das Stück beginnt in diesem Bildpunkt (der Knoten des Geräts, aus dem die Linie wieder herauskommt; dann ein Knoten je Gerät statt Ein- und Ausstieg nebeneinander)
//   o.x0: links davon wird nichts gezeichnet (Schiene; fährt die Kamera, liefe die Bodenlinie sonst über die Ecke der Schiene hinaus), o.x1: rechts davon nichts (weit außerhalb des Bildes)
//   o.r0 / o.r1: Radius der ersten bzw. letzten Ecke des Stücks (sonst r). T-Stoß am Geräteknoten (Feinschliff 20.11.2026, Befund „die beiden Kurven am Laptop-Knoten bilden eine kleine Gabel“): wo das
//   Stück davor senkrecht in den Knoten hinaufläuft und das Stück danach aus demselben Knoten senkrecht wieder herunterkommt, teilen sich beide die Senkrechte; mit zwei Viertelkreisen an ihrem Fuß
//   entstand eine Gabel. Mit r1 = 0 (Ecke vor dem Knoten) und r0 = 0 (Ecke nach dem Knoten) wird daraus ein sauberer T-Stoß: die Bodenlinie läuft durch, der Stich zum Gerät zweigt rechtwinklig ab.
// Ergebnis: K Knoten [{ x, y, s, eck }], d (SVG, beginnt mit M), rr (Setzstrecke der Ecke je Punkt von Gm: Anfang, Ecken, Ende), len(s) → px, at(s) → [x, y] auf dem Stück, total, ende [x, y] (vor dem Schnitt an x1),
// gekappt (an x1 geschnitten); null ohne Weg
// Länge einer Ecke je px Setzstrecke: ECKE.laenge (kurve.js; vorher QL = 1,62322 je px Radius für den Viertelkreis)
function tron2d(WEG, proj, q0, q1, r, o = {}) {
  const G = WEG.st.filter(st => st.art === "gerade" && st.s1 > q0 + 1e-6 && st.s0 < q1 - 1e-6);
  if (!G.length) return null;
  const AXI = { x: 0, y: 1, z: 2 }, zw = (a, b, u) => a.map((v, j) => v + (b[j] - v) * u);
  // Läufe: w = entlang x (im Bild waagerecht), sonst senkrecht; Anfang und Ende auf q0 … q1 geschnitten
  const L = G.map(st => { const sa = Math.max(st.s0, q0), sb = Math.min(st.s1, q1), d = Math.max(1e-9, st.s1 - st.s0); return { w: st.achse === "x", a: zw(st.a, st.b, (sa - st.s0) / d), b: zw(st.a, st.b, (sb - st.s0) / d), sa, sb, ax: AXI[st.achse] }; });
  // Knoten des Weges: Anfang, je Übergang die Ecke (im Raum die Mitte des Bogens; die Ecke ist das Ende der Geraden davor, in deren Achse auf den Anfang der Geraden danach gesetzt), Ende
  const N = [{ p: L[0].a, s: L[0].sa }];
  for (let i = 1; i < L.length; i++) { const c = L[i - 1].b.slice(); c[L[i - 1].ax] = L[i].a[L[i - 1].ax]; N.push({ p: c, s: (L[i - 1].sb + L[i].sa) / 2 }); }
  N.push({ p: L[L.length - 1].b, s: L[L.length - 1].sb });
  const P2 = N.map(n => proj(n.p));
  // Gruppen aufeinanderfolgender senkrechter Läufe; Spalte x je Gruppe = Bildpunkt des Knotens nach ihrem letzten Lauf (erste Gruppe am Anfang des Stücks: ihr Anfang bzw. o.start)
  const grp = []; let g = -1;
  L.forEach((l, i) => { if (l.w) grp.push(-1); else { if (!(i > 0 && !L[i - 1].w)) g++; grp.push(g); } });
  const col = [];
  // Spalte einer Gruppe: der Bildpunkt ihres hinteren Endes (des weiter entfernten der beiden Knoten am Anfang und Ende der Gruppe, proj liefert die Tiefe als dritten Wert; Runde 9: am Bügel vor
  // einem Gerät stehen so beide Senkrechten in der Tiefe der Vorderkante, symmetrisch zum Knoten, statt die zweite in der Tiefe der Bodenlinie); ohne Tiefe der Knoten nach der Gruppe
  const g0 = []; L.forEach((l, i) => { if (!l.w && g0[grp[i]] === undefined) g0[grp[i]] = i; });
  L.forEach((l, i) => { if (!l.w && (i === L.length - 1 || L[i + 1].w)) { const a = P2[g0[grp[i]]], b = P2[i + 1]; col[grp[i]] = a.length > 2 && b.length > 2 && a[2] > b[2] ? a[0] : b[0]; } });
  if (!L[0].w) col[0] = o.start ? o.start[0] : P2[0][0];
  const row = L.map((l, i) => l.w ? P2[i][1] : null);      // Bildzeile eines waagerechten Laufs: die seines Anfangsknotens
  // Bildpunkte der Knoten: Knoten i liegt zwischen Lauf i − 1 (vor) und Lauf i (nach)
  const K = N.map((n, i) => {
    const vor = i > 0 ? L[i - 1] : null, nach = i < L.length ? L[i] : null;
    let x, y, eck = false;
    if (vor && nach && vor.w !== nach.w) { eck = true; x = vor.w ? col[grp[i]] : col[grp[i - 1]]; y = vor.w ? row[i - 1] : row[i]; }
    else if ((vor && !vor.w) || (nach && !nach.w)) { x = col[grp[vor && !vor.w ? i - 1 : i]]; y = P2[i][1]; }
    else { x = P2[i][0]; y = vor ? row[i - 1] : row[i]; }
    return { x, y, s: n.s, eck };
  });
  if (o.start) { K[0].x = o.start[0]; K[0].y = o.start[1]; }
  const ende = [K[K.length - 1].x, K[K.length - 1].y];
  let gekappt = false;
  // Schnitt links (x0) und rechts (x1): auf der Waagerechten, die die Grenze kreuzt (s dort linear); liegt alles jenseits, bleibt ein Punkt (Länge 0)
  const schnitt = (i, X) => { const a = K[i - 1], b = K[i], u = (X - a.x) / (b.x - a.x); return { x: X, y: a.y, s: a.s + (b.s - a.s) * u, eck: false }; };
  if (o.x0 !== undefined) {
    const i = K.findIndex(k => k.x >= o.x0);
    if (i < 0) K.splice(0, K.length - 1); else if (i > 0) K.splice(0, i, schnitt(i, o.x0));
  }
  if (o.x1 !== undefined) {
    const i = K.findIndex(k => k.x > o.x1);
    if (i === 0) { K.splice(1); gekappt = true; } else if (i > 0) { K.splice(i, K.length - i, schnitt(i, o.x1)); gekappt = true; }
  }
  // Geometrie: Anfang, Ecken, Ende; Setzstrecken wie ecken() (eckSatz(r), begrenzt durch die Geraden); Länge im Bild je Knoten = Polygonzug bis dorthin abzüglich der Verkürzung der Ecken davor (2 T − Bogen), an einer Ecke bis zur Bogenmitte
  const Gm = K.filter((k, i) => i === 0 || i === K.length - 1 || k.eck), pt = k => [k.x, k.y], dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const rVon = i => i === 1 && o.r0 !== undefined ? o.r0 : i === Gm.length - 2 && o.r1 !== undefined ? o.r1 : r;
  // Ecke neben dem Anfang oder Ende des Stücks: dort sitzt keine Ecke, sie darf die ganze Gerade nutzen (Runde 9: der Bügel am Knoten hat sonst nur halbe Radien, der Knoten liegt mitten auf seiner Waagerechten)
  const rr = Gm.map((k, i) => i === 0 || i === Gm.length - 1 ? 0 : Math.min(eckSatz(rVon(i)), dist(Gm[i - 1], k) / (i === 1 ? 1 : 2), dist(k, Gm[i + 1]) / (i === Gm.length - 2 ? 1 : 2)));
  const Lk = new Array(K.length); let D = 0, kurz = 0, j = 0;
  for (let i = 0; i < K.length; i++) {
    if (i) D += dist(K[i - 1], K[i]);
    if (Gm[j] === K[i]) { const p = rr[j]; Lk[i] = D - kurz - p + ECKE.laenge * p / 2; kurz += p * (2 - ECKE.laenge); j++; } else Lk[i] = D - kurz;
  }
  const total = Lk[K.length - 1];
  const d = `M${f1(K[0].x)},${f1(K[0].y)}` + (Gm.length > 1 ? ecken(pt(Gm[0]), Gm.slice(1).map(pt), rr.slice(1), { satz: true }) : "");
  const zwischen = (s, fn) => { if (s <= K[0].s) return fn(0, 0); for (let i = 1; i < K.length; i++) if (s <= K[i].s) return fn(i, (s - K[i - 1].s) / Math.max(1e-9, K[i].s - K[i - 1].s)); return fn(K.length - 1, 0); };
  const len = s => zwischen(s, (i, u) => i ? Lk[i - 1] + (Lk[i] - Lk[i - 1]) * u : 0);
  const at = s => zwischen(s, (i, u) => i ? [K[i - 1].x + (K[i].x - K[i - 1].x) * u, K[i - 1].y + (K[i].y - K[i - 1].y) * u] : pt(K[0]));
  return { K, d, rr, len, at, total, ende, gekappt };
}
// Schiene von oben (x = rail, ab y = oben) bis auf die Bildzeile row, weiche Ecke nach rechts, dann das Stück T (links auf rail + Setzstrecke geschnitten: tron2d mit o.x0 = rail + eckSatz(r); seine Ecken
// mit ihren Setzstrecken, T.rr); ohne T endet sie an der Ecke
function mitSchiene(rail, oben, row, r, T) {
  const t = Math.min(eckSatz(r), row - oben);
  let d = `M${f1(rail)},${f1(oben)}` + ecken([rail, oben], [[rail, row], [rail + 1, row]], t, { satz: true, ohneEnde: true });
  if (T && T.K.length > 1) { const Gm = T.K.filter((k, i) => i === 0 || i === T.K.length - 1 || k.eck).map(k => [k.x, k.y]); d += ecken(Gm[0], Gm.slice(1), T.rr.slice(1), { satz: true }); }
  return d;
}
// Bogenlängen s je Punkt des Tron-Wegs und das Paket, das tron2d liest
function wegPaket(wg) {
  const s = [0]; for (let i = 1; i < wg.pts.length; i++) { const a = wg.pts[i - 1], b = wg.pts[i]; s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  return { pts: wg.pts, s, st: wg.stuecke, mk: wg.marken };
}

// ---------- Eröffnung ----------
// Der Schreibtisch unter dem Namen (modelle-eroeffnung.js). Feste Kamera (lage.js EROEFFNUNG.kamera); die Pseudokamera ist eine echte Drehung des Modells um die Mitte seiner Standfläche:
// zustand.u (0 … 1, seite.js aus dem Scrollstand) führt von EROEFFNUNG.drehung.neigung/gier [0] (schräg von oben, während des Aufbaus) zu [1] (fast frontal). zustand.b = Bauzustand.
// passen() rechnet die Kamera so, dass der Tisch in JEDER Lage der Drehung in den Ausschnitt passt. punkte(u): Bildpunkte vor den Vorderbeinen (EROEFFNUNG.flieger.fuesse). Breitbild: region.anker "unten" (seite.js), die Füße stehen knapp über der Bahn des Fliegers.
export async function eroeffnung({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "eroeffnung", schlicht: false });
  const m = await modelleEr(k.K, fmt);
  await k.zeichnen(); k.fertig();
  const G = m.G, D = narrow && EROEFFNUNG.handy.neigung ? { ...EROEFFNUNG.drehung, neigung: EROEFFNUNG.handy.neigung } : EROEFFNUNG.drehung, FL = EROEFFNUNG.flieger.fuesse, mitte = new THREE.Vector3(0, 0, (G.ZF + G.ZB) / 2);
  // Lage u: erst die Gier um die Senkrechte, dann die Neigung um die Waagerechte des Bildes
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  const winkel = u => qa.setFromAxisAngle(AX, (D.neigung[0] + (D.neigung[1] - D.neigung[0]) * u) * RAD).multiply(qb.setFromAxisAngle(AY, (D.gier[0] + (D.gier[1] - D.gier[0]) * u) * RAD));
  // Punkt p des Modells in der Lage u (Drehung um mitte)
  const dreh = (p, u) => v.set(p[0], p[1], p[2]).sub(mitte).applyQuaternion(winkel(u)).add(mitte).toArray();
  const P0 = fassungEroeffnung(G, !!narrow && EROEFFNUNG.handy.schatten !== false), FIT = [0, .25, .5, .75, 1].flatMap(u => P0.map(p => dreh(p, u)));
  // EROEFFNUNG.kamera.annaeherung: der Ausschnitt wird je Lage eingepasst (nur die Punkte der Lage u): von schräg oben steht der Tisch etwas kleiner, fast frontal füllt er den Ausschnitt;
  // so rückt der Blick beim Drehen an ihn heran wie in der alten Fahrt. Sonst passt er in jeder Lage in denselben Ausschnitt (FIT).
  // Handy (Runde 2, 22.11.2026: „Tisch eher klein, viel Papier darunter“): ebenso, wenn EROEFFNUNG.handy.annaeherung (vorher passte er in jeder Lage in denselben Ausschnitt und stand am Ende rund 240 px breit)
  const AN = !!EROEFFNUNG.kamera.annaeherung && (!narrow || !!EROEFFNUNG.handy.annaeherung), ziel = [0, G.HT / 2, mitte.z];
  // Solange Beine und Zarge noch flach auf dem Boden liegen (Skizze, Anfang des Aufbaus), ragen sie um die Tischhöhe über die Platte hinaus: dann passt auch ihre Spur in den Ausschnitt
  // (Anteil s, weich bis zum Aufstehen, b EROEFFNUNG.kamera.liegend), der Tisch steht im ersten Bild ganz da, nichts angeschnitten.
  const LG = EROEFFNUNG.kamera.liegend, HT = G.HT;
  const flach = s => [[G.X0 - HT * s, 0, G.ZF], [G.X1 + HT * s, 0, G.ZF], [G.X0 - HT * s, 0, G.ZB], [G.X1 + HT * s, 0, G.ZB],
    [G.X0, 0, G.ZF + HT * s], [G.X1, 0, G.ZF + HT * s], [G.X0, 0, G.ZB - HT * s], [G.X1, 0, G.ZB - HT * s]];
  let cam = kamera(k.camera, EROEFFNUNG.kamera, fmt, FIT, ziel), reg = null, uFit = -1, sFit = -1;
  const einpassen = (u, b = 1) => {
    const x = Math.min(1, Math.max(0, (b - LG[0]) / (LG[1] - LG[0]))), s = AN ? Math.round((1 - x * x * (3 - 2 * x)) * 1000) / 1000 : 0;
    if (!reg || (AN ? u === uFit && s === sFit : uFit >= 0)) return; uFit = u; sFit = s;
    if (AN) cam = kamera(k.camera, EROEFFNUNG.kamera, fmt, [...P0, ...(s > 0 ? flach(s) : [])].map(p => dreh(p, u)), ziel);
    if (narrow && k.camera.view && k.camera.view.enabled) k.camera.clearViewOffset();   // Handy: Einpassen ohne den Bildausschnitt des letzten Zeichnens (sonst sitzt der Tisch bei hohem Fenster um bis zu 110 px zu hoch und die Schere kappt Lampe und Pflanze; wie bei den übrigen Szenen)
    cam.passen(reg.W, reg.H, reg.r);
  };
  let uIst = -1;
  // Handy (01.12.2026, Schleife am Handy): der Flieger fliegt dort nur die Ankunft in der Kopie unter Kontakt (flug3d.js fliegerRaum o.handy), die Eröffnung selbst bleibt ohne Flug
  const flug = narrow && !(SCHLEIFE.handy && SCHLEIFE.handy.an) ? null : (await modul("./flug3d.js")).fliegerRaum(k, { kamera: () => ({ cam: k.camera, W: cam.W, H: cam.H }), dreh, mitte, handy: !!narrow });
  const lage = u => {
    if (u === uIst) return; uIst = u;
    k.group.quaternion.copy(winkel(u));
    k.group.position.copy(mitte).sub(v.copy(mitte).applyQuaternion(qa));
  };
  return {
    fmt, G,
    passen(W, H, r) { k.groesse(W, H); reg = { W, H, r }; uFit = -1; einpassen(uIst < 0 ? 0 : uIst); },
    punkte(u) {
      einpassen(u);
      const y = G.HT * FL.tiefe, z = G.ZF + FL.vorn;
      return { l: cam.px(...dreh([G.X0 + G.LW / 2, y, z], u)), r: cam.px(...dreh([G.X1 - G.LW / 2, y, z], u)) };
    },
    // Flug im Raum (flug3d.js, nur Breitbild): z.f = { falten, t, landen, fertig } aus seite.js (erFlug); Anker der Nahtstellen in Bühnenpixeln (flugAnker: Punkt des Namens, Landepunkt)
    zeichne(z, L) { lage(z.u); einpassen(z.u, z.b); if (flug) flug.stand(z.u, z.f); k.zeichne(z.b, 0, L); },
    flugAnker(a) { if (flug) flug.anker(a); },
    // Länge des Fliegers im Bild (px): Kontakt faltet seinen Flieger auf dieselbe Größe (Loop-Flug, seite.js ART.kon.vorher)
    fliegerPx() { return flug ? flug.px() : 0; },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Neue Website ----------
// Zeit der Bühne ist szT (ablauf.js NW_PLAN); Bauzustand b und Anteil der Drehung kommen aus modelle-neuewebsite.js (bVon, drehVon). Polish P2 (23.11.2026):
//  - Pseudokamera (lage.js NW.dreh, nur Breitbild): die Gruppe der Geräte dreht sich sparsam um die Senkrechte durch die Mitte ihrer Standflächen (Muster gestaltung); die Kamera ist auf alle Lagen
//    der Drehung eingepasst, die Geräte bleiben in jeder Lage im Ausschnitt.
//  - Fluchtpunkt in der Mitte des Ausschnitts (lage.js NW.mitte): die Kamera wird auf eine um sx verschobene Bühne gerechnet (deren Mitte die Mitte des Ausschnitts ist) und mit demselben Versatz
//    gezeichnet (Bildausschnitt L.x + sx); alle Bildpunkte (Linie, Halte) bekommen sx dazu. Die Senkrechten der Geräte stehen so gerade, statt am rechten Rand nach außen zu kippen.
//  - Halte der Linie wandern mit ihren Geräten (halteBei(t), seite.js ART.nw.vorher); die Bodenzeile steht fest, in jeder Lage der Drehung vor den Geräten (tiefster Bildpunkt der Bodenlinie).
export async function neueWebsite({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "neuewebsite" });
  const m = await (await modul("./modelle-neuewebsite.js")).modelle(k.K, fmt);
  await k.zeichnen(); k.fertig();
  const GS = m.GS, LN = linieNW(GS), P = fassungNW(GS);
  const xa = Math.min(...GS.map(g => g.box.x0)), xb = Math.max(...GS.map(g => g.box.x1));
  const mitte = [(xa + xb) / 2, 1.2, LN.z / 2];
  const DR = narrow ? null : NW.dreh, ax = mitte[0], az = (Math.min(...GS.map(g => g.box.z0)) + Math.max(...GS.map(g => g.box.z1))) / 2;
  const gier = u => DR ? (DR.gier[0] + (DR.gier[1] - DR.gier[0]) * u) * RAD : 0;
  // Punkt p in der Lage a (Drehung um die Senkrechte durch ax, az; wie group.rotation.y = a)
  const dreh = (p, a) => { const c = Math.cos(a), s = Math.sin(a), dx = p[0] - ax, dz = p[2] - az; return [ax + c * dx + s * dz, p[1], az - s * dx + c * dz]; };
  const LAGEN = DR ? [0, .25, .5, .75, 1] : [0];
  const cam = kamera(k.camera, NW.kamera, fmt, LAGEN.flatMap(u => P.map(p => dreh(p, gier(u)))), mitte);
  let sx = 0, aIst = null;
  const px = p => { const q = cam.px(...p); return [q[0] + sx, q[1]]; };
  const lage = a => {
    if (a === aIst) return; aIst = a;
    const c = Math.cos(a), s = Math.sin(a), g = k.group;
    g.rotation.y = a; g.position.set(ax - (c * ax + s * az), 0, az - (-s * ax + c * az));
  };
  // Projektion ohne den Bildausschnitt des letzten Zeichnens (kern-klein.js zeichne setzt setViewOffset; px rechnet in Bühnenpixeln)
  const roh = () => { if (k.camera.view && k.camera.view.enabled) k.camera.clearViewOffset(); };
  // Halte: Bildpunkt der Vorderkante jedes Geräts (Mitte) in der Lage a
  // Polish R2 (Restpunkt „am Ende der Drehung sitzt der Knoten des Monitors fast unter der Tastaturkante“): ein Halt liegt höchstens NW.knotenLuft px links der linken Vorderecke des
  // nächsten Geräts (so steht er unter dem sichtbaren Teil des Fußes, nicht unter dem Gerät davor)
  const halteX = a => {
    roh();
    const xs = GS.map(g => px(dreh([g.cx, 0, g.box.z1], a))[0]);
    for (let i = 0; i < GS.length - 1; i++) xs[i] = Math.min(xs[i], px(dreh([GS[i + 1].box.x0, 0, GS[i + 1].box.z1], a))[0] - (NW.knotenLuft || 0));
    return xs;
  };
  // Handy: Kamerafahrt je Gerät (01.12.2026, Eriks Wahl; ablauf.js NW_PLAN fok). Bildausschnitt wie bei Migration und Schnittstellen als 2D-Abbildung des fertigen Bildes (Bühnenpixel = x + k · Bildpunkt):
  // je Gerät füllt sein Bildschirm samt Rand (lage.js NW.handy.fokus) das Feld, so weit Breite und Höhe es zulassen. Das HTML der Bildschirme folgt über den Bildausschnitt der Kamera.
  let FK = null;
  const schirmBox = i => {
    const mesh = m.schirme[i].pr.mesh, b = new THREE.Box3().setFromObject(mesh);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const q = cam.px(x, y, z); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    return { x0, y0, x1, y1 };
  };
  // Gemessen wird am FERTIGEN Modell (b 1, alle Geräte stehen), nicht im zuletzt gesetzten Bauzustand (Handy-Prüfung 01.12.2026, S1): die Bildschirme hängen an den Flächen, die erst aufklappen
  // (falt.js update setzt ihre Matrix je b). passen() läuft aus seite.js alles(), etwa wenn eine spätere Szene fertig gebaut ist; stand Neue Website da noch im Aufbau (zuletzt bei szT 0 gezeichnet,
  // vorgewärmt mit b .5 oder noch nie gezeichnet), lagen Monitor und Handy flach oder halb, und der Ausschnitt saß bis zum nächsten alles() falsch (Monitor oben abgeschnitten, Handy viel zu groß).
  // Das nächste Zeichnen setzt seinen eigenen Bauzustand wieder (kern-klein.js zeichne → M.update(b)).
  const fokusNW = reg => {
    roh(); if (k.modell) k.modell.update(1, 0); k.group.updateMatrixWorld(true);
    const F = NW.handy.fokus, rw = reg.x1 - reg.x0, rh = reg.y1 - reg.y0, cx = (reg.x0 + reg.x1) / 2, cy = (reg.y0 + reg.y1) / 2;
    const st = b => { const kk = Math.max(1, Math.min(F.max, (rw - 2 * F.rand) / (b.x1 - b.x0), (rh - 2 * F.rand) / (b.y1 - b.y0))); return { k: kk, x: cx - kk * (b.x0 + b.x1) / 2, y: cy - kk * (b.y0 + b.y1) / 2 }; };
    const out = { alle: { k: 1, x: 0, y: 0 } };
    GS.forEach((g, i) => { out[["monitor", "laptop", "handy"][i]] = st(schirmBox(i)); });
    return out;
  };
  const fokusBei = t => { if (!FK) return null; const [a, b, u] = nwFokusBei(t), A = FK[a], B = FK[b]; return { k: A.k + (B.k - A.k) * u, x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u }; };
  return {
    fmt,
    passen(W, H, reg) {
      k.groesse(W, H);
      sx = !narrow && NW.mitte ? (reg.x0 + reg.x1) / 2 - W / 2 : 0;
      cam.passen(W, H, { ...reg, x0: reg.x0 - sx, x1: reg.x1 - sx });
      FK = narrow && NW.handy && NW.handy.fokus ? fokusNW(reg) : null;
    },
    // Bildausschnitt zur Zeit szT ({ k, x, y }; null im Breitbild)
    fokusBei,
    // Linie in Bühnenpixeln: Schiene bei railX von oben (−6) bis zur Bodenlinie, darauf nach rechts an den drei Geräten vorbei (Halte), bei exitX hinunter unter den Rand der Bühne.
    // Ergebnis: d (SVG-Pfad), halte [{ x, y, l }] (l = Länge bis zum Halt, Lage der Drehung zur Zeit t), len, y, quer (Länge bis zum Ende der ersten Ecke), ecke (Setzstrecke der ersten Ecke)
    weg(railX, exitX, r = 28, t = 0) {
      roh();
      const H = cam.H, enden = [[xa, 0, LN.z], [xb, 0, LN.z], ...GS.map(g => [g.cx, 0, LN.z])];
      const y = Math.max(...LAGEN.flatMap(u => enden.map(p => px(dreh(p, gier(u)))[1])));
      const xs = halteX(gier(m.drehVon(t)));
      const E = [[railX, y], [exitX, y], [exitX, H + 30]], d = `M${f1(railX)},-6` + ecken([railX, -6], E, r), [t0, t1] = eckSaetze([railX, -6], E, r, { ganz: true }), EL = ECKE.laenge;
      // Längen: Schiene bis zum Beginn der ersten Ecke (t0 vor der Bodenzeile) + die Ecke = quer; auf der Bodenlinie t0 hinter der Schiene beginnt die Gerade; zweite Ecke t1 vor exitX
      const quer = (y + 6 - t0) + EL * t0;
      const halte = xs.map(x => ({ x, y, l: quer + (x - railX - t0) }));
      const len = quer + (exitX - railX - t0 - t1) + EL * t1 + (H + 30 - y - t1);
      return { d, halte, len, y, quer, ecke: t0 };
    },
    // Halte (Bildpunkte x) zur Zeit t: sie wandern mit der Drehung
    halteBei: t => halteX(gier(m.drehVon(t))),
    zeichne(t, L) { lage(gier(m.drehVon(t))); const g = fokusBei(t); k.zeichne(m.bVon(t), 0, g ? { ...L, W: L.W * g.k, H: L.H * g.k, x: L.x + g.x, y: L.y + g.y } : sx ? { ...L, x: L.x + sx } : L); },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Migration ----------
// Bildausschnitt (fokus) als reine 2D-Abbildung des fertigen Bildes: Bühnenpixel = x + k · Bildpunkt; die Bildschirme in der Seite folgen über den Bildausschnitt der Kamera.
//  - Handy (ablauf.js MIG_PLAN fok): groß auf dem Röhrenmonitor (Katalog), dann das ganze Bild mit beiden Geräten.
//  - Breitbild (Polish C4/A3, 23.11.2026; ablauf.js MIG_PLAN fokD, lage.js MIG.fokus): im Schritt nah gleitet das Bild groß auf den Röhrenmonitor rechts neben den Text des Halts alt
//    (Rechteck region.nah aus seite.js ART.mig.region), im Schritt abgang zurück. Die Linie baut seite.js ART.mig.vorher dafür mit weg(…, g) im verschobenen Bild neu: die Schiene bleibt
//    an ihrem Ort, Bodenzeile, Stecker und Knoten rücken mit dem Gerät.
export async function migration({ narrow }) {
  // Handy (Runde 25): Geräte quer im Format d (Breitbild-Bildschirme, Stellung MIG.handy.geraete, Kamera MIG.handy.kamera); der Rest der Funktion rechnet weiter mit narrow (Bildausschnitt, Texte)
  const fmt = "d", k = kern(renderer, { narrow: false, name: "migration" }), K = k.K;
  K.hz = HZ; K.szT = 0;
  const m = await (await modul("./modelle-migration.js")).modelle(K, fmt, !!narrow);
  const { NEU_R } = await modul("./migration-raum-layout.js"), { ALT, altLage } = await modul("./migration-schirme.js");   // schon geladen (schirme.js); Maße der Bildschirme für die Nahstationen am Handy (fokusSchirme)
  await k.zeichnen(); k.fertig();
  const G = m.G;
  const cam = kamera(k.camera, narrow ? MIG.handy.kamera : MIG.kamera, fmt, fassungMig(G), [(G.X0 + G.XN + G.SW / 2) / 2, 1.8, (G.ZF + G.ZFB) / 2]);
  let FK = null;
  // Umriss des Röhrenmonitors im Bild (ungezoomt)
  const roehreBox = () => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const x of [G.X0, G.X1]) for (const p of [[x, 0, G.ZF], [x, G.CHT, G.ZF], [x, G.HB, G.ZF - G.DEP], [x, 0, G.ZF - G.DEP]]) { const [a, b] = cam.px(...p); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    return { x0, y0, x1, y1 };
  };
  // Station "roehre": der Röhrenmonitor füllt das Rechteck R (Zugabe z je Seite, Anteil), höchstens um kmax vergrößert, mittig darin
  const fokus = (R, z, kmax) => {
    const b = roehreBox(), kk = Math.min(kmax, (R.x1 - R.x0) / ((b.x1 - b.x0) * (1 + 2 * z)), (R.y1 - R.y0) / ((b.y1 - b.y0) * (1 + 2 * z)));
    return { beide: { k: 1, x: 0, y: 0 }, roehre: { k: kk, x: (R.x0 + R.x1) / 2 - kk * (b.x0 + b.x1) / 2, y: (R.y0 + R.y1) / 2 - kk * (b.y0 + b.y1) / 2 } };
  };
  // Handy, Kamerafahrt je Gerät (01.12.2026, Eriks Wahl; ablauf.js MIG_PLAN fok): Station "katalog" = der Bildschirm des Röhrenmonitors (Frontwand, Bildfläche ISX … ISX + DW, CHIN … CHIN + DH),
  // Station "online" = der Kopf des aufgerichteten Flachbildschirms (flachKopf, aus den Maßen, nicht aus dem Bauzustand); jeder füllt das Feld bis auf rand px, höchstens um max vergrößert
  const fokusSchirme = R => {
    if (k.camera.view && k.camera.view.enabled) k.camera.clearViewOffset();
    // N3 (01.12.2026, zweite Handy-Prüfrunde): der Bildschirm im Zoom steht frühestens F.oben px unter der Oberkante der Bühne (unter dem Band hinter der kleinen Wortmarke; dort schneidet
    // im Zoom auch die Schere, seite.js zeichne3d). Bei 320 × 568 lag er sonst mit seinen obersten Zeilen unter Band und Marke; ab 360 beginnt das Feld ohnehin tiefer
    const F = MIG.handy.fokus, y0 = Math.max(R.y0, F.oben || 0), rw = R.x1 - R.x0, rh = R.y1 - y0, cx = (R.x0 + R.x1) / 2, cy = (y0 + R.y1) / 2;
    // links (Feinschliff 01.12.2026, Halt mit bei 320 × 568): begrenzt die Feldhöhe den Zoom stärker, stand mittig links daneben noch der Röhrenmonitor samt Ring und Strich der Linie
    // im Feld. Nur dann rückt das Bild nach links, bis die rechte Kante des Röhrenmonitors (plus 16 px für den Ring) vor der linken Kante des Felds liegt (dort schneidet die Schere),
    // der Bildschirm aber höchstens bis 2 px an diese Kante. Liegt der Röhrenmonitor mittig schon draußen (390, 412), bleibt alles wie bisher.
    const st = (b, links) => {
      const kk = Math.min(F.max, (rw - 2 * F.rand) / (b.x1 - b.x0), (rh - 2 * F.rand) / (b.y1 - b.y0)), xm = cx - kk * (b.x0 + b.x1) / 2;
      let x = xm;
      if (links) { const xr = R.x0 - kk * roehreBox().x1 - 16; if (xm > xr) x = Math.min(xm, Math.max(xr, R.x0 + 2 - kk * b.x0)); }
      return { k: kk, x, y: cy - kk * (b.y0 + b.y1) / 2 };
    };
    const xa = G.X0 + G.ISX, ka = [[xa, G.CHIN, G.ZF], [xa + G.DW, G.CHIN, G.ZF], [xa + G.DW, G.CHIN + G.DH, G.ZF], [xa, G.CHIN + G.DH, G.ZF]];
    const x0 = G.XN - G.SW / 2, x1 = G.XN + G.SW / 2, yu = G.NH + G.SL * Math.cos(G.LEAN), zu = G.ZFB - G.SL * Math.sin(G.LEAN);
    const kn = [[x0, G.NH, G.ZFB], [x1, G.NH, G.ZFB], [x1, yu, zu], [x0, yu, zu]];
    // Ausschnitt der Anzeige (Rechteck im Foto der Seite, Bildpunkte der Datei; migration-raum-layout.js NEU_R, OFF) → Punkte im Raum: Anzeige DX × DY über dem Kinn CH, geneigt um LEAN
    const N = NEU_R.d, kE = N.W / N.img[0], kN = G.DX / N.W, rx = (G.SW - G.DX) / 2;
    const imRaum = ([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]].map(([px, py]) => { const u = rx + px * kE * kN, v = G.CH + G.DY - (N.bar + py * kE) * kN; return [x0 + u, G.NH + v * Math.cos(G.LEAN), G.ZFB - v * Math.sin(G.LEAN)]; });
    // Katalog: Ausschnitt der rechten Seite (47) in Anteilen der Seite (F.blau), Entwurfs-px des Röhrenmonitors → Frontwand (wie modelle-migration.js uvAlt)
    const AL = altLage("d").r, kA = G.DW / ALT.d.W, [b0, b1, b2, b3] = F.blau;
    const blau = [[b0, b1], [b2, b1], [b2, b3], [b0, b3]].map(([u, v]) => [xa + (AL.x + u * AL.w) * kA, G.CHIN + G.DH - (AL.y + v * AL.h) * kA, G.ZF]);
    return { katalog: st(umriss(ka)), blau: st(umriss(blau)), online: st(umriss(kn), true), suche: st(umriss(imRaum(F.suche))), zeile: st(umriss(imRaum(F.zeile))) };
  };
  // Breitbild: der Röhrenmonitor gleitet nie über den Text des Halts alt (oben links): hin zur Station roehre führt die Waagerechte (erst nach rechts, dann hinauf), zurück die Senkrechte
  // (erst hinunter, dann nach links); Maßstab dazwischen. u kommt schon weich aus kamFolge, hier nur wieder entzerrt und je Achse versetzt.
  const ss = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const lin = u => { let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (ss(m) < u) lo = m; else hi = m; } return (lo + hi) / 2; };
  // Reparaturrunde 3 (Erik, 23.11.2026: in kleinen Fenstern lag der Röhrenmonitor beim Hingleiten über der letzten Zeile des Halts alt): Mitte, Oberkante und Größe des Geräts gehen
  // in zwei Zügen nacheinander, nicht mehr überlappend. Hin gleitet es erst in seiner Größe auf der Höhe des ganzen Bildes (Oberkante wie dort, frei() hält sie unter der Schrift) nach
  // rechts in die Mitte des Rechtecks neben der Schrift, dann wächst es dort und steigt; zurück schrumpft und sinkt es erst rechts und gleitet dann auf der Höhe des ganzen Bildes unter
  // die Schrift. So steht es nie über einer Zeile und nie unten aus dem Bild.
  const fokusBei = t => {
    const [a, b, u] = migFokusBei(t, !narrow), A = FK[a], B = FK[b];
    if (narrow || a === b) return { k: A.k + (B.k - A.k) * u, x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u };
    const q = QB, qc = (q.x0 + q.x1) / 2, v = lin(u), p1 = ss(v / .5), p2 = ss((v - .5) / .5);
    const cA = A.x + A.k * qc, cB = B.x + B.k * qc, tA = A.y + A.k * q.y0, tB = B.y + B.k * q.y0;
    const [us, ug] = b === "roehre" ? [p1, p2] : [p2, p1];               // us: seitlich, ug: Größe und Oberkante
    const uk = FK.roehre.k > FK.beide.k ? ug : us;                         // wird das Gerät neben der Schrift kleiner (schmales Rechteck), schrumpft es schon beim seitlichen Gleiten (sonst ragte es rechts hinaus)
    const k = A.k + (B.k - A.k) * uk, c = cA + (cB - cA) * us, top = tA + (tB - tA) * ug;
    return { k, x: c - k * qc, y: top - k * q.y0 };
  };
  // Kein Gerät über Text (Reparaturrunde 3, Erik: „auf kleinen screens seh ich hier noch Überlappungen mit Text?“). reg.texte (seite.js ART.mig.region): Zeilen der Texte in Bühnenpixeln mit
  // ihrem Halt, gemessen. Steht ein Gerät waagerecht unter einer Zeile (Röhrenmonitor: alle Texte, er steht von Anfang an; Flachbildschirm: die Texte ab alt, sein Gerüst kommt mit der Fahrt
  // zu ihm) und reicht seine Oberkante näher als luft an sie heran, rückt die Oberkante des Ausschnitts um den Fehlbetrag hinunter und die Kamera wird neu eingepasst (die Geräte werden
  // dabei etwas kleiner), bis nichts mehr überlappt. In großen Fenstern bleibt alles, wie es war.
  const umriss = P => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { const [a, b] = cam.px(...p); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } return { x0, y0, x1, y1 }; };
  const flachBox = () => { const P = []; for (const x of [G.XN - G.SW / 2, G.XN + G.SW / 2]) P.push([x, G.hoeheOben + .1, G.ZFB - G.zurueck], [x, 0, G.ZFB + G.NH + .05]); return umriss(P); };
  // Fehlbetrag (px), um den die Oberkante des Umrisses b unter die Zeilen Z (Abstand L) muss
  const fehlt = (b, Z, L) => {
    let n = 0;
    for (const z of Z) if (z.y0 < b.y1 && z.x1 + L > b.x0 && z.x0 - L < b.x1) n = Math.max(n, z.y1 + L - b.y0);
    return n;
  };
  // Reparaturrunde 5 (M2, Muss; Befund Schlussdurchsicht 2: bei 1920 × 1080 klappte im Anlauf die rechte Seitenwand schräg nach rechts oben über die Sätze des Vorspanns): beim Aufklappen
  // stehen die Wände weit über den Umriss des stehenden Geräts hinaus (die Seitenwände liegen zuerst flach nach außen und schwenken hoch; frei() prüft nur das stehende Gerät). Gemessen wird
  // darum jede Wand in Lagen über das ganze Aufklappen (b BZ.satz … BZ.vorspann, aus dem Faltmodell selbst, mit dem Überschwingen der Mechanik): ihr Viereck im Bild gegen jede Zeile des
  // Vorspanns (Abstand luft, wie frei). Reicht eine Lage an eine Zeile heran, steht das Bild in dieser Lage um den Fehlbetrag tiefer (Bildausschnitt wie fokus, nur senkrecht; die Linie baut
  // seite.js ART.mig.vorher mit, die Schiene bleibt). Von hinten her als größter noch kommender Fehlbetrag gerechnet: das Bild steht vom Anfang des Anlaufs an so tief wie nötig und steigt,
  // während das Gerät sich aufrichtet, stufenlos an seinen Ort (am Ende des Aufklappens 0, dort hält frei() das stehende Gerät unter der Schrift). So bleibt es so groß wie vorher; wo
  // nichts überlappt (1440, 2560, …), ändert sich nichts. Nur Breitbild (am Handy steht der Text unter dem Feld).
  const WAENDE = [[m.crt.fr, m.crt.W, m.crt.hf], [m.crt.bk, m.crt.W, m.crt.hb], [m.crt.lf, m.crt.D, m.crt.hb, m.crt.hf], [m.crt.rt, m.crt.D, m.crt.hb, m.crt.hf], [m.crt.top, m.crt.W, m.crt.topL]]
    .filter(w => w[0] && w[0].uv).map(([nd, a, b, c]) => ({ nd, uv: [[0, 0], [a, 0], [a, b], [0, c === undefined ? b : c]].map(q => nd.uv(q[0], q[1])) }));
  const AUF = [BZ.satz, BZ.vorspann], AUF_N = 48;
  // Vierecke aller Wände je Lage des Aufklappens (Modellkoordinaten; einmal gerechnet, danach nur noch projiziert)
  let aufLagen = null;
  const aufMessen = () => {
    const MO = k.modell; if (!MO || !MO.update) return [];
    const st = K.szT; K.szT = 0;                                          // Aufbau, nicht Zerfall (modelle-migration.js uJetzt)
    const L = [];
    for (let i = 0; i <= AUF_N; i++) {
      MO.update(AUF[0] + (AUF[1] - AUF[0]) * i / AUF_N, 0);
      L.push(WAENDE.map(w => { const M = w.nd.M, y = w.nd.lvl * EPS_F; return w.uv.map(([x, z]) => [M[0] * x + M[1] * y + M[2] * z + M[3], M[4] * x + M[5] * y + M[6] * z + M[7], M[8] * x + M[9] * y + M[10] * z + M[11]]); }));
    }
    K.szT = st; MO.update(-1, 0);                                         // Zwischenstand verwerfen (das nächste Zeichnen rechnet seinen Zustand neu)
    return L;
  };
  // oberster und unterster Bildpunkt eines Vielecks im senkrechten Streifen x0 … x1; null, wenn es den Streifen nicht berührt
  const imStreifen = (P, x0, x1) => {
    let lo = Infinity, hi = -Infinity;
    const nimm = y => { lo = Math.min(lo, y); hi = Math.max(hi, y); };
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      if (a[0] >= x0 && a[0] <= x1) nimm(a[1]);
      for (const x of [x0, x1]) if ((a[0] - x) * (b[0] - x) < 0) nimm(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]));
    }
    return lo === Infinity ? null : [lo, hi];
  };
  // Stützstellen [b, Versatz px] des Anlaufs (passen); leer = kein Versatz
  let AUFV = [];
  const aufRechnen = (Z, L) => {
    AUFV = [];
    if (!Z.length) return;
    if (!aufLagen) aufLagen = aufMessen();
    const n = aufLagen.map(Q => {
      const PP = Q.map(P => P.map(p => cam.px(...p)));
      let v = 0;
      for (let it = 0; it < 8; it++) {                                    // tiefer gesetzt, darf es keine Zeile darunter treffen: nachrechnen
        let mm = 0;
        for (const P of PP) for (const z of Z) { const s = imStreifen(P, z.x0 - L, z.x1 + L); if (s && s[1] + v > z.y0) mm = Math.max(mm, z.y1 + L - (s[0] + v)); }
        if (mm < .5) break; v += mm;
      }
      return v;
    });
    // Hülle: vor einer Lage mit Fehlbetrag steht das Bild mindestens so tief, danach steigt es weich (smoothstep) bis zum Ende des Aufklappens an seinen Ort. Ohne die Hülle stiege es in den
    // wenigen Lagen, in denen die Seitenwand schräg steht, sprunghaft (bei 1920 rund 160 px auf 50 px Scrollweg)
    if (Math.max(...n) < .5) return;
    const N = n.length - 1, S = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    AUFV = n.map((_, j) => [AUF[0] + (AUF[1] - AUF[0]) * j / AUF_N, Math.max(...n.map((v, i) => i >= j || i === N ? v : v * S((N - j) / (N - i))))]);
  };
  const aufBei = t => {
    if (!AUFV.length) return 0;
    const b = bVon(t), A = AUFV;
    if (b <= A[0][0]) return A[0][1];
    if (b >= A[A.length - 1][0]) return A[A.length - 1][1];
    const i = Math.min(A.length - 2, Math.floor((b - A[0][0]) / (A[1][0] - A[0][0]))), u = (b - A[i][0]) / (A[i + 1][0] - A[i][0]);
    return A[i][1] + (A[i + 1][1] - A[i][1]) * u;
  };
  // Bildausschnitt zur Zeit t: Fokus (Halt alt) und Versatz im Anlauf (aufBei) zusammen; null = ganzes Bild an seinem Ort
  const bildBei = t => { const g = FK ? fokusBei(t) : null, v = aufBei(t); if (!v) return g; const q = g || { k: 1, x: 0, y: 0 }; return { ...q, y: q.y + v }; };
  // Hebung (lage.js MIG.hebung): das Gerüst des Flachbildschirms (Haarlinien des fertigen Geräts, feste Lage im Raum) blendet aus, solange die Geräte rücken; sonst stünden seine Striche am alten Platz
  const gerGl = k.group.children.find(o => o.isLineSegments && k.modell && o.geometry === k.modell.geoG);
  const gerFaden = t => {
    if (!gerGl || narrow) return;
    const mt = gerGl.material, U = mt.uniforms.uLin.value; if (mt.userData.lin0 === undefined) mt.userData.lin0 = U.x;
    U.x = mt.userData.lin0 * (1 - migHebung(t));
  };
  let QB = null;                                                          // Umriss des Röhrenmonitors im ungezoomten Bild (passen; beim Zeichnen steht der Bildausschnitt des letzten Bildes in der Kamera)
  function frei(W, H, reg) {
    cam.passen(W, H, reg);
    const Z = !narrow && reg.texte ? reg.texte : [], ZL = reg.luft || 0;
    if (!Z.length) return;
    const ZN = Z.filter(z => z.halt !== "vorspann"), h0 = reg.y1 - reg.y0;
    let r = reg;
    for (let i = 0; i < 12; i++) {
      const n = Math.max(fehlt(roehreBox(), Z, ZL), fehlt(flachBox(), ZN, ZL));
      if (n < .5) break;
      const y0 = Math.min(r.y1 - h0 * .45, r.y0 + n + 1);
      if (y0 <= r.y0 + .1) break;
      r = { ...r, y0 }; cam.passen(W, H, r);
    }
  }
  return {
    fmt, G,
    passen(W, H, reg) {
      k.groesse(W, H); frei(W, H, reg); QB = roehreBox(); FK = narrow ? fokus(reg, .05, 2.4) : reg.nah ? fokus(reg.nah, MIG.fokus.rand, MIG.fokus.gross) : null;
      if (narrow && MIG.handy.fokus) Object.assign(FK, fokusSchirme(reg));
      aufRechnen(!narrow && reg.texte ? reg.texte.filter(z => z.halt === "vorspann") : [], reg.luft || 0);
    },
    // Bildausschnitt zur Zeit szT ({ k, x, y }; null ohne Fokus)
    fokusBei: t => bildBei(t),
    // Hebung der Geräte (0 … 1) zur Zeit szT; Handy 0 (seite.js ART.mig.vorher)
    hebungBei: t => narrow ? 0 : migHebung(t),
    // Kopf des Flachbildschirms (Bildschirm samt Rahmen) als Vieleck im ungezoomten Bild (Bühnenpixel): die Linie am Handy läuft hinter ihm durch (seite.js ERZ, Maske), weil der Flachbildschirm
    // dort vor der Bodenzeile des Röhrenmonitors steht
    flachKopf() {
      if (k.camera.view && k.camera.view.enabled) k.camera.clearViewOffset();
      const x0 = G.XN - G.SW / 2, x1 = G.XN + G.SW / 2, yu = G.NH + G.SL * Math.cos(G.LEAN), zu = G.ZFB - G.SL * Math.sin(G.LEAN);
      return [[x0, G.NH, G.ZFB], [x1, G.NH, G.ZFB], [x1, yu, zu], [x0, yu, zu]].map(p => cam.px(...p));
    },
    // Linie in Bühnenpixeln (im Bild nach dem Tron-Prinzip, tron2d): A (Schiene bei railX von oben, am Boden zum Stecker, senkrecht hinauf in den Stecker), B (rechts aus dem Röhrenmonitor
    // senkrecht hinunter, am Boden zum Flachbildschirm, senkrecht vor auf die Höhe des Fußes, in den Fuß), C (aus dem Fuß nach rechts bis exitX, hinunter). Ein- und Ausstieg am
    // Röhrenmonitor liegen weit auseinander (links hinein, rechts heraus), darum bleibt der Ausstieg ein eigenes Stück (D überbrückt sie, wenn der Monitor zerfällt).
    // g (optional, Breitbild): Bildausschnitt { k, x, y } – die Bildpunkte der Geräte werden damit abgebildet, die Schiene bei railX bleibt
    // t (szT, optional, Breitbild): Hebung der Geräte (lage.js MIG.hebung): Röhrenmonitor und Flachbildschirm stehen verschoben, die Linie dockt dort an (wegMig, u); ohne t Ruhelage
    // vz (optional, nur Handy, seite.js ART.mig weg): Ziel des Verbinders { x: rechte Schiene, y: Querung unter dem Text } im Rahmen der Kamera; C läuft dann hinaus, die rechte Schiene hinunter und quer zur Schiene
    weg(railX, exitX, r = 22, g = null, t = null, vz = null) {
      if (k.camera.view && k.camera.view.enabled) k.camera.clearViewOffset();      // Projektion ohne den Bildausschnitt des letzten Zeichnens (Aufruf je Bild aus seite.js ART.mig.vorher)
      const H = cam.H, T = g && Math.abs(g.k - 1) + Math.abs(g.x) + Math.abs(g.y) > 1e-4 ? g : null;
      const uH = !narrow && t !== null && t !== undefined ? migHebung(t) : 0, q0 = uH > 0 ? migPunkt(uH, "roehre", G, [G.X0 - 1, G.c0, G.zL]) : [G.X0 - 1, G.c0, G.zL];
      const yRow = cam.px(q0[0], G.c0, q0[2])[1];
      const xs = cam.aufEbeneZ(T ? (railX - T.x) / T.k : railX, yRow, q0[2]).x;
      const wg = tronWeg(wegMig(G, xs, uH, narrow), { r: .3 });
      if (wg.fehler && wg.fehler.length) console.warn("[gesamt] Weg der Linie (Migration):", wg.fehler);
      const WEG = wegPaket(wg), s = WEG.s, mk = wg.marken, pr = p => { const q = cam.px(...p); return T ? [T.x + T.k * q[0], T.y + T.k * q[1]] : q; };
      const bei = q => { let i = 1; while (i < s.length - 1 && s[i] < q) i++; const a = wg.pts[i - 1], b = wg.pts[i], u = (q - s[i - 1]) / Math.max(1e-9, s[i] - s[i - 1]); return a.map((v, j) => v + (b[j] - v) * u); };
      const TA = tron2d(WEG, pr, 0, mk.alt_in, r, { x0: railX + eckSatz(r) }), yA = pr(wg.pts[0])[1];
      const A = mitSchiene(railX, -6, yA, r, TA), da = TA ? TA.ende : [railX + eckSatz(r), yA];
      const TB = tron2d(WEG, pr, mk.alt_aus, mk.mit_in, r), B = TB ? TB.d : `M${f1(da[0])},${f1(da[1])}`, b0 = TB ? [TB.K[0].x, TB.K[0].y] : da;
      const p0 = pr(bei(mk.puls));
      // Handy (30.11.2026, dritter Anlauf, Verbinder rechts): vz = { x: rechte Schiene, y: Querung in der Lücke unter dem Text } im Rahmen der Kamera (seite.js verbZiel). C läuft aus dem Fuß geradeaus nach rechts
      // über den Fuß hinaus an die rechte Schiene, dort hinunter, quer nach links bis an die Schiene (railX) und an ihr hinunter (seite.js verbMarken); die Ecken mit dem Radius der Schiene der Seite
      const rv = HANDY.linie.radius;
      const C = `M${f1(p0[0])},${f1(p0[1])}` + (vz ? ecken(p0, [[vz.x, p0[1]], [vz.x, vz.y], [railX, vz.y], [railX, vz.y + 60]], [rv, rv, rv, 0])
        : ecken(p0, [[Math.max(exitX, p0[0] + 2 * r), p0[1]], [Math.max(exitX, p0[0] + 2 * r), H + 30]], r));
      const D = `M${f1(da[0])},${f1(da[1])}L${f1(b0[0])},${f1(b0[1])}`;
      return { A, B, C, D, docks: { alt: da, mit: TB ? TB.ende : da, aus: b0 }, exitX: Math.max(exitX, p0[0] + 2 * r) };
    },
    zeichne(szT, L) { const g = bildBei(szT); gerFaden(szT); k.zeichne(bVon(szT), szT, g ? { ...L, W: L.W * g.k, H: L.H * g.k, x: L.x + g.x, y: L.y + g.y } : L); },
    vorschau: k.vorschau,     // Vorschau-Linien des flach liegenden Flachbildschirms (seite.js ART.mig.vorschau, Runde 4)
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Shops ----------
// Die Kamera fährt: je Halt (laptop, palette, hallen, terrasse) eine frontale Kamera mit eigener Höhe el (lage.js SHOP.kamera), die die aufgebauten Modelle des Halts in den Ausschnitt einpasst
// (Lauflinie unten bündig, an allen Halten gleich hoch); dazwischen gleitet sie mit dem Scrollstand (ablauf.js SHOP_KAM). Weil sich das Bild bewegt, wird die rote Linie in der Bühne
// je Bild neu projiziert (linie(szT)): A Schiene von oben, auf der Lauflinie bis in den Knoten am Laptop; B weiter an Lieferschein und Palette vorbei bis in den Knoten am Tor der mittleren
// Halle; C weiter auf der Lauflinie zur Terrasse, vor die Treppe, rechts hinaus und hinunter. Runde 9 (23.11.2026): die Schiene gehört zur Welt (Bildpunkt des Anfangs des Weges, am Halt
// laptop genau die Schiene der Seite) und läuft mit dem Laptop links aus dem Bild, wenn die Kamera nach rechts fährt; A, B und C sind ein Strang ohne Stich (lage.js wegShop, SHOP.andock).
// Bildschirme (HTML-Wurzel dieser Szene) links ausblenden: von x0 px (ganz weg) bis x1 px (ganz da); x0 < 0 hebt die Maske auf (am Handy während der Kamerafahrten der Betreuung, lage.js BET.handy.maske;
// seite.js anpassen und maskeSetzen).
// Runde 2 (22.11.2026): als Klasse und Variablen statt inline, damit stil.css .bildschirme.maske die Spaltenblende (html.spalte, --sp-*) mit hineinrechnen kann
const bsMaske = K => (x0, x1) => { const r = K.__bsWurzel; if (!r) return; r.classList.toggle("maske", x0 >= 0); if (x0 >= 0) { r.style.setProperty("--mk-a", x0 + "px"); r.style.setProperty("--mk-b", x1 + "px"); } };
export async function shops({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "shops" }), K = k.K;
  const m = await (await modul("./modelle-shops.js")).modelle(K, fmt);
  await k.zeichnen(); k.fertig();
  const G = m.G, FIT = fassungShop(G), fov = SHOP.kamera.fov[fmt] * RAD, tv = Math.tan(fov / 2), HALTE = ["laptop", "palette", "hallen", "terrasse"];
  let W = 1, H = 1, KAM = null, WEG = null;
  // Pseudokamera (Erik, 25.11.2026, lage.js SHOP.dreh; nur Breitbild): ab dem Terrassenbau dreht sich die ganze Welt der Szene sparsam um die Senkrechte durch die Mitte von Haus und Terrasse (wie NW.dreh:
  // gleichmäßig am Scrollstand, weich an beiden Enden, vorwärts wie rückwärts). Gruppe und Linie rechnen dieselbe Drehung (dreh0 = Winkel zur Zeit t, drehP = Punkt der Welt in dieser Lage); die Kamera
  // des Halts terrasse ist auf Anfangs- und Endlage eingepasst. Davor steht alles still (Flug des Lieferscheins unberührt).
  const DS = narrow ? null : SHOP.dreh, DPX = (G.HX0 + G.HX1) / 2, DPZ = (G.ZH - G.HD + G.TZF) / 2;
  const dreh0 = t => { if (!DS) return 0; const t0 = SHOP_T[DS.von][0], t1 = SHOP_T[DS.bis][1], x = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); return DS.gier * RAD * x * x * (3 - 2 * x); };
  const drehP = (P, a) => { if (!a) return P; const c = Math.cos(a), s = Math.sin(a), dx = P[0] - DPX, dz = P[2] - DPZ; return [DPX + c * dx + s * dz, P[1], DPZ - s * dx + c * dz]; };
  if (DS) FIT.terrasse = [...FIT.terrasse, ...FIT.terrasse.map(p => drehP(p, DS.gier * RAD))];
  let aIst = 0;
  // Bildpunkt (Bühnenpixel) und Tiefe eines Punktes P für die Kamera c { T, L, el }
  const proj = (c, P) => {
    const se = Math.sin(c.el), ce = Math.cos(c.el), dx = P[0] - c.T[0], dy = P[1] - c.T[1] - c.L * se, dz = P[2] - c.T[2] - c.L * ce;
    const zc = -dy * se - dz * ce, yc = dy * ce - dz * se;
    return [W / 2 + dx / (zc * tv) * H / 2, H / 2 - yc / (zc * tv) * H / 2, zc];
  };
  // Kamera eines Halts: Abstand und Blickpunkt so, dass die Punkte den Ausschnitt füllen, unten bündig (Lauflinie auf reg.y1), waagerecht mittig; anker "mitte" (lage.js SHOP.kamera.anker, hallen):
  // senkrecht mittig im Ausschnitt statt unten bündig
  function einpassen(pts, elG, reg, anker) {
    const el = elG * RAD, c = { T: [0, 0, 0], L: 24, el };
    for (const i of [0, 1, 2]) c.T[i] = pts.reduce((a, p) => a + p[i], 0) / pts.length;
    for (let i = 0; i < 18; i++) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) { const [x, y] = proj(c, p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const s = Math.max((x1 - x0) / (reg.x1 - reg.x0), (y1 - y0) / (reg.y1 - reg.y0));
      c.L = Math.min(200, Math.max(4, c.L * s));
      const ppu = H / 2 / (c.L * tv), dx = (x0 + x1) / 2 - (reg.x0 + reg.x1) / 2, dy = anker === "mitte" ? (y0 + y1) / 2 - (reg.y0 + reg.y1) / 2 : y1 - reg.y1;
      c.T[0] += dx / ppu; c.T[1] -= dy / ppu * Math.cos(el); c.T[2] += dy / ppu * Math.sin(el);
    }
    return c;
  }
  // Kamera zur Zeit szT: zwischen zwei Halten gleiten Blickpunkt, Abstand und Höhe
  // Handy: im Vorspann (bis zum Schritt laptop) steht die Kamera auf Laptop und Handy allein (KAM.vorspann), im Schritt laptop gleitet sie auf den Halt laptop (SHOP.handy.vorspann: Anteile des Schritts)
  const vorspannW = t => { if (!narrow || !KAM.vorspann) return 0; const [t0, t1] = SHOP_T.laptop, [a, b] = SHOP.handy.vorspann, u = Math.min(1, Math.max(0, ((t - t0) / (t1 - t0) - a) / (b - a))); return 1 - u * u * (3 - 2 * u); };
  const kamBei = t => {
    const [a, b, u] = shopKamBei(t), A = KAM[a], B = KAM[b], c = { T: A.T.map((v, i) => v + (B.T[i] - v) * u), L: A.L + (B.L - A.L) * u, el: A.el + (B.el - A.el) * u }, w = vorspannW(t), V = KAM.vorspann;
    return w > 0 ? { T: c.T.map((v, i) => v + (V.T[i] - v) * w), L: c.L + (V.L - c.L) * w, el: c.el + (V.el - c.el) * w } : c;
  };
  // Punkt auf dem Weg (Bogenlänge) zur Zeit szT: Folge der Marken (ablauf.js SHOP_PUNKT)
  const punktBei = t => { if (!WEG) return 0; const P = SHOP_PUNKT.map(([tt, n]) => [tt, WEG.mk[n]]); return zeitVon(t, P); };
  const win = (t, [t0, d]) => Math.min(1, Math.max(0, (t - t0) / d));
  const RANDX = 160;                                                                 // rechts davon (px hinter dem Rand der Bühne) wird nichts gezeichnet: Pfade mit Koordinaten bis 7000 px zeichnet der Browser beim Wechsel der Dashmuster mit Resten
  const null0 = () => 0;
  let rail = 0, ausX = 0, rad = 22;
  // Kein Lieferschein über Text (Reparaturrunde 5, M1; Befund Schlussdurchsicht 2: bei 1700 × 850, 1366 × 768 und 1280 × 720 lag er am Ende des Halts palette über den Satzzeilen).
  // reg.texte (seite.js ART.shop.region): Zeilen der Texte in Bühnenpixeln mit ihrem Halt, gemessen. Umriss des stehenden Blatts bei x in der Größe k (wie lage.js scheinBox) für die Kamera c.
  //  1. An seinen Stationen (Halt laptop bei P2X, Halt palette bei P3X) steht er in der kleinen Größe SK0; reicht seine Oberkante näher als luft an eine Zeile seines Halts heran, rückt die
  //     Oberkante des Ausschnitts dieses Halts um den Fehlbetrag hinunter und die Kamera wird neu eingepasst (wie Migration frei; in großen Fenstern bleibt alles, wie es war).
  //  2. Auf der Fahrt zu den Hallen (an-hallen) steht der Text palette noch, die Kamera am Halt palette: der Lieferschein fährt mit dem Punkt nur so weit nach rechts, wie er unter der Schrift
  //     frei und hinter der wartenden Spitze der Linie bleibt (G.lsFrei, Weltkoordinate x; modelle-shops.js slipXZ), und rückt erst in der Kamerafahrt zu den Hallen an seinen Platz XT, wenn der Text ausgeblendet ist. Dort wächst er
  //     auch erst auf die volle Größe (SHOP.schein.gross).
  const scheinUm = (c, x, kk) => {
    const w = G.SW * kk / 2, hh = G.SHT2 * kk, zt = G.ZL - SHOP.schein.tief * kk - hh * Math.sin(G.KIPP);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const P of [[x - w, 0, G.ZL], [x + w, 0, G.ZL], [x - w, hh * Math.cos(G.KIPP), zt], [x + w, hh * Math.cos(G.KIPP), zt]]) { const [a, b] = proj(c, P); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    return { x0, y0, x1, y1 };
  };
  const fehlt = (b, Z, L) => { let n = 0; for (const z of Z) if (z.y0 < b.y1 && z.x1 + L > b.x0 && z.x0 - L < b.x1) n = Math.max(n, z.y1 + L - b.y0); return n; };
  function frei(reg) {
    G.lsFrei = Infinity;
    if (narrow || !reg.texte || !reg.texte.length) return;
    const L = reg.luft || 0, k0 = G.SK0, an = SHOP.kamera.anker || {};
    for (const [n, x] of [["laptop", G.P2X], ["palette", G.P3X]]) {
      const Z = reg.texte.filter(z => z.halt === n); if (!Z.length) continue;
      let r = reg[n] || reg; const h0 = r.y1 - r.y0;
      for (let i = 0; i < 12; i++) {
        const f = fehlt(scheinUm(KAM[n], x, k0), Z, L); if (f < .5) break;
        const y0 = Math.min(r.y1 - h0 * .45, r.y0 + f + 1); if (y0 <= r.y0 + .1) break;
        r = { ...r, y0 }; KAM[n] = einpassen(FIT[n], SHOP.kamera.el[n], r, an[n]);
      }
    }
    // frei bei x: keine Zeile näher als luft, und die Mitte (dort steht der Punkt) nicht rechts der Stelle, an der die Spitze der Linie im Bild wartet (reg.spitze, seite.js spitzeRand);
    // sonst stünde er vor dem Punkt unter der Textspalte
    const Z = reg.texte.filter(z => z.halt === "palette"), ok = x => fehlt(scheinUm(KAM.palette, x, k0), Z, L) < .5 && (reg.spitze === undefined || proj(KAM.palette, [x, 0, G.ZL])[0] <= reg.spitze);
    if (ok(G.XT)) return;
    let lo = G.P3X, hi = G.XT;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
    G.lsFrei = lo;
  }
  return {
    fmt, G,
    // Ausschnitt reg gilt für alle Halte; die Kamera jedes Halts wird darauf gerechnet
    // Ausschnitt reg gilt für alle Halte, außer der Halt hat einen eigenen (reg.hallen, seite.js ART.shop.region; Runde 2)
    passen(w, h, reg) { W = w; H = h; k.groesse(w, h); KAM = {}; for (const n of HALTE) KAM[n] = einpassen(FIT[n], SHOP.kamera.el[n], reg[n] || reg, SHOP.kamera.anker && SHOP.kamera.anker[n]); if (narrow) KAM.vorspann = einpassen(FIT.vorspann, SHOP.kamera.el.laptop, reg, SHOP.kamera.anker && SHOP.kamera.anker.laptop); frei(reg); },
    // Weg im Raum: beginnt auf der Lauflinie dort, wo die Schiene der Seite (railX) am Halt laptop im Bild steht. Ergebnis: Marken (Bogenlänge)
    weg(railX, exitX, r = 22) {
      rail = railX; ausX = exitX; rad = r;
      const c = KAM.laptop, se = Math.sin(c.el), ce = Math.cos(c.el), dy = G.c0 - c.T[1] - c.L * se, dz = G.ZL - c.T[2] - c.L * ce, zc = -dy * se - dz * ce;
      const xs = c.T[0] + (railX - W / 2) * zc * tv / (H / 2);
      const wg = tronWeg(wegShop(G, xs), { r: .3 });
      if (wg.fehler && wg.fehler.length) console.warn("[gesamt] Weg der Linie (Shops):", wg.fehler);
      wg.marken.laptop_aus = wg.marken.laptop; wg.marken.halle_aus = wg.marken.halle;        // ein Knoten je Gerät auf dem Strang: Ein- und Austritt sind dieselbe Stelle (ablauf.js SHOP_PLAN)
      WEG = wegPaket(wg);
      return { marken: WEG.mk };
    },
    // Linie für die Kamera zur Zeit szT, im Bild nach dem Tron-Prinzip (tron2d): Pfade A, B, C (SVG, Bühnenpixel), Länge von B und C bis zu einer Bogenlänge (C: bis zum Ende des Weges im Raum,
    // danach Ausgang in der Ebene des Bildes, lenC0 = Länge bis dorthin), Knoten (Laptop, Tor). A endet im Knoten am Laptop, B beginnt dort und endet im Knoten am Tor, C beginnt dort: ein Strang.
    // Die Schiene xR rückt wie der Bildpunkt des Anfangs des Weges (Welt; am Halt laptop steht sie an der Schiene der Seite): fährt die Kamera nach rechts, läuft sie mit allem anderen links hinaus. Links von −RANDX und rechts von W + RANDX wird
    // nichts gezeichnet (Pfade mit Koordinaten weit außerhalb zeichnet der Browser beim Wechsel der Dashmuster mit Resten).
    linie(t) {
      const c = kamBei(t);
      // Drehung (SHOP.dreh): die Welt steht im Winkel a; die Lauflinie hinter dem Tor der mittleren Halle (waagerechter Lauf bis vor die Treppe) liegt im Bild in EINER Zeile, der Zeile vor der Treppe
      // (tron2d nimmt die des Anfangsknotens, der sonst weit links in anderer Tiefe läge)
      // Reparatur 25.11.2026 (Rest-Durchsicht, 2560 × 1440, Halt terrasse-bau … an-haus: Diagonale links vom Tor der mittleren Halle, 16 px auf 220 px): die Zeile galt nur rechts vom Tor (x ≥ gate(1)); links davon kippte
      // die Bodenlinie mit der gedrehten Welt, zwei waagerechte Läufe mit verschiedener Zeile verband tron2d schräg. Jetzt liegt auch der Lauf links vom Tor in EINER Zeile, der vor dem Tor (yT, gerechnet an der Ecke vor dem Tor, dort
      // beginnt der Stich zum Torknoten); sichtbar wird das nur in breiten Fenstern, in denen die Halle während der Drehung noch im Bild steht
      const a = dreh0(t), pr0 = P => proj(c, drehP(P, a)), yD = a ? pr0([G.XHS, G.c0, G.ZL])[1] : 0, xT = G.gate(1), yT = a ? pr0([xT - SHOP.andock.tor, G.c0, G.ZL])[1] : 0;
      const pr = !a ? pr0 : P => { const q = pr0(P); return Math.abs(P[2] - G.ZL) < 1e-6 ? [q[0], P[0] >= xT ? yD : yT, q[2]] : q; };
      const r = rad, mk = WEG.mk, yA = pr(WEG.pts[0])[1], xR = rail + pr(WEG.pts[0])[0] - proj(KAM.laptop, WEG.pts[0])[0], x0 = xR + eckSatz(r), rand = { x0: -RANDX, x1: W + RANDX };
      const TA = tron2d(WEG, pr, 0, mk.laptop, r, { x0 }), kA = TA ? TA.ende : [x0, yA];
      const A = mitSchiene(xR, -6, yA, r, TA);
      const TB = tron2d(WEG, pr, mk.laptop, mk.halle, r, rand), kB = TB ? TB.ende : kA;
      const TC = tron2d(WEG, pr, mk.halle, mk.ende, r, rand), pe = TC ? TC.ende : kB, X = Math.max(ausX, pe[0] + 2 * r);
      // Ende des Weges weit rechts außerhalb des Bildes (Kamera am Laptop): gekappt, dann ohne Ausgang
      const C = (TC ? TC.d : `M${f1(pe[0])},${f1(pe[1])}`) + (TC && !TC.gekappt ? ecken(pe, [[X, pe[1]], [X, H + 30]], r) : "");
      // Reparatur R3 (23.11.2026, Befund „der Punkt springt am Ende von heraus zurück an den Bügel des Tors“): liegt der Punkt hinter dem gekappten Ende eines Stücks (rechts außerhalb des
      // Bildes), gilt die ganze Länge bis zum Schnitt (tron2d len gab dort die Länge bis zum vorletzten Knoten); imBild hält die Spitze dann am Rand
      const voll = T => s => s >= T.K[T.K.length - 1].s ? T.total : T.len(s);
      return { A, B: TB ? TB.d : `M${f1(kA[0])},${f1(kA[1])}`, C, lenB: TB ? voll(TB) : null0, lenC: TC ? voll(TC) : null0, lenC0: TC ? TC.total : 0, knoten: [kA, kB], exitX: X };
    },
    maske: bsMaske(K),
    vorschau: k.vorschau,     // Kamerafahrt: Vorschau-Linien zurück (seite.js fahrtAnteil)
    zeichne(t, L) {
      const c = kamBei(t), cam = k.camera, se = Math.sin(c.el), ce = Math.cos(c.el), da = dreh0(t);
      if (da !== aIst) { aIst = da; const co = Math.cos(da), si = Math.sin(da); k.group.rotation.y = da; k.group.position.set(DPX - (co * DPX + si * DPZ), 0, DPZ - (-si * DPX + co * DPZ)); }   // SHOP.dreh
      K.zs = { s: punktBei(t), mk: WEG && WEG.mk, haken: SHOP_HAKEN.map(w => win(t, w)), kam: shopKamBei(t) };
      cam.fov = fov / RAD; cam.position.set(c.T[0], c.T[1] + c.L * se, c.T[2] + c.L * ce); cam.lookAt(c.T[0], c.T[1], c.T[2]);
      k.zeichne(zeitVon(t, SHOP_B), t, L);
    },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Schnittstellen ----------
// Die Modelle stehen als ein Fries, rund zwei Fensterbreiten breit. EINE feste Kamera (frontal, lange Brennweite) ist auf ein gedachtes Bild von VW × H Bühnenpixeln gerechnet (VW = Bühnenbreite + D):
// das erste Brett mit dem Website-Bildschirm füllt den Ausschnitt (links und unten bündig). Das Bild liegt in zwei Lagen in der Bühne (lage(szT): Verschiebung x, y und Maßstab k, rein
// zweidimensional): Lage 1 (Halte geraete, erp) hebt das erste Brett so weit, dass es oben am Ausschnitt anliegt (lage.js SST.lage1.hoch), Lage 2 (wbg, login) zeigt das zweite Brett mittig
// in der vollen Höhe des Ausschnitts (eigener Maßstab, Bodenlinie wieder auf reg.y1). Zwischen erp und wbg gleitet das Bild von Lage 1 zu Lage 2 (ablauf.js SST_PAN): eine Fahrt seitlich
// durch den Raum, die Kamera zieht dabei ein wenig zurück. Bildausschnitt der Kamera und Ebene der Linie rücken gleich, der Weg der Linie im gedachten Bild bleibt daher fest: A Schiene
// von oben und links in den Fuß des Website-Bildschirms, B vorn hinaus auf die Bodenlinie, Halt vor der Warenwirtschaft, weiter links am Drehteller vorbei hinauf in den Fuß des Portals,
// C rechts hinaus vor die Login-Tafel, an die rechte Brettkante und in der Ebene des Bildes rechts hinaus und hinunter.
export async function schnittstellen({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "schnittstellen", tiefe: narrow ? SST.handy.tiefe : null, linien: narrow ? SST.handy.linien : null, rand: narrow ? HANDY.rechts : 0, randL: narrow ? [HANDY.linie.x + HANDY.schere.schiene, HANDY.linie.x + HANDY.schere.schiene + 14] : null }), K = k.K;
  const m = await (await modul("./modelle-schnittstellen.js")).modelle(K, fmt);
  await k.zeichnen(); k.fertig();
  const G = m.G, FIT = fassungSst(G), fov = SST.kamera.fov[fmt] * RAD, tv = Math.tan(fov / 2), el = SST.kamera.el * RAD, se = Math.sin(el), ce = Math.cos(el);
  let VW = 1, H = 1, D = 0, LG = [{ k: 1, x: 0, y: 0 }, { k: 1, x: 0, y: 0 }], FK = null, X1 = -1e9, X2 = 1e9;
  const c = { T: [0, 0, 0], L: 40 };
  const proj = P => {
    const dx = P[0] - c.T[0], dy = P[1] - c.T[1] - c.L * se, dz = P[2] - c.T[2] - c.L * ce, zc = -dy * se - dz * ce, yc = dy * ce - dz * se;
    return [VW / 2 + dx / (zc * tv) * H / 2, H / 2 - yc / (zc * tv) * H / 2, zc];
  };
  const box = P => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { const [x, y] = proj(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
  // Abstand und Blickpunkt: das erste Brett füllt den Ausschnitt; links bündig, unten bündig (Bodenlinie)
  function einpassen(reg) {
    for (const i of [0, 1, 2]) c.T[i] = FIT.g1.reduce((a, p) => a + p[i], 0) / FIT.g1.length;
    for (let i = 0; i < 20; i++) {
      const B1 = box(FIT.g1), s = Math.max((B1.y1 - B1.y0) / (reg.y1 - reg.y0), (B1.x1 - B1.x0) / (reg.x1 - reg.x0));
      c.L = Math.min(400, Math.max(4, c.L * s));
      const ppu = H / 2 / (c.L * tv), dx = B1.x0 - reg.x0, dy = B1.y1 - reg.y1;
      c.T[0] += dx / ppu; c.T[1] -= dy / ppu * ce; c.T[2] += dy / ppu * se;
    }
  }
  // Lage des Bildes zur Zeit szT: von Lage 1 nach Lage 2, weich (ablauf.js sstPan)
  const lageBei = t => {
    // Handy: Stationen des Bildausschnitts (ablauf.js SST_PLAN fok), das Bild gleitet nicht nur zum zweiten Brett, sondern fährt groß an den Motiven entlang
    if (FK) { const [fa, fb, fu] = sstFokusBei(t), A = FK[fa], B = FK[fb]; return { k: A.k + (B.k - A.k) * fu, x: A.x + (B.x - A.x) * fu, y: A.y + (B.y - A.y) * fu }; }
    const u = sstPan(t), [a, b] = LG; return { k: a.k + (b.k - a.k) * u, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
  };
  // Handy: Station = Ausschnitt der Weltbreite xa … xb (Einheiten) füllt die Breite des Feldes (höchstens kmax mal), die Höhe des Motivs ref (Weltpunkte) steht mittig im Feld. Bildpunkte aus proj() im gedachten Bild (Bühnenpixel bei Maßstab 1).
  const fokusSst = reg => {
    const rw = reg.x1 - reg.x0, cx = (reg.x0 + reg.x1) / 2, cy = (reg.y0 + reg.y1) / 2;
    const quad = (x0, x1, y1, z0, z1, ya = 0) => { const P = []; for (const x of [x0, x1]) for (const z of [z0, z1]) P.push([x, ya, z], [x, y1, z]); return P; };
    const st = (xa, xb, ref, kmax = 3.2, hoch = 0) => {
      const a = proj([xa, 0, G.FL]), b = proj([xb, 0, G.FL]), R = box(ref), px = (a[0] + b[0]) / 2;
      // hoch > 0: auch die Höhe des Motivs samt Bodenlinie passt ins Feld (die rote Linie läuft auf ihr von Gerät zu Gerät, seite.js ERZ), mit hoch px Rand oben und unten
      const kk = Math.min(kmax, rw / (b[0] - a[0]), hoch ? (reg.y1 - reg.y0 - 2 * hoch) / Math.max(1, R.y1 - R.y0) : Infinity);
      return { k: kk, x: cx - kk * px, y: cy - kk * (R.y0 + R.y1) / 2 };
    };
    const web = quad(G.M1X - G.M1W / 2, G.M1X + G.M1W / 2, G.M1TOP, -.15, G.FD), dev = i => quad(G.DEVX[i], G.DEVX[i] + G.DW, G.BH + G.DH + .45, -G.DD, G.FL, Math.min(0, G.c0));   // bis zur Bodenlinie vorn: die Linie (seite.js ERZ) läuft auf ihr von Gerät zu Gerät und soll im Bild stehen
    // Die Grenzen der Ausschnitte liegen in den Lücken zwischen den Modellen: nur Brett und Kabel werden angeschnitten, nie ein Gerät oder Bildschirm
    // geraete (Abnahme 20.11.2026): die drei Geräte rechts vom Website-Bildschirm füllen die Breite; in der Gesamtansicht alle (ganzes erstes Brett) waren die Geräte am Handy nur rund 50 px hoch,
    // der Halt geraete fährt darum von web an den Geräten entlang statt auf das ganze Brett hinauszuzoomen (ablauf.js SST_PLAN fok)
    return { web: st(G.M1X - G.M1W / 2 - .3, G.DEVX[0] + G.DW + .2, web), alle: st(G.M1X - G.M1W / 2 - .3, G.BX1 + .2, FIT.g1), erp: st(G.DEVX[1] + G.DW + .3, G.BX1 + .1, dev(2), 3.8, 8),
      // b2 (30.11.2026, Befund bei 768 und 820 breit: die Linie kam unten aus dem Rand des Feldes, ohne Anschluss an die Schiene): auch hier mit der Ecke der Bodenlinie vorn vor dem ersten
      // Brett, an der die Linie zum zweiten Brett hinaufsteigt (lage.js wegSst, XP), samt Rand; so mündet sie im Feld in die Schiene der Seite (seite.js schieneBis)
      geraete: st(G.DEVX[0] - .08, G.BX1 + .2, dev(1), 3.2, 8), b2: st(G.B2X0 - .2, G.B2X1 + .2, [...FIT.g2.filter(p => p[1] >= 0), [G.XP, G.c0, G.FL], [G.XP, G.c0, G.BZF + G.c0]], 3.2, 8),
      // Kamerafahrt je Gerät (01.12.2026, Eriks Wahl; Befund: Portal und Login-Tafel standen am Handy rund 55 px breit): wbg = Portal samt ganzem Drehteller (das Ereignis des Halts), login = die
      // Login-Tafel; jeweils mit Boden und Bodenlinie davor (die Linie läuft dort von Gerät zu Gerät, seite.js ERZ), höchstens um 4,5 vergrößert (ablauf.js SST_PLAN fok)
      wbg: st(G.M2X - G.M2W / 2 - .3, G.TX + G.TR + .3, quad(G.M2X - G.M2W / 2, G.TX + G.TR, G.M2TOP, G.ZR - .45, SST.drehteller + G.TR, Math.min(0, G.c0)), 4.5, 8),
      login: st(G.LGX - G.LBW / 2 - .7, Math.min(G.LGX + G.LBW / 2 + .3, G.B2X1 + .2), quad(G.LGX - G.LBW / 2, G.LGX + G.LBW / 2, G.BH + G.LBH, G.ZL - .05, -1.6, Math.min(0, G.c0)), 4.5, 8) };
  };
  const cam = k.camera;
  return {
    fmt, G,
    // reg: Ausschnitt der Bühne (w × h) für das erste Brett; reg.aus: rechte Grenze für das zweite Brett (vor dem Ausgang der Linie)
    passen(w, h, reg) {
      H = h; VW = w; D = 0;
      for (let it = 0; it < 4; it++) {
        einpassen(reg);
        const B1 = box(FIT.g1), B2 = box(FIT.g2);
        // das gedachte Bild reicht bis hinter das zweite Brett (dessen Mitte liegt dann in der Mitte des Fensters)
        const Dn = Math.max(0, (B2.x0 + B2.x1) / 2 - w / 2, B1.x1 + 14);
        VW += Dn - D; D = Dn;
      }
      einpassen(reg);
      FK = narrow ? fokusSst(reg) : null;
      k.groesse(VW, h);
      cam.fov = fov / RAD; cam.position.set(c.T[0], c.T[1] + c.L * se, c.T[2] + c.L * ce); cam.lookAt(c.T[0], c.T[1], c.T[2]); cam.updateProjectionMatrix();
      // Lage 1: erstes Brett oben an den Ausschnitt (höchstens SST.lage1.hoch der Höhe); Lage 2: zweites Brett in die Höhe des Ausschnitts, mittig im Fenster, vor dem Ausgang
      const B1 = box(FIT.g1), B2 = box(FIT.g2), aus = reg.aus || reg.x1;
      const U = Math.max(0, Math.min(B1.y0 - reg.y0 - SST.lage1.luft, SST.lage1.hoch * h));
      const k2 = Math.min(SST.lage2.max, (reg.y1 - reg.y0) / (B2.y1 - B2.y0), (aus - reg.x0) / (B2.x1 - B2.x0));
      LG = [{ k: 1, x: 0, y: -U }, { k: k2, x: Math.min(w / 2 - k2 * (B2.x0 + B2.x1) / 2, aus - k2 * B2.x1), y: reg.y1 - k2 * B2.y1 }];
      X1 = B1.x1; X2 = B2.x0;
    },
    get D() { return D; },
    // rechte Kante des ersten und linke Kante des zweiten Bretts im gedachten Bild (Runde 6: seite.js ART.sst.maske richtet daran die Blende im Pan aus)
    get b1x1() { return X1; },
    get b2x0() { return X2; },
    // Lage des Bildes (Verschiebung, Maßstab) zur Zeit szT; lagen: beide Lagen (seite.js setzt die Texte unter die Bodenlinie ihrer Lage)
    lage: lageBei,
    // Anteil der Verschiebung (0 … 1, weich) zur Zeit szT (Reparaturrunde 5: der Punkt fährt im Takt des Bildes zum Portal, seite.js ART.sst strecken)
    panU: t => sstPan(t),
    get lagen() { return LG; },
    // Linie im gedachten Bild: railX, exitX in Seitenpixeln der Bühne (exitX gilt nach der Verschiebung, im gedachten Bild also exitX + D). Ergebnis: Pfade A, B, C, Längen bis zu den Halten
    // erp (auf B) und login (auf C), Knoten (Fuß Website, erp, Fuß Portal, login), Schilder der Geräte (Bildpunkte, Zeit in b)
    // an (nur Handy, seite.js ART.sst weg): Anfang der Schiene { x, y } im gedachten Bild und Radius r ihrer Ecke, so dass sie im Bildausschnitt des Anlaufs auf der Schiene der Seite steht
    // vz (optional, nur Handy, seite.js ART.sst weg): Ziel des Verbinders { x: rechte Schiene, y: Querung unter dem Text } im Rahmen der Kamera (Fenster der Bühne); C wird damit im Bildausschnitt b2 zum Verbinder
    weg(railX, exitX, r = 22, an = null, vz = null) {
      // railX, exitX und Ober- und Unterkante der Bühne im gedachten Bild: die Schiene gilt in Lage 1, der Ausgang in Lage 2
      const [L1, L2] = LG, rail = an ? an.x : (railX - L1.x) / L1.k, oben = an ? an.y : (-6 - L1.y) / L1.k, unten = (H + 30 - L2.y) / L2.k, ausX = (exitX - L2.x) / L2.k;
      railX = rail;
      const dy = G.c0 - c.T[1] - c.L * se, dz = G.FD / 2 - c.T[2] - c.L * ce, zc = -dy * se - dz * ce;
      const xs = c.T[0] + (railX - VW / 2) * zc * tv / (H / 2);
      const wg = tronWeg(wegSst(G, xs), { r: .3 });
      if (wg.fehler && wg.fehler.length) console.warn("[gesamt] Weg der Linie (Schnittstellen):", wg.fehler);
      // im Bild nach dem Tron-Prinzip (tron2d): A Schiene und waagerecht in den Fuß des Website-Bildschirms; B kommt aus demselben Knoten senkrecht hinunter auf die Bodenlinie (ein Knoten je Gerät),
      // Halt erp, senkrecht hinauf auf das zweite Brett, waagerecht in den Fuß des Portals; C aus dem Portal rechts heraus (Ausstieg weit vom Einstieg, eigenes Stück), Halt login, Brettkante, Ausgang
      const WEG = wegPaket(wg), mk = wg.marken, pr = p => proj(p), yA = pr(wg.pts[0])[1];
      // Andocken (Runde 9, 23.11.2026, lage.js SST Verschiebung): A läuft auf der Zeile einen Radius über der linken vorderen Ecke des Fußes heran und biegt im Viertelkreis hinunter in den Knoten
      // an dieser Ecke; B geht aus ihm geradeaus weiter hinunter auf die Bodenlinie (vorher kam A waagerecht in den Knoten und B knickte darin rechtwinklig ab)
      const TA = tron2d(WEG, pr, 0, mk.m1_in, r, { x0: railX + eckSatz(r) }), kx = TA ? TA.ende[0] : railX + 2 * eckSatz(r), yK = pr([G.M1X - G.FW / 2, G.c0, G.FD])[1], yR = Math.min(yK - eckSatz(r), yA), kA = [kx, yK];
      const A = `M${f1(railX)},${f1(oben)}` + ecken([railX, oben], [[railX, yR], [kx, yR], [kx, yK]], an && an.r ? [an.r, r, r] : r);
      const TB = tron2d(WEG, pr, mk.m1_aus, mk.m2_in, r, { start: kA }), kB = TB ? TB.ende : kA;
      // Handy (30.11.2026, dritter Anlauf, Verbinder rechts): im Bildausschnitt b2 (der bis zum Ende steht) liegt das Brett über den Fensterrand hinaus, die Brettkante ist nicht im Bild. C läuft darum vom Halt login
      // nach rechts über den Fensterrand hinaus an die rechte Schiene (vz.x: Fenster der Bühne, hier in Pixel des gedachten Bildes umgerechnet), dort hinunter bis unter den Text (vz.y), quer nach links bis an die Schiene
      // der Seite (xr: ihre Lage im gedachten Bild, im Ausschnitt b2) und an ihr hinunter (seite.js verbMarken). Rechte Schiene und Querung liegen im Papier, nicht im Bild (die Szene schneidet sie nicht)
      const kb = narrow && FK ? FK.b2 : null, kc = kb ? kb.k : L2.k;
      const TC = tron2d(WEG, pr, mk.m2_aus, kb ? mk.login : mk.ende, r / kc), pe = TC ? TC.ende : kB;
      let X = Math.max(ausX, pe[0] + 2 * r / L2.k), C, xr = null;
      if (kb) xr = (HANDY.linie.x - kb.x) / kc;
      if (kb && vz) {
        const rv = HANDY.linie.radius / kc, yq = (vz.y - kb.y) / kc;
        X = Math.max((vz.x - kb.x) / kc, pe[0] + 2.2 * eckSatz(rv));
        C = (TC ? TC.d : `M${f1(pe[0])},${f1(pe[1])}`) + ecken(pe, [[X, pe[1]], [X, yq], [xr, yq], [xr, yq + 60 / kc]], [rv, rv, rv, 0]);
      } else if (kb) { X = pe[0] + 2.2 * eckSatz(r / kc); C = (TC ? TC.d : `M${f1(pe[0])},${f1(pe[1])}`) + ecken(pe, [[X, pe[1]], [X, pe[1] + 40 / kc]], r / kc); }
      else C = (TC ? TC.d : `M${f1(pe[0])},${f1(pe[1])}`) + ecken(pe, [[X, pe[1]], [X, unten]], r / L2.k);
      const schilder = m.schilder.map(q => { const [x, y] = proj(q.p); return { text: q.text, x, y, on: q.on }; });
      return { A, B: TB ? TB.d : `M${f1(kA[0])},${f1(kA[1])}`, C, lErp: TB ? TB.len(mk.erp) : 0, lLogin: TC ? TC.len(mk.login) : 0, xr,
        knoten: [kA, TB ? TB.at(mk.erp) : kA, kB, TC ? TC.at(mk.login) : pe], schilder, exitX: L2.x + L2.k * X };
    },
    bAt: t => zeitVon(t, SST_B),
    zeichne(t, L) { const g = lageBei(t); k.zeichne(zeitVon(t, SST_B), t, { ...L, W: VW * g.k, H: L.H * g.k, x: L.x + g.x, y: L.y + g.y }); },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Gestaltung ----------
// Feste Kamera, frontal (lage.js GES.kamera): Staffelei und Baum im Ausschnitt, unten bündig (Bodenlinie vor den Füßen auf reg.y1). b = Bauzustand (ablauf.js GES_BZ, seite.js rechnet ihn
// aus dem Scrollstand). Die Linie baut seite.js (ART.ges) aus punkte(): Bodenlinie vor den Füßen, Enden und Höhe der Ablage, die vier Halte auf der Ablage (Bühnenpixel).
export async function gestaltung({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "gestaltung" });
  const m = await (await modul("./modelle-gestaltung.js")).modelle(k.K, fmt);
  await k.zeichnen(); k.fertig();
  const G = m.G;
  const cam = kamera(k.camera, GES.kamera, fmt, fassungGes(G), [(G.XT - G.SW / 2) / 2, G.RY / 2, .5]);
  return {
    fmt, G,
    passen(W, H, reg) { k.groesse(W, H); cam.passen(W, H, { ...reg, anker: "unten" }); },
    punkte() {
      const ab = x => cam.px(x, G.yL, G.zL);
      return { boden: cam.px(G.xL, 0, G.zF)[1], xL: ab(G.xL)[0], xR: ab(G.xR)[0], yAb: ab(0)[1], docks: G.docks.map(x => ab(x)[0]) };
    },
    // Pseudokamera (lage.js GES.dreh): beim Anrücken steht das Modell leicht gedreht und dreht sich bis b = bis in die Frontalansicht (Drehachse senkrecht durch x, z); danach fest
    zeichne(b, L) {
      const D = GES.dreh, u = Math.min(1, Math.max(0, b / D.bis)), a = D.winkel * RAD * (1 - u * u * (3 - 2 * u)), c = Math.cos(a), s = Math.sin(a), g = k.group;
      if (g.rotation.y !== a) { g.rotation.y = a; g.position.set(D.x - (c * D.x + s * D.z), 0, D.z - (-s * D.x + c * D.z)); }
      k.zeichne(b, 0, L);
    },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Betreuung ----------
// Die Kamera fährt wie bei Shops von Halt zu Halt (titel: Bildschirm, uhr, kalender, beleg: die drei Schildchen), je Halt eine frontale Kamera mit eigener Höhe el (lage.js BET.kamera), die das Motiv
// des Halts in seinen Ausschnitt einpasst (reg[halt]; Bodenlinie unten bündig, an allen Halten gleich hoch); dazwischen gleitet sie mit dem Scrollstand (ablauf.js BET_KAM). Die rote Linie in der
// Bühne wird je Bild neu projiziert (linie(szT)): A Schiene von oben, auf der Bodenlinie bis in den Knoten am Fuß des Bildschirms; B von dort bis in den Knoten am Fuß der Uhr; C weiter bis
// in den am Kalender; D vor die Mitte der Schildchen; E rechts hinaus und hinunter. Ein Strang: je Fuß ein Bügel mit dem Knoten an der Vorderkante (lage.js wegBet), der Punkt sitzt sichtbar darin.
// Runde 9 (23.11.2026): die Schiene steht am Bildpunkt des Anfangs des Weges (Welt) und läuft bei den Kamerafahrten mit den Motiven links aus dem Bild (wie Shops).
export async function betreuung({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "betreuung" }), K = k.K;
  const m = await (await modul("./modelle-betreuung.js")).modelle(K, fmt);
  await k.zeichnen(); k.fertig();
  const G = m.G, FIT = fassungBet(G), fov = BET.kamera.fov[fmt] * RAD, tv = Math.tan(fov / 2), HALTE = ["titel", "uhr", "kalender", "beleg"];
  let W = 1, H = 1, KAM = null, WEG = null;
  // Pseudokamera (Erik, 25.11.2026, lage.js BET.dreh; nur Breitbild; Muster shops): von der Kamerafahrt zur Uhr bis zum Ende des Halts kalender dreht sich die ganze Welt der Szene gleichmäßig (weich an beiden
  // Enden, am Scrollstand, vorwärts wie rückwärts) um die Senkrechte durch die Mitte zwischen Uhr und Kalender, danach bleibt sie in der Endlage stehen (Fahrt zum Beleg, Halt beleg, Ausgang). Gruppe, Linie und
  // die Namen der Belege rechnen dieselbe Drehung (dreh0 = Winkel zur Zeit t, drehP = Punkt der Welt in dieser Lage); die Kamera jedes Halts ist auf alle Lagen eingepasst, die dort vorkommen.
  const DB = narrow ? null : BET.dreh, DPX = (G.CX0 + G.CLK.W / 2 + G.KX0 + G.CW / 2) / 2, DPZ = G.ZF - .5;
  const dreh0 = t => { if (!DB) return 0; const t0 = BET_T[DB.von][0], t1 = BET_T[DB.bis][1], x = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); return DB.gier * RAD * x * x * (3 - 2 * x); };
  const drehP = (P, a) => { if (!a) return P; const c = Math.cos(a), s = Math.sin(a), dx = P[0] - DPX, dz = P[2] - DPZ; return [DPX + c * dx + s * dz, P[1], DPZ - s * dx + c * dz]; };
  const aEnde = dreh0(Infinity);
  // Lagen der Drehung, die an einem Halt vorkommen (Winkel am Anfang und Ende seiner Zeit)
  const LAGEN = { titel: [0], uhr: [0, dreh0(BET_T.uhr[1])], kalender: [dreh0(BET_T.kalender[0]), aEnde], beleg: [aEnde] };
  let aIst = 0;
  // Bildpunkt (Bühnenpixel) und Tiefe eines Punktes P für die Kamera c { T, L, el } (wie shops)
  const proj = (c, P) => {
    const se = Math.sin(c.el), ce = Math.cos(c.el), dx = P[0] - c.T[0], dy = P[1] - c.T[1] - c.L * se, dz = P[2] - c.T[2] - c.L * ce;
    const zc = -dy * se - dz * ce, yc = dy * ce - dz * se;
    return [W / 2 + dx / (zc * tv) * H / 2, H / 2 - yc / (zc * tv) * H / 2, zc];
  };
  // Kamera eines Halts: Punkte füllen den Ausschnitt, unten bündig (Bodenlinie auf reg.y1), waagerecht mittig (wie shops)
  function einpassen(pts, elG, reg) {
    const el = elG * RAD, c = { T: [0, 0, 0], L: 24, el };
    for (const i of [0, 1, 2]) c.T[i] = pts.reduce((a, p) => a + p[i], 0) / pts.length;
    for (let i = 0; i < 18; i++) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) { const [x, y] = proj(c, p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const s = Math.max((x1 - x0) / (reg.x1 - reg.x0), (y1 - y0) / (reg.y1 - reg.y0));
      c.L = Math.min(200, Math.max(4, c.L * s));
      const ppu = H / 2 / (c.L * tv), dx = (x0 + x1) / 2 - (reg.x0 + reg.x1) / 2, dy = y1 - reg.y1;
      c.T[0] += dx / ppu; c.T[1] -= dy / ppu * Math.cos(el); c.T[2] += dy / ppu * Math.sin(el);
    }
    return c;
  }
  // Polish P4 (23.11.2026, Vorgriff): die Kamera eilt bei der Fahrt voraus (lage.js BET.fahrt.vorgriff) – das neue Motiv kommt früh ins Bild, sie setzt sich zuletzt sanft an; immer vorwärts (monoton)
  const VG = (BET.fahrt && BET.fahrt.vorgriff) || 1;
  // Polish R2 (Restpunkt „in den ersten 30 % jeder Fahrt nur das alte Motiv und rechts Leere“): die Kamera holt in der Fahrt aus (Abstand bis · (1 + zurueck) in der Mitte, sin-förmig),
  // so stehen altes und neues Motiv in der Mitte der Fahrt zugleich im Bild; an den Halten unverändert
  const ZU = (BET.fahrt && BET.fahrt.zurueck) || 0;
  const kamBei = t => { const [a, b, u0] = betKamBei(t), A = KAM[a], B = KAM[b], u = a === b ? u0 : 1 - (1 - u0) ** VG, aus = a === b ? 1 : 1 + ZU * Math.sin(Math.PI * u0); return { T: A.T.map((v, i) => v + (B.T[i] - v) * u), L: (A.L + (B.L - A.L) * u) * aus, el: A.el + (B.el - A.el) * u }; };
  const null0 = () => 0, RANDX = 160;                                                 // links davon (px vor der Bühne) wird nichts gezeichnet (wie shops)
  let rail = 0, ausX = 0, rad = 22;
  return {
    fmt, G,
    // reg: Ausschnitt je Halt (reg.titel …) oder einer für alle (hochkant)
    passen(w, h, reg) { W = w; H = h; k.groesse(w, h); KAM = {}; for (const n of HALTE) KAM[n] = einpassen(DB ? [...new Set(LAGEN[n])].flatMap(a => FIT[n].map(p => drehP(p, a))) : FIT[n], BET.kamera.el[n], reg[n] || reg); },
    // Weg im Raum: beginnt auf der Bodenlinie dort, wo die Schiene der Seite (railX) am Halt titel im Bild steht (höchstens eine Einheit vor dem ersten Stecker)
    weg(railX, exitX, r = 22) {
      rail = railX; ausX = exitX; rad = r;
      const c = KAM.titel, se = Math.sin(c.el), ce = Math.cos(c.el), dy = G.c0 - c.T[1] - c.L * se, dz = G.ZL - c.T[2] - c.L * ce, zc = -dy * se - dz * ce;
      const xs = Math.min(c.T[0] + (railX - W / 2) * zc * tv / (H / 2), G.MX - BET.linie.stecker - 1);
      const wg = tronWeg(wegBet(G, xs), { r: .3 });
      if (wg.fehler && wg.fehler.length) console.warn("[gesamt] Weg der Linie (Betreuung):", wg.fehler);
      for (const n of ["monitor", "uhr", "kal"]) wg.marken[n + "_aus"] = wg.marken[n + "_in"];   // ein Knoten je Gerät auf dem Strang (ablauf.js BET_PLAN)
      WEG = wegPaket(wg);
      return { marken: WEG.mk };
    },
    // Linie für die Kamera zur Zeit szT, im Bild nach dem Tron-Prinzip (tron2d): Pfade A … E (SVG, Bühnenpixel), Längenfunktionen der Stücke B, C, D (Bogenlänge → px), Knoten (Fuß von Bildschirm,
    // Uhr, Kalender), Ausgang. Jedes Stück beginnt im Knoten, in dem das vorige endet (ein Strang). Die Schiene xR rückt wie der Bildpunkt des Anfangs des Weges (am Halt titel an der Schiene der
    // Seite); links von −RANDX wird nichts gezeichnet.
    linie(t) {
      const c = kamBei(t), a = dreh0(t), r = rad, mk = WEG.mk, pr = P => proj(c, drehP(P, a)), yA = pr(WEG.pts[0])[1], xR = rail + pr(WEG.pts[0])[0] - proj(KAM.titel, WEG.pts[0])[0], x0 = xR + eckSatz(r), rand = { x0: -RANDX };
      const TA = tron2d(WEG, pr, 0, mk.monitor_in, r, { x0 }), kA = TA ? TA.ende : [x0, yA];
      const A = mitSchiene(xR, -6, yA, r, TA);
      const TB = tron2d(WEG, pr, mk.monitor_in, mk.uhr_in, r, rand), kB = TB ? TB.ende : kA;
      const TC = tron2d(WEG, pr, mk.uhr_in, mk.kal_in, r, rand), kC = TC ? TC.ende : kB;
      const TD = tron2d(WEG, pr, mk.kal_in, mk.beleg, r, rand), kD = TD ? TD.ende : kC;
      // Ausgang (Polish R2, A6/B2): ist ausX kleiner als das Ende des Weges im Raum (seite.js AUS_NAH), biegt E zwei Radien hinter dem Halt beleg hinunter, statt dem Weg bis an den Rand zu folgen
      const TE = ausX < kD[0] + 2 * r ? null : tron2d(WEG, pr, mk.beleg, mk.ende, r, rand), pe = TE ? TE.ende : kD, X = Math.max(ausX, pe[0] + 2 * r);
      const M0 = p => `M${f1(p[0])},${f1(p[1])}`;
      const E = (TE ? TE.d : M0(pe)) + ecken(pe, [[X, pe[1]], [X, H + 30]], r);
      return { A, B: TB ? TB.d : M0(kA), C: TC ? TC.d : M0(kB), D: TD ? TD.d : M0(kC), E, len: [null, TB ? TB.len : null0, TC ? TC.len : null0, TD ? TD.len : null0, null], knoten: [kA, kB, kC], exitX: X };
    },
    // Lage der Namen der Belege im Bild am Halt beleg (die Kamera steht dort, wenn sie erscheinen)
    belege() { return m.belege.map(q => { const [x, y] = proj(KAM.beleg, drehP(q.p, aEnde)); return { x, y, on: q.on, mehr: !!q.mehr }; }); },
    bAt: t => zeitVon(t, BET_B),
    maske: bsMaske(K),
    vorschau: k.vorschau,     // Kamerafahrt: Vorschau-Linien zurück (seite.js fahrtAnteil)
    zeichne(t, L) {
      const c = kamBei(t), cam = k.camera, se = Math.sin(c.el), ce = Math.cos(c.el), da = dreh0(t);
      if (da !== aIst) { aIst = da; const co = Math.cos(da), si = Math.sin(da); k.group.rotation.y = da; k.group.position.set(DPX - (co * DPX + si * DPZ), 0, DPZ - (-si * DPX + co * DPZ)); }   // BET.dreh
      cam.fov = fov / RAD; cam.position.set(c.T[0], c.T[1] + c.L * se, c.T[2] + c.L * ce); cam.lookAt(c.T[0], c.T[1], c.T[2]);
      // Prüfung Breitbild 01.12.2026 (M8, 2560 × 1440 Halt uhr: halber Monitor mit abgeschnittenem „…hergestellt“ im Rand): ragt der Kasten des Bildschirms über den linken oder rechten
      // Rand der Bühne, blendet seine Plugin-Liste aus (ganz aus, wenn 10 % seiner Breite draußen sind; modelle-betreuung.js K.schirmSicht). Am Halt titel steht er ganz im Bild. Nur Breitbild.
      if (!narrow) {
        let x0 = 1e9, x1 = -1e9; const [A, B] = G.kasten.monitor;
        for (const x of [A[0], B[0]]) for (const y of [A[1], B[1]]) for (const z of [A[2], B[2]]) { const p = proj(c, drehP([x, y, z], da)); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
        const raus = Math.max(0, -x0, x1 - W) / Math.max(1, x1 - x0), u = Math.min(1, raus / .1);
        K.schirmSicht = 1 - u * u * (3 - 2 * u);
      }
      k.zeichne(zeitVon(t, BET_B), t, L);
    },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Werdegang ----------
// Feste Kamera, frontal (lage.js WER.kamera): die ganze Treppe im Ausschnitt, unten bündig (Vorderkante unten auf reg.y1). szT aus dem Scrollstand (seite.js ART.wer), b daraus (ablauf.js WER_B),
// die Zeichen rechnen ihr Ereignis selbst aus szT. Die Linie baut seite.js aus punkte(): Höhe der Bodenlinie, je Stufe x der Setzstufe und y der Trittstufe (dort läuft die Linie knapp hinter
// der Vorderkante), x der Zeichen (Halte), Ende der obersten Trittfläche, Oberkanten der Zeichen (Bühnenpixel).
export async function werdegang({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "werdegang", linien: narrow ? WER.handy.linien : null, rand: narrow ? HANDY.rechts : 0 }), K = k.K;
  K.szT = -10;
  const m = await (await modul("./modelle-werdegang.js")).modelle(K, fmt);
  await k.zeichnen(); k.fertig();
  const G = m.G;
  // Pseudokamera (Polish P5, lage.js WER.dreh): bis zur Zeit dreh.bis (szT, Ende von lauf) dreht sich die Treppe aus der Schrägansicht in die Frontale, um den Fuß der Setzstufe 1 (dort dockt
  // die Linie an). Erweitert (Erik, 25.11.2026, WER.dreh.durch; nur Breitbild): danach dreht sie sich gleichmäßig weiter (gier 0 → durch.gier von durch.von bis durch.bis, weich an beiden Enden, um denselben
  // Fuß), über alle Halte. winkelBei(t) liefert [neigung, gier] in Grad; die Linie rechnet ihre Bildpunkte in der Lage der Zeit t (punkte(t), seite.js ART.wer.vorher), die Kamera ist auf Frontale
  // und Endlage eingepasst.
  const DR = WER.dreh, DU = DR && !narrow ? DR.durch : null, piv = new THREE.Vector3(G.s(1) - G.c0, 0, G.ZL), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), AXX = new THREE.Vector3(1, 0, 0), AXY = new THREE.Vector3(0, 1, 0), vp = new THREE.Vector3();
  const klm = x => Math.min(1, Math.max(0, x)), glatt = x => { x = klm(x); return x * x * (3 - 2 * x); };
  const winkelBei = t => {
    const u = DR ? 1 - glatt((t + 10) / (DR.bis + 10)) : 0;
    return [DR ? DR.neigung * u : 0, (DR ? DR.gier * u : 0) + (DU ? DU.gier * glatt((t - DU.von) / (DU.bis - DU.von)) : 0)];
  };
  const quat = (n, g) => qa.setFromAxisAngle(AXX, n * RAD).multiply(qb.setFromAxisAngle(AXY, g * RAD));
  // Punkt p (Frontale) in der Lage [n, g] → Weltpunkt (wie group: Drehung um den Fuß der Setzstufe 1)
  const lagePkt = (p, n, g) => { quat(n, g); return vp.set(p[0], p[1], p[2]).sub(piv).applyQuaternion(qa).add(piv).toArray(); };
  const FIT = fassungWer(G), ENDE = DU ? [0, DU.gier] : [0, 0];
  const cam = kamera(k.camera, WER.kamera, fmt, DU ? [...FIT, ...FIT.map(p => lagePkt(p, ENDE[0], ENDE[1]))] : FIT, [G.SB / 2, G.NS * G.H / 2, 0]);
  const cpx = (x, y, z, n, g) => { const p = lagePkt([x, y, z], n, g); return cam.px(p[0], p[1], p[2]); };
  // Handy: die ganze Treppe ist nur rund 360 px breit, die Zeichen wären 60 px klein. Der Bildausschnitt (reine 2D-Abbildung, wie bei Migration und Schnittstellen; ablauf.js WER_PLAN fok) steht groß auf dem Zeichen der Stufe:
  // das Zeichen mit seinen Nachbarn (nichts davon angeschnitten) füllt die Breite des Feldes, das Zeichen steht senkrecht mittig; „alle“ ist das ganze Bild
  let FK = null, FU = null;
  const fokusWer = reg => {
    const rw = reg.x1 - reg.x0, rh = reg.y1 - reg.y0, cx = (reg.x0 + reg.x1) / 2, cy = (reg.y0 + reg.y1) / 2, S = { alle: { k: 1, x: 0, y: 0 } };
    const bx = z => { const w = z.br * z.sc / 2; return [cam.px(z.x - w, 0, z.z)[0], cam.px(z.x + w, 0, z.z)[0]]; };
    for (const q of G.zeichen) {
      // das Zeichen mit seinen Nachbarn (nichts davon angeschnitten) füllt die Breite des Feldes; senkrecht steht das Zeichen MIT der Setzstufe darunter (Druck der Wange, Zählung) ganz im Feld
      // (20.11.2026: vorher stand nur das Zeichen mittig, die Setzstufe lief unten aus dem Feld)
      // Runde 2 (22.11.2026): an der obersten Stufe auch das Ende der Treppe (sonst liefe der Druck der obersten Wange, „Runden Group 2023 bis 2025“, rechts aus dem Bild)
      const nb = G.zeichen.filter(z => Math.abs(z.k - q.k) <= 1), u0 = Math.min(...nb.map(z => bx(z)[0]));
      const u1 = Math.max(...nb.map(z => bx(z)[1]), q.k === G.NS ? cam.px(G.SB, (q.k - 1) * G.H, G.ZF)[0] + 4 : -1e9);
      const yt = cam.px(q.x, q.k * G.H + q.h, q.z)[1], yb = cam.px(q.x, (q.k - 1) * G.H, G.ZF)[1];
      let kk = Math.min(2.1, (rw - 12) / (u1 - u0), (rh - 20) / Math.max(1, yb - yt)), x = cx - kk * (u0 + u1) / 2;
      // Runde 2: das Zeichen zwei Stufen tiefer ragte links als Splitter ins Feld (Steuerkreuz bei Stufe 4, Laptop bei Stufe 5). Der Ausschnitt rückt so, dass sein rechter Rand links der Schere
      // liegt (lage.js WER.handy.splitter px links der Feldkante); reicht der Platz rechts bis zum Fensterrand nicht, wird er so weit kleiner, dass beides passt
      const lo = G.zeichen.find(z => z.k === q.k - 2);
      if (lo) {
        const gl = bx(lo)[1], lim = reg.x0 - WER.handy.splitter, maxR = reg.x1 + 12;
        if (kk * gl + x > lim) { x = lim - kk * gl; if (kk * u1 + x > maxR) { kk = Math.min(kk, (maxR - lim) / (u1 - gl)); x = lim - kk * gl; } }
      }
      // unten bündig: die Unterkante der Setzstufe liegt auf der Unterkante des Feldes (dort schneidet die Schere glatt wie eine Bodenlinie, lage.js WER.handy.maskeRand 0), tiefere Stufen liegen darunter
      S["s" + q.k] = { k: kk, x, y: reg.y1 - kk * yb };
    }
    return S;
  };
  const fokusBei = t => { const [a, b, u] = werFokusBei(t), A = FK[a], B = FK[b]; return { k: A.k + (B.k - A.k) * u, x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u }; };
  let wDreh = "";
  const drehen = t => {
    const [n, g] = winkelBei(t), key = n.toFixed(4) + "," + g.toFixed(4);
    if (key === wDreh) return; wDreh = key;
    quat(n, g);
    k.group.quaternion.copy(qa); k.group.position.copy(piv).sub(vp.copy(piv).applyQuaternion(qa));
  };
  // Zeit → Schlüssel der Lage (seite.js ART.wer.vorher baut die Linie nur neu, wenn er sich ändert)
  const drehBei = t => { const [n, g] = winkelBei(t); return n.toFixed(2) + "," + g.toFixed(2); };
  return {
    fmt, G,
    passen(W, H, reg) { k.groesse(W, H); cam.passen(W, H, { ...reg, anker: "unten" }); FK = narrow ? fokusWer(reg) : null; FU = reg.y1; },
    // Unterkante des Feldes (Bildpunkte der Bühne; am Handy schneidet dort die Schere, seite.js ART.wer.bauen führt die Linie im Zoom höchstens bis hierhin hinunter)
    feldUnten: () => FU,
    // Bildpunkte der Treppe in der Lage der Zeit t (ohne t: frontal); Linie: seite.js ART.wer.weg / vorher
    punkte(t) {
      if (k.camera.view && k.camera.view.enabled) k.camera.clearViewOffset();                 // Bildpunkte der Bühne ohne den Bildausschnitt des letzten Zeichnens (kern-klein.js zeichne; Aufruf je Bild aus ART.wer.vorher)
      const z = G.ZL, c0 = G.c0, xs = [], ys = [], [wn, wg] = t === undefined ? [0, 0] : winkelBei(t), px = (x, y, zz) => cpx(x, y, zz, wn, wg);
      for (let i = 1; i <= G.NS; i++) { xs.push(px(G.s(i) - c0, (i - .5) * G.H, z)[0]); ys.push(px(G.s(i) + G.D / 2, i * G.H + c0, z)[1]); }
      return { boden: px(-.5, c0, z)[1], xs, ys, docks: G.zeichen.map(q => px(q.x, q.k * G.H + c0, z)[0]), ende: px(G.SB, G.NS * G.H, G.ZF)[0],
        zeichen: G.zeichen.map(q => { const w = q.br * q.sc / 2 + .1, a = px(q.x - w, q.k * G.H + q.h, q.z), b = px(q.x + w, q.k * G.H + q.h, q.z); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y0: Math.min(a[1], b[1]) }; }),
        // Reparaturrunde 3 (kleine Fenster): auch die Stufen selbst (Kasten jeder Stufe ab ihrer Setzstufe bis zum Ende, Oberkante an der hinteren Kante der Trittfläche), damit seite.js ART.wer.luft
        // keinen Text in die Treppe stellt
        stufen: Array.from({ length: G.NS }, (_, i) => { const k = i + 1, a = px(G.s(k), k * G.H, G.ZB), b = px(G.s(k), k * G.H, G.ZF), e = px(G.SB, k * G.H, G.ZF)[0]; return { x0: Math.min(a[0], b[0]), x1: e, y0: Math.min(a[1], b[1]) }; }) };
    },
    // Hüllen der Treppe über alle Lagen der Halte (Zeichen und Stufen: weitester Rand, höchste Oberkante): seite.js ART.wer.luft hält die Texte frei davon, in jeder Lage der Drehung
    punkteAlle() {
      const T = (DU ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => DU.von + (DU.bis - DU.von) * i / 8) : []).map(t => this.punkte(t)), P = this.punkte();
      const hulle = a => T.reduce((r, p) => r.map((q, i) => ({ x0: Math.min(q.x0, p[a][i].x0), x1: Math.max(q.x1, p[a][i].x1), y0: Math.min(q.y0, p[a][i].y0) })), P[a]);
      return { ...P, zeichen: hulle("zeichen"), stufen: hulle("stufen") };
    },
    drehBei,
    // Bildausschnitt am Handy zur Zeit szT ({ k, x, y }; null im Breitbild): seite.js ART.wer vorher bildet die Linie damit ab (wie Migration)
    fokusBei: t => FK ? fokusBei(t) : null,
    zeichne(t, L) { drehen(t); const g = FK ? fokusBei(t) : null; k.zeichne(zeitVon(t, WER_B), t, g ? { ...L, W: L.W * g.k, H: L.H * g.k, x: L.x + g.x, y: L.y + g.y } : L); },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Zusammenarbeit (ZUS) ----------
// Fassung nach der Raumfassung der Stadthaus-Fassung (lage.js ZUS): EINE Kamera frontal auf die Tischmitte (Höhe el, Sichtfeld fov, Abstand L: echte Perspektive wie die Tischkamera dort), das Band
// steht davor und links der Mitte. Die Kamera rechnet ein Grundbild F (Bühnengröße, Maßstab 1); jedes Motiv bekommt einen eigenen Bildausschnitt: Maßstab s und Verschiebung P, so dass es seinen
// Ausschnitt (reg.band bzw. reg.tisch; hochkant einer für beide) mittig füllt (Bühnenpixel = s · F − P). Im Schritt pan gleiten s und P vom Band zum Tisch (ablauf.js zusPan): das Bild steigt
// hinauf, das Tor rutscht unten hinaus, der Tisch baut sich dahinter auf. Weil das rein zweidimensional ist (Bildausschnitt über setViewOffset), bekommt die Linie in seite.js (ART.zus.vorher)
// dieselbe Abbildung und bleibt an den Modellen. Pseudokamera beim Anrücken: der Blick dreht sich um die Mitte des Bandes von ZUS.kamera.schwenk Grad auf 0 ein (ablauf.js zusSchwenk), fertig,
// bevor die Linie das Band erreicht. punkte() liefert Bildpunkte im Grundbild F (Linie, Lage der Texte über den Monitoren und neben dem Tor).
export async function zusammenarbeit({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "zusammenarbeit" }), K = k.K;
  const m = await (await modul("./modelle-zusammenarbeit.js")).modelle(K, fmt);
  await k.zeichnen(); k.fertig();
  const G = m.G, FIT = fassungZus(G), fov = ZUS.kamera.fov[fmt] * RAD, tv = Math.tan(fov / 2), el = ZUS.kamera.el * RAD, se = Math.sin(el), ce = Math.cos(el);
  let W = 1, H = 1, V0 = { s: 1, P: [0, 0] }, V1 = V0;
  const c = { T: [G.TX, G.HT, G.TZ], L: ZUS.kamera.L };
  const proj = P => {
    const dx = P[0] - c.T[0], dy = P[1] - c.T[1] - c.L * se, dz = P[2] - c.T[2] - c.L * ce, zc = -dy * se - dz * ce, yc = dy * ce - dz * se;
    return [W / 2 + dx / (zc * tv) * H / 2, H / 2 - yc / (zc * tv) * H / 2];
  };
  const box = P => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { const [x, y] = proj(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
  // Bildausschnitt, in dem die Box B den Ausschnitt reg mittig füllt (unten: unten bündig; der Tisch im breiten Fenster, darüber stehen die Spalten)
  const fuellen = (B, reg, unten = false) => {
    const s = Math.min((reg.x1 - reg.x0) / (B.x1 - B.x0), (reg.y1 - reg.y0) / (B.y1 - B.y0));
    return { s, P: [s * (B.x0 + B.x1) / 2 - (reg.x0 + reg.x1) / 2, unten ? s * B.y1 - reg.y1 : s * (B.y0 + B.y1) / 2 - (reg.y0 + reg.y1) / 2] };
  };
  // Handy (Runde 2, Befund „während des Verschubs ist der Tisch rechts angeschnitten“): das Bild gleitet nur kurz, nachdem Band und Tor gegangen sind (lage.js ZUS.handy.pan), der Tisch baut sich danach im Feld auf
  const ansicht = t => { const u = narrow && ZUS.handy.pan ? zusPanIn(t, ZUS.handy.pan) : zusPan(t); return { u, s: V0.s + (V1.s - V0.s) * u, P: [V0.P[0] + (V1.P[0] - V0.P[0]) * u, V0.P[1] + (V1.P[1] - V0.P[1]) * u] }; };
  const cam = k.camera, piv = G.piv;
  // Kamera stellen; az: Drehung des Blicks um die Mitte des Bandes (rad, um die Senkrechte)
  const stellen = az => {
    const ca = Math.cos(az), sa = Math.sin(az), um = (x, y, zz) => { const u = x - piv[0], w = zz - piv[2]; return [piv[0] + u * ca + w * sa, y, piv[2] - u * sa + w * ca]; };
    cam.fov = fov / RAD; cam.position.set(...um(c.T[0], c.T[1] + c.L * se, c.T[2] + c.L * ce)); cam.lookAt(...um(...c.T));
  };
  return {
    fmt, G,
    passen(w, h, reg) {
      W = w; H = h;
      k.groesse(w, h); stellen(0); cam.updateProjectionMatrix();
      V0 = fuellen(box(FIT.band), reg.band || reg); V1 = fuellen(box(FIT.tisch), reg.tisch || reg, !!reg.tisch);
    },
    get V0() { return V0; }, get V1() { return V1; },
    ansicht,
    // Bildpunkte im Grundbild F: Linie am Boden vor dem Band (Höhe boden, Halt band vor der Karte), Unterkante des Torbalkens (Grundlinie von „geprüft“), Tor (Kanten, Oberkante),
    // je Platz die Kanten und die Oberkante des Monitors (dort stehen die Spalten), linke und rechte Kante des Tisches (vorn, wo er am breitesten ist)
    punkte() {
      const pk = (x, y, z) => proj([x, y, z]);
      const [band, boden] = pk(G.bandHalt, G.c0, G.zL);
      const zM = G.TZ + G.MZ - G.mon.zurueck, oben = G.HT + G.mon.hoeheOben, sw = G.mon.SW / 2;
      const mon = G.platz.map(x => { const a = pk(x - sw, oben, zM), b = pk(x + sw, oben, zM); return { x0: a[0], x1: b[0], y0: Math.min(a[1], b[1]) }; });
      const tL = Math.min(pk(G.X0, 0, G.ZF)[0], pk(G.X0, G.HT, G.ZF)[0]), tR = Math.max(pk(G.X1, 0, G.ZF)[0], pk(G.X1, G.HT, G.ZF)[0]);
      const tor = { x0: pk(G.XG - G.FO, 0, G.ZG)[0], x1: pk(G.XG + G.FO, 0, G.ZG)[0], y0: pk(G.XG, G.HP + G.BALKEN, G.ZG)[1] };
      return { boden, band, balken: pk(G.XG, G.HP, G.ZG)[1], tor, mon, tL, tR };
    },
    bAt: t => zeitVon(t, ZUS_B),
    zeichne(t, L) {
      const a = ansicht(t);
      stellen(-(narrow && ZUS.handy.schwenk != null ? ZUS.handy.schwenk : ZUS.kamera.schwenk) * RAD * zusSchwenk(t));   // Handy: eigener, kleinerer Schwenk (lage.js ZUS.handy.schwenk, Reparaturrunde 3, S8)
      k.zeichne(zeitVon(t, ZUS_B), t, { ...L, W: L.W * a.s, H: L.H * a.s, x: L.x - a.P[0], y: L.y - a.P[1] });
    },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}

// ---------- Kontakt ----------
// Feste Kamera, frontal und flach (lage.js KON.kamera), die ganze Tafel mittig im Ausschnitt. Die Linie baut seite.js (ART.kon) aus den Bildpunkten der Tafel und der
// Lage des Schlusspunkts im HTML der Karte: punkte() liefert Kartenecken, Falz, Boden, Pfosten, Ränder der Tafel und das angelehnte Blatt (Ecken im Bild, für die Kontaktwege darauf) in Bühnenpixeln.
// Pseudokamera (lage.js KON.dreh): während des Aufbaus (b bis KON_BZ.eingang) dreht sich das Modell aus der Schrägansicht in die Frontale; punkte() gilt für die Frontale.
// karte(): das Kartenobjekt für den Papierflieger (Schritt abflug): { blatt, tafel (Knoten des Faltmodells), G (Lage in Welt), winkel (Endwinkel des Blatts), K (Bausatz: K.anim(b), K.add, K.paperMaterial),
// gruppe (THREE.Group der Szene), kamera, px(x, y, z) (Welt → Bühnenpixel), abflug(b) (0 … 1 im Schritt abflug) }. Den Flieger selbst baut modelle-kontakt.js (flieger3d.js fliegerKontakt): nase(b) gibt
// seine Nase in Bühnenpixeln, dort sitzt im Abflug der Punkt der Seite.
export async function kontakt({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "kontakt" });
  const m = await (await modul("./modelle-kontakt.js")).modelle(k.K);
  await k.zeichnen(); k.fertig();
  const G = m.G, z = G.ZB + G.C0;
  const cam = kamera(k.camera, KON.kamera, fmt, fassungKon(G), [0, G.by1 / 2, 0]);
  // Drehung um die Mitte der Standfläche: u 1 = schräg (Beginn des Aufbaus) … 0 = frontal (ab KON_BZ.eingang)
  const D = KON.dreh, mitte = new THREE.Vector3(0, 0, .3), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  // Durchlaufende Drehung (Erik, 25.11.2026, lage.js KON.dreh.bis; nur Breitbild): u kommt von seite.js (ART.kon.vorher) aus dem Scrollstand und gilt statt des Bauzustands b: die Drehung hängt nicht mehr
  // nur am Aufbau, sondern läuft stetig über den Schritt lauf weiter und ist erst zu seinem Ende frontal (u 0); ab dort (Karte, Texte, Schlusspunkt, Flieger) steht das Modell wie bisher. dreh(u) setzt u, null = alt.
  let uIst = -1, uExt = null;
  const quat = u => qa.setFromAxisAngle(AX, D.neigung * u * RAD).multiply(qb.setFromAxisAngle(AY, D.gier * u * RAD));
  // Loop-Flug (24.11.2026, flug3d.js fliegerKonRaum): ab dem Zuklappen fliegt der Flieger der Karte wie der der Eröffnung, mit Schlauch und Kugel; Bahn im Bild dieser Bühne (Kamera ohne Ausschnitt)
  let regIst = null;                                                                // Ausschnitt der Tafel (passen): die Bahn des Abflugs bleibt in seiner Breite (breite Fenster: in der Spalte)
  const fl = m.flieger, raum = fl ? (await modul("./flug3d.js")).fliegerKonRaum(fl, fl.gruppe.parent || k.group, { kamera: () => ({ cam: k.camera, W: cam.W, H: cam.H, x0: regIst ? regIst.x0 : 0, x1: regIst ? regIst.x1 : cam.W }), z: G.ZB + FLIEGER.kon.z,
    mitte: new THREE.Vector3((G.kx0 + G.kx1) / 2, (G.ky0 + G.ky1) / 2, G.ZB + FLIEGER.kon.z), handy: !!narrow }) : null;
  if (fl) fl.raum = raum;
  const lage = b => {
    const x = Math.min(1, Math.max(0, b / KON_BZ.eingang)), u = uExt !== null ? uExt : 1 - x * x * (3 - 2 * x);
    if (Math.abs(u - uIst) < 1e-5) return; uIst = u;
    quat(u);
    k.group.quaternion.copy(qa); k.group.position.copy(mitte).sub(v.copy(mitte).applyQuaternion(qa));
  };
  return {
    fmt, G,
    // mittig im Ausschnitt (nicht unten bündig): in hohen Fenstern (2560 × 1440) begrenzt die Breite der Spalte die Tafel, sie stünde sonst tief unter dem Vorspann mit leerer Mitte
    passen(W, H, reg) { k.groesse(W, H); regIst = reg; cam.passen(W, H, { ...reg, anker: "mitte" }); },
    dreh(u) { uExt = u; },
    // Bildpunkte der Tafel; u (0 = frontal, sonst die Lage der Drehung, 0 … 1 wie dreh()): für die Linie in der Drehung (seite.js ART.kon.bauen) nur boden, xl, yRandU, xr
    punkteBei(u) {
      // Bühnenpixel ohne den Bildausschnitt des letzten Zeichnens (kern-klein.js zeichne setzt ihn je Bild); danach wieder gesetzt, damit nase() und das Zeichnen ihn wie bisher vorfinden
      const cv = k.camera.view, vw = cv && cv.enabled ? { ...cv } : null; if (vw) k.camera.clearViewOffset();
      quat(u); const v2 = new THREE.Vector3();
      const p = (x, y) => { v2.set(x, y, z).sub(mitte).applyQuaternion(qa).add(mitte); return cam.px(v2.x, v2.y, v2.z); };
      const r = { boden: p(G.xl, 0)[1], xl: p(G.xl, 0)[0], xr: p(G.xr, 0)[0], yRandU: p(0, G.yRandU)[1] };
      if (vw) k.camera.setViewOffset(vw.fullWidth, vw.fullHeight, vw.offsetX, vw.offsetY, vw.width, vw.height);
      return r;
    },
    punkte() {
      const p = (x, y) => cam.px(x, y, z);
      const [kx0, ky1] = p(G.kx0, G.ky1), [kx1, ky0] = p(G.kx1, G.ky0), xF = p(G.falzX, G.ky1)[0];
      // angelehntes Blatt: Ecken oben am Falz, oben außen, unten außen, unten am Falz (Bildpunkte), knapp vor seiner Fläche
      const w = m.karte.winkel, h = G.cw / 2, ax = G.falzX + h * Math.cos(w), az = z + h * Math.sin(w);
      const blatt = [cam.px(G.falzX, G.ky1, z), cam.px(ax, G.ky1, az), cam.px(ax, G.ky0, az), cam.px(G.falzX, G.ky0, z)];
      return { karte: { x0: kx0, x1: kx1, y0: ky1, y1: ky0, xF }, blatt, boden: p(G.xl, 0)[1], xl: p(G.xl, 0)[0], xr: p(G.xr, 0)[0], yRand: p(0, G.yRand)[1], yRandU: p(0, G.yRandU)[1],
        tafel: { x0: p(G.bx0, 0)[0], x1: p(G.bx1, 0)[0], y0: p(0, G.by1)[1] } };
    },
    karte: () => ({ ...m.karte, K: k.K, gruppe: k.group, kamera: k.camera, px: cam.px, abflug: konAbflug }),
    // Papierflieger (flieger3d.js fliegerKontakt, Schritt abflug): Nase in Bühnenpixeln beim Bauzustand b (der Stand wird dafür gesetzt, das Zeichnen danach setzt denselben), null ohne Flieger
    // (Handy) oder wenn er nicht im Bild ist (seit 26.11.2026 nicht mehr gebraucht: der rote Punkt steht im Schlusspunkt, flug3d.js fliegerKonRaum)
    flieger: !!m.flieger,
    druck(L) { if (m.flieger && m.flieger.drucken) m.flieger.drucken(L); },     // Druck der Karte aus der Lage der HTML-Texte (seite.js ART.kon.druckLage)
    nase(b) { const fl = m.flieger; if (!fl) return null; fl.bei(b); const n = fl.nase(); return n ? cam.px(n.x, n.y, n.z) : null; },
    // Loop-Flug, je Bild vor dem Zeichnen (seite.js ART.kon.vorher): x = Fortschritt im Schritt abflug aus dem Scrollstand (über 1 hinaus, solange die Bühne sich löst), a = { s: Schlusspunkt
    // (Bühnenpixel, dort beginnt der Schlauch), px: Länge des Fliegers der Eröffnung im Bild }
    abflug(x, a) { if (!fl || !raum) return; fl.xAussen = x; if (a && a.s) raum.anker(a); },
    // Stand x im Schritt abflug, ab dem der Kontakt-Flieger ganz aus dem Fenster ist (flug3d.js fliegerKonRaum austritt; hub = Scrollweg je x), null ohne Flieger: seite.js schleifeFrei (nur ein Flieger)
    abflugAus(hub) { return fl && raum ? raum.austritt(hub) : null; },
    zeichne(b, L) { lage(b); k.zeichne(b, 0, L); },
    verbergen: k.verbergen, vorwaermen: k.vorwaermen, vorwaermenAsync: k.vorwaermenAsync, bewegt: k.bewegt, klammer: k.klammer, deck: k.deck
  };
}
