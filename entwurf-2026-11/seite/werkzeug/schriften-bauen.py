# Schriften der Seite verkleinern (Ergebnis wird eingecheckt, die Seite braucht dieses Skript nicht).
# Aufruf im Seitenordner:  python -I werkzeug/schriften-bauen.py
# Liest die vollständigen Schriften aus fonts/schriften.js (Newsreader Display 300 aufrecht und kursiv, Schibsted Grotesk 500, als Base64-TTF), behält nur die Zeichen, die die Seite braucht
# (Latin-1, Satzzeichen, Pfeile, Mathezeichen; die Seitentexte enthalten außerhalb davon nur ∆ Σ δ θ π ᵀ – – „ “ … → ↔ − ≥ in Kommentaren und Werten), Layout-Funktionen und
# Hinting bleiben erhalten, und schreibt
#   fonts/schibsted.js    (Schibsted Grotesk: wird für die Eröffnung gebraucht, lädt vor dem ersten 3D-Bild)
#   fonts/newsreader.js   (Newsreader aufrecht und kursiv: erst ab der zweiten Szene, lädt im Hintergrund)
#   fonts/JetBrainsMono.woff (Mockup-Schrift, vorher fonts/JetBrainsMono.ttf)
# Braucht fontTools (im System-Python vorhanden), kein Brotli (WOFF mit zlib).
import re, base64, io, sys, os
from fontTools import subset
from fontTools.ttLib import TTFont
UNI = "U+0020-007E,U+00A0-00FF,U+0394,U+03A3,U+03B4,U+03B8,U+03C0,U+2010-2027,U+2030,U+2039,U+203A,U+20AC,U+2190-2195,U+2212,U+2264,U+2265,U+2022"
def sub(data, flavor=None, uni=UNI):
    o = subset.Options(); o.layout_features = ["*"]; o.glyph_names = False; o.notdef_outline = True; o.name_IDs = ["*"]; o.hinting = True; o.flavor = flavor
    f = TTFont(io.BytesIO(data)); s = subset.Subsetter(o); s.populate(unicodes=subset.parse_unicodes(uni)); s.subset(f)
    b = io.BytesIO(); f.flavor = flavor; f.save(b); return b.getvalue()
src = open("fonts/schriften.js", encoding="utf-8").read()
F = {k: base64.b64decode(v) for k, v in re.findall(r'"([^"]+)": "([A-Za-z0-9+/=]+)"', src)}
b64 = lambda b: base64.b64encode(b).decode()
open("fonts/schibsted.js", "w", encoding="utf-8").write(
    "// Schibsted Grotesk 500, auf die gebrauchten Zeichen verkleinert (werkzeug/schriften-bauen.py), als Base64-TTF. Gebraucht ab dem Start (Eröffnung).\n"
    'export const SCHIBSTED = "%s";\n' % b64(sub(F["Schibsted Grotesk"])))
open("fonts/newsreader.js", "w", encoding="utf-8").write(
    "// Newsreader Display 300 aufrecht und kursiv, auf die gebrauchten Zeichen verkleinert (werkzeug/schriften-bauen.py), als Base64-TTF. Erst ab der zweiten Szene gebraucht (lädt im Hintergrund).\n"
    'export const NEWSREADER = "%s";\nexport const NEWSREADER_KURSIV = "%s";\n' % (b64(sub(F["Newsreader"])), b64(sub(F["Newsreader Italic"]))))
mono = open("fonts/JetBrainsMono.ttf", "rb").read() if os.path.exists("fonts/JetBrainsMono.ttf") else None
if mono:
    open("fonts/JetBrainsMono.woff", "wb").write(sub(mono, "woff", "U+0020-007E,U+00A0-00FF,U+2010-2027,U+2192,U+2212,U+2022"))
# Nicht gekürzt: die variablen Schriften Marke N4 (fonts/NewsreaderN4*.woff2) und Inter. Eine Begrenzung der Achsen (Gewicht, optische Größe) sparte rund 20 bis 35 %, verschob aber die gemessenen
# Textbreiten (Kamera und Weg um bis zu 0,03 Einheiten), und ein Zeichen-Subset allein sparte nichts (116 statt 116 KB): beide bleiben unverändert.
for n in ("schibsted.js", "newsreader.js", "JetBrainsMono.woff"):
    print(n, os.path.getsize("fonts/" + n))
