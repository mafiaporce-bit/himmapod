/* Himmapod — missions: the agent works towards a goal, step by step.
   Give it a job ("set up the new therapy days from this letter"). It looks at the family's plan with tools,
   does the small things, asks before bigger changes, checks the results and says what is left for a person.
   The phone runs every tool on its own data; the server only asks Claude for the next step.
   Small changes happen at once (Undo is always there). Moving or stopping a reminder and changing a benefit wait
   for the person's OK. Medicine is never added, moved or stopped. Every step is logged: "What I did and why".
   Daily check-in: once a day, when Himmapod is opened, the agent checks the coming week by itself and
   suggests fixes; every change is asked first. */
Object.assign(STR.en, {
  msJob: 'Give me a task', msJobSub: 'I plan it, do the small things and ask you before big changes.',
  msLead: 'Tell me what you need done. I will look at your plan, do the small things, ask you before bigger changes, and show you what I did and why.',
  msGoalL: 'What should I take care of?', msGoalPh: 'e.g. The new therapy times start next week. Set everything up.',
  msLetterL: 'Add a letter (optional)', msExamples: 'Ideas', msEx1: 'Plan a calm visit to the mall this weekend with PoD parking.', msEx2: 'Check our week and fix any clashes.', msEx3: 'Help me renew the People of Determination card before it expires.',
  msDemo: 'Demo mission (sample letter)', msDemoGoal: 'This letter came from the therapy centre. Please set everything up for us.',
  msDemoLetter: 'Dear parent,\nFrom {start}, {name}\'s speech therapy sessions will move to every Monday and Wednesday at 4:30 pm at the Sample Therapy Centre, Al Reem Island, Abu Dhabi. The old session days end this week.\nPlease bring {name}\'s People of Determination card to the first new session.\nKind regards,\nSample Therapy Centre (demo)',
  msHow: 'How I work', msHow1: 'I look at your plan first.', msHow2: 'I do small things straight away (you can undo).', msHow3: 'I ask you before moving or stopping anything.', msHow4: 'I never touch medicine, pay, book or send messages.',
  msStart: 'Start', msNeedGoal: 'Tell me the job first.', msBusy: 'I am still on another task. Finish or stop it first.',
  msTitle: 'Task', msCheckinT: 'Daily check-in', msGoal: 'The task', msWithLetter: 'with the letter "{title}"',
  msWorking: 'Working on it… step {n}', msWaiting: 'Waiting for your OK', msDoneS: 'Done', msStopped: 'Stopped', msError: 'Something went wrong',
  msLogT: 'What I did and why', msNoSteps: 'Starting…',
  msAskT: 'Can I do this?', msYes: 'Yes, do it', msNo: 'No',
  msTodoT: 'Only you can do these', msDraftsT: 'Messages for you to send (not sent)',
  msStop: 'Stop', msUndo: 'Undo everything from this task', msUndone: 'Everything from this job was undone.', msListen: 'Listen', msAgain: 'Ask more about this',
  msFail: 'I could not finish this task. Please try again.', msNeedAgent: 'Tasks need my AI and the internet. Please try again soon.',
  msRecent: 'Recent tasks', msOpen: 'Open',
  msLook_get_schedule: 'Looked at the plan for the next {n} days', msLook_find_free_time: 'Looked for free times on {date}', msLook_get_benefits: 'Checked the cards and benefits',
  msLook_search_places: 'Searched the map for “{q}”', msLook_check_parking_map: 'Checked the shared parking map for “{q}”', msLook_open_guide: 'Opened the guide: {q}',
  msDo_add: 'Added reminder: {title} · {when}', msDo_move: 'Moved {title}: {from} → {to}', msDo_stop: 'Stopped the regular reminder: {title} ({when})', msDo_benefit: 'Updated {title}: {what}', msDo_place: 'Saved place: {name}', msDo_draft: 'Wrote a message for {to}',
  msAsk_move: 'Move {title} from {from} to {to}', msAsk_stop: 'Stop the regular reminder {title} ({when})', msAsk_benefit: 'Update {title}: {what}', msAsk_add: 'Add reminder: {title} · {when}', msAsk_place: 'Save place: {name}',
  msNoSaid: 'You said no: {what}', msRefused: 'Not done: {what}', msNoMed: 'I never change medicine.', msTooMany: 'Too many changes for one job.', msNotFound: 'That item was not found.', msStopNote: 'You stopped this job.',
  msEvery: 'every {days}', msCheckRun: 'Himmapod is checking your week…', msCheckDone: 'Himmapod checked your week', msCheckSee: 'See what I did', msCheckWait: 'Himmapod suggests a change', msCheckHide: 'Hide until tomorrow',
  msCheckSet: 'Daily check-in', msCheckSetSub: 'Once a day the agent checks your coming week and suggests fixes. It asks before changing anything.',
  msWaitBanner: 'Himmapod needs your OK for a job', msAgainOn: 'I will look at this again on {date}.',
});
Object.assign(STR.ar, {
  msJob: 'أعطِ همّة مهمة', msJobSub: 'أخطط لها، أنجز الأمور الصغيرة، وأسألك قبل التغييرات الكبيرة.',
  msLead: 'أخبرني بما تريد إنجازه. سأنظر في خطتك، وأنجز الأمور الصغيرة، وأسألك قبل التغييرات الأكبر، وأريك ما فعلته ولماذا.',
  msGoalL: 'ما الذي تريدني أن أتولاه؟', msGoalPh: 'مثال: مواعيد العلاج الجديدة تبدأ الأسبوع القادم. جهّز كل شيء.',
  msLetterL: 'أضف رسالة (اختياري)', msExamples: 'أفكار', msEx1: 'خطط لزيارة هادئة للمول في عطلة نهاية الأسبوع مع مواقف أصحاب الهمم.', msEx2: 'راجع أسبوعنا وأصلح أي تعارض.', msEx3: 'ساعدني في تجديد بطاقة أصحاب الهمم قبل انتهائها.',
  msDemo: 'مهمة تجريبية (رسالة عينة)', msDemoGoal: 'وصلت هذه الرسالة من مركز العلاج. يرجى تجهيز كل شيء لنا.',
  msDemoLetter: 'عزيزتي ولية الأمر،\nابتداءً من {start}، ستنتقل جلسات النطق لـ{name} إلى كل يوم اثنين وأربعاء الساعة 4:30 مساءً في مركز العلاج التجريبي، جزيرة الريم، أبوظبي. تنتهي أيام الجلسات القديمة هذا الأسبوع.\nيرجى إحضار بطاقة أصحاب الهمم الخاصة بـ{name} إلى أول جلسة جديدة.\nمع التحية،\nمركز العلاج التجريبي (عينة)',
  msHow: 'كيف أعمل', msHow1: 'أنظر في خطتك أولاً.', msHow2: 'أنجز الأمور الصغيرة فوراً (يمكنك التراجع).', msHow3: 'أسألك قبل نقل أو إيقاف أي شيء.', msHow4: 'لا ألمس الأدوية أبداً، ولا أدفع ولا أحجز ولا أرسل رسائل.',
  msStart: 'ابدأ', msNeedGoal: 'أخبرني بالمهمة أولاً.', msBusy: 'ما زلت أعمل على مهمة أخرى. أنهِها أو أوقفها أولاً.',
  msTitle: 'مهمة', msCheckinT: 'المراجعة اليومية', msGoal: 'المهمة', msWithLetter: 'مع الرسالة "{title}"',
  msWorking: 'أعمل عليها… الخطوة {n}', msWaiting: 'بانتظار موافقتك', msDoneS: 'تم', msStopped: 'متوقفة', msError: 'حدث خطأ',
  msLogT: 'ما فعلته ولماذا', msNoSteps: 'أبدأ الآن…',
  msAskT: 'هل أفعل هذا؟', msYes: 'نعم، افعل', msNo: 'لا',
  msTodoT: 'أمور تقوم بها أنت فقط', msDraftsT: 'رسائل لترسلها أنت (لم تُرسل)',
  msStop: 'أوقف', msUndo: 'تراجع عن كل ما فعلته هذه المهمة', msUndone: 'تم التراجع عن كل ما فعلته هذه المهمة.', msListen: 'استمع', msAgain: 'اسأل المزيد عن هذا',
  msFail: 'لم أستطع إكمال هذه المهمة. حاول مرة أخرى.', msNeedAgent: 'المهام تحتاج إلى الذكاء الاصطناعي والإنترنت. حاول بعد قليل.',
  msRecent: 'مهام حديثة', msOpen: 'افتح',
  msLook_get_schedule: 'نظرت في الخطة للأيام الـ{n} القادمة', msLook_find_free_time: 'بحثت عن أوقات فارغة يوم {date}', msLook_get_benefits: 'راجعت البطاقات والمزايا',
  msLook_search_places: 'بحثت في الخريطة عن «{q}»', msLook_check_parking_map: 'راجعت خريطة المواقف المشتركة عن «{q}»', msLook_open_guide: 'فتحت الدليل: {q}',
  msDo_add: 'أضفت تذكيراً: {title} · {when}', msDo_move: 'نقلت {title}: {from} ← {to}', msDo_stop: 'أوقفت التذكير المتكرر: {title} ({when})', msDo_benefit: 'حدّثت {title}: {what}', msDo_place: 'حفظت المكان: {name}', msDo_draft: 'كتبت رسالة إلى {to}',
  msAsk_move: 'نقل {title} من {from} إلى {to}', msAsk_stop: 'إيقاف التذكير المتكرر {title} ({when})', msAsk_benefit: 'تحديث {title}: {what}', msAsk_add: 'إضافة تذكير: {title} · {when}', msAsk_place: 'حفظ المكان: {name}',
  msNoSaid: 'قلت لا: {what}', msRefused: 'لم يتم: {what}', msNoMed: 'لا أغيّر الأدوية أبداً.', msTooMany: 'تغييرات كثيرة لمهمة واحدة.', msNotFound: 'لم أجد هذا العنصر.', msStopNote: 'أوقفت هذه المهمة.',
  msEvery: 'كل {days}', msCheckRun: 'همّة يراجع أسبوعك…', msCheckDone: 'راجع همّة أسبوعك', msCheckSee: 'اعرض ما فعلته', msCheckWait: 'همّة يقترح تغييراً', msCheckHide: 'إخفاء حتى الغد',
  msCheckSet: 'المراجعة اليومية', msCheckSetSub: 'مرة في اليوم يراجع المساعد أسبوعك القادم ويقترح حلولاً. يسأل قبل أي تغيير.',
  msWaitBanner: 'همّة يحتاج موافقتك على مهمة', msAgainOn: 'سأراجع هذا مرة أخرى يوم {date}.',
});

