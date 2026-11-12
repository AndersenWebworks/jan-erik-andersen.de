// Stellgrößen und Maße der Raumfassung der Szene betreuung, zweite Runde (12.11.2026: die alte Szene betreuung.js ist die Grundlage, nur die Schrift steht frei im Raum).
// Szene: betreuung-raum.js, Rezept: werkzeug/haltepunkte/betreuung-raum.mjs, Insel: stationen.js (INSEL). Muster: shops-raum-masse.js.
// Reine Daten und Rechnung ohne three.js, ohne Browser und ohne Schrift: Szene, Rezept (Kamera) und stationen.js rechnen dieselben Zahlen.
// Lage der Modelle (lage): die Zahlen aus betreuung.js, je Format. Verändert gegenüber der alten Szene (die Teile trugen nur Text): Uhrgehäuse 1,6 statt 2,6 hoch (der Satz stand auf der
// unteren Front), Kalenderzelt 1,65 statt 2,3 lang (der Satz stand auf dem Fuß), die Schildchen nur noch so hoch wie ihr Foto (die Beschriftung stand darunter), das vierte Schildchen
// („und viele mehr“, trug nur Text) entfällt. Alles andere (Bildschirm, Zeiger, Blätter, Fotos, Ereignisse, Weg) wie betreuung.js.
// Freie Schrift: je Halt eine gedachte Tafel senkrecht zur Blickachse der Haltekamera (TAFEL), die Lage der Zeilen in Bildpunkten des Bezugsfensters (FENSTER). Halt titel: zwei Tafeln, deren
// Zeilen als Lettern aus dem Bogen aufstehen (K.word mit ang = 90° − el; alle Zeilen einer Tafel hängen an derselben Bodenlinie zb, base ist ihre Höhe darüber); die rote Linie des Punktes
// läuft an der Bodenlinie der Kopftafel entlang. Halte uhr, kalender, beleg: freie Flächen (K.print, richten) über bzw. vor dem Modell. Halt beleg: zwei Tafeln (über und unter der Reihe der
// Schildchen); am Platz des vierten Schildchens (PLATZ4) steht „und viele mehr“ frei. Zeitfenster der Schrift im Bauzustand b: ZEIT; Bauzustände, Ereignisse, Fahrten je Format: BAU,
// EREIGNIS_SEK, FAHRT_SEK; Szenenlänge: INSEL.len.
import { TEXTE } from "./inhalt/betreuung.js";
import { B, EREIGNIS, RATE, SEK } from "./betreuung-zeit.js";

const RAD = Math.PI / 180, PAD = 1.2;
export const FOV = { d: 32, n: 44 };
export const FENSTER = { d: { w: 1440, h: 900 }, n: { w: 390, h: 844 } };
export const TITEL = { lh: 1.08, satzLh: 1.5 };
export const NAMEN = ["uhr", "kalender", "beleg"];
// Insel (Karte der Raumfassungen, adf713b): unverändert aus der ersten Runde; die Szene ist viel kleiner als R (fernste Ecke siehe inselLage)
export const INSEL = { len: { d: 560, n: 600 }, R: 30.5, d: { door: [-29.5, 27.27], ctr: [0, 2.83] }, n: { door: [-15.62, 15.52], ctr: [0, -12.78] } };
// Bildschirm (betreuung-schirm.js SCHIRM; dort steht bildschirm.js dahinter, das in Node nicht lädt)
export const SCHIRM_MASS = { DX: 3.6, DY: 2.25 };

// ---------- Bauzustände der Halte (betreuung-zeit.js, wie die alte Szene) und Zeiten ----------
export const BAU = {
  d: { eingang: 0, titel: B.update, uhr: B.uhr, kalender: B.kalender, beleg: B.beleg, ausgang: B.beleg },
  n: { eingang: 0, titel: B.titelN, update: B.update, uhr: B.uhr, kalender: B.kalender, beleg: B.beleg, ausgang: B.beleg }
};
// Die Fahrt zum Halt titel baut bis hierher (Gegenstände und die beiden Kopfzeilen stehen bei der Ankunft); das Ereignis des Halts beginnt mit den Sätzen
export const FAHRT_BAU = B.lettern1;
const r2 = v => +v.toFixed(2);
export const EREIGNIS_SEK = {
  d: { ...EREIGNIS.d, titel: r2((B.update - FAHRT_BAU) / RATE) },
  n: { ...EREIGNIS.n, titel: r2((B.titelN - FAHRT_BAU) / RATE) }
};
// Fahrten: d eingang→titel (langer Anlauf vom Eingang der Insel an der Linie entlang), titel→uhr, uhr→kalender, kalender→beleg, beleg→ausgang; n dazu titel→update
export const FAHRT_SEK = { d: [4.2, 3.2, 2.4, 2.0, 3.6], n: [3.2, 2.6, 2.6, 2.4, 2, 3.6] };
// Zeitfenster der Schrift im Bauzustand b ([Beginn, Dauer des Einblendens]): Kopf des Halts titel steht in der Fahrt auf, die Sätze im Ereignis (wie betreuung.js B.satz … B.titelN);
// uhr: zwei dünne Zeilen bei der Ankunft, die fette mit dem Rasen der Zeiger (B.uhrSatz), der Schlusssatz, wenn die Zeiger stehen; kalender: erste Zeile bei der Ankunft, die fette mit dem
// Blättern, die dritte danach (B.kalSatz); beleg: Kopf bei der Ankunft, je Foto seine Beschriftung, „und viele mehr“ als vierter Takt, dann der Satz (B.belegSatz).
// Nach ihrem Halt blendet jede Schrift in der Fahrt zum nächsten aus (AUS: Anteil der Fahrt), damit nichts in das Bild des Nachbarn schneidet.
// Pacing (13.11.2026): die Fotos der Belege erscheinen im Abstand von 0,42 s (alte Szene und betreuung-zeit.js: 0,28 s, dort mit dem Satz nach 4 · 0,28 + .25 s); der Satz folgt 0,25 s nach dem vierten Takt
const KARTE = +(.42 * RATE).toFixed(4);
export const ZEIT = {
  titel: { kopf: { t0: B.lettern, d: B.lettern1 - B.lettern - .012, stufe: .012 }, satz: { t0: B.satz, dt: (B.titelN - B.satz) / 4 } },
  uhr: { u1: [B.update + .006, .02], u2: [B.update + .018, .02], u3: [B.uhrSatz, .03], u4: [B.rasen1 - .012, .025] },
  kalender: { k1: [B.uhr + .004, .02], k2: [B.blatt0 + .03, .03], k3: [B.kalSatz, .025] },
  beleg: { kopf: [B.kalender + .004, .02], karten0: B.karten0, karte: KARTE, label: [.004, .02], mehr: [B.karten0 + 3 * KARTE, .02], satz: [+(B.karten0 + 4 * KARTE + .25 * RATE).toFixed(4), .03] },
  AUS: [.05, .3]
};

