#!/usr/bin/env python3
"""The findings of the outside review about visits, letters, parking, messages and the first start (16, 25, 28, 29, 33 to 41, 43).
Made-up people, a pretend AI, a pretend calendar, a fixed clock (30 December 2026, 2 PM). Usage: review_pages_ui.py light|dark [picture folder]"""
import json, os, pathlib, subprocess, sys, time, traceback
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT, CPORT = 8871, 8872
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True); bad = []; errors = []
srv = [subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL), subprocess.Popen(["node", "test/dev_server.mjs", str(CPORT)], cwd=ROOT, stdout=subprocess.DEVNULL, env={**os.environ, "TEST_CODES": "1"})]; time.sleep(2)
def ok(c, n): print(("  ok   " if c else "  FAIL ") + n, flush=True); c or bad.append(n)
def page(b, at="14:00", port=PORT, init=""):
    c = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="Asia/Dubai", locale="en-GB"); c.set_default_timeout(5000); c.set_default_navigation_timeout(30000); p = c.new_page(); p.on("pageerror", lambda e: errors.append(str(e)[:200])); p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
    p.clock.install(time=f"2026-12-30T{at}:00+04:00"); init and p.add_init_script(init); p.goto(f"http://127.0.0.1:{port}/index.html"); p.wait_for_timeout(300); return p
def fresh(b, at="14:00", more="", init=""):
    p = page(b, at, init=init); p.evaluate("""([s])=>{State.get().settings.lang='en';Demo.load();const st=State.get();Object.assign(st.settings,{lang:'en',theme:s,textSize:1,nowCard:false,brief:false,liveVoice:false,speakOut:false,aiConsent:true});st.meta.demo=false;st.chat=[];st.status={};st.moves={};st.reminders=[];st.contacts=[];st.places=[];State.saveNow()}""", [SCHEME]); p.reload(); p.wait_for_timeout(400)
    p.evaluate("""()=>{Pro.hide();Agent.health=async()=>(Agent.status='online');window.sent=[];window.job=[];Agent.call=async q=>{sent.push(JSON.parse(JSON.stringify(q)));if(q.task==='mission')return job.length?{calls:job.shift()}:{done:true,final:window.fin||{message:'All set.',family_todo:[]}};if(q.task==='explain_letter')return window.letter;return window.answer};
      window.travel=()=>State.get().reminders.filter(r=>r.way&&r.active!==false).map(r=>{const m=State.get().moves[r.id+'|'+r.date];return [m?m.date:r.date,m?m.time:r.time,State.get().status[r.id+'|'+r.date]||'']});window.D=n=>addDays(todayKey(),n);window.visit=()=>State.get().reminders.find(r=>!r.way&&r.once);window.occ=()=>visit().id+'|'+visit().date}""")
    if more: p.evaluate(more)
    return p
def until(p, js, ms=6000):
    end = time.time() + ms / 1000
    while time.time() < end:
        if p.evaluate(js): return True
        p.wait_for_timeout(60)
    return False
def plan(p, place, day, at, title=None):
    p.evaluate("""([place,day,at,title])=>{job=[[{name:'check_parking_map',input:{name:place}},{name:'add_reminder',input:{title,kind:'appointment',date:D(day),time:at}}]];return Mission.start('Plan a visit','Plan a visit')}""", [place, day, at, title or "Visit to " + place])
    ok(until(p, "Task.m()?.status==='done'"), f"a visit to {place} is planned"); p.wait_for_timeout(200)
CARD = lambda p: p.inner_text("#hmAgent .fchk")
TESTS = []
def test(f): TESTS.append(f); return f

