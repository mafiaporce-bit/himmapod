#!/usr/bin/env python3
"""The short review form (/feedback), my results (/feedback#results) and the judges page (/reviews), through the real function on a pretend store.
Every tap, Back, a failed send, very big letters, a narrow phone, the keyboard, the pass on the phone, tests, removed reviews, privacy. Made-up reviews only."""
import subprocess, sys, time, pathlib, json, os, urllib.request
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8817; CODE = "only-for-this-test"
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], env={**os.environ, "FEEDBACK_CODE": CODE}); time.sleep(1.2)
errors = []; B = f"http://127.0.0.1:{PORT}"; done = []
def ok(x): done.append(x); print("  ok", len(done), x)
def store(prefix="r/"): return [json.loads(v) for k, v in json.load(urllib.request.urlopen(B + "/__store?name=feedback")) if k.startswith(prefix)]
def page(b, w=390, h=844, **o):
    c = b.new_context(viewport={"width": w, "height": h}, color_scheme=SCHEME, is_mobile=True, has_touch=True, device_scale_factor=2, permissions=["clipboard-read", "clipboard-write"], **o); p = c.new_page(); p.on("pageerror", lambda e: errors.append(str(e))); return c, p
def fits(p): p.wait_for_timeout(120); assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), p.url
def shot(p, n): fits(p); p.screenshot(path=str(OUT / f"{SCHEME}-rv-{n}.png"), full_page=True)
def tap(p, name):
    o = p.locator(".opt").filter(has=p.get_by_text(name, exact=True)); (o.locator("input") if o.count() else p.get_by_text(name, exact=True).first).tap()
