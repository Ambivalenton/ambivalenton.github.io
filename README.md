# Ambivalenton

Website von Ambivalenton auf GitHub Pages: https://ambivalenton.github.io/

| Adresse | Inhalt | Quelle |
| --- | --- | --- |
| `/` | Startseite, Impressum, Datenschutz | dieses Repository |
| `/allgorithmus/` | Allgorithmus | [allgorithmus](https://github.com/Ambivalenton/allgorithmus), `index.html` |
| `/open-v/` | Öpen‑V | [open-v](https://github.com/Ambivalenton/open-v), `docs/index.html` |

GitHub Pages liefert `/allgorithmus/` und `/open-v/` immer aus den gleichnamigen Repositorys aus. Deshalb liegen die beiden App-Seiten dort, ihre Screenshots daneben (`assets/app/` bzw. `docs/assets/web/`). Gemeinsam genutzt werden von hier `site.css`, `site.js` und `assets/` (Schriften, Galaxien, Logo, Favicons); die App-Seiten verweisen mit absoluten Pfaden darauf. Die Schriften Fraunces, Atkinson Hyperlegible Next und Martian Mono stehen unter der SIL Open Font License 1.1, die Lizenztexte liegen in `assets/fonts/`.

## Die ruhige Ansicht

Der Knopf „Minimalismus“ (das Buch oben rechts) führt von jeder Seite zu ihrer ruhigen Fassung: `minimal/index.html` hier, `minimal/index.html` in allgorithmus und `docs/minimal/index.html` in open-v. Alle drei teilen sich `minimal.css`, brauchen kein JavaScript und nutzen Schriften aus `assets/fonts/minimal/` (SIL Open Font License 1.1, Lizenztexte liegen daneben). Impressum und Datenschutz zeigen mit `?minimal` denselben Text in dieser Gestaltung.

Überschriften füllen die Spalte auf den Punkt genau. Die Maße dafür stehen im HTML und müssen nach jeder Änderung an einer `.z`-Zeile neu bestimmt werden (benötigt Playwright, Pillow und einen lokalen Server mit allen drei Seiten):

```bash
python3 tools/zeilen_masse.py http://127.0.0.1:8124 minimal/index.html ../allgorithmus/minimal/index.html ../open-v/docs/minimal/index.html
```

## Versionsmarken

Nach jeder Änderung an `site.css`, `site.js`, `sonnen.js` oder `minimal.css` die Versionsmarken setzen, auch in den App-Seiten, wenn deren Repositorys daneben ausgecheckt sind:

```bash
python3 tools/stempel.py ../allgorithmus ../open-v/docs
```

## Alte Adressen

| Alt | Neu |
| --- | --- |
| `/allgorithmus/apps/allgorithmus/`, `/learnaut/apps/…` | `/allgorithmus/` |
| `/allgorithmus/apps/oepen-v/` | `/open-v/` |
| `/allgorithmus/impressum/`, `/allgorithmus/datenschutz/` | `/impressum/`, `/datenschutz/` |
| `/openv-release/…`, `/openv-privacy/` | `/open-v/…`, `/open-v/privacy/` |

Die Weiterleitungen für `openv-release` und `openv-privacy` greifen nur, solange es keine Repositorys mit diesen Namen gibt. Tiefere Pfade fängt `404.html` ab.
