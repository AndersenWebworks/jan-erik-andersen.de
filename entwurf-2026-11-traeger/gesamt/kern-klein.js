// Kleiner Kern für die Modelle auf der Seite: das, was die Szenen vom großen Kern (entwurf-2026-11/seite/kern.js) erwarten, ohne die Welt. Grundlage: entwurf-2026-11-traeger/migration-modelle/kern-klein.js.
// Neu für die Gesamtfassung: der WebGL-Renderer gehört der ganzen Seite (buehne3d.js) und wird hier nur benutzt. Jede Szene (Neue Website, Migration, Shops, Schnittstellen) bekommt mit kern() ihr eigenes Faltmodell,
// ihre Szene und ihre Kamera. Gezeichnet wird mit einem Bildausschnitt (setViewOffset): die Kamera ist auf die Bühne des Abschnitts gerechnet, das Canvas liegt fest über dem ganzen Fenster.
// So stehen die Modelle genau an ihrer Stelle im Seitenlayout und dürfen trotzdem über die Bühne hinaus (Transfer).
// Bausatz K: Faltmodell (falt.js), Bauteile kit(), Drucke K.decal, K.onPanel, K.onFlat, K.anim, K.post, K.schatten, Kamera, Leinwand. Kein Bogen, kein Boden, keine Nachbearbeitung:
// das Papier der Seite ist der Boden. Licht wie migration-modelle: flach liegendes Papier hat genau die Seitenfarbe.
// Neu gegenüber migration-modelle: das Gerüst (F.geruest, Haarlinien des fertigen Geräts vor dem Aufbau) wird gezeichnet; Neue Website braucht es.
import * as THREE from "three";
import { Model, kit, paperMaterial, edgeMaterial, rissMaterial, geruestMaterial, RAND, COL, PI, Q, EPS, clamp, sm, mech } from "./falt.js";

const win = (b, t0, d) => clamp((b - t0) / d, 0, 1);
// Kurz an den Browser abgeben (nächste Aufgabe, Eingaben und Bilder kommen dazwischen); MessageChannel statt setTimeout (keine 4-ms-Bremse, im Hintergrund nicht gedrosselt)
const kanal = typeof MessageChannel === "function" ? new MessageChannel() : null, wartende = [];
if (kanal) kanal.port1.onmessage = () => { const r = wartende.shift(); if (r) r(); };
export const bau = { eilig: false };   // seite.js setzt es, solange eine noch ungebaute Szene bald ins Bild kommt (dann nicht auf Leerlauf warten)
export const pause = () => new Promise(r => { if (kanal) { wartende.push(r); kanal.port2.postMessage(0); } else setTimeout(r, 0); });
// Beleuchtung des Papiers (falt.js): nach oben volle Seitenfarbe, vorn .7, rechts .5, links −.5
const LICHT = [.5, 1, .7];
const PRINT_LIFT = .014;
// Schatten aller Szenen (K.schatten, Polish A1): rand = Zugabe um die Standfläche (Anteil der mittleren Seitenlänge; rund 1,15 × Standfläche), versatz = [nach rechts, nach vorn] als Anteil von
// Breite und Tiefe (höchstens die Zugabe: links und hinten endet er dann an der Standfläche), rund = Eckenradius (Anteil der kürzeren Seite), innen = so weit unter dem Gerät beginnt er
// schon auszulaufen (Anteil der halben kürzeren Seite: zur Mitte hin dichter, eine weiche, an die Standfläche angepasste Ellipse statt einer Matte), a = Deckkraft in der Mitte,
// farbe = Blau des Lichts der Seite (heller als vorher)
const SCHATTEN = { rand: .075, versatz: [.06, .04], rund: .45, innen: .75, a: .3, farbe: [110, 150, 205] };

