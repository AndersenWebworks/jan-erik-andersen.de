// 3D der Seite: EIN WebGL-Renderer mit durchsichtigem Hintergrund auf einem festen Canvas über dem ganzen Fenster, darin der Schreibtisch der Eröffnung und die Szenen Neue Website, Migration, Shops, Schnittstellen, Gestaltung, Betreuung, Werdegang und Kontakt (je ein Faltmodell, eigene Kamera).
// seite.js lädt diese Datei erst, wenn der erste Abschnitt naht (dynamischer Import, damit auch three.js), und ruft dann nur noch auf:
//  - start(canvas, dpr), groesse(cw, ch, dpr), leeren()        Renderer und Canvas
//  - await neueWebsite({ narrow }) / await migration({ narrow }) / await shops({ narrow })   baut eine Szene; Ergebnis: passen(W, H, region), weg(railX, exitX), zeichne(zustand, lage), verbergen(), bewegt(ms)
//    (Neue Website anders: passen(felder), punkte(i), zeichne(i, u, dreh, lage), ein Feld je Gerät, siehe dort)
//    (Shops und Betreuung dazu linie(szT): die Kamera fährt, die Linie wird je Bild neu projiziert; Schnittstellen dazu pan(szT): das Bild schiebt sich als Ganzes; siehe unten)
// passen(): Kamera (Höhe und Sichtfeld aus lage.js, Blick geradeaus von vorn) so, dass die aufgebauten Geräte den Ausschnitt region (Pixel der Bühne W × H) füllen. Beim Zeichnen bekommt die Kamera
// den Bildausschnitt der Bühne im Fenster (lage: Lage der Bühne), die Modelle stehen damit genau im Seitenlayout und scrollen mit ihm.
// weg(): Weg der roten Linie in Bühnenpixeln. Neue Website: keiner (seite.js baut die Linie aus punkte()). Migration: drei Stücke wie migration-modelle (A in den
// Stecker des Röhrenmonitors, B in den Fuß des Flachbildschirms, C aus dem Fuß nach rechts und hinunter); dazwischen ist der Punkt im Gerät (Zeiger im Bildschirm). Dazu D, die Brücke zwischen
// den Anschlüssen des Röhrenmonitors, die eingeblendet wird, wenn er sich flach legt (sonst risse die Linie im Endzustand ab).
import * as THREE from "three";
import { kern } from "./kern-klein.js";
import { modelle as modelleNW } from "./modelle-neuewebsite.js";
import { modelle as modelleMig } from "./modelle-migration.js";
import { modelle as modelleShop } from "./modelle-shops.js";
import { modelle as modelleSst } from "./modelle-schnittstellen.js";
import { modelle as modelleBet } from "./modelle-betreuung.js";
import { modelle as modelleKon } from "./modelle-kontakt.js";
import { modelle as modelleGes } from "./modelle-gestaltung.js";
import { modelle as modelleWer } from "./modelle-werdegang.js";
import { modelle as modelleEr } from "./modelle-eroeffnung.js";
import { HZ, bVon, zeitVon, SHOP_B, SHOP_PUNKT, SHOP_HAKEN, SHOP_STEIN, shopKamBei, SST_B, sstPan, BET_B, betKamBei, WER_B } from "./ablauf.js";
import { NW, MIG, SHOP, SST, BET, fassungGeraet, linieGeraet, fassungShop, wegShop, fassungSst, wegSst, fassungBet, wegBet, KON, fassungKon, GES, fassungGes, WER, fassungWer, EROEFFNUNG, fassungEroeffnung } from "./lage.js";
import { tronWeg } from "./tron.js";
import { modelle as modelleZus } from "./modelle-zusammenarbeit.js";
import { ZUS_B, zusPan, zusSchwenk } from "./ablauf.js";
import { ZUS, fassungZus } from "./lage.js";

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
export function leeren() { renderer.clear(); }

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

// rechtwinkliger Weg in der Ebene des Bildes mit runden Ecken: ab a durch die Ecken e (letzter Punkt = Ende)
function ecken(a, e, r) {
  let s = "", v = a;
  for (let i = 0; i < e.length; i++) {
    const c = e[i], n = e[i + 1];
    if (!n) { s += `L${f1(c[0])},${f1(c[1])}`; break; }
    const d1 = Math.hypot(c[0] - v[0], c[1] - v[1]), d2 = Math.hypot(n[0] - c[0], n[1] - c[1]), rr = Math.min(r, d1 / 2, d2 / 2);
    const e1 = [c[0] - (c[0] - v[0]) / d1 * rr, c[1] - (c[1] - v[1]) / d1 * rr], e2 = [c[0] + (n[0] - c[0]) / d2 * rr, c[1] + (n[1] - c[1]) / d2 * rr];
    s += `L${f1(e1[0])},${f1(e1[1])}Q${f1(c[0])},${f1(c[1])} ${f1(e2[0])},${f1(e2[1])}`; v = c;
  }
  return s;
}

