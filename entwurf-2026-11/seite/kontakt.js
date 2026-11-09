// Szene „kontakt“ (Szene 9, Endstation; Drehbuch konzept/drehbuecher/9-kontakt.md, Muster: die Eröffnung, SZENENBAU.md). Bestand: die Kontaktkarte von abschluss.js (Tafel, Überschrift
// „Schreiben Sie mir, worum es geht“, drei Kontaktwege, der Punkt als Schlusspunkt hinter „geht“, dotEnd); hier in eigenen Dateien neu gebaut, abschluss.js bleibt unverändert (Szene 8 nutzt es).
//
// Modell: eine Tafel aus Papier (zwei Pfosten, Tafelfläche) steht aus dem Bogen auf, auf ihr eine Klappkarte. Breitbild ist die Karte quer gefaltet (Falz senkrecht in der Mitte: links Überschrift
// und Satz, rechts auf dem Blatt die Kontaktwege), hochkant längs (Falz waagerecht: oben Überschrift und Satz, unten die Kontaktwege). Beim Aufbau klappt das Blatt zu, am Halt 9.1 klappt die Karte auf.
// Texte: inhalt/kontakt.js; Maße: kontakt-mass.js; Satz und Kontaktwege als scharfes HTML am Halt: kontakt-karte.js über bildschirm.js.
//
// Halte (werkzeug/haltepunkte/kontakt.mjs): eingang (Übernahme des Punktes vom Fluss, Stellung der Schiene), kontakt (9.1: Karte klappt auf, der Punkt setzt sich als Schlusspunkt hinter „geht“),
// links (9.2: Ausschnitt auf die Kontaktwege, sie werden zu Links), kreis (9.3: der Punkt löst sich von der Karte und läuft zum Rand der Insel in Richtung Eröffnung).
// VORLÄUFIG (Kernbedarf, siehe Meldung): der Halt 9.3 liegt am Ausgang dieser Insel. Den geschlossenen Kreis (Weiterfahrt bis zum Podest der Eröffnung, Punkt hinter „Andersen.“, Kamera des
// Startbilds) kann nur der Kern bauen: Lage der Eröffnung in dieser Szene, Sichtbarkeit der Eröffnung am Seitenende, Stellung eines Halts aus einer anderen Szene.
//
// Weg des Punktes (Tron-Prinzip, tron.js): Eingang der Insel (vom Fluss der Szene 8 übernommen) → geradeaus zur Tafel → vor dem linken Pfosten hinauf → am linken Kartenrand eingesteckt (Stecker;
// in der Karte keine Linie, der Punkt ist dort der rote Schlusspunkt hinter „geht“) → oben über dem Schlusspunkt am oberen Kartenrand wieder heraus → im Rand der Tafel nach rechts → vor dem rechten
// Pfosten hinunter → am Boden um die Tafel herum → zum Ausgang hinten rechts (Laufrichtung −z, dort setzt später die Rückfahrt zur Eröffnung an).
import { tronWeg } from "./tron.js";
import { bildschirm } from "./bildschirm.js";
import { layout } from "./kontakt-karte.js";
import { TEXTE } from "./inhalt/kontakt.js";
import { geo, ZB, C0, ROT } from "./kontakt-mass.js";

// Bauzustand b der Szene: Tafel steht im Flug in die Szene auf (Eingang b .24, Karte zugeklappt), die Karte klappt im Ereignis von 9.1 auf (b .24 → .5), danach steht alles
export const B = { spur: .005, geruest: [.01, .06], tafel: [.05, .08], zu: [.13, .08], auf: [.27, .12], kopf: .33, eingang: .24, kontakt: .5, links: .6 };

