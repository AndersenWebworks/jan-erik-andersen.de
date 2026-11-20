// Bildschirme und Flug der Stücke (Transfer) der Szene Migration, Gesamtfassung (Kopie von entwurf-2026-11-traeger/migration-modelle/schirme.js, 19.11.2026).
// Neu in der Gesamtfassung: der Flug der Stücke ist der Höhepunkt und fliegt groß über die Seite. Wie weit die Stücke zum Betrachter abheben, wie hoch sie steigen, wie stark sie
// auf dem Scheitel wachsen, wie lange sie fliegen und wann sie sich wenden, steht in lage.js (MIG.transfer). Breitbild wendet sich ein Stück erst nach dem Scheitel (vorher stand es dort
// genau auf der Kante und war unsichtbar); die Stücke tragen eine feine Schnittkante. Lösen, Wenden und Einrasten sind sonst wie in der Szene.
// Ursprung: entwurf-2026-11/seite/migration-raum-schirme.js (Stand 18.11.2026), Abläufe und Zeiten unverändert; Layouts, Maße, Felder und Stücke kommen weiter aus migration-schirme.js und migration-raum-layout.js
// der Szene (Importe unten). Angepasst ist nur: die Bildschirm-HTML-Flächen bekommen ton = Weiß (bildschirm.js tönt sie sonst an die Nachbearbeitung des 3D-Bildes an; hier gibt es keine,
// Textur und HTML sind also gleich hell). Die Bilder lädt bildschirm.js aus bilder/.
//  - Röhrenmonitor: die Textur zeigt vom ersten Zeichnen an den Umschlag des Katalogs (Seite 1 von 80); im Ereignis alt blättert das HTML zweimal (6–7, 46–47), zoomt auf den Block „Blau“ und kringelt die
//    drei Artikelnummern ein; danach zeigt die Textur die Doppelseite 46–47 mit Kringel.
//  - Flachbildschirm: die Textur zeigt vom ersten Zeichnen an die Produktseite (dort landen im Ereignis mit die Stücke); vor dem Ereignis neu blendet sie zur Katalogseite, im Ereignis neu tippt der Zeiger im HTML
//    die Artikelnummer, die Produktseite blendet ein, die Zeile Blau wird hervorgehoben.
// Der Flug der Stücke (stueckeFliegen) läuft über den Bauzustand b des Ereignisses mit (fenster: b1, e): sechs Stücke und die Leiste lösen sich von der Druckseite, wenden sich (vorn Druck, hinten Onlinekatalog),
// wandern hinüber und rasten in ihren Feldern ein.
import { bildschirm, bildBereit } from "./bildschirm.js";
import { ALT, STUECKE, altLage, kringel, KRINGEL, altBar, malen } from "./migration-schirme.js";
import { altLayout, altKringel, neuLayoutR, neuZieleR, feldPxR, neuBarR, NEU_R, FELDER_R, BILD_NEU } from "./migration-raum-layout.js";
import { SCHIRM as SC, BILDER } from "./inhalt/migration.js";
import { MIG } from "./lage.js";

const TON_WEISS = [255, 255, 255];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const teil = (e, a, b) => ss((e - a) / (b - a));
const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const ZEIT = {
  alt: { auf: [.06, .14], blatt1: [.26, .36], blatt2: [.42, .52], zoom: [.56, .7], zeiger: [.62, .66], zuKringel: [.66, .74], kringel: [.74, .92] },
  neu: { zeiger: [.02, .06], zuSuche: [.06, .2], klick: [.2, .25], tipp: [.24, .44], blend: [.5, .6], zuZeile: [.58, .68], mark: [.62, .72] }
};
// Alle Bilder der Szene in diesem Format (Seiten des Katalogs, Produkt- und Katalogseite): vor dem Bau laden (migration-raum.js wartet darauf, höchstens 4 s)
export const BILD_LISTE = fmt => [...Object.values(BILDER.seiten), BILD_NEU.produkt[fmt], BILD_NEU.katalog[fmt]];

