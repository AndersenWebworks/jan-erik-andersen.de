// flieger.js — alles, was rot ist oder fliegt: Papierflieger, das Blatt, das sich zu ihm faltet, die rote Linie als Band, der rote Punkt, der Schattenfleck.
// Maße des Fliegers wie in entwurf-2026-11-rohschnitt (Nase in +z, Länge 1,62, Spannweite 1,1).
import * as THREE from "three";
import { PAL, farbe, dingMat } from "./welt.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ROT = () => new THREE.MeshBasicMaterial({ color: farbe(PAL.rot), side: THREE.DoubleSide });
const tinteLinie = () => new THREE.LineBasicMaterial({ color: farbe(PAL.kante), transparent: true, opacity: .8 });

// ---------- Band: Linie mit fester Breite in Bildpunkten, der Kamera zugewandt ----------
export class Band {
  constructor(max = 700) {
    this.max = max; this.pos = new Float32Array(max * 6);
    const idx = []; for (let i = 0; i < max - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, ROT()); this.mesh.frustumCulled = false; this.mesh.visible = false;
  }
  // punkte: Vector3 in der Welt; breite(i, n): Breite in Bildpunkten; hoehe: Bildhöhe in Bildpunkten; vor: Versatz zur Kamera (gegen Flimmern auf Flächen)
  setze(punkte, cam, hoehe, breite, vor = .02) {
    const n = Math.min(punkte.length, this.max); if (n < 2) { this.mesh.visible = false; return; }
    const proPx = 2 * Math.tan(cam.fov * Math.PI / 360) / hoehe, T = V(), S = V(), Z = V(), P = V();
    for (let i = 0; i < n; i++) {
      T.subVectors(punkte[Math.min(i + 1, n - 1)], punkte[Math.max(i - 1, 0)]);
      Z.subVectors(cam.position, punkte[i]); const d = Z.length(); Z.divideScalar(d || 1);
      S.crossVectors(T, Z); if (S.lengthSq() < 1e-12) S.set(1, 0, 0); S.normalize().multiplyScalar(.5 * breite(i, n) * proPx * d);
      P.copy(punkte[i]).addScaledVector(Z, vor);
      this.pos.set([P.x + S.x, P.y + S.y, P.z + S.z, P.x - S.x, P.y - S.y, P.z - S.z], i * 6);
    }
    const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.setDrawRange(0, (n - 1) * 6); this.mesh.visible = true;
  }
  aus() { this.mesh.visible = false; }
}

// ---------- Strich: fester Verlauf aus Eckpunkten, Ecken gerundet, nach Länge abrufbar ----------
export class Strich {
  constructor(ecken, radius = .09, schritt = .05) {
    const e = ecken.map(p => V(...p)), roh = [e[0].clone()];
    for (let i = 1; i < e.length - 1; i++) {
      const a = e[i - 1], b = e[i], c = e[i + 1], r = Math.min(radius, a.distanceTo(b) / 2, b.distanceTo(c) / 2);
      const p0 = b.clone().add(a.clone().sub(b).setLength(r)), p1 = b.clone().add(c.clone().sub(b).setLength(r));
      for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; roh.push(V(0, 0, 0).addScaledVector(p0, u * u).addScaledVector(b, 2 * u * t).addScaledVector(p1, t * t)); }
    }
    roh.push(e[e.length - 1].clone());
    this.p = [roh[0]]; this.s = [0];                       // gleichmäßig nach Länge abgetastet
    for (let i = 1; i < roh.length; i++) {
      const a = roh[i - 1], b = roh[i], d = a.distanceTo(b), n = Math.max(1, Math.ceil(d / schritt));
      for (let k = 1; k <= n; k++) { this.p.push(a.clone().lerp(b, k / n)); this.s.push(this.s[this.s.length - 1] + d / n); }
    }
    this.laenge = this.s[this.s.length - 1];
  }
  // Punkte von 0 bis zum Anteil p (0 … 1), der letzte liegt genau auf p
  bis(p) {
    const ziel = Math.max(0, Math.min(1, p)) * this.laenge, out = [];
    for (let i = 0; i < this.p.length; i++) {
      if (this.s[i] <= ziel) { out.push(this.p[i]); continue; }
      const a = this.p[i - 1], t = (ziel - this.s[i - 1]) / (this.s[i] - this.s[i - 1]); if (t > 1e-4) out.push(a.clone().lerp(this.p[i], t)); break;
    }
    return out;
  }
}

