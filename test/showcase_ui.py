#!/usr/bin/env python3
"""The page /showcase: every picture loads in all three looks, the five choices change the phone, nothing sticks out on any screen, very big letters, links."""
import subprocess, sys, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True); SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8819
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)]); time.sleep(1.2); B = f"http://127.0.0.1:{PORT}"; errors = []
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for w, h, px in ((390, 844, 16), (320, 640, 26), (820, 1180, 16), (1366, 768, 16)):
            p = b.new_page(viewport={"width": w, "height": h}, color_scheme=SCHEME); p.on("pageerror", lambda e: errors.append(str(e))); p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None); p.goto(B + "/showcase"); p.add_style_tag(content=f"html{{font-size:{px}px}}")
            p.evaluate("[...document.images].forEach(i => i.loading = 'eager')"); p.wait_for_function("[...document.images].every(i => i.complete && i.naturalWidth > 0)"); assert p.locator(".ph img").count() == 15, p.locator(".ph img").count(); assert p.evaluate("[...document.querySelectorAll('.ph img')].every(i => i.alt.length > 30)"); assert p.evaluate("document.documentElement.dataset.look") == "light", "opens in Light"
            for look in ("aurora", "dark", "light"):
                p.click(f"#l-{look}")
                for who in ("deaf", "autism", "speech", "wheel", "blind"): p.click(f"#w-{who}"); p.wait_for_function(f"(() => {{ const i = document.querySelector('.hero .ph img'); return i.src.endsWith('/{look}/ask-{who}.webp') && i.complete && i.naturalWidth > 0; }})()")
                p.wait_for_function("[...document.images].every(i => i.complete && i.naturalWidth > 0)"); assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (w, look)
            assert p.locator("#aT").inner_text() == "Himma sees";
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), w; assert p.evaluate("[...document.querySelectorAll('a.btn')].every(a => a.getBoundingClientRect().height >= 44)"); p.screenshot(path=str(OUT / f"{SCHEME}-show-{w}.png"), full_page=True); p.close()
        p = b.new_page(); p.goto(B + "/showcase"); p.click("text=Tell me what you think"); p.wait_for_selector("text=Page 1 of 3"); b.close()
    assert not errors, errors; print(f"showcase {SCHEME}: OK")
finally: srv.terminate()
