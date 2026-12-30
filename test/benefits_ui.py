#!/usr/bin/env python3
"""One benefit, one clear page: help first, no date until you have it; Himmapod asks a week after applying; the plan and the lists say the same;
Salik help in every emirate; nothing typed is lost; six languages, a 320 px phone and very big letters; the calendar picture can be seen in Light on a dark phone."""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8814
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.8); errors = []; posts = []
def agent(r):
    if r.request.method == "GET": o = {"ok": True, "service": "himma-agent", "hasKey": True, "model": "m", "places": "osm"}
    else: posts.append(r.request.post_data_json); o = {"ok": True, "message": "Here is how.", "actions": [], "questions": [], "choices": []}
    r.fulfill(status=200, content_type="application/json", body=json.dumps(o))
def page(b, w=360, hh=740):
    c = b.new_context(viewport={"width": w, "height": hh}, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai"); p = c.new_page(); p.clock.install(time="2026-12-25T10:20:00+04:00")
    p.on("pageerror", lambda e: errors.append(f"pageerror: {e}")); p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", agent)
    p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.clock.run_for(600); p.click("[data-act=ob-demo]"); p.clock.run_for(1300); p.evaluate("Pro.hide(); State.get().settings.nowCard = false; State.get().settings.aiConsent = true; State.save(); UI.go('benefits')"); return p
def step(p, ms=400): p.clock.run_for(ms); time.sleep(.12); p.clock.run_for(200)
B = "State.get().benefits.find(b => b.key === '%s')"
def openb(p, k, status=None):
    if status: p.evaluate(f"{B % k}.status = '{status}'; State.save()")
    p.evaluate(f"UI.closeSheet(); Ben.open({B % k})"); step(p)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b)
        # --- not yet: help, papers, no date; Salik in Abu Dhabi too
        for em in ["Abu Dhabi", "Dubai", "Sharjah"]:
            p.evaluate("e => { State.get().person.emirate = e; State.save(); UI.render(); }", em); openb(p, "salik", "todo"); tx = p.inner_text("#sheetBody")
            assert "Show me how" in tx and "What you need" in tx and "Car registration" in tx and "4 steps" in tx, tx; assert not p.locator("#sheetBody input[type=date]").count(), "no date before you have it"; assert "Delete" not in p.inner_text("#sheet")
        p.screenshot(path=str(OUT / f"{SCHEME}-bn-todo.png")); p.click("#sheetBody [data-act=guide-open]"); step(p); assert "Emirates ID" in p.inner_text("#sheetBody"); p.evaluate("UI.closeSheet()"); step(p)
        p.evaluate("State.get().person.emirate = 'Abu Dhabi'; State.save(); UI.render()")
        # --- applied: waiting; asked a week later, not before; "no answer yet" asks again after another week
        openb(p, "salik"); p.click(".bnseg [data-s=applied]"); step(p); tx = p.inner_text("#sheetBody"); assert "Waiting for an answer" in tx and "25 Dec 2026" in tx and "1 Jan 2027" in tx, tx; assert not p.locator("#sheetBody input[type=date]").count(); p.evaluate("UI.closeSheet()"); step(p); assert p.evaluate("Ben.pending().length") == 0
        p.evaluate("State.get().benefits.forEach(b => { if (b.key !== 'salik' && b.status === 'applied') b.status = 'todo'; }); State.save()"); p.clock.set_fixed_time("2027-01-01T09:00:00+04:00"); p.evaluate("UI.go('today'); Easy.open('needs')"); assert "Salik toll exemption: any answer yet?" in p.inner_text(".ofask"); p.screenshot(path=str(OUT / f"{SCHEME}-bn-ask.png"))
        p.click(".ofask [data-act=ben-later]"); assert not p.locator(".ofask").count(); p.clock.set_fixed_time("2027-01-08T09:00:00+04:00"); p.evaluate("UI.go('today'); Easy.open('needs')"); assert p.locator(".ofask").count() == 1
        p.click(".ofask [data-act=ben-yes]"); time.sleep(.2); assert p.evaluate(f"{B % 'salik'}.status") == "active" and "renews this by itself" in p.inner_text("#sheetBody") and not p.locator("#sheetBody input[type=date]").count(); p.screenshot(path=str(OUT / f"{SCHEME}-bn-salik.png")); p.click("#sheetFoot .btn"); step(p)
        # Salik: an end date from before is kept but gives no alert, no "until" and nothing to the AI
        AL = "Sched.alerts().map(a => ({ title: a.title || '' }))"; p.evaluate(f"{B % 'salik'}.expiry = '2027-01-20'; State.save(); UI.go('benefits')"); assert not any(a["title"].startswith("Salik") for a in p.evaluate(AL)) and "20 Jan 2027" not in p.inner_text("#s-benefits"); assert not p.evaluate("Agent.context().benefits.find(b => b.key === 'salik').expiry"); p.evaluate(f"Ben.open({B % 'salik'})"); assert "Time to renew" not in p.inner_text("#sheetBody"); p.click("#sheetFoot .btn"); step(p); assert p.evaluate(f"{B % 'salik'}.expiry") == "2027-01-20"
        openb(p, "nol", "active"); p.fill("#bExp", "2027-02-01"); p.click("#sheetFoot .btn"); time.sleep(.1); assert p.evaluate(f"{B % 'nol'}.expiry") == "2027-02-01"
        # --- ending soon: the reminder and the way to renew
        p.evaluate("State.get().person.emirate = 'Dubai'; State.save()"); assert any("ol" in a["title"] and "Salik" not in a["title"] for a in p.evaluate(AL)); p.evaluate(f"Ben.open({B % 'nol'})"); assert "Time to renew" in p.inner_text("#sheetBody") and p.locator("#sheetBody [data-act=guide-open]").count(); p.context.close()
        # --- what was typed is kept when the page is closed with X or the status changes
        p = page(b); openb(p, "card", "active"); p.click(".bnnote summary") if p.locator(".bnnote:not([open])").count() else None; p.fill("#bNotes", "Ask at counter 3"); p.click("#sheet [data-act=close-sheet]"); step(p); assert p.evaluate(f"{B % 'card'}.notes") == "Ask at counter 3"
        openb(p, "card"); p.fill("#bExp", "2028-01-01"); p.click(".bnseg [data-s=applied]"); step(p); assert p.evaluate(f"{B % 'card'}.expiry") == "2028-01-01"; p.evaluate("UI.closeSheet()"); step(p)
        # --- the plan and the lists agree
        p.evaluate("""() => { const st = State.get(); st.plan = { message: '', items: [{ key: 'parking', title: 'PoD parking permit', why: '', authority: 'x', steps: [{ text: 'a' }, { text: 'b' }], documents: [], verify: '' }, { key: 'priority', title: 'Priority access', why: '', authority: 'x', steps: [{ text: 'Ask at the desk' }], documents: ['PoD card'], verify: '' }] }; st.benefits.find(b => b.key === 'parking').status = 'applied'; st.benefits.find(b => b.key === 'priority').status = 'todo'; State.save(); UI.go('benefits'); Easy.open('bplan'); }""")
        it = lambda i: p.locator("#s-benefits .plan-item").nth(i).inner_text(); assert "Waiting for an answer" in it(0) and "steps done" not in it(0) and "0 of 1 steps done" in it(1), (it(0), it(1)); p.evaluate(f"{B % 'parking'}.status = 'active'; UI.render()"); assert "I have it" in it(0) and "✓" in it(0)
        # no checked guide: the steps of the plan; no plan: ask Himmapod
        openb(p, "priority"); assert "PoD card" in p.inner_text("#sheetBody"); p.click("[data-act=ben-how]"); step(p); assert "What you need" in p.inner_text("#sheetBody") or "PoD card" in p.inner_text("#sheetBody"); p.evaluate("UI.closeSheet(); State.get().plan = null; State.save()"); step(p)
        openb(p, "priority"); p.click("[data-act=ben-ask]"); step(p, 700); step(p, 700); assert posts and "How do I get this: Priority access?" in json.dumps(posts[-1]), posts[-1:]; assert "benAsk" not in json.dumps(posts)
        # --- your own service: add, rename, delete; "we do not need this" for the others
        p.evaluate("UI.go('benefits'); Act['add-benefit']()"); step(p); p.click("#sheetFoot .btn"); assert p.evaluate("UI.sheetOpen"); p.fill("#bTitle", "Zoo card <b>"); p.click("#sheetFoot .btn"); step(p, 500); step(p, 500); assert p.locator("#sheetBody .bnseg").is_visible() and p.input_value("#bTitle") == "Zoo card <b>"; p.click("[data-act=ben-del]"); step(p); assert not p.evaluate("State.get().benefits.some(b => /Zoo/.test(b.title))")
        openb(p, "salik", "todo"); p.click(".bnna"); step(p); assert p.evaluate(f"{B % 'salik'}.status") == "na"; openb(p, "salik"); assert "Show me how" in p.inner_text("#sheetBody")
        # --- Light chosen on a dark phone (and the other way round): the phone's own parts follow
        for th in ["light", "dark"]: p.evaluate("t => { State.get().settings.theme = t; UI.applySettings(); }", th); assert p.evaluate("getComputedStyle(document.documentElement).colorScheme") == th
        p.context.close()
        # --- old data: applied long ago without a date, an old date on something not started
        q = page(b, 320, 640); q.evaluate(f"const x = {B % 'nol'}; x.status = 'todo'; x.expiry = '2026-12-01'; delete State.get().benAsk; State.save(); UI.render()"); assert not any("bus" in (a or "").lower() for a in q.evaluate("Sched.alerts().map(a => a.title)"))
        for lang in ["en", "ar", "tl", "hi", "ur", "ml"]:
            miss = q.evaluate("l => Object.keys(STR.en).filter(k => /^bn[A-Z]/.test(k) && !(STR[l] || {})[k])", lang); assert not miss, (lang, miss)
            for size in [1, 3]:
                q.evaluate("([l, z]) => { const s = State.get().settings; s.lang = l; s.textSize = z; State.save(); UI.applySettings(); UI.go('benefits'); }", [lang, size]); step(q, 200); assert q.evaluate("document.documentElement.scrollWidth <= innerWidth"), (lang, size)
                for st in ["todo", "applied", "active"]: openb(q, "salik", st); assert q.evaluate("(() => { const b = document.querySelector('#sheetBody'); return b.scrollWidth <= b.clientWidth + 1; })()"), (lang, size, st)
                q.evaluate("UI.closeSheet()"); step(q, 300)
        b.close()
    assert not errors, errors
    print("benefits_ui ok", SCHEME)
finally: srv.terminate()
