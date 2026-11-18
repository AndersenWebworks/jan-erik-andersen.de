// Beispiel „Fenster ins Haus“: Die Bühne steht, der Flieger zieht die rote Linie vom Punkt des Namens über die Stadt zum Haus,
// dort geht ein Fenster auf, und dahinter läuft der aufgenommene 3D-Raum „Neue Website“ als Bildfolge nach dem Scrollweg, vorwärts wie rückwärts.
// Keine Bibliothek. Die Bilder (bilder/folge/f-000.webp …) lädt die Seite erst, wenn der Gang naht.
(() => {
  "use strict";
  const d = document, $ = s => d.querySelector(s);
  const gang = $(".gang"), buehne = $(".buehne"), kopf = $(".kopf"), marke = $(".marke"), punkt = $(".punkt"),
    raum = $(".raum"), rahmen = $(".rahmen"), cv = $(".raum canvas"), cx = cv.getContext("2d"),
    svg = $(".faden"), linie = $(".linie"), kugel = $(".kugel"), flieger = $(".flieger"), fSchatten = $(".fl-schatten"),
    texte = [...d.querySelectorAll("[data-halt]")], ausklang = $(".ausklang"), strich = $(".strich");

  // Bildfolge: Anzahl und die Bilder, an denen die Kamera hält (tmp/folge.json der Aufnahme)
  const N = 112, HALT = { wand: 49, onkologie: 69, soundhealing: 90, baeckerei: 111 }, OFFEN = 14;   // OFFEN: Bild, bei dem das Fenster ganz auf ist
  const HAUS = [1685, 640];                                       // Mitte von Haus 1 im Stadtbild (1920 × 1080)

  // Scrollweg in Fensterhöhen: Flug zum Haus, Fenster auf, Aufbau bis zum Halt wand, dann je Projekt Fahrt und Ruhe
  const FLUG = .45, AUF = .5, BAU = .8, FAHRT = .45, RUHE = .42;
  const MARKEN = [[0, 0], [FLUG, 0], [FLUG + AUF, OFFEN]], HALTE = {};
  let ende = FLUG + AUF;
  Object.keys(HALT).forEach((k, i) => { ende += i ? FAHRT : BAU; MARKEN.push([ende, HALT[k]]); HALTE[k] = [ende, ende + RUHE]; ende += RUHE; MARKEN.push([ende, HALT[k]]); });
  gang.style.height = `${Math.round((1 + ende) * 100)}vh`;

  const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = x => x * x * (3 - 2 * x), f = n => Math.round(n * 10) / 10;

  // ---------- Bilder laden: erst die Öffnung, dann der Rest, je vier zugleich ----------
  const bilder = new Array(N); let ladend = false;
  const lade = i => new Promise(r => { const im = new Image(); im.decoding = "async"; im.onload = () => { bilder[i] = im; gezeigt = -1; los(); r(); }; im.onerror = r; im.src = `bilder/folge/f-${String(i).padStart(3, "0")}.webp`; });
  const ladeAlle = async () => { if (ladend) return; ladend = true; for (let i = 0; i < N; i += 4) await Promise.all([0, 1, 2, 3].map(k => i + k).filter(j => j < N).map(lade)); };
  if ("IntersectionObserver" in window) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); ladeAlle(); } }, { rootMargin: "150% 0px" }).observe(gang);
  else ladeAlle();

  let gezeigt = -1, gezeigtSoll = -1;
  const zeige = b => {                                            // das nächste schon geladene Bild zeichnen
    const i = kl(Math.round(b), 0, N - 1); let j = -1;
    for (let k = 0; k < N && j < 0; k++) { if (bilder[i - k]) j = i - k; else if (bilder[i + k]) j = i + k; }
    if (j < 0 || (j === gezeigt && i === gezeigtSoll)) return;
    cx.drawImage(bilder[j], 0, 0, cv.width, cv.height); gezeigt = j; gezeigtSoll = i;
  };

  // ---------- Weg der Linie in der Bühne ----------
  let W = 0, H = 0, hx = 0, hy = 0, len = 0, gebaut = false;
  const bauen = () => {
    W = buehne.clientWidth; H = buehne.clientHeight;
    const sc = Math.max(W / 1920, H / 1080), px = parseFloat(getComputedStyle(d.documentElement).getPropertyValue("--stadt-x")) || .5;
    hx = kl((W - 1920 * sc) * px + HAUS[0] * sc, W * .14, W * .86); hy = (H - 1080 * sc) + HAUS[1] * sc;
    const B = buehne.getBoundingClientRect(), P = punkt.getBoundingClientRect(), M = marke.getBoundingClientRect();
    const p0 = [P.left - B.left + P.width / 2, P.top - B.top + P.height / 2], mu = M.bottom - B.top;
    // vom Punkt des Namens nach unten weg, unter dem Namen zurück, dann in einem Bogen über die Stadt zum Haus
    const p = [p0, [p0[0] + W * .035, p0[1] + (mu - p0[1]) * .9 + H * .03], [Math.max(W * .2, p0[0] - W * .22), mu + H * .1], [W * .36, H * .66], [W * .6, H * .7], [hx - W * .1, hy + H * .03], [hx, hy]];
    let s = `M${f(p[0][0])},${f(p[0][1])}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      s += `C${f(b[0] + (c[0] - a[0]) / 6)},${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)},${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])},${f(c[1])}`;
    }
    linie.setAttribute("d", s); len = linie.getTotalLength();
    linie.style.strokeDasharray = `${f(len)} ${f(len)}`;
    svg.classList.remove("roh");
    if (!gebaut) { gebaut = true; t0 = performance.now(); }
    los();
  };

  // ---------- Stand je Bild ----------
  const AUFTAKT = .3;                                             // so viel Linie zieht der Flieger von selbst, bevor jemand scrollt
  let t0 = 0, lIst = 0, bIst = 0, laeuft = false;
  const stand = () => (scrollY - gang.offsetTop) / Math.max(1, innerHeight);
  const bildBei = v => { let i = 0; while (i < MARKEN.length - 2 && MARKEN[i + 1][0] <= v) i++; const a = MARKEN[i], b = MARKEN[i + 1]; return a[1] + (b[1] - a[1]) * kl((v - a[0]) / (b[0] - a[0])); };

  const zeichnen = v => {
    // Linie, Punkt und Flieger
    const P = linie.getPointAtLength(lIst), Q = linie.getPointAtLength(Math.max(0, lIst - 14)), w = Math.atan2(P.y - Q.y, P.x - Q.x) * 180 / Math.PI;
    const u = glatt(kl((v - FLUG) / AUF)), hinein = 1 - glatt(kl((v - FLUG) / (AUF * .3)));          // u: Fenster zu … auf; hinein: der Flieger verschwindet im Fenster
    const gr = Math.min(1, lIst / 150) * (1 - .5 * glatt(kl((lIst / len - .62) / .38))) * hinein * (W < 860 ? .6 : 1), hoch = 16 * gr;
    linie.style.strokeDashoffset = f(len - lIst);
    kugel.setAttribute("cx", f(P.x)); kugel.setAttribute("cy", f(P.y)); kugel.setAttribute("r", f(7 * Math.max(.45, gr) * (hinein > 0 ? 1 : 0)));
    flieger.setAttribute("transform", `translate(${f(P.x)},${f(P.y)}) rotate(${f(w)}) scale(${Math.round(gr * 100) / 100})`);
    fSchatten.setAttribute("transform", `translate(${f(P.x + hoch * .35)},${f(P.y + hoch)}) rotate(${f(w)}) scale(${Math.round(gr * 100) / 100})`);
    // Fenster: wächst von der Stelle des Hauses bis an den Rand der Bühne
    const r = 1 - u;
    raum.style.clipPath = u <= 0 ? "inset(50%)" : u >= 1 ? "none" : `inset(${f(hy * r)}px ${f((W - hx) * r)}px ${f((H - hy) * r)}px ${f(hx * r)}px round ${f(14 * r)}px)`;
    rahmen.style.cssText = u > 0 && u < 1 ? `opacity:${f(Math.min(1, u * 9) * Math.min(1, r * 4) * 10) / 10};transform:translate(${f(hx * r)}px,${f(hy * r)}px);width:${f(W * u)}px;height:${f(H * u)}px;border-radius:${f(14 * r)}px` : "opacity:0";
    marke.style.opacity = f((1 - kl((u - .15) / .45)) * 10) / 10;
    kopf.style.visibility = svg.style.visibility = u >= 1 ? "hidden" : "";
    zeige(bIst);
    // Text am Halt (der letzte bleibt stehen, bis die Bühne weiterzieht)
    for (const t of texte) { const h = HALTE[t.dataset.halt], an = v >= h[0] - .07 && (t.dataset.halt === "baeckerei" || v <= h[1] + .05); if (an !== t.classList.contains("an")) t.classList.toggle("an", an); }
    // Ausklang: die Linie läuft aus der Bühne weiter zum nächsten Abschnitt
    const A = ausklang.getBoundingClientRect();
    strich.style.transform = `scaleY(${f(kl((innerHeight * .92 - A.top) / (innerHeight * .5)) * 100) / 100})`;
  };

  const bild = t => {
    const v = stand(), auftakt = kl((t - t0) / 1700), weich = 1 - Math.pow(1 - auftakt, 3);
    const lSoll = len * (v <= 0 && auftakt < 1 ? AUFTAKT * weich : AUFTAKT + (1 - AUFTAKT) * kl(v / FLUG)), bSoll = bildBei(v);
    lIst += (lSoll - lIst) * (v <= 0 && auftakt < 1 ? 1 : .16); if (Math.abs(lSoll - lIst) < .4) lIst = lSoll;
    bIst += (bSoll - bIst) * .22; if (Math.abs(bSoll - bIst) < .05) bIst = bSoll;
    zeichnen(v);
    if (auftakt < 1 || lIst !== lSoll || bIst !== bSoll) requestAnimationFrame(bild); else laeuft = false;
  };
  const los = () => { if (!laeuft && gebaut) { laeuft = true; requestAnimationFrame(bild); } };

  let warten = 0;
  const neu = () => { clearTimeout(warten); warten = setTimeout(bauen, 120); };
  addEventListener("scroll", los, { passive: true });
  addEventListener("resize", neu);
  addEventListener("load", bauen);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { if (d.readyState === "complete") bauen(); });
})();
