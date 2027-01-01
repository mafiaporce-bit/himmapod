/* Himmapod: the helpers without buttons, for people who cannot see them (loaded after voicefirst.js). Only while VoiceFirst is on and her voice is on.
     Himma sees   The camera opens: "Hold the phone still. I am looking." When the picture is still and bright enough she takes ONE photo by herself and says what is there. Then she listens:
                  a question, "read the text", "look again", "say it again", "go back". "this" or "here" in the question = a new photo, else the same photo. Never a photo without the person: only at the
                  opening and when they ask for it (each photo goes to the AI).
     Find it      She asks what to look for and listens. In the middle of a search a tap, or the sentence about touching, opens the microphone: "I have it", "keep looking", "stop".
     Questions    The first "may I?" of both pages and the question about the AI are read aloud and can be answered by voice. Nothing starts before a clear yes.
   One big box shows what she does: looking, speaking, listening, tap anywhere. The buttons are hidden (class hf on #fit), the arrow back stays. Never two at once: she speaks, one second, the microphone.
   Nothing that is heard is kept or sent, only a question about the photo goes to the AI with it. English only for now. */
Object.assign(STR.en, {
  hfIdentity: 'I can’t identify a person. I can describe what is in front of you.', hfPrivate: 'I cannot send a photo or question containing private details. Please ask someone you trust.',
  hfHold: 'Hold the phone still. I am looking.', hfHint: 'Ask me something, or say: look again.', hfYN: 'Is that okay? Please say yes or no.', hfCam: 'I cannot open the camera. Please ask someone to allow it for you.', hfTouch: 'I cannot feel what you touch. Say "I have it" when you hold it.', hfKeep: 'Okay. I keep looking.', hfMoving: 'Please hold the phone still.',
  hfLook: 'Looking…', hfSpeak: 'Speaking…', hfHear: 'Listening…', hfWaits: 'One moment…', hfSayS: 'Say: look again, read the text, or go back', hfSayF: 'Say: I have it, keep looking, or stop', hfSayY: 'Say: yes or no', hfSayP: 'Say what you are looking for, or go back',
});
const HandsFree = window.HandsFree = {
  GAP: 1000, n: 0, timer: 0, want: false, quiet: 0, at: 0, mic: false, got: false, skip: false, told: false, hold: false, tap0: false, auto1: 0, leaving: false, end: false, stopped: false,
  END: /^(?:(?:please|okay|ok|himma|no) )*(?:go back|back|stop(?: it| looking| searching| the camera)?|(?:close|exit|quit)(?: it| this| the camera)?|(?:turn|switch) off the camera|(?:im |i am )?(?:finished|done)|(?:thats|that is) (?:all|it|enough)|nothing|never ?mind|no(?: thanks?| thank you)?|thanks?(?: you)?(?: (?:so|very) much)?|(?:good ?)?bye|cancel)(?: (?:please|himma|now|thanks?|thank you))*$/,
  LOOK: /^(?:(?:please|okay|ok|himma|can you|and|now) )*(?:(?:look|see|check)(?: (?:again|now|here|there|once more|one more time))*|look at (?:this|that|it)(?: (?:again|now))?|(?:take )?(?:a|another|one more|a new|new|next)(?: new)? (?:photo|picture|look|one)|next|again|what(?:s| is)? (?:this|that|here|there|in front of me|around me)(?: now)?|(?:what|tell me what) (?:do |can )?you (?:can )?see(?: (?:now|here))?|describe (?:it|this|that))(?: (?:please|now|himma))*$/,
  READ: /^(?:(?:please|okay|ok|himma|can you|could you|and|now) )*(?:read(?: (?:it|this|that|all|everything|out loud|aloud|(?:(?:me|all) )?(?:the |this |that |all the )?(?:text|label|words?|sign|letter|page|paper|writing|menu|name)))?(?: (?:to|for) me)?|what does (?:it|this|that|the (?:text|label|sign|paper)) say|what is written(?: (?:here|there|on it))?)(?: (?:please|now|himma))*$/,
  OUT: /^(?:(?:please|himma|hey|can you|could you) )*(?:call|phone|text|message|send|remind|open|play|emergency|what time|what day|what is the (?:time|date|weather)|whats the (?:time|date|weather)|i (?:am|feel) (?:lost|sick|scared|hungry|thirsty|sad)|im (?:lost|sick|scared|hungry|thirsty|sad)|help(?: me)?$)\b/,
  on() { return VoiceFirst.on() && !Quiet.on && !window.Lock?.on; },
  // Keep the user's question in memory only, including through the first
  // camera permission question. A later visit must not reuse it.
  scene(raw) {
    const s = Does.norm(raw).replace(/^(?:(?:please|himma|can you|could you|will you|would you|tell me|show me) )+/, '').replace(/(?: (?:please|for me|to me|himma))+$/, '');
    if (!s || /\b(?:whatsapp|e ?mail|my messages?|my plan|my schedule|my reminders?|my appointment|my benefits|my notifications?)\b/.test(s)) return null;
    if (this.identity(s)) return { refusal: t('hfIdentity') };
    if (/^(?:read|scan|describe|look at|take a (?:photo|picture) of)\b/.test(s) && this.refusal(raw)) return { refusal: t('hfPrivate') };
    // A description of low vision is not, by itself, permission to take a photo.
    if (/^i (?:am blind|cannot see|cant see|can not see)$/.test(s)) return { refusal: 'I can describe a photo. Say “look around” when you want me to look.' };
    const read = this.READ.test(s) || /^(?:read|scan|read out|read me|read aloud|read out loud|what does|what is written on|what does it say on) (?:my |the |this |that |these |a |an )?(?:(?:school|printed|handwritten|food|milk|street|bus|shop|product|paper|price) )?(?:letters?|document|page|paper|envelope|labels?|packet|bottle|box|signs?|menu|board|book|instructions?|receipt|ticket|post(?:er)?|price tag|screen|note|words?|text|writing|packaging|package|bank card|id card|pod card|card|prescription)(?: say| aloud| out loud)?$/.test(s);
    // A date or a quantity alone isn't a request to look around.
    const object = new RegExp('\\b(?:my|the) (?:' + Mem.THINGS + '|dress|skirt|sweater|jumper|milk|juice|food|carton|packet|label|wall|sofa|table|floor|car)\\b').test(s);
    const visual = /^(?:what|whats|which|is|are|how|do|does|can|tell|describe|check|count|read|see|look|show|use (?:my|the) camera|take a (?:photo|picture))\b/.test(s) && (
      /\b(?:colou?rs?|expiry|expiration|expires?|best before|use by)\b/.test(s) && (object || /\b(?:this|these|that|those|here|wearing|holding)\b/.test(s))
      || /\b(?:this|these|that|those|here|in my hand|in front of me|around me)\b/.test(s) && /\b(?:money|cash|notes?|banknotes?|bills?|coins?|dirhams?|amount|price|worth|value|denomination|how much (?:is|are) (?:this|that|these|those)|number|light|lights|door|holding|wearing|see|written|says?|object|pictured|picture|photo|looks? like)\b/.test(s)
      || /\b(?:lights?|lamps?|fan|tv|television|switch|tap|stove|oven|door|window|gate|fridge|bottle|box)\b.*\b(?:on|off|turned on|switched off|open|shut|closed|lit|empty|full)\b/.test(s)
      || /\b(?:anyone|anybody|people|persons?|someone|somebody|chairs?|things?)\b.*\b(?:room|here|near me|there|around me|ahead|behind me|beside me|in front|door|photo|picture)\b/.test(s)
      || /^(?:what(?:s| is| are) (?:this|that|these|those|in front of me|ahead of me|around me|on (?:my|the) (?:table|desk|floor|plate|shelf|chair)|i am holding|in my hand)|what am i (?:holding|wearing|looking at)|what (?:can |do )?you see|describe (?:this|that|the room|my surroundings|what you see)|look (?:in front of me|around|at this)|use (?:my|the) camera|take a (?:photo|picture))$/.test(s)
    );
    if (!visual && !read) return null;
    return { mode: read ? 'read' : 'ask', question: String(raw).trim().slice(0, 200) };
  },
  identity(s) {
    return /\b(?:who (?:is|are|was) (?:this|that|these|those|he|she|they|the (?:man|woman|person|boy|girl)|in (?:the|this) (?:photo|picture|room))|(?:identify|recognize|recognise|name) (?:this|that|the|these|those|him|her|them)|is (?:this|that|it) (?:my (?:mom|mother|dad|father|son|daughter|friend|wife|husband)|him|her)|(?:this|that|the) (?:mans|womans|persons|girls|boys) name|whose face)\b/.test(s);
  },
  refusal(raw) {
    const s = Does.norm(raw);
    if (this.identity(s)) return t('hfIdentity');
    if (phoneSpots(raw, true).length || Meds.has(raw) || Mem.MED.test(raw) || /\b(?:bank card|cards?|(?:emirates|my|this|the) id|passports?|prescriptions?|passwords?|pin code|phone numbers?|medical details|credit card|id number)\b/.test(s)) return t('hfPrivate');
    return '';
  },
  request(raw, voice, pending) {
    if (!this.on()) return false;
    const f = Finder.hear(Does.tidy(Does.norm(raw)));
    const scene = !f && this.scene(raw);
    if (!f && !scene) return false;
    const refusal = scene?.refusal || this.refusal(raw);
    // Reply in the conversation while offline. Opening the camera page would
    // interrupt the spoken error and could restart the camera on reconnect.
    if (refusal || !isOnline()) {
      const words = refusal || t('fsNoNet');
      if (pending) return OpenQuestion.again(pending, words, voice);
      OpenQuestion.tell(words, voice); return true;
    }
    OpenQuestion.take();
    if (f) Finder.go(f.x);
    else {
      this.toSee = scene;
      try { Fit.open('sees'); } finally { this.toSee = null; }
    }
    return true;
  },
  page() { return this.on() && Fit.isOpen() && (Fit.view === 'sees' || Fit.view === 'find'); },
  sees() { return Fit.view === 'sees'; },
  /** the page asks for a yes */
  asks() { return this.sees() ? !State.get().settings.seesOk : Finder.step === 'first' || Finder.step === 'got' && !!Finder.where; },
  // A cancelled recording has no completion callback. Release our own
  // text receiver so it cannot take over the next question on Ask.
  releaseMic() {
    if (this.sink && Live.sink === this.sink) {
      if (Mic.active) Mic.listen();
      Live.sink = null;
    }
    this.mic = false; this.sink = null;
  },
  reset() { this.sceneForRun = null; this.n++; this.want = this.skip = this.told = this.hold = this.end = this.stopped = false; this.quiet = 0; this.releaseMic(); },
  say(x, want = true, reply) { this.stopped = false; this.want = want; this.at = Date.now(); this.quiet = 0; Speech.nice(x, null, true, reply || { role: 'bot', local: true, priv: true, text: x }); this.paint(); },
  /** 'look' | 'speak' | 'hear' | 'wait' | 'tap' */
  state() { const F = Finder; if (Mic.active) return Mic.open === false ? 'wait' : 'hear'; if (Speech.speaking || this.at && Date.now() - this.at < 900) return 'speak'; if (this.sees() ? Sees.busy || this.auto1 : F.step === 'look' && !this.hold) return 'look'; return this.want ? 'wait' : 'tap'; },
  /* ---------- the big box ---------- */
  I: { look: Fit.I.cam, speak: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a5.500 5.500 0 0 1 0 8M19 5a9.600 9.600 0 0 1 0 14"/>', hear: Fit.I.mic, wait: Fit.I.mic, tap: Fit.I.mic },
  hint() { return t(this.asks() ? 'hfSayY' : this.sees() ? 'hfSayS' : Finder.step === 'pick' || Finder.step === 'got' ? 'hfSayP' : 'hfSayF'); },
  paint() {
    const el = Fit.el; if (!el) return; const on = this.page(); el.classList.toggle('hf', on); let b = $('#hfBox', el); if (!on) { b?.remove(); $('#hfHint', el)?.remove(); return; }
    const box = $('.in', el); if (!b) { const note = $('.ftn', box), html = '<button type="button" id="hfBox"><span></span></button><p id="hfHint"></p>'; if (note) note.insertAdjacentHTML('beforebegin', html); else box.insertAdjacentHTML('beforeend', html); b = $('#hfBox', el); }
    const s = this.state(), x = t({ look: 'hfLook', speak: 'hfSpeak', hear: 'hfHear', wait: 'hfWaits', tap: 'vfBtn' }[s]); if (b.dataset.s !== s) { b.dataset.s = s; b.innerHTML = `${Fit.svg(this.I[s])}<span>${h(x)}</span>`; } const p = $('#hfHint', el), y = this.hint(); if (p.textContent !== y) p.textContent = y;
  },
  /** every 150 ms while one of the two pages is open: paints the box, and opens the microphone one second after her last word */
  beat() {
    if (!this.page()) { clearInterval(this.timer); this.timer = 0; this.releaseMic(); this.want = false; Fit.el?.classList.remove('hf'); return; } this.paint(); const now = Date.now();
    if (!this.want || Mic.active || UI.sheetOpen || !VoiceFirst.front() || this.sees() && (Sees.busy || this.auto1) || AskTap.going()) { this.quiet = 0; return; }
    if (Speech.speaking) { this.quiet = 0; this.at = 0; return; } if (this.at && now - this.at < (Speech.reply ? 7000 : 900)) return;   // her voice is still on its way
    if (!this.quiet) this.quiet = now; if (now - this.quiet < this.GAP) return; if (this.end) { this.end = false; this.close(); return; } this.listen();
  },
  run() { if (!this.timer) this.timer = setInterval(() => this.beat(), 150); this.beat(); },
  listen() {
    this.want = false; this.quiet = 0; if (Mic.active || !this.page()) return; if (!AskTap.can()) { if (!this.told2) { this.told2 = true; this.say(t('vfMic'), false); } return; }
    const my = ++this.n; this.got = false; this.mic = true; const sink = this.sink = Live.sink = () => { }; const end = () => { if (Live.sink === sink) Live.sink = null; this.mic = false; if (InApp && !window.Hands?.on && !Speech.speaking) setTimeout(() => { if (!Mic.active && !Speech.speaking && !window.Hands?.on) try { Native.endConversation(); } catch (e) { } }, 60); };
    Mic.listen(x => { this.got = true; end(); if (my === this.n && this.page()) this.hear(x); }, () => { end(); setTimeout(() => { if (!this.got && my === this.n && this.page() && !this.leaving) this.nobody(); }, 40); }); if (!Mic.active) { Live.sink = null; this.mic = false; }
  },
  /** nobody spoke, or a tap stopped it */
  nobody() {
    if (this.hold) { this.goOn(); return; }   // in the middle of a search: she just looks on
    if (this.stopped) return; this.stopped = true; setTimeout(() => { if (this.page() && !Mic.active && !Speech.speaking && this.stopped) Speech.nice(t('vfStopped'), null, true, { role: 'bot', local: true, priv: true, text: t('vfStopped') }); }, 500);
  },
  /** a tap anywhere but on the arrow, or "Hey Himma" */
  tap() {
    if (Mic.active) { this.n++; this.got = true; this.mic = false; Live.sink = null; Mic.listen(); Cue.play('stop'); if (InApp) try { Native.endConversation(); } catch (e) { } this.nobody(); return; } if (this.sees() && (Sees.busy || this.auto1)) { buzz(30); return; } Cue.play('tap'); if (Speech.speaking) Speech.stop(); this.stopped = false; if (!this.sees() && Finder.step === 'look') this.hold = true; this.listen();
  },
  /** out of the page. The first page of Ask says hello again */
  close() { Fit.close(); },
  /** something that is not for this page: an emergency, a call, another helper. The talk on Ask takes it */
  leave(x) { this.leaving = true; Fit.close(); this.leaving = false; UI.go('ask'); setTimeout(() => { if (window.Hands) { window.Hands.start(); Act.choice({ dataset: { text: x } }); } else { if (!Talk.heard(x)) Chat.put(x, true); } }, 80); },
  yes(x) { const s = Does.norm(x); return OpenQuestion.yes(s) || /^(?:of course|it is okay|its okay|thats okay|fine|start|yes i agree|i agree)$/.test(s) ? 'yes' : OpenQuestion.no(s) || OpenQuestion.stop(s) ? 'no' : ''; },
  /** the same words, or slower and faster: her last sentence once more */
  again(x, text, reply) { const k = Again.what(x); if (!k || k === 'loud' || k === 'again' && !text) return false; if (k !== 'again') { const S = State.get().settings, R = Speech.RATES, to = k === 'normal' ? 1 : R[clamp(R.indexOf(Speech.rate()) + (k === 'slow' ? -1 : 1), 0, R.length - 1)]; if (to === 1) delete S.voiceRate; else S.voiceRate = to; State.save(); } this.say(text || t('agNormal'), true, reply); return true; },

  hear(x) {
    const s = Does.tidy(Does.norm(x)); if (!s) { this.want = true; return; } if (Chat.isEmergency(x) || Lost.heard(x) || !Basics.road(x) && PeopleSafety.match(x) && (this.sees() || !/^(?:my |the )?(?:medicine|medication|pills?)$/.test(s))) { this.leave(x); return; }
    if (this.asks()) { const r = this.yes(x); if (!r) { if (this.miss = !this.miss) this.say(t('vfAgain')); else this.nobody(); return; } this.miss = false; if (this.sees()) { if (r === 'yes') Act['fs1-ok'](); else this.close(); } else if (Finder.step === 'first') { if (r === 'yes') Act['fi-ok'](); else this.close(); } else if (r === 'yes') this.keep(); else this.close(); return; }
    if (Basics.road(x)) { this.hold = false; this.say(t('rdNo')); return; }   // the same honest answer as everywhere, never from a photo
    if (VoiceHelp.lamp(s) || VoiceHelp.caller(s)) { this.say(VoiceHelp.lamp(s) ? VoiceHelp.noLamp : VoiceHelp.noCaller); return; }
    const refusal = this.refusal(x);
    if (refusal && !(Finder.step === 'pick' && !this.sees() && Mem.MED.test(x))) { this.say(refusal); return; }
    if (this.sees()) this.hearSees(x, s); else this.hearFind(x, s);
  },
  hearSees(x, s) {
    const S = Sees, last = S.say, r0 = S.lastRead ? { role: 'bot', local: true, priv: true, text: last } : undefined; if (this.END.test(s)) { this.close(); return; } if (/^(?:look|next|again)/.test(s) === false && this.again(x, last, r0) || /^(?:say|repeat|tell me)\b.*\bagain\b/.test(s) && this.again(x, last, r0)) return;
    if (this.LOOK.test(s)) { this.photo('look'); return; } const fresh = /\b(?:this|these|here|now)\b/.test(s) || !S.photo; if (this.READ.test(s)) { const q = String(x).trim().slice(0, 200); if (fresh) this.photo('read', q); else this.same('read', q); return; }
    const f = Finder.hear(s); if (f) { this.leaving = true; Finder.go(f.x); this.leaving = false; return; } const a = this.scene(x);
    if (a?.refusal) { this.say(a.refusal); return; }
    if (a?.mode) { if (fresh || a.mode === 'read') this.photo(a.mode, a.question); else this.same(a.mode, a.question); return; }
    const d = Does.hear(x); if (d && d.d.id === 'fit-sees') { this.photo('look'); return; } if (d || this.OUT.test(s)) { this.leave(x); return; }
    const q = String(x).trim().slice(0, 200); if (fresh) this.photo('ask', q); else this.same('ask', q);
  },
  same(mode, q) { this.skip = false; Sees.look(mode, q); this.paint(); },
  /** the camera, until the picture is still and bright enough, then one photo */
  async photo(mode, q = '') {
    const run = Fit.run, my = this.auto1 = ++this.n, ok = () => run === Fit.run && my === this.auto1 && this.page(), S = Sees; Speech.stop(); S.photo = ''; S.busy = S.ask = S.tried = false; S.say = t('hfHold'); this.stopped = this.want = false; Fit.paint(); this.paint();
    const fail = text => { this.auto1 = 0; S.off(); S.say = text; Fit.paint(); this.say(text); };
    if (!isOnline()) return fail(t('fsNoNet'));
    if (!State.get().settings.aiConsent) {
      const allowed = await Agent.ensureConsent();
      if (!ok()) return;
      if (!allowed) return fail(t('fsNoAi'));
    }
    if (document.hidden || window.Lock?.on) return fail(t('fsFail'));
    await S.camera(run); if (!ok()) return;
    if (!S.stream) { this.auto1 = 0; S.say = t('hfCam'); Fit.paint(); this.say(S.say); return; }
    this.say(S.say, false); const t0 = Date.now(); let last = null, still = 0, dark = 0, moved = false; await new Promise(r => setTimeout(r, 350));
    for (;;) {
      if (!ok()) return; const v = $('#fsVid'), now = Date.now(); if (document.hidden) { this.auto1 = 0; return; } if (now - t0 > 15000) return fail(t('fsFail'));
      // A stream can report its dimensions before it has delivered a frame.
      if (v?.videoWidth && v.readyState >= 2) {
        const p = Finder.peek(v), light = p.reduce((a, b) => a + b, 0) / p.length, diff = last ? p.reduce((a, b, i) => a + Math.abs(b - last[i]), 0) / p.length : 99; last = p; still = diff < 6 ? still + 1 : 0;
        if (light < 16) {
          if (!dark) dark = now;
          if (now - dark >= 500 && S.say !== t('fiDark')) { Speech.stop(); S.say = t('fiDark'); const e = $('#fsSay'); if (e) e.textContent = S.say; this.say(S.say, false); }
          if (now - dark > 9000) return fail(t('fiDark'));
        } else {
          dark = 0;
          if (!Speech.speaking && (still >= 3 || now - t0 > 8000)) break;
          if (!moved && !Speech.speaking && now - t0 > 5000) { moved = true; this.say(t('hfMoving'), false); }
        }
      }
      await new Promise(r => setTimeout(r, 180));
    }
    if (!ok()) return; if (!S.stream || !$('#fsVid')?.videoWidth || !State.get().settings.aiConsent || window.Lock?.on) return fail(t('fsFail')); this.auto1 = 0; this.skip = true; Cue.play('tap'); S.look(mode, q); this.paint();
  },
  hearFind(x, s) {
    const F = Finder, more = /^(?:(?:please|okay|ok|yes|yeah|no|not yet) ?)*(?:(?:keep|go on|continue|carry on)(?: (?:looking|searching|on|going))?|look (?:again|more|on)|search (?:again|more)|not yet|yes|yeah|yep|sure|okay|ok|again|no)(?: please)?$/, have = /\b(?:i (?:have|got|have got|found|hold|am holding) (?:it|them|my|the)|ive (?:got|found) (?:it|them)|got (?:it|them)|found (?:it|them))\b/;
    if (F.step === 'look' || F.step === 'ask') {
      if (have.test(s) && !/\b(?:not|dont|havent)\b/.test(s)) { this.hold = false; F.have(); return; } if (F.step === 'ask' && /^(?:no|nope|no thanks?|no thank you)$/.test(s) || this.END.test(s) && !/^(?:no|nothing)$/.test(s)) { this.hold = false; this.close(); return; }
      if (F.step === 'look' && this.hold && /^(?:yes|yeah|yep)$/.test(s) && F.found) { this.hold = false; F.have(); return; } if (F.care && F.step === 'ask' && !/keep|look|search|continue|go on/.test(s)) { this.say(F.say); return; }
      if (more.test(s)) { if (F.step === 'ask') Act['fi-more'](); else { this.say(t('hfKeep'), false); this.goOn(); } return; } const m = F.hear(s); if (m?.x) { this.hold = false; F.begin(m.x); return; } if (this.again(x, F.say)) { this.hold = false; return; } const d = Does.hear(x); if (d || this.OUT.test(s)) { this.leave(x); return; } if (F.step === 'look') this.goOn(); else this.say(t('vfAgain')); return;
    }
    if (this.END.test(s)) { this.close(); return; } if (F.step === 'got') { this.close(); return; } if (this.again(x, t('fiQ'))) return; const m = F.hear(s); if (m && !m.x) { this.say(t('fiQ')); return; } if (!m) { const d = Does.hear(x); if (d || this.OUT.test(s)) { this.leave(x); return; } }
    F.begin(m?.x || s.replace(/^(?:(?:please|um|i am|im|looking for|find|i need|its|it is) )+/, '').replace(/(?: (?:please|himma|thanks|thank you|for me|now))+$/, ''));
  },
  goOn() { this.hold = false; this.stopped = false; Finder.last = null; Finder.since = Date.now(); },
  keep() { const ok = Mem.save({ text: Finder.placeText(), thing: Finder.thing, where: Finder.where }); this.close(); setTimeout(() => Speech.nice(t(ok ? 'mmOk' : 'mmPriv'), null, true), 30); },
  /* ---------- a question in a sheet: read aloud, answered by voice. box = still open? ---------- */
  sheet(text, still, done) {
    const my = ++this.n; let tries = 0; const ask = x => { Speech.nice(x, null, true, { role: 'bot', local: true, priv: true, text: x }); let quiet = 0, seen = false; const t0 = Date.now(), iv = setInterval(() => {
      if (my !== this.n || !still()) { clearInterval(iv); return; } if (Speech.speaking) { seen = true; quiet = 0; return; } if (!seen && Date.now() - t0 < (Speech.reply ? 7000 : 1200) || Mic.active || !VoiceFirst.front()) return; if (!quiet) quiet = Date.now(); if (Date.now() - quiet < this.GAP) return; clearInterval(iv); if (!AskTap.can()) return;
      const sink = this.sink = Live.sink = () => { }; Mic.listen(y => { if (Live.sink === sink) Live.sink = null; if (my !== this.n || !still()) return; if (PeopleSafety.match(y) || Lost.heard(y)) {
        done(false);
        if (this.page()) this.leave(y);
        else { UI.go('ask'); Chat.put(y, true); }
        return;
      }
      const r = this.yes(y); if (r) done(r === 'yes'); else if (tries++ < 1) ask(t('vfAgain')); }, () => { if (Live.sink === sink) Live.sink = null; }); if (!Mic.active && Live.sink === sink) Live.sink = null; }, 150); }; ask(text);
  },
};
document.addEventListener('click', e => { const H = HandsFree; if (!H.page() || UI.sheetOpen || !Fit.el.contains(e.target) || e.target.closest('a,input,button:not(#hfBox)')) return; H.tap(); });
/* the pages of fit.js and finder.js */
{ const p = Fit.paint; Fit.paint = function () { const had = this.el?.contains(document.activeElement), x = p.apply(this, arguments); HandsFree.paint(); if (had && HandsFree.page()) $('#hfBox')?.focus({ preventScroll: true }); return x; };   // a double tap of the screen reader works anywhere then
  const g = Fit.go; Fit.go = function () { HandsFree.reset(); HandsFree.auto1 = 0; const x = g.apply(this, arguments); if (HandsFree.page()) { HandsFree.run(); const f = () => { if (HandsFree.page() && !UI.sheetOpen) $('#hfBox')?.focus({ preventScroll: true }); }; f(); setTimeout(f, 160); setTimeout(f, 420); } return x; };
  const c = Fit.close; Fit.close = function () { const H = HandsFree, was = H.page() && !H.leaving; H.reset(); H.auto1 = 0; const x = c.apply(this, arguments); H.paint(); if (was) setTimeout(() => { if (!Fit.isOpen()) VoiceFirst.hello(); }, 60); return x; }; }
{ const s = Sees.start; Sees.start = function () { const H = HandsFree; if (!H.page()) return s.apply(this, arguments);
    if (H.toSee) H.sceneForRun = { ...H.toSee, run: Fit.run };
    const scene = H.sceneForRun?.run === Fit.run && H.sceneForRun;
    this.photo = this.say = this.note = ''; this.busy = this.ask = this.tried = false; if (!State.get().settings.seesOk) { Fit.paint(); H.say(`${t('fsFirst')} ${t('hfYN')}`); return; } H.sceneForRun = null;
    return scene ? H.photo(scene.mode, scene.question) : H.photo('look'); };
  const v = Sees.voice; Sees.voice = function (text, priv) { const H = HandsFree; if (!H.page()) return v.apply(this, arguments); if (text === t('fsWait')) { if (H.skip) H.skip = false; else H.say(text, false); return; } this.lastRead = !!priv; const r = priv ? { role: 'bot', local: true, priv: true, text } : undefined; H.say(H.told || priv || !this.photo ? text : `${text} ${t('hfHint')}`, true, r); H.told = true; }; }
{ const v = Finder.voice; Finder.voice = function (x) { const H = HandsFree; if (!x || !H.page() || Fit.view !== 'find') return v.apply(this, arguments); const touch = x.includes(t('fiTouch')); x = x.split(t('fiTouch')).join(t('hfTouch')); if (this.step === 'first') x += ' ' + t('hfYN'); if (touch) H.hold = true; if (this.step === 'got' && !this.where) H.end = true; H.say(x, this.step !== 'look' || touch); };
  const n = Finder.next; Finder.next = function (ok, ms) { if (HandsFree.page() && HandsFree.hold) { clearTimeout(this.timer); this.timer = setTimeout(() => this.next(ok, ms), 250); return; } return n.apply(this, arguments); };
  const s = Finder.seen; Finder.seen = function () { if (HandsFree.page() && HandsFree.hold) return; return s.apply(this, arguments); }; const k = Finder.look; Finder.look = function (ok) { if (HandsFree.page() && HandsFree.hold) return this.next(ok, 250); return k.apply(this, arguments); }; }
/* "Hey Himma" while one of the two pages is open: she listens here */
if (InApp && typeof HimmaNative !== 'undefined') { const w = HimmaNative.onWake; HimmaNative.onWake = function (locked) { const H = HandsFree; let lk = locked === true; try { if (locked === undefined) lk = !!Native.isLocked(); } catch (e) { } if (!lk && H.page() && !UI.sheetOpen && !document.hidden) { if (!Mic.active) H.tap(); return; } return w.apply(this, arguments); }; }
/* the question about the AI: every word of it is read aloud */
{ const e = Agent.ensureConsent; Agent.ensureConsent = function () { const had = State.get().settings.aiConsent, r = e.apply(this, arguments); if (!had && HandsFree.on()) { const mine = UI.pendingConfirm; HandsFree.sheet([t('aiConsentL'), t('aiSent'), t('aiNotSent'), t('aiLimits'), t('hfYN')].join(' '), () => UI.sheetOpen && !!mine && UI.pendingConfirm === mine, yes => { const b = $$('#sheet button.btn'); (yes ? b.find(x => x.classList.contains('primary')) : b.find(x => !x.classList.contains('primary')))?.click(); }); } return r; }; }
/* the camera stopped because the app was left: after coming back she looks only when she is asked */
document.addEventListener('visibilitychange', () => { const H = HandsFree; if (document.hidden) { if (H.page()) { H.want = H.hold = false; H.auto1 = 0; H.n++; } } else if (H.page()) { H.run(); H.stopped = false; setTimeout(() => { if (H.page() && !Mic.active) H.nobody(); }, 900); } });

// Last in the build. Classify the turn before any page can claim it.
OpenQuestion.install();
