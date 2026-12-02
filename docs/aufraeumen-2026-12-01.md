# Aufräumvorschlag, Stand 01.12.2026

Bestand nach der Zusammenführung der Nacht (Quellzweig `fundament-2026-11`, Live-Linie `live-2026-12`). Dieses Dokument ist ein Vorschlag: Gelöscht oder verschoben ist nichts. Jede Stufe braucht Eriks Freigabe für genau diese Stufe.

## Überblick

| Was | Menge | Vorschlag |
|---|---|---|
| Arbeitskopien, ganz im Quellzweig enthalten, ohne offene Änderungen | 73 | Stufe 1: Arbeitskopie entfernen, Zweig bleibt als Marke erhalten |
| Arbeitskopien, enthalten, mit offenen Änderungen | 9 | Stufe 2: einzeln ansehen (Liste unten), Änderungen als Patch sichern, dann entfernen |
| Arbeitskopien mit eigenen Commits | 7 | bleiben, bis der Livegang durch ist (Liste unten) |
| Lokale Zweige | 115, davon 95 ganz im Quellzweig | Stufe 3: nach Stufe 1 die 95 enthaltenen Zweige löschen (Inhalt bleibt im Quellzweig) |
| Alte Entwürfe im Stamm des Quellzweigs | 1632 von 1849 Dateien (Ordner `entwurf-…`, `probe-…`, `neubau`, `standalone`; ohne die Gesamtfassung) | Stufe 4: Git-Marke `entwuerfe-archiv-2026-12` setzen, danach aus dem Zweig nehmen |
| Ordner `tmp/` (unversioniert) | 2,0 GB | Stufe 5: Inhalt listen, Erik entscheidet je Unterordner |
| Prüfordner `_pruefung/` (unversioniert) | 20 Ordner im Hauptordner, dazu in Helfer-Arbeitskopien | Stufe 5: Berichte der Nacht behalten, ältere Bildreihen nach Durchsicht entfernen |

Wiederherstellung: Stufe 1 und 3 nehmen nur Arbeitskopien und Zweignamen weg, deren Commits im Quellzweig liegen. Stufe 4 ist über die Git-Marke jederzeit zurückzuholen. Stufe 2 und 5 betreffen Dateien, die nirgends sonst liegen; dort gibt es ohne Sicherung keinen Weg zurück.

## Arbeitskopien mit eigenen Commits (bleiben vorerst)

| Zweig | Commits nicht im Quellzweig | Stand | Einordnung |
|---|---|---|---|
| `live-2026-12` | 22 | 01.12.2026 | Live-Linie: Stand für den Livegang, lokal, nicht gepusht |
| `themenseiten-2026-12` | 12 | 01.12.2026 | ganz in der Live-Linie enthalten |
| `name-umzug-main` | 12 | 30.11.2026 | ganz in der Live-Linie enthalten |
| `livegang-2026-11-26` | 10 | 30.11.2026 | ganz in der Live-Linie und in `origin/main` enthalten |
| `ladezeit-2026-12` | 12 | 01.12.2026 | ein Commit nicht in der Live-Linie; sein Inhalt ist in den Quellzweig übertragen |
| `veroeffentlichung` | 5 | 24.10.2026 | nirgends enthalten; alter Stand vor dem Neubau, vor dem Löschen ansehen |
| `wip-punkt-mechanik` (nur Zweig) | – | 24.10.2026 | nirgends enthalten; alter Versuch, vor dem Löschen ansehen |

Dazu die Helferzweige dieser Nacht (`worktree-agent-…`, `handy-…-2026-12`, `rep-breit-linie-2026-12`): Ihre Arbeit ist zusammengeführt; in ihren Arbeitskopien liegen noch unversionierte Belegbilder.

## Arbeitskopien mit offenen Änderungen (einzeln ansehen)

- `jan-erik-andersen.de/.claude/worktrees/umbau-betreuung` (Zweig `umbau-betreuung`):
    - ` M entwurf-2026-11/seite/werkzeug/sperre.mjs`
- `jan-erik-andersen.de/.claude/worktrees/umbau-eroeffnung` (Zweig `umbau-eroeffnung`):
    - ` M entwurf-2026-11/seite/haltepunkte/register.js`
    - ` M entwurf-2026-11/seite/werkzeug/sperre.mjs`
- `jan-erik-andersen.de/.claude/worktrees/umbau-migration` (Zweig `umbau-migration`):
    - ` M entwurf-2026-11/seite/werkzeug/sperre.mjs`
