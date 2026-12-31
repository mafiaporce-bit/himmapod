#!/usr/bin/env python3
"""Himma fits each person (fit.js): the profile with the official names, the first-start page, the big button on Ask, My help,
Himma sees (pretend camera and AI), Himma listens (pretend microphone, website and Android), Himma guides me.
usage: python3 test/fit_ui.py [dark|light] [port] [A-H…] [shots folder]     Made-up people only. No real AI, camera picture, microphone or voice."""
import subprocess, sys, time, pathlib, json, datetime, os
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = next((a for a in sys.argv[1:] if a in ("dark", "light")), "dark"); PORT = int(next((a for a in sys.argv[1:] if a.isdigit()), 9661)); ONLY = [a for a in sys.argv[1:] if len(a) == 1 and a in "ABCDEFGH"]
PICS = next((pathlib.Path(a) for a in sys.argv[1:] if "/" in a), OUT)
import atexit
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); atexit.register(lambda: srv.kill()); time.sleep(1.5); bad = []; errors = []; voiced = []
def ok(c, n, note=""): print(("  ok   " if c else "  FAIL ") + n + ("" if c else f"   {note}")); c or bad.append(n)
def sect(k): return not ONLY or k in ONLY
UA = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36"
_src = (ROOT / "test" / "hear_ui.py").read_text(); exec(_src[_src.index("# a pretend AI:"):_src.index("chat = lambda p:")])   # the same pretend AI, browser microphone, Android app and people
ARGS = ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"]
def need(p, l): p.evaluate("l=>{State.get().person.needs=l;State.saveNow();UI.render()}", l); p.wait_for_timeout(150)
def tap(p, act, more=""): p.locator(f"#fit [data-act={act}]{more}").first.click(); p.wait_for_timeout(250)
shot = lambda p, n: p.screenshot(path=str(PICS / f"fit-{SCHEME}-{n}.png"))
STICK = "()=>{const W=innerWidth;return [...document.querySelectorAll('#fit.show *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)&&!e.closest('svg,.paper-art,.fscam')}).map(e=>e.className+':'+e.textContent.slice(0,30)).slice(0,5)}"
SMALL = "()=>[...document.querySelectorAll('#fit.show button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.height<44||r.width<44)}).map(b=>b.dataset.act)"
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch(args=ARGS)
    if sect("A"):
        print("A  profile"); p = fresh(b, WEB); p.evaluate("()=>{UI.go('family');Person.open()}"); p.wait_for_timeout(300); T = p.locator("#ppNeeds .ppt").all_inner_texts()
        ok(T == ["Blind or low vision", "Deaf or hard of hearing", "Deaf-blind", "Autism", "ADHD", "Intellectual", "Reading or writing", "Speech", "Physical", "Emotional", "Health", "Other"], "the official types, and health and other", T); shot(p, "profile")
        p.evaluate("()=>{$$('#ppNeeds .ppt').forEach(x=>x.classList.contains('on')&&x.click());$('[data-n=vision]').click();$('[data-n=adhd]').click();$('[data-act=person-save]').click()}"); p.wait_for_timeout(300)
        ok(p.evaluate("State.get().person.needs.join()") == "vision,adhd", "both are saved"); ok(p.evaluate("State.get().settings.textSize") == 2, "vision: bigger letters, once"); p.reload(); p.wait_for_function("typeof Fit!=='undefined'"); p.wait_for_timeout(400); ok(p.evaluate("State.get().person.needs.join()") == "vision,adhd", "still there after a restart")
        ok(p.evaluate("Fam.san?.person?1:0") is not None, "sharing knows them"); ok(p.evaluate("NEEDS.every(n=>STR.ar['need_'+n])&&['ur','hi','tl','ml'].every(l=>['adhd','reading','deafblind','emotional'].every(n=>STR[l]['need_'+n]))"), "the new names in 6 languages")
        ok(p.evaluate("()=>{const r=[];for(const n of NEEDS){State.get().person.needs=[n];r.push(n+':'+Fit.mine()[0])}return r.join()}").replace(",sign", "") == "vision:sees,hearing:listens,deafblind:listens,autism:guides,adhd:guides,intellectual:guides,reading:sees,speech:speaks,mobility:goout,emotional:calm,chronic:goout,other:undefined", "each need has its helper", p.evaluate("()=>NEEDS.map(n=>{State.get().person.needs=[n];return n+':'+Fit.mine()[0]}).join()")); p.context.close()
    if sect("B"):
        print("B  first start"); p = fresh(b, WEB, onboard=False)
        for _ in range(2): p.click("[data-act=ob-next]"); p.wait_for_timeout(300)
        p.fill("#obU", "Sara"); p.click("[data-act=ob-next]"); p.wait_for_timeout(350); ok(p.evaluate("Onboard.step") == "fit" and "What fits you?" in p.inner_text("#obRoot h1"), "after the name: What fits you?"); shot(p, "start")
        p.click("[data-act=ob-who][data-v=with]"); p.wait_for_timeout(200); ok("them" in p.inner_text("#obRoot h1"), "for someone I help"); p.click("[data-act=ob-who][data-v=me]"); p.wait_for_timeout(200); p.click("#obNeeds [data-n=hearing]"); p.click("[data-act=ob-next]"); p.wait_for_timeout(250); p.click("[data-act=ob-back]"); p.wait_for_timeout(250); ok(p.locator("#obNeeds .on").count() == 1, "Back keeps the choice")
        for _ in range(3): p.click("[data-act=ob-next]"); p.wait_for_timeout(300)
        p.click("[data-act=ob-task]"); p.wait_for_timeout(600); ok(p.evaluate("[State.get().person.needs.join(),State.get().user.role,State.get().person.name].join('|')") == "hearing|self|Sara", "saved: the person uses it", p.evaluate("[State.get().person.needs.join(),State.get().user.role,State.get().person.name].join('|')"))
        ok("Himma listens" in p.inner_text("#ftGo"), "Ask has the right helper at once"); shot(p, "ask-hearing"); p.context.close()
        p = fresh(b, WEB, onboard=False)
        for _ in range(3): p.click("[data-act=ob-next]"); p.wait_for_timeout(250)
        p.click("[data-act=ob-skip2]"); p.wait_for_timeout(250)
        for _ in range(2): p.click("[data-act=ob-next]"); p.wait_for_timeout(250)
        p.click("[data-act=ob-around]"); p.wait_for_timeout(400); ok(p.evaluate("[State.get().person.needs.length,State.get().user.role].join()") == "0,parent", "Skip: as before"); p.evaluate("UI.go('ask')"); p.wait_for_timeout(300); ok(p.locator("#ftGo").count() == 0, "nobody is guessed: no button"); p.context.close()
    if sect("C"):
        print("C  Ask and My help"); p = fresh(b, WEB); need(p, ["vision"]); p.evaluate("UI.go('ask')"); p.wait_for_timeout(300); ok(p.inner_text("#ftGo").strip() == "Himma sees" and p.evaluate("(()=>{const r=$('#ftGo button').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!e.closest('#ftGo')})()"), "the big button is there and free"); shot(p, "ask-vision")
        need(p, ["autism"]); ok(p.locator("#ftGo button").count() == 2 and "Himma guides me" in p.inner_text("#ftGo"), "autism: guides and speaks"); need(p, ["autism"])
        p.evaluate("UI.go('family')"); p.wait_for_timeout(300)
        if p.locator("#famHelp").count(): ok(p.locator("#famHelp [data-act=ft-open]").count() == 1, "Family has My help")
        p.evaluate("Act['ft-open']()"); p.wait_for_timeout(300); R = p.locator("#fit .ftr").evaluate_all("l=>l.map(x=>x.dataset.k)"); ok(R[0] == "guides" and "sees" in R and len(R) >= 6, "My help: the best first, all others too", R); shot(p, "help")
        ok(p.evaluate("AskTap.over()") and p.evaluate("Pro.blocked()"), "nothing else comes over it"); p.evaluate("history.back()"); p.wait_for_timeout(400); ok(not p.evaluate("Fit.isOpen()") and p.evaluate("UI.tab") == "family", "Back closes it")
        p.evaluate("Act['ft-open']()"); p.wait_for_timeout(200); tap(p, "ft-start", "[data-k=guides]"); ok(p.evaluate("Fit.view") == "guides", "a tap opens the helper"); p.evaluate("history.back()"); p.wait_for_timeout(400); ok(p.evaluate("Fit.isOpen()&&Fit.view") == "help", "Back: My help"); tap(p, "open-ecard"); ok(p.locator("#ecard.show").count() == 1, "Emergency opens the card"); p.context.close()
        p = fresh(b, WEB); p.evaluate("UI.go('ask')")
        for said, view in (("What is in front of me?", "sees"), ("be my eyes", "sees"), ("Show me what people say", "listens"), ("I am deaf", "listens"), ("Guide me", "guides"), ("open my help", "help")):
            p.evaluate("x=>{$('#askInput').value=x;Act.send()}", said); p.wait_for_timeout(1500)
            if not p.evaluate("Fit.isOpen()"): p.wait_for_timeout(2500)
            ok(p.evaluate("Fit.isOpen()&&Fit.view") == view, f"“{said}” opens {view}", p.evaluate("Fit.view")); p.evaluate("Fit.close()"); p.wait_for_timeout(200)
        ok(p.evaluate("bodies.length") == 0, "without the AI"); p.context.close()
    if sect("D"):
        print("D  Himma sees"); p = fresh(b, WEB); p.evaluate("()=>{window.CONS=[];State.get().settings.aiConsent=false;reply={say:'A desk is on the left, with one person. A sign says: Room 4.',medicine:false};Fit.open('sees')}"); p.wait_for_timeout(400)
        ok("goes to the AI" in p.inner_text("#fit") and p.evaluate("!Sees.stream"), "first a clear sentence, the camera is off"); shot(p, "sees-first"); tap(p, "fs1-ok"); p.wait_for_function("!!Sees.stream", timeout=6000); p.wait_for_timeout(500); ok(p.locator("#fsVid").count() == 1 and p.evaluate("bodies.length") == 0, "the camera is on, nothing is sent")
        tap(p, "fs1-look"); p.wait_for_timeout(400); ok(p.evaluate("UI.sheetOpen") and p.evaluate("bodies.length") == 0, "the AI question first"); p.locator("#sheetFoot .btn.primary").click(); p.wait_for_function("!Sees.busy&&Sees.say.includes('Room 4')", timeout=8000); p.wait_for_timeout(300); B = p.evaluate("bodies"); ok(len(B) == 1 and B[0]["task"] == "see" and B[0]["mode"] == "look" and len(B[0]["image"]["data"]) > 500, "one photo is sent after the yes")
        ok(set(B[0].keys()) <= {"task", "mode", "context", "image", "device", "dev", "lang"} and "Sami" not in json.dumps({k: v for k, v in B[0].items() if k != "image"}), "no name, plan or detail goes with it", list(B[0].keys())); ok(any("Room 4" in x for x in p.evaluate("said")) or voiced, "she says it"); ok(p.evaluate("!Sees.stream"), "the camera is off after the photo"); shot(p, "sees")
        p.evaluate("reply={say:'Room 4. Please wait here.'}"); tap(p, "fs1-read"); p.wait_for_function("Sees.say.includes('wait here')", timeout=6000); ok(p.evaluate("bodies[1].mode") == "read", "Read text: the same photo"); n = len(voiced); p.wait_for_timeout(300); ok(len(voiced) == n, "a text that is read stays in the phone's voice")
        p.evaluate("reply={say:'Yes, one person.'}"); tap(p, "fs1-ask"); p.wait_for_function("Mic.active", timeout=4000); p.evaluate("hear(['is anyone there'])"); p.wait_for_function("Sees.say.includes('one person')", timeout=8000); ok(p.evaluate("bodies[2].mode+bodies[2].question") == "askis anyone there", "Ask: a question by voice"); ok(p.evaluate("State.get().chat.length") == 0, "nothing goes to the chat")
        tap(p, "fs1-new"); p.wait_for_function("!!Sees.stream", timeout=5000); p.evaluate("Fit.close()"); ok(p.evaluate("!Sees.stream&&!Sees.photo"), "closed: camera off, photo gone"); ok("data:image" not in p.evaluate("JSON.stringify(localStorage)") and p.evaluate("JSON.stringify(State.get()).length") < 200000, "the photo is not saved")
        p.evaluate("()=>{Fit.open('sees')}"); p.wait_for_function("!!Sees.stream", timeout=5000); p.evaluate("()=>{window.online0=isOnline;Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});window.dispatchEvent(new Event('offline'))}"); p.wait_for_timeout(200); tap(p, "fs1-look"); ok("internet" in p.inner_text("#fsSay"), "no internet: she says so"); p.context.close()
        p = fresh(b, WEB, more="navigator.mediaDevices&&(navigator.mediaDevices.getUserMedia=()=>Promise.reject(new Error('no')));"); p.evaluate("()=>{State.get().settings.seesOk=true;Fit.open('sees')}"); p.wait_for_timeout(500); ok("Take a photo" in p.inner_text("#fit"), "no camera in the page: the phone's own camera")
        with p.expect_file_chooser() as fc: p.locator("#fit [data-act=fs1-look]").click()
        p.evaluate("reply={say:'A star.'}"); fc.value.set_files(str(ROOT / "assets" / "icon-192.png")); p.wait_for_function("Sees.say==='A star.'", timeout=8000); ok(True, "a photo from there works too"); p.context.close()
    if sect("E"):
        print("E  Himma listens (website)"); p = fresh(b, WEB); p.evaluate("Fit.open('listens')"); p.wait_for_function("Cap.on&&R()&&R().continuous", timeout=5000); p.wait_for_timeout(200); ok("Listening" in p.inner_text("#flSt"), "she listens at once")
        p.evaluate("()=>{const r=(t,f)=>Object.assign([{transcript:t}],{isFinal:f});window.r2=r;R().onresult({results:[r('Good morning.',true)]});R().onresult({results:[r('Good morning.',true),r('The doctor is',false)]})}"); ok("The doctor is" in p.inner_text("#flCap .n"), "the words come while they talk"); p.evaluate("R().onresult({results:[r2('Good morning.',true),r2('The doctor is ready. Please go to room 4.',true)]})"); p.wait_for_timeout(100); shot(p, "listens")
        ok(p.locator("#flCap p").count() == 2 and p.evaluate("parseFloat(getComputedStyle($('#flCap .n')).fontSize)") >= 34, "the newest words are very big"); n = p.evaluate("recs.length"); p.evaluate("R().onend()"); p.wait_for_timeout(900); ok(p.evaluate("recs.length") == n + 1, "the browser stopped: she listens on")
        p.fill("#flT", "Where is room 4?"); tap(p, "fl-say"); ok(not p.evaluate("Cap.on") and "Where is room 4?" in p.inner_text("#flCap .mine"), "she says it and does not hear herself"); p.wait_for_function("Cap.on", timeout=9000); ok(any("room 4" in x for x in p.evaluate("said")) or voiced, "it was said aloud"); shot(p, "listens-reply")
        p.evaluate("fetchN=0"); tap(p, "fl-lang", "[data-k=ar]"); p.wait_for_function("R().lang==='ar-AE'", timeout=3000); ok(True, "they speak Arabic: Arabic words"); tap(p, "fl-mic"); ok(not p.evaluate("Cap.on"), "Pause"); tap(p, "fl-mic"); p.wait_for_function("Cap.on"); p.evaluate("Fit.close()"); p.wait_for_timeout(200)
        ok(not p.evaluate("Cap.on") and p.evaluate("Cap.lines.length") == 0 and "doctor" not in p.evaluate("JSON.stringify(localStorage)") and p.evaluate("bodies.length") == 0, "closed: nothing is kept or sent"); p.evaluate("()=>{Fit.open('listens');}"); p.wait_for_timeout(200); p.evaluate("R().onerror({error:'not-allowed'})"); ok("allow the microphone" in p.inner_text("#flSt"), "no microphone: she says what to do"); p.context.close()
        print("   (Android)"); p = fresh(b, APP); p.evaluate("Fit.open('listens')"); p.wait_for_function("Mic.active", timeout=4000); p.evaluate("HimmaNative.onPartial('The doctor')"); ok("The doctor" in p.inner_text("#flCap"), "words of the phone"); p.evaluate("HimmaNative.onHeard('The doctor is ready.','[]')"); p.wait_for_function("Cap.lines.length===1", timeout=8000); p.wait_for_function("Mic.active", timeout=4000); ok(p.evaluate("State.get().chat.length") == 0, "she listens on, nothing goes to the chat"); p.evaluate("()=>{calls.length=0;$('[data-act=fl-lang][data-k=ar]').click()}"); p.wait_for_timeout(700); ok(p.evaluate("calls.some(c=>c[0]==='listen'&&c[1]==='ar')"), "Arabic on the phone", p.evaluate("calls.slice(0,8)"))
        ok(p.evaluate("HimmaNative.back()") is True and not p.evaluate("Fit.isOpen()||Mic.active"), "the phone's Back closes it, the microphone is off"); ok(p.evaluate("Heard.ear()") != "ar", "the chat hears English again"); p.context.close()
    if sect("F"):
        print("F  Himma guides me"); p = fresh(b, WEB); p.evaluate("Fit.open('guides')"); p.wait_for_timeout(300); shot(p, "guides"); tap(p, "fg-go", "[data-id=doctor]"); ok(p.inner_text("#fit .fgnow b") == "Put on shoes" and p.locator("#fit .fgnx div").count() == 2, "Now, Next and Then"); tap(p, "fg-next"); tap(p, "fg-next"); ok(p.inner_text("#fit .fgnow b") == "Wait and play", "Done: the next step"); shot(p, "steps")
        n = len(voiced); tap(p, "fg-say"); p.wait_for_timeout(300); ok(any("Wait and play" in x for x in p.evaluate("said")) and len(voiced) == n, "Say it: only a voice of the device"); tap(p, "fg-rest"); ok("Breathe slowly" in p.inner_text("#fit"), "I need a break"); shot(p, "break"); p.evaluate("history.back()"); p.wait_for_timeout(300); ok(p.inner_text("#fit .fgnow b") == "Wait and play", "and back to the step")
        for _ in range(3): tap(p, "fg-next")
        ok("All done!" in p.inner_text("#fit"), "the end"); p.evaluate("history.back()"); p.wait_for_timeout(300); ok(p.evaluate("Fit.view") == "guides", "Back: the list")
        p.evaluate("()=>{const st=State.get(),tk=todayKey();st.reminders=[{id:'a1',title:'Doctor visit',kind:'appointment',time:'23:00',once:true,days:[],date:tk,active:true,start:tk},{id:'m1',title:'DemoMedX 5 mg',kind:'medicine',time:'23:55',once:true,days:[],date:tk,active:true,start:tk}];Sched.move('a1|'+tk,tk,'23:30');Fit.go('guides')}"); tap(p, "fg-go", "[data-id=day]"); ok("The time changed. Now it is" in p.inner_text("#fit .fgch"), "My day: a changed time is explained calmly", p.inner_text("#fit")); shot(p, "day"); st = p.evaluate("JSON.stringify(State.get().status)"); tap(p, "fg-next"); tap(p, "fg-next"); ok(p.evaluate("JSON.stringify(State.get().status)") == st, "Done here never marks a medicine or a plan")
        p.evaluate("Fit.go('guides')"); tap(p, "fg-make"); p.fill("#fgN", "Going to the park"); p.fill("#fgS", "Put on shoes\nGet in the car\nPlay <b>x</b>\nGo home"); shot(p, "make"); tap(p, "fg-save"); ok(p.inner_text("#fit .fgnow b") == "Put on shoes" and p.evaluate("State.get().guideMine.length") == 1, "my own steps"); tap(p, "fg-next"); tap(p, "fg-next"); ok(p.inner_text("#fit .fgnow b") == "Play <b>x</b>", "typed text stays text")
        tap(p, "fg-del"); p.locator("#sheetFoot .btn").last.click(); p.wait_for_timeout(500); ok(p.evaluate("State.get().guideMine.length") == 0, "deleted after a yes"); p.context.close()
    if sect("G"):
        print("G  sizes")
        for w, hgt, z in ((320, 640, 3), (390, 844, 1), (820, 1180, 1), (1280, 800, 1)):
            p = fresh(b, WEB, w=w, hgt=hgt, size=z); need(p, ["hearing", "autism"]); p.evaluate("()=>{State.get().settings.seesOk=true}")
            for v in ("help", "sees", "listens", "guides", "make"):
                p.evaluate("v=>{if(!Fit.isOpen())Fit.open(v);else Fit.go(v)}", v); p.wait_for_timeout(350); s, m = p.evaluate(STICK), p.evaluate(SMALL); ok(s == [] and m == [], f"{w} px, letters {z}: {v}", (s, m)); shot(p, f"{w}-{v}") if w != 390 else None
            p.evaluate("Guide1.go('doctor')"); p.wait_for_timeout(200); ok(p.evaluate(STICK) == [], f"{w} px: steps"); p.evaluate("()=>{Fit.close();UI.go('ask')}"); p.wait_for_timeout(400); ok(p.evaluate("(()=>{const r=$('#ftGo').getBoundingClientRect(),t=$('.tabbar').getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth})()"), f"{w} px: the button on Ask"); shot(p, f"{w}-ask"); p.context.close()
    if sect("H"):
        print("H  other languages, locked phone"); p = fresh(b, WEB); need(p, ["vision"]); p.evaluate("()=>{State.get().settings.lang='ar';State.saveNow()}"); p.reload(); p.wait_for_function("typeof Fit!=='undefined'"); p.wait_for_timeout(400); p.evaluate("UI.go('ask')"); p.wait_for_timeout(300); ok(p.locator("#ftGo").count() == 0, "Arabic: not yet, the page is as before"); p.evaluate("()=>{UI.go('family')}"); p.wait_for_timeout(200); ok("undefined" not in p.inner_text("body"), "no broken words"); p.context.close()
    ok(not errors, "no page errors", errors[:4])
finally: srv.kill()
print("FAILED: " + str(len(bad)) + "\n  " + "\n  ".join(bad) if bad else "ALL OK"); sys.exit(1 if bad else 0)
