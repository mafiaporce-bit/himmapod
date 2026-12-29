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
# Readex Pro (SIL Open Font License, vendor/fonts/OFL.txt): built in, so the letters are right offline and in the Android app
for sub, rng in (("arabic", "U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC"), ("latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD")):
    f64 = base64.b64encode((ROOT / "vendor" / "fonts" / f"readex-pro-{sub}-wght-normal.woff2").read_bytes()).decode()
    css += f'\n@font-face{{font-family:"Readex Pro";font-style:normal;font-weight:160 700;font-display:swap;src:url(data:font/woff2;base64,{f64}) format("woff2");unicode-range:{rng}}}'
FONT_CSS = css[css.index('\n@font-face{font-family:"Readex Pro"'):]
css += "\n" + (SRC / "look.css").read_text() + "\n" + (SRC / "kid.css").read_text() + "\n" + (SRC / "easy.css").read_text() + "\n" + (SRC / "offers.css").read_text() + "\n" + (SRC / "mycard.css").read_text()
js = f"const LOGO_FULL = '{FULL_URI}';\n" + (SRC / "i18n.js").read_text() + "\n" + (SRC / "app.js").read_text()
p2 = SRC / "part2.js"
if p2.exists(): js += "\n/* ================= PART 2 ================= */\n" + p2.read_text()
gd = SRC / "guides.js"
if gd.exists(): js += "\n/* ================= STEP-BY-STEP GUIDES ================= */\n" + gd.read_text()
p3 = SRC / "part3.js"
if p3.exists(): js += "\n/* ================= PART 3 ================= */\n" + p3.read_text()
vq = ROOT / "vendor" / "qrcode.min.js"
if vq.exists(): js += "\n/* ================= vendor: QR code ================= */\n" + vq.read_text()
for extra in ("pictures.js", "paper.js", "board.js", "safety.js", "proactive.js", "share.js", "map.js", "mission.js", "familysupport.js", "learn.js", "lessons.js", "tour.js", "more.js", "langs.js", "safe.js", "mycard.js", "nav.js", "scene.js", "messages.js"):
    ef = SRC / extra
    if ef.exists(): js += f"\n/* ================= {extra} ================= */\n" + ef.read_text()
ap = SRC / "android.js"
if ap.exists(): js += "\n/* ================= ANDROID APP ================= */\n" + ap.read_text()
js += "\n/* ================= NATURAL VOICE ================= */\n" + (SRC / "natural.js").read_text()
# Himma's recorded English sentences (Deepgram, Thalia), made once by src/voice/record.py on GitHub
said = json.loads((SRC / "voice" / "sentences.json").read_text(encoding="utf8"))
sounds = {k: base64.b64encode((SRC / "voice" / "en" / f"{k}.mp3").read_bytes()).decode() for k in said if (SRC / "voice" / "en" / f"{k}.mp3").exists()}
js += "\n/* ================= RECORDED VOICE ================= */\n" + (SRC / "voice.js").read_text().replace("/*@@voice-text@@*/{}", json.dumps(said, ensure_ascii=False)).replace("/*@@voice-sound@@*/{}", json.dumps(sounds))
js += "\n/* ================= LONGER TALK ================= */\n" + (SRC / "talk.js").read_text() + "\n"
js += "\n/* ================= EASY LAYOUT ================= */\n" + (SRC / "easy.js").read_text() + "\n" + (SRC / "offers.js").read_text() + "\n" + (SRC / "community.js").read_text() + "\n" + (SRC / "benefits.js").read_text()
# The same offline voice control and opening sound go into the website and Android WebView.
for sheet in ("himma.css", "paper.css", "support.css", "learn.css", "talk.css", "night.css"):
    css += "\n" + (SRC / sheet).read_text()
# Each local sheet is embedded only once, including when it serves several pages.
for name in ("routine", "needs", "day", "feelings", "hurt", "people"):
    img = (SRC / "art" / (name + ".webp")).read_bytes()
    css += f'\n.paper-art.pa-{name}{{background-image:url(data:image/webp;base64,{base64.b64encode(img).decode()})}}'
for source in ("himma-actions.js", "himma-face.js", "himma.js"):
    js += f"\n/* ================= {source} ================= */\n" + (SRC / source).read_text()
for asset, mime in [("himma-intro.mp3", "audio/mpeg"), ("himma-demo.mp3", "audio/mpeg"), ("himma-reply.mp3", "audio/mpeg")]:
    uri = f"data:{mime};base64," + base64.b64encode((SRC / asset).read_bytes()).decode()
    js = js.replace("@@" + asset + "@@", uri)
css = css.replace("@@symbol@@", data_uri(fit(SYMBOL, 96, 96)))
# The page of the agent is always dark blue: it gets the dark colours from the same two lists as dark mode
css = css.replace("@@night@@", "".join((SRC / f).read_text().split(':root[data-theme="dark"]{', 1)[1].split("}", 1)[0].rstrip().rstrip(";") + ";" for f in ("style.css", "look.css")))
manifest = {"name": "Himmapod — Support for People of Determination", "short_name": "Himmapod", "id": "./", "start_url": "./", "scope": "./",
            "share_target": {"action": "./", "method": "GET", "params": {"title": "share_title", "text": "share_text", "url": "share_url"}}, "display": "standalone", "background_color": "#B4DDFB", "theme_color": "#B4DDFB",
            "icons": [{"src": "data:image/png;base64," + b64[192], "sizes": "192x192", "type": "image/png"}, {"src": "data:image/png;base64," + b64[512], "sizes": "512x512", "type": "image/png"}]}
# a real file (not a data: link), so "Share → Himmapod" from Google Maps works once the site is added to the home screen
(ROOT / "manifest.webmanifest").write_text(json.dumps(manifest, separators=(",", ":")))
mf = "manifest.webmanifest"
html = f"""<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>Himmapod — Support for People of Determination</title>
<meta name="description" content="Himma helps People of Determination and their families in the UAE: reminders, letters read aloud, accessible places and benefits.">
<meta name="theme-color" content="#B4DDFB">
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

# the tester form (its own small page, same letters and the same child)
fb = (SRC / "feedback.html").read_text()
for a, b in (("<!--ICON-->", MARK_URI), ("/*FONT*/", FONT_CSS), ("/*KIDCSS*/", (SRC / "kid.css").read_text()), ("/*KIDJS*/", (SRC / "kid.js").read_text())): fb = fb.replace(a, b)
(ROOT / "feedback.html").write_text(fb); print("feedback.html", len(fb), "bytes")