const Mission = {
  MAX_ROUNDS: 8, MAX_CHANGES: 12,
  LOOK: ['get_schedule', 'find_free_time', 'get_benefits', 'search_places', 'check_parking_map', 'open_guide'],
  WRITE: ['add_reminder', 'move_reminder', 'stop_reminder', 'set_benefit', 'save_place', 'draft_message'],
  ALWAYS_ASK: ['move_reminder', 'stop_reminder', 'set_benefit'],
  loops: {},   // id -> true while the loop runs on this phone
  list() { const st = State.get(); if (!Array.isArray(st.missions)) st.missions = []; return st.missions; },
  get(id) { return this.list().find(m => m.id === id) || null; },
  active() { return this.list().find(m => m.mode === 'goal' && (m.status === 'running' || m.status === 'waiting')) || null; },
  todayCheckin() { const tk = todayKey(); return this.list().slice().reverse().find(m => m.mode === 'checkin' && m.day === tk) || null; },
  save() { const L2 = this.list(); if (L2.length > 12) L2.splice(0, L2.length - 12); State.save(); },
  title(m) { return m.mode === 'checkin' ? t('msCheckinT') : P2.str(String(m.ask || m.goal).split('\n')[0], 70); },

  /* ---------- names and times, said the way the family says them ---------- */
  safe(r) { return r.kind === 'medicine' ? 'Medicine' : r.title; },   // what the AI may see
  when(date, time) { return `${fmtDate(date, { abs: true })} · ${fmtTime(time)}`; },
  rwhen(r) { const mv = State.get().moves[`${r.id}|${r.date}`]; return r.once ? this.when((mv || r).date, (mv || r).time) : `${t('msEvery', { days: (r.days || []).map(d => t('days')[d]).join(' ') })} · ${fmtTime(r.time)}`; },
  occAt(occ) { const o = Actions.occ(occ); if (!o) return null; const st = State.get(); const date = (st.moves[o.occ] || {}).date || String(occ).split('|')[1]; return { ...o, date }; },
  benefitWhat(inp) { return [inp.status && ['todo', 'applied', 'active', 'na'].includes(inp.status) ? t('st_' + inp.status) : '', isKey(inp.expiry) ? `${t('expiry')}: ${fmtDate(inp.expiry, { abs: true, year: true })}` : ''].filter(Boolean).join(' · ') || '—'; },
  benefitOf(inp) { const st = State.get(); const title = P2.str(inp.title, 80); return (BENEFIT_KEYS.includes(inp.key) && st.benefits.find(x => x.key === inp.key)) || (title && st.benefits.find(x => Benefits.title(x).toLowerCase() === title.toLowerCase())) || null; },
  addWhen(inp) { const days = P2.arr(inp.days).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6); const time = P2.time(inp.time) || (inp.kind === 'renewal' ? '09:00' : ''); return days.length ? `${t('msEvery', { days: [...new Set(days)].sort().map(d => t('days')[d]).join(' ') })} · ${fmtTime(time)}` : isKey(inp.date) ? this.when(inp.date, time) : fmtTime(time); },
  /** a short line for the approval card */
  ask(cl) {
    const i = cl.input || {};
    if (cl.name === 'move_reminder') { const o = this.occAt(i.occ); return o ? t('msAsk_move', { title: o.r.title, from: this.when(o.date, o.time), to: this.when(i.date, P2.time(i.time) || o.time) }) : t('msNotFound'); }
    if (cl.name === 'stop_reminder') { const o = this.occAt(i.occ); return o ? t('msAsk_stop', { title: o.r.title, when: this.rwhen(o.r) }) : t('msNotFound'); }
    if (cl.name === 'set_benefit') { const b = this.benefitOf(i); return t('msAsk_benefit', { title: b ? Benefits.title(b) : P2.str(i.title, 80), what: this.benefitWhat(i) }); }
    if (cl.name === 'add_reminder') return t('msAsk_add', { title: P2.str(i.title, 90), when: this.addWhen(i) });
    if (cl.name === 'save_place') return t('msAsk_place', { name: P2.str(i.name, 80) });
    return cl.name;
  },
  /** a stop that the person already agreed to, by name, when the letter was read (Task.accept) is not asked twice */
  needsOk(m, name, cl) { if (name === 'stop_reminder' && m.mode === 'goal' && P2.arr(m.okStop).includes(String(cl?.input?.occ || '').split('|')[0]) && m.okSig === this.sig(this.occAt(cl.input.occ)?.r)) return false; return this.ALWAYS_ASK.includes(name) || (m.mode === 'checkin' && name !== 'draft_message' && this.WRITE.includes(name)); },
  /** what a person saw of a regular reminder when they agreed to stop it */
  sig(r) { return r ? JSON.stringify([r.title, r.kind, r.time, (r.days || []).join(), r.until || '']) : ''; },
  /** what the question of the agent is about, as it is now. A yes counts only while this stays the same. */
  seal(cl) { const i = cl.input || {}; if (cl.name === 'set_benefit') { const b = this.benefitOf(i); return b ? JSON.stringify([b.id, Benefits.title(b), b.status, b.expiry || '']) : '-'; } const o = ['move_reminder', 'stop_reminder'].includes(cl.name) && this.occAt(i.occ); return o ? Actions.seal(o) : '-'; },
  /** x = the same step in short, for the live steps on the Ask page: { n: tool, title, when, to } */
  log(m, k, text, why, x) { m.log.push({ k, text: P2.str(text, 300), why: P2.str(why, 200), ...(x ? { x } : {}) }); if (m.log.length > 60) m.log.splice(0, m.log.length - 60); },

  /** what the AI gets with every step: the small context, no phone numbers, no medical card, no medicine names */
  context(m) {
    const st = State.get(); const c = Agent.context('lite');
    c.contacts = st.contacts.slice(0, 8).map(x => ({ name: P2.str(x.name, 60).split(/\s+/)[0].slice(0, 30), relation: x.relation || undefined }));
    if (m.mode === 'checkin') c.open_todos = this.list().filter(x => x.final && x.id !== m.id).flatMap(x => x.final.todo.filter(td => !td.done).map(td => ({ todo: td.text, check_again: x.final.check_again || undefined }))).slice(0, 8);
    return c;
  },

  /* ---------- the tools, run on this phone ---------- */
  async exec(m, cl) {
    const st = State.get(); const inp = cl.input || {}; const why = P2.str(inp.why, 200); const R = (o) => JSON.stringify(o).slice(0, 3800);
    const isWrite = this.WRITE.includes(cl.name);
    if (isWrite && cl.name !== 'draft_message' && m.changes >= this.MAX_CHANGES) { this.log(m, 'no', t('msRefused', { what: this.ask(cl) }), t('msTooMany')); return R({ done: false, reason: 'Too many changes in one mission. Stop here and finish.' }); }
    // things that can never be done are refused before anyone is asked
    if (cl.name === 'move_reminder' || cl.name === 'stop_reminder') {
      const o = this.occAt(inp.occ); if (!o) { this.log(m, 'no', t('msNotFound'), why); return R({ done: false, reason: 'Unknown occ id. Call get_schedule.' }); }
      if (Actions.med(o.r)) { this.log(m, 'no', t('msRefused', { what: t('kind_medicine') }), t('msNoMed')); return R({ done: false, reason: 'Medicine is never moved or stopped by the agent.' }); }
    }
    if (cl.name === 'add_reminder' && !P2.time(inp.time) && inp.kind !== 'renewal') { this.log(m, 'no', t('msRefused', { what: P2.str(inp.title, 90) }), t('aNoTime')); return R({ done: false, reason: 'No time given (HH:MM). Never guess one: if it is not known, put it in family_todo.' }); }
    if (cl.name === 'add_reminder' && Actions.isMed(inp.title, inp.kind, `${inp.notes || ''} . ${inp.who || ''}`)) { this.log(m, 'no', t('msRefused', { what: P2.str(inp.title, 90) }), t('sfNoMedAdd')); return R({ done: false, reason: 'Medicine reminders are never added by the agent. Put it in family_todo.' }); }
    if (isWrite && this.needsOk(m, cl.name, cl)) {
      if (cl.answer == null) { cl.seal = this.seal(cl); return { wait: true }; }
      if (cl.answer === 'yes' && cl.seal !== this.seal(cl)) { cl.answer = null; cl.seal = this.seal(cl); cl.again = (cl.again || 0) + 1; return { wait: true }; }   // changed since it was asked: ask again
      if (cl.answer === 'no') { this.log(m, 'no', t('msNoSaid', { what: this.ask(cl) }), why); return R({ done: false, reason: 'The person said no. Do not do this again; leave it or suggest another way in family_todo.' }); }
    }
    switch (cl.name) {
      case 'get_schedule': {
        const n = Math.max(1, Math.min(14, parseInt(inp.days, 10) || 7)); const tk = todayKey(); const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']; const items = [];
        for (let d = -2; d < n && items.length < 60; d++) { const k = addDays(tk, d); Sched.on(k).forEach(o => { const missed = Sched.isMissed(o); if (d < 0 && !missed) return; items.push({ occ: o.occ, date: k, day: DAYS[parseKey(k).getDay()], time: o.time, title: this.safe(o.r), kind: o.r.kind, who: o.r.who || undefined, repeat: o.r.once ? 'once' : 'weekly ' + (o.r.days || []).map(x => DAYS[x].slice(0, 3)).join(','), status: o.status || (missed ? 'missed' : 'due'), moved: o.moved || undefined }); }); }
        this.log(m, 'look', t('msLook_get_schedule', { n }), why, { n: 'get_schedule' });
        // the answer has a size limit: a long plan must arrive whole or say that it is cut, never in half
        const out = { today: tk, items }; const big = () => JSON.stringify(out).length > 3750;
        if (big()) { out.items = items.filter(x => x.kind !== 'medicine' || x.date === tk); out.note = 'Medicine repeats and is shown for today only.'; }
        while (big()) { out.items.pop(); out.cut_after = out.items[out.items.length - 1].date; }
        return R(out);
      }
      case 'find_free_time': {
        const date = isKey(inp.date) ? inp.date : ''; if (!date || date < todayKey()) return R({ error: 'Give a date from today on, as YYYY-MM-DD.' });
        const e0 = toMin(P2.time(inp.earliest) || '08:00'), e1 = toMin(P2.time(inp.latest) || '20:00'); const busy = Sched.on(date).filter(o => o.status !== 'skipped'); const bm = busy.map(o => toMin(o.time) ?? 0); const free = [];
        for (let x = e0; x <= e1; x += 30) { if (date === todayKey() && x < nowMin() + 30) continue; if (bm.every(b => Math.abs(b - x) >= 60)) free.push(`${pad(Math.floor(x / 60))}:${pad(x % 60)}`); }
        const pick = free.length > 8 ? free.filter((_, i) => i % Math.ceil(free.length / 8) === 0) : free;
        this.log(m, 'look', t('msLook_find_free_time', { date: fmtDate(date, { abs: true }) }), why, { n: 'find_free_time' });
        return R({ date, busy: busy.map(o => ({ time: o.time, title: this.safe(o.r), kind: o.r.kind, who: o.r.who || undefined })), free: pick });
      }
      case 'get_benefits': {
        const tk = todayKey(); this.log(m, 'look', t('msLook_get_benefits'), why, { n: 'get_benefits' });
        return R({ benefits: st.benefits.map(b => ({ key: b.key || undefined, title: b.key ? STR.en['b_' + b.key] : b.title, status: b.status, expiry: endOf(b) || undefined, days_left: endOf(b) ? Math.round((parseKey(b.expiry) - parseKey(tk)) / 864e5) : undefined })), renewal_reminders: st.reminders.filter(r => r.active !== false && r.kind === 'renewal').map(r => { const occ = `${r.id}|${r.date}`; return { title: r.title, date: (st.moves[occ] || r).date || undefined, status: st.status[occ] }; }) });
      }
      case 'search_places': {
        const q = P2.str(inp.query, 120); if (!q) return R({ error: 'Empty query' }); if (!st.settings.aiConsent) return R({ error: 'The AI is switched off.' }); this.log(m, 'look', t('msLook_search_places', { q }), why, { n: 'search_places' });
        try { const r = await Agent.call({ task: 'places', query: q, context: { lang: L() } }, 30000); const places = P2.arr(r.places).slice(0, 4).map(Places.clean).filter(p => p.name); m.spots = [...P2.arr(m.spots), ...places.map(p => ({ name: p.name, address: P2.str(p.address, 120), lat: p.lat, lng: p.lng, pod: p.pod, entrance: p.entrance }))].slice(-8); return R({ places: places.map(p => ({ name: p.name, address: p.address, pod_parking: p.pod, step_free_entrance: p.entrance, accessible_toilet: p.toilet, note: p.note || undefined, source: p.source })), note: places.length ? 'Map data. Tell the family to confirm on arrival.' : 'Nothing found.' }); }
        catch (e) { return R({ error: 'Place search is not available right now.' }); }
      }
      case 'check_parking_map': {
        const q = P2.str(inp.name, 80); const em = EMIRATES.includes(st.person.emirate) ? st.person.emirate : 'Abu Dhabi'; this.log(m, 'look', t('msLook_check_parking_map', { q }), why, { n: 'check_parking_map' });
        try {
          const c = this.mapCache; let places; if (c && c.em === em && Date.now() - c.at < 300000) places = c.places; else { const j = await CMap.call('GET', null, em); places = P2.arr(j.places); this.mapCache = { em, at: Date.now(), places }; }
          const norm = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); const nq = norm(q);
          const hits = places.filter(p => { const nn = norm(p.name); return nq && (nn.includes(nq) || nq.includes(nn) || Know.named(q, p.name) || Know.named(p.name, q)); }).slice(0, 3);
          return R({ emirate: em, found: hits.map(p => ({ name: p.name, area: p.area || undefined, families: p.n, pod_parking: CMap.verdict(p, 'pod'), step_free_entrance: CMap.verdict(p, 'entrance'), lift: CMap.verdict(p, 'lift'), accessible_toilet: CMap.verdict(p, 'toilet'), pod_bays: p.where || undefined, disputed: P2.arr(p.disputed).length ? p.disputed : undefined })), note: hits.length ? 'Reported by families; can change. Confirm on arrival. Use it only when name and area are the place that is meant.' : 'No family has checked this place on the shared map yet.' });
        } catch (e) { return R({ error: 'The shared map is not reachable right now.' }); }
      }
      case 'open_guide': {
        const g = typeof Guide !== 'undefined' && BENEFIT_KEYS.includes(inp.topic) ? Guide.build(inp.topic) : null; this.log(m, 'look', t('msLook_open_guide', { q: g ? g.title : P2.str(inp.topic, 40) }), why, { n: 'open_guide' });
        if (!g) return R({ note: 'No checked guide for this in the family\'s emirate. Tell them to confirm with the authority.' });
        return R({ title: g.title, who: g.who, documents: g.docs, steps: g.steps.map(s => ({ text: s.text, official_link: s.link ? s.link.url : undefined })), note: g.note || undefined });
      }
      case 'add_reminder': {
        const out = Actions.apply([{ type: 'add_reminder', title: inp.title, kind: inp.kind, time: inp.time, date: inp.date, days: inp.days, who: inp.who, notes: inp.notes, start: isKey(inp.start) ? inp.start : m.from }]); const c = out.cards[0];   // new days begin when the letter says so
        if (c && c.ok) { m.changes++; this.log(m, 'act', t('msDo_add', { title: P2.str(inp.title, 90), when: this.addWhen(inp) }), why, { n: 'add', title: P2.str(inp.title, 60), when: this.addWhen(inp) }); return R({ done: true }); }
        this.log(m, 'no', t('msRefused', { what: c ? c.text : P2.str(inp.title, 90) }), why); return R({ done: false, reason: c ? c.text : 'Missing title, date or days.' });
      }
      case 'move_reminder': {
        const o = this.occAt(inp.occ); if (!o) { this.log(m, 'no', t('msNotFound'), why); return R({ done: false, reason: 'Unknown occ id. Call get_schedule.' }); }
        if (Actions.med(o.r)) { this.log(m, 'no', t('msRefused', { what: t('kind_medicine') }), t('msNoMed')); return R({ done: false, reason: 'Medicine is never moved by the agent.' }); }
        const from = this.when(o.date, o.time); const out = Actions.apply([{ type: 'move_reminder', occ: o.occ, date: inp.date, time: inp.time }]); const c = out.cards[0];
        if (c && c.ok) { m.changes++; this.log(m, 'act', t('msDo_move', { title: o.r.title, from, to: this.when(inp.date, P2.time(inp.time) || o.time) }), why, { n: 'move', title: P2.str(o.r.title, 60), when: this.when(inp.date, P2.time(inp.time) || o.time) }); return R({ done: true }); }
        this.log(m, 'no', t('msRefused', { what: c ? c.text : o.r.title }), why); return R({ done: false, reason: c ? c.text : 'Could not move it.' });
      }
      case 'stop_reminder': {
        const o = this.occAt(inp.occ); if (!o) { this.log(m, 'no', t('msNotFound'), why); return R({ done: false, reason: 'Unknown occ id. Call get_schedule.' }); }
        if (Actions.med(o.r)) { this.log(m, 'no', t('msRefused', { what: t('kind_medicine') }), t('msNoMed')); return R({ done: false, reason: 'Medicine is never stopped by the agent.' }); }
        const from = isKey(inp.from) ? inp.from : m.from; if (from && from > todayKey()) o.r.until = from; else o.r.active = false; State.save();   // the old days go on until the new ones begin
        Notify.schedule(); m.changes++; this.log(m, 'act', t('msDo_stop', { title: o.r.title, when: this.rwhen(o.r) }), why, { n: 'stop', title: P2.str(o.r.title, 60), when: this.rwhen(o.r) }); return R({ done: true });
      }
      case 'set_benefit': {
        const b = this.benefitOf(inp); const what = this.benefitWhat(inp); const out = Actions.apply([{ type: 'set_benefit', key: inp.key, title: inp.title, status: inp.status, expiry: inp.expiry }]); const c = out.cards[0];
        if (c && c.ok) { m.changes++; this.log(m, 'act', t('msDo_benefit', { title: b ? Benefits.title(b) : P2.str(inp.title, 80), what }), why, { n: 'benefit', title: b ? Benefits.title(b) : P2.str(inp.title, 60), when: what }); return R({ done: true }); }
        if (c) this.log(m, 'no', t('msRefused', { what: c.text }), why); return R({ done: false, reason: c ? c.text : 'Give a known key or a title.' });
      }
      case 'save_place': {
        const out = Actions.apply([{ type: 'save_place', ...inp }]); const c = out.cards[0];
        if (c && c.ok) { m.changes++; this.log(m, 'act', t('msDo_place', { name: P2.str(inp.name, 80) }), why, { n: 'place', title: P2.str(inp.name, 60) }); return R({ done: true }); }
        if (c) this.log(m, 'no', t('msRefused', { what: c.text }), why); return R({ done: false, reason: c ? c.text : 'A name is needed.' });
      }
      case 'draft_message': {
        const text = P2.str(inp.text, 6000); if (!text) return R({ done: false, reason: 'Empty text' }); const to = P2.str(inp.to, 60);
        m.drafts = m.drafts || []; if (m.drafts.length < 4) m.drafts.push({ to, text }); this.log(m, 'act', t('msDo_draft', { to: to || '—' }), why, { n: 'draft', to }); return R({ done: true, note: 'Saved as a draft for the family to send. It was not sent.' });
      }
    }
    return R({ error: 'Unknown tool' });
  },

  /* ---------- the loop ---------- */
  new(mode, goal, ask) {
    const m = { id: uid(), mode, goal: P2.str(goal, 9000), ask: P2.str(ask || goal, 400), day: todayKey(), created: new Date().toISOString(), status: 'running', trail: [], cur: null, log: [], final: null, drafts: [], changes: 0, ops: [] };
    this.list().push(m); this.save(); return m;
  },
  /** one tab works on a job. A second tab waits for its turn, and then reads what the first one saved. */
  async run(id) {
    if (this.loops[id]) return; this.loops[id] = true; const L = navigator.locks;
    try { if (L && L.request) await L.request('himmapod-job-' + id, async () => { State.pull(); try { await this.work(id); } finally { State.saveNow(); } }); else await this.work(id); } finally { delete this.loops[id]; }
  },
  async work(id) {
    let m = this.get(id);
    try {
      while (m && m.status === 'running') {
        if (m.cur) {
          for (const cl of m.cur.calls) {
            if (cl.result != null) continue;
            const b4 = this.WRITE.includes(cl.name) ? Actions.snap() : ''; const r = await this.exec(m, cl); m = this.get(id); if (!m) return; if (b4) m.ops = (m.ops || []).concat(Undo.diff(b4));
            if (r && r.wait) { m.status = 'waiting'; this.save(); this.paint(id); this.notifyWait(m, cl); return; }
            cl.result = r; this.save(); this.paint(id);
            if (m.status !== 'running') return;
          }
          m.trail.push({ say: m.cur.say || '', calls: m.cur.calls.map(cl => ({ name: cl.name, input: cl.input, result: cl.result })) }); m.cur = null; this.save();
        }
        if (!State.get().settings.aiConsent) {   // switched off since the job began: the answer stays on the phone, and only a new yes lets the job go on
          const seen = !!$('#msView'); const ok = this.asked === id && await Agent.ensureConsent(); this.asked = ''; m = this.get(id); if (!m || m.status !== 'running') return;
          if (!ok) { m.status = 'stopped'; this.log(m, 'no', t('sfAiOff'), ''); if (seen && !UI.sheetOpen) setTimeout(() => { if (!UI.sheetOpen) this.open(id); }, 0); break; } if (seen && !UI.sheetOpen) this.open(id);
        }
        const res = await Agent.call({ task: 'mission', v: 2, job: m.id.replace(/\d/g, d => 'ghijklmnop'[d]), mode: m.mode, goal: m.mode === 'goal' ? m.goal : '', trail: m.trail, context: this.context(m) }, 70000);
        m = this.get(id); if (!m || m.status !== 'running') return;
        if (res.done || m.trail.length >= this.MAX_ROUNDS + 1) { await this.end(m, res.final || {}); break; }
        const calls = P2.arr(res.calls).filter(cl => cl && [...this.LOOK, ...this.WRITE].includes(cl.name) && cl.input && typeof cl.input === 'object' && !Array.isArray(cl.input)).slice(0, 6).map(cl => ({ name: cl.name, input: cl.input }));
        if (!calls.length) { await this.end(m, { message: P2.str(res.say, 1200) }); break; }
        m.cur = { say: P2.str(res.say, 600), calls }; if (m.cur.say) this.log(m, 'say', m.cur.say, ''); this.save(); this.paint(id);
      }
    } catch (e) {
      console.warn('mission failed', e); m = this.get(id);
      if (m && m.status === 'running') { m.status = 'error'; m.err = e.status === 429 ? t('aiBusy') : e.server ? P2.str(e.message, 200) : t('msFail'); if (!e.server) Agent.reset(); }
    } finally { delete this.loops[id]; this.save(); this.paint(id); m = this.get(id); if (m && m.changes && m.status !== 'running' && !(UI.sheetOpen && !$('#msView'))) UI.render(); }
  },
  /** a letter job is checked first against what the person said yes to (Task.rest) */
  async end(m, f) { if (m.want) { const b4 = Actions.snap(); try { f = { ...f, family_todo: await Task.rest(m, f) }; } catch (e) { console.warn('letter check', e); } const ops = Undo.diff(b4); if (ops.length) m.ops = (m.ops || []).concat(ops); } this.finish(m, f); },
  finish(m, f) {
    m.status = 'done'; m.cur = null;
    m.final = { message: P2.str(f.message, 1200), todo: P2.arr(f.family_todo).slice(0, m.want ? 16 : 6).map(x => ({ text: P2.str(x, 200), done: false })).filter(x => x.text), choices: P2.arr(f.choices).slice(0, 3).map(x => P2.str(x, 40)).filter(Boolean), check_again: isKey(f.check_again) && f.check_again > todayKey() ? f.check_again : '' };
    this.log(m, 'done', m.final.message || t('msDoneS'), '');
  },
  answer(id, yes) {
    const m = this.get(id); if (!m || m.status !== 'waiting' || !m.cur) return;
    const cl = m.cur.calls.find(x => x.result == null); if (!cl) return;
    cl.answer = yes ? 'yes' : 'no'; this.asked = id; m.status = 'running'; this.save(); this.paint(id); this.run(id);
  },
  stop(id) { const m = this.get(id); if (!m || !(m.status === 'running' || m.status === 'waiting')) return; m.status = 'stopped'; this.log(m, 'no', t('msStopNote'), ''); this.save(); this.paint(id); },
  /** the AI was switched off: jobs that are working stop. A job that waits for a yes or no can still be answered. */
  aiOff() { this.list().forEach(m => { if (m.status === 'running') { m.status = 'stopped'; this.log(m, 'no', t('sfAiOff'), ''); this.paint(m.id); } }); },
  canUndo(m) { const has = (x) => !!(x.ops && x.ops.length && !x.undone); if (!m || !has(m) || m.status === 'running') return false; const newest = this.list().slice().reverse().find(has); return newest && newest.id === m.id; },
  undo(id) { const m = this.get(id); if (!this.canUndo(m)) return; m.kept = Undo.revert(m.ops); m.undone = true; m.ops = []; this.save(); UI.toast(Undo.said(m.kept, 'msUndone'), m.kept.length ? 6000 : 2800); this.paint(id); if (UI.tab !== 'ask') UI.render(); },
  notifyWait(m, cl) { if (m.mode === 'goal' && !(UI.sheetOpen && $('#msView'))) UI.toast(t('msWaitBanner'), 5000, { label: t('msOpen'), fn: () => this.open(m.id) }); },

  /** start a job the person asked for */
  async start(goal, ask, more) {
    const s = await Agent.health(); if (s !== 'online') { UI.toast(s === 'code' ? t('connCode') : t('msNeedAgent'), 4500); return; }
    if (!(await Agent.ensureConsent())) { setTimeout(() => { if (UI.tab === 'ask' && !UI.sheetOpen && !document.body.classList.contains('hm-front') && !document.querySelector('#chat .msg')) Act['hm-back'](); }, 320); return; }   // "Not now": back to the first page, never an empty one
    const busy = this.active(); if (busy) { UI.toast(t('msBusy'), 4000); this.open(busy.id); return; }
    const m = this.new('goal', goal, ask); if (more) Object.assign(m, more); this.open(m.id); this.run(m.id);
  },
  /** once a day, by itself: only after the person agreed to AI use, and only with the agent online */
  async checkin(force) {
    const st = State.get(); if (!st || !st.onboarded || !st.settings.aiConsent || st.settings.checkin === false) return;
    const done = this.todayCheckin(); if (!force && (navigator.webdriver || new Date().getHours() < 6 || (done && done.status !== 'error'))) return;   // once a day (tried again if it failed); test browsers start it themselves
    if (Object.keys(this.loops).length || (await Agent.health()) !== 'online') return;
    const m = this.new('checkin', '', t('msCheckinT')); this.paint(m.id); this.run(m.id);
  },
  /** a job that was running when the app closed carries on (if it is recent), otherwise it is marked stopped */
  resume() {
    this.list().forEach(m => { if (m.status !== 'running' || this.loops[m.id]) return; if (Date.now() - Date.parse(m.created) < 3600e3 && Agent.status === 'online' && State.get().settings.aiConsent) this.run(m.id); else { m.status = 'stopped'; this.save(); } });
  },

  /* ---------- screens ---------- */
  statusHTML(m) {
    if (m.status === 'running') return `<div class="msstat run" role="status"><span class="spin"></span><span>${h(t('msWorking', { n: m.trail.length + 1 }))}</span></div>`;
    if (m.status === 'waiting') return `<div class="msstat wait" role="status">${ICON.info}<span>${h(t('msWaiting'))}</span></div>`;
    if (m.undone) return `<div class="msstat" role="status">↺ <span>${h(Undo.said(m.kept, 'msUndone'))}</span></div>`;
    if (m.status === 'done') return `<div class="msstat ok" role="status">${ICON.check}<span>${h(t('msDoneS'))}</span></div>`;
    if (m.status === 'error') return `<div class="msstat err" role="status">${ICON.warn}<span>${h(m.err || t('msError'))}</span></div>`;
    return `<div class="msstat" role="status">${ICON.stop || ''}<span>${h(t('msStopped'))}</span></div>`;
  },
  askHTML(m) {
    if (m.status !== 'waiting' || !m.cur) return ''; const cl = m.cur.calls.find(x => x.result == null); if (!cl) return '';
    const why = P2.str(cl.input && cl.input.why, 200);
    return `<div class="msask" role="group" aria-label="${h(t('msAskT'))}">${cl.again ? `<p class="why">${h(t('sfAgain'))}</p>` : ''}<b>${h(t('msAskT'))}</b><p dir="auto">${h(this.ask(cl))}</p>${why ? `<p class="why" dir="auto">${h(why)}</p>` : ''}<div class="acts"><button class="btn primary" data-act="ms-yes" data-id="${h(m.id)}">${ICON.check}<span>${h(t('msYes'))}</span></button><button class="btn" data-act="ms-no" data-id="${h(m.id)}">${h(t('msNo'))}</button></div></div>`;
  },
  ICONS: { look: '🔍', act: '✅', no: '⛔', done: '🏁', say: '💭' },
  viewHTML(m) {
    if (!m) return `<div id="msView"></div>`;
    const st = State.get(); const goal = m.mode === 'checkin' ? t('msCheckSetSub') : m.ask;
    const log = m.log.length ? `<ol class="mslog">${m.log.map(e => `<li class="k-${e.k}"><span class="mi" aria-hidden="true">${this.ICONS[e.k] || '•'}</span><span class="mt"><b dir="auto">${h(e.text)}</b>${e.why ? `<span class="why" dir="auto">${h(e.why)}</span>` : ''}</span></li>`).join('')}</ol>` : `<p class="small">${h(t('msNoSteps'))}</p>`;
    const f = m.final;
    const todo = f && f.todo.length ? `<div class="sect"><h2>${h(t('msTodoT'))}</h2></div><div class="steps">${f.todo.map((x, j) => `<button class="step ${x.done ? 'done' : ''}" role="checkbox" aria-checked="${!!x.done}" data-act="ms-todo" data-id="${h(m.id)}" data-j="${j}"><i class="box">✓</i><span dir="auto">${h(x.text)}</span></button>`).join('')}</div>` : '';
    const drafts = (m.drafts || []).length ? `<div class="sect"><h2>${h(t('msDraftsT'))}</h2></div>${m.drafts.map((d, j) => Draft.html(d, { attr: `data-id="${h(m.id)}" data-j="${j}"`, copy: 'ms-copy' })).join('')}` : '';
    const acts = [];
    if (m.status === 'running' || m.status === 'waiting') acts.push(`<button class="btn sm" data-act="ms-stop" data-id="${h(m.id)}">${h(t('msStop'))}</button>`);
    if (f && f.message) acts.push(`<button class="btn sm" data-act="ms-speak" data-id="${h(m.id)}">${ICON.speak}<span>${h(t('msListen'))}</span></button>`);
    if (this.canUndo(m)) acts.push(`<button class="btn sm" data-act="ms-undo" data-id="${h(m.id)}">↺ ${h(t('msUndo'))}</button>`);
    return `<div id="msView" data-id="${h(m.id)}">
      <div class="msgoal"><span class="lbl">${h(m.mode === 'checkin' ? t('msCheckinT') : t('msGoal'))}</span><p dir="auto">${h(goal)}</p></div>
      ${this.statusHTML(m)}${this.askHTML(m)}
      ${f && f.message ? `<div class="msdone" dir="auto">${h(f.message)}${f.check_again ? `<span class="small">${h(t('msAgainOn', { date: fmtDate(f.check_again, { abs: true, year: f.check_again.slice(0, 4) !== todayKey().slice(0, 4) }) }))}</span>` : ''}</div>` : ''}
      ${f && f.choices.length ? `<div class="choices">${f.choices.map(c => `<button class="choice" data-act="ms-choice" data-text="${h(c)}" dir="auto">${h(c)}</button>`).join('')}</div>` : ''}
      ${todo}${drafts}
      <div class="sect"><h2>${h(t('msLogT'))}</h2></div>${log}
      ${acts.length ? `<div class="acts msacts">${acts.join('')}</div>` : ''}</div>`;
  },
  open(id) { const m = this.get(id); if (!m) return; UI.sheet(m.mode === 'checkin' ? t('msCheckinT') : t('msTitle'), this.viewHTML(m), []); },
  paint(id) {
    const v = $('#msView'); if (v && UI.sheetOpen && v.dataset.id === id) { const sb = $('#sheetBody'); const top = sb.scrollTop; v.outerHTML = this.viewHTML(this.get(id)); sb.scrollTop = top; }
    const strip = $('#msStrip'); if (strip) strip.outerHTML = this.stripHTML();
    const tc = $('#msToday'); if (tc) tc.outerHTML = this.todayHTML();
  },
  /** in Talk: start a job, and the last few jobs */
  stripHTML() {
    const recent = this.list().filter(m => m.mode === 'goal').slice(-3).reverse();
    const label = (m) => m.status === 'running' ? t('msWorking', { n: m.trail.length + 1 }) : m.status === 'waiting' ? t('msWaiting') : m.status === 'done' ? t('msDoneS') : m.status === 'error' ? t('msError') : t('msStopped');
    return `<div id="msStrip" class="msstrip"><button class="msbtn" data-act="ms-new"><span class="ic" aria-hidden="true">✨</span><span class="tx"><b>${h(t('msJob'))}</b><span>${h(t('msJobSub'))}</span></span></button>${recent.length ? `<div class="msrecent" role="list" aria-label="${h(t('msRecent'))}">${recent.map(m => `<button class="msrow s-${m.status}" role="listitem" data-act="ms-open" data-id="${h(m.id)}"><b dir="auto">${h(this.title(m))}</b><span class="tag ${m.status === 'done' ? 'active' : m.status === 'waiting' ? 'applied' : m.status === 'error' ? 'missed' : ''}">${h(label(m))}</span></button>`).join('')}</div>` : ''}</div>`;
  },
  /** on Today: the daily check-in, and any job waiting for an OK */
  todayHTML() {
    const st = State.get(); const tk = todayKey(); const wait = this.active(); let x = '';
    if (wait && wait.status === 'waiting') x += `<button class="alert warn mswait" data-act="ms-open" data-id="${h(wait.id)}">${ICON.info}<div><b>${h(t('msWaitBanner'))}</b><div class="small" dir="auto">${h(this.title(wait))}</div></div></button>`;
    const c = this.todayCheckin(); if (c && st.checkinHide !== tk) {
      if (c.status === 'running') x += `<div class="card mscheck" role="status"><div class="row"><span class="spin"></span><b>${h(t('msCheckRun'))}</b></div></div>`;
      else if (c.status === 'waiting') x += `<div class="card mscheck"><b>✨ ${h(t('msCheckWait'))}</b>${this.askHTML(c)}<button class="link" data-act="ms-open" data-id="${h(c.id)}">${h(t('msCheckSee'))}</button></div>`;
      else if (c.status === 'done' && c.final) x += `<div class="card mscheck"><div class="mshead"><b>✨ ${h(t('msCheckDone'))}</b><button class="iconbtn sm" data-act="ms-hide" aria-label="${h(t('msCheckHide'))}">✕</button></div><p dir="auto">${h(c.final.message)}</p><button class="link" data-act="ms-open" data-id="${h(c.id)}">${h(t('msCheckSee'))}</button></div>`;
    }
    return `<div id="msToday">${x}</div>`;
  },
  /** the "give me a job" sheet */
  newSheet() {
    const st = State.get(); const docs = st.docs.slice(-3).reverse(); let pick = '';
    UI.sheet(t('msJob'), `<p class="muted">${h(t('msLead'))}</p>
      <div class="field" style="margin-top:12px"><label for="msGoal">${h(t('msGoalL'))}</label><textarea class="input" id="msGoal" dir="auto" maxlength="600" rows="3" placeholder="${h(t('msGoalPh'))}"></textarea></div>
      ${docs.length ? `<span class="lbl">${h(t('msLetterL'))}</span><div class="chips" id="msDocs" style="margin-bottom:12px">${docs.map(d => `<button class="chip" data-d="${h(d.id)}" aria-pressed="false" dir="auto">📄 ${h(P2.str(d.title, 40))}</button>`).join('')}</div>` : ''}
      <span class="lbl">${h(t('msExamples'))}</span><div class="chips" id="msEx" style="margin-bottom:12px">${['msEx1', 'msEx2', 'msEx3'].map(k => `<button class="chip" data-text="${h(t(k))}" dir="auto">${h(t(k))}</button>`).join('')}</div>
      ${st.meta && st.meta.demo ? `<button class="btn block" id="msDemoBtn">🎬 <span>${h(t('msDemo'))}</span></button>` : ''}
      <div class="mshow"><b>${h(t('msHow'))}</b><ol><li>🔍 ${h(t('msHow1'))}</li><li>✅ ${h(t('msHow2'))}</li><li>❓ ${h(t('msHow3'))}</li><li>⛔ ${h(t('msHow4'))}</li></ol></div>`,
      [{ label: t('cancel') }, { label: t('msStart'), cls: 'primary', onClick: () => {
        const ask = $('#msGoal').value.trim(); if (ask.length < 3) { UI.toast(t('msNeedGoal')); return false; }
        const d = pick && st.docs.find(x => x.id === pick); const goal = d ? `${ask}\n\nLETTER "${P2.str(d.title, 80)}":\n${P2.str(d.text, 6000)}` : ask;
        setTimeout(() => this.start(goal, d ? `${ask} (${t('msWithLetter', { title: P2.str(d.title, 60) })})` : ask), 280);
      } }]);
    $$('#msEx .chip').forEach(b => b.addEventListener('click', () => { $('#msGoal').value = b.dataset.text; }));
    $$('#msDocs .chip').forEach(b => b.addEventListener('click', () => { pick = pick === b.dataset.d ? '' : b.dataset.d; $$('#msDocs .chip').forEach(x => { x.classList.toggle('on', x.dataset.d === pick); x.setAttribute('aria-pressed', x.dataset.d === pick); }); }));
    const demo = $('#msDemoBtn'); if (demo) demo.addEventListener('click', () => {
      const s2 = State.get(); const start = addDays(todayKey(), ((8 - new Date().getDay()) % 7) || 7);   // next Monday
      const letter = t('msDemoLetter', { start: fmtDate(start, { abs: true, year: true }), name: s2.person.name || 'Omar' });
      UI.closeSheet(); setTimeout(() => this.start(`${t('msDemoGoal')}\n\nLETTER:\n${letter}`, `${t('msDemoGoal')} (🎬)`), 280);
    });
  },
};

