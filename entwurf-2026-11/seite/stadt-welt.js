// stadt-welt.js — weiß-blaue Quaderstadt als Umgebung des gefalteten Blatts (Erik, 13.11.2026, Look nach Mirror's Edge; Test, nur mit #stadt=an in der Adresse, optional #n=5000).
// Das Blatt ist das Dach: unter jedem Stück Papier stehen Stützen (Quader), deren Oberkante knapp unter der Unterseite des Blatts endet (STADT.abstand); die Szenen fliegen nicht. Um das Blatt steht
// eine freie Stadt mit abnehmender Dichte und Höhe, darunter und dahinter ein heller Boden, der im selben Dunst verschwindet wie die Welt (U.haze / U.hazeF des Kerns, Himmelfarbe gilt mit).
// Das Bündel vendor/three.min.js hat kein InstancedMesh und keinen Fog: die Quader werden zu Kacheln zusammengeführt (je Kachel eine BufferGeometry mit Position, Normale, Streuwert), Boden ein Mesh.
// Die Stadt liegt auf Ebene 0 und wirft keine Schattenkarte; Tonwert, Dunst und Schattenblau rechnet der eigene Shader. Aufruf: kern.js (Haken hinter #stadt=an bzw. #stadt=haus), THREE kommt vom Kern.
// Zweiter Modus #stadt=haus (Erik, 13.11.2026): das gefaltete Blatt ist unsichtbar, unter jeder Szene steht ein eigenes Haus: ein Achteck (Flächen achsparallel und diagonal, Abstand der Flächen zur Mitte = R der Insel
// + Überstand des Bogens 2,2), ein einziges ebenes Dach auf der Höhe, auf der das Blatt unter der Szene lag, nach unten bis zum Stadtboden. Zwischen zwei Häusern bleibt eine Gasse (mindestens STADT.haus.gasse, gemessen
// 4,5 bis 6; wo die Achtecke enger stünden, werden beide verkleinert), die Außenstadt füllt die Lücken außerhalb der Gassen und liegt mindestens STADT.haus.ueber unter dem tiefsten Dach. Die Dächer empfangen die
// Schattenkarte der Szenen (vorher fielen die Schatten auf das Blatt); in #stadt=an bleibt dieser Teil ausgeschaltet (uSMP.x = 0).
// (Vorher: Quadrat C ± R je Szene mit gestuftem Dach. Die Quadrate von neuewebsite/migration, shops/schnittstellen und gestaltung/betreuung überlappten oder berührten sich auf gleicher Dachhöhe und bildeten je einen
// Klotz; an Rampen und Klappe hingen die Ecken als Stufen am Haus.)

