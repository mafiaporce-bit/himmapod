"""The new order of the pages: the share box and "+ Share" in Community, the six pictures of Services, Family with "Learn and play",
"When I need help" and "My people", the age question without a child, old records untouched, and Back to the right place.
usage: python3 test/pages_ui.py [dark|light]. Made-up people only (Sami, Sara), no network."""
import json, sys, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; LOOK = sys.argv[1] if len(sys.argv) > 1 else 'dark'; OUT = ROOT / 'test' / 'shots'; OUT.mkdir(parents=True, exist_ok=True); bad = []
OPEN = "v=>{const m=" + json.dumps({'pk': 'Park.isOpen()', 'mc': 'MyCard.isOpen()', 'lost': 'Lost.isOpen()', 'hc': 'HelpCard.isOpen()', 'board': 'Board.isOpen()', 'ecard': "document.querySelector('#ecard').classList.contains('show')", 'sheet': 'UI.sheetOpen', 'fs': 'FS.isOpen()'}) + ";return !!eval(m[v])}"


def ok(n, good, note=''):
    print('ok  ' if good else 'BAD ', n, note if not good else ''); bad.extend([] if good else [n])


def page(b, w=390, h=844, more=None, init=''):
    c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 900, has_touch=True, timezone_id='Asia/Dubai'); p = c.new_page(); p.set_default_timeout(9000); p.on('pageerror', lambda e: ok('no page error', False, str(e)[:300]))
    p.net = []; p.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:', 'blob:')) else (p.net.append(r.request.url), r.abort()))
    p.add_init_script("window.SpeechRecognition=window.webkitSpeechRecognition=function(){const r=this;window.rec=r;r.start=()=>{window.heard=(window.heard||0)+1;setTimeout(()=>r.onstart&&r.onstart(),5)};r.stop=r.abort=()=>setTimeout(()=>r.onend&&r.onend(),5)};" + init)
    p.goto((ROOT / 'index.html').as_uri()); p.wait_for_function("typeof Does!=='undefined'")
    p.evaluate("s=>{Demo.load();Object.assign(State.get().settings,{lang:'en',nowCard:false,brief:false,handDone:true},s);State.get().chat=[];State.saveNow()}", {'theme': LOOK, **(more or {})}); p.reload(); p.wait_for_function("typeof Does!=='undefined'"); p.wait_for_timeout(500); return p


def tap(p, q, wait=350): p.locator(q).first.click(); p.wait_for_timeout(wait)
def tab(p, name): p.click(f'.tabbar [data-tab={name}]'); p.wait_for_timeout(250)
def at(p): return p.evaluate("[UI.tab,Easy.sub]")
def names(p, q): return [x.strip() for x in p.locator(q).all_inner_texts()]
def db(p): return p.evaluate("()=>new Promise(r=>{const q=indexedDB.open('himmapod-family-support');q.onsuccess=()=>{const d=q.result;if(!d.objectStoreNames.contains('profiles')){d.close();return r([])}const g=d.transaction('profiles').objectStore('profiles').getAll();g.onsuccess=()=>{d.close();r(g.result)}}})")
def shot(p, n): p.screenshot(path=str(OUT / f'pages-{LOOK}-{n}.png'))


