// wand.js — Haus 1 „Neue Website“: Gerätewand mit Monitor, Laptop und Handy, der Kapiteltitel auf der Rückwand, der Verlauf der roten Linie (STRICHE).
// Nachbau nach den Maßen von entwurf-2026-11/seite/neuewebsite-schirme.js (Bildflächen Monitor 3,0 × 1,875, Laptop 2,4 × 1,5, Handy 0,86 × 1,86; Ablage 2,1 hoch und 1,3 tief)
// und den Farben von neuewebsite.js. Abweichung: Die Geräte stehen 4,6 statt 7,4 auseinander, damit die ganze Wand in ein ruhiges Bild passt.
// Bildschirminhalte: die echten Bildschirmfotos der drei Projekte (bilder/).
import * as THREE from "three";
import { PAL, farbe, dingMat, bildMat, kasten } from "./welt.js";

export const TITEL = { kopf: "Neue Website", zeile: "Von der ersten Idee bis zum Livegang" };
const ZW = -7, ZF = -5.7, HF = 2.1, ZG = -6.22;       // Rückwand, Vorderkante und Höhe der Ablage, Tiefe der Geräte
const XM = -4.6, XL = 0, XH = 4.6;                    // Monitor, Laptop, Handy
const NASE = [1.067, .25, -.29];                      // Nase des gelandeten Fliegers (LANDEPLATZ in einstellungen.js)

// Die rote Linie in Haus 1, Strich für Strich (Eckpunkte im Maß des Raums, 3 cm über den Flächen; Ecken werden gerundet).
export const STRICHE = {
  // von der Nase des Fliegers auf den Boden, quer durch den Raum, die Front der Ablage hinauf, über den Fuß des Monitors in die Buchse am Rahmen
  anlauf: [NASE, [1.0, .03, -.75], [.6, .03, -2.0], [XM, .03, -3.6], [XM, .03, ZF + .03], [XM, HF + .03, ZF + .03], [XM, HF + .03, -5.9], [XM, HF + .08, -5.9], [XM, HF + .08, -6.13], [XM, 2.66, -6.13]],
  // vom Monitor über die Ablage zum Laptop
  zumLaptop: [[XM + .6, HF + .03, -6.0], [XM + .9, HF + .03, -5.9], [-1.75, HF + .03, -5.9], [-1.33, HF + .03, -6.15]],
  // vom Laptop zum Handy
  zumHandy: [[1.33, HF + .03, -6.15], [1.75, HF + .03, -5.9], [XH, HF + .03, -5.9], [XH, HF + .03, -5.99]],
  // vom Handy die Ablage hinunter und über den Boden zurück zum Flieger
  zurueck: [[XH + .3, HF + .03, -6.0], [XH + .7, HF + .03, ZF + .03], [XH + .7, .03, ZF + .03], [XH + .7, .03, -4.2], [2.2, .03, -1.3], [1.25, .03, -.75], NASE]
};

function titelBild() {
  const c = document.createElement("canvas"); c.width = 2400; c.height = 560; const x = c.getContext("2d");
  x.fillStyle = PAL.tinte; x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.font = "400 250px Newsreader, Georgia, serif"; x.fillText(TITEL.kopf, 1200, 300);
  x.font = "400 78px Inter, sans-serif"; x.fillText(TITEL.zeile, 1200, 470);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
function zeigerForm() {                                 // Mauszeiger, Spitze im Ursprung, 1 hoch
  const s = new THREE.Shape(), p = [[0, 0], [0, -.87], [.235, -.665], [.39, -1.0], [.52, -.94], [.375, -.615], [.645, -.615]];
  s.moveTo(...p[0]); p.slice(1).forEach(q => s.lineTo(...q)); s.closePath();
  return new THREE.ShapeGeometry(s);
}

// Baut die Wand in die Gruppe g. bilder: { monitor, laptop, handy } Texturen.
export function wandBauen(g, bilder) {
  const ablage = dingMat("#e0e3e8"), geraet = dingMat("#d8dbe1"), lap = dingMat("#dee1e6"), stiel = dingMat("#c1c4c9");
  kasten(g, [0, 0, (ZW + ZF) / 2], [14.7, HF, ZF - ZW], ablage);
  const rot = new THREE.MeshBasicMaterial({ color: farbe(PAL.rot) }), zg = zeigerForm(), schirme = {}, zeiger = {};
  // Bildfläche b × h, Mitte unten bei (0, y0, z) in der Gruppe e
  const flaeche = (name, e, b, h, y0, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), bildMat(bilder[name])); m.position.set(0, y0 + h / 2, z); e.add(m);
    const zm = new THREE.Mesh(zg, rot); zm.scale.setScalar(Math.min(b, h) * .13); zm.visible = false; m.add(zm);
    schirme[name] = m; zeiger[name] = { mesh: zm, b, h };
  };
  // Monitor: Fuß, Hals, Kopf, Buchse am Rahmen
  const mo = new THREE.Group(); mo.position.set(XM, HF, ZG); g.add(mo);
  kasten(mo, [0, 0, 0], [1.2, .05, .6], geraet); kasten(mo, [0, .05, -.03], [.46, .42, .1], stiel); kasten(mo, [0, .47, 0], [3.2, 2.145, .12], geraet);
  flaeche("monitor", mo, 3.0, 1.875, .64, .062);
  const buchse = new THREE.Mesh(new THREE.CircleGeometry(.035, 20), new THREE.MeshBasicMaterial({ color: farbe("#3a3a3e") })); buchse.position.set(0, .56, .0615); mo.add(buchse);
  // Laptop: Unterteil, aufgeklappter Deckel (um 0,17 nach hinten geneigt)
  const la = new THREE.Group(); la.position.set(XL, HF, -6.15); g.add(la);
  kasten(la, [0, 0, 0], [2.6, .06, .75], lap);
  const deckel = new THREE.Group(); deckel.position.set(0, .06, -.35); deckel.rotation.x = -.17; la.add(deckel);
  kasten(deckel, [0, 0, 0], [2.6, 1.7, .05], lap); flaeche("laptop", deckel, 2.4, 1.5, .1, .027);
  // Handy: steht auf einem kleinen Fuß
  const ha = new THREE.Group(); ha.position.set(XH, HF, ZG); g.add(ha);
  kasten(ha, [0, 0, 0], [.6, .05, .46], stiel); kasten(ha, [0, .05, 0], [1.0, 2.12, .08], geraet); flaeche("handy", ha, .86, 1.86, .17, .042);
  // Kapiteltitel auf der Rückwand
  const titel = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.8), bildMat(titelBild(), { durchsichtig: true, quer: true })); titel.position.set(0, 6.75, ZW + .012); g.add(titel);
  return {
    schirm(name, an) { schirme[name].material.uniforms.uAn.value = an; },
    titel(an) { titel.material.uniforms.uAn.value = an; titel.visible = an > 0; },
    // Zeiger im Bildschirm: u, v von 0 bis 1 (v von unten); null blendet ihn aus
    zeiger(name, uv) { const z = zeiger[name]; z.mesh.visible = !!uv; if (uv) z.mesh.position.set((uv[0] - .5) * z.b, (uv[1] - .5) * z.h, .004); },
    zeigerAus() { for (const k in zeiger) zeiger[k].mesh.visible = false; }
  };
}
