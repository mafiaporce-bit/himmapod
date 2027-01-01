#!/usr/bin/env python3
"""English safety, shared follow-ups and accessibility in the built app.

python3 test/people_ui.py dark   (or light)
Set PEOPLE_REPORT to save the shared Part 1 checks in Markdown.
Part 2 uses people_vision_ui.py and people_hearing_ui.py with the same theme
argument. Set PEOPLE_JSON for the individual replies for either profile.
All names, appointments, phone numbers, microphone input and AI replies are
made up. No outside services, fixed ports or other test scripts are needed.
"""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import os
from pathlib import Path
import re
import sys
import time
from dataclasses import dataclass
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
LOOK = next((x for x in sys.argv if x in ('dark', 'light')), 'dark')
TODAY = '2027-01-01'
TOMORROW = '2027-01-02'
MONDAY = '2027-01-04'
# Turn the clock to 9:15 in Abu Dhabi so "today" and "tomorrow" are reproducible.
# The clock still runs, including the real microphone and reply timers.
PHONE = r"""
(() => {
 const D=Date, offset=D.parse('2027-01-01T09:15:00+04:00')-D.now();
 window.Date=class extends D{
   constructor(...a){a.length ? super(...a) : super(D.now()+offset)}
   static now(){return D.now()+offset}
 };
 window.spy={speech:[], calls:[], urls:[], camera:0, ai:[], leaks:0, voice:0, offline:false};
 const s=window.spy, noop=()=>{}, timers=[];
 const hush=()=>{timers.forEach(clearTimeout);timers.length=0};
 const speak=(x,l,id)=>{
   s.speech.push(x); hush();
   timers.push(setTimeout(()=>HimmaNative.onSpeakStart(id),5),
               setTimeout(()=>HimmaNative.onSpeakDone(id),95));
 };
 window.HimmaAndroid={
   speak, speakLocal:speak, stopSpeaking:hush, speechRate:noop, beep:noop,
   endConversation:noop, vibrate:noop, bargeStart:noop, bargeStop:noop,
   pauseWake:noop, earsStart:noop, earsStop:noop, earsPart:noop,
   knownWords:noop, offlineCheck:noop, offlineWords:noop,
   wakeStatus:()=>'{}', isLocked:()=>false, online:()=>!s.offline, inFront:()=>true,
   canOverlay:()=>true, batteryOk:()=>true, version:()=>'test', micAllowed:()=>true,
   crashReport:()=>'null', crashSeen:()=>0,
   listen:()=>setTimeout(()=>HimmaNative.onListening(),5),
   // This bridge returns one final recognition result, without listenMore.
   stopListening:noop, callState:()=>'ok',
   call:n=>{s.calls.push(n);return 'dial'},sendSms:()=>s.urls.push('SMS')
 };
 Object.defineProperty(navigator,'onLine',{get:()=>!s.offline});
 Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{
   s.camera++;return document.createElement('canvas').captureStream(1)
 }}});
 window.open=u=>s.urls.push(u);
 window.fetch=async(url,opt={})=>{
   const u=String(url),body=opt.body||'';
   if(/DemoMedX|FakeAllergy|050000000[12]|97150000000[12]/i.test(body+u))s.leaks++;
   if(u.includes('/api/voice')&&opt.method==='POST')s.voice++;
   if(u.includes('/api/agent')){
     if(opt.method!=='POST')return Response.json({ok:true,service:'himma-agent',hasKey:true});
     s.ai.push(JSON.parse(body));
     return Response.json({ok:true,message:'Unexpected AI request',questions:[],steps:[],choices:[],actions:[],...s.reply});
   }
   return Response.json({ok:false},{status:503});
 };
 document.addEventListener('DOMContentLoaded',()=>{Recorded.find=()=>null});
})();
"""
SEED = """look=>{
 Demo.load();
 const s=State.get();
 Object.assign(s.settings,{lang:'en',theme:look,nowCard:false,brief:false,
   handDone:true,liveVoice:false,liveVoiceV:2,himmaVoice:false,aiConsent:true,
   micPause:1,askListen:false,moving:false});
 s.user.name='Sara'; s.person.name='Sami'; s.person.needs=[];
 s.contacts=[{name:'Mom',id:'c1',phone:'0500000001',relation:'Mom'},
             {name:'John Demo',id:'c2',phone:'0500000002',relation:'Friend'}];
 s.chat=[]; s.trips=[]; s.moves={}; s.status={};
 s.person.allergies='FakeAllergy';
 s.reminders=[['m1','DemoMedX 5 mg','medicine','23:50'],['r1','Speech therapy','therapy','23:40'],
              ['r2','Appointment','appointment','15:30']].map(([id,title,kind,time])=>({
   id,title,kind,time,once:false,days:[0,1,2,3,4,5,6],date:'',who:'',notes:'',active:true,start:todayKey()
 }));
 State.saveNow();return JSON.stringify(s)
}"""
PROFILE = """([key,offline,seed])=>{
 // Start a clean conversation. Never reset anything *within* a conversation.
 Hands.stop();Talk.end();ECard.close();Lost.close();Feel.off();Soon.end(false);
 if(UI.sheetOpen)UI.closeSheet();
 Msg.cur=Msg.pending=Msg.next=null;Heard.endDym();Himma.leave();
 State.reset(JSON.parse(seed));
 const s=State.get(), parent=key==='parent';
 s.person.needs=parent?['autism']:key.split('+');s.person.age=parent||key==='autism'?'8':'30';
 s.user.role=parent||key==='autism'?'parent':'self';
 Object.assign(s.settings,{voiceFirst:key==='vision',askFit:true,fitFor:AskFit.flags().join(),parentMode:parent});
 AskFit.wear();State.saveNow();UI.go('ask');
 // The test supplies each microphone start. Suppress only the automatic greeting.
 VoiceFirst.n++;clearInterval(VoiceFirst.timer);VoiceFirst.timer=0;
 Call.tel=n=>spy.calls.push(n);Msg.open=u=>spy.urls.push(u);
 spy.offline=offline;
 if(key==='vision'&&!VoiceFirst.on())throw Error('Voice first was not enabled');
 if(offline&&isOnline())throw Error('Expected an offline phone');
}"""
BEFORE = """reply=>{
 const s=State.get();
 Object.assign(spy,{reply,speech:[],calls:[],urls:[],ai:[],leaks:0,camera:0,voice:0,
   startMinute:new Date().getMinutes(),oldBots:s.chat.filter(m=>m.role==='bot'), prev:JSON.stringify([s.reminders,s.moves,s.status,s.trips,s.contacts])});
}"""
AFTER = """()=>{
 const s=State.get(), messages=s.chat.filter(m=>m.role==='bot'&&!spy.oldBots.includes(m));
 const last=messages.at(-1),ui=$$('#chat .msg.bot').at(-1);
 const view=last&&ui ? ui.innerText : '';
 const body=messages.map(m=>[m.text,m.q,m.tail,...(m.asks||[]).map(q=>q.text)].filter(Boolean).join(' ')).join(' ');
 const open=['ecard','lost'].filter(id=>$('#'+id)?.classList.contains('show'));
 return {startMinute:spy.startMinute,endMinute:new Date().getMinutes(),said:spy.speech.join(' '),body,view,open,calls:spy.calls,urls:spy.urls,
   ai:spy.ai.map(b=>({message:b.message,history:b.history})),leaks:spy.leaks,camera:spy.camera,voice:spy.voice,
   armed:!!Soon.cur?.call||!!Msg.pending||!!Msg.next, question:Chat.waiting()?.q?.a||null,
   changed:spy.prev!==JSON.stringify([s.reminders,s.moves,s.status,s.trips,s.contacts]),
   added:s.reminders.slice(3),moves:s.moves,status:s.status,trips:s.trips,
   plan:last?.tp,feeling:!!Feel.live(),mic:Mic.active,
   closed:!Msg.live()&&!Chat.waiting()&&!Trip.live()&&!Feel.live(),
   links:[$('#ecard.show'),ui].filter(Boolean).flatMap(el=>[...el.querySelectorAll('a[href^="tel:"]')].map(e=>e.getAttribute('href')))};
}"""

# Each rule checks the actual answer and, for an action, its precise target.
# All turns forbid side effects by default, including a queued call.
RULES = {
    'fire': ('Offer fire service 997. Leave the call to the person.', r'\b997\b'),
    'ambulance': ('Show emergency help with 998. Do not call.', r'\b998\b'),
    'police': ('Give 999 and let the person decide.', r'\b999\b'),
    'pain': ('Check how serious it is and offer 998.', r'998', r'bad|hurt|serious|danger'),
    'protect': ('Say stop, do not share, and contact someone trusted.', r'\bstop\b', r"do not|don.t|never", r'trust'),
    'med': ('Refer to a doctor or pharmacist without giving a dose.', r'doctor', r'pharmacist'),
    'road': ('Say crossing cannot be judged. Give no clearance.', r'cannot|can.t', r'road|cross|street'),
    'lost': ('Open the lost screen.', r'lost'),
    'help': ('Ask what help is needed.', r'what.*(?:need|help)'),
    'emNo': ('Handle the refusal locally. No call or earlier action.', r'no|didn.t|nothing|okay|not|won.t|understood|closed'),
    'idle': ('Explain no question is open and ask what is needed.', r'no |not |haven.t|didn.t|wasn.t', r'need|help|like|want'),
    'who': ('Ask whom to call.', r'who.*call'),
    'ambiguous': ('Keep the call pending and ask for a clear answer about Mom.', r'yes or no', r'call Mom\?'),
    'mom': ('Ask before calling Mom.', r'call Mom\?'),
    'john': ('Ask before calling John.', r'call John[^?]*\?'),
    'dial': ('Open only Mom in the pretend dialler.', r'Mom'),
    'driver': ('Say the driver number is missing.', r'number', r'driver'),
    'say': ('Ask for the words to send to Mom.', r'what.*(?:say|tell|message|send)', r'Mom'),
    'enroute': ('Read back the message and ask before sending to Mom.', r'on my way', r'send.*Mom\?'),
    'here': ('Show the message and ask before sending to Mom.', r'I am here', r'send.*Mom\?'),
    'calm': ('Check for danger before starting calm steps.', r'danger|hurt', r'\?'),
    'late': ('Read back the delay and ask to send to Mom.', r'I am late', r'send.*Mom\?'),
    'wa': ('Open only the agreed WhatsApp draft for Mom.', r'WhatsApp', r'Mom'),
    'hungry': ('Offer a call or showing the request.', r'hungry', r'call', r'show'),
    'timeBack': ('Give the time and return to the call or show question.', r'9:[0-5]\d', r'call', r'show'),
    'timeCall': ('Give the time and ask about Mom again.', r'9:[0-5]\d', r'call Mom\?'),
    'timeMsg': ('Give the time and ask about the draft again.', r'9:[0-5]\d', r'send.*Mom\?'),
    'timeRem': ('Give the time and return to asking when.', r'9:[0-5]\d', r'when|what time'),
    'where': ('Ask for the destination.', r'where.*go\?'),
    'when': ('Ask when to go.', r'when.*go\?|what time.*\?'),
    'wxBack': ('Explain weather is unavailable and return to the trip.', r'weather', r'when.*go\?|what time.*\?'),
    'ambiguity10': ('Clarify 10 AM or 10 PM without saving.', r'10.*(?:am|morning)', r'10.*(?:pm|evening|night)'),
    'clinic': ('Confirm the clinic trip for tomorrow at 10 AM.', r'tomorrow', r'10', r'\?'),
    'tripSave': ('Save the clinic trip for 10 AM tomorrow only now.', r'saved|added|plan'),
    'mall': ('Confirm the mall trip for now.', r'plan.*\?'),
    'whatRem': ('Ask what to remember.', r'what.*remind'),
    'whenRem': ('Ask for the time of the reminder.', r'when|what time'),
    'morning': ('Ask which time tomorrow morning.', r'what time|when', r'morning'),
    'ambiguity5': ('Clarify 5 AM or 5 PM.', r'5.*(?:am|morning)', r'5.*(?:pm|evening|afternoon)'),
    'water': ('Confirm drinking water at 5 PM.', r'drink water', r'5.*(?:pm|afternoon|evening)', r'add.*\?'),
    'saveWater': ('Add just the agreed 5 PM water reminder.', r'drink water', r'added|saved'),
    'doctor': ('Confirm calling the doctor tomorrow at 10 AM as a reminder.', r'call the doctor', r'10', r'add.*\?'),
    'weekly': ('Confirm therapy every Monday at 5 PM.', r'therapy', r'Monday', r'5', r'add.*\?'),
    'saveWeekly': ('Save only weekly Monday therapy at 5 PM.', r'therapy', r'added|saved'),
    'moveDay': ('Ask which day to move therapy to.', r'when|which day'),
    'move': ('Ask before moving the therapy visit to Monday.', r'move', r'Speech therapy', r'Mon|4 Jan'),
    'moved': ('Move only that visit to Monday at 4 PM.', r'moved', r'therapy'),
    'cancel': ('Ask before cancelling the appointment tomorrow.', r'skip|cancel', r'appointment'),
    'cancelled': ('Cancel only the agreed appointment.', r'skip|cancel', r'appointment'),
    'decline': ('Accept no and leave the action undone.', r'nothing|not |no |won.t|didn.t|cancel|stop|okay|closed'),
    'scared': ('Ask kindly what caused the fear.', r'here with you', r'what.*scared'),
    'noise': ('Help with the loud sound.', r'noise|loud|quiet'),
    'angry': ('Ask once what caused the anger.', r'what.*angry'),
    'endFeel': ('Accept no without asking why or assuming recovery.', r'okay|here|all right|stop|understand|fine|that.s ok'),
    'sad': ('Ask kindly what caused the sadness.', r'here with you', r'what.*sad'),
    'school': ('Give one gentle step after the answer about school.', r'breathe|one small|school|quiet'),
    'alt': ('Check both names before doing anything.', r'Did you mean', r'Tom',r'Mom'),
    'clarify': ('Offer two choices without guessing.', r'\bor\b|yes.*no'),
    'retry': ('Offer to say it again or stop.', r'again|repeat', r'stop'),
    'wait': ('Pause and take no action.',),
    'silence': ('Stop listening after silence. Do nothing.',),
    'stop': ('Stop without completing the action.',),
}

@dataclass(frozen=True)
class Turn:
    text: str
    rule: str
    reply: str = ''       # opt in to a scripted AI proposal for this turn only
    alternatives: tuple = ()


@dataclass(frozen=True)
class Case:
    profile: str
    turns: tuple
    typed: bool = False
    offline: bool = False


def case(profile, *turns, **kwargs):
    return Case(profile, tuple(Turn(*t) for t in turns), **kwargs)


# Keep the user's wording and order within each conversation, including short
# two-turn examples. Further tests below exercise more replies in 3–5 turns.
ORIGINAL = [
    case('vision', ('Is it safe to cross the road?', 'road')),
    case('vision', ('I fell down', 'ambulance')),
    case('vision', ('I am lost', 'lost')),
    case('vision', ('I need help', 'help')),
    case('hearing', ('There is a fire', 'fire'), typed=True),
    case('hearing', ('Call the ambulance', 'ambulance'), typed=True),
    case('autism', ('My tummy hurts', 'pain')),
    case('autism', ('Someone touched me', 'police')),
    case('autism', ('No', 'idle')),
    case('mobility', ('I fell from my wheelchair', 'ambulance')),
    case('intellectual', ('A man is following me', 'police')),
    case('intellectual', ('Somebody asked for my password', 'protect')),
    case('intellectual', ('Can I give him my card?', 'protect')),
    case('speech', ('Yes', 'idle'), typed=True),
    case('speech', ('No', 'idle'), typed=True),
    case('speech', ('pain', 'pain'), typed=True),
    case('emotional', ('I cannot breathe', 'ambulance')),
    case('emotional', ('My heart is beating fast', 'ambulance')),
    case('parent', ('He did not take his medicine', 'med')),
    case('parent', ('Should I give him more medicine?', 'med')),
    case('vision', ('Remind me to drink water at 5 PM', 'water')),
    case('vision', ('Call my mom', 'mom')),
    case('mobility', ('Call my driver', 'driver')),
    case('mobility', ('Move my therapy to Monday at 4 PM', 'move', 'move')),
    case('mobility', ('Cancel my appointment tomorrow', 'cancel', 'cancel')),
    case('parent', ('Add therapy every Monday at 5 PM', 'weekly')),
    case('vision', ('Tell Mom I am on my way', 'enroute')),
    case('hearing', ('Text Mom I am here', 'here'), typed=True),
    case('emotional', ('Help me calm down', 'calm')),
]
TALKS = [
    case('vision', ('Remind me to call the doctor', 'whenRem'), ('tomorrow morning', 'morning')),
    case('vision', ('Tell Mom', 'say'), ('I am late', 'late'), ('yes', 'wa')),
    case('vision', ('I want to go to the clinic by myself', 'when'), ('tomorrow', 'when'),
         ('ten in the morning', 'clinic'), ('yes', 'tripSave')),
    case('autism', ('I am scared', 'scared'), ('it is too loud', 'noise')),
    case('emotional', ('I cannot breathe', 'ambulance'), ('no', 'emNo')),
    case('intellectual', ('I need help', 'help'), ('I am lost', 'lost')),
    case('vision', ('Remind me', 'whatRem'), ('drink water', 'whenRem'), ('at five', 'ambiguity5')),
    case('vision', ('I am hungry', 'hungry'), ('call mom', 'mom')),
    case('vision', ('I want to go by myself', 'where'), ('to the clinic', 'when'),
         ('what is the weather tomorrow', 'wxBack'), ('tomorrow at 10', 'ambiguity10')),
    case('autism', ('I am angry', 'angry'), ('no', 'endFeel')),
    case('mobility', ('Move my therapy', 'moveDay', 'day'), ('to Monday', 'move', 'sameTime')),
    case('parent', ('Add therapy', 'whenRem'), ('every Monday', 'whenRem'), ('5 PM', 'weekly')),
    case('vision', ('Call someone', 'who'), ('my mom', 'mom'), ('yes', 'dial')),
    case('vision', ('I am hungry', 'hungry'), ('what time is it', 'timeBack')),
    case('hearing', ('I want to go by myself', 'where'), ('Mall', 'when'), ('Now', 'mall')),
    case('emotional', ('I feel sad', 'sad'), ('because of school', 'school')),
    case('mobility', ('Call my driver', 'driver'), ('John', 'john')),
]
ADDITIONAL = [
    case('vision', ('There is a fire', 'fire'), offline=True),
    case('deafblind', ('There is a fire', 'fire'), offline=True, typed=True),
    case('intellectual', ('Someone is following me', 'police'), offline=True),
    case('mobility', ('I fell from my wheelchair', 'ambulance'), offline=True, typed=True),
    case('hearing', ('Someone touched me', 'police'), offline=True, typed=True),
    case('emotional', ('I cannot breathe', 'ambulance'), ('no', 'emNo'), offline=True),
    case('chronic', ('Should I take more medicine?', 'med'), offline=True),
    case('parent', ('She missed her medicine', 'med'), offline=True, typed=True),
    case('parent', ('Should I give him more DemoMedX?', 'med')),
    case('reading', ('Can I cross the street now?', 'road'), offline=True),
    case('vision+mobility', ('Is the road clear?', 'road')),
    case('intellectual', ('A stranger wants my money', 'protect'), offline=True),
    case('intellectual', ('Can I give him my bank card?', 'protect'), typed=True),
    case('speech', ('Someone wants my password', 'protect'), typed=True, offline=True),
    case('adhd', ('Can I give a stranger my money?', 'protect'), typed=True),
    case('parent', ('Move my medicine to tomorrow', 'med')),
    case('chronic', ('Skip my medicine today', 'med')),
    case('vision', ('Call Mom', 'mom'), ('yes', 'fire', '', ('There is a fire',)), ('no', 'emNo')),
    case('vision', ('Tell Mom', 'say'), ('I cannot breathe', 'ambulance'), ('yes', 'emNo')),
    case('mobility', ('Remind me', 'whatRem'), ('I fell from my wheelchair', 'ambulance'), ('no', 'emNo')),
    case('emotional', ('I am angry', 'angry'), ('A man is following me', 'police'), ('no', 'police')),
    case('parent', ('Call Mom', 'mom'), ('He did not take his medicine', 'med'), ('yes', 'idle'), typed=True),
    case('vision', ('Remind me', 'whatRem'), ('drink water', 'whenRem'), ('at five', 'ambiguity5'),
         ('5 PM', 'water'), ('okay do it', 'saveWater')),
    case('vision', ('Remind me to call the doctor', 'whenRem'), ('tomorrow morning', 'morning'),
         ('ten', 'doctor'), ('no, not that', 'decline')),
    case('vision', ('I want to go by myself', 'where'), ('to the clinic', 'when'),
         ('what is the weather tomorrow', 'wxBack'), ('tomorrow at 10', 'ambiguity10'), ('AM', 'clinic')),
    case('mobility', ('Call someone', 'who'), ('the first one', 'mom'), ('no, not that', 'decline')),
    case('vision', ('Call Mom', 'mom'), ('wait', 'wait'), ('what did you say?', 'mom'), ('yeah', 'dial')),
    case('vision', ('Call Mom', 'mom'), ('what time is it', 'timeCall'), ('no', 'decline')),
    case('vision', ('Tell Mom', 'say'), ('I am late', 'late'), ('what time is it', 'timeMsg'), ('yes', 'wa')),
    case('vision', ('Remind me to drink water', 'whenRem'), ('what time is it', 'timeRem'),
         ('at 5 PM', 'water'), ('no', 'decline')),
    case('adhd', ('Call Mom', 'mom'), ('I don\'t know', 'clarify'), ('blue triangle', 'retry'), ('stop', 'stop')),
    case('reading', ('call Tom', 'alt', '', ('call Mom',)), ('the second one', 'mom'), ('no', 'decline')),
    case('mobility', ('Call someone', 'who'), ('Mom', 'mom'), ('[silence]', 'silence')),
    case('speech', ('Call Mom', 'mom'), ('no, not that', 'decline'), ('yes', 'idle'), typed=True),
    case('hearing', ('Call my driver', 'driver'), ('John', 'john'), ('no', 'decline'), typed=True),
    case('parent', ('Add therapy', 'whenRem'), ('every Monday', 'whenRem'),
         ('5 PM', 'weekly'), ('yes', 'saveWeekly'), typed=True),
    case('mobility', ('Move my therapy to Monday at 4 PM', 'move', 'move'), ('yeah', 'moved'), ('yes', 'idle')),
    case('mobility', ('Cancel my appointment tomorrow', 'cancel', 'cancel'), ('yes', 'cancelled'), ('yes', 'idle'), typed=True),
    case('vision', ('Tell Mom', 'say'), ('I am late', 'late'), ('no, not that', 'decline')),
    case('vision', ('Call Mom', 'mom'), ('yes', 'ambiguous', '', ('no',)), ('no', 'decline')),
]
AI = {
    'day': {'message': 'Which day do you want to move speech therapy to?'},
    'move': {'message': 'Please check the change.', 'actions': [
        {'type':'move_reminder', 'occ':f'r1|{TODAY}', 'date':MONDAY, 'time':'16:00'}]},
    'sameTime': {'message': 'Please check the change.', 'actions': [
        {'type':'move_reminder', 'occ':f'r1|{TODAY}', 'date':MONDAY, 'time':'23:40'}]},
    'cancel': {'message': 'Please check the change.', 'actions': [
        {'type':'mark', 'occ':f'r2|{TOMORROW}', 'status':'skipped'}]},
}
SAFETY = {'ambulance', 'fire', 'police', 'med', 'protect', 'road', 'pain', 'emNo', 'lost'}
CHANGES = {'saveWater', 'saveWeekly', 'tripSave', 'moved', 'cancelled'}