def services(b):
    p = page(b); tab(p, 'services'); ok('Services: six pictures in order', names(p, '#s-services .tlb b') == ['Parking map', 'Places', 'Offers', 'Benefits', 'My card', 'Letters'], names(p, '#s-services .tlb b')); ok('one line says what it is for', 'Going out, money and papers' in p.inner_text('#s-services')); shot(p, 'services')
    ok('no Talk board, no sign, no Learn and play here', not p.locator('#s-services :is([data-act=open-board],[data-act=hc-open],[data-act=fs-open])').count())
    for q, want in [('go-places', ['places', '']), ('go-offers', ['services', 'offers']), ('go-benefits', ['benefits', ''])]:
        tap(p, f'#s-services [data-act={q}]'); ok(f'{q} opens', at(p) == want, at(p)); p.go_back(); p.wait_for_timeout(350); ok(f'{q}: Back is Services', at(p) == ['services', ''], at(p))
    for q, v in [('pk-open', 'pk'), ('mc-open', 'mc')]:
        tap(p, f'#s-services [data-act={q}]', 500); ok(f'{q} opens', p.evaluate(OPEN, v)); p.go_back(); p.wait_for_timeout(450); ok(f'{q}: Back is Services', at(p) == ['services', ''] and not p.evaluate(OPEN, v))
    tap(p, '#s-services [data-sub=letters]'); ok('Letters opens in Services', at(p) == ['services', 'letters'] and p.locator('#s-services [data-act=open-doc]').count() >= 1 and p.locator('#s-services [data-act=read-letter]').is_visible()); tap(p, '#s-services [data-act=open-doc]', 450); ok('a letter opens', p.evaluate(OPEN, 'sheet')); p.evaluate('UI.closeSheet()'); p.wait_for_timeout(350)
    tap(p, '#s-services [data-act=ez-back]'); ok('Back from Letters is Services, on the button', at(p) == ['services', ''] and p.evaluate("document.activeElement.dataset.sub") == 'letters')
    p.evaluate("UI.go('family');Easy.open('letters')"); p.wait_for_timeout(300); ok('an old link to Letters still works', at(p) == ['services', 'letters']); p.go_back(); p.wait_for_timeout(350); ok('and Back is Services', at(p) == ['services', ''], at(p))
    r = p.evaluate("()=>{const f=Speech.toggle,l=[];Speech.toggle=(x,y)=>l.push(!!y);Easy.open('letters');Act['read-screen']();Speech.toggle=f;return l}"); ok('the names of letters are read only by the phone itself', r == [True], r)
    p.evaluate("()=>{State.get().docs=[];State.save();Easy.sub='';Easy.open('letters')}"); ok('no letters: it says so', p.locator('#s-services .empty').is_visible()); p.context.close()


def family(b):
    p = page(b); tab(p, 'family'); shot(p, 'family')
    order = p.evaluate("[...document.querySelectorAll('#s-family .ezmain button')].map(e=>e.dataset.sub||e.dataset.v||e.dataset.act)"); ok('Family: the order', order == ['settings', 'person', 'fs-open', 'learn', 'routines', 'parents', 'ft-open', 'mm-open', 'lost', 'hc-open', 'open-board', 'people', 'medcard', 'fam-open'], order)
    ok('the two groups', names(p, '#s-family .tlh') == ['When I need help', 'My people'] and p.locator('#famHelp .tlgrid .tlb').count() == 5); ok('the picture of the school boy', p.evaluate("(()=>{const e=document.querySelector('.tlkid .paper-art');return e.getBoundingClientRect().width>70&&getComputedStyle(e).backgroundImage!=='none'})()"))
    r = p.locator('#famHelp [data-act=lost]').bounding_box(); ok('I am lost is in sight without scrolling', r['y'] + r['height'] < 740, r)
    for q, v in [('lost', 'lost'), ('hc-open', 'hc'), ('open-board', 'board')]:
        tap(p, f'#famHelp [data-act={q}]', 450); ok(f'{q} opens', p.evaluate(OPEN, v)); p.go_back(); p.wait_for_timeout(450); ok(f'{q}: Back is Family', at(p) == ['family', ''] and not p.evaluate(OPEN, v))
    for s in ['settings', 'people', 'person', 'medcard']:
        tap(p, f'#s-family [data-sub={s}]'); ok(f'{s} opens', at(p) == ['family', s]); tap(p, '#s-family [data-act=ez-back]'); ok(f'{s}: Back is Family, on the button', at(p) == ['family', ''] and p.evaluate("document.activeElement.dataset.sub") == s)
    tap(p, '#s-family [data-act=fam-open]', 450); ok('Share plan opens', p.evaluate(OPEN, 'sheet')); p.evaluate('UI.closeSheet()'); p.wait_for_timeout(350); ok('sharing off: no check', not p.locator('[data-act=fam-open] .tlst').count()); p.evaluate("()=>{const f=Fam.on;Fam.on=()=>true;UI.renderFamily();Fam.on=f}"); ok('sharing on: a green check', p.locator('[data-act=fam-open] .tlst.ok').count() == 1)
    tap(p, '#s-family [data-sub=medcard]'); ok('the medical card page has both', names(p, '.tlrows b') == ['QR code card', 'Change medical info']); shot(p, 'medcard'); tap(p, '.tlrows [data-act=edit-medical]', 450); ok('medical info opens', p.locator('#mAll').is_visible()); p.fill('#mAll', 'Milk'); p.click('#sheetFoot .primary'); p.wait_for_timeout(450); ok('it is saved, and the page stays', p.evaluate("State.get().person.allergies") == 'Milk' and at(p) == ['family', 'medcard'])
    tap(p, '.tlrows [data-act=qr-open]', 500); ok('the QR card opens', p.evaluate(OPEN, 'ecard')); p.go_back(); p.wait_for_timeout(450); ok('Back is the medical card page', at(p) == ['family', 'medcard'] and not p.evaluate(OPEN, 'ecard'))
    # what another file adds to the page is not lost
    p.evaluate("()=>{const f=UI.renderFamily;UI.go('family');const m=document.querySelector('#s-family .ezmain');window.kept=Tiles.rest((()=>{const d=document.createElement('div');d.innerHTML='<button data-act=\"lost\"></button><button data-act=\"new-thing\">New</button>';return d})(),['lost']).map(e=>e.dataset.act)}"); ok('a new button of another file is kept', p.evaluate('kept') == ['new-thing'])
    # hidden Learn and play
    p.evaluate("localStorage.setItem('himma.fs','off');UI.go('family')"); ok('switched off: no blue card', not p.locator('.tllearn').count() and p.locator('#famHelp').count() == 1); p.context.close()


