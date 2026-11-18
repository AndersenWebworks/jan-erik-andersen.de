// Die 3D-Bühne des Abschnitts: ein einziger Renderer mit durchsichtigem Hintergrund, feste Kamera, die Modelle der Szene Migration (modelle.js) und der Weg der roten Linie in Bühnenpixeln.
// seite.js lädt diese Datei erst, wenn der Abschnitt naht (dynamischer Import), und ruft dann nur noch groesse(), passen(), weg() und zeichne(szT).
//  - passen(region): rechnet die Kamera (Höhe und Sichtfeld aus lage.js, Blick geradeaus von vorn) so, dass die aufgebauten Geräte den Ausschnitt region (Pixel der Bühne) füllen; die Modelle stehen damit
//    neben der Textspalte der Seite und folgen jeder Fenstergröße. Die Lage der Geräte steht in lage.js.
//  - weg(railX): der Weg der Linie in Bühnenpixeln als drei Stücke (A: von der Schiene links der Geräte zum Stecker des Röhrenmonitors, B: vom Röhrenmonitor in den Fuß des Flachbildschirms,
//    C: aus dem Fuß nach vorn aus dem Bild). Dazwischen ist der Punkt im Gerät (Zeiger im Bildschirm). tron.js rechnet die Linie (Geraden und Viertelkreise) am Boden, hier wird sie mit der Kamera projiziert.
//  - zeichne(szT): Zeit der Haltepunkte (ablauf.js) → Bauzustand b → Faltmodell, Bildschirme, Transfer, Bild.
import { kern } from "./kern-klein.js";
import { modelle } from "./modelle.js";
import { HZ, bVon } from "./ablauf.js";
import { KAMERA, fassung, wegPunkte } from "./lage.js";
import { tronWeg } from "../../entwurf-2026-11/seite/tron.js";

const RAD = Math.PI / 180;

