#!/usr/bin/env python3
"""Real apps, my calendar and WhatsApp right away (src/openapps.js), with a pretend window.HimmaAndroid. No real app, calendar or WhatsApp is used.
usage: openapps_ui.py [dark|light] [port] [folder for pictures]"""
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; THEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 9120
OUT = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True); bad = []; errors = []
def ok(c, what): print(("ok   " if c else "FAIL ") + what); c or bad.append(what)
FAKE = """window.__calls=[];window.__have=['tamm'];window.__cal='ask';window.__grant=true;const rec=n=>(...a)=>{window.__calls.push([n,...a])};
document.addEventListener('DOMContentLoaded',()=>{Recorded.find=()=>null});
const D=(n)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
window.HimmaAndroid={speak:rec('speak'),stopSpeaking:rec('stopSpeaking'),listen:rec('listen'),stopListening:rec('stopListening'),beep:rec('beep'),endConversation:rec('endConversation'),wakeStatus:()=>'{}',canOverlay:()=>false,batteryOk:()=>true,micAllowed:()=>true,version:()=>'3.0',isLocked:()=>false,
 openApp:(id,u)=>{window.__calls.push(['openApp',id,u]);return window.__have.includes(id)?'app':'none'},hasApp:id=>window.__have.includes(id),getApp:id=>{window.__calls.push(['getApp',id]);return true},appSettings:rec('appSettings'),
 calState:()=>window.__cal,askCalendar:()=>{window.__calls.push(['askCalendar']);setTimeout(()=>{if(window.__grant)window.__cal='ok';HimmaNative.onCalendar(window.__grant)},50)},
 calRead:n=>{window.__calls.push(['calRead',n]);return JSON.stringify([{d:D(0),s:'00:00',ed:D(0),e:'23:59',a:true,f:false,t:'Sample holiday'},{d:D(0),s:'22:30',ed:D(0),e:'23:30',a:false,f:false,t:'Secret dinner <b>x</b>'},{d:D(1),s:'10:00',ed:D(1),e:'12:00',a:false,f:false,t:'Secret meeting'},{d:D(1),s:'15:00',ed:D(1),e:'16:00',a:false,f:true,t:'Secret maybe'},{d:'bad',s:1}])}};"""
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5)
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch()
    def page(app=True, w=360, hh=760, size=1, em="Abu Dhabi", extra=None, mobile=True, contrast=False):
        c = b.new_context(viewport={"width": w, "height": hh}, device_scale_factor=2 if w < 900 else 1, is_mobile=mobile, has_touch=mobile, timezone_id="Asia/Dubai"); app and c.add_init_script(FAKE); p = c.new_page()
        p.on("pageerror", lambda e: errors.append(str(e)[:300])); c.route(lambda u: u.startswith("https://"), lambda r: r.fulfill(body="pretend")); p.route("**/api/**", lambda r: r.abort())
        p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(400)
        p.evaluate("([s,t,e,x,k])=>{Demo.load();Object.assign(State.get().settings,{lang:'en',theme:t,nowCard:false,brief:false,aiConsent:true,textSize:s,contrast:k});State.get().person.emirate=e;State.get().chat=[];State.get().contacts=[{id:'c1',name:'Sara',relation:'Mother',phone:'0500000001'},{id:'c2',name:'Sami',relation:'Father',phone:''}];Object.assign(State.get().settings,x||{});State.saveNow()}", [size, THEME, em, extra, contrast]); p.reload(); p.wait_for_timeout(900); p.evaluate("Pro.hide()"); return p
    shot = lambda p, n: (p.wait_for_timeout(350), p.screenshot(path=str(OUT / f"{THEME}-{n}.png")))
    calls = lambda p, n: [x for x in p.evaluate("__calls") if x[0] == n]
    wide = lambda p: p.evaluate("()=>{const W=innerWidth;return [...document.querySelectorAll(UI.sheetOpen?'#sheet *':'#app *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)&&!e.closest('svg,.scsvg,#sky,.tabbar,#toast')}).map(e=>e.className+' '+e.tagName).slice(0,5)}")
    box = lambda p: p.locator("#sheetBody").inner_text()
    away = lambda p: (p.evaluate("HimmaNative.onResume(false)"), p.wait_for_timeout(150))

    # A) the guide of the card in TAMM
    p = page(); p.evaluate("UI.go('benefits');Guide.open(Guide.build('card'),2)"); ok("Open TAMM" in box(p) and "I will open TAMM" in box(p) and p.locator(".oaw").count() == 0, "step 2: one question, one button"); shot(p, "step-open")
    p.evaluate("Guide.open(Guide.build('card'),3)"); ok(p.locator(".oaw b").inner_text() == "People of Determination card", "step 3: the words to search for come from the step"); shot(p, "step-search")
    p.locator("#sheetBody [data-act=oa-go]").tap(); ok(calls(p, "openApp")[-1][1] == "tamm", "the real app is asked for"); away(p)
    ok("Welcome back" in box(p) and "Did you do it?" in box(p) and p.locator("#sheetFoot").is_hidden(), "back: the same step with the question"); shot(p, "step-back")
    p.locator("[data-act=oa-not]").tap(); ok("Open TAMM" in box(p) and "Step 3" in box(p), "not yet: the step again"); p.locator("#sheetBody [data-act=oa-go]").tap(); away(p); p.locator("[data-act=oa-yes]").tap(); ok("Step 4" in box(p), "yes: the next step")
    p.evaluate("Guide.open(Guide.build('card'),3)"); p.locator("#sheetBody [data-act=oa-go]").tap(); away(p); p.locator("[data-act=oa-help]").tap(); p.wait_for_timeout(1200); c = p.evaluate("State.get().chat"); ok(p.evaluate("UI.tab") == "ask" and c[0]["text"].startswith("How do I do this step") and "Zayed Authority" in c[-1]["text"], "I need help: the chat with that question, an answer also without the AI"); shot(p, "help-chat")
    p.evaluate("__have=[];UI.go('benefits');Guide.open(Guide.build('card'),3)"); p.locator("#sheetBody [data-act=oa-go]").tap(); ok("You don’t have the TAMM app" in box(p), "not on the phone: get it or use the website"); shot(p, "no-app")
    ok(p.evaluate("HimmaNative.back()") and "Step 3" in box(p), "Back: the step again"); p.locator("#sheetBody [data-act=oa-go]").tap(); p.locator("[data-act=oa-get]").tap(); ok(calls(p, "getApp") and "Step 3" in box(p), "Get the app: the store, then the step")
    ok(p.evaluate("HimmaNative.back()") and not p.evaluate("UI.sheetOpen"), "Back again: the guide closes")
    res = p.evaluate("""()=>{const out=[];for(const k in GUIDES)for(const em in GUIDES[k]){const g=Guide.build(k,null,em);g.steps.forEach((s,i)=>{if(!s.link)return;Guide.open(g,i+1);const b=[...document.querySelectorAll('.oabox .btn')].map(x=>x.textContent),q=document.querySelector('.oaq');out.push([k,em,i+1,document.querySelector('.oaw b')?.textContent||'',b.join(' + '),q?q.textContent:'NONE'])})}return out}"""); [print("    ", r) for r in res]; ok(all(r[4] and r[5] != "NONE" for r in res), f"every step with a link ({len(res)}) has a question and a button")
    res = p.evaluate("()=>OFFERS.filter(o=>o.url).map(o=>{Offers.open(o.id);const a=document.querySelector('.ofurl').textContent;let b='guide';Offers.help(o.id,o.card===false?1:2);if(document.querySelector('.ofhelp')||document.querySelector('.oabox'))b=[...document.querySelectorAll('.oabox .btn')].map(x=>x.textContent).join('+');return [o.id,a,b]})"); [print("    ", r) for r in res if r[1] != "Open website" or r[2] != "Open website"]; ok(all(r[1] in ("Open website", "Open TAMM") for r in res), f"offers ({len(res)})")
    p.evaluate("Offers.open('darb')"); shot(p, "offer"); p.evaluate("Offers.help('darb',2)"); shot(p, "offer-help"); p.evaluate("UI.closeSheet()")
    # B) the calendar
    p.evaluate("UI.go('family');Easy.open('settings')"); shot(p, "settings"); p.locator("[data-sub=set-more]").tap(); shot(p, "more"); ok(p.locator("[data-act=oa-cal]").get_attribute("aria-checked") == "false", "the calendar is off at first"); p.locator("[data-act=oa-cal]").tap(); shot(p, "cal-ask"); ok(not calls(p, "calRead") and not calls(p, "askCalendar"), "nothing is read or asked before the yes")
    p.evaluate("__grant=false"); p.locator("[data-act=oa-cal-yes]").tap(); p.wait_for_timeout(300); ok(p.locator("[data-act=oa-cal]").get_attribute("aria-checked") == "false" and p.locator("[data-act=oa-set]").is_visible(), "refused: a kind answer, the switch stays off"); shot(p, "cal-refused")
    p.evaluate("__grant=true"); p.locator("[data-act=oa-cal]").tap(); p.locator("[data-act=oa-cal-yes]").tap(); p.wait_for_timeout(300); ok(p.locator("[data-act=oa-cal]").get_attribute("aria-checked") == "true", "allowed: on")
    ok(p.evaluate("HimmaNative.back()") and p.evaluate("Easy.sub") == "settings", "Back: settings")
    p.evaluate("UI.go('today')"); shot(p, "today"); ok(p.locator(".oacal").count() >= 1 and p.locator(".oacal b").count() == 0, "Today: quiet lines, names are escaped")
    r = p.evaluate("async()=>{const m={id:'x',log:[],steps:[],trail:[],changes:0,mode:'goal'};const k=addDays(todayKey(),1);return {ctx:Agent.context(),lite:Agent.context('lite'),s:JSON.parse(await Mission.exec(m,{name:'get_schedule',input:{days:7}})),f:JSON.parse(await Mission.exec(m,{name:'find_free_time',input:{date:k}})),pack:Fam.pack(),st:State.get(),k}}"); s = json.dumps([r["ctx"], r["s"], r["f"], r["pack"], r["st"]])
    ok("Secret" not in s and "Sample holiday" not in s, "the names are not in the AI's data, the shared copy or the saved data")
    ok(any(x["kind"] == "calendar" and x["time"] == "10:00" and x["end"] == "12:00" for x in r["ctx"]["upcoming"]) and any(x["kind"] == "calendar" for x in r["s"]["items"]), "the AI sees the busy times"); ok(not any("09:00" < x < "13:00" for x in r["f"]["free"]) and len(json.dumps(r["s"])) < 4200, "free times keep away from them: " + ", ".join(r["f"]["free"]))
    p.evaluate("UI.go('family');Easy.open('settings');Easy.open('set-more')"); p.locator("[data-act=oa-cal]").tap(); ok(p.evaluate("!Cal.on()&&!Cal.list.length"), "off: forgotten at once"); p.context.close()
    # C) WhatsApp
    p = page(); p.evaluate("window.__urls=[];Msg.open=u=>__urls.push(u)")
    p.evaluate("Chat.ask('Tell Mum we are late')"); p.wait_for_timeout(300); m = p.evaluate("State.get().chat").pop(); ok(m["text"].startswith("Opening WhatsApp for ") and m["text"].endswith(". Just press send.") and "wa.me/971500000001?text=We%20are%20late" in (p.evaluate("__urls") or [""])[-1], "typed: WhatsApp opens at once with the words"); p.context.close()
    p = page(); p.evaluate("window.__went=[];Chat.saySoon;UI.go('ask');Chat.voice=true;document.querySelector('#askInput').value='send a message to Mum saying I am here';Act.send()"); p.wait_for_timeout(300); sp = calls(p, "speak"); ok(sp and "Shall I send it" in sp[-1][1] and "I am here" in sp[-1][1], "by voice: the words are repeated and she waits for yes"); shot(p, "wa-now"); p.context.close()
    p = page(); p.evaluate("Hands.start();Hands.heard('Tell Mum we are late')"); p.wait_for_timeout(500); sp = calls(p, "speak"); ok(sp and "Opening WhatsApp" in sp[-1][1], "hands-free: said first, no question"); p.context.close()
    p = page(); p.evaluate("Chat.ask('Tell Dad we are late')"); p.wait_for_timeout(200); m = p.evaluate("State.get().chat").pop(); ok("open" not in m and "number" in m["text"], "no number: as before"); p.evaluate("Msg.cur=null;Lock.set(true);Chat.ask('Tell Mum we are late')"); p.wait_for_timeout(200); ok("open" not in p.evaluate("State.get().chat").pop(), "locked phone: nothing opens"); p.context.close()
    p = page(); p.evaluate("UI.go('family');Easy.open('settings');Easy.open('set-more');Easy.open('set-wa')"); shot(p, "wa-set"); p.locator("[data-act=oa-wa][data-v='1']").tap(); p.evaluate("Chat.ask('Tell Mum we are late')"); p.wait_for_timeout(300); m = p.evaluate("State.get().chat").pop(); ok("open" not in m and len(m["choices"]) >= 3, "show me first: the message and its question"); p.context.close()
    p = page(app=False); p.evaluate("window.open=()=>null;Chat.ask('Tell Mum we are late')"); p.wait_for_timeout(300); m = p.evaluate("State.get().chat").pop(); ok(m["text"] == "Tap WhatsApp to open it." and p.locator(".dfb.wa").is_visible(), "a browser stops the window: the box and its button"); shot(p, "wa-blocked")
    p.evaluate("UI.go('family');Easy.open('settings');Easy.open('set-more')"); ok("Only in the Android app" in p.locator("#s-family").inner_text(), "website: only in the Android app"); shot(p, "more-web"); p.evaluate("UI.go('benefits');Guide.open(Guide.build('card'),2)"); a = p.locator("#sheetBody a.glink"); ok(a.get_attribute("href") == "https://www.tamm.abudhabi/" and a.get_attribute("target") == "_blank", "website: the normal link")
    with p.context.expect_page() as np: a.tap()
    p.wait_for_timeout(300); np.value.close(); p.wait_for_timeout(2800); ok("Did you do it?" in box(p), "website: the question comes too"); p.go_back(); p.wait_for_timeout(300); ok(not p.evaluate("UI.sheetOpen"), "browser Back closes the sheet"); p.context.close()
    # small phone with the biggest letters, high contrast, computer
    p = page(w=320, hh=640, size=3); 
    for n, js in {"open": "Guide.open(Guide.build('card'),3)", "back": "RApp.mark('card|3');Guide.open(Guide.build('card'),3)", "none": "RApp.mark('');Guide.open(Guide.build('card'),3);RApp.missing('tamm','https://www.tamm.abudhabi/')", "dubai": "State.get().person.emirate='Dubai';Guide.open(Guide.build('card'),2)", "more": "UI.closeSheet();UI.go('family');Easy.open('settings');Easy.open('set-more')", "cal": "Easy.open('set-cal')", "wa": "Easy.back();Easy.open('set-wa')", "today": "__cal='ok';Cal.set(true);UI.go('today')"}.items():
        p.evaluate("()=>{" + js + "}"); p.wait_for_timeout(200); w = wide(p); ok(not w, f"320 px, big letters: {n} fits {w}"); shot(p, "s-" + n)
    p.context.close(); p = page(contrast=True); p.evaluate("UI.go('family');Easy.open('settings');Easy.open('set-more')"); shot(p, "hc-more"); p.evaluate("Easy.open('set-wa')"); shot(p, "hc-wa"); p.evaluate("Guide.open(Guide.build('card'),3)"); shot(p, "hc-step"); p.context.close()
    p = page(app=False, w=1200, hh=800, mobile=False); p.evaluate("UI.go('family');Easy.open('settings');Easy.open('set-more')"); shot(p, "pc-more"); p.evaluate("Guide.open(Guide.build('card'),3)"); shot(p, "pc-step"); p.context.close(); b.close()
finally: srv.kill()
print("page errors:", errors); sys.exit(1 if bad or errors else 0)
