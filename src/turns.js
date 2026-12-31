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
