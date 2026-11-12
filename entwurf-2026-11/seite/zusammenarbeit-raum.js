// Szene „zusammenarbeit“, Raumfassung (12.11.2026, nach dem Muster neuewebsite-raum.js): keine Prüfstrecke, kein Tisch, keine Tafel mehr. Die Schrift steht frei im Raum, die Kamera fährt daran vorbei,
// eine Aussage je Einstellung. Die alte Fassung (zusammenarbeit.js) bleibt unverändert; Schalter: raum-schalter.js (window.RAUM_SZENEN in direkt.html oder #zusammenarbeit=raum, #zusammenarbeit=alt schaltet aus).
// Gleich geblieben: Szenenname, Haltnamen (eingang, band, agentur, unternehmen, team, ausgang), Texte (inhalt/zusammenarbeit.js, wörtlich TEXTE-ABNAHME Szene 8), Bogen als Boden, Raster, Tron-Weg, Typosystem
// und scharfes HTML am Halt (raumtext.js).
//
// Halt band = Plakat „Selbst geprüft“ im Raum (Idee und Maße: zusammenarbeit-raum-masse.js, PLAKAT): oben links Satz 1 hauchdünn in vier Zeilen, oben rechts „Zusammenarbeit“ hauchdünn und groß, dazwischen die
// rote Linie (Weg des Punktes), darunter Satz 2: Anfang klein und fett, dann „selbst“ und „geprüft“ haushoch als stehende Lettern (900), „habe.“ hauchdünn auf derselben Grundlinie. Jedes Teil ist eine Fläche
// senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt) oder eine stehende, ebenso geneigte Letter; unterwegs stehen die Teile in verschiedenen Tiefen und schieben sich gegeneinander,
// am Halt fügen sie sich zum Plakat. Keine aufrechten 90°-Flächen unter der geneigten Kamera (Buchstabenstämme kippen zum Bildrand hin, Kopf von neuewebsite-raum.js): auch die Sätze der Gruppen sind geneigt.
// Fahrt zum Halt band: „Zusammenarbeit“, „selbst“ und „geprüft“ stehen auf (frueh); das Ereignis blendet Satz 1, dann den Anfang von Satz 2 und „habe.“ ein (b läuft über haltTimeline, kern.js; Zurückscrollen spult zurück).
// Halte agentur, unternehmen, team: je Gruppe hinten der Name als stehende Lettern (900, stellt sich in der Fahrt auf), davor der Satz (300, Ereignis), davor der Punkt. Keine Geräte, keine Adressen.
// Weg des Punktes: von links neben dem Bildrand in z 0 (die Linie des Plakats zwischen Satz 1 und Satz 2) bis zum Halt band, dann in z 0 vor allen Gruppen entlang, hinter der letzten nach hinten zum Ausgang.
// Scharf: am Halt liegt über jedem Teil HTML (raumtext, opsz 32). Hochkant: alles untereinander in einer Spalte (PLAKAT.n), nach Maß gebaut.
import { tronWeg } from "./tron.js";
import { raumtext, typo } from "./raumtext.js";
import { masse, BAU, ORD, NAMEN, BASIS, TITEL, KOPF, SAETZE_PLAKAT, fensterPlakat, fensterGruppe } from "./zusammenarbeit-raum-masse.js";

