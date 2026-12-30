#!/usr/bin/env python3
"""Missions (the agent loop) with a pretend AI behind /api/agent:
demo job from a letter -> looks, adds, asks before stopping, refuses medicine, drafts, finishes with a to-do list;
Undo everything; what leaves the phone (no medicine names, phone numbers or medical card); a job waiting for an OK
survives a reload and can be stopped; the daily check-in asks on Today and hears "no"; Arabic."""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8797
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errors = []; posts = []

def tool(_n, **inp): return {"name": _n, "input": {**inp, "why": inp.get("why", "Because it helps.")}}
def items_of(trail):
    for r in trail:
        for c in r["calls"]:
            if c["name"] == "get_schedule": return json.loads(c["result"])["items"]
    return []
def results(trail): return [c for r in trail for c in r["calls"]]
def mission(b):
    trail = b["trail"]; n = len(trail); goal = b.get("goal", "")
    if b.get("mode") == "checkin":
        if n == 0: return {"done": False, "say": "", "calls": [tool("get_schedule", days=7, why="I check the coming week."), tool("get_benefits", why="I check renewals.")]}
        if n == 1:
            dent = next(i for i in items_of(trail) if i["kind"] == "appointment")
            return {"done": False, "say": "", "calls": [tool("move_reminder", occ=dent["occ"], date=dent["date"], time="10:00", why="It is close to another item; morning is calmer.")]}
        said_no = "said no" in results(trail)[-1]["result"]
        return {"done": True, "final": {"message": "I left the dentist as it is. Everything else looks fine this week." if said_no else "Moved.", "family_todo": [], "choices": []}}
    if "LETTER" in goal:   # the judges' demo
        if n == 0: return {"done": False, "say": "First I look at the plan.", "calls": [tool("get_schedule", days=7, why="To see the current speech sessions."), tool("get_benefits", why="To check the PoD card."), tool("open_guide", topic="card", why="The letter asks for the PoD card.")]}
        if n == 1:
            its = items_of(trail); sp = next(i for i in its if i["title"] == "Speech therapy"); med = next(i for i in its if i["kind"] == "medicine")
            assert med["title"] == "Medicine", med
            return {"done": False, "say": "", "calls": [
                tool("add_reminder", title="Speech therapy", kind="therapy", time="16:30", days=[1, 3], who="Dad", notes="Sample Therapy Centre, Al Reem Island", why="The letter moves speech therapy to Monday and Wednesday at 4:30 pm."),
                tool("stop_reminder", occ=sp["occ"], why="The old days end this week."),
                tool("add_reminder", title="Morning pill", kind="medicine", time="08:00", days=[1], why="test"),
                tool("move_reminder", occ=med["occ"], date="2030-01-01", time="09:00", why="test"),
                tool("check_parking_map", name="Sample Therapy Centre", why="To find PoD parking."),
                tool("draft_message", to="Ahmed", text="Hi Ahmed, from Monday Omar's speech therapy is on Mondays and Wednesdays at 4:30 pm.", why="Dad takes Omar to therapy.")]}
        rs = results(trail); assert any(c["name"] == "stop_reminder" and '"done": true' in c["result"].replace(':true', ': true') for c in rs), rs
        return {"done": True, "final": {"message": "Speech therapy is now on Mondays and Wednesdays at 4:30 pm, and the old days are stopped.", "family_todo": ["Bring the PoD card to the first new session", "Send the message to Ahmed"], "choices": ["Plan the first visit"], "check_again": "2099-01-05"}}
    if "card" in goal:   # waits for an OK, then is stopped
        if n == 0: return {"done": False, "say": "", "calls": [tool("set_benefit", key="card", status="applied", why="You said you applied.")]}
        return {"done": True, "final": {"message": "ok"}}
    return {"done": True, "final": {"message": "Nothing to do."}}

def handle(route):
    rq = route.request
    def send(o, status=200): route.fulfill(status=status, content_type="application/json", body=json.dumps(o))
    if rq.method == "GET": return send({"ok": True, "service": "himma-agent", "hasKey": True, "model": "claude-sonnet-5-6", "places": "osm"})
    b = rq.post_data_json; posts.append(b)
    if b.get("task") == "mission": time.sleep(0.15); return send({"ok": True, **mission(b)})
    if b.get("task") == "places": return send({"ok": True, "places": []})
    send({"ok": False, "error": "Unknown task"}, 400)
