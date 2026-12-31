#!/usr/bin/env python3
"""One check for each bug of the agent team check of 25 December 2026 (C01-C15, H01-H04, M01-M09, L01), with a pretend AI.
C08, C09 and M04 (Family Support) are in fs_ui.py. Usage: atc_ui.py light|dark
ATC_ROOT=<folder of another version> ATC_TAG=before runs all checks there, prints which bugs are present, and saves a picture of each."""
import subprocess, sys, time, pathlib, json, datetime, os, traceback, urllib.parse
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parents[1]; ROOT = pathlib.Path(os.environ.get("ATC_ROOT", HERE)); TAG = os.environ.get("ATC_TAG", ""); PICS = pathlib.Path(os.environ.get("ATC_PICS", HERE / "test" / "shots"))
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; ONLY = sys.argv[2:]; PORT = 8831 if SCHEME == "light" else 8832; PICS.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.2); BASE = f"http://127.0.0.1:{PORT}"
errors = []; posts = []; reply = {"chat": {}, "mission": None, "letter": {}, "wait": None}; checks = {}
SPY = "window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; if (window.speechSynthesis) { speechSynthesis.getVoices = () => [{ lang: 'en-US', name: 'own voice', localService: true }, { lang: 'ar-AE', name: 'own voice', localService: true }]; speechSynthesis.speak = (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 20); }; speechSynthesis.cancel = () => {}; }"
def agent(route):
    rq = route.request; send = lambda o, s=200: route.fulfill(status=s, content_type="application/json", body=json.dumps(o))
    if rq.method == "GET": return send({"ok": True, "service": "himma-agent", "hasKey": True, "model": "test", "places": "osm"})
    b = rq.post_data_json; posts.append(b); task = b.get("task")
    if task == "chat":
        if reply["wait"] is not None: reply["wait"].append((route, {"ok": True, "message": "Here is your day.", "actions": [], **reply["chat"]})); return
        return send({"ok": True, "message": "Here you are.", "actions": [], **reply["chat"]})
    if task == "mission": return send({"ok": True, **reply["mission"](b)})
    if task == "explain_letter": return send({"ok": True, "title": "Meeting", "summary": "s", "points": [], "todo": [], "dates": [], **reply["letter"]})
    send({"ok": True, "places": []})
def home(p):
    # ATC_ROOT can point at an older build that already opens on Today.
    if p.evaluate("UI.tab === 'ask'"):
        if ROOT != HERE and p.locator("[data-act=hm-home]").is_visible():
            p.click("[data-act=hm-home]")
        else:
            p.click(".tab[data-tab=today]")
def page(b, at="2026-12-25T14:00:00", w=390, hh=844, lang="en", ctx=None, consent=True, mobile=True, demo=True, live=False, card=False, scheme=None, ip=None):
    c = ctx or b.new_context(viewport={"width": w, "height": hh}, is_mobile=mobile, has_touch=mobile, color_scheme=scheme or SCHEME, timezone_id="Asia/Dubai", extra_http_headers={"x-forwarded-for": ip} if ip else {}); c.add_init_script(SPY); p = c.new_page()
    t0 = datetime.datetime.fromisoformat(at + "+04:00"); (p.clock.install(time=t0) if live else p.clock.set_fixed_time(t0))
    p.on("pageerror", lambda e: errors.append(str(e))); p.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load" not in m.text else None)
    p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", agent); p.goto(BASE + "/index.html"); wait(p, 500, live)
    if demo and p.locator("#onboard.show").count(): p.click("[data-act=ob-demo]"); wait(p, 500, live)
    if demo: home(p)
    p.evaluate("([l, c, card]) => { const s = State.get().settings; s.lang = l; s.aiConsent = c; s.nowCard = card; s.showChat = true; if (!card) Pro.hide(); State.saveNow(); UI.applySettings(); UI.render(); }", [lang, consent, card]); wait(p, 150, live); return p
def wait(p, ms, live=False): p.clock.run_for(ms) if live else p.wait_for_timeout(ms)
def st(p): return p.evaluate("JSON.parse(localStorage.getItem('himma.v1'))")
def say(p, text, ms=500): p.evaluate("UI.go('ask')"); p.fill("#askInput", text); p.evaluate("Act.send(); 0"); p.wait_for_timeout(ms)
def pic(p, name): p.screenshot(path=str(PICS / f"{TAG or SCHEME}-{name}.jpg"), type="jpeg", quality=55)
def check(name):
    def d(f): checks[name] = f; return f
    return d
def rem(p, **o): return p.evaluate("o => { const r = { id: 'r' + Math.random().toString(36).slice(2, 8), title: 'School meeting', kind: 'appointment', time: '15:00', once: true, date: '2026-12-26', days: [], who: '', notes: '', active: true, start: '2026-12-01', ...o }; State.get().reminders.push(r); State.saveNow(); UI.render(); return r.id; }", o)
def open_due_card(b):
    # The first check (1.2 s after loading the page) can precede demo setup.
    # Wait for a real due card, at most one more 15 s reminder cycle.
    p = page(b, live=True, card=True)
    wait(p, 3000, True)
    if not p.locator("#nowcard.show").count():
        p.clock.run_for(15000)
    assert p.locator("#nowcard.show").is_visible()
    return p
# ---------------------------------------------------------------- Critical
@check("C01")
def _(b):
    p = open_due_card(b); assert "Daily medicine" in p.inner_text("#nowcard"); pic(p, "C01")
    p.evaluate("(() => { const r = State.get().reminders.find(x => x.kind === 'medicine'); Rem.form(r); $('#rTitle').value = 'Evening medicine'; $('#rTime').value = '20:00'; $('#sheetFoot .primary').click(); })()"); wait(p, 700, True)
    if p.locator("#nowcard.show").count(): pic(p, "C01-2"); p.evaluate("document.querySelector('[data-act=now-done]').click()"); wait(p, 700, True)
    s = st(p); med = next(r for r in s["reminders"] if r["kind"] == "medicine"); assert med["time"] == "20:00" and f"{med['id']}|2026-12-25" not in s["status"], "the old alert marked the new time"
    assert p.locator("#nowcard.show").count() == 0; p.clock.set_system_time(datetime.datetime.fromisoformat("2026-12-25T20:01:00+04:00")); wait(p, 16000, True); x = p.inner_text("#nowcard"); assert "Evening medicine" in x and "8:00" in x and "It's time".lower() in x.lower(), "the new time gets its own alert: " + x
    p.evaluate("Act['set-lang']({ dataset: { v: 'ar' } })"); wait(p, 200, True); assert "حان الوقت" in p.inner_text("#nowcard"), "the open alert follows the language"; pic(p, "C01-3")
@check("C02")
def _(b):
    p = page(b, live=True, card=False, at="2026-12-25T10:00:00"); p.evaluate("Pro.mem().said = {}; State.get().settings.speakOut = true; State.get().reminders.find(x => x.kind === 'medicine').time = '08:30'; State.get().settings.nowCard = true; State.saveNow(); window.__said.length = 0"); p.mouse.click(5, 5); wait(p, 17000, True)
    x = p.inner_text("#nowcard"); said = " ".join(p.evaluate("window.__said")); pic(p, "C02"); assert "8:30" in x and "it's time" not in x.lower() and "not marked" in x.lower() and "doctor" in x.lower(), x
    assert "it is time" not in said.lower() and "8:30" in p.evaluate("Pro.sayText(Pro.cur)"), said; assert p.locator("#nowcard [data-act=now-later]").count() == 0
    # "It's time" turns into "not marked" while the card is open
    p.evaluate("Act['now-done']()"); rem(p, title="Vitamin", kind="medicine", time="10:05", once=False, days=[0, 1, 2, 3, 4, 5, 6], date=""); p.clock.run_for(6 * 60000); assert "it's time" in p.inner_text("#nowcard").lower(); p.clock.run_for(32 * 60000); assert "not marked" in p.inner_text("#nowcard").lower()
