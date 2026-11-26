// Kopie aus entwurf-2026-11/seite/ (über entwurf-2026-11-traeger/migration-modelle, 19.11.2026), unverändert, damit die Gesamtfassung eigenständig läuft.
// Der Monitor der Seite: ein gemeinsames Teil für alle Szenen (Erik, 13.11.2026: „Ja, ein Monitor für alle“). Vorbild und Maßstab ist der Monitor der Eröffnung:
// ein Skizzenblatt faltet sich zu Fuß (flache Platte), Hals (steht an der Hinterkante des Fußes auf) und Bildschirm (Blatt am Hals, zurückgeneigt); auf der Vorderseite des Blatts
// liegt als ein Druck der Rahmen (schmaler dunkler Rand um die helle Anzeige, darunter das Kinn). Die Anzeige selbst tragen die Bildschirme von bildschirm.js (Textur und scharfes HTML,
// o.aufsetzen / m.aufsetzen) oder, ohne eigenen Bildschirm, die Zeichenfunktion o.inhalt (wird in denselben Druck gemalt: kein zusätzlicher Zeichenaufruf).
//
// Schnittstelle
//   monitorMass(o)  rein rechnend (ohne three.js und DOM; auch für Maß-Dateien und Rezepte): liefert die Maße des Monitors.
//   monitor(K, o)   baut den Monitor in die Szene und liefert { foot, neck, scr, rahmen, M, anzeige, aufsetzen, uv, U }.
//
//   o.par        Elternknoten, auf dem der Monitor steht (Bogen R, Tischplatte, Brett)
//   o.x, o.z     Mitte des Fußes in x; z der Hinterkante des Fußes (dort steht der Hals; der Fuß reicht von o.z bis o.z + Fußtiefe nach vorn, +z)
//   o.breite     Breite der Anzeige (Bildfläche) in Welteinheiten (Vorgabe 3,2 wie die Eröffnung)
//   o.verhaeltnis  Breite : Höhe der Anzeige (Vorgabe 1,6 = 16:10); o.hoehe setzt die Höhe der Anzeige unmittelbar (z. B. hochkant)
//   o.neigung    Neigung des Bildschirms nach hinten in rad (Vorgabe 0,1; Eröffnung 0,1)
//   o.zeit       Aufbau in b: { fuss: [t0, d], hals: [t0, d], schirm: [t0, d], rahmen: [t0, d] } (Anfang und Dauer; rahmen = Einblenden des Druckes)
//   o.inhalt     (optional) (x, W, H) => Zeichnung der Anzeige in W × H Bildpunkten, geklippt auf die Anzeige (Seitenverhältnis wie die Anzeige)
//   Maße (Vorgaben aus der Eröffnung, mit dem Faktor s = breite / 3,2 skaliert; jede Zahl einzeln überschreibbar):
//   o.kinn (0,58 s)  Kinn unter der Anzeige    o.hals (0,8 s)  Höhe des Halses    o.halsBreite (0,34 s)    o.fuss (1,5 s)  Breite des Fußes    o.fussTiefe (= hals)  Tiefe des Fußes
//   o.rand ({ x: 0,15 s, y: 0,1 s } oder eine Zahl für alle drei Seiten)  Abstand der Anzeige zum Blattrand links/rechts und oben    o.rahmen (0,04 s)  Breite des dunklen Rands
//   o.px (500)   Bildpunkte je Welteinheit des Rahmendrucks (höchstens 2048 Punkte je Seite)    o.ruhig  Bildschirmfläche ohne Schnittlinien (nocut), für Szenen ohne Bleistiftspur am Monitor
//   o.own        Besitzer der Schnittkante des Bildschirmblatts (Vorgabe o.par)    o.rahmenFarbe (ink 0,84)    o.name  nur für Meldungen
//
// Lage der Anzeige auf dem Bildschirmblatt: Mitte bei (u, v) = (NW / 2, CH + DY / 2) im Koordinatensystem des Blatts (u vom linken Ende der Hals-Oberkante, v vom Scharnier weg);
// m.aufsetzen(pr, hub) hängt einen Druck (Bildschirm von bildschirm.js) dorthin, m.anzeige = { nd, u, v, w, h } ist dasselbe als Beschreibung für schirme.js.
// Die Maße (Szenen rechnen damit ihre Wege, Stecker und Motive): M.DX, DY, SW, SL, CH, NH, NW, FW, tiefe, rand, rahmen, neigung, hoeheOben (Höhe der Oberkante über dem Stand),
// zurueck (wie weit die Oberkante hinter dem Scharnier des Halses liegt).

const ink = a => `rgba(48,48,51,${a})`;
function rr(x, X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }

