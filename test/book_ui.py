"""\"Use my phone contacts\" (book.js) with a pretend Android bridge: the switch and the permission, the one question, one / more / not sure, two numbers, "Who is your mom?", short numbers, messages,
the search box, a locked phone, an old app, the website, and that nothing of the phone book is saved or sent.
usage: python3 test/book_ui.py [dark|light]. Made-up people and numbers only. No network, no real contact list, call or message."""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; LOOK = sys.argv[1] if len(sys.argv) > 1 else 'dark'; P = '9683'; OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(['node', 'test/dev_server.mjs', P], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5); bad = []; sent = []
def ok(n, good, note=''):
    print('ok  ' if good else 'BAD ', n, note if not good else ''); bad.extend([] if good else [n])
OLD = """document.addEventListener('DOMContentLoaded', () => { Recorded.find = () => null; }); window.__calls = []; const rec = n => (...a) => { window.__calls.push([n, ...a]); };
window.HimmaAndroid = { speak: rec('speak'), stopSpeaking: rec('stopSpeaking'), listen: rec('listen'), stopListening: rec('stopListening'), beep: rec('beep'), endConversation: rec('endConversation'), wakeStatus: () => '{}', canOverlay: () => false, batteryOk: () => true, micAllowed: () => true, version: () => '2.1.9', isLocked: () => !!window.__locked,
  callState: () => 'ok', askCall: rec('askCall'), call: (n, s) => { window.__calls.push(['call', n, s]); return s ? 'call' : 'dial'; }, pickContact: rec('pickContact'), appSettings: rec('appSettings') };"""
# the pretend phone book follows Book.kt: whole words, the beginning of a name, or the same sound; at most 8 people
NEW = OLD + """window.__book = 'ask'; window.__list = %s; Object.assign(window.HimmaAndroid, { bookState: () => window.__book, askBook: rec('askBook'), bookFind: (words, whole, id) => { window.__calls.push(['bookFind', words, whole]);
  const N = x => Book.norm(x), S = x => Call.sound(x), fit = (n, q) => n === q ? 7 : ` ${n} `.includes(` ${q} `) ? 6 : whole ? 0 : q.split(' ').every(w => n.split(' ').some(a => a.startsWith(w))) ? 5 : q.split(' ').every(w => n.split(' ').some(a => S(a) === S(w))) ? 4 : 0;
  const by = {}; window.__list.forEach(x => { const s = Math.max(...words.split('|').map(q => fit(N(x.n), N(q)))); if (s) (by[x.i] = by[x.i] || { s, l: [] }).l.push(x); });
  const l = window.__locked || window.__book !== 'ok' ? [] : Object.values(by).sort((a, b) => b.s - a.s).slice(0, 8).flatMap(x => x.l); if (!window.__dead) setTimeout(() => HimmaNative.onBook(id, l), 30); } });"""
B = lambda i, n, p, t='Mobile': dict(i=str(i), n=n, p=p, t=t)
BOOK = [B(1, 'John Test', '050 000 0101'), B(2, 'Mona Test', '050 000 0102'), B(3, 'Omar One', '0500000103'), B(3, 'Omar One', '02 000 0104', 'Work'), B(3, 'Omar One', '+971 50 000 0103'), B(4, 'Sara Blue', '0500000105'), B(5, 'Sara Green', '0500000106'), B(6, 'Night Desk Test', '998', 'Main'), B(7, 'Shamma Test', '0500000107'),
        B(8, 'Ate Maria Test', '0500000108'), B(9, 'Dr. Adam Test', '0500000109'), B(10, 'Dr. Eva Test', '0500000110'), B(11, 'Test Clinic', '02 000 0111', 'Work')] + [B(20 + i, f'Ali Test{chr(65 + i)}', f'05000002{i:02d}') for i in range(8)]
