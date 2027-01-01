/* Himmapod: Himma fits each person (loaded after hear.js).
   What the person has (person.needs: the official UAE names, person.js) decides which helper comes first:
     sees     the camera and the AI: says what is there, reads text, answers a question about it (task "see", agent.mjs)
     listens  shows what people near say in very big letters; the person types, and she says it
     sign     sign language (sign.js, when it is there)
     speaks   the Talk board         guides   one picture and one step: Now, Next, Then
     calm     calm help (care.js)    goout    the parking map
   Fit.mine() = the helpers of this person, the best one first. They stand on Ask (one or two big buttons) and first on the page "My help".
   One full-screen page (Fit.el) with the views help, sees, listens, guides, steps, make. Back and Tab: Overlays.add in nav.js.
   A photo goes to the AI only after a yes, and is never kept. What people say (listens) is never kept and never sent by us.
   She never says that it is safe to walk or to cross, and never reads medicine. */
Object.assign(STR.en, {
  need_adhd: 'ADHD', need_reading: 'Reading or writing', need_deafblind: 'Deaf-blind', need_emotional: 'Emotional',
  ftHelp: 'My help', ftHelpS: 'What Himma can do for you', ftChange: 'Change what fits me', ftEm: 'Emergency', ftFor: 'Best for you',
  ft_sees: 'Himma sees', ft_sees_s: 'Says what is there, reads text', ft_listens: 'Himma listens', ft_listens_s: 'Shows what people say', ft_sign: 'Sign language', ft_sign_s: 'She learns your signs. Early version', ft_speaks: 'Himma speaks for me', ft_speaks_s: 'Tap a picture, she says it',
  ft_guides: 'Himma guides me', ft_guides_s: 'One picture, one step', ft_calm: 'Himma calms me', ft_calm_s: 'Breathe and feel better', ft_goout: 'Himma helps me go out', ft_goout_s: 'Parking near the place',
  // sees
  fsLook: 'Look', fsAgain: 'Look again', fsRead: 'Read text', fsAsk: 'Ask', fsWait: 'I am looking…', fsReady: 'Point the phone. Then tap Look.', fsReady2: 'Tap the button to take a photo.', fsNote: 'I can be wrong. Never use me to cross a road.', fsPhoto: 'Take a photo',
  fsFirstT: 'I can look for you', fsFirst: 'Your photo goes to the AI. My voice service may read the answer. I do not keep the photo. Please do not take photos of medicine, bank cards or passwords. I can be wrong. Never use me to cross a road.', fsOk: 'OK, start',
  fsNoNet: 'I need the internet to see.', fsOff: 'The AI is not ready right now. Please try again later.', fsFail: 'I could not see it. Please try again.', fsNoAi: 'I can only see for you when the AI may help. You can allow it in Settings.', fsAskQ: 'Ask about this photo', fsAskPh: 'What do you want to know?', fsFirstLook: 'First tap Look.', fsLimit: 'That is all for today. Tomorrow I can look again.', fsHear: 'Say it. I am listening.', fsBusy: 'I am busy. Please try again in a minute.',
  // listens
  flWrite: 'Please write it down', flQuick: 'More replies', flOn: 'Listening', flOff: 'Not listening', flStart: 'Listen', flPause: 'Pause', flEmpty: 'What people say comes here in big letters.', flType: 'Type here…', flSay: 'Say it for me', flQ1: 'Say it again, please', flQ2: 'I cannot hear. I read.', flQ3: 'Please speak slowly', flQ4: 'Thank you', flYou: 'You said', flClear: 'Clear', flNone: 'This browser cannot listen. Please use Chrome, or the Himma app.', flMic: 'Please allow the microphone. Then tap Listen.', flNote: 'I can hear wrong. The speech service of your phone writes the words. I do not keep them.', flEn: 'English', flAr: 'Arabic', flLang: 'They speak',
  // guides
  fgWhere: 'What are we doing?', fgDay: 'My day', fgDayS: 'From your plan', fgMake: 'Make my own', fgNow: 'Now', fgNext: 'Next', fgThen: 'Then', fgDone: 'Done', fgBreak: 'I need a break', fgSay: 'Say it', fgEnd: 'All done!', fgEndS: 'You did it.', fgFree: 'Free time', fgBack: 'One step back', fgAt: 'at {time}',
  fgCh: 'The time changed. Now it is {b}, not {a}. That is okay.', fgRest: 'Take a break', fgRestS: 'Breathe slowly. There is no hurry.', fgReady: 'I am ready', fgNone: 'Nothing more in your plan today.', fgName: 'Name', fgNamePh: 'Going to the park', fgSteps: 'One step on each line', fgStepsPh: 'Put on shoes\nGet in the car\nPlay\nGo home', fgSave: 'Save and start', fgNeed: 'Please write a name and at least 2 steps.', fgDel: 'Delete', fgDelQ: 'Delete “{n}”?',
  // the first start
  fwT: 'What fits you?', fwT2: 'What fits them?', fwS: 'Tap one or more. Himma will fit you.', fwMe: 'For me', fwWith: 'For someone I help', fwBig: 'I made the letters bigger. You can change it in Settings.',
});
Object.entries({ ar: ['فرط الحركة وتشتت الانتباه', 'القراءة أو الكتابة', 'الصمم وكف البصر معاً', 'نفسي أو انفعالي'], ur: ['اے ڈی ایچ ڈی', 'پڑھنا یا لکھنا', 'بہرہ اور نابینا', 'جذباتی'], hi: ['एडीएचडी', 'पढ़ना या लिखना', 'बधिर-दृष्टिहीन', 'भावनात्मक'], tl: ['ADHD', 'Pagbasa o pagsulat', 'Bingi at bulag', 'Emosyonal'], ml: ['എഡിഎച്ച്ഡി', 'വായന അല്ലെങ്കിൽ എഴുത്ത്', 'കേൾവിയും കാഴ്ചയും ഇല്ല', 'വൈകാരികം'] })
  .forEach(([l, x]) => ['adhd', 'reading', 'deafblind', 'emotional'].forEach((k, i) => { STR[l]['need_' + k] = x[i]; }));