// o: { alt: { nd, u, v, w, h }, neu: { nd, u, v, w, h } (Anzeigeflächen, Druck auf side −1), plugAlt / plugNeu (Entwurfs-px am unteren Rand: Eintritt des Zeigers), an: { alt: [b0, b1], neu: [b0, b1] } (Fenster in b, in dem das Gerät samt Bild entsteht), textur }
export function schirme(K, o) {
  const fmt = K.narrow ? "n" : "d", A = ALT[fmt], N = NEU_R[fmt], Z = ZEIT, sm = K.sm;
  const hp = name => K.hz && K.hz.stops.find(q => q.name === name);
  // Fortschritt e im Ereignis des Halts (0 … 1), −1 davor, 2 danach; Fahrt dorthin x (0 … 1), −1 davor, 2 danach
  const ev = name => { const q = hp(name), t = K.szT; if (!q || t === undefined) return -1; return t < q.an ? -1 : t > q.ru ? 2 : (t - q.an) / Math.max(1e-6, q.ru - q.an); };
  const fahrt = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name); if (j < 1 || K.szT === undefined) return -1; const v = S[j].von ? S.find(q => q.name === S[j].von) : S[j - 1], a = v.ru, b = S[j].an, t = K.szT; return t <= a ? -1 : t >= b ? 2 : (t - a) / Math.max(1e-6, b - a); };       // Fahrt zum Halt: ab dem Ende des Halts davor (stops[].von: eines davor, wenn dazwischen ein Halt ohne Bildschirm liegt)
  const e01 = e => e === 2 ? 1 : e;
  const da = (b, f) => sm((b - f[0]) / Math.max(1e-6, f[1] - f[0]));      // Gerät samt Bild steht (Fenster in b)

  // ---------- Röhrenmonitor ----------
  // Textur: Umschlag, bis das zweite Blättern am Halt alt durch ist, dann die Doppelseite 46–47 mit Kringel (statisch, wechselt einmal in der Ruhe)
  const UMSCHLAG = { schritt: 1, blatt: 0, zoom: 0, kr: 0 }, SPREAD = { schritt: 3, blatt: 0, zoom: 0, kr: 1 };
  const altT = bildschirm(K, { ton: TON_WEISS, name: "migration-raum-katalog-textur", W: A.W, H: A.H, w: o.alt.w, h: o.alt.h, layout: z => altLayout(z, fmt), textur: o.textur,
    zustand: () => { const e = ev("alt"); return e === 2 || e >= Z.alt.blatt2[1] ? SPREAD : UMSCHLAG; }, sicht: () => 0,
    aufsetzen: pr => K.onPanel(o.alt.nd, pr, o.alt.u, o.alt.v, -1, null, .02) });
  altT.pr.sched = b => da(b, o.an.alt);
  // HTML am Halt alt: beginnt mit dem Umschlag (deckungsgleich mit der Textur), blättert, zoomt, kringelt; bei der Abfahrt zoomt es heraus, der Zeiger fährt hinaus, dann blendet es aus
  const einA = { x: o.plugAlt, y: A.H };
  const altZ = () => {
    const e = ev("alt"), fm = fahrt("mit"), c = { schritt: 1, blatt: 0, auf: 1, kr: 0, x: einA.x, y: einA.y, o: 0, klick: 0 };
    if (e === -1) return { zoom: 0, cur: c };
    const ee = e01(e), T = Z.alt;
    c.schritt = ee >= T.blatt2[0] ? (ee >= T.blatt2[1] ? 3 : 2) : ee >= T.blatt1[0] ? (ee >= T.blatt1[1] ? 2 : 1) : 1;
    c.blatt = ee >= T.blatt2[0] && ee < T.blatt2[1] ? teil(ee, ...T.blatt2) : ee >= T.blatt1[0] && ee < T.blatt1[1] ? teil(ee, ...T.blatt1) : 0;
    let zoom = teil(ee, ...T.zoom);
    c.o = teil(ee, ...T.zeiger); c.kr = teil(ee, ...T.kringel);
    const K0 = altKringel(fmt, zoom), p0 = K0.at(0);
    let p = mix(einA, p0, teil(ee, ...T.zuKringel));
    if (ee >= T.kringel[0]) p = K0.at(c.kr);
    if (e === 2 && fm !== -1) { const u = e01(fm); zoom = 1 - teil(u, 0, .12); p = mix(p, { x: A.W + 10, y: A.H * .9 }, teil(u, 0, .12)); c.o = 1 - teil(u, .06, .12); c.kr = 1; }
    c.x = p.x; c.y = p.y;
    return { zoom: +zoom.toFixed(3), cur: c };
  };
  const altSicht = () => { const e = ev("alt"), fm = fahrt("mit"); if (e === -1) return 0; if (e !== 2) return teil(e, ...Z.alt.auf); if (fm === -1) return 1; if (fm === 2) return 0; return 1 - teil(fm, .13, .26); };
  const altH = bildschirm(K, { ton: TON_WEISS, name: "migration-raum-katalog", W: A.W, H: A.H, w: o.alt.w, h: o.alt.h, layout: z => altLayout(z, fmt), zustand: altZ, sicht: altSicht,
    aufsetzen: pr => K.onPanel(o.alt.nd, pr, o.alt.u, o.alt.v, -1, null, .022) });
  altH.pr.sched = () => 0;

  // ---------- Flachbildschirm ----------
  // zwei statische Texturen (Produktseite, Katalogseite), nach Deckkraft überblendet, nie nachgezeichnet
  const neuTP = bildschirm(K, { ton: TON_WEISS, name: "migration-raum-produkt-textur", W: N.W, H: N.H, w: o.neu.w, h: o.neu.h, layout: z => neuLayoutR(z, fmt), zustand: () => ({ seite: "produkt" }), sicht: () => 0, textur: o.textur,
    aufsetzen: pr => K.onPanel(o.neu.nd, pr, o.neu.u, o.neu.v, -1, null, .02) });
  const neuTK = bildschirm(K, { ton: TON_WEISS, name: "migration-raum-katalogseite-textur", W: N.W, H: N.H, w: o.neu.w, h: o.neu.h, layout: z => neuLayoutR(z, fmt), zustand: () => ({ seite: "katalog" }), sicht: () => 0, textur: o.textur,
    aufsetzen: pr => K.onPanel(o.neu.nd, pr, o.neu.u, o.neu.v, -1, null, .021) });
  // Produktseite vom ersten Bild an; in der Fahrt zum Halt neu zur Katalogseite, im Ereignis neu zurück zur Produktseite (Suche), danach bleibt sie
  const blendT = () => { const fn = fahrt("neu"), e = ev("neu"); if (fn === -1 && e === -1) return 1; if (e === -1) return 1 - teil(e01(fn), .3, .6); return e === 2 ? 1 : teil(e, ...Z.neu.blend); };
  neuTP.pr.sched = b => da(b, o.an.neu) * blendT();
  neuTK.pr.sched = b => da(b, o.an.neu) * (1 - blendT());
  // HTML am Halt neu: Zeiger zum Suchfeld, tippt die Artikelnummer, Produktseite blendet ein, Zeile Blau; blendet in der Fahrt zum Ausgang aus
  const einN = { x: o.plugNeu, y: N.H }, ZI = neuZieleR(fmt);
  const neuZ = () => {
    const e = ev("neu"), fn = fahrt("neu"), c = { blend: +blendT().toFixed(3), tipp: 0, mark: 0, x: einN.x, y: einN.y, o: 0, klick: 0 };
    if (e === -1) return { cur: c };
    const ee = e01(e), T = Z.neu;
    c.o = teil(ee, ...T.zeiger);
    let p = mix(einN, ZI.suche, teil(ee, ...T.zuSuche));
    c.klick = ee > T.klick[0] && ee < T.klick[1] ? (ee - T.klick[0]) / (T.klick[1] - T.klick[0]) : 0;
    c.tipp = teil(ee, ...T.tipp);
    c.blend = +teil(ee, ...T.blend).toFixed(3);
    p = mix(p, ZI.zeile, teil(ee, ...T.zuZeile));
    c.mark = teil(ee, ...T.mark);
    c.x = p.x; c.y = p.y;
    return { cur: c };
  };
  const neuSicht = () => { const fn = fahrt("neu"), e = ev("neu"), fa = fahrt("ausgang"); if (fn === -1 && e === -1) return 0; if (e === -1) return teil(e01(fn), .8, 1); if (e !== 2) return 1; return fa === -1 ? 1 : fa === 2 ? 0 : 1 - teil(fa, .02, .2); };
  const neuH = bildschirm(K, { ton: TON_WEISS, name: "migration-raum-onlinekatalog", W: N.W, H: N.H, w: o.neu.w, h: o.neu.h, layout: z => neuLayoutR(z, fmt), zustand: neuZ, sicht: neuSicht,
    aufsetzen: pr => K.onPanel(o.neu.nd, pr, o.neu.u, o.neu.v, -1, null, .022) });
  neuH.pr.sched = () => 0;
  return { altT, altH, neuTP, neuTK, neuH, ev, fahrt };
}

