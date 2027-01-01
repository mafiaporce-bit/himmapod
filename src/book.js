/* Himmapod: "Use my phone contacts" (Android app only, off until the person switches it on).
   She looks into the phone book each time someone is named and does NOT copy it: a new or changed number works at once.
   Android: Book.kt. bookFind(words, whole, id) → HimmaNative.onBook(id, list): at most 8 people that fit the name. An old app has no bookFind: everything as before (Book.can).
   Order: People first (Call.find, Msg.match). Only when nobody there fits, or only sounds alike, Act.send looks here BEFORE the sentence goes on (Book.plan → Book.look → Book.now).
     Book.rank  who is meant. sure = the name itself; not sure (only sounds alike) = she asks "Do you mean …?" before any countdown.
     Call.hear  gives { bk: … }, Book.answer makes the message. The seconds, STOP, short numbers and the call itself stay in calls.js.
   Privacy: a found person lives only in memory (Book.mem, ids "bk1"). A chat message with such a person is written to the storage, a backup or anywhere else without the name (Book.hide → toJSON).
   One exception, said out loud: "Who is your mom?" → that one person is saved in People. Never the AI, family sharing, a log or an online voice. Locked phone: no search. */
Object.assign(STR.en, {
  bkT: 'Use my phone contacts', bkS: 'Himma looks in your phone book. Nothing is copied.', bkFind: 'Search my contacts', bkNobody: 'Nobody with this name.', bkTwo: '{n} numbers',
  bkDeny: 'Your phone did not allow it. Open the phone settings, tap Permissions, then Contacts, then Allow.', bkSet: 'Open phone settings', bkOnNow: 'Himma can look in your phone contacts now.',
  bkAsk: 'I don’t know {name} yet. Shall I look in your phone contacts?', bkAskKin: 'I don’t have a number for {name} yet. Shall I look in your phone contacts?', bkYes: 'Yes', bkNo: 'No, add by hand', bkHand: 'OK. Please add the number by hand.', bkLook: 'OK. I am looking.',
  bkLost: 'I cannot find {name} in your phone contacts.', bkMean: 'Do you mean {name}?', bkMeanN: 'No', bkFull: 'OK. Please say the full name, or search.', bkMany: 'I found many. Tap one, or say the full name.', bkSome: 'Do you mean one of these?',
  bkWho: 'Who is {name}? Say the name, or search.', bkKept: '{name} is {rel}. I saved it in People.', bkWas: 'This was about someone in your phone contacts.', bkTap: 'Tap a name to call.',
});

