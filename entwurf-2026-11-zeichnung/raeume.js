// Probe „Zeichnung“: Häuser im Anschnitt, Einrichtung (Canvas) und die Textebene (HTML) darüber.
import { P, quader, vieleck, klemme, weich, mix } from "./welt.js";
import { FARBE, E, BUERO, HAUS1, HAUS2, WAND, GERAET, RAUM0, RAUM1 } from "./stationen.js";
import { POST, HAUS1_TEXT, PROJEKTE, LINK_LABEL, HAUS2_TEXT } from "./inhalt.js";

const HAUS = [FARBE.licht, FARBE.lichtSeite, FARBE.schatten];
const MOEBEL = [FARBE.papier, "#f2f6fb", "#c4d7ef"];
const GEHAEUSE = [FARBE.papier, FARBE.papier, "#c4d7ef"];

// Fläche, die zum Betrachter zeigt (unverzerrt)
function front(ctx, x0, y0, x1, y1, z, farbe, linie = true) {
  vieleck(ctx, [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)]);
  ctx.fillStyle = farbe; ctx.fill(); if (linie) ctx.stroke();
}

// Haus: auf = 0 geschlossener Quader, 1 Dach weg, vordere und rechte Wand bis auf einen Stumpf aufgeschnitten
export function hausMalen(ctx, H, auf, innen) {
  const x0 = H.x, x1 = H.x + H.b, z0 = H.z, z1 = H.z + H.t, h = H.h, w = WAND.dicke, e = weich(klemme(auf));
  if (e > 0) {
    vieleck(ctx, [P(x0, 0, z0), P(x1, 0, z0), P(x1, 0, z1), P(x0, 0, z1)]); ctx.fillStyle = FARBE.innen; ctx.fill();
    quader(ctx, x0 - w, 0, z1, x1 + w, h, z1 + w, HAUS);                                           // Rückwand
    quader(ctx, x0 - w, 0, z0 - w, x0, h, z1, [FARBE.licht, FARBE.lichtSeite, FARBE.innenSchatten]); // linke Wand, innen im Schatten
    innen(ctx);
  }
  const hv = mix(h, WAND.stumpf, e), kappe = e > .03 ? FARBE.schnitt : FARBE.licht;
  quader(ctx, x1, 0, z0, x1 + w, hv, z1, [kappe, FARBE.lichtSeite, FARBE.schatten]);               // rechte Wand
  quader(ctx, x0 - w, 0, z0 - w, x1 + w, hv, z0, [kappe, FARBE.lichtSeite, FARBE.schatten]);       // vordere Wand
  if (e < 1) {                                                                                     // Dach hebt sich und verblasst
    const y = h + e * WAND.dachHub;
    ctx.globalAlpha = 1 - e;
    quader(ctx, x0 - w, y, z0 - w, x1 + w, y + .25, z1 + w, HAUS);
    ctx.globalAlpha = 1;
  }
}

function tisch(ctx, T, beine = []) {
  const [x0, x1] = T.x, [z0, z1] = T.z, h = T.h;
  for (const x of [x0, ...beine, x1 - .14]) quader(ctx, x, 0, z0, x + .14, h - .1, z1, MOEBEL);
  quader(ctx, x0 - .1, h - .1, z0 - .1, x1 + .1, h, z1 + .1, MOEBEL);
}

// Lage der Anzeige eines Geräts (x = linke Außenkante, yb = Standfläche)
export function anzeige(typ, x, yb) {
  const G = GERAET[typ];
  const y = typ === "monitor" ? yb + G.neck + G.bb : typ === "laptop" ? yb + G.base + G.bb : yb + G.fuss + G.bb;
  return { x: x + G.bx, y, b: G.dw, h: G.dh };
}

function geraet(ctx, typ, x, yb, z) {
  const G = GERAET[typ], b = G.dw + 2 * G.bx, hoch = G.bb + G.dh + G.bt, xc = x + b / 2, a = anzeige(typ, x, yb);
  if (typ === "monitor") {
    quader(ctx, xc - .55, yb, z - .2, xc + .55, yb + .04, z + .3, MOEBEL);                          // Fuß
    quader(ctx, xc - G.nw / 2, yb + .04, z + .08, xc + G.nw / 2, yb + G.neck + .2, z + .14, MOEBEL); // Hals
    quader(ctx, x, yb + G.neck, z, x + b, yb + G.neck + hoch, z + .1, GEHAEUSE);
  } else if (typ === "laptop") {
    quader(ctx, x, yb + G.base, z, x + b, yb + G.base + hoch, z + .06, GEHAEUSE);                   // Deckel, steht hier senkrecht
    quader(ctx, x, yb, z - G.bd, x + b, yb + G.base, z, MOEBEL);                                    // Unterteil
    vieleck(ctx, [P(x + .22, yb + G.base, z - G.bd + .12), P(x + b - .22, yb + G.base, z - G.bd + .12), P(x + b - .22, yb + G.base, z - .28), P(x + .22, yb + G.base, z - .28)]);
    ctx.fillStyle = FARBE.lichtSeite; ctx.fill(); ctx.stroke();                                     // Tastenfeld
  } else {
    quader(ctx, x + .12, yb, z - .2, x + b - .12, yb + .05, z + .3, MOEBEL);                        // Ständer
    quader(ctx, xc - .08, yb + .05, z + .06, xc + .08, yb + G.fuss + .5, z + .1, MOEBEL);
    quader(ctx, x, yb + G.fuss, z, x + b, yb + G.fuss + hoch, z + .06, GEHAEUSE);
  }
  front(ctx, a.x, a.y, a.x + a.b, a.y + a.h, z, "#ffffff");
}