Act['ms-new'] = () => Mission.newSheet();
Act['ms-open'] = (el) => Mission.open(el.dataset.id);
Act['ms-yes'] = (el) => Mission.answer(el.dataset.id, true);
Act['ms-no'] = (el) => Mission.answer(el.dataset.id, false);
Act['ms-stop'] = (el) => Mission.stop(el.dataset.id);
Act['ms-undo'] = (el) => Mission.undo(el.dataset.id);
Act['ms-speak'] = (el) => { const m = Mission.get(el.dataset.id); if (m && m.final) Speech.niceToggle([m.final.message, ...m.final.todo.map(x => x.text)].join('. ')); };
Act['ms-copy'] = (el) => { const m = Mission.get(el.dataset.id); const d = m && m.drafts && m.drafts[+el.dataset.j]; if (d) P2.copy(d.text); };
Act['ms-todo'] = (el) => { const m = Mission.get(el.dataset.id); const x = m && m.final && m.final.todo[+el.dataset.j]; if (!x) return; x.done = !x.done; Mission.save(); Mission.paint(m.id); };
Act['ms-choice'] = (el) => { const text = el.dataset.text; if (!text) return; UI.closeSheet(); setTimeout(() => Chat.ask(text), 280); };
Act['ms-hide'] = () => { State.get().checkinHide = todayKey(); State.save(); Mission.paint(''); };

