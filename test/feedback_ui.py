#!/usr/bin/env python3
"""The tester form through the real function on a pretend store: every step, the clock, coming back after a reload,
a failed send, English and Arabic, a therapist's extra step, a narrow phone, and the owner's private list."""
import subprocess, sys, time, pathlib, json, os, urllib.request
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8806; CODE = "only-for-this-test"
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], env={**os.environ, "FEEDBACK_CODE": CODE}); time.sleep(1.2)
errors = []; B = f"http://127.0.0.1:{PORT}"
def store(): return [json.loads(v) for _, v in json.load(urllib.request.urlopen(B + "/__store?name=feedback"))]
def run(b, lang, role, w, h, fail=False):
    c = b.new_context(viewport={"width": w, "height": h}, color_scheme=SCHEME, locale=lang, is_mobile=True, has_touch=True, permissions=["clipboard-read", "clipboard-write"]); p = c.new_page(); n = [0]
    p.on("pageerror", lambda e: errors.append(str(e)))
    def shot(): p.wait_for_timeout(120); assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (lang, n); p.screenshot(path=str(OUT / f"{SCHEME}-fb-{lang[:2]}-{n[0]}.png"), full_page=True); n[0] += 1
    def nxt(): p.click("[data-go=next]")
    def opt(k, v): p.click(f'.opt[data-n="{k}"][data-v="{v}"]')
    p.goto(B + "/feedback.html"); assert p.get_attribute("html", "dir") == ("rtl" if lang.startswith("ar") else "ltr"); shot(); nxt()
    nxt(); assert p.inner_text(".err"), "asks for an answer"; opt("role", role); shot(); nxt()
    opt("hard", "none"); opt("hard", "visits"); opt("hard", "letters"); assert p.locator('.opt[aria-checked=true]').count() == 2; shot(); nxt()
    opt("now", "whatsapp"); nxt(); opt("missed", "1-2"); nxt(); shot(); nxt()
    # task 1: clock, then the page is closed and opened again in the middle
    opt("old", "30"); p.click("[data-go=copy]"); shot()
    with c.expect_page() as pop: p.click("[data-go=run]")
    pop.value.close(); p.wait_for_selector(".clock"); p.wait_for_timeout(1200); p.reload(); p.wait_for_selector(".clock"); shot()
    p.evaluate("(() => { const s = JSON.parse(localStorage['himmapod.feedback.v1']); s.D.run.t0 -= 90000; localStorage['himmapod.feedback.v1'] = JSON.stringify(s); })()"); p.reload(); p.click("[data-go=fin]"); opt("help", "help"); shot(); nxt()
    opt("old", "never"); p.click("[data-go=run]"); p.wait_for_selector("[data-go=fail]"); [x.close() for x in c.pages if x != p]; p.click("[data-go=fail]"); nxt(); p.click("[data-go=skip]")
    opt("easy", "4"); nxt(); assert p.inner_text(".err"); opt("weekly", "5"); shot(); nxt()
    p.fill("#best", "Parking was fast"); p.fill("#worst", "Call 0501234567"); opt("quote", "yes")
    if role == "therapist": shot(); nxt(); opt("trial", "yes"); opt("price", "201-500")
    p.click("#lang"); p.click("#lang"); assert p.locator('.opt[aria-checked=true]').count() >= 1, "changing language keeps the answers"; shot()
    if fail:
        urllib.request.urlopen(B + "/__down?on=1"); p.click("[data-go=send]"); p.wait_for_function("document.querySelector('.err').textContent.length > 5"); urllib.request.urlopen(B + "/__down?on=0")
    p.click("[data-go=send]"); p.wait_for_selector("[data-go=new]"); p.wait_for_timeout(1300); shot(); p.click("[data-go=new]"); assert p.locator("[data-go=back]").count() == 0
    c.close()
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); run(b, "en-GB", "parent", 390, 844, fail=True); run(b, "ar-AE", "therapist", 320, 640)
        s = store(); assert len(s) == 2; a = [x for x in s if x["role"] == "parent"][0]; assert a["tasks"]["visit"]["old"] == 30 and 88 <= a["tasks"]["visit"]["secs"] <= 130 and a["tasks"]["visit"]["done"] == "help", a; assert a["tasks"]["move"] == {"old": None, "secs": None, "done": "no"} and a["tasks"]["letter"]["done"] == "skip"; assert "0501234567" not in json.dumps(s) and a["quote"] is True and a["trial"] == ""
        assert [x for x in s if x["role"] == "therapist"][0]["price"] == "201-500"
        c = b.new_context(viewport={"width": 390, "height": 844}, color_scheme=SCHEME); p = c.new_page(); p.on("pageerror", lambda e: errors.append(str(e))); p.goto(B + "/feedback.html#results")
        p.fill("#cd", "wrong-wrong-wrong"); p.click("#f .btn"); p.wait_for_function("document.querySelector('.err').textContent.includes('Wrong')"); p.fill("#cd", CODE); p.click("#f .btn"); p.wait_for_selector(".nums"); tx = p.inner_text("#txt")
        assert "2 people tried Himmapod." in tx and "30 minutes the usual way" in tx and "1 of 1 centre" in tx, tx; assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"); p.screenshot(path=str(OUT / f"{SCHEME}-fb-owner.png"), full_page=True)
        p.click("[data-del]"); assert len(store()) == 2; p.click("[data-del]"); p.wait_for_function("document.querySelectorAll('.one').length === 1"); assert len(store()) == 1; assert p.evaluate("JSON.stringify(localStorage)").find(CODE) < 0
        b.close()
    assert not errors, errors; print(f"feedback {SCHEME}: OK")
finally: srv.terminate()
