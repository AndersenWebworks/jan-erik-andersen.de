// Adapter: macht aus einer Szenenfunktion des Faltkerns (falt.js, Szene wie eroeffnung.js) eine Modellfabrik des Probestücks:
//   faltmodell(szene, { hoch, mitte }) -> { gruppe, falten(p), zeit(sek), frei() }
// falten(p): p 0 … 1 -> Baufortschritt b 0 … FALT_BIS (reine Funktion von p)
// zeit(sek): optional; fahrt.js ruft sie für jedes Modell, das sie hat, in jedem Bild mit den Sekunden seit dem Aufstellen auf.
//   Nur Knoten mit clock "t" (Lettern des Namens), die Abdrücke der Lettern und der Statuspunkt brauchen Zeit.
// Aus kern.js (entwurf-2026-11/bogen) übersetzt, nicht kopiert; alles andere dort (Bahn, Kamera, Hash, Frame-Schleife, Balken) entfällt:
//   Druck-Textur printTex :64-92 · mkPrint :95-103 · mkDecal :104-112 · Erweiterung von K :128-196 (ohne onFlat)
//   Aufbau load() :124-213 (Meshes, Raster, Gerüst) · Aktualisierung je Bild :391-401
// Eigene Zutaten des Adapters (stehen so nicht in kern.js): Gruppe mit Mittenversatz, modelMatrix für die Linien-Shader,
//   Raster des Bogens in Modelllage, fog:false an den Drucken, Aufräumen (frei).
import * as THREE from 'three';
import { Model, kit, paperMaterial, edgeMaterial, rissMaterial, geruestMaterial, gridOn, COL, PI, Q, EPS, clamp, sm, mech } from './falt.js';

// Obergrenze von b, bis zu der in der Eröffnung ohne die Textdrucke noch etwas geschieht: Der Statuspunkt blendet ab b .62 ein (.02 lang).
// p = 1 entspricht b = FALT_BIS. Ändert man die Zeitfenster in der Szene, ändert man nur diese Zahl.
export const FALT_BIS = .64;
// Nach so vielen Sekunden stehen Lettern und Abdruck (spätestens b-unabhängig bei 2,2 s); danach rechnet das Modell nur noch bei Änderung von p.
const LETTERN_FERTIG = 2.5;

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const win = (b, t0, d) => clamp((b - t0) / d, 0, 1);
const INK = '#303033', RED = '#d40235', IMPRINT = '#e8e4db';
const PXEM = 120;

// Die Linien-Shader des Faltkerns (Haarkanten, Bastellinien, Gerüst) rechnen in Weltlage und kennen kein modelMatrix.
// Das Modell steht hier in einer verschobenen und gedrehten Gruppe, also wird modelMatrix ergänzt (falt.js bleibt unverändert).
function mitModell(mat) {
  const v = mat.vertexShader.replace(/viewMatrix \* vec4\(/g, 'viewMatrix * modelMatrix * vec4(');
  if (v === mat.vertexShader) throw new Error('faltmodell: Vertex-Shader aus falt.js hat sich geändert, mitModell() anpassen');
  mat.vertexShader = v; return mat;
}

// Der Bogen hat kein aRest/aG; mit ihnen liegt sein Raster in Modelllage und passt zu dem der Teile (sonst läge es in Weltlage und
// verschöbe sich gegen die Linien der Teile, sobald das Modell nicht auf dem Gitter steht)
function rasterLage(geo, pos) {
  const p = geo.attributes.position, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) a.set([p.getX(i) + pos.x, p.getY(i) + pos.y, p.getZ(i) + pos.z], i * 3);
  geo.setAttribute('aRest', new THREE.BufferAttribute(a, 3));
  geo.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(p.count).fill(1), 1));
}