- `jan-erik-andersen.de/.claude/worktrees/umbau-neuewebsite` (Zweig `umbau-neuewebsite`):
    - ` M entwurf-2026-11/seite/werkzeug/sperre.mjs`
- `jan-erik-andersen.de/.claude/worktrees/umbau-schnittstellen` (Zweig `umbau-schnittstellen`):
    - ` M entwurf-2026-11/seite/haltepunkte/register.js`
    - ` M entwurf-2026-11/seite/werkzeug/sperre.mjs`
- `jan-erik-andersen.de/.claude/worktrees/umbau-shops` (Zweig `umbau-shops`):
    - ` M entwurf-2026-11/seite/haltepunkte/register.js`
    - ` M entwurf-2026-11/seite/werkzeug/sperre.mjs`
- `jan-erik-andersen.de/.claude/worktrees/umbau-zusammenarbeit` (Zweig `umbau-zusammenarbeit`):
    - ` M entwurf-2026-11/seite/werkzeug/sperre.mjs`
- `jan-erik-andersen.de/.claude/worktrees/zusammen-2026-11` (Zweig `zusammen-2026-11`):
    - ` M entwurf-2026-11/seite/haltepunkte/betreuung.js`
    - ` M entwurf-2026-11/seite/haltepunkte/eroeffnung.js`
    - ` M entwurf-2026-11/seite/haltepunkte/gestaltung.js`
    - ` M entwurf-2026-11/seite/haltepunkte/kontakt.js`
    - ` M entwurf-2026-11/seite/haltepunkte/migration.js`
    - ` M entwurf-2026-11/seite/haltepunkte/neuewebsite.js`
    - ` M entwurf-2026-11/seite/haltepunkte/register.js`
    - ` M entwurf-2026-11/seite/haltepunkte/schnittstellen.js`
    - ` M entwurf-2026-11/seite/haltepunkte/shops.js`
    - ` M entwurf-2026-11/seite/haltepunkte/werdegang.js`
    - ` M entwurf-2026-11/seite/haltepunkte/zusammenarbeit.js`
- `jan-erik-andersen.de/tmp/vorfuehrung-2026-11-14` (Zweig `(lose)`):
    - ` M entwurf-2026-11/seite/direkt.html`

## Arbeitskopien, enthalten und sauber (Stufe 1)

**Erledigt am 01.12.2026 (Erik: „aufräumen … aber archivieren“).** Die Liste unten enthielt irrtümlich den Hauptordner und die zwei losen Arbeitskopien `agent-a15a919d3a4338136` und `agent-a8c19d0c8cc095f18`; diese drei blieben unangetastet. Die übrigen 70 Arbeitskopien sind abgemeldet, ihre Zweige bestehen weiter.

- Ungetrackte Reste (Prüfordner, `tmp/` u. a., ohne `node_modules`) liegen in `tmp/archiv-arbeitskopien-2026-12-01/<zweig>/` mit gleichem relativem Pfad, rund 1,7 GB; Verzeichnis in `protokoll.tsv`. Drei gesperrte Ordner wurden kopiert und mit dem Original verglichen statt verschoben.
- 22 Ordner unter `.claude/worktrees/` konnten wegen Windows-Sperren nicht ganz gelöscht werden. Ihr Inhalt stimmt Datei für Datei mit dem Zweig überein (plus `node_modules`); Löschen liegt Erik als Aufräumkarte vor.

