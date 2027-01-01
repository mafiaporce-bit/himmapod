/* Himmapod: "I want to go by myself" (loaded last).
   One sentence ("I want to go to the clinic by myself tomorrow at 10 AM") becomes a plan that fits this person:
     before   a reminder one hour before, and what to bring        go     parking, the way, or one picture and one step
     here     a yellow card for the staff, in English and Arabic   inside Himma listens, sees, speaks, guides or calms: the helper of this person (Fit.mine)
     after    "Did you do it by yourself?" Then she asks if the family should know (Msg: she reads it back and waits for a yes)
   Nothing is saved before a yes. No AI: it works without internet. State.trips stays on this phone: not to the AI, not in family sharing.
   The visit is a normal reminder (rid). Its time is always read from there, so a visit that was moved, cancelled or deleted takes the trip with it.
   The page is Trip.el with the views plan, go, here, ask, end. It lies UNDER the helpers that it opens (z-index 35, Overlays: under).
   She never says that a way or a road is safe, and never gives medical advice. English only for now. */
Object.assign(STR.en, {
  tpT: 'My trip', tpWhere: 'Where do you want to go?', tpWhen: 'When do you want to go?', tpPast: 'That time is over. When do you want to go?', tpPlan: 'Is this plan good for you?', tpSay: 'Here is your plan for {when}. {rem}I help you at each step. Is it good?', tpSayR: 'I will remind you one hour before. ',
  tpYes: 'Yes, save my plan', tpGo1: 'Yes, let’s go', tpChange: 'Change', tpNo: 'No', tpSaved: 'Saved. When you leave, say “I’m going now”.', tpNone: 'OK. I saved nothing.', tpOpen: 'Open my trip', tpBusy: 'You have something else near this time.', tpNow: 'Now',
  tp1: 'Before', tp1a: 'I remind you at {time}.', tp1b: 'Bring your phone, Emirates ID and PoD card.', tp1c: 'Bring your phone and your cards.', tp2: 'On the way', tp2p: 'PoD parking and the map.', tp2w: 'The way on the map.', tp3s: 'A card for the staff:', tp3: 'At the desk', tp3a: 'Show this card to the staff:', tp4: 'Inside', tp5: 'After', tp5a: 'You tell me how it went. I ask you before I tell your family.',
  tpWay: 'I show you the way on the map.', tpPark: 'I look for PoD parking near it.', tpPics: 'One picture, one step.', tpAny: 'I can listen, look or speak for you.',
  tpGoing: 'I’m going now', tpHere: 'I’m here', tpDone: 'I’m done', tpOnWay: 'You are on the way', tpAt: 'You are here', tpGoS: 'Take your time. Tap “I’m here” when you arrive.', tpHereS: 'Show your card first. I stay with you.', tpBWay: 'Show me the way', tpBPark: 'Find PoD parking', tpBPics: 'Show me the steps', tpCard: 'Show my card', tpLost: 'I am lost', tpCall: 'Call someone', tpTell: 'Tell my family', tpBack: 'One step back',
  tpName: 'What is the name of the place?', tpNamePh: 'For example: the name of the clinic', tpNameB: 'Show the way', tpNear: 'near me',
  tpAsk: 'Did you do it by yourself?', tpSelf: 'By myself', tpHelp: 'With help', tpNot: 'I did not go', tpEnd: 'You did it!', tpEndH: 'Well done!', tpEndHS: 'It is good to ask for help. You went, and that counts.', tpCount: '{n} trips by yourself', tpCount1: 'Your first trip by yourself', tpOnly: 'Only this phone knows.', tpFam: 'Shall I tell your family?', tpFamY: 'Yes, write to them', tpFamN: 'No, thank you', tpNotS: 'That is okay. We can try another day.',
  tpMsgGo: 'I am going to {place} now, by myself. I have my phone with me.', tpMsgHere: 'I am at {place} now. I am okay.', tpMsgSelf: 'I did it! I went to {place} by myself today.', tpMsgHelp: 'I went to {place} today. Someone helped me, and it went well.',
  tpCancel: 'Cancel this trip', tpCancelQ: 'Cancel this trip?', tpCancelS: 'The visit and its reminder are cancelled too.', tpGone: 'The trip is cancelled.', tpPlace: 'Where', tpDate: 'Day', tpTime: 'Time', tpBad: 'Please write where, and choose a day and time that is still to come.',
  tpNext: 'Your trip', tpHow: 'How was it?', ft_trip: 'I go by myself', ft_trip_s: 'A plan and help at each step', tpVis: 'I can be wrong. Never use me to cross a road.', tpStep: 'Step {n} of 3',
});
Object.assign(Tiles.SET, { trip: ['gold', '<circle cx="12" cy="4.700" r="2"/><path d="M12 7.500v6M12 13.500 9 20M12 13.500l3 6.500M8 11l4-2.500L16 11"/>'] });

