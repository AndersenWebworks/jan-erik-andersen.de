// Die Fahrt: Scrollstand -> u -> alles andere. Jedes Bild ist eine Funktion des Scrollstands:
//   Scrollstand -> u (über das Tempo je Station: vor einem Halt braucht u mehr Scrollweg)
//   u -> Faltgrad p je Station, Deckkraft jedes Textes, Länge der roten Linie, Ort des Punktes
//   u (gedämpft) -> Kamera: Ort, Höhe, Abstand und Blick auf der Schiene, Bildlage nach der Textseite
//   Zeit (nur für Modelle, die sie wollen): Sekunden seit dem Aufstellen, für alle Modelle gleich
// Natives Scrollen; nur die Kamera folgt mit kleiner Dämpfung. Kein Wissen über einzelne Stationen oder Modelle: alles steht in stationen.js.
import * as THREE from 'three';
import { SCHIENE, STATIONEN } from './stationen.js';
import { MODELLE, ROT } from './modelle.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// Vorgaben, die eine Station in stationen.js überschreiben kann:
const SEITE = 3.4;   // abstand: Abstand des Modells von der Schiene (zur Gegenseite des Textes); auch das flache Schnittmuster bleibt so neben der Linie
const MITTE = .5;    // mitte: Blick zwischen Schiene (0) und Modellmitte (1), solange die Station nah ist
const HOEHE = { quer: 9, hoch: 13 }, RUECK = { quer: 12, hoch: 17 };   // blick: Kamerahöhe und Abstand hinter dem Punkt je Format
const EIN = [-.8, -.3], AUS = [.25, .75];                              // texte: Ein- und Ausblendfenster in Anläufen um den Halt
// feste Größen der Bühne:
const SHIFT = .22;   // das Bild wandert um diesen Anteil der Breite (hochkant: Höhe) aus der Mitte
const LAT = 3.2;     // Kamera sitzt seitlich versetzt: die Schiene läuft so von der Textseite weg
const RAND = .5;     // Tempo endet nicht hart: Übergang über diesen Anteil des Anlaufs außerhalb des Aufbaus

