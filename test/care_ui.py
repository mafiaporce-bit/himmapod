"""How long the medicine lasts, and calm help: what she understands, that nothing about the medicine leaves the phone, the reminders (Today, the card, the phone's plan), family sharing, the safety question first, the steps, breathing and the quiet screen.
usage: python3 test/care_ui.py [dark|light]. Made-up people and medicines only (Omar, DemoMedX), no network."""
import subprocess, sys, time, pathlib, datetime, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; LOOK = sys.argv[1] if len(sys.argv) > 1 else 'dark'; P = '9184'; OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(['node', 'test/dev_server.mjs', P], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5); bad = []; sent = []
def ok(n, good, note=''):
    print('ok  ' if good else 'BAD ', n, note if not good else ''); bad.extend([] if good else [n])
T0 = datetime.date(2026, 12, 30); day = lambda n: (T0 + datetime.timedelta(days=n)).isoformat()
MED = {"My son's medicine has 10 left": ('left', 10, None), 'We have 20 tablets of the medicine left': ('left', 20, None), 'The medicine is good for 10 days': ('left', None, 10), '10 days of medicine left': ('left', None, 10), 'We bought 30 new ones': ('more', 30, None), 'I refilled it': ('more', None, None), 'We have twenty five tablets left': ('left', 25, None), 'The medicine is finished': ('left', 0, 0), 'The medicine is running out': ('left', None, None), 'half a bottle of syrup left': ('left', None, None), 'the medicine will last until 9 January': ('left', 9, 10), 'enough medicine for two weeks': ('left', None, 14),
       'Do we still have medicine?': ('ask', None, None), 'How much medicine is left?': ('ask', None, None), 'When does the medicine run out?': ('ask', None, None), 'DemoMedX has 8 left': ('left', 8, None), 'The Demozol has 10 left': ('maybe', 10, None), 'Can I give him half so the medicine lasts longer?': ('dose', None, None)}
