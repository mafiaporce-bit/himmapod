/* Himmapod — the agent speaks first.
   Morning briefing: a short summary of the day, with one-tap next steps, shown (and spoken) when the app is opened.
   Reminders at the right time: a big card and a voice when it is time for something.
   Both are built on this phone from the saved plan. Nothing is sent anywhere to make them.
   Limit, said honestly in the settings: a web page can only do this while Himmapod is open. */
Object.assign(STR.en, {
  brTitle: "Today's briefing", brListen: 'Listen', brOk: 'OK, thanks', brOpen: 'Briefing', brMissed1: '1 was missed.', brMissedN: '{n} were missed.',
  brHello: '{greet}, {name}.', brHelloNo: '{greet}.', brDate: 'Today is {date}.',
  brCount1: '{who} has 1 thing today.', brCountN: '{who} has {n} things today.', brCount1You: 'You have 1 thing today.', brCountNYou: 'You have {n} things today.', brNone: 'Nothing is planned today.', brAllDone: 'Everything for today is done. Well done!',
  brLeft1: '1 thing is still to do.', brLeftN: '{n} things are still to do.', brAt: '{time}, {title}', brMore: 'and {n} more',
  brMissedY: 'Yesterday, {title} was missed.', brMissedT: 'Earlier today, {title} at {time} was not marked done.', brMedNote: "For a missed medicine, follow the doctor's or pharmacist's advice.",
  brRenew: '{title} expires in {n} days.', brRenewToday: '{title} expires today.', brRenewPast: '{title} has expired.', brTomorrow: 'Tomorrow: {title} at {time}.',
  brFix: 'Fix it', brMove: 'Move it', brHow: 'Show me how', brVisit: 'Plan the visit', brEdit: 'Open',
  brFixMsg: 'We missed {title} yesterday at {time}. Please move it to the next free slot and draft a short message to let them know.',
  brVisitMsg: 'Tomorrow we have {title} at {time}. Help me plan the visit: when to leave, parking, and what to bring.',
  nowTitle: "It's time", nowSay: '{name}, it is time for {title}.', nowSayNo: 'It is time for {title}.', nowLater: 'In 10 minutes', nowAgain: 'Say again', nowTaken: 'Taken', nowLaterToast: 'I will remind you again in 10 minutes.',
  proSet: 'Briefing and spoken reminders', proSub: 'Himmapod speaks first', proBrief: 'Morning briefing', proBriefSub: 'A short summary of the day when you open Himmapod', proTime: 'Briefing from', proSpeak: 'Say it out loud', proSpeakSub: 'Speak the briefing and the reminders', proNow: 'Reminder at the right time', proNowSub: 'A big card and a voice when it is time',
  proNote: 'This works while Himmapod is open on the screen. A web page cannot wake a locked phone. Keep phone alarms for medicine.', proTry: 'Hear the briefing now',
});
Object.assign(STR.ar, {
  brTitle: 'ملخص اليوم', brListen: 'استمع', brOk: 'حسناً، شكراً', brOpen: 'الملخص', brMissed1: 'فات أمر واحد.', brMissedN: 'فاتت {n} أمور.',
  brHello: '{greet} يا {name}.', brHelloNo: '{greet}.', brDate: 'اليوم {date}.',
  brCount1: 'لدى {who} أمر واحد اليوم.', brCountN: 'لدى {who} {n} أمور اليوم.', brCount1You: 'لديك أمر واحد اليوم.', brCountNYou: 'لديك {n} أمور اليوم.', brNone: 'لا يوجد شيء مخطط لليوم.', brAllDone: 'أُنجز كل شيء لليوم. أحسنت!',
  brLeft1: 'بقي أمر واحد.', brLeftN: 'بقي {n} أمور.', brAt: '{time}، {title}', brMore: 'و{n} أخرى',
  brMissedY: 'أمس فات موعد {title}.', brMissedT: 'في وقت سابق اليوم، {title} الساعة {time} لم يُعلَّم كمنجز.', brMedNote: 'إذا فات دواء، اتبع نصيحة الطبيب أو الصيدلي.',
  brRenew: 'تنتهي صلاحية {title} خلال {n} يوماً.', brRenewToday: 'تنتهي صلاحية {title} اليوم.', brRenewPast: 'انتهت صلاحية {title}.', brTomorrow: 'غداً: {title} الساعة {time}.',
  brFix: 'أصلحه', brMove: 'أجّله', brHow: 'أرني الطريقة', brVisit: 'خطط للزيارة', brEdit: 'افتح',
  brFixMsg: 'فاتنا موعد {title} أمس الساعة {time}. يرجى تأجيله إلى أقرب وقت متاح وكتابة رسالة قصيرة لإبلاغهم.',
  brVisitMsg: 'غداً لدينا {title} الساعة {time}. ساعدني في التخطيط للزيارة: متى نخرج، والمواقف، وماذا نحضر.',
  nowTitle: 'حان الوقت', nowSay: '{name}، حان وقت {title}.', nowSayNo: 'حان وقت {title}.', nowLater: 'بعد 10 دقائق', nowAgain: 'أعد القول', nowTaken: 'تم أخذه', nowLaterToast: 'سأذكّرك مرة أخرى بعد 10 دقائق.',
  proSet: 'الملخص والتذكيرات الصوتية', proSub: 'Himmapod يبدأ بالكلام', proBrief: 'ملخص الصباح', proBriefSub: 'ملخص قصير لليوم عند فتح Himmapod', proTime: 'الملخص من الساعة', proSpeak: 'انطقه بصوت عالٍ', proSpeakSub: 'نطق الملخص والتذكيرات', proNow: 'تذكير في الوقت المناسب', proNowSub: 'بطاقة كبيرة وصوت عندما يحين الوقت',
  proNote: 'يعمل هذا أثناء فتح Himmapod على الشاشة. صفحة الويب لا تستطيع إيقاظ هاتف مقفل. أبقِ منبهات الهاتف للأدوية.', proTry: 'استمع للملخص الآن',
});
ICON.bell = '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/></svg>';

