#!/usr/bin/env python3
"""The findings about voice and private words of the outside review (06, 07, 08, 19, 20, 21, 22, 23, 42).
Website and Android with pretend voices, microphones, a pretend AI and a pretend voice service. Made-up people and a made-up medicine only."""
import json, re, subprocess, sys, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8897
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5); bad = []; errors = []
def ok(c, n): print(("  ok   " if c else "  FAIL ") + n, flush=True); c or bad.append(n)
def part(n, f, *a):
    print(n, flush=True)
    try: f(*a)
    except Exception as e: ok(False, f"{n}: {str(e)[:260]}")
# everything that leaves the page is written down in `out`
NET = """window.out=[];window.voiced=[];window.reply={message:'All good.',actions:[]};window.WAIT=0;const F=window.fetch;window.fetch=async(u,o)=>{u=String(u);const J=(x)=>new Response(JSON.stringify(x),{headers:{'content-type':'application/json'}});const post=o&&o.method==='POST';if(post)out.push([u,String(o.body)]);else if(/\\?q=/.test(u))out.push([u,decodeURIComponent(u)]);
 if(u.includes('/api/voice')){if(!post)return J({ok:true,service:'himma-voice',on:true,by:'deepgram'});voiced.push(JSON.parse(o.body).text);return new Response(new Blob([new Uint8Array(400)]),{headers:{'content-type':'audio/mpeg'}})}
 if(u.includes('/api/agent')){if(!post)return J({ok:true,service:'himma-agent',hasKey:true});await new Promise(f=>setTimeout(f,WAIT));const b=JSON.parse(o.body);return J({ok:true,...(b.task==='share_post'?{post:{shop:'Test Mall',area:'Khalifa City',title:'Free entry',cats:['fun'],em:'Abu Dhabi'}}:b.task==='places'?{places:[]}:b.task==='mission'?{done:true,final:{message:'Done.'}}:reply)})}
 return F(u,o)};HTMLMediaElement.prototype.play=function(){if(!String(this.src).startsWith('blob:'))return Promise.resolve();const a=this;Object.defineProperty(a,'paused',{value:false,configurable:true});setTimeout(()=>a.onplaying&&a.onplaying(),5);clearTimeout(a._t);a._t=setTimeout(()=>a.onended&&a.onended(),window.LONG||150);return Promise.resolve()};HTMLMediaElement.prototype.pause=function(){clearTimeout(this._t)};"""