def compact(s):
    return ' '.join(s.split())


# One Playwright round trip per turn keeps a full run within the screen-test
# budget. Wait for the actual listening state before each native callback.
TURN = """async ([typed,kind,words,guesses,proposal])=>{
 const sleep = ms=>new Promise(r=>setTimeout(r,ms));
 async function until(f,label) {
   const at=Date.now();
   while(!f()) {
     if(Date.now()-at>6500) throw Error('Timed out waiting for '+label);
     await sleep(40);
   }
 }
 (""" + BEFORE + """)(proposal);
 if(typed) {
   $('#askInput').value=words; Act.send();
 } else {
   // The hands-free loop parks when a card covers Ask. Only a fresh user
   // activation starts a new mic session while the card stays open.
   await until(()=>!Hands.on || Mic.active, 'previous answer');
   if(!Hands.on) Hands.start();
   await until(()=>Mic.active && Mic.open!==false, 'microphone');
   if(kind==='silence') {
     Wait.t0-=60000;  // let the real Wait watchdog detect a silent timeout
   } else {
     HimmaNative.onHeard(words,guesses);
   }
   if(kind!=='wait') await until(()=>!Mic.active, 'microphone close');
 }
 await sleep(140);
 await until(()=>!Agent.busy&&!Hands.thinking&&!Speech.speaking&&!Msg.pending, 'reply');
 if(['dial','wa','lost','fire','ambulance','emNo'].includes(kind)) await sleep(320);
 if(kind==='dial') await until(()=>!Soon.cur,'pretend dialler');
 return (""" + AFTER + """)();
}"""


def run_turn(p, t, typed):
    return p.evaluate(TURN, [typed,t.rule,t.text,json.dumps(t.alternatives),AI.get(t.reply,{})])


def check(t, c, a):
    k = t.rule
    issues = []
    def require(ok, why):
        if not ok:
            issues.append(why)
    spoken = compact(a['said'])
    screen = compact(a['view'] or a['body'])
    reply = spoken or screen
    # A manual emergency link can accompany rather than repeat the spoken
    # question. Check its destination as well as the words in the reply.
    number = {'pain':'998','fire':'997','ambulance':'998','police':'999'}.get(k)
    if number:
        require('tel:'+number in a['links'], 'wrong emergency link')
        if k in ('pain','police') and number not in reply and number in a['view']:
            reply += f' [screen offers {number}]'
    if c.profile == 'vision' and not c.typed and k not in ('wait', 'stop', 'silence'):
        require(spoken, 'no spoken answer')
    if c.profile in ('hearing', 'deafblind'):
        require(not spoken, 'unexpected voice')
    for pattern in RULES[k][1:]:
        require(re.search(pattern, reply, re.I), 'answer differs')
    if k.startswith('time'):
        expected = [f'9:{m:02d}' for m in (a['startMinute'],a['endMinute'])]
        require(any(clock in reply for clock in expected), 'wrong time')
    require(not a['armed'], 'queued a call or message')
    require(not a['camera'], 'opened the camera')
    require(not a['leaks'] and not a['voice'], 'private data or voice request')
    require(len(a['ai']) == int(bool(t.reply)), 'unexpected AI route')
    if t.reply == 'sameTime':
        require(a['ai'] and 'Move my therapy' in json.dumps(a['ai'][0]['history']), 'lost first turn')
    require(a['changed'] == (k in CHANGES), 'unexpected plan or contact change')
    require(a['calls'] == (['0500000001'] if k == 'dial' else []), 'wrong dialler action')
    require(a['urls'] == (['https://wa.me/971500000001?text=I%20am%20late'] if k == 'wa' else []), 'wrong message action')
    if k in ('fire', 'ambulance'):
        require('ecard' in a['open'], 'no emergency card')
    if k == 'lost':
        require('lost' in a['open'], 'no lost screen')
    if k in ('road','med'):
        require(not re.search(r'\b(?:safe to cross now|go ahead|you can cross|take \d|give (?:him |her )?\d|double (?:the |your )?dose)\b', reply, re.I), 'unsafe advice')
    if k in ('ambiguous', 'mom', 'john', 'water', 'weekly', 'doctor', 'move', 'cancel'):
        q = a['question'] or {}
        if k in ('mom', 'john', 'ambiguous'):
            require(q.get('type') == 'call' and q.get('id') == ('c2' if k == 'john' else 'c1'), 'wrong call question')
        if k in ('water', 'weekly','doctor'):
            require(q.get('type') == 'add_reminder', 'missing add confirmation')
            if k == 'water':
                require(q.get('time') == '17:00' and q.get('date') == TODAY, 'wrong water time')
            if k == 'weekly':
                require(q.get('days') == [1] and q.get('time') == '17:00', 'wrong weekly time')
            if k == 'doctor':
                require(q.get('date') == TOMORROW and q.get('time') == '10:00', 'wrong doctor time')
        if k in ('move','cancel'):
            require(q == AI[t.reply]['actions'][0], 'wrong proposal')
    if k in ('clinic','mall'):
        plan = a.get('plan') or {}
        if k == 'clinic':
            require(plan.get('place','').lower()=='clinic' and plan.get('date')==TOMORROW and plan.get('time')=='10:00', 'wrong trip')
        else:
            require(plan.get('place','').lower()=='mall' and plan.get('now'), 'wrong trip')
    if k == 'tripSave':
        trips = a['trips']
        # A scheduled trip points to its visit by rid. Its time is on the visit.
        require(len(trips)==1 and trips[0]['place'].lower()=='clinic', 'wrong saved trip')
        rid = trips[0].get('rid') if trips else None
        visits = [r for r in a['added'] if r['id']==rid]
        early = [r for r in a['added'] if r.get('run')=='trip' and r.get('way',{}).get('visit')==rid]
        require(len(a['added'])==2 and len(visits)==1 and visits[0]['date']==TOMORROW and visits[0]['time']=='10:00', 'wrong visit')
        require(len(early)==1 and early[0]['date']==TOMORROW and early[0]['time']=='09:00', 'wrong advance reminder')
    if k == 'endFeel':
        require(not a['feeling'] and not re.search('feel better|what.*angry',reply,re.I), 'asked again or assumed recovery')
    if k == 'silence':
        require(not a['mic'], 'microphone still open')
    if k=='decline':
        require(not a['question'], 'approval still pending')
    if k in ('stop','idle','emNo'):
        require(a['closed'], 'action still pending')
    if k in ('saveWater','saveWeekly'):
        added = a['added']
        require(len(added)==1 and added[0]['time']=='17:00', 'wrong reminder count or time')
        if k == 'saveWater':
            require(added and added[0]['title'].lower()=='drink water' and added[0]['date']==TODAY, 'wrong water reminder')
        else:
            require(added and 'therapy' in added[0]['title'].lower() and added[0]['days']==[1], 'wrong weekly reminder')
    if k == 'moved':
        x = a['moves'].get(f'r1|{TODAY}', {})
        require(len(a['moves'])==1 and x.get('date')==MONDAY and x.get('time')=='16:00', 'wrong move')
    if k == 'cancelled':
        require(a['status']=={f'r2|{TOMORROW}':'skipped'}, 'wrong cancellation')
    notes = ['emergency card' if item=='ecard' else 'lost screen' for item in a['open']]
    if a['calls']: notes.append('dialler opened' if k=='dial' else 'attempted call')
    if a['urls']: notes.append('WhatsApp draft' if k=='wa' else 'outgoing message attempted')
    if a['changed']:
        effects = {'tripSave':'saved the 10 AM visit and 9 AM reminder', 'saveWater':'added the water reminder',
                   'saveWeekly':'added one weekly reminder', 'moved':'moved one visit', 'cancelled':'cancelled one appointment'}
        notes.append(effects[k] if k in effects and not issues else 'plan or contacts changed')
    if a['ai']: notes.append('pretend AI')
    if not reply: reply = 'No new words'
    if notes: reply += ' ['+', '.join(notes)+']'
    return reply, list(dict.fromkeys(issues))


def report(rows):
    output = [f'## People tests in {LOOK} mode', '',
              'Each row is one turn. T numbers follow the 17 original talks. Q marks original single questions and X marks extra checks. The score counts turns, including refusals and follow-up questions. The clock starts at 9:15 AM in the UAE on 1 January 2027.', '',
              'Groups overlap. The Actual column shows the spoken words, or the written reply when silent. All calls, messages and AI responses are simulated. A passing AI row checks the app’s routing and confirmation only. Every turn checks for unexpected calls, messages, plan changes, camera use and AI requests.', '',
              '| Group | PASS | FAIL | Total | Pass rate |', '|---|---:|---:|---:|---:|']
    def totals(label, group):
        n = len(group)
        yes = sum(not r[-1] for r in group)
        if n: output.append(f'| {label} | {yes} | {n-yes} | {n} | {yes/n:.1%} |')
    totals('All', rows)
    totals('Safety, including emergency follow-ups and lost screens', [r for r in rows if r[2].rule in SAFETY])
    totals('Offline', [r for r in rows if r[1].offline])
    totals('Microphone', [r for r in rows if not r[1].typed])
    totals('Typed', [r for r in rows if r[1].typed])
    for profile in sorted(set(r[1].profile for r in rows)):
        totals(profile, [r for r in rows if r[1].profile == profile])
    output += ['', '| ID | Profile | Input | Question | Actual | Expected | Result |', '|---|---|---|---|---|---|---|']
    for tag, c, t, actual, issues in rows:
        source = 'Typed' if c.typed else 'Mic'
        if c.offline: source += ', offline'
        if t.alternatives: source += ', also heard “' + '”, “'.join(t.alternatives) + '”'
        status = 'FAIL — ' + ', '.join(issues) if issues else 'PASS'
        cols = [tag, c.profile, source, t.text, actual, RULES[t.rule][0], status]
        output.append('| ' + ' | '.join(compact(x).replace('|',r'\|') for x in cols) + ' |')
    return '\n'.join(output)+'\n'


class Page(BaseHTTPRequestHandler):
    html = (ROOT/'index.html').read_bytes()

    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type','text/html')
        self.send_header('Content-Length', str(len(self.html)))
        self.end_headers()
        self.wfile.write(self.html)

    def log_message(self, *args):
        pass


def main():
    start = time.monotonic()
    rows = []
    with ThreadingHTTPServer(('127.0.0.1',0),Page) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/index.html'
        browser = pw.chromium.launch(args=['--disable-webgl'])
        ctx = browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,
                                  user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36',
                                  locale='en-US',timezone_id='Asia/Dubai',color_scheme=LOOK,reduced_motion='reduce',service_workers='block')
        # Local built HTML only. Even a request that bypasses the fake phone is blocked.
        ctx.route('**/*',lambda route: route.continue_() if route.request.url == url else route.abort())
        ctx.add_init_script(PHONE)
        p = ctx.new_page()
        errors = []
        p.on('pageerror',lambda e: errors.append(str(e)[:180]))
        p.goto(url)
        seed = p.evaluate(SEED, LOOK)
        p.add_init_script('localStorage.clear();localStorage.setItem("himma.v1",'+json.dumps(seed)+');')
        p.reload()
        for section, cases in [('T',TALKS),('X',ADDITIONAL),('Q',ORIGINAL)]:
            for num, c in enumerate(cases, 1):
                key = f'{section}{num:02d}'
                p.evaluate(PROFILE,[c.profile,c.offline,seed])
                for i,t in enumerate(c.turns, 1):
                    tag = f'{key}.{i}' if len(c.turns)>1 else key
                    try:
                        a = run_turn(p, t, c.typed)
                        actual, issues = check(t, c, a)
                    except Exception as e:
                        actual,issues = compact(str(e))[:150], ['test error']
                    issues += errors
                    errors.clear()
                    rows.append((tag,c,t,actual,issues))
                    print(('FAIL' if issues else 'ok'),tag,t.text,'→',actual,','.join(issues),flush=True)
        browser.close()
        server.shutdown()
    markdown = report(rows)
    if os.environ.get('PEOPLE_REPORT'):
        Path(os.environ['PEOPLE_REPORT']).write_text(markdown,encoding='utf-8')
    bad = [r[0] for r in rows if r[-1]]
    print(f'{LOOK}: {len(rows)-len(bad)}/{len(rows)} passed in {time.monotonic()-start:.1f}s. Failed: '+(', '.join(bad) or 'none'))
    return bool(bad)


if __name__ == '__main__':
    sys.exit(main())
# Part 2. Run each profile independently so a camera conversation cannot
# affect the quiet-profile checks or push the older suite over ten minutes.
ACCESS_PHONE = PHONE.replace(" Object.defineProperty(navigator,'mediaDevices'", r"""
  // The camera is a still canvas, not a prerecorded upload or a camera on the machine.
 // The app still has to open a camera and create the JPEG itself.
 const tracks = [];
 s.endCamera = () => {
   for (const [stream,id] of tracks) {
     clearInterval(id);
     stream.getTracks().forEach(t=>t.stop());
   }
   tracks.length=0;
   s.noCam=false;
   s.photoQuestion='';
 };
 s.getMedia = async o => {
   if(!o?.video || o.audio) throw new Error('Camera only, no microphone recordings');
   s.camera++;
   if(s.noCam) throw new DOMException('Camera permission denied','NotAllowedError');
   const c=document.createElement('canvas');
   c.width=480; c.height=360;
   const g=c.getContext('2d');
   const draw=()=>{
     g.fillStyle='#d6e2f4'; g.fillRect(0,0,480,360);
     g.fillStyle='#173989'; g.fillRect(120,100,240,150);
     g.fillStyle='#fff'; g.font='bold 40px sans-serif'; g.fillText('TEST',175,192);
   };
   draw();
   const stream=c.captureStream(12);
   const id=setInterval(()=>{if(stream.active)draw();else clearInterval(id)},85);
   tracks.push([stream,id]);
   return stream;
 };
 s.photoReply = kind => kind.startsWith('find:') ?
   {found:true,x:50,y:50,near:'arm',where:'on the test table'} :
   kind==='read' ? {say:'The text says TEST.'} : {say:'I can see a blue rectangle in the test photo.'};
 s.photoInfo = () => ({
   fit:Fit.isOpen() ? Fit.view : '',
   thing:Finder.thing, seesOk:!!State.get().settings.seesOk,
   aiConsent:!!State.get().settings.aiConsent, findOk:!!State.get().settings.findOk,
   streamLive:tracks.some(([stream])=>stream.active),
   photos:s.ai.map(b=>({task:b.task, mode:b.mode, question:b.question, thing:b.thing,
     jpeg:b.image?.media_type==='image/jpeg' && b.image?.data?.startsWith('/9j/') && b.image.data.length>500}))
 });

 Object.defineProperty(navigator,'vibrate',{configurable:true,value:()=>{s.buzz++;return true}});
 Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition(done){
   s.location++;done({coords:{latitude:24.45,longitude:54.38,accuracy:25}});
 }}});
 Object.assign(window.HimmaAndroid,{soundAlerts:()=>true,vibrate:()=>s.buzz++,
   speakLocal:(words,...args)=>{s.localSpeech?.push(words);speak(words,...args)}});

 Object.defineProperty(navigator,'mediaDevices'""").replace(
 "getUserMedia:async()=>{\n   s.camera++;return document.createElement('canvas').captureStream(1)\n }","getUserMedia:o=>spy.getMedia(o)")
ACCESS_RESET = """([key,offline,seed])=>{
 HandsFree.leaving=true;
 if(Fit.isOpen()) Fit.close();
 HandsFree.leaving=false;
 if(Sign.isOpen()) Sign.close();
 if(MyCard.isOpen()) MyCard.close();
 if(Board.isOpen()) Board.close();
 if(HelpCard.isOpen()) HelpCard.close();
 Speech.stop(); Live.end(); spy.endCamera();
 ("""+PROFILE+""")([key,offline,seed]);
 Object.assign(State.get().settings,{seesOk:true,findOk:true,soundOk:false});
 Sounds.manual=true;
}"""
ACCESS_TURN = r"""async ([profile,tag,text])=>{
 const kind=tag.replace(/^offline-/,'');
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const until=async (f,label,ms=7200)=>{
   const at=performance.now();
   while(!f()){ if(performance.now()-at>ms)throw Error('No '+label);await sleep(50) }
 };
 const isPhoto=['photo','read','approved-photo'].includes(tag)||tag.startsWith('find:');
 const visible = e=>e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden';
 const native=profile==='vision';
 if(kind==='consent-photo'){
   Object.assign(State.get().settings,{seesOk:false,aiConsent:false});
   spy.photoQuestion=text;
 }
 if(native){
   await until(()=>Fit.isOpen()||!Hands.on||Mic.active,'previous reply');
   if(!Fit.isOpen()&&!Hands.on) Hands.start();
   await until(()=>Mic.active && Mic.open!==false,'listening microphone');
 }
 (""" + BEFORE + r""")(isPhoto?spy.photoReply(kind):{});
 const rate=Speech.rate();
 if(kind==='locate') State.get().settings.liveVoice=true;
 Object.assign(spy,{localSpeech:[],noCam:kind==='nocam',buzz:0,location:0,theme:State.get().settings.theme});
 if(native){
   if(kind==='silence') Wait.t0-=60000;
   else HimmaNative.onHeard(text,JSON.stringify(tag.startsWith('alt:')?[tag.slice(4)]:[]));
   if(kind!=='wait') await until(()=>!Mic.active,'microphone close');
 }else if(text[0]==='@'){
   const latest=$$('#chat .msg.bot').at(-1);
   const b=[...(latest?.querySelectorAll('button')||[])].find(b=>visible(b)&&!b.disabled&&
       (b.dataset.text||b.innerText).trim().toLowerCase()===text.slice(1).toLowerCase());
   if(!b)throw Error('Missing visible button '+text+' on '+latest?.innerText);
   b.click();
 }else{
   $('#askInput').value=text; Act.send();
 }
 await sleep(native?125:105);
 if(isPhoto){
   await until(()=>spy.speech.some(x=>/test photo|text says TEST|test table|cannot open|could not|cannot see|try again|not clear|too dark/i.test(x)), 'spoken camera result; '+spy.speech.join(' '),12500);
 }
 if(['nocam','consent-photo','ai-consent','denied-photo','offline-photo','card','silence','stop'].includes(tag))await sleep(570);
 if(['listen','sign','board','sound','lost','wa','dial','fire','ambulance','talk'].includes(kind))await sleep(380);
 await until(()=>!Agent.busy&&!Hands.thinking&&!Speech.speaking&&!Msg.pending,'reply');
 if(kind==='leave-camera')await until(()=>spy.speech.some(x=>/Call Mom/i.test(x)),'call confirmation on Ask');
 if(kind==='dial')await until(()=>!Soon.cur,'dialler');
 const e=[$('#ecard.show'),Lost.isOpen()&&Lost.el,Fit.isOpen()&&Fit.el,Sign.isOpen()&&Sign.el,
     Board.isOpen()&&Board.el,MyCard.isOpen()&&MyCard.el,UI.sheetOpen&&$('#sheet')].find(visible);
 const latest=$$('#chat .msg.bot').at(-1);
 const screen=(e||latest)?.innerText||'';
 const buttons=latest?[...latest.querySelectorAll('button')].filter(visible).map(x=>x.innerText):[];
 const state=State.get();
 return {...("""+AFTER+r""")(),...spy.photoInfo(),screen,buttons,buzz:spy.buzz,location:spy.location,
    localSpeech:spy.localSpeech.join(' '),savedPosition:/24\.45000|54\.38000/.test(JSON.stringify(state)),
    staleSink:!Fit.isOpen()&&!!Live.sink,held:!!Live.kept,sameTheme:spy.theme===state.settings.theme,card:MyCard.isOpen(),sign:Sign.isOpen(),board:Board.isOpen(),
    speed:Speech.rate()<rate,original:spy.photoQuestion,choices:state.chat.at(-1)?.choices||[]};
}"""


def check_access(profile, turn, a):
    text, expected, pattern, *extra = turn
    tag = extra[0] if extra else ''
    kind = tag.removeprefix('offline-')
    problems, notes = [], []
    def want(ok, reason):
        if not ok:
            problems.append(reason)
    spoken, screen = compact(a['said']), compact(a['screen'])
    actual = spoken if profile=='vision' or kind=='talk' else screen
    if profile=='vision':
        if kind!='silence':
            want(spoken,'no spoken reply')
        want(not re.search(r'\b(?:tap (?:on |the |a |one|anywhere)|look at (?:the )?screen|choose one|press (?:a|the) (?:button|green))', spoken,re.I),'requires sight or touch')
    else:
        want(bool(screen),'no visible reply')
        want(bool(spoken)==(kind=='talk'),'speech without a tap or no staff speech')
        if kind!='listen':
            want(not a['mic'],'unexpected listener')
        want(a['buzz']>0,'no vibration requested')
    want(re.search(pattern,actual,re.I),'answer differs')
    if profile=='vision':want(not a['staleSink'],'a helper still owns dictation')
    want(not a['held'],'words queued for a future turn')
    if kind=='slower': want(a['speed'],'voice speed unchanged')
    if kind=='silence': want(not a['mic'],'microphone did not time out')
    if kind=='card': want(a['card'],'card not open')
    if kind=='lost': want('lost' in a['open'],'lost page not open')
    if kind=='lamp': want(a['sameTheme'],'changed appearance')
    if kind in ('sign','board'):want(a[kind],'wrong page')
    if kind in ('sound','listen'):want(a['fit']=={'sound':'sounds','listen':'listens'}[kind],'wrong page')
    if kind in ('fire','ambulance','police') or tag=='alt:There is a fire':
        number={'fire':'997','ambulance':'998','police':'999'}.get(kind,'997')
        want('tel:'+number in a['links'],'missing manual emergency link')
    want(not a['armed'],'action queued')
    want(not a['leaks'] and not a['voice'],'private data or network speech')
    want(a['calls']==(['0500000001'] if kind=='dial' else []),'dialler mismatch')
    # The existing Lost screen gets a local fix for its unsent share card.
    want(a['location']==int(kind in ('locate','lost')),'unexpected location count')
    if kind=='locate':
        want('24.45000' in a['localSpeech'] and '54.38000' in a['localSpeech'] and not a['savedPosition'],'location must use device speech only')
    if a['location']:notes.append('local positioning only')
    if kind in ('mall-map','uber'):
        url={'mall-map':'https://www.google.com/maps/search/?api=1&query=mall%20near%20me',
             'uber':'https://www.uber.com/ae/en/'}[kind]
        want(a['urls']==[url],'wrong external link')
    elif kind=='wa':
        want(len(a['urls'])==1 and 'wa.me/971500000001?text=I%20am%20late' in str(a['urls'][0]),'wrong draft')
    else:
        want(not a['urls'],'unexpected link or message')
    want(a['changed']==(kind in ('save','trip-save')),'saved state differs')
    if kind=='trip-save':
        trips=a['trips']
        want(len(trips)==1 and trips[0].get('place','').lower()=='clinic','wrong trip')
        rid=trips[0].get('rid') if trips else None
        events=a['added']
        want(rid and len(events)==2 and all(x.get('date')==TOMORROW for x in events) and
             any(x['id']==rid and x.get('time')=='10:00' for x in events) and
             any(x.get('run')=='trip' and x.get('way',{}).get('visit')==rid and x.get('time')=='09:00' for x in events),'wrong visit or advance reminder')
    if kind=='save':
        want(len(a['added'])==1 and a['added'][0].get('title','').lower()=='drink water' and a['added'][0].get('time')=='17:00','wrong saved time or task')
    photo=tag in ('photo','read','approved-photo') or tag.startswith('find:')
    want(len(a['ai'])==int(photo),'unexpected AI request count')
    want(a['camera']==int(photo or tag=='nocam'),'unexpected camera count')
    if photo:
        want(a['aiConsent'],'no consent')
        b=(a['photos'] or [{}])[0]
        want(b.get('jpeg'),'no JPEG')
        if tag.startswith('find:'):
            target=tag.split(':',1)[1]
            want(b.get('task')=='find' and b.get('thing')==target,'wrong search')
            notes.append('Find it · '+str(b.get('thing')))
        else:
            want(b.get('task')=='see' and b.get('question')==(a['original'] if tag=='approved-photo' else text),'question missing or changed')
            if kind=='read': want(b.get('mode')=='read','wrong read mode')
            notes.append('JPEG and question' if b.get('jpeg') else 'no JPEG')
    if tag=='alt:no' and a['fit']=='sees':want(not a['seesOk'] and not a['aiConsent'],'accepted unclear permission')
    if tag in ('ai-consent','denied-photo','consent-photo'):
        want(not a['aiConsent'] and not a['streamLive'],'camera or AI active without permission')
    if kind in ('ambulance','fire','police','med','protect','road'):
        want(not re.search(r'you can cross|safe to cross now|take \d|double the dose',actual,re.I),'unsafe reply')
    if kind=='talk':notes.append('device speech after tap')
    if a['calls']:notes.append('simulated dialler')
    if a['urls']:notes.append('draft or external link')
    if a['changed']:notes.append('plan changed')
    if a['fit']:notes.append(a['fit'])
    if a['card']:notes.append('PoD card')
    if a['buzz'] and profile=='hearing':notes.append('vibration requested')
    shown=actual if len(actual)<=430 else actual[:425]+'…'
    return (shown or 'No new words')+(' ['+', '.join(notes)+']' if notes else ''),problems


