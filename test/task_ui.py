#!/usr/bin/env python3
""""Give me a task" with a pretend AI: the simple Ask page, the three tasks, a letter (sample, photo, blurry, error),
one clear yes before the old days stop, live steps, the question about two things too close together, Done, Undo, Why,
Back, voice answers, the card on Today, six languages and small screens. Usage: task_ui.py light|dark [picture folder]"""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8831
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5)
bad = []; errors = []; posts = []; held = []; mode = {"letter": "ok", "slow": .25}
def ok(c, name): print(("  ok   " if c else "  FAIL ") + name); c or bad.append(name)
def tool(_n, **i): return {"name": _n, "input": {"why": "Because it helps.", **i}}
def res(tr, n): return [json.loads(c["result"]) for r in tr for c in r["calls"] if c["name"] == n]
def mission(b):
    tr = b["trail"]; n = len(tr)
    if b.get("mode") == "checkin":
        if n == 0: return {"done": False, "say": "", "calls": [tool("get_schedule", days=7), tool("add_reminder", title="Renew the parking permit", kind="renewal", time="10:00", date=mode["later"], why="Your parking permit ends soon.")]}
        return {"done": True, "final": {"message": "Your week is ready."}}
    if "LETTER" in b["goal"]:
        if n == 0: return {"done": False, "say": "First I look.", "calls": [tool("get_schedule", days=14), tool("get_benefits")]}
        its = res(tr, "get_schedule")[-1]["items"]
        if n == 1:
            sp = next(i for i in its if "peech" in i["title"] or "نطق" in i["title"])
            return {"done": False, "say": "", "calls": [tool("add_reminder", title="Speech therapy", kind="therapy", time="16:30", days=[1, 3], start=mode["start"], who="Dad"), tool("stop_reminder", occ=sp["occ"], **{"from": mode["start"]}), tool("get_schedule", days=14)]}
        if n == 2:
            d = next(i for i in its if i["kind"] == "appointment"); nxt = mode["tue"]
            return {"done": False, "say": "", "calls": [tool("find_free_time", date=nxt), tool("move_reminder", occ=d["occ"], date=nxt, time="17:00")]}
        if n == 3: return {"done": False, "say": "", "calls": [tool("draft_message", to="Dentist", text="Hello, can we come on Tuesday at 5:00 pm instead?")]}
        return {"done": True, "final": {"message": "Therapy has the new days and the dentist moved.", "family_todo": ["Bring the PoD card to the first session", "Send the message"], "choices": []}}
    if n == 0: return {"done": False, "say": "", "calls": [tool("get_schedule", days=7), tool("check_parking_map", name="Marina Mall")]}
    return {"done": True, "final": {"message": "Everything looks fine this week.", "family_todo": []}}
def handle(route):
    rq = route.request; send = lambda o, s=200: route.fulfill(status=s, content_type="application/json", body=json.dumps(o))
    if rq.method == "GET": return send({"ok": True, "service": "himma-agent", "hasKey": True, "model": "claude-sonnet-5-6", "places": "osm"})
    b = rq.post_data_json; posts.append(b)
    if mode.get("hold"): held.append((route, b)); return
    reply(route, b)
def go(): mode["hold"] = False; [reply(*held.pop(0)) for _ in range(len(held))]
def reply(route, b):
    send = lambda o, s=200: route.fulfill(status=s, content_type="application/json", body=json.dumps(o)); time.sleep(mode["slow"])
    if b["task"] == "mission": return send({"ok": True, **mission(b)})
    if b["task"] == "explain_letter":
        if mode["letter"] == "error": return send({"ok": False, "error": "no"}, 502)
        if mode["letter"] == "blurry": return send({"ok": True, "title": "", "summary": "The photo is not clear. I cannot read it.", "points": [], "todo": [], "dates": [], "session": None, "text": ""})
        return send({"ok": True, "title": "New therapy days", "summary": "Speech therapy moves.", "points": ["From the centre"], "todo": ["Bring Omar’s PoD card to the first session"], "dates": [{"date": mode["start"], "time": "16:30", "what": "First session", "kind": "therapy"}], "session": {"what": "Speech therapy", "days": [1, 3], "time": "16:30", "start": mode["start"], "replaces_old": True}, "text": "" if b.get("text") else "Dear parent, new days for speech therapy."})
    send({"ok": False}, 400)
