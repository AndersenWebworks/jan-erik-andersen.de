// Einstieg der Seite (index.html): bewusst winzig. Der Browser lädt Kern, three und Eröffnung schon per modulepreload; ihr Auswerten (rund 150 ms am Desktop, über 600 ms am Handy)
// käme sonst vor das erste Bild und ließe den Namen (LCP) später erscheinen. Darum startet start.js (die 3D-Ansicht) erst nach dem ersten Bild: requestAnimationFrame läuft vor dem
// Zeichnen, der Zeitgeber danach.
requestAnimationFrame(() => setTimeout(() => import("./start.js"), 0));