export function monitorMass(o = {}) {
  const DX = o.breite !== undefined ? o.breite : 3.2, s = DX / 3.2;
  const DY = o.hoehe !== undefined ? o.hoehe : DX / (o.verhaeltnis !== undefined ? o.verhaeltnis : 1.6);
  const NH = o.hals !== undefined ? o.hals : .8 * s, NW = o.halsBreite !== undefined ? o.halsBreite : .34 * s, FW = o.fuss !== undefined ? o.fuss : 1.5 * s;
  const CH = o.kinn !== undefined ? o.kinn : .58 * s, tiefe = o.fussTiefe !== undefined ? o.fussTiefe : NH;
  const rand = typeof o.rand === "number" ? { x: o.rand, y: o.rand } : (o.rand || { x: .15 * s, y: .1 * s });
  const rahmen = o.rahmen !== undefined ? o.rahmen : .04 * s, neigung = o.neigung !== undefined ? o.neigung : .1;
  const SW = DX + 2 * rand.x, SL = CH + DY + rand.y;
  const U = x => x + NW / 2, uL = U(-SW / 2), uR = U(SW / 2);
  return { DX, DY, s, NH, NW, FW, CH, tiefe, rand, rahmen, neigung, SW, SL, U, uL, uR, u: NW / 2, v: CH + DY / 2,
    hoeheOben: NH + SL * Math.cos(neigung), zurueck: SL * Math.sin(neigung) };
}

export function monitor(K, o) {
  const { F, Q, THREE, COL } = K, M = monitorMass(o), par = o.par, Z = o.zeit;
  const c3 = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
  const METAL = c3("#d4d7dc"), FACE = c3(o.blatt || "#f3f6fb");                  // o.blatt: Farbe des Bildschirmblatts (Polish R2, Migration: Gehäusegrau statt Papierweiß)
  const { NH, NW, FW, CH, DX, DY, SW, SL, U, uL, uR, tiefe } = M;
  // Fuß: flache Platte ohne Vorderwand (dort liegt in Ruhe das Bildschirmblatt an)
  const foot = K.slab(par, o.x - FW / 2, o.x + FW / 2, o.z + tiefe, o.z, .04, Z.fuss[0], Z.fuss[1], { col: METAL, top: METAL, walls: "lrb" });
  // Hals: liegt auf dem Fuß, steht an dessen Hinterkante auf; seine Oberkante geht nahtlos in den Bildschirm über
  const neck = K.panel(foot, [o.x - NW / 2, o.z], [o.x + NW / 2, o.z], [0, 1], Z.hals[0], Z.hals[1], Q, { over: .04 });
  K.P(neck, [[0, 0], [NW, 0], [NW, NH], [0, NH]], METAL, [.5, .5, 0, .5]);
  const scr = K.panel(neck, neck.uv(0, NH), neck.uv(NW, NH), [0, 1], Z.schirm[0], Z.schirm[1], M.neigung, { own: o.own || par, over: .3 });
  F.poly(scr, [[uL, 0], [0, 0], [NW, 0], [uR, 0], [uR, SL], [uL, SL]].map(q => scr.uv(q[0], q[1])), FACE, [.5, 0, .5, .5, .5, .5], 0, COL.INK, o.ruhig ? { nocut: 1 } : {});
  // Vorderseite (nach dem Aufstehen vorn): dunkler Rand um die helle Anzeige, darunter das Kinn
  const PXU = Math.min(o.px || 500, 2048 / Math.max(SW, SL)), bz = M.rahmen * PXU, dx = (SW - DX) / 2 * PXU, dy = (SL - CH - DY) * PXU, Dw = DX * PXU, Dh = DY * PXU;
  const rahmen = K.decal(SW * PXU, SL * PXU, (x, W, H) => {
    x.fillStyle = o.rahmenFarbe || ink(.84); rr(x, dx - bz, dy - bz, Dw + 2 * bz, Dh + 2 * bz, bz * .5); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(dx, dy, Dw, Dh);
    if (o.inhalt) { x.save(); x.beginPath(); x.rect(dx, dy, Dw, Dh); x.clip(); x.translate(dx, dy); o.inhalt(x, Dw, Dh); x.restore(); }
  }, SW, SL, Z.rahmen[0], Z.rahmen[1]);
  K.onPanel(scr, rahmen, U(0), SL / 2, -1);
  const anzeige = { nd: scr, u: U(0), v: CH + DY / 2, w: DX, h: DY };
  return {
    foot, neck, scr, rahmen, M, anzeige, U,
    // Druck (Bildschirm von bildschirm.js) auf die Anzeige legen; hub: Abstand über dem Rahmendruck
    aufsetzen: (pr, hub = .02) => K.onPanel(scr, pr, anzeige.u, anzeige.v, -1, null, hub),
    // Punkt der Anzeige in Anteilen (xf von links, yf von oben, 0 … 1) als (u, v) auf dem Blatt
    uv: (xf, yf) => [U(-DX / 2 + DX * xf), CH + DY * (1 - yf)]
  };
}
