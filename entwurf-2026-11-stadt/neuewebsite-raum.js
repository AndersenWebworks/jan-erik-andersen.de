// Szene „neuewebsite“, Testfassung „Schrift frei im Raum“ (Testfassung vom 11.11.2026, Erik): keine Wand mehr. Die Schrift steht frei im Raum, die Kamera fährt daran vorbei, eine Aussage je Einstellung.
// Die Wandfassung (neuewebsite.js) bleibt unverändert und ist der Standard.
// Schalter: window.NEUEWEBSITE_RAUM === true (direkt.html) oder #neuewebsite=raum in der Adresse; #neuewebsite=alt schaltet sie auch dann aus (neuewebsite-raum-schalter.js, Auswahl in folge.js und stationen.js).
// Gleich geblieben (Wandfassung): Szenenname, Haltnamen (eingang, wand, onkologie, soundhealing, baeckerei, ausgang), Bauzustände je Halt (BAU), Texte (inhalt/neuewebsite.js), die drei Geräte mit ihren
// Bildschirmfotos (neuewebsite-schirme.js, bildschirm.js), Bogen als Boden, Raster, roter Weg des Punktes (Tron, neu geführt), Typosystem und scharfes HTML am Halt (raumtext.js).
//
// Halt wand = Plakat A „Streng“ (entwurf-2026-11/typo-proben, Inter, hartes Raster, hauchdünn gegen sehr fett) im Raum. Am Halt fügen sich die Teile für die Kamera zum Plakat, unterwegs stehen sie in verschiedenen Tiefen
// und schieben sich gegeneinander. Jedes Teil ist eine ebene Fläche senkrecht zur Blickachse der Haltekamera (um 90° − el gegen den Boden geneigt), in der Tiefe, die die Plakatzeile am Boden hat, so groß gebaut, dass
// es vom Halt aus die Plakatgröße hat (Rechnung und Stellgrößen: neuewebsite-raum-masse.js, PLAKAT und P.plakat). Breitbild: „Website“ (900) hinten und haushoch auf dem Boden, „Neue“ (100) noch weiter hinten, links Satz 1
// (200) am nächsten, rechts Satz 3 (200) dazwischen, in der Mitte Satz 2 als stehende Lettern auf dem Boden („Konzept, Gestaltung, Technik, Text.“, ohne Abdruck); die rote Linie des Plakats ist der Weg des Punktes.
// Einpassen: nach der Breite (Plakatkanten = Bildkanten, „Website“ läuft rechts aus dem Bild), solange der Inhalt zwischen Kopfleiste und ruhigem Rand (.rand, 150 bis 210 px, deckt das 3D-Bild unten ab) steht,
// sonst etwas schmaler; die Rechnung steht in neuewebsite-raum-masse.js (FENSTER, FREI, plakatFit). Scharf: am Halt liegt über jedem Teil, auch den geneigten stehenden, HTML (raumtext).
// Hochkant: „Neue Website“ gedreht als Turm rechts am Rand, Satz 1, Satz 2 und Satz 3 gestaffelt davor, die kurze rote Linie ist der Weg des Punktes.
// Ursache der früher schräg stehenden Zeilenteile (Stücke wie „steht Ihre Website“ oder „Gestaltung, Technik,“): aufrechte Flächen (90° zum Boden) unter einer 28° bis 30° nach unten geneigten Kamera. Senkrechte Linien laufen
// dann nach unten auf einen Fluchtpunkt zu; die Buchstabenstämme kippen umso stärker, je weiter ein Zeilenstück von der Bildmitte liegt (links wie Kursiv, rechts rückwärts; betreuung.js hatte es 10.11. schon gemessen).
// Flächen senkrecht zur Blickachse sind parallel zur Bildebene und bleiben am Halt unverzerrt.
//
// Halte: eingang (Durchflug), wand (Plakat), onkologie (Monitor), soundhealing (Laptop), baeckerei (Handy), ausgang (Durchflug). Je Gerät: Gerät und Projektname stehen am Weg (Breitbild nebeneinander, hochkant Gerät hinten,
// Name davor), Satz und Adresse davor.
// Fahrt zum Halt wand: „Neue“ und „Website“ stehen auf (Kopf, b 0,03 …), das Ereignis am Halt blendet Satz 1, Satz 2 und Satz 3 nacheinander ein (b läuft wie in der Wandfassung durch haltTimeline, kern.js: Zurückscrollen spult zurück).
// In derselben Fahrt entstehen dahinter schon die drei Geräte mit ihren Bildschirmfotos und bleiben stehen (Erik, 11.11.2026: Mockup früh und immer sichtbar).
// Fahrt zum Gerät: der Projektname stellt sich auf (Wortpaar in der Schrift des Plakats, fett über hauchdünn); Ereignis am Halt: Satz und Adresse blenden ein.
// Weg des Punktes: von links neben dem Bildrand in z 0 am Fuß von „Website“ entlang bis zum Halt wand (die Linie des Plakats), dann in +x vor allen Gruppen entlang (z 0, vor der Adresse), hinter der letzten Gruppe nach hinten zum Ausgang.
//
// Stellgrößen (Position, Seite, Schriftgrößen, Staffelabstände, Geräte): neuewebsite-raum-masse.js (P, SPALT, PERSP …); Kamera: werkzeug/haltepunkte/neuewebsite-raum.mjs (liest dieselben Zahlen).
import { keyboard } from "./zeichnungen.js";
import { tronWeg } from "./tron.js";
import { bildschirm, bildBereit } from "./bildschirm.js";
import { raumtext, typo } from "./raumtext.js";
import { SCHIRM, schirmLayout } from "./neuewebsite-schirme.js";
import { KOPF, SAETZE, PROJEKTE, LINK_LABEL } from "./inhalt/neuewebsite.js";
import { KARTE } from "./inhalt/eroeffnung.js";
import { masse, BAU, ORD, NAMEN, BASIS, TITEL, fensterWand, fensterGeraet } from "./neuewebsite-raum-masse.js";

