#!/usr/bin/env python3
"""Only fixed Deepgram prompts play offline. Simulate both Web Speech and Android
speech engines so that even a successful device voice would fail this test."""
from pathlib import Path
import json, re, sys
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else 'light'
SAID = json.loads((ROOT / 'src/voice/sentences.json').read_text(encoding='utf8')); NET = []; ERR = []
PHONE = """window.ph=[];window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return[{lang:'en-US',name:'own voice',localService:true},{lang:'ar-AE',name:'own voice',localService:true}]},cancel(){},speak(u){ph.push(u.text);setTimeout(()=>{u.onstart&&u.onstart();u.onend&&u.onend()},20)}}});"""
APP = """window.calls=[];const rec=n=>(...a)=>{calls.push([n,...a]);if(n==='speak'||n==='speakLocal')ph.push(a[0])};window.HimmaAndroid=Object.fromEntries(['speak','speakLocal','stopSpeaking','listen','stopListening','beep','endConversation','askMic','pauseWake','bargeStart','bargeStop'].map(n=>[n,rec(n)]));
Object.assign(HimmaAndroid,{wakeStatus:()=>JSON.stringify({state:'ready',percent:100,wanted:true,running:true}),micAllowed:()=>true,canOverlay:()=>true,batteryOk:()=>true,version:()=>'2.1.9'});"""
# The Android app asks its server, when it opens, what is switched on. That is all: plain questions without a text.
STATUS = [('GET', 'https://himmapod.netlify.app/api/' + x, None) for x in ('agent', 'codes', 'codes?me=1', 'voice?by=deepgram', 'weather?em=Abu%20Dhabi')]


def assert_no_phone_triggers():
    # Cover the source and the page actually packaged in the APK, including
    # shortcuts outside Speech.speak (e.g. boards and family routines).
    device = re.compile(r'\b(?:Native|HimmaAndroid|speechSynthesis|ss)\s*\??\.\s*speak(?:Local)?\s*(?:\?\.)?\s*\('
                        r'|\bnew\s+(?:window\.)?SpeechSynthesisUtterance\s*\(')
    for path in [*sorted((ROOT / 'src').rglob('*.js')), ROOT / 'index.html']:
        code = path.read_text(encoding='utf8')
        hit = device.search(code)
        assert not hit, (path, code.count('\n', 0, hit.start()) + 1, hit.group())


def page(b, extra=''):
    p = b.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, reduced_motion="reduce", color_scheme=SCHEME); p.set_default_timeout(9000); p.on('pageerror', lambda e: ERR.append(str(e)))
    p.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:', 'blob:')) else (NET.append((r.request.method, r.request.url, r.request.post_data)), r.abort()))
    p.add_init_script(PHONE + extra + "window.played=[];addEventListener('playing',e=>{if(e.target.id==='ttsAudio'&&e.target.src.startsWith('blob:'))played.push(Recorded.now)},true);")
    p.goto((ROOT / 'index.html').as_uri()); p.click('[data-act=ob-demo]'); p.wait_for_timeout(300)
    p.evaluate("Object.assign(State.get().settings,{nowCard:false,brief:false,checkin:false,liveVoice:false});State.save();Pro.hide();UI.go('ask');Speech.stop();played.length=0")
    assert not p.evaluate('ph'), 'A device voice played during startup'
    return p