@check("C03")
def _(b):
    p = page(b); n = len(st(p)["reminders"])
    for a in [dict(title="Morning medicine", kind="medicine"), dict(title="Give Omar his Daily medicine", kind="other"), dict(title="Take 2 tablets", kind="appointment")]:
        reply["chat"] = {"message": "Added.", "actions": [{"type": "add_reminder", "time": "08:00", "date": "2026-12-26", **a}]}; say(p, "Remind me about the morning medicine"); 
        if a["kind"] == "medicine": pic(p, "C03")
        assert len(st(p)["reminders"]) == n, a
    assert "never add medicine" in p.inner_text("#chat"); reply["chat"] = {"actions": [{"type": "add_reminder", "time": "08:00", "date": "2026-12-26", "title": "Medication review at the clinic", "kind": "appointment"}]}; say(p, "add it"); assert len(st(p)["reminders"]) == n + 1; reply["chat"] = {}
@check("C04")
def _(b):
    p = page(b); long = ("dust, pollen, milk, eggs, cats, dogs, wool, latex, soy, wheat, fish, shrimp, sesame, mustard, celery, lupin, kiwi, banana, mango, nickel, penicillin, wasps, bees, "); al = long[:151] + "peanuts"; assert len(al) == 158
    save = "v => { Act['edit-medical'](); $('#mAll').value = v; $('#sheetFoot .primary').click(); }"; p.evaluate(save, al); p.wait_for_timeout(300); a = st(p)["person"]["allergies"]; p.evaluate("ECard.open()"); p.wait_for_timeout(200); pic(p, "C04"); assert a.endswith("peanuts"), "cut without a word"
    al2 = long[:124] + "peanuts"; p.evaluate("v => { State.get().person.allergies = v; State.get().qr = { full: true }; State.saveNow(); QR.open(); document.querySelector('.qrtext').open = true; }", al2); p.wait_for_timeout(200); p.evaluate("document.querySelector('.qrtext').scrollIntoView()"); pic(p, "C04-2"); assert "peanuts" in p.inner_text(".qrtext pre"), "lost in the code"
    p.evaluate("ECard.close()"); p.evaluate(save, "x, " * 200 + "peanuts"); p.wait_for_timeout(200); assert p.locator("#sheet.show .merr").count() == 1 and "too long" in p.inner_text(".merr") and st(p)["person"]["allergies"].endswith("peanuts"), "too long: told, not cut"; pic(p, "C04-3"); p.evaluate("UI.closeSheet()")
    p.evaluate("() => { const P = State.get().person; P.allergies = 'حساسية '.repeat(50) + 'فول'; P.conditions = 'حالة طويلة '.repeat(50); P.meds = 'دواء '.repeat(150); State.saveNow(); QR.open(); }"); p.wait_for_timeout(200); x = p.inner_text("#ecardIn"); t = p.evaluate("QR.text(true)"); assert "Not everything fits" in x and "CUT: MORE ON THE PHONE" in t and "فول" in t.split("Allergies:")[1].split("\n")[0] and p.locator("#qrCanvas").count() == 1 and p.evaluate("!!QR.make(QR.text(true))"), t[:200]
@check("C05")
def _(b):
    p = page(b); rem(p, notes="Parent contact 0500000001"); posts.clear(); say(p, "Show my plan"); assert posts; pic(p, "C05")
    say(p, "Call Sara on ٠٥٠ ٠٠٠ ٠٠٠١ or +971 50 000 0001"); say(p, "and now?"); assert len(posts) == 3
    reply["mission"] = lambda q: {"done": False, "calls": [{"name": "get_schedule", "input": {"days": 7, "why": "w"}}]} if not q["trail"] else {"done": True, "final": {"message": "ok"}}
    p.evaluate("Mission.start('Tell the school 0500000001', 'x'); 0"); p.wait_for_timeout(700); p.evaluate("Docs.result({ title: '', text: 'Please come on 28/12/2026 at 10:30. Phone 050-000-0001.' })"); p.wait_for_timeout(200); p.click("[data-act=doc-explain]"); p.wait_for_timeout(400)
    sent = json.dumps(posts, ensure_ascii=False).replace(" ", "").replace("-", ""); assert len(posts) == 6 and "0500000001" not in sent and "500000001" not in sent and "٠٥٠" not in sent, [q["task"] for q in posts]
    assert "28/12/2026 at 10:30" in posts[-1]["text"] and "Parent contact [number hidden]" in json.dumps(posts[0]) and any("050 000 0001" in m["text"] or "٠٥٠" in m["text"] for m in st(p)["chat"]), "dates stay, and the phone keeps the real text"
@check("C06")
def _(b):
    p = page(b); q = page(b, ip="10.9.0.2"); nm = "Demo centre ٠٥٠٠٠٠٠٠٠١"
    # an older app (or anyone) sends it straight to the server
    r = p.evaluate("""async (nm) => { const f = (u, x) => fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(x) }).then(r => r.json()); return [await f('/api/offers', { em: 'Abu Dhabi', kind: 'free', plus: 0, name: nm, device: 'testdevice01' }), await f('/api/map', { em: 'Abu Dhabi', key: 'p-244000-544000', name: nm, area: nm, lat: 24.4, lon: 54.4, pod: 'yes', device: 'testdevice01' })]; }""", nm); assert r[0]["ok"] and r[1]["ok"], r
    q.evaluate("Act['go-offers']()"); q.wait_for_timeout(700); q.evaluate("(() => { const e = [...document.querySelectorAll('.ofcard')].find(x => x.textContent.includes('Demo centre')); if (e) e.scrollIntoView({ block: 'center' }); })()"); pic(q, "C06"); a = q.evaluate("(async () => { await Offers.load(); return Offers.fam.map(o => Offers.name(o) + ' ' + Offers.brief(o).name).join(' | ') })()"); q.evaluate("CMap.open()"); q.wait_for_timeout(900); m = q.inner_text("#cmList"); pic(q, "C06-2"); assert "Demo centre" in a and "٠٥٠" not in a and "Demo centre" in m and "٠٥٠" not in m
    # this app does not send it at all
    p.evaluate("nm => { Offers.form(); $('#ofPlace').value = nm; document.querySelector('#ofK .ezidea').click(); $('#sheetFoot .primary').click(); }", nm); p.wait_for_timeout(300); assert "take out the phone number" in p.inner_text("#toast") and p.locator("#sheet.show").count() == 1
@check("C07")
def _(b):
    A = page(b, lang="ar", ip="10.9.1.1"); cid = A.evaluate("State.get().contacts[0].id"); save = "v => { Act._contactForm(State.get().contacts[0]); $('#cPhone').value = v; $('#sheetFoot .primary').click(); }"; A.evaluate(save, "٠٥٠٠٠٠٠٠٠١"); A.wait_for_timeout(200)
    A.evaluate("ECard.open()"); A.wait_for_timeout(200); pic(A, "C07"); href = A.evaluate("document.querySelector('#ecardIn a[href^=\"tel:\"][dir=ltr]').getAttribute('href')"); A.evaluate("ECard.close()"); assert href == "tel:0500000001", href
    A.evaluate(save, "📞"); A.wait_for_timeout(200); assert A.locator("#sheet.show").count() == 1 and st(A)["contacts"][0]["phone"].strip() and "📞" not in st(A)["contacts"][0]["phone"]; A.evaluate("UI.closeSheet()")
    A.evaluate("State.get().contacts[0].phone = '٠٥٠٠٠٠٠٠٠١'; State.saveNow()"); code = A.evaluate("Fam.start().then(() => Fam.cfg().code)"); B = page(b, lang="ar", ip="10.9.1.2"); B.evaluate("c => Fam.join(c).then(() => 1)", code); x = [next(c for c in st(z)["contacts"] if c["id"] == cid)["phone"] for z in (A, B)]; assert x == ["0500000001"] * 2, x
