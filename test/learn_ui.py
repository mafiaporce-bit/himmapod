#!/usr/bin/env python3
"""Learn and play in Family Support: seven games, three levels, gentle help, breaks, six languages, the family's own pictures,
and privacy (nothing leaves the phone, the pictures are only in Family Support's own database). Made-up data only."""
import json, re, sys, tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else 'light'
SHOTS = ROOT / 'test' / 'shots'; SHOTS.mkdir(exist_ok=True); ERRORS, NET = [], []
VOICE = """window.said=[];window.voices=[{lang:'en-US',localService:true,name:'local'}];
Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>voices,cancel(){},pause(){},resume(){},speaking:false,pending:false,addEventListener(){},speak(u){said.push(u.text);setTimeout(()=>u.onend&&u.onend({}),30)}}});
window.SpeechSynthesisUtterance=function(t){this.text=t};"""
CONTRAST = """q=>{const e=document.querySelector(q),P=s=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=s;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data]},L=c=>{const f=c.slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};let n=e,b;while(n){const c=P(getComputedStyle(n).backgroundColor);if(c[3]>200){b=c;break}n=n.parentElement}const a=L(P(getComputedStyle(e).color)),d=L(b);return (Math.max(a,d)+.05)/(Math.min(a,d)+.05)}"""


def page(b, w=390, h=844, lang='en', size=1, extra=''):
    p = b.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 900, has_touch=True, color_scheme=SCHEME); p.set_default_timeout(9000)
    p.on('pageerror', lambda e: ERRORS.append(str(e)))
    p.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('file:', 'data:', 'blob:')) else (NET.append(r.request.url), r.abort()))
    p.add_init_script(VOICE + extra); p.goto((ROOT / 'index.html').as_uri()); p.click('[data-act=ob-demo]')
    p.evaluate(f"Pro.show=()=>{{}};Pro.autoSpeak=()=>{{}};Pro.hide();Object.assign(State.get().settings,{{lang:'{lang}',textSize:{size}}});UI.applySettings();UI.render()")
    p.evaluate("(async()=>{await FS.open();const x=FS.newProfile('Sami','3-5');FS.profiles.push(x);FS.setActive(x.id);await FS.save(x);FS.go('home')})()"); p.wait_for_selector('#fsv [data-v=learn]'); p.wait_for_timeout(200); NET.clear(); return p


def db(p): return p.evaluate("()=>new Promise(r=>{const q=indexedDB.open('himmapod-family-support');q.onsuccess=()=>{const g=q.result.transaction('profiles').objectStore('profiles').getAll();g.onsuccess=()=>{q.result.close();r(g.result)}}})")
def view(p): return p.evaluate('FS.view')
def nxt(p): p.wait_for_timeout(320); p.click('[data-act=ln-next]')