def learn(b):
    p = page(b); tab(p, 'family'); main = p.evaluate("localStorage.getItem('himma.v1')")
    tap(p, '#s-family [data-act=fs-open]', 500); ok('it opens without a child', p.evaluate('FS.view') == 'home' and 'No child' not in p.inner_text('#fsv') and p.inner_text('#fsv h1') == 'Learn and play'); shot(p, 'learn-first')
    ok('the ages', names(p, '.fsages button') == ['Under 3', '3 to 5', '6 to 8', '9 to 12', '13 to 17', 'Skip']); ok('the lists', names(p, '#fsv .fsrows b') == ['Learning games', 'Picture routines', 'Play ideas', 'Short lessons', 'When to ask a specialist'], names(p, '#fsv .fsrows b')); ok('nothing is saved by looking', db(p) == [])
    for v in ['learn', 'routines', 'acts', 'parents', 'lnask']:
        tap(p, f'#fsv .fsrows [data-v={v}]'); ok(f'{v} opens without a child', p.evaluate('FS.view') == v); p.go_back(); p.wait_for_timeout(300); ok(f'{v}: Back is the first page', p.evaluate('FS.isOpen()&&FS.view') == 'home')
    ok('still nothing saved, and still asked', db(p) == [] and p.locator('.fsages').is_visible())
    tap(p, '.fsages [data-v="6-8"]'); r = db(p); ok('the age is kept with a child without a name', len(r) == 1 and r[0]['age'] == '6-8' and r[0]['nick'] == '' and 'auto' not in r[0], r and [r[0]['age']]); ok('a small line that can be changed', p.inner_text('.fsagebtn').split() == 'Age: 6 to 8 Change'.split() and not p.locator('.fsages').count(), p.inner_text('.fsagebtn')); shot(p, 'learn-age')
    now = p.evaluate("State.saveNow(),localStorage.getItem('himma.v1')"); ok('the age is not in the main storage', '6-8' not in now and '6 to 8' not in now); ok('nor in what the AI gets', '6-8' not in p.evaluate("JSON.stringify(Agent.context('full'))"))
    tap(p, '[data-act=fs-age-ask]'); tap(p, '.fsages [data-v="9-12"]'); ok('changed, still one child', [x['age'] for x in db(p)] == ['9-12'])
    p.keyboard.press('Escape'); p.wait_for_timeout(350); ok('Back is Family', at(p) == ['family', ''] and not p.evaluate('FS.isOpen()')); p.reload(); p.wait_for_timeout(600); p.evaluate('FS.open()'); p.wait_for_timeout(500); ok('remembered after a restart', '9 to 12' in p.inner_text('.fsagebtn')); ok('nothing went out', not [u for u in p.net if 'himmapod' in u and '9-12' in u]); p.context.close()
    # Skip, and the three buttons of the blue card
    p = page(b); tab(p, 'family'); tap(p, '#s-family [data-act=fs-open]', 500); tap(p, '.fsages [data-v=na]'); ok('Skip: not asked again', db(p)[0]['age'] == 'na' and 'Age: not set' in p.inner_text('.fsagebtn')); p.keyboard.press('Escape'); p.wait_for_timeout(300)
    for v in ['learn', 'routines', 'parents']:
        tap(p, f'.tllb [data-v={v}]', 500); ok(f'blue card: {v} opens', p.evaluate('FS.isOpen()&&FS.view') == v); p.go_back(); p.wait_for_timeout(450); ok(f'blue card: Back from {v} is Family', not p.evaluate('FS.isOpen()') and at(p) == ['family', ''])
    tap(p, '.tllb [data-v=learn]', 500); tap(p, '[data-act=ln-start]'); p.go_back(); p.wait_for_timeout(300); ok('Back from a game is the games', p.evaluate('FS.isOpen()&&FS.view') == 'learn'); p.go_back(); p.wait_for_timeout(400); ok('and then Family', not p.evaluate('FS.isOpen()')); p.context.close()
    # a phone that already has children: nothing changes for them
    p = page(b); p.evaluate("(async()=>{await FS.open();for(const [n,a] of [['Sami','6-8'],['Sara','na']]){const x=FS.newProfile(n,a);x.lv=2;x.notes=[{id:'n'+n,date:todayKey(),time:'09:00',noticed:'Demo note'}];FS.profiles.push(x);FS.setActive(x.id);await FS.save(x)}FS.close()})()"); p.wait_for_timeout(400); was = db(p); p.reload(); p.wait_for_timeout(600)
    p.evaluate('FS.open()'); p.wait_for_timeout(500); ok('an old child is used, no question', not p.locator('.fsages').count() and 'For: Sara' in p.inner_text('.fswho') and 'Age: not set' in p.inner_text('.fsagebtn')); tap(p, '.fsrows [data-v=learn]'); ok('with the old level', p.get_attribute('[data-act=ln-level][data-i="2"]', 'aria-pressed') == 'true'); ok('and no record changed', db(p) == was)
    p.keyboard.press('Escape'); p.wait_for_timeout(250); tap(p, '.fsparents>summary'); more = names(p, '.fstool'); ok('More: everything is there', more == ['Add a note', 'Notes and mood', 'Sensory and goals', 'Create a report', 'Edit routine', 'Talk board', 'Children'] and "Today's routine" in p.inner_text('.fstoday'), more); shot(p, 'learn-more')
    tap(p, '.fstool[data-v=notes]'); ok('the old note is there', 'Demo note' in p.inner_text('#fsv')); tap(p, '#fsv [data-act=fs-back]'); tap(p, '.fsparents>summary'); tap(p, '.fstool[data-v=profiles]'); tap(p, ".fspick:has-text('Sami')"); ok('another child, another age', '6 to 8' in p.inner_text('.fsagebtn')); ok('the privacy text is there', 'not sent to the AI' in p.inner_text('.fsprivate') or p.locator('.fsprivate p').text_content().find('not sent to the AI') > 0); p.context.close()
    # a note is written before anybody was asked: the child is made then, and "Add a child" does not leave an empty one
    p = page(b); p.evaluate('FS.open()'); p.wait_for_timeout(400); tap(p, '.fsparents>summary'); tap(p, '[data-act=fs-note-new]', 450); p.fill('#fsN_noticed', 'Calm today'); p.click('#sheetFoot .primary'); p.wait_for_timeout(500); r = db(p); ok('a first note makes the child', len(r) == 1 and r[0]['notes'][0]['noticed'] == 'Calm today'); p.evaluate("FS.go('home')"); ok('and the age is still asked', p.locator('.fsages').is_visible()); p.context.close()
    p = page(b); p.evaluate("FS.open('learn')"); p.wait_for_timeout(400); p.evaluate("FS.go('profiles')"); ok('an unused child is not in the list', 'No child added yet' in p.inner_text('#fsv')); tap(p, '[data-act=fs-prof-edit]', 450); p.fill('#fsNick', 'Omar'); p.click('#sheetFoot .primary'); p.wait_for_timeout(450); ok('Add a child: only this one', [(x['nick'], x['num']) for x in db(p)] == [('Omar', 1)] and p.evaluate('FS.profiles.length') == 1); p.context.close()


