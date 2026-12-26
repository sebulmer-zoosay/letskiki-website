#!/usr/bin/env python3
"""Run after any change to style.css, menu.js, kiki.js, share.js or contact.js: python3 stamp.py

Phones keep an old copy of these files for a while. This adds a version, made from
the file's contents, to every link to them, so a changed file is always fetched fresh.
"""
import glob, hashlib, os, re

os.chdir(os.path.dirname(os.path.abspath(__file__)))
names = ("style.css", "menu.js", "kiki.js", "share.js", "contact.js")
version = {n: hashlib.sha256(open(n, "rb").read()).hexdigest()[:8] for n in names}
link = re.compile(r'(href|src)="[./]*(' + "|".join(map(re.escape, names)) + r')(?:\?v=\w*)?"')
for page in glob.glob("*.html") + glob.glob("fr-ca/*.html"):
    with open(page, encoding="utf-8", newline="") as f:
        old = f.read()
    new = link.sub(lambda m: f'{m[1]}="/{m[2]}?v={version[m[2]]}"', old)
    if new != old:
        with open(page, "w", encoding="utf-8", newline="") as f:
            f.write(new)
        print("updated", page)