WEB = NET + """window.recs=[];window.SpeechRecognition=class{constructor(){recs.push(this)}start(){setTimeout(()=>this.onstart&&this.onstart(),5);this.on=true}abort(){this.on=false;const f=this.onend;setTimeout(()=>f&&f(),5)}stop(){}};window.said=[];window.VOICES=[{name:'Google US English',lang:'en-US',localService:false},{name:'Plain voice',lang:'en-US',localService:true}];
window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};let cur=null;Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>VOICES,cancel(){clearTimeout(cur)},speak(u){said.push([u.text,u.voice?!!u.voice.localService:null]);setTimeout(()=>u.onstart&&u.onstart(),5);cur=setTimeout(()=>u.onend&&u.onend(),window.LONG||150)}}});
window.R=()=>recs[recs.length-1];window.word=(t)=>R().onresult({resultIndex:0,results:[Object.assign([{transcript:t,confidence:.9}],{isFinal:true})]});"""
APP = NET + """window.calls=[];window.said=[];window.LOCAL=true;const rec=n=>(...a)=>{calls.push([n,...a])};let tm=0;const talk=(kind)=>(t,l,id)=>{if(kind==='local'&&!LOCAL){setTimeout(()=>HimmaNative.noLocalStep(id),5);return}said.push([t,kind==='local',t.length]);clearTimeout(tm);setTimeout(()=>HimmaNative.onSpeakStart(id),5);tm=setTimeout(()=>HimmaNative.onSpeakDone(id),window.LONG||150)};
window.HimmaAndroid=Object.assign(Object.fromEntries(['listen','listenMore','stopListening','beep','endConversation','pauseWake','bargeStart','bargeStop','vibrate'].map(n=>[n,rec(n)])),{stopSpeaking(){clearTimeout(tm)},speak:talk('any'),speakLocal:talk('local'),wakeStatus:()=>'{}',isLocked:()=>false,version:()=>'t',crashReport:()=>'null',crashSeen:()=>0,canOverlay:()=>true,batteryOk:()=>true,micAllowed:()=>true});"""
APP += "{const l=HimmaAndroid.listen;HimmaAndroid.listen=function(){l.apply(this,arguments);setTimeout(()=>HimmaNative.onListening&&HimmaNative.onListening(),5)}}"   # the phone says when its microphone is really open
MED = "{id:'medx1',title:'Give DemoMedX 5 mg to Omar',kind:'medicine',time:'23:50',once:false,days:[0,1,2,3,4,5,6],date:'',who:'Omar',notes:'',active:true,start:todayKey()}"
def fresh(b, init, phone=False, extra="", live=False):
    c = b.new_context(viewport={"width": 390, "height": 844} if phone else {"width": 1280, "height": 860}, is_mobile=phone, has_touch=phone); c.add_init_script(init); p = c.new_page(); p.on("pageerror", lambda e: errors.append(str(e)[:200]))
    p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(300)
    p.evaluate("([s,l])=>{Demo.load();const S=State.get();Object.assign(S.settings,{lang:'en',theme:s,nowCard:false,brief:false,aiConsent:true,liveVoice:l,liveVoiceV:2,handDone:true});S.person.meds='DemoMedY 10 mg twice a day, vitamins';S.contacts=[{id:'c1',name:'Sara',phone:'+971500000001',relation:'Sister'}];S.reminders.push(" + MED + ");S.chat=[];" + extra + ";State.saveNow()}", [SCHEME, live]); p.reload(); p.wait_for_timeout(800); p.evaluate("UI.go('ask');out.length=said.length=voiced.length=0"); return p
toast = lambda p: p.evaluate("(document.querySelector('#toast')||{}).innerText||''")
def type_(p, t): p.evaluate("t=>{Himma.leave&&Himma.leave();document.querySelector('#askInput').value=t;Act.send();0}", t)

def numbers(b):   # 06
    p = fresh(b, WEB, live=True); p.wait_for_function("Natural.on===true", timeout=5000)
    r = p.evaluate("""[...['0 5 0, 1 2 3, 4 5 6 7','+ 9 7 1, 5 0 1, 2 3 4, 5 6 7','050 123 4567','050. 123. 4567','0, 5, 0, 1, 2, 3, 4, 5, 6, 7','plus 971, 50, 123, 4567','zero five zero one two three four five six seven']].map(n=>[n,Natural.safe(`I will save Sara with ${n}. Is that right?`)])"""); left = [x for x in r if re.search(r"\d|five", x[1])]; ok(not left, f"no number is left for the online voice {left[:2]}")
    keep = p.evaluate("['On 28.12.2026 at 10:30.','It costs AED 1,500.','Sessions at 10:30, 11:30, 12:30 and 13:30.','On 2026-12-28 at 08:15.','Call 998 now.'].filter(x=>Natural.safe(x)!==x)"); ok(not keep, f"dates, times, prices and 998 stay {keep}")
    type_(p, "save Omar's teacher 050 123 4567"); p.wait_for_timeout(200)
    if p.evaluate("Msg.cur&&Msg.cur.step")!="sok": type_(p, "Omar"); p.wait_for_timeout(200)
    ok(p.evaluate("Msg.cur&&Msg.cur.step") == "sok", "she asks if the number is right"); p.evaluate("document.querySelectorAll('[data-act=msg-speak]')[document.querySelectorAll('[data-act=msg-speak]').length-1].click()"); p.wait_for_function("said.length>0", timeout=6000); p.wait_for_timeout(500)
    v = " ".join(p.evaluate("voiced")); ok(not v and p.evaluate("said.every(x=>x[1]===true)"), f"5.5: an answer with a number is said only by the phone itself, in one voice. The voice company gets nothing: {v[:90]}"); ok("050 123 4567" in p.inner_text("#chat") or "0501234567" in p.inner_text("#chat"), "the number is on the screen"); p.context.close()

