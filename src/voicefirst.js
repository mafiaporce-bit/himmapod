/* Himmapod: voice first, for people who cannot see the button (loaded after askfit.js). Only for the type Blind or low vision. Not together with Deaf or Deaf-blind: a deaf person is never asked.
     1 After the type was chosen she ASKS, out loud: "Do you want to use me with your voice?" A spoken yes or no counts. Nothing changes before it.
     2 Then, when the app opens (or comes back after a minute), she speaks first: "Hi. I'm listening. What do you need?" and only then the microphone opens.
     3 Nobody talks, or a tap stopped it: "I stopped listening." The page is one big button, and a tap on any empty part works too, also in the chat.
   This is the ONE place where she listens without a tap or "Hey Himma". It needs the yes (settings.voiceFirst), her voice must be on (so she always says it first), the phone unlocked
   and the app in front with nothing open above it. "Yes" also turns on "Hey Himma" in the app (a download of about 40 MB, one time).
   A website may not speak before the first tap: there the page waits for a tap anywhere. Fixed sentences without a name: recorded voice, never two voices. English only for now. */
Object.assign(STR.en, {
  vfQ: 'Do you want to use me with your voice?', vfAsk: 'Do you want to use me with your voice? I will listen when you open the app. Please say yes or no.', vfAgain: 'Please say yes or no.', vfS: 'I listen when you open the app.', vfSH: 'I listen when you open the app. You can also call me: say “Hey Himma”.', vfDl: '“Hey Himma” needs one download, about 40 MB.',
  vfYes: 'Yes, please', vfTap: 'No, I want to tap', vfTap3: 'Only big letters. I want to tap', vfOr: 'Or just say “yes” or “no”.', vfHi: "Hi. I'm listening. What do you need?", vfStopped: 'I stopped listening.', vfNo: 'Okay. I only listen when you tap.', vfMic: 'I cannot use the microphone. Please ask someone to allow it for you.',
  vfBtn: 'Tap anywhere', vfNeed: 'Hi {name}. What do you need?', vfRow: 'Himma talks first', vfOn: 'On. She listens when you open the app', vfOff: 'Off. She listens after a tap',
});
Tiles.MAP['vf-tog'] = 'speech';
const VoiceFirst = window.VoiceFirst = {
  AWAY: 60000, QUIET: 900,
  n: 0, timer: 0, tries: 0, asking: false, said: false, left: 0, late: 0, mute: 0, used: false,
  S() { return State.get()?.settings || {}; },
  /** is it for this person? */
  may() { const f = AskFit.flags(); return L() === 'en' && !!State.get()?.onboarded && !window.Lock?.on && f.includes('big') && !f.includes('hear'); },
  on() { const S = this.S(); return S.voiceFirst === true && this.may() && AskFit.kind() === 'big'; },
  /** the page with one big button */
  page() { return this.on() && UI.tab === 'ask' && document.body.classList.contains('hm-front'); },
  wake() { try { return InApp ? JSON.parse(Native.wakeStatus()) : {}; } catch (e) { return {}; } },
  /** nothing else is open or going on */
  clear() { return UI.tab === 'ask' && !AskTap.over() && !Overlays.top() && !AskTap.busy() && !AskTap.going() && !Mic.active && !window.Hands?.on && !Pro.cur && !Intro.el; },
  front() { if (document.hidden) return false; try { return !InApp || typeof Native.inFront !== 'function' || !!Native.inFront(); } catch (e) { return true; } },
  sound() { return InApp || !navigator.userActivation || navigator.userActivation.hasBeenActive; },

  /* ---------- 1  she asks ---------- */
  offer() {
    const S = this.S(), f = AskFit.flags().join(), fit = !!S.askFit, my = ++this.n; if (S.parentMode || S.kidLock || fit && typeof S.voiceFirst === 'boolean' || !fit && S.fitNo === f) return;
    const go = k => { if (my !== this.n || AskFit.flags().join() !== f || !this.may()) return; if (UI.sheetOpen || Overlays.top() || $('#onboard.show') || Intro.el || Speech.speaking || Mic.active || Pro.cur || AskTap.busy() || window.Hands?.on || !this.front()) { if (k < 120) setTimeout(() => go(k + 1), 500); return; } this.ask(!!this.S().askFit); }; setTimeout(() => go(0), 650);
  },
  ask(fit) {
    $('#toast')?.classList.remove('show'); this.mute = Date.now(); this.tries = 0; const wake = InApp && !this.wake().wanted, b = (act, k, main) => `<button type="button" class="btn ${main ? 'primary ' : ''}block" data-act="${act}">${h(t(k))}</button>`;
    UI.sheet(t('vfQ'), `<div class="mdoffer vfoffer"><p>${h(fit ? '' : t('mdL_big') + ' ')}${h(t(InApp ? 'vfSH' : 'vfS'))}</p>${b('vf-yes', 'vfYes', true)}${b('vf-tap', fit ? 'vfTap' : 'vfTap3')}${fit ? '' : b('vf-no', 'mdNo')}<small>${h(`${Quiet.on ? '' : t('vfOr') + ' '}${wake ? t('vfDl') + ' ' : ''}${t('mdAny')}`)}</small></div>`);
    if (Quiet.on || !this.sound()) return; this.asking = true; this.hear('vfAsk');
  },
  open() { return this.asking && UI.sheetOpen && !!$('.vfoffer'); },
  /** she speaks, one second, then the microphone for a yes or a no */
  hear(k) {
    const my = ++this.n; Speech.himma(t(k), () => setTimeout(() => {
      if (my !== this.n || !this.open() || Mic.active || Speech.speaking || !AskTap.can() || !this.front()) return; Live.sink = () => { };
      const end = () => { Live.sink = null; this.free(); };
      Mic.listen(x => { end(); if (my === this.n && this.open()) this.answer(x); }, () => end()); if (!Mic.active) Live.sink = null;
    }, Turn.GAP));
  },
  answer(x) {
    if (PeopleSafety.match(x) || Lost.heard(x)) { this.done(); UI.closeSheet(); UI.go('ask'); Chat.put(x, true); return; }
    const s = Does.norm(x), r = HimmaActions.reply(x) || (/^(?:yes|yeah|yep|sure|of course|okay|ok)\b/.test(s) ? 'yes' : /^(?:no|nope)\b/.test(s) ? 'no' : ''); if (/\b(?:tap|big letters)\b/.test(s) && !/\b(?:dont|not|cant|cannot)\b/.test(s)) { Act['vf-tap'](); return; }
    if (r === 'yes') this.yes(); else if (r === 'no') { if (this.S().askFit) Act['vf-tap'](); else Act['vf-no'](); } else if (this.tries++ < 1) this.hear('vfAgain');
  },
  free() { if (InApp && !Mic.active && !Speech.speaking && !window.Hands?.on) try { Native.endConversation(); } catch (e) { } },
  /** the question is over: no microphone stays open behind a closed sheet */
  done() { if (!this.asking) return; this.asking = false; this.n++; this.mute = Date.now(); Live.sink = null; if (Mic.active) Mic.listen(); Speech.stop(); this.free(); },
  set(voice, fit) { const S = this.S(); this.done(); S.voiceFirst = voice; if (fit) { S.askFit = true; S.fitFor = AskFit.flags().join(); delete S.fitNo; } UI.closeSheet(); setTimeout(() => { if (fit) { AskFit.wear(); UI.go('ask'); } else State.save(); }, 290); },
  yes() { this.set(true, true); if (InApp && !this.wake().wanted) try { Native.wakeSet(true); } catch (e) { } this.said = false; setTimeout(() => this.hello(), 700); },
  say(k) { const my = ++this.n; if (!Quiet.on) setTimeout(() => { if (my === this.n && !Speech.speaking && !Mic.active && !document.hidden) Speech.himma(t(k), () => { }); }, 700); },

  /* ---------- 2  the app opens: she speaks first ---------- */
  /** waits until the film, a briefing or a question of the phone is over. A tap on something else, another page or a talk ends the plan. */
  hello() {
    clearInterval(this.timer); this.timer = 0; if (!this.on() || Quiet.on) return; const my = ++this.n, t0 = Date.now(); let quiet = 0;
    this.timer = setInterval(() => {
      const stop = () => { clearInterval(this.timer); this.timer = 0; }, now = Date.now(); if (my !== this.n || !this.on() || Quiet.on || now - t0 > 90000 || Mic.active || window.Hands?.on || UI.sheetOpen || Overlays.top() || Pro.cur) { stop(); return; }
      if (!this.front() || Intro.el || Speech.speaking || AskTap.busy() || document.activeElement?.matches?.('input,textarea')) { quiet = 0; return; } if (!quiet) quiet = now; if (now - quiet < this.QUIET) return;
      if (!this.sound()) { stop(); return; } if (!AskTap.can()) { if (now - quiet > 6000 && !this.said) { stop(); this.said = true; this.say('vfMic'); } return; }   // the phone may be asking for the microphone right now
      stop(); if (UI.tab !== 'ask') UI.go('ask'); if (!this.clear()) return; const q = AskTap.question(); if (q) { AskTap.ask(q); return; } if (!Himma.front || Task.step) Himma.back?.();
      const a = ++AskTap.n; AskTap.old = ''; Speech.himma(t('vfHi'), () => { }); AskTap.after(a, () => { if (this.on() && this.clear() && this.front()) AskTap.listen(); });
    }, 150);
  },

  /** quiet, and listen */
  now() { AskTap.n++; clearTimeout(this.late); Talk.end(); Speech.stop(); Cue.play('tap'); AskTap.listen(); },

  /* ---------- 3  she stopped listening: say so ---------- */
  stopped() {
    clearTimeout(this.late); if (!this.on() || Quiet.on || Date.now() - this.mute < 1500) return; const my = this.n;
    this.late = setTimeout(() => { if (my !== this.n || !this.on() || Quiet.on || !this.front() || Speech.speaking || Speech.reply || !this.clear() || $('#askInput')?.value.trim() || document.activeElement?.id === 'askInput') return; Speech.himma(t('vfStopped'), () => { }, { role: 'bot', local: true, priv: true, text: t('vfStopped') }); }, 650);
  },
  /** a tap on an empty part of Ask is a tap on her */
  tap(e) {
    if (!this.on() || UI.tab !== 'ask' || UI.sheetOpen || Overlays.top() || AskTap.over() || !e.target.closest?.('#s-ask, #view, main, body') || e.target.closest('button,a,input,textarea,select,label,summary,audio,video,[data-act],[role=button],[role=switch],[contenteditable],#liveBox,#toast,.topbar,.tabbar,.sidebar') || String(getSelection?.() || '')) return;
    const b = $('#bigMic'); if (!b) return; clearTimeout(this.late); if (this.page()) b.click(); else if (!Mic.active) { if (window.Hands?.on && Speech.speaking) window.Hands.cutIn(); else if (!AskTap.busy() && !AskTap.going()) this.now(); }
  },
};
Act['vf-yes'] = () => VoiceFirst.yes();
Act['vf-tap'] = () => { VoiceFirst.set(false, true); VoiceFirst.say('vfNo'); };
Act['vf-no'] = () => { const V = VoiceFirst; V.S().fitNo = AskFit.flags().join(); V.set(false, false); V.say('vfNo'); };
Act['vf-tog'] = () => { const V = VoiceFirst, S = V.S(); S.voiceFirst = S.voiceFirst !== true; State.save(); buzz(25); if (S.voiceFirst && !S.askFit) { S.askFit = true; S.fitFor = AskFit.flags().join(); delete S.fitNo; AskFit.wear(); } UI.render(); UI.toast(t(S.voiceFirst ? 'vfOn' : 'vfOff'), 3000); };
/* the question of askfit.js becomes this one for people who cannot see it */
{ const o = AskFit.offer; AskFit.offer = function () { const V = VoiceFirst, S = V.S(), f = AskFit.flags().join(); if (!V.may()) return o.apply(this, arguments); if (S.askFit && S.fitFor !== f) { S.fitFor = f; AskFit.wear(); } V.offer(); }; const c = UI.closeSheet; UI.closeSheet = function () { const was = VoiceFirst.open(), x = c.apply(this, arguments); if (was) VoiceFirst.done(); return x; }; }
/* the page: one big button */
{ const p = AskFit.paint; AskFit.paint = function () { const x = p.apply(this, arguments), V = VoiceFirst, on = document.body.classList.contains('md-big') && V.page(), was = document.body.classList.contains('md-voice'); document.body.classList.toggle('md-voice', on); if (on !== was) Himma.paintVoice?.(); return x; }; }
{ const p = Cue.play; Cue.play = function (kind) { const x = p.apply(this, arguments); if (kind === 'stop') VoiceFirst.stopped(); else if (kind === 'listen' || kind === 'tap') clearTimeout(VoiceFirst.late); return x; }; const s = Cue.hello; Cue.hello = function () { if (VoiceFirst.timer) return; return s.apply(this, arguments); }; }   // "I am here" would sound like "I listen"
document.addEventListener('click', e => { const V = VoiceFirst; if (e.isTrusted && !Intro.el && e.target.closest?.('button,a,input,[data-act]')) { V.used = true; clearInterval(V.timer); V.timer = 0; } V.tap(e); });   // somebody is using the app already
/* a tap on the big button while she speaks a sentence of her own: quiet, and she listens at once (not only "stop") */
document.addEventListener('click', e => { const V = VoiceFirst; if (!e.target.closest?.('#bigMic') || !V.page() || !Speech.speaking || Mic.active || window.Hands?.on || Talk.on || AskTap.busy() || AskTap.going()) return; e.preventDefault(); e.stopImmediatePropagation(); V.now(); }, true);
/* when the app opens, and when it comes back after a minute */
{ const first = () => { const had = VoiceFirst.S().askFit === true; setTimeout(() => { const V = VoiceFirst, S = V.S(); if (V.used || !had) return; if (V.on()) V.hello(); else if (V.may() && S.askFit && !S.parentMode && typeof S.voiceFirst !== 'boolean' && V.sound()) V.offer(); }, 1400); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', first); else first();
  document.addEventListener('visibilitychange', () => { const V = VoiceFirst; if (document.hidden) { V.left = Date.now(); clearTimeout(V.late); clearInterval(V.timer); V.timer = 0; } else if (V.left && Date.now() - V.left >= V.AWAY) setTimeout(() => V.hello(), 300); }); }
/* Settings: under "The Ask page fits the person" */
{ const r = UI.renderFamily; UI.renderFamily = function () {
  const x = r.apply(this, arguments), V = VoiceFirst, a = Easy.sub === 'settings' && V.may() && !V.S().parentMode && $('#s-family [data-act=md-fit-tog]'); if (!a || $('#s-family [data-act=vf-tog]')) return x; const on = V.on();
  a.insertAdjacentHTML('afterend', Easy.row({ act: 'vf-tog', icon: Easy.I.eye, title: t('vfRow'), note: t(on ? 'vfOn' : 'vfOff'), end: `<i class="mdsw ${on ? 'on' : ''}" aria-hidden="true"></i>` })); const b = $('#s-family [data-act=vf-tog]'); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on)); const i = b.querySelector('.ezi'); if (i) i.outerHTML = Tiles.icon('speech'); return x;
}; }
Does.setting('voice-first', 'Himma talks first', 'Talk first when I open the app', s => { const m = /^(?:please )?(dont |do not |stop )?(?:(?:you )?(?:talk|speak|listen|start|talking|speaking|listening) )(?:to me )?(?:first )?(?:when|if) i (?:open|start) (?:the app|you|himma)$/.exec(s) || /^(?:please )?(dont |do not |stop )?(?:talk|speak|talking|speaking)(?: to me)? first$/.exec(s); return m ? { on: !m[1] } : null; },
  (S, a) => { if (a.on && !VoiceFirst.may()) return 'This is for people who cannot see the screen. You can choose that in Family, What fits me.'; S.voiceFirst = a.on; if (a.on && !S.askFit) { S.askFit = true; S.fitFor = AskFit.flags().join(); delete S.fitNo; setTimeout(() => AskFit.wear(), 0); } return a.on ? 'OK. I talk first when you open the app, and then I listen.' : 'OK. I only listen when you tap.'; });
