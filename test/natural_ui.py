#!/usr/bin/env python3
"""The natural voice in the page: it asks the adult first, says long answers in pieces, keeps private things on the phone,
uses an offline Deepgram notice on failure, stops when told, and works in the Android app's hands-free talk."""
import subprocess, sys, time, pathlib, json, re, io, wave
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8807
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
buf = io.BytesIO(); w = wave.open(buf, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(b"\0\0" * 1600); w.close(); WAV = buf.getvalue()   # 0.2 s of silence
errors = []; posts = []; mode = {"on": True, "fail_after": 99}
ANDROID = re.search(r'FAKE = """(.*?)"""', (ROOT / "test" / "android_ui.py").read_text(), re.S).group(1).replace("speak: rec('speak'),", "speak: rec('speak'), pauseWake: rec('pauseWake'),").encode().decode("unicode_escape", "ignore")
# Keep the bundled clips enabled for the offline Deepgram notice.
ANDROID = ANDROID.replace("Recorded.find = () => null;", "")
SPY = "window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; if (window.speechSynthesis) { speechSynthesis.getVoices = () => [{ lang: 'en-US', name: 'own voice', localService: true }, { lang: 'ar-AE', name: 'own voice', localService: true }]; speechSynthesis.speak = (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 30); }; speechSynthesis.cancel = () => {}; }"
def voice(r):
    q = r.request; hd = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
    if q.method == "OPTIONS": return r.fulfill(status=204, headers=hd)
    if q.method == "GET": return r.fulfill(status=200, headers=hd, content_type="application/json", body=json.dumps({"ok": True, "service": "himma-voice", "on": mode["on"], "by": "deepgram"}))
    posts.append(q.post_data_json)
    if len(posts) > mode["fail_after"] or len(posts) == mode.get("fail_at"): return r.fulfill(status=502, headers=hd, content_type="application/json", body="{}")
    r.fulfill(status=200, headers=hd, content_type="audio/wav", body=WAV)
def page(b, android=False):
    c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); c.add_init_script(ANDROID if android else SPY); p = c.new_page()
    p.on("pageerror", lambda e: errors.append(str(e))); p.route(lambda u: u.startswith("https://") and "/api/voice" not in u, lambda r: r.abort()); p.route("**/api/voice*", voice)
    p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(500)
    # The Android call recorder must start without unrelated demo alerts. Keep
    # the separate briefing check on the web page below, including its privacy check.
    if android: p.evaluate("Object.assign(State.get().settings, {brief:false, nowCard:false})")
    p.click("[data-act=ob-demo]"); p.wait_for_timeout(400)
    p.evaluate("Pro.hide(); State.get().person.age='28'; State.get().settings.nowCard = false; State.get().settings.voice = 'phone'"); return p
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
            posts.clear(); said(p); p.evaluate("Natural.cache.clear()"); bot(p, private); p.wait_for_timeout(400); idle(p); assert not posts and said(p) == [private], ("5.5: one answer, one voice: the phone reads all of it, nothing is sent", private, posts)
            # her first sentence was already said with the live voice (flow.js), and then a private word comes: the same voice goes on and leaves it out
            p.evaluate("t=>{Natural.cache.clear();Natural.keep='live';Speech.nice(t)}", private); p.wait_for_timeout(400); idle(p); out = " ".join(x["text"] for x in posts); assert out == sent and not any(x.lower() in json.dumps(posts).lower() for x in hidden) and not said(p), (private, posts)
            posts.clear(); b2 = p.locator("#chat [data-act=msg-phone]").last; assert "Read it to me" in b2.inner_text(); b2.click(); p.wait_for_timeout(200); idle(p); assert not posts and said(p) == [private], ("the phone reads all of it, nothing is sent", private, posts)
        n = p.locator("#chat [data-act=msg-phone]").count(); bot(p, "The medical centre is open until nine, and Omar goes to school on 30 December 2026 at 10:30."); p.wait_for_timeout(300); idle(p); assert p.locator("#chat [data-act=msg-phone]").count() == n and posts[-1]["text"] == "The medical centre is open until nine, and Omar goes to school on 30 December 2026 at 10:30.", "ordinary words are said"
        posts.clear(); p.evaluate("Act['open-board']()"); p.wait_for_timeout(200); p.click(".bb >> nth=7"); p.evaluate("Board.say('Water')"); p.evaluate("Board.close(); Lost.open(); Lost.say('I am lost'); Lost.close(); ECard.open(); Act['ecard-speak'](); ECard.close(); Pro.say('It is time for the pill')"); p.wait_for_timeout(400); assert not posts, posts
        # Arabic, and languages it does not cover
        said(p); bot(p, "صباح الخير يا مريم."); p.wait_for_timeout(300); idle(p); assert not posts and said(p); posts.clear(); p.evaluate("OwnVoice.told=false"); bot(p, "नमस्ते मरियम।"); p.wait_for_timeout(300); assert not posts and not said(p) and "Please read" in p.inner_text("#toast"), "5.5: no Hindi voice on this device: never a voice of another language, the words stay on the screen"
        # 5.5: fails in the middle: that part is tried once more, then she is quiet. Never another voice in the middle. "Listen" stays.
        posts.clear(); p.evaluate("Natural.cache.clear()"); mode["fail_after"] = 1; bot(p, LONG); p.wait_for_timeout(400); idle(p); p.wait_for_timeout(200); assert not said(p) and len(posts) == 3 and posts[1] == posts[2], posts; assert "Listen" in p.locator("#chat [data-act=msg-speak]").last.inner_text(); mode["fail_after"] = 99
        # one failed part, and the second try works: she goes on to the end with the same voice
        posts.clear(); p.evaluate("Natural.cache.clear()"); mode["fail_at"] = 2; bot(p, LONG); p.wait_for_timeout(400); idle(p); mode["fail_at"] = 0; one = [x["text"] for i, x in enumerate(posts) if i != 1]; assert not said(p) and "".join(sorted(set(one), key=one.index)).replace(" ", "") == LONG.replace(" ", ""), posts
        # Before the first sound the offline Deepgram notice can play. Never change to device speech.
        posts.clear(); p.evaluate("Natural.cache.clear()"); mode["fail_after"] = 0; bot(p, LONG); p.wait_for_function("document.querySelector('#toast').innerText.includes('Deepgram is unavailable')", timeout=8000); idle(p); assert not said(p) and len(posts)==2; mode["fail_after"] = 99; p.evaluate("Speech.stop();Natural.on=true;Natural.at=Date.now()")
        # stop really stops
        posts.clear(); p.evaluate("Natural.cache.clear()"); bot(p, LONG); p.wait_for_timeout(120); p.evaluate("Speech.stop()"); p.wait_for_timeout(700); assert not p.evaluate("Speech.speaking || Natural.playing") and not said(p)
        # the switch in Family; off means off
        p.evaluate("UI.go('family'); Easy.open('set-voice')"); p.wait_for_selector("#s-family [data-act=tog-natural].on"); p.evaluate("document.querySelector('[data-act=tog-natural]').scrollIntoView({block:'center'})"); p.screenshot(path=str(OUT / f"{SCHEME}-nv-switch.png")); p.click("[data-act=tog-natural]"); posts.clear(); said(p); bot(p, "Hello Mariam."); p.wait_for_timeout(300); assert not posts and said(p) == ["Hello Mariam."]
        # the briefing, and a person under 18 who uses it alone
        p.evaluate("State.get().settings.liveVoice = true; UI.go('today'); 0"); full = p.evaluate("Pro.build().speech"); assert "Testamol" in full, full
        p.evaluate("Act['brief-listen']()"); p.wait_for_timeout(300); idle(p); out = " ".join(x["text"] for x in posts); s = " ".join(said(p)); assert not out and "Good" in s and "Testamol" in s, ("the briefing with a medicine in it: one voice, the phone's, and nothing is sent", out, s); posts.clear(); p.evaluate("State.get().user.role = 'self'; State.get().person.age = '12'"); bot(p, "Hello again."); p.wait_for_timeout(300); assert not posts
        # the first tap on the microphone asks once, then she listens; "no" is remembered
        m = page(b); m.evaluate("UI.go('ask'); Mic.listen = () => { window.heard = (window.heard || 0) + 1; }; Natural.check(); 0"); m.wait_for_function("Natural.on === true"); posts.clear()
        m.evaluate("Act.mic(document.querySelector('#bigMic'))"); m.wait_for_selector("#sheet.show"); assert not m.evaluate("window.heard"); m.wait_for_timeout(300); m.click("#sheetFoot .btn:not(.primary)"); m.wait_for_function("window.heard === 1"); assert m.evaluate("State.get().settings.liveVoice") is False and not posts
        m.evaluate("Act.mic(document.querySelector('#bigMic'))"); assert m.evaluate("window.heard") == 2 and m.locator("#sheet.show").count() == 0
        # a fixed sentence is never sent, also with the live voice on
        m.evaluate("State.get().settings.liveVoice = true; Speech.nice(t('hmElse'))"); m.wait_for_timeout(300); assert not posts; m.context.close()
        # 5.5: one voice of the device: the same choice in any order, remembered, never another language; the person can change it
        v = page(b); v.evaluate("""()=>{localStorage.removeItem('himma.voice');window.V=(n,l,s)=>({name:n,lang:l,localService:s});window.sp=[];window.vs=[V('Microsoft David - English (United States)','en-US',true),V('Google UK English Male','en-GB',false),V('Google US English','en-US',false),V('Voice X','fr-FR',true),V('Microsoft Zira - English (United States)','en-US',true)];speechSynthesis.getVoices=()=>vs;speechSynthesis.speak=u=>{sp.push(u.voice&&u.voice.name);setTimeout(()=>u.onend&&u.onend(),10)}}""")
        for order in ("vs.sort((a,b)=>a.name<b.name?-1:1)", "vs.reverse()", "vs.push(V('Aria','en-US',true))"): v.evaluate(order); v.evaluate("Speech.speak('Omar has therapy.')"); v.wait_for_timeout(120)
        assert v.evaluate("sp") == ["Microsoft Zira - English (United States)"] * 3, v.evaluate("sp"); assert "himma.voice" not in v.evaluate("JSON.stringify(State.get())")
        pick = lambda names: v.evaluate("n=>{localStorage.removeItem('himma.voice');OwnVoice.mem={};vs=n.map(x=>V(x[0],x[1],x[2]));const r=OwnVoice.get('en-US');return r&&r.name}", names)
        assert pick([["Google US English", "en-US", False], ["English United States", "en-US", True]]) == "English United States", "a voice of the device first: it can also read private words"
        assert pick([["Microsoft David", "en-US", True], ["Google US English", "en-US", False]]) == "Google US English" and pick([["Microsoft David", "en-US", True]]) == "Microsoft David" and pick([["Hoda", "ar-EG", True]]) is None
        v.evaluate("vs=['One female','Two female','Three female','Four female','Five female'].map(n=>V(n,'en-US',true));localStorage.removeItem('himma.voice');State.get().settings.lang='en';UI.go('family');Easy.open('set-voice')"); v.wait_for_timeout(300); o = v.locator("#s-family .ownvoice [data-act=own-voice]"); assert o.count() == 4 and "Himma's voice on this phone" in v.inner_text("#s-family"); assert o.nth(0).get_attribute("aria-pressed") == "true"
        v.evaluate("sp.length=0"); o.nth(2).click(); v.wait_for_timeout(120); n3 = o.nth(2).get_attribute("data-v"); assert v.evaluate("sp") == [n3] and o.nth(2).get_attribute("aria-pressed") == "true" and v.evaluate("OwnVoice.get('en-US').name") == n3 and min(o.nth(i).bounding_box()["height"] for i in range(4)) >= 48; v.reload(); v.wait_for_timeout(400); assert n3 in v.evaluate("localStorage.getItem('himma.voice')")
        v.evaluate("speechSynthesis.getVoices=()=>['One female','Two female','Three female','Four female'].map(name=>({name,lang:'en-US',localService:true}));State.get().settings.textSize=3;UI.applySettings();UI.go('family');Easy.open('set-voice')"); v.set_viewport_size({"width": 320, "height": 700}); v.wait_for_timeout(300); v.locator(".ownvoice").scroll_into_view_if_needed(); v.screenshot(path=str(OUT / f"{SCHEME}-nv-own-320.png")); assert v.evaluate("document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.ownvoice button')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})"); v.context.close()
        # a server that needs 3 seconds to say "yes": she waits for it, no other voice
        lazy = page(b); lazy.wait_for_timeout(700); said(lazy); posts.clear(); lazy.evaluate("()=>{const f=Agent.fetchT;Agent.fetchT=async function(u){if(String(u).includes('by=deepgram'))await new Promise(r=>setTimeout(r,3000));return f.apply(this,arguments)};Natural.on=null;Natural.cache.clear();State.get().settings.liveVoice=true}"); bot(lazy, "Hello Mariam."); lazy.wait_for_timeout(2000); assert not said(lazy) and not posts; lazy.wait_for_timeout(1800); assert not said(lazy) and [x["text"] for x in posts] == ["Hello Mariam."]; lazy.evaluate("Natural.on=false;Natural.at=Date.now()-31000"); assert not lazy.evaluate("Natural.known()"), "a no counts for 30 seconds only"; lazy.context.close()
        # A server timeout uses the same recorded notice instead of switching voices.
        held = []; slow = page(b); slow.unroute("**/api/voice*"); slow.route("**/api/voice*", lambda route: held.append(route)); slow.wait_for_timeout(700); said(slow); slow.evaluate("Natural.on = null; State.get().settings.liveVoice = true"); bot(slow, "Hello Mariam."); slow.wait_for_timeout(3000); assert not said(slow); slow.wait_for_timeout(1700); assert not said(slow) and "Deepgram is unavailable" in slow.inner_text("#toast")
        # Release the blocked requests only after the timeout and offline notice have been checked.
        assert held
        for route in held: route.abort()
        slow.context.close()
        # off at the server: never mentioned
        mode["on"] = False; q = page(b); q.wait_for_timeout(700); said(q); posts.clear(); bot(q, "Hello Mariam."); q.wait_for_timeout(500); assert not posts and said(q) == ["Hello Mariam."] and q.locator("#sheet.show").count() == 0; q.evaluate("UI.go('family'); Easy.open('set-voice')"); q.wait_for_timeout(400); assert q.locator("[data-act=tog-natural]").count() == 0; mode["on"] = True
        # the Android app: hands-free talk
        a = page(b, True); a.evaluate("State.get().settings.agentUrl = 'https://himma.test'; State.get().settings.liveVoice = true; State.save()"); posts.clear(); a.evaluate("Hands.start()"); a.wait_for_timeout(200)
        a.evaluate("HimmaNative.onHeard('what is the weather')"); a.wait_for_function("window.__calls.filter(c => c[0] === 'listen').length >= 2", timeout=12000); names = [c[0] for c in a.evaluate("window.__calls")]; assert posts and "pauseWake" in names and "speak" not in names and "endConversation" not in names, names
        a.evaluate("window.__calls.length = 0; Hands.stop()"); a.wait_for_timeout(200); assert "endConversation" in [c[0] for c in a.evaluate("window.__calls")]
        mode["fail_after"] = 0; posts.clear(); a.evaluate("Natural.cache.clear(); window.__calls.length = 0; Speech.nice('Hello Mariam.', () => { window.__ok = 1; })"); a.wait_for_function("window.__ok === 1"); assert not a.evaluate("window.__calls.some(c => c[0] === 'speak')") and len(posts)==2
        b.close()
    assert not errors, errors; print(f"natural voice {SCHEME}: OK")
finally: srv.terminate()
