/* Himmapod: the small rules of a talk that sit above everything else (loaded last).
   AskTap = one tap on "Ask" in the bottom bar and she listens at once (settings.askListen, on at first). A tap again stops it.
            Never by itself: only a real tap of a finger. Not on a locked phone, over a sheet, the tour or the first start.
            An old question is open: she asks it once more in short, then listens. Something new puts it aside; only a clear yes does it.
            She still works: "One moment", the answer, then she listens.
   Again  = "say it again", "slower please", "faster", "normal speed", "louder": her last answer once more, on the phone itself.
            Slower stays slower (settings.voiceRate) until "normal speed".
   Who is doing what (listening, thinking, speaking) is decided in ONE place: Turn in app.js. Going on after a false alarm: Hands.unsure
   (android.js) and Speech.again (flow.js). */
Object.assign(STR.en, {
  agNone: 'I have not said anything yet.', agSlow: 'OK. I speak slower now.', agSlowest: 'I cannot speak slower than this.', agFast: 'OK. I speak faster now.', agFastest: 'I cannot speak faster than this.', agNormal: 'OK. This is my normal speed.',
  agLoud: 'OK. I am louder now.', agMax: 'The sound is already as loud as it can be.', agVol: 'I cannot change the sound from here. Please use the volume buttons.', agRate: 'This version of the app cannot change my speed. Please update the app.',
});