@check("C10")
def _(b):
    p = page(b); has = p.evaluate("typeof FS.hasData") == "function"; seed_child(p)
    if has: assert p.evaluate("FS.hasData()") is True
    p.reload(); p.wait_for_timeout(500); p.evaluate("Act['delete-all'](); 0"); p.wait_for_timeout(400); pic(p, "C10"); tx = p.inner_text("#sheetBody")
    if "Learn and play" not in tx: raise AssertionError("the question does not say that Learn and play stays")
    p.locator("#sheetFoot .btn").last.click(); p.wait_for_timeout(1500); assert p.locator("#onboard.show").count() == 1 and p.evaluate("localStorage.getItem('himma.v1') === null || !State.get().onboarded"); p.click("[data-act=ob-demo]"); p.wait_for_timeout(400); assert p.evaluate("FS.hasData()") is False
    # and the choice to keep it
    seed_child(p); p.evaluate("Act['delete-all'](); 0"); p.wait_for_timeout(400); p.click("#delFs"); p.locator("#sheetFoot .btn").last.click(); p.wait_for_timeout(1500); assert p.locator("#onboard.show").count() == 1 and p.evaluate("FS.hasData()") is True
def seed_child(p):
    p.evaluate("FS.open()"); p.wait_for_timeout(500); p.evaluate("FS.profileSheet()"); p.wait_for_timeout(300); p.locator("#sheet.show input").first.fill("Omar demo"); p.locator("#sheetFoot .btn").last.click(); p.wait_for_timeout(500); p.evaluate("FS.close()"); p.wait_for_timeout(200)
@check("C11")
def _(b):
    p = page(b); n = len(st(p)["places"]); reply["chat"] = {"actions": [{"type": "save_place", "name": "Demo park", "pod": "yes"}, {"type": "set_benefit", "key": "nol", "status": "applied"}]}; say(p, "Save Demo park", 500); p.wait_for_function("!Agent.busy", timeout=9000); reply["chat"] = {}; assert len(st(p)["places"]) == n + 1, (st(p)["places"], st(p)["chat"][-2:])
    p.evaluate("(() => { Act._placeForm(null); $('#pName').value = \"Omar's school\"; $('#sheetFoot .primary').click(); })()"); rid = rem(p, title="School run"); p.evaluate("k => Sched.setStatus(k, 'done')", f"{rid}|2026-12-26"); p.evaluate("UI.go('ask'); Act['old-chat']()"); p.wait_for_timeout(300); p.click("[data-act=ai-undo]"); p.wait_for_timeout(200); s = st(p); names = [x["name"] for x in s["places"]]; p.evaluate("UI.go('places')"); p.wait_for_timeout(200); pic(p, "C11")
    assert "Omar's school" in names and "Demo park" not in names and any(r["id"] == rid for r in s["reminders"]) and s["status"].get(f"{rid}|2026-12-26") == "done" and next(x for x in s["benefits"] if x["key"] == "nol")["status"] == "na", names
    # the same for a whole job
    reply["mission"] = lambda q: {"done": False, "calls": [{"name": "add_reminder", "input": {"title": "Zoo", "kind": "appointment", "time": "10:00", "date": "2026-12-27", "why": "w"}}]} if not q["trail"] else {"done": True, "final": {"message": "ok"}}
    p.evaluate("Mission.start('Plan the zoo', 'x'); 0"); p.wait_for_timeout(800); p.evaluate("UI.closeSheet()"); r2 = rem(p, title="Later by hand"); p.evaluate("Mission.undo(Mission.list().slice(-1)[0].id)"); p.wait_for_timeout(150); t = [r["title"] for r in st(p)["reminders"]]; assert "Later by hand" in t and "Zoo" not in t, t
@check("C12")
def _(b):
    c = b.new_context(viewport={"width": 1440, "height": 844}, color_scheme=SCHEME, timezone_id="Asia/Dubai"); A = page(b, ctx=c); B = page(b, ctx=c)
    add = "t => { Rem.form(null); $('#rTitle').value = t; $('#sheetFoot .primary').click(); }"; B.evaluate("Rem.form(null); $('#rTitle').value = 'Omar swimming'"); A.evaluate(add, "Omar school"); A.wait_for_timeout(300)   # B's form was open all the time
    B.evaluate("$('#sheetFoot .primary').click()"); B.wait_for_timeout(300); A.reload(); A.wait_for_timeout(500); home(A); t = [r["title"] for r in st(A)["reminders"]]; A.evaluate("Pro.hide(); Easy.open('plan')"); A.wait_for_timeout(200); pic(A, "C12"); assert "Omar school" in t and "Omar swimming" in t, t
    # editing one and deleting another, chat in both, and no events at all (a sleeping tab)
    A.evaluate("Chat.push({ role: 'me', text: 'from A' }); State.saveNow()"); B.wait_for_timeout(200); assert B.evaluate("State.get().chat.slice(-1)[0].text") == "from A"
    B.evaluate("window.addEventListener('storage', e => e.stopImmediatePropagation(), true)"); A.evaluate("(() => { const s = State.get(); s.reminders = s.reminders.filter(r => r.title !== 'Dentist appointment'); s.person.age = '8'; State.saveNow(); })()"); B.evaluate("(() => { State.get().reminders.find(r => r.title === 'Omar swimming').time = '17:30'; State.get().contacts[0].name = 'Mum'; State.saveNow(); })()"); s = st(B)
    assert s["person"]["age"] == "8" and s["contacts"][0]["name"] == "Mum" and not any(r["title"] == "Dentist appointment" for r in s["reminders"]) and next(r for r in s["reminders"] if r["title"] == "Omar swimming")["time"] == "17:30" and len(s["benefits"]) == 7
    # deleted in one tab: the other does not bring it back
    B.evaluate("localStorage.removeItem('himma.v1')"); B.evaluate("State.saveNow()"); A.wait_for_timeout(900); assert A.evaluate("localStorage.getItem('himma.v1')") is None
@check("C13")
def _(b):
    p = page(b); good = st(p); f = PICS / "bk.json"
    for bad in [{**good, "reminders": [None]}, {**good, "reminders": good["reminders"] + [{"id": "x"}]}, {**good, "contacts": "x"}, {**good, "moves": {"a|b": None}}, {**good, "docs": [{"id": "1"}]}]:
        f.write_text(json.dumps(bad)); p.set_input_files("#importFile", str(f)); p.wait_for_timeout(250); s = st(p); pic(p, "C13"); assert s["reminders"] == good["reminders"] and s["contacts"] == good["contacts"], "the good plan was replaced"; assert "not changed" in p.inner_text("#toast")
    n = len(errors); p.reload(); p.wait_for_timeout(500); home(p); assert len(errors) == n and "Speech therapy" in p.inner_text("#s-today")
    old = {k: v for k, v in good.items() if k not in ("missions", "board", "pro", "guides", "undo", "offerVotes", "benAsk", "helpCard")}; old["reminders"] = [{k: v for k, v in r.items() if k not in ("who", "notes", "start")} for r in good["reminders"]]; old["person"] = {"name": "Old demo"}
    f.write_text(json.dumps(old)); p.set_input_files("#importFile", str(f)); p.wait_for_timeout(300); assert st(p)["person"]["name"] == "Old demo" and "not changed" not in p.inner_text("#toast"), "a good older backup still opens"; f.unlink()