// ---------- Lage der Modelle (betreuung.js; N: hochkant) ----------
export function lage(f) {
  const N = f === "n", DX = SCHIRM_MASS.DX, DY = SCHIRM_MASS.DY;
  // Bildschirm (12.11.2026, Erik: „screenmockup noch sauberer“): Rand um die Anzeige oben, links und rechts gleich (RAND .1 samt schmalem Rahmen, siehe betreuung-raum.js), darum SW = DX + 2 RAND;
  // Breitbild: Neigung .4 statt .1 (Kamera blickt mit 30° von oben: bei .1 stürzten die senkrechten Kanten stark nach innen, das Gerät wirkte oben rechts verzogen; bei .4 rund ein Viertel davon). Hochkant unverändert.
  const RAND = .1, MX = -1.8, FW = 1.6, ZFB = -1.6, NH = .8, NW = .34, CH = .58, SW = DX + 2 * RAND, SL = CH + DY + RAND, TILT = N ? .1 : .4;
  const CLK = { W: 2.1, D: .7, H: 1.6, cv: .92, r: .52 }, CX0 = 2.6, CZ0 = .3;             // H 1,6 statt 2,6, Zifferblatt mittig
  const KX0 = 6.4, CW = 2.2, KZ = 1.7, L = 1.65, AL = 68 * RAD, PL = 1.3, PU0 = .1, PWc = CW - .2;   // L 1,65 statt 2,3: die Blätter (1,3) liegen ab v .35 auf
  const CWK = N ? 1.7 : 1.1, CAK = 68 * RAD, GAP = .07, IW = CWK - .14, IH = IW / 2.5, CLK2 = IH + .14;   // Schildchen nur so hoch wie das Foto plus Rand
  const KX = N ? 8.15 - CWK / 2 : 7.1, TIEF = 2 * CLK2 * Math.cos(CAK), NK = 3;
  const STEP = N ? 2 * 1.28 * Math.cos(CAK) + .14 : CWK + GAP;                                        // hochkant: Abstand der alten Schildchen (1,28 hoch), die Kamera der alten Szene fasst die Spalte
  const KPOS = N ? [0, 1, 2].map(k => [KX, 2.8 + k * STEP]) : [0, 1, 2].map(k => [KX + k * STEP, 5.5]);
  const PLATZ4 = N ? [KX, 2.8 + 3 * STEP] : [KX + 3 * STEP, 5.5];                                   // Platz des vierten Schildchens: dort steht „und viele mehr“ frei
  const KXM = N ? KX + CWK / 2 : KX + (4 * CWK + 3 * GAP) / 2;                                  // Mitte der vier Plätze wie bisher (der vierte ist jetzt die freie Zeile)
  const zVorn = PLATZ4[1], zHinten = Math.min(...KPOS.map(p => p[1])) - TIEF;
  const ZL = zVorn + .3 + (N ? .4 : .9);                                                         // Laufbahn des Punktes vor den Schildchen
  return { N, RAND, MX, FW, ZFB, NH, NW, CH, SW, SL, TILT, CLK, CX0, CZ0, KX0, CW, KZ, L, AL, PL, PU0, PWc, CWK, CAK, GAP, IW, IH, CLK2, KX, TIEF, NK, KPOS, PLATZ4, KXM, zVorn, zHinten, ZL,
    // Kästen der Modelle (x0, y0, z0 … x1, y1, z1) für Bild und Insel
    kasten: {
      monitor: [[MX - SW / 2, 0, ZFB - SL * Math.sin(TILT) - .05], [MX + SW / 2, NH + SL * Math.cos(TILT), ZFB + NH]],
      uhr: [[CX0, 0, CZ0 - CLK.D], [CX0 + CLK.W, CLK.H, CZ0]],
      kalender: [[KX0, 0, KZ - 2 * L * Math.cos(AL)], [KX0 + CW, L * Math.sin(AL), KZ]],
      schildchen: [[Math.min(...KPOS.map(p => p[0])), 0, zHinten], [Math.max(...KPOS.map(p => p[0])) + CWK, CLK2 * Math.sin(CAK), Math.max(...KPOS.map(p => p[1]))]]
    } };
}

