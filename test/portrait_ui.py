#!/usr/bin/env python3
"""Himma's voice circle, simulated browser speech and basic mode. No mic or live services."""
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCHEME = sys.argv[1] if len(sys.argv) > 1 else 'light'

SETUP = r"""
// these tests are about the phone's own voice; voice_ui.py checks the recordings
document.addEventListener('DOMContentLoaded', () => { Recorded.find = () => null; });
window.voices = [];
Object.defineProperty(window, 'speechSynthesis', {value: {
  getVoices() {return []}, cancel() {}, speak(u) {voices.push(u)}
}});
window.SpeechRecognition = class {
  start() {window.recorder = this; this.onstart?.()}
  stop() {this.onend?.()}
  abort() {this.onend?.()}
  result(text) {
    const line = [{transcript:text}];
    line.isFinal = true;
    this.onresult?.({resultIndex:0, results:[line]});
    this.onend?.();
  }
};
"""

NO_CANVAS = r"""
window.missingCanvas = false;
window.failCanvas = true;
const getContext = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function(kind, ...args) {
  if (window.failCanvas && kind === '2d' && this.classList.contains('hm-orb')) {
    window.missingCanvas = true;
    return null;
  }
  return getContext.call(this, kind, ...args);
};
"""


def page(browser, errors, fallback=False):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                         color_scheme=SCHEME, reduced_motion='no-preference', service_workers='block')
    p.set_default_timeout(7500)
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    p.add_init_script(SETUP + (NO_CANVAS if fallback else ''))
    p.goto((ROOT / 'index.html').as_uri())
    p.evaluate("""Object.assign(State.get().settings, {moving:true, nowCard:false, brief:false,
                simple:false, speakOut:false, naturalVoice:false, checkin:false})""")
    return p


def mode(orb, value):
    expect(orb).to_be_visible()
    expect(orb).to_have_attribute('data-mode', value)


def moving(orb):
    # Compare rendered frames, not a CSS class or the number of animation callbacks.
    return orb.evaluate("""async canvas => {
        const frame = canvas.toDataURL();
        await new Promise(done => setTimeout(done, 430));
        return frame !== canvas.toDataURL();
    }""")


def welcome(p):
    orb = p.locator('#obRoot canvas.hm-orb:visible')
    mode(orb, 'ready')
    assert not p.evaluate('Mic.active || voices.length')
    p.locator('#obRoot [data-act=hm-hear]').press('Enter')
    p.wait_for_function('voices.length > 0')
    assert not p.evaluate('Mic.active || Speech.voicing'), 'hearing the welcome must not start a mic'
    p.evaluate('voices[0].onstart()')
    mode(orb, 'speaking')
    p.locator('#obRoot [data-act=hm-hear]').press('Space')
    mode(orb, 'ready')
    p.evaluate('voices[0].onend(); voices.length=0')
    assert not p.evaluate('Speech.speaking || Speech.voicing')


def voice(p):
    p.click('[data-act=ob-demo]')
    orb = p.locator('#hmAgent canvas.hm-orb:visible')
    mode(orb, 'ready')
    assert moving(orb), 'the circle should not freeze while ready'
    # Touch the drawing itself. The old portrait swallowed these taps.
    orb.scroll_into_view_if_needed()
    box = orb.bounding_box()
    p.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)
    mode(orb, 'listening')
    assert p.evaluate('Mic.active && !!window.recorder')
    p.evaluate('recorder.onend()')
    mode(orb, 'ready')
    expect(p.locator('#toast.show')).to_contain_text('hear')
    assert not p.evaluate('State.get().chat.length')
    button = p.locator('#bigMic')
    button.press('Enter')
    mode(orb, 'listening')
    p.evaluate("recorder.onerror({error:'not-allowed'}); recorder.onend()")
    mode(orb, 'ready')
    expect(p.locator('#toast.show')).to_contain_text('microphone access')
    button.press('Enter')
    mode(orb, 'listening')
    button.press('Space')
    mode(orb, 'ready')
    p.evaluate("recorder.result('A late transcript')")
    assert not p.evaluate('State.get().chat.length'), 'do not send a canceled transcript'
    button.press('Enter')
    mode(orb, 'listening')
    # Use an open question here. A plain greeting stays on the voice screen.
    p.evaluate("recorder.result('What is the weather like?')")
    p.wait_for_function('voices.length > 0')
    assert p.evaluate("""() => {
        const bot = State.get().chat.at(-1);
        return bot.role === 'bot' && !bot.ai && bot.text && voices[0].text === bot.text &&
               !Speech.voicing && !Mic.active;
    }"""), 'a basic mode reply to a voice question should be queued once'
    expect(orb).not_to_have_attribute('data-mode', 'speaking')
    p.evaluate('voices[0].onstart(); voices[0].onboundary({charIndex:3})')
    mode(orb, 'speaking')
    assert moving(orb), 'speaking should animate the circle'
    stop = p.locator('#chat [data-act=msg-speak]').last
    expect(stop).to_have_accessible_name('Stop')
    stop.click()
    p.evaluate('voices[0].onboundary({charIndex:4}); voices[0].onend()')
    mode(orb, 'ready')
    assert p.evaluate('!Speech.voicing && !Speech.speaking && voices.length === 1')
    expect(stop).to_have_accessible_name('Listen')

    p.fill('#askInput', 'What about tomorrow?')
    p.click('#composer [data-act=send]')
    expect(p.locator('#chat .msg.bot')).to_have_count(2)
    p.wait_for_timeout(460)
    assert p.evaluate('voices.length === 1'), 'a typed question should stay quiet'
    stop.click()
    p.wait_for_function('voices.length === 2')
    p.evaluate("voices.at(-1).onerror({error:'synthesis-failed'})")
    expect(p.locator('#toast.show')).to_contain_text('read aloud')
    expect(stop).to_have_accessible_name('Listen')
    mode(orb, 'ready')