@check("C14")
def _(b):
    p = page(b); reply["wait"] = []; say(p, "Which garden is nice for us?", 300); p.fill("#askInput", "emergency! not breathing"); p.evaluate("Act.send(); 0"); p.wait_for_timeout(600); pic(p, "C14"); w = reply["wait"]; reply["wait"] = None
    r, o = w[0]; r.fulfill(status=200, content_type="application/json", body=json.dumps(o)); p.wait_for_timeout(400); assert p.locator("#ecard.show").count() == 1 and p.input_value("#askInput") == "", "the emergency card opens at once"; assert len(w) == 1
    for x in ["he can't breathe", "سانس نہیں لے رہا", "hindi humihinga", "वह बेहोश है"]: assert p.evaluate("x => Chat.isEmergency(x)", x), x
@check("C15")
def _(b):
    p = page(b); reply["mission"] = lambda q: {"done": False, "calls": [{"name": "set_benefit", "input": {"key": "card", "status": "applied", "why": "w"}}]} if not q["trail"] else {"done": True, "final": {"message": "ok"}}
    posts.clear(); p.evaluate("Mission.start('Please check my card', 'Please check my card'); 0"); p.wait_for_timeout(700); assert len(posts) == 1; p.evaluate("UI.closeSheet()"); p.wait_for_timeout(200)
    p.evaluate("Act['agent-settings']()"); p.wait_for_timeout(300); p.click("#agAllow"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(500); assert st(p)["settings"]["aiConsent"] is False
    p.evaluate("Mission.open(Mission.list().slice(-1)[0].id)"); p.wait_for_timeout(300); p.click("[data-act=ms-no]"); p.wait_for_timeout(700); pic(p, "C15"); assert len(posts) == 1, "sent after the AI was switched off"
    assert "Before the AI agent helps" in p.inner_text("#sheetTitle"); p.locator("#sheetFoot .btn").first.click(); p.wait_for_timeout(700); m = st(p)["missions"][-1]; assert len(posts) == 1 and m["status"] == "stopped" and "switched off" in m["log"][-1]["text"] and next(x for x in st(p)["benefits"] if x["key"] == "card")["status"] == "active"
    # any other way in is closed too
    r = p.evaluate("Agent.call({ task: 'chat', message: 'x' }).then(() => 'sent', e => e.message)"); assert r == "consent" and len(posts) == 1
    p.evaluate("State.get().settings.aiConsent = true"); p.evaluate("Mission.start('Please check my card', 'x'); 0"); p.wait_for_timeout(600); p.evaluate("State.get().settings.aiConsent = false; Mission.answer(Mission.list().slice(-1)[0].id, true)"); p.wait_for_timeout(500); p.locator("#sheetFoot .btn.primary").click(); p.wait_for_timeout(900); assert st(p)["missions"][-1]["status"] == "done", "a new yes lets it go on"
# ---------------------------------------------------------------- High
@check("H01")
def _(b):
    p = page(b, at="2026-12-25T10:00:00"); occ = p.evaluate("Sched.on(todayKey()).find(o => o.r.title === 'Speech therapy').occ"); mv = {"message": "I can move it to 11.", "actions": [{"type": "move_reminder", "occ": occ, "date": "2026-12-26", "time": "11:00"}]}; reply["chat"] = mv
    say(p, "Is 11 better for speech therapy?"); pic(p, "H01"); assert st(p)["moves"] == {}, "moved without a yes"; x = p.inner_text("#chat .msask"); assert "10:45" in x and "11:00" in x, x
    p.click("[data-act=chat-no]"); p.wait_for_timeout(200); assert st(p)["moves"] == {} and p.locator("#chat .msask").count() == 0
    say(p, "Move it"); n = len(posts); say(p, "Yes", 300); assert st(p)["moves"][occ] == {"date": "2026-12-26", "time": "11:00"} and len(posts) == n, "yes by voice or typing, on the phone"; p.locator("[data-act=ai-undo]").last.click(); p.wait_for_timeout(150); assert st(p)["moves"] == {}
    say(p, "Move it"); p.evaluate("o => { Sched.move(o, '2026-12-25', '18:00'); State.saveNow(); }", occ); p.locator("[data-act=chat-yes]").last.click(); p.wait_for_timeout(200); assert st(p)["moves"][occ]["time"] == "18:00" and "changed in the meantime" in p.inner_text("#chat"); reply["chat"] = {}
    med = p.evaluate("Sched.on(todayKey()).find(o => o.r.kind === 'medicine').occ"); reply["chat"] = {"actions": [{"type": "mark", "occ": med, "status": "done"}]}; say(p, "Is the medicine done?"); assert med not in st(p)["status"]; reply["chat"] = {}
@check("H02")
def _(b):
    p = page(b); p.evaluate("Docs.result({ title: 'School', text: 'Please come on 4 January at 10:30 am.' })"); p.wait_for_timeout(300); pic(p, "H02"); x = p.inner_text("#dDates"); assert "2027" in x and "2000" not in x and "does not say the year" in x, x
    p.click("[data-act=doc-remind]"); assert st(p)["reminders"][-1]["date"] == "2027-01-04" or p.wait_for_timeout(200) or st(p)["reminders"][-1]["date"] == "2027-01-04"
    d = p.evaluate("[Reader.dates('4 January 2027')[0], Reader.dates('04/01/27')[0], Reader.dates('January 4')[0], Reader.dates('٤ يناير')[0]].map(x => [x.key, !!x.guess])"); assert d == [["2027-01-04", False], ["2027-01-04", False], ["2027-01-04", True], ["2027-01-04", True]], d
@check("H03")
def _(b):
    p = page(b, at="2026-12-25T10:00:00"); p.evaluate("Easy.open('plan'); Act['day-next']()"); p.wait_for_timeout(200); pic(p, "H03"); p.evaluate("window.__said.length = 0; State.get().settings.voice = 'phone'; Act['read-screen']()"); p.wait_for_timeout(400); s = " ".join(p.evaluate("window.__said")) or p.evaluate("UI.screenText()")
    assert "Tomorrow" in s and "Occupational therapy" in s and "10:00" in s and "Speech therapy" not in s, s; hd = p.locator("#s-today h1").first.inner_text(); assert "Tomorrow" in hd, hd
@check("H04")
def _(b):
    for w, hh, sc in [(390, 844, "light"), (1440, 960, "dark")]:
        p = page(b, w=w, hh=hh, mobile=w < 900, scheme=sc)
        for q in ["First question", "Second question", "Third question"]: say(p, q, 350)
        p.evaluate("scrollTo(0, 0)"); p.wait_for_timeout(150); pic(p, f"H04-{w}"); y = p.evaluate("[...document.querySelectorAll('#chat .msg')].map(e => [e.classList.contains('me'), Math.round(e.getBoundingClientRect().top), getComputedStyle(e).position])"); me = [r for r in y if r[0]]; assert len(me) == 3 and all(r[2] == "static" for r in me) and [r[1] for r in y] == sorted(set(r[1] for r in y)), y
# ---------------------------------------------------------------- Medium and Low
@check("M01")
def _(b):
    p = page(b); reply["letter"] = {"summary": "A meeting on 26 December.", "dates": [{"date": "2026-12-26", "time": "10:00", "what": "Meeting", "kind": "appointment"}]}; p.evaluate("Docs.result({ title: 'Meeting', text: 'Meeting on 26 December 2026 at 10 am.' })"); p.wait_for_timeout(200); p.click("[data-act=doc-explain]"); p.wait_for_timeout(400); assert "26 December" in p.inner_text("#dExplain")
    p.fill("#dText", "Meeting on 28 December 2026 at 2 pm."); p.wait_for_timeout(600); x = p.inner_text("#dExplain"); assert p.locator("[data-act=ai-remind]").count() == 0 and "26" not in x and "has changed" in x, x
    p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(300); p.reload(); p.wait_for_timeout(500); p.evaluate("Docs.result(State.get().docs.slice(-1)[0])"); p.wait_for_timeout(200); pic(p, "M01"); assert "26" not in p.inner_text("#dExplain") and "28 Dec" in p.inner_text("#dDates")
@check("M02")
def _(b):
    p = page(b); p.evaluate("Docs.result({ title: 'Clinic', text: 'Clinic on 26 December 2026 at 10:00.' })"); p.wait_for_timeout(200); n = len(st(p)["reminders"]); p.evaluate("(() => { const b = document.querySelector('[data-act=doc-remind]'); b.click(); b.click(); })()"); p.wait_for_timeout(300); pic(p, "M02"); assert len(st(p)["reminders"]) == n + 1; assert "Added" in p.inner_text("#dDates")
    p.fill("#dText", "Clinic on 26 December 2026 at 10:00. "); p.wait_for_timeout(600); p.click("[data-act=doc-remind]"); p.wait_for_timeout(200); assert len(st(p)["reminders"]) == n + 1
    p.evaluate("UI.closeSheet(); Rem.form(null); $('#rTitle').value = 'Twice'; (() => { const b = $('#sheetFoot .primary'); b.click(); b.click(); })()"); p.wait_for_timeout(300); assert sum(r["title"] == "Twice" for r in st(p)["reminders"]) == 1, "a double tap on Save too"
@check("M03")
def _(b):
    p = page(b, at="2026-12-25T10:00:00"); rid = rem(p, title="Checkup", date="2026-12-25", time="14:00"); p.evaluate("r => { Sched.move(r + '|2026-12-25', '2026-12-26', '15:00'); UI.day = '2026-12-26'; Easy.open('plan'); UI.render(); Act['occ-open']({ dataset: { occ: r + '|2026-12-25', day: '2026-12-26' } }); }", rid); p.wait_for_timeout(200)
    p.locator("#sheetFoot .btn").first.click(); p.wait_for_timeout(500); shown = [p.input_value("#rDate"), p.input_value("#rTime")]; p.fill("#rDate", "2026-12-26"); p.fill("#rTime", "16:00"); p.locator("#sheetFoot .btn").last.click(); p.wait_for_timeout(300); pic(p, "M03"); l = p.evaluate("Sched.on('2026-12-26').filter(o => o.r.title === 'Checkup').map(o => o.time)"); assert l == ["16:00"], l; assert shown == ["2026-12-26", "15:00"], shown; assert p.evaluate("Sched.on('2026-12-25').filter(o => o.r.title === 'Checkup').length") == 0
@check("M05")
def _(b):
    p = page(b, w=1440, hh=900, mobile=False); p.evaluate("Board.open('talk'); window.__said.length = 0"); p.wait_for_timeout(200); p.focus("#board [data-act=board-settings]"); p.keyboard.press("Enter"); p.wait_for_timeout(300); assert p.locator("#sheet.show").count() == 1
    for i in range(14):
        p.keyboard.press("Tab"); inside = p.evaluate("$('#sheet').contains(document.activeElement)")
        if not inside: pic(p, "M05")
        assert inside, f"Tab {i + 1} left the dialog: " + p.evaluate("document.activeElement.outerHTML.slice(0, 90)")
    pic(p, "M05"); p.keyboard.press("Shift+Tab"); assert p.evaluate("$('#sheet').contains(document.activeElement)"); p.keyboard.press("Escape"); p.wait_for_timeout(200); assert p.evaluate("document.activeElement.dataset.act") == "board-settings", "the focus comes back"
    q = page(b, w=1440, hh=900, mobile=False, demo=False)
    if q.locator("#onboard.show").count():
        for _ in range(12): q.keyboard.press("Tab"); assert q.evaluate("$('#onboard').contains(document.activeElement)"), q.evaluate("document.activeElement.outerHTML.slice(0, 90)")
@check("M06")
def _(b):
    p = page(b, mobile=False); p.evaluate("Act['qr-open']()"); p.wait_for_timeout(200); p.click("[data-act=qr-mode][data-v='1']"); p.wait_for_timeout(200); pic(p, "M06"); assert [p.get_attribute(f"[data-act=qr-mode][data-v='{v}']", "aria-pressed") for v in "01"] == ["false", "true"]
    p.focus("[data-act=qr-save]"); p.keyboard.press("Tab"); assert p.evaluate("document.activeElement.tagName") == "SUMMARY"; p.keyboard.press("Enter"); p.wait_for_timeout(100); assert p.evaluate("document.querySelector('.qrtext').open") is True
@check("M07")
def _(b):
    for lang, w, z in [("ml", 390, 1), ("ar", 320, 3), ("ur", 320, 3), ("hi", 320, 3), ("tl", 320, 3), ("en", 320, 0)]:
        p = page(b, w=w, hh=700, lang=lang); p.evaluate("z => { State.get().settings.textSize = z; UI.applySettings(); Rem.form(null); $('#rDays').scrollIntoView({ block: 'center' }); }", z); p.wait_for_timeout(250); pic(p, f"M07-{lang}")
        r = p.evaluate("(() => { const b = $('#sheetBody').getBoundingClientRect(); return [...document.querySelectorAll('#rDays button')].map(x => { const r = x.getBoundingClientRect(); return r.left >= b.left - 1 && r.right <= b.right + 1 && x.scrollWidth <= x.clientWidth + 1; }); })()"); assert len(r) == 7 and all(r), (lang, r); p.context.close()
@check("M08")
def _(b):
    for lang in ["en", "ar", "ml"]:
        p = page(b, w=320, hh=640, lang=lang); p.evaluate("State.get().settings.textSize = 3; UI.applySettings(); Board.open('talk')"); p.wait_for_timeout(200)
        for cat in p.evaluate("[...document.querySelectorAll('#board .bcat')].map(x => x.dataset.c)"):
            p.evaluate("c => { Board.cat = c; Board.render(); }", cat); p.wait_for_timeout(60); bad = p.evaluate("(() => { const B = $('#board'); const out = [...B.querySelectorAll('.bgrid .bb, .bcore .bb, .bhead button')].filter(x => { const r = x.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || [...x.querySelectorAll('b')].some(b => { const q = b.getBoundingClientRect(); return q.left < r.left - 1 || q.right > r.right + 1; }); }).map(x => x.textContent.trim()); return [B.scrollWidth, out]; })()")
            if cat in ("words", "people") or bad[0] > 321 or bad[1]: pic(p, f"M08-{lang}")
            assert bad[0] <= 321 and not bad[1], (lang, cat, bad)
        p.evaluate("Act['board-view']({ dataset: { v: 'pics' } })"); p.wait_for_timeout(100); assert p.evaluate("$('#board').scrollWidth") <= 321; p.context.close()
CONTRAST = """s => { const e = document.querySelector(s), c = getComputedStyle(e); const L = (x) => { const [r, g, b] = x.match(/[\\d.]+/g).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }; const a = L(c.color), b = L(c.backgroundColor); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }"""
@check("M09")
def _(b):
    for sc in ["dark", "light"]:
        for hc in [True, False]:
            p = page(b, w=320, hh=640); p.evaluate("([t, c]) => { const s = State.get().settings; s.theme = t; s.contrast = c; s.textSize = 3; UI.applySettings(); Board.open('talk'); }", [sc, hc]); p.wait_for_timeout(200)
            if sc == "dark" and hc: pic(p, "M09")
            r = p.evaluate(CONTRAST, "#board .bseg button.on"); assert r >= 4.5, (sc, hc, round(r, 2)); p.context.close()
@check("L01")
def _(b):
    for w in [320, 360, 390]:
        for tab in ["ask", "benefits", "places", "family", "today"]:
            p = page(b, w=w, hh=640); p.evaluate("t => { State.get().settings.textSize = 3; UI.applySettings(); UI.go(t); }", tab); p.wait_for_timeout(150)
            if tab == "ask" and w == 320: pic(p, "L01")
            # Keep the speaker clear of the Ask heading and the brand clear of its neighbours elsewhere.
            if tab == "ask" and ROOT == HERE:
                assert not p.locator(".topbar .wm").is_visible()
                assert p.locator(".tabbar .tab:visible").count() == 5
                title = p.locator("#hmAgent .hm-copy h1").bounding_box()
                speaker = p.locator("#readBtn").bounding_box()
                assert title and speaker and speaker["y"] >= 0, (w, title, speaker)
                g = title["y"] - (speaker["y"] + speaker["height"])
            else:
                g = p.evaluate("""() => {
                  const r = document.createRange(); r.selectNodeContents(document.querySelector('.topbar .wm'));
                  const word = r.getBoundingClientRect();
                  const next = $('#readBtn').closest('.topbar') ? $('#readBtn') : $('#langBtn');
                  const gap = next.getBoundingClientRect().left - word.right;
                  const home = $('.hm-home');
                  return home?.offsetWidth ? Math.min(gap, word.left - home.getBoundingClientRect().right) : gap;
                }""")
            assert g >= 4, (w, tab, g)
            p.context.close()
# ---------------------------------------------------------------- the 6 test runs that stopped
# ---------------------------------------------------------------- found by the fresh reviewer of the fixes (F01-F13)
def two(b, **k): c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, timezone_id="Asia/Dubai"); return page(b, ctx=c, **k), page(b, ctx=c, **k)
@check("F01")
def _(b):
    p = open_due_card(b); assert p.locator("#nowcard.show").count(); p.evaluate("(() => { const r = State.get().reminders.find(x => x.kind === 'medicine'); Rem.form(r); $('#rTitle').value = 'Medicine 5 ml'; $('#sheetFoot .primary').click(); })()"); wait(p, 700, True)
    assert p.locator("#nowcard.show").count() and "Medicine 5 ml" in p.inner_text("#nowcard"), "the card of an open medicine went away"