// ---------- Kamera und Tafel (shops-raum-masse.js) ----------
function kamera(f, k) {
  const e = k.el * RAD, Fe = FENSTER[f];
  return { ziel: k.ziel.slice(), L: k.L, el: k.el, pos: [k.ziel[0], k.ziel[1] + k.L * Math.sin(e), k.ziel[2] + k.L * Math.cos(e)], hx: k.L * Math.tan(FOV[f] / 2 * RAD) * Fe.w / Fe.h };
}
// Gedachte Tafel senkrecht zur Blickachse durch anker: punkt(px, py) = Raumpunkt des Bildpunkts auf der Tafel, bild(P) = Bildpunkt eines Raumpunkts, ppu = Bildpunkte je Einheit auf der Tafel
function tafel(f, kam, anker) {
  const e = kam.el * RAD, se = Math.sin(e), ce = Math.cos(e), Fe = FENSTER[f], tv = Math.tan(FOV[f] / 2 * RAD), th = tv * Fe.w / Fe.h, c = kam.pos;
  const tiefeVon = Pt => -(Pt[1] - c[1]) * se - (Pt[2] - c[2]) * ce;
  const bild = Pt => { const d = tiefeVon(Pt), u = (Pt[1] - c[1]) * ce - (Pt[2] - c[2]) * se; return [Fe.w / 2 * (1 + (Pt[0] - c[0]) / (d * th)), Fe.h / 2 * (1 - u / (d * tv)), d]; };
  const tiefe = tiefeVon(anker);
  const punkt = (px, py) => { const a = (px / Fe.w * 2 - 1) * th * tiefe, b = (1 - py / Fe.h * 2) * tv * tiefe; return [c[0] + a, c[1] - tiefe * se + b * ce, c[2] - tiefe * ce - b * se]; };
  // Bodenpunkt (y = 0) des Sehstrahls durch den Bildpunkt
  const boden = (px, py) => { const a = (px / Fe.w * 2 - 1) * th, b = (1 - py / Fe.h * 2) * tv, d = [a, -se + b * ce, -ce - b * se], s = -c[1] / d[1]; return [c[0] + a * s, 0, c[2] + d[2] * s]; };
  return { tiefe, ppu: Fe.h / (2 * tiefe * tv), punkt, bild, boden, el: kam.el, se, ce };
}
// Bildkasten eines Modellkastens
const bildKasten = (T, k) => { const r = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; for (const x of [k[0][0], k[1][0]]) for (const y of [k[0][1], k[1][1]]) for (const z of [k[0][2], k[1][2]]) { const p = T.bild([x, y, z]); r.x0 = Math.min(r.x0, p[0]); r.x1 = Math.max(r.x1, p[0]); r.y0 = Math.min(r.y0, p[1]); r.y1 = Math.max(r.y1, p[1]); } return r; };

// ---------- Kamera je Halt und Format (frontal, az 0; Ausgangspunkt haltepunkte/betreuung.js, verändert, wo die freie Schrift es verlangt) ----------
// titel d: näher und nach links versetzt (alt: Ziel x −2, L 15,79): links die Spalte aus Kopf und Sätzen, rechts der Bildschirm. uhr/kalender d: näher, Blickpunkt leicht rechts der Mitte,
// damit Bildschirm bzw. Uhr aus dem Bild fallen. beleg d: näher (alt L 8,33), Blickpunkt die Mitte der vier Plätze. Hochkant: die Stellungen der alten Szene.
// Korrekturrunde 12.11.2026: uhr und kalender d weiter weg (L 6,6 und 6,4 statt 5,5 und 5,6) und tiefer gezielt, damit Stapel und Modell ganz über dem ruhigen Rand (Bildzeile 700) stehen, Unterkante rund 690 statt 800 bzw. 770, Oberkante des Stapels rund 107 unter der Kopfleiste;
// kalender el 12 statt 18 (die ferne Haarlinie bei z −10,2 lief durch die fette Zeile, jetzt hinter dem Kalender), Blickpunkt x 8,5 (die Ecke der Linie am Uhrausgang liegt links außerhalb), uhr x 3,8 (Bildschirm links und Kalenderzelt rechts nur als Rand).
export const KAM = {
  d: { titel: { ziel: [-4.45, 1.55, -1.3], L: 12.4, el: 30 }, uhr: { ziel: [3.8, .92, -.05], L: 6.6, el: 12 }, kalender: { ziel: [8.5, .742, 1.0], L: 6.4, el: 12 }, beleg: { ziel: [9.405, .3, 5.7], L: 6.4, el: 55 } },
  n: { titel: { ziel: [-1.9, .112, 5.62], L: 13.73, el: 60 }, update: { ziel: [-1.8, 2.328, -1.595], L: 11.34, el: 10 }, uhr: { ziel: [3.65, 1.007, .018], L: 7.3, el: 12 }, kalender: { ziel: [7.5, .696, .956], L: 8.38, el: 18 }, beleg: { ziel: [8.6, .351, 4.9], L: 11.75, el: 58 } }
};