def shot(p, n): p.wait_for_timeout(450); p.screenshot(path=str(OUT / f"{SCHEME}-task-{n}.png"))
def wait(p, js, ms=9000):
    end = time.time() + ms / 1000
    while time.time() < end:
        if p.evaluate(js): return True
        p.wait_for_timeout(80)
    return False
def fresh(b, w=390, hh=844, lang="en"):
    p = b.new_context(viewport={"width": w, "height": hh}, color_scheme=SCHEME).new_page(); p.on("pageerror", lambda e: errors.append(str(e)[:160])); p.route("**/api/agent", handle)
    p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(300)
    p.evaluate("([l,s])=>{State.get().settings.lang=l;State.get().settings.theme=s;Demo.load();Object.assign(State.get().settings,{lang:l,theme:s,aiConsent:true,nowCard:false,brief:false,liveVoice:false,speakOut:false});State.get().chat=[];State.saveNow()}", [lang, SCHEME]); p.reload(); p.wait_for_timeout(500)
    p.evaluate("()=>{Pro.hide();UI.go('ask');return Agent.health()}"); p.wait_for_timeout(300)
    mode.update(p.evaluate("()=>{const s=addDays(todayKey(),((8-new Date().getDay())%7)||7);return {start:s,tue:addDays(s,1),later:addDays(todayKey(),5)}}")); return p