/* Talk: the job button above the chat */
{ const _renderAsk = UI.renderAsk; UI.renderAsk = function () { _renderAsk.apply(this, arguments); const bar = $('#chat .agentbar'); if (bar) bar.insertAdjacentHTML('afterend', Mission.stripHTML()); }; }
/* Today: the check-in card under the big buttons */
{ const _renderToday = UI.renderToday; UI.renderToday = function () { _renderToday.apply(this, arguments); const tiles = $('#s-today .tiles'); if (tiles) tiles.insertAdjacentHTML('beforebegin', Mission.todayHTML()); }; }
/* Family → AI agent: the daily check-in switch (saved at once) */
{ const _agentSettings = Act['agent-settings']; Act['agent-settings'] = function () {
  _agentSettings.apply(this, arguments); const S = State.get().settings; const anchor = $('#sheetBody .privacy'); if (!anchor) return;
  anchor.insertAdjacentHTML('beforebegin', `<div class="switch"><div class="t"><b>${h(t('msCheckSet'))}</b><span class="sub">${h(t('msCheckSetSub'))}</span></div><button class="toggle ${S.checkin !== false ? 'on' : ''}" id="agCheckin" role="switch" aria-checked="${S.checkin !== false}" aria-label="${h(t('msCheckSet'))}"></button></div>`);
  $('#agCheckin').addEventListener('click', e => { const b = e.currentTarget; const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); S.checkin = on; State.save(); });
}; }
/* start: carry on a job from before, then the daily check-in */
(() => {
  const go = () => { if (!State.get() || !State.get().onboarded) return; Agent.health().then(() => { Mission.resume(); setTimeout(() => Mission.checkin(), 2500); }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(go, 1500)); else setTimeout(go, 1500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(() => Mission.checkin(), 3000); });
})();