NOMED = ['the phone has 10 percent left', 'remind me to give the medicine at 9', 'he took his medicine', 'add ibuprofen to the medicines', 'he left his medicine at school', 'mark the medicine as done', 'move the medicine to 9', 'we have 10 days left until school', 'he has 2 tablets every morning', 'what is my plan today', 'find parking']
CALM = {'My son is having a panic attack': 'he', 'he is screaming, he cannot speak, what can I do?': 'he', 'She is very stressed': 'she', 'Omar is having a meltdown': 'they', 'make him calm': 'he', 'I am panicking': 'me', 'I feel stressed': 'me', "I can't calm down": 'me'}
NOCALM = ['I am scared', 'I feel sad', 'I want to die', 'she wants to hurt herself', 'I want to hurt myself, I am so stressed', 'I am not stressed', 'what is a panic attack', 'tell the teacher he had a meltdown', 'he often has meltdowns', 'my son is having a hard time', 'what calms my child']
DANGER = ['he is having a meltdown and hitting his head', 'he is hurting himself badly', 'his lips are blue', 'my son is having a seizure', 'he swallowed a battery', 'my daughter fainted']; NODANGER = ['he had a seizure last year', 'he swallowed his medicine', 'my son hit his head yesterday', 'he has a fit body']
VOICE = """()=>{
    window.said=[]; window.clips=[];
    const v=[{name:'Phone voice',lang:'en-US',localService:true}];
    window.SpeechSynthesisUtterance=function(t){this.text=t};
    Object.defineProperty(window,'speechSynthesis',{value:{
        getVoices(){return v}, cancel(){}, speaking:false, addEventListener(){},
        speak(u){said.push(u.text);console.error('Phone speech attempted');}
    }});
    document.addEventListener('DOMContentLoaded',()=>{
        const cue=Speech.cue;
        Speech.cue=function(kind,text){
            if(kind==='start' && Speech.audio?.src.startsWith('blob:')) clips.push(text);
            return cue.apply(this,arguments);
        };
    });
}"""
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--disable-webgl'])
        def page(w=390, hgt=844, size=1, hour=9, meds=1, motion='no-preference', **st):
            # Isolate each scenario, including any scheduled reminders and audio.
            for previous in b.contexts:
                previous.close()
            c = b.new_context(viewport={'width': w, 'height': hgt}, timezone_id='Asia/Dubai', reduced_motion=motion); c.clock.set_fixed_time(datetime.datetime(2026, 12, 30, hour - 4, 5, tzinfo=datetime.timezone.utc)); p = c.new_page(); p.on('pageerror', lambda e: ok('no error', False, str(e)[:300]))
            p.add_init_script('(' + VOICE + ')()')
            p.on('console', lambda m: ok('no phone speech', False) if m.text == 'Phone speech attempted' else None)
            def api(r):
                if r.request.method == 'GET': return r.fulfill(json={'ok': True, 'hasKey': True, 'service': 'himma-agent'} if 'agent' in r.request.url else {'ok': True, 'service': 'himma-voice', 'on': True, 'by': 'deepgram'} if 'voice' in r.request.url else {'ok': True})
                sent.append(r.request.post_data or ''); r.fulfill(json={'ok': True, 'message': 'OK.', 'actions': []})
            def guard(r):
                url = r.request.url
                if not url.startswith('http'): return r.continue_()
                if not url.startswith(f'http://127.0.0.1:{P}/'):
                    ok('no external requests', False)
                    return r.abort()
                if '/api/' in url: return api(r)
                if r.request.method != 'GET':
                    ok('no unmocked uploads', False)
                    return r.abort()
                return r.continue_()
            p.route('**/*', guard); p.goto(f'http://127.0.0.1:{P}/index.html'); p.wait_for_function("typeof Calm!=='undefined'")
            p.evaluate("""([l,z,meds,more])=>{Demo.load();const s=State.get();Object.assign(s.settings,{lang:'en',theme:l,textSize:z,nowCard:false,brief:false,aiConsent:true,liveVoice:true,liveVoiceV:2,keepTalking:false},more);s.chat=[];const all=[0,1,2,3,4,5,6],r=s.reminders.filter(x=>x.kind!=='medicine'&&x.time>'12'),M=(id,title,time)=>({id,title,kind:'medicine',time,once:false,days:all,date:'',who:'',notes:'',active:true,start:'2026-12-01'});
              s.reminders=[...r,...(meds>0?[M('m1','DemoMedX','08:00')]:[]),...(meds>1?[M('m2','DemoMedX','20:00'),M('m3','Demozol','09:00')]:[])];s.status={};State.saveNow()}""", [LOOK, size, meds, st]); p.reload(); p.wait_for_function("typeof Calm!=='undefined'"); p.wait_for_timeout(500); return p
        say = lambda p, x, w=450: (p.evaluate('x=>{Chat.ask(x)}', x), p.wait_for_timeout(w)); L = lambda p: p.evaluate('State.get().chat.at(-1)'); shot = lambda p, n: p.screenshot(path=str(OUT / f'care-{n}-{LOOK}.png')); tap = lambda p, s, w=350: (p.click(s), p.wait_for_timeout(w))
        def card():
            try: p.wait_for_function("document.querySelector('#ecard').classList.contains('show')", timeout=5000); return True
            except Exception: return False
        STICK = "()=>[...document.querySelectorAll('#s-ask .msg *,#calmv *,#s-today .cstd *,#nowcard *')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1)).length+(document.documentElement.scrollWidth>innerWidth+1)"; SMALL = "()=>[...document.querySelectorAll('#s-ask .msg.bot:last-child :is(button,a,summary),#calmv button,#s-today .cstd .btn,#nowcard.show button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent.trim()+' '+e.getBoundingClientRect().height)"
        p = page()
        # ---------- the words ----------
        for x, (k, n, d) in MED.items(): r = p.evaluate("x=>Stock.hear(Does.norm(x),x)", x); ok(f'medicine: {x}', r and (r['k'], r.get('n'), r.get('days')) == (k, n, d), str(r))
        for x in NOMED: r = p.evaluate("x=>Stock.hear(Does.norm(x),x)", x); ok(f'not about what is left: {x}', r is None, str(r))
        for x, w in CALM.items(): r = p.evaluate("x=>[Calm.hear(x)?.who,Calm.danger(x)]", x); ok(f'calm: {x}', r == [w, False], str(r))
        for x in NOCALM: r = p.evaluate("x=>Calm.hear(x)||Calm.danger(x)", x); ok(f'not calm help: {x}', not r, str(r))
        for x in DANGER: ok(f'danger: {x}', p.evaluate("x=>Calm.danger(x)", x))
        for x in NODANGER: ok(f'no danger now: {x}', not p.evaluate("x=>Calm.danger(x)", x))
        # ---------- a number of tablets: counted, asked, saved ----------
        say(p, "My son's medicine has 10 left"); m = L(p); ok('counts and asks', m['text'] == '10 left. One each time, once a day = about 10 days.' and m['q'] == 'Is that right?', m['text']); ok('nothing saved before the yes', not p.evaluate('Stock.all().length')); shot(p, 'count')
        tap(p, '#chat .choice >> text=Yes, save'); x = p.evaluate('State.get().medStock'); ok('saved after the yes', len(x) == 1 and x[0]['days'] == 10 and x[0]['from'] == day(0) and x[0]['end'] == day(10) and x[0]['rid'] == 'm1', str(x)); ok('reminds 5 and 3 days before and on the last day', p.evaluate('Stock.dues(Stock.all()[0])') == [day(5), day(7), day(10)]); shot(p, 'saved')
        say(p, 'Do we still have medicine?'); ok('tells the days and the date', 'about 10 days' in L(p)['text'] and '9 Jan' in L(p)['text'] and 'check the box' in L(p)['text'], L(p)['text'])
        say(p, 'We bought 30 new ones'); m = L(p); ok('new ones: with the days that are left', 'about 40 days' in m['text'] and m['cs']['days'] == 40, m['text']); say(p, 'no'); ok('No: asks for the days', L(p)['q'].startswith('How many days')); say(p, '20'); ok('takes a number', p.evaluate('Stock.left(Stock.all()[0])') == 20)
        tap(p, '[data-act=cs-undo]'); ok('Change it back', p.evaluate('Stock.left(Stock.all()[0])') == 10)
        say(p, 'The medicine is good for 2 weeks'); ok('days are days', p.evaluate('Stock.left(Stock.all()[0])') == 14)
        say(p, 'The medicine is running out'); ok('unclear: asks here', L(p)['q'] == 'How many days will it last?' and p.locator('#chat .choice').count() == 6); shot(p, 'days'); say(p, "I don't know"); ok('that is fine', 'tell me later' in L(p)['text']); say(p, 'The medicine is running out'); say(p, 'about a week'); ok('a week', p.evaluate('Stock.left(Stock.all()[0])') == 7)
        say(p, 'Can I give him half so the medicine lasts longer?'); ok('never a dose', 'Ask the doctor or the pharmacist' in L(p)['text'])
        say(p, 'The Demozol has 10 left'); ok('is it a medicine?', L(p)['q'] == 'Is this about a medicine?'); say(p, 'Yes'); ok('yes: goes on with the number', L(p)['text'].startswith('10 left'))
        # an open question of Himma does not let it through to the AI
        p.evaluate("()=>{Himma.offerPage('places',false)}"); p.wait_for_timeout(200); ok('a question is open', p.evaluate('!!Himma.pending')); say(p, 'The medicine has 9 left'); ok('still answered here', L(p)['text'].startswith('9 left'), str(L(p)))
        p.evaluate("()=>{State.get().chat.push({role:'me',text:'DemoMedX has 9 left'});return Agent.call({task:'chat',message:'DemoMedX has 9 left',history:[],context:{}})}"); ok('the last gate', p.evaluate("State.get().chat.at(-1).local"))
        everything = ' '.join(sent); ok('nothing about it went out', not any(w in everything.lower() for w in ('demomed', 'medicine has', '10 left', 'tablet', 'medstock', 'running out')), everything[:300]); ok('not in what the AI is told', 'medStock' not in p.evaluate('JSON.stringify(Agent.context())') and 'stk-' not in p.evaluate('JSON.stringify(Agent.context())'))
        # Private answers stay on screen even when live speech is enabled.
        k = len(sent)
        p.evaluate("()=>{clips.length=0;Chat.put('The medicine is good for 10 days',true)}")
        p.wait_for_timeout(900)
        ok('medicine answer remains visible', 'about 10 days' in p.inner_text('#chat').lower())
        ok('no audio for a private quantity', not p.evaluate('said.length || clips.length || Speech.speaking'))
        ok('no live speech for medicine', len(sent) == k)
        # ---------- several medicines, morning and evening ----------
        p = page(meds=2); say(p, 'We have 20 tablets of the medicine left'); ok('which medicine?', L(p)['choices'] == ['DemoMedX', 'Demozol'], str(L(p))); shot(p, 'which'); tap(p, '#chat .choice >> text=DemoMedX'); ok('two times a day', L(p)['text'] == '20 left. One each time, 2 times a day = about 10 days.', L(p)['text']); say(p, 'yes'); say(p, 'Demozol has 5 left'); ok('the name in the sentence is enough', L(p)['text'].startswith('5 left. One each time, once a day')); say(p, 'yes'); ok('five days: time to get more', 'time to get more' in L(p)['text']); say(p, 'How much medicine is left?'); ok('all of them', p.locator('.msg:last-child .cscard .csr').count() == 2); shot(p, 'many')
        p.evaluate("()=>{const s=State.get();s.reminders=s.reminders.filter(r=>r.id!=='m1');State.save()}"); ok('the evening one is still the same medicine', p.evaluate('Stock.all().length') == 2); p.evaluate("()=>{const s=State.get();s.reminders=s.reminders.filter(r=>r.id!=='m2');State.save()}"); ok('a medicine that is gone is not counted', p.evaluate('Stock.all().length') == 1)
        # ---------- no medicine in the plan ----------
        p = page(meds=0); say(p, 'The medicine has 10 left'); ok('no reminder: only the days', L(p)['q'] == 'How many days will it last?'); tap(p, '#chat .choice >> text=5 days'); ok('saved as "the medicine"', p.evaluate("[Stock.name(Stock.all()[0]),Stock.left(Stock.all()[0])]") == ['The medicine', 5]); say(p, 'Do we still have medicine?'); ok('buttons', p.locator('.msg:last-child .csb .btn').count() == 2 and 'Call the pharmacy' not in p.inner_text('.msg:last-child'))
        # ---------- the reminders ----------
        p = page(hour=10, nowCard=True); k = len(sent); p.evaluate("()=>{State.get().contacts.push({id:'ph',name:'Test Pharmacy',relation:'',phone:'+971500000009'});State.get().medStock=[{id:'s1',rid:'m1',name:'DemoMedX',days:20,from:addDays(todayKey(),-15),end:addDays(todayKey(),5),again:''}];State.saveNow();UI.go('today')}"); p.wait_for_timeout(300)
        ok('the card on Today', p.locator('#s-today .cstd').count() == 1 and 'About 5 days left' in p.inner_text('#s-today .cstd')); shot(p, 'today'); p.evaluate('Pro.mem().said={};Sched.on(todayKey()).filter(o=>o.r.id==="m1").forEach(o=>Sched.setStatus(o.occ,"done"));Pro.hide();Pro.tick()'); p.wait_for_timeout(700); ok('the reminder card at 10:00', p.is_visible('#nowcard.show .csb') and 'Time to get more medicine' in p.inner_text('#nowcard')); ok('the pharmacy, because it is in the contacts', p.get_attribute('#nowcard .csb a', 'href') == 'tel:+971500000009'); shot(p, 'card')
        ok('no phone or online speech for reminders', not p.evaluate('said.length') and len(sent) == k)
        ok('no private name in audio', all('DemoMed' not in text for text in p.evaluate('clips')))
        r = p.evaluate("Phone.plan()"); i = [x for x in r['items'] if x['id'].startswith('stk-')]; ok('the phone gets three notifications', [(x['date'], x['time']) for x in i] == [(day(0), '10:00'), (day(2), '10:00'), (day(5), '10:00')], str(i)); ok('without the name', 'DemoMed' not in json.dumps(i) and i[1]['body'].startswith('About 3 days left')); ok('in the right order', r['items'] == sorted(r['items'], key=lambda x: x['date'] + x['time'])); ok('an answer from the phone finds it', p.evaluate("id=>Phone.find(id)?.stock?.id", i[1]['id']) == 's1')
        tap(p, '#nowcard [data-act=cs-tom]'); ok('tomorrow: both cards go', not p.is_visible('#nowcard.show') and p.locator('#s-today .cstd').count() == 0); ok('and it comes tomorrow', p.evaluate('Stock.dues(Stock.all()[0])')[1] == day(1))
        p.context.clock.set_fixed_time(datetime.datetime(2026, 12, 31, 6, 5, tzinfo=datetime.timezone.utc)); p.evaluate("()=>{UI.go('today');Sched.on(todayKey()).filter(o=>o.r.id==='m1').forEach(o=>Sched.setStatus(o.occ,'done'));Pro.hide();Pro.tick()}"); p.wait_for_timeout(500); ok('the next day it is there again', p.locator('#s-today .cstd').count() == 1 and 'About 4 days left' in p.inner_text('#nowcard')); tap(p, '#nowcard [data-act=cs-more]', 600); ok('I got more: how many days?', p.evaluate("UI.tab") == 'ask' and 'all together' in L(p)['q'], str(L(p))); tap(p, '#chat .choice >> text=30 days'); ok('counted again', p.evaluate('Stock.left(Stock.all()[0])') == 30); p.evaluate("UI.go('today')"); ok('Today is free', p.locator('#s-today .cstd').count() == 0)
        # ---------- saved data ----------
        ok('in the backup, and an old backup is fine', p.evaluate("()=>{const c=JSON.parse(JSON.stringify(State.get()));if(!c.medStock.length||!backupOK(c))return false;delete c.medStock;return backupOK(c)}"))
        r = p.evaluate("""()=>{const a=Fam.pack(),old={...a};delete old.medStock;const base=Fam.sigs(a),keep=Fam.merge(base,a,old).medStock.length,mine={...a,medStock:[{...a.medStock[0],end:'2027-03-01'}]},theirs=Fam.merge(base,a,mine).medStock[0].end,gone=Fam.merge(base,a,{...a,medStock:[]}).medStock.length,both=Fam.both(a,{...a,medStock:[{...a.medStock[0],id:'zz'}]}).medStock.length;Fam.apply({...a,medStock:[{...a.medStock[0],name:'x'.repeat(300)},{id:'bad'}]});return [a.medStock.length,keep,theirs,gone,both,Stock.all().length]}"""); ok('family sharing: like the reminders, and an old phone deletes nothing', r == [1, 1, '2027-03-01', 0, 1, 1], str(r))
        p.evaluate("()=>{delete State.get().medStock;State.saveNow()}"); p.reload(); p.wait_for_timeout(600); ok('missing in old data', p.evaluate('Stock.all().length') == 0); say(p, 'Do we still have medicine?'); ok("I don't know yet", L(p)['text'].startswith("I don’t know yet"))
        p.evaluate("()=>{window.Lock={on:true}}"); say(p, 'How much medicine is left?'); ok('a locked phone tells nothing', 'unlock' in L(p)['text']); p.evaluate("()=>{window.Lock.on=false}")
        # ---------- calm ----------
        p = page(); k = len(sent); say(p, 'My son is having a panic attack'); ok('the safety question first', L(p)['q'] == 'Is someone in danger, hurt, or not breathing well?'); ok('998 is only a link to tap', p.get_attribute('.cmsos', 'href') == 'tel:998'); shot(p, 'safe'); tap(p, '[data-act=cm-no]')
        ok('step 1', 'Stay near' in p.inner_text('.cmbig') and 'Step 1 of 5' in p.inner_text('.cmsg')); shot(p, 'step1'); seen = [p.inner_text('.cmbig')]
        for _ in range(3): tap(p, '[data-act=cm-next]', 150); seen.append(p.inner_text('.cmbig'))
        p.evaluate("()=>Chat.put('next',true)"); p.wait_for_timeout(300); seen.append(p.inner_text('.cmbig')); ok('five different steps, the last by voice', len(set(seen)) == 5 and seen[4] == 'Offer something he likes.', str(seen)); ok('one message, not a long chat', p.evaluate("State.get().chat.filter(m=>m.role==='bot').length") == 1); shot(p, 'step5'); p.click('.cmsrc summary'); ok('where it is from', p.locator('.cmsrc a').count() == 3)
        ok('no phone speech for a private step', not p.evaluate('said.length'))
        p.evaluate("clips.length=0")
        tap(p, '[data-act=cm-breathe]', 900)
        ok('breathe together', p.is_visible('#calmv.b') and p.inner_text('.cbw') == 'Breathe in')
        p.wait_for_function("document.querySelector('.cbc b').textContent === '3'", timeout=6000)
        ok('visual count', p.inner_text('.cbc b') in ('3','4'))
        shot(p, 'breathe-in')
        p.wait_for_function("document.querySelector('.cbw').textContent === 'Breathe out'", timeout=6000)
        p.wait_for_timeout(600)
        ok('then out', p.inner_text('.cbw') == 'Breathe out')
        sounds = p.evaluate('clips')
        ok('two packaged breathing cues, no phone counts', sounds == ['Breathe in','Breathe out'] and not p.evaluate('said.length'), sounds)
        g = p.evaluate("()=>new Promise(r=>{const l=[],i=document.querySelector('.cbc i'),t=performance.now(),f=()=>{l.push(i.getBoundingClientRect().width);performance.now()-t<800?requestAnimationFrame(f):r(l)};f()})"); ok('it gets smaller smoothly', g[0] > g[-1] and max(abs(a - c) for a, c in zip(g, g[1:])) < 25, f'{len(g)} pictures')
        p.go_back(); p.wait_for_timeout(400); ok('Back closes only the circle', not p.evaluate('Calm.isOpen()') and p.is_visible('.cmbig')); tap(p, '[data-act=cm-quiet]'); n = p.evaluate('clips.length'); p.evaluate("()=>{Pro.cfg().nowCard=true;Pro.tick()}"); p.wait_for_timeout(500); ok('quiet screen: no card and no sound', p.is_visible('#calmv.q') and not p.is_visible('#nowcard.show') and p.evaluate('clips.length') == n and not p.evaluate('Speech.speaking || said.length')); shot(p, 'quiet'); p.mouse.click(200, 300); p.wait_for_timeout(300); ok('a tap leaves it', not p.evaluate('Calm.isOpen()')); p.evaluate("()=>{Pro.hide();Pro.cfg().nowCard=false}")
        tap(p, '[data-act=do-family]', 600); ok('call someone: the people of the family', p.evaluate("UI.sheetOpen&&document.querySelectorAll('.cmppl a[href^=\\'tel:\\']').length>0")); p.screenshot(path='/tmp/cm-call.png'); p.evaluate("UI.closeSheet()"); p.wait_for_timeout(400); ok('the steps are still there', p.is_visible('.cmbig')); tap(p, '[data-act=open-board]', 600); ok('talk board', p.evaluate('Board.isOpen()')); p.evaluate('Board.close()'); p.wait_for_timeout(300)
        tap(p, '[data-act=cm-better]'); ok('one kind sentence, and nothing is kept', p.evaluate("State.get().chat.map(m=>m.text)") == ['I am glad. You did well. Take your time now.']); shot(p, 'end'); p.reload(); p.wait_for_timeout(600); ok('gone after opening again', p.evaluate("State.get().chat.length") == 0); ok('nothing went out', len(sent) == k)
        say(p, 'I am panicking'); say(p, 'no'); ok('for the person', 'both feet on the floor' in p.inner_text('.cmbig')); shot(p, 'me'); say(p, 'stop'); ok('"stop" ends it', L(p)['k'] == 'end'); p.evaluate("()=>{Chat.push(Help.pick('root','I feel stressed'));UI.renderAsk()}"); p.wait_for_timeout(400); ok('the menu asks kindly first', L(p).get('feel') == 'ask' and L(p)['w'] == 'stressed'); say(p, 'I am panicking'); say(p, 'yes', 600); ok('"yes" opens the emergency card, never a call', card()); p.evaluate('ECard.close()')
        say(p, 'he is having a meltdown and hitting his head', 700); ok('a danger sign: the emergency card at once', card() and 'calm' not in p.evaluate("JSON.stringify(State.get().chat)")); p.evaluate('ECard.close()')
        say(p, 'I want to die'); ok('the safe answer stays', 'You matter' in L(p)['text']); say(p, 'My son is having a meltdown'); say(p, 'he is not breathing', 600); ok('danger in the middle', card()); p.evaluate('ECard.close()')
        say(p, 'Breathe with me', 1300); ok('asked for directly', p.evaluate('Calm.view') == 'b'); p.keyboard.press('Escape'); p.wait_for_timeout(200); ok('Escape closes', not p.evaluate('Calm.isOpen()'))
        p.context.set_offline(True); say(p, 'my daughter is having a meltdown'); ok('works without internet', L(p)['k'] == 'safe'); p.context.set_offline(False)
        p = page(motion='reduce'); p.evaluate('Calm.breathe()'); p.wait_for_timeout(2900); ok('reduced motion: a still circle with numbers', p.evaluate("document.querySelector('#calmv').classList.contains('still')&&document.querySelector('.cbc i').style.transform===''") and p.inner_text('.cbc b') in '23'); shot(p, 'still')
        # ---------- small phone, biggest letters, high contrast ----------
        p = page(320, 568, 3, contrast=(LOOK == 'light'))
        for x, n in (('The medicine has 10 left', 'count'), ('yes', 'saved'), ('The medicine is good for 3 days', 'soon'), ('The medicine is running out', 'days'), ('My son is having a meltdown', 'safe'), ('no', 'step')):
            say(p, x, 500); ok(f'the older chat stays folded: {x}', p.evaluate("()=>[...document.querySelectorAll('#chat .msg')].filter(e=>e.offsetParent).length") <= 2); o, z = p.evaluate(STICK), p.evaluate(SMALL); ok(f'320 px, biggest letters: {x}', o == 0 and not z, f'{o} {z}'); p.screenshot(path=str(OUT / f'care-320-{n}-{LOOK}.png'), full_page=False)
        p.evaluate('Calm.breathe()'); p.wait_for_timeout(500); ok('320 px: breathe', p.evaluate(STICK) == 0); shot(p, '320-breathe'); p.evaluate("()=>{Calm.close();UI.go('today')}"); p.wait_for_timeout(300); ok('320 px: Today', p.evaluate(STICK) == 0 and not p.evaluate(SMALL), str(p.evaluate(SMALL))); shot(p, '320-today')
        b.close()
finally: srv.kill()
print('ALL OK' if not bad else f'{len(bad)} BAD', bad); sys.exit(1 if bad else 0)