@check("F02")
def _(b):
    A, B = two(b); A.evaluate("Fam.start().then(() => 1)"); A.wait_for_timeout(500); mid = A.evaluate("State.get().reminders.find(r => r.kind === 'medicine').id"); A.evaluate("Rem.form(State.get().reminders.find(x => x.kind === 'medicine')); $('#sheetFoot .danger').click()"); A.wait_for_timeout(500)
    B.evaluate("Act['text-size']({ dataset: { d: '1' } })"); B.wait_for_timeout(400); assert not any(r["id"] == mid for r in st(A)["reminders"]), "a deleted medicine came back"
@check("F03")
def _(b):
    p = page(b); bad = [("Give Omar the medicine the doctor prescribed", ""), ("Ritalin 10 mg", ""), ("Morning routine", "Give 2 tablets with water"), ("Insulin as the doctor said", ""), ("Breakfast", "take his medicine first"), ("إعطاء الدواء كما قال الطبيب", ""), ("Syrup ٥ مل", "")]
    good = [("Buy medicine from the pharmacy", ""), ("Doctor visit", "Bring the medicine list"), ("Ask the doctor about insulin", ""), ("Swimming", "Bring 500 ml water"), ("Therapy", "Take the medicine list with you"), ("موعد الطبيب", "")]
    r = p.evaluate("([a, b]) => [a.map(x => Actions.isMed(x[0], 'other', x[1])), b.map(x => Actions.isMed(x[0], 'appointment', x[1]))]", [bad, good]); assert all(r[0]) and not any(r[1]), r
    n = len(st(p)["reminders"]); reply["chat"] = {"actions": [{"type": "add_reminder", "time": "08:00", "date": "2026-12-26", "title": t, "notes": o, "kind": "other"} for t, o in bad]}; say(p, "add them"); assert len(st(p)["reminders"]) == n; reply["chat"] = {}