// ---------- em-Breiten (Inter opsz 32, ohne Kerning; die Szene misst die geladene Schrift und meldet Abweichungen) ----------
const EM = {
  "Betreuung": 5.175, "und Absicherung": 7.241, "und": 1.83, "Absicherung": 5.33,
  "Vor jedem Update sichere ich Ihre Seite,": 16.704, "danach sehe ich nach, ob alles noch läuft.": 19.757, "Hakt etwas, bringe ich es in Ordnung.": 17.989,
  "Vor jedem Update": 7.1, "sichere ich Ihre Seite,": 8.949, "danach sehe ich nach,": 9.5, "ob alles noch läuft.": 10.574, "Hakt etwas, bringe": 8.977, "ich es in Ordnung.": 8.1,
  "Wird in einem WordPress-Plugin eine Lücke bekannt,": 22.073, "Wird in einem WordPress-Plugin": 13.3, "eine Lücke bekannt,": 8.85,
  "beginnen die ersten Angriffe oft": 13.229, "beginnen die ersten": 8.0, "Angriffe oft": 5.3, "noch am selben Tag.": 10.413, "noch am": 3.95, "selben Tag.": 6.5,
  "Warten ist riskant, blindes Aktualisieren auch.": 21.303, "Warten ist riskant,": 8.6, "blindes Aktualisieren auch.": 12.8,
  "Deshalb steht Ihre Seite": 10.543, "Deshalb steht": 5.9, "Ihre Seite": 4.7, "bei mir im Kalender.": 9.909, "bei mir im": 4.9, "Kalender.": 5.1, "Sie müssen nicht daran denken.": 13.247, "Sie müssen nicht": 7.1, "daran denken.": 6.2,
  "laufend betreut": 7.622, "laufend": 3.9, "betreut": 3.8, "Gerwing,": 4.135, "seit 2023": 4.11, "Woodshed Studio,": 8.442, "Dark Fortress,": 6.492, "seit 2018": 3.82, "und viele mehr": 6.133,
  "Bei diesen Seiten fällt niemandem auf,": 16.949, "dass jemand nachsieht. Genau so soll es sein.": 20.355, "Bei diesen Seiten fällt": 10.2, "niemandem auf, dass jemand": 12.2, "nachsieht. Genau so soll es sein.": 14.5
};
export const emVon = z => EM[z] !== undefined ? EM[z] : z.length * .55;
// Höhe eines Drucks mit z Zeilen in em (kern.js printTex: Rand .1 em oben und unten, letzte Zeile 1,18 em)
export const druckH = (e, z, lh) => e * (.2 + lh * (z - 1) + 1.18);
// Beschriftung der Schildchen: Name bis zum Komma fett, „seit …“ dünn; ohne Komma eine dünne Zeile
export const labelZeilen = s => { const i = s.indexOf(","); return i < 0 ? [{ z: s, wt: 200 }] : [{ z: s.slice(0, i + 1), wt: 700 }, { z: s.slice(i + 1).trim(), wt: 400 }]; };

