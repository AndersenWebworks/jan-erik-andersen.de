// Gefaltetes Blatt (Erik, 11.11.2026, Test; nur mit dem Schalter BLATT_AN in kern.js: window.FAHRT_BLATT oder #blatt=an, zusammen mit der Schleife und der Welt „schlicht“).
// Die Welt ist ein großer Bogen Papier mit Falzen. Die Szenen stehen auf ebenen Feldern verschiedener Höhe, dazwischen liegen Rampen, eine Klappe und eine Papiertreppe; in der Mitte fällt das
// Blatt über Böschungen zu einem tiefen, leeren Mittelfeld ab, und ein Schnitt trennt das Ende der Runde (hoch) vom Anfang (tief). Alle Zahlen stehen in stationen.js (BLATT).
// Aufbau: Jeder Falz ist eine gerade Linie vom Ring (Radius RING um die Mitte P) bis zum Blattrand. Eine Rampe liegt zwischen zwei parallelen Falzen (damit ist sie eben), die Treppe besteht aus
// parallelen Setzstufen (senkrecht) mit waagerechten Tritten dazwischen. Zwischen zwei Falzen liegt ein Feld (ebenes Vieleck bis zum Blattrand); innen fallen Böschungen vom Ring zum Mittelfeld
// (der Ring, um die Mitte verkleinert), unter einem ebenen Feld als ebenes Viereck, unter einer Rampe als zwei Dreiecke. Höhe = Stufen · STUFE, bezogen auf die Ebene der Szene im Feld.
// Reine Rechnung ohne three.js (die Prüfskripte in tmp/schleife laden diese Datei in Node); die Netze baut blattBauen() mit dem THREE des Kerns.
const RAD = Math.PI / 180;

