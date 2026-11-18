// Probe „Zeichnung“: Scrollen fährt über das Blatt. Alles ist eine reine Funktion des Scrollwegs (vor und zurück gleich).
// Drei Ebenen: Canvas „stadt“ (Stadt, Häuser, Einrichtung), HTML „blatt“ (Texte, Bilder), Canvas „spur“ (rote Linie, Punkt, Flieger).
import { P, klemme, weich, mix, vieleck, stadtBauen, stadtMalen, reiheVon, spalteVon } from "./welt.js";
import { SCHRAEG, E, FARBE, BUERO, HAUS1, HAUS2, RAUM0, FLIEGER, LINIE, WEG, STATIONEN } from "./stationen.js";
import { hausMalen, bueroInnen, haus1Innen, ebeneBauen } from "./raeume.js";

const strecke = document.getElementById("strecke"), blatt = document.getElementById("blatt");
const cStadt = document.getElementById("stadt"), cSpur = document.getElementById("spur");
const a = cStadt.getContext("2d"), b = cSpur.getContext("2d");
const stadt = stadtBauen(), ebene = ebeneBauen(blatt);
strecke.style.height = `${STATIONEN[STATIONEN.length - 1].bei + 100}vh`;

// ---- Weg des Punktes: Stücke zwischen den Wegmarken, gerade oder als Bogen
const BOGEN_N = 72;
const STUECK = WEG.slice(1).map((w, i) => ({ a: WEG[i].p, b: w.p, bogen: w.bogen }));
function ortIm(s, t) {
  if (!s.bogen) return s.a.map((v, k) => mix(v, s.b[k], t));
  const [c1, c2] = s.bogen, m = 1 - t;
  return s.a.map((v, k) => m * m * m * v + 3 * m * m * t * c1[k] + 3 * m * t * t * c2[k] + t * t * t * s.b[k]);
}
const stueckVon = u => Math.min(STUECK.length - 1, Math.max(0, Math.floor(u)));
const ort = u => { const i = stueckVon(u); return ortIm(STUECK[i], klemme(u - i)); };
for (const s of STUECK) if (s.bogen) s.pts = Array.from({ length: BOGEN_N + 1 }, (_, k) => P(...ortIm(s, k / BOGEN_N)));
const U_LAND = WEG.findIndex(w => w.name === "landung");

// ---- Stand der Zeichnung am Scrollweg p (in vh)
function stand(p) {
  let i = 0;
  while (i < STATIONEN.length - 2 && p >= STATIONEN[i + 1].bei) i++;
  const s0 = STATIONEN[i], s1 = STATIONEN[i + 1], t = weich(klemme((p - s0.bei) / (s1.bei - s0.bei)));
  const breite = Math.exp(mix(Math.log(s0.breite), Math.log(s1.breite), t));
  // Die Fahrt über das Blatt folgt der Bildbreite: weit gefahren wird, solange das Bild weit ist.
  const tw = Math.abs(s1.breite - s0.breite) > .5 ? (breite - s0.breite) / (s1.breite - s0.breite) : t;
  const p0 = P(...s0.blick), p1 = P(...s1.blick);
  return {
    x: mix(p0[0], p1[0], tw), y: mix(p0[1], p1[1], tw), tiefe: mix(s0.blick[2], s1.blick[2], tw), breite,
    punkt: mix(s0.punkt, s1.punkt, t), falt: mix(s0.falt, s1.falt, t), dach: mix(s0.dach, s1.dach, t)
  };
}

// ---- Flieger: Pfeilflieger aus kontakt-raum.js (zwei Flügel mit V-Stellung, ein Kiel, Nase in +z)
const FL = { N: [0, 0, .9], C: [0, 0, -.7], L: [.55, .13, -.72], R: [-.55, .13, -.72], K0: [0, -.24, -.55], K1: [0, -.02, -.72] };
const karte = (() => {            // Ecken der Antwortkarte auf dem Bildschirm: daraus faltet sich der Flieger
  const k = RAUM0.karte, z = RAUM0.schirm.z, o = k.y + k.h, m = k.y + k.h / 2, r = k.x + k.b;
  return { N: P(r, m, z), C: P(k.x, m, z), L: P(k.x, o, z), R: P(k.x, k.y, z), K0: P(k.x, m, z), K1: P(k.x, m, z), EL: P(r, o, z), ER: P(r, k.y, z) };
})();
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };

function fliegerMalen(ctx, s, zoom) {
  if (s.falt <= 0) return;
  const u = Math.min(s.punkt, U_LAND), i = Math.min(stueckVon(u), U_LAND - 1), t = klemme(u - i), S = STUECK[i];
  const pos = ortIm(S, t), q0 = ortIm(S, Math.max(0, t - .01)), q1 = ortIm(S, Math.min(1, t + .01));
  const flach = i === U_LAND - 1 ? weich(klemme((t - .93) / .07)) : 0;                 // legt sich vor der Landung flach
  let f = norm([q1[0] - q0[0], (q1[1] - q0[1]) * (1 - flach), q1[2] - q0[2]]);
  const r = norm([f[2], 0, -f[0]]), o = [-f[0] * f[1], f[2] * f[2] + f[0] * f[0], -f[1] * f[2]];
  const gr = FLIEGER.groesse * klemme(FLIEGER.pixelMin / (1.62 * FLIEGER.groesse * zoom), 1, FLIEGER.fernMax);
  const welt = {}, bild = {}, e = weich(klemme(s.falt));
  for (const n in FL) {
    const [lx, ly, lz] = FL[n], y = ly * (1 - flach);
    welt[n] = pos.map((c, k) => c + gr * (lx * r[k] + y * o[k] + lz * f[k]));
    const z = P(...welt[n]);
    bild[n] = [mix(karte[n][0], z[0], e), mix(karte[n][1], z[1], e)];
  }
  // Ecken der Karte klappen auf die Flügelkanten ein
  for (const [ecke, kante] of [["EL", "L"], ["ER", "R"]]) {
    welt[ecke] = welt.N.map((c, k) => (c + welt[kante][k]) / 2);
    const z = P(...welt[ecke]);
    bild[ecke] = [mix(karte[ecke][0], z[0], e), mix(karte[ecke][1], z[1], e)];
  }
  const tiefe = n => welt[n][2] - SCHRAEG.kx * welt[n][0] - SCHRAEG.ky * welt[n][1];
  const flaechen = [
    [["N", "K1", "K0"], "#d6e3f3"], [["N", "L", "C"], FARBE.licht], [["N", "C", "R"], FARBE.lichtSeite],
    [["N", "EL", "L"], FARBE.papier], [["N", "R", "ER"], FARBE.papier]
  ].map(([p, farbe]) => ({ p, farbe, t: (tiefe(p[0]) + tiefe(p[1]) + tiefe(p[2])) / 3 })).sort((x, y) => y.t - x.t);
  ctx.globalAlpha = klemme(s.falt / .12);
  ctx.lineWidth = Math.max(1 / zoom, .012 * gr); ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(48,48,51,.85)";
  for (const fl of flaechen) { vieleck(ctx, fl.p.map(n => bild[n])); ctx.fillStyle = fl.farbe; ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha = 1;
}

function linieMalen(ctx, s, zoom) {
  const u = s.punkt, voll = stueckVon(u), rest = klemme(u - voll);
  ctx.beginPath(); ctx.moveTo(...P(...WEG[0].p));
  for (let i = 0; i <= voll; i++) {
    const S = STUECK[i], t = i < voll ? 1 : rest;
    if (S.pts) for (let k = 1; k <= Math.floor(t * BOGEN_N); k++) ctx.lineTo(...S.pts[k]);
    ctx.lineTo(...P(...ortIm(S, t)));
  }
  ctx.strokeStyle = FARBE.rot; ctx.lineWidth = Math.max(.05, LINIE.pixel / zoom); ctx.lineCap = ctx.lineJoin = "round"; ctx.stroke();
}

// ---- Ein Bild
let W = 0, Ht = 0, dpr = 1, pZiel = 0, pIst = 0, laeuft = false;
const gesetzt = new Map();
const deck = (el, v) => { const w = v.toFixed(2); if (gesetzt.get(el) !== w) { gesetzt.set(el, w); el.style.opacity = w; el.style.visibility = v <= 0 ? "hidden" : "visible"; } };

function malen() {
  const s = stand(pIst), zoom = W / s.breite, dx = W / 2 - s.x * zoom, dy = Ht / 2 - s.y * zoom;
  const sicht = { l: -dx / zoom, r: (W - dx) / zoom, o: -dy / zoom, u: (Ht - dy) / zoom };
  const stift = () => { a.strokeStyle = `rgba(48,48,51,${klemme((zoom - 4) / 30, .22, .6)})`; a.lineWidth = 1 / zoom; };
  const haus = (H, auf, innen) => ({ reihe: reiheVon(H.z), spalte: spalteVon(H.x), malen: () => { stift(); hausMalen(a, H, auf, innen); } });
  const haeuser = [haus(BUERO, 1, bueroInnen), haus(HAUS1, s.dach, haus1Innen), haus(HAUS2, 0, null)]
    .sort((x, y) => y.reihe - x.reihe || x.spalte - y.spalte);

  for (const c of [a, b]) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Ht); c.setTransform(zoom * dpr, 0, 0, zoom * dpr, dx * dpr, dy * dpr); }
  stadtMalen(a, stadt, sicht, s.tiefe, zoom, haeuser);

  // Schatten des Fliegers auf dem Boden: daran liest man die Höhe
  const pos = ort(s.punkt);
  if (s.falt >= 1 && s.punkt < U_LAND && pos[1] > .3) {
    const [sx, sy] = P(pos[0] + pos[1] * .42, 0, pos[2] + pos[1] * .3), r = Math.max(.5, 9 / zoom);
    a.globalAlpha = .5 * klemme(1.2 - pos[1] / 30); a.fillStyle = "#7fa3d4";
    a.beginPath(); a.ellipse(sx, sy, r, r * .45, 0, 0, 7); a.fill(); a.globalAlpha = 1;
  }

  blatt.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${(zoom / E).toFixed(5)})`;
  deck(ebene.karte, 1 - klemme(s.falt / .12));
  deck(ebene.name1, klemme(1 - s.dach * 2.5));
  for (const el of ebene.innen1) deck(el, klemme((s.dach - .45) / .4));

  linieMalen(b, s, zoom);
  fliegerMalen(b, s, zoom);
  const [px, py] = P(...pos);
  b.fillStyle = FARBE.rot; b.beginPath(); b.arc(px, py, Math.max(.055, LINIE.punkt / zoom), 0, 7); b.fill();
}

function bild() {
  pIst += (pZiel - pIst) * .18;
  if (Math.abs(pZiel - pIst) < .03) pIst = pZiel;
  malen();
  if (pIst !== pZiel) requestAnimationFrame(bild); else laeuft = false;
}
function lies() {
  pZiel = scrollY / innerHeight * 100;
  if (!laeuft) { laeuft = true; requestAnimationFrame(bild); }
}
function groesse() {
  W = innerWidth; Ht = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  for (const c of [cStadt, cSpur]) { c.width = Math.round(W * dpr); c.height = Math.round(Ht * dpr); }
  pZiel = pIst = scrollY / innerHeight * 100;
  malen();
}
addEventListener("scroll", lies, { passive: true });
addEventListener("resize", groesse);
groesse();