def medicine(b):   # 07
    p = fresh(b, WEB, extra="S.reminders.push({id:'visit1',title:'Clinic visit',kind:'appointment',time:'23:40',once:false,days:[0,1,2,3,4,5,6],date:'',who:'',notes:'Bring DemoMedX and demomedy',active:true,start:todayKey()});S.docs.push({id:'d1',title:'Letter about DemoMedX',text:'x',dates:[]});S.places.push({id:'p1',name:'DemoMedX Pharmacy',area:'Khalifa City',pod:'unknown',entrance:'unknown',lift:'unknown',toilet:'unknown'})")
    names = p.evaluate("typeof Meds==='undefined'?[]:(Meds.find(),Meds.list)"); ok(sorted(names) == ["DemoMedX", "DemoMedY"], f"only the names count, not Give, Omar, twice or vitamins {names}")
    # what the AI said earlier can hold a name too
    p.evaluate("State.get().chat.push({role:'me',text:'Is DemoMedX at eight?'},{role:'bot',ai:true,text:'Yes, DemoMedX is at eight.'},{role:'me',text:'ok'})")
    type_(p, "How is our day at the mall after DEMOMEDX 5mg?"); p.wait_for_function("out.length>0&&!Agent.busy", timeout=6000); p.wait_for_timeout(100)
    p.evaluate("""(async()=>{await Agent.call({task:'explain_letter',text:'Please give DemoMedX-5 mg with food.',context:Agent.context('lite')});await Agent.call({task:'places',query:'pharmacy with DemoMedX',context:{lang:'en'}});
      await Agent.call({task:'mission',v:2,job:'abc',mode:'goal',goal:'Plan the week, DemoMedX first',trail:[{say:'DemoMedY',calls:[{name:'get_schedule',input:{why:'DemoMedX'},result:JSON.stringify({items:[{occ:'medx1|2026-12-28',title:'DemoMedX',kind:'medicine'}]})}]}],context:Agent.context()});
      await Agent.call({task:'share_post',text:'Free DemoMedX at Test Mall'});await Park.call('',{name:'DemoMedX gate',note:'DemoMedX'}).catch(()=>{});await Park.find('DemoMedX pharmacy').catch(()=>{});await CMap.call('POST',{name:'DemoMedX place',key:'demo-place',em:'Abu Dhabi',device:CMap.device()}).catch(()=>{});return 1})()""")
    sent = p.evaluate("out"); left = [x[0] + " " + x[1][max(0, x[1].lower().find("demomed") - 40):][:90] for x in sent if "demomed" in x[1].lower()]; ok(len(sent) >= 7 and not left, f"{len(sent)} requests, no name of a medicine in them {left[:3]}")
    m = next(x[1] for x in sent if '"mission"' in x[1]); ok("medx1|2026-12-28" in m and "medicine" in json.loads(m)["goal"], "ids stay whole, the text says medicine"); ok("DEMOMEDX" in p.inner_text("#chat") and "DemoMedX is at eight" in p.inner_text("#chat"), "on the screen the real name stays")
    ok(p.evaluate("""(()=>{const S=State.get();S.person.meds='';S.reminders=S.reminders.filter(r=>r.kind!=='medicine');['Daily medicine','Vitamins','Morning tablets after breakfast','Eye drops','الدواء اليومي'].forEach((t,i)=>S.reminders.push({id:'g'+i,title:t,kind:'medicine',time:'08:00',days:[0]}));return Meds.hide('Daily breakfast in the morning, eye doctor, the eye drops and vitamins, الدواء اليومي')})()""") == "Daily breakfast in the morning, eye doctor, the eye drops and vitamins, الدواء اليومي", "ordinary words are never replaced")
    ok(p.evaluate("""(()=>{const S=State.get();S.person.meds='شراب ديموميد ٥ مل، Demo-Forte';S.reminders.push({id:'n1',title:'Morning medicine',notes:'DemoNote 5 mg with food',kind:'medicine',time:'08:00',days:[0]});return [Meds.hide('خذ الديموميد الآن'),Meds.hide('demo forte and DemoNote 5 mg, not DemoNotebook')].join('|')})()""") == "خذ الدواء الآن|medicine and medicine, not DemoNotebook", "Arabic names, names of two words, a name in a note; whole words only")
    p.context.close()
    p = fresh(b, WEB, live=True); p.wait_for_function("Natural.on===true", timeout=5000); p.evaluate("Speech.nice('DemoMedX is at eight. DemoMedY is at nine. Then we go to the park.')"); p.wait_for_function("said.length>0", timeout=6000); p.wait_for_timeout(600); v = " ".join(p.evaluate("voiced")); ok(not v and "park" in " ".join(p.evaluate("said.map(x=>x[0])")), f"5.5: an answer with a medicine is said only by the phone itself, the whole of it: {v[:80]}"); p.context.close()
    # Community: shown first, then posted
    p = fresh(b, WEB); p.evaluate("UI.go('community');Comm.draft={kind:'place',em:'Abu Dhabi',cats:['fun'],has:[],title:'Free DemoMedX talk',shop:'Test Mall',area:'Khalifa City',who:'',note:''};Easy.open('cm-check');Comm.post();0"); p.wait_for_timeout(200)
    ok(not [x for x in p.evaluate("out") if "community" in x[0]] and "Free medicine talk" in p.inner_text("#s-community") and "DemoMedX" not in p.inner_text("#s-community"), "a post: the new words are shown first"); p.evaluate("Comm.post()"); p.wait_for_timeout(300); s = [x[1] for x in p.evaluate("out") if "community" in x[0]]; ok(len(s) == 1 and "DemoMedX" not in s[0], "then it is posted, without the name"); p.context.close()