export function bueroInnen(ctx) {
  const zw = BUERO.z + BUERO.t, T = RAUM0.tisch;
  front(ctx, 6.3, 1.7, 8.3, 3.7, zw, FARBE.licht);                                                  // Fenster
  ctx.beginPath(); ctx.moveTo(...P(7.3, 1.7, zw)); ctx.lineTo(...P(7.3, 3.7, zw)); ctx.moveTo(...P(6.3, 2.9, zw)); ctx.lineTo(...P(8.3, 2.9, zw)); ctx.stroke();
  quader(ctx, .5, 0, 4.6, 2.9, 1.15, 5.7, MOEBEL);                                                  // Sideboard
  tisch(ctx, T);
  geraet(ctx, "monitor", RAUM0.schirm.x, T.h, RAUM0.schirm.z);
}

export function haus1Innen(ctx) {
  const R = RAUM1, pl = R.plakat, zw = HAUS1.z + HAUS1.t, T = R.tisch, z = R.geraetZ;
  ctx.globalAlpha *= .6; front(ctx, pl.x + .12, pl.y - .12, pl.x + pl.b + .12, pl.y + pl.h - .12, zw, FARBE.schatten, false); ctx.globalAlpha /= .6;
  front(ctx, pl.x, pl.y, pl.x + pl.b, pl.y + pl.h, zw, FARBE.papier);                               // Plakat
  tisch(ctx, T, [165.6, 174.4]);
  R.gruppen.forEach((g, i) => {
    geraet(ctx, PROJEKTE[i].geraet, g.geraet, T.h, z);
    quader(ctx, g.blatt + .4, T.h, z - .25, g.blatt + R.blatt.b - .4, T.h + .03, z + .3, MOEBEL);   // Fuß des Blatts
    quader(ctx, g.blatt, T.h, z, g.blatt + R.blatt.b, T.h + R.blatt.h, z + .04, GEHAEUSE);          // Blatt
  });
}

// Textebene: echte Texte und Bilder auf den Flächen, die zum Betrachter zeigen. y = Unterkante der Fläche.
export function ebeneBauen(blatt) {
  const fl = (x, y, z, b, h, klasse, html) => {
    const [px, py] = P(x, y + h, z), el = document.createElement("div");
    el.className = "flaeche " + klasse;
    el.style.cssText = `left:${px * E}px;top:${py * E}px;width:${b * E}px;height:${h * E}px`;
    el.innerHTML = html; blatt.append(el);
    return el;
  };
  const a0 = anzeige("monitor", RAUM0.schirm.x, RAUM0.tisch.h), k = RAUM0.karte, zs = RAUM0.schirm.z;
  fl(a0.x, a0.y, zs, a0.b, a0.h, "post", `<div class="post-kopf">${POST.titel}</div><div class="post-mail">
    <div class="post-von">${POST.von} <b>${POST.absender}</b></div><div class="post-betreff">${POST.betreff}</div><p class="post-text">${POST.text}</p></div>`);
  const karte = fl(k.x, k.y, zs, k.b, k.h, "karte", POST.antwort);
  karte.style.overflow = "visible";

  const name = (H, t) => fl(H.x, 0, H.z - WAND.dicke, H.b, H.h, "hausname", `<b>${t.name}</b><span>${t.zeile}</span>`);
  const name1 = name(HAUS1, HAUS1_TEXT);
  name(HAUS2, HAUS2_TEXT);

  const innen1 = [], R = RAUM1, pl = R.plakat, s = HAUS1_TEXT.saetze;
  innen1.push(fl(pl.x, pl.y, HAUS1.z + HAUS1.t, pl.b, pl.h, "plakat", `<h2><span class="neue">Neue</span> <span class="website">Website</span></h2>
    <div class="spalten"><p>${s[0]}</p><p class="mitte">${s[1]} <b>${HAUS1_TEXT.gewerke.join(" ")}</b></p><p>${s[2]}</p></div>`));
  PROJEKTE.forEach((p, i) => {
    const g = R.gruppen[i], a = anzeige(p.geraet, g.geraet, R.tisch.h);
    innen1.push(fl(a.x, a.y, R.geraetZ, a.b, a.h, "schirm " + p.geraet,
      `<a href="${p.url}" target="_blank" rel="noopener" aria-label="${LINK_LABEL(p)}"><img src="${p.bild}" alt="" decoding="async"></a>`));
    innen1.push(fl(g.blatt, R.tisch.h, R.geraetZ, R.blatt.b, R.blatt.h, "blatt",
      `<h3><b>${p.titel[0]}</b> ${p.titel[1]}</h3><p>${p.satz}</p><a href="${p.url}" target="_blank" rel="noopener" aria-label="${LINK_LABEL(p)}">${p.adresse}</a>`));
  });
  return { karte, name1, innen1 };
}
