#!/usr/bin/env python3
"""Real phone reminders, the page side (src/phone.js), with a pretend Android bridge that records every call:
the switch, the plan and when it is sent, the answers from a notification, the page's own card, a locked phone,
the website and an old app, six languages and small phones. The phone's side (Reminders.kt) is not tested here.
Usage: phone_ui.py light|dark [picture folder]"""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8834
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "test" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5)
bad = []; errors = []
def ok(c, name): print(("  ok   " if c else "  FAIL ") + name, flush=True); c or bad.append(name)
# The pretend phone. Its state lives in localStorage "fake", so it survives a restart of the page like the real one.
BASE = """
document.addEventListener('DOMContentLoaded', () => { if (typeof Recorded !== 'undefined') Recorded.find = () => null; });
window.__calls = []; const rec = n => (...a) => { window.__calls.push([n, ...a]); };
window.HimmaAndroid = { speak: rec('speak'), stopSpeaking: rec('stopSpeaking'), listen: rec('listen'), stopListening: rec('stopListening'), beep: rec('beep'), endConversation: rec('endConversation'), wakeStatus: () => '{}', canOverlay: () => false, batteryOk: () => true, micAllowed: () => true, version: () => '3.0', isLocked: () => !!window.__locked };
"""
FAKE = BASE + """
window.F = { get: () => ({ on: false, allowed: false, exact: true, channel: true, grant: true, answers: [], ...JSON.parse(localStorage.getItem('fake') || '{}') }), set: o => localStorage.setItem('fake', JSON.stringify({ ...F.get(), ...o })),
  state: () => { const s = F.get(); return JSON.stringify({ api: 1, on: s.on, allowed: s.allowed, exact: s.exact, channel: s.channel }); }, tell: () => setTimeout(() => HimmaNative.onReminders(JSON.parse(F.state())), 20),
  plans: () => window.__calls.filter(c => c[0] === 'remPlan').map(c => JSON.parse(c[1])), last: () => F.plans().slice(-1)[0] };
Object.assign(window.HimmaAndroid, {
  remState: () => F.state(), remOn: () => { __calls.push(['remOn']); const s = F.get(); const a = s.allowed || s.grant; F.set({ allowed: a, on: a }); F.tell(); }, remOff: () => { __calls.push(['remOff']); F.set({ on: false }); F.tell(); },
  remSettings: rec('remSettings'), remPlan: j => { __calls.push(['remPlan', j]); }, remTake: () => { __calls.push(['remTake']); const a = F.get().answers; F.set({ answers: [] }); return JSON.stringify(a); }, remTest: rec('remTest') });
"""
SET = """([l,s,z,o])=>{State.get().settings.lang=l;Demo.load();const S=State.get();Object.assign(S.settings,{lang:l,theme:s,textSize:z,nowCard:true,brief:false,liveVoice:false,speakOut:false,...o});S.chat=[];S.moves={};S.status={};S.pro={};const tk=todayKey();
 const R=(id,title,kind,time,x)=>({id,title,kind,time,once:false,days:[0,1,2,3,4,5,6],date:'',who:'',notes:'',active:true,start:addDays(tk,-7),...x});
 S.reminders=[R('med','Vitamin D','medicine','9:00',{who:'Mum'}),R('ther','Speech therapy','therapy','15:30',{who:'Dad'}),R('dent','Dentist','appointment','17:00',{once:true,days:[],date:addDays(tk,3)})];State.saveNow();}"""
def fresh(b, lang="en", w=390, hh=844, size=1, fake=FAKE, on=True, hour=12, **o):
    c = b.new_context(viewport={"width": w, "height": hh}, timezone_id="Asia/Dubai", is_mobile=True, has_touch=True)
    c.add_init_script(fake) if fake else None; p = c.new_page(); p.on("pageerror", lambda e: errors.append(str(e)[:200])); p.on("dialog", lambda d: d.accept())
    p.clock.install(time=f"2026-12-29T{hour:02d}:00:00+04:00"); p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.clock.run_for(300)
    p.evaluate(SET, [lang, SCHEME, size, o]); fake == FAKE and p.evaluate("on=>F.set({on,allowed:on})", on); restart(p); return p
