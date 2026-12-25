#!/usr/bin/env python3
"""Offers: official ones with links, sharing one with buttons, answers that reach other phones, the agent that finds an offer for a visit and asks afterwards,
no internet, six languages, a small phone and big letters. Uses the real server function on a pretend store."""
import subprocess, sys, time, pathlib, json, urllib.request
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8812; BASE = f"http://127.0.0.1:{PORT}"
srv = subprocess.Popen(["node", str(ROOT / "test" / "dev_server.mjs"), str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.2)
errors = []; posts = []; ips = {"n": 0}; use = {"id": ""}
def agent(route):
    rq = route.request
    if rq.method == "GET": o = {"ok": True, "service": "himma-agent", "hasKey": True, "model": "m", "places": "osm"}
    else:
        b = rq.post_data_json; posts.append(b); T = lambda name, **i: {"name": name, "input": {"why": "w", **i}}
        if b["task"] == "mission":
            k = len(b["trail"]); o = {"ok": True, "done": False, "say": "", "calls": [T("find_offers", place="Louvre")]} if k == 0 else {"ok": True, "done": False, "say": "", "calls": [T("add_reminder", title="Louvre visit", kind="appointment", time="10:30", date="2026-12-26", offer="louvre")]} if k == 1 else {"ok": True, "done": True, "final": {"message": "The visit is in your plan.", "family_todo": ["Bring the People of Determination card"], "choices": []}}
        else: o = {"ok": True, "message": "I added it.", "actions": [{"type": "add_reminder", "title": "Palace visit", "kind": "appointment", "time": "11:00", "date": "2026-12-27", "offer": "qasr"}], "questions": [], "choices": []}
    route.fulfill(status=200, content_type="application/json", body=json.dumps(o))
def page(b, w=360, hh=740, onboard=True):
    ips["n"] += 1; ip = f"10.0.0.{ips['n']}"
    c = b.new_context(viewport={"width": w, "height": hh}, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai", extra_http_headers={"x-nf-client-connection-ip": ip}); p = c.new_page(); p.clock.install(time="2026-12-25T10:20:00+04:00")
    p.on("pageerror", lambda e: errors.append(f"pageerror: {e}")); p.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load" not in m.text else None)
    p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", agent); p.goto(f"{BASE}/index.html"); p.clock.run_for(600); p.click("[data-act=ob-demo]"); p.clock.run_for(1300)
    p.evaluate("Pro.hide(); State.get().settings.nowCard = false; State.get().settings.aiConsent = true; State.save()"); return p
def step(p, ms=500): p.clock.run_for(ms); time.sleep(.25); p.clock.run_for(ms)
def until(p, js, s=8):
    end = time.time() + s
    while time.time() < end:
        if p.evaluate(js): return True
        p.clock.run_for(400); time.sleep(.1)
    raise AssertionError("waited for " + js)
def offers(p): p.evaluate("UI.go('benefits')"); step(p, 200); p.click("[data-sub=offers]"); until(p, "Offers.state !== 'idle' && !Offers.busy"); step(p, 200)
foot = lambda p: p.locator("#sheetFoot button").last
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = page(b); offers(p)
        # --- official offers: label, date and link on each; my emirate first
        assert p.evaluate("Offers.state") == "ok"; assert p.locator(".ofcard").count() == 10 and "Louvre" in p.locator(".ofcard").first.inner_text(); assert "Abu Dhabi" in p.locator(".ezsub .ezh").first.inner_text()
        for i in p.evaluate("OFFERS.map(o => o.id)"): p.evaluate("i => Offers.open(i)", i); step(p, 200); assert p.locator("#sheetBody .ofurl").get_attribute("href").startswith("https://") and "25 Dec 2026" in p.inner_text(".oftrust"), i; p.evaluate("UI.closeSheet()"); step(p, 200)
        p.screenshot(path=str(OUT / f"{SCHEME}-of-list.png")); p.click("[data-c=phone]"); step(p, 200); assert p.locator(".ofcard").count() == 2; p.click("[data-c=shop]"); step(p, 200); assert "No offers here yet" in p.inner_text(".ezsub"); p.click("[data-c=all]"); step(p, 200)
        # --- share one: refused while empty, then on the list as "not checked yet"
        p.click("[data-act=offer-add]"); step(p, 300); foot(p).click(); step(p, 200); assert p.evaluate("UI.sheetOpen"); p.click("#ofK [data-k=pct]"); p.fill("#ofPlace", "Test <img src=x onerror=alert(1)> Barber"); foot(p).click(); step(p, 200); assert p.evaluate("UI.sheetOpen"), "a discount needs its percent"
        p.click("[data-f=pct] [data-v='20']"); assert "never shown" in p.inner_text("#sheetBody"); foot(p).click(); until(p, "!UI.sheetOpen"); step(p); card = p.locator(".ofcard.fam"); assert card.count() == 1 and "not checked yet" in card.inner_text() and "20%" in card.inner_text(); assert p.locator(".ofcard img").count() == 0
        # --- two more families say it worked: other phones see it
        oid = p.evaluate("Offers.fam[0].id")
        for i in range(2):
            q = page(b); offers(q); q.click(f"[data-act=offer-open][data-id={oid}]"); step(q, 300); q.click("#ofVote [data-v=ok]"); until(q, "!Offers.voting"); step(q, 200); assert "Thank you" in q.inner_text("#ofVote"); trust = q.evaluate("i => Offers.get(i).ok", oid); assert trust == i + 2, trust; assert not q.locator(".ofmine").count(); q.context.close()
        p.evaluate("Offers.at = 0; Offers.load()"); until(p, "!Offers.busy"); step(p, 200); assert "Worked for 3 families" in p.locator(".ofcard.fam").inner_text()
        # --- take my own back; others confirmed it, so it stays for them
        p.locator(".ofcard.fam").click(); step(p, 300); p.click("[data-act=offer-del]"); until(p, "!UI.sheetOpen"); until(p, "!Offers.busy"); assert p.evaluate("[Offers.fam[0].ok, Object.keys(Offers.mine()).length]") == [2, 0]
        # --- the agent finds the offer, plans the visit, and asks the day after (not before, not when undone)
        p.click("[data-act=offer-open][data-id=louvre]"); step(p, 300); foot(p).click(); until(p, "Mission.list().some(m => m.final)"); step(p, 600); tr = posts[-1]["trail"][0]["calls"][0]; assert tr["name"] == "find_offers" and '"id":"louvre"' in tr["result"] and "official website" in tr["result"], tr
        assert posts[-1]["context"]["app"] == p.evaluate("APP.version"); until(p, "!!document.querySelector('#msView .ofcard')"); assert "Louvre" in p.inner_text("#msView .ofcard"); assert p.evaluate("Offers.pending().length") == 0; p.screenshot(path=str(OUT / f"{SCHEME}-of-job.png")); p.evaluate("UI.closeSheet()"); step(p)
        # --- the chat knows the offers too, and nothing private goes along
        p.evaluate("UI.go('ask')"); step(p, 200); p.fill("#askInput", "Plan a visit to the palace"); p.click("[data-act=send]"); until(p, "P2.arr(State.get().offerAsk).length === 2"); c = posts[-1]["context"]; assert any(o["id"] == "qasr" for o in c["offers"]) and not any(o["id"] == "salik" for o in c["offers"]); assert not any(k in json.dumps(c) for k in ["offerVotes", "mapDevice", "phone\":"])
        p.evaluate("UI.go('today')"); step(p, 200); before = p.locator(".ofask").count(); assert before == 0
        p.clock.set_fixed_time("2026-12-28T09:00:00+04:00"); p.evaluate("UI.go('today'); Easy.open('needs')"); time.sleep(.3); assert p.locator(".ofask").count() == 2, p.locator(".ofask").count(); assert "Louvre Abu Dhabi: did the offer work?" in p.inner_text(".ofask >> nth=0"); p.screenshot(path=str(OUT / f"{SCHEME}-of-ask.png"))
        p.evaluate("State.get().reminders = State.get().reminders.filter(r => r.title !== 'Palace visit'); UI.render()"); assert p.locator(".ofask").count() == 1, "a visit taken out of the plan is not asked about"
        p.evaluate("Offers.voting = false"); p.click(".ofask [data-v=bad]"); time.sleep(.6); assert p.evaluate("[Offers.votes().louvre, Offers.get('louvre').bad]") == ["bad", 1] and p.locator(".ofask").count() == 0; p.context.close()
        # --- an official offer that families say has changed carries a warning
        for i in range(1):
            q = page(b); offers(q); q.click("[data-act=offer-open][data-id=louvre]"); step(q, 300); q.click("#ofVote [data-v=bad]"); until(q, "!Offers.voting"); step(q, 200); q.evaluate("UI.closeSheet()"); step(q, 300); assert "Some families say this changed" in q.locator("[data-act=offer-open][data-id=louvre]").inner_text(); q.context.close()
        # --- no internet: official offers stay, a clear line, nothing is lost, no endless retries
        urllib.request.urlopen(f"{BASE}/__down?on=1"); q = page(b); hits = []; q.on("request", lambda r: hits.append(1) if "/api/offers" in r.url else None); offers(q); step(q, 3000); assert q.locator(".ofoff").is_visible() and q.locator(".ofcard").count() == 10 and len(hits) == 1, len(hits)
        q.click("[data-act=offer-open][data-id=du]"); step(q, 300); q.click("#ofVote [data-v=ok]"); until(q, "!Offers.voting"); assert q.evaluate("Offers.votes().du === undefined"), "an answer that was not sent is not shown as sent"; q.evaluate("UI.closeSheet()"); step(q)
        urllib.request.urlopen(f"{BASE}/__down?on=0"); q.click("[data-act=offer-retry]"); until(q, "Offers.state === 'ok'"); step(q); assert not q.locator(".ofoff").count()
        # --- typed without the AI: the page opens
        assert q.evaluate("[Ask.route('any discounts for us?').go, Ask.route('ما هي الخصومات؟').go]") == ["go-offers", "go-offers"]; q.evaluate("Act['go-offers']()"); step(q); q.evaluate("UI.go('ask')"); time.sleep(.3); step(q, 200); q.evaluate("Act['go-offers']()"); step(q); assert q.inner_text("#s-benefits .ezhead h1") == "Offers"; q.evaluate("history.back()"); time.sleep(.3); step(q, 200); assert q.locator("#s-benefits .eztile.offers").is_visible(); q.context.close()
        # --- six languages, a 320 px phone, very big letters: nothing sticks out, no empty words
        q = page(b, 320, 640)
        for lang in ["en", "ar", "tl", "hi", "ur", "ml"]:
            miss = q.evaluate("l => Object.keys(STR.en).filter(k => /^of[A-Z_]/.test(k) && !(STR[l] || {})[k])", lang); assert not miss, (lang, miss)
            for size in [1, 3]:
                q.evaluate("([l, z]) => { const s = State.get().settings; s.lang = l; s.textSize = z; State.save(); UI.applySettings(); UI.go('benefits'); Easy.open('offers'); }", [lang, size]); step(q, 300); assert q.evaluate("document.documentElement.scrollWidth <= innerWidth"), (lang, size)
                for js in ["Offers.open('louvre')", "Offers.form()"]: q.evaluate(js); step(q, 300); assert q.evaluate("(() => { const b = document.querySelector('#sheetBody'); return b.scrollWidth <= b.clientWidth + 1; })()"), (lang, size, js); q.evaluate("UI.closeSheet()"); step(q, 300)
        q.context.close(); b.close()
    assert not errors, errors
    print("offers_ui ok", SCHEME)
finally: srv.terminate()
