#!/usr/bin/env python3
"""A talk that flows like a call (src/flow.js): she speaks while the answer is still being written, says "One moment." when it takes long, never says
a sentence twice, stops when a person talks over her, and listens again. Website and Android with pretend voices, microphones and a pretend AI."""
import subprocess, sys, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]; SCHEME = sys.argv[1] if len(sys.argv) > 1 else "dark"; PORT = 8893
srv = subprocess.Popen(["node", "test/dev_server.mjs", str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.5); bad = []; errors = []
def ok(c, n): print(("  ok   " if c else "  FAIL ") + n); c or bad.append(n)
AI = """window.log=[];window.T0=0;const T=()=>Date.now()-T0;window.plan={say:600,all:2500,look:0};window.reply={message:'Today is calm.',steps:['Eat','Play'],questions:['Shall we play?'],choices:['Yes','No'],actions:[]};
const F=window.fetch;window.fetch=async(u,o)=>{u=String(u);if(!u.includes('/api/agent'))return F(u,o);if(!o||o.method!=='POST')return new Response(JSON.stringify({ok:true,service:'himma-agent',hasKey:true}),{headers:{'content-type':'application/json'}});
 const b=JSON.parse(o.body);log.push(['ask',b.message,!!b.stream]);T0=Date.now();const e=new TextEncoder(),p={...plan},r={...reply},S=x=>e.encode(JSON.stringify(x)+'\\n');
 return new Response(new ReadableStream({async start(c){const w=ms=>new Promise(f=>setTimeout(f,ms));if(p.look){await w(p.look);c.enqueue(S({doing:'look'}))}if(p.fail){await w(p.say);c.enqueue(S({ok:false,status:502,error:'The AI is resting.'}));c.close();return}await w(p.say-(p.look||0));if(!p.quiet)c.enqueue(S({say:r.message}));await w(p.all-p.say);c.enqueue(S({ok:true,...r,status:200}));c.close()}}),{headers:{'content-type':'application/x-ndjson'}})};"""
WEB = AI + """window.recs=[];window.SpeechRecognition=class{constructor(){recs.push(this)}start(){setTimeout(()=>this.onstart&&this.onstart(),5);this.on=true}abort(){this.on=false;const f=this.onend;setTimeout(()=>f&&f(),5)}stop(){}};
Object.defineProperty(window,'speechSynthesis',{value:{speak(){throw Error('Device speech')}}});
window.R=()=>recs[recs.length-1];window.word=(t)=>R().onresult({results:[Object.assign([{transcript:t,confidence:.9}],{isFinal:true})]});"""
APP = AI + """window.calls=[];const rec=n=>(...a)=>{calls.push([n,...a])};let tm=0;window.HimmaAndroid=Object.assign(Object.fromEntries(['listen','listenMore','stopListening','beep','endConversation','pauseWake','bargeStart','bargeStop','earsStart','earsStop','vibrate'].map(n=>[n,rec(n)])),{stopSpeaking(){clearTimeout(tm)},speak(){throw Error('Device speech')},wakeStatus:()=>'{}',isLocked:()=>false,version:()=>'t',crashReport:()=>'null',crashSeen:()=>0,canOverlay:()=>true,batteryOk:()=>true,micAllowed:()=>true});"""
APP += "{const l=HimmaAndroid.listen;HimmaAndroid.listen=function(){l.apply(this,arguments);setTimeout(()=>HimmaNative.onListening&&HimmaNative.onListening(),5)}}"   # the phone says when its microphone is really open
def fresh(b, init, phone=False):
    c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=phone, has_touch=phone); c.add_init_script(init); p = c.new_page(); p.on("pageerror", lambda e: errors.append(str(e)[:200]))
    p.goto(f"http://127.0.0.1:{PORT}/index.html"); p.wait_for_timeout(300); p.evaluate("s=>{Demo.load();State.get().person.age='28';Object.assign(State.get().settings,{lang:'en',theme:s,nowCard:false,brief:false,aiConsent:true,liveVoice:true,liveVoiceV:2,handDone:true});State.get().chat=[];State.saveNow()}", SCHEME); p.reload(); p.wait_for_timeout(700); p.evaluate("""() => {
      UI.go('ask');log.length=0;
      // Fixed clips and the mocked Deepgram answer both pass through the
      // same player. Control duration so interruptions are reproducible.
      Know.load=async()=>{}; Natural.ready=async()=>true;
      Natural.get=async(text,lang)=>{if(lang!=='en')throw Error('Wrong language');return new Blob([text])};
      Natural.sound=function(blob,text){
        return new Promise(resolve=>{
          log.push(['say',text,Date.now()-window.T0]); this.heard=true; Speech.cue('start',text);
          const finish=()=>{clearTimeout(timer);this.cut=null;Speech.cue('end');resolve()};
          const timer=setTimeout(()=>{log.push(['end',text,Date.now()-window.T0]);finish()},window.LONG||500);
          this.cut=finish;
        });
      };
    }"""); return p
