// Die Fahrt: Scrollstand -> u -> alles andere. Jedes Bild ist eine Funktion von u:
//   u -> Faltgrad p je Station, Deckkraft des Textes je Station, Länge der roten Linie, Ort des Punktes
//   u (gedämpft) -> Kamera: Ort und Blick auf der Schiene, Bildlage nach der Textseite
// Natives Scrollen; nur die Kamera folgt mit kleiner Dämpfung.
import * as THREE from 'three';
import { SCHIENE, STATIONEN } from './stationen.js';
import { MODELLE, ROT } from './modelle.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };

const SEITE = 3.4;   // Abstand des Modells von der Schiene (zur Gegenseite des Textes); auch das flache Schnittmuster bleibt so neben der Linie
const SHIFT = .22;   // das Bild wandert um diesen Anteil der Breite (hochkant: Höhe) aus der Mitte
const LAT = 3.2;     // Kamera sitzt seitlich versetzt: die Schiene läuft so von der Textseite weg

export function fahrt({ renderer, scene, camera }) {
  const kurve = new THREE.CatmullRomCurve3(SCHIENE.map(p => V(...p)), false, 'centripetal');
  kurve.arcLengthDivisions = 800;
  const punkt = u => kurve.getPointAt(clamp(u));
  const tang = u => { const t = kurve.getTangentAt(clamp(u)); t.y = 0; return t.normalize(); };
  const rechts = T => V().crossVectors(T, UP);               // rechts von der Fahrtrichtung
  const links = s => s.text.breit === 'links' ? 1 : -1;      // +1: Text links, Bild und Modell rechts
  const oben = s => s.text.hoch === 'oben' ? 1 : -1;         // +1: Text oben, Bild unten
  const st = STATIONEN.map(s => ({ ...s, el: document.querySelector(`[data-station="${s.id}"]`) })).sort((a, b) => a.u - b.u);

  // Stationen: Modell neben die Schiene, Vorderseite zur Kamera; Textseite ans HTML
  for (const s of st) {
    if (s.el) { s.el.dataset.breit = s.text.breit; s.el.dataset.hoch = s.text.hoch; }
    if (!s.modell) continue;
    s.m = MODELLE[s.modell]();
    const T = tang(s.u);
    s.m.gruppe.position.copy(punkt(s.u)).addScaledVector(rechts(T), links(s) * SEITE);
    s.m.gruppe.rotation.y = Math.atan2(-T.x, -T.z);
    scene.add(s.m.gruppe);
  }

  // Rote Linie: flaches Band auf dem Papier, gezeichnet bis u; an der Spitze der Punkt
  const N = 800, pts = kurve.getSpacedPoints(N), pos = [], idx = [];
  pts.forEach((p, i) => {
    const t = pts[Math.min(N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]); t.y = 0; t.normalize();
    pos.push(p.x - t.z * .025, .014, p.z + t.x * .025, p.x + t.z * .025, .014, p.z - t.x * .025);
    if (i < N) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: ROT, side: THREE.DoubleSide })));
  const punktMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: ROT, depthTest: false, fog: false }));
  punktMesh.renderOrder = 6; scene.add(punktMesh);

  // Bildlage: Richtung, in die das Bild geschoben wird, weich zwischen den Stationen (nach Ort sortiert)
  function lage(u) {
    const w = s => [links(s), oben(s)];
    if (u <= st[0].u) return w(st[0]);
    for (let i = 0; i < st.length - 1; i++) {
      if (u > st[i + 1].u) continue;
      const t = sm((u - st[i].u) / (st[i + 1].u - st[i].u)), a = w(st[i]), b = w(st[i + 1]);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    return w(st[st.length - 1]);
  }

  let W = 1, H = 1, uKam = null, letzte = performance.now();
  function bild(jetzt) {
    const dt = Math.min(.05, (jetzt - letzte) / 1000); letzte = jetzt;
    const u = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));

    // u -> Faltgrad und Textdeckkraft je Station
    for (const s of st) {
      if (s.m) {
        const p = sm((u - (s.u - s.anlauf)) / s.anlauf);
        if (p !== s.p) { s.p = p; s.m.falten(p); }
      }
      if (s.el) {
        const o = sm((u - s.u + s.anlauf * .8) / (s.anlauf * .5)) * (1 - sm((u - s.u - s.anlauf * .25) / (s.anlauf * .5)));
        const t = o.toFixed(3);
        if (t !== s.o) { s.o = t; s.el.style.setProperty('--o', t); }
      }
    }

    // u -> rote Linie und Punkt
    geo.setDrawRange(0, Math.floor(u * N) * 6);
    const P = punkt(u); punktMesh.position.set(P.x, .03, P.z);

    // u (gedämpft) -> Kamera
    uKam = uKam === null ? u : uKam + (u - uKam) * (1 - Math.exp(-dt * 5));
    if (Math.abs(u - uKam) < 1e-5) uKam = u;
    const hochkant = W < H, T = tang(uKam), R = rechts(T), [sx, sy] = lage(uKam);
    let mitte = 0;   // Blick zwischen Schiene und Modell, solange die Station nah ist
    for (const s of st) if (s.m) mitte += links(s) * SEITE / 2 * (1 - sm(Math.abs(uKam - s.u) / s.anlauf));
    const ziel = punkt(uKam).addScaledVector(R, mitte); ziel.y = .6;
    camera.position.copy(ziel).addScaledVector(T, hochkant ? -17 : -12).addScaledVector(R, hochkant ? 0 : -sx * LAT);
    camera.position.y = hochkant ? 13 : 9;
    camera.lookAt(ziel);
    camera.setViewOffset(W, H, hochkant ? 0 : -sx * SHIFT * W, hochkant ? -sy * SHIFT * H : 0, W, H);

    punktMesh.quaternion.copy(camera.quaternion);
    punktMesh.scale.setScalar(Math.max(.045, camera.position.distanceTo(punktMesh.position) * .0062));
    renderer.render(scene, camera);
  }

  return {
    groesse(w, h) { W = w; H = h; camera.aspect = w / h; camera.fov = w < h ? 44 : 36; camera.updateProjectionMatrix(); },
    los() { const k = t => { bild(t); requestAnimationFrame(k); }; requestAnimationFrame(k); }
  };
}
