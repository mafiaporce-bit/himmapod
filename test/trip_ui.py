#!/usr/bin/env python3
"""I want to go by myself (trip.js): one sentence, a plan that fits, a yes first, the day itself, and after it.
usage: python3 test/trip_ui.py [dark|light] [port] [A-H…] [shots folder/]     Made-up people only. No real AI, map, message, microphone or voice."""
import subprocess, sys, time, pathlib, json, datetime, atexit
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = next((a for a in sys.argv[1:] if a in ("dark", "light")), "dark"); PORT = int(next((a for a in sys.argv[1:] if a.isdigit()), 9671)); ONLY = [a for a in sys.argv[1:] if len(a) == 1 and a in "ABCDEFGH"]
PICS = next((pathlib.Path(a) for a in sys.argv[1:] if "/" in a), OUT)
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); atexit.register(lambda: srv.kill()); time.sleep(1.5); bad = []; errors = []; voiced = []
def ok(c, n, note=""): print(("  ok   " if c else "  FAIL ") + n + ("" if c else f"   {note}")); c or bad.append(n)
def sect(k): return not ONLY or k in ONLY
UA = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36"
_src = (ROOT / "test" / "hear_ui.py").read_text(); exec(_src[_src.index("# a pretend AI:"):_src.index("chat = lambda p:")])   # the same pretend AI, browser microphone, Android app and people
NOON = "(()=>{const D=Date,t0=D.now(),b=new D();b.setHours(%d,%d,0,0);const off=b.getTime()-t0;window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}}})();"
def start(b, needs, init=None, h=12, m=0, **k):
    p = fresh(b, init or WEB, more=NOON % (h, m), **k); p.evaluate("l=>{State.get().person.needs=l;State.get().user.role='self';State.saveNow();UI.render();window.went=[];Way.go=w=>went.push(w.place);window.parks=[];Park.open=a=>parks.push(a?a.ask:'me')}", needs); p.wait_for_timeout(200); return p
