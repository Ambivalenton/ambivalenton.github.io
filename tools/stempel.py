#!/usr/bin/env python3
"""Versioniert die gemeinsamen Dateien (site.css, site.js, sonnen.js, minimal.css) in allen HTML-Seiten.

GitHub Pages erlaubt Browsern, Dateien zehn Minuten zwischenzuspeichern. Ohne Version
kann eine neue Seite mit einem alten Stylesheet erscheinen. Das Skript hängt an jeden
Verweis den Anfang der Prüfsumme an (/site.css?v=…). Nach jeder Änderung an einer davon
einmal ausführen. Weitere Ordner (die App-Seiten in den Repositorys
allgorithmus und open-v) können als Argumente folgen:

    python3 tools/stempel.py ../allgorithmus ../open-v/docs
"""
import hashlib
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
stamps = {name: hashlib.sha256((root / name).read_bytes()).hexdigest()[:10] for name in ("site.css", "site.js", "sonnen.js", "minimal.css")}
folders = [root] + [pathlib.Path(arg).resolve() for arg in sys.argv[1:]]
for folder in folders:
    for page in sorted(folder.rglob("*.html")):
        if any(part.startswith(".") or part in ("build", "app", "node_modules") for part in page.relative_to(folder).parts):
            continue
        text = page.read_text(encoding="utf-8")
        new = text
        for name, stamp in stamps.items():
            # Nur der absolute Verweis auf die gemeinsame Datei, nicht etwa ../assets/site.css.
            new = re.sub(r'"/' + re.escape(name) + r'(\?v=[0-9a-f]+)?"', f'"/{name}?v={stamp}"', new)
        if new != text:
            page.write_text(new, encoding="utf-8")
            print(f"{page}: {stamps}")
