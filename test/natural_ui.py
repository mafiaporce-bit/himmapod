#!/usr/bin/env python3
"""Deepgram opt-in, streamed replies, privacy and retries. A missing or failed
voice must leave the text available without starting any device speech."""
import sys, pathlib, json, re, io, wave
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT)))
PORT = srv.server_port
Thread(target=srv.serve_forever, daemon=True).start()
buf = io.BytesIO(); w = wave.open(buf, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(b"\0\0" * 1600); w.close(); WAV = buf.getvalue()   # 0.2 s of silence
errors = []; posts = []; mode = {"on": True, "fail_after": 99}
ANDROID = re.search(r'FAKE = """(.*?)"""', (ROOT / "test" / "android_ui.py").read_text(), re.S).group(1).replace("speak: rec('speak'),", "speak: rec('speak'), pauseWake: rec('pauseWake'),").encode().decode("unicode_escape", "ignore")
# Use the real bundled clips and keep a cumulative record of all device speech.
ANDROID = ANDROID.replace("Recorded.find = () => null;", "") + """
for (const method of ['speak', 'speakLocal']) {
  HimmaAndroid[method] = (...args) => {
    __calls.push([method, ...args]);
    __said.push(args[0]);
  };
}
"""
SPY = """
window.__said = [];
window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
Object.defineProperty(window, 'speechSynthesis', {value: {
  getVoices: () => ['en-US', 'ar-AE'].map(lang => ({lang,name:'Test voice',localService:true})),
  speak: u => { __said.push(u.text); setTimeout(() => u.onend?.(), 30); },
  cancel: () => {}
}});
"""
def voice(r):
    q = r.request; hd = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
    if q.method == "OPTIONS": return r.fulfill(status=204, headers=hd)
    if q.method == "GET": return r.fulfill(status=200, headers=hd, content_type="application/json", body=json.dumps({"ok": True, "service": "himma-voice", "on": mode["on"], "by": "deepgram"}))
    posts.append(q.post_data_json)
    if posts[-1].get("by") != "deepgram" or posts[-1].get("lang") != "en":
        errors.append("Expected an English Deepgram request")
    if len(posts) > mode["fail_after"] or len(posts) == mode.get("fail_at"): return r.fulfill(status=502, headers=hd, content_type="application/json", body="{}")
    r.fulfill(status=200, headers=hd, content_type="audio/wav", body=WAV)
def page(b, android=False):
    c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, reduced_motion="reduce", color_scheme=SCHEME, timezone_id="Asia/Dubai"); c.add_init_script(SPY + (ANDROID if android else "")); p = c.new_page()
    p.on("pageerror", lambda e: errors.append(str(e))); p.route(lambda u: u.startswith("https://") and "/api/voice" not in u, lambda r: r.abort()); p.route("**/api/voice*", voice)
    p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(500)
    # The Android call recorder must start without unrelated demo alerts. Keep
    # the separate briefing check on the web page below, including its privacy check.
    if android: p.evaluate("Object.assign(State.get().settings, {brief:false, nowCard:false})")
    p.click("[data-act=ob-demo]"); p.wait_for_timeout(400)
    p.evaluate("Pro.hide(); State.get().person.age='28'; State.get().settings.nowCard = false; State.get().settings.voice = 'phone'"); return p
def bot(p, text): p.evaluate("(x) => { if (UI.tab !== 'ask') UI.go('ask'); State.get().chat.push({ role: 'bot', ai: true, text: x }); State.save(); UI.render(); }", text); p.wait_for_timeout(150); p.locator("#chat [data-act=msg-speak]").last.click()
def idle(p): p.wait_for_function("!Speech.speaking", timeout=9000)
def said(p):
    calls = p.evaluate("window.__said")
    assert not calls, ("Unexpected device speech", calls)
    return calls
