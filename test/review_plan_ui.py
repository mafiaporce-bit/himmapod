#!/usr/bin/env python3
"""The plan, checked after an outside review: a yes counts only for what was shown (01), "All done" (02), no medicine from the AI (03), Undo keeps the family's work (13),
times in letters (18), cancelled (24), a class that starts again (26) or ends (27), details of another day (30), alerts (31), moved renewals (32).
Made-up family, a pretend AI, the clock stands at Wednesday 30 December 2026, 10:10."""
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8961; bad = []; errors = []
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "test" / "shots"; OUT.mkdir(exist_ok=True, parents=True)
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5)
def ok(c, n): print(("  ok   " if c else "  FAIL ") + n); c or bad.append(n)
HELP = """window.T=todayKey();window.D=n=>addDays(T,n);window.S=()=>State.get();
window.clean=()=>{UI.closeSheet();const s=S();s.reminders=[];s.status={};s.moves={};s.chat=[];s.missions=[];s.places=[];s.benefits.forEach(b=>b.expiry='');delete s.undo;s.person.meds='';s.settings.notify=false;UI.day=T;Task.step='';Himma.leave&&UI.go('today')};
window.add=o=>{const r={title:'Class',kind:'therapy',time:'10:00',once:!!o.date,days:o.date?[]:[0,1,2,3,4,5,6],date:'',who:'',notes:'',active:true,start:D(-3),...o};S().reminders.push(r);return r};
window.say=async(q,actions,more)=>{Agent.health=async()=>'online';Agent.status='online';Agent.ensureConsent=async()=>true;Know.load=async()=>{};Agent.call=async()=>({ok:true,message:'Here it is.',actions,...more});UI.go('ask');document.querySelector('#askInput').value=q;await Act.send();return S().chat.slice(-1)[0]};
window.job=(name,input,more)=>{const m={id:'j'+Math.random().toString(36).slice(2,7)+'a',mode:'goal',goal:'x',ask:'x',day:T,created:new Date().toISOString(),status:'running',trail:[],cur:{say:'',calls:[{name,input}]},log:[],final:null,drafts:[],changes:0,ops:[],...more};S().missions.push(m);Agent.health=async()=>'online';Agent.status='online';Agent.ensureConsent=async()=>true;Agent.call=async()=>({ok:true,done:true,final:{message:'Ready.',family_todo:[],choices:[]}});return m};
window.titles=n=>Sched.on(D(n)).map(o=>o.r.title);0"""
def group(name, f):
    print(name)
    try: f()
    except Exception as e: ok(False, f"{name}: {str(e).splitlines()[0][:200]}")
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={"width": 390, "height": 844}); p = c.new_page(); p.set_default_timeout(4000); p.on("pageerror", lambda e: errors.append(str(e)[:200])); p.clock.install(time="2026-12-30T10:10:00"); p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
    p.goto(f"http://127.0.0.1:{PORT}"); p.evaluate("s=>{Demo.load();Object.assign(S=State.get().settings,{lang:'en',theme:s,nowCard:false,brief:false,liveVoice:false,speakOut:false,aiConsent:true,handDone:true,checkin:false});State.saveNow()}".replace("S=State", "State"), SCHEME); p.reload(); p.clock.run_for(600); p.evaluate(HELP)
    E = p.evaluate; run = lambda ms=500: p.clock.run_for(ms)
    def clean(): run(400); E("clean()"); run(400)

    def g01():
        clean(); E("add({id:'m1',title:'Blue',kind:'medicine'});say('mark it',[{type:'mark',occ:'m1|'+T,status:'done'}])"); run(); ok("Blue" in p.inner_text("#chat .msask"), "she asks for a yes: Blue"); E("S().reminders[0].title='Yellow'"); p.click("#chat .msask .primary"); run()
        ok(E("Object.keys(S().status).length") == 0, "the old yes does not mark Yellow"); ok("I did nothing yet" in p.inner_text("#chat"), "she says that it changed"); ok("Yellow" in p.inner_text("#chat .msask"), "and asks again with the new name"); p.screenshot(path=str(OUT / f"{SCHEME}-review-01.png")); p.click("#chat .msask .primary"); run(); ok(E("S().status['m1|'+T]") == "done", "the new yes counts"); ok(not p.locator("#chat .msask").count(), "no question is left")
        for what, js in (("time", "S().reminders[0].time='10:05'"), ("kind", "S().reminders[0].kind='other'"), ("mark", "S().status['m1|'+T]='skipped'")):
            clean(); E("add({id:'m1',title:'Blue',kind:'medicine'});say('mark it',[{type:'mark',occ:'m1|'+T,status:'done'}])"); run(); E(js); p.click("#chat .msask .primary"); run(); ok(E("S().status['m1|'+T]") != "done", f"another {what}: not marked")
        clean(); E("add({id:'v1',title:'Dentist',kind:'appointment',date:D(2)});say('move it',[{type:'move_reminder',occ:'v1|'+D(2),date:D(5),time:'11:00'}])"); run(); E("Rem.change(S().reminders[0],{date:D(3)})"); p.click("#chat .msask .primary"); run(); ok(E("[2,3,5].map(i=>titles(i).length)") == [0, 1, 0], "an edited visit stays on its one day"); p.click("#chat .msask .primary"); run(); ok(E("[2,3,5].map(i=>titles(i).length)") == [0, 0, 1], "asked again: then it moves, once")
        clean(); E("add({id:'v1',title:'Dentist',kind:'appointment',date:D(2)});say('move it',[{type:'move_reminder',occ:'v1|'+D(2),date:D(5),time:'11:00'}])"); run(); E("delete S().chat.slice(-1)[0].asks[0].seal;S().chat.slice(-1)[0].asks[0].at=D(2)+'|10:00'"); p.click("#chat .msask .primary"); run(); ok(E("titles(2).length") == 1 and p.locator("#chat .msask").count() == 1, "a question from an older version is asked again"); E("document.querySelector('#askInput').value='yes';Act.send()"); run(); ok(E("titles(5).length") == 1, "typed yes")
        for name, inp in (("move_reminder", "{occ:'c1|'+D(2),date:D(3),time:'12:00'}"), ("stop_reminder", "{occ:'c1|'+D(2)}")):
            clean(); E("add({id:'c1',title:'Class'});window.M=job('%s',%s);UI.go('ask');Mission.open(M.id);Mission.run(M.id)" % (name, inp)); run(800); ok("Class" in p.inner_text("#gtView .gtq"), f"task, {name}: she asks"); E("S().reminders[0].title='Swimming'"); p.click("#gtView .gtyn .yes"); run(800)
            ok(E("S().reminders[0].active&&!Object.keys(S().moves).length") and "I did nothing yet" in p.inner_text("#gtView") and "Swimming" in p.inner_text("#gtView .gtq"), "changed: nothing done, asked again"); p.click("#gtView .gtyn .yes"); run(800); ok(E("Object.keys(S().moves).length||!S().reminders[0].active"), "the new yes counts")
        clean(); E("add({id:'c1',title:'Speech class'});window.M=job('stop_reminder',{occ:'c1|'+D(1)},{okStop:['c1'],okSig:JSON.stringify(['Speech class','therapy','09:00','1',''])});Mission.run(M.id)"); run(800); ok(E("S().reminders[0].active") and E("Mission.list()[0].status") == "waiting", "a yes from the letter page counts only for the days shown there")
    group("01 a yes only for what was shown", g01)

    def g02():
        clean(); E("add({id:'m1',title:'DemoMedX',kind:'medicine',start:T});UI.go('today')"); run(); x = p.inner_text(".tdnext"); ok("All done" not in x and "DemoMedX" in x, "10 minutes late: the medicine is on top"); ok("All done" not in E("UI.screenText()") and "DemoMedX" in E("UI.screenText()"), "read aloud the same")
        E("S().reminders[0].time='08:00';UI.go('today')"); run(); x = p.inner_text(".tdnext"); ok("DemoMedX" in x and "Not marked as done" in x and "All done" not in x, "two hours late: clearly there"); p.screenshot(path=str(OUT / f"{SCHEME}-review-02.png"))
        E("['a','b','c'].forEach((x,i)=>add({id:x,title:'Early '+x,time:'0'+(5+i)+':00'}));add({id:'z',title:'Later',time:'17:00'});UI.go('today')"); run(); ok("DemoMedX" in p.inner_text(".tdlist"), "never pushed off the short list by other late things")
        E("S().reminders=S().reminders.slice(0,1);UI.go('today')"); run(); p.click(".tdnext .primary"); run(); ok("All done" in p.inner_text(".tdnext"), "marked: All done")
        E("add({id:'q',title:'Class',time:'09:55'});UI.go('today')"); run(); ok("All done" not in p.inner_text(".tdnext"), "another open thing: not all done")
    group("02 All done", g02)

    def g03():
        clean(); E("add({id:'m1',title:'DemoMedX 5 mg',kind:'medicine'});S().person.meds='Zyntrol 10 mg (morning), Orbivane and Omar\\'s syrup'"); A = "{type:'add_reminder',title:'%s',kind:'other',date:D(1),time:'08:00',notes:'%s'%s}"
        for ti, no, ex in (("Morning routine", "Take DemoMedX", ""), ("Morning routine", "zyntrol with breakfast", ""), ("Orbivane", "", ""), ("Morning routine", "One tablet after breakfast", ""), ("Clinic visit", "Dose at eight", ""), ("Morning", "five mg", ""), ("Morning", "", ",who:'DemoMedX'")):
            m = E("say('add',[%s])" % (A % (ti, no, ex))); ok(E("titles(1).filter(x=>x!=='DemoMedX 5 mg').length") == 0 and "add it yourself" in m["cards"][0]["text"], f"not added: {ti} / {no}{ex}")
        for ti, no in (("Doctor visit", "Bring the medicine list"), ("Dentist", "Bring the PoD card. Ask the doctor about the dose"), ("Swimming", "Bring 500 ml water"), ("Omar at school", "Morning class, blue bag")):
            E("say('add',[%s])" % (A % (ti, no, ""))); ok(E("t=>titles(1).includes(t)", ti), f"a normal reminder still works: {ti} / {no}")
        E("window.M=job('add_reminder',{title:'Morning routine',kind:'other',date:D(2),time:'08:00',notes:'Take DemoMedX',why:'x'});Mission.run(M.id)"); run(800); ok(E("titles(2).join()") == "DemoMedX 5 mg" and "add it yourself" in E("JSON.stringify(Mission.list()[0].log)"), "the same in a task")
        E("say('save',[{type:'save_place',name:'Test Park',notes:'Give DemoMedX here'},{type:'set_benefit',title:'DemoMedX at 8',status:'todo'}])"); ok(E("S().places.length") == 0 and not E("S().benefits.some(b=>/DemoMedX/.test(b.title))"), "not hidden in a place or a benefit")
        E("add({id:'x1',title:'Take DemoMedX',kind:'other',date:D(3)})"); m = E("say('move',[{type:'move_reminder',occ:'x1|'+D(3),date:D(4),time:'09:00'}])"); ok(not m.get("asks") and E("titles(3).includes('Take DemoMedX')"), "a medicine saved as Other is not moved")
        E("window.M=job('stop_reminder',{occ:'x1|'+D(3),why:'x'});Mission.run(M.id)"); run(800); ok(E("titles(3).includes('Take DemoMedX')") and E("Mission.list().slice(-1)[0].status") == "done", "and not stopped"); ok(E("Docs.cleanExplain({summary:'s',dates:[{date:D(3),time:'09:00',what:'Start DemoMedX',kind:'other'},{date:D(3),time:'09:00',what:'Eye clinic',kind:'appointment'}]}).dates.map(d=>d.what)") == ["Eye clinic"], "and not offered from a letter")
    group("03 no medicine from the AI", g03)

    def g13():
        V = "say('add',[{type:'add_reminder',title:'Dentist',kind:'appointment',date:D(1),time:'15:00'}])"
        clean(); E(V); run(); p.click("#chat [data-act=ai-undo]"); run(); ok(E("S().reminders.length") == 0 and "Changes undone" in p.inner_text("#toast"), "untouched: Undo removes it")
        for what, js in (("marked done", "Sched.setStatus(S().reminders[0].id+'|'+D(1),'done')"), ("moved", "Sched.move(S().reminders[0].id+'|'+D(1),D(2),'16:00')"), ("edited", "Rem.change(S().reminders[0],{time:'16:00'})"), ("ended", "S().reminders[0].until=D(9)")):
            clean(); E(V); run(); E(js); b4 = E("JSON.stringify([S().reminders,S().status,S().moves])"); p.click("#chat [data-act=ai-undo]"); run(); ok(E("JSON.stringify([S().reminders,S().status,S().moves])") == b4, f"{what} later: it stays"); ok("I kept Dentist" in p.inner_text("#toast"), "and she says so")
        clean(); E("add({id:'c1',title:'Class',date:D(1)});const b=Actions.snap();Sched.move('c1|'+D(1),D(2),'12:00');window.O=Undo.diff(b);Sched.setStatus('c1|'+D(1),'done');window.K=Undo.revert(O)"); ok(E("titles(2).length") == 1 and E("K&&K[0]") == "Class", "moved by her, done by the family: it stays on that day")
        clean(); E("add({id:'c1',title:'Class',date:D(1)});const b=Actions.snap();Sched.move('c1|'+D(1),D(2),'12:00');Sched.setStatus('c1|'+D(1),'done');Undo.revert(Undo.diff(b))"); ok(E("titles(1).length") == 1 and not E("Object.keys(S().status).length"), "both by her: both go back")
        clean(); E("const b=Actions.snap();add({id:'v',title:'Test Mall visit',kind:'appointment',date:D(1),time:'15:00'});Way.remind({rid:'v',place:'Test Mall',date:D(1),time:'15:00'});const o=Undo.diff(b);Sched.setStatus('v|'+D(1),'done');Undo.revert(o)"); ok(E("titles(1).length") == 2, "the visit stays, so its Time to go stays")
        clean(); E("window.M=job('add_reminder',{title:'Swimming',kind:'other',date:D(1),time:'15:00',why:'x'});UI.go('ask');Mission.open(M.id);Mission.run(M.id)"); run(900); E("Sched.setStatus(S().reminders.find(r=>r.title==='Swimming').id+'|'+D(1),'done')"); p.click("#gtView [data-act=ms-undo] , #gtView [data-act=ms-undo]"); run(); ok(E("titles(1).includes('Swimming')") and "I kept Swimming" in p.inner_text("#gtView") and "Everything from this job" not in p.inner_text("#gtView"), "the same after a task, and the page does not say that everything is undone")
    group("13 Undo", g13)

    def g18():
        for text, want in (("Appointment 05/01/2027 at 2 pm.", "14:00"), ("Visit on 5 January 2027, 2 p.m.", "14:00"), ("Visit 05/01/2027 at 2 o'clock", "14:00?"), ("Visit 05/01/2027 14.30", "14:30"), ("Visit 05/01/2027 at 2:30 pm", "14:30"), ("Visit 05/01/2027 at 12 am", "00:00"), ("Visit 05/01/2027 at 12 noon", "12:00"), ("Visit 05/01/2027 from 2 to 4 pm", "14:00"), ("Visit 05/01/2027, 11 to 1 pm", "11:00"), ("Visit 05/01/2027 at 3 o'clock in the afternoon", "15:00"),
                           ("At 2 pm on Tuesday 5 January 2027 we see Omar", "14:00"), ("5 Jan 10 am", "10:00"), ("Visit 05/01/2027. Bring 15 papers.", ""), ("Pay before 05/01/2027. Fee AED 10.50", ""), ("Visit 05/01/2027. The clinic closes at 6 pm", ""), ("Visit 05/01/2027 at 2:30", "14:30?"), ("موعد 05/01/2027 الساعة 10:30 صباحاً", "10:30"), ("موعد 05/01/2027 الساعة 2 م", "14:00")):
            r = E("x=>Reader.dates(x).map(d=>d.time+(d.check?'?':''))", text); ok(r == [want], f"{text} = {want or 'no time'} {'' if r == [want] else r}")
        r = E("Reader.dates('Review 05/01/2027. Dentist 06/01/2027 at 10:30').map(d=>d.time)"); ok(r == ["", "10:30"], f"two dates: the time stays with its own date {r}"); r = E("Reader.dates('At 2 pm on 05/01/2027 and at 3 pm on 06/01/2027').map(d=>d.time)"); ok(r == ["14:00", "15:00"], f"time before the date {r}"); r = E("Reader.dates('05/01/2027 at 2 pm, 06/01/2027 review').map(d=>d.time)"); ok(r == ["14:00", ""], f"a time is used once {r}")
        clean(); E("Docs.result({title:'Clinic letter',text:'Appointment 05/01/2027 at the clinic.'})"); run(); p.click("[data-act=doc-remind]"); run(); ok(E("S().reminders.length") == 0, "no time in the letter: nothing is saved yet"); ok("What time?" in p.inner_text("#dDates") and E("document.querySelector('.dtime input').value") == "", "she asks, the box is empty"); p.locator("#dDates").scroll_into_view_if_needed(); p.screenshot(path=str(OUT / f"{SCHEME}-review-18.png")); p.click("[data-act=doc-remind]"); run(); ok(E("S().reminders.length") == 0, "a second tap without a time saves nothing"); p.fill(".dtime input", "11:15"); p.click("[data-act=doc-remind]"); run(); ok(E("S().reminders.map(r=>r.date+r.time).join()") == "2027-01-0511:15", "with the time it is saved"); ok(p.input_value("#dText").startswith("Appointment"), "the letter is still open")
        clean(); E("Docs.result({title:'Clinic letter',text:'Appointment 05/01/2027 at 2 pm.'})"); run(); p.click("[data-act=doc-remind]"); run(); ok(E("S().reminders.map(r=>r.time).join()") == "14:00", "2 pm is saved as 2 pm, with one tap")
        clean(); E("Docs.result({title:'Clinic letter',text:'Appointment 05/01/2027 at 2 o\\'clock.'})"); run(); p.click("[data-act=doc-remind]"); run(); ok(E("S().reminders.length") == 0 and p.input_value(".dtime input") == "14:00", "2 o'clock: is this time right?"); p.click("[data-act=doc-remind]"); run(); ok(E("S().reminders.map(r=>r.time).join()") == "14:00", "then saved")
        clean(); E("Docs.result({title:'Letter',text:'Some words here',explain:{summary:'x',points:[],todo:[],dates:[{date:'2027-01-05',time:'',what:'Review',kind:'appointment'}]}})"); run(); p.click("[data-act=ai-remind]"); run(); ok(E("S().reminders.length") == 0 and p.locator(".dtime").count() == 1, "the AI's dates ask too")
        clean(); m = E("say('add',[{type:'add_reminder',title:'Review',kind:'appointment',date:D(3)},{type:'add_reminder',title:'Swim',kind:'other',date:D(3),time:'14:00'}])"); ok(E("titles(3)") == ["Swim"] and "What time?" in m["cards"][0]["text"], "the AI gives no time: not added at 9:00"); E("window.M=job('add_reminder',{title:'Review',kind:'appointment',date:D(3),why:'x'});Mission.run(M.id)"); run(800); ok(E("titles(3)") == ["Swim"], "also not in a task")
    group("18 times in a letter", g18)

    def g24():
        clean(); E("add({id:'a1',title:'Dentist',kind:'appointment',date:D(1),time:'14:00'});add({id:'a2',title:'Eye clinic',kind:'appointment',date:D(1),time:'17:00'})"); ok("Dentist" in E("Pro.build().speech"), "the briefing tells tomorrow's visit"); E("Sched.setStatus('a1|'+D(1),'skipped')"); x = E("Pro.build().speech"); ok("Dentist" not in x and "Eye clinic" in x, "cancelled: not in the briefing, the next one is")
        r = E("Mission.exec(job('x',{}),{name:'find_free_time',input:{date:D(1),earliest:'13:30',latest:'15:00'}}).then(JSON.parse)"); ok("14:00" in r["free"] and not any(x["title"] == "Dentist" for x in r["busy"]), "that time is free again"); ok(E("Sched.suggest({time:'14:00'}).date===D(1)"), "also for a new time by hand")
    group("24 cancelled is free", g24)

    def g26():
        C = "say('the class please',[{type:'add_reminder',title:'Class',kind:'therapy',days:[2],time:'16:00'%s}])"
        clean(); E("add({id:'c1',title:'Class',time:'16:00',days:[2]})"); m = E(C % ""); ok(not m["cards"][0]["ok"] and E("S().reminders.length") == 1, "the same class twice: no")
        E("S().reminders[0].until='2027-01-12'"); E(C % ",start:'2027-01-19'"); ok(E("['2027-01-05','2027-01-12','2027-01-19','2027-01-26'].map(k=>Sched.on(k).length)") == [1, 0, 1, 1], "ended on 12 January, again from 19 January")
        clean(); E("add({id:'c1',title:'Class',time:'16:00',days:[2],until:'2027-01-12'})"); E("window.M=job('add_reminder',{title:'Class',kind:'therapy',days:[2],time:'16:00',start:'2027-01-19',why:'x'});Mission.run(M.id)"); run(800); ok(E("['2027-01-05','2027-01-12','2027-01-19'].map(k=>Sched.on(k).length)") == [1, 0, 1], "the same in a task")
        clean(); E("add({id:'c1',title:'Class',time:'16:00',days:[2],until:'2027-01-12'})"); m = E(C % ""); ok(E("['2027-01-05','2027-01-12'].map(k=>Sched.on(k).length)") == [1, 1] and "It starts on" in m["cards"][0]["text"], "no day said: it goes on where the old one ends, never double")
        clean(); E("add({id:'v',title:'Dentist',kind:'appointment',date:D(1),time:'15:00'});Sched.setStatus('v|'+D(1),'skipped')"); E("say('add',[{type:'add_reminder',title:'Dentist',kind:'appointment',date:D(1),time:'15:00'}])"); ok(E("Sched.on(D(1)).filter(o=>!o.status).length") == 1, "a cancelled visit can be planned again"); m = E("say('add',[{type:'add_reminder',title:'Dentist',kind:'appointment',date:D(1),time:'15:00'}])"); ok(not m["cards"][0]["ok"], "but not twice")
    group("26 a class starts again", g26)

    def g27():
        clean(); E("add({id:'c1',title:'Class',days:[2]});Sched.move('c1|2027-01-05','2027-01-06','10:00')"); ok(E("Sched.on('2027-01-06').length") == 1, "the moved class is there"); E("S().reminders[0].until='2027-01-05'"); ok(E("Sched.on('2027-01-06').length") == 0, "the weekly plan ends before it: gone too"); E("S().reminders[0].until='2027-01-06'"); ok(E("Sched.on('2027-01-06').length") == 1, "it was still part of the plan: stays")
        clean(); E("add({id:'v',title:'Dentist',date:D(3)});S().moves['v|'+D(2)]={date:D(5),time:'10:00'}"); ok(E("[3,5].map(i=>titles(i).length)") == [1, 0], "a leftover of an old day is no second visit")
    group("27 a class ends", g27)

    def g30():
        clean(); E("add({id:'a1',title:'Dentist',kind:'appointment',date:D(1),time:'14:00'});say('What is on tomorrow?',[],{message:'Tomorrow: Dentist at 14:00.'})"); run(); p.click("#chat .dyt"); run(); x = p.inner_text("#sheetBody"); ok("Tomorrow" in x and "Today" not in x, "the details say Tomorrow"); ok(E("Rem.find('a1|'+D(1)).key===D(1)"), "without a day: its own day"); E("Sched.move('a1|'+D(1),D(4),'14:00')"); ok(E("Rem.find('a1|'+D(1),D(1)).key===D(4)"), "moved since: the new day")
    group("30 the right day", g30)

    def g31():
        def alert(js): clean(); E("window.shown=[];Notify.show=a=>shown.push(a);S().settings.notify=true;add({id:'a1',title:'Class',time:'10:40'});Notify.schedule();UI.go('today')"); run(); E(js); run(22 * 60000); r = E("shown"); p.clock.set_system_time("2026-12-30T10:10:00"); return r
        ok(alert("0") == ["Class"], "open: the alert comes"); ok(alert("Act['occ-open']({dataset:{occ:'a1|'+T,day:T}});[...document.querySelectorAll('#sheetFoot button')].pop().click()") == [], "Done in its details: no alert"); ok(alert("S().status['a1|'+T]='done'") == [], "done on the other phone: no alert"); ok(alert("Sched.setStatus('a1|'+T,'done');Sched.setStatus('a1|'+T,null)") == ["Class"], "Undo: the alert is back"); ok(alert("Act['occ-skip']({dataset:{occ:'a1|'+T}})") == [], "skipped: no alert")
    group("31 alerts", g31)

    def g32():
        clean(); E("add({id:'r1',title:'Card renewal',kind:'renewal',date:D(1)});Sched.move('r1|'+D(1),D(5),'10:00')"); a = E("Sched.alerts().filter(x=>x.rid).map(x=>[x.n,x.date===D(5)])"); ok(a == [[5, True]], f"the alert counts to the new day {a}"); x = E("Pro.build().speech"); ok("5 days" in x and "1 day" not in x, "the briefing too"); r = E("Mission.exec(job('x',{}),{name:'get_benefits',input:{}}).then(JSON.parse)"); ok(r["renewal_reminders"][0]["date"] == E("D(5)"), "and a task"); ok(E("fmtDate(D(5),{abs:true})") in E("Mission.rwhen(S().reminders[0])"), "and the question before it is stopped"); E("Sched.setStatus('r1|'+D(1),'done')"); ok(E("Sched.alerts().filter(x=>x.rid).length") == 0, "done: no alert")
    group("32 a moved renewal", g32)
    ok(not errors, f"no page errors {errors[:3]}")
finally: srv.kill()
print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
