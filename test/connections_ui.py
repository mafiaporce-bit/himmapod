#!/usr/bin/env python3
"""Settings > Connections: display only (every switch stays off, nothing saved, no permission, no network), the promise,
the honest answer about WhatsApp and email in six languages with and without the AI, and that pasting and photos open.
Usage: connections_ui.py light|dark [picture folder]"""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8833
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5)
bad = []; errors = []; posts = []; online = {"v": True}
def ok(c, name): print(("  ok   " if c else "  FAIL ") + name); c or bad.append(name)
def handle(route):
    if route.request.method == "GET": return route.fulfill(status=200 if online["v"] else 503, content_type="application/json", body=json.dumps({"ok": online["v"], "service": "himma-agent", "hasKey": True, "model": "x"}))
    posts.append(route.request.post_data_json); route.fulfill(content_type="application/json", body=json.dumps({"ok": True, "message": "AI answer", "actions": [], "choices": []}))
def fresh(b, lang="en", w=390, hh=844, size=1):
    p = b.new_context(viewport={"width": w, "height": hh}).new_page(); p.on("pageerror", lambda e: errors.append(str(e)[:160])); p.route("**/api/agent", handle); p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(300)
    p.evaluate("([l,s,z])=>{State.get().settings.lang=l;Demo.load();Object.assign(State.get().settings,{lang:l,theme:s,textSize:z,aiConsent:true,nowCard:false,brief:false,liveVoice:false,speakOut:false});State.get().chat=[];State.saveNow()}", [lang, SCHEME, size]); p.reload(); p.wait_for_timeout(500); p.evaluate("()=>{Pro.hide();return Agent.health()}"); return p