// Inter (variabel, Gewichte 100 bis 900, SIL OFL) aus fonts/ der Seite als FontFace „Inter Plakat“ (wie das Muster; die Vorschau liefert nur Dateien unterhalb von seite/ aus). Der Bau der Drucke und das Messen
// brauchen die geladene Schrift: das Modul wartet hier (Wartepunkt auf oberster Ebene), bevor folge.js die Szene baut.
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[zusammenarbeit-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, das Plakat steht in der Ersatzschrift:", e); }

export default function* (K) {
  const { THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), GP = M.Q.g;

  // raumtext erst im ersten Animationsschritt anmelden (kern.js: K.fx steht beim Direkteinstieg erst nach dem Bau; wie das Muster). cfg.opsz: optische Größe der variablen Schrift am HTML auf 32 festhalten.
  const rtWarte = []; let rtAn = false;
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); if (cfg.opsz) r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  // Satz umbrechen (Breite in em des Drucks), gemessen in der Schrift des Drucks
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  const warn = (...a) => console.warn("[zusammenarbeit-raum]", ...a);
  // Freie Fläche senkrecht zur Blickachse einer Kamera der Höhe el (rad): Mitte aus dem linken Punkt B der Grundlinie der letzten Zeile (Textur: Rand padX, Unterkante bfb)
  const frei = (pr, B, el) => {
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, Math.cos(el), -Math.sin(el));
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.set(B[0], B[1], B[2]).addScaledVector(X, pr.w / 2 - pr.t.padX * pr.e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * pr.e);
    pr.mesh.updateMatrix(); return pr;
  };
  // Stehende Letter in der Schrift des Plakats: Scharnier am Boden (x linke Kante, z), Fläche um ang geneigt, Grundlinie base über dem Scharnier, steht mit der Uhr b auf, ohne Abdruck (kein blasses Doppel)
  const lettern = (zeilen, e, x, z, t0, d, o) => K.word(zeilen, e, x, z, t0, d, { fam: PLAKAT_FAM, track: 0, col: INK, clock: "b", on: t0, fade: d * .5, over: .05, noImprint: true, ...o });

  // ---------- Bogen unter der Szene ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Halt band: Plakat im Raum (Teile und Maße: M.plakat.teile) ----------
  const FW = fensterPlakat(), WA = M.plakat, grpW = "zr-plakat", EL = WA.el * Math.PI / 180;
  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: 0, col: INK, lh: t.lh || 1.2, ...(t.hi ? { hi: t.hi } : {}) });
  // Zeitfenster je Teil (in b): frühe Teile in der Fahrt; die übrigen Teile eines Satzes nacheinander innerhalb des Fensters des Satzes
  const zeiten = new Map();
  for (const t of WA.teile) {
    if (t.satz < 0 || t.frueh) { zeiten.set(t, { t0: FW.frueh.t0, d: FW.frueh.d, on: FW.frueh.t0, fade: FW.frueh.d * .5 }); continue; }
    const w = FW.saetze[t.satz], rest = WA.teile.filter(q => q.satz === t.satz && !q.frueh), n = rest.length, k = rest.indexOf(t);
    const slot = w.fade / Math.max(1, n), t0 = w.on + k * slot * .9, d = n === 1 ? w.fade : slot * .8;
    zeiten.set(t, { t0, d, on: t0, fade: d * .6 });
  }
  const stehend = (t, z) => lettern(t.zeilen, t.e, t.B[0], t.zb, z.t0, z.d, { ...schrift(t), fade: z.fade, grp: grpW, ang: WA.ang, base: t.base });
  const schwebend = (t, z) => frei(K.print(t.zeilen, t.e, z.on, { ...schrift(t), fade: z.fade, grp: grpW }), t.B, EL);
  // Wortlaut: die von Hand gesetzten Zeilen müssen zusammen wörtlich KOPF und die beiden Sätze ergeben
  const wortlaut = k => WA.teile.filter(t => t.satz === k).flatMap(t => t.zeilen).join(" ");
  for (const [was, soll, ist] of [["Kopf", KOPF, wortlaut(-1)], ...SAETZE_PLAKAT.map((s, k) => ["Satz " + (k + 1), s, wortlaut(k)])]) if (soll !== ist) warn(`Wortlaut ${was} weicht ab: „${ist}“ statt „${soll}“`);
  const druckeW = [], gemessen = {};
  for (const t of WA.teile) {
    const z = zeiten.get(t), pr = t.stehend ? stehend(t, z) : schwebend(t, z);
    gemessen[t.id] = +(pr.t.tw).toFixed(3);
    if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) warn(`${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); em ${pr.t.tw.toFixed(3)} statt ${t.em} in PLAKAT (zusammenarbeit-raum-masse.js)`);
    rt(pr, { halte: ["band"], opsz: true });
    t.pr = pr; druckeW.push(pr);
    yield "plakat";
  }
  yield "saetze";

  // ---------- Gruppen: Name und Satz ----------
  const ELG = M.el.gruppe * Math.PI / 180, oS = typo("text", { fam: PLAKAT_FAM, wt: TITEL.satz, col: INK });
  const gruppen = [];
  for (const G of M.gruppen) {
    const i = G.i, p = G.p, nm = NAMEN[i], gx = G.gx, fw = fensterGruppe(i), grp = "zr-" + i;
    const titel = lettern([p.titel], GP.titelE, gx + G.titel.x, G.titel.z, fw.titel.t0, fw.titel.d, { wt: TITEL.fett, lh: TITEL.lh, ang: Math.PI / 2 - ELG, base: BASIS * GP.titelE, grp, hi: 2 });
    gemessen[p.id] = +(titel.t.tw).toFixed(3);
    if (titel.t.tw * GP.titelE > G.cw + 1e-3) warn(`Name ${p.id}: ${(titel.t.tw * GP.titelE).toFixed(2)} breit, Spalte ${G.cw.toFixed(2)} (${fmt}); titelE in zusammenarbeit-raum-masse.js verkleinern`);
    rt(titel, { halte: [nm], opsz: true });
    const sl = umbruch(p.satz, G.satz.breite / GP.satzE, oS);
    if (sl.length > G.satz.zeilen) warn(`Satz ${p.id}: ${sl.length} Zeilen (höchstens ${G.satz.zeilen}, ${fmt}); satzZeilen in zusammenarbeit-raum-masse.js erhöhen, sonst verdeckt der Satz den Fuß des Namens dahinter`);
    const satz = frei(K.print(sl, GP.satzE, fw.satz.on, { ...oS, fade: fw.satz.fade, grp }), [gx + G.satz.x, BASIS * GP.satzE, G.satz.z], ELG);
    rt(satz, { halte: [nm], opsz: true });
    gruppen.push({ G, p, nm, titel, satz, fw, zeilen: sl });
    yield "gruppe";
  }
  if (typeof window !== "undefined") window.__zusammenarbeitRaum = { M, gemessen, saetze: gruppen.map(q => q.zeilen), plakat: WA.teile.map(t => [t.id, t.pr.t.lines]) };   // Prüfhilfe (gemessene Breiten in em, Zeilen)

  // ---------- Tron-Weg ----------
  // Radius der Ecken .45 (je zwei Ecken liegen mindestens 1,0 auseinander). Der Weg kommt von links neben dem Bildrand (Eingang der Insel), biegt in z 0 nach rechts und zieht als rote Linie des Plakats
  // bis zum Halt band. Von dort läuft er in z 0 vor allen Gruppen von Halt zu Halt in +x, nirgends durch Schrift; hinter der letzten Gruppe nach hinten zum Ausgang.
  const RB = .45, c0 = .035;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o }), gx = M.dots;
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB }), w(gx[0], 0, { name: "band" })];
    NAMEN.forEach((nm, i) => pts.push(w(gx[i + 1], 0, { name: nm })));
    const xe = out[0] > gx[3] + RB + .05 ? out[0] : gx[3] + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und zusammenarbeit-raum-masse.js müssen gleich sein)
  K.post(() => { if (K.__zrGeprueft || !K.hz) return; K.__zrGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[zusammenarbeit-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    // Raster wie auf einer Schneidematte, zieht mit dem Aufbau ein und verblasst, bevor der Leistungssatz kommt
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .05, out: .22 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, gruppen, plakat: WA.teile }
  };
}
