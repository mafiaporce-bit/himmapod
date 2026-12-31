#!/usr/bin/env python3
"""Messages and contacts by voice: "send a message to my mum" → what → read back with the name → yes → WhatsApp opens;
saving a person by voice; wrong person, change, cancel, unclear answers; nothing goes to the AI; the hands-free talk; Arabic; locked phone."""
import subprocess, sys, time, pathlib, json, re
from urllib.parse import unquote
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8797
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
sys.path.insert(0, str(ROOT / "test")); FAKE = re.search(r'FAKE = """(.*?)"""', (ROOT / "test" / "android_ui.py").read_text(), re.S).group(1)
errors = []; posts = []; reply = {"r": {"ok": True, "message": "Hello.", "actions": [], "questions": [], "choices": []}}
def handle(route):
    rq = route.request; o = {"ok": True, "service": "himma-agent", "hasKey": True, "model": "m", "places": "osm"}
    if rq.method == "POST": posts.append(rq.post_data); o = reply["r"]
    route.fulfill(status=200, content_type="application/json", body=json.dumps(o))
def page(b, app=False, first=True):   # first = the setting "Show me the message first"; first=False = as the app comes: WhatsApp opens at once
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai", user_agent="Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36")
    if app: ctx.add_init_script(FAKE)
    ctx.add_init_script("window.__open = []; window.__stopped = false; window.open = (u) => { window.__open.push(u); return window.__stopped ? null : {}; };")
    p = ctx.new_page(); p.on("pageerror", lambda e: errors.append(f"pageerror: {e}")); p.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load" not in m.text else None)
    p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", handle)
    p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(500); p.click("[data-act=ob-demo]"); p.wait_for_timeout(1200)
    p.evaluate("Pro.hide(); State.get().settings.nowCard = false; State.get().settings.aiConsent = true; void 0"); p.evaluate("f => { if (f) State.get().settings.waAsk = true; }", first)
    if app: p.evaluate("(() => { const o = Msg.open; Msg.open = (u) => { window.__open.push(u); }; })()")   # inside the app the link leaves the page
    return p