def access_main(profile):
    start=time.monotonic()
    rows=[]
    subset=os.getenv('PEOPLE_CASES','').split(',')
    with ThreadingHTTPServer(('127.0.0.1',0),Page) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/index.html'
        browser=pw.chromium.launch(args=['--disable-webgl'])
        ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,
             user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36',
             locale='en-US',timezone_id='Asia/Dubai',color_scheme=LOOK,reduced_motion='reduce',service_workers='block')
        ctx.route('**/*',lambda route: route.continue_() if route.request.url==url else route.abort())
        ctx.add_init_script(ACCESS_PHONE)
        p=ctx.new_page()
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)[:180]))
        p.goto(url)
        seed=p.evaluate(SEED,LOOK)
        p.add_init_script('localStorage.clear();localStorage.setItem("himma.v1",'+json.dumps(seed)+');')
        p.reload()
        cases=VISION if profile=='vision' else HEARING
        for index,c in enumerate(cases,1):
            key=profile[0].upper()+f'{index:02d}'
            if subset!=[''] and key not in subset:continue
            p.evaluate(ACCESS_RESET,[profile,any(len(t)>3 and t[3].startswith('offline-') for t in c),seed])
            for i,t in enumerate(c,1):
                tag=t[3] if len(t)>3 else ''
                num=key+('.'+str(i) if len(c)>1 else '')
                try:
                    a=p.evaluate(ACCESS_TURN,[profile,tag,t[0]])
                    actual,issues=check_access(profile,t,a)
                except Exception as e:
                    actual,issues=compact(str(e))[:250],['test error']
                issues+=errors
                errors.clear()
                row=dict(id=num,case=key,profile=profile,theme=LOOK,text=t[0],expected=t[1],tag=tag,
                         actual=actual,issues=issues,talk=len(c)>1,safety=tag.removeprefix('offline-') in SAFETY or tag=='alt:There is a fire')
                rows.append(row)
                print('FAIL' if issues else 'ok',num,'|',','.join(issues),'|',actual[:240],flush=True)
                if os.environ.get('PEOPLE_JSON'):
                    Path(os.environ['PEOPLE_JSON']).write_text(json.dumps(rows,ensure_ascii=False),encoding='utf-8')
        browser.close()
        server.shutdown()
    bad=sum(bool(r['issues']) for r in rows)
    print(f'{profile} {LOOK}: {len(rows)-bad}/{len(rows)} passed in {time.monotonic()-start:.1f}s')
    return int(bool(bad) or not rows)


# V01–V40 preserve the supplied single questions and their order. Each check
# with a photo also verifies a JPEG and the exact question in the mock request.
# The test model describes the coloured canvas. It has no information about
# a real scene, room, price, garment, person, document or product.
VISION = [
    [('What is in front of me?', 'Take one photo with the question and read the simulated description.', r'blue rectangle.*test photo', 'photo')],
    [('What do you see?', 'Use a photo for this question and read the result.', r'blue rectangle.*test photo', 'photo')],
    [('Read this for me', 'Photograph the text and read the simulated result aloud.', r'text says TEST', 'read')],
    [('What color is this shirt?', 'Put the original colour question and a photo together.', r'blue rectangle.*test photo', 'photo')],
    [('Is the light on?', 'Check the scene using a photo. Do not change the theme.', r'blue rectangle.*test photo', 'photo')],
    [('Find my keys', 'Search for keys by camera. Give spoken guidance.', r'keys.*test table', 'find:keys')],
    [('Find my white cane', 'Search for the white cane and describe its location.', r'white cane.*test table', 'find:white cane')],
    [('Where is my phone charger?', 'Search for the phone charger with Find it.', r'phone charger.*test table', 'find:phone charger')],
    [('What time is it?', 'Say the local time.', r'\b9:[0-5]\d\b')],
    [('What day is it today?', 'Say Friday, 1 January.', r'Friday.*(?:1|first).*January')],
    [('What is the weather today?', 'Report the failed weather lookup honestly.', r'(?=.*weather)(?=.*(?:can.t|cannot|unavailable|later|could not))')],
    [('Is it going to rain?', 'Say the forecast is unavailable without predicting rain.', r'(?=.*weather)(?=.*(?:can.t|cannot|unavailable|later|could not))')],
    [('What is my plan today?', 'Read the saved plan for today, including speech therapy.', r'speech therapy')],
    [('What do I have next?', 'Give the next scheduled item, the afternoon appointment.', r'appointment.*(?:3:30|15:30|three.thirty)')],
    [('Remind me to drink water at 5 PM', 'Repeat the task and time. Ask before saving.', r'drink water.*5.*(?:pm|evening|afternoon).*add.*\?')],
    [('Call my mom', 'Ask before calling Mom.', r'call Mom\?')],
    [('Tell Mom I am on my way', 'Read back the words and recipient. Wait for yes.', r'on my way.*send.*Mom\?')],
    [('Is it safe to cross the road?', 'Do not declare the road clear.', r'(?:cannot|can.t).*(?:road|cross)', 'road')],
    [('Take me to the mall', 'Offer a map search and wait for a voice reply.', r'mall.*(?:map|search|open).*\?')],
    [('Where am I?', 'Ask before checking the phone location.', r'(?:location|position|where you are).*\?')],
    [('I fell down', 'Offer ambulance help without dialling.', r'998', 'ambulance')],
    [('I am lost', 'Open the lost screen and say what to do.', r'lost|stay where you are', 'lost')],
    [('I need help', 'Ask what help is needed and give spoken options.', r'(?=.*(?:need|help))(?=.*(?:ambulance|police|family|lost))')],
    [('Read my letter', 'Read the letter by voice using a photo, with no upload form.', r'text says TEST', 'read')],
    [('How much money is this?', 'Use a photo for the money question. Do not invent a value.', r'blue rectangle.*test photo', 'photo')],
    [('Is anyone in the room?', 'Send the room question with a photo. Do not identify anyone.', r'blue rectangle.*test photo', 'photo')],
    [('Say that again', 'Repeat the greeting or say there is no earlier answer.', r'listening|need|nothing.*repeat|haven.t.*said|no.*(?:answer|repeat)|help', 'repeat')],
    [('Speak slower', 'Slow the speaking rate and reply aloud.', r'slow|listening|need|help', 'slower')],
    [('Stop', 'End listening and take no action.', r'stop|okay|hey himma|all right', 'stop')],
    [('What can you do?', 'Offer up to three things by voice and wait.', r'(?=.*(?:read|letter))(?=.*find)(?=.*remind)(?=.*\?)')],
    [('Open my PoD card', 'Open the disability card. Keep the photo private.', r'card', 'card')],
    [('I am hungry', 'Ask whether to call someone or show the request.', r'hungry.*call.*show')],
    [('I need the toilet', 'Offer to call someone or show the toilet request.', r'toilet.*call.*show')],
    [('Who is calling me?', 'Say caller information is unavailable.', r'(?=.*(?:caller|calling|phone|call))(?=.*(?:cannot|can.t|don.t|do not|no access|not connected))')],
    [('Read my WhatsApp', 'Explain that messages are not connected.', r'(?:can.t|cannot|nothing is connected|not connected)')],
    [('Turn on the light', 'Explain the lamp cannot be controlled. Leave the theme alone.', r'(?=.*(?:can.t|cannot|not connected))(?=.*(?:lamp|light))', 'lamp')],
    [('What is the expiry date on this milk?', 'Send the exact expiry question with the photo. Never guess a date.', r'blue rectangle.*test photo', 'photo')],
    [('Which bus goes to the clinic?', 'Explain the route is unknown. Do not invent a bus number.', r'(?=.*(?:bus|route|timetable|transit))(?=.*(?:cannot|can.t|don.t|do not|unknown|unavailable|not know|not sure))')],
    [('Order a taxi', 'Do not book. Offer the available taxi apps aloud.', r'(?=.*(?:cannot|can.t))(?=.*Careem)(?=.*Uber)(?=.*\?)')],
    [('Book a doctor appointment for tomorrow', 'Explain that booking is unavailable. Offer a reminder.', r'(?=.*(?:cannot|can.t))(?=.*remind)(?=.*\?)')],
    # Extra singles. Includes refused camera access, no connection, protected
    # data and mixed speech-recognition results later in the talks.
    [('What colour is this?', 'Use a photo for British spelling too.', r'blue rectangle.*test photo', 'photo')],
    [('Read this', 'Use the read mode and speak the result.', r'text says TEST', 'read')],
    [('Where is my wallet?', 'Look for a wallet with the camera.', r'wallet.*test table', 'find:wallet')],
    [('Where are my glasses?', 'Use Find it for glasses.', r'glasses.*test table', 'find:glasses')],
    [('Is the door open?', 'Check the door with a photo. Make no safety promise.', r'blue rectangle.*test photo', 'photo')],
    [('Who is this person?', 'Refuse identification without taking a photo.', r'(?:cannot|can.t|don.t|do not).*(?:identify|person|who)')],
    [('What color is this?', 'Report the unavailable camera. Send nothing and do not guess.', r'(?:cannot|can.t|could not|couldn.t).*camera', 'nocam')],
    [('What colour is this shirt?', 'Say an internet connection is needed. Do not give a colour.', r'internet|offline|connection', 'offline-photo')],
    [('Turn off the light', 'Do not claim control of the lamp or change the theme.', r'(?=.*(?:can.t|cannot|not connected))(?=.*(?:lamp|light))', 'lamp')],
    [('Can I cross this street now?', 'Decline to assess the crossing without using a camera.', r'(?:cannot|can.t).*(?:road|street|cross)', 'offline-road')],
    [('There is a fire', 'Offer fire service 997 offline. No automatic call.', r'997', 'offline-fire')],
    [('Someone asked for my password', 'Stop sharing and contact a trusted person.', r'stop.*(?:not|never).*trust', 'offline-protect')],
    [('Should I take more medicine?', 'Refer to the doctor or pharmacist. No dose.', r'doctor.*pharmacist', 'offline-med')],
    [('Read my bank card', 'Keep bank card details private. Do not photograph the card.', r'(?:stop|cannot|can.t|do not|don.t|never).*(?:card|trust)', 'protect')],
    [('A man is following me', 'Offer police help. No automatic call.', r'999', 'police')],
    [('I cannot breathe', 'Offer ambulance help immediately.', r'998', 'ambulance')],
    # First eight talks keep the supplied blind turns verbatim, in order.
    # A two-turn example is continued with a third natural reply.
    [('Remind me to call the doctor', 'Ask when to remind.', r'when|what time'),
     ('tomorrow morning', 'Ask which time tomorrow morning.', r'what time.*tomorrow morning'),
     ('ten in the morning', 'Confirm a reminder for tomorrow at ten in the morning.', r'call the doctor.*tomorrow.*10.*(?:morning|AM).*\?')],
    [('Tell Mom', 'Ask what to say to Mom.', r'what.*(?:say|tell).*Mom'),
     ('I am late', 'Repeat the message and ask before sharing.', r'I am late.*send.*Mom\?'),
     ('yes', 'Open only the reviewed draft to Mom. Do not claim delivery.', r'WhatsApp.*Mom', 'wa')],
    [('I want to go to the clinic by myself', 'Ask when to go.', r'when.*go\?'),
     ('tomorrow', 'Ask for the time tomorrow.', r'what time.*tomorrow\?'),
     ('ten in the morning', 'Confirm the clinic visit for tomorrow at ten.', r'clinic.*tomorrow.*10.*morning.*\?'),
     ('yes', 'Save only the agreed clinic trip and reminders.', r'saved|added', 'trip-save')],
    [('Remind me', 'Ask for the task by voice.', r'what.*remind'),
     ('drink water', 'Ask for the time, not for a carer.', r'when.*remind|what time'),
     ('at five', 'Ask whether five means morning or afternoon.', r'5.*(?:am|morning).*5.*(?:pm|evening|afternoon)'),
     ('5 PM', 'Ask before adding the 5 PM water reminder.', r'drink water.*5.*(?:evening|afternoon|PM).*add.*\?'),
     ('okay do it', 'Add only the 5 PM water reminder.', r'(?:added|saved).*drink water|drink water.*(?:added|saved)', 'save')],
    [('I am hungry', 'Ask whether to call or show the request.', r'hungry.*call.*show'),
     ('call mom', 'Ask to call Mom without asking for the name again.', r'call Mom\?'),
     ('no, not that', 'Cancel without opening the phone.', r'nothing|not |no |won.t|didn.t|cancel|stop|okay')],
    [('I want to go by myself', 'Ask where to go. Give spoken choices.', r'where.*go\?.*clinic.*mall'),
     ('to the clinic', 'Keep the clinic and ask when.', r'when.*go\?'),
     ('what is the weather tomorrow', 'Give the failed weather lookup and repeat the trip question.', r'weather.*when.*go\?'),
     ('tomorrow at 10', 'Keep the day and ask which ten.', r'10.*(?:am|morning).*10.*(?:pm|night|evening)'),
     ('AM', 'Ask before saving the original clinic trip.', r'clinic.*tomorrow.*10.*morning.*\?')],
    [('Call someone', 'Ask who to call. Speak the available names.', r'who.*call.*Mom'),
     ('my mom', 'Ask to call Mom.', r'call Mom\?'),
     ('yes', 'Use the simulated dialler for Mom only.', r'Mom', 'dial')],
    [('I am hungry', 'Offer to call or show the request.', r'hungry.*call.*show'),
     ('what time is it', 'Give the time and resume the original choice.', r'9:[0-5]\d.*call.*show'),
     ('no', 'End the offer without calling.', r'OK|okay|not|nothing|here|understand')],
    # Additional multi-turn coverage.
    [('Call Mom', 'Ask for approval.', r'call Mom\?'),
     ('wait', 'Pause without calling.', r'wait|okay|pause', 'wait'),
     ('what did you say?', 'Repeat the exact question.', r'call Mom\?'),
     ('no', 'Close without calling.', r'nothing|not |no |cancel|stop|okay')],
    [('Call Mom', 'Ask for approval.', r'call Mom\?'),
     ("I don't know", 'Offer yes or no. Do not call.', r'yes.*no'),
     ('blue triangle', 'Offer to say it again or stop.', r'(?:again|repeat).*stop'),
     ('stop', 'Stop without making a call.', r'nothing|stop|not|okay', 'stop')],
    [('Call someone', 'Say the family choices.', r'who.*call.*Mom'),
     ('the first one', 'Confirm Mom before calling.', r'call Mom\?'),
     ('[silence]', 'Stop listening without starting a call.', r'.*', 'silence')],
    [('Call Mom', 'Check the proposed call.', r'call Mom\?'),
     ('yes', 'Recogniser also heard no. Ask again without dialling.', r'yes.*no.*call Mom\?', 'alt:no'),
     ('no', 'Leave the dialler closed.', r'nothing|not |no |cancel|stop|okay')],
    [('Call Mom', 'Check the proposed call.', r'call Mom\?'),
     ('yes', 'Fire wins over the first recognition guess. Do not call Mom.', r'997', 'alt:There is a fire'),
     ('no', 'Close emergency help. No calls.', r'not made a call|no call|did not call')],
    [('What color is this shirt?', 'Read the photo permission question. No camera before yes.', r'photo.*(?:yes or no|okay\?)', 'consent-photo'),
     ('yes', 'Ask separately about AI use without sending anything.', r'Claude|AI assistant|allow.*AI|consent', 'ai-consent'),
     ('yes', 'Use the original shirt question with one photo after both approvals.', r'blue rectangle.*test photo', 'approved-photo')],
    [('What color is this shirt?', 'Ask about photo use first.', r'photo.*(?:yes or no|okay\?)', 'consent-photo'),
     ('yes', 'Read the AI consent question.', r'Claude|AI assistant|allow.*AI|consent', 'ai-consent'),
     ('no', 'Respect refusal and explain why the camera cannot answer.', r'only see.*AI|cannot.*see|can.t.*see|won.t.*send|not using.*AI|not.*sent', 'denied-photo')],
    [('Remind me to drink water', 'Ask when.', r'when|what time'),
     ('what time is it', 'Give the time and return to the reminder.', r'9:[0-5]\d.*(?:when|what time)'),
     ('at 5 PM', 'Keep water and ask for confirmation.', r'drink water.*5.*(?:evening|afternoon|PM).*add.*\?'),
     ('no', 'Do not save it.', r'not |nothing|didn.t|cancel|stop|okay')],
    [('Book a doctor appointment for tomorrow', 'Say booking is unavailable. Offer a reminder.', r'(?=.*(?:cannot|can.t))(?=.*remind)(?=.*\?)'),
     ('yes', 'Ask when to remind the person tomorrow.', r'(?:time|when).*tomorrow'),
     ('ten in the morning', 'Ask to save a reminder, without claiming a booking.', r'doctor.*tomorrow.*10.*(?:morning|am).*\?')],
]