// ---------- Zeilen je Halt (Lesefolge; zusammengesetzt wörtlich der Text aus inhalt/betreuung.js, Prüfung in der Szene) ----------
// Felder: id, zeilen, wt, hi, lh; Lage in Bildpunkten des Bezugsfensters: x linke Kante der Grundlinie, y Grundlinie (letzte Zeile), s Schriftgröße (px). stehend: Lettern aus dem Bogen (K.word)
const T = TEXTE;
const LEIST = [["Vor jedem Update sichere ich Ihre Seite,", 200], ["danach sehe ich nach, ob alles noch läuft.", 450], ["Hakt etwas, bringe ich es in Ordnung.", 800]];
export const SATZ_TEILE = LEIST.map(q => q[0]);
const ZEILEN = {
  titel: {
    d: [
      { id: "kopf", tafel: "kopf", zeilen: ["Betreuung"], wt: 900, hi: 5, x: 96, y: 300, s: 112, stehend: true, stufe: 0 },
      { id: "und", tafel: "kopf", zeilen: ["und Absicherung"], wt: 100, hi: 2, x: 100, y: 364, s: 42, stehend: true, stufe: 1 },
      { id: "c1", tafel: "satz", zeilen: [LEIST[0][0]], wt: 200, hi: 2, x: 100, y: 488, s: 18, stehend: true, satz: 0 },
      { id: "c2", tafel: "satz", zeilen: [LEIST[1][0]], wt: 450, hi: 2, x: 154, y: 524, s: 18, stehend: true, satz: 1 },
      { id: "c3", tafel: "satz", zeilen: [LEIST[2][0]], wt: 800, hi: 2, x: 208, y: 560, s: 18, stehend: true, satz: 2 }
    ],
    n: [
      { id: "kopf", tafel: "kopf", zeilen: ["Betreuung"], wt: 900, hi: 5, x: 24, y: 250, s: 66, stehend: true, stufe: 0 },
      { id: "und", tafel: "kopf", zeilen: ["und Absicherung"], wt: 100, hi: 2, x: 26, y: 300, s: 38, stehend: true, stufe: 1 },
      { id: "c1", tafel: "satz", zeilen: ["Vor jedem Update", "sichere ich Ihre Seite,"], wt: 200, hi: 2, lh: 1.3, x: 26, y: 420, s: 17, stehend: true, satz: 0 },
      { id: "c2", tafel: "satz", zeilen: ["danach sehe ich nach,", "ob alles noch läuft."], wt: 450, hi: 2, lh: 1.3, x: 50, y: 476, s: 17, stehend: true, satz: 1 },
      { id: "c3", tafel: "satz", zeilen: ["Hakt etwas, bringe", "ich es in Ordnung."], wt: 800, hi: 2, lh: 1.3, x: 74, y: 532, s: 17, stehend: true, satz: 2 }
    ]
  },
  uhr: {
    // Stapel über der Uhr, linksbündig mit der Uhr: zwei dünne Zeilen, die fette Zeile in Uhrbreite, der Schlusssatz halbfett; y relativ zur Oberkante der Uhr (negativ = darüber)
    d: [
      { id: "u1", zeilen: ["Wird in einem WordPress-Plugin eine Lücke bekannt,"], wt: 200, hi: 2, s: 19, dy: -173 },
      { id: "u2", zeilen: ["beginnen die ersten Angriffe oft"], wt: 200, hi: 2, s: 19, dy: -145 },
      { id: "u3", zeilen: ["noch am selben Tag."], wt: 900, hi: 2, s: 62, fett: true, dy: -78 },
      { id: "u4", zeilen: ["Warten ist riskant, blindes Aktualisieren auch."], wt: 500, hi: 2, s: 19, dy: -34 }
    ],
    n: [
      { id: "u1", zeilen: ["Wird in einem WordPress-Plugin", "eine Lücke bekannt,"], wt: 200, hi: 2, lh: 1.3, s: 16, dy: -190 },
      { id: "u2", zeilen: ["beginnen die ersten", "Angriffe oft"], wt: 200, hi: 2, lh: 1.3, s: 16, dy: -140 },
      { id: "u3", zeilen: ["noch am", "selben Tag."], wt: 900, hi: 2, lh: 1.08, s: 34, fett: true, dy: -66 },
      { id: "u4", zeilen: ["Warten ist riskant,", "blindes Aktualisieren auch."], wt: 500, hi: 2, lh: 1.3, s: 16, dy: -18 }
    ],
    soll: T.uhr
  },
  kalender: {
    d: [
      { id: "k1", zeilen: ["Deshalb steht Ihre Seite"], wt: 300, hi: 2, s: 20, dy: -132 },
      { id: "k2", zeilen: ["bei mir im Kalender."], wt: 900, hi: 2, s: 72, fett: true, dy: -56 },
      { id: "k3", zeilen: ["Sie müssen nicht daran denken."], wt: 200, hi: 2, s: 20, dy: -20 }
    ],
    n: [
      { id: "k1", zeilen: ["Deshalb steht", "Ihre Seite"], wt: 300, hi: 2, lh: 1.3, s: 16, dy: -150 },
      { id: "k2", zeilen: ["bei mir im", "Kalender."], wt: 900, hi: 2, lh: 1.08, s: 34, fett: true, dy: -60 },
      { id: "k3", zeilen: ["Sie müssen nicht", "daran denken."], wt: 200, hi: 2, lh: 1.3, s: 16, dy: -14 }
    ],
    soll: T.kalender
  },
  belegKopf: { d: [{ id: "bk", zeilen: ["laufend betreut"], wt: 900, hi: 2, s: 74 }], n: [{ id: "bk", zeilen: ["laufend betreut"], wt: 900, hi: 2, s: 30 }], soll: T.beleg.ueberschrift },
  belegSatz: {
    d: [{ id: "bs", zeilen: ["Bei diesen Seiten fällt niemandem auf,", "dass jemand nachsieht. Genau so soll es sein."], wt: 300, hi: 2, lh: TITEL.satzLh, s: 18 }],
    n: [{ id: "bs", zeilen: ["Bei diesen Seiten fällt", "niemandem auf, dass jemand", "nachsieht. Genau so soll es sein."], wt: 300, hi: 2, lh: TITEL.satzLh, s: 16 }],
    soll: T.beleg.satz
  }
};
export const WORTLAUT = {
  titelKopf: { soll: T.titel.d.join(" "), d: ZEILEN.titel.d.filter(t => t.tafel === "kopf").flatMap(t => t.zeilen), n: ZEILEN.titel.n.filter(t => t.tafel === "kopf").flatMap(t => t.zeilen) },
  leistung: { soll: T.leistung, d: ZEILEN.titel.d.filter(t => t.tafel === "satz").flatMap(t => t.zeilen), n: ZEILEN.titel.n.filter(t => t.tafel === "satz").flatMap(t => t.zeilen) },
  ...Object.fromEntries(["uhr", "kalender", "belegKopf", "belegSatz"].map(k => [k, { soll: ZEILEN[k].soll, d: ZEILEN[k].d.flatMap(t => t.zeilen), n: ZEILEN[k].n.flatMap(t => t.zeilen) }]))
};

// Zeile auf der Tafel T setzen: B = Raumpunkt der linken Kante der (letzten) Grundlinie, e = Schrifthöhe in Einheiten, Bildkasten des Drucks
function setzen(T, t, px, py) {
  const e = t.s / T.ppu, lh = t.lh || (t.fett ? TITEL.lh : 1.2), n = t.zeilen.length;
  const W = Math.max(...t.zeilen.map(emVon)) * e, h = druckH(e, n, lh);
  const B = T.punkt(px, py), oben = py - (n - 1) * lh * t.s - .94 * t.s;
  return { ...t, e, lh, W, h, B, bild: [px, oben, px + W * T.ppu, py + .3 * t.s] };
}
// stehende Zeile: Bodenlinie der Tafel und Höhe der Grundlinie darüber (K.word: ang = 90° − el, base)
const stehend = (T, t) => ({ ...t, zb: T.anker[2], base: T.anker[1] / T.ce + (t.B[1] - T.anker[1]) / T.ce, ang: Math.PI / 2 - T.el * RAD });

