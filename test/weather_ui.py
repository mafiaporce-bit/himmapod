"""Easy times, the day, the weather, "who are you", and feelings (she asks kindly first; nobody answers for 15 s: are you okay?). usage: python3 test/weather_ui.py [dark|light]. Made-up people, pretend weather, no network."""
import subprocess, sys, time, pathlib, json, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; LOOK = sys.argv[1] if len(sys.argv) > 1 else 'dark'; P = '9177'; OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(['node', 'test/dev_server.mjs', P], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5); bad = []; sent = []; reply = {}
def ok(n, good, note=''):
    print('ok  ' if good else 'BAD ', n, note if not good else ''); bad.extend([] if good else [n])
WX = {'how is the weather today': ['', 0], 'thank you how is the weather today outside': ['', 0], 'what is the weather': ['', 0], 'is it hot outside': ['', 0], 'will it rain tomorrow': ['rain', 1], 'do I need a jacket tonight': ['jacket', 0], 'how is the weather in Dubai tomorrow morning': ['', 1], 'is it going to be hot tomorrow': ['', 1], 'weather in RAK': ['', 0]}
NOWX = ['plan a trip if the weather is nice', 'tell mom the weather is nice', 'is the park open when it rains', 'my son is hot', 'I am cold', 'buy an umbrella', 'remind me to take a jacket tomorrow at 7 am', 'what is the plan tomorrow', 'open settings']
CLOCK = {'what time is it': 'T', 'what time is it now and what day': 'TD', "what's the time": 'T', 'what day is it today': 'D', 'what is the date': 'D', 'hi himma what time is it please': 'T', 'what day is it': 'D'}
NOCLOCK = ['what time is my therapy', 'what time does the mall open', 'what day is my appointment', 'when is the next holiday', 'remind me what time to leave', 'what time is it in the plan for tomorrow']
WHO = ['who are you', 'what are you', 'tell me about yourself', 'what is your name', 'are you a robot', 'what is Himma']
FEEL = {'I feel sad and I feel scared': ('me', 'scared', ''), "I'm scared": ('me', 'scared', ''), 'I am scared of the dark': ('me', 'scared', 'dark'), 'my son is scared': ('he', 'scared', ''), 'he is afraid of the noise': ('he', 'scared', 'noise'), 'I feel lonely': ('me', 'sad', 'alone'), 'she is crying': ('she', 'sad', ''), 'I am so stressed': ('me', 'stressed', ''), 'I am scared a man is following me': ('me', 'scared', 'person')}
NOFEEL = ["I want to die and I'm sad", 'I am not scared', 'tell mom I am sad', 'my son is having a panic attack', "I am scared I can't breathe", "I'm afraid I will be late", 'what is a sad movie', 'I am panicking', 'I am good at games', "I'm sad and I want to hurt myself"]
TIMES = {'Go at 07:00.': 'Go at 7:00 in the morning.', "It's 23:38 now.": "It's 11:38 at night now.", 'From 12:00 to 15:30': 'From 12 noon to 3:30 in the afternoon', 'at 9:00 AM': 'at 9:00 AM', 'at 09:00 AM': 'at 09:00 AM', 'at 19:05, then home': 'at 7:05 in the evening, then home', '10:30 in the morning': '10:30 in the morning', 'on 2026-12-30T19:00': 'on 2026-12-30T19:00', 'ratio 1:20': 'ratio 1:20'}
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=swiftshader'])
        def page(w=390, hgt=844, size=1, voice=False):
            c = b.new_context(viewport={'width': w, 'height': hgt}, timezone_id='Asia/Dubai', is_mobile=True, has_touch=True); p = c.new_page(); p.on('pageerror', lambda e: ok('no error', False, str(e)[:300]))
            def agent(r):
                if r.request.method == 'GET': return r.fulfill(json={'ok': True, 'hasKey': True, 'service': 'himma-agent'})
                sent.append(json.loads(r.request.post_data)); r.fulfill(json={'ok': True, 'message': 'OK.', 'actions': [], **reply})
            p.route('**/api/agent', agent); p.goto(f'http://127.0.0.1:{P}/index.html'); p.wait_for_function("typeof Weather!=='undefined'")
            p.evaluate("([l,z])=>{Demo.load();const s=State.get();Object.assign(s.settings,{lang:'en',theme:l,textSize:z,nowCard:false,brief:false,aiConsent:true,liveVoice:false});s.person.emirate='Abu Dhabi';s.contacts=[{id:'a',name:'Mona',phone:'+971500000001',relation:'Mom'}];s.user.name='Sam';s.chat=[];State.saveNow()}", [LOOK, size]); p.reload(); p.wait_for_function("typeof Weather!=='undefined'"); p.wait_for_timeout(500); return p
        say = lambda p, x, w=900: (p.evaluate('x=>{Chat.ask(x)}', x), p.wait_for_timeout(w)); last = lambda p: p.evaluate("()=>{const m=State.get().chat.at(-1);return [m.text,m.q||'',m.feel||'',!!m.wx]}")
        p = page()
        for x, (yes, d) in WX.items(): r = p.evaluate("x=>{const r=Weather.hear(x);return r&&[r.yes,dayDiff(todayKey(),r.date),r.em,r.part]}", x); ok(f'weather: {x}', r and r[0] == yes and abs(r[1]) == d and r[2] == {'in Dubai': 'Dubai', 'in RAK': 'Ras Al Khaimah'}.get(next((k for k in ('in Dubai', 'in RAK') if k in x), ''), 'Abu Dhabi'), str(r))
        for x in NOWX: ok(f'not weather: {x}', p.evaluate("x=>Weather.hear(x)", x) is None)
        for x, k in CLOCK.items(): r = p.evaluate("x=>Basics.clock(x)", x); ok(f'clock: {x}', bool(re.search(r'(in the (morning|afternoon|evening)|at night|noon|midnight)\.', r)) == ('T' in k) and ('Today is' in r) == ('D' in k), r)
        for x in NOCLOCK: ok(f'not clock: {x}', p.evaluate("x=>Basics.clock(x)", x) == '', p.evaluate("x=>Basics.clock(x)", x))
        for x in WHO: ok(f'who: {x}', p.evaluate("x=>Basics.who(x)", x))
        for x, (w, f, y) in FEEL.items(): r = p.evaluate("x=>Feel.hear(x)", x); ok(f'feeling: {x}', r and (r['who'], r['w'], r['why']) == (w, f, y), str(r))
        for x in NOFEEL: ok(f'not here: {x}', p.evaluate("x=>Feel.hear(x)", x) is None, str(p.evaluate("x=>Feel.hear(x)", x)))
        for a, c in TIMES.items(): r = p.evaluate("x=>Easier.text(x)", a); ok(f'easy time: {a}', r == c, r)
        n = len(sent); say(p, 'thank you how is the weather today outside', 1500); r = last(p); ok('the weather is answered', r[0].startswith('You’re welcome! It’s about ') and 'Abu Dhabi' in r[0] and r[3], str(r)); ok('without the AI', len(sent) == n); p.screenshot(path=str(OUT / f'wx-now-{LOOK}.png'))
        say(p, 'will it rain tomorrow', 1200); ok('rain tomorrow: yes', last(p)[0].startswith('Yes, it can rain'), last(p)[0]); p.screenshot(path=str(OUT / f'wx-tomorrow-{LOOK}.png')); say(p, 'what time is it now and what day', 600); r = last(p)[0]; ok('time and day, nothing else', r.count('.') == 2 and 'Today is' in r, r); say(p, 'who are you', 600); ok('she tells more', 'call your family' in last(p)[0] and p.is_visible('.whoall')); p.screenshot(path=str(OUT / f'wx-who-{LOOK}.png'))
        reply.update(message='It is 23:38 now. Therapy is at 07:00.', choices=['At 07:00', 'Later']); say(p, 'hm what about therapy', 2500); r = p.evaluate("()=>{const m=State.get().chat.at(-1);return [m.text,m.choices]}"); ok('the AI may write 23:38, the person never sees it', r[0] == 'It is 11:38 at night now. Therapy is at 7:00 in the morning.' and r[1][0] == 'At 7:00 AM', str(r)); c = sent[-1]['context']; ok('the AI knows the weather, calls and alarms', c['weather']['city'] == 'Abu Dhabi' and any(d['id'] == 'call-people' for d in c['does']) and any('alarm' in d['say'].lower() for d in c['can'])); ok('no phone number and no medical word', '+971' not in json.dumps(sent) and 'llerg' not in json.dumps(c.get('person'))); reply.clear()
        # feelings
        n = len(sent); say(p, 'I feel sad and I feel scared', 900); x = p.inner_text('#chat .msg:last-child'); ok('kind question, no emergency number', 'What is wrong?' in x and '99' not in x, x); ok('eight pictures', p.locator('.feg button').count() == 8); p.screenshot(path=str(OUT / f'fe-ask-{LOOK}.png')); p.click('[data-k=dark]'); p.wait_for_timeout(500); ok('the dark: soft light', p.is_visible('[data-act=fe-light]')); p.click('[data-act=fe-light]'); p.wait_for_timeout(300); ok('light', p.is_visible('#feLight')); p.click('#feLight'); p.click('[data-act=fe-better]'); p.wait_for_timeout(500); ok('nothing is kept', p.evaluate("()=>!State.get().chat.some(m=>m.care==='calm'&&m.feel!=='end')"))
        say(p, 'I am scared a man is following me', 700); ok('a person: is it safe?', 'safe' in last(p)[1]); say(p, 'no', 700); ok('not safe: family and 999', p.get_attribute('.fesos', 'href') == 'tel:999' and p.is_visible('.fe [data-act=do-family]')); say(p, 'I feel sad', 700); p.evaluate("()=>{const o=Date.now;let k=0;Date.now=()=>o()+k;window.jump=()=>{k+=15500}}"); p.wait_for_timeout(600); p.evaluate('jump()'); p.wait_for_timeout(900); ok('15 s: are you okay?', last(p)[2] == 'ok' and p.locator('.fesos').count() == 2, str(last(p))); p.screenshot(path=str(OUT / f'fe-okay-{LOOK}.png')); say(p, "I'm okay", 600); ok('okay', last(p)[2] == 'end'); ok('no feeling went to the AI', len(sent) == n)
        say(p, "I don't want to live anymore", 700); ok('not wanting to live: the caring answer', p.evaluate("()=>!State.get().chat.at(-1).feel&&/matter|alone/.test(State.get().chat.at(-1).text)"), str(last(p))); say(p, "my son can't breathe", 700); ok('danger: at once', p.evaluate("()=>document.querySelector('#ecard').classList.contains('show')"))
        p = page(320, 568, 3)
        for x, k in (('how is the weather', 'wx'), ('I feel scared', 'fe'), ('who are you', 'who')): say(p, x, 1300); o = p.evaluate("()=>[...document.querySelectorAll('#s-ask .msg:last-child *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length+(document.documentElement.scrollWidth>innerWidth+1)"); ok('320 px, big letters: ' + x, o == 0, str(o)); p.screenshot(path=str(OUT / f'wx-320-{k}-{LOOK}.png'))
        # A side answer appears just above the still-open question about feeling scared.
        p.context.set_offline(True); p.evaluate("()=>{Weather.fresh=()=>null}"); say(p, 'how is the weather in Fujairah', 1200)
        side = p.evaluate("()=>State.get().chat.at(-2)?.text || ''")
        visible = p.locator('#chat .msg.bot:visible, #toast.show').all_inner_texts()
        ok('offline: honest', 'can’t get the weather' in side and any(side in x for x in visible), side)
        ok('feeling question stays open', p.evaluate("()=>Feel.live()?.q === 'What is making you scared?'") and last(p)[2] == 'ask', str(last(p))); b.close()
finally: srv.kill()
print('ALL OK' if not bad else f'{len(bad)} BAD', bad); sys.exit(1 if bad else 0)
