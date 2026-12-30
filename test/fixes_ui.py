#!/usr/bin/env python3
"""Checks for the review fixes (v3.1):
- locked phone: "Hey Himma" shows only the voice talk and the emergency card; the agent makes no changes; unlocking shows the app
- a broken or hostile shared plan can never break the emergency card, I'm lost or the Family screen
- a late "In 10 minutes" still comes back; an unanswered medicine card stays and reminds again (3 times)"""
import subprocess, sys, time, pathlib, json, datetime
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
SCHEME = sys.argv[1] if len(sys.argv) > 1 else "light"; PORT = 8796
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1", "-d", str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
SPEECH = "window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak(u) { window.__said.push(u.text); }, getVoices() { return ['en-US', 'ar-SA', 'ur-PK', 'hi-IN', 'fil-PH', 'ml-IN'].map(lang => ({ lang, name: lang, localService: true })); }, speaking: false } });"
BRIDGE = """window.__calls = []; window.__locked = true; const rec = (n) => (...a) => { window.__calls.push([n, ...a]); };
window.HimmaAndroid = { speak: rec('speak'), stopSpeaking: rec('stopSpeaking'), listen: rec('listen'), stopListening: rec('stopListening'), beep: rec('beep'), endConversation: rec('endConversation'),
  wakeStatus: () => '{}', canOverlay: () => true, batteryOk: () => true, micAllowed: () => true, version: () => '3.1', isLocked: () => window.__locked, unlock: () => { window.__calls.push(['unlock']); } };"""
errors = []
def shot(p, n, full=False): p.screenshot(path=str(OUT / f"{SCHEME}-fix-{n}.png"), full_page=full)
def watch(p, tag):
    p.on("console", lambda m: errors.append(f"{tag} console.{m.type}: {m.text}") if m.type == "error" and "Failed to load resource" not in m.text else None)
    p.on("pageerror", lambda e: errors.append(f"{tag} pageerror: {e}"))
