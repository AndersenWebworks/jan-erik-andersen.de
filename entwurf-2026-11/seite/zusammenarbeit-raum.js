// Szene „zusammenarbeit“ (Szene 8, Zusammenarbeit), Raumfassung der zweiten Runde (12.11.2026; Auftrag _pruefung/plan-2026-11-12/AUFTRAG-BESTAND-RAUM.md).
// Grundlage ist die alte Szene zusammenarbeit.js (Stand 10.11.2026): Band, Tor, Karte, Haken, Teamtisch mit drei Plätzen, Monitore mit ihren Bildschirmen, Schreibtischdinge, die Halte und der
// Weg des Punktes stammen von dort, der Modellcode ist übernommen. Neu ist nur, wie die Schrift steht: kein Text mehr auf einem Träger, die Schrift steht frei im Raum in der Typografie des
// Musters (neuewebsite-raum.js): Inter variabel als „Inter Plakat“, hauchdünn gegen sehr fett, Tinte #303033, Rot nur die Linie des Punktes. zusammenarbeit.js bleibt unverändert; Schalter:
// raum-schalter.js (#zusammenarbeit=raum bzw. window.RAUM_SZENEN).
//
// Ablauf je Halt (Halte wie zusammenarbeit.js; Rezept werkzeug/haltepunkte/zusammenarbeit-raum.mjs; Bauzustände BAU in zusammenarbeit-raum-masse.js):
//   eingang  Durchflug. In der Fahrt zum Halt band bauen sich Band, Tor und Tisch auf (aufbau bis B_FAHRT .5), „selbst“ und „geprüft“ stehen aus dem Bogen auf, die drei Namen blenden ein.
//   band     ALT: Band mit der roten Mittellinie, Tor aus zwei Pfosten und Balken, die Karte erscheint links, fährt auf dem Band ins Tor, hält und bekommt den roten Haken (Ereignis 3 s,
//            b .5 → .6). NEU: der Balken trägt keinen Satz mehr und ist nur noch ein schmaler Sturz (BALKEN statt LI); die Karte trägt keinen Text, sondern eine stille Seitenzeichnung
//            (themeDraw). Die beiden Sätze stehen links neben dem Tor frei im Raum auf einer gedachten Tafel senkrecht zur Blickachse: oben der Satz der Karte (300), darunter der Satz des
//            Balkens in der Auszeichnung der ersten Runde: „Was die KI vorschlägt, entscheide ich,“ / „und raus geht nur, was ich“ klein und fett (700), „selbst“ / „geprüft“ sehr groß und
//            sehr fett (900) als stehende Lettern, „habe.“ hauchdünn (200) auf der Grundlinie von „geprüft“, die im Breitbild auf der Unterkante des Torbalkens liegt. Der Satz der Karte
//            kommt mit der Karte, der Anfang des zweiten Satzes während ihrer Fahrt, „habe.“ mit dem Haken. Das Tor steht rechts im Bild (Kamera 1,93 nach links, 0,35 höher geblickt).
//   agentur, unternehmen, team   ALT: Teamtisch, drei Monitore mit Editor, Entwurf und Aufgabentafel, Platzsets; der Punkt klettert hinauf und läuft unter den Spalten entlang, am Halt heftet
//            sich der Satz der Spalte an (fällt mit leichter Drehung in seine Lage, Ereignis 1 s). NEU: die Projekttafel (Pfosten, Fläche, Kärtchen, Regeln, Heftpunkte) entfällt, sie trug nur
//            Text; die rote Linie läuft frei in der Luft. Die drei Spalten stehen an ihrer alten Stelle frei im Raum: der Name sehr fett (900) über der Linie, der Satz (300) darunter mit
//            derselben Geste wie das Kärtchen. Die Kamera steht frontal (az 0, für die freie Schrift) und rückt um ±0,45 statt um ±4° zu schwenken.
//   ausgang  Durchflug: rechts der dritten Spalte hinunter und hinaus zum Ausgang der Insel.
// Freie Schrift: Flächen senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt), stehende Lettern mit K.word (ang); Lage in Bildpunkten des Bezugsfensters gerechnet
// (zusammenarbeit-raum-masse.js): Modell und Schrift teilen ein Raster. Am Halt liegt über jedem Druck HTML (raumtext, opsz 32). Texte wörtlich aus inhalt/zusammenarbeit.js, beim Bau geprüft (warn).
// Gestaltet ist das Breitbild; hochkant behält die Struktur je Format und zeigt alle Texte, mehr nicht.
import { dtTastatur, dtMaus, dtTasse, dtBecher, dtPflanze, dtLampe } from "./schreibtisch.js";
import { tronWeg } from "./tron.js";
import { SAETZE } from "./inhalt/zusammenarbeit.js";
import { raumtext, typo } from "./raumtext.js";
import { masse, weg as wegPunkte, BAU, B_FAHRT, NAMEN, ZEIT, bVonE, HELD, HABE, KLEIN, SATZ, NAME, SATZ2, SATZ1, BALKEN } from "./zusammenarbeit-raum-masse.js";

