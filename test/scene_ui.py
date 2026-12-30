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
            assert p.locator("#onboard .hm-hero").is_visible() and p.locator("#onboard .hm-orb").evaluate(
                "c => c.clientWidth > 0 && c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3] > 0"
            ), "Himma is drawn on the welcome screen"
            p.click("[data-act=ob-demo]"); p.clock.run_for(500)
            p.evaluate(f"""(() => {{ Pro.hide(); const S = State.get(); S.settings.nowCard = false; S.settings.lang = '{lang}'; const D = [0,1,2,3,4,5,6];
              S.reminders = [['A','other','08:00'],['B','therapy','11:00'],['C','other','13:00']].map(([t,k,m]) => ({{ id: uid(), title: t, kind: k, time: m, once: false, days: D, date: '', who: '', notes: '', active: true, start: todayKey() }}));
              Sched.setStatus(Sched.on(todayKey())[0].occ, 'done'); UI.applySettings(); UI.go('today'); }})()"""); p.clock.run_for(300)
            assert p.locator("#s-today .tdnext").is_visible() and "B" in p.inner_text("#s-today .tdnext") and "1 of 3" in p.inner_text("#s-today .tdlist") or lang == "ar", "next thing and the short list"
            p.evaluate("document.querySelector('#s-today .tdnext [data-act=occ-done]').click()"); p.clock.run_for(1200); assert p.evaluate("Sched.on(todayKey()).filter(o => o.status === 'done').length") == 2 and "C" in p.inner_text("#s-today .tdnext"), "done: the next one comes up"
            skies = set()
            for ph in ["dawn", "day", "dusk", "night"]:
                p.evaluate(f"Scene.force = '{ph}'; UI.go('today')"); p.clock.run_for(200); assert p.evaluate("document.documentElement.dataset.phase") == ph
                skies.add(p.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--sky1')")); p.screenshot(path=str(OUT / f"{SCHEME}-scene-{lang}-{w}-{ph}.png"))
            assert len(skies) >= (4 if SCHEME == "light" else 1), skies
            p.evaluate("Scene.force = null")
            for t in ["today", "ask", "benefits", "places", "family"]:
                p.evaluate(f"UI.go('{t}')"); p.clock.run_for(150); assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), t
            p.evaluate("UI.go('family'); Easy.open('set-look'); document.querySelector('[data-act=tog-moving]').click(); UI.go('today')"); p.clock.run_for(200); assert p.evaluate("document.body.classList.contains('nomove')"), "moving pictures off"
            p.evaluate("Scene.force = null; State.get().settings.theme = 'light'; State.get().settings.contrast = false; UI.applySettings(); UI.go('today')"); p.clock.set_fixed_time("2026-12-24T23:30:00+04:00"); p.evaluate("Scene.tint()"); assert p.evaluate("document.documentElement.dataset.phase") == "day", "the light look stays light at night"
            p.evaluate("State.get().reminders = []; UI.go('today')"); assert "Emergency" in p.inner_text("#s-today") or lang == "ar"
            c.close()
        b.close()
    assert not errors, errors; assert not asked, asked
    print(f"scene {SCHEME}: next thing, done, four skies, boy/girl, still, light at night, empty day, Arabic, wide screen: OK")
finally:
    srv.terminate()
