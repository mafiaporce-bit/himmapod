#!/usr/bin/env python3
"""The easy layout: every main page is short, "Give me a job" is always there, small pages open and close (button and the phone's Back),
the job sheet, search results and a finished plan stay visible, nothing sticks out on small phones or with very big letters, six languages."""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8799
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errors = []; mode = {"key": True}
def handle(route):
    rq = route.request
    if rq.method == "GET": o = {"ok": True, "service": "himma-agent", "hasKey": mode["key"], "model": "m", "places": "osm"}
    else:
        b = rq.post_data_json
        o = {"ok": True, "places": [{"name": "Yas Mall", "address": "Yas Island", "pod": "yes", "entrance": "yes", "toilet": "unknown", "lat": 24.48, "lon": 54.6}]} if b.get("task") == "places" else {"ok": True, "message": "Plan ready.", "items": [{"key": "card", "title": "PoD card", "why": "First", "authority": "Ministry", "steps": ["Sign in", "Apply"], "documents": [], "verify": ""}]} if b.get("task") == "benefits_plan" else {"ok": True, "message": "Hello.", "actions": [], "questions": [], "choices": []}
    route.fulfill(status=200, content_type="application/json", body=json.dumps(o))
def page(b, w=360, hh=740):
    c = b.new_context(viewport={"width": w, "height": hh}, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); p = c.new_page(); p.clock.install(time="2026-12-25T10:20:00+04:00")
    p.on("pageerror", lambda e: errors.append(f"pageerror: {e}")); p.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load" not in m.text else None)
    p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", handle); p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.clock.run_for(600); p.click("[data-act=ob-demo]"); p.clock.run_for(1300)
    p.evaluate("Pro.hide(); State.get().settings.nowCard = false; State.get().settings.aiConsent = true; State.save()"); return p
def go(p, t): p.evaluate(f"UI.go('{t}')"); p.clock.run_for(400); time.sleep(.1)
def until(p, js):   # the pretend server answers in real time, the page has a pretend clock
    end = time.time() + 6
    while time.time() < end and not p.evaluate(js): p.clock.run_for(200); time.sleep(.1)
    p.clock.run_for(300)
