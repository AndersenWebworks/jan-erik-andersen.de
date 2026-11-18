// Rote Linie, Punkt und Flieger der einfachen Fassung. Keine Bibliothek, kein Build.
// Der Weg wird aus der Lage der Elemente gerechnet (Name, Stadtbild, Landeplatz, Projektreihe, nächster Abschnitt) und bei jeder Größenänderung neu.
// Beim Laden zeichnet der Flieger den Strich unter den Namen, danach bestimmt der Scrollstand, wie weit die Linie gezeichnet ist.
(() => {
  const d = document, $ = s => d.querySelector(s);
  const svg = $(".faden"), linie = $(".linie"), kugel = $(".kugel"), flieger = $(".flieger"), fSchatten = $(".fl-schatten"), knoten = $(".knoten");
  if (!svg || !linie.getTotalLength) return;
  d.documentElement.classList.add("js");
  svg.classList.add("roh");

  const HAUS = [1705, 505];               // Dach von Haus 1 im Stadtbild (Bildpunkte bei 1920 x 1080)
  const NS = "http://www.w3.org/2000/svg";
  let pts = [], len = 0, marken = [], lLande = 0, lAuftakt = 0, projekte = [], klein = false;
  let ist = 0, auftakt = 0, t0 = 0, laeuft = false, gebaut = false;

  const lage = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
  const f = n => Math.round(n * 10) / 10;

  // Freie Kurve durch alle Punkte (Catmull-Rom als Bezier), a und z geben nur die Richtung am Anfang und am Ende
  const kurve = (p, a, z) => {
    const q = [a, ...p, z]; let s = "";
    for (let i = 1; i < q.length - 2; i++) {
      const [p0, p1, p2, p3] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
      s += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
    }
    return s;
  };
  // Rechtwinkliger Weg mit runden Ecken (ab dem aktuellen Punkt a durch die Ecken e bis zum letzten Punkt)
  const ecken = (a, e, r) => {
    let s = "", v = a;
    for (let i = 0; i < e.length; i++) {
      const c = e[i], n = e[i + 1];
      if (!n) { s += `L${f(c[0])},${f(c[1])}`; break; }
      const d1 = Math.hypot(c[0] - v[0], c[1] - v[1]), d2 = Math.hypot(n[0] - c[0], n[1] - c[1]), rr = Math.min(r, d1 / 2, d2 / 2);
      const e1 = [c[0] - (c[0] - v[0]) / d1 * rr, c[1] - (c[1] - v[1]) / d1 * rr], e2 = [c[0] + (n[0] - c[0]) / d2 * rr, c[1] + (n[1] - c[1]) / d2 * rr];
      s += `L${f(e1[0])},${f(e1[1])}Q${f(c[0])},${f(c[1])} ${f(e2[0])},${f(e2[1])}`; v = c;
    }
    return s;
  };

  const bauen = () => {
    const W = d.documentElement.clientWidth, H = Math.max(d.body.scrollHeight, d.documentElement.scrollHeight), vh = innerHeight;
    svg.setAttribute("width", W); svg.setAttribute("height", H); svg.style.height = H + "px";
    klein = W < 700;
    const M = lage($(".marke")), D = lage($(".punkt")), S = lage($(".stadt")), L = lage($(".lande")), R = lage($(".reihe")), N = lage($(".naechstes"));
    const karten = [...d.querySelectorAll(".projekt")], K = karten.map(lage), gestapelt = K.length > 1 && K[1].y > K[0].y + 10;

    // Haus 1 im Stadtbild (object-fit: cover, oben ausgerichtet)
    const img = $(".stadt img"), posX = (parseFloat(getComputedStyle(img).objectPosition) || 50) / 100, sc = Math.max(S.w / 1920, S.h / 1080);
    const haus = [S.x + (S.w - 1920 * sc) * posX + HAUS[0] * sc, S.y + HAUS[1] * sc];

    // Flug: vom Punkt des Namens unter dem Namen entlang, Kehre, über die Stadt zum Haus, hinunter in den Abschnitt, Landung
    const p0 = [D.x + D.w / 2, D.y + D.h / 2], yU = M.y + M.h * 1.07, e = M.h, land = [L.x, L.y + L.h * .5];
    const links = Math.max(klein ? 14 : 28, M.x - e * .3);
    const flug = [
      p0,
      [p0[0] - e * .7, yU - e * .02],
      [M.x + M.w * .5, yU + 2],
      [M.x + e * .2, yU],
      [links, yU + e * .78],                                      // Kehre
      [M.x + e * .95, yU + e * 1.8],                              // Ende des Auftakts: der Flieger steht über der Stadt
      [W * .42, S.y + S.h * .62],
      [W * .68, S.y + S.h * .575],
      haus,
      [haus[0] + W * .017, S.y + S.h * .86],
      [W * .8, S.y + S.h + (land[1] - S.y - S.h) * .34],
      [W * .5, land[1] - (land[1] - S.y - S.h) * .42],
      [land[0] + Math.min(280, W * .3), land[1] - 18],
      land
    ];
    let weg = `M${f(p0[0])},${f(p0[1])}` + kurve(flug.slice(1), p0, [land[0] - 200, land[1]]);

    // Danach rechtwinklig: linke Schiene hinunter, über die Projektreihe, rechte Schiene hinunter, über den nächsten Abschnitt, links aus der Seite
    const sL = land[0] - Math.min(40, land[0] * .5), sR = W - sL, r = klein ? 14 : 28;
    let punkte;                                                   // Marken für die Zuordnung Scrollstand → Länge
    if (gestapelt) {
      weg += ecken(land, [[sL, land[1]], [sL, H]], r);
      punkte = [...K.map((k, i) => ({ p: [sL, k.y], karte: i })), { p: [sL, N.y] }, { p: [sL, H] }];
    } else {
      weg += ecken(land, [[sL, land[1]], [sL, R.y], [sR, R.y], [sR, N.y], [sL, N.y], [sL, H]], r);
      punkte = [{ p: [sL + r, R.y] }, ...K.map((k, i) => ({ p: [k.x, R.y], karte: i })), { p: [sR - r, R.y] }, { p: [sR, N.y - r] }, { p: [sL, N.y + r] }, { p: [sL, H] }];
    }
    linie.setAttribute("d", weg);
    len = linie.getTotalLength();
    linie.style.strokeDasharray = `${len} ${len}`;

    // Weg abtasten (alle 4 px), danach wird nur noch in dieser Tabelle gelesen
    const n = Math.ceil(len / 4); pts = new Array(n + 1);
    for (let i = 0; i <= n; i++) { const q = linie.getPointAtLength(len * i / n); pts[i] = [q.x, q.y]; }
    let ab = 0;
    const laengeBei = p => {                                      // nächster Tabellenpunkt hinter dem letzten Fund
      let best = ab, bd = Infinity;
      for (let i = ab; i <= n; i++) { const dd = (pts[i][0] - p[0]) ** 2 + (pts[i][1] - p[1]) ** 2; if (dd < bd) { bd = dd; best = i; } }
      ab = best; return len * best / n;
    };
    lAuftakt = laengeBei(flug[5]);
    const lHaus = laengeBei(haus);
    lLande = laengeBei(land);

    // Scrollstand je Marke: die Spitze steht bei gut der halben Fensterhöhe, waagerechte Strecken bekommen eigenen Scrollweg
    const hoehe = .56, kFlug = .2, kWeg = .28;
    marken = [{ s: 0, l: lAuftakt }];
    const dazu = (l, y, k) => { const v = marken[marken.length - 1]; marken.push({ s: Math.max(y - hoehe * vh, v.s + (l - v.l) * k), l }); };
    dazu(lHaus, haus[1], kFlug); dazu(lLande, land[1], kFlug);
    projekte = karten.map(el => ({ el, l: Infinity }));
    knoten.textContent = "";
    for (const m of punkte) {
      const l = laengeBei(m.p); dazu(l, m.p[1], kWeg);
      if (m.karte !== undefined) {
        const c = d.createElementNS(NS, "circle"); c.setAttribute("cx", f(m.p[0])); c.setAttribute("cy", f(m.p[1])); c.setAttribute("r", klein ? 4 : 5); knoten.appendChild(c);
        projekte[m.karte].l = l; projekte[m.karte].knoten = c;
      }
    }
    // Das Ende der Seite muss erreichbar sein: was hinter dem größten Scrollstand läge, rückt zusammen
    const max = Math.max(1, H - vh), last = marken[marken.length - 1];
    if (last.s > max) {
      let j = 0; for (let i = 0; i < marken.length; i++) if (marken[i].s <= max * .8) j = i;
      const a = marken[j].s, b = last.s;
      for (let i = j + 1; i < marken.length; i++) marken[i].s = a + (marken[i].s - a) * (max - a) / (b - a);
    }
    kugel.setAttribute("r", klein ? 5 : 7);
    svg.classList.remove("roh");
    if (!gebaut) { gebaut = true; t0 = performance.now(); }
    ist = Math.min(ist, len);
    los();
  };

  const zielLaenge = () => {
    const y = scrollY; let i = 0;
    while (i < marken.length - 2 && marken[i + 1].s <= y) i++;
    const a = marken[i], b = marken[i + 1], u = Math.min(1, Math.max(0, (y - a.s) / Math.max(1, b.s - a.s)));
    return a.l + (b.l - a.l) * u;
  };
  const bei = l => {                                              // Ort und Richtung bei der Länge l
    const n = pts.length - 1, x = Math.min(n, Math.max(0, l / len * n)), i = Math.min(n - 1, Math.floor(x)), u = x - i, a = pts[i], b = pts[i + 1];
    const v = pts[Math.max(0, i - 3)], w = pts[Math.min(n, i + 4)];
    return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, w: Math.atan2(w[1] - v[1], w[0] - v[0]) * 180 / Math.PI };
  };

  const zeichnen = () => {
    const P = bei(ist);
    linie.style.strokeDashoffset = f(len - ist);
    kugel.setAttribute("cx", f(P.x)); kugel.setAttribute("cy", f(P.y));
    // Flieger: faltet sich am Punkt des Namens auf, trägt den Punkt bis zum Landeplatz und bleibt dort liegen
    const lf = Math.min(ist, lLande), F = bei(lf), gr = (klein ? .58 : 1) * Math.min(1, ist / 150) * (1 - .12 * Math.min(1, Math.max(0, 1 - (lLande - lf) / 260)));
    const hoch = (klein ? 9 : 16) * Math.min(1, (lLande - lf) / 320);
    flieger.setAttribute("transform", `translate(${f(F.x)},${f(F.y)}) rotate(${f(F.w)}) scale(${f(gr * 100) / 100})`);
    fSchatten.setAttribute("transform", `translate(${f(F.x + hoch * .35)},${f(F.y + hoch)}) rotate(${f(F.w)}) scale(${f(gr * 100) / 100})`);
    for (const p of projekte) { const an = ist >= p.l - 24; if (an !== p.an) { p.an = an; p.el.classList.toggle("an", an); if (p.knoten) p.knoten.classList.toggle("an", an); } }
  };

  // Tiefe in der Bühne: die Geräte verschieben sich beim Scrollen leicht gegeneinander
  const geraete = [...d.querySelectorAll(".geraet")], buehne = $(".buehne");
  const tiefe = () => {
    const r = buehne.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
    const m = r.top + r.height / 2 - innerHeight / 2;
    for (const g of geraete) g.style.transform = `translate3d(0,${f(m * parseFloat(g.dataset.tiefe || 0))}px,0)`;
  };

  const bild = t => {
    auftakt = Math.min(1, (t - t0) / 1700);
    const weich = 1 - Math.pow(1 - auftakt, 3);
    const soll = Math.max(zielLaenge(), 0) * (auftakt < 1 && scrollY < 4 ? weich : 1);
    ist += (soll - ist) * (auftakt < 1 && scrollY < 4 ? 1 : .13);
    if (Math.abs(soll - ist) < .4) ist = soll;
    zeichnen(); tiefe();
    if (auftakt < 1 || ist !== soll) requestAnimationFrame(bild); else laeuft = false;
  };
  const los = () => { if (!laeuft && gebaut) { laeuft = true; requestAnimationFrame(bild); } };

  let warten = 0;
  const neu = () => { clearTimeout(warten); warten = setTimeout(bauen, 120); };
  addEventListener("scroll", los, { passive: true });
  addEventListener("resize", neu);
  addEventListener("load", bauen);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { if (d.readyState === "complete") bauen(); });
  if (window.ResizeObserver) new ResizeObserver(neu).observe(d.body);
})();
