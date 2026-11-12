// Szene „kontakt“ (Szene 9, Endstation), Raumfassung (12.11.2026) nach dem Muster der Testfassung „Schrift frei im Raum“ von neuewebsite (neuewebsite-raum.js): keine Tafel, keine Klappkarte, kein Träger.
// Die Schrift steht frei auf dem Papier, in Tiefen gestaffelt; am Halt fügt sie sich für die Kamera zum Plakat. Die alte Fassung (kontakt.js, kontakt-karte.js, kontakt-mass.js) bleibt unverändert und ist der Standard.
// Schalter: raum-schalter.js (window.RAUM_SZENEN enthält "kontakt" oder #kontakt=raum; #kontakt=alt schaltet aus), Auswahl in folge.js und stationen.js (Insel aus kontakt-raum-masse.js, INSEL).
//
// Halte (werkzeug/haltepunkte/kontakt-raum.mjs): eingang (Durchflug), kontakt (Plakat „Schreiben Sie mir, worum es geht“ mit dem Satz), links (Plakat der Kontaktwege mit dem Ort), kreis (Schluss der Seite:
// Stellung des Halts „start“ der Eröffnung, E.szene; der Kern baut die Eröffnung zurück, die Linie läuft in den Punkt, dann die Schleife, SZENENBAU 10.1).
// Texte wörtlich aus dem Bestand (inhalt/kontakt.js: Überschrift, Satz, Kontaktwege mit Links, Ort); die Textabnahme führt die Halte kontakt und links als OFFEN.
//
// Halt kontakt: „Schreiben Sie mir,“ hauchdünn (Inter 100) weit hinten auf dem Boden, „worum es geht“ sehr fett (900) als stehende Lettern an der Linie, der Satz (200) klein davor auf dem Boden.
// Die rote Linie ist die Grundlinie von „worum es geht“: der Weg des Punktes kommt von links neben dem Bildrand, läuft unter dem Wort entlang, und der Punkt steht am Halt als Schlusspunkt hinter „geht“
// (der Bestand druckte dort einen Schlusspunkt und steckte den Punkt dahinter; hier ist der Punkt der Seite der Punkt des Satzes). Die Teile sind Flächen senkrecht zur Blickachse der Haltekamera
// (um 90° − el gegen den Boden geneigt, Scharnier am Boden, K.word) oder freie Flächen in gleicher Neigung (K.print); keine aufrechten 90°-Flächen (Kopfkommentar neuewebsite-raum.js: die Stämme kippen).
// Halt links: drei Zeilen, je die Art hauchdünn und groß, daneben der Wert fett in Rot mit Unterstreichung (Typosystem link, K.link, Trefferfläche); Breitbild stehen Mail, Telefon, LinkedIn auf dem Boden in drei
// Tiefen (Mail hinten), die Werte schweben in derselben Ebene; hochkant schweben die Zeilen untereinander. Der Ort klein davor. Der Punkt steht mittig vor der Gruppe auf der Linie.
// Fahrt zum Halt kontakt: Anrede und „worum es geht“ stehen auf (aufbau im Rezept); das Ereignis blendet den Satz ein. Fahrt zum Halt links: die drei Arten stehen nacheinander auf; Ereignis: Werte und Ort.
// Weg des Punktes (Tron): Eingang (links neben dem Bildrand, vorn) → in −z auf z 0 → in +x unter „worum es geht“ bis zum Schlusspunkt (Halt kontakt) → weiter in +x vor die Kontaktwege (Halt links) →
// rechts neben dem Plakat nach hinten (−z) zum Ausgang der Insel → Rückfahrt zur Eröffnung (heimWeg, eigene Funktion unten; die Lage der Eröffnung liefert der Kern, SZENENBAU 10.1 „Schluss und Schleife“):
// mit gefaltetem Blatt als Flug des Papierfliegers über die Mitte des Blatts (Lageplan „Rückflug“), ohne Blatt (hochkant) als S-Bogen am Boden; am Ende in beiden Fällen der Anlauf von vorn auf das Podest.
//
// Stellgrößen (Plakate, Tiefen, Schriftgrößen, Zeiten, Insel): kontakt-raum-masse.js; Kamera: werkzeug/haltepunkte/kontakt-raum.mjs (liest dieselben Zahlen).
import { tronWeg } from "./tron.js";
import { raumtext, typo } from "./raumtext.js";
import { masse, BAU, ORD, WORTE, zeit } from "./kontakt-raum-masse.js";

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
  const { THREE, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), C0 = .035;

  // raumtext erst im ersten Animationsschritt anmelden (kern.js: K.fx steht beim Direkteinstieg erst nach dem Bau; wie das Muster); opsz 32 am HTML festhalten (Muster)
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  // ---------- Bogen unter der Szene ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Die beiden Plakate im Raum (Teile und Maße: kontakt-raum-masse.js) ----------
  // Schrift: Tinte für Anrede, Überschrift, Satz, Arten und Ort; die Werte der Kontaktwege im Typosystem „link“ (rot, feine Unterstreichung), Gewicht und Schrift des Plakats
  const schrift = t => ({ ...(t.rolle === "wert" ? typo("link", { fam: PLAKAT_FAM, wt: t.wt, lh: t.lh || 1.2 }) : { fam: PLAKAT_FAM, wt: t.wt, track: 0, col: INK, lh: t.lh || 1.2 }), ...(t.hi ? { hi: t.hi } : {}) });
  // Stehende Teile (Lettern, K.word): Scharnier am Boden (zb), Fläche um 90° − el geneigt, Grundlinie base über dem Scharnier, ohne Abdruck (Muster: der Abdruck erschiene bei geneigten Flächen als Doppel).
  const stehend = (G, t, z, grp) => K.word(t.zeilen, t.e, t.B[0], t.zb, z.t0, z.d, { ...schrift(t), clock: "b", on: z.on, fade: z.fade, over: .05, grp, ang: G.ang, base: t.base, noImprint: true });
  // Freie Teile (K.print): Fläche senkrecht zur Blickachse der Haltekamera, Lage aus dem linken Punkt der Grundlinie B der letzten Zeile (Textur: Rand padX, Unterkante bfb)
  const achsen = G => { const EL = G.el * Math.PI / 180, SE = Math.sin(EL), CE = Math.cos(EL), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, CE, -SE); return { X, Y, Z: new THREE.Vector3().crossVectors(X, Y) }; };
  const richten = (mesh, A) => { mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A.X, A.Y, A.Z)); };
  const frei = (G, t, z, grp) => {
    const pr = K.print(t.zeilen, t.e, z.on, { ...schrift(t), fade: z.fade, grp }), A = achsen(G);
    richten(pr.mesh, A);
    pr.mesh.position.set(t.B[0], t.B[1], t.B[2]).addScaledVector(A.X, pr.w / 2 - pr.t.padX * t.e).addScaledVector(A.Y, pr.h / 2 - pr.t.bfb * t.e);
    pr.mesh.updateMatrix(); return pr;
  };
  const plakate = [M.kontakt, M.links], alleTeile = plakate.flatMap(G => G.teile);
  // Wortlaut: die von Hand gesetzten Zeilen müssen zusammengesetzt wörtlich die Texte des Bestands ergeben (inhalt/kontakt.js, WORTE in kontakt-raum-masse.js)
  for (const [key, soll] of Object.entries(WORTE)) {
    const ist = alleTeile.filter(t => t.wort === key).flatMap(t => t.zeilen).join(" ");
    if (soll !== ist) console.warn(`[kontakt-raum] Wortlaut ${key} weicht ab: „${ist}“ statt „${soll}“`);
  }
  const drucke = [], links = [];
  for (const G of plakate) {
    const grp = "kr-" + G.name;
    for (const t of G.teile) {
      const z = zeit(t), pr = t.stehend ? stehend(G, t, z, grp) : frei(G, t, z, grp);
      if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) console.warn(`[kontakt-raum] ${G.name} ${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); em in PLAKAT (kontakt-raum-masse.js) stimmt nicht mit der geladenen Schrift überein (Ersatzschrift?)`);
      if (!t.stehend && t.B[1] < -1e-3) console.warn(`[kontakt-raum] ${G.name} ${t.id}: freie Fläche unter dem Boden (y ${t.B[1].toFixed(2)}, ${fmt}); tiefen in P (kontakt-raum-masse.js) ändern`);
      rt(pr, { halte: [G.name], opsz: true });
      t.pr = pr; drucke.push(pr);
      if (t.href) {
        // Kontaktweg als Link: der Druck selbst und eine unsichtbare, größere Trefferfläche in derselben Ebene (am Halt liegt das HTML über dem Druck, der dann nicht trifft; hochkant mindestens 44 px, hitH)
        verlinken(K, pr, t.href);
        const A = achsen(G), hw = pr.t.tw * t.e + .5 * t.e, hh = Math.max(t.hitH, pr.h + .3 * t.e);
        const hit = K.decal(4, 4, () => {}, hw, hh, z.on, z.fade);
        richten(hit.mesh, A);
        hit.mesh.position.copy(pr.mesh.position).addScaledVector(A.X, pr.t.tw * t.e / 2 - (pr.w / 2 - pr.t.padX * t.e)).addScaledVector(A.Z, .012);       // Mitte der Schrift (nicht der Textur mit Rand), etwas vor der Fläche
        hit.mesh.updateMatrix();
        verlinken(K, hit, t.href);
        links.push({ t, pr, hit });
      }
      yield "teil";
    }
  }
  if (typeof window !== "undefined") window.__kontaktRaum = { M, teile: alleTeile.map(t => [t.id, t.pr.t.lines, +(t.pr.t.tw * t.e).toFixed(3), +t.W.toFixed(3)]), links };          // Prüfhilfe

  // ---------- Tron-Weg ----------
  // Radius der Ecken .45 (je zwei Ecken mindestens 1,0 auseinander). Vom Eingang (links neben dem Bildrand des Halts kontakt, vorn) in −z auf z 0, dort nach rechts: die Linie läuft unter „worum es geht“
  // entlang bis zum Schlusspunkt (Marke kontakt), weiter in +x vor die Kontaktwege (Marke links), rechts neben dem Plakat nach hinten zum Ausgang (liegt er nicht auf dieser Flucht, hinter allem quer hinüber).
  // Nirgends durch Schrift: in z 0 steht nichts auf dem Boden (die Lettern von „worum es geht“ stehen mit ihrem Scharnier davor und lehnen über die Linie zurück).
  const RB = .45;
  const w3 = (x, y, z, o = {}) => ({ p: [x, y, z], ...o }), w = (x, z, o = {}) => w3(x, C0, z, o);
  let heimAktiv = false, heimSpur = null;
  const WEG = (out, inn) => {
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB }), w(M.dots.kontakt, 0, { name: "kontakt" }), w(M.dots.links, 0, { name: "links" })];
    const xe = out[0] > M.dots.links + RB + .05 ? out[0] : M.dots.links + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ausgang" }));
    return pts;
  };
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
    const m = new THREE.Mesh(g, K.paperMaterial("#f5f8fd")); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.visible = false; return K.add(m);
  })();
  const FALT = 6, _f0 = new THREE.Vector3(), _ft = new THREE.Vector3(), _fm = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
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
    flieger.rotateZ(Math.max(-.6, Math.min(.6, -dh * 2.2))); flieger.scale.setScalar(gr); flieger.updateMatrix();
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
    dbg: { M, teile: alleTeile }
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