def maproute(route): route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "places": []}))
def shot(p, name, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-ms-{name}.png"), full_page=full)
def state(p): return p.evaluate("JSON.parse(localStorage.getItem('himma.v1'))")
def wait_for(p, js, ms=8000):
    end = time.time() + ms / 1000
    while time.time() < end:
        if p.evaluate(js): return True
        p.wait_for_timeout(100)
    raise AssertionError("timed out: " + js)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); p = ctx.new_page()
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        p.route("**/api/agent", handle); p.route("**/.netlify/functions/agent", handle); p.route("**/api/map**", maproute); p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600); p.click("[data-act=ob-demo]"); p.evaluate("Object.assign(State.get().settings, { nowCard: false, brief: false }); State.save(); Pro.hide()"); p.wait_for_timeout(500)   # about jobs; the reminder card has its own checks
        p.evaluate("UI.go('ask')"); p.wait_for_timeout(500); assert p.locator("#ezActs [data-act=ms-new]").is_visible(); shot(p, "00-talk")
        before = state(p); old = next(r for r in before["reminders"] if r["title"] == "Speech therapy"); n_rem = len(before["reminders"])

        # ---- the judges' demo job
        p.evaluate("Mission.newSheet()"); p.wait_for_timeout(350); assert "What should I do?" in p.inner_text("#s-ask"); shot(p, "01-new")
        p.evaluate("""() => { const start = addDays(todayKey(), ((8 - new Date().getDay()) % 7) || 7), letter = t('msDemoLetter', { start: fmtDate(start, { abs: true, year: true }), name: State.get().person.name }); Mission.start(`${t('msDemoGoal')}\n\nLETTER:\n${letter}`, t('msDemoGoal')); }"""); p.wait_for_timeout(700)
        assert "AI" in p.locator("#sheetTitle").inner_text() or p.locator("#sheetFoot .btn.primary").count(), "consent first"; p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(400)
        wait_for(p, "Mission.list().some(m => m.status === 'waiting')"); p.evaluate("Mission.sheet(Mission.list().find(m => m.status === 'waiting').id)")
        wait_for(p, "!!document.querySelector('#msView .msask')"); shot(p, "02-ask")
        ask = p.locator("#msView .msask").inner_text(); assert "Stop the regular reminder" in ask and "Speech therapy" in ask and "The old days end" in ask, ask
        log = p.locator("#msView .mslog").inner_text(); assert "Looked at the plan for the next 7 days" in log and "Added reminder: Speech therapy" in log and "First I look at the plan." in log, log
        st = state(p); assert sum(1 for r in st["reminders"] if r["title"] == "Speech therapy") == 2 and next(r for r in st["reminders"] if r["id"] == old["id"]).get("active", True) is True, "stop waits for the OK"
        p.click("#msView [data-act=ms-yes]"); wait_for(p, "!!document.querySelector('#msView .nejob .nedone')"); p.wait_for_timeout(200); shot(p, "03-done", True)
        # 5.0: one simple page: Done, one line, the message; the rest is closed and opens with a tap
        view = p.locator("#msView").inner_text(); assert "Done!" in view and "Speech therapy is now on Mondays" in view and "Not sent yet" in view, view
        assert p.locator("#msView details").count() == 3 and p.locator("#msView details[open]").count() == 0 and "Stopped the regular" not in view, view
        for x in ["What to bring and do (2)", "More ideas", "What I did and why"]: p.locator("#msView details > summary", has_text=x).click()
        assert p.locator("#msView .choices .choice").inner_text() == "Plan the first visit"; view = p.locator("#msView").inner_text(); shot(p, "03b-open", True)
        assert "Speech therapy is now on Mondays" in view and "Bring the PoD card" in view and "Stopped the regular reminder: Speech therapy" in view, view
        assert "I never change medicine" in view and view.count("Not done") >= 2, "medicine refused twice"
        assert "Opened the guide" in view and "Checked the shared parking map" in view and "Wrote a message for Ahmed" in view, view
        assert "wa.me/971500000002" in p.locator("#msView .draft a.wa").get_attribute("href"), "draft goes to Ahmed's WhatsApp, not sent"
        st = state(p); assert next(r for r in st["reminders"] if r["id"] == old["id"])["active"] is False
        new = [r for r in st["reminders"] if r["title"] == "Speech therapy" and r["id"] != old["id"]]; assert len(new) == 1 and new[0]["days"] == [1, 3] and new[0]["time"] == "16:30", new
        assert not any(r["kind"] == "medicine" and r["title"] == "Morning pill" for r in st["reminders"]) and len(st["reminders"]) == n_rem + 1
        med = next(r for r in st["reminders"] if r["kind"] == "medicine"); assert not any(k.startswith(med["id"]) for k in st["moves"]), "medicine never moved"
        # to-do list ticks
        p.click("#msView [data-act=ms-todo][data-j='0']"); p.wait_for_timeout(200); assert state(p)["missions"][-1]["final"]["todo"][0]["done"] is True
        # what left the phone
        ms = [x for x in posts if x.get("task") == "mission"]; blob = json.dumps(ms)
        for secret in ["Daily medicine", "+971 50 000", "Peanuts", "Autism spectrum", before["person"]["conditions"]]: assert secret not in blob, f"sent: {secret}"
        assert all(x["context"].get("contacts") and "phone" not in json.dumps(x["context"]["contacts"]) for x in ms)
        # undo everything
        p.click("#msView [data-act=ms-undo]"); p.wait_for_timeout(300); st = state(p)
        assert next(r for r in st["reminders"] if r["id"] == old["id"]).get("active", True) is True and len(st["reminders"]) == n_rem, "undo restored the plan"
        p.click("#sheet .head [data-act=close-sheet]"); p.wait_for_timeout(350)
        assert p.evaluate("Mission.list().length") >= 1, "earlier jobs are kept"

        # ---- a job waiting for an OK survives a reload, shows on Today, and can be stopped
        p.evaluate("Mission.start('My card application is sent, please update it.')"); wait_for(p, "Mission.list().some(m => m.status === 'waiting')"); p.wait_for_timeout(300); p.evaluate("Mission.sheet(Mission.list().find(m => m.status === 'waiting').id)"); wait_for(p, "!!document.querySelector('#msView .msask')")
        assert "People of Determination card" in p.locator("#msView .msask").inner_text()
        p.reload(); p.wait_for_timeout(2500); p.evaluate("UI.go('today')"); p.wait_for_timeout(300)
        assert "Can I update People of Determination card" in p.inner_text("#s-today"), "Today shows the question"; shot(p, "05-today-wait"); p.evaluate("Mission.sheet(Mission.list().find(m => m.status === 'waiting').id)"); p.wait_for_timeout(400)
        assert p.locator("#msView .msask").count() == 1; n0 = len(posts); p.click("#msView [data-act=ms-stop]"); p.wait_for_timeout(400)
        assert "Stopped" in p.locator("#msView .msstat").inner_text() and len(posts) == n0 and state(p)["missions"][-1]["status"] == "stopped"
        assert next(x for x in state(p)["benefits"] if x["key"] == "card")["status"] == "active", "nothing changed without the OK"
        p.click("#sheet .head [data-act=close-sheet]"); p.wait_for_timeout(350)

        # ---- the daily check-in: asks on Today, the person says no
        p.evaluate("UI.go('today'); Mission.checkin(true)"); wait_for(p, "Mission.list().some(m => m.mode === 'checkin' && m.status === 'waiting')"); p.wait_for_timeout(300); p.evaluate("UI.go('today')"); shot(p, "06-checkin-ask")
        assert "dentist" in p.locator("#s-today").inner_text().lower() and p.locator("#s-today [data-act=ms-no]").is_visible(), "the check-in asks on Today"
        p.click("#s-today [data-act=ms-no]"); wait_for(p, "Mission.list().some(m => m.mode === 'checkin' && m.status === 'done')"); p.evaluate("UI.go('today'); Easy.open('needs')"); p.wait_for_timeout(300); assert "Himmapod checked your week" in p.inner_text("#s-today")
        assert "left the dentist" in p.locator("#msToday .mscheck").inner_text(); shot(p, "07-checkin-done")
        ci = [x for x in posts if x.get("mode") == "checkin"]; assert ci and ci[-1]["goal"] == "" and "said no" in ci[-1]["trail"][-1]["calls"][-1]["result"]
        dent = next(r for r in state(p)["reminders"] if r["kind"] == "appointment"); assert not any(k.startswith(dent["id"]) for k in state(p)["moves"]), "the check-in changed nothing"
        assert p.evaluate("Mission.checkin(), Mission.list().filter(m => m.mode === 'checkin').length") == 1, "only once a day"
        p.click("#msToday [data-act=ms-hide]"); p.wait_for_timeout(200); assert p.locator("#msToday .mscheck").count() == 0
        # the switch in Family → AI agent
        p.evaluate("UI.go('family')"); p.wait_for_timeout(300); p.evaluate("Easy.open('set-ai')"); p.click("#s-family [data-act=agent-settings]"); p.wait_for_timeout(400); p.click("#agCheckin"); p.wait_for_timeout(100); assert state(p)["settings"]["checkin"] is False
        p.click("#sheet .head [data-act=close-sheet]"); p.wait_for_timeout(350)

        # ---- Arabic
        p.evaluate("State.get().settings.lang='ar'; UI.applySettings(); UI.go('ask'); Mission.sheet(Mission.list().find(m => m.mode === 'goal').id)"); p.wait_for_timeout(500)
        assert "ما فعلته ولماذا" in p.locator("#msView").inner_text(); shot(p, "08-ar")
        b.close()
finally:
    srv.terminate()
if errors: print("\n".join(errors)); sys.exit(1)
print("No console/page errors.")