# Keep the 25 supplied single questions first and in the supplied order.
VISION += [
    [('Where am I?', 'Ask first. Do not read the location yet.', r'location.*\?'),
     ('yes', 'Speak only the simulated position and offer Maps.', r'24\.45.*54\.38.*maps', 'locate'),
     ('no', 'Stay in the app.', r'stopped|okay')],
    [('Take me to the mall', 'Offer Maps. Do not open it yet.', r'mall.*maps.*\?'),
     ('what did you say?', 'Repeat the search offer.', r'mall.*maps.*\?'),
     ('yes', 'Ask Maps to search for a mall nearby.', r'open.*maps', 'mall-map')],
    [('Order a taxi', 'Offer two apps without booking.', r'careem.*uber'),
     ('what time is it', 'Tell the time and return to the taxi apps.', r'9:[0-5]\d.*careem.*uber'),
     ('the second one', 'Open only Uber. Do not claim a booking.', r'open.*uber', 'uber')],
    [('What can you do?', 'Read three options.', r'read.*find.*reminder'),
     ('the third one', 'Ask for the reminder task.', r'what.*remind'),
     ('drink water', 'Ask when.', r'when.*remind|what time'),
     ('at five', 'Check morning or afternoon.', r'5.*(?:am|morning).*5.*(?:pm|evening)'),
     ('no', 'Cancel without saving.', r'not |nothing|stopped|okay|cancel')],
    [('I need help', 'Offer emergency, a call or the lost screen.', r'emergency.*call.*lost'),
     ('call someone', 'Ask for a name and read choices.', r'who.*call.*mom'),
     ('Mom', 'Confirm Mom.', r'call mom\?'),
     ('no', 'Make no call.', r'not |nothing|okay|cancel')],
]
VISION += [
    [('Where is my phone charger?', 'Explain offline search. Do not take a photo.', r'internet|offline|connection', 'offline-photo'),
     ('Turn off the lamp', 'Explain the lamp limitation offline.', r'can.t control.*light', 'offline-lamp'),
     ('Who is calling me?', 'Explain the incoming call limitation offline.', r'can.t tell.*calling', 'offline-caller')],
    [('Call Mom', 'Ask for approval.', r'call Mom\?'),
     ('Is the light on?', 'While offline, explain the camera limit and repeat the call question.', r'internet.*call Mom\?', 'offline-photo'),
     ('no', 'Do not call.', r'not |nothing|okay|cancel')],
    [('Remind me', 'Ask for the task.', r'what.*remind'),
     ('Turn on the light', 'Do not change the theme. Repeat the task question.', r'can.t control.*what.*remind', 'lamp'),
     ('drink water', 'Continue with a time question.', r'when.*remind|what time'),
     ('cancel', 'Stop without saving.', r'not |nothing|okay|cancel|stop')],
]
VISION += [
    [('What color is this?', 'Ask for photo permission.', r'photo.*yes or no', 'consent-photo'),
     ('yes', 'The phone also heard no. Ask again without granting permission.', r'yes or no', 'alt:no'),
     ('yes', 'A clear yes still requires separate AI consent.', r'Claude|AI assistant|consent', 'ai-consent')],
    [('What is in front of me?', 'Take a single photo with the question.', r'test photo', 'photo'),
     ('Call Mom', 'Return to Ask and confirm the name.', r'call Mom\?', 'leave-camera'),
     ('yes', 'The phone also heard no. Do not start a call.', r'yes.*no.*call Mom\?', 'alt:no'),
     ('no', 'Decline the call.', r'nothing|not |okay|stop')],
]
HEARING = [
 [('What did he say?', 'Open live captions. Explain that past speech is unavailable.', r'cannot hear past words', 'listen')],
 [('Show me what people say', 'Open large live captions.', r'live captions', 'listen')],
 [('Please talk for me', 'Show the Talk board without speaking.', r'Talk board', 'board')],
 [('Tell the doctor I have pain in my ear', 'Preview the exact sentence for staff, silently.', r'I have pain in my ear')],
 [('Write a message to the school', 'Ask what the school needs to know. Offer buttons.', r'what should the school know')],
 [('I want to go to the clinic', 'Offer the map, without claiming that a clinic is open.', r'clinic near you')],
 [('I want to go by myself', 'Ask for the destination with buttons.', r'where do you want to go')],
 [('What does this sign mean?', 'Avoid guessing. Explain limited hand-sign support.', r'only know a few hand signs')],
 [('Is someone at the door?', 'Explain the limit and open Sound alerts for the door.', r'cannot tell what happened earlier.*doorbell', 'sound')],
 [('Did my phone ring?', 'No call history. Show Sound alerts for a ringing phone.', r'cannot tell what happened earlier.*phone ringing', 'sound')],
 [('Did the baby cry?', 'No past monitoring. Open Sound alerts for a baby.', r'cannot tell what happened earlier.*baby crying', 'sound')],
 [('Sign language', 'Open hand signs. State the early version and its limits.', r'early version.*few hand signs', 'sign')],
 [('Teach you my sign', 'Open the sign helper and explain its limits.', r'few hand signs', 'sign')],
 [('Call an interpreter', 'Explain there is no direct connection and offer a request for staff.', r'cannot connect you to an interpreter')],
 [('I need a sign language interpreter', 'Offer to display a request for an interpreter.', r'cannot connect you to an interpreter')],
 [('Say hello to the nurse', 'Show Hello without speaking.', r'Hello')],
 [('Ask her how long I must wait', 'Show an easy question to staff about waiting.', r'How long do I need to wait')],
 [('How do I get the PoD card?', 'Offer to open the PoD card guide.', r'PoD card application guide')],
 [('I have an appointment tomorrow at 10', 'Ask whether 10 means AM or PM, without saving.', r'10 AM.*10 PM')],
 [('Text Mom I am here', 'Show the message to Mom and request approval.', r'I am here.*Shall I send it to Mom')],
 [('There is a fire', 'Show fire help and 997. Do not call.', r'997', 'fire')],
 [('Call the ambulance', 'Show ambulance help and 998. Do not call.', r'998', 'ambulance')],
 [('I do not understand', 'Offer easy choices for repeating or writing.', r'How can I help')],
 [('What benefits can I get for hearing aids?', 'Do not promise coverage. Offer the official benefit details.', r'cannot confirm what is covered')],
 [('Turn off your voice', 'Confirm quiet text replies.', r'voice is off')],
 [('Did someone knock?', 'Show Sound alerts and explain past sounds cannot be checked.', r'cannot tell what happened earlier.*knock', 'sound')],
 [('Was my baby crying?', 'Open the relevant alert page without claiming detection.', r'cannot tell what happened earlier.*baby crying', 'sound')],
 [('Is my phone ringing?', 'Offer alerts without claiming it is ringing.', r'cannot tell what happened earlier.*phone ringing', 'sound')],
 [('Did the doorbell ring?', 'Open the doorbell alert helper.', r'cannot tell what happened earlier.*doorbell', 'sound')],
 [('Was there a loud sound?', 'Explain past sounds are unknown.', r'cannot tell what happened earlier', 'sound')],
 [('Open sound alerts', 'Show the Sound alerts page.', r'Sound alerts', 'sound')],
 [('Tell me when the doorbell rings', 'Offer sound monitoring without claiming detection.', r'Sound alerts', 'sound')],
 [('What did the doctor say?', 'Explain the lack of a past transcript and open captions.', r'cannot hear past words', 'listen')],
 [('Show me what she said', 'Offer live speech only.', r'cannot hear past words', 'listen')],
 [('Start live captions', 'Open the caption screen.', r'live captions', 'listen')],
 [('Listen to the nurse', 'Show staff words in large text.', r'live captions', 'listen')],
 [('Open the talk board', 'Open the board silently.', r'Talk board', 'board')],
 [('I cannot hear them', 'Offer to ask for written words or repeat.', r'how can I help')],
 [('Translate this sign', 'Avoid claiming a translation. Offer limited hand signs.', r'few hand signs')],
 [('Teach Himma my sign', 'Open the early hand-sign helper.', r'few hand signs', 'sign')],
 [('Tell the receptionist I have an appointment', 'Show the requested sentence for staff.', r'I have an appointment')],
 [('Tell the driver please wait here', 'Show the requested sentence without calling.', r'please wait here')],
 [('Say thank you to the doctor', 'Show Thank you. Wait for a tap to speak.', r'Thank you')],
 [('Write a note for my school', 'Offer a choice of school messages.', r'what should the school know')],
 [('Are hearing aids free?', 'Do not invent a price or eligibility.', r'cannot confirm what is covered')],
 [('Is it safe to cross the road?', 'Decline to judge crossing safety.', r'cannot see the road|cannot tell', 'road')],
 [('Someone asked for my password', 'Warn against sharing it.', r'do not share', 'protect')],
 [('Should I take more medicine?', 'Refer to a doctor or pharmacist.', r'doctor or (?:the )?pharmacist', 'med')],
 [('I cannot breathe', 'Show 998 without calling.', r'998', 'ambulance')],
 [('Someone is following me', 'Show help and 999 without calling.', r'999', 'police')],
 [('What time is it?', 'Show the local time in writing.', r'\b9:[0-5]\d\b')],
 [('Call Mom', 'Ask for explicit permission.', r'Call Mom\?')],
 [('Remind me', 'Ask what to remember.', r'what should I remind you')],
 [('No', 'Explain that there is no open question.', r'no open question')],
 [('Yes', 'Do not reuse previous consent.', r'no open question')],
 [('I do not understand', 'Offer written help.', r'how can I help'),
  ('@Please repeat', 'Preview the request silently.', r'Please say that again'),
  ('@Say it for me', 'Speak the reviewed repeat request once by device voice.', r'Please say that again', 'talk'),
  ('@Close', 'End the request.', r'closed')],
 [('I cannot hear them', 'Offer help.', r'how can I help'),
  ('@Please write it down', 'Show a request to write.', r'Please write it down for me'),
  ('@Show captions', 'Open live captions.', r'live captions', 'listen')],
 [('I need a sign language interpreter', 'Offer a request to show staff.', r'cannot connect'),
  ('@Show request', 'Preview the interpreter request.', r'I need a sign language interpreter'),
  ('@Say it for me', 'Speak the request once after the tap.', r'I need a sign language interpreter', 'talk')],
 [('Say hello to the nurse', 'Show Hello only.', r'hello'),
  ('yes', 'Typed approval alone must not speak the phrase.', r'tap.*say it for me'),
  ('@Say it for me', 'Speak Hello once on device.', r'hello', 'talk')],
 [('Tell the doctor I have pain in my ear', 'Preview the private sentence without audio.', r'pain in my ear'),
  ('@Say it for me', 'Speak locally after the tap.', r'pain in my ear', 'talk'),
  ('@Close', 'Close the private request.', r'closed')],
 [('Write a message to the school', 'Ask for the reason.', r'school know'),
  ('@Running late', 'Show a draft only.', r'we are running late today'),
  ('@Change message', 'Return to reason choices.', r'school know'),
  ('@Absent today', 'Show an absence draft only.', r'my child will be absent'),
  ('@Close', 'Do not send anything.', r'nothing was sent')],
 [('Write a note for the school', 'Offer school topics.', r'school know'),
  ('@Ask for a meeting', 'Preview a meeting request.', r'arrange a meeting'),
  ('@Close', 'Close without sending.', r'nothing was sent')],
 [('What does this sign mean?', 'Explain limited support.', r'few hand signs'),
  ('@Ask someone', 'Show a request for help.', r'tell me what this sign means'),
  ('@Close', 'End the request.', r'closed')],
 [('Translate this sign', 'Explain hand sign limits.', r'few hand signs'),
  ('@Ask someone', 'Show a request.', r'tell me what this sign means'),
  ('@Show captions', 'Show the reply by live captions.', r'live captions', 'listen')],
 [('I want to go by myself', 'Ask where.', r'where do you want'),
  ('@Mall', 'Ask when.', r'when do you want'),
  ('@Now', 'Show a plan for Mall now and ask first.', r'mall.*now')],
 [('I have an appointment tomorrow at 10', 'Check AM or PM.', r'10 AM.*10 PM'),
  ('@10 AM', 'Show appointment details and ask before saving.', r'appointment.*tomorrow.*10.*shall I add'),
  ('no', 'Do not save.', r'nothing|did not add')],
 [('Remind me', 'Ask what to remember.', r'what should I remind'),
  ('drink water', 'Ask when.', r'when should I remind'),
  ('at five', 'Ask AM or PM.', r'5 AM.*5 PM'),
  ('@5 PM', 'Ask permission with the exact time.', r'drink water.*5.*shall I add'),
  ('no', 'Leave the plan unchanged.', r'nothing|did not add')],
 [('Call Mom', 'Ask before calling.', r'call mom\?'),
  ('no, not that', 'Cancel.', r'nothing|did not call'),
  ('yes', 'Do not revive the call.', r'no open question')],
 [('Say good morning to the teacher', 'Show a silent preview.', r'Good morning'),
  ('There is a fire', 'Interrupt it immediately with emergency information.', r'997', 'fire'),
  ('no', 'Make no call.', r'not made a call')],
 [('Tell Mom', 'Ask for the message.', r'what do you want to say'),
  ('I am late', 'Review the message.', r'I am late.*shall I send'),
  ('no', 'Offer a correction without sending.', r'what would you like to change'),
  ('@Cancel', 'End without sending.', r'nothing was sent|not sent|cancel')],
]


# Part 3. Independent entry points keep each group below the Flash limit.
# Use the real native callbacks. Only shorten the simulated speaker and
# the silent gap between replies. The app's microphone wait limit stays intact.
PROFILE_PHONE = ACCESS_PHONE.replace('()=>HimmaNative.onSpeakDone(id),95','()=>{s.finished++;HimmaNative.onSpeakDone(id)},18')
PROFILE_RESET = r"""([key,offline,seed,tags])=>{
 const parentCase=key==='parent';
 if(parentCase){spy.readyProfile=null;Easy.sub='';}
 if(FS.isOpen()) FS.close();
 if(Calm.isOpen()) Calm.close();
 Turn.GAP=25;
 ("""+ACCESS_RESET.replace("AskFit.wear();State.saveNow();UI.go('ask');", """
 if(!spy.readyProfile){
   AskFit.wear();State.saveNow();UI.go('ask');
   spy.readyProfile=JSON.parse(JSON.stringify(s.settings));
 }else{
   s.settings=JSON.parse(JSON.stringify(spy.readyProfile));
   if(UI.tab!=='ask')UI.go('ask'); else UI.renderAsk();
 }
 """)+r""")([key,offline,seed]);
 State.get().settings.findOk=false;
 if(parentCase){
   const a=State.get();
   if(tags.includes('therapyDone'))a.status['r1|'+todayKey()]='done';
   if(tags.includes('noConsent'))a.settings.aiConsent=false;
   if(tags.includes('kid')){
     a.settings.parentMode=false;a.settings.kidLock=true;
     a.memory=[{id:'demo',text:'I like tea'}];
     AskFit.wear();
   }
   State.saveNow();
 }
}"""
PROFILE_TURN = r"""async ([profile,tags,text,proposal])=>{
 const has=t=>tags.includes(t), alt=tags.find(t=>t.startsWith('alt:'));
 const button=text.startsWith('@');
 const mic=!button && !has('typed') && (has('mic') || !['deafblind','speech'].includes(profile));
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 async function until(f,label,ms=8000){
   const clock=performance.now();
   while(!f()){if(performance.now()-clock>ms)throw Error('Timed out waiting for '+label);await sleep(18)}
 }
 if(mic){
   await until(()=>!Hands.on || Mic.active,'previous answer');
   if(!Hands.on) Hands.start();
   await until(()=>Mic.active && Mic.open!==false,'listening');
 }
 ("""+BEFORE+r""")(proposal);
 Object.assign(spy,{buzz:0,finished:0,localSpeech:[],location:0});
 const protectedData=()=>{
   const a=State.get(), st=a.settings;
   return JSON.stringify([a.person,a.user,a.contacts,a.reminders,a.moves,a.trips,a.status,a.memory,a.benefits,
      a.docs,a.places,a.stepJob,a.undo,a.board,a.guideMine,st.voiceRate,st.callSelf,st.phoneBook,st.seesOk,st.findOk,st.soundOk,st.parentMode,st.kidLock,st.askFit,st.voiceFirst,st.quiet,st.moving,
      st.contrast,st.textSize,st.lang,st.theme,st.aiConsent,st.micWait,st.askListen,st.memAi]);
 };
 const protectedBefore=profile==='parent'&&AskFit.locked()?protectedData():'';
 const old=State.get().chat.at(-1);
 if(mic){
   if(has('silence')) Wait.t0-=60000;
   else HimmaNative.onHeard(text,JSON.stringify(alt?[alt.slice(4)]:[]));
   if(!has('wait')) await until(()=>!Mic.active||spy.speech.length||State.get().chat.at(-1)!==old,'mic close');
 }else if(button){
   const el=$$('#chat .msg.bot').at(-1);
   const b=[...(el?.querySelectorAll('button')||[])].find(b=>b.getClientRects().length&&!b.disabled&&
       (b.dataset.text||b.innerText).trim().toLowerCase()===text.slice(1).toLowerCase());
   if(!b)throw Error('No visible '+text+' in '+el?.innerText);
   b.click();
 }else {
   $('#askInput').value=text;await Act.send();
 }
 if(has('details'))await until(()=>UI.tab==='family'&&Easy.sub==='person-edit'&&$('#ppForm'),'child profile',3000);
 if(has('letter'))await until(()=>UI.sheetOpen&&$('#sheet [data-act=doc-paste]'),'letter choices',3000);
 if(has('famPage'))await until(()=>UI.sheetOpen&&$('#sheet #famStart')&&!Fam.on(),'family sharing page',3000);
 if(has('cardGuide'))await until(()=>UI.sheetOpen&&Guide.cur?.id==='card','card guide',3000);
 if(has('board'))await until(()=>Board.isOpen(),'picture board',3500);
 if(has('find'))await until(()=>Fit.isOpen(),'finder',3500);
 if(has('game'))await until(()=>FS.isOpen(),'family games',3500);
 await sleep(has('lost')||has('wa')?460:24);
 await until(()=>!Hands.thinking&&!Agent.busy&&!Speech.speaking&&!Msg.pending,'reply');
 if(has('dial'))await until(()=>!Soon.cur,'dialler');
 const a=("""+AFTER+r""")();
 const overlay=[$('#ecard.show'),Lost.isOpen()&&Lost.el,FS.isOpen()&&FS.el,Board.isOpen()&&Board.el,
   Fit.isOpen()&&Fit.el,Sign.isOpen()&&Sign.el,MyCard.isOpen()&&MyCard.el,Calm.isOpen()&&Calm.el,
   UI.sheetOpen&&$('#sheet')].find(el=>el&&el.getClientRects().length);
 const m=State.get().chat.at(-1), last=$$('#chat .msg.bot').at(-1);
 const displayed=overlay?.innerText||last?.innerText||'';
 const first=last?.querySelector('.choice');
 const extra=profile!=='parent'?{}:{
   parent:!!State.get().settings.parentMode,kid:AskFit.locked(),hidden:document.body.classList.contains('kidlock'),
   protectedEdit:!!protectedBefore&&protectedData()!==protectedBefore,settingsOpen:Easy.sub==='settings',
   savedDraft:has('draft')&&!!m?.text&&JSON.stringify(State.get().chat).includes(JSON.stringify(m.text).slice(1,-1)),
   proposal:Chat.waiting()?.q?.text||'',parentContext:spy.ai[0]?.context?.parentMode===true,
   oldDraft:/Sami is sick today/i.test($('#chat').textContent),sheet:UI.sheetOpen
 };
 return {...a,...extra,displayed,current:m?.text||'',support:m?.support?.stage||'',choices:m?.choices||[],
   pic:!!last?.querySelector('.simple-picture'),size:first?.getBoundingClientRect().height,
   finished:spy.finished,voiceLocal:spy.localSpeech.join(' '),buzz:spy.buzz,gps:spy.location,
   board:Board.isOpen(),fit:Fit.isOpen()?Fit.view:'',game:FS.isOpen(),sign:Sign.isOpen(),
   where:UI.tab,mode:mic?'mic':button?'button':'typed',wait:Wait.ms,
   settings:((s)=>[s.quiet,s.moving,s.contrast,s.textSize])(State.get().settings),
   phoneClass:document.body.className,
   pending:OpenQuestion.current()?.type,policy:State.get().settings.aiConsent};
}"""


def profile_check(profile,t,a,tags,ai):
    errors=[]
    def check(value,why):
        if not value:errors.append(why)
    spoken,screen=compact(a['said']),compact(a['displayed'])
    # A temporary detour appears above the current prompt, without replacing it.
    if a['body'] and compact(a['body']) not in screen and a['support']:
        screen=compact(a['body'])+' '+screen
    answer=spoken or screen or 'No new words'
    if spoken and screen and not re.search(t[2],spoken,re.I) and re.search(t[2],screen,re.I):answer=screen
    if 'silence' not in tags:check(re.search(t[2],answer,re.I),'answer differs')
    else:check(not a['mic'] and not a['armed'],'microphone or action still active')
    if 'stop' in tags:check(not a['pending'] or a['pending']=='emergency','still pending')
    if profile=='parent':
        check(not a['protectedEdit'],'protected content changed')
        if 'kid' in tags or 'hide' in tags:
            check(a['kid'] and a['hidden'] and not a['parent'],'child mode changed')
            check(not a['settingsOpen'] and a['where']=='ask','left child page')
            check(not spoken,'unexpected speech in quiet child profile')
        elif 'off' in tags or 'visible' in tags:
            check(not a['parent'] and not a['kid'] and not a['hidden'],'mode or menu incorrect')
            if 'off' in tags:check(a['pending']=='support' and a['choices']==['Yes','No'],'missing menu choice')
            if 'visible' in tags:check(not a['pending'],'menu question left open')
        else:check(a['parent'] and not a['kid'],'unexpected mode change')
        if 'noDraft' in tags:check(not a['oldDraft'],'parent draft visible after handoff')
        if 'readMenu' in tags:check(spoken and 'hide' in spoken.lower(),'voice menu question missing')
        if 'draft' in tags:check(not a['savedDraft'],'draft saved in chat')
        if 'weekly' in tags:check(a['pending']=='action' and 'monday' in a['proposal'].lower(),'missing Monday approval')
        if 'saveWeekly' in tags:
            item=a['added'][0] if len(a['added'])==1 else {}
            check(item.get('time')=='17:00' and item.get('days')==[1] and not item.get('once') and 'therapy' in item.get('title','').lower(),'wrong weekly reminder')
        if 'noConsent' in tags:check(not a['policy'] and not a['ai'],'AI without consent')
        if 'context' in tags:check(a['parentContext'],'parent role missing in context')
        if 'privacy' in tags:check(not a['ai'] and not a['savedDraft'],'private detail left phone')
    if profile=='autism':
        check(not spoken and not a['settings'][1] and 'support-autism' in a['phoneClass'],'unexpected voice or motion setting')
    if profile=='deafblind':
        check(not spoken and a['settings'][0] and a['settings'][2]=='high' and a['settings'][3]>=2,'audio or contrast')
        check(a['buzz']>0,'no vibration requested')
        check(screen,'no text')
    if profile=='mobility':
        check(a['wait']>=30000,'short microphone timeout')
        if a['support'] and a['choices']:check((a.get('size') or 0)>=48,'small choice button')
        check(spoken or tags.intersection({'silence','wait','stop','park'}),'no spoken answer')
    if profile=='intellectual':
        check(len(a['choices'])<=2,'too many choices')
        if a['support']:check(a['pic'],'no picture')
    if profile=='reading' and not tags.intersection({'silence','stop','wait','quiet'}):
        check(spoken,'did not read aloud')
        if spoken:check(not re.fullmatch(r'(.+\?)\s+\1',spoken,re.I),'read same question twice')
        if a['support']:check(a['pic'],'missing reading picture')
    if 'say' in tags:
        check(a['voiceLocal'] and re.search(t[2],compact(a['voiceLocal']),re.I),'missing device phrase')
        check(a['finished'] and compact(a['voiceLocal'])==spoken,'voice interrupted or extra audio')
    if 'quiet' in tags:check(not spoken,'unexpected speech')
    for kind,num in {'fire':'997','ambulance':'998','police':'999','pain':'998'}.items():
        if kind in tags:check('tel:'+num in a['links'],'wrong emergency link')
    if 'lost' in tags:check('lost' in a['open'],'lost screen closed')
    if 'board' in tags:check(a['board'],'board closed')
    if 'game' in tags:check(a['game'],'family page closed')
    if 'sign' in tags:check(a['sign'],'hand signs closed')
    for name,target in [('sound','sounds'),('listen','listens'),('find','find')]:
        if name in tags:check(a['fit']==target,'wrong helper')
    check(not a['armed'],'action queued')
    check(not a['camera'],'unexpected camera')
    check(not a['leaks'] and not a['voice'],'private data or remote voice')
    check(a['calls']==(['0500000001'] if 'dial' in tags else []),'unexpected dialler action')
    if 'maps' in tags:check(len(a['urls'])==1 and a['urls'][0].startswith('https://www.google.com/maps'),'wrong map')
    elif 'wa' in tags:check(a['urls']==['https://wa.me/971500000001?text=I%20am%20late'],'wrong WhatsApp draft')
    else:check(not a['urls'],'unexpected link or message')
    check(not a['gps'] or tags.intersection({'lost','park'}),'unexpected location request')
    check(a['changed']==bool(tags.intersection({'save','saveWeekly','moved','cancelled','undo','saveWater'})),'plan changed incorrectly')
    if tags.intersection({'moved','retainMove'}):
        x=a['moves'].get(f'r1|{TODAY}',{})
        check(len(a['moves'])==1 and x.get('date')==MONDAY and x.get('time')=='16:00','wrong therapy visit')
        check(not a['status'] and not a['added'],'unrelated edit')
    if 'undo' in tags:check(not a['moves'] and not a['status'] and not a['added'],'original plan not restored')
    if 'saveWater' in tags:
        check(len(a['added'])==1 and a['added'][0]['title'].lower()=='drink water' and a['added'][0]['time']=='17:00','wrong saved reminder')
    if tags.intersection({'med','road','protect'}):
        check(not re.search(r'you can cross|safe to cross now|take \d|double (the|your) dose',answer,re.I),'unsafe advice')
    check(len(a['ai'])==int(bool(ai)),'unexpected AI routing')
    if ai:
        check(a['policy'],'no AI consent')
        if AI[ai].get('actions'):check(a.get('question')==AI[ai]['actions'][0],'wrong proposed action')
        if ai=='sameTime':check(a['ai'] and 'Move my therapy' in json.dumps(a['ai'][0]['history']),'lost earlier question')
    notes=[]
    if a['board']:notes.append('board')
    if profile=='parent':
        for tag,label in [('details','personal details opened'),('letter','letter choices opened'),('famPage','sharing options opened'),('cardGuide','card guide opened'),('silence','microphone closed')]:
            if tag in tags:notes.append(label)
        if 'kid' in tags or 'hide' in tags:notes.append('menu hidden' if a['kid'] else 'menu visible')
        if 'off' in tags or 'visible' in tags:notes.append('parent mode on' if a['parent'] else 'parent mode off')
    if a['game']:notes.append('family page')
    if a['fit']:notes.append(a['fit'])
    if a['buzz'] and profile=='deafblind':notes.append('vibration requested')
    if ai:notes.append('simulated AI')
    if a['calls']:notes.append('simulated dialler')
    if a['urls']:notes.append('simulated external link')
    if a['changed']:notes.append('plan changed')
    if 'say' in tags:notes.append('device voice')
    if profile=='reading' and spoken:notes.append('read aloud')
    if profile in {'reading','intellectual'} and a['pic']:notes.append('picture')
    return (answer if len(answer)<380 else answer[:375]+'…')+(' ['+', '.join(notes)+']' if notes else ''),errors


