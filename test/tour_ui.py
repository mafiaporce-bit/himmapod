#!/usr/bin/env python3
"""Judges' tour: starts from the welcome screen (loads the demo family) and from the Family tab; every step points at a
real, visible part; the caption never covers the part it points at; Back, Escape, arrow keys, Tab stays inside;
the last step opens "Give Himmapod a job"; the tour changes no data; Arabic; a narrow 360 px phone."""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8803
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errors = []
def rect(p, sel): return p.evaluate(f"(() => {{ const r = document.querySelector({json.dumps(sel)}).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
def overlap(a, b): return not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])
def walk(p, tag, w, h):
    n = p.evaluate("Tour.STEPS.length"); assert n == 8
    for i in range(n):
        p.wait_for_timeout(350); assert p.locator("#tour.show").count() == 1
        step = p.evaluate("Tour.STEPS[Tour.i]"); card = rect(p, "#tour .tcard")
        assert card[0] >= 0 and card[1] >= 0 and card[2] <= w + 1 and card[3] <= h + 1, (i, card)
        if step["sel"]:
            assert p.locator(step["sel"]).count() >= 1, step["sel"]; spot = rect(p, "#tour .tspot"); tgt = rect(p, step["sel"])
            assert tgt[2] - tgt[0] > 40 and tgt[3] - tgt[1] > 30, (step["sel"], tgt)
            assert tgt[1] >= -1 and tgt[3] <= h + 1, f"step {i+1}: the part is on screen {tgt}"
            assert not overlap(card, tgt), f"step {i+1}: the caption covers the part {card} {tgt}"
            assert abs(spot[0] - (tgt[0] - 8)) < 2 and abs(spot[1] - (tgt[1] - 8)) < 2
        p.screenshot(path=str(OUT / f"{SCHEME}-tour-{tag}-{i+1}.png"))
        if i < n - 1: p.click("#tour [data-tour=next]")
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for lang, w, h in [("en", 390, 844), ("ar", 360, 780)]:
            ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); p = ctx.new_page()
            p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
            p.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/**", lambda r: r.fulfill(status=503, body="{}"))
            p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600)
            if lang == "ar": p.click("#onboard [data-act=set-lang][data-v=ar]"); p.wait_for_timeout(300)
            # ---- from the welcome screen: the demo family is loaded, then the tour starts
            assert p.locator("#onboard [data-act=tour-start]").count() == 1; p.click("#onboard [data-act=tour-start]"); p.wait_for_timeout(900)
            assert p.evaluate("State.get().onboarded") and p.locator("#tour.show").count() == 1
            if lang == "ar": assert "تعرّف على همّة" in p.inner_text("#tour .tcard")
            before = p.evaluate("localStorage.getItem('himma.v1')")
            walk(p, lang, w, h)
            assert "Every star shines" in p.inner_text("#tour .tcard") or "كل نجمة تلمع" in p.inner_text("#tour .tcard")
            # ---- keyboard: Tab stays inside, arrows move, Escape ends
            for _ in range(6): p.keyboard.press("Tab")
            assert p.evaluate("!!document.activeElement.closest('#tour')")
            p.keyboard.press("ArrowLeft" if lang == "en" else "ArrowRight"); p.wait_for_timeout(300); assert p.evaluate("Tour.i") == 6
            p.click("#tour [data-tour=back]"); p.wait_for_timeout(300); assert p.evaluate("Tour.i") == 5
            p.keyboard.press("Escape"); p.wait_for_timeout(300); assert p.locator("#tour.show").count() == 0 and p.evaluate("UI.tab") == "today"
            # ---- nothing was changed by the tour (only the screen it was on)
            after = p.evaluate("localStorage.getItem('himma.v1')")
            strip = lambda s: {k: v for k, v in json.loads(s).items() if k not in ("ui",)}
            assert strip(before)["reminders"] == strip(after)["reminders"] and strip(before)["benefits"] == strip(after)["benefits"]
            # ---- from the Family tab; the last step opens a job
            p.evaluate("UI.go('family'); Easy.open('set-help')"); p.wait_for_timeout(300); p.click("#s-family [data-act=tour-start]"); p.wait_for_timeout(500)
            assert p.evaluate("Tour.i") == 0; p.evaluate("Tour.go(7)"); p.wait_for_timeout(300); p.click("#tour [data-tour=job]"); p.wait_for_timeout(700)
            assert p.locator("#tour.show").count() == 0 and p.locator("#sheet.show #msGoal").count() == 1, "the job sheet opens"
            ctx.close()
        b.close()
finally:
    srv.terminate()
if errors: print("\n".join(errors)); sys.exit(1)
print("No console/page errors.")
