// (start.js: der eigentliche Start der 3D-Ansicht, geladen von main.js nach dem ersten Bild des HTML-Vorbilds.)
// Durchgehende Startseite, Fassung 2026-11: alle Szenen in Seitenreihenfolge auf einer Kamerabahn (Kern: kern.js, Faltkern: falt.js).
// Reihenfolge laut Seitentext (entwurf-2026-10-b-raumtext-2/index.html): Eröffnung, Gerwing, Leistungen (Betreuung, Modernisierung,
// Shops, Schnittstellen mit WBG Pooling als Beleg, Gestaltung), Weitere Arbeit (Außerdem), Wie ich arbeite, Werdegang,
// Für Agenturen, Kontakt.
// Zustände: #p=0…1 (ganze Seite), #s=<szene> (Szenenanfang), #s=uebersicht (stehende Karte am Seitenende), Handy-Ausschnitt #…&w=390&h=844.
// Laden: fest eingebunden ist nur die Eröffnung (folge.js); Kopfzeile und Kontaktblatt laufen als kleines Skript in index.html schon vor diesem Modul. Alle übrigen Szenen kommen erst nach dem
// ersten Bild nach (folge.js ladeSzene, kern.js bgRun); beim Einstieg mitten in der Seite (#s=, #p=, gemerkte Scrollposition) werden die nötigen Szenen vor dem Start geladen.
// Die Szenen stehen als Parzellen auf einem gemeinsamen Tisch (Anordnung in kern.js layout(), Richtungen in folge.js), am Ende zoomt die Kamera zur Karte.
import * as THREE from "three";
import { seite, loadFonts, loadFontsSpaeter } from "./kern.js";
import { SEQ, ladeSzene } from "./folge.js";

const canvas = document.getElementById("stage");
let renderer = null;
// Kantenglättung (MSAA) des Standard-Framebuffers braucht nur der Rückfall ohne Nachbearbeitung (#fx=aus): sonst wird immer in Renderziele gezeichnet (SMAA), MSAA wäre wirkungslos und kostet Speicher
const ohneFx = /[#&]fx=aus(&|$)/.test(location.hash);
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: ohneFx }); if (!renderer.getContext()) renderer = null; } catch (e) { renderer = null; }
if (!renderer) document.documentElement.classList.add("nogl");
else {
  // 3D-Ansicht: der Seitentext ist nur für Screenreader da (visuell verborgen); seine Links stehen nicht in der Tab-Reihenfolge, sonst läge der Fokus auf Unsichtbarem
  // (Screenreader erreichen sie weiter über Links-Liste und Lesemodus, Kontaktwege stehen sichtbar unten)
  const textlinks = document.querySelectorAll("main.sr a[href]");
  textlinks.forEach(a => a.setAttribute("tabindex", "-1"));
  const vorbild = document.querySelector(".vorbild");
  const lade = cfg => ladeSzene(cfg, { schriften: loadFontsSpaeter });
  // Bis zu welcher Szene muss alles vor dem Start geladen sein? Normaler Einstieg am Anfang: nur die Eröffnung. #s=<Name oder Anker>: bis zu dieser Szene (der Kern baut sie der Reihe nach).
  // #p=<Zahl> (nicht am Anfang), gemerkte Scrollposition und unbekannte Anker: alle.
  const einstiegBis = () => {
    const h = new URLSearchParams(location.hash.slice(1)), alle = SEQ.length - 1;
    // #s=<Name, Alias oder Anker>; „karte“ und „uebersicht“ sind der Halt „karte“ der Eröffnung (Szene 0)
    if (h.has("s")) { const n = h.get("s"), k = SEQ.findIndex(c => c.name === n || (c.alias && c.alias.includes(n)) || (c.anchors && n in c.anchors)); return n === "karte" || n === "uebersicht" ? 0 : k < 0 ? alle : k; }
    if ((h.has("p") && +h.get("p") > .004) || scrollY > innerHeight * .1) return alle;
    return 0;
  };
  Promise.all([loadFonts().catch(() => {}), ...SEQ.slice(1, einstiegBis() + 1).map(lade)]).then(() => {
    const api = seite(renderer, SEQ, {
      lade,
      // das HTML-Vorbild (Name, am Handy auch die Unterzeile) deckt sich mit dem Startbild und bleibt, bis die Lettern ganz aufgestanden sind
      // (letzter Letter .5 + .7 s, Schlusspunkt bis 1,2 s, Überschwingen); erst dann blendet es aus, es steht nie versetzt neben dem Bild
      onFirstFrame() { if (vorbild) setTimeout(() => vorbild.classList.add("weg"), 1500); }
    });
    // Klick auf einen Menüpunkt, bevor die 3D-Ansicht bereit war (kopf-Skript in index.html merkt ihn): jetzt dorthin fahren
    window.__bereit = true;
    if (window.__vorab) api.zuSzene(window.__vorab);
    const lbl = document.getElementById("szene");
    // Szenenname nur nachführen, wenn die Seite sichtbar ist und sich der Fortschritt geändert hat (kein Dauer-Timer-Aufwand im Ruhezustand)
    let lp = -1;
    if (lbl) setInterval(() => { if (document.hidden || api.p() === lp) return; lp = api.p(); const st = api.state(); if (st) { lbl.textContent = (st.kind === "t" ? "→ " : "") + api.labelAt(lp); } }, 250);
  }).catch(e => { console.error(e); document.documentElement.classList.add("nogl"); textlinks.forEach(a => a.removeAttribute("tabindex")); });
}