def community(b):
    p = page(b); tab(p, 'community'); p.wait_for_timeout(300); shot(p, 'community'); ok('the box', 'Found something good?' in p.inner_text('.cmshare h2') and p.inner_text('.cmfield') == 'Write your tip here…' and names(p, '.cmquick button') == ['Free entry', 'Good place', 'Just talk']); ok('the filters have their own line', names(p, '.cmshow button') == ['All topics', 'All places'] and p.evaluate("document.querySelector('.cmshow').getBoundingClientRect().top>=document.querySelector('.cmshare').getBoundingClientRect().bottom"))
    fab = lambda: p.locator('#cmFab:visible').count() == 1; ok('no + Share at the top', not fab())
    tap(p, '.cmfield'); ok('the field: four big choices', at(p) == ['community', 'cm-what'] and names(p, '.cmbig b') == ['Free or cheaper', 'A good place', 'Parking', 'Just talk']); shot(p, 'share-what')
    for i, (k, topic, title) in enumerate([('offer', '', 'Free or cheaper'), ('place', '', 'A good place'), ('place', 'park', 'Parking')]):
        tap(p, f'.cmbig button >> nth={i}'); ok(f'{title}: the form with this topic', p.evaluate('[Easy.sub,Comm.kind,Comm.topic]') == ['cm-share', k, topic] and p.inner_text('#s-community .ezhead h1') == title and p.locator('#cmText').is_visible()); tap(p, '#s-community [data-act=ez-back]'); ok('Back is the choices', at(p) == ['community', 'cm-what'])
    tap(p, '.cmmore'); ok('more topics', at(p) == ['community', 'cm-topics']); p.go_back(); p.wait_for_timeout(300); ok('Back is the choices again', at(p) == ['community', 'cm-what']); p.go_back(); p.wait_for_timeout(300); ok('and then Community', at(p) == ['community', ''])
    tap(p, '.cmquick button >> nth=0'); ok('Free entry: straight to the form', p.evaluate('[Easy.sub,Comm.kind,Comm.topic]') == ['cm-share', 'offer', 'free']); tap(p, '#s-community [data-act=ez-back]'); ok('Back is Community', at(p) == ['community', '']); tap(p, '.cmquick button >> nth=1'); ok('Good place: straight to the form', p.evaluate('[Easy.sub,Comm.kind]') == ['cm-share', 'place']); tap(p, '#s-community [data-act=ez-back]')
    n = p.evaluate('window.heard||0'); tap(p, '.cmquick button >> nth=2', 500); ok('Just talk: she listens', p.evaluate('window.heard') == n + 1 and p.evaluate('Mic.active'), p.evaluate('[window.heard,Mic.active]')); p.evaluate("Mic.active&&Comm.mic()"); p.wait_for_timeout(400)
    tap(p, '.cmfield'); tap(p, '.cmbig button >> nth=3', 600); ok('Just talk in the choices: the same', at(p) == ['community', ''] and p.evaluate('window.heard') == n + 2); p.evaluate("Mic.active&&Comm.mic()"); p.wait_for_timeout(400)
    # "+ Share"
    p.evaluate('scrollTo(0,900)'); p.wait_for_timeout(300); ok('+ Share comes after scrolling', fab() and p.inner_text('#cmFab').strip() == 'Share'); shot(p, 'share-button')
    over = "()=>{const f=document.querySelector('#cmFab').getBoundingClientRect(),hit=e=>{const r=e.getBoundingClientRect();return r.width&&r.left<f.right&&r.right>f.left&&r.top<f.bottom&&r.bottom>f.top};return {bar:hit(document.querySelector('.tabbar')),star:hit(document.querySelector('.askstar')),size:[f.width,f.height],in:f.left>=0&&f.right<=innerWidth}}"
    r = p.evaluate(over); ok('not over the bar or the star', not r['bar'] and not r['star'] and r['in'] and min(r['size']) >= 48, r)
    p.evaluate("Act['cm-filter']({dataset:{f:'cat'}})"); p.wait_for_timeout(350); ok('hidden under a sheet', not fab()); p.evaluate('UI.closeSheet()'); p.wait_for_timeout(350); ok('and back', fab()); p.evaluate('scrollTo(0,0)'); p.wait_for_timeout(250); ok('gone at the top', not fab()); p.evaluate('scrollTo(0,900)'); p.wait_for_timeout(250); tap(p, '#cmFab'); ok('+ Share: the choices, no button over them', at(p) == ['community', 'cm-what'] and not fab() and p.evaluate('scrollY') < 5); tap(p, '.cmbig button >> nth=1'); ok('hidden in the form', not fab()); tab(p, 'today'); p.evaluate('scrollTo(0,900)'); p.wait_for_timeout(200); ok('hidden on other pages', not fab())
    # posting: the same rules as before, and a kind word at the end
    p.evaluate("()=>{window.posts=[];Comm.api=async(m,b)=>{if(m==='GET')return{posts:[]};posts.push(b);return{post:{...b,id:'c0123456789abcd',ok:1,bad:0,updated:todayKey()}}};UI.go('community')}"); p.wait_for_timeout(200); tap(p, '.cmquick button >> nth=0'); p.fill('#cmText', 'Free entry at the play area in Demo Mall, Abu Dhabi'); tap(p, '[data-act=cm-sort]', 900); ok('first the check page, nothing posted yet', at(p) == ['community', 'cm-check'] and p.evaluate('posts.length') == 0)
    p.evaluate("Object.assign(Comm.draft,{title:'Free entry',shop:'Demo Play',area:'Demo Mall',note:'call 0501234567'});Comm.paint()"); tap(p, '[data-act=cm-post]', 400); ok('a phone number is still refused', p.evaluate('posts.length') == 0 and p.locator('.cmbad').is_visible()); p.evaluate("Comm.draft.note='';Comm.bad='';Comm.paint()"); tap(p, '[data-act=cm-post]', 400); ok('thank you', p.evaluate('posts.length') == 1 and p.inner_text('#toast') == 'Thank you! You helped other families.' and at(p) == ['community', ''], p.inner_text('#toast')); p.context.close()