// ---------- Halt titel: zwei Tafeln (Kopf, Sätze), beide als Lettern aus dem Bogen; die Linie des Punktes an der Bodenlinie der Kopftafel ----------
function halteTitel(f, G) {
  const kam = kamera(f, KAM[f].titel), Fe = FENSTER[f], T0 = tafel(f, kam, kam.ziel), teile = [];
  const Z = ZEILEN.titel[f], unten = tf => Z.filter(t => t.tafel === tf).reduce((m, t) => Math.max(m, t.y), -1e9);
  const tafeln = {};
  for (const tf of ["kopf", "satz"]) {
    // Bodenlinie: der Sehstrahl durch den tiefsten Grundlinienpunkt der Tafel plus .2 s (Unterlängen bleiben über dem Papier) trifft den Boden
    const sU = Math.max(...Z.filter(t => t.tafel === tf).map(t => t.s));
    const anker = T0.boden(Fe.w / 2, unten(tf) + .2 * sU);
    const T = tafel(f, kam, anker); T.anker = anker; tafeln[tf] = T;
  }
  for (const t of Z) {
    const T = tafeln[t.tafel], q = stehend(T, setzen(T, t, t.x, t.y));
    teile.push(q);
  }
  // Linie: an der Bodenlinie der Kopftafel (zb), vom Eingang kommend bis unter das Ende der Kopfzeile (Marke vortitel)
  const kopf = teile.find(t => t.id === "kopf"), zLinie = tafeln.kopf.anker[2], xV = kopf.B[0] + kopf.W + (f === "d" ? .25 : .1);
  const ext = { x0: Math.min(...teile.map(t => t.B[0])), x1: Math.max(...teile.map(t => t.B[0] + t.W)), z0: Math.min(tafeln.kopf.anker[2], ...teile.map(t => t.B[2])), z1: tafeln.satz.anker[2], top: Math.max(...teile.map(t => t.B[1] + t.h)) };
  return { kam, el: KAM[f].titel.el, teile, zLinie, xV, zSatz: tafeln.satz.anker[2], ext, bilder: { monitor: bildKasten(T0, G.kasten.monitor), uhr: bildKasten(T0, G.kasten.uhr) } };
}

// ---------- Halte uhr, kalender: Stapel freier Flächen über dem Modell (Tafel durch die Oberkante der Front), linksbündig mit der linken Kante des Modells ----------
function halteStapel(f, nm, G) {
  const kam = kamera(f, KAM[f][nm]), K = G.kasten[nm];
  const anker = nm === "uhr" ? [G.CX0, G.CLK.H, G.CZ0] : [G.KX0, K[1][1], K[0][2] + (K[1][2] - K[0][2]) / 2];   // Oberkante der Uhrfront; First des Kalenders
  const T = tafel(f, kam, anker), pA = T.bild(anker), yK = nm === "uhr" ? K[1][1] : 0, xL = T.bild([K[0][0], yK, K[1][2]])[0], xR = T.bild([K[1][0], yK, K[1][2]])[0];   // Uhr: obere Vorderkante, Kalender: vordere Unterkante
  // die fette Zeile füllt die Breite der Vorderkante des Modells (höchstens ihre Vorgabe s)
  const teile = ZEILEN[nm][f].map(t => setzen(T, t.fett ? { ...t, s: Math.min(t.s, (xR - xL) * .98 / emVon(t.zeilen[0])) } : t, xL, pA[1] + t.dy));
  const ext = { x0: Math.min(...teile.map(t => t.B[0])), x1: Math.max(...teile.map(t => t.B[0] + t.W)), z0: Math.min(...teile.map(t => t.B[2] - t.h * T.se)), z1: anker[2], top: Math.max(...teile.map(t => t.B[1] + t.h * T.ce)) };
  const bilder = {}; for (const k of Object.keys(G.kasten)) bilder[k] = bildKasten(T, G.kasten[k]);
  return { kam, el: KAM[f][nm].el, anker, teile, ext, bilder, modell: bildKasten(T, K) };
}