WIDE = """() => { const W = innerWidth, bad = []; document.querySelectorAll('.ezmain *, .ezsub *, #ezActs *, #composer *, .tabbar *, #sheet.show *').forEach(e => { if (!e.offsetParent || e.closest('.scene,.band,svg,#askSky,.pic')) return; const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) bad.push(e.className || e.tagName); }); return [...new Set(bad)]; }"""
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b)
        # --- Today and Himmapod fit on one phone screen; the other pages are short
        bottom = lambda sel: p.evaluate("s => { const e = [...document.querySelectorAll(s)].filter(x => x.offsetParent); return Math.max(...e.map(x => x.getBoundingClientRect().bottom)) + scrollY; }", sel); bar = p.evaluate("document.querySelector('.tabbar').getBoundingClientRect().top")
        go(p, "today"); assert bottom("#s-today .ezmain") <= bar + 90, (bottom("#s-today .ezmain"), bar); assert p.locator("#s-today button:visible").count() <= 14; go(p, "services"); assert p.locator("#s-services [data-act=fs-open]").is_visible(), "Family Support is on Services"
        go(p, "ask"); assert bottom("#ezActs") <= p.evaluate("document.querySelector('#composer').getBoundingClientRect().top") + 2 and p.locator("#ezActs [data-act=ms-new]").is_visible() and p.locator("#bigMic").is_visible()
        for t, mx in {"benefits": 1360, "places": 900, "family": 1000}.items(): go(p, t); assert bottom(f"#s-{t} .ezmain") < mx, (t, bottom(f"#s-{t} .ezmain"))
        assert p.locator("#s-family button:visible").count() <= 14
        # --- More keeps the job action available, however long the chat is
        go(p, "ask")
        for i in range(8): p.fill("#askInput", f"hello {i}"); p.click("[data-act=send]"); p.clock.run_for(900); time.sleep(.15)
        box = p.locator(".topbar [data-act=hm-more]").bounding_box(); assert box and 0 < box["y"] < 740 and p.evaluate("scrollY") > 200, box; p.screenshot(path=str(OUT / f"{SCHEME}-ez-chat.png"))
        assert p.locator("#micBtn").is_visible() and not p.locator("#composer [data-act=send]").is_visible(); p.fill("#askInput", "x"); assert p.locator("#composer [data-act=send]").is_visible() and not p.locator("#micBtn").is_visible(), "microphone, or Send when there are words"
        # --- Give me a task: three clear tasks
        p.evaluate("Mission.newSheet()"); p.clock.run_for(500); time.sleep(.2); assert p.locator("#hmAgent .gtopt").count() == 3; p.screenshot(path=str(OUT / f"{SCHEME}-ez-job.png")); p.evaluate("UI.go('today');UI.go('ask')"); p.clock.run_for(400)
        p.fill("#askInput", ""); p.evaluate("Act['chat-clear']({ dataset: {} })"); p.clock.run_for(300); assert p.locator("#bigMic").is_visible()
        # --- small pages: the Back button on the page, and the phone's own Back
        go(p, "today"); p.click("[data-sub=plan]"); p.clock.run_for(200); assert p.inner_text("#s-today .ezhead h1") == "Today's plan" and p.locator("#plan").is_visible(); p.click("[data-act=ez-back]"); time.sleep(.2); p.clock.run_for(200); assert p.locator("#s-today .tdlist").is_visible() and p.evaluate("Overlays.stack.length") == 0
        go(p, "family"); p.click("[data-sub=settings]"); p.clock.run_for(200); p.click("[data-sub=set-look]"); p.clock.run_for(200); assert p.evaluate("Overlays.stack.length") == 2
        p.evaluate("history.back()"); time.sleep(.3); p.clock.run_for(200); assert p.inner_text("#s-family .ezhead h1") == "Settings"; p.evaluate("history.back()"); time.sleep(.3); p.clock.run_for(200); assert p.locator("#s-family .tlme").is_visible()
        p.click("[data-sub=people]"); p.clock.run_for(200); go(p, "today"); time.sleep(.3); assert p.evaluate("[Easy.sub, Overlays.stack.length]") == ["", 0]
        for k in ["set-lang", "set-look", "set-voice", "set-ai", "set-help"]: go(p, "family"); p.evaluate("k => Easy.open(k)", k); p.clock.run_for(200); assert p.locator("#s-family .ezsub button:visible").count() >= 3, k
        # --- things to check: missed, expiring, and gone when done
        go(p, "today"); assert "2 waiting" in p.inner_text("#s-today .need"); p.click("#s-today .need"); p.clock.run_for(200); assert "Missed at" in p.inner_text("#s-today .ezsub") and "expires" in p.inner_text("#s-today .ezsub")
        # --- search results and a finished plan are shown
        go(p, "places"); p.fill("#plQ", "Yas Mall"); p.click("[data-act=place-search]"); until(p, "!!document.querySelector('#s-places .pcard')"); assert p.locator("#s-places .pcard").first.is_visible() and "Yas Mall" in p.inner_text("#s-places .ezsearch"); p.screenshot(path=str(OUT / f"{SCHEME}-ez-search.png"))
        go(p, "benefits"); p.click("[data-act=plan-build]"); until(p, "!!document.querySelector('#s-benefits .plan-item')"); assert p.locator("#s-benefits .ezsub .plan-item").first.is_visible(), "the finished plan opens on its own page"
        p.click("#s-benefits [data-act=ez-back]"); time.sleep(.2); p.clock.run_for(300); assert p.locator("#s-benefits .eznext:visible").count() == 1 and p.locator("#s-benefits .plan-item:visible").count() == 0; p.click("#s-benefits [data-sub=bplan]"); p.clock.run_for(300); assert p.locator("#s-benefits .plan-item").first.is_visible(), "and it can be opened again"
        # --- six languages, very big letters and a 320 px phone: nothing sticks out, no missing words
        for l in ["en", "ar", "tl", "hi", "ur", "ml"]:
            assert p.evaluate("l => Object.keys(STR.en).filter(k => k.startsWith('ez') && !STR[l][k])", l) == [], l
            p.evaluate("l => { Object.assign(State.get().settings, { lang: l, textSize: 3 }); UI.applySettings(); UI.render(); }", l)
            for t in ["today", "ask", "benefits", "places", "family"]: go(p, t); w = p.evaluate(WIDE); assert not w and p.evaluate("document.documentElement.scrollWidth <= innerWidth"), (l, t, w)
        for l, side in [("ar", "Left"), ("en", "Right")]:
            p.evaluate("l => { Object.assign(State.get().settings, { lang: l, textSize: 1 }); UI.applySettings(); UI.go('places'); }", l); p.clock.run_for(300); assert p.evaluate("s => parseFloat(getComputedStyle(document.querySelector('#plQ'))['padding' + s])", side) >= 60, "the search button never covers the words"
        p.context.close(); q = page(b, 320, 640)
        for t in ["today", "ask", "benefits", "places", "family"]: go(q, t); w = q.evaluate(WIDE); assert not w, (t, w)
        # --- the AI is not connected: one clear line says so
        mode["key"] = False; q.evaluate("Agent.health(true).then(() => UI.go('ask'))"); q.clock.run_for(500); time.sleep(.4); q.clock.run_for(300); assert q.locator("#ezDock .ezrun.off").is_visible()
        b.close()
    if errors: print("ERRORS:", errors[:6]); sys.exit(1)
    print("easy_ui passed (" + SCHEME + "). No console/page errors.")
finally: srv.terminate()