def chat(p):
    # Hold a fake answer while the app is waiting, then offer three choices.
    p.evaluate("""() => {
        State.get().settings.aiConsent = true;
        Agent.health = async () => 'online';
        Agent.call = () => new Promise(resolve => {window.finishReply = resolve});
    }""")
    p.fill('#askInput', 'What can you do?')
    p.click('#composer [data-act=send]')
    orb = p.locator('#hmAgent canvas.hm-orb:visible')
    p.wait_for_function('!!window.finishReply')
    mode(orb, 'thinking')
    p.evaluate("""finishReply({message:'How can I help you today?', actions:[],
                choices:['Try a plan','Find a guide','Check my tasks']})""")
    mode(orb, 'ready')
    expect(p.locator('body.hm-chat .topbar [data-act=hm-more]')).to_be_visible()
    expect(p.locator('body.hm-chat .topbar [data-act=hm-back]')).to_be_visible()
    expect(p.locator('.topbar [data-act=hm-home]')).to_be_hidden()
    expect(p.locator('.tabbar .tab:visible')).to_have_count(5)
    expect(p.locator('.tabbar [data-tab=ask]')).to_have_attribute('aria-selected', 'true')
    assert p.evaluate("""$('#askInput').getBoundingClientRect().bottom <=
                         $('.tabbar').getBoundingClientRect().top + 1"""), 'tabs must not cover typing'
    expect(p.locator('.ezq')).to_be_hidden()
    expect(p.locator('#chat .choice:visible')).to_have_count(1)
    p.locator('#chat .choices summary').click()
    expect(p.locator('#chat .choice:visible')).to_have_count(3)
    # Reduced motion still communicates speech state without a moving picture.
    p.emulate_media(reduced_motion='reduce')
    p.wait_for_timeout(220)
    assert not moving(orb)
    p.locator('#chat [data-act=msg-speak]').last.click()
    p.wait_for_function('voices.length === 3')
    p.evaluate('voices.at(-1).onstart()')
    mode(orb, 'speaking')
    assert not moving(orb)
    p.click('.tabbar .tab[data-tab=today]')
    expect(p.locator('#s-today.active')).to_be_visible()
    expect(orb).to_be_hidden()
    p.evaluate('voices.at(-1).onend()')
    assert not p.evaluate('Speech.speaking || Speech.voicing || Mic.active')
    p.click('.tab[data-tab=ask]')
    mode(orb, 'ready')
    # Automatic reading of a tapped shortcut can be off. Its Listen button still works.
    p.click('[data-act=hm-select][data-key=park]')
    expect(p.locator('[data-act=hm-yes]')).to_be_visible()
    assert p.evaluate('!Speech.speaking && voices.length === 3')
    p.click('#hmAgent #readBtn')
    p.wait_for_function('voices.length > 3')
    p.evaluate('voices[3].onstart()')
    mode(orb, 'speaking')
    p.click('#hmAgent #readBtn')
    mode(orb, 'ready')


def offline_places(p):
    p.click('[data-act=ob-demo]')
    p.click('#bigMic')
    p.evaluate("recorder.result('Visit the mall')")
    expect(p.locator('#hmAgent [data-act=hm-yes]')).to_be_visible()
    p.wait_for_function('voices.length === 1')
    p.evaluate('voices[0].onstart()')
    p.wait_for_timeout(650)
    assert p.evaluate("UI.tab === 'ask' && Himma.pending?.key === 'places' && Speech.voicing")
    p.click('#hmAgent [data-act=hm-no]')
    assert p.evaluate("UI.tab === 'ask' && !Himma.pending && !Speech.voicing")
    p.click('#bigMic')
    p.evaluate("recorder.result('Visit the mall')")
    p.click('#hmAgent [data-act=hm-yes]')
    expect(p.locator('#s-places.active')).to_be_visible()


def fallback(p):
    # A graphics failure must not remove the keyboard, voice or Today controls.
    p.click('[data-act=ob-demo]')
    p.wait_for_function('window.missingCanvas')
    button = p.locator('#bigMic')
    expect(button).to_be_visible()
    assert button.get_attribute('aria-label') or button.inner_text().strip()
    button.press('Space')
    p.wait_for_function('Mic.active && !!window.recorder')
    p.evaluate("""window.failCanvas = false;
                  document.querySelector('#hmAgent canvas.hm-orb').dispatchEvent(new Event('contextrestored'))""")
    orb = p.locator('#hmAgent canvas.hm-orb:visible')
    mode(orb, 'listening')
    assert moving(orb), 'restore the circle without interrupting mic input'
    p.click('.tabbar .tab[data-tab=today]')
    expect(p.locator('#s-today.active')).to_be_visible()
    assert not p.evaluate('Mic.active')
    p.click('.tab[data-tab=ask]')
    p.click('[data-act=hm-type]')
    expect(p.locator('#askInput')).to_be_focused()


with sync_playwright() as w:
    browser = w.chromium.launch()
    errors = []
    try:
        normal = page(browser, errors)
        welcome(normal)
        voice(normal)
        chat(normal)
        normal.close()
        local = page(browser, errors)
        offline_places(local)
        local.close()
        simple = page(browser, errors, fallback=True)
        fallback(simple)
        simple.close()
        assert not errors, errors
    finally:
        browser.close()
print('Himma voice circle', SCHEME, 'OK')
