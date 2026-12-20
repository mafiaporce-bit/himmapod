#!/usr/bin/env python3
"""Assemble Himmapod's single-file index.html from src/."""
import json, pathlib, urllib.parse, base64, io
from PIL import Image, ImageDraw
ROOT = pathlib.Path(__file__).parent; SRC = ROOT / "src"; ASSETS = ROOT / "assets"; ASSETS.mkdir(exist_ok=True)

SYMBOL = Image.open(ROOT / "brand" / "himmapod-symbol.png").convert("RGBA")
FULL = Image.open(ROOT / "brand" / "himmapod-logo.png").convert("RGBA")

def fit(img, w, h):
    im = img.copy(); im.thumbnail((w, h), Image.LANCZOS); return im

def icon(s, radius=.22, scale=.70):
    """The wheelchair-and-hand symbol on a white rounded square (app icon, favicon, launcher)."""
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    m = Image.new("L", (s, s), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * radius), fill=255)
    bg = Image.new("RGBA", (s, s), (255, 255, 255, 255)); img.paste(bg, (0, 0), m)
    sym = fit(SYMBOL, int(s * scale), int(s * scale)); img.alpha_composite(sym, ((s - sym.width) // 2, (s - sym.height) // 2))
    return img

def small(img):
    """Flat logo colours: a 64-colour palette keeps it sharp and much smaller."""
    return img.quantize(colors=64, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)

def data_uri(img):
    buf = io.BytesIO(); small(img).save(buf, format="PNG", optimize=True); return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()

b64 = {}
for s, n in [(512, "icon-512.png"), (192, "icon-192.png"), (180, "apple-touch-icon.png")]:
    im = small(icon(s)); im.save(ASSETS / n, optimize=True); buf = io.BytesIO(); im.save(buf, format="PNG", optimize=True); b64[s] = base64.b64encode(buf.getvalue()).decode()

MARK_URI = data_uri(icon(128, radius=.24, scale=.74))
LOGO = f'<img class="mark" src="{MARK_URI}" alt="" aria-hidden="true">'
FULL_URI = data_uri(fit(FULL, 420, 420))
body = (SRC / "body.html").read_text().replace("<!--LOGO-->", LOGO)
css = (SRC / "style.css").read_text()
js = f"const LOGO_FULL = '{FULL_URI}';\n" + (SRC / "i18n.js").read_text() + "\n" + (SRC / "app.js").read_text()
p2 = SRC / "part2.js"
if p2.exists(): js += "\n/* ================= PART 2 ================= */\n" + p2.read_text()
gd = SRC / "guides.js"
if gd.exists(): js += "\n/* ================= STEP-BY-STEP GUIDES ================= */\n" + gd.read_text()
p3 = SRC / "part3.js"
if p3.exists(): js += "\n/* ================= PART 3 ================= */\n" + p3.read_text()
vq = ROOT / "vendor" / "qrcode.min.js"
if vq.exists(): js += "\n/* ================= vendor: QR code ================= */\n" + vq.read_text()
for extra in ("board.js", "safety.js", "proactive.js", "share.js", "map.js", "mission.js", "familysupport.js", "tour.js", "more.js", "langs.js", "nav.js"):
    ef = SRC / extra
    if ef.exists(): js += f"\n/* ================= {extra} ================= */\n" + ef.read_text()
ap = SRC / "android.js"
if ap.exists(): js += "\n/* ================= ANDROID APP ================= */\n" + ap.read_text()
manifest = {"name": "Himmapod — Support for People of Determination", "short_name": "Himmapod", "id": "./", "start_url": "./", "scope": "./",
            "share_target": {"action": "./", "method": "GET", "params": {"title": "share_title", "text": "share_text", "url": "share_url"}}, "display": "standalone", "background_color": "#EEF3FC", "theme_color": "#0059C1",
            "icons": [{"src": "data:image/png;base64," + b64[192], "sizes": "192x192", "type": "image/png"}, {"src": "data:image/png;base64," + b64[512], "sizes": "512x512", "type": "image/png"}]}
# a real file (not a data: link), so "Share → Himmapod" from Google Maps works once the site is added to the home screen
(ROOT / "manifest.webmanifest").write_text(json.dumps(manifest, separators=(",", ":")))
mf = "manifest.webmanifest"
html = f"""<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Himmapod — Support for People of Determination</title>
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