| Zweig | letzter Commit | Ort |
|---|---|---|
| `kern-kreis` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/kern-kreis` |
| `kern-technik` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/kern-technik` |
| `szene-betreuung` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-betreuung` |
| `szene-gestaltung` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-gestaltung` |
| `szene-kontakt` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-kontakt` |
| `szene-migration` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-migration` |
| `szene-neuewebsite` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-neuewebsite` |
| `szene-schnittstellen` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-schnittstellen` |
| `szene-shops` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-shops` |
| `szene-werdegang` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-werdegang` |
| `szene-zusammenarbeit` | 2026-11-09 | `jan-erik-andersen.de/.claude/worktrees/szene-zusammenarbeit` |
| `umbau-gestaltung` | 2026-11-10 | `jan-erik-andersen.de/.claude/worktrees/umbau-gestaltung` |
| `umbau-werdegang` | 2026-11-10 | `jan-erik-andersen.de/.claude/worktrees/umbau-werdegang` |
| `probe-fahrt` | 2026-11-11 | `jan-erik-andersen.de/.claude/worktrees/probe-fahrt` |
| `raum-betreuung` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-betreuung` |
| `raum-gestaltung` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-gestaltung` |
| `raum-kontakt` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-kontakt` |
| `raum-migration` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-migration` |
| `raum-schnittstellen` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-schnittstellen` |
| `raum-shops` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-shops` |
| `raum-werdegang` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-werdegang` |
| `raum-zusammen` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-zusammen` |
| `raum-zusammenarbeit` | 2026-11-12 | `jan-erik-andersen.de/.claude/worktrees/raum-zusammenarbeit` |
| `eroeffnung-tisch-2026-11` | 2026-11-19 | `jan-erik-andersen.de/.claude/worktrees/agent-ad86849b9224e5e34` |
| `gestaltung-wand-2026-11` | 2026-11-19 | `jan-erik-andersen.de/.claude/worktrees/agent-aaacd9f249342156b` |
| `slomo-2026-11` | 2026-11-19 | `jan-erik-andersen.de/.claude/worktrees/agent-aa03b76a346bdbc5c` |
| `szene-shops-sst-nachbau` | 2026-11-19 | `jan-erik-andersen.de/.claude/worktrees/agent-a34794524d797d6b6` |
| `vorspann-ges-bet-2026-11` | 2026-11-19 | `jan-erik-andersen.de/.claude/worktrees/agent-a2e6456e40f329540` |
| `vorspann-mig-sst-2026-11` | 2026-11-19 | `jan-erik-andersen.de/.claude/worktrees/agent-aaeab2e0f86d96072` |
| `vorspann-wer-zus-kon-2026-11` | 2026-11-19 | `jan-erik-andersen.de/.claude/worktrees/agent-a6af2ff90814e9340` |
| `zus-gesamt-2026-11` | 2026-11-19 | `jan-erik-andersen.de/.claude/worktrees/agent-a8dcc3a989c3e928f` |
| `flieger-2026-11` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-a36973fe396e68795` |
| `werdegang-treppe-2026-11` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-a0d89600d6d0d395b` |
| `worktree-agent-a030fc1e3e156da60` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-a030fc1e3e156da60` |
| `worktree-agent-a11e3db2d5b4fd3bc` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-a11e3db2d5b4fd3bc` |
| `worktree-agent-a5af6a26c7487abfe` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-a5af6a26c7487abfe` |
| `worktree-agent-a703c2f0a5539db78` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-a703c2f0a5539db78` |
| `worktree-agent-a87676ac7890137da` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-a87676ac7890137da` |
| `worktree-agent-a93adf474be927da2` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-a93adf474be927da2` |
| `worktree-agent-aa88378a1b82f9667` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-aa88378a1b82f9667` |
| `worktree-agent-ab57891e305aa9020` | 2026-11-20 | `jan-erik-andersen.de/.claude/worktrees/agent-ab57891e305aa9020` |
| `worktree-agent-a0d031288f2fc8407` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a0d031288f2fc8407` |
| `worktree-agent-a140db16200ccd774` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a140db16200ccd774` |
| `worktree-agent-a33262ea357beb12f` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a33262ea357beb12f` |
| `worktree-agent-a400ea05a5ab6ecfc` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a400ea05a5ab6ecfc` |
| `worktree-agent-a42dfaab5d6cca621` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a42dfaab5d6cca621` |
| `worktree-agent-a46c49f2c52ddf77e` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a46c49f2c52ddf77e` |
| `worktree-agent-a51d5850dd797622f` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a51d5850dd797622f` |
| `worktree-agent-a69517c0c69c121e1` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a69517c0c69c121e1` |
| `worktree-agent-a7bc54df23e1efe34` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a7bc54df23e1efe34` |
| `worktree-agent-a9008c0c06814ba53` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-a9008c0c06814ba53` |
| `worktree-agent-ac60e6c7a44a569d6` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-ac60e6c7a44a569d6` |
| `worktree-agent-acea320ab2fbbe03e` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-acea320ab2fbbe03e` |
| `worktree-agent-ad6fbdd7482cbc60b` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-ad6fbdd7482cbc60b` |
| `worktree-agent-ae20fa704d94b20d7` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-ae20fa704d94b20d7` |
| `worktree-agent-af464f08ace9ea2fe` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-af464f08ace9ea2fe` |
| `worktree-agent-af76a6386064e9ff2` | 2026-11-22 | `jan-erik-andersen.de/.claude/worktrees/agent-af76a6386064e9ff2` |
| `worktree-agent-ac81dbc20b0475b32` | 2026-11-23 | `jan-erik-andersen.de/.claude/worktrees/agent-ac81dbc20b0475b32` |
| `handy-eroeffnung-varianten` | 2026-11-30 | `jan-erik-andersen.de/.claude/worktrees/handy-eroeffnung` |
| `name-umzug-signatur` | 2026-11-30 | `jan-erik-andersen.de/.claude/worktrees/name-umzug-signatur` |
| `(lose)` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-a15a919d3a4338136` |
| `(lose)` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-a8c19d0c8cc095f18` |
| `breit-modelle-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-a674758d2310e1b79` |
| `fundament-2026-11` | 2026-12-01 | `jan-erik-andersen.de` |
| `handy-ausschnitt-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-a564200efb0a6e907` |
| `handy-bildschirme-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/handy-bildschirme` |
| `handy-leistung-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-ad84ff496067e32ec` |
| `handy-linie-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-a89069bad3bf2ab04` |
| `handy-stil-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-a0f41d3d2762ee48f` |
| `handy-streng-schleife` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-a1ba04286f3b64387` |
| `handy-womit-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-ad463c0fd5db20ac0` |
| `rechtsseiten-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-a14e57b0abc50e3e9` |
| `rep-breit-linie-2026-12` | 2026-12-01 | `jan-erik-andersen.de/.claude/worktrees/agent-ab4d85695e35a2eba` |

## Alte Entwürfe und Altbestand im Stamm des Quellzweigs (Stufe 4)

**Erledigt am 01.12.2026 (Erik: „ja archivieren aber ich will sie mir noch ansehen können“).** Git-Marke `entwuerfe-archiv-2026-12` gesetzt, danach 1632 Dateien in `entwurf-…` (ohne `entwurf-2026-11-traeger/gesamt/`), `probe-…`, `neubau/` und `standalone/` aus dem Zweig genommen. Der Probebau (`live-bauen.mjs --trocken`) liefert vorher und nachher dasselbe. Die übrigen Ordner der Tabelle (`ai/`, `logos/`, `marke/`, `en/` usw.) blieben.

Zum Ansehen: Arbeitskopie `../jea-entwuerfe-archiv` auf der Marke, gegen Entfernen gesperrt. Darin `ansehen.cmd` (Server auf Port 8472) und die Übersicht `entwuerfe.html` mit allen 53 Entwurfsseiten; die ungetrackten Prüfordner und tmp-Reste der alten Entwürfe liegen dort am selben Pfad. Zurückholen eines Ordners: `git checkout entwuerfe-archiv-2026-12 -- <ordner>`.

Die neue Website braucht aus dem Quellzweig nur `entwurf-2026-11-traeger/gesamt/`, `de/`, `404.html`, `scripts/`, `docs/` und die Dateien, die `scripts/live-bauen.liste` nennt. Alles Übrige ist Entwurfsgeschichte:

| Ordner | Dateien |
|---|---|
| `entwurf-2026-11/` | 518 |
| `entwurf-2026-11-traeger/` | 418 |
| `entwurf-2026-11-stadt/` | 275 |
| `neubau/` | 97 |
| `entwurf-2026-10-b-raumtext/` | 31 |
| `entwurf-2026-10-b-raumtext-2/` | 26 |
| `ai/` | 26 |
| `logos/` | 25 |
| `entwurf-2026-11-film/` | 21 |
| `probe-eroeffnung/` | 19 |
| `entwurf-2026-11-test-marke/` | 19 |
| `entwurf-2026-11-zeichnung/` | 16 |
| `standalone/` | 15 |
| `entwurf-2026-10-b-blatt/` | 15 |
| `entwurf-2026-10/` | 15 |
| `en/` | 15 |
| `marke/` | 14 |
| `probe-fahrt/` | 13 |
| `entwurf-2026-10-b-konstruktion-2/` | 13 |
| `entwurf-2026-10-b-mischung-2/` | 12 |
| `entwurf-2026-10-b-mischung/` | 12 |
| `entwurf-2026-10-b-konstruktion-7/` | 12 |
| `entwurf-2026-10-b-konstruktion-6/` | 12 |
| `entwurf-2026-10-b-konstruktion-5/` | 12 |
| `entwurf-2026-10-b-konstruktion-4/` | 12 |
| `entwurf-2026-10-b-konstruktion-3/` | 12 |
| `entwurf-2026-10-b-konstruktion/` | 12 |
| `entwurf-2026-10-b-geraete/` | 12 |
| `entwurf-2026-11-einfach/` | 11 |
| `entwurf-2026-10-c/` | 11 |
| `entwurf-2026-10-b-hell/` | 11 |
| `entwurf-2026-10-b/` | 11 |
| `entwurf-2026-10-a/` | 11 |
| `css/` | 11 |
| `entwurf-2026-11-test-fliesstext/` | 8 |
| `entwurf-2026-10-test-vorspann/` | 8 |
| `entwurf-2026-10-b-linie/` | 8 |
| `entwurf-2026-11-rohschnitt/` | 7 |
| `docs/` | 6 |
| `entwurf-2026-11-test-stadt/` | 5 |
| `leistungen/` | 4 |
| `fonts/` | 4 |
| `scripts/` | 3 |
| `de/` | 3 |
| `ueber/` | 1 |
| `projekte/` | 1 |
| `preise/` | 1 |
| `kontakt/` | 1 |
| `faq/` | 1 |
| `.github/` | 1 |
| `.claude/` | 1 |

Der Live-Bau (`scripts/live-bauen.mjs`) holt seine 77 Dateien aus `entwurf-2026-11-traeger/gesamt/` und vier weitere aus dem Stamm; aus den alten Entwurfsordnern holt er nichts. Vor Stufe 4 trotzdem einmal bauen und das Ergebnis mit dem Stand davor vergleichen.

## Nicht angefasst

- Die englische Fassung (`en/`), die alten Seiten im Stamm (`css/`, alte `index.html`) und die Weiterleitungsseiten auf `main` gehören nicht zu diesem Vorschlag.
- Die zwei Word-Dateien im Hauptordner (Texte zur Überarbeitung, Briefing und Vergleich, 25.11.2026) sind Arbeitsmaterial und bleiben liegen.

## Nachtrag 02.12.2026: Fragen 1 bis 5 mit Erik

Alles Gesicherte liegt im Archivordner `../jea-entwuerfe-archiv/` (nicht in Git).

1. **Reste der 22 halb abgebauten Arbeitskopien** (Erik: „Ja, weg damit“): über `tmp/papierkorb-werkbaenke-2026-12-02/` entfernt; Inhalt war gleich dem jeweiligen Zweig.
2. **Zweignamen** (Erik: „Ja, weg damit“): 84 Zweige gelöscht, die vollständig in `fundament-2026-11` enthalten waren. Name und Stand je Zweig in `tmp/zweige-geloescht-2026-12-02.txt`; zurückholen mit `git branch <name> <sha>`. `entwuerfe-2026-10` hat `git branch -d` verweigert und bleibt.
3. **Acht Arbeitskopien mit offenen Änderungen** (`umbau-*`, `zusammen-2026-11`; Erik: „Ja, sichern und abbauen“): Änderungen als `aenderungen.patch`, Reste und Stand je Arbeitskopie unter `werkbank-zettel/<zweig>/`; bei `zusammen-2026-11` waren nur Zeilenenden geändert, die Dateien liegen unter `dateien/`. Arbeitskopien entfernt, Zweige bleiben. Ein leerer Ordnerrest `.claude/worktrees/umbau-neuewebsite/tmp` ist von Windows noch gesperrt; sein Inhalt liegt im Archiv.
4. **tmp-Ordner** (Erik: „Ins Archiv packen“): 180 Einträge nach `rumpelkammer-2026-12-02/` verschoben. In `tmp/` bleiben die Sicherung `archiv-arbeitskopien-2026-12-01/`, `projekt-fotos/` und die Listen dieser Aufräumrunde.
5. **Ladezeit-Werkstatt** (Erik: „Zettel auf die Board-Karte“): Arbeitskopien `../jea-tbt`, `../jea-tbt-live` und `ladezeit-2026-12` entfernt, offene Änderungen, Messungen (`tmp/lh-ladezeit`, `tmp/ladezeit`) unter `ladezeit-werkstatt-2026-12/`. Zwei nie getestete Verbesserungen (Bilder vor dem Zeigen dekodieren, Pause vor dem ersten Messen in `seite.js`) stehen als Karte „zwei Ladezeit-Zettel am Handy ausprobieren“ auf dem Board „Clautz“.
