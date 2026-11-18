// Kleiner Kern für die Modelle auf der normalen Seite: das, was die Szene Migration vom großen Kern (entwurf-2026-11/seite/kern.js) erwartet, ohne die Welt.
// Gebaut wird der Bausatz K (Faltmodell aus falt.js, Bauteile kit(), Drucke K.decal, K.onPanel, K.anim, K.post, Kamera, Leinwand) und ein einziger WebGL-Renderer mit durchsichtigem Hintergrund.
// Kein Bogen, kein Boden, keine Nachbearbeitung, kein Schatten aus der Welt: das Papier der Seite ist der Boden. Das Papier der Modelle ist so beleuchtet, dass flach liegendes Papier genau
// die Seitenfarbe hat (LICHT unten: nach oben 1, Wände dunkler), damit liegende Bastelpläne ohne Kante in die Seite übergehen.
// Reihenfolge je Zeichnen (wie kern.js): Faltmodell rechnen (update), Bastelspur (uB), Anzeigen der Szene (anims), Matrizen, Deckkraft der Drucke, Zeichnen, dann HTML über den Bildschirmen (posts).
import * as THREE from "three";
import { Model, kit, paperMaterial, edgeMaterial, rissMaterial, COL, PI, Q, EPS, clamp, sm, mech } from "../../entwurf-2026-11/seite/falt.js";

const win = (b, t0, d) => clamp((b - t0) / d, 0, 1);
// Beleuchtung des Papiers (falt.js: sh = .86 + .14 · max(dif, 0) − .11 · max(−dif, 0), dif = Normale · uL, hier nicht normiert): nach oben dif = 1 (volle Seitenfarbe), vorn .7, rechts .5, links −.5
const LICHT = [.5, 1, .7];
const PRINT_LIFT = .014;

export function kern(canvas, { narrow, dpr }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .5, 300), group = new THREE.Group();
  scene.add(group);
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()), maxTex = Math.min(4096, renderer.capabilities.maxTextureSize || 4096);
  const anims = [], posts = [], prints = [];
  let ruheBis = 0;

  // Textur aus einer Leinwand: sRGB, Mipmaps, schräger Blick scharf
  const texOf = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  // Abtastung der Drucke mit feinerer Mipmap-Stufe (LOD −1), wie kern.js schaerfen(): die Schrift in den Bildschirmen bleibt auch bei Verkleinerung scharf
  const scharf = mat => {
    mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#ifdef USE_MAP\n\tvec4 sdc = texture2D( map, vMapUv, -1.00 );\n\tdiffuseColor *= sdc;\n#endif"); };
    mat.customProgramCacheKey = () => "modelle-druck-scharf";
  };

  // Druck (Leinwand-Textur auf einer Fläche): draw(x, wpx, hpx) zeichnet in Bildpunkten, w × h Welteinheiten; on < 0 immer da, sonst blendet er ab b = on über fade ein (oder pr.sched(b))
  function decal(wpx, hpx, draw, w, h, on, fade = .025) {
    const mk = () => {
      const cv = document.createElement("canvas"), sc = Math.min(1, maxTex / Math.max(wpx, hpx));
      cv.width = Math.max(1, Math.ceil(wpx * sc)); cv.height = Math.max(1, Math.ceil(hpx * sc));
      const x = cv.getContext("2d"); if (sc < 1) x.scale(cv.width / wpx, cv.height / hpx);
      draw(x, wpx, hpx); return cv;
    };
    const mat = new THREE.MeshBasicMaterial({ map: texOf(mk()), transparent: true, opacity: on < 0 ? 1 : 0, depthWrite: false, toneMapped: false, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    scharf(mat);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.renderOrder = 2; mesh.frustumCulled = false; group.add(mesh);
    const pr = { mesh, mat, on, e: 1, w, h, map: mat.map, sc: 1, mk, fade };
    prints.push(pr); return pr;
  }

  const F = Model(), K = kit(F), R = F.root;
  Object.assign(K, {
    F, R, THREE, COL, PI, Q, EPS, sm, mech, win, clamp, narrow,
    schlicht: true, canvas, renderer, camera,
    anim: fn => anims.push(fn),
    post: fn => posts.push(fn),
    add: o => { group.add(o); return o; },
    decal,
    // Druck auf eine Fläche K.panel: Mitte bei (u entlang des Scharniers, v vom Scharnier weg); side wie bei F.attach
    onPanel(nd, pr, u, v, side = 1, q = null, lift = PRINT_LIFT) { F.attach(nd, pr.mesh, nd.uv(u, v), q || nd.n, side, lift); return pr; },
    // Druck flach auf den Boden (liegt, liest sich von vorn)
    onFlat(nd, pr, x, z, lift = .002) { F.attach(nd, pr.mesh, [x, z], [0, -1], 1, lift); return pr; },
    // Kamera steht (kein Scrollen seit kurzem): Nachzeichnen und Hochladen der Bildschirmtexturen fallen dann in keine Bewegung (bildschirm.js)
    ruhe: () => performance.now() > ruheBis
  });

  let M = null, rissMat = null;
  // Nach dem Bau der Szene: Faltmodell abschließen, Flächen, Kanten und Bastellinien in die Szene hängen
  function fertig() {
    M = F.finish();
    rissMat = rissMaterial();
    const paper = paperMaterial();
    paper.uniforms.uL.value = new THREE.Vector3(...LICHT);
    const mesh = new THREE.Mesh(M.geoT, paper), lines = new THREE.LineSegments(M.geoL, edgeMaterial()), riss = new THREE.LineSegments(M.geoR, rissMat);
    for (const o of [mesh, lines, riss]) { o.frustumCulled = false; group.add(o); }
    mesh.renderOrder = 0; lines.renderOrder = 1; riss.renderOrder = 1;
    return M;
  }

  // Zustand b setzen und zeichnen; sichtbar false: nur die HTML-Flächen der Bildschirme ausblenden
  function zeichne(b, szT) {
    if (!M) return;
    K.szT = szT;
    M.update(b, 0);
    rissMat.uniforms.uB.value = b;
    for (const a of anims) a(b, 0);
    group.updateMatrixWorld(true);
    for (const pr of prints) {
      const o = pr.sched ? pr.sched(b) : pr.on < 0 ? 1 : sm((b - pr.on) / pr.fade);
      if (pr.mat.opacity !== o) pr.mat.opacity = o;
      pr.mesh.visible = o > .001;
    }
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    for (const f of posts) f(true);
  }
  const verbergen = () => { for (const f of posts) f(false); };
  const bewegt = ms => { ruheBis = performance.now() + ms; };

  function groesse(W, H, dpr2) {
    if (dpr2) renderer.setPixelRatio(dpr2);
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  return { K, F, R, THREE, renderer, camera, group, fertig, zeichne, verbergen, bewegt, groesse, get modell() { return M; } };
}
