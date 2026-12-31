#!/usr/bin/env python3
"""Himma's recorded English voice: only fixed sentences, no network, never two voices in one text, Arabic and children's pages stay
with the phone's own voice. The phone voice and the Android app are simulated."""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else 'light'
SAID = json.loads((ROOT / 'src/voice/sentences.json').read_text(encoding='utf8')); NET = []; ERR = []
PHONE = """window.ph=[];window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices(){return[{lang:'en-US',name:'own voice',localService:true},{lang:'ar-AE',name:'own voice',localService:true}]},cancel(){},speak(u){ph.push(u.text);setTimeout(()=>{u.onstart&&u.onstart();u.onend&&u.onend()},20)}}});"""
APP = """window.calls=[];const rec=n=>(...a)=>{calls.push([n,...a])};window.HimmaAndroid=Object.fromEntries(['speak','stopSpeaking','listen','stopListening','beep','endConversation','askMic','pauseWake','bargeStart','bargeStop'].map(n=>[n,rec(n)]));
Object.assign(HimmaAndroid,{wakeStatus:()=>JSON.stringify({state:'ready',percent:100,wanted:true,running:true}),micAllowed:()=>true,canOverlay:()=>true,batteryOk:()=>true,version:()=>'2.1.9'});"""
# The Android app asks its server, when it opens, what is switched on. That is all: plain questions without a text.
STATUS = [('GET', 'https://himmapod.netlify.app/api/' + x, None) for x in ('agent', 'codes', 'codes?me=1', 'voice?by=deepgram', 'weather?em=Abu%20Dhabi')]


def page(b, extra=PHONE):
    p = b.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, color_scheme=SCHEME); p.set_default_timeout(9000); p.on('pageerror', lambda e: ERR.append(str(e)))
    p.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:', 'blob:')) else (NET.append((r.request.method, r.request.url, r.request.post_data)), r.abort()))
    p.add_init_script(extra + "window.played=[];addEventListener('playing',e=>{if(e.target.id==='ttsAudio'&&e.target.src.startsWith('blob:'))played.push(1)},true);")
    p.goto((ROOT / 'index.html').as_uri()); p.click('[data-act=ob-demo]'); p.wait_for_timeout(300)
    p.evaluate("Object.assign(State.get().settings,{nowCard:false,brief:false,checkin:false,liveVoice:false});State.save();Pro.hide();UI.go('ask');Speech.stop();if(window.ph)ph.length=0"); return p   # the demo may already have started its morning briefing