def wait(p, ms=700):   # a long wait jumps: every frame of the picture would take minutes
    if ms > 3000: p.clock.fast_forward(int(ms) - 1000); ms = 1000
    p.clock.run_for(int(ms))
def restart(p): p.reload(); p.clock.run_for(500)
def page(p): p.evaluate("UI.go('family');Easy.open('settings');Easy.open('set-conn')"); wait(p, 300)
def shot(p, n, full=False):
    wait(p, 400); "toast" in n or p.evaluate("document.querySelector('#toast').classList.remove('show')"); full and p.evaluate("scrollTo(0,0)"); p.wait_for_timeout(350); path = str(OUT / f"{SCHEME}-phone-{n}.png"); p.screenshot(path=path, full_page=full); return path
def n(p): return p.evaluate("F.plans().length")
def last(p): return p.evaluate("F.last()")
def ids(p): return [x["id"] for x in last(p)["items"]]
def toast(p): return p.evaluate("document.querySelector('#toast').classList.contains('show')?document.querySelector('#toast').innerText:''")
def card(p): return p.evaluate("Pro.cur&&document.querySelector('#nowcard').classList.contains('show')?Pro.cur.occ:''")
def status(p, i): return p.evaluate("i=>State.get().status[i]||''", i)
def answer(p, *a, live=True): p.evaluate("([a,live])=>{F.set({answers:a});if(live)HimmaNative.onReminderAnswer()}", [list(a), live]); wait(p, 100)
def closed(p, *a):   # answered while the app is closed: another page of the same address, then the app again
    url = p.url; p.route("**/blank", lambda r: r.fulfill(content_type="text/html", body="<p>closed</p>")); p.goto(f"http://127.0.0.1:{PORT}/blank"); p.evaluate("a=>{const s=JSON.parse(localStorage.getItem('fake'));s.answers=a;localStorage.setItem('fake',JSON.stringify(s))}", list(a)); p.goto(url); wait(p, 500)
def A(i, d, t, act="done", due=None): return {"id": i, "date": d, "time": t, "act": act, "at": 1, **({"due": due} if due else {})}
def visible(p, v): p.evaluate("v=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v?'visible':'hidden'});Object.defineProperty(document,'hidden',{configurable:true,get:()=>!v});document.dispatchEvent(new Event('visibilitychange'))}", v); wait(p, 100)
def changed(p, js, name, test=lambda x: True):
    a = n(p); p.evaluate(js); wait(p); ok(n(p) == a + 1 and test(last(p)), f"sent again after {name}" + ("" if n(p) == a + 1 else f" ({n(p) - a} plans)"))