T = lambda p: p.inner_text("#hmAgent .hm-copy h1"); V = lambda p: p.inner_text("#gtView")
FIT = """()=>{const W=innerWidth,o=[];document.querySelectorAll('#hmAgent *').forEach(e=>{if(!e.offsetParent||e.closest('.hm-sky-dots,.sr,canvas'))return;const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)&&!e.closest('.hm-stage'))o.push(e.className||e.tagName)});return document.documentElement.scrollWidth>W+1?['page wide',...o]:o}"""
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"]); p = fresh(b)
    ok(T(p) == "Give me a task.", "first page"); ok(p.locator("#hmAgent button:visible").count() - p.locator("#ftGo button:visible").count() <= 4, "first page is simple"); shot(p, 1)
    p.click(".gtsee"); ok(p.locator("#gtView .gtopt").count() == 3, "three tasks"); shot(p, 2)
    p.click("[data-act=gt-letter]"); ok(T(p) == "Show me the letter", "letter page"); shot(p, 3)
    p.evaluate("history.back()"); p.wait_for_timeout(250); ok(T(p) == "What should I do?", "phone Back goes one view up"); p.evaluate("history.back()"); p.wait_for_timeout(250); ok(T(p) == "Give me a task." and p.evaluate("UI.tab") == "ask", "Back again: the first page")
    before = p.evaluate("JSON.stringify(State.get().reminders)"); p.click(".gtsee"); p.click("[data-act=gt-letter]"); mode["hold"] = True; p.click("[data-act=gt-sample]"); wait(p, "Task.step==='read'"); ok("Reading" in T(p), "reading"); shot(p, 4); go()
    ok(wait(p, "Task.step==='found'"), "found"); q = p.inner_text("#gtView .gtq"); ok("stop the old ones" in q and ("AM" in q or "PM" in q), "the yes names the old days"); shot(p, 5)
    ok(p.evaluate("JSON.stringify(State.get().reminders)") == before and not [x for x in posts if x["task"] == "mission"], "nothing changed before the yes")
    p.click("[data-act=gt-all]"); p.wait_for_timeout(400); ok("Dear parent" in p.input_value("#dText"), "whole letter"); p.evaluate("UI.closeSheet()"); p.wait_for_timeout(400); ok(p.evaluate("Task.step") == "found", "back on what it says")
    p.click("[data-act=gt-yes]"); wait(p, "Task.m()?.trail.length===1"); mode["hold"] = True; ok(wait(p, "document.querySelectorAll('.gtst li[data-i]').length>=2"), "live steps"); wait(p, "Task.m()?.trail.length===2"); shot(p, 6); go()
    ok(wait(p, "Task.m()?.status==='waiting'"), "one question"); ok("too close" in V(p) and "Dentist" in V(p) and "Speech" in V(p), "shows the two things"); shot(p, 7)
    r = p.evaluate("State.get().reminders.map(r=>({t:r.title,s:r.start,u:r.until,a:r.active,d:r.days,o:r.once}))"); ok(any(x.get("u") == mode["start"] and x["a"] for x in r), "old days go on until the new ones begin"); ok(any(x["s"] == mode["start"] and x["d"] == [1, 3] for x in r), "new days start with the letter")
    ok(p.evaluate("Object.keys(State.get().moves).length") == 0, "the dentist did not move without a yes")
    p.evaluate("()=>{const i=document.querySelector('#askInput');i.value='yes';Chat.voice=true;Act.send()}"); ok(wait(p, "Task.m()?.status==='done'"), "a spoken yes works, and done"); ok(p.evaluate("Object.keys(State.get().moves).length") == 1 and p.evaluate("State.get().chat.length") == 0, "moved, chat stays empty"); shot(p, 8)
    p.click("#gtView .yes"); p.wait_for_timeout(400); ok("instead?" in p.inner_text("#sheetBody .draft.df") and "Not sent yet" in p.inner_text("#sheetBody .draft.df"), "the message, not sent"); p.locator("#sheetBody summary", has_text="What I did and why").click(); ok("Because it helps" in p.inner_text("#sheetBody .mslog"), "and why, with a tap"); p.evaluate("UI.closeSheet()"); p.wait_for_timeout(400)
    p.click("#gtView [data-act=ms-undo]"); p.wait_for_timeout(300); KEY = "x=>JSON.stringify(JSON.parse(x).map(r=>[r.id,r.title,r.start||'',r.until||'',r.once||'',r.time,r.days,r.active]))"; ok(p.evaluate(KEY, before) == p.evaluate(KEY, p.evaluate("JSON.stringify(State.get().reminders)")) and p.evaluate("Object.keys(State.get().moves).length") == 0, "Undo takes all back")
    j = json.dumps(posts); ok("000 000" not in j and "Peanuts" not in j and "Daily medicine" not in j, "no phone numbers, medical details or medicine names leave")
    # photo, blurry, error, no
    p.evaluate("history.back()"); p.wait_for_timeout(300); ok(T(p) == "Give me a task.", "Back from Done"); Image.new("RGB", (900, 1200), "#eee").save("/tmp/letter.jpg"); mode["slow"] = .4
    def photo(k):
        mode["letter"] = k; p.evaluate("Himma.task('letter')")
        with p.expect_file_chooser() as f: p.click("[data-act=gt-pic]")
        f.value.set_files("/tmp/letter.jpg")
    mode["hold"] = True; photo("ok"); ok(wait(p, "!!document.querySelector('.gtpaper img')"), "the photo is on the page while she reads"); go(); wait(p, "Task.step==='found'"); ok("image" in posts[-1] and p.evaluate("!Task.src.url||true"), "photo read by the AI"); p.click("[data-act=gt-no]"); p.wait_for_timeout(200); ok(T(p) == "Give me a task." and p.evaluate(KEY, before) == p.evaluate(KEY, p.evaluate("JSON.stringify(State.get().reminders)")), "No changes nothing")
    photo("blurry"); wait(p, "Task.step==='found'"); ok("not clear" in V(p) and p.locator("[data-act=gt-yes]").count() == 0, "blurry photo: no yes button"); photo("error"); ok(wait(p, "Task.step==='bad'"), "error has a way on"); shot(p, "bad"); mode["letter"] = "ok"
    mode["hold"] = True; photo("ok"); wait(p, "Task.step==='read'"); p.evaluate("UI.go('today')"); go(); p.wait_for_timeout(900); ok(p.evaluate("UI.tab+Task.step") == "today", "leaving while she reads stops it")
    # visit, week, words
    p.evaluate("UI.go('ask');Himma.task('visit')"); shot(p, "visit"); p.fill("#gtWhere", "Marina Mall on Saturday"); p.press("#gtWhere", "Enter"); ok(wait(p, "Task.m()?.status==='done'") and "Marina Mall" in posts[-1]["goal"], "plan a visit"); shot(p, "visit-done")
    p.evaluate("UI.go('ask')"); say = lambda s: p.evaluate("s=>{const i=document.querySelector('#askInput');i.value=s;Act.send()}", s)
    say("Plan a birthday visit to the park on Friday"); ok(wait(p, "Task.step==='work'&&Task.m().goal.startsWith('Plan a birthday')"), "a said task starts the agent"); wait(p, "Task.m()?.status==='done'")
    p.evaluate("UI.go('ask')"); say("check my week"); ok(wait(p, "Task.step==='work'"), "check my week, said"); p.evaluate("UI.go('today')"); ok(wait(p, "/finished/.test(document.querySelector('#toast')?.innerText||'')"), "she says when it is finished, on another page")
    n = len(posts); p.evaluate("UI.go('ask')"); say("remind me to buy milk tomorrow"); p.wait_for_timeout(600); ok(not [x for x in posts[n:] if x["task"] == "mission"], "a small thing stays in the chat")
    # Today
    mode["slow"] = .3; p.evaluate("UI.go('today');Mission.checkin(true)"); ok(wait(p, "!!document.querySelector('#s-today .gttop.run')"), "Today: checking"); ok(wait(p, "!!document.querySelector('#s-today .gttop .gtyn')"), "Today: her question"); shot(p, 9)
    p.click(".gttop [data-act=ms-yes]"); ok(wait(p, "Mission.todayCheckin().status==='done'"), "Today: yes"); p.wait_for_timeout(200); ok(p.locator(".gttop").count() == 0 and p.evaluate("State.get().reminders.some(r=>/parking/.test(r.title))"), "Today: done, card gone")
    # languages and small phones
    for l in ("ar", "ur", "hi", "tl", "ml"):
        q = fresh(b, 360, 740, l); q.evaluate("Himma.task('letter')"); mode["slow"] = .05
        miss = q.evaluate("l=>Object.keys(STR.en).filter(k=>/^gt/.test(k)&&!STR[l][k])", l); ok(not miss, f"{l}: texts {miss}")
        for s in ("list", "letter", "visit"): q.evaluate("s=>Himma.task(s)", s); f = q.evaluate(FIT); ok(not f, f"{l}: {s} fits {f[:3]}")
        q.evaluate("Act['gt-sample']()"); wait(q, "Task.step==='found'"); f = q.evaluate(FIT); ok(not f, f"{l}: found fits {f[:3]}"); l == "ar" and shot(q, "ar-found"); q.evaluate("Act['gt-yes']()"); wait(q, "Task.m()?.status==='waiting'"); f = q.evaluate(FIT); ok(not f, f"{l}: question fits {f[:3]}"); l == "ar" and shot(q, "ar-ask"); q.context.close()
    q = fresh(b, 320, 568); q.evaluate("State.get().settings.textSize=3;State.saveNow()"); q.reload(); q.wait_for_timeout(800); q.evaluate("Pro.hide();UI.go('ask')"); f = q.evaluate(FIT); ok(not f, f"small phone, big letters {f[:3]}"); shot(q, "small")
    q.evaluate("Act['gt-letter']();Act['gt-sample']()"); wait(q, "Task.step==='found'"); f = q.evaluate(FIT); ok(not f, f"small found {f[:3]}"); shot(q, "small-found"); q.context.close()
    q = fresh(b, 1280, 800); shot(q, "pc"); q.click(".gtsee"); shot(q, "pc-list"); q.context.close()
    ok(not errors, f"no page errors {errors[:4]}")
finally: srv.kill()
print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