// Inter (variabel, Gewichte 100 bis 900 und optische Größe, SIL OFL; Kopie der Schriftprobe typo-proben/fonts, Lizenz dabei) aus fonts/ der Seite, nur für das Plakat dieser Testszene; eigener Familienname, die übrigen
// Szenen behalten ihre Schriften. Wichtig: die Vorschau liefert nur Dateien unterhalb des Ordners der geöffneten HTML-Datei (seite/) aus, ein Pfad nach ../typo-proben/ lädt nicht (das Plakat stand dann in der
// Systemschrift). Der Bau der Drucke und das Messen brauchen die geladene Schrift: das Modul wartet hier (Wartepunkt auf oberster Ebene), bevor folge.js die Szene baut.
const PLAKAT_FAM = '"Inter Plakat", system-ui, sans-serif', INK = "#303033";
// Kapiteltitel am Eingang (Fassung „Stadt“, 18.11.2026): Name und zweite Zeile der Station aus der Karte (inhalt/eroeffnung.js) als Bodendruck vorn links auf dem Bogen, neben der Landestelle des Fliegers.
// Er liegt vor der Bildunterkante des Halts wand: man liest ihn beim Ankommen, am Halt ist er aus dem Bild. x: linke Kante; je Zeile [Grundlinie z, Schriftgröße]; streck: in der Tiefe gestreckt wie eine
// Bodenmarkierung (die Kamera schaut beim Anflug flach darauf); y: Höhe über dem Bogen. Nur Breitbild.
const KAPITEL = { x: -10.3, name: [10.3, .9], zeile: [11.75, .36], streck: 1.7, y: .012 };
try {
  const ff = new FontFace("Inter Plakat", `url("${new URL("./fonts/Inter.ttf", import.meta.url).href}")`, { weight: "100 900", style: "normal" });
  document.fonts.add(await ff.load());
} catch (e) { console.warn("[neuewebsite-raum] Schrift Inter (fonts/Inter.ttf) nicht geladen, das Plakat steht in der Ersatzschrift:", e); }
// Bildschirmfotos der drei Geräte vor dem Bau laden (zweiter Wartepunkt, höchstens 4 s): die Textur jedes Bildschirms enthält das Foto dann vom ersten Zeichnen an. Vorher lud es erst mit dem Bau,
// und die Textur wurde erst in einer späteren Ruhe neu gezeichnet; unterwegs und im Ereignis am Halt blieb der Bildschirm leer (Erik, 11.11.2026).
await Promise.race([Promise.all(PROJEKTE.map(p => bildBereit(p.bild))), new Promise(r => setTimeout(r, 4000))]);

