"""Personal Ask and private staff replies on a local, simulated phone, no live services."""
from people_ui import ThreadingHTTPServer, Thread, Page, sync_playwright, ACCESS_PHONE, SEED, ACCESS_RESET, LOOK
import json
from pathlib import Path

def test():
 with ThreadingHTTPServer(('127.0.0.1',0),Page) as server, sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  url=f'http://127.0.0.1:{server.server_port}/index.html'
  b=pw.chromium.launch(args=['--disable-webgl'])
  ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,locale='en-US',timezone_id='Asia/Dubai',color_scheme=LOOK,user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36',reduced_motion='reduce',service_workers='block')
  ctx.route('**/*',lambda r:r.continue_() if r.request.url==url else r.abort())
  ctx.add_init_script(ACCESS_PHONE)
  p=ctx.new_page()
  p.set_default_timeout(15000); p.set_default_navigation_timeout(60000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(url)
  seed=p.evaluate(SEED,LOOK)
  p.add_init_script('localStorage.clear();localStorage.setItem("himma.v1",'+json.dumps(seed)+');')
  p.reload()
  tabs=['today','community','ask','services','family']
  def check_tabs():
   p.wait_for_function("""tabs=>tabs.every(tab=>{
    const b=document.querySelector('.tabbar .tab[data-tab="'+tab+'"]');
    if(!b || b.disabled)return false;
    const r=b.getBoundingClientRect();
    return r.width>0 && r.height>0 && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   })""",arg=tabs)
  def classic():
   p.wait_for_selector('body.hm-front #hmAgent:not([data-hp]) #readBtn[role=switch]')
   check_tabs()
   assert p.evaluate("document.querySelector('#readBtn').getAttribute('aria-checked')===String(!Quiet.on)")
  def use(name,tools=True):
   p.evaluate(ACCESS_RESET,[name,False,seed])
   classic()
   if tools:
    p.evaluate("Act['hp-panel']()")
    p.wait_for_selector('#hmAgent[data-hp] #mdGo.hp-body')
    check_tabs()
  def click(action,area='#hmAgent[data-hp]'):
   p.locator(area+' [data-act="'+action+'"]:visible').first.click()
   p.wait_for_timeout(230)
  use('autism',tools=False)
  quiet=p.evaluate('Quiet.on')
  for expected in [not quiet,quiet]:
   p.locator('#readBtn').click()
   p.wait_for_function("expected=>Quiet.on===expected && document.querySelector('#readBtn').getAttribute('aria-checked')===String(!expected)",arg=expected)
  for tab in tabs:
   if tab=='ask':continue
   p.locator('.tabbar .tab[data-tab='+tab+']').click()
   p.wait_for_function('tab=>UI.tab===tab',arg=tab)
   p.locator('.tabbar .tab[data-tab=ask]').click()
   classic()
  click('md-day','#mdGo')
  p.wait_for_function("Fit.view==='steps' && Guide1.id==='day'")
  click('ft-back','#fit')
  if p.evaluate('Fit.isOpen()'): click('ft-back','#fit')
  classic()
  click('md-more','#hmAgent')
  click('hp-panel','#fit')
  for expected in [not quiet,quiet]:
   click('hp-voice')
   assert p.locator('.hp-top [role=switch]').get_attribute('aria-checked')==str(not expected).lower()
  p.locator('#mdGo [data-rk=stop]').click()
  classic()
  assert p.evaluate('Quiet.on')==quiet
  print('OK voice on/off, all five tabs, My day, More → My tools → Stop returns to Himma')
  for size in [(390,844),(320,568)]:
   p.set_viewport_size(dict(zip(('width','height'),size)))
   for name in 'intellectual speech adhd reading emotional chronic autism vision hearing deafblind mobility parent autism+hearing mobility+speech vision+hearing'.split():
    use(name)
    assert not errors, errors
    assert p.locator('.hp-foot [data-act=open-ecard]').is_visible()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
    wrong=p.evaluate("""()=>[...document.querySelectorAll('.hp-top button,.hp-body button,.hp-foot button')].filter(b=>{let r=b.getBoundingClientRect();return r.width>0&&(r.x< -1||r.right>innerWidth+1||r.height<43)}).map(b=>b.innerText)""")
    assert not wrong,(name,wrong)
    if 'hearing' in name or 'deafblind' in name:
     assert not p.locator('#bigMic').is_visible() and p.locator('#mdGo [data-act=sg-reply]').is_visible(),name
    if name=='parent':assert 'Sami' in p.inner_text('#mdGo') and 'DemoMed' not in p.inner_text('#mdGo')
   print('OK 15 layouts at',size,LOOK)
  p.set_viewport_size({'width':390,'height':844})
  use('hearing')
  click('sg-reply')
  assert p.evaluate("Sign.view==='start'&&!Sign.live&&!Mic.active")
  click('sg-done' if p.locator('#sign [data-act=sg-done]').count() else 'sg-back','#sign')
  click('hp-write')
  assert p.evaluate("document.activeElement.id==='sgDraft'")
  secret='My sample staff reply <demo>'
  p.fill('#sgDraft',secret)
  click('sg-show','#sign')
  assert secret in p.inner_text('#sign')
  click('sg-done','#sign')
  assert p.evaluate("!Sign.draft&&!Sign.staffWords&&!spy.ai.length&&!State.get().chat.length&&!JSON.stringify(localStorage).includes('sample staff reply')")
  click('sg-interpreter')
  assert 'interpreter' in p.inner_text('#sign .sgcard') and not p.evaluate('spy.calls.length')
  click('sg-done','#sign')
  print('OK private replies, camera stays off, interpreter request')
  use('speech')
  click('hp-phrase')
  assert 'I need water' in p.inner_text('#mdGo') and not p.evaluate('spy.calls.length')
  click('hp-show');click('hp-close')
  click('hp-type')
  p.fill('#hpInput','Please wait')
  p.get_by_text('Use these words',exact=True).click()
  p.wait_for_timeout(350)
  assert 'Please wait' in p.inner_text('#mdGo'),p.inner_text('#mdGo')
  print('OK silent speech board, typing and preview')
  use('mobility+speech')
  assert p.evaluate("AskFit.S().micWait===30 && AskPanel.choice()==='speech'")
  click('hp-layout')
  p.locator('#sheet [data-kind=mobility]').click()
  p.wait_for_timeout(450)
  assert p.evaluate("AskFit.S().micWait===30 && AskPanel.choice()==='mobility'")
  assert p.locator('#bigMic').is_visible()
  print('OK combined preferences')
  use('autism');click('hp-routine');assert 'Back to my day' in p.inner_text('#mdGo')
  click('hp-routine')
  use('chronic');click('hp-seat');assert 'sit' in p.inner_text('#mdGo')
  click('hp-close');click('hp-pause');click('hp-resume')
  use('parent');click('md-more','.hp-foot')
  p.locator('#fit [data-act=hp-nav][data-tab=family]').click()
  p.wait_for_function("UI.tab==='family'")
  assert not errors,errors
  print('OK day break, seat, pause, More and Family')
  b.close()
  server.shutdown()
if __name__=='__main__':test()