export async function start({ canvas, narrow, dpr }) {
  const fmt = narrow ? "n" : "d";
  const k = kern(canvas, { narrow, dpr });
  const { K, camera, THREE } = k;
  K.hz = HZ; K.szT = 0;
  const m = await modelle(K, fmt);
  k.fertig();
  const G = m.G;
  let W = 1, H = 1;

  // ---------- Kamera ----------
  const pts = fassung(G).map(p => new THREE.Vector3(...p));
  const el = KAMERA.el * RAD, fov = KAMERA.fov[fmt] * RAD;
  const rechts = new THREE.Vector3(1, 0, 0), oben = new THREE.Vector3(0, Math.cos(el), -Math.sin(el));
  let L = 24;
  const T = new THREE.Vector3((G.X0 + G.XN + G.SW / 2) / 2, 1.8, (G.ZF + G.ZFB) / 2);
  const stellen = () => {
    camera.fov = KAMERA.fov[fmt];
    camera.position.set(T.x, T.y + L * Math.sin(el), T.z + L * Math.cos(el));
    camera.lookAt(T); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  };
  const px = (v, out = new THREE.Vector3()) => { out.copy(v).project(camera); return [(out.x + 1) / 2 * W, (1 - out.y) / 2 * H]; };
  // Kamera auf den Ausschnitt rechnen: Abstand so, dass die Punkte hineinpassen, Blickpunkt so, dass sie darin mittig stehen (einige Durchgänge, die Perspektive wirkt nur schwach nach)
  function passen(reg) {
    for (let i = 0; i < 14; i++) {
      stellen();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) { const [x, y] = px(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const s = Math.max((x1 - x0) / (reg.x1 - reg.x0), (y1 - y0) / (reg.y1 - reg.y0));
      L = Math.min(90, Math.max(6, L * s));
      const ppu = H / 2 / (L * Math.tan(fov / 2)), dx = (x0 + x1) / 2 - (reg.x0 + reg.x1) / 2, dy = (y0 + y1) / 2 - (reg.y0 + reg.y1) / 2;
      T.addScaledVector(rechts, dx / ppu).addScaledVector(oben, -dy / ppu);
    }
    stellen();
  }

  // ---------- Weg der roten Linie ----------
  // Punkt der Ebene z = zL, der bei Bildschirm-x railX liegt (waagerechte Linie auf dem Boden liegt im Bild waagerecht)
  const aufBoden = (sx, sy, z) => {
    const n = new THREE.Vector3(sx / W * 2 - 1, 1 - sy / H * 2, .5).unproject(camera), d = n.sub(camera.position), t = (z - camera.position.z) / d.z;
    return camera.position.clone().addScaledVector(d, t);
  };
  function weg(railX) {
    const zE = G.ZFB + 7, yRow = px(new THREE.Vector3(G.X0 - 1, G.c0, G.zL))[1];
    const xs = aufBoden(railX, yRow, G.zL).x;
    const wg = tronWeg(wegPunkte(G, xs, zE), { r: .3 });
    if (wg.fehler && wg.fehler.length) console.warn("[migration-modelle] Weg der Linie:", wg.fehler);
    // Bogenlänge je Punkt, Teilstrecke von s0 bis s1 (Ende genau auf der Marke)
    const s = [0]; for (let i = 1; i < wg.pts.length; i++) { const a = wg.pts[i - 1], b = wg.pts[i]; s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
    const bei = q => { let i = 1; while (i < s.length - 1 && s[i] < q) i++; const a = wg.pts[i - 1], b = wg.pts[i], u = (q - s[i - 1]) / Math.max(1e-9, s[i] - s[i - 1]); return a.map((v, j) => v + (b[j] - v) * u); };
    const stueck = (q0, q1) => { const out = [bei(q0)]; for (let i = 0; i < s.length; i++) if (s[i] > q0 + 1e-6 && s[i] < q1 - 1e-6) out.push(wg.pts[i]); out.push(bei(q1)); return out.map(p => px(new THREE.Vector3(...p))); };
    const f = v => Math.round(v * 10) / 10, kette = P => P.map(([x, y]) => `L${f(x)},${f(y)}`).join("");
    const mk = wg.marken, r = 22;
    // A: Schiene von oben (railX), runde Ecke, dann am Boden entlang zum Stecker
    const PA = stueck(0, mk.alt_in), yA = PA[0][1], PA2 = PA.filter(p => p[0] > railX + r + .5);
    const A = `M${f(railX)},-6L${f(railX)},${f(yA - r)}Q${f(railX)},${f(yA)} ${f(railX + r)},${f(yA)}${kette(PA2)}`;
    const PB = stueck(mk.alt_aus, mk.mit_in), B = `M${f(PB[0][0])},${f(PB[0][1])}${kette(PB.slice(1))}`;
    // C: aus dem Fuß nach vorn, am Ende geradeaus bis unter den Rand der Bühne verlängert
    const PC = stueck(mk.puls, mk.ende), e1 = PC[PC.length - 2], e2 = PC[PC.length - 1], dy = e2[1] - e1[1];
    if (dy > 1e-3 && e2[1] < H + 30) { const t = (H + 30 - e2[1]) / dy; PC.push([e2[0] + (e2[0] - e1[0]) * t, H + 30]); }
    const C = `M${f(PC[0][0])},${f(PC[0][1])}${kette(PC.slice(1))}`;
    return { A, B, C, docks: { alt: PA[PA.length - 1], mit: PB[PB.length - 1] } };
  }

  return {
    fmt, G, modell: m,
    // Größe der Bühne in CSS-Pixeln (und Pixelverhältnis)
    groesse(w, h, d) { W = w; H = h; k.groesse(w, h, d); },
    passen, weg,
    zeichne(szT) { k.zeichne(bVon(szT), szT); },
    verbergen: k.verbergen, bewegt: k.bewegt,
    dispose() { k.renderer.dispose(); }
  };
}