export function fahrt({ renderer, scene, camera }) {
  const kurve = new THREE.CatmullRomCurve3(SCHIENE.map(p => V(...p)), false, 'centripetal');
  kurve.arcLengthDivisions = 800;
  const punkt = u => kurve.getPointAt(clamp(u));
  const tang = u => { const t = kurve.getTangentAt(clamp(u)); t.y = 0; return t.normalize(); };
  const rechts = T => V().crossVectors(T, UP);               // rechts von der Fahrtrichtung
  const links = s => s.text.breit === 'links' ? 1 : -1;      // +1: Text links, Bild und Modell rechts
  const oben = s => s.text.hoch === 'oben' ? 1 : -1;         // +1: Text oben, Bild unten
  const st = STATIONEN.map(s => ({ abstand: SEITE, mitte: MITTE, tempo: 1, texte: [], ...s })).sort((a, b) => a.u - b.u);
  for (const s of st) {
    s.el = document.querySelector(`[data-station="${s.id}"]`);
    s.tx = s.texte.map(t => ({ ein: EIN, aus: AUS, ...t, el: s.el && s.el.querySelector(`[data-text="${t.id}"]`) }));
    if (s.el) { s.el.dataset.breit = s.text.breit; s.el.dataset.hoch = s.text.hoch; }
  }

  // Der Aufbau einer Station liegt in [u - anlauf, u]. rand: Abstand dazu; nah: 1 im Aufbau, fällt über einen Anlauf davor und danach auf 0.
  const rand = (u, s) => Math.max(s.u - s.anlauf - u, u - s.u, 0);
  const nah = (u, s) => 1 - sm(rand(u, s) / s.anlauf);

  // Scrollstand -> u. Scrollweg je u (Dichte) ist 1; im Aufbau einer Station 1 / tempo, mit weichem Rand. Tabelle der Summe, rückwärts gelesen.
  const dichte = u => st.reduce((d, s) => d * (1 + (1 / s.tempo - 1) * (1 - sm(rand(u, s) / (s.anlauf * RAND)))), 1);
  const TAB = 1000, summe = new Float64Array(TAB + 1);
  for (let i = 0; i < TAB; i++) summe[i + 1] = summe[i] + dichte((i + .5) / TAB);
  function ort(x) {
    const z = clamp(x) * summe[TAB];
    let lo = 0, hi = TAB;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (summe[m] <= z) lo = m; else hi = m; }
    return (lo + (z - summe[lo]) / (summe[lo + 1] - summe[lo])) / TAB;
  }

  // Kamera: Stützwerte [u, Höhe, Abstand] aller Stationen je Format auf einer Kurve (Catmull-Rom); Stationen ohne blick halten die Vorgabe
  const anker = art => st.flatMap(s => ((s.blick && s.blick[art]) || [[-1, HOEHE[art], RUECK[art]], [0, HOEHE[art], RUECK[art]]]).map(([e, h, d]) => [s.u + e * s.anlauf, h, d]))
    .sort((a, b) => a[0] - b[0]);
  const ank = { quer: anker('quer'), hoch: anker('hoch') };
  function glatt(A, u, k) {
    const n = A.length;
    if (u <= A[0][0]) return A[0][k];
    if (u >= A[n - 1][0]) return A[n - 1][k];
    let i = 0; while (u > A[i + 1][0]) i++;
    const m = j => { const a = A[Math.max(0, j - 1)], c = A[Math.min(n - 1, j + 1)]; return (c[k] - a[k]) / Math.max(1e-6, c[0] - a[0]); };
    const h = Math.max(1e-6, A[i + 1][0] - A[i][0]), t = (u - A[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * A[i][k] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * A[i + 1][k] + (t3 - t2) * h * m(i + 1);
  }

  // Modelle: neben die Schiene, Vorderseite zur Kamera. Beim ersten Maß und bei jedem Wechsel der Ausrichtung neu gebaut,
  // weil ein Modell Geometrie nach dem Format bauen darf (hoch).
  let gebaut = null;
  function aufstellen(hoch) {
    gebaut = hoch;
    for (const s of st) {
      if (s.m) { scene.remove(s.m.gruppe); if (s.m.frei) s.m.frei(); s.m = null; }
      s.p = undefined;
      if (!s.modell) continue;
      s.m = MODELLE[s.modell]({ hoch });
      s.t0 = performance.now();
      const T = tang(s.u);
      s.m.gruppe.position.copy(punkt(s.u)).addScaledVector(rechts(T), links(s) * s.abstand);
      s.m.gruppe.rotation.y = Math.atan2(-T.x, -T.z);
      scene.add(s.m.gruppe);
    }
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
    const u = ort(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));

    // u -> Faltgrad je Station (Modelle mit zeit: Sekunden seit dem Aufstellen) und Deckkraft jedes Textes (e = Abstand zum Halt in Anläufen)
    for (const s of st) {
      if (s.m) {
        const p = sm((u - (s.u - s.anlauf)) / s.anlauf);
        if (p !== s.p) { s.p = p; s.m.falten(p); }
        if (s.m.zeit) s.m.zeit(Math.max(0, (jetzt - s.t0) / 1000));
      }
      const e = (u - s.u) / s.anlauf;
      for (const t of s.tx) {
        if (!t.el) continue;
        const o = sm((e - t.ein[0]) / (t.ein[1] - t.ein[0])) * (1 - sm((e - t.aus[0]) / (t.aus[1] - t.aus[0])));
        const v = o.toFixed(3);
        if (v !== t.o) { t.o = v; t.el.style.setProperty('--o', v); }
      }
    }

    // u -> rote Linie und Punkt
    geo.setDrawRange(0, Math.floor(u * N) * 6);
    const P0 = punkt(u); punktMesh.position.set(P0.x, .03, P0.z);

    // u (gedämpft) -> Kamera
    uKam = uKam === null ? u : uKam + (u - uKam) * (1 - Math.exp(-dt * 5));
    if (Math.abs(u - uKam) < 1e-5) uKam = u;
    const hochkant = W < H, art = hochkant ? 'hoch' : 'quer', T = tang(uKam), R = rechts(T), [sx, sy] = lage(uKam), P = punkt(uKam);
    const ziel = P.clone();   // Blick von der Schiene zum Modell, solange die Station nah ist (nah * mitte des Weges)
    for (const s of st) if (s.m) ziel.addScaledVector(V().subVectors(s.m.gruppe.position, P), s.mitte * nah(uKam, s));
    ziel.y = .6;
    camera.position.copy(ziel).addScaledVector(T, -glatt(ank[art], uKam, 2)).addScaledVector(R, hochkant ? 0 : -sx * LAT);
    camera.position.y = glatt(ank[art], uKam, 1);
    camera.lookAt(ziel);
    camera.setViewOffset(W, H, hochkant ? 0 : -sx * SHIFT * W, hochkant ? -sy * SHIFT * H : 0, W, H);

    punktMesh.quaternion.copy(camera.quaternion);
    punktMesh.scale.setScalar(Math.max(.045, camera.position.distanceTo(punktMesh.position) * .0062));
    renderer.render(scene, camera);
  }

  return {
    groesse(w, h) {
      W = w; H = h; camera.aspect = w / h; camera.fov = w < h ? 44 : 36; camera.updateProjectionMatrix();
      if (gebaut !== (w < h)) aufstellen(w < h);
    },
    los() { const k = t => { bild(t); requestAnimationFrame(k); }; requestAnimationFrame(k); }
  };
}