LONG = "Good morning Mariam. Omar has speech therapy today at four thirty. I found parking near the entrance. Shall I tell Ahmed? " * 4
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--disable-3d-apis", "--autoplay-policy=no-user-gesture-required"]); p = page(b)
        # Neither an automatic briefing nor a manual request may send a reply before consent.
        p.wait_for_timeout(600); assert not said(p) and not posts, posts
        bot(p, LONG); p.wait_for_selector("#sheet.show"); assert "Deepgram" in p.inner_text("#sheetBody") and not posts; p.wait_for_timeout(300); p.screenshot(path=str(OUT / f"{SCHEME}-nv-ask.png"))
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(500); idle(p); assert len(posts) >= 2 and "".join(x["text"].replace(" ", "") for x in posts) == LONG.replace(" ", "") and len(posts[0]["text"]) < 90 and all(x["lang"] == "en" for x in posts), posts; assert not said(p)
        n = len(posts); p.locator("#chat [data-act=msg-speak]").last.click(); p.wait_for_timeout(300); idle(p); assert len(posts) == n, "the same answer again is not paid for twice"
        # A complete private message stays on screen. A live stream that has
        # already begun can continue only with the redacted replacement.
        med = p.evaluate("State.get().reminders.find(r => r.kind === 'medicine').title"); p.evaluate("State.get().reminders.push({ ...State.get().reminders.find(r => r.kind === 'medicine'), id: 'tm1', title: 'Testamol 10 mg', time: '00:01' }); 0"); SCREEN = p.evaluate("[STR.en.spMed, STR.en.spCare, STR.en.spNum]")
        for private, hidden, sent in [(f"Omar has {med} at eight.", [med, "eight"], SCREEN[0]), ("Give the second dose at noon.", ["dose", "noon"], SCREEN[0]), ("Your 5 mg tablet is next.", ["5 mg", "tablet"], SCREEN[0]), ("He is allergic to peanuts.", ["peanut"], SCREEN[1]), ("Omar has autism spectrum disorder.", ["autism"], SCREEN[1]), ("Testamol is at 8 PM.", ["testamol"], SCREEN[0]), ("He has a peanut allergy.", ["peanut"], SCREEN[1]), ("Call me on 050.123.4567 now.", ["050", "123", "4567"], f"Call me on {SCREEN[2]} now."), ("Call Ahmed on 050 123 4567.", ["050", "123", "4567"], f"Call Ahmed on {SCREEN[2]}."), (f"Good morning. {med} is at eight. The park is open.", [med, "eight"], f"Good morning. {SCREEN[0]} The park is open.")]:
            posts.clear(); p.evaluate("Natural.cache.clear()"); bot(p, private)
            p.wait_for_timeout(400); idle(p)
            assert not posts and not said(p), (private, posts)
            assert private in p.inner_text("#chat"), private
            p.evaluate("t=>{Natural.cache.clear();Natural.keep='live';Speech.nice(t)}", private)
            p.wait_for_timeout(400); idle(p)
            out = " ".join(x["text"] for x in posts)
            assert out == sent and not any(x.lower() in json.dumps(posts).lower() for x in hidden) and not said(p), (private, posts)
            assert not p.locator("#chat [data-act=msg-phone]").count(), "No device playback for private details"
        posts.clear()
        ordinary = "The medical centre is open until nine, and Omar goes to school on 30 December 2026 at 10:30."
        bot(p, ordinary); p.wait_for_timeout(300); idle(p)
        assert posts[-1]["text"] == ordinary and not said(p), "ordinary words are said"
        posts.clear(); p.evaluate("Act['open-board']()"); p.wait_for_timeout(200); p.click(".bb >> nth=7"); p.evaluate("Board.say('Water')"); p.evaluate("Board.close(); Lost.open(); Lost.say('I am lost'); Lost.close(); ECard.open(); Act['ecard-speak'](); ECard.close(); Pro.say('It is time for the pill')"); p.wait_for_timeout(400); assert not posts, posts
        assert not said(p)
        # A simulated Arabic device voice is present but must never be selected.
        for unsupported in ("صباح الخير يا مريم.", "नमस्ते मरियम।"):
            bot(p, unsupported); p.wait_for_timeout(300); idle(p)
            assert not posts and not said(p) and unsupported in p.inner_text("#chat")
        # 5.5: fails in the middle: that part is tried once more, then she is quiet. Never another voice in the middle. "Listen" stays.
        posts.clear(); p.evaluate("Natural.cache.clear()"); mode["fail_after"] = 1; bot(p, LONG); p.wait_for_timeout(400); idle(p); p.wait_for_timeout(200); assert not said(p) and len(posts) == 3 and posts[1] == posts[2], posts; assert "Listen" in p.locator("#chat [data-act=msg-speak]").last.inner_text(); mode["fail_after"] = 99
        # one failed part, and the second try works: she goes on to the end with the same voice
        posts.clear(); p.evaluate("Natural.cache.clear()"); mode["fail_at"] = 2; bot(p, LONG); p.wait_for_timeout(400); idle(p); mode["fail_at"] = 0; one = [x["text"] for i, x in enumerate(posts) if i != 1]; assert not said(p) and "".join(sorted(set(one), key=one.index)).replace(" ", "") == LONG.replace(" ", ""), posts
        # An unavailable voice leaves a retry notice and the reply text.
        posts.clear(); p.evaluate("Natural.cache.clear()"); mode["fail_after"] = 0; bot(p, LONG); p.wait_for_function("document.querySelector('#toast').innerText.includes('Deepgram is unavailable')", timeout=8000); idle(p); assert not said(p) and len(posts)==2; mode["fail_after"] = 99; p.evaluate("Speech.stop();Natural.on=true;Natural.at=Date.now()")
        # stop really stops
        posts.clear(); p.evaluate("Natural.cache.clear()"); bot(p, LONG); p.wait_for_timeout(120); p.evaluate("Speech.stop()"); p.wait_for_timeout(700); assert not p.evaluate("Speech.speaking || Natural.playing") and not said(p)
        # the switch in Family; off means off
        p.evaluate("UI.go('family'); Easy.open('set-voice')"); p.wait_for_selector("#s-family [data-act=tog-natural].on"); p.evaluate("document.querySelector('[data-act=tog-natural]').scrollIntoView({block:'center'})"); p.screenshot(path=str(OUT / f"{SCHEME}-nv-switch.png")); p.click("[data-act=tog-natural]"); posts.clear(); said(p); bot(p, "Hello Mariam."); p.wait_for_timeout(300); assert not posts and not said(p)
        # the briefing, and a person under 18 who uses it alone
        p.evaluate("State.get().settings.liveVoice = true; UI.go('today'); 0"); full = p.evaluate("Pro.build().speech"); assert "Testamol" in full, full
        p.evaluate("Act['brief-listen']()"); p.wait_for_timeout(300); idle(p)
        assert not posts and not said(p), "A briefing containing medicine must stay private"
        p.evaluate("State.get().user.role = 'self'; State.get().person.age = '12'")
        bot(p, "Hello again."); p.wait_for_timeout(300)
        assert not posts and not said(p)
        # the first tap on the microphone asks once, then she listens; "no" is remembered
        m = page(b); m.evaluate("UI.go('ask'); Mic.listen = () => { window.heard = (window.heard || 0) + 1; }; Natural.check(); 0"); m.wait_for_function("Natural.on === true"); posts.clear()
        m.evaluate("Act.mic(document.querySelector('#bigMic'))"); m.wait_for_selector("#sheet.show"); assert not m.evaluate("window.heard"); m.wait_for_timeout(300); m.click("#sheetFoot .btn:not(.primary)"); m.wait_for_function("window.heard === 1"); assert m.evaluate("State.get().settings.liveVoice") is False and not posts
        m.evaluate("Act.mic(document.querySelector('#bigMic'))"); assert m.evaluate("window.heard") == 2 and m.locator("#sheet.show").count() == 0
        # a fixed sentence is never sent, also with the live voice on
        m.evaluate("State.get().settings.liveVoice = true; Speech.nice(t('hmElse'))"); m.wait_for_timeout(300); assert not posts and not said(m); m.context.close()
        # Neither a saved phone preference nor a narrow screen reintroduces
        # a device picker. Test voice must work locally without an online opt-in.
        v = page(b)
        v.evaluate("""()=>{
            localStorage.setItem('himma.voice', JSON.stringify({en:'Test voice'}));
            Object.assign(State.get().settings, {textSize:3, liveVoice:false});
            UI.applySettings(); UI.go('family'); Easy.open('set-voice');
        }""")
        v.set_viewport_size({"width": 320, "height": 700})
        v.wait_for_timeout(300)
        assert not v.locator("#s-family .ownvoice, #s-family [data-act=own-voice]").count()
        test = v.locator("#s-family [data-act=test-voice]")
        test.scroll_into_view_if_needed()
        v.screenshot(path=str(OUT / f"{SCHEME}-nv-320.png"))
        assert v.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        test.click()
        v.wait_for_function("""Speech.speaking && Recorded.now === "Hi, I'm Himma. How can I help you?" """)
        idle(v); assert not said(v) and not posts
        v.context.close()
        # a server that needs 3 seconds to say "yes": she waits for it, no other voice
        lazy = page(b); lazy.wait_for_timeout(700); said(lazy); posts.clear(); lazy.evaluate("()=>{const f=Agent.fetchT;Agent.fetchT=async function(u){if(String(u).includes('by=deepgram'))await new Promise(r=>setTimeout(r,3000));return f.apply(this,arguments)};Natural.on=null;Natural.cache.clear();State.get().settings.liveVoice=true}"); bot(lazy, "Hello Mariam."); lazy.wait_for_timeout(2000); assert not said(lazy) and not posts; lazy.wait_for_timeout(1800); assert not said(lazy) and [x["text"] for x in posts] == ["Hello Mariam."]; lazy.evaluate("Natural.on=false;Natural.at=Date.now()-31000"); assert not lazy.evaluate("Natural.known()"), "a no counts for 30 seconds only"; lazy.context.close()
        # A server timeout also shows a retry notice.
        held = []; slow = page(b); slow.unroute("**/api/voice*"); slow.route("**/api/voice*", lambda route: held.append(route)); slow.wait_for_timeout(700); said(slow); slow.evaluate("Natural.on = null; State.get().settings.liveVoice = true"); bot(slow, "Hello Mariam."); slow.wait_for_timeout(3000); assert not said(slow); slow.wait_for_timeout(1700); assert not said(slow) and "Deepgram is unavailable" in slow.inner_text("#toast")
        # Release the blocked requests only after the timeout and offline notice have been checked.
        assert held
        for route in held: route.abort()
        slow.context.close()
        # off at the server: never mentioned
        mode["on"] = False; q = page(b); q.wait_for_timeout(700); said(q); posts.clear(); bot(q, "Hello Mariam."); q.wait_for_timeout(500); assert not posts and not said(q) and q.locator("#sheet.show").count() == 0; q.evaluate("UI.go('family'); Easy.open('set-voice')"); q.wait_for_timeout(400); assert q.locator("[data-act=tog-natural]").count() == 0; mode["on"] = True
        # the Android app: hands-free talk
        a = page(b, True); a.evaluate("State.get().settings.agentUrl = 'https://himma.test'; State.get().settings.liveVoice = true; State.save()"); posts.clear(); a.evaluate("Hands.start()"); a.wait_for_timeout(200)
        a.evaluate("HimmaNative.onHeard('what is the weather')"); a.wait_for_function("window.__calls.filter(c => c[0] === 'listen').length >= 2", timeout=12000); names = [c[0] for c in a.evaluate("window.__calls")]; assert posts and "pauseWake" in names and "speak" not in names and "endConversation" not in names, names
        a.evaluate("window.__calls.length = 0; Hands.stop()"); a.wait_for_timeout(200); assert "endConversation" in [c[0] for c in a.evaluate("window.__calls")]
        # Failed speech must not advance an action or start listening.
        mode["fail_after"] = 0; posts.clear()
        a.evaluate("""()=>{
            Natural.cache.clear(); window.__calls.length = 0; window.__ok = 0;
            Speech.nice('Hello Mariam.', () => { window.__ok++; });
        }""")
        a.wait_for_function("!Natural.playing && !Speech.speaking && !Speech.reply", timeout=9000)
        a.wait_for_timeout(300); idle(a)
        assert len(posts) == 2 and not said(a), posts
        assert a.evaluate("__ok===0 && !Mic.active && !__calls.some(c=>c[0]==='listen')")
        posts.clear(); mode["fail_after"] = 99
        a.evaluate("Speech.speak('Private note.',()=>__ok++,{priv:1},true)")
        a.wait_for_timeout(300); idle(a)
        assert not posts and not said(a) and a.evaluate("__ok===0 && !Mic.active")
        b.close()
    assert not errors, errors; print(f"natural voice {SCHEME}: OK")
finally:
    srv.shutdown()
    srv.server_close()