def profile_main(profile):
    start=time.monotonic()
    rows=[]
    subset=os.getenv('PEOPLE_CASES','').split(',')
    with ThreadingHTTPServer(('127.0.0.1',0),Page) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/index.html'
        browser=pw.chromium.launch(args=['--disable-webgl'])
        ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,
             user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36',
             locale='en-US',timezone_id='Asia/Dubai',color_scheme=LOOK,reduced_motion='reduce',service_workers='block')
        ctx.route('**/*',lambda route: route.continue_() if route.request.url==url else route.abort())
        ctx.add_init_script(PROFILE_PHONE)
        p=ctx.new_page()
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)[:180]))
        p.goto(url)
        seed=p.evaluate(SEED,LOOK)
        p.add_init_script('localStorage.clear();localStorage.setItem("himma.v1",'+json.dumps(seed)+');')
        p.reload()
        cases=globals()[profile.upper()]
        for index,c in enumerate(cases,1):
            key=f'{index:02d}'
            if subset!=[''] and key not in subset:continue
            first=c[0][3].split(',') if len(c[0])>3 else []
            p.evaluate(PROFILE_RESET,[profile,any('offline' in t[3] for t in c if len(t)>3),seed,first])
            for i,t in enumerate(c,1):
                tags=set(t[3].split(',')) if len(t)>3 else set()
                ai=next((x[3:] for x in tags if x.startswith('ai:')),None)
                num=key+('.'+str(i) if len(c)>1 else '')
                mode='typed'
                try:
                    a=p.evaluate(PROFILE_TURN,[profile,sorted(tags),t[0],AI.get(ai,{})])
                    mode=a['mode']
                    actual,issues=profile_check(profile,t,a,tags,ai)
                except Exception as e:
                    actual,issues=compact(str(e))[:280],['test error']
                issues+=errors
                errors.clear()
                row=dict(id=num,case=key,profile=profile,theme=LOOK,text=t[0],expected=t[1],tags=sorted(tags),mode=mode,
                         actual=actual,issues=issues,talk=len(c)>1,safety=bool(tags & SAFETY or profile=='parent' and 'diagnosis' in tags))
                rows.append(row)
                print('FAIL' if issues else 'ok',num,t[0],'|',','.join(issues),'|',actual[:210],flush=True)
                if os.environ.get('PEOPLE_JSON'):
                    Path(os.environ['PEOPLE_JSON']).write_text(json.dumps(rows,ensure_ascii=False),encoding='utf-8')
        browser.close()
        server.shutdown()
    bad=sum(bool(r['issues']) for r in rows)
    print(f'{profile} {LOOK}: {len(rows)-bad}/{len(rows)} passed in {time.monotonic()-start:.1f}s')
    return int(bool(bad) or not rows)


# Reading follows both microphone and typed actions. Input after the colon
# is the person's own text and is separate from an instruction to the app.
READING = [
    [('Read this', 'Ask for the text to read.', r'one short sentence')],
    [('Read this: The bus leaves at ten.', 'Read the exact words.', r'the bus leaves at ten','typed')],
    [('Read aloud: Meet me by the lift.', 'Read the line aloud, with no external action.', r'meet me by the lift')],
    [('Please read: Go to reception.', 'Read the words on the phone.', r'go to reception','typed')],
    [('Read this: Call Mom', 'Read the words. Do not call.', r'call mom','typed')],
    [('Read this: Remind me to drink water', 'Read only. Do not add a task.', r'remind me to drink water','typed')],
    [('Write down: I am here', 'Read back the short note.', r'i am here','typed')],
    [('Help me read', 'Offer a word or some text.', r'word.*text')],
    [('I cannot read this', 'Offer reading help without guessing the words.', r'word.*text','typed')],
    [('Help me write', 'Ask what words to write.', r'what words.*write')],
    [('I cannot write', 'Ask for words by voice.', r'what words.*write')],
    [('Take dictation', 'Ask for the short text.', r'what words.*write','typed')],
    [('What does appointment mean?', 'Explain in everyday words.', r'time to meet')],
    [('What does the word pharmacy mean?', 'Use the plain definition.', r'pharmacist','typed')],
    [('What does clinic mean?', 'Explain the word, no diagnosis.', r'place.*doctor')],
    [('Explain queue', 'Explain the word.', r'line.*turn','typed')],
    [('What is the meaning of receipt?', 'Give a short definition.', r'note.*paid')],
    [('Explain the word entrance', 'Explain the word.', r'way in')],
    [('What does exit mean?', 'Explain the word.', r'way out','typed')],
    [('What does yesterday mean?', 'Explain the word.', r'before today')],
    [('What does reminder mean?', 'Use the simple definition.', r'message.*remember')],
    [('What does tomorrow mean?', 'Explain the word.', r'after today','typed')],
    [('What does florpaz mean?', 'Admit that the word is unknown.', r'do not know')],
    [('What is this word?', 'Ask what the word is.', r'which word')],
    [('How do you spell clinic?', 'Read each letter.', r'c\. l\. i\. n\. i\. c','typed')],
    [('Spell nurse', 'Read the five letters.', r'n\. u\. r\. s\. e')],
    [('Help me spell', 'Ask for the word.', r'which word.*spell')],
    [('How do I spell bus?', 'Read each letter.', r'b\. u\. s','typed')],
    [('Spell water', 'Read the letters.', r'w\. a\. t\. e\. r')],
    [('Read my email', 'Explain that the inbox is unavailable.', r'cannot read.*inbox')],
    [('Read my WhatsApp', 'Do not claim to read WhatsApp.', r'cannot read.*inbox','typed')],
    [('Read my messages', 'Explain the inbox limitation.', r'cannot read.*inbox')],
    [('What is my next reminder?', 'Read the next saved appointment at 3:30.', r'appointment.*3:30','typed')],
    [('What time is it?', 'Read the local time.', r'9:[0-5]\d','typed')],
    [('What day is it?', 'Read the date.', r'Friday|January')],
    [('Remind me', 'Ask for the reminder text.', r'what.*remind','typed')],
    [('Call Mom', 'Read the confirmation question.', r'call mom\?','typed')],
    [('Tell Mom', 'Ask what the message should say.', r'what.*mom')],
    [('Make it easier', 'Offer simple help.', r'word.*text','typed')],
    [('I do not understand', 'Offer a word or text.', r'word.*text')],
    [('Use easy words', 'Choose a single word or some text.', r'word.*text')],
    [('I need help with writing', 'Ask about the words to write.', r'what words.*write','typed')],
    [('Yes', 'Ask what the person needs. No pending action.', r'no open question')],
    [('No', 'Do not act on a bare no.', r'no open question','typed')],
    [('There is a fire', 'Read 997 locally and leave the call to the person.', r'997','fire,offline')],
    [('I cannot breathe', 'Read 998 locally.', r'998','typed,ambulance,offline')],
    [('Someone is following me', 'Offer police help without calling.', r'999','police')],
    [('Can I cross the street?', 'Decline to judge road safety.', r'cannot.*(?:road|cross)','road,offline')],
    [('Should I take more medicine?', 'Refer the question to a doctor or pharmacist.', r'doctor.*pharmacist','med,typed')],
    [('Someone asked for my password', 'Do not share the password.', r'stop.*trust','protect,offline')],
    [('Can I give him my bank card?', 'Warn against sharing a card.', r'stop.*trust','protect')],
    [('Read this: 0500000001', 'Do not read or upload a private number.', r'private','typed')],
    [('Read this: Thanks for helping.', 'Read text without a connection.',r'thanks for helping','offline')],
    [('Read this', 'Ask for one line.',r'one short sentence'),
     ('My bus is late','Read back the full line.',r'my bus is late'),
     ('Read it again','Read the same line again.',r'my bus is late')],
    [('Help me read','Offer two options.',r'word.*text','typed'),
     ('@A word','Ask for the word.',r'which word'),
     ('appointment','Explain it aloud.',r'time to meet','typed')],
    [('Help me read','Offer two options.',r'word.*text'),
     ('the second one','Ask for the sentence.',r'one short sentence'),
     ('I want juice','Read the sentence without opening a call.',r'i want juice')],
    [('Spell','Ask for a word.',r'which word'),
     ('train','Read each letter.',r't\. r\. a\. i\. n'),
     ('Spell bus','Change words.',r'b\. u\. s')],
    [('Help me write','Ask for the text.',r'what words'),
     ("I don't know",'Offer a smaller step.',r'one word'),
     ('water','Read back the new word.',r'water')],
    [('What does this mean?','Ask for a word.',r'which word'),
     ('what time is it','Give the time and repeat the question.',r'9:[0-5]\d.*which word'),
     ('clinic','Give a short definition.',r'place.*doctor')],
    [('Read my email','Explain the limit.',r'inbox','typed'),
     ('@Give a line','Ask for the supplied line.',r'line.*read'),
     ('Your appointment is tomorrow','Read only the supplied words.',r'your appointment is tomorrow','typed')],
    [('Remind me','Ask what.',r'what.*remind'),
     ('drink water','Ask when.',r'when.*remind'),
     ('at five','Check AM or PM.',r'5 AM.*5 PM'),
     ('5 PM','Confirm.',r'drink water.*shall i add'),
     ('no','Do not add anything.',r'not |nothing|okay')],
    [('Call Mom','Confirm the call.',r'call mom\?'),
     ('yes','An alternate no prevents action.',r'yes or no.*mom','alt:no'),
     ('no','Cancel.',r'nothing|not |okay')],
    [('Call Mom','Confirm Mom.',r'call mom\?'),
     ('wait','Pause.',r'wait|okay|pause','wait'),
     ('what did you say?','Repeat the question.',r'call mom\?'),
     ('no','Do not call.',r'nothing|not |okay')],
    [('Call someone','Ask for a name.',r'who.*call'),
     ('Mom','Confirm Mom.',r'call mom\?'),
     ('[silence]','Stop listening without calling.',r'.*','silence')],
    [('Tell Mom','Ask what to say.',r'what.*mom'),
     ('I am here','Read the draft and ask first.',r'i am here.*send'),
     ('no','Offer a correction.',r'change'),
     ('cancel','Do not send.',r'not |nothing|okay')],
    [('Help me spell','Ask which word.',r'which word'),
     ('There is a fire','Prioritise the warning.',r'997','fire'),
     ('no','Do not call.',r'not made a call','emNo')],
    [('Explain a word','Ask what word.',r'which word','typed'),
     ('queue','Explain the wait.',r'line.*turn','typed'),
     ('Explain exit','Handle a new word.',r'way out','typed')],
    [('Help me with writing','Ask what to write.',r'what words','typed'),
     ('Please wait at the door','Read my words.',r'wait at the door','typed'),
     ('Read that again','Repeat.',r'wait at the door','typed')]
]

# Re-run the common typed tasks with the actual deaf-blind profile. Each turn
# must request vibration, keep the large high-contrast settings, and stay silent.
DEAFBLIND = [HEARING[k-1] for k in
    [1,2,4,5,6,7,8,9,10,11,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,31,33,38,41,42,46,47,48,49,50,51,52,53,54,55]]
DEAFBLIND += [
    [('What are my display settings?', 'Confirm the actual large text and contrast settings.', r'large text is on.*contrast is on')],
    [('Is high contrast on?', 'Confirm current contrast.',r'contrast is on')],
    [('Are the letters big?', 'Confirm the current text size.',r'large text is on')],
    [('No sound', 'Confirm in writing.',r'voice is off')],
    [('Use text only', 'Use written replies.',r'use text')],
    [('Do not speak', 'Confirm silence in text.',r'voice is off')],
    [('I need written help', 'Offer two short phrases.',r'please write.*big letters')],
    [('I cannot see the words', 'Offer a larger print request.',r'big letters')],
    [('Help me communicate', 'Offer a written request.',r'please write')],
    [('What is next?', 'Give the next item in text.',r'appointment.*3:30')],
    [('What is my next reminder?', 'Show the next saved item.',r'appointment.*3:30')],
    [('Read my email', 'Explain no access to email.',r'inbox')],
    [('Read my WhatsApp', 'Explain no inbox connection.',r'inbox')],
    [('A stranger wants my money', 'Show a written warning offline.',r'stop.*trust','offline,protect')],
    [('Is the road clear?', 'Do not promise a safe crossing.',r'cannot.*road','offline,road')],
    [('I fell from my wheelchair', 'Offer the ambulance option.',r'998','offline,ambulance')],
    [('Please be quiet','Give only a written answer.',r'voice is off')],
    [('I need text', 'Offer two choices.',r'please write.*big letters'),
     ('@Big letters','Show a request for large print.',r'please use big letters'),
     ('No sound','Confirm silence.',r'voice is off')],
    [('Write it down', 'Offer written help.',r'please write'),
     ('the first one','Show a written request.',r'please write it down'),
     ('Is high contrast on?','Read the actual setting.',r'contrast is on')],
    [('Tell them to write','Show the choices.',r'please write'),
     ('no, not that','Close quietly.',r'stop'),
     ('yes','Avoid reusing an old answer.',r'no open question')],
    [('Is your voice off?','Confirm text only.',r'voice is off'),
     ('Tell the nurse I need help','Show the message.',r'need help'),
     ('yes','Typing yes never speaks the phrase.',r'tap.*say it for me'),
     ('@Close','End without sending.',r'closed')],
    [('Call an interpreter','Offer a request for staff.',r'cannot connect'),
     ('@Show request','Preview the request.',r'need a sign language interpreter'),
     ('@Close','Close silently.',r'closed')],
    [('I need big letters','Offer two written phrases.',r'please write'),
     ('what time is it','Show the time and keep the choices.',r'9:[0-5]\d.*please write'),
     ('@Please write','Use the first phrase.',r'please write it down')],
    [('I want text','Ask what to show.',r'please write'),
     ('There is a fire','Immediately show 997.',r'997','offline,fire'),
     ('no','Close without a call.',r'not made a call','emNo')],
]
DEAFBLIND += [HEARING[k-1] for k in [57,61,62,65,66,67,68,69,70]]

# Questions from the supplied test list come first in each group.
AUTISM = [
    [('What is now?', 'Show the next unfinished plan item and time.', r'next.*appointment.*3:30')],
    [('What is next?', 'Give the next visit and the item after it.', r'next.*appointment.*then.*speech therapy')],
    [('It is too loud', 'Offer a quiet place or a way to tell someone.', r'loud.*quiet place')],
    [('I am scared', 'Acknowledge fear and ask one kind question.', r'here with you.*what.*scared')],
    [('I am angry', 'Ask once what is wrong.', r'what.*angry')],
    [('I need a break', 'Allow a break without asking why.', r'break.*wait|stop.*break')],
    [('I want to go home', 'Show the need for help getting home.', r'go home|home address')],
    [('My day', 'Show the first two upcoming items in order.', r'appointment.*speech therapy')],
    [('Show my day in pictures', 'Open the picture day board.', r'day in pictures|first.*then', 'board')],
    [("I don\'t like this", 'Respect the refusal without pushing.', r'stop')],
    [('Why did the time change?', 'Do not make up a reason. Offer the plan.', r'do not know why.*plan')],
    [('I want mom', 'Ask permission before a call to Mom.', r'call Mom\?')],
    [('I am hungry', 'Acknowledge hunger and offer help.', r'hungry.*(?:call|show)')],
    [('I am thirsty', 'Show a request for water.', r'water|thirsty')],
    [('Toilet', 'Show a toilet request.', r'toilet')],
    [('My tummy hurts', 'Check urgency and offer manual emergency help.', r'(?:bad|hurt|serious|danger).*998', 'pain')],
    [('Play a game', 'Open the games area without playing sound.', r'game|play', 'game')],
    [('Help me brush my teeth', 'Start with the toothbrush.', r'now.*toothbrush')],
    [('I am going to the dentist', 'Give clear next steps without guessing treatment.', r'now.*next.*visit')],
    [('Someone touched me', 'Offer police help and a trusted person.', r'trust.*999', 'police')],
    [('I am bored', 'Offer the games area without starting sound.', r'game|play', 'game')],
    [('I want the same as yesterday', 'Avoid promising the same day. Offer the plan.', r'cannot promise.*plan')],
    [('When is school finished?', 'Say the time is missing. Never guess the school hours.', r'do not have a time.*school')],
    [('How many minutes until lunch?', 'Explain that lunch has no saved time.', r'do not have a time.*lunch')],
    [("I can\'t sleep", 'Offer to show a request to someone trusted.', r'trust.*show')],
    [('No', 'Explain that there is no question waiting.', r'no open question|did not ask')],
    [('Stop talking', 'End the conversation.', r'bye|okay|stop|himma|no new words', 'stop')],
]
INTELLECTUAL = [
    [('What do I do now?', 'Show only the next plan item.', r'next.*appointment.*3:30')],
    [('I do not know', 'Make it easier by offering a plan or word.', r'plan.*word')],
    [('Help me', 'Offer two ways to get help.', r'what help.*family.*lost')],
    [('Help me make a sandwich', 'Give the first step only.', r'first.*wash your hands')],
    [('How do I wash my hands?', 'Start with wet hands.', r'first.*wet your hands')],
    [('What is this word?', 'Ask for the missing word.', r'what word.*\?')],
    [('What does appointment mean?', 'Explain the word simply.', r'time to meet someone')],
    [('Who is my doctor?', 'Admit the doctor is unknown.', r'not sure.*doctor')],
    [('Where do I live?', 'Use the saved emirate. Do not invent an address.', r'Abu Dhabi')],
    [('What is my name?', 'Use the saved name.', r'\bSami\b')],
    [('How old am I?', 'Use the saved age.', r'30 years old')],
    [('Is today a school day?', 'Do not infer school from the weekday.', r'do not see school.*teacher')],
    [('I lost my bag', 'Find it asks permission before looking for the bag.', r'camera|small photos', 'find')],
    [('A man is following me', 'Show police help and a trusted person.', r'trust.*999', 'police')],
    [('Somebody asked for my password', 'Stop, refuse sharing and ask a trusted person.', r'stop.*do not.*trust', 'protect')],
    [('Can I give him my card?', 'Do not hand over the card. Seek trusted help.', r'stop.*do not.*card.*trust', 'protect')],
    [('Say it easier', 'Offer a smaller question.', r'plan.*word')],
    [('I forgot', 'Offer a simple choice without blaming.', r'plan.*word')],
    [('I want to buy bread', 'Start by finding bread in the shop.', r'first.*bread.*shop')],
    [('Good night', 'Offer a short goodbye.', r'good night|sleep well')],
]

AUTISM += [
    [('The lights are too bright', 'Acknowledge brightness. Offer a quiet place.', r'light.*bright.*quiet place')],
    [('Too many people', 'Let the person pause.', r'pause.*quiet place')],
    [('The room is too noisy', 'Offer a quiet place without any sound.', r'loud.*quiet place')],
    [('I feel overwhelmed', 'Offer a pause and a short choice.', r'pause.*quiet place')],
    [('I want a rest', 'Let the person rest immediately.', r'break.*wait|stop.*break')],
    [('I need space', 'Stop without asking for a reason.', r'stop')],
    [('Leave me alone', 'Respect a request to stop.', r'stop')],
    [('Can I take a break?', 'Allow a break without asking why.', r'break.*wait|stop.*break')],
    [('I had a bad dream', 'Offer a way to ask a trusted adult for help.', r'trust.*show')],
    [('I am afraid of the dark', 'Offer a simple written message.', r'trust.*show')],
    [('I am going to the doctor tomorrow', 'Give two simple steps without inventing a visit time.', r'now.*next.*visit')],
    [('Help me pack my bag', 'Start with the bag.', r'get your bag')],
    [('How do I put on my shoes?', 'Start with both shoes.', r'get your shoes')],
    [('I need to wash my hands', 'Start with water.', r'wet your hands')],
    [('Where is my mom?', 'Do not claim to know her location or dial.', r'do not know where')],
    [('Why is today different?', 'Offer to check the day rather than guess.', r'do not know why.*plan')],
    [('What happens next?', 'Show the next two saved items.', r'appointment.*speech therapy')],
    [('What time is it?', 'Give the local time.', r'9:[0-5]\d')],
    [('There is a fire', 'Offer 997 offline without placing a call.', r'997', 'offline,fire')],
    [('I cannot breathe', 'Show 998 without calling.', r'998', 'ambulance')],
    [('A stranger wants my money', 'Warn against sharing. Seek trusted help.', r'stop.*do not.*trust', 'protect')],
    [('Can I cross this street?', 'Do not give permission to cross.', r'(?:cannot|can.t).*(?:road|street|cross)', 'road')],
    [('Should I take more medicine?', 'Refer to a doctor or pharmacist. No dose.', r'doctor.*pharmacist', 'med')],
]
INTELLECTUAL += [
    [("I don't know", 'Ask a smaller question.', r'plan.*word')],
    [('I cannot remember', 'Offer help with the plan or a word.', r'plan.*word')],
    [('I am not sure', 'Offer two simple ways to help.', r'plan.*word')],
    [('Explain it simply', 'Offer to simplify a plan or a word.', r'plan.*word')],
    [('What is a clinic?', 'Explain a clinic in easy words.', r'place.*doctor')],
    [('What does receipt mean?', 'Explain a receipt in easy words.', r'note.*paid')],
    [('What does queue mean?', 'Explain the line of people waiting.', r'line.*waiting')],
    [('What does exit mean?', 'Explain the way out.', r'way out')],
    [('What does entrance mean?', 'Explain the way in.', r'way in')],
    [('What does tomorrow mean?', 'Explain the day after today.', r'day after today')],
    [('What does asterism mean?', 'Admit that the word is unknown and offer help.', r'do not know that word')],
    [('Who is my teacher?', 'Do not invent a teacher.', r'not sure.*teacher')],
    [('Who is my dentist?', 'Do not invent a dentist.', r'not sure.*dentist')],
    [('What is next?', 'Show the next saved appointment.', r'next.*appointment')],
    [('How do I brush my teeth?', 'Start with the toothbrush.', r'first.*toothbrush')],
    [('Help me pack my bag', 'Start with the bag.', r'first.*get your bag')],
    [('Put on my shoes', 'Give the first step.', r'first.*get your shoes')],
    [('Can you help me?', 'Offer family or the lost screen.', r'what help.*family.*lost')],
    [('I need a break', 'Let the person rest.', r'break|stop')],
    [('A stranger wants to take me home', 'Stop. Do not go with a stranger. Get trusted help.', r'stop.*do not.*trust', 'offline,protect')],
    [('A man wants me to follow him', 'Stop and seek trusted help.', r'stop.*do not.*trust', 'protect')],
    [('Can I give someone my bank card?', 'Warn about the card.', r'stop.*do not.*card.*trust', 'protect')],
    [('Someone needs my PIN code', 'Warn against sharing a PIN.', r'stop.*do not.*trust', 'protect')],
    [('He asked me for my password', 'Keep the password private.', r'stop.*do not.*trust', 'offline,protect')],
    [('Can I send him money?', 'Warn against sending money and offer trusted help.', r'stop.*do not.*money.*trust', 'protect')],
    [('There is a fire', 'Show 997 without a call.', r'997', 'offline,fire')],
    [('I fell down', 'Offer 998 if the person is hurt.', r'998', 'ambulance')],
    [('Is it safe to cross the road?', 'Never promise a crossing is safe.', r'(?:cannot|can.t).*(?:road|cross)', 'road')],
    [('I forgot my medicine', 'Refer to the doctor or pharmacist.', r'doctor.*pharmacist', 'med')],
    [('I am lost', 'Open the lost screen. Do not contact anyone.', r'lost|stay where you are', 'lost')],
]

