#!/usr/bin/env python3
"""A longer talk with Himma: listening again, the ball that follows the voice, talking over her, sleep, wake and the pulse
after a job. Speech is simulated. No real microphone, no real phone and no live service."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else 'light'
OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
SETUP = r"""
// these tests are about the phone's own voice; voice_ui.py checks the recordings
document.addEventListener('DOMContentLoaded', () => { Recorded.find = () => null; });
window.voices = []; window.recs = [];
Object.defineProperty(window, 'speechSynthesis', {value: { getVoices() {return []}, cancel() {}, speak(u) {voices.push(u)} }});
window.SpeechRecognition = class {
  constructor() { recs.push(this); }
  start() {setTimeout(()=>this.onstart&&this.onstart(),5); if (recs.some(r => r !== this && r.live)) window.twoMics = true; this.live = true; if (Mic.rec === this) window.recorder = this; else window.over = this; this.onstart?.() }
  stop() { this.live = false; this.onend?.() }
  abort() { this.live = false; this.onend?.() }
  hear(text, isFinal = true) { const line = [{transcript: text}]; line.isFinal = isFinal; this.onresult?.({resultIndex: 0, results: [line]}); if (isFinal && Mic.rec === this) Wait.changed -= 3000; }   // 2.5 seconds of silence are over
  silence() { Wait.t0 -= 60000; }   // nobody spoke until the time was over
};
/** she reads the newest answer to its end */
window.readOut = () => { voices.filter(v => !v.done).forEach(v => { v.done = true; v.onstart?.(); v.onend?.(); }); };
"""
APP = r"""
// these tests are about the phone's own voice; voice_ui.py checks the recordings
document.addEventListener('DOMContentLoaded', () => { Recorded.find = () => null; });
window.calls = []; const rec = n => (...a) => { calls.push([n, ...a]); };
window.HimmaAndroid = Object.fromEntries(['speak','stopSpeaking','listen','stopListening','beep','endConversation','askMic','pauseWake'].map(n => [n, rec(n)]));
Object.assign(window.HimmaAndroid, {wakeStatus: () => JSON.stringify({state:'ready',percent:100,wanted:true,running:true}), micAllowed: () => true, canOverlay: () => true, batteryOk: () => true, version: () => '2.1.9'});
"""
errors = []


def page(b, phone=True, setup=SETUP, width=390, start=True):
    p = b.new_page(viewport={'width': width if phone else 1280, 'height': 844}, is_mobile=phone, has_touch=phone, color_scheme=SCHEME, service_workers='block')
    p.set_default_timeout(8000); p.on('pageerror', lambda e: errors.append(str(e)))
    p.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    p.add_init_script(setup); p.goto((ROOT / 'index.html').as_uri())
    if start:
        p.click('[data-act=ob-demo]'); p.wait_for_timeout(300)
        p.evaluate("Object.assign(State.get().settings, {nowCard:false, brief:false, checkin:false, liveVoice:false, simple:false}); State.save(); Pro.hide(); UI.go('ask'); voices.length = 0" if 'voices' in setup else "Object.assign(State.get().settings, {nowCard:false, brief:false, checkin:false, liveVoice:false}); State.save(); Pro.hide(); UI.go('ask')")
    return p


def ask(p, text='What is the weather like?'):
    """tap the ball, say something, and wait until she starts to answer"""
    n = p.evaluate('voices.length')
    if not p.evaluate('Mic.active'): p.evaluate("Act.mic(document.querySelector('#bigMic'))")
    p.evaluate("t => recorder.hear(t)", text); p.wait_for_function('n => voices.length > n', arg=n)


def talking(p, n): p.wait_for_function('n => recs.filter(r => !r.continuous).length === n && Mic.active', arg=n)


def website(b):
    p = page(b)
    p.wait_for_timeout(700); assert p.evaluate('recs.length') == 0, 'she must never start to listen by herself'
    # an answer, and she listens again without a tap
    ask(p); assert p.evaluate('Talk.on && !Mic.active'); p.evaluate('readOut()'); talking(p, 2)
    assert p.evaluate("document.querySelector('#bigMic').dataset.mode") == 'listening'
    ask(p, 'And tomorrow?'); p.evaluate('readOut()'); talking(p, 3)
    # nobody answers: she stops quietly, without an error message
    p.evaluate("document.querySelector('#toast').classList.remove('show'); recorder.silence()"); p.wait_for_timeout(700)
    assert not p.evaluate('Talk.on || Mic.active') and p.locator('#toast.show').count() == 0 and p.evaluate('recs.length') == 3
    # but after a tap by the person, silence is explained
    p.evaluate("Act.mic(document.querySelector('#bigMic')); recorder.silence()"); p.wait_for_timeout(400); assert p.locator('#toast.show').count() == 0 and p.evaluate('Mic.again && !Mic.active')
    # "stop" ends it, and is not sent as a question
    ask(p); p.evaluate('readOut()'); talking(p, 6); n = p.evaluate('State.get().chat.length'); p.evaluate("recorder.hear('Stop.')"); p.wait_for_timeout(200)
    assert not p.evaluate('Talk.on') and p.evaluate('State.get().chat.length') == n and 'Tap me' in p.evaluate('voices.at(-1).text')
    p.evaluate('readOut()'); p.wait_for_timeout(700); assert p.evaluate('recs.length') == 6
    # a tap on the ball while she speaks: quiet at once, and she listens
    ask(p); p.evaluate('voices.at(-1).onstart()'); assert 'Tap to talk' in p.locator('#bigMic').get_attribute('aria-label')
    p.evaluate("Act.mic(document.querySelector('#bigMic'))"); assert not p.evaluate('Speech.speaking'); talking(p, 8)
    # the Stop button of the answer ends the talk; so do typing, another page and a hidden page
    ask(p); p.evaluate("Act['msg-speak'](document.querySelector('#chat .msg.bot:last-of-type [data-act=msg-speak]') || [...document.querySelectorAll('#chat [data-act=msg-speak]')].at(-1))"); p.wait_for_timeout(700); assert not p.evaluate('Talk.on || Mic.active')
    ask(p); p.fill('#askInput', 'typing now'); p.evaluate('readOut()'); p.wait_for_timeout(1300); assert not p.evaluate('Mic.active || Talk.on'); p.fill('#askInput', '')
    ask(p); p.evaluate("UI.go('today'); readOut()"); p.wait_for_timeout(700); assert not p.evaluate('Mic.active || Talk.on'); p.evaluate("UI.go('ask')")
    ask(p); p.evaluate("Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); readOut()"); p.wait_for_timeout(700); assert not p.evaluate('Mic.active || Talk.on')
    p.evaluate("delete document.hidden")
    # an open box waits for the person, not for the voice
    ask(p); p.evaluate("UI.sheet('Test', '<p>x</p>', []); readOut()"); p.wait_for_timeout(700); assert not p.evaluate('Mic.active'); p.evaluate('UI.closeSheet()'); p.wait_for_timeout(350)
    assert not p.evaluate('window.twoMics'), 'never two microphones at once'
    # on a phone there is no second microphone at all
    assert p.evaluate('recs.every(r => !r.continuous)')
    # the switch in Voice settings
    p.evaluate("UI.go('family'); Easy.open('set-voice')"); p.wait_for_timeout(200); s = p.locator('#s-family [data-act=tog-keep]:visible'); assert s.get_attribute('aria-checked') == 'true'
    s.scroll_into_view_if_needed(); p.screenshot(path=str(OUT / f'{SCHEME}-talk-setting.png')); s.click(); assert s.get_attribute('aria-checked') == 'false' and p.evaluate('State.get().settings.keepTalking') is False
    p.evaluate("UI.go('ask')"); n = p.evaluate('recs.length'); ask(p); p.evaluate('readOut()'); p.wait_for_timeout(700); assert p.evaluate('recs.length') == n + 1 and not p.evaluate('Mic.active')
    p.close()


def languages(b):
    p = page(b, width=320)
    for l, stop in {'en': 'thank you', 'ar': 'شكراً', 'ur': 'شکریہ', 'hi': 'धन्यवाद', 'tl': 'salamat', 'ml': 'നന്ദി'}.items():
        p.evaluate("l => { Object.assign(State.get().settings, {lang:l, textSize:3}); State.save(); UI.applySettings(); UI.go('family'); Easy.open('set-voice'); }", l)
        p.wait_for_timeout(200)
        assert p.evaluate('L()') == l, l
        assert p.evaluate("s => Talk.stops(s)", stop), stop
        assert p.evaluate("t('tkT') && t('tkS') && t('tkBye') && (L() === 'en' || t('tkT') !== STR.en.tkT)")
        box = p.locator('#s-family [data-act=tog-keep]:visible').bounding_box(); assert box and box['x'] >= 0 and box['x'] + box['width'] <= 320, (l, box)
        assert p.evaluate('document.documentElement.scrollWidth') <= 320, l
    p.close()


def computer(b):
    p = page(b, phone=False)
    # which words are not her own?
    p.evaluate("Speech.speak('You can stop the car near the mall and wait for Salem.'); Speech.stop()")
    mine = lambda s: p.evaluate('s => Talk.mine(s)', s)
    assert mine('near the mall') is None and mine('stop the car') is None and mine('the mall then') is None
    assert mine('what about my card tomorrow') == 'what about my card tomorrow' and mine('near the mall what about my letters') == 'what about my letters'
    p.evaluate("Speech.speak('Your card is ready.'); Speech.stop()"); assert mine('stop') == 'stop' and mine('is ready stop') == 'stop'
    # she talks: her own words are ignored, his words make her quiet at once and are sent when he has finished
    ask(p); p.wait_for_function('window.over && over.live'); n = p.evaluate('State.get().chat.length')
    p.evaluate("over.hear(voices.at(-1).text, false)"); assert p.evaluate('Speech.speaking')
    p.evaluate("over.hear('where is my blue bag', false)"); assert not p.evaluate('Speech.speaking') and p.evaluate('Talk.on && State.get().chat.length') == n
    v = p.evaluate('voices.length'); p.evaluate("over.hear('where is my blue bag today', true)"); p.wait_for_function('n => voices.length > n', arg=v)
    assert p.evaluate("State.get().chat.some(m => m.role === 'me' && m.text === 'where is my blue bag today')") and p.evaluate('Talk.on')
    # only "stop": quiet, then she listens. Nothing is sent.
    p.wait_for_function('over.live'); n = p.evaluate('State.get().chat.length'); p.evaluate("over.hear('stop', true)"); p.wait_for_function('Mic.active'); assert not p.evaluate('Speech.speaking') and p.evaluate('State.get().chat.length') == n
    assert not p.evaluate('window.twoMics')
    # read to the end: the extra ear closes before the normal one opens
    ask(p); p.wait_for_function('over.live'); p.evaluate('readOut()'); p.wait_for_function('Mic.active'); assert not p.evaluate('over.live || window.twoMics')
    p.close()


def ball(b):
    p = page(b); m = lambda k: p.evaluate('k => agentMood[k]', k)
    look = "() => { const c = document.querySelector('#bigMic canvas.hm-orb'); const x = document.createElement('canvas'); x.width = x.height = 60; const g = x.getContext('2d'); g.drawImage(c, 0, 0, 60, 60); const d = g.getImageData(0, 0, 60, 60).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i+1] + d[i+2]) * d[i+3] / 255; return s / 10800; }"
    p.wait_for_timeout(900); awake = p.evaluate(look); assert m('nap') < .05 and m('D') > .95
    # nobody touches it: it dozes off, dimmer but the same size, and it still moves
    p.evaluate('agentMood.since -= NAP + 1'); p.wait_for_function('agentMood.nap > .97', timeout=20000); p.wait_for_timeout(200); asleep = p.evaluate(look)
    assert m('D') < .6 and m('S') == 1 and asleep < awake * .85, (awake, asleep)
    t = m('T'); p.wait_for_timeout(500); assert m('T') > t, 'asleep is slow, not frozen'
    p.screenshot(path=str(OUT / f'{SCHEME}-talk-asleep.png'))
    # a touch anywhere wakes it
    p.evaluate("document.dispatchEvent(new Event('pointerdown'))"); p.wait_for_function('agentMood.nap < .05', timeout=15000); assert m('D') > .95
    # a finished job: one soft pulse with a light, never a flash
    p.evaluate("""() => { window.steps = []; let old = agentMood.G; window.watching = setInterval(() => { steps.push(Math.abs(agentMood.G - old)); old = agentMood.G; }, 16);
      Chat.push({role:'bot', text:'Done.', cards:[{ok:true, text:'Reminder added'}]}); }"""); p.wait_for_function('agentMood.G > .5'); p.wait_for_function('agentMood.G < .02'); p.wait_for_timeout(1400)
    assert m('G') < .02, 'one pulse, not a blinking light'
    p.evaluate("clearInterval(watching); Chat.push({role:'bot', text:'Sorry.', cards:[{ok:false, text:'x'}]})"); p.wait_for_timeout(700); assert m('G') < .02, 'no pulse when nothing was done'
    # the voice: louder is more light, never bigger; "talking" without a loudness still moves
    p.evaluate("Act.mic(document.querySelector('#bigMic')); recorder.onspeechend()"); p.evaluate("window.lv = setInterval(() => HimmaFace.level(0), 60)"); p.wait_for_timeout(700); low = m('L')
    p.evaluate("clearInterval(lv); lv = setInterval(() => HimmaFace.level(1), 60)"); p.wait_for_timeout(700); high = m('L'); assert high > low + .3 and m('S') == 1, (low, high); p.evaluate('clearInterval(lv); recorder.onspeechstart()'); p.wait_for_timeout(1500)
    s = [];
    for _ in range(12): s.append(m('L')); p.wait_for_timeout(120)
    assert max(s) - min(s) > .05, s
    p.evaluate("recorder.onspeechend()"); p.wait_for_timeout(1800); assert m('L') < .3, 'quiet again when the person stops'
    p.evaluate("document.querySelector('#bigMic').click()")
    # moving pictures off: no sleep, no pulse
    p.evaluate("State.get().settings.moving = false; State.save(); Scene.tint()"); p.evaluate('agentMood.since -= 60; HimmaFace.done()'); p.wait_for_timeout(500); assert m('nap') == 0 and m('G') == 0
    p.close()


def app(b):
    p = page(b, setup=APP); c = lambda n: p.evaluate('n => calls.filter(c => c[0] === n)', n)
    # an older app without the new part keeps working
    p.evaluate("Act.mic(document.querySelector('#bigMic')); HimmaNative.onHeard('What is the weather like?')"); p.wait_for_function("calls.some(c => c[0] === 'speak')"); assert p.evaluate('Hands.on')
    p.evaluate("Hands.stop(); calls.length = 0; for (const n of ['bargeStart','bargeStop']) HimmaAndroid[n] = () => calls.push([n]); 0")
    p.evaluate("Act.mic(document.querySelector('#bigMic'))"); assert not c('bargeStart'), 'not while the person talks'
    p.evaluate("HimmaNative.onHeard('What is the weather like?')"); p.wait_for_function("calls.some(c => c[0] === 'speak')"); assert len(c('bargeStart')) == 1
    p.evaluate("HimmaNative.onSpeakStart(calls.find(c => c[0] === 'speak')[3])"); assert p.evaluate('Speech.speaking')
    # "stop" while she talks: quiet, and she listens. The talk goes on.
    n = len(c('listen')); p.evaluate("HimmaNative.onBarge('stop')"); p.wait_for_function('n => calls.filter(c => c[0] === "listen").length === n + 1', arg=n)
    assert p.evaluate('Hands.on && !Speech.speaking && Mic.active') and len(c('bargeStop')) == 1 and c('stopSpeaking')
    order = [x[0] for x in p.evaluate('calls')]; assert order.index('bargeStop') < len(order) - 1 - order[::-1].index('listen'), 'its microphone closes first'
    # a word that she says herself does not count (changed: it is her own answer in the talk, with the microphone closed; another voice while she listens ends the talk now)
    p.evaluate("calls.length = 0; Mic.listen(); Hands.say('Please wait for the bus.', () => Hands.listen())"); assert p.evaluate('Hands.on && !Mic.active'), 'the microphone is closed while she speaks'; p.evaluate("HimmaNative.onBarge('wait')"); assert p.evaluate('Speech.speaking'); p.evaluate("HimmaNative.onBarge('stop')"); assert not p.evaluate('Speech.speaking')
    p.wait_for_function('Mic.active')
    # a tap on the ball while she speaks does the same, and the Stop bar still ends everything
    p.evaluate("HimmaNative.onHeard('What is the weather like?')"); p.wait_for_function('Speech.speaking'); p.evaluate("Act.mic(document.querySelector('#bigMic'))"); p.wait_for_function('Mic.active && Hands.on')
    p.evaluate("document.querySelector('#handsBar').click()"); assert not p.evaluate('Hands.on || Mic.active')
    # a message that waits to be sent is cancelled by "stop", never sent
    p.evaluate("Act.mic(document.querySelector('#bigMic')); HimmaNative.onHeard('What is the weather like?')"); p.wait_for_function('Speech.speaking'); p.evaluate("Msg.pending = {open: 'x'}; HimmaNative.onBarge('stop')"); assert not p.evaluate('Hands.on || !!Msg.pending')
    # locked phone: no extra ear
    p.evaluate("calls.length = 0; Lock.set(true); Hands.on = true; Speech.speak('Hello there.', () => {})"); assert not c('bargeStart')
    p.evaluate("Hands.stop(); Lock.set(false)")
    p.evaluate("UI.go('family'); Easy.open('set-voice')"); assert p.locator('[data-act=tog-keep]').count() == 0, 'the app has its own hands-free talk'
    p.close()


with sync_playwright() as pw:
    b = pw.chromium.launch()
    for f in (website, languages, computer, ball, app): f(b); print(f.__name__, 'ok', flush=True)
    b.close()
assert not errors, errors
print('Longer talk', SCHEME, 'OK')
