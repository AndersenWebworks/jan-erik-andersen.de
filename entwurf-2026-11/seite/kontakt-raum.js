// Szene „kontakt“ (Szene 9, Endstation), Raumfassung, zweite Runde (12.11.2026): die alte Szene kontakt.js ist die Grundlage (Modell, Ereignisse, Weg des Punktes, Halte), neu ist nur,
// wie die Schrift steht: frei im Raum in „Inter Plakat“ (hauchdünn gegen sehr fett, Tinte #303033), am Halt mit HTML darüber (raumtext, opsz 32). Die alte Fassung (kontakt.js, kontakt-karte.js,
// kontakt-mass.js) bleibt unverändert und ist der Standard. Schalter: raum-schalter.js (window.RAUM_SZENEN enthält "kontakt" oder #kontakt=raum; #kontakt=alt schaltet aus), Auswahl in folge.js
// und stationen.js (Insel aus kontakt-raum-masse.js, INSEL). Maße und Kamera: kontakt-raum-masse.js; Rezept: werkzeug/haltepunkte/kontakt-raum.mjs.
//
// Ablauf je Halt (werkzeug/haltepunkte/kontakt-raum.mjs):
//   eingang (Durchflug, Stellung der Schiene): ALT die Tafel aus Papier (zwei Pfosten, Tafelfläche) steht im Flug in die Szene aus dem Bogen auf (Gerüst, Bleistiftspur), die Klappkarte liegt darauf,
//            ihr Blatt klappt zu. NEU auf der Fahrt zum Halt kontakt erscheinen „Schreiben Sie mir,“ (Inter 100) und „worum es geht“ (900) frei links neben der Tafel.
//   kontakt:  ALT frontal (az 0, el 4) auf die Tafel, der Punkt steigt vor dem linken Pfosten auf und steckt am linken Kartenrand ein; Ereignis: die Karte klappt auf. NEU die Kamera ist nach links
//            gerückt, das Bild ist [Schriftblock | Tafel]; der Punkt der Seite steht als Schlusspunkt hinter „geht“ auf dem linken Rand der Tafel (Marke „geht“ an der Ecke zur Karte; der Bestand
//            druckte einen Schlusspunkt in der Karte, der entfällt), die Karte bleibt leer (sie trug nur Text), im Ereignis erscheint dazu der Satz unter der Überschrift (Grundlinie = Unterkante der Karte).
//   links:    ALT Ausschnitt auf die Kontaktwege, Ereignis: die drei Zeilen werden zu Links (rote Unterstreichung wächst Zeile für Zeile, kontakt-karte.js); der Punkt stand dort noch an „geht“.
//            NEU das Bild ist [Tafel | Kontaktwege] rechts der Tafel: drei Paare „dünn über fett“ (Art 100 über Wert 700), die auf der Fahrt erscheinen (die Überschrift vergeht dabei); der Punkt läuft
//            durch die Karte (ohne Linie), über den oberen Rand und vor dem rechten Pfosten hinunter bis auf die Höhe der Kartenmitte (Marke „links“); im Ereignis wächst unter jedem Wert die rote
//            Unterstreichung (Ereignis der alten Szene), danach erscheint der Ort; die Werte sind Links (unsichtbare Trefferflächen, nur am Halt).
//   kreis:    UNVERÄNDERT (Commits 5aad989, 6569aab): alle Schrift vergeht am Anfang der Fahrt, der Punkt läuft um die Tafel zum Ausgang und über die Rückfahrt (heimWeg unten) zur Eröffnung: mit
//            gefaltetem Blatt als Flug des Papierfliegers über die Mitte des Blatts, ohne Blatt (hochkant) als S-Bogen am Boden, dann der Anlauf auf das Podest; Stellung des Halts „start“ der Eröffnung
//            (E.szene), Ereignis 1,5 s, dotEnd.
// Korrekturrunde (12.11.2026): Tafel auf 72 % verkleinert (sie ist leer; die Schrift bleibt gleich groß; Abstand der Schrift zum Punkt und zur roten Linie 0,30 statt 0,07, siehe STELL in der Masse-Datei);
// Rückflug: der Papierflieger bekommt eine Haarlinie in Tinte und wächst mit dem Abstand zur Kamera (FERN), die Kamera der Rückfahrt steht hoch über dem Blatt und folgt ihm (Rezept: HEIM_FAHRT, via).
// Weg des Punktes (Tron, kontakt-raum-masse.js weg): der Weg der alten Szene; nur die Marke des Halts links liegt jetzt auf dem rechten Rand (bisher zweimal „geht“), und der Weg endet an der Marke
// „ausgang“, an die mitHeim die Rückfahrt hängt. Hochkant (nicht gestaltet): die Schrift steht gestapelt über der Tafel, dieselben Schritte.
import { tronWeg } from "./tron.js";
import { raumtext } from "./raumtext.js";
import { masse, weg, B_MODELL, BAU, ZEIT, WORTE, ROT } from "./kontakt-raum-masse.js";
import { ZB } from "./kontakt-mass.js";