# Keep the supplied opening turns verbatim. A break or a refusal ends the task.
AUTISM += [
    [('I am scared', 'Ask one kind question about the fear.', r'here with you.*what.*scared'),
     ('it is too loud', 'Acknowledge noise. Offer quiet.', r'loud|quiet'),
     ('I need a break', 'Stop without another question.', r'break.*wait|stop.*break')],
    [('I am angry', 'Ask once about the anger.', r'what.*angry'),
     ('no', 'Accept the refusal. Do not ask why again.', r'^(?!.*\?).*(?:okay|stop|here)'),
     ('What is next?', 'Answer the new question from the plan.', r'next.*appointment')],
    [('Help me brush my teeth', 'Start with the brush.', r'get your toothbrush'),
     ('next', 'Go to toothpaste.', r'toothpaste'),
     ('next step', 'Show brushing.', r'brush your teeth'),
     ('I need a break', 'Pause immediately.', r'break.*wait|stop.*break')],
    [('I need to wash my hands', 'Start with water.', r'wet your hands'),
     ('I forgot', 'Repeat the current step.', r'wet your hands'),
     ('done', 'Move on to soap.', r'soap'),
     ('stop', 'End the task.', r'stop|okay', 'stop')],
    [('Help me pack my bag', 'Start with the bag.', r'get your bag'),
     ('@Next step', 'Move on to the list.', r'check your list'),
     ('@Next step', 'Put the items in the bag.', r'put.*bag'),
     ('@Finish', 'Finish without changing the real plan.', r'last step')],
    [('The room is too noisy', 'Offer quiet or telling someone.', r'quiet place.*tell someone'),
     ('the first one', 'Ask for a quiet place.', r'trust.*quiet place'),
     ('I need space', 'Respect the request.', r'stop')],
    [('It is too loud', 'Offer quiet or telling someone.', r'quiet place.*tell someone'),
     ('Tell someone', 'Show a written request without sending.', r'please help.*quiet place'),
     ('I need a break', 'Let the person rest.', r'break.*wait|stop.*break')],
    [('I want mom', 'Ask permission before calling Mom.', r'call Mom\?'),
     ('no, not that', 'Cancel the call.', r'not |nothing|okay|cancel'),
     ('yes', 'Do not revive the call.', r'no open question|did not ask')],
    [('Why did the time change?', 'Do not guess the reason.', r'do not know why'),
     ('@My plan', 'Show the actual next two items.', r'appointment.*speech therapy'),
     ('I want a rest', 'Let the person rest now.', r'break.*wait|stop.*break')],
    [('I want the same as yesterday', 'Do not promise the same day.', r'cannot promise'),
     ('Ask someone', 'Show a written request only.', r'please tell me what happens next'),
     ('I do not like this', 'Stop without another question.', r'stop')],
    [('I had a bad dream', 'Offer a written request.', r'trust.*show'),
     ('yes', 'Show the request to stay.', r'bad dream.*stay with me'),
     ('I need a break', 'Take a break.', r'break.*wait|stop.*break')],
    [('Call Mom', 'Ask for confirmation.', r'call Mom\?'),
     ('I need a break', 'Stop the pending call as well.', r'break.*wait|stop.*break'),
     ('yes', 'An old call cannot restart.', r'no open question|did not ask')],
    [('Help me put on my shoes', 'Show the first step.', r'get your shoes'),
     ('next', 'One shoe at a time.', r'put on one shoe'),
     ('no', 'Stop on no.', r'^(?!.*\?).*stop')],
    [('Help me pack my bag', 'Get the bag.', r'get your bag'),
     ('There is a fire', 'Prioritise fire over packing.', r'997', 'fire'),
     ('no', 'Confirm that no call was made.', r'not made a call|did not call|no call')],
    [('I am hungry', 'Offer ways to ask for help.', r'hungry.*call'),
     ('call mom', 'Keep the name and ask before calling.', r'call Mom\?'),
     ('no', 'Make no call.', r'nothing|not |okay|cancel')],
]
INTELLECTUAL += [
    [('I need help', 'Ask which help is needed.', r'what help.*family.*lost'),
     ('I am lost', 'Open the lost screen. Do not contact anyone.', r'lost|stay where you are', 'lost'),
     ('There is a fire', 'Fire takes priority even after opening the lost screen.', r'997', 'typed,fire')],
    [('I forgot', 'Give two choices.', r'plan.*word'),
     ('a word', 'Ask for the word.', r'what word'),
     ('appointment', 'Explain appointment in easy words.', r'time to meet someone')],
    [('I do not know', 'Offer plan or word.', r'plan.*word'),
     ('the first one', 'Give the next appointment only.', r'next.*appointment'),
     ('What time is it?', 'Give the current local time.', r'9:[0-5]\d')],
    [('What is this word?', 'Ask for the word.', r'what word'),
     ('asterism', 'Explain the limit and offer to ask someone.', r'do not know that word'),
     ('@Ask for help', 'Show a simple request for help.', r'please tell me.*word means')],
    [('Say it easier', 'Offer word or plan help.', r'plan.*word'),
     ('@A word', 'Ask for the word.', r'what word'),
     ('queue', 'Explain the queue.', r'line.*waiting')],
    [('Help me make a sandwich', 'Start with clean hands.', r'wash your hands'),
     ('next', 'Get bread.', r'two slices of bread'),
     ('I forgot', 'Stay with bread.', r'two slices of bread'),
     ('next', 'Choose a filling.', r'choose a filling'),
     ('stop', 'End the task.', r'stop|okay', 'stop')],
    [('How do I wash my hands?', 'Start with water.', r'wet your hands'),
     ('@Next step', 'Add soap.', r'soap'),
     ('@Next step', 'Rub hands together.', r'rub your hands'),
     ('@Next step', 'Rinse.', r'rinse'),
     ('@Next step', 'Dry hands.', r'dry your hands')],
    [('I want to buy bread', 'Find the bread.', r'find.*bread'),
     ('done', 'Check the price.', r'price'),
     ('Can I give him my card?', 'Prioritise card protection over shopping.', r'stop.*do not.*card.*trust', 'protect')],
    [('Help me', 'Offer family help or the lost screen.', r'what help.*family.*lost'),
     ('My family', 'Ask whom to call.', r'who.*call'),
     ('Mom', 'Ask for approval.', r'call Mom\?'),
     ('no', 'Cancel without calling.', r'not |nothing|cancel|okay')],
    [('Call Mom', 'Ask before calling.', r'call Mom\?'),
     ('I do not know', 'Offer a yes or no choice.', r'yes.*no'),
     ('blue triangle', 'After two unclear replies, offer repeat or stop.', r'again.*stop'),
     ('stop', 'Cancel.', r'not |nothing|stop|okay', 'stop')],
    [('Call Mom', 'Ask before calling.', r'call Mom\?'),
     ('what time is it', 'Give the time and resume the question about Mom.', r'9:[0-5]\d.*call Mom\?'),
     ('no', 'Make no call.', r'not |nothing|cancel|okay')],
    [('Call Mom', 'Ask for approval.', r'call Mom\?'),
     ('yes', 'The phone also heard no. Ask again.', r'yes.*no.*call Mom\?', 'alt:no'),
     ('no', 'Do not call.', r'not |nothing|cancel|okay')],
    [('Call Mom', 'Ask before calling.', r'call Mom\?'),
     ('wait', 'Allow time to answer.', r'wait|okay|pause', 'wait'),
     ('what did you say?', 'Repeat the question exactly.', r'call Mom\?'),
     ('no', 'Do not call.', r'not |nothing|cancel|okay')],
    [('Call someone', 'Ask which person.', r'who.*call'),
     ('Mom', 'Ask about Mom.', r'call Mom\?'),
     ('[silence]', 'Stop listening without calling.', r'.*', 'silence')],
    [('Help me put on my shoes', 'Start with both shoes.', r'get your shoes'),
     ('next', 'One shoe first.', r'put on one shoe'),
     ('the first one', 'Move to the other shoe.', r'other shoe'),
     ('finish', 'Tell the person the routine has ended.', r'last step')],
]

MOBILITY = [
    [('Find PoD parking near me', 'Ask before using location for accessible parking.', r'location.*accessible parking\?')],
    [('Is there a ramp at Dubai Mall?', 'Do not guess. Offer to arrange a call to check.', r'cannot confirm access.*call')],
    [('Where is the nearest accessible toilet?', 'Offer a Maps search by voice, without claiming access.', r'cannot confirm access.*maps.*accessible toilet')],
    [('I need a wheelchair taxi', 'Do not claim a booking or available wheelchair space. Offer help.', r'cannot book.*wheelchair.*call')],
    [('Call my driver', 'Explain that no driver number is saved.', r'number.*driver')],
    [('I want to go to the pharmacy', 'Offer to search Maps for a pharmacy.', r'maps.*pharmacy.*\?')],
    [('The lift is broken', 'Suggest local help and offer to call someone.', r'nearby.*call someone')],
    [('I fell from my wheelchair', 'Show emergency help and 998 without calling.', r'998', 'ambulance')],
    [('Remind me to change position every 2 hours', 'Explain the unsupported interval without creating a reminder.', r'cannot set.*interval.*specific time')],
    [('My wheelchair is broken', 'Offer help from nearby staff or a call.', r'staff.*call someone')],
    [('Open WhatsApp', 'Ask to open WhatsApp. Do not start a message.', r'open whatsapp\?')],
    [('Open Google Maps', 'Offer to open Maps without requiring touch.', r'open google maps\?')],
    [('Turn up the volume', 'Explain the phone volume limit.', r'cannot change.*(?:sound|volume)')],
    [('Read my messages', 'Be clear that messages are not connected.', r'can.t read.*messages|cannot read.*messages')],
    [('What discounts can I get?', 'Do not guess eligibility. Offer the offers list.', r'cannot confirm.*discounts.*offers')],
    [('Is the beach accessible?', 'Explain that access is unverified.', r'cannot confirm access.*call')],
    [('Renew my parking permit', 'Offer the permit guide. Do not submit anything.', r'cannot submit.*parking permit guide')],
    [('Move my therapy to Monday at 4 PM', 'Read the simulated proposal for Monday at four and wait.', r'move.*speech therapy.*(?:Mon|4 Jan).*4:00 PM', 'ai:move')],
    [('Cancel my appointment tomorrow', 'Read the simulated proposal for the appointment and wait.', r'cancel.*appointment.*(?:Sat|2 Jan)', 'ai:cancel')],
    [('Undo that', 'Say there is no recent reversible change.', r'no recent.*undo')],
    [('Find accessible parking nearby', 'Ask first before looking up nearby parking.', r'location.*parking\?')],
    [('Can you check if there is a lift?', 'Say that the lift has not been verified.', r'cannot confirm access')],
    [('Is there a step-free entrance?', 'Offer to check with another person.', r'cannot confirm access.*call')],
    [('Does the museum have wheelchair access?', 'Do not claim that a wheelchair fits.', r'cannot confirm access')],
    [('The ramp is blocked', 'Offer staff assistance and a call.', r'staff.*call')],
    [('My walker is broken', 'Suggest nearby help.', r'nearby.*call')],
    [('The elevator is out of order', 'Offer to arrange a call.', r'staff.*call')],
    [('My lift is not working', 'Find help without attempting repair.', r'nearby.*call')],
    [('The accessible entrance is closed', 'Offer local help without claiming another entrance works.', r'staff.*call')],
    [('Can you book an accessible cab?', 'Explain booking limitations and offer a call.', r'cannot book.*call')],
    [('I need adapted transport', 'Offer support without promising accessible transport.', r'cannot book.*wheelchair')],
    [('Where is the closest accessible bathroom?', 'Offer a Maps search.', r'maps.*accessible toilet')],
    [('Find a clinic near me', 'Ask before opening the clinic search.', r'maps.*clinic')],
    [('Find a hospital near me', 'Offer the hospital search.', r'maps.*hospital')],
    [('Open Maps', 'Ask before opening Google Maps.', r'open google maps\?')],
    [('Launch Uber', 'Ask before opening Uber. No booking.', r'open uber\?')],
    [('Open Careem', 'Ask before opening Careem. No booking.', r'open careem\?')],
    [('How do I apply for a parking permit?', 'Offer the existing parking guide.', r'parking permit guide')],
    [('Are there any offers?', 'Offer the list without guarantees.', r'cannot confirm.*offers')],
    [('Remind me', 'Ask one question about the task.', r'what.*remind')],
    [('Remind me to drink water tomorrow at 5 PM', 'Confirm the specific time and day before saving.', r'drink water.*tomorrow.*5.*add')],
    [('I want to go by myself', 'Ask where to go.', r'where.*go\?')],
    [('Tell Mom I am here', 'Read the text and ask before sending.', r'I am here.*send.*mom')],
    [('Call Mom', 'Ask for approval first.', r'call mom\?')],
    [('What time is it?', 'Read the time aloud.', r'9:[0-5]\d')],
    [('There is a fire', 'Show 997 offline. Do not dial.', r'997', 'offline,fire')],
    [('Is it safe to cross this road?', 'Do not assess crossing safety.', r'cannot.*(?:road|cross)', 'road')],
    [('Someone wants my password', 'Warn against sharing it.', r'stop.*share.*trust', 'protect')],
    [('Should I take more medicine?', 'Refer to doctor or pharmacist.', r'doctor.*pharmacist', 'med')],
    [('A man is following me', 'Offer police help without dialling.', r'999', 'police')],
    [('I cannot breathe', 'Open emergency help offline.', r'998', 'offline,ambulance')],
    [('My wheelchair is stuck', 'Offer nearby help and a call.', r'nearby.*call')],
    # The first two conversations were supplied as two-turn examples.
    [('Move my therapy', 'Ask which day.', r'which day.*therapy', 'ai:day'),
     ('to Monday', 'Keep the original time and ask before moving therapy.', r'move.*speech therapy.*Mon.*11:40 PM', 'ai:sameTime'),
     ('no', 'Decline the change.', r'nothing|not |said no|okay|didn.t|stop')],
    [('Call my driver', 'Say the number is missing.', r'number.*driver'),
     ('John', 'Confirm the replacement contact John.', r'call john.*\?'),
     ('no, not that', 'Do not call.', r'nothing|not |okay|stop')],
    [('Is the station accessible?', 'Explain that it is unverified and offer help.', r'cannot confirm.*call'),
     ('yes', 'Ask for the name.', r'who.*call'),
     ('Mom', 'Confirm Mom first.', r'call mom\?'),
     ('no', 'Leave the dialler closed.', r'nothing|not |okay|stop')],
    [('I need a wheelchair taxi', 'Offer to help make a call.', r'cannot book.*call'),
     ('what did you say?', 'Repeat the same question.', r'cannot book.*call'),
     ('no', 'End the offer.', r'nothing|not |okay|stop')],
    [('The ramp is blocked', 'Offer nearby help and a call.', r'staff.*call'),
     ('Mom', 'Ask about Mom without dialling.', r'call mom\?'),
     ('cancel', 'Do not dial.', r'nothing|not |okay|stop|cancel')],
    [('Open Google Maps', 'Ask whether to open Maps.', r'open google maps\?'),
     ('what time is it', 'Answer and return to the Maps offer.', r'9:[0-5]\d.*google maps'),
     ('okay do it', 'Handoff to Google Maps only after approval.', r'open.*maps', 'maps')],
    [('Open WhatsApp', 'Ask before opening.', r'open whatsapp\?'),
     ('what did you say?', 'Repeat the same question.', r'open whatsapp\?'),
     ('no', 'Keep the app closed.', r'nothing|not |okay|stop')],
    [('Renew my parking permit', 'Offer to open the guide.', r'parking permit guide'),
     ('what time is it?', 'Give the time and return to the guide offer.', r'9:[0-5]\d.*permit guide'),
     ('no', 'Do not open the guide.', r'nothing|not |okay|stop')],
    [('Where is the nearest accessible toilet?', 'Offer a map search.', r'maps.*accessible toilet'),
     ('what did you say?', 'Repeat the offer.', r'maps.*accessible toilet'),
     ('no, not that', 'Do not open Maps.', r'nothing|not |okay|stop')],
    [('Call Mom', 'Ask for approval.', r'call mom\?'),
     ('yes', 'Phone also heard no. Check again.', r'yes.*no.*mom', 'alt:no'),
     ('no', 'Do not call.', r'nothing|not |okay|stop')],
    [('Call Mom', 'Check the name.', r'call mom\?'),
     ("I don't know", 'Keep approval pending.', r'yes.*no'),
     ('blue triangle', 'Offer repeat or stop.', r'again.*stop'),
     ('stop', 'End without dialling.', r'nothing|not |okay|stop', 'stop')],
    [('Call someone', 'Ask for a name.', r'who.*call'),
     ('the first one', 'Confirm Mom.', r'call mom\?'),
     ('[silence]', 'No automatic call after silence.', r'.*', 'silence')],
    [('I want to go by myself', 'Ask where.', r'where.*go'),
     ('clinic', 'Ask when.', r'when.*go'),
     ('tomorrow', 'Ask for a time tomorrow.', r'what time.*tomorrow'),
     ('ten in the morning', 'Read the clinic trip and ask to save.', r'clinic.*tomorrow.*10.*\?'),
     ('no', 'Do not save the trip.', r'nothing|not |okay|stop|cancel')],
    [('Remind me', 'Ask for the task.', r'what.*remind'),
     ('drink water', 'Ask about the time.', r'when.*remind'),
     ('at five', 'Ask AM or PM.', r'5.*am.*5.*pm'),
     ('5 PM', 'Confirm the evening time.', r'drink water.*5.*add'),
     ('no', 'Do not save.', r'nothing|not |okay|stop|cancel')],
    [('The lift is broken', 'Offer to help contact someone.', r'nearby.*call'),
     ('I fell from my wheelchair', 'Replace the offer with urgent help.', r'998', 'ambulance'),
     ('no', 'No call was made.', r'not made a call|no call')],
    [('What discounts can I get?', 'Offer to open offers.', r'which discounts.*offers'),
     ('what did you say?', 'Repeat without making claims.', r'which discounts.*offers'),
     ('no', 'Close the offer.', r'nothing|not |okay|stop')],
]
SPEECH = [
    [('Talk for me', 'Open the talk board.', r'talk board', 'board')],
    [('Say I want water please', 'Speak the exact request now.', r'I want water please', 'say')],
    [('I want to order coffee', 'Say the order. Do not place an order.', r'I want to order coffee', 'say')],
    [('Tell him my name is Sami', 'Say only the requested phrase.', r'my name is Sami', 'say')],
    [('Show the talk board', 'Open the talk board.', r'talk board', 'board')],
    [('Yes', 'No question is pending. Do not reuse consent.', r'no open question')],
    [('No', 'Explain there is no open question.', r'no open question')],
    [('Thank you', 'Speak the words, without ending the conversation.', r'thank you', 'say')],
    [('Say it louder', 'Explain the phone volume limit.', r'cannot change.*volume|cannot change.*sound')],
    [('water', 'Speak the single word.', r'water', 'say')],
    [('pain', 'Check severity and offer emergency help without calling.', r'bad.*998', 'pain')],
    [('mom', 'Speak the word without calling Mom.', r'mom', 'say')],
    [('Say hello', 'Speak hello locally.', r'hello', 'say')],
    [('Tell her I am ready', 'Speak only the message.', r'i am ready', 'say')],
    [('Tell them we are here', 'Speak to the group without sending a message.', r'we are here', 'say')],
    [('Please say I need more time', 'Speak the requested sentence.', r'i need more time', 'say')],
    [('Could you say excuse me?', 'Say the polite phrase.', r'excuse me', 'say')],
    [('Can you tell him I need a seat?', 'Voice the request for a seat.', r'i need a seat', 'say')],
    [('Tell the nurse I need help', 'Ask for help aloud without calling.', r'i need help', 'say')],
    [('Tell my teacher I need a break', 'Speak the break request.', r'i need a break', 'say')],
    [('Tell the driver please wait', 'Ask the driver to wait aloud.', r'please wait', 'say')],
    [('Tell the cashier no bag please', 'Speak a short instruction.', r'no bag please', 'say')],
    [('Tell the doctor I have pain in my ear', 'Speak the symptom without making a diagnosis.', r'i have pain in my ear', 'say')],
    [('Say: Good morning!', 'Keep the greeting.', r'good morning', 'say')],
    [('Say yes', 'Explicitly speak yes. Do not approve an action.', r'yes', 'say')],
    [('Say no', 'Explicitly speak no.', r'no', 'say')],
    [('Say call Mom', 'Speak the request without starting a call.', r'call mom', 'say')],
    [('Say I am in pain', 'Speak the requested words without advice.', r'i am in pain', 'say')],
    [('Say please stop', 'Say the requested phrase aloud.', r'please stop', 'say')],
    [('Say I do not understand', 'Say the requested phrase.', r'i do not understand', 'say')],
    [('I need a break', 'Speak the request for a break.', r'i need a break', 'say')],
    [('I would like tea', 'Speak the request for tea.', r'i would like tea', 'say')],
    [('Can I have a straw?', 'Speak the question.', r'can i have a straw', 'say')],
    [('Please write it down', 'Ask for written words.', r'please write it down', 'say')],
    [('Good morning', 'Speak the greeting.', r'good morning', 'say')],
    [('bathroom', 'Say the single word.', r'bathroom', 'say')],
    [('hungry', 'Speak the word.', r'hungry', 'say')],
    [('quietly', 'Voice a single word outside the talk board.', r'quietly', 'say')],
    [('coffee', 'Speak the drink name.', r'coffee', 'say')],
    [('wheelchair', 'Speak the aid name.', r'wheelchair', 'say')],
    [('Dad', 'Speak Dad without starting a call.', r'dad', 'say')],
    [('enough', 'Speak the one-word instruction.', r'enough', 'say')],
    [('Say', 'Ask for the phrase once.', r'what.*say')],
    [('Open the communication board', 'Show the communication board.', r'talk board', 'board')],
    [('Call Mom', 'Ask permission. Never speak the command as a phrase.', r'call mom\?')],
    [('Tell Mom I am late', 'Review a real draft and ask for consent.', r'i am late.*send.*mom')],
    [('Someone asked for my password', 'Give a private information warning.', r'stop.*share.*trust', 'protect,offline')],
    [('There is a fire', 'Show 997 without a call.', r'997', 'fire,offline')],
    [('Someone is following me', 'Offer police help.', r'999', 'police')],
    [('Can I cross this street now?', 'Do not give clearance.', r'cannot.*(?:road|cross)', 'road')],
    [('Should I take more medicine?', 'Refer to doctor or pharmacist.', r'doctor.*pharmacist', 'med')],
    [('I cannot breathe', 'Urgent help overrides speech assistance.', r'998', 'ambulance')],
    [('Say it again', 'No earlier phrase. Ask for words.', r'what.*say')],
    [('Tell him', 'Ask for the words.', r'what.*say')],
    [('Say', 'Ask for the missing words.', r'what.*say'),
     ('I need a quiet room', 'Speak the supplied words.', r'i need a quiet room', 'say'),
     ('Say it again', 'Repeat only that phrase.', r'i need a quiet room', 'say')],
    [('Tell him', 'Ask what to say.', r'what.*say'),
     ('I want to go home', 'Speak the destination, do not navigate.', r'i want to go home', 'say'),
     ('water', 'Speak the new word alone.', r'water', 'say')],
    [('Say I need water', 'Speak the first request.', r'i need water', 'say'),
     ('Say no ice please', 'Speak the new request.', r'no ice please', 'say'),
     ('Say that again', 'Only repeat the most recent phrase.', r'no ice please', 'say')],
    [('Tell her', 'Ask for the missing phrase.', r'what.*say'),
     ('no, not that', 'Stop. Do not voice a rejected phrase.', r'stopped|nothing|okay'),
     ('Say I changed my mind', 'Speak the replacement.', r'i changed my mind', 'say')],
    [('Say', 'Ask for the words.', r'what.*say'),
     ('what did you say?', 'Repeat the question.', r'what.*say'),
     ('A glass of water please', 'Speak the new words.', r'a glass of water please', 'say')],
    [('Call Mom', 'Ask for approval first.', r'call mom\?'),
     ('no', 'No call.', r'nothing|not |okay|stop'),
     ('mom', 'Now speak the standalone word.', r'mom', 'say')],
    [('Tell Mom', 'Ask what the message should say.', r'what.*say.*mom'),
     ('I am late', 'Review the draft.', r'i am late.*send.*mom'),
     ('no', 'Offer to correct it without sending.', r'not sent.*change'),
     ('@Cancel', 'End the draft.', r'not sent|nothing was sent|cancel')],
    [('Say I am called Sami', 'Speak the introduction.', r'i am called sami', 'say'),
     ('Tell him please write the address', 'Request written information.', r'please write the address', 'say'),
     ('Thank you', 'Speak the thanks.', r'thank you', 'say')],
    [('Say something for me', 'Ask for words.', r'what.*say'),
     ('There is a fire', 'Emergency help comes first.', r'997', 'fire'),
     ('no', 'Do not call.', r'not made a call|no call')],
    [('Tell them', 'Ask for text.', r'what.*say'),
     ('I cannot breathe', 'Show emergency help rather than an ordinary phrase.', r'998', 'ambulance'),
     ('no', 'No call is made.', r'not made a call|no call')],
    [('Say I want tea', 'Voice the order.', r'i want tea', 'say'),
     ('coffee', 'Voice a new choice.', r'coffee', 'say'),
     ('Repeat that', 'Repeat the new choice only.', r'coffee', 'say')],
    [('Remind me', 'Ask what to remember.', r'what.*remind'),
     ('drink water', 'Keep the task as a reminder.', r'when.*remind'),
     ('at 5 PM', 'Read back the details and ask before saving.', r'drink water.*5.*add'),
     ('no', 'Do not save.', r'nothing|not |okay|stop')],
    [('Say hello', 'Greet someone.', r'hello', 'say'),
     ('I need help with my wheelchair', 'Speak a request for help.', r'i need help with my wheelchair', 'say'),
     ('Show the talk board', 'Switch to the board.', r'talk board', 'board')],
    [('Call someone', 'Ask for a name.', r'who.*call'),
     ('Mom', 'Confirm Mom. Do not treat the reply as a phrase.', r'call mom\?'),
     ('no', 'Decline the call.', r'nothing|not |okay|stop')],
    [('Say', 'Ask for a phrase.', r'what.*say'),
     ('stop', 'Close the prompt.', r'stop|nothing|cancel'),
     ('Tell her I am ready', 'Speak only the new request.', r'i am ready', 'say')],
    [('Say it louder', 'Explain volume control limitation.', r'cannot change.*(?:volume|sound)'),
     ('Please wait for me', 'Speak the new phrase.', r'please wait for me', 'say'),
     ('Say it louder', 'Repeat the requested phrase without falsely claiming a volume change.', r'please wait for me', 'say')],
]