// ---------- Punkt: rote Scheibe, der Kamera zugewandt, mit Mindestgröße im Bild ----------
export class Punkt {
  constructor() { this.mesh = new THREE.Mesh(new THREE.CircleGeometry(1, 28), ROT()); this.mesh.frustumCulled = false; this.mesh.visible = false; }
  setze(ort, cam, hoehe, radius, minPx) {
    const d = cam.position.distanceTo(ort), proPx = 2 * Math.tan(cam.fov * Math.PI / 360) / hoehe, r = Math.max(radius, minPx * proPx * d);
    this.mesh.position.copy(ort).addScaledVector(V().subVectors(cam.position, ort).normalize(), .04);
    this.mesh.quaternion.copy(cam.quaternion); this.mesh.scale.setScalar(r); this.mesh.visible = true;
  }
  aus() { this.mesh.visible = false; }
}

// ---------- Papierflieger. form(m): 0 = flach gefaltetes Dreieck, 1 = fertiger Flieger ----------
const FL = { N: [0, 0, .9], C: [0, 0, -.7], L: [.55, .13, -.72], R: [-.55, .13, -.72], K0: [0, -.24, -.55], K1: [0, -.02, -.72] };
export class Flieger {
  constructor() {
    this.gruppe = new THREE.Group(); this.gruppe.visible = false;
    this.pos = new Float32Array(36); this.lin = new Float32Array(42);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    this.mesh = new THREE.Mesh(g, dingMat(PAL.papier, { kante: false, beidseitig: true })); this.mesh.frustumCulled = false;
    const gl = new THREE.BufferGeometry(); gl.setAttribute("position", new THREE.BufferAttribute(this.lin, 3));
    this.linien = new THREE.LineSegments(gl, tinteLinie()); this.linien.frustumCulled = false;
    this.gruppe.add(this.mesh, this.linien); this.form(1);
  }
  form(m) {
    const p = {}; for (const k in FL) p[k] = [FL[k][0], FL[k][1] * m, FL[k][2]];
    const tri = [p.N, p.L, p.C, p.N, p.C, p.R, p.N, p.K1, p.K0, p.N, p.K0, p.K1], lin = [p.N, p.L, p.L, p.C, p.N, p.C, p.N, p.R, p.R, p.C, p.N, p.K0, p.K0, p.K1];
    tri.forEach((v, i) => this.pos.set(v, i * 3)); lin.forEach((v, i) => this.lin.set(v, i * 3));
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); this.linien.geometry.attributes.position.needsUpdate = true;
  }
  // ort: Mitte in der Welt, richtung: Flugrichtung, gross: Maßstab, roll: Schräglage in Bogenmaß
  stelle(ort, richtung, gross = 1, roll = 0) {
    const z = richtung.clone().normalize(), x = V().crossVectors(V(0, 1, 0), z); if (x.lengthSq() < 1e-8) x.set(1, 0, 0); x.normalize();
    const y = V().crossVectors(z, x), c = Math.cos(roll), s = Math.sin(roll);
    const x2 = x.clone().multiplyScalar(c).addScaledVector(y, s), y2 = y.clone().multiplyScalar(c).addScaledVector(x, -s);
    this.gruppe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x2, y2, z));
    this.gruppe.position.copy(ort); this.gruppe.scale.setScalar(gross); this.gruppe.visible = true; this.gruppe.updateMatrixWorld(true);
  }
  nase() { return V(0, 0, .9).applyMatrix4(this.gruppe.matrixWorld); }
  aus() { this.gruppe.visible = false; }
}

