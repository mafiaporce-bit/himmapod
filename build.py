#!/usr/bin/env python3
"""Assemble Himmapod's single-file index.html from src/."""
import json, pathlib, urllib.parse, base64, io, re
from PIL import Image, ImageDraw
ROOT = pathlib.Path(__file__).parent; SRC = ROOT / "src"; ASSETS = ROOT / "assets"; ASSETS.mkdir(exist_ok=True)

# Jim's logo (brand/himmapod-star.png): a happy star that carries a person. The cut-out has a see-through background.
STAR = Image.open(ROOT / "brand" / "himmapod-star-cut.png").convert("RGBA"); NAVY = (0, 21, 61, 255); CX, CY, CR = 530.5, 590.5, 495   # the circle around the drawing

def icon(s, fill=.46, bg=NAVY):
    """The star in the middle of a square. fill = radius of the drawing; .40 or less stays whole when a phone cuts the icon round."""
    k = s * fill / CR; w = round(STAR.width * k); im = Image.new("RGBA", (s, s), bg or (0, 0, 0, 0))
    lay = Image.new("RGBA", (s, s), (0, 0, 0, 0)); lay.paste(STAR.resize((w, w), Image.LANCZOS), (round(s / 2 - CX * k), round(s / 2 - CY * k))); im.alpha_composite(lay); return im

def small(img):
    """A palette of 256 colours: much smaller, and the glow stays soft."""
    return img.convert("RGB").quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)

def data_uri(img):
    buf = io.BytesIO(); img.save(buf, format="WEBP", quality=88, method=6); return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()

b64 = {}
for s, n in [(512, "icon-512.png"), (192, "icon-192.png"), (180, "apple-touch-icon.png")]:
    im = small(icon(s, .40 if s == 512 else .44)); im.save(ASSETS / n, optimize=True); buf = io.BytesIO(); im.save(buf, format="PNG", optimize=True); b64[s] = base64.b64encode(buf.getvalue()).decode()

MARK_URI = data_uri(icon(176, .49, None))
LOGO = f'<img class="mark" src="{MARK_URI}" alt="" aria-hidden="true">'
FULL_URI = MARK_URI
NAME = "data:image/svg+xml;base64," + base64.b64encode((ROOT / "brand" / "himmapod-name.svg").read_bytes()).decode()   # the name: letters drawn from Fredoka and Sniglet (both OFL), the a is the star
body = (SRC / "body.html").read_text().replace("<!--LOGO-->", LOGO)
body = body.replace("@@name@@", NAME)
css = (SRC / "style.css").read_text()
# Readex Pro (SIL Open Font License, vendor/fonts/OFL.txt): built in, so the letters are right offline and in the Android app
for sub, rng in (("arabic", "U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC"), ("latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD")):
    f64 = base64.b64encode((ROOT / "vendor" / "fonts" / f"readex-pro-{sub}-wght-normal.woff2").read_bytes()).decode()
    css += f'\n@font-face{{font-family:"Readex Pro";font-style:normal;font-weight:160 700;font-display:swap;src:url(data:font/woff2;base64,{f64}) format("woff2");unicode-range:{rng}}}'
FONT_CSS = css[css.index('\n@font-face{font-family:"Readex Pro"'):]
css += "\n" + (SRC / "look.css").read_text() + "\n" + (SRC / "kid.css").read_text() + "\n" + (SRC / "easy.css").read_text() + "\n" + (SRC / "offers.css").read_text() + "\n" + (SRC / "mycard.css").read_text()
js = f"const LOGO_FULL = '{FULL_URI}', NAME_URI = '{NAME}';\n" + (SRC / "i18n.js").read_text() + "\n" + (SRC / "app.js").read_text()
p2 = SRC / "part2.js"
if p2.exists(): js += "\n/* ================= PART 2 ================= */\n" + p2.read_text()
gd = SRC / "guides.js"
if gd.exists(): js += "\n/* ================= STEP-BY-STEP GUIDES ================= */\n" + gd.read_text()
p3 = SRC / "part3.js"
if p3.exists(): js += "\n/* ================= PART 3 ================= */\n" + p3.read_text()
vq = ROOT / "vendor" / "qrcode.min.js"
if vq.exists(): js += "\n/* ================= vendor: QR code ================= */\n" + vq.read_text()
for extra in ("pictures.js", "paper.js", "board.js", "safety.js", "proactive.js", "share.js", "map.js", "parking.js", "mission.js", "familysupport.js", "learn.js", "lessons.js", "tour.js", "more.js", "langs.js", "safe.js", "mycard.js", "nav.js", "scene.js", "messages.js"):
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
js += "\n/* ================= EASY LAYOUT ================= */\n" + (SRC / "easy.js").read_text() + "\n" + (SRC / "connections.js").read_text() + "\n" + (SRC / "phone.js").read_text() + "\n" + (SRC / "offers.js").read_text() + "\n" + (SRC / "community.js").read_text() + "\n" + (SRC / "knows.js").read_text() + "\n" + (SRC / "dayplan.js").read_text() + "\n" + (SRC / "benefits.js").read_text()
# The same offline voice control and opening sound go into the website and Android WebView.
for sheet in ("himma.css", "paper.css", "support.css", "learn.css", "talk.css", "night.css", "task.css", "connections.css", "parking.css", "magic.css", "welcome.css", "person.css", "day.css"):
    css += "\n" + (SRC / sheet).read_text()