def play(b):
    p = page(b); p.click('#fsv [data-v=learn]'); assert view(p) == 'learn' and p.locator('.lngames button').count() == 8
    p.screenshot(path=str(SHOTS / f'learn-{SCHEME}-hub.png'))
    for lv in range(3):
        p.click(f'[data-act=ln-level][data-i="{lv}"]'); p.wait_for_timeout(120); assert db(p)[0]['lv'] == lv and p.evaluate(CONTRAST, f'[data-act=ln-level][data-i="{lv}"]') >= 4.5
        for game in ['feel', 'word', 'match', 'shape', 'count', 'next', 'daily']:
            p.click(f'[data-act=ln-start][data-id={game}]'); seen = []
            for n in range(5):
                q = p.evaluate("""()=>{const g=Learn.now,q=g.qs[g.i];return {n:q.items.length,words:q.items.map(x=>fsLocal(x.word)),count:q.count,pics:document.querySelectorAll('.lncount .paper-art').length,title:document.querySelector('.lnask h1').textContent,ok:[...document.querySelectorAll('.lnpick .paper-art')].every(e=>!e.classList.contains('pa-alt'))}}""")
                assert q['n'] == lv + 2 == p.locator('.lnpick button').count() and len(set(q['words'])) == q['n'] and q['ok'], (game, lv, q)
                if game == 'count': assert q['pics'] == q['count'] and q['words'][0] == 'one two three four five six seven eight nine ten'.split()[q['count'] - 1] and q['count'] <= [3, 5, 10][lv]
                seen.append(q['title'] + q['words'][0])
                if n == 0:   # a wrong picture: help, never a cross, and the child still taps the right one
                    p.locator('.lnpick button:not([data-i="0"])').first.click(); assert p.locator('.lnpick .look').count() == 1 and p.locator('.lnpick .yes').count() == 0 and not p.locator('.fscv-b.ok').count()
                    assert p.evaluate("document.activeElement.classList.contains('look')")
                    p.evaluate("document.querySelector('.lnpick button:not([data-i=\"0\"])').click()"); assert not p.evaluate('Learn.now.done')
                p.click('.lnpick [data-i="0"]'); assert p.locator('.lnpick .yes').count() == 1 and q['words'][0] in p.inner_text('.lnsay.ok') and p.evaluate("document.activeElement.dataset.act") == 'ln-next'
                nxt(p)
            assert len(set(seen)) == 5 or game == 'count', ('no question twice', game, seen)
            assert 'Well done for trying' in p.inner_text('#fsv'); p.click('[data-act=ln-hub].primary'); assert view(p) == 'learn'
    rec = db(p)[0]; assert not rec['acts'] and not rec['runs'] and 'learn' not in rec, 'no answers are kept'
    # Break, skip, quick double taps, Back one level at a time
    p.click('[data-act=ln-start][data-id=feel]'); p.click('[data-act=ln-break]'); assert 'Break time' in p.inner_text('#fsv'); p.click('[data-act=ln-ready]'); assert p.evaluate('Learn.now.i') == 0
    p.wait_for_timeout(320); p.evaluate("document.querySelector('[data-act=ln-next]').click();document.querySelector('[data-act=ln-next]').click()"); assert p.evaluate('Learn.now.i') == 1, 'a double tap skips one question'
    p.keyboard.press('Escape'); assert view(p) == 'learn'; p.keyboard.press('Escape'); assert view(p) == 'home'; p.keyboard.press('Escape'); assert not p.evaluate('FS.isOpen()')
    p.evaluate("FS.open('learn')"); p.wait_for_timeout(200); p.click('[data-act=ln-start][data-id=word]'); p.go_back(); p.wait_for_timeout(250); assert view(p) == 'learn' and p.evaluate('FS.isOpen()'), 'Back of the browser'
    assert not NET, NET; p.close()


def watch_reads(p):
    p.evaluate("""()=>{
        Speech.stop(); said.length=0; window.clips=[];
        // Ask permission has no effect on Family games, lessons or routines.
        Object.assign(State.get().settings,{himmaVoice:true,liveVoice:true,childAskVoice:true});
        const play=Natural.sound;
        Natural.sound=function(blob,text){
            clips.push(text);
            return play.apply(this,arguments);
        };
    }""")


def quiet_page(p, manual):
    p.wait_for_timeout(140)
    assert not p.evaluate('said.length || clips.length || Speech.speaking || FS.reading')
    assert p.locator('.fsnotice').count() == int(manual)
    if manual:
        assert p.inner_text('.fsnotice') == p.evaluate("fsWord('localOnly')")
        assert p.get_attribute('.fsread', 'aria-label') == p.evaluate("t('listen')")
    assert not NET, NET


def voice(b):
    p = page(b)
    p.evaluate("FS.go('learn')")
    watch_reads(p)
    p.click('[data-act=ln-start][data-id=feel]')
    quiet_page(p, False)
    prompt = p.inner_text('.lnask h1')
    p.click('.fsread')
    quiet_page(p, True)
    assert p.inner_text('.lnask h1') == prompt
    p.click('.lnpick [data-i="0"]')
    p.click('.fsread')
    quiet_page(p, True)
    assert p.inner_text('.lnsay b').startswith('Yes!')
    p.click('.fsback')
    p.click('[data-act=ln-auto]')
    assert p.get_attribute('[data-act=ln-auto]', 'aria-checked') == 'true'
    p.wait_for_timeout(100)
    assert db(p)[0]['lnAloud'] is True
    p.click('[data-act=ln-start][data-id=daily]')
    quiet_page(p, False)
    p.click('.lnpick button:not([data-i="0"])')
    quiet_page(p, False)
    assert 'together' in p.inner_text('.lnsay b')
    p.evaluate("voices=[{lang:'en-US',localService:false,name:'net'}]")
    p.click('.fsread')
    quiet_page(p, True)
    p.close()