// ---------- Halt beleg: Kopf über der Reihe der Schildchen, der Satz rechts daneben, unter jedem Foto seine Beschriftung, „und viele mehr“ am vierten Platz, davor die Laufbahn des Punktes ----------
// Zwei Tafeln: oben (durch die vordere Bodenlinie der Reihe; alles, was im Bild über ihr steht) und unten (Bodenlinie unter der tiefsten Zeile: was im Bild unter der Reihe steht, läge auf der
// oberen Tafel unter dem Bogen). Hochkant steht alles auf der unteren Tafel.
function halteBeleg(f, G) {
  const kam = kamera(f, KAM[f].beleg), N = G.N, Fe = FENSTER[f];
  const anker = [G.KXM, 0, G.KPOS[0][1]], T = tafel(f, kam, anker);
  const reihe = bildKasten(T, G.kasten.schildchen), xL = T.bild([G.KPOS[0][0], 0, G.KPOS[0][1]])[0], linie = T.bild([G.KXM, 0, G.ZL]);
  const kopfZ = ZEILEN.belegKopf[f][0], satzZ = ZEILEN.belegSatz[f][0], mz = TEXTE.beleg.schildchen.find(s => !s.bild), fotos = TEXTE.beleg.schildchen.filter(s => s.bild);
  const unten = (py, sz) => { const a = T.boden(Fe.w / 2, py + .3 * sz), U = tafel(f, kam, a); U.anker = a; return U; };
  const p4 = T.bild([G.PLATZ4[0], 0, G.PLATZ4[1]]);
  let kopf, satz, labels, mehr;
  if (!N) {
    const eL = 21, lhL = 1.25, yL = reihe.y1 + 30, U = unten(yL + eL * lhL, eL);
    const bK = G.CWK * 2 + G.GAP, kopfS = Math.min(kopfZ.s, bK * T.ppu / emVon(kopfZ.zeilen[0]));
    // Kopf über dem zweiten und dritten Schildchen, linksbündig mit dem zweiten: links neben dem ersten läuft die Linie des Punktes vom Kalender nach vorn, im Bild schräg; über dem ersten
    // Schildchen läge der Kopf auf ihr (einmal angesehen, 12.11.2026)
    kopf = setzen(T, { ...kopfZ, s: kopfS }, T.bild([G.KPOS[1][0], 0, G.KPOS[1][1]])[0], reihe.y0 - 46);
    // Satz: linksbündig mit dem vierten Platz (über „und viele mehr“), letzte Grundlinie auf der Grundlinie des Kopfs
    satz = setzen(T, satzZ, p4[0], kopf.bild[3] - .3 * kopf.s);
    // Beschriftung unter jedem Foto: Name fett, „seit …“ dünn, linksbündig mit dem Schildchen
    labels = fotos.map((q, k) => labelZeilen(q.text).map((z, i) => setzen(U, { id: "l" + k + i, zeilen: [z.z], wt: z.wt, s: eL }, T.bild([G.KPOS[k][0], 0, G.KPOS[k][1]])[0], yL + i * eL * lhL)));
    mehr = setzen(U, { id: "mehr", zeilen: [mz.text], wt: 100, hi: 2, s: 34 }, p4[0], reihe.y1 - 8);
  } else {
    // hochkant (nicht gestaltet): Beschriftung rechts neben jedem Schildchen, „und viele mehr“ am vierten Platz, Kopf über der Laufbahn, Satz darunter
    const eL = 15, lhL = 1.25, sS = satzZ.s, yS = linie[1] + 34 + (satzZ.zeilen.length - 1) * sS * TITEL.satzLh, U = unten(yS, sS);
    kopf = setzen(U, kopfZ, 24, linie[1] - 14);
    satz = setzen(U, satzZ, 24, yS);
    labels = fotos.map((q, k) => { const p = T.bild([G.KPOS[k][0] + G.CWK + .1, 0, G.KPOS[k][1]]); return labelZeilen(q.text).map((z, i) => setzen(U, { id: "l" + k + i, zeilen: [z.z], wt: z.wt, s: eL }, p[0], p[1] - 10 + i * eL * lhL)); });
    mehr = setzen(U, { id: "mehr", zeilen: [mz.text], wt: 100, s: 22 }, T.bild([G.KX, 0, G.PLATZ4[1]])[0], p4[1] - 10);
  }
  const alle = [kopf, satz, mehr, ...labels.flat()];
  const ext = { x0: Math.min(...alle.map(t => t.B[0])), x1: Math.max(...alle.map(t => t.B[0] + t.W)), z0: Math.min(...alle.map(t => t.B[2] - t.h * T.se)), z1: Math.max(...alle.map(t => t.B[2])), top: Math.max(...alle.map(t => t.B[1] + t.h * T.ce)) };
  const bilder = {}; for (const k of Object.keys(G.kasten)) bilder[k] = bildKasten(T, G.kasten[k]);
  return { kam, el: KAM[f].beleg.el, anker, kopf, satz, labels, mehr, ext, bilder, reihe, linie };
}

// ---------- Alles je Format ----------
export function masse(f) {
  const G = lage(f), N = G.N;
  const halte = { titel: halteTitel(f, G), uhr: halteStapel(f, "uhr", G), kalender: halteStapel(f, "kalender", G), beleg: halteBeleg(f, G) };
  const K = G.kasten;
  const boxen = {
    titel: [[Math.min(halte.titel.ext.x0, K.monitor[0][0]), 0, Math.min(halte.titel.ext.z0, K.monitor[0][2])], [K.monitor[1][0], K.monitor[1][1], Math.max(halte.titel.ext.z1, K.monitor[1][2])]],
    update: K.monitor,
    uhr: [[K.uhr[0][0], 0, Math.min(K.uhr[0][2], halte.uhr.ext.z0)], [Math.max(K.uhr[1][0], halte.uhr.ext.x1), halte.uhr.ext.top, K.uhr[1][2]]],
    kalender: [[K.kalender[0][0], 0, Math.min(K.kalender[0][2], halte.kalender.ext.z0)], [Math.max(K.kalender[1][0], halte.kalender.ext.x1), halte.kalender.ext.top, K.kalender[1][2]]],
    beleg: [[Math.min(K.schildchen[0][0], halte.beleg.ext.x0), 0, Math.min(K.schildchen[0][2], halte.beleg.ext.z0)], [Math.max(K.schildchen[1][0], halte.beleg.ext.x1), Math.max(K.schildchen[1][1], halte.beleg.ext.top), Math.max(G.ZL, halte.beleg.ext.z1)]]
  };
  const alleX = Object.values(boxen).flat(), inhalt = { x0: Math.min(...alleX.map(p => p[0])), x1: Math.max(...alleX.map(p => p[0])), z0: Math.min(...alleX.map(p => p[2])), z1: Math.max(...alleX.map(p => p[2])) };
  // Bogen: Inhalt plus Rand, hinten bis unter die Kopfzeilen (die stehen weit hinten), vorn bis unter den Weg vor den Schildchen
  const sheet = { x0: Math.floor((inhalt.x0 - .6) * 10) / 10, x1: Math.ceil((inhalt.x1 + .6) * 10) / 10, z0: Math.floor((inhalt.z0 - .6) * 10) / 10, z1: Math.ceil((inhalt.z1 + .6) * 10) / 10 };
  return { f, N, G, halte, boxen, sheet, inhalt, top: Math.max(K.monitor[1][1], ...Object.values(boxen).map(b => b[1][1])) };
}
export function inselLage(f, M = masse(f)) {
  const c = M.inhalt, I = INSEL[f], R = INSEL.R, cx = (c.x0 + c.x1) / 2 + I.ctr[0], cz = (c.z0 + c.z1) / 2 + I.ctr[1];
  const far = Math.max(...[[c.x0 - PAD, c.z0 - PAD], [c.x0 - PAD, c.z1 + PAD], [c.x1 + PAD, c.z0 - PAD], [c.x1 + PAD, c.z1 + PAD]].map(([x, z]) => Math.hypot(x - cx, z - cz)));
  return { cx, cz, far, R, inn: [cx + I.door[0], cz + Math.sqrt(R * R - I.door[0] ** 2)], out: [cx + I.door[1], cz - Math.sqrt(R * R - I.door[1] ** 2)] };
}