// schlicht: ohne Tasse, Becher, Pflanze, Lampe (schreibtisch.js); die Eröffnung baut ihren Schreibtisch mit ihnen (schlicht: false)
// tiefe (optional): { far: [von, bis], near: [von, bis] } = Abstände von der Kamera, in denen Papier und Kanten zu Weiß verblassen (far, falt.js FAR 70 … 140) bzw. weggedithert werden (near);
// nur für Szenen mit einer Kamera weit weg (lange Brennweite); zurzeit nutzt es keine Szene, alle behalten die Vorgabe.
// linien (Handy, Runde 25): [Deckkraft-Faktor, Farbfaktor] der Haarlinien, Gerüst und Bastellinien (falt.js uLin); null = unverändert
// rand (Handy): so viele CSS-Pixel vor dem rechten Rand des Canvas lösen sich Papier und Linien weich auf, randL = [von, bis] links in CSS-Pixeln werden sie weich sichtbar (falt.js uRand); Szenen mit Fries oder Treppe, die aus dem Bild laufen, bekommen keine harte Kante
export function kern(renderer, { narrow, name, schlicht = true, tiefe = null, linien = null, rand = 0, randL = null }) {
  const deckMats = [];                                   // alle Linienmaterialien (Kanten, Bastellinien, Gerüst) für deck()
  const linMat = m => { if (m.uniforms && m.uniforms.uLin) { if (linien) m.uniforms.uLin.value.set(linien[0], linien[1]); deckMats.push(m); } return m; };
  const tiefeMat = m => { if (tiefe && m.uniforms) { if (m.uniforms.uFar && tiefe.far) m.uniforms.uFar = { value: new THREE.Vector2(...tiefe.far) }; if (m.uniforms.uNear && tiefe.near) m.uniforms.uNear = { value: new THREE.Vector2(...tiefe.near) }; } return m; };
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .4, 300), group = new THREE.Group();
  scene.add(group);
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()), maxTex = Math.min(4096, renderer.capabilities.maxTextureSize || 4096);
  const anims = [], posts = [], prints = [], varianten = [];
  let ruheBis = 0;

  // Textur aus einer Leinwand: sRGB, Mipmaps, schräger Blick scharf
  const texOf = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  // feinere Mipmap-Stufe (LOD −1) wie kern.js schaerfen(): Schrift und Fotos in den Bildschirmen bleiben auch verkleinert scharf
  const scharf = mat => {
    mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#ifdef USE_MAP\n\tvec4 sdc = texture2D( map, vMapUv, -1.00 );\n\tdiffuseColor *= sdc;\n#endif"); };
    mat.customProgramCacheKey = () => "modelle-druck-scharf";
  };

  // Druck (Leinwand-Textur auf einer Fläche): draw(x, wpx, hpx) zeichnet in Bildpunkten, w × h Welteinheiten; on < 0 immer da, sonst blendet er ab b = on über fade ein (oder pr.sched(b))
  // Leistung (Szenenbau in Zeitscheiben, 25.11.2026): Die Leinwand wird sofort angelegt (Größe, Textur), das Zeichnen darauf kommt in die Schlange und läuft in zeichnen() in Scheiben zwischen den
  // Aufgaben des Browsers (ein Druck je Aufgabe; vorher rechnete der ganze Bau am Stück, am Handy bis 475 ms). Ergebnis und Reihenfolge der Zeichenaufrufe bleiben dieselben; vor fertig() ist alles gezeichnet.
  const jobs = [];
  function decal(wpx, hpx, draw, w, h, on, fade = .025) {
    const sc = Math.min(1, maxTex / Math.max(wpx, hpx));
    const leinwand = () => {
      const cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.ceil(wpx * sc)); cv.height = Math.max(1, Math.ceil(hpx * sc));
      return cv;
    };
    const malen = cv => { const x = cv.getContext("2d"); if (sc < 1) x.scale(cv.width / wpx, cv.height / hpx); draw(x, wpx, hpx); };
    const mk = () => { const cv = leinwand(); malen(cv); return cv; };
    const cv0 = leinwand(); if (M) malen(cv0); else jobs.push(() => malen(cv0));   // nach fertig() (M gesetzt) sofort, sonst in die Schlange
    const mat = new THREE.MeshBasicMaterial({ map: texOf(cv0), transparent: true, opacity: on < 0 ? 1 : 0, depthWrite: false, toneMapped: false, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    scharf(mat);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.renderOrder = 2; mesh.frustumCulled = false; group.add(mesh);
    const pr = { mesh, mat, on, e: 1, w, h, map: mat.map, sc: 1, mk, fade };
    prints.push(pr); return pr;
  }

  const F = Model(), K = kit(F), R = F.root;
  F.ohneBogen = true;                                    // kein Bogen: kein Abdruck, Bastellinien gehen mit dem Teil (falt.js)
  Object.assign(K, {
    F, R, THREE, COL, PI, Q, EPS, sm, mech, win, clamp, narrow,
    schlicht, canvas: renderer.domElement, renderer, camera,
    anim: fn => anims.push(fn),
    post: fn => posts.push(fn),
    variante: fn => varianten.push(fn),                  // fn(true): Materialien in den anderen Zustand, fn(false): zurück (vorwaermenAsync übersetzt beide)
    add: o => { group.add(o); return o; },
    decal,
    // Druck auf eine Fläche K.panel: Mitte bei (u entlang des Scharniers, v vom Scharnier weg); side wie bei F.attach
    onPanel(nd, pr, u, v, side = 1, q = null, lift = PRINT_LIFT) { F.attach(nd, pr.mesh, nd.uv(u, v), q || nd.n, side, lift); return pr; },
    // Druck flach auf den Boden (liegt, liest sich von vorn)
    onFlat(nd, pr, x, z, lift = .002) { F.attach(nd, pr.mesh, [x, z], [0, -1], 1, lift); return pr; },
    // weicher Schatten in der Farbe des Lichts der Seite unter einem Gerät, solange es steht; sched(b) = Deckkraft. x0 … z1 = Standfläche des Geräts (ohne Zugabe).
    // Polish A1 (P6, 23.11.2026, vorher ein großes sattes Oval, je Szene anders versetzt): für alle Szenen gleich (SCHATTEN) – knapp größer als die Standfläche, hell, weich auslaufend
    // (abgerundetes Rechteck statt Oval: auch lange Modelle wie Treppe und Bretter stehen an den Ecken auf ihm), eine Lichtrichtung (von links oben: nach rechts vorn versetzt)
    schatten(x0, x1, z0, z1, sched, par = R) {
      const S = SCHATTEN, w = x1 - x0, d = z1 - z0, m = S.rand * (w + d) / 2;
      const ox = Math.min(S.versatz[0] * w, m), oz = Math.min(S.versatz[1] * d, m * .6);
      const bw = w + 2 * m, bd = d + 2 * m, W = 256, H = Math.max(32, Math.round(W * bd / bw)), r = S.rund * Math.min(w, d), fi = S.innen * Math.min(w, d) / 2;
      const pr = decal(W, H, (x, cw, ch) => {
        const img = x.createImageData(cw, ch), px = img.data, [cr, cg, cb] = S.farbe;
        for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
          // Abstand zum abgerundeten Rechteck der Standfläche (Welteinheiten), innen negativ
          const qx = Math.abs((i + .5) / cw * bw - bw / 2) - (w / 2 - r), qz = Math.abs((j + .5) / ch * bd - bd / 2) - (d / 2 - r);
          const ab = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
          const u = clamp((ab + fi) / (fi + m), 0, 1), a = S.a * (1 - u * u * (3 - 2 * u));
          const k = 4 * (j * cw + i); px[k] = cr; px[k + 1] = cg; px[k + 2] = cb; px[k + 3] = Math.round(a * 255);
        }
        x.putImageData(img, 0, 0);
      }, bw, bd, 0);
      K.onFlat(par, pr, (x0 + x1) / 2 + ox, (z0 + z1) / 2 + oz, .004);
      pr.sched = sched;
      return pr;
    },
    // Papier für freie Körper außerhalb des Faltmodells (Shops: Lieferschein, letzter Stein), mit dem Licht der Seite
    paperMaterial(col) { const m = tiefeMat(paperMaterial(col)); m.uniforms.uL.value = new THREE.Vector3(...LICHT); return m; },
    // Kamera steht (kein Scrollen seit kurzem): Nachzeichnen und Hochladen der Bildschirmtexturen fallen dann in keine Bewegung (bildschirm.js)
    ruhe: () => performance.now() > ruheBis
  });

  // Schlange der Drucke abarbeiten (Zeitscheiben). Nicht eilig (die Szene ist noch weit weg): je Leerlauf-Fenster des Browsers so viele Drucke, wie hineinpassen (mindestens einer, spätestens nach 0,4 s);
  // eilig (bau.eilig, seite.js: die Szene kommt gleich ins Bild): ein Druck je Aufgabe, dazwischen gibt der Browser Eingaben und Bilder frei. Vor fertig() aufrufen; was dann noch fehlt, zeichnet fertig() sofort.
  const leerlauf = () => new Promise(r => { if (bau.eilig || !window.requestIdleCallback) pause().then(() => r(null)); else requestIdleCallback(r, { timeout: 400 }); });
  async function zeichnen() {
    while (jobs.length) {
      const fenster = await leerlauf();
      do { jobs.shift()(); } while (jobs.length && fenster && fenster.timeRemaining() > 12);
    }
  }
  let M = null, rissMat = null, gerMat = null;
  // Nach dem Bau der Szene: Faltmodell abschließen, Flächen, Kanten, Bastellinien und Gerüst in die Szene hängen
  function fertig() {
    while (jobs.length) jobs.shift()();
    M = F.finish();
    rissMat = linMat(rissMaterial());
    const paper = tiefeMat(paperMaterial());
    paper.uniforms.uL.value = new THREE.Vector3(...LICHT);
    const mesh = new THREE.Mesh(M.geoT, paper), lines = new THREE.LineSegments(M.geoL, linMat(tiefeMat(edgeMaterial()))), riss = new THREE.LineSegments(M.geoR, rissMat);
    for (const o of [mesh, lines, riss]) { o.frustumCulled = false; group.add(o); }
    mesh.renderOrder = 0; lines.renderOrder = 1; riss.renderOrder = 1;
    if (M.geoG) { gerMat = linMat(geruestMaterial()); const gl = new THREE.LineSegments(M.geoG, gerMat); gl.frustumCulled = false; gl.renderOrder = 1; group.add(gl); }
    return M;
  }

  // Bildausschnitt: die Bühne (W × H, Lage x, y im Fenster) liegt im Canvas (cw × ch, CSS-Pixel); die Kamera ist auf die Bühne gerechnet
  function ausschnitt(L) { camera.setViewOffset(L.W, L.H, -L.x, -L.y, L.cw, L.ch); }
  // Zustand b setzen und zeichnen (der Aufrufer leert das Bild einmal je Bild, beide Szenen zeichnen hinein)
  function zeichne(b, szT, L) {
    if (!M) return;
    K.szT = szT;
    M.update(b, K.takt || 0);   // K.takt: Szenen, deren Modell auch bei gleichem Bauzustand b von der Zeit szT abhängt (Migration, Hebung), setzen einen sich ändernden Wert (tiefer Bereich, nur ungleich dem letzten), sonst übersprang falt.js update den Lauf
    rissMat.uniforms.uB.value = b;
    if (gerMat) { gerMat.uniforms.uB.value = b; gerMat.uniforms.uVor.value = F.vorschau; }
    for (const a of anims) a(b, 0);
    group.updateMatrixWorld(true);
    for (const pr of prints) {
      const o = pr.sched ? pr.sched(b) : pr.on < 0 ? 1 : sm((b - pr.on) / pr.fade);
      if (pr.mat.opacity !== o) pr.mat.opacity = o;
      pr.mesh.visible = o > .001;
    }
    ausschnitt(L);
    camera.updateMatrixWorld();
    { const pr = renderer.getPixelRatio(); RAND.set(rand > 0 ? (L.cw - rand) * pr : 1e9, rand > 0 ? L.cw * pr : 2e9, randL ? randL[0] * pr : -2, randL ? randL[1] * pr : -1); }
    renderer.clearDepth();
    renderer.render(scene, camera);
    for (const f of posts) f(true);
  }
  const verbergen = () => { for (const f of posts) f(false); };
  // Vorwärmen (Feinschliff 20.11.2026): einmal in ein einziges Pixel unten links zeichnen und es gleich wieder löschen. Dabei übersetzt der Browser die Shader, lädt Geometrie und Texturen hoch;
  // beim ersten echten Bild der Szene hakt es dann nicht mehr (vorher rund 0,3 s, wenn die Bühne ins Fenster kam). Aufruf durch seite.js nach dem Bau, im Leerlauf; ohne Modell nichts zu tun.
  function vorwaermen() {
    if (!M) return;
    const s = renderer.getSize(new THREE.Vector2());
    M.update(0.5, 0); group.updateMatrixWorld(true);
    for (const pr of prints) { pr.mat.opacity = 1; pr.mesh.visible = true; }
    renderer.setScissor(0, 0, 1, 1); renderer.setScissorTest(true);
    camera.clearViewOffset(); camera.aspect = s.x / Math.max(1, s.y); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    renderer.render(scene, camera);
    for (const p of renderer.info.programs || []) erstbenutzung(p);
    renderer.clear(); renderer.setScissorTest(false);
  }
  // Vorwärmen ohne den Hauptthread zu blockieren (Leistung, 25.11.2026): zuerst die Shader mit compileAsync übersetzen (KHR_parallel_shader_compile: der Browser übersetzt nebenher, das Warten auf den
  // Link im ersten Bild, am Handy 170 ms in einer Aufgabe, entfällt), dann wie vorwaermen() ein Pixel zeichnen (Geometrie und Texturen hochladen). Vorher alle Drucke sichtbar, damit compile sie sieht.
  // Ruckler (01.12.2026, Zählung im Desktop-Chromium): (1) Varianten (K.variante): Materialien, die im Lauf der Szene ihre Programmparameter wechseln (Shops: Lieferschein beim Ein- und Ausblenden
  // durchsichtig), werden in beiden Zuständen übersetzt; vorher linkte der durchsichtige Zustand erst mitten in der Szene. Der Wechsel geschieht in derselben Aufgabe, gezeichnet wird dazwischen nicht.
  // (2) schritt (seite.js, optional): Texturen aller Materialien der Szene einzeln hochladen (initTexture), vor jeder auf schritt() warten (Pause im Scrollen); schritt() → false bricht ab, → "rest" lädt alle übrigen sofort. Auch Texturen von
  // Teilen, die das Pixel des Vorwärmens nicht zeichnet (unsichtbar bei Bauzustand .5 oder außerhalb des Bildes), liegen dann schon auf der Grafikkarte.
  // Erstbenutzung (Ruckler, 01.12.2026): three.js prüft ein Programm (getProgramInfoLog/getShaderInfoLog, Aufbau der Uniform-Liste) erst, wenn es zum ersten Mal gebraucht wird; das war bisher im ersten echten Bild der Szene
  // (Desktop-Zählung: 20 bis 130 ms je Programm mitten im Scrollen, auch wenn der Link beim Vorwärmen längst lief). Hier nach compileAsync, jedes Programm des Renderers für sich nach einer Scrollpause (schritt); ein zweiter Aufruf kostet nichts.
  const erstGeprueft = new WeakSet();
  const erstbenutzung = p => { if (erstGeprueft.has(p)) return; erstGeprueft.add(p); try { p.getUniforms(); p.getAttributes(); } catch (e) { /* dann prüft das erste Bild wie bisher */ } };
  async function erstbenutzungAlle(schritt) { let rest = false; for (const p of renderer.info.programs || []) { if (erstGeprueft.has(p)) continue; if (schritt && !rest) { const w = await schritt(); if (!w) return false; rest = w === "rest"; } erstbenutzung(p); } return true; }
  const TEX_BILD = 200000;
  const bilder = n => new Promise(r => { let k = 0, t = setTimeout(r, 80 * n); const f = () => { if (++k >= n) { clearTimeout(t); r(); } else requestAnimationFrame(f); }; requestAnimationFrame(f); });
  async function vorwaermenAsync(schritt) {
    if (!M) return;
    if (renderer.compileAsync) {
      M.update(0.5, 0); group.updateMatrixWorld(true);
      for (const pr of prints) { pr.mat.opacity = 1; pr.mesh.visible = true; }
      try {
        for (const v of varianten) { v(true); try { renderer.compile(scene, camera); } finally { v(false); } }
        await renderer.compileAsync(scene, camera);
        if (!await erstbenutzungAlle(schritt)) return;
      } catch (e) { /* dann übersetzt vorwaermen() wie bisher beim Zeichnen */ }
    }
    // Ruckler (01.12.2026, Handy-Aufzeichnung der GL-Aufrufe vor jedem Hänger über 100 ms): alle Texturen einer Szene (20 bis 46 Stück, 6 bis 8 Megapixel samt Mipmaps) gingen innerhalb weniger hundert ms an die Grafikkarte,
    // die danach 200 bis 300 ms an einem Stück arbeitete (Adreno, rund 50 ms je Megapixel), der Hauptthread stand still. Jetzt nach je rund 0,2 Megapixel ein Bild Pause, auch wenn die Szene schon eilt ("rest").
    if (schritt) { let rest = false, px = 0; for (const t of texturen()) { if (!rest) { const w = await schritt(); if (!w) return; rest = w === "rest"; } renderer.initTexture(t); px += (t.image.width || t.image.naturalWidth || 0) * (t.image.height || t.image.naturalHeight || 0); if (px >= TEX_BILD) { await bilder(Math.ceil(px / TEX_BILD)); px = 0; } } }
    vorwaermen();
  }
  function texturen() {
    const s = new Set(), auf = v => { if (v && v.isTexture && v.image && (v.image.width || v.image.naturalWidth)) s.add(v); };
    scene.traverse(o => {
      if (!o.material) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        for (const k of ["map", "alphaMap"]) auf(m[k]);
        if (m.uniforms) for (const k in m.uniforms) auf(m.uniforms[k] && m.uniforms[k].value);
      }
    });
    return [...s];
  }
  // Handy: die Bildschirme dieser Szene (HTML) nur innerhalb des Feldes der Modelle zeigen (clip-path, "" hebt auf); das Feld des Canvas setzt seite.js maskeHandy
  const klammer = p => { const r = K.__bsWurzel; if (r) r.style.clipPath = r.style.webkitClipPath = p || ""; };
  // Deckung der Linien (Handy, Runde 27, 24.11.2026; Befund „lose Bleistiftstriche unten rechts im Leeren“ am Übergang Migration → Shops): w 0 … 1 mal die Deckkraft aller Linien der Szene (Kanten, Bastellinien,
  // Gerüst). Der Aufbau einer Szene beginnt mit wenigen verstreuten Linien des Gerüsts; seite.js blendet sie am Anfang des Anlaufs ein (HANDY.einblenden), bis das Gerüst zusammenhängend zu lesen ist.
  let deckW = 1;
  const deck = w => {
    if (w === deckW) return; deckW = w;
    for (const m of deckMats) { const u = m.uniforms.uLin.value; if (m.userData.lin0 === undefined) m.userData.lin0 = u.x; u.x = m.userData.lin0 * w; }
  };
  const bewegt = ms => { ruheBis = performance.now() + ms; };
  // Vorschau-Linien (falt.js F.vorschau, 0 … 1): während einer Kamerafahrt nimmt seite.js (fahrtAnteil) Gerüst, Schnitt und Falz noch nicht stehender Teile zurück; Szenen mit Fahrt reichen es durch (buehne3d.js vorschau)
  const vorschau = v => { F.vorschau = Math.min(1, Math.max(0, v)); };
  // Seitenverhältnis der Bühne (ohne Ausschnitt; passen() in buehne3d.js rechnet die Kamera in Bühnenpixeln)
  function groesse(W, H) { camera.clearViewOffset(); camera.aspect = W / H; camera.updateProjectionMatrix(); }
  return { K, F, R, THREE, camera, group, scene, fertig, zeichnen, zeichne, verbergen, vorwaermen, vorwaermenAsync, bewegt, klammer, deck, vorschau, groesse, name, get modell() { return M; } };
}