Object.assign(Tiles.SET, {
  adhd: ['orange', '<path d="M13 3 5 13.500h6L10 21l8-10.500h-6z"/>'], reading: ['blue', '<path d="M4 18 8 6l4 12M5.400 14h5.200M15 9h5M15 13h5M15 17h3"/>'], deafblind: ['purple', '<path d="M4 20 20 4M9.500 6A10 10 0 0 1 22 12a17 17 0 0 1-3 3.800M6 8a17 17 0 0 0-4 4s4 6.500 10 6.500a9 9 0 0 0 3-.5"/>'], emotional: ['pink', '<path d="M9 20.500V17H6.500v-3L5 12.700 6.500 10A6.500 6.500 0 1 1 16 15.500v5"/><path d="M12.500 13.300s-2.700-1.500-2.700-3.400a1.500 1.500 0 0 1 2.700-.8 1.500 1.500 0 0 1 2.700.8c0 1.900-2.700 3.400-2.700 3.400z"/>'],
  sees: ['green', '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>'], signs: ['gold', '<path d="M6.500 12V5.700a1.500 1.500 0 0 1 3 0V10 3.700a1.500 1.500 0 0 1 3 0V10 4.700a1.500 1.500 0 0 1 3 0V11 7a1.500 1.500 0 0 1 3 0v7c0 9-10 8.500-12.500 4L2.700 13.500C2 11 4 10 6.500 13z"/>'], myhelp: ['green', '<path d="M12 20s-8-4.700-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15.300 12 20 12 20z"/><path d="m9 12 2.200 2.200L15.200 10"/>'],
});
Object.assign(Tiles.MAP, { 'ft-open': 'myhelp' });

