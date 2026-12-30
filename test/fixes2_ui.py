#!/usr/bin/env python3
"""Checks for the review fixes, Part 2 (v3.1): map race and outside-UAE, picture-schedule merge between phones,
reminder card waiting while the Talk board is open, no cut-off buttons, Back/Escape/focus, pasted family code,
backup without codes, medicine names not sent to the AI, and the page working under the Content-Security-Policy."""
import subprocess, sys, time, pathlib, json, datetime, re, tomllib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8797; BASE = f"http://127.0.0.1:{PORT}"
LEAF = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE); time.sleep(1.2)
CSP = tomllib.loads((ROOT / "netlify.toml").read_text())["headers"][0]["values"]["Content-Security-Policy"]
SPEECH = "window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak(u) { window.__said.push(u.text); }, getVoices() { return ['en-US', 'ar-SA', 'ur-PK', 'hi-IN', 'fil-PH', 'ml-IN'].map(lang => ({ lang, name: lang, localService: true })); }, speaking: false } }); window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));"
errors = []; asked = []
def shot(p, n, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-fix2-{n}.png"), full_page=full)
def overflow(p, sel):
    return p.evaluate("""s => { const vw = document.documentElement.clientWidth; return [...document.querySelectorAll(s)].filter(e => e.offsetParent !== null).map(e => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1 ? (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30) + ' ' + Math.round(r.left) + '..' + Math.round(r.right) : null; }).filter(Boolean); }""", sel)
def phone(b, name, ip, csp=False, w=390, h=844):
    ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai", geolocation={"latitude": 51.5072, "longitude": -0.1276}, permissions=["geolocation"], extra_http_headers={"x-nf-client-connection-ip": ip})
    ctx.add_init_script(SPEECH); p = ctx.new_page()
    p.on("console", lambda m: errors.append(f"{name} console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text and "Content Security Policy" not in m.text else None)
    p.on("pageerror", lambda e: errors.append(f"{name} pageerror: {e}"))
    def ext(r):
        u = r.request.url
        if LEAF and u.endswith("/dist/leaflet.js"): return r.fulfill(path=str(LEAF / "leaflet.js"), content_type="application/javascript", headers={"access-control-allow-origin": "*"})
        if LEAF and u.endswith("/dist/leaflet.css"): return r.fulfill(path=str(LEAF / "leaflet.css"), content_type="text/css", headers={"access-control-allow-origin": "*"})
        return r.abort()
    p.route(lambda u: u.startswith("https://"), ext)
    if csp:
        def page(r):
            resp = r.fetch(); r.fulfill(response=resp, headers={**resp.headers, "content-security-policy": CSP})
        p.route(f"{BASE}/index.html", page)
    p.goto(BASE + "/index.html"); p.wait_for_timeout(600); return p
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        # ---------- under the real Content-Security-Policy: the app, the board and the map all work
        A = phone(b, "A", "10.1.0.1", csp=True); A.click("[data-act=ob-demo]"); A.wait_for_timeout(500)
        A.evaluate("Board.open('talk')"); A.wait_for_timeout(200); A.click("#board .bgrid .bb >> nth=0"); A.evaluate("Board.close()")
        A.evaluate("CMap.open()"); A.wait_for_timeout(1500)
        if LEAF: assert A.locator("#cmMap.leaflet-container").count() == 1, "the map library is allowed by the policy"
        A.evaluate("CMap.close(); ECard.open(); QR.open(); ECard.close()"); A.wait_for_timeout(200)
        csp = A.evaluate("window.__csp"); assert not csp, csp
        # ---------- web Back button, Escape and focus
        A.evaluate("UI.go('services')"); A.wait_for_timeout(200); A.focus("#s-services [data-act=open-board]"); A.keyboard.press("Enter"); A.wait_for_timeout(300)
        assert A.evaluate("Board.isOpen()") and A.evaluate("!!document.activeElement.closest('#board')"), "focus moves into the board"
        A.go_back(); A.wait_for_timeout(300); assert not A.evaluate("Board.isOpen()"), "Back closes the Talk board"; assert A.url.endswith("/index.html"), "and stays in the app"
        assert A.evaluate("document.activeElement && document.activeElement.dataset.act") == "open-board", "focus returns to the button"
        A.evaluate("Board.open('talk')"); A.wait_for_timeout(200); A.keyboard.press("Escape"); A.wait_for_timeout(200); assert not A.evaluate("Board.isOpen()"), "Escape closes the board"
        A.evaluate("ECard.open()"); A.wait_for_timeout(200); A.evaluate("Lost.open()"); A.wait_for_timeout(300); A.go_back(); A.wait_for_timeout(300)
        assert not A.evaluate("Lost.isOpen()") and A.evaluate("$('#ecard').classList.contains('show')"), "Back closes I'm lost first"
        A.go_back(); A.wait_for_timeout(300); assert not A.evaluate("$('#ecard').classList.contains('show')"); assert A.url.endswith("/index.html")
        A.evaluate("CMap.open()"); A.wait_for_timeout(400); A.click("[data-act=cmap-close]"); A.wait_for_timeout(300); A.go_back(); A.wait_for_timeout(300)
        assert A.url.endswith("/index.html") or A.url == "about:blank", A.url
        A.goto(BASE + "/index.html"); A.wait_for_timeout(600)
        # re-test findings: Back with a form open over the board closes only the form; Tab stays inside the board
        A.evaluate("Board.open('talk')"); A.wait_for_timeout(200); A.click("[data-act=board-settings]"); A.wait_for_timeout(350); A.go_back(); A.wait_for_timeout(300)
        assert not A.evaluate("UI.sheetOpen") and A.evaluate("Board.isOpen()"), "only the form closed"
        for _ in range(60): A.keyboard.press("Tab")
        assert A.evaluate("!!document.activeElement.closest('#board')"), "focus stays in the board"
        A.go_back(); A.wait_for_timeout(300); assert not A.evaluate("Board.isOpen()") and A.url.endswith("/index.html")
        # the reminder card does not cover the message box on the Ask screen
        A.evaluate("UI.go('ask')"); A.evaluate("Act['hm-type']()")
        A.evaluate("Pro.show(Sched.on(todayKey())[0])"); A.wait_for_timeout(300)
        ok = A.evaluate("['#askInput', '[data-act=send]', '#micBtn'].every(s => { const r = document.querySelector(s).getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e && !e.closest('#nowcard'); })"); assert ok, "message box, mic and Send stay tappable"
        A.evaluate("Pro.hide(); UI.go('today')")
        # ---------- Near me outside the UAE (the test phone is in London)
        A.evaluate("CMap.open()"); A.wait_for_timeout(800); A.click("[data-act=cmap-near]"); A.wait_for_timeout(500); assert "outside the UAE" in A.locator("#toast").inner_text() and A.evaluate("CMap.me") is None
        # ---------- map: a late answer for the old emirate is ignored
        A.evaluate("""(() => { const real = CMap.call.bind(CMap); CMap.call = (m, body, em) => m === 'GET' && em === 'Abu Dhabi' ? new Promise(r => setTimeout(() => r({ ok: true, places: [{ key: 'p-1', name: 'Late Abu Dhabi Place', area: '', lat: 24.4, lon: 54.4, n: 1, pod: [1, 0], entrance: [0, 0], lift: [0, 0], toilet: [0, 0], where: '', updated: '' }] }), 900)) : real(m, body, em); })()""")
        A.evaluate("CMap.load()"); A.select_option("#cmEm", "Dubai"); A.wait_for_timeout(1500)
        assert "Late Abu Dhabi Place" not in A.locator("#cmList").inner_text() and A.evaluate("CMap.em") == "Dubai"; A.evaluate("CMap.close()")
        # ---------- backup file has no codes; medicine names never go to the AI
        A.evaluate("State.get().sync = { code: 'ABCDABCDABCD', device: 'x' }; State.get().settings.agentCode = 'sesame'; State.save()")
        with A.expect_download() as d: A.evaluate("Act.export()")
        f = OUT / "backup.json"; d.value.save_as(str(f)); bk = f.read_text(); assert "ABCDABCDABCD" not in bk and "sesame" not in bk and '"reminders"' in bk; f.unlink()
        ctxt = json.dumps(A.evaluate("Agent.context()")); meds = A.evaluate("State.get().reminders.filter(r => r.kind === 'medicine').map(r => r.title)")
        assert meds and not any(m in ctxt for m in meds) and '"Medicine"' in ctxt, (meds, ctxt[:200])
        # ---------- pasted family code with spaces is not cut short
        A.evaluate("State.get().sync = {}; UI.go('family'); Act['fam-open']()"); A.wait_for_timeout(300); A.fill("#famCodeIn", " abcd - efgh - jkmn "); A.dispatch_event("#famCodeIn", "input")
        assert A.input_value("#famCodeIn") == "ABCD-EFGH-JKMN", A.input_value("#famCodeIn"); A.evaluate("UI.closeSheet()")
        # ---------- picture schedule: two phones add and tick different pictures on the same day → both kept
        A.evaluate("UI.go('family'); Act['fam-open']()"); A.wait_for_timeout(300); A.click("#famStart"); A.wait_for_timeout(2500); code = A.locator("#famCodeShow").inner_text(); A.evaluate("UI.closeSheet()")
        B = phone(b, "B", "10.1.0.2"); B.click("[data-act=ob-join]"); B.fill("#obU", "Ahmed"); B.fill("#obCode", code); B.click("[data-act=ob-join-go]"); B.wait_for_timeout(3000); assert B.evaluate("Fam.on()")
        add = "n => { const b = Board.cfg(); b.extras = b.extras || {}; (b.extras[todayKey()] = b.extras[todayKey()] || []).push({ id: n, e: '⭐', time: '', label: n }); (b.done = b.done || {})[todayKey()] = [...(b.done[todayKey()] || []), n + '-done']; State.save(); }"
        A.evaluate(f"({add})('fromA')"); B.evaluate(f"({add})('fromB')")
        for P in (A, B, A, B): assert P.evaluate("Fam.sync(true)")
        for P in (A, B):
            ex = sorted(P.evaluate("(Board.cfg().extras[todayKey()] || []).map(x => x.id)")); dn = sorted(P.evaluate("Board.cfg().done[todayKey()] || []"))
            assert ex == ["fromA", "fromB"] and dn == ["fromA-done", "fromB-done"], (ex, dn)
        B.evaluate("const b = Board.cfg(); b.extras[todayKey()] = b.extras[todayKey()].filter(x => x.id !== 'fromA'); b.done[todayKey()] = b.done[todayKey()].filter(x => x !== 'fromA-done'); State.save()")
        for P in (B, A, B): assert P.evaluate("Fam.sync(true)")
        assert A.evaluate("(Board.cfg().extras[todayKey()] || []).map(x => x.id)") == ["fromB"] and A.evaluate("Board.cfg().done[todayKey()]") == ["fromB-done"], "a removal travels too"
        B.close()
        # ---------- reminder card waits while the Talk board is open
        C = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); C.add_init_script(SPEECH); c = C.new_page()
        c.on("pageerror", lambda e: errors.append(f"C pageerror: {e}")); c.route(lambda u: u.startswith("https://"), lambda r: r.abort())
        c.clock.install(time=datetime.datetime(2026, 12, 7, 10, 0, tzinfo=datetime.timezone.utc)); c.goto(BASE + "/index.html"); c.clock.run_for(700); c.click("[data-act=ob-demo]"); c.click(".tab[data-tab=today]")
        # Demo setup may finish after the first check. Include one full 15-second reminder cycle.
        c.clock.run_for(15500); c.evaluate("Act['brief-ok']()")
        assert c.locator("#nowcard.show").count() == 1, "the missed medicine card shows (it stays until answered)"
        c.evaluate("Board.open('talk')"); c.clock.run_for(16000); assert c.locator("#nowcard.show").count() == 0 and "Daily medicine" in c.locator("#board .nowchip").inner_text(), "a showing card moves to the bell"
        c.click("#board .nowchip"); c.clock.run_for(300); c.click("[data-act=now-done]"); c.clock.run_for(300); c.clock.run_for(46 * 60000)
        assert c.locator("#nowcard.show").count() == 0 and c.locator("#board .nowchip").count() == 1, "the card waits; a bell shows in the board header"
        top = c.evaluate("(() => { const bs = [...document.querySelectorAll('#board .bgrid .bb')].filter(x => { const r = x.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }); return bs.length > 0 && bs.every(x => { const r = x.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e && !!e.closest('#board'); }); })()"); assert top, "board buttons stay tappable"
        shot(c, "00-board-bell"); c.click("#board .nowchip"); c.clock.run_for(300); assert c.locator("#nowcard.show.over").count() == 1; c.click("[data-act=now-done]"); c.clock.run_for(300)
        assert c.locator("#board .nowchip").count() == 0
        c.evaluate("Board.close()"); C.close()
        # ---------- nothing cut off: small phone, biggest text, long words
        D = b.new_context(viewport={"width": 360, "height": 740}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); D.add_init_script(SPEECH); d2 = D.new_page()
        d2.on("pageerror", lambda e: errors.append(f"D pageerror: {e}")); d2.route(lambda u: u.startswith("https://"), lambda r: r.abort())
        d2.goto(BASE + "/index.html"); d2.wait_for_timeout(600); d2.click("[data-act=ob-demo]"); d2.wait_for_timeout(400)
        bad = []
        for lang in ["en", "ml", "tl", "ur"]:
            d2.evaluate(f"(() => {{ const S = State.get().settings; S.lang = '{lang}'; S.textSize = 3; S.contrast = true; S.simple = true; UI.applySettings(); UI.render(); }})()")
            d2.evaluate("Lost.open()"); d2.wait_for_timeout(400); bad += [f"{lang} lost: {x}" for x in overflow(d2, "#lost button, #lost a")]; d2.evaluate("Lost.close()")
            d2.evaluate("Pro.show(Sched.on(todayKey()).find(o => !o.status) || Sched.on(todayKey())[0])"); d2.wait_for_timeout(300); bad += [f"{lang} card: {x}" for x in overflow(d2, "#nowcard button")]; d2.evaluate("Pro.hide()")
            d2.evaluate("Board.open('talk')"); d2.wait_for_timeout(200); bad += [f"{lang} board: {x}" for x in overflow(d2, "#board .bcore .bb, #board .bhead button")]; d2.evaluate("Board.close()")
            if lang == "ml": d2.evaluate("Lost.open()"); d2.wait_for_timeout(300); shot(d2, "01-lost-ml-xl"); d2.evaluate("Lost.close()")
            sw = d2.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"); assert sw <= 1, f"{lang} page scrolls sideways by {sw}px"
        assert not bad, bad
        D.close(); b.close()
finally:
    srv.terminate()
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