@check("F04")
def _(b):
    import re; fake = re.search(r'FAKE = """(.*?)"""', (HERE / "test" / "android_ui.py").read_text(), re.S).group(1); c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, timezone_id="Asia/Dubai"); c.add_init_script(fake)
    p = page(b, ctx=c, at="2026-12-25T10:00:00"); p.route("https://x.example/**", agent); occ = p.evaluate("Sched.on(todayKey()).find(o => o.r.kind === 'therapy').occ"); p.evaluate("() => { const s = State.get(); s.settings.agentUrl = 'https://x.example'; s.settings.liveVoice = false; Agent.reset(); s.chat = [...Array(80)].map((_, i) => ({ role: i % 2 ? 'bot' : 'me', text: 'm' + i })); State.saveNow(); }")
    reply["chat"] = {"message": "I can move it.", "actions": [{"type": "move_reminder", "occ": occ, "date": "2026-12-26", "time": "11:00"}]}; p.evaluate("Hands.start(); window.__calls = []; HimmaNative.onHeard('move speech therapy')"); p.wait_for_timeout(1500); reply["chat"] = {}
    sp = [x for x in p.evaluate("window.__calls") if x[0] == "speak"]; x = " ".join(str(q[1]) for q in sp); assert "Can I do this?" in x and "11:00" in x, "the question was not read out: " + x
    p.evaluate("id => { window.__calls = []; HimmaNative.onSpeakDone(id); }", sp[-1][3]); p.wait_for_timeout(1400); p.evaluate("HimmaNative.onHeard('yes')"); p.wait_for_timeout(800); x = " ".join(str(q[1]) for q in p.evaluate("window.__calls") if q[0] == "speak"); assert st(p)["moves"] and "Moved" in x and "basic mode" not in x, x
@check("F05")
def _(b):
    A, B = two(b); A.evaluate("Fam.start().then(() => 1)"); A.wait_for_timeout(500); B.evaluate("window.addEventListener('storage', e => e.stopImmediatePropagation(), true)"); B.wait_for_timeout(200); B.evaluate("State.pull()"); A.evaluate("Fam.stopLocal()"); A.wait_for_timeout(300)
    out = []; B.on("request", lambda r: out.append(r.method) if "/api/family" in r.url else None); B.evaluate("Fam.sync()"); B.wait_for_timeout(500); assert not out, "the plan was sent after sharing was stopped"; assert B.evaluate("Fam.derive('').then(() => 'room', () => 'refused')") == "refused"
@check("F06")
def _(b):
    A, B = two(b, ip="10.7.0.1"); A.evaluate("Fam.start().then(() => 1)"); A.wait_for_timeout(600); code = A.evaluate("Fam.cfg().code"); C = page(b, demo=False, ip="10.7.0.2"); C.evaluate("c => Fam.join(c).then(() => 1)", code)
    for i in range(12):
        C.evaluate("i => { State.get().reminders.push({ id: 'x' + i, title: 'New ' + i, kind: 'other', time: '09:00', once: false, date: '', days: [1], who: '', notes: '', active: true, start: '2026-12-01' }); State.saveNow(); return Fam.sync(true); }", i)
        A.evaluate("setTimeout(() => Fam.sync(), 30)"); B.evaluate("d => { setTimeout(() => Fam.sync(), d); }", i % 6 * 10); A.wait_for_timeout(350); C.evaluate("Fam.sync(true)"); assert C.evaluate("i => State.get().reminders.some(r => r.id === 'x' + i)", i), f"lost for the family in round {i}"