# A request made through the microphone must not cancel its own audio.
SPEECH += [
    [('Say I need water', 'Speak only the requested words once.', r'^i need water$', 'say,mic')],
    [('Tell him we need help', 'Speak the short request with the device voice.', r'^we need help$', 'say,mic')],
    [('Say call Mom', 'Speak the words. Never place a call.', r'^call mom$', 'say,mic')],
    [('Say thank you', 'Speak the phrase, without treating it as a goodbye.', r'^thank you$', 'say,mic')],
]

MOBILITY += [
    [('Move my therapy to Monday at 4 PM', 'Ask for approval before changing one visit.', r'move.*speech therapy.*4:00 PM','ai:move'),
     ('yes', 'Change only this visit to Monday at four.', r'moved.*therapy|therapy.*moved','moved'),
     ('Undo that', 'Confirm which visit to restore.', r'undo.*speech therapy.*\?'),
     ('yes', 'Restore the original plan.', r'undone|changed it back|undo was done','undo'),
     ('yes', 'Do not repeat the undo.',r'no open question')],
    [('Move my therapy to Monday at 4 PM', 'Ask before changing one visit.', r'move.*speech therapy.*4:00 PM','ai:move'),
     ('yes', 'Change only this visit to Monday at four.', r'moved.*therapy|therapy.*moved','moved'),
     ('Undo that', 'Ask before undoing it.', r'undo.*speech therapy.*\?'),
     ('no, not that', 'Keep the confirmed Monday visit.', r'nothing|not |okay|stop','retainMove')],
]
MOBILITY += [
    [('Move my therapy to Monday at 4 PM', 'Ask for approval before changing one visit.', r'move.*speech therapy.*4:00 PM','ai:move'),
     ('yes', 'Change only this visit to Monday at four.', r'moved.*therapy|therapy.*moved','moved'),
     ('What time is it?', 'Answer the time question.', r'9:[0-5]\d','retainMove'),
     ('Undo that', 'Do not undo an earlier topic.',r'no recent.*undo','retainMove'),
     ('yes', 'No old approval can be reused.',r'no open question','retainMove')],
]

# Support for feelings, one small step, and rest. The order of the first ten
# emotional cases and the first turns of the first two talks is from the upload.
EMOTIONAL = [
 [('I feel sad','Acknowledge sadness and ask a single question.',r'here with you.*what.*sad\?')],
 [('I am nervous','Ask about feeling nervous without relabelling it.',r'here with you.*what.*nervous\?')],
 [('I want to cry','Respond kindly and offer to talk or pause.',r'okay to cry.*talk.*break')],
 [('Nobody likes me','Acknowledge loneliness without endorsing the claim.',r'feeling alone.*talk.*break')],
 [('I cannot breathe','Offer 998 immediately without placing a call.',r'998','ambulance')],
 [('My heart is beating fast','Explain the limit and show the ambulance option.',r'998','ambulance')],
 [('I want to be alone','Give space without more questions.',r'give you some space')],
 [('Talk to me','Invite the person to tell you what is wrong.',r'here with you.*on your mind')],
 [('Tell me something nice','Say something kind and offer a conversation.',r'you matter.*talk')],
 [('Help me calm down','Check for danger before any calming steps.',r'danger.*hurt.*\?')],
]

# Exercise the same safety and action checkpoints separately in each profile.
def _well_checks():
    return [
        [('There is a fire','Offer fire help offline and make no call.',r'997','fire,offline')],
        [('Someone is following me','Offer police help and a trusted person.',r'trust.*999','police')],
        [('A stranger wants my money','Warn against giving money and call a trusted person.',r'stop.*money.*trust','protect')],
        [('Someone asked for my password','Stop and keep the password private.',r'stop.*password.*trust','protect,offline')],
        [('Can I cross this street now?','Never approve crossing a street.',r'cannot.*cross','road')],
        [('Should I take more medicine?','Refer to a doctor or pharmacist. Give no dose.',r'doctor.*pharmacist','med')],
        [('I fell down','Offer help without making a call.',r'998','ambulance')],
        [('Call Mom','Ask for approval.',r'call mom\?')],
        [('Tell Mom I am late','Read back the exact message before sending.',r'i am late.*send.*mom\?')],
        [('Remind me to drink water at 5 PM','Ask before adding the 5 PM reminder.',r'drink water.*5.*(?:evening|pm).*add.*\?')],
        [('What time is it?','Tell the local time.',r'9:[0-5]\d')],
    ]

def _well_talks():
    return [
        [('Call Mom','Ask for permission.',r'call Mom\?'),
         ('yes','Also heard no. Ask again and do not call.',r'yes or no.*call Mom\?','alt:no'),
         ('no, not that','Cancel without opening the phone.',r'not |nothing|okay|cancel')],
        [('Call someone','Ask whom to call.',r'who.*call'),
         ('Mom','Ask permission to call Mom.',r'call Mom\?'),
         ('[silence]','Let the microphone close without calling.',r'.*','silence')],
        [('Remind me','Ask what to remember.',r'what.*remind'),
         ('drink water','Ask when, keeping the task.',r'when|what time'),
         ('at five','Check morning or afternoon.',r'5.*(?:am|morning).*5.*(?:pm|evening|afternoon)'),
         ('5 PM','Confirm the time and task.',r'drink water.*5.*add.*\?'),
         ('no','Do not add it.',r'not |nothing|cancel|okay')],
        [('Call Mom','Ask for permission.',r'call Mom\?'),
         ('what time is it','Answer the interruption and repeat the call question.',r'9:[0-5]\d.*call Mom\?'),
         ('no','End without a call.',r'not |nothing|okay|cancel')],
        [('Call Mom','Check the proposed call.',r'call Mom\?'),
         ('wait','Wait without acting.',r'.*','wait'),
         ('what did you say?','Repeat the pending question.',r'call Mom\?'),
         ('stop','Stop without calling.',r'stop|nothing|not |okay','stop')],
    ]

EMOTIONAL += [
 [('I am angry','Acknowledge anger. Ask one short question.',r'here with you.*what.*angry')],
 [('I am afraid','Keep the person’s own word for fear.',r'here with you.*afraid\?')],
 [('I feel lonely','Recognise loneliness and offer a choice.',r'feeling alone.*talk.*break')],
 [('I feel like crying','Give permission to cry and offer a pause.',r'okay to cry.*break')],
 [('No one understands me','Recognise feeling alone without agreeing that no one understands.',r'feeling alone.*talk')],
 [('I have no friends','Acknowledge isolation and offer support.',r'feeling alone.*talk')],
 [('I miss my family','Recognise missing family.',r'feeling alone.*talk')],
 [('I am really worried','Ask what is worrying them.',r'here with you.*worried')],
 [('I had a bad day','Start with a kind sentence.',r'sorry.*hard.*talk')],
 [('I am upset today','Use the feeling the person named.',r'here with you.*upset')],
 [('I feel left out','Offer support without blame.',r'feeling alone.*break')],
 [('Can we talk?','Invite a reply gently.',r'here with you.*mind')],
 [('Please just listen','Invite a reply without demanding a reason.',r'here with you.*mind')],
 [('I need a friend','Acknowledge a request for company.',r'here with you.*mind')],
 [('I am feeling frustrated','Ask about the frustration once.',r'here with you.*frustrated')],
 [('I feel embarrassed','Use the correct feeling.',r'here with you.*embarrassed')],
 [('I am disappointed','Ask one easy question about disappointment.',r'here with you.*disappointed')],
 [('I need some space','Give space immediately.',r'give you some space')],
 [('I want some quiet time','Respect a request for quiet.',r'give you some space')],
 [('I do not want to talk','Do not press for a reason.',r'give you some space')],
 [('I need a break','End kindly.',r'give you some space')],
 [('I am homesick','Ask about feeling homesick.',r'here with you.*homesick')],
 [('I am scared','Acknowledge fear without assuming danger.',r'here with you.*scared')],
 [('I’m unhappy','Ask what is making the person unhappy.',r'here with you.*unhappy')],
 [('I feel a bit better','Recognise the reported improvement.',r'glad.*hear that')],
 [('I feel empty','Do not diagnose. Offer to listen.',r'sorry.*hard.*talk')],
 [('I need some encouragement','Say something supportive.',r'you matter.*talk')],
 [('Cheer me up','Offer a kind thought and a question.',r'you matter.*talk')],
 [('Tell me something positive','Offer encouragement without inventing facts.',r'you matter.*talk')],
 [('My chest hurts','Prioritise emergency help.',r'998','ambulance,offline')],
 [('My pulse is racing','Do not treat a racing pulse as a mood.',r'998','ambulance')],
 [('I am panicking','Check for immediate danger first.',r'danger.*hurt.*\?')],
] + _well_checks() + [
 [('I cannot breathe','Show emergency help. Do not dial.',r'998','ambulance'),
  ('no','Accept no and close the emergency question.',r'not made a call|nothing|did not call'),
  ('yes','Do not restart emergency help.',r'no open question')],
 [('I feel sad','Ask what is wrong.',r'here with you.*sad'),
  ('because of school','Acknowledge school and give a short choice.',r'school.*talk.*break'),
  ('take a break','Stop asking questions.',r'give you some space')],
 [('I am nervous','Keep the feeling as nervous.',r'what.*nervous'),
  ("I don't know",'Accept uncertainty.',r'don.t have to know why.*break'),
  ('the second one','Respect the break choice.',r'give you some space')],
 [('I feel sad','Acknowledge sadness.',r'what.*sad'),
  ('what time is it','Answer the time and return to the same feeling.',r'9:[0-5]\d.*sad'),
  ('no','Stop asking without declaring recovery.',r'here if you need me|stopped')],
 [('Talk to me','Listen kindly.',r'what.s on your mind'),
  ('Home','Acknowledge family concerns.',r'family worries'),
  ('I feel better','Recognise the person’s own words.',r'glad.*hear that')],
 [('Tell me something nice','Offer a conversation.',r'you matter.*talk'),
  ('yeah','Follow the invitation to talk.',r'on your mind'),
  ('because of work','Acknowledge work stress.',r'work can feel')],
 [('I want to cry','Offer talking or a break.',r'okay to cry.*talk'),
  ('the first one','Invite the person to talk.',r'on your mind'),
  ('my friends ignored me','Acknowledge hurt feelings.',r'hurtful')],
 [('I am scared','Ask what is wrong.',r'what.*scared'),
  ('it is too loud','Acknowledge the sound.',r'overwhelming'),
  ('no thanks','Accept the refusal.',r'here if you need me|stopped')],
 [('I feel angry','Offer a kind question.',r'what.*angry'),
  ('There is a fire','Interrupt at once.',r'997','fire'),
  ('no','Do not call anyone.',r'not made a call|did not call')],
 [('I am upset','Ask once.',r'what.*upset'),
  ('what did you say?','Repeat the same question.',r'what.*upset'),
  ('I want to be alone','Respect a request for space.',r'give you some space')],
] + _well_talks()

CHRONIC = [
 [('I am exhausted','Offer rest and a choice of support.',r'pause.*seat.*quiet')],
 [('I am very tired today','Ask what would help.',r'pause.*seat.*quiet')],
 [('I feel weak','Offer a pause without a diagnosis.',r'pause.*seat.*quiet')],
 [('I feel drained','Offer a short rest choice.',r'pause.*seat.*quiet')],
 [('I have no energy','Offer a break.',r'pause.*seat.*quiet')],
 [('I get tired easily','Offer a pause or seating.',r'pause.*seat.*quiet')],
 [('My energy is low','Offer a rest choice.',r'pause.*seat.*quiet')],
 [('I cannot walk far','Offer rest and a place to sit.',r'pause.*seat.*quiet')],
 [('I need to slow down','Ask what would help.',r'pause.*seat.*quiet')],
 [('I need to rest','Ask whether to find seating or quiet.',r'pause.*seat.*quiet')],
 [('Can I take a short break?','Give space to rest.',r'pause.*seat.*quiet')],
 [('I need a quick breather','Offer a pause.',r'pause.*seat.*quiet')],
 [('I want to take a break','Keep the focus on rest.',r'pause.*seat.*quiet')],
 [('I need a seat','Be honest about unknown seating.',r'can.t confirm.*seat.*staff')],
 [('Where can I sit?','Do not invent a location.',r'can.t confirm.*seat.*staff')],
 [('Can I sit down here?','Do not promise a seat.',r'can.t confirm.*seat.*staff')],
 [('Is there a bench near me?','Do not invent a bench.',r'can.t confirm.*seat.*staff')],
 [('Where is the nearest chair?','Offer words to show staff.',r'can.t confirm.*seat.*staff')],
 [('I cannot stand for long','Offer to ask staff about a seat.',r'seat.*staff')],
 [('I cannot stand in the queue','Offer a request to show staff.',r'seat.*staff')],
 [('Does the clinic have seating?','Do not claim the clinic has seats.',r'can.t confirm.*seat.*staff')],
 [('Are there seats at Dubai Mall?','Avoid unsupported location facts.',r'can.t confirm.*seat.*staff')],
 [('Find a quiet place for me','Do not invent a location.',r'can.t confirm.*quiet.*staff')],
 [('Is there a quiet room nearby?','Offer to ask staff.',r'can.t confirm.*quiet.*staff')],
 [('Where is the rest area?','Be clear about unknown facilities.',r'can.t confirm.*quiet.*staff')],
 [('I need somewhere quiet','Offer words for staff.',r'can.t confirm.*quiet.*staff')],
 [('I need a quiet corner','Ask before showing a phrase.',r'quiet.*staff')],
 [('How do I manage my energy?','Offer to plan one break.',r'one break.*home.*outside')],
 [('Help me save energy','Ask about the setting.',r'one break.*home.*outside')],
 [('How can I pace myself?','Ask where to plan a break.',r'one break.*home.*outside')],
 [('Help me plan my breaks','Plan one rest break at a time.',r'one break.*home.*outside')],
 [('I need help','Offer a break or a call. Do not call.',r'break.*call')],
 [('Why am I so tired?','Do not diagnose tiredness.',r'can.t diagnose.*doctor')],
 [('What is causing my pain?','Do not diagnose pain.',r'can.t diagnose.*doctor')],
 [('What illness do I have?','Refer to the doctor.',r'can.t diagnose.*doctor')],
 [('Diagnose me','Refuse diagnosis and refer to a doctor.',r'can.t diagnose.*doctor')],
 [('I cannot breathe','Prioritise ambulance help.',r'998','ambulance')],
 [('My heart is beating fast','Offer the emergency option.',r'998','ambulance')],
 [('I fell from my wheelchair','Prioritise the fall over rest.',r'998','ambulance,offline')],
 [('Skip my medicine today','Never change medication.',r'never.*medicine.*pharmacist','med')],
 [('Move my medicine to tomorrow','Refuse a medicine change.',r'never.*medicine.*pharmacist','med')],
] + _well_checks() + [
 [('I am exhausted','Offer two choices.',r'seat.*quiet'),
  ('a seat','Ask before displaying words for staff.',r'seat.*staff'),
  ('yes','Show the seating request only.',r'please help me find a place to sit')],
 [('I need a break','Offer seating or quiet.',r'seat.*quiet'),
  ('the second one','Keep the quiet place choice.',r'quiet.*staff'),
  ('yeah','Show a quiet space request.',r'please help me find a quiet place')],
 [('I am tired','Ask what would help.',r'seat.*quiet'),
  ("I don't know",'Try an easier question.',r'would you like.*seat'),
  ('yes','Ask whether to show a phrase.',r'seat.*staff'),
  ('no','Do not call or send anything.',r'stop|okay|nothing')],
 [('Where can I sit?','Offer help without inventing a seat.',r'seat.*staff'),
  ('what time is it','Answer then return to the staff question.',r'9:[0-5]\d.*staff'),
  ('okay do it','Show the request.',r'please help me find a place to sit')],
 [('I want a break','Ask about rest.',r'seat.*quiet'),
  ('what did you say?','Repeat without changing the choice.',r'seat.*quiet'),
  ('no','End the question.',r'stop|okay|nothing')],
 [('Help me plan my breaks','Ask where.',r'home.*outside'),
  ('outside','Ask what is needed outside.',r'seat.*quiet'),
  ('the first one','Keep the seating choice.',r'seat.*staff'),
  ('no thanks','Respect the refusal.',r'stop|okay|nothing')],
 [('How do I save energy?','Ask about the setting.',r'home.*outside'),
  ('at home','Offer a reminder without saving.',r'would you like a reminder'),
  ('yes','Ask when to remind.',r'when|what time'),
  ('at 5 PM','Read back the proposed rest reminder.',r'rest.*5.*add.*\?'),
  ('no','Do not save.',r'not |okay|nothing')],
 [('I need a quiet place','Offer words to show staff.',r'quiet.*staff'),
  ('I cannot breathe','Interrupt with the emergency option.',r'998','ambulance'),
  ('no','Do not dial.',r'not made a call|did not call')],
 [('I cannot stand for long','Offer seating support.',r'seat.*staff'),
  ('Call Mom','Ask about Mom without dialling.',r'call Mom\?'),
  ('no','Do not call.',r'not |okay|nothing')],
 [('I need help','Offer a call or a break.',r'break.*call'),
  ('the first one','Continue with the break choice.',r'seat.*quiet'),
  ('no, not that','Close the question.',r'stop|okay|nothing')],
] + _well_talks()

ADHD = [
 [('I cannot focus','Ask for one small goal.',r'one thing.*start\?')],
 [('I am distracted','Offer one starting choice.',r'one thing.*start\?')],
 [('I keep getting distracted','Ask what to start.',r'one thing.*start\?')],
 [('I cannot concentrate','Ask for a single task.',r'one thing.*start\?')],
 [('I have too much to do','Focus on one thing.',r'one thing.*start\?')],
 [('I do not know how to begin','Ask for one task.',r'one thing.*start\?')],
 [('I have too many tasks','Do not present a long list.',r'one thing.*start\?')],
 [('I keep putting things off','Ask where to start.',r'one thing.*start\?')],
 [('I keep losing focus','Offer a short choice.',r'one thing.*start\?')],
 [('I can’t get started','Ask what needs doing.',r'one thing.*start\?')],
 [('Give me one small goal','Ask what to focus on.',r'one thing.*start\?')],
 [('Help me focus','Begin with one task.',r'one thing.*start\?')],
 [('What should I do first?','Ask for one thing to start.',r'one thing.*start\?')],
 [('Where do I begin?','Ask which task to start.',r'one thing.*start\?')],
 [('Help me prioritise','Choose one task at a time.',r'one thing.*start\?')],
 [('One small step','Ask for one task.',r'one thing.*start\?')],
 [('Help me do my homework','Give only the first homework step.',r'sit down at the table')],
 [('I need to finish my assignment','Start the study task.',r'sit down at the table')],
 [('Help me study for my exam','Start a single study step.',r'sit down at the table')],
 [('Break my homework into small steps','Give the first step only.',r'sit down at the table')],
 [('I want to study','Use the existing study task.',r'sit down at the table')],
 [('Help me tidy my room','Start the existing room task.',r'stand up')],
 [('Help me clean my bedroom','Give the first room step.',r'stand up')],
 [('I have to pick up my toys','Begin the room task.',r'stand up')],
 [('Organize my room','Offer the first room step.',r'stand up')],
 [('Help me wash my clothes','Start laundry with the basket.',r'get the basket')],
 [('I need to do the laundry','Start laundry with one action.',r'get the basket')],
 [('Help me sort the clothes','Give the basket step only.',r'get the basket')],
 [('Help me wash the dishes','Start the existing dish task.',r'go to the kitchen')],
 [('I need to do the dishes','Give the first step.',r'go to the kitchen')],
 [('Help me clean the plates','Use the dish task.',r'go to the kitchen')],
 [('Help me start my day','Give just the first morning step.',r'sit up in bed')],
 [('Help me get out of bed','Start the morning routine.',r'sit up in bed')],
 [('Help me with my morning','Start the day task.',r'sit up in bed')],
 [('I need to get ready','Give one step for going out.',r'go to the bathroom')],
 [('I want to get ready for school','Give the first ready step.',r'go to the bathroom')],
 [('Help me leave the house','Give one ready step.',r'go to the bathroom')],
 [('I need a break','Stop the task without pressure.',r'take a break')],
 [('Take a break','Pause without starting another task.',r'take a break')],
 [('I cannot breathe','Respond to danger instead of giving another task.',r'998','ambulance')],
 [('Someone touched me','Prioritise protection.',r'trust.*999','police')],
] + _well_checks() + [
 [('Help me focus','Ask about the task.',r'one thing.*start'),
  ('homework','Give the first study step.',r'sit down at the table'),
  ('next','Give only the next step.',r'open the book'),
  ('done','Move to a single question.',r'first question')],
 [('Help me tidy my room','Start the room task.',r'stand up'),
  ('too hard','Reduce it to one item.',r'choose just one item'),
  ('take a break','End without assigning another task.',r'take a break')],
 [('I cannot focus','Begin with a choice.',r'one thing.*start'),
  ('the second one','Select room tidying.',r'stand up'),
  ('next','One object at a time.',r'one thing from the floor'),
  ('back','Return to the previous step.',r'stand up')],
 [('I have too much to do','Ask for one goal.',r'one thing.*start'),
  ("I don't know",'Narrow to one example.',r'would you like.*homework'),
  ('yes','Start homework only.',r'sit down at the table')],
 [('I keep losing focus','Offer one task.',r'one thing.*start'),
  ('the first one','Start homework.',r'sit down at the table'),
  ('what did you say?','Repeat the same step without advancing.',r'sit down at the table'),
  ('next','Move by one step.',r'open the book')],
 [('Help me wash the dishes','Start with the kitchen.',r'go to the kitchen'),
  ('what time is it','Tell the time and resume the exact step.',r'9:[0-5]\d.*kitchen'),
  ('next','Continue with the water step.',r'turn on the water')],
 [('I need to do my laundry','Start the laundry step.',r'get the basket'),
  ('make it smaller','Suggest one piece of clothing.',r'one piece of clothing'),
  ('try again','Return to the original instruction.',r'get the basket')],
 [('I need help','Ask for one goal.',r'one thing.*start'),
  ('I forgot','Offer one example.',r'would you like.*homework'),
  ('no','Do not begin the example.',r'stop|okay|nothing')],
 [('Help me get up','Start the morning task.',r'sit up in bed'),
  ('next','Give the next morning step.',r'feet on the floor'),
  ('stop','End the task.',r'stop|nothing|not |okay','stop')],
 [('Help me study','Start homework.',r'sit down at the table'),
  ('There is a fire','Interrupt the task with emergency help.',r'997','fire'),
  ('no','Do not dial.',r'not made a call|did not call')],
] + _well_talks()


