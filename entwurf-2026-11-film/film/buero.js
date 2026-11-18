// buero.js — der Raum der Eröffnung: Schreibtisch, Monitor, Tablett mit dem Posteingang.
// Nachbau nach den Maßen von entwurf-2026-11/seite/eroeffnung.js (Tisch 2,4 hoch, Monitor 3,2 × 2,0) und dem Layout von posteingang.js (Entwurfsfläche 600 × 436, Breitbild).
// Wortlaut der Mails: entwurf-2026-11/seite/inhalt/eroeffnung.js (unverändert übernommen). Abweichungen: Akzentfarbe des Posteingangs ist hier Tinte statt Rot
// (Rot gehört im Film nur Punkt, Linie, Spur und Zeiger), der Senden-Knopf ist neu.
import * as THREE from "three";
import { PAL, dingMat, bildMat, kasten } from "./welt.js";

export const POSTEINGANG = {
  titel: "Posteingang", neu: "neu", von: "Von",
  nachrichten: [
    { von: "Agentur", betreff: "Shopprojekt: wir brauchen Verstärkung", text: "Unser Team ist voll ausgelastet, und der Kunde will im Frühjahr live gehen. Der Shop muss sich außerdem mit der Warenwirtschaft verstehen. Können Sie das übernehmen?", antwort: "Gern. Ich steige bei Ihnen ein." },
    { von: "Unternehmen", betreff: "Unsere Website ist in die Jahre gekommen", text: "Die Texte sollen bleiben, und bei Google darf nichts verloren gehen. Und wer kümmert sich danach?" },
    { von: "Team", betreff: "Hilfe im Webteam gesucht", text: "Wir suchen jemanden, der ein paar Tage die Woche mitzieht, remote, für die nächsten Monate." }
  ]
};
const F = { text: "#1a1a18", grau: "#66645e", grau2: "#7a7972", linie: "#e6e5de", akz: PAL.tinte, weiss: "#ffffff", papier: "#f7f6f2", kasten: "#faf9f6" };
const W = 600, H = 436, K = 3;                     // Entwurfsfläche und Dichte der Zeichenfläche
export const SENDEN = [552, 413];                  // Mitte des Senden-Knopfs (Entwurfs-px)
export const ANTWORT = [418, 363];                 // Mitte des Antwortkastens

function umbrechen(x, text, breite) {
  const z = []; let a = "";
  for (const w of text.split(" ")) { const t = a ? a + " " + w : w; if (a && x.measureText(t).width > breite) { z.push(a); a = w; } else a = t; }
  if (a) z.push(a); return z;
}
const schrift = (g, w = 400) => `${w} ${g}px Inter, sans-serif`;

