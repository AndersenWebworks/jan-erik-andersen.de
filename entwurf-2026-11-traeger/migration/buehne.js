// Bühne der Beispielseite: spielt die aufgenommenen Standbilder der Papiermodelle nach Scrollweg ab, vorwärts wie rückwärts. Keine Bibliothek, kein 3D.
// T: Stelle jedes Bildes auf dem Weg der Szene (dicht, wo gebaut und umgezogen wird). Jeder Textabschnitt (.halt) nennt mit data-t0 und data-t1, welches Stück des Wegs zu ihm gehört.
(() => {
  const T = [0,9,18,27,36,45,54,63,72,81,90,99,108,117,126,135,142.5,150,157.5,165,172.5,180,187.5,195,199,203,207,211,215,219,223,227,231,235,239,243,247,251,255,259,263,267,271,275,279,283,287,291,295,299,303,307,311,315,319,320,326,332,338,344,350,356,362,368,374,375,376.75,378.5,380.25,382,383.75,385.5,387.25,389,390.75,392.5,394.25,396,397.75,399.5,401.25,403,404.75,406.5,408.25,410,411.75,413.5,415.25,417,418.75,420.5,422.25,424,425.75,427.5,429.25,431,432.75,434.5,436.25,438,439.75,441.5,443.25,445,446.75,448.5,450.25,452,453.75,455.5,457.25,459,460.75,462.5,464.25,466,467.75,469.5,471.25,473,474.75,476.5,478.25,480,481.75,483.5,485.25,487,488.75,490.5,491,497,503,509,515,521,527,533,539,540,543.5,547,550.5,554,557.5,561,564.5,568,571.5,575,578.5,582,585.5,589,592.5,596,599.5,603,606.5,610,613.5,617,620.5,624,627.5,631,634.5,638,641.5,645,648.5,652,655.5,659,660,675,690,705,720,735,750,765];
  const d = document, buehne = d.querySelector(".buehne"), cv = buehne.querySelector("canvas"), cx = cv.getContext("2d"), halte = [...d.querySelectorAll(".halt")];
  const svg = d.querySelector(".faden"), linie = svg.querySelector(".linie"), kugel = svg.querySelector(".kugel");
  const N = T.length, bild = new Array(N), da = new Array(N).fill(false);
  let gezeigt = -1, soll = 0, wartet = false, laedt = false, fadenLen = 0, haftAb = 0;

  const datei = i => "bilder/f" + String(i).padStart(4, "0") + ".webp";
  const lade = i => new Promise(ok => { if (bild[i]) return ok(); const im = new Image(); bild[i] = im; im.onload = () => { da[i] = true; if (gezeigt < 0 || Math.abs(i - soll) < Math.abs(gezeigt - soll)) zeichne(); ok(); }; im.onerror = ok; im.src = datei(i); });
  // erst grob (jedes 16. Bild), dann immer feiner: schon nach wenigen Bildern lässt sich der ganze Weg scrollen
  const reihenfolge = () => { const r = [], drin = new Set(); for (const s of [16, 8, 4, 2, 1]) for (let i = 0; i < N; i += s) if (!drin.has(i)) { drin.add(i); r.push(i); } return r; };
  async function ladeAlle() { if (laedt) return; laedt = true; const r = reihenfolge(); let k = 0; const einer = async () => { while (k < r.length) await lade(r[k++]); }; await Promise.all([einer(), einer(), einer(), einer()]); }

  // Stelle auf dem Weg aus dem Scrollstand: der Abschnitt, der gerade über die Bildmitte läuft, gibt sein Stück des Wegs frei
  function stelle() {
    const y = innerHeight * .5; let t = +halte[0].dataset.t0;
    for (const h of halte) { const r = h.getBoundingClientRect(); if (r.top > y) break; const q = Math.min(1, (y - r.top) / r.height); t = +h.dataset.t0 + q * (h.dataset.t1 - h.dataset.t0); }
    return t;
  }
  const index = t => { let a = 0, b = N - 1; while (b - a > 1) { const m = a + b >> 1; if (T[m] <= t) a = m; else b = m; } return t - T[a] <= T[b] - t ? a : b; };
  function zeichne() {
    let i = soll; for (let k = 0; k < N; k++) { if (da[soll - k]) { i = soll - k; break; } if (da[soll + k]) { i = soll + k; break; } }      // nächstes schon geladenes Bild
    if (!da[i] || i === gezeigt) return; cx.drawImage(bild[i], 0, 0, cv.width, cv.height); gezeigt = i;
  }

  // Rote Linie der Seite: kommt links herein, läuft zwischen Text und Bühne hinunter und in die Bühne, dort, wo die Linie im Bild beginnt. Sobald die Bühne steht, übernimmt das Bild.
  function faden() {
    if (getComputedStyle(svg).display === "none") return;
    const sy = scrollY, b = buehne.getBoundingClientRect(), z = d.querySelector(".zeile").getBoundingClientRect(), tx = d.querySelector(".texte").getBoundingClientRect();
    const oben = Math.max(24, (innerHeight - b.height) / 2); buehne.style.top = oben + "px";
    const haus = d.querySelector(".haus").getBoundingClientRect().top + sy;
    const x0 = tx.right + parseFloat(getComputedStyle(d.querySelector(".haus")).columnGap || 40) / 2, yA = z.bottom + sy + Math.min(70, innerHeight * .07), yE = haus + b.height * .81, xE = b.left + b.width * .1, r = 22;
    linie.setAttribute("d", `M-10,${yA} H${x0 - r} Q${x0},${yA} ${x0},${yA + r} V${yE - r} Q${x0},${yE} ${x0 + r},${yE} H${xE}`);
    fadenLen = linie.getTotalLength(); linie.style.strokeDasharray = fadenLen; haftAb = haus - oben;
  }
  function fadenStand() {
    if (!fadenLen) return;
    const g = Math.max(0, Math.min(1, .16 + .84 * scrollY / Math.max(1, haftAb))), p = linie.getPointAtLength(fadenLen * g);
    linie.style.strokeDashoffset = fadenLen * (1 - g); kugel.setAttribute("cx", p.x); kugel.setAttribute("cy", p.y);
    svg.style.opacity = Math.max(0, 1 - Math.max(0, scrollY - haftAb) / (innerHeight * .45));
  }

  function stand() { wartet = false; soll = index(stelle()); zeichne(); fadenStand(); }
  const ruf = () => { if (!wartet) { wartet = true; requestAnimationFrame(stand); } };
  addEventListener("scroll", ruf, { passive: true });
  addEventListener("resize", () => { faden(); ruf(); });
  // Bilder erst laden, wenn der Abschnitt naht; das erste Bild gleich, damit die Bühne nie leer steht
  lade(0);
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); ladeAlle(); } }, { rootMargin: "150% 0px" }); io.observe(d.querySelector(".haus")); } else ladeAlle();
  faden(); stand();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { faden(); ruf(); });
})();
