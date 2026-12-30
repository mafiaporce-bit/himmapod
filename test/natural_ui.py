#!/usr/bin/env python3
"""The natural voice in the page: it asks the adult first, says long answers in pieces, keeps private things on the phone,
hands over to the phone's voice when it fails, stops when told, and works in the Android app's hands-free talk."""
import subprocess, sys, time, pathlib, json, re, io, wave
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8807
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
buf = io.BytesIO(); w = wave.open(buf, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(b"\0\0" * 1600); w.close(); WAV = buf.getvalue()   # 0.2 s of silence
errors = []; posts = []; mode = {"on": True, "fail_after": 99}
ANDROID = re.search(r'FAKE = """(.*?)"""', (ROOT / "test" / "android_ui.py").read_text(), re.S).group(1).replace("speak: rec('speak'),", "speak: rec('speak'), pauseWake: rec('pauseWake'),").encode().decode("unicode_escape", "ignore")
SPY = "window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; if (window.speechSynthesis) { speechSynthesis.getVoices = () => [{ lang: 'en-US', name: 'own voice', localService: true }, { lang: 'ar-AE', name: 'own voice', localService: true }]; speechSynthesis.speak = (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 30); }; speechSynthesis.cancel = () => {}; }"
def voice(r):
    q = r.request; hd = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
    if q.method == "OPTIONS": return r.fulfill(status=204, headers=hd)
    if q.method == "GET": return r.fulfill(status=200, headers=hd, content_type="application/json", body=json.dumps({"ok": True, "service": "himma-voice", "on": mode["on"], "by": "deepgram"}))
    posts.append(q.post_data_json)
    if len(posts) > mode["fail_after"]: return r.fulfill(status=502, headers=hd, content_type="application/json", body="{}")
    r.fulfill(status=200, headers=hd, content_type="audio/wav", body=WAV)
def page(b, android=False):
    c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); c.add_init_script(ANDROID if android else SPY); p = c.new_page()
    p.on("pageerror", lambda e: errors.append(str(e))); p.route(lambda u: u.startswith("https://") and "/api/voice" not in u, lambda r: r.abort()); p.route("**/api/voice*", voice)
    p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(500)
    # The Android call recorder must start without unrelated demo alerts. Keep
    # the separate briefing check on the web page below, including its privacy check.
    if android: p.evaluate("Object.assign(State.get().settings, {brief:false, nowCard:false})")
    p.click("[data-act=ob-demo]"); p.wait_for_timeout(400)
    p.evaluate("Pro.hide(); State.get().settings.nowCard = false; State.get().settings.voice = 'phone'"); return p
