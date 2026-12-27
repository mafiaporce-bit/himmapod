#!/usr/bin/env python3
"""The agent speaks first: morning briefing (card, spoken once, one-tap next steps) and the reminder card
that appears and speaks at the right time (done, in 10 minutes, say again)."""
import subprocess, sys, time, pathlib, datetime
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8786
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
FAKE = "window.__said = []; Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak(u) { window.__said.push(u.text); }, getVoices() { return []; }, speaking: false } });"
errors = []; sent = []
def shot(p, n, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-pro-{n}.png"), full_page=full)
def said(p): return p.evaluate("window.__said")
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai")
        ctx.add_init_script(FAKE); p = ctx.new_page(); p.clock.install(time=datetime.datetime(2026, 12, 7, 10, 0, tzinfo=datetime.timezone.utc))   # 2:00 PM in the UAE
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}")); p.route(lambda u: u.startswith("https://"), lambda r: (sent.append(r.request.url), r.abort()))
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.clock.run_for(700); p.click("[data-act=ob-demo]"); p.click(".tab[data-tab=today]"); p.clock.run_for(600)
        p.clock.run_for(1500); assert "Daily medicine" in p.locator("#nowcard.show").inner_text(), "a medicine missed 1.5 hours ago still gets its card"; p.click("[data-act=now-close]")
        # --- briefing card
        # short card (each thing shows once, in the plan); the spoken briefing still has everything
        assert p.locator("#s-today .brpill").count() == 1; p.click("#s-today .brpill"); p.clock.run_for(200); assert p.locator("#brief").count() == 1 and p.locator("#s-today .brpill").count() == 0, "one Briefing button"
        txt = p.locator("#brief").inner_text(); assert "Good afternoon, Mariam." in txt and "Monday" in txt and "Omar has 5 things today" in txt and "was missed" in txt, txt
        assert "Speech therapy" not in txt and p.locator("#brief .brnote").count() == 0, "the card does not repeat the list"
        assert p.locator("#s-today .alert.danger").count() == 0; p.evaluate("Easy.open('plan')"); assert p.locator("#plan .tag.missed").count() >= 1 and "follow the doctor" in p.locator("#plan .mednote").inner_text(); shot(p, "00-brief", True)
        p.evaluate("Easy.open('needs')"); p.click("[data-act=brief-listen]"); time.sleep(.5); s = said(p)[-1]; assert s.startswith("Good afternoon, Mariam. Today is Monday") and "Speech therapy" in s and "expires in 40 days" in s and "Daily medicine" in s, s
        p.click("[data-act=brief-ok]"); p.clock.run_for(200); assert p.locator("#brief").count() == 0
        p.evaluate("UI.go('today')"); p.click("#s-today .brpill"); p.clock.run_for(200); assert p.locator("#brief").count() == 1 and len(said(p)) >= 2; p.click("[data-act=brief-ok]")
        # --- the reminder card at the right time: speech therapy at 2:45 PM
        assert p.locator("#nowcard.show").count() == 0; n0 = len(said(p)); p.clock.run_for(46 * 60000); 
        assert p.locator("#nowcard.show").count() == 1 and "Speech therapy" in p.locator("#nowcard").inner_text(), "card at 2:45"
        assert any("it is time for Speech therapy" in x for x in said(p)[n0:]), said(p)[n0:]; shot(p, "01-now")
        p.click("[data-act=now-say]"); assert "it is time for Speech therapy" in said(p)[-1]
        p.click("[data-act=now-later]"); p.clock.run_for(300); assert p.locator("#nowcard.show").count() == 0
        p.clock.run_for(5 * 60000); assert p.locator("#nowcard.show").count() == 0, "quiet for 10 minutes"
        p.clock.run_for(6 * 60000); assert p.locator("#nowcard.show").count() == 1, "back after 10 minutes"
        p.click("[data-act=now-done]"); p.clock.run_for(800); assert p.locator("#nowcard.show").count() == 0
        st = p.evaluate("JSON.parse(localStorage.getItem('himma.v1'))"); assert sum(1 for k, v in st["status"].items() if k.endswith("|2026-12-07") and v == "done") >= 1
        out = [u for u in sent if "fonts.g" not in u]; assert not out, f"nothing leaves the phone for briefings: {out[:2]}"
        # --- settings: turn the card off, change the time
        p.evaluate("UI.go('family'); Easy.open('set-voice')"); p.clock.run_for(200); p.click("[data-act=pro-settings]"); p.clock.run_for(400); shot(p, "02-settings")
        p.click("#prNow"); p.fill("#prTime", "06:30"); p.click("#sheetFoot .btn.primary"); p.clock.run_for(400)
        S = p.evaluate("State.get().settings"); assert S["nowCard"] is False and S["briefTime"] == "06:30" and S["brief"] is True
        # --- next morning: before the briefing time nothing, after it the card returns and is spoken once on opening
        p.evaluate("State.saveNow()"); p.clock.set_fixed_time(datetime.datetime(2026, 12, 8, 2, 0, tzinfo=datetime.timezone.utc)); p.reload(); p.click(".tab[data-tab=today]"); p.wait_for_timeout(1700)   # 6:00 AM
        assert p.locator("#brief").count() == 0
        p.clock.set_fixed_time(datetime.datetime(2026, 12, 8, 4, 0, tzinfo=datetime.timezone.utc)); p.reload(); p.click(".tab[data-tab=today]"); p.wait_for_timeout(600); p.mouse.click(5, 5); p.wait_for_timeout(1500)   # 8:00 AM
        p.evaluate("Easy.open('needs')"); assert p.locator("#brief").count() == 1 and "Good morning" in p.locator("#brief").inner_text()
        # Arabic
        p.evaluate("State.get().settings.lang='ar'; UI.applySettings(); UI.render()"); p.wait_for_timeout(300); assert "صباح الخير" in p.locator("#brief").inner_text(); shot(p, "03-brief-ar", True)
        b.close()
finally:
    srv.terminate()
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
