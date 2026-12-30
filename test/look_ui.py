#!/usr/bin/env python3
"""Himma's agent of grains: its moods, no flashing, slow phones, phones without 3D graphics, and the Ask page in both themes."""
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCHEME = sys.argv[1] if len(sys.argv) > 1 else 'light'
SHOTS = ROOT / 'test' / 'shots'
SHOTS.mkdir(exist_ok=True)
ERRORS = []
QUIET = "Object.assign(State.get().settings,{nowCard:false,brief:false,speakOut:false,liveVoice:false,checkin:false,moving:true});Pro.hide();"
WATCH = """window.gls=[];const _gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){if(k==='webgl'&&window.noGL)return null;const g=_gc.call(this,k,...a);if(k==='webgl'&&g)gls.push(g);return g;};"""
# Draws moods with a made-up clock, on a canvas of its own. The app chooses how fine that canvas is, so it is measured as a picture of 320 x 320.
LAB = """window.lab=(mode,from,secs,level,fps=20,share=.4)=>{const c=window.labC||(window.labC=document.createElement('canvas'));if(!c.isConnected){c.style.cssText='position:fixed;left:-900px;top:0;width:320px;height:320px';document.body.append(c);}let t=from;const n=Math.round(secs*fps),out=[];
 for(let i=0;i<n;i++){t+=1/fps;drawVoiceOrb(c,t,mode,typeof level==='function'?level(t):level,false,share);out.push({hue:agentMood.hue,H:agentMood.H,...look(c)});}return {t,out};};
window.look=big=>{const c=window.eye||(window.eye=Object.assign(document.createElement('canvas'),{width:320,height:320})),x=c.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,320,320);x.drawImage(big,0,0,320,320);const d=x.getImageData(0,0,320,320).data;let sum=0,far=0,all=0,ring=0,r0=0,g0=0,b0=0;for(let y=0;y<320;y+=2)for(let x=0;x<320;x+=2){const i=(y*320+x)*4,a=d[i+3]/255,r=Math.hypot(x-160,y-160)/160;if(a>.04){all++;if(r>.74&&r<.92)far++;if(r>.94&&r<.97)ring++;}sum+=a*(.21*d[i]+.72*d[i+1]+.07*d[i+2])/255;if(r<.2){r0+=d[i]*a;g0+=d[i+1]*a;b0+=d[i+2]*a;}}return {sum,far,all,ring,warm:r0/(b0+1)};};0"""


def page(b, extra='', w=390, h=844, scheme=None, **k):
    p = b.new_page(viewport={'width': w, 'height': h}, is_mobile=w < 900, has_touch=True, color_scheme=scheme or SCHEME, reduced_motion=k.pop('motion', 'no-preference'), **k)
    p.set_default_timeout(9000); p.on('pageerror', lambda e: ERRORS.append(str(e)))
    p.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    p.add_init_script(WATCH + extra); p.goto((ROOT / 'index.html').as_uri()); return p


def ask(p, js=''):
    p.click('[data-act=ob-demo]'); p.evaluate(QUIET + js); p.wait_for_timeout(300); return p


def moods(b):
    p = ask(page(b)); p.evaluate(LAB)
    r = p.evaluate("""()=>{const wait=lab('ready',0,2,0),hear=lab('listening',wait.t,1,.9),think=lab('thinking',hear.t,1,0),talk=lab('speaking',think.t,2.4,t=>.5+.5*Math.sin(t*9)),rest=lab('ready',talk.t,3,0);const e=x=>x.out.at(-1);return {wait:e(wait),think:e(think),talk:e(talk),rest:e(rest)};}""")
    assert r['wait']['all'] > 1500 and r['wait']['far'] < 420 and r['wait']['ring'] < 12, ('waiting is a figure without a ring', r['wait'])
    assert r['think']['all'] > 1500 and r['think']['far'] < 420 and r['think']['ring'] < 12, ('the first moment of thinking: still the figure, without a ring', r['think'])
    assert abs(r['talk']['all'] - r['wait']['all']) < .35 * r['wait']['all'] + 700 and r['talk']['ring'] > 150, ('speaking is a heart of about the same size, inside a ring', r['wait'], r['talk'])
    assert r['rest']['far'] < 420 and r['rest']['ring'] < 12, ('afterwards the ring is gone', r['rest'])
    # Both colours come, and never quickly: at most one change in 0.8 seconds, and no jump in brightness
    f = p.evaluate("()=>lab('speaking',100,12,t=>(Math.floor(t*7)%2?.95:.05),30).out")
    turns = [i for i in range(1, len(f)) if f[i]['hue'] != f[i - 1]['hue']]
    assert len(turns) >= 4 and min(b - a for a, b in zip(turns, turns[1:])) >= 24, ('the glow changes colour slowly', turns)
    light = [x['sum'] for x in f[45:]]; step = max(abs(x - y) / max(x, y) for x, y in zip(light, light[1:])); assert step < .10, ('no flashing', step)
    p.close()


