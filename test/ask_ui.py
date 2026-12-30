#!/usr/bin/env python3
"""The Ask page as it is today: first page, tasks, typing, consent, reply sound, phone Back, locked phone, looks, light and dark, six languages.
   (It replaces test/old/greeting_ui.py and himma_ui.py, which check buttons that are gone.)  python3 test/ask_ui.py [light|dark]"""
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8863; bad = []; errors = []; posts = []
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5)
def ok(v, name): print("  ok  " if v else "  FAIL", name, flush=True); v or bad.append(name)
def handle(r):
    if r.request.method == "GET": return r.fulfill(status=200, content_type="application/json", body='{"ok":true,"service":"himma-agent","hasKey":true,"model":"x","places":"osm"}')
    posts.append(r.request.post_data_json); r.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "message": "Your visit is on Sunday.", "actions": [], "questions": [], "choices": []}))
FAKE = "window.voices=[];window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};Object.defineProperty(window,'speechSynthesis',{value:{speak:u=>{voices.push(u);setTimeout(()=>u.onstart&&u.onstart(),20)},cancel(){},pause(){},resume(){},getVoices:()=>[{lang:'en-US',name:'x',localService:true},{lang:'ar-SA',name:'y',localService:true}],addEventListener(){},removeEventListener(){}}});"
def fresh(b, w=390, h=844, lang="en", size=1, consent=False, look="", phone=False):
    p = b.new_context(viewport={"width": w, "height": h}, has_touch=True).new_page(); p.set_default_timeout(8000); p.on("pageerror", lambda e: errors.append(str(e)[:200])); p.add_init_script(FAKE)
    p.route("https://**", lambda r: r.abort()); p.route("**/api/agent", handle); p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(300)
    p.evaluate("([l,s,z,c,k])=>{Demo.load();Object.assign(State.get().settings,{lang:l,theme:s,textSize:z,aiConsent:c,look:k,nowCard:false,brief:false,checkin:false,liveVoice:false,speakOut:false});State.get().chat=[];State.saveNow()}", [lang, SCHEME, size, consent, look]); p.reload(); p.wait_for_timeout(500); p.evaluate("Pro.hide();UI.go('ask');0"); p.wait_for_timeout(500); return p