# 5.0: one file for each new part, loaded last and in this order
NEW = ("neat", "check", "openapps", "codes", "tiles", "aurora", "cube", "hand", "start", "intro", "flow", "stage", "does", "calls", "care", "everyday", "book", "feel", "weather", "turns", "hear", "sign", "fit", "trip", "rest", "mem", "finder", "onestep", "sounds", "askfit", "voicefirst", "handsfree")
for name in NEW:
    if (SRC / (name + ".css")).exists(): css += "\n" + (SRC / (name + ".css")).read_text()
# Each local sheet is embedded only once, including when it serves several pages.
for name in ("routine", "needs", "day", "feelings", "hurt", "people"):
    img = (SRC / "art" / (name + ".webp")).read_bytes()
    css += f'\n.paper-art.pa-{name}{{background-image:url(data:image/webp;base64,{base64.b64encode(img).decode()})}}'
for source in ("himma-actions.js", "himma-face.js", "task.js", "smalltalk.js", "himma.js", "welcome.js", "parking-voice.js", "quiet.js", "magic.js", "look-art.js", "look.js", "person.js"):
    js += f"\n/* ================= {source} ================= */\n" + (SRC / source).read_text()
for name in NEW:
    if (SRC / (name + ".js")).exists(): js += f"\n/* ================= {name}.js ================= */\n" + (SRC / (name + ".js")).read_text()
for asset, mime in [("himma-intro.mp3", "audio/mpeg"), ("himma-reply.mp3", "audio/mpeg"), ("intro.mp4", "video/mp4"), ("intro.webp", "image/webp")]:
    uri = f"data:{mime};base64," + base64.b64encode((SRC / asset).read_bytes()).decode()
    js = js.replace("@@" + asset + "@@", uri)
# The dark blue page of the agent gets the dark colours from the same two lists as dark mode (the light look: day.css)
css = css.replace("@@night@@", "".join((SRC / f).read_text().split(':root[data-theme="dark"]{', 1)[1].split("}", 1)[0].rstrip().rstrip(";") + ";" for f in ("style.css", "look.css")))
manifest = {"name": "Himmapod — Support for People of Determination", "short_name": "Himmapod", "id": "./", "start_url": "./", "scope": "./",
            "share_target": {"action": "./", "method": "GET", "params": {"title": "share_title", "text": "share_text", "url": "share_url"}}, "display": "standalone", "background_color": "#00153D", "theme_color": "#00153D",
            # real picture files: Chrome can make a real app (without the Chrome sign on the icon) only when it can load the icons from the website
            "icons": [{"src": "./assets/" + n, "sizes": f"{z}x{z}", "type": "image/png", "purpose": p} for n, z, p in (("icon-192.png", 192, "any"), ("icon-512.png", 512, "any"), ("icon-512.png", 512, "maskable"))]}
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
<meta name="theme-color" content="#00153D">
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

# the official offers for the weekly check on the server (netlify/functions/offers-check.mjs): only id, name and link
offers = [dict(id=m[1], name=re.search(r'"?name"?: \[(["\'])(.+?)\1', ln)[2], url=re.search(r'"?url"?: ["\'](https://[^"\']+)', ln)[1]) for ln in (SRC / "offers.js").read_text(encoding="utf8").splitlines() if (m := re.match(r'  \{ ?"?id"?: ["\']([a-z0-9]+)["\'], "?cat', ln))]
(ROOT / "netlify" / "lib" / "offers-list.mjs").write_text("// Made by build.py from src/offers.js. Do not edit.\nexport default " + json.dumps(offers, ensure_ascii=False, indent=1) + ";\n", encoding="utf8"); print("offers-list.mjs", len(offers), "offers")

# the pages for reviews: the short form with my results, the judges page, the old long form and what the app can do (its own small pages, same letters)
SHARED = (("<!--ICON-->", MARK_URI), ("/*FONT*/", FONT_CSS), ("/*SHARED*/", (SRC / "reviews-shared.css").read_text()), ("/*SHAREDJS*/", (SRC / "reviews-shared.js").read_text()), ("/*KIDCSS*/", (SRC / "kid.css").read_text()), ("/*KIDJS*/", (SRC / "kid.js").read_text()))
for page in ("feedback.html", "reviews.html", "feedback-long.html", "showcase.html"):
    fb = (SRC / page).read_text()
    for a, b in SHARED: fb = fb.replace(a, b)
    (ROOT / page).write_text(fb); print(page, len(fb), "bytes")

# the parking import page (only for Jim: it needs his admin key)
pa = SRC / "parking-admin.html"
if pa.exists():
    ph = pa.read_text()
    for a, b in (("<!--ICON-->", MARK_URI), ("/*FONT*/", FONT_CSS)): ph = ph.replace(a, b)
    (ROOT / "parking-admin.html").write_text(ph); print("parking-admin.html", len(ph), "bytes")