@check("F07")
def _(b):
    p = page(b, at="2026-12-25T10:30:00"); rid = rem(p, title="Dentist two", date="2026-12-25", time="14:00"); p.evaluate("id => { Sched.move(id + '|2026-12-25', '2026-12-26', '10:00'); Sched.setStatus(id + '|2026-12-25', 'done'); Rem.form(State.get().reminders.find(r => r.id === id)); $('#rNotes').value = 'x'; $('#sheetFoot .primary').click(); }", rid)
    assert p.evaluate("id => Sched.on('2026-12-26').filter(o => o.r.id === id).map(o => o.status)", rid) == ["done"]
@check("F08")
def _(b):
    p = page(b, at="2026-12-25T10:30:00"); rid = rem(p, title="Swim", kind="therapy", once=False, date="", days=[0, 1, 2, 3, 4, 5, 6], time="10:00"); p.evaluate("id => { Sched.move(id + '|2026-12-26', '2026-12-27', '15:00'); Rem.form(State.get().reminders.find(r => r.id === id)); $('#rTime').value = '11:00'; $('#sheetFoot .primary').click(); }", rid)
    assert p.evaluate("id => Sched.on('2026-12-27').filter(o => o.r.id === id).map(o => o.time)", rid) == ["11:00", "15:00"]
@check("F09")
def _(b):
    A, B = two(b); B.evaluate("Rem.form(State.get().reminders.find(x => x.title === 'Dentist appointment')); $('#rTime').value = '18:00'"); A.evaluate("Rem.form(State.get().reminders.find(x => x.title === 'Dentist appointment')); $('#sheetFoot .danger').click()"); A.wait_for_timeout(300); B.evaluate("$('#sheetFoot .primary').click()"); B.wait_for_timeout(300)
    assert [r["time"] for r in st(B)["reminders"] if r["title"] == "Dentist appointment"] == ["18:00"], "it said Saved"
    cid = B.evaluate("State.get().contacts[0].id"); B.evaluate("Act._contactForm(State.get().contacts[0]); $('#cPhone').value = '+971 50 000 0009'"); A.wait_for_timeout(200); A.evaluate("id => { State.get().contacts = State.get().contacts.filter(c => c.id !== id); State.saveNow(); }", cid); B.wait_for_timeout(200); B.evaluate("$('#sheetFoot .primary').click()"); B.wait_for_timeout(300); assert "+971 50 000 0009" in [c["phone"] for c in st(B)["contacts"]]
@check("F10")
def _(b):
    A, _b = two(b); held = []; reply["mission"] = lambda q: {"done": False, "calls": [{"name": "add_reminder", "input": {"title": "Zoo", "kind": "other", "time": "10:00", "date": "2026-12-28", "why": "w"}}]} if not q["trail"] else {"done": True, "final": {"message": "ok"}}
    slow = lambda r: held.append(r) if r.request.method == "POST" and not (r.request.post_data_json.get("trail")) else agent(r); posts.clear()
    A.route("**/api/agent", slow); _b.route("**/api/agent", slow); A.evaluate("Mission.start('zoo', 'zoo'); 0"); A.wait_for_timeout(400); _b.evaluate("Agent.health().then(() => Mission.resume())"); _b.wait_for_timeout(500); assert len(held) == 1, "both tabs work on the same job"
    agent(held[0])
    # Assert the result of the asynchronous job after its second mock response is saved.
    A.wait_for_function("JSON.parse(localStorage.getItem('himma.v1')).missions.at(-1)?.status === 'done'", timeout=12000)
    s = st(A); assert len([r for r in s["reminders"] if r["title"] == "Zoo"]) == 1 and s["missions"][-1]["status"] == "done", s["missions"][-1]["status"]
@check("F12")
def _(b):
    p = page(b); good = p.evaluate("() => { const j = JSON.parse(JSON.stringify(State.get())); j.docs.push({ id: 'd1', title: 'Letter', text: 'Hello', created: '2026-12-01T10:00:00Z' }); j.plan = { items: [{ key: '', title: 'Card', why: '', authority: '', steps: [{ text: 'Go' }], documents: [] }] }; return j; }")
    broken = lambda f: (lambda j: (f(j), j)[1])(json.loads(json.dumps(good))); f = PICS / "bk2.json"
    for name, change in [("letter without a day", lambda j: j["docs"][-1].pop("created")), ("plan without steps", lambda j: j["plan"].update(items=[{"title": "x"}])), ("plan with nothing", lambda j: j["plan"].update(items=[None])), ("board with nothing", lambda j: j.update(board={"custom": [None]}))]:
        f.write_text(json.dumps(broken(change))); p.set_input_files("#importFile", str(f)); p.wait_for_timeout(250); assert "damaged" in p.inner_text("#toast") and len(st(p)["docs"]) == len(good["docs"]) - 1, name
    f.write_text(json.dumps(good)); p.set_input_files("#importFile", str(f)); p.wait_for_timeout(400); f.unlink(); assert len(st(p)["docs"]) == len(good["docs"]); [p.evaluate("x => UI.go(x)", x) for x in ["today", "ask", "benefits", "places", "family"]]
@check("F13")
def _(b):
    p = page(b); assert p.evaluate("async () => { let saved = 0, end; UI.sheet('x', '<p>x</p>', [{ label: 'Test', onClick: () => new Promise(r => { end = r; }) }, { label: 'Save', onClick: () => { saved++; } }]); const [a, s] = [...document.querySelectorAll('#sheetFoot button')]; a.click(); s.click(); s.click(); await 0; end(false); return saved; }") == 1
    x = p.evaluate("() => { const m = (t) => ({ role: 'me', text: t }), b = [...Array(80)].map((_, i) => m('m' + i)); return merge3(b, [...b.slice(2), m('mine'), m('answer')], [...b.slice(1), m('theirs')]).map(x => x.text); }"); assert x[-3:] == ["theirs", "mine", "answer"] and x[0] == "m2" and len(x) == 81, x[-4:]
@check("F14")
def _(b):
    for w, z in [(320, 3), (320, 1), (390, 1)]:
        p = page(b, w=w, hh=640); p.evaluate("z => { State.get().settings.textSize = z; UI.applySettings(); Act['edit-medical'](); $('#mAll').value = 'x, '.repeat(200); $('#sheetFoot .primary').click(); }", z); p.wait_for_timeout(300)
        assert p.evaluate("$('.merr').getBoundingClientRect().top >= $('#sheetBody').getBoundingClientRect().top - 1 && $('.merr').getBoundingClientRect().top + 24 < $('#sheetFoot').getBoundingClientRect().top"), f"the message is hidden at {w} px, letters {z}"
        p.evaluate("UI.closeSheet(); Board.open('talk')"); p.wait_for_timeout(150); cut = p.evaluate("[...document.querySelectorAll('#board .bb b')].filter(b => { const t = b.firstChild; if (!t) return false; let i = 0; return t.data.split(/\\s+/).some(q => { const k = t.data.indexOf(q, i); i = k + q.length; const r = document.createRange(); r.setStart(t, k); r.setEnd(t, i); return r.getClientRects().length > 1; }); }).map(b => b.textContent)"); assert not cut, cut
# ---------------------------------------------------------------- small screens, 320 px and the biggest letters (S01-S07)
OUTSIDE = "() => [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.height && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !e.closest('svg,.bcats,.sr,.mo-sky') && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.tagName + '.' + (e.className.baseVal || e.className) + ' ' + e.textContent.trim().slice(0, 20)).slice(0, 5)"
RATIO = "(q) => { const e = document.querySelector(q); const P = s => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = s; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); }, L = c => { const f = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }; const c = getComputedStyle(e), a = L(P(c.color)), b = L(P(c.backgroundColor)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }"
def big(b, js="", **k):
    p = page(b, w=320, hh=640, **k); p.evaluate("State.get().settings.textSize = 3; UI.applySettings(); UI.render()"); p.evaluate(js or "0"); p.wait_for_timeout(300); return p