def local_voice(b):   # 08
    p = fresh(b, WEB); L = lambda: p.evaluate("said.splice(0)")
    acts = {"the emergency card": "ECard.open();Act['ecard-speak']()", "my day in pictures": "ECard.close();Board.open('day');Act['pic-speak']()", "a word on the talk board": "Board.open('talk');Board.tap(Board.cat||'need',0)", "a reminder": "Board.close();Board.say(Pro.sayText(Sched.on(todayKey()).find(o=>o.r.id==='medx1')))", "the next reminder": "Act['speak-next']()", "the Today page": "Speech.stop();UI.go('today');Act['read-screen']()", "an answer with a medicine": "Speech.stop();UI.go('ask');Speech.himma('We go to the park. DemoMedX is at eight.')", "a letter": "Speech.stop();document.body.insertAdjacentHTML('beforeend','<textarea id=dText>Dear family</textarea>');Act['doc-speak']()"}
    p.evaluate("Speech.stop()"); L()
    for n, js in acts.items(): p.evaluate(js + ";0"); p.wait_for_timeout(130); s = L(); ok(bool(s) and all(x[1] is True for x in s), f"{n}: a voice on this device {s[:1] if not all(x[1] is True for x in s) else ''}")
    p.evaluate("Speech.stop();Speech.himma('We go to the park today.')"); p.wait_for_timeout(80); ok(len(L()) == 1, "ordinary answers are read as before")
    # only voices on the internet: nothing private is said, and she says why on the screen
    p.evaluate("document.querySelector('#dText').remove();Speech.stop();VOICES=VOICES.filter(v=>!v.localService)")
    for n, js in list(acts.items())[:6]: p.evaluate("Board.told=0;" + js + ";0"); p.wait_for_timeout(150); ok(L() == [] and "voice of its own" in toast(p), f"{n}: not said, one line on the screen"); p.evaluate("document.querySelector('#toast').innerText=''")
    p.evaluate("Speech.stop();Board.close();Board.open('talk');Board.tap(Board.cat||'need',0);0"); p.wait_for_timeout(100); ok(p.evaluate("Board.strip.length>0&&Board.el.innerText.includes(Board.strip[Board.strip.length-1].p)"), "the words of the talk board stay on the screen")
    if len(sys.argv) > 2: p.screenshot(path=sys.argv[2] + "/novoice_board.png")
    p.evaluate("Board.close();UI.go('ask');Speech.himma('We go to the park. DemoMedX is at eight.')"); p.wait_for_timeout(150); s = " ".join(x[0] for x in L()); ok("park" in s and "It is on the screen" in s and "DemoMedX" not in s, f"an answer: only the part that is not private: {s[:80]}")
    p.evaluate("Speech.stop();Lost.open()"); p.wait_for_timeout(500); ok(len(L()) == 1, "I am lost: the fixed calm sentence is still said"); p.context.close()
    # voices that come late
    p = fresh(b, WEB); p.evaluate("Speech.stop();said.length=0;window.V=VOICES;VOICES=[];setTimeout(()=>{VOICES=V},400);Act['ecard-speak']()"); p.wait_for_timeout(800); ok([x[1] for x in p.evaluate("said")][:1] == [True], "a voice list that comes late"); p.context.close()
    p = fresh(b, APP, True); p.evaluate("Speech.stop();said.length=0;Act['ecard-speak']();0"); p.wait_for_timeout(60); s = p.evaluate("said"); ok(s and s[0][1], "Android: the emergency card with speakLocal")
    p.evaluate("Speech.stop();said.length=0;window.LONG=40;window.D=0;Speech.speak('DemoMedX is at eight. '.repeat(60),()=>{D++})"); p.wait_for_function("D>0", timeout=9000); s = p.evaluate("said"); ok(all(x[1] and x[2] <= 500 for x in s) and "".join(x[0] for x in s).count("DemoMedX") == 60 and p.evaluate("D") == 1, f"Android: a long private text in {len(s)} pieces, nothing lost")
    p.evaluate("LONG=150;said.length=0;Speech.himma('We go to the park.')"); p.wait_for_timeout(60); ok(p.evaluate("said") == [["We go to the park.", False, 18]], "Android: ordinary answers as before")
    p.evaluate("Speech.stop();LOCAL=false;said.length=0;Act['ecard-speak']();0"); p.wait_for_timeout(100); ok(p.evaluate("said") == [] and "voice of its own" in toast(p) and not p.evaluate("Speech.speaking"), "Android without a voice of its own: not said, one line on the screen")
    p.evaluate("said.length=0;Speech.himma('We go to the park. DemoMedX is at eight.')"); p.wait_for_timeout(100); s = p.evaluate("said"); ok(len(s) == 1 and "DemoMedX" not in s[0][0] and "park" in s[0][0], "Android: an answer without the private part"); p.context.close()

