#!/usr/bin/env python3
"""Himma's figure (the star, also while she speaks): shape and size, taps with sound and vibration, earlier chat, no repeats on Family, one move to dark."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SCHEME = sys.argv[1] if len(sys.argv) > 1 else 'light'
SHOTS = ROOT / 'test' / 'shots'; SHOTS.mkdir(exist_ok=True)
ERRORS = []
INIT = """window.SpeechRecognition=class{start(){setTimeout(()=>this.onstart&&this.onstart(),5);}abort(){}stop(){}};window.vib=[];navigator.vibrate=p=>{vib.push(p);return true};window.notes=0;{const s=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(t){notes++;return s.call(this,t)}};"""
QUIET = "Object.assign(State.get().settings,{nowCard:false,brief:false,liveVoice:false,checkin:false,speakOut:false,moving:true});Pro.hide();"
# The figure on a canvas of 320 points, as on a phone. The app chooses how fine the canvas is, so it is measured as a picture of 320 x 320.
MEASURE = """()=>{const c=document.createElement('canvas');c.style.cssText='position:fixed;left:-900px;top:0;width:320px;height:320px';document.body.append(c);let t=500;const eye=Object.assign(document.createElement('canvas'),{width:320,height:320}),ex=eye.getContext('2d',{willReadFrequently:true}),res={},see=()=>{ex.clearRect(0,0,320,320);ex.drawImage(c,0,0,320,320);const d=ex.getImageData(0,0,320,320).data;let s=0,l=320,r=0,a0=320,b0=0;const wide=y=>{let n=0;for(let x=0;x<320;x++)if(d[(y*320+x)*4+3]>90&&Math.hypot(x-160,y-160)<140)n++;return n};for(let y=0;y<320;y+=2)for(let x=0;x<320;x+=2){const i=(y*320+x)*4,a=d[i+3];if(Math.hypot(x-160,y-160)>140)continue;s+=a*(d[i]*.21+d[i+1]*.72+d[i+2]*.07);if(a>90){l=Math.min(l,x);r=Math.max(r,x);a0=Math.min(a0,y);b0=Math.max(b0,y)}}const H=b0-a0,mid=d[((a0+4)*320+Math.round((l+r)/2))*4+3];return {s,w:r-l,h:H,top:wide(Math.round(a0+H*.25)),low:wide(Math.round(a0+H*.9)),dip:mid<90}};
 const run=(name,m,sec,lv,late)=>{const o=[];if(late)agentMood.since=t-60;for(let i=0;i<sec*30;i++){t+=1/30;if(!late)agentMood.since=t;drawVoiceOrb(c,t,m,lv(t),false,.4);if(i>30)o.push(see())}let st=0;for(let i=1;i<o.length;i++)st=Math.max(st,Math.abs(o[i].s-o[i-1].s)/Math.max(o[i].s,o[i-1].s));const v=k=>o.map(x=>x[k]);res[name]={step:st,swing:Math.max(...v('s'))/Math.min(...v('s')),w:[Math.min(...v('w')),Math.max(...v('w'))],h:[Math.min(...v('h')),Math.max(...v('h'))],heart:o.every(x=>x.low<x.top*.5&&x.dip)}};
 const loud=t=>Math.floor(t*7)%2?.95:.05;run('ready','ready',4,()=>0);run('listening','listening',3,loud);run('thinking','thinking',2,()=>0);run('speaking','speaking',4,loud);run('asleep','ready',3,()=>0,true);return res}"""


def page(b, extra='', **k):
    p = b.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, color_scheme=SCHEME, **k); p.set_default_timeout(9000)
    p.on('pageerror', lambda e: ERRORS.append(str(e))); p.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    p.add_init_script(INIT + extra); p.goto((ROOT / 'index.html').as_uri()); return p


def start(p): p.click('[data-act=ob-demo]'); p.evaluate(QUIET + "UI.go('ask')"); p.wait_for_timeout(400); return p


def heart(b):
    for no3d in (False, True):
        p = start(page(b, "{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl'?null:g.call(this,k,...a)}};" if no3d else '')); r = p.evaluate(MEASURE)
        for k, v in r.items():
            assert v['step'] < .10, ('no flashing', no3d, k, v)
        if not no3d:
            w = r['speaking']['w'] + r['ready']['w']; hh = r['speaking']['h'][1:] + r['ready']['h'][1:]
            assert max(w) < min(w) * 1.3 and max(hh) < min(hh) * 1.16, ('she keeps her figure while she talks', r)
            assert not r['speaking']['heart'], ('the star, not a heart', r['speaking'])
        p.close()


def taps(b):
    p = start(page(b)); n0 = p.evaluate('[Cue.n, vib.length]'); cue = lambda: p.evaluate('n0 => [Cue.last, Cue.n - n0[0], vib.length - n0[1], notes]', n0)
    p.click('#bigMic'); a = cue(); assert a[:3] == ['listen', 1, 1] and a[3] > 0 and p.evaluate('Mic.active'), a
    p.click('#bigMic'); a = cue(); assert a[:3] == ['stop', 2, 2] and not p.evaluate('Mic.active'), a
    p.evaluate('Agent.busy = true'); p.click('#bigMic'); a = cue(); assert a[:3] == ['tap', 3, 3], ('she felt it, also when busy', a); p.evaluate('Agent.busy = false')
    p.evaluate("UI.go('family'); Easy.open('set-voice')"); p.wait_for_timeout(300); sw = p.locator('#s-family [data-act=tog-cue]'); assert sw.get_attribute('aria-checked') == 'true'; sw.click()
    p.evaluate("UI.go('ask')"); p.wait_for_timeout(200); n = cue(); p.click('#bigMic'); assert cue() == n and p.evaluate('Mic.active'), 'switched off: silent and still, but she listens'
    assert p.evaluate("['en','ar','ur','hi','tl','ml'].every(l => STR[l].cueSet && STR[l].cueNote && STR[l].ocShow && STR[l].ocHide)"); p.close()


def chat(b):
    p = start(page(b)); p.evaluate("State.get().chat.push({role:'me',text:'OLD QUESTION'},{role:'bot',ai:true,text:'OLD ANSWER'}); State.saveNow(); UI.render()"); p.reload(); p.evaluate(QUIET + "UI.go('ask')"); p.wait_for_timeout(500)
    p.evaluate("State.get().chat.push({role:'me',text:'NEW QUESTION'},{role:'bot',ai:true,text:'NEW ANSWER'}); State.saveNow(); document.body.classList.remove('hm-front'); UI.render()"); p.wait_for_timeout(300)
    see = lambda s: p.locator('#chat .msg', has_text=s).first.is_visible()
    assert see('NEW ANSWER') and not see('OLD ANSWER'), 'only the new talk'; p.screenshot(path=str(SHOTS / f'heart-{SCHEME}-chat.png'))
    p.click('#oldChat'); assert see('OLD ANSWER') and see('NEW ANSWER'); p.click('#oldChat'); assert not see('OLD ANSWER')
    assert p.evaluate("State.get().chat.some(m => m.text === 'OLD ANSWER')"), 'hidden, not deleted'
    # an answer that comes while the big heart is open is never hidden
    p.evaluate("UI.go('today'); UI.go('ask')"); p.wait_for_timeout(300); assert p.evaluate("document.body.classList.contains('hm-front')")
    p.evaluate("State.get().chat.push({role:'bot',ai:true,text:'FRESH ANSWER'}); State.saveNow(); UI.renderAsk(); Himma.paintVoice(); UI.renderAsk()"); assert see('FRESH ANSWER') and not see('NEW ANSWER')
    # Undo for something she did stays one tap away after leaving and coming back
    p.evaluate("(()=>{const s=State.get(); s.undo={id:'u1',ops:[]}; s.chat.push({role:'bot',ai:true,text:'SAVED IT',undoId:'u1'}); State.saveNow(); UI.go('today')})()"); p.wait_for_timeout(200); p.evaluate("UI.go('ask')"); p.wait_for_timeout(400)
    assert not p.locator('[data-act=ai-undo]').is_visible(); p.click('#oldChat'); p.click('[data-act=ai-undo]'); p.wait_for_timeout(200); assert not p.evaluate('!!State.get().undo'); p.close()


def family(b):
    p = start(page(b)); p.evaluate("UI.go('family')"); p.wait_for_timeout(300)
    acts = p.evaluate("[...document.querySelectorAll('#s-family [data-act]')].filter(e => e.offsetParent).map(e => e.dataset.act)")
    assert 'lost' in acts and 'qr-open' in acts and not {'fs-open', 'open-board', 'emergency', 'open-ecard', 'ecard'} & set(acts), acts; p.screenshot(path=str(SHOTS / f'heart-{SCHEME}-family.png'))
    for simple in ('false', 'true'):
        p.evaluate(f"State.get().settings.simple = {simple}; UI.applySettings(); UI.go('today'); UI.render()"); p.wait_for_timeout(300)
        for a in ('fs-open', 'open-board'): p.evaluate("UI.go('services')"); p.wait_for_timeout(150); assert p.locator(f'#s-services [data-act={a}]').first.is_visible(), ('on Services', a, simple)
    p.close()


def dark(b):
    p = start(page(b)); p.evaluate("(()=>{State.saveNow();const s=JSON.parse(localStorage['himma.v1']);s.settings.theme='light';delete s.settings.darkOnce;window.keep=JSON.stringify(s)})()"); old = p.evaluate('keep')
    q = page(b, f"if(!localStorage.testOnce){{localStorage.testOnce=1;localStorage['himma.v1']={json.dumps(old)}}};"); q.wait_for_timeout(300)
    theme = lambda: q.evaluate('document.documentElement.dataset.theme'); assert theme() == 'dark', 'an old light choice moves to dark blue one time'
    q.evaluate("Act['set-theme']({dataset:{v:'light'}}); 0"); q.wait_for_timeout(400); assert theme() == 'light' and q.evaluate("(s => s.theme === 'light' && s.darkOnce === true)(JSON.parse(localStorage['himma.v1']).settings)"), 'choosing Light again is saved'; q.close(); p.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    try:
        for part in (heart, taps, chat, family, dark): part(browser); print(part.__name__, 'ok', flush=True)
        assert not ERRORS, ERRORS
    finally: browser.close()
print('Heart', SCHEME, 'OK')