export function blattModell(T) {
  const ST = T.STUFE, P = T.P, [X0, X1, Z0, Z1] = T.RECHT, RI = T.RING, SM = T.MITTE.r / RI, HM = T.MITTE.h * ST;
  const wink = p => { const a = Math.atan2(p[1] - P[1], p[0] - P[0]) / RAD; return a < 0 ? a + 360 : a; };
  const um = (a, b) => ((b - a) % 360 + 360) % 360;                       // Winkel von a nach b im Umlaufsinn (0° = +x, 90° = +z)
  const innen = p => [P[0] + (p[0] - P[0]) * SM, P[1] + (p[1] - P[1]) * SM];   // Ecke des Mittelfelds unter einer Ecke des Rings
  // Falzlinie durch Q in Richtung u (nach außen): A Anfang am Ring, B Ende am Blattrand, n quer dazu in Fahrtrichtung
  function falz(Q, u) {
    const wx = Q[0] - P[0], wz = Q[1] - P[1], b = wx * u[0] + wz * u[1], t = -b + Math.sqrt(b * b - (wx * wx + wz * wz - RI * RI));
    const A = [Q[0] + t * u[0], Q[1] + t * u[1]];
    let e = 1e9;
    if (u[0] > 1e-9) e = Math.min(e, (X1 - A[0]) / u[0]); else if (u[0] < -1e-9) e = Math.min(e, (X0 - A[0]) / u[0]);
    if (u[1] > 1e-9) e = Math.min(e, (Z1 - A[1]) / u[1]); else if (u[1] < -1e-9) e = Math.min(e, (Z0 - A[1]) / u[1]);
    return { A, B: [Math.max(X0, Math.min(X1, A[0] + e * u[0])), Math.max(Z0, Math.min(Z1, A[1] + e * u[1]))], u, n: [-u[1], u[0]] };
  }
  // Falze in Fahrtrichtung, beginnend mit dem Schnitt. hv, hn: Höhe davor und dahinter (Welteinheiten); art "schnitt", "falz" (falte 0 Tal, 1 Berg) oder "stufe" (Setzstufe)
  const L = [], treppen = [];
  let h = T.FALZE[T.FALZE.length - 1].h;
  for (const f of T.FALZE) {
    const w = f.w * RAD, r = f.r || RI, d = (f.d === undefined ? f.w : f.d) * RAD, u = [Math.cos(d), Math.sin(d)], n = [-u[1], u[0]], Q = [P[0] + r * Math.cos(w), P[1] + r * Math.sin(w)];
    const ab = q => [Q[0] + q * n[0], Q[1] + q * n[1]];
    if (f.art === "schnitt") L.push({ ...falz(Q, u), art: "schnitt", hv: h * ST, hn: f.h * ST });
    else if (f.art === "treppe") {
      const t = f.b / (f.n - 1), k = (f.h - h) / f.n * ST;
      for (let j = 0; j < f.n; j++) L.push({ ...falz(ab(j * t), u), art: "stufe", hv: h * ST + j * k, hn: h * ST + (j + 1) * k });
      treppen.push({ Q, u, n, t, k, y0: h * ST, bis: (f.n - 1) * t, A: L[L.length - f.n].A });
    } else {
      const auf = f.h > h ? 1 : 0;
      L.push({ ...falz(Q, u), art: "falz", falte: 1 - auf, hv: h * ST, hn: h * ST }, { ...falz(ab(f.b), u), art: "falz", falte: auf, hv: f.h * ST, hn: f.h * ST });
    }
    h = f.h;
  }
  const NL = L.length;
  // Blattrand im Umlaufsinn: Lauflänge eines Randpunkts ab der Ecke (X1, Z0) und die Ecken zwischen zwei Randpunkten
  const LZ = Z1 - Z0, LX = X1 - X0, UMF = 2 * (LZ + LX), ECK = [[X1, Z0, 0], [X1, Z1, LZ], [X0, Z1, LZ + LX], [X0, Z0, 2 * LZ + LX]];
  const lauf = p => Math.abs(p[0] - X1) < 1e-6 && p[1] < Z1 - 1e-6 ? p[1] - Z0 : Math.abs(p[1] - Z1) < 1e-6 && p[0] > X0 + 1e-6 ? LZ + X1 - p[0] : Math.abs(p[0] - X0) < 1e-6 && p[1] > Z0 + 1e-6 ? LZ + LX + Z1 - p[1] : 2 * LZ + LX + p[0] - X0;
  const lm = (a, b) => ((b - a) % UMF + UMF) % UMF;
  const ecken = (a, b) => { const la = lauf(a), lb = lm(la, lauf(b)); return ECK.map(c => [c[0], c[1], lm(la, c[2])]).filter(c => c[2] > 1e-6 && c[2] < lb - 1e-6).sort((p, q) => p[2] - q[2]).map(c => [c[0], c[1]]); };
  // Felder: je Falz k das Stück bis zum nächsten Falz. rand: Punkte am Blattrand, ring: Punkte am Ring (samt den zusätzlichen Ecken ECKEN), y(p): Höhe im Feld (eben; Rampe: linear quer zum Falz)
  const FELD = [];
  for (let k = 0; k < NL; k++) {
    const g = L[k], e = L[(k + 1) % NL], dy = e.hv - g.hn, br = (e.A[0] - g.A[0]) * g.n[0] + (e.A[1] - g.A[1]) * g.n[1];
    const y = Math.abs(dy) < 1e-9 ? () => g.hn : p => g.hn + dy * ((p[0] - g.A[0]) * g.n[0] + (p[1] - g.A[1]) * g.n[1]) / br;
    const a0 = wink(g.A), sp = um(a0, wink(e.A));
    const zus = (T.ECKEN || []).filter(w => um(a0, w) > .5 && um(a0, w) < sp - .5).sort((p, q) => um(a0, p) - um(a0, q)).map(w => [P[0] + RI * Math.cos(w * RAD), P[1] + RI * Math.sin(w * RAD)]);
    FELD.push({ g, e, y, eben: Math.abs(dy) < 1e-9, rand: [g.B, ...ecken(g.B, e.B), e.B], ring: [g.A, ...zus, e.A] });
  }
  // Flächen (ebene Vielecke im Raum, [x, y, z] im Umlauf): Felder, Böschungen, Mittelfeld. Sie tragen auch die Höhenfunktion.
  const V3 = (p, y) => [p[0], y, p[1]], FL = [], mitte = [];
  for (const F of FELD) {
    FL.push([...F.rand, ...F.ring.slice().reverse()].map(p => V3(p, F.y(p))));
    for (let i = 0; i + 1 < F.ring.length; i++) {
      const a = F.ring[i], b = F.ring[i + 1], ya = F.y(a), yb = F.y(b), ma = V3(innen(a), HM), mb = V3(innen(b), HM);
      if (Math.abs(ya - yb) < 1e-9) FL.push([V3(a, ya), V3(b, yb), mb, ma]); else FL.push([V3(a, ya), V3(b, yb), mb], [V3(a, ya), mb, ma]);
      mitte.push(ma);
    }
  }
  FL.push(mitte);
  // Lage je Fläche: Grundriss, Umgrenzung und Ebene y = e0 + e1·x + e2·z (Normale nach Newell)
  const LAGE = FL.map(q => {
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
    const d = nx * q[0][0] + ny * q[0][1] + nz * q[0][2];
    return { q, e: [d / ny, -nx / ny, -nz / ny], b: [Math.min(...q.map(p => p[0])), Math.max(...q.map(p => p[0])), Math.min(...q.map(p => p[2])), Math.max(...q.map(p => p[2]))] };
  });
  const drin = (q, x, z) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][2] > z) !== (q[j][2] > z) && x < (q[j][0] - q[i][0]) * (z - q[i][2]) / (q[j][2] - q[i][2]) + q[i][0]) c = !c; return c; };
  // Höhe des Blatts an (x, z): Ebene der Szene, die dort stünde (Welteinheiten; Feld der Eröffnung = 0). Außerhalb des Blatts gilt der nächste Randpunkt.
  // weich: die Treppe zählt als Rampe durch die Vorderkanten der Stufen (für die Kamera, die nicht jede Stufe mitmachen soll); sie beginnt eine Trittbreite vor der ersten Setzstufe
  function hoehe(x, z, weich = false, nochmal = true) {
    x = Math.max(X0, Math.min(X1, x)); z = Math.max(Z0, Math.min(Z1, z));
    let y = null;
    for (const f of LAGE) if (x >= f.b[0] && x <= f.b[1] && z >= f.b[2] && z <= f.b[3] && drin(f.q, x, z)) { y = f.e[0] + f.e[1] * x + f.e[2] * z; break; }
    if (y === null) return nochmal ? hoehe(x + (P[0] - x) * 1e-5 - (P[1] - z) * 2e-6, z + (P[1] - z) * 1e-5 + (P[0] - x) * 2e-6, weich, false) : 0;      // genau auf einer Kante: ein Haar zur Mitte und quer dazu (die Kanten der Böschungen laufen radial, ein Haar nur zur Mitte bliebe darauf; 12.11.2026)
    if (weich) for (const t of treppen) {
      const q = (x - t.Q[0]) * t.n[0] + (z - t.Q[1]) * t.n[1];
      if (q >= -t.t && q <= t.bis && (x - t.A[0]) * t.u[0] + (z - t.A[1]) * t.u[1] >= 0) y = Math.max(y, t.y0 + t.k * (q + t.t) / t.t);
    }
    return y;
  }
  // Falze, die die Strecke a → b im Grundriss kreuzen (ohne den Schnitt), der Reihe nach: { t Anteil der Strecke, x, z, f Falz }
  function kreuze(a, b) {
    const out = [], dx = b[0] - a[0], dz = b[1] - a[1];
    for (const f of L) {
      if (f.art === "schnitt") continue;
      const ex = f.B[0] - f.A[0], ez = f.B[1] - f.A[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-12) continue;
      const wx = f.A[0] - a[0], wz = f.A[1] - a[1], t = (wx * ez - wz * ex) / den, s = (wx * dz - wz * dx) / den;
      if (t >= 0 && t < 1 && s >= 0 && s <= 1) out.push({ t, x: a[0] + dx * t, z: a[1] + dz * t, f });
    }
    return out.sort((p, q) => p.t - q.t);
  }
  // Weg auf dem Blatt: aus dem Grundriss pl ([x, z], dicht abgetastet) die Punkte [x, y, z] auf der Höhe des Blatts. An jedem Falz steht ein eigener Knickpunkt, an einer Setzstufe zwei
  // (unten und oben, um `vor` vor der Wand auf der tiefen Seite). Abtastpunkte näher als `nah` an einem Knick entfallen, damit der Kern die Ecke runden kann.
  function spur(pl, vor = .02, nah = .3) {
    const out = [];
    for (let i = 0; i < pl.length; i++) {
      const a = pl[i]; out.push([a[0], hoehe(a[0], a[1]), a[1], 0]);
      if (i + 1 === pl.length) break;
      const b = pl[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      for (const k of kreuze(a, b)) {
        const f = k.f, hin = dx * f.n[0] + dz * f.n[1] > 0, y0 = hin ? f.hv : f.hn, y1 = hin ? f.hn : f.hv;
        if (f.art === "stufe") { const s = (y1 > y0 ? -vor : vor) / l, x = k.x + dx * s, z = k.z + dz * s; out.push([x, y0, z, 1], [x, y1, z, 1]); }
        else out.push([k.x, y0, k.z, 1]);
      }
    }
    const kn = out.filter(p => p[3]);
    return out.filter((p, i) => p[3] || i === 0 || i === out.length - 1 || !kn.some(q => Math.hypot(q[0] - p[0], q[2] - p[2]) < nah)).map(p => [p[0], p[1], p[2]]);
  }

  // ---------- Geometrie ----------
  // Vieleck im Grundriss in Dreiecke teilen (Ohren abschneiden; die Felder sind am Ring eingezogen, also nicht konvex)
  function ohren(q) {
    const idx = q.map((_, i) => i), out = [];
    const fl = (a, b, c) => (q[b][0] - q[a][0]) * (q[c][2] - q[a][2]) - (q[b][2] - q[a][2]) * (q[c][0] - q[a][0]);
    let A = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; A += a[0] * b[2] - b[0] * a[2]; }
    const sg = A < 0 ? -1 : 1;
    for (let wache = 0; idx.length > 3 && wache < 500; wache++) {
      let ohr = -1;
      for (let i = 0; i < idx.length && ohr < 0; i++) {
        const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length];
        if (fl(a, b, c) * sg <= 1e-9) continue;
        if (!idx.some(j => j !== a && j !== b && j !== c && fl(a, b, j) * sg > 0 && fl(b, c, j) * sg > 0 && fl(c, a, j) * sg > 0)) ohr = i;
      }
      if (ohr < 0) break;
      out.push([idx[(ohr + idx.length - 1) % idx.length], idx[ohr], idx[(ohr + 1) % idx.length]]); idx.splice(ohr, 1);
    }
    for (let i = 1; i + 1 < idx.length; i++) out.push([idx[0], idx[i], idx[i + 1]]);
    return out;
  }
  // dicke: Papierdicke an den freien Kanten (Blattrand, Schnitt). Ergebnis: pos (Dreiecke), kante (Haarlinie der freien Kanten, Punktpaare),
  // linie { pos, s, t } (Bastellinien, Punktpaare: s Weg entlang der Linie, t 0 Talfalte, 1 Bergfalte)
  function netz(dicke) {
    const tri = [], kante = [], lp = [], ls = [], lt = [];
    for (const q of FL) for (const [a, b, c] of ohren(q)) tri.push(q[a], q[b], q[c]);
    const wand = (a, b, c, d) => tri.push(a, b, c, a, c, d);
    const linie = (pts, art) => { let s = 0; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); lp.push(...a, ...b); ls.push(s, s + l); lt.push(art, art); s += l; } };
    // freie Kante a → b: Streifen der Papierdicke nach unten, Haarlinie oben und unten
    const frei = (a, b) => { const a2 = [a[0], a[1] - dicke, a[2]], b2 = [b[0], b[1] - dicke, b[2]]; wand(a, b, b2, a2); kante.push(...a, ...b, ...a2, ...b2); };
    for (const F of FELD) {
      for (let i = 0; i + 1 < F.rand.length; i++) frei(V3(F.rand[i], F.y(F.rand[i])), V3(F.rand[i + 1], F.y(F.rand[i + 1])));
      // Bastellinien: Kante des Felds am Ring (Bergfalte), Kante des Mittelfelds (Talfalte), Falten der Böschung an den zusätzlichen Ecken (Talfalte)
      linie(F.ring.map(p => V3(p, F.y(p))), 1); linie(F.ring.map(p => V3(innen(p), HM)), 0);
      for (const p of F.ring.slice(1, -1)) linie([V3(p, F.y(p)), V3(innen(p), HM)], 0);
    }
    for (const f of L) {
      const M = V3(innen(f.A), HM), Av = V3(f.A, f.hv), An = V3(f.A, f.hn), Bv = V3(f.B, f.hv), Bn = V3(f.B, f.hn);
      if (f.art === "schnitt") { frei(Av, Bv); frei(Bn, An); frei(M, Av); frei(An, M); kante.push(...Bv, Bv[0], Bv[1] - dicke, Bv[2], ...Bn, Bn[0], Bn[1] - dicke, Bn[2]); }
      else if (f.art === "stufe") {
        // Setzstufe: senkrechte Wand vom Blattrand bis zum Ring, darunter ein senkrechter Zwickel zwischen den beiden Böschungen; oben Berg-, unten Talfalte
        wand(Bv, Av, An, Bn); tri.push(Av, An, M); kante.push(...Bv, ...Bn);
        linie([Bn, An, M], f.hn > f.hv ? 1 : 0); linie([Bv, Av, M], f.hn > f.hv ? 0 : 1);
      } else linie([Bv, Av, M], f.falte);
    }
    return { pos: new Float32Array(tri.flat()), kante: new Float32Array(kante), linie: { pos: new Float32Array(lp), s: new Float32Array(ls), t: new Float32Array(lt) } };
  }
  return { hoehe, spur, kreuze, netz, falze: L, felder: FELD, flaechen: FL, tiefe: HM };
}