def draft(b):   # 19
    p = fresh(b, WEB); I = lambda: p.evaluate("document.querySelector('#askInput').value")
    p.evaluate("window.NET=false;Object.defineProperty(navigator,'onLine',{get:()=>window.NET,configurable:true});Act['hm-type']();Live.hold('how is our day going',true);const i=document.querySelector('#askInput');i.value='My own question';i.dispatchEvent(new Event('input',{bubbles:true}));0"); p.wait_for_timeout(300); p.evaluate("NET=true"); p.wait_for_timeout(2200)
    ok(I() == "My own question" and not p.evaluate("out.length") and p.evaluate("!!Live.kept"), "back online: the typed words stay, the spoken words wait"); p.evaluate("Act['live-send']()"); p.wait_for_function("out.length>0&&!Agent.busy", timeout=6000)
    ok(I() == "My own question" and "how is our day going" in p.evaluate("out[0][1]"), "a tap sends the spoken words, the typed words are still there")
    p.evaluate("out.length=0;document.querySelector('#askInput').value='';Live.hold('is it a nice day',true);0"); p.wait_for_function("out.length>0", timeout=6000); ok(True, "without a draft they go by themselves, as before"); p.wait_for_function("!Agent.busy")
    p.evaluate("document.querySelector('#askInput').value='Half a sent';Act.mic(document.querySelector('#micBtn'))"); p.wait_for_timeout(100); p.evaluate("word('what is the plan for us')"); p.wait_for_function("Agent.busy||State.get().chat.slice(-1)[0].role==='bot'&&State.get().chat.some(m=>m.text==='what is the plan for us')", timeout=6000); ok(I() == "Half a sent", "the microphone keeps a draft too"); p.wait_for_function("!Agent.busy")
    p.evaluate("Chat.ask('Tell me more')"); p.wait_for_timeout(100); ok(I() == "Half a sent", "a tapped answer too")
    p.evaluate("UI.go('community');Easy.open('cm-share');const c=document.querySelector('#cmText');c.value='Typed about a mall';c.dispatchEvent(new Event('input',{bubbles:true}));UI.go('community');Comm.said('Free entry on Monday')"); p.wait_for_timeout(100); ok(p.evaluate("Comm.text") == "Typed about a mall\nFree entry on Monday", "Community: spoken words come after the typed ones"); p.context.close()