D = "2026-12-29"; MED = "med|" + D; THER = "ther|" + D
CARD = "#s-family .phcard"; SW = CARD + " .toggle"
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch()
    print("the switch"); p = fresh(b, on=False); page(p)
    ok(p.locator(SW).get_attribute("aria-checked") == "false" and p.inner_text(CARD + " em") == "Off" and "Coming soon" not in p.inner_text(CARD) and p.locator(".cncard").count() == 3, "off, and not coming soon"); shot(p, "off")
    ok(not p.evaluate("__calls.some(c=>c[0]==='remOn')") and n(p) == 0, "nothing asked and no plan sent before the tap")
    p.locator(SW).tap(); wait(p); ok(p.locator(SW).get_attribute("aria-checked") == "true" and p.inner_text(CARD + " em") == "On" and n(p) == 1 and "are on" in toast(p), "on: allowed, the plan goes to the phone"); ok(p.evaluate("document.activeElement.dataset.act") == "ph-switch", "the focus stays on the switch")
    shot(p, "on"); p.locator(CARD + " summary").tap(); x = p.inner_text(CARD); ok(all(s in x for s in ["How it works", "What Himma reads", "Only your plan in this app", "You have a reminder from Himma", "“Done” and “Remind me in 10 minutes”", "Turning this on sends nothing"]) and "will read" not in x, "how it works");
    p.evaluate("Phone.paint()"); ok(p.evaluate("s=>document.querySelector(s+' details').open", CARD), "how it works stays open when the card is drawn again"); p.locator(CARD).scroll_into_view_if_needed(); shot(p, "how", True);
    p.locator("[data-act=ph-test]").tap(); wait(p, 100); c = p.evaluate("__calls.filter(c=>c[0]==='remTest')"); ok(len(c) == 1 and set(json.loads(c[0][1])) == {"title", "body"} and "Lock the phone" in toast(p) and "lock the phone" in p.inner_text(".phhint"), "try it: a reminder in 10 seconds")
    p.locator(SW).focus(); p.keyboard.press("Space"); wait(p); ok(p.evaluate("__calls.some(c=>c[0]==='remOff')") and p.inner_text(CARD + " em") == "Off" and "are off" in toast(p), "off again, with the keyboard")
    a = n(p); p.evaluate("Sched.setStatus('%s','done')" % THER); wait(p); ok(n(p) == a, "nothing sent when off"); p.locator(SW).tap(); wait(p); ok(n(p) == a + 1, "on again: the plan is sent again, also when it is the same")
    p.evaluate("F.set({exact:false});F.tell()"); wait(p, 100); ok("few minutes late" in p.inner_text(CARD), "says that it can come late")
    p.evaluate("F.set({exact:true,channel:false});F.tell()"); wait(p, 100); ok("blocked" in p.inner_text(CARD) and p.locator("[data-act=ph-settings]").count() == 1 and not p.locator("[data-act=ph-test]").count(), "blocked in the phone's settings"); shot(p, "blocked")
    ok(p.evaluate("Array.from(document.querySelectorAll('.cncard')).slice(1).every(c=>/Coming soon/.test(c.innerText)&&/will work/.test(c.innerText)&&c.querySelector('[data-act=cn-soon]'))") and "Always your choice." in p.inner_text(".cnok"), "the other two cards and the promise are the same"); p.context.close()
    p = fresh(b, on=False); page(p); p.evaluate("F.set({grant:false})"); p.locator(SW).tap(); wait(p); ok(p.locator(SW).get_attribute("aria-checked") == "false" and "That is OK" in p.inner_text(CARD) and p.evaluate("document.getElementById(document.querySelector('.phcard .toggle').getAttribute('aria-describedby')).innerText.includes('That is OK')") and n(p) == 0, "refused: stays off and says so kindly"); shot(p, "refused")
    p.locator("[data-act=ph-settings]").tap(); ok(p.evaluate("__calls.some(c=>c[0]==='remSettings')"), "the button opens the phone's settings"); p.evaluate("F.set({allowed:true,grant:true});F.tell()"); wait(p); ok(p.inner_text(CARD + " em") == "On" and n(p) == 1, "allowed there: what was tapped is finished"); p.context.close()

    print("the plan"); p = fresh(b); q = last(p); it = q["items"]
    ok(n(p) == 1 and set(q) == {"v", "texts", "inApp", "more", "until", "items"} and q["v"] == 1 and set(q["texts"]) == {"channel", "private", "done", "later", "renew"}, "sent at start, once, in the right form")
    old = [x for x in it if x["date"] < D]; it = [x for x in it if x["date"] >= D]; ok([x["date"] for x in old] == ["2026-12-28"] * 2, "yesterday's unanswered ones, so that their notification stays")
    ok(it[0] == {"id": MED, "date": D, "time": "09:00", "title": "Vitamin D", "body": "Medicine · Mum"} and it[1]["id"] == THER and it[1]["time"] == "15:30", "today's past one, its own title, HH:MM"); ok(len(it) == 31 * 2 + 1 and it == sorted(it, key=lambda x: (x["date"], x["time"])) and q["until"] == "2027-01-28" == it[-1]["date"] and q["inApp"] and q["more"], "today and 30 days, sorted")
    calls = p.evaluate("__calls.map(c=>c[0]).filter(x=>x==='remTake'||x==='remPlan')"); ok(calls.index("remTake") < calls.index("remPlan"), "the answers are taken before the plan is sent")
    a = n(p); p.evaluate("State.save();Notify.schedule();UI.render();State.get().chat.push({role:'me',text:'x'});State.save()"); wait(p, 70000); visible(p, False); visible(p, True); wait(p); ok(n(p) == a, "not sent when nothing changed")
    changed(p, f"Sched.setStatus('{THER}','done')", "done", lambda x: THER not in [i["id"] for i in x["items"]])
    changed(p, f"Sched.setStatus('{THER}',null)", "undo", lambda x: THER in [i["id"] for i in x["items"]])
    changed(p, f"Sched.setStatus('{THER}','skipped')", "skip", lambda x: THER not in [i["id"] for i in x["items"]])
    changed(p, f"Sched.move('{THER}','2026-12-30','11:15')", "a move", lambda x: [i for i in x["items"] if i["id"] == THER] == [{"id": THER, "date": "2026-12-30", "time": "11:15", "title": "Speech therapy", "body": "Therapy · Dad"}])
    changed(p, "()=>{const r=State.get().reminders.find(r=>r.id==='dent');Rem.change(r,{...r,time:'18:20',title:'Dentist & X'});State.save()}", "a change", lambda x: any(i["time"] == "18:20" and i["title"] == "Dentist & X" for i in x["items"]))
    p.evaluate("Rem.form(null)"); wait(p, 200); p.fill("#rTitle", "Swim"); p.fill("#rTime", "16:05"); a = n(p); p.locator("#sheetFoot .btn.primary").tap(); wait(p); ok(n(p) == a + 1 and any(i["title"] == "Swim" for i in last(p)["items"]), "sent again after adding with the form")
    p.evaluate("Rem.form(State.get().reminders.find(r=>r.title==='Swim'))"); wait(p, 300); a = n(p); p.locator("#sheetFoot .btn.danger").tap(); wait(p); ok(n(p) == a + 1 and not any(i["title"] == "Swim" for i in last(p)["items"]), "sent again after deleting")
    changed(p, "()=>{const b=Actions.snap();Actions.apply([{type:'add_reminder',title:'Library',kind:'other',time:'14:00',date:addDays(todayKey(),2)}]);window.__ops=Undo.diff(b)}", "Himma's own change", lambda x: any(i["title"] == "Library" for i in x["items"])); changed(p, "Undo.revert(__ops)", "Undo of it", lambda x: not any(i["title"] == "Library" for i in x["items"]))
    changed(p, "()=>{const m=Mission.new('goal','x','x');return Mission.exec(m,{name:'add_reminder',id:'1',input:{title:'Job visit',kind:'appointment',time:'10:00',date:addDays(todayKey(),4),why:'w'}})}", "a task's change", lambda x: any(i["title"] == "Job visit" for i in x["items"]))
    changed(p, "()=>{State.get().settings.nowCard=false;State.save()}", "the card switched off", lambda x: x["inApp"] is False); p.evaluate("()=>{State.get().settings.nowCard=true;State.save()}"); wait(p)
    a = n(p); p.evaluate(f"Sched.setStatus('{MED}','done')"); visible(p, False); ok(n(p) == a + 1, "leaving the app sends the newest plan at once"); visible(p, True); wait(p)
    changed(p, "Act['set-lang']({dataset:{v:'ar'}})", "another language", lambda x: x["texts"]["private"] == "لديك تذكير من همّة")
    p.evaluate("()=>{const S=State.get();S.moves={};S.reminders=S.reminders.filter(r=>r.id==='dent')}"); changed(p, "()=>{const r=State.get().reminders[0];r.date='2027-01-10';State.save()}", "one appointment left", lambda x: x["more"] is False and len(x["items"]) == 1)
    changed(p, "()=>{State.get().reminders[0].date='2027-03-10';State.save()}", "one appointment after the 30 days", lambda x: x["more"] is True and not x["items"])
    changed(p, "()=>{const r=State.get().reminders[0];Object.assign(r,{once:false,days:[0,1,2,3,4,5,6],until:'2027-01-05'});State.save()}", "a last day", lambda x: x["more"] is False and x["items"][-1]["date"] == "2027-01-04")
    p.evaluate("()=>{const S=State.get();S.reminders=Array.from({length:23},(_,i)=>({...S.reminders[0],id:'r'+i,title:'T'+i,until:'',time:'08:'+String(10+i)}));State.save()}"); wait(p); q = last(p); days = {x["date"] for x in q["items"]}; ok(len(q["items"]) == 21 * 23 <= 500 and max(days) == q["until"] and q["more"], f"at most 500, only whole days ({len(q['items'])})")
    p.evaluate("()=>{const S=State.get();S.reminders=Array.from({length:520},(_,i)=>({...S.reminders[0],id:'r'+i}));State.save()}"); wait(p); ok(len(last(p)["items"]) == 500 and last(p)["more"], "never more than 500"); p.context.close()

    print("the answers"); p = fresh(b); now = p.evaluate("Date.now()"); ok(card(p) == "", "the card comes a moment later"); wait(p, 1500)
    p.evaluate("()=>{State.get().reminders.push({...State.get().reminders[1],id:'now',title:'Snack',kind:'other',time:'12:00'});State.save()}"); wait(p, 16000); NOW = "now|" + D; ok(card(p) == NOW, "the page's card is open"); a = n(p)
    answer(p, A(NOW, D, "12:00")); ok(status(p, NOW) == "done" and card(p) == "" and "Marked as done" in toast(p) and "Snack" in toast(p), "done, live: marked, the card goes away, a toast"); shot(p, "done-toast"); wait(p); ok(NOW not in ids(p), "and the plan is sent without it")
    p.locator("#toast button").tap(); wait(p, 100); ok(status(p, NOW) == "", "Undo"); wait(p, 16000)
    due = p.evaluate("Date.now()") + 600000; p.evaluate("Pro.show(Phone.find('%s'))" % NOW); answer(p, A(NOW, D, "12:00", "later", due)); ok(card(p) == "" and "10 minutes" in toast(p) and p.evaluate("Pro.mem().snooze['12:00@%s']" % NOW) == due, "later, live: the card goes away"); wait(p); ok([x.get("due") for x in last(p)["items"] if x["id"] == NOW] == [due], "the plan has the new moment"); wait(p, 60000); ok(card(p) == "", "quiet before it"); wait(p, 560000); ok(card(p) == NOW, "the page's card comes back after 10 minutes")
    p.evaluate("Act['now-later']()"); wait(p); ok([x["due"] for x in last(p)["items"] if x["id"] == NOW][0] > due, "In 10 minutes on the page's card goes to the phone too")
    before = p.evaluate("JSON.stringify([State.get().status,State.get().moves,State.get().reminders])"); answer(p, A("gone|" + D, D, "12:00"), A(NOW, D, "11:00"), A(NOW, "2026-12-28", "12:00"), A(NOW, D, "12:00", "skip"), "x", {"id": 5}); ok(p.evaluate("JSON.stringify([State.get().status,State.get().moves,State.get().reminders])") == before, "unknown, another time, another day, another word: nothing changes")
    p.evaluate("Sched.setStatus('%s','skipped')" % THER); answer(p, A(THER, D, "15:30")); ok(status(p, THER) == "skipped", "an answered one is not changed"); p.evaluate("Sched.setStatus('%s',null)" % THER)
    p.evaluate(f"Sched.move('{THER}','{D}','16:45')"); answer(p, A(THER, D, "15:30")); ok(status(p, THER) == "", "another time meanwhile: not marked"); answer(p, A(THER, D, "16:45")); ok(status(p, THER) == "done", "the moved one with its new time")
    answer(p, A(MED, D, "09:00"), A("ther|2026-12-30", "2026-12-30", "15:30")); ok(status(p, MED) == "done" and "Vitamin D" in toast(p) and "Speech therapy" in toast(p), "medicine too (9:00 and 09:00 are the same), two together"); p.locator("#toast button").tap(); ok(status(p, MED) == "" and status(p, "ther|2026-12-30") == "", "Undo takes both back")
    wait(p, 9000); visible(p, False); answer(p, A(MED, D, "09:00")); ok(status(p, MED) == "done", "marked in the background"); wait(p, 9000); visible(p, True); ok("Vitamin D" in toast(p), "the toast waits until someone can see it"); p.context.close()
    p = fresh(b); due = p.evaluate("Date.now()") + 300000; closed(p, A(MED, D, "09:00"), A(THER, D, "15:30", "later", due)); ok(status(p, MED) == "done" and MED not in ids(p) and "Vitamin D" in toast(p) and [x.get("due") is not None for x in last(p)["items"] if x["id"] == THER] == [True] and n(p) == 1, "after a restart: the answers first, then one plan"); ok(MED in p.evaluate("localStorage.getItem('himma.v1')"), "saved at once")
    p.evaluate("()=>{const S=State.get();S.status={};S.pro={day:'2026-12-28'};S.moves={'ther|2026-12-28':{date:todayKey(),time:'11:55'}};State.saveNow()}"); due = p.evaluate("Date.now()") + 540000; closed(p, A("ther|2026-12-28", D, "11:55", "later", due)); wait(p, 2500); ok(p.evaluate("Pro.mem().snooze['11:55@ther|2026-12-28']") == due, "10 minutes for a moved one stay on a new day"); p.context.close()
    p = fresh(b, hour=23); p.evaluate("()=>{State.get().reminders[1].time='23:00';State.save()}"); wait(p); wait(p, 55 * 60000); due = p.evaluate("Date.now()") + 600000; answer(p, A(THER, D, "23:00", "later", due)); wait(p, 6 * 60000); p.evaluate("Phone.push()"); ok([x["due"] for x in last(p)["items"] if x["id"] == THER] == [due] and ids(p).count(MED) == 1, "10 minutes over midnight stay in the plan"); p.context.close()

    print("the page's own card"); p = fresh(b); wait(p, 1500); p.evaluate("()=>{const r=State.get().reminders;r.push({...r[1],id:'a',title:'A',time:'12:05'},{...r[1],id:'b',title:'B',time:'12:07'},{...r[1],id:'c',title:'C',time:'12:07'});State.save()}"); wait(p)
    wait(p, p.evaluate("new Date(2026,11,29,12,5,0,50).getTime()-Date.now()")); p.evaluate("Pro.hide();delete Pro.mem().said['12:05@a|%s'];HimmaNative.onReminderDue('a|%s')" % (D, D)); ok(card(p) == "a|" + D, "due while open: the card comes at once"); shot(p, "card")
    wait(p, p.evaluate("new Date(2026,11,29,12,7,0,50).getTime()-Date.now()")); p.evaluate("HimmaNative.onReminderDue('b|%s');HimmaNative.onReminderDue('c|%s')" % (D, D)); ok(card(p) == "b|" + D, "an old card gives way, two at one minute wait for each other"); p.evaluate("Act['now-done']()"); wait(p); ok(card(p) == "a|" + D, "the old one comes back"); p.evaluate("Act['now-done']()"); wait(p); ok(card(p) == "c|" + D, "then the last one"); p.evaluate("Act['now-done']()"); wait(p)
    p.evaluate("()=>{const r=State.get().reminders;r.push({...r[1],id:'d',title:'D',time:nowKey()});State.save();function nowKey(){return Phone.hm(String(Math.floor(nowMin()/60))+':'+String(nowMin()%60).padStart(2,'0'))}}"); visible(p, False); p.evaluate("window.__calls=[];UI.toast('');document.querySelector('#toast').classList.remove('show')"); wait(p, 40000); ok(card(p) == "" and toast(p) == "" and not p.evaluate("__calls.some(c=>c[0]==='speak')"), "in the background only the phone reminds, not the page as well"); visible(p, True); wait(p, 800); ok(card(p) == "d|" + D, "back in front: the page's card")
    p.evaluate("Pro.hide();State.get().settings.notify=true;Notify.schedule()"); ok(p.evaluate("Notify.timers.length") == 0, "the old reminder 10 minutes before is off next to the real one"); p.evaluate("F.set({on:false});HimmaNative.onReminders(F.state())"); ok(p.evaluate("Notify.timers.length") > 0, "and works as before when phone reminders are off"); p.context.close()

    print("opened from a notification"); p = fresh(b); wait(p, 1500); p.evaluate("Pro.hide();UI.go('family');Easy.open('settings');HimmaNative.onReminderOpen('%s')" % MED); wait(p, 100); ok(p.evaluate("UI.tab") == "today" and card(p) == MED, "Today, with its card"); shot(p, "opened")
    p.evaluate("Act['now-done']()"); wait(p, 700); p.evaluate("UI.go('ask');HimmaNative.onReminderOpen('%s')" % MED); wait(p, 100); ok(p.evaluate("UI.tab") == "today" and card(p) == "", "already done: only Today"); p.evaluate("HimmaNative.onReminderOpen('nothing');HimmaNative.onReminderOpen('%s')" % THER); ok(card(p) == "", "unknown or not due yet: no card")
    p.evaluate("Sched.setStatus('%s',null);Pro.hide();Rem.form(null)" % MED); wait(p, 300); p.fill("#rTitle", "Half written"); p.evaluate("HimmaNative.onReminderOpen('%s')" % MED); wait(p, 100); ok(p.input_value("#rTitle") == "Half written" and card(p) == MED and p.evaluate("()=>{const r=document.querySelector('[data-act=now-done]').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#nowcard')}"), "an open form stays, the card is over it"); p.context.close()

    print("a locked phone"); p = fresh(b); wait(p, 1500); p.evaluate("Pro.hide();window.__locked=true;Lock.set(true);document.querySelector('#toast').innerHTML=''"); answer(p, A(MED, D, "09:00")); ok(status(p, MED) == "done" and "Vitamin" not in p.inner_text("#toast") and p.locator("#lockCover").is_visible(), "the answer counts, nothing is shown"); p.evaluate("HimmaNative.onReminderDue('%s');HimmaNative.onReminderOpen('%s')" % (MED, MED)); ok(card(p) == "" and p.evaluate("UI.tab") != "today", "no card"); shot(p, "locked")
    p.evaluate("window.__locked=false;HimmaNative.onUnlocked()"); wait(p, 100); ok("Vitamin D" in toast(p) and p.evaluate("UI.tab") == "today", "after unlocking it says what was marked")
    p.evaluate("()=>{Act['delete-all']()}"); p.wait_for_timeout(300); wait(p, 500); p.evaluate("window.__off=0;const f=HimmaAndroid.remOff;HimmaAndroid.remOff=()=>{localStorage.setItem('off','1');f()}"); p.locator("#sheetFoot .btn.danger").tap(); p.wait_for_timeout(600); wait(p); ok(p.evaluate("localStorage.getItem('off')") == "1" and not p.evaluate("F.get().on"), "delete everything: the phone forgets the plan too"); p.context.close()

    print("over midnight"); p = fresh(b, hour=23); p.evaluate("()=>{State.get().reminders.push({id:'late',title:'Night syrup',kind:'medicine',time:'23:50',once:false,days:[0,1,2,3,4,5,6],date:'',who:'',notes:'',active:true,start:addDays(todayKey(),-7)});State.save()}"); L8 = "late|2026-12-29"; wait(p, 54 * 60000); p.evaluate("Pro.hide()")
    due = p.evaluate("new Date('2026-12-30T00:04:00+04:00').getTime()"); answer(p, {"id": L8, "date": "2026-12-29", "time": "23:50", "act": "later", "at": 1, "due": due}); wait(p); ok([x.get("due") for x in last(p)["items"] if x["id"] == L8] == [due], "in 10 minutes, before midnight"); wait(p, 9 * 60000); ok([x.get("due") for x in last(p)["items"] if x["id"] == L8] == [due], "still in the plan just before"); wait(p, 70000); p.evaluate("Pro.hide()"); ok(p.evaluate("todayKey()") == "2026-12-30", "the next day")
    q = p.evaluate("i=>{Pro.mem().snooze['23:50@'+i]=Date.now()-1000;HimmaNative.onReminderDue(i)}", L8); wait(p, 200); ok(card(p) == L8 and "Night syrup" in p.inner_text("#nowcard"), "after midnight the card still comes"); wait(p, 40000); ok(card(p) == L8 and L8 in ids(p), "and stays, with its place in the plan"); p.evaluate("Act['now-done']()"); wait(p, 1200); ok(status(p, L8) == "done" and L8 not in ids(p) and card(p) != L8, "done: gone from both"); p.context.close()
    print("a message on the screen when the phone locks"); p = fresh(b); wait(p, 1500); p.evaluate("Pro.hide()"); answer(p, A(MED, D, "09:00")); ok("Vitamin" in toast(p), "the message"); p.evaluate("window.__undo=document.querySelector('#toast button');Lock.set(true)"); ok(toast(p) == "" and "Vitamin" not in p.evaluate("document.querySelector('#toast').textContent"), "locked: the message is gone"); p.evaluate("window.__locked=true;window.__undo&&window.__undo.click()"); ok(status(p, MED) == "done", "no Undo on a locked phone"); p.context.close()
    print("website and old app")
    p = fresh(b, fake=None); page(p); reqs = []; p.on("request", lambda r: reqs.append(r.url)); ok(p.inner_text(CARD + " em") == "Works in the Android app" and p.locator(SW).get_attribute("aria-disabled") == "true", "website: the label"); p.locator(SW).tap(force=True); wait(p, 100); ok(p.locator(SW).get_attribute("aria-checked") == "false" and toast(p) == "This works in the Android app." and not reqs, "website: cannot be turned on"); p.evaluate("document.querySelector('#toast').classList.remove('show')"); shot(p, "website"); p.evaluate("State.save()"); wait(p); p.context.close()
    p = fresh(b, fake=BASE); page(p); c = p.locator(".cncard").first; ok("Needs the newest app" in c.inner_text() and "Coming soon" not in c.inner_text() and "How it will work" in c.inner_text(), "old app: says what it needs"); c.locator(".toggle").tap(force=True); wait(p, 100); ok(c.locator(".toggle").get_attribute("aria-checked") == "false" and "newest Himmapod app" in toast(p), "old app: asks for the newest app"); shot(p, "oldapp"); p.context.close()

    print("six languages and small phones"); seen = set()
    FIT = "()=>{const W=innerWidth;document.querySelectorAll('.cncard details').forEach(d=>d.open=true);return [...document.querySelectorAll('.phcard *,.phcard')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)||(e.matches('.btn,h2,p,em,b')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')}).map(e=>e.className||e.tagName).concat(document.documentElement.scrollWidth>W+1?['wide']:[],[...document.querySelectorAll('.phcard .btn,.phcard summary')].filter(e=>e.getBoundingClientRect().height<44).map(()=>'small button'))}"
    for l in ["en", "ar", "ur", "hi", "tl", "ml"]:
        for w, hh, z in [(360, 740, 1), (320, 568, 3)]:
            p = fresh(b, l, w, hh, z); x = last(p)["texts"]; page(p); miss = p.evaluate("l=>Object.keys(STR.en).filter(k=>/^ph[A-Z]/.test(k)&&!STR[l][k])", l); f = []
            for st in [{"exact": False}, {"exact": True, "channel": False}, {"channel": True, "on": False, "allowed": False}]:
                p.evaluate("s=>{F.set(s);if(s.on===false)Phone.asked='on';HimmaNative.onReminders(F.state())}", st); wait(p, 100); f += p.evaluate(FIT); st.get("exact") is False and shot(p, f"full-{l}-{w}", True)
            ok(not miss and not f and all(x.values()) and p.evaluate("document.documentElement.dir") == ("rtl" if l in ("ar", "ur") else "ltr"), f"{l} {w}: texts and size {miss}{f[:4]}"); seen.add(x["private"]); p.context.close()
    ok(len(seen) == 6, "the phone's texts are in six languages")
    p = fresh(b, contrast=True); page(p); shot(p, "contrast"); p.context.close(); ok(not errors, f"no page errors {errors[:3]}")
finally: srv.kill()
print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
