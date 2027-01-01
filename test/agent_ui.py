#!/usr/bin/env python3
"""Part 2 UI test: the app talking to a mocked /api/agent. Checks consent, actions + undo, safety refusals,
what leaves the phone, benefits plan, live place search, letter explain (text, photo, PDF), settings, Arabic and errors."""
import subprocess, sys, time, pathlib, json, datetime
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8782
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
errors = []; posts = []; mode = {"fail": None}
PLACE = {"name": "Yas Mall", "address": "Yas Island, Abu Dhabi, United Arab Emirates", "lat": 24.48, "lng": 54.6, "mapsUrl": "https://maps.google.com/?cid=1", "pod": "yes", "entrance": "yes", "toilet": "unknown", "note": "2 mapped PoD parking locations within 350 m", "source": "osm"}
def handle(route):
    rq = route.request
    def send(o, status=200): route.fulfill(status=status, content_type="application/json", body=json.dumps(o))
    if rq.method == "GET": return send({"ok": True, "service": "himma-agent", "hasKey": True, "model": "claude-sonnet-5-6", "places": "osm"})
    b = rq.post_data_json; posts.append(b)
    if mode["fail"]: return send({"ok": False, "error": "The AI service is busy. Try again in a moment."}, mode["fail"])
    task = b.get("task")
    if task == "chat":
        up = b["context"]["upcoming"]; th = next((u for u in up if u["kind"] == "therapy" and u["status"] == "missed" and u["date"] == "2026-12-07"), None); med = next(u for u in up if u["kind"] == "medicine")
        acts = [{"type": "move_reminder", "occ": med["occ"], "date": "2026-12-08", "time": "09:00"},
                {"type": "add_reminder", "title": "Visit Yas Mall", "kind": "appointment", "time": "10:00", "date": "2026-12-12", "notes": "PoD parking near Entrance B. Bring the PoD card."},
                {"type": "add_reminder", "title": "Old thing", "kind": "other", "time": "10:00", "date": "2020-01-01"},
                {"type": "save_place", "name": "Yas Mall", "area": "Abu Dhabi", "pod": "yes", "entrance": "yes"},
                {"type": "set_benefit", "key": "card", "status": "active", "expiry": "2027-06-30"},
                {"type": "draft_message", "to": "Ahmed", "text": "Hi, we missed today's session. Can we move it to tomorrow at 9?"},
                {"type": "<img src=x onerror=alert(1)>", "title": "bad"}]
        if th and "missed" in b["message"].lower(): acts.insert(0, {"type": "move_reminder", "occ": th["occ"], "date": "2026-12-08", "time": "09:00"})
        else: acts = []  # General questions have no pending plan changes.
        return send({"ok": True, "message": ("I moved the session and planned the visit. " if acts else "") + "<b>Please confirm on arrival.</b>", "actions": acts, "questions": ["Is 9:00 fine?"], "choices": ["Yes", "No, later", "<b>x</b>"], "places": [PLACE]})
    if task == "explain_letter":
        return send({"ok": True, "title": "Assessment letter", "summary": "The centre asks you to bring Omar for his yearly assessment.", "points": ["From the therapy centre"], "todo": ["Bring the PoD card"], "dates": [{"date": "2027-01-15", "time": "10:30", "what": "Yearly assessment", "kind": "appointment"}, {"date": "bad", "what": "x"}], "text": "Letter text read by the AI." if (b.get("image") or b.get("pdf")) else ""})
    if task == "benefits_plan":
        return send({"ok": True, "message": "Here is what to do next.", "items": [{"key": "priority", "title": "Priority access", "why": "Extra help at school.", "authority": "Ask your school", "steps": ["Ask the school for the form", "Attach the report", "Follow up"], "documents": ["Emirates ID", "Medical report"], "verify": "Check eligibility first."}, {"key": "", "title": "Hafilat bus card", "why": "w", "authority": "a", "steps": ["One"], "documents": [], "verify": ""}]})
    if task == "places": return send({"ok": True, "places": [PLACE, {"name": "Yas Park", "address": "Abu Dhabi", "pod": "weird", "entrance": None, "toilet": "no", "mapsUrl": "javascript:alert(1)", "source": "google"}]})
    send({"ok": False, "error": "Unknown task"}, 400)