def own(b):
    p = page(b); p.evaluate("FS.go('learn')"); p.click('[data-act=fs-go][data-v=lnpics]'); assert view(p) == 'lnpics' and not p.locator('[data-id=mine]').count()
    d = Path(tempfile.mkdtemp())
    for i, c in enumerate(['#c33', '#3a5']): Image.new('RGB', (1600, 1200), c).save(d / f'{i}.jpg')
    (d / 'bad.jpg').write_text('not a picture')
    p.click('[data-act=ln-add]'); p.wait_for_selector('#lnPhoto', state='attached'); foot = lambda s: (p.click(f"#sheetFoot .btn:has-text('{s}')"), p.wait_for_timeout(380))
    foot('Save'); assert p.locator('#sheet.show').count(), 'needs a photo and a name'
    p.set_input_files('#lnPhoto', str(d / 'bad.jpg')); p.wait_for_timeout(200); assert 'could not be opened' in p.inner_text('#lnPrev')
    for i, name in enumerate(['My cup <b>', 'Front door']):
        if i: p.click('[data-act=ln-add]'); p.wait_for_selector('#lnPhoto', state='attached')
        p.set_input_files('#lnPhoto', str(d / f'{i}.jpg')); p.wait_for_selector('#lnPrev img'); p.fill('#lnName', name); foot('Save')
    assert p.locator('.lnlist li').count() == 2 and 'My cup <b>' in p.inner_text('.lnlist') and not p.locator('.lnlist b b').count()
    pics = db(p)[0]['pics']; assert len(pics) == 2 and all(x['img'].startswith('data:image/jpeg;base64,') and len(x['img']) < 90000 for x in pics), 'made small'
    p.screenshot(path=str(SHOTS / f'learn-{SCHEME}-own.png'))
    p.evaluate("FS.cur().lv=2"); p.click('[data-act=ln-start][data-id=mine]'); assert p.locator('.lnpick button').count() == 4 and p.locator('.lnpick img').count() == 2; p.screenshot(path=str(SHOTS / f'learn-{SCHEME}-own-game.png'))
    # only in Family Support's own database: not in the main storage, the backup, what the AI gets, or the appointment report
    blob = p.evaluate("JSON.stringify({...localStorage})+JSON.stringify(State.get())+JSON.stringify(Agent.context?Agent.context():{})"); assert 'Front door' not in blob and 'data:image/jpeg' not in blob
    p.evaluate("FS.go('report')"); p.evaluate("FS.reportDoc&&(window.rd=FS.reportDoc())"); assert 'Front door' not in str(p.evaluate("window.rd||''")) + p.inner_text('#fsv')
    # another child does not see them; deleting works, also with the child
    p.evaluate("(async()=>{const x=FS.newProfile('Noor','6-8');FS.profiles.push(x);await FS.save(x);FS.setActive(x.id);FS.go('lnpics')})()"); p.wait_for_timeout(200); assert not p.locator('.lnlist').count()
    p.evaluate("FS.setActive(FS.profiles.find(x=>x.nick==='Sami').id);FS.go('lnpics')"); p.locator('[data-act=ln-del]').first.click(); p.wait_for_timeout(250); foot('Delete'); assert p.locator('.lnlist li').count() == 1 and len(next(x for x in db(p) if x['nick'] == 'Sami')['pics']) == 1
    p.evaluate("FS.cur().pics=[{id:'x',name:'Bad',img:'https://example.com/a.jpg'}];FS.go('lnpics')"); assert not p.locator('.lnlist').count(), 'only pictures from this phone are drawn'
    assert p.evaluate('FS.wipeSilent()') is True and db(p) == []; assert not NET, NET; p.close()