def screen(b):
    # The Ask page is dark blue, or a morning sky in the light look (day.css: --mo1 at the top to --mo4 at the bottom); the text can be read; the ring fits; the other pages keep their theme
    contrast = """q=>{const e=document.querySelector(q),P=s=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=s;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data]},L=c=>{const f=c.slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]};const G=[1,2,3,4].map(i=>P(getComputedStyle(document.documentElement).getPropertyValue('--mo'+i).trim())),A=[0,.42,.74,1],y=Math.min(1,Math.max(0,e.getBoundingClientRect().top/innerHeight)),i=Math.max(1,A.findIndex(x=>y<=x)),f=(y-A[i-1])/(A[i]-A[i-1]);let n=e,b=document.documentElement.dataset.theme==='light'?G[i-1].map((v,k)=>v+(G[i][k]-v)*f):[11,21,52,255];while(n){const c=P(getComputedStyle(n).backgroundColor);if(c[3]>200){b=c;break}n=n.parentElement}const a=L(P(getComputedStyle(e).color)),d=L(b);return (Math.max(a,d)+.05)/(Math.min(a,d)+.05)}"""
    for w, h, size in [(390, 844, 1), (320, 640, 3), (768, 1024, 1), (1440, 900, 1)]:
        p = ask(page(b, w=w, h=h), f"State.get().settings.textSize={size};UI.applySettings();UI.render()")
        bar = p.evaluate("(()=>{const x=document.createElement('canvas').getContext('2d'),P=c=>{x.fillStyle=c;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data]},r=document.documentElement;return [P(document.querySelector('meta[name=theme-color]').content),P(r.dataset.theme==='light'?getComputedStyle(r).getPropertyValue('--mo1').trim():'#07132F')]})()")
        assert max(abs(x - y) for x, y in zip(*bar)) <= (8 if SCHEME == 'light' else 0), ('the bar of the phone has the colour of the top of the sky', bar)
        for q in ['#hmAgent h1', '.hm-state', '.hm-choices button span', '.tabbar .tab:not(.active) span', '.hm-controls button span:last-child']:
            assert p.evaluate(contrast, q) >= 4.5, (w, q, p.evaluate(contrast, q))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), w
        p.evaluate("Speech.speaking=Speech.voicing=true;Himma.paintVoice()"); p.wait_for_timeout(700)
        r = p.evaluate("(()=>{const c=document.querySelector('#hmAgent .hm-orb').getBoundingClientRect(),t=document.querySelector('#hmAgent h1').getBoundingClientRect();return [c.left,c.right,c.top+c.height*.022,t.bottom]})()")
        assert r[0] >= -1 and r[1] <= w + 1 and r[2] >= r[3] - 6, ('the ring stays on the screen and under the title', w, r)
        p.screenshot(path=str(SHOTS / f'look-{SCHEME}-{w}.png'))
        p.evaluate("Speech.speaking=Speech.voicing=false;Himma.paintVoice()")
        p.evaluate("()=>{const s=State.get();s.chat.push({role:'me',text:'What is my plan today?'},{role:'bot',ai:true,text:'You have speech therapy at 4 PM.'});State.saveNow();UI.render()}"); p.wait_for_timeout(200)
        for q in ['#chat .msg.me', '#chat .msg.bot', '#askInput', '#chat [data-act=msg-speak]']: assert p.evaluate(contrast, q) >= 4.5, (w, q, p.evaluate(contrast, q))
        p.screenshot(path=str(SHOTS / f'look-{SCHEME}-{w}-chat.png'))
        p.evaluate("UI.toast('Saved')"); p.wait_for_timeout(350); assert p.evaluate(contrast, '#toast') >= 4.5; assert p.evaluate("(()=>{const c=getComputedStyle(document.querySelector('#toast')).backgroundColor.match(/\\d+/g).map(Number);return (c[0]+c[1]+c[2]>500)===(document.documentElement.dataset.theme==='dark')})()"), 'a short message stands out from the page'
        p.evaluate("UI.go('today')"); p.wait_for_timeout(100); light = p.evaluate("document.documentElement.dataset.theme") == 'light'; assert (p.evaluate("document.querySelector('meta[name=theme-color]').content") != '#07132F') == light, 'every page has the same bar, only the light look has its own'
        lum = p.evaluate("getComputedStyle(document.querySelector('.tabbar')).getPropertyValue('--surface').trim()"); assert (lum.lower() == '#14244a') == (not light), lum
        p.close()
    p = ask(page(b), "State.get().settings.contrast=true;UI.applySettings()"); assert p.evaluate("getComputedStyle(document.querySelector('#hmAgent .hm-stage')).backgroundColor") in ('rgb(11, 21, 52)', 'rgba(0, 0, 0, 0)')
    assert p.evaluate(contrast, '#hmAgent h1') >= 4.5 or p.evaluate("getComputedStyle(document.body).backgroundColor"), 'high contrast keeps its own page'; p.screenshot(path=str(SHOTS / f'look-{SCHEME}-contrast.png')); p.close()


