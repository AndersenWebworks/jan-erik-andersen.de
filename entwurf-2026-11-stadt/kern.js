// Durchgehende Startseite jan-erik-andersen.de, Fassung 2026-11 (entwurf-2026-11/seite/). Gemeinsamer Kern für alle Szenen.
// Grundlage: entwurf-2026-11/bogen/kern.js. Jede Szene ist ein Modul im bisherigen Format (default (K) => { keys, stops, track, … }),
// sie wird als Insel auf den gemeinsamen Boden gestellt (siehe layoutOf() und slotOf()). Die Kamera fährt eine vorab festgelegte, stetige Bahn, die dem roten Punkt am Faden
// folgt: zwischen den Szenen in Mausperspektive hinter dem Punkt, in den Szenen durch die Stützstellen aus kamera/<szene>.js (Ort und Blickziel relativ zum Punkt).
// Es gibt keine Karte und keine Draufsicht. Der Boden ist ein sehr großer Bogen, der zum Horizont in den Dunst ausläuft; weiche Schatten der Modelle (Tiefenkarte,
// shadowPass()); Farben von Dunst, Schatten und Licht an einer Stelle (PAL).
// Ein roter Faden mit Punkt läuft von der Eröffnung durch alle Szenen bis zum Kontakt-Umschlag.
//
// Zusammengeführt aus den Kern-Kopien der Szenen (Herkunft in Klammern):
// - K.add, K.paperMaterial, K.edgeMaterial, K.camera (abschluss, betreuung, modernisierung, schnittstellen)
// - K.link: klickbare Drucke per Raycast (abschluss)
// - K.word: opt.clock "b" (Lettern stehen beim Scrollen auf), opt.on, opt.over, Abdruck schließt nach b (abschluss io.closeB,
//   schnittstellen io.close), ohne close bleibt er (betreuung, modernisierung)
// - pr.sched(b): freie Deckkraft nach b (modernisierung)
// - Lesestellen am Zustand s.fb (modernisierung), s.face: vorgegebene Blickrichtung (stimmen)
// - Schlüssel mit slow: 1 bremsen wie Lesestellen (abschluss)
// - Faden mit lin: gleichmäßiger Lauf (werdegang)
// - Text läuft am Bildrand hinaus und blendet erst unter einem Viertel sichtbarer Fläche weich aus (schnittstellen); Gruppen (pr.grp) gemeinsam
// - Vorgabeszene „erste Variante“ (betreuung, gerwing, shop, werdegang) entfällt: die Seite hat keine Varianten mehr.
// Zustände: #p=0…1 (ganze Seite), #s=<szene> (Szenenanfang), Handy-Ausschnitt #…&w=390&h=844 (Prüfhilfe).
import * as THREE from "three";
import { SCHIBSTED } from "./fonts/schibsted.js";
import { BAHN, RIG, SCHLEIFE, BLATT } from "./stationen.js";
import { blattModell, blattLinienMaterial, blattKantenMaterial, blattBauen } from "./blatt.js";
import { ladeMock } from "./mockup.js";
import { tronWeg } from "./tron.js";
import { fortschritt } from "./fortschritt.js";
import { schrittAnbinden } from "./schritt.js";       // Schrittmodus der Testdatei direkt.html (jede Scroll-Eingabe = ein Schritt zum nächsten Halt), siehe schritt.js
import { flugBauen, flugKurve } from "./flug.js";       // Weg von der Eröffnung zu Haus 1 als kleiner Film mit Papierflieger (Einstellungen, Flugbahn, Flieger), siehe flug.js
import { Model, kit, paperMaterial, edgeMaterial, rissMaterial, geruestMaterial, gridOn, frameOn, FAR, COL, PI, Q, EPS, clamp, sm, mech, bounce } from "./falt.js";
import { EffectComposer, RenderPass, ShaderPass, OutputPass, SMAAPass, Pass, FullScreenQuad } from "three";   // aus dem Bündel vendor/three.min.js (Bau: vendor/three-eintrag.js)

// ---------- Nachbearbeitung (Palette „Mirror's Edge mit Papier“, Erik 22.10.) ----------
// Alle Stellschrauben an einer Stelle. Voll (Desktop): Umgebungsverdeckung (SSAO aus der Tiefe, halbe Auflösung) → Belichtung, kühle Abstimmung, Vignette →
// Tonemapping → SMAA. Leicht (Handy, schwache Grafik): nur Tonemapping und SMAA. Keine Tiefenunschärfe, keine Bewegungsunschärfe,
// keine chromatische Aberration, keine Linsenreflexe. Hash fx=aus|leicht|voll erzwingt eine Stufe (Prüfung).
const FX = {
  exposure: 1.2,                     // Belichtung nur in der leichten Stufe (Handy)
  lift: .45,                         // Überstrahlung (voll): helle Flächen werden um bis zu diesen Anteil angehoben (ab Helligkeit .5 weich zugeschaltet), Dunkles und Schrift bleiben
  tone: THREE.NeutralToneMapping,    // Khronos PBR Neutral: Farben (das Rot) bleiben, nur die Lichter werden weich zusammengeschoben
  aoStrength: .28, aoRadius: .3, aoBias: .02, aoFade: [45, 110], aoTint: [.50, .62, .84],     // Stärke, Radius (Welteinheiten), Bias, Ausblendung nach Ferne, Farbe der Verdeckung (bläulich)
  tint: [.99, 1.0, 1.025],           // kühle Abstimmung (Multiplikation im linearen Licht)
  vignette: .05                      // Abdunklung in den Ecken (Anteil), kaum sichtbar
};
const FSQ_VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
// Umgebungsverdeckung nur aus der Tiefe des Hauptbildes (kein zweiter Szenendurchlauf): Position im Blickraum aus der Tiefe, Normale aus den Nachbarn,
// 12 Proben in der Halbkugel, je Pixel gedreht; danach tiefenbewusstes Weichzeichnen und Mischung ins Bild.
class AOPass extends Pass {
  constructor(camera) {
    super();
    this.camera = camera; this.needsSwap = true;
    const mk = (frag, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: FSQ_VERT, fragmentShader: frag, depthTest: false, depthWrite: false });
    const kern = []; for (let i = 0; i < 12; i++) {
      const a = i * 2.399963, z = (i + .5) / 12, r = Math.sqrt(1 - z * z), s = .25 + .75 * Math.pow((i + 1) / 12, 2);
      kern.push(new THREE.Vector3(Math.cos(a) * r * s, Math.sin(a) * r * s, z * s));
    }
    this.aoMat = mk(`
      uniform sampler2D tDepth; uniform mat4 uProj; uniform mat4 uProjInv; uniform vec2 uTexel; uniform float uRadius; uniform float uBias; uniform vec3 uK[12];
      varying vec2 vUv;
      vec3 vp(vec2 uv) { float d = texture2D(tDepth, uv).r; vec4 c = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return c.xyz / c.w; }
      void main() {
        float d0 = texture2D(tDepth, vUv).r;
        if (d0 >= 0.99999) { gl_FragColor = vec4(1.0, 1e4, 0.0, 1.0); return; }
        vec3 P = vp(vUv);
        vec3 pr = vp(vUv + vec2(uTexel.x, 0.0)), pl = vp(vUv - vec2(uTexel.x, 0.0)), pu = vp(vUv + vec2(0.0, uTexel.y)), pd = vp(vUv - vec2(0.0, uTexel.y));
        vec3 dx = abs(pr.z - P.z) < abs(P.z - pl.z) ? pr - P : P - pl;
        vec3 dy = abs(pu.z - P.z) < abs(P.z - pd.z) ? pu - P : P - pd;
        vec3 N = normalize(cross(dx, dy)); if (dot(N, -P) < 0.0) N = -N;
        float ang = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        vec3 T0 = normalize(abs(N.y) < 0.9 ? cross(N, vec3(0.0, 1.0, 0.0)) : cross(N, vec3(1.0, 0.0, 0.0))), B0 = cross(N, T0);
        vec3 T = T0 * cos(ang) + B0 * sin(ang), B = cross(N, T);
        float occ = 0.0;
        for (int i = 0; i < 12; i++) {
          vec3 s = uK[i]; vec3 sp = P + (T * s.x + B * s.y + N * s.z) * uRadius;
          vec4 pc = uProj * vec4(sp, 1.0); vec2 suv = pc.xy / pc.w * 0.5 + 0.5;
          if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) continue;
          float sz = vp(suv).z;
          float range = smoothstep(0.0, 1.0, uRadius / max(abs(P.z - sz), 1e-4));
          occ += (sz >= sp.z + uBias * (1.0 + abs(P.z) * 0.02) ? 1.0 : 0.0) * range;
        }
        gl_FragColor = vec4(1.0 - occ / 12.0, -P.z, 0.0, 1.0);
      }`, { tDepth: { value: null }, uProj: { value: new THREE.Matrix4() }, uProjInv: { value: new THREE.Matrix4() }, uTexel: { value: new THREE.Vector2() }, uRadius: { value: FX.aoRadius }, uBias: { value: FX.aoBias }, uK: { value: kern } });
    this.blurMat = mk(`
      uniform sampler2D tAO; uniform vec2 uDir;
      varying vec2 vUv;
      void main() {
        vec2 c = texture2D(tAO, vUv).rg; float sum = 0.0, wsum = 0.0;
        for (int i = -3; i <= 3; i++) {
          vec2 s = texture2D(tAO, vUv + uDir * float(i)).rg;
          float w = exp(-float(i * i) / 5.0) * exp(-abs(s.g - c.g) / max(0.04 * c.g, 0.02));
          sum += s.r * w; wsum += w;
        }
        gl_FragColor = vec4(sum / wsum, c.g, 0.0, 1.0);
      }`, { tAO: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.mixMat = mk(`
      uniform sampler2D tDiffuse; uniform sampler2D tAO; uniform float uStrength; uniform vec3 uTint; uniform vec2 uFade;
      varying vec2 vUv;
      void main() {
        vec4 c = texture2D(tDiffuse, vUv); vec2 a = texture2D(tAO, vUv).rg;
        float k = (1.0 - a.r) * uStrength * (1.0 - smoothstep(uFade.x, uFade.y, a.g));
        gl_FragColor = vec4(c.rgb * mix(vec3(1.0), uTint, clamp(k, 0.0, 1.0)), c.a);
      }`, { tDiffuse: { value: null }, tAO: { value: null }, uStrength: { value: FX.aoStrength }, uTint: { value: new THREE.Vector3(...FX.aoTint) }, uFade: { value: new THREE.Vector2(...FX.aoFade) } });
    this.fsq = new FullScreenQuad(this.aoMat);
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rtA = new THREE.WebGLRenderTarget(1, 1, o); this.rtB = new THREE.WebGLRenderTarget(1, 1, o);
  }
  setSize(w, h) { this.rtA.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); this.rtB.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); }
  render(renderer, writeBuffer, readBuffer) {
    const cam = this.camera, f = this.fsq;
    this.aoMat.uniforms.tDepth.value = readBuffer.depthTexture;
    this.aoMat.uniforms.uProj.value.copy(cam.projectionMatrix); this.aoMat.uniforms.uProjInv.value.copy(cam.projectionMatrixInverse);
    this.aoMat.uniforms.uTexel.value.set(2 / readBuffer.width, 2 / readBuffer.height);
    f.material = this.aoMat; renderer.setRenderTarget(this.rtA); f.render(renderer);
    const tx = 1 / this.rtA.width, ty = 1 / this.rtA.height;
    this.blurMat.uniforms.tAO.value = this.rtA.texture; this.blurMat.uniforms.uDir.value.set(tx, 0);
    f.material = this.blurMat; renderer.setRenderTarget(this.rtB); f.render(renderer);
    this.blurMat.uniforms.tAO.value = this.rtB.texture; this.blurMat.uniforms.uDir.value.set(0, ty);
    renderer.setRenderTarget(this.rtA); f.render(renderer);
    this.mixMat.uniforms.tDiffuse.value = readBuffer.texture; this.mixMat.uniforms.tAO.value = this.rtA.texture;
    f.material = this.mixMat; renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); f.render(renderer);
  }
  dispose() { this.rtA.dispose(); this.rtB.dispose(); this.aoMat.dispose(); this.blurMat.dispose(); this.mixMat.dispose(); this.fsq.dispose(); }
}
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uLift: { value: FX.lift }, uTint: { value: new THREE.Vector3(...FX.tint) }, uVig: { value: FX.vignette } },
  vertexShader: FSQ_VERT,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uLift; uniform vec3 uTint; uniform float uVig; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float v = 1.0 - uVig * smoothstep(0.25, 0.75, length(vUv - 0.5));
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      gl_FragColor = vec4(c.rgb * (1.0 + uLift * smoothstep(0.5, 1.0, l)) * uTint * v, c.a);
    }`
};
// samples: Kantenglättung des Renderziels (MSAA, 10.11.2026, Fundament: ohne sie Treppchen an Linie und Kanten; SMAA allein glättet die feinen Haarkanten nicht).
// Die Tiefentextur wird aus dem Mehrfachpuffer aufgelöst (three: resolveDepthBuffer), die AO liest sie wie bisher.
function makePost(renderer, scene, camera, W, H, pr, samples = 0) {
  renderer.toneMapping = FX.tone;
  const dt = new THREE.DepthTexture(W * pr, H * pr); dt.type = THREE.UnsignedIntType;
  const maxS = renderer.capabilities.maxSamples || 0;
  const rt = new THREE.WebGLRenderTarget(W * pr, H * pr, { type: THREE.HalfFloatType, depthTexture: dt, depthBuffer: true, samples: Math.min(samples, maxS) });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(pr); composer.setSize(W, H);
  const ao = new AOPass(camera), grade = new ShaderPass(GradeShader);
  const out = new OutputPass(), smaa = new SMAAPass(W * pr, H * pr);
  for (const p of [new RenderPass(scene, camera), ao, grade, out, smaa]) composer.addPass(p);
  const full = [ao, grade];
  let lastMode = "";
  return {
    composer, samples: rt.samples, grade,
    resize(w, h, ratio) { composer.setPixelRatio(ratio); composer.setSize(w, h); },
    // mode: "voll" | "leicht"
    draw(mode) {
      if (mode !== lastMode) { lastMode = mode; for (const p of full) p.enabled = mode === "voll"; renderer.toneMappingExposure = mode === "voll" ? 1 : FX.exposure; }
      composer.render();
    }
  };
}

const win = (b, t0, d) => clamp((b - t0) / d, 0, 1);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

function bytes(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
const schriftAdd = async (fam, style, b64) => { const ff = new FontFace(fam, bytes(b64), { style }); await ff.load(); document.fonts.add(ff); };
// Schriften für Start und Eröffnung (kritisch, vor dem ersten 3D-Bild): Schibsted Grotesk (Kernsatz, Beschriftungen), Marke N4 (aus der Seite), Inter und JetBrains Mono (Bildschirme)
export async function loadFonts() {
  await Promise.all([
    schriftAdd("Schibsted Grotesk", "normal", SCHIBSTED),
    ladeMock(import.meta.url).catch(e => console.warn("Mockup-Schriften:", e)),
    // Marke N4: variable Newsreader aus der Seite (@font-face "Newsreader N4"), Gewichte 380 / 340 im Canvas
    Promise.all(['380 120px "Newsreader N4"', 'italic 340 120px "Newsreader N4"'].map(f => document.fonts.load(f, "Jan-Erik Andersen"))).catch(() => {})
  ]);
}
// Newsreader (aufrecht, kursiv) braucht erst die zweite Szene (Gerwing und alle danach): im Hintergrund nachladen, bevor sie gebaut wird
let schriftenSpaeter = null;
export function loadFontsSpaeter() {
  return schriftenSpaeter || (schriftenSpaeter = import("./fonts/newsreader.js").then(m => Promise.all([schriftAdd("Newsreader", "normal", m.NEWSREADER), schriftAdd("Newsreader", "italic", m.NEWSREADER_KURSIV)])).catch(e => { schriftenSpaeter = null; throw e; }));
}
// Monotone kubische Interpolation (Fritsch–Carlson)
function pchip(xs, ys) {
  const n = xs.length, d = [], m = new Array(n);
  if (n === 1) return () => ys[0];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / Math.max(1e-9, xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else { const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]), w2 = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]); m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  }
  return x => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
export function seite(renderer, SEQ, opt = {}) {
  // Renderschleife nur bei Bedarf (siehe frame()): pulse meldet den Puls des roten Punktes (einzige Daueranimation), wake() weckt die Schleife
  const pulse = { on: false }, PULSE_T = 1.4, _pulseP = new THREE.Vector3();
  let wake = () => {};
  const dbg = m => { if (typeof window !== "undefined" && window.__dbg) window.__dbg(m); };       // Diagnose (Hash "dbg"), siehe index.html
  dbg("Kern gestartet");
  const canvas = renderer.domElement;
  renderer.setClearColor(0xffffff, 1);
  renderer.localClippingEnabled = true;
  // ---------- Farben von Dunst, Schatten und Licht: alle an dieser einen Stelle (Palette „Mirror's Edge mit Papier“, Erik 22.10.) ----------
  // Die Papier- und Bauteilfarben selbst setzt nicht dieser Kern (falt.js, die Szenen); hier nur, was im Kern entsteht: Boden, Parzellenbogen, Raster, Dunst,
  // Hintergrund, Schatten und die Richtung des Lichts für die Schatten.
  const PAL = {
    hazeStart: "#ffffff",         // Dunst und Hintergrund am Startbild (wie das HTML-Vorbild)
    hazeNear: "#f3f8fd",          // Dunst der mittleren Ferne (ab den ersten Scrollschritten)
    hazeFar: "#dfedf9",           // Dunst am Horizont, zugleich Hintergrundfarbe: sehr helles Himmelblau, kein Himmel, keine Wolken
    shadow: "#d6e1ee",            // Schattenfarbe (bläulich): das Papier wird im Schatten mit ihr multipliziert
    shadowStrength: .5,          // Mischung zur Schattenfarbe im vollen Schatten (0 … 1)
    ground: "#e7edf4",            // Boden (Tisch) unter den Parzellen
    plate: "#f8fafd",             // Bogen jeder Parzelle
    gridInk: "#6a7584",           // Linienfarbe des Rasters am Boden
    gridMinor: .035, gridMajor: .07,     // Deckkraft der feinen Linien (alle 2 Einheiten) und der kräftigen (alle 10): nur noch ganz zart unter den Höhenlinien
    penumbra: 1.8,                // Weichzeichner der Schattenkante in Texeln der Schattenkarte (klein = klarer umrissen)
    light: [-.45, .8, .5]         // Richtung zum Licht (Welt), bestimmt die Richtung der Schatten
  };
  // Gemeinsame Uniforms aller Papier-Shader. uHaze/uHazeF: Dunstfarbe nah und fern, uSM/uSMM/uSMP: Schattenkarte (Tiefe aus Richtung des Lichts), ihre Matrix
  // Welt → Licht und (an, Texelgröße, Stärke, Bias), uShC: Schattenfarbe.
  const GROUND_C = new THREE.Color(PAL.ground), WHITE = new THREE.Color(PAL.hazeStart), hazeN = new THREE.Color(PAL.hazeNear), hazeF = new THREE.Color(PAL.hazeFar), hazeC = new THREE.Color(), hazeCF = new THREE.Color();
  const U = { haze: { value: new THREE.Vector3(1, 1, 1) }, hazeF: { value: new THREE.Vector3(1, 1, 1) }, sm: { value: null }, smm: { value: new THREE.Matrix4() },
    smp: { value: new THREE.Vector4(0, 1 / 1024, PAL.shadowStrength, .03) }, shc: { value: new THREE.Vector3() }, korn: { value: 0 } };
  { const c = new THREE.Color(PAL.shadow); U.shc.value.set(c.r, c.g, c.b); }
  const SHADOW_GLSL = `
    uniform vec3 uHaze; uniform vec3 uHazeF; uniform vec3 uShC; uniform sampler2D uSM; uniform mat4 uSMM; uniform vec4 uSMP;
    // Dunstfarbe je Anteil f der Ferne (0 nah … 1 ganz im Dunst): von uHaze zu uHazeF
    vec3 hazeAt(float f) { return mix(uHaze, uHazeF, smoothstep(.45, 1.0, f)); }
    // weicher Schatten (Anteil 0 … 1) auf waagerechten Flächen: 12 gedrehte Proben der Tiefenkarte, Radius rund 5 Texel
    float shadowAmt(vec3 wp, vec3 n) {
      if (uSMP.x < .5 || n.y < .6) return 0.0;
      vec4 sp = uSMM * vec4(wp, 1.0); vec3 sc = sp.xyz / sp.w * .5 + .5;
      float e = min(min(sc.x, 1.0 - sc.x), min(sc.y, 1.0 - sc.y));
      if (e <= 0.0 || sc.z >= 1.0) return 0.0;
      float rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853, s = 0.0;
      for (int i = 0; i < 12; i++) {
        float r = sqrt((float(i) + .5) / 12.0), a = float(i) * 2.399963 + rot;
        float d = texture2D(uSM, sc.xy + vec2(cos(a), sin(a)) * r * ${PAL.penumbra.toFixed(2)} * uSMP.y).r;
        s += step(d, sc.z - uSMP.w);
      }
      return s / 12.0 * smoothstep(0.0, .06, e) * smoothstep(.2, .6, n.y);
    }
    // Farbe im Schatten: das Papier mal Schattenfarbe, gemischt nach Schattenanteil und Stärke
    vec3 shaded(vec3 c, float s) { return mix(c, c * uShC, s * uSMP.z); }
    // Papierkorn (nur Welt „schlicht“, uKorn > 0; sonst Faktor 1): feines Korn, liegende Fasern und eine wolkige Tönung auf waagerechten Flächen, als Faktor auf die Papierfarbe.
    // Korn und Fasern blenden aus, bevor sie in der Ferne flimmern (fwidth); die wolkige Tönung bleibt
    uniform float uKorn;
    float pkH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float pkN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(pkH(i), pkH(i + vec2(1.0, 0.0)), f.x), mix(pkH(i + vec2(0.0, 1.0)), pkH(i + vec2(1.0)), f.x), f.y); }
    float papierKorn(vec2 g) {
      if (uKorn <= 0.0) return 1.0;
      float fk = max(fwidth(g.x), fwidth(g.y));
      float fein = (pkN(g * 26.0) - .5) * (1.0 - smoothstep(.02, .09, fk));
      float faser = (pkN(vec2(g.x * 4.0 + g.y * 1.3, g.y * 70.0)) - .5) * (1.0 - smoothstep(.008, .03, fk));
      return 1.0 + uKorn * (fein * .9 + faser * .6 + (pkN(g * .11) - .5) * .5);
    }`;
  // Papier-Shader der Szenen (falt.js) auf Dunstfarbe und Schatten umstellen: statt Weiß mischt die Ferne zu uHaze, Schatten dunkeln waagerechte Flächen ab
  function patchPaper(m) {
    if (!m || !m.isShaderMaterial || !m.fragmentShader || m.userData.hazed || m.fragmentShader.indexOf("mix(vec3(1.0), c, k)") < 0 || !m.uniforms || !m.uniforms.uFar) return;
    m.fragmentShader = SHADOW_GLSL + m.fragmentShader.replace("vec3 c = vCol * sh * ao;", "vec3 c = vCol * sh * ao;\n    if (n.y > .6) c *= papierKorn(vW.xz);\n    c = shaded(c, shadowAmt(vW, n));").replace("mix(vec3(1.0), c, k)", "mix(hazeAt(1.0 - k), c, k)");
    // gefaltetes Blatt (BLATT_AN): die Szenen stehen nicht mehr auf Höhe 0; die Verschattung stehender Flächen zum Boden hin zählt ab der Ebene der Szene (vL: Szenenkoordinaten) statt ab der Welthöhe
    if (blatt) m.fragmentShader = m.fragmentShader.replace("smoothstep(0.0, 0.8, vW.y)", "smoothstep(0.0, 0.8, vL.y)");
    m.uniforms.uKorn = U.korn; m.uniforms.uHaze = U.haze; m.uniforms.uHazeF = U.hazeF; m.uniforms.uShC = U.shc; m.uniforms.uSM = U.sm; m.uniforms.uSMM = U.smm; m.uniforms.uSMP = U.smp;
    m.userData.hazed = true; m.needsUpdate = true;
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 300);
  const SCHRIFT_ALT = /(^|[#&])schrift=alt(&|$)/.test(location.hash);          // Prüfung: #schrift=alt zeigt Drucke wie vor dem 12.11.2026 (Vorher-Bild)
  const maxAniso = Math.min(SCHRIFT_ALT ? 4 : 16, renderer.capabilities.getMaxAnisotropy());          // Schrift und Drucke bei schrägem Blick (Schriftschärfe 12.11.2026: volle Stufe; Drucke sind wenige, flache Flächen, die Kosten liegen im Rauschen)
  const INK = "#303033", RED = "#d40235", IMPRINT = "#e1e4e9";
  // ---------- Welt „schlicht“, zweiter Teil (Erik, 11.11.2026, Test: Papierbögen und sanfter Himmel; nur mit WELT_SCHLICHT) ----------
  // Statt der runden Inselscheibe liegt jede Szene auf einem rechteckigen Bogen aus dickem Papier (Kasten um den Inhalt, Höhe h, Rand um den Inhalt); der Boden liegt um h tiefer, die Kante bekommt eine
  // Haarlinie und einen weichen Schatten (Fläche knapp über dem Boden, um `wurf` vom Licht weg versetzt, `weich` breit). Papierkorn: SHADOW_GLSL (papierKorn), Stärke `korn`.
  // Himmel: Kugel um die Kamera, am Horizont die Dunstfarbe (nahtlos zum Boden), nach oben ein kühles helles Blau, dazu ein weicher Lichtfleck tief über dem Horizont in der Richtung des Lichts (PAL.light).
  const BOGEN = { h: .16, rand: 1.5, korn: .07, kante: .22, wurf: .35, weich: 1.1, schatten: "#8ea2bc", deck: .3 };
  const HIMMEL = { oben: "#b9d3ee", licht: "#fff6e6", dir: [-.62, .2, .69] };
  // ---------- Licht-Probe (Erik, 13.11.2026, Brainstorming nach „Race the Sun“; Test, nur mit #licht=tag in der Adresse und WELT_SCHLICHT, sonst ändert sich nichts) ----------
  // Farbe nur im Licht, nie auf den Dingen (Erik, 13.11.2026, Bilder aus Mirror's Edge): fester, klarer, kühler Tag über die ganze Fahrt bis zum Schluss (TAG: sattes Himmelsblau, Dunst zum Horizont fast weiß, deutlich blaue
  // Schatten). Die Tabelle LICHT (p = Szenennummer, dazwischen fließend) trägt weitere Stände, falls später einer dazukommt.
  // Verändert werden nur Dunst und Hintergrund (near, far), Himmel (oben, licht, dir), Schattenfarbe (shadow) und die Abstimmung des Gesamtbilds (tint). Die Richtung der Schatten bleibt (LIGHT_DIR):
  // Die Schattenkarte hängt nur an Modell und Auswahl der Szenen und wird nicht je Bild neu gezeichnet; eine wandernde Sonne käme erst im zweiten Schritt, mit Neuzeichnung.
  const LICHT_TAG = new URLSearchParams((location.hash || "").replace(/^#/, "")).get("licht") === "tag";      // fq steht erst weiter unten
  const TAG = { near: "#eef5fc", far: "#dbe9f8", oben: "#7fb0ea", licht: "#fffaf0", dir: HIMMEL.dir, shadow: "#bdd0ec", tint: [.985, 1.0, 1.03] };
  const LICHT = [{ p: 0, ...TAG }, { p: 9, ...TAG }];      // Erik, 13.11.2026: „der abend ab kontakt nicht, wir bleiben im blau“: bis zum Ende derselbe Tag
  const _lc = new THREE.Color(), _ls = new THREE.Color(), _lv = V(), LS = { k: 0, a: LICHT[0], b: LICHT[1] };
  // Stand des Lichts bei p: Dunst, Hintergrund, Schattenfarbe und Abstimmung setzen (der Himmel in lichtHimmel, sobald er gebaut ist)
  function lichtSetzen(p, grade) {
    let j = 0; while (j < LICHT.length - 2 && p > LICHT[j + 1].p) j++;
    const a = LICHT[j], b = LICHT[j + 1], k = smoother(clamp((p - a.p) / (b.p - a.p), 0, 1)); LS.a = a; LS.b = b; LS.k = k;
    hazeN.set(a.near).lerp(_lc.set(b.near), k); hazeF.set(a.far).lerp(_lc.set(b.far), k);
    _ls.set(a.shadow).lerp(_lc.set(b.shadow), k); U.shc.value.set(_ls.r, _ls.g, _ls.b);
    if (grade) grade.uniforms.uTint.value.set(a.tint[0] + (b.tint[0] - a.tint[0]) * k, a.tint[1] + (b.tint[1] - a.tint[1]) * k, a.tint[2] + (b.tint[2] - a.tint[2]) * k);
  }
  function lichtHimmel(u) {
    const { a, b, k } = LS;
    u.uOben.value.set(a.oben).lerp(_lc.set(b.oben), k); u.uLicht.value.set(a.licht).lerp(_lc.set(b.licht), k);
    u.uLD.value.set(a.dir[0] + (b.dir[0] - a.dir[0]) * k, a.dir[1] + (b.dir[1] - a.dir[1]) * k, a.dir[2] + (b.dir[2] - a.dir[2]) * k).normalize();
  }
  const UBS = { value: 0 }, UKA = { value: 0 };                           // UBS: Deckkraft der Bogenschatten, UKA: Deckkraft der Haarlinie an Papierkanten (Bögen der Szenen und Blatt; Material blattKantenMaterial, läuft mit dem Papier in den Dunst)
  let himmel = null;
  function bogenSchatten(w, d) {
    const s = BOGEN.weich * 1.6;
    const m = new THREE.ShaderMaterial({
      uniforms: { uHalb: { value: new THREE.Vector2(w / 2, d / 2) }, uW: { value: BOGEN.weich }, uCol: { value: new THREE.Color(BOGEN.schatten) }, uFar: { value: FAR }, uA: UBS },
      vertexShader: "varying vec2 vP; varying float vDepth; void main() { vP = position.xz; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }",
      fragmentShader: `uniform vec2 uHalb; uniform float uW; uniform vec3 uCol; uniform vec2 uFar; uniform float uA; varying vec2 vP; varying float vDepth;
        void main() {
          vec2 q = abs(vP) - uHalb; float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0), a = 1.0 - smoothstep(-.15 * uW, uW, sd);
          gl_FragColor = vec4(uCol, a * a * uA * (1.0 - smoothstep(uFar.x, uFar.y, vDepth)));
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * s, d + 2 * s).rotateX(-Math.PI / 2), m);
  }
  function bauHimmel() {
    const m = new THREE.ShaderMaterial({
      uniforms: { uHazeF: U.hazeF, uOben: { value: new THREE.Color(HIMMEL.oben) }, uLicht: { value: new THREE.Color(HIMMEL.licht) }, uLD: { value: new THREE.Vector3(...HIMMEL.dir).normalize() }, uK: { value: 0 } },
      vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 uHazeF; uniform vec3 uOben; uniform vec3 uLicht; uniform vec3 uLD; uniform float uK; varying vec3 vD;
        void main() {
          vec3 d = normalize(vD);
          vec3 c = mix(uHazeF, uOben, uK * (1.0 - exp(-max(d.y, 0.0) * 3.2)));
          float s = max(dot(d, uLD), 0.0);
          c = mix(c, uLicht, uK * (.55 * pow(s, 10.0) + .25 * pow(s, 2.5)) * smoothstep(-.02, .12, d.y));
          c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.0;      // feines Rauschen gegen Streifen im Verlauf
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
      side: THREE.DoubleSide, depthWrite: false, depthTest: false
    });
    // Würfel statt Kugel (das Bündel vendor/three.min.js führt keine Kugel): die Farbe hängt nur an der Blickrichtung, die Form sieht man nicht
    const s = new THREE.Mesh(new THREE.BoxGeometry(1400, 1400, 1400), m); s.frustumCulled = false; s.renderOrder = -10; scene.add(s); return s;
  }

  // ---------- Druck (Canvas-Textur auf der Fläche) ----------
  // Auflösung der Drucke: buildScale 1 = volle Pixeldichte, kleiner = Canvas von Anfang an klein gezeichnet (Zeichnen unter ctx.scale, die Maße
  // der Drucke bleiben gleich), nie größer als 1024 px. Entfernte Szenen und die Karte zeigen kleine Drucke, nahe Szenen volle (setScale()).
  const SMALL = .25, SMALL_MAX = 1024;
  // Abstand der Drucke zur Fläche, auf der sie stehen: größer als die Staffelung der Papierebenen (EPS je Ebene, übereinander gestapelte Seiten eines Leporello),
  // sonst liegt der Druck hinter einer Nachbarebene und verschwindet im Raster der Tiefenprüfung (Z-Fighting: ausgefranste, halb verschwundene Schrift)
  const PRINT_LIFT = .014;
  let buildScale = 1;
  const PXEM = 120, MAXTEX = Math.min(innerWidth < innerHeight || innerWidth < 600 ? 2048 : 4096, renderer.capabilities.maxTextureSize || 4096);       // Handy (schmal/hochkant): Druck-Texturen höchstens 2048 px breit
  const texOf = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
  // Schärfe der Drucke in der Fahrt (12.11.2026, Erik: „oft sind die schrift auch blurry“). Am Halt liegt die Schrift als HTML darüber (raumtext.js, bildschirm.js), unterwegs ist es die Textur.
  // Zwei Ursachen im Texturpfad: (1) Mipmaps mit gleichmäßiger Mischung zweier Stufen (Trilinear) nehmen bei 4- bis 7-facher Verkleinerung (PXEM 120 px je em gegen 17 bis 30 px am Bildschirm)
  // die Kantenschärfe; Abtastung mit LOD-Verschiebung LOD_BIAS wählt die feinere Stufe. (2) Die Textur ist sRGB, Mischen und Blenden laufen im linearen Raum: dunkle Schrift auf hellem Grund wird
  // dadurch dünn und blass (HTML-Text hat Kontrastanhebung); der Deckungsgrad der Schrift wird mit pow(a, TEXT_GAMMA) für dunkle Farbe angehoben, für helle Farbe nicht verändert.
  const LOD_BIAS = SCHRIFT_ALT ? 0 : -1, TEXT_GAMMA_DUNKEL = SCHRIFT_ALT ? 1 : .55;
  // Zeilen klappen auf (12.11.2026, Erik: „Zeilenweise hochklappen statt Einblenden“): jede Zeile eines Drucks richtet sich an ihrer Grundlinie (Scharnier, Achse entlang der Zeile) aus der Fläche auf,
  // auf der der Druck steht, von liegend (90° nach hinten geklappt, unsichtbar) bis aufrecht: Anschlag mit kurzem Rückprall (bounce, falt.js), Zeilen kurz versetzt. Nur Verschiebung der Ecken im
  // Vertexshader (ein Winkel je Zeile als Uniform), keine Neuzeichnung der Textur. Der Druck besteht dafür aus einem Streifen je Zeile (klappGeom). Der Auslöser ist der Zeitplan des Drucks (on, fade,
  // sched): steigt seine Deckkraft über KLAPP.an, klappt der Druck auf, fällt sie unter KLAPP.aus, klappt er zurück; Ein- und Ausblenden über die Deckkraft entfällt (die Zeile ist liegend unsichtbar).
  // Schnittstelle für Szenen: K.klappen(pr, cfg) (Beschreibung bei K.klappen im Bausatz der Szene); o.klappen: false in den Druckoptionen schaltet es für einen Druck ab; #klappen=aus in der Adresse schaltet alles ab.
  const KLAPP = { max: 16, dauer: .55, rueck: .32, zeile: .075, anschlag: .1, an: .02, aus: .005, winkel: Math.PI / 2, kappe: .9 };
  const KLAPP_AUS = /(^|[#&])klappen=aus(&|$)/.test(location.hash);
  function schaerfen(mat, dunkel, klapp) {
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTG = { value: dunkel ? TEXT_GAMMA_DUNKEL : 1 };
      sh.fragmentShader = sh.fragmentShader.replace("#include <map_pars_fragment>", "#include <map_pars_fragment>\nuniform float uTG;" + (klapp ? "\nvarying float vFa;" : ""))
        .replace("#include <map_fragment>", "#ifdef USE_MAP\n\tvec4 sdc = texture2D( map, vMapUv, " + LOD_BIAS.toFixed(2) + " );\n\tsdc.a = pow( sdc.a, uTG )" + (klapp ? " * vFa" : "") + ";\n\tdiffuseColor *= sdc;\n#endif");
      if (klapp) {
        sh.uniforms.uKw = { value: klapp.th };
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aLn;\nattribute float aPy;\nuniform float uKw[" + KLAPP.max + "];\nvarying float vFa;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat kth = uKw[int(aLn + .5)], kc = cos(kth), ks = sin(kth), kdy = transformed.y - aPy;\ntransformed.y = aPy + kdy * kc + transformed.z * ks;\ntransformed.z = -kdy * ks + transformed.z * kc;\nvFa = clamp((" + KLAPP.winkel.toFixed(5) + " - kth) / .3, 0.0, 1.0);");
      }
    };
    mat.customProgramCacheKey = () => klapp ? "druck-scharf-klapp" : "druck-scharf";
  }
  // Streifen je Zeile: Zeile i reicht von der Mitte zwischen den Zeilen (so, dass weder Oberlängen der Zeile noch Unterlängen der darüber getrennt werden) bis zur nächsten; Scharnier aPy = Grundlinie
  // (Ort in der Fläche, y nach oben, Mitte der Fläche = 0). w, h Weltmaße der Fläche, e Welteinheiten je em, t Maße des Drucks (printTex), lhEm Zeilenabstand in em
  function klappGeom(w, h, t, e, lhEm, n) {
    const by = i => t.padY + .94 + i * lhEm, grenze = [0];
    for (let i = 1; i < n; i++) { const lo = by(i - 1) + .25, hi = by(i) - .76, mid = (by(i - 1) + by(i)) / 2; grenze.push(lo <= hi ? (lo + hi) / 2 : mid); }
    grenze.push(t.h);
    const pos = [], uv = [], ln = [], py = [], idx = [];
    for (let i = 0; i < n; i++) {
      const y0 = h / 2 - grenze[i] * e, y1 = h / 2 - grenze[i + 1] * e, v0 = 1 - grenze[i] / t.h, v1 = 1 - grenze[i + 1] / t.h, k = pos.length / 3, pv = h / 2 - by(i) * e;
      pos.push(-w / 2, y0, 0, w / 2, y0, 0, -w / 2, y1, 0, w / 2, y1, 0); uv.push(0, v0, 1, v0, 0, v1, 1, v1);
      for (let q = 0; q < 4; q++) { ln.push(i); py.push(pv); }
      idx.push(k, k + 2, k + 1, k + 2, k + 3, k + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(pos.map((v, q) => q % 3 === 2 ? 1 : 0), 3));
    g.setAttribute("aLn", new THREE.Float32BufferAttribute(ln, 1)); g.setAttribute("aPy", new THREE.Float32BufferAttribute(py, 1)); g.setIndex(idx);
    return g;
  }
  const dunkelOf = c => { const m = /^#([0-9a-f]{6})$/i.exec(c || "") || /^#([0-9a-f]{3})$/i.exec(c || ""); if (!m) return true; const h = m[1].length === 3 ? [...m[1]].map(x => x + x).join("") : m[1]; const v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] < .5; };
  function printTex(lines, o = {}) {
    // Marke zweifach aufgelöst (bei Pixeldichte 2 bleiben Überschriften bis rund 120 px Schrift scharf); o.hi (nur die große Wortmarke
    // im Startbild) vierfach: dort bis rund 140 px Schrift. Vierfach überall ergab rund 300 MB Grafikspeicher und Kontextverlust (schwarzer Hintergrund, keine Drucke).
    // o.hi als Zahl über 1: Vielfaches von PXEM (neuewebsite-raum.js: dünne Gewichte 2fach); true oder 1 wie bisher 4fach
    let em = o.hi ? PXEM * (o.hi > 1 ? o.hi : 4) : o.font === "marke" ? PXEM * 2 : PXEM, lh = (o.lh || 1.3) * em;
    // o.font "marke": Wortmarke N4 (Newsreader variabel, aufrecht 380, kursiv 340, Laufweite -0,018 em)
    const mk = o.font === "marke";
    // o.fam, o.wt: freie Schrift (Typosystem, raumtext.js: typo()); sonst Marke, Newsreader oder Schibsted Grotesk wie bisher
    const fam = o.fam || (mk ? '"Newsreader N4", "Newsreader", serif' : o.font === "serif" ? '"Newsreader"' : '"Schibsted Grotesk"');
    const wt = o.wt || (mk ? (o.italic ? 340 : 380) : o.font === "serif" ? 300 : 500);
    const font = () => `${o.italic ? "italic " : ""}${wt} ${em}px ${fam}`;
    if (mk && o.track === undefined) o = { ...o, track: -.018 };
    const sReq = o.scale !== undefined ? o.scale : buildScale;
    const cv = document.createElement("canvas"), x = cv.getContext("2d");
    const setF = () => { x.font = font(); if (o.track) x.letterSpacing = (o.track * em) + "px"; };
    setF();
    let padX = .16 * em, padY = .1 * em;
    // o.disc: Radius in em; statt Text eine Scheibe, deren Unterkante auf der Grundlinie sitzt (Schlusspunkt der Marke)
    // o.punkt (Eyebrow): roter Punkt .5 em vor der ersten Zeile, Abstand .67 em (Einzug 1,17 em); o.unter: feine Unterstreichung (.06 em, .15 em unter der Grundlinie)
    const EIN = o.punkt ? 1.17 : 0;
    const meas = () => o.disc ? [2 * o.disc * em] : lines.map((l, i) => x.measureText(l).width + (i === 0 ? EIN * em : 0));
    let ws = meas(), wMax = Math.max(...ws);
    // Kante der Leinwand begrenzen (Texturgrenze der Grafikkarte, höchstens 4096): Schrift entsprechend kleiner setzen
    if (wMax + padX * 2 > MAXTEX) { em *= MAXTEX / (wMax + padX * 2); lh = (o.lh || 1.3) * em; setF(); padX = .16 * em; padY = .1 * em; ws = meas(); wMax = Math.max(...ws); }
    const cvW = Math.min(MAXTEX, Math.ceil(wMax + padX * 2)), cvH = Math.ceil(padY * 2 + (lines.length - 1) * lh + em * 1.18);
    const sc = sReq < 1 ? Math.min(sReq, SMALL_MAX / Math.max(cvW, cvH)) : 1;
    cv.width = Math.max(1, Math.ceil(cvW * sc)); cv.height = Math.max(1, Math.ceil(cvH * sc));
    setF(); if (sc < 1) x.scale(cv.width / cvW, cv.height / cvH);
    x.fillStyle = o.col || INK; x.textBaseline = "alphabetic";
    // o.outline: nur die Kontur (Abdruck der Lettern als feine Schnittlinie im Bogen); mit o.fillCol zuerst eine zarte Füllung
    if (o.outline) { x.strokeStyle = o.col || INK; x.lineWidth = o.outline * em / PXEM; x.lineJoin = "round"; }
    const at = i => [padX + (o.align === "center" ? (wMax - ws[i]) / 2 : 0), padY + em * .94 + i * lh];
    if (o.disc) {
      const [ax, ay] = at(0), r = o.disc * em; x.beginPath(); x.arc(ax + r, ay - r, r, 0, 2 * PI);
      if (o.outline) { if (o.fillCol) { x.fillStyle = o.fillCol; x.fill(); } x.stroke(); } else x.fill();
    } else {
      const atT = i => { const [ax, ay] = at(i); return [ax + (i === 0 ? EIN * em : 0), ay]; };
      if (o.outline && o.fillCol) { x.fillStyle = o.fillCol; lines.forEach((l, i) => x.fillText(l, ...atT(i))); }
      lines.forEach((l, i) => x[o.outline ? "strokeText" : "fillText"](l, ...atT(i)));
      if (o.punkt) { const [ax, ay] = at(0); x.save(); x.fillStyle = o.punkt; x.beginPath(); x.arc(ax + .25 * em, ay - .37 * em, .25 * em, 0, 2 * PI); x.fill(); x.restore(); }
      if (o.unter) lines.forEach((l, i) => { const [ax, ay] = atT(i); x.fillRect(ax, ay + .15 * em, ws[i] - (i === 0 ? EIN * em : 0), .06 * em); });
    }
    const h = cvH / em;
    return { tex: texOf(cv), w: cvW / em, h, padX: padX / em, padY: padY / em, tw: wMax / em, bfb: h - (padY / em + .94 + (lines.length - 1) * lh / em), rows: ws.map(v => v / em), lines };
  }

  // ---------- Ansicht ----------
  const hashQ = () => new URLSearchParams((location.hash || "").replace(/^#/, ""));
  const fq = hashQ();
  let post = null, fxFailed = false;                              // Nachbearbeitung (makePost), siehe drawScene()
  const START_FULL = !fq.get("p") && !fq.get("s");                 // Szene 1 in voller Auflösung bauen, nur wenn die Seite vorn beginnt
  // DIREKTMODUS (Test, 11.11.2026, Erik: Scrollgefühl wie probe-fahrt/fahrt.js). Schalter: #fahrt=direkt in der Adresse oder window.FAHRT_DIREKT = true (direkt.html).
  // Der Scrollstand ist der Fortschritt p und damit der Szenenweg t, ohne Feder, Tempodeckel, Magnet, Uhr mit Sekunden, Führung zu Haltepunkten und Eingabe-Angleichung (natives Scrollen).
  // Die Haltepunkte bleiben als Stellungen und Zeitleiste erhalten: die Uhr c der Haltepunkte wird jedes Bild aus t gerechnet (haltCt, Umkehrung von haltAt), Kamera, Punkt, Aufbau, Bildschirme
  // und Texte am Halt (K.halt) folgen so dem Scrollweg. Die Kamera ist gedämpft (Rate 5/s wie uKam im Probestück), p selbst läuft leicht nach (DIREKT_WERTE). Alle Stellen: Suche nach DIREKT / KEIN_MAGNET. Entfernen: diese Stellen löschen.
  const DIREKT = fq.get("fahrt") === "direkt" || (typeof window !== "undefined" && window.FAHRT_DIREKT === true);
  // Erik, 11.11.2026: „ich find die kreise auf dem boden doof und inzwischen auch die deko elemente die in der welt rumstehen, das kann raus.“ Schalter (Test): #welt=schlicht in der Adresse oder
  // window.FAHRT_WELT_SCHLICHT = true (direkt.html). Gesetzt entfallen die runden Inselscheiben am Boden (fitSheets: unsichtbar, nicht gelöscht), die Füllung zwischen den Inseln (buildFiller: Blöcke und
  // Bodenspuren, nicht erzeugt) und in den Szenen die reinen Deko-Teile (über K.schlicht: schreibtisch.js Tasse, Stiftebecher, Pflanze, Lampe; gerwing.js Terrasse und Wandlampe). Alle Stellen: Suche nach WELT_SCHLICHT / K.schlicht.
  const WELT_SCHLICHT = fq.get("welt") === "schlicht" || (typeof window !== "undefined" && window.FAHRT_WELT_SCHLICHT === true);
  // Erik, 11.11.2026: Szenen als unregelmäßige, räumlich geschlossene Schleife statt in zwei Reihen (Test). Schalter: #lage=schleife in der Adresse oder window.FAHRT_SCHLEIFE = true (direkt.html).
  // Gesetzt rechnet layoutOf() jeden Übergang aus der Tabelle SCHLEIFE (stationen.js: Drehung, Radius, gerade Stücke); ohne Schalter bleibt die Lage der Inseln (U-Form) unverändert. Stelle: Suche nach SCHLEIFE_AN.
  // #lage=reihe schaltet die Schleife auch in direkt.html aus (12.11.2026: Szenenbau mit geänderter Inselgröße, bevor die Schleife neu gerechnet ist; das Blatt entfällt damit ebenfalls).
  const SCHLEIFE_AN = fq.get("lage") !== "reihe" && (fq.get("lage") === "schleife" || (typeof window !== "undefined" && window.FAHRT_SCHLEIFE === true));
  // Erik, 11.11.2026: die Welt als ein großes gefaltetes Blatt Papier (Test). Schalter: #blatt=an in der Adresse oder window.FAHRT_BLATT = true (direkt.html); wirkt nur zusammen mit der Schleife und der
  // Welt „schlicht“, und nur im Breitbild (die Falze in BLATT, stationen.js, sind für die Lage SCHLEIFE.d gerechnet; hochkant bleibt die Welt flach). Gesetzt steht jede Szene auf der Höhe ihres Felds
  // (placeScene), Linie und Punkt laufen zwischen den Szenen auf dem Papier über Rampen, Klappe und Treppe (riverPath), die Kamera der Flüge steigt mit (chasePose), der Boden entfällt (außerhalb des
  // Blatts nur Himmel). Geometrie und Höhenfunktion: blatt.js. `blatt` ist das Modell (null = flache Welt wie bisher). Alle Stellen: Suche nach BLATT_AN / blatt.
  const BLATT_AN = SCHLEIFE_AN && WELT_SCHLICHT && fq.get("blatt") !== "aus" && (fq.get("blatt") === "an" || (typeof window !== "undefined" && window.FAHRT_BLATT === true));
  let blatt = null, blattNetz = null;
  // Flug (flug.js): der Weg Eröffnung → Haus 1 als Film mit Papierflieger. Nur Direktmodus mit Blatt im Breitbild; #flug=aus oder window.FAHRT_FLUG = false schaltet ab (dann gilt der Fluss wie bisher).
  // Alle Stellen: Suche nach FLG / flugAn.
  const FLG = DIREKT && BLATT_AN && fq.get("flug") !== "aus" && !(typeof window !== "undefined" && window.FAHRT_FLUG === false) ? flugBauen({ scene: () => scene, camera, paperMaterial, wake: () => wake() }) : null;
  const flugAn = () => !!FLG && !!blatt && !narrow;
  const _flD = V(); let FLA = null;                                                           // Anker des Films (flugAnker)
  const FORCE =fq.get("w") && fq.get("h") ? { w: +fq.get("w"), h: +fq.get("h") } : null;
  // Breite ohne Scrollleiste (clientWidth): so breit ist das Canvas wirklich (#stage: fixed, 100 %). Mit innerWidth (samt Leiste, rund 15 px) war das 3D-Bild waagerecht um diese Breite gestaucht, das scharfe
  // HTML am Halt (raumtext.js, bildschirm.js) aber nicht: beim Einblenden lag der Text sichtbar doppelt (Erik, 11.11.2026: „als wenn der text zittert oder zweimal da liegt“).
  const VW = () => FORCE ? FORCE.w : (document.documentElement.clientWidth || innerWidth), VH = () => FORCE ? Math.min(FORCE.h, innerHeight) : innerHeight;
  let aspect = VW() / VH(), narrow = aspect < 1;
  // Stufe der Nachbearbeitung und Gerätegüte stehen vor dem Szenenbau: schon die Eröffnung (raumtext.js) fragt über api.fx() danach (Direkteinstieg #s=…)
  const weakGpu = (() => { try { const gl = renderer.getContext(), e = gl.getExtension("WEBGL_debug_renderer_info"); return !!e && /swiftshader|llvmpipe|software|microsoft basic/i.test(String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL))); } catch (e) { return false; } })();
  // Kantenglättung (MSAA) je Gerät: Desktop 4, hochkant/Handy 2, schwache Grafik 0; Hash msaa=0|2|4 erzwingt (Prüfung, Vorher/Nachher)
  const msaa = () => { const q = fq.get("msaa"); if (q !== null && q !== "" && isFinite(+q)) return +q; return weakGpu ? 0 : narrow || aspect < 1 ? 2 : 4; };
  const fxMode = () => { const q = fq.get("fx"); if (q === "aus" || q === "leicht" || q === "voll") return q; return narrow || aspect < 1 || weakGpu ? "leicht" : "voll"; };
  const fovOf = () => narrow ? 44 : 32;                              // Sichtfeld überall gleich (kein Zoom über die Brennweite)

  // ---------- Szenen ----------
  const links3 = [];
  let INST = [], SEGS = [], ANCH = [], TOTAL = 1, thread = null;
  const BG = { on: false, est: {}, since: 0, laden: new Set(), fehler: new Set(), need: 0, cur: 0, q: 0, kind: "b", gpuT: 0, ab: false };          // Hintergrundaufbau (bgRun weiter unten)
  let fillStale = false;

  function newInstance(cfg, idx) {
    return { cfg, idx, name: cfg.name, built: false, O: V(), rot: 0, M4: new THREE.Matrix4(), R4: new THREE.Matrix4(), fp: null, tStart: undefined, parked: false, lastKey: "" };
  }

  // Planung je Szene (hängt von der Fenstergröße ab, weil die Lesestellungen es tun): Stationen, Szenenlauf, Zeitplan, Haltestellungen, Faden, Kameraspur
  // Alle drei langen Rechnungen (plan, routeFor, relaxRadius) und der Aufbau einer Szene (buildG) sind Generatoren: `yield "Name"` meldet den nächsten Schritt, so kann der Hintergrundaufbau
  // (bgRun) sie in kleinen Häppchen zwischen den Bildern abarbeiten. drive() fährt einen Generator ohne Pause zu Ende (alles, was sofort fertig sein muss).
  function drive(g) { for (;;) { const r = g.next(); if (r.done) return r.value; } }
  const lebt = X => X.built || X.bauend;                  // gebaut oder gerade im Bau (plan() liest auch die eigene, noch nicht freigegebene Szene)
  function plan(I) { return drive(planG(I)); }
  function* planG(I) {
    I.planAsp = aspect;
    if (I.cfg.keyed) buildPath(I);
    // Eröffnung (keyed) und Szenen mit Haltepunkten auf einem Tron-Weg haben keine Lesestellen-Stationen: der Weg ist fest, die Haltepunkte setzen die Kamera
    const ohneSt = !!I.cfg.keyed || !!(I.cfg.halt && tronOf(I.def));
    if (!ohneSt) { const ob = obstaclesOf(I); const fz = pickN(I.cfg.lane); I.laneZ = fz !== undefined ? fz : ob.length ? Math.min(I.disc.cz + I.disc.R - 4, Math.max(...ob.map(b => b.max.z)) + 1.1) : undefined; }
    I.stations = ohneSt ? [] : stationsOf(I);
    yield "route";
    I.route = yield* routeFor(I);
    // zweiter Durchgang: Stationen auf den nächsten Punkt des geglätteten Laufs setzen, Lesestellung dafür neu anpassen, Lauf erneut rechnen
    if (!ohneSt && I.stations.some(o => o.d > .4)) {
      const obsU = obstaclesOf(I);
      for (const o of I.stations) {
        if (o.d <= .4 || o.same || o.stop.at) continue;                      // feste Stationen (at, z. B. auf einem Regalboden) bleiben, wo sie stehen
        const q = I.route.at(o.s), s0 = o.stop, keepNear = s0.near; s0.near = [q.x, q.z];
        const fit = readingFit(I, s0, obsU, obsU);
        s0.near = keepNear;
        if (fit && Math.hypot(fit.p[0] - q.x, fit.p[1] - q.z) < 1.2) { o.p = fit.p; o.how = fit.how + " (2)"; s0.fitPose = { cam: fit.cam, tgt: fit.tgt, px: fit.px }; }
        else { o.p = [q.x, q.z]; o.how = "auf dem Lauf"; }
      }
      for (let k = 1; k < I.stations.length; k++) if (I.stations[k].same) I.stations[k].p = I.stations[k - 1].p;
      yield "route2";
      I.route = yield* routeFor(I);
    }
    yield "zeit";
    I.tl = timeline(I); I.lenNeed = I.tl.lenNeed;
    // jede Lesestellung an die tatsächliche Lage des Punktes in der Mitte ihres Haltefensters anpassen (feste Station)
    if (!ohneSt) {
      const obsU = obstaclesOf(I);
      for (const a of I.tl.an) {
        if (a.kind !== "text" || a.h0 === undefined) continue;
        const q = I.route.at(I.tl.sAt((a.h0 + a.h1) / 2)), st0 = a.stop; st0.fixP = [q.x, q.z, q.y];      // mit Höhe: der Punkt kann auf einer Fläche stehen (faden.hub)
        let obsB = obsU; if (I.sb) { let bs = I.sb.steps[0]; for (const t of I.sb.steps) if (Math.abs(t.b - st0.b) < Math.abs(bs.b - st0.b)) bs = t; obsB = [...bs.list, ...I.sb.extra].filter(b => !b.isEmpty() && b.max.y > .12 && (b.max.x - b.min.x) * (b.max.z - b.min.z) < 400); }
        const fit = readingFit(I, st0, [], obsB); st0.fixP = null;
        if (fit) st0.fitPose = { cam: fit.cam, tgt: fit.tgt, px: fit.px };
      }
    }
    yield "faden";
    buildThreadFor(I);
    yield "kamera";
    for (const j of [I.idx - 1, I.idx, I.idx + 1]) if (INST[j] && lebt(INST[j]) && INST[j].tl) { yield "kamera"; computeChunk(j); }
  }
  // alle Szenen gebaut: Füllung am Fluss, Wortmarke, Höhenlinien
  function allBuilt() {
    fillStale = false;
    try { buildFiller(); } catch (e) { console.error("Füllung:", e); }
  }
  // Eine Szene bauen: Modul ausführen, Faltmodell abschließen, Drucke und Netze in die Gruppe der Szene hängen
  function build(I) { return drive(I.gen || (I.gen = buildG(I))); }
  function* buildG(I) {
    const cfg = I.cfg;
    if (!cfg.mod) throw new Error("Szene " + cfg.name + ": Modul noch nicht geladen");
    I.bauend = true;
    const group = new THREE.Group(); group.visible = false; scene.add(group);               // unsichtbar, solange die Szene im Bau ist (zwischen den Schritten werden Bilder gezeichnet)
    yield "modul";
    const prints = [], anims = [], sheets = [], sheetBox = [], bMats = [], mats = [];
    const rissMat = rissMaterial();
    const add = o => { group.add(o); return o; };
    function mkPrint(lines, e, on, o = {}) {
      const sc = o.scale !== undefined ? o.scale : buildScale, t = printTex(lines, o);
      const mat = new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, opacity: on < 0 ? 1 : 0, depthWrite: false, toneMapped: false, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      // Zeilen klappen auf (siehe KLAPP): Text mit höchstens KLAPP.max Zeilen, nicht die Wortmarke, keine Scheibe oder Kontur, nicht die Lettern (K.word: eigenes Scharnier), nicht in schreibtisch.js (formt die Fläche selbst)
      const klapp = !KLAPP_AUS && o.klappen !== false && o.font !== "marke" && !o.disc && !o.outline && lines.length <= KLAPP.max && I.name !== "schreibtisch" ? { n: lines.length, th: new Float32Array(KLAPP.max).fill(KLAPP.winkel), von: new Float32Array(KLAPP.max), ab: new Float64Array(KLAPP.max), up: undefined, fertig: false, aktiv: false, verzug: 0, zeile: KLAPP.zeile, dauer: KLAPP.dauer, an: null } : null;
      schaerfen(mat, dunkelOf(o.col || INK), klapp);
      const w = t.w * e, h = t.h * e;
      const mesh = new THREE.Mesh(klapp ? klappGeom(w, h, t, e, o.lh || 1.3, lines.length) : new THREE.PlaneGeometry(w, h), mat);
      mesh.renderOrder = 3; mesh.frustumCulled = false; group.add(mesh);
      const pr = { mesh, mat, on, e, w, h, t, o, map: t.tex, sc, mk: sx => printTex(lines, { ...o, scale: sx }).tex.image, fade: o.fade || .02, off: o.off, grp: o.grp, fnt: o.font || "grotesk", disc: !!o.disc, I, klapp };
      prints.push(pr); return pr;
    }
    function mkDecal(wpx, hpx, draw, w, h, on, fade = .025) {
      const decalCv = sx => {
        const cv = document.createElement("canvas"), sc2 = sx < 1 ? Math.min(sx, SMALL_MAX / Math.max(wpx, hpx)) : 1;
        cv.width = Math.max(1, Math.ceil(wpx * sc2)); cv.height = Math.max(1, Math.ceil(hpx * sc2));
        const x = cv.getContext("2d"); if (sc2 < 1) x.scale(cv.width / wpx, cv.height / hpx);
        draw(x, wpx, hpx); return cv;
      }, sc = buildScale;
      const mat = new THREE.MeshBasicMaterial({ map: texOf(decalCv(sc)), transparent: true, opacity: on < 0 ? 1 : 0, depthWrite: false, toneMapped: false, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      schaerfen(mat, false);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      mesh.renderOrder = 2; mesh.frustumCulled = false; group.add(mesh);
      const pr = { mesh, mat, on, e: 1, w, h, map: mat.map, sc, mk: decalCv, fade, I };
      prints.push(pr); return pr;
    }
    const F = Model(), K = kit(F), R = F.root;
    Object.assign(K, {
      F, R, THREE, V, COL, PI, Q, EPS, sm, mech, win, clamp, narrow,
      schlicht: WELT_SCHLICHT,                                                // Erik, 11.11.2026: Kreise am Boden und Deko raus (Test): Szenen lassen reine Deko-Teile weg, wenn gesetzt
      anim: fn => anims.push(fn), add, paperMaterial, edgeMaterial, camera,
      // nach jedem gezeichneten Zustand (Matrizen aktuell): HTML über Bildschirmen (bildschirm.js); Leinwand des Renderers für deren Lage
      post: fn => (I.posts || (I.posts = [])).push(fn), canvas: renderer.domElement, renderer, ruhe: () => !MAG.moving,
      // Halt, an dem bzw. zu dem die Uhr gerade steht (raumtext.js): Szene, Name, bewegt (Fahrt, Ereignis oder Überflug läuft)
      fx: () => fxFailed ? "aus" : fxMode(),                                  // Stufe der Nachbearbeitung (raumtext.js gleicht die HTML-Farben daran an)
      halt: () => { if (!MAG.active || !MAG.H || MAG.goal < 0) return null; const H = MAG.H, g = MAG.goal; if (DIREKT) return direktHalt(H, g); return { I: H.I, name: H.D.stops[g].name, bewegt: !!TR || MAG.moving || Math.abs(MAG.c - H.C[g]) > 1e-3 }; },       // ruhe: Kamera steht (Haltepunkt, keine Fahrt); Hochladen und Nachzeichnen gehören dorthin (Grundsatz 10)
      print: mkPrint, decal: mkDecal,
      // Klappe eines Drucks (Zeilen klappen auf, siehe KLAPP): jede Zeile richtet sich an ihrer Grundlinie aus der Fläche auf (liegend nach hinten bis aufrecht, Anschlag mit Rückprall), die Zeilen
      // um cfg.zeile Sekunden versetzt. Vorgabe für alle Texte (K.print): Auslöser ist der Zeitplan des Drucks (on/fade, sched). K.klappen(pr, cfg) stellt ihn je Druck um:
      //   cfg.an: (b, tl) => wahr/falsch oder Zahl 0…1 (aufrecht, solange wahr bzw. über 0,02): eigener Auslöser, z. B. b => b > b0 oder ein Häkchen; b = Bauzustand der Szene, tl = Sekunden seit Szenenbeginn
      //   cfg.verzug: Sekunden bis zur ersten Zeile (Vorgabe 0); cfg.zeile: Versatz je Zeile in Sekunden (.075); cfg.dauer: Sekunden je Zeile beim Aufrichten (.55)
      //   cfg === false: Klappe aus, der Druck blendet wie früher über den Zeitplan ein (auch o.klappen: false in K.print). Liefert pr. Zustand: pr.klapp.up (aufrecht gewollt), pr.klapp.fertig (steht still)
      klappen(pr, cfg = {}) {
        const k = pr.klapp; if (!k) return pr;
        if (cfg === false) { k.aus = true; k.th.fill(0); k.up = undefined; return pr; }
        k.aus = false; if (cfg.an !== undefined) k.an = cfg.an; if (cfg.verzug !== undefined) k.verzug = cfg.verzug; if (cfg.zeile !== undefined) k.zeile = cfg.zeile; if (cfg.dauer !== undefined) k.dauer = cfg.dauer;
        return pr;
      },
      // Klickbarer Druck (Raycast auf die Fläche des Drucks): Kontaktwege bleiben echte Links, zusätzlich als HTML-Links im Dokument
      link(pr, href) { links3.push({ pr, href, I }); return pr; },
      measure(lines, o = {}) { const t = printTex(lines, { ...o, scale: .02 }); t.tex.dispose(); return t; },
      // Druck auf eine Fläche K.panel: Mitte bei (u entlang des Scharniers, v vom Scharnier weg); side wie bei F.attach
      onPanel(nd, pr, u, v, side = 1, q = null, lift = PRINT_LIFT) { F.attach(nd, pr.mesh, nd.uv(u, v), q || nd.n, side, lift); return pr; },
      // Druck flach auf eine waagerechte Fläche (Bogen, Hubplatte), liest sich von vorn (+z)
      onFlat(nd, pr, x, z, lift = .002) { F.attach(nd, pr.mesh, [x, z], [0, -1], 1, lift); return pr; },
      // Lettern: Zeile steht aus dem Bogen auf (Scharnier an der Grundlinie), im Bogen bleibt ihr Abdruck.
      // x: linke Kante der Schrift, zb: Grundlinie im Bogen. opt.clock "t" (Vorgabe): nach der Zeit seit dem Eintreffen der Szene,
      // "b": beim Scrollen (t0, d in b). opt.on blendet die Lettern erst ab b ein. opt.foot: Grundlinie genau auf dem Scharnier;
      // opt.imprint { fill, col, line, close, closeDur, closeB, slit }: Abdruck als zarte Schnittkante; er schließt sich
      // bei clock "t" nach io.close Sekunden, bei clock "b" um io.closeB (abschluss) bzw. .012 (schnittstellen, io.close gesetzt) nach dem Aufstehen,
      // ohne close bleibt er stehen (betreuung, modernisierung)
      word(lines, e, x, zb, t0, d, o = {}) {
        const io = o.imprint, ck = o.clock || "t", on0 = o.on !== undefined ? o.on : -1;
        const pr = mkPrint(lines, e, on0, { ...o, klappen: false }), im = o.noImprint ? null : mkPrint(lines, e, on0, io ? { ...o, col: io.col, fillCol: io.fill, outline: io.line, klappen: false } : { ...o, col: IMPRINT, klappen: false });
        // heller Abdruck: Textur vormultipliert, sonst mischen die transparenten (schwarzen) Randpixel beim Verkleinern dunkle Säume ein
        if (io && im) { im.t.tex.premultiplyAlpha = true; Object.assign(im.mat, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); }
        const W = pr.t.tw * e, base = o.base !== undefined ? o.base : o.foot ? 0 : .2 * e;     // o.base: Abstand der Grundlinie über dem Scharnier (Unterlängen bleiben über dem Papier)
        if (io && im) {
          if (ck === "t") { if (io.close !== undefined) { im.tOff = t0 + d + io.close; im.tDur = io.closeDur || .7; } }
          else if (io.closeB !== undefined) im.off = t0 + d + io.closeB;
          else if (io.close !== undefined) im.off = t0 + d + .012;
        }
        if (io && io.slit) F.line(o.par || R, [x - .015, zb], [x + W + .015, zb], io.slit, COL.INK, .0009);
        if (o.fold) { // Falzlinie N4: gestrichelt, über Anfang und Ende hinaus, im Bogen auf der Fußlinie. fold: { x0, len, lw, dash, gap, col } in Welteinheiten
          const f = o.fold, wpx = 2400, hpx = 24, k = wpx / f.len;
          const fd = mkDecal(wpx, hpx, (c, cw, ch) => { c.strokeStyle = f.col; c.lineWidth = f.lw * k; c.setLineDash([f.dash * k, f.gap * k]); c.beginPath(); c.moveTo(0, ch / 2); c.lineTo(cw, ch / 2); c.stroke(); }, f.len, f.len * hpx / wpx, -1);
          F.attach(o.par || R, fd.mesh, [x + f.x0 + f.len / 2, zb], [0, -1], 1, .0007);
        }
        const L = K.panel(o.par || R, [x, zb], [x + W, zb], [0, -1], t0, d, o.ang || Q, { clock: ck, nocut: 1, nofold: 1, over: o.over !== undefined ? o.over : .07 });
        const u = (pr.w / 2 - pr.t.padX * e), v = base + (pr.h / 2 - pr.t.bfb * e);
        F.attach(L, pr.mesh, L.uv(u, v), [0, -1], 1, .0015);
        if (im) F.attach(o.par || R, im.mesh, L.uv(u, v), [0, -1], 1, .0006);
        pr.W = W; pr.node = L;
        return pr;
      },
      // Statuspunkt: rote Scheibe, tickt im festen Takt, kein Schein
      ticker(nd, r, p, q, side, on) {
        const g = new THREE.Group();
        const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: RED, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
        const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.55, r * 1.75, 40), new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
        ring.position.z = .0005; g.add(m, ring); add(g);
        F.attach(nd, g, p, q, side, .004);
        anims.push((b, t) => {
          const k = win(b, on, .02); g.visible = k > 0; m.scale.setScalar(sm(k));
          // Daueranimation nur melden, wenn der Punkt voll da ist und im Bild steht (sonst darf die Schleife ruhen)
          if (k >= 1) { _pulseP.setFromMatrixPosition(m.matrixWorld).project(camera); if (_pulseP.z < 1 && Math.abs(_pulseP.x) < 1.3 && Math.abs(_pulseP.y) < 1.3) pulse.on = true; }
          const ph = (t % PULSE_T) / PULSE_T, beat = ph < .12 ? Math.sin(ph / .12 * PI) : 0;
          if (k >= 1) m.scale.setScalar(1 + .18 * beat);
          ring.material.opacity = k >= 1 ? .55 * (1 - ph) * (ph < .7 ? 1 : 0) : 0;
          ring.scale.setScalar(1 + ph * .9);
        });
        return g;
      },
      // Kabel aus Papier, zieht sich von seinem Anfang aus
      cable(pts, r, col, t0, d) {
        const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", .5);
        const TS = 140, RS = 10, geo = new THREE.TubeGeometry(curve, TS, r, RS, false);
        const mesh = add(new THREE.Mesh(geo, paperMaterial(col)));
        anims.push(b => { const k = sm(win(b, t0, d)); geo.setDrawRange(0, Math.floor(k * TS) * RS * 6); mesh.visible = k > 0; });
        return mesh;
      },
      // Bogen: dünne Papierplatte, Oberseite y = 0, feine Haarkante
      sheet(x0, x1, z0, z1, col = "#f5f8fd", from = -1) {
        const g = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .03, z1 - z0), paperMaterial(col));
        g.position.set((x0 + x1) / 2, -.0152, (z0 + z1) / 2);
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(g.geometry), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: .32, depthWrite: false }));
        g.add(e); add(g); sheets.push(g); sheetBox.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);
        if (from >= 0) anims.push(b => { g.visible = b >= from; });
        return g;
      }
    });
    buildScale = I.idx === 0 && START_FULL ? 1 : SMALL; I.lodSmall = buildScale < 1;
    // Das Modul darf ein Generator sein (function*): an jedem yield gibt der Aufbau ab und baut in einem späteren Häppchen weiter (Grundsatz 3, SZENENBAU 8). I.modMs = Rechenzeit des Moduls, I.modMax = längster Schritt
    let def; I.modMs = 0; I.modMax = 0;
    { const t0 = performance.now(); def = cfg.mod(K, cfg.modOpt); const d = performance.now() - t0; I.modMs = d; I.modMax = d; }
    if (def && typeof def.next === "function" && typeof def[Symbol.iterator] === "function") {
      const g = def; def = undefined;
      for (;;) { const t0 = performance.now(), r = g.next(), d = performance.now() - t0; I.modMs += d; if (d > I.modMax) I.modMax = d; if (r.done) { def = r.value; break; } yield r.value || "modul"; }
    }
    buildScale = 1;
    yield "fertig";
    const M = F.finish();
    const mesh = add(new THREE.Mesh(M.geoT, paperMaterial()));
    const lines = add(new THREE.LineSegments(M.geoL, edgeMaterial()));
    const riss = add(new THREE.LineSegments(M.geoR, rissMat));
    for (const o of [mesh, lines, riss]) o.frustumCulled = false;
    mesh.renderOrder = 0; lines.renderOrder = 1; riss.renderOrder = 1;
    // Konstruktionsphase: Raster auf dem Bogen und den liegenden Teilen (def.grid bzw. cfg.grid), Gerüst im Raum (F.geruest)
    const grid = cfg.grid !== undefined ? cfg.grid : def.grid;
    if (grid) { gridOn(mesh.material, true, grid); bMats.push(mesh.material); for (const g of sheets) { gridOn(g.material, false, grid); bMats.push(g.material); } }
    if (M.geoG) { const gm = geruestMaterial(), gl = add(new THREE.LineSegments(M.geoG, gm)); gl.frustumCulled = false; gl.renderOrder = 1; bMats.push(gm); I.gerLine = gl; }
    bMats.push(rissMat);
    I.buildLines = [riss]; if (I.gerLine) I.buildLines.push(I.gerLine);        // Bastel- und Gerüstlinien: nur in der eigenen Szene sichtbar
    // Schlüssel: Ausschnitt aus der Bahn der Szene (cfg.keys), erster Schlüssel ohne Vorlauf. Die Schlüssel tragen nur noch den Bauzustand (b) und die Lesestellen;
    // die Kamera kommt aus der Spur der Seite (computeChunk), nur die Eröffnung (cfg.keyed) fährt bis zum Tablett ihre eigenen Schlüssel.
    def.allKeys = def.keys;
    def.keys = (cfg.keys ? cfg.keys(def) : def.keys).map((k, i) => i === 0 ? { ...k, w: 0 } : k);
    Object.assign(I, { group, lines, prints, anims, sheets, sheetBox, bMats, rissMat, F, K, M, def });
    if (cfg.stops) { let n = 0; const seen = new Set(); for (const k of def.keys) if (k.stop && !seen.has(k.stop)) { seen.add(k.stop); n++; const ov = cfg.stops[n]; if (!ov) continue; const o = { ...ov, ...((narrow ? ov.n : ov.d) || {}) }; if (o.pose) Object.assign(k.stop, o.pose); if (o.at) k.stop.at = o.at; if (o.near) k.stop.near = o.near; if (o.nearR !== undefined) k.stop.nearR = o.nearR; if (o.hold !== undefined) k.stop.hold = o.hold; } }
    yield "vorbereiten";
    prep(I);
    I.b0 = clamp(def.bOfU(0), 0, 1);
    I.bMax = cfg.bMax !== undefined ? cfg.bMax : 1;
    I.bLast = I.bMax;
    // Ausschnitt: Szenen, die nur einen Teil eines Bogens zeigen (abschluss), oder deren Bogen weit nach hinten reicht (stimmen)
    I.clip = cfg.clip || null;
    I.fcfg = typeof cfg.faden === "function" ? cfg.faden(def, I) : cfg.faden || null;                      // Wegpunkte und Ausnahmen des Fadens (Szenenkoordinaten)
    yield "zustaende";
    I.sb = stateBoxes(I, 24);                                            // Umgrenzungen je Zustand (Szenenkoordinaten, die Gruppe steht noch am Ursprung)
    yield "platzieren";
    placeScene(I);
    group.position.copy(I.O); group.rotation.y = I.rot; group.updateMatrixWorld(true);
    I.boxes = partBoxes(I);
    // Ausschnitt für Materialien ohne eigenen Shader: Ebenen in Szenenkoordinaten, mit der Gruppe in die Welt gedreht
    const planes = I.clip ? [
      new THREE.Plane(V(1, 0, 0), -I.clip[0]), new THREE.Plane(V(-1, 0, 0), I.clip[1]),
      new THREE.Plane(V(0, 0, 1), -I.clip[2]), new THREE.Plane(V(0, 0, -1), I.clip[3])].map(pl => pl.applyMatrix4(group.matrixWorld)) : null;
    group.traverse(o => {
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) { if (!frameOn(m, I.O, I.clip, I.rot) && planes) m.clippingPlanes = planes; patchPaper(m); }
    });
    I.shadowPlanes = planes;
    I.mesh = mesh; mesh.layers.enable(1 + I.idx);                             // Schattenwerfer: das Modell der Szene (Ebene 1 + Nummer der Szene, siehe shadowPass())
    fitSheets(I, group, sheets, sheetBox);
    I.ext = extentOf(I);
    // Dunst je Szene: eigene Grenzen (I.far), damit Nachbarszenen aus dem Dunst auftauchen und nicht im Hintergrund stehen (applyState)
    I.far = new THREE.Vector2(FAR.x, FAR.y); I.farS = new THREE.Vector2(FAR.x, FAR.y); I.farP = new THREE.Vector2(FAR.x, FAR.y);       // farS: die Bögen (Karten) bleiben länger sichtbar als stehende Teile
    group.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) if (m.uniforms && m.uniforms.uFar) m.uniforms.uFar = { value: I.farP }; });
    for (const sh of sheets) if (sh.material.uniforms && sh.material.uniforms.uFar) sh.material.uniforms.uFar = { value: I.farS };
    I.M.update(I.b0, 0); I.curB = I.b0; I.curT = 0;
    yield* planG(I);
    yield "freigeben";
    I.built = true; I.bauend = false; I.gen = null;
    dbg("Szene " + (I.idx + 1) + " " + I.name + " gebaut");
    try { updateTable(); } catch (e) { console.error("Boden:", e); }
    group.visible = false;
    if (BG.ab) { yield "kompilieren"; vorkompilieren(I); }
    if (INST.every(X => X.built)) { if (BG.ab) fillStale = true; else allBuilt(); }
    return I;
  }

  // ---------- Bahn je Szene ----------
  // Endstellung durchrechnen: Mitte, Normale, Leserichtung und Geviert der Drucke jeder Lesestelle (Szenenkoordinaten)
  function frameOf(s) {
    const v = V(), pts = [];
    for (const pr of s.prints) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pts.push(v.set(sx * pr.w / 2, sy * pr.h / 2, 0).applyMatrix4(pr.mesh.matrix).clone());
    const m = s.prints[0].mesh.matrix;
    s.pts = pts;                                                      // Ecken aller Drucke (Szenenkoordinaten), für die Lage des Punktes an der Lesestelle (routeFor)
    // Mitte, Normale und Schriftgröße je Textdruck im Lesezustand (Schräge und Schrift je Druck, readingFit)
    s.prT = s.prints.filter(pr => pr.t && pr.t.rows).map(pr => ({ c: V().setFromMatrixPosition(pr.mesh.matrix), n: V().setFromMatrixColumn(pr.mesh.matrix, 2).normalize(), e: pr.e }));
    s.C = pts.reduce((a, p) => a.add(p), V()).multiplyScalar(1 / pts.length);
    s.N = V().setFromMatrixColumn(m, 2).normalize(); s.Y = V().setFromMatrixColumn(m, 1).normalize();
    // Schriftgröße der Lesestellung bemisst sich am größten Druck (Vorgabe) bzw. am kleinsten Text (minE, alle frontalen Lesestellen): dann hat auch die kleinste Zeile die verlangte Größe
    const te = s.prints.filter(pr => pr.t && pr.t.rows).map(pr => pr.e);
    s.e = s.e0 || ((s.minE || s.frontal) && te.length ? Math.min(...te) : Math.max(...s.prints.map(pr => pr.e)));
    s.wm = Math.max(...pts.map(p => p.clone().sub(s.C).dot(V().setFromMatrixColumn(m, 0).normalize()))) * 2;
    if (s.b === undefined) s.b = Math.max(...s.prints.map(pr => pr.on)) + .03;
  }
  function prep(I) {
    const def = I.def;
    // Lesestelle am Zustand s.fb (Vorgabe: fertiges Modell, b = 1); Teile, die später wieder zuklappen, brauchen ein früheres fb
    for (const s of def.stops) { I.M.update(s.fb !== undefined ? s.fb : 1, 1e9); frameOf(s); }
    for (const k of def.keys) if (k.fromStop && !def.stops.includes(k.fromStop)) { I.M.update(1, 1e9); frameOf(k.fromStop); }
    I.M.update(0, 0);
    let acc = 0; const tot = def.keys.reduce((a, k) => a + k.w, 0) || 1;
    for (const k of def.keys) { acc += k.w; k.u = acc / tot; if (k.stop) k.b = k.stop.b; }
    const keyU = def.keys.map(k => k.u);
    def.bOfU = pchip(keyU, def.keys.map(k => k.b));
    def.idxOfU = pchip(keyU, def.keys.map((k, i) => i));
    // Zeit: keine Bremsen. Die Schlüssel liegen in buildPath() (retime) so in der Zeit, dass die Kamera mit annähernd gleichem Tempo
    // durch alle Stellungen fährt; an Lesestellen nimmt das Tempo nur weich bis TEMPO_F ab (applyWarp), an Szenenrändern gar nicht.
    applyWarp(def);
    // Anteil Fahrt (0 an einer Lesestelle, 1 auf freier Strecke): dämpft nur den Atem der Kamera an Lesestellen, nicht die Fahrt
    const BW = def.warpW || .028;
    def.travel = u => {
      const ks = def.keys; let m = 0;
      for (let i = 0; i < ks.length; i++) { const k = ks[i]; if (((k.stop || k.slow) && !k.noWarp) || i === 0 || i === ks.length - 1) m = Math.max(m, Math.exp(-(((u - k.u) / BW) ** 2))); }
      return clamp(1 - m, 0, 1);
    };
  }
  // Weicher Tempoabfall an Lesestellen (und Schlüsseln mit slow): das Tempo sinkt dort nie unter TEMPO_F des Tempos auf freier Strecke
  // (Glocke, ohne Einrasten und Stillstand), übers Bild gerechnet daher noch höher als TEMPO_F der mittleren Szenengeschwindigkeit.
  const TEMPO_F = .6;
  function applyWarp(def) {
    if (def.noWarp) { def.pOfU = u => clamp(u, 0, 1); def.uOfP = p => clamp(p, 0, 1); return; }
    const ks = def.keys, NW = 3000, BW = def.warpW || .028, F = TEMPO_F;
    const su = ks.filter(k => (k.stop || k.slow) && !k.noWarp).map(k => k.u);
    const sp = u => { let m = 0; for (const c of su) m = Math.max(m, Math.exp(-(((u - c) / BW) ** 2))); return 1 - (1 - F) * m; };
    const warpP = new Float64Array(NW + 1); let T = 0;
    for (let i = 0; i < NW; i++) T += 1 / sp((i + .5) / NW) / NW;
    let a2 = 0; for (let i = 0; i < NW; i++) { a2 += 1 / sp((i + .5) / NW) / NW; warpP[i + 1] = a2 / T; }
    def.pOfU = u => { const f = clamp(u, 0, 1) * NW, i = Math.min(NW - 1, Math.floor(f)); return warpP[i] + (warpP[i + 1] - warpP[i]) * (f - i); };
    def.uOfP = p => {
      if (p <= 0) return 0; if (p >= 1) return 1;
      let lo = 0, hi = NW;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (warpP[mid] < p) lo = mid; else hi = mid; }
      return (lo + (p - warpP[lo]) / (warpP[hi] - warpP[lo])) / NW;
    };
  }
  // Schlüssel in der Zeit (Abschnitt 0 … 1): die Dauer zwischen zwei Schlüsseln folgt dem Weg (Ort plus Blickdrehung) der Bahn dazwischen,
  // damit das Tempo durch die Lesestellungen gleich bleibt. Gemischt mit der Vorgabe w (RETIME_B Weganteil), mit Untergrenze (RETIME_MIN
  // Anteil von w), damit Teile, die sich bei stehender Kamera aufbauen, nicht in einem Zug springen.
  const RETIME_B = .85, RETIME_MIN = .2, RETIME_R = 10;
  function retime(I) {
    const def = I.def, ks = def.keys, n = ks.length; if (n < 2) return;
    const SUB = 24, tot = (n - 1) * SUB, cum = new Float64Array(tot + 1);
    const c0 = V(), c1 = V(), g0 = V(), g1 = V(), d0 = V(), d1 = V();
    I.camC.getPoint(0, c0); I.tgtC.getPoint(0, g0); d0.subVectors(g0, c0).normalize();
    for (let j = 1; j <= tot; j++) {
      const t = j / tot; I.camC.getPoint(t, c1); I.tgtC.getPoint(t, g1); d1.subVectors(g1, c1).normalize();
      cum[j] = cum[j - 1] + c1.distanceTo(c0) + RETIME_R * Math.acos(clamp(d1.dot(d0), -1, 1));
      c0.copy(c1); d0.copy(d1);
    }
    // Haltepunkte (k.hold in vh, Folgefahrt): feste Dauer, keine Bewegung; die Fahrt zwischen den Schlüsseln füllt den Rest der Szene
    const lenVh = I.cfg.len[narrow ? "n" : "d"], isH = i => !!ks[i].hold;
    const rb = I.cfg.retimeB !== undefined ? I.cfg.retimeB : RETIME_B;
    const sw = ks.reduce((a, k, i) => a + (i && !isH(i) ? k.w : 0), 0) || 1, sm = cum[tot] || 1, dur = [0];
    for (let i = 1; i < n; i++) { if (isH(i)) { dur.push(0); continue; } const a = ks[i].w / sw, m = (cum[i * SUB] - cum[(i - 1) * SUB]) / sm; dur.push(Math.max(RETIME_MIN * a, (1 - rb) * a + rb * m)); }
    {
      let hs = ks.reduce((a, k, i) => a + (isH(i) ? k.hold / lenVh : 0), 0); const hf = hs > .8 ? .8 / hs : 1;
      if (hf < 1) console.warn("Haltezeiten zu lang für die Szene", I.name, (hs * lenVh).toFixed(0), "von", lenVh, "vh");
      hs *= hf; I.holdShare = hs;
      const sd = dur.reduce((a, b) => a + b, 0) || 1; let acc = 0;
      ks.forEach((k, i) => { acc += isH(i) ? k.hold / lenVh * hf : dur[i] / sd * (1 - hs); k.u = acc; });
      const kU = ks[n - 1].u; ks.forEach(k => { k.u /= kU; });
    }
    const keyU = ks.map(k => k.u), keyS = ks.map((k, i) => cum[i * SUB]);
    def.bOfU = pchip(keyU, ks.map(k => k.b));
    const sOfU = pchip(keyU, keyS);
    const tOfS = s => {
      if (s <= 0) return 0; if (s >= cum[tot]) return 1;
      let lo = 0, hi = tot; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
      return (lo + (s - cum[lo]) / Math.max(1e-12, cum[hi] - cum[lo])) / tot;
    };
    def.idxOfU = u => tOfS(sOfU(u)) * (n - 1);
    applyWarp(def);
  }
  // Lesestellung aus der Textfläche (Vorlage readingPose() in Raumtext 2): Blickrichtung aus Normale bzw. Leserichtung (oder s.face),
  // Gier- und Neigungswinkel, Abstand aus der gewünschten Schriftgröße in Pixeln, Lage des Textes im Ausschnitt (sx, sy in −1 … 1)
  function readingPose(I, s) {
    const W = VW(), H = VH(), nar = aspect < 1, TAN = Math.tan(fovOf(I) * PI / 360);
    let px = nar ? s.pxN : s.px;
    if (typeof px === "function") px = px(W, H, s);
    if (px === undefined) px = nar ? 22 : clamp(27 + (H - 900) / 540 * 2.5, 27, 30);          // Großbuchstaben mindestens 16 px (Handy 13 px): Schibsted Grotesk H = 0,703 em
    const fit = nar ? s.fitN : s.fit;
    if (fit) px = Math.min(px, fit * W / (s.wm / s.e));
    px = Math.max(px, nar ? 19.6 : 23.8);
    const depth = s.e * H / (2 * TAN * px);
    const yaw = (nar && s.nyaw !== undefined ? s.nyaw : s.yaw || 0) * PI / 180, pitch = (nar && s.npitch !== undefined ? s.npitch : s.pitch) * PI / 180;
    // sx/sy dürfen auch Funktionen (W, H) sein (Bildaufteilung je Seitenverhältnis)
    const fv = v => typeof v === "function" ? v(W, H) : v || 0;
    const sx = nar ? fv(s.nsx) : fv(s.sx), sy = nar ? fv(s.nsy) : fv(s.sy);
    // s.face (stimmen): waagerechte Blickrichtung vorgeben (Zickzack aus Flächen mit wechselnder Normale)
    const h = s.face ? s.face.clone() : Math.abs(s.N.y) > .7 ? s.Y.clone() : s.N.clone().negate(); h.y = 0; h.normalize();
    const c = Math.cos(yaw), sn = Math.sin(yaw); h.set(h.x * c + h.z * sn, 0, -h.x * sn + h.z * c);
    // s.frontal (Folgefahrt): die Sehlinie zum Text liegt fest (waagerecht entgegen der Normale, um tilt Grad nach unten geneigt, um yaw gedreht), die Kamera wird so gedreht,
    // dass der Text bei (sx, sy) im Bild steht. Die Kamera steht damit auf der Sehlinie vor dem Text, die Schräge des Textes ist genau tilt (Vorgabe 0).
    if (s.frontal) {
      const tilt = (nar && s.ntilt !== undefined ? s.ntilt : s.tilt || 0) * PI / 180;
      const Dv = h.clone().multiplyScalar(Math.cos(tilt)).add(V(0, -Math.sin(tilt), 0)).normalize(), Fw2 = Dv.clone(), Rt2 = V(), U2 = V();
      const sx2 = nar ? fv(s.nsx) : fv(s.sx), sy2 = nar ? fv(s.nsy) : fv(s.sy);
      for (let it = 0; it < 8; it++) {
        Rt2.crossVectors(Fw2, UP).normalize(); U2.crossVectors(Rt2, Fw2);
        const Dn = Fw2.clone().addScaledVector(Rt2, sx2 * TAN * aspect).addScaledVector(U2, sy2 * TAN).normalize();
        Fw2.add(Dv.clone().sub(Dn)).normalize();
      }
      const P2 = s.C.clone().addScaledVector(Dv, -depth / Dv.dot(Fw2));
      return { cam: P2, tgt: P2.clone().addScaledVector(Fw2, depth), px };
    }
    const Fw = h.clone().multiplyScalar(Math.cos(pitch)).add(V(0, -Math.sin(pitch), 0)).normalize();
    const Rt = V().crossVectors(Fw, UP).normalize(), U = V().crossVectors(Rt, Fw);
    const D = Fw.clone().addScaledVector(Rt, sx * TAN * aspect).addScaledVector(U, sy * TAN).normalize();
    const P = s.C.clone().addScaledVector(D, -depth / D.dot(Fw));
    return { cam: P, tgt: P.clone().addScaledVector(Fw, depth), px };
  }
  // Bahn durch die Schlüssel ohne Überschwingen (statt Catmull-Rom von Ort und Ziel getrennt, deren Blickrichtung zwischen den Schlüsseln pendelte):
  // Ort je Achse, Blickrichtung (Gier, Neigung) und Abstand (Logarithmus) monoton kubisch (pchip) durch die Schlüssel; zwischen zwei Schlüsseln
  // kehrt keine dieser Größen ihre Richtung um, wenn sie es an den Schlüsseln nicht tut. t = 0 … 1 gleichmäßig über die Schlüssel.
  function monoPath(cams, tgts) {
    const n = cams.length, xs = cams.map((_, i) => i / (n - 1)), D = tgts.map((t, i) => t.clone().sub(cams[i]));
    const yaw = []; D.forEach((d, i) => yaw.push(i ? yaw[i - 1] + wrapPi(yawOf(d) - yaw[i - 1]) : yawOf(d)));
    const fx = pchip(xs, cams.map(c => c.x)), fy = pchip(xs, cams.map(c => c.y)), fz = pchip(xs, cams.map(c => c.z));
    const fw = pchip(xs, yaw), fp = pchip(xs, D.map(pitchOf)), fl = pchip(xs, D.map(d => Math.log(Math.max(.01, d.length()))));
    const cam = (t, out) => out.set(fx(t), fy(t), fz(t));
    const tgt = (t, out) => { cam(t, out); return out.addScaledVector(dirAng(fw(t), fp(t), _c0), Math.exp(fl(t))); };
    return { cam, tgt };
  }
  // ---------- Faden, Punkt und Lesestellen in der Szene (Kamera-Umbau 23.10.2026) ----------
  // Ein Faden für die ganze Seite. In jeder Insel ein Szenenlauf: Eingang vorn (Tür der Insel), an den Lesestellen vorbei (je Lesestelle eine Station links unter dem Satz,
  // „Lesezeichen“), um die Bauteile herum zum Ausgang hinten; zwischen den Inseln der Fluss (Lage der Inseln). Jeder Lauf ist eine Ausgleichskurve (fair(): kleinste Änderung
  // der Krümmung, Übergänge wie Klothoiden, keine Ecken), Anfang und Ende gerade (Krümmung 0), so schließen Insel und Fluss ohne Krümmungssprung aneinander.
  // Der Punkt läuft mit gleichem Tempo je Scrollweg; an Lesestellen wird er weich langsamer (SLOW_F des Tempos) und fließt weiter, er rastet nie ein (Erik 23.10.2026).
  const CLEAR = .75, HOLD_PER_CHAR = .46, HOLD_MIN = 24;
  const boxNear = (bx, x, z, m) => x > bx.min.x - m && x < bx.max.x + m && z > bx.min.z - m && z < bx.max.z + m;
  // Strecke a→b trifft die Box (mit Rand m)?
  function segBox(a, b, bx, m) {
    let t0 = 0, t1 = 1;
    for (const ax of ["x", "y", "z"]) {
      const d = b[ax] - a[ax], lo = bx.min[ax] - m, hi = bx.max[ax] + m;
      if (Math.abs(d) < 1e-9) { if (a[ax] < lo || a[ax] > hi) return false; continue; }
      let u = (lo - a[ax]) / d, w = (hi - a[ax]) / d; if (u > w) { const t = u; u = w; w = t; }
      t0 = Math.max(t0, u); t1 = Math.min(t1, w); if (t0 > t1) return false;
    }
    return true;
  }
  const textChars = s => s.prints.reduce((a, pr) => a + (pr.t && pr.t.lines ? pr.t.lines.join("").replace(/\s/g, "").length : 0), 0);
  // Station des Punktes an einer Lesestelle („Lesezeichen“, Erik 23.10.2026): immer an derselben Stelle zum Text, links unter dem Satz. Gesucht wird der Boden im Bild der
  // Lesestellung, der dem Punkt links unter dem Textrahmen am nächsten liegt (Abstand BM_DX links der Textkante, BM_DY unter der Unterkante), frei von Bauteilen und ungedeckt.
  const BM_DX = .07, BM_DY = .15;
  function stationFor(I, s, obs, obsAll = obs) {
    if (s.at) return { p: s.at.slice(), how: "fest" };
    const pose = readingPose(I, s), pc = new THREE.PerspectiveCamera(fovOf(I), aspect, .1, 300);
    pc.position.copy(pose.cam); pc.lookAt(pose.tgt); pc.updateMatrixWorld(); pc.updateProjectionMatrix();
    let rx0 = 1e9, ry0 = 1e9, rx1 = -1e9, ry1 = -1e9;
    for (const p of s.pts) { const q = p.clone().project(pc); if (q.z > 1) continue; rx0 = Math.min(rx0, q.x); rx1 = Math.max(rx1, q.x); ry0 = Math.min(ry0, q.y); ry1 = Math.max(ry1, q.y); }
    if (rx0 > rx1) { rx0 = ry0 = -.2; rx1 = ry1 = .2; }
    const ob2 = obsAll.filter(bx => bx.max.y > .12), front = Math.abs(s.N.y) > .7 ? null : V(s.N.x, 0, s.N.z).normalize();
    // Rahmen ohne Kopfzeile und Knopfleiste (Pixel → NDC); der Punkt bleibt innerhalb der Grenzen der Nachführung (DOT_FRAME), sonst zöge sie die stehende Kamera nach
    const H = VH(), W = VW(), topN = Math.min(DOT_FRAME.y1 - .14, 1 - 2 * 84 / H), botN = Math.max(DOT_FRAME.y0 + .18, -1 + 2 * 96 / H), sideN = Math.min(DOT_FRAME.x - .14, 1 - 2 * 28 / W);
    const tx = clamp(rx0 - BM_DX, -sideN, sideN), ty = clamp(ry0 - BM_DY, botN, topN);
    const d = V(), q = V(), cand = [];
    // bevorzugt: auf der Laufbahn der Szene (I.laneZ, vor den Bauteilen), knapp links der linken Textkante, sofern frei, im Bild und ungedeckt
    if (I.laneZ !== undefined && front) {
      const xl = Math.min(...s.pts.map(p => p.x));
      for (const dx of [.35, .8, 1.3, 0, -.4]) {
        const x = xl - dx, z = I.laneZ, P = V(x, THREAD_Y + .05, z), pr = P.clone().project(pc);
        if (Math.hypot(x - I.disc.cx, z - I.disc.cz) > I.disc.R - 2.2 || obs.some(bx => boxNear(bx, x, z, CLEAR * .8))) continue;
        if (pr.z > 1 || Math.abs(pr.x) > sideN || pr.y < botN || pr.y > topN || ((x - s.C.x) * front.x + (z - s.C.z) * front.z) < .9) continue;
        if (pr.x > rx0 + .02 && pr.y > ry0 - .02) continue;                                            // nicht rechts im Text
        if (ob2.some(bx => segBox(pc.position, P, bx, .1))) continue;
        return { p: [x, z], how: "Laufbahn", ndc: [pr.x, pr.y], off: 0 };
      }
    }
    for (let iy = 0; iy <= 70; iy++) for (let ix = 0; ix <= 50; ix++) {
      const nx = -sideN + 2 * sideN * ix / 50, ny = botN + (topN - botN) * iy / 70;
      if (nx > rx0 - .02 && nx < rx1 + .02 && ny > ry0 - .02 && ny < ry1 + .02) continue;          // nicht auf den Text
      cand.push([Math.hypot((nx - tx) * (W / H) * .5, ny - ty), nx, ny]);
    }
    cand.sort((a, b) => a[0] - b[0]);
    let best = null, nOk = 0;
    for (const [cost, nx, ny] of cand) {
      if (nOk > 80) break;
      q.set(nx, ny, .5).unproject(pc); d.copy(q).sub(pc.position).normalize();
      if (d.y > -.02) continue;
      const t = (THREAD_Y - pc.position.y) / d.y; if (t < 0 || t > 80) continue;
      const x = pc.position.x + d.x * t, z = pc.position.z + d.z * t;
      if (Math.hypot(x - I.disc.cx, z - I.disc.cz) > I.disc.R - 2.2) continue;
      if (obs.some(bx => boxNear(bx, x, z, CLEAR * .8))) continue;
      if (front && ((x - s.C.x) * front.x + (z - s.C.z) * front.z) < .9) continue;          // vor der Textfläche, nicht dahinter
      const P = V(x, THREAD_Y + .05, z);
      if (ob2.some(bx => segBox(pc.position, P, bx, .1))) continue;
      // hinter der Laufbahn (zwischen den Bauteilen) kostet: der Faden müsste sonst eine Kehre machen
      const c2 = cost + (I.laneZ !== undefined ? Math.max(0, I.laneZ - z) * .06 : 0);
      nOk++; if (!best || c2 < best.c2) best = { p: [x, z], how: "ndc " + nx.toFixed(2) + "," + ny.toFixed(2) + " (Ziel " + tx.toFixed(2) + "," + ty.toFixed(2) + ")", ndc: [nx, ny], off: cost, c2 };
    }
    if (best) return best;
    // keine freie Bodenstelle im Bild: Boden vor dem Text (Notlösung)
    const h = V(s.N.x, 0, s.N.z).normalize();
    dbg("Station " + I.name + ": keine freie Stelle im Bild, Notlösung");
    return { p: [s.C.x + h.x * 1.5, s.C.z + h.z * 1.5], how: "Notlösung", off: 9 };
  }
  // Lesestellung samt Station (Kamera-Umbau 23.10.2026): zuerst freie Bodenstellen links unter dem Satz (vor dem Text, sonst daneben bzw. dahinter), dann wird die
  // Lesestellung aus readingPose() minimal angepasst (zurück, um den Textmittelpunkt leicht nach unten geneigt, Bild nach oben verschoben), bis Text und Station sicher im
  // Rahmen stehen, die Schräge höchstens FIT_SLANT ist und die Schrift nicht unter die Mindestgröße fällt. Ergebnis: { cam, tgt, p (Station), how }
  const FIT_SLANT = 14.5;
  function readingFit(I, s, obs, obsAll, level = 0) {
    // Stufen: 0 Text, Nachbartexte und Punkt im Bild; 1 Text und Nachbarn (Punkt so nah wie möglich); 2 nur der Text (angeschnittene Nachbarn kosten);
    // 3 nur wenn der Text bei Mindestschrift gar nicht ins Bild passt (schmale Handys): ganzer Text bei bis zu 15 % kleinerer Schrift statt angeschnitten
    const textOnly = level > 0, nbSoft = level > 1;
    const base = readingPose(I, s), nar = aspect < 1, H = VH(), W = VW(), pxMin = (nar ? 18.7 : 23.0) * (level > 2 ? .85 : 1), pxGood = nar ? 21.4 : 26.3;
    // Schrift: maßgeblich ist der kleinste Textdruck der Lesestelle; Mitten aller Drucke für die Schräge
    const te = s.prT || [], eMin = te.length ? Math.min(...te.map(q => q.e)) : s.e, pxS = base.px * eMin / s.e;
    const pcs = te.length ? te.map(q => q.c) : [s.C], nrms = te.length ? te.map(q => q.n) : [s.N];
    const flat = Math.abs(s.N.y) > .7, Nn = s.N.clone(), Yt = s.Y.clone();
    const Rt = V().crossVectors(Yt, Nn).normalize();                                     // Leserichtung
    const fwd = flat ? V(-Yt.x, 0, -Yt.z).normalize() : V(Nn.x, 0, Nn.z).normalize();     // „vor“ dem Text auf dem Boden
    const Rh = V(Rt.x, 0, Rt.z).normalize();
    let uL = 1e9, uR = -1e9, vF = -1e9; for (const p of s.pts) { const d = p.clone().sub(s.C); uL = Math.min(uL, d.dot(Rh)); uR = Math.max(uR, d.dot(Rh)); vF = Math.max(vF, d.dot(fwd)); }
    const Cf = V(s.C.x, 0, s.C.z);
    // Bodenstellen (Szenenkoordinaten): frei von Bauteilen, im Boden der Insel
    const cands = [];
    // hochkant ist das Bild schmal: die Station darf auch unter dem Satz liegen (bis zur rechten Textkante)
    for (let u = uL - 7.5; u <= (nar ? Math.max(uL + 1, uR) : uL + 1) + .01; u += .6) for (let v = -9.4; v <= 4.01; v += .6) {
      const vv = vF + v, P = Cf.clone().addScaledVector(Rh, u).addScaledVector(fwd, vv);
      if (Math.hypot(P.x - I.disc.cx, P.z - I.disc.cz) > I.disc.R - 2.2 || obs.some(bx => boxNear(bx, P.x, P.z, CLEAR * 1.1))) continue;
      if (s.near && Math.hypot(P.x - s.near[0], P.z - s.near[1]) > (s.nearR !== undefined ? s.nearR : nar ? 2.6 : 1.7)) continue;
      cands.push({ P: V(P.x, THREAD_Y, P.z), c: s.near ? Math.hypot(P.x - s.near[0], P.z - s.near[1]) : Math.abs(u - (uL - .4)) + .6 * Math.abs(v - 1.2) + (v < .5 ? 2.5 : 0) });
    }
    // Wunschlage aus der Tabelle gilt auch, wenn ringsum kein Rasterpunkt frei ist (die Bahn führt ohnehin dorthin)
    if (s.near && !cands.length) cands.push({ P: V(s.near[0], THREAD_Y, s.near[1]), c: 0 });
    cands.sort((a, b) => a.c - b.c);
    if (textOnly && !cands.length) cands.push({ P: V(s.C.x, THREAD_Y, s.C.z), c: 50 });
    if (s.fixP) { cands.length = 0; cands.push({ P: V(s.fixP[0], s.fixP[2] !== undefined ? s.fixP[2] : THREAD_Y, s.fixP[1]), c: 0 }); }
    const pc = new THREE.PerspectiveCamera(FOVC(), aspect, .1, 300), ob2 = obsAll.filter(bx => bx.max.y > .12);
    const lim = { x: DOT_FRAME.x - .1, y0: DOT_FRAME.y0 + .1, y1: DOT_FRAME.y1 - .1, ty: 1 - 2 * 70 / H, by: -1 + 2 * 80 / H };
    const d0 = base.cam.distanceTo(base.tgt), F0 = base.tgt.clone().sub(base.cam).normalize();
    const others = []; { const seenO = new Set([s]); for (const k of I.def.keys) if (k.stop && !seenO.has(k.stop)) { seenO.add(k.stop); if (k.stop.pts && k.stop.pts.length) others.push(k.stop.pts); } }
    let best = null; const dbgC = { cands: cands.length, poses: 0, textOk: 0, inFrame: 0, occl: 0, slant: 0, px: base.px };
    const bMax = pxS / pxMin;
    // Schriftgröße (px der Schrift): nie unter pxMin (Messflug: Großbuchstaben 16 px Breitbild, 13 px hochkant), jeder Pixel unter pxGood (Ampel grün) kostet; lieber etwas kleiner als Text oder Punkt außerhalb des Bildes
    for (const b of [.6, .66, .72, .8, .88, .95, 1, 1.12, 1.25, 1.38, 1.52, 1.68]) {
      if (b > bMax + 1e-6 && b > .7) continue;
      // näher als die Grundstellung (b < 1) ist erlaubt: größere Schrift (bis pxGood) wiegt die Abweichung auf, sofern Text und Punkt im Bild bleiben
      for (const dt of flat ? [0] : [0, 5, 10, 15]) for (const dy of [0, .2, .4, .6]) for (const dx of [0, .2, -.2, .35, -.35, .5, -.5, .6, -.6, .7, -.7]) {
        let poseCost = Math.abs(b - 1) * 30 + dt * .35 + dy * 4 + Math.abs(dx) * 5 + Math.max(0, pxGood - pxS / b) * 6; if (best && poseCost >= best.cost) continue;
        // Kamera um den Textmittelpunkt um dt nach oben schwenken (Blick neigt sich), dann zurück, dann senkrecht verschieben
        const rel = base.cam.clone().sub(s.C).applyAxisAngle(Rh, dt * PI / 180 * (Rh.dot(V().crossVectors(UP, F0)) >= 0 ? 1 : -1));
        const cam = s.C.clone().add(rel.multiplyScalar(b)), tgt0 = base.tgt.clone().sub(base.cam).applyAxisAngle(Rh, 0);
        const Fd = s.C.clone().sub(cam).normalize().lerp(F0, 0).normalize(), tgt = cam.clone().addScaledVector(s.C.clone().sub(base.cam).applyAxisAngle(V(0, 1, 0), 0).length() ? Fd : F0, d0 * b);
        // Bildlage des Textes wie in der Grundstellung (Text im gleichen Bildort): Blick parallel zur alten Richtung, gekippt mit dt
        const Fn = F0.clone().applyAxisAngle(Rh, dt * PI / 180 * (Rh.dot(V().crossVectors(UP, F0)) >= 0 ? 1 : -1));
        tgt.copy(cam).addScaledVector(Fn, d0 * b);
        const slant = Math.acos(clamp(cam.clone().sub(s.C).normalize().dot(flat ? Nn : Nn), -1, 1)) * 180 / PI;
        dbgC.poses++;
        const Up = V().crossVectors(V().crossVectors(Fn, UP).normalize(), Fn), hh = d0 * b * Math.tan(FOVC() * PI / 360);
        const RtC = V().crossVectors(Fn, UP).normalize();
        cam.addScaledVector(Up, -dy * hh).addScaledVector(RtC, -dx * hh * aspect); tgt.addScaledVector(Up, -dy * hh).addScaledVector(RtC, -dx * hh * aspect);
        // Schräge nach dem Verschieben: Winkel zwischen Textnormale und Sicht auf die Textmitte
        if (pcs.some((c0, k) => Math.acos(clamp(Math.abs(cam.clone().sub(c0).normalize().dot(nrms[k])), -1, 1)) * 180 / PI > FIT_SLANT)) { dbgC.slant++; continue; }
        pc.position.copy(cam); pc.lookAt(tgt); pc.updateMatrixWorld(); pc.updateProjectionMatrix();
        // der ganze Text steht im Bild, frei von Kopfzeile und Knopfleiste (Erik: ganzer Satz vollständig und frontal im Bild, vor Punkt und Schriftgröße)
        let ok = true; for (const p of s.pts) { const q = p.clone().project(pc); if (q.z > 1 || Math.abs(q.x) > .96 || q.y > lim.ty || q.y < lim.by) { ok = false; break; } }
        if (!ok) continue;
        dbgC.textOk++;
        // andere Texte der Szene nicht am Bildrand anschneiden: ganz im Bild oder ganz draußen
        let cut = 0; for (const o of others) { let inn = 0; for (const p of o) { const q = p.clone().project(pc); if (q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1) inn++; } if (inn && inn < o.length) cut++; }
        if (cut && !nbSoft) continue;
        poseCost += cut * 30;
        for (const cd of cands) {
          let tot = poseCost + cd.c; if (best && tot >= best.cost) break;
          const q = cd.P.clone().project(pc);
          const out = q.z > 1 ? 9 : Math.max(0, Math.abs(q.x) - lim.x) + Math.max(0, lim.y0 - q.y) + Math.max(0, q.y - lim.y1);
          if (out > 0 && !textOnly) continue;
          // Text gewinnt: der Punkt darf außerhalb liegen, aber so nah am Bild wie möglich (je NDC-Einheit draußen 40)
          tot += out * 40; if (best && tot >= best.cost) continue;
          dbgC.inFrame++;
          const occl = ob2.some(bx => segBox(cam, V(cd.P.x, cd.P.y + .05, cd.P.z), bx, .1));
          if (occl && !textOnly) { dbgC.occl++; continue; }
          if (occl) tot += 15;
          if (best && tot >= best.cost) continue;
          best = { cost: tot, cam: cam.clone(), tgt: tgt.clone(), p: [cd.P.x, cd.P.z], how: "fit b" + b + " t" + dt + " y" + dy + " x" + dx + (textOnly ? " (Text vor Punkt)" : ""), px: base.px / b };
          if (!textOnly) break;
        }
      }
    }
    s.fitDbg = dbgC;
    if (best) return best;
    // keine Stellung, in der Text und Punkt zusammen passen: zweiter Versuch, in dem der Text gewinnt (ganz und frontal im Bild, Mindestschrift), der Punkt darf außerhalb liegen
    if (level < 3) return readingFit(I, s, obs, obsAll, level + 1);      // zuletzt: Text gewinnt, der Punkt darf außerhalb des Bildes liegen
    dbg("Lesestelle " + I.name + ": keine Station im Bild, Grundstellung");
    return null;
  }
  // kleinster Krümmungsradius einer Punktfolge (Dreipunkt-Radius, ab Abstand ≥ 0,05 zwischen den Punkten)
  function minRadiusOf(pts, key = p => [p.x, p.z]) {
    let rmin = 1e9, at = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const a = key(pts[i - 1]), b = key(pts[i]), c = key(pts[i + 1]);
      const ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ca = Math.hypot(a[0] - c[0], a[1] - c[1]);
      const ar = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
      if (ar < 1e-9 || ab < .05 || bc < .05) continue;
      const r = ab * bc * ca / (2 * ar); if (r < rmin) { rmin = r; at = i; }
    }
    return { r: rmin, at };
  }
  // Hindernisse der Szene (Szenenkoordinaten, x0, x1, z0, z1): was in irgendeinem Zustand zwischen Eintreffen und Ende steht (flach liegende Faltpläne zählen nicht),
  // ohne Teile in cfg.faden.free (Überschriften, die vor dem Weg ausblenden)
  // faden.free: [x0, x1, z0, z1] gibt alles darin frei (Überschriften, die vor dem Weg ausblenden); mit fünftem Wert (Höhe einer Fläche, auf der der Punkt läuft: Regalboden,
  // Kartondeckel) nur, was zur Fläche gehört oder unter ihr liegt und was hoch über ihr hängt; was auf ihr steht (Paket, Karte), bleibt ein Hindernis (aus wip-punkt-mechanik)
  const freed = (b, fr) => fr.some(r => b.min.x >= r[0] - (r.length > 4 ? .2 : 0) && b.max.x <= r[1] + (r.length > 4 ? .2 : 0) && b.min.z >= r[2] - (r.length > 4 ? .2 : 0) && b.max.z <= r[3] + (r.length > 4 ? .2 : 0) && (r.length < 5 || b.max.y <= r[4] + .12 || b.min.y >= r[4] + .45));
  function obstaclesOf(I) {
    const SB = I.sb, fr = pickN(I.fcfg && I.fcfg.free) || [], seen = new Set(), out = [];
    const ok = b => !b.isEmpty() && b.max.y > .15 && b.min.y < 3 && (b.max.x - b.min.x) * (b.max.z - b.min.z) < 400 && !freed(b, fr);
    const cl = I.clip;
    // nur Zustände, in denen der Punkt durch die Szene läuft (ab kurz vor der ersten Lesestelle): Teile, die vorher aufklappen und dabei die Fläche überstreichen, hindern ihn nicht
    const bFrom = Math.max(I.b0, Math.min(...I.def.keys.filter(k => k.stop).map(k => k.stop.b), I.bMax) - .04);
    for (const st of SB.steps.filter(q => q.b >= bFrom - 1e-6 || q === SB.steps[SB.steps.length - 1])) for (const b0 of [...st.list, ...SB.extra]) {
      let b = b0;
      if (cl) { if (b.max.x < cl[0] || b.min.x > cl[1] || b.max.z < cl[2] || b.min.z > cl[3]) continue; b = b.clone(); b.min.x = Math.max(b.min.x, cl[0]); b.max.x = Math.min(b.max.x, cl[1]); b.min.z = Math.max(b.min.z, cl[2]); b.max.z = Math.min(b.max.z, cl[3]); }
      if (!ok(b)) continue;
      const key = [b.min.x, b.max.x, b.min.z, b.max.z].map(q => Math.round(q * 10)).join(); if (seen.has(key)) continue; seen.add(key);
      out.push(b);
    }
    return out;
  }
  // Stationen aller Lesestellen der Szene in Reihenfolge der Schlüssel (Szenenkoordinaten)
  function stationsOf(I) {
    const SB = I.sb, fr = pickN(I.fcfg && I.fcfg.free) || [];
    const cl = I.clip, inClip = b => !cl || !(b.max.x < cl[0] || b.min.x > cl[1] || b.max.z < cl[2] || b.min.z > cl[3]);
    const okBox = b => !b.isEmpty() && inClip(b) && b.max.y > .08 && b.min.y < 3 && (b.max.x - b.min.x) * (b.max.z - b.min.z) < 400 && !freed(b, fr);
    const stepOf = bq => { let bs = SB.steps[0]; for (const t of SB.steps) if (Math.abs(t.b - bq) < Math.abs(bs.b - bq)) bs = t; return bs; };
    const obsOne = bq => { const bs = stepOf(bq); return [...bs.list, ...SB.extra].filter(okBox); };
    const obsAllOf = bq => { const bs = stepOf(bq); return [...bs.list, ...SB.extra].filter(b => !b.isEmpty() && inClip(b) && b.max.y > .12 && (b.max.x - b.min.x) * (b.max.z - b.min.z) < 400); };
    // ohneStation: Lesestelle ohne Station am Boden (Kontaktkarte: der Lauf endet auf der Karte, dotEnd); sie hält den Punkt nicht und hat kein Haltefenster im Zeitplan
    const seen = new Set(), stops = []; for (const k of I.def.keys) if (k.stop && !seen.has(k.stop)) { seen.add(k.stop); if (!k.stop.ohneStation) stops.push(k.stop); }
    const obsUnion = obstaclesOf(I);
    const out = [];
    for (const s of stops) {
      const fit = s.at ? null : readingFit(I, s, obsUnion, obsAllOf(s.b));
      s.fitPose = fit ? { cam: fit.cam, tgt: fit.tgt, px: fit.px } : null;
      const st = { stop: s, ...(fit ? { p: fit.p, how: fit.how } : s.near && !s.at ? { p: s.near.slice(), how: "Wunschlage" } : stationFor(I, s, obsOne(s.b), obsAllOf(s.b))) }, prev = out[out.length - 1];
      // gleiche Stelle wie die vorige Lesestelle (z. B. Blätter auf einer Staffelei): der Punkt bleibt dort (eine Station für alle)
      if (prev && Math.hypot(prev.p[0] - st.p[0], prev.p[1] - st.p[1]) < .8) { st.p = prev.p; st.same = true; }
      out.push(st);
    }
    // Bahn: alle Stationen auf derselben Tiefe (Mittel), sofern dort frei: der Faden läuft dann ruhig an den Texten vorbei statt zu zacken (f.lane = Tiefe oder false)
    const fl = I.fcfg && I.fcfg.lane;
    if (fl !== false && out.length > 1) {
      const zs = out.map(o => o.p[1]).sort((a, b) => a - b), lz = typeof fl === "number" ? fl : zs[Math.floor(zs.length / 2)];
      for (const o of out) {
        if (o.same || o.stop.at || Math.abs(o.p[1] - lz) > 2.5) continue;          // feste Stationen bleiben (aus wip-punkt-mechanik)
        if (!obsUnion.some(bx => boxNear(bx, o.p[0], lz, CLEAR * 1.1))) { o.p = [o.p[0], lz]; o.lane = true; }
      }
      for (let i = 1; i < out.length; i++) if (out[i].same) out[i].p = out[i - 1].p;
    }
    return out;
  }

  // Ausgleichskurve: Punktfolge P ([x, z]), feste Punkte pins (Index → [x, z]), weiche Bindungen soft (Index → { p, w }). Minimiert Σ|Δ³|² + a2·Σ|Δ²|² + Σ w·|x − p|²
  // (dritte Differenzen: die Krümmung ändert sich stetig und gleichmäßig, wie bei Klothoiden; keine Ecken). Bandmatrix der Breite 3, Cholesky.
  function fair(P, pins, soft, a2 = .002) {
    const n = P.length, idx = new Int32Array(n).fill(-1), fr = [];
    for (let j = 0; j < n; j++) if (!pins.has(j)) { idx[j] = fr.length; fr.push(j); }
    const m = fr.length, B = 3, W = B + 1;
    if (!m) return P.map((p, j) => pins.get(j).slice());
    const A = new Float64Array(m * W), bx = new Float64Array(m), bz = new Float64Array(m);
    const term = (cs, ws, g) => {
      for (let a = 0; a < cs.length; a++) {
        const ia = idx[cs[a]]; if (ia < 0) continue;
        for (let b = 0; b < cs.length; b++) {
          const jb = cs[b], v = g * ws[a] * ws[b], ib = idx[jb];
          if (ib >= 0) { if (ib <= ia) A[ia * W + (ia - ib)] += v; } else { const pp = pins.get(jb); bx[ia] -= v * pp[0]; bz[ia] -= v * pp[1]; }
        }
      }
    };
    for (let r = 0; r + 3 < n; r++) term([r, r + 1, r + 2, r + 3], [-1, 3, -3, 1], 1);
    if (a2) for (let r = 0; r + 2 < n; r++) term([r, r + 1, r + 2], [1, -2, 1], a2);
    if (soft) for (const [j, s] of soft) { const i = idx[j]; if (i < 0) continue; A[i * W] += s.w; bx[i] += s.w * s.p[0]; bz[i] += s.w * s.p[1]; }
    for (let i = 0; i < m; i++) A[i * W] += 1e-10;
    for (let i = 0; i < m; i++) {
      for (let k = Math.max(0, i - B); k <= i; k++) {
        let s = A[i * W + (i - k)];
        for (let l = Math.max(0, i - B); l < k; l++) s -= A[i * W + (i - l)] * A[k * W + (k - l)];
        if (i === k) A[i * W] = Math.sqrt(Math.max(s, 1e-16)); else A[i * W + (i - k)] = s / A[k * W];
      }
    }
    const solve = b => {
      const y = new Float64Array(m);
      for (let i = 0; i < m; i++) { let s = b[i]; for (let k = Math.max(0, i - B); k < i; k++) s -= A[i * W + (i - k)] * y[k]; y[i] = s / A[i * W]; }
      for (let i = m - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k <= Math.min(m - 1, i + B); k++) s -= A[k * W + (k - i)] * y[k]; y[i] = s / A[i * W]; }
      return y;
    };
    const sx = solve(bx), sz = solve(bz);
    return P.map((p, j) => pins.has(j) ? pins.get(j).slice() : [sx[idx[j]], sz[idx[j]]]);
  }
  // Weg durch Knoten: Anfang und Ende fest mit Richtung (t0, t1) und geradem Stück (lead), Zwischenknoten mit weicher Bindung w; stößt die Kurve an Hindernisse (Rechtecke
  // [x0, x1, z0, z1] mit Rand clear) oder verlässt sie den Boden (disc), wird sie dort schrittweise hinausgedrückt (die Kurve bleibt dabei eine Ausgleichskurve).
  // Ergebnis: Punkte [x, z] und für jeden Zwischenknoten seinen Index (nd.j)
  function fairPath(nodes, o) { return drive(fairPathG(nodes, o)); }
  function* fairPathG(nodes, o) {
    const ds = o.ds || .25, lead = Math.max(2, Math.round((o.lead || .5) / ds)), t0 = o.t0, t1 = o.t1;
    const P0 = nodes[0].p, P1 = nodes[nodes.length - 1].p, pts = [], pins = new Map(), soft = new Map();
    for (let k = 0; k <= lead; k++) { const q = [P0[0] + t0[0] * ds * k, P0[1] + t0[1] * ds * k]; pins.set(pts.length, q); pts.push(q); }
    const endLead = []; for (let k = lead; k >= 0; k--) endLead.push([P1[0] - t1[0] * ds * k, P1[1] - t1[1] * ds * k]);
    let prev = pts[pts.length - 1];
    for (const nd of [...nodes.slice(1, -1), { p: endLead[0], end: true }]) {
      const a = nd.p, L = Math.hypot(a[0] - prev[0], a[1] - prev[1]), n = Math.max(1, Math.round(L / ds));
      for (let k = 1; k <= n; k++) pts.push([prev[0] + (a[0] - prev[0]) * k / n, prev[1] + (a[1] - prev[1]) * k / n]);
      if (nd.end) pins.set(pts.length - 1, a.slice()); else if (nd.w) soft.set(pts.length - 1, { p: a.slice(), w: nd.w });
      nd.j = pts.length - 1; prev = a;
    }
    for (let k = 1; k < endLead.length; k++) { pins.set(pts.length, endLead[k]); pts.push(endLead[k]); }
    const m = o.clear !== undefined ? o.clear : CLEAR * .47, obs = o.obs || [], push = new Map(), sideOf = new Map();
    let P = pts;
    for (let it = 0; it < 60; it++) {
      if (it) yield "glaetten";
      const sf = new Map(soft); for (const [j, q] of push) sf.set(j, q);
      P = fair(pts, pins, sf, o.a2);
      let bad = 0;
      const inside = (q, b) => q[0] > b[0] - m && q[0] < b[1] + m && q[1] > b[2] - m && q[1] < b[3] + m;
      obs.forEach((b, bi) => {
        let j = 0;
        while (j < P.length) {
          if (pins.has(j) || !inside(P[j], b)) { j++; continue; }
          let j1 = j; while (j1 + 1 < P.length && !pins.has(j1 + 1) && inside(P[j1 + 1], b)) j1++;
          const key = bi + ":" + Math.round((j + j1) / 2 / 12);
          let side = sideOf.get(key);
          if (side === undefined) {
            const cost = [0, 0, 0, 0];
            for (let k = j; k <= j1; k++) { const q = P[k]; cost[0] += q[0] - (b[0] - m); cost[1] += (b[1] + m) - q[0]; cost[2] += q[1] - (b[2] - m); cost[3] += (b[3] + m) - q[1]; }
            side = cost.indexOf(Math.min(...cost)); sideOf.set(key, side);
          }
          for (let k = j; k <= j1; k++) {
            const q = P[k], tgt = side === 0 ? [b[0] - m - .25, q[1]] : side === 1 ? [b[1] + m + .25, q[1]] : side === 2 ? [q[0], b[2] - m - .25] : [q[0], b[3] + m + .25];
            const old = push.get(k); push.set(k, { p: tgt, w: old ? Math.min(300, old.w * 1.6) : 1.5 }); bad++;
          }
          j = j1 + 1;
        }
      });
      if (o.disc) P.forEach((q, j) => { if (pins.has(j)) return; const dx = q[0] - o.disc.cx, dz = q[1] - o.disc.cz, r = Math.hypot(dx, dz), lim = o.disc.R - 1; if (r > lim) { const old = push.get(j); push.set(j, { p: [o.disc.cx + dx / r * (lim - .3), o.disc.cz + dz / r * (lim - .3)], w: old ? Math.min(4000, old.w * 1.8) : 2 }); bad++; } });
      if (!bad) break;
      if (it === 59) dbg("Ausgleichskurve: " + bad + " Punkte noch an Hindernissen");
    }
    P.nodes = nodes;
    return P;
  }
  // Mindestradius erzwingen: wo drei aufeinanderfolgende Punkte (Abstand ds) einen kleineren Radius als rmin bilden, werden sie örtlich geglättet (Laplace), die ersten und
  // letzten keep Punkte bleiben fest (gerade Ein- und Austritte). Danach gleichmäßig neu abgetastet. Punkte als Vector3 (y bleibt).
  function* relaxRadius(pts, rmin, keep = 8, iters = 2000, fixed = [], maxD = 1e9) {
    const n = pts.length; if (n < 2 * keep + 3) return pts.map(p => p.clone());
    // Leistung (Ergebnis Bit für Bit wie vorher): Rechnung auf Float64-Feldern statt auf Vector3-Objekten, und ein Gut-Merker: ein Punkt, dessen Radius schon
    // ≥ rmin war, wird erst wieder gerechnet, wenn sich einer seiner drei Stützpunkte bewegt hat (vorher wurden in jedem der bis zu 4000 Durchgänge alle Punkte gerechnet)
    const X = new Float64Array(n), Z = new Float64Array(n), X0 = new Float64Array(n), Z0 = new Float64Array(n);
    for (let i = 0; i < n; i++) { X[i] = X0[i] = pts[i].x; Z[i] = Z0[i] = pts[i].z; }
    const fix = new Uint8Array(n); for (const i of fixed) if (i >= 0 && i < n) fix[i] = 1;
    const gut = new Uint8Array(n), lo = keep, hi = n - keep - 1, W = [.5, .5 / 2, .5 / 3, .5 / 4];
    for (let it = 0; it < iters; it++) {
      if (it % 250 === 249) yield "relax";                                  // Hintergrundaufbau: alle 250 Durchgänge (rund 1 bis 4 ms) Pause möglich
      let bad = 0;
      for (let i = keep; i < n - keep; i++) {
        if (gut[i]) continue;
        const ax = X[i - 1], az = Z[i - 1], bx = X[i], bz = Z[i], cx = X[i + 1], cz = Z[i + 1];
        const ab = Math.sqrt((bx - ax) * (bx - ax) + (bz - az) * (bz - az)), bc = Math.sqrt((cx - bx) * (cx - bx) + (cz - bz) * (cz - bz)), ca = Math.sqrt((ax - cx) * (ax - cx) + (az - cz) * (az - cz));
        const ar = Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax));
        if ((ar < 1e-12 ? 1e9 : ab * bc * ca / (2 * ar)) >= rmin) { gut[i] = 1; continue; }
        bad++;
        for (let j = Math.max(lo, i - 3), je = Math.min(hi, i + 3); j <= je; j++) {
          if (fix[j]) continue;
          const w = W[j > i ? j - i : i - j], mx = (X[j - 1] + X[j + 1]) / 2, mz = (Z[j - 1] + Z[j + 1]) / 2;
          X[j] += (mx - X[j]) * w; Z[j] += (mz - Z[j]) * w;
          if (maxD < 1e9) { const dx = X[j] - X0[j], dz = Z[j] - Z0[j], dd = Math.hypot(dx, dz); if (dd > maxD) { X[j] = X0[j] + dx / dd * maxD; Z[j] = Z0[j] + dz / dd * maxD; } }
          gut[j - 1] = gut[j] = gut[j + 1] = 0;
        }
      }
      if (!bad) break;
    }
    return pts.map((p, i) => { const q = p.clone(); q.x = X[i]; q.z = Z[i]; return q; });
  }
  // Polygonzug mit Bogenlänge (Vector3): at(s), tan(s); dazu die Schnittstelle einer three.js-Kurve (getLength, getPointAt, getSpacedPoints) für Prüfwerkzeuge
  function mkPoly(pts) {
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const len = cum[cum.length - 1];
    const seg = s => { let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; } return lo; };
    const at = (s, out = V()) => { if (s <= 0) return out.copy(pts[0]); if (s >= len) return out.copy(pts[pts.length - 1]); const i = seg(s), d = cum[i + 1] - cum[i]; return out.copy(pts[i]).lerp(pts[i + 1], d > 1e-9 ? (s - cum[i]) / d : 0); };
    const tan = (s, out = V()) => { const a = at(Math.max(0, Math.min(len - .5, s - .25))), b = at(Math.min(len, Math.max(.5, s + .25))); return out.subVectors(b, a).normalize(); };
    const near = (x, z) => { let bi = 0, bd = 1e9; for (let i = 0; i < pts.length; i++) { const d = Math.hypot(pts[i].x - x, pts[i].z - z); if (d < bd) { bd = d; bi = i; } } return { s: cum[bi], d: bd }; };
    return { pts, cum, len, at, tan, near, getLength: () => len, getPointAt: (u, out) => at(u * len, out || V()), getPoint: (u, out) => at(u * len, out || V()),
      getSpacedPoints: n => Array.from({ length: n + 1 }, (_, k) => at(len * k / n)), getPoints: n => Array.from({ length: n + 1 }, (_, k) => at(len * k / n)) };
  }
  // Korridor zwischen zwei Punkten (Szenenkoordinaten) um die Hindernisse (Rechtecke mit Rand cl) herum, im Boden (disc): Rastersuche (A*, Raster .25, Wege nahe an
  // Bauteilen kosten mehr), danach auf die Eckpunkte vereinfacht (längste freie Sichtlinie). Die Eckpunkte dienen nur als weiche Leitpunkte der Ausgleichskurve.
  // man: Leiterbahn (#bahn=leiter): nur Schritte längs x und z, jedes Abbiegen kostet; Ergebnis sind die Ecken, ohne Abkürzung über Sichtlinien
  function corridor(a, b, obs, disc, cl, man = false) {
    const res = .25, x0 = disc.cx - disc.R, z0 = disc.cz - disc.R, nx = Math.floor(2 * disc.R / res) + 1, nz = nx, N = nx * nz, blk = new Uint8Array(N);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (Math.hypot(x0 + i * res - disc.cx, z0 + j * res - disc.cz) > disc.R - 1.1) blk[j * nx + i] = 1;
    for (const o of obs) {
      const i0 = Math.max(0, Math.floor((o[0] - cl - x0) / res)), i1 = Math.min(nx - 1, Math.ceil((o[1] + cl - x0) / res)), j0 = Math.max(0, Math.floor((o[2] - cl - z0) / res)), j1 = Math.min(nz - 1, Math.ceil((o[3] + cl - z0) / res));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) blk[j * nx + i] = 1;
    }
    // Anfang und Ende liegen oft knapp an Bauteilen (Stationen): dort frei geben statt weit entfernt einzurasten
    for (const p of [a, b]) { const ci = Math.round((p[0] - x0) / res), cj = Math.round((p[1] - z0) / res), r = Math.ceil(.7 / res); for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const i = ci + di, j = cj + dj; if (i >= 0 && j >= 0 && i < nx && j < nz && di * di + dj * dj <= r * r) blk[j * nx + i] = 0; } }
    const dst = new Float32Array(N).fill(12); for (let k = 0; k < N; k++) if (blk[k]) dst[k] = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; let d = dst[k]; if (i) d = Math.min(d, dst[k - 1] + 1); if (j) { d = Math.min(d, dst[k - nx] + 1); if (i) d = Math.min(d, dst[k - nx - 1] + 1.4); if (i < nx - 1) d = Math.min(d, dst[k - nx + 1] + 1.4); } dst[k] = d; }
    for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const k = j * nx + i; let d = dst[k]; if (i < nx - 1) d = Math.min(d, dst[k + 1] + 1); if (j < nz - 1) { d = Math.min(d, dst[k + nx] + 1); if (i < nx - 1) d = Math.min(d, dst[k + nx + 1] + 1.4); if (i) d = Math.min(d, dst[k + nx - 1] + 1.4); } dst[k] = d; }
    const cell = p => [clamp(Math.round((p[0] - x0) / res), 0, nx - 1), clamp(Math.round((p[1] - z0) / res), 0, nz - 1)];
    const snap = c => { if (!blk[c[1] * nx + c[0]]) return c; for (let r = 1; r < 60; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const i = c[0] + di, j = c[1] + dj; if (i >= 0 && j >= 0 && i < nx && j < nz && !blk[j * nx + i]) return [i, j]; } return c; };
    const s0 = snap(cell(a)), g0 = snap(cell(b)), S = s0[1] * nx + s0[0], G = g0[1] * nx + g0[0];
    const gs = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N), heap = [];
    const push = (f, k) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return t; };
    const gi = G % nx, gj = (G / nx) | 0, hx = k => Math.hypot((k % nx) - gi, ((k / nx) | 0) - gj);
    gs[S] = 0; push(hx(S), S);
    while (heap.length) {
      const [, k] = pop(); if (closed[k]) continue; closed[k] = 1; if (k === G) break;
      const ki = k % nx, kj = (k / nx) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; if (man && di && dj) continue; const i = ki + di, j = kj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
        const q = j * nx + i; if (blk[q] || closed[q] || (di && dj && (blk[kj * nx + i] || blk[j * nx + ki]))) continue;
        const turn = man && from[k] >= 0 && (k - from[k]) !== (q - k) ? 4 : 0;
        const near = Math.max(0, 8 - dst[q]) / 8, g = gs[k] + (di && dj ? 1.414 : 1) * (1 + 2 * near * near) + turn;
        if (g < gs[q]) { gs[q] = g; from[q] = k; push(g + hx(q), q); }
      }
    }
    if (from[G] < 0 && G !== S) return [a.slice(), b.slice()];
    const path = []; for (let k = G; k >= 0; k = from[k]) path.push([x0 + (k % nx) * res, z0 + ((k / nx) | 0) * res]);
    path.reverse();
    const pts = [a.slice(), ...path.slice(1, -1), b.slice()];
    if (man) { const c = [pts[0]]; for (let i = 1; i < path.length - 1; i++) { const p = path[i - 1], q = path[i], r = path[i + 1]; if ((q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]) !== 0) c.push(q); } c.push(b.slice()); return c; }
    const free = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(L / .15)); for (let t = 1; t < n; t++) { const x = p[0] + (q[0] - p[0]) * t / n, z = p[1] + (q[1] - p[1]) * t / n; const c = cell([x, z]); if (blk[c[1] * nx + c[0]]) return false; } return true; };
    const out = [pts[0]]; let i = 0;
    while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !free(pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
    return out;
  }
  // Ecken abrunden (28.10.2026, Erik: „weiche Kurven, nie Knicke“): an jeder Ecke ein Bogen mit Radius r (höchstens die halbe Länge der Nachbarstücke), Punkte im Raum
  // map (optional): bekommt zu jedem Index der Eingabe den Index des entsprechenden Punktes der Ausgabe (Bogen: dessen Mitte), damit Marken auf Eingabepunkten (dotStart.marks) nach dem Abrunden wieder passen
  // r: Zahl oder Funktion (A, B, C) → Radius je Ecke (Linienregel 1: am Boden große Bögen, an Kanten im Raum kleinere)
  function rundeEcken(pts, r, map) {
    if (pts.length < 3 || !(typeof r === "function" || r > 0)) { if (map) pts.forEach((_, i) => { map[i] = i; }); return pts.map(q => q.clone()); }
    const out = [pts[0].clone()], a = V(), b = V();
    if (map) map[0] = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const A = pts[i - 1], B = pts[i], C = pts[i + 1], l1 = A.distanceTo(B), l2 = B.distanceTo(C); if (l1 < 1e-6 || l2 < 1e-6) { if (map) map[i] = out.length - 1; continue; }
      a.subVectors(B, A).divideScalar(l1); b.subVectors(C, B).divideScalar(l2); const th = Math.acos(clamp(a.dot(b), -1, 1)); if (th < 2 * PI / 180) { out.push(B.clone()); if (map) map[i] = out.length - 1; continue; }
      const d = Math.min((typeof r === "function" ? r(A, B, C, i) : r) * Math.tan(th / 2), l1 / 2, l2 / 2), P1 = B.clone().addScaledVector(a, -d), P2 = B.clone().addScaledVector(b, d), n = Math.max(3, Math.ceil(th / (12 * PI / 180)));
      const i0 = out.length;
      for (let s = 0; s <= n; s++) { const t = s / n; out.push(V().addScaledVector(P1, (1 - t) * (1 - t)).addScaledVector(B, 2 * t * (1 - t)).addScaledVector(P2, t * t)); }
      if (map) map[i] = i0 + (n >> 1);
    }
    out.push(pts[pts.length - 1].clone()); if (map) map[pts.length - 1] = out.length - 1; return out;
  }
  const BAHN_LEITER = fq.get("bahn") === "leiter";        // #bahn=leiter: Punkt-Linie als Leiterbahn (gerade Stücke, rechte Winkel mit Rundung BAHN.R_LEITER); Standard: weiche Kurve
  // Szenenlauf (Szenenkoordinaten): Eingang (oder Start der Szene, def.dotStart) → Stationen der Lesestellen bzw. Wegpunkte der Szene (def.way, cfg.faden.way: [x, z, k],
  // nach k Lesestellen) → rechts um die Bauteile herum → Ausgang. Ergebnis: Polygonzug (Szenenkoordinaten, y = THREAD_Y; bei dotStart vorn die Punkte im Raum)
  let R_USED = 0;
  // Tron-Weg einer Szene: def.weg = { tron: ({ out, inn }) => tronWeg(…), bHead, start: "eingang" } für jede Szene; def.dotStart.tron (Eröffnung) gilt weiter
  const tronOf = def => def && (def.weg && def.weg.tron ? def.weg : def.dotStart && def.dotStart.tron ? def.dotStart : null);
  // Rückweg der letzten Szene zum Namen (cfg.ende und def.weg.heim, Szene kontakt): Abbildung der Szenenkoordinaten der Eröffnung in die der Szene I und der Schlusspunkt hinter „Andersen.“
  // (Marke „name“ des Wegs der Eröffnung) darin. Die Inseln sind um Vielfache von 90° gedreht, achsparallel bleibt achsparallel. Die Eröffnung ist zu dieser Zeit gebaut (ensure baut in Reihenfolge).
  function heimFuer(I) {
    const E = INST[0]; if (!E || E === I || !E.route || !E.route.marken || E.route.marken.name === undefined) return null;
    const M = new THREE.Matrix4().copy(I.M4).invert().multiply(E.M4), p = E.route.at(E.route.marken.name, V()).applyMatrix4(M);
    // Lage des gedruckten Schlusspunkts im Bauzustand der Rückfahrt (bHead): Bezug für heimDelta (der Punkt folgt dem Podest, wenn es sich im Rückbau senkt)
    const dp = E.prints.find(q => q.disc);
    if (dp) { E.M.update(E.def.dotStart && E.def.dotStart.bHead !== undefined ? E.def.dotStart.bHead : E.bMax, 1e9); E.group.updateMatrixWorld(true); HEIM_REF = dp.mesh.getWorldPosition(V()); E.M.update(E.b0, 0); E.group.updateMatrixWorld(true); }
    // Gefaltetes Blatt (BLATT_AN, 12.11.2026): der Rückflug (kontakt-raum.js heimWeg) braucht die Mitte des Blatts (BLATT.P) und die Höhe des Papiers, beides in den Szenenkoordinaten von I
    // (Höhe bezogen auf die Ebene der Szene I); ohne Blatt fehlen die Felder und die Rückfahrt läuft am Boden
    const bl = blatt ? (() => { const inv = new THREE.Matrix4().copy(I.M4).invert(), pm = V(BLATT.P[0], 0, BLATT.P[1]).applyMatrix4(inv), q = V(); return { mitte: [pm.x, pm.z], ring: BLATT.RING, hoehe: (x, z) => { q.set(x, 0, z).applyMatrix4(I.M4); return blatt.hoehe(q.x, q.z) - I.O.y; } }; })() : {};
    return { M: Array.from(M.elements), name: p.toArray(), ...bl };
  }
  let HEIM_REF = null;
  // Verschiebung des gedruckten Schlusspunkts der Eröffnung gegen seine Lage bei fertigem Podest (null, solange sie 0 ist)
  const _hd = V();
  function heimDelta(out) { const E = INST[0], dp = HEIM_REF && E && E.prints.find(q => q.disc); if (!dp) return null; dp.mesh.getWorldPosition(_hd).sub(HEIM_REF); return _hd.lengthSq() < 1e-10 ? null : out.copy(_hd); }
  // Am Seitenende mit Rückweg ist die Eröffnung zu sehen (sonst nur die Nachbarn der aktuellen Szene)
  const heimSicht = st => { const X = INST[st.i]; return !!(X && st.kind === "b" && X.cfg.ende && X.heim); };
  function* routeFor(I) {
    // Tron-Weg (03.11.2026, Eröffnung: def.dotStart.tron; allgemein für jede Szene: def.weg.tron): der ganze Lauf der Szene ist ein fester Weg aus achsparallelen Geraden und Viertelkreisen
    // (tron.js), keine Ausgleichskurve, keine Rundung danach. Gerechnet im fertigen Bauzustand (bHead), Ausgang (out) und Eingang (inn) der Insel als Vorgabe.
    // Eröffnung: vom Statuspunkt bis zum Ausgang. Spätere Szene: weg.start = "eingang" nimmt den Punkt vom Ausgang der Vorgängerszene auf (der Fluss endet im Eingang), der Weg beginnt dort.
    const ds = tronOf(I.def);
    if (ds) {
      I.M.update(ds.bHead !== undefined ? ds.bHead : I.bMax, 1e9);
      const hm = ds.heim && I.cfg.ende ? heimFuer(I) : null; I.heim = !!hm;
      const W = ds.tron({ out: I.outL, inn: I.inL, heim: hm }); I.M.update(I.b0, 0);
      if (ds.start === "eingang" && W.pts.length && Math.hypot(W.pts[0][0] - I.inL[0], W.pts[0][2] - I.inL[1]) > 2e-2) console.error("Tron-Weg " + I.name + ": beginnt nicht im Eingang der Insel (" + W.pts[0].map(v => +v.toFixed(3)) + " statt " + I.inL.map(v => +v.toFixed(3)) + "), der Punkt der Vorgängerszene käme mit Sprung an");
      if (W.fehler.length) console.error("Tron-Weg " + I.name + ":\n" + W.fehler.join("\n"));
      const R = mkPoly(W.pts.map(q => V(q[0], q[1], q[2])));
      Object.assign(R, { exact: true, hidden: W.versteckt, marken: W.marken, tron: W, headN: R.pts.length, minR: { r: 99, at: 0 }, rUsed: 0, st: [], nodes: [], obs: obstaclesOf(I), headMap: null });
      return R;
    }
    const def = I.def, f = I.fcfg || {}, disc = I.disc, obsB = obstaclesOf(I), obs = obsB.map(b => [b.min.x, b.max.x, b.min.z, b.max.z]);
    const st = I.stations || [], way = [...(def.way || []), ...(pickN(f.way) || [])].map(w => ({ p: [w[0], w[1]], k: w[2] === undefined ? 1e9 : w[2], w: w[3] || 4 }));
    const nodes = [];
    for (let i = 0; i <= st.length; i++) {
      for (const w of way) if ((w.k === i) || (i === st.length && w.k > st.length)) nodes.push({ p: w.p, w: w.w });
      if (i < st.length && !st[i].same) nodes.push({ p: st[i].p, w: pickN(f.stW) || LAY.ST_W, st: st[i] });
    }
    // Ende der Seite (cfg.ende, def.dotEnd: Kontaktkarte): der Lauf endet nicht am Ausgang der Insel, sondern vor der Karte (p, Laufrichtung −z) und klettert über tail (im Raum) auf sie
    const dEnd = I.cfg.ende && def.dotEnd ? def.dotEnd : null;
    const X = dEnd ? dEnd.p : I.outL;
    const start = def.dotStart ? def.dotStart.p : I.inL, t0 = def.dotStart ? def.dotStart.t : [0, -1];
    // Teilstücke zwischen den Knoten: Korridor um die Bauteile (beginnt nach dem geraden Eintritt und endet vor dem geraden Austritt), seine Ecken als weiche Leitpunkte
    const cl = (f.clear !== undefined ? f.clear : CLEAR * .6) + .1, all = [{ p: start }, ...nodes, { p: X }], full = [all[0]];
    const sA = [start[0] + t0[0] * 1.6, start[1] + t0[1] * 1.6], xB = [X[0], X[1] + 1.6];
    for (let k = 1; k < all.length; k++) {
      yield "korridor";
      const a = k === 1 ? sA : all[k - 1].p, b = k === all.length - 1 ? xB : all[k].p;
      // faden.noGuide (stationen.js, Beats): true oder Liste von Lesestellen n: das Teilstück bis zur Station der Lesestelle n hat keine Leitpunkte, dort zieht nur die
      // Ausgleichskurve (Hindernisse drücken weiter), z. B. ein gerader Lauf auf einer Fläche, um den der Korridor wegen naher Bauteile sonst einen Umweg legt
      const ng = f.noGuide === true || (Array.isArray(f.noGuide) && all[k].st && f.noGuide.includes(st.indexOf(all[k].st) + 1));
      const c = ng ? [a, b] : corridor(a, b, obs, disc, cl);
      for (let q = 1; q < c.length - 1; q++) full.push({ p: c[q], w: LAY.GUIDE_W, guide: true });
      full.push(all[k]);
    }
    yield "faden";
    const P = yield* fairPathG(full, { t0, t1: [0, -1], obs, disc, lead: 1.2, clear: f.clear, a2: pickN(f.a2) || LAY.A2 });
    yield "ecken";
    // Kopf im Raum (dotStart.head): Liste oder Funktion; als Funktion im Bauzustand dotStart.bHead gerechnet (Eröffnung: der Schlusspunkt sitzt auf dem hochgefahrenen Podest)
    const hs = def.dotStart && def.dotStart.head; let head = [];
    if (typeof hs === "function") { I.M.update(def.dotStart.bHead !== undefined ? def.dotStart.bHead : I.bMax, 1e9); head = hs().map(q => q.clone()); I.M.update(I.b0, 0); }
    else if (hs) head = hs.map(q => q.clone());
    let headMap = null;
    // Ecken, an denen die Linie flach bleibt (Boden, Platte): großer Bogen R_BODEN, außer an den Ankern des Punktlaufs (dotStart.marks, nur gelesen): dort bleibt der Punkt, wo er steht
    const prot = new Set(((def.dotStart && def.dotStart.marks) || []).map(m => m.k));
    if (head.length > 2) { headMap = []; head = rundeEcken(head, (A, B, C, i) => Math.max(A.y, B.y, C.y) - Math.min(A.y, B.y, C.y) <= .03 && !prot.has(i) ? (LAY.R_BODEN || LAY.R_KNICK || .25) : (LAY.R_KNICK || .25), headMap); }            // Knicke im Raum (Stufenkante, Tischbein, Kabel) als Bogen
    // gleichmäßig neu abtasten (Abstand .2): keine doppelten oder sehr nahen Punkte (die Catmull-Rom-Kurve des Bandes bildet dort sonst kleine Schleifen)
    const flat0 = mkPoly(P.map(q => V(q[0], THREAD_Y, q[1]))), nR0 = Math.max(4, Math.round(flat0.len / .2));
    // keine engen Kehren: Mindestradius 2,6 (örtlich geglättet), danach erneut gleichmäßig
    // Stationen bleiben bei der Entspannung fest (der Lauf muss sie treffen), gerundet wird um sie herum
    const samp0 = Array.from({ length: nR0 + 1 }, (_, k) => flat0.at(flat0.len * k / nR0)), fixIdx = [];
    for (const nd of nodes) if (nd.st && nd.st.stop.at && P[nd.j]) { let bi = 0, bd = 1e9; samp0.forEach((q, k) => { const d = Math.hypot(q.x - P[nd.j][0], q.z - P[nd.j][1]); if (d < bd) { bd = d; bi = k; } }); fixIdx.push(bi - 1, bi, bi + 1); }   // nur feste Stationen (at)
    // möglichst großer Mindestradius (ruhiger Faden, auch auf der Karte ohne Haken): von R_MAX abwärts der größte, bei dem der Faden kein Bauteil schneidet
    const mOb = Math.min(.3, cl * .6), hitsN = P2 => P2.reduce((n, q) => n + (obs.some(b => q.x > b[0] - mOb && q.x < b[1] + mOb && q.z > b[2] - mOb && q.z < b[3] + mOb) ? 1 : 0), 0);
    const base0 = yield* relaxRadius(samp0, LAY.R_MIN, 2, 4000, fixIdx), hit0 = hitsN(base0), hitsObs = P2 => hitsN(P2) > hit0;      // enge Durchlässe (faden.clear) zählen nicht gegen einen größeren Radius
    let relaxed = null; const rTop = pickN(f.rMin) || LAY.R_MAX, rLow = Math.min(LAY.R_MIN, rTop);      // faden.rMin unter R_MIN erlaubt engere Bögen (Betreuung: Einbiegen zwischen Bildschirm und Uhr)
    for (let rr = rTop; rr >= rLow - 1e-6; rr -= .5) { const q = yield* relaxRadius(samp0, rr, 2, 4000, fixIdx); relaxed = q; R_USED = rr; if (!hitsObs(q) && minRadiusOf(q, p => [p.x, p.z]).r > rr * .8) break; }
    if (hitsObs(relaxed) || minRadiusOf(relaxed, p => [p.x, p.z]).r < R_USED * .8) { relaxed = base0; R_USED = rLow; }
    let flat = mkPoly(relaxed), nR = Math.max(4, Math.round(flat.len / .2)), Pr = Array.from({ length: nR + 1 }, (_, k) => flat.at(flat.len * k / nR));
    // Leiterbahn (#bahn=leiter, 28.10.2026, zum Vergleich): dieselben Knoten (Eingang, Stationen, Wegpunkte, Ausgang), je Stück eine Rastersuche nur längs x und z um die Bauteile,
    // gerade Stücke, Ecken mit Radius BAHN.R_LEITER; Stationen bleiben besucht
    if (BAHN_LEITER) {
      const lp = [all[0].p.slice()];
      for (let q = 1; q < all.length; q++) { const c = corridor(all[q - 1].p, all[q].p, obs, disc, cl, true); for (let j = 1; j < c.length; j++) lp.push(c[j]); }
      const lv = []; for (const p of lp) { const l = lv[lv.length - 1]; if (!l || Math.hypot(l.x - p[0], l.z - p[1]) > .05) lv.push(V(p[0], THREAD_Y, p[1])); }
      flat = mkPoly(rundeEcken(lv, LAY.R_LEITER || .6)); nR = Math.max(4, Math.round(flat.len / .2)); Pr = Array.from({ length: nR + 1 }, (_, k) => flat.at(flat.len * k / nR));
      for (const nd of nodes) { let bj = 0, bd = 1e9; Pr.forEach((q, j) => { const d = Math.hypot(q.x - nd.p[0], q.z - nd.p[1]); if (d < bd) { bd = d; bj = j; } }); nd.j = undefined; }
    }
    const pts = [...head, ...Pr.slice(head.length ? 1 : 0)];
    // Szenen mit Höhe (Treppe): def.lift(x, z) hebt den Lauf über den Boden, der Faden klettert mit
    if (def.lift) for (const q of pts) q.y = THREAD_Y + def.lift(q.x, q.z);
    // Ebenen im Bild (faden.hub, aus werkzeug/beats/*.mjs: [x0, x1, z0, z1, Höhe, Auslauf in x, Auslauf in z]): der Lauf steigt auf Tische, Regale, Ablagen und läuft dort, der Punkt steht im Motiv statt davor
    const hub = pickN(f.hub); if (hub && hub.length) for (const q of pts) { let hy = 0; for (const h of hub) { const dx = Math.max(h[0] - q.x, 0, q.x - h[1]), dz = Math.max(h[2] - q.z, 0, q.z - h[3]), sx = Math.max(0, 1 - dx / (h[5] || .01)), sz = Math.max(0, 1 - dz / (h[6] || .01)); hy = Math.max(hy, h[4] * (sx * sx * (3 - 2 * sx)) * (sz * sz * (3 - 2 * sz))); } q.y = Math.max(q.y, THREAD_Y + hy); }
    // Ende auf der Karte: Punkte im Raum anhängen (nach Hub und Treppe, sie gelten so, wie sie stehen), gleichmäßig nachgetastet
    if (dEnd && dEnd.tail && dEnd.tail.length) {
      const tl0 = mkPoly(rundeEcken([pts[pts.length - 1].clone(), ...dEnd.tail.map(q => q.clone())], LAY.R_KNICK || .25)), nT = Math.max(2, Math.round(tl0.len / .2));
      for (let k = 1; k <= nT; k++) pts.push(tl0.at(tl0.len * k / nT));
      I.tailS = tl0.len;
    }
    const R = mkPoly(pts); R.headN = head.length;                                  // Prüfhilfe: Länge des Vorlaufs im Raum (linie-pruefen.mjs)
    R.minR = minRadiusOf(Pr); R.rUsed = R_USED;
    R.st = st;
    let sMin = 0;
    for (const o of st) {
      const nd = nodes.find(n => n.st === o) || nodes.find(n => n.st && n.st.p === o.p), q = nd && full.includes(nd) && P[nd.j] ? P[nd.j] : o.p;
      let bi = -1, bd = 1e9; for (let i = 0; i < R.pts.length; i++) { if (R.cum[i] < sMin - 1e-6) continue; const d = Math.hypot(R.pts[i].x - q[0], R.pts[i].z - q[1]); if (d < bd) { bd = d; bi = i; } }
      o.s = bi >= 0 ? R.cum[bi] : sMin; o.d = bd; sMin = o.s;
    }
    R.nodes = nodes; R.obs = obsB; R.headMap = headMap;
    if (R.minR.r < 2.5) dbg("Fadenlauf " + I.name + ": kleinster Radius " + R.minR.r.toFixed(2));
    return R;
  }
  // Haltezeit je Lesestelle in vh (Standzeit: mindestens 40 vh je 100 Zeichen, hier etwas mehr)
  const holdVh = s => s.hold !== undefined ? s.hold : Math.max(HOLD_MIN, textChars(s) * HOLD_PER_CHAR);
  // Tempo des Punktes (Erik 23.10.2026: „gleiches Tempo je Scrollweg“): DOT_V Welteinheiten je vh, in Flügen genau, in den Szenen so, dass der Lauf die Länge der Szene füllt
  // (folge.js: Längen so gewählt, dass dort fast dasselbe Tempo herauskommt). An Lesestellen sinkt das Tempo weich auf SLOW_F (Schulter SLOW_SH Einheiten), dort steht die Kamera.
  const { DOT_V, SLOW_F, SLOW_SH, GROUP_GAP } = BAHN;               // stationen.js
  // Dauer eines Flugs (vh) aus seiner Länge (makeSegments und Zeitplan der Szenen rechnen gleich)
  const flyT = rl => Math.round(Math.min(rl / DOT_V, Math.max(BAHN.FLY_VH || 1e9, rl / (DOT_V * (BAHN.FLY_MAXF || 1)))));
  // Zeitplan aus der Regie (27.10.2026, Regiebuch Abschnitt 5 „Wo die Zeiten heute liegen“, Punkte 1 und 2): zeit = { halt: { Lesestelle: [vh0, vh1] }, ansicht: [[vh0, vh1]],
  // langsam: [[vh0, vh1]], b: [[vh, b]] } (Halt mit drittem Wert [vh0, vh1, vhText]: der Punkt steht ab vh0, sein Text erst ab vhText) in vh des Breitbilds ab Szenenanfang (hochkant mit der Szenenlänge skaliert). In jedem Haltefenster steht der Punkt an seiner
  // Station (Lesestelle, Ansicht k.view, Langsamstelle def.slow), dazwischen fährt er weich an und ab (kubisch, an Halten Tempo 0, am Szenenrand das Tempo des Flugs, nie
  // rückwärts); der Bauzustand folgt den Stützstellen b, an jedem Halt mindestens bis zum Bauzustand seines Textes (der Text steht, wenn der Punkt ankommt). Ohne Angabe
  // für eine Lesestelle hält der Punkt dort nicht, ihr Fenster ist dann kurz um seine Vorbeifahrt (Kamera-Beats brauchen ein Fenster).
  function timelineZeit(I, Z, an, slow, T) {
    const R = I.route, L = R.len, def = I.def, k = T / ((I.cfg.len && I.cfg.len.d) || T), sc = v => v * k;
    const holds = [], free = [];
    let ti = 0, vi = 0;
    for (const a of an) {
      if (a.kind === "text") { ti++; const h = Z.halt && Z.halt[ti]; if (a.s === null) continue; if (h) { a.h0 = sc(h[0]); a.h1 = sc(h[1]); holds.push({ s: a.s, t0: a.h0, t1: a.h1, tb: h[2] !== undefined ? sc(h[2]) : a.h0, b0: a.b, b1: a.b }); } else free.push(a); }
      else if (a.kind === "view") { const h = Z.ansicht && Z.ansicht[vi++]; if (h) { a.h0 = sc(h[0]); a.h1 = sc(h[1]); holds.push({ s: a.s, t0: a.h0, t1: a.h1, b0: a.b, b1: a.b1 }); } else free.push(a); }
    }
    slow.forEach((o, i) => { const h = Z.langsam && Z.langsam[i]; if (h) holds.push({ s: o.s, t0: sc(h[0]), t1: sc(h[1]), b0: o.b, b1: o.b }); });
    holds.sort((p, q) => p.t0 - q.t0);
    const endHold = I.cfg.ende && def.dotEnd ? (def.dotEnd.hold || 160) : 0;
    const LA = layoutOf(), vIn = I.idx > 0 ? LA.rivers[I.idx].len / Math.max(1, flyT(LA.rivers[I.idx].len)) : DOT_V;
    const vOut = endHold || I.idx + 1 >= INST.length ? 0 : LA.rivers[I.idx + 1].len / Math.max(1, flyT(LA.rivers[I.idx + 1].len));
    // Stützpunkte (t, s, Tempo): Anfang, je Halt Ankunft und Abfahrt, Ende; s und t steigen
    const P = [{ t: 0, s: 0, v: vIn }];
    for (const h of holds) { const pv = P[P.length - 1], s = Math.max(pv.s, h.s), t0 = Math.max(pv.t + 1, h.t0); P.push({ t: t0, s, v: 0 }, { t: Math.max(t0 + 1, h.t1), s, v: 0 }); }
    P.push({ t: Math.max(P[P.length - 1].t + 1, T - endHold), s: L, v: vOut });
    const sOfT = t => {
      if (t <= 0) return 0; if (t >= P[P.length - 1].t) return L;
      let j = 0; while (j < P.length - 2 && P[j + 1].t <= t) j++;
      const a = P[j], b = P[j + 1], h = b.t - a.t, d = b.s - a.s; if (d < 1e-9) return a.s;
      const m0 = Math.min(a.v, 3 * d / h), m1 = Math.min(b.v, 3 * d / h), u = (t - a.t) / h, u2 = u * u, u3 = u2 * u;   // kubische Hermite-Kurve, monoton (Tempo höchstens das Dreifache des Mittels)
      return clamp((2 * u3 - 3 * u2 + 1) * a.s + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * b.s + (u3 - u2) * h * m1, a.s, b.s);
    };
    const NT = Math.ceil(T), tsS = new Float64Array(NT + 1); for (let t = 0; t <= NT; t++) tsS[t] = sOfT(t);
    const tOfS = s => { if (s <= 0) return 0; if (s >= L) return P[P.length - 1].t; let lo = 0, hi = NT; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tsS[m] < s) lo = m; else hi = m; } return lo + (s - tsS[lo]) / Math.max(1e-9, tsS[hi] - tsS[lo]); };
    // Lesestellen ohne Halt: Fenster um die Vorbeifahrt
    for (const a of free) { const tc = tOfS(a.s); a.h0 = Math.max(0, tc - 12); a.h1 = Math.min(T, tc + 12); }
    // Bauzustand: Stützstellen aus der Regie, an jedem Halt mindestens der Bauzustand seines Textes
    const kn = (Z.b || []).map(([v, b]) => [sc(v), b]);
    if (!kn.length || kn[0][0] > 0) kn.unshift([0, I.b0]);
    const bTab = t => { let j = 0; while (j < kn.length - 2 && kn[j + 1][0] <= t) j++; const a = kn[j], b = kn[Math.min(kn.length - 1, j + 1)]; return b[0] > a[0] ? a[1] + (b[1] - a[1]) * clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : a[1]; };
    const add = [];
    for (const h of holds) { const tb = h.tb !== undefined ? h.tb : h.t0; add.push([tb, Math.max(bTab(tb), h.b0 || 0)], [h.t1, Math.max(bTab(h.t1), h.b1 || h.b0 || 0)]); }
    kn.push(...add);
    kn.sort((p, q) => p[0] - q[0]);
    const kk = []; for (const q of kn) { const l = kk[kk.length - 1]; if (l && q[0] - l[0] < .5) l[1] = Math.max(l[1], q[1]); else kk.push(q.slice()); }
    if (kk[kk.length - 1][0] < T - 1) kk.push([T, Math.max(kk[kk.length - 1][1], Z.bEnde !== undefined ? Z.bEnde : I.bMax)]);
    for (let j = 1; j < kk.length; j++) kk[j][1] = Math.max(kk[j][1], kk[j - 1][1]);
    const bP = pchip(kk.map(q => q[0]), kk.map(q => clamp(q[1], 0, I.bMax)));
    return { lenNeed: T, T, Tpre: 0, preAn: null, tDot0: 0, tVis: 0, V0: L / Math.max(1, T - endHold), an, zones: [], zeit: true, plan: P, sAt: sOfT, tOfS, bAt: t => clamp(bP(t), 0, I.bMax), bIn: clamp(bP(0), 0, I.bMax), bEnd: clamp(bP(T), 0, I.bMax) };
  }
  // Zeitplan aus den Haltepunkten (03.11.2026, Eröffnung mit Tron-Weg): jeder Haltepunkt j hat auf dem Szenenweg t (vh) die Ankunft an_j und die Ruhe ru_j, dazu die Lage des
  // Punktes s_j (Marke des Weges) und den Bauzustand b_j in Ruhe. Zwischen ru_(j-1) und an_j fährt nur der Punkt (s läuft, b steht), zwischen an_j und ru_j laufen die Ereignisse
  // (b läuft, s steht). Die Uhr der Haltepunkte (MAG) liest t daraus; #magnet=aus liest t direkt aus dem Scrollweg. Felder wie timeline(), damit Schiene und Prüfhilfen weiter laufen.
  function haltTimeline(I) {
    const D = I.cfg.halt[narrow ? "n" : "d"], R = I.route, T = I.cfg.len[narrow ? "n" : "d"], mk = R.marken;
    const S = D.stops.map(o => ({ name: o.name, an: o.an.t, ru: o.ruhe.t, s: typeof o.punkt === "number" ? o.punkt : (mk[o.punkt] !== undefined ? mk[o.punkt] : 0), b: o.b !== undefined ? o.b : 0, bv: o.bVor, ev: o.ereignis }));
    if (D.stops.some(o => typeof o.punkt === "string" && mk[o.punkt] === undefined)) console.error("Haltepunkte: unbekannte Marke", D.stops.filter(o => mk[o.punkt] === undefined).map(o => o.punkt));
    const last = S.length - 1, sEnd = R.len;
    // Fahrt mit Aufbau (04.11.2026, Erik: kein Halt nach dem Tischaufbau): fahrten[j - 1].aufbau = [x0, x1] legt den Bauzustand von b(j - 1) nach b(j) in die Fahrt (Uhr x der Fahrt, wie `kamera`), das
    // Ereignis des Haltepunkts j baut dann nichts mehr (mit drittem Wert [x0, x1, bZiel]: die Fahrt baut nur bis bZiel, das Ereignis von bZiel bis b(j)); fahrten[j - 1].lauf = x läuft der Punkt erst ab Uhr x los (er wartet, bis der Tisch steht). x ist die Uhr, t = ru + (an − ru) · haltEase(x): die Umkehrung aus einer Tabelle.
    const FAH = D.fahrten || [], WTJ = [], AB = [];                         // Umkehrtabelle der Fahrtkurve je Abschnitt (Durchgangsmarken: fahrtEase); AB[j] = Wartestrecke des Punktes (vh) am Anfang der Fahrt von Halt j (haltSetup)
    const tabelle = j => WTJ[j] || (WTJ[j] = Float64Array.from({ length: 257 }, (_, i) => fahrtEase(D.stops, j, i / 256)));
    const xOfW = (w, j) => { if (w <= 0) return 0; if (w >= 1) return 1; const WT = tabelle(j); let a = 0, b = 256; while (b - a > 1) { const m = (a + b) >> 1; if (WT[m] <= w) a = m; else b = m; } return (a + (w - WT[a]) / Math.max(1e-12, WT[b] - WT[a])) / 256; };
    const sAt = t => {
      if (t <= S[0].ru) return S[0].s;
      for (let j = 1; j <= last; j++) {
        if (t <= S[j].an) {
          const x = (t - S[j - 1].ru) / Math.max(1e-6, S[j].an - S[j - 1].ru), fa = FAH[j - 1], lauf = fa && typeof fa.lauf === "number" ? fa.lauf : 0;
          // Abfahrt (Erik, 12.11.2026, Halt karte: „der punkt ist schon losgelaufen“): steht der Punkt am Halt außerhalb des Bildes (haltSetup, AB), wartet er die ersten AB[j - 1] vh der Fahrt, bis die Kamera ihn zeigt
          const ab = lauf > 0 ? 0 : AB[j - 1] || 0;
          const f = lauf > 0 ? haltEase(clamp((xOfW(clamp(x, 0, 1), j - 1) - lauf) / Math.max(1e-6, 1 - lauf), 0, 1)) : ab > 0 ? clamp((t - S[j - 1].ru - ab) / Math.max(1e-6, S[j].an - S[j - 1].ru - ab), 0, 1) : clamp(x, 0, 1);
          return S[j - 1].s + (S[j].s - S[j - 1].s) * f;
        }
        if (t <= S[j].ru) return S[j].s;
      }
      return S[last].s + (sEnd - S[last].s) * clamp((t - S[last].ru) / Math.max(1e-6, T - S[last].ru), 0, 1);
    };
    const bAt = t => {
      if (t <= S[0].an) return S[0].bv !== undefined ? S[0].bv : S[0].b;
      if (t <= S[0].ru) return S[0].bv !== undefined ? S[0].bv + (S[0].b - S[0].bv) * clamp((t - S[0].an) / Math.max(1e-6, S[0].ru - S[0].an), 0, 1) : S[0].b;       // erster Halt mit Ereignis (bVor: Bauzustand zu Beginn)
      for (let j = 1; j <= last; j++) {
        const au = FAH[j - 1] && FAH[j - 1].aufbau;
        if (t <= S[j].an) {
          if (!au) return S[j - 1].b;
          const x = xOfW(clamp((t - S[j - 1].ru) / Math.max(1e-6, S[j].an - S[j - 1].ru), 0, 1), j - 1);
          return S[j - 1].b + ((au[2] !== undefined ? au[2] : S[j].b) - S[j - 1].b) * clamp((x - au[0]) / Math.max(1e-6, au[1] - au[0]), 0, 1);       // au[2]: Zwischenziel, den Rest baut das Ereignis des Haltepunkts
        }
        if (t <= S[j].ru) return au ? (au[2] !== undefined ? au[2] + (S[j].b - au[2]) * clamp((t - S[j].an) / Math.max(1e-6, S[j].ru - S[j].an), 0, 1) : S[j].b) : S[j - 1].b + (S[j].b - S[j - 1].b) * clamp((t - S[j].an) / Math.max(1e-6, S[j].ru - S[j].an), 0, 1);
      }
      return S[last].b;
    };
    // Haltepunkt und Fortschritt zu t: { j, name, e (Ereignis 0 … 1, null in der Fahrt), x (Fahrt 0 … 1 von j - 1 nach j, null im Ereignis) }
    const evAt = t => {
      if (t <= S[0].ru) return { j: 0, name: S[0].name, e: S[0].ru > S[0].an ? clamp((t - S[0].an) / (S[0].ru - S[0].an), 0, 1) : 1, x: null };       // erster Halt mit Ereignis: von an bis ru
      for (let j = 1; j <= last; j++) {
        if (t <= S[j].an) return { j, name: S[j].name, e: null, x: clamp((t - S[j - 1].ru) / Math.max(1e-6, S[j].an - S[j - 1].ru), 0, 1) };
        if (t <= S[j].ru) return { j, name: S[j].name, e: clamp((t - S[j].an) / Math.max(1e-6, S[j].ru - S[j].an), 0, 1), x: null };
      }
      return { j: last + 1, name: "aus", e: null, x: clamp((t - S[last].ru) / Math.max(1e-6, T - S[last].ru), 0, 1) };
    };
    // Punkt: erscheint am Statuspunkt (D.erscheint: Haltepunkt, in dessen Ereignis er ab Anteil .8 wächst), im Gerät fort (Bereiche ohne Linie, weich über .12).
    // Ohne D.erscheint ist der Punkt schon da (Übernahme vom Ausgang der Vorgängerszene): sichtbar vom Szenenanfang an.
    const jA = D.erscheint ? Math.max(0, S.findIndex(o => o.name === D.erscheint)) : -1, tA0 = jA >= 0 ? S[jA].an + .8 * (S[jA].ru - S[jA].an) : 0, tA1 = jA >= 0 ? S[jA].ru : 0;
    const dotK = t => {
      let k = jA < 0 ? 1 : t <= tA0 ? 0 : smoother((t - tA0) / Math.max(1e-6, tA1 - tA0));
      const s = sAt(t);
      for (const h of R.hidden || []) { if (s >= h[0] - 1e-6 && s <= h[1] + 1e-6) return 0; if (s < h[0]) k = Math.min(k, smoother((h[0] - s) / .12)); else k = Math.min(k, smoother((s - h[1]) / .12)); }
      return k;
    };
    const pulsS = mk.puls !== undefined ? mk.puls : 1e9, puls = t => smoother((sAt(t) - pulsS) / .25);
    const hz = { stops: S, evAt, T };
    const an = [{ kind: "text", ki: 1, stop: (I.def.stops || [])[1], s: 0, h0: S[last].ru, h1: S[last].ru, hold: 0, b: S[last].b }];
    return { lenNeed: T, T, Tpre: 0, preAn: null, tDot0: tA0, tVis: tA0, tBase0: 0, sRef: 0, V0: DOT_V, an, zones: [], halt: true, hz, sAt, bAt, dotK, puls, evAt, abf: AB,
      tOfS: s => { for (let t = 0; t <= T; t += .5) if (sAt(t) >= s - 1e-6) return t; return T; }, bIn: S[0].bv !== undefined ? S[0].bv : S[0].b, bEnd: S[last].b };
  }
  // Zeitplan der Szene (vh ab Szenenanfang): Lage des Punktes (sAt), Bauzustand (bAt), Lesestellen und Ansichten mit Haltefenster (an)
  function timeline(I) {
    if (I.cfg.halt && I.route && I.route.marken) return haltTimeline(I);            // Haltepunkte auf einem Tron-Weg (Eröffnung oder jede Szene mit cfg.halt und def.weg.tron)
    const def = I.def, R = I.route, T = I.cfg.len[narrow ? "n" : "d"], keyed = !!I.cfg.keyed, an = [];
    const seen = new Set();
    def.keys.forEach((k, ki) => {
      if (k.stop && !seen.has(k.stop)) { seen.add(k.stop); const o = R.st.find(q => q.stop === k.stop); an.push({ kind: "text", ki, stop: k.stop, s: o && o.s !== undefined ? o.s : null, hold: holdVh(k.stop), b: k.stop.b }); }
      else if (k.view) an.push({ kind: "view", ki, key: k, s: R.near(k.view.at[0], k.view.at[1]).s, hold: k.view.hold || 40, b: k.b, b1: k.view.b1 !== undefined ? k.view.b1 : k.b });
    });
    const slow = (def.slow || []).map(o => ({ kind: "slow", s: R.near(o.at[0], o.at[1]).s, b: o.b, f: o.f || .4 }));
    // Zeitplan aus der Regie (cfg.zeit aus werkzeug/beats/<szene>.mjs über kamera/routen.js; Regiebuch, Abschnitt 5): Haltefenster und Bauzustand in vh statt aus Weg und Tempo
    if (!keyed && I.cfg.zeit) return timelineZeit(I, I.cfg.zeit, an, slow, T);
    // Eröffnung: vorne der Schlüsselteil (Startbild, Podest, Aufbau, Tablett), danach läuft der Punkt vom Statuspunkt zum Ausgang
    let Tpre = 0, preAn = null;
    const dotAn = an.filter(a => !keyed && a.s !== null);
    // Zonen (in s): Lesestellen mit gleicher Station bilden eine Zone, ihre Haltefenster folgen nacheinander
    const zones = [];
    for (const a of dotAn) { const z = zones.find(q => Math.abs(q.s - a.s) < .6); if (z) z.list.push(a); else zones.push({ s: a.s, list: [a], f: SLOW_F }); }
    for (const z of zones) z.H = z.list.reduce((x, a) => x + a.hold, 0) + (z.list.length - 1) * GROUP_GAP;
    for (const o of slow) if (!zones.some(q => Math.abs(q.s - o.s) < .6)) zones.push({ s: o.s, list: [], f: o.f, H: 0, slowOnly: true });
    zones.sort((a, b) => a.s - b.s);
    let tDot0 = 0, tVis = 0;
    if (keyed) {
      const tab = an[an.length - 1];
      tab.hold = holdVh(tab.stop);
      tDot0 = T - R.len / DOT_V - .0001;                 // vorläufig, genau unten
    }
    const L = R.len, NS = Math.max(400, Math.ceil(L / .04)), dsS = L / NS;
    const MK = keyed && def.dotStart && def.dotStart.marks, kOf = m => R.headMap ? R.headMap[m.k] : m.k, S0k = MK && R.cum ? R.cum[kOf(MK[MK.length - 1])] : 0;
    const fz = (z, V0) => z.slowOnly ? z.f : Math.min(z.f, 1.1 / Math.max(1e-6, V0 * z.H));             // Tempo in der Zone: der Punkt kriecht dort höchstens gut eine Einheit
    // Tempo (Anteil von V0) weich überblendet: 1 auf freier Strecke, f in der Zone, dazwischen eine Kosinus-Schulter; Zeit je Weg = 1 / Tempo
    const slowAt = (s, V0) => { let g = 1; for (const z of zones) { const f = fz(z, V0), hw = z.slowOnly ? .25 : f * V0 * z.H / 2, sh = z.slowOnly ? 1.6 : SLOW_SH, d = Math.abs(s - z.s); const pl = d <= hw ? 1 : d < hw + sh ? .5 * (1 + Math.cos(PI * (d - hw) / sh)) : 0; g = Math.min(g, 1 - (1 - f) * pl); } return 1 / g; };
    const runT = V0 => { let t = 0; for (let k = 0; k < NS; k++) t += slowAt((k + .5) * dsS, V0) * dsS / V0; return t; };
    let V0 = DOT_V, Tavail = T;
    if (keyed) {
      // Schlüsselteil: Dauer so, dass der Punkt danach mit DOT_V zum Ausgang läuft; Tablett-Halt und Wechsel zur Verfolgung dazwischen
      // mit Vorlauf (dotStart.marks): gelaufen wird nach dem Statuspunkt nur noch das Stück ab dort
      const tab = an[an.length - 1], Trun = S0k ? (L - S0k) / DOT_V : runT(DOT_V);
      const rOut = I.cfg.rampOut || RAMP_OUT;
      Tpre = Math.max(200, T - Trun - tab.hold - rOut);
      tab.h0 = Tpre; tab.h1 = Tpre + tab.hold;
      tDot0 = tab.h1 + rOut; tVis = tab.h1 + rOut * .7; Tavail = T - tDot0;
      for (const a of an.slice(0, -1)) { const u = a.ki < def.keys.length ? def.keys[a.ki].u : 0; a.h0 = a.h1 = Tpre * (def.pOfU ? def.pOfU(u) : u); }
      preAn = { T: Tpre };
    }
    // Ende der Seite (dotEnd): der Punkt erreicht seinen Schlusspunkt endHold vh vor dem Ende und bleibt dort (Endbild)
    if (I.cfg.ende && def.dotEnd) Tavail -= def.dotEnd.hold || 160;
    if (S0k) V0 = (L - S0k) / Math.max(1, Tavail);
    else for (let it = 0; it < 40; it++) { const t = runT(V0); V0 = clamp(V0 * t / Tavail, DOT_V * .4, DOT_V * 3); }
    if (!S0k && Math.abs(V0 / DOT_V - 1) > .12) console.warn("Punkttempo in", I.name, (V0 / DOT_V * 100).toFixed(0) + " % von DOT_V (Länge in stationen.js: " + Math.round(runT(DOT_V) + (T - Tavail)) + " vh)");
    // Zeit je Bogenlänge (Tabelle) und Umkehrung
    const tS = new Float64Array(NS + 1); for (let k = 0; k < NS; k++) tS[k + 1] = tS[k] + slowAt((k + .5) * dsS, V0) * dsS / V0;
    let tOfS = s => { const f = clamp(s / dsS, 0, NS), k = Math.min(NS - 1, Math.floor(f)); return tDot0 + tS[k] + (tS[k + 1] - tS[k]) * (f - k); };
    let sOfT = t => { const u = t - tDot0; if (u <= 0) return 0; if (u >= tS[NS]) return L; let lo = 0, hi = NS; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tS[m] <= u) lo = m; else hi = m; } return (lo + (u - tS[lo]) / Math.max(1e-12, tS[hi] - tS[lo])) * dsS; };
    // Eröffnung (Regiebuch, Entscheidung 1, 27.10.2026): der Punkt lebt schon vor dem Statuspunkt. Vorlauf dotStart.marks = [{ k: Index im Lauf, key: Schlüssel (Bruchteil erlaubt)
    // | at: "h1" (Ende des Tablett-Halts) | "dot0" (Ankunft am Statuspunkt, letzter Eintrag) }]: monotone Kurve durch diese Zeiten; vorher sitzt er als Schlusspunkt (unsichtbar, die Marke zeigt ihn)
    if (S0k) {
      const tab = an[an.length - 1], ks = def.keys;
      const tKey = x => { const i = clamp(Math.floor(x), 0, ks.length - 1), j = Math.min(ks.length - 1, i + 1), u = ks[i].u + (ks[j].u - ks[i].u) * (x - i); return Tpre * (def.pOfU ? def.pOfU(u) : u); };
      const ts = MK.map(m => m.at === "h1" ? tab.h1 : m.at === "dot0" ? tDot0 : tKey(m.key)), ss = MK.map(m => R.cum[kOf(m)]);
      for (let j = 1; j < ts.length; j++) ts[j] = Math.max(ts[j], ts[j - 1] + 1);
      const pre = pchip(ts, ss);
      sOfT = t => t <= ts[0] ? ss[0] : t < tDot0 ? clamp(pre(t), ss[0], S0k) : Math.min(L, S0k + (t - tDot0) * V0);
      tOfS = s => { if (s >= S0k) return tDot0 + (s - S0k) / V0; let lo = 0, hi = tDot0; for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (sOfT(m) < s) lo = m; else hi = m; } return hi; };
      tVis = ts[0];
    }
    // Haltefenster: Zone um ihre Mitte, Lesestellen einer Zone nacheinander
    for (const z of zones) {
      if (z.slowOnly) { z.t = tOfS(z.s); continue; }
      const hw = fz(z, V0) * V0 * z.H / 2, ta = tOfS(z.s - hw), tb = tOfS(z.s + hw), sc = (tb - ta) / z.H;
      let t = ta; for (const a of z.list) { a.h0 = t; a.h1 = t + a.hold * sc; t = a.h1 + GROUP_GAP * sc; }
    }
    // Bauzustand: monotone Kurve durch (0, b beim Eintreffen), die Haltefenster (Text steht ab stop.b) und die Langsamstellen (Gerwing: Stempel), zuletzt bMax
    const kn = [];
    const firstB = an.length ? an[0].b : slow.length ? slow[0].b : I.bMax;
    const bIn = keyed ? I.b0 : I.b0 + .5 * Math.max(0, firstB - I.b0);
    kn.push([0, bIn]);
    if (keyed) {
      const NP = 60; for (let k = 1; k <= NP; k++) { const q = k / NP; kn.push([Tpre * q, clamp(def.bOfU(def.uOfP(q)), 0, 1)]); }
    }
    const evs = [];
    for (const a of an) if ((!keyed || a === an[an.length - 1]) && a.h0 !== undefined) evs.push({ t0: a.h0, t1: a.h1, b0: a.b, b1: a.kind === "view" ? a.b1 : a.b });
    for (const z of zones) if (z.slowOnly) { const o = slow.find(q => Math.abs(q.s - z.s) < .6); evs.push({ t0: z.t, t1: z.t, b0: o.b, b1: o.b }); }
    for (const o of slow) { const z = zones.find(q => !q.slowOnly && Math.abs(q.s - o.s) < .6); if (z && z.list.length) { const a = z.list[0]; evs.push({ t0: (a.h0 + a.h1) / 2, t1: (a.h0 + a.h1) / 2, b0: o.b, b1: o.b }); } }
    evs.sort((a, b) => a.t0 - b.t0);
    for (const e of evs) {
      const lastK = kn[kn.length - 1];
      if (e.t0 <= lastK[0] + 1) continue;
      kn.push([e.t0, Math.max(lastK[1], e.b0)]);
      if (e.t1 > e.t0 + 1) kn.push([e.t1, Math.max(e.b0, e.b1, e.b0 + .004)]);
    }
    if (kn[kn.length - 1][0] < T - 1) kn.push([T, Math.max(kn[kn.length - 1][1], I.bMax)]);
    for (let k = 1; k < kn.length; k++) kn[k][1] = Math.max(kn[k][1], kn[k - 1][1]);
    const bP = pchip(kn.map(q => q[0]), kn.map(q => q[1]));
    return { lenNeed: Math.round(runT(DOT_V) + (T - Tavail)), T, Tpre, preAn, tDot0, tVis, V0, an, zones, sRef: S0k, sAt: sOfT, tOfS, bAt: t => clamp(bP(t), 0, I.bMax), bIn, bEnd: clamp(bP(T), 0, I.bMax) };
  }
  function buildPath(I) {
    const def = I.def, k = aspect < 1.25 ? Math.pow(1.25 / aspect, .55) : 1, nar = aspect < 1;
    const cams = [], tgts = [];
    for (const key of def.keys) {
      if (key.stop) { const ps = readingPose(I, key.stop); key.stop.pose = ps; cams.push(ps.cam); tgts.push(ps.tgt); continue; }
      // Anfahrt auf eine Lesestelle der Szene (Ausschnitte): Lesestellung, um back weiter weg und um up höher
      if (key.fromStop) { const ps = readingPose(I, key.fromStop), off = ps.cam.clone().sub(ps.tgt); cams.push(ps.tgt.clone().addScaledVector(off, key.back || 1.5).add(V(0, key.up || 0, 0))); tgts.push(ps.tgt.clone()); continue; }
      if (nar && key.camN) { cams.push(key.camN.clone()); tgts.push(key.tgtN.clone()); continue; }
      const off = key.cam.clone().sub(key.tgt);
      cams.push(key.tgt.clone().addScaledVector(off, k)); tgts.push(key.tgt.clone());
    }
    if (cams.length === 1) { cams.push(cams[0].clone()); tgts.push(tgts[0].clone()); }
    const mp = monoPath(cams, tgts); I.camC = { getPoint: mp.cam }; I.tgtC = { getPoint: mp.tgt };
    I.nK = def.keys.length;
    retime(I);
  }
  // Kamera in der Szene, q = Anteil des Szenenabschnitts (0 … 1), Szenenkoordinaten
  function localPose(I, q, cam, tgt) {
    const def = I.def, u = def.uOfP(clamp(q, 0, 1)), t = I.nK > 1 ? clamp(def.idxOfU(u) / (I.nK - 1), 0, 1) : 0;
    I.camC.getPoint(t, cam); I.tgtC.getPoint(t, tgt);
    return { u, b: clamp(def.bOfU(u), 0, 1) };
  }

  // ---------- Lage der Inseln: Fluss in zwei Reihen (Kamera-Umbau 23.10.2026, Erik: „Flusslauf mit Höhenlinien“) ----------
  // Die Szenen liegen als runde Inseln (Radius cfg.R, Gerwing etwas größer) in zwei Reihen: die erste fließt nach rechts (+x), die mittlere Insel liegt im Scheitel, die zweite
  // Reihe fließt zurück; danach mündet der Fluss in einer weiten Schleife in der Mitte der Karte im roten Schlusspunkt, links daneben steht die Wortmarke. Jede Insel hat
  // feste Türen (cfg.door: seitliche Lage von Eingang vorn und Ausgang hinten), Laufrichtung = Blickrichtung der Szene (−z der Szene). Zwischen zwei Inseln einer Reihe
  // fließt der Fluss als immer gleicher ruhiger S-Bogen (Länge LAY.FL, seitlich LAY.FA zurück: die Insel versetzt den Lauf nach rechts, der Fluss zurück; gleiche Amplitude),
  // um die Scheitelinsel in Viertelbögen (Radius LAY.RT, die Kamera dreht dort langsam mit). Lage und Fluss hängen nur von der Szenenfolge ab, nicht vom Inhalt der Szenen:
  // Fluglängen stehen damit beim Laden fest.
  const LAY = BAHN;                                                // Fluss: Zahlen in stationen.js (BAHN)
  const PAD = 1.2;                // Rand zwischen Inhalt und Kante der Parzelle
  let LAYC = null;
  const hdir = yaw => V(Math.sin(yaw), 0, -Math.cos(yaw));       // Laufrichtung zur Gier (wie yawOf)
  const hright = yaw => V(Math.cos(yaw), 0, Math.sin(yaw));      // rechts davon (Blick von oben)
  const setXf = I => { I.R4.makeRotationY(I.rot); I.M4.copy(I.R4).setPosition(I.O); };
  const pickN = v => v && !Array.isArray(v) && typeof v === "object" ? v[narrow ? "n" : "d"] : v;
  const doorOf = cfg => pickN(cfg.door) || [-6, 6];
  function islandAt(C, yaw, R, door) {
    const f = hdir(yaw), r = hright(yaw), de = Math.sqrt(Math.max(0, R * R - door[0] * door[0])), dx = Math.sqrt(Math.max(0, R * R - door[1] * door[1]));
    return { C, yaw, R, door, E: C.clone().addScaledVector(r, door[0]).addScaledVector(f, -de), X: C.clone().addScaledVector(r, door[1]).addScaledVector(f, dx) };
  }
  // Flussstück von P0 (Richtung y0) nach P1 (Richtung y1) durch Leitpunkte (weich): Ausgleichskurve, an beiden Enden gerade
  function riverPath(P0, y0, P1, y1, guides = []) {
    const t0 = hdir(y0), t1 = hdir(y1);
    const P = fairPath([{ p: [P0.x, P0.z] }, ...guides.map(g => ({ p: [g.x, g.z], w: g.w || 1 })), { p: [P1.x, P1.z] }], { t0: [t0.x, t0.z], t1: [t1.x, t1.z], ds: .5, lead: 2, a2: .0005 });
    const f = mkPoly(P.map(q => V(q[0], THREAD_Y, q[1]))), n = Math.max(4, Math.round(f.len / .4));
    if (blatt) return blattFluss(f);
    return mkPoly(Array.from({ length: n + 1 }, (_, k) => f.at(f.len * k / n)));
  }
  // Gefaltetes Blatt (BLATT_AN): der Fluss f (Grundriss) als Weg auf dem Papier. blatt.spur() setzt die Höhe und an jedem Falz einen Knickpunkt (an einer Setzstufe zwei: die Linie steigt THREAD_Y vor
  // der Wand senkrecht). An den Türen liegt die Linie auf der Ebene der Szene (auf deren Bogen), ab 2.5 hinter der Tür sinkt sie über 2.5 weich um die Bogendicke auf das Blatt. Die Knicke werden
  // gerundet wie überall (BAHN.R_KNICK); an Kanten, über die die Linie nach unten abknickt (Bergfalte, Stufenkante), nur ganz knapp, sonst schnitte der Bogen durchs Papier.
  // tan(): waagerechte Laufrichtung aus dem Grundriss (an der Setzstufe steht die Linie senkrecht, der Punkt und die Kamera brauchen dort trotzdem eine Richtung).
  function blattFluss(f) {
    const n = Math.max(4, Math.round(f.len / .2)), q = V(), S = .04 + BOGEN.h;
    const sp = blatt.spur(Array.from({ length: n + 1 }, (_, k) => { f.at(f.len * k / n, q); return [q.x, q.z]; }), THREAD_Y);
    const hz = pp => { const c = [0]; for (let i = 1; i < pp.length; i++) c.push(c[i - 1] + Math.hypot(ptX(pp[i]) - ptX(pp[i - 1]), ptZ(pp[i]) - ptZ(pp[i - 1]))); return c; };
    const c0 = hz(sp), l0 = c0[c0.length - 1];
    const roh = sp.map((p, i) => V(p[0], p[1] + THREAD_Y - S * smoother(clamp((Math.min(c0[i], l0 - c0[i]) - 2.5) / 2.5, 0, 1)), p[2]));
    const pts = rundeEcken(roh, (A, B, C) => (C.y - B.y) / B.distanceTo(C) - (B.y - A.y) / A.distanceTo(B) < -1e-3 ? .04 : LAY.R_KNICK);
    const R = mkPoly(pts), cH = hz(pts), kH = f.len / cH[cH.length - 1];
    R.tan = (s, out = V()) => {
      let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.cum[m] <= s) lo = m; else hi = m; }
      const d = R.cum[hi] - R.cum[lo];
      return f.tan((cH[lo] + (cH[hi] - cH[lo]) * (d > 1e-9 ? clamp((s - R.cum[lo]) / d, 0, 1) : 0)) * kH, out);
    };
    return R;
  }
  // Viertel- bzw. Halbbogen nach rechts: Leitpunkte auf dem Kreis (Radius r) nach einem geraden Stück l0
  // side: +1 Bogen nach rechts (Standard), −1 nach links (Schleife, SCHLEIFE_AN); ang ist dann der Betrag des Winkels
  function arcGuides(P0, y0, r, ang, l0, side = 1) {
    const f = hdir(y0), rt = hright(y0), O = P0.clone().addScaledVector(f, l0).addScaledVector(rt, r * side), out = [];
    for (let k = 0; k <= 8; k++) { const a = ang * k / 8; out.push(O.clone().addScaledVector(rt, -r * side * Math.cos(a)).addScaledVector(f, r * Math.sin(a))); }
    return out;
  }
  function layoutOf() {
    const n = INST.length, key = narrow + ":" + n;
    if (LAYC && LAYC.key === key) return LAYC;
    const cf = INST.map(I => I.cfg), isl = [], rivers = [null], apex = Math.floor(n / 2), tabS = SCHLEIFE_AN ? pickN(SCHLEIFE) : null;   // tabS: Schleife, je Übergang { dreh (Grad, + rechts), r, vor, nach }
    isl.push(islandAt(V(0, 0, 0), PI / 2, cf[0].R || 18, doorOf(cf[0])));
    for (let i = 1; i < n; i++) {
      const A = isl[i - 1], R = cf[i].R || 18, door = doorOf(cf[i]), turn = n > 3 && (i === apex || i === apex + 1);
      const S = tabS && tabS[i - 1], y1 = A.yaw + (S ? S.dreh * PI / 180 : turn ? PI / 2 : 0), f0 = hdir(A.yaw), r0 = hright(A.yaw);
      let E, guides = [];
      // Schleife: gerades Stück vor, Bogen (Radius r, Winkel dreh, links bei negativem dreh), gerades Stück nach; Leitpunkte auf dem Bogen samt Anfang und Ende (damit die geraden Stücke gerade bleiben)
      if (S) {
        const aa = Math.abs(S.dreh) * PI / 180, sd = S.dreh < 0 ? -1 : 1;
        E = A.X.clone().addScaledVector(f0, S.vor + S.r * Math.sin(aa)).addScaledVector(r0, sd * S.r * (1 - Math.cos(aa))).addScaledVector(hdir(y1), S.nach);
        if (aa > 1e-6) guides = arcGuides(A.X, A.yaw, S.r, aa, S.vor, sd);
      } else if (!turn) E = A.X.clone().addScaledVector(f0, LAY.FL).addScaledVector(r0, -LAY.FA);
      else { E = A.X.clone().addScaledVector(f0, LAY.L0 + LAY.RT).addScaledVector(r0, LAY.RT + LAY.L1); guides = arcGuides(A.X, A.yaw, LAY.RT, PI / 2, LAY.L0).slice(1, -1); }
      const f1 = hdir(y1), r1 = hright(y1), de = Math.sqrt(Math.max(0, R * R - door[0] * door[0]));
      const C = E.clone().addScaledVector(r1, -door[0]).addScaledVector(f1, de);
      isl.push(islandAt(C, y1, R, door));
      const fl = riverPath(A.X, A.yaw, E, y1, guides);
      rivers.push(i === 1 && flugAn() ? flugFluss(fl, A.yaw, y1) : fl);        // Flug (flug.js): zu Haus 1 fliegt der Punkt
    }
    LAYC = { key, isl, rivers, apex };
    return LAYC;
  }
  // Flug (flug.js): statt des Flusses zu Haus 1 die Flugbahn des Papierfliegers, von genau dessen Anfang zu dessen Ende (dort schließen Faden und Szenenwege an). tan() ist die Flugrichtung im Raum.
  function flugFluss(f, y0, y1) {
    const R = mkPoly(flugKurve(f.pts[0], hdir(y0), f.pts[f.pts.length - 1], hdir(y1)));
    R.flug = { d0: hdir(y0), d1: hdir(y1) };
    return R;
  }
  // Anker des Films: Scrollwege (Punkt am Ausgang der Eröffnung, Flug, Ankunft am Halt „wand“ von Haus 1), Bahn und die Haltestellung, in die der Film mündet. null, solange Szene 0 und 1 nicht stehen.
  function flugAnker() {
    const H0 = flugAn() && INST.length > 1 ? haltSetup(INST[0]) : null, H1 = H0 ? haltSetup(INST[1]) : null, R = H1 ? layoutOf().rivers[1] : null;
    if (!R || !R.flug) { if (FLA) { FLA = null; FLG.anker(null); } return null; }
    if (FLA && FLA.H0 === H0 && FLA.H1 === H1 && FLA.R === R && FLA.T === TOTAL) return FLA;
    const sg = SEGS.find(s => s.kind === "t" && s.i === 1), j0 = H0.D.stops.findIndex(s => s.name === "ausgang"), j1 = H1.D.stops.findIndex(s => s.name === "wand");
    if (!sg || j0 < 0 || j1 < 0) { if (FLA) { FLA = null; FLG.anker(null); } return null; }
    const vW = H1.v0 + H1.an[j1];
    FLA = { H0, H1, R, T: TOTAL, vX: H0.v0 + H0.an[j0], vT0: sg.v0, vT1: sg.v1, vW, P0: R.pts[0], P1: R.pts[R.pts.length - 1], d0: R.flug.d0, d1: R.flug.d1, halt: (c, t) => !!sollKameraRoh0(vW, c, t), punkt: (v, out) => !!dotAt(v, out) };
    FLG.anker(FLA);
    return FLA;
  }
  const filmAt = (v, c, t) => flugAnker() ? FLG.filmAt(v, c, t) : -1;
  const imFilm = v => !!flugAnker() && FLG.im(v);
  const slotOf = idx => layoutOf().isl[idx];
  function extentOf(I) {
    const box = new THREE.Box3();
    const cl = (x0, x1, z0, z1) => I.clip ? [Math.max(x0, I.clip[0]), Math.min(x1, I.clip[1]), Math.max(z0, I.clip[2]), Math.min(z1, I.clip[3])] : [x0, x1, z0, z1];
    for (const s of I.sheetBox) { const [x0, x1, z0, z1] = cl(...s); if (x1 > x0 && z1 > z0) { box.expandByPoint(V(x0, 0, z0)); box.expandByPoint(V(x1, 0, z1)); } }
    for (const bb of [I.b0, I.bMax, 1]) {
      I.M.update(bb, 1e9);
      const v = V(), { posT, nT } = I.M.dbg;
      for (let j = 0; j < nT.length; j++) {
        v.set(posT[j * 3], posT[j * 3 + 1], posT[j * 3 + 2]);
        if (I.clip && (v.x < I.clip[0] || v.x > I.clip[1] || v.z < I.clip[2] || v.z > I.clip[3])) continue;
        box.expandByPoint(v);
      }
    }
    I.M.update(I.b0, 0);
    return box;
  }
  // Inhalt der Szene (Szenenkoordinaten x0, x1, z0, z1): alle Teile (ohne die Wurzel) in mehreren Zuständen, alle Drucke, im Ausschnitt der Szene
  function contentRect(I) {
    const cl = I.clip || [-1e5, 1e5, -1e5, 1e5], r = [1e9, -1e9, 1e9, -1e9], v = V();
    const add = (x, z) => { r[0] = Math.min(r[0], x); r[1] = Math.max(r[1], x); r[2] = Math.min(r[2], z); r[3] = Math.max(r[3], z); };
    const nB = 8;
    for (let k = 0; k <= nB; k++) {
      const bb = I.b0 + (I.bMax - I.b0) * k / nB;
      I.M.update(bb, 1e9);
      const { posT, nT, nodes } = I.M.dbg;
      for (let j = 0; j < nT.length; j++) {
        if (nodes[nT[j]] === nodes[0]) continue;
        v.set(posT[j * 3], posT[j * 3 + 1], posT[j * 3 + 2]);
        if (v.x < cl[0] || v.x > cl[1] || v.z < cl[2] || v.z > cl[3]) continue;
        add(v.x, v.z);
      }
      for (const pr of I.prints) {
        const xs = [], zs = [];
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(sx * pr.w / 2, sy * pr.h / 2, 0).applyMatrix4(pr.mesh.matrix); xs.push(v.x); zs.push(v.z); }
        const a = Math.max(Math.min(...xs), cl[0]), b = Math.min(Math.max(...xs), cl[1]), c = Math.max(Math.min(...zs), cl[2]), d = Math.min(Math.max(...zs), cl[3]);
        if (b > a && d > c) { add(a, c); add(b, d); }
      }
    }
    I.M.update(I.b0, 0);
    return r;
  }
  const ptX = a => a.isVector3 ? a.x : a[0], ptZ = a => a.isVector3 ? a.z : a.length === 3 ? a[2] : a[1];
  // Parzelle der Szene (Szenenkoordinaten): Rechteck um den Inhalt samt Rand (die Bögen der Szene bleiben darin, sie liegen auf dem runden Boden)
  function cellOf(I) {
    const c = contentRect(I), [x0, x1, z0, z1] = c;
    I.content = c;
    return [x0 - PAD, x1 + PAD, z0 - PAD, z1 + PAD];
  }
  // Szene in ihre Insel setzen: Mitte des Bodens = Mitte des Inhalts (+ cfg.ctr), Blickrichtung der Szene = Laufrichtung der Insel. Eingang und Ausgang (Türen) in Szenenkoordinaten.
  function placeScene(I) {
    const sl = slotOf(I.idx), R = sl.R;
    I.slot = sl; I.cell = cellOf(I); I.lf = I.cell;
    const ctr = pickN(I.cfg.ctr) || [0, 0];
    const cx = (I.cell[0] + I.cell[1]) / 2 + ctr[0], cz = (I.cell[2] + I.cell[3]) / 2 + ctr[1];
    const far = Math.max(...[[0, 2], [0, 3], [1, 2], [1, 3]].map(([a, b]) => Math.hypot(I.cell[a] - cx, I.cell[b] - cz)));
    if (far > R + .01) console.warn("Insel zu klein für", I.name, "Inhalt bis", far.toFixed(1), "Radius", R);
    I.disc = { cx, cz, R };
    I.rot = -sl.yaw; I.theta = 0;
    const [xe, xx] = sl.door;
    I.inL = [cx + xe, cz + Math.sqrt(Math.max(0, R * R - xe * xe))]; I.outL = [cx + xx, cz - Math.sqrt(Math.max(0, R * R - xx * xx))];
    I.O.copy(sl.C).sub(V(cx, 0, cz).applyAxisAngle(UP, I.rot));
    if (blatt) I.O.y = blatt.hoehe(sl.C.x, sl.C.z);                        // gefaltetes Blatt (BLATT_AN): die Szene steht auf der Höhe ihres Felds; alles Weitere (Gruppe, Bogen, Kamerahalte, Punktweg, HTML) hängt an I.O / I.M4
    setXf(I);
    I.fp = [sl.C.x - R, sl.C.x + R, sl.C.z - R, sl.C.z + R];
  }
  // Parzelle als runder Papierboden unter dem Bogen der Szene; die Bögen der Szene werden auf das Rechteck um den Inhalt zugeschnitten (Skalierung der Platte, Haarkante aus)
  function fitSheets(I, group, sheets, sheetBox) {
    const [x0, x1, z0, z1] = I.cell;
    sheets.forEach((g, i) => {
      const s = sheetBox[i], a = Math.max(s[0], x0), b = Math.min(s[1], x1), c = Math.max(s[2], z0), d = Math.min(s[3], z1);
      if (g.children[0]) g.children[0].visible = false;
      if (b > a && d > c) { g.scale.set((b - a) / (s[1] - s[0]), 1, (d - c) / (s[3] - s[2])); g.position.x = (a + b) / 2; g.position.z = (c + d) / 2; sheetBox[i] = [a, b, c, d]; }
      else { g.scale.set(1e-4, 1, 1e-4); sheetBox[i] = [s[0], s[0], s[2], s[2]]; }
    });
    const D = I.disc, pl = new THREE.Mesh(new THREE.CylinderGeometry(D.R, D.R, .03, 96), paperMaterial(PAL.plate));
    pl.position.set(D.cx, -.0192, D.cz);
    pl.add(new THREE.LineSegments(new THREE.EdgesGeometry(pl.geometry, 40), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: .32, depthWrite: false })));
    if (WELT_SCHLICHT) {
      pl.visible = false;                                                     // Erik, 11.11.2026: Kreise am Boden raus; die Scheibe bleibt im Modell (sheets, Messungen), nur unsichtbar (samt Haarkante)
      // dafür der Papierbogen (BOGEN): Kasten um den Inhalt, Oberseite auf der Höhe der Scheibe, Haarlinie an den Kanten, weicher Schatten auf dem tiefer liegenden Boden
      const w = x1 - x0 + 2 * BOGEN.rand, d = z1 - z0 + 2 * BOGEN.rand, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      const bx = new THREE.Mesh(new THREE.BoxGeometry(w, BOGEN.h, d), paperMaterial(PAL.plate));
      bx.position.set(mx, -.0042 - BOGEN.h / 2, mz);
      bx.add(new THREE.LineSegments(new THREE.EdgesGeometry(bx.geometry), blattKantenMaterial(THREE, INK, { value: FAR }, UKA)));      // uFar wird wie bei allen Papieren der Szene auf I.farP umgehängt (Bau der Szene)
      const sh = bogenSchatten(w, d), o = V(.67, 0, -.74).multiplyScalar(BOGEN.wurf).applyAxisAngle(UP, -I.rot);
      sh.position.set(mx + o.x, -.04 - BOGEN.h + .006, mz + o.z);
      group.add(bx, sh); frameOn(bx.material, I.O, null, I.rot); patchPaper(bx.material);
    }
    group.add(pl); sheets.push(pl);
    frameOn(pl.material, I.O, null, I.rot); patchPaper(pl.material);
    return pl;
  }


  // Umgrenzungen der Teile (je Knoten) im Anfangs- und im Endzustand und der eigenen Objekte (Kabel usw.), Welt
  function partBoxes(I) {
    const out = [];
    for (const bb of [I.b0, I.bMax]) {
      I.M.update(bb, 1e9);
      const { posT, nT, nodes } = I.M.dbg, per = new Map(), v = V();
      for (let j = 0; j < nT.length; j++) {
        const nd = nodes[nT[j]]; if (nd === nodes[0]) continue;
        v.set(posT[j * 3], posT[j * 3 + 1], posT[j * 3 + 2]);
        if (I.clip && (v.x < I.clip[0] || v.x > I.clip[1] || v.z < I.clip[2] || v.z > I.clip[3])) continue;
        let bx = per.get(nd); if (!bx) { bx = new THREE.Box3(); per.set(nd, bx); } bx.expandByPoint(v.clone().applyMatrix4(I.M4));
      }
      out.push(...per.values());
    }
    const skip = new Set([I.M.geoT, I.M.geoL, I.M.geoR, I.M.geoG]);
    I.group.updateMatrixWorld(true);
    for (const ch of I.group.children) {
      // traegtLinie: Teile, auf denen die rote Linie absichtlich liegt oder beginnt (Kabel, Statuspunkt der Eröffnung), sind kein Hindernis
      if ((ch.geometry && skip.has(ch.geometry)) || I.sheets.includes(ch) || I.prints.some(pr => pr.mesh === ch) || (ch.userData && ch.userData.traegtLinie)) continue;
      const bx = new THREE.Box3().setFromObject(ch); if (!bx.isEmpty() && bx.max.y > .05 + I.O.y) out.push(bx);      // I.O.y: Höhe der Insel (gefaltetes Blatt), sonst 0
    }
    I.M.update(I.b0, 0);
    return out;
  }
  // Umgrenzungen je Zustand b (Szenenkoordinaten, die Gruppe steht noch am Ursprung) für den Fadenlauf: je Teil im jeweiligen Zustand, nur was dort steht (flach liegende
  // Faltpläne zählen nicht), dazu stehende Textdrucke (Lettern der Überschrift sind Drucke an Gelenken ohne eigene Fläche) und die festen Zusatzobjekte (Kabel usw.)
  function stateBoxes(I, nSteps) {
    const steps = [], v = V();
    for (let k = 0; k <= nSteps; k++) {
      const bb = I.b0 + (I.bMax - I.b0) * k / nSteps, list = [], seen = new Set();
      I.M.update(bb, 1e9);
      const { posT, nT, nodes } = I.M.dbg, per = new Map();
      for (let j = 0; j < nT.length; j++) {
        const nd = nodes[nT[j]]; if (nd === nodes[0]) continue;
        v.set(posT[j * 3], posT[j * 3 + 1], posT[j * 3 + 2]);
        if (I.clip && (v.x < I.clip[0] || v.x > I.clip[1] || v.z < I.clip[2] || v.z > I.clip[3])) continue;
        let bx = per.get(nd); if (!bx) { bx = new THREE.Box3(); per.set(nd, bx); } bx.expandByPoint(v);
      }
      const add = (bx, pre) => {
        if (bx.max.y < .15) return;
        const key = pre + [bx.min.x, bx.max.x, bx.min.z, bx.max.z, bx.max.y].map(q => Math.round(q * 5)).join();
        if (!seen.has(key)) { seen.add(key); list.push(bx); }
      };
      for (const bx of per.values()) add(bx, "n");
      for (const pr of I.prints) {
        if (!(pr.t && pr.t.rows)) continue;
        // nur Drucke, die in diesem Zustand sichtbar sind (Überschriften blenden aus)
        let o = pr.sched ? pr.sched(bb) : (pr.on < 0 ? 1 : sm((bb - pr.on) / pr.fade));
        if (!pr.sched && pr.off !== undefined) o *= 1 - sm((bb - pr.off) / .03);
        if (o < .3) continue;
        const m = pr.mesh.matrix, bx = new THREE.Box3();
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx.expandByPoint(v.set(sx * pr.w / 2, sy * pr.h / 2, 0).applyMatrix4(m));
        if (bx.max.y - bx.min.y < .1) continue;
        add(bx, "p");
      }
      steps.push({ b: bb, list });
    }
    const skip = new Set([I.M.geoT, I.M.geoL, I.M.geoR, I.M.geoG]), extra = [];
    I.group.updateMatrixWorld(true);
    for (const ch of I.group.children) {
      // traegtLinie: Teile, auf denen die rote Linie absichtlich liegt oder beginnt (Kabel, Statuspunkt der Eröffnung), sind kein Hindernis
      if ((ch.geometry && skip.has(ch.geometry)) || I.sheets.includes(ch) || I.prints.some(pr => pr.mesh === ch) || (ch.userData && ch.userData.traegtLinie)) continue;
      const bx = new THREE.Box3().setFromObject(ch); if (!bx.isEmpty() && bx.max.y > .05) extra.push(bx);
    }
    I.M.update(I.b0, 0);
    return { steps, extra };
  }
  // ---------- Abschnitte der Seite: Szene, Flug, Szene, … ----------
  // Längen in vh: Szenen aus der Szenenfolge (cfg.len), Flüge aus der Länge des Flusses (Punkt mit DOT_V), Schluss aus der Mündung; alles steht beim Laden fest
  function makeSegments() {
    SEGS = []; let acc = 0; const LA = layoutOf();
    INST.forEach((I, i) => {
      // Flug: Weg mit DOT_V, höchstens BAHN.FLY_VH vh, solange der Punkt dafür nicht schneller als FLY_MAXF · DOT_V läuft (Regiebuch: Anflüge rund 100 vh)
      const L = I.cfg.len[narrow ? "n" : "d"], T = i ? flyT(LA.rivers[i].len) : 0;
      if (i) { SEGS.push({ kind: "t", i, v0: acc, v1: acc + T }); acc += T; }
      SEGS.push({ kind: "b", i, v0: acc, v1: acc + L }); acc += L;
    });
    TOTAL = acc;
    for (const s of SEGS) { s.p0 = s.v0 / TOTAL; s.p1 = s.v1 / TOTAL; }
    INST.forEach(I => { I.body = SEGS.find(s => s.kind === "b" && s.i === I.idx); I.trIn = SEGS.find(s => s.kind === "t" && s.i === I.idx) || null; });
    document.querySelector(".track").style.height = (TOTAL + 100) + "vh";
  }
  const segAt = p => { for (let k = 0; k < SEGS.length; k++) if (p <= SEGS[k].p1 + 1e-12) return k; return SEGS.length - 1; };
  // Szenenanfänge und benannte Stellen (cfg.anchors: Schlüsselnummer im Ausschnitt) als p
  function anchorsOf() {
    const out = [];
    for (const I of INST) {
      out.push({ name: I.name, label: I.cfg.label, p: I.body.p0, main: true, einstieg: I });       // einstieg: Sprungziel = erster Halt mit Inhalt (haltEinstieg), nicht der leere Übernahme-Halt „eingang“
      // Haltepunkt als Sprungziel (Rezept: cfg.halt, Name des Halts = Name des Ankers, z. B. „karte“ der Eröffnung für „Übersicht“ und die Wortmarke); main: false, damit Vor/Zurück ihn nicht doppelt zählen
      if (I.cfg.halt && I.cfg.halt.d) for (const sp of I.cfg.halt.d.stops) if (sp.name === "karte") {
        out.push({ name: sp.name, label: "Karte", p: null, inst: I, halt: sp.name, main: false });
        out.push({ name: "uebersicht", label: "Übersicht", p: null, inst: I, halt: sp.name, main: false });                // #s=uebersicht: derselbe Halt (Link „Übersicht“ auf dem Monitor)
      }
      // alte Szenennamen (cfg.alias, folge.js) bleiben als Anker erhalten und führen an den Anfang der Szene, die ihren Bestand übernommen hat
      if (I.cfg.alias) for (const nm of I.cfg.alias) out.push({ name: nm, label: nm, p: I.body.p0, main: false, einstieg: I });
      if (I.cfg.anchors) for (const [nm, ki] of Object.entries(I.cfg.anchors)) out.push(ki === "ende" ? { name: nm, label: nm, p: I.body.p1 - 1e-6, main: true } : ki && ki.halt ? { name: nm, label: nm, p: null, inst: I, halt: ki.halt, main: false } : { name: nm, label: nm, p: null, inst: I, ki, main: true });      // { halt: "<name>" }: Anker auf einen Halt (z. B. #s=wbg)
    }
    return out;
  }
  // Sprungziel einer Szene mit Haltepunkten: der erste Halt nach dem Übernahme-Halt „eingang“ (t 0, Stellung der Schiene, ohne Inhalt; dort hält nur der lineare Weg von der Vorgängerszene).
  // Szenen ohne solchen Halt (Eröffnung, alte Szenen) behalten den Szenenanfang.
  const haltEinstieg = H => { if (!H) return 0; for (let j = 0; j < H.N; j++) if (!H.D.stops[j].durch) return j; return 0; };
  const anchorP = a => {
    if (a.einstieg) {                                                       // Szenenanker: erster Halt mit Inhalt, solange die Szene gebaut ist (sonst Szenenanfang; jumpAny baut und löst dann auf)
      const H = haltSetup(a.einstieg), j = haltEinstieg(H);
      return j ? (H.v0 + H.ru[j]) / TOTAL : a.p;
    }
    if (a.halt && a.inst) {                                                 // Ruhe des Haltepunkts (hängt vom Format ab, darum nicht merken)
      const H = haltSetup(a.inst), j = H ? H.D.stops.findIndex(q => q.name === a.halt) : -1;
      return j < 0 ? a.inst.body.p0 : (H.v0 + H.ru[j]) / TOTAL;
    }
    if (a.p === null && a.inst) {
      if (!ensure(a.inst.idx)) return a.inst.body.p0;                       // Modul der Szene noch nicht geladen: vorläufig der Szenenanfang (nicht merken)
      const ki = typeof a.ki === "function" ? a.ki(a.inst.def) : a.ki, an = a.inst.tl && a.inst.tl.an.find(q => q.ki === ki && q.h0 !== undefined);
      a.p = an ? (a.inst.body.v0 + (an.h0 + an.h1) / 2) / TOTAL : a.inst.body.p0;
    }
    return a.p;
  };

  // Szene bis einschließlich Nummer i bauen (Reihenfolge nötig: die Lage hängt von der vorigen Szene ab)
  function ensure(i) {
    for (let k = 0; k <= Math.min(i, INST.length - 1); k++) if (!INST[k].built) { if (!INST[k].cfg.mod) return false; build(INST[k]); }
    return true;
  }
  // Obergrenze des Fortschritts, solange eine Szene noch nicht gebaut ist (Modul noch unterwegs oder Hintergrundaufbau noch nicht so weit): die Kamera hält am Ende der letzten fertigen
  // Szene, vor dem Übergang in die fehlende; der Hintergrundaufbau baut dann dringend (bgDringend). Sprünge (jumpTo, Einstieg per Anker) bauen weiter sofort.
  function pGrenze() {
    const k = INST.findIndex(I => !I.built);
    return k < 0 ? 1 : (INST[k].trIn || INST[k].body).p0 - 1e-6;
  }
  // Zustand der Seite bei p: Abschnitt, Szene, Übergangsanteil, b je Szene
  function stateAt(p) {
    const k = segAt(clamp(p, 0, 1)), sg = SEGS[k], q = clamp((p - sg.p0) / Math.max(1e-9, sg.p1 - sg.p0), 0, 1);
    return { k, sg, q, kind: sg.kind, i: sg.i };
  }
  // Halt einer späteren Szene, dessen Stellung aus dieser Szene kommt (Rezept E: { szene, halt }; Szene kontakt Halt „kreis“ = Startbild der Eröffnung): die Szene I baut sich auf der Fahrt
  // zu diesem Halt zurück bis BZ_VOR (alles bis auf das Podest, es steht noch), im Ereignis des Halts auf den Bauzustand des Ziel-Halts (Eröffnung: Halt „start“, b 0, Podest flach, nur die
  // Wortmarke). Der Faden der Szene läuft während der Fahrt zum Namen zurück (u1), der Punkt der Rückfahrt folgt dem gedruckten Schlusspunkt (heimDelta), am Ende gibt er ihn wieder frei (sz:
  // Uhr der Szene auf dem Ziel-Halt, der gedruckte Punkt erscheint). Vorher bleibt die Szene fertig gebaut (der Punkt läuft an ihrem Tisch vorbei), beim Zurückscrollen umgekehrt.
  // null: gilt nicht (anderer Halt, andere Szene, Zustand vor dem Rückbau).
  const BZ_VON = .6;                                   // Anteil der Fahrt, ab dem der Rückbau beginnt
  const BZ_VOR = .02;                                  // b, bis zu dem die Fahrt zurückbaut: alles bis auf das Podest der Eröffnung (steht ab b .012), das Ereignis senkt es
  // (Rezeptfeld E.bVor wäre sauberer, haltepunkte-bauen.mjs reicht aber nur szene und halt durch)
  function bRueck(I, st) {
    const K = INST[st.i]; if (!K || K === I || st.kind !== "b" || !K.cfg.halt || !I.tl || !I.tl.bAt) return null;
    const H = haltSetup(K), HX = haltSetup(I); if (!H || !HX) return null;
    let j = -1; for (let q = H.N - 1; q > 0; q--) { const e = H.D.stops[q].E; if (e && e.szene === I.name) { j = q; break; } }
    if (j < 0) return null;
    const E = H.D.stops[j].E, jx = HX.D.stops.findIndex(q => q.name === E.halt); if (jx < 0) return null;
    const t = st.q * (K.body.v1 - K.body.v0), tA = H.ru[j - 1] + BZ_VON * (H.an[j] - H.ru[j - 1]);
    if (t <= tA) return null;
    const bZ = I.tl.bAt(HX.ru[jx]), bV = Math.max(bZ, Math.min(I.bMax, BZ_VOR));
    const u1 = smoother((t - tA) / Math.max(1e-6, H.an[j] - tA)), u2 = smoother((t - H.an[j]) / Math.max(1e-6, H.ru[j] - H.an[j]));
    return { b: u2 > 0 ? bV + (bZ - bV) * u2 : I.bMax + (bV - I.bMax) * u1, u1, u2, sz: u2 >= 1 - 1e-6 ? HX.ru[jx] : null };
  }
  const rueckSz = (I, st) => { const rq = st.kind === "b" ? bRueck(I, st) : null; return rq ? rq.sz : null; };
  function bOf(I, st) {
    if (!lebt(I)) return 0;
    const tl = I.tl, bEnd = tl ? tl.bEnd : I.bMax;
    if (st.kind === "b" && I.idx < st.i) { const rq = bRueck(I, st); if (rq) return rq.b; }
    if (I.idx < st.i - 1 || (st.kind === "b" && I.idx < st.i)) return I.bMax;
    if (st.kind === "t" && I.idx === st.i - 1) return bEnd + (I.bMax - bEnd) * sm(st.q);
    if (st.kind === "b" && I.idx === st.i) return tl ? tl.bAt(st.q * (I.body.v1 - I.body.v0)) : I.b0;
    // Flug in die Szene: sie beginnt sich schon aufzubauen (aus der Mausperspektive ragt sie auf)
    if (st.kind === "t" && I.idx === st.i) return tl ? I.b0 + (tl.bIn - I.b0) * smoother(st.q) : I.b0;
    return I.b0;
  }
  // Übergangsanteil der Fahrt in Szene i (0 davor, 1 danach)
  function sInto(i, st) {
    const tr = INST[i] && INST[i].trIn; if (!tr) return 1;
    const k = SEGS.indexOf(tr);
    return st.k < k ? 0 : st.k > k ? 1 : st.q;
  }

  // Kamera, Ziel und Sichtfeld zu einem Zustand (Welt), ohne Atem
  const _c = V(), _t = V(), _c2 = V(), _t2 = V();
  const wrapPi = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };
  const yawOf = v => Math.atan2(v.x, -v.z), pitchOf = v => Math.atan2(-v.y, Math.hypot(v.x, v.z));
  const dirAng = (yaw, pitch, out) => out.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  const smoother = x => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  const _c0 = V();
  // ---------- Kamera: eine stetige Spur über die ganze Seite (Kamera-Umbau 23.10.2026) ----------
  // Erik: „Die Kamera muss ein einziger Fluss sein, genauso stetig wie der Faden.“ Die Stellung (Ort und Blickpunkt) wird für jeden vh Scrollweg vorab gerechnet (je Szene ein
  // Stück: Flug in die Szene und die Szene selbst) und zwischen den Stützstellen kubisch gelesen. Sie setzt sich zusammen aus
  // - Grundstellung: folgt dem Punkt. Im Fluss knapp über dem Papier hinter ihm (Mausperspektive), Blick in die über YAW_WIN gemittelte Laufrichtung (zu YAW_K in die
  //   eigene Richtung des Fadens), so dreht sie in S-Bögen kaum und um den Scheitel gleichmäßig. In der Insel mit fester Blickrichtung der Szene etwas höher (FOLLOW),
  //   Wechsel weich über LAMBDA_T. Nie in einem Bauteil (Mindesthöhe, geglättet).
  // - Haltestellungen: Lesestellen frontal vor dem Text (readingPose), Ansichten (k.view); dort steht die Kamera still, solange gelesen wird. Aufstieg zur ersten Lesestelle
  //   über RAMP_IN, Rückkehr in die Verfolgung über RAMP_OUT, nahe Lesestellen gehen ohne Zwischenstellung ineinander über (JOIN).
  // - Nachführung: steht der Punkt außerhalb von DOT_FRAME, dreht der Blick weich mit (Totzone, keine Wirkung, solange er im Rahmen steht).
  // - Glättung: Gaußfilter (SMOOTH_S vh) über Ort und Blickpunkt; das Startbild und die Schlüsselfahrt der Eröffnung bleiben unberührt.
  // - Schiene (27.10.2026): aus den Stücken wird EINE Ausgleichskurve über die ganze Seite (buildRail, unten); die Stücke sind nur noch Rohdaten und Rückfall beim Laden.
  // Rig-Vorgaben: stationen.js (RIG)
  const RAMP_IN = RIG.rampIn, RAMP_OUT = RIG.rampOut, RAMP_MID = RIG.rampMid, JOIN = RIG.join, LAMBDA_T = RIG.lambda, SMOOTH_S = RIG.smooth, FIN_DEC = 70;
  const CHASE = RIG.chase, FOLLOW = RIG.follow, YAW_K = RIG.yawK, YAW_WIN = RIG.yawWin, DOT_FRAME = RIG.frame;
  const segAtV = v => { for (let k = 0; k < SEGS.length; k++) if (v <= SEGS[k].v1 + 1e-9) return k; return SEGS.length - 1; };
  // Punkt bei Scrollweg v (vh der ganzen Seite): Lage (Welt, in out), Art, Insel, Laufrichtung (Gier); null, solange es ihn noch nicht gibt (Eröffnung vor dem Statuspunkt)
  function dotAt(v, out) {
    const sg = SEGS[segAtV(v)], LA = layoutOf();
    if (sg.kind === "t") { const R = LA.rivers[sg.i], q = clamp((v - sg.v0) / Math.max(1e-9, sg.v1 - sg.v0), 0, 1), s = q * R.len; R.at(s, out); return { kind: "t", i: sg.i, s, vis: true, yaw: yawOf(R.tan(s, _d0)) }; }
    const I = INST[sg.i]; if (!lebt(I) || !I.tl) return null;
    const t = v - sg.v0, tl = I.tl;
    if (t < tl.tBase0) return null;
    const s = tl.sAt(t); I.route.at(s, out).applyMatrix4(I.M4);
    return { kind: "b", i: sg.i, I, s, t, vis: t >= tl.tVis, yaw: I.slot.yaw };
  }
  const _d0 = V(), _m0 = V(), _m1 = V(), _m2 = V(), _k0 = V(), _k1 = V(), _k2 = V();
  // Gier des Laufs bei v (Signal für die gemittelte Blickrichtung): Fluss = Richtung des Fadens, Insel = Blickrichtung der Szene (auch ungebaut, aus der Lage)
  function yawSignal(v) {
    v = clamp(v, 0, TOTAL);
    const sg = SEGS[segAtV(v)], LA = layoutOf();
    if (sg.kind === "t") { const R = LA.rivers[sg.i], q = clamp((v - sg.v0) / Math.max(1e-9, sg.v1 - sg.v0), 0, 1); return yawOf(R.tan(q * R.len, _d0)); }
    return LA.isl[sg.i].yaw;
  }
  // zwei Stellungen mischen: Ort linear, Blickrichtung über Gier und Neigung, Abstand zum Blickpunkt logarithmisch
  function mixP(c0, t0, c1, t1, w, cO, tO) {
    if (w <= 0) { cO.copy(c0); tO.copy(t0); return; }
    if (w >= 1) { cO.copy(c1); tO.copy(t1); return; }
    const D0 = _m0.subVectors(t0, c0), D1 = _m1.subVectors(t1, c1), y0 = yawOf(D0), p0 = pitchOf(D0), l0 = Math.log(Math.max(.3, D0.length())), l1 = Math.log(Math.max(.3, D1.length())), y1 = yawOf(D1), p1 = pitchOf(D1);
    cO.lerpVectors(c0, c1, w);
    dirAng(y0 + wrapPi(y1 - y0) * w, p0 + (p1 - p0) * w, _m2);
    tO.copy(cO).addScaledVector(_m2, Math.exp(l0 + (l1 - l0) * w));
  }
  // Mischung über den Blickpunkt: Ort und Blickpunkt linear (der Blick wandert vom einen Gegenstand zum anderen, beide bleiben dabei im Bild)
  function mixT(c0, t0, c1, t1, w, cO, tO) { if (w <= 0) { cO.copy(c0); tO.copy(t0); return; } if (w >= 1) { cO.copy(c1); tO.copy(t1); return; } cO.lerpVectors(c0, c1, w); tO.lerpVectors(t0, t1, w); }
  // Überschreitung von x über [lo, hi] mit weicher Totzone (δ): 0 im Rahmen, dann stetig steigend
  const softOver = (x, lo, hi, d = .05) => { const e = x > hi ? x - hi : x < lo ? x - lo : 0, a = Math.abs(e); return a <= 0 ? 0 : Math.sign(e) * (a < d ? a * a / (2 * d) : a - d / 2); };
  // Blick so nachführen, dass der Punkt D im Rahmen DOT_FRAME bleibt (Winkel, Totzone)
  const _kc = new THREE.PerspectiveCamera(32, 1, .1, 300);
  function keepDot(cam, tgt, D, k = 1) {
    if (k <= 0) return;
    // über die tatsächliche Bildlage (NDC): Überschreitung des Rahmens weich (Totzone), in Gier und Neigung zurückgedreht, drei Durchgänge
    _kc.fov = FOVC(); _kc.aspect = aspect; _kc.updateProjectionMatrix();
    const tanV = Math.tan(FOVC() * PI / 360), tanH = tanV * aspect, dist = tgt.distanceTo(cam);
    for (let it = 0; it < 3; it++) {
      _kc.position.copy(cam); _kc.lookAt(tgt); _kc.updateMatrixWorld();
      const q = _k1.copy(D).applyMatrix4(_kc.matrixWorldInverse);
      if (q.z > -.2) { // hinter der Kamera: in Richtung des Punktes drehen
        const Dv = _k0.subVectors(tgt, cam), yv = yawOf(Dv), pv = pitchOf(Dv), Dd = _k2.subVectors(D, cam);
        dirAng(yv + wrapPi(yawOf(Dd) - yv) * .5 * k, pv + (pitchOf(Dd) - pv) * .5 * k, _k2); tgt.copy(cam).addScaledVector(_k2, dist); continue;
      }
      const nx = q.x / (-q.z * tanH), ny = q.y / (-q.z * tanV);
      const ex = softOver(nx, -DOT_FRAME.x, DOT_FRAME.x, .08), ey = softOver(ny, DOT_FRAME.y0, DOT_FRAME.y1, .08);
      if (!ex && !ey) return;
      const Dv = _k0.subVectors(tgt, cam), yv = yawOf(Dv), pv = pitchOf(Dv);
      const dyaw = (Math.atan(nx * tanH) - Math.atan((nx - ex) * tanH)) * k, dpit = (Math.atan(ny * tanV) - Math.atan((ny - ey) * tanV)) * k;
      dirAng(yv + dyaw, pv - dpit, _k2); tgt.copy(cam).addScaledVector(_k2, dist);
    }
  }
  // Lage des Punktes D im Bild einer Kamera (cam, tgt) in NDC: x −1 … 1 über die Breite, y −1 … 1 über die Höhe (oben +), z = Tiefe vor der Kamera (negativ = hinter ihr)
  const _pn = V();
  function punktNdc(cam, tgt, D) {
    _kc.fov = FOVC(); _kc.aspect = aspect; _kc.updateProjectionMatrix(); _kc.position.copy(cam); _kc.lookAt(tgt); _kc.updateMatrixWorld();
    const q = _pn.copy(D).applyMatrix4(_kc.matrixWorldInverse), tanV = Math.tan(FOVC() * PI / 360), tanH = tanV * aspect, dz = -q.z;
    return { x: q.x / (Math.max(1e-6, dz) * tanH), y: q.y / (Math.max(1e-6, dz) * tanV), z: dz };
  }
  // ---------- Regel „Der Punkt ist immer im Bild“ (Erik, 12.11.2026: „kamerasichten wie diese sollten doch eigentlich unmöglich sein, weil die kamera sich an punkt und linie orientiert“) ----------
  // Der Punkt führt die Kamera. Die Stellungen der Haltepunkte, ihre Fahrten (Mischung zweier Stellungen) und die Schiene kennen den Punkt nur an ihren Eckpunkten; dazwischen konnte er aus dem Bild
  // laufen oder hinter die Kamera geraten (Gestaltung, Fahrt vom Halt plakat zum Ausgang: die Kamera fuhr geradeaus, der Punkt bog ab und stand rund 10 hinter ihr, Bild ohne Punkt und Linie).
  // punktHalten arbeitet auf der fertigen Stellung (nach der Dämpfung, je Bild, ohne Gedächtnis) und dreht nur den Blick, nie den Ort: stetig, kein Pendeln, nichts zu glätten.
  //  1. Grob: weicht die Blickrichtung um mehr als PUNKT.e0 vom Punkt ab, wandert die verbleibende Abweichung stetig gegen 0 (bei PUNKT.e1 blickt die Kamera auf den Punkt). Weil sie dort
  //     unabhängig von der Drehrichtung 0 ist, gibt es keinen Sprung, wenn der Punkt genau hinter der Kamera steht.
  //  2. Fein: Rahmen PUNKT (Rand 8 % der Breite, Kopfleiste 110 px, Fußzeile 120 px): außerhalb dreht der Blick weich (Totzone) so weit, dass der Punkt im Rahmen steht.
  //  w (0 … 1) nimmt die Wirkung zurück: in der Ruhe eines Haltepunkts mit Text (haltRuheW) gilt dessen Bildaufbau unverändert.
  // Abfahrt (Erik, 12.11.2026, Halt karte der Eröffnung: „harter schneller schwenk der kamera vom screen weg … trotz viel zu harter cam der punkt schon losgelaufen“): Mit dem Ende der Ruhe wirkte die Regel binnen
  // ruheRampe = 4 vh voll, der Punkt stand dort 2 Bildhöhen unter dem Bild (Halt karte, Monitor im Bild) und die Kamera riss den Blick um 17° nach unten (bis 6° je vh, Mausrad: Sekundenbruchteile).
  // Jetzt gilt an Halten mit Text, an denen der Punkt außerhalb des Bildes steht (haltSetup, H.aus), eine lange Rampe: nach der Ruhe über abfRampe vh, vor der Ankunft über ankRampe vh (beim Eintreffen sprang die Regel binnen 4 vh zurück, am Halt
  // karte 10° je vh); der Punkt wartet dort in der Fahrt die ersten abfWarte vh (AB), bis die Kamera ihn zeigt: die Kamera löst sich zuerst, der Punkt läuft dann los. Sonst bleibt es bei ruheRampe.
  const PUNKT = { rand: .08, kopf: 110, fuss: 120, e0: 22 * PI / 180, e1: 75 * PI / 180, ruheRampe: 4, ankRampe: 30, abfRampe: 56, abfWarte: 30, tot: .05 };
  // Rahmen des Punktes im Bild (NDC) wie in punktHalten
  function punktRahmen() { const vh = Math.max(1, VH()); return { lx: 1 - 2 * PUNKT.rand - .02, y1: 1 - 2 * Math.min(.3, PUNKT.kopf / vh) - .02, y0: -(1 - 2 * Math.min(.3, PUNKT.fuss / vh)) + .02 }; }
  const _p0 = V(), _p1 = V(), _p2 = V(), _p3 = V(), _p4 = V();
  function punktHalten(cam, tgt, D, w) {
    if (w <= 1e-4) return;
    const f = _p0.subVectors(tgt, cam), L = f.length(), u = _p1.subVectors(D, cam), du = u.length(); if (L < 1e-6 || du < .3) return;
    f.divideScalar(L); u.divideScalar(du);
    const e = Math.acos(clamp(f.dot(u), -1, 1)), g = _p2.copy(f);
    // 1. Grob
    if (e > PUNKT.e0) {
      if (e >= PUNKT.e1) g.copy(u);
      else { const o = PUNKT.e0 * (1 - smoother((e - PUNKT.e0) / (PUNKT.e1 - PUNKT.e0))), t = (e - o) / e, sn = Math.sin(e); g.set(0, 0, 0).addScaledVector(f, Math.sin((1 - t) * e) / sn).addScaledVector(u, Math.sin(t * e) / sn); }
    }
    // 2. Fein: über die Bildlage (NDC), drei Durchgänge wie keepDot
    const vh = Math.max(1, VH()), lx = 1 - 2 * PUNKT.rand - .02, y1 = 1 - 2 * Math.min(.3, PUNKT.kopf / vh) - .02, y0 = -(1 - 2 * Math.min(.3, PUNKT.fuss / vh)) + .02, tanV = Math.tan(FOVC() * PI / 360), tanH = tanV * aspect;
    _kc.fov = FOVC(); _kc.aspect = aspect; _kc.updateProjectionMatrix();
    for (let it = 0; it < 3; it++) {
      _kc.position.copy(cam); _kc.lookAt(_p3.copy(cam).addScaledVector(g, L)); _kc.updateMatrixWorld();
      const q = _p4.copy(D).applyMatrix4(_kc.matrixWorldInverse); if (q.z > -.1) break;
      const nx = q.x / (-q.z * tanH), ny = q.y / (-q.z * tanV), ex = softOver(nx, -lx, lx, PUNKT.tot), ey = softOver(ny, y0, y1, PUNKT.tot);
      if (!ex && !ey) break;
      const yv = yawOf(g), pv = pitchOf(g), dyaw = Math.atan(nx * tanH) - Math.atan((nx - ex) * tanH), dpit = Math.atan(ny * tanV) - Math.atan((ny - ey) * tanV);
      dirAng(yv + dyaw, pv - dpit, g);
    }
    if (w < 1) { const a = Math.acos(clamp(f.dot(g), -1, 1)); if (a > 1e-5) { const sn = Math.sin(a); _p3.set(0, 0, 0).addScaledVector(f, Math.sin((1 - w) * a) / sn).addScaledVector(g, Math.sin(w * a) / sn); g.copy(_p3); } }
    tgt.copy(cam).addScaledVector(g, L);
  }

  // ---------- Filmkamera-Prinzip für die Regel „Der Punkt ist immer im Bild“ (Erik, 13.11.2026: „die schnellen, hakeligen Kameraschwenks“) ----------
  // punktHalten richtete den Blick in jedem Bild direkt auf den Punkt: bei engen Kurven und Zickzack der Linie zuckte die Kamera jede Ecke mit. Jetzt geht der Kamera eine weiche Führung nach Art einer
  // Filmkamera (Cinemachine) voraus, als reine Funktion des Scrollwegs (Tabelle je vh, kein Zeitzustand, umkehrbar, kein Nachschwingen):
  //  1. Blickziel ist nicht der Punkt, sondern ein geglätteter Punkt S: Mittel der Linienpositionen im Fenster um den Linienstand, gewichtet mit einer Gaußglocke über die Bogenlänge (sigma Welteinheiten):
  //     Zickzack mittelt sich heraus, Stillstand (Halt) ändert nichts.
  //  2. Totzone: Liegt S im Bild der Sollstellung (ohne Regel) innerhalb des inneren Rahmens (ix, iy), gibt es keine Führung; zwischen innerem Rahmen und dem Sicherheitsrahmen (Rand 8 %, Kopfzeile
  //     110 px, Fußzeile 120 px, wie bisher) setzt sie stetig ein (pkSoft: Tangens hyperbolicus, Anstieg 0 an der Grenze, nie über den Sicherheitsrahmen hinaus).
  //  3. Drehgeschwindigkeit: Die Führung (Winkel gegen die Sollstellung, einschließlich der harten Forderung des Punktes) wird über den Scrollweg auf höchstens rate Bogenmaß je vh begrenzt: Mittel aus einem vorwärts und einem rückwärts über den Scrollweg
  //     geführten Begrenzer (je Anstieg höchstens rate plus die Drehung der Sollstellung, bei sprunghafter Forderung beginnt die Drehung vor der Ecke und endet hinter ihr, ohne Überschwingen).
  // Zur Laufzeit gilt der Tabellenwert mal w (haltRuheW: Ruhe der Halte, lange Rampen an Abfahrten); danach bleibt punktHalten das Sicherheitsnetz: Er hält den Punkt im Sicherheitsrahmen (harte Forderung)
  // und greift nur noch, wo die Führung zu langsam war (Sprünge der Sollstellung selbst, Eintritt in eine Szene). Die Tabelle entsteht in Blöcken, nahe der Kamera zuerst, mit höchstens PK.budget ms
  // je Bild (frameStep); solange ein Block fehlt, gilt punktHalten allein. Hochformat (narrow): unverändert, dort gilt punktHalten allein (Auftrag: Hochformat nicht gestalten).
  const PK = { sigma: 2.5, fenster: 120, kegel: 60, rate: 1.5 * PI / 180, ix: .55, iy: .5, blk: 400, budget: 3 };
  const PKT = { key: "", n: 0, ok: null, vis: null, D: null, C: null, T: null, rq: null, des: null, off: null, offOk: null, bm: "" };
  // Verschiebung (NDC), um die der Blick den Punkt von n gegen den Sicherheitsrahmen [sl, sh] bewegen soll, wenn er außerhalb des inneren Rahmens [il, ih] liegt (0 innen, Anstieg 0 an der Grenze, nie über sh)
  const pkSoft = (n, il, ih, sl, sh) => n > ih ? (n - ih) - (sh - ih) * Math.tanh((n - ih) / Math.max(1e-6, sh - ih)) : n < il ? -((il - n) - (il - sl) * Math.tanh((il - n) / Math.max(1e-6, il - sl))) : 0;
  const _pk0 = V(), _pk1 = V(), _pk2 = V(), _pk3 = V(), _pk4 = V();
  function pkReset() {
    const n = Math.ceil(TOTAL) + 2, key = [n, narrow ? 1 : 0, aspect.toFixed(3), VH(), KB.ready ? 1 : 0].join(":");
    if (PKT.key === key && PKT.ok) return;
    Object.assign(PKT, { key, n, ok: new Uint8Array(n), vis: new Uint8Array(n), D: new Float32Array(3 * n), C: new Float32Array(3 * n), T: new Float32Array(3 * n), rq: new Float32Array(2 * n), des: new Float32Array(2 * n), off: new Float32Array(2 * n), offOk: new Uint8Array(Math.ceil(n / PK.blk) + 1), bm: "" });
  }
  // gebaute Szenen geändert: die Proben im Bereich der Szene und ihrer Nachbarn (Punkt, Schiene) neu rechnen
  function pkGebaut() {
    const bm = INST.map(I => I.built ? 1 : 0).join(""); if (bm === PKT.bm) return;
    const alt = PKT.bm, tri = (b, s) => (b[s - 1] || "0") + (b[s] || "0") + (b[s + 1] || "0"); PKT.bm = bm;
    for (let s = 0; s < INST.length; s++) {
      if (alt && tri(bm, s) === tri(alt, s)) continue;
      let a = 1e9, b = -1; for (const sg of SEGS) if (sg.i >= s - 1 && sg.i <= s + 1) { a = Math.min(a, sg.v0); b = Math.max(b, sg.v1); }
      for (let i = Math.max(0, Math.floor(a) - 2); i <= Math.min(PKT.n - 1, Math.ceil(b) + 2); i++) PKT.ok[i] = 0;
      for (let k = Math.max(0, Math.floor((a - PK.fenster - PK.kegel) / PK.blk)); k <= Math.min(PKT.offOk.length - 1, Math.floor((b + PK.fenster + PK.kegel) / PK.blk)); k++) PKT.offOk[k] = 0;
    }
  }
  // Probe i (Scrollweg v = i): Punkt, Sollstellung ohne Regel, die harte Forderung des Punktes (Winkel gegen die Sollstellung, bisheriger punktHalten ohne Rampe)
  function pkProbe(i) {
    const D = _pk0, c = _pk1, t = _pk2, d = dotAt(i, D); PKT.vis[i] = d && d.vis ? 1 : 0;
    if (!sollKameraRoh(i, c, t)) return false;
    PKT.D[3 * i] = D.x; PKT.D[3 * i + 1] = D.y; PKT.D[3 * i + 2] = D.z; PKT.C[3 * i] = c.x; PKT.C[3 * i + 1] = c.y; PKT.C[3 * i + 2] = c.z; PKT.T[3 * i] = t.x; PKT.T[3 * i + 1] = t.y; PKT.T[3 * i + 2] = t.z;
    PKT.rq[2 * i] = 0; PKT.rq[2 * i + 1] = 0;
    if (PKT.vis[i]) {
      const f0 = _pk3.subVectors(t, c), y0 = yawOf(f0), p0 = pitchOf(f0), tg = _pk4.copy(t); punktHalten(c, tg, D, 1);
      const f1 = _pk3.subVectors(tg, c); PKT.rq[2 * i] = wrapPi(yawOf(f1) - y0); PKT.rq[2 * i + 1] = pitchOf(f1) - p0;
    }
    PKT.ok[i] = 1; return true;
  }
  // Block k der Tabelle (Scrollweg k·blk … (k+1)·blk): S, Totzone, Kegelfilter; false, solange Proben fehlen (Zeit ms ist um)
  function pkBlock(k, ms) {
    const lo = k * PK.blk, hi = Math.min(PKT.n - 1, lo + PK.blk - 1), mar = PK.fenster + PK.kegel, a = Math.max(0, lo - mar), b = Math.min(PKT.n - 1, hi + mar);
    for (let i = a; i <= b; i++) { if (PKT.ok[i]) continue; if (performance.now() > ms || !pkProbe(i)) return false; }
    const m = b - a + 1, Lc = new Float64Array(m);                                       // Bogenlänge der Linie über die sichtbaren Proben
    for (let j = 1; j < m; j++) { const i = a + j; Lc[j] = Lc[j - 1] + (PKT.vis[i] && PKT.vis[i - 1] ? Math.hypot(PKT.D[3 * i] - PKT.D[3 * i - 3], PKT.D[3 * i + 1] - PKT.D[3 * i - 2], PKT.D[3 * i + 2] - PKT.D[3 * i - 1]) : 0); }
    const R = punktRahmen(), tanV = Math.tan(FOVC() * PI / 360), tanH = tanV * aspect, jl = Math.max(R.y0 + .05, -PK.iy), jh = Math.min(R.y1 - .05, PK.iy);
    const wy = new Float64Array(m), wp = new Float64Array(m);                               // Führung (Gier, Neigung) je Probe vor dem Begrenzer
    _kc.fov = FOVC(); _kc.aspect = aspect; _kc.updateProjectionMatrix();
    for (let j = 0; j < m; j++) {
      const i = a + j; if (!PKT.vis[i]) continue;
      let sx = 0, sy = 0, sz = 0, sw = 0;                                                  // geglätteter Punkt S
      for (let q = Math.max(0, j - PK.fenster); q <= Math.min(m - 1, j + PK.fenster); q++) {
        if (!PKT.vis[a + q]) continue;
        const e = Lc[q] - Lc[j], g = Math.exp(-(e * e) / (2 * PK.sigma * PK.sigma)) * ((q ? Lc[q] - Lc[q - 1] : 0) + 1e-4), o = 3 * (a + q);
        sx += g * PKT.D[o]; sy += g * PKT.D[o + 1]; sz += g * PKT.D[o + 2]; sw += g;
      }
      const S = sw > 1e-12 ? _pk0.set(sx / sw, sy / sw, sz / sw) : _pk0.set(PKT.D[3 * i], PKT.D[3 * i + 1], PKT.D[3 * i + 2]);
      // Sollstellung mit der harten Forderung des Punktes (ry, rp) angewandt; darin liegt S im Bild? Daraus die weiche Zugabe (Totzone, pkSoft), sofern der Punkt selbst im Sicherheitsrahmen bleibt
      const c = _pk1.set(PKT.C[3 * i], PKT.C[3 * i + 1], PKT.C[3 * i + 2]), f = _pk2.set(PKT.T[3 * i] - c.x, PKT.T[3 * i + 1] - c.y, PKT.T[3 * i + 2] - c.z), L = f.length(), y0 = yawOf(f), p0 = pitchOf(f), ry = PKT.rq[2 * i], rp = PKT.rq[2 * i + 1];
      const at = (dy, dp, X) => { _kc.position.copy(c); _kc.lookAt(_pk3.copy(c).addScaledVector(dirAng(y0 + dy, p0 + dp, _pk4), L)); _kc.updateMatrixWorld(); return _pk4.copy(X).applyMatrix4(_kc.matrixWorldInverse); };
      let ey = 0, ep = 0;
      const q = at(ry, rp, S);
      if (q.z < -.3) {
        const nx = q.x / (-q.z * tanH), ny = q.y / (-q.z * tanV), sx2 = pkSoft(nx, -PK.ix, PK.ix, -R.lx, R.lx), sy2 = pkSoft(ny, jl, jh, R.y0, R.y1);
        ey = Math.atan(nx * tanH) - Math.atan((nx - sx2) * tanH); ep = -(Math.atan(ny * tanV) - Math.atan((ny - sy2) * tanV));
        const Dv = _pk0.set(PKT.D[3 * i], PKT.D[3 * i + 1], PKT.D[3 * i + 2]), qd = at(ry + ey, rp + ep, Dv), dx = qd.x / (-qd.z * tanH), dyy = qd.y / (-qd.z * tanV);
        if (qd.z > -.3 || Math.abs(dx) > R.lx || dyy < R.y0 || dyy > R.y1) { ey = 0; ep = 0; }        // der Punkt selbst bliebe nicht im Rahmen: keine Zugabe
      }
      wy[j] = ry + ey; wp[j] = rp + ep; PKT.des[2 * i] = wy[j]; PKT.des[2 * i + 1] = wp[j];
    }
    // Begrenzer: Mittel aus Vorwärts- und Rückwärtslauf. Anstieg je Probe höchstens rate plus die Drehung der Sollstellung selbst in dieser Probe: Wo die Kamera ohnehin schwenkt (Fahrt zwischen Haltekompositionen),
    // darf die Führung diese Drehung ausgleichen, sonst bliebe die Kamera hinter dem Punkt zurück; wo sie ruht, gilt rate.
    const rr = new Float64Array(m), dirB = i => { const x = PKT.T[3 * i] - PKT.C[3 * i], y = PKT.T[3 * i + 1] - PKT.C[3 * i + 1], z = PKT.T[3 * i + 2] - PKT.C[3 * i + 2], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    for (let j = 0; j < m; j++) { rr[j] = PK.rate; if (j) { const u = dirB(a + j - 1), v = dirB(a + j); rr[j] += Math.acos(clamp(u[0] * v[0] + u[1] * v[1] + u[2] * v[2], -1, 1)); } }
    const lim = (x, out) => {
      const f = new Float64Array(m), g = new Float64Array(m); f[0] = x[0]; g[m - 1] = x[m - 1];
      for (let j = 1; j < m; j++) f[j] = clamp(x[j], f[j - 1] - rr[j], f[j - 1] + rr[j]);
      for (let j = m - 2; j >= 0; j--) g[j] = clamp(x[j], g[j + 1] - rr[j + 1], g[j + 1] + rr[j + 1]);
      for (let j = 0; j < m; j++) out[j] = .5 * (f[j] + g[j]);
    };
    const oy = new Float64Array(m), op = new Float64Array(m); lim(wy, oy); lim(wp, op);
    for (let i = lo; i <= hi; i++) { PKT.off[2 * i] = oy[i - a]; PKT.off[2 * i + 1] = op[i - a]; }
    PKT.offOk[k] = 1; return true;
  }
  // Tabellenwert bei Scrollweg v (Gier, Neigung in Bogenmaß); false, solange der Block fehlt
  function pkOffset(v, out) {
    if (!PKT.ok) return false;
    v = clamp(v, 0, PKT.n - 2); const i = Math.floor(v), k = Math.floor(i / PK.blk), f = v - i;
    if (!PKT.offOk[k] || (f > 0 && !PKT.offOk[Math.floor((i + 1) / PK.blk)])) return false;
    out.y = PKT.off[2 * i] + (PKT.off[2 * i + 2] - PKT.off[2 * i]) * f; out.p = PKT.off[2 * i + 1] + (PKT.off[2 * i + 3] - PKT.off[2 * i + 1]) * f; return true;
  }
  // je Bild: Tabelle weiterrechnen (nahe der Kamera zuerst), höchstens PK.budget ms; alles = Prüfhilfe (ohne Zeitgrenze); true, wenn die Tabelle fertig ist
  function pkFill(vNow, alles) {
    pkReset(); pkGebaut();
    const ende = alles ? 1e18 : performance.now() + PK.budget, nb = PKT.offOk.length - 1, k0 = clamp(Math.floor(vNow / PK.blk), 0, nb - 1);
    let fertig = true;
    for (let d = 0; d <= nb; d++) for (const k of d ? [k0 + d, k0 - d] : [k0]) {
      if (k < 0 || k >= nb || PKT.offOk[k]) continue;
      if (!pkBlock(k, ende)) fertig = false;
      if (performance.now() > ende) return false;
    }
    return fertig;
  }

  // ---------- Kamerabahn aus Stützstellen ----------
  // Je Szene eine Datei kamera/<szene>.js: Ort und Blickziel der Kamera RELATIV ZUM PUNKT, in Blickrichtung der Szene, über der Szenenzeit u. Eine glatte Kurve (pchip je Wert)
  // läuft durch diese Stützstellen; weil die Werte auf den Punkt bezogen sind, hält die Kamera nie an: auch beim Lesen schwimmt sie mit dem langsamen Punkt mit.
  // Zwischen den Szenen (und wo keine Stützstellen stehen) folgt die Kamera dem Punkt in Mausperspektive (RIG.chase) und blendet über KAM_FADE vh zur Kurve über.
  const KAM_FADE = 30, KAM_REF = { d: 1.6, n: .462 };
  function kameraKurve(I) {
    const key = narrow ? "n" : "d", dat = I.cfg.kamera && I.cfg.kamera[key]; if (!dat || dat.length < 2 || !I.body) return null;
    const sig = key + ":" + I.body.v0 + ":" + I.body.v1;
    if (I.kam && I.kam.sig === sig) return I.kam;
    const v0 = I.body.v0, len = I.body.v1 - v0, xs = [];
    dat.forEach((k, j) => { let x = v0 + k.u * len; if (j && x <= xs[j - 1] + .01) x = xs[j - 1] + .01; xs.push(x); });
    const fs = [0, 1, 2, 3, 4, 5].map(c => pchip(xs, dat.map(k => c < 3 ? k.c[c] : k.t[c - 3])));
    // o = 1 an zwei aufeinanderfolgenden Stützstellen: Text hat Vorrang, der Punkt darf dort aus dem Bild laufen (nur wo beides zugleich nicht passt); sonst bleibt der Punkt immer im Bild
    const pl = []; dat.forEach((k, j) => { if (k.o && dat[j + 1] && dat[j + 1].o) pl.push([xs[j], xs[j + 1]]); });
    return I.kam = { sig, xs, fs, x0: xs[0], x1: xs[xs.length - 1], pl };
  }
  // Länge der Blende zur Verfolgung am Anfang bzw. Ende der Kurve (0, wenn die Nachbarkurve ohne Lücke anschließt oder die Seite dort beginnt bzw. endet)
  function kameraBlende(I, K) {
    const pk = INST[I.idx - 1] && kameraKurve(INST[I.idx - 1]), nk = INST[I.idx + 1] && kameraKurve(INST[I.idx + 1]);
    return { f0: I.idx === 0 || (pk && pk.x1 >= K.x0 - 2.5) ? 0 : KAM_FADE, f1: I.idx === INST.length - 1 || (nk && nk.x0 <= K.x1 + 2.5) ? 0 : KAM_FADE };
  }
  // Fensterbreite: schmalere Bilder als die Bezugsform ziehen die Kamera entlang der Blickachse zurück, damit Text und Gerät nicht seitlich anschneiden
  const kameraZug = () => { const r = KAM_REF[narrow ? "n" : "d"]; return aspect < r ? Math.min(1.8, Math.pow(r / aspect, .85)) : 1; };
  function kameraPose(I, K, v, D, cO, tO) {
    const yw = slotOf(I.idx).yaw, fw = hdir(yw), rt = hright(yw), f = K.fs;
    const c0 = f[0](v), c1 = f[1](v), c2 = f[2](v), t0 = f[3](v), t1 = f[4](v), t2 = f[5](v);
    tO.set(D.x + rt.x * t0 + fw.x * t2, D.y + t1, D.z + rt.z * t0 + fw.z * t2);
    cO.set(D.x + rt.x * c0 - fw.x * c2, D.y + c1, D.z + rt.z * c0 - fw.z * c2);
    const z = kameraZug(); if (z !== 1) cO.sub(tO).multiplyScalar(z).add(tO);
  }
  // Verfolgung im Fluss: hinter dem Punkt, Blick in die gemittelte Laufrichtung (Vorgaben RIG.chase)
  function chasePose(D, yawC, cO, tO) {
    // g: Höhe des Felds unter dem Punkt (gefaltetes Blatt, BLATT_AN; die Treppe zählt als Rampe, damit die Kamera nicht jede Stufe mitmacht), sonst 0
    const K = CHASE[narrow ? "n" : "d"], f = hdir(yawC), g = blatt ? blatt.hoehe(D.x, D.z, true) : 0, y = Math.max(0, D.y - THREAD_Y - g) + g;
    cO.copy(D).addScaledVector(f, -K.back); cO.y = K.h + y;
    tO.copy(D).addScaledVector(f, K.ahead); tO.y = K.ty + y;
    if (blatt) {
      // Die Kamera bleibt über dem Papier unter ihr (läuft der Punkt eine Klappe hinab, steht sie noch über dem oberen Feld) und sieht den Punkt über jede Kante hinweg: der Sehstrahl zum Punkt
      // liegt überall mindestens .1 über dem Blatt. Der Blickpunkt bleibt, wie er ist.
      let m = blatt.hoehe(cO.x, cO.z, true) + K.h;
      for (let t = .15; t < .9; t += .15) m = Math.max(m, (blatt.hoehe(cO.x + (D.x - cO.x) * t, cO.z + (D.z - cO.z) * t) - .04 - BOGEN.h + .1 - t * D.y) / (1 - t));
      if (m > cO.y) cO.y = m;
    }
  }
  // Spur eines Stücks (Flug in Szene i und Szene i): Ort und Blickpunkt je vh
  const CHUNKS = [];
  function computeChunk(i) {
    const I = INST[i]; if (!lebt(I) || !I.tl) return;
    const va = I.trIn ? I.trIn.v0 : 0, vb = I.body.v1, PADS = 120;
    const a0 = Math.floor(va) - PADS, n = Math.ceil(vb) - a0 + PADS + 1;
    // Kurven aller Szenen, die in diesen Bereich reichen (die Pads greifen in die Nachbarn)
    const curves = []; for (const X of INST) { const K = kameraKurve(X); if (K && K.x1 >= a0 - 5 && K.x0 <= a0 + n + 5) curves.push({ X, K, ...kameraBlende(X, K) }); }
    const hasCurve = v => { let hit = null; for (const c of curves) if (v >= c.K.x0 - (c.f0 ? 0 : 2.5) && v <= c.K.x1 + (c.f1 ? 0 : 2.5)) hit = c; return hit; };
    // gemittelte Laufrichtung (Gier, entfaltet) über ±YAW_WIN
    const W2 = YAW_WIN, ny = n + 2 * W2, sig = new Float64Array(ny);
    for (let k = 0; k < ny; k++) { const y = yawSignal(a0 - W2 + k); sig[k] = k ? sig[k - 1] + wrapPi(y - sig[k - 1]) : y; }
    const pre = new Float64Array(ny + 1); for (let k = 0; k < ny; k++) pre[k + 1] = pre[k] + sig[k];
    const avg = k => { const lo = Math.max(0, k), hi = Math.min(ny, k + 2 * W2 + 1); return (pre[hi] - pre[lo]) / (hi - lo); };
    const cam = new Float64Array(3 * n), tgt = new Float64Array(3 * n), hasB = new Uint8Array(n), hkA = new Float64Array(n), dotP = new Float64Array(3 * n), dotV = new Uint8Array(n);
    const bc = V(), bt = V(), D = V(), kc = V(), kt = V();
    const boxes = []; for (const X of [INST[i - 1], I, INST[i + 1]]) if (X && lebt(X) && X.boxes) boxes.push(...X.boxes);
    const need = new Float64Array(n), gB = new Float64Array(n), D0 = I.route.at(I.tl.sRef || 0).clone().applyMatrix4(I.M4);      // gB: Höhe des Blatts unter der Kamera (BLATT_AN), sonst 0
    for (let k = 0; k < n; k++) {
      const v = clamp(a0 + k, 0, TOTAL), d = dotAt(v, D), c = hasCurve(v);
      if (d) { hasB[k] = 1; dotP[3 * k] = D.x; dotP[3 * k + 1] = D.y; dotP[3 * k + 2] = D.z; dotV[k] = d.vis ? 1 : 0; if (c && c.X === I && I.cfg.keyed && d.kind === "b" && d.i === I.idx && d.t < I.tl.tDot0) D.copy(D0); }
      else if (c && c.X.cfg.keyed) D.copy(D0);                          // Eröffnung vor dem Statuspunkt: die Stützstellen sind auf den Startpunkt des Fadens bezogen
      else { if (k) { for (let q = 0; q < 3; q++) { cam[3 * k + q] = cam[3 * k - 3 + q]; tgt[3 * k + q] = tgt[3 * k - 3 + q]; } need[k] = need[k - 1]; gB[k] = gB[k - 1]; } continue; }
      const ya = avg(k), sk = sig[k + W2], yawC = ya + YAW_K * wrapPi(sk - ya);
      if (d) chasePose(D, yawC, bc, bt); else { bc.copy(D0); bt.copy(D0); }
      if (c) {
        kameraPose(c.X, c.K, clamp(v, c.K.x0, c.K.x1), D, kc, kt);
        let w = (c.f0 ? smoother((v - c.K.x0) / c.f0) : 1) * (c.f1 ? 1 - smoother((v - (c.K.x1 - c.f1)) / c.f1) : 1);
        if (!d) w = 1;
        mixT(bc, bt, kc, kt, w, bc, bt);
        let hk = 0; for (const [p0, p1] of c.K.pl) { const dd = v < p0 ? p0 - v : v > p1 ? v - p1 : 0; hk = Math.max(hk, 1 - smoother(dd / 90)); } hkA[k] = hk;
      }
      // Mindesthöhe über Bauteilen unter der Kamera
      // gefaltetes Blatt: die Mindesthöhe zählt ab dem Feld unter der Kamera (need ohne diese Höhe, sie kommt nach dem Glätten wieder dazu)
      if (blatt) gB[k] = blatt.hoehe(bc.x, bc.z, true);
      let m = .35 + gB[k]; for (const bx of boxes) if (bc.x > bx.min.x - .45 && bc.x < bx.max.x + .45 && bc.z > bx.min.z - .45 && bc.z < bx.max.z + .45) m = Math.max(m, Math.min(bc.y + 3, bx.max.y + .9));
      need[k] = m - gB[k];
      cam[3 * k] = bc.x; cam[3 * k + 1] = bc.y; cam[3 * k + 2] = bc.z; tgt[3 * k] = bt.x; tgt[3 * k + 1] = bt.y; tgt[3 * k + 2] = bt.z;
    }
    // Mindesthöhe: über ±30 vh aufgeweitet und zweimal geglättet (die Kamera steigt vor einem Bauteil und sinkt erst danach)
    const nd = new Float64Array(n); for (let k = 0; k < n; k++) { let m = 0; for (let j = Math.max(0, k - 30); j <= Math.min(n - 1, k + 30); j++) m = Math.max(m, need[j]); nd[k] = m; }
    const box = (src, r) => { const out = new Float64Array(n); for (let k = 0; k < n; k++) { let a = 0, cc = 0; for (let j = Math.max(0, k - r); j <= Math.min(n - 1, k + r); j++) { a += src[j]; cc++; } out[k] = a / cc; } return out; };
    const ndS = box(box(nd, 20), 20);
    if (blatt) for (let k = 0; k < n; k++) ndS[k] += gB[k];
    const keyedEnd = I.cfg.keyed ? I.body.v0 + I.tl.an[I.tl.an.length - 1].h1 : -1e9;
    for (let k = 0; k < n; k++) {
      const v = a0 + k;
      bc.set(cam[3 * k], cam[3 * k + 1], cam[3 * k + 2]); bt.set(tgt[3 * k], tgt[3 * k + 1], tgt[3 * k + 2]);
      const lift = Math.max(0, ndS[k] - bc.y); if (lift > 0) { bc.y += lift; bt.y += lift * .5; }
      // Eröffnung: die Nachführung setzt nach dem Erscheinen des Punktes am Statuspunkt weich ein
      const kv = I.cfg.keyed && v < I.body.v1 ? smoother((v - I.body.v0 - I.tl.tVis + 40) / 80) : 1;
      if (hasB[k] && dotV[k]) keepDot(bc, bt, D.set(dotP[3 * k], dotP[3 * k + 1], dotP[3 * k + 2]), (1 - hkA[k]) * kv);
      cam[3 * k] = bc.x; cam[3 * k + 1] = bc.y; cam[3 * k + 2] = bc.z; tgt[3 * k] = bt.x; tgt[3 * k + 1] = bt.y; tgt[3 * k + 2] = bt.z;
    }
    // Rohspur für die Schiene der ganzen Seite (buildRail): Ort, Blickpunkt, Mindesthöhe, Nachführung des Punktes (Gewicht und Lage)
    const kd = new Float64Array(n); for (let k = 0; k < n; k++) { const v = a0 + k; kd[k] = hasB[k] && dotV[k] ? (1 - hkA[k]) * (I.cfg.keyed && v < I.body.v1 ? smoother((v - I.body.v0 - I.tl.tVis + 40) / 80) : 1) : 0; }
    const raw = { cam: cam.slice(), tgt: tgt.slice(), need: ndS, kd, dot: dotP };
    // Glättung (Gauß, SMOOTH_S vh); ausgenommen die Schlüsselfahrt der Eröffnung (Startbild bleibt genau)
    const S = SMOOTH_S, R3 = Math.ceil(3 * S), ker = []; for (let j = -R3; j <= R3; j++) ker.push(Math.exp(-j * j / (2 * S * S)));
    const smooth = arr => { const out = new Float64Array(arr.length); for (let k = 0; k < n; k++) for (let c = 0; c < 3; c++) { let s = 0, ws = 0; for (let j = -R3; j <= R3; j++) { const q = k + j; if (q < 0 || q >= n) continue; s += arr[3 * q + c] * ker[j + R3]; ws += ker[j + R3]; } out[3 * k + c] = s / ws; } return out; };
    const cS = smooth(cam), tS = smooth(tgt);
    for (let k = 0; k < n; k++) {
      const v = a0 + k, m = smoother((v - keyedEnd) / (3 * S));
      for (let c = 0; c < 3; c++) { cam[3 * k + c] += (cS[3 * k + c] - cam[3 * k + c]) * m; tgt[3 * k + c] += (tS[3 * k + c] - tgt[3 * k + c]) * m; }
    }
    CHUNKS[i] = { va, vb, a0, n, cam, tgt, raw };
    RAIL.dirty = true;
  }
  // ---------- Schiene: eine Kamerabahn über die ganze Seite (27.10.2026, Erik: „von vorn bis Ende EINE durchgehende Linie, wie auf einer Linienschiene“) ----------
  // Die Stücke (computeChunk) liefern je vh die Rohstellung (Ort, Blickpunkt: Verfolgung des Punktes, Stützstellen aus den Beats, Mindesthöhe, Nachführung). Daraus wird
  // EINE Ausgleichskurve über die ganze Seite gerechnet (wie der Lauf des Punktes, fair(): Σ|Δ³|² + a2·Σ|Δ²|² + Σ w·|x − Roh|²): keine Stückgrenzen, keine Knicke an
  // Szenengrenzen, Ort und Blickpunkt ändern Tempo und Richtung stetig. Gewichte: Lesestellen der Beats (Stützstellen l = 1) und die Schlüsselfahrt der Eröffnung eng
  // (Motiv ganz im Bild), Szene mittel, Flug weich. Danach: Mindesthöhe über Bauteilen (Kurve wird angehoben, nicht abgeschnitten) und Nachführung des Punktes (Drehung).
  // Gilt für das zusammenhängende Anfangsstück gebauter Szenen; dahinter (noch ungebaut) die Stücke wie bisher.
  const RAIL = { dirty: true, n: 0, v1: -1, cam: null, tgt: null };
  const RAIL_W = (() => { const w = { hold: 2e-5, kanteT: .3, kanteC: .6, mu: 0, pin: 50, body: 1e-9, fly: 2e-8, a2: 1e-5, keepS: 12 }; for (const k of Object.keys(w)) { const q = parseFloat(fq.get("rail_" + k)); if (isFinite(q)) w[k] = q; } return w; })();
  const RAIL_KEEP = fq.get("rail_keep") !== "0", RAIL_AUS = fq.get("rail") === "aus";        // Prüfhilfe: #rail=aus zeigt die alte Stückspur
  function railSolve(chs, w, a2, mu) {
    // Bandmatrix (Breite 3) A = D3ᵀD3 + a2·D2ᵀD2 + D1ᵀ·diag(mu)·D1 + diag(w), rechte Seiten w·Roh je Kanal; Cholesky wie fair(). mu: Tempodämpfung (Lesestellen)
    const n = w.length, B = 3, W = B + 1, A = new Float64Array(n * W);
    const term = (r, ws, g) => { for (let a = 0; a < ws.length; a++) for (let b = 0; b <= a; b++) A[(r + a) * W + (a - b)] += g * ws[a] * ws[b]; };
    for (let r = 0; r + 3 < n; r++) term(r, [-1, 3, -3, 1], 1);
    if (a2) for (let r = 0; r + 2 < n; r++) term(r, [1, -2, 1], a2);
    if (mu) for (let r = 0; r + 1 < n; r++) if (mu[r] > 0) term(r, [-1, 1], mu[r]);
    for (let i = 0; i < n; i++) A[i * W] += w[i] + 1e-12;
    for (let i = 0; i < n; i++) for (let k = Math.max(0, i - B); k <= i; k++) {
      let s = A[i * W + (i - k)];
      for (let l = Math.max(0, i - B); l < k; l++) s -= A[i * W + (i - l)] * A[k * W + (k - l)];
      if (i === k) A[i * W] = Math.sqrt(Math.max(s, 1e-30)); else A[i * W + (i - k)] = s / A[k * W];
    }
    return chs.map(x => {
      const y = new Float64Array(n);
      for (let i = 0; i < n; i++) { let s = w[i] * x[i]; for (let k = Math.max(0, i - B); k < i; k++) s -= A[i * W + (i - k)] * y[k]; y[i] = s / A[i * W]; }
      for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k <= Math.min(n - 1, i + B); k++) s -= A[k * W + (k - i)] * y[k]; y[i] = s / A[i * W]; }
      return y;
    });
  }
  function buildRail() {
    RAIL.dirty = false; const t0 = performance.now();
    let kc = 0; while (kc < INST.length && CHUNKS[kc]) kc++;
    if (!kc) { RAIL.n = 0; RAIL.v1 = -1; return; }
    const vEnd = kc === INST.length ? TOTAL : CHUNKS[kc - 1].vb, n = Math.floor(vEnd) + 1;
    const own = v => { for (let i = kc - 1; i >= 0; i--) { const c = CHUNKS[i]; if (v >= c.va - 1e-6 && v <= c.vb + 1e-6) return c; } return CHUNKS[0]; };
    const ch = [0, 1, 2, 3, 4, 5].map(() => new Float64Array(n)), need = new Float64Array(n), kd = new Float64Array(n), dot = new Float64Array(3 * n), w = new Float64Array(n), mu = new Float64Array(n);
    for (let v = 0; v < n; v++) {
      const C = own(v), k = clamp(v - C.a0, 0, C.n - 1), R = C.raw;
      for (let q = 0; q < 3; q++) { ch[q][v] = R.cam[3 * k + q]; ch[3 + q][v] = R.tgt[3 * k + q]; dot[3 * v + q] = R.dot[3 * k + q]; }
      need[v] = R.need[k]; kd[v] = R.kd[k];
      w[v] = SEGS[segAtV(v)].kind === "t" ? RAIL_W.fly : RAIL_W.body;
    }
    // Fokus (27.10.2026, Erik: „die kamera hat null fokus auf die orte wo grad was passiert“): bisher war nur die Mitte jedes Lesefensters gebunden (innere 40 %), an den
    // Rändern zog die Ausgleichskurve die Kamera schon vom Motiv weg. Jetzt ist jedes Fenster ganz gebunden (Paar gleicher Stützstellen oder Kette h = 1 mit gleicher
    // Weltstellung), der Blickpunkt (wT) eng bis kurz vor den Rand (kanteT), der Ort (wC) mit weicherem Rand (kanteC): die Kamera hat das Motiv in der Mitte, sobald das
    // Ereignis beginnt, und gleitet erst zwischen den Fenstern. Die Schlüsselfahrt der Eröffnung bleibt ganz gebunden (pin).
    const wC = Float64Array.from(w), wT = Float64Array.from(w), FEN = [];
    for (let i = 0; i < kc; i++) {
      const I = INST[i], K = kameraKurve(I), dat = I.cfg.kamera && I.cfg.kamera[narrow ? "n" : "d"];
      // Eröffnung: fest nur Startbild, Podest und Kernsatz (bis zum Ende des ersten Lesefensters der Stützstellen); Tisch und Tablett binden wie alle Fenster, damit die Schiene
      // den Weg dazwischen glätten kann (vorher bis zum Tablett fest, die Fahrt Tisch–Tablett liefe sonst ungeglättet)
      if (I.cfg.keyed && I.tl) {
        let e = Math.floor(I.body.v0 + I.tl.an[I.tl.an.length - 1].h1);
        if (K && dat) { const j = dat.findIndex((k, q) => q + 1 < dat.length && k.l && dat[q + 1].l); if (j >= 0) e = Math.min(e, Math.ceil(K.xs[j + 1])); }
        for (let v = Math.max(0, Math.floor(I.body.v0)); v <= Math.min(n - 1, e); v++) wC[v] = wT[v] = RAIL_W.pin;
      }
      if (!K || !dat) continue;
      const same = (a, b) => a.c.every((x, q) => x === b.c[q]) && a.t.every((x, q) => x === b.t[q]);
      // gebunden: zwei gleiche Stützstellen eines Beats (Paar) oder zwei Glieder derselben Kette (h = Nummer des Beats)
      const chain = j => dat[j].l && dat[j + 1].l && dat[j].h && dat[j].h === dat[j + 1].h;
      const bound = j => (dat[j].l && dat[j + 1].l && same(dat[j], dat[j + 1])) || chain(j);
      for (let j = 0; j + 1 < dat.length; j++) {
        if (!bound(j)) continue;
        let j1 = j; if (chain(j)) while (j1 + 2 < dat.length && chain(j1 + 1)) j1++;      // Kette: ein Fenster über alle Glieder
        FEN.push([K.xs[j], K.xs[j1 + 1]]);
        j = j1;
      }
    }
    // Blickpunkt: im ganzen Fenster gebunden, davor und danach weicher Auslauf über kanteT der halben Fensterbreite (höchstens die halbe Lücke zum Nachbarfenster): die Kamera
    // schaut schon aufs Motiv, wenn das Ereignis beginnt. Ort: im Fenster mit weichem Rand über kanteC (gleitet an den Rändern, das Motiv bleibt über den Blick in der Mitte).
    FEN.sort((a, b) => a[0] - b[0]);
    FEN.forEach(([x0, x1], k) => {
      const hw = Math.max(1, (x1 - x0) / 2), gv = k ? x0 - FEN[k - 1][1] : 1e9, gn = k + 1 < FEN.length ? FEN[k + 1][0] - x1 : 1e9;
      const rTa = Math.max(0, Math.min(Math.max(2, hw * RAIL_W.kanteT), gv / 2)), rTb = Math.max(0, Math.min(Math.max(2, hw * RAIL_W.kanteT), gn / 2)), rC = Math.max(2, hw * RAIL_W.kanteC);
      for (let v = Math.max(0, Math.floor(x0 - rTa)); v <= Math.min(n - 1, Math.ceil(x1 + rTb)); v++) {
        const gT = v < x0 ? (rTa ? smoother(1 - (x0 - v) / rTa) : 0) : v > x1 ? (rTb ? smoother(1 - (v - x1) / rTb) : 0) : 1;
        const gC = v < x0 || v > x1 ? 0 : smoother(Math.min(v - x0, x1 - v) / rC), gm = v < x0 || v > x1 ? 0 : (1 - ((v - (x0 + x1) / 2) / hw) ** 2) ** 2;
        wT[v] = Math.max(wT[v], RAIL_W.hold * gT + RAIL_W.body * (1 - gT)); wC[v] = Math.max(wC[v], RAIL_W.hold * gC + RAIL_W.body * (1 - gC)); mu[v] = Math.max(mu[v], RAIL_W.mu * gm);
      }
    });
    let S = [...railSolve(ch.slice(0, 3), wC, RAIL_W.a2, mu), ...railSolve(ch.slice(3), wT, RAIL_W.a2, mu)];
    // Mindesthöhe: wo die Kurve unter die nötige Höhe fällt, wird die Rohstellung dort angehoben und enger gebunden (Ort ganz, Blickpunkt halb), bis sie frei ist
    const wy = Float64Array.from(wC), wty = Float64Array.from(wT), cy = Float64Array.from(ch[1]), ty = Float64Array.from(ch[4]);
    for (let it = 0; it < 6; it++) {
      let bad = 0;
      for (let v = 0; v < n; v++) { const d = need[v] + .02 - S[1][v]; if (d > 0) { bad++; cy[v] += d * 1.2; ty[v] += d * .6; wy[v] = Math.max(wy[v] * 4, RAIL_W.body * 10); wty[v] = Math.max(wty[v], wy[v]); } }
      if (!bad) break;
      S[1] = railSolve([cy], wy, RAIL_W.a2, mu)[0]; S[4] = railSolve([ty], wty, RAIL_W.a2, mu)[0];
    }
    // Nachführung: steht der Punkt außerhalb seines Rahmens, dreht der Blick mit (keepDot wie in den Stücken). Die Drehung (Gier, Neigung) wird je vh bestimmt und
    // selbst geglättet (Gauß, RAIL_W.keepS vh), erst dann angewandt: so bleibt der Blick stetig, auch wo keepDot springt (Punkt hinter der Kamera)
    const cam = new Float64Array(3 * n), tgt = new Float64Array(3 * n), bc = V(), bt = V(), D = V(), dY = new Float64Array(n), dP = new Float64Array(n);
    for (let v = 0; v < n; v++) { cam[3 * v] = S[0][v]; cam[3 * v + 1] = S[1][v]; cam[3 * v + 2] = S[2][v]; tgt[3 * v] = S[3][v]; tgt[3 * v + 1] = S[4][v]; tgt[3 * v + 2] = S[5][v]; }
    const gs = RAIL_W.keepS, R3 = Math.ceil(3 * gs), ker = []; for (let j = -R3; j <= R3; j++) ker.push(Math.exp(-j * j / (2 * gs * gs)));
    const gauss = a => { const o = new Float64Array(n); for (let v = 0; v < n; v++) { let s = 0, ws = 0; for (let j = -R3; j <= R3; j++) { const q = v + j; if (q < 0 || q >= n) continue; s += a[q] * ker[j + R3]; ws += ker[j + R3]; } o[v] = s / ws; } return o; };
    for (let pass = 0; pass < (RAIL_KEEP ? 2 : 0); pass++) {
      dY.fill(0); dP.fill(0);
      for (let v = 0; v < n; v++) {
        if (!(kd[v] > 0) || wT[v] >= RAIL_W.pin) continue;
        bc.fromArray(cam, 3 * v); bt.fromArray(tgt, 3 * v);
        const d0 = _m0.subVectors(bt, bc), y0 = yawOf(d0), p0 = pitchOf(d0);
        keepDot(bc, bt, D.set(dot[3 * v], dot[3 * v + 1], dot[3 * v + 2]), kd[v]);
        const d1 = _m1.subVectors(bt, bc); dY[v] = wrapPi(yawOf(d1) - y0); dP[v] = pitchOf(d1) - p0;
      }
      const sY = gauss(dY), sP = gauss(dP);
      for (let v = 0; v < n; v++) {
        if (wT[v] >= RAIL_W.pin || !(sY[v] || sP[v])) continue;
        bc.fromArray(cam, 3 * v); bt.fromArray(tgt, 3 * v);
        const d0 = _m0.subVectors(bt, bc), L = d0.length(); dirAng(yawOf(d0) + sY[v], pitchOf(d0) + sP[v], _m2); bt.copy(bc).addScaledVector(_m2, L);
        tgt[3 * v] = bt.x; tgt[3 * v + 1] = bt.y; tgt[3 * v + 2] = bt.z;
      }
    }
    Object.assign(RAIL, { n, v1: kc === INST.length ? TOTAL + 1 : n - 1, cam, tgt, ms: performance.now() - t0 });
  }
  // ---------- Kamera-Modell „Folgen und Einstellungen“ (27.10.2026, Regiebuch Abschnitt 2 „Kamera-Modell“; Vorbild A Word From Afar, szenen/buch/motor.js:
  // kameraFolgen und Aussichtsstellen) ----------
  // Grundzustand Folgen: die Kamera hängt mit festem Versatz am Punkt (in der Szene Blickrichtung der Szene und Versatz RIG.follow bzw. cfg.view, im Flug hinter ihm, RIG.chase),
  // ihr Blickpunkt ist die Lage des Punktes FOLGE.la vh später (im Flug FOLGE.laFly): sie schaut dorthin, wo er gleich ist. Einstellungen: die Fenster der Beats (Paare und
  // Ketten der Stützstellen aus kamera/<szene>.js, wie die Schiene sie bindet) sind feste Einstellungen. Gewicht w je vh: 1 im Fenster, davor Einblenden über FOLGE.ein vh,
  // danach Ausblenden über FOLGE.aus vh; liegen zwei Fenster höchstens FOLGE.direkt vh auseinander, blendet die Kamera direkt von Einstellung zu Einstellung (keine
  // Folgephase dazwischen). Der Blick erreicht die nächste Einstellung FOLGE.vorT vh vor dem Ort. Kamera = Folgen · (1 − w) + Einstellung · w, Ort linear, Blick über Gier,
  // Neigung und Abstand. Alles allein aus der Scrollstellung (Zurückscrollen, Menüsprung und Messlatte sehen dasselbe); Zeitglättung bleibt VMAX.
  // Prüfhilfen: #kam=schiene zeigt die Schiene (buildRail), #folge_la=…&folge_ein=…&folge_aus=…&folge_direkt=…&folge_vorT=… zum Ausprobieren.
  const FOLGE = (() => { const o = { la: 15, laFly: 25, ein: 60, aus: 40, direkt: 110, vorT: 10, glatt: 4, rand: 40, min: 40, wFen: 2e-4, wFrei: 3e-7, vDrift: .02, dreh: 1.5, heran: .02, seit: .015, armC: 7, armT: 5, daempf: 1.05, blickVor: 6, zweiweg: 0, luft: .06, luftN: .1, vMin: .011 }; for (const k of Object.keys(o)) { const q = parseFloat(fq.get("folge_" + k)); if (isFinite(q)) o[k] = q; } return o; })();
  const KAM_SCHIENE = fq.get("kam") === "schiene";
  // zwei Stellungen mischen, Ort mit wC, Blickrichtung und Abstand mit wT
  const _f0 = V(), _f1 = V(), _f2 = V();
  function mix2(c0, t0, c1, t1, wC, wT, cO, tO) {
    const D0 = _f0.subVectors(t0, c0), D1 = _f1.subVectors(t1, c1), y0 = yawOf(D0), p0 = pitchOf(D0), y1 = yawOf(D1), p1 = pitchOf(D1);
    const l0 = Math.log(Math.max(.3, D0.length())), l1 = Math.log(Math.max(.3, D1.length()));
    cO.lerpVectors(c0, c1, wC);
    dirAng(y0 + wrapPi(y1 - y0) * wT, p0 + (p1 - p0) * wT, _f2);
    tO.copy(cO).addScaledVector(_f2, Math.exp(l0 + (l1 - l0) * wT));
  }
  function buildFolge() {
    RAIL.dirty = false; const tA = performance.now();
    let kc = 0; while (kc < INST.length && CHUNKS[kc]) kc++;
    if (!kc) { RAIL.n = 0; RAIL.v1 = -1; return; }
    const vEnd = kc === INST.length ? TOTAL : CHUNKS[kc - 1].vb, n = Math.floor(vEnd) + 1;
    const own = v => { for (let i = kc - 1; i >= 0; i--) { const c = CHUNKS[i]; if (v >= c.va - 1e-6 && v <= c.vb + 1e-6) return c; } return CHUNKS[0]; };
    // Punkt je vh (Welt) und Bezugspunkt der Stützstellen (Eröffnung vor dem Statuspunkt: Anfang des Laufs am Statuspunkt)
    const dot = new Float64Array(3 * (n + 40)), D = V(), need = new Float64Array(n);
    for (let v = 0; v < n + 40; v++) { const d = dotAt(clamp(v, 0, TOTAL), D); if (d) D.toArray(dot, 3 * v); else if (v) for (let q = 0; q < 3; q++) dot[3 * v + q] = dot[3 * v - 3 + q]; }
    for (let v = 0; v < n; v++) { const C = own(v), k = clamp(v - C.a0, 0, C.n - 1); need[v] = C.raw.need[k]; }
    const P = (v, out) => out.fromArray(dot, 3 * clamp(Math.round(v), 0, n + 39));
    // Folgen: im Flug hinter dem Punkt (Richtung von jetzt zur Lage in laFly vh, über ±30 vh gemittelt), in der Szene fester Versatz in Blickrichtung der Szene
    const yawF = new Float64Array(n), a = V(), b = V();
    for (let v = 0; v < n; v++) { P(v, a); P(v + FOLGE.laFly, b); const dx = b.x - a.x, dz = b.z - a.z; yawF[v] = Math.hypot(dx, dz) > 1e-4 ? Math.atan2(dx, -dz) : (v ? yawF[v - 1] : layoutOf().isl[0].yaw); if (v) yawF[v] = yawF[v - 1] + wrapPi(yawF[v] - yawF[v - 1]); }
    const yS = new Float64Array(n); { const W = 30; for (let v = 0; v < n; v++) { let s = 0, c = 0; for (let j = Math.max(0, v - W); j <= Math.min(n - 1, v + W); j++) { s += yawF[j]; c++; } yS[v] = s / c; } }
    const fc = new Float64Array(3 * n), ft = new Float64Array(3 * n), cA = V(), tA2 = V(), cB = V(), tB = V(), Dn = V(), Dl = V();
    for (let v = 0; v < n; v++) {
      const sg = SEGS[segAtV(v)], I = INST[sg.i];
      P(v, Dn); P(v + FOLGE.laFly, Dl);
      chasePose(Dn, yS[v], cA, tA2);
      // Gewicht der Szene: weich über ±rand vh um Anfang und Ende jeder Szene
      let wI = 0; for (const X of INST) { if (!X.body) continue; const r = FOLGE.rand; wI = Math.max(wI, Math.min(smoother((v - X.body.v0 + r) / (2 * r)), 1 - smoother((v - X.body.v1 + r) / (2 * r)))); }
      if (wI > 0) {
        const X = INST[sg.i], vw = { ...FOLLOW[narrow ? "n" : "d"], ...(pickN(X.cfg.view) || {}) }, yw = slotOf(X.idx).yaw, fw = hdir(yw), rt = hright(yw);
        P(v + FOLGE.la, Dl);
        cB.copy(Dn).addScaledVector(fw, -vw.back).addScaledVector(rt, vw.side || 0); cB.y = Dn.y + vw.h;
        tB.copy(Dl).addScaledVector(fw, vw.ahead).addScaledVector(rt, vw.tx || 0); tB.y = Dl.y + vw.ty;
        mix2(cA, tA2, cB, tB, wI, wI, cA, tA2);
      }
      cA.toArray(fc, 3 * v); tA2.toArray(ft, 3 * v);
    }
    // Einstellungen: Fenster der Beats (wie buildRail: Paar gleicher Stützstellen oder Kette gleicher Nummer h), Stellung je vh aus der Kurve der Szene
    const FEN = [];
    for (let i = 0; i < kc; i++) {
      const I = INST[i], K = kameraKurve(I), dat = I.cfg.kamera && I.cfg.kamera[narrow ? "n" : "d"]; if (!K || !dat) continue;
      const same = (p, q) => p.c.every((x, j) => x === q.c[j]) && p.t.every((x, j) => x === q.t[j]);
      const chain = j => dat[j].l && dat[j + 1].l && dat[j].h && dat[j].h === dat[j + 1].h;
      const bound = j => (dat[j].l && dat[j + 1].l && same(dat[j], dat[j + 1])) || chain(j);
      const fen0 = FEN.length;
      for (let j = 0; j + 1 < dat.length; j++) { if (!bound(j)) continue; let j1 = j; if (chain(j)) while (j1 + 2 < dat.length && chain(j1 + 1)) j1++; FEN.push({ I, K, x0: K.xs[j], x1: K.xs[j1 + 1] }); j = j1; }
      // Eröffnung (Schlüsselfahrt): Startbild, Podest, Aufbau-Überblick und Tablett sind eine durchgehende, gestaltete Fahrt (freie Stützstellen zwischen den Fenstern): sie gilt
      // als eine Einstellung vom Anfang der Kurve bis zum Ende des letzten Fensters; danach folgt die Kamera dem Punkt
      if (I.cfg.keyed && FEN.length > fen0) { const x1 = Math.max(...FEN.slice(fen0).map(F => F.x1)); FEN.splice(fen0, FEN.length - fen0, { I, K, x0: K.x0, x1, keyed: true }); }
    }
    FEN.sort((p, q) => p.x0 - q.x0);
    // überlappende Fenster: das spätere beginnt, wo das frühere endet
    for (let k = 1; k < FEN.length; k++) if (FEN[k].x0 < FEN[k - 1].x1) { const m = (FEN[k].x0 + FEN[k - 1].x1) / 2; FEN[k - 1].x1 = m; FEN[k].x0 = m; }
    // Übergang zwischen zwei Fenstern mindestens FOLGE.min vh (sonst springt die Kamera von Einstellung zu Einstellung): beide Fenster geben je die Hälfte ab, höchstens 40 % ihrer Länge
    for (let k = 1; k < FEN.length; k++) { const A = FEN[k - 1], B = FEN[k], gap = B.x0 - A.x1; if (gap >= FOLGE.min) continue; const need = (FOLGE.min - gap) / 2; A.x1 -= Math.min(need, .4 * (A.x1 - A.x0)); B.x0 += Math.min(need, .4 * (B.x1 - B.x0)); }
    const shot = (F, v, cO, tO) => {
      const X = F.I, sg = X.body, keyed = X.cfg.keyed, vv = clamp(v, F.x0, F.x1);
      // Bezugspunkt: Punkt bei vv; Eröffnung vor dem Statuspunkt der Anfang des Laufs am Statuspunkt (dort sind die Stützstellen bezogen)
      if (keyed && X.tl && vv - sg.v0 < X.tl.tDot0) X.route.at(X.tl.sRef || 0, Dn).applyMatrix4(X.M4); else P(vv, Dn);
      kameraPose(X, F.K, vv, Dn, cO, tO);
      // Luft für den Arm: die Einstellungen sind knapp gerahmt (Motiv bis an den Rand), der Arm bewegt sich darin; Kamera um FOLGE.luft zurück (nicht in der Schlüsselfahrt der Eröffnung)
      if (!F.keyed) { const lf = narrow ? FOLGE.luftN : FOLGE.luft; cO.sub(tO).multiplyScalar(1 + lf).add(tO); }
    };
    const cam = new Float64Array(3 * n), tgt = new Float64Array(3 * n), sc = V(), st = V(), s2c = V(), s2t = V(), oc = V(), ot = V();
    let k = 0;
    for (let v = 0; v < n; v++) {
      cA.fromArray(fc, 3 * v); tA2.fromArray(ft, 3 * v);
      while (k < FEN.length && FEN[k].x1 < v) k++;
      const cur = FEN[k], prev = k ? FEN[k - 1] : null;
      if (cur && v >= cur.x0) { shot(cur, v, oc, ot); }
      else {
        const gap = cur && prev ? cur.x0 - prev.x1 : 1e9;
        if (cur && prev && gap <= FOLGE.direkt) {
          // direkt von Einstellung zu Einstellung (Blick FOLGE.vorT vh früher am Ziel)
          const q = (v - prev.x1) / gap; shot(prev, prev.x1, sc, st); shot(cur, cur.x0, s2c, s2t);
          mix2(sc, st, s2c, s2t, smoother(q), smoother(Math.min(1, q * gap / Math.max(1, gap - FOLGE.vorT))), oc, ot);
        } else {
          // Folgen, mit Aus- und Einblenden der Nachbareinstellungen
          oc.copy(cA); ot.copy(tA2);
          if (prev && v - prev.x1 < FOLGE.aus) { const w = 1 - smoother((v - prev.x1) / FOLGE.aus); shot(prev, prev.x1, sc, st); mix2(oc, ot, sc, st, w, w, oc, ot); }
          if (cur && cur.x0 - v < FOLGE.ein) { const q = 1 - (cur.x0 - v) / FOLGE.ein; shot(cur, cur.x0, sc, st); mix2(oc, ot, sc, st, smoother(q), smoother(Math.min(1, q * FOLGE.ein / Math.max(1, FOLGE.ein - FOLGE.vorT))), oc, ot); }
        }
      }
      oc.toArray(cam, 3 * v); ot.toArray(tgt, 3 * v);
    }
    // leichte Glättung außerhalb der Fenster (Gauß, FOLGE.glatt vh), Mindesthöhe über Bauteilen (Kamera wird angehoben, der Blick halb mit)
    if (FOLGE.glatt > 0) {
      const S = FOLGE.glatt, R3 = Math.ceil(3 * S), ker = []; for (let j = -R3; j <= R3; j++) ker.push(Math.exp(-j * j / (2 * S * S)));
      const inF = new Uint8Array(n); for (const F of FEN) for (let v = Math.max(0, Math.ceil(F.x0)); v <= Math.min(n - 1, Math.floor(F.x1)); v++) inF[v] = 1;
      for (const arr of [cam, tgt]) { const src = arr.slice(); for (let v = 0; v < n; v++) { if (inF[v]) continue; for (let c = 0; c < 3; c++) { let s = 0, ws = 0; for (let j = -R3; j <= R3; j++) { const q = v + j; if (q < 0 || q >= n) continue; s += src[3 * q + c] * ker[j + R3]; ws += ker[j + R3]; } arr[3 * v + c] = s / ws; } } }
    }
    // Mindesthöhe an der Stellung dieser Kamera (Bauteile der Szene und ihrer Nachbarn unter ihr), über ±30 vh aufgeweitet und geglättet wie in computeChunk
    const nd = new Float64Array(n), gF = new Float64Array(n);        // gF: Höhe des Blatts unter der Kamera (BLATT_AN: die Mindesthöhe zählt ab dort), sonst 0
    for (let v = 0; v < n; v++) { const i = SEGS[segAtV(v)].i, x = cam[3 * v], y = cam[3 * v + 1], z = cam[3 * v + 2]; if (blatt) gF[v] = blatt.hoehe(x, z, true); let m = Math.max(.35, need[v] * 0) + gF[v]; for (const X of [INST[i - 1], INST[i], INST[i + 1]]) if (X && lebt(X) && X.boxes) for (const bx of X.boxes) if (x > bx.min.x - .45 && x < bx.max.x + .45 && z > bx.min.z - .45 && z < bx.max.z + .45) m = Math.max(m, Math.min(y + 3, bx.max.y + .9)); nd[v] = m - gF[v]; }
    const dil = new Float64Array(n); for (let v = 0; v < n; v++) { let m = 0; for (let j = Math.max(0, v - 30); j <= Math.min(n - 1, v + 30); j++) m = Math.max(m, nd[j]); dil[v] = m; }
    const boxS = (src, r) => { const out = new Float64Array(n); for (let v = 0; v < n; v++) { let a = 0, c = 0; for (let j = Math.max(0, v - r); j <= Math.min(n - 1, v + r); j++) { a += src[j]; c++; } out[v] = a / c; } return out; };
    const ndS = boxS(boxS(dil, 20), 20);
    for (let v = 0; v < n; v++) { const d = ndS[v] + gF[v] + .02 - cam[3 * v + 1]; if (d > 0) { cam[3 * v + 1] += d; tgt[3 * v + 1] += d * .5; } }
    // Ausgleichskurve wie die Schiene (railSolve): die zusammengesetzte Bahn ist Rohstellung, in den Fenstern eng gebunden (FOLGE.wFen), dazwischen locker (FOLGE.wFrei):
    // Sprünge und Knicke an den Rändern der Überblendungen werden glatt, die Einstellungen bleiben, wo sie sind
    if (FOLGE.wFrei > 0) {
      const inF2 = new Float64Array(n); for (const F of FEN) for (let v = Math.max(0, Math.ceil(F.x0)); v <= Math.min(n - 1, Math.floor(F.x1)); v++) inF2[v] = F.keyed ? 2 : 1;
      const w = Float64Array.from(inF2, f => f === 2 ? RAIL_W.pin : f ? FOLGE.wFen : FOLGE.wFrei), chs = [0, 1, 2].map(c => Float64Array.from({ length: n }, (_, v) => cam[3 * v + c])), cht = [0, 1, 2].map(c => Float64Array.from({ length: n }, (_, v) => tgt[3 * v + c]));
      const sc2 = railSolve(chs, w, RAIL_W.a2, null), st2 = railSolve(cht, w, RAIL_W.a2, null);
      for (let v = 0; v < n; v++) for (let c = 0; c < 3; c++) { cam[3 * v + c] = sc2[c][v]; tgt[3 * v + c] = st2[c][v]; }
    }
    // Kranarm (28.10.2026, Erik: „wie an einem physischen Kameraarm, mit Trägheit; nie Stillstand, an Ereignissen langsamer statt Halt“). Zwei Schritte, einmal vorab
    // entlang des Scrollwegs gerechnet (fester Schritt, nichts hängt von der Scrollgeschichte ab: vor und zurück dasselbe Bild):
    // 1 Drift: auf jeder ruhenden Strecke der Rohstellung (Einstellung, Lesestelle; mindestens 20 vh) läuft der Arm einmal gleichmäßig durch, um die gestaltete Einstellung herum:
    //   seitlich mitfahren (Arm und Blick, ±FOLGE.seit · Abstand), um den Blickpunkt schwenken (±FOLGE.dreh °) und leicht heran (von +FOLGE.heran auf −FOLGE.heran Abstand), Richtung je Strecke wechselnd.
    //   Ausschläge begrenzt (das Motiv bleibt im Bild), Tempo des Durchlaufs aus Ausschlag und Länge; die Federn glätten den Ein- und Austritt.
    // 2 Federn: Ort und Blickpunkt folgen ihrer Rohstellung über gedämpfte Federn zweiter Ordnung (Dämpfung FOLGE.daempf ≥ 1, kein Überschwingen), Zeitkonstante FOLGE.armC
    //   (Ort) und FOLGE.armT (Blick, kürzer: der Blick eilt vor); vorwärts und rückwärts gerechnet (nullphasig, kein Nachlauf), der Blick sieht FOLGE.blickVor vh voraus. Position
    //   und Geschwindigkeit sind damit stetig, harte Bremsungen und Knicke sind ausgeschlossen. #arm=aus zeigt die Rohbahn ohne Arm.
    if (fq.get("arm") !== "aus") {
      const ohneDrift = fq.get("arm") === "feder";   // Prüfhilfe: #arm=feder nur Federn, ohne Drift
      const spd = new Float64Array(n); for (let v = 0; v < n; v++) { const a = Math.max(0, v - 1), b = Math.min(n - 1, v + 1); spd[v] = Math.hypot(cam[3 * b] - cam[3 * a], cam[3 * b + 1] - cam[3 * a + 1], cam[3 * b + 2] - cam[3 * a + 2]) / Math.max(1, b - a); }
      const spS = new Float64Array(n); for (let v = 0; v < n; v++) { let s = 0, c = 0; for (let j = Math.max(0, v - 8); j <= Math.min(n - 1, v + 8); j++) { s += spd[j]; c++; } spS[v] = s / c; }
      const P0 = V(), T0 = V(), Dv = V(), Rt = V(), runs = [];
      { let a = -1; for (let v = 0; v <= n; v++) { const ru = v < n && spS[v] < FOLGE.vDrift * .5; if (ru && a < 0) a = v; if (!ru && a >= 0) { if (v - a >= 20) runs.push([a, v - 1]); a = -1; } } }
      runs.forEach(([a, b], ri) => {
        if (ohneDrift) return;
        const Lr = Math.max(1, b - a), sg = ri % 2 ? -1 : 1, dm = Math.hypot(cam[3 * a] - tgt[3 * a], cam[3 * a + 1] - tgt[3 * a + 1], cam[3 * a + 2] - tgt[3 * a + 2]);
        // Ausschlag so, dass der Durchlauf nicht langsamer als FOLGE.vMin wird (lange Strecken), höchstens das 4-Fache
        // Weg des Durchlaufs mit einfachem Ausschlag (Stellung bei s = −1 und s = +1, tatsächlich gerechnet: von oben bewegen Schwenk und Seitwärtsfahrt weniger)
        const drift = (v, s, f, cO, tO) => { cO.fromArray(cam, 3 * v); tO.fromArray(tgt, 3 * v); Dv.subVectors(cO, tO); Rt.set(Dv.z, 0, -Dv.x); if (Rt.lengthSq() < 1e-9) Rt.set(1, 0, 0); Rt.normalize().multiplyScalar(FOLGE.seit * f * Dv.length() * s * sg);
          Dv.applyAxisAngle(UP, FOLGE.dreh * f * s * sg * PI / 180).multiplyScalar(1 - FOLGE.heran * f * s); cO.copy(tO).add(Dv).add(Rt); tO.add(Rt); };
        const qa = V(), qb = V(), qt = V(); drift(a, -1, 1, qa, qt); drift(a, 1, 1, qb, qt);
        const fA = clamp(FOLGE.vMin * Lr / Math.max(1e-3, qa.distanceTo(qb)), 1, 4);
        for (let v = a; v <= b; v++) {
          if (v < 8) continue;                                                              // Startbild bleibt genau (HTML-Vorbild)
          const s = 2 * (v - a) / Lr - 1;                                                    // −1 … +1 über die Strecke
          drift(v, s, fA, P0, T0); P0.toArray(cam, 3 * v); T0.toArray(tgt, 3 * v);
        }
      });
      const spring = (raw, tau) => {
        const out = new Float64Array(3 * n), w0 = 1 / tau, z = FOLGE.daempf, h = .25, lead = FOLGE.zweiweg ? 0 : 2 * z * tau;
        const p = [raw[0], raw[1], raw[2]], vel = [0, 0, 0];
        const rawAt = (x, q) => { x = clamp(x, 0, n - 1); const i = Math.min(n - 2, Math.floor(x)), f = x - i; return raw[3 * i + q] * (1 - f) + raw[3 * (i + 1) + q] * f; };
        for (let v = 0; v < n; v++) {
          for (let q = 0; q < 3; q++) out[3 * v + q] = p[q];
          for (let s = 0; s < 4; s++) {
            const x = v + s * h, L = Math.min(lead, x);                                   // am Seitenanfang ohne Vorgriff (Startbild genau)
            for (let q = 0; q < 3; q++) { const a = w0 * w0 * (rawAt(x + L, q) - p[q]) - 2 * z * w0 * vel[q]; vel[q] += a * h; p[q] += vel[q] * h; }
          }
        }
        return out;
      };
      // vorwärts und rückwärts (nullphasig): kein Nachlauf an den Einstellungen, Anfahren und Bremsen beidseits weich; der Blick sieht FOLGE.blickVor vh voraus
      const rueck = arr => { const o = new Float64Array(arr.length); for (let v = 0; v < n; v++) for (let q = 0; q < 3; q++) o[3 * v + q] = arr[3 * (n - 1 - v) + q]; return o; };
      const zweiweg = (raw, tau) => rueck(spring(rueck(spring(raw, tau)), tau));
      const tgtV = new Float64Array(3 * n); for (let v = 0; v < n; v++) { const w = Math.min(n - 1, v + FOLGE.blickVor); for (let q = 0; q < 3; q++) tgtV[3 * v + q] = v < 8 ? tgt[3 * v + q] : tgt[3 * w + q]; }
      const vor1 = (raw, tau) => { const sv = FOLGE.armC; return spring(raw, tau); };
      const cA2 = FOLGE.zweiweg ? zweiweg(cam, FOLGE.armC) : spring(cam, FOLGE.armC), tA3 = FOLGE.zweiweg ? zweiweg(tgtV, FOLGE.armT) : spring(tgtV, FOLGE.armT);
      cam.set(cA2); tgt.set(tA3);
    }
    for (let v = 0; v < n; v++) { const d = ndS[v] + .02 - cam[3 * v + 1]; if (d > 0) { cam[3 * v + 1] += d; tgt[3 * v + 1] += d * .5; } }
    Object.assign(RAIL, { n, v1: kc === INST.length ? TOTAL + 1 : n - 1, cam, tgt, ms: performance.now() - tA, fen: FEN.length, modell: "folge" });
  }
  // Fahrtkamera zwischen den Szenen (Zusammenbau, 12.11.2026; nur Schleife): in der Fahrt von Szene zu Szene (Segment t) lag die Schiene 1 bis 8 Einheiten über dem Blatt und blickte über leeres
  // Papier, weder der Punkt noch die nächste Insel standen im Bild (Aufnahmen der Übergänge 2 bis 8). Jetzt steht die Kamera in der Fahrt FAHRT.hoch über dem Punkt und FAHRT.hinter hinter ihm
  // auf dem Fluss und blickt FAHRT.voraus vor ihn den Fluss hinunter, also auf die Tür der nächsten Insel: Punkt unten im Bild, die Linie hinter ihm, das Ziel vorn. Über die ersten und letzten
  // FAHRT.rampe der Fahrt mischt sie weich mit der Schiene (am Anfang die Stellung des Ausgangs, am Ende die des Eingangs, von der die erste Fahrt der nächsten Szene ausgeht): kein Schnitt.
  // Die Fahrten innerhalb einer Szene (haltDesired) und ihre fahrten-Einträge bleiben unberührt.
  const FAHRT = { hoch: 5, hinter: 14, voraus: 10, unter: 7, rampe: .3, frei: 4, dreh: 11 };   // unter: Winkel des Punktes unter der Bildmitte (Grad; nicht an der Höhe des Ziels festgemacht: auf der Treppe läge der Blick sonst zu flach). Mit 5 / 14 / 7° steht der Punkt rund 7° unter der Bildmitte (Bildzeile rund 650 von 900), also über dem ruhigen Rand der Seite (HTML-Verlauf ab rund 700), und der Horizont bleibt als Streifen oben im Bild; mit 6 / 12 / +1 lag der Punkt in Zeile 800 bis 930 und verschwand unter dem Rand
  const _fD = V(), _fT = V(), _fC = V(), _fZ = V();
  function fahrtKamera(v, cam, tgt) {
    if (!SCHLEIFE_AN || !SEGS.length) return;
    const sg = SEGS[segAtV(v)]; if (!sg || sg.kind !== "t" || sg.i <= 0) return;
    const R = layoutOf().rivers[sg.i]; if (!R || !R.tan) return;
    const q = clamp((v - sg.v0) / Math.max(1e-9, sg.v1 - sg.v0), 0, 1), w = smoother(q / FAHRT.rampe) * smoother((1 - q) / FAHRT.rampe); if (w <= 0) return;
    const sD = q * R.len; R.at(sD, _fD); R.tan(sD, _fT); _fT.y = 0; if (_fT.lengthSq() < 1e-9) return; _fT.normalize();
    _fC.copy(_fD).addScaledVector(_fT, -FAHRT.hinter); _fC.y = _fD.y + FAHRT.hoch;
    // nie im Papier: an einem Höhenwechsel (Klappe, Rampe, Treppe) kann das Blatt hinter dem Punkt höher liegen als der Punkt; die Kamera bleibt mindestens FAHRT.frei über dem Blatt an ihrer Stelle (Übergang 4: Kamera 0,56 hinter der Klappe, Strahl zum Punkt traf nach 2,3 das Papier)
    // Wird sie dafür um lift angehoben, sinkt der Blickpunkt um lift · (voraus + hinter) / hinter: der Punkt bleibt an seiner Stelle im Bild, und die Sichtlinie zu ihm steigt steil genug über die Kante der Falte
    let lift = 0;
    if (blatt) {
      const mind = blatt.hoehe(_fC.x, _fC.z) - .04 - BOGEN.h + FAHRT.frei; if (mind > _fC.y) { lift = mind - _fC.y; _fC.y = mind; }
      // freie Sicht auf den Punkt: liegt das Blatt irgendwo zwischen Kamera und Punkt über der Sichtlinie (Kante einer Klappe oder Stufe, Übergang 4: Feld der Szene shops 4,2 über dem der Klappe), steigt die Kamera in Schritten von .5 (höchstens 8)
      for (let k = 0; k < 16; k++) { let frei = true; for (let u = .08; u < .96; u += .04) { const x = _fC.x + (_fD.x - _fC.x) * u, z = _fC.z + (_fD.z - _fC.z) * u, y = _fC.y + (_fD.y - _fC.y) * u; if (y < blatt.hoehe(x, z) - .04 - BOGEN.h + .4) { frei = false; break; } } if (frei) break; _fC.y += .5; lift += .5; }
    }
    // Blickpunkt: voraus auf dem Fluss, so tief, dass der Punkt FAHRT.unter Grad unter der Bildmitte steht (ohne Anheben entspricht das 0,4 unter Punkthöhe; angehoben bleibt der Punkt an derselben Stelle im Bild)
    R.at(Math.min(R.len, sD + FAHRT.voraus), _fZ);
    { const hD = Math.hypot(_fD.x - _fC.x, _fD.z - _fC.z), hZ = Math.hypot(_fZ.x - _fC.x, _fZ.z - _fC.z), neig = Math.atan2(_fC.y - _fD.y, Math.max(1e-6, hD)) - FAHRT.unter * PI / 180; _fZ.y = _fC.y - Math.tan(neig) * hZ; }
    // Drehung zur nächsten Insel: der Fluss biegt auf die Insel zu, ihre Mitte lag in den Aufnahmen 400 bis 750 Pixel rechts neben dem Bild (Übergänge 2, 4, 8, nur der Rand oder nichts von ihr im Bild). Der Blick dreht bis FAHRT.dreh Grad (Seitenwinkel, die Neigung bleibt)
    // zur Mitte der Zielinsel hin; mit 11° bleibt der Punkt rund 330 Pixel links der Bildmitte im Bild, die Insel rückt um rund ebenso viel herein
    { const Z = INST[sg.i], e = Z && Z.M4 && Z.M4.elements; if (e) { const dx = _fZ.x - _fC.x, dz = _fZ.z - _fC.z, hh = Math.hypot(dx, dz), y0 = Math.atan2(dx, dz); let d = Math.atan2(e[12] - _fC.x, e[14] - _fC.z) - y0; d = Math.atan2(Math.sin(d), Math.cos(d)); const sh = clamp(d, -FAHRT.dreh * PI / 180, FAHRT.dreh * PI / 180); _fZ.x = _fC.x + hh * Math.sin(y0 + sh); _fZ.z = _fC.z + hh * Math.cos(y0 + sh); } }
    cam.lerp(_fC, w); tgt.lerp(_fZ, w);
  }
  // Stellung bei v aus der Spur (kubisch zwischen den Stützstellen je vh)
  const _q0 = V(), _q1 = V(), _q2 = V(), _q3 = V();
  function trackAt(v, cam, tgt) {
    const ok = trackAt0(v, cam, tgt); if (ok) fahrtKamera(v, cam, tgt); return ok;
  }
  function trackAt0(v, cam, tgt) {
    // neu rechnen erst, wenn alle Stücke da sind oder v nahe am Ende des fertigen Stücks liegt (beim Laden kommen die Szenen nacheinander; weiter vorn ändert sich nichts)
    if (RAIL.dirty && !RAIL_AUS && (!RAIL.n || v > RAIL.v1 - 300 || CHUNKS.filter(Boolean).length === INST.length)) { if (KAM_SCHIENE) buildRail(); else buildFolge(); }
    if (RAIL.n > 4 && v <= RAIL.v1) {
      const N = RAIL.n, u = clamp(v, 0, N - 1.000001), k = Math.floor(u), f = u - k;
      for (const [arr, out] of [[RAIL.cam, cam], [RAIL.tgt, tgt]]) {
        _q0.fromArray(arr, 3 * Math.max(0, k - 1)); _q1.fromArray(arr, 3 * k); _q2.fromArray(arr, 3 * Math.min(N - 1, k + 1)); _q3.fromArray(arr, 3 * Math.min(N - 1, k + 2));
        cr(_q0, _q1, _q2, _q3, f, out);
      }
      return true;
    }
    let C = null;
    for (let i = CHUNKS.length - 1; i >= 0; i--) { const c = CHUNKS[i]; if (c && v >= c.va - 1e-6 && v <= c.vb + 1e-6) { C = c; break; } }
    if (!C) { for (const c of CHUNKS) if (c) { C = c; break; } }
    if (!C) { cam.set(0, 5, 20); tgt.set(0, 0, 0); return false; }
    const u = clamp(v - C.a0, 1, C.n - 3), k = Math.floor(u), f = u - k;
    for (const [arr, out] of [[C.cam, cam], [C.tgt, tgt]]) {
      _q0.fromArray(arr, 3 * (k - 1)); _q1.fromArray(arr, 3 * k); _q2.fromArray(arr, 3 * (k + 1)); _q3.fromArray(arr, 3 * (k + 2));
      cr(_q0, _q1, _q2, _q3, f, out);
    }
    return true;
  }
  // Catmull-Rom durch vier Stützwerte
  const cr = (p0, p1, p2, p3, u, out) => out.set(0, 0, 0).addScaledVector(p0, -.5 * u + u * u - .5 * u * u * u).addScaledVector(p1, 1 - 2.5 * u * u + 1.5 * u * u * u).addScaledVector(p2, .5 * u + 2 * u * u - 1.5 * u * u * u).addScaledVector(p3, -.5 * u * u + .5 * u * u * u);
  // Sichtfeld überall gleich (Breitbild 32°, hochkant 44°): kein Zoom über die Brennweite
  const FOVC = () => narrow ? 44 : 32;
  let FREE = null;                                                    // Prüfhilfe: feste Kamera (Szenenkoordinaten) zum Entwerfen der Stützstellen
  function poseOf(st, cam, tgt) {
    const v = st.sg.v0 + clamp(st.q, 0, 1) * (st.sg.v1 - st.sg.v0);
    if (MAG.use && !FREE) { cam.copy(MAG.cam); tgt.copy(MAG.tgt); punktKorrektur(st, v, cam, tgt); return FOVC(); }        // Haltepunkte (Folgekamera), siehe unten
    trackAt(v, cam, tgt);
    if (FREE) { cam.copy(FREE.cam); tgt.copy(FREE.tgt); } else punktKorrektur(st, v, cam, tgt);
    return FOVC();
  }
  // Wirkung der Regel „Punkt im Bild“ bei Scrollweg v: 1 in jeder Fahrt, 0 in der Ruhe eines Haltepunkts mit Text (dort gilt sein Bildaufbau), dazwischen weich über PUNKT.ruheRampe vh (an Halten, an denen der Punkt außerhalb des Bildes steht: ankRampe und abfRampe, siehe PUNKT)
  function haltRuheW(st, v) {
    const H = haltSzene(st); if (!H) return 1;
    const sv = v - H.v0; let um = 1e9;
    for (let j = 0; j < H.N; j++) {
      if (H.D.stops[j].durch) continue;
      const a = H.an[j], b = H.ru[j], au = H.aus && H.aus[j];
      // Steht der Punkt am Halt außerhalb des Bildes (au), sind die Rampen lang (vor der Ankunft ankRampe, nach der Ruhe abfRampe, höchstens die halbe Fahrt), sonst ruheRampe
      const rA = au ? PUNKT.ankRampe : PUNKT.ruheRampe, rB = au && H.an[j + 1] !== undefined ? clamp(.5 * (H.an[j + 1] - b), PUNKT.ruheRampe, PUNKT.abfRampe) : au ? PUNKT.abfRampe : PUNKT.ruheRampe;
      const u = sv < a ? (a - sv) / rA : sv > b ? (sv - b) / rB : 0;
      if (u < um) um = u;
    }
    return smoother(um);
  }
  const _pd = V();
  const PK_AUS = fq.get("film") === "aus";                                  // Prüfhilfe: #film=aus schaltet die Filmkamera (Tabelle) ab, es gilt der bisherige punktHalten
  const KORR_AUS = fq.get("punkt") === "aus";                              // Prüfhilfe: #punkt=aus schaltet die Regel „Punkt im Bild“ ab (Vergleich vorher/nachher)
  const _pko = { y: 0, p: 0 }, _pkf = V();
  function punktKorrektur(st, v, cam, tgt) {
    if (KORR_AUS || imFilm(v)) return;                                       // im Film (flug.js) führt die Einstellung, nicht die Regel „Punkt im Bild“
    const w = haltRuheW(st, v);
    if (w > 1e-4 && !PK_AUS && !narrow && pkOffset(v, _pko)) {        // Filmkamera: Tabellenwert über den Scrollweg (pkBlock), gewichtet mit w; auch dort, wo der Punkt (noch) nicht sichtbar ist (Ein- und Ausklang)
      const f = _pkf.subVectors(tgt, cam), L = f.length();
      if (L > 1e-6) { dirAng(yawOf(f) + _pko.y * w, pitchOf(f) + _pko.p * w, f); tgt.copy(cam).addScaledVector(f, L); }
    }
    const d = dotAt(v, _pd); if (d && d.vis) punktHalten(cam, tgt, _pd, w);        // Sicherheitsnetz (ohne Tabelle: die bisherige Regel allein)
  }

  // ---------- Haltepunkte, Folgekamera und weicher Magnet (31.10.2026, Erik; Szene eroeffnung, cfg.halt aus haltepunkte/<szene>.js) ----------
  // Prinzip HALTEPUNKTE ZUERST: Die Szene hat wenige feste Orte (Haltepunkte), an denen der Punkt steht; zu jedem gehört eine feste Kamerastellung (Bildfeld), Text und Motiv sind
  // in dieses Bild gesetzt. EINE Uhr (MAG.c, Sekunden) läuft zwischen den Haltepunkten und ersetzt den Scrollweg als Zeit: je Abschnitt zuerst die Fahrt (nur Kamera und Punkt unterwegs,
  // feste Sekunden), dann bei Ankunft die Ereignisse (Podest, Aufbau, Text, Schreiben; feste Sekunden). Aus c wird der Szenenweg t gelesen, aus dem wie bisher Bauzustand und Lauf des
  // Punktes folgen; die vorberechnete Schiene entfällt für diese Szene.
  // Magnet: natives Scrollen bleibt (Leiste, Tasten, Anker). Das Ziel ist der Haltepunkt, dessen Abschnitt der Scrollweg zu 20 % durchlaufen hat (zurück ebenso, nach der Richtung der
  // letzten Bewegung; zwischen 20 und 80 % hält die Wahl die Richtung, keine Unruhe an der Schwelle); die Uhr läuft in fester Zeit dorthin, unabhängig vom Scrolltempo, und kehrt um,
  // wenn der Scrollweg zurückgeht. Kein Scroll-Lock. #magnet=aus: bisheriges Verhalten (Schiene).
  // Folgekamera: Stellung je Bild aus dem Punkt (Haltepunkt: feste Stellung, in der Fahrt Mischung aus beiden Stellungen und, wo `folgen` gesetzt ist, aus Punkt + Versatz mit Vorlauf in
  // Laufrichtung), dann zeitbasiert gedämpft (kritisch gedämpfte Feder, bildratenunabhängig). Nach dem letzten Haltepunkt übernimmt die Schiene; der Filter gleitet dorthin.
  const MAG_AUS = fq.get("magnet") === "aus";
  const KEIN_MAGNET = MAG_AUS || DIREKT;                                  // keine Führung zu Haltepunkten (Magnet, Halt-Schritte, Überflug, Tasten); im Direktmodus bleiben die Haltepunkte selbst (haltSetup) und folgen dem Scrollweg
  // Je Szene mit Haltepunkten gibt es einen eigenen Satz (I.mh, haltSetup: H mit Fenstern, Stellungen und Spuren); MAG ist die Uhr der Szene, die gerade führt (MAG.I, MAG.H).
  const MAG = { H: null, I: null, active: false, c: 0, rate: 0, rv: 0, dir: 1, prevTarget: -1, use: false, snap: true, moving: false, f: null, cam: V(), tgt: V(), st: null, dPrev: V(), dVel: V(), dPrevOk: false, goal: 0 };
  const MAG_SMOOTH = .2;                                                 // s: Zeit der Feder (Ort und Blickpunkt); vorher .5 (90 % des Weges nach 1,1 s, jetzt nach rund .6 s)
  const MAG_LEAD = .5;                                                    // Vorlauf in Sekunden Laufweg des Punktes; vorher .45
  const MAG_FOLLOW = .25;                                                 // s: Feder, durch die der Punkt für die Folgekamera läuft (vorher ungefiltert; .35 und mehr verlor den Punkt im Hochformat aus dem Bild)
  const MAG_EASE = 1, MAG_KIPP = .12;                                                   // Fahrtkurve (04.11.2026, Erik: „reaktionsfreudiger“): Quintik, deren Zeit um MAG_KIPP·x(1−x) nach vorn gezogen ist = schneller Anlauf, Spitze bei 45 % (vorher Quintik auf x^1,2: Spitze bei 58 %), weiches Ankommen
  const haltEase = x => { x = clamp(x, 0, 1); return smoother(Math.pow(x + MAG_KIPP * x * (1 - x), MAG_EASE)); };
  // Durchgangsmarken (Erik, 12.11.2026: „gibts keine haltepunkte mehr beim verlassen oder betreten einer szene? die wirkten unnötig“): an einer Marke mit durch: true (eingang, ausgang der Raumfassungen,
  // ohne Text) wird weder angehalten noch abgebremst noch eingerastet. Die Fahrtkurve eines Abschnitts hat auf der Seite einer Durchgangsmarke keine Ruhe: beide Seiten durch → linear, Start durch →
  // 1 − (1 − x)², Ziel durch → x², sonst wie bisher haltEase. Gilt für die Uhr (haltAt), den Zeitplan (haltTimeline: xOfW je Abschnitt), die Spur des Punktes (dotSpur) und die Kamera (haltDesired, dort
  // statt smoother); der Magnet nimmt eine Durchgangsmarke nur als Ziel, wenn der Scrollweg schon hinter ihr liegt (haltGoal), und läuft dann ohne Bremsweg durch sie in die Schiene (magnetStep).
  // Die Marken bleiben als Wegpunkte (Stellung der Schiene am Übergang, Nahtstelle ohne Sprung).
  const fahrtEase = (stops, j, x) => { x = clamp(x, 0, 1); const a = !!(stops[j] && stops[j].durch), b = !!(stops[j + 1] && stops[j + 1].durch); return a && b ? x : a ? 1 - (1 - x) * (1 - x) : b ? x * x : haltEase(x); };
  const fahrtDurch = (stops, j) => !!((stops[j] && stops[j].durch) || (stops[j + 1] && stops[j + 1].durch));
  const MAG_TEMPO = 1.06;                                                 // Uhr läuft in der Fahrt um 10 % schneller (die Ereignisse nach der Ankunft behalten ihre Sekunden)
  const MAG_VEL = .3;                                                     // s: Glättung der Laufgeschwindigkeit des Punktes für den Vorlauf (wie zuvor)
  const _dF = V(), _dFv = V();
  const MAG_ANLAUF = .05, MAG_UMKEHR = .16, MAG_BREMS = 5;                // Uhr: Zeitkonstante des Anlaufs (vorher .18), der Umkehr, Bremsweg vor dem Ziel = 1/MAG_BREMS Sekunden (vorher 1/2,6)
  function haltSetup(I) {
    if (MAG_AUS || !I || !I.built || !I.tl || !I.tl.halt || !I.cfg.halt || !I.body) return null;          // tl.halt: nur Szenen, deren Zeitleiste aus den Haltepunkten gebaut ist (Tron-Weg mit Marken)
    const key = (narrow ? "n" : "d") + ":" + I.body.v0 + ":" + I.body.v1 + ":" + I.tl.tDot0 + ":" + I.tl.T;
    if (I.mh && I.mh.key === key) return I.mh;
    const D = I.cfg.halt[narrow ? "n" : "d"], tl = I.tl, len = I.body.v1 - I.body.v0;
    const res = o => {
      const plus = o.plus || 0;
      if (o.t !== undefined) return o.t + plus;
      if (o.b !== undefined) { for (let t = 0; t <= len; t += .25) if (tl.bAt(t) >= o.b - 1e-4) return t + plus; return len; }
      if (o.h1) return tl.an[tl.an.length - 1].h1 + plus;
      if (o.dot0) return tl.tDot0 + plus;
      return 0;
    };
    const N = D.stops.length, an = [], ru = [];
    for (let j = 0; j < N; j++) { let a = res(D.stops[j].an), r = res(D.stops[j].ruhe); if (j) a = Math.max(a, ru[j - 1]); r = Math.max(r, a); an.push(a); ru.push(r); }
    const C = [D.stops[0].ereignis > 0 ? D.stops[0].ereignis : 0]; for (let j = 0; j < N - 1; j++) C.push(C[j] + D.fahrten[j].sek + D.stops[j + 1].ereignis);
    // Szenenlänge: das Rezept kennt sie nicht, sie steht in stationen.js (cfg.len); der letzte Haltepunkt muss darin liegen (werkzeug/haltepunkte-bauen.mjs und haltepunkte-pruefen.mjs melden es ebenfalls)
    if (N && ru[N - 1] > tl.T + 1e-6) console.error("Haltepunkte " + I.name + ": letzter Haltepunkt (t " + ru[N - 1] + ") liegt hinter der Szenenlänge " + tl.T + " (stationen.js, len)");
    const H = I.mh = { I, key, D, N, an, ru, C, v0: I.body.v0, cache: [] };
    abfahrtSetup(H);
    return H;
  }
  // Halte mit Text, an denen der Punkt außerhalb des Bildes steht (Halt karte: der Punkt am Monitorfuß, Kamera auf der Anzeige): H.aus[j] (lange Rampen der Regel „Punkt im Bild“, haltRuheW) und, wo die
  // Fahrt danach nicht schon ein eigenes `lauf` hat, die Wartestrecke des Punktes am Anfang dieser Fahrt (AB, sAt: PUNKT.abfWarte vh, höchstens ein Drittel der Fahrt), solange dreht die Kamera ihn ins Bild.
  function abfahrtSetup(H) {
    const AB = H.I.tl && H.I.tl.abf; if (!AB) return;
    AB.length = 0; H.aus = [];
    if (narrow) return;                                                   // Hochformat bleibt, wie es ist (Auftrag: nicht gestalten)
    const R = punktRahmen(), D = V();
    for (let j = 0; j < H.N; j++) {
      if (istDurch(H, j)) continue;
      const d = dotAt(H.v0 + H.ru[j], D); if (!d || !d.vis) continue;
      const q = haltPose(H, j), n = punktNdc(q.c, q.t, D);
      if (!(n.z < .3 || Math.abs(n.x) > R.lx || n.y < R.y0 || n.y > R.y1)) continue;
      H.aus[j] = true;
      const fa = H.D.fahrten[j]; if (j < H.N - 1 && fa && !(fa.lauf > 0)) AB[j] = Math.min(PUNKT.abfWarte, (H.an[j + 1] - H.ru[j]) / 3);
    }
  }
  // Szene mit Haltepunkten, in deren Körper der Zustand st liegt (sonst null)
  function haltSzene(st) { const I = INST[st.i]; return I && st.kind === "b" && I.cfg.halt ? haltSetup(I) : null; }
  // Zustand der Uhr: Szenenweg t, Abschnitt j (von Haltepunkt j zu j + 1), Mischung w der Stellungen (0 = j, 1 = j + 1), in der Fahrt?
  function haltAt(H, c) {
    // erster Halt mit Ereignis (stops[0].ereignis > 0): die Uhr beginnt bei 0 im Ereignis des ersten Haltepunkts (an … ru), Ruhe ab C[0]
    if (c < H.C[0] - 1e-9) { const y = clamp(c / H.C[0], 0, 1), ye = y + .35 * (sm(y) - y); return { j: 0, t: H.an[0] + (H.ru[0] - H.an[0]) * ye, w: 0, x: 0, fahrt: false }; }
    let j = 0; while (j < H.N - 2 && c > H.C[j + 1]) j++;
    const TA = H.D.fahrten[j].sek, TB = H.D.stops[j + 1].ereignis, u = c - H.C[j];
    if (u <= TA || TB <= 0) { const x = clamp(u / Math.max(1e-6, TA), 0, 1), e = fahrtEase(H.D.stops, j, x); return { j, t: H.ru[j] + (H.an[j + 1] - H.ru[j]) * e, w: e, x, fahrt: true }; }
    const y = clamp((u - TA) / TB, 0, 1), ye = y + .35 * (sm(y) - y);
    return { j, t: H.an[j + 1] + (H.ru[j + 1] - H.an[j + 1]) * ye, w: 1, x: 1, fahrt: false };
  }
  // Uhr zu einem Szenenweg t (Eintritt aus der Schiene): die Stelle, an der haltAt t liefert
  function haltCOf(H, t) {
    let best = 0, bd = 1e9;
    for (let c = 0; c <= H.C[H.N - 1] + 1e-9; c += .02) { const d = Math.abs(haltAt(H, c).t - t); if (d < bd - 1e-9) { bd = d; best = c; } }
    return best;
  }
  // Direktmodus: Uhr c zu einem Szenenweg t, stetig (Bisektion; c -> t aus haltAt ist nicht fallend)
  function haltCt(H, t) {
    const cMax = H.C[H.N - 1];
    if (t <= haltAt(H, 0).t) return 0; if (t >= haltAt(H, cMax).t) return cMax;
    let lo = 0, hi = cMax; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (haltAt(H, m).t < t) lo = m; else hi = m; }
    return hi;
  }
  // Direktmodus: Halt für K.halt (Bildschirme, Texte am Halt) aus dem Scrollweg. g = erster Halt, dessen Ruhe der Scrollweg noch nicht überschritten hat. Am Halt (bewegt: false) ist man vom Ende
  // des Ereignisses (Ruhe) bis RAST_X der Fahrt danach, solange die Kamera dort praktisch noch steht (haltEase(.12) ist unter 2 % des Weges) und nicht mehr nachzieht; davor (Fahrt, Ereignis) ist es unterwegs.
  const RAST_X = .12;
  function direktHalt(H, g) {
    const t = p * TOTAL - H.v0;
    if (g > 0 && t <= H.ru[g - 1] + RAST_X * Math.max(0, H.an[g] - H.ru[g - 1])) return { I: H.I, name: H.D.stops[g - 1].name, bewegt: MAG.moving };
    return { I: H.I, name: H.D.stops[g].name, bewegt: MAG.moving || t < H.ru[g] - 1e-4 };
  }
  // Ziel des Magneten aus dem Scrollweg sv (t). Ein Durchflug-Halt am Anfang („eingang“, durch) ist nie Ziel: dort geht es zum ersten Inhaltshalt weiter.
  function haltGoal(H, sv, dir) {
    const R = H.ru, last = H.N - 1;
    let g;
    if (sv <= R[0]) g = 0;
    else if (sv >= R[last]) g = last;
    else {
      let j = 0; while (j < last - 1 && sv >= R[j + 1]) j++;
      const f = (sv - R[j]) / Math.max(1e-6, R[j + 1] - R[j]);
      g = dir > 0 ? (f >= .2 ? j + 1 : j) : (f <= .8 ? j : j + 1);
    }
    if (g === 0 && H.N > 1 && H.D.stops[0].durch && sv >= -2) g = 1;
    // Durchgangsmarke am Ende (ausgang): Ziel erst, wenn der Scrollweg hinter ihr liegt (dann läuft die Uhr ohne Bremsweg durch sie in die Schiene); sonst hält der letzte Inhaltshalt
    if (g === last && last > 0 && H.D.stops[last].durch && sv <= R[last] + 2) g = letzterInhalt(H);
    return g;
  }
  const istDurch = (H, j) => !!(H && H.D.stops[j] && H.D.stops[j].durch);
  const _hD = V(), _hA = V(), _hB = V(), _hv = V(), _mC = V(), _mT = V();
  // Stellung des Haltepunkts j in der Welt (Ort, Blickpunkt, Bezugspunkt des Punktes), einmal gerechnet; die Startstellung kommt aus dem Schlüssel der alten Fahrt (deckt das HTML-Vorbild)
  function haltPose(H, j) {
    const I = H.I, S = H.D.stops[j];
    let q = H.cache[j];
    if (!q || S.E.legacy !== undefined) {
      let c, t;
      if (S.E.legacy !== undefined) { const ps = I.def.keys[S.E.legacy].stop.pose; c = ps.cam.clone().applyMatrix4(I.M4); t = ps.tgt.clone().applyMatrix4(I.M4); }
      else if (S.E.szene) { const X = INST.find(q => q.name === S.E.szene), HX = X && haltSetup(X), jx = HX ? HX.D.stops.findIndex(q => q.name === S.E.halt) : -1;
        if (jx < 0) { console.error("Haltepunkte " + I.name + ": Halt " + S.E.halt + " der Szene " + S.E.szene + " fehlt"); c = V(); t = V(); trackAt(H.v0 + H.ru[j], c, t); } else { const qx = haltPose(HX, jx); c = qx.c.clone(); t = qx.t.clone(); } }
      else if (S.E.schiene) { c = V(); t = V(); trackAt(H.v0 + H.ru[j] + (S.E.schiene.plus || 0), c, t); }     // Ausgang: Stellung der Schiene am Übergang, dort übernimmt sie ohne Sprung
      else { c = V(...S.E.c).applyMatrix4(I.M4); t = V(...S.E.t).applyMatrix4(I.M4); }
      const d = V(), dd = dotAt(H.v0 + H.ru[j], d);
      q = { c, t, d: dd ? d : V() };
      if (S.E.legacy === undefined && !(S.E.schiene && RAIL.dirty)) H.cache[j] = q;
    }
    return q;
  }
  // gewünschte Stellung (Welt) zum Zustand der Uhr (03.11.2026, Erik: „die Kamera darf nicht jede Ecke der Linie mitfahren“): eigene ruhige Bahn zwischen den beiden Stellungen,
  // der Punkt zieht nur über eine vorab geglättete Spur (dotSpur: Lage des Punktes über die Fahrt, Gauß über ±SPUR_S der Fahrt) am Blick und, wo `folgen` gesetzt ist, am Ort.
  // Keine Feder auf dem rohen Punkt, kein Vorlauf aus seiner Geschwindigkeit: die Ecken des Tron-Weges kommen in der Kamera nicht an.
  // Fahrt-Felder: kamera [x0, x1] = Fenster der Fahrt, in dem die Kamera wechselt (davor steht sie, danach ist sie da), blick = Anteil, zu dem der Blick der Spur folgt,
  // folgen = Anteil, zu dem der Ort mitwandert, bogen = Hub der Bahn über der Geraden (Welteinheiten, Mitte der Fahrt).
  const SPUR_N = 64, SPUR_S = .09;
  function dotSpur(H, j) {
    if (!H.spur) H.spur = [];
    if (H.spur[j]) return H.spur[j];
    const raw = new Float64Array(3 * (SPUR_N + 1)), D = V();
    for (let k = 0; k <= SPUR_N; k++) { const t = H.ru[j] + (H.an[j + 1] - H.ru[j]) * fahrtEase(H.D.stops, j, k / SPUR_N); if (!dotAt(H.v0 + t, D)) D.set(0, 0, 0); raw[3 * k] = D.x; raw[3 * k + 1] = D.y; raw[3 * k + 2] = D.z; }
    const out = new Float64Array(raw.length), r = Math.ceil(3 * SPUR_S * SPUR_N);
    for (let k = 0; k <= SPUR_N; k++) for (let c = 0; c < 3; c++) { let a = 0, w = 0; for (let q = -r; q <= r; q++) { const i = clamp(k + q, 0, SPUR_N), g = Math.exp(-(q * q) / (2 * Math.pow(SPUR_S * SPUR_N, 2))); a += raw[3 * i + c] * g; w += g; } out[3 * k + c] = a / w; }
    // Enden festhalten: die Spur beginnt und endet genau an den Punkten der beiden Haltepunkte (sonst stünde die Kamera dort nicht still)
    const e0 = [out[0] - raw[0], out[1] - raw[1], out[2] - raw[2]], e1 = [out[3 * SPUR_N] - raw[3 * SPUR_N], out[3 * SPUR_N + 1] - raw[3 * SPUR_N + 1], out[3 * SPUR_N + 2] - raw[3 * SPUR_N + 2]];
    for (let k = 0; k <= SPUR_N; k++) { const u = k / SPUR_N; for (let c = 0; c < 3; c++) out[3 * k + c] -= e0[c] * (1 - u) + e1[c] * u; }
    return H.spur[j] = out;
  }
  const spurAt = (sp, x, out) => { const f = clamp(x, 0, 1) * SPUR_N, k = Math.min(SPUR_N - 1, Math.floor(f)), u = f - k; return out.set(sp[3 * k] + (sp[3 * k + 3] - sp[3 * k]) * u, sp[3 * k + 1] + (sp[3 * k + 4] - sp[3 * k + 1]) * u, sp[3 * k + 2] + (sp[3 * k + 5] - sp[3 * k + 2]) * u); };
  const _hS = V(), _hL = V();
  // Zwischenstellung einer Fahrt in der Welt (einmal gerechnet)
  function haltVia(H, j) {
    const v = H.D.fahrten[j].via; if (!H.via) H.via = [];
    return H.via[j] || (H.via[j] = { c: V(...v.c).applyMatrix4(H.I.M4), t: V(...v.t).applyMatrix4(H.I.M4) });
  }
  // Zeitkurve u(x) der Fahrt mit Zwischenstellung: Stück 1 von (0, 0, Geschwindigkeit 0) nach (via.x, via.u, v), Stück 2 weiter nach (1, 1, 0); quintische Hermite-Stücke, Beschleunigung an den Naht- und Endstellen 0.
  // v = Geschwindigkeit bei via.x (du/dx, die mittlere über die ganze Fahrt ist 1; 0 = hält dort, .2 = gleitet langsam durch)
  function viaU(via, x) {
    x = clamp(x, 0, 1); const xv = via.x, uv = via.u, vv = via.v;
    const herm = (u0, u1, v0, v1, h, s) => { const s2 = s * s, s3 = s2 * s, s4 = s3 * s, s5 = s4 * s; return (1 - 10 * s3 + 15 * s4 - 6 * s5) * u0 + (s - 6 * s3 + 8 * s4 - 3 * s5) * v0 * h + (10 * s3 - 15 * s4 + 6 * s5) * u1 + (-4 * s3 + 7 * s4 - 3 * s5) * v1 * h; };
    if (x <= xv) return herm(0, uv, 0, vv, xv, x / xv);
    return herm(uv, 1, vv, 0, 1 - xv, (x - xv) / (1 - xv));
  }
  function haltDesired(H, stt, dt, outC, outT) {
    const j = stt.j, fa = H.D.fahrten[j], pb = haltPose(H, j + 1);
    if (!stt.fahrt) { outC.copy(pb.c); outT.copy(pb.t); }
    else {
      const pa = haltPose(H, j), kw = fa.kamera || [0, 1], w = stt.w, xk = clamp((stt.x - kw[0]) / Math.max(1e-6, kw[1] - kw[0]), 0, 1), wc = fahrtDurch(H.D.stops, j) ? fahrtEase(H.D.stops, j, xk) : smoother(xk);     // Kamera: EINE Minimal-Ruck-Kurve über die Uhr der Fahrt (nicht über die schon geformte Kurve des Punktes); an einer Durchgangsmarke ohne Ruhe (fahrtEase)
      if (fa.via) {
        // Zwischenstellung (via): die Kamera gleitet durch eine zweite Stellung, ohne dort zu halten (Aufbau des Tisches im Vorbeifahren). Stellung = Parabel durch pa (u 0), via (u = via.u) und pb (u 1),
        // Zeit: u(x) aus zwei Quintik-Stücken mit Geschwindigkeit via.v (Vielfaches der mittleren) bei x = via.x, Beschleunigung 0 an den Nahtstellen: kein Halt, kein Ruck an der Naht
        const q = haltVia(H, j), uu = viaU(fa.via, stt.x), uv = fa.via.u, l0 = (uu - uv) * (uu - 1) / uv, lv = uu * (uu - 1) / (uv * (uv - 1)), lb = uu * (uu - uv) / (1 - uv);
        outC.set(pa.c.x * l0 + q.c.x * lv + pb.c.x * lb, pa.c.y * l0 + q.c.y * lv + pb.c.y * lb, pa.c.z * l0 + q.c.z * lv + pb.c.z * lb);
        outT.set(pa.t.x * l0 + q.t.x * lv + pb.t.x * lb, pa.t.y * l0 + q.t.y * lv + pb.t.y * lb, pa.t.z * l0 + q.t.z * lv + pb.t.z * lb);
      } else {
      outC.lerpVectors(pa.c, pb.c, wc); outT.lerpVectors(pa.t, pb.t, wc);
      if (fa.bogen) outC.y += fa.bogen * Math.sin(PI * wc);
      }
      // Zug des Punktes: Abweichung der geglätteten Spur von der Geraden zwischen seinen beiden Ruhelagen, nur in der Fahrt (sin² um die Mitte)
      const bl = fa.blick !== undefined && typeof fa.blick === "number" ? fa.blick : 0, fo = typeof fa.folgen === "number" ? fa.folgen : 0;
      if (bl > 0 || fo > 0) {
        const sp = dotSpur(H, j), Ds = spurAt(sp, stt.x, _hS), L0 = _hL.lerpVectors(pa.d, pb.d, w), bump = Math.pow(Math.sin(PI * (fa.zug ? clamp((stt.x - fa.zug[0]) / Math.max(1e-6, fa.zug[1] - fa.zug[0]), 0, 1) : clamp(stt.x, 0, 1))), 2);      // zug [x0, x1]: Zug des Punktes nur in diesem Fenster der Fahrt (sonst über die ganze Fahrt)
        _hv.subVectors(Ds, L0);
        outT.addScaledVector(_hv, bl * bump); outC.addScaledVector(_hv, fo * bump);
      }
    }
    // schmalere Fenster als die Bezugsform: Kamera entlang der Blickachse zurück (wie kameraZug der Schiene), damit das Motiv nicht seitlich anschneidet
    const z = kameraZug(); if (z !== 1) outC.sub(outT).multiplyScalar(z).add(outT);
  }
  // kritisch gedämpfte Feder (bildratenunabhängig) für einen Vektor
  function haltFeder(cur, vel, goal, dt, smoothT) {
    const om = 2 / smoothT, x = om * dt, ex = 1 / (1 + x + .48 * x * x + .235 * x * x * x);
    for (const k of ["x", "y", "z"]) { const ch = cur[k] - goal[k], tm = (vel[k] + om * ch) * dt; vel[k] = (vel[k] - om * tm) * ex; cur[k] = goal[k] + (ch + tm) * ex; }
  }
  // Uhr und Magnet je Bild; true = die Haltepunkte führen p (statt der Feder auf dem Scrollweg)
  function magnetStep(dt, now) {
    MAG.moving = false;
    // bereit, sobald irgendeine Szene mit Haltepunkten gebaut ist (die Richtung der letzten Bewegung gilt seitenweit)
    if (MAG_AUS || !INST.some(X => X.built && X.tl && X.cfg.halt && X.body)) { MAG.active = false; TR = null; return false; }
    if (DIREKT) {
      // Direktmodus: keine Führung, keine Zeit. p ist schon der Scrollstand; die Uhr c der Szene mit Haltepunkten wird aus dem Szenenweg t gerechnet (Umkehrung von haltAt), davon hängen die Stellung der
      // Folgekamera (magnetCamera), der Halt für Bildschirme und Texte (K.halt) und der Fortschrittsbalken ab. Hinter dem letzten Halt und vor der Szene gilt die Schiene wie im Normalbetrieb.
      TR = null;
      const Hn = haltSzene(stateAt(p));
      const svD = Hn ? p * TOTAL - Hn.v0 : 0;
      if (!Hn || svD > Hn.ru[Hn.N - 1]) { MAG.active = false; return false; }
      MAG.active = true; MAG.H = Hn; MAG.I = Hn.I; MAG.rate = 0; MAG.rv = 0;
      MAG.c = haltCt(Hn, svD); MAG.st = haltAt(Hn, MAG.c);
      MAG.goal = 0; while (MAG.goal < Hn.N - 1 && svD > Hn.ru[MAG.goal]) MAG.goal++;          // Halt, dessen Ruhe der Scrollweg noch nicht überschritten hat (für Fortschrittsbalken und K.halt)
      return true;
    }
    if (TR) return ueberflugStep(now);                                   // Überflug (Szenenwechsel, Sprung): eigene Uhr, Eingaben bis zum letzten Drittel verworfen
    if (MAG.prevTarget >= 0 && Math.abs(target - MAG.prevTarget) > 1e-7) MAG.dir = target > MAG.prevTarget ? 1 : -1;
    MAG.prevTarget = target;
    const st0 = stateAt(p);
    if (!MAG.active) {
      // Eintritt in den Magnetbereich einer Szene mit Haltepunkten, von vorn (Fluss der Vorgängerszene, Sprung) wie von hinten (Zurückscrollen aus der Schiene hinter dem letzten Haltepunkt):
      // Scrollweg im Bereich der Haltepunkte, und die gezeigte Stellung liegt nicht hinter dem letzten (dort läuft die Schiene)
      const Hn = haltSzene(st0); if (!Hn) return false;
      const sv0 = target * TOTAL - Hn.v0, last0 = Hn.N - 1;
      if (sv0 >= -2 && sv0 <= Hn.ru[last0] + 2 && (p * TOTAL - Hn.v0) <= Hn.ru[last0] + 1e-3) {
        MAG.active = true; MAG.H = Hn; MAG.I = Hn.I; MAG.c = haltCOf(Hn, p * TOTAL - Hn.v0); MAG.rate = 0; MAG.rv = 0;
        if (gestLebt(now)) GST.used = true;                                // Eintritt mitten in einer Geste: der Rest der Geste führt nicht in einem Zug durch diese Szene
        if (Hn.I.idx === 0) MAG.dir = 1;                                    // Eröffnung wie bisher; spätere Szenen behalten die Richtung der letzten Bewegung (von hinten eintreten heißt zurück)
        // aus der Schiene eintreten (spätere Szene): der Filter beginnt bei der Kamera der Schiene und gleitet zur Stellung des Haltepunkts, kein Schnitt
        if (Hn.I.idx > 0 && !MAG.f) { const c0 = V(), t0 = V(); trackAt(p * TOTAL, c0, t0); MAG.f = { c: c0, t: t0, cv: V(), tv: V() }; }
      } else return false;
    }
    const H = MAG.H, T0 = H.v0, sv0 = target * TOTAL - T0, R = H.ru, last = H.N - 1;
    // vorgemerkter Schritt (Klick oder Geste während der Fahrt): startet erst, wenn die Uhr am Halt angekommen ist
    if (GST.queue) { const g0 = haltGoal(H, sv0, MAG.dir); if (Math.abs(MAG.c - H.C[g0]) <= 1e-3) { const q = GST.queue; GST.queue = 0; haltStep(q); } }
    const sv = target * TOTAL - T0;
    const goal = haltGoal(H, sv, MAG.dir); MAG.goal = goal;
    leiste(true, H.N, goal);
    if (goal === 0 && sv < -2 && Math.abs(MAG.c - H.C[0]) < 1e-3 && H.I.idx > 0) {
      // Austritt nach vorn (Zurückscrollen vor die Szene): die Schiene übernimmt, p setzt in der ersten Ruhe an
      MAG.active = false; GST.queue = 0; leiste(false); p = clamp((T0 + R[0]) / TOTAL, 0, 1); pVel = 0; MAG.rate = 0; return false;
    }
    if (goal === last && sv > R[last] + 2 && Math.abs(MAG.c - H.C[last]) < 1e-3) {
      // Austritt: die Schiene übernimmt, p setzt in der letzten Ruhe an
      MAG.active = false; GST.queue = 0; leiste(false); p = clamp((T0 + R[last]) / TOTAL, 0, 1); pVel = 0; MAG.rate = 0; return false;
    }
    const cg = H.C[goal], dist = cg - MAG.c;
    // Ziel in fester Zeit: Geschwindigkeit 1 s/s (1,5 bei mehr als einem Haltepunkt Entfernung), vor dem Ziel weich abgebremst, Anlauf über die Zeitkonstante der Rate
    let sp = 0;
    if (Math.abs(dist) > 1e-3) {
      let far = 0; for (let j = 0; j < H.N; j++) if (Math.abs(H.C[j] - MAG.c) < Math.abs(dist) - 1e-6 && (H.C[j] - MAG.c) * dist > 0) far++;
      const vmaxU = (far >= 1 ? 1.5 : 1) * (haltAt(H, MAG.c).fahrt ? MAG_TEMPO : 1);
      sp = Math.sign(dist) * (istDurch(H, goal) ? vmaxU : clamp(Math.abs(dist) * MAG_BREMS, .1, vmaxU));          // Durchgangsmarke: volles Tempo bis zur Übergabe an die Schiene
    }
    // Rate als kritisch gedämpfte Feder 2. Ordnung (03.11.2026; vorher 1. Ordnung: der Knick im Anlauf kam als Ruckspitze in der Kamera an), Anlauf kurz, Umkehr etwas weicher
    { const tau = sp * MAG.rate < 0 ? MAG_UMKEHR : MAG_ANLAUF, om = 2 / tau, x = om * dt, ex = 1 / (1 + x + .48 * x * x + .235 * x * x * x), ch = MAG.rate - sp, tm = (MAG.rv + om * ch) * dt;
      MAG.rv = (MAG.rv - om * tm) * ex; MAG.rate = sp + (ch + tm) * ex; }
    let nc = MAG.c + MAG.rate * dt;
    if ((Math.abs(cg - nc) < 4e-3 && Math.abs(MAG.rate) < .3) || (dist > 0 && nc >= cg) || (dist < 0 && nc <= cg)) { nc = cg; MAG.rate = 0; MAG.rv = 0; }
    MAG.c = clamp(nc, 0, H.C[last]);
    // Schluss und Schleife (10.11.2026, Fundament): ist das Ereignis des letzten Halts der Seite (cfg.ende) zu Ende, steht dasselbe Bild wie das Startbild; die Seite springt unsichtbar
    // auf den Anfang (Halt „start“ der Eröffnung, gleiche Stellung), ein weiterer Schritt beginnt sie von vorn
    if (H.I.cfg.ende && goal === last && MAG.c >= H.C[last] - 1e-9 && sv <= R[last] + 2) { schleife(); return true; }
    MAG.moving = Math.abs(MAG.rate) > 1e-4 || MAG.c !== cg;
    const stt = haltAt(H, MAG.c); MAG.st = stt;
    p = clamp((T0 + stt.t) / TOTAL, 0, 1); pVel = 0;
    return true;
  }
  // Kamera je Bild: Haltepunkte (aktiv) oder, nach dem Austritt, die Schiene durch den Filter, bis er sie eingeholt hat
  function magnetCamera(active, st, dt) {
    const H = MAG.H;
    if (!DIREKT && !active && !MAG.f) { MAG.use = false; return; }          // Direktmodus: der Filter läuft immer (Stellung der Haltepunkte oder Schiene, Dämpfung Rate 5/s)
    const dC = _mC, dT = _mT;
    if (active && TR) ueberflugKamera(dC, dT);
    else if (active && MAG.st) haltDesired(H, MAG.st, dt, dC, dT);
    else { const v = st.sg.v0 + clamp(st.q, 0, 1) * (st.sg.v1 - st.sg.v0); trackAt(v, dC, dT); MAG.dPrevOk = false; }
    if (DIREKT && KB.ready && !TR) bahnAt(p * TOTAL, dC, dT);                                          // Kamerabahn zwischen den Halten (siehe KB)
    // Film (flug.js): Kamera der Einstellung. Wechselt die Einstellung über einen Schnitt (vorwärts wie rückwärts), springt die Kamera, statt hinüberzufahren.
    if (FLG) { const k = DIREKT && !TR ? filmAt(p * TOTAL, dC, dT) : -1, k0 = MAG.film === undefined ? -1 : MAG.film, m = Math.max(k, k0); if (k !== k0) { if (((k >= 0 && k0 >= 0) || m === 0) && FLG.schnitt(m)) MAG.snap = true; MAG.film = k; } }
    if (!MAG.f || MAG.snap) { MAG.f = { c: dC.clone(), t: dT.clone(), cv: V(), tv: V() }; MAG.snap = false; }
    else if (DIREKT) { const k = 1 - Math.exp(-dt * 5); MAG.f.c.lerp(dC, k); MAG.f.t.lerp(dT, k); }          // Direktmodus: nur kleine Dämpfung wie uKam im Probestück, keine Feder
    else { haltFeder(MAG.f.c, MAG.f.cv, dC, dt, MAG_SMOOTH); haltFeder(MAG.f.t, MAG.f.tv, dT, dt, MAG_SMOOTH); }
    MAG.cam.copy(MAG.f.c); MAG.tgt.copy(MAG.f.t); MAG.use = true;
    let bew = MAG.f.cv.length() + MAG.f.tv.length() > 2e-4 || MAG.f.c.distanceTo(dC) > 2e-3 || MAG.f.t.distanceTo(dT) > 2e-3;
    // Spätere Szenen: Ruhe, sobald der Rest der Feder unter einem halben Bildpunkt liegt (Ausgang: das Nachschwingen von rund 0,75 s war kleiner als 0,2 Pixel und hielt die Schleife 0,75 s länger wach als an jedem anderen Halt)
    if (bew && MAG.I && MAG.I.idx > 0) { const pxU = Math.max(1e-6, MAG.f.c.distanceTo(MAG.f.t) * 2 * Math.tan(camera.fov * PI / 360) / Math.max(1, VH())); bew = MAG.f.cv.length() + MAG.f.tv.length() > 2 * pxU || MAG.f.c.distanceTo(dC) > .5 * pxU || MAG.f.t.distanceTo(dT) > .5 * pxU; }
    if (bew) MAG.moving = true;
    if (!DIREKT && !active && !bew) { MAG.f = null; MAG.use = false; }                                  // Schiene eingeholt: der Filter gibt die Kamera frei
  }
  // Sollstellung der Kamera bei Scrollweg v im Direktmodus (wie magnetStep und magnetCamera, ohne Dämpfung): an den Halten die Stellung der Haltepunkte, sonst die Schiene
  function sollKameraRoh0(v, outC, outT) {
    const st = stateAt(clamp(v / TOTAL, 0, 1)), Hn = haltSzene(st), svD = Hn ? v - Hn.v0 : 0;
    if (Hn && svD <= Hn.ru[Hn.N - 1]) haltDesired(Hn, haltAt(Hn, haltCt(Hn, svD)), 0, outC, outT); else if (!trackAt(v, outC, outT)) return null;
    return st;
  }
  // mit Kamerabahn (KB, unten): zwischen den Halten die geglättete Bahn, sonst die Stellung wie gerechnet
  function sollKameraRoh(v, outC, outT) {
    if (filmAt(v, outC, outT) >= 0) return stateAt(clamp(v / TOTAL, 0, 1));                               // Film (flug.js) geht vor
    if (KB.ready && bahnAt(v, outC, outT)) return stateAt(clamp(v / TOTAL, 0, 1));
    return sollKameraRoh0(v, outC, outT);
  }

  // ---------- Kamerabahn zwischen den Halten (Erik, 13.11.2026: „wir haben immernoch probleme mit ruckeliger kamera“) ----------
  // Die Stellung der Kamera ist zwischen zwei Halten mit Text (Ruhe des einen bis Ankunft am nächsten, auch über Szenengrenzen: Ausgang, Fluss, Eingang) aus mehreren Quellen gerechnet (Mischung der beiden
  // Haltestellungen über die Uhr, Zug des Punktes, Schiene, Fahrtkamera) und hatte als Funktion des Scrollwegs Knicke (an Ankünften: die Uhr kehrt die Kurve um, x ist dort in v unendlich steil, Blick und Ort
  // fuhren mit endlicher Geschwindigkeit an und standen dann), Rücksprünge der Gierrichtung (Zickzack der Linie) und Ecken an den Übergängen der Quellen. Jetzt gilt je Intervall eine stetige, knickfreie Bahn:
  //  1. Die gerechnete Stellung (Ort, Gier, Neigung, Abstand zum Blickpunkt logarithmisch) wird an Stützpunkten je Scrollweg abgetastet und mit einer Gaußglocke (sigma) über den Scrollweg geglättet; vor Anfang
  //     und hinter Ende gilt der Endwert.
  //  2. Die Geschwindigkeit der geglätteten Bahn wird an beiden Enden weich auf 0 gebracht (Glockenfenster über taper vh, glatter Anstieg) und die dadurch fehlende Strecke gleichmäßig nach dem Fenster verteilt:
  //     Anfang und Ende der Bahn sind genau die Haltestellungen (Haltekompositionen unverändert), Geschwindigkeit an den Halten 0, Beschleunigung stetig.
  //  Innerhalb der Haltefenster (Ereignis, Ruhe) bleibt die Stellung unverändert. Hochformat und Folgekamera ohne Haltepunkte: unverändert. #bahn=aus schaltet sie ab (Vergleich).
  // Aufgebaut wird sie erst, wenn alle Szenen stehen (je Bild höchstens KB.budget ms), erst dann gilt sie; die Tabelle der Regel „Punkt im Bild“ wird dann neu gerechnet (Schlüssel in pkReset).
  const KB_AUS = fq.get("bahn") === "aus";
  const KB = { sigma: 36, sigmaMin: 4, sigmaTeil: 10, taper: 45, taperMin: 18, taperTeil: .1, budget: 3, ready: false, iv: null, k: 0, bm: "", pend: false, ok: !KB_AUS && DIREKT };
  const _kbC = V(), _kbT = V(), _kbF = V(), _kbD = V();
  const crS = (a, b, c, d, u) => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
  function kbAnker() {
    const A = [];
    for (const I of INST) { const H = haltSetup(I); if (!H) continue; for (let j = 0; j < H.N; j++) if (!istDurch(H, j)) A.push({ an: H.v0 + H.an[j], ru: H.v0 + H.ru[j] }); }
    return A.sort((x, y) => x.ru - y.ru);
  }
  // Intervall a … b: Stützpunkte (Ort xyz, Gier, Neigung, log Abstand), roh, geglättet, am Ende verteilt
  function kbBauen(a, b) {
    const N = Math.max(4, Math.ceil(b - a)), h = (b - a) / N, R = new Float64Array(6 * (N + 1));
    let yPrev = 0;
    for (let i = 0; i <= N; i++) {
      const v = i === 0 ? a : i === N ? b : a + i * h;
      if (!sollKameraRoh0(v, _kbC, _kbT)) return null;
      const f = _kbF.subVectors(_kbT, _kbC); let y = yawOf(f); if (i) y = yPrev + wrapPi(y - yPrev); yPrev = y;
      R.set([_kbC.x, _kbC.y, _kbC.z, y, pitchOf(f), Math.log(Math.max(.05, f.length()))], 6 * i);
    }
    const Lb = b - a, sg = Math.max(.3, clamp(N / KB.sigmaTeil, KB.sigmaMin, KB.sigma) / h), wd = Math.ceil(3 * sg), g = []; for (let k = -wd; k <= wd; k++) g.push(Math.exp(-(k * k) / (2 * sg * sg)));
    const D = Math.min(clamp(Lb * KB.taperTeil, KB.taperMin, KB.taper), .4 * Lb), m = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) m[i] = smoother(i * h / D) * smoother((Lb - i * h) / D);
    const Lam = new Float64Array(N + 1); for (let i = 1; i <= N; i++) Lam[i] = Lam[i - 1] + .5 * (m[i] + m[i - 1]);
    const Mt = Lam[N] || 1; for (let i = 0; i <= N; i++) Lam[i] /= Mt;
    const S = new Float32Array(6 * (N + 1)), s0 = new Float64Array(N + 1), Iarr = new Float64Array(N + 1);
    for (let c = 0; c < 6; c++) {
      for (let i = 0; i <= N; i++) { let sw = 0, sv = 0; for (let k = -wd; k <= wd; k++) { const j = clamp(i + k, 0, N), w = g[k + wd]; sw += w; sv += w * R[6 * j + c]; } s0[i] = sv / sw; }
      let I = 0, prev = 0;
      for (let i = 0; i <= N; i++) { const i0 = Math.max(0, i - 1), i1 = Math.min(N, i + 1), u = ((s0[i1] - s0[i0]) / ((i1 - i0) * h)) * m[i]; if (i) I += .5 * (u + prev) * h; prev = u; Iarr[i] = I; }
      const r0 = R[c], rN = R[6 * N + c], fix = rN - r0 - Iarr[N];
      for (let i = 0; i <= N; i++) S[6 * i + c] = r0 + Iarr[i] + fix * Lam[i];
    }
    return { a, b, N, h, S };
  }
  function kbSchritt(ms) {
    if (!KB.ok || narrow) return;
    const bm = INST.map(I => I.built ? 1 : 0).join("");
    if (bm !== KB.bm) { KB.bm = bm; KB.ready = false; KB.pend = false; KB.iv = null; KB.k = 0; }
    if (KB.ready || KB.pend || !INST.every(I => I.built)) return;
    const A = kbAnker(), t0 = performance.now();
    if (!KB.iv) { KB.iv = []; KB.k = 0; }
    while (KB.k < A.length - 1) {
      const a = A[KB.k].ru, b = A[KB.k + 1].an; KB.k++;
      if (b - a < 2) continue;
      const q = kbBauen(a, b); if (!q) { KB.iv = null; return; }
      KB.iv.push(q);
      if (performance.now() - t0 > ms) return;
    }
    KB.pend = true;
  }
  // Einschalten nur in Ruhe oder in einem Haltefenster (dort ist die Stellung gleich): kein Sprung der Kamera
  function kbEin(stillstand) {
    if (!KB.pend || KB.ready) return;
    if (!stillstand && !imHaltefenster(p * TOTAL)) return;
    KB.ready = true; KB.pend = false;
  }
  // Scrollweg v liegt im Haltefenster (Ereignis bis Ruhe) eines Halts mit Text: die Kamera steht dort
  function imHaltefenster(v) { for (const x of kbAnker()) if (v >= x.an - 1e-6 && v <= x.ru + 1e-6) return true; return false; }
  function bahnAt(v, outC, outT) {
    const iv = KB.iv; if (!iv) return false;
    let q = null; for (let k = 0; k < iv.length; k++) if (v >= iv[k].a && v <= iv[k].b) { q = iv[k]; break; }
    if (!q) return false;
    const u = (v - q.a) / q.h, i = Math.min(q.N - 1, Math.floor(u)), f = u - i, S = q.S, o = j => 6 * clamp(j, 0, q.N);
    const ch = c => crS(S[o(i - 1) + c], S[o(i) + c], S[o(i + 1) + c], S[o(i + 2) + c], f);
    outC.set(ch(0), ch(1), ch(2));
    dirAng(ch(3), ch(4), _kbD); outT.copy(outC).addScaledVector(_kbD, Math.exp(ch(5)));
    return true;
  }
  // Maß der fertigen Kamera (Ort in Welteinheiten, Blickdrehung in Grad) je Scrollweg v: Tabelle KM aus sollKamera (mit der Regel „Punkt im Bild“), für die Zeit der Fahrten im Schrittmodus (schritt.js)
  const KM = { key: "", n: 0, i: 0, c: null, d: null, l: null, a: null, ok: false };
  function kmFill(ms) {
    const n = Math.ceil(TOTAL) + 2, key = [n, KB.ready ? 1 : 0, aspect.toFixed(3), VH()].join(":");
    if (KM.key !== key) Object.assign(KM, { key, n, i: 0, c: new Float32Array(3 * n), d: new Float32Array(3 * n), l: new Float32Array(n), a: new Float32Array(n), ok: false });
    if (KM.ok) return true;
    const t0 = performance.now(), c = V(), t = V(), f = V();
    while (KM.i < n) {
      const i = KM.i++; sollKamera(Math.min(i, TOTAL), c, t); f.subVectors(t, c).normalize();
      KM.c.set([c.x, c.y, c.z], 3 * i); KM.d.set([f.x, f.y, f.z], 3 * i);
      if (performance.now() - t0 > ms && KM.i < n) return false;
    }
    for (let i = 0; i < n - 1; i++) { KM.l[i] = Math.hypot(KM.c[3 * i + 3] - KM.c[3 * i], KM.c[3 * i + 4] - KM.c[3 * i + 1], KM.c[3 * i + 5] - KM.c[3 * i + 2]); KM.a[i] = Math.acos(clamp(KM.d[3 * i] * KM.d[3 * i + 3] + KM.d[3 * i + 1] * KM.d[3 * i + 4] + KM.d[3 * i + 2] * KM.d[3 * i + 5], -1, 1)) * 180 / PI; }
    if (flugAnker()) for (let i = 0; i < n - 1; i++) if (FLG.im(i) || FLG.im(i + 1)) KM.l[i] = KM.a[i] = 0;          // im Film zählt die Dauer der Einstellungen (FAHRT_KAMERA.film), nicht der Weg der Kamera
    KM.ok = true; return true;
  }
  // { l: Welteinheiten je vh, a: Grad je vh } der Kamera bei Scrollweg v; füllt die Tabelle bei Bedarf sofort
  function kamMass(v) {
    if (!KM.ok || KM.key.split(":")[1] !== (KB.ready ? "1" : "0")) { if (!PK_AUS && !narrow) pkFill(0, true); kbSchritt(1e9); kbEin(true); if (!PK_AUS && !narrow) pkFill(0, true); kmFill(1e18); }
    v = clamp(v, 0, KM.n - 2); const i = Math.floor(v), f = v - i;
    return { l: KM.l[i] + (KM.l[i + 1] - KM.l[i]) * f, a: KM.a[i] + (KM.a[i + 1] - KM.a[i]) * f };
  }
  function sollKamera(v, outC, outT) { const st = sollKameraRoh(v, outC, outT); if (st) punktKorrektur(st, v, outC, outT); }
  function schleife() {
    const q = GST.queue;
    target = p = 0; pVel = 0; hold = false; inPos = null; fling = 0;
    magnetJump();
    if (MAG.active && MAG.H) { MAG.st = haltAt(MAG.H, MAG.c); leiste(true, MAG.H.N, MAG.goal = 0); }
    scrollTo({ top: 0, behavior: "instant" });
    GST.queue = q; wake();
  }
  // Ausklang des Schlusses: Anteil (0 … 1) des Ereignisses am letzten Halt der Seite (cfg.ende); in ihm läuft die Linie in den Punkt zurück, Dunst und Kopfzeile werden wie im Startbild
  function ausklang(st) {
    const I = st && st.kind === "b" ? INST[st.i] : null; if (!I || !I.cfg.ende) return 0;
    const H = haltSetup(I); if (!H) return 0;
    const L = H.N - 1, t = st.q * (I.body.v1 - I.body.v0);
    return H.ru[L] > H.an[L] + 1e-6 ? clamp((t - H.an[L]) / (H.ru[L] - H.an[L]), 0, 1) : t >= H.ru[L] - 1e-6 ? 1 : 0;
  }
  // Sprung (Anker, Hash, Navigation): Uhr auf den Haltepunkt des Ziels, Kamera ohne Gleiten
  function magnetJump() {
    MAG.snap = true; MAG.f = null; MAG.dPrevOk = false;
    if (DIREKT) return;                                                  // Direktmodus: p bleibt der Scrollstand, die Uhr rechnet magnetStep daraus; nur die Kamera springt (snap)
    // Szene des Ziels: p genau auf dem Szenenanfang gehört zur Szene (Anker), nicht zum Ende des Flugs davor
    const H = haltSzene(stateAt(clamp(p + 1e-9, 0, 1)));
    if (!H) { MAG.active = false; return; }
    const sv = p * TOTAL - H.v0, last = H.N - 1;
    if (sv >= -2 && sv <= H.ru[last] + 2) {
      const g = haltGoal(H, sv, 1); MAG.active = true; MAG.H = H; MAG.I = H.I; MAG.c = H.C[g]; MAG.rate = 0; MAG.rv = 0; MAG.dir = 1; MAG.prevTarget = target;
      p = clamp((H.v0 + H.ru[g]) / TOTAL, 0, 1);
    } else MAG.active = false;
  }

  // ---------- Überflug (10.11.2026, Fundament) ----------
  // Zwei Fälle, eine Uhr in fester Zeit, weich an- und abgebremst; p (Punkt, Linie, Bauzustände) läuft mit, die Kamera geht durch die Feder des Magneten (MAG.f):
  // - "fahrt": vom letzten Inhaltshalt einer Szene zum ersten Inhaltshalt der Nachbarszene, ohne Stopp an den Durchflug-Halten („ausgang“, „eingang“) und am Kreisrand.
  //   Kamera wie unterwegs ohnehin (Stellungen der Haltepunkte in den Szenen, die Schiene dazwischen), nur ohne die Ruhelagen dazwischen.
  // - "sprung": Menü, Karte, Wortmarke, Fortschrittsbalken. Die Kamera fliegt auf einem Bogen über das Gelände direkt zur Stellung des Ziel-Halts (TR_SPRUNG s).
  // Beide enden genau an der Ankunft des Ziel-Halts (an); von dort läuft die Uhr der Szene weiter, das Ereignis spielt wie bei normaler Ankunft.
  // Tempo der "fahrt": das natürliche Tempo der Abschnitte (Fahrtsekunden der Haltepunkte, auf der Schiene TR_SCHIENE vh/s), zusammen auf TR_K gestaucht und auf [TR_MIN, TR_MAX] begrenzt.
  const TR_SCHIENE = 90, TR_K = .62, TR_MIN = 2.4, TR_MAX = 4.2, TR_SPRUNG = 2.1, TR_SPRUNG_MAX = 6, TR_VMEAN = 10.5;   // TR_K und TR_MAX gelten nicht mehr (Dauer aus dem Weg der Kamera, TR_VMEAN)
  let TR = null;
  // erster bzw. letzter Inhaltshalt einer Szene (ohne Durchflug-Halte)
  const ersterInhalt = H => { for (let j = 0; j < H.N; j++) if (!istDurch(H, j)) return j; return 0; };
  const letzterInhalt = H => { for (let j = H.N - 1; j >= 0; j--) if (!istDurch(H, j)) return j; return H.N - 1; };
  // nächster Inhaltshalt von Halt j der Szene H in Richtung dir, auch über Szenengrenzen (baut die Nachbarszene notfalls sofort); null = keiner (Anfang/Ende der Seite, Modul fehlt)
  function naechsterHalt(H, j, dir) {
    for (let k = j + dir; k >= 0 && k < H.N; k += dir) if (!istDurch(H, k)) return { H, j: k };
    for (let i = H.I.idx + dir; i >= 0 && i < INST.length; i += dir) {
      if (!INST[i].built && !ensure(i)) return null;
      const X = haltSetup(INST[i]); if (!X) continue;
      return { H: X, j: dir > 0 ? ersterInhalt(X) : letzterInhalt(X) };
    }
    return null;
  }
  // Uhr der Szene zu einem Szenenweg t (Umkehrung von haltAt, monoton; Halbierung im Abschnitt)
  function haltCAtT(H, t) {
    const R = H.ru, N = H.N;
    if (t <= R[0]) return H.C[0];
    if (t >= R[N - 1]) return H.C[N - 1];
    let j = 0; while (j < N - 2 && t >= R[j + 1]) j++;
    let lo = H.C[j], hi = H.C[j + 1];
    for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (haltAt(H, m).t < t) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  // Uhr bei der Ankunft am Halt j (Ende der Fahrt, Beginn des Ereignisses)
  const cAnkunft = (H, j) => j > 0 ? H.C[j] - H.D.stops[j].ereignis : 0;
  // natürliche Kamera bei Scrollweg v (Welt): in einer Szene mit Haltepunkten die Stellung der Uhr, sonst die Schiene
  function kameraBei(v, outC, outT) {
    const st = stateAt(clamp(v / TOTAL, 0, 1)), H = st.kind === "b" ? haltSetup(INST[st.i]) : null;
    if (H) { const t = v - H.v0; if (t >= H.ru[0] - 1e-6 && t <= H.ru[H.N - 1] + 1e-6) { const s = haltAt(H, haltCAtT(H, t)); haltDesired(H, s, 0, outC, outT); return s; } }
    trackAt(v, outC, outT); return null;
  }
  // Gewicht (Sekunden je vh) des Scrollwegs v für das Tempo der Fahrt
  function trGewicht(v) {
    const st = stateAt(clamp(v / TOTAL, 0, 1)), H = st.kind === "b" ? haltSetup(INST[st.i]) : null;
    if (H) {
      const t = v - H.v0;
      if (t > H.ru[0] && t < H.ru[H.N - 1]) {
        let j = 0; while (j < H.N - 2 && t >= H.ru[j + 1]) j++;
        if (t < H.an[j + 1]) return H.D.fahrten[j].sek / Math.max(1, H.an[j + 1] - H.ru[j]);
        return .002;                                                       // Ereignis eines Halts unterwegs (nur beim Sprung): wird überflogen
      }
    }
    return 1 / TR_SCHIENE;
  }
  // Überflug starten: zum Halt j der Szene H; kind "fahrt" oder "sprung"
  function ueberflug(kind, H, j, dir) {
    const v0 = p * TOTAL, v1 = H.v0 + H.an[j];
    if (Math.abs(v1 - v0) < .5) return false;
    // Tabelle: natürliche Zeit über den Scrollweg (1 vh Schritt)
    // Sprung: der Punkt läuft gleichmäßig über den Weg (die Linie zieht vor der Kamera über das Gelände zum Ziel); Fahrt: der Fortschritt folgt dem Weg der Kamera (Welteinheiten, dazu ein kleiner Anteil des natürlichen
    // Tempos der Abschnitte als Boden), damit die Kamera überall gleich schnell fährt, egal wie lang der Abschnitt ist (Erik, 13.11.2026)
    const n = kind === "sprung" ? Math.max(2, Math.ceil(Math.abs(v1 - v0))) : clamp(Math.ceil(Math.abs(v1 - v0) / 2), 2, 400), cum = new Float64Array(n + 1);
    let Lkam = 0;
    if (kind === "sprung") for (let k = 1; k <= n; k++) cum[k] = cum[k - 1] + (1 / TR_SCHIENE) * Math.abs(v1 - v0) / n;
    else {
      const ca = V(), cb = V(), tt = V(); kameraBei(v0, ca, tt);
      for (let k = 1; k <= n; k++) { const vm = v0 + (v1 - v0) * k / n; kameraBei(vm, cb, tt); const dl = ca.distanceTo(cb); Lkam += dl; ca.copy(cb); cum[k] = cum[k - 1] + dl / TR_VMEAN + .15 * trGewicht(vm - (v1 - v0) / (2 * n)) * Math.abs(v1 - v0) / n; }
    }
    const nat = cum[n];
    const c0 = MAG.f ? MAG.f.c.clone() : camera.position.clone(), t0 = MAG.f ? MAG.f.t.clone() : _t.clone();
    // Dauer aus dem Weg der Kamera (Erik, 13.11.2026: „der speed darf nicht an länge liegen“): mittleres Tempo TR_VMEAN Welteinheiten je s (Spitze der Kurve smoother rund 1,9-mal), keine Obergrenze;
    // TR_MIN bzw. TR_SPRUNG nur als Untergrenze für kurze Wege (dann langsamer, nie schneller)
    let dur;
    if (kind === "sprung") {
      const c1s = V(), t1s = V(); haltDesired(H, { j: j - 1, fahrt: false }, 0, c1s, t1s);
      const d = c0.distanceTo(c1s), P1 = V().copy(c1s).addScaledVector(V().subVectors(c1s, t1s).normalize(), .45 * d), len = (2 * d + c0.distanceTo(P1) + P1.distanceTo(c1s)) / 3 + clamp(.22 * d, 1.5, 16) * .5;
      dur = Math.max(TR_SPRUNG, len / TR_VMEAN);
      if (dur > TR_SPRUNG_MAX) return false;                       // zu weit für einen Flug in begrenztem Tempo: der Aufrufer überblendet (jumpAny), statt zu rasen oder minutenlang zu fliegen
    } else {
      dur = Math.max(TR_MIN, Lkam / TR_VMEAN);
    }

    if (!MAG.f) MAG.f = { c: c0.clone(), t: t0.clone(), cv: V(), tv: V() };
    MAG.snap = false;
    const c1 = V(), t1 = V(); haltDesired(H, { j: j - 1, fahrt: false }, 0, c1, t1);
    TR = { kind, H, j, dir, v0, v1, n, cum, nat, dur, t0: performance.now(), c0, t0v: t0, c1, t1, lift: clamp(.22 * c0.distanceTo(c1), 1.5, 16), i0: stateAt(p).i, i1: H.I.idx };
    // Scrollweg und echte Scrollposition gleich aufs Ziel (Ruhe des Ziel-Halts): die Fahrt bleibt bei der Uhr, weitere Eingaben werden bis zum letzten Drittel verworfen
    const y = clamp((H.v0 + H.ru[j]) / TOTAL, 0, 1);
    MAG.dir = dir; target = y; MAG.prevTarget = y; hold = false; navFahrt = false; pendingJump = null; inPos = null; GST.queue = 0;
    scrollTo({ top: y * maxScroll(), behavior: "instant" });
    MAG.active = true; MAG.H = H; MAG.I = H.I; MAG.goal = j;
    leiste(true, H.N, j);
    wake();
    return true;
  }
  const trAnteil = now => TR ? clamp((now - TR.t0) / 1000 / TR.dur, 0, 1) : 0;
  // je Bild: p aus der Uhr des Überflugs; am Ende übernimmt der Magnet der Zielszene (Uhr an der Ankunft, Ereignis läuft)
  function ueberflugStep(now) {
    const u = trAnteil(now), e = smoother(u), tau = e * TR.nat;
    let lo = 0, hi = TR.n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TR.cum[m] <= tau) lo = m; else hi = m; }
    const f = TR.cum[hi] > TR.cum[lo] ? (tau - TR.cum[lo]) / (TR.cum[hi] - TR.cum[lo]) : 0, v = TR.v0 + (TR.v1 - TR.v0) * (lo + f) / TR.n;
    TR.v = v; TR.e = e; TR.u = u;
    p = clamp(v / TOTAL, 0, 1); pVel = 0; MAG.moving = true; MAG.active = true;
    if (u >= 1) {
      const H = TR.H, j = TR.j; TR = null;
      MAG.H = H; MAG.I = H.I; MAG.c = cAnkunft(H, j); MAG.rv = 0; MAG.rate = H.D.stops[j].ereignis > 0 ? 1 : 0;
      MAG.st = haltAt(H, MAG.c); p = clamp((H.v0 + MAG.st.t) / TOTAL, 0, 1);
    }
    return true;
  }
  // gewünschte Kamera während des Überflugs
  const _trC = V(), _trT = V();
  function ueberflugKamera(outC, outT) {
    if (TR.kind === "fahrt") { kameraBei(TR.v, outC, outT); return; }
    // Ort auf einem flachen Bogen, der Blick schwenkt früher aufs Ziel (das Ziel ist den größten Teil des Flugs im Bild, kein leerer Himmel)
    // Ort: Bézierkurve über einen Stützpunkt hinter und über der Zielstellung (P1 = Ziel + Blickachse zurück + Hub), am Ende fährt die Kamera entlang ihrer Blickachse ein
    const e = TR.e, h = Math.sin(PI * e), eT = smoother(clamp(TR.u * 1.45, 0, 1));
    if (!TR.P1) { const back = V().subVectors(TR.c1, TR.t1).normalize(), d = TR.c0.distanceTo(TR.c1); TR.P1 = V().copy(TR.c1).addScaledVector(back, .45 * d); TR.P1.y += TR.lift; }
    const a0 = (1 - e) * (1 - e), a1 = 2 * e * (1 - e), a2 = e * e;
    outC.set(TR.c0.x * a0 + TR.P1.x * a1 + TR.c1.x * a2, TR.c0.y * a0 + TR.P1.y * a1 + TR.c1.y * a2, TR.c0.z * a0 + TR.P1.z * a1 + TR.c1.z * a2);
    outT.lerpVectors(TR.t0v, TR.t1, eT); outT.y += TR.lift * .12 * h;
  }
  // Sprung über Menü, Karte, Wortmarke, Fortschrittsbalken: Ziel-Halt des Ankers (Szenenanker: erster Inhaltshalt), dann Überflug; ohne gebaute Szenen der alte Weg (Abblende)
  function sprungZiel(a) {
    const I = a.einstieg || a.inst; if (!I) return null;
    if (!I.built && !ensure(I.idx)) return null;
    const H = haltSetup(I); if (!H) return null;
    if (a.einstieg) return { H, j: ersterInhalt(H) };
    const j = H.D.stops.findIndex(q => q.name === a.halt); return j < 0 ? null : { H, j };
  }
  function flugSprung(pp, a) {
    const z = a && startOffen && !KEIN_MAGNET && INST.every(I => I.built) ? sprungZiel(a) : null;
    if (!z) { blendSprung(pp, a); return; }
    if (!TR && MAG.active && MAG.H === z.H && MAG.goal === z.j && !MAG.moving) return;             // schon da
    const dir = z.H.v0 + z.H.an[z.j] >= p * TOTAL ? 1 : -1;
    if (!ueberflug("sprung", z.H, z.j, dir)) jumpAny(pp, a);
  }

  // ---------- Füllung entlang des Fadens zwischen den Parzellen (Erik 22.10.2026: „Mit Mausperspektive zusammen“) ----------
  // Niedrige weiße Papierblöcke (Kästen, Stufen, Kanten wie die Dachaufbauten in Mirror's Edge), locker gestreut, dazu feine Schnitt- und Falzspuren im Boden.
  // Nie höher als die Szenen (FILL_H), nie zwischen Kamera und Punkt (Abstand zum Faden mindestens FILL_GAP: die Kamera fährt auf dem Faden), nie auf einer Parzelle,
  // ohne Text, ohne Rot, Farben der Seite (PAL). Fester Zufallssamen je Brücke (deterministisch). Handy sparsamer. Die Füllung entsteht, sobald alle Szenen gebaut sind,
  // weil sie allen Fäden ausweicht.
  const FILL_H = 1.3, FILL_GAP = 3.2;
  let fill = null;
  const rng32 = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function boxTris(x0, x1, y0, y1, z0, z1, pos) {
    const P = (x, y, z) => pos.push(x, y, z);
    const q = (a, b, c, d) => { P(...a); P(...b); P(...c); P(...a); P(...c); P(...d); };
    q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]);                       // oben
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);                       // vorn (+z)
    q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);                       // hinten
    q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);                       // links
    q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);                       // rechts
  }
  function boxEdges(x0, x1, y0, y1, z0, z1, e) {
    const c = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]];
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) e.push(...c[a], ...c[b]);
  }
  function buildFiller() {
    if (fill) { scene.remove(fill.group); fill.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); fill = null; }
    if (WELT_SCHLICHT) return;                                                // Erik, 11.11.2026: Deko in der Welt raus; die Füllung (Blöcke, Bodenspuren) wird nicht erzeugt, nichts liest `fill`
    const bridges = pieces.filter(pc => pc.time.br);
    if (!bridges.length) return;
    const dens = narrow ? .55 : 1, tone = [PAL.plate, "#eef2f8", "#e3e9f1"].map(c => new THREE.Color(c));
    // Parzellen (Welt, runde Böden), mit Rand
    const cells = INST.map((_, i) => { const sl = slotOf(i); return [sl.C.x, sl.C.z, sl.R + .8]; });
    // alle Fäden (Brücken und Szenenfäden) als Punktwolke, dicht genug für den Abstand
    const thr = []; for (const pc of pieces) for (const p of pc.curve.getSpacedPoints(Math.max(8, Math.round(pc.curve.getLength() / 1.2)))) thr.push([p.x, p.z]);
    const nearThr = (x, z, m) => { for (const t of thr) if (Math.abs(t[0] - x) < m && Math.abs(t[1] - z) < m && Math.hypot(t[0] - x, t[1] - z) < m) return true; return false; };
    const inCell = (x, z, m) => cells.some(c => Math.hypot(x - c[0], z - c[1]) < c[2] + m);
    const pos = [[], [], []], ed = [], placed = [], lines = [];
    const addBox = (ci, x, z, w, d, y0, h, rot) => {
      // Fuß (w × d) um (x, z), um y gedreht rot; Dreiecke und Kanten in Weltkoordinaten
      const c = Math.cos(rot), s = Math.sin(rot), tmp = [], te = [];
      boxTris(-w / 2, w / 2, y0, y0 + h, -d / 2, d / 2, tmp); boxEdges(-w / 2, w / 2, y0, y0 + h, -d / 2, d / 2, te);
      for (let i = 0; i < tmp.length; i += 3) pos[ci].push(x + tmp[i] * c + tmp[i + 2] * s, tmp[i + 1], z - tmp[i] * s + tmp[i + 2] * c);
      for (let i = 0; i < te.length; i += 3) ed.push(x + te[i] * c + te[i + 2] * s, te[i + 1], z - te[i] * s + te[i + 2] * c);
    };
    bridges.forEach((pc, bi) => {
      const rnd = rng32(1000 + 77 * bi), L = pc.curve.getLength(), n = Math.max(6, Math.round(L / 1.5)), sp = pc.curve.getSpacedPoints(n);
      const tangent = i => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(n, i + 1)]; return Math.atan2(b.x - a.x, b.z - a.z); };
      for (let d0 = 2 + rnd() * 3; d0 < L - 2; d0 += (4.5 + rnd() * 5) / dens) {
        const i = Math.min(n, Math.round(d0 / L * n)), p = sp[i], th = tangent(i), nx = Math.cos(th), nz = -Math.sin(th);      // Normale (quer zum Faden)
        for (const sd of [-1, 1]) {
          if (rnd() > .62 * dens + .12) continue;
          const off = FILL_GAP + .8 + rnd() * rnd() * 11, w = .8 + rnd() * 2.4, dd = .8 + rnd() * 2.2, rot = rnd() < .5 ? 0 : th, along = (rnd() - .5) * 3;
          const x = p.x + sd * nx * off + Math.sin(th) * along, z = p.z + sd * nz * off + Math.cos(th) * along, hw = Math.hypot(w, dd) / 2 + .3;
          if (inCell(x, z, hw) || nearThr(x, z, FILL_GAP + hw - 1) || placed.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + hw + .5)) continue;
          placed.push([x, z, hw]);
          const ci = Math.floor(rnd() * 3), kind = rnd();
          const hs = [.22, .35, .5, .7, .95, 1.3], h1 = hs[Math.floor(rnd() * rnd() * hs.length)];
          if (kind < .28) {
            // Stufen: zwei bis drei Lagen, jede kleiner und höher
            const steps = 2 + (rnd() < .4 ? 1 : 0); let y = 0, ww = w + .8, ddd = dd + .6;
            for (let k = 0; k < steps; k++) { const hh = Math.min(h1 * .55, FILL_H / steps); addBox(ci, x + (k * .35) * Math.cos(rot), z - (k * .35) * Math.sin(rot), ww, ddd, y, hh, rot); y += hh; ww *= .66; ddd *= .7; }
          } else if (kind < .42) {
            // lange niedrige Kante (Mauer)
            addBox(ci, x, z, w + 2.4, .45 + rnd() * .35, 0, Math.min(h1, .7), rot);
          } else if (kind < .55) {
            // Winkel aus zwei Kästen
            addBox(ci, x, z, w + 1, .8, 0, h1, rot); addBox((ci + 1) % 3, x + Math.cos(rot) * (w + 1) / 2 - .4 * Math.sin(rot), z - Math.sin(rot) * (w + 1) / 2 - .4 * Math.cos(rot), .8, dd + 1, 0, Math.min(h1 * .7, FILL_H), rot);
          } else addBox(ci, x, z, w, dd, 0, h1, rot);
        }
      }
      // Schnitt- und Falzspuren im Boden: lange feine Linien parallel zum Faden (Schnitt durchgehend, Falz gestrichelt) und kurze Passermarken
      for (let d0 = 1 + rnd() * 3; d0 < L - 1; d0 += (3 + rnd() * 5) / dens) {
        const i = Math.min(n, Math.round(d0 / L * n)), p = sp[i], th = tangent(i), nx = Math.cos(th), nz = -Math.sin(th), sd = rnd() < .5 ? -1 : 1, off = 1.4 + rnd() * 7, len = 2.5 + rnd() * 8, fold = rnd() < .45;
        const x0 = p.x + sd * nx * off, z0 = p.z + sd * nz * off, dx = Math.sin(th), dz = Math.cos(th);
        if (inCell(x0, z0, 0) || inCell(x0 + dx * len, z0 + dz * len, 0)) continue;
        if (fold) { for (let t = 0; t < len; t += .55) lines.push([x0 + dx * t, z0 + dz * t, x0 + dx * Math.min(len, t + .3), z0 + dz * Math.min(len, t + .3), .13]); }
        else lines.push([x0, z0, x0 + dx * len, z0 + dz * len, .2]);
        if (rnd() < .4) lines.push([x0, z0, x0 + nx * sd * (1 + rnd() * 2.5), z0 + nz * sd * (1 + rnd() * 2.5), .17]);
      }
    });
    const group = new THREE.Group(); group.renderOrder = -2;
    pos.forEach((arr, ci) => {
      if (!arr.length) return;
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      const m = paperMaterial("#" + tone[ci].getHexString()); patchPaper(m);
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; group.add(mesh);
    });
    const ink = new THREE.Color(INK);
    if (ed.length) {
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(ed, 3));
      const cols = []; for (let i = 0; i < ed.length / 3; i++) cols.push(ink.r, ink.g, ink.b, .34); g.setAttribute("aCol", new THREE.Float32BufferAttribute(cols, 4));
      const ls = new THREE.LineSegments(g, edgeMaterial()); ls.frustumCulled = false; ls.renderOrder = 1; group.add(ls);
    }
    if (lines.length) {
      const arr = [], cols = [];
      for (const [a, b, c, d, al] of lines) { arr.push(a, .006, b, c, .006, d); for (let k = 0; k < 2; k++) cols.push(ink.r, ink.g, ink.b, al); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); g.setAttribute("aCol", new THREE.Float32BufferAttribute(cols, 4));
      const ls = new THREE.LineSegments(g, edgeMaterial()); ls.frustumCulled = false; ls.renderOrder = 0; group.add(ls);
    }
    scene.add(group); fill = { group, n: placed.length, built: INST.length };
    dbg("Füllung: " + placed.length + " Blöcke, " + lines.length + " Spuren");
  }

  // ---------- Roter Faden ----------
  // Ein Faden durch die ganze Seite, als Bänder: je Szene der Flug hinein (Fluss, „Brücke“), der Szenenlauf und am Schluss die Mündung. Der Faden ist bis zum Punkt gezeichnet;
  // der Punkt sitzt auf seinem Ende (Zeitlage: dotAt, Szenenlauf: tl.sAt). Keine Markierungen an Lesestellen (Erik 23.10.2026: Ringe fallen ersatzlos weg).
  const pieces = [];
  let dot = null;
  const tmat = new THREE.MeshBasicMaterial({ color: RED, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  // Dunst auch auf der roten Linie (Zusammenbau, 12.11.2026): sie läuft mit der Tiefe in die Dunstfarbe aus und fällt dahinter weg (FADEN_FAR, von applyState gesetzt: DUNST.fadenHalt bzw. fahrt;
  // ohne gefaltetes Blatt bleibt die Grenze außer Reichweite). Vorher stand die ganze bisher gelaufene Linie ungedämpft im Bild, fern als flimmernder, wie gestrichelter Strich am Horizont.
  tmat.onBeforeCompile = sh => {
    sh.uniforms.uFadenFar = FADEN_FAR; sh.uniforms.uHaze = U.haze; sh.uniforms.uHazeF = U.hazeF;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vTiefe;").replace("#include <project_vertex>", "#include <project_vertex>\nvTiefe = -mvPosition.z;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vTiefe; uniform vec2 uFadenFar; uniform vec3 uHaze; uniform vec3 uHazeF;")
      .replace("#include <opaque_fragment>", "#include <opaque_fragment>\nfloat kT = 1.0 - smoothstep(uFadenFar.x, uFadenFar.y, vTiefe); if (kT < .02) discard; gl_FragColor.rgb = mix(mix(uHaze, uHazeF, smoothstep(.45, 1.0, 1.0 - kT)), gl_FragColor.rgb, kT);");
  };
  const THREAD_HW = .03;
  let threadHW = THREAD_HW;
  // Faden und Punkt liegen immer über jeder flachen Bodenfläche: Teile und Abdrücke liegen auf Ebenen y = Ebene · EPS (bis etwa .01), der
  // Bogen auf 0; Stützpunkte darunter werden auf THREAD_Y angehoben (Stehende Teile verdecken den Faden weiterhin über die Tiefe)
  const THREAD_Y = .02;
  // Querschnitt (Linienregel 28.10./31.10.2026): ein Sechseck-Schlauch mit mitgeführtem Bezugssystem (Parallelverschiebung) statt eines flachen Bandes mit fester Lage. Das flache Band
  // lag immer waagerecht: an senkrechten und schrägen Läufen (Stufenkante, Tischbein, Rechnerfront) stand es kantenscharf zum Blick und schrumpfte auf 2 bis 3 px, an den Übergängen
  // waagerecht zu senkrecht verdrehte es sich zu Keilen. Der Schlauch hat aus jeder Richtung dieselbe Breite (2 · THREAD_HW). #band=flach zeigt das alte Band.
  const BAND_FLACH = fq.get("band") === "flach", SEITEN = 6, IPS = BAND_FLACH ? 12 : SEITEN * 6;        // Indizes je Abschnitt
  // exact (Tron-Weg, tron.js): die Punkte sind schon die fertige Linie (Geraden und abgetastete Viertelkreise); sie wird nicht durch eine Kurve gelegt, sondern als Polygonzug fein
  // gleichmäßig abgetastet. hidden: Bereiche der Bogenlänge ohne Linie (der Punkt ist im Gerät), dort entstehen keine Dreiecke; der Fortschritt läuft über cnt(k).
  // y0: Höhe, unter die kein Stützpunkt sinkt (THREAD_Y über dem Boden; gefaltetes Blatt, BLATT_AN: über der Ebene der Szene, im Fluss ohne Grenze, er liegt schon auf dem Papier)
  function ribbon(pts0, exact = null, y0 = THREAD_Y) {
    const pts = pts0.map(p => p.y < y0 ? V(p.x, y0, p.z) : p);
    let curve;
    if (exact) curve = mkPoly(pts);
    else {
      curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", .5);
      // Tabelle der Bogenlänge fein genug für alle Stützpunkte (Vorgabe 200 Teilstücke je Kurve): bei ungleichen Abständen (dichte Rundungen neben langen geraden Stücken) blieben die
      // gleichmäßigen Punkte der Kurve und der Punkt der Szene stellenweise stehen und sprangen danach, Rundungen wurden zu Ecken (Linienregel 1)
      curve.arcLengthDivisions = clamp(pts.length * 10, 200, 30000);
    }
    const len = curve.getLength();
    let N, sp, cumS = null;
    if (exact) {
      // Stützpunkte des Weges behalten (Bögen alle 3 Grad, auch die engen an Kanten), lange Geraden in Stücke von höchstens .05 teilen
      sp = [pts[0].clone()]; cumS = [0];
      for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]), n = Math.max(1, Math.ceil(d / .05)); for (let k = 1; k <= n; k++) { sp.push(V().lerpVectors(pts[i - 1], pts[i], k / n)); cumS.push(cumS[cumS.length - 1] + d / n); } }
      N = sp.length - 1;
    } else { N = Math.round(clamp(len * 12, 24, 4000)); sp = curve.getSpacedPoints(N); }
    for (const q of sp) if (q.y < y0) q.y = y0;
    const VS = BAND_FLACH ? 3 : SEITEN, pos = new Float32Array((N + 1) * VS * 3), idx = [];
    // fill(hw): Halbbreite neu schreiben
    const fill = hw => {
      if (BAND_FLACH) {
        // altes Band: flacher Giebel (links, Mitte oben, rechts)
        let prev = null; const hT = Math.min(hw * 1.5, .06);
        for (let i = 0; i <= N; i++) {
          const p = sp[i], q = sp[Math.min(N, i + 1)], r = sp[Math.max(0, i - 1)];
          const d = V().subVectors(q, r); const vert = Math.abs(d.y) > .5 * d.length();
          let sd;
          if (vert) sd = V(hw, 0, 0); else { d.y = 0; d.normalize(); sd = V().crossVectors(d, UP).multiplyScalar(hw); }
          if (prev && sd.dot(prev) < 0) sd.negate();
          prev = sd;
          pos.set([p.x - sd.x, p.y, p.z - sd.z, p.x, p.y + hT, p.z, p.x + sd.x, p.y, p.z + sd.z], i * 9);
        }
        return;
      }
      let nrm = null; const T = V(), Bv = V();
      for (let i = 0; i <= N; i++) {
        const p = sp[i]; T.subVectors(sp[Math.min(N, i + 1)], sp[Math.max(0, i - 1)]).normalize();
        if (!nrm) { nrm = Math.abs(T.y) < .9 ? V().crossVectors(UP, T).normalize() : V(1, 0, 0).addScaledVector(T, -T.x).normalize(); }
        else nrm.addScaledVector(T, -nrm.dot(T)).normalize();               // Parallelverschiebung: keine Verdrehung des Querschnitts
        Bv.crossVectors(T, nrm);
        for (let k = 0; k < VS; k++) { const a = k / VS * 2 * PI, c = Math.cos(a) * hw, s = Math.sin(a) * hw; pos.set([p.x + nrm.x * c + Bv.x * s, p.y + nrm.y * c + Bv.y * s, p.z + nrm.z * c + Bv.z * s], (i * VS + k) * 3); }
      }
    };
    fill(THREAD_HW);
    const hid = exact && exact.hidden ? exact.hidden : [], before = new Uint32Array(N + 1);
    for (let i = 0; i < N; i++) {
      before[i] = idx.length;
      const sm0 = cumS ? (cumS[i] + cumS[i + 1]) / 2 : (i + .5) / N * len; if (hid.some(h => sm0 > h[0] && sm0 < h[1])) continue;
      if (BAND_FLACH) { const a = i * 3, b = (i + 1) * 3; idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); continue; }
      for (let k = 0; k < VS; k++) { const a = i * VS + k, a2 = i * VS + (k + 1) % VS, b = (i + 1) * VS + k, b2 = (i + 1) * VS + (k + 1) % VS; idx.push(a, b, a2, a2, b, b2); }
    }
    before[N] = idx.length;
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, tmat); mesh.renderOrder = 2; mesh.frustumCulled = false; scene.add(mesh);
    // Stecker (Tron-Weg): an jedem Ende eines Bereichs ohne Linie eine kurze, etwas dickere Hülse in Laufrichtung; sie erscheint, sobald die Linie sie erreicht
    const sleeves = [];
    if (exact) for (const h of hid) for (const [sv, dirS] of [[h[0], -1], [h[1], 1]]) {
      if (sv <= 1e-6 || sv >= len - 1e-6) continue;
      const P = curve.at(sv), Q2 = curve.at(sv + dirS * .07), Lh = P.distanceTo(Q2), gm = new THREE.CylinderGeometry(THREAD_HW * 1.45, THREAD_HW * 1.45, Lh, 12, 1);
      const m = new THREE.Mesh(gm, tmat); m.position.copy(P).lerp(Q2, .5); m.quaternion.setFromUnitVectors(UP, V().subVectors(Q2, P).normalize()); m.renderOrder = 2; m.frustumCulled = false; m.visible = false; scene.add(m);
      sleeves.push({ mesh: m, s: dirS < 0 ? sv - .07 : sv });
    }
    // Fortschritt k (Anteil der Länge) → Zahl der Indizes bis dorthin
    const cnt = cumS ? k => { const s = k * len; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cumS[m] <= s) lo = m; else hi = m; } return before[s >= len ? N : lo]; } : k => before[clamp(Math.floor(k * N), 0, N)];
    return { curve, N, g, mesh, fill, vs: VS, ips: IPS, sp, sleeves, cnt, len, exact: !!exact, y0 };
  }
  function addPiece(pts, info, exact, y0) {
    if (pts.length < 2) return null;
    const r = ribbon(pts, exact, y0); Object.assign(r, info); pieces.push(r); return r;
  }
  function buildThreadFor(I) {
    if (!dot) {
      dot = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: RED, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); dot.renderOrder = 6; dot.visible = false; scene.add(dot);
      // „Sie sind hier“ in der Karte (kein Lesestellen-Ring): dünner Ring um den Punkt, nur in der Übersicht
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.6, 48), new THREE.MeshBasicMaterial({ color: RED, toneMapped: false, depthWrite: false, transparent: true, opacity: .35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); ring.renderOrder = 6; ring.visible = false; dot.add(ring); dot.userData.ring = ring;
    }
    for (let k = pieces.length - 1; k >= 0; k--) if (pieces[k].i === I.idx) { scene.remove(pieces[k].mesh); pieces[k].g.dispose(); for (const sl of pieces[k].sleeves || []) { scene.remove(sl.mesh); sl.mesh.geometry.dispose(); } pieces.splice(k, 1); }
    const LA = layoutOf();
    // gefaltetes Blatt (BLATT_AN): der Fluss ist schon der fertige Weg auf dem Papier (blattFluss: Knicke an den Falzen, Stufen), also Punkt für Punkt als Polygonzug statt als Kurve durch die Punkte;
    // die Linie der Szene bleibt über der Ebene der Szene (I.O.y; mit Rückweg zum Namen, I.heim, über der Ebene der Eröffnung, dort endet er)
    if (I.idx > 0) addPiece(LA.rivers[I.idx].pts, { i: I.idx, kind: "br", time: { br: true, tr: I.idx }, I, poly: LA.rivers[I.idx] }, blatt ? { hidden: [] } : undefined, blatt ? -Infinity : undefined);
    addPiece(I.route.pts.map(p => p.clone().applyMatrix4(I.M4)), { i: I.idx, kind: "route", time: { route: true, I }, I, poly: I.route }, I.route.exact ? { hidden: I.route.hidden || [] } : null, blatt ? (I.heim ? INST[0] : I).O.y + THREAD_Y : undefined);
  }
  // Fortschritt je Band (0 … 1) im Zustand st; dazu das Band des Punktes
  function threadK(pc, st) {
    const i = pc.i;
    if (pc.kind === "br") return st.i > i ? 1 : st.i === i ? (st.kind === "t" ? st.q : 1) : 0;
    if (pc.kind === "route") {
      if (st.i > i) { const rq = bRueck(pc.I, st); return rq ? 1 - rq.u1 : 1; }          // Rückbau (Rückfahrt): der Faden der Eröffnung läuft zum Namen zurück
      if (st.i < i || st.kind !== "b" || !pc.I.tl) return 0;
      const t = st.q * (pc.I.body.v1 - pc.I.body.v0); if (t < pc.I.tl.tBase0) return 0;
      const kk = pc.I.tl.sAt(t) / pc.I.route.len;
      // Rückfahrt, Podest im Rückbau (Startbild): die Linie endet am Punkt, wo der gedruckte Schlusspunkt jetzt sitzt (nächster Punkt auf dem Lauf), statt in der Luft am alten Podest
      if (kk > .999 && pc.I.heim) { const dl = heimDelta(_hk); if (dl) { pc.curve.getPointAt(1, _hp).add(dl); let bk = 1, bd = 1e9; for (let u = 1; u >= .75; u -= .0025) { const d = pc.curve.getPointAt(u, _hq).distanceToSquared(_hp); if (d < bd) { bd = d; bk = u; } } return bk; } }
      return kk;
    }
    return 0;
  }
  const _hdo = V(), _hk = V(), _hp = V(), _hq = V();
  function updateThread(st) {
    let own = null, ownK = 0;
    for (const pc of pieces) {
      const k = threadK(pc, st), kd = k;
      pc.mesh.visible = kd > 0;
      // Leistung (Zusammenbau, 12.11.2026): die ganze bisher gelaufene Linie bleibt sonst Bild für Bild in der Grafikkarte (je Szene rund 240 Dreiecke je Welteinheit, am Ende der Seite 300 000 Dreiecke
      // gegen 1 000 am Anfang); ein Stück, das mit seiner Hüllkugel ganz jenseits des Dunstes der Linie liegt (FADEN_FAR, dort verwirft der Shader ohnehin jeden Bildpunkt), wird übersprungen
      if (pc.mesh.visible && blattNetz) { if (!pc.g.boundingSphere) pc.g.computeBoundingSphere(); const bs = pc.g.boundingSphere; if (camera.position.distanceTo(bs.center) - bs.radius > FADEN_FAR.value.y) pc.mesh.visible = false; }
      pc.g.setDrawRange(0, pc.cnt ? pc.cnt(kd) : Math.floor(kd * pc.N) * pc.ips);
      if (pc.sleeves) for (const sl of pc.sleeves) sl.mesh.visible = kd > 0 && kd * pc.len >= sl.s - 1e-4;
      const mine = (st.kind === "t" && pc.kind === "br" && pc.i === st.i) || (st.kind === "b" && pc.kind === "route" && pc.i === st.i);
      if (mine) { own = pc; ownK = k; }
    }
    // Ausklang des Schlusses: die ganze Linie läuft in den Punkt zurück (das Ende folgt dem Kopf, nahe am Kopf langsam), danach steht das Startbild ohne Rest
    const ak = ausklang(st);
    if (ak > 0 && own) {
      const kette = pieces.filter(pc => pc.i < own.i || pc === own || (pc.i === own.i && pc.kind === "br")).sort((a, b) => a.i - b.i || (a.kind === "br" ? -1 : 1));
      let off = 0; const offs = new Map(); for (const pc of kette) { offs.set(pc, off); off += pc.len; }
      const kopf = offs.get(own) + ownK * own.len, rest = Math.pow(kopf + 1, 1 - smoother(ak)) - 1, ende = kopf - rest;
      for (const pc of pieces) {
        const o = offs.get(pc); if (o === undefined) continue;
        const k1 = pc === own ? ownK : threadK(pc, st), k0 = clamp((ende - o) / Math.max(1e-6, pc.len), 0, 1);
        if (k0 >= k1 - 1e-6 || ak >= 1) { pc.mesh.visible = false; if (pc.sleeves) for (const sl of pc.sleeves) sl.mesh.visible = false; continue; }
        const a0 = pc.cnt ? pc.cnt(k0) : Math.floor(k0 * pc.N) * pc.ips, a1 = pc.cnt ? pc.cnt(k1) : Math.floor(k1 * pc.N) * pc.ips;
        pc.g.setDrawRange(a0, Math.max(0, a1 - a0));
        if (pc.sleeves) for (const sl of pc.sleeves) if (sl.s < k0 * pc.len) sl.mesh.visible = false;
      }
    }
    let vis = !!own, hk = 1;
    if (own && own.kind === "route" && own.I.tl) {
      const t = st.q * (own.I.body.v1 - own.I.body.v0), tl = own.I.tl; vis = t >= tl.tVis;
      // Tron-Weg: im Gerät (Bereich ohne Linie) ist der Punkt fort; er schrumpft auf den letzten .12 vor dem Stecker und wächst danach wieder (tl.dotK)
      if (vis && tl.dotK) { hk = tl.dotK(t); vis = hk > .02; }
    }
    dot.visible = vis;
    // Eröffnung: sobald der Punkt sich löst, verschwindet der gedruckte Schlusspunkt der Marke (dotStart.hand); er bleibt fort, auch in allen späteren Szenen
    for (const X of INST) { const hp = X.def && X.def.dotStart && X.def.dotStart.hand; if (hp && (st.i > X.idx || (vis && own && own.I === X))) hp.mat.opacity = 0; }
    if (vis) {
      own.curve.getPointAt(clamp(ownK, 0, 1), dot.position); if (dot.position.y < own.y0) dot.position.y = own.y0;      // own.y0: THREAD_Y, mit dem gefalteten Blatt die Grenze des Bandstücks (ribbon)
      // Rückfahrt: am Namen folgt der Punkt dem Schlusspunkt, wenn das Podest im Rückbau sinkt; ist der gedruckte Punkt wieder da (Startbild), gibt der Punkt ihn frei
      if (own.kind === "route" && own.I.heim) { const dl = heimDelta(_hdo); if (dl) own.curve.getPointAt(1, dot.position).add(dl); if (rueckSz(INST[0], st) !== null) dot.visible = false; }
      dot.quaternion.copy(camera.quaternion);
      const dd = camera.position.distanceTo(dot.position);
      let rN = Math.max(.05, dd * .0065);
      // Schlusspunkt am Anfang (dotStart.r) und am Ende (dotEnd.r): dort hat der Punkt die Größe eines Satzzeichens im Text (Welt), dazwischen bleibt er gleich groß im Bild
      if (own.kind === "route" && own.I.def) {
        const D = own.I.def, sNow = ownK * own.I.route.len, Lr = own.I.route.len;
        if (D.dotStart && D.dotStart.r) rN += (D.dotStart.r - rN) * (1 - smoother(sNow / 1.2));
        if (own.I.cfg.ende && D.dotEnd && D.dotEnd.r) rN += (D.dotEnd.r - rN) * smoother(1 - (Lr - sNow) / 1.4);
      }
      dot.scale.setScalar(rN * hk); if (dot.userData.ring) dot.userData.ring.visible = false;
      // Der Kopf bleibt in jeder Lage rund (10.11.2026, Fundament): die Streckung zum „Datenimpuls“ (tl.puls) beim Austritt aus dem Rechner entfällt; die Scheibe steht weiter senkrecht zum Blick
      // Tiefentest wie beim Faden (Bauteile verdecken den Punkt); die Scheibe steht senkrecht zum Blick und würde zur Hälfte im Boden stecken:
      // entlang des Sehstrahls um ihren Radius nach vorn (die Lage im Bild ändert sich dabei nicht), nie über die halbe Entfernung
      (dot.userData.base || (dot.userData.base = V())).copy(dot.position);                                // Lage auf dem Faden (Prüfhilfe)
      dot.position.addScaledVector(_nn.copy(camera.position).sub(dot.position).normalize(), Math.min(dot.scale.x * 2.1, dd * .5));
    }
    // Gerwing: der Lieferschein reist mit dem Punkt (Lage in Szenenkoordinaten für die Szene, siehe applyState)
    return own;
  }

  // ---------- Text ganz im Bild oder ganz draußen ----------
  // Anteil des Textträgers (Umgrenzung der vier Ecken), der im Rahmen [0, cw] × [BAND_TOP, ch - BAND_BOT] liegt; hinter der Kamera 0
  const _q = [V(), V(), V(), V()];
  function frameFrac(pr, cw, ch) {
    // Tintenfläche: der Textträger ohne den Rand der Textur (sonst schaltet der leere Rand den Text ab, obwohl die Schrift noch ganz im Bild steht)
    const m = pr.mesh.matrixWorld, hw = pr.w / 2 - (pr.t ? pr.t.padX * pr.e : 0), hh = pr.h / 2 - (pr.t && pr.t.padY ? pr.t.padY * pr.e : 0);
    // Ecken in Blickkoordinaten, an der Nahebene (z = −.1) abgeschnitten (Sutherland–Hodgman): so ändert sich der Anteil stetig, wenn die Fläche an der Kamera vorbeigeht
    let poly = [];
    for (let i = 0; i < 4; i++) poly.push(_q[i].set(i === 0 || i === 3 ? -hw : hw, i < 2 ? -hh : hh, 0).applyMatrix4(m).applyMatrix4(camera.matrixWorldInverse).clone());
    const NZ = -.1, cut = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], c = poly[(i + 1) % poly.length], ia = a.z < NZ, ic = c.z < NZ;
      if (ia) cut.push(a);
      if (ia !== ic) cut.push(a.clone().lerp(c, (NZ - a.z) / (c.z - a.z)));
    }
    if (cut.length < 3) return { f: 0, r: null, a: 0, ia: 0 };
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const v of cut) {
      v.applyMatrix4(camera.projectionMatrix);
      const X = (v.x + 1) / 2 * cw, Y = (1 - v.y) / 2 * ch;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const A = (x1 - x0) * (y1 - y0); if (A <= 0) return { f: 0, r: [x0, y0, x1, y1], a: 0, ia: 0 };
    const ox = Math.max(0, Math.min(x1, cw) - Math.max(x0, 0)), oy = Math.max(0, Math.min(y1, ch - BAND_BOT) - Math.max(y0, BAND_TOP));
    return { f: ox * oy / A, r: [x0, y0, x1, y1], a: A, ia: ox * oy };
  }

  // ---------- Boden ----------
  // Der Boden ist ein sehr großer Bogen im Papierton, der zum Horizont weich in den Dunst ausläuft (keine Kante, kein Raster, keine Karte).
  const TM = 5.5;
  let table = null;
  const revealN = 99;
  let lowRatio = false, ratioPend = false;                     // ratioPend: Pixeldichte ist zu senken, aber erst im Stillstand (nicht mitten in der Fahrt: Neuaufbau der Puffer, sichtbarer Sprung)
  // Fläche des Bodens aus den Plätzen aller Szenen
  function tableRect() {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, h = 0;
    for (let i = 0; i < INST.length; i++) { const sl = slotOf(i); x0 = Math.min(x0, sl.C.x - sl.R); x1 = Math.max(x1, sl.C.x + sl.R); z0 = Math.min(z0, sl.C.z - sl.R); z1 = Math.max(z1, sl.C.z + sl.R); }
    const LA = layoutOf();
    for (const P of LA.rivers.filter(Boolean)) for (let q = 0; q <= 40; q++) { const pt = P.at(P.len * q / 40); x0 = Math.min(x0, pt.x - 2); x1 = Math.max(x1, pt.x + 2); z0 = Math.min(z0, pt.z - 2); z1 = Math.max(z1, pt.z + 2); }
    x0 -= TM; x1 += TM; z0 -= TM; z1 += TM;
    for (const I of INST) if (I.built && I.ext) h = Math.max(h, I.ext.max.y);
    return { x0, x1, z0, z1, h };
  }
  const GROUND_FRAG = `
    uniform vec3 uPaper; uniform vec3 uInk; uniform vec2 uGW; uniform vec2 uFar; uniform vec2 uC; uniform vec2 uH; uniform vec2 uGO; uniform vec2 uFade;
    uniform sampler2D uCont; uniform vec4 uContBox; uniform float uContA;
    varying vec3 vW; varying float vDepth;
    float gridLine(vec2 q) {
      vec2 fw = max(fwidth(q), vec2(1e-4));
      vec2 d = abs(fract(q - 0.5) - 0.5) / fw;
      return (1.0 - min(min(d.x, d.y), 1.0)) * (1.0 - smoothstep(.2, .45, max(fw.x, fw.y)));
    }
    void main() {
      vec2 p = vW.xz - uC;
      float dd = length(max(abs(p) - uH + vec2(14.0), 0.0)) - 14.0;
      vec2 q = (vW.xz - uGO) / 2.0;
      float gl = max(gridLine(q) * uGW.x, gridLine(q / 5.0) * uGW.y);
      vec3 c = mix(uPaper, uInk, gl);
      // Höhenlinien (ins Papier geprägt, nur in der Übersicht): Textur über dem Gebiet der Karte, Liniendichte 1 in Rot
      vec2 cuv = (vW.xz - uContBox.xy) * uContBox.zw;
      if (uContA > 0.001 && cuv.x > 0.0 && cuv.x < 1.0 && cuv.y > 0.0 && cuv.y < 1.0) { float cl = texture2D(uCont, cuv).r; c = mix(c, uInk, cl * uContA); }
      c *= papierKorn(vW.xz);
      c = shaded(c, shadowAmt(vW, vec3(0.0, 1.0, 0.0)));
      float k = 1.0 - smoothstep(uFar.x, uFar.y, vDepth);
      c = mix(hazeAt(1.0 - k), c, k);
      c = mix(c, hazeAt(1.0), smoothstep(uFade.x, uFade.y, dd));
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`;
  function updateTable() {
    const R = tableRect(); if (R.x0 > R.x1) return;
    if (!table) {
      const mat = new THREE.ShaderMaterial({
        uniforms: { uPaper: { value: new THREE.Color(PAL.ground) }, uInk: { value: new THREE.Color(PAL.gridInk) }, uGW: { value: new THREE.Vector2(0, 0) }, uFar: { value: new THREE.Vector2(160, 1100) }, uC: { value: new THREE.Vector2() }, uH: { value: new THREE.Vector2(1, 1) }, uGO: { value: new THREE.Vector2() }, uFade: { value: new THREE.Vector2(4, 90) }, uCont: { value: null }, uContBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uContA: { value: 0 },
          uHaze: U.haze, uHazeF: U.hazeF, uShC: U.shc, uSM: U.sm, uSMM: U.smm, uSMP: U.smp, uKorn: U.korn },
        vertexShader: "varying vec3 vW; varying float vDepth; void main() { vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }",
        fragmentShader: SHADOW_GLSL + GROUND_FRAG, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4
      });
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), mat);
      ground.frustumCulled = false; ground.renderOrder = -3; ground.position.y = WELT_SCHLICHT ? -.04 - BOGEN.h : -.04; ground.scale.set(6000, 1, 6000);        // Welt „schlicht“: der Boden liegt um die Dicke der Papierbögen tiefer
      if (blatt) ground.visible = false;                                    // gefaltetes Blatt (BLATT_AN): das Blatt ist der Boden, außerhalb nur Himmel
      scene.add(ground); table = { ground, mat };
    }
    const cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2, u = table.mat.uniforms;
    u.uC.value.set(cx, cz); u.uH.value.set((R.x1 - R.x0) / 2, (R.z1 - R.z0) / 2);
    // Raster liegt auf den Kanten der Parzellen (die erste Parzelle als Ursprung; die Maße der Raster sind Vielfache von 2)
    u.uGO.value.set(0, 0);                                                // Raster am Ursprung der Spirale (das Auge liegt auf einer Linie)
  }
  // ---------- Gefaltetes Blatt (BLATT_AN; Geometrie und Höhenfunktion: blatt.js, Zahlen: BLATT in stationen.js) ----------
  // Das Blatt ersetzt den Boden: dasselbe Papier wie die Bögen der Szenen (Farbe, Korn, Schatten; Dunst so weit hinaus wie der Boden), jede Facette flach schattiert, an den freien Kanten (Blattrand,
  // Schnitt) die Papierdicke mit der Haarlinie der Bögen, an den Falzen die Bastellinien (Talfalte gestrichelt, Bergfalte Strich–Punkt). Seine Oberfläche liegt wie bisher der Boden um die Bogendicke
  // unter der Ebene der Szenen: die Bögen der Szenen liegen auf. Nur im Breitbild (hochkant: blatt = null, flache Welt wie bisher). Am Startbild ist es weiß wie der Boden (uBK, uA: applyState).
  function bauBlatt() {
    if (blattNetz) { scene.remove(blattNetz.gr); for (const g of blattNetz.geos) g.dispose(); blattNetz.papier.dispose(); blattNetz.linie.dispose(); blattNetz.kante.dispose(); blattNetz = null; }
    blatt = BLATT_AN && !narrow ? blattModell(BLATT) : null;
    if (!blatt) return;
    // far: Dunst des Papiers und der Haarlinie seiner Kanten, farL: Dunst der Bastellinien (beide setzt applyState je Bild: DUNST)
    const far = { value: new THREE.Vector2(160, 1100) }, farL = { value: new THREE.Vector2(160, 1100) }, papier = paperMaterial(PAL.plate), linie = blattLinienMaterial(THREE, INK, farL, BLATT.STRICH), kante = blattKantenMaterial(THREE, INK, far, UKA);
    papier.uniforms.uFar = far; papier.uniforms.uNear = { value: new THREE.Vector2(-2, -1) }; papier.uniforms.uBK = { value: 0 };      // uNear: löst sich vor der Kamera nie auf (wie der Boden)
    papier.polygonOffsetFactor = 2; papier.polygonOffsetUnits = 4;                                                                     // wie der Boden: hinter den Schatten der Bögen
    patchPaper(papier);
    // ohne die Verschattung stehender Flächen zum Boden hin (sie hängt an der Höhe 0 der Welt: tiefe Böschungen und Felder wären dunkler); uBK: am Startbild weiß
    papier.fragmentShader = papier.fragmentShader.replace("uniform vec3 uL;", "uniform float uBK; uniform vec3 uL;").replace("vec3 c = vCol * sh * ao;", "vec3 c = mix(vec3(1.0), vCol * sh, uBK);");
    blattNetz = { ...blattBauen(THREE, blatt.netz(BOGEN.h), papier, kante, linie), papier, linie, kante, far: far.value, farL: farL.value };
    blattNetz.gr.position.y = -.04 - BOGEN.h;
    scene.add(blattNetz.gr);
  }
  // Texturen: entfernte Szenen (und alle in der Karte) zeigen ihre Drucke in kleiner Auflösung (höchstens 512 px Kantenlänge), nahe Szenen
  // voll. Der Tausch kostet ein neues Hochladen, daher höchstens LOD_BUDGET Drucke je Bild; kleine Texturen werden gleich hochgeladen.
  const LOD_BUDGET = 3;
  // Druck auf Auflösung sx (1 oder SMALL) bringen: neu zeichnen (unter ctx.scale), altes Canvas freigeben, Textur neu hochladen
  function setScale(pr, sx, warm, hochladen = false) {
    const tex = pr.map; if (!tex || !pr.mk || pr.sc === sx) return;
    const old = tex.image, cv = pr.mk(sx);
    tex.image = cv; tex.dispose(); tex.needsUpdate = true; pr.sc = sx;
    if (old && old !== cv) { old.width = 0; old.height = 0; }
    // hochladen: nur der Hintergrundaufbau (warmVollG) lädt die volle Stufe schon vor dem Erreichen der Szene hoch; sonst wie früher nur die kleine Stufe unsichtbarer Drucke
    if (renderer.initTexture && (hochladen || (sx < 1 && warm && !pr.mesh.visible))) { try { renderer.initTexture(tex); } catch (e) { /* kein Vorwärmen */ } }
  }
  function lodStep(full, cur) {
    let budget = LOD_BUDGET;
    for (const I of INST) {
      if (!I.built) continue;
      const small = !full.has(I.idx);
      if (I.lodSmall === small && I.lodPos === undefined) continue;
      if (I.idx !== cur && MAG.moving) continue;                    // Drucke anderer Szenen tauschen nur in der Ruhe (Haltepunkt), nie mitten in einer Fahrt: sonst kostet das Neuzeichnen und Hochladen ein Bild über 33 ms (Grundsatz 10)
      if (I.lodPos === undefined || I.lodTarget !== small) { I.lodPos = 0; I.lodTarget = small; }
      const free = I.idx === cur;                                   // die Szene, in der die Kamera ist, wird sofort voll (sonst Unschärfe)
      while (I.lodPos < I.prints.length && (budget > 0 || free)) { const pr = I.prints[I.lodPos++]; if (pr.mk) { setScale(pr, small ? SMALL : 1, true); if (!free) budget--; } }
      if (I.lodPos >= I.prints.length) { I.lodSmall = small; I.lodPos = undefined; }
      if (budget <= 0 && !(I.idx === cur)) return;
    }
  }

  // ---------- Bild zu einem Zustand ----------
  const visible = new Set(), _pp = V(), _nn = V(), _vv = V();
  const FOREIGN_S = [70, 140], FOREIGN = [70, 140];                    // Dunst der Nachbarszenen (wie FAR: Nachbarparzellen bleiben klar sichtbar, nur Schrift von hinten fällt weg); mit gefaltetem Blatt: DUNST
  // ---------- Dunst der Welt (Zusammenbau, 12.11.2026; nur mit gefaltetem Blatt, also im Breitbild) ----------
  // Vorher lief jedes Ding nach eigenem Maß aus: die Papiere der Szenen von 70 bis 140, das Blatt von 160 bis 1100, Bastellinien wie das Blatt, die Haarlinie der Kanten und die rote Linie gar
  // nicht. Am Halt standen darum Nachbarinsel, Falze und ferne Linienstücke klar hinter der Schrift (gerechnet, tmp/zusammenbau/sicht.mjs: am Halt oben von werdegang 423 Einheiten Bastellinie in
  // 30 bis 60 Tiefe hinter den Spalten, am Halt login eine in 38 bis 51 durch die Kopfleiste, an den Halten von kontakt die rote Linie der ersten Flüsse ab 79 und 146), ferne Szenen hingen als
  // bläuliche Schatten auf weißem Papier, und der Rand des Blatts stand als harte Kante vor dem Himmel. Jetzt gilt ein Gesetz für alles, was nicht zur Szene der Kamera gehört: es läuft zwischen
  // zwei Tiefen in die Dunstfarbe aus, am Horizont dieselbe Farbe, mit der der Himmel unten beginnt (kein Rand). Am Halt liegt der Dunst nah (ruhiger Grund), in der Fahrt zwischen zwei Szenen und
  // im Rückflug weit (die Schleife ist als Ort zu lesen: nächste Inseln klar, die fernen im Dunst). weltWeite: 0 am Halt, 1 in der Fahrt, über rampe der Fahrt weich dazwischen.
  //   halt / fahrt: Blatt, Haarlinie seiner Kanten, Nachbarszenen samt ihren Bögen, Schatten und Kanten. Die Szene der Kamera sieht weiter wie bisher (FAR 70 bis 140), in der Fahrt so weit wie die Welt.
  //   linieHalt: Bastellinien am Halt (alle liegen außerhalb der Inseln, an den Halten frühestens in 30 Tiefe: dort sind sie fort; nahe an der Kamera, an den Türen, bleiben sie); in der Fahrt wie fahrt.
  //   fadenHalt: rote Linie am Halt (die eigene Insel reicht selten über 45 hinaus); in der Fahrt wie fahrt.
  const DUNST = { halt: [34, 84], fahrt: [90, 260], linieHalt: [12, 34], fadenHalt: [44, 96], rampe: .3 };
  const FADEN_FAR = { value: new THREE.Vector2(1e5, 2e5) }, _dw = new THREE.Vector2();
  function weltWeite(st) {
    if (flugAnker()) { const w = FLG.weite(st.sg.v0 + clamp(st.q, 0, 1) * (st.sg.v1 - st.sg.v0)); if (w >= 0) return w; }          // Film (flug.js): Weitsicht je Einstellung
    if (st.kind === "t") return smoother(Math.min(st.q, 1 - st.q) / DUNST.rampe);
    // Rückflug der letzten Szene zum Namen (Fahrt zum letzten Halt): quer über das Blatt, also Fahrt
    const I = INST[st.i];
    if (I && I.cfg.ende && I.heim) { const H = haltSetup(I); if (H && H.N > 1) { const L = H.N - 1, t = st.q * (I.body.v1 - I.body.v0), a = H.ru[L - 1], b = H.an[L]; if (b > a + 1e-6) return smoother(Math.min(t - a, b - t) / ((b - a) * DUNST.rampe)); } }
    return 0;
  }
  let state = null, lastApply = 0;
  // Text (nicht Bilder) steht, solange sein Träger im Bild ist, und läuft am Bildrand natürlich hinaus (Anschnitt wie bei jedem Inhalt der Seite);
  // erst wenn weniger als rund ein Viertel seiner Fläche im Bild steht, blendet er weich aus (voll ab 25 %, null bei 1 %). Drucke einer Gruppe
  // (pr.grp, z. B. die Wortmarke) bemessen sich an ihrer gemeinsamen Fläche und blenden zusammen aus: ein Name steht ganz oder gar nicht.
  // Früher: ganz im Bild (56 px oben, 48 px unten Rand) oder gar nicht, Übergang über 1,4 % der Fläche: Wörter schalteten einzeln und schlagartig ab.
  // In der Karte zusätzlich erst ab ein paar Pixeln Höhe (sonst flimmert die Schrift)
  const FADE_T = .3;                                                    // Sekunden, kürzeste Dauer jedes Ein- und Ausblendens von Drucken
  const FR0 = .01, FR1 = .24, BAND_TOP = 0, BAND_BOT = 0;
  // Am Halt (Kamera steht; Gesamtgang 12.11.2026) gilt es strenger: Schrift, die der Bildrand anschneidet, gehört zu einem anderen Halt (Rest des vorigen am Rand, z. B. „ng“ von Soundhealing
  // am Halt Bäckerei) und steht dort nicht; sie blendet zwischen halber und neun Zehnteln sichtbarer Fläche aus. In der Fahrt bleibt es bei der weichen Regel (FR0, FR1).
  const FR_RUHE0 = .5, FR_RUHE1 = .4;
  const textFactor = (pr, cw, ch, gf, ruhe) => {
    const fr = frameFrac(pr, cw, ch), f = gf !== undefined ? gf : fr.f; let o = ruhe ? sm((f - FR_RUHE0) / FR_RUHE1) : sm((f - FR0) / FR1);
    return o;
  };
  const isText = pr => (pr.t && pr.t.rows) || pr.textual;
  // Klappe eines Drucks (KLAPP): wollen = Druck soll aufrecht stehen. Wechsel starten je Zeile eine Bewegung (Zeile i um i · zeile Sekunden versetzt; zugleich auslösende Drucke einer Szene nacheinander,
  // I.kNext, höchstens KLAPP.kappe Sekunden Wartezeit), Aufrichten mit Anschlag und Rückprall (bounce), Zurückklappen weich. Liefert, ob noch eine Bewegung läuft.
  function klappStep(pr, wollen, now, I) {
    const k = pr.klapp, n = k.n, H = KLAPP.winkel;
    if (k.up === undefined) { k.up = wollen; for (let i = 0; i < n; i++) k.th[i] = wollen ? 0 : H; k.aktiv = false; k.fertig = wollen; return false; }
    if (wollen !== k.up) {
      k.up = wollen;
      const start = Math.min(Math.max(now, I.kNext || 0), now + KLAPP.kappe * 1000) + k.verzug * 1000, zl = k.zeile * 1000 * (wollen ? 1 : .5);
      for (let i = 0; i < n; i++) { k.von[i] = k.th[i]; k.ab[i] = start + i * zl; }
      I.kNext = start + n * zl * .6;
    }
    let aktiv = false;
    for (let i = 0; i < n; i++) {
      const x = (now - k.ab[i]) / ((k.up ? k.dauer : KLAPP.rueck) * 1000);
      if (x <= 0) { if (k.th[i] !== k.von[i]) k.th[i] = k.von[i]; aktiv = true; }
      else if (x < 1) { aktiv = true; k.th[i] = k.up ? k.von[i] * (1 - bounce(x, KLAPP.anschlag)) : k.von[i] + (H - k.von[i]) * sm(x); }
      else k.th[i] = k.up ? 0 : H;
    }
    k.aktiv = aktiv; k.fertig = k.up && !aktiv; return aktiv;
  }
  // Anteil im Rahmen je Gruppe (Summe der sichtbaren Flächen durch Summe der Flächen)
  function groupFrac(I, cw, ch) {
    let g = null;
    for (const pr of I.prints) {
      if (!pr.grp || !isText(pr)) continue;
      const fr = frameFrac(pr, cw, ch); g = g || new Map();
      const e = g.get(pr.grp) || { a: 0, ia: 0 }; e.a += fr.a; e.ia += fr.ia; g.set(pr.grp, e);
    }
    if (g) for (const e of g.values()) e.f = e.a > 0 ? e.ia / e.a : 0;
    return g;
  }
  function applyState(st, now, opts = {}) {
    // sichtbar: aktuelle Szene und ihre Nachbarn (im Übergang beide Szenen und die davor)
    const want = new Set(st.kind === "b" ? [st.i - 1, st.i, st.i + 1] : [st.i - 2, st.i - 1, st.i, st.i + 1]);
    if (heimSicht(st)) want.add(0);
    // Sprungflug: alle Szenen zwischen Start und Ziel bleiben sichtbar und klar (kein weißes Zwischenbild)
    const sprH = TR && TR.kind === "sprung" ? Math.sin(PI * (TR.e || 0)) : 0;
    if (TR && TR.kind === "sprung") for (let k = Math.min(TR.i0, TR.i1) - 1; k <= Math.max(TR.i0, TR.i1) + 1; k++) want.add(k);
    // nötig ist nur die aktuelle Szene (im Übergang: beide); Nachbarn erscheinen, sobald der Hintergrundbau sie fertig hat
    ensure(st.i);
    visible.clear();
    for (const I of INST) {
      if (!I.built) continue;
      const on = want.has(I.idx);
      I.group.visible = on; if (on) visible.add(I); else I.fadeReady = false;
    }
    if (!opts.still) {
      // volle Auflösung nur für die Szene der Kamera (im Übergang beide Enden, kurz vor dem Übergang schon die nächste)
      const full = new Set();
      if (st.kind === "t") { full.add(st.i - 1); full.add(st.i); } else { full.add(st.i); if (st.kind === "b" && st.q > .6) full.add(st.i + 1); }
      if (heimSicht(st)) full.add(0);
      { const nx = INST[st.i + 1]; if (nx && nx.warmFull && st.kind === "b") full.add(nx.idx); }        // im Hintergrund schon voll vorbereitet (warmVollG): bleibt voll, statt sofort wieder verkleinert zu werden
      try { lodStep(full, st.i); } catch (e) { console.error("Texturstufe:", e); }
    }
    // Dunst: die Szene, in der die Kamera ist, sieht weit (FAR); Nachbarszenen werden ab FOREIGN ausgeblendet und tauchen beim Näherkommen auf
    const wOf = I => sprH > 0 ? Math.max(sprH, wOf0(I)) : wOf0(I);
    const wOf0 = I => st.kind === "t" ? (I.idx === st.i ? sm(st.q) : I.idx === st.i - 1 ? 1 - sm(st.q) : 0) : I.idx === st.i ? 1 : 0;
    // Zeit der Lettern: läuft ab dem Eintreffen der Szene (Fahrt in die Szene beginnt)
    const time = now / 1000, dtS = Math.min(.05, Math.max(0, (now - lastApply) / 1000)); lastApply = now;
    let klappLaeuft = false;                                                // eine Zeilenklappe läuft: Schleife nicht ruhen lassen
    for (const I of INST) if (I.built && I.tStart === undefined && (I.idx < st.i || (I.idx === st.i))) I.tStart = now;
    pulse.on = false;
    let fov = poseOf(st, camera.position, _t);
    FAR.set(70 + 230 * sprH, 140 + 360 * sprH);
    if (table) table.mat.uniforms.uFar.value.set(160, 1100);                  // der Boden läuft viel weiter aus als die Papiere der Szenen
    // Dunst der Welt (DUNST): _dw gilt für Blatt und Nachbarszenen; im Sprungflug so weit wie FAR (alles klar), die Szene der Kamera nie näher als die Welt
    const wW = blattNetz ? weltWeite(st) : 0, mixW = (a, b, k) => a + (b - a) * k;
    if (blattNetz) {
      _dw.set(Math.max(mixW(DUNST.halt[0], DUNST.fahrt[0], wW), sprH * FAR.x), Math.max(mixW(DUNST.halt[1], DUNST.fahrt[1], wW), sprH * FAR.y));
      FAR.set(Math.max(FAR.x, _dw.x), Math.max(FAR.y, _dw.y));
      blattNetz.far.copy(_dw);
      blattNetz.farL.set(Math.max(mixW(DUNST.linieHalt[0], DUNST.fahrt[0], wW), sprH * FAR.x), Math.max(mixW(DUNST.linieHalt[1], DUNST.fahrt[1], wW), sprH * FAR.y));
      FADEN_FAR.value.set(Math.max(mixW(DUNST.fadenHalt[0], DUNST.fahrt[0], wW), sprH * FAR.x), Math.max(mixW(DUNST.fadenHalt[1], DUNST.fahrt[1], wW), sprH * FAR.y));
    }
    const FRN = blattNetz ? [_dw.x, _dw.y] : FOREIGN, FRN_S = blattNetz ? FRN : FOREIGN_S;
    // Dunstfarbe: am Startbild weiß (wie das HTML-Vorbild), mit den ersten Scrollschritten zu den Farben der Palette (PAL); die Ferne ist zugleich die Hintergrundfarbe
    { const hk = (st.kind === "b" && st.i === 0 ? smoother(win(st.q, .02, .25)) : 1) * (1 - smoother(ausklang(st)));
      if (LICHT_TAG && WELT_SCHLICHT) lichtSetzen(st.kind === "t" ? st.i - 1 + st.q : st.i, post && post.grade);      // Licht-Probe: Farben des Lichts nach Stelle der Fahrt
      hazeC.copy(WHITE).lerp(hazeN, hk); hazeCF.copy(WHITE).lerp(hazeF, hk);
      U.haze.value.set(hazeC.r, hazeC.g, hazeC.b); U.hazeF.value.set(hazeCF.r, hazeCF.g, hazeCF.b); renderer.setClearColor(hazeCF, 1);
      // Startbild: auch der Boden ist weiß (breite Fenster zeigen sonst den blauen Boden neben dem Boden der Parzelle: im Startbild steht nur der Name)
      if (table) { table.mat.uniforms.uPaper.value.copy(WHITE).lerp(GROUND_C, hk); table.mat.uniforms.uGW.value.set(0, 0); }
      // Welt „schlicht“: Papierkorn, Kante und Schatten der Bögen und der Himmel sind am Startbild aus (alles weiß) und kommen mit den ersten Scrollschritten
      if (WELT_SCHLICHT) {
        U.korn.value = BOGEN.korn * hk; UBS.value = BOGEN.deck * hk; UKA.value = BOGEN.kante * hk;
        if (blattNetz) { blattNetz.papier.uniforms.uBK.value = hk; blattNetz.linie.uniforms.uA.value = BLATT.LINIE * hk; }      // gefaltetes Blatt: am Startbild weiß und ohne Bastellinien
        if (!himmel) himmel = bauHimmel();
        himmel.position.copy(camera.position); himmel.material.uniforms.uK.value = hk;
        if (LICHT_TAG) lichtHimmel(himmel.material.uniforms);
      } }
    const nearV = .1;
    if (camera.fov !== fov || camera.near !== nearV || camera.far !== 1500) { camera.fov = fov; camera.near = nearV; camera.far = 1500; camera.updateProjectionMatrix(); }
    // Kein Atem: die Kamera bewegt sich nur, wenn gescrollt wird (Erik: „sinnloses Kamerageeier“)
    camera.lookAt(_t);
    camera.updateMatrixWorld();
    const cw = VW(), ch = VH();
    for (const I of visible) {
      const wI = wOf(I);
      for (const bl of I.buildLines) bl.visible = wI >= .5;
      I.far.set(FRN[0] + (FAR.x - FRN[0]) * wI, FRN[1] + (FAR.y - FRN[1]) * wI);
      I.farS.set(FRN_S[0] + (FAR.x - FRN_S[0]) * wI, FRN_S[1] + (FAR.y - FRN_S[1]) * wI);
      // Startbild am Handy (Erik: „nur der Name“): das Podest steht dort schon (zwei Stufen), liegt aber im Dunst: bis zu den ersten Scrollschritten ist alles Papier der Eröffnung
      // in den weißen Dunst getaucht, nur der Name (Drucke) steht; mit dem Scrollen taucht das Papier auf
      I.farP.copy(I.far);
      if (narrow && I.idx === 0) { const kk0 = st.kind === "b" && st.i === 0 ? smoother(win(st.q, .004, .045)) : 1; I.farP.set(2 + (I.farP.x - 2) * kk0, 6 + (I.farP.y - 6) * kk0); I.farS.set(2 + (I.farS.x - 2) * kk0, 6 + (I.farS.y - 6) * kk0); }
      // Uhr der Lettern: nach 6 s ist alles aufgestanden und jeder Abdruck geschlossen (danach rechnet das Modell nur, wenn sich b ändert)
      // Anzeige-b: bricht b beim Sprung aus der Karte um (Parzellen vorn bauen sich zurück), läuft es mit begrenztem Tempo nach
      let b = bOf(I, st);
      if (I.bShown === undefined || opts.still || !I.easing) { I.bShown = b; I.easing = false; }
      else {
        const stp = 1.3 * dtS, dlt = b - I.bShown;
        if (Math.abs(dlt) <= Math.max(1e-4, stp)) { I.bShown = b; I.easing = false; } else { I.bShown += Math.sign(dlt) * stp; I.easing = true; }
      }
      b = I.bShown;
      const tl = I.tStart === undefined ? 0 : Math.min(6, (now - I.tStart) / 1000);
      I.curB = b; I.curT = tl;
      I.M.update(b, tl);
      for (const m of I.bMats) { if (m.uniforms.uGB) m.uniforms.uGB.value = b; else m.uniforms.uB.value = b; }
      // def.linesFrom: Haarkanten der Teile erst ab diesem b (Startbild flach über Papierhöhe: sonst liegen alle Kanten als Linie auf dem Horizont)
      if (I.def.linesFrom !== undefined) I.lines.visible = b >= I.def.linesFrom;
      // Lage des Punktes auf dem Lauf der Szene (Szenenkoordinaten) für Bauteile, die mit ihm reisen (Gerwing: Lieferschein)
      if (I.route && I.tl) { const sI = st.kind === "b" && st.i === I.idx ? I.tl.sAt(st.q * (I.body.v1 - I.body.v0)) : (st.i > I.idx) ? I.route.len : 0; I.K.dotS = sI; I.K.dotL = I.route.at(sI, I.K.dotL || V()); }
      // Szenenweg t (vh) und Haltepunkte für Ereignisse der Szene (Eröffnung: Cursor, Posteingang, Statuspunkt); vor der Szene 0, danach ihre Länge
      if (I.tl && I.tl.hz) { I.K.szT = st.kind === "b" && st.i === I.idx ? st.q * (I.body.v1 - I.body.v0) : st.i > I.idx ? (rueckSz(I, st) ?? I.tl.T) : 0; I.K.hz = I.tl.hz; }
      for (const a of I.anims) a(b, time);
      I.group.updateMatrixWorld(true);
      const gfr = groupFrac(I, cw, ch);
      const haltRuhe = !opts.still && MAG.active && !MAG.moving && !TR && st.kind === "b";
      for (const pr of I.prints) {
        let o;
        if (pr.sched) o = pr.sched(b);
        else {
          o = pr.on < 0 ? 1 : sm((b - pr.on) / pr.fade);
          if (pr.off !== undefined) o *= 1 - sm((b - pr.off) / .03);
          if (pr.tOff !== undefined) o *= 1 - sm((tl - pr.tOff) / pr.tDur);
        }
        // Zeilen klappen auf (KLAPP): die Deckkraft des Zeitplans löst nur die Klappe aus; sichtbar wird der Druck über den Winkel der Zeilen (liegend unsichtbar), nicht über Einblenden
        if (pr.klapp && !pr.klapp.aus) {
          const k = pr.klapp, w = k.an ? k.an(b, tl) : (k.up ? o > KLAPP.aus : o > KLAPP.an);
          if (klappStep(pr, !!w, now, I)) { klappLaeuft = true; pr.mat.uniformsNeedUpdate = true; }
          o = k.up || k.aktiv ? 1 : 0;
        }
        // Text (nicht Bilder) nur ganz im Bild oder gar nicht; Decals mit Text (Kontaktkarten) tragen pr.textual
        if (o > .001 && isText(pr)) o *= textFactor(pr, cw, ch, pr.grp && gfr ? gfr.get(pr.grp).f : undefined, haltRuhe);
        // Dunst auch auf den Drucken; fremde Schrift nur von vorn (nie von hinten gelesen)
        if (o > .001) {
          _pp.setFromMatrixPosition(pr.mesh.matrixWorld);
          const dd = camera.position.distanceTo(_pp); o *= 1 - sm((dd - I.far.x) / Math.max(1, I.far.y - I.far.x));
          if (wI < 1 && o > .001 && ((pr.t && pr.t.rows) || pr.textual)) { _nn.set(0, 0, 1).transformDirection(pr.mesh.matrixWorld); _vv.copy(camera.position).sub(_pp).normalize(); o *= sm(_nn.dot(_vv) / .25); }
        }
        // Nie schlagartig: die Deckkraft folgt ihrem Ziel höchstens mit 1/FADE_T je Sekunde (jedes Ein- und Ausblenden dauert mindestens FADE_T,
        // auch wenn Fenster in b, Bildrand, Dunst oder Gruppe das Ziel springen lassen). Sprünge der Seite (Anker, Karte, Prüfstand: still) und
        // das erste Bild einer Szene setzen direkt.
        if (!opts.still && I.fadeReady && pr.oS !== undefined) { const mx = dtS / FADE_T; o = pr.oS + clamp(o - pr.oS, -mx, mx); }
        pr.oS = o;
        if (pr.mat.opacity !== o) pr.mat.opacity = o;
        pr.mesh.visible = o > .001;
      }
    }
    for (const I of visible) I.fadeReady = true;
    if (klappLaeuft) lastChange = now;
    // Haarkanten der Bögen (LineBasicMaterial, ohne eigenen Shader) folgen dem Dunst ihrer Szene
    for (const I of visible) for (const sh of I.sheets) { const e = sh.children[0]; if (e && e.material) { _pp.setFromMatrixPosition(sh.matrixWorld); e.material.opacity = (camera.position.y - I.O.y > 2.5 ? .32 : 0) * (1 - sm((camera.position.distanceTo(_pp) - I.farS.x) / Math.max(1, I.farS.y - I.farS.x))); } }
    updateThread(st);
    if (FLG) { const A = flugAnker(), v = st.sg.v0 + clamp(st.q, 0, 1) * (st.sg.v1 - st.sg.v0); FLG.bild(v, A && v > A.vT1 && dotAt(v, _flD) ? _flD : null, !!A && st.i <= 1); }          // Papierflieger (flug.js)
    for (const I of INST) if (I.posts && I.built) for (const f of I.posts) f(visible.has(I));
    state = st;
  }

  // ---------- Schatten ----------
  // Eine Tiefenkarte aus Richtung des Lichts (orthografisch), nur die Modelle der sichtbaren Szenen (Ebene 1 + Nummer der Szene, je Szene ein eigener Durchgang mit deren
  // Ausschnitt). Bereich: in der Karte der ganze Tisch (2048 px), sonst die Parzelle der Szene (im Übergang beide Parzellen) mit Rand (1024 px). Empfangen wird im
  // Papier-Shader auf waagerechten Flächen (weiche Probenmuster). Hochkant (Handy) ohne Schatten.
  const SM = { rt: null, size: 0, cam: null, mat: null, off: false, key: null };      // key: Zustand der letzten Schattenkarte (siehe shadowPass)
  const LIGHT_DIR = V(...PAL.light).normalize();
  function shadowPass(st) {
    const on = !SM.off && !narrow && aspect >= 1 && INST[0].built;
    if (!on) { U.smp.value.x = 0; SM.key = null; return; }
    let x0, x1, z0, z1;
    {
      const ids = st.kind === "t" ? [st.i - 1, st.i] : [st.i]; x0 = z0 = 1e9; x1 = z1 = -1e9;
      for (const i of ids) { const fp = INST[i].fp; x0 = Math.min(x0, fp[0] - 12); x1 = Math.max(x1, fp[1] + 12); z0 = Math.min(z0, fp[2] - 12); z1 = Math.max(z1, fp[3] + 12); }
    }
    const R = Math.hypot(x1 - x0, z1 - z0) / 2, size = R > 60 ? 2048 : 1024;
    if (!SM.rt || SM.size !== size) {
      if (SM.rt) { SM.rt.dispose(); if (SM.rt.depthTexture) SM.rt.depthTexture.dispose(); }
      const dt = new THREE.DepthTexture(size, size); dt.type = THREE.UnsignedIntType; dt.minFilter = dt.magFilter = THREE.NearestFilter;
      SM.rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: dt, depthBuffer: true, generateMipmaps: false }); SM.size = size;
      SM.cam = SM.cam || new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 600);
      SM.mat = SM.mat || new THREE.MeshDepthMaterial({ side: THREE.DoubleSide, colorWrite: false });
    }
    // Schattenkarte nur neu zeichnen, wenn sich etwas ändert, das Schatten wirft: das Modell einer Szene hängt allein von (Aufbau b, Zeit der Lettern) ab (I.M.update in applyState),
    // dazu Auswahl der sichtbaren Szenen, Ausschnitt/Größe der Karte und die Sichtbarkeit des Modells. Die Kamera geht nicht ein (Licht und Karte hängen nur an der Parzelle).
    let key = INST.length + "|" + size + "|" + x0 + "," + x1 + "," + z0 + "," + z1;
    for (const I of visible) key += "|" + I.idx + ":" + (I.mesh && I.mesh.visible ? 1 : 0) + ":" + I.curB + ":" + I.curT;
    const ctx = renderer.getContext();
    if (SM.key === key && SM.inst === INST && SM.ctx === ctx && !ctx.isContextLost() && U.sm.value === SM.rt.depthTexture) return;
    SM.key = key; SM.inst = INST; SM.ctx = ctx;
    const cam = SM.cam, ctr = V((x0 + x1) / 2, 0, (z0 + z1) / 2);
    cam.left = -R; cam.right = R; cam.top = R; cam.bottom = -R; cam.updateProjectionMatrix();
    cam.position.copy(ctr).addScaledVector(LIGHT_DIR, 300); cam.lookAt(ctr); cam.updateMatrixWorld(true);
    U.smm.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const ac = renderer.autoClear; renderer.autoClear = false;
    renderer.setRenderTarget(SM.rt); renderer.clear();
    scene.overrideMaterial = SM.mat;
    for (const I of visible) {
      if (!I.mesh || !I.mesh.visible) continue;
      SM.mat.clippingPlanes = I.shadowPlanes || null;
      cam.layers.set(1 + I.idx); renderer.render(scene, cam);
    }
    scene.overrideMaterial = null; renderer.setRenderTarget(null); renderer.autoClear = ac;
    U.sm.value = SM.rt.depthTexture; U.smp.value.set(1, 1 / size, PAL.shadowStrength, .3 / 599);
  }

  // ---------- Fortschritt, Scrollen, Knöpfe ----------
  const bar = document.getElementById("bar"), hint = document.getElementById("hint");
  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  let target = 0, p = 0, pVel = 0, hold = false;
  const SMOOTH_W = 4.2;                                                  // 1/s: Zeitkonstante der Feder rund 0,24 s, 90 % des Weges nach rund 0,9 s
  // Höchstgeschwindigkeit der Fahrt in Bildschirmhöhen je Sekunde: Mausrad und Wischen liefern je nach Kraft sehr unterschiedliche Sprünge;
  // langsames Scrollen bleibt eins zu eins, schnelles wird gedeckelt. Zum Ausprobieren: ?vmax=2 in der Adresse (0 = aus).
  const VMAX = (() => { const q = parseFloat(new URLSearchParams(location.search).get("vmax")); return isFinite(q) && q >= 0 ? q : 1.6; })();
  const DIREKT_WERTE = (typeof window !== "undefined" && window.FAHRT_DIREKT_WERTE) || { w: 10, vmax: .8, weit: 6, takt: 1 };       // direkt.html legt das Objekt an und verstellt es über Regler (wird je Bild gelesen)
  // w, vmax, weit, takt: Höchsttempo zwischen den Haltepunkten als Vielfaches des Tempos der normalen Seite (0 = aus); sonst:                              // Direktmodus: Rate des Nachlaufs (1/s; 90 % nach rund 0,23 s), Tempodeckel (Bildschirmhöhen je Sekunde), Abstand, ab dem der Deckel wächst (Bildschirmhöhen)
  let navFahrt = false, navZiel = 0;                                                   // Sprung über Navigation/Vor/Zurück: ohne Deckel
  // DIREKT, Grenze am Haltepunkt (Erik, 11.11.2026: „Die Scrollbewegung darf nicht über Haltepunkte hinaus gespeichert werden“):
  // Eine Bewegung aus Mausrad, Wischen oder Taste zählt höchstens bis zum nächsten echten Halt (nicht durch) in Scrollrichtung, gemessen von der Stelle, an der die Fahrt (p) steht; der Rest verfällt.
  // Das Ziel (target) ist daher nicht der Scrollstand, sondern ein mitgeführter Wert GR.eff: Er nimmt jede Scrollstrecke des Fensters (dy je Bild) auf und wird an der Grenze GR.lim abgeschnitten.
  // Die Bewegung dauert, bis das Fenster GR_RUHE ms still stand (und kein Finger aufliegt): solange bleibt die Grenze, Restschwung (Trackpad, iOS) startet also keinen neuen Abschnitt.
  // Erst in der Ruhe wird scrollY auf GR.eff gezogen (ein scrollTo ohne Schwung); bei Richtungswechsel gilt die Grenze neu von p aus. Keine Sperre: keine blockierten Ereignisse, Listener passiv.
  // Unbegrenzt bleiben: Bewegungen ohne Mausrad/Touch/Taste kurz davor (Scrollbalken, Pos1/Ende), Sprünge (jumpTo, scrollToP), der Sprung beim Laden, Szenen ohne Haltepunkte.
  const GR = { on: false, eff: 0, lim: null, dir: 0, y: scrollY, t: 0, in: -1e9, touch: false, vorl: false };       // vorl: die Grenze ist nur vorläufig (nächste Szene noch nicht gebaut, direktNachbar)
  const GR_EIN = 250, GR_RUHE = 180, GR_FINGER = 1200;                    // ms: Eingabe zählt als „kurz davor“; Stillstand beendet die Bewegung; ein still liegender Finger hält sie höchstens so lange
  // DIREKT: nächster echter Halt als p ab Fortschritt pp in Richtung dir (eps = Toleranz, „steht am Halt“); in der eigenen Szene, sonst in der unmittelbaren Nachbarszene.
  // null = keine Grenze (Seitenende, Szene ohne Haltepunkte). Ist die Nachbarszene noch nicht zu haben, gilt die Grenze des Aufbaus (pGrenze).
  function direktNachbar(pp, dir, eps) {
    const st = stateAt(pp), szenen = st.kind === "b" ? [st.i, st.i + dir] : [dir > 0 ? st.i : st.i - 1];
    for (const i of szenen) {
      const I = INST[i]; if (!I) return null;
      if (!I.built && !ensure(i)) { if (dir > 0) { GR.vorl = true; return pGrenze(); } return null; }       // nächste Szene noch nicht da: vorläufige Grenze an der Aufbaugrenze, kein Halt (direktZiel sucht je Bild neu)
      const H = I.cfg.halt ? haltSetup(I) : null; if (!H) return null;
      let q = null;
      for (let k = 0; k < H.N; k++) {
        if (istDurch(H, k)) continue;
        const e = (H.v0 + H.ru[k]) / TOTAL;
        if (dir > 0) { if (e > pp + eps) return e; } else if (e < pp - eps) q = e;       // ru wächst mit k: rückwärts gilt der letzte
      }
      if (q !== null) return q;
    }
    return null;
  }
  // DIREKT: Bewegung beenden und scrollY auf den gezählten Stand ziehen (auf ganze Pixel nach oben gerundet: am Halt liegt der Scrollweg nie vor der Ruhe); liefert das Ziel (p)
  function direktAbschluss(ms) {
    GR.on = false;
    const ye = Math.ceil(GR.eff * ms - 1e-6), y = clamp(scrollY, 0, ms);
    if (Math.abs(ye - y) > 1) scrollTo({ top: ye, behavior: "instant" });
    GR.y = clamp(scrollY, 0, ms);
    return clamp(ye / ms, 0, 1);
  }
  // DIREKT: Ziel des Fortschritts je Bild aus dem Scrollstand, mit der Grenze am nächsten Halt (siehe oben)
  function direktZiel(now) {
    const ms = maxScroll(), y = clamp(scrollY, 0, ms), dy = y - GR.y; GR.y = y;
    // Angekommen (Erik, 11.11.2026: „jetzt häng ich hier“): Steht die Fahrt an der Grenze und kommt weiter Eingabe, endet die Bewegung sofort, der Überschuss bis hierher verfällt, und die Eingabe
    // danach zählt als neue Bewegung bis zum nächsten Halt. Vorher endete eine Bewegung nur nach GR_RUHE ms Stillstand des Fensters: wer am Halt ohne Pause weiterscrollte (jede Raststufe des Mausrads
    // läuft im Browser einige hundert ms weich nach), blieb in derselben Bewegung und kam nie weiter. Ohne frische Eingabe (Restschwung nach dem Loslassen) bleibt es beim Ende in der Ruhe.
    // Vorläufige Grenze (die nächste Szene war noch nicht gebaut): kein Halt, hier steht kein Text. Die Bewegung endet dort nicht; je Bild neu suchen, sobald die Szene steht, gilt ihr erster Halt mit Text.
    if (GR.on && GR.vorl) { GR.vorl = false; GR.lim = null; GR.lim = direktNachbar(p, GR.dir, 3 / ms); }
    if (GR.on && !GR.vorl && GR.lim !== null && GR.eff === GR.lim && Math.abs(p - GR.lim) <= 3 / ms && (GR.touch || now - GR.in < GR_EIN)) return direktAbschluss(ms);
    if (dy !== 0) {
      if (!GR.on) {
        if (!(GR.touch || now - GR.in < GR_EIN)) return y / ms;           // kein Mausrad, Wischen oder Taste davor: Scrollbalken, Pos1/Ende, Anker bleiben unbegrenzt
        GR.on = true; GR.eff = clamp((y - dy) / ms, 0, 1); GR.dir = 0;
      }
      if (Math.sign(dy) !== GR.dir) { GR.dir = Math.sign(dy); GR.vorl = false; GR.lim = null; GR.lim = direktNachbar(p, GR.dir, 3 / ms); }       // Beginn und Richtungswechsel: Grenze neu von der Fahrt aus (wirft die Suche, gilt keine Grenze statt der alten)
      GR.t = now;
      GR.eff = clamp(GR.eff + dy / ms, 0, 1);
      if (GR.lim !== null) GR.eff = GR.dir > 0 ? Math.min(GR.eff, GR.lim) : Math.max(GR.eff, GR.lim);
    } else if (GR.on && now - GR.t > GR_RUHE && (!GR.touch || now - GR.in > GR_FINGER)) return direktAbschluss(ms);
    return GR.on ? GR.eff : y / ms;
  }
  // DIREKT, Magnet auf das Ende des Ereignisses (Erik, 12.11.2026: „die endpunkte von haltepunkten, also der moment wo alles eingeblendet ist, müssen ein wenig magnetisch sein. man kann derzeit an solchen
  // stellen stehen bleiben“; Beispiele Gestaltung, Halt plakat: Bild da, Kicker und Titel fehlen, oder Titel da, Satz fehlt). Bleibt der Scrollstand mitten im Ereignis eines Halts mit Text (zwischen Ankunft an
  // und Ruhe ru; Durchgangsmarken und Fahrten sind frei) länger als EM_RUHE ms still (kein Mausrad, Wischen, Taste, Scrollbalken), läuft das Ereignis von selbst zu Ende: das Ziel von p ist die Ruhe, p holt es
  // im Takt des Ereignisses ein (derselbe Deckel wie beim Scrollen, die Sekunden des Rezepts, am Ende weich), und der Scrollstand zieht mit (scrollTo je Bild auf p, ohne Rückkopplung: GR.y folgt). Hat die
  // Bewegung zuletzt zurückgeführt und liegt der Stand im ersten Teil des Ereignisses (unter EM_FRUEH), läuft es stattdessen zurück an den Anfang (an: das Ereignis ist noch nicht da). Jede neue Eingabe,
  // jeder Finger und jede Scrollbewegung außerhalb des eigenen Zugs bricht sofort ab; es gibt keine Sperre. Auf der normalen Seite (Magnetmodus) endet jede Fahrt der Uhr am Ende des Ereignisses (haltGoal, C).
  const EM = { on: false, goal: 0, y: 0, t0: 0, ys: -1, ts: 0, pp: 0, dir: 1 };
  const EM_RUHE = 200, EM_FRUEH = .15;
  function ereignisMagnet(now) {
    const ms = maxScroll(), y = scrollY;
    if (EM.on) {
      if (GR.in > EM.t0 || GR.touch || GR.on || Math.abs(y - EM.y) > 3) { EM.on = false; EM.ys = y; EM.ts = now; EM.pp = p; return null; }
      return EM.goal;
    }
    if (p !== EM.pp) { const d = p - EM.pp; if (Math.abs(d) > 1e-7) EM.dir = d > 0 ? 1 : -1; EM.pp = p; }
    if (EM.ys < 0 || Math.abs(y - EM.ys) > .5) { EM.ys = y; EM.ts = now; return null; }
    if (GR.on || GR.touch || now - GR.in < EM_RUHE || now - EM.ts < EM_RUHE || Math.abs(p * ms - y) > 3) return null;        // Bewegung läuft noch, oder p holt den Scrollstand noch ein
    const H = haltSzene(stateAt(p)); if (!H) return null;
    const t = p * TOTAL - H.v0;
    for (let j = 0; j < H.N; j++) {
      if (istDurch(H, j)) continue;
      const a = H.an[j], b = H.ru[j]; if (b - a < 1 || t <= a + .25 || t >= b - .25) continue;
      EM.goal = (H.v0 + (EM.dir < 0 && (t - a) / (b - a) < EM_FRUEH ? a : b)) / TOTAL; EM.on = true; EM.t0 = now; EM.y = y;
      return EM.goal;
    }
    return null;
  }
  // je Bild nach dem Schritt von p: der Scrollstand folgt p; am Ziel auf ganze Pixel nach oben (wie direktAbschluss: am Halt liegt der Scrollweg nie vor der Ruhe)
  function ereignisScroll(now) {
    const ms = maxScroll(), fertig = Math.abs(p - EM.goal) < 1e-9;
    scrollTo({ top: fertig ? Math.ceil(EM.goal * ms - 1e-6) : p * ms, behavior: "instant" });
    GR.y = EM.y = clamp(scrollY, 0, ms);
    if (fertig) { EM.on = false; EM.ys = EM.y; EM.ts = now; EM.pp = p; }
  }
  function jumpTo(pp, instant) {
    pp = clamp(pp, 0, 1);
    const st = stateAt(pp); ensure(st.i);
    // Sprung: frühere Szenen stehen schon fertig da (Lettern nach der Zeit eingeschlossen), die aktuelle auch, wenn p > 0
    for (const I of INST) if (I.built && (I.idx < st.i || (I.idx === st.i && pp > 0))) I.tStart = -1e9;
    target = p = pp; pVel = 0; hold = true; inPos = null; fling = 0; GST.queue = 0;
    magnetJump();
    scrollTo(0, pp * maxScroll()); wake();
    if (DIREKT) { GR.on = false; GR.in = -1e9; GR.y = clamp(scrollY, 0, maxScroll()); }       // DIREKT: gewollter Sprung, ohne Grenze
  }
  // Sprung beim Laden weit nach hinten: erst vorn malen, dann Szene für Szene bauen (zwischen den Schritten wird gemalt), dann springen; liegt das Ziel in der
  // Karte (ab Zoom-Beginn), erst bei Kontakt landen und die Kamera von dort zur Karte fahren lassen, nicht im ersten Bild alles auf einmal zeigen
  let initPhase = true, pendingJump = null;
  function jumpAny(pp, an) {
    const st = stateAt(clamp(pp, 0, 1)), neu = () => an && an.einstieg ? anchorP(an) + 1e-6 : an && an.halt ? anchorP(an) + 1e-6 : null;       // an: Anker, dessen Ziel erst nach dem Bauen der Szene feststeht (Einstieg, Halt)
    if (!initPhase || st.i <= 1 || INST[st.i].built) { if (an && ensure(st.i)) { const q = neu(); if (q !== null) pp = q; } jumpTo(pp); return; }
    pendingJump = pp; target = p = 0; pVel = 0; dbg("Sprung zu p=" + pp.toFixed(4) + " gestaffelt (Szene " + (st.i + 1) + ")");
    const step = () => {
      if (pendingJump === null) return;
      if (!INST[st.i].built) { build(INST.find(I => !I.built)); setTimeout(step, 30); return; }
      let pj = pendingJump; pendingJump = null; dbg("Szenen gebaut, springe"); const q = neu(); if (q !== null) pj = q;
      jumpTo(pj);
    };
    setTimeout(step, 400);
  }
  function applyHash() {
    const q = hashQ();
    const hp = q.get("p"), hs = q.get("s");
    if (hp !== null && hp !== "" && isFinite(+hp)) { jumpAny(+hp); return true; }
    if (hs) { const a = ANCH.find(a => a.name === hs); if (a) { jumpAny(anchorP(a) + 1e-6, a); return true; } }
    return false;
  }
  addEventListener("hashchange", () => { applyHash(); wake(); });
  addEventListener("scroll", () => { if (inPos !== null && Math.abs(scrollY - inPos) > 2) inPos = null; if (!hold && !DIREKT) target = clamp(scrollY / maxScroll(), 0, 1); wake(); }, { passive: true });       // DIREKT: das Ziel setzt die Bildschleife (direktZiel, mit Grenze am Halt)
  for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(ev, () => { hold = false; navFahrt = false; pendingJump = null; wake(); }, { passive: true });
  // ---------- Eingabe gleich machen (27.10.2026, Erik: „mal viel zu schnell, mal viel zu langsam“) ----------
  // Mausrad (Zeilen, Seiten, Pixel je Gerät verschieden), Trackpad (viele kleine Schritte mit Nachlauf) und Wischen (Schwung) liefern sehr unterschiedliche Wege je Geste.
  // Hier gehen sie durch eine Stelle (pushInput), die die echte Scrollposition setzt (Scrollleiste, Tastatur, Anker und Navigation bleiben nativ, kein Scroll-Lock):
  // - je Radereignis höchstens eine Raste (IN.notch Bildschirmhöhen), Zeilen und Seiten in Pixel umgerechnet; kleine Trackpad-Schritte eins zu eins
  // - Wischen: Finger eins zu eins, Schwung nach dem Loslassen gedeckelt (IN.fling Bildschirmhöhen/s) und weich abklingend (IN.flingT s)
  // - je Bild höchstens IN.frame Bildschirmhöhen, und das Ziel läuft der gezeigten Fahrt höchstens IN.lead Bildschirmhöhen voraus (der Rest der Geste verfällt):
  //   so endet die Fahrt kurz nach der Geste, statt sekundenlang mit VMAX nachzulaufen; schnelles Dauerscrollen fährt mit VMAX
  // Zum Ausprobieren: ?in_lead=1.2&in_notch=.12 … in der Adresse, ?in=aus schaltet die Angleichung ab.
  const IN = (() => { const o = { notch: .12, lead: 1.2, frame: .25, fling: 2.4, flingT: .32, touch: 1, release: 90 }, q = new URLSearchParams(location.search); for (const k of Object.keys(o)) { const v = parseFloat(q.get("in_" + k)); if (isFinite(v) && v >= 0) o[k] = v; } o.aus = q.get("in") === "aus" || DIREKT; return o; })();       // Direktmodus: natives Scrollen, keine Angleichung
  let inPos = null, inBudget = 0, inBudgetT = -1e9, fling = 0;
  function pushInput(dy) {
    hold = false; navFahrt = false; pendingJump = null;
    const H = innerHeight, ms = maxScroll(), now = performance.now();
    if (now - inBudgetT > 34) { inBudget = IN.frame * H; inBudgetT = now; }        // Schleife ruhte: neues Bildbudget
    dy = Math.sign(dy) * Math.min(Math.abs(dy), inBudget); inBudget -= Math.abs(dy);
    if (!dy) { wake(); return; }
    const base = inPos !== null ? inPos : scrollY, shown = p * ms, lim = IN.lead * H;
    let want = base + dy;
    if (dy > 0) want = Math.min(want, Math.max(base, shown + lim)); else want = Math.max(want, Math.min(base, shown - lim));
    want = clamp(want, 0, ms);
    inPos = want; if (Math.round(want) !== Math.round(scrollY)) scrollTo(0, want);
    wake();
  }
  // ---------- Ein Halt je Geste (Erik, 04.11.2026: schnelles Scrollen und Mehrfachklicks übersprangen Haltepunkte) ----------
  // Innerhalb einer Szene mit Haltepunkten (Magnet aktiv) ist jede Eingabe ein Schritt von Halt zu Halt: Die erste Eingabe einer Geste (über der kleinen Totzone) setzt das Ziel sofort auf den
  // nächsten Halt (Scrollweg und echte Scrollposition liegen dort, die Fahrt startet im selben Bild), der Rest der Geste verfällt. Eine Geste ist ein Strom von Eingaben ohne Pause von GST_GAP ms
  // (dazu gehören Trackpad-Nachlauf und Schwung nach dem Wischen); die Gegenrichtung beginnt sofort eine neue Geste. Kommt eine neue Geste oder ein Klick in Fahrtrichtung, solange die Fahrt noch
  // läuft, wird ein einziger Schritt vorgemerkt und beim Ankommen gestartet (weitere verfallen); in Gegenrichtung kehrt die Fahrt um. Ohne Magnet (Schiene, Austritt aus der Szene,
  // #magnet=aus) bleibt alles beim Alten: haltStep liefert dann false und die Eingabe läuft wie bisher durch pushInput.
  // Halteleiste (unten mittig über den Pfeilen): ein Punkt je Halt der Szene, der Halt, zu dem die Uhr unterwegs ist, in Rot; springt beim Start der Fahrt sofort aufs Ziel und pulst einmal
  const halteEl = document.getElementById("halte"), LEISTE = { n: 0, idx: -1, an: false };
  function leiste(on, N, idx) {
    if (!halteEl) return;
    if (!on) { if (LEISTE.an) { halteEl.classList.remove("an"); LEISTE.an = false; } return; }
    if (LEISTE.n !== N) { halteEl.innerHTML = "<i></i>".repeat(N); LEISTE.n = N; LEISTE.idx = -1; }
    if (!LEISTE.an) { halteEl.classList.add("an"); LEISTE.an = true; }
    if (idx === LEISTE.idx) return;
    const k = halteEl.children, alt = k[LEISTE.idx], neu = k[idx];
    if (alt) alt.classList.remove("on", "puls");
    if (neu) { neu.classList.add("on"); if (LEISTE.idx >= 0) { neu.classList.remove("puls"); void neu.offsetWidth; neu.classList.add("puls"); } }
    LEISTE.idx = idx; LEISTE.t = performance.now();
  }
  // Fortschrittsbalken (fortschritt.js, 10.11.2026): je Szene ein Abschnitt, gefüllt bis zum Halt, zu dem die Uhr unterwegs ist (vorwärts mit dem Anteil der Fahrt)
  const fsEl = document.getElementById("fortschritt"); let FS = null, fsKey = "", fsWert = "";
  function fortschrittStep() {
    if (!fsEl) return;
    const sz = INST.map(I => { const H = haltSetup(I), D = H ? H.D : I.cfg.halt && I.cfg.halt[narrow ? "n" : "d"]; return { name: I.name, label: I.cfg.short || I.cfg.label, n: D ? Math.max(1, D.stops.filter(q => !q.durch).length) : 1 }; });
    const key = sz.map(q => q.name + q.n).join("|");
    if (key !== fsKey) { fsKey = key; fsWert = ""; FS = fortschritt(fsEl, sz); }
    let H = null, g = -1, f = 1;
    if (TR) { H = TR.H; g = TR.j; f = TR.dir > 0 ? TR.e || 0 : 1; }
    else if (MAG.active && MAG.H) { H = MAG.H; g = MAG.goal; const fd = Math.sign(H.C[g] - MAG.c); f = fd > 0 ? fahrtAnteil({ H, g, fd }) : 1; }
    if (!H) { if (fsWert !== "aus") { fsWert = "aus"; FS.aus(false); } return; }
    let k = -1; for (let j = 0; j <= g && j < H.N; j++) if (!istDurch(H, j)) k++;
    const w = H.I.idx + ":" + Math.max(0, k) + ":" + f.toFixed(2);
    if (w !== fsWert) { if (fsWert === "aus" || fsWert === "") FS.aus(true); fsWert = w; FS.setze(H.I.idx, Math.max(0, k), istDurch(H, g) ? 1 : f); }
  }
  const GST = { dir: 0, acc: 0, last: -1e9, lastPx: 0, used: false, queue: 0, touch: false };
  const GST_NACH = 700, GST_GAP = 260, GST_DEAD = { wheel: 10, touch: 10, fling: 10, key: 0 };
  const gestLebt = now => now - GST.last < GST_GAP || fling !== 0 || GST.touch;
  // Lage der Uhr zum Ziel: g = Halt, zu dem sie unterwegs ist (oder steht), fly = unterwegs, fd = Richtung der Fahrt
  function haltPlan(dir) {
    if (KEIN_MAGNET || !MAG.active || !MAG.H) return null;
    const H = MAG.H, g = haltGoal(H, target * TOTAL - H.v0, MAG.dir), fly = Math.abs(MAG.c - H.C[g]) > 1e-3, fd = Math.sign(H.C[g] - MAG.c);
    return { H, g, fly, fd, same: fly && dir === fd, n: g + dir };
  }
  // Anteil der laufenden Fahrt zum Ziel (0 Abfahrt … 1 angekommen; im Ereignis nach der Ankunft 1): Vormerken nur im letzten Drittel
  function fahrtAnteil(q) {
    const H = q.H, g = q.g;
    if (q.fd > 0) { const a = g > 0 ? H.C[g - 1] : 0, b = cAnkunft(H, g); return MAG.c >= b ? 1 : clamp((MAG.c - a) / Math.max(1e-6, b - a), 0, 1); }
    const a = g < H.N - 1 ? H.C[g + 1] : H.C[g]; return clamp((a - MAG.c) / Math.max(1e-6, a - H.C[g]), 0, 1);
  }
  const VORMERKEN_AB = 2 / 3;
  function haltCan(dir) { if (TR) return true; const q = haltPlan(dir); return !!q && (q.fly || !!naechsterHalt(q.H, q.g, dir) || (dir > 0 && q.H.I.cfg.ende)); }
  // einen Halt weiter (dir 1) oder zurück (-1), auch über Szenengrenzen (Überflug); true = verbraucht (gestartet, vorgemerkt oder verworfen), false = nicht möglich
  // Während einer Fahrt wird jede Eingabe verworfen; in Fahrtrichtung wird höchstens ein Schritt vorgemerkt, und nur im letzten Drittel der Fahrt (Erik, 10.11.2026). Gegenrichtung kehrt um.
  function haltStep(dir) {
    if (TR) { if (dir === TR.dir && trAnteil(performance.now()) >= VORMERKEN_AB) GST.queue = dir; return true; }
    const q = haltPlan(dir); if (!q) return false;
    const { H } = q;
    if (q.same) { if (fahrtAnteil(q) >= VORMERKEN_AB) GST.queue = dir; return true; }
    GST.queue = 0;
    const nx = naechsterHalt(H, q.g, dir);
    if (!nx) return dir > 0 && H.I.cfg.ende ? true : false;              // nach dem Schluss: die Schleife beginnt am Startbild (schleife), dort geht es weiter
    if (nx.H !== H) return ueberflug("fahrt", nx.H, nx.j, dir);
    const y = clamp((H.v0 + H.ru[nx.j]) / TOTAL, 0, 1);
    MAG.dir = dir; target = y; MAG.prevTarget = y; hold = false; navFahrt = false; pendingJump = null; inPos = null;
    scrollTo({ top: y * maxScroll(), behavior: "instant" });
    leiste(true, H.N, nx.j);
    wake();
    return true;
  }
  // Eingabe der Art kind (Betrag px in Richtung dir); true = von der Magnetlogik verbraucht, false = normal weiter (pushInput)
  function gestIn(dir, px, kind, now, neu) {
    // Trägheit (Trackpad, Schwung): ein Ereignis nach kurzer Lücke, das kleiner ist als das letzte der Geste, gehört noch zum Nachlauf und löst keinen zweiten Schritt aus
    const nachlauf = !neu && dir === GST.dir && kind !== "key" && now - GST.last <= GST_NACH && px < GST.lastPx * .9;
    if (neu || dir !== GST.dir || (now - GST.last > GST_GAP && !nachlauf)) { GST.dir = dir; GST.acc = 0; GST.used = false; }
    GST.last = now; GST.lastPx = px;
    if (KEIN_MAGNET || !MAG.active) return false;
    if (GST.used) return true;
    GST.acc += px;
    if (GST.acc < GST_DEAD[kind]) return haltCan(dir);                  // Totzone: Zittern löst nichts aus
    if (haltStep(dir)) { GST.used = true; return true; }
    return false;
  }
  // Tastatur (Pfeile, Leertaste, Bild auf/ab): jeder Tastendruck (ohne Wiederholung) ist eine neue Geste, die Wiederholung bei gehaltener Taste verfällt
  const KEYDIR = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
  addEventListener("keydown", ev => {
    if (ev.defaultPrevented || ev.ctrlKey || ev.altKey || ev.metaKey || KEIN_MAGNET || !MAG.active) return;
    let dir = KEYDIR[ev.key] || (ev.key === " " || ev.code === "Space" ? (ev.shiftKey ? -1 : 1) : 0);
    if (!dir || (ev.shiftKey && ev.key !== " ")) return;
    const tg = ev.target;                                               // Eingabefelder behalten ihre Tasten; Leertaste auf einem Knopf oder Link bleibt dessen Klick (Pfeile und Bild auf/ab gelten weiter)
    if (tg && tg.closest && (tg.closest("input,textarea,select,[contenteditable]") || (dir && (ev.key === " " || ev.code === "Space") && tg.closest("a,button,summary,[role=button]")))) return;
    if (gestIn(dir, 1, "key", performance.now(), !ev.repeat)) ev.preventDefault();
  }, { passive: false });
  if (!IN.aus) {
    addEventListener("wheel", ev => {
      if (ev.ctrlKey || ev.defaultPrevented) return;                     // Zoomen (auch Trackpad-Spreizen) bleibt dem Browser
      let d = ev.deltaY * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? innerHeight : 1);
      if (!d) return;
      ev.preventDefault(); fling = 0;
      if (gestIn(Math.sign(d), Math.abs(d), "wheel", performance.now(), false)) return;
      pushInput(Math.sign(d) * Math.min(Math.abs(d), IN.notch * innerHeight));
    }, { passive: false });
    let tY = null, tX0 = 0, tY0 = 0, tT = 0, tV = 0, tDir = null;
    addEventListener("touchstart", ev => { fling = 0; GST.touch = true; GST.last = performance.now(); GST.dir = 0; GST.used = false; if (ev.touches.length !== 1) { tY = null; return; } const t = ev.touches[0]; tY = tY0 = t.clientY; tX0 = t.clientX; tT = performance.now(); tV = 0; tDir = null; }, { passive: true });
    addEventListener("touchmove", ev => {
      if (tY === null || ev.touches.length !== 1) return;
      const t = ev.touches[0];
      if (tDir === null) tDir = Math.abs(t.clientX - tX0) > 1.2 * Math.abs(t.clientY - tY0) + 2 ? "h" : "v";      // gleich beim ersten Schritt entscheiden (später lässt sich das native Scrollen nicht mehr abfangen)
      if (tDir !== "v") return;
      ev.preventDefault();
      const now = performance.now(), d = tY - t.clientY, dt = Math.max(4, now - tT);
      tV = tV * .5 + d / dt * 1000 * .5; tY = t.clientY; tT = now;
      if (d && gestIn(Math.sign(d), Math.abs(d), "touch", now, false)) return;
      pushInput(d * IN.touch);
    }, { passive: false });
    const tEnd = () => { if (tDir === "v" && performance.now() - tT < IN.release) { const c = IN.fling * innerHeight; fling = clamp(tV * IN.touch, -c, c); } tY = null; tDir = null; GST.touch = false; GST.last = performance.now(); wake(); };
    addEventListener("touchend", tEnd, { passive: true });
    addEventListener("touchcancel", () => { tY = null; tDir = null; fling = 0; GST.touch = false; }, { passive: true });
  }
  // DIREKT: Eingaben, die eine Bewegung mit Grenze am Halt eröffnen (GR.in = Zeit der letzten Eingabe, GR.touch = Finger liegt auf); nur lesend, passiv
  if (DIREKT) {
    addEventListener("wheel", ev => { if (!ev.ctrlKey) GR.in = performance.now(); }, { passive: true });
    addEventListener("touchstart", () => { GR.touch = true; GR.in = performance.now(); }, { passive: true });
    addEventListener("touchmove", () => { GR.in = performance.now(); }, { passive: true });
    const dEnde = () => { GR.touch = false; GR.in = performance.now(); wake(); };      // Schwung nach dem Loslassen gehört noch zur Bewegung
    addEventListener("touchend", dEnde, { passive: true });
    addEventListener("touchcancel", dEnde, { passive: true });
    addEventListener("keydown", ev => {
      if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
      if (ev.key === "Home" || ev.key === "End") { if (GR.on) direktAbschluss(maxScroll()); GR.in = -1e9; return; }      // Pos1/Ende: gewollter Sprung, unbegrenzt
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp" || ev.key === "PageDown" || ev.key === "PageUp" || ev.key === " " || ev.code === "Space") GR.in = performance.now();
    }, { passive: true });
  }
  // Schrittmodus (schritt.js, Testregler in direkt.html): je Bild liefert SCH.frame das Ziel von p aus der Fahrt zum nächsten Halt (null = aus, dann gilt der Direktmodus wie bisher); sync setzt die Grenze am Halt
  // und den Magneten zurück, damit der Scrollstand, den der Schrittmodus mitführt, nicht als Eingabe zählt
  const SCH = DIREKT ? schrittAnbinden({
    p: () => p, total: () => TOTAL, ms: maxScroll, INST: () => INST, stateAt, haltSetup, haltAt, haltCt, istDurch, ensure, wake: () => wake(),
    busy: () => pendingJump !== null || !startOffen,
    sync() { GR.on = false; GR.in = -1e9; GR.touch = false; GR.y = clamp(scrollY, 0, maxScroll()); EM.on = false; EM.ys = -1; }
  }) : null;
  // Vor/Zurück und Navigation: normales (weiches) Scrollen zum Ziel, kein Einrasten
  function scrollToP(pp) { hold = false; navFahrt = true; navZiel = clamp(pp, 0, 1); if (DIREKT) { GR.on = false; GR.in = -1e9; } scrollTo({ top: navZiel * maxScroll(), behavior: "smooth" }); }       // DIREKT: gewollter Sprung, ohne Grenze
  // Vor/Zurück gehen von Haltepunkt zu Haltepunkt (Erik, 04.11.2026), in Szenen ohne Haltepunkte weiter zum Szenenanfang. Ziel eines Haltepunkts: seine Ruhe
  // (v0 + ru), dort wählt der Magnet genau diesen Halt (haltGoal); Szenen mit Haltepunkten tragen keinen eigenen Szenenanker bei.
  function go(dir) {
    if (haltStep(dir)) return;                                          // in einer Szene mit Haltepunkten: genau ein Halt je Klick, ein weiterer Klick in Fahrtrichtung wird vorgemerkt
    const halte = [];
    for (const I of INST) { const H = haltSetup(I); if (H) for (let j = 0; j < H.N; j++) halte.push((H.v0 + H.ru[j]) / TOTAL); }
    const szenen = ANCH.filter(a => a.main && !(a.inst && haltSetup(a.inst))).map(anchorP).filter(v => v !== null);
    const list = [...halte, ...szenen].sort((a, b) => a - b);
    const now = target;
    let to = dir > 0 ? list.find(s => s > now + .0015) : [...list].reverse().find(s => s < now - .0015);
    if (to === undefined) to = dir > 0 ? 1 : 0;
    scrollToP(to);
  }
  const nx = document.getElementById("next"), pv = document.getElementById("prev");
  if (DIREKT) { if (nx) nx.style.display = "none"; if (pv) pv.style.display = "none"; }     // Direktmodus: die zwei Pfeilknöpfe gehören zur Haltepunkt-Steuerung (go -> haltStep), natives Scrollen genügt
  if (nx) nx.addEventListener("click", () => go(1));
  if (pv) pv.addEventListener("click", () => go(-1));
  addEventListener("click", ev => {
    const l = ev.target.closest && ev.target.closest("[data-scene]"); if (!l) return;
    const a = ANCH.find(a => a.name === l.dataset.scene); if (!a) return;
    ev.preventDefault();
    flugSprung(anchorP(a) + 1e-6, a);
  });
  // Sprung über Karte, Menü und Wortmarke (Erik, 04.11.2026: weiches Scrollen über die ganze Seite dauerte rund 8 s): kurz abblenden, sofort springen, aufblenden.
  // Bis der Sprungflug über die Speichen gebaut ist (konzept/netz/DREHBUCH-NETZ.md), ist das der schnelle Weg.
  function blendSprung(pp, an) {
    const c = canvas; c.style.transition = "opacity .16s ease-out"; c.style.opacity = "0";
    setTimeout(() => { jumpAny(pp, an); wake(); requestAnimationFrame(() => requestAnimationFrame(() => { c.style.opacity = ""; })); }, 170);
  }
  // Sprung zu einer Szene von außen (Klick auf den Menüpunkt, bevor die Ansicht bereit war)
  const zuSzene = name => { const a = ANCH.find(a => a.name === name); if (a) flugSprung(anchorP(a) + 1e-6, a); };

  // ---------- Klickbare Drucke (Kontaktwege) ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function linkAt(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    let best = null, bd = 1e9;
    for (const l of links3) {
      if (!l.I.built || !l.I.group.visible || !l.pr.mesh.visible || l.pr.mat.opacity < .6) continue;
      const h = ray.intersectObject(l.pr.mesh, false)[0];
      if (h && h.distance < bd) { bd = h.distance; best = l; }
    }
    return best;
  }
  canvas.addEventListener("pointermove", ev => { canvas.style.cursor = ev.pointerType === "mouse" && linkAt(ev) ? "pointer" : ""; });
  canvas.addEventListener("click", ev => {
    const l = linkAt(ev); if (!l || !l.href || l.href === "#") return;
    if (/^(https?:)/.test(l.href)) window.open(l.href, "_blank", "noopener"); else location.href = l.href;
  });

  // Pixeldichte: höchstens 1,5 (hochkant/Handy 1,25) statt der vollen Geräte-Dichte (bei 2 bis 3 wären es 4 bis 9 Mal so viele Pixel für Schatten, AO und SMAA);
  // lowRatio (gesetzt, wenn die Bildzeit in der Bewegung dauerhaft zu hoch liegt, siehe frame()) senkt weiter, nie unter 1 und nie unter 1,25 bei Dichte ab 1,25:
  // Schriftschärfe (12.11.2026, Erik: „fonts gestochen scharf“): unter 1 (früher 0,85 bei Dichte 1) wäre das ganze 3D-Bild, auch die Schrift der Drucke, aufgezogen und weich
  const pixelRatio = asp => { const dpr = devicePixelRatio || 1; return lowRatio ? (dpr >= 1.25 ? 1.25 : 1) : Math.min(dpr, asp < 1 ? 1.25 : 1.5); };
  function resize() {
    const w = VW(), h = VH();
    if (FORCE) Object.assign(canvas.style, { width: w + "px", height: h + "px", left: "50%", top: "0", transform: "translateX(-50%)", outline: "1px solid #999" });
    renderer.setPixelRatio(pixelRatio(w / h));
    renderer.setSize(w, h, false);
    if (post) post.resize(w, h, renderer.getPixelRatio());
    aspect = w / h;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    // Lesestellungen hängen von der Fenstergröße ab: Bahnen neu (Lage der Szenen bleibt). Nicht mehr alle Szenen in einem Zug: die Neuplanung läuft im Hintergrund (bgRun,
    // gleiche Rechnung, I.planAsp merkt, für welches Seitenverhältnis geplant wurde); am Handy löst schon das Ein- und Ausblenden der Adressleiste ein resize aus.
    fillStale = true; bgKick();
  }

  // ---------- Aufbau ----------
  function init() {
    for (const I of INST) if (I.built) { scene.remove(I.group); I.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    for (const pc of pieces) { scene.remove(pc.mesh); pc.g.dispose(); if (pc.sleeves) for (const sl of pc.sleeves) { scene.remove(sl.mesh); sl.mesh.geometry.dispose(); } }
    pieces.length = 0; links3.length = 0; CHUNKS.length = 0; LAYC = null;
    { const bs = document.getElementById("bildschirme"); if (bs) bs.textContent = ""; }                  // HTML der Bildschirme (bildschirm.js) gehört zu den alten Szenen
    if (fill) { scene.remove(fill.group); fill.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); fill = null; }
    if (table) { scene.remove(table.ground); table.ground.geometry.dispose(); table.mat.dispose(); table = null; }
    aspect = VW() / VH(); narrow = aspect < 1;
    if (BLATT_AN) bauBlatt();                                              // gefaltetes Blatt: Modell und Netz stehen vor den Szenen (Lage, Fluss und Boden fragen nach `blatt`); hochkant keines
    INST = SEQ.map((cfg, i) => newInstance(cfg, i));
    resize();
    makeSegments();
    ANCH = anchorsOf();
    BG.laden.clear(); BG.fehler.clear(); BG.need = 0; BG.cur = 0;
    // Der allererste Aufbau (normaler Einstieg am Anfang) läuft in Häppchen von höchstens 20 ms mit Pausen für Eingaben (startAufbau, unten), nicht in einem Zug: am Handy dauert er über eine Sekunde
    if (!ersterAufbau) { build(INST[0]); INST[0].tStart = performance.now(); }
    if (BG.ab) bgKick();
  }
  let ersterAufbau = START_FULL && !fq.get("sync0") && scrollY < innerHeight * .1;
  init();
  ersterAufbau = false;
  // Quaderstadt um und unter dem Blatt (stadt-welt.js, Erik, 13.11.2026, Test): nur mit #stadt=an (optional #n=5000) und gefaltetem Blatt; ohne den Schalter wird nichts importiert. Parzellen der Szenen aus dem Layout (I.fp ist erst nach dem Bau der Szene gesetzt)
  // #stadt=haus: statt der Stützen unter dem Blatt steht unter jeder Szene ein Haus (Dach auf der früheren Blatthöhe), das gefaltete Blatt (blattNetz.gr) wird ausgeblendet
  const stadtModus = fq.get("stadt") || "haus";                              // diese Kopie: Stadt mit Häusern ist der Normalfall, #stadt=aus schaltet ab, #stadt=an zeigt die Stadt ohne Häuser
  if (stadtModus === "an" || stadtModus === "haus") {
    if (WELT_SCHLICHT && blatt) import("./stadt-welt.js").then(m => m.stadtBauen({ THREE, scene, U, blatt, BLATT, modus: stadtModus, blattGr: blattNetz && blattNetz.gr, n: +fq.get("n") || 10000, y0: -.04 - BOGEN.h, wake: () => wake(), parzellen: layoutOf().isl.map(s => [s.C.x - s.R, s.C.x + s.R, s.C.z - s.R, s.C.z + s.R]) })).catch(e => console.warn("Stadt:", e));
    else console.info("Stadt: nur mit Welt schlicht und gefaltetem Blatt (direkt.html, Breitbild)");
  }
  const beiGroesse = () => {
    const n = VW() / VH() < 1;
    if (n !== narrow) { const keep = target; init(); jumpTo(keep); } else resize();
    if (hold && !DIREKT) scrollTo(0, target * maxScroll());           // Direktmodus: die Scrollposition wird nicht festgehalten
    wake();
  };
  addEventListener("resize", beiGroesse);
  // Die Scrollleiste erscheint erst, wenn die Seite ihre Länge hat, und löst kein resize aus: das Canvas wird dann schmaler, das Bild muss nachziehen (sonst wieder gestaucht, siehe VW)
  if (!FORCE && typeof ResizeObserver !== "undefined") new ResizeObserver(() => { if (Math.abs(VW() / VH() - aspect) > 1e-6) beiGroesse(); }).observe(canvas);
  if (!applyHash()) { target = p = clamp(scrollY / maxScroll(), 0, 1); pVel = 0; }
  initPhase = false;
  // übrige Szenen im Hintergrund nacheinander bauen, erst nach dem ersten Bild (das Startbild steht vorher)
  // ---------- Hintergrundaufbau ----------
  // Die Szenen nach der Eröffnung werden nicht mehr in einem Zug nach dem ersten Bild gebaut, sondern in kleinen Häppchen (Generator-Schritte, siehe buildG/planG) in der Leerlaufzeit
  // zwischen den Bildern (requestIdleCallback, Restzeit des Leerlaufs): ein Schritt läuft nur, wenn er nach seinen bisherigen Messwerten in die Restzeit passt; Schritte, die länger
  // sind als jede Leerlaufphase (über BG_SCHWER ms, z. B. Modulkörper einer Szene am Handy), laufen nur, wenn die Seite ruhig steht (kein Bild seit 400 ms); ein Schritt darf bis BG_UEBER ms über die Restzeit
  // hinausragen; leichtere Schritte laufen spätestens, wenn 4 s nichts vorangegangen ist.
  // Modul und Bilder der nächsten zwei Szenen werden dabei vorgeladen (opt.lade); steht ein Nutzer vor einer Szene, die noch fehlt (oder springt per Anker), baut bgRun dringend
  // ohne Budget (je Aufgabe höchstens 12 ms, dann Pause für Bilder), und die Kamera hält solange an der Grenze (pGrenze).
  const BG_UEBER = 6, BG_SCHWER = 18;                         // Schritte über BG_SCHWER ms (nach Messung auf diesem Gerät) laufen nur, wenn die Seite ruhig steht oder sie in die Restzeit passen
  const ruhig = (ms = 400) => performance.now() - lastChange > ms;
  const eingabeWartet = () => { try { return !!(navigator.scheduling && navigator.scheduling.isInputPending && navigator.scheduling.isInputPending()); } catch (e) { return false; } };
  function bgLade(cfg) {
    if (cfg.mod || BG.laden.has(cfg) || !opt.lade) return;
    BG.laden.add(cfg);
    opt.lade(cfg).then(() => { BG.laden.delete(cfg); bgKick(); wake(); }, e => { console.error("Szene konnte nicht geladen werden:", cfg.name, e && e.message); setTimeout(() => { BG.laden.delete(cfg); bgKick(); }, 4000); });
  }
  // #bau=sofort (Prüfwerkzeuge): alles dringend bauen, wie früher in einem Zug nach dem ersten Bild (in Häppchen von 12 ms)
  const BAU_SOFORT = fq.get("bau") === "sofort";
  function bgDringend() { return INST.some(I => (BAU_SOFORT || I.idx <= BG.need) && !I.built); }
  // nächste Arbeit: Szene bauen (in Reihenfolge), dann veraltete Planungen, dann die Füllung; null, wenn nichts zu tun ist oder aufs Laden gewartet wird
  function bgWork() {
    const n = INST.find(I => !I.built && !BG.fehler.has(I));
    if (n) {
      // vorladen: bei dringendem Bedarf alle Szenen bis zum Ziel, sonst die nächsten zwei
      const un = INST.filter(I => !I.built && !I.cfg.mod);
      for (const I of bgDringend() ? un.filter(q => BAU_SOFORT || q.idx <= BG.need) : un.slice(0, 2)) bgLade(I.cfg);
      if (!n.cfg.mod) return null;
      return { I: n, gen: () => n.gen || (n.gen = buildG(n)) };
    }
    const r = INST.find(I => I.built && I.planAsp !== aspect);
    if (r) return { I: r, gen: () => r.rgen || (r.rgen = planG(r)), replan: true };
    if (BG.cur < 1) return null;                                          // solange die Kamera in der Eröffnung ist, nichts hochladen: ihre Fahrten bleiben unberührt (Messung: Bilder von 50 bis 180 ms)
    const wm = INST.find(I => I.built && !I.warm && I.idx <= BG.cur + 2);
    if (wm) return { I: wm, gen: () => wm.wgen || (wm.wgen = warmG(wm)), warm: true, gpu: true };
    // die nächste Szene in voller Auflösung vorbereiten, sobald die Kamera ein gutes Stück in der aktuellen ist (der Wechsel von klein auf voll zeichnet alle Drucke neu und lädt sie hoch)
    const nx = INST[BG.cur + 1];
    if (nx && nx.built && nx.warm && !nx.warmFull && BG.q > .3 && BG.kind === "b") return { I: nx, gen: () => nx.vgen || (nx.vgen = warmVollG(nx)), warm: true, gpu: true };
    if (fillStale && INST.length && INST.every(I => I.built)) return { I: null, gen: () => BG.fgen || (BG.fgen = (function* () { yield "fuellung"; fillStale = false; BG.fgen = null; try { buildFiller(); } catch (e) { console.error("Füllung:", e); } })()) };
    return null;
  }
  // Texturen einer Szene hochladen (in Häppchen), bevor man sie erreicht: nur für die Szene der Kamera und die nächsten beiden (Speicher), danach wirkt lodStep/setScale für die volle Stufe
  function* warmG(I) {
    const lst = I.prints.filter(pr => pr.map && renderer.initTexture);
    for (let k = 0; k < lst.length; k++) { if (k % 3 === 0) yield "textur"; try { renderer.initTexture(lst[k].map); } catch (e) { /* kein Vorwärmen */ } }
    I.warm = true; I.wgen = null;
  }
  function* warmVollG(I) {
    for (let k = 0; k < I.prints.length; k++) { const pr = I.prints[k]; if (pr.mk && pr.sc !== 1) { yield "voll"; setScale(pr, 1, true, true); } }
    I.lodSmall = false; I.lodPos = undefined; I.warmFull = true; I.vgen = null;
  }
  function bgRun(dl, ausBild = false) {
    if (!ausBild) BG.on = false;
    if (document.hidden || !BG.ab) return;
    const t0 = performance.now(), dring = bgDringend();
    for (let n = 0; n < 500; n++) {
      const w = bgWork(); if (!w) return;
      if (ausBild && dring) return;                                       // dringend baut der Zeitgeber (bgKick), nicht die Bildpause

      // Hochladen von Texturen belastet den Grafikprozess über den Schritt hinaus (nach dem Aufruf arbeitet er noch 50 bis 300 ms und das nächste Bild steht still): nur wenn die Seite seit
      // 1,5 s ruhig steht, höchstens ein Schritt je Aufruf und mindestens 0,4 s Abstand (verteilt sich auf die Ruhephasen, z. B. die Haltepunkte der Eröffnung)
      if (w.gpu && !dring && (ausBild || !ruhig(1500) || performance.now() - BG.gpuT < 400)) break;
      const g = w.gen(), label = g.naechster || "start", dauer = performance.now() - t0;
      if (dring) { if (dauer > 12) { bgKick(); return; } }
      else {
        const rest = dl && dl.timeRemaining ? dl.timeRemaining() : 5 - dauer, e0 = BG.est[label], est = e0 === undefined ? 18 : e0.v * Math.pow(.85, (performance.now() - e0.t) / 1000);      // Schätzwert klingt mit der Zeit ab (ein einzelner kalter Lauf soll nicht dauerhaft sperren)
        if (eingabeWartet()) break;
        // passt in die Restzeit; oder ragt höchstens BG_UEBER ms darüber hinaus (das nächste Bild kommt dann spätestens nach rund 30 ms, nie über 33); oder die Seite steht ruhig
        const schwer = est > BG_SCHWER;
        if (!(est <= rest - 1) && !(rest >= 5 && est <= rest + BG_UEBER) && !(schwer && ruhig()) && !(!schwer && performance.now() - BG.since > 4000 && (!dl || dl.didTimeout))) break;
      }
      const ts = performance.now();
      let r;
      try { r = g.next(); } catch (e) { console.error("Aufbau " + (w.I && w.I.name) + ":", e); BG.fehler.add(w.I); if (w.I) { w.I.gen = null; w.I.rgen = null; w.I.bauend = false; } continue; }
      const d = performance.now() - ts;
      BG.est[label] = { v: Math.max(d, BG.est[label] ? BG.est[label].v * .85 : 0), t: performance.now() };
      BG.since = performance.now();
      if (w.gpu) { BG.gpuT = performance.now(); if (!r.done) g.naechster = r.value; break; }
      if (r.done) { if (w.replan) { w.I.rgen = null; } if (!w.warm && !ausBild) wake(); } else g.naechster = r.value;       // in der Bildpause läuft die Schleife schon: wake() würde ein zweites Bild anfordern und die Zeitbasis verschieben
    }
    if (!ausBild) bgKick();
  }
  // Bildpause: nach jedem gezeichneten Bild bleibt von der Bildzeit (60 Hz: 16,7 ms) oft noch etwas übrig; diese Restzeit (abzüglich 3 ms Reserve) nutzt der Hintergrundaufbau für Schritte,
  // die nach ihrer Messung hineinpassen. requestIdleCallback allein bekam während einer Bewegung kaum Zeit (Chrome vergibt Leerlauf nur nach Bildende bis zum nächsten Takt).
  function bgBildpause(tBild) {
    if (!BG.ab || document.hidden) return;
    const rest = Math.min(16, 1000 / 60) - (performance.now() - tBild) - 3;
    if (rest < 3) return;
    const ende = performance.now() + rest;
    bgRun({ timeRemaining: () => ende - performance.now(), didTimeout: false }, true);
  }
  // Welche Szenen der Besucher jetzt braucht (BG.need: bis dahin dringend bauen). Die Szene des Ziels und der Fahrt; im Direktmodus liegt das Ziel an der Aufbaugrenze (pGrenze) und zeigt nie in die
  // fehlende Szene, deshalb zählt dort auch der Stand der Fahrt. Neu (Erik, 12.11.2026, Direktmodus: „bleibt nach dem Verlassen der Eröffnung immer noch an einem Haltepunkt stehen“, leeres Papier am Ende
  // des Körpers der Eröffnung bei v 700): Wer den letzten Halt mit Text einer Szene erreicht hat, braucht die nächste Szene schon (sie baut während er liest, nicht erst im Leerlauf und nicht erst an der
  // Grenze), und wer an der Aufbaugrenze steht, braucht die erste fehlende.
  function bauBedarf(st) {
    let need = Math.max(st.i, stateAt(target).i);
    const k = INST.findIndex(X => !X.built);
    if (k >= 0 && (pGrenze() - p) * TOTAL < 3) need = Math.max(need, k);
    else if (st.kind === "b") {
      const H = haltSetup(INST[st.i]);
      if (H) { let L = -1; for (let j = 0; j < H.N; j++) if (!istDurch(H, j)) L = j; if (L >= 0 && p * TOTAL - H.v0 >= H.an[L] - 1e-6) need = Math.max(need, st.i + 1); }
    }
    return Math.min(need, INST.length - 1);
  }
  function bgKick() {
    if (BG.on || !BG.ab || document.hidden) return;
    BG.on = true;
    if (bgDringend()) setTimeout(() => bgRun(null), 0);
    else if (window.requestIdleCallback) requestIdleCallback(bgRun, { timeout: 1000 });
    else setTimeout(() => bgRun(null), 60);
  }

  // Zeichnen mit Nachbearbeitung (FX): Stufe voll am Desktop, leicht (nur Tonemapping + SMAA) hochkant/Handy und bei Software-Rendering, aus per Hash fx=aus.
  // Gelingt der Aufbau nicht, wird ohne Nachbearbeitung gezeichnet (wie bisher).
  // Randfarbe: misst alle 250 ms am fertigen Bild fünf Pixel knapp über dem unteren Rand (Median je Kanal; die rote Linie fällt als Ausreißer heraus) und setzt --rand für den
  // ruhigen Verlauf (.rand in index.html). readPixels direkt nach dem Zeichnen, solange das Standardbild noch gültig ist; schlägt es fehl, bleibt die letzte Farbe stehen.
  const randEl = document.getElementById("rand"), randPx = new Uint8Array(4); let randT = 0, randC = "";
  function randMessen() {
    const t = performance.now(); if (!randEl || t - randT < 250) return; randT = t;
    try {
      const gl = renderer.getContext(), w = gl.drawingBufferWidth, y = Math.max(1, Math.round(56 * renderer.getPixelRatio())), ch = [[], [], []];
      for (const f of [.07, .25, .5, .75, .93]) { gl.readPixels(Math.round(w * f), y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, randPx); for (let k = 0; k < 3; k++) ch[k].push(randPx[k]); }
      const c = ch.map(a => a.sort((p, q) => p - q)[2]), v = `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
      if (v !== randC) { randC = v; randEl.style.setProperty("--rand", v); }
      randEl.classList.add("an");
    } catch (e) { /* ohne Lesezugriff bleibt die voreingestellte Farbe */ }
  }
  function drawScene() { drawScene0(); randMessen(); }
  function drawScene0() {
    const m = fxMode();
    if (m !== "aus" && !fxFailed) {
      try { if (!post) post = makePost(renderer, scene, camera, VW(), VH(), renderer.getPixelRatio(), msaa()); post.draw(m); return; }
      catch (e) { console.error("Nachbearbeitung abgeschaltet:", e); fxFailed = true; post = null; renderer.setRenderTarget(null); }
    }
    renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(null); renderer.render(scene, camera);
  }
  // Schader vorab übersetzen: compileAsync stößt die Übersetzung an (KHR_parallel_shader_compile: der Treiber arbeitet parallel, der Hauptthread bleibt frei) und wird fertig, bevor man die
  // Szene erreicht; ohne das stand beim ersten Zeichnen einer Szene (und der Eröffnung) ein Bild von mehreren hundert Millisekunden still. Die Programme hängen vom Renderziel ab
  // (mit Nachbearbeitung zeichnet RenderPass in ein Renderziel), darum wird beim Anstoßen das der Nachbearbeitung gesetzt.
  function ensurePost() {
    if (post || fxFailed || fxMode() === "aus") return;
    try { post = makePost(renderer, scene, camera, VW(), VH(), renderer.getPixelRatio(), msaa()); }
    catch (e) { console.error("Nachbearbeitung abgeschaltet:", e); fxFailed = true; post = null; renderer.setRenderTarget(null); }
  }
  function vorkompilieren(I) {
    if (!renderer.compileAsync || fq.get("sync")) return Promise.resolve();
    try {
      ensurePost();
      const cur = renderer.getRenderTarget();
      renderer.setRenderTarget(post ? post.composer.readBuffer : null);
      // Gruppe der Szene und ihre Fadenstücke (Bänder, Hülsen: eigene Netze im Raum, nicht in der Gruppe), Punkt und Ring
      const ps = [renderer.compileAsync(I.group, camera, scene)];
      for (const pc of pieces) if (pc.i === I.idx) { ps.push(renderer.compileAsync(pc.mesh, camera, scene)); for (const sl of pc.sleeves || []) ps.push(renderer.compileAsync(sl.mesh, camera, scene)); }
      renderer.setRenderTarget(cur);
      return Promise.all(ps).catch(() => {});
    } catch (e) { return Promise.resolve(); }
  }
  let startOffen = false;                                          // erstes Bild erst, wenn die Schader der Eröffnung übersetzt sind (siehe unten, höchstens 2,5 s warten)
  let last = performance.now(), first = true;
  function frameStep(now) {
    const dtRoh = clamp((now - last) / 1000, 0, .25), dt = Math.min(.05, dtRoh); last = Math.max(last, now);        // rAF-Zeit kann vor dem letzten wake() liegen: nie rückwärts
    const p0 = p;
    // Eingabe: Bildbudget (IN.frame) erneuern, Schwung nach dem Wischen weiterführen
    inBudget = IN.frame * innerHeight; inBudgetT = now;
    if (fling) { const fy = fling * dtRoh; if (!gestIn(Math.sign(fy), Math.abs(fy), "fling", now, false)) pushInput(fy); fling *= Math.exp(-dtRoh / IN.flingT); if (Math.abs(fling) < .02 * innerHeight) fling = 0; }
    // Dargestellter Fortschritt folgt dem Scrollfortschritt wie eine kritisch gedämpfte Feder (Eigenfrequenz SMOOTH_W, bildratenunabhängig,
    // ohne Überschwingen aus der Ruhe): Mausrad-Sprünge und schnelles Wischen werden weich, Beschleunigung und Abbremsen sind stetig
    // Direktmodus: Scrollstand = Fortschritt, schon vor magnetStep (das daraus nur die Uhr der Haltepunkte rechnet); während des gestaffelten Sprungs beim Laden (pendingJump) bleibt p vorn
    // Etwas Weichheit (Erik, 11.11.2026): p läuft dem Scrollstand mit Rate DIREKT_WERTE.w nach, höchstens DIREKT_WERTE.vmax Bildschirmhöhen je Sekunde, und rastet unter der Schwelle auf den Scrollstand.
    // Liegt der Scrollstand weiter als DIREKT_WERTE.weit Bildschirmhöhen voraus (Scrollbalken gezogen, Ende-Taste), wächst der Deckel mit dem Abstand, damit die Fahrt nicht sekundenlang nachläuft.
    if (DIREKT) {
      const sz = pendingJump === null && SCH ? SCH.frame(now) : null;       // Schrittmodus (schritt.js): Ziel aus der Fahrt zum nächsten Halt, null = aus
      target = pendingJump !== null ? 0 : sz !== null ? sz : direktZiel(now); pVel = 0; navFahrt = false;       // Grenze am Halt: direktZiel (statt Scrollstand / maxScroll)
      if (pendingJump === null && sz === null) { const em = ereignisMagnet(now); if (em !== null) target = em; }       // Magnet auf das Ende des Ereignisses (siehe ereignisMagnet)
      const hD = innerHeight / maxScroll(), dD = target - p, aD = Math.abs(dD), W = DIREKT_WERTE;
      if (first || pendingJump !== null || aD < 1e-5 || (sz !== null && SCH.exakt)) p = target;       // Schrittmodus: p ist das Ziel der Fahrt, kein Nachlauf
      else {
        const weit = Math.max(1, aD / (W.weit * hD)), nach = 1 - Math.exp(-dtRoh * W.w);
        let schritt = Math.min(aD * nach, W.vmax * weit * hD * dtRoh);
        // Takt (Erik, 11.11.2026: die Linie zeichnet zu schnell): Zwischen den Haltepunkten liegt wenig Scrollweg auf viel Linie. Deshalb gilt dort zusätzlich ein Deckel in der Uhr der Haltepunkte:
        // Fahrt und Ereignis laufen höchstens W.takt-mal so schnell wie auf der normalen Seite (deren Sekunden: fahrten.sek, ereignis). Langsames Scrollen bleibt eins zu eins.
        const H = W.takt > 0 ? haltSzene(stateAt(p)) : null;
        if (H) {
          const t0 = p * TOTAL - H.v0, tA = haltAt(H, 0).t, tB = haltAt(H, H.C[H.N - 1]).t;
          if (t0 >= tA - 1e-9 && t0 <= tB + 1e-9) {
            const c0 = haltCt(H, t0), c1 = haltCt(H, clamp(target * TOTAL - H.v0, tA, tB));
            // Szenengrenze (Erik, 12.11.2026: „ich werd beim verlassen von szenen immernoch gebremst bevors weitergeht“): Die Fahrt zwischen dem letzten Halt mit Text und dem Ausgang (Marke durch) und die vom Eingang
            // zum ersten Halt mit Text trägt keinen Takt-Deckel, dort gilt allein das Höchsttempo W.vmax wie auf dem Fluss dazwischen. Der Deckel lief dort in Uhr-Sekunden der Fahrt (3 bis 4 s je Seite, mit der Kurve x² bzw. 1 − (1 − x)²
            // der Marke: Anfahren aus fast Stillstand, am Ausgang Auslauf gegen 0 und, weil p dem Ende der Strecke nur noch als Bruchteil des Rests näherkam, rund 1 s Stillstand) und vor dem ersten Halt kroch p mit 13 v/s.
            // Das Ereignis am Halt (Text, Aufbau) bleibt im Takt. Seite der Bewegung: bei c0 genau auf einer Nahtstelle zählt die Seite, in die sie läuft.
            const dirC = Math.sign(c1 - c0), sg = dirC ? haltAt(H, c0 + dirC * 1e-6) : null;
            // Dasselbe gilt für das Ereignis einer Durchgangsmarke (Halt rechner der Eröffnung: Statuspunkt blinkt, ohne Text): kein Takt-Deckel, kein Warten (Erik, 12.11.2026: Halte nur dort, wo Text steht)
            if (!(sg && ((sg.fahrt && fahrtDurch(H.D.stops, sg.j)) || (!sg.fahrt && istDurch(H, sg.j + 1))))) {
              const cN = c0 + dirC * Math.min(Math.abs(c1 - c0) * nach, W.takt * weit * dtRoh);
              const sT = Math.abs(haltAt(H, cN).t - t0) / TOTAL;
              if (sT > 1e-9) schritt = Math.min(schritt, sT);          // sT = 0: Ende der Haltepunkt-Strecke oder Uhr ohne Scrollweg, dort gilt nur der Deckel in Bildschirmhöhen
            }
          }
        }
        p += Math.sign(dD) * schritt;
      }
      if (EM.on) ereignisScroll(now);
    }
    const magA = magnetStep(dtRoh, now);       // Haltepunkte der Eröffnung führen p mit eigener Uhr, sonst die Feder auf dem Scrollweg
    if (!MAG.active) leiste(false);
    fortschrittStep();
    if (!DIREKT && !magA) {
      const x = p - target, ex = Math.exp(-SMOOTH_W * dt), tm = (pVel + SMOOTH_W * x) * dt;
      pVel = (pVel - SMOOTH_W * tm) * ex; p = clamp(target + (x + tm) * ex, 0, 1);
      if (Math.abs(target - p) < 1e-5 && Math.abs(pVel) < 1e-4) { p = target; pVel = 0; }
      const lim = VMAX * innerHeight / maxScroll() * dtRoh;   // echte Zeit: auch bei niedriger Bildrate gilt dasselbe Tempo
      if (VMAX > 0 && !navFahrt && dt > 0 && Math.abs(p - p0) > lim) { p = p0 + Math.sign(p - p0) * lim; pVel = (p - p0) / dt; }
      if (navFahrt && Math.abs(navZiel - p) < 1e-4) navFahrt = false;      // erst am Ziel (vorher: schon im ersten Bild, solange das weiche Scrollen noch nicht lief)
    }
    { const pg = pGrenze(); if (p > pg) { p = pg; pVel = 0; } }                // Modul der nächsten Szene noch nicht da: Kamera hält an der Grenze
    const st = stateAt(p);
    if (ratioPend && (p === p0 || imHaltefenster(p * TOTAL)) && !MAG.moving) { ratioPend = false; applyRatio(); }       // Pixeldichte erst im Stillstand oder im Haltefenster ändern
    kbSchritt(KB.budget); kbEin(p === p0);                                          // Kamerabahn zwischen den Halten aufbauen und einschalten (KB)
    const pkOk = PK_AUS || narrow ? true : pkFill(p * TOTAL);                       // Filmkamera: Tabelle weiterrechnen (pkFill)
    if (pkOk && DIREKT) kmFill(2);                                                  // Maß der Kamera für die Fahrtzeit des Schrittmodus
    { const need = bauBedarf(st); if (need !== BG.need || st.i !== BG.cur || st.kind !== BG.kind || (BG.q <= .3) !== (st.q <= .3)) { BG.need = need; BG.cur = st.i; BG.kind = st.kind; BG.q = st.q; if (BG.ab) bgKick(); } else BG.q = st.q; }
    magnetCamera(magA, st, dtRoh);
    hint && hint.classList.toggle("off", p > .004);
    document.body.classList.toggle("scrolled", (scrollY > innerHeight * .6 || p > INST[0].body.p1 * .1) && ausklang(st) < .5);
    if (bar) bar.style.width = (p * 100).toFixed(2) + "%";
    applyState(st, now);
    MAG.use = false;
    // Bewegt sich noch etwas? (Feder, Anzeige-b, Lettern-Uhr 6 s, Texturstufen) -> Schleife läuft weiter, sonst ruht sie nach SETTLE_MS
    if (MAG.moving || (DIREKT && (p !== p0 || p !== target || GR.on)) ||(!magA && (p !== p0 || p !== target || pVel !== 0)) || (magA && p !== p0) || INST.some(I => I.easing || I.lodPos !== undefined) || [...visible].some(I => I.tStart !== undefined && now - I.tStart < 6100)) lastChange = now;
    try { shadowPass(st); } catch (e) { console.error("Schatten abgeschaltet:", e); SM.off = true; U.smp.value.x = 0; scene.overrideMaterial = null; renderer.setRenderTarget(null); }
    drawScene();
    if (first) dbg("erster Frame gezeichnet");
    if (first) {
      first = false; opt.onFirstFrame && opt.onFirstFrame(); setTimeout(() => { BG.ab = true; BG.since = performance.now(); bgKick(); }, 250);
      // Das HTML-Vorbild geht mit dem ersten 3D-Frame hart weg (kein Überblenden: sonst stünden Vorbild und Marke gleichzeitig im Bild); die Marke steht dann schon fertig
      const vb = document.querySelector(".vorbild"); if (vb) { vb.style.transition = "none"; vb.classList.add("weg"); }
    }
  }
  // Renderschleife nur bei Bedarf: gezeichnet wird bei Scroll/Resize/Eingabe, laufender Bewegung (Feder, Lettern, Ein-/Ausblenden, Texturtausch) und danach noch
  // SETTLE_MS; in Ruhe steht die Schleife still (kein requestAnimationFrame, 0 Bilder). Einzige Daueranimation: der Puls des roten Punktes, nur solange er im Bild
  // steht, mit höchstens 33 Bildern/s im Schlag, sonst rund 15, und nur in den Phasen, in denen sich am Bild etwas ändert. Verstecktes Fenster: nichts. Das Bild selbst bleibt unverändert.
  // Puls: der Schlag (Punkt wächst, erste 12 % der Periode) mit bis zu 33 Bildern/s, der ausklingende Ring mit rund 15 Bildern/s (im Mittel gut 10 über die Periode)
  const SETTLE_MS = 1000, PULSE_MIN_MS = 30, PULSE_RING_MS = 66;
  let perfSum = 0, perfN = 0, perfT = -1e9;
  function applyRatio() { const w = VW(), h = VH(); renderer.setPixelRatio(pixelRatio(w / h)); renderer.setSize(w, h, false); if (post) post.resize(w, h, renderer.getPixelRatio()); }
  let frameErrors = 0, frameErrText = "", rafId = 0, inFrame = false, lastChange = performance.now(), lastDraw = -1e9;
  const pulseHide = t => ((t / 1000) % PULSE_T) / PULSE_T >= .7;       // Ring unsichtbar, Punkt in Ruhe: nichts ändert sich
  const pulseBeat = t => ((t / 1000) % PULSE_T) / PULSE_T < .12;
  function frame(now) {
    rafId = 0;
    if (document.hidden) return;
    const settled = now - lastChange >= SETTLE_MS;
    if (settled && !pulse.on) return;                                   // Ruhe: Schleife stoppt, wake() startet sie wieder
    // nur Puls: gedrosselt, und ohne Zeichnen, solange er in der unveränderten Ruhephase steht (letztes Bild lag schon darin)
    if (settled && (now - lastDraw < (pulseBeat(now) ? PULSE_MIN_MS : PULSE_RING_MS) || (pulseHide(now) && pulseHide(lastDraw)))) { rafId = requestAnimationFrame(frame); return; }
    // Bildzeit in der Bewegung (Abstand zweier Bilder bei laufender Fahrt, auch langsame): liegt der Mittelwert über 3 s Bewegung über 25 ms, sinkt die Pixeldichte einmalig (lowRatio)
    if (!settled) {
      if (now - perfT < 1000 && !lowRatio && fq.get("ratio") !== "fest" && INST.every(I => I.built)) {
        perfSum += now - perfT; perfN++;
        if (perfSum >= 3000) { if (perfSum / perfN > 25) { lowRatio = true; ratioPend = true; dbg("Bildzeit " + (perfSum / perfN).toFixed(1) + " ms: Pixeldichte wird gesenkt (im Stillstand)"); } perfSum = perfN = 0; }
      } else perfSum = perfN = 0;
      perfT = now;
    } else perfT = -1e9;
    lastDraw = now; inFrame = true;
    try { frameStep(now); }
    catch (e) {
      console.error(e); frameErrors++; lastChange = now;
      frameErrText = String(e && e.stack || e).slice(0, 600);
      if (first) { first = false; try { opt.onFirstFrame && opt.onFirstFrame(); } catch (e3) { /* nichts */ } setTimeout(() => { BG.ab = true; BG.since = performance.now(); bgKick(); }, 250); }
    }
    inFrame = false;
    bgBildpause(now);
    rafId = requestAnimationFrame(frame);
  }
  // während eines Bildes (Eingabe aus frameStep, z. B. Schwung) nur als Änderung vermerken: kein zweites rAF, die Zeitbasis (last) bleibt
  wake = () => { lastChange = performance.now(); if (startOffen && !rafId && !inFrame && !document.hidden) { last = performance.now(); rafId = requestAnimationFrame(frame); } };
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (rafId) cancelAnimationFrame(rafId); rafId = 0; } else { wake(); bgKick(); } });
  renderer.domElement.addEventListener("webglcontextrestored", () => wake());
  // Start: Szene 0 in Häppchen bauen (Pausen für Klicks und Scrollen), ihre Texturen hochladen und die Schader übersetzen lassen, dann erst das erste Bild (höchstens 2,5 s auf den Treiber warten)
  function startAufbau() {
    return new Promise(fertig => {
      const I = INST[0];
      const g = I.built ? null : (I.gen || (I.gen = buildG(I)));
      const weiter = () => {
        const t0 = performance.now();
        try { if (g) while (performance.now() - t0 < 20) { const r = g.next(); if (r.done) break; } } catch (e) { console.error("Aufbau Eröffnung:", e); document.documentElement.classList.add("nogl"); return fertig(); }
        if (!I.built) return setTimeout(weiter, 0);
        const w = warmG(I);
        const warm = () => { const t1 = performance.now(); while (performance.now() - t1 < 20) { if (w.next().done) return Promise.race([vorkompilieren(I), new Promise(r => setTimeout(r, 2500))]).then(fertig); } setTimeout(warm, 0); };
        warm();
      };
      weiter();
    });
  }
  startAufbau().then(() => { INST[0].tStart = performance.now(); startOffen = true; wake(); });

  // Prüfhilfe (nur Entwurf): Zustände ohne Atem setzen, Lesestellen und Abschnitte als p
  const api = {
    THREE, scene, camera, frameFrac, readingPose, stateAt, poseOf, bOf, ensure, zuSzene, bg: () => BG, renderer,
    labelAt: pp => { const st = stateAt(pp), I = INST[st.i]; if (st.kind === "b" && I.cfg.labels) { ensure(I.idx); let lb = I.cfg.label; for (const L of I.cfg.labels) { const ki = typeof L.ki === "function" ? L.ki(I.def) : L.ki, kk = I.def.keys[ki]; const an = kk && I.tl && I.tl.an.find(q => q.ki === ki); if (an && pp >= (I.body.v0 + an.h0) / TOTAL) lb = L.label; } return lb; } return I.cfg.label; },
    inst: () => INST, segs: () => SEGS, total: () => TOTAL, anchors: () => ANCH.map(a => ({ name: a.name, p: anchorP(a) })),
    setP(v) { jumpTo(v); },
    // Zustand bei p ohne Atem anwenden (für Rechnungen), liefert den Zustand
    at(v, now = 1e9, still = true) { const st = stateAt(v); for (const I of INST) if (I.built && I.idx <= st.i) I.tStart = -1e9; applyState(st, now, { still }); return st; },       // Lettern stehen (die Uhr der Lettern läuft über 6 s)
    state: () => state, p: () => p,
    // Lesestellen aller Szenen als p der ganzen Seite
    stops() {
      ensure(INST.length - 1);
      const out = [];
      // Lesestellen (Text) mit der Mitte ihres Haltefensters als p
      for (const I of INST) for (const a of I.tl.an) if (a.kind === "text" && a.h0 !== undefined) out.push({ scene: I.name, ki: a.ki, stop: a.stop, slow: false, p: (I.body.v0 + (a.h0 + a.h1) / 2) / TOTAL, b: a.b, hold: a.h1 - a.h0 });
      return out;
    },
    pieces: () => pieces, dotV: DOT_V,
    // aktueller Blickpunkt der Kamera (Messflug: Abstand Kamera–Blickpunkt)
    camTgt: () => _t,
    route: i => { const I = INST[i]; ensure(i); if (!I.route) return null; const R = I.route; return { pts: R.pts.map(p => [p.x, p.z]), len: R.len, st: (R.st || []).map(o => ({ p: o.p, s: o.s, d: o.d, how: o.how, c: o.stop.C.toArray() })), nodes: (R.nodes || []).map(n => n.p), obs: (R.obs || []).map(b => [b.min.x, b.max.x, b.min.z, b.max.z, b.max.y]), cell: I.cell, disc: I.disc, inL: I.inL, outL: I.outL, content: I.content, minR: R.minR.r, minAt: [R.pts[R.minR.at] ? R.pts[R.minR.at].x : 0, R.pts[R.minR.at] ? R.pts[R.minR.at].z : 0], tl: { T: I.tl.T, V0: I.tl.V0, Tpre: I.tl.Tpre, tDot0: I.tl.tDot0, bIn: I.tl.bIn, an: I.tl.an.map(a => ({ kind: a.kind, ki: a.ki, s: a.s, h0: a.h0, h1: a.h1, b: a.b })) } }; },
    chunk: i => CHUNKS[i] ? CHUNKS[i] : null,
    rail: () => ({ n: RAIL.n, v1: RAIL.v1, ms: RAIL.ms, w: RAIL_W }),
    eingabe: () => ({ fling, inPos, inBudget, target, p, pVel, IN }),
    fx: () => ({ modus: fxMode(), samples: post ? post.samples : null, ueberflug: TR ? { kind: TR.kind, ziel: TR.H.I.name + "/" + TR.H.D.stops[TR.j].name, dur: TR.dur } : null }),
    // Haltepunkte (Prüfhilfe): Zustand der Uhr, Auflösung der Zeitfenster
    // name (optional): Szene mit Haltepunkten; ohne Angabe die führende bzw. zuletzt führende Szene, sonst die erste mit Haltepunkten
    magnet: name => { const X = name ? INST.find(q => q.name === name) : (MAG.H && MAG.H.I) || INST.find(q => q.cfg.halt && q.built), H = X ? haltSetup(X) : null, mine = !!X && MAG.I === X;
      return { szene: X ? X.name : null, aktiv: MAG.active && mine, c: MAG.c, rate: MAG.rate, ziel: MAG.goal, dir: MAG.dir, st: MAG.st, an: H && H.an, ru: H && H.ru, C: H && H.C, D: H && H.D, cam: camera.position.toArray(), tgt: _t.toArray(), p, target, moving: MAG.moving }; },
    free(sceneName, camLocal, tgtLocal) { wake(); if (!sceneName) { FREE = null; return; } const I = INST.find(q => q.name === sceneName); FREE = { cam: V(...camLocal).applyMatrix4(I.M4), tgt: V(...tgtLocal).applyMatrix4(I.M4) }; },
    // Sollstellung der Kamera bei Scrollweg v (Direktmodus, ohne Dämpfung) und Lage des Punktes im Bild (NDC, Breite/Höhe -1 … 1); Prüfhilfe der Kamera-Regel „Punkt immer im Bild“
    pkInfo: v => { const o = { y: 0, p: 0 }, ok = pkOffset(v, o), i = Math.round(v); return { ok, y: o.y * 180 / PI, p: o.p * 180 / PI, offOk: PKT.offOk ? [...PKT.offOk].join("") : null, des: PKT.des ? [PKT.des[2 * i] * 180 / PI, PKT.des[2 * i + 1] * 180 / PI] : null, rq: PKT.rq ? [PKT.rq[2 * i] * 180 / PI, PKT.rq[2 * i + 1] * 180 / PI] : null }; },
    kbInfo: v => { const c0 = V(), t0 = V(), c1 = V(), t1 = V(), f = V(); sollKameraRoh0(v, c0, t0); const ok = bahnAt(v, c1, t1); const g = (c, t) => { f.subVectors(t, c); return [+(yawOf(f) * 180 / PI).toFixed(1), +(pitchOf(f) * 180 / PI).toFixed(1)]; }; return { roh: g(c0, t0), glatt: ok ? g(c1, t1) : null, c0: c0.toArray(), c1: ok ? c1.toArray() : null }; },
    kb: () => ({ ready: KB.ready, pend: KB.pend, n: KB.iv ? KB.iv.length : 0, km: KM.ok }), kamMass,
    pkAlle: neu => { if (neu && PKT.ok) { PKT.ok.fill(0); PKT.offOk.fill(0); } const t0 = performance.now(), ok = pkFill(0, true); return { ok, ms: performance.now() - t0, bloecke: PKT.offOk.length - 1 }; },
    kamPunkt: v => { v = clamp(v, 0, TOTAL); const c = V(), t = V(); sollKamera(v, c, t); const D = V(), d = dotAt(v, D); if (!d) return { c: c.toArray(), t: t.toArray() }; const q = punktNdc(c, t, D); return { c: c.toArray(), t: t.toArray(), d: D.toArray(), vis: d.vis, kind: d.kind, nx: q.x, ny: q.y, z: q.z }; },
    dot: v => { const D = V(), d = dotAt(clamp(v, 0, TOTAL), D); return d ? { p: D.toArray(), vis: d.vis, kind: d.kind } : null; },
    // Bezugspunkt der Kamera-Stützstellen (wie dot, in der Eröffnung vor dem Statuspunkt der Anfang des Laufs am Statuspunkt)
    camRef: v => { const D = V(), d = dotAt(clamp(v, 0, TOTAL), D); if (!d) return null; if (d.kind === "b" && d.I.cfg.keyed && d.t < d.I.tl.tDot0) d.I.route.at(d.I.tl.sRef || 0, D).applyMatrix4(d.I.M4); return { p: D.toArray(), vis: d.vis, kind: d.kind }; },
    lay: () => { const L = layoutOf(); return { isl: L.isl.map(q => ({ C: q.C.toArray(), yaw: q.yaw, R: q.R, door: q.door, E: q.E.toArray(), X: q.X.toArray() })), rivers: L.rivers.map(r => r ? r.len : 0) }; },
    // Anordnung und Karte (Prüfung): Bahn, Parzellen, Tisch, Kartenstellung, Segment der Karte
    layout: () => INST.map(I => ({ name: I.name, rot: Math.round(I.rot * 180 / PI), O: I.O.toArray(), fp: I.fp, cell: I.cell, content: I.content })),
    cards: () => INST.map(I => { const c = cardCorners(I); return [Math.min(...c.map(v => v.x)), Math.max(...c.map(v => v.x)), Math.min(...c.map(v => v.z)), Math.max(...c.map(v => v.z))]; }),
    table: () => tableRect(),
    // Direktmodus (Anzeige unter den Testreglern in direkt.html): Scrollstand, Ziel, Fahrt, Grenze am Halt, Bildfehler
    direkt: () => ({ scroll: clamp(scrollY / maxScroll(), 0, 1), ziel: target, fahrt: p, zaehlt: GR.on, grenze: GR.on ? GR.lim : null, fehler: frameErrors, fehlerText: frameErrText })
  };
  window.__seite = api;
  api.flug = () => flugAnker() ? { vX: FLA.vX, vT0: FLA.vT0, vT1: FLA.vT1, vW: FLA.vW, len: FLA.R.len, einstellungen: FLG.einstellungen() } : null;          // Film (flug.js): Anker und Einstellungen, zum Nachsehen
  window.FAHRT_KAMERA = { mass: kamMass, film: v => flugAnker() ? FLG.zeit(v) : 0 };                  // Maß der fertigen Kamera je Scrollweg (Welteinheiten und Grad je vh) für die Fahrtzeit des Schrittmodus (schritt.js)
  return api;
}
