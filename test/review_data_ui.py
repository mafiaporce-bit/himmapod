#!/usr/bin/env python3
"""Lost or mixed-up data (outside review: 04, 05, 09, 10, 11, 12, 14, 15, 17). Made-up family, real family function on a pretend store, no internet."""
import json, os, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8871; BASE = f"http://127.0.0.1:{PORT}"; OUT = ROOT / "test" / "shots"; OUT.mkdir(exist_ok=True, parents=True); bad = []; errors = []
OLD = os.environ.get("OLD_PAGE")   # an index.html of an older version: phone "old" runs it for real
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
def ok(c, n): print(("  ok   " if c else "  FAIL ") + n, flush=True); c or bad.append(n)
def part(title, fn):
    print(title, flush=True)
    try: fn()
    except Exception as e: ok(False, f"{title}: {str(e)[:260]}")
ip = [0]
def phone(b, demo=False, page=None, name="Sara"):
    ip[0] += 1; c = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="Asia/Dubai", extra_http_headers={"x-nf-client-connection-ip": f"10.44.0.{ip[0]}"}); p = c.new_page(); p.on("pageerror", lambda e: errors.append(str(e)[:200])); p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
    if page: p.route(lambda u: u.rstrip("/") == BASE or u.endswith("/index.html"), lambda r: r.fulfill(body=page, content_type="text/html; charset=utf-8"))
    p.goto(BASE); p.wait_for_timeout(300)
    p.evaluate("([d,s,n])=>{if(d)Demo.load();const st=State.get();st.onboarded=true;st.user.name=n;Object.assign(st.settings,{lang:'en',theme:s,nowCard:false,brief:false,liveVoice:false});State.saveNow()}", [demo, SCHEME, name]); p.reload(); p.wait_for_timeout(500); p.evaluate("Pro.hide();0"); return p