export default function (K) {
  const { F, R, Q, sm, THREE, narrow: N } = K;
  const PI = Math.PI, f = N ? "n" : "d", G = geo(f), M = G.M, k = G.k;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const BOARD = c3("#e9ecf1"), FRAMEC = c3("#d9dce1"), TILE = c3("#f6f8fe");
  // Ruhelage: die Tafel liegt hinter ihrem Scharnier (z = ZB) flach im Bogen; ein Punkt (x, y) der stehenden Tafel liegt in Ruhe bei (x, ZB − y). Alle Teile der Tafel (auch das Blatt) liegen in Ruhe in dieser Ebene.
  const R2 = (x, y) => [x, ZB - y];
  K.sheet(G.bx0 - 3, G.bx1 + 3.5, ZB - G.by1 - 1.5, ZB + 7);

  // ---------- Tafel: zwei Pfosten und die Tafelfläche, ein Teil aus dem Bogen ----------
  F.part("tafel", B.spur, .03);
  const bd = K.panel(R, [G.bx0, ZB], [G.bx1, ZB], [0, -1], B.tafel[0], B.tafel[1], Q, { over: .05 });
  const bw = G.bw, P = M.pfosten;
  K.P(bd, [[0, 0], [P, 0], [P, M.fuss], [0, M.fuss]], FRAMEC, [.5, .5, 0, .5]);
  K.P(bd, [[bw - P, 0], [bw, 0], [bw, M.fuss], [bw - P, M.fuss]], FRAMEC, [.5, .5, 0, .5]);
  K.P(bd, [[0, M.fuss], [bw, M.fuss], [bw, G.by1], [0, G.by1]], BOARD);

  // ---------- Klappkarte: fester Teil auf der Tafel, Blatt am Falz (klappt beim Aufbau zu, am Halt 9.1 wieder auf) ----------
  // Blatt: Scharnier am Falz, schwenkt nach vorn um fast 180° über den festen Teil (zu, Rest .05 bzw. .1 rad Spalt, damit die Drucke darunter nicht durchscheinen) und legt sich im Ereignis wieder flach (dn)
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
  const auf = (nd, mesh, x, y, lift) => F.attach(nd, mesh, R2(x, y), [0, -1], 1, lift);

  // ---------- Überschrift (Druck im Modell, Schrift der Marke wie das Kontaktblatt), Schlusspunkt ----------
  // Zwei Zeilen, die zweite kursiv; die Schrift wird verkleinert, wenn die Überschrift breiter als ihre Spalte wäre (inhalt-pruefen meldet das). Der Schlusspunkt hat Größe und Abstand wie der Punkt
  // hinter „Andersen.“ (wortmarke.js: Radius 0,085 em, Abstand 0,01 em) und ist der Punkt der Seite: er erscheint, wenn der Punkt eingesteckt ist, und vergeht, wenn er die Karte verlässt.
  const Kp = M.kopf, up = { font: "marke", grp: "kontakt-kopf" }, it = { font: "marke", italic: 1, grp: "kontakt-kopf" };
  const tw1 = K.measure([TEXTE.kopf[0]], up).tw, tw2 = K.measure([TEXTE.kopf[1]], it).tw, DOT = .085, DW = .01;
  const em = Math.min(Kp.em, Kp.breit / Math.max(tw1, tw2 + DW + 2 * DOT)), KE = em * k, DOTR = DOT * KE;
  const h1 = K.print([TEXTE.kopf[0]], KE, B.kopf, up), h2 = K.print([TEXTE.kopf[1]], KE, B.kopf + .004, it);
  const setze = (pr, xl, yb, e) => auf(bd, pr.mesh, xl + pr.w / 2 - pr.t.padX * e, yb + pr.h / 2 - pr.t.bfb * e, .014);
  const xk = G.X(Kp.x), yb1 = G.Y(Kp.base[0]), yb2 = G.Y(Kp.base[1]);
  setze(h1, xk, yb1, KE); setze(h2, xk, yb2, KE);
  const dp = K.print([""], KE, -1, { font: "marke", disc: DOT, col: ROT, grp: "kontakt-kopf" });
  const xP = xk + tw2 * KE + DW * KE, yP = yb2 + DOTR;                               // linke Kante und Mitte des Schlusspunkts
  setze(dp, xP, yb2, KE);
  const xPc = xP + DOTR;                                                            // Mitte des Schlusspunkts (dort steht der Punkt, Marke „geht“)

  // ---------- Ablauf aus den Haltepunkten (K.szT, K.hz): rückwärts scrollen spult rückwärts ----------
  const hp = name => K.hz && K.hz.stops.find(q => q.name === name);
  const ev = name => { const q = hp(name); if (!q) return null; const t = K.szT; return t < q.an ? -1 : t > q.ru ? 2 : (t - q.an) / Math.max(1e-6, q.ru - q.an); };
  const fahrt = name => { const S = K.hz ? K.hz.stops : [], j = S.findIndex(q => q.name === name); if (j < 1) return null; const a = S[j - 1].ru, b = S[j].an, t = K.szT; return t <= a ? -1 : t >= b ? 2 : (t - a) / Math.max(1e-6, b - a); };
  const teil = (e, a, b) => sm((e - a) / (b - a));
  // Schlusspunkt: wächst am Ende des Ereignisses von 9.1 (die Karte ist offen), steht über 9.2, vergeht am Anfang der Fahrt zu 9.3 (der Punkt tritt oben aus der Karte)
  dp.sched = () => {
    const e = ev("kontakt"); if (e === null || e < 0) return 0;
    if (e <= 1) return teil(e, .72, .9);
    const x = fahrt("kreis"); return x === null || x < 0 ? 1 : x >= 2 ? 0 : 1 - teil(x, 0, .06);
  };
  // Satz und Kontaktwege: HTML ab der offenen Karte (9.1) bis zum Anfang der Fahrt zu 9.3, sonst Textur
  const sicht = () => {
    const e = ev("kontakt"); if (e === null || e < 0) return 0;
    if (e <= 1) return teil(e, .6, .8);
    const x = fahrt("kreis"); return x === null || x < 0 ? 1 : x >= 2 ? 0 : 1 - teil(x, .08, .22);
  };
  // Unterstreichung (9.2: die drei Zeilen werden zu Links), Zeile für Zeile; bedienbar nur am Halt 9.2 (Ankunft bis Ruhe, Toleranz wie die Karte der Eröffnung)
  const wegeZ = () => { const e = ev("links"); if (e === null || e < 0) return { lnk: [0, 0, 0] }; const g = e > 1 ? 1 : e; return { lnk: [0, 1, 2].map(i => teil(g, .08 + .17 * i, .4 + .17 * i)) }; };
  const wegeAktiv = () => { const q = hp("links"), t = K.szT; return !!q && t >= q.an && t <= q.ru + 1e-4; };
  const S = M.satz, W = M.wege;
  const satz = bildschirm(K, { name: "kontakt-satz", W: S.W, H: S.H, w: S.W * k, h: S.H * k, layout: () => layout("satz", {}, f), zustand: () => ({}), sicht,
    aufsetzen: pr => auf(bd, pr.mesh, G.X(S.x + S.W / 2), G.Y(S.y + S.H / 2), .006) });
  const wege = bildschirm(K, { name: "kontakt-wege", W: W.W, H: W.H, w: W.W * k, h: W.H * k, layout: z => layout("wege", z, f), zustand: wegeZ, sicht, aktiv: wegeAktiv, klippen: false,
    aufsetzen: pr => auf(leaf, pr.mesh, G.X(W.x + W.W / 2), G.Y(W.y + W.H / 2), .006) });
  // LinkedIn öffnet wie im Kontaktblatt in einem neuen Fenster (bildschirm.js kennt kein target): an den eigenen Links der Fläche nachtragen
  K.post(() => { for (const a of wege.el.querySelectorAll("a[href^='http']")) if (a.target !== "_blank") { a.target = "_blank"; a.rel = "noopener"; } });
  if (typeof window !== "undefined") window.__kontakt = { satz, wege, KE, xPc, yP };            // Prüfhilfe

  // ---------- Konstruktionsphase: Gerüst der Tafel vor dem Aufstehen, Bleistiftspur (Flächen mit Text nur Eckmarken) ----------
  F.geruest({ tags: ["tafel"], t0: B.geruest[0], t1: B.geruest[1], du: .02, a: .5 });
  F.spur({ tags: ["tafel"], quiet: [bd, leaf], a: .3 });

  // ---------- Tron-Weg ----------
  // Radien: Boden RB, Kehle (Boden → Tafel) RH, auf der Tafel RT, Stecker am Schlusspunkt RK (Mindestradius tron.js .045). Die Linie liegt C0 vor der Tafel (Kameraseite), am Boden C0 darüber.
  const RB = .35, RH = .15, RT = .1, RK = .05, zf = ZB + C0, yA = G.ky1 + .2;
  let heimAktiv = false;
  const WEG = (out, inn, heim) => {
    const w = (x, y, z, o = {}) => ({ p: [x, y, z], ...o });
    const A = [w(inn[0], C0, inn[1], { name: "eingang" })];
    // vom Eingang geradeaus zur Tafel und vor dem linken Pfosten hinauf: liegt der Eingang vor dem Pfosten, steigt die Linie in seiner Flucht auf, sonst ein Versatz am Boden
    let xl = G.xl; const dx = G.xl - inn[0];
    if (Math.abs(dx) <= M.pfosten / 2 - .06) xl = inn[0];
    else { const r = Math.max(.05, Math.min(RB, Math.abs(dx) / 2.2)), zJ = 2.4; A.push(w(inn[0], C0, zJ, { r }), w(G.xl, C0, zJ, { r })); }
    A.push(w(xl, C0, zf, { r: RH }), w(xl, yP, zf, { r: RT }));
    // in der Karte (ohne Linie): vom linken Rand zum Schlusspunkt, dort hinauf zum oberen Rand
    const B1 = [w(G.kx0, yP, zf, { name: "karte_in", aus: true }), w(xPc, yP, zf, { r: RK, name: "geht" }), w(xPc, G.ky1, zf, { name: "karte_aus", an: true })];
    // oben im Rand der Tafel nach rechts, vor dem rechten Pfosten hinunter, am Boden um das Ende der Tafel und zum Ausgang (Laufrichtung −z)
    // Ecke am Boden hinter dem Ende der Tafel in der Flucht des Ausgangs (mindestens .35 neben der Tafel), sonst ein Versatz am Boden
    const ex = out[0] - G.xa, xa = Math.abs(ex) < .45 && out[0] > G.bx1 + RB + .05 ? out[0] : G.xa;
    const C = [w(xPc, yA, zf, { r: RT }), w(G.xr, yA, zf, { r: RT }), w(G.xr, C0, zf, { r: RH }), w(xa, C0, zf, { r: RB })];
    if (xa !== out[0]) { const r = Math.max(.05, Math.min(RB, Math.abs(ex) / 2.2)), zJ = Math.max(out[1] + 1.5, -G.by1 - 1.2); C.push(w(xa, C0, zJ, { r }), w(out[0], C0, zJ, { r })); }
    // Rückfahrt zum Namen (geschlossener Kreis): nur, wenn der Kern die Lage der Eröffnung liefert (heim, siehe heimWeg); sonst endet der Weg am Ausgang der Insel (vorläufiger Halt 9.3)
    const H = heim ? heimWeg(heim, out, w) : null;
    if (H) C.push(w(out[0], C0, out[1], { name: "ausgang" }), ...H); else C.push(w(out[0], C0, out[1], { name: "ende" }));
    return [...A, ...B1, ...C];
  };
  // Rückfahrt (Vorbereitung für den Kern, Drehbuch Abschnitt 4: „Er löst sich von der Karte ... zum Podest. Dort fährt er an der Stufenkante hoch und setzt sich hinter „Andersen.“"):
  // heim = { M: Matrix4.elements (Szenenkoordinaten der Eröffnung → dieser Szene), name: [x, y, z] (Schlusspunkt hinter „Andersen.“ in dieser Szene, Marke „name“ des Wegs der Eröffnung) }.
  // Die Inseln sind um Vielfache von 90° gegeneinander gedreht, achsparallel bleibt achsparallel. Weg: vom Ausgang weiter in Laufrichtung (−z) bis vor das Podest, dort quer bis in die Flucht des
  // Schlusspunkts, auf das Podest zu (in der Eröffnung von vorn, aus der Richtung der Startkamera, an keiner Linie der Eröffnung vorbei: deren Weg verlässt den Namen nach rechts und läuft rechts
  // neben dem Kernsatz hinunter), die Vorderseite des Podests in der Flucht des Schlusspunkts hinauf und in den Punkt (Ende des Wegs, Marke „ende“). HEIM_VOR: Länge des Anlaufs vor dem Podest
  // (Eröffnung, Einheiten vor der Vorderseite; die Startkamera steht rund 10 bis 18 davor). Passt die Lage nicht zu diesem Muster, meldet die Konsole es und der Weg endet am Ausgang.
  const HEIM_VOR = 27;
  function heimWeg(h, out, w) {
    const e = h.M, rot = v => [e[0] * v[0] + e[4] * v[1] + e[8] * v[2], e[1] * v[0] + e[5] * v[1] + e[9] * v[2], e[2] * v[0] + e[6] * v[1] + e[10] * v[2]].map(q => Math.round(q));
    const [nx, ny, nz] = h.name, an = rot([0, 0, -1]), quer = rot([1, 0, 0]);           // Anlaufrichtung (in der Eröffnung −z: auf das Podest zu), Querachse
    const z1 = nz - an[2] * HEIM_VOR;                                                    // Ebene des Anlaufbeginns (vor dem Podest)
    const ok = an[0] === 0 && an[2] === 1 && z1 < out[1] - 2 && nx > out[0] + 2 && Math.abs(quer[1]) < .5;
    if (!ok) { console.error("Rückfahrt kontakt: Lage der Eröffnung passt nicht zum Weg (Anlauf " + an + ", Schlusspunkt " + h.name.map(v => +v.toFixed(2)) + ", Ausgang " + out.map(v => +v.toFixed(2)) + "), der Weg endet am Ausgang"); return null; }
    const RW = .5, RF = .15;                                                             // Ecken am Boden (weit) und Kehle Boden → Podest
    return [w(out[0], C0, z1, { r: RW }), w(nx, C0, z1, { r: RW }), w(nx, C0, nz, { r: RF }), w(nx, ny, nz, { name: "ende" })];
  }
  const S1 = { name: "kopf", prints: [h1, h2], b: B.kontakt, frontal: true }, S2 = { name: "wege", prints: [wege.pr], b: B.links };
  return {
    fov: 32, fovN: 44,
    // Tron-Weg (start: "eingang": der Punkt kommt aus dem Fluss der Szene 8 ohne Sprung; kern.js prüft die Lage). Marken: Haltepunkte im Rezept.
    weg: { tron: ({ out, inn, heim }) => { heimAktiv = !!heim; return tronWeg(WEG(out, inn, heim), { r: .3 }); }, bHead: B.links, start: "eingang", heim: true },
    // Ende der Seite (kern.js, cfg.ende): mit der Rückfahrt hat der Punkt am Namen die Größe des Schlusspunkts der Wortmarke (wortmarke.js: 0,085 em bei e .95); ohne sie bleibt er gleich groß im Bild (r 0)
    dotEnd: { get r() { return heimAktiv ? .085 * .95 : 0; } },
    stops: [S1, S2],
    // Bauzustand: Ruhelage flach (b 0), im Flug in die Szene steht die Tafel auf (b bis zum Halt „eingang“, Zeitleiste der Haltepunkte)
    keys: [{ w: 0, b: 0 }, { w: 1, stop: S1 }, { w: .5, stop: S2 }]
  };
}