// Zustand: { zeichen: Anteil der Antwort (0 … 1), zeiger: [x, y] oder null, gedrueckt, fertig }
export function posteingangZeichnen(x, z) {
  const P = POSTEINGANG, N = P.nachrichten;
  x.setTransform(K, 0, 0, K, 0, 0); x.fillStyle = F.weiss; x.fillRect(0, 0, W, H); x.textBaseline = "alphabetic"; x.textAlign = "left";
  const linie = (x0, y0, x1, y1) => { x.strokeStyle = F.linie; x.lineWidth = 1; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
  // Kopf
  x.fillStyle = F.text; x.font = schrift(18, 500); x.fillText(P.titel, 28, 31);
  x.fillStyle = F.grau; x.font = schrift(16, 500); x.textAlign = "right"; x.fillText(`${N.length - 1} ${P.neu}`, W - 28, 30); x.textAlign = "left";
  linie(0, 48.5, W, 48.5);
  // Liste
  x.fillStyle = F.papier; x.fillRect(0, 49, 236, H - 49);
  N.forEach((n, i) => {
    const y = 49 + i * 129, aktiv = i === 0;
    if (aktiv) { x.fillStyle = F.weiss; x.fillRect(0, y, 236, 129); x.fillStyle = F.akz; x.fillRect(0, y + 10, 2, 108); }
    else { x.fillStyle = F.akz; x.beginPath(); x.arc(14, y + 28, 3, 0, 7); x.fill(); }
    x.fillStyle = F.text; x.font = schrift(17, aktiv ? 500 : 600); x.fillText(n.von, 26, y + 33);
    x.font = schrift(16); x.fillStyle = aktiv ? F.grau : F.text; umbrechen(x, n.betreff, 196).slice(0, 2).forEach((t, k) => x.fillText(t, 26, y + 58 + 19 * k));
    x.fillStyle = F.grau2; let v = n.text; while (v.length > 4 && x.measureText(v + "…").width > 196) v = v.slice(0, -1); x.fillText(v.trimEnd() + "…", 26, y + 106);
    linie(0, y + 128.5, 236, y + 128.5);
  });
  linie(236.5, 49, 236.5, H);
  // Lesebereich
  const n = N[0], lx = 265, b = 307;
  x.fillStyle = F.text; x.font = schrift(20, 500); const betr = umbrechen(x, n.betreff, b); betr.forEach((t, k) => x.fillText(t, lx, 93 + 26 * k));
  const vonY = 93 + 26 * (betr.length - 1) + 30; x.fillStyle = F.grau; x.font = schrift(16); x.fillText(`${P.von}: ${n.von}`, lx, vonY);
  linie(lx, vonY + 14.5, lx + b, vonY + 14.5);
  x.fillStyle = F.text; x.font = schrift(17); const zeilen = umbrechen(x, n.text, b), ty = vonY + 48; zeilen.forEach((t, k) => x.fillText(t, lx, ty + 27 * k));
  // Antwortkasten
  const top = ty + 27 * (zeilen.length - 1) + 30, hoch = 56;
  x.fillStyle = F.kasten; x.strokeStyle = F.linie; x.lineWidth = 1; x.beginPath(); x.roundRect(lx + .5, top + .5, b, hoch, 6); x.fill(); x.stroke();
  x.fillStyle = F.akz; x.fillRect(lx, top + 9, 2, hoch - 18);
  if (!z.fertig) {
    const a = n.antwort.slice(0, Math.round(n.antwort.length * (z.zeichen || 0)));
    x.fillStyle = F.text; x.font = schrift(17); x.fillText(a, lx + 16, top + 36);
    if (z.zeichen > 0 && z.zeichen < 1) x.fillRect(lx + 17 + x.measureText(a).width, top + 21, 1.5, 19);
  }
  // Senden-Knopf: Kreis mit Papierflieger
  const sx = lx + b - 20, sy = top + hoch + 22, voll = z.gedrueckt || z.fertig, bereit = z.zeichen >= 1 || voll;
  x.beginPath(); x.arc(sx, sy, 15, 0, 7); x.fillStyle = voll ? F.akz : F.weiss; x.fill(); x.strokeStyle = bereit ? F.akz : F.linie; x.lineWidth = 1.5; x.stroke();
  x.strokeStyle = voll ? F.weiss : (bereit ? F.akz : F.grau2); x.lineWidth = 1.5; x.lineJoin = "round";
  x.beginPath(); x.moveTo(sx - 7, sy - 1); x.lineTo(sx + 7, sy - 6); x.lineTo(sx + 1, sy + 7); x.lineTo(sx - 1, sy + 1); x.closePath(); x.moveTo(sx - 1, sy + 1); x.lineTo(sx + 7, sy - 6); x.stroke();
  // roter Zeiger
  if (z.zeiger) {
    const [px, py] = z.zeiger; x.save(); x.translate(px, py); x.scale(1.25, 1.25);
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 17); x.lineTo(4.6, 13); x.lineTo(7.6, 19.6); x.lineTo(10.2, 18.4); x.lineTo(7.3, 12); x.lineTo(12.6, 12); x.closePath();
    x.fillStyle = PAL.rot; x.fill(); x.strokeStyle = "#ffffff"; x.lineWidth = 1; x.stroke(); x.restore();
  }
  return { senden: [sx, sy], antwort: [lx + b / 2, top + hoch / 2] };
}