def stop_talk(b):   # 20
    p = fresh(b, WEB); p.evaluate("window.LONG=4000;reply={message:'Here is your map of the park.',actions:[]}"); p.click("#bigMic"); p.wait_for_timeout(80); p.evaluate("word('how is our day going')"); p.wait_for_function("Speech.speaking&&Talk.listeningOver", timeout=9000); p.wait_for_timeout(100); n = p.evaluate("recs.length"); p.evaluate("LONG=100;const H=Speech.himma;window.bye=0;Speech.himma=function(x){if(x===t('tkBye'))bye++;return H.apply(this,arguments)};word('Stop listening')"); p.wait_for_timeout(1500)
    ok(not p.evaluate("Mic.active||Talk.on||Speech.speaking"), "'Stop listening' while she talks ends the talk"); ok(p.evaluate("bye") == 1, "she says goodbye")
    p.evaluate("window.LONG=4000"); p.evaluate("UI.go('ask')"); p.click("#bigMic"); p.wait_for_timeout(80); p.evaluate("word('how is our week going')"); p.wait_for_function("Speech.speaking&&Talk.listeningOver", timeout=9000); p.wait_for_timeout(100); p.evaluate("LONG=100;word('Stop')"); p.wait_for_function("Mic.active", timeout=3000); ok(True, "only 'Stop': she is quiet and listens, as before"); p.context.close()

def app_talk(b):   # 21, 22
    p = fresh(b, APP, True, live=True); p.wait_for_function("Natural.on===true", timeout=5000); ask = lambda t: (p.wait_for_function("Mic.active", timeout=6000), p.evaluate("t=>{HimmaNative.onHeard(t)}", t))
    p.evaluate("window.LONG=5000;reply={message:'Omar has a nice day with the family in the park.',actions:[]};Hands.start()"); ask("how is our day going"); p.wait_for_function("voiced.length>0&&Speech.voicing", timeout=9000); p.evaluate("HimmaNative.onBarge('park')"); ok(p.evaluate("Speech.speaking"), "a word that she says herself does not stop her"); p.evaluate("HimmaNative.onBarge('stop')"); p.wait_for_timeout(250)
    ok(not p.evaluate("Speech.speaking") and p.evaluate("Mic.active"), "'Stop' during the live voice: quiet, and she listens")
    ask("how is our week going"); p.wait_for_function("Speech.voicing", timeout=9000); p.evaluate("Act['chat-voice']()"); p.wait_for_timeout(40); label = p.evaluate("[document.querySelector('#handsBar').innerText,Mic.active]"); ok(label[1] or "Listening" not in label[0], f"'Listening' only with an open microphone {label}"); p.wait_for_timeout(400)
    ok(p.evaluate("Quiet.on&&Mic.active&&Hands.on") and "Listening" in p.inner_text("#handsBar"), "voice switched off in the middle: the talk goes on, and she really listens")
    ask("how is our month going"); p.wait_for_function("State.get().chat.filter(m=>m.role==='bot').length>=3&&Mic.active", timeout=9000); ok(True, "and she answers on the screen and listens again")
    # switched off while the answer is still being written
    p.evaluate("Quiet.toggle();WAIT=900"); ask("how is our year going"); p.wait_for_timeout(1500 if False else 300); p.evaluate("Quiet.toggle()"); p.wait_for_function("State.get().chat.filter(m=>m.role==='bot').length>=4&&Mic.active", timeout=9000); ok(True, "switched off while she thinks: she listens after the answer")
    p.evaluate("Quiet.toggle();WAIT=0;voiced.length=0;reply={message:'Omar likes his school very much.',actions:[]}"); ask("how is our school going"); p.wait_for_function("voiced.length>0", timeout=9000); ok(True, "voice on again: the next answer is heard"); p.evaluate("Hands.stop()"); p.context.close()