assert_no_phone_triggers()
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-3d-apis', '--autoplay-policy=no-user-gesture-required'])
    p = page(b); quiet = lambda: p.wait_for_function('!Speech.speaking')
    # every sentence has a recording and is still exactly the text of the app
    for k in SAID:
        assert (ROOT / 'src/voice/en' / f'{k}.mp3').stat().st_size > 1500, k
    mismatches = p.evaluate("""all => {
        const phrases = Object.values(BOARD).flat().map(item => Board.phrase(item));
        const q = t => String(t).replace(/[’]/g, "'"), S = Small.SAY.en;
        return Object.entries(all).filter(([k, text]) => {
            if (Recorded.find(text)?.length !== 1) return true;
            if (k === 'hello') return false; // the preview is checked below
            if (k === 'gtHello') return STR.en.gtT + ' ' + STR.en.gtS !== text;
            if (k.startsWith('tb')) return !phrases.includes(text);
            const now = k.startsWith('st_joke') ? S.jokes[+k.slice(7) - 1] :
                k.startsWith('st_') ? S[k.slice(3)] : STR.en[k];
            return !now || q(now) !== q(text);
        });
    }""", SAID)
    assert not mismatches, ('Missing or out-of-date Deepgram recording', mismatches)
    # Time and date vary. The other small talk lines have fixed recordings.
    assert p.evaluate("Object.entries(Small.SAY.en).filter(([k]) => !['time', 'date', 'ask', 'jokes', 'bored'].includes(k)).map(x => x[1]).concat(Small.SAY.en.jokes).filter(x => Recorded.find(x)?.length !== 1)") == []
    # a fixed sentence: the recording, not the phone. The end is reported once.
    assert p.evaluate("(()=>{window.ends=0;Speech.speak(t('mgCancel'),()=>ends++);return Speech.speaking})()"); p.wait_for_function('played.length===1'); p.wait_for_function('ends===1'); quiet(); assert p.evaluate('ph.length') == 0, p.evaluate('ph')
    p.evaluate("Speech.speak(t('brNone')+' '+t('hmElse'))"); p.wait_for_function('played.length===3'); quiet()   # two fixed sentences one after the other
    # A partial match must never say just the familiar part of a private message.
    for text in ['Your medicine is at 4 PM. Okay. Nothing was sent.', 'Okay. Nothing was sent. Omar has therapy at 4 PM.', 'You have 3 things today.', 'Okay. Nothing was sent to Mum.']:
        p.evaluate('t=>Speech.speak(t,()=>ends++)', text); quiet()
        assert p.evaluate('[ph,played.length,ends]') == [[], 3, 1], text
    # Stop, and something new, end the recording at once
    p.evaluate("Speech.speak(t('hmAbout'),()=>ends++);Speech.stop()"); p.wait_for_timeout(150); assert not p.evaluate("Speech.speaking||!document.querySelector('#ttsAudio').paused")
    # No Arabic substitution, protected profile playback or opt-out override.
    for js, back in [("State.get().settings.lang='ar'", "State.get().settings.lang='en'"), ("State.get().user.role='self';State.get().person.age='12'", "State.get().user.role='parent';State.get().person.age='7'"), ("State.get().settings.himmaVoice=false", "State.get().settings.himmaVoice=true")]:
        p.evaluate(js); n = p.evaluate('played.length')
        p.evaluate("Speech.speak(STR.en.mgCancel,()=>ends++)"); quiet()
        assert p.evaluate('[ph,played.length,ends]') == [[], n, 1], js
        p.evaluate(back)
    # A broken recording can retry, but may not signal successful delivery.
    p.evaluate("window.keep=Natural.sound;window.tries=0;Natural.sound=()=>{tries++;return Promise.reject(new Error('audio failed'))};Speech.speak(t('mgCancel'),()=>ends++)"); quiet()
    assert p.evaluate('tries > 0 && !ph.length && ends===1 && !Natural.playing')
    p.evaluate('Natural.sound=keep;0')
    # the switch, and what it says
    p.evaluate("UI.go('family');Easy.open('set-voice')")
    assert p.locator('#s-family .ownvoice, #s-family [data-act=own-voice]').count() == 0
    p.evaluate('played.length=0')
    p.click('#s-family [data-act=test-voice]')
    p.wait_for_function('played.length===1'); quiet()
    assert p.evaluate('[ph,played]') == [[], [SAID['hello'].replace("’", "'")]]
    s = p.locator('#s-family [data-act=tog-himma-voice]:visible')
    assert s.get_attribute('aria-checked') == 'true' and 'Deepgram' in p.inner_text('#s-family')
    s.scroll_into_view_if_needed(); p.screenshot(path=str(ROOT / 'test/shots' / f'{SCHEME}-voice.png')); s.click(); assert p.evaluate('State.get().settings.himmaVoice') is False
    # the Android app: hands-free goes on after the recording, and "stop" is heard unless she says it herself
    assert not NET, NET   # the web page: no network at all
    q = page(b, APP); assert q.evaluate("(()=>{Act.mic(document.querySelector('#bigMic'));Mic.active=false;Wait.stop();calls.length=0;window.n=0;Hands.say(t('hfAgain'),()=>n++);return Speech.speaking&&!calls.some(c=>c[0]==='speak')&&calls.some(c=>c[0]==='pauseWake')})()"); q.wait_for_function("calls.some(c=>c[0]==='bargeStart'||c[0]==='earsStart')", timeout=4000)   # "stop" is heard a moment after her voice has started
    q.wait_for_function('n===1'); assert q.evaluate('Hands.on')
    assert q.evaluate("(()=>{Speech.speak(t('hfAgain'),()=>{});HimmaNative.onBarge('catch');const a=Speech.speaking;HimmaNative.onBarge('stop');return a&&!Speech.speaking})()")
    q.evaluate("Speech.speak('A private note',()=>n++,{priv:1},true)")
    q.wait_for_timeout(150)
    assert q.evaluate('[ph,n,Speech.speaking]') == [[], 1, False]
    assert not p.evaluate('ph')
    b.close()
NET = [x for x in NET if x not in STATUS]; assert not NET, NET; assert not ERR, ERR
print('Recorded voice', SCHEME, 'OK')