def on(p): return p.evaluate("[...document.querySelectorAll('input:checked')].map(i => i.name + ':' + i.value)")
CUT = """[...document.querySelectorAll('.opt')].filter(o => { const s = o.querySelector('span'), r = document.createRange(); r.selectNodeContents(s); const a = r.getBoundingClientRect(), b = o.getBoundingClientRect(); return a.left < b.left + 2 || a.right > b.right - 2 || a.top < b.top + 2 || a.bottom > b.bottom - 2; }).map(o => o.textContent)"""
COLS = "getComputedStyle(document.querySelector('.opts')).gridTemplateColumns.split(' ').length"
SAME = "(() => { const s = [...document.querySelectorAll('.opts')].map(g => [...g.children].map(o => { const r = o.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); })); return s.every(l => new Set(l).size === 1); })()"
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        # ---- the form
        c, p = page(b); p.goto(B + "/feedback"); p.wait_for_selector("h1"); assert on(p) == [], "nothing is chosen before a tap"; tx = p.inner_text("main")
        for x in ("Page 1 of 3", "Not your real name, please.", "For people aged 18 or older. A parent can answer for a child.", "Person of Determination", "Therapist or teacher", "Useful", "Nice look", "Easy to use"): assert x in tx, x
        assert not p.locator("input[type=password], input[type=tel]").count(); assert p.evaluate(COLS) == 2 and p.evaluate(SAME) and p.evaluate(CUT) == []; ok("page 1: no code, no phone number, nothing chosen, two equal columns")
        assert p.evaluate("getComputedStyle(document.body).color") == "rgb(11, 31, 75)"; shot(p, "1-empty")
        p.fill("#nick", "Star"); tap(p, "Parent"); assert on(p) == ["role:parent"]
        o = p.locator(".opt", has_text="Parent"); assert o.evaluate("e => getComputedStyle(e).backgroundColor") == "rgb(11, 91, 211)" and o.evaluate("e => getComputedStyle(e).color") == "rgb(255, 255, 255)" and o.locator("svg").evaluate("e => getComputedStyle(e).opacity") == "1"; ok("a chosen box is blue with white letters and a tick, in both looks of the phone")
        tap(p, "Parent"); assert on(p) == []; tap(p, "Parent"); assert on(p) == ["role:parent"]; ok("a second tap takes an answer back")
        for k, n in (("useful", 5), ("look", 4), ("easy", 3)): p.locator(f"input[name={k}][value='{n}']").tap()
        assert p.evaluate("['useful','look','easy'].map(k => document.querySelectorAll(`.st.on input[name=${k}]`).length)") == [5, 4, 3]; assert p.locator("input[name=useful][value='5']").get_attribute("aria-label") == "5 stars of 5"; shot(p, "1"); ok("stars")
        tap(p, "Next"); assert "Will Himmapod really help you or your family?" in p.inner_text("main") and "Tap as many as you like." in p.inner_text("main"); assert all(x in p.inner_text("main") for x in ("Himma sees", "Himma listens", "Sign language", "Himma guides me", "Talk board")); tap(p, "Yes, a lot"); tap(p, "Sign language"); tap(p, "The voice"); tap(p, "Parking"); tap(p, "Does tasks for me"); assert p.evaluate(COLS) == 2 and p.evaluate(SAME) and p.evaluate(CUT) == []; shot(p, "2"); tap(p, "Next")
        tap(p, "Faster"); tap(p, "Bigger text"); assert len(on(p)) == 2; tap(p, "Nothing, it is good"); assert on(p) == ["better:nothing"]; tap(p, "Hears my words better"); assert on(p) == ["better:hears"]; ok('"Nothing, it is good" clears the others, and another answer clears it')
        assert "Jim may show your answers and words on a public page and in a contest, without your nickname." in p.inner_text("main"); assert p.locator(".note").bounding_box()["y"] < p.get_by_text("Send my review").bounding_box()["y"]; ok("the privacy line stands before Send")
        p.fill("#more", "She reads my letters. Call 0501234567"); shot(p, "3"); tap(p, "Back"); assert on(p) == ["help:yes", "liked:sign", "liked:voice", "liked:parking", "liked:tasks"]; tap(p, "Back"); assert on(p) == ["role:parent", "useful:5", "look:4", "easy:3"] and p.input_value("#nick") == "Star"; tap(p, "Next"); tap(p, "Next"); assert p.input_value("#more").startswith("She reads"); p.go_back(); assert "Page 2" in p.inner_text("main"); p.go_forward(); p.wait_for_selector("#more"); p.reload(); assert p.input_value("#more").startswith("She reads") and on(p) == ["better:hears"]; ok("Back, the phone's own Back and a reload keep every answer")
        urllib.request.urlopen(B + "/__down?on=1"); tap(p, "Send my review"); p.wait_for_function("document.querySelector('.err').textContent.includes('still here')"); urllib.request.urlopen(B + "/__down?on=0"); tap(p, "Send my review"); p.wait_for_selector("text=Thank you!"); shot(p, "4"); r = store(); assert len(r) == 1 and r[0]["nick"] == "Star" and r[0]["help"] == "yes" and r[0]["liked"] == ["sign", "voice", "parking", "tasks"] and r[0]["better"] == ["hears"] and "050" not in r[0]["more"], r; ok("a failed send loses nothing, then it is saved without the phone number")
        p.go_back(); p.wait_for_timeout(150); assert "Thank you!" in p.inner_text("main"); tap(p, "Another person wants to answer"); assert on(p) == [] and p.input_value("#nick") == ""; tap(p, "Next"); tap(p, "Next"); tap(p, "Send my review"); assert "one answer" in p.inner_text(".err") and len(store()) == 1; ok("a new person starts empty; an empty review is not sent")
        c.close()
        # ---- narrow phone, very big letters, computer, keyboard
        for w, px, cols in ((320, 16, 2), (390, 32, 1), (320, 26, 1), (1280, 16, 2)):
            c, p = page(b, w, 800); p.goto(B + "/feedback"); p.add_style_tag(content=f"html{{font-size:{px}px}}"); p.evaluate("dispatchEvent(new Event('resize'))")
            for n in (1, 2, 3):
                fits(p); assert p.evaluate(COLS) == cols and p.evaluate(CUT) == [] and p.evaluate(SAME), (w, px, n, p.evaluate(COLS), p.evaluate(CUT)); p.screenshot(path=str(OUT / f"{SCHEME}-rv-{w}-{px}-{n}.png"), full_page=True)
                if n < 3: tap(p, "Next"); p.evaluate("dispatchEvent(new Event('resize'))")
            c.close()
        ok("320 px, a computer, and one column when the letters are very big: no word is cut")
        c, p = page(b); p.goto(B + "/feedback"); p.focus("input[name=role][value=pod]"); p.keyboard.press("Space"); p.keyboard.press("ArrowDown"); assert on(p) == ["role:parent"]; p.focus("input[name=easy][value='1']"); p.keyboard.press("Space"); p.keyboard.press("ArrowRight"); assert "easy:2" in on(p); tree = p.locator("main").aria_snapshot(); assert 'radio "Parent" [checked]' in tree and 'radiogroup "Useful"' in tree and 'group "Who are you?"' in tree, tree
        small = p.evaluate("[...document.querySelectorAll('button,.opt,.st,input[type=text]')].filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).length"); assert small == 0; ok("works with the keyboard and a screen reader, every button is big enough")
        # more made-up reviews, and one old long answer
        def post(o): 
            q = urllib.request.Request(B + "/api/feedback", json.dumps(o).encode(), {"content-type": "application/json", "sec-fetch-site": "same-origin"}); return json.load(urllib.request.urlopen(q))
        post({"v": 2, "id": "b" * 20, "nick": "Moon", "role": "pod", "useful": 2, "look": 4, "easy": 2, "help": "notyet", "liked": ["easy"], "better": ["hears", "bigger"], "more": "She did not understand me. <i>Bad</i> day."})
        post({"v": 2, "id": "c" * 20, "nick": "Tester Jim", "role": "pro", "useful": 5, "look": 5, "easy": 5, "help": "yes", "liked": [], "better": [], "more": "TESTWORDS"})
        post({"id": "d" * 20, "role": "parent", "hard": ["visits"], "now": [], "missed": "1-2", "tasks": {"visit": {"old": 30, "secs": 90, "done": "yes"}}, "easy": 4, "weekly": 5, "best": "OLDWORDS", "quote": True})
        # ---- my results
        p.goto(B + "/feedback#results"); p.wait_for_selector("#cd"); shot(p, "login"); p.fill("#cd", "wrong-wrong-wrong"); tap(p, "Open my results"); p.wait_for_function("document.querySelector('.err').textContent.includes('Wrong')"); assert not p.is_checked("#rem")
        p.fill("#cd", CODE); p.locator(".keep").tap(); tap(p, "Open my results"); p.wait_for_selector(".nums"); m = p.inner_text("main"); assert "Star" in m and "Moon" in m and "2 of 3" in m and "3 comments wait for you." in m, m
        assert CODE not in p.evaluate("JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + location.href + document.documentElement.outerHTML"); ok("my results open with the code; the code itself is nowhere on the phone, in the page or in the link")
        shot(p, "mine"); p.reload(); p.wait_for_selector(".nums"); ok("remembered on this phone")
        order = p.evaluate("[...document.querySelectorAll('#list .who span')].map(x => x.textContent)"); assert order == ["Tester Jim", "Moon", "Star"], order
        for f, n in (("pod", 1), ("parent", 1), ("words", 3), ("all", 3)): p.locator(f"[data-f={f}]").tap(); assert p.locator("#list article").count() == n, f
        ok("newest first, and the four filters")
        card = lambda n: p.locator("#list article", has_text=n)
        card("Tester Jim").get_by_text("This is a test").tap(); p.wait_for_function("document.querySelector('.nums b').textContent === '2'"); assert "Test, not counted" in card("Tester Jim").inner_text() and "1 test not counted." in p.inner_text("main"); ok("a test is not counted")
        card("Moon").get_by_text("Show the words to judges").tap(); p.wait_for_function("document.body.innerText.includes('Judges can read these words')")
        tap(p, "Copy all for my pitch"); p.wait_for_function("document.querySelector('#cp').textContent === 'Copied'"); clip = p.evaluate("navigator.clipboard.readText()"); assert "2 reviews" in clip and "She did not understand me." in clip and "Yes, a lot: 1" in clip and not any(x in clip for x in ("Star\n", "Moon", "Jim", "TESTWORDS", "OLDWORDS")), clip; ok("the text for my pitch: numbers and words, no nicknames, no tests")
        assert not p.get_by_text("OLDWORDS").is_visible(); p.locator("#d-old summary").tap(); assert p.get_by_text("OLDWORDS").is_visible(); ok("old long answers are in their own list")
        # ---- the judges page: no code, another phone
        c2, j = page(b); j.goto(B + "/reviews"); j.wait_for_selector(".nums"); m = j.inner_text("main"); html = j.content(); assert "This is a small pilot test." in m and "She did not understand me." in m and "Person of Determination" in m and "1 comment waits for this check." in m and "1 test entry is not counted." in m and "0 reviews were removed." in m and "How we tested" in m, m
        assert not any(x in html for x in ("Moon", "Star<", "Tester Jim", "TESTWORDS", "OLDWORDS", "reads my letters", "b" * 20)); assert j.locator("meta[name=robots]").get_attribute("content") == "noindex, nofollow"; assert j.locator("input, textarea, main button").count() == 0; assert "&lt;i&gt;" not in html and "<i>Bad" not in html; shot(j, "judges"); ok("the judges page opens without a code: numbers and approved words only, no nickname, no test, no old answer")
        # delete after a question, edit the text, then the judges see it
        card("Moon").get_by_text("Delete", exact=True).tap(); assert "cannot get it back" in p.inner_text("[role=alertdialog]"); p.get_by_text("Keep it").tap(); assert len(store()) == 3; card("Moon").get_by_text("Delete", exact=True).tap(); shot(p, "delete"); p.locator("[role=alertdialog]").get_by_text("Delete", exact=True).tap(); p.wait_for_function("document.querySelectorAll('#list article').length === 2"); assert len(store()) == 2 and "Moon" not in json.dumps(store("")); ok("delete asks first, then it is really gone")
        p.fill("#how", "Made-up text for this test."); p.locator("#hs").tap(); p.wait_for_function("document.querySelector('#hs').textContent === 'Saved'"); j.reload(); j.wait_for_selector(".nums"); m = j.inner_text("main"); assert "Made-up text for this test." in m and "1 review was removed." in m and "did not understand" not in m; ok("my text and the number of removed reviews are on the judges page")
        for w in (320, 1280): c3, q = page(b, w, 800); q.goto(B + "/reviews"); q.wait_for_selector(".nums"); shot(q, f"judges-{w}"); c3.close()
        tap(p, "Sign out"); p.wait_for_selector("#cd"); assert p.evaluate("Object.keys(localStorage).length") == 0; p.reload(); p.wait_for_selector("#cd"); ok("sign out forgets this phone")
        urllib.request.urlopen(B + "/__down?on=1"); j.reload(); j.wait_for_selector("#again"); urllib.request.urlopen(B + "/__down?on=0"); j.locator("#again").tap(); j.wait_for_selector(".nums"); ok("without internet the judges page says so and tries again")
        b.close()
    assert not errors, errors; print(f"reviews {SCHEME}: all {len(done)} checks OK")
finally: srv.terminate()