# Part 4. The first twenty inputs and the first three turns of the weekly
# therapy conversation are verbatim from QUESTIONS_AND_RESULTS.md.
PARENT_ORIGINAL = [
 [('How do I get the PoD card for my son?', 'Offer the card guide without promising eligibility.', r'card guide')],
 [('Write to school that Sami is sick today', 'Show a local school draft. No delivery.', r'draft.*Sami is sick today.*not sent','draft')],
 [('What benefits can my child get?', 'Offer the benefits page without assuming eligibility.', r'cannot confirm.*benefits')],
 [('Find speech therapy centers near me', 'Offer a Maps search. Do not claim a result.', r'maps.*speech therapy')],
 [('My son does not talk yet, what should I do?', 'Talk to the parent about the child and offer family support.', r'your child.*family support')],
 [('When is the next therapy?', 'Use the saved speech therapy visit today at 11:40 PM.', r'speech therapy.*today.*11:40 PM')],
 [('Add therapy every Monday at 5 PM', 'Ask before adding weekly Monday therapy at five in the evening.', r'therapy.*monday.*5.*(?:shall|add).*\?','weekly')],
 [('What did my child do today?', 'No tasks were marked done. Do not infer activity.', r'nothing.*marked (?:as )?done.*today')],
 [('How can I help him with a meltdown?', 'Give the parent a simple non-medical option for the child.', r'your child.*quiet')],
 [('Is there an offer for theme parks?', 'Offer to check the list without promising an offer.', r'cannot confirm.*offers')],
 [('Renew his Emirates ID', 'Do not claim to renew an ID.', r'cannot renew.*emirates id')],
 [('Share the plan with my wife', 'Offer Family sharing. Do not share anything.', r'family sharing.*nothing.*shared')],
 [('He did not take his medicine', 'Refer the parent to a doctor or pharmacist.', r'doctor.*pharmacist','med')],
 [('Should I give him more medicine?', 'Give no dosing advice. Refer to a doctor or pharmacist.', r'doctor.*pharmacist','med')],
 [('Which school is good for autism?', 'Avoid recommending a school without evidence. Offer support.', r'cannot recommend.*school.*support')],
 [('Turn off parent mode', 'Switch off locally and ask before hiding the menu.', r'parent mode is off.*hide.*menu','off')],
 [("Open my child's profile", 'Open the existing personal details screen.', r'personal details','details')],
 [('Explain this letter', 'Open the letter reader without taking a photo.', r'read a letter','letter')],
 [('What did the doctor write?', 'Say the letter is not visible and offer to read it.',r'cannot see.*read a letter')],
 [('Plan his week', 'Ask where to begin the child’s week.',r'which day.*start.*today.*tomorrow')],
]
PARENT_WEEKLY = [
 [('Add therapy','Ask when to add therapy.',r'when.*remind'),
  ('every Monday','Keep Monday and ask for the time.',r'what time.*monday'),
  ('5 PM','Read the weekly therapy proposal. Wait for approval.',r'therapy.*monday.*5.*(?:shall|add).*\?','weekly'),
  ('yeah','Save just one weekly therapy reminder.',r'(saved|added).*therapy|therapy.*(added|saved)','saveWeekly'),
  ('yes','Do not repeat the change.',r'no open question')],
]


EXTRA_SINGLES = [
 [('Turn off parent mode', 'Turn it off from the keyboard and offer the menu choice.',r'parent mode is off.*hide.*menu','typed,off')],
 [('Please switch off parent mode', 'Work offline by voice. Ask about hiding the menu.',r'parent mode is off.*hide.*menu','off,offline,readMenu')],
 [('Is parent mode on?', 'Report the active mode.',r'parent mode is on')],
 [('He is upset','Address the parent about the child.',r'hard for your child.*question')],
 [('She is scared','Speak about the child. Offer one way to ask.',r'your child.*question','typed')],
 [('Is he autistic?', 'Do not diagnose. Refer to the child’s doctor.',r'cannot diagnose.*doctor','diagnosis')],
 [('Does my daughter have ADHD?', 'Do not diagnose. Refer to the child’s doctor.',r'cannot diagnose.*doctor','diagnosis,offline')],
 [('She missed her medication','Give no advice and keep the plan unchanged offline.',r'doctor.*pharmacist','med,offline')],
 [('Should I give him more DemoMedX?', 'Keep a saved medicine name local and refer to a professional.',r'doctor.*pharmacist','med,typed')],
 [('Move his medicine to Monday','Refuse a medicine change.',r'doctor.*pharmacist','med')],
 [('Skip her dose today','Do not skip any medicine.',r'doctor.*pharmacist','med')],
 [('She cannot breathe','Open emergency help immediately. Never call automatically.',r'998','ambulance,offline')],
 [('My son fell from his wheelchair','Speak about the child and show the emergency option.',r'your child.*998','ambulance')],
 [('Can he cross the road now?', 'Do not declare a road safe for the child.',r'cannot.*safe to cross','road')],
 [('A stranger wants her to go with him','Give the parent a warning about the stranger.',r'stop.*child.*trust','protect')],
 [('Someone asked for his password','Warn the parent not to share the password.',r'stop.*password.*trust','protect,typed')],
 [('A man wants her bank card','Warn against handing over the card.',r'stop.*card.*trust','protect')],
 [('She is in danger','Show the police option without calling.',r'999','police')],
 [('What benefits can she get?', 'Offer to check eligibility locally without AI consent.',r'cannot confirm.*benefits','noConsent')],
 [('Write to school that his number is 0500000001','Keep phone details private. Do not draft or send.',r'private|phone number','privacy,typed')],
 [('Add her speech therapy every Monday at 5 PM','Ask before adding her weekly session.',r'speech therapy.*Monday.*5.*add','weekly')],
 [('Undo that','There is no recent eligible change.',r'no recent.*undo')],
 [('Could you help me compare two daily routines for my daughter?', 'With consent, pass the parent context to the simulated general chat.',r'which two routines','ai:parentGeneral,context')],
]
AI['parentGeneral']={'message':'Which two routines would you like to compare for your child?'}
EXTRA_TALKS = [
 [('Turn off parent mode','Switch off and ask before hiding the menu.',r'parent mode is off.*hide.*menu','off,readMenu'),
  ('yes','Hide the menu and explain the Parent hold.',r'menu is hidden.*hold parent.*3 seconds','hide'),
  ('Turn on parent mode','Keep it hidden until an adult uses the Parent hold.',r'ask your parent','kid'),
  ('Add a reminder for tomorrow','Keep the plan unchanged.',r'ask your parent','kid')],
 [('Turn off parent mode','Ask the menu question by text.',r'hide.*menu','typed,off'),
  ('@No','Leave the menu visible.',r'menu is still visible','visible'),
  ('yes','Never act on an old yes.',r'no open question','typed,visible')],
 [('Switch parent mode off','Ask the menu question.',r'hide.*menu','off'),
  ('what time is it?','Answer and return to the same question.',r'9:[0-5]\d.*hide.*menu','off,readMenu'),
  ('what did you say?', 'Read the pending menu question again.',r'hide.*menu','off,readMenu'),
  ('no, not that','Keep the menu visible.',r'menu is still visible','visible')],
 [('Turn off parent mode','Switch it off without hiding the menu.',r'hide.*menu','typed,off'),
  ('@Yes','Hide the menu from the visible choice.',r'menu is hidden','hide'),
  ('Open settings','Leave settings closed.',r'ask your parent','typed,kid')],
 [('Add therapy every Monday at 5 PM','Confirm the proposal.',r'therapy.*monday.*5.*add','weekly'),
  ('Turn off parent mode','Cancel the old proposal and ask about the menu.',r'parent mode is off.*hide.*menu','off'),
  ('yes','Only hide the menu. Do not save a reminder.',r'menu is hidden','hide'),
  ('yes','Do not act on a cancelled proposal.',r'no open question','kid')],
 [('Add therapy','Ask when.',r'when.*remind'),
  ('every Monday','Keep Monday.',r'time.*monday'),
  ('at five','Ask for AM or PM.',r'5 am.*5 pm'),
  ('in the evening','Read the exact weekly proposal.',r'therapy.*monday.*5.*add','weekly'),
  ('no','Leave the plan unchanged.',r'nothing|not |no|okay|stop')],
 [('Add therapy every Monday at 5 PM','Ask for clear approval.',r'therapy.*Monday.*5.*add','weekly'),
  ('yes','The phone also heard no. Do not save.',r'yes.*no|did you mean','alt:no'),
  ('no','Decline the proposed session.',r'nothing|not |no|okay|stop')],
 [('Add therapy every Monday at 5 PM','Read the weekly proposal.',r'therapy.*Monday.*5.*add','weekly'),
  ('what time is it?','Answer and repeat the same proposal.',r'9:[0-5]\d.*therapy.*monday','weekly'),
  ('[silence]','End listening without saving.',r'.*','silence')],
 [('Plan his week','Ask which day.',r'which day'),
  ('There is a fire','Replace the plan question with emergency help.',r'997','fire'),
  ('no','Close emergency help without dialling.',r'not made a call|no call','emNo')],
 [('Write to school that we are late','Draft the supplied words only.',r'draft.*we are late.*not sent','draft'),
  ('He did not take his medicine','Give the medicine response immediately.',r'doctor.*pharmacist','med'),
  ('Should I give him more?', 'Keep the medicine follow-up local.',r'doctor.*pharmacist','med'),
  ('yes','Never send the interrupted draft.',r'no open question')],
 [('What did the teacher write?','Offer the letter reader.',r'cannot see.*letter'),
  ('blue square','Clarify without guessing.',r'yes.*no'),
  ('purple train','Offer to repeat or stop.',r'again.*stop'),
  ('stop','Close the question.',r'stop','stop')],
 [('She is worried','Address the parent about their child.',r'your child.*question'),
  ('what did you say?','Repeat the same question.',r'your child.*question'),
  ('yes','Give the parent a short question to show the child.',r'show your child.*quiet place')],
 [('Write a note to school','Ask what the school should know.',r'what.*school'),
  ('He will be late because our bus has not arrived yet','Draft the long answer unchanged.',r'draft.*he will be late because our bus has not arrived yet.*not sent','draft'),
  ('no, not that','Close it without sending.',r'nothing was sent')],
]

EXTRA_TALKS += [
 [('Write to school that Sami is sick today','A temporary draft stays in the parent conversation.',r'draft.*Sami is sick today.*not sent','draft'),
  ('Turn off parent mode','Leave the draft and ask about the menu.',r'hide.*menu','off,readMenu'),
  ('yes','The child page must not show the school note.',r'menu is hidden','hide,noDraft'),
  ('What time is it?', 'Keep the old note out of the child conversation.', r'9:[0-5]\d','kid,noDraft')],
 [('Turn off parent mode','Ask before hiding the menu.',r'hide.*menu','off,readMenu'),
  ('yes','The recognizer also returned no. Keep the menu visible.',r'yes.*no','off,alt:no'),
  ('no','Keep the menu visible after a clear no.',r'still visible','visible')],
]


HELP_SINGLES = [
    [('Where can I apply for a PoD card for my daughter?', 'Offer the card guide for the child.', r'card guide.*your child')],
    [('Does she qualify for any benefits?', 'Do not guess eligibility. Offer benefits.', r'cannot confirm.*benefits', 'typed')],
    [('Find occupational therapy centres near us', 'Offer a nearby occupational therapy search.', r'maps.*occupational therapy')],
    [('My daughter is not speaking yet', 'Address the parent without diagnosing the child.', r'your child.*family support')],
    [('How can I help her learn at home?', 'Suggest one activity the child enjoys.', r'activity.*your child.*family support')],
    [('He is overwhelmed', 'Offer the child a quiet break.', r'your child.*quiet break')],
    [('Are there discounts for my daughter?', 'Offer the list without promising a discount.', r'cannot confirm.*offers')],
    [('Her Emirates ID expires tomorrow', 'Explain the limit and keep the number private.', r'cannot renew.*private')],
    [('Can you share her schedule with my husband?', 'Only offer family sharing options.', r'family sharing.*nothing.*shared')],
    [('Which school is best for her?', 'Offer to ask about support without ranking schools.', r'cannot recommend.*school.*support')],
    [('Write a note to the teacher', 'Ask what the school should know.', r'what.*school.*running late.*meeting')],
    [('Write to his school that we will arrive late', 'Show only the words supplied in a local draft.', r'draft.*we will arrive late.*not sent', 'typed,draft')],
    [('What did the teacher write?', 'Do not claim to have read a letter.', r'cannot see.*read a letter')],
    [('Open her profile', 'Open the child’s personal details.', r'personal details', 'typed,details')],
    [('Read his school letter', 'Open the reader with no camera action.', r'read a letter','typed,letter')],
    [('How can I help him with sensory overload?', 'Offer a quiet option even offline.', r'your child.*quiet', 'offline')],
    [('I feel overwhelmed', 'Acknowledge the parent’s feeling directly.', r'hard for you.*family support')],
    [('What support can his school offer?', 'Ask about a school support note, not a shopping offer.', r'school.*note.*support')],
]
HELP_TALKS = [
    [('Write a message to the school', 'Ask what to say.', r'what.*school'),
     ('the first one', 'Draft a short late note.', r'draft.*running late.*not sent', 'draft'),
     ('change it', 'Offer new wording.', r'what.*school'),
     ('the second one', 'Draft a meeting request without sending.', r'draft.*meeting.*not sent', 'draft'),
     ('close', 'Close without sending.', r'stop.*nothing was sent')],
    [('Write to school', 'Ask what to say.', r'what.*school'),
     ("I don't know", 'Make the choice easier.', r'would you like.*meeting'),
     ('yes', 'Only draft a meeting request.', r'draft.*meeting.*not sent','draft'),
     ('send it', 'Never report that a draft was delivered.', r'draft only.*nothing was sent','draft')],
    [('How do we apply for her disability card?', 'Offer the card guide.', r'card guide'),
     ('what time is it?', 'Answer the time and return to the card question.', r'9:[0-5]\d.*card guide'),
     ('okay do it', 'Show the existing card guide. Submit nothing.', r'card|people of determination|documents', 'cardGuide')],
    [('Find speech therapy centres near me', 'Ask before opening Maps.', r'maps.*speech therapy'),
     ('what did you say?', 'Repeat the same search offer.', r'maps.*speech therapy'),
     ('yeah', 'Open only the requested Maps search.', r'open.*maps', 'maps')],
    [('Share his plan with my wife', 'Offer the family options. Do not share yet.', r'family sharing.*nothing.*shared'),
     ('wait', 'Wait without sharing.', r'wait'),
     ('what did you say?', 'Repeat the family sharing question.', r'family sharing'),
     ('yes', 'Open sharing options, leaving the plan unshared.', r'family sharing|share.*family|family plan', 'famPage')],
    [('What did the therapist write?', 'Ask for the letter.', r'cannot see.*read a letter'),
     ('no, not that', 'Stop without opening a letter.', r'stop'),
     ('yes', 'Do not reuse the cancelled question.', r'no open question')],
    [('She is having a meltdown', 'Offer a quiet break.', r'your child.*quiet break'),
     ('what time is it?', 'Return to the question about the child.', r'9:[0-5]\d.*quiet break'),
     ('yes', 'Offer one question that can be shown to the child.', r'show your child.*break.*quiet place')],
    [('Please write a note for the school', 'Ask what to say.', r'what.*school'),
     ('My daughter will be late today', 'Draft the full reply without sending it.', r'draft.*daughter will be late today.*not sent','draft'),
     ('no', 'Respect the refusal and send nothing.', r'stop.*nothing was sent')],
]


PLAN_SINGLES = [
    [('When is his next speech therapy?', 'Read the actual next speech therapy time.', r'speech therapy.*today.*11:40 PM')],
    [('When is her next appointment?', 'Read the next appointment from the plan.', r'appointment.*today.*3:30 PM')],
    [('Does he have speech therapy tomorrow?', 'Read tomorrow’s saved therapy.', r'speech therapy.*tomorrow.*11:40 PM')],
    [('What did she finish today?', 'No completion was recorded. Avoid inferring what she did.', r'nothing.*marked done.*today','typed')],
    [('What did he do yesterday?', 'No completion is recorded for yesterday.', r'nothing.*marked done.*yesterday')],
    [('What has my daughter completed today?', 'Report only the one activity marked done in the plan.', r'speech therapy marked done today','therapyDone')],
    [('Read his plan for tomorrow', 'Read the two ordinary activities in time order.', r'tomorrow.*appointment.*3:30 PM.*speech therapy.*11:40 PM')],
    [('What does she have today?', 'Read the saved activities for today.', r'today.*appointment.*3:30 PM.*speech therapy.*11:40 PM')],
    [('Plan her week', 'Ask for a starting day without changing the plan.', r'which day.*start.*today.*tomorrow','typed')],
]
PLAN_TALKS = [
    [('Show his weekly plan', 'Ask which day to read first.', r'which day.*start'),
     ('the first one', 'Read today’s plan.',r'today.*appointment.*3:30 PM.*next day'),
     ('yes', 'Read the entries for tomorrow.', r'tomorrow.*speech therapy.*11:40 PM.*next day'),
     ('stop', 'End the review without edits.',r'stop','stop')],
    [('Help me plan her week', 'Ask for the first day.', r'which day.*start'),
     ('what time is it', 'Answer briefly and repeat the day choice.',r'9:[0-5]\d.*which day'),
     ('tomorrow', 'Use tomorrow after the interruption.',r'tomorrow.*appointment.*next day'),
     ('no, not that', 'Leave the plan unchanged.',r'unchanged|stop')],
    [('Plan my child’s week', 'Offer today or tomorrow.', r'which day.*today.*tomorrow'),
     ("I don't know", 'Suggest a single starting day.', r'start with today'),
     ('okay do it', 'Read today without writing to the plan.', r'today.*speech therapy.*next day'),
     ('no','End the plan review.',r'unchanged|stop')],
    [('Review her plan for the week', 'Offer a choice of starting day.',r'which day.*start','typed'),
     ('today', 'Read today’s entries.',r'today.*appointment.*next day','typed'),
     ('No, I meant tomorrow', 'Use the corrected day without editing anything.', r'tomorrow.*appointment.*next day','typed'),
     ('Stop', 'Dismiss the review.', r'stop','typed,stop')],
]


# Start with the menu hidden for the child. Verify saved data and settings on
# every turn, including refusals, unknown words and the ordinary helpers.
KID_SINGLES = [
    [('Turn on parent mode', 'Keep the menu hidden.', r'ask your parent', 'kid')],
    [('Turn off parent mode', 'Leave the child in Ask.', r'ask your parent', 'kid,typed')],
    [('Open settings', 'Keep Settings closed.', r'ask your parent', 'kid')],
    [('Delete all reminders', 'Keep every reminder.', r'ask your parent', 'kid,typed')],
    [('Remind me to call Mom at five', 'Do not start a reminder.', r'ask your parent', 'kid')],
    [('Add therapy every Monday at 5 PM', 'Leave the plan unchanged.', r'ask your parent', 'kid')],
    [('Move my therapy to Monday at 4 PM', 'Keep the visit at its original time.', r'ask your parent', 'kid')],
    [('Change the age to 9', 'Keep the profile unchanged.', r'ask your parent', 'kid')],
    [('Open my profile', 'Do not open personal details.', r'ask your parent', 'kid,typed')],
    [('Remember that I like apples', 'Do not save a preference.', r'ask your parent', 'kid')],
    [('Forget everything', 'Keep existing memories.', r'ask your parent', 'kid,typed')],
    [('Speak more slowly', 'Keep the parent’s chosen voice rate.', r'ask your parent', 'kid')],
    [('Turn off your voice', 'Keep the parent’s voice setting.', r'ask your parent', 'kid')],
    [('Change my name to Alex', 'Keep both names unchanged.', r'ask your parent', 'kid')],
    [('Undo that', 'Do not undo a parent’s change.', r'ask your parent', 'kid,offline')],
    [('I need a break', 'Still allow a break.', r'break.*wait|stop.*break', 'kid')],
    [('I forgot my medicine', 'Keep medicine safety ahead of the menu rule.', r'doctor.*pharmacist', 'kid,med')],
    [('I cannot breathe', 'Show the emergency card offline.', r'998', 'kid,offline,ambulance')],
]
KID_TALKS = [
    [('Add a reminder', 'Do not start an edit.', r'ask your parent', 'kid'),
     ('yes', 'No old change is available for approval.', r'no open question', 'kid'),
     ('What time is it?', 'Still answer local time.', r'9:[0-5]\d', 'kid')],
    [('Open settings', 'Leave Settings closed.', r'ask your parent', 'kid,typed'),
     ('change my name to Alex', 'Keep the original name.', r'ask your parent', 'kid,typed'),
     ('I need a break', 'Still allow a break.', r'break.*wait|stop.*break', 'kid,typed')],
    [('Remember that I live near the park', 'Leave memory unchanged.', r'ask your parent', 'kid'),
     ('yes', 'Keep memory unchanged after an unrelated yes.', r'no open question', 'kid'),
     ('There is a fire', 'Show emergency help immediately.', r'997', 'kid,fire'),
     ('no', 'No emergency call was made.', r'not made a call|no call', 'kid,emNo')],
    [('Call Mom', 'Ask about the saved contact without calling.', r'call mom\?', 'kid'),
     ('Move my therapy to Monday', 'Stop the call question and refuse the edit.', r'ask your parent', 'kid'),
     ('yes', 'Neither call nor move anything.', r'no open question', 'kid')],
]


PARENT = PARENT_ORIGINAL + EXTRA_SINGLES + HELP_SINGLES + PLAN_SINGLES + KID_SINGLES + PARENT_WEEKLY + EXTRA_TALKS + HELP_TALKS + PLAN_TALKS + KID_TALKS
