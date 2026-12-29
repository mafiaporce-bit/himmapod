#!/usr/bin/env python3
"""Himma's first screen, local decisions, safety and voice, with only simulated services."""
import ast
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"
PORT = 8835
BASE = f"http://127.0.0.1:{PORT}/"
PARK = "[data-act=hm-select][data-key=park]"
CARD = "[data-act=hm-select][data-key=card]"
YES, NO = "[data-act=hm-yes]", "[data-act=hm-no]"
COPY = "#hmAgent .hm-copy"
TODAY = ".tabbar .tab[data-tab=today]"
PARK_REQUEST = "Can you help me find accessible parking?"
CARD_REQUEST = "How do I apply for a People of Determination card?"
RESPONSE = "Your visit is on the demo calendar."


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def demo(browser, posts, errors, native=False):
    def intercept(route):
        req = route.request
        if req.url in (BASE + "api/agent", BASE + ".netlify/functions/agent"):
            if req.method == "GET":
                return route.fulfill(json={"ok": True, "service": "himma-agent", "hasKey": True})
            posts.append(req.post_data_json)
            return route.fulfill(json={"ok": True, "message": RESPONSE, "actions": []})
        if req.url.startswith(BASE) and req.method == "GET":
            return route.continue_()
        return route.abort()

    p = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
                         color_scheme=SCHEME, timezone_id="Asia/Dubai", reduced_motion="reduce",
                         service_workers="block")
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.route("**/*", intercept)
    if native:
        # Reuse the recorder without importing or running the Android suite.
        module = ast.parse((ROOT / "test/android_ui.py").read_text())
        fake = next(ast.literal_eval(n.value) for n in module.body
                    if isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") == "FAKE")
        p.add_init_script(fake + "\nwindow.HimmaAndroid.setSystemBars=rec('bars');")
    else:
        p.add_init_script("""window.sounds = [];
            Object.defineProperty(window,'speechSynthesis',{value:{
                speak(u){ sounds.push(u) }, cancel(){}, getVoices(){return []} }});""")
    p.goto(BASE + "index.html")
    expect(p.locator("#onboard.show .hm-hero")).to_be_visible()
    expect(p.locator("#obRoot [data-act=set-lang]")).to_have_count(6)
    p.evaluate("""Object.assign(State.get().settings, {nowCard:false, speakOut:false,
                  brief:false, checkin:false, liveVoice:false, aiConsent:false})""")
    p.click("#obRoot [data-act=ob-demo]")
    expect(p.locator("body.hm-front #s-ask.active .hm-hero")).to_be_visible()
    expect(p.locator(COPY)).to_have_text("How can I help you?")
    expect(p.locator(COPY)).to_have_attribute("aria-live", "polite")
    expect(p.locator(".topbar")).to_be_hidden()
    expect(p.locator("#hmAgent [data-act=hm-sos]")).to_be_hidden()
    tabs = p.locator(".tabbar [role=tab]")
    assert tabs.evaluate_all("els => els.map(b => b.dataset.tab)") == [
        "today", "benefits", "ask", "places", "family"]
    expect(p.locator(".tabbar [data-tab=ask]")).to_have_attribute("aria-selected", "true")
    for tab in tabs.all():
        expect(tab).to_be_in_viewport(ratio=0.99)
    expect(p.get_by_role("button", name="Tap to talk", exact=True)).to_be_visible()
    return p


def send(p, message):
    p.click("[data-act=hm-type]")
    expect(p.locator("#askInput")).to_be_focused()
    p.fill("#askInput", message)
    p.click("#composer [data-act=send]")


def navigation(p, native):
    # A real browser history traversal on the web, the page bridge in the APK.
    def back():
        if native:
            assert p.evaluate("HimmaNative.back()")
        else:
            p.go_back()
    p.evaluate("Scene.force='day';Scene.tint()")
    if native:
        assert p.evaluate("""__calls.filter(c=>c[0]==='bars').at(-1).slice(1).join() ===
            [document.documentElement.dataset.theme === 'light' ? '#B9DFFA' : '#07132F', getComputedStyle($('#app')).getPropertyValue('--surface').trim()].join()"""), 'the bars of the phone have the colour of the sky of the agent'
    assert p.evaluate("""getComputedStyle($('.tabbar')).backgroundColor ===
        (()=>{const b=document.createElement('div');b.style.background='var(--surface)';
        $('#app').append(b);const c=getComputedStyle(b).backgroundColor;b.remove();return c})()""")
    p.click("[data-act=hm-type]")
    p.fill("#askInput", "An unfinished question")
    expect(p.locator(".topbar [data-act=hm-back]")).to_have_accessible_name(p.evaluate("t('hmReturn')"))
    expect(p.locator(TODAY)).to_be_in_viewport()
    back()
    expect(p.locator("body.hm-front #bigMic")).to_be_visible()
    assert not p.evaluate("document.activeElement === $('#askInput')")
    p.click("[data-act=hm-type]")
    expect(p.locator("#askInput")).to_have_value("An unfinished question")
    p.fill("#askInput", "")
    back()
    expect(p.locator("body.hm-front #bigMic")).to_be_visible()
    back()
    expect(p.locator("#s-today.active")).to_be_visible()
    p.click(".tab[data-tab=ask]")
    p.click("[data-act=hm-more]")
    expect(p.locator("#sheet.show")).to_be_visible()
    for key in ("open-ecard", "lang-toggle"):
        expect(p.locator(f"#sheet.show [data-act=hm-tool][data-key={key}]")).to_be_visible()
    back()
    expect(p.locator("#sheet.show")).to_have_count(0)
    expect(p.locator("body.hm-front #bigMic")).to_be_visible()
    p.evaluate("scrollTo(0,document.body.scrollHeight)")
    expect(p.locator(TODAY)).to_be_in_viewport()
    p.click(TODAY)
    expect(p.locator("#s-today.active")).to_be_visible()
    p.click(".tab[data-tab=ask]")


def replies(p, native):
    # Two identical answers must still have separate play and stop controls.
    p.evaluate("""Speech.stop(); Pro.hide(); State.get().settings.nowCard=false;
        State.get().chat=[{role:'bot',text:'First reply.'},{role:'bot',text:'First reply.'}];
        UI.renderAsk();""")
    buttons = p.locator("#chat [data-act=msg-speak]")
    expect(buttons).to_have_count(2)
    buttons.first.click()
    expect(buttons.first).to_have_accessible_name("Stop")
    expect(buttons.last).to_have_accessible_name("Listen")
    if native:
        p.evaluate("window.firstVoice = __calls.filter(c=>c[0]==='speak').at(-1)[3]")
        p.evaluate("HimmaNative.onSpeakQueued(firstVoice); HimmaNative.onSpeakStart(firstVoice)")
        assert p.evaluate("Speech.voicing")
        p.evaluate("HimmaNative.onSpeakRange(firstVoice,6)")
    else:
        p.wait_for_function("sounds.length>0")
        p.evaluate("window.firstVoice = sounds.at(-1)")
    buttons.last.click()
    p.evaluate("HimmaNative.onSpeakDone(firstVoice)" if native else "firstVoice.onend()")
    expect(buttons.first).to_have_accessible_name("Listen")
    expect(buttons.last).to_have_accessible_name("Stop")
    if native:
        p.evaluate("window.otherVoice = __calls.filter(c=>c[0]==='speak').at(-1)[3]")
        p.evaluate("HimmaNative.onSpeakQueued(otherVoice); HimmaNative.onSpeakStart(otherVoice)")
        assert p.evaluate("Speech.voicing")
    buttons.last.click()
    if native:
        p.evaluate("HimmaNative.onSpeakRange(otherVoice,1); HimmaNative.onSpeakStart(firstVoice)")
        assert not p.evaluate("Speech.voicing")
    assert not p.evaluate("Speech.speaking || Speech.reply || window.Hands?.on")
    buttons.last.click()
    expect(buttons.last).to_have_accessible_name("Stop")
    p.click(TODAY)
    expect(p.locator("#s-today.active")).to_be_visible()
    assert not p.evaluate("Speech.speaking || Speech.reply")
    p.evaluate("State.get().chat=[];UI.go('ask')")
    p.click(PARK)
    p.click("#hmAgent #readBtn")
    expect(p.locator("#hmAgent #readBtn")).to_have_accessible_name("Stop")
    p.click("#hmAgent #readBtn")
    assert p.evaluate("!Speech.speaking && !!Himma.pending")
    p.click(NO)
    p.evaluate("UI.go('ask')")


def web(p, posts):
    # A due reminder is still visible. Its actions do not cover Himma's choices.
    p.evaluate("Pro.show(Sched.on(todayKey())[0])")
    expect(p.locator("#hmAgent #nowcard.show")).to_be_visible()
    assert p.evaluate("$('#nowcard').getBoundingClientRect().bottom <= $('.hm-choices').getBoundingClientRect().top")
    p.evaluate("Pro.hide()")
    p.click(TODAY)
    expect(p.locator("#readBtn")).to_have_attribute("aria-label", p.evaluate("t('readScreen')"))
    expect(p.locator("#s-today.active #dayScene")).to_be_visible()
    p.reload()
    expect(p.locator("body.hm-front #bigMic")).to_be_visible()
    p.click(TODAY)
    p.click(".tab[data-tab=ask]")
    send(p, PARK_REQUEST)
    expect(p.locator(COPY)).to_contain_text("saved details")
    expect(p.locator(COPY)).not_to_contain_text("Sample Mall")
    p.click(NO)
    expect(p.locator(COPY)).to_contain_text("What else")
    assert p.evaluate("UI.tab === 'ask' && !UI.sheetOpen && !CMap.isOpen()")
    p.click(PARK)
    p.click(YES)
    expect(p.locator("#sheet.show #sheetTitle")).to_contain_text("Sample Mall")
    expect(p.locator("#sheetBody")).to_contain_text("Entrance B")
    p.click("#sheet .head [data-act=close-sheet]")
    p.click(".tab[data-tab=ask]")

    # Each dismissal removes its decision and its history step.
    p.locator(CARD).press("Enter")
    expect(p.locator(YES)).to_be_visible()
    p.keyboard.press("Escape")
    p.wait_for_function("!history.state?.hpo && !Himma.pending")
    p.click(CARD)
    p.go_back()
    expect(p.locator("body.hm-front " + PARK)).to_be_visible()
    p.click(CARD)
    send(p, "Cancel")
    expect(p.locator(COPY)).to_contain_text("What else")
    send(p, CARD_REQUEST)
    expect(p.locator(COPY)).to_contain_text("application guide")
    p.click(YES)
    expect(p.locator("#sheet.show #sheetBody")).to_contain_text("ZHO")
    p.click("#sheet .head [data-act=close-sheet]")

    # Simulate the saved place being removed while the user considers the offer.
    p.click(PARK)
    p.evaluate("State.get().places = []")
    p.click(YES)
    assert p.evaluate("!CMap.isOpen() && !UI.sheetOpen && !Himma.pending")
    p.click(".tab[data-tab=ask]")
    p.click(PARK)
    expect(p.locator(COPY)).to_contain_text("parking map")
    p.click(NO)
    assert not posts and not p.evaluate("State.get().chat.length")

    question = "Which visits are coming up next week?"
    send(p, question)
    expect(p.locator("#sheet.show #sheetTitle")).to_contain_text("Before the AI agent helps")
    assert not posts
    p.click("#sheetFoot .btn.primary")
    expect(p.locator("#chat .msg.bot").last).to_contain_text(RESPONSE)
    assert [(r["task"], r["message"]) for r in posts] == [("chat", question)]
    p.click("[data-act=hm-more]"); p.click("#sheet.show [data-act=hm-tool][data-key=hm-back]")
    send(p, PARK_REQUEST)
    p.click(NO)
    assert len(posts) == 1, "Local decisions stay local even with AI consent"


def languages(p):
    p.set_viewport_size({"width": 320, "height": 640})
    for lang in ("en", "ar", "ur", "hi", "tl", "ml"):
        p.evaluate("""lang => {
            Object.assign(State.get().settings, {lang, textSize:3, contrast:true})
            UI.applySettings()
            UI.go('ask')
        }""", lang)
        expect(p.locator("html")).to_have_attribute("dir", "rtl" if lang in ("ar", "ur") else "ltr")
        for button in (CARD, NO):
            expect(p.locator(button)).to_be_visible()
            assert p.evaluate("""document.documentElement.scrollWidth <= innerWidth + 1 &&
                [...document.querySelectorAll('#hmAgent button, .topbar button, .tabbar .tab')].every(b => {
                    const r = b.getBoundingClientRect()
                    return !r.width || (r.left >= -1 && r.right <= innerWidth + 1 &&
                           !!(b.getAttribute('aria-label') || b.innerText.trim()))
                })"""), (lang, button)
            p.click(button)
        p.wait_for_function("!history.state?.hpo && !Himma.pending")


def android(p, posts):
    p.click(PARK)
    assert p.evaluate("HimmaNative.back() && !Himma.pending && UI.tab === 'ask'")
    p.click(PARK)
    p.evaluate("HimmaNative.onResume(true)")
    expect(p.locator("#lockCover")).to_be_visible()
    assert p.evaluate("document.querySelector('#app').inert && !Himma.pending")
    p.evaluate("HimmaNative.onUnlocked()")
    expect(p.locator(YES)).to_be_hidden()

    p.click("#bigMic")
    assert p.evaluate("Hands.on && Mic.active && __calls.some(c => c[0] === 'listen')")
    for request, phrase in [(PARK_REQUEST, "saved details"), ("No thanks", "What else"),
                            (CARD_REQUEST, "application guide")]:
        p.evaluate("s => { window.__calls = []; HimmaNative.onHeard(s) }", request)
        p.wait_for_function("__calls.some(c => c[0] === 'speak')")
        _, text, lang, speech_id = p.evaluate("__calls.find(c => c[0] === 'speak')")
        assert phrase in text and lang == "en", text
        p.evaluate("id => HimmaNative.onSpeakDone(id)", speech_id)
        assert p.evaluate("Hands.on && Mic.active && __calls.some(c => c[0] === 'listen')")
    p.evaluate("HimmaNative.onHeard('yes')")
    expect(p.locator("#sheet.show #sheetBody")).to_contain_text("ZHO")
    assert p.evaluate("!Hands.on && !Mic.active && !State.get().chat.length") and not posts


with ThreadingHTTPServer(("127.0.0.1", PORT), partial(QuietHandler, directory=str(ROOT))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            requests, errors = [], []
            page = demo(browser, requests, errors)
            navigation(page, False)
            replies(page, False)
            assert not requests
            web(page, requests)
            languages(page)
            assert len(requests) == 1
            page.close()
            requests.clear()
            phone = demo(browser, requests, errors, native=True)
            navigation(phone, True)
            replies(phone, True)
            android(phone, requests)
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()
print("Himma", SCHEME, "OK")