PEOPLE = [dict(id='c1', name='Huda Demo', phone='0500000001', relation='Friend'), dict(id='c2', name='Jon Demo', phone='0500000002', relation='Dad')]
say = lambda p, x, w=650: (p.evaluate('x=>{Chat.ask(x)}', x), p.wait_for_timeout(w))
last = lambda p: p.evaluate("(()=>{const m=State.get().chat.at(-1);return {...m}})()")
def confirm_call(p):
    # Choosing a person, including by typing, requires a separate clear yes.
    assert p.evaluate("Chat.waiting()?.q.a.type === 'call' && !Soon.cur"), last(p)
    say(p, 'yes', 300)

calls = lambda p, n: [c for c in p.evaluate('window.__calls') if c[0] == n]
def stop(p):
    try:
        # Use a real touch on the rendered button during the three-second countdown.
        hit = p.evaluate('''() => {const b = document.querySelector('.klcall.live .klstop');
            const r = b.getBoundingClientRect(), x = r.left + r.width/2, y = r.top + r.height/2;
            return b.contains(document.elementFromPoint(x,y)) ? [x,y] : null;}''')
        assert hit, 'STOP is covered'
        p.touchscreen.tap(*hit)
        p.wait_for_function('!Soon.cur', timeout=2000)
        ok('STOP cancelled the call', 'did not call' in last(p)['text'])
    except Exception: ok('STOP was there', False, str(last(p))[:300] + ' tab ' + p.evaluate('UI.tab'))
    p.wait_for_timeout(120)