def languages(b):
    p = page(b); bad = p.evaluate("""()=>{const out=[];const row=(k,r)=>{if(!Array.isArray(r)||r.length!==6||r.some(x=>!x||!String(x).trim()))out.push(k)};for(const [k,r] of Object.entries(LN_TXT)){row(k,r);const v=(r[0].match(/\\{\\w\\}/g)||[]).join();if(r.some(x=>(x.match(/\\{\\w\\}/g)||[]).join()!==v))out.push('slot '+k)}Object.entries(LN_WORDS).forEach(([k,r])=>row(k,r));LN_FEEL.forEach(x=>row('feel',x[1]));LN_DAILY.forEach(x=>row('daily',x[2]));if(LN_NUM.length!==6||LN_NUM.some(r=>r.length!==10))out.push('numbers');
      const script=[/^[\\x00-\\x7f’…]+$/,/[\\u0600-\\u06ff]/,/[\\u0600-\\u06ff]/,/[\\u0900-\\u097f]/,/^[\\x00-\\x7f’…]+$/,/[\\u0d00-\\u0d7f]/];[...Object.values(LN_TXT),...Object.values(LN_WORDS),...LN_FEEL.map(x=>x[1]),...LN_DAILY.map(x=>x[2])].forEach(r=>r.forEach((x,i)=>{if(!script[i].test(x))out.push(i+x)}));return out}"""); assert not bad, bad; p.close()
    for lang, w, h, size in [('ar', 320, 640, 3), ('ur', 390, 844, 1), ('hi', 360, 740, 2), ('tl', 320, 640, 3), ('ml', 320, 640, 3), ('en', 768, 1024, 1), ('en', 1440, 900, 1)]:
        p = page(b, w, h, lang, size)
        fits = lambda what: p.evaluate("""()=>{const bad=[...FS.el.querySelectorAll('button,h1,b,img,.paper-art,.lnshape')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden').filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<-1||r.right>innerWidth+1)}).map(e=>e.className||e.tagName);return FS.el.scrollWidth<=FS.el.clientWidth+1&&!bad.length?null:['wide',...bad]}""") or None
        assert fits('home') is None, (lang, w, 'home', fits('home')); p.evaluate("FS.go('learn')"); assert fits('hub') is None, (lang, w, fits('hub'))
        for game in ['feel', 'match', 'shape', 'count', 'next', 'daily']:
            p.evaluate("FS.cur().lv=2;FS.go('learn')"); p.click(f'[data-act=ln-start][data-id={game}]'); assert fits(game) is None, (lang, w, game, fits(game))
            small = p.evaluate("[...FS.el.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect()).filter(r=>r.height<43.5||r.width<43.5).length"); assert not small, ('big enough to tap', lang, game)
            for q in ['.lnask h1', '.lnpick b', '.lnsay b']: assert p.evaluate(CONTRAST, q) >= 4.5, (lang, q, p.evaluate(CONTRAST, q))
        p.locator('.lnpick button:not([data-i="0"])').first.click(); p.click('.lnpick [data-i="0"]'); p.wait_for_timeout(100)
        r = p.evaluate("(()=>{const r=document.querySelector('.fscv-b.ok').getBoundingClientRect();return [r.top,r.bottom,innerHeight]})()"); assert r[0] >= 0 and r[1] <= r[2] + 1, ('Next is in view after the answer', lang, r)
        assert p.evaluate(CONTRAST, '.lnsay.ok b') >= 4.5; p.screenshot(path=str(SHOTS / f'learn-{SCHEME}-{lang}-{w}.png')); p.close()