// ---------- Stellschrauben: Look (alle Farben als Hex) ----------
const PAL = {
  licht: "#f8fafd", lichtSeite: "#eef3fa",              // Dachflächen; Seitenflächen zur Sonne hin (einen Hauch dunkler)
  schatten: "#a9c6ea",                                    // Seitenflächen von der Sonne abgewandt (Schattenblau)
  boden: "#dfe9f5",                                       // Stadtboden (Papierweiß, leicht bläulich)
  lichtRichtung: [-.45, .8, .5],                          // Richtung zum Licht (Welt), wie PAL.light im Kern
  weichVon: -.08, weichBis: .28,                          // Übergang Licht/Schatten: dot(Normale, Licht) von … bis …
  tonSpreizung: .03,                                      // Helligkeitsstreuung je Quader
  verdeckung: .38, verdeckungHoehe: 3, verdeckungFarbe: "#a9c6ea",   // Fassaden dunkeln bis zu dieser Höhe über dem Boden bläulich ab
  linien: { abstand: .9, alpha: .06, breite: .035, farbe: "#3d5f94" },   // Fassadenlinien: Stockwerk, Deckkraft, Strichstärke (in Stockwerken), Farbe; alpha 0 = aus
  penumbra: 1.8,                                          // Weichzeichner der Schattenkante in Texeln der Schattenkarte (wie PAL.penumbra im Kern)
  dunst: [160, 1100]                                    // Abstand zur Kamera, ab dem der Dunst einsetzt / bei dem alles in der Dunstfarbe steht (wie der Boden des Kerns)
};
// ---------- Stellschrauben: Form ----------
const STADT = {
  seed: 20261113, standard: 10000, min: 2000, max: 20000,   // Zufallssaat; Quaderzahl (Standard, Grenzen von #n=)
  fuss: -36,                                                // Fußhöhe der Stadt (Weltkoordinate y): Boden und Fuß aller Quader; Blatt-Minimum liegt bei rund -7,4, das höchste Feld bei rund +9,4
  abstand: .35,                                             // Abstand Stützenoberkante zur Blattfläche (Z-Fighting; die Papierkante hängt .16 unter der Fläche)
  stuetze: {
    gross: 10, sichtGross: 5, klein: 1.25,                  // Wurzelzelle; größte Zelle im sichtbaren Rand (Straßenstadt); kleinste Zelle (Hänge, Stufen)
    strasse: .7, szeneRand: 3,                              // Straßenbreite im sichtbaren Rand (unter Szenen null); Zugabe um die Parzelle der Szene (I.fp)
    spalt: { szene: .5, sicht: .8, innen: 3 },              // erlaubte Höhendifferenz in der Zelle, bevor sie geteilt wird: unter Szenen, im sichtbaren Rand, im unsichtbaren Inneren
    sichtBreite: 14,                                        // Breite des sichtbaren Bandes am Blattrand und am Schnitt (Welteinheiten)
    probe: 7, budget: .72                                   // Messpunkte je Seite einer Blattzelle; höchster Anteil der Stützen an n (sonst werden Spalt und Zellen gelockert)
  },
  haus: {                                                   // nur #stadt=haus
    rand: 4,                                                // Abstand der Außenstadt zum Haus (Umkreis des Achtecks)
    ueberstand: 2.2,                                        // Fläche des Hauses = R der Insel + dieses Maß (der Bogen der Szene ragt bis R + 2,2 über die Insel)
    ecken: 8,                                               // Ecken der Grundfläche (Achteck: gerade Flächen nach den Achsen und diagonal)
    gasse: 3,                                               // kleinster Abstand zwischen zwei Häusern; darunter werden beide verkleinert (nie unter R)
    ueber: 4                                                // die Dachlinie der Außenstadt liegt mindestens so weit unter dem tiefsten Dach eines Hauses
  },
  aussen: 150, lane: 8, raster: 9, strasse: 2.4,            // Rand der Stadt um das Blatt; freier Streifen am Blatt; Abstand der Straßenmitten; Straßenbreite
  turmAb: 40, turmUeber: 10, turmAnteil: .05,               // Türme erst ab diesem Abstand vom Blatt, bis so weit über das Blatt-Minimum, so viele der Blöcke
  landmarke: { dx: -90, dz: -100, hoehe: 44 },              // Turm: Lage relativ zur Blattecke (x0, z0) und Höhe des Schafts über dem Boden (mit Aufsatz und Mast höher)
  kacheln: 4                                                // 4 x 4 Kacheln über das ganze Gebiet, je ein Mesh (Frustum Culling)
};

// ---------- Hilfen ----------
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const segAbstand = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(px - a[0] - t * dx, pz - a[1] - t * dz); };

// ---------- Shader ----------
const VS = `
  attribute float aT; varying vec3 vW; varying vec3 vN; varying float vT;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; vT = aT; gl_Position = projectionMatrix * viewMatrix * w; }`;
// Dunst wie beim Boden des Kerns: zur Ferne hin Richtung uHaze, am Ende die Himmelsfarbe uHazeF
const HAZE = `
  uniform vec3 uHaze; uniform vec3 uHazeF; uniform vec2 uFog;
  vec3 dunst(vec3 c, vec3 wp) { float f = smoothstep(uFog.x, uFog.y, distance(wp, cameraPosition)); return mix(c, mix(uHaze, uHazeF, smoothstep(.45, 1.0, f)), f); }`;
// Quader: zwei Töne je Fläche (Dach, Seite zum Licht, Seite im Schattenblau), Streuung je Quader, Verdeckung zum Boden, feine Stockwerklinien
const FS_QUADER = HAZE + `
  uniform vec3 uLit; uniform vec3 uSide; uniform vec3 uShade; uniform vec3 uAOC; uniform vec3 uL; uniform vec2 uSoft; uniform vec2 uAO; uniform float uFuss;
  uniform vec3 uLP; uniform vec3 uLineC; uniform float uVar; varying vec3 vW; varying vec3 vN; varying float vT;
  uniform vec3 uShC; uniform sampler2D uSM; uniform mat4 uSMM; uniform vec4 uSMP;   // Schattenkarte der Szenen (wie SHADOW_GLSL im Kern); uSMP.x = 0: aus
  float schattenAnteil(vec3 wp, vec3 n) {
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
  void main() {
    vec3 n = normalize(vN);
    float li = smoothstep(uSoft.x, uSoft.y, dot(n, uL));              // 1 = Lichtseite, 0 = von der Sonne abgewandt
    float seite = 1.0 - step(.5, abs(n.y)), h = vW.y - uFuss;
    vec3 c = mix(uShade, mix(uSide, uLit, step(.5, n.y)), li);
    c *= 1.0 + (vT - .5) * uVar * li;
    c = mix(c, c * uShC, schattenAnteil(vW, n) * uSMP.z);              // Schatten der Szenen auf den Dächern (nur #stadt=haus)
    c = mix(c, c * uAOC, uAO.x * (1.0 - smoothstep(0.0, uAO.y, h)) * seite);
    float fy = h / uLP.x, fw = max(fwidth(fy), 1e-4);                 // fwidth blendet die Linien vor dem Flimmern aus
    float ln = (1.0 - smoothstep(uLP.z, uLP.z + fw, abs(fract(fy + .5) - .5))) * (1.0 - smoothstep(.12, .45, fw));
    c = mix(c, uLineC, ln * uLP.y * seite * step(uLP.x * .5, h));
    gl_FragColor = vec4(dunst(c, vW), 1.0);
    #include <colorspace_fragment>
  }`;
