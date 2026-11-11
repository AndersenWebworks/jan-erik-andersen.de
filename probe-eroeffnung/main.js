// Start: Stufe wählen, Bühne bauen, Schriften laden, Fahrt starten.
// Ohne WebGL (oder bei einem Fehler davor) bleibt alles, wie es ist: eine lesbare Textseite auf Papierton.
import * as THREE from 'three';
import { PAPIER, TINTE, NEBEL, papier } from './modelle.js';
import { fahrt } from './fahrt.js';

// Die Stufe wird nur hier gewählt. leicht: Pixelverhältnis höchstens 1,5, kein Antialiasing (Schatten gibt es nicht).
const STUFE = matchMedia('(max-width: 700px), (pointer: coarse)').matches ? 'leicht' : 'voll';

// Schriften wie in entwurf-2026-11: Newsreader und Schibsted Grotesk liegen als Base64 in fonts/schriften.js.
// Dazu die Wortmarke N4 (@font-face "Newsreader N4" in stil.css): Die Lettern werden auf Canvas gezeichnet, das Modell darf erst danach gebaut werden.
async function schriften() {
  const { SCHRIFTEN } = await import('./fonts/schriften.js');
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  await Promise.all([['Newsreader', '200 800'], ['Schibsted Grotesk', '400 900']].map(async ([name, gewicht]) => {
    const ff = new FontFace(name, bytes(SCHRIFTEN[name]), { weight: gewicht });
    await ff.load(); document.fonts.add(ff);
  }));
  await Promise.all(['380 120px "Newsreader N4"', 'italic 340 120px "Newsreader N4"'].map(f => document.fonts.load(f, 'Jan-Erik Andersen')));
}

async function start() {
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('buehne'), antialias: STUFE === 'voll' });
    if (!renderer.getContext()) return;
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, STUFE === 'leicht' ? 1.5 : 2));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPIER);
  scene.fog = new THREE.Fog(PAPIER, ...NEBEL);
  const camera = new THREE.PerspectiveCamera(36, 1, .5, 200);
  // Boden und Falze liegen ein Stück unter y = 0: Die Eröffnung bringt ihren eigenen Bogen mit (Oberseite y = 0), beide Flächen auf einer Höhe flimmerten.
  // Die rote Linie (y .014) liegt weiter darüber und bleibt sichtbar.
  const TIEF = -.05;
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), papier(PAPIER, 1));
  boden.position.set(40, TIEF, -40); scene.add(boden);
  // Falze des Bogens: sehr schwache Linien, damit die Fahrt über leeres Papier als Bewegung zu sehen ist; laufen im Dunst aus.
  // Versetzt, damit kein Falz auf der Schiene liegt. Zum Abschalten diesen Block streichen.
  const FALZ = 9, falze = [];
  for (let a = -85.5; a <= 180; a += FALZ) falze.push(a, TIEF + .003, -170, a, TIEF + .003, 100, -90, TIEF + .003, a - 80, 180, TIEF + .003, a - 80);
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(falze, 3)),
    new THREE.LineBasicMaterial({ color: TINTE, transparent: true, opacity: .09, depthWrite: false })));

  try { await schriften(); } catch (e) { /* dann Ersatzschriften (die Wortmarke wird dann in Newsreader/Serif gezeichnet) */ }
  const f = fahrt({ renderer, scene, camera });
  const groesse = () => { renderer.setSize(innerWidth, innerHeight, false); f.groesse(innerWidth, innerHeight); };
  addEventListener('resize', groesse); groesse();
  document.documentElement.classList.add('fahrt');
  f.los();
}
start();