/* ===================== a tap on Ask ===================== */
Object.assign(STR.en, { akStill: 'Do you still want to {x}?', akOld: 'I still have a question.', akSend: 'send the message to {who}' });
const AskTap = {
  no: false,   // the microphone was refused: the tap only opens the page, with no message every time
  n: 0,        // one tap, one plan: a later tap, a word or another page makes the earlier one old
  old: '',     // the open question she has just asked again: 'chat', 'msg' or 'himma'
  on() { return State.get()?.settings.askListen !== false; },
  /** something is open that the bar does not belong to */
  over() { return !State.get()?.onboarded || document.hidden || !!window.Lock?.on || UI.sheetOpen || Tour.isOpen() || !!Intro.el || $('#onboard').classList.contains('show') || $('#ecard').classList.contains('show') || FS.isOpen() || Board.isOpen() || Park.isOpen() || (typeof CMap !== 'undefined' && CMap.isOpen()) || MyCard.isOpen() || HelpCard.isOpen(); },
  /** a question with its own flow is open, or she works (hear.js asks this too) */
  own() { return Agent.busy || Task.busy() || !!Task.step || !!Himma.pending || !!Chat.waiting() || !!Msg.live() || !!Msg.pending || !!Soon.cur || !!Calm.live(); },
  /** she works right now */
  busy() { return Agent.busy || Task.busy() || !!window.Hands?.thinking; },
  /** a call or an SMS is about to go: the tap is not for that */
  going() { return !!Soon.cur || !!Msg.pending; },
  can() { try { return InApp ? typeof Native.micAllowed !== 'function' || !!Native.micAllowed() : Mic.ok(); } catch (e) { return false; } },
  free() { return this.on() && !this.no && !this.over() && !this.busy() && !this.going() && !Mic.active && this.can(); },
  /** the page is open now: listen, like a tap on her */
  listen() {
    const go = () => { const el = $('#bigMic'); if (!el || UI.tab !== 'ask' || Mic.active || window.Hands?.on || this.over() || this.busy() || this.going()) return; const was = this.old; Act.mic(el); this.old = was; };
    if (InApp || !navigator.permissions?.query) { go(); return; }
    navigator.permissions.query({ name: 'microphone' }).then(p => { if (p.state === 'denied') this.no = true; else go(); }, go);   // refused before: only the page
  },
  /** the old question that waits for an answer: { kind, text, m } or null. Asked again in short words. It does nothing without a clear yes. */
  question() {
    const calm = Calm.live(); if (calm) return { kind: 'calm', text: Msg.speech(calm), m: calm };
    const last = State.get().chat.slice().reverse().find(x => x.role === 'bot') || null;
    if (Msg.live()) { const p = Msg.cur.step === 'review' && Msg.contact(); return { kind: 'msg', text: p && L() === 'en' ? t('akStill', { x: t('akSend', { who: Msg.who(p) }) }) : last ? Msg.speech(last) : '', m: last }; }
    const w = Chat.waiting();
    if (w) { const q = w.q.text, call = L() === 'en' && w.q.a?.type === 'call' && /^(call .+?)[?.!]*$/i.exec(q); return { kind: 'chat', text: call ? t('akStill', { x: 'c' + call[1].slice(1) }) : [L() === 'en' ? t('akOld') : '', w.q.plain ? q : `${t('msAskT')} ${q}`].filter(Boolean).join(' '), m: w.m }; }
    const h1 = Himma.pending?.prompt; return h1 ? { kind: 'himma', text: h1.question || h1.title, m: null } : null;
  },
  /** when her voice has ended by itself: one second, then f. Stopped in the middle: nothing. */
  after(my, f) {
    const at = Date.now(); let run = -1, quiet = 0; clearInterval(this.look);
    this.look = setInterval(() => {
      if (my !== this.n || UI.tab !== 'ask' || this.over() || Mic.active) { clearInterval(this.look); return; }
      if (Speech.speaking) { run = Speech.run; quiet = 0; return; }
      if (run < 0 && Date.now() - at < (Speech.reply ? 7000 : 700)) return;   // the voice is still on its way
      if (run >= 0 && Speech.run > run + 1) { clearInterval(this.look); return; }
      if (!quiet) { if (run >= 0 && Speech.run !== run) { clearInterval(this.look); return; } quiet = Date.now(); }
      if (Date.now() - quiet >= Turn.GAP) { clearInterval(this.look); f(); }
    }, 50);
  },
  ask(q) {
    if (UI.tab !== 'ask' || this.over()) return; const my = ++this.n, H = window.Hands; if (H?.on) H.stop(); else { Talk.end(); if (Speech.speaking || Speech.reply) Speech.stop(); }
    if (q.kind !== 'himma') { Himma.leave(); UI.renderAsk(); } const go = () => { if (!this.no && this.can()) this.listen(); };
    this.old = q.kind; if (Quiet.on || !q.text) { setTimeout(() => { if (my === this.n) go(); }, 300); return; }
    Speech.himma(q.text, () => { }, q.m || undefined); this.after(my, go);
  },
  /** she still works: "One moment", then the answer, then she listens */
  wait() {
    const my = ++this.n, H = window.Hands, last = () => State.get().chat.slice().reverse().find(x => x.role === 'bot'), was = last(), t0 = Date.now(); let free = 0; UI.toast(t('flWait'));
    if (Agent.busy && UI.tab === 'ask' && Himma.front && !Task.step) { Himma.leave(); UI.renderAsk(); }   // the talk is on the screen, so the answer is too
    if (!Quiet.on && !Speech.speaking && !Mic.active) { if (Flow.on) Flow.small(Flow.id, 'flWait'); else Speech.himma(t('flWait'), () => { }); }
    if (H?.on) return;   // a talk in the app goes on by itself: the answer, one second, the microphone
    clearInterval(this.hold); this.hold = setInterval(() => {
      if (my !== this.n || UI.tab !== 'ask' || this.over() || Mic.active || H?.on || Date.now() - t0 > 120000) { clearInterval(this.hold); return; }
      if (this.busy()) { free = 0; return; } if (!free) { free = Date.now(); return; } if (Date.now() - free < 450) return;
      clearInterval(this.hold); const m = last(), go = () => { if (!this.no && this.can()) this.listen(); };
      if (!Speech.speaking && !Speech.reply && m && m !== was && !Quiet.on) Chat.say(m, false);   // nobody has said it yet
      if (Quiet.on) go(); else this.after(my, go);
    }, 100);
  },
  /** the person says something else than an answer: the old question is put aside, and nothing of it is done */
  aside(text) {
    const old = this.old; this.old = ''; if (!old || window.Lock?.on || Chat.isEmergency(text) || Lost.heard(text)) return;
    const said = Msg.yes(text) || Msg.no(text) || Msg.stop(text) || Msg.is(text, 'msYes') || Msg.is(text, 'msNo');
    if (old === 'chat') { const w = Chat.waiting(); if (!w || said) return; w.m.asks.forEach(x => { if (!x.done) x.done = 'aside'; }); State.save(); }
    else if (old === 'himma') { if (Himma.pending && !HimmaActions.reply(text)) Himma.leave(); }
    else if (old === 'msg') {
      const c = Msg.live(), l = State.get().chat.slice().reverse().find(x => x.role === 'bot'); if (!c || said || !['review', 'wa', 'offer', 'nonum', 'sok'].includes(c.step)) return;   // the other steps wait for free words
      if (P2.arr(l?.choices).some(x => Msg.norm(x) === Msg.norm(text)) || Msg.AGAIN.test(Msg.norm(text)) || Msg.phone(text) || /^(?:no[, ]+)?(?:change it to|say|write) |whats ?app|\bsms\b|text message/i.test(text)) return;
      Msg.cur = null;
    }
  },
  tap(e) {
    if (!e.isTrusted) return; if (Cue.on()) buzz(25);   // felt at once, on every page
    if (!this.on() || this.over() || this.going()) return;
    const H = window.Hands, here = UI.tab === 'ask', stay = () => { e.stopImmediatePropagation(); e.preventDefault(); };
    if (here && Mic.active) { stay(); this.n++; if (H?.on) H.stop(); else { Talk.end(); Mic.listen(); Himma.paintVoice(); } Cue.play('stop'); return; }   // she listens: the tap stops it
    if (here && (H?.gap || Talk.gap)) { stay(); this.n++; if (H?.gap) H.now(); else Talk.again(0); return; }   // she is about to listen: at once
    if (this.busy()) { if (here) { stay(); this.wait(); } else setTimeout(() => this.wait(), 0); return; }
    if (here && Speech.speaking && !document.body.classList.contains('hm-front')) {   // she is speaking an answer: quiet, and listen
      stay(); this.n++; if (H?.on) { H.cutIn(); return; } Talk.end(); Speech.stop(); if (!this.no && this.can()) this.listen(); return;
    }
    const q = this.question(); if (q) { if (here) stay(); setTimeout(() => this.ask(q), 0); return; }
    this.n++; if (this.free()) setTimeout(() => this.listen(), 0);   // after the page has opened
  },
};
{ const send = Act.send; Act.send = function () { const text = $('#askInput')?.value.trim(); if (text) { AskTap.n++; AskTap.aside(text); } return send.apply(this, arguments); }; }
/* a tap on her or on the microphone in the second after her answer: at once */
{ const mic = Act.mic; Act.mic = function (el) { AskTap.n++; AskTap.old = ''; if (el && window.Hands?.gap) { Cue.play('tap'); window.Hands.now(); return; } if (el && Talk.gap) { Cue.play('tap'); Talk.again(0); return; } return mic.apply(this, arguments); }; }
document.addEventListener('click', e => { if (e.target.closest?.('.tab[data-tab=ask]')) AskTap.tap(e); }, true);
/* refused once: no message at every tap on Ask */
{ const v = window.voiceNotice; if (typeof v === 'function') window.voiceNotice = function (kind) { if (kind === 'denied' || kind === 'unsupported') AskTap.no = true; return v.apply(this, arguments); }; }
Act['tog-ask'] = el => { const S = State.get().settings; S.askListen = S.askListen === false; State.save(); el.classList.toggle('on', S.askListen); el.setAttribute('aria-checked', S.askListen); };

/* a sheet opens over the talk while she listens: the microphone closes (the person is doing something else now) */
{ const sheet = UI.sheet; UI.sheet = function () { if (Mic.active && UI.tab === 'ask' && !Live.host) { if (window.Hands?.on) window.Hands.park(true); else { Talk.end(); Mic.listen(); } } return sheet.apply(this, arguments); }; }

