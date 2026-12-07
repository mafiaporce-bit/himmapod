#!/usr/bin/env python3
"""Assemble Himma's single-file index.html from src/."""
import json, pathlib, urllib.parse, base64, io
from PIL import Image, ImageDraw
ROOT = pathlib.Path(__file__).parent; SRC = ROOT / "src"; ASSETS = ROOT / "assets"; ASSETS.mkdir(exist_ok=True)

def icon(s):
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(img); r = int(s * .22)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=r, fill=(27, 91, 224, 255))
    w = max(3, int(s * .085)); sc = s / 64
    P = lambda pts: [(x * sc, y * sc) for x, y in pts]
    d.ellipse([(32 - 6.5) * sc, (12 - 6.5) * sc, (32 + 6.5) * sc, (12 + 6.5) * sc], fill="white")
    d.line(P([(17, 17), (24, 28), (32, 30), (40, 28), (47, 17)]), fill="white", width=w, joint="curve")
    d.line(P([(32, 30), (32, 42)]), fill="white", width=w)
    d.line(P([(32, 42), (24, 54)]), fill="white", width=w); d.line(P([(32, 42), (40, 54)]), fill="white", width=w)
    for (x, y) in [(17, 17), (47, 17), (24, 54), (40, 54)]:
        d.ellipse([(x * sc) - w / 2, (y * sc) - w / 2, (x * sc) + w / 2, (y * sc) + w / 2], fill="white")
    m = Image.new("L", (s, s), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, s - 1, s - 1], radius=r, fill=255); img.putalpha(m); return img

b64 = {}
for s, n in [(512, "icon-512.png"), (192, "icon-192.png"), (180, "apple-touch-icon.png")]:
    im = icon(s); im.save(ASSETS / n, optimize=True); buf = io.BytesIO(); im.save(buf, format="PNG", optimize=True); b64[s] = base64.b64encode(buf.getvalue()).decode()

LOGO = ("<svg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg' aria-hidden='true'><rect width='64' height='64' rx='14' fill='#1B5BE0'/>"
        "<circle cx='32' cy='12' r='6.5' fill='#fff'/><g fill='none' stroke='#fff' stroke-width='5.5' stroke-linecap='round' stroke-linejoin='round'>"
        "<path d='M17 17 24 28 32 30 40 28 47 17'/><path d='M32 30v12M32 42l-8 12M32 42l8 12'/></g></svg>")
body = (SRC / "body.html").read_text().replace("<!--LOGO-->", LOGO)
css = (SRC / "style.css").read_text()
js = (SRC / "i18n.js").read_text() + "\n" + (SRC / "app.js").read_text()
p2 = SRC / "part2.js"
if p2.exists(): js += "\n/* ================= PART 2 ================= */\n" + p2.read_text()
p3 = SRC / "part3.js"
if p3.exists(): js += "\n/* ================= PART 3 ================= */\n" + p3.read_text()
ap = SRC / "android.js"
if ap.exists(): js += "\n/* ================= ANDROID APP ================= */\n" + ap.read_text()
manifest = {"name": "Himma — Support for People of Determination", "short_name": "Himma", "start_url": "./", "display": "standalone", "background_color": "#EEF3FC", "theme_color": "#1B5BE0",
            "icons": [{"src": "data:image/png;base64," + b64[192], "sizes": "192x192", "type": "image/png"}, {"src": "data:image/png;base64," + b64[512], "sizes": "512x512", "type": "image/png"}]}
mf = "data:application/manifest+json," + urllib.parse.quote(json.dumps(manifest, separators=(",", ":")))
html = f"""<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Himma — Support for People of Determination</title>
<meta name="description" content="Himma helps People of Determination and their families in the UAE: reminders, letters read aloud, accessible places and benefits.">
<meta name="theme-color" content="#EEF3FC">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Noto+Sans+Arabic:wght@400;500;600;700;800&display=swap">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="apple-mobile-web-app-title" content="Himma">
<link rel="manifest" href="{mf}">
<link rel="icon" type="image/png" href="data:image/png;base64,{b64[192]}">
<link rel="apple-touch-icon" href="data:image/png;base64,{b64[180]}">
<style>
{css}
</style>
</head>
<body>
{body}
<script>
{js}
</script>
</body>
</html>
"""
(ROOT / "index.html").write_text(html); print("index.html", len(html), "bytes")