def long_message(b):   # 42
    p = fresh(b, WEB); p.evaluate("window.opened=[];window.open=u=>{opened.push(u);return {}}")
    ok(p.evaluate("P2.str('a'.repeat(9)+'😀',10)") == "a" * 9 and p.evaluate("P2.str('ab👨‍👩‍👧',5)") == "ab" and p.evaluate("P2.str('abcdef',4)") == "abcd", "a text is never cut inside an emoji")
    for n in (999, 1200): p.evaluate("Msg.cur=null;opened.length=0"); type_(p, "Message Sara saying " + "a" * n + "😀"); p.wait_for_timeout(200); d = p.evaluate("(State.get().chat.slice().reverse().find(m=>m.drafts)||{drafts:[{}]}).drafts[0].text"); ok(d == "A" + "a" * (n - 1) + "😀", f"{n} letters and an emoji: the whole message is there"); href = p.evaluate("(()=>{const m=State.get().chat.slice().reverse().find(m=>m.drafts);return Draft.link(m.drafts[0]).href})()"); ok(href.endswith("%F0%9F%98%80"), "and the WhatsApp link works")
    n0 = p.evaluate("State.get().chat.length"); long = "Message Sara saying " + "b" * 1600; p.evaluate("Msg.cur=null;opened.length=0"); type_(p, long); p.wait_for_timeout(200); last = p.evaluate("State.get().chat.slice(-1)[0]"); ok("100 letters too long" in last["text"] and not last.get("drafts") and not p.evaluate("opened.length"), "too long: she says how much, nothing is cut or opened"); ok(p.evaluate("document.querySelector('#askInput').value") == long, "the words stay in the box")
    if len(sys.argv) > 2: p.screenshot(path=sys.argv[2] + "/long.png")
    p.evaluate("Msg.fromDraft({to:'Sara',text:'c'.repeat(1400)})"); ok(p.evaluate("Msg.cur.text.length") == 1400, "a message of the AI is not cut either")
    p.evaluate("State.get().chat.push({role:'bot',text:'x',drafts:[{to:'Sara',text:'short'}]});UI.renderAsk();Act['draft-edit']({dataset:{i:State.get().chat.length-1,j:0}})"); p.wait_for_timeout(300); p.fill("#dfText", "d" * 1700); p.evaluate("[...document.querySelectorAll('#sheet button')].find(b=>b.innerText.trim()==='Save').click()"); p.wait_for_timeout(300); ok(p.evaluate("UI.sheetOpen&&document.querySelector('#dfText').value.length") == 1700 and "200 letters too long" in toast(p), "Change: too long is said, not cut"); p.context.close()

try:
  with sync_playwright() as pw:
    b = pw.chromium.launch()
    only = sys.argv[3].split(",") if len(sys.argv) > 3 else []
    for n, f in (("06 numbers", numbers), ("07 names of medicines", medicine), ("08 a voice on this device", local_voice), ("19 a typed draft", draft), ("20 stop listening", stop_talk), ("21 and 22 the talk in the app", app_talk), ("42 long messages", long_message)):
        if not only or n[:2] in only: part(n, f, b)
    # 23: Kotlin cannot run here, so the order is read in the code: the answer to the microphone question gets the missing files, then starts
    k = (ROOT / "android/app/src/main/java/com/jpsums/himma/MainActivity.kt").read_text(encoding="utf8"); g = k[k.index("override fun onRequestPermissionsResult"):]; g = g[g.index("REQ_PERMS"):].split("\n")[0]; f = k.split("private fun wakeFiles()")[1].split("\n    }")[0] if "private fun wakeFiles()" in k else ""
    ok("wakeFiles()" in g and g.index("wakeFiles()") < g.index("startWake()") and "RECORD_AUDIO" in f and "WakeWordService.download(this)" in f, "23: after the permission the missing listener is downloaded, then started")
    ok(not errors, f"no page errors {errors[:3]}")
finally: srv.kill()
print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