def bot(p, text): p.evaluate("(x) => { if (UI.tab !== 'ask') UI.go('ask'); State.get().chat.push({ role: 'bot', ai: true, text: x }); State.save(); UI.render(); }", text); p.wait_for_timeout(150); p.locator("#chat [data-act=msg-speak]").last.click()
def idle(p): p.wait_for_function("!Speech.speaking", timeout=9000)
said = lambda p: p.evaluate("window.__said.splice(0)")
LONG = "Good morning Mariam. Omar has speech therapy today at four thirty. I found parking near the entrance. Shall I tell Ahmed? " * 4
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]); p = page(b)
        # asks first; nothing is sent before the answer (the briefing spoke with the phone's voice when the demo opened)
        p.wait_for_timeout(600); first = said(p); assert not posts, posts;
        bot(p, LONG); p.wait_for_selector("#sheet.show"); assert "Deepgram" in p.inner_text("#sheetBody") and not posts; p.wait_for_timeout(300); p.screenshot(path=str(OUT / f"{SCHEME}-nv-ask.png"))
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(500); idle(p); assert len(posts) >= 2 and "".join(x["text"].replace(" ", "") for x in posts) == LONG.replace(" ", "") and len(posts[0]["text"]) < 90 and all(x["lang"] == "en" for x in posts), posts; assert not said(p)
        n = len(posts); p.locator("#chat [data-act=msg-speak]").last.click(); p.wait_for_timeout(300); idle(p); assert len(posts) == n, "the same answer again is not paid for twice"
        # what may not leave the phone: "It is on the screen" is said in its place, with the same voice. "Read it to me" reads the whole text with the phone's own voice, and sends nothing.
        med = p.evaluate("State.get().reminders.find(r => r.kind === 'medicine').title"); p.evaluate("State.get().reminders.push({ ...State.get().reminders.find(r => r.kind === 'medicine'), id: 'tm1', title: 'Testamol 10 mg', time: '00:01' }); 0"); SCREEN = p.evaluate("[STR.en.spMed, STR.en.spCare, STR.en.spNum]")
        for private, hidden, sent in [(f"Omar has {med} at eight.", [med, "eight"], SCREEN[0]), ("Give the second dose at noon.", ["dose", "noon"], SCREEN[0]), ("Your 5 mg tablet is next.", ["5 mg", "tablet"], SCREEN[0]), ("He is allergic to peanuts.", ["peanut"], SCREEN[1]), ("Omar has autism spectrum disorder.", ["autism"], SCREEN[1]), ("Testamol is at 8 PM.", ["testamol"], SCREEN[0]), ("He has a peanut allergy.", ["peanut"], SCREEN[1]), ("Call me on 050.123.4567 now.", ["050", "123", "4567"], f"Call me on {SCREEN[2]} now."), ("Call Ahmed on 050 123 4567.", ["050", "123", "4567"], f"Call Ahmed on {SCREEN[2]}."), (f"Good morning. {med} is at eight. The park is open.", [med, "eight"], f"Good morning. {SCREEN[0]} The park is open.")]:
            posts.clear(); said(p); p.evaluate("Natural.cache.clear()"); bot(p, private); p.wait_for_timeout(400); idle(p); out = " ".join(x["text"] for x in posts); assert out == sent and not any(x.lower() in json.dumps(posts).lower() for x in hidden) and not said(p), (private, posts)
            posts.clear(); b2 = p.locator("#chat [data-act=msg-phone]").last; assert "Read it to me" in b2.inner_text(); b2.click(); p.wait_for_timeout(200); idle(p); assert not posts and said(p) == [private], ("the phone reads all of it, nothing is sent", private, posts)
        n = p.locator("#chat [data-act=msg-phone]").count(); bot(p, "The medical centre is open until nine, and Omar goes to school on 30 December 2026 at 10:30."); p.wait_for_timeout(300); idle(p); assert p.locator("#chat [data-act=msg-phone]").count() == n and posts[-1]["text"] == "The medical centre is open until nine, and Omar goes to school on 30 December 2026 at 10:30.", "ordinary words are said"
        posts.clear(); p.evaluate("Act['open-board']()"); p.wait_for_timeout(200); p.click(".bb >> nth=7"); p.evaluate("Board.say('Water')"); p.evaluate("Board.close(); Lost.open(); Lost.say('I am lost'); Lost.close(); ECard.open(); Act['ecard-speak'](); ECard.close(); Pro.say('It is time for the pill')"); p.wait_for_timeout(400); assert not posts, posts
        # Arabic, and languages it does not cover
        said(p); bot(p, "صباح الخير يا مريم."); p.wait_for_timeout(300); idle(p); assert not posts and said(p); posts.clear(); bot(p, "नमस्ते मरियम।"); p.wait_for_timeout(300); assert not posts and said(p)
        # fails in the middle: the phone says the rest
        posts.clear(); p.evaluate("Natural.cache.clear()"); mode["fail_after"] = 1; bot(p, LONG); p.wait_for_function("window.__said.length > 0", timeout=8000); s = " ".join(said(p)); assert "Good morning" in s and len(s) < len(LONG) - 20; mode["fail_after"] = 99; p.evaluate("Speech.stop()")
        # stop really stops
        posts.clear(); p.evaluate("Natural.cache.clear()"); bot(p, LONG); p.wait_for_timeout(120); p.evaluate("Speech.stop()"); p.wait_for_timeout(700); assert not p.evaluate("Speech.speaking || Natural.playing") and not said(p)
        # the switch in Family; off means off
        p.evaluate("UI.go('family'); Easy.open('set-voice')"); p.wait_for_selector("#s-family [data-act=tog-natural].on"); p.evaluate("document.querySelector('[data-act=tog-natural]').scrollIntoView({block:'center'})"); p.screenshot(path=str(OUT / f"{SCHEME}-nv-switch.png")); p.click("[data-act=tog-natural]"); posts.clear(); said(p); bot(p, "Hello Mariam."); p.wait_for_timeout(300); assert not posts and said(p) == ["Hello Mariam."]
        # the briefing, and a person under 18 who uses it alone
        p.evaluate("State.get().settings.liveVoice = true; UI.go('today'); 0"); full = p.evaluate("Pro.build().speech"); assert "Testamol" in full, full
        p.evaluate("Act['brief-listen']()"); p.wait_for_timeout(300); idle(p); out = " ".join(x["text"] for x in posts); assert "Good" in out and SCREEN[0] in out and "Testamol" not in out and med not in out and not said(p), ("the briefing: one voice, and no medicine is sent", out); posts.clear(); p.evaluate("State.get().user.role = 'self'; State.get().person.age = '12'"); bot(p, "Hello again."); p.wait_for_timeout(300); assert not posts
        # the first tap on the microphone asks once, then she listens; "no" is remembered
        m = page(b); m.evaluate("UI.go('ask'); Mic.listen = () => { window.heard = (window.heard || 0) + 1; }; Natural.check(); 0"); m.wait_for_function("Natural.on === true"); posts.clear()
        m.evaluate("Act.mic(document.querySelector('#bigMic'))"); m.wait_for_selector("#sheet.show"); assert not m.evaluate("window.heard"); m.wait_for_timeout(300); m.click("#sheetFoot .btn:not(.primary)"); m.wait_for_function("window.heard === 1"); assert m.evaluate("State.get().settings.liveVoice") is False and not posts
        m.evaluate("Act.mic(document.querySelector('#bigMic'))"); assert m.evaluate("window.heard") == 2 and m.locator("#sheet.show").count() == 0
        # a fixed sentence is never sent, also with the live voice on
        m.evaluate("State.get().settings.liveVoice = true; Speech.nice(t('hmElse'))"); m.wait_for_timeout(300); assert not posts; m.context.close()
        # a server that does not answer: the phone speaks after a short wait
        held = []; slow = page(b); slow.unroute("**/api/voice*"); slow.route("**/api/voice*", lambda route: held.append(route)); slow.wait_for_timeout(700); said(slow); slow.evaluate("Natural.on = null; State.get().settings.liveVoice = true"); bot(slow, "Hello Mariam."); slow.wait_for_timeout(2100); assert said(slow) == ["Hello Mariam."]
        # Release the blocked requests only after the timeout and local voice have been checked.
        assert held
        for route in held: route.abort()
        slow.context.close()
        # off at the server: never mentioned
        mode["on"] = False; q = page(b); q.wait_for_timeout(700); said(q); posts.clear(); bot(q, "Hello Mariam."); q.wait_for_timeout(500); assert not posts and said(q) == ["Hello Mariam."] and q.locator("#sheet.show").count() == 0; q.evaluate("UI.go('family'); Easy.open('set-voice')"); q.wait_for_timeout(400); assert q.locator("[data-act=tog-natural]").count() == 0; mode["on"] = True
        # the Android app: hands-free talk
        a = page(b, True); a.evaluate("State.get().settings.agentUrl = 'https://himma.test'; State.get().settings.liveVoice = true; State.save()"); posts.clear(); a.evaluate("Hands.start()"); a.wait_for_timeout(200)
        a.evaluate("HimmaNative.onHeard('what is the weather')"); a.wait_for_function("window.__calls.filter(c => c[0] === 'listen').length >= 2", timeout=12000); names = [c[0] for c in a.evaluate("window.__calls")]; assert posts and "pauseWake" in names and "speak" not in names and "endConversation" not in names, names
        a.evaluate("window.__calls.length = 0; Hands.stop()"); a.wait_for_timeout(200); assert "endConversation" in [c[0] for c in a.evaluate("window.__calls")]
        mode["fail_after"] = 0; posts.clear(); a.evaluate("Natural.cache.clear(); window.__calls.length = 0; Speech.nice('Hello Mariam.', () => { window.__ok = 1; })"); a.wait_for_function("window.__calls.some(c => c[0] === 'speak')"); sp = [c for c in a.evaluate("window.__calls") if c[0] == "speak"][-1]; a.evaluate(f"HimmaNative.onSpeakDone('{sp[3]}')"); assert a.evaluate("window.__ok") == 1
        b.close()
    assert not errors, errors; print(f"natural voice {SCHEME}: OK")
finally: srv.terminate()