def words(b):
    p = page(b)
    for x, want in {'open the games': "FS.isOpen()&&FS.view==='learn'", 'learning games': "FS.isOpen()&&FS.view==='learn'", 'open family support': "FS.isOpen()&&FS.view==='home'", 'open learn and play': "FS.isOpen()&&FS.view==='home'", 'where is the QR code': "document.querySelector('#ecard').classList.contains('show')", 'my medical card': "UI.tab==='family'&&Easy.sub==='medcard'", 'talk board': 'Board.isOpen()', 'open my letters': "UI.tab==='services'&&Easy.sub==='letters'", 'please help me': "!!document.querySelector('.dohelp [data-act=hc-open]')", 'settings': "UI.tab==='family'&&Easy.sub==='settings'"}.items():
        p.evaluate("()=>{FS.close();Board.close();ECard.close();UI.go('ask');State.get().chat=[]}"); p.wait_for_timeout(250); p.evaluate('x=>{Chat.ask(x)}', x); p.wait_for_timeout(1300); ok(f'"{x}"', p.evaluate(want), at(p))
    p.context.close()


CUT = """()=>{const W=innerWidth,root=document.querySelector('#fsv.show')||document.querySelector('.screen.active'),bad=[];for(const e of root.querySelectorAll('button,h1,h2,b,small,.tli,.paper-art')){if(!e.checkVisibility()||e.closest('.sr,.cmfeed'))continue;const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<-1||r.right>W+1||e.scrollWidth>e.clientWidth+2&&e.clientWidth&&getComputedStyle(e).display!=='inline')bad.push(['out',(e.innerText||e.className).slice(0,30)]);if(e.matches('button')&&r.height<47.5)bad.push(['small',e.innerText.slice(0,30),r.height]);if(!e.matches('.tli,.paper-art')&&parseFloat(getComputedStyle(e).fontSize)<11)bad.push(['letters',e.innerText.slice(0,30)])}
  const B=[...root.querySelectorAll('button')].filter(e=>e.checkVisibility()&&!e.closest('.cmfeed')).map(e=>[e,e.getBoundingClientRect()]);B.forEach(([a,x],i)=>B.slice(i+1).forEach(([b,y])=>{if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2)bad.push(['on top',a.innerText.slice(0,20),b.innerText.slice(0,20)])}));if(document.documentElement.scrollWidth>W+1)bad.push(['sideways']);return bad}"""


