// Die Modelle dieses Ordners. Jede Funktion in MODELLE bekommt { hoch } (Hochformat beim Aufstellen) und liefert
//   { gruppe, falten(p), zeit?(sek), frei?() }
// falten(p) ist eine reine Funktion von p (0 = flaches Schnittmuster, 1 = steht). zeit(sek) darf ein Modell zusätzlich anbieten, wenn es
// Zeit braucht (Lettern, Statuspunkt); fahrt.js ruft sie für alle Modelle, die sie haben, gleich auf. frei() gibt Speicher frei.
// eroeffnung: Faltkern aus entwurf-2026-11/bogen über faltmodell.js (Szene eroeffnung.js, bereinigte Kopie von c-entwurf.js).
// palette ist aus dem Probestück (neu und schlank geschrieben, nicht kopiert):
//   Palette mit Steinstapel (Läuferverband über der Palette): gerwing/gerwing.js (stackFace)
//   Einrasten mech(): bogen/falt.js; Papier-Schattierung mit flachen Normalen: kern.js (paper)
// Nicht übernommen (Palette): kern.js (Zeitfenster, Beats, Bahn), Netzanimation über b, Kabel, Statuspunkt, Text auf Flächen.
import * as THREE from 'three';
import { faltmodell } from './faltmodell.js';
import eroeffnung from './eroeffnung.js';

export const PAPIER = '#fbfaf7', TINTE = '#303033', ROT = '#d40235';
export const NEBEL = [18, 60];   // Dunst im Papierton: ab 18 Einheiten Abstand, bei 60 ganz Papier

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const win = (p, a, d) => clamp((p - a) / d, 0, 1);
const sm5 = x => x * x * x * (x * (x * 6 - 15) + 10);
// Einrasten: anfahren, abbremsen, kurz über den Anschlag, zurück
function mech(x, over = .05) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x < .74) return (1 + over) * sm5(x / .74);
  const t = (x - .74) / .26;
  return 1 + over * Math.cos(t * Math.PI * 2.5) * (1 - t) * (1 - t);
}