with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-3d-apis', '--autoplay-policy=no-user-gesture-required'])
    p = page(b); quiet = lambda: p.wait_for_function('!Speech.speaking')
    # every sentence has a recording and is still exactly the text of the app
    for k, text in SAID.items():
        assert (ROOT / 'src/voice/en' / f'{k}.mp3').stat().st_size > 1500 and p.evaluate('t => Recorded.find(t)?.length', text) == 1, k
        if k == 'gtHello': assert p.evaluate("t => `${STR.en.gtT} ${STR.en.gtS}` === t && !!Recorded.find(STR.en.gtT + ' ' + STR.en.gtS)", text), 'the first words of Ask changed: record them again'
        # st_... = the small talk of smalltalk.js: st_joke2 is the second joke, st_hi is SAY.en.hi
        if k not in ('hello', 'gtHello'): assert p.evaluate("""([k, t]) => { const S = Small.SAY.en, now = k.startsWith('st_joke') ? S.jokes[+k.slice(7) - 1] : k.startsWith('st_') ? S[k.slice(3)] : STR.en[k], q = x => String(x).replace(/[’]/g, "'"); return !!now && q(now) === q(t); }""", [k, text]), ('the text of the app changed: record it again', k)
    # and every joke and small talk line has its recording (time and date are read by the phone: they change)
    assert p.evaluate("Object.entries(Small.SAY.en).filter(([k]) => !['time', 'date', 'ask', 'jokes', 'bored'].includes(k)).map(x => x[1]).concat(Small.SAY.en.jokes).filter(x => Recorded.find(x)?.length !== 1)") == []
    # a fixed sentence: the recording, not the phone. The end is reported once.
    assert p.evaluate("(()=>{window.ends=0;Speech.speak(t('mgCancel'),()=>ends++);return Speech.speaking})()"); p.wait_for_function('played.length===1'); p.wait_for_function('ends===1'); quiet(); assert p.evaluate('ph.length') == 0, p.evaluate('ph')
    p.evaluate("Speech.speak(t('brNone')+' '+t('hmElse'))"); p.wait_for_function('played.length===3'); quiet()   # two fixed sentences one after the other
    # anything of the family: the phone reads the whole text
    for text in ['Your medicine is at 4 PM. Okay. Nothing was sent.', 'Okay. Nothing was sent. Omar has therapy at 4 PM.', 'You have 3 things today.', 'Okay. Nothing was sent to Mum.']:
        p.evaluate('t=>{ph.length=0;Speech.speak(t)}', text); quiet(); assert p.evaluate('ph.join(" ")') == text and p.evaluate('played.length') == 3, text
    # Stop, and something new, end the recording at once
    p.evaluate("ph.length=0;Speech.speak(t('hmAbout'));Speech.stop()"); p.wait_for_timeout(150); assert not p.evaluate("Speech.speaking||!document.querySelector('#ttsAudio').paused")
    # Arabic, a young person's own phone and the children's pages: the phone's voice
    for js, back in [("State.get().settings.lang='ar'", "State.get().settings.lang='en'"), ("State.get().user.role='self';State.get().person.age='12'", "State.get().user.role='parent';State.get().person.age='7'"), ('Board.open()', 'Board.close()'), ("State.get().settings.himmaVoice=false", "State.get().settings.himmaVoice=true")]:
        n = p.evaluate('played.length'); p.evaluate(js + ";ph.length=0"); p.evaluate("Speech.speak(STR.en.mgCancel)"); quiet(); assert p.evaluate('ph.length') and p.evaluate('played.length') == n, js; p.evaluate(back)
    # a broken recording: the phone says it
    p.evaluate("window.keep=Natural.sound;Natural.sound=()=>Promise.reject(new Error('x'));ph.length=0;Speech.speak(t('mgCancel'))"); quiet(); assert p.evaluate("ph.join(' ')") == SAID['mgCancel']; p.evaluate('Natural.sound=keep;0')
    # the switch, and what it says
    p.evaluate("UI.go('family');Easy.open('set-voice')"); s = p.locator('#s-family [data-act=tog-himma-voice]:visible'); assert s.get_attribute('aria-checked') == 'true' and 'AI voice' in p.inner_text('#s-family'); s.scroll_into_view_if_needed(); p.screenshot(path=str(ROOT / 'test/shots' / f'{SCHEME}-voice.png')); s.click(); assert p.evaluate('State.get().settings.himmaVoice') is False
    # the Android app: hands-free goes on after the recording, and "stop" is heard unless she says it herself
    assert not NET, NET   # the web page: no network at all
    q = page(b, APP); assert q.evaluate("(()=>{Act.mic(document.querySelector('#bigMic'));Mic.active=false;Wait.stop();calls.length=0;window.n=0;Hands.say(t('hfAgain'),()=>n++);return Speech.speaking&&!calls.some(c=>c[0]==='speak')&&calls.some(c=>c[0]==='pauseWake')})()"); q.wait_for_function("calls.some(c=>c[0]==='bargeStart'||c[0]==='earsStart')", timeout=4000)   # "stop" is heard a moment after her voice has started
    q.wait_for_function('n===1'); assert q.evaluate('Hands.on')
    assert q.evaluate("(()=>{Speech.speak(t('hfAgain'),()=>{});HimmaNative.onBarge('catch');const a=Speech.speaking;HimmaNative.onBarge('stop');return a&&!Speech.speaking})()")
    b.close()
NET = [x for x in NET if x not in STATUS]; assert not NET, NET; assert not ERR, ERR
print('Recorded voice', SCHEME, 'OK')
