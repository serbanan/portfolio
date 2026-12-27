#!/usr/bin/env python3
"""Create the smaller image sizes and the social preview for each project.

Run from the repository root after adding or replacing project images:

    pip install pillow beautifulsoup4
    python3 scripts/make_images.py

For every image listed on the homepage this writes, next to the original:
    01-640.webp, 01-960.webp   smaller sizes, used through srcset
    social.jpg                 1200x630 preview for shared links (first two images)

Files that are already newer than their original are left alone.
"""
import json
import os
from concurrent.futures import ProcessPoolExecutor

from bs4 import BeautifulSoup
from PIL import Image, ImageOps

SIZES = (640, 960)


def outdated(target, *sources):
    return not os.path.exists(target) or any(
        os.path.getmtime(s) > os.path.getmtime(target) for s in sources)


def make_sizes(path):
    base = path[: -len(".webp")]
    for size in SIZES:
        target = f"{base}-{size}.webp"
        if not outdated(target, path):
            continue
        with Image.open(path) as im:
            w, h = im.size
            # Cover a 4:5 box of this width, so landscape images stay sharp
            # in the 4:5 mobile carousel.
            scale = min(1, max(size / w, size * 1.25 / h))
            im.resize((round(w * scale), round(h * scale)), Image.LANCZOS).save(
                target, quality=80, method=6)


def make_social(paths):
    target = os.path.join(os.path.dirname(paths[0]), "social.jpg")
    if not outdated(target, *paths[:2]):
        return
    canvas = Image.new("RGB", (1200, 630), "white")
    images = []
    for path in paths[:2]:
        with Image.open(path) as im:
            images.append(ImageOps.contain(im.convert("RGB"), (560, 570), Image.LANCZOS))
    gap = 30
    x = (1200 - sum(i.width for i in images) - gap * (len(images) - 1)) // 2
    for im in images:
        canvas.paste(im, (x, (630 - im.height) // 2))
        x += im.width + gap
    canvas.save(target, quality=88, optimize=True, progressive=True)


if __name__ == "__main__":
    with open("index.html", encoding="utf-8") as f:
        rows = BeautifulSoup(f.read(), "html.parser").select(".project-row")
    projects = [[p.lstrip("/") for p in json.loads(r["data-images"])] for r in rows]
    with ProcessPoolExecutor() as pool:
        list(pool.map(make_sizes, [p for project in projects for p in project]))
        list(pool.map(make_social, projects))