def say(p, text, wait=250): p.evaluate("t => Chat.ask(t)", text); p.wait_for_timeout(wait)
def bot(p): return p.evaluate("State.get().chat.filter(m => m.role === 'bot').slice(-1)[0]")
def opened(p): return p.evaluate("window.__open")
def tap(p, text): p.locator("#chat .choice", has_text=text).last.click(); p.wait_for_timeout(250)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b)
        # --- understanding: who, what, and what is NOT ours
        P = lambda s: p.evaluate("s => { const r = Msg.parseSend(s); return r && [r.who ? r.who.list.map(c => Msg.bare(c)) : null, r.text, r.who ? r.who.kin || r.who.name || '' : '']; }", s)
        for s, want in {
            "send a message to my mom": [["Mariam"], "", "mother"], "Can you send message to my mum saying I am at school": [["Mariam"], "I am at school", "mother"],
            "please send a whatsapp message to dad that I'm fine": [["Ahmed"], "I'm fine", "father"], "tell my dad I will be late": [["Ahmed"], "I will be late", "father"], "text Ahmed please call me": [["Ahmed"], "Please call me", ""],
            "send my mother a message": [["Mariam"], "", "mother"], "Hey Himma, send a message to my sister": [[], "", "sister"], "send a message to my mom or dad": [["Mariam", "Ahmed"], "", "mother"], "send a message to my parents": [["Mariam", "Ahmed"], "", ""],
            "send a message to Ali": [[], "", "Ali"], "send a message": [None, "", ""], "أرسل رسالة إلى أمي": [["Mariam"], "", "mother"], "أرسل رسالة لأبي وقل له أنا بخير": [["Ahmed"], "أنا بخير", "father"], "أخبر أمي أنني في المدرسة": [["Mariam"], "في المدرسة", "mother"]}.items():
            assert P(s) == want, (s, P(s))
        for s in ["tell me about parking", "tell my mom", "write a message to the therapy centre that Omar is sick", "what is a message", "remind me to text my mom", "send the form", "tell my story", "text size bigger"]: assert P(s) is None, (s, P(s))
        for s, want in {"0501234567": "0501234567", "050 123 4567": "0501234567", "zero five zero one two three four five six seven": "0501234567", "oh five five double two three four five six seven": "0552234567", "plus 971 50 123 4567": "+971501234567", "00971501234567": "+971501234567", "٠٥٠١٢٣٤٥٦٧": "0501234567", "09171234567": "+639171234567", "صفر خمسة صفر واحد اثنين ثلاثة أربعة خمسة ستة سبعة": "0501234567", "050123": "", "hello": "", "05012345678": "", "12345678": ""}.items():
            assert p.evaluate("s => Msg.phone(s)", s) == want, (s, p.evaluate("s => Msg.phone(s)", s))
        S = lambda s: p.evaluate("s => { const r = Msg.parseSave(s); return r && [r.kin, r.name, Msg.phone(r.num || '')]; }", s)
        for s, want in {"save my sister's number": ["sister", "", ""], "add a contact": ["", "", ""], "save my sister Sara 050 123 4567": ["sister", "Sara", "0501234567"], "save the number of my friend ali": ["friend", "Ali", ""], "احفظ رقم أختي سارة": ["sister", "سارة", ""]}.items(): assert S(s) == want, (s, S(s))
        for s in ["add a reminder for my number", "save this place", "save", "add speech therapy", "keep the salik number"]: assert S(s) is None, (s, S(s))
        # --- the whole talk: who → what → read back → yes → WhatsApp
        say(p, "send a message to my mom"); assert "What do you want to say to Mariam (Mother)?" in bot(p)["text"], bot(p)
        say(p, "I finished school, please pick me up"); m = bot(p)
        assert m["say"] == "Your message to Mariam (Mother): I finished school, please pick me up. Shall I send it to Mariam (Mother)?" and m["choices"] == ["Yes, send it", "No", "Read it again"], m
        assert not opened(p) and p.locator("#chat .msg.bot").last.locator("a").count() == 0, ("nothing can be sent before the yes", opened(p), p.locator("#chat .msg.bot").last.inner_html()); p.screenshot(path=str(OUT / f"{SCHEME}-mg-01-review.png"))
        say(p, "purple banana"); assert "did not understand" in bot(p)["text"] and not opened(p), "an unclear answer is never a yes"
        say(p, "read it again"); assert "pick me up" in bot(p)["say"] and not opened(p)
        tap(p, "Yes, send it"); o = opened(p); assert len(o) == 1 and o[0].startswith("https://wa.me/971500000001?text=") and unquote(o[0].split("text=")[1]) == "I finished school, please pick me up", o
        assert "Press Send in WhatsApp" in bot(p)["text"] and p.locator("#chat .draft a").count() == 2; sms = p.locator("#chat .draft a").last.get_attribute("href"); assert sms.startswith("sms:+971500000001?&body="), sms; p.screenshot(path=str(OUT / f"{SCHEME}-mg-02-open.png"))
        # --- the wrong person, then the wrong words ("Show me the message first")
        say(p, "tell my dad I am home"); assert "Ahmed (Father)" in bot(p)["text"]; say(p, "no"); assert "What would you like to change" in bot(p)["text"] and len(opened(p)) == 1
        tap(p, "The person"); tap(p, "Mariam"); assert bot(p)["say"].startswith("Your message to Mariam (Mother): I am home."), bot(p)
        say(p, "no"); tap(p, "The words"); say(p, "I am at the park"); assert "I am at the park" in bot(p)["say"]; say(p, "cancel"); assert "Nothing was sent" in bot(p)["text"] and len(opened(p)) == 1
        say(p, "send a message to my mom or dad"); assert bot(p)["choices"][:2] == ["Mariam (Mother)", "Ahmed (Father)"]; say(p, "dad"); assert "say to Ahmed" in bot(p)["text"]; say(p, "stop")
        # --- somebody who is not saved yet: save by voice, then the message goes on
        say(p, "send a message to my sister saying happy birthday"); assert "I don't have a number for Sister yet" in bot(p)["text"], bot(p)
        say(p, "yes"); assert "What is the name" in bot(p)["text"]; say(p, "her name is sara"); assert "phone number for Sara (Sister)" in bot(p)["text"], bot(p)
        say(p, "050 12"); assert "does not look right" in bot(p)["text"]; say(p, "zero five zero one two three four five six seven")
        m = bot(p); assert "0501234567" in m["text"] and "0 5 0, 1 2 3, 4 5 6 7" in m["say"], m; assert not any(c["name"] == "Sara" for c in p.evaluate("State.get().contacts")), "saved only after the yes"; p.screenshot(path=str(OUT / f"{SCHEME}-mg-03-number.png"))
        say(p, "yes"); m = bot(p); c = [c for c in p.evaluate("State.get().contacts") if c["name"] == "Sara"]; assert len(c) == 1 and c[0]["phone"] == "0501234567" and c[0]["relation"] == "Sister" and c[0]["em"] is False, c
        assert "Saved: Sara (Sister)." in m["say"] and "Happy birthday" in m["say"], m; say(p, "yes send it"); assert opened(p)[-1].startswith("https://wa.me/971501234567?text=Happy%20birthday")
        assert "0501234567" not in json.dumps([m for m in p.evaluate("State.get().chat") if m["role"] == "me"]), "the number is masked in what the person said"
        say(p, "save my sister Sara 055 765 4321"); assert "change the old number" in bot(p)["text"]; say(p, "yes"); assert [c["phone"] for c in p.evaluate("State.get().contacts") if c["name"] == "Sara"] == ["0557654321"]
        p.evaluate("ECard.open()"); assert "Sara" not in p.inner_text("#ecardIn") and "Ahmed" in p.inner_text("#ecardIn"), "the family decides who is on the emergency card"; p.evaluate("ECard.close()")
        assert "Sara" not in p.evaluate("(() => { Lost.open(); const x = Lost.el.innerText; Lost.close(); return x; })()")
        # --- help always comes first, even in the middle of a message
        say(p, "send a message to my mom"); say(p, "I am lost"); assert p.evaluate("Lost.isOpen()") and p.evaluate("Msg.cur") is None; p.evaluate("Lost.close()")
        # --- as the app comes: who and what in one sentence opens WhatsApp at once, for that person and with those words; the person presses send
        d = page(b, first=False); n = len(posts); say(d, "tell my dad I am home"); o = opened(d); m = bot(d)
        assert o == ["https://wa.me/971500000002?text=I%20am%20home"] and m["text"].startswith("Opening WhatsApp for ") and m["text"].endswith(". Just press send.") and d.evaluate("Msg.cur") is None, (o, m)
        assert "Not sent yet" in d.inner_text("#chat .draft.df") and "Ahmed" in d.inner_text("#chat .draft.df .dfto") and d.locator("#chat .draft a.wa").get_attribute("href") == o[0]
        say(d, "send a message to my mom"); assert len(opened(d)) == 1 and "What do you want to say to Mariam" in bot(d)["text"]; say(d, "I am ready"); assert len(opened(d)) == 1 and bot(d)["choices"][0] == "Yes, send it", "said in two parts: still read back"; say(d, "cancel")
        for x in ["send a message to my mom or dad saying hello", "send a message to my sister saying hello"]: say(d, x); assert len(opened(d)) == 1 and d.evaluate("!!Msg.cur"), (x, "not one clear person with a number: she asks, nothing opens"); say(d, "cancel")
        d.evaluate("window.__stopped = true"); say(d, "tell my dad I am late"); assert bot(d)["text"] == "Tap WhatsApp to open it." and d.locator("#chat .draft a.wa").last.is_visible(), "the browser stopped the window: a button to tap"
        d.evaluate("window.__stopped = false; UI.go('family'); Easy.open('set-wa')"); d.wait_for_timeout(200); d.click("[data-act=oa-wa][data-v='1']"); d.evaluate("UI.go('ask')"); n2 = len(opened(d)); say(d, "tell my dad I am home"); assert len(opened(d)) == n2 and "Shall I send it to Ahmed" in bot(d)["say"], "Show me the message first"; say(d, "cancel")
        assert len(posts) == n, "no message goes to the AI"; d.context.close()
        # --- none of it went to the AI; and the AI never sees it later as history
        assert posts == [], posts; say(p, "tell me about swimming clubs", 900); assert len(posts) == 1; sent = posts[0]
        for x in ["pick me up", "birthday", "0501234567", "0557654321", "+971"]: assert x not in sent, x
        # --- the family screen: the person can be edited, and put on the emergency card
        p.evaluate("UI.go('family'); Easy.open('set-voice')"); p.wait_for_timeout(200); assert p.locator("[data-act=tog-sms]").count() == 0, "no SMS switch on the website"; p.click("[data-act=ez-back]"); p.click("[data-act=ez-back]"); assert "Call or send a message" in p.inner_text("#s-family"); p.click("[data-sub=people]"); p.locator("#s-family [data-act=edit-contact]", has_text="Sara").click(); p.wait_for_timeout(350)
        assert p.get_attribute("#cEm", "aria-checked") == "false"; p.screenshot(path=str(OUT / f"{SCHEME}-mg-04-person.png")); p.click("#cEm"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(350); p.evaluate("ECard.open()"); assert "Sara" in p.inner_text("#ecardIn"); p.evaluate("ECard.close()"); p.context.close()
        # --- the hands-free talk in the Android app: everything by voice, with the phone's own voice
        a = page(b, True); reply["r"] = {"ok": True, "message": "Hello.", "actions": [], "questions": [], "choices": []}
        calls = lambda n: [x for x in a.evaluate("window.__calls") if x[0] == n]
        def hear(t, wait=300): a.evaluate("window.__calls = []"); a.evaluate("t => HimmaNative.onHeard(t)", t); a.wait_for_timeout(wait); return calls("speak")[-1]
        def done(sp): a.evaluate("i => HimmaNative.onSpeakDone(i)", sp[3]); a.wait_for_timeout(1450)   # 5.5: one second, then she listens
        a.evaluate("HimmaNative.onWake(false)"); a.wait_for_timeout(300)
        s = hear("send a message to my mom"); assert "What do you want to say to Mariam" in s[1]; done(s); assert calls("listen"), "listens for the words"
        s = hear("thank you"); assert "Your message to Mariam (Mother): Thank you." in s[1] and "You can say: Yes, send it, No or Read it again" in s[1], s; done(s)
        s = hear("yes"); assert "Opening WhatsApp for Mariam" in s[1] and not opened(a), "says it first, then opens"; done(s); assert opened(a)[-1] == "https://wa.me/971500000001?text=Thank%20you" and calls("endConversation") and a.locator("#handsBar[hidden]").count() == 1, opened(a)
        # spoken: she repeats the name and the words and waits for yes (hear.js), then WhatsApp opens. Never an SMS by itself
        a.evaluate("delete State.get().settings.waAsk; HimmaNative.onWake(false)"); a.wait_for_timeout(200); n = len(opened(a)); s = hear("tell my dad I am home"); assert "Shall I send it to Ahmed" in s[1] and len(opened(a)) == n, ("5.4: spoken words are read back first", s); done(s); s = hear("yes"); assert "Opening WhatsApp" in s[1] and len(opened(a)) == n, s; done(s); assert opened(a)[n:] == ["https://wa.me/971500000002?text=I%20am%20home"] and calls("endConversation"), opened(a)
        # an AI-written message is read back the same way
        a.evaluate("""(() => { Agent.health = async () => 'online'; Agent.call = async () => ({ ok: true, message: 'Here it is.', actions: [{ type: 'draft_message', to: 'Ahmed', text: 'Dear Dad, thank you for today.' }], questions: [], choices: [] }); })()""")
        a.evaluate("HimmaNative.onWake(false)"); a.wait_for_timeout(200); s = hear("write something nice for my father", 700); assert "Your message to Ahmed (Father): Dear Dad, thank you for today. Shall I send it" in s[1], s; done(s); n = len(opened(a)); s = hear("cancel"); assert "Nothing was sent" in s[1] and len(opened(a)) == n; done(s); assert calls("listen")
        # locked phone: no names, no messages
        a.evaluate("HimmaNative.onWake(true)"); a.wait_for_timeout(200); s = hear("send a message to my mom saying hi"); assert "Unlock your phone first" in s[1] and "Mariam" not in s[1]; done(s); a.context.close()
        # --- SMS sent by the phone itself, after a yes (Android app only)
        q = page(b, True); q.evaluate("""(() => { window.__sms = 'ask'; HimmaAndroid.smsState = () => window.__sms; HimmaAndroid.askSms = () => { window.__calls.push(['askSms']); }; HimmaAndroid.sendSms = (n, x, i) => { window.__calls.push(['sendSms', n, x, i]); }; })()""")
        qc = lambda n: [x for x in q.evaluate("window.__calls") if x[0] == n]
        def qh(t, wait=300): q.evaluate("window.__calls = []"); q.evaluate("t => HimmaNative.onHeard(t)", t); q.wait_for_timeout(wait); return qc("speak")[-1]
        def qd(sp, wait=1400): q.evaluate("window.__calls = []"); q.evaluate("i => HimmaNative.onSpeakDone(i)", sp[3]); q.wait_for_timeout(wait)
        q.evaluate("HimmaNative.onWake(false)"); q.wait_for_timeout(200)
        s = qh("send a message to my mom saying I am ready"); assert s[1].count("SMS") == 0; qd(s); s = qh("yes"); assert "Your phone company may charge" in s[1] and "Yes, use SMS or No, WhatsApp" in s[1] and not opened(q), s; qd(s)
        s = qh("yes"); assert "press Allow" in s[1] and not qc("askSms"); qd(s); assert qc("askSms") and not qc("sendSms"); q.evaluate("window.__sms = 'ok'; HimmaNative.onSmsPermission(true)"); q.wait_for_timeout(300)
        s = qc("speak")[-1]; assert "I am ready. Shall I send it to Mariam (Mother) by SMS now?" in s[1] and not qc("sendSms"), "still asks before the first SMS"; q.screenshot(path=str(OUT / f"{SCHEME}-mg-06-sms.png")); qd(s)
        s = qh("maybe"); assert not qc("sendSms"); qd(s); s = qh("yes"); assert "Sending the SMS to Mariam" in s[1] and not qc("sendSms"); qd(s); x = qc("sendSms"); assert len(x) == 1 and x[0][1:3] == ["+971500000001", "I am ready"], x
        q.evaluate("i => HimmaNative.onSms('wrong', true)", ""); q.wait_for_timeout(100); assert not qc("speak"); q.evaluate("i => HimmaNative.onSms(i, true)", x[0][3]); q.wait_for_timeout(300); s = qc("speak")[-1]; assert "Your phone sent the SMS to Mariam" in s[1] and not opened(q); qd(s); assert qc("listen")
        # the phone could not send: say so, and offer WhatsApp
        s = qh("tell my dad I am late"); assert "by SMS now" in s[1]; qd(s); s = qh("yes"); qd(s); x = qc("sendSms")[0]; q.evaluate("i => HimmaNative.onSms(i, false)", x[3]); q.wait_for_timeout(300); s = qc("speak")[-1]; assert "was not sent" in s[1]; qd(s); s = qh("yes"); assert "Opening WhatsApp for Ahmed" in s[1]; qd(s); assert opened(q)[-1].startswith("https://wa.me/971500000002?text=I%20am%20late") and not qc("sendSms")
        # WhatsApp by name, stopping while it speaks, a long message, and the switch
        q.evaluate("HimmaNative.onWake(false)"); q.wait_for_timeout(200); s = qh("tell my dad hello"); qd(s); s = qh("whatsapp"); assert "Opening WhatsApp" in s[1]; qd(s); assert not qc("sendSms")
        q.evaluate("HimmaNative.onWake(false)"); q.wait_for_timeout(200); s = qh("tell my dad hello again"); qd(s); s = qh("yes"); assert "Sending" in s[1]; q.click("#handsBar"); q.wait_for_timeout(300); assert not qc("sendSms") and "Nothing was sent" in bot(q)["text"], "stopped in time: nothing goes out"
        assert q.evaluate("[Msg.parts('a'.repeat(160)), Msg.parts('a'.repeat(161)), Msg.parts('م'.repeat(70)), Msg.parts('م'.repeat(71))]") == [1, 2, 1, 2]
        say(q, "tell my mom " + "very long words " * 14); assert "counts as 2 SMS" in bot(q)["say"]; say(q, "cancel")
        q.evaluate("UI.go('family'); Easy.open('set-voice')"); q.wait_for_timeout(200); assert q.get_attribute("[data-act=tog-sms]", "aria-checked") == "true"; q.click("[data-act=tog-sms]"); q.wait_for_timeout(200); assert q.get_attribute("[data-act=tog-sms]", "aria-checked") == "false"; say(q, "tell my mom hi"); assert "SMS" not in bot(q)["say"]
        q.context.close()
        # --- Arabic
        r = page(b); r.evaluate("State.get().settings.lang = 'ar'; State.save(); UI.applySettings(); UI.render()"); say(r, "أرسل رسالة إلى أمي"); assert "ماذا تريد أن تقول" in bot(r)["text"], bot(r); say(r, "أنا في المدرسة"); assert "هل أرسلها" in bot(r)["say"]; r.screenshot(path=str(OUT / f"{SCHEME}-mg-05-ar.png")); say(r, "نعم"); assert opened(r)[-1].startswith("https://wa.me/971500000001?text=")
        for l in ["tl", "hi", "ur", "ml"]:
            r.evaluate("l => { State.get().settings.lang = l; State.save(); UI.applySettings(); UI.render(); }", l); n = len(opened(r)); r.evaluate("Msg.cur = null"); say(r, "send a message to my dad saying hello"); say(r, r.evaluate("t('mgNo')")); assert bot(r)["text"] == r.evaluate("t('mgChange')"), (l, bot(r)); say(r, r.evaluate("t('mgText')")); say(r, "hi"); say(r, r.evaluate("t('mgYes')")); assert len(opened(r)) == n + 1, (l, bot(r))
        b.close()
    if errors: print("ERRORS:", errors[:6]); sys.exit(1)
    print("messages_ui passed (" + SCHEME + "). No console/page errors.")
finally: srv.terminate()