def page(p): p.evaluate("UI.go('family');Easy.open('settings');Easy.open('set-conn')"); p.wait_for_timeout(250)
def say(p, s): p.evaluate("s=>{UI.go('ask');document.querySelector('#askInput').value=s;return Act.send()}", s); p.wait_for_timeout(250); return p.evaluate("State.get().chat.slice(-1)[0]||{}")
def shot(p, n): p.wait_for_timeout(350); p.screenshot(path=str(OUT / f"{SCHEME}-conn-{n}.png"), full_page=n.startswith("full"))
READ = {"en": ["Read my WhatsApp messages", "Do I have any new emails?", "Can you check my Gmail", "any new messages?", "What does my WhatsApp say", "connect my email", "Check messages", "Did anyone text me?", "Is my Gmail connected?", "Himma, please read my emails out loud."], "ar": ["اقرأ رسائل واتساب", "هل لدي بريد جديد؟", "اقرأ رسائلي", "شوف رسائلي", "هل عندي رسائل؟", "من أرسل لي رسالة؟"], "ur": ["میرے واٹس ایپ پیغامات پڑھیں", "کیا کوئی نئی ای میل ہے؟", "کیا کوئی نیا پیغام آیا ہے؟"], "hi": ["मेरे व्हाट्सएप संदेश पढ़ो", "क्या कोई नया ईमेल है?", "क्या कोई नया मैसेज आया है?"], "tl": ["Basahin ang WhatsApp ko", "May bagong email ba ako?", "Pakibasa ang WhatsApp ko"], "ml": ["എന്റെ വാട്സ്ആപ്പ് സന്ദേശങ്ങൾ വായിക്കൂ", "പുതിയ ഇമെയിൽ ഉണ്ടോ?", "വാട്സാപ്പ് വായിക്കൂ"]}
NOT = ["Send a WhatsApp to my mum", "Write an email to the school", "Remind me to read my email tomorrow", "Where is the parking at Marina Mall?", "Read this letter for me", "Send a message to Ahmed", "What is on today?",
  "WhatsApp my mum and see if she is coming", "Tell my mum on WhatsApp what time we arrive", "ابعث واتساب لأمي وقل هل ستأتي", "माँ को व्हाट्सएप करो कि क्या लाना है", "I-WhatsApp mo si nanay kung darating siya", "Padalhan ng email ang school, may meeting",
  "Your appointment is confirmed for 5 January at 9:00. Check your email for details.", "Read this message: therapy is moved to Monday 5 pm, see WhatsApp for the map", "What does this email mean?", "I pasted an email, what do I need to bring?", "I got an email from the school",
  "my chest hurts, check my messages", "I fell down, get my messages open", "What is the email of the Zayed Authority?", "Find the email address of CDA Dubai", "What is the WhatsApp number of the clinic?", "How do I open WhatsApp?", "Help me with an email to get the card", "Prepare an email to the clinic to get a report", "Add check my email to my plan at 5 pm", "show me my chats with Himma", "کیا وہ واٹس ایپ استعمال کر سکتا ہے؟", "yes", "no"]
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch(); p = fresh(b); p.evaluate("UI.go('family');Easy.open('settings')"); ok(p.locator("[data-sub=set-conn]").count() == 1, "a line in Settings"); shot(p, "settings"); p.click("[data-sub=set-conn]"); p.wait_for_timeout(250)
    ok(p.locator(".cncard").count() == 3 and "Always your choice." in p.inner_text(".cnok"), "three cards and the promise"); shot(p, "page"); n = len(posts); p.evaluate("State.saveNow()"); before = p.evaluate("localStorage.getItem('himma.v1')"); reqs = []; p.on("request", lambda r: reqs.append(r.url))
    p.evaluate("()=>{window.__ask=0;for(const [o,k] of [[Notification,'requestPermission'],[navigator.mediaDevices||{},'getUserMedia']])if(o)o[k]=()=>{window.__ask++;return Promise.resolve('denied')}}")
    for i in range(3):
        s = p.locator(".cncard .toggle").nth(i); s.scroll_into_view_if_needed(); s.click(force=True); p.wait_for_timeout(120); ok(s.get_attribute("aria-checked") == "false" and "on" not in s.get_attribute("class").split() and "coming soon" in p.inner_text("#toast").lower(), f"switch {i+1} stays off and says so"); s.focus(); p.keyboard.press("Space"); ok(s.get_attribute("aria-checked") == "false", f"switch {i+1} stays off with the keyboard")
    p.evaluate("State.saveNow()"); ok(p.evaluate("localStorage.getItem('himma.v1')") == before and len(posts) == n and not reqs and p.evaluate("__ask") == 0, f"nothing saved, asked or sent {reqs[:2]}")
    p.locator(".cncard summary").nth(1).click(); ok(p.locator(".cncard li:visible").count() == 3 and "Old chats" in p.inner_text(".cncard:nth-of-type(2)"), "how it will work"); shot(p, "open"); html = p.inner_html("#s-family"); ok("<img" not in html.split("cnok")[1], "own icons only")
    p.evaluate("history.back()"); p.wait_for_timeout(250); ok(p.evaluate("Easy.sub") == "settings", "Back goes to Settings")
    for l, L in READ.items():
        q = fresh(b, l, 360, 740)
        for s in L:
            n = len(posts); m = say(q, s); nothing, now = q.evaluate("[t('cnAm')+t('cnAe'),t('cnNow')]"); ok(m.get("role") == "bot" and now in m["text"] and m.get("go") == "read-letter" and len(posts) == n and q.evaluate("document.body.classList.contains('hm-chat')"), f"{l}: {s}")
        page(q); miss = q.evaluate("l=>Object.keys(STR.en).filter(k=>/^cn[A-Z]/.test(k)&&!STR[l][k])", l); f = q.evaluate("()=>{document.querySelectorAll('.cncard details').forEach(d=>d.open=true);const W=innerWidth;return [...document.querySelectorAll('.cncard *,.cnok *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)}).map(e=>e.className||e.tagName).concat(document.documentElement.scrollWidth>W+1?['wide']:[])}"); ok(not miss and not f, f"{l}: texts and width {miss}{f[:3]}"); shot(q, "full-" + l); q.context.close()
    for s in NOT: ok(not p.evaluate("s=>Conn.asks(s)", s), "not for this answer: " + s)
    p.evaluate("State.get().chat=[];State.save()"); say(p, "Read my WhatsApp messages"); shot(p, "answer"); p.click("#chat [data-act=read-letter]"); p.wait_for_timeout(350); acts = p.locator("#sheetBody [data-act]:visible").evaluate_all("l=>l.map(x=>x.dataset.act)"); ok("doc-paste" in acts and "doc-cam" in acts, "the button opens paste and photo"); p.click("#sheetBody [data-act=doc-paste]"); p.wait_for_timeout(600); p.fill("#dText", "Please come on 10/01/2030 at 9:00 am."); p.wait_for_timeout(900); ok("2030" in p.inner_text("#dDates"), "a pasted message works"); p.evaluate("UI.closeSheet()")
    p.wait_for_timeout(400); m = say(p, "WhatsApp my mum and see if she is coming"); ok("can’t read" not in m["text"] and "Mariam" in json.dumps(m), "a WhatsApp message to mum is still written"); p.evaluate("Act['chat-clear']()"); p.wait_for_timeout(300); p.evaluate("()=>{if(UI.sheetOpen)UI.closeSheet();Msg.cur=null;State.get().chat=[];State.save()}"); p.wait_for_timeout(400)
    p.evaluate("()=>{const o=Sched.on(addDays(todayKey(),1)).concat(Sched.on(addDays(todayKey(),2))).find(x=>x.r.kind!=='medicine')||Sched.on(todayKey()).find(x=>x.r.kind!=='medicine');const m=Mission.new('goal','x','x');m.status='waiting';m.cur={say:'',calls:[{name:'stop_reminder',input:{occ:o.occ,why:'w'}}]};Mission.open(m.id)}"); p.wait_for_timeout(400); p.evaluate("()=>{document.querySelector('#askInput').value='check my email';return Act.send()}"); p.wait_for_timeout(200); ok(p.evaluate("Task.waits()&&Himma.front&&!State.get().chat.length"), "a waiting question of a task stays open"); p.evaluate("Mission.stop(Task.id)")
    n = len(posts); say(p, "What can we do on Friday?"); ok(len(posts) == n + 1 and "WhatsApp" not in json.dumps(posts[-1].get("history")), "other questions still go to the AI")
    online["v"] = False; q = fresh(b); m = say(q, "check my email"); ok("coming soon" in m["text"], "the same answer without the AI"); m = say(q, "could you maybe read the WhatsApp from Ahmed for us"); ok("coming soon" in m["text"], "a freer sentence without the AI"); q.context.close(); online["v"] = True
    q = fresh(b, "en", 320, 568, 3); page(q); ok(q.evaluate("document.documentElement.scrollWidth<=321"), "small phone, big letters"); shot(q, "small"); q.context.close(); ok(not errors, f"no page errors {errors[:3]}")
finally: srv.kill()
print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
