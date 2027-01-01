/* Himmapod: the first start. After the welcome page (welcome.js) come a few short pages, one question each:
   code (guest or code: Codes.choose in codes.js, when it is there), name, look, turn on, ready. Then the app opens.
   Only a name is asked, and it can be skipped. Who Himma helps is asked later, by a small card on Today (Act 'edit-person').
   Himma works with empty values. What was not asked gets the usual start value: role parent, Abu Dhabi, no needs.
   Onboard.step is a number for the old pages (0 = welcome), or one of Start.ALL. Back = the arrow, the browser's Back or the phone's Back. */
Object.assign(STR.en, {
  hmSetup: 'Start', obHow: 'How do you want to start?', obName: 'Hello! What is your name?', obNamePh: 'Type or say it', obSay: 'Say your name', obHear: 'Listening. Say your name.', obNoMic: 'I did not hear a name. You can type it.', obNext: 'Next', obSkip: 'Skip',
  obLook: 'Which look do you like?', obDay: 'Morning', obNight: 'Night', obTime: 'Morning or night', obOn: 'What do you want to turn on?',
  obTalk: 'Himma talks', obTalkS: 'She says her answers', obRem: 'Reminders', obRemS: 'On this phone', obBig: 'Bigger letters', obCal: 'My calendar', obCalS: 'She sees your free time', obNoNote: 'Reminders are not allowed here. You can allow them in the settings of your phone.',
  obReady: 'You are ready!', obReadyS: 'You can change everything in Settings.', obFirst: 'What shall we do first?', obTask: 'Give Himma a task', obAround: 'Look around', obStep: 'Step {a} of {b}',
  whoT: 'Tell me who I help', whoS: 'A name and a few words. Then my plans fit better.', whoGo: 'Tell Himma', whoNo: 'Close this card',
});

