#!/usr/bin/env python3
"""The four pictures of what the app can do.  python3 brand/showcase.py <folder with screens> <folder for the picture files>
Screens: ask chat_5 let_1 let_3 parklist offers board sign1 (.png, 390 x 844, 3x, the made-up demo family).
Makes assets/showcase/1..4.webp for the page /showcase, and four ready pictures with words (1080 x 1350) to send to people."""
import base64, io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; IN = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
CARDS = [("ask", "chat_5", "Just say it. Himma does it.", "Talk or type. She plans the visit, checks what is known about the place, and reminds you."),
         ("let_1", "let_3", "Show her a letter.", "She says it in easy words. Then she asks if she should put it in your plan."),
         ("parklist", "offers", "Know before you go.", "Accessible parking near you, free entry and offers for card holders."),
         ("board", "sign1", "When words are hard.", "Tap a picture to speak. Or show staff a sign in Arabic and English.")]
uri = lambda p, t="png": f"data:image/{t};base64," + base64.b64encode(p.read_bytes()).decode()
font = f'@font-face{{font-family:R;font-weight:160 700;src:url(data:font/woff2;base64,{base64.b64encode((ROOT / "vendor/fonts/readex-pro-latin-wght-normal.woff2").read_bytes()).decode()})}}'
css = font + """*{box-sizing:border-box;margin:0}body{font-family:R;color:#0B1F4B}
.ph{position:absolute;width:404px;height:862px;border-radius:58px;overflow:hidden;border:12px solid #0A1530;background:#0A1530;box-shadow:0 0 0 2px #3A4C78,0 34px 60px rgba(11,31,75,.32)}.ph img{width:100%;display:block;border-radius:46px}
.pair{position:relative;width:900px;height:940px}.a{left:42px;top:58px;transform:rotate(-3deg)}.b{left:468px;top:22px;transform:rotate(2.500deg)}"""
pair = lambda a, b: f'<div class="pair"><div class="ph a"><img src="{uri(IN / (a + ".png"))}"></div><div class="ph b"><img src="{uri(IN / (b + ".png"))}"></div></div>'
with sync_playwright() as pw:
    br = pw.chromium.launch()
    for n, (a, b, head, line) in enumerate(CARDS, 1):
        p = br.new_page(viewport={"width": 950, "height": 1000}, device_scale_factor=1.3); p.set_content(f"<style>{css}body{{background:transparent;padding:8px 0 0 22px}}.ph{{box-shadow:0 0 0 2px #3A4C78,0 14px 24px rgba(11,31,75,.26)}}</style>{pair(a, b)}"); p.evaluate("document.fonts.ready"); p.wait_for_timeout(200)
        im = Image.open(io.BytesIO(p.screenshot(omit_background=True))); im.save(ROOT / "assets" / "showcase" / f"{n}.webp", quality=84, method=6); p.close()
        p = br.new_page(viewport={"width": 1080, "height": 1350}); p.set_content(f"""<style>{css}
          body{{width:1080px;height:1350px;overflow:hidden;background:linear-gradient(#B9DFFA,#E3F0FB 46%,#FBF3E2);position:relative}}
          .top{{display:flex;align-items:center;gap:16px;padding:46px 64px 0;font-size:30px;font-weight:700}}.top i{{width:66px;height:66px;border-radius:21px;background:#00153D;display:grid;place-items:center}}.top img{{width:58px}}
          h1{{font-size:70px;line-height:1.1;letter-spacing:-.02em;font-weight:700;padding:26px 64px 0}}p{{font-size:33px;line-height:1.4;padding:16px 64px 0;max-width:1010px;text-wrap:balance}}.pair{{margin:14px 0 0 90px;transform-origin:50% 0}}
          footer{{position:absolute;left:0;right:0;bottom:0;padding:22px 64px;background:#00153D;color:#fff;font-size:28px;display:flex;justify-content:space-between}}</style>
          <div class="top"><i><img src="{uri(ROOT / 'brand' / 'himmapod-star-cut.png')}"></i>Himmapod</div><h1>{head}</h1><p>{line}</p>{pair(a, b)}<footer><b>himmapod.netlify.app</b><span>For People of Determination and families</span></footer>""")
        p.evaluate("document.fonts.ready"); p.wait_for_timeout(200); p.screenshot(path=str(OUT / f"Himmapod can do {n}.png")); p.close()
    br.close()
for n in range(1, 5): print(n, round((ROOT / "assets" / "showcase" / f"{n}.webp").stat().st_size / 1024), "KB")