def send(p, text): p.evaluate("Act['hm-type']()"); p.fill("#askInput", text); p.click("#composer [data-act=send]"); p.wait_for_timeout(500)
WIDE = "()=>{const W=innerWidth,o=[];document.querySelectorAll('#hmAgent button,.tabbar .tab,#sheet.show button').forEach(e=>{const r=e.getBoundingClientRect();if(e.getClientRects().length&&r.width&&(r.right>W+1||r.left<-1))o.push(e.className||e.dataset.act);if(e.getClientRects().length&&!(e.getAttribute('aria-label')||e.innerText.trim()))o.push('no name')});return document.documentElement.scrollWidth>W+1?['page',...o]:o}"
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); print("first page"); p = fresh(b)
    ok(p.inner_text("#hmAgent h1") == "Give me a task.", "Give me a task"); ok(p.evaluate("[...document.querySelectorAll('.tabbar [role=tab]')].map(e=>e.dataset.tab)") == ["today", "community", "ask", "services", "family"], "five tabs")
    ok((max(map(int, __import__("re").findall(r"\d+", p.evaluate("getComputedStyle(document.querySelector('#hmAgent h1')).color"))[:3])) < 100) == (SCHEME == "light"), "dark words on the light sky"); ok(p.evaluate("(()=>{const x=document.createElement('canvas').getContext('2d'),P=c=>{x.fillStyle=c;x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data]},a=P(document.querySelector('meta[name=theme-color]').content),b=P(document.documentElement.dataset.theme==='light'?getComputedStyle(document.documentElement).getPropertyValue('--mo1').trim():'#07132F');return Math.max(...a.map((v,i)=>Math.abs(v-b[i])))})()") <= 8, "the phone's bar has the colour of the sky")
    r = p.evaluate("['#lookBtn','#readBtn'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.left,r.right,r.top,r.bottom]})"); ok(r[0][1] <= r[1][0] and abs((r[0][2] + r[0][3]) - (r[1][2] + r[1][3])) < 3, "the character and the speaker button do not touch")
    print("a hello stays on the phone"); send(p, "Hi, how are you?"); p.wait_for_timeout(300); ok(not posts and not p.evaluate("State.get().chat.length"), "nothing is sent for a hello")
    print("typing, consent, answer"); p = fresh(b); send(p, "Which visits are coming up next week?"); ok(not posts and p.locator("#sheet.show").count() == 1 and "AI" in p.inner_text("#sheetTitle"), "asks before the first AI call"); p.click("#sheetFoot .btn.primary"); p.wait_for_timeout(900)
    ok(len(posts) == 1 and posts[0]["task"] == "chat" and "+971" not in json.dumps(posts) and "Peanuts" not in json.dumps(posts), "one call, no phone number, no medical detail"); ok("on Sunday" in p.inner_text("#chat .msg.bot"), "the answer is there")
    L = p.locator("#chat [data-act=msg-speak]").last; ok(not p.evaluate("voices.length"), "a typed question stays quiet"); L.click(); p.wait_for_timeout(200); ok(p.evaluate("voices.length") == 1 and "Stop" in (L.get_attribute("aria-label") or L.inner_text()), "Listen reads it"); L.click(); p.wait_for_timeout(150); ok(not p.evaluate("Speech.speaking"), "Stop stops")
    p.evaluate("Act['hm-type']()"); p.fill("#askInput", "An unfinished question"); p.evaluate("UI.go('today');UI.go('ask');Act['hm-type']()"); ok(p.input_value("#askInput") == "An unfinished question", "words are kept")
    p = fresh(b); send(p, "plan a trip"); p.click("#sheetFoot .btn:has-text('Not now')"); p.wait_for_timeout(1000); ok(p.locator("#hmAgent h1").is_visible() and p.inner_text("#hmAgent h1") == "Give me a task." and p.locator("#bigMic").is_visible(), "Not now: the first page, never an empty one")
    print("the speaker button: her voice off"); p = fresh(b, consent=True); p.click("#readBtn"); p.wait_for_timeout(200); ok(p.evaluate("State.get().settings.quiet") is True, "off"); p.reload(); p.wait_for_timeout(500); ok(p.evaluate("Quiet.on") is False and p.get_attribute("#readBtn", "aria-checked") == "true", "a new visit starts with her voice on")
    print("tasks and Back"); p = fresh(b); p.click(".gtsee"); ok(p.locator("#gtView .gtopt").count() == 3, "three tasks"); p.evaluate("history.back()"); p.wait_for_timeout(300); ok(p.inner_text("#hmAgent h1") == "Give me a task." and p.evaluate("UI.tab") == "ask", "Back stays in the app")
    print("the looks"); p.click("#lookBtn"); p.wait_for_timeout(400); ok(p.locator("#sheet.show [data-act=look-set]").count() == 7, "seven looks")
    p.click("[data-act=look-set][data-k=falcon]"); p.wait_for_timeout(900); ok(p.evaluate("State.get().settings.look") == "falcon" and p.locator(".tabbar .askstar.own").count() == 1, "falcon, on the page and on the bottom button"); p.reload(); p.wait_for_timeout(800); ok(p.evaluate("Look.key") == "falcon", "kept after closing")
    for k in ["moon", "flower", "falcon", "coffee", "pearl", "palm"]:
        q = fresh(b, look=k); q.wait_for_timeout(1500); n = q.evaluate("(()=>{const c=document.querySelector('#hmAgent canvas.hm-orb'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>120)n++;return n/(d.length/16)})()"); ok(n > .08, f"{k} is drawn ({n:.2f})"); q.context.close()
    q = fresh(b); q.evaluate("State.get().settings.look='dragon';State.saveNow();UI.render()"); ok(q.evaluate("Look.key") in ("star", ""), "an unknown look is the star"); q.context.close()
    print("six languages, 320 px, the largest letters")
    for l in ["en", "ar", "ur", "hi", "tl", "ml"]:
        q = fresh(b, 320, 640, l, 3); w = q.evaluate(WIDE); q.click(".gtsee"); q.wait_for_timeout(250); w += q.evaluate(WIDE); q.evaluate("Look.open()"); q.wait_for_timeout(350); w += q.evaluate(WIDE); t = q.inner_text("#sheet"); ok(not w and "lk" not in t, f"{l} {w[:4]}"); q.context.close()
    q = fresh(b, 1280, 800); ok(not q.evaluate(WIDE), "computer"); q.screenshot(path=str((ROOT / "test" / "shots")) + f"/{SCHEME}-ask-pc.png") if (ROOT / "test" / "shots").exists() else None
    ok(not errors, f"no page errors {errors[:2]}")
finally: srv.terminate()
print("ALL OK []" if not bad else f"FAILED {bad}"); sys.exit(bool(bad))
