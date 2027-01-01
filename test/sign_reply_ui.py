from pathlib import Path
fit=Path("test/fit_ui.py").read_text()
exec(fit[:fit.index("try:\n  with sync_playwright")])
def a(p,t):p.locator('#sign [data-act='+t+']').first.click();p.wait_for_timeout(190)
def verify(p,name):
 assert not errors,errors
 assert p.evaluate("!document.querySelector('#sign.show') || Sign.el.scrollWidth<=innerWidth+2"),name
 p.screenshot(path='test/shots/'+name+'.png')
 print("OK",name)
with sync_playwright() as pw:
 b=pw.chromium.launch(args=ARGS)
 for typ,init,w,hh,size in [('web',WEB,390,844,1),('phone',APP,320,568,2)]:
    p=fresh(b,init,w,hh,size);p.set_default_timeout(15000)
    p.evaluate("""() => {
        State.get().settings.himmaVoice = true; window.signClips = [];
        const start = Speech.cue;
        Speech.cue = function(kind, text) {
            if (kind==='start' && Speech.audio?.src.startsWith('blob:')) signClips.push(text);
            return start.apply(this,arguments);
        };
    }""")
    p.evaluate("""async()=>{State.get().person.age=30;State.get().user.role='self';State.get().person.needs=['hearing'];State.save();UI.applySettings();await SignDB.told();let f=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);window.asks=0;Sign.manual=true;navigator.mediaDevices.getUserMedia=(x)=>{asks++;return f(x)};Fit.open('listens');Cap.put('Good afternoon!',true);said.length=0;}""")
    p.wait_for_timeout(300);verify(p,typ+"-captions")
    assert not p.evaluate(STICK),p.evaluate(STICK)
    p.fill('#flT','blue notes');tap(p,'sg-reply')
    assert p.evaluate("Sign.view==='start'&&!Cap.on&&!Mic.active&&asks===0&&Overlays.top().get()===Sign")
    verify(p,typ+"-start")
    a(p,'sg-list');a(p,'sg-back');assert p.evaluate("Sign.view==='start'&&!asks")
    a(p,'sg-start');p.wait_for_function("Sign.live")
    assert p.evaluate("asks===1&&!Cap.on")
    p.evaluate("""()=>{Sign.res={items:[{id:'thanks'}]};Sign.go('res')}""")
    assert p.evaluate("!Sign.stream&&!said.length")
    verify(p,typ+"-signready")
    a(p,"sg-show");assert "Thank you." in p.inner_text("#sign .sgcard")
    assert p.evaluate("!said.length");a(p,'sg-back')
    a(p,"sg-type");p.fill("#sgDraft","Look <here> please");a(p,"sg-show")
    assert "Look <here> please" in p.inner_text("#sign .sgcard")
    assert p.evaluate("!said.length");a(p,"sg-done")
    assert p.evaluate("!Sign.isOpen()&&Fit.isOpen()&&!Cap.on&&!Mic.active&&$('#flT').value==='blue notes'")
    assert "Good afternoon!" in p.inner_text("#flCap")
    tap(p,"fl-show");assert "blue notes" in p.inner_text("#sign")
    if typ=='web': p.go_back()
    else: p.evaluate("HimmaNative.back()")
    p.wait_for_timeout(400)
    assert p.evaluate("!Sign.isOpen()&&Fit.isOpen()&&!Cap.on"),p.evaluate("[Sign.view,Fit.view,Cap.on,Overlays.stack]")
    tap(p,"sg-interpreter");assert "interpreter" in p.inner_text("#sign .sgcard")
    verify(p,typ+"-request")
    a(p,"sg-captions")
    assert p.evaluate("Cap.on&&!Sign.isOpen() && !said.length")
    tap(p,"sg-reply")
    p.evaluate("()=>{Sign.res={items:[{id:'thanks'}]};Sign.go('res')}")
    a(p,"sg-yes");p.wait_for_timeout(230)
    p.wait_for_function('Sign.res.said && !Speech.speaking')
    assert p.evaluate('[said,signClips]') == [[],['Thank you']]
    p.evaluate("()=>{Sign.res={items:[{id:'hello'},{id:'thumb'}]};Sign.draw()}")
    a(p,'sg-yes')
    p.wait_for_function('Sign.res.said && !Speech.speaking')
    assert p.evaluate('[said,signClips]') == [[],['Thank you','Hello','Good']]
    p.evaluate("()=>{State.get().settings.himmaVoice=false;Sign.res={items:[{id:'thanks'}]};Sign.draw()}")
    a(p,'sg-yes')
    assert p.evaluate('!Sign.res.said && !Speech.speaking && !said.length && signClips.length===3')
    p.evaluate("State.get().settings.himmaVoice=true")
    a(p,"sg-show");a(p,"sg-done");tap(p,"ft-back")
    assert p.evaluate("!Sign.isOpen()&&!Fit.isOpen()&&!Cap.lines.length&&!Sign.draft&&!Sign.staffWords&&!/blue notes|Good afternoon|Look <here>/.test(JSON.stringify(localStorage))")
    p.evaluate("""()=>{State.get().settings.kidLock=true;State.get().person.age='7';State.save();Fit.open('listens');said.length=0}""")
    assert not p.locator('#fit [data-act=fl-say]').count()
    tap(p,'sg-reply');assert not p.locator('#sign [data-act=sg-teach]').count()
    p.evaluate("()=>{Sign.res={items:[{id:'thanks'}]};Sign.go('res')}")
    assert not p.locator('#sign [data-act=sg-yes]').count()
    assert p.evaluate("!said.length && !bodies.length");verify(p,typ+"-child")
    p.context.close()
 print("errors",errors)