/* ===================== say it again, slower, faster, louder ===================== */
const Again = (() => {
  const LEAD = '(?:(?:please|pls|sorry|himma|hima|hey|ok|okay|and|now|can you|could you|would you|will you|can u|i said) )*', TAIL = '(?: (?:please|pls|himma|for me|now|a bit|a little))*';
  const RE = Object.entries({
    again: "say (?:it|that|this) again|say again|say (?:it|that) (?:once|one) more(?: time)?|repeat(?: (?:it|that|this|the answer|your answer|yourself|what you said))?|again|once more|one more time|come again|pardon(?: me)?|what did you (?:just )?say|what was that|what (?:was it )?you said|i (?:did not|didnt|could not|couldnt|cant|cannot) (?:hear|catch|get|understand) (?:that|it|what you said)|tell me (?:that )?again|read (?:it|that) again",
    slow: "(?:speak|talk|say it|say that|read|read it|go)(?: a (?:bit|little))?(?: more)? (?:slower|slowly|slow)|(?:a (?:bit|little) |much )?slower|more slowly|slow down|not so fast|(?:(?:you are|youre|you|that is|thats|that was|it is|its|this is)(?: (?:talking|speaking|going))? )?too fast",
    fast: "(?:speak|talk|say it|read|read it|go)(?: a (?:bit|little))? (?:faster|quicker|more quickly)|(?:a (?:bit|little) |much )?(?:faster|quicker)|speed up|(?:(?:you are|youre|you|that is|thats|that was|it is|its|this is)(?: (?:talking|speaking|going))? )?too slow",
    normal: "(?:speak|talk|go)(?: at)? (?:normal|normally)(?: again)?|(?:(?:speak|talk|go|go back|back)(?: at| to)? )?(?:the |your |a )?(?:normal|usual) speed(?: again)?",
    loud: "(?:speak|talk|say it|read|read it)(?: a (?:bit|little))? (?:louder|up|more loudly)|(?:a (?:bit|little) |much )?louder|volume up|(?:turn|make) (?:it|the volume|the sound|your voice|yourself) (?:up|louder)|(?:turn|put) up the (?:volume|sound)|(?:increase|raise) the (?:volume|sound)|(?:(?:you are|youre|that is|thats|that was|it is|its|this is) )?too quiet|i (?:cant|cannot|can not) hear you",
  }).map(([k, x]) => [k, new RegExp('^' + LEAD + '(?:' + x + ')' + TAIL + '$')]);
  /** again, slow, fast, normal, loud, or '' . The whole sentence must fit. */
  const what = text => { const s = Does.norm(text); if (!s || s.length > 60) return ''; return (RE.find(([, r]) => r.test(s)) || [''])[0]; };
  /** not into a question that waits for its own answer */
  const free = text => {
    if (Agent.busy || Task.busy() || Task.waits() || Himma.pending || Chat.waiting() || Msg.live() || Soon.cur || Calm.live() || Chat.isEmergency(text) || Lost.heard(text)) return false;
    const last = State.get().chat.slice(-1)[0], said = String(text).trim().toLowerCase().replace(/[.!?]+$/, ''); return !(last?.role === 'bot' && P2.arr(last.choices).some(c => String(c).toLowerCase() === said));
  };
  /** what she said last: the question on the first page, or her last answer in the talk */
  function last() {
    if (UI.tab !== 'ask') return null;
    if (Himma.front) { const x = Task.step ? Task.say() : ($('#hmAgent .hm-copy')?.innerText || '').replace(/\s+/g, ' ').trim(); return x ? { text: x } : null; }   // the first page: what stands there
    const m = State.get().chat.slice().reverse().find(x => x.role === 'bot'); if (!m) return null;
    const q = m.asks?.find(x => !x.done), text = m.local ? Msg.speech(m) : m.ai ? [Chat.words(m), ...(q ? [t('msAskT'), q.text] : [])].join(' ') : m.text; return text ? { text, m } : null;
  }
  /** can the voice that is used right now change its speed? */
  const paced = () => !InApp || typeof Native.speechRate === 'function' || State.get().settings.liveVoice === true && L() === 'en';
  function run(kind, voice) {
    const S = State.get().settings, R = Speech.RATES, at = R.indexOf(Speech.rate()), l = last(); let only = '', note = '';
    if (kind === 'slow' || kind === 'fast') {
      const to = at + (kind === 'slow' ? -1 : 1);
      if (!paced()) only = t('agRate'); else if (!R[to]) only = t(kind === 'slow' ? 'agSlowest' : 'agFastest');
      else { if (R[to] === 1) delete S.voiceRate; else S.voiceRate = R[to]; State.save(); note = t(kind === 'slow' ? 'agSlow' : 'agFast'); }
    } else if (kind === 'normal') { delete S.voiceRate; State.save(); only = t('agNormal'); }
    else if (kind === 'loud') { let r = ''; try { if (InApp && typeof Native.volumeUp === 'function') r = Native.volumeUp(); } catch (e) { } if (r === 'up') note = t('agLoud'); else only = t(r === 'max' ? 'agMax' : 'agVol'); }
    const say = only || (l ? l.text : note || t('agNone')), m = !only && l && l.m || null;
    if (note && l) UI.toast(note); else if (!l || only) { if (!voice || Quiet.on) UI.toast(say, 5000); }   // a typed wish also gets its answer in writing
    if (window.Hands?.on) return { again: m || {}, say };   // the talk says it and listens again (android.js)
    Speech.stop(); Speech.nice(say, null, false, m || undefined);
    return { again: m || {}, say };
  }
  /* by voice and by typing: before everything else that reads the text box */
  const send = Act.send; Act.send = function () {
    const inp = $('#askInput'), text = inp ? inp.value.trim() : '', kind = text && !window.Lock?.on ? what(text) : '';
    if (!kind || !free(text)) return send.apply(this, arguments);
    const voice = Chat.voice; Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; return run(kind, voice);
  };
  return { what, last, run, free };
})();
/* in the list "What can you do?" */
Does.add({ id: 'say-again', g: 'help', name: 'Say it again', say: 'Say it again', ai: false });
Does.add({ id: 'speak-slower', g: 'set', name: 'Speak slower or faster', say: 'Slower please', ai: false });
Does.setting('ask-tap', 'Listen when I tap Ask', 'Listen when I tap Ask', s => { const m = /^(?:(?:turn|switch) (on|off) )?(?:(dont|do not|stop|start) )?(?:listen(?:ing)?|the microphone) (?:when|if) i (?:tap|press|touch) (?:on )?(?:the )?ask(?: button)?(?: (on|off))?$/.exec(s); return m ? { on: !(m[1] === 'off' || m[3] === 'off' || /^(?:dont|do not|stop)$/.test(m[2] || '')) } : null; },
  (S, a) => { S.askListen = a.on; return a.on ? 'OK. I listen when you tap Ask.' : 'OK. A tap on Ask only opens the page.'; });