// szene(K) -> { grid }; hoch: Hochformat beim Bau (K.narrow); mitte [x, z]: Punkt des Modells, der im Ursprung der Gruppe liegt
export function faltmodell(szene, { hoch = false, mitte = [0, 0] } = {}) {
  const gruppe = new THREE.Group();
  const inhalt = new THREE.Group(); inhalt.position.set(-mitte[0], 0, -mitte[1]); gruppe.add(inhalt);
  const add = o => { inhalt.add(o); return o; };
  const drucke = [], anims = [], bMats = [], sheets = [];
  const rissMat = mitModell(rissMaterial());

  // ---------- Druck (Canvas-Textur auf der Fläche), kern.js :64-112 ----------
  const texOf = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  function printTex(lines, opt = {}) {
    const em = PXEM, lh = (opt.lh || 1.3) * em;
    // opt.font "marke": Wortmarke N4 (Newsreader variabel, aufrecht 380, kursiv 340, Laufweite -0,018 em)
    const mk = opt.font === 'marke';
    const fam = mk ? '"Newsreader N4", "Newsreader", serif' : opt.font === 'serif' ? '"Newsreader"' : '"Schibsted Grotesk"';
    const font = `${opt.italic ? 'italic ' : ''}${mk ? (opt.italic ? 340 : 380) : opt.font === 'serif' ? 300 : 500} ${em}px ${fam}`;
    if (mk && opt.track === undefined) opt = { ...opt, track: -.018 };
    const cv = document.createElement('canvas'), x = cv.getContext('2d');
    const setF = () => { x.font = font; if (opt.track) x.letterSpacing = (opt.track * em) + 'px'; };
    setF();
    const padX = .16 * em, padY = .1 * em;
    // opt.disc: Radius in em; statt Text eine Scheibe, deren Unterkante auf der Grundlinie sitzt (Schlusspunkt der Marke)
    const ws = opt.disc ? [2 * opt.disc * em] : lines.map(l => x.measureText(l).width), wMax = Math.max(...ws);
    cv.width = Math.ceil(wMax + padX * 2);
    cv.height = Math.ceil(padY * 2 + (lines.length - 1) * lh + em * 1.18);
    setF(); x.fillStyle = opt.col || INK; x.textBaseline = 'alphabetic';
    // opt.outline: nur die Kontur (Abdruck der Lettern als feine Schnittlinie im Bogen); mit opt.fillCol zuerst eine zarte Füllung
    if (opt.outline) { x.strokeStyle = opt.col || INK; x.lineWidth = opt.outline; x.lineJoin = 'round'; }
    const at = i => [padX + (opt.align === 'center' ? (wMax - ws[i]) / 2 : 0), padY + em * .94 + i * lh];
    if (opt.disc) {
      const [ax, ay] = at(0), r = opt.disc * em; x.beginPath(); x.arc(ax + r, ay - r, r, 0, 2 * PI);
      if (opt.outline) { if (opt.fillCol) { x.fillStyle = opt.fillCol; x.fill(); } x.stroke(); } else x.fill();
    } else {
      if (opt.outline && opt.fillCol) { x.fillStyle = opt.fillCol; lines.forEach((l, i) => x.fillText(l, ...at(i))); }
      lines.forEach((l, i) => x[opt.outline ? 'strokeText' : 'fillText'](l, ...at(i)));
    }
    const h = cv.height / em;
    return { tex: texOf(cv), w: cv.width / em, h, padX: padX / em, tw: wMax / em, bfb: h - (padY / em + .94 + (lines.length - 1) * lh / em), rows: ws.map(v => v / em) };
  }
  // Druck: Fläche w × h (Welteinheiten), Mitte im Ursprung; on: b, ab dem der Druck steht (-1 = immer). fog:false, damit der Dunst der Bühne ihn nicht bleicht.
  function mkPrint(lines, e, on, opt = {}) {
    const t = printTex(lines, opt);
    const mat = new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, opacity: on < 0 ? 1 : 0, depthWrite: false, toneMapped: false, fog: false, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const w = t.w * e, h = t.h * e;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.renderOrder = 3; mesh.frustumCulled = false; add(mesh);
    const pr = { mesh, mat, on, e, w, h, t, fade: opt.fade || .02, off: opt.off };
    drucke.push(pr); return pr;
  }
  function mkDecal(wpx, hpx, draw, w, h, on, fade = .025) {
    const cv = document.createElement('canvas'); cv.width = wpx; cv.height = hpx;
    draw(cv.getContext('2d'), wpx, hpx);
    const mat = new THREE.MeshBasicMaterial({ map: texOf(cv), transparent: true, opacity: on < 0 ? 1 : 0, depthWrite: false, toneMapped: false, fog: false, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.renderOrder = 2; mesh.frustumCulled = false; add(mesh);
    const pr = { mesh, mat, on, e: 1, w, h, fade };
    drucke.push(pr); return pr;
  }

  // ---------- Szene bauen, kern.js :124-213 ----------
  const F = Model(), K = kit(F), R = F.root;
  Object.assign(K, {
    F, R, THREE, V, COL, PI, Q, EPS, sm, mech, win, clamp, narrow: hoch,
    anim: fn => anims.push(fn),
    print: mkPrint, decal: mkDecal,
    measure(lines, opt = {}) { const t = printTex(lines, opt); t.tex.dispose(); return t; },
    // Druck auf eine Fläche K.panel: Mitte bei (u entlang des Scharniers, v vom Scharnier weg); side wie bei F.attach
    onPanel(nd, pr, u, v, side = 1, q = null, lift = .002) { F.attach(nd, pr.mesh, nd.uv(u, v), q || nd.n, side, lift); return pr; },
    // Lettern: Zeile steht aus dem Bogen auf (Scharnier an der Grundlinie), im Bogen bleibt ihr Abdruck.
    // x: linke Kante der Schrift, zb: Grundlinie im Bogen. Läuft nach der Zeit seit dem Aufstellen (Name sofort lesbar).
    // opt.foot: Grundlinie genau auf dem Scharnier (Fuß der Lettern = Vorderkante des Abdrucks);
    // opt.imprint { fill, col, line }: Abdruck als zarte Schnittkante statt gefüllter Fläche (ohne beides: wie bisher, Variante A)
    word(lines, e, x, zb, t0, d, opt = {}) {
      const io = opt.imprint;
      const pr = mkPrint(lines, e, -1, opt), im = opt.noImprint ? null : mkPrint(lines, e, -1, io ? { ...opt, col: io.col, fillCol: io.fill, outline: io.line } : { ...opt, col: IMPRINT });
      // heller Abdruck: Textur vormultipliert, sonst mischen die transparenten (schwarzen) Randpixel beim Verkleinern dunkle Säume ein
      if (io && im) { im.t.tex.premultiplyAlpha = true; Object.assign(im.mat, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); }
      const W = pr.t.tw * e, base = opt.foot ? 0 : .2 * e;
      // io.close: der Abdruck schließt sich nach dem Aufstehen (Sekunden nach Ende der Bewegung), es bleibt der Schlitz an der Fußlinie
      if (io && im && io.close !== undefined) { im.tOff = t0 + d + io.close; im.tDur = io.closeDur || .7; }
      if (io && io.slit) F.line(opt.par || R, [x - .015, zb], [x + W + .015, zb], io.slit, COL.INK, .0009);
      if (opt.fold) { // Falzlinie N4: gestrichelt, über Anfang und Ende hinaus, im Bogen auf der Fußlinie. fold: { x0, len, lw, dash, gap, col } in Welteinheiten
        const f = opt.fold, wpx = 2400, hpx = 24, k = wpx / f.len;
        const fd = mkDecal(wpx, hpx, (c, cw, ch) => { c.strokeStyle = f.col; c.lineWidth = f.lw * k; c.setLineDash([f.dash * k, f.gap * k]); c.beginPath(); c.moveTo(0, ch / 2); c.lineTo(cw, ch / 2); c.stroke(); }, f.len, f.len * hpx / wpx, -1);
        F.attach(opt.par || R, fd.mesh, [x + f.x0 + f.len / 2, zb], [0, -1], 1, .0007);
      }
      const L = K.panel(opt.par || R, [x, zb], [x + W, zb], [0, -1], t0, d, opt.ang || Q, { clock: 't', nocut: 1, nofold: 1, over: .07 });
      const u = (pr.w / 2 - pr.t.padX * e), v = base + (pr.h / 2 - pr.t.bfb * e);
      F.attach(L, pr.mesh, L.uv(u, v), [0, -1], 1, .0015);
      if (im) F.attach(opt.par || R, im.mesh, L.uv(u, v), [0, -1], 1, .0006);
      pr.W = W; pr.node = L;
      return pr;
    },
    // Statuspunkt: rote Scheibe, tickt im festen Takt, kein Schein
    ticker(nd, r, p, q, side, on) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: RED, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.55, r * 1.75, 40), new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0, toneMapped: false, fog: false, depthWrite: false }));
      ring.position.z = .0005; g.add(m, ring); add(g);
      F.attach(nd, g, p, q, side, .004);
      anims.push((b, t) => {
        const k = win(b, on, .02); g.visible = k > 0; m.scale.setScalar(sm(k));
        const ph = (t % 1.4) / 1.4, beat = ph < .12 ? Math.sin(ph / .12 * PI) : 0;
        if (k >= 1) m.scale.setScalar(1 + .18 * beat);
        ring.material.opacity = k >= 1 ? .55 * (1 - ph) * (ph < .7 ? 1 : 0) : 0;
        ring.scale.setScalar(1 + ph * .9);
      });
      return g;
    },
    // Kabel aus Papier, zieht sich von seinem Anfang aus
    cable(pts, r, col, t0, d) {
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', .5);
      const TS = 140, RS = 10, geo = new THREE.TubeGeometry(curve, TS, r, RS, false);
      const mesh = add(new THREE.Mesh(geo, paperMaterial(col)));
      anims.push(b => { const k = sm(win(b, t0, d)); geo.setDrawRange(0, Math.floor(k * TS) * RS * 6); mesh.visible = k > 0; });
      return mesh;
    },
    // Bogen: dünne Papierplatte, Oberseite y = 0, feine Haarkante
    sheet(x0, x1, z0, z1, col = '#faf8f3', from = -1) {
      const g = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .03, z1 - z0), paperMaterial(col));
      g.position.set((x0 + x1) / 2, -.0152, (z0 + z1) / 2);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(g.geometry), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: .32, depthWrite: false, fog: false }));
      g.add(e); add(g); sheets.push(g);
      // später Bogen: erscheint erst ab Baufortschritt from
      if (from >= 0) anims.push(b => { g.visible = b >= from; });
      return g;
    }
  });
  const def = szene(K);
  const M = F.finish();
  const mesh = add(new THREE.Mesh(M.geoT, paperMaterial()));
  const lines = add(new THREE.LineSegments(M.geoL, mitModell(edgeMaterial())));
  const riss = add(new THREE.LineSegments(M.geoR, rissMat));
  for (const o of [mesh, lines, riss]) o.frustumCulled = false;
  mesh.renderOrder = 0; lines.renderOrder = 1; riss.renderOrder = 1;
  // Konstruktionsphase: Raster auf dem Bogen und den liegenden Teilen, Gerüst im Raum
  if (def.grid) {
    gridOn(mesh.material, true, def.grid); bMats.push(mesh.material);
    for (const g of sheets) { rasterLage(g.geometry, g.position); gridOn(g.material, true, def.grid); bMats.push(g.material); }
  }
  if (M.geoG) { const gm = mitModell(geruestMaterial()), gl = add(new THREE.LineSegments(M.geoG, gm)); gl.frustumCulled = false; gl.renderOrder = 1; bMats.push(gm); }

  // ---------- Stellung anwenden, kern.js :391-401 ----------
  let b = 0, tl = 0, zeitSek = 0, letztB = NaN, letztT = NaN;
  function bild() {
    if (b !== letztB || tl !== letztT) {
      letztB = b; letztT = tl;
      M.update(b, tl);
      rissMat.uniforms.uB.value = b;
      for (const m of bMats) { if (m.uniforms.uGB) m.uniforms.uGB.value = b; else m.uniforms.uB.value = b; }
      for (const pr of drucke) {
        if (pr.on < 0 && pr.off === undefined && pr.tOff === undefined) continue;
        let o = (pr.on < 0 ? 1 : sm((b - pr.on) / pr.fade)) * (pr.off === undefined ? 1 : 1 - sm((b - pr.off) / .03));
        if (pr.tOff !== undefined) o *= 1 - sm((tl - pr.tOff) / pr.tDur);
        pr.mat.opacity = o; pr.mesh.visible = o > .001;
      }
    }
    for (const a of anims) a(b, zeitSek);
  }
  bild();   // Ruhestellung: Anhänge (Drucke, Falzlinien) stehen an ihren Plätzen, bevor das erste Bild gerendert wird

  return {
    gruppe,
    falten(p) { b = FALT_BIS * clamp(p, 0, 1); bild(); },
    zeit(sek) { zeitSek = sek; tl = Math.min(sek, LETTERN_FERTIG); bild(); },
    // Speicher freigeben (fahrt.js nimmt die Gruppe selbst aus der Szene)
    frei() { inhalt.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) { if (m.map) m.map.dispose(); m.dispose(); } }); }
  };
}
