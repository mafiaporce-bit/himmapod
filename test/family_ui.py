#!/usr/bin/env python3
"""Family sharing with two phones and the real server function (on a pretend store):
start sharing, join with the code, changes travel both ways, edits on two phones merge, deletes travel,
the server only ever holds locked text, offline changes are sent later, join from the welcome screen, stop/delete."""
import subprocess, sys, time, pathlib, json, base64, urllib.request
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8791; BASE = f"http://127.0.0.1:{PORT}"
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE); time.sleep(1.2)
errors = []
def get(path): return urllib.request.urlopen(BASE + path).read().decode()
def store(): return json.loads(get("/__store?name=family"))
def shot(p, n, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-family-{n}.png"), full_page=full)
def phone(b, name):
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); p = ctx.new_page()
    p.on("console", lambda m: errors.append(f"{name} console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
    p.on("pageerror", lambda e: errors.append(f"{name} pageerror: {e}")); p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.goto(BASE + "/index.html"); p.wait_for_timeout(600); return p
def sync(p): assert p.evaluate("Fam.sync(true)") is True, p.evaluate("State.get().sync.err")
def titles(p): return sorted(p.evaluate("State.get().reminders.map(r => r.title)"))
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); A = phone(b, "A"); A.click("[data-act=ob-demo]"); A.wait_for_timeout(500)
        # --- A starts sharing
        A.evaluate("UI.go('family')"); A.wait_for_timeout(200); assert "Off" in A.locator("#s-family [data-act=fam-open]").inner_text()
        A.click("[data-act=fam-open]"); A.wait_for_timeout(350); shot(A, "00-off"); A.fill("#famName", "Mum's phone"); A.click("#famStart"); A.wait_for_timeout(2500)
        code = A.locator("#famCodeShow").inner_text(); assert len(code) == 14 and code.count("-") == 2, code; assert "Mum's phone" in A.locator("#famDev").inner_text(); shot(A, "01-on")
        st = store(); assert len(st) == 1 and len(st[0][0]) == 64; rec = json.loads(st[0][1]); raw = base64.b64decode(rec["data"])
        person = A.evaluate("State.get().person"); phone0 = A.evaluate("State.get().contacts[0].phone")
        for secret in [person["name"], person["allergies"], phone0, "Speech therapy", code.replace("-", ""), code]:
            assert secret.encode() not in raw and secret not in st[0][1] and secret not in st[0][0], f"server can read: {secret}"
        A.evaluate("UI.closeSheet()")
        # --- B joins from the welcome screen
        B = phone(b, "B"); assert B.locator("[data-act=ob-join]").count() == 1; B.click("[data-act=ob-join]"); B.wait_for_timeout(200); shot(B, "02-join")
        B.fill("#obU", "Ahmed"); B.fill("#obCode", "AAAA-BBBB-CCCC"); B.click("[data-act=ob-join-go]"); B.wait_for_timeout(1800); assert B.locator("#onboard.show").count() == 1, "wrong code does not join"
        B.fill("#obCode", code.lower().replace("-", " ")); B.click("[data-act=ob-join-go]"); B.wait_for_timeout(3000)
        assert B.locator("#onboard.show").count() == 0 and titles(B) == titles(A) and B.evaluate("State.get().person.name") == person["name"] and B.evaluate("State.get().user.name") == "Ahmed"
        assert B.evaluate("State.get().contacts.length") == A.evaluate("State.get().contacts.length") and B.evaluate("State.get().benefits.map(x=>x.id).join()") == A.evaluate("State.get().benefits.map(x=>x.id).join()")
        sync(A); assert len(A.evaluate("Fam.devices()")) == 2
        # --- a change on A reaches B (through the normal save path)
        A.evaluate("State.get().reminders.push({ id: 'ra1', title: 'Swimming', kind: 'other', time: '17:00', once: true, date: todayKey(), days: [], who: 'Mum', notes: '', active: true, start: todayKey() }); State.save()"); A.wait_for_timeout(4500)
        sync(B); assert "Swimming" in titles(B)
        # --- both edit at the same time: different things merge, nothing is lost
        A.evaluate("State.get().reminders.find(r => r.id === 'ra1').time = '18:30'; State.get().person.allergies = 'Peanuts, eggs'; State.save()")
        B.evaluate("State.get().reminders.find(r => r.id === 'ra1').who = 'Dad'; State.get().reminders.push({ id: 'rb1', title: 'Dentist', kind: 'appointment', time: '10:00', once: true, date: addDays(todayKey(), 2), days: [], who: '', notes: '', active: true, start: todayKey() }); const o = Sched.on(todayKey())[0]; Sched.setStatus(o.occ, 'done'); State.save()")
        sync(A); sync(B); sync(A)
        for P in (A, B):
            r = P.evaluate("State.get().reminders.find(r => r.id === 'ra1')"); assert r["time"] == "18:30" and r["who"] == "Dad", r
            assert "Dentist" in titles(P) and P.evaluate("State.get().person.allergies") == "Peanuts, eggs" and P.evaluate("Object.values(State.get().status).filter(v => v === 'done').length") >= 1
        assert Fam_eq if False else A.evaluate("Fam.canon(Fam.pack())") == B.evaluate("Fam.canon(Fam.pack())"), "both phones hold the same plan"
        # --- no ping-pong: once equal, nobody writes again
        rev = json.loads(store()[0][1])["rev"]; sync(A); sync(B); sync(A); assert json.loads(store()[0][1])["rev"] == rev, "no extra writes when nothing changed"
        # --- a delete travels; a delete on one phone does not bring the item back
        B.evaluate("State.get().reminders = State.get().reminders.filter(r => r.id !== 'rb1'); State.save()"); sync(B); sync(A); assert "Dentist" not in titles(A); sync(B); assert "Dentist" not in titles(B)
        # --- offline: the change waits on the phone, then goes out
        get("/__down?on=1"); A.evaluate("State.get().contacts.push({ id: 'c9', name: 'Aunt Sara', relation: 'Aunt', phone: '050 111 2222' }); State.save()"); assert A.evaluate("Fam.sync(true)") is False and A.evaluate("State.get().sync.err") == "net"
        A.evaluate("UI.go('family')"); A.click("[data-act=fam-open]"); A.wait_for_timeout(350); assert "Waiting for the internet" in A.locator("#famSt").inner_text(); shot(A, "03-offline"); A.evaluate("UI.closeSheet()")
        get("/__down?on=0"); sync(A); sync(B); assert "Aunt Sara" in B.evaluate("State.get().contacts.map(c => c.name)")
        # --- still locked on the server after all that
        raw = base64.b64decode(json.loads(store()[0][1])["data"]); assert b"Aunt Sara" not in raw and b"Peanuts" not in raw and b"050 111" not in raw
        # --- an open form is never swapped underneath the person
        B.evaluate("State.get().person.blood = 'A+'; State.save()"); sync(B); A.evaluate("UI.sheet('x', '<p>form</p>', [])"); assert A.evaluate("Fam.sync()") is False and A.evaluate("State.get().person.blood") != "A+"; A.evaluate("UI.closeSheet()"); sync(A); assert A.evaluate("State.get().person.blood") == "A+"
        # --- a third phone with its own data joins from the Family screen: it is asked first, and replacing needs a second yes
        C = phone(b, "C"); C.click("[data-act=ob-demo]"); C.wait_for_timeout(400); C.evaluate("UI.go('family')"); C.click("[data-act=fam-open]"); C.wait_for_timeout(350); C.fill("#famCodeIn", code); C.click("#famJoin"); C.wait_for_timeout(1800)
        assert C.evaluate("Fam.on()") is False and "This phone already has" in C.locator("#sheetBody").inner_text(); C.locator("#sheetFoot button", has_text="Only the family plan").click(); C.wait_for_timeout(500); assert C.evaluate("Fam.on()") is False and "deleted" in C.locator("#sheetBody").inner_text(); C.locator("#sheetFoot .danger").click(); C.wait_for_timeout(3000); assert C.evaluate("Fam.on()") is True and "Swimming" in titles(C) and len(C.evaluate("State.get().benefits")) == 7
        sync(A); assert len(A.evaluate("Fam.devices()")) == 3; A.evaluate("UI.go('family')"); A.wait_for_timeout(200); assert "3 phones" in A.locator("#s-family [data-act=fam-open]").inner_text()
        # --- C stops on its own phone: the others carry on
        C.click(".fammore summary"); C.click("#famLeave"); C.wait_for_timeout(150); C.click("#famLeave"); C.wait_for_timeout(500); assert C.evaluate("Fam.on()") is False and "Swimming" in titles(C); sync(A)
        # --- A deletes the shared copy: B is told and keeps its plan
        A.click("[data-act=fam-open]"); A.wait_for_timeout(350); A.click(".fammore summary"); A.click("#famDel"); A.wait_for_timeout(150); A.click("#famDel"); A.wait_for_timeout(1200); assert store() == [] and A.evaluate("Fam.on()") is False
        assert B.evaluate("Fam.sync(true)") is False and B.evaluate("Fam.on()") is False and "Swimming" in titles(B); B.wait_for_timeout(300); assert "stopped" in B.locator("#toast").inner_text()
        # Arabic sheet
        A.evaluate("State.get().settings.lang='ar'; UI.applySettings(); UI.render(); Act['fam-open']()"); A.wait_for_timeout(350); assert "مشاركة العائلة" in A.locator("#sheetTitle").inner_text(); shot(A, "04-ar")
        b.close()
finally:
    srv.terminate(); err = srv.stderr.read().decode()[-600:]
    if err.strip(): print("server stderr:", err)
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