// Inter (variabel) aus fonts/ der Seite als „Inter Plakat“ (wie das Muster; der Bau der Drucke und das Messen brauchen die geladene Schrift: Wartepunkt auf oberster Ebene)
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[zusammenarbeit-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, die Schrift steht in der Ersatzschrift:", e); }

const ink = a => `rgba(48,48,51,${a})`;
const RED = "#d40235";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// ---------- Druckbilder (zusammenarbeit.js, unverändert) ----------
function checkDraw(x, W, H) {
  x.fillStyle = RED; x.beginPath(); x.arc(W / 2, H / 2, W * .46, 0, Math.PI * 2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = W * .1; x.lineCap = "round"; x.lineJoin = "round";
  x.beginPath(); x.moveTo(W * .3, H * .52); x.lineTo(W * .45, H * .66); x.lineTo(W * .72, H * .36); x.stroke();
}
function bandDraw(x, W, H) {
  x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(0, 0, W, H);
  x.strokeStyle = ink(.16); x.lineWidth = Math.max(1, H * .012);
  x.beginPath(); x.moveTo(0, H * .1); x.lineTo(W, H * .1); x.moveTo(0, H * .9); x.lineTo(W, H * .9); x.stroke();
  x.strokeStyle = ink(.11); x.lineWidth = Math.max(1, H * .01);
  const n = Math.round(W / H * 8);
  for (let i = 1; i < n; i++) { const X = W * i / n; x.beginPath(); x.moveTo(X, H * .1); x.lineTo(X, H * .9); x.stroke(); }
}
function themeDraw(x, W, H) {
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  const s = W / 1000, S = H / 625;
  x.fillStyle = ink(.8); rr(x, 60 * s, 46 * S, 118 * s, 22 * S, 2 * s); x.fill();
  x.fillStyle = ink(.35); for (let i = 0; i < 3; i++) { rr(x, (620 + i * 100) * s, 52 * S, 70 * s, 10 * S, 5 * S); x.fill(); }
  x.fillStyle = ink(.12); x.fillRect(0, 100 * S, W, 2 * S);
  x.fillStyle = ink(.78); rr(x, 60 * s, 150 * S, 430 * s, 42 * S, 2 * s); x.fill(); rr(x, 60 * s, 204 * S, 300 * s, 42 * S, 2 * s); x.fill();
  x.fillStyle = ink(.26); [400, 380, 260].forEach((w, i) => { rr(x, 60 * s, (276 + i * 24) * S, w * s, 10 * S, 5 * S); x.fill(); });
  x.fillStyle = ink(.07); x.fillRect(560 * s, 140 * S, 380 * s, 280 * S);
  x.strokeStyle = ink(.3); x.lineWidth = 3 * s; x.strokeRect(560 * s, 140 * S, 380 * s, 280 * S);
  for (let c = 0; c < 3; c++) { x.fillStyle = ink(.65); rr(x, (60 + c * 300) * s, 470 * S, 150 * s, 14 * S, 2 * s); x.fill(); x.fillStyle = ink(.22); [240, 220, 170].forEach((w, i) => { rr(x, (60 + c * 300) * s, (500 + i * 20) * S, w * s, 8 * S, 4 * S); x.fill(); }); }
}
function matDraw(kb) {
  return (x, W, H) => {
    x.strokeStyle = ink(.28); x.lineWidth = H * .012; rr(x, H * .01, H * .01, W - H * .02, H - H * .02, H * .05); x.stroke();
    if (!kb) return;
    const kx = W * .22, kw = W * .56, ky = H * .62, kh = H * .3;
    x.strokeStyle = ink(.4); x.lineWidth = H * .012; rr(x, kx, ky, kw, kh, H * .02); x.stroke();
    x.strokeStyle = ink(.2); x.lineWidth = H * .007;
    for (let r = 1; r < 4; r++) { x.beginPath(); x.moveTo(kx, ky + kh * r / 4); x.lineTo(kx + kw, ky + kh * r / 4); x.stroke(); }
    for (let c = 1; c < 14; c++) { x.beginPath(); x.moveTo(kx + kw * c / 14, ky); x.lineTo(kx + kw * c / 14, ky + kh); x.stroke(); }
  };
}
function monDraw(scrFrac, screen = themeDraw) {
  return (x, W, H) => {
    const bz = W * .035, sh = H * scrFrac;
    x.fillStyle = ink(.86); rr(x, 0, 0, W, sh, bz * .6); x.fill();
    x.save(); x.beginPath(); x.rect(bz, bz, W - 2 * bz, sh - 2 * bz); x.clip(); x.translate(bz, bz); screen(x, W - 2 * bz, sh - 2 * bz); x.restore();
  };
}
// Bildschirme der drei Plätze, je nach Spalte (nur Formen, keine Namen, Zahlen oder Kundendaten): Agentur = Editor mit Projektdateien und Code, Unternehmen = Entwurf der Website (themeDraw),
// Team = Aufgabentafel mit drei Spalten und Kärtchen
function codeDraw(x, W, H) {
  const s = W / 1000, S = H / 625;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = ink(.82); x.fillRect(0, 0, 150 * s, H);                                                            // Dateileiste
  x.fillStyle = "rgba(255,255,255,.55)"; [60, 100, 80, 110, 70, 95, 60].forEach((w, i) => { rr(x, 22 * s, (40 + i * 44) * S, w * s, 10 * S, 5 * S); x.fill(); });
  x.fillStyle = ink(.06); x.fillRect(150 * s, 0, W - 150 * s, 44 * S);                                               // Reiter
  x.fillStyle = ink(.35); rr(x, 175 * s, 17 * S, 90 * s, 10 * S, 5 * S); x.fill(); x.fillStyle = ink(.18); rr(x, 285 * s, 17 * S, 70 * s, 10 * S, 5 * S); x.fill();
  const L = [[0, 120, .55], [1, 210, .3], [1, 160, .3], [2, 240, .3], [2, 90, .3], [1, 60, .55], [0, 0, 0], [0, 140, .55], [1, 190, .3], [2, 150, .3], [2, 220, .3], [1, 70, .55]];
  L.forEach(([ind, w, a], i) => {                                                                                    // Zeilennummern und Codezeilen, eine Zeile rot (die geänderte)
    const y = (72 + i * 40) * S; x.fillStyle = ink(.2); rr(x, 170 * s, y, 22 * s, 9 * S, 4 * S); x.fill();
    if (!w) return; x.fillStyle = i === 3 ? RED : ink(a); rr(x, (215 + ind * 40) * s, y, w * s, 10 * S, 5 * S); x.fill();
  });
}
function boardDraw(x, W, H) {
  const s = W / 1000, S = H / 625;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = ink(.8); rr(x, 50 * s, 36 * S, 150 * s, 18 * S, 2 * s); x.fill();
  x.fillStyle = ink(.3); [0, 1, 2].forEach(i => { x.beginPath(); x.arc((900 - i * 34) * s, 45 * S, 13 * s, 0, 7); x.fill(); });
  const cols = [[3, 2], [2, 1], [3, 0]];
  cols.forEach(([n, hot], c) => {
    const X = (50 + c * 310) * s; x.fillStyle = ink(.07); rr(x, X, 90 * S, 280 * s, H - 120 * S, 6 * s); x.fill();
    x.fillStyle = ink(.55); rr(x, X + 18 * s, 108 * S, 120 * s, 12 * S, 6 * S); x.fill();
    for (let k = 0; k < n; k++) {
      const Y = (140 + k * 118) * S; x.fillStyle = "#fff"; rr(x, X + 16 * s, Y, 248 * s, 100 * S, 4 * s); x.fill();
      x.fillStyle = ink(.22); rr(x, X + 32 * s, Y + 22 * S, 170 * s, 9 * S, 4 * S); x.fill(); rr(x, X + 32 * s, Y + 44 * S, 120 * s, 9 * S, 4 * S); x.fill();
      x.fillStyle = k === hot ? RED : ink(.3); rr(x, X + 32 * s, Y + 70 * S, 46 * s, 12 * S, 6 * S); x.fill();
    }
  });
}
const SCREENS = [codeDraw, themeDraw, boardDraw];

export default function* (K) {          // Generator: zwischen Band, Schrift, Tisch, Platzsets und Spalten gibt der Aufbau ab (kern.js buildG, SZENENBAU 8 Grundsatz 3: kein Schritt über rund 18 ms)
  const { F, R, Q, sm, mech, clamp, THREE, narrow: N } = K;
  const PI = Math.PI;
  const fmt = N ? "n" : "d", M = masse(fmt), A = M.A, T = M.T;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  const DESK = c3("#dee1e6"), LEG = c3("#d7d9df"), METAL = c3("#d4d7dc"), FRAMEC = c3("#d9dce1"), LIGHT = c3("#f3f6fb");
  const win = (b, b0, b1) => clamp((b - b0) / Math.max(1e-6, b1 - b0), 0, 1);
  const warn = s => console.warn("[zusammenarbeit-raum] " + s);

  // ---------- Freie Schrift: Werkzeug (wie das Muster und shops-raum.js) ----------
  // raumtext erst im ersten Animationsschritt anmelden (K.fx steht beim Direkteinstieg erst nach dem Bau); opsz 32 am HTML festhalten
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  // Achsen einer Fläche senkrecht zur Blickachse einer frontalen Kamera mit der Höhe el (Grad): X nach rechts, Y nach oben auf der geneigten Fläche
  const achsen = el => ({ X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, Math.cos(el * PI / 180), -Math.sin(el * PI / 180)) });
  // Druck so stellen, dass der linke Punkt der (letzten) Grundlinie bei B liegt
  const richten = (pr, B, X, Y, e) => {
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.copy(B).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * e);
    pr.mesh.updateMatrix(); return pr;
  };
  const schrift = (wt, lh, hi) => ({ fam: PLAKAT_FAM, wt, track: 0, col: INK, lh, ...(hi ? { hi } : {}) });
  const oSatz = { ...typo("text", { fam: PLAKAT_FAM, wt: SATZ.wt, col: INK }), lh: SATZ.lh };

  // Bogen: ein Streifen unter Band und Tisch, links bis unter die Schriftspalte (fitSheets schneidet ihn auf die Parzelle zu)
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1);

  // =====================================================================================================
  // Prüfstrecke (Halt band): Band, Tor, Karte fährt hindurch und bekommt den Haken (ALT); die Sätze stehen links neben dem Tor frei im Raum (NEU)
  // =====================================================================================================
  const B0 = B_FAHRT, B1 = BAU.band;
  let ck;
  {
    const { ZH, BZ, ZC, FZ, BK, ZG, CW, CH, PO, HP, FO, XG, XE, X0K, BX0, BX1, Y0 } = A;
    // Band: flacher Streifen auf dem Bogen; die rote Linie läuft auf seiner Mitte (zusammenarbeit-mass.js, ZL)
    F.poly(R, [[BX0, ZH - BZ], [BX1, ZH - BZ], [BX1, ZH + BZ], [BX0, ZH + BZ]], c3("#e4e7ec"), .5, .0004);
    K.onFlat(R, K.decal(Math.round(240 * (BX1 - BX0)), Math.round(240 * 2 * BZ), bandDraw, BX1 - BX0, 2 * BZ, -1, .02), (BX0 + BX1) / 2, ZH, .001);

    // Tor über dem Band: zwei Pfosten und ein schmaler Sturz (ALT trug der Balken den Satz und war LI hoch; der Satz steht jetzt frei daneben)
    F.part("rahmen", .03, .05);
    const FHt = HP + BALKEN;
    const fr = K.panel(R, [XG - FO, ZG], [XG + FO, ZG], [0, -1], .075, .07, Q, { over: .05 });       // Tor: .07 statt .04 (Pacing 13.11.2026, mit aufbau .9 der Fahrt 0,5 s statt 0,19 s)
    K.P(fr, [[0, 0], [PO, 0], [PO, HP], [0, HP]], FRAMEC, [.5, .5, 0, .5]);
    K.P(fr, [[2 * FO - PO, 0], [2 * FO, 0], [2 * FO, HP], [2 * FO - PO, HP]], FRAMEC, [.5, .5, 0, .5]);
    K.P(fr, [[0, HP], [2 * FO, HP], [2 * FO, FHt], [0, FHt]], FRAMEC);

    // Karte: bewegtes Papierkärtchen (Vorderseite, Stütze dahinter, wie eine Tischkarte); statt des Satzes trägt sie eine stille Seitenzeichnung, der Haken läuft mit
    const edge = geo => new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x303033, transparent: true, opacity: .38, depthWrite: false }));
    const g = new THREE.Group(), fg = new THREE.BoxGeometry(CW, CH, .022), front = new THREE.Mesh(fg, K.paperMaterial("#f3f6fb"));
    front.position.set(0, CH / 2, FZ); front.add(edge(fg));
    const sl = Math.hypot(CH - .02, FZ + BK), sg = new THREE.BoxGeometry(CW * .96, sl, .016), st = new THREE.Mesh(sg, K.paperMaterial("#e2e5ea"));
    st.position.set(0, (CH + .01) / 2, (FZ - BK) / 2); st.rotation.x = Math.atan2(FZ + BK, CH - .02); st.add(edge(sg));
    g.add(front, st); K.add(g);
    const RAND = .07, seite = K.decal(Math.round((CW - 2 * RAND) * 300), Math.round((CH - 2 * RAND) * 300), themeDraw, CW - 2 * RAND, CH - 2 * RAND, 0, .01);
    ck = K.decal(128, 128, checkDraw, .34, .34, 0, .01);
    const place = x => { g.position.set(x, Y0, ZC); seite.mesh.position.set(x, Y0 + CH / 2, ZC + FZ + .0125); ck.mesh.position.set(x + CW / 2 - .1, Y0 + CH - .1, ZC + FZ + .013); };
    // Ablauf im Ereignis (e 0 … 1 über b B0 … B1): die Karte erscheint links vor dem Tor, fährt auf dem Band ins Tor, hält dort und bekommt den Haken
    const state = b => {
      const e = win(b, B0, B1), k0 = sm(e / .1), p = sm(clamp((e - .12) / .62, 0, 1));
      const x = X0K + (XE - X0K) * p;
      const kc = sm((e - .84) / .12);
      return { e, k0, x, kc };
    };
    seite.sched = b => state(b).k0 > .5 ? 1 : 0;
    ck.sched = b => state(b).kc > .02 ? 1 : 0;
    place(XE); for (const m of [g, seite.mesh, ck.mesh]) m.updateMatrix();
    K.anim(b => {
      const s = state(b);
      g.visible = s.k0 > 0; g.scale.setScalar(Math.max(.001, s.k0));
      place(s.x);
      ck.mesh.scale.setScalar(Math.max(.001, s.kc * (1 + .3 * Math.sin(clamp(s.kc, 0, 1) * PI))));
    });
  }
  yield "band";

  // ---------- Die Sätze des Halts band, frei im Raum (NEU; Lage: M.band.teile, zusammenarbeit-raum-masse.js band()) ----------
  const drucke = {};
  {
    const Bd = M.band, Tt = Bd.teile, AX = achsen(Bd.el), grp = "zr-band", ZB = ZEIT.band;
    const halte = { halte: ["band"], opsz: true };
    // Wortlaut: die gesetzten Teile ergeben wörtlich die Sätze aus inhalt/zusammenarbeit.js
    const satz2 = SATZ2.intro.join(" ") + " " + SATZ2.held.join(" ") + " " + SATZ2.habe;
    if (satz2 !== SAETZE.balken) warn(`Wortlaut Satz Balken weicht ab: „${satz2}“ statt „${SAETZE.balken}“`);
    if (SATZ1 !== SAETZE.karte) warn("Wortlaut Satz Karte weicht ab");
    // Zeitfenster als Anteil des Ereignisses → b (die Drucke blenden über on/fade in b ein)
    const inB = z => ({ on: bVonE(z[0]), fade: Math.max(.004, (BAU.band - B_FAHRT) * z[1]) });
    // „selbst“, „geprüft“: stehende Lettern (Scharnier am Boden in der Tafel), stehen in der Anfahrt gestaffelt auf
    [Tt.selbst, Tt.geprueft].forEach((t, k) => {
      const t0 = ZEIT.held.t0[k], d = ZEIT.held.d;
      const pr = K.word(t.zeilen, t.e, t.B[0], t.zb, t0, d, { ...schrift(HELD.wt, 1.2, HELD.hi), clock: "b", on: t0, fade: d * .5, over: .05, grp, ang: Bd.ang, base: t.base, noImprint: true });
      if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) warn(`${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); HELD.em in zusammenarbeit-raum-masse.js stimmt nicht mit der geladenen Schrift überein`);
      rt(pr, halte); drucke[t.id] = pr;
    });
    yield "lettern";
    // „habe.“ hauchdünn auf der Grundlinie von „geprüft“, kommt mit dem Haken
    { const t = Tt.habe, z = inB(ZB.habe); drucke.habe = richten(K.print(t.zeilen, t.e, z.on, { ...schrift(HABE.wt, 1.2, 2), fade: z.fade, grp }), new THREE.Vector3(...t.B), AX.X, AX.Y, t.e); rt(drucke.habe, halte); }
    // Anfang des zweiten Satzes, klein und fett, zwei Zeilen, während der Fahrt der Karte
    { const t = Tt.intro, z = inB(ZB.intro); drucke.intro = richten(K.print(t.zeilen, t.e, z.on, { ...schrift(KLEIN.wt, KLEIN.lh), fade: z.fade, grp }), new THREE.Vector3(...t.B), AX.X, AX.Y, t.e); rt(drucke.intro, halte); }
    yield "text";
    // Satz der Karte (300), auf die Spaltenbreite umbrochen, kommt mit der Karte
    {
      const t = Tt.satz1, z = inB(ZB.satz1), zl = umbruch(t.text, t.maxEm, oSatz);
      if (zl.join(" ") !== t.text) warn("Umbruch Satz Karte verändert den Wortlaut");
      if (zl.length > t.zeilen) warn(`Satz Karte: ${zl.length} Zeilen, gerechnet ${t.zeilen} (${fmt}); die Spalte reicht höher als in zusammenarbeit-raum-masse.js gerechnet (BAND.breite oder BAND.satz)`);
      drucke.satz1 = richten(K.print(zl, t.e, z.on, { ...oSatz, fade: z.fade, grp }), new THREE.Vector3(...t.B), AX.X, AX.Y, t.e); rt(drucke.satz1, halte);
    }
  }
  yield "satz";

  // =====================================================================================================
  // Teamtisch (ALT, unverändert) und die drei Spalten frei im Raum (NEU statt der Projekttafel)
  // =====================================================================================================
  const spalten = [];
  {
    const { OX, HT, ZF, ZB, MW, MZ } = T, LW = .18, AP = .5, X0 = OX - T.TW, X1 = OX + T.TW;
    const KM = T.k, NK = .42 * KM, CHN = .26 * KM, SHT = .8 * KM, MH = NK + CHN + SHT;      // Monitor: Maße der alten Szene mal KM (T.k, zusammenarbeit-raum-masse.js ARBEITSPLATZ)
    const down = { own: R, over: .035 };
    // Teamtisch: drei Plätze, Zarge leer (Bauzeiten aus abschluss.js, um .3 vorgezogen: alles steht, bevor der Punkt ankommt)
    F.part("tisch", .06, .05);
    const top = F.lift(R, HT, .10, .08, { over: .02 });       // Tischplatte und Beine .08 statt .05 (Pacing 13.11.2026: 0,6 s statt 0,24 s)
    F.poly(top, [[X0, ZF], [X1, ZF], [X1, ZB], [X0, ZB]], DESK, .5);
    const lt = .10 + .08 * .55, TD = .08;
    for (const [p, q] of [[X0, X0 + LW], [X1 - LW, X1]]) {
      K.rect(K.panel(top, [p, ZF], [q, ZF], [0, 1], lt, TD, -Q, down), 0, 0, LW, HT, LEG);
      K.rect(K.panel(top, [p, ZB], [q, ZB], [0, -1], lt + .004, TD, -Q, down), 0, 0, LW, HT, LEG);
    }
    K.rect(K.panel(top, [X0, ZF], [X0, ZF - LW], [-1, 0], lt + .002, TD, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [X0, ZB + LW], [X0, ZB], [-1, 0], lt + .012, TD, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [X1, ZF], [X1, ZF - LW], [1, 0], lt + .002, TD, -Q, down), 0, 0, LW, HT, LEG);
    K.rect(K.panel(top, [X1, ZB + LW], [X1, ZB], [1, 0], lt + .012, TD, -Q, down), 0, 0, LW, HT, LEG);
    const apron = K.panel(top, [X0 + LW, ZF], [X1 - LW, ZF], [0, 1], lt + .01, .075, -Q, down);
    K.rect(apron, 0, 0, X1 - X0 - 2 * LW, AP, LEG);

    // drei Arbeitsplätze: Monitor mit Seite, Platzset
    function monitor(xk, t0) {
      const m = K.panel(top, [xk - MW / 2, MZ], [xk + MW / 2, MZ], [0, -1], t0, .07, Q, { over: .05 });
      K.P(m, [[MW / 2 - .16 * KM, 0], [MW / 2 + .16 * KM, 0], [MW / 2 + .16 * KM, NK], [MW / 2 - .16 * KM, NK]], METAL, [.5, .5, 0, .5]);
      K.P(m, [[0, NK], [MW, NK], [MW, MH], [0, MH]], LIGHT);
      return m;
    }
    const monDecal = (m, on, i) => K.onPanel(m, K.decal(Math.round(MW * 400), Math.round((CHN + SHT) * 400), monDraw(SHT / (CHN + SHT), SCREENS[i]), MW, CHN + SHT, on, .02), MW / 2, NK + (CHN + SHT) / 2, 1);
    const matDecal = (xk, on, kb) => K.onFlat(top, K.decal(Math.round(1.9 * 400), Math.round(.9 * 400), matDraw(kb), 1.9, .9, on, .02), xk, .78);
    const PL = T.platz;                         // je Spalte ein Platz darunter (die äußeren zur Mitte gerückt, ARBEITSPLATZ.innen)
    F.part("monitore", .07, .05);
    // Tastaturen an Platz 1 und 3, der mittlere Platz hat nur eine aufgezeichnete (Breitbild liegen die Knöpfe der Bedienung vor dem mittleren Platz; eine Tastatur dort stand dahinter)
    PL.forEach((xk, i) => { const m = monitor(xk, .17 + .008 * i); monDecal(m, .20 + .01 * i, i); matDecal(xk, .20 + .01 * i, i === 1); });
    yield "tisch";

    // Schreibtischdinge (Bauteile aus schreibtisch.js, helle Papiertöne, kein Text): je Platz eine andere Mischung
    const HELL = {
      lampe: { base: "#c5c8cd", baseTop: "#d3d6db", stem: "#c9ccd1", shade: "#e7eaef" },
      becher: { side: "#cdcfd5", top: "#9fa1a6", pens: ["#f1f3f9", "#bfc1c7", "#dadde2", "#dfe2e7"] }
    };
    const [P1, P2, P3] = PL, ZM = .78;
    const KD = Object.create(K, { schlicht: { value: false } });                   // Erik, 13.11.2026 („gabs hier nich auch mal deko?“): die Schreibtischdinge gehören zur Szene, nicht zur Welt; K.schlicht gilt hier nicht
    dtPflanze(KD, { top, cx: X0 + .4, cz: -.75, t: [.20, .05], tl: [.245, .04], tag: "d1pflanze", tagL: "d1blaetter" });
    dtTasse(KD, { top, cx: P1 - 1.0, cz: ZM - .1, t: [.235, .045], th: [.275, .02], tag: "d1tasse", tagH: "d1henkel" });
    dtTastatur(K, { top, x0: P1 - .56, x1: P1 + .56, z0: ZM - .22, z1: ZM + .22, t: [.245, .035], tag: "d1tastatur" });
    dtMaus(K, { top, cx: P1 + .86, cz: ZM + .02, t: [.25, .025], tag: "d1maus" });
    dtLampe(KD, { top, cx: (P1 + P2) / 2 + (N ? .05 : 0), cz: -.2, tb: [.24, .025], ts: [.255, .045], ta: [.30, .03], tsh: [.328, .03], tag: "d2lampe", col: HELL.lampe });
    dtMaus(K, { top, cx: P2 + .82, cz: ZM + .02, t: [.265, .025], tag: "d2maus" });
    dtTasse(KD, { top, cx: (P2 + P3) / 2, cz: .15, t: [.28, .045], th: [.32, .02], tag: "d3tasse", tagH: "d3henkel" });
    dtBecher(KD, { top, cx: P3 - 1.0, cz: ZM - .08, t: [.30, .045], tp: [.34, .025], tag: "d3becher", tagP: "d3stifte", col: HELL.becher });
    dtTastatur(K, { top, x0: P3 - .56, x1: P3 + .56, z0: ZM - .22, z1: ZM + .22, t: [.305, .035], tag: "d3tastatur" });
    dtPflanze(KD, { top, cx: X1 - .4, cz: -.75, t: [.285, .05], tl: [.325, .04], tag: "d3pflanze", tagL: "d3blaetter" });
    yield "platzsets";

    // Spalten Agentur, Unternehmen, Team an der Stelle der Tafel (die Tafel entfällt: Pfosten, Fläche, Kärtchen, Regeln und Heftpunkte trugen nur Text). Der Name steht von Anfang an (blendet in
    // der Anfahrt ein, wie bisher der Spaltenkopf); im Ereignis des Halts fällt der Satz mit leichter Drehung in seine Lage (Geste des Kärtchens, ohne Kärtchen)
    const bPrev = { agentur: BAU.band, unternehmen: BAU.agentur, team: BAU.unternehmen };
    const oName = schrift(NAME.wt, 1.2, 2);
    for (const sp of M.spalten) {
      const i = sp.i, AX = achsen(sp.el), grp = "zr-" + sp.id, b0 = bPrev[sp.id], b1 = BAU[sp.id];
      // HTML: der Name steht im Breitbild an allen drei Spaltenhalten scharf (alle drei Namen sind dort im Bild), der Satz ab seinem Halt
      const halte = { halte: N ? [sp.id] : NAMEN.slice(i), opsz: true }, halteName = { halte: N ? [sp.id] : NAMEN, opsz: true };
      // Name: sehr fett über der Linie, links bündig mit dem Satz
      const name = richten(K.print([sp.name], sp.nameE, ZEIT.name.on[i], { ...oName, fade: ZEIT.name.fade, grp }), new THREE.Vector3(...sp.nameB), AX.X, AX.Y, sp.nameE);
      if (name.t.tw * sp.nameE > T.CW + 1e-3) warn(`Name ${sp.name}: ${(name.t.tw * sp.nameE).toFixed(2)} breit, Spalte ${T.CW} (${fmt})`);
      // Satz: auf die Spaltenbreite umbrochen, erste Grundlinie bei satzB1 (die letzte um (n − 1) Zeilen tiefer)
      const zl = umbruch(sp.satz, sp.maxEm, oSatz);
      if (zl.join(" ") !== sp.satz || sp.satz !== SAETZE.tafel[i]) warn(`Wortlaut Satz ${sp.id} weicht ab`);
      if (zl.length > sp.zeilen) warn(`Satz ${sp.id}: ${zl.length} Zeilen, gerechnet ${sp.zeilen} (${fmt}); der Block reicht tiefer als in zusammenarbeit-raum-masse.js gerechnet`);
      const B = new THREE.Vector3(...sp.satzB1).addScaledVector(AX.Y, -(zl.length - 1) * SATZ.lh * sp.satzE);
      const satz = richten(K.print(zl, sp.satzE, 2, { ...oSatz, grp }), B, AX.X, AX.Y, sp.satzE);
      const at = k => { const e = win(k, b0, b1), kc = clamp((e - .15) / .6, 0, 1); return { e, kc, m: mech(kc, .08) }; };
      satz.sched = b => sm(at(b).kc / .5);
      // Geste ohne Zuweisungen je Bild: Ruhelage (Ort, Drehung) vorgerechnet, ein Hilfsquaternion; nur rechnen, wenn sich m ändert
      const P0 = satz.mesh.position.clone(), Q0 = satz.mesh.quaternion.clone(), Zc = new THREE.Vector3().crossVectors(AX.X, AX.Y), qX = new THREE.Quaternion();
      let mAlt = -1;
      K.anim(b => {
        const s = at(b); if (s.m === mAlt) return; mAlt = s.m;
        satz.mesh.position.copy(P0).addScaledVector(Zc, .5 * (1 - s.m)).addScaledVector(AX.Y, .12 * (1 - s.m));
        satz.mesh.quaternion.copy(Q0).multiply(qX.setFromAxisAngle(AX.X, -.25 * (1 - s.m)));
      });
      rt(name, halteName); rt(satz, halte);
      spalten.push({ id: sp.id, name, satz, zeilen: zl });
      yield "spalte";
    }
  }

  // ---------- Tron-Weg des Punktes (tron.js; Wegpunkte: zusammenarbeit-raum-masse.js weg, unverändert aus zusammenarbeit.js) ----------
  {
    const probe = tronWeg(wegPunkte(fmt, [M.W.xRechts + 3, -7], [A.BX0 - 3, 6], M), { r: .3 });
    if (probe.fehler.length) console.error("[zusammenarbeit-raum] Weg:", probe.fehler);
  }
  const weg = { start: "eingang", bHead: BAU.ausgang, tron: ({ out, inn }) => { const W = tronWeg(wegPunkte(fmt, out, inn, M), { r: .3 }); if (W.fehler && W.fehler.length) warn("Tron-Weg: " + JSON.stringify(W.fehler)); return W; } };

  // Bauzustände der Halte: Rezept und Szene müssen dieselben Zahlen tragen (die Zeitfenster der Modelle und der Schrift hängen daran)
  K.post(() => { if (K.__zusammenarbeitRaumGeprueft || !K.hz) return; K.__zusammenarbeitRaumGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[zusammenarbeit-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });
  if (typeof window !== "undefined") window.__zusammenarbeitRaum = { M, band: Object.fromEntries(Object.entries(drucke).map(([k, pr]) => [k, pr.t.lines])), spalten: spalten.map(s => [s.id, s.zeilen]) };

  return {
    fov: 32, fovN: 44, track: 900, grid: false,
    // keine Lesestellen: die Haltepunkte setzen die Kamera (haltepunkte/zusammenarbeit-raum.js); Schlüssel nur für den Bauzustand (Anfang 0, die Anfahrt baut, die Ereignisse treiben b)
    stops: [],
    keys: [{ w: 0, b: BAU.eingang }, { w: 1, b: BAU.ausgang }],
    weg,
    dbg: { M, drucke, spalten }
  };
}