const ink = a => `rgba(48,48,51,${a})`;
const SCR = "#3a3a3e";
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

// Klickbarer Druck bzw. Bildschirm (wie neuewebsite.js): Adresse in userData.href, Raycast und Zeiger übernimmt kern.js (K.link)
function verlinken(K, pr, href) { if (!pr || !href) return pr; pr.mesh.userData.href = href; return K.link(pr, href); }

export default function* (K) {
  const { F, R, Q, THREE, sm, narrow: N } = K;
  const fmt = N ? "n" : "d", M = masse(fmt), GP = M.Q.g;
  const c3 = s => { const c = new THREE.Color(s); return [c.r, c.g, c.b]; };
  // Geräte als Papiergeräte: Körper im Papierton, Rahmen und Anzeige als Druck auf der Vorderseite (wie die Wandfassung)
  const GERC = c3("#d8dbe1"), LAPC = c3("#dee1e6"), STEMC = c3("#c1c4c9");

  // raumtext erst im ersten Animationsschritt anmelden (kern.js: K.fx steht beim Direkteinstieg erst nach dem Bau; wie betreuung.js)
  const rtWarte = []; let rtAn = false;
  // cfg.opsz: optische Größe der variablen Schrift am HTML auf 32 festhalten. Annahme (ungeprüft): die Textur wird mit 120 px und mehr je em gezeichnet, die Leinwand wählt dann automatisch 32; das HTML wählte sonst
  // je nach Schriftgröße am Bildschirm 14 bis 32, die Zeilen wären am Halt breiter oder schmaler als die Textur darunter
  const rtMach = (pr, cfg) => { const r = raumtext(K, pr, cfg); if (cfg.opsz) r.el.style.fontVariationSettings = "'opsz' 32"; return r; };
  const rt = (pr, cfg) => { if (rtAn) rtMach(pr, cfg); else rtWarte.push([pr, cfg]); };
  K.anim(() => { if (rtAn) return; rtAn = true; for (const [pr, cfg] of rtWarte) rtMach(pr, cfg); rtWarte.length = 0; });

  // Satz umbrechen (Breite in em des Drucks), gemessen in der Schrift des Drucks (Typosystem)
  const umbruch = (text, maxEm, o) => {
    const lines = []; let cur = "";
    for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (cur && K.measure([t], o).tw > maxEm) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur); return lines;
  };
  // Lettern der Projektnamen: eine Zeile je Aufruf in der Schrift des Plakats (Gewicht wt), steht aus dem Bogen auf (Uhr b), ohne Abdruck; x = linke Kante der Schrift, z = Scharnier am Boden,
  // base = Grundlinie über dem Scharnier (die obere Zeile des Wortpaars steht um den Zeilenabstand höher auf demselben Scharnier)
  // Neigung (13.11.2026, Erik: Satz erscheine am Halt teils kursiv): Die Haltekamera der Geräte schaut unter el.geraet schräg nach unten; eine senkrecht stehende Fläche zeigt dann stürzende Linien, ihre Senkrechten laufen
  // zusammen und lehnen sich zum rechten Rand hin (am Satz bis 0,14, rund 8°, wie Kursive, in Textur und HTML gleich). Darum steht jede Schrift der Geräte-Halte wie die Teile des Plakats senkrecht zur Blickachse:
  // um 90° − el geneigt, Oberkante nach hinten. Dann sind die Senkrechten im Bild senkrecht.
  const ANG = Math.PI / 2 - M.el.geraet * Math.PI / 180;
  const lettern = (zeile, e, x, z, t0, d, wt, base, grp) => K.word([zeile], e, x, z, t0, d, { fam: PLAKAT_FAM, wt, track: 0, col: INK, lh: TITEL.lh, clock: "b", on: t0, fade: d * .5, over: .05, grp, base, noImprint: true, ang: ANG });
  // frei stehender Druck: senkrecht zur Blickachse geneigt (ANG, Drehung um die Grundlinie der letzten Zeile, sie bleibt an ihrer Stelle), links bündig bei x, Grundlinie der letzten Zeile BASIS · e über dem Boden
  // (die Unterkante des Drucks liegt nur im durchsichtigen Rand), Ebene z
  const stell = (pr, x, z, e) => {
    const yb = pr.t.bfb * e - pr.h / 2, ce = Math.sin(ANG), se = Math.cos(ANG);                                 // Grundlinie in Druckkoordinaten (Mitte = 0); Neigung nach hinten = Drehung um x mit −el
    pr.mesh.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -(Math.PI / 2 - ANG));
    pr.mesh.position.set(x - pr.t.padX * e + pr.w / 2, BASIS * e - yb * ce, z + yb * se);
    pr.mesh.updateMatrix(); return pr;
  };
  const warnZeilen = (lines, max, was) => { if (lines.length > max) console.warn(`[neuewebsite-raum] ${was}: ${lines.length} Zeilen (höchstens ${max}, ${fmt}); satzZeilen in neuewebsite-raum-masse.js erhöhen, sonst verdeckt der Satz den Fuß der Schrift dahinter`); };

  // ---------- Bogen unter der Szene ----------
  K.sheet(M.sheet.x0, M.sheet.x1, M.sheet.z0, M.sheet.z1, "#f5f8fd");
  yield "bogen";

  // ---------- Kapiteltitel am Eingang (Bodendruck, von Anfang an da) ----------
  const station = KARTE.stationen.find(q => q.ziel === "neuewebsite");
  if (!N && station) {
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 0, -1), lage = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    for (const [text, [z, e], wt] of [[station.name, KAPITEL.name, 800], [station.zeile, KAPITEL.zeile, 400]]) {
      const pr = K.print([text], e, -1, { fam: PLAKAT_FAM, wt, track: 0, col: INK, lh: 1.2, klappen: false });
      pr.mesh.quaternion.copy(lage); pr.mesh.scale.y = KAPITEL.streck;
      pr.mesh.position.set(KAPITEL.x, KAPITEL.y, z).addScaledVector(X, pr.w / 2 - pr.t.padX * e).addScaledVector(Y, (pr.h / 2 - pr.t.bfb * e) * KAPITEL.streck);
      pr.mesh.updateMatrix();
    }
  }

  // ---------- Halt wand: Plakat A im Raum (Teile und Maße: M.wand.teile, neuewebsite-raum-masse.js) ----------
  // Stehende Teile (Lettern, K.word): Scharnier am Boden, Fläche um 90° − el geneigt, Grundlinie t.base über dem Scharnier, im Bogen bleibt kurz der Abdruck. Freie Teile (K.print): Fläche senkrecht zur Blickachse
  // der Haltekamera, Mitte aus dem linken Punkt der Grundlinie B der letzten Zeile (Textur: Rand padX, Unterkante bfb), hochkant mit Drehung um 90° im Uhrzeigersinn (Lesen von oben nach unten, Oberkanten rechts).
  const FW = fensterWand(), WA = M.wand, grpW = "nr-wand", EL = WA.el * Math.PI / 180, SE = Math.sin(EL), CE = Math.cos(EL);
  const schrift = t => ({ fam: PLAKAT_FAM, wt: t.wt, track: 0, col: INK, lh: t.lh || 1.2, ...(t.hi ? { hi: t.hi } : {}) });
  const zeitenDe = new Map();                                                      // Teil → Zeitfenster in b
  for (const t of WA.teile) {
    if (t.satz < 0) { zeitenDe.set(t, { t0: FW.titel.t0, d: FW.titel.d, on: FW.titel.t0, fade: FW.titel.d * .5 }); continue; }
    const w = FW.saetze[t.satz], n = WA.teile.filter(q => q.satz === t.satz).length, slot = w.fade * .15, t0 = w.on + (t.stufe || 0) * slot, d = w.fade * .4;
    zeitenDe.set(t, n === 1 ? { t0: w.on, d: w.fade, on: w.on, fade: w.fade } : { t0, d, on: t0, fade: d * .6 });       // mehrere Teile (Satz 2): nacheinander, innerhalb des Fensters des Satzes
  }
  // Kein Abdruck im Plakat (noImprint): der Abdruck liegt flach im Bogen hinter dem Scharnier; bei den geneigten, in der Tiefe gestaffelten Wörtern erscheint er im Bild versetzt neben den Zeilen davor
  // und wirkt als blasses Doppel (z. B. „Gestaltung,“ hinter „Technik,“). Die Abdrücke der Projektnamen an den Geräten bleiben.
  const stehend = (t, z) => K.word(t.zeilen, t.e, t.B[0], t.zb, z.t0, z.d, { ...schrift(t), clock: "b", on: z.on, fade: z.fade, over: .05, grp: grpW, ang: WA.ang, base: t.base, noImprint: true });
  const frei = (t, z) => {
    const pr = K.print(t.zeilen, t.e, z.on, { ...schrift(t), fade: z.fade, grp: grpW });
    const X = t.dreh ? new THREE.Vector3(0, -CE, SE) : new THREE.Vector3(1, 0, 0), Y = t.dreh ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, CE, -SE);
    pr.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
    pr.mesh.position.set(t.B[0], t.B[1], t.B[2]).addScaledVector(X, pr.w / 2 - pr.t.padX * t.e).addScaledVector(Y, pr.h / 2 - pr.t.bfb * t.e);
    pr.mesh.updateMatrix(); return pr;
  };
  // Wortlaut: die von Hand gesetzten Zeilen müssen zusammengesetzt wörtlich KOPF und SAETZE ergeben
  const wortlaut = k => WA.teile.filter(t => t.satz === k).flatMap(t => t.zeilen).join(" ");
  for (const [was, soll, ist] of [["Kopf", KOPF, wortlaut(-1)], ...SAETZE.map((s, k) => ["Satz " + (k + 1), s, wortlaut(k)])]) if (soll !== ist) console.warn(`[neuewebsite-raum] Wortlaut ${was} weicht ab: „${ist}“ statt „${soll}“`);
  // Bauzustand b der Szene für die Bildschirme (der erste Satz bekommt ihn je Bild über sched)
  let bJetzt = 0;
  const druckeW = [];
  for (const t of WA.teile) {
    const z = zeitenDe.get(t), pr = t.stehend ? stehend(t, z) : frei(t, z);
    if (pr.t.tw * t.e > t.W * 1.03 + 1e-3) console.warn(`[neuewebsite-raum] ${t.id}: ${(pr.t.tw * t.e).toFixed(2)} breit, gerechnet ${t.W.toFixed(2)} (${fmt}); em in PLAKAT (neuewebsite-raum-masse.js) stimmt nicht mit der geladenen Schrift überein (Ersatzschrift?)`);
    rt(pr, { halte: ["wand"], opsz: true });
    t.pr = pr; druckeW.push(pr);
    yield "titel";
  }
  { const p0 = WA.teile.find(t => t.satz === 0 && !t.stehend).pr; p0.sched = b => { bJetzt = b; return sm((b - p0.on) / p0.fade); }; }
  yield "saetze";

  // Halt der Szene, an dem die Kamera gerade steht (null in der Fahrt oder in einer anderen Szene)
  const I0 = druckeW[0].I;
  const amHalt = () => { const h = K.halt ? K.halt() : null; return h && !h.bewegt && h.I === I0 && ORD.includes(h.name) ? h.name : null; };

  // ---------- Geräte mit Projektname, Satz und Adresse ----------
  const quiet = [], geruest = [], schirme = [], gruppen = [];
  const PX = N ? 150 : 170;                                             // Auflösung der Gerätedrucke (px je Einheit): Rahmen und helle Fläche sind einfache Formen, klein halten
  const FOTO = { foto: 1 };
  // Satz und Adresse in der Schrift des Plakats: Satz leicht in der Farbe der Lettern, Adresse kräftig (rot und unterstrichen bleibt sie, Typosystem „link“)
  const oS = typo("text", { fam: PLAKAT_FAM, wt: TITEL.satz, col: INK }), oA = typo("link", { fam: PLAKAT_FAM, wt: TITEL.adr });
  for (const G of M.gruppen) {
    const i = G.i, p = PROJEKTE[i], nm = NAMEN[i], g = G.g, s = g.s, k = g.k, W = g.W, Hs = g.Hs, gx = G.gx, fw = fensterGeraet(i), grp = "nr-" + i;
    const cx = gx + G.dev.x, zP = G.dev.z, tag = "nr-g" + i;
    const bs = u => fw.geraet[0] + (fw.geraet[1] - fw.geraet[0]) * u, ds = (a, b) => bs(b) - bs(a);
    F.part(tag, fw.geraet[0] - .02, .015); geruest.push(tag);
    // Rahmen des Geräts; die Anzeige selbst trägt der Bildschirm (bildschirm.js: Textur und scharfes HTML), hier nur die helle Fläche darunter
    const face = () => K.decal(Math.round(W * PX), Math.round(Hs * PX), (x, Wp, Hp) => {
      const q = Wp / W;
      x.fillStyle = SCR; rr(x, 0, 0, Wp, Hp, s.rad * q); x.fill();
      if (g.art === "handy") { x.fillStyle = "#55555a"; rr(x, Wp / 2 - .14 * q, .05 * q, .28 * q, .032 * q, .016 * q); x.fill(); }
      x.fillStyle = "#eef1f6"; rr(x, s.bx * q, s.bt * q, s.dw * q, s.dh * q, Math.min(s.dw, s.dh) * q * .018); x.fill();
    }, W, Hs, bs(.7), ds(.7, 1));
    let nd, vDisp;
    if (g.art === "laptop") {
      // Tastaturteil (flache Platte mit Randstreifen) und Deckel, der sich an der Hinterkante aufstellt; das Scharnier des Deckels liegt bei z zP
      const Wb = W + .1 * k, bx0 = cx - Wb / 2, bx1 = bx0 + Wb, zB = zP, zF = zB + s.bd;
      const base = K.slab(R, bx0, bx1, zF, zB, s.base, bs(.02), ds(.02, .4), { walls: "flr", col: LAPC, over: .03 });
      const KBD = s.bd * .6;
      K.onFlat(base, K.decal(600, Math.round(600 * KBD / (Wb - .2)), keyboard, Wb - .2, KBD, bs(.3), ds(.3, .5)), (bx0 + bx1) / 2, zB + .07 + KBD / 2, .004);
      nd = K.panel(base, [bx0 + .05 * k, zB], [bx1 - .05 * k, zB], [0, -1], bs(.35), ds(.35, 1), Q - s.lean, { over: .03, own: R });
      K.rect(nd, 0, 0, W, Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, Hs / 2, 1, null, .004);
      vDisp = Hs - s.bt - s.dh / 2;
    } else {
      const neck = s.neck || 0;
      nd = K.panel(R, [cx - W / 2, zP], [cx + W / 2, zP], [0, -1], bs(.05), ds(.05, 1), Q - s.lean, { over: .03 });
      if (neck) K.rect(nd, W / 2 - s.nw / 2, 0, W / 2 + s.nw / 2, neck + .02, STEMC, .5);
      K.rect(nd, 0, neck, W, neck + Hs, GERC, .5);
      K.onPanel(nd, face(), W / 2, neck + Hs / 2, 1, null, .004);
      vDisp = neck + Hs - s.bt - s.dh / 2;
      if (neck) {                                                                  // Standfuß des Monitors auf dem Bogen
        const fw2 = 1.15 * k, fd = .5 * k;
        K.onFlat(R, K.decal(Math.round(fw2 * 120), Math.round(fd * 120), (x, Wp, Hp) => {
          x.fillStyle = "#c1c4c9"; rr(x, 0, 0, Wp, Hp, Hp * .35); x.fill();
          x.strokeStyle = ink(.28); x.lineWidth = Math.max(1.2, Hp * .03); rr(x, 1, 1, Wp - 2, Hp - 2, Hp * .35); x.stroke();
        }, fw2, fd, bs(.05), ds(.05, .3)), cx, zP - .02, .004);
      }
    }
    quiet.push(nd);
    // Bildschirm: zeigt immer das Bildschirmfoto (vor dem Bau geladen, die Textur wird einmal gezeichnet, nie in einer Fahrt); die Fläche blendet ein, wenn das Gerät steht, also schon in der
    // Fahrt zum Halt wand, und bleibt. Steht die Kamera an einem Halt der Szene, liegt das scharfe HTML darüber; bedienbar (Link, neuer Tab) nur am eigenen Halt.
    const SS = SCHIRM[g.art][fmt];
    const B = bildschirm(K, {
      name: "neuewebsite-raum-" + p.id, W: SS.W, H: SS.H, w: s.dw, h: s.dh, layout: z => schirmLayout(z, p, fmt, LINK_LABEL(p)), zustand: () => FOTO,
      sicht: () => amHalt() && bJetzt >= fw.foto[1] - 1e-6 ? 1 : 0,
      aktiv: () => amHalt() === nm, klippen: false, textur: 1,          // Textur nur für unterwegs (am Halt liegt das HTML darüber): einfache Auflösung, schnell gezeichnet und hochgeladen
      aufsetzen: pr => K.onPanel(nd, pr, W / 2, vDisp, 1, null, .008)
    });
    B.pr.on = fw.foto[0]; B.pr.fade = fw.foto[1] - fw.foto[0];
    verlinken(K, B.pr, p.url);
    schirme.push(B);
    yield "geraet";

    // Projektname als Wortpaar neben (hochkant vor) dem Gerät: erstes Wort fett, darunter der Rest hauchdünn, kurz nacheinander aufgestellt; Satz und Adresse davor, alles frei auf dem Bogen;
    // scharfes HTML am eigenen Halt
    const tn = G.titel.lines.length;
    const titel = G.titel.lines.map((zeile, k) => {
      const pr = lettern(zeile, GP.titelE, gx + G.titel.x, G.titel.z, fw.titel.t0 + k * fw.titel.d * .3, fw.titel.d * .7, k ? TITEL.duenn[fmt] : TITEL.fett, (BASIS + (tn - 1 - k) * TITEL.lh) * GP.titelE, grp);
      if (pr.t.tw * GP.titelE > G.cw + 1e-3) console.warn(`[neuewebsite-raum] Projektname ${p.id}, „${zeile}“: ${(pr.t.tw * GP.titelE).toFixed(2)} breit, Spalte ${G.cw.toFixed(2)} (${fmt}); titelE in neuewebsite-raum-masse.js verkleinern`);
      rt(pr, { halte: [nm], opsz: true });
      return pr;
    });
    const sl = umbruch(p.satz, G.satz.breite / GP.satzE, oS);
    warnZeilen(sl, G.satz.zeilen, "Satz " + p.id);
    const satz = stell(K.print(sl, GP.satzE, fw.satz.on, { ...oS, fade: fw.satz.fade, grp }), gx + G.satz.x, G.satz.z, GP.satzE);
    const adr = stell(K.print([p.adresse], GP.adrE, fw.adr.on, { ...oA, fade: fw.adr.fade, grp }), gx + G.adr.x, G.adr.z, GP.adrE);
    if (adr.t.tw * GP.adrE > G.adr.w + 1e-3) console.warn(`[neuewebsite-raum] Adresse ${p.id}: ${(adr.t.tw * GP.adrE).toFixed(2)} breit, geschätzt ${G.adr.w.toFixed(2)} (${fmt})`);
    for (const pr of [satz, adr]) rt(pr, { halte: [nm], opsz: true });
    verlinken(K, adr, p.url);
    // Trefferfläche der Adresse mindestens 44 px (Drehbuch, Handy): unsichtbare Fläche um die Adresse, ebenfalls Link (der Druck selbst ist am Halt unter dem HTML unsichtbar und trifft nicht)
    const hit = K.decal(4, 4, () => {}, adr.t.tw * GP.adrE + .3, Math.max(N ? .65 : .5, adr.h + .2), fw.adr.on, fw.adr.fade);
    hit.mesh.position.set(gx + G.adr.x + adr.t.tw * GP.adrE / 2, adr.mesh.position.y, G.adr.z + .012); hit.mesh.updateMatrix();
    verlinken(K, hit, p.url);
    gruppen.push({ G, p, nm, titel, satz, adr, hit, fw });
    yield "text";
  }
  if (typeof window !== "undefined") window.__neuewebsiteRaum = { schirme, M, saetze: gruppen.map(q => q.satz.t.lines), wand: WA.teile.map(t => [t.id, t.pr.t.lines]) };          // Prüfhilfe (Zeilen der Drucke)

  // ---------- Konstruktionsphase: Raster, Gerüst und Bleistiftspur der Geräte (Umrisse bauen sich, bevor das Gerät steht) ----------
  for (let i = 0; i < gruppen.length; i++) { const w = gruppen[i].fw; F.geruest({ tags: ["nr-g" + i], t0: w.geruest[0], t1: w.geruest[1], du: .012, a: .5 }); }
  F.spur({ tags: geruest, quiet, a: .3 });

  // ---------- Tron-Weg ----------
  // Radius der Ecken .45 (je zwei Ecken liegen mindestens 1,0 auseinander). Der Weg kommt von links neben dem Bildrand (Eingang der Insel, links vom ganzen Inhalt), biegt in z 0 nach rechts und zieht als rote Linie
  // des Plakats am Fuß von „Website“ entlang bis zum Halt wand. Von dort läuft er in z 0 vor allen Gruppen (vor den Adressen) von Halt zu Halt in +x, nirgends durch Schrift oder Gerät.
  const RB = .45, c0 = .035;
  const WEG = (out, inn) => {
    const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o }), gx = M.dots;
    const pts = [w(inn[0], inn[1], { name: "eingang" }), w(inn[0], 0, { r: RB }), w(gx[0], 0, { name: "wand" })];
    NAMEN.forEach((nm, i) => pts.push(w(gx[i + 1], 0, { name: nm })));
    // hinter der letzten Gruppe nach hinten zum Ausgang der Insel (liegt er nicht auf dieser Flucht, hinter allem quer hinüber)
    const xe = out[0] > gx[3] + RB + .05 ? out[0] : gx[3] + 1.5;
    pts.push(w(xe, 0, { r: RB }));
    if (Math.abs(xe - out[0]) > 1e-3) { const zq = Math.min(out[1] + 1.6, M.inhalt.z0 - 1.5); pts.push(w(xe, zq, { r: RB }), w(out[0], zq, { r: RB })); }
    pts.push(w(out[0], out[1], { name: "ende" }));
    return pts;
  };
  // Bauzustände der Haltepunkte prüfen (Rezept und neuewebsite-raum-masse.js müssen gleich sein)
  K.post(() => { if (K.__nrGeprueft || !K.hz) return; K.__nrGeprueft = true; for (const q of K.hz.stops) if (BAU[q.name] !== undefined && Math.abs(BAU[q.name] - q.b) > 1e-6) console.error(`[neuewebsite-raum] Bauzustand ${q.name}: Rezept ${q.b}, Szene ${BAU[q.name]}`); });

  return {
    fov: 32, fovN: 44, track: 600,
    // Raster wie auf einer Schneidematte, zieht mit dem Aufbau ein und verblasst, bevor der Leistungssatz kommt
    grid: { step: .5, every: 5, a: .12, aM: .22, t0: 0, wave: .0012, d: .05, out: .22 },
    names: {}, stops: [],
    keys: [{ w: 0, b: 0 }, { w: 1, b: 1 }],
    weg: { tron: ({ out, inn }) => tronWeg(WEG(out, inn), { r: .3 }), bHead: 1, start: "eingang" },
    info: { x0: M.sheet.x0, x1: M.sheet.x1, z0: M.sheet.z0, z1: M.sheet.z1, b0: 0, b1: 1, heights: { ridge: M.top } },
    dbg: { M, gruppen, wand: WA.teile }
  };
}
