// 3D der Seite: EIN WebGL-Renderer mit durchsichtigem Hintergrund auf einem festen Canvas über dem ganzen Fenster, darin die Szenen Neue Website und Migration (je ein Faltmodell, eigene Kamera).
// seite.js lädt diese Datei erst, wenn der erste Abschnitt naht (dynamischer Import, damit auch three.js), und ruft dann nur noch auf:
//  - start(canvas, dpr), groesse(cw, ch, dpr), leeren()        Renderer und Canvas
//  - await neueWebsite({ narrow }) / await migration({ narrow })   baut eine Szene; Ergebnis: passen(W, H, region), weg(railX, exitX), zeichne(zustand, lage), verbergen(), bewegt(ms)
// passen(): Kamera (Höhe und Sichtfeld aus lage.js, Blick geradeaus von vorn) so, dass die aufgebauten Geräte den Ausschnitt region (Pixel der Bühne W × H) füllen. Beim Zeichnen bekommt die Kamera
// den Bildausschnitt der Bühne im Fenster (lage: Lage der Bühne), die Modelle stehen damit genau im Seitenlayout und scrollen mit ihm.
// weg(): Weg der roten Linie in Bühnenpixeln. Neue Website: Schiene von oben, Bodenlinie vor den Geräten mit drei Halten, rechts hinunter. Migration: drei Stücke wie migration-modelle (A in den
// Stecker des Röhrenmonitors, B in den Fuß des Flachbildschirms, C aus dem Fuß nach rechts und hinunter); dazwischen ist der Punkt im Gerät (Zeiger im Bildschirm). Dazu D, die Brücke zwischen
// den Anschlüssen des Röhrenmonitors, die eingeblendet wird, wenn er sich flach legt (sonst risse die Linie im Endzustand ab).
import * as THREE from "three";
import { kern } from "./kern-klein.js";
import { modelle as modelleNW } from "./modelle-neuewebsite.js";
import { modelle as modelleMig } from "./modelle-migration.js";
import { HZ, bVon } from "./ablauf.js";
import { NW, MIG, fassungNW, linieNW, fassungMig, wegMig } from "./lage.js";
import { tronWeg } from "./tron.js";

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

// ---------- Neue Website ----------
export async function neueWebsite({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "neuewebsite" });
  const m = await modelleNW(k.K, fmt);
  k.fertig();
  const GS = m.GS, LN = linieNW(GS), P = fassungNW(GS);
  const mitte = [(Math.min(...GS.map(g => g.box.x0)) + Math.max(...GS.map(g => g.box.x1))) / 2, 1.2, LN.z / 2];
  const cam = kamera(k.camera, NW.kamera, fmt, P, mitte);
  return {
    fmt,
    passen(W, H, reg) { k.groesse(W, H); cam.passen(W, H, reg); },
    // Linie in Bühnenpixeln: Schiene bei railX von oben (−6) bis zur Bodenlinie, darauf nach rechts an den drei Geräten vorbei (Halte), bei exitX hinunter unter den Rand der Bühne.
    // Ergebnis: d (SVG-Pfad), halte [{ x, y, l }] (l = Länge bis zum Halt), len
    weg(railX, exitX, r = 28) {
      const H = cam.H, y = cam.px(GS[0].cx, 0, LN.z)[1], xs = LN.xs.map(x => cam.px(x, 0, LN.z)[0]);
      const d = `M${f1(railX)},-6` + ecken([railX, -6], [[railX, y], [exitX, y], [exitX, H + 30]], r);
      const quer = (y + 6 - r) + Math.PI * r / 2;                                    // Länge bis zum Beginn der Bodenlinie
      const halte = xs.map(x => ({ x, y, l: quer + (x - railX - r) }));
      const len = quer + (exitX - railX - 2 * r) + Math.PI * r / 2 + (H + 30 - y - r);
      return { d, halte, len, y };
    },
    zeichne(b, L) { k.zeichne(b, 0, L); },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}

// ---------- Migration ----------
export async function migration({ narrow }) {
  const fmt = narrow ? "n" : "d", k = kern(renderer, { narrow, name: "migration" }), K = k.K;
  K.hz = HZ; K.szT = 0;
  const m = await modelleMig(K, fmt);
  k.fertig();
  const G = m.G;
  const cam = kamera(k.camera, MIG.kamera, fmt, fassungMig(G), [(G.X0 + G.XN + G.SW / 2) / 2, 1.8, (G.ZF + G.ZFB) / 2]);
  return {
    fmt, G,
    passen(W, H, reg) { k.groesse(W, H); cam.passen(W, H, reg); },
    // Linie in Bühnenpixeln: A (Schiene bei railX von oben, am Boden zum Stecker), B (aus dem Röhrenmonitor in den Fuß des Flachbildschirms), C (aus dem Fuß nach rechts bis exitX, hinunter)
    weg(railX, exitX, r = 22) {
      const H = cam.H, yRow = cam.px(G.X0 - 1, G.c0, G.zL)[1];
      const xs = cam.aufEbeneZ(railX, yRow, G.zL).x;
      const wg = tronWeg(wegMig(G, xs), { r: .3 });
      if (wg.fehler && wg.fehler.length) console.warn("[gesamt] Weg der Linie (Migration):", wg.fehler);
      const s = [0]; for (let i = 1; i < wg.pts.length; i++) { const a = wg.pts[i - 1], b = wg.pts[i]; s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
      const bei = q => { let i = 1; while (i < s.length - 1 && s[i] < q) i++; const a = wg.pts[i - 1], b = wg.pts[i], u = (q - s[i - 1]) / Math.max(1e-9, s[i] - s[i - 1]); return a.map((v, j) => v + (b[j] - v) * u); };
      const stueck = (q0, q1) => { const out = [bei(q0)]; for (let i = 0; i < s.length; i++) if (s[i] > q0 + 1e-6 && s[i] < q1 - 1e-6) out.push(wg.pts[i]); out.push(bei(q1)); return out.map(p => cam.px(...p)); };
      const kette = P => P.map(([x, y]) => `L${f1(x)},${f1(y)}`).join("");
      const mk = wg.marken;
      const PA = stueck(0, mk.alt_in), yA = PA[0][1], PA2 = PA.filter(p => p[0] > railX + r + .5);
      const A = `M${f1(railX)},-6L${f1(railX)},${f1(yA - r)}Q${f1(railX)},${f1(yA)} ${f1(railX + r)},${f1(yA)}${kette(PA2)}`;
      const PB = stueck(mk.alt_aus, mk.mit_in), B = `M${f1(PB[0][0])},${f1(PB[0][1])}${kette(PB.slice(1))}`;
      const p0 = cam.px(...bei(mk.puls));
      const C = `M${f1(p0[0])},${f1(p0[1])}` + ecken(p0, [[Math.max(exitX, p0[0] + 2 * r), p0[1]], [Math.max(exitX, p0[0] + 2 * r), H + 30]], r);
      const da = PA[PA.length - 1], D = `M${f1(da[0])},${f1(da[1])}L${f1(PB[0][0])},${f1(PB[0][1])}`;
      return { A, B, C, D, docks: { alt: da, mit: PB[PB.length - 1] }, exitX: Math.max(exitX, p0[0] + 2 * r) };
    },
    zeichne(szT, L) { k.zeichne(bVon(szT), szT, L); },
    verbergen: k.verbergen, bewegt: k.bewegt
  };
}