@check("S01")
def _(b):
    for lang in ["en", "ar", "ml", "ur"]:
        p = big(b, "Easy.open('plan')", lang=lang); assert not p.evaluate(OUTSIDE), (lang, p.evaluate(OUTSIDE)); pic(p, f"S01-{lang}")
        x = p.evaluate("[...document.querySelectorAll('.plancard .item')].filter(i => { const r = document.createRange(); r.selectNodeContents(i.querySelector('.txt b')); const a = r.getBoundingClientRect(), d = i.querySelector('.donebtn').getBoundingClientRect(); return a.right > d.left + 1 && a.left < d.right - 1 && a.bottom > d.top + 1 && a.top < d.bottom - 1; }).length"); assert x == 0, f"{lang}: Done covers the title"
        assert p.evaluate("[...document.querySelectorAll('.blabels span')].every(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width <= e.getBoundingClientRect().width + 5; })"), f"{lang}: the day names run into each other"
        x = p.evaluate("(() => { const c = document.querySelector('.legend').closest('.card').getBoundingClientRect(); return [...document.querySelectorAll('.legend b')].every(e => { const r = e.getBoundingClientRect(); return r.right <= c.right && r.left >= c.left; }); })()"); assert x, f"{lang}: the numbers leave the card"
@check("S02")
def _(b):
    for lang in ["en", "ar", "ml", "tl"]: p = big(b, lang=lang); say(p, "Which garden is nice for us?"); assert not p.evaluate(OUTSIDE), (lang, p.evaluate(OUTSIDE)); assert p.evaluate("document.querySelector('.msg:last-of-type').getBoundingClientRect().bottom <= document.querySelector('#composer .inner').getBoundingClientRect().top + 1"), "the buttons cover the answer"
    pic(p, "S02")
@check("S03")
def _(b):
    for lang in ["en", "ar", "ml", "hi", "ur", "tl"]: p = big(b, "UI.go('ask'); Agent.ensureConsent(); 0", lang=lang, consent=False); p.wait_for_timeout(300); assert p.locator("#sheet.show").count() and not p.evaluate(OUTSIDE), (lang, p.evaluate(OUTSIDE))
@check("S04")
def _(b):
    for lang in ["en", "ar", "ml", "hi", "ur", "tl"]: p = big(b, "ECard.open()", lang=lang); assert p.evaluate("$('#ecard').scrollWidth <= $('#ecard').clientWidth"), lang
    pic(p, "S04")
@check("S05")
def _(b):
    for lang in ["en", "ar"]:
        p = page(b, w=320, hh=640, lang=lang); p.evaluate("Board.open('talk')"); p.wait_for_timeout(120); p.click("#board [data-act=board-all]"); p.locator("#board .bcat").nth(5).click(); p.wait_for_timeout(200); assert p.evaluate("(() => { const r = document.querySelector('.bcat.on').getBoundingClientRect(); return r.left >= 0 && r.right <= 320 && document.activeElement.classList.contains('on'); })()"), lang
        p = big(b, "Board.open('pics')", lang=lang); assert not p.evaluate(OUTSIDE), p.evaluate(OUTSIDE)
@check("S06")
def _(b):
    for sc in ["light", "dark"]:
        p = page(b, scheme=sc); p.evaluate("Easy.open('plan')"); p.wait_for_timeout(200); assert p.evaluate(RATIO, ".donebtn:not(.undo)") >= 4.5, sc; p.evaluate("Board.open('pics')"); p.wait_for_timeout(200); assert p.evaluate(RATIO, ".prow.done .ck") >= 4.5 and p.evaluate("getComputedStyle(document.querySelector('.prow.done')).opacity") == "1", sc
@check("S07")
def _(b): p = page(b); p.evaluate("ECard.open(); QR.open()"); p.wait_for_timeout(300); assert p.evaluate("document.querySelector('.qrtext summary').getBoundingClientRect().height") >= 44
@check("V01")
def _(b):   # Listen froze phones: the website loaded a 90 MB voice model
    c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, timezone_id="Asia/Dubai"); p = page(b, ctx=c); out = []; p.on("request", lambda r: out.append(r.url) if not r.url.startswith((BASE, "data:", "blob:")) else None)
    p.evaluate("() => { const s = State.get(); s.settings.voice = 'kokoro'; State.saveNow(); s.chat.push({ role: 'bot', ai: true, text: 'Hello Jim. ' + 'This is a longer answer with many words in it. '.repeat(12) }); State.saveNow(); return caches.open('transformers-cache').then(x => x.put('/x', new Response('old'))); }"); p.reload(); p.wait_for_timeout(600); p.evaluate("UI.go('ask'); Act['old-chat'](); window.__said.length = 0"); p.wait_for_timeout(300)
    p.locator("[data-act=msg-speak]").last.click(); p.wait_for_timeout(700); said = p.evaluate("window.__said"); assert len(said) > 1 and "".join(said).startswith("Hello Jim.") and max(map(len, said)) <= 230 and sum(x.count("longer answer") for x in said) == 12, said
    assert not p.evaluate("Speech.speaking"), "it stays on Stop"; p.evaluate("ECard.open(); window.__said.length = 0"); p.locator("[data-act=ecard-speak]").click(); p.wait_for_timeout(300); assert p.evaluate("window.__said.length"); assert not [u for u in out if "kokoro" in u.lower() or "huggingface" in u], out
    p.wait_for_timeout(4200); p.evaluate("State.saveNow()"); assert p.evaluate("caches.has('transformers-cache')") is False, "the old download is still there"; assert "voice" not in st(p)["settings"], "the old choice is still saved"
@check("R1-sync")
def _(b):
    p = page(b, ip="10.9.2.1"); p.evaluate("Fam.start().then(() => 1)"); r = p.evaluate("(async () => { const a = Fam.sync(true); State.get().person.age = '9'; State.save(); return [await a, await Fam.sync(true)]; })()"); r2 = p.evaluate("Promise.all([Fam.sync(true), Fam.sync(true), Fam.sync(true)])"); assert r == [True, True] and r2 == [True] * 3, (r, r2)
@check("R2-talk")
def _(b):
    p = page(b); p.evaluate("window.Hands = { on: true, paint() {}, }; Pro.mem().briefSpoken = ''; Pro.mem().briefDay = ''; Pro.cfg().speakOut = true; Pro.cfg().brief = true; Pro.canSpeak = () => true; window.__said.length = 0; Pro.autoSpeak(); Pro.show(Sched.on(todayKey()).find(o => !o.status))"); p.wait_for_timeout(700); assert p.evaluate("window.__said") == [], "spoke over the hands-free talk"
    p.evaluate("window.Hands.on = false; Pro.tick()"); p.wait_for_timeout(200); assert len(p.evaluate("window.__said")) == 1, "the reminder is said afterwards"
bugs = {}
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for name, f in checks.items():
            if ONLY and name not in ONLY: continue
            reply.update(chat={}, letter={}, wait=None); errors.clear(); n0 = set(b.contexts)
            try: f(b); assert not errors, errors
            except Exception as e:
                bugs[name] = str(e).split("\n")[0][:230]
                if not TAG: traceback.print_exc()
            for c in list(b.contexts):
                if c not in n0: c.close()
        b.close()
finally: srv.terminate()
if TAG: print(f"{TAG}: {len(bugs)} of {len(checks)} checks find the bug"); [print(" ", k, "-", bugs.get(k, "NOT FOUND HERE")) for k in checks if not ONLY or k in ONLY]
else: assert not bugs, bugs; print(f"atc_ui ok {SCHEME} ({len(checks)} checks)")