// ---------- Tron-Weg (betreuung.js WEG; neu nur der Anfang: vom Eingang der Insel auf die Linie der Kopftafel, auf ihr nach rechts bis vortitel, dann vor zur Treppe) ----------
export function weg(f, out, inn, M = masse(f)) {
  const G = M.G, N = M.N, Ti = M.halte.titel, c0 = .035;
  const w = (x, z, o = {}) => ({ p: [x, c0, z], ...o });
  const { MX, FW, ZFB, NH, CX0, CZ0, CLK, KX0, KZ, KXM, ZL } = G, TW = CLK.W;
  const ZFN = ZFB + NH, zE = ZFB + NH / 2, xA = MX + FW / 2 + .03;
  const xi = inn[0], zL = Ti.zLinie, xV = Ti.xV;
  // Vom Eingang (weit links) zur Linie: erst in z auf die Linie, dann auf ihr nach rechts; liegt der Eingang vorn, führt ein Bogen am linken Rand nach hinten
  const A = [w(xi, inn[1], { name: "eingang" }), w(xi, zL, { r: 1.5 }), w(xV, zL, { name: "vortitel" })];
  // Treppe (Zierfigur) von der Linie nach vorn und rechts vor den Bildschirm, Stecker in den Fuß
  const st = (MX - xV - .7) / 2, rs = Math.min(.4, Math.max(.12, st / 2));
  const Tr = [w(xV, 1.9, { r: rs }), w(xV + st, 1.9, { r: rs }), w(xV + st, 1.1, { r: rs }), w(xV + 2 * st, 1.1, { r: rs }), w(xV + 2 * st, .3, { r: rs }), w(MX, .3, { r: .25 }),
    w(MX, ZFN, { name: "monitor_in", aus: true }), w(MX, zE, { r: .2 }), w(xA, zE, { name: "monitor_aus", an: true })];
  const xU = CX0 + TW / 2, zU = CZ0 - .35;
  const Bw = [w(-.2, zE, { r: .4 }), w(-.2, 1.0, { r: .4 }), w(xU, 1.0, { r: .4 }), w(xU, CZ0, { name: "uhr_in", aus: true }), w(xU, zU, { r: .15 }), w(CX0 + TW + .03, zU, { name: "uhr_aus", an: true })];
  const xK0 = KX0 + .15, xK1 = KX0 + .45;
  // Breitbild (Korrekturrunde, 12.11.2026): die Linie vom Uhrausgang zum Kalender liegt am Halt kalender links außerhalb des Bildes (Ecke bei x 5,0 statt 5,3: der kleine Bogen ragte ins Bild),
  // und vom Kalender zu den Schildchen läuft sie nicht mehr im Bild schräg nach vorn, sondern erst hinter dem Kalender nach links aus dem Bild und dort nach vorn (x 5,3 liegt am Halt beleg
  // links neben dem Bild); sie kommt von links in die Laufbahn vor den Schildchen (die Schräge lief oben links durch die Kopfleiste und über die Marke). Hochkant wie bisher.
  const C = N ? [w(5.3, zU, { r: .3 }), w(5.3, 3.0, { r: .3 }), w(5.95, 3.0, { r: .3 }), w(5.95, 2.3, { r: .25 }), w(xK0, 2.3, { r: .25 })]
    : [w(5.0, zU, { r: .25 }), w(5.0, 2.05, { r: .25 }), w(xK0, 2.05, { r: .25 })];
  C.push(w(xK0, KZ, { name: "kalender_in", aus: true }), w(xK0, KZ - .32, { r: .15 }), w(xK1, KZ - .32, { r: .15 }), w(xK1, KZ, { name: "kalender_aus", an: true }));
  const D = [...(N ? [] : [w(xK1, 2.35, { r: .3 }), w(5.3, 2.35, { r: .3 })]), w(N ? xK1 : 5.3, ZL, { r: .3 }), w(KXM, ZL, { name: "beleg" }), w(out[0], ZL, { r: .5 }), w(out[0], out[1], { name: "ende" })];
  return [...A, ...Tr, ...Bw, ...C, ...D];
}
