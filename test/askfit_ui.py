#!/usr/bin/env python3
"""The Ask page fits the person, and Parent mode (askfit.js): A she asks first, B the four pages and two types together, C change back, D Parent mode, E the menu is hidden, F small screens.
usage: python3 test/askfit_ui.py [dark|light] [port] [A-F…] [shots folder]     Made-up people only. No real AI, microphone or voice."""
import subprocess, sys, time, pathlib, json, datetime, os
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = next((a for a in sys.argv[1:] if a in ("dark", "light")), "dark"); PORT = int(next((a for a in sys.argv[1:] if a.isdigit()), 9721)); ONLY = [a for a in sys.argv[1:] if len(a) == 1 and a in "ABCDEF"]
PICS = next((pathlib.Path(a) for a in sys.argv[1:] if "/" in a), OUT)
import atexit
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); atexit.register(lambda: srv.kill()); time.sleep(1.5); bad = []; errors = []; voiced = []
def ok(c, n, note=""): print(("  ok   " if c else "  FAIL ") + n + ("" if c else f"   {note}")); c or bad.append(n)
def sect(k): return not ONLY or k in ONLY
UA = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36"
_src = (ROOT / "test" / "hear_ui.py").read_text(); exec(_src[_src.index("# a pretend AI:"):_src.index("chat = lambda p:")])
ARGS = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"]
def need(p, l, age="30"): p.evaluate("([l,a])=>{const s=State.get();s.person.needs=l;s.person.age=a;State.saveNow();UI.go('ask')}", [l, age]); p.wait_for_timeout(200)
def fit(p): p.evaluate("AskFit.S().askFit=true;AskFit.wear()"); p.wait_for_timeout(300)
S = lambda p, k: p.evaluate("k=>State.get().settings[k]", k); cls = lambda p: p.evaluate("[...document.body.classList].filter(c=>/^md-/.test(c)).join()")
def send(p, x, ms=800): p.evaluate("x=>{UI.tab==='ask'||UI.go('ask');$('#askInput').value=x;Act.send()}", x); p.wait_for_timeout(ms)
last = lambda p: p.evaluate("State.get().chat.slice(-1)[0]?.text||''"); shot = lambda p, n: p.screenshot(path=str(PICS / f"askfit-{SCHEME}-{n}.png"))
SEEN = "a=>{const e=document.querySelector(a);if(!e)return false;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!r.width&&(e===x||e.contains(x))}"
STICK = "()=>{const W=innerWidth;return [...document.querySelectorAll('#hmAgent *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).visibility!=='hidden'&&(r.right>W+1||r.left<-1)&&!e.closest('svg,canvas,.hm-stage,.paper-art,.sr,.hm-sky-dots')}).map(e=>e.tagName+'.'+e.className+':'+e.textContent.slice(0,24)).slice(0,5)}"
SMALL = "()=>[...document.querySelectorAll('#hmAgent button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&getComputedStyle(b).visibility!=='hidden'&&(r.height<44||r.width<44)}).map(b=>b.id||b.dataset.act)"
OVER = "()=>{const l=['#mdPill','#readBtn','.hm-copy h1','#bigMic .hm-state','#mdGo','.hm-row .gtsee','#mdEm','.hp-top','.hp-foot'].map(s=>[s,document.querySelector('#hmAgent '+s)]).filter(x=>x[1]&&x[1].getBoundingClientRect().width).map(([s,e])=>[s,e.getBoundingClientRect()]),o=[];for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i][1],b=l[j][1];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2)o.push(l[i][0]+' x '+l[j][0])}return o}"
MORE = ".hp-foot [data-act=md-more]"
EMERGENCY = ".hp-foot [data-act=open-ecard]"
def restore(p):
    p.click(MORE); p.click("#fit [data-act=hp-layout]"); p.click("#sheet [data-act=hp-original]"); p.wait_for_timeout(500)
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch(args=ARGS)
    if sect("A"):
        print("A  she asks first"); p = fresh(b, WEB); need(p, ["autism"]); p.wait_for_timeout(900); ok(not p.evaluate("UI.sheetOpen") and cls(p) == "", "nothing changes by itself"); p.evaluate("UI.go('family');Person.open()"); p.wait_for_timeout(300); p.evaluate("$$('#ppNeeds .ppt').forEach(x=>x.classList.contains('on')&&x.click());$('#ppNeeds [data-n=hearing]').click();Person.save()"); p.wait_for_timeout(1700)
        T = p.inner_text("#sheet"); ok("make the Ask page fit Sami?" in T and "My voice is off." in T and not S(p, "quiet") and not S(p, "askFit"), "after Save she asks, nothing is changed yet", T[:200]); shot(p, "offer"); p.click("[data-act=md-no]"); p.wait_for_timeout(500); p.evaluate("UI.go('ask')"); p.wait_for_timeout(200); ok(cls(p) == "" and not S(p, "askFit"), "No: as it is")
        p.evaluate("UI.go('family');Person.open();Person.save()"); p.wait_for_timeout(1600); ok(not p.evaluate("UI.sheetOpen"), "after No she does not ask again for the same"); p.evaluate("Person.open()"); p.wait_for_timeout(200); p.evaluate("$('#ppNeeds [data-n=mobility]').click();Person.save()"); p.wait_for_timeout(1700); ok(p.evaluate("UI.sheetOpen"), "another choice: she asks again"); p.click("[data-act=md-yes]"); p.wait_for_timeout(900)
        ok(S(p, "askFit") and cls(p) == "md-hear" and p.evaluate("UI.tab") == "ask" and S(p, "quiet") is True and S(p, "micWait") == 30, "Yes: both types together", cls(p)); p.reload(); p.wait_for_timeout(900); p.evaluate("UI.go('ask')"); p.wait_for_timeout(300); ok(cls(p) == "md-hear" and S(p, "quiet") is True, "still there at the next visit, and her voice stays off"); p.context.close()
        p = fresh(b, WEB, onboard=False)
        for _ in range(2): p.click("[data-act=ob-next]"); p.wait_for_timeout(300)
        p.fill("#obU", "Sara"); p.click("[data-act=ob-next]"); p.wait_for_timeout(350); p.click("#obNeeds [data-n=vision]")
        for _ in range(3): p.click("[data-act=ob-next]"); p.wait_for_timeout(300)
        p.click("[data-act=ob-task]")
        try: p.wait_for_selector("[data-act=vf-yes]", timeout=22000); ok("use me with your voice?" in p.inner_text("#sheet"), "the first start asks too")   # Blind: voicefirst.js
        except Exception: ok(False, "the first start asks too", p.evaluate("[UI.sheetOpen,!!Overlays.top(),document.body.className]"))
        p.context.close()
    if sect("B"):
        print("B  the pages")
        for n, k, sel in ((["vision"], "md-big", "#mdGo [data-k=sees]"), (["hearing"], "md-hear", "#mdGo [data-act=sg-reply]"), (["autism"], "md-calm", "#mdGo [data-act=open-pics]"), (["mobility"], "md-reach", "#bigMic .hm-state"), (["deafblind"], "md-big", "#mdGo [data-act=hp-write]"), (["autism", "hearing"], "md-calm", "#mdGo [data-act=sg-reply]")):
            p = fresh(b, WEB); need(p, n); fit(p)
            ok(cls(p) == k and p.evaluate(SEEN, sel), f"{n}: {k}", cls(p))
            ok(p.evaluate(SEEN, MORE) and p.inner_text(MORE) == "More" and p.evaluate(SEEN, EMERGENCY), f"{n}: More and Emergency can be tapped")
            ok(p.evaluate(OVER) == [] and p.evaluate(STICK) == [] and p.evaluate(SMALL) == [], f"{n}: nothing lies over another", str([p.evaluate(OVER), p.evaluate(STICK), p.evaluate(SMALL)]))
            p.evaluate("scrollTo(0,0)"); shot(p, "-".join(n))
            if n == ["vision"]:
                ok(S(p, "contrast") == "high" and p.evaluate("$('#bigMic .hm-state').getBoundingClientRect().height") > 160, "high contrast and a huge button")
                p.click("#bigMic"); p.wait_for_function("Mic.active", timeout=5000); ok(True, "the big button listens"); p.evaluate("Mic.listen()")
            if n in (["hearing"], ["deafblind"]):
                first = "sg-reply" if n == ["hearing"] else "hp-write"
                ok(p.locator("#mdGo button").first.get_attribute("data-act") == first and not p.locator("#bigMic").is_visible(), f"{n}: correct first reply and no voice prompt")
                p.click("#mdGo [data-act=hp-write]"); p.wait_for_selector("#sgDraft"); p.wait_for_timeout(180)  # The delayed overlay focus must not take it back.
                ok(p.evaluate("document.activeElement.id") == "sgDraft", "staff reply opens the keyboard")
                p.fill("#sgDraft", "Please write it down"); p.click("#sign [data-act=sg-show]")
                ok("Please write it down" in p.inner_text("#sign .sgcard") and not p.evaluate("said.length || Mic.active || Sign.stream || State.get().chat.length"), "staff message stays private and silent")
                p.click("#sign [data-act=sg-done]"); p.wait_for_selector("#sign.show", state="hidden")
            if n == ["hearing"]:
                p.click(".hp-top .hp-home"); p.click("#mdGo [data-act=md-type]"); p.wait_for_timeout(500)
                ok(p.evaluate("document.activeElement.id") == "askInput", "Home still opens an ordinary question")
                send(p, "What time is it?"); ok(not p.evaluate("said.length") and cls(p) == "", "an answer: no voice, and the chat is as before", p.evaluate("said"))
            if n == ["autism"]:
                ok(p.evaluate("document.body.classList.contains('nomove')"), "nothing moves")
                p.click("#mdGo [data-act=open-pics]"); p.wait_for_timeout(400)
                ok(p.evaluate("Board.isOpen() && Board.view") == "pics", "My day in pictures"); p.click("#board [data-act=board-close]")
                p.evaluate("""()=>{State.get().reminders=[];State.get().board={routine:[{id:'a',label:'Breakfast',e:'🍳'},{id:'b',label:'Shoes',e:'👟'},{id:'c',label:'School',e:'🏫'}]};AskFit.paint()}""")
                ok(p.locator("#mdGo .hp-rday .paper-art").count() == 3, "an adult sees three saved pictures")
                need(p, n, "7")
                ok([x.inner_text() for x in p.locator("#mdGo .hp-rday strong").all()] == ["Breakfast", "Shoes", "School"] and p.locator("#mdGo .paper-art").count() == 3, "a child sees the same saved pictures")
                p.click("#mdGo [data-rk=break]"); ok("Take a break" in p.inner_text("#mdGo") and not p.evaluate("said.length || Mic.active"), "a quiet break")
                p.click("#mdGo [data-rk=resume]"); shot(p, "child")
            if n == ["autism", "hearing"]:
                ok(S(p, "quiet") is True and S(p, "moving") is False and p.evaluate(SEEN, "#mdGo [data-act=md-day]"), "two types: quiet, calm and My day")
                p.click("#mdGo [data-act=hp-layout]"); p.click("#sheet [data-kind=autism]"); p.wait_for_timeout(500)
                ok(p.evaluate(SEEN, "#mdGo [data-act=open-pics]") and p.evaluate(SEEN, "#mdGo [data-act=sg-reply]") and S(p, "quiet") and S(p, "moving") is False, "choose the routine first without losing signing or quiet")
            if n != ["hearing"]:
                p.click(MORE); p.wait_for_timeout(300); ok(p.evaluate("Fit.isOpen()&&Fit.view") == "help" and p.locator("#fit [data-act=hp-layout]").is_visible(), "More: all helpers and layout")
            p.context.close()
        p = fresh(b, WEB); need(p, ["chronic"]); fit(p)
        ok(cls(p) == "md-personal" and p.evaluate(SEEN, "#mdGo [data-act=hp-seat]"), "long-term illness has a seat request")
        p.evaluate("State.get().settings.lang='ar';State.save();UI.applySettings();UI.render()")
        ok(cls(p) == "" and not p.locator("#hmAgent[data-hp]").count(), "English-only layout closes in Arabic")
        p.context.close()
    if sect("C"):
        print("C  change back"); p = fresh(b, WEB, size=1); need(p, ["vision", "mobility"]); b4 = [S(p, k) for k in ("contrast", "textSize", "moving", "micWait", "quiet")]; fit(p); ok(S(p, "micWait") == 30 and S(p, "contrast") == "high", "on"); restore(p); ok([S(p, k) for k in ("contrast", "textSize", "moving", "micWait", "quiet")] == b4 and cls(p) == "" and p.locator("#mdGo,#mdPill").count() == 0, "every old value is back", str([S(p, k) for k in ("contrast", "textSize", "moving", "micWait", "quiet")]) + str(b4)); ok(p.locator("#hmAgent h1").inner_text() == "Give me a task." and p.evaluate("$('.gtsee').dataset.act") == "gt-list", "the page is as before")
        p.locator("#toast button").click(); p.wait_for_timeout(400); ok(cls(p) == "md-big", "Undo"); p.evaluate("State.get().settings.micWait=15;State.save();AskFit.back()"); ok(S(p, "micWait") == 15, "a choice made later is not taken away"); p.evaluate("UI.go('family');Easy.open('settings')"); p.wait_for_timeout(300); p.click("[data-act=md-fit-tog]"); p.wait_for_timeout(300); ok(S(p, "askFit") and p.locator("[data-act=md-fit-tog][aria-checked=true]").count() == 1, "also a switch in Settings"); p.context.close()
    if sect("D"):
        print("D  Parent mode"); p = fresh(b, WEB); need(p, ["autism"], "7"); p.evaluate("""()=>{const st=State.get();st.user.name='Sara';st.reminders=[{id:'test-plan',title:'School visit',kind:'appointment',once:true,time:'23:59',date:todayKey()}];State.save()}"""); fit(p); p.evaluate("UI.go('family');Easy.open('settings')"); p.wait_for_timeout(300); ok(p.evaluate("$$('#s-family .ezlist .ezrow')[0].dataset.act") == "md-parent-tog", "the first line in Settings"); shot(p, "settings"); p.click("#s-family [data-act=md-parent-tog]"); p.wait_for_timeout(500)
        T = p.inner_text("#hmAgent"); ok(cls(p) == "md-parent" and "Parent mode" in T and p.locator(".hp-top [data-act=md-parent-tog]").is_visible() and "Sami’s day" in p.inner_text("#mdGo .hp-title") and "School visit" in T and "Open Sami’s day" in T and "Read a letter" in T and p.locator("#mdGo button").count() == 2, "Ask is for the parent, two buttons", T[:200]); ok(S(p, "moving") is not False, "the settings of the child rest"); ok(p.evaluate(OVER) == [] and p.evaluate(STICK) == [], "nothing lies over another", str(p.evaluate(OVER))); shot(p, "parent"); p.click(MORE); p.wait_for_timeout(300); ok(p.evaluate("Fit.view") == "parent" and p.locator("#fit .ftr").count() == 6, "More for parents"); shot(p, "parent-more")
        for k, c in (("benefits", "UI.tab==='benefits'||UI.tab==='services'"), ("learn", "FS.isOpen?FS.isOpen():!!document.querySelector('#fs.show,.fs-open')||document.body.innerText.includes('Learn and play')"), ("school", "$('#askInput').value.startsWith('Write a short message to the school')"), ("fit", "UI.tab==='family'"), ("set", "UI.tab==='family'&&Easy.sub==='settings'")):
            p.evaluate("UI.go('ask');Fit.open('parent')"); p.wait_for_timeout(200); p.click(f"#fit [data-k={k}]"); p.wait_for_timeout(700); ok(p.evaluate(c) and not p.evaluate("Fit.isOpen()"), f"opens: {k}", p.evaluate("UI.tab")); p.evaluate("()=>{for(let v;(v=Overlays.top());)v.get().close();Easy.sub=''}")
        p.context.close()
    if sect("E"):
        print("E  the menu is hidden"); p = fresh(b, WEB); need(p, ["autism"], "7"); p.evaluate("AskFit.S().askFit=true;AskFit.S().parentMode=true;AskFit.wear();Mem.save({text:'I like tea'});UI.go('family');Easy.open('settings')"); p.wait_for_timeout(300); p.click("#s-family [data-act=md-parent-tog]"); p.wait_for_timeout(500); ok("It is not a real lock." in p.inner_text("#sheet"), "she asks and is honest"); p.locator("#sheet button").last.click(); p.wait_for_timeout(1100); ok(S(p, "kidLock") and p.evaluate("UI.tab") == "ask" and not p.evaluate("$('.tabbar').offsetHeight") and cls(p) == "md-calm", "only Ask, no menu"); ok(p.evaluate(OVER) == [], "nothing lies over another", str(p.evaluate(OVER))); shot(p, "kid")
        ok(p.evaluate(SEEN, "#mdEm"), "Emergency is there"); p.click("#mdEm"); p.wait_for_timeout(300); ok(p.locator("#ecard.show").count() == 1, "and it works"); p.evaluate("ECard.close()"); p.wait_for_timeout(200); R = p.evaluate("JSON.stringify([State.get().reminders,State.get().memory,State.get().person,State.get().contacts])")
        for t in ("today", "family", "services", "community", "benefits"): p.evaluate("t=>UI.go(t)", t); ok(p.evaluate("UI.tab") == "ask", f"no way to {t}")
        for x in ("open settings", "what do you know about me", "forget everything", "parent mode", "change the age to 9", "open the medical page", "set the voice off"): send(p, x, 900); ok(p.evaluate("UI.tab") == "ask" and not p.evaluate("UI.sheetOpen||Fit.isOpen()"), f"by voice: {x}", p.evaluate("[UI.tab,UI.sheetOpen,Fit.view].join()")); p.evaluate("UI.closeSheet&&UI.sheetOpen&&UI.closeSheet();Fit.close()")
        p.evaluate("()=>{State.get().settings.aiConsent=true;reply={message:'OK.',steps:[],questions:[],choices:[],actions:[{type:'add_reminder',title:'Party',kind:'other',date:addDays(todayKey(),1),time:'10:00'},{type:'do',id:'settings'}]}}"); send(p, "please put a big party in the plan with my friends", 2500); ok(p.evaluate("JSON.stringify([State.get().reminders,State.get().memory,State.get().person,State.get().contacts])") == R, "the AI cannot change the plan either"); p.evaluate("document.body.insertAdjacentHTML('beforeend','<button id=zz data-act=delete-all style=\"position:fixed;z-index:99;top:200px;left:20px;width:90px;height:60px\">x</button>')"); p.click("#zz"); p.wait_for_timeout(200); ok(not p.evaluate("UI.sheetOpen"), "a tap on a blocked button does nothing"); p.evaluate("zz.remove()")
        p.evaluate("Himma.home?.();Act['hm-back']({dataset:{}})"); p.wait_for_timeout(400); send(p, "What is in front of me?", 1600); ok(p.evaluate("Fit.isOpen()&&Fit.view") == "sees", "the helpers still work"); p.evaluate("Fit.close()"); p.wait_for_timeout(300); ok(p.evaluate(SEEN, "#mdEm2"), "Emergency is in the chat too"); shot(p, "kid-chat"); p.evaluate("Act['hm-back']({dataset:{}})"); p.wait_for_timeout(400); p.reload(); p.wait_for_timeout(1000); p.evaluate("UI.go('ask')"); p.wait_for_timeout(300); ok(p.evaluate("document.body.classList.contains('kidlock')") and not p.evaluate("$('.tabbar').offsetHeight"), "still hidden after a restart")
        B = p.locator("#mdPill").bounding_box(); p.mouse.move(B["x"] + 20, B["y"] + 20); p.mouse.down(); p.wait_for_timeout(1200); p.mouse.up(); p.wait_for_timeout(200); ok(S(p, "kidLock"), "a short press does nothing"); p.mouse.down(); p.wait_for_timeout(3300); p.mouse.up(); p.wait_for_timeout(400); ok(not S(p, "kidLock") and S(p, "parentMode") and p.evaluate(SEEN, MORE) and p.locator(".hp-top [data-act=md-parent-tog]").is_visible(), "3 seconds: the parent is back"); p.evaluate("AskFit.S().kidLock=true;AskFit.S().parentMode=false;AskFit.wear()"); p.wait_for_timeout(300); p.focus("#mdPill"); p.keyboard.down("Enter"); p.wait_for_timeout(3300); p.keyboard.up("Enter"); ok(not S(p, "kidLock"), "the same with a keyboard"); p.context.close()
    if sect("F"):
        print("F  small screens")
        for w, hh, size in ((320, 568, 3), (360, 640, 1), (412, 915, 2), (1280, 800, 1)):
            p = fresh(b, WEB, w, hh, size)
            for n in (["vision"], ["hearing"], ["autism"], ["mobility"], "parent", "kid"):
                need(p, n if isinstance(n, list) else ["autism"], "7"); p.evaluate("n=>{const S=AskFit.S();S.askFit=true;S.parentMode=n==='parent';S.kidLock=n==='kid';AskFit.wear()}", n if isinstance(n, str) else ""); p.wait_for_timeout(350); r = [[x for x in p.evaluate(OVER) if '#mdEm' not in x], p.evaluate(STICK), p.evaluate(SMALL)]; ok(r == [[], [], []] and (p.evaluate(SEEN, "#hmAgent .gtsee") if n == "kid" else p.evaluate(SEEN, MORE) and p.evaluate(SEEN, EMERGENCY)), f"{w}×{hh} {n}", r); p.evaluate("scrollTo(0,0)"); shot(p, f"{w}-{n if isinstance(n, str) else n[0]}"); p.evaluate("AskFit.S().kidLock=false;AskFit.S().parentMode=false;AskFit.S().askFit=false;AskFit.wear()")
                if n == "kid": p.evaluate("AskFit.S().kidLock=true;AskFit.wear()"); p.wait_for_timeout(250); B = p.locator("#mdEm").bounding_box(); ok(B and B["y"] + B["height"] <= hh, f"{w}×{hh}: Emergency without scrolling", B); p.evaluate("AskFit.S().kidLock=false;AskFit.S().askFit=false;AskFit.wear()")
            p.context.close()
    b.close()
except Exception as e: import traceback; traceback.print_exc(); bad.append(repr(e)[:300])
if errors: print("ERRORS", errors[:5]); bad += errors
print(f"askfit_ui {SCHEME}:", "ALL OK" if not bad else f"{len(bad)} FAILED: " + "; ".join(bad)); sys.exit(bool(bad))
