#!/usr/bin/env python3
"""The same offline portrait must talk both with and without WebGL."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SCHEME = sys.argv[1] if len(sys.argv)>1 else 'light'

# Simulate the phone speech clock without starting a microphone or contacting a voice service.
SETUP = r"""
window.voices = [];
Object.defineProperty(window, 'speechSynthesis', {value:{
  getVoices(){return []}, cancel(){}, speak(u){voices.push(u)}
}});
window.draws = [];
const original = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function(kind, opts) {
  if (kind === 'webgl' && window.withoutGL) return null;
  const ctx = original.call(this,kind,opts);
  if (!ctx || !this.classList.contains('hm-avatar') || ctx.observed) return ctx;
  ctx.observed = true;
  if (kind === 'webgl') {
    window.portraitGL=ctx;
    const uniform = ctx.uniform1f.bind(ctx), loc=ctx.getUniformLocation.bind(ctx);
    const jaw = new WeakSet();
    ctx.getUniformLocation = (p,name) => {
      const u=loc(p,name);
      if (name==='jaw' && u) jaw.add(u);
      return u;
    };
    ctx.uniform1f = (u,v) => { if (jaw.has(u)) draws.push(v); return uniform(u,v); };
  } else if(kind==='2d') {
    window.portrait2D=ctx;
    const fill=ctx.fill.bind(ctx);
    ctx.fill = (...args)=>{ if(ctx.fillStyle==='#031329')draws.push(1);return fill(...args); };
  }
  return ctx;
};
"""

def check(browser, software):
    p = browser.new_page(viewport={'width':390,'height':804}, is_mobile=True, has_touch=True,
                         color_scheme=SCHEME, reduced_motion='no-preference', service_workers='block')
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
    p.add_init_script('window.withoutGL=' + str(software).lower() + ';' + SETUP)
    p.goto((ROOT/'index.html').as_uri())
    p.evaluate("Object.assign(State.get().settings,{moving:true,nowCard:false,brief:false,simple:false,speakOut:false,naturalVoice:false})")
    p.click('[data-act=ob-demo]')
    p.click('[data-act=hm-type]')
    p.evaluate("""() => {
      State.get().chat.push({role:'me',text:'Hello.'},
        {role:'bot',text:'Hello. How can I help you today?',ai:true,choices:['Try a plan','Find a guide','Check my tasks']});
      UI.renderAsk();
    }""")
    expect(p.locator('body.hm-chat .topbar [data-act=hm-more]')).to_be_visible()
    expect(p.locator('.tabbar')).to_be_hidden()
    expect(p.locator('.ezq')).to_be_hidden()
    expect(p.locator('#chat .choice:visible')).to_have_count(1)
    p.locator('#chat .choices summary').click()
    expect(p.locator('#chat .choice:visible')).to_have_count(3)
    expect(p.locator('#hmAgent .hm-avatar')).to_be_visible()
    assert p.evaluate('!!window.portrait2D' if software else '!!window.portraitGL')
    listen=p.locator('#chat [data-act=msg-speak]').last
    listen.click()
    p.wait_for_function('voices.length>0')
    assert not p.evaluate('Speech.voicing'), 'queued speech must be quiet'
    p.evaluate('draws.length=0; voices.at(-1).onstart(); voices.at(-1).onboundary({charIndex:7})')
    p.wait_for_function('draws.some(v=>v>.28)',timeout=7500)
    assert p.evaluate('Speech.voicing')
    expect(listen).to_have_accessible_name('Stop')
    listen.click()
    p.evaluate('voices.at(-1).onboundary({charIndex:12});draws.length=0')
    p.wait_for_timeout(410)
    assert p.evaluate('!Speech.voicing && !Speech.speaking && !draws.some(v=>v>.01)')
    if not software:
        p.evaluate("portraitGL.getExtension('WEBGL_lose_context').loseContext()")
        p.wait_for_function('!!window.portrait2D')
        expect(p.locator('#hmAgent .hm-avatar')).to_be_visible()
        listen.click()
        p.wait_for_function('voices.length>1')
        p.evaluate('draws.length=0; voices.at(-1).onstart()')
        p.wait_for_function('draws.some(v=>v>.1)')
        p.evaluate('voices.at(-1).onend()')
    p.emulate_media(reduced_motion='reduce')
    expect(p.locator('#hmAgent .hm-art')).to_be_visible()
    expect(p.locator('#hmAgent .hm-avatar')).to_be_hidden()
    p.click('.topbar [data-act=hm-home]')
    expect(p.locator('#s-today.active')).to_be_visible()
    assert not errors,errors
    p.close()


with sync_playwright() as w:
    b=w.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
                              '--disable-gpu-compositing','--disable-accelerated-2d-canvas'])
    try:
        for mode in (True,False): check(b,mode)
    finally:
        b.close()
print('Portrait',SCHEME,'OK')
