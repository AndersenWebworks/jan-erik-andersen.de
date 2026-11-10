// Fortschrittsbalken: je Szene ein Abschnitt, darüber Name der Szene und „k / n“.
// szenen: [{ name, label, n }]  n = Zahl der Inhaltshalte der Szene (>= 1)
// Der Klick auf [data-scene] wird vom Kern behandelt, hier gibt es keinen eigenen Klick.
export function fortschritt(el, szenen) {
  const N = szenen.length;
  const sr = (t, c) => Object.assign(document.createElement(t), c ? { className: c } : {});
  el.textContent = "";

  const kopf = sr("div", "fs-kopf");
  kopf.setAttribute("aria-hidden", "true");
  const name = sr("span", "fs-name");
  const zahl = sr("span", "fs-zahl");
  kopf.append(name, zahl);

  const reihe = sr("div", "fs-reihe");
  const knoepfe = szenen.map((s, i) => {
    const b = sr("button", "fs-abschnitt");
    b.type = "button";
    b.dataset.scene = s.name;
    b.setAttribute("aria-label", `${s.label}, Szene ${i + 1} von ${N}`);
    const fuell = sr("span", "fs-fuell");
    b.append(fuell);
    reihe.append(b);
    return { b, fuell };
  });

  const pb = sr("div", "fs-wert");
  pb.setAttribute("role", "progressbar");
  pb.setAttribute("aria-label", "Gesamtfortschritt");
  pb.setAttribute("aria-valuemin", "0");
  pb.setAttribute("aria-valuemax", "100");
  pb.setAttribute("aria-valuenow", "0");

  el.append(kopf, reihe, pb);

  let ausdruecklich = false;
  const klemme = (x) => Math.max(0, Math.min(1, x));

  function setze(i, k, f) {
    i = Math.max(0, Math.min(N - 1, Math.round(i)));
    const n = Math.max(1, szenen[i].n);
    k = Math.max(0, Math.min(n - 1, Math.round(k)));
    f = klemme(f);
    const anteil = klemme((k + 1 - (1 - f)) / n);
    knoepfe.forEach((o, j) => {
      const w = j < i ? 1 : j === i ? anteil : 0;
      o.fuell.style.width = `${(w * 100).toFixed(2)}%`;
      if (j === i) o.b.setAttribute("aria-current", "step");
      else o.b.removeAttribute("aria-current");
    });
    name.textContent = szenen[i].label;
    zahl.textContent = `${k + 1} / ${n}`;
    pb.setAttribute("aria-valuenow", String(Math.round(((i + anteil) / N) * 100)));
    pb.setAttribute("aria-valuetext", `${szenen[i].label}, Halt ${k + 1} von ${n}`);
    if (!ausdruecklich) el.classList.add("an");
  }

  function aus(on) {
    ausdruecklich = true;
    el.classList.toggle("an", !!on);
  }

  return { setze, aus };
}