// Inter (variabel, SIL OFL) aus fonts/ der Seite als „Inter Plakat“ (wie das Muster; eigener Familienname, die übrigen Szenen behalten ihre Schriften). Der Bau der Drucke braucht die geladene Schrift:
// das Modul wartet hier (Wartepunkt auf oberster Ebene), bevor folge.js die Szene baut.
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[kontakt-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Plakate stehen in der Ersatzschrift:", e); }

// Klickbarer Druck (wie neuewebsite-raum.js): Adresse in userData.href, Raycast und Zeiger übernimmt kern.js (K.link)
function verlinken(K, pr, href) { if (!pr || !href) return pr; pr.mesh.userData.href = href; return K.link(pr, href); }

export default function* (K) {
  const { F, R, Q, sm, THREE, narrow: N } = K;
  const PI = Math.PI, fmt = N ? "n" : "d", M = masse(fmt), G = M.G, MM = G.M, C0 = .035, B = B_MODELL;
  const warn = s => console.warn("[kontakt-raum] " + s);
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BOARD = c3("#e9ecf1"), FRAMEC = c3("#d9dce1"), TILE = c3("#f6f8fe");

  // raumtext erst im ersten Animationsschritt anmelden (kern.js: K.fx steht beim Direkteinstieg erst nach dem Bau; wie das Muster); opsz 32 am HTML festhalten (Muster)
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  // ---------- Ablauf aus den Haltepunkten (K.szT, K.hz; alte Szene): rückwärts scrollen spult rückwärts ----------
  // ev: Ereignis am Halt (−1 davor, 0 … 1, 2 danach), fahrt: Fahrt zum Halt (−1 davor, 0 … 1, 2 danach); an(x, [a, b]): 0 → 1 im Fenster [a, b] des Anteils x (null/davor 0, danach 1)
  const hp = name => K.hz && K.hz.stops.find(q => q.name === name);
  const ev = name => { const q = hp(name); if (!q) return null; const t = K.szT || 0; return t < q.an ? -1 : t > q.ru ? 2 : (t - q.an) / Math.max(1e-6, q.ru - q.an); };
  const fahrt = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name); if (j < 1) return null; const a = S[j - 1].ru, b = S[j].an, t = K.szT || 0; return t <= a ? -1 : t >= b ? 2 : (t - a) / Math.max(1e-6, b - a); };
  const an = (x, w, i = 0, stufe = 0) => x === null || x < 0 ? 0 : x >= 2 ? 1 : sm((x - w[0] - stufe * i) / (w[1] - w[0]));
  const bleibt = () => 1 - an(fahrt("kreis"), ZEIT.aus.fahrt);                                  // alles vergeht am Anfang der Rückfahrt
  const kopfBleibt = () => Math.min(bleibt(), 1 - an(fahrt("links"), ZEIT.weg.fahrt));           // Überschrift und Satz vergehen auf der Fahrt zu den Kontaktwegen
  const sicht = {
    anrede: () => Math.min(an(fahrt("kontakt"), ZEIT.kopf.fahrt), kopfBleibt()),
    kopf: () => Math.min(an(fahrt("kontakt"), ZEIT.kopf.fahrt), kopfBleibt()),
    satz: () => Math.min(an(ev("kontakt"), ZEIT.satz.ev), kopfBleibt()),
    art: i => Math.min(an(fahrt("links"), ZEIT.art.fahrt, i, ZEIT.art.stufe), bleibt()),
    wert: i => Math.min(an(fahrt("links"), ZEIT.wert.fahrt, i, ZEIT.wert.stufe), bleibt()),
    ort: () => Math.min(an(ev("links"), ZEIT.ort.ev), bleibt())
  };
  const linkP = i => an(ev("links"), ZEIT.link.ev, i, ZEIT.link.stufe);                           // Unterstreichung der Zeile i (Ereignis links, Zeile für Zeile)
  const wegeAktiv = () => { const q = hp("links"), t = K.szT || 0; return !!q && t >= q.an && t <= q.ru + 1e-4; };   // bedienbar nur am Halt links (alte Szene)

  // ---------- Bogen ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1);
  yield "bogen";

  // ---------- Tafel (ALT, kontakt.js): zwei Pfosten und die Tafelfläche, ein Teil aus dem Bogen. Ruhelage flach hinter dem Scharnier (z = ZB): Punkt (x, y) der stehenden Tafel liegt bei (x, ZB − y) ----------
  const R2 = (x, y) => [x, ZB - y];
  F.part("tafel", B.spur, .03);
  const bd = K.panel(R, [G.bx0, ZB], [G.bx1, ZB], [0, -1], B.tafel[0], B.tafel[1], Q, { over: .05 });
  const bw = G.bw, P = MM.pfosten;
  K.P(bd, [[0, 0], [P, 0], [P, MM.fuss], [0, MM.fuss]], FRAMEC, [.5, .5, 0, .5]);
  K.P(bd, [[bw - P, 0], [bw, 0], [bw, MM.fuss], [bw - P, MM.fuss]], FRAMEC, [.5, .5, 0, .5]);
  K.P(bd, [[0, MM.fuss], [bw, MM.fuss], [bw, G.by1], [0, G.by1]], BOARD);
  yield "tafel";

  // ---------- Klappkarte (ALT): fester Teil auf der Tafel, Blatt am Falz (klappt beim Aufbau zu, im Ereignis des Halts kontakt wieder auf). Die Karte ist leer: sie trug nur Text, der steht jetzt frei ----------
  let leaf;
  const opt = { over: 0, dn: { t0: B.auf[0], d: B.auf[1] } };
  if (!N) {
    const xF = G.falzX;
    F.poly(bd, [R2(G.kx0, G.ky0), R2(xF, G.ky0), R2(xF, G.ky1), R2(G.kx0, G.ky1)], TILE, [.5, 0, .5, .5], .0008);
    leaf = K.panel(bd, R2(xF, G.ky0), R2(xF, G.ky1), [1, 0], B.zu[0], B.zu[1], PI - .05, opt);
    F.poly(leaf, [R2(xF, G.ky0), R2(G.kx1, G.ky0), R2(G.kx1, G.ky1), R2(xF, G.ky1)], TILE, [.5, .5, .5, .35]);
  } else {
    const yF = G.falzY;
    F.poly(bd, [R2(G.kx0, yF), R2(G.kx1, yF), R2(G.kx1, G.ky1), R2(G.kx0, G.ky1)], TILE, [0, .5, .5, .5], .0008);
    leaf = K.panel(bd, R2(G.kx0, yF), R2(G.kx1, yF), [0, 1], B.zu[0], B.zu[1], PI - .1, opt);
    F.poly(leaf, [R2(G.kx0, yF), R2(G.kx1, yF), R2(G.kx1, G.ky0), R2(G.kx0, G.ky0)], TILE, [.35, .5, .5, .5]);
  }
  // Konstruktionsphase (ALT): Gerüst der Tafel vor dem Aufstehen, Bleistiftspur
  F.geruest({ tags: ["tafel"], t0: B.geruest[0], t1: B.geruest[1], du: .02, a: .5 });
  F.spur({ tags: ["tafel"], quiet: [bd, leaf], a: .3 });
  yield "karte";

  // ---------- Freie Schrift (NEU; Teile und Maße: kontakt-raum-masse.js masse().teile) ----------
  // Jeder Druck ist eine Fläche senkrecht zur Blickachse der Haltekamera (Achsen X, Y aus der Ebene E), gelegt mit dem linken Punkt der (letzten) Grundlinie auf B; Sichtbarkeit über sicht (K.szT)
  const E = M.E, X = new THREE.Vector3(...E.X), Y = new THREE.Vector3(...E.Y), Z = new THREE.Vector3().crossVectors(X, Y), QU = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  const richten = (mesh, B3, e, pr) => { mesh.quaternion.copy(QU); mesh.position.copy(B3).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e); mesh.updateMatrix(); };
  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: 0, col: INK, lh: t.lh || 1.2, hi: t.hi || 2, grp: "kr-" + t.halt });
  // Wortlaut: die gesetzten Zeilen müssen zusammengesetzt wörtlich die Texte des Bestands ergeben (inhalt/kontakt.js, WORTE)
  for (const [key, soll] of Object.entries(WORTE)) {
    const ist = M.teile.filter(t => t.wort === key).flatMap(t => t.zeilen).join(" ");
    if (soll !== ist) warn(`Wortlaut ${key} weicht ab: „${ist}“ statt „${soll}“`);
  }
  const drucke = [], links = [];
  for (const t of M.teile) {
    const o = schrift(t);
    let e = t.e;
    if (t.einpassen) e = Math.min(t.e, t.W / K.measure(t.zeilen, o).tw);                            // Satz und Ort: in die Breite des Blocks einpassen (echte Schriftbreite)
    const pr = K.print(t.zeilen, e, 2, o), B3 = new THREE.Vector3(...t.B);
    richten(pr.mesh, B3, e, pr);
    if (!t.einpassen && pr.t.tw * e > t.W * 1.03 + 1e-3) warn(`${t.id}: ${(pr.t.tw * e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); EM in kontakt-raum-masse.js stimmt nicht mit der geladenen Schrift überein (Ersatzschrift?)`);
    const s = t.i !== undefined ? () => sicht[t.id.slice(0, -1)](t.i) : sicht[t.id];
    pr.sched = s;
    rt(pr, { halte: [t.halt], opsz: true });
    t.pr = pr; t.eIst = e; drucke.push(pr);
    if (t.href) {
      // Unterstreichung (Ereignis links, alte Szene: die Zeile wird zum Link): roter Balken unter der Grundlinie, wächst von links auf die Schriftbreite; Rot nur hier und für die Linie
      const tw = pr.t.tw * e, lin = K.decal(8, 2, (x, w, h) => { x.fillStyle = ROT; x.fillRect(0, 0, w, h); }, tw, t.linie.h, 2, .03);
      const L0 = new THREE.Vector3(...E.punkt(t.B[0], t.linie.y)).addScaledVector(Z, .006);
      lin.mesh.quaternion.copy(QU); lin.sched = s;
      const i = t.i;
      K.anim(() => { const p = Math.max(.002, linkP(i)); lin.mesh.scale.x = p; lin.mesh.position.copy(L0).addScaledVector(X, tw * p / 2); lin.mesh.updateMatrix(); });
      // Trefferfläche des Links: unsichtbar (zeichnet nichts), etwas vor der Schrift, mindestens 44 px hoch; bedienbar nur am Halt links, wenn die Zeile unterstrichen ist
      const hw = tw + .5 * e, hh = Math.max(pr.h + .3 * e, .5);
      const hit = K.decal(4, 4, () => {}, hw, hh, 2, .03);
      hit.mesh.quaternion.copy(QU);
      hit.mesh.position.copy(pr.mesh.position).addScaledVector(X, tw / 2 - (pr.w / 2 - pr.t.padX * e)).addScaledVector(Z, .012);
      hit.mesh.updateMatrix();
      hit.sched = () => wegeAktiv() && linkP(i) > .99 ? 1 : 0;
      verlinken(K, hit, t.href);
      links.push({ t, pr, hit, lin });
    }
    yield "teil";
  }
  if (typeof window !== "undefined") window.__kontaktRaum = { M, teile: M.teile.map(t => [t.id, t.pr.t.lines, +(t.pr.t.tw * t.eIst).toFixed(3), +t.W.toFixed(3), +(t.eIst).toFixed(3)]), links };   // Prüfhilfe

  // ---------- Tron-Weg (ALT, kontakt-raum-masse.js weg) ----------
  let heimAktiv = false, heimSpur = null;
  const WEG = (out, inn) => weg(fmt, out, inn, M);
  // Rückfahrt zum Namen (geschlossener Kreis, SZENENBAU 10.1): nur, wenn der Kern die Lage der Eröffnung liefert (heim, heimWeg unten). Sie ist kein Tron-Stück (die Eröffnung steht in der Schleife
  // beliebig gedreht, mit Blatt auch tiefer), sondern eine freie Kurve bzw. der Flug des Papierfliegers; ihre Punkte werden an den fertigen Tron-Weg angehängt, die Marke „ende“ (Halt kreis, punkt: "ende")
  // wandert ans Ende. Ohne Rückfahrt endet der Weg am Ausgang der Insel (Marke „ende“ dort, wie bisher).
  const mitHeim = (W, heim, out) => {
    heimAktiv = false; heimSpur = null;
    const H = heim && !W.fehler.length ? heimWeg(heim, out, C0) : null;
    if (!H) { W.marken.ende = W.marken.ausgang; return W; }
    let s = W.len, last = W.pts[W.pts.length - 1]; const cum = [0], sp = [last.slice()];
    for (const p of H.pts) { s += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]); W.pts.push(p.slice()); last = p; cum.push(s - W.len); sp.push(p.slice()); }
    W.marken.lande = W.marken.ausgang + H.lande; W.marken.ende = s; W.len = s;
    heimAktiv = true; heimSpur = H.flug ? { s0: W.marken.ausgang, s1: W.marken.lande, pts: sp, cum } : null;
    return W;
  };
  // ---------- Papierflieger (Rückflug über das gefaltete Blatt, Lageplan „Rückflug“: am Kontakt faltet sich ein Stück Papier zum Flieger, er dreht eine Runde über die Mitte und landet an der Eröffnung) ----------
  // Ein kleiner Pfeilflieger aus Papier (zwei Flügel mit V-Stellung, ein Kiel), Nase in +z (Matrix4.lookAt legt +z in die Flugrichtung). Er trägt den Punkt: Lage = Punkt auf dem Weg (K.dotL, Szenenkoordinaten),
  // Richtung aus der Flugspur (heimSpur), Querneigung aus der Kurve. Am Ausgang faltet er sich auf (Größe 0 → 1 über die ersten FALT Einheiten), vor der Landung legt er sich wieder flach (Größe → 0).
  // Ohne Blatt (hochkant, oder Lage ohne Höhenunterschied) gibt es keinen Flug und keinen Flieger: der Punkt fährt am Boden.
  const flieger = (() => {
    const g = new THREE.BufferGeometry(), N = [0, 0, .9], C = [0, 0, -.7], L = [.55, .13, -.72], R = [-.55, .13, -.72], K0 = [0, -.24, -.55], K1 = [0, -.02, -.72];
    g.setAttribute("position", new THREE.Float32BufferAttribute([...N, ...L, ...C, ...N, ...C, ...R, ...N, ...K1, ...K0, ...N, ...K0, ...K1], 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, K.paperMaterial("#f5f8fd")); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.visible = false;
    // Haarlinie an allen Kanten (Tinte): das weiße Papier steht sonst weder vor dem Himmel noch im Dunst (Korrekturrunde 12.11.2026: der Flieger war auf dem Dunst nicht zu sehen)
    const ka = new THREE.LineSegments(new THREE.EdgesGeometry(g, 1), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: .85, depthWrite: false })); ka.frustumCulled = false; m.add(ka);
    return K.add(m);
  })();
  // Größe nach Abstand: der Flieger fliegt eine Runde über das ganze Blatt, die Kamera bleibt am Rand und sieht ihn bis auf rund 95 Einheiten; ab FERN.ab Einheiten Abstand wächst er mit dem Abstand (höchstens
  // FERN.max), damit er im Bild gleich groß bleibt (rund 55 bis 80 px Spannweite statt 20)
  const FERN = { ab: 22, max: 4.2 };
  const FALT = 6, _f0 = new THREE.Vector3(), _ft = new THREE.Vector3(), _fm = new THREE.Matrix4(), _fw = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  K.anim(() => {
    const S = heimSpur, s = K.dotS;
    if (!S || s === undefined || s < S.s0 || s > S.s1 || !K.dotL) { flieger.visible = false; return; }
    const u = s - S.s0, c = S.cum, pts = S.pts; let i = 0; while (i + 2 < c.length && c[i + 1] < u) i++;
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 2)];
    _ft.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (_ft.lengthSq() < 1e-9) _ft.set(0, 0, -1); _ft.normalize();
    // Querneigung: Drehung der waagerechten Richtung über die nächsten Punkte (links: positiv)
    const a2 = pts[Math.min(pts.length - 1, i + 6)], h0 = Math.atan2(_ft.x, _ft.z), h1 = Math.atan2(a2[0] - b[0], a2[2] - b[2]), dh = Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0));
    const gr = Math.min(1, u / FALT, (S.s1 - S.s0 - u) / FALT);
    flieger.visible = gr > .01; if (!flieger.visible) return;
    // Ausrichtung in Szenenkoordinaten (nicht Object3D.lookAt: das rechnet in Weltkoordinaten, die Gruppe der Szene ist gedreht): +z des Fliegers = Flugrichtung, dann Querneigung um die Längsachse
    flieger.position.copy(K.dotL); _fm.lookAt(_ft, _f0, UP); flieger.quaternion.setFromRotationMatrix(_fm);
    flieger.rotateZ(Math.max(-.6, Math.min(.6, -dh * 2.2)));
    _fw.copy(K.dotL); if (flieger.parent) _fw.applyMatrix4(flieger.parent.matrixWorld);
    flieger.scale.setScalar(gr * Math.min(FERN.max, Math.max(1, K.camera.position.distanceTo(_fw) / FERN.ab))); flieger.updateMatrix();
  });
  // Bauzustände der Haltepunkte prüfen (Rezept und kontakt-raum-masse.js müssen gleich sein)
  K.post(() => { if (K.__krGeprueft || !K.hz) return; K.__krGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[kontakt-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    // Tron-Weg (start "eingang": der Punkt kommt aus dem Fluss der Szene 8 ohne Sprung; heim: Rückweg zum Namen, kern.js heimFuer, hier mitHeim/heimWeg)
    weg: { tron: ({ out, inn, heim }) => mitHeim(tronWeg(WEG(out, inn), { r: .3 }), heim, out), bHead: 1, start: "eingang", heim: true },
    // Ende der Seite (kern.js, cfg.ende): mit der Rückfahrt hat der Punkt am Namen die Größe des Schlusspunkts der Wortmarke (wortmarke.js: 0,085 em bei e .95); ohne sie bleibt er gleich groß im Bild (r 0)
    dotEnd: { get r() { return heimAktiv ? .085 * .95 : 0; } },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, teile: M.teile }
  };
}