const Fit = {
  el: null, view: 'help', from: '', run: 0,
  /** helper: picture, which needs it is for (the number = how well it fits, 1 is best) */
  ALL: {
    sees: { icon: 'sees', f: { vision: 1, reading: 1 } }, listens: { icon: 'hearing', f: { hearing: 1, deafblind: 1 } }, sign: { icon: 'signs', f: { hearing: 2, deafblind: 2, speech: 2 }, act: 'sg-open' }, speaks: { icon: 'speech', f: { speech: 1, autism: 2 }, act: 'open-board' },
    guides: { icon: 'plan', f: { autism: 1, adhd: 1, intellectual: 1 } }, calm: { icon: 'emotional', f: { emotional: 1, adhd: 3 } }, goout: { icon: 'mobility', f: { mobility: 1, chronic: 2 }, act: 'pk-open' },
  },
  /** pages of later files: X[view] = { title(), html(), start(), stop(), up: the page before it, awake, back() → true = a step back inside } */
  X: {},
  can(k) { return k !== 'sign' || !!Act['sg-open']; },
  /** the helpers of this person, the best one first. Nothing chosen = nobody is guessed */
  mine() { const N = P2.arr(State.get()?.person.needs); return Object.entries(this.ALL).filter(([k]) => this.can(k)).map(([k, v]) => [k, Math.min(9, ...N.map(n => v.f[n] || 9))]).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1]).map(x => x[0]); },
  isOpen() { return !!(this.el && this.el.classList.contains('show')); },
  open(view = 'help') {
    if (window.Lock?.on || !State.get()?.onboarded) return; if (!this.el) { this.el = document.createElement('div'); this.el.id = 'fit'; this.el.setAttribute('role', 'dialog'); this.el.setAttribute('aria-modal', 'true'); document.body.appendChild(this.el); }
    if (UI.sheetOpen) UI.closeSheet(); Speech.stop(); if (window.Hands?.on) window.Hands.stop(); else if (Mic.active) Mic.listen(); this.from = this.isOpen() ? this.view : view === 'help' ? '' : view; document.body.appendChild(this.el); this.el.classList.add('show'); document.body.classList.add('board-open'); this.go(view);
  },
  close() { if (!this.el) return; this.leave(); this.el.classList.remove('show'); this.el.innerHTML = ''; document.body.classList.remove('board-open'); Speech.stop(); this.awake(false); },
  /** everything that runs in a view ends here */
  leave() { this.run++; Sees.stop(); Cap.stop(); this.X[this.view]?.stop?.(); },
  go(view) { this.leave(); Speech.stop(); this.view = view; this.paint(); $('h1', this.el)?.focus({ preventScroll: true }); this.el.scrollTop = 0; this.awake(['sees', 'listens', 'steps'].includes(view) || !!this.X[view]?.awake); this.X[view]?.start?.(); if (view === 'sees') Sees.start(); if (view === 'listens' && Cap.ok()) Cap.start(); },
  /** one page back. false = close it */
  back() { const X = this.X[this.view]; if (X?.back?.()) return true; if (X?.up && X.up !== this.view && this.from !== this.view) { this.go(X.up); return true; } if (this.view === 'help' || this.view === this.from && this.view !== 'steps') return false; if (this.view === 'steps' && Guide1.rest) { Guide1.rest = false; this.paint(); return true; } this.go({ steps: 'guides', make: 'guides' }[this.view] || 'help'); return true; },
  start(k) { const a = this.ALL[k]; if (!a) return; if (a.act) { this.close(); setTimeout(() => Act[a.act]?.({ dataset: {} }), 60); } else if (k === 'calm') { this.close(); this.calm(); } else this.open(k); },
  /** calm help for the person: the same as saying "I am scared" */
  calm() { UI.go('ask'); setTimeout(() => Chat.ask('Help me calm down'), 120); },
  lock: null, want: false,
  /** the screen stays on while it is needed. The phone lets go of it when the app is not in front */
  async awake(on) { this.want = on; try { if (on && navigator.wakeLock && (!this.lock || this.lock.released)) { const l = await navigator.wakeLock.request('screen'); if (this.want) this.lock = l; else await l.release(); } else if (!on && this.lock) { const l = this.lock; this.lock = null; await l.release(); } } catch (e) { this.lock = null; } },
  svg(d) { return `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; },
  I: { sign: '<path d="M8 10V5a1.4 1.4 0 0 1 2.8 0v4-6a1.4 1.4 0 0 1 2.8 0v6-4a1.4 1.4 0 0 1 2.8 0v6-3a1.4 1.4 0 0 1 2.8 0v6c0 9-9 10-12 5l-4-6a1.4 1.4 0 0 1 2.3-1.6L8 14z"/>', cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>', say: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', back: '<path d="M14.500 5.500 8 12l6.500 6.500"/>', pause: '<path d="M9 6v12M15 6v12"/>', text: '<path d="M4 6h16M4 11h16M4 16h9"/>' },
  head(title, tool = '') { return `<div class="fth"><button type="button" class="ftback" data-act="ft-back" aria-label="${h(t('ezBack'))}">${this.svg(this.I.back)}</button><h1 tabindex="-1">${h(title)}</h1>${tool}</div>`; },
  btn(act, label, icon, cls = '', attr = '') { return `<button type="button" class="ftb ${cls}" data-act="${act}" ${attr}>${icon ? this.svg(this.I[icon]) : ''}<span>${h(label)}</span></button>`; },
  /** the same button keeps the focus, so a screen reader does not jump away */
  paint() { if (!this.isOpen()) return; const v = this.view, a = document.activeElement, act = this.el.contains(a) ? a.dataset.act || a.id || 'x' : '', id = a?.dataset?.id; this.el.dataset.v = v; this.el.setAttribute('aria-label', this.X[v] ? this.X[v].title() : v === 'help' ? t('ftHelp') : v === 'steps' ? Guide1.name() : v === 'make' ? t('fgMake') : t('ft_' + v)); this.el.innerHTML = `<div class="in">${this.X[v] ? this.X[v].html() : v === 'help' ? this.help() : v === 'sees' ? Sees.html() : v === 'listens' ? Cap.html() : v === 'steps' ? Guide1.html() : v === 'make' ? Guide1.make() : Guide1.list()}</div>`; if (act) (this.el.querySelector(`[data-act="${act}"]${id ? `[data-id="${CSS.escape(id)}"]` : ''}:not([disabled])`) || $('.ftb.y:not([disabled])', this.el) || $('h1', this.el))?.focus({ preventScroll: true }); },
  row(k, best) { return `<button type="button" class="ftr ${best ? 'best' : ''}" data-act="ft-start" data-k="${k}">${Tiles.icon(this.ALL[k].icon)}<span><b>${h(t('ft_' + k))}</b><small>${h(t('ft_' + k + '_s'))}</small></span></button>`; },
  help() {
    const m = this.mine(), rest = Object.keys(this.ALL).filter(k => this.can(k) && !m.includes(k));
    return this.head(t('ftHelp')) + (m.length ? `<h2>${h(t('ftFor'))}</h2><div class="ftl">${m.map(k => this.row(k, true)).join('')}</div>` : `<p class="fts">${h(t('ftHelpS'))}</p>`) + `<div class="ftl more">${rest.map(k => this.row(k)).join('')}</div>${this.btn('ft-change', t('ftChange'), '', 'q')}<button type="button" class="ftb em" data-act="open-ecard"><span>${h(t('ftEm'))}</span></button>`;
  },
  /** what a new choice in the profile switches on, once */
  apply(before) { const S = State.get(), now = P2.arr(S.person.needs), neu = n => now.includes(n) && !before.includes(n); if ((neu('vision') || neu('deafblind')) && S.settings.textSize < 2) { S.settings.textSize = 2; State.save(); UI.applySettings(); setTimeout(() => UI.toast(t('fwBig'), 5000), 900); } },
  /** one or two big buttons above the row of Ask */
  front() {
    const root = $('#hmAgent'), row = root && $('.hm-row', root); if (!row) return; let b = $('#ftGo', root); const show = L() === 'en' && State.get()?.onboarded && document.body.classList.contains('hm-front') && !root.matches('.hm-task,.hm-prompt,.hm-replying') && !Tour.isOpen(), m = show ? this.mine().slice(0, 2) : [], key = m.join();
    if (!m.length) { b?.remove(); return; } if (b?.dataset.k === key) return; b?.remove();
    row.insertAdjacentHTML('beforebegin', `<div id="ftGo" data-k="${key}" class="${m.length > 1 ? 'two' : ''}">${m.map((k, i) => `<button type="button" data-act="ft-start" data-k="${k}" class="${i ? '' : 'one'}">${Tiles.icon(this.ALL[k].icon)}<span>${h(t('ft_' + k))}</span></button>`).join('')}</div>`);
  },
};

/* ===================== Himma sees ===================== */
const Sees = {
  stream: null, photo: '', say: '', busy: false, note: '', ask: false, file: null,
  html() {
    const S = State.get().settings; if (!S.seesOk) return `${Fit.head(t('ft_sees'))}<div class="fscard"><h2>${h(t('fsFirstT'))}</h2><p>${h(t('fsFirst'))}</p></div>${Fit.btn('fs1-ok', t('fsOk'), '', 'y')}`;
    const has = !!this.photo, off = this.busy || !this.tried && !has ? 'disabled' : '';
    return `${Fit.head(t('ft_sees'))}<div class="fscam" id="fsCam">${has ? `<img src="data:image/jpeg;base64,${this.photo}" alt="">` : '<video id="fsVid" playsinline muted autoplay aria-hidden="true"></video>'}</div>
      <div class="fssay ${this.busy ? 'busy' : ''}" id="fsSay" role="status" dir="auto">${h(this.busy ? t('fsWait') : this.say || (this.tried && !this.stream && !has ? t('fsReady2') : t('fsReady')))}</div>
      ${this.ask ? `<div class="fsask"><input class="input" id="fsQ" maxlength="200" placeholder="${h(t('fsAskPh'))}" aria-label="${h(t('fsAskQ'))}" dir="auto">${Mic.ok() ? `<button type="button" class="ftmic" data-act="fs1-mic" aria-label="${h(t('fsHear'))}">${Fit.svg(Fit.I.mic)}</button>` : ''}</div>` : ''}
      ${Fit.btn(this.ask ? 'fs1-send' : has ? 'fs1-new' : 'fs1-look', t(this.ask ? 'fsAsk' : has ? 'fsAgain' : this.stream || !this.tried ? 'fsLook' : 'fsPhoto'), this.ask ? '' : 'cam', 'y', off)}
      <div class="ft2">${Fit.btn('fs1-read', t('fsRead'), 'text', '', off)}${Fit.btn('fs1-ask', t('fsAsk'), 'mic', '', off)}</div><p class="ftn">${h(t('fsNote'))}</p>`;
  },
  tried: false, cam: 0, mic: false,
  async start() {
    const S = State.get().settings, run = Fit.run; this.photo = this.say = this.note = ''; this.busy = this.ask = this.tried = false; Fit.paint(); if (!S.seesOk) { this.voice(t('fsFirst')); return; } await this.camera(run); if (run === Fit.run && !this.say && !this.photo) this.voice(t(this.stream ? 'fsReady' : 'fsReady2'));
  },
  /** the live picture stays on the phone. Only the photo of a tap on Look is sent. No camera here: a photo with the phone's own camera page */
  async camera(run) {
    this.off(); const me = ++this.cam; try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1600 } }, audio: false }); if (me !== this.cam || run !== Fit.run || !Fit.isOpen() || document.hidden || this.photo) { s.getTracks().forEach(x => x.stop()); return; } this.stream = s; } catch (e) { if (me !== this.cam) return; this.stream = null; }
    this.tried = true; if (run !== Fit.run) return; Fit.paint(); this.show();
  },
  show() { const v = $('#fsVid'); if (v && this.stream) { v.srcObject = this.stream; v.play?.().catch(() => { }); } $('#fsCam')?.classList.toggle('none', !this.stream && !this.photo); },
  off() { this.stream?.getTracks().forEach(x => x.stop()); this.stream = null; },
  stop() { this.cam++; this.off(); this.photo = ''; this.busy = false; if (this.mic && Mic.active) Mic.listen(); this.mic = false; if (Live.sink === this.sink) Live.sink = null; },
  voice(text, priv) { if (text) Speech.nice(text, null, true, priv ? { role: 'bot', local: true, priv: true, text } : undefined); },
  tell(text, priv) { this.busy = false; this.say = text; Fit.paint(); this.show(); this.voice(text, priv); },
  async grab() {
    const v = $('#fsVid'); if (this.stream && v?.videoWidth) { const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82).split(',')[1]; }
    const f = await this.pick(); return f ? (await Reader.shrink(f, 1280)).toDataURL('image/jpeg', .82).split(',')[1] : '';
  },
  pick() { return new Promise(res => { let i = this.file; if (!i) { i = this.file = document.createElement('input'); i.type = 'file'; i.id = 'fsFile'; i.accept = 'image/*'; i.setAttribute('capture', 'environment'); i.hidden = true; document.body.appendChild(i); } i.value = ''; i.onchange = () => res(i.files?.[0] || null); i.oncancel = () => res(null); i.click(); }); },
  /** mode: look, read or ask */
  async look(mode, question = '') {
    if (this.busy) return; const run = Fit.run; buzz(30); Speech.stop();
    if (!isOnline()) { this.tell(t('fsNoNet')); return; }
    if (!this.photo) { let p = ''; try { p = await this.grab(); } catch (e) { } if (run !== Fit.run) return; if (!p) { this.tell(t('fsFail')); return; } this.photo = p; }
    this.ask = false; this.busy = true; this.say = ''; Fit.paint(); this.off();
    const ok = await Agent.ensureConsent(); if (run !== Fit.run) return; if (!ok) { this.photo = ''; this.tell(t('fsNoAi')); this.camera(run); return; }
    this.voice(t('fsWait')); const h1 = await Agent.health(); if (run !== Fit.run) return; if (h1 !== 'online') { this.tell(t('fsOff')); return; }
    try {
      const r = await Agent.call({ task: 'see', mode, ...(question ? { question } : {}), context: { lang: L() }, image: { media_type: 'image/jpeg', data: this.photo } }, 45000); if (run !== Fit.run) return;
      buzz([40, 60, 40]); this.tell(P2.str(r.say, 3000) || t('fsFail'), mode === 'read');
    } catch (e) { if (run !== Fit.run) return; this.tell(t(e.limit || /tomorrow/i.test(e.message || '') ? 'fsLimit' : e.status === 429 ? 'fsBusy' : 'fsFail')); }
  },
  async fresh() { const run = Fit.run; this.photo = this.say = ''; this.ask = false; Speech.stop(); buzz(20); await this.camera(run); if (run === Fit.run && !this.stream) this.look('look'); },
  hear() { if (Mic.active) { Mic.listen(); return; } Speech.stop(); const put = x => { const i = $('#fsQ'); if (i) i.value = x; }; this.sink = put; this.mic = true; Mic.listen(x => { this.mic = false; put(x); Live.sink = null; this.send(); }, () => { this.mic = false; Live.sink = null; $('[data-act=fs1-mic]')?.classList.remove('on'); }); Live.sink = Mic.active ? put : null; $('[data-act=fs1-mic]')?.classList.toggle('on', Mic.active); },
  send() { const q = $('#fsQ')?.value.trim(); if (Mic.active) Mic.listen(); if (q) this.look('ask', q); else $('#fsQ')?.focus(); },
};
Act['fs1-ok'] = () => { State.get().settings.seesOk = true; State.save(); Speech.stop(); Sees.start(); };
Act['fs1-look'] = () => Sees.look('look'); Act['fs1-new'] = () => Sees.fresh(); Act['fs1-read'] = () => Sees.look('read'); Act['fs1-send'] = () => Sees.send(); Act['fs1-mic'] = () => Sees.hear();
Act['fs1-ask'] = async () => { if (Sees.busy) return; const run = Fit.run; if (!Sees.photo) { buzz(30); try { Sees.photo = await Sees.grab(); } catch (e) { } if (run !== Fit.run) return; Sees.off(); if (!Sees.photo) { Sees.tell(t('fsFail')); return; } } Sees.ask = true; Fit.paint(); Sees.show(); if (Mic.ok() && isOnline()) Sees.hear(); else $('#fsQ')?.focus(); };

/* ===================== Himma listens ===================== */
const Cap = {
  on: false, lines: [], now: '', rec: null, lang: 'en', fails: 0, last: 0, said: 0, why: '',
  ok() { return Mic.ok(); },
  html() {
    const mic = this.ok(), child = Sign.child();
    const bar = mic ? `<div class="flbar"><p class="flst" id="flSt" role="status"></p><div class="flseg" role="group" aria-label="${h(t('flLang'))}">${[['en', 'flEn'], ['ar', 'flAr']].map(([k, l]) => `<button type="button" data-act="fl-lang" data-k="${k}" aria-pressed="${this.lang === k}">${h(t(l))}</button>`).join('')}</div></div>
      <div class="flcap" id="flCap" aria-live="off"></div>` : '<p class="ftn">' + h(t('flNone')) + '</p>';
    const action = (id, label, icon = '', cls = 'q') => Fit.btn(id, t(label), icon, cls);
    return Fit.head(t('ft_listens'), mic ? '<button type="button" class="ftx" data-act="fl-clear">' + h(t('flClear')) + '</button>' : '') +
      bar + (mic ? action('fl-mic','flPause','pause','flp q') : '') +
      action('sg-reply','sgReply','sign','y') +
      '<div class="flin"><textarea id="flT" rows="1" maxlength="300" autocomplete="off" placeholder="' + h(t('sgTypeReply')) + '" aria-label="' + h(t('sgTypeReply')) + '" dir="auto"></textarea></div>' +
      '<div class="ft2">' + action('fl-show','sgShow','text') + (child ? '' : action('fl-say','flSay','say')) + '</div>' +
      '<div class="ft2">' + action('fl-write','flWrite') + action('sg-interpreter','sgInterp') + '</div>' +
      '<details class="flmore"><summary>' + h(t('flQuick')) + '</summary><div class="flq">' +
      ['flQ1','flQ2','flQ3','flQ4'].map(k => '<button type="button" data-act="fl-q" data-k="' + k + '">' + h(t(k)) + '</button>').join('') +
      '</div></details><p class="ftn">' + h(t('flNote')) + '</p>';
  },
  draw() {
    const box = $('#flCap'); if (!box) return; const L1 = [...this.lines, ...(this.now ? [{ x: this.now, now: true }] : [])].slice(-12), end = L1.length - 1;
    box.innerHTML = L1.length ? L1.map((l, i) => `<p class="${l.me ? 'mine' : i === end || i === end - 1 && L1[end].me ? 'n' : 'o'}" dir="auto">${l.me ? `<small>${h(t('flYou'))}</small>` : ''}${h(l.x)}</p>`).join('') : `<p class="e">${h(t('flEmpty'))}</p>`; box.scrollTop = box.scrollHeight;
    const s = $('#flSt'), b = $('[data-act=fl-mic]'); if (s) { s.textContent = this.on ? t('flOn') : this.why ? t(this.why) : t('flOff'); s.classList.toggle('on', this.on); } if (b) { const k = this.on ? 'pause' : 'mic'; if (b.dataset.k !== k) { b.dataset.k = k; b.innerHTML = Fit.svg(Fit.I[k]) + `<span>${h(t(this.on ? 'flPause' : 'flStart'))}</span>`; } }
  },
  put(x, final) { x = String(x || '').trim().slice(0, 600); if (!x) { if (final) { this.now = ''; this.draw(); } return; } if (Date.now() - this.last > 4000) buzz(40); this.last = Date.now(); this.fails = 0; if (final) { this.now = ''; this.lines.push({ x }); this.lines = this.lines.slice(-40); } else this.now = x; this.draw(); },
  start() { if (!Fit.isOpen() || Fit.view !== 'listens' || Sign.isOpen() || document.hidden || !this.ok()) return; this.why = ''; this.fails = 0; this.on = true; this.last = 0; this.draw(); Speech.stop(); if (window.HimmaAndroid) this.app(); else this.web(); },
  /** the website: its own long listening, so nothing is sent to the chat */
  web() {
    if (!this.on || this.rec || document.hidden) return; const SR = window.SpeechRecognition || window.webkitSpeechRecognition, r = this.rec = new SR(); r.lang = this.lang === 'ar' ? 'ar-AE' : Heard.tag(); r.interimResults = true; r.continuous = matchMedia('(pointer:fine)').matches; let done = 0; const at = Date.now();
    r.onresult = e => { if (this.rec !== r) return; let live = ''; for (let i = done; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) { done = i + 1; this.put(x[0]?.transcript, true); } else live += ' ' + (x[0]?.transcript || ''); } if (live.trim()) this.put(live); };
    r.onerror = e => { if (this.rec !== r) return; if (['not-allowed', 'service-not-allowed'].includes(e.error)) { this.halt('flMic'); } else if (e.error === 'network') this.halt('lwDeaf'); };
    r.onend = () => { if (this.rec !== r) return; this.rec = null; if (this.now) this.put(this.now, true); if (!this.on) return; this.fails = Date.now() - at < 500 ? this.fails + 1 : 0; if (this.fails > 5) { this.halt(''); return; } setTimeout(() => this.web(), this.fails ? 500 : 80); };
    try { r.start(); } catch (e) { this.rec = null; this.halt('flMic'); }
  },
  /** the Android app: the phone's ears again and again. No sound at each start (Cue below) */
  app() {
    if (!this.on || Mic.active || document.hidden) return; const at = Date.now(), again = () => { Live.sink = null; if (!this.on) return; this.fails = Date.now() - at < 500 ? this.fails + 1 : 0; if (this.fails > 5) { this.halt(''); return; } setTimeout(() => this.app(), this.fails ? 500 : 120); };
    Mic.listen(x => { this.put(x, true); again(); }, why => { if (this.now) this.put(this.now, true); if (why === 'denied') this.halt('flMic'); else again(); }); Live.sink = Mic.active ? x => this.put(x) : null;
  },
  halt(why) { this.why = why; this.stop(true); },
  stop(keep) { const was = this.on; this.on = false; const r = this.rec; this.rec = null; try { r?.abort(); } catch (e) { } if (was && window.HimmaAndroid && Mic.active) Mic.listen(); if (was) Live.sink = null; clearTimeout(this.wait); if (!keep) { this.lines = []; this.now = ''; this.why = ''; } else this.draw(); },
  /** she says it for the person. She does not listen to her own voice, and goes on listening after it */
  tell(x) {
    if (Sign.child()) return;
    x = String(x || '').trim(); if (!x) { $('#flT')?.focus(); return; } const on = this.on || this.wait, run = Fit.run; this.stop(true); this.lines.push({ x, me: true }); this.draw(); buzz(30);
    let over = false, began = false, n = 0, quiet = 0; const go = () => { if (over) return; over = true; clearInterval(tick); if (on && run === Fit.run) this.wait = setTimeout(() => { this.wait = 0; if (run === Fit.run) { this.start(); } }, 500); }; const tick = setInterval(() => { if (run !== Fit.run) { over = true; clearInterval(tick); return; } if (UI.sheetOpen) { n = quiet = 0; return; } n++; if (Speech.speaking || Speech.voicing || Speech.reply) { began = true; quiet = 0; } else quiet++; if (began && quiet > 1 || quiet > 48) go(); }, 250);   // the question about the voice can be open first. The browser's own voice does not always say when it is done
    Speech.nice(x, go, true);
  },
};
Act['fl-mic'] = () => { buzz(20); if (Cap.on) Cap.stop(true); else Cap.start(); }; Act['fl-clear'] = () => { Cap.lines = []; Cap.now = ''; Cap.draw(); }; Act['fl-q'] = el => Sign.open('staff', t(el.dataset.k));
Act['fl-write'] = () => Sign.open('staff', t('flWrite'));
Act['fl-show'] = () => { const field = $('#flT'); if (!field?.value.trim()) return field?.focus(); Sign.open('staff', field.value.trim()); };
 Act['fl-say'] = () => { const i = $('#flT'), x = i.value; i.value = ''; Cap.tell(x); };
Act['fl-lang'] = el => { Cap.lang = el.dataset.k; $$('[data-act=fl-lang]').forEach(b => b.setAttribute('aria-pressed', String(b === el))); const on = Cap.on, run = Fit.run; Cap.stop(true); if (on || Cap.why) setTimeout(() => { if (run === Fit.run && Fit.view === 'listens') Cap.start(); }, 250); };
{ const e = Heard.ear; Heard.ear = function () { return Cap.on && Cap.lang === 'ar' ? 'ar' : e.apply(this, arguments); }; const c = Cue.play; Cue.play = function () { if (Cap.on) return; return c.apply(this, arguments); }; const v = window.voiceNotice; if (typeof v === 'function') window.voiceNotice = function (k) { if (Cap.on) return; return v.apply(this, arguments); }; }
document.addEventListener('visibilitychange', () => { if (!Fit.isOpen()) return; if (!document.hidden && Fit.want) Fit.awake(true); if (document.hidden) { Sees.cam++; Sees.off(); if (Cap.on) Cap.stop(true); } else if (Fit.view === 'sees' && !Sees.photo && State.get().settings.seesOk) Sees.camera(Fit.run); });

/* ===================== Himma guides me ===================== */
const Guide1 = {
  id: '', i: 0, rest: false, steps: [], title: '',
  READY: [
    ['doctor', '🧑‍⚕️', 'Going to the doctor', [['👟', 'Put on shoes'], ['🚌', 'Go in the car'], ['🧸', 'Wait and play'], ['🧑‍⚕️', 'See the doctor'], ['🌟', 'All good. Go home']]], ['school', '🏫', 'Going to school', [['👕', 'Get dressed'], ['🎒', 'Take my bag'], ['🚌', 'Go to school'], ['🧑‍🏫', 'Say hello to my teacher'], ['✏️', 'Learn']]],
    ['shop', '🍎', 'Going shopping', [['👟', 'Put on shoes'], ['🎧', 'Take my headphones'], ['🍎', 'Choose food'], ['🧍', 'Wait in the line'], ['🚌', 'Go home']]], ['out', '🧸', 'Going out to play', [['👟', 'Put on shoes'], ['🥤', 'Take water'], ['🧸', 'Play'], ['🥤', 'Drink and rest'], ['🚌', 'Go home']]],
    ['hair', '😌', 'Getting a haircut', [['🚌', 'Go to the shop'], ['🛋️', 'Sit in the chair'], ['🎧', 'It can be loud. That is okay'], ['😌', 'Sit still and breathe'], ['🤩', 'All done. I look good']]], ['bed', '🌙', 'Going to bed', [['🧼', 'Wash'], ['🪥', 'Brush teeth'], ['📖', 'Read a story'], ['🌙', 'Sleep']]],
  ],
  WORDS: [[/shoe|dress up|boots/i, '👟'], [/teeth|brush/i, '🪥'], [/wash|soap|clean|shower|bath/i, '🧼'], [/doctor|nurse|clinic|hospital|therap/i, '🧑‍⚕️'], [/teacher/i, '🧑‍🏫'], [/school|class/i, '🏫'], [/car|bus|taxi|drive|go home|home/i, '🚌'], [/bag|pack/i, '🎒'], [/shirt|cloth|dress/i, '👕'], [/breakfast/i, '🍳'], [/eat|lunch|dinner|food|snack|shop/i, '🍎'], [/drink|water|juice/i, '🥤'], [/toilet|potty/i, '🚽'], [/book|read|story/i, '📖'], [/sleep|bed|night/i, '🌙'], [/wait|sit|rest|break/i, '🛋️'], [/play|park|game|swim/i, '🧸'], [/loud|noise|headphone|quiet/i, '🎧'], [/write|learn|homework|draw/i, '✏️'], [/medicine|pill/i, '💊']],
  pic(x) { return (this.WORDS.find(w => w[0].test(x)) || [0, '⭐'])[1]; },
  own() { return P2.arr(State.get().guideMine).filter(g => g && g.id && Array.isArray(g.steps)).slice(0, 12); },
  name() { return this.id === 'day' ? t('fgDay') : this.title; },
  list() {
    const c = (id, e, n, s = '') => `<button type="button" class="fgc" data-act="fg-go" data-id="${h(id)}">${Paper.art(e, 84)}<b dir="auto">${h(n)}</b>${s ? `<small>${h(s)}</small>` : ''}</button>`;
    return `${Fit.head(t('ft_guides'))}<h2>${h(t('fgWhere'))}</h2><div class="fgg">${c('day', '🌅', t('fgDay'), t('fgDayS'))}${this.own().map(g => c(g.id, this.pic(g.name + ' ' + g.steps.join(' ')), g.name)).join('')}${this.READY.map(r => c(r[0], r[1], r[2])).join('')}</div>${Fit.btn('fg-make', t('fgMake'), '', 'q')}`;
  },
  /** the plan of today from now on. Nothing is changed or marked here: medicine and everything else stays as it is in the plan */
  day() { const n = nowMin(); return Sched.on(todayKey()).filter(o => o.status !== 'done' && o.status !== 'skipped' && (toMin(o.time) ?? 0) >= n - 45).slice(0, 12).map(o => ({ e: o.r.kind === 'medicine' ? '💊' : o.r.kind === 'therapy' || o.r.kind === 'appointment' ? '🧑‍⚕️' : this.pic(o.r.title), x: o.r.title, time: o.time, was: o.moved && !o.origDate && o.r.time !== o.time ? o.r.time : '' })); },
  go(id) { const r = this.READY.find(x => x[0] === id), g = this.own().find(x => x.id === id); this.id = id; this.i = 0; this.rest = false; if (id === 'day') { this.title = t('fgDay'); this.steps = this.day(); } else if (r) { this.title = r[2]; this.steps = r[3].map(([e, x]) => ({ e, x })); } else if (g) { this.title = g.name; this.steps = g.steps.map(x => ({ e: this.pic(x), x })); } else return; Fit.go('steps'); },
  html() {
    const S = this.steps, s = S[this.i], own = this.own().some(g => g.id === this.id), del = own ? `<button type="button" class="ftx" data-act="fg-del">${h(t('fgDel'))}</button>` : '';
    if (this.rest) return `${Fit.head(t('fgRest'))}<div class="fgnow rest">${Paper.art('🛋️', 210)}<b>${h(t('fgRestS'))}</b></div>${Fit.btn('fg-rest', t('fgReady'), '', 'y')}`;
    if (!s) return `${Fit.head(this.name(), del)}<div class="fgnow">${Paper.art('🤩', 210)}<b>${h(t(this.id === 'day' && !S.length ? 'fgNone' : 'fgEnd'))}</b>${S.length ? `<p>${h(t('fgEndS'))}</p>` : ''}</div>${Fit.btn('ft-back', t('ezBack'), '', 'y')}`;
    const nx = [S[this.i + 1], S[this.i + 2]], ch = [s, nx[0]].find(x => x && x.was), at = x => x.time ? `<em>${h(t('fgAt', { time: fmtTime(x.time) }))}</em>` : '', small = (x, l) => x ? `<div><small>${h(t(l))}</small>${Paper.art(x.e, 84)}<b dir="auto">${h(x.x)}</b>${at(x)}</div>` : '';
    return `${Fit.head(this.name(), del)}<div class="fgdots" role="img" aria-label="${this.i + 1} / ${S.length}">${S.map((x, i) => `<i class="${i < this.i ? 'd' : i === this.i ? 'n' : ''}"></i>`).join('')}</div>${ch ? `<p class="fgch" role="status">${h(t('fgCh', { a: fmtTime(ch.was), b: fmtTime(ch.time) }))}</p>` : ''}
      <div class="fgnow" aria-live="polite"><small>${h(t('fgNow'))}</small>${Paper.art(s.e, 170)}<b dir="auto">${h(s.x)}</b>${at(s)}</div>${nx[0] ? `<div class="fgnx ${nx[1] ? '' : 'one'}">${small(nx[0], 'fgNext')}${small(nx[1], 'fgThen')}</div>` : ''}
      ${Fit.btn('fg-next', t('fgDone'), '', 'y')}<div class="ft2">${Fit.btn('fg-rest', t('fgBreak'), '')}${Fit.btn('fg-say', t('fgSay'), 'say')}</div>${this.i ? Fit.btn('fg-prev', t('fgBack'), '', 'q') : ''}`;
  },
  /** a device voice only: this can be a child's page */
  say() { const s = this.steps[this.i], ch = [s, this.steps[this.i + 1]].find(x => x && x.was); if (!s) return; Board.say([ch ? t('fgCh', { a: fmtTime(ch.was), b: fmtTime(ch.time) }) : '', `${t('fgNow')}: ${s.x}.`, this.steps[this.i + 1] ? `${t('fgNext')}: ${this.steps[this.i + 1].x}.` : ''].filter(Boolean).join(' ')); },
  make() { return `${Fit.head(t('fgMake'))}<label class="fgf">${h(t('fgName'))}<input class="input" id="fgN" maxlength="40" dir="auto" placeholder="${h(t('fgNamePh'))}"></label><label class="fgf">${h(t('fgSteps'))}<textarea class="input" id="fgS" rows="6" maxlength="600" dir="auto" placeholder="${h(t('fgStepsPh'))}"></textarea></label>${Fit.btn('fg-save', t('fgSave'), '', 'y')}`; },
  save() { const n = $('#fgN').value.trim().slice(0, 40), s = $('#fgS').value.split('\n').map(x => x.trim().slice(0, 60)).filter(Boolean).slice(0, 12); if (!n || s.length < 2) { UI.toast(t('fgNeed'), 4000); return; } const g = { id: uid(), name: n, steps: s }; State.get().guideMine = [g, ...this.own()].slice(0, 12); State.save(); this.go(g.id); },
};
Act['fg-go'] = el => Guide1.go(el.dataset.id); Act['fg-make'] = () => Fit.go('make'); Act['fg-save'] = () => Guide1.save(); Act['fg-say'] = () => Guide1.say(); Act['fg-rest'] = () => { Guide1.rest = !Guide1.rest; Board.said = (Board.said || 0) + 1; Speech.stop(); Fit.paint(); Fit.el.scrollTop = 0; };
Act['fg-next'] = () => { Guide1.i++; buzz(30); Speech.stop(); Fit.paint(); Fit.el.scrollTop = 0; }; Act['fg-prev'] = () => { Guide1.i = Math.max(0, Guide1.i - 1); Fit.paint(); Fit.el.scrollTop = 0; };
Act['fg-del'] = () => { const g = Guide1.own().find(x => x.id === Guide1.id); if (g) UI.confirm(t('fgDelQ', { n: g.name }), '', t('fgDel')).then(ok => { if (!ok) return; State.get().guideMine = Guide1.own().filter(x => x.id !== g.id); State.save(); if (Fit.isOpen()) Fit.go('guides'); }); };

/* ===================== doors ===================== */
Act['ft-open'] = () => Fit.open('help'); Act['ft-back'] = () => { if (!Fit.back()) Fit.close(); }; Act['ft-start'] = el => Fit.start(el.dataset.k); Act['ft-change'] = () => { Fit.close(); setTimeout(() => Person.open(), 60); };
Overlays.add('fit', { get: () => Fit, open: () => Fit.isOpen() && !Fit.el.classList.contains('fl-covered'), el: () => Fit.el, back: () => Fit.back() });
{ const b = HimmaNative.back; HimmaNative.back = function () { if (!window.Lock?.on && !UI.sheetOpen && !$('#ecard.show, #lost.show')) { const v = Overlays.top(); if (v) { if (!(v.back && v.back())) v.get().close(); return true; } } return typeof b === 'function' ? b.apply(this, arguments) : false; }; }
{ const o = AskTap.over; AskTap.over = function () { return !!Overlays.top() || o.apply(this, arguments); }; const b = Pro.blocked; if (b) Pro.blocked = function () { return !!Overlays.top() || b.apply(this, arguments); }; }
/* the phone locks: every full-screen page closes */
{ const f = () => { if (window.Lock?.on) for (let v; (v = Overlays.top());) v.get().close(); }; setInterval(f, 1000); }
{ const r = UI.renderAsk; UI.renderAsk = function () { const x = r.apply(this, arguments); Fit.front(); return x; }; const p = Himma.paintVoice; if (p) Himma.paintVoice = function () { const x = p.apply(this, arguments); Fit.front(); return x; }; new MutationObserver(() => Fit.front()).observe(document.body, { attributes: true, attributeFilter: ['class'] }); }
{ const r = UI.renderFamily; UI.renderFamily = function () { const x = r.apply(this, arguments), g = L() === 'en' && !window.Lock?.on && $('#famHelp .tlgrid, #famHelp.tlgrid'); if (g && !$('[data-act=ft-open]', g)) g.insertAdjacentHTML('afterbegin', Tiles.tile({ act: 'ft-open', icon: 'myhelp', title: t('ftHelp') })); return x; }; }
{ const s = Person.save; Person.save = function () { const b4 = [...P2.arr(State.get().person.needs)], x = s.apply(this, arguments); Fit.apply(b4); return x; }; }
/* said or typed */
/** the polite words around a wish are taken away: "hey Himma, can you … for me please" */
const FitSay = { of(s, re) { const y = s.replace(/^(?:(?:hey|hi|hello|ok|okay|please|now|and|so|himma|hima|hema|emma) )+/, '').replace(/^(?:(?:can|could|will|would) (?:you|we|i)|i (?:want|need|would like) you to|lets|let us|please) (?:please )?/, '').replace(/(?: (?:please|now|himma|thank you|thanks))+$/, '').trim(), x = y.replace(/(?: (?:for me|for us|again|okay|ok))+$/, '').trim(); return [s, y, x].some(z => re.test(z)) ? 'yes' : null; } };
[
  // re = the name of it, in any sentence around it ("can we do the sign language", or only "sign language"). hear = other whole sentences that mean it
  { id: 'fit-sees', g: 'help', name: 'Himma sees', say: 'What is in front of me?', re: /\b(?:(?:himma|hima|hema|emma) (?:sees?|eyes?)|(?:the |my )?camera|be my eyes)\b/, bare: true, hear: s => FitSay.of(s, /^(?:what(?:s| is) (?:this|that|in front of me|around me|here|there)|what (?:do|can|did) you see(?: here| now)?|tell me what (?:you see|is (?:this|that|here|there|around me|in front of me))|look (?:at (?:this|that|it)|around)|have a look|take a look(?: at (?:this|that))?|describe (?:this|that|it|what you see)|see (?:this )?for me|read (?:this|the|that) (?:sign|menu|label|screen|text|board)|use (?:the |my )?camera|take a (?:photo|picture)|i (?:am blind|cannot see|cant see|can not see))$/), run: () => Fit.open('sees') },
  { id: 'fit-listens', g: 'help', name: 'Himma listens', say: 'Show me what people say', re: /\b(?:(?:himma|hima|hema|emma) listens?|(?:live )?(?:captions?|subtitles?)|be my ears)\b/, bare: true, hear: s => FitSay.of(s, /^(?:listen (?:to (?:people|them|him|her|this|that|the (?:people|doctor|teacher|man|woman|staff)))|(?:show|write|tell)(?: me)? what (?:they|people|he|she|the (?:doctor|teacher|man|woman|staff)) (?:say|says|are saying|is saying|said)|what (?:are they|is (?:he|she)|do they|does (?:he|she)|did they|did (?:he|she)) (?:say|saying)|i (?:am deaf|cannot hear|cant hear|can not hear)(?: well| them| people| him| her)?)$/), run: () => Fit.open('listens') },
  { id: 'fit-sign', g: 'help', name: 'Sign language', say: 'Sign language', re: /\b(?:sign(?:ed|ing)? languages?(?: (?:mode|camera))?|signs? language|hand (?:signs?|gestures?|language)|(?:teach|show) (?:you )?my signs?|my signs)\b/, bare: true, hear: s => FitSay.of(s, /^(?:i (?:want to |will |would like to |can |only )?(?:sign|use my hands|talk with my hands|speak with my hands)|(?:read|see|watch|look at|understand) my hands?|(?:lets|let us) sign|talk with (?:my |our )?hands)$/), run: () => Act['sg-open'] && Act['sg-open']({ dataset: {} }) },
  { id: 'fit-speaks', g: 'help', name: 'Himma speaks for me', say: 'Speak for me', re: /\b(?:(?:himma|hima|hema|emma) speaks?|be my voice)\b/, bare: true, hear: s => FitSay.of(s, /^(?:(?:speak|talk|say it) for me|i (?:cannot|cant|can not) (?:speak|talk))$/), run: () => Act['open-board']({ dataset: {} }) },
  { id: 'fit-guides', g: 'help', name: 'Himma guides me', say: 'Guide me', re: /\b(?:(?:himma|hima|hema|emma) guides?|now and next|step by step|guide)\b/, no: /\b(?:card|benefit|apply|parking|letter)\b/, bare: true, hear: s => FitSay.of(s, /^(?:(?:guide|lead) me(?: step by step)?|what (?:do i do|should i do|shall i do|happens|is) (?:now|next)|help me step by step)$/), run: () => Fit.open('guides') },
  { id: 'fit-help', g: 'help', name: 'My help', say: 'My help', re: /\b(?:my help(?:ers?)?)\b/, bare: true, run: () => Fit.open('help') },
].forEach(d => Does.add(d));

/* one word is enough, like a phone assistant: "reminder", "my medicine", "voice". Such a word is used as the whole sentence that the app already knows. What the person said stays in the chat.
   Not while a question of hers is open: then the word is the answer. */
const Short = {
  LIST: [
    [/^(?:(?:my |the )?(?:medicines?|meds|medications?|pills?|tablets?))$/, 'What medicines do I take?'],
    [/^(?:(?:(?:a|add|add a|set|set a|make a|create a) )?reminder|remind me)$/, 'Open a new reminder'], [/^(?:my )?reminders$/, 'Show the week plan'],
    [/^(?:(?:my |the )?(?:plan|schedule|day)|(?:my )?todays (?:plan|schedule)|(?:my |the )?plan for today)$/, 'What is my plan today?'], [/^(?:(?:the )?time|clock)$/, 'What time is it?'],
    [/^(?:(?:(?:a|new|send|send a|write|write a) )?(?:message|text|sms)|(?:text|message) (?:someone|somebody))$/, 'Write a message'],
    [/^(?:(?:the |your |her )?voice|(?:change|another|other|choose|pick)(?: the| your| her| a| another)? voice)$/, 'Open the voice settings'],
    [/^(?:calm|calm down|relax)$/, 'Help me calm down'], [/^(?:(?:a |my |the |read |read a |scan |scan a )?letter)$/, 'Read my letter'],
    [/^(?:play|(?:lets|i want to|we want to|can we|can i) play|i am bored|im bored)$/, 'Open games'], [/^(?:phone|call|a call|make a call|phone call)$/, 'Call someone'], [/^(?:sign|signs|signing)$/, 'Sign language'],
  ],
  of(text) { if (L() !== 'en') return ''; const s = Does.tidy(Does.norm(text)).replace(/^(?:(?:hey|hi|please|himma|hima|hema|emma|ok|okay) )+(?=\S)/, '').replace(/(?: (?:please|now|himma))+$/, ''), hit = this.LIST.find(([re]) => re.test(s)); return hit && !Does.asked(text) ? hit[1] : ''; },
};
{ const _s = Act.send; Act.send = function () {
  const inp = $('#askInput'), text = inp ? inp.value.trim() : '', to = text && !Agent.busy && !window.Lock?.on && !Msg.live() && !Chat.waiting() && !Himma.pending && !Task.waits() && !Soon.cur && !Every.live() && !Calm.live() && !Feel.live() ? Short.of(text) : '';
  if (!to) return _s.apply(this, arguments);
  const push = Chat.push; Chat.push = function (m) { if (m && m.role === 'me' && m.text === to) m.text = text; return push.apply(this, arguments); };
  inp.value = to; try { return _s.apply(this, arguments); } finally { Chat.push = push; }
}; }
