#!/usr/bin/env python3
"""Misst die Überschriften der Ansicht „Minimalismus“ und schreibt die Maße in die HTML-Dateien.

Jede Zeile mit der Klasse „z“ füllt ihre Spalte genau aus. Dafür braucht sie vier Werte in em:
Breite (--w), Vorbreite links (--l), Überstand über die Versalhöhe (--o) und Unterlänge (--u).
Gemessen wird an den gezeichneten Buchstaben, deshalb stehen auch runde und kursive bündig.
Nach jeder Änderung an einer solchen Zeile oder an den Schriften ausführen:

    python3 tools/zeilen_masse.py http://127.0.0.1:8124 minimal/index.html ../allgorithmus/minimal/index.html …

Die Seiten müssen unter der angegebenen Adresse erreichbar sein (lokaler Webserver).
Braucht Node mit Playwright sowie Pillow.
"""
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile

from PIL import Image

NODE = r"""
const { chromium } = require('playwright');
const [url, out] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 4200, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
  const count = await page.evaluate(async () => {
    await Promise.all([...document.fonts].map((font) => font.load().catch(() => {})));
    window.zeilen = [...document.querySelectorAll('.satz .z')].map((el) => el.cloneNode(true));
    document.body.innerHTML = '<div id="probe" class="satz" style="container-type:normal;position:fixed;left:300px;top:250px"></div>';
    document.body.style.background = '#000';
    return window.zeilen.length;
  });
  const rows = [];
  for (let i = 0; i < count; i++) {
    const base = await page.evaluate((i) => {
      const probe = document.querySelector('#probe');
      const el = window.zeilen[i];
      el.style.cssText += ';font-size:200px;line-height:1;margin:0;padding:0;color:#fff;text-box:normal;-webkit-text-fill-color:#fff';
      el.querySelectorAll('*').forEach((k) => { k.style.color = '#fff'; });
      const mark = document.createElement('i');
      mark.style.cssText = 'display:inline-block;width:0;height:0';
      const cap = document.createElement('i');
      cap.style.cssText = 'display:inline-block;width:0;height:1cap';
      probe.replaceChildren(el);
      el.append(mark, cap);
      const r = { y: mark.getBoundingClientRect().bottom, x: el.getBoundingClientRect().left, cap: cap.getBoundingClientRect().height, text: el.textContent };
      mark.remove(); cap.remove();
      return r;
    }, i);
    const file = `${out}/${i}.png`;
    await page.screenshot({ path: file });
    rows.push({ ...base, file });
  }
  console.log(JSON.stringify(rows));
  await browser.close();
})();
"""


def measure(url):
    with tempfile.TemporaryDirectory() as folder:
        script = pathlib.Path(folder, "messen.js")
        script.write_text(NODE)
        env = dict(os.environ)
        env.setdefault("NODE_PATH", subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip())
        run = subprocess.run(["node", str(script), url, folder], capture_output=True, text=True, env=env)
        if run.returncode:
            sys.exit(run.stderr)
        for row in json.loads(run.stdout):
            ink = Image.open(row["file"]).convert("L").point(lambda v: 255 if v > 48 else 0).getbbox()
            if ink[2] >= 4190:
                sys.exit(f"Zeile zu lang zum Messen: {row['text']}")
            em = 200
            yield {
                "text": row["text"],
                "w": (ink[2] - ink[0]) / em,
                "l": (ink[0] - row["x"]) / em,
                "o": max(0, (row["y"] - row["cap"] - ink[1]) / em),
                "u": max(0, (ink[3] - row["y"]) / em),
            }


def main():
    host, *files = sys.argv[1:]
    for name in files:
        path = pathlib.Path(name).resolve()
        html = path.read_text()
        route = re.search(r'<link rel="canonical" href="https://[^/]+(/[^"]*)"', html)[1]
        rows = list(measure(host + route))
        tags = list(re.finditer(r'<span class="z\b([^"]*)"(?: style="([^"]*)")?', html))
        if len(tags) != len(rows):
            sys.exit(f"{name}: {len(tags)} Zeilen im Text, {len(rows)} gemessen")
        out, last = [], 0
        for tag, row in zip(tags, rows):
            own = ";".join(p for p in (tag[2] or "").split(";") if p and not re.match(r"--[wlou]:", p))
            sizes = f"--w:{row['w']:.3f};--l:{row['l']:.3f};--o:{row['o']:.3f};--u:{row['u']:.3f}"
            out += [html[last:tag.start()], f'<span class="z{tag[1]}" style="{own + ";" if own else ""}{sizes}"']
            last = tag.end()
        path.write_text("".join(out) + html[last:])
        print(name, len(rows), "Zeilen gemessen")


main()