// ---------- Rückfahrt zur Eröffnung (eigene Funktion, 12.11.2026, für die Schleife und das gefaltete Blatt; Drehbuch 9 Abschnitt 4, Lageplan „Rückflug“) ----------
// h = { M: Matrix4.elements (Szenenkoordinaten der Eröffnung → dieser Szene), name: [x, y, z] (Schlusspunkt hinter „Andersen.“ in dieser Szene, Marke „name“ des Wegs der Eröffnung),
//   mit Blatt dazu mitte: [x, z] (Mitte des Blatts, BLATT.P, in dieser Szene), ring: BLATT.RING, hoehe(x, z): Höhe des Papiers in dieser Szene, bezogen auf die Ebene dieser Szene } (kern.js heimFuer).
// In der Schleife steht die Eröffnung beliebig gedreht zu dieser Szene (keine Vielfachen von 90° mehr) und mit Blatt acht Stufen tiefer. Deshalb besteht die Rückfahrt aus drei Teilen:
//   1. vom Ausgang (Laufrichtung −z) eine freie Kurve bis zum Anlaufpunkt A, der in der Eröffnung V Einheiten vor dem Schlusspunkt in dessen Flucht liegt (dort kommt der Punkt wie bisher von vorn,
//      aus der Richtung der Startkamera, an keiner Linie der Eröffnung vorbei). Ohne Blatt ein S-Bogen am Boden (heimBogen: kubischer Hermite-Bogen, Tangenten −z hier und −z der Eröffnung).
//      Mit Blatt der Flug des Papierfliegers (heimFlug): vom Ausgang gleich in eine weite Rechtskurve, deren Kreis bis über die Mitte des Blatts reicht (Radius = halber Abstand zur Mitte), fast eine
//      ganze Runde (RUNDE_MIN bis RUNDE_MAX Grad), dann der kürzeste Dubins-Weg (Kurve – Gerade – Kurve, Radius RB) in die Anflugrichtung −x der Eröffnung: der Flieger kommt von der Mitte her über den Ring auf den Streifen des Felds
//      der Eröffnung zwischen Insel und Schnitt (dort kann er tief sein, der Schnitt liegt hinter ihm), fliegt die Gerade LF vor der Insel entlang und dreht in einem Viertelkreis (r2) in die Flucht
//      des Schlusspunkts ein, Landung am Anlaufpunkt A. Höhe (heimHoehe): Gleitflug, nie wieder steigend, von y0 + FREI nach dem Abheben bis zur Landung, überall mindestens FREI über dem Papier.
//   2. der Anlauf: gerade auf das Podest zu (Tron-Stück in den Koordinaten der Eröffnung, dort achsparallel), 3. die Vorderseite des Podests in der Flucht des Schlusspunkts hinauf und in den Punkt (Marke „ende“).
// V: höchstens VOR (die Startkamera steht rund 10 bis 18 vor dem Podest), mindestens VOR_MIN; ohne Blatt bleiben vor A LUFT Einheiten, mindestens aber der Anteil ANTEIL des Wegs, für die Kurve (weite Bögen);
// mit Blatt liegt der Streifen VOR_SCHNITT vor dem Schnitt, V ergibt sich aus Streifen − r2. RB, LF, R2 sind für die Lage SCHLEIFE.d mit BLATT gerechnet (tmp/schleife/t_heim.mjs prüft: nie über einer
// fremden Insel, Luft zum Papier, Gefälle, Krümmung); ändert sich die Karte, dort nachrechnen. Passt die Lage nicht (Eröffnung gekippt, Ausgang nicht vor dem Podest, zu wenig Platz), meldet die Konsole es
// (console.error) und der Weg endet am Ausgang (Marke „ende“ dort, siehe mitHeim).
// Ergebnis: { pts: [[x, y, z]] (ohne den Ausgang selbst, Abstand rund ABST), lande: Weglänge bis A, flug: true, wenn geflogen wird } oder null.
export const HEIM = { VOR: 27, VOR_MIN: 6, LUFT: 10, ANTEIL: .55, ABST: .5, FREI: 2, ABHEB: 8, LANDE: 30, WEICH: 8, RB: 12, LF: 10, R2: 6, VOR_SCHNITT: 3, RUNDE_MIN: 150, RUNDE_MAX: 220, RB2: 12, DELTA: [-6, 0, 6, 12, 18, 24, 30, 36, 42, 48] };
const HEIM_C0 = .035;
export function heimWeg(h, out, C0 = HEIM_C0, F = HEIM) {
  const e = h.M, melde = t => { console.error("Rückfahrt kontakt: " + t + " (Schlusspunkt " + h.name.map(v => +v.toFixed(2)) + ", Ausgang " + out.map(v => +v.toFixed(2)) + "), der Weg endet am Ausgang"); return null; };
  if (Math.abs(e[1]) > 1e-3 || Math.abs(e[9]) > 1e-3 || Math.abs(e[5] - 1) > 1e-3) return melde("die Eröffnung steht gekippt zu dieser Szene");
  // Achsen der Eröffnung in dieser Szene (Spalten der Matrix, nur Drehung um y) und die Umrechnung in ihre Koordinaten
  const ex = [e[0], e[2]], ez = [e[8], e[10]], t = [e[12], e[13], e[14]], yE = t[1];
  const zuE = p => [ex[0] * (p[0] - t[0]) + ex[1] * (p[2] - t[2]), p[1] - t[1], ez[0] * (p[0] - t[0]) + ez[1] * (p[2] - t[2])];
  const vonE = p => [ex[0] * p[0] + ez[0] * p[2] + t[0], p[1] + t[1], ex[1] * p[0] + ez[1] * p[2] + t[2]];
  const nE = zuE(h.name), oE = zuE([out[0], 0, out[1]]), an = [-ez[0], -ez[1]];                 // an: Anlaufrichtung (−z der Eröffnung) in dieser Szene
  const davor = oE[2] - nE[2];                                                                   // der Ausgang liegt so weit vor dem Podest (Eröffnung: vorn = +z)
  if (davor < F.VOR_MIN + F.LUFT) return melde("der Ausgang liegt nicht weit genug vor dem Podest der Eröffnung (" + davor.toFixed(1) + ")");
  if (ez[1] < Math.cos(60 * Math.PI / 180)) return melde("die Eröffnung blickt nicht in die Laufrichtung dieser Szene");     // Schleife: 360° Drehung, beide blicken gleich (−z hier = −z dort)
  const flug = !!(h.hoehe && h.mitte && Math.abs(yE) > .5), S = [out[0], out[1]];
  let V, kurve;
  if (!flug) {
    V = Math.max(F.VOR_MIN, Math.min(F.VOR, davor - Math.max(F.LUFT, F.ANTEIL * davor)));                  // mindestens ANTEIL des Wegs bleibt der Kurve (weite Bögen)
    const A = vonE([nE[0], C0, nE[2] + V]);
    kurve = heimBogen(S, [A[0], A[2]], an, F.ABST).map(p => [p[0], yE + C0, p[1]]);
  } else {
    // Streifen des Felds der Eröffnung vor der Insel: bis zum Höhenwechsel (Schnitt) in der Flucht nach vorn messen
    let d = 0; for (; d < F.VOR + F.R2 + 5; d += .25) { const q = vonE([nE[0], 0, nE[2] + d]); if (Math.abs(h.hoehe(q[0], q[2]) - yE) > .05) break; }
    const zB = nE[2] + d - F.VOR_SCHNITT, r2 = Math.min(F.R2, zB - nE[2] - F.VOR_MIN);
    if (r2 < 3) return melde("vor dem Podest der Eröffnung ist auf ihrem Feld kein Platz für Einflug und Anlauf (" + d.toFixed(1) + ")");
    V = Math.min(F.VOR, zB - r2 - nE[2]);
    const B = vonE([nE[0] + r2 + F.LF, 0, zB]), hB = [-ex[0], -ex[1]];
    // Einflug: von einem Punkt B2 innerhalb des Rings (Radius RING − RB2, Richtung von der Mitte zu B um δ Grad in die Scheibe des Felds der Eröffnung hinein gedreht) geradeaus nach B (dort Dubins in die Richtung −x der Eröffnung). B2 wird unter
    // einigen Winkeln δ so gewählt, dass das Papier unter dem Rückweg die Gleitlinie am wenigsten hebt (sonst führte der Weg über das hohe Feld der Szenen 9 und 10 jenseits des Schnitts oder über den
    // Ring unter ihm, und der Flieger müsste bis zuletzt oben bleiben und am Ende steil fallen). Prüfung mit allen Inseln: tmp/schleife/t_heim.mjs.
    const ucB = [B[0] - h.mitte[0], B[2] - h.mitte[1]], lcB = Math.hypot(ucB[0], ucB[1]), rB2 = Math.max(F.RB + 2, h.ring - F.RB2), glide = (s, len) => C0 + F.FREI + (yE - F.FREI) * s / len;
    let xz = null, bestE = 1e9;
    for (const dg of F.DELTA) {
      const a = dg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), u = [(ucB[0] * c - ucB[1] * sn) / lcB, (ucB[0] * sn + ucB[1] * c) / lcB], B2 = [h.mitte[0] + rB2 * u[0], h.mitte[1] + rB2 * u[1]];
      const hb = [B[0] - B2[0], B[2] - B2[1]], lb = Math.hypot(hb[0], hb[1]); hb[0] /= lb; hb[1] /= lb;
      const k1 = heimFlug(S, B2, hb, h.mitte, F), k2 = k1 && heimDubins(B2, hb, [B[0], B[2]], hB, F.RB, F); if (!k1 || !k2) continue;
      const k = k1.concat(k2); let len = 0; const cum = [0]; for (let i = 1; i < k.length; i++) { len += Math.hypot(k[i][0] - k[i - 1][0], k[i][1] - k[i - 1][1]); cum.push(len); }
      let E = -1e9; for (let i = 0; i < k.length; i++) if (cum[i] > F.ABHEB) E = Math.max(E, h.hoehe(k[i][0], k[i][1]) + F.FREI - glide(cum[i], len + F.LF + F.R2 * Math.PI / 2));
      if (E < bestE) { bestE = E; xz = k; }
    }
    if (!xz) return melde("der Flug vom Ausgang zur Eröffnung lässt sich nicht legen");
    // Gerade vor der Insel entlang (−x der Eröffnung), Viertelkreis in die Flucht, Landung in A
    const nL = Math.ceil(F.LF / F.ABST); for (let k = 1; k <= nL; k++) { const q = vonE([nE[0] + r2 + F.LF - F.LF * k / nL, 0, zB]); xz.push([q[0], q[2]]); }
    const nA = Math.max(4, Math.ceil(r2 * Math.PI / 2 / F.ABST)); for (let k = 1; k <= nA; k++) { const th = Math.PI / 2 + (Math.PI / 2) * k / nA, q = vonE([nE[0] + r2 + r2 * Math.cos(th), 0, zB - r2 + r2 * Math.sin(th)]); xz.push([q[0], q[2]]); }
    kurve = heimHoehe(xz, C0, yE + C0, h.hoehe, F);
  }
  const AE = [nE[0], C0, nE[2] + V];
  const pts = kurve.slice(1); let lande = 0; for (let i = 1; i < kurve.length; i++) lande += Math.hypot(kurve[i][0] - kurve[i - 1][0], kurve[i][1] - kurve[i - 1][1], kurve[i][2] - kurve[i - 1][2]);
  // 2./3. Anlauf und Podest: Tron-Stück in den Koordinaten der Eröffnung (Kehle Boden → Podest eng), zurück in diese Szene
  const RF = .15, T = tronWeg([{ p: AE }, { p: [nE[0], C0, nE[2]], r: RF }, { p: [nE[0], nE[1], nE[2]], name: "ende" }], { r: .3 });
  if (T.fehler.length) return melde("Anlauf: " + T.fehler.join("; "));
  for (const p of T.pts.slice(1)) pts.push(vonE(p));
  return { pts, lande, flug };
}
// S-Bogen am Boden (ohne Blatt): kubischer Hermite-Bogen von S (Richtung −z) nach L (Richtung an), Punkte im Abstand abst
export function heimBogen(S, L, an, abst) {
  const d = Math.hypot(L[0] - S[0], L[1] - S[1]), T0 = [0, -d], T1 = [an[0] * d, an[1] * d], n = Math.max(8, Math.ceil(d * 1.4 / abst)), out = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n, u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    out.push([h00 * S[0] + h10 * T0[0] + h01 * L[0] + h11 * T1[0], h00 * S[1] + h10 * T0[1] + h01 * L[1] + h11 * T1[1]]);
  }
  return out;
}
// Dubins-Weg (Kurve – Gerade – Kurve, Radius R, alle vier Drehsinne, der kürzeste) von (P0, h0) nach (B, hB) im Grundriss; Punkte im Abstand ABST ohne P0, null wenn keiner geht.
// Rechtskurve (Mitte rechts der Fahrt, rechts von −z ist +x): der Winkel um die Mitte (atan2(z, x)) nimmt zu, Fahrtrichtung am Punkt mit Normale n ist (−n_z, n_x); Linkskurve umgekehrt.
const re2 = v => [-v[1], v[0]], TAU = 2 * Math.PI;
const wink2 = (C, p) => Math.atan2(p[1] - C[1], p[0] - C[0]), richt2 = (n, s) => s > 0 ? [-n[1], n[0]] : [n[1], -n[0]];
const sweep2 = (a0, a1, s) => { let d = s > 0 ? a1 - a0 : a0 - a1; while (d < 0) d += TAU; while (d >= TAU) d -= TAU; return d; };
function bogen2(out, C, R, a0, a1, s, abst) { const sw = sweep2(a0, a1, s), n = Math.max(2, Math.ceil(R * sw / abst)); for (let k = 1; k <= n; k++) { const a = a0 + s * sw * k / n; out.push([C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]); } }
function gerade2(out, a, b, abst) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / abst)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
export function heimDubinsWahl(P0, h0, B, hB, R) {
  let best = null;
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
    const Ca = [P0[0] + s1 * R * re2(h0)[0], P0[1] + s1 * R * re2(h0)[1]], Cb = [B[0] + s2 * R * re2(hB)[0], B[1] + s2 * R * re2(hB)[1]];
    const dx = Cb[0] - Ca[0], dz = Cb[1] - Ca[1], D = Math.hypot(dx, dz); if (D < 1e-6) continue;
    const ux = dx / D, uz = dz / D, c = s1 === s2 ? 0 : 2 * R / D; if (c > 1) continue;
    const sq = Math.sqrt(1 - c * c);
    for (const sg of [1, -1]) {
      const n = [c * ux - sg * sq * uz, c * uz + sg * sq * ux], Ta = [Ca[0] + R * n[0], Ca[1] + R * n[1]], Tb = s1 === s2 ? [Cb[0] + R * n[0], Cb[1] + R * n[1]] : [Cb[0] - R * n[0], Cb[1] - R * n[1]];
      const lx = Tb[0] - Ta[0], lz = Tb[1] - Ta[1], l = Math.hypot(lx, lz), ra = richt2(n, s1);
      if (l > 1e-6 && (lx * ra[0] + lz * ra[1]) / l < .999) continue;
      const nb = s1 === s2 ? n : [-n[0], -n[1]], rb = richt2(nb, s2); if (l > 1e-6 && (lx * rb[0] + lz * rb[1]) / l < .999) continue;
      const len = R * sweep2(wink2(Ca, P0), wink2(Ca, Ta), s1) + l + R * sweep2(wink2(Cb, Tb), wink2(Cb, B), s2);
      if (!best || len < best.len) best = { len, Ca, Cb, Ta, Tb, s1, s2, P0, B, R };
    }
  }
  return best;
}
export function heimDubins(P0, h0, B, hB, R, F = HEIM) {
  const d = heimDubinsWahl(P0, h0, B, hB, R); if (!d) return null;
  const out = []; bogen2(out, d.Ca, R, wink2(d.Ca, P0), wink2(d.Ca, d.Ta), d.s1, F.ABST); gerade2(out, d.Ta, d.Tb, F.ABST); bogen2(out, d.Cb, R, wink2(d.Cb, d.Tb), wink2(d.Cb, B), d.s2, F.ABST);
  return out;
}
// Grundriss des Flugs (mit Blatt), zwei Stufen: 1. vom Ausgang S (Richtung −z) die große Rechtskurve um C1 (Mitte rechts vom Ausgang, Radius halber Abstand zur Mitte des Blatts: die Runde reicht bis
// über die Mitte) um den Winkel ψ (RUNDE_MIN bis RUNDE_MAX Grad); 2. von dort der kürzeste Dubins-Weg (Radius RB) zum Punkt B mit Richtung hB. ψ wird so gewählt, dass der zweite Teil am kürzesten ist
// (die Runde endet, wo die Richtung schon zum Ziel zeigt). Punkte im Abstand ABST, beginnend mit S; null, wenn kein Weg geht.
export function heimFlug(S, B, hB, mitte, F = HEIM) {
  const RAD = Math.PI / 180, R1 = Math.max(F.RB, Math.hypot(mitte[0] - S[0], mitte[1] - S[1]) / 2), C1 = [S[0] + R1, S[1]];
  let wahl = null;
  for (let psi = F.RUNDE_MIN; psi <= F.RUNDE_MAX; psi += 2) {
    const a = Math.PI + psi * RAD, E1 = [C1[0] + R1 * Math.cos(a), C1[1] + R1 * Math.sin(a)], hE = [-Math.sin(a), Math.cos(a)], d = heimDubinsWahl(E1, hE, B, hB, F.RB);
    if (d && (!wahl || d.len < wahl.d.len)) wahl = { psi, E1, hE, d };
  }
  if (!wahl) return null;
  const out = [S]; bogen2(out, C1, R1, Math.PI, Math.PI + wahl.psi * RAD, 1, F.ABST);
  out.push(...heimDubins(wahl.E1, wahl.hE, B, hB, F.RB, F));
  return out;
}
// Höhe über dem Grundriss xz (mit Blatt): auf gleichen Abstand ABST umgerechnet; über jedem Punkt das Papier plus FREI Luft (Abheben über ABHEB, Landen über LANDE ohne Luft), mindestens der Gleitflug
// gerade von y0 + FREI auf y1; davon rückwärts die Hüllkurve (der Flieger steigt nie wieder), verbreitert und geglättet (WEICH), Anfang auf y0 und Ende auf y1 gezogen. Ergebnis: Punkte [x, y, z].
export function heimHoehe(xz, y0, y1, hoehe, F = HEIM) {
  const sm = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const cum = [0]; for (let i = 1; i < xz.length; i++) cum.push(cum[i - 1] + Math.hypot(xz[i][0] - xz[i - 1][0], xz[i][1] - xz[i - 1][1]));
  const len = cum[cum.length - 1], N = Math.max(8, Math.round(len / F.ABST)), rs = [];
  for (let k = 0, j = 0; k <= N; k++) {
    const s = len * k / N; while (j + 2 < cum.length && cum[j + 1] < s) j++;
    const u = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]);
    rs.push([xz[j][0] + (xz[j + 1][0] - xz[j][0]) * u, xz[j][1] + (xz[j + 1][1] - xz[j][1]) * u]);
  }
  const ds = len / N, need = rs.map((p, k) => { const s = ds * k, f = Math.min(sm(s / F.ABHEB), sm((len - s) / F.LANDE)); return Math.max(hoehe(p[0], p[1]) + F.FREI * f, y0 + F.FREI + (y1 - y0 - F.FREI) * s / len); });
  const env = need.slice(); for (let k = N - 1; k >= 0; k--) env[k] = Math.max(env[k], env[k + 1]);
  const w = Math.max(1, Math.round(F.WEICH / ds)), dil = env.map((_, k) => { let m = -1e9; for (let j = Math.max(0, k - w); j <= k; j++) m = Math.max(m, env[j]); return m; });
  const y = dil.map((_, k) => { let a = 0, c = 0; for (let j = Math.max(0, k - (w >> 1)); j <= Math.min(N, k + (w >> 1)); j++) { a += dil[j]; c++; } return a / c; });
  const yA = y[0], yB = y[N];
  return rs.map((p, k) => { const s = ds * k, ta = 1 - sm(s / F.ABHEB), te = sm((s - (len - F.LANDE)) / F.LANDE); return [p[0], y[k] + (y0 - yA) * ta + (y1 - yB) * te, p[1]]; });
}