// ---------- Blatt, das sich zum Flieger faltet. falte(f): 0 = glattes Blatt (1,1 × 1,62) … 1 = flach gefaltetes Dreieck (danach übernimmt Flieger.form) ----------
// Oberseite trägt das Bild (Antworttext: Zeilen laufen längs z, oben ist +x), Unterseite ist leeres Papier.
const BL = { N: [0, .9], L: [.55, -.72], R: [-.55, -.72], SL: [.55, .183], SR: [-.55, .183], CL: [.55, .9], CR: [-.55, .9] };
const FS_BLATT = `
  uniform sampler2D map; uniform vec3 uL; uniform vec3 uPapier; varying vec2 vUv; varying vec3 vN;
  void main() {
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    vec3 c = gl_FrontFacing ? texture2D(map, vUv).rgb : uPapier;
    c *= mix(vec3(.80, .87, .97), vec3(1.0), smoothstep(-.35, .75, dot(n, uL)));
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;
export class Blatt {
  constructor(map) {
    this.gruppe = new THREE.Group(); this.gruppe.visible = false;
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, fragmentShader: FS_BLATT,
      vertexShader: "varying vec2 vUv; varying vec3 vN; void main() { vUv = uv; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      uniforms: { map: { value: map }, uL: { value: V(...PAL.lichtRichtung).normalize() }, uPapier: { value: farbe(PAL.papier) } }
    });
    const lm = tinteLinie();
    const teil = (a, b, c) => {                                  // Dreieck, Koordinaten ab der Nase N
      const pts = [a, b, c].map(k => BL[k]), pos = [], uv = [];
      for (const q of pts) { pos.push(q[0], 0, q[1] - .9); uv.push((q[1] + .72) / 1.62, (q[0] + .55) / 1.1); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
      const gr = new THREE.Group(); gr.add(new THREE.Mesh(g, mat));
      gr.add(new THREE.LineLoop(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), lm));
      return gr;
    };
    const achse = (a, b) => V(BL[b][0] - BL[a][0], 0, BL[b][1] - BL[a][1]).normalize();
    const kern = new THREE.Group(); kern.position.set(0, 0, .9); this.gruppe.add(kern);
    this.t0 = teil("N", "L", "R"); kern.add(this.t0);
    this.f2l = teil("N", "SL", "L"); this.f1l = teil("N", "CL", "SL"); this.f2l.add(this.f1l); kern.add(this.f2l);
    this.f2r = teil("N", "R", "SR"); this.f1r = teil("N", "SR", "CR"); this.f2r.add(this.f1r); kern.add(this.f2r);
    this.a = { f1l: achse("N", "SL"), f2l: achse("N", "L"), f1r: achse("N", "SR"), f2r: achse("N", "R") };
  }
  falte(f) {
    const w = (v, a, b) => { const x = Math.max(0, Math.min(1, (v - a) / (b - a))); return x * x * (3 - 2 * x); }, G = Math.PI / 180;
    this.f1l.quaternion.setFromAxisAngle(this.a.f1l, -178 * G * w(f, 0, .36));
    this.f1r.quaternion.setFromAxisAngle(this.a.f1r, 178 * G * w(f, .1, .46));
    this.f2l.quaternion.setFromAxisAngle(this.a.f2l, -177 * G * w(f, .5, .9));
    this.f2r.quaternion.setFromAxisAngle(this.a.f2r, 176 * G * w(f, .6, 1));
  }
  aus() { this.gruppe.visible = false; }
}

// ---------- Schattenfleck unter dem Flieger (nur im Raum, weich, im Blau) ----------
export function schattenfleck() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(120,155,205,.5)"); g.addColorStop(1, "rgba(120,155,205,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.visible = false; return m;
}