const Book = {
  now: null, mem: new Map(), n: 0, jobs: new Map(), run: 0, want: null, no: false, typed: '', res: null, ctx: null, timer: 0,
  can() { return !!Native && ['bookFind', 'bookState', 'askBook'].every(k => typeof Native[k] === 'function'); },
  state() { try { return this.can() ? Native.bookState() : ''; } catch (e) { return ''; } },
  on() { return State.get()?.settings.phoneBook === true && this.state() === 'ok'; },
  /** she asks one time by herself: never used, or Android took the permission back */
  mayAsk() { const v = State.get().settings.phoneBook; return this.can() && (v === undefined || v === true && this.state() !== 'ok'); },
  set(on) { State.get().settings.phoneBook = on; State.save(); if (on) this.no = false; else { this.now = this.res = null; this.typed = ''; } },
  one(id) { return this.mem.get(id) || null; },
  is(id) { return /^bk\d+$/.test(id || ''); },

  /* ---- the search ---- */
  /** the people that fit, each with all numbers. null = no answer from the phone */
  find(words, whole) {
    return new Promise(res => {
      const id = 'b' + (++this.n), end = l => { clearTimeout(tm); this.jobs.delete(id); res(l); }, tm = setTimeout(() => end(null), 2500); this.jobs.set(id, l => end(this.make(l)));
      try { Native.bookFind(words, !!whole, id); } catch (e) { end(null); }
    });
  },
  /** one entry for each number, together in `all` for one person */
  make(l) {
    const by = new Map(); P2.arr(l).slice(0, 40).forEach(x => {
      const name = P2.str(x?.n, 80).trim(), phone = cleanPhone(P2.str(x?.p, 40)), who = P2.str(String(x?.i ?? ''), 24) || name; if (!name || !phone) return; if (!by.has(who)) by.set(who, []); const all = by.get(who);
      if (all.length < 4 && !all.some(y => P2.wa(y.phone) === P2.wa(phone))) all.push({ id: 'bk' + (++this.n), bk: true, name, phone, relation: '', type: P2.str(x.t, 20) || 'Other', all });
    });
    const out = [...by.values()].filter(a => a.length); out.forEach(a => { a.sort((x, y) => (y.type === 'Mobile') - (x.type === 'Mobile')); a.forEach(c => this.mem.set(c.id, c)); }); return out.map(a => a[0]);
  },

  /* ---- who is meant ---- */
  norm(x) { return Does.norm(String(x || '').normalize('NFKD').replace(/\p{M}+/gu, '')); },
  tidy(x) { return this.norm(x).replace(/^(?:(?:my|the|our|his|her|their) )+(?=\S)/, ''); },
  /** "Mama Home 2" is "mama": words that people add in a phone book */
  clean(n) { return n.replace(/\babu dhabi\b/g, ' ').replace(/\b(?:my|home|house|mobile|mob|cell|phone|tel|number|num|no|new|old|work|office|uae|dubai|dxb|auh|ph|pinas|philippines|india|whatsapp|wa|sim|du|etisalat|personal|\d+)\b/g, ' ').replace(/\s+/g, ' ').trim() || n; },
  AR: Object.fromEntries([['Mom', 0], ['Dad', 1], ['Sister', 2], ['Brother', 3], ['Wife', 4], ['Husband', 5], ['Daughter', 6], ['Son', 7], ['Grandmother', 8], ['Grandfather', 9]].map(([k, i]) => [k, Msg.KIN[i][5].split('|').map(x => x.normalize('NFKD').replace(/\p{M}+/gu, ''))])),
  kin(w) { return Call.kin(w) || Object.keys(this.AR).find(k => this.AR[k].includes(w)) || ''; },
  words(kin) { return [...Call.KIN[kin].split('|'), ...(this.AR[kin] || [])].join('|'); },
  canon(n) { return n.split(' ').map(w => { const k = this.kin(w); return k ? '@' + k : w; }).join(' '); },
  has(n, w) { return !!w && ` ${n} `.includes(` ${w} `); },
  /** the best fitting people, and if it is sure */
  rank(q0, l) {
    const q = this.tidy(q0), cq = this.canon(q), w = q.split(' '), kin = this.kin(w[0]), R = l.map(c => ({ c, n: this.norm(c.name) })).filter(x => x.n).map(x => ({ ...x, k: this.canon(this.clean(x.n)) })), none = { list: [], sure: false };
    const out = (f, sure) => { const y = R.filter(f).map(x => x.c); return y.length ? { list: y, sure } : null; }, S = x => Call.sound(x), like = f => out(x => w.every(a => x.n.split(' ').some(b => f(S(a), S(b)))), false); if (!q) return none;
    const same = out(x => x.n === q || x.k === cq, true); if (kin && w.length === 1) return same || out(x => x.k.startsWith(cq + ' ') && !/\bin law\b/.test(x.k), false) || none;   // "Mama Rosa", "Dr Ahmed": she asks
    return same || out(x => this.has(x.n, q) || this.has(x.k, cq), true) || out(x => w.every(a => this.has(x.n, a)), true) || (kin && out(x => this.has(x.n, w.slice(1).join(' ')), false)) || like((a, b) => a && a === b) || like((a, b) => Math.min(a.length, b.length) >= 4 && Call.far(a, b) <= 1) || none;
  },
  /** typing in the search box: the beginning of any name */
  rankTyped(q0, l) { const w = this.norm(q0).split(' ').filter(Boolean), at = c => { const n = this.norm(c.name).split(' '); return w.every(a => n.some(b => b.startsWith(a))) ? n[0].startsWith(w[0]) ? 2 : 1 : 0; }, a = l.map(c => [at(c), c]).filter(x => x[0]).sort((x, y) => y[0] - x[0]).map(x => x[1]); return a.length ? a : this.rank(q0, l).list; },

  /* ---- a message: "Tell John I am late" ---- */
  /** the words after "tell" or "a message to", when nobody in People is meant */
  to(text) {
    const s = String(text).trim().replace(Msg.LEAD, ''), W = '(?:an?|the|my|this)?\\s*(?:new |quick |short |whats ?app |text |voice )*(?:message|text|whats ?app|sms|msg)', m = new RegExp(`^(?:send|write|make)\\s+${W}\\s+(?:to|for)\\s+(.+)$`, 'isu').exec(s) || /^(?:tell|text|message|whats ?app)\s+(.+)$/isu.exec(s) || new RegExp(`^send\\s+(.+?\\s+${W}\\b.*)$`, 'isu').exec(s); return m ? m[1] : '';
  },
  toPlan(rest) {
    const low = String(rest).trim().replace(/^(?:my|the|our)\s+/i, ''), hit = Msg.match(rest); if (!low || hit?.list.length || /^(?:parents|mom and dad|mum and dad|family)\b/i.test(low)) return null; const w = this.norm(low).split(' ')[0]; if (!w) return null;
    const kin = this.kin(w); if (kin) return { msg: true, kin, rest: low, words: this.words(kin), whole: true };
    if (w.length < 2 || /^(?:me|you|us|him|her|them|it|this|that|these|those|a|an|all|every|everyone|everybody|someone|somebody|anyone|people|himma|hima|himmapod|about|what|when|how|why|who|if|to|and|or|size|message|story|joke|time|truth|to)$/.test(w)) return null; return { msg: true, kin: '', rest: low, words: w, whole: false };
  },
  /** who the message is for: the numbers that can get one. `said` = the words of the person for this name (Msg.match finds them) */
  toList(p, l) {
    const raw = p.rest.split(/\s+/), cut = n => raw.slice(0, n).join(' ').replace(/[^\p{L}\p{M}\p{N}'’ -]+/gu, ''), rw = this.norm(p.rest).split(' '); let best = 0, out = [];
    if (p.kin) { const r = this.rank(rw[0], l), k = Msg.KIN.find(x => new RegExp(`^(?:${x[4]})$`).test(p.kin.toLowerCase()) || x[1] === p.kin || x[1] === { Mom: 'Mother', Dad: 'Father' }[p.kin]); out = r.list.map(c => [c, 1, k?.[0] || '', !r.sure]); }
    else l.forEach(c => { const n = this.norm(c.name).split(' '), s = n.every((a, i) => a === rw[i]) ? 10 + n.length : n[0] === rw[0] ? n[1] && n[1] === rw[1] ? 9 : 5 : n.includes(rw[0]) ? 4 : Call.sound(n[0]) === Call.sound(rw[0]) ? 2 : 0; if (!s || s < best) return; if (s > best) { best = s; out = []; } out.push([c, s > 10 ? n.length : s === 9 ? 2 : 1, '', s < 5]); });
    return out.flatMap(([c, n, k, unsure]) => { const ok = c.all.filter(x => Msg.callable(x) && !Call.sos(x.phone)), mob = ok.filter(x => /mobile/i.test(x.type) || /^(?:9715|639)\d/.test(P2.wa(x.phone))); return (mob.length ? mob : ok).map(x => Object.assign(x, { said: [cut(n)], mk: k, unsure })); });
  },

  /* ---- before a sentence goes on ---- */
  last() { const m = State.get().chat.slice(-1)[0]; return m?.role === 'bot' && m.call ? m.call : null; },
  yes(x) { return Msg.is(x, 'bkYes') || Msg.yes(x); },
  NOTNAME: /\b(?:what|when|where|why|how|who|which|open|show|start|play|read|find|help|remind|add|set|tell|send|message|plan|today|tomorrow|thank|thanks|hello|please call|is there|can|could)\b/,
  /** the name in the answer to "Who is your mom?": "It is Mona Test" */
  named(text) { const s = String(text).trim(); if (s.length > 50 || /\d/.test(s) || this.NOTNAME.test(Does.norm(s))) return ''; const n = this.tidy(s.replace(/^\s*(?:it['’]?s|it is|that['’]?s|she['’]?s|he['’]?s|call|her name is|his name is|the name is|she is|he is|name is|named?)\s+/i, '')).replace(/ please$/, ''); return n && n.split(' ').length <= 4 ? n : ''; },
  /** is somebody named who is not in People? { q, words, whole } or null */
  plan(text) {
    if (!text || text.length > 400 || L() !== 'en' || !this.can() || window.Lock?.on || Soon.cur && Soon.stopish(text) || Chat.isEmergency(text) || Lost.heard(text) || Task.waits()) return null; const m = this.last(), s = Does.norm(text);
    if (m?.st === 'book' && this.yes(text) && this.state() === 'ok') { this.set(true); return this.call(m.q, m.rel); } if (!this.on()) return null;
    if (Msg.live()) return Msg.cur.step === 'who' && !Msg.cur.list && !Msg.stop(text) ? this.toPlan(text.replace(/^(?:to|for|it['’]s for|it is for|send it to)\s+/i, '')) : null;
    if (m?.st === 'who' && !Msg.no(text) && !Msg.stop(text)) { const n = this.named(text); if (n) return this.call(n, ''); }
    if (m?.st === 'which' && m.more) { const n = this.named(text); if (n && !this.among(m, s)) return this.call(n, ''); }
    const a = hearCall.call(Call, s, text); if (a) return a.q && (a.none || a.like) ? this.call(a.q, a.rel) : null; const r = this.to(text); return r ? this.toPlan(r) : null;
  },
  call(q, rel) { q = this.tidy(q); const w = q.split(' '); if (rel || w.length === 1 && this.kin(q)) return { q, rel, words: this.words(rel || this.kin(q)) + '|' + q, whole: true }; return { q, words: this.kin(w[0]) && w[1] ? `${q}|${w.slice(1).join(' ')}` : q, whole: false }; },
  async look(p, text) { const l = await this.find(p.words, p.whole); if (!l) return null; if (p.msg) return { text, msg: this.toList(p, l) }; const r = this.rank(p.q, l); return { text, ...(r.list.length || !p.rel ? r : this.rank(Call.KIN[p.rel].split('|')[0], l)) }; },   // "speech therapist": then "therapist"

  /* ---- the answers ---- */
  /** a name out of the buttons that are on the screen */
  among(m, s) { const l = P2.arr(m.ids).map(x => Call.one(x)).filter(Boolean), r = this.rank(s.replace(new RegExp(Call.BE + '(?:call |ring |phone )?'), ''), l.filter(c => c.bk)); return r.sure && r.list.length === 1 ? r.list[0].id : ''; },
  NTH: [/^(?:the )?(?:first|1st|number one|one)(?: one)?$/, /^(?:the )?(?:second|2nd|number two|two)(?: one)?$/, /^(?:the )?(?:third|3rd|number three|three)(?: one)?$/, /^(?:the )?(?:fourth|4th|number four|four)(?: one)?$/],
  hear(s, raw) {
    const m = this.last(), N = this.now?.text === raw && this.now.list ? this.now : null; if (window.Lock?.on || this.deep) return null;
    if (m?.st === 'book') { if (this.yes(raw)) return N ? this.got(N, m) : { bk: 'yes', m }; if (Msg.is(raw, 'bkNo') || Msg.no(raw)) return { bk: 'no', m }; }
    if (m?.st === 'mean') { if (this.yes(raw)) return { bk: 'it', id: m.id }; if (Msg.no(raw)) return { bk: 'not', m }; }
    if (m?.st === 'nums') { if (Msg.no(raw) || Msg.stop(raw)) return { off: true }; let i = this.NTH.findIndex(r => r.test(s)); if (i < 0) i = m.ids.findIndex(x => this.norm(this.one(x)?.type) === s.replace(/^(?:the |his |her |my )+/, '').replace(/ (?:number|one|phone)$/, '')); if (i >= 0 && m.ids[i]) return { bk: 'num', id: m.ids[i] }; }
    if (m?.st === 'who') { if (Msg.no(raw) || Msg.stop(raw)) return { off: true }; if (this.on() && this.named(raw)) { const n = N || { text: raw, list: [] }; if (!n.list.length) { this.deep = true; const d = Does.hear(raw); this.deep = false; if (d) return null; } return { ...this.got(n, m), keep: m.rel || '' }; } }
    if (m?.st === 'which' && m.ids.some(x => this.is(x))) { const id = this.among(m, s); if (id) return { bk: 'it', id }; if (m.more && N?.sure) return this.got(N, {}); }
    return null;
  },
  got(N, m) { return N.list.length ? { bk: 'found', list: N.list, sure: N.sure } : { bk: 'lost', name: m.st === 'who' ? this.big(N.text) : m.name, rel: m.rel || '' }; },
  big(x) { return this.named(x).split(' ').map(w => w.slice(0, 1).toUpperCase() + w.slice(1)).join(' ').slice(0, 40); },
  yours(rel) { return 'your ' + rel.toLowerCase(); },
  answer(a) {
    const m = a.m || {}, C = (text, call, more) => Call.msg(text, call, more);
    if (a.bk === 'ask') return C(t(a.rel ? 'bkAskKin' : 'bkAsk', { name: a.rel ? this.yours(a.rel) : a.name }), { st: 'book', name: a.name, rel: a.rel || '', q: a.q }, { choices: [t('bkYes'), t('bkNo')] });
    if (a.bk === 'yes') { const voice = Soon.voice, had = this.state() === 'ok'; setTimeout(() => { this.want = { q: m.q, name: m.name, rel: m.rel, voice }; if (had) this.answered(true); else try { Native.askBook(); } catch (e) { this.answered(false); } }, 60); return { text: t(had ? 'bkLook' : 'klAllow'), stay: 1 }; }
    if (a.bk === 'no') { this.set(false); if (!Soon.voice && !window.Hands?.on) setTimeout(() => { if (UI.tab === 'ask' && !UI.sheetOpen) Act['kl-type']({ dataset: { i: State.get().chat.length - 1 } }); }, 350); return { ...Call.none(m.rel || m.name, m.rel), text: t('bkHand') }; }
    if (a.bk === 'it' || a.bk === 'num') { const c = this.one(a.id); if (c && a.bk === 'num') c.sure = true; return Call.go(c || Call.one(a.id)); }
    if (a.bk === 'not') return m.keep ? this.who(m.keep) : C(t('bkFull'), { st: 'who', name: '', rel: '' });
    if (a.bk === 'lost') return a.rel ? { ...this.who(a.rel), ...(a.keep ? { text: t('bkLost', { name: a.name }) } : {}) } : a.keep === '' ? C(t('bkLost', { name: a.name }), { st: 'who', name: a.name, rel: '' }) : { ...Call.none(a.name), text: t('bkLost', { name: a.name }) };
    // found: one = the call, more = big buttons
    if (a.keep) a.list.forEach(c => { c.all.forEach(x => { x.keep = a.keep; }); }); const l = [...P2.arr(a.also).map(x => Call.one(x)).filter(Boolean), ...a.list]; if (l.length === 1) return a.sure ? Call.go(l[0]) : C(t('bkMean', { name: Call.name(l[0]) }), { st: 'mean', id: l[0].id, keep: a.keep || '' }, { choices: [t('bkYes'), t('bkMeanN')] });
    const w = Call.which(l), more = l.length > 6; return more ? { ...w, text: t('bkMany'), say: t('bkMany'), call: { ...w.call, more: 1 } } : { ...w, call: { ...w.call, more: 1 }, ...(a.sure ? {} : { text: t('bkSome'), say: w.say.replace(t('klWhich'), t('bkSome')) }) };
  },
  who(rel) { return Call.msg(t('bkWho', { name: this.yours(rel) }), { st: 'who', name: '', rel }); },
  /** one person, more numbers: Mobile first */
  nums(c) { const l = c.all, k = l.map(x => x.type.toLowerCase()); return Call.msg(t('klNum', { name: Call.name(c) }), { st: 'nums', ids: l.map(x => x.id) }, { say: `${t('klNum', { name: Call.name(c) })} ${new Set(k).size === k.length ? `${k.slice(0, -1).join(', ')} ${t('hfOr')} ${k[k.length - 1]}?` : ''}`.trim() }); },
  /** "Who is your mom?" was answered: this one person is saved in People, and she says so */
  keep(c) {
    const rel = c.keep, st = State.get(), old = st.contacts.find(x => P2.wa(x.phone) === P2.wa(c.phone)); let id = old?.id; c.all.forEach(x => { x.keep = ''; });
    if (old) keepItem('contacts', old, { relation: rel }); else { id = uid(); st.contacts.push({ id, name: Msg.bare(c).slice(0, 40), phone: c.phone, relation: rel, em: false }); } State.save();
    const p = Call.one(id), m = Call.go(p), lead = t('bkKept', { name: Call.name(p), rel: this.yours(rel) }); return { ...m, ...(m.call ? { call: { ...m.call, kept: rel } } : {}), say: `${lead} ${m.say || m.text}`, text: `${lead} ${m.text}` };
  },

  /* ---- the permission ---- */
  async answered(ok) {
    const w = this.want; this.want = null; if (window.Lock?.on) return; this.set(!!ok); this.no = !ok; if (!w?.q) { UI.render(); return; } let m; Soon.voice = false;
    if (!ok) m = Call.msg(t('bkDeny'), { st: 'deny', name: w.rel ? '' : w.name, rel: w.rel || '' });
    else { const N = await this.look(this.call(w.q, w.rel), ''); if (window.Lock?.on) return; Soon.voice = w.voice; m = this.answer(N ? this.got(N, w) : { bk: 'lost', name: w.name, rel: w.rel }); }
    Call.say(m); if (w.voice && !window.Hands?.on) Chat.saySoon(State.get().chat.slice(-1)[0]);
  },

  /* ---- People: the switch and the search box ---- */
  card() {
    if (!this.can()) return ''; const on = this.on(), set = typeof Native.appSettings === 'function';
    return `<div class="card bkcard"><div class="switch"><div class="t"><b>${h(t('bkT'))}</b><span class="sub">${h(t('bkS'))}</span></div><button type="button" class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="bk-tog" aria-label="${h(t('bkT'))}"></button></div>${!on && this.no ? `<p class="bkno" role="status">${h(t('bkDeny'))}</p>${set ? `<button type="button" class="btn block" data-act="bk-set">${h(t('bkSet'))}</button>` : ''}` : ''}${on ? this.box() : ''}</div>`;
  },
  box() { return `<div class="bkbox"><label class="sr" for="bkQ">${h(t('bkFind'))}</label><input class="input" id="bkQ" type="search" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="search" maxlength="40" placeholder="${h(t('bkFind'))}" value="${h(this.typed)}" dir="auto"><div id="bkRes" aria-live="polite">${this.list()}</div></div>`; },
  list() { if (!this.typed.trim() || !this.res) return ''; if (!this.res.length) return `<p>${h(t('bkNobody'))}</p>`; return `<div class="bklist">${this.res.map(c => `<button type="button" class="btn block" data-act="bk-pick" data-id="${h(c.id)}"><b dir="auto">${h(Call.name(c))}</b><small dir="ltr">${h(c.all.length > 1 ? t('bkTwo', { n: c.all.length }) : dial(c.phone))}</small></button>`).join('')}</div>`; },
  type(x) {
    this.typed = x; clearTimeout(this.timer); const run = ++this.run, paint = () => { const e = $('#bkRes'); if (e) e.innerHTML = this.list(); }; if (!this.norm(x)) { this.res = null; paint(); return; }
    this.timer = setTimeout(async () => { if (!this.on() || window.Lock?.on) return; const l = await this.find(this.norm(x), false); if (run !== this.run || window.Lock?.on) return; this.res = this.rankTyped(x, l || []).slice(0, 8); paint(); }, 160);
  },
  clear() { this.typed = ''; this.res = null; this.run++; },
  sheet(rel) { this.clear(); this.ctx = { rel }; UI.sheet(rel ? t('klWho', { name: this.yours(rel) }) : t('bkFind'), this.box()); setTimeout(() => $('#sheetBody #bkQ')?.focus(), 160); },

  /* ---- nothing of it is kept ---- */
  /** is a person from the phone book in this message? */
  secret(m) {
    if (!m || m.ai) return false; const c = m.call; if (P2.arr(m.asks).some(q => q.a?.type === 'call' && this.is(q.a.id)) || c && [c.id, ...P2.arr(c.ids)].some(x => this.is(x)) || P2.arr(m.drafts).some(d => this.is(d.id))) return true; if (!m.local) return false; if (m.role === 'bot' && Msg.cur?.bk?.length) return true;
    const x = this.norm([m.text, m.say, m.tail, m.q, ...P2.arr(m.choices)].join(' ')); return [...this.mem.values()].some(p => { const n = this.norm(p.name); return (p.said || n.includes(' ')) && this.has(x, n); });
  },
  /** the message stays on the screen until the app closes. Everything that writes it down gets it without the person */
  hide(m) { if (m.role === 'bot') m.priv = 1; Object.defineProperty(m, 'toJSON', { value() { return { role: m.role, local: true, text: m.role === 'me' ? '•••' : t('bkWas'), ...(m.ck ? { ck: m.ck } : {}) }; } }); },
};
const hearCall = Call.hear;
HimmaNative.onBook = (id, l) => { Book.jobs.get(id)?.(l); };
HimmaNative.onBookPermission = ok => { Book.answered(ok === true); };
{ const _r = HimmaNative.onResume; HimmaNative.onResume = function () { const v = _r.apply(this, arguments); if (Book.no && !window.Lock?.on && Book.state() === 'ok') { Book.set(true); UI.render(); UI.toast(t('bkOnNow'), 4000); } return v; }; }   // allowed in the phone settings

/* ---------- calls ---------- */
Call.hear = function (s, raw) {
  const b = Book.hear(s, raw); if (b) return b; const a = hearCall.apply(this, arguments); if (!a || window.Lock?.on || !(a.none || a.like)) return a; const N = Book.now?.text === raw && Book.now.list ? Book.now : null;
  if (N?.list.length && (N.sure || !a.like && !a.shy)) return { bk: 'found', list: N.list, sure: N.sure, also: a.like ? a.ids : [] };
  if (a.shy) return null; if (a.like) return a; if (N) return { bk: 'lost', name: a.none, rel: a.rel || '' }; return Book.mayAsk() ? { bk: 'ask', name: a.none, rel: a.rel || '', q: a.q } : a;
};
{ const _a = Call.answer; Call.answer = function (a) { return a.bk ? Book.answer(a) : Book.is(a.id) ? this.go(this.one(a.id)) : _a.apply(this, arguments); };
  const _o = Call.one; Call.one = function (id) { return Book.is(id) ? Book.one(id) : _o.apply(this, arguments); };
  const _g = Call.go; Call.go = function (c) { if (c?.bk) { if (c.all.length > 1 && !c.sure) return Book.nums(c); if (c.keep) return Book.keep(c); } return _g.apply(this, arguments); };
  const _h = Call.html; Call.html = function (m, i) {
    const o = m.call, B = (act, label, cls = '') => `<button type="button" class="btn block ${cls}" data-act="${act}" data-i="${i}">${h(label)}</button>`; if (o.st === 'book' || o.st === 'mean') return '';
    if (o.st === 'who') return `<div class="klcard">${Book.on() ? B('bk-search', t('bkFind'), 'primary') : ''}${B('kl-type', t('klType'))}</div>`;
    if (o.st === 'deny') return `<div class="klcard">${typeof Native?.appSettings === 'function' ? B('bk-set', t('bkSet'), 'primary') : ''}${B('kl-type', t('klType'))}</div>`;
    if (o.st === 'nums') return `<div class="klcard klpeople" role="group">${o.ids.map(x => Book.one(x)).filter(Boolean).map(x => `<button type="button" class="btn block" data-act="bk-num" data-id="${h(x.id)}"><b dir="auto">${h(x.type)}</b><small dir="ltr">${h(dial(x.phone))}</small></button>`).join('')}</div>`;
    const x = _h.apply(this, arguments), c = o.kept && this.one(o.id); return c ? x.replace(/(<b class="klname"[^>]*>[^<]*<\/b>)<p>[^<]*<\/p>/, (a, b) => `${b}<p>${h(t('bkKept', { name: this.name(c), rel: Book.yours(o.kept) }))}</p>`) : x;   // the card shows it too: during the countdown the text above is hidden
  }; }
const bookCall = c => { if (!c || window.Lock?.on) return; Soon.end(true); Soon.voice = false; if (Speech.speaking) Speech.stop(); Call.say(Call.go(c)); };
Act['bk-num'] = el => { const c = Book.one(el.dataset.id); if (c) { c.sure = true; bookCall(c); } };
Act['bk-pick'] = el => { const c = Book.one(el.dataset.id); if (!c) return; const rel = UI.sheetOpen ? Book.ctx?.rel || '' : ''; c.all.forEach(x => { x.keep = rel; }); if (UI.sheetOpen) { UI.closeSheet(); setTimeout(() => bookCall(c), 290); } else bookCall(c); };
Act['bk-search'] = el => { const m = State.get().chat[+el.dataset.i]; Book.sheet(m?.call?.rel || ''); };
Act['bk-set'] = () => { try { Native.appSettings(); } catch (e) { } };
Act['bk-tog'] = () => { if (Book.on()) { Book.set(false); UI.render(); } else if (Book.state() === 'ok') { Book.set(true); UI.render(); } else { Book.want = null; try { Native.askBook(); } catch (e) { } } };
document.addEventListener('input', e => { if (e.target.id === 'bkQ') Book.type(e.target.value); });

/* ---------- messages: the same people for "Tell John I am late" ---------- */
{ const _p = Msg.pool; Msg.pool = function () { const x = [...P2.arr(this.cur?.bk), ...P2.arr(Book.now?.msg)], l = _p.call(this); return x.length ? [...l, ...new Map(x.map(c => [c.id, c])).values()] : l; };
  const _k = Msg.kinOf; Msg.kinOf = function (c) { return c.mk || _k.apply(this, arguments); };
  for (const k of ['start', 'step']) { const f = Msg[k]; Msg[k] = function () { const r = f.apply(this, arguments); if (this.cur && Book.now?.msg?.length) this.cur.bk = Book.now.msg; return r; }; }
  // WhatsApp opens at once when who and what were both said (openapps.js). Not when the name only sounds alike or is only a part ("Mama Rosa"): then she asks "Shall I send it to …?"
  const _f = HelpMore.first; HelpMore.first = function () { const c = Msg.contact(); return !!c?.bk && c.unsure || _f.apply(this, arguments); };
  const _l = Draft.link; Draft.link = function (d) { if (!Book.is(d.id)) return _l.apply(this, arguments); const c = Book.one(d.id); return { c, href: `https://wa.me/${c ? P2.wa(c.phone) : ''}?text=${encodeURIComponent(d.text)}` }; }; }

/* ---------- where it is used ---------- */
{ const _c = Chat.push; Chat.push = function (m) { if (Book.mem.size && Book.secret(m)) Book.hide(m); return _c.apply(this, arguments); };
  let turn = 0; const _s = Act.send; Act.send = function () {
    const i = $('#askInput'), text = (i?.value || '').trim(), me = ++turn, ticket = OpenQuestion.epoch; Book.now = null; const p = text && !Agent.busy && Book.plan(text); if (!p) return _s.apply(this, arguments);
    Soon.end(true); const v = Chat.voice, args = arguments; Chat.voice = false; i.value = '';   // what someone types meanwhile stays in the box
    return Book.look(p, text).then(N => { if (me !== turn || ticket !== OpenQuestion.epoch) return; Book.now = N; const typed = i.value; i.value = text; Chat.voice = v; const r = _s.apply(this, args); if (typed.trim()) i.value = typed; return r; });
  };
  const _p = Pick.page; Pick.page = function () { return Book.card() + _p.apply(this, arguments); };
  const _g = UI.go; UI.go = function () { Book.clear(); return _g.apply(this, arguments); }; const _o = Easy.open; Easy.open = function () { Book.clear(); return _o.apply(this, arguments); };
  if (window.Lock) { const _k = Lock.set; Lock.set = function (on) { if (on) { Book.now = null; Book.clear(); const e = $('#bkRes'); if (e) e.innerHTML = ''; } return _k.apply(this, arguments); }; } }