// ---------- Material ----------
const VERT = `
  varying vec3 vW; varying float vD;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    vec4 mv = viewMatrix * wp;
    vD = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
// flache Normale aus den Bildschirmableitungen, weiches Licht, am Ende Dunst in Papierfarbe
const FRAG = `
  uniform vec3 uCol; uniform vec3 uL; uniform vec3 uNebel; uniform vec2 uNah; uniform float uFlach;
  varying vec3 vW; varying float vD;
  void main() {
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    if (dot(n, cameraPosition - vW) < 0.0) n = -n;
    float dif = dot(n, uL);
    float sh = 0.875 + 0.125 * max(dif, 0.0) - 0.1 * max(-dif, 0.0);
    float ao = mix(1.0, mix(0.88, 1.0, smoothstep(0.0, 0.9, vW.y)), 1.0 - abs(n.y));
    vec3 c = uCol * mix(sh * ao, 1.0, uFlach);
    gl_FragColor = vec4(mix(c, uNebel, smoothstep(uNah.x, uNah.y, vD)), 1.0);
    #include <colorspace_fragment>
  }`;
const mats = new Map();
// flach = 1: ungeschattet, genau der Papierton (Boden, geht im Dunst nahtlos in den Hintergrund über)
export function papier(col, flach = 0) {
  const k = col + flach;
  if (!mats.has(k)) mats.set(k, new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col) }, uL: { value: V(-.45, .8, .4).normalize() },
      uNebel: { value: new THREE.Color(PAPIER) }, uNah: { value: new THREE.Vector2(...NEBEL) }, uFlach: { value: flach } },
    vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide
  }));
  return mats.get(k);
}
const LINIE = new THREE.LineBasicMaterial({ color: TINTE, transparent: true, opacity: .62, depthWrite: false });

// ---------- Druckbilder (nur Striche, Hintergrund bleibt Papier) ----------
const ink = a => `rgba(48,48,51,${a})`;
const fugen = (x, W, H, reihen, cw) => {   // Steinlagen im Läuferverband
  const rh = H / reihen;
  x.strokeStyle = ink(.34); x.lineWidth = 2;
  for (let r = 0; r <= reihen; r++) { x.beginPath(); x.moveTo(0, r * rh); x.lineTo(W, r * rh); x.stroke(); }
  for (let r = 0; r < reihen; r++) for (let X = r % 2 ? cw / 2 : cw; X < W - 2; X += cw) { x.beginPath(); x.moveTo(X, r * rh); x.lineTo(X, (r + 1) * rh); x.stroke(); }
};
const stapel = (x, W, H) => {   // Stirnseite: Steinlagen über der Palette mit zwei Klotzöffnungen
  const ph = H * .2;
  fugen(x, W, H - ph, 7, W / 4);
  x.fillStyle = 'rgba(150,125,90,.22)'; x.fillRect(0, H - ph, W, ph);
  x.fillStyle = ink(.45); x.fillRect(W * .2, H - ph * .78, W * .25, ph * .54); x.fillRect(W * .55, H - ph * .78, W * .25, ph * .54);
  x.strokeStyle = ink(.45); x.lineWidth = 2; x.strokeRect(1, H - ph, W - 2, ph - 1);
};
const stapelOben = (x, W, H) => fugen(x, W, H, 5, W / 4);

// ---------- Tafel: ein Papierrechteck an einer Kante ----------
// Hängt mit seiner Unterkante (y = 0) an einem Scharnier; klapp.rotation.x ist der Faltwinkel (0 = gerade nach oben,
// + kippt nach außen zur +z-Seite der Tafel). Kinder hängen mit pos [0, h, 0] an der Oberkante.
// Linien und Druck liegen knapp vor der Fläche, Linien beidseitig, damit nichts flimmert.
function tafel(eltern, { b, h, farbe, pos = [0, 0, 0], gier = 0, deko = null }) {
  const pivot = new THREE.Group(); pivot.position.set(...pos); pivot.rotation.y = gier;
  const klapp = new THREE.Group(); pivot.add(klapp); eltern.add(pivot);
  klapp.add(new THREE.Mesh(new THREE.PlaneGeometry(b, h).translate(0, h / 2, 0), papier(farbe)));
  for (const z of [.002, -.002]) klapp.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-b / 2, 0, z), V(b / 2, 0, z), V(b / 2, h, z), V(-b / 2, h, z)]), LINIE));
  if (deko) {
    const cv = document.createElement('canvas'); cv.width = Math.round(b * 280); cv.height = Math.round(h * 280);
    deko(cv.getContext('2d'), cv.width, cv.height);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h).translate(0, h / 2, .005), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.renderOrder = 2; klapp.add(m);
  }
  return { klapp, setze: grad => { klapp.rotation.x = grad * Math.PI / 180; } };
}

// Quader als Schnittmuster: Grundriss in der Mitte, vier Wände liegen nach außen, der Deckel hängt an der Vorderwand.
function quader({ W, D, H, wand, oben, dekoW, dekoS, dekoO }) {
  const wurzel = new THREE.Group(); wurzel.position.y = .006;   // knapp über dem Boden
  wurzel.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-W / 2, 0, -D / 2), V(W / 2, 0, -D / 2), V(W / 2, 0, D / 2), V(-W / 2, 0, D / 2)]), LINIE));
  const Q = Math.PI / 2;
  const waende = [   // vorn (+z), rechts, hinten, links; gier dreht die +z-Seite der Tafel nach außen
    tafel(wurzel, { b: W, h: H, pos: [0, 0, D / 2], gier: 0, farbe: wand, deko: dekoW }),
    tafel(wurzel, { b: D, h: H, pos: [W / 2, 0, 0], gier: Q, farbe: wand, deko: dekoS }),
    tafel(wurzel, { b: W, h: H, pos: [0, 0, -D / 2], gier: Math.PI, farbe: wand, deko: dekoW }),
    tafel(wurzel, { b: D, h: H, pos: [-W / 2, 0, 0], gier: -Q, farbe: wand, deko: dekoS })
  ];
  const deckel = tafel(waende[0].klapp, { b: W, h: D, pos: [0, H, 0], farbe: oben, deko: dekoO });
  return { wurzel, waende, deckel };
}

// Die eine, feste Abbildung p -> Faltwinkel für alle Modelle:
// p 0: Schnittmuster liegt; .04 … .51 klappen die Wände nacheinander hoch; .50 … .76 der Deckel. Jeder Schritt rastet ein.
function stellen(p, { waende, deckel }) {
  waende.forEach((t, k) => t.setze(90 * (1 - mech(win(p, .04 + k * .07, .26)))));
  deckel.setze(-90 * mech(win(p, .5, .26), .02));
}

function bauenPalette() {
  const q = quader({ W: 2.8, D: 1.8, H: 1.6, wand: '#e9e2d3', oben: '#efe9dc', dekoW: stapel, dekoS: stapel, dekoO: stapelOben });
  return { gruppe: q.wurzel, falten: p => stellen(p, q) };
}

// mitte [x, z]: Punkt der Szene, der im Ursprung der Gruppe liegt, also als Modellmitte gilt (Abstand zur Schiene und Blick der Kamera beziehen sich
// darauf). Für die Eröffnung aus den Zielpunkten der Kameraschlüssel der großen Fassung gerundet (Breitbild x 1,0 / z 0,9; Hochformat x 1,0 / z 4,3):
// dort standen Podest, Tisch und Rechner im Bild mittig. hoch: Das Hochformat baut eine andere Geometrie (Szene liest K.narrow).
export const MODELLE = {
  eroeffnung: ({ hoch }) => faltmodell(eroeffnung, { hoch, mitte: hoch ? [1.0, 4.3] : [1.0, .9] }),
  palette: bauenPalette
};
