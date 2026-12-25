#!/usr/bin/env python3
"""The Living day look: the road, the signs, the child (boy, girl, wheelchair), the walk after "Done", the four times
of day, the Moving pictures switch, an empty day, Arabic, and nothing wider than the phone."""
import subprocess, sys, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8805
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errors = []; asked = []
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for lang, w, h in [("en", 390, 844), ("ar", 360, 780), ("en", 1280, 820)]:
            c = b.new_context(viewport={"width": w, "height": h}, color_scheme=SCHEME, timezone_id="Asia/Dubai", has_touch=True); p = c.new_page()
            p.clock.install(time="2026-12-24T09:30:00+04:00")
            p.on("pageerror", lambda e: errors.append(str(e))); p.on("request", lambda r: asked.append(r.url) if "fonts.g" in r.url else None)
            p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/**", lambda r: r.fulfill(status=503, body="{}"))
            p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.clock.run_for(600)
            assert p.locator("#onboard .hm-hero").is_visible() and p.locator("#onboard .hm-art").evaluate(
                "img => img.complete && img.naturalWidth > 0"
            ) and p.locator("#onboard .hm-art:visible, #onboard .hm-avatar:visible").count(), "Himma is visible on the welcome screen"
            p.click("[data-act=ob-demo]"); p.clock.run_for(500)
            p.evaluate(f"""(() => {{ Pro.hide(); const S = State.get(); S.settings.nowCard = false; S.settings.lang = '{lang}'; const D = [0,1,2,3,4,5,6];
              S.reminders = [['A','other','08:00'],['B','therapy','11:00'],['C','other','13:00']].map(([t,k,m]) => ({{ id: uid(), title: t, kind: k, time: m, once: false, days: D, date: '', who: '', notes: '', active: true, start: todayKey() }}));
              Sched.setStatus(Sched.on(todayKey())[0].occ, 'done'); UI.applySettings(); UI.go('today'); }})()"""); p.clock.run_for(300)
            assert p.locator("#dayScene .stop").count() == 3 and p.locator("#dayScene .stop.done").count() == 1 and p.locator("#dayScene .stop.next").count() == 1
            assert p.evaluate("document.querySelector('.stop.next').getAttribute('aria-label')").startswith("B")
            mid = lambda: p.evaluate("(() => { const r = document.querySelector('.me').getBoundingClientRect(); return r.left + r.width / 2; })()")
            x0 = mid(); assert 0 < x0 < p.evaluate("innerWidth")
            p.evaluate("document.querySelector('.hero [data-act=occ-done]').click()"); p.clock.run_for(300)
            assert "yay" in p.get_attribute(".me", "class") and p.locator(".party i").count() == 28
            p.evaluate("UI.renderToday()"); p.clock.run_for(1200); assert "go" in p.get_attribute(".me", "class").split(), "drawing again does not stop the walk"
            p.clock.run_for(3000); assert p.get_attribute(".me", "class").strip() == "me" and p.locator(".party").count() == 0
            x1 = mid(); assert (x1 < x0 - 20) if lang == "ar" else (x1 > x0 + 20), (x0, x1)
            # a sign opens its reminder
            p.evaluate("document.querySelector('.stop.next').click()"); p.clock.run_for(400); assert p.evaluate("UI.sheetOpen"); p.evaluate("UI.closeSheet()"); p.clock.run_for(400)
            skies = set()
            for ph in ["dawn", "day", "dusk", "night"]:
                p.evaluate(f"Scene.force = '{ph}'; UI.go('today')"); p.clock.run_for(200); assert p.evaluate("document.documentElement.dataset.phase") == ph
                skies.add(p.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--sky1')")); p.screenshot(path=str(OUT / f"{SCHEME}-scene-{lang}-{w}-{ph}.png"))
            assert len(skies) >= (4 if SCHEME == "light" else 1), skies
            p.evaluate("Scene.force = null; UI.go('family'); Easy.open('set-look')"); p.clock.run_for(200); p.evaluate("document.querySelector('[data-act=kid-look][data-v=g]').click()"); p.clock.run_for(200)
            assert p.evaluate("State.get().settings.kid") == "g" and p.get_attribute("[data-act=kid-look][data-v=g]", "aria-pressed") == "true"
            p.evaluate("State.get().person.needs = ['mobility']; UI.go('today')"); p.clock.run_for(200); assert p.locator(".me .kd-w").count() == 1
            for t in ["today", "ask", "benefits", "places", "family"]:
                p.evaluate(f"UI.go('{t}')"); p.clock.run_for(150); assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), t
            p.evaluate("UI.go('family'); Easy.open('set-look'); document.querySelector('[data-act=tog-moving]').click(); UI.go('today')"); p.clock.run_for(200)
            assert p.evaluate("getComputedStyle(document.querySelector('.me .kd-head')).animationName") == "none", "pictures stand still when switched off"
            p.evaluate("document.querySelector('.hero [data-act=occ-done]').click()"); p.clock.run_for(100); assert p.get_attribute(".me", "class").strip() == "me" and p.locator(".party").count() == 0
            p.evaluate("State.get().reminders = []; UI.go('today')"); p.clock.run_for(200); assert p.locator("#dayScene .stop.add").count() == 1
            c.close()
        b.close()
    assert not errors, errors; assert not asked, asked
    print(f"scene {SCHEME}: road, walk, four skies, boy/girl, wheelchair, still, empty day, Arabic, wide screen: OK")
finally:
    srv.terminate()