const VS_BODEN = `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS_BODEN = HAZE + `
  uniform vec3 uCol; varying vec3 vW;
  void main() {
    gl_FragColor = vec4(dunst(uCol, vW), 1.0);
    #include <colorspace_fragment>
  }`;

// ---------- Geometrie: Quader zu einem Netz ----------
// kisten: [xa, za, xb, zb, ya, yb, t] (Ecken, Fuß, Dach, Streuwert); fünf Seiten je Quader (ohne Boden), Normalen je Fläche, Windung gegen den Uhrzeigersinn von außen
function netzBauen(THREE, kisten) {
  const n = kisten.length, pos = new Float32Array(n * 60), nor = new Float32Array(n * 60), tt = new Float32Array(n * 20), idx = new Uint32Array(n * 30);
  let v = 0, i = 0;
  for (const [xa, za, xb, zb, ya, yb, t] of kisten) {
    const F = [[0, 1, 0, [xa, yb, za], [xa, yb, zb], [xb, yb, zb], [xb, yb, za]],       // Dach
      [1, 0, 0, [xb, ya, za], [xb, yb, za], [xb, yb, zb], [xb, ya, zb]],                 // +x
      [-1, 0, 0, [xa, ya, zb], [xa, yb, zb], [xa, yb, za], [xa, ya, za]],                // -x
      [0, 0, 1, [xb, ya, zb], [xb, yb, zb], [xa, yb, zb], [xa, ya, zb]],                 // +z
      [0, 0, -1, [xa, ya, za], [xa, yb, za], [xb, yb, za], [xb, ya, za]]];               // -z
    for (const f of F) {
      for (let k = 0; k < 4; k++) { pos.set(f[3 + k], (v + k) * 3); nor[(v + k) * 3] = f[0]; nor[(v + k) * 3 + 1] = f[1]; nor[(v + k) * 3 + 2] = f[2]; tt[v + k] = t; }
      idx.set([v, v + 1, v + 2, v, v + 2, v + 3], i); v += 4; i += 6;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("aT", new THREE.BufferAttribute(tt, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();   // Hüllkugel für das Frustum Culling
  return g;
}

// ---------- Stützen unter dem Blatt ----------
// Quadtree über das Blatt: eine Zelle wird geteilt, solange die Blatthöhe in ihr um mehr als den erlaubten Spalt schwankt (Hänge, Stufen) und sie größer als die kleinste Zelle ist. Jede Stütze steht
// von der Fußhöhe bis zur kleinsten gemessenen Blatthöhe in ihrer Grundfläche (7 x 7 Punkte: Ecken, Kanten, Mitte) minus Abstand: sie kann also nie durch das Blatt stoßen. lock lockert Spalt und Zellen,
// wenn die Zahl der Stützen das Budget sprengt (kleines n). Rückgabe: Liste, tiefster Punkt des Blatts, größter Spalt (Blattfläche minus Stützendach) unter Szenen und überhaupt.
function stuetzenBauen(blatt, rect, parz, y0, rng, lock) {
  const S = STADT.stuetze, [X0, X1, Z0, Z1] = rect, liste = [], schnitt = blatt.falze.filter(f => f.art === "schnitt");
  let tief = Infinity, spaltSzene = 0, spaltAlle = 0;
  const probe = (x0, z0, x1, z1, k) => {
    let mn = Infinity, mx = -Infinity;
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const y = blatt.hoehe(x0 + (x1 - x0) * i / (k - 1), z0 + (z1 - z0) * j / (k - 1)); mn = Math.min(mn, y); mx = Math.max(mx, y); }
    return [mn, mx];
  };
  const szene = (x0, z0, x1, z1) => parz.some(p => x1 > p[0] - S.szeneRand && x0 < p[1] + S.szeneRand && z1 > p[2] - S.szeneRand && z0 < p[3] + S.szeneRand);
  const sicht = (x0, z0, x1, z1) => {   // Zelle liegt im sichtbaren Band am Blattrand oder am Schnitt (dort sieht man die Stützen von der Seite)
    const b = S.sichtBreite / lock, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = Math.hypot(x1 - x0, z1 - z0) / 2;
    if (Math.min(x0 - X0, X1 - x1, z0 - Z0, Z1 - z1) < b) return true;
    return schnitt.some(f => segAbstand(cx, cz, f.A, f.B) - r < b);
  };
  const zelle = (x0, z0, s) => {
    const xe = Math.min(x0 + s, X1), ze = Math.min(z0 + s, Z1);
    if (xe - x0 < 1e-3 || ze - z0 < 1e-3) return;
    const sz = szene(x0, z0, xe, ze), sg = !sz && sicht(x0, z0, xe, ze);
    const spalt = (sz ? S.spalt.szene : sg ? S.spalt.sicht : S.spalt.innen) * lock, gMax = sg ? (lock >= 2 ? S.gross : S.sichtGross) : S.gross, kl = S.klein * Math.min(lock, 2);
    const [mn, mx] = probe(x0, z0, xe, ze, 5);
    if (s > kl * 1.01 && (s > gMax * 1.01 || mx - mn > spalt)) { const h = s / 2; zelle(x0, z0, h); zelle(x0 + h, z0, h); zelle(x0, z0 + h, h); zelle(x0 + h, z0 + h, h); return; }
    const [lo, hi] = probe(x0, z0, xe, ze, S.probe), top = lo + y0 - STADT.abstand, spl = hi - lo + STADT.abstand;
    tief = Math.min(tief, lo + y0); spaltAlle = Math.max(spaltAlle, spl); if (sz) spaltSzene = Math.max(spaltSzene, spl);
    const g = !sz && sg && s >= 2 ? S.strasse / 2 : 0;   // Straßen nur im sichtbaren Rand, unter Szenen geschlossen
    liste.push([x0 + g, z0 + g, xe - g, ze - g, STADT.fuss, top, rng()]);
  };
  for (let z = Z0; z < Z1 - 1e-3; z += S.gross) for (let x = X0; x < X1 - 1e-3; x += S.gross) zelle(x, z, S.gross);
  return { liste, tief, spaltSzene, spaltAlle };
}

// ---------- Häuser unter den Szenen (nur #stadt=haus) ----------
// Je Szene ein Haus: regelmäßiges Vieleck (STADT.haus.ecken, Standard Achteck) um die Mitte der Insel; die Flächen stehen im Abstand R + Überstand von der Mitte, die Grundfläche enthält also die ganze Insel samt
// Bogen (R + 2,2). Von der Fußhöhe bis zu einem einzigen ebenen Dach auf der Höhe des Blatts in der Mitte der Szene (blatt.hoehe + y0, ohne Abstand, die Szene steht wie bisher darauf; das Feld unter der Szene ist
// auf R + 2,2 eben). parz: [[x0, x1, z0, z1]] je Szene (Quadrat C ± R, wie I.fp); Mitte und R werden daraus gelesen. Zwei Häuser dürfen nicht enger stehen als STADT.haus.gasse: der Überstand beider schrumpft
// schrittweise (höchstens bis auf 0, also R), bis die Gasse reicht. Rückgabe: Häuser { c, R, u, rc, pts, dach }, tiefstes und höchstes Dach, kleinste Gasse, verkleinerte Häuser.
function haeuserBauen(blatt, parz, y0) {
  const H = STADT.haus, N = H.ecken, haeuser = parz.map(p => ({ c: [(p[0] + p[1]) / 2, (p[2] + p[3]) / 2], R: (p[1] - p[0]) / 2, u: H.ueberstand }));
  const eckenSetzen = h => {   // Ecken im Umlauf, der zur Windung des Dachs im Netz passt (im Grundriss x/z im Uhrzeigersinn)
    h.rc = (h.R + h.u) / Math.cos(Math.PI / N);
    h.pts = Array.from({ length: N }, (_, k) => { const t = -(k + .5) * 2 * Math.PI / N; return [h.c[0] + h.rc * Math.cos(t), h.c[1] + h.rc * Math.sin(t)]; });
  };
  const innen = (p, P) => { let in_ = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) in_ = !in_; return in_; };
  const gasseZwischen = (A, B) => {   // Abstand zweier konvexer Vielecke (negativ: sie überschneiden sich)
    let m = Infinity;
    for (const [P, Q] of [[A, B], [B, A]]) for (const p of P) for (let i = 0; i < Q.length; i++) m = Math.min(m, segAbstand(p[0], p[1], Q[i], Q[(i + 1) % Q.length]));
    return innen(A[0], B) || innen(B[0], A) ? -m : m;
  };
  haeuser.forEach(eckenSetzen);
  for (let it = 0; it < 60; it++) {
    let geaendert = false;
    for (let i = 0; i < haeuser.length; i++) for (let j = i + 1; j < haeuser.length; j++) {
      const a = haeuser[i], b = haeuser[j], g = gasseZwischen(a.pts, b.pts);
      if (g >= H.gasse - 1e-6 || (a.u <= 0 && b.u <= 0)) continue;
      const s = (H.gasse - g) / 2 + .02;
      a.u = Math.max(0, a.u - s); b.u = Math.max(0, b.u - s); eckenSetzen(a); eckenSetzen(b); geaendert = true;
    }
    if (!geaendert) break;
  }
  let tief = Infinity, hoch = -Infinity, gasse = Infinity;
  const verkleinert = [];
  haeuser.forEach((h, nr) => {
    h.dach = blatt.hoehe(h.c[0], h.c[1]) + y0; tief = Math.min(tief, h.dach); hoch = Math.max(hoch, h.dach);
    if (h.u < H.ueberstand - 1e-6) verkleinert.push({ nr, ueberstand: +h.u.toFixed(2) });
    for (let j = nr + 1; j < haeuser.length; j++) gasse = Math.min(gasse, gasseZwischen(h.pts, haeuser[j].pts));
  });
  return { haeuser, liste: [], tief, hoch, gasse, verkleinert };
}
// Netz eines Hauses (ein Vieleck, Dach als Fächer, eine Wand je Kante; Normalen je Fläche, Streuwert t wie bei netzBauen)
function hausNetz(THREE, h, fuss, t) {
  const P = h.pts, N = P.length, nv = N + 4 * N, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), tt = new Float32Array(nv).fill(t), idx = new Uint32Array((N - 2) * 3 + N * 6);
  let i = 0;
  P.forEach((p, k) => { pos.set([p[0], h.dach, p[1]], k * 3); nor.set([0, 1, 0], k * 3); });
  for (let k = 1; k + 1 < N; k++) { idx.set([0, k, k + 1], i); i += 3; }
  for (let k = 0, v = N; k < N; k++, v += 4) {
    const p = P[k], q = P[(k + 1) % N], ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez) || 1;   // Wand von p nach q, Normale nach außen (-ez, ex)
    pos.set([q[0], fuss, q[1], q[0], h.dach, q[1], p[0], h.dach, p[1], p[0], fuss, p[1]], v * 3);
    for (let m = 0; m < 4; m++) nor.set([-ez / l, 0, ex / l], (v + m) * 3);
    idx.set([v, v + 1, v + 2, v, v + 2, v + 3], i); i += 6;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("aT", new THREE.BufferAttribute(tt, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
  return g;
}

// ---------- Freie Stadt um das Blatt ----------
// Blöcke im Raster um das Blatt (freier Streifen STADT.lane am Blatt), jeder in k Grundstücke geteilt, Höhe nach Abstand: Dachlinie höchstens knapp unter dem Blatt-Minimum, nach außen niedriger; wenige
// Türme (ab turmAb Abstand, bis turmUeber über dem Blatt-Minimum), ein Landmarken-Turm. Alle Gruppen (Haus samt Aufsatz) bekommen eine Wertung aus Zufall und Abstand: die besten füllen die Restzahl.
// frei (nur #stadt=haus): Liste gesperrter Kreise [cx, cz, r] (Umkreis der Häuser samt Rand); ein Block, dessen Rechteck näher als r an der Mitte liegt, entfällt; dann entfällt der freie Streifen am Blatt und es wird auch zwischen den Häusern gebaut.
function aussenBauen(rect, dach, rest, seed, frei = null) {
  const [X0, X1, Z0, Z1] = rect, R = STADT.raster, A = STADT.aussen, F = STADT.fuss, H0 = dach - F - 1, L = STADT.landmarke;
  const lm = { x: X0 + L.dx, z: Z0 + L.dz }, lmBoxen = [], bloecke = [];
  const dAbst = (cx, cz) => Math.hypot(Math.max(X0 - cx, 0, cx - X1), Math.max(Z0 - cz, 0, cz - Z1));
  for (let z = Z0 - A; z < Z1 + A; z += R) for (let x = X0 - A; x < X1 + A; x += R) {
    const x0 = x + STADT.strasse / 2, z0 = z + STADT.strasse / 2, x1 = x + R - STADT.strasse / 2, z1 = z + R - STADT.strasse / 2, d = dAbst((x0 + x1) / 2, (z0 + z1) / 2);
    if (d > A || (frei ? frei.some(c => Math.hypot(Math.max(x0 - c[0], 0, c[0] - x1), Math.max(z0 - c[1], 0, c[1] - z1)) < c[2]) : (x1 > X0 - STADT.lane && x0 < X1 + STADT.lane && z1 > Z0 - STADT.lane && z0 < Z1 + STADT.lane))) continue;   // Rand der Stadt; freier Streifen am Blatt (haus: Parzellen samt Rand)
    if (Math.hypot((x0 + x1) / 2 - lm.x, (z0 + z1) / 2 - lm.z) < 11) continue;                                               // Platz für die Landmarke
    bloecke.push([x0, z0, x1, z1, d]);
  }
  { const w = 8, h = L.hoehe, c = [lm.x, lm.z];   // Landmarke: Sockel, schlanker Schaft, Aufsatz, Mast
    lmBoxen.push([c[0] - w, c[1] - w, c[0] + w, c[1] + w, F, F + 1.5, .5], [c[0] - 2.6, c[1] - 2.6, c[0] + 2.6, c[1] + 2.6, F + 1.5, F + h, .5], [c[0] - 1.7, c[1] - 1.7, c[0] + 1.7, c[1] + 1.7, F + h, F + h + 5, .5], [c[0] - .4, c[1] - .4, c[0] + .4, c[1] + .4, F + h + 5, F + h + 17, .5]); }
  const erzeugen = kMittel => {
    const rng = mulberry32(seed), gr = [];
    for (const [x0, z0, x1, z1, d] of bloecke) {
      const dn = d / A, r0 = rng(), r1 = rng(), hcap = H0 * (1 - .55 * dn);
      if (r0 > .3 + .7 * Math.pow(1 - dn, 1.5)) continue;                                              // Block bleibt leer (Platz), nach außen häufiger
      if (d >= STADT.turmAb && r1 < STADT.turmAnteil) {                                                // Turmblock: Podest und Turm
        const po = 2 + rng() * 2, tw = (x1 - x0) * (.45 + .2 * rng()), th = (dach + STADT.turmUeber - F) * (.5 + .5 * rng()), cx = (x0 + x1) / 2 + (rng() - .5), cz = (z0 + z1) / 2 + (rng() - .5);
        gr.push({ s: rng() * .3 + dn, k: [[x0 + .15, z0 + .15, x1 - .15, z1 - .15, F, F + po, rng()], [cx - tw / 2, cz - tw / 2, cx + tw / 2, cz + tw / 2, F + po, F + po + th, rng()]] }); continue;
      }
      const teilen = (a0, b0, a1, b1, k) => {                                                          // Block rekursiv in k Grundstücke teilen
        if (k <= 1 || Math.max(a1 - a0, b1 - b0) < 2.6) return grundstueck(a0, b0, a1, b1);
        const k1 = clamp(Math.round(k * (.36 + .28 * rng())), 1, k - 1), q = clamp(k1 / k + (rng() - .5) * .12, .28, .72);
        if (a1 - a0 >= b1 - b0) { const m = a0 + (a1 - a0) * q; teilen(a0, b0, m, b1, k1); teilen(m, b0, a1, b1, k - k1); } else { const m = b0 + (b1 - b0) * q; teilen(a0, b0, a1, m, k1); teilen(a0, m, a1, b1, k - k1); }
      };
      const grundstueck = (a0, b0, a1, b1) => {
        const g = () => .07 + .13 * rng(); let p0 = a0 + g(), p1 = a1 - g(), q0 = b0 + g(), q1 = b1 - g();
        if (p1 - p0 < .7 || q1 - q0 < .7) { p0 = a0; p1 = a1; q0 = b0; q1 = b1; }
        const w = p1 - p0, dd = q1 - q0, u = rng();
        let h = (u < .5 - .2 * (1 - dn) ? 2 + rng() * 5 : u < .92 ? 5 + rng() * hcap * .5 : hcap * (.6 + .4 * rng())) * (.8 + .4 * rng());
        h = Math.min(h, hcap, 2 + 3.2 * Math.sqrt(w * dd));
        if (h < .8) return;
        const k = [[p0, q0, p1, q1, F, F + h, rng()]];
        if (w * dd >= 3 && h >= 4 && rng() < .26) {                                                   // Aufsatz: kleinerer Quader auf dem Dach
          const f = .4 + .3 * rng(), aw = w * f, ad = dd * f, ax = p0 + (w - aw) * (.15 + .7 * rng()), az = q0 + (dd - ad) * (.15 + .7 * rng());
          k.push([ax, az, ax + aw, az + ad, F + h, F + h + .7 + rng() * Math.min(3, h * .3), rng()]);
        }
        gr.push({ s: rng() + 1.3 * dn, k });
      };
      teilen(x0, z0, x1, z1, clamp(Math.round(kMittel * (.6 + .8 * rng())), 1, 30));
    }
    return gr;
  };
  const ziel = rest - lmBoxen.length;
  let gr = [], km = clamp(ziel * 1.5 / Math.max(1, bloecke.length), 1, 10);
  for (let it = 0; it < 8; it++) { gr = erzeugen(km); const z = gr.reduce((s, g) => s + g.k.length, 0); if (z >= ziel * 1.05 || km >= 30) break; km *= Math.pow(ziel * 1.1 / Math.max(1, z), .9); }
  gr.sort((a, b) => a.s - b.s);
  const out = lmBoxen.slice();
  for (const g of gr) { const frei = rest - out.length; if (frei <= 0) break; out.push(...(g.k.length <= frei ? g.k : g.k.slice(0, frei))); }
  return out;
}

// ---------- Aufbau ----------
// o: THREE (Bündel des Kerns), scene, U (gemeinsame Uniforms mit haze, hazeF), blatt (Modell, blatt.js), BLATT (stationen.js), parzellen [[x0, x1, z0, z1]] der Szenen (Welt, wie I.fp),
// y0 (Höhe der Blattfläche über dem Modell, im Kern -.04 - BOGEN.h), wake (Bildschleife wecken), n (Quaderzahl, 2000 bis 20000),
// modus: "an" (Stützen unter dem Blatt, Standard) oder "haus" (Blatt unsichtbar, ein Haus je Szene), blattGr: die Gruppe des Blatts im Kern (wird im Modus "haus" ausgeblendet, bei dispose zurückgeholt)
export function stadtBauen(o) {
  const { THREE, scene, U, blatt, BLATT, parzellen = [], y0 = 0, wake = () => {}, blattGr = null } = o, haus = o.modus === "haus";
  if (!blatt) { console.warn("Stadt: kein gefaltetes Blatt (Breitbild, #blatt=an), nichts gebaut"); return null; }
  const n = clamp(Math.round(+o.n || STADT.standard), STADT.min, STADT.max), t0 = performance.now(), rect = BLATT.RECHT;
  let st = null, lock = 1, aussen;
  if (haus) {
    // Häuser unter den Szenen (je Szene ein Achteck mit eigenem ebenem Dach); Außenstadt um die Häuser und in den Lücken außerhalb der Gassen, Dachlinie mindestens STADT.haus.ueber unter dem tiefsten Dach
    st = haeuserBauen(blatt, parzellen, y0);
    const frei = st.haeuser.map(h => [h.c[0], h.c[1], h.rc + STADT.haus.rand]);
    aussen = aussenBauen(rect, Math.min(st.tief - STADT.haus.ueber, blatt.tiefe + y0), Math.max(0, n - st.haeuser.length), STADT.seed, frei);
  } else {
    // Stützen, bei Bedarf gelockert, bis sie in das Budget passen; der Rest geht nach außen
    for (let it = 0; it < 6; it++) {
      st = stuetzenBauen(blatt, rect, parzellen, y0, mulberry32(STADT.seed ^ 0x9e3779b9), lock);
      if (st.liste.length <= n * STADT.stuetze.budget || it === 5) break;
      lock *= 1.7;
    }
    aussen = aussenBauen(rect, st.tief, Math.max(0, n - st.liste.length), STADT.seed);
  }
  const alle = st.liste.concat(aussen);
  // Kacheln über das ganze Gebiet, je Kachel ein Mesh; Quader nach ihrer Mitte
  const T = STADT.kacheln, gx0 = rect[0] - STADT.aussen, gz0 = rect[2] - STADT.aussen, kx = (rect[1] - rect[0] + 2 * STADT.aussen) / T, kz = (rect[3] - rect[2] + 2 * STADT.aussen) / T, kacheln = Array.from({ length: T * T }, () => []);
  for (const q of alle) kacheln[clamp(Math.floor(((q[1] + q[3]) / 2 - gz0) / kz), 0, T - 1) * T + clamp(Math.floor(((q[0] + q[2]) / 2 - gx0) / kx), 0, T - 1)].push(q);
  const col = h => new THREE.Color(h), V3 = (a, b, c) => new THREE.Vector3(a, b, c), haze = { uHaze: U.haze, uHazeF: U.hazeF, uFog: { value: new THREE.Vector2(...PAL.dunst) } };   // Dunst: dieselben Uniform-Objekte wie die Welt
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS_QUADER, uniforms: { ...haze,
    uLit: { value: col(PAL.licht) }, uSide: { value: col(PAL.lichtSeite) }, uShade: { value: col(PAL.schatten) }, uAOC: { value: col(PAL.verdeckungFarbe) }, uL: { value: V3(...PAL.lichtRichtung).normalize() },
    uSoft: { value: new THREE.Vector2(PAL.weichVon, PAL.weichBis) }, uAO: { value: new THREE.Vector2(PAL.verdeckung, PAL.verdeckungHoehe) }, uFuss: { value: STADT.fuss },
    uLP: { value: V3(PAL.linien.abstand, PAL.linien.alpha, PAL.linien.breite) }, uLineC: { value: col(PAL.linien.farbe) }, uVar: { value: PAL.tonSpreizung },
    // Schattenkarte der Szenen: im Modus "haus" dieselben Uniform-Objekte wie das Papier des Kerns (Wert wechselt je Szene), sonst ausgeschaltet (uSMP.x = 0)
    ...(haus ? { uSM: U.sm, uSMM: U.smm, uSMP: U.smp, uShC: U.shc } : { uSM: { value: null }, uSMM: { value: new THREE.Matrix4() }, uSMP: { value: new THREE.Vector4(0, 1 / 1024, .5, .03) }, uShC: { value: V3(1, 1, 1) } }) } });
  const gruppe = new THREE.Group(), geos = [];
  gruppe.name = "stadt";
  for (const liste of kacheln) if (liste.length) { const g = netzBauen(THREE, liste); geos.push(g); gruppe.add(new THREE.Mesh(g, mat)); }
  if (haus) { const rh = mulberry32(STADT.seed ^ 0x51ed270b); for (const h of st.haeuser) { const g = hausNetz(THREE, h, STADT.fuss, rh()); geos.push(g); gruppe.add(new THREE.Mesh(g, mat)); } }   // ein Mesh je Haus
  // Stadtboden: große helle Fläche auf der Fußhöhe, weit über die Stadt hinaus (die Kamera sieht bis 1500, der Dunst deckt ab 1100 alles zu)
  const bodenGeo = new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), bodenMat = new THREE.ShaderMaterial({ vertexShader: VS_BODEN, fragmentShader: FS_BODEN, uniforms: { ...haze, uCol: { value: col(PAL.boden) } } });
  const boden = new THREE.Mesh(bodenGeo, bodenMat);
  boden.frustumCulled = false; boden.position.set((rect[0] + rect[1]) / 2, STADT.fuss, (rect[2] + rect[3]) / 2); gruppe.add(boden);
  scene.add(gruppe);
  if (haus && blattGr) blattGr.visible = false;   // das gefaltete Blatt (Papier, Papierkanten, Kantenschatten; Bastellinien nur mit BASTELLINIEN) ist unsichtbar; der Boden des Kerns ist schon aus
  const stat = haus
    ? { modus: "haus", quader: alle.length, haeuser: st.haeuser.length, aussen: aussen.length, n, drawCalls: gruppe.children.length, fuss: STADT.fuss, dachTief: +st.tief.toFixed(2), dachHoch: +st.hoch.toFixed(2),
      gasse: +st.gasse.toFixed(2), verkleinert: st.verkleinert, ms: Math.round(performance.now() - t0) }
    : { quader: alle.length, stuetzen: st.liste.length, aussen: aussen.length, n, drawCalls: gruppe.children.length, fuss: STADT.fuss, dach: +st.tief.toFixed(2), lockerung: +lock.toFixed(2),
      spaltSzene: +st.spaltSzene.toFixed(2), spaltAlle: +st.spaltAlle.toFixed(2), ms: Math.round(performance.now() - t0) };
  console.info("Stadt:", stat);
  if (haus && st.verkleinert.length) console.info("Stadt (Haus): Häuser wegen der Gasse verkleinert", st.verkleinert);
  wake();
  return { gruppe, stat, get visible() { return gruppe.visible; }, set visible(v) { gruppe.visible = !!v; if (haus && blattGr) blattGr.visible = !v; wake(); },
    dispose() { scene.remove(gruppe); if (haus && blattGr) blattGr.visible = true; for (const g of geos) g.dispose(); bodenGeo.dispose(); mat.dispose(); bodenMat.dispose(); wake(); } };
}