/* One owner for an English answer. The data stays with its existing page, so
   buttons and speech use the same contact, trip, draft or reminder. Run this
   BEFORE the quick commands. An unrelated answer must never fall through to a
   different command, or turn into permission for a different action. */
const OpenQuestion = {
  epoch: 0, misses: new WeakMap(), paused: null,
  last() { return State.get()?.chat?.slice(-1)[0]; },
  current() {
    if (L() !== 'en' || !State.get()?.onboarded) return null;
    const m = this.last(), bot = m?.role === 'bot';
    if ($('#ecard')?.classList.contains('show')) return { type: 'emergency', key: m || ECard };
    if (window.Lock?.on) return null;
    if (Soon.cur) return { type: 'countdown', key: Soon.cur };
    if (Heard.dym) return { type: 'heard', key: Heard.dym, m: m?.dym ? m : null };
    if (Task.waits() || Task.step === 'found') return { type: 'task', key: Task.m() || Task };
    if (Himma.pending) return { type: 'page', key: Himma.pending };
    const w = Chat.waiting();
    if (w) return { type: 'action', key: w.q, w, m: w.m };
    if (Msg.live()) return { type: 'message', key: Msg.cur, m };
    if (!bot) return null;
    if (PeoplePlan.live()) return { type: 'reminder', key: m, m };
    if (Trip.live()) return { type: 'trip', key: m, m };
    if (Feel.live() && (['ask', 'safe', 'ok'].includes(m.feel) ||
        m.feel === 'do' && m.k === 'alone' && m.who === 'me')) return { type: 'feeling', key: m, m };
    if (Every.live() && ['safe','where'].includes(m.st)) return { type: 'pain', key: m, m };
    if (m.ev === 'need' && (!m.at || Date.now() - Date.parse(m.at) <= 600000)) return { type: 'need', key: m, m };
    if (Calm.live() && !m.feel && !m.tap) return { type: 'calm', key: m, m };
    if (['new', 'which', 'perm', 'book', 'mean', 'who', 'nums'].includes(m.call?.st)) return { type: 'call', key: m, m };
    if (m.support && (Support.has(m.support.profile) || ParentAsk.closing(m))) return { type: 'support', key: m.support, m };
    if (m.ear && HearingHelp.on()) return { type: 'hearing', key: m, m };
    if (m.voiceChoice && VoiceHelp.on()) return { type: 'voice', key: m.voiceChoice, m };
    if (m.ai && (m.q || m.choices?.length || /\?\s*$/.test(m.text))) return { type: 'agent', key: m, m };
    if (m.doAsk) return { type: 'activity', key: m, m };
    if (Mem.live() || m.cs && m.choices?.length || m.cal && m.choices?.length || m.ala && m.choices?.length) return { type: 'local', key: m, m };
    return null;
  },
  prompt(o) {
    if (o.type === 'action') return o.key.plain ? o.key.text : t('msAskT') + ' ' + o.key.text;
    if (o.type === 'page') return o.key.prompt.question || o.key.prompt.title;
    if (o.type === 'task') return Task.say();
    if (o.type === 'heard') return 'Did you mean ' + o.key.a + ' or ' + o.key.b + '?';
    if (o.type === 'reminder') return PeoplePlan.prompt();
    if (o.type === 'trip') return PeoplePlan.tripPrompt();
    if (o.type === 'call' && o.m.call.st === 'new') return t('klAsk');
    return o.m?.say || o.m?.q || (o.m && Msg.speech(o.m)) || 'What do you need?';
  },
  yes(s) { return /^(?:(?:yes|yeah|yep|yup|okay|ok|sure|confirm|correct|right)(?: please| do it| go ahead| please do| thats right| thats correct)?|go ahead|do it|please do|thats right|that is right)$/.test(s); },
  no(s) { return /^(?:no|nope|nah|no thanks?|no thank you|not now|no stop|no not (?:that|this|that one)|no dont|do not|dont|dont do it|no dont do it|no please dont|no i dont)$/.test(s); },
  stop(s) { return /^(?:stop|stop it|cancel|cancel it|forget it|never ?mind|leave it|please stop)$/.test(s); },
  control(x) { return !!this.current() && (this.stop(Does.norm(x)) || Talk.waits(x) || this.no(Does.norm(x))); },
  take() {
    const i = $('#askInput'); i.value = ''; i.style.height = 'auto'; Chat.voice = false;
    Heard.now = null; AskTap.old = ''; AskTap.n++; Easy.typed();
  },
  // Questions from the phone are kept local. A prompt can contain names or a
  // draft, so the speech always stays on the device too.
  tell(text, voice, choices = []) {
    this.take(); Himma.leave();
    const m = { role: 'bot', text, choices, local: true, priv: 1, stay: 1 };
    Chat.push(m); UI.renderAsk(); if (voice && !Quiet.on && !window.Hands?.on) Chat.saySoon(m);
  },
  // Keep the same object and the same buttons active. A short interruption
  // is separate from the draft and is never added to the AI history.
  again(o, lead, voice, repeat = true) {
    this.take();
    const say = [lead, repeat && this.prompt(o)].filter(Boolean).join(' ');
    if (o.m && lead) {
      const chat = State.get().chat, at = chat.lastIndexOf(o.m);
      if (at >= 0) {
        chat.splice(at, 0, { role: 'bot', local: true, priv: 1, askR: true, text: lead });
        if (chat.length > 80) chat.shift();
        State.save(); UI.renderAsk();
      }
    }
    HearingHelp.notify();
    if (lead) UI.toast(lead, 5500);
    if (ParentAsk.closing(o.m) || o.m?.support?.profile === 'parent') {
      if (voice && !Quiet.on && !window.Hands?.on) Speech.speak(say, null, o.m, true);
      return { himma: say, deviceOnly: true };
    }
    if (voice && !Quiet.on && !window.Hands?.on) Speech.himma(say, null, { priv: 1 });
    return { himma: say };
  },
  unclear(o, voice) {
    const count = 1 + (this.misses.get(o.key) || 0); this.misses.set(o.key, count);
    if (count > 1) {
      this.paused = o.key;
      return this.again(o, 'Would you like me to say it again or stop?', voice, false);
    }
    const confirm = o.type === 'action' || o.type === 'page' || o.type === 'task' || o.type === 'message' && o.key.step === 'review' || o.type === 'trip' && !o.m.tpAsk;
    if (confirm) return this.again(o, 'I did not understand. Please answer yes or no.', voice);
    const options = P2.arr(o.m?.choices).slice(0, 2);
    return this.again(o, options.length === 2 ? options.join(' or ') + '?' : 'Would you like to try again or stop?', voice, false);
  },
  cancel() {
    this.epoch++; this.paused = null; AskTap.old = ''; AskTap.n++;
    Soon.end(true); Msg.cur = Msg.pending = Msg.next = null; Call.asking = null;
    Heard.now = Heard.sent = Heard.fixing = null; if (Heard.dym) Heard.endDym();
    const w = Chat.waiting(); if (w) for (const q of w.m.asks) if (!q.done) q.done = 'aside';
    Feel.off(); Calm.clean(); Every.clean(); PeoplePlan.clear(); PeoplePlan.tripClear(); Himma.leave();
  },
  // Only read-only answers can interrupt a question. Never apply actions,
  // create drafts, pass private context or initiate consent from this branch.
  async side(o, raw, voice, wx) {
    this.take(); const ticket = ++this.epoch;
    let answer = Basics.clock(raw) || (Basics.who(raw) ? t('whoI') : '');
    if (wx) {
      let w = Weather.fresh(wx.em);
      if (!w && isOnline()) w = await Weather.load(wx.em).catch(() => null);
      answer = !w ? t('wxOff') : !w.days.some(d => d.day === wx.date) ? t('wxFar') : Weather.tell(w, wx);
    }
    const personal = Every.hear(raw);
    if (!answer && personal?.k === 'me') answer = Every.speech(Every.reply(personal)) || 'I do not know.';
    if (!answer && Conn.asks(raw)) answer = 'I cannot read your messages. Nothing is connected.';
    if (!answer && isOnline() && State.get().settings.aiConsent === true && !phoneSpots(raw, true).length && !Meds.has(raw)) {
      try {
        const res = await Agent.call({ task: 'chat', v: 2, message: raw, history: [], context: { lang: 'en' } });
        if (!res.actions?.length) answer = P2.str(res.message, 360).split(/[?]/)[0].match(/^[^.!?]+[.!]/)?.[0];
      } catch (_) { /* keep the question open when offline */ }
    }
    if (ticket !== this.epoch || this.current()?.key !== o.key || window.Lock?.on) return;
    const label = { trip: 'your trip', reminder: 'your reminder', message: 'your message', call: 'your call' }[o.type];
    return this.again(o, (answer || 'I don’t know.') + (label ? ' Back to ' + label + '.' : ''), voice);
  },
  send(next, sharedOnly = false) {
    const i = $('#askInput'), raw = i?.value.trim();
    if (!raw || L() !== 'en') return next();
    const voice = Chat.voice, s = Does.norm(raw), yes = this.yes(s), no = this.no(s), stop = this.stop(s);
    const safety = PeopleSafety.match(raw);
    if (safety) {
      this.cancel(); Heard.front(''); PeopleSafety.handle(raw, voice); return;
    }
    if (Lost.heard(raw)) { this.cancel(); Flow.off(); Flow.early = ''; return next(); }
    const o = this.current();
    if (o?.type === 'emergency' && (no || stop || yes)) {
      if (!yes) Act['close-ecard']();
      return this.tell('I have not made a call.', voice);
    }
    if (Agent.busy || window.Lock?.on) return next();
    this.epoch++;
    if (o?.type !== 'emergency' && AskFit.locked() && KidLock.blocks(raw, s)) {
      this.cancel(); return this.tell(t('kdAsk'), false);
    }
    if (o?.type !== 'emergency' && !Heard.now?.ask && ParentAsk.wantsOff(s)) {
      if (AskFit.S().parentMode) return ParentAsk.askMenu(voice);
      if (ParentAsk.closing(o?.m)) return this.again(o, '', voice);
      return this.tell('Parent mode is already off.', voice);
    }
    const profile = current => !sharedOnly && Support.handle(raw, s, current, voice, words => {
      this.cancel();
      if (current?.m) delete current.m.support;
      i.value = words; Chat.voice = voice;
      return this.send(next, true) || true;
    });
    if (Support.has('autism') && /^(?:please )?(?:i (?:want|need) (?:a |to )?|can i have a )?(?:break|quiet time|pause)(?: now| please)?$/.test(s) && o?.type !== 'emergency') {
      this.cancel(); Speech.stop(); return profile(null);
    }
    if (HearingHelp.handle(raw, o)) return;
    const forward = x => { if (x !== raw) { i.value = x; if (Heard.now?.text === raw) Heard.now.text = x; } AskTap.old = ''; return next(); };
    const begin = () => {
      if (Heard.now?.ask && Heard.now.text === raw) return next();
      if (HandsFree.request(raw, voice) || VoiceHelp.begin(raw, s, voice)) return;
      const personal = profile(null);
      if (personal) return personal;
      if (PeoplePlan.start(raw, voice)) return;
      if (yes || no || s === 'no not that') return this.tell('I have no open question. What do you need?', voice);
      return next();
    };
    if (!o) return begin();
    if (o.type === 'countdown') return next(); // the countdown owns Stop and tells the person it stopped
    if (o.type === 'emergency') {
      if (Again.what(raw) === 'again' && o.key.safety) return this.again(o, o.key.text, voice, false);
      if (s === 'close' || s === 'go back') { Act['close-ecard'](); return this.tell('I closed the card. I have not made a call.', voice); }
      return this.tell('I have not made a call. Say “close” to close the emergency card.', voice);
    }
    if (Talk.waits(raw)) { this.paused = o.key; return this.again(o, 'Okay, I’ll wait.', voice, false); }
    if (/^(?:what did you say|repeat|repeat that|say (?:that|it) again|again|read it again|continue please|resume)$/.test(s) || this.paused === o.key && yes) {
      this.paused = null; this.misses.delete(o.key); return this.again(o, '', voice);
    }
    this.paused = null;
    if (stop && o.type === 'calm' && Calm.cmd('stop', voice)) { this.take(); return; }
    if (stop && o.type === 'call' && ['who', 'which', 'nums'].includes(o.m.call.st)) return next();
    if (stop && o.type !== 'action' && o.type !== 'message' && o.type !== 'trip' && o.type !== 'task') {
      this.cancel(); return this.tell('Okay, I stopped.', voice);
    }
    if (o.type === 'voice') {
      const result = VoiceHelp.answer(o, s, yes, no, voice, words => {
        this.cancel(); i.value = words; Heard.now = null;
        // Treat a spoken menu selection just like the named task.
        delete o.m.voiceChoice; Chat.voice = voice;
        return this.send(next) || true;
      });
      if (result) return result;
    }
    // A question about a visible object is never an ordinary chat detour.
    // Keep the pending task intact while the camera owns the microphone.
    if (VoiceHelp.on() && !Heard.now?.ask && o.type !== 'heard') {
      if (VoiceHelp.lamp(s) || VoiceHelp.caller(s))
        return this.again(o, VoiceHelp.lamp(s) ? VoiceHelp.noLamp : VoiceHelp.noCaller, voice);
      const visual = HandsFree.request(raw, voice, o);
      if (visual) return visual;
    }
    const wx = Weather.hear(raw);
    if (Basics.clock(raw) || Basics.who(raw) || wx || Conn.asks(raw)) return this.side(o, raw, voice, wx);
    if (o.type === 'support') {
      const personal = profile(o);
      if (personal) return personal;
      if (no) return this.tell('Okay, I stopped.', voice);
    }
    if (/^tell me about .+/.test(s)) return this.side(o, raw, voice);
    if (o.type === 'heard') {
      if (yes) return this.unclear(o, voice);
      const pick = Heard.reply(raw, o.key);
      if (pick === 'none') return next();
      if (!pick) return this.unclear(o, voice);
      const chosen = o.key[pick];
      Heard.endDym(); Heard.now = { text: chosen, ask: null, others: [], sure: true, at: Date.now() };
      i.value = chosen;
      return this.send(next);
    }
    if (o.type === 'agent') {
      const n = ['first', 'second', 'third'].indexOf(s.replace(/^the | one$/g, ''));
      const choice = P2.arr(o.m.choices)[n];
      if (choice) return forward(choice);
      if (no && !o.m.choices?.length && !/^(?:can|would|do|shall|should|is|are|have)\b/i.test(o.m.q || o.m.text)) return this.tell('Okay, I stopped.', voice);
      return next();
    }
    if (o.type === 'local') return forward(yes ? 'yes' : no ? 'no' : raw);
    if (o.type === 'task' && (yes || no || stop)) { this.take(); return Task.hear(yes ? 'yes' : 'no', voice); }
    if (o.type === 'page' && (yes || no)) return forward(yes ? 'yes' : 'no');
    if (o.type === 'action') {
      const kind = o.key.a?.type, approval = kind === 'call' ? /^(?:yes )?call (?:now|them|him|her)$/.test(s)
        : kind === 'mark' ? /^(?:yes )?cancel it now$/.test(s) : kind === 'move_reminder' ? /^(?:yes )?move it$/.test(s) : /^(?:yes )?(?:save|add)(?: it)?$/.test(s);
      if (yes || approval || no || stop || Msg.no(raw)) return forward(yes || approval ? 'yes' : 'no');
    }
    if (o.type === 'message') {
      const c = o.key;
      if (c.step === 'offer' && no) return forward('cancel');
      if (stop || no && !['review','sok','offer','nonum'].includes(c.step)) return forward('cancel');
      if (yes && ['review','sok','offer','nonum','wa'].includes(c.step)) return forward('yes');
      if (no) return forward('no');
      if (c.step === 'review' && (/^(?:send|yes send)(?: it)?(?: now)?$/.test(s) || /^(?:no )?(?:change it to|say|write) /.test(s) || Msg.AGAIN.test(Msg.norm(raw)) || Msg.is(raw, 'sendWa'))) return next();
    }
    if (o.type === 'call') {
      if (o.m.call.st === 'new' && /^(?:i )?(?:do not|dont) have (?:a |the |his |her )?number$/.test(s)) return this.again(o, 'You can give me another name.', voice);
      if (['book', 'who', 'mean', 'nums', 'perm'].includes(o.m.call.st) || o.m.call.more) return forward(yes ? 'yes' : raw);
      if (no) return this.tell('Okay, I did not call anyone.', voice);
      if (o.m.call.st === 'new' && (Call.find(s).list.length || /^(?:the )?(?:first|second|third)(?: one)?$/.test(s))) {
        if (Call.find(s).list.length) return forward('call ' + raw);
      }
      // A place such as "the clinic" is a possible name only when the
      // authorised phone book can find it. Its lookup runs inside next().
      if (Call.hear(s, raw) || o.m.call.st === 'new' && Book.on() && Book.plan(raw)) return forward(yes ? 'yes' : raw);
    }
    const unsure = /^(?:i )?(?:do not know|dont know|forgot|not sure|am not sure|cant remember|have no idea)$/.test(s);
    const question = /^(?:what(?:s| is| are| do| does| did| will)|who (?:is|are|was)|how (?:do|can|many|much|old|is|are)|is (?:the|it|there)|can (?:i|we)|when (?:is|are)|where (?:is|are)|will (?:it|there))\b/.test(s);
    if (question && o.type !== 'feeling') return this.side(o, raw, voice);
    const nth = ['first', 'second', 'third'].indexOf(s.replace(/^the | one$/g, ''));
    const choice = ['trip','reminder','activity'].includes(o.type) && P2.arr(o.m.choices)[nth];
    const text = no ? 'no' : yes ? 'yes' : choice || raw;
    if (o.type === 'activity') {
      if (no) return this.tell('Okay, I did not add a reminder.', voice);
      if (Does.hear(text)?.w) return forward(text);
    }
    if (o.type === 'feeling') {
      if (Feel.cmd(Feel.wantsTalk(raw) ? raw : text, voice)) { this.take(); return; }
      if (no) { this.cancel(); return this.tell('Okay. I’m here if you need me.', voice); }
    }
    if (o.type === 'calm' && Calm.cmd(text, voice) || o.type === 'pain' && Every.cmd(text)) { this.take(); return; }
    if (o.type === 'need') {
      if (['need','pain'].includes(Every.hear(raw)?.k)) return next();
      if (/^(?:(?:can you|please) )?(?:call|phone|ring|dial) .+/.test(s) && Call.hear(s, raw)) return forward(raw);
      if (Call.find(s).list.length && !/^(call|phone|ring) /.test(s)) return forward('call ' + raw);
      if (Every.needed(text)) { this.take(); return; }
    }
    if (unsure && o.type !== 'feeling') return this.unclear(o, voice);
    if (o.type === 'trip' && PeoplePlan.tripAnswer(stop ? 'no' : text, voice)) return;
    if (o.type === 'reminder') {
      if (no) { PeoplePlan.clear(); return this.tell('Okay, I did not add a reminder.', voice); }
      if (PeoplePlan.answer(text, voice)) return;
    }
    if (o.type === 'message' && !['review', 'wa', 'sok', 'nonum', 'offer'].includes(o.key.step)) return next();
    if (o.type === 'message' && (Msg.is(raw, 'mgAgain') || Msg.is(raw, 'mgSmsUse') || Msg.is(raw, 'mgSmsWa') || Msg.is(raw, 'mgSaveYes') || Msg.is(raw, 'sendWa') || Msg.phone(raw))) return next();
    // A stated new command may replace an unfinished action. An unclear
    // fragment, a bare yes to two choices, or a name never authorises it.
    if (!yes && !no && (Call.hear(s, raw) || Msg.parseSend(raw) || Trip.hear(raw) || Every.hear(raw) && !Every.hear(raw).bare || Feel.hear(raw) || Calm.hear(raw) || HimmaActions.match(raw) || Does.hear(raw) || /^(?:remind me|add |move |cancel |open |show |find |turn |set |play |help )/.test(s))) {
      this.cancel(); return begin();
    }
    return this.unclear(o, voice);
  },
  install() {
    const send = Act.send;
    Act.send = function () {
      const read = Support.readOn() && !Chat.voice && !window.Hands?.on;
      const before = OpenQuestion.last();
      const answer = OpenQuestion.send(() => send.apply(this, arguments));
      if (read) {
        const done = value => {
          const m = OpenQuestion.last();
          if (m !== before || value?.himma) Support.read(m, value);
          return value;
        };
        return answer?.then ? answer.then(done) : done(answer);
      }
      return answer;
    };
    Chat.isEmergency = raw => PeopleSafety.urgent(raw);
    for (const k of ['chat-yes','chat-no']) {
      const act = Act[k];
      Act[k] = function (el) {
        const w = Chat.waiting();
        if (el.isConnected === false || !w || w.i !== +el.dataset.i || w.j !== +el.dataset.j || window.Lock?.on || AskFit.locked() || $('#ecard')?.classList.contains('show')) return;
        return act.apply(this, arguments);
      };
    }
  },
};

