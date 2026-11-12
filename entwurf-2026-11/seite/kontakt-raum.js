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
// rechts neben dem Plakat nach hinten (−z) zum Ausgang der Insel → Rückfahrt zur Eröffnung (heimWeg, eigene Funktion unten; die Lage der Eröffnung liefert der Kern, SZENENBAU 10.1 „Schluss und Schleife“).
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
  let heimAktiv = false;
  const WEG = (out, inn, heim) => {
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB }), w(M.dots.kontakt, 0, { name: "kontakt" }), w(M.dots.links, 0, { name: "links" })];
    const xe = out[0] > M.dots.links + RB + .05 ? out[0] : M.dots.links + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    // Rückfahrt zum Namen (geschlossener Kreis): nur, wenn der Kern die Lage der Eröffnung liefert (heim, heimWeg); sonst endet der Weg am Ausgang der Insel
    const H = heim ? heimWeg(heim, out, w3) : null;
    if (H) pts.push(w(out[0], out[1], { name: "ausgang" }), ...H); else pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und kontakt-raum-masse.js müssen gleich sein)
  K.post(() => { if (K.__krGeprueft || !K.hz) return; K.__krGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[kontakt-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    // Tron-Weg (start "eingang": der Punkt kommt aus dem Fluss der Szene 8 ohne Sprung; heim: Rückweg zum Namen, kern.js heimFuer)
    weg: { tron: ({ out, inn, heim }) => { heimAktiv = !!heim; return tronWeg(WEG(out, inn, heim), { r: .3 }); }, bHead: 1, start: "eingang", heim: true },
    // Ende der Seite (kern.js, cfg.ende): mit der Rückfahrt hat der Punkt am Namen die Größe des Schlusspunkts der Wortmarke (wortmarke.js: 0,085 em bei e .95); ohne sie bleibt er gleich groß im Bild (r 0)
    dotEnd: { get r() { return heimAktiv ? .085 * .95 : 0; } },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, teile: alleTeile }
  };
}

// ---------- Rückfahrt zur Eröffnung (eigene, austauschbare Funktion; sinngemäß aus kontakt.js, Drehbuch 9 Abschnitt 4) ----------
// Der Orchestrator baut die Rückfahrt neu, wenn die Karte (Schleife) neu gerechnet ist; bis dahin gilt dieses Muster. h = { M: Matrix4.elements (Szenenkoordinaten der Eröffnung → dieser Szene),
// name: [x, y, z] (Schlusspunkt hinter „Andersen.“ in dieser Szene, Marke „name“ des Wegs der Eröffnung) } (kern.js heimFuer). Die Inseln sind um Vielfache von 90° gegeneinander gedreht, achsparallel bleibt
// achsparallel. Weg: vom Ausgang (Laufrichtung −z) weiter bis vor das Podest, dort quer bis in die Flucht des Schlusspunkts, auf das Podest zu (in der Eröffnung von vorn, aus der Richtung der Startkamera,
// an keiner Linie der Eröffnung vorbei), die Vorderseite des Podests in der Flucht des Schlusspunkts hinauf und in den Punkt (Ende des Wegs, Marke „ende“). HEIM_VOR: Länge des Anlaufs vor dem Podest
// (Eröffnung, Einheiten vor der Vorderseite). Passt die Lage nicht zu diesem Muster, meldet die Konsole es und der Weg endet am Ausgang (Marke „ende“ dort, siehe WEG).
// w: Wegpunkt-Helfer (x, y, z, { r, name }); out: Ausgang der Insel [x, z]; C0: Höhe der Linie über dem Boden.
const HEIM_VOR = 27, HEIM_C0 = .035;
export function heimWeg(h, out, w) {
  const e = h.M, rot = v => [e[0] * v[0] + e[4] * v[1] + e[8] * v[2], e[1] * v[0] + e[5] * v[1] + e[9] * v[2], e[2] * v[0] + e[6] * v[1] + e[10] * v[2]].map(q => Math.round(q));
  const [nx, ny, nz] = h.name, an = rot([0, 0, -1]), quer = rot([1, 0, 0]);           // Anlaufrichtung (in der Eröffnung −z: auf das Podest zu), Querachse
  const z1 = nz - an[2] * HEIM_VOR;                                                    // Ebene des Anlaufbeginns (vor dem Podest)
  const ok = an[0] === 0 && an[2] === 1 && z1 < out[1] - 2 && nx > out[0] + 2 && Math.abs(quer[1]) < .5;
  if (!ok) { console.error("Rückfahrt kontakt: Lage der Eröffnung passt nicht zum Weg (Anlauf " + an + ", Schlusspunkt " + h.name.map(v => +v.toFixed(2)) + ", Ausgang " + out.map(v => +v.toFixed(2)) + "), der Weg endet am Ausgang"); return null; }
  const RW = .5, RF = .15;                                                             // Ecken am Boden (weit) und Kehle Boden → Podest
  return [w(out[0], HEIM_C0, z1, { r: RW }), w(nx, HEIM_C0, z1, { r: RW }), w(nx, HEIM_C0, nz, { r: RF }), w(nx, ny, nz, { name: "ende" })];
}