// ---------- Netze (THREE kommt vom Kern) ----------
// Material der Bastellinien: gestrichelt (Talfalte) bzw. Strich–Punkt (Bergfalte), Teilung `strich` in Welteinheiten; die Linie liegt ein Haar über dem Papier (mit der Entfernung etwas mehr,
// Linien haben keinen Polygonversatz) und läuft mit dem Papier in den Dunst aus. uA: Deckkraft (der Kern blendet sie am Startbild aus)
export function blattLinienMaterial(THREE, farbe, far, strich) {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(farbe) }, uFar: far, uA: { value: 0 }, uS: { value: strich } },
    vertexShader: `attribute float aS; attribute float aT; varying float vS; varying float vT; varying float vDepth;
      void main() {
        vS = aS; vT = aT;
        vec4 wp = modelMatrix * vec4(position, 1.0); vDepth = -(viewMatrix * wp).z;
        wp.y += .012 + .0008 * vDepth;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `uniform vec3 uCol; uniform vec2 uFar; uniform float uA; uniform float uS; varying float vS; varying float vT; varying float vDepth;
      void main() {
        float m = fract(vS / (vT < .5 ? uS : uS * 1.6));
        float an = vT < .5 ? step(m, .56) : max(step(m, .56), step(.74, m) * step(m, .82));
        if (an < .5) discard;
        float a = uA * (1.0 - smoothstep(uFar.x, uFar.y, vDepth));
        if (a < .004) discard;
        gl_FragColor = vec4(uCol, a);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false
  });
}
// Material der Haarlinie an freien Papierkanten (Blattrand, Schnitt, Bögen der Szenen; Zusammenbau 12.11.2026): durchgezogen, läuft wie das Papier mit der Tiefe in den Dunst aus
// (far: gemeinsame Grenzen mit dem Papier, auf dem sie liegt; uA: Deckkraft, vom Kern gesetzt). Vorher eine LineBasicMaterial ohne Dunst: ferne Kanten standen als Tuschestrich im Dunst.
export function blattKantenMaterial(THREE, farbe, far, deck) {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(farbe) }, uFar: far, uA: deck || { value: 0 } },
    vertexShader: "varying float vDepth; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }",
    fragmentShader: `uniform vec3 uCol; uniform vec2 uFar; uniform float uA; varying float vDepth;
      void main() {
        float a = uA * (1.0 - smoothstep(uFar.x, uFar.y, vDepth));
        if (a < .004) discard;
        gl_FragColor = vec4(uCol, a);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false
  });
}
// Netze des Blatts in eine Gruppe: Papierfläche, Haarlinie der freien Kanten, Bastellinien
export function blattBauen(THREE, N, papier, kanteMat, linieMat) {
  const gr = new THREE.Group(), g1 = new THREE.BufferGeometry(), g2 = new THREE.BufferGeometry(), g3 = new THREE.BufferGeometry();
  g1.setAttribute("position", new THREE.BufferAttribute(N.pos, 3));
  g2.setAttribute("position", new THREE.BufferAttribute(N.kante, 3));
  g3.setAttribute("position", new THREE.BufferAttribute(N.linie.pos, 3)); g3.setAttribute("aS", new THREE.BufferAttribute(N.linie.s, 1)); g3.setAttribute("aT", new THREE.BufferAttribute(N.linie.t, 1));
  const fl = new THREE.Mesh(g1, papier), ka = new THREE.LineSegments(g2, kanteMat), li = new THREE.LineSegments(g3, linieMat);
  fl.frustumCulled = false; fl.renderOrder = -3; ka.frustumCulled = false; li.frustumCulled = false; li.renderOrder = 1;
  gr.add(fl, ka, li);
  return { gr, geos: [g1, g2, g3] };
}