// ---------- Stücke: heben sich von der Druckseite ab, wenden sich (vorn Druck, hinten Onlinekatalog), wandern hinüber und rasten in ihren Feldern ein (Halt mit) ----------
// Wie in der alten Fassung (migration.js), mit Zeiten im Fenster des Ereignisses mit: k = Anteil des Ereignisses (0 … 1) aus b. o: { crtFr, scr (Knoten der Anzeigen), uvAlt(px, py), uvNeu(px, py) (Entwurfs-px → u, v),
// kA, kN (Welteinheiten je Entwurfs-px), fenster: fensterHalt("mit") (b1, e), lift }
export function stueckeFliegen(K, o) {
  const { THREE, F, sm, mech, win, clamp } = K, fmt = K.narrow ? "n" : "d", N = fmt === "n";
  const kVon = b => (b - o.fenster.b1) / o.fenster.e;                              // Anteil des Ereignisses
  const AL = altLage(fmt), kA = o.kA, kN = o.kN, LIFT = o.lift;
  const poseOf = (nd, u, v) => { const q = new THREE.Object3D(); F.attach(nd, q, nd.uv(u, v), nd.n, -1, LIFT); return q; };
  const seiteRect = n => (fmt === "d" && n % 2 === 0) ? AL.l : AL.r;
  const TR = MIG.transfer[fmt], FD = TR.dauer;
  // Starts der Stücke wie in der Szene, auf das Fenster .1 … (1 − Flugzeit) gestaucht (Reihenfolge und Abstände bleiben)
  const S0 = N ? { anthrazit: .3, blau: .5, bar: .7 } : { band: .22, kopf: .31, bild: .4, karten: .49, text: .58, blau: .67, bar: .78 }, sv = Object.values(S0), sa = Math.min(...sv), sb = Math.max(...sv);
  const SCHRITT = Object.fromEntries(Object.entries(S0).map(([k, v]) => [k, .1 + (v - sa) / Math.max(1e-6, sb - sa) * (1 - FD - .1)]));
  const BEW = { hover: TR.hover, rise: TR.rise }, SEITE = TR.seite, GROSS = TR.gross;
  const tmp = { pa: new THREE.Vector3(), pb: new THREE.Vector3(), qa: new THREE.Quaternion(), qb: new THREE.Quaternion(), s: new THREE.Vector3(), q: new THREE.Quaternion(), p: new THREE.Vector3(), n: new THREE.Vector3() };
  const flipY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  const neuZeichnen = pr => { const cv = pr.mk(pr.sc); pr.map.image = cv; pr.map.needsUpdate = true; };
  const geladen = im => !!im && im.complete && im.naturalWidth > 0;
  // Bild aus dem Vorrat von bildschirm.js (bildBereit liefert dasselbe Image); ist es noch nicht da, wird der Druck nach dem Laden neu gezeichnet
  const bildMit = (src, zeichne) => { let im = null; const p = bildBereit(src); p.then(i => { im = i; zeichne(); }); return () => im; };
  const stuecke = [...STUECKE[fmt].map(s => ({ ...s })), { key: "bar" }];
  const alle = [];
  for (const st of stuecke) {
    let A, B, rA, rB;
    if (st.key === "bar") {
      rA = { x: 0, y: 0, w: ALT[fmt].W, h: ALT[fmt].bar }; rB = { x: 0, y: 0, w: NEU_R[fmt].W, h: NEU_R[fmt].bar };
      const sc = 3, lab = SC.pdfSeite[fmt][2];
      A = K.decal(Math.round(rA.w * sc), Math.round(rA.h * sc), (x, W, H) => { x.save(); x.scale(W / rA.w, H / rA.h); malen(x, altBar(fmt, lab)); x.restore(); }, rA.w * kA, rA.h * kA, -1);
      B = K.decal(Math.round(rB.w * sc), Math.round(rB.h * sc), (x, W, H) => { x.save(); x.scale(W / rB.w, H / rB.h); malen(x, neuBarR(fmt)); x.restore(); }, rB.w * kN, rB.h * kN, -1);
    } else {
      const R0 = seiteRect(st.seite), v = st.von;
      rA = { x: R0.x + v[0] * R0.w, y: R0.y + v[1] * R0.h, w: (v[2] - v[0]) * R0.w, h: (v[3] - v[1]) * R0.h };
      rB = feldPxR(fmt, st.key);
      let imA = null, imB = null;
      const zeichne = st.key === "blau" ? (x, W, H) => {
        const k = kringel((KRINGEL.cx - v[0]) / (v[2] - v[0]) * W, (KRINGEL.cy - v[1]) / (v[3] - v[1]) * H, KRINGEL.rx / (v[2] - v[0]) * W, KRINGEL.ry / (v[3] - v[1]) * H, 2);
        x.strokeStyle = "#d40235"; x.lineWidth = Math.max(1.5, W * .006); x.lineCap = "round"; x.globalAlpha = .9; x.stroke(new Path2D(k.d));
      } : null;
      A = K.decal(Math.round(Math.max(64, Math.min(1024, rA.w * 3))), Math.round(Math.max(64, Math.min(1024, rA.h * 3))), (x, W, H) => {
        const im = imA && imA();
        if (geladen(im)) { const nw = im.naturalWidth, nh = im.naturalHeight; x.imageSmoothingQuality = "high"; x.drawImage(im, v[0] * nw, v[1] * nh, (v[2] - v[0]) * nw, (v[3] - v[1]) * nh, 0, 0, W, H); } else { x.fillStyle = "#f3f1ea"; x.fillRect(0, 0, W, H); }
        if (zeichne) zeichne(x, W, H);
        // Gesamtfassung: feine Schnittkante, damit sich das Stück im Flug vom Papier der Seite abhebt
        x.strokeStyle = "rgba(48,48,51,.28)"; x.lineWidth = Math.max(1.5, Math.min(W, H) * .012); x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, W - x.lineWidth, H - x.lineWidth);
      }, rA.w * kA, rA.h * kA, -1);
      const Fr = FELDER_R[fmt][st.key];
      B = K.decal(Math.round(Math.max(64, Math.min(1024, Fr[2] - Fr[0]))), Math.round(Math.max(64, Math.min(1024, Fr[3] - Fr[1]))), (x, W, H) => {
        const im = imB && imB();
        if (geladen(im)) { x.imageSmoothingQuality = "high"; x.drawImage(im, Fr[0], Fr[1], Fr[2] - Fr[0], Fr[3] - Fr[1], 0, 0, W, H); } else { x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, W, H); }
      }, rB.w * kN, rB.h * kN, -1);
      imA = bildMit(BILDER.seiten[st.seite], () => neuZeichnen(A)); imB = bildMit(BILD_NEU.produkt[fmt], () => neuZeichnen(B));
    }
    const g = new THREE.Group();
    A.mesh.position.z = .004; B.mesh.rotation.y = Math.PI; B.mesh.position.z = -.004;
    A.mesh.renderOrder = B.mesh.renderOrder = 4;
    g.add(A.mesh, B.mesh); K.add(g);
    const poseA = poseOf(o.crtFr, ...o.uvAlt(rA.x + rA.w / 2, rA.y + rA.h / 2)), poseB = poseOf(o.scr, ...o.uvNeu(rB.x + rB.w / 2, rB.y + rB.h / 2));
    const k0 = SCHRITT[st.key], { hover, rise } = BEW;
    const wA = rA.w * kA, hA = rA.h * kA, wN = rB.w * kN, hN = rB.h * kN;
    const anteil = b => win(kVon(b), k0, FD);
    const dabei = b => { const k = anteil(b); return k > 0 && k < 1 ? 1 : 0; };
    A.sched = B.sched = dabei;
    // Deckblatt über dem Feld auf dem Flachbildschirm: erscheint zu Beginn des Ereignisses, verschwindet mit der Landung (danach zeigt das Bildschirmfoto dieselbe Stelle)
    if (st.key !== "bar") {
      const deck = K.decal(256, Math.max(8, Math.round(256 * rB.h / rB.w)), (x, W, H) => { x.fillStyle = "#f6f6f4"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(48,48,51,.14)"; x.lineWidth = 2; x.strokeRect(1, 1, W - 2, H - 2); }, wN + .01, hN + .01, -1);
      deck.mesh.renderOrder = 4;
      K.onPanel(o.scr, deck, ...o.uvNeu(rB.x + rB.w / 2, rB.y + rB.h / 2), -1, null, LIFT * .8);
      deck.sched = b => { const k = kVon(b); return sm((k - .12) / .05) * (1 - sm((k - (k0 + FD * .96)) / (FD * .08))); };
    }
    K.anim(b => {
      g.visible = dabei(b) > 0;
      if (!g.visible) return;
      poseA.matrix.decompose(tmp.pa, tmp.qa, tmp.s); poseB.matrix.decompose(tmp.pb, tmp.qb, tmp.s);
      const k = anteil(b), e = mech(k, .01), ka = clamp(k / .8, 0, 1), kr = sm(clamp((k - TR.wende[0]) / (TR.wende[1] - TR.wende[0]), 0, 1));
      tmp.q.copy(tmp.qa).slerp(tmp.qb.clone().multiply(flipY), kr);
      tmp.p.lerpVectors(tmp.pa, tmp.pb, e);
      tmp.n.set(0, 0, 1).applyQuaternion(tmp.qa);
      const arc = Math.sin(Math.PI * ka);
      tmp.p.addScaledVector(tmp.n, hover * arc).y += rise * arc; tmp.p.x += SEITE * arc;
      g.position.copy(tmp.p); g.quaternion.copy(tmp.q);
      // auf dem Scheitel des Flugs größer (GROSS), beim Einrasten wieder genau so groß wie das Feld
      // breite Stücke (Leiste) wachsen nicht über TR.breitMax hinaus (sonst streifen sie die Textspalte)
      const gm = Math.max(1, Math.min(GROSS, (TR.breitMax || 1e9) / Math.max(wA, wN))), gs = 1 + (gm - 1) * Math.pow(arc, 1.4);
      A.mesh.scale.set((1 + (wN / wA - 1) * kr) * gs, (1 + (hN / hA - 1) * kr) * gs, 1); B.mesh.scale.set((wA / wN + (1 - wA / wN) * kr) * gs, (hA / hN + (1 - hA / hN) * kr) * gs, 1);
    });
    alle.push({ st, A, B });
  }
  return alle;
}