// Baut den Raum in die Gruppe g (Maß des Raums). bilder.startseite: Textur für den Monitor.
export function bueroBauen(g, bilder) {
  const holz = dingMat("#e9edf4"), hell = dingMat(PAL.papier), geraet = dingMat("#d8dbe1"), dunkel = dingMat("#c1c4c9");
  // Tisch: Platte 2,4 hoch, vier Beine, Zarge
  kasten(g, [0, 2.25, -.1], [9, .15, 3.6], hell);
  for (const [bx, bz] of [[-4.3, 1.5], [4.3, 1.5], [-4.3, -1.7], [4.3, -1.7]]) kasten(g, [bx, 0, bz], [.2, 2.25, .2], holz);
  kasten(g, [0, 1.79, -1.7], [8.4, .46, .1], holz);
  // Monitor
  const mx = .7, mz = -1.05;
  kasten(g, [mx, 2.4, mz], [1.5, .05, .7], geraet); kasten(g, [mx, 2.45, mz - .08], [.3, .8, .1], dunkel);
  kasten(g, [mx, 3.05, mz], [3.28, 2.3, .12], geraet).rotation.x = -.06;
  const schirm = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), bildMat(bilder.startseite, { an: 1 }));
  schirm.position.set(mx, 3.05, mz); schirm.rotation.x = -.06; schirm.translateY(1.26); schirm.translateZ(.062); g.add(schirm);
  // Tastatur, Maus, Tasse, Rechner neben dem Tisch
  kasten(g, [mx, 2.4, .55], [1.9, .06, .62], hell); kasten(g, [mx + 1.5, 2.4, .6], [.28, .07, .42], hell);
  const tasse = new THREE.Mesh(new THREE.CylinderGeometry(.17, .15, .36, 28), dingMat(PAL.papier, { kante: false })); tasse.position.set(3.6, 2.58, -.5); g.add(tasse);
  kasten(g, [5.7, 0, -.9], [.9, 2.0, 2.0], geraet);
  // Tablett: liegt links vom Monitor, hinten aufgestellt
  const tab = new THREE.Group(); tab.position.set(-2.45, 2.41, 1.27); tab.rotation.x = .21; g.add(tab);
  kasten(tab, [0, 0, -.99], [2.64, .07, 1.98], geraet);
  kasten(g, [-2.45, 2.4, -.6], [1.7, .36, .1], dunkel);
  const c = document.createElement("canvas"); c.width = W * K; c.height = H * K;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const anzeige = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.744).rotateX(-Math.PI / 2), bildMat(tex, { an: 1 })); anzeige.position.set(0, .073, -.99); tab.add(anzeige);
  const x = c.getContext("2d"); let alt = "";
  return {
    // zeichnet nur, wenn sich der Zustand geändert hat
    zeige(z) { const k = JSON.stringify(z); if (k === alt) return; alt = k; posteingangZeichnen(x, z); tex.needsUpdate = true; },
    // Ort eines Punkts der Anzeige (Entwurfs-px) in der Welt
    ort(px, py, hoch = .09) { tab.updateMatrixWorld(true); return new THREE.Vector3((px - W / 2) * .004, hoch, -.99 + (py - H / 2) * .004).applyMatrix4(tab.matrixWorld); },
    neigung: .21
  };
}

// Bild auf dem Blatt: der Antworttext, wie er im Antwortkasten stand (Zeichenfläche 1620 × 1100, Zeilen laufen längs der langen Seite)
export function blattBild() {
  const c = document.createElement("canvas"); c.width = 1620; c.height = 1100; const x = c.getContext("2d");
  x.fillStyle = F.kasten; x.fillRect(0, 0, 1620, 1100); x.fillStyle = F.akz; x.fillRect(120, 440, 8, 220);
  x.fillStyle = F.text; x.font = schrift(84); x.textBaseline = "middle"; x.fillText(POSTEINGANG.nachrichten[0].antwort, 190, 556);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