@test
def n25_move(b):
    p = fresh(b); plan(p, "Test Mall", 1, "14:00"); ok(p.evaluate("travel()") == [["2026-12-31", "13:00", ""]], "25 a travel reminder one hour before"); ok("I will remind you" in CARD(p) and "31" in CARD(p) and "1:00" in CARD(p), "25 the promise names the real day and time"); p.screenshot(path=str(OUT / f"{SCHEME}-review-visit.png"))
    p.evaluate("Sched.move(occ(),D(3),'16:00')"); ok(p.evaluate("travel()") == [["2027-01-02", "15:00", ""]], f"25 moved: the travel reminder moves too {p.evaluate('travel()')}")
    p.evaluate("Himma.render()"); ok("2 Jan" in CARD(p) and "3:00" in CARD(p), "25 the card shows the new day")
    p.evaluate("Rem.form(visit());document.querySelector('#rDate').value=D(5);document.querySelector('#rTime').value='10:30'"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(350); ok(p.evaluate("travel()") == [["2027-01-04", "09:30", ""]], f"25 edited in the form: it follows {p.evaluate('travel()')}")
    p.evaluate("Sched.setStatus(occ(),'skipped')"); ok(p.evaluate("travel()")[0][2] == "skipped", "25 visit cancelled: the travel reminder too"); p.evaluate("UI.go('ask');Himma.task('work',Mission.list().slice(-1)[0].id)"); p.wait_for_timeout(200); ok("remind you" not in CARD(p) and "Cancelled" in CARD(p), "25 no promise for a cancelled visit")
    p.evaluate("Sched.setStatus(occ(),null)"); ok(p.evaluate("travel()")[0][2] == "", "25 Undo of the cancel brings it back")
    p.evaluate("Rem.form(visit())"); p.click("#sheetFoot .btn.danger"); p.wait_for_timeout(350); ok(p.evaluate("State.get().reminders.length") == 0, "25 visit deleted: nothing stays behind"); ok(p.evaluate("Object.keys(State.get().status).length+Object.keys(State.get().moves).length") == 0, "25 and no old marks"); p.context.close()

@test
def n25_rest(b):
    p = fresh(b); plan(p, "Test Mall", 1, "14:00"); p.evaluate("Mission.undo(Mission.list().slice(-1)[0].id)"); ok(p.evaluate("State.get().reminders.length") == 0, "25 Undo of the job takes both back")
    plan(p, "Test Mall", 1, "10:00"); plan(p, "Test Mall", 1, "18:00"); ok(sorted(x[1] for x in p.evaluate("travel()")) == ["09:00", "17:00"], f"25 two visits to one place on one day: each has its own {p.evaluate('travel()')}")
    p.evaluate("Sched.move(State.get().reminders.find(r=>!r.way&&r.time==='18:00').id+'|'+D(1),D(2),'18:00')"); ok(sorted(x[0] for x in p.evaluate("travel()")) == ["2026-12-31", "2027-01-01"], "25 only the one of the moved visit moves"); p.context.close()
    p = fresh(b); plan(p, "Test Mall", 1, "14:00"); p.evaluate("Actions.apply([{type:'move_reminder',occ:occ(),date:D(2),time:'14:00'},{type:'move_reminder',occ:State.get().reminders.find(r=>r.way).id+'|'+D(1),date:D(2),time:'13:00'}])"); ok(p.evaluate("travel()") == [["2027-01-01", "13:00", ""]] and p.evaluate("Sched.on(D(2)).length") == 2, "25 Himma moves both: still one travel reminder")
    p.evaluate("Sched.setStatus(occ(),'done')"); ok(p.evaluate("travel()")[0][2] == "done", "25 visit done: the travel reminder is not left open"); p.evaluate("Sched.setStatus(occ(),null);Sched.move(occ(),todayKey(),'14:40')"); ok(p.evaluate("travel()") == [], "25 moved to 40 minutes from now: no reminder in the past"); p.evaluate("UI.go('today')"); p.wait_for_timeout(200); ok(p.locator(".wayday").count() == 1, "25 but Today shows the way now"); p.evaluate("Sched.move(occ(),D(4),'12:00')"); ok(p.evaluate("travel()") == [["2027-01-03", "11:00", ""]], "25 moved again: the reminder is back")
    ok(p.evaluate("(()=>{const r=State.get().reminders.find(r=>r.way);return JSON.stringify(FamClean.reminder(r).way)===JSON.stringify(FamClean.reminder(FamClean.reminder(r)).way)&&FamClean.reminder(r).way.visit===visit().id})()"), "25 family sharing keeps the link")
    p.evaluate("()=>{const st=State.get(),v=visit();st.moves={};st.reminders=[{...v,date:D(1),time:'14:00'},{id:'old1',title:'Time to go: Test Mall',kind:'other',time:'13:00',once:true,days:[],date:D(1),active:true,way:{place:'Test Mall',at:'14:00'}}];State.save();Sched.move(occ(),D(2),'15:00')}"); ok(p.evaluate("travel()") == [["2027-01-01", "14:00", ""]], "25 a travel reminder saved by 5.0 follows too"); p.context.close()

@test
def n25_chat(b):
    p = fresh(b, more="answer={message:'I added it.',actions:[{type:'add_reminder',title:'Visit to Louvre Abu Dhabi',kind:'appointment',date:D(1),time:'14:00'}]}"); p.evaluate("UI.go('ask');document.querySelector('#askInput').value='Add a visit to Louvre Abu Dhabi tomorrow at 2 pm';Act.send()"); ok(until(p, "travel().length===1"), "25 a visit from the chat has one too"); p.evaluate("Act['ai-undo']()"); ok(p.evaluate("State.get().reminders.length") == 0, "25 Undo in the chat takes both back"); p.context.close()

@test
def n34(b):
    p = fresh(b); plan(p, "Test Mall", 1, "00:30"); ok(p.evaluate("travel()") == [["2026-12-30", "23:30", ""]], f"34 half past midnight: the reminder is the evening before {p.evaluate('travel()')}"); ok("remind you" in CARD(p) and "30 Dec" in CARD(p) and "11:30" in CARD(p), f"34 and the promise says so {CARD(p)[-90:]!r}")
    p.clock.set_fixed_time("2026-12-30T23:20:00+04:00"); p.evaluate("UI.go('today')"); p.wait_for_timeout(200); ok(p.locator(".wayday").count() == 1, "34 the way is ready that evening"); p.clock.set_fixed_time("2026-12-31T00:10:00+04:00"); p.evaluate("UI.render()"); p.wait_for_timeout(200); ok(p.locator(".wayday").count() == 1, "34 and after midnight"); p.clock.set_fixed_time("2026-12-31T03:00:00+04:00"); p.evaluate("UI.render()"); p.wait_for_timeout(200); ok(p.locator(".waytop").count() == 1, "34 the parking question comes after the visit"); p.context.close()
    p = fresh(b, "23:45"); plan(p, "Test Mall", 1, "00:30"); ok(p.evaluate("travel()") == [] and "remind you" not in CARD(p) and "Shall I show you the way?" in CARD(p), "34 too late for a reminder: no promise, the way now"); ok("remind" not in p.evaluate("Task.say()"), "34 and she does not say it"); p.context.close()

@test
def n33(b):
    p = fresh(b, more="Cal.can=()=>true;Cal.allowed=()=>true;Cal.load=()=>{};Cal.at=Date.now();State.get().settings.calendar=true;Cal.list=[{d:D(1),s:'13:00',ed:D(1),e:'15:00',all:false,free:false,title:'Private event'}]"); plan(p, "Test Mall", 1, "14:00"); T = lambda: p.evaluate("document.querySelector('#hmAgent .fcg button').className+'|'+document.querySelector('#hmAgent .fcg button').getAttribute('aria-label')")
    ok(T().startswith("n|") and "close" in T(), f"33 busy in the phone's calendar {T()}"); ok("Private event" not in p.evaluate("JSON.stringify(State.get())") and "Private event" not in p.evaluate("JSON.stringify(sent)"), "33 the name of the event is not saved or sent"); p.evaluate("Cal.list=[];Himma.render()"); ok(T() == "y|You have time", "33 free again: green"); p.evaluate("Sched.move(occ(),D(20),'14:00');Himma.render()"); ok(T().startswith("u|"), f"33 further than the calendar is read: not known {T()}"); p.context.close()

@test
def n35(b):
    p = fresh(b, more="State.get().person.needs=['autism']"); plan(p, "The Green Planet", 1, "14:00"); x = p.inner_html("#hmAgent .fchk") + p.evaluate("Task.say()"); ok("quiet room" not in x.lower() and "quiet zones" in x.lower(), "35 The Green Planet: quiet zones, not a room"); p.click(".fchk [data-k=quiet]"); ok("There are quiet zones." in CARD(p), "35 the tap says the same"); p.screenshot(path=str(OUT / f"{SCHEME}-review-quiet.png"))
    G = lambda n: p.evaluate("n=>{const c=FamCheck.make(n,D(1),'14:00');return FamCheck.say(c)+JSON.stringify(c.tiles)}", n); ok("There is a quiet room" in G("Yas Mall") and "quiet lounge" in G("DXB Assisted Travel Lounge") and "calm rooms" in G("Zayed Airport Sensory Space"), "35 a room only where the source says room"); ok("water wheelchairs" in G("Aquaventure, Atlantis"), "35 the same for wheelchairs")
    ok("quiet room" not in p.evaluate("(()=>{const m={place:'The Green Planet',date:D(1),time:'14:00',tiles:[['time','y'],['quiet','y'],['park','u'],['door','u']]};return FamCheck.html(m)+FamCheck.say(m)})()").lower(), "35 a check that was saved before is put right"); p.context.close()

SPOTS = """()=>{window.S=(id,name,lat,lon,o)=>({id,src:'osm',kind:'bay',lat,lon,label:'bay',name,...o});Park.call=async q=>{const n=/q=/.test(q)?decodeURIComponent(q.slice(3)):'';if(n)return {results:[/demo/i.test(n)?{name:'Demo Park',area:'Test',lat:24.30,lon:54.50}:{name:'Test Mall',area:'Test',lat:24.46,lon:54.385}]};
  return /lat=24\\.46/.test(q)?{spots:[S('o-a1','Mall bay',24.462,54.385),S('o-a2','Permit bay',24.463,54.386,{access:'permit',changed:true}),S('o-a3','Far bay',24.568,54.385)],total:3}:{spots:[S('o-b1','Park bay',24.301,54.50)],total:1}};CMap.leaflet=async()=>{throw 0}}"""
def ask(p, x): p.evaluate("x=>{UI.go('ask');document.querySelector('#askInput').value=x;return Act.send()}", x); p.wait_for_timeout(300)

@test
def n36(b):
    p = fresh(b); p.evaluate(SPOTS); ask(p, "Find parking near Test Mall"); t = p.evaluate("[...document.querySelectorAll('#chat .pkc')].map(e=>e.textContent)"); ok(len(t) >= 2 and "permit" in t[1] and "changed" in t[1], f"36 the answer keeps both warnings {t[1:2]}"); ok("permit" not in t[0], "36 only where it belongs"); p.screenshot(path=str(OUT / f"{SCHEME}-review-parking.png"))
    p.click("#chat [data-act=pk-show]"); p.wait_for_timeout(300); p.click("[data-act=pk-view][data-v=list]"); a = p.evaluate("document.querySelector('[data-act=pk-go][data-id=o-a2]').getAttribute('aria-label')"); ok("permit" in a and "changed" in a, f"36 the label of Go says both {a!r}"); p.context.close()

@test
def n37(b):
    p = fresh(b); p.evaluate(SPOTS); ask(p, "Find parking near Test Mall"); ask(p, "Find parking near Demo Park"); p.evaluate("document.querySelectorAll('#chat [data-act=pk-show]')[0].click()"); p.wait_for_timeout(300); ok("Test Mall" in p.inner_text("#pkBody h2"), "37 Open under the first answer opens the first place"); p.evaluate("Park.close();UI.go('ask')"); p.evaluate("[...document.querySelectorAll('#chat [data-act=pk-show]')].pop().click()"); p.wait_for_timeout(300); ok("Demo Park" in p.inner_text("#pkBody h2"), "37 and the last one the last place"); p.context.close()
    p = fresh(b); p.evaluate("()=>{State.get().chat=[{role:'bot',local:true,text:'A',go:'oa-step',oa:'salik|1'},{role:'bot',local:true,text:'B',go:'oa-step',oa:'offer:admawaqif|3'}];UI.go('ask');UI.renderAsk();document.querySelectorAll('#chat [data-act=oa-step]')[0].click()}"); p.wait_for_timeout(200); ok(p.evaluate("UI.sheetOpen") and "alik" in p.inner_text("#sheet"), "37 the same for a step of a guide"); p.context.close()

@test
def n38(b):
    p = fresh(b); p.evaluate(SPOTS); ask(p, "Find accessible parking within 15 km near Test Mall"); n = p.locator("#chat .pkc").count(); p.click("#chat [data-act=pk-show]"); p.wait_for_timeout(300); p.click("[data-act=pk-view][data-v=list]"); r = p.locator("#pkBody .pkrow").count(); ok(n == 3 and r == 3, f"38 the map keeps the 15 km {n, r}"); ok(p.inner_text(".pkr button[aria-pressed=true]") == "15 km", "38 and shows it"); p.screenshot(path=str(OUT / f"{SCHEME}-review-15km.png"))
    p.click(".pkr [data-v='10000']"); p.wait_for_timeout(150); ok(p.locator("#pkBody .pkrow").count() == 2 and p.locator(".pkr button").count() == 4 and p.evaluate("document.activeElement.dataset.v") == "10000", "38 another distance: the usual four, the focus stays"); p.evaluate("Park.close();UI.go('ask')"); p.evaluate("document.querySelector('#chat [data-act=pk-show]').click()"); p.wait_for_timeout(300); ok(p.locator("#pkBody .pkrow").count() == 3, "38 opened a second time: still 15 km"); p.context.close()

STEP = "[Onboard.step,document.querySelector('#onboard').classList.contains('show'),!!Codes.view,Codes.view]"
@test
def n39_off(b):
    for how in ("browser", "arrow", "android"):
        p = page(b, init="window.__a=1" if how != "android" else ""); step = lambda: p.evaluate("Onboard.step"); back = {"browser": lambda: p.evaluate("history.back()"), "arrow": lambda: p.click("[data-act=ob-back]"), "android": lambda: p.evaluate("HimmaNative.back()")}[how]
        p.evaluate("Act['ob-next']()"); ok(until(p, "Onboard.step==='lang'"), f"39 {how}, codes off: the language comes first"); p.evaluate("Act['ob-next']()"); ok(until(p, "Onboard.step==='name'"), f"39 {how}: then the name"); p.fill("#obU", "Sara"); p.click("[data-act=ob-next]"); p.wait_for_timeout(150); ok(step() == "fit", f"39 {how}: then what fits you"); p.click("[data-act=ob-next]"); p.wait_for_timeout(150); ok(step() == "look", f"39 {how}: then the look"); back(); p.wait_for_timeout(250); ok(step() == "fit", f"39 {how}: Back to what fits you"); back(); p.wait_for_timeout(250); ok(step() == "name" and p.input_value("#obU") == "Sara", f"39 {how}: Back to the name"); back(); p.wait_for_timeout(300); ok(step() == "lang", f"39 {how}: Back to the language"); back(); p.wait_for_timeout(3000); ok(step() == 0, f"39 {how}: Back from the language to the welcome page ({step()})")
        ok(p.evaluate("Overlays.stack.filter(x=>x==='ob').length") == 0, f"39 {how}: no Back step is left over"); how == "android" and ok(p.evaluate("HimmaNative.back()") in (False, None), "39 android: on the welcome page the phone closes the app"); p.context.close()

@test
def n39_on(b):
    for how in ("browser", "android"):
        p = page(b, port=CPORT); step = lambda: p.evaluate("[Onboard.step,Codes.view||'']"); back = (lambda: p.evaluate("history.back()")) if how == "browser" else (lambda: p.evaluate("HimmaNative.back()"))
        p.evaluate("Act['ob-next']()"); ok(until(p, "Codes.view==='choose'"), f"39 {how}, codes on: guest or code"); p.click("[data-act=cd-have]"); ok(step() == ["code", "enter"], f"39 {how}: type a code"); r = back(); p.wait_for_timeout(300); ok(step() == ["code", "choose"] and (how == "browser" or r), f"39 {how}: Back to the choice {step()}"); p.click("[data-act=cd-guest]"); p.wait_for_timeout(250); ok(step() == ["lang", ""], f"39 {how}: Guest goes on to the language {step()}")
        back(); p.wait_for_timeout(300); ok(step() == ["code", "choose"], f"39 {how}: Back from the language to the choice {step()}"); r = back(); p.wait_for_timeout(300); ok(step() == [0, ""] and (how == "browser" or r) and not p.locator("#cdv.show").count(), f"39 {how}: Back again to the welcome page {step()}"); ok(p.evaluate("Overlays.stack.length") == 0, f"39 {how}: no Back step is left over")
        p.evaluate("Act['ob-next']()"); p.wait_for_timeout(300); ok(step() == ["code", "choose"], f"39 {how}: and forward again"); p.evaluate("State.get().settings.podCode='STAR-48213';Codes.state='ok';Codes.close(true)"); p.wait_for_timeout(200); ok(step()[0] == "lang", f"39 {how}: with a code to the language"); back(); p.wait_for_timeout(400); ok(step() == [0, ""] and p.evaluate("Overlays.stack.length") == 0, f"39 {how}: a phone with a code is not asked again {step()}"); p.context.close()
    p = page(b, port=CPORT); p.evaluate("()=>{const s=Codes.soon;Codes.on=null;Codes.soon=async m=>{await new Promise(f=>setTimeout(f,500));Codes.on=true}}"); p.evaluate("Act['ob-next']()"); p.wait_for_timeout(80); p.evaluate("history.back()"); p.wait_for_timeout(900); ok(p.evaluate("[Onboard.step,Codes.view||'']") == [0, ""], "39 Back while the server is still asked: the page does not jump up later"); p.context.close()

@test
def n40(b):
    p = fresh(b, more="Cal.can=()=>true;Cal.allowed=()=>true;Cal.load=()=>{}"); p.evaluate("UI.go('family');Easy.open('set-cal')"); p.wait_for_timeout(200); t = p.evaluate("[...document.querySelectorAll('.oab .btn')].map(e=>e.textContent)"); ok(t == ["Yes", "No"], f"40 the calendar question has Yes and No {t}")
    p.evaluate("State.get().settings.calendar=true;Cal.at=Date.now();Cal.list=[{d:D(0),s:'00:00',ed:D(0),e:'23:59',all:true,free:false,title:'Test day'}];UI.go('today')"); p.wait_for_timeout(200); ok("All day" in p.evaluate("Cal.lines()"), "40 an all-day event says All day"); ok(p.evaluate("t('cdAll')").startswith("That") and "code" in p.evaluate("t('cdNo')"), "40 the texts of the codes are still there"); p.context.close()

@test
def n41(b):
    p = fresh(b, more="""State.get().settings.aiConsent=false;window.asked=0;const _e=Agent.ensureConsent;Agent.ensureConsent=function(){if(!State.get().settings.aiConsent)asked++;return _e.apply(this,arguments)};Reader.ocr=async()=>'Dear parent, visit on 5 January 2027 at 10:00';UI.go('ask');Himma.task('letter')""")
    png = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000001e221bc330000000049454e44ae426082")
    p.evaluate("()=>{Task.pick(false)}"); p.set_input_files("#gtFile", {"name": "letter.png", "mimeType": "image/png", "buffer": png}); ok(until(p, "asked===1&&UI.sheetOpen"), "41 one question about the AI"); p.click("#sheetFoot .btn:not(.primary)"); p.wait_for_timeout(900); ok(p.evaluate("asked") == 1, f"41 Not now: not asked a second time ({p.evaluate('asked')})"); ok(p.locator("#dText").count() and "Dear parent" in p.input_value("#dText"), "41 the phone reads the letter itself"); ok(p.evaluate("sent.length") == 0, "41 nothing was sent"); p.context.close()

@test
def n43(b):
    p = fresh(b); p.evaluate("Offers.help('admawaqif')"); [p.click("#sheetFoot .btn >> nth=-1") or p.wait_for_timeout(200) for _ in range(2)]; ok(p.locator("#sheetBody [data-act=hc-open]").count() == 1, "43 Mawaqif, step 3: the sign for staff is there"); ok(p.evaluate("['darb','adtaxi','eand','louvre','adbus','admawaqif'].map(i=>Offers.way(Offers.get(i)))") == ["apply", "apply", "store", "visit", "apply", "desk"], "43 the other offers keep their way"); p.context.close()

@test
def n16(b):
    p = fresh(b, more="State.get().contacts=[{id:'c1',name:'Omar',relation:'Friend',phone:'0501110001'},{id:'c2',name:'Omar',relation:'Friend',phone:'0501110002'},{id:'c3',name:'Sara',relation:'Sister',phone:'0501110003'}];window.opened=[];window.open=u=>{if(/^https/.test(u))opened.push(u);return {}}"); ask(p, "Send a message to Omar saying I am late")
    c = p.evaluate("[...document.querySelectorAll('#chat .choice')].map(e=>e.textContent)"); ok(len(c) >= 2 and c[0] != c[1] and "0001" in c[0] and "0002" in c[1], f"16 the last digits tell them apart {c}"); s = p.evaluate("Msg.speech(State.get().chat.slice(-1)[0])"); ok("0001" not in s and "0002" not in s, f"16 no digits in the voice {s!r}"); p.screenshot(path=str(OUT / f"{SCHEME}-review-contacts.png"))
    p.evaluate("document.querySelectorAll('#chat .choice')[1].click()"); p.wait_for_timeout(300); d = p.evaluate("State.get().chat.slice(-1)[0].drafts[0].id"); ok(d == "c2", f"16 the second one is the second one ({d})"); ok("0002" in p.inner_text("#chat .msg:last-child"), "16 and the draft shows which one"); p.evaluate("Chat.ask('Yes')"); p.wait_for_timeout(300); u = p.evaluate("[...opened,...[...document.querySelectorAll('#chat .dfb.wa')].map(e=>e.href)]"); ok(u and all("971501110002" in x for x in u), f"16 WhatsApp opens for that number {u}")
    ask(p, "Send a message to Omar saying hello"); ask(p, "the second one"); ok(p.evaluate("State.get().chat.slice(-1)[0].drafts?.[0].id") == "c2", "16 by voice: the second one"); p.evaluate("Msg.cur=null"); ask(p, "Send a message to Sara saying hello"); ok("0003" not in p.inner_text("#chat .msg:last-child") and p.evaluate("State.get().chat.slice(-1)[0].drafts[0].id") == "c3", "16 one Sara: no digits")
    p.evaluate("Msg.cur={save:{id:'c2',name:'Omar',kin:'friend',phone:'0509990002'}};Msg.store()"); ok(p.evaluate("State.get().contacts.map(c=>c.phone)")[:2] == ["0501110001", "0509990002"], "16 a new number goes to the right one"); p.context.close()

LETTER = """()=>{const S=State.get();S.reminders=[];letter={title:'New days',summary:'New class days.',points:['x'],todo:['Bring the blue folder'],dates:[{date:D(6),time:'15:00',what:'First swimming class',kind:'appointment'},{date:D(6),time:'10:00',what:'Dentist check',kind:'appointment'},{date:D(9),time:'11:00',what:'Parents meeting',kind:'appointment'},{date:D(12),time:'',what:'Class photo',kind:'other'}],session:{what:'Swimming class',days:[2],time:'15:00',start:D(6),replaces_old:false},text:''};
  return Task.letter({text:'Dear parent. '+'Please read this page with care. '.repeat(200)+'The dentist check is on '+D(6)+' at 10:00.'})}"""
@test
def n29(b):
    p = fresh(b); p.evaluate(LETTER); ok(until(p, "Task.step==='found'"), "29 the letter is read"); v = p.inner_text("#gtView"); ok("Dentist check" in v and "10:00" in v, "29 the dentist on the same day is shown"); ok("Parents meeting" in v and "Class photo" in v and "blue folder" in v and "more in the letter" not in v, "28 nothing is only counted"); ok("First swimming class" not in v, "29 the first class is one line with the class"); p.screenshot(path=str(OUT / f"{SCHEME}-review-letter.png"), full_page=True); s = p.evaluate("Task.say()"); ok("Dentist check" in s and "Class photo" in s, "29 the voice says all of it before the yes")
    R = lambda d: p.evaluate("d=>{Task.ex={...Task.ex,dates:[d]};return JSON.stringify(Task.facts())}", d); ok("Dentist" in R({"date": "2027-01-05", "time": "15:00", "what": "Dentist"}) and "Dentist" in R({"date": "2027-01-05", "time": "", "what": "Dentist"}) and "Dentist" in R({"date": "2027-01-12", "time": "15:00", "what": "Dentist"}), "29 also at the same time, without a time, or a week later"); p.context.close()

@test
def n28(b):
    p = fresh(b); p.evaluate(LETTER); until(p, "Task.step==='found'"); p.evaluate("fin={message:'Your plan is ready.',family_todo:[]};job=[[{name:'add_reminder',input:{title:'Swimming',kind:'therapy',days:[2],time:'15:00',start:D(6)}},{name:'add_reminder',input:{title:'Meeting with the school',kind:'appointment',date:D(9),time:'11:00'}}]]"); p.click("[data-act=gt-yes]"); ok(until(p, "Task.m()?.status==='done'"), "28 the job ends")
    g = p.evaluate("sent.find(x=>x.task==='mission').goal"); ok(all(x in g for x in ("Dentist check", "2027-01-05 at 10:00", "Parents meeting", "Class photo", "blue folder")) and len(g) <= 9000, f"28 the planner gets every approved date and task ({len(g)})")
    r = p.evaluate("State.get().reminders.filter(r=>!r.way).map(r=>[r.title,r.once?r.date:'weekly',r.time])"); ok(["Dentist check", "2027-01-05", "10:00"] in r, f"28 what the planner forgot is in the plan {r}"); ok(len(r) == 4, "28 and nothing is there twice"); f = p.evaluate("Task.m().final.todo.map(x=>x.text)"); ok(any("blue folder" in x for x in f) and any("time" in x and "Class photo" in x for x in f), f"28 the task and the missing time are said {f}")
    p.evaluate("Mission.undo(Task.id)"); ok(p.evaluate("State.get().reminders.length") == 0, "28 Undo takes all of it back"); p.context.close()
    p = fresh(b); r = p.evaluate("""async()=>{const run=async(dates,made)=>{State.get().reminders=[];const m={id:'x',log:[],trail:[],ops:[],changes:0,mode:'goal',want:{dates,todo:[]}};m.trail=[{calls:made.map(input=>({name:'add_reminder',input,result:'{"done":true}'}))}];const todo=await Task.rest(m,{});return [State.get().reminders.filter(r=>!r.way).map(r=>r.title),todo]};const d=(what,time)=>({what,time,date:D(4),kind:'appointment'}),i=(title,time)=>({title,time,date:D(4)});
      return [await run([d('Dentist for Omar','10:00')],[i('Meeting for Omar','12:00')]),await run([d('Dentist','10:00')],[i('Tooth doctor','10:00')]),await run([d('Dentist','10:00')],[i('Dentist','09:00')]),await run([d('Dentist','10:00'),d('Eye test','10:00')],[i('Eye test','10:00')])]}""")
    ok(r[0][0] == ["Dentist for Omar"] and r[1] == [[], []] and r[2][0] == [] and "Check the time" in r[2][1][0] and r[3][0] == ["Dentist"], f"28 another thing on that day does not count, a wrong time is said {r}"); p.context.close()
    p = fresh(b, more="State.get().reminders=[{id:'m1',title:'DemoMedX',kind:'medicine',time:'08:00',days:[0,1,2,3,4,5,6],active:true,start:D(-3)}]"); p.evaluate("()=>{letter={title:'L',summary:'S',points:['x'],todo:[],dates:[{date:D(3),time:'09:00',what:'Start DemoMedX',kind:'other'}],session:null,text:'t'};return Task.letter({text:'A letter with a date'})}"); until(p, "Task.step==='found'"); ok(p.locator("[data-med]").is_visible() and "never add medicine" in p.inner_text("[data-med]") and p.locator("[data-act=gt-yes]").count() == 0 and p.evaluate("State.get().reminders.length") == 1, "28 a medicine is never added, and that is said"); p.context.close()

try:
  with sync_playwright() as pw:
    b = pw.chromium.launch()
    for f in TESTS:
        try: f(b)
        except Exception as e: ok(False, f"{f.__name__} stopped: {str(e).splitlines()[0][:160]} (line {traceback.extract_tb(e.__traceback__)[1 if len(traceback.extract_tb(e.__traceback__)) > 1 else 0].lineno})")
        for c in b.contexts: c.close()
    ok(not errors, f"no page errors {errors[:3]}")
finally: [s.kill() for s in srv]
print("FAILED" if bad else "ALL OK", len(bad), bad); sys.exit(bool(bad))