// ---------- Eröffnung ----------
// Der Schreibtisch unter dem Namen (modelle-eroeffnung.js). Feste Kamera (lage.js EROEFFNUNG.kamera); die Pseudokamera ist eine echte Drehung des Modells um die Mitte seiner Standfläche:
// zustand.u (0 … 1, seite.js aus dem Scrollstand) führt von EROEFFNUNG.drehung.neigung/gier [0] (schräg von oben, während des Aufbaus) zu [1] (fast frontal). zustand.b = Bauzustand.
// passen() rechnet die Kamera so, dass der Tisch in JEDER Lage der Drehung in den Ausschnitt passt. punkte(u): Bildpunkte vor den Vorderbeinen (dort fliegt der Flieger vorbei).
export async function eroeffnung({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "eroeffnung", schlicht: false });
  const m = await modelleEr(k.K, fmt);
  k.fertig();
  const G = m.G, D = EROEFFNUNG.drehung, FL = EROEFFNUNG.flug, mitte = new THREE.Vector3(0, 0, (G.ZF + G.ZB) / 2);
  // Lage u: erst die Gier um die Senkrechte, dann die Neigung um die Waagerechte des Bildes
  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  const winkel = u => qa.setFromAxisAngle(AX, (D.neigung[0] + (D.neigung[1] - D.neigung[0]) * u) * RAD).multiply(qb.setFromAxisAngle(AY, (D.gier[0] + (D.gier[1] - D.gier[0]) * u) * RAD));
  // Punkt p des Modells in der Lage u (Drehung um mitte)
  const dreh = (p, u) => v.set(p[0], p[1], p[2]).sub(mitte).applyQuaternion(winkel(u)).add(mitte).toArray();
  const P0 = fassungEroeffnung(G), FIT = [0, .25, .5, .75, 1].flatMap(u => P0.map(p => dreh(p, u)));
  const cam = kamera(k.camera, EROEFFNUNG.kamera, fmt, FIT, [0, G.HT / 2, mitte.z]);
  let uIst = -1;
  const lage = u => {
    if (u === uIst) return; uIst = u;
    k.group.quaternion.copy(winkel(u));
    k.group.position.copy(mitte).sub(v.copy(mitte).applyQuaternion(qa));
  };
  return {
    fmt, G,
    passen(W, H, reg) { k.groesse(W, H); cam.passen(W, H, reg); },
    punkte(u) {
      const y = G.HT * FL.tiefe, z = G.ZF + FL.vorn;
      return { l: cam.px(...dreh([G.X0 + G.LW / 2, y, z], u)), r: cam.px(...dreh([G.X1 - G.LW / 2, y, z], u)) };
    },
    zeichne(z, L) { lage(z.u); k.zeichne(z.b, 0, L); },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Neue Website ----------
// Mitlauf (lage.js NW, MITLAUF): drei Geräte in EINER Szene, weit auseinander; jedes hat seine eigene Kamera auf das Feld seines Blocks (frontal von leicht oben, unten bündig: die Standlinie liegt
// genau auf reg.y1). zeichne(i, u, L): Gerät i mit dem Fortschritt u (ablauf.js NW_BAU: Bauzustand b = i + u, die Fenster der Geräte liegen untereinander), Pseudokamera als Drehung des Geräts um
// die Senkrechte durch seine Mitte (dreh Grad bei u = 0, frontal bei u = 1). passen(felder): je Gerät { W, H, reg } (Feld des Blocks in Pixeln, Ausschnitt darin). punkte(i): Bildpunkt der Standlinie
// unter der Mitte des Geräts (dort dockt die Linie).
export async function neueWebsite({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "neuewebsite" });
  const m = await modelleNW(k.K, fmt);
  k.fertig();
  const GS = m.GS;
  const kams = GS.map(() => new THREE.PerspectiveCamera(30, 1, .4, 300));
  const cams = GS.map((G, i) => { const b = G.box; return kamera(kams[i], NW.kamera, fmt, fassungGeraet(G), [G.cx, b.y1 / 2, (b.z0 + b.z1) / 2]); });
  const g = k.group;
  let yawIst = "";
  return {
    fmt, GS,
    passen(felder) { felder.forEach((q, i) => { kams[i].clearViewOffset(); kams[i].aspect = q.W / q.H; cams[i].passen(q.W, q.H, { ...q.reg, anker: "unten" }); }); },
    punkte(i) { const G = GS[i]; return { dock: cams[i].px(G.cx, 0, linieGeraet(G)) }; },
    zeichne(i, u, dreh, L) {
      const G = GS[i], a = dreh * RAD, c = Math.cos(a), s = Math.sin(a), px = G.cx, pz = (G.box.z0 + G.box.z1) / 2;
      if (yawIst !== i + "|" + a) { yawIst = i + "|" + a; g.rotation.y = a; g.position.set(px - (c * px + s * pz), 0, pz - (-s * px + c * pz)); }
      k.zeichne(i + u, 0, { ...L, W: cams[i].W, H: cams[i].H }, kams[i]);
    },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Migration ----------
// Mitlauf (lage.js MIG): EINE Kamera auf ein Bild über alle drei Blöcke (Breite der Seite, Höhe vom oberen Rand des ersten bis zum unteren Rand des letzten Blocks). Die beiden Geräte stehen im Raum weit
// auseinander (Röhre hinten rechts, Flachbildschirm vorn links); passen(W, H, Z) stellt die Kamera so, dass die Standlinie der Röhre (Mitte, vorn) genau bei Z.c und die des Flachbildschirms (Mitte des Fußes)
// genau bei Z.f im Bild liegt (Bildpunkte der Bühne): Maßstab aus dem Abstand in x, Blickhöhe aus dem Abstand in y, Lage aus dem Punkt der Röhre. So stehen die Geräte in ihren Spalten auf ihren Standlinien,
// egal wie hoch der Text dazwischen ist. Lange Brennweite (lage.js MIG.kamera.abstand): der Raum verzerrt kaum, das nähere Gerät steht nur wenig größer.
// punkte(): Bildpunkte, an denen die Linie andockt: a = linker Stecker der Röhre (Boden, Stecker), b = rechter Stecker, mR / mL = rechtes bzw. linkes Ende des Fußes des Flachbildschirms (auf seiner Standlinie).
// Der Weg der Linie selbst steht in seite.js ART.mig (Schienen und Standlinien in der Ebene des Bildes). zeichne(szT, L): Zeit der Szene (ablauf.js HZ, bVon).
export async function migration({ narrow }) {
  const fmt = narrow ? "n" : "d", Dm = MIG.kamera.abstand, k = kern(renderer, { narrow, name: "migration", tiefe: { far: [Dm * 1.6, Dm * 3.2], near: [.35, 1.2] } }), K = k.K;
  K.hz = HZ; K.szT = 0;
  const m = await modelleMig(K, fmt);
  k.fertig();
  const G = m.G, camera = k.camera, V3 = THREE.Vector3, zm = G.ZFB + G.NH / 2;
  const AC = new V3(G.CX, G.c0, G.zL), AF = new V3(G.XN, G.c0, zm);
  const D = MIG.kamera.abstand, [elMin, elMax] = MIG.kamera.grenzen.map(v => v * RAD), cl = (x, a, b) => Math.min(b, Math.max(a, x));
  let W = 1, H = 1, el = MIG.kamera.el * RAD, tanH = .1, info = {};
  const T = new V3(), tmp = new V3(), rechts = new V3(1, 0, 0), oben = new V3();
  const stellen = () => {
    oben.set(0, Math.cos(el), -Math.sin(el));
    camera.fov = 2 * Math.atan(tanH) / RAD; camera.near = D * .4; camera.far = D * 2.5;          // enger Tiefenbereich: lange Brennweite, die Abdrücke bleiben ohne Flackern auf ihren Flächen
    camera.position.set(T.x, T.y + D * Math.sin(el), T.z + D * Math.cos(el));
    camera.lookAt(T); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  };
  const px = v => { tmp.copy(v).project(camera); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; };
  return {
    fmt, G,
    // Z: { c: [x, y] Standlinie der Röhre, f: [x, y] Standlinie des Flachbildschirms (Bildpunkte), ppu: Bildpunkte je Einheit (hochkant: beide Geräte stehen übereinander, kein Abstand in x) }
    passen(w, h, Z) {
      W = w; H = h; k.groesse(w, h);
      const dx = AC.x - AF.x, dz = AF.z - AC.z, ppu0 = Z.ppu || (Z.c[0] - Z.f[0]) / dx;
      el = MIG.kamera.el * RAD; tanH = H / 2 / (D * ppu0); T.copy(AC).lerp(AF, .5);
      for (let i = 0; i < 60; i++) {
        stellen();
        const c = px(AC), f = px(AF);
        tanH = Z.ppu ? H / 2 / (D * Z.ppu) : tanH * (c[0] - f[0]) / (Z.c[0] - Z.f[0]);
        const ppu = H / 2 / (D * tanH);
        el = cl(el - cl(((f[1] - c[1]) - (Z.f[1] - Z.c[1])) / (ppu * dz * Math.cos(el)), -.12, .12) * .7, elMin, elMax);
        T.addScaledVector(rechts, (c[0] - Z.c[0]) / ppu).addScaledVector(oben, -(c[1] - Z.c[1]) / ppu);
      }
      stellen();
      const c = px(AC), f = px(AF);
      info = { el: +(el / RAD).toFixed(2), fov: +camera.fov.toFixed(2), ppu: +(H / 2 / (D * tanH)).toFixed(1), c: c.map(Math.round), f: f.map(Math.round), ziel: Z };
    },
    info: () => info,
    punkte() {
      const p = (x, y, z) => px(new V3(x, y, z));
      return {
        a: { fuss: p(G.crtPlugX, G.c0, G.zL), stecker: p(G.crtPlugX, G.yIn, G.zL) },
        b: { fuss: p(G.X1 + .2, G.c0, G.zL), stecker: p(G.X1 + .2, G.yIn, G.zL) },
        mR: p(G.XN + G.FW / 2 + .05, G.c0, zm), mL: p(G.XN - G.FW / 2 - .06, G.c0, zm)
      };
    },
    zeichne(szT, L) { k.zeichne(bVon(szT), szT, L); },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Shops ----------
// Die Kamera fährt: je Halt (laptop, palette, hallen, terrasse) eine frontale Kamera mit eigener Höhe el (lage.js SHOP.kamera), die die aufgebauten Modelle des Halts in den Ausschnitt einpasst
// (Lauflinie unten bündig, an allen Halten gleich hoch); dazwischen gleitet sie mit dem Scrollstand (ablauf.js SHOP_KAM). Weil sich das Bild bewegt, wird die rote Linie in der Bühne
// je Bild neu projiziert (linie(szT)): A Schiene von oben, auf der Lauflinie in den Laptop; B aus dem Laptop an Lieferschein und Palette vorbei ins Tor der mittleren Halle;
// C daneben aus dem Tor heraus, auf der Lauflinie zur Terrasse, vor die Treppe, rechts hinaus und hinunter. B und C enden links an der Schiene (railX + r): fährt die Kamera nach rechts,
// liefe die Lauflinie sonst links über die Ecke der Schiene hinaus (T-Stoß; wie Betreuung).
export async function shops({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "shops" }), K = k.K;
  const m = await modelleShop(K, fmt);
  k.fertig();
  const G = m.G, FIT = fassungShop(G), fov = SHOP.kamera.fov[fmt] * RAD, tv = Math.tan(fov / 2), HALTE = ["laptop", "palette", "hallen", "terrasse"];
  let W = 1, H = 1, KAM = null, WEG = null;
  // Bildpunkt (Bühnenpixel) und Tiefe eines Punktes P für die Kamera c { T, L, el }
  const proj = (c, P) => {
    const se = Math.sin(c.el), ce = Math.cos(c.el), dx = P[0] - c.T[0], dy = P[1] - c.T[1] - c.L * se, dz = P[2] - c.T[2] - c.L * ce;
    const zc = -dy * se - dz * ce, yc = dy * ce - dz * se;
    return [W / 2 + dx / (zc * tv) * H / 2, H / 2 - yc / (zc * tv) * H / 2, zc];
  };
  // Kamera eines Halts: Abstand und Blickpunkt so, dass die Punkte den Ausschnitt füllen, unten bündig (Lauflinie auf reg.y1), waagerecht mittig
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
  // Kamera zur Zeit szT: zwischen zwei Halten gleiten Blickpunkt, Abstand und Höhe
  const kamBei = t => { const [a, b, u] = shopKamBei(t), A = KAM[a], B = KAM[b]; return { T: A.T.map((v, i) => v + (B.T[i] - v) * u), L: A.L + (B.L - A.L) * u, el: A.el + (B.el - A.el) * u }; };
  // Punkt auf dem Weg (Bogenlänge) zur Zeit szT: Folge der Marken (ablauf.js SHOP_PUNKT)
  const punktBei = t => { if (!WEG) return 0; const P = SHOP_PUNKT.map(([tt, n]) => [tt, WEG.mk[n]]); return zeitVon(t, P); };
  const win = (t, [t0, d]) => Math.min(1, Math.max(0, (t - t0) / d));
  const bei = s => { const S = WEG.s; let i = 1; while (i < S.length - 1 && S[i] < s) i++; const a = WEG.pts[i - 1], b = WEG.pts[i], u = (s - S[i - 1]) / Math.max(1e-9, S[i] - S[i - 1]); return a.map((v, j) => v + (b[j] - v) * u); };
  // Stück des Weges von q0 bis q1 als Bildpunkte [x, y, s] (s = Bogenlänge im Raum)
  const stueck = (c, q0, q1) => { const out = [[...proj(c, bei(q0)).slice(0, 2), q0]]; for (let i = 0; i < WEG.s.length; i++) if (WEG.s[i] > q0 + 1e-6 && WEG.s[i] < q1 - 1e-6) out.push([...proj(c, WEG.pts[i]).slice(0, 2), WEG.s[i]]); out.push([...proj(c, bei(q1)).slice(0, 2), q1]); return out; };
  const kette = P => P.map(p => `L${f1(p[0])},${f1(p[1])}`).join("");
  // Teil eines Stücks rechts von x0 (der Anfang wird auf x0 geschnitten, s mitgeführt)
  const rechtsVon = (P, x0) => {
    const i = P.findIndex(p => p[0] >= x0); if (i < 0) return [P[P.length - 1], P[P.length - 1]]; if (i === 0) return P;
    const a = P[i - 1], b = P[i], u = (x0 - a[0]) / Math.max(1e-9, b[0] - a[0]);
    return [[x0, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], ...P.slice(i)];
  };
  // gezeichnete Länge (px) eines Stücks [x, y, s] bis zur Bogenlänge q
  const laengeBis = P => {
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return q => { if (q <= P[0][2]) return 0; for (let i = 1; i < P.length; i++) if (q <= P[i][2]) return L[i - 1] + (L[i] - L[i - 1]) * (q - P[i - 1][2]) / Math.max(1e-9, P[i][2] - P[i - 1][2]); return L[L.length - 1]; };
  };
  let rail = 0, ausX = 0, rad = 22;
  return {
    fmt, G,
    // Ausschnitt reg gilt für alle Halte; die Kamera jedes Halts wird darauf gerechnet
    passen(w, h, reg) { W = w; H = h; k.groesse(w, h); KAM = {}; for (const n of HALTE) KAM[n] = einpassen(FIT[n], SHOP.kamera.el[n], reg); },
    // Weg im Raum: beginnt auf der Lauflinie dort, wo die Schiene der Seite (railX) am Halt laptop im Bild steht. Ergebnis: Marken (Bogenlänge)
    weg(railX, exitX, r = 22) {
      rail = railX; ausX = exitX; rad = r;
      const c = KAM.laptop, se = Math.sin(c.el), ce = Math.cos(c.el), dy = G.c0 - c.T[1] - c.L * se, dz = G.ZL - c.T[2] - c.L * ce, zc = -dy * se - dz * ce;
      const xs = c.T[0] + (railX - W / 2) * zc * tv / (H / 2);
      const wg = tronWeg(wegShop(G, xs), { r: .3 });
      if (wg.fehler && wg.fehler.length) console.warn("[gesamt] Weg der Linie (Shops):", wg.fehler);
      const s = [0]; for (let i = 1; i < wg.pts.length; i++) { const a = wg.pts[i - 1], b = wg.pts[i]; s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
      WEG = { pts: wg.pts, s, mk: wg.marken };
      return { marken: WEG.mk };
    },
    // Linie für die Kamera zur Zeit szT: Pfade A, B, C (SVG, Bühnenpixel), Länge von B und C bis zu einer Bogenlänge (C: bis zum Ende des Weges im Raum, danach Ausgang in der Ebene
    // des Bildes, lenC0 = Länge bis dorthin), Knoten (Stecker, Tor; links der Schiene ausgeblendet)
    linie(t) {
      const c = kamBei(t), r = rad, mk = WEG.mk, x0 = rail + r;
      const PA = stueck(c, 0, mk.laptop), yA = PA[0][1], PA2 = PA.filter(p => p[0] > x0 + .5);
      const A = `M${f1(rail)},-6L${f1(rail)},${f1(yA - r)}Q${f1(rail)},${f1(yA)} ${f1(x0)},${f1(yA)}${kette(PA2)}`;
      const PB = rechtsVon(stueck(c, mk.laptop_aus, mk.halle), x0);
      const B = `M${f1(PB[0][0])},${f1(PB[0][1])}${kette(PB.slice(1))}`;
      const PC = rechtsVon(stueck(c, mk.halle_aus, mk.ende), x0), pe = PC[PC.length - 1], X = Math.max(ausX, pe[0] + 2 * r);
      const C = `M${f1(PC[0][0])},${f1(PC[0][1])}${kette(PC.slice(1))}` + ecken(pe, [[X, pe[1]], [X, H + 30]], r);
      const lenC = laengeBis(PC);
      const kA = PA[PA.length - 1], kB = stueck(c, mk.halle, mk.halle)[0];
      return { A, B, C, lenB: laengeBis(PB), lenC, lenC0: lenC(mk.ende), knoten: [kA, kB], links: x0, exitX: X };
    },
    zeichne(t, L) {
      const c = kamBei(t), cam = k.camera, se = Math.sin(c.el), ce = Math.cos(c.el);
      K.zs = { s: punktBei(t), mk: WEG && WEG.mk, haken: SHOP_HAKEN.map(w => win(t, w)), stein: K.sm(win(t, SHOP_STEIN)) };
      cam.fov = fov / RAD; cam.position.set(c.T[0], c.T[1] + c.L * se, c.T[2] + c.L * ce); cam.lookAt(c.T[0], c.T[1], c.T[2]);
      k.zeichne(zeitVon(t, SHOP_B), t, L);
    },
    verbergen: k.verbergen, bewegt: k.bewegt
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
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "schnittstellen" }), K = k.K;
  const m = await modelleSst(K, fmt);
  k.fertig();
  const G = m.G, FIT = fassungSst(G), fov = SST.kamera.fov[fmt] * RAD, tv = Math.tan(fov / 2), el = SST.kamera.el * RAD, se = Math.sin(el), ce = Math.cos(el);
  let VW = 1, H = 1, D = 0, LG = [{ k: 1, x: 0, y: 0 }, { k: 1, x: 0, y: 0 }];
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
  const lageBei = t => { const u = sstPan(t), [a, b] = LG; return { k: a.k + (b.k - a.k) * u, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }; };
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
      k.groesse(VW, h);
      cam.fov = fov / RAD; cam.position.set(c.T[0], c.T[1] + c.L * se, c.T[2] + c.L * ce); cam.lookAt(c.T[0], c.T[1], c.T[2]); cam.updateProjectionMatrix();
      // Lage 1: erstes Brett oben an den Ausschnitt (höchstens SST.lage1.hoch der Höhe); Lage 2: zweites Brett in die Höhe des Ausschnitts, mittig im Fenster, vor dem Ausgang
      const B1 = box(FIT.g1), B2 = box(FIT.g2), aus = reg.aus || reg.x1;
      const U = Math.max(0, Math.min(B1.y0 - reg.y0 - SST.lage1.luft, SST.lage1.hoch * h));
      const k2 = Math.min(SST.lage2.max, (reg.y1 - reg.y0) / (B2.y1 - B2.y0), (aus - reg.x0) / (B2.x1 - B2.x0));
      LG = [{ k: 1, x: 0, y: -U }, { k: k2, x: Math.min(w / 2 - k2 * (B2.x0 + B2.x1) / 2, aus - k2 * B2.x1), y: reg.y1 - k2 * B2.y1 }];
    },
    get D() { return D; },
    // Lage des Bildes (Verschiebung, Maßstab) zur Zeit szT; lagen: beide Lagen (seite.js setzt die Texte unter die Bodenlinie ihrer Lage)
    lage: lageBei,
    get lagen() { return LG; },
    // Linie im gedachten Bild: railX, exitX in Seitenpixeln der Bühne (exitX gilt nach der Verschiebung, im gedachten Bild also exitX + D). Ergebnis: Pfade A, B, C, Längen bis zu den Halten
    // erp (auf B) und login (auf C), Knoten (Fuß Website, erp, Fuß Portal, login), Schilder der Geräte (Bildpunkte, Zeit in b)
    weg(railX, exitX, r = 22) {
      // railX, exitX und Ober- und Unterkante der Bühne im gedachten Bild: die Schiene gilt in Lage 1, der Ausgang in Lage 2
      const [L1, L2] = LG, rail = (railX - L1.x) / L1.k, oben = (-6 - L1.y) / L1.k, unten = (H + 30 - L2.y) / L2.k, ausX = (exitX - L2.x) / L2.k;
      railX = rail;
      const dy = G.c0 - c.T[1] - c.L * se, dz = G.FD / 2 - c.T[2] - c.L * ce, zc = -dy * se - dz * ce;
      const xs = c.T[0] + (railX - VW / 2) * zc * tv / (H / 2);
      const wg = tronWeg(wegSst(G, xs), { r: .3 });
      if (wg.fehler && wg.fehler.length) console.warn("[gesamt] Weg der Linie (Schnittstellen):", wg.fehler);
      const s = [0]; for (let i = 1; i < wg.pts.length; i++) { const a = wg.pts[i - 1], b = wg.pts[i]; s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
      const bei = q => { let i = 1; while (i < s.length - 1 && s[i] < q) i++; const a = wg.pts[i - 1], b = wg.pts[i], u = (q - s[i - 1]) / Math.max(1e-9, s[i] - s[i - 1]); return a.map((v, j) => v + (b[j] - v) * u); };
      const stueck = (q0, q1) => { const out = [bei(q0)]; for (let i = 0; i < s.length; i++) if (s[i] > q0 + 1e-6 && s[i] < q1 - 1e-6) out.push(wg.pts[i]); out.push(bei(q1)); return out.map(p => proj(p).slice(0, 2)); };
      const kette = P => P.map(p => `L${f1(p[0])},${f1(p[1])}`).join("");
      const laenge = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; };
      const mk = wg.marken;
      const PA = stueck(0, mk.m1_in), yA = PA[0][1], PA2 = PA.filter(p => p[0] > railX + r + .5);
      const A = `M${f1(railX)},${f1(oben)}L${f1(railX)},${f1(yA - r)}Q${f1(railX)},${f1(yA)} ${f1(railX + r)},${f1(yA)}${kette(PA2)}`;
      const PB1 = stueck(mk.m1_aus, mk.erp), PB = [...PB1, ...stueck(mk.erp, mk.m2_in).slice(1)];
      const B = `M${f1(PB[0][0])},${f1(PB[0][1])}${kette(PB.slice(1))}`;
      const PC1 = stueck(mk.m2_aus, mk.login), PC = [...PC1, ...stueck(mk.login, mk.ende).slice(1)], pe = PC[PC.length - 1], X = Math.max(ausX, pe[0] + 2 * r / L2.k);
      const C = `M${f1(PC[0][0])},${f1(PC[0][1])}${kette(PC.slice(1))}` + ecken(pe, [[X, pe[1]], [X, unten]], r / L2.k);
      const schilder = m.schilder.map(q => { const [x, y] = proj(q.p); return { text: q.text, x, y, on: q.on }; });
      return { A, B, C, lErp: laenge(PB1), lLogin: laenge(PC1), knoten: [PA[PA.length - 1], PB1[PB1.length - 1], PB[PB.length - 1], PC1[PC1.length - 1]], schilder, exitX: L2.x + L2.k * X };
    },
    bAt: t => zeitVon(t, SST_B),
    zeichne(t, L) { const g = lageBei(t); k.zeichne(zeitVon(t, SST_B), t, { ...L, W: VW * g.k, H: L.H * g.k, x: L.x + g.x, y: L.y + g.y }); },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Gestaltung ----------
// Feste Kamera, frontal (lage.js GES.kamera): Staffelei und Baum im Ausschnitt, unten bündig (Bodenlinie vor den Füßen auf reg.y1). b = Bauzustand (ablauf.js GES_BZ, seite.js rechnet ihn
// aus dem Scrollstand). Die Linie baut seite.js (ART.ges) aus punkte(): Bodenlinie vor den Füßen, Enden und Höhe der Ablage, die vier Halte auf der Ablage (Bühnenpixel).
export async function gestaltung({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "gestaltung" });
  const m = await modelleGes(k.K, fmt);
  k.fertig();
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
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Betreuung ----------
// Die Kamera fährt wie bei Shops von Halt zu Halt (titel: Bildschirm, uhr, kalender, beleg: die drei Schildchen), je Halt eine frontale Kamera mit eigener Höhe el (lage.js BET.kamera), die das Motiv
// des Halts in seinen Ausschnitt einpasst (reg[halt]; Bodenlinie unten bündig, an allen Halten gleich hoch); dazwischen gleitet sie mit dem Scrollstand (ablauf.js BET_KAM). Die rote Linie in der
// Bühne wird je Bild neu projiziert (linie(szT)): A Schiene von oben, auf der Bodenlinie in den Fuß des Bildschirms; B daneben heraus und in den Fuß der Uhr; C weiter in den Fuß des Kalenders;
// D vor die Mitte der Schildchen; E rechts hinaus und hinunter. Zwischen *_in und *_aus ist der Punkt im Gerät (dort wird nichts gezeichnet).
export async function betreuung({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "betreuung" }), K = k.K;
  const m = await modelleBet(K, fmt);
  k.fertig();
  const G = m.G, FIT = fassungBet(G), fov = BET.kamera.fov[fmt] * RAD, tv = Math.tan(fov / 2), HALTE = ["titel", "uhr", "kalender", "beleg"];
  let W = 1, H = 1, KAM = null, WEG = null;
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
  const kamBei = t => { const [a, b, u] = betKamBei(t), A = KAM[a], B = KAM[b]; return { T: A.T.map((v, i) => v + (B.T[i] - v) * u), L: A.L + (B.L - A.L) * u, el: A.el + (B.el - A.el) * u }; };
  const bei = s => { const S = WEG.s; let i = 1; while (i < S.length - 1 && S[i] < s) i++; const a = WEG.pts[i - 1], b = WEG.pts[i], u = (s - S[i - 1]) / Math.max(1e-9, S[i] - S[i - 1]); return a.map((v, j) => v + (b[j] - v) * u); };
  // Stück des Weges von q0 bis q1 als Bildpunkte [x, y, s] (s = Bogenlänge im Raum)
  const stueck = (c, q0, q1) => { const out = [[...proj(c, bei(q0)).slice(0, 2), q0]]; for (let i = 0; i < WEG.s.length; i++) if (WEG.s[i] > q0 + 1e-6 && WEG.s[i] < q1 - 1e-6) out.push([...proj(c, WEG.pts[i]).slice(0, 2), WEG.s[i]]); out.push([...proj(c, bei(q1)).slice(0, 2), q1]); return out; };
  const kette = P => P.map(p => `L${f1(p[0])},${f1(p[1])}`).join("");
  const zug = P => `M${f1(P[0][0])},${f1(P[0][1])}${kette(P.slice(1))}`;
  // Stück nur rechts von x0 (links der Schiene zeichnet die Bühne nichts: sonst liefe die Bodenlinie während der Fahrt über die Ecke der Schiene hinaus bis an den Fensterrand)
  const rechtsVon = (P, x0) => {
    const i = P.findIndex(p => p[0] >= x0); if (i < 0) return [P[P.length - 1], P[P.length - 1]]; if (i === 0) return P;
    const a = P[i - 1], b = P[i], u = (x0 - a[0]) / Math.max(1e-9, b[0] - a[0]);
    return [[x0, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], ...P.slice(i)];
  };
  // gezeichnete Länge (px) eines Stücks bis zur Bogenlänge q
  const laengeBis = P => {
    const LB = [0]; for (let i = 1; i < P.length; i++) LB.push(LB[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return q => { if (q <= P[0][2]) return 0; for (let i = 1; i < P.length; i++) if (q <= P[i][2]) return LB[i - 1] + (LB[i] - LB[i - 1]) * (q - P[i - 1][2]) / Math.max(1e-9, P[i][2] - P[i - 1][2]); return LB[LB.length - 1]; };
  };
  let rail = 0, ausX = 0, rad = 22;
  return {
    fmt, G,
    // reg: Ausschnitt je Halt (reg.titel …) oder einer für alle (hochkant)
    passen(w, h, reg) { W = w; H = h; k.groesse(w, h); KAM = {}; for (const n of HALTE) KAM[n] = einpassen(FIT[n], BET.kamera.el[n], reg[n] || reg); },
    // Weg im Raum: beginnt auf der Bodenlinie dort, wo die Schiene der Seite (railX) am Halt titel im Bild steht (höchstens eine Einheit vor dem ersten Stecker)
    weg(railX, exitX, r = 22) {
      rail = railX; ausX = exitX; rad = r;
      const c = KAM.titel, se = Math.sin(c.el), ce = Math.cos(c.el), dy = G.c0 - c.T[1] - c.L * se, dz = G.ZL - c.T[2] - c.L * ce, zc = -dy * se - dz * ce;
      const xs = Math.min(c.T[0] + (railX - W / 2) * zc * tv / (H / 2), G.MX - BET.linie.stecker - 1);
      const wg = tronWeg(wegBet(G, xs), { r: .3 });
      if (wg.fehler && wg.fehler.length) console.warn("[gesamt] Weg der Linie (Betreuung):", wg.fehler);
      const s = [0]; for (let i = 1; i < wg.pts.length; i++) { const a = wg.pts[i - 1], b = wg.pts[i]; s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
      WEG = { pts: wg.pts, s, mk: wg.marken };
      return { marken: WEG.mk };
    },
    // Linie für die Kamera zur Zeit szT: Pfade A … E (SVG, Bühnenpixel), Längenfunktionen der Stücke B, C, D (Bogenlänge → px), Knoten (Fuß von Bildschirm, Uhr, Kalender), Ausgang
    linie(t) {
      const c = kamBei(t), r = rad, mk = WEG.mk;
      const PA = stueck(c, 0, mk.monitor_in), yA = PA[0][1], PA2 = PA.filter(p => p[0] > rail + r + .5);
      const A = `M${f1(rail)},-6L${f1(rail)},${f1(yA - r)}Q${f1(rail)},${f1(yA)} ${f1(rail + r)},${f1(yA)}${kette(PA2)}`;
      const x0 = rail + r, PB = rechtsVon(stueck(c, mk.monitor_aus, mk.uhr_in), x0), PC = rechtsVon(stueck(c, mk.uhr_aus, mk.kal_in), x0), PD = rechtsVon(stueck(c, mk.kal_aus, mk.beleg), x0);
      const PE = rechtsVon(stueck(c, mk.beleg, mk.ende), x0);
      const pe = PE[PE.length - 1], X = Math.max(ausX, pe[0] + 2 * r);
      const E = zug(PE) + ecken(pe, [[X, pe[1]], [X, H + 30]], r);
      return { A, B: zug(PB), C: zug(PC), D: zug(PD), E, len: [null, laengeBis(PB), laengeBis(PC), laengeBis(PD), null], knoten: [PA[PA.length - 1], PB[PB.length - 1], PC[PC.length - 1]], exitX: X };
    },
    // Lage der Namen der Belege im Bild am Halt beleg (die Kamera steht dort, wenn sie erscheinen)
    belege() { return m.belege.map(q => { const [x, y] = proj(KAM.beleg, q.p); return { x, y, on: q.on, mehr: !!q.mehr }; }); },
    bAt: t => zeitVon(t, BET_B),
    zeichne(t, L) {
      const c = kamBei(t), cam = k.camera, se = Math.sin(c.el), ce = Math.cos(c.el);
      cam.fov = fov / RAD; cam.position.set(c.T[0], c.T[1] + c.L * se, c.T[2] + c.L * ce); cam.lookAt(c.T[0], c.T[1], c.T[2]);
      k.zeichne(zeitVon(t, BET_B), t, L);
    },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Werdegang ----------
// Feste Kamera, frontal (lage.js WER.kamera): die ganze Treppe im Ausschnitt, unten bündig (Vorderkante unten auf reg.y1). szT aus dem Scrollstand (seite.js ART.wer), b daraus (ablauf.js WER_B),
// die Zeichen rechnen ihr Ereignis selbst aus szT. Die Linie baut seite.js aus punkte(): Höhe der Bodenlinie, je Stufe x der Setzstufe und y der Trittstufe (dort läuft die Linie knapp hinter
// der Vorderkante), x der Zeichen (Halte), Ende der obersten Trittfläche, Oberkanten der Zeichen (Bühnenpixel).
export async function werdegang({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "werdegang" }), K = k.K;
  K.szT = -10;
  const m = await modelleWer(K, fmt);
  k.fertig();
  const G = m.G;
  const cam = kamera(k.camera, WER.kamera, fmt, fassungWer(G), [G.SB / 2, G.NS * G.H / 2, 0]);
  return {
    fmt, G,
    passen(W, H, reg) { k.groesse(W, H); cam.passen(W, H, { ...reg, anker: "unten" }); },
    punkte() {
      const z = G.ZL, c0 = G.c0, xs = [], ys = [];
      for (let i = 1; i <= G.NS; i++) { xs.push(cam.px(G.s(i) - c0, (i - .5) * G.H, z)[0]); ys.push(cam.px(G.s(i) + G.D / 2, i * G.H + c0, z)[1]); }
      return { boden: cam.px(-.5, c0, z)[1], xs, ys, docks: G.zeichen.map(q => cam.px(q.x, q.k * G.H + c0, z)[0]), ende: cam.px(G.SB, G.NS * G.H, G.ZF)[0],
        zeichen: G.zeichen.map(q => { const a = cam.px(q.x - .75 * G.SC, q.k * G.H + q.h, q.z), b = cam.px(q.x + .75 * G.SC, q.k * G.H + q.h, q.z); return { x0: a[0], x1: b[0], y0: Math.min(a[1], b[1]) }; }) };
    },
    zeichne(t, L) { k.zeichne(zeitVon(t, WER_B), t, L); },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Zusammenarbeit ----------
// Links neben der Textspalte erst die Prüfstrecke (das Band läuft in die Tiefe, das Tor steht vorn), dann der Teamtisch. EINE feste Kamera (frontal, sehr lange Brennweite, lage.js ZUS.kamera)
// mittig zwischen beiden; sie rechnet ein Grundbild F (Bühnengröße, Maßstab 1). Jedes Motiv bekommt einen eigenen Bildausschnitt: Maßstab s und Verschiebung P, so dass es den Ausschnitt
// reg mittig füllt (Bühnenpixel = s · F − P). Zwischen band und agentur gleiten s und P (ablauf.js zusPan): das Bild zieht zurück und schiebt sich zum Tisch. Weil das rein zweidimensional ist
// (Bildausschnitt der Kamera über setViewOffset), bekommt die Linie in seite.js (ART.zus.vorher) genau dieselbe Abbildung und bleibt an den Modellen. Pseudokamera beim Anrücken: der Blick
// dreht sich um die Mitte des Bandes von ZUS.kamera.schwenk Grad auf 0 ein (ablauf.js zusSchwenk), fertig, bevor die Linie das Band erreicht. punkte() liefert Bildpunkte im Grundbild F.
export async function zusammenarbeit({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "zusammenarbeit" }), K = k.K;
  const m = await modelleZus(K, fmt);
  k.fertig();
  const G = m.G, FIT = fassungZus(G), fov = ZUS.kamera.fov[fmt] * RAD, tv = Math.tan(fov / 2), el = ZUS.kamera.el * RAD, se = Math.sin(el), ce = Math.cos(el);
  let W = 1, H = 1, V0 = { s: 1, P: [0, 0] }, V1 = V0;
  const c = { T: [0, 0, 0], L: ZUS.kamera.L };
  for (const i of [0, 1, 2]) c.T[i] = FIT.alle.reduce((a, p) => a + p[i], 0) / FIT.alle.length;
  const proj = P => {
    const dx = P[0] - c.T[0], dy = P[1] - c.T[1] - c.L * se, dz = P[2] - c.T[2] - c.L * ce, zc = -dy * se - dz * ce, yc = dy * ce - dz * se;
    return [W / 2 + dx / (zc * tv) * H / 2, H / 2 - yc / (zc * tv) * H / 2];
  };
  const box = P => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { const [x, y] = proj(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
  // Bildausschnitt, in dem die Box B den Ausschnitt reg mittig füllt
  const fuellen = (B, reg) => {
    const s = Math.min((reg.x1 - reg.x0) / (B.x1 - B.x0), (reg.y1 - reg.y0) / (B.y1 - B.y0));
    return { s, P: [s * (B.x0 + B.x1) / 2 - (reg.x0 + reg.x1) / 2, s * (B.y0 + B.y1) / 2 - (reg.y0 + reg.y1) / 2] };
  };
  const ansicht = t => { const u = zusPan(t); return { s: V0.s + (V1.s - V0.s) * u, P: [V0.P[0] + (V1.P[0] - V0.P[0]) * u, V0.P[1] + (V1.P[1] - V0.P[1]) * u] }; };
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
      V0 = fuellen(box(FIT.band), reg); V1 = fuellen(box(FIT.tisch), reg);
    },
    get V0() { return V0; }, get V1() { return V1; },
    ansicht,
    // Bildpunkte im Grundbild F: Höhe der Bodenlinie, Halt vor dem Tor, linkes und rechtes Tischbein (dort steigt die Linie auf die Platte und wieder hinunter), Höhe der Linie auf der Platte,
    // die drei Plätze
    punkte() {
      const auf = x => proj([x, G.HT + G.c0, G.zTop]);
      return { boden: proj([G.bandHalt, G.c0, G.zL])[1], band: proj([G.bandHalt, G.c0, G.zL])[0], xL: auf(G.X0 + G.LW / 2)[0], xR: auf(G.X1 - G.LW / 2)[0], yT: auf(G.TX)[1], docks: G.platz.map(x => auf(x)[0]) };
    },
    bAt: t => zeitVon(t, ZUS_B),
    zeichne(t, L) {
      const a = ansicht(t);
      stellen(-ZUS.kamera.schwenk * RAD * zusSchwenk(t));
      k.zeichne(zeitVon(t, ZUS_B), t, { ...L, W: L.W * a.s, H: L.H * a.s, x: L.x - a.P[0], y: L.y - a.P[1] });
    },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Kontakt ----------
// Feste Kamera, frontal und flach (lage.js KON.kamera), die ganze Tafel im Ausschnitt, unten bündig (Boden auf reg.y1). Die Linie baut seite.js (ART.kon) aus den Bildpunkten der Tafel und der
// Lage des Schlusspunkts im HTML der Karte: punkte() liefert Kartenecken, Falz, Boden, Pfosten und oberen Rand der Tafel in Bühnenpixeln.
export async function kontakt({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "kontakt" });
  const m = await modelleKon(k.K);
  k.fertig();
  const G = m.G, z = G.ZB + G.C0;
  const cam = kamera(k.camera, KON.kamera, fmt, fassungKon(G), [0, G.by1 / 2, 0]);
  return {
    fmt, G,
    passen(W, H, reg) { k.groesse(W, H); cam.passen(W, H, { ...reg, anker: "unten" }); },
    punkte() {
      const p = (x, y) => cam.px(x, y, z);
      const [kx0, ky1] = p(G.kx0, G.ky1), [kx1, ky0] = p(G.kx1, G.ky0), xF = p(G.falzX, G.ky1)[0];
      return { karte: { x0: kx0, x1: kx1, y0: ky1, y1: ky0, xF }, boden: p(G.xl, 0)[1], xl: p(G.xl, 0)[0], xr: p(G.xr, 0)[0], yRand: p(0, G.yRand)[1],
        tafel: { x0: p(G.bx0, 0)[0], x1: p(G.bx1, 0)[0], y0: p(0, G.by1)[1] } };
    },
    zeichne(b, L) { k.zeichne(b, 0, L); },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}