disk = lambda p: p.evaluate("()=>{State.saveNow();return localStorage.getItem('himma.v1')+JSON.stringify(State.get())}")
people = lambda p: (p.evaluate("()=>{UI.go('family');Easy.open('people')}"), p.wait_for_timeout(400))
NAMES = ['John Test', 'Omar One', 'Sara Blue', 'Sara Green', 'Shamma Test', 'Ali TestA', '0000101', '000 0101', '0000103', '000 0103', '0000105', '0000107', '0000200']
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        def page(bridge=None, w=390, hgt=844, size=1, book=BOOK, on=None, contrast=False, people=PEOPLE, pick=False):
            c = b.new_context(viewport={'width': w, 'height': hgt}, timezone_id='Asia/Dubai', user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36', is_mobile=True, has_touch=True); p = c.new_page(); p.set_default_timeout(8000); p.on('pageerror', lambda e: ok('no error', False, str(e)[:300]))
            if bridge: p.add_init_script(bridge % json.dumps(book) if '%s' in bridge else bridge)
            if on: p.add_init_script("window.__book='ok'")
            p.add_init_script("Object.defineProperty(navigator,'contacts',{configurable:true,value:%s});" % ("{select:async(...a)=>{window.__pick=a;return []}}" if pick else 'undefined'))
            def agent(r):
                if r.request.method == 'GET': return r.fulfill(json={'ok': True, 'hasKey': True, 'service': 'himma-agent'})
                sent.append(r.request.post_data); r.fulfill(json={'ok': True, 'message': 'OK.', 'actions': []})
            p.route(lambda u: not u.startswith('http://127.0.0.1'), lambda r: r.abort()); p.route('**/api/**', lambda r: r.abort()); p.route('**/api/agent', agent); p.goto(f'http://127.0.0.1:{P}/index.html'); p.wait_for_function("typeof Book!=='undefined'")
            p.evaluate("([l,z,q,k,o])=>{Demo.load();const S=State.get().settings;Object.assign(S,{lang:'en',theme:l,textSize:z,contrast:k,nowCard:false,brief:false,aiConsent:true,liveVoice:false,callSelf:true});if(o!==null)S.phoneBook=o;State.get().contacts=q;State.get().chat=[];State.saveNow()}", [LOOK, size, people, contrast, on]); p.reload(); p.wait_for_function("typeof Book!=='undefined'"); p.wait_for_timeout(500); p.evaluate("()=>{window.__open=[];Msg.open=u=>window.__open.push(u)}"); return p
        shot = lambda p, n: p.screenshot(path=str(OUT / f'book-{n}-{LOOK}.png'))

        # ---- never used: she asks one time
        p = page(NEW); say(p, 'Call Shamma'); m = last(p); ok('asks one time', m['text'] == 'I don’t know Shamma yet. Shall I look in your phone contacts?' and m['choices'] == ['Yes', 'No, add by hand'] and not calls(p, 'bookFind'), str(m)); shot(p, 'ask')
        p.click('#chat .choice >> nth=0'); p.wait_for_timeout(300); ok('then Android asks', len(calls(p, 'askBook')) == 1 and last(p)['text'] == 'Please tap Allow.'); p.evaluate("()=>{window.__book='ok';HimmaNative.onBookPermission(true)}"); p.wait_for_timeout(500); confirm_call(p)
        ok('one person: the card with 3, 2, 1 and STOP', p.is_visible('.klcall.live .klstop') and p.inner_text('.klcall.live .klname') == 'Shamma Test' and p.evaluate("State.get().settings.phoneBook") is True); shot(p, 'count'); p.wait_for_timeout(3300); ok('and the call', calls(p, 'call') == [['call', '0500000107', True]], str(calls(p, 'call')))
        k = lambda: len(calls(p, 'call')); n = k()
        d = disk(p); ok('nothing of it is saved', not any(x in d for x in NAMES), str([x for x in NAMES if x in d])); ok('and on the screen it is still there', 'Shamma Test' in p.inner_text('#chat')); p.reload(); p.wait_for_function("typeof Book!=='undefined'"); p.wait_for_timeout(500); p.evaluate("()=>{window.__book='ok';UI.go('ask')}"); ok('after a restart the chat has no name', 'someone in your phone contacts' in json.dumps(p.evaluate("State.get().chat")) and 'Shamma Test' not in json.dumps(p.evaluate("State.get().chat")))
        # No, and Android says no
        p.context.close(); p = page(NEW); say(p, 'Call Omar'); p.click('#chat .choice >> nth=1'); p.wait_for_timeout(900); ok('No: add by hand, the name is there', p.input_value('#cName') == 'Omar' and p.evaluate("State.get().settings.phoneBook") is False); shot(p, 'byhand'); p.evaluate('UI.closeSheet()'); p.wait_for_timeout(300); say(p, 'Call Omar'); ok('she does not ask again', last(p)['text'] == 'I do not know Omar yet.' and not calls(p, 'bookFind') and not calls(p, 'askBook'))
        people(p); ok('the switch is off, no search box', p.get_attribute('[data-act=bk-tog]', 'aria-checked') == 'false' and p.locator('#bkQ').count() == 0); ok('the switch is at the top', p.evaluate("document.querySelector('#s-family .ezsub').children[1].classList.contains('bkcard')")); shot(p, 'off'); p.click('[data-act=bk-tog]'); p.evaluate("HimmaNative.onBookPermission(false)"); p.wait_for_timeout(200)
        ok('not allowed: stays off, one sentence, one button', p.get_attribute('[data-act=bk-tog]', 'aria-checked') == 'false' and 'did not allow it' in p.inner_text('.bkcard')); shot(p, 'denied'); p.click('[data-act=bk-set]'); ok('opens the phone settings', len(calls(p, 'appSettings')) == 1)
        p.evaluate("()=>{window.__book='ok';HimmaNative.onResume(false)}"); p.wait_for_timeout(300); ok('allowed there: on by itself', p.get_attribute('[data-act=bk-tog]', 'aria-checked') == 'true' and p.is_visible('#bkQ')); shot(p, 'on')

        # ---- the search box
        p.locator('#bkQ').press_sequentially('sa', delay=40); p.wait_for_timeout(400); ok('typing shows the people', [x.split('\n')[0] for x in p.locator('.bklist .btn').all_inner_texts()] == ['Sara Blue', 'Sara Green'], str(p.locator('.bklist .btn').all_inner_texts())); shot(p, 'search'); p.fill('#bkQ', 'ali'); p.wait_for_timeout(400); ok('at most 8', p.locator('.bklist .btn').count() == 8); p.fill('#bkQ', 'zzz'); p.wait_for_timeout(400); ok('nobody', 'Nobody' in p.inner_text('#bkRes')); p.fill('#bkQ', ''); p.wait_for_timeout(300); ok('empty again', p.inner_text('#bkRes') == '')
        p.fill('#bkQ', 'john'); p.wait_for_timeout(400); p.click('.bklist .btn >> nth=0'); p.wait_for_timeout(500); confirm_call(p); ok('a tap = the call card', p.is_visible('.klcall.live') and 'John Test' in p.inner_text('.klcall.live')); stop(p); ok('stopped', 'did not call' in last(p)['text'] and not calls(p, 'call')); people(p); ok('the search is empty when the page opens again', p.input_value('#bkQ') == '')
        p.click('[data-act=bk-tog]'); p.wait_for_timeout(200); ok('off again', p.evaluate("State.get().settings.phoneBook") is False and p.locator('#bkQ').count() == 0); p.context.close()

        # ---- switched on: the names
        p = page(NEW, on=True); n = 0
        say(p, 'Call Huda'); confirm_call(p); ok('People first: no search', p.is_visible('.klcall.live') and not calls(p, 'bookFind')); stop(p)
        say(p, 'call John'); ok('People only sounds alike (Jon), the phone has John: which one?', last(p)['text'] == 'Which one?' and len(last(p)['call']['ids']) == 2 and not p.locator('.klcall.live').count(), str(last(p))); shot(p, 'both'); say(p, 'John Test'); confirm_call(p); ok('the full name answers it', p.is_visible('.klcall.live') and 'John Test' in p.inner_text('.klcall.live')); stop(p)
        say(p, 'Call Sara'); ok('two people: two big buttons', last(p)['text'] == 'Which one?' and p.locator('.klpeople').last.locator('button').count() == 2); shot(p, 'which'); say(p, 'the second one'); confirm_call(p); ok('the second one', 'Sara Green' in p.inner_text('.klcall.live')); stop(p); say(p, 'Call Sara'); p.locator('.klpeople').last.locator('button').first.click(); p.wait_for_timeout(300); confirm_call(p); ok('a tap', 'Sara Blue' in p.inner_text('.klcall.live')); stop(p)
        say(p, 'Call Ali'); ok('many: 6 buttons and "the full name"', 'full name' in last(p)['text'] and p.locator('.klpeople').last.locator('button').count() == 6); shot(p, 'many'); say(p, 'Ali TestG'); confirm_call(p); ok('the full name finds one who was not on a button', p.is_visible('.klcall.live') and p.inner_text('.klcall.live .klname') == 'Ali TestG', str(last(p))); stop(p)
        say(p, 'Call Omar'); ok('two numbers: asks, Mobile first, no double', last(p)['text'] == 'Which number of Omar One?' and [x.split('\n')[0] for x in p.locator('.klpeople').last.locator('button').all_inner_texts()] == ['Mobile', 'Work']); shot(p, 'numbers'); say(p, 'work'); confirm_call(p); p.wait_for_timeout(3200); ok('"work"', calls(p, 'call') == [['call', '020000104', True]], str(calls(p, 'call'))); n = len(calls(p, 'call'))
        say(p, 'Call Shema'); ok('only sounds alike: asks before any countdown', last(p)['text'] == 'Do you mean Shamma Test?' and not p.locator('.klcall.live').count()); shot(p, 'mean'); say(p, 'yes'); confirm_call(p); ok('yes', p.is_visible('.klcall.live')); stop(p); say(p, 'Call Shema'); p.click('#chat .choice >> nth=1'); p.wait_for_timeout(500); ok('no: the full name', 'full name' in last(p)['text'] and not p.locator('.klcall.live').count()); say(p, 'Omar One'); ok('a name alone answers it', last(p)['text'] == 'Which number of Omar One?', str(last(p)))
        say(p, 'Call the night desk test', 3900); ok('a short number is only a button', len(calls(p, 'call')) == n and p.get_attribute('a.klsos >> nth=-1', 'href') == 'tel:998' and not p.locator('.klcall.live').count()); shot(p, 'sos')
        say(p, 'Call Zorro'); ok('nobody: says so', last(p)['text'] == 'I cannot find Zorro in your phone contacts.' and p.locator('[data-act=kl-type]').count() > 0); shot(p, 'nobody'); say(p, 'Call the clinic'); confirm_call(p); ok('the clinic is in the phone', 'Test Clinic' in p.inner_text('.klcall.live')); stop(p)
        say(p, 'Call my doctor'); ok('two doctors: she asks', last(p)['text'] == 'Do you mean one of these?' and len(last(p)['call']['ids']) == 2); say(p, 'Call Doctor Eva'); confirm_call(p); ok('Doctor Eva = Dr. Eva', 'Dr. Eva Test' in p.inner_text('.klcall.live')); stop(p); say(p, 'Call my sister'); ok('Ate Maria: she asks', last(p)['text'] == 'Do you mean Ate Maria Test?'); say(p, 'no')
        say(p, 'Call the pharmacy', 1500); ok('not in the phone: as before', last(p).get('call') is None or 'pharmacy' in last(p)['text'].lower(), str(last(p)))
        sent.clear()   # the sentence about the pharmacy went to the AI, as before

        # ---- Call my mom
        c0 = p.evaluate("State.get().contacts.length"); say(p, 'Call my mom'); ok('Who is your mom?', last(p)['text'] == 'Who is your mom? Say the name, or search.' and p.locator('[data-act=bk-search]').last.is_visible()); shot(p, 'mom'); say(p, 'it is Mona Test'); m = last(p); ok('saved, said, awaiting consent', 'I saved it in People' in m['text'] and 'Call Mona Test' in m['say'], str(m)); shot(p, 'momsaved'); confirm_call(p); ok('only now calling', p.is_visible('.klcall.live')); stop(p)
        r = p.evaluate("State.get().contacts.at(-1)"); ok('only this one person is in People', p.evaluate("State.get().contacts.length") == c0 + 1 and r['name'] == 'Mona Test' and r['relation'] == 'Mom' and r['em'] is False, str(r)); f = len(calls(p, 'bookFind')); say(p, 'Call my mom'); confirm_call(p); ok('next time she knows', p.is_visible('.klcall.live') and len(calls(p, 'bookFind')) == f); stop(p)
        say(p, 'Call my brother'); p.locator('[data-act=bk-search]').last.click(); p.wait_for_timeout(400); p.fill('#sheetBody #bkQ', 'omar'); p.wait_for_timeout(400); shot(p, 'who-search'); p.click('#sheetBody .bklist .btn'); p.wait_for_timeout(700); ok('found with the box: which number', last(p)['call']['st'] == 'nums'); p.locator('[data-act=bk-num]').last.click(); p.wait_for_timeout(400); r = p.evaluate("State.get().contacts.at(-1)"); confirm_call(p); ok('the brother with this number', r['relation'] == 'Brother' and r['phone'] == '02 000 0104' and p.is_visible('.klcall.live'), str(r)); stop(p)
        say(p, 'Call my wife'); say(p, 'Quentin'); ok('not found: asks again, nothing saved', 'cannot find Quentin' in last(p)['text'] and last(p)['call']['st'] == 'who' and p.evaluate("State.get().contacts.length") == c0 + 2, str(last(p))); say(p, 'never mind'); ok('never mind', last(p)['text'] == 'OK. I did not call.')
        say(p, 'Call my wife'); say(p, 'Open the talk board', 1200); ok('another wish is not a name', p.evaluate("Board.isOpen()")); p.evaluate("Board.close()")
        p.evaluate("window.__list.push({i:'50',n:'Mama ❤️',p:'0500000150',t:'Mobile'},{i:'51',n:'أبي',p:'0500000151',t:'Mobile'})"); p.evaluate("()=>{State.get().contacts=[];State.save();UI.go('ask')}"); say(p, 'Call my mom'); confirm_call(p); ok('Mama in the phone', p.is_visible('.klcall.live') and 'Mama' in p.inner_text('.klcall.live') and p.evaluate("State.get().contacts.length") == 0); stop(p); say(p, 'call dad'); ok('أبي in the phone: new names work at once', p.is_visible('.klcall.live') and 'أبي' in p.inner_text('.klcall.live')); stop(p)

        # ---- messages
        say(p, 'Tell John I am late'); ok('no automatic opening', not p.evaluate('window.__open') and 'Shall I send it' in last(p)['say']); say(p, 'yes'); m = last(p); ok('Tell John I am late: WhatsApp opens for John, as for People', m['text'].startswith('Opening WhatsApp for John Test') and m['drafts'][0]['text'] == 'I am late' and p.evaluate('window.__open') == ['https://wa.me/971500000101?text=I%20am%20late'], str(m)); shot(p, 'message'); d = disk(p); ok('the message is not saved with the name', not any(x in d for x in NAMES), str([x for x in NAMES if x in d])); ok('the button too', 'wa.me/971500000101' in (p.locator('.dfb.wa').last.get_attribute('href') or ''))
        say(p, 'Tell Shema I am late'); m = last(p); ok('only sounds alike: asks first', m['text'] == 'Your message to Shamma Test:' and 'Shall I send it to Shamma Test?' in m['tail'] and len(p.evaluate('window.__open')) == 1, str(m)); shot(p, 'message-ask'); say(p, 'yes'); ok('yes: WhatsApp', '971500000107' in p.evaluate('window.__open.at(-1)'))
        say(p, 'Send a message to Sara saying hello'); ok('two people: which one', last(p)['text'] == 'Which one?' and last(p)['choices'][:2] == ['Sara Blue', 'Sara Green'], str(last(p))); p.click('#chat .choice >> nth=1'); p.wait_for_timeout(500); ok('Sara Green', 'Sara Green' in last(p)['text'], str(last(p))); say(p, 'cancel') if last(p).get('tail') else None
        say(p, 'Send a message'); say(p, 'Omar'); ok('asked who, then what', 'say to Omar One' in last(p)['text'], str(last(p))); say(p, 'I am at the door'); ok('only the mobile number', last(p)['drafts'][0]['text'] == 'I am at the door'); say(p, 'yes'); ok('WhatsApp for Omar', '971500000103' in p.evaluate('window.__open.at(-1)')); say(p, 'Tell my mom I am late'); say(p, 'yes'); ok('Tell my mom', last(p)['text'].startswith('Opening WhatsApp for Mama'), str(last(p)))
        ok('no name and no number went to the AI', not sent, str(sent)[:300]); f = len(calls(p, 'bookFind')); say(p, 'Tell me a joke', 900); ok('"tell me" is no name', len(calls(p, 'bookFind')) == f); d = disk(p); ok('still nothing saved', not any(x in d for x in NAMES), str([x for x in NAMES if x in d])); c = p.evaluate("JSON.stringify([Agent.context(),Chat.history()])"); ok('nothing for the AI', not any(x in c for x in NAMES))

        # ---- by voice, hands-free
        p.evaluate("()=>{window.__calls=[];UI.go('ask');Hands.start()}"); p.wait_for_timeout(200); p.evaluate("HimmaNative.onHeard('Call John')"); p.wait_for_function("window.__calls.some(c=>c[0]==='speak'&&/Call John Test/.test(c[1]))"); s = calls(p, 'speak')[-1]; ok('she says it with the voice of the phone', s[1].startswith('Call John Test') and '?' in s[1] and not calls(p,'call')); p.evaluate("id=>{HimmaNative.onSpeakStart(id);HimmaNative.onSpeakDone(id)}", s[3]); p.wait_for_function("(()=>{const l=window.__calls.map(c=>c[0]);return l.lastIndexOf('listen')>l.lastIndexOf('speak')})()", timeout=9000); p.evaluate("HimmaNative.onPartial('stop')"); p.evaluate("HimmaNative.onHeard('stop')"); p.wait_for_timeout(3500); ok('"stop" by voice', not calls(p, 'call')); p.evaluate("Hands.stop()")
        # what is typed meanwhile stays; two sentences at once; a phone that does not answer
        p.evaluate("()=>{UI.go('ask');Chat.put('Call John');document.querySelector('#askInput').value='my own text'}"); p.wait_for_function("Chat.waiting()?.q.a.type === 'call'"); ok('typed text stays in the box', p.input_value('#askInput') == 'my own text' and not p.is_visible('.klcall.live')); p.click('#chat [data-act=chat-yes]'); p.wait_for_timeout(300); ok('tap yes without losing draft text', p.input_value('#askInput') == 'my own text' and p.is_visible('.klcall.live')); stop(p); p.fill('#askInput', '')
        p.evaluate("window.__dead=1"); say(p, 'Call Sara', 2900); ok('no answer from the phone: goes on', 'Sara' in last(p)['text'] and not p.locator('.klcall.live').count(), str(last(p))); p.evaluate("window.__dead=0")
        # ---- locked
        f = len(calls(p, 'bookFind')); p.evaluate("()=>{window.__locked=1;Lock.set(true)}"); say(p, 'Call John'); ok('locked: no search, no name', len(calls(p, 'bookFind')) == f and last(p)['text'] == 'Please unlock the phone first.'); say(p, 'Tell John I am late', 900); ok('locked: no message', len(calls(p, 'bookFind')) == f); p.evaluate("()=>{window.__locked=0;Lock.set(false)}"); people(p); p.fill('#bkQ', 'john'); p.wait_for_timeout(400); p.evaluate("Lock.set(true)"); ok('locking empties the search', p.evaluate("document.querySelector('#bkRes').textContent") == ''); p.evaluate("Lock.set(false)")
        p.evaluate("()=>{window.__book='ask';UI.go('ask')}"); say(p, 'Call Shamma'); ok('Android took it back: she asks again', last(p)['call']['st'] == 'book'); p.context.close()

        # ---- an old app and the website: as before
        p = page(OLD); people(p); ok('old app: no switch', p.locator('.bkcard').count() == 0); say(p, 'Call Omar'); ok('old app: as before', last(p)['text'] == 'I do not know Omar yet.'); p.context.close()
        p = page(pick=True, on=True); people(p); ok('website: no switch, the picker stays', p.locator('.bkcard').count() == 0 and p.is_visible('.kladd [data-act=kl-pick]')); p.click('.kladd [data-act=kl-pick]'); p.wait_for_timeout(200); ok('many at once', p.evaluate("window.__pick[1].multiple") is True); say(p, 'Call Omar'); ok('website: as before', last(p)['text'] == 'I do not know Omar yet.'); p.context.close()

        # ---- small phone, biggest letters, high contrast
        OUTSIDE = "s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent&&!e.matches('.toggle,.switch:has(.toggle),.sr')&&!e.closest('.msg:has(.klcall.live)>:is(span[id],.acts)')&&(e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible')).map(e=>e.className+':'+e.textContent.slice(0,20)).slice(0,5).concat(document.documentElement.scrollWidth>innerWidth+1?['page']:[])"
        LONG = BOOK + [B(60, 'Abdulrahmanalexander Verylongname', '+971 50 000 0160')]
        for hc in (False, True):
            p = page(NEW, w=320, hgt=640, size=3, contrast=hc, book=LONG, on=True); tag = 'hc' if hc else '320'
            for x, nm in (('Call my wife', 'who'), ('Call Omar', 'nums'), ('Call Shema', 'mean'), ('Call Ali', 'many'), ('Call Abdulrahmanalexander', 'long')): say(p, x, 800); o = p.evaluate(OUTSIDE, '#chat .msg:last-child *'); ok(f'{tag}: {x}', o == [], str(o)); shot(p, f'{tag}-{nm}')
            confirm_call(p); stop(p); people(p); p.fill('#bkQ', 'a'); p.wait_for_timeout(500); o = p.evaluate(OUTSIDE, '#s-family *'); ok(f'{tag}: people', o == [], str(o)); shot(p, f'{tag}-people'); p.evaluate("()=>{Book.set(false);Book.no=true;UI.render()}"); p.wait_for_timeout(200); o = p.evaluate(OUTSIDE, '#s-family *'); ok(f'{tag}: not allowed', o == [], str(o)); shot(p, f'{tag}-denied'); p.context.close()
        b.close()
finally: srv.kill()
print('ALL OK' if not bad else f'{len(bad)} BAD', bad); sys.exit(1 if bad else 0)