/* The extra voice choices use the same active question as the other tasks.
   Store only the choice type and a public place category, never GPS results.
   The optional links below are the same destinations as the existing cards. */
const VoiceHelp = {
  on() { return VoiceFirst.on() && !Quiet.on && !window.Lock?.on && !AskFit.locked(); },
  lamp(s) { return /^(?:(?:can|could|would) you |please )?(?:turn|switch|put) (?:on |off )?(?:my |the )?(?:bedroom |room |desk )?(?:lights?|lamp)(?: on| off)?(?: please)?$/.test(s); },
  caller(s) { return /^(?:whos|who is|who was|who) (?:calling|ringing|phoning|called)(?: me)?(?: now| just now)?$/.test(s); },
  noLamp: "I can’t control the light in your room. You can ask me to check it with the camera.",
  noCaller: "I can’t tell who is calling. I don’t have access to your incoming calls.",
  offline(raw) {
    if (!this.on()) return false;
    const s = Does.norm(raw);
    return this.lamp(s) || this.caller(s) || HandsFree.scene(raw) || Finder.hear(Does.tidy(s)) ||
      Call.hear(s, raw) || Trip.hear(raw) || Msg.parseSend(raw) ||
      /^(?:remind me|add a reminder|set a reminder|what can you do|where am i|i need help)\b/.test(s);
  },
  reply(text, voice, kind, x) {
    OpenQuestion.take(); Himma.leave();
    const m = { role: 'bot', local: true, priv: 1, stay: 1, text };
    if (kind) m.voiceChoice = { kind, x };
    Chat.push(m); UI.renderAsk();
    if (voice && !window.Hands?.on) Chat.saySoon(m);
    return true;
  },
  begin(raw, s, voice) {
    if (!this.on()) return false;
    const say = (...a) => this.reply(a.shift(), voice, ...a);
    if (this.lamp(s)) return say(this.noLamp);
    if (this.caller(s)) return say(this.noCaller);
    if (/^(?:what (?:can|do) you do|how can you help(?: me)?|what can i (?:ask|say)(?: you)?)$/.test(s))
      return say('I can read a letter, find an object or set a reminder. Which would you like?', 'help');
    if (/^what (?:do (?:i|we) have|have i got)(?: coming up)? next(?: today)?$/.test(s)) {
      const spoken = Every.speech(Every.reply({ k:'me', q:'next' }));
      return say(spoken || "I can’t find a next item in your plan.");
    }
    if (/^(?:(?:can|could|will) you |please )?(?:make|book|schedule|arrange)(?: me)? (?:an? )?(?:(?:doctor|doctors|clinic|medical|dentist) )?appointment(?: (?:for |with )?(?:a |my |the )?(?:doctor|dentist))?(?: (?:for )?(?:today|tomorrow))?$/.test(s)) {
      const d = /tomorrow$/.test(s) ? ' tomorrow' : /today$/.test(s) ? ' today' : '';
      const who = /dentist/.test(s) ? 'dentist' : 'doctor';
      return say('I can’t book an appointment. Shall I remind you to call the ' + who + d + '?', 'book', who + d);
    }
    if (/\b(?:what|which|when|where|how)\b.*\b(?:bus|buses|bus route|train|metro|tram)\b/.test(s))
      return say("I don’t have live transport routes or times. Shall I open Maps?", 'map', 'maps');
    if (/^(?:where am i|what is my location|whats my location|where are we|find (?:where i am|my location))(?: now| right now)?$/.test(s))
      return say('May I use your phone’s location to check?', 'location');
    const d = Every.hear(raw);
    if (d?.k === 'taxi') return say('I cannot book a taxi. Would you like Careem or Uber?', 'taxi');
    if (d?.k === 'app' && ['camera','calculator'].includes(d.x) === false) {
      if (d.x === 'whatsapp') return say('I cannot read your WhatsApp. Who would you like to message?', 'write');
      const app = Every.view(Every.reply(d)).b?.[0];
      if (app?.u) return say('Shall I open ' + d.x + '?', 'app', d.x);
    }
    if (d?.k === 'music') return say('Which would you like, YouTube Music or Spotify?', 'music');
    const place = /^(?:take me to|find|i want to go to|i need to go to|where is) (?:a |an |the |the nearest |the closest )?(mall|clinic|hospital|pharmacy|school|supermarket|park|mosque|bus stop|restaurant|toilet)(?: nearby| near me)?$/.exec(s);
    const near = place?.[1] || (d?.k === 'near' ? d.g : '');
    if (near && !/\b(?:by myself|on my own)\b/.test(s))
      return say('I can search for a ' + near + ' near you. Shall I open Maps?', 'map', near);
    if (/^(?:i need help|help me|help)$/.test(s))
      return say('What do you need? You can say emergency, call someone or I am lost.', 'assist');
    return false;
  },
  async locate(o, voice) {
    OpenQuestion.take();
    const token = OpenQuestion.epoch;
    const found = await new Promise(resolve => {
      if (!navigator.geolocation) return resolve(null);
      const timer = setTimeout(() => resolve(null), 20000);
      const done = p => { clearTimeout(timer); resolve(p?.coords || null); };
      try { navigator.geolocation.getCurrentPosition(done, () => done(null), { enableHighAccuracy: true, timeout: 19000, maximumAge: 30000 }); }
      catch (_) { done(null); }
    });
    if (OpenQuestion.epoch !== token || OpenQuestion.current()?.key !== o.key || !this.on() || UI.tab !== 'ask') return;
    if (!found || !Number.isFinite(found.latitude) || !Number.isFinite(found.longitude)) {
      this.reply('I couldn’t get your location. Shall I try again?', voice, 'location'); return;
    }
    const words = 'Your approximate location is latitude ' + found.latitude.toFixed(5) + ', longitude ' + found.longitude.toFixed(5) + '. Shall I open Maps?';
    // Only the generic question remains on the phone. Coordinates are spoken locally.
    const short = 'I have your approximate location. Shall I open Maps?';
    this.reply(short, false, 'map', 'maps');
    // Older phones and web voices may not support device-only speech.
    const answer = typeof window.HimmaAndroid?.speakLocal === 'function' ? words : short;
    if (voice && !window.Hands?.on) Speech.speak(answer, null, { priv: 1 }, true);
    return { himma: answer, deviceOnly: true };
  },
  open(url, name, voice) {
    if (!url || !/^https:\/\//.test(url)) return this.reply('I can’t open that here.', voice);
    try {
      const win = window.open(url, '_blank', 'noopener,noreferrer');
      // With noopener a successful handoff can also return null.
      return this.reply(win ? 'Opening ' + name + '.' : 'I asked your phone to open ' + name + '. I can’t check whether it opened.', voice);
    } catch (_) { return this.reply('I couldn’t open ' + name + '.', voice); }
  },
  answer(o, s, yes, no, voice, begin) {
    const { kind, x } = o.key, first = /^(?:the )?(?:first|one|1)(?: one)?$/.test(s), second = /^(?:the )?(?:second|two|2)(?: one)?$/.test(s);
    if (no) return this.reply('Okay, I stopped.', voice);
    if (kind === 'location' && (yes || /^(?:use|check|find) my location$/.test(s))) return this.locate(o, voice);
    if (kind === 'book' && yes) return PeoplePlan.start('Remind me to call the ' + x, voice);
    if (kind === 'map' && (yes || /^(?:open )?(?:the )?(?:google )?maps?$/.test(s))) return this.open(x === 'maps' ? Every.view({ ev:'app', x:'maps' }).b[0].u : Help.near(x), 'Maps', voice);
    if (kind === 'app' && yes) return this.open(Every.view({ ev:'app', x }).b[0].u, x, voice);
    if (kind === 'music' || kind === 'taxi') {
      const apps = kind === 'taxi' ? ['careem','uber'] : ['youtube music','spotify'];
      const pick = first ? apps[0] : second ? apps[1] : apps.find(a => s === a || s === 'open ' + a || s === a + ' please');
      if (pick) return this.open(Every.view({ ev:'app', x:pick }).b[0].u, pick, voice);
    }
    if (kind === 'help') {
      if (first || /^(?:read|letter|a letter|read a letter)$/.test(s)) return begin('Read my letter');
      if (second || /^(?:find|find an? (?:object|thing))$/.test(s)) return begin('Find it');
      if (/^(?:(?:the )?third(?: one)?|three|3|(?:set )?(?:a )?reminder)$/.test(s)) return begin('Remind me');
    }
    if (kind === 'assist') {
      if (first || s === 'emergency') return begin('emergency');
      if (second || s === 'call someone') return begin('Call someone');
      if (/^(?:the )?third(?: one)?$/.test(s)) return begin('I am lost');
    }
    if (kind === 'write' && Call.find(s).list.length) return begin('Send a message to ' + s);
    return false;
  },
};