def lessons(b):
    p = page(b); p.click('#fsv [data-v=parents]'); assert view(p) == 'parents' and p.locator('.lnless button').count() == 8
    bad = p.evaluate("""()=>{const out=[],script=[/^[\\x00-\\x7f’…]+$/,/[\\u0600-\\u06ff]/,/[\\u0600-\\u06ff]/,/[\\u0900-\\u097f]/,/^[\\x00-\\x7f’…]+$/,/[\\u0d00-\\u0d7f]/];const row=(k,r)=>{if(!Array.isArray(r)||r.length!==6||r.some((x,i)=>!x||!script[i].test(x)))out.push(k)};
      Object.entries(LS_TXT).forEach(([k,r])=>row(k,r));LS_SIGNS.forEach((r,i)=>row('sign'+i,r));for(const x of LESSONS){row(x.id,x.t);row(x.id+' try',x.y);if(x.a)row(x.id+' ask',x.a);if(x.to)row(x.id+' to',x.to[1]);if(x.s.length!==4)out.push(x.id);x.s.forEach((s,i)=>s.forEach((r,j)=>row(x.id+i+j,r)));if(!LS_LINK[x.src])out.push(x.id+' source')}return out}"""); assert not bad, bad
    ok = ('https://openwho.org/', 'https://www.nhs.uk/', 'https://www.hse.ie/', 'https://www.cdc.gov/', 'https://dubaihealth.ae/'); assert all(x[1].startswith(ok) for x in p.evaluate('Object.values(LS_LINK)')), 'official pages only'
    goes = {'talk': "Board.isOpen()", 'morning': "FS.view==='routines'", 'feel': "UI.sheetOpen", 'loud': "FS.view==='sensory'", 'play': "FS.view==='learn'", 'sleep': "FS.view==='routines'", 'food': "UI.sheetOpen"}
    for i in p.evaluate('LESSONS.map(x=>x.id)'):
        p.evaluate("FS.go('parents')"); p.click(f'.lnless [data-id={i}]'); assert p.locator('.lnsteps li').count() == 4 and 'do not replace' in p.inner_text('.lnsrc')
        a = p.locator('.lnsrc a'); assert a.get_attribute('href').startswith(ok) and a.get_attribute('target') == '_blank' and 'noopener' in a.get_attribute('rel')
        for q in ['.lnsteps li', '.lntry p', '.lnsrc', '.lnlink'] + (['.lndoc b'] if p.locator('.lndoc').count() else []): assert p.evaluate(CONTRAST, q) >= 4.5, (i, q)
        if i in goes:
            p.click('[data-act=ls-to]'); p.wait_for_timeout(420); assert p.evaluate(goes[i]), i
            p.evaluate("if(Board.isOpen())Board.close();FS.el.inert=false;if(UI.sheetOpen)UI.closeSheet()"); p.wait_for_timeout(380)
        else: assert not p.locator('[data-act=ls-to]').count()
    p.evaluate("FS.go('lesson','feel')")
    watch_reads(p)
    p.click('.fsread')
    quiet_page(p, True)
    assert 'Big feelings' in p.inner_text('#fsv') and 'quiet corner' in p.inner_text('#fsv')
    p.keyboard.press('Escape'); assert view(p) == 'parents'; p.click('.lnspec'); assert view(p) == 'lnask' and p.locator('.lnsigns li').count() == 3 and p.get_attribute('.lnsos', 'href') == 'tel:998' and p.get_attribute('.lntry a.btn', 'href') == 'https://dubaihealth.ae/welcome-baraem' and 'not a diagnosis' in p.inner_text('#fsv')
    for q in ['.lnsigns li', '.lnsaying', '.lnsos span', '.lntry a.btn']: assert p.evaluate(CONTRAST, q) >= 4.5, q
    p.screenshot(path=str(SHOTS / f'learn-{SCHEME}-ask.png')); p.keyboard.press('Escape'); p.keyboard.press('Escape'); assert view(p) == 'home'; assert not NET, NET; p.close()
    for lang, w, h, size in [('ar', 320, 640, 3), ('ur', 390, 844, 1), ('hi', 320, 640, 3), ('tl', 320, 640, 3), ('ml', 320, 640, 3), ('en', 768, 1024, 1), ('en', 1440, 900, 1)]:
        p = page(b, w, h, lang, size)
        for v in ["'parents'", "'lnask'", "'home'"] + [f"'lesson','{i}'" for i in p.evaluate('LESSONS.map(x=>x.id)')]:
            p.evaluate(f'FS.go({v})'); r = p.evaluate("[FS.el.scrollWidth-FS.el.clientWidth,[...FS.el.querySelectorAll('button,a,h1,h2,p,li,b,strong')].filter(e=>e.offsetParent&&e.textContent.trim()).filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'}).map(e=>e.textContent.slice(0,30))]"); assert r[0] <= 1 and not r[1], (lang, w, v, r)
            low = p.evaluate("[...FS.el.querySelectorAll('button,a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent)"); assert not low, (lang, v, low)
        p.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--disable-webgl'])
    try:
        for part in (play, voice, own, languages, lessons): part(browser)
        assert not ERRORS, ERRORS
    finally: browser.close()
print('Learn and play', SCHEME, 'OK')
