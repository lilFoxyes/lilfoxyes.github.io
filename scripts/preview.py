# -*- coding: utf-8 -*-
"""Draws the picture people see when a link of the site is shared: the top of each page, at 1200 x 630.

    npm run build && python scripts/preview.py

Needs Playwright and Pillow. Writes public/preview/<lang>.png and <lang>-<project>.png, so build again afterwards.
Run it whenever a title, a summary or the figure of a project changes.
"""
import functools
import http.server
import io
import os
import threading

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST, OUT = os.path.join(ROOT, "dist"), os.path.join(ROOT, "public", "preview")
STYLE = """
.top, .skip, .actions, .wall figcaption { display: none !important; }
.hero, .case-head { height: 630px; padding: 0 64px 34px !important; gap: 56px !important; align-content: center; align-items: center; }
.hero .role { font-size: 29px; white-space: nowrap; }
.hero .pitch { display: none; }
.hero h1 { font-size: 92px; }
.case-head { grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); }
.case-head h1 { font-size: 78px; }
.case-head .pitch { font-size: 31px; line-height: 1.35; margin: 26px 0 0; }
.case-head .pitch ~ p { display: none; }
.case-head .figure span { font-size: 25px; line-height: 1.3; }
.hero::after, .case-head::after { content: "lilfoxyes.github.io"; position: absolute; left: 64px; top: 566px; font-size: 24px; }
"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    """The built site, without a line per request."""

    def log_message(self, *args):
        """Say nothing."""


def pages():
    """The addresses that have a page. Returns: list of (path, file name of the picture)."""
    found = []
    for folder, _, files in os.walk(DIST):
        if "index.html" in files:
            parts = os.path.relpath(folder, DIST).replace("\\", "/").strip(".").split("/")
            lang = "pt" if parts[0] == "pt" else "en"
            slug = parts[-1] if "work" in parts else ""
            path = "/" + "/".join(p for p in parts if p)
            found.append((path.rstrip("/") + "/", f"{lang}-{slug}.png" if slug else f"{lang}.png"))
    return sorted(found)


def main():
    """Serve the build, photograph the top of every page and save it with few colors."""
    os.makedirs(OUT, exist_ok=True)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=DIST))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        browser = pw.firefox.launch()
        context = browser.new_context(viewport={"width": 1200, "height": 630}, color_scheme="light", locale="en-US", reduced_motion="reduce")
        page = context.new_page()
        for path, name in pages():
            page.goto(f"http://127.0.0.1:{server.server_port}{path}")
            page.add_style_tag(content=STYLE)
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(300)
            shot = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
            shot.quantize(96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(os.path.join(OUT, name), optimize=True)
            print(name, shot.size, os.path.getsize(os.path.join(OUT, name)) // 1024, "KB")
        browser.close()
    server.shutdown()


if __name__ == "__main__":
    main()