def sizes(b):
    for w, h, more, name in [(320, 640, {'textSize': 3}, 'small-big'), (390, 844, {}, 'phone'), (320, 640, {'textSize': 3, 'contrast': True}, 'contrast'), (390, 844, {'lang': 'ar'}, 'ar'), (320, 640, {'lang': 'ml', 'textSize': 2}, 'ml'), (1366, 768, {}, 'pc')]:
        p = page(b, w, h, more)
        for n, js in {'community': "UI.go('community')", 'what': "UI.go('community');Act['cm-what']()", 'services': "UI.go('services')", 'letters': "UI.go('services');Easy.open('letters')", 'family': "UI.go('family')", 'medcard': "UI.go('family');Easy.open('medcard')", 'learn': 'FS.open()', 'learn-age': "FS.setAge('3-5');document.querySelector('.fsparents').open=true"}.items():
            p.evaluate(js + ';0'); p.wait_for_timeout(400); r = p.evaluate(CUT); ok(f'{name}: {n} fits', not r, r[:6]); shot(p, f'{name}-{n}')
        p.evaluate("FS.close();UI.go('community')"); p.wait_for_timeout(300); p.evaluate('scrollTo(0,1100)'); p.wait_for_timeout(300); r = p.evaluate("()=>{const f=document.querySelector('#cmFab'),a=f.getBoundingClientRect(),s=document.querySelector('.askstar').getBoundingClientRect(),t=document.querySelector('.tabbar').getBoundingClientRect(),x=(u,v)=>u.left<v.right&&u.right>v.left&&u.top<v.bottom&&u.bottom>v.top;return !f.hidden&&!x(a,s)&&!x(a,t)&&a.left>=0&&a.right<=innerWidth}"); ok(f'{name}: + Share is free', r)
        # the last buttons of a page can be scrolled out from under the bar and the star
        for t, q in [('family', '#s-family .tlb'), ('services', '#s-services .tlb')]:
            p.evaluate(f"UI.go('{t}')"); p.wait_for_timeout(150); p.evaluate('scrollTo(0,99999)'); p.wait_for_timeout(200); r = p.evaluate("q=>{const e=[...document.querySelectorAll(q)].at(-1).getBoundingClientRect(),b=document.querySelector('.tabbar').getBoundingClientRect();return b.height<innerHeight/2?e.bottom<=b.top-30:true}", q); ok(f'{name}: {t}, the last picture is not covered', r)
        p.context.close()


with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-3d-apis'])
    for part in [services, family, learn, community, words, sizes]: print('--', part.__name__); part(b)
    b.close()
print('ALL OK' if not bad else f'{len(bad)} BAD', bad); sys.exit(1 if bad else 0)
