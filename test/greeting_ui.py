#!/usr/bin/env python3
"""The greeting, its local audio, navigation, and Android callbacks. No live services."""
import ast
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCHEME = sys.argv[1] if len(sys.argv) > 1 else 'light'
SHOTS = ROOT / 'test' / 'shots'
SHOTS.mkdir(exist_ok=True)
MENU = '#hmAgent .hm-choices[role=group]'
SAMPLE = '[data-act=hm-sample]'
ASK = '.tab[data-tab=ask]'
TODAY = '.tab[data-tab=today]'
ERRORS = []


def fixture(filename, key):
    # Reuse the existing microphone doubles without running their suites.
    module = ast.parse((ROOT / 'test' / filename).read_text())
    return next(ast.literal_eval(n.value) for n in module.body
                if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == key)


def setup(browser, android=False):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                         reduced_motion='reduce', color_scheme=SCHEME, service_workers='block')
    p.set_default_timeout(8500)
    p.on('pageerror', lambda err: ERRORS.append(str(err)))

    def intercept(route):
        req = route.request
        if req.url.startswith('file:'):
            return route.continue_()
        if req.method == 'POST':
            ERRORS.append('Unexpected network request ' + req.url[:120])
        return route.abort()

    p.route('**/*', intercept)
    p.add_init_script(fixture('android_ui.py', 'FAKE') if android else fixture('portrait_ui.py', 'SETUP'))
    p.goto((ROOT / 'index.html').as_uri())
    p.click('[data-act=ob-demo]')
    p.evaluate("""() => {
        Object.assign(State.get().settings, {liveVoice:false, nowCard:false, speakOut:false,
          brief:false, checkin:false, theme:'auto', textSize:1});
        Scene.force='night'; Pro.hide(); UI.applySettings(); Scene.tint(); UI.go('ask');
    }""")
    expect(p.locator('#hmAgent h1')).to_have_text('How can I help you?')
    assert p.locator('#hmAgent .hm-sky-dots').is_visible() == (p.evaluate('document.documentElement.dataset.theme') == 'dark')  # stars at night, a daytime sky in the light look
    return p


def visible_controls(p):
    tabs = p.locator('.tabbar [role=tab]')
    expect(tabs).to_have_count(5)
    for tab in tabs.all():
        expect(tab).to_be_in_viewport(ratio=.98)
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    top = p.locator('.tabbar').bounding_box()['y']
    for button in p.locator('#hmAgent .hm-controls button').all():
        box = button.bounding_box()
        assert box and box['height'] >= 44 and box['y'] + box['height'] <= top + 1, (box, top)


def choices(p):
    expect(p.locator(MENU)).to_be_visible()
    expect(p.locator('#hmSuggestionTitle')).to_have_text('What do you want to do today?')
    expect(p.locator('#hmAgent h1')).to_have_text('Hey, I’m okay.')
    expect(p.locator('#chat')).to_be_hidden()
    expect(p.locator('#composer')).to_be_hidden()
    assert not p.evaluate('State.get().chat.length')
    assert p.locator(MENU+' [data-act=hm-select]').evaluate_all(
        'els => els.map(el => el.dataset.key)') == ['plan', 'park', 'card']
    visible_controls(p)


def web(browser):
    p = setup(browser)
    visible_controls(p)
    p.screenshot(path=str(SHOTS / f'{SCHEME}-ask-start.png'))
    p.click('#bigMic')
    p.evaluate("recorder.result('Hi, how are you?')")
    expect(p.locator('#bigMic')).to_have_attribute('data-mode', 'speaking')
    expect(p.locator(MENU)).to_be_hidden()
    assert not p.evaluate('voices.length || Mic.active')
    choices(p)
    p.screenshot(path=str(SHOTS / f'{SCHEME}-ask-choices.png'))
    p.click(MENU + ' [data-key=park]')
    expect(p.locator('[data-act=hm-yes]')).to_be_visible()
    p.click('[data-act=hm-no]')
    assert p.evaluate("UI.tab === 'ask' && !Himma.pending && !UI.sheetOpen")
    p.click(ASK)
    p.click(SAMPLE)
    expect(p.locator('#bigMic')).to_have_attribute('data-mode', 'speaking')
    p.click('#readBtn')
    choices(p)
    p.click('[data-act=hm-close-menu]')
    expect(p.locator(SAMPLE)).to_be_visible()
    assert not p.evaluate('Speech.speaking || Mic.active')
    p.click('[data-act=hm-type]')
    p.fill('#askInput', 'Hey, how are you doing today?')
    p.click('#composer [data-act=send]')
    choices(p)
    p.set_viewport_size({'width': 320, 'height': 568})
    p.wait_for_function('innerWidth===320')
    choices(p)
    p.screenshot(path=str(SHOTS / f'{SCHEME}-ask-small.png'))
    p.click(TODAY)
    p.click(ASK)
    p.click(SAMPLE)
    expect(p.locator('#bigMic')).to_have_attribute('data-mode', 'speaking')
    p.click(TODAY)
    expect(p.locator('#s-today.active')).to_be_visible()
    p.click(ASK)
    expect(p.locator('#bigMic')).to_have_attribute('data-mode', 'ready')
    expect(p.locator(MENU)).to_be_hidden()
    for lang, phrase in [('ar','مرحباً، كيف حالك؟'), ('ur','سلام، آپ کیسی ہیں؟'),
                         ('tl','Kumusta ka?'), ('ml','ഹായ്, സുഖമാണോ?'), ('hi','नमस्ते, आप कैसी हैं?')]:
        p.evaluate("""lang => {State.get().settings.lang=lang; UI.applySettings(); UI.go('ask')}""", lang)
        p.click('[data-act=hm-type]')
        p.fill('#askInput', phrase)
        p.click('#composer [data-act=send]')
        expect(p.locator(MENU)).to_be_visible()
        assert p.evaluate("!State.get().chat.length && !Himma.pending")
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), lang
        if lang == 'ar':
            p.evaluate("State.get().settings.textSize=3; UI.applySettings(); UI.render()")
            p.screenshot(path=str(SHOTS / f'{SCHEME}-ask-ar-large.png'))
            assert p.evaluate("document.dir === 'rtl' && document.documentElement.scrollWidth <= innerWidth + 1")
            p.evaluate("State.get().settings.textSize=1; UI.applySettings()")
    p.close()


def android(browser):
    p = setup(browser, android=True)
    p.evaluate("HimmaNative.onWake(false); HimmaNative.onHeard('Hi, how are you?')")
    p.wait_for_function("window.__calls.some(c=>c[0]==='speak')")
    key = p.evaluate("__calls.filter(c=>c[0]==='speak').at(-1)[3]")
    p.evaluate("id=>HimmaNative.onSpeakStart(id)", key)
    expect(p.locator(MENU)).to_be_hidden()
    p.evaluate("id=>HimmaNative.onSpeakDone(id)", key)
    choices(p)
    assert p.evaluate("Hands.on && Mic.active")
    p.evaluate("HimmaNative.onHeard('Hi Himma, please find accessible parking')")
    p.wait_for_function("!!Himma.pending && Speech.speaking")
    old = p.evaluate("__calls.filter(c=>c[0]==='speak').at(-1)[3]")
    p.click(ASK)
    p.evaluate("id=>HimmaNative.onSpeakDone(id)", old)
    assert p.evaluate("!Hands.on && !Mic.active && !Speech.speaking && !Himma.pending")
    p.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    try:
        web(browser)
        android(browser)
        assert not ERRORS, ERRORS
    finally:
        browser.close()
print('Greeting', SCHEME, 'OK')