const Start = {
  who1: '',   // 'me' or 'with': tapped on the page "What fits you?". Nothing tapped and nothing chosen = as before (a parent)
  rem: null,   // reminders wanted? null = not touched yet
  get codes() { return typeof Codes !== 'undefined' && typeof Codes.choose === 'function'; },
  /** can the page with the codes really be shown? Not without codes on the server, and not when this phone has a code already. */
  get canCode() { return this.codes && Codes.on === true && !Codes.has(); },
  get ALL() { return [...(this.codes && Codes.on !== false && (this.canCode || Onboard.step === 'code' || Codes.on === null && Onboard.step === 0) ? ['code'] : []), ...(Heard.startLang() ? ['lang'] : []), 'name', ...(L() === 'en' ? ['fit'] : []), 'look', 'on', 'ready']; },
  has(k) { return ['code', 'lang', 'name', 'fit', 'look', 'on', 'ready'].includes(k); },
  I: { back: '<path d="M20 12H4m7-7-7 7 7 7"/>', mic: '<rect x="8.500" y="2.500" width="7" height="12" rx="3.500"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500"/>', sun: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.600M12 18.900v2.600M2.500 12h2.600M18.900 12h2.600M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M18.700 5.300l-1.800 1.800M7.100 16.900l-1.800 1.800"/>', moon: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>',
    talk: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"/>', big: '<path d="M3 19 9 5l6 14M5 14.500h8M16 19l3-7 3 7M17 17h4"/>', cal: '<path d="M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM4 10h16M8.500 3v4M15.500 3v4"/>', heart: '<path d="M12 20S3.500 14.800 3.500 9A4.600 4.600 0 0 1 12 6.700 4.600 4.600 0 0 1 20.500 9C20.500 14.800 12 20 12 20z"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>' },
  svg(k) { return `<svg viewBox="0 0 24 24" aria-hidden="true">${this.I[k]}</svg>`; },
  star() { return `<img class="obstar" src="${typeof Style !== 'undefined' && Style.get() === 'aurora' && Style.orb ? h(Style.orb(document.documentElement.dataset.theme === 'light')) : LOGO_FULL}" alt="">`; },

  /* ---------- the pages ---------- */
  go(k, back) { this.quiet(); Onboard.collect(); if (!back) Overlays.push('ob'); else Overlays.keep('ob', k === 0 ? 0 : this.ALL.filter(x => x !== 'code' || this.canCode).indexOf(k) + 1); Onboard.step = k; Onboard.render(); $('#onboard').scrollTop = 0; $('#obRoot h1')?.focus({ preventScroll: true }); },
  /** pass = the page was never seen (no codes here): the next page takes its Back step */
  next(pass) { const l = this.ALL, i = l.indexOf(Onboard.step); if (i + 1 < l.length) this.go(l[i + 1], pass === true); },
  /** one page back. true = done, 'stay' = done, and this page still needs its Back step (nav.js), false = not for these pages */
  back() {
    if (State.get().onboarded || !this.has(Onboard.step)) return false;
    if (Onboard.step === 'code' && Codes.view) { if (Codes.goBack()) return 'stay'; Codes.hide(); }   // from typing a code to the choice, and from the choice to the welcome page
    const l = this.ALL.filter(k => k !== 'code' || this.canCode), i = l.indexOf(Onboard.step); this.go(i > 0 ? l[i - 1] : 0, true); return true;
  },
  quiet() { Live.sink = null; if (Mic.active) Mic.listen(); this.ear(false); },
  page(k, body, foot) {
    const l = this.ALL, i = l.indexOf(k);
    return `<div class="obtop"><button type="button" class="obback" data-act="ob-back" aria-label="${h(t('back'))}">${this.svg('back')}</button><div class="obdots" role="img" aria-label="${h(t('obStep', { a: i + 1, b: l.length }))}">${l.map((x, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="obbody">${body}</div>${foot ? `<div class="obfoot">${foot}</div>` : ''}`;
  },
  btn(act, label, main) { return `<button type="button" class="btn ${main ? 'primary' : ''}" data-act="${act}">${h(t(label))}</button>`; },
  h1(k) { return `<h1 tabindex="-1">${h(t(k))}</h1>`; },
  sw(act, icon, title, sub, on) { return `<button type="button" class="obsw" role="switch" aria-checked="${!!on}" data-act="${act}"><i class="oi ${icon}">${this.svg(icon)}</i><span><b>${h(t(title))}</b>${sub ? `<small>${h(t(sub))}</small>` : ''}</span><em class="obk" aria-hidden="true"></em></button>`; },
  html(k) {
    const S = State.get().settings, light = S.theme === 'light';
    if (k === 'code') return this.page(k, `${this.star()}<div id="obCodes"></div>`);
    if (k === 'lang') return this.page(k, Heard.startPage(), this.btn('ob-next', 'obNext', true));   // language and My English (hear.js)
    if (k === 'name') return this.page(k, `${this.star()}${this.h1('obName')}<div class="obname"><input class="input" id="obU" value="${h(Onboard.d.uname)}" maxlength="40" dir="auto" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" aria-label="${h(t('obName'))}" placeholder="${h(t('obNamePh'))}">${Mic.ok() ? `<button type="button" class="obmic" data-act="ob-say" aria-pressed="false" aria-label="${h(t('obSay'))}">${this.svg('mic')}</button>` : ''}</div><p class="obhear" role="status"></p>`, this.btn('ob-next', 'obNext', true) + this.btn('ob-skip', 'obSkip'));
    if (k === 'fit') { const d = Onboard.d, some = this.who1 === 'with'; return this.page(k, `<div class="flseg obwho" role="group">${[['me', 'fwMe'], ['with', 'fwWith']].map(([v, l]) => `<button type="button" data-act="ob-who" data-v="${v}" aria-pressed="${(this.who1 || 'me') === v}">${h(t(l))}</button>`).join('')}</div>${this.h1(some ? 'fwT2' : 'fwT')}<p class="obsub">${h(t('fwS'))}</p><div class="ppgrid" id="obNeeds" role="group">${Person.tiles([...d.needs])}</div>`, this.btn('ob-next', 'obNext', true) + this.btn('ob-skip2', 'obSkip')); }
    if (k === 'look') return this.page(k, `${this.h1('obLook')}${typeof Style !== 'undefined' && Style.cards ? Style.cards() : ''}<div class="obtime" role="group" aria-label="${h(t('obTime'))}">${[['light', 'sun', 'obDay'], ['dark', 'moon', 'obNight']].map(([v, i, a]) => `<button type="button" data-act="ob-theme" data-v="${v}" aria-pressed="${(v === 'light') === light}">${this.svg(i)}<span>${h(t(a))}</span></button>`).join('')}</div>`, this.btn('ob-next', 'obNext', true));
    if (k === 'on') return this.page(k, `${this.h1('obOn')}<div class="obsws">${this.sw('ob-talk', 'talk', 'obTalk', 'obTalkS', !Quiet.on)}${this.canRemind() ? this.sw('ob-rem', 'bell', 'obRem', 'obRemS', this.wantsRem()) : ''}${this.sw('ob-big', 'big', 'obBig', '', S.textSize > 1)}${this.canCal() ? this.sw('ob-cal', 'cal', 'obCal', 'obCalS', Cal.on()) : ''}</div>`, this.btn('ob-next', 'obNext', true));
    return this.page(k, `${this.star()}${this.h1('obReady')}<p class="obsub">${h(t('obReadyS'))}</p>`, `<p class="obq" id="obQ">${h(t('obFirst'))}</p>${this.btn('ob-task', 'obTask', true)}${this.btn('ob-around', 'obAround')}`);
  },
  render() {
    const k = Onboard.step, r = $('#obRoot'), a = document.activeElement, act = a && r.contains(a) ? a.dataset.act : '', val = act === 'ob-who' ? a.dataset.v : '';
    r.innerHTML = this.html(k); r.dataset.page = k; if (act && act !== 'ob-next') $(`[data-act=${act}]${val ? `[data-v=${val}]` : ''}`, r)?.focus({ preventScroll: true });
    if (k === 'ready') $('.obfoot', r).setAttribute('aria-labelledby', 'obQ'), $('.obfoot', r).setAttribute('role', 'group');
    if (k === 'name') $('#obU').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.next(); } });
    if (k === 'fit') $$('#obNeeds .ppt', r).forEach(b => b.addEventListener('click', () => { const n = b.dataset.n, on = !Onboard.d.needs.has(n); on ? Onboard.d.needs.add(n) : Onboard.d.needs.delete(n); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); buzz(20); }));
    if (k === 'code') Codes.choose(seen => { if (Onboard.step === 'code' && !State.get().onboarded) { if (Onboard.d.skipSetup) Welcome.openAsk(); else this.next(!seen); } }, () => Onboard.step === 'code' && !State.get().onboarded);
  },

  /* ---------- the name by voice ---------- */
  ear(on, say = '') { const b = $('#obRoot .obmic'), p = $('#obRoot .obhear'); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } if (p) p.textContent = on ? t('obHear') : say; },
  /** "My name is Sara." -> Sara */
  clean(x) { const s = String(x || '').trim().replace(/^(?:(?:hi|hello|hey|marhaba|مرحبا|السلام عليكم)[\s,،.!]+)?(?:my name is|my name's|the name is|name is|i am|i'm|i’m|it is|it's|it’s|this is|call me|you can call me|اسمي هو|اسمي|أنا|انا)\s+/i, '').replace(/[\s.,!?،؟۔।]+$/, '').slice(0, 40).trim(); return s ? s[0].toUpperCase() + s.slice(1) : ''; },
  say() {
    if (Mic.active) { this.quiet(); return; } Speech.stop(); const put = x => { const n = this.clean(x), i = $('#obU'); if (!n || !i) return false; i.value = n; Onboard.collect(); return true; };
    Mic.listen(x => { put(x); Live.sink = null; this.ear(false); }, () => { Live.sink = null; setTimeout(() => this.ear(false, $('#obU')?.value ? '' : t('obNoMic')), 0); });
    Live.sink = Mic.active ? put : null; this.ear(Mic.active);   // the words appear in the box at once. A second tap, or Next, keeps them
  },

  /* ---------- the switches ---------- */
  canRemind() { return Phone.can() || 'Notification' in window; },
  blocked() { return !Phone.can() && 'Notification' in window && Notification.permission === 'denied'; },
  wantsRem() { return this.rem === null ? !this.blocked() : this.rem; },
  /** the phone or the browser asks for its permission, with the tap on Next. A no is fine. */
  askRem() {
    if (!this.canRemind()) return; const S = State.get().settings;
    if (Phone.can()) { if (this.wantsRem()) { if (!Phone.read().on) Phone.turnOn(); } else if (this.rem === false && Phone.read().on) Phone.call('remOff'); return; }
    if (!this.wantsRem()) { S.notify = false; State.save(); return; }
    Notify.enable().then(ok => { State.get().settings.notify = ok; State.save(); Notify.schedule(); }).catch(() => { });
  },
  canCal() { return typeof Cal !== 'undefined' && typeof Cal.can === 'function' && Cal.can(); },

  /* ---------- done ---------- */
  finish(tab) {
    const st = State.get(), d = Onboard.d, needs = NEEDS.filter(n => d.needs?.has?.(n)); this.quiet(); if (this.who1 === 'me' || !this.who1 && needs.length) { d.role = 'self'; if (!st.person.name) st.person.name = String(d.uname || '').slice(0, 40); } if (needs.length) st.person.needs = needs; st.user = { ...st.user, role: d.role || 'parent', name: String(d.uname || '').slice(0, 40) };
    st.person.emirate = st.person.emirate || 'Abu Dhabi'; if (!Array.isArray(st.person.needs)) st.person.needs = [];
    st.onboarded = true; Fit.apply([]); State.saveNow(); $('#onboard').classList.remove('show'); UI.applySettings(); UI.day = todayKey(); UI.go(tab); Notify.schedule();
  },
  /** a small card on Today, until a name is there */
  who() {
    const st = State.get(), host = $('#s-today .tdnext'); if (!host || Easy.sub || st.person.name || st.user.role === 'self' || st.meta.demo || st.meta.whoClosed || $('#whoCard')) return;
    host.insertAdjacentHTML('afterend', `<section class="tdcard whocard" id="whoCard"><i class="oi heart">${this.svg('heart')}</i><div><h2>${h(t('whoT'))}</h2><p>${h(t('whoS'))}</p><button class="btn" data-act="edit-person">${h(t('whoGo'))}</button></div><button class="whox" data-act="who-close" aria-label="${h(t('whoNo'))}">${this.svg('x')}</button></section>`);
  },
};

{ const r = Onboard.render; Onboard.render = function () {
  const own = Start.has(this.step), root = $('#obRoot'); $('#onboard').classList.toggle('obnew', own);
  if (own) { Start.render(); Himma.welcome(); Scene.tint(); } else { delete root.dataset.page; r.apply(this, arguments); }
}; }
Act['ob-next'] = () => { if (Onboard.step === 0) { Start.go(Start.ALL[0]); return; } if (Onboard.step === 'on') Start.askRem(); Start.next(); };
Act['ob-skip'] = () => { $('#obU').value = ''; Start.next(); };
Act['ob-who'] = el => { Start.who1 = el.dataset.v; Start.render(); buzz(20); }; Act['ob-skip2'] = () => { Onboard.d.needs = new Set(); Start.who1 = ''; Start.next(); };
Act['ob-back'] = () => Start.back();
Act['ob-say'] = () => Start.say();
Act['ob-theme'] = el => { Act['set-theme'](el); if (typeof Style !== 'undefined' && Style.apply) Style.apply(); $$('#obRoot .obtime button').forEach(b => b.setAttribute('aria-pressed', String(b === el))); };
Act['ob-talk'] = el => { const off = !Quiet.on, S = State.get().settings; S.quiet = off; if (off) S.startQuiet = true; else delete S.startQuiet; State.save(); if (off) Speech.stop(); el.setAttribute('aria-checked', String(!off)); buzz(20); };
Act['ob-rem'] = el => { const on = !Start.wantsRem(); if (on && Start.blocked()) { UI.toast(t('obNoNote'), 5000); return; } Start.rem = on; el.setAttribute('aria-checked', String(on)); buzz(20); };
Act['ob-big'] = el => { const S = State.get().settings, on = S.textSize < 2; S.textSize = on ? 2 : 1; State.save(); UI.applySettings(); el.setAttribute('aria-checked', String(on)); buzz(20); };
Act['ob-cal'] = () => { if (Cal.on()) { Cal.set(false); Start.render(); } else Act['oa-cal-yes'](); };
Act['ob-task'] = () => Start.finish('ask');
Act['ob-around'] = () => Start.finish('today');
Act['who-close'] = () => { State.get().meta.whoClosed = true; State.save(); $('#whoCard')?.remove(); };
if (typeof Cal !== 'undefined' && Cal.answer) { const a = Cal.answer; Cal.answer = function () { const x = a.apply(this, arguments); if (!State.get().onboarded && Onboard.step === 'on') Start.render(); return x; }; }   // the phone answered the question about the calendar

{ const r = UI.renderToday; UI.renderToday = function () { const x = r.apply(this, arguments); Start.who(); return x; }; }
/* the app opened (also with a code, from another file): the Back steps of these pages are over */
{ const g = UI.go; UI.go = function () { if (State.get()?.onboarded && Overlays.stack.includes('ob')) Overlays.drop('ob'); return g.apply(this, arguments); }; }
{ const b = HimmaNative.back; if (typeof b === 'function') HimmaNative.back = function () { if (!window.Lock?.on && !UI.sheetOpen && !$('#ecard.show, #lost.show') && $('#onboard').classList.contains('show') && Start.back()) return true; return b.apply(this, arguments); }; }
/* "Himma talks" was switched off on the first start: it stays off (quiet.js turns her voice on at every visit), until the voice button turns it on again */
{ const keep = () => { const S = State.get()?.settings; if (S && S.startQuiet === true && !S.quiet) { S.quiet = true; State.save(); if (UI.tab === 'ask') { Himma.paintVoice?.(); Quiet.chat(); } } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', keep); else keep(); document.addEventListener('visibilitychange', () => { if (!document.hidden) keep(); });
  const g = Quiet.toggle; Quiet.toggle = function () { const x = g.apply(this, arguments); if (!this.on) delete State.get().settings.startQuiet; return x; }; }