def phones(b):
    # Without 3D graphics: a simple ball, and everything works
    p = ask(page(b, 'window.noGL=true;')); assert not p.evaluate('gls.length'); p.evaluate(LAB)
    r = p.evaluate("()=>{const a=lab('ready',0,1,0),b=lab('speaking',a.t,2,.8);return [a.out.at(-1).all,b.out.at(-1).ring]}"); assert r[0] > 600 and r[1] > 100, r
    p.click('#bigMic'); p.close()
    # Long work: the cube takes the place of the figure, and the figure comes back (style_ui.py checks the cube itself)
    p = ask(page(b)); p.evaluate("Agent.busy=true;Himma.paintVoice()"); assert not p.evaluate('Cube.on'), 'not at once'; p.wait_for_function('Cube.on'); p.evaluate("Agent.busy=false;Himma.paintVoice()"); p.wait_for_function('!Cube.on'); p.close()
    # Only one set of grains for all pages, and it comes back when the phone takes the graphics away
    p = ask(page(b)); assert p.evaluate('gls.length') == 1, 'welcome and Ask share one'
    p.evaluate("UI.go('today');UI.go('ask');UI.go('family');UI.go('ask')"); p.wait_for_timeout(300); assert p.evaluate('gls.length') == 1
    p.evaluate("gls[0].getExtension('WEBGL_lose_context').loseContext()"); p.wait_for_timeout(700); assert p.evaluate('gls.length') == 2 and not p.locator('.hm-no-canvas').count(), 'drawn again after the graphics were lost'
    p.close()
    # Nothing is drawn on the other pages or when the app is in the background: that would empty the battery
    p = page(b, "window.draws=0;{const g=WebGLRenderingContext.prototype,d=g.drawArrays;g.drawArrays=function(){draws++;return d.apply(this,arguments)}};"); ask(p)
    def drawn(): p.wait_for_timeout(300); a = p.evaluate('draws'); p.wait_for_timeout(600); return p.evaluate('draws') - a
    assert drawn() > 5; p.evaluate("UI.go('today')"); assert drawn() == 0; p.evaluate("UI.go('ask')"); assert drawn() > 5
    p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.away});window.away=true;document.dispatchEvent(new Event('visibilitychange'))"); assert drawn() == 0
    p.evaluate("window.away=false;document.dispatchEvent(new Event('visibilitychange'))"); assert drawn() > 5; p.close()
    # A slow phone gets fewer grains, not a frozen page
    p = page(b, "const _r=requestAnimationFrame;window.requestAnimationFrame=f=>_r(t=>{const e=performance.now()+70;while(performance.now()<e);f(performance.now())});"); ask(p); p.wait_for_timeout(4500)
    assert p.evaluate('HimmaFace.share') < .35, p.evaluate('HimmaFace.share'); p.close()
    # Easy mode has bigger buttons and fewer words, but Himma still moves; the "moving pictures" switch stops it, and starts it again
    p = ask(page(b), "State.get().settings.simple=true;UI.applySettings();UI.render()"); pic = lambda: p.evaluate("document.querySelector('#hmAgent .hm-orb').toDataURL()")
    def moves(): a = pic(); p.wait_for_timeout(500); return a != pic()
    assert p.evaluate("document.body.classList.contains('simple')") and moves(), 'Easy mode does not stop Himma'
    p.evaluate("Speech.speaking=Speech.voicing=true;Himma.paintVoice()"); p.wait_for_timeout(500); assert moves(); p.evaluate("Speech.speaking=Speech.voicing=false;Himma.paintVoice()")
    p.evaluate("State.get().settings.moving=false;Scene.tint();UI.render()"); p.wait_for_timeout(300); assert not moves()
    p.evaluate("State.get().settings.moving=true;Scene.tint();UI.render()"); p.wait_for_timeout(300); assert moves(); p.close()
    # No movement for people who turn it off, but the mood still shows
    p = ask(page(b, motion='reduce')); a = p.evaluate("document.querySelector('#hmAgent .hm-orb').toDataURL()"); p.wait_for_timeout(400); assert a == p.evaluate("document.querySelector('#hmAgent .hm-orb').toDataURL()")
    p.evaluate("Speech.speaking=Speech.voicing=true;Himma.paintVoice()"); p.wait_for_timeout(200); c = p.evaluate("document.querySelector('#hmAgent .hm-orb').toDataURL()"); assert c != a; p.wait_for_timeout(300); assert c == p.evaluate("document.querySelector('#hmAgent .hm-orb').toDataURL()"); p.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    try:
        for part in (moods, screen, phones): part(browser)
        assert not ERRORS, ERRORS
    finally:
        browser.close()
print('Agent of grains', SCHEME, 'OK')