def shot(p, name, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-p2-{name}.png"), full_page=full)
def close(p):
    if p.locator("#sheet.show").count(): p.click("#sheet .head [data-act=close-sheet]"); p.wait_for_timeout(350)
def state(p): return p.evaluate("JSON.parse(localStorage.getItem('himma.v1'))")
def say(p, text, wait=900): p.fill("#askInput", text); p.click("[data-act=send]"); p.wait_for_timeout(wait)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai",
            user_agent="Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36")
        p = ctx.new_page(); p.clock.set_fixed_time(datetime.datetime(2026, 12, 7, 10, 0, tzinfo=datetime.timezone.utc))  # Monday 14:00 in Dubai
        p.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
        p.on("pageerror", lambda e: errors.append(f"pageerror: {e}")); p.on("dialog", lambda d: (errors.append("dialog opened: " + d.message), d.dismiss()))
        p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", handle)
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600)
        p.click("[data-act=ob-demo]"); p.wait_for_timeout(600); p.wait_for_timeout(900); p.evaluate("Pro.hide(); State.get().settings.nowCard = false")   # these tests are not about the reminder card (the missed-medicine card shows on opening)
        p.click(".tab[data-tab=today]")
        p.evaluate("(() => { const st = State.get(); st.reminders.push({ id: 'physio1', title: 'Physiotherapy', kind: 'therapy', time: '09:00', once: false, days: [0,1,2,3,4,5,6], date: '', who: 'Dad', notes: 'Sample Therapy Centre', active: true, start: '2026-12-01' }); State.saveNow(); UI.render(); })()"); p.wait_for_timeout(300)
        p.evaluate("Easy.open('needs')"); p.wait_for_timeout(200); assert p.locator("#s-today [data-act=fix-missed]").count() == 1, "fix button on the missed therapy only (not on medicine)"
        shot(p, "01-today-fix")
        # --- chat: consent first, then the agent acts
        p.click("#s-today [data-act=fix-missed]"); p.wait_for_timeout(500)
        assert p.locator("#sheet.show").count() == 1 and "Before the AI agent helps" in p.inner_text("#sheetTitle"), "consent asked before anything is sent"
        assert len(posts) == 0, "nothing posted before consent"; shot(p, "02-consent")
        p.click("#sheetFoot .btn.primary")
        # Saving the conversation is debounced. Wait for the actual saved reply,
        # then check every card, privacy filter and consent condition as before.
        p.wait_for_function("""() => {
            const chat = JSON.parse(localStorage.getItem('himma.v1')).chat;
            return !Agent.busy && chat.length >= 2 && chat[chat.length - 1].role === 'bot';
        }""", timeout=12000)
        assert len(posts) == 1 and posts[0]["task"] == "chat"
        sent = json.dumps(posts[0], ensure_ascii=False)
        for secret in ["+971", "50 000", "Peanuts", "Autism spectrum", "as prescribed", "O+"]: assert secret not in sent, f"must not leave the phone: {secret}"
        assert posts[0]["context"]["person"] == {"name": "Omar", "age": "7", "needs": ["autism", "speech"], "emirate": "Abu Dhabi"}, posts[0]["context"]["person"]
        assert posts[0]["context"]["contacts"][0] == {"name": "Mariam", "relation": "Mother"}
        st = state(p); print("cards:", [c["text"][:48] for c in st["chat"][-1]["cards"]])
        cards = st["chat"][-1]["cards"]; assert sum(c["ok"] for c in cards) == 2 and sum(not c["ok"] for c in cards) == 2, cards
        assert "I moved" not in st["chat"][-1]["text"], "she does not claim a move before permission"
        assert not any(r["title"] == "Visit Yas Mall" or r.get("way") for r in st["reminders"])
        # moving a session waits for a clear yes: old and new time on the screen, nothing moved yet
        assert st["moves"] == {} and p.locator("#chat .msask").count() == 1; ask = p.inner_text("#chat .msask"); assert "Physiotherapy" in ask and "9:00" in ask and "7 Dec" in ask and "8 Dec" in ask, ask
        p.click("#chat [data-act=chat-yes]"); p.wait_for_timeout(300); st = state(p)
        assert p.locator("#chat .msask").count() == 1 and sum(c["ok"] for c in st["chat"][-1]["cards"]) == 3
        assert st["moves"] == {"physio1|2026-12-07": {"date": "2026-12-08", "time": "09:00"}}, st["moves"]
        # Only the move was confirmed. A separate question names the visit and the extra alert.
        assert not any(r["title"] == "Visit Yas Mall" or r.get("way") for r in st["reminders"])
        ask = p.inner_text("#chat .msask")
        assert "Visit Yas Mall" in ask and "one hour before" in ask and "Physiotherapy" not in ask, ask
        p.click("#chat [data-act=chat-yes]"); p.wait_for_timeout(300); st = state(p)
        assert p.locator("#chat .msask").count() == 0 and sum(c["ok"] for c in st["chat"][-2]["cards"]) == 4
        assert any(r["title"] == "Visit Yas Mall" and r["date"] == "2026-12-12" for r in st["reminders"]) and not any(r["title"] == "Old thing" for r in st["reminders"])
        assert any(x["name"] == "Yas Mall" and x["pod"] == "yes" for x in st["places"]); assert next(x for x in st["benefits"] if x["key"] == "card")["expiry"] == "2027-06-30"
        wa = p.locator("#chat .draft a").last.get_attribute("href"); assert wa.startswith("https://wa.me/971500000002?text="), wa
        # 5.0: a planned visit shows the family check instead of the place card: only known facts, and one more reminder one hour before
        fc = p.locator("#chat .fchk"); assert fc.count() == 1 and "Yas Mall" in fc.inner_text() and p.locator("#chat .pcard").count() == 0
        assert [[b.get_attribute("data-k"), b.get_attribute("class")] for b in fc.locator(".fcg button").all()] == [["time", "n"], ["quiet", "y"], ["park", "y"], ["door", "y"]], ("Occupational therapy is at the same time, and Omar likes quiet places", fc.inner_html())
        go1 = [r for r in st["reminders"] if r.get("way")]; assert len(go1) == 1 and go1[0]["title"] == "Time to go: Yas Mall" and go1[0]["date"] == "2026-12-12" and go1[0]["time"] == "09:00", go1
        assert p.locator("#chat [data-act=ai-undo]").count() == 1
        shot(p, "03-chat", True)
        # --- undo puts everything back
        p.click("#chat [data-act=ai-undo]"); p.wait_for_timeout(300); st = state(p)
        assert st["moves"] == {} and not any(r["title"] == "Visit Yas Mall" or r.get("way") for r in st["reminders"]) and not any(x["name"] == "Yas Mall" for x in st["places"]), "undo restored"
        assert next(x for x in st["benefits"] if x["key"] == "card")["expiry"] != "2027-06-30" and p.locator("#chat [data-act=ai-undo]").count() == 0
        # --- emergency never waits for the network
        n = len(posts); say(p, "emergency! he is not breathing", 600); assert p.locator("#ecard.show").count() == 1 and len(posts) == n, "emergency card opens locally"
        p.click("#ecard [data-act=close-ecard]"); p.wait_for_timeout(200)
        # --- server error: clear message, app keeps working
        mode["fail"] = 429; say(p, "tell me about swimming clubs"); assert "busy" in p.locator("#chat .msg.bot").last.inner_text().lower(); mode["fail"] = None
        assert p.locator("#chat .choice").count() == 0, "old answers disappear once a newer message arrives"
        # --- tap answers: shown under the newest question, one tap sends it
        say(p, "is yas mall easy to enter?", 1200); ch = p.locator("#chat .choice")
        assert "<b>Please confirm on arrival.</b>" in p.locator("#chat .msg.bot").last.inner_text(), "AI text is escaped, never rendered as HTML"
        assert ch.count() == 3 and ch.nth(2).inner_text() == "<b>x</b>", [c.inner_text() for c in ch.all()]
        p.screenshot(path=str(OUT / f"{SCHEME}-p2-03b-choices.png")); n = len(posts)
        ch.nth(1).click(); p.wait_for_timeout(1200)
        assert len(posts) == n + 1 and posts[-1]["message"] == "No, later", posts[-1].get("message")
        assert any(m["role"] == "me" and m["text"] == "No, later" for m in state(p)["chat"])
        # --- places: live search, save, plan
        p.click(".tab[data-tab=today]"); p.evaluate("State.get().places = State.get().places.filter(x => x.name !== 'Yas Mall'); State.saveNow(); UI.go('places')"); p.wait_for_timeout(300); p.fill("#plQ", "Yas Mall"); p.click("[data-act=place-search]"); p.wait_for_timeout(700)
        assert p.locator("#s-places .pcard").count() == 2; hrefs = [a.get_attribute("href") for a in p.locator("#s-places .pcard a").all()]; assert all(h.startswith("https://") for h in hrefs), hrefs
        assert "Not sure" in p.locator("#s-places .pcard").nth(1).inner_text(), "odd values become unknown"
        shot(p, "04-places", True)
        p.locator("#s-places [data-act=place-save]").first.click(); p.wait_for_timeout(300); st = state(p); pl = next(x for x in st["places"] if x["name"] == "Yas Mall"); assert pl["pod"] == "yes" and pl["area"] == "Abu Dhabi", pl
        p.locator("#s-places [data-act=place-plan]").first.click(); p.wait_for_timeout(1100); assert posts[-1]["task"] == "mission" and "Yas Mall" in json.dumps(posts[-1]) and p.locator(".tab.active[data-tab=ask]").count() == 1, posts[-1]
        # --- benefits plan
        p.click(".tab[data-tab=today]"); p.evaluate("UI.go('benefits')"); p.wait_for_timeout(300); p.click("[data-act=plan-build]"); p.wait_for_timeout(700)
        assert p.locator("#s-benefits .ezsub .plan-item:visible").count() == 2 and "upcoming" not in posts[-1]["context"], "plan uses the small context"; shot(p, "05-plan", True)
        # plan item opens as a one-step-at-a-time guide (AI steps: no checked guide for "priority")
        p.locator("#s-benefits .plan-item").first.click(); p.wait_for_timeout(350); assert "before you start" in p.inner_text("#sheetBody").lower()
        p.locator("#sheetBody [data-act=guide-have]").first.click(); p.wait_for_timeout(200)
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250); assert "step 1 of 3" in p.inner_text("#sheetBody").lower()
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250); assert "step 2 of 3" in p.inner_text("#sheetBody").lower(); shot(p, "06-plan-item")
        close(p); p.wait_for_timeout(300); assert "1 of 3" in p.locator("#s-benefits .plan-item").first.inner_text()
        p.locator("#s-benefits .plan-item").first.click(); p.wait_for_timeout(350); assert "step 2 of 3" in p.inner_text("#sheetBody").lower(), "resumes where it stopped"
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250)
        assert "all steps done" in p.inner_text("#sheetBody").lower() and "please confirm" in p.inner_text("#sheetBody").lower()
        p.click("[data-act=guide-remind]"); p.wait_for_timeout(200); assert any(r["title"].startswith("Check:") for r in state(p)["reminders"])
        p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(400)
        assert next(x for x in state(p)["benefits"] if x["key"] == "priority")["status"] == "applied" and "Waiting for an answer" in p.locator("#s-benefits .plan-item").first.inner_text()
        # checked guide for the family's emirate (demo = Abu Dhabi): card -> ZHO via TAMM, with an Open TAMM button
        p.evaluate("Act['guide-open']({ dataset: { key: 'card' } })"); p.wait_for_timeout(350)
        assert "ZHO" in p.inner_text("#sheetBody"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(250)
        # 5.1: on the website a normal link in a new tab; the Android app opens the real app (openapps_ui.py), an older one gets the intent link
        gl = p.locator("#sheetBody a.glink"); assert gl.count() == 1 and gl.get_attribute("href") == "https://www.tamm.abudhabi/" and gl.get_attribute("target") == "_blank" and gl.get_attribute("rel") == "noopener" and "Open TAMM" in gl.inner_text(), gl.evaluate("e => e.outerHTML")
        hr = p.evaluate("Guide.href(GUIDE_LINKS.tamm)")
        assert hr == "intent://www.tamm.abudhabi/#Intent;scheme=https;package=abudhabi.tamm.live;S.browser_fallback_url=https%3A%2F%2Fwww.tamm.abudhabi%2F;end", hr
        close(p)
        # --- letters: explain pasted text, add its date, save with the explanation
        p.click(".tab[data-tab=ask]"); p.wait_for_timeout(200); p.evaluate("Act['read-letter']({ dataset: {} })"); p.wait_for_timeout(300)
        assert p.locator("#sheetBody [data-act=doc-pdf]").count() == 1 and "sent to the AI" in p.inner_text("#sheetBody .privacy"); shot(p, "07-letter-start")
        p.click("[data-act=doc-paste]"); p.wait_for_timeout(500); p.fill("#dText", "Dear parent, the yearly assessment is on 15/01/2027 at 10:30 am. Please bring the card.")
        p.click("[data-act=doc-explain]"); p.wait_for_timeout(700); assert "yearly assessment" in p.inner_text("#dExplain .explain") and posts[-1]["task"] == "explain_letter" and "upcoming" not in posts[-1]["context"]
        assert p.locator("#dExplain [data-act=ai-remind]").count() == 1, "bad dates dropped"; shot(p, "08-explain", True)
        p.click("#dExplain [data-act=ai-remind]"); p.wait_for_timeout(200); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(350); st = state(p)
        assert any(r["title"] == "Yearly assessment" and r["date"] == "2027-01-15" and r["time"] == "10:30" for r in st["reminders"]) and st["docs"][-1]["explain"]["summary"].startswith("The centre")
        # --- letters: photo and PDF go through the agent
        p.evaluate("Act['read-letter']({ dataset: {} })"); p.wait_for_timeout(300); p.set_input_files("#picFile", str(ROOT / "assets" / "icon-192.png")); p.wait_for_function("document.querySelector('#dText')?.value === 'Letter text read by the AI.'", timeout=12000)
        assert posts[-1].get("image", {}).get("media_type") == "image/jpeg" and p.input_value("#dText") == "Letter text read by the AI." and p.input_value("#dTitle") == "Assessment letter"; close(p)
        pdf = OUT / "sample.pdf"; pdf.write_bytes(b"%PDF-1.4\n%sample\n"); p.wait_for_timeout(350); p.set_input_files("#pdfFile", str(pdf)); p.wait_for_function("document.querySelector('#dText')?.value === 'Letter text read by the AI.'", timeout=12000)
        assert "pdf" in posts[-1] and p.input_value("#dText") == "Letter text read by the AI."; close(p)
        # --- settings: test connection, turn the agent off -> basic mode, nothing sent
        p.click(".tab[data-tab=today]"); p.click(".tab[data-tab=family]"); p.wait_for_timeout(300); p.click("[data-sub=settings]"); p.click("[data-sub=set-ai]"); p.click("#s-family [data-act=agent-settings]"); p.wait_for_timeout(500)
        assert "Connected" in p.inner_text("#agSt"); p.click("#sheetFoot .btn:has-text('Test connection')"); p.wait_for_timeout(500); assert "Connected" in p.inner_text("#agSt") and p.locator("#sheet.show").count() == 1
        shot(p, "09-agent-settings", True); p.click("#agAllow"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(600)
        assert state(p)["settings"]["aiConsent"] is False; n = len(posts); p.click(".tab[data-tab=ask]"); say(p, "plan a trip", 600)
        assert "Before the AI agent helps" in p.inner_text("#sheetTitle") and len(posts) == n; p.click("#sheetFoot .btn:has-text('Not now')"); p.wait_for_timeout(1100)
        assert len(posts) == n , "declined consent: nothing is sent"
        # --- Arabic
        p.evaluate("UI.go('today')"); p.wait_for_timeout(200); p.click(".topbar [data-act=lang-toggle]"); p.wait_for_timeout(300); p.click(".tab[data-tab=ask]"); p.wait_for_timeout(300); assert p.evaluate("document.documentElement.dir") == "rtl"; shot(p, "10-ar-ask", True)
        p.click(".tab[data-tab=today]"); p.evaluate("UI.go('benefits')"); p.wait_for_timeout(300); shot(p, "11-ar-plan", True); p.evaluate("UI.go('places')"); p.wait_for_timeout(300); shot(p, "12-ar-places", True)
        p.reload(); p.wait_for_timeout(700); assert state(p)["guides"]["ai:Priority access"]["step"] == 4, "guide progress persists"
        b.close()
finally:
    srv.terminate()
print("posts:", len(posts)); print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
sys.exit(1 if errors else 0)