const Trip = {
  el: null, view: 'plan', id: '', naming: false,
  /** the card for the staff: one clear sentence for each need, English and Arabic. The words of the profile, no diagnosis and no name */
  CARD: {
    hearing: ['I am deaf or hard of hearing. Please look at me when you speak.', 'أنا أصم أو سمعي ضعيف. من فضلكم انظروا إليّ عندما تتكلمون.'], vision: ['I am blind or have low vision. Please tell me who you are and guide me with your voice.', 'أنا كفيف أو بصري ضعيف. من فضلكم أخبروني من أنتم وأرشدوني بصوتكم.'],
    deafblind: ['I am deaf-blind. Please come close and help me.', 'أنا أصم وكفيف. من فضلكم اقتربوا مني وساعدوني.'], speech: ['It is hard for me to speak. I use this phone to talk. Please wait for me.', 'الكلام صعب عليّ. أستخدم هذا الهاتف للتواصل. من فضلكم انتظروني.'],
    autism: ['I am autistic. Please use short, clear words and give me a little time.', 'لديّ توحد. من فضلكم استخدموا كلمات قصيرة وواضحة وامنحوني بعض الوقت.'], intellectual: ['Please use easy words. Tell me one thing at a time.', 'من فضلكم استخدموا كلمات سهلة. قولوا لي شيئاً واحداً في كل مرة.'],
    adhd: ['Please tell me one thing at a time.', 'من فضلكم قولوا لي شيئاً واحداً في كل مرة.'], reading: ['It is hard for me to read. Please read it to me.', 'القراءة صعبة عليّ. من فضلكم اقرأوا لي.'], mobility: ['I need a way without steps. Please show me the lift or the ramp.', 'أحتاج إلى طريق بدون درج. من فضلكم أرشدوني إلى المصعد أو المنحدر.'],
    emotional: ['I feel nervous here. Please be calm and give me a little time.', 'أشعر بالتوتر هنا. من فضلكم تعاملوا معي بهدوء وامنحوني بعض الوقت.'], chronic: ['I may need to sit down. Where can I sit, please?', 'قد أحتاج إلى الجلوس. أين يمكنني أن أجلس من فضلكم؟'],
    none: ['I came by myself. Please help me if I ask.', 'جئت وحدي. من فضلكم ساعدوني إذا طلبت المساعدة.'],
  },
  ORDER: ['deafblind', 'hearing', 'vision', 'speech', 'autism', 'intellectual', 'mobility', 'reading', 'adhd', 'emotional', 'chronic'],
  needs() { const N = P2.arr(State.get().person.needs); return this.ORDER.filter(n => N.includes(n)); },
  /** at most two sentences: a long card is not read */
  card(l) { const n = this.needs().slice(0, 2); return (n.length ? n : ['none']).map(k => this.CARD[k][l]).join(' '); },
  /** what helps inside: listens, sees, speaks, guides, calm. At most two */
  inside() { return Fit.mine().filter(k => ['listens', 'sees', 'speaks', 'guides', 'calm'].includes(k)).slice(0, 2); },
  wheels() { return this.needs().some(n => ['mobility', 'chronic'].includes(n)); },
  pics() { return this.needs().some(n => ['autism', 'intellectual', 'adhd'].includes(n)); },

  /* ---------- the sentence ---------- */
  MED: /\b(?:clinic|doctors?|dentist|hospital|physio(?:therapy|therapist)?|therap(?:y|ist)|eye doctor|check ?up|health cent(?:re|er)|blood test)\b/,
  KNOWN: /^(?:clinic|doctors?|dentist|hospital|physio\w*|therap(?:y|ist)|eye doctor|check ?up|health cent(?:re|er)|blood test|mall|shopping mall|school|university|college|bank|work|office|gym|pool|supermarket|grocery(?: store)?|shops?|shopping|store|park|beach|restaurant|cafe|coffee shop|cinema|library|salon|barber|haircut|pharmacy|mosque|church|post office|airport|museum|out)$/,
  ALONE: /\b(?:by myself|on my own|all alone|alone|independently|without (?:help|anyone|anybody|my (?:mom|mum|dad|mother|father|family|parents)))\b/,
  OTHER: /\b(?:scared|afraid|sad|lonely|hurts?|nervous|angry|worried|cry|crying|lost|dont|do not|cant|cannot|can not|never|not|why|how|should|eat|sleep|live|die|kill|end)\b/,
  /** → { place, date, time } with what was said, or null: not for here */
  hear(raw) {
    if (L() !== 'en' || String(raw).length > 160) return null; const s = Does.tidy(Does.norm(raw)), alone = this.ALONE.test(s), self = State.get().user.role === 'self'; if (this.OTHER.test(s)) return null;
    if (/^(?:i (?:want|would like|need|like) to |i will |let me |help me )?(?:go|going|travel|do it|do a trip|make a trip)(?: (?:out|there|somewhere|outside))? (?:by myself|on my own|alone|independently)(?: please)?$/.test(s) || /^(?:himma )?(?:i )?go by myself$/.test(s)) return {};
    const now = /\b(?:right now|now)\b/.test(s), w = PeoplePlan.when(s.replace(/\b(?:right )?now\b/g, ' ')); if (w.days || w.invalid) return null;
    const rest = w.rest.replace(this.ALONE, ' ').replace(/\b(?:please|himma|hey|hi|today|then|and)\b/g, ' ').replace(/\s+/g, ' ').trim();
    let m = /^(?:(?:can|could) you help me )?(?:i (?:want|would like|need|have|like|plan|am planning) to |i will |i am |im |ill |let me |help me |to )?(?:going|go|getting|get|travel|visiting|visit)(?= |$)(?: (?:out|over))?(?: (?:to|for|at))?(?: (?:the|a|an|my|see the|see a|see my))? ?(.*)$/.exec(rest);
    if (m && !alone) m = null;   // "I want to go to the mall" alone is a wish for a visit: that goes on as before
    if (!m) { m = /^(?:i (?:have|got|have got)|ive got|there is|my) (?:a |an |the |my )?(.+)$/.exec(rest); if (m && !(this.MED.test(m[1]) && (alone || self && w.date && (w.time || w.hour)) && m[1].split(' ').length < 6)) m = null; }
    if (!m) return null; const p = m[1].replace(/ (?:visits?|appointments?|meetings?|trip)$/, '').replace(/^(?:visits?|appointments?) (?:at|to|with) (?:the |a |my )?/, '').replace(/ (?:at|on|in|to|for|by)$/, '').trim(); if (p.length > 50 || p.split(' ').length > 7) return null;
    return { ...(p && !/^(?:there|somewhere|outside|it|visit|appointment)$/.test(p) ? { place: this.nice(p) } : {}), ...(now ? { now: true } : PeoplePlan.fields(w)) };
  },
  nice(p) { return p.replace(/\s+/g, ' ').split(' ').map((w, i) => i && /^(?:of|the|and|for|in|at|al)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ').slice(0, 60); },
  plain(p) { return this.KNOWN.test(String(p).toLowerCase()); },
  /** "the clinic", but "Yas Mall" */
  the(T) { return T.name || (this.plain(T.place) ? `the ${T.place.toLowerCase()}` : T.place); },
  title(d) { return this.MED.test(d.place.toLowerCase()) ? `${d.place} visit` : `Go to ${this.the(d)}`; },
  over(d) { return !d.now && (d.date < todayKey() || Way.left(d.date, d.time) < -5); },
  /** what is still missing: 'where', 'when', 'half' (AM or PM), 'past' or '' */
  miss(d) { return !d.place ? 'where' : d.now ? '' : d.hour ? 'half' : !d.time ? 'when' : this.over(d) ? 'past' : ''; },
  full(d) { if (d.time && !d.date) d.date = Way.left(todayKey(), d.time) >= -5 ? todayKey() : addDays(todayKey(), 1); return d; },
  when(d) { return d.now ? t('tpNow') : `${d.date === todayKey() ? t('today') : d.date === addDays(todayKey(), 1) ? t('tomorrow') : fmtDate(d.date, { abs: true })}, ${fmtTime(d.time)}`; },

  /* ---------- the talk ---------- */
  bot(o) { return { role: 'bot', local: true, text: '', ...o }; },
  live() { const m = State.get().chat.slice(-1)[0]; return m?.role === 'bot' && m.tp && !m.closed && !m.tp.id && !(m.at && Date.now() - Date.parse(m.at) > 36e5) ? m : null; },
  /** her next message: a question, or the plan */
  next(d) {
    this.full(d); const k = this.miss(d);
    if (k) {
      const where = k === 'where', fixed = !!(d.date || d.part);
      const q = where ? t('tpWhere') : k === 'past' ? t('tpPast') : !fixed ? t('tpWhen') : PeoplePlan.timeQuestion(d);
      const choices = where ? ['Clinic', 'Mall', 'School'] : fixed && k !== 'past' ? PeoplePlan.times(d) : ['Now', ...(nowMin() < 960 ? ['Today at 5 PM'] : []), 'Tomorrow at 10 AM'];
      return this.bot({ tp: d, tpAsk: k, ...PeoplePlan.question(q, choices, k === 'half' ? d.hour : '') });
    }
    const rem = !d.now && Way.before(d.date, d.time).ok;
    const place = this.the(d), when = d.now ? 'now' : Heard.when(d.date, d.time, []);
    return this.bot({ tp: d, tpKey: uid(), q: t('tpPlan'), priv: 1, say: `Save your trip to ${place} ${when}${rem ? ', with a reminder one hour before' : ''}?` });
  },
  put(m, voice) { Chat.push(m); if (UI.tab !== 'ask') UI.go('ask'); Himma.leave(); UI.renderAsk(); if (voice) Chat.saySoon(m); return m; },
  /** the answer to her question. true = it was for here */
  cmd(raw, voice) {
    const m = this.live(); if (!m) return false; const s = Does.tidy(Does.norm(raw)), me = () => Chat.push({ role: 'me', local: true, text: raw }), d = { ...m.tp };
    if (/^(?:no|nope|no thanks?|no thank you|cancel|stop|never ?mind|forget it|not now)$/.test(s)) { me(); this.put(this.bot({ text: t('tpNone') }), voice); return true; }
    const yes = /^(?:(?:yes|yeah|yep|yup|ok|okay|sure)(?: please| do it)?|save it|save my plan|yes save my plan|yes lets go|lets go)$/.test(s);
    if (!m.tpAsk && yes) { this.save(m, voice, raw); return true; }
    if (!m.tpAsk && /^(?:change|change it|edit|change (?:the |my )?(?:plan|time|place|day))$/.test(s)) {
      if (window.VoiceFirst?.on()) {
        if (s.endsWith('place')) delete d.place;
        else { delete d.time; delete d.date; delete d.now; }
        me(); this.put(this.next(d), voice);
      } else this.edit(m);
      return true;
    }
    if (!s || yes || PeoplePlan.blocked(s) || PeoplePlan.unrelated(s)) return false;
    const more = this.hear(raw), now = /^(?:(?:right )?now|yes now|today now)$/.test(s), w = PeoplePlan.when(s, d);
    if (w.invalid || w.days) return false;
    if (more?.place) {
      d.place = more.place;
      if (more.now) { d.now = true; delete d.time; delete d.date; delete d.hour; delete d.part; }
      else PeoplePlan.merge(d, w);
    }
    else if (now) { d.now = true; delete d.date; delete d.time; delete d.hour; delete d.part; }
    else if (w.any && PeoplePlan.onlyTime(w.rest)) { if (m.tpAsk === 'past' && !w.date) delete d.date; PeoplePlan.merge(d, w); }
    else if (m.tpAsk === 'where') {
      const p = w.rest.replace(/^(?:i want to go |i go |go |to |i want |it is |its |the |a |an |my )+/, '').replace(/ please$/, '').trim();
      if (!p || p.length > 50 || /\?/.test(raw) || p.split(' ').length > 6 || this.OTHER.test(p) || /^(?:call|tell|remind|open|change|play|turn|yes|no|ok|um|huh|i|what|when|where|who|can|do|is|maybe|something)\b/.test(p)) return false;
      d.place = this.nice(p); PeoplePlan.merge(d, w);
    }
    else return false;
    me(); this.put(this.next(d), voice); return true;
  },
  /** a yes: the visit, its reminder one hour before, and the trip */
  save(m, voice, answer) {
    if (this.live() !== m || m.tpAsk || Agent.busy || $('#ecard')?.classList.contains('show')) return;
    if (window.Lock?.on) { UI.toast(t('doLock')); return; }
    if (AskFit.locked()) { this.put(this.bot({ text: t('kdAsk') }), voice); return; }
    if (answer) Chat.push({ role: 'me', local: true, text: answer });
    const st = State.get(), d = m.tp, k = this.miss(d); if (k) { this.put(this.next({ ...d }), voice); return; }
    if (PeoplePlan.blocked(d.place)) { this.put(this.bot({ text: 'I cannot save private details in a trip.' }), voice); return; }
    const T = { id: uid(), place: d.place, step: 'plan', made: new Date().toISOString() }, b4 = Actions.snap();
    if (d.now) { T.date = todayKey(); T.time = `${pad(Math.floor(nowMin() / 60))}:${pad(nowMin() % 60)}`; }
    else {
      const title = this.title(d), old = st.reminders.find(r => r.once && !r.way && r.kind !== 'medicine' && r.date === d.date && r.time === d.time && r.active !== false && Know.norm(r.title).includes(Know.norm(d.place)) && !Way.at(r).status);
      const r = old || { id: uid(), title, kind: this.MED.test(d.place.toLowerCase()) ? 'appointment' : 'other', time: d.time, once: true, days: [], date: d.date, who: '', notes: '', active: true, start: todayKey() }; if (!old) st.reminders.push(r); T.rid = r.id;
      const b = Way.before(d.date, d.time), v = Way.at(r); if (b.ok && !st.reminders.some(x => x.run === 'trip' && x.way?.visit === r.id)) st.reminders.push({ id: uid(), title: `Get ready: ${d.place}`, kind: 'other', time: b.time, once: true, days: [], date: b.date, who: '', notes: '', active: true, start: todayKey(), run: 'trip', way: { place: d.place, at: v.time, on: v.date, visit: r.id, t: r.title, key: Way.key(v) } });
    }
    st.trips = [T, ...this.all()].slice(0, 60); m.tp = { ...d, id: T.id }; State.save(); Notify.schedule(); buzz([30, 50, 30]); const ops = Undo.diff(b4), id = uid(); if (ops.length) st.undo = { id, ops };
    if (d.now) { this.put(this.bot({ text: t('tpGoS') }), false); this.go(T, 'go'); } else this.put(this.bot({ text: t('tpSaved'), ...(ops.length ? { undoId: id } : {}), tpGo: T.id }), voice);
  },
  /** the plan in a form */
  edit(m) {
    const d = m.tp, f = (id, l, x) => `<div class="field"><label for="${id}">${h(t(l))}</label>${x}</div>`; Speech.stop();
    UI.sheet(t('tpT'), f('tpP', 'tpPlace', `<input class="input" id="tpP" maxlength="60" dir="auto" value="${h(d.place || '')}">`) + f('tpD', 'tpDate', `<input class="input" id="tpD" type="date" min="${todayKey()}" value="${h(d.date || todayKey())}">`) + f('tpH', 'tpTime', `<input class="input" id="tpH" type="time" value="${h(d.time || '')}">`),
      [{ label: t('cancel') }, { label: t('save'), cls: 'primary', onClick: () => { const x = { place: $('#tpP').value.trim().slice(0, 60), date: $('#tpD').value, time: $('#tpH').value }; if (this.live() !== m) return; if (!x.place || !isKey(x.date) || !x.time || this.over(x)) { UI.toast(t('tpBad'), 5000); return false; } setTimeout(() => this.put(this.next(x), false), 290); } }]);
  },

  /* ---------- the plan as a card in the chat ---------- */
  rows(d) {
    const b = !d.now && Way.before(d.date, d.time), go = [this.pics() ? t('tpPics') : '', this.wheels() ? t('tpPark') : '', t('tpWay')].filter(Boolean).slice(0, 2), I = this.inside();
    return [['plan', 'tp1', `${b && b.ok ? t('tp1a', { time: fmtTime(b.time) }) + ' ' : ''}${t('tp1b')}`], [this.wheels() ? 'mobility' : 'places', 'tp2', go.join(' ')], ['help', 'tp3', t('tp3a'), this.card(0)], [I.length ? Fit.ALL[I[0]].icon : 'myhelp', 'tp4', I.length ? I.map(k => `${t('ft_' + k)}.`).join(' ') : t('tpAny')], ['trip', 'tp5', t('tp5a')]];
  },
  /** short = in the chat: one line for each step, so the plan and the yes fit on one screen. Everything is on the page of the trip */
  card1(d, short) {
    const b = !d.now && Way.before(d.date, d.time), one = { tp1: b && b.ok ? t('tp1a', { time: fmtTime(b.time) }) : t('tp1c'), tp2: this.pics() ? t('tpPics') : this.wheels() ? t('tp2p') : t('tp2w'), tp3: t('tp3s') };
    return `<div class="tpc${short ? ' s' : ''}"><h3 dir="auto">${h(d.name || d.place)}</h3><p class="tpw">${h(this.when(d))}</p><ol>${this.rows(d).filter(r => !short || r[1] !== 'tp5').map(([ic, k, x, q]) => `<li>${Tiles.icon(Tiles.SET[ic] ? ic : 'myhelp')}<span><b>${h(t(k))}</b><span>${h(short && one[k] || x)}</span>${q ? `<q>${h(q)}</q>` : ''}</span></li>`).join('')}</ol></div>`;
  },
  html(m, i) {
    const d = m.tp, on = this.live() === m && i === State.get().chat.length - 1; if (window.Lock?.on) return `<div class="msg bot">…</div>`;
    const busy = !d.now && !d.id && FamCheck.free(d.date, d.time) === 'n' ? `<p class="tpb">${h(t('tpBusy'))}</p>` : '', speak = on ? `<button type="button" class="btn sm${Speech.reply === m ? ' is-speaking' : ''}" data-act="msg-speak" data-i="${i}">${Chat.speechLabel(Speech.reply === m)}</button>` : '';
    const key = h(m.tpKey || '');
    return `<div class="msg bot tpm" dir="auto">${this.card1(d, true)}${busy}${on ? `<p class="msgq" id="reply-${i}">${h(t('tpPlan'))}</p><button type="button" class="btn primary block" data-act="tp-yes" data-key="${key}">${h(t(d.now ? 'tpGo1' : 'tpYes'))}</button><div class="tp2"><button type="button" class="btn" data-act="tp-change" data-key="${key}">${h(t('tpChange'))}</button><button type="button" class="btn" data-act="tp-no" data-key="${key}">${h(t('tpNo'))}</button></div><div class="acts">${speak}</div>` : ''}</div>`;
  },

  /* ---------- the trips ---------- */
  all() { return P2.arr(State.get()?.trips).filter(T => T && T.id && T.place); },
  /** when it really is, from its visit. null = cancelled, deleted or taken back */
  at(T) { if (!T.rid) return isKey(T.date) ? { date: T.date, time: T.time, status: '' } : null; const r = State.get().reminders.find(x => x.id === T.rid), v = r && Way.at(r); return v && v.active && v.status !== 'skipped' ? v : null; },
  /** the trip that counts now: first one that has started, then the nearest one that is still to come */
  cur() {
    const tk = todayKey(), l = this.all().filter(T => !T.own).map(T => ({ T, v: this.at(T) })).filter(x => x.v && (x.v.date >= tk || ['go', 'here'].includes(x.T.step) && x.v.date >= addDays(tk, -1))), on = x => ['go', 'here'].includes(x.T.step) ? 0 : 1;
    return l.sort((a, b) => on(a) - on(b) || (a.v.date + a.v.time).localeCompare(b.v.date + b.v.time))[0]?.T || null;
  },
  /** near = today, or it has started */
  near() { const T = this.cur(), v = T && this.at(T); return v && (v.date <= todayKey() || Way.left(v.date, v.time) < 180) ? T : null; },
  wins() { return this.all().filter(T => T.own === 'self').length; },
  get(id) { return this.all().find(T => T.id === id) || null; },

  /* ---------- the page ---------- */
  isOpen() { return !!(this.el && this.el.classList.contains('show')); },
  open(T = this.cur()) {
    if (window.Lock?.on) { UI.toast(t('doLock')); return; } if (!T || L() !== 'en') { this.put(this.next({}), !Quiet.on); return; }
    if (!this.el) { const e = this.el = document.createElement('div'); e.id = 'trip'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', t('tpT')); document.body.appendChild(e); }
    if (UI.sheetOpen) UI.closeSheet(); Speech.stop(); if (window.Hands?.on) window.Hands.stop(); else if (Mic.active) Mic.listen();
    const v = this.at(T); this.id = T.id; this.naming = false; this.view = v?.status === 'done' ? 'ask' : T.step; this.el.classList.add('show'); document.body.classList.add('board-open'); this.paint(); this.say();
  },
  close() { if (!this.el) return; this.el.classList.remove('show'); this.el.innerHTML = ''; document.body.classList.remove('board-open'); Speech.stop(); if (UI.tab !== 'ask' || !Mic.active) UI.render(); },
  back() { if (this.naming) { this.naming = false; this.paint(); return true; } return false; },
  /** a step of the trip. It is kept, so the app can close in between */
  go(T, step) { if (!T) return; T = this.get(T.id); if (!T) return; T.step = step; if (step === 'ask' && T.rid) { const r = State.get().reminders.find(x => x.id === T.rid); if (r && !Way.at(r).status) Sched.setStatus(`${r.id}|${r.date}`, 'done'); } State.save(); buzz(30); if (this.isOpen() && this.id === T.id) { this.view = step; this.naming = false; this.paint(); this.say(); } else this.open(T); },
  /** fixed sentences only: no place, no name, no time in them */
  say() { if (Quiet.on || !this.isOpen()) return; const x = { go: 'tpGoS', here: 'tpHereS', ask: 'tpAsk' }[this.view], w = this.get(this.id)?.own; const s = x ? t(x) : this.view === 'end' ? w === 'self' ? `${t('tpEnd')} ${t('tpFam')}` : w === 'help' ? `${t('tpEndH')} ${t('tpEndHS')}` : '' : ''; if (s) Speech.nice(s, null, true); },
  btn(act, label, cls = '', icon = '', attr = '') { return `<button type="button" class="tpb1 ${cls}" data-act="${act}" ${attr}>${icon}<span>${h(label)}</span></button>`; },
  head(T, n) { return `<div class="fth"><button type="button" class="ftback" data-act="tp-close" aria-label="${h(t('ezBack'))}">${Fit.svg(Fit.I.back)}</button><div class="tph"><h1 tabindex="-1" dir="auto">${h(T.name || T.place)}</h1><p>${h(this.when(this.at(T) || { now: 1 }))}</p></div></div>${n ? `<div class="tpdots" role="img" aria-label="${h(t('tpStep', { n }))}">${[['tpOnWay', '1'], ['tpAt', '2'], ['tpDone', '3']].map((x, i) => `<i class="${i + 1 < n ? 'd' : i + 1 === n ? 'n' : ''}"></i>`).join('')}</div>` : ''}`; },
  foot(tell) { return `<div class="tp2">${this.btn('tp-call', t('tpCall'), 'q')}${tell ? this.btn('tp-tell', t('tpTell'), 'q', '', `data-k="${tell}"`) : ''}</div><button type="button" class="tpb1 em" data-act="open-ecard"><span>${h(t('ftEm'))}</span></button>`; },
  tile(k) { return Tiles.icon(Tiles.SET[k] ? k : 'myhelp'); },
  page(T) {
    const v = this.view, B = this.btn.bind(this);
    if (v === 'plan') return `${this.head(T)}${this.card1({ ...T, ...(this.at(T) || { now: 1 }) }).replace(/<h3[\s\S]*?<\/p>/, '')}${B('tp-step', t('tpGoing'), 'y', '', 'data-k="go"')}${B('tp-cancel', t('tpCancel'), 'q')}`;
    if (v === 'go') {
      if (this.naming) return `${this.head(T, 1)}<label class="fgf">${h(t('tpName'))}<input class="input" id="tpN" maxlength="60" dir="auto" autocomplete="off" placeholder="${h(t('tpNamePh'))}"></label>${B('tp-named', t('tpNameB'), 'y')}`;
      return `${this.head(T, 1)}<div class="tpnow">${Paper.art('🚌', 120)}<b>${h(t('tpOnWay'))}</b><p>${h(t('tpGoS'))}</p></div>${this.pics() ? B('tp-pics', t('tpBPics'), '', this.tile('plan')) : ''}${this.wheels() ? B('tp-park', t('tpBPark'), '', this.tile('mobility')) : ''}${B('tp-way', t('tpBWay'), '', this.tile('places'))}${this.needs().some(n => ['vision', 'deafblind'].includes(n)) ? `<p class="ftn">${h(t('tpVis'))}</p>` : ''}${B('tp-step', t('tpHere'), 'y', '', 'data-k="here"')}${B('lost', t('tpLost'), 'q')}${this.foot('go')}`;
    }
    if (v === 'here') return `${this.head(T, 2)}<div class="tpnow tpyel"><small>${h(t('tpCard'))}</small><p lang="en">${h(this.card(0))}</p><p lang="ar" dir="rtl">${h(this.card(1))}</p>${B('tp-card', t('tpCard'), 'y')}</div>${(this.inside().length ? this.inside() : ['listens', 'sees']).map(k => B('tp-help', t('ft_' + k), '', this.tile(Fit.ALL[k].icon), `data-k="${k}"`)).join('')}${B('tp-step', t('tpDone'), 'g', '', 'data-k="ask"')}${this.foot('here')}`;
    if (v === 'ask') return `${this.head(T, 3)}<h2 class="tpq">${h(t('tpAsk'))}</h2><div class="tpask">${B('tp-own', t('tpSelf'), 'y', Paper.art('🤩', 96), 'data-k="self"')}${B('tp-own', t('tpHelp'), '', Paper.art('🧑‍🤝‍🧑', 96), 'data-k="help"')}</div>${B('tp-own', t('tpNot'), 'q', '', 'data-k="no"')}`;
    const n = this.wins(), self = T.own === 'self'; return `${this.head(T)}<div class="tpnow end">${Paper.art('🤩', 170)}<b>${h(t(self ? 'tpEnd' : 'tpEndH'))}</b><p>${h(self ? n > 1 ? t('tpCount', { n }) : t('tpCount1') : t('tpEndHS'))}</p>${self ? `<small class="tpo">${h(t('tpOnly'))}</small>` : ''}</div><h2 class="tpq">${h(t('tpFam'))}</h2>${B('tp-tell', t('tpFamY'), 'y', '', `data-k="${T.own}"`)}${B('tp-close', t('tpFamN'), 'q')}`;
  },
  paint() { if (!this.isOpen()) return; const T = this.get(this.id); if (!T) { this.close(); return; } this.el.dataset.v = this.view; this.el.innerHTML = `<div class="in">${this.page(T)}</div>`; this.el.scrollTop = 0; setTimeout(() => { if (this.isOpen()) (this.naming ? $('#tpN') : $('h1', this.el))?.focus({ preventScroll: true }); }, 60); },
  own(k) {
    const T = this.get(this.id); if (!T) return; T.own = k; T.step = 'done'; if (k === 'no') { const r = T.rid && State.get().reminders.find(x => x.id === T.rid); if (r) Sched.setStatus(`${r.id}|${r.date}`, 'skipped'); } State.save(); buzz(k === 'self' ? [40, 60, 40, 60, 80] : 30);
    if (k === 'no') { this.close(); UI.toast(t('tpNotS'), 5000); return; } this.view = 'end'; this.paint(); this.say();
  },
  /** the family: only a draft. She asks who, reads it back and waits for the yes, like every message */
  tell(k) {
    const T = this.get(this.id); if (!T) return; const text = t({ go: 'tpMsgGo', here: 'tpMsgHere', self: 'tpMsgSelf', help: 'tpMsgHelp' }[k], { place: this.the(T) }); this.close(); UI.go('ask'); Himma.leave();
    Msg.cur = { text, at: Date.now() }; Msg.post(Msg.askWho()); UI.renderAsk(); if (!Quiet.on) Chat.saySoon(State.get().chat.slice(-1)[0]);
  },
  way() { const T = this.get(this.id); if (!T) return; if (!T.name && this.plain(T.place)) { this.naming = true; this.paint(); return; } Speech.stop(); Way.go({ place: T.name || T.place }); },
  named() { const x = $('#tpN')?.value.trim().slice(0, 60), T = this.get(this.id); if (!x || !T) { $('#tpN')?.focus(); return; } T.name = x; State.save(); this.naming = false; this.paint(); this.way(); },
  help(k) { if (k === 'calm') this.close(); Speech.stop(); if (k === 'guides') this.steps(); else Fit.start(k); },
  steps() { const T = this.get(this.id); Fit.open('guides'); if (T && this.MED.test(T.place.toLowerCase())) Guide1.go('doctor'); else if (T && /school|university|college/i.test(T.place)) Guide1.go('school'); else if (T && /mall|shop|store|market|grocery/i.test(T.place)) Guide1.go('shop'); },
  /** said while a trip is on: "I'm going now", "I'm here", "I'm done". Only then, otherwise it is something else */
  word(raw) {
    const T = this.near(); if (!T || L() !== 'en') return ''; const s = Does.tidy(Does.norm(raw)).replace(/^(?:(?:hey|ok|okay|himma) )+/, '').replace(/ himma$/, '');
    if (T.step === 'plan' && /^(?:i am|im|i will|ill|we are|were) (?:going|leaving|go|leave|on my way)(?: (?:now|there now|to (?:the )?.{3,40}))?$|^(?:going|leaving) now$|^on my way$/.test(s)) return 'go';
    if (['plan', 'go'].includes(T.step) && /^(?:i am|im) (?:here|there)(?: now)?$|^i (?:have )?arrived$|^(?:i am|im) at the .{3,30}$/.test(s)) return 'here';
    if (['go', 'here'].includes(T.step) && /^(?:i am|im|we are) (?:done|finished)(?: now)?$|^(?:all )?(?:done|finished)$|^i (?:have )?finished$/.test(s)) return 'ask'; return '';
  },
};
/* A reminder and a trip share the same day and time answers. The question lives on
   the last local message. The central dispatcher can resume that exact message.
   When all details are known, the existing Chat.waiting / Heard.settle check
   takes over. No provisional reminder is put in the plan. */
const PeoplePlan = {
  live() {
    const m = State.get().chat.slice(-1)[0];
    return m?.role === 'bot' && m.reminder && !m.closed ? m : null;
  },
  prompt() { return this.live()?.q || ''; },
  tripPrompt() { const m = Trip.live(); return m?.tpAsk ? m.q : m?.say || ''; },
  clear() { const m = this.live(); if (m) { m.closed = true; delete m.choices; } },
  tripClear() { const m = Trip.live(); if (m) { m.closed = true; delete m.choices; } },
  tripAnswer(text, voice) { if (!Trip.cmd(text, voice)) return false; OpenQuestion.take(); return true; },
  blocked(s) {
    return Actions.isMed(s, 'other') || Meds.has(s) || Mem.num(s) ||
      /\b(?:pass ?words?|pass ?codes?|pin|otp|one time code|cvv|iban|account number|card number|unlock code|door code|secret)\b/i.test(s);
  },
  unrelated(s) {
    return /^(?:what|who|where|which|when|why|how|is it|can you|could you|do you|tell me|weather|i dont know|i do not know|i forgot|im not sure|not sure|wait|maybe|no thanks|say it again|repeat)\b/.test(s);
  },
  onlyTime(rest) { return !rest.replace(/\b(?:at|on|is|it|make|change|to|please|the|i|want|go|a|an|my|and|for|lets|would|like|can|we|do|that|works|me|instead)\b/g, ' ').trim(); },
  /* Does.when normally picks a likely half of the day for short times.
     A spoken or typed plan must ask instead. Preserve a stated part of the day
     between replies, e.g. "tomorrow morning" followed by "ten". */
  when(s, previous = {}) {
    s = Does.norm(s).replace(/\b([ap]) m\b/g, '$1m').replace(/^(?:at |by )?(noon|midnight)$/, '$1');
    const unit = '(?:\\d{1,2}(?::\\d\\d)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)';
    const half = /^(?:in the |at )?(am|pm|morning|afternoon|evening|night)(?: please)?$/.exec(s);
    if (half && previous.hour) s = previous.hour + ' ' + (/^(?:am|morning)$/.test(half[1]) ? 'am' : 'pm');
    const part = /\b(morning|afternoon|evening|night|tonight)\b/.exec(s)?.[1]?.replace('tonight', 'evening') || '';
    if (new RegExp('^' + unit + '(?: (?:fifteen|thirty|\\d\\d))?(?: |$)').test(s) && !/\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/.test(s)) s = 'at ' + s;
    s = s.replace(new RegExp('(?:^| )(tomorrow|today) (' + unit + ')(?= |$)'), ' $1 at $2');
    const w = Does.when(s);
    // "Friday at 5 PM" on Friday morning is still today. "Next Friday" stays next week.
    if (w.date === addDays(todayKey(), 7) && w.time && toMin(w.time) > nowMin() &&
        /\b(?:am|pm|morning|afternoon|evening|night|noon)\b/.test(s) && !/\b(?:next|coming)\b/.test(s) &&
        s.split(' ').includes(Heard.DAYS[new Date().getDay()].toLowerCase())) w.date = todayKey();
    if (part && !w.time) { w.part = part; w.any = true; w.rest = w.rest.replace(/\b(?:in the |at )?(?:morning|afternoon|evening|night)\b/, '').trim(); }
    if (!w.time && w.any && !w.date && !w.days && !w.part) w.invalid = true;
    if (w.time && !/\b(?:am|pm|noon|midday|midnight)\b|\b(?:in|after) .{1,15} (?:mins?|minutes?|hours?|hrs?)\b/.test(s)) {
      const clock = /(?:^|\s)(?:(?:at|by|around|from) (\d{1,2})(?=[: ]|$)|(\d{1,2}):\d\d\b)/.exec(s);
      const hour = clock && +(clock[1] || clock[2]);
      if (hour === 0 || hour > 12) return w;
      const h = +w.time.slice(0, 2) % 12, mins = w.time.slice(3), known = part || previous.part;
      if (known && h) w.time = pad(h + (known === 'morning' ? 0 : 12)) + ':' + mins;
      else { w.hour = String(h || 12) + (mins === '00' ? '' : ':' + mins); w.time = ''; }
    }
    return w;
  },
  fields(w) { const d = {}; this.merge(d, w); return d; },
  merge(d, w) {
    if (!w.any) return;
    delete d.now;
    if (w.days) { d.days = w.days; delete d.date; }
    if (w.date) { d.date = w.date; delete d.days; }
    if (w.part) d.part = w.part;
    if (w.time || w.hour) {
      delete d.time; delete d.hour; delete d.part;
      if (w.time) d.time = w.time; else d.hour = w.hour;
    }
  },
  timeQuestion(d) {
    const day = d.days?.length ? d.days.length === 7 ? 'every day' : 'each ' + d.days.map(n => Heard.DAYS[n]).join(', ') :
      d.date === todayKey() ? 'today' : d.date === addDays(todayKey(), 1) ? 'tomorrow' : d.date ? 'on ' + fmtDate(d.date, { abs: true }) : '';
    return 'What time' + (day ? ' ' + day : '') + (d.part ? (day === 'tomorrow' ? ' ' : ' in the ') + d.part : '') + '?';
  },
  times(d) {
    if (d.part === 'morning') return ['8 AM', '10 AM'];
    if (d.part === 'afternoon') return ['2 PM', '4 PM'];
    if (d.part) return ['7 PM', '9 PM'];
    return ['10 AM', '5 PM'];
  },
  question(q, choices, hour) {
    if (hour) { choices = [hour + ' AM', hour + ' PM']; q = 'Did you mean ' + choices.join(' or ') + '?'; }
    return { q, say: q, choices: choices.slice(0, Trip.needs().includes('intellectual') ? 2 : 3) };
  },
  start(text, voice) {
    const s = Does.norm(text);
    const match = /^(?:(?:hey |hi )?himma )?(?:(?:can|could|would|will) you )?(?:please )?(?:remind me|(?:(?:add|set|create|make)(?: me)? )?(?:a |another )?(?:new )?reminder|add(?= (?:a |my |an )?(?:(?:speech|physical|occupational) )?therapy\b))(?: |$)(.*)$/.exec(s);
    if (L() !== 'en' || !match) return false;
    if (Does.hear(text)?.d?.at) return false; // a built-in activity has its own Start button
    return this.read({}, text, match[1].replace(/^(?:to|about|for|that|a|an)(?: |$)/, ''), voice, true);
  },
  answer(text, voice) {
    const m = this.live(), s = Does.tidy(Does.norm(text));
    if (!m || !s || this.unrelated(s) || /^(?:yes|yeah|yep|ok|okay|no|nope|stop|cancel|never mind|i guess|um|uh|huh|hmm|something|later|not now)\b/.test(s)) return false;
    return this.read({ ...m.reminder }, text, s.replace(/^please /, ''), voice, false);
  },
  read(d, text, s, voice, first) {
    const reply = (o, hide = false) => {
      OpenQuestion.take();
      if (!hide) Chat.push({ role: 'me', local: true, text });
      Trip.put(Trip.bot(o), voice);
      return true;
    };
    if (window.Lock?.on || AskFit.locked()) return reply({ text: t(window.Lock?.on ? 'lockNoChange' : 'kdAsk') }, true);
    if (this.blocked(s)) return reply({ text: Actions.isMed(s, 'other') || Meds.has(s) ? 'I cannot set a medicine reminder. Ask your doctor or pharmacist.' : 'I cannot save private numbers or codes in a reminder.' }, true);
    if (/\b(?:every|each) (?:\w+ )?(?:minutes?|hours?|weeks?|months?|years?)\b/.test(s)) return reply({ text: 'I cannot set that interval here. I can set a reminder for a specific time.' });
    const w = this.when(s, d), rest = w.rest.replace(/^(?:please |to |about |for )+| please$/g, '').trim();
    if (!first && (w.invalid || d.title && (!w.any || !this.onlyTime(rest)))) return false;
    if (w.invalid || /\b(?:every|each|after|before|instead|until|tomorrow|yesterday|at \d+)\b/.test(rest) || rest.length > 90 || this.unrelated(rest)) {
      if (!first) return false;
      return reply({ text: 'I could not tell what to save.', reminder: d, ...this.question('What should I remind you to do?', [], '') });
    }
    if (!d.title && rest && !this.onlyTime(rest)) d.title = rest[0].toUpperCase() + rest.slice(1);
    this.merge(d, w);
    if (!d.title) return reply({ reminder: d, ...this.question('What should I remind you to do?', [], '') });
    if (!d.time) {
      const dated = !!(d.date || d.days || d.part);
      return reply({ reminder: d, ...this.question(dated ? this.timeQuestion(d) : 'When should I remind you?', dated ? this.times(d) : ['Today', 'Tomorrow'], d.hour) });
    }
    if (!d.days && !d.date) d.date = toMin(d.time) > nowMin() ? todayKey() : addDays(todayKey(), 1);
    if (d.date && (d.date < todayKey() || d.date === todayKey() && toMin(d.time) <= nowMin())) {
      delete d.date; delete d.time;
      return reply({ reminder: d, ...this.question('That time has passed. When should I remind you?', ['Today', 'Tomorrow']) });
    }
    const kind = /\btherapy\b/i.test(d.title) ? 'therapy' : /\b(?:appointment|visit)\b/i.test(d.title) ? 'appointment' : 'other';
    const q = Heard.askFor({ type: 'add_reminder', kind, title: d.title, date: d.date || '', days: d.days || [], time: d.time });
    if (!q) return reply({ text: 'I could not set this reminder. Nothing was saved.' });
    return reply({ priv: 1, stay: 1, say: q.text, asks: [q] });
  },
};
const tpNow = () => Trip.get(Trip.id);
for (const action of ['tp-yes', 'tp-change', 'tp-no']) Act[action] = el => {
  const m = Trip.live();
  if (!m || m.tpAsk || el?.dataset?.key !== (m.tpKey || '') || el.isConnected === false) return;
  Speech.stop();
  if (action === 'tp-yes') Trip.save(m, false);
  else if (action === 'tp-change') Trip.edit(m);
  else Trip.put(Trip.bot({ text: t('tpNone') }), false);
};
Act['tp-open'] = el => { const T = el?.dataset?.id && Trip.get(el.dataset.id); if (Fit.isOpen()) Fit.close(); setTimeout(() => Trip.open(T || undefined), 60); }; Act['tp-close'] = () => { if (!Trip.back()) Trip.close(); }; Act['tp-step'] = el => { const T = el.dataset.id ? Trip.get(el.dataset.id) : tpNow(); if (T) Trip.go(T, el.dataset.k); };
Act['tp-way'] = () => Trip.way(); Act['tp-named'] = () => Trip.named(); Act['tp-pics'] = () => Trip.steps(); Act['tp-help'] = el => Trip.help(el.dataset.k); Act['tp-own'] = el => Trip.own(el.dataset.k); Act['tp-tell'] = el => Trip.tell(el.dataset.k);
Act['tp-park'] = () => { const T = tpNow(); Speech.stop(); if (T) Park.open(T.name || !Trip.plain(T.place) ? { ask: T.name || T.place } : undefined); };
Act['tp-card'] = () => { Speech.stop(); HelpCard.show({ pic: Paper.art('🙋', 'min(26vh,150px)'), en: Trip.card(0), ar: Trip.card(1) }); };
Act['tp-call'] = () => { Trip.close(); Act['hl-people'](); };
Act['tp-cancel'] = () => { const T = tpNow(); if (T) UI.confirm(t('tpCancelQ'), t('tpCancelS'), t('tpCancel')).then(ok => { if (!ok) return; const st = State.get(), r = T.rid && st.reminders.find(x => x.id === T.rid); if (r) Sched.setStatus(`${r.id}|${r.date}`, 'skipped'); st.trips = Trip.all().filter(x => x.id !== T.id); State.save(); Notify.schedule(); Trip.close(); UI.toast(t('tpGone')); }); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target?.id === 'tpN') { e.preventDefault(); Trip.named(); } });

/* ===================== doors ===================== */
Overlays.add('trip', { get: () => Trip, open: () => Trip.isOpen(), el: () => Trip.el, back: () => Trip.back(), under: true });
Fit.ALL.trip = { icon: 'trip', f: {}, act: 'tp-open' };
Does.add({ id: 'trip', g: 'help', name: 'Go by myself', say: 'I want to go to the clinic by myself tomorrow at 10', fill: true, re: /\b(?:my trip|the trip)\b/, bare: true, run: () => Trip.open() });
{ const _s = Act.send; Act.send = function () {
  const inp = $('#askInput'), text = inp ? inp.value.trim() : ''; if (!text || L() !== 'en' || Agent.busy || window.Lock?.on || Chat.isEmergency(text) || Lost.heard(text) || Calm.danger(text) || Msg.live() || Chat.waiting() || Himma.pending || Task.waits() || Soon.cur || Every.live() || Calm.live() || Feel.live()) return _s.apply(this, arguments);
  const take = () => { const v = Chat.voice; Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; Easy.typed(); return v; };
  const w = Trip.word(text); if (w) { take(); Chat.push({ role: 'me', local: true, text }); UI.renderAsk(); Trip.go(Trip.near(), w); return; }
  const d = Trip.hear(text); if (!d) return _s.apply(this, arguments);
  const voice = take(); Himma.leave(); Every.clean();
  if (PeoplePlan.blocked(text)) return Trip.put(Trip.bot({ text: 'I cannot save private details in a trip.' }), voice);
  Chat.push({ role: 'me', local: true, text }); Trip.put(Trip.next(d), voice);
}; }
{ const _h = Chat.html; Chat.html = function (m, i) { if (m?.role === 'bot' && m.tp && !m.tpAsk) return Trip.html(m, i); let x = _h.apply(this, arguments); if (m?.tpGo && Trip.get(m.tpGo) && !window.Lock?.on) x = x.replace(/<\/div>$/, () => `<div class="acts"><button type="button" class="btn sm primary" data-act="tp-open" data-id="${h(m.tpGo)}">${h(t('tpOpen'))}</button></div></div>`); return x; };
  const _w = Msg.speech; Msg.speech = function (m) { if (m?.tp && !m.tpAsk) return m.say || t('tpPlan'); if (m?.tpAsk === 'half' || m?.reminder?.hour && m.reminder.title) return m.say || m.q; return _w.apply(this, arguments); }; }
/* Today: the trip is the first card. After it: one question */
{ const _r = UI.renderToday; UI.renderToday = function () {
  _r.apply(this, arguments); const s = $('#s-today'), hello = s?.querySelector('.tdhello'); if (!hello || Easy.sub || L() !== 'en' || window.Lock?.on) return; const T = Trip.cur(), v = T && Trip.at(T); if (!v || dayDiff(todayKey(), v.date) > 1) return;
  const ask = v.status === 'done' || T.step === 'ask', k = ask ? ['tpHow', 'ask'] : { plan: v.date === todayKey() ? ['tpGoing', 'go'] : ['tpOpen', ''], go: ['tpHere', 'here'], here: ['tpDone', 'ask'] }[T.step] || ['tpOpen', ''];
  (s.querySelector('.tdnext') || hello.nextElementSibling || hello).insertAdjacentHTML(s.querySelector('.tdnext') ? 'beforebegin' : 'afterend', `<section class="tdcard tdnext tpday"><button type="button" class="tpt" data-act="tp-open" data-id="${h(T.id)}">${Tiles.icon('trip')}<span><small>${h(t('tpNext'))}</small><b dir="auto">${h(T.name || T.place)}</b><small>${h(Trip.when(v))}</small></span></button><button type="button" class="btn primary block" data-act="${k[1] ? 'tp-step' : 'tp-open'}" data-id="${h(T.id)}" data-k="${k[1]}">${h(t(k[0]))}</button></section>`);
}; }
/* Ask: on the day of the trip its button takes the place of the helper buttons */
{ const _f = Fit.front; Fit.front = function () {
  const root = $('#hmAgent'), row = root && $('.hm-row', root), T = row && L() === 'en' && State.get()?.onboarded && document.body.classList.contains('hm-front') && !root.matches('.hm-task,.hm-prompt,.hm-replying') && !Tour.isOpen() && !window.Lock?.on ? Trip.near() : null, b = root && $('#tpGo', root);
  if (!T) { b?.remove(); return _f.apply(this, arguments); } $('#ftGo', root)?.remove(); const k = T.id + T.step + T.place; if (b?.dataset.key === k) return; b?.remove();
  row.insertAdjacentHTML('beforebegin', `<div id="tpGo" data-key="${h(k)}"><button type="button" data-act="tp-open" data-id="${h(T.id)}">${Tiles.icon('trip')}<span><small>${h(t('tpNext'))}</small><b dir="auto">${h(T.name || T.place)}</b></span></button></div>`);
}; }