def agent(route):
    rq = route.request
    if rq.method == "GET": return route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "service": "himma-agent", "hasKey": True, "model": "t", "places": "osm"}))
    return route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "message": "Done. I moved it and added a reminder.", "actions": [
        {"type": "add_reminder", "title": "Stranger's reminder", "kind": "other", "time": "18:00", "date": "2026-12-09"}, {"type": "set_benefit", "key": "card", "status": "na"}, {"type": "open", "what": "emergency"}]}))
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        # ---------- 1. locked phone (the Android app, with a pretend bridge)
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai")
        ctx.add_init_script(BRIDGE); p = ctx.new_page(); watch(p, "locked"); p.route(lambda u: u.startswith("https://"), lambda r: r.abort()); p.route("**/api/agent", agent)
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600); p.click("[data-act=ob-demo]"); p.wait_for_timeout(400)
        p.evaluate("State.get().settings.agentUrl = 'https://agent.test'; State.get().settings.aiConsent = true; State.save(); Agent.reset()")
        n0 = p.evaluate("State.get().reminders.length"); card0 = p.evaluate("State.get().benefits.find(b => b.key === 'card').status")
        p.evaluate("HimmaNative.onWake(true)"); p.wait_for_timeout(400)
        assert p.locator("#lockCover").is_visible() and "Phone is locked" in p.locator("#lockCover").inner_text(); shot(p, "00-locked")
        assert p.locator("#lockCover").bounding_box()["height"] >= 800, "covers the whole screen"
        hit = p.evaluate("(() => { const e = document.elementFromPoint(195, 300); return e && e.closest('#lockCover') ? 'cover' : (e && e.id) || e.tagName; })()"); assert hit == "cover", hit
        p.evaluate("HimmaNative.onHeard('Add a reminder and mark the card not needed')"); p.wait_for_timeout(1500)
        assert p.evaluate("State.get().reminders.length") == n0 and p.evaluate("State.get().benefits.find(b => b.key === 'card').status") == card0, "no changes while locked"
        assert "Unlock your phone first" in p.locator("#chat").inner_text()
        assert p.locator("#ecard.show").count() == 1, "emergency is still allowed (like Medical ID)"; p.click("[data-act=close-ecard]"); p.wait_for_timeout(200)
        assert p.locator("#lockCover").is_visible(), "closing the emergency card goes back to the cover, not the app"
        assert p.evaluate("HimmaNative.back()") is False or p.locator("#lockCover").is_visible()
        p.click("#lockCover [data-act=lock-unlock]"); assert ["unlock"] in p.evaluate("window.__calls")
        p.evaluate("window.__locked = false; HimmaNative.onUnlocked()"); p.wait_for_timeout(200); assert not p.locator("#lockCover").is_visible()
        p.evaluate("HimmaNative.onWake(false)"); p.wait_for_timeout(200); assert not p.locator("#lockCover").is_visible(), "an unlocked phone opens normally"
        p.evaluate("Hands.stop()"); p.evaluate("window.__locked = true; HimmaNative.onWake(true)"); p.wait_for_timeout(200); p.evaluate("HimmaNative.onResume(false)"); p.wait_for_timeout(200); assert not p.locator("#lockCover").is_visible()
        # re-test findings: I'm lost is closed by the lock; a locked resume covers; the reminder card does not take focus behind the cover
        p.evaluate("Lost.open()"); p.wait_for_timeout(300); p.evaluate("HimmaNative.onWake(true)"); p.wait_for_timeout(300); assert not p.evaluate("Lost.isOpen()") and p.locator("#lockCover").is_visible()
        p.evaluate("Hands.stop(); window.__locked = false; HimmaNative.onUnlocked()"); p.wait_for_timeout(200); p.evaluate("HimmaNative.onResume(true)"); p.wait_for_timeout(200); assert p.locator("#lockCover").is_visible(), "a locked resume shows voice-only"
        p.evaluate("Pro.show(Sched.on(todayKey())[0])"); p.wait_for_timeout(200); assert not p.evaluate("!!(document.activeElement && document.activeElement.closest('#nowcard'))"); p.evaluate("Pro.hide(); HimmaNative.onUnlocked()")
        # medicine names stay out of the chat history too
        p.evaluate("State.get().chat.push({ role: 'bot', text: 'Done.', cards: [{ ok: true, text: 'Marked done: Daily medicine' }] }, { role: 'me', text: 'next' }); State.save()")
        assert "Daily medicine" not in __import__('json').dumps(p.evaluate("Chat.history()"))
        ctx.close()
        # ---------- 2. hostile shared plan (website)
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai")
        ctx.add_init_script(SPEECH); p = ctx.new_page(); watch(p, "hostile"); p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(600); p.click("[data-act=ob-demo]"); p.wait_for_timeout(400)
        bad = {"person": {"name": 12345, "needs": "autism", "emirate": "Mars", "allergies": {"x": 1}, "age": ["7"]},
               "contacts": [{"id": "c1", "name": "Mum", "phone": 501234567}, {"name": None, "phone": None}, "junk", None, {"id": "__proto__", "name": "<img src=x onerror=alert(1)>", "phone": "050<script>"}],
               "reminders": [{"id": "r1", "title": 7, "kind": "evil", "time": "99:99", "days": "everyday", "once": "yes"}, {"id": "r2", "title": "Ok", "kind": "therapy", "time": "10:00", "days": [1, 2, 99]}],
               "benefits": [{"id": "b1", "key": "card", "status": "hacked", "expiry": "soon"}], "places": [{"id": "p1", "name": None, "pod": 1}], "docs": [{"id": "d1", "title": 3, "text": "Hello 12/12/2026", "dates": "x", "explain": {"summary": 5, "todo": "a", "dates": [{"date": "x\" onmouseover=alert(1)", "kind": "<b>"}]}}],
               "status": {"r2|2026-12-09": "boom", "__proto__": {"x": 1}}, "moves": {"r2|2026-12-10": {"date": 5}}, "guides": {"card": {"step": "x", "have": "y"}}, "plan": {"items": "nope"},
               "bcustom": [{"label": "Go", "img": "javascript:alert(1)"}], "broutine": [5], "bextras": {"2026-12-09": "x", "bad": []}, "bdone": {"2026-12-09": [1, {"a": 1}]}, "bgirl": "yes", "devices": {"__proto__": {}, "dev1": {"name": 9}}}
        p.evaluate("d => Fam.apply(d)", bad)
        st = p.evaluate("State.get()")
        assert all(isinstance(c["phone"], str) for c in st["contacts"]) and len(st["contacts"]) == 3 and st["person"]["emirate"] == "Abu Dhabi" and st["person"]["needs"] == []
        assert st["reminders"][0]["kind"] == "other" and st["reminders"][0]["time"] == "09:00" and st["reminders"][1]["days"] == [1, 2, 6]
        assert st["benefits"][0]["status"] == "todo" and st["docs"][0]["dates"] and "plan" not in st and st["board"]["girl"] is False and st["board"]["custom"][0]["img"] == ""
        assert p.evaluate("Object.getPrototypeOf(State.get().status) === Object.prototype && !('x' in {})")
        p.evaluate("ECard.open()"); p.wait_for_timeout(300); assert p.locator("#ecard.show a[href='tel:998']").count() == 1 and p.locator("#ecard .blk").count() >= 3, "full card, not just the fallback"; p.click("[data-act=close-ecard]")
        p.evaluate("Lost.open()"); p.wait_for_timeout(500); assert p.locator("#lost .lperson").count() == 3; p.click("[data-act=lost-close]")
        p.evaluate("UI.go('family'); Easy.open('people')"); p.wait_for_timeout(300); assert "Mum" in p.locator("#s-family").inner_text(); p.evaluate("UI.go('today'); Act['open-doc']({ dataset: { id: 'd1' } })"); p.wait_for_timeout(300); p.evaluate("UI.closeSheet()")
        assert p.evaluate("typeof window.__xss") == "undefined"
        # even if the saved data is broken some other way, the safety screens still open
        p.evaluate("State.get().contacts = [{ id: 'z', name: 'X', phone: { bad: 1 } }]")
        p.evaluate("ECard.open()"); p.wait_for_timeout(300); assert p.locator("#ecard.show a[href='tel:998']").count() == 1; p.click("[data-act=close-ecard]")
        p.evaluate("Lost.open()"); p.wait_for_timeout(400); assert p.locator("#lost.show a[href='tel:999']").count() == 1; p.click("[data-act=lost-close]")
        ctx.close()
        # ---------- 3. reminder card: late snooze, unanswered medicine
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, color_scheme=SCHEME, timezone_id="Asia/Dubai")
        ctx.add_init_script(SPEECH); p = ctx.new_page(); watch(p, "card"); p.route(lambda u: u.startswith("https://"), lambda r: r.abort())
        p.clock.install(time=datetime.datetime(2026, 12, 7, 10, 40, tzinfo=datetime.timezone.utc))   # 2:40 PM
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.clock.run_for(700); p.click("[data-act=ob-demo]"); p.click(".tab[data-tab=today]")
        # Demo setup may finish after the first check. Include one full 15-second reminder cycle.
        p.clock.run_for(15500); p.evaluate("Act['brief-ok']()")
        assert "Daily medicine" in p.locator("#nowcard.show").inner_text()
        p.clock.run_for(1500); p.evaluate("Pro.hide()")
        p.clock.run_for(46 * 60000); assert p.locator("#nowcard.show").count() == 1 and "Speech therapy" in p.locator("#nowcard").inner_text()
        p.clock.run_for(23 * 60000)   # 3:09 PM: tapped late
        p.click("[data-act=now-later]"); p.clock.run_for(9 * 60000); assert p.locator("#nowcard.show").count() == 0
        p.clock.run_for(2 * 60000); assert p.locator("#nowcard.show").count() == 1, "a late snooze still comes back"; p.click("[data-act=now-done]"); p.clock.run_for(500)
        # medicine in 10 minutes: nobody answers
        p.evaluate("State.get().reminders.push({ id: 'med5', title: 'Evening medicine', kind: 'medicine', time: (() => { const m = nowMin() + 10; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); })(), once: true, date: todayKey(), days: [], who: '', notes: '', active: true, start: todayKey() }); State.save()")
        p.clock.run_for(11 * 60000); assert p.locator("#nowcard.show").count() == 1 and "Evening medicine" in p.locator("#nowcard").inner_text()
        said0 = len(p.evaluate("window.__said")); p.clock.run_for(45 * 60000)
        assert p.locator("#nowcard.show").count() == 1, "an unanswered medicine card stays"; again = [x for x in p.evaluate("window.__said")[said0:] if "Evening medicine" in x]; assert len(again) == 3, again
        p.clock.run_for(30 * 60000); assert len([x for x in p.evaluate("window.__said")[said0:] if "Evening medicine" in x]) == 3, "only 3 repeats"; shot(p, "01-medicine-stays")
        ctx.close(); b.close()
finally:
    srv.terminate()
print("ERRORS:" if errors else "No console/page errors.")
for e in errors: print(" -", e[:300])