def say(p, x, w=450): p.evaluate("x=>{$('#askInput').value=x;Act.send()}", x); p.wait_for_timeout(w)
def tap(p, sel): p.locator(sel).first.click(); p.wait_for_timeout(350)
last = lambda p: p.evaluate("(()=>{const m=State.get().chat.slice(-1)[0];return {tp:m.tp||null,ask:m.tpAsk||'',q:m.q||'',text:m.text||'',say:m.say||'',choices:m.choices||[],drafts:m.drafts||[]}})()")
shot = lambda p, n: p.screenshot(path=str(PICS / f"trip-{SCHEME}-{n}.png"))
rem = lambda p: p.evaluate("State.get().reminders.filter(r=>r.once).map(r=>[r.title,r.date,r.time,r.kind,r.run||''].join('|'))")
STICK = "()=>{const W=innerWidth;return [...document.querySelectorAll('#trip.show *,.tpm *,.tpday *,#tpGo *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)&&!e.closest('svg,.paper-art')}).map(e=>e.className+':'+e.textContent.slice(0,30)).slice(0,5)}"
SMALL = "()=>[...document.querySelectorAll('#trip.show button,.tpm button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.height<44||r.width<44)}).map(b=>b.dataset.act)"
today = datetime.date.today().isoformat()
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch()
    if sect("A"):
        print("A  one sentence, the plan, a yes first"); p = start(b, ["hearing"]); say(p, "I want to go to the clinic by myself tomorrow at 10")
        ok(last(p)["choices"] == ["10 AM", "10 PM"] and not rem(p), "10 is ambiguous. She asks first.")
        say(p, "AM"); m = last(p)
        ok(m["tp"] and m["tp"]["place"] == "Clinic" and m["tp"]["date"] == tomorrow and m["tp"]["time"] == "10:00", "place, day and time are understood", m); T = p.inner_text(".tpm")
        ok("deaf or hard of hearing" in T and "Himma listens" in T and "9:00 AM" in T, "the plan fits a deaf person", T); ok(rem(p) == [] and p.evaluate("Trip.all().length") == 0, "nothing is saved before the yes"); ok(p.evaluate("bodies.length") == 0, "without the AI"); shot(p, "plan")
        ok("clinic" in m["say"].lower() and "tomorrow at 10" in m["say"] and p.evaluate("!!Trip.live().priv"), "the phone reads the destination and time back privately", m["say"])
        say(p, "yes"); R = rem(p); ok(R == [f"Clinic visit|{tomorrow}|10:00|appointment|", f"Get ready: Clinic|{tomorrow}|09:00|other|trip"], "yes: the visit and one reminder before", R); ok(p.locator("[data-act=tp-open]").count() >= 1, "Open my trip")
        say(p, "I am going now", 900); ok(not p.evaluate("Trip.isOpen()"), "the day before: “I am going now” is something else")
        p.evaluate("UI.go('today')"); p.wait_for_timeout(300); ok("Clinic" in p.inner_text("#s-today .tpday") and p.locator("#s-today .wayday").count() == 0, "Today shows it once"); shot(p, "today")
        ok(p.evaluate("(()=>{const id=Trip.cur().id;return !JSON.stringify(Agent.context()).includes(id)&&!JSON.stringify(Fam.pack(State.get())||'').includes(id)&&!/^trips$/.test(Object.keys(Fam.pack(State.get())||{}).join())})()"), "the trip is not for the AI or the family sharing")
        p.evaluate("Undo.revert(State.get().undo.ops);State.save();UI.render()"); p.wait_for_timeout(200); ok(rem(p) == [] and p.evaluate("Trip.cur()") is None, "Undo takes all of it back", rem(p)); p.context.close()
    if sect("B"):
        print("B  what is missing, change, no"); p = start(b, ["autism"]); say(p, "I want to go by myself"); ok(last(p)["ask"] == "where", "where?"); shot(p, "where"); say(p, "the clinic"); ok(last(p)["ask"] == "when" and last(p)["tp"]["place"] == "Clinic", "when?", last(p)); say(p, "tomorrow at 10"); say(p, "in the morning"); T = p.inner_text(".tpm"); ok("One picture, one step" in T and "short, clear words" in T and "Himma guides me" in T, "the plan fits an autistic person", T)
        say(p, "at 11"); say(p, "AM"); ok(last(p)["tp"]["time"] == "11:00", "a new time changes the plan"); say(p, "change"); p.wait_for_timeout(300); p.fill("#tpP", "Yas Mall"); p.fill("#tpH", "15:30"); p.locator("#sheetFoot .primary").click(); p.wait_for_timeout(700); m = last(p)["tp"]; ok(m["place"] == "Yas Mall" and m["time"] == "15:30", "the form changes it too", m)
        say(p, "no"); ok(last(p)["text"] == "OK. I saved nothing." and rem(p) == [], "no: nothing is saved"); say(p, "I want to go to school on my own today at 8 am"); ok(last(p)["ask"] == "past", "a time that is over is asked again", last(p)); say(p, "tomorrow at 8 am"); ok(last(p)["tp"]["date"] == tomorrow and not last(p)["ask"], "and then the plan", last(p)); p.context.close()
        p = start(b, ["hearing"])
        for x in ("I want to go to the mall", "I am scared to go by myself", "I live alone", "I want to eat by myself", "remind me about the clinic tomorrow at 10", "I can not go by myself", "I want to go to the clinic every Monday at 5 by myself"):
            ok(p.evaluate("x=>Trip.hear(x)", x) is None, f"not for here: “{x}”", p.evaluate("x=>Trip.hear(x)", x))
        for x, place in (("I have a clinic visit tomorrow at 10", "Clinic"), ("I want to visit the dentist alone on Monday at 4 pm", "Dentist"), ("can you help me go to Yas Mall by myself tomorrow at 5 pm", "Yas Mall"), ("I have a doctor appointment tomorrow at 9", "Doctor"), ("I'm going to the bank by myself now", "Bank"), ("take me to work", None), ("hey himma i want to go to the hospital by myself please tomorrow at 10 am", "Hospital"), ("I want to go alone to the library tomorrow at 3 pm", "Library")):
            ok((p.evaluate("x=>Trip.hear(x)", x) or {}).get("place") == place, f"“{x}” → {place}", p.evaluate("x=>Trip.hear(x)", x))
        p.evaluate("State.get().user.role='parent'"); ok(p.evaluate("Trip.hear('I have a clinic visit tomorrow at 10')") is None, "a parent's own visit goes on as before"); p.context.close()
    if sect("C"):
        print("C  the day"); p = start(b, ["hearing"]); say(p, "I want to go to the clinic by myself today at 2 pm"); tap(p, "[data-act=tp-yes]"); ok(p.evaluate("Trip.near()?.step") == "plan", "saved for today"); p.evaluate("UI.go('today');UI.go('ask')"); p.wait_for_timeout(500)
        say(p, "I'm going now", 700); ok(p.evaluate("Trip.isOpen()&&Trip.view") == "go", "“I'm going now” opens the way", p.evaluate("Trip.view")); shot(p, "go"); tap(p, "#trip [data-act=tp-way]"); ok(p.locator("#tpN").count() == 1 and p.evaluate("went.length") == 0, "no name yet: she asks for it, and never guesses"); p.fill("#tpN", "Demo Clinic"); tap(p, "#trip [data-act=tp-named]"); ok(p.evaluate("went") == ["Demo Clinic"], "then the way to it")
        tap(p, "#trip [data-act=tp-step]"); ok(p.evaluate("Trip.view") == "here" and "deaf" in p.inner_text("#trip .tpyel"), "I'm here: the card"); shot(p, "here"); tap(p, "#trip [data-act=tp-card]"); ok(p.evaluate("HelpCard.isOpen()") and "أصم" in p.inner_text("#helpcard"), "the big card, in two languages"); shot(p, "card"); p.evaluate("history.back()"); p.wait_for_timeout(400); ok(not p.evaluate("HelpCard.isOpen()") and p.evaluate("Trip.isOpen()&&Trip.view") == "here", "Back: the trip is still there")
        tap(p, "#trip [data-act=tp-help]"); ok(p.evaluate("Fit.isOpen()&&Fit.view") == "listens", "Himma listens opens over it", p.evaluate("Fit.view")); p.evaluate("history.back()"); p.wait_for_timeout(400); ok(p.evaluate("!Fit.isOpen()&&Trip.isOpen()"), "Back: the trip"); p.reload(); p.wait_for_function("typeof Trip!=='undefined'"); p.wait_for_timeout(600); p.evaluate("UI.go('ask')"); p.wait_for_timeout(400)
        ok(p.locator("#tpGo").count() == 1 and p.evaluate("Trip.near().step") == "here", "closed and opened again: it goes on"); shot(p, "ask"); p.evaluate("Act['tp-open']()"); p.wait_for_timeout(400); tap(p, "#trip [data-act=tp-step][data-k=ask]"); ok("Did you do it by yourself?" in p.inner_text("#trip"), "I'm done: her question"); shot(p, "ask-self")
        tap(p, "#trip [data-act=tp-own][data-k=self]"); ok("You did it!" in p.inner_text("#trip") and "first trip" in p.inner_text("#trip"), "by myself: counted here"); shot(p, "end"); ok(p.evaluate("Object.values(State.get().status).includes('done')"), "the visit is done in the plan"); tap(p, "#trip [data-act=tp-tell]"); p.wait_for_timeout(300); c = last(p); ok("Mom" in " ".join(c["choices"]), "the family: first who", c)
        say(p, "Mom"); c = last(p); ok(c["drafts"] and "Demo Clinic by myself" in c["drafts"][0]["text"], "then she reads it back and waits", c); shot(p, "family"); ok(p.evaluate("bodies.length") == 0, "nothing went to the AI"); p.context.close()
    if sect("D"):
        print("D  each person"); WANT = dict(vision=("Himma sees", "blind or have low vision"), mobility=("PoD parking", "without steps"), speech=("Himma speaks for me", "hard for me to speak"), intellectual=("Himma guides me", "easy words"), emotional=("Himma calms me", "nervous"), reading=("Himma sees", "hard for me to read"), deafblind=("Himma listens", "deaf-blind"))
        for n, w in WANT.items(): p = start(b, [n]); say(p, "I want to go to the clinic by myself tomorrow at 10"); say(p, "AM"); T = p.inner_text(".tpm"); ok(all(x in T for x in w), f"{n}: {w[0]}", T); p.context.close()
        p = start(b, ["mobility"]); say(p, "I want to go to Yas Mall by myself now"); tap(p, "[data-act=tp-yes]"); p.wait_for_timeout(300); ok(p.evaluate("Trip.isOpen()&&Trip.view") == "go" and rem(p) == [], "now: it starts at once"); tap(p, "#trip [data-act=tp-park]"); ok(p.evaluate("parks") == ["Yas Mall"], "parking near that place"); tap(p, "#trip [data-act=tp-way]"); ok(p.evaluate("went") == ["Yas Mall"], "a named place: the way at once"); p.context.close()
        p = start(b, ["autism"]); say(p, "I want to go to the doctor by myself now"); tap(p, "[data-act=tp-yes]"); p.wait_for_timeout(300); tap(p, "#trip [data-act=tp-pics]"); ok(p.evaluate("Fit.isOpen()&&Guide1.id") == "doctor", "autism: the picture steps for the doctor"); shot(p, "steps"); p.context.close()
    if sect("E"):
        print("E  moved, cancelled, not gone, locked"); p = start(b, ["hearing"]); say(p, "I want to go to the clinic by myself tomorrow at 10"); say(p, "AM"); say(p, "yes"); p.evaluate("t=>{const r=State.get().reminders.find(x=>x.title==='Clinic visit');State.get().moves[r.id+'|'+r.date]={date:r.date,time:'16:00'};State.save()}", tomorrow); ok(p.evaluate("Trip.at(Trip.cur()).time") == "16:00" and p.evaluate("State.get().reminders.find(r=>r.run==='trip').time") == "15:00", "the visit moves: the trip and its reminder too")
        p.evaluate("()=>{const r=State.get().reminders.find(x=>x.title==='Clinic visit');Sched.setStatus(r.id+'|'+r.date,'skipped')}"); ok(p.evaluate("Trip.cur()") is None, "cancelled in the plan: no trip"); p.context.close()
        p = start(b, ["hearing"]); say(p, "I want to go to the clinic by myself today at 2 pm"); say(p, "yes"); p.evaluate("Trip.open()"); p.wait_for_timeout(300); shot(p, "page"); ok("Emirates ID" in p.inner_text("#trip"), "what to bring"); tap(p, "#trip [data-act=tp-cancel]"); p.locator("#sheetFoot .btn").last.click(); p.wait_for_timeout(500); ok(p.evaluate("Trip.cur()") is None and not p.evaluate("Trip.isOpen()"), "Cancel this trip, after a yes"); p.context.close()
        p = start(b, ["hearing"]); say(p, "I want to go to the clinic by myself now"); say(p, "yes", 700); say(p, "I'm here", 700); ok(p.evaluate("Trip.view") == "here", "“I'm here”"); say(p, "I'm done", 700); ok(p.evaluate("Trip.view") == "ask", "“I'm done”"); tap(p, "#trip [data-act=tp-own][data-k=no]"); ok(not p.evaluate("Trip.isOpen()") and p.evaluate("Trip.wins()") == 0, "I did not go: that is okay"); say(p, "I'm done", 900); ok(p.evaluate("bodies.length") == 1, "no trip: “I'm done” goes on as before", p.evaluate("bodies.length")); p.context.close()
    if sect("F"):
        print("F  the Android app"); p = start(b, ["hearing"], APP); say(p, "I want to go to the clinic by myself now"); say(p, "yes", 700); tap(p, "#trip [data-act=tp-step]"); tap(p, "#trip [data-act=tp-card]"); p.evaluate("HimmaNative.back()"); p.wait_for_timeout(200); ok(p.evaluate("!HelpCard.isOpen()&&Trip.isOpen()"), "the phone's Back closes the card first"); tap(p, "#trip [data-act=tp-help]"); p.evaluate("HimmaNative.back()"); p.wait_for_timeout(200); ok(p.evaluate("!Fit.isOpen()&&Trip.isOpen()"), "then the helper"); p.evaluate("HimmaNative.back()"); p.wait_for_timeout(200); ok(not p.evaluate("Trip.isOpen()"), "then the trip"); p.context.close()
    if sect("G"):
        print("G  small phone, very big letters"); 
        for w, z in ((320, 3), (390, 1), (1280, 1)):
            p = start(b, ["hearing", "mobility", "vision"], w=w, hgt=700, size=z); say(p, "I want to go to the clinic by myself now"); out = [p.evaluate(STICK), p.evaluate(SMALL)]
            if z == 3: shot(p, "small-plan")
            say(p, "yes", 700)
            for v in ("go", "here", "ask"): p.evaluate("v=>Trip.go(Trip.cur()||Trip.get(Trip.id),v)", v); p.wait_for_timeout(200); out += [p.evaluate(STICK), p.evaluate(SMALL)]; z == 3 and shot(p, "small-" + v)
            tap(p, "#trip [data-act=tp-own]"); out += [p.evaluate(STICK), p.evaluate(SMALL)]; ok(not any(out), f"{w} px, letters {z}: nothing sticks out, no small button", out); p.context.close()
    if sect("H"):
        print("H  less memory, and an honest report"); p = fresh(b, WEB); p.evaluate("()=>{UI.go('today');UI.go('ask')}"); p.wait_for_timeout(1200); a = p.evaluate("(()=>{const f=grainSky.free();return [f,grainSky.free()]})()"); p.wait_for_timeout(900); again = p.evaluate("grainSky.free()"); ok(a == [True, False] and again, "the graphics give their memory back and come again", [a, again])
        p.evaluate("()=>{for(let i=0;i<6;i++)grainSky.free()}"); p.wait_for_timeout(700); shot(p, "after-free"); ok(p.evaluate("(()=>{const c=$('.hm-orb canvas,canvas.hm-orb'),x=c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data;return x[3]})()") > 60, "Himma is still drawn after it")
        p.evaluate("()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});Rest.n=0;HimmaNative.onTrim()}"); ok(p.evaluate("Rest.n") >= 1, "the phone asks for memory: at once", p.evaluate("Rest.n")); p.evaluate("()=>{delete document.hidden}"); p.context.close()
        REP = "window.REP=%s;"; X = lambda where: json.dumps(dict(app="t", exits=[dict(at=int(time.time() * 1000), reason="low memory", code=3, bad=True, where=where, mb=210)]))
        for where, warn in (("back", False), ("wake", False), ("open", True)):
            p = fresh(b, APP.replace("crashReport:()=>'null'", "crashReport:()=>JSON.stringify(REP)"), more=REP % X(where)); p.reload(); p.wait_for_timeout(5200); ok((p.evaluate("document.querySelector('#toast,.toast')?.classList.contains('show')&&/closed unexpectedly/.test(document.querySelector('#toast,.toast').textContent)") or False) == warn, f"closed while {where}: {'a warning' if warn else 'no warning'}")
            p.evaluate("Act['crash-report']()"); p.wait_for_timeout(400); ok(("The app was open." if warn else "This is normal") in p.inner_text("#sheetBody"), "the report says it"); p.context.close()
    ok(not errors, "no error in the page", errors)
finally: srv.kill()
print(f"\n{'ALL OK' if not bad else str(len(bad)) + ' FAILED: ' + '; '.join(bad)}"); sys.exit(1 if bad else 0)