start = lambda p: p.evaluate("Fam.start().then(()=>Fam.cfg().code)")
sync = lambda p: p.evaluate("Fam.sync(true)")
foot = lambda p: p.locator("#sheetFoot button").all_inner_texts()
def press(p, text): p.locator("#sheetFoot button", has_text=text).first.click(); p.wait_for_timeout(450)
# the family's copy as a phone with an older version writes it: only the first records, only the fields it knows
OLDWRITE = """async (more)=>{const k=await Fam.derive(Fam.cfg().code),r=await Fam.api('GET',k.room,0),d=await Fam.open(k.key,r.data);d.contacts=d.contacts.slice(0,30);d.places.forEach(p=>{delete p.lat;delete p.lng});d.reminders.forEach(r=>{delete r.way});delete d.v;delete d.from;d.person.age=more;return (await Fam.api('POST',k.room,0,{room:k.room,base:r.rev,data:await Fam.seal(k.key,d)},k.token)).rev}"""
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch()

    def n04():
        A = phone(b); A.evaluate("""()=>{const st=State.get();st.reminders=[{id:'m1',title:'DemoMedX',kind:'medicine',time:'08:00',once:false,days:[0,1,2,3,4,5,6],date:'',who:'',notes:'',active:true,start:'2020-01-01'}];st.status={};for(let i=2000;i>0;i--)st.status['m1|'+addDays(todayKey(),-i)]='done';st.status['m1|'+todayKey()]='done';State.saveNow()}"""); code = start(A)
        ok(A.evaluate("State.get().status['m1|'+todayKey()]") == "done", "04 today's Taken mark is still there after sharing starts"); ok(A.evaluate("Object.keys(State.get().status).length") == 2001, f"04 this phone keeps every mark {A.evaluate('Object.keys(State.get().status).length')}")
        n = A.evaluate("(async()=>{const k=await Fam.derive(Fam.cfg().code),d=await Fam.open(k.key,(await Fam.api('GET',k.room,0)).data);const l=Object.keys(d.status).map(x=>x.slice(-10)).sort();return [l.length,l[l.length-1]===todayKey(),l[0]<=addDays(todayKey(),-60)]})()"); ok(n[0] <= 1800 and n[1] and n[2], f"04 the shared copy stays under what older phones hold, newest marks first {n}")
        B = phone(b, name="Sami"); B.evaluate("c=>Fam.join(c)", code); ok(B.evaluate("State.get().status['m1|'+todayKey()]") == "done", "04 the other phone sees it"); B.evaluate("State.get().status['m1|'+addDays(todayKey(),-1)]='skipped';State.saveNow()"); sync(B); sync(A); sync(B); sync(A)
        ok(A.evaluate("[State.get().status['m1|'+addDays(todayKey(),-1)],Object.keys(State.get().status).length]") == ["skipped", 2001], "04 later changes travel and no old mark goes"); r = A.evaluate("Fam.cfg().rev"); sync(A); sync(B); sync(A); ok(A.evaluate("Fam.cfg().rev") == r, "04 the phones do not write for ever"); A.context.close(); B.context.close()
    part("04 done marks", n04)

    def n09():
        A = phone(b); A.evaluate("""()=>{const st=State.get();st.contacts=[...Array(31).keys()].map(i=>({id:'c'+i,name:'Demo '+i,phone:'050 000 0'+(100+i),relation:'',em:i%2===0}));st.places=[{id:'p1',name:'Demo Shop',area:'Corniche, Abu Dhabi',pod:'yes',spots:'',entrance:'unknown',lift:'unknown',toilet:'unknown',quiet:'',notes:'',lat:24.47,lng:54.35}];st.reminders=[{id:'w1',title:'Time to go: Demo Shop',kind:'other',time:'10:00',once:true,days:[],date:todayKey(),who:'',notes:'',active:true,start:todayKey(),way:{place:'Demo Shop',lat:24.47,lng:54.35,at:'11:00'}}];State.saveNow()}"""); code = start(A)
        has = "[State.get().contacts.length,State.get().places[0].lat,State.get().places[0].lng,State.get().reminders[0].way?.place,State.get().reminders[0].way?.at]"; full = [31, 24.47, 54.35, "Demo Shop", "11:00"]
        ok(A.evaluate(has) == full, f"09/15 nothing is cut when sharing starts {A.evaluate(has)}"); ok(A.evaluate("Places.saved({name:'Demo Shop',lat:25.2,lng:55.27})") is None, "15 a branch far away is not shown as saved"); A.reload(); A.wait_for_timeout(700); ok(A.evaluate(has) == full, "09/15 also after the app was closed")
        B = phone(b, name="Sami"); B.evaluate("c=>Fam.join(c)", code); ok(B.evaluate(has) == full, f"09/15 the second phone gets all of it {B.evaluate(has)}")
        A.evaluate(OLDWRITE, "8"); sync(A); sync(B); ok(A.evaluate(has) == full and B.evaluate(has) == full and A.evaluate("State.get().person.age") == "8", f"09/15 a phone with an older version in the family deletes nothing {A.evaluate(has)} {B.evaluate(has)}")
        A.evaluate("State.get().contacts=State.get().contacts.filter(c=>c.id!=='c30');delete State.get().places[0].lat;delete State.get().places[0].lng;State.saveNow()"); sync(A); sync(B); ok(B.evaluate("[State.get().contacts.length,'lat' in State.get().places[0]]") == [30, False], "09/15 a real deletion still travels")
        B.evaluate("localStorage.setItem(Fam.BASE_KEY,JSON.stringify((()=>{const x=JSON.parse(localStorage.getItem(Fam.BASE_KEY));delete x._v;return x})()))"); r = A.evaluate("Fam.cfg().rev"); sync(B); sync(A); ok(A.evaluate("Fam.cfg().rev") == r, "09 a base from an older version makes no change by itself")
        # too big: nothing goes, everything stays here, one clear line
        A.evaluate("State.get().docs=[...Array(110).keys()].map(i=>({id:'d'+i,title:'L'+i,text:(i+' word ').repeat(2400).slice(0,19000),dates:[],created:'2026-12-01T00:00:00Z',explain:null}));State.saveNow()"); x = sync(A); A.wait_for_timeout(200); ok(x is False and A.evaluate("State.get().docs.length") == 110 and "too big" in A.inner_text("#toast") and "Nothing is lost" in A.inner_text("#toast"), f"04/09 too big to share: all 110 letters stay, and it says so ({A.inner_text('#toast')})")
        A.context.close(); B.context.close()
    part("09 and 15: contacts, map positions, the way", n09)

    def n05():
        A = phone(b); A.evaluate("()=>{const st=State.get();st.reminders=[{id:'f1',title:'Test class',kind:'therapy',time:'16:00',once:false,days:[2],date:'',who:'',notes:'',active:true,start:todayKey()}];st.contacts=[{id:'k1',name:'Sami',phone:'050 000 0001',relation:'Father'}];State.saveNow()}"); code = start(A)
        def join(p):
            p.evaluate("UI.go('family');Act['fam-open']()"); p.wait_for_timeout(350); p.fill("#famCodeIn", code); p.click("#famJoin"); p.wait_for_timeout(1500)
        B = phone(b, name="Omar"); B.evaluate("()=>{const st=State.get();st.person.allergies='Peanuts';st.board={custom:[{id:'b1',label:'Juice',say:'I want juice',e:'🧃',img:''}]};State.saveNow()}"); join(B)
        ok(B.evaluate("Fam.on()") is False and B.evaluate("State.get().person.allergies") == "Peanuts" and foot(B) == ["Keep both", "Only the family plan", "Cancel"], f"05 it asks before anything is replaced {foot(B)}"); s = B.inner_text("#sheetBody"); ok("Emergency card" in s and "Talk board" in s and s.strip().endswith("What should stay on this phone?"), f"05 it says what this phone has: {s!r}"); B.screenshot(path=str(OUT / f"{SCHEME}-review-data-join.png"))
        press(B, "Only the family plan"); ok("Yes, delete" in foot(B) and "cannot undo" in B.inner_text("#sheetBody") and B.evaluate("State.get().person.allergies") == "Peanuts", "05 only the family plan: a second clear question"); press(B, "Back"); press(B, "Cancel"); ok(B.evaluate("[Fam.on(),State.get().person.allergies,State.get().board.custom.length]") == [False, "Peanuts", 1], "05 Cancel changes nothing"); ok("Nothing was changed" in B.inner_text("#toast"), "05 and it says so")
        B.evaluate("UI.closeSheet()"); B.wait_for_timeout(300); join(B); press(B, "Keep both"); B.wait_for_timeout(1500); x = B.evaluate("[Fam.on(),State.get().person.allergies,State.get().board.custom.length,State.get().reminders.length,State.get().contacts.length,State.get().benefits.length]"); ok(x == [True, "Peanuts", 1, 1, 1, 7], f"05 Keep both: all of both plans {x}"); sync(A); ok(A.evaluate("[State.get().person.allergies,State.get().board.custom.length]") == ["Peanuts", 1], "05 and the family has it too")
        # two different emergency cards
        C = phone(b, demo=True); C.evaluate("State.get().person.allergies='Eggs';State.saveNow()"); join(C); press(C, "Keep both"); s = C.inner_text("#sheetBody"); ok(C.evaluate("Fam.on()") is False and "Peanuts" in s and "Eggs" in s and foot(C)[:2] == ["The family card", "The card on this phone"], f"05 two different cards: she shows both and asks {foot(C)}"); C.screenshot(path=str(OUT / f"{SCHEME}-review-data-cards.png"))
        press(C, "The card on this phone"); C.wait_for_timeout(1500); ok(C.evaluate("[Fam.on(),State.get().person.allergies]") == [True, "Eggs"] and C.evaluate("State.get().reminders.some(r=>r.id==='f1')&&State.get().reminders.length>2"), "05 the chosen card, and the plans of both")
        D = phone(b, demo=True); join(D); press(D, "Only the family plan"); press(D, "Yes, delete"); D.wait_for_timeout(1500); ok(D.evaluate("[Fam.on(),State.get().person.allergies,State.get().reminders.some(r=>r.id==='f1')]") == [True, "Eggs", True] and D.evaluate("Fam.canon({...Fam.pack(),devices:0})") == C.evaluate("Fam.canon({...Fam.pack(),devices:0})"), "05 only the family plan, after a clear yes")
        E = phone(b); join(E); ok(E.evaluate("Fam.on()") is True, "05 an empty phone joins without a question")
        F = phone(b); F.evaluate("()=>{State.get().onboarded=false;State.get().person.blood='B+';State.saveNow()}"); F.reload(); F.wait_for_timeout(500); F.evaluate("Act['ob-join']()"); F.wait_for_timeout(200); F.fill("#obU", "Sami"); F.fill("#obCode", code); F.click("[data-act=ob-join-go]"); F.wait_for_timeout(1500); ok(F.evaluate("Fam.on()") is False and "Keep both" in foot(F), "05 the first page asks too"); F.locator("#sheetFoot button", has_text="Cancel").click(timeout=2000); F.wait_for_timeout(450); ok(F.evaluate("[Fam.on(),State.get().person.blood,State.get().onboarded]") == [False, "B+", False] and F.locator("[data-act=ob-join-go]").is_enabled(), "05 Cancel there: back on the first page")
        for p in (A, B, C, D, E, F): p.context.close()
    part("05 joining with a phone that has a plan", n05)

    def n10():
        A = phone(b); A.evaluate("(async()=>{await FS.open();const p=FS.newProfile('Demo','6-8');FS.profiles.push(p);FS.setActive(p.id);await FS.save(p);FS.go('home')})()"); A.wait_for_timeout(300)
        B = A.context.new_page(); B.on("pageerror", lambda e: errors.append(str(e)[:200])); B.route(lambda u: u.startswith("https://"), lambda r: r.abort()); B.goto(BASE); B.wait_for_timeout(500); B.evaluate("Pro.hide();FS.open()"); B.wait_for_timeout(400)
        A.evaluate("FS.noteSheet()"); A.wait_for_timeout(300); A.fill("#fsN_noticed", "Calm after the park"); press(A, "Save"); B.evaluate("FS.goalSheet()"); B.wait_for_timeout(300); B.fill("#fsGTitle", "Wash hands"); press(B, "Save")
        read = "FSDB.all().then(l=>l.map(p=>[p.notes.map(n=>n.noticed),p.goals.map(g=>g.title+':'+g.log.map(x=>x.note).join('+')),p.helps]))"; ok(A.evaluate(read) == [[["Calm after the park"], ["Wash hands:"], ""]], f"10 the note of one window and the goal of the other are both saved {A.evaluate(read)}")
        ok(B.evaluate("FS.cur().notes.length") == 1, "10 the second window shows the note too"); A.evaluate("FS.close();FS.open()"); A.wait_for_timeout(300); ok(A.evaluate("FS.cur().goals.length") == 1, "10 opened again: the newest version")
        for p, x in ((A, "Day one"), (B, "Day two")): p.evaluate("([x])=>{const p=FS.cur();p.goals[0].log.push({date:todayKey(),note:x});p.helps=x;return FS.save(p)}", [x])
        x = A.evaluate(read)[0]; ok(all(y in x[1][0] and y in x[2] for y in ("Day one", "Day two")), f"10 both progress notes and both texts in one box stay {x}")
        A.evaluate("FS.fresh()"); A.evaluate("()=>{const p=FS.cur();p.notes=[];return FS.save(p)}"); B.evaluate("()=>{const p=FS.cur();p.age='9-12';return FS.save(p)}"); ok(A.evaluate(read)[0][0] == [], "10 a deleted note does not come back")
        A.evaluate("FSDB.del(FS.pid)"); r = B.evaluate("()=>{const p=FS.cur();p.nick='X';return FS.save(p)}"); ok(r is False and A.evaluate(read) == [] and "deleted in another window" in B.inner_text("#toast"), "10 a child deleted in one window is not written back, and she says so"); A.context.close()
    part("10 Family Support in two windows", n10)

    def n11():
        A = phone(b); A.evaluate("(async()=>{await FS.open();const p=FS.newProfile('Demo','6-8');FS.profiles.push(p);FS.setActive(p.id);await FS.save(p);FS.go('sensory')})()"); A.wait_for_timeout(300); long = ("soft music in the car " * 6)[:110].strip(); many = "\n".join(f"thing {i}" for i in range(28))
        A.evaluate("document.querySelectorAll('.fssense').forEach(d=>d.open=true)"); A.fill("#fsS_sound_likes", long); A.fill("#fsS_light_avoids", many); A.click("#fsSensSave"); A.wait_for_timeout(400); ok("Saved" in A.inner_text(".fsnotice"), "11 it says Saved"); A.reload(); A.wait_for_timeout(500); A.evaluate("FS.open('sensory')"); A.wait_for_timeout(300)
        ok(A.input_value("#fsS_sound_likes") == long and A.input_value("#fsS_light_avoids") == many, f"11 all of the text is there again ({len(A.input_value('#fsS_sound_likes'))} letters, {A.input_value('#fsS_light_avoids').count(chr(10)) + 1} lines)"); A.evaluate("FS.go('report')"); A.wait_for_timeout(200); A.click("#fsRPrev"); A.wait_for_timeout(300); ok("thing 27" in A.inner_text("#fsReport"), "11 also in the report"); A.context.close()
    part("11 sensory preferences", n11)

    def n12():
        A = phone(b); text = "Dear parent, this is a test letter. " * 560 + "\nAppointment on 05/01/2027 at 10:30."; A.evaluate("Docs.result({title:'',text:''})"); A.wait_for_timeout(250); A.fill("#dTitle", "Test letter"); A.fill("#dText", text); press(A, "Save"); ok(A.evaluate("State.get().docs.length") == 0 and A.evaluate("UI.sheetOpen") and A.input_value("#dText") == text, "12 too long: not saved, and the whole draft stays"); m = A.locator("#sheetBody .merr"); ok(m.count() == 1 and f"{len(text) - 20000} letters too long" in m.inner_text(), "12 it says how much is too long"); A.screenshot(path=str(OUT / f"{SCHEME}-review-data-letter.png"))
        short = text[-19990:]; A.fill("#dText", short); press(A, "Save"); d = A.evaluate("State.get().docs[0]"); ok(d["text"] == short.strip() and any(x["key"] == "2027-01-05" for x in d["dates"]) and not A.evaluate("UI.sheetOpen"), "12 shorter: saved with its end")
        A.evaluate("Act._placeForm(null)"); A.wait_for_timeout(250); A.fill("#pName", "Demo Shop"); A.fill("#pNotes", "x" * 320); press(A, "Save"); ok(A.evaluate("State.get().places.length") == 0 and "20 letters too long" in A.inner_text("#sheetBody"), "12 the same for the notes of a place"); A.evaluate("UI.closeSheet()"); A.context.close()
    part("12 a long letter", n12)

    def n14():
        A = phone(b); A.evaluate("UI.go('community')"); keep = "([a,e,h,n])=>{Comm.from='places';Comm.draft={kind:'place',title:n,shop:'Demo Shop',area:a,who:'',note:'',em:e,cats:['help'],has:h};Comm.only()}"
        A.evaluate(keep, ["Corniche", "Abu Dhabi", ["lift"], "Big lift"]); A.evaluate(keep, ["Marina", "Dubai", ["toilet"], "Ask at the desk"]); l = A.evaluate("State.get().places.map(p=>[p.area,p.lift,p.toilet,p.notes])"); ok(l == [["Corniche, Abu Dhabi", "yes", "unknown", "Big lift"], ["Marina, Dubai", "unknown", "yes", "Ask at the desk"]], f"14 two branches, two records {l}")
        A.evaluate(keep, ["Corniche", "Abu Dhabi", ["pod"], ""]); ok(A.evaluate("[State.get().places.length,State.get().places[0].pod,State.get().places[0].lift,State.get().places[1].pod]") == [2, "yes", "yes", "unknown"], "14 the same branch again: one record, updated")
        ok(A.evaluate("[Places.upsert({name:'Demo Shop',toilet:'no'}).area,Places.upsert({name:'Demo Shop',lift:'no'}).area,State.get().places.length,State.get().places[0].lift,State.get().places[1].toilet]") == ["", "", 3, "yes", "yes"], "14 no branch said: neither of the two is changed")
        s = lambda a, o: A.evaluate("([a,o])=>{State.get().places=[{id:'x',pod:'unknown',area:'',...a}];return !!Places.saved(o)}", [a, o]); ok(not s({"name": "Demo Shop", "area": "Corniche"}, {"name": "Demo Shop", "area": "Marina"}) and s({"name": "Demo Shop", "area": "Corniche, Abu Dhabi"}, {"name": "Demo Shop", "address": "Corniche Street, Abu Dhabi"}) and s({"name": "Demo Shop"}, {"name": "demo shop", "area": "Dubai"}), "14 area against area; an old record without an area is found as before")
        ok(s({"name": "dubai mall!"}, {"name": "The Dubai  Mall", "address": "Dubai"}) and s({"name": "Lulu, Test", "lat": 25.1, "lng": 55.2}, {"name": "LuLu Test", "lat": 25.101, "lon": 55.201}) and not s({"name": "Test Mall", "area": "Dubai"}, {"name": "Test Mall", "address": "Dubai Street, Abu Dhabi"}) and s({"name": "Dubai Mall", "area": "Downtown Dubai"}, {"name": "Dubai Mall", "address": "Test Street, Dubai"}) and A.evaluate("()=>{State.get().places=[];['Test Mall','The Test Mall','test mall'].forEach(name=>Places.upsert({name,area:'Dubai'}));return State.get().places.length}") == 1, "14 the rules from before still hold"); A.context.close()
    part("14 two branches with one name", n14)

    def n17():
        A = phone(b); A.evaluate("()=>{Offers.fam=[];State.get().places=[{id:'mm',name:'Marina Mall',area:'Abu Dhabi',pod:'yes',spots:'',entrance:'yes',lift:'yes',toilet:'yes',quiet:'',notes:'',lat:24.476,lng:54.321}];State.saveNow();Know.maps={}}")
        tiles = lambda place, spot=None: A.evaluate("([p,s])=>{const c=FamCheck.make(p,addDays(todayKey(),1),'14:00',s);const o=Object.fromEntries(c.tiles);return [o.park,o.door,'lat' in c]}", [place, spot])
        ok(tiles("Marina Mall") == ["y", "y", True] and tiles("The Marina Mall, Abu Dhabi") == ["y", "y", True], "17 the place itself: its facts"); ok(tiles("Marina Park") == ["u", "u", False], f"17 Marina Park: nothing of Marina Mall {tiles('Marina Park')}"); ok(tiles("Marina Mall", {"name": "Marina Mall", "lat": 25.07, "lng": 55.13}) == ["u", "u", True] and tiles("Marina Mall, Dubai") == ["u", "u", False], "17 a Marina Mall in another city: not known")
        A.evaluate("()=>{Know.maps={'Abu Dhabi':{at:Date.now(),places:[{key:'a',name:'Marina Park',area:'Marina',lat:24.48,lon:54.33,pod:[0,3],entrance:[0,2],n:3},{key:'b',name:'Test Cafe',area:'Marina',lat:24.48,lon:54.33,pod:[3,0],entrance:[3,0],n:3},{key:'c',name:'Demo Shop',area:'Corniche',lat:24.47,lon:54.34,pod:[3,0],entrance:[3,0],n:3},{key:'d',name:'Demo Shop',area:'Khalifa City',lat:24.42,lon:54.58,pod:[0,3],entrance:[0,3],n:3}]}}}")
        ok(tiles("Marina Park") == ["n", "n", True], f"17 its own test record counts {tiles('Marina Park')}"); ok(tiles("Marina") == ["u", "u", False], f"17 only an area: no facts of a cafe there {tiles('Marina')}"); ok(tiles("Demo Shop") == ["u", "u", False] and tiles("Demo Shop Corniche") == ["y", "y", True] and tiles("Demo Shop", {"name": "Demo Shop", "area": "Khalifa City"}) == ["n", "n", True], "17 two branches: only when it is clear which one")
        w = A.evaluate("""()=>{const st=State.get();st.reminders.push({id:'w9',title:'x',kind:'other',time:'08:00',once:true,days:[],date:addDays(todayKey(),-1),active:true,start:todayKey(),way:{place:'Marina Park',at:'09:00'}});Act['way-told']({dataset:{id:'w9',v:'no'}});return [st.places.find(p=>p.id==='mm').pod,st.places.find(p=>p.name==='Marina Park')?.pod]}"""); ok(w == ["yes", "no"], f"17 the answer after the visit is saved for that place only {w}")
        m = A.evaluate("()=>{const c=(places)=>{const m={role:'bot',ai:true,text:'ok',cards:[{ok:true,text:'Added: Visit Marina Park'}],places};State.get().reminders.push({id:uid(),title:'Visit Marina Park',kind:'appointment',time:'14:00',once:true,days:[],date:addDays(todayKey(),2),notes:'',active:true,start:todayKey()});Chat.push(m);return m.check&&m.check.place};return c([{name:'Marina Mall',pod:'yes',entrance:'yes',lat:24.476,lng:54.321},{name:'Marina Park',pod:'no',entrance:'unknown'}])}"); ok(m == "Marina Park", f"17 in the chat: the place of the visit, not the first result ({m})")
        ok(A.evaluate("[Know.named('is there parking at Marina Park','Marina Mall'),Know.named('the park near marina mall','Marina Mall'),Know.named('visit the marina','Marina Mall')]") == [False, True, True], "17 a question about Marina Park is not about Marina Mall")
        o = A.evaluate("['Yas Mall','SeaWorld','The Louvre','Marina Mall','Marina Park'].map(x=>Offers.all().filter(o=>FamCheck.offerAt(o,x)).map(o=>o.id).length>0)"); ok(o[0] and o[1] and o[2] and not o[4], f"17 the offers of a place are still found {o}"); A.context.close()
    part("17 facts of another place", n17)

    if OLD:
        def mixed():
            A = phone(b); A.evaluate("()=>{const st=State.get();st.contacts=[...Array(33).keys()].map(i=>({id:'c'+i,name:'Demo '+i,phone:'050 000 0'+(100+i),relation:''}));st.places=[{id:'p1',name:'Demo Shop',area:'',pod:'yes',spots:'',entrance:'unknown',lift:'unknown',toilet:'unknown',quiet:'',notes:'',lat:24.47,lng:54.35}];st.reminders=[{id:'m1',title:'DemoMedX',kind:'medicine',time:'08:00',once:false,days:[0,1,2,3,4,5,6],date:'',who:'',notes:'',active:true,start:'2020-01-01'}];for(let i=2100;i>=0;i--)st.status['m1|'+addDays(todayKey(),-i)]='done';State.saveNow()}"); code = start(A)
            O = phone(b, page=pathlib.Path(OLD).read_text(), name="Sami"); O.evaluate("c=>Fam.join(c)", code); ok(O.evaluate("typeof Fam.enter") == "undefined", "mixed: the second phone really runs the older version")
            for i in range(3):
                O.evaluate("i=>{State.get().contacts[0].relation='R'+i;State.get().status['m1|'+addDays(todayKey(),1+i)]='skipped';State.saveNow()}", i); sync(O); sync(A); sync(O); sync(A)
                x = A.evaluate("[State.get().contacts.length,State.get().places[0].lat,Object.keys(State.get().status).length,State.get().status['m1|'+todayKey()],State.get().contacts.find(c=>c.id==='c0').relation]"); ok(x == [33, 24.47, 2102 + i, "done", f"R{i}"], f"mixed round {i + 1}: nothing lost on the new phone {x}")
            ok(O.evaluate("[State.get().contacts.length,State.get().status['m1|'+todayKey()]]") == [30, "done"], "mixed: the older phone keeps what it can hold, and today's mark"); r = A.evaluate("Fam.cfg().rev"); [x.evaluate("Fam.sync()") for x in (O, A, O, A, O, A)]; ok(A.evaluate("Fam.cfg().rev") == r, f"mixed: when nobody changes anything, nobody writes {A.evaluate('Fam.cfg().rev') - r}")
        part("a phone with an older version in the family", mixed)
    ok(not errors, f"no page errors {errors[:2]}")
finally: srv.kill()
print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