const Pro = {
  cur: null, forced: false, timer: null, el: null,
  cfg() { const S = State.get().settings; if (S.brief === undefined) S.brief = true; if (S.speakOut === undefined) S.speakOut = true; if (S.nowCard === undefined) S.nowCard = true; if (!isTime(S.briefTime)) S.briefTime = '07:00'; return S; },
  mem() { const st = State.get(); st.pro = st.pro || {}; const m = st.pro; m.said = m.said || {}; m.snooze = m.snooze || {}; return m; },
  first(n) { return P2.str(n, 60).split(/\s+/)[0].slice(0, 30); },
  canSpeak() { return !!(window.HimmaAndroid || !navigator.userActivation || navigator.userActivation.hasBeenActive); },
  /** the briefing may use the natural voice (medicine names are taken out first); reminders always use the phone's own voice */
  sayBrief(tapped) { const s = this.build().speech; if (State.get().settings.liveVoice === false || (!tapped && State.get().settings.liveVoice !== true) || !Natural.adult()) return this.say(s); Natural.ready().then(on => { if (on) Speech.nice(s, null, tapped); else this.say(s); }); },
  say(text) { if (typeof Board !== 'undefined') Board.say(text); else Speech.speak(text); },
  chime() { try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ac = this.ac || (this.ac = new AC()); const now = ac.currentTime; [[660, 0], [880, .16]].forEach(([f, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, now + d); g.gain.exponentialRampToValueAtTime(0.25, now + d + .02); g.gain.exponentialRampToValueAtTime(0.0001, now + d + .32); o.connect(g).connect(ac.destination); o.start(now + d); o.stop(now + d + .34); }); } catch (e) { } },

  /* ---------- morning briefing ---------- */
  build() {
    const st = State.get(); const tk = todayKey(); const self = st.user.role === 'self'; const who = this.first(st.person.name); const me = this.first(st.user.name);
    const lines = []; const add = (text, o = {}) => lines.push({ text, ...o });
    add(`${me ? t('brHello', { greet: greet(), name: me }) : t('brHelloNo', { greet: greet() })} ${t('brDate', { date: new Date().toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }) })}`, { head: true });
    const all = Sched.on(tk); const open = all.filter(o => !o.status); const ahead = open.filter(o => !Sched.isMissed(o));
    if (!all.length) add(t('brNone'));
    else if (!open.length) add(t('brAllDone'));
    else {
      const n = all.length; add(((self || !who) ? t(n === 1 ? 'brCount1You' : 'brCountNYou', { n }) : t(n === 1 ? 'brCount1' : 'brCountN', { who, n })) + (open.length < n ? ' ' + t(open.length === 1 ? 'brLeft1' : 'brLeftN', { n: open.length }) : ''));
      ahead.slice(0, 4).forEach(o => add(t('brAt', { time: fmtTime(o.time), title: o.r.title }), { item: true, kind: o.r.kind }));
      if (ahead.length > 4) add(t('brMore', { n: ahead.length - 4 }), { item: true });
    }
    open.filter(o => Sched.isMissed(o)).slice(0, 2).forEach(o => { const med = o.r.kind === 'medicine'; add(t('brMissedT', { title: o.r.title, time: fmtTime(o.time) }) + (med ? ' ' + t('brMedNote') : ''), { warn: true, btn: med ? null : { act: 'occ-move', label: t('brMove'), occ: o.occ, day: tk } }); });
    const yk = addDays(tk, -1);
    Sched.on(yk).filter(o => !o.status).slice(0, 2).forEach(o => { const med = o.r.kind === 'medicine'; add(t('brMissedY', { title: o.r.title }) + (med ? ' ' + t('brMedNote') : ''), { warn: true, btn: med ? null : (typeof Agent !== 'undefined' && Agent.status === 'online') ? { act: 'br-fix', label: '✨ ' + t('brFix'), occ: o.occ, day: yk } : { act: 'occ-move', label: t('brMove'), occ: o.occ, day: yk } }); });
    Sched.alerts().filter(a => a.kind !== 'missed').slice(0, 2).forEach(a => {
      const b = a.id && st.benefits.find(x => x.id === a.id); const guide = b && b.key && typeof Guide !== 'undefined' && Guide.find(b.key);
      add(a.n < 0 ? t('brRenewPast', { title: a.title }) : a.n === 0 ? t('brRenewToday', { title: a.title }) : t('brRenew', { title: a.title, n: a.n }), { warn: true, btn: guide ? { act: 'guide-open', label: t('brHow'), key: b.key } : a.id ? { act: 'edit-benefit', label: t('brEdit'), id: a.id } : null });
    });
    const tm = Sched.on(addDays(tk, 1)).find(o => !o.status && (o.r.kind === 'appointment' || o.r.kind === 'therapy'));   // not a cancelled one
    if (tm) add(t('brTomorrow', { title: tm.r.title, time: fmtTime(tm.time) }), { info: true, btn: (typeof Agent !== 'undefined' && Agent.status === 'online') ? { act: 'br-visit', label: '✨ ' + t('brVisit'), occ: tm.occ, day: addDays(tk, 1) } : null });
    return { lines, speech: lines.map(l => l.text).join(' ') };
  },
  briefDue() { const S = this.cfg(); return !!(S.brief && State.get().onboarded && this.mem().briefDay !== todayKey() && nowMin() >= (toMin(S.briefTime) ?? 420)); },
  briefHTML() {
    const b = this.build(); const btn = (x) => x ? `<button class="btn sm" data-act="${x.act}"${x.occ ? ` data-occ="${h(x.occ)}"` : ''}${x.day ? ` data-day="${h(x.day)}"` : ''}${x.key ? ` data-key="${h(x.key)}"` : ''}${x.id ? ` data-id="${h(x.id)}"` : ''}>${h(x.label)}</button>` : '';
    void btn;
    return `<section class="brief" id="brief" aria-label="${h(t('brTitle'))}"><div class="brhead"><span class="bric">${ICON.bell}</span><div><b>${h(t('brTitle'))}</b><p dir="auto">${h(b.lines[0].text)}</p></div></div>
      <p class="brcount" dir="auto">${h((b.lines[1] || {}).text || '')}${(() => { const n = Sched.on(todayKey()).filter(o => Sched.isMissed(o)).length + Sched.on(addDays(todayKey(), -1)).filter(o => !o.status).length; return n ? ' ' + h(t(n === 1 ? 'brMissed1' : 'brMissedN', { n })) : ''; })()}</p>
      <div class="bracts"><button class="btn" data-act="brief-listen">${ICON.speak}<span>${h(t('brListen'))}</span></button><button class="btn primary" data-act="brief-ok">${ICON.check}<span>${h(t('brOk'))}</span></button></div></section>`;
  },
  /** speak the briefing once a day, when the app is opened (never on every screen change) */
  autoSpeak() { const m = this.mem(); if (!this.cfg().speakOut || !this.briefDue() || m.briefSpoken === todayKey() || !this.canSpeak() || document.visibilityState !== 'visible') return; if (UI.sheetOpen || this.blocked()) return; m.briefSpoken = todayKey(); State.save(); if (!this.talking()) this.sayBrief(); },   // never over a conversation: the briefing stays on the screen

  /* ---------- reminder at the right time ---------- */
  /** a reminder that was changed to another time counts as a new one */
  key(o) { return `${o.time}@${o.occ}`; },
  sig(o) { return JSON.stringify([o.time, o.r.title, o.r.kind, o.r.who || '']); },
  /** today's reminders, and yesterday's that were put off with "in 10 minutes" over midnight (until they are answered, at most 2 hours) */
  today() {
    const m = this.mem(), now = Date.now(); if (!Object.keys(m.snooze).length && !m.over) return Sched.on(todayKey());
    return Sched.on(addDays(todayKey(), -1)).filter(o => !o.status && (m.snooze[this.key(o)] > now - 36e5 || (m.over || {})[o.occ] > now - 72e5)).map(o => ({ ...o, over: true })).concat(Sched.on(todayKey()));
  },
  due() {
    const m = this.mem(); const now = nowMin(); const ts = Date.now();
    return this.today().filter(o => { if (o.status) return false; const at = toMin(o.time), k = this.key(o); if (o.over) return !!m.snooze[k] && ts >= m.snooze[k]; if (at == null || now < at) return false; if (m.snooze[k]) return ts >= m.snooze[k]; return !m.said[k] && now < at + (o.r.kind === 'medicine' ? 120 : 30); });   // a snooze always comes back, however late it was tapped
  },
  /** "it is time" only when it is. Later the card and the voice say the same as the plan: not marked, planned for that time. */
  sayText(o) {
    if (Sched.isMissed(o)) { const med = o.r.kind === 'medicine'; return t(med ? 'missedMed' : 'missedOther', { title: o.r.title, time: fmtTime(o.time) }) + (med ? ' ' + t('brMedNote') : ''); }
    const st = State.get(); const n = this.first(st.user.role === 'self' ? st.user.name : (st.user.name || st.person.name)); return n ? t('nowSay', { name: n, title: o.r.title }) : t('nowSayNo', { title: o.r.title });
  },
  /** Himmapod is talking or listening already: a reminder does not speak over it */
  talking() { return !!((window.Hands && window.Hands.on) || Mic.active || Speech.speaking || Natural.playing || FS.reading); },
  speakUp(o) { if (!this.cfg().speakOut || !this.canSpeak()) return; if (this.talking()) { this.late = o.occ; return; } this.late = null; this.say(this.sayText(o)); },
  title(o) { return t(Sched.isMissed(o) ? 'sfMiss' : 'nowTitle'); },
  face(o) { return `${L()}|${Sched.isMissed(o)}`; },
  draw(o) {
    const med = o.r.kind === 'medicine', miss = Sched.isMissed(o); this.cur = o; this.curTime = o.time; this.curSig = this.sig(o); this.curFace = this.face(o); this.el.setAttribute('aria-label', this.title(o));
    this.el.innerHTML = `<div class="in"><button class="iconbtn x" data-act="now-close" aria-label="${h(t('close'))}">✕</button><div class="nowtop"><span class="ic ${KIND_CLASS[o.r.kind]}">${ICON[KIND_ICON[o.r.kind]]}</span><div><small>${h(this.title(o))} · ${h(fmtTime(o.time))}</small><b dir="auto">${h(o.r.title)}</b>${o.r.who ? `<span dir="auto">${h(o.r.who)}</span>` : ''}</div></div>
      ${med && miss ? `<p class="nownote">${h(t('brMedNote'))}</p>` : ''}
      <div class="nowacts${med && miss ? ' two' : ''}"><button class="btn primary" data-act="now-done">${ICON.check}<span>${h(med ? t('nowTaken') : t('markDone'))}</span></button>${med && miss ? '' : `<button class="btn" data-act="now-later">${h(t('nowLater'))}</button>`}<button class="btn" data-act="now-say" aria-label="${h(t('nowAgain'))}">${ICON.speak}</button></div></div>`;
  },
  /** after every save: a card about a reminder that has another time now, or is done, goes away at once; new words, a new language or "missed" are drawn again */
  recheck() {
    if (!this.cur && !this.waiting) return; const now = this.today(); const live = (o) => { const f = now.find(x => x.occ === o.occ); return f && !f.status && this.key(f) === this.key(o) ? f : null; };
    if (this.cur) { const f = live({ occ: this.cur.occ, time: this.curTime }); if (!f) this.hide(); else if (this.face(f) !== this.curFace || this.sig(f) !== this.curSig) { const a = document.activeElement, act = a && this.el.contains(a) && a.dataset.act; this.draw(f); if (act) { const b = this.el.querySelector(`[data-act=${act}]`); if (b) b.focus({ preventScroll: true }); } } }
    if (this.waiting) { const f = live(this.waiting); if (!f) { this.waiting = null; this.paintChip(); } else if (this.sig(f) !== this.waitSig) { this.waiting = f; this.waitSig = this.sig(f); this.paintChip(); } }
  },
  show(o) {
    const m = this.mem(), k = this.key(o); m.said[k] = Date.now(); delete m.snooze[k]; if (o.key < todayKey()) m.over = { [o.occ]: Date.now() };
    if (!this.el) { const d = document.createElement('div'); d.id = 'nowcard'; d.setAttribute('role', 'alertdialog'); document.body.appendChild(d); this.el = d; }
    this.draw(o); State.save(); this.el.classList.remove('over'); this.el.classList.add('show'); this.chime(); this.waiting = null; this.paintChip();
    setTimeout(() => { const a = document.activeElement; if (this.cur && this.cur.occ === o.occ && (!this.blocked() || this.el.classList.contains('over')) && !UI.sheetOpen && !(window.Lock && Lock.on) && (!a || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) { const b = this.el.querySelector('[data-act=now-done]'); if (b) b.focus({ preventScroll: true }); } }, 60); buzz([120, 60, 120]);
    setTimeout(() => { if (this.cur && this.cur.occ === o.occ) this.speakUp(this.cur); }, 450);
    if (document.visibilityState !== 'visible') Notify.show(o.r.title, `${this.title(o)} · ${fmtTime(o.time)}`);
  },
  hide() { this.cur = null; if (this.el) this.el.classList.remove('show', 'over'); },
  /** while the Talk board, the map, "I'm lost" or the emergency card is open, the card waits: a small bell in their header opens it */
  blocked() { return FS.isOpen() || MyCard.isOpen() || HelpCard.isOpen() || (typeof Board !== 'undefined' && Board.isOpen()) || (typeof CMap !== 'undefined' && CMap.isOpen()) || (typeof Lost !== 'undefined' && Lost.isOpen()) || $('#ecard').classList.contains('show'); },
  collapse() {
    if (!this.cur || !this.el || this.el.classList.contains('over')) return;
    this.waiting = this.cur; this.waitSig = this.curSig; this.cur = null;
    this.el.classList.remove('show'); this.paintChip();
  },
  defer(o) { if (!this.waiting || this.waiting.occ !== o.occ) { this.waiting = o; this.waitSig = this.sig(o); this.chime(); } this.paintChip(); },
  paintChip() {
    $$('.nowchip').forEach(x => x.remove()); const o = this.waiting; if (!o || !this.blocked()) return;
    const head = $('#board.show .bhead') || $('#cmap.show .cmhead') || $('#fsv.show :is(.fsbar,.fshead)'); if (!head) return;
    head.insertAdjacentHTML('beforeend', `<button class="nowchip" data-act="now-peek" aria-label="${h(t('nowTitle'))}: ${h(o.r.title)}">${ICON.bell}<span dir="auto">${h(o.r.title)}</span></button>`);
  },
  tick() {
    const st = State.get(); if (!st || !st.onboarded) return; const S = this.cfg(); const m = this.mem(); const tk = todayKey();
    if (m.day !== tk) { m.day = tk; Object.keys(m.said).forEach(k => { if (!k.endsWith('|' + tk)) delete m.said[k]; }); Object.keys(m.snooze).forEach(k => { if (!k.endsWith('|' + tk) && !(m.snooze[k] > Date.now() - 36e5)) delete m.snooze[k]; }); m.again = {}; }
    this.recheck();
    if (this.cur) {
      const o = this.today().find(x => x.occ === this.cur.occ);
      if (!o || o.status || (o.r.kind !== 'medicine' && nowMin() >= (toMin(o.time) ?? 0) + 60)) this.hide();   // medicine stays until it is answered
      else if (document.visibilityState === 'visible') {                                                         // nobody answered: remind again every 10 minutes, 3 times
        m.again = m.again || {}; const k = this.key(o), n = m.again[k] || 0;
        if (n < 3 && Date.now() - (m.said[k] || 0) >= 10 * 60000) { m.again[k] = n + 1; m.said[k] = Date.now(); State.save(); this.chime(); buzz([120, 60, 120]); this.speakUp(o); }
        else if (this.late === o.occ && !this.talking()) this.speakUp(o);
      }
    }
    // a card that is showing when the Talk board (or the map, I'm lost, the emergency card) opens moves to the bell in its header
    if (this.cur && this.blocked() && this.el && !this.el.classList.contains('over')) { this.collapse(); }
    if (S.nowCard && !this.cur) {
      const w = this.waiting;   // recheck() has dropped it if it changed or is done
      const o = w || this.due()[0];
      if (o) { if (this.blocked()) this.defer(o); else this.show(o); } else if (this.waiting) { this.waiting = null; this.paintChip(); }
    }
    if (this.briefDue() && UI.tab === 'today' && !$('#brief') && !UI.sheetOpen) UI.renderToday();
  },
  start() { clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 15000); setTimeout(() => { this.tick(); this.autoSpeak(); }, 1200); },
};
Act['brief-listen'] = () => { Pro.mem().briefSpoken = todayKey(); State.save(); Pro.sayBrief(true); };
Act['brief-ok'] = () => { Pro.mem().briefDay = todayKey(); Pro.forced = false; State.save(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { } Speech.stop(); UI.renderToday(); };
Act['brief-open'] = () => { Pro.forced = true; UI.renderToday(); const b = $('#brief'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' }); Act['brief-listen'](); };
Act['br-fix'] = (el) => { const o = Rem.find(el.dataset.occ, el.dataset.day); if (o) Chat.ask(t('brFixMsg', { title: o.r.title, time: fmtTime(o.time) })); };
Act['br-visit'] = (el) => { const o = Rem.find(el.dataset.occ, el.dataset.day); if (o) Chat.ask(t('brVisitMsg', { title: o.r.title, time: fmtTime(o.time) })); };
Act['now-close'] = () => Pro.hide();
Act['now-peek'] = () => { const o = Pro.waiting; if (!o) return; FS.stopRead(); Pro.show(o); Pro.el.classList.add('over'); };
if (typeof Board !== 'undefined') { const _bRender = Board.render; Board.render = function () { _bRender.apply(this, arguments); Pro.paintChip(); }; }
/* a change anywhere (a form, the family's other phone, another tab) reaches the card at once */
{ const _q = State.save; State.save = function () { const r = _q.apply(this, arguments); Pro.recheck(); return r; }; }
Act['now-say'] = () => { if (Pro.cur) Pro.say(Pro.sayText(Pro.cur)); };
Act['now-done'] = () => { Pro.recheck(); const o = Pro.cur; if (!o) return; Sched.setStatus(o.occ, 'done'); Pro.hide(); UI.render(); Notify.schedule(); UI.toast(t('doneToast'), 5000, { label: t('undo'), fn: () => { Sched.setStatus(o.occ, null); UI.render(); } }); setTimeout(() => Pro.tick(), 600); };
Act['now-later'] = () => { const o = Pro.cur; if (!o) return; Pro.mem().snooze[Pro.key(o)] = Date.now() + 10 * 60000; State.save(); Pro.hide(); UI.toast(t('nowLaterToast')); };

/* Today: the briefing card on top, and a small "Briefing" button to hear it again */
const _renderTodayPro = UI.renderToday;
UI.renderToday = function () {
  _renderTodayPro.call(this); const hello = $('#s-today .hello'); if (!hello) return;
  const showing = Pro.forced || Pro.briefDue();
  if (Pro.cfg().brief && !showing) { const pill = $('#s-today .datepill'); const b = `<button class="datepill brpill" data-act="brief-open">${ICON.bell}${h(t('brOpen'))}</button>`; if (pill) pill.insertAdjacentHTML('afterend', b); else hello.insertAdjacentHTML('beforeend', b); }
  if (showing) hello.insertAdjacentHTML('afterend', Pro.briefHTML());
};

/* Family: settings */
const _renderFamilyPro = UI.renderFamily;
UI.renderFamily = function () {
  _renderFamilyPro.call(this); const S = Pro.cfg(); const lists = $$('#s-family .list'); const last = lists[lists.length - 1];
  if (last) last.insertAdjacentHTML('afterbegin', this.item({ act: 'pro-settings', icon: ICON.bell, title: t('proSet'), sub: h(S.brief ? `${t('proSub')} · ${fmtTime(S.briefTime)}` : t('proSub')), end: ICON.chev }));
};
Act['pro-settings'] = () => {
  const S = Pro.cfg(); const sw = (id, on, title, sub) => `<div class="switch"><div class="t"><b>${h(title)}</b><span class="sub">${h(sub)}</span></div><button class="toggle ${on ? 'on' : ''}" id="${id}" role="switch" aria-checked="${!!on}" aria-label="${h(title)}"></button></div>`;
  UI.sheet(t('proSet'), `${sw('prBrief', S.brief, t('proBrief'), t('proBriefSub'))}
    <div class="field"><label for="prTime">${t('proTime')}</label><input class="input" id="prTime" type="time" value="${h(S.briefTime)}"></div>
    ${sw('prNow', S.nowCard, t('proNow'), t('proNowSub'))}${sw('prSpeak', S.speakOut, t('proSpeak'), t('proSpeakSub'))}
    <button class="btn block" data-act="brief-listen" style="margin-top:12px">${ICON.speak}<span>${t('proTry')}</span></button>
    <p class="privacy" style="margin-top:12px">${h(t('proNote'))}</p>`,
    [{ label: t('cancel') }, { label: t('save'), cls: 'primary', onClick: () => { S.brief = $('#prBrief').classList.contains('on'); S.nowCard = $('#prNow').classList.contains('on'); S.speakOut = $('#prSpeak').classList.contains('on'); if (isTime($('#prTime').value)) S.briefTime = $('#prTime').value; State.save(); if (!S.nowCard) Pro.hide(); UI.render(); UI.toast(t('saved')); } }]);
  ['prBrief', 'prNow', 'prSpeak'].forEach(id => $(`#${id}`).addEventListener('click', e => { const b = e.currentTarget; b.classList.toggle('on'); b.setAttribute('aria-checked', b.classList.contains('on')); }));
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(() => { Pro.tick(); Pro.autoSpeak(); }, 500); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => Pro.start()); else Pro.start();