says = lambda p: [x[1] for x in p.evaluate("log") if x[0] == "say"]
try:
  with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-webgl'])
    for name, init in (("website", WEB), ("Android", APP)):
        app = name == "Android"; print(name); p = fresh(b, init, app); heard = (lambda t: p.evaluate("t=>HimmaNative.onHeard(t)", t)) if app else (lambda t: p.evaluate("t=>word(t)", t))
        def ask(t, wait=0):
            if not p.evaluate("Mic.active"): p.click("#bigMic") if p.evaluate("Himma.front") else p.evaluate("Act.mic(document.querySelector('#micBtn'))")
            p.wait_for_timeout(60); p.evaluate("log.length=0"); t0 = time.time(); heard(t); p.wait_for_function("log.some(x=>x[0]==='ask')", timeout=5000); return time.time() - t0
        w = ask("how is our day going"); ok(.8 < w < 1.9, f"asked {w:.1f} seconds after the last word"); ok(p.evaluate("log.find(x=>x[0]==='ask')[2]"), "the answer comes in parts")
        p.wait_for_function("log.some(x=>x[0]==='say')"); at = p.evaluate("log.find(x=>x[0]==='say')[2]"); ok(says(p) == ["Today is calm."] and at < 1100, f"her first sentence starts after {at} ms, long before the whole answer (2500)")
        ok("Today is calm." in p.evaluate("document.querySelector('#chat').innerText") and p.evaluate("Agent.busy"), "and it is on the screen already"); p.wait_for_function("Mic.active", timeout=9000)
        s = " ".join(says(p)); ok(s.count("Today is calm.") == 1 and "Shall we play?" in s and "1. Eat." in s, "the rest follows, nothing is said twice"); ok(len(p.evaluate("State.get().chat")) == 2, "one answer in the chat"); ok(True, "she listens again by herself"); ok(p.evaluate("Wait.ms") == 20000, "and stays 20 seconds")
        # a short answer: nothing is left to say
        p.evaluate("reply={message:'Yes, you did well.',steps:[],questions:[],choices:[],actions:[]};plan={say:300,all:1600,look:0}"); ask("did we do well"); p.wait_for_function("log.some(x=>x[0]==='end')"); p.wait_for_function("Mic.active", timeout=6000); ok(says(p) == ["Yes, you did well."], "a short answer is said once, then she listens")
        # slow
        p.evaluate("plan={say:4200,all:4300,look:0}"); ask("did we do well again"); p.wait_for_function("log.filter(x=>x[0]==='say').length>1", timeout=8000); l = p.evaluate("log.filter(x=>x[0]==='say')"); ok(l[0][1] == "One moment." and l[0][2] < 3000 and l[1][1] == "Yes, you did well.", f"slow: 'One moment.' after {l[0][2]} ms, then the answer"); p.wait_for_function("Mic.active", timeout=6000)
        p.evaluate("plan={say:1500,all:1600,look:400}"); ask("is it a good idea"); p.wait_for_function("log.filter(x=>x[0]==='say').length>1", timeout=8000); ok(says(p)[0] == "Let me look.", "searching: 'Let me look.'"); p.wait_for_function("Mic.active", timeout=6000)
        # the AI fails
        p.evaluate("plan={say:500,all:600,fail:true}"); ask("who made this day"); p.wait_for_function("log.some(x=>x[0]==='say')", timeout=6000); ok("The AI is resting." in says(p)[0] or "The AI is resting." in p.evaluate("State.get().chat.slice(-1)[0].text"), "an error is said in plain words"); p.wait_for_function("Mic.active", timeout=8000)
        # an older server sends one normal answer
        p.evaluate("window._f=window.fetch;window.fetch=async(u,o)=>{if(String(u).includes('/api/agent')&&o&&o.method==='POST'){log.push(['ask','',true]);T0=Date.now();return new Response(JSON.stringify({ok:true,message:'A normal answer.',actions:[]}),{headers:{'content-type':'application/json'}})}return _f(u,o)}"); ask("good to see you once more"); p.wait_for_function("log.some(x=>x[0]==='end')", timeout=6000); ok(says(p) == ["A normal answer."], "an older server still works"); p.wait_for_function("Mic.active", timeout=6000); p.evaluate("window.fetch=_f;0")
        # interrupted
        p.evaluate("window.LONG=4000;reply={message:'This is a long answer about our day.',steps:['One','Two'],questions:[],choices:[],actions:[]};plan={say:300,all:900,look:0}"); ask("how was the week"); p.wait_for_function("!Agent.busy&&Speech.speaking"); p.wait_for_timeout(300)
        if app: p.wait_for_function("Speech.voicing&&Date.now()-Hands.partAt>950")   # changed: in the first moment of each part a loud sound does not count (her own voice)
        if app:
            ok(p.evaluate("calls.some(c=>c[0]==='earsStart')"), "the phone listens for a voice over hers"); p.evaluate("calls.length=0;HimmaNative.onVoice()"); p.wait_for_timeout(300); ok(not p.evaluate("Speech.speaking") and p.evaluate("Mic.active") and p.evaluate("calls.some(c=>c[0]==='earsStop')"), "a voice: she is quiet at once and listens")
            n = len(says(p)); p.wait_for_timeout(700); ok(len(says(p)) == n, "the rest of that answer stays silent"); p.evaluate("LONG=500;log.length=0"); p.evaluate("HimmaNative.onPartial('wait')"); p.wait_for_timeout(400); ok(p.evaluate("Hands.false_") == 0, "a real voice"); ask("tell a story then" if False else "is it nice"); p.wait_for_function("Mic.active", timeout=9000); ok(True, "and the talk goes on")
            p.evaluate("LONG=4000"); 
            for i in range(2):   # changed: no word after the sound = a false alarm after about 2 seconds, and she goes on with her answer by herself
                ask("is it nice"); p.wait_for_function("!Agent.busy&&Speech.speaking&&Speech.voicing&&Date.now()-Hands.partAt>950"); n = len(says(p)); p.evaluate("HimmaNative.onVoice()"); p.wait_for_function("Hands.false_>%d" % i, timeout=4000); p.wait_for_function("Speech.speaking", timeout=2000); ok(len(says(p)) == n + 1, "no word after the sound: she goes on with her answer"); p.wait_for_function("Mic.active", timeout=12000)
            ok(p.evaluate("Hands.false_") == 2, "two false alarms"); p.evaluate("calls.length=0"); ask("is it nice"); p.wait_for_function("Speech.speaking&&Speech.voicing"); p.wait_for_timeout(200); ok(p.evaluate("calls.some(c=>c[0]==='bargeStart')&&!calls.some(c=>c[0]==='earsStart')"), "then only the words stop, wait and cancel"); p.evaluate("Hands.stop()")
            p.wait_for_timeout(300); ok(not p.evaluate("Mic.active||Speech.speaking||Flow.on||Flow.busy"), "Stop ends everything")
        else:
            p.evaluate("Speech.stop()"); p.wait_for_timeout(400); n = len(says(p)); p.wait_for_timeout(700); ok(len(says(p)) == n and not p.evaluate("Speech.speaking"), "Stop: the rest stays silent")
        # stop while the answer is still being written
        p.evaluate("window.LONG=1500;plan={say:300,all:2500,look:0}"); ask("how was the month"); p.wait_for_function("Speech.speaking"); p.wait_for_timeout(200); p.evaluate("window.Hands?Hands.stop():Speech.stop()"); n = len(says(p)); p.wait_for_timeout(2800); ok(len(says(p)) == n and not p.evaluate("Agent.busy"), "stopped early: nothing is said later, the answer is on the screen")
        # stopped, and the microphone tapped again at once: the old answer that still arrives is not said over the person
        p.evaluate("window.LONG=1500;plan={say:300,all:1700,look:0}"); ask("how was the day"); p.wait_for_function("Speech.speaking"); p.wait_for_timeout(100); p.evaluate("window.Hands?Hands.stop():Speech.stop()"); n = len(says(p)); p.wait_for_timeout(150); p.evaluate("Mic.active||Act.mic(document.querySelector('#micBtn'))"); p.wait_for_timeout(2600); ok(len(says(p)) == n and p.evaluate("Mic.active&&!Agent.busy&&!Speech.speaking"), "stopped and a new tap at once: she listens, the old answer stays silent"); p.context.close()
    print("typing"); p = fresh(b, WEB); p.evaluate("Himma.leave();const i=document.querySelector('#askInput');i.value='how is our day going';Act.send();0"); p.wait_for_function("Flow.early"); ok("Today is calm." in p.evaluate("document.querySelector('#chat').innerText"), "the first sentence shows early"); p.wait_for_function("!Agent.busy"); ok(not says(p), "typed: she does not speak"); p.context.close()
    ok(not errors, f"no page errors {errors[:3]}")
finally: srv.kill()
print("FAILED" if bad else "ALL OK", bad); sys.exit(bool(bad))
