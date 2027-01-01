/* Himmapod: Himma hears the right words (loaded last).
   1 My English   settings.myEnglish = en-PH, en-IN, en-GB or en-US (missing = en-US). Only for listening, only when the app is in English.
                  Not on the device: the same listening once more with en-US, quietly, for this visit (Heard.fall). Her own voice does not change.
                  The first start has a page for it ('lang' in Start.ALL): the language, and how the person speaks English.
   2 More guesses The browser and the phone give up to 5 guesses. Heard.pick chooses the one that fits our known words best. The first one wins
                  unless another is clearly better. A difference that touches a medicine, a number, a time, a name, a call or a message is
                  NEVER chosen silently: she asks "Did you mean …?" with the two guesses, on the phone, without the AI.
                  An emergency word in any guess is handled at once, as today. Nothing is asked first.
   3 Known words  Heard.words() = our public words, page names and official places, for the phone's ears (Android 13+, HimmaAndroid.knownWords).
                  Never the family, contacts, medicines or saved places: a recognizer may be on the internet. Those are only used here, on the phone.
                  A website has no way to give words to the browser's microphone, so nothing is sent there.
   4 The AI       context.by_voice and context.other_guesses (at most 2, only clean ones). The rule for it is in agent.mjs.
   5 Repair       Under the last spoken words: "Try again" and "Fix words".
   6 Safe         Spoken words only: before a call, a message or a new reminder she repeats what she heard and waits for yes. One yes is enough.
                  Moving, stopping and medicine were asked already (Actions.apply). Typed and tapped stay as they were. */
Object.assign(STR.en, {
  hrEngT: 'My English', hrEngS: 'So I understand you better', hrPH: 'Philippines', hrIN: 'India', hrGB: 'UK', hrUS: 'US',
  hrLangQ: 'Which language do you use?', hrEngQ: 'How do you speak English?', hrLangG: 'Language',
  hrMean: 'Did you mean:', hrOr: 'Or:', hrNeither: 'Neither', hrSayAgain: 'OK. Please say it again.',
  hrAgain: 'Try again', hrFix: 'Fix words', hrYou: 'You said', hrRepair: 'Not what you said?',
  hrCallQ: 'Call {name}?', hrAddQ: 'Shall I add it?', hrNothing: 'OK. I did nothing.', hrFirst: 'Please check this first.',
  hrEvery: 'every day', hrEach: 'every {days}', hrAt: '{day} at {time}',
});

const Heard = {
  // A streamed sentence can arrive before the actions which need a yes.
  claimsDone(s) {
    return /\b(?:added|saved|scheduled|rescheduled|moved|cancell?ed|deleted|skipped|completed|sent|called|done|i(?: have|ve|’ve|'ve)? (?:set|put|planned|booked))\b/i.test(s || '');
  },
  ENG: ['en-PH', 'en-IN', 'en-GB', 'en-US'], NAME: { 'en-PH': 'hrPH', 'en-IN': 'hrIN', 'en-GB': 'hrGB', 'en-US': 'hrUS' },
  fell: false,      // My English is not on this device: en-US for this visit. The setting stays.
  picked: false,    // a language was tapped on the welcome page: it is not asked a second time
  last: null,       // the guesses of the sentence that the microphone has just heard: { text, list, at }
  now: null,        // the sentence that is on its way to Act.send: { text, ask, others, at }
  sent: null,       // the spoken sentence that is being answered: { text, others, busy }
  spoke: false,     // true only while Act.send works on spoken words (the part before the first wait)
  yes: false,       // a call that was already confirmed
  dym: null,        // "Did you mean …?" is open: { a, b, voice }
  fixing: null,     // "Fix words" was tapped: { m }
  acts: 0,          // calls, SMS and WhatsApp that really went out in this visit
  rep: -1,          // the message that has the repair buttons now

  /* ===================== 1. My English ===================== */
  mine() { const v = State.get()?.settings.myEnglish; return this.ENG.includes(v) ? v : 'en-US'; },
  /** the tag for the browser's microphone */
  tag() { return this.fell ? 'en-US' : this.mine(); },
  /** what the Android app is asked to listen for. 'en' is en-US, as before; an old app takes 'en-PH' as en-US too. */
  ear() { const l = L(); if (l !== 'en') return l; const v = this.tag(); return v === 'en-US' ? 'en' : v; },
  /** not supported: one more try with en-US. false = that was tried already, or it is not about English. */
  fall() { if (L() !== 'en' || this.fell || this.mine() === 'en-US') return false; this.fell = true; return true; },
  /** what the phone or the browser says about the person's language */
  guess() { const l = [...(navigator.languages || []), navigator.language || ''].map(x => String(x).replace('_', '-')); return ['en-PH', 'en-IN', 'en-GB'].find(v => l.some(x => x.toLowerCase() === v.toLowerCase())) || (l.some(x => /^(?:fil|tl)\b/i.test(x)) ? 'en-PH' : l.some(x => /^(?:hi|ml|ur|ta|te|bn|mr|gu|kn|pa)-IN$/i.test(x)) ? 'en-IN' : 'en-US'); },
  set(v) { if (!this.ENG.includes(v)) return; const S = State.get().settings; S.myEnglish = v; this.fell = false; State.save(); },
  /** four big choices. cur = what is chosen (or only suggested, on the first start) */
  engHTML(cur) { return `<div class="hrpick" role="group" aria-label="${h(t('hrEngT'))}">${this.ENG.map(v => `<button type="button" data-act="hr-eng" data-v="${v}" aria-pressed="${v === cur}">${h(t(this.NAME[v]))}</button>`).join('')}</div>`; },

  /* ---- the first start ---- */
  startLang() { return !this.picked || L() === 'en' || Onboard.step === 'lang'; },
  LANGS: [['en', 'English'], ['ar', 'العربية'], ['ur', 'اردو'], ['hi', 'हिन्दी'], ['tl', 'Tagalog'], ['ml', 'മലയാളം']],
  startPage() {
    const cur = L(), S = State.get().settings, eng = this.ENG.includes(S.myEnglish) ? S.myEnglish : this.guess();
    const langs = this.picked ? '' : `${Start.h1('hrLangQ')}<div class="hrpick hrlangs" role="group" aria-label="${h(t('hrLangG'))}">${this.LANGS.map(([k, n]) => `<button type="button" data-act="set-lang" data-v="${k}" lang="${k}" aria-pressed="${k === cur}">${h(n)}</button>`).join('')}</div>`;
    const how = cur !== 'en' ? '' : this.picked ? Start.h1('hrEngQ') : `<h2 class="hrh2" id="hrEngH">${h(t('hrEngQ'))}</h2>`;
    return `${langs}${how}${cur === 'en' ? this.engHTML(eng) : ''}`;
  },

  /* ===================== 2. More guesses ===================== */
  /** the browser: every final piece has its own guesses. said = what was heard before the microphone was opened again */
  web(all, said, words) {
    const n = Math.min(5, Math.max(1, ...all.map(y => y && y.isFinal ? y.length || 1 : 1))), list = [words];
    for (let k = 1; k < n; k++) { const g = [said, all.map(y => ((y.isFinal && y[k]) || y[0] || {}).transcript || '').join(' ')].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(); if (g && !list.includes(g)) list.push(g); }
    this.last = { text: words, list, at: Date.now() };
  },
  /** the Android app: others = a JSON list (new apps), pre = the words from before */
  app(all, others, pre) {
    let l = []; try { l = others ? JSON.parse(others) : []; } catch (e) { l = []; }
    const list = [all]; (Array.isArray(l) ? l : []).slice(0, 4).forEach(x => { const g = [pre, String(x || '').trim()].filter(Boolean).join(' '); if (String(x || '').trim() && g.length <= 400 && !list.includes(g)) list.push(g); });
    this.last = { text: all, list, at: Date.now() };
  },
  /** is one of the guesses for this text an emergency? Then it is sent at once (Wait.now). */
  sos(text) { const l = this.last; return !!(l && l.text === text && l.list.some(g => Chat.isEmergency(g))); },
  /** the talk on the Ask page. A name on the first start, a post for Community or a locked phone: the words stay as they are. */
  inTalk() { return UI.tab === 'ask' && !!State.get()?.onboarded && !Live.sink && !window.Lock?.on; },
  /** she waits for an answer to her own question: the first guess is used as it is, nothing is chosen for the person */
  waits() { const m = State.get().chat.slice(-1)[0]; return !!OpenQuestion.current() || AskTap.own() || !!this.dym || !!(m && m.role === 'bot' && (P2.arr(m.choices).length || m.doAsk || m.call?.st === 'which' || m.call?.st === 'perm')); },

  /* ---- her own words, when they were written wrong. Only public words; never a name of the family or a medicine. ---- */
  FIX: [
    [/^((?:hey|hi|hello|ok|okay)[ ,]+)(?:emma|hemma|hema|hima|himmah|hemmer|hammer|him ma|he ma)(?![\p{L}])/iu, '$1Himma', 'emma hemma hema hima himmah hemmer hammer'],
    [/^(?:hima|hema|hemma|himmah)(?=[ ,])/i, 'Himma', 'hima hema hemma himmah'],
    [/(?<![\p{L}])(?:hima|hemma|hema|him a|himma) ?pod(?![\p{L}])/giu, 'Himmapod', ''],
    [/(?<![\p{L}])(?:sakeena|sakeenah|sakinah|sukaina|sakena|sackina|sakina)(?![\p{L}])/giu, 'Sakina', 'sakeena sakeenah sakinah sukaina sakena sackina sakina'],
    [/(?<![\p{L}])(?:celik|salic|saalik|salick|sallik|salek|sah lick|sa lik|salik)(?![\p{L}])/giu, 'Salik', 'celik salic saalik salick sallik salek salik'],
    [/(?<![\p{L}])(?:pot card|pod cart|pot cart|p o d card|p\.o\.d\. card|pod card)(?![\p{L}])/giu, 'PoD card', ''],
    [/(?<![\p{L}])(?:zayd|zaid|zayed|sayed|zayid) authority(?![\p{L}])/giu, 'Zayed Authority', ''],
    [/(?<![\p{L}])(?:al|all|el) ?(?:wahda|wada|wahdah|wehda|wahada) mall(?![\p{L}])/giu, 'Al Wahda Mall', ''],
  ],
  fix(text) {
    let s = String(text || ''); if (!s || L() !== 'en') return s; let own = null;
    for (const [re, to, risky] of this.FIX) {
      if (!re.test(s)) { re.lastIndex = 0; continue; } re.lastIndex = 0;
      if (risky) { own = own || this.priv(); if (risky.split(' ').some(w => own.names.has(w) || own.meds.has(w))) continue; }   // someone in the family has this name: it stays
      s = s.replace(re, to);
    }
    return s;
  },

  /* ---- what we know ---- */
  KNOWN: ['Himma', 'Himmapod', 'Hey Himma', 'Sakina', 'Salik', 'Zayed Authority', 'Zayed Higher Organization', 'PoD card', 'People of Determination', 'Al Wahda Mall',
    'TAMM', 'DubaiNow', 'Darb', 'Mawaqif', 'Nol card', 'Emirates ID', 'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah', 'Al Ain',
    'Today', 'Community', 'Ask', 'Services', 'Family', 'Benefits', 'Offers', 'Places', 'Parking', 'Talk board', 'Family Support', 'Learn and play', 'My help', 'Himma sees', 'Himma listens', 'Himma guides me', 'Sign language', 'Emergency card', 'Settings', 'Give me a task', 'My plan', 'Reminder', 'Try again', 'Fix words'],
  /** the public list for the phone's ears: fixed words, the names of pages, official places. At most 150 short ones. NEVER anything of the family. */
  words() {
    const out = [], add = x => { const s = String(x || '').replace(/[^\p{L}\p{M}\p{N}' &-]+/gu, ' ').replace(/\s+/g, ' ').trim(); if (s.length > 1 && s.length <= 40 && !out.some(y => y.toLowerCase() === s.toLowerCase())) out.push(s); };
    this.KNOWN.forEach(add); try { OFFERS.slice(0, 80).forEach(o => add(P2.arr(o.name)[0])); } catch (e) { }   // the official places
    try { [false, true].forEach(set => Does.LIST.forEach(d => { if (d.show !== false && (d.g === 'set') === set) add(d.name); })); } catch (e) { }   // pages and games first, settings last
    return out.slice(0, 150);
  },
  /** to the Android app, when it can take it. English words: only while she listens in English. */
  tell() { try { if (window.HimmaAndroid && typeof HimmaAndroid.knownWords === 'function') HimmaAndroid.knownWords(JSON.stringify(L() === 'en' ? this.words() : [])); } catch (e) { } },
  /** the family's own words. They never leave this function's callers: only for matching on the phone. */
  priv() {
    const st = State.get(), W = s => Does.norm(s).split(' ').filter(w => w.length > 1 && !/^(?:the|my|our|and|of)$/.test(w));
    let meds = []; try { meds = Actions.medNames().flatMap(W); } catch (e) { }
    return { names: new Set([st.user?.name, st.person?.name, ...P2.arr(st.contacts).flatMap(c => [c.name, c.relation, ...P2.arr(c.said)]), ...P2.arr(st.reminders).map(r => r.who)].flatMap(W)), kin: new Set(Object.values(Call.KIN).flatMap(k => k.split('|'))), meds: new Set(meds) };
  },
  NUMW: /^(?:\d.*|zero|oh|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|hundred|half|quarter|double|triple|am|pm|noon|midday|midnight|oclock|today|tonight|tomorrow|yesterday|morning|afternoon|evening|night|sunday|monday|tuesday|wednesday|thursday|friday|saturday|daily|weekly)$/,
  MEDW: /\b(?:medicines?|medications?|meds|tablets?|pills?|capsules?|doses?|dosage|syrup|insulin|inhaler|drops|injection|mg|ml)\b/,
  OUTW: /^(?:(?:please|pls|hey|hi|himma|ok|okay|can you|could you|would you|will you|i want to|i need to|now|just) )*(?:call|ring|phone|dial|telephone|tell|text|message|whatsapp|sms|send|write)\b/,
  /** what a sentence can do. Asks the same code that will answer it; nothing is changed by asking. */
  cmd(g) {
    try { if (Does.hear(g)) return 3; } catch (e) { }
    const tries = [() => HimmaActions.match(g), () => Again.what(g), () => Talk.stops(g), () => Msg.parseSend(g) || Msg.parseSave(g), () => Every.hear(g), () => Conn.asks(g), () => Calm.hear(g), () => typeof Park !== 'undefined' && Park.asks && Park.asks(g), () => Lost.heard(g)];
    for (const f of tries) { try { if (f()) return 2; } catch (e) { } } return 0;
  },
  score(g, own) {
    const s = Does.norm(g), w = s.split(' '); let n = this.cmd(g);
    n += Math.min(2, this.KNOWN.filter(k => (' ' + s + ' ').includes(' ' + Does.norm(k) + ' ') && k.length > 3).length);
    n += Math.min(4, 2 * new Set(w.filter(x => own.names.has(x) || own.kin.has(x))).size);
    if (w.some(x => own.meds.has(x))) n += 2;
    return n;
  },
  /** may she choose between these two by herself? No, when the difference is a medicine, a number or time, a name, or the words of a call or message. */
  touchy(a, b, own) {
    const A = Does.norm(a), B = Does.norm(b), wa = A.split(' '), wb = B.split(' '), d = [...wa.filter(x => !wb.includes(x)), ...wb.filter(x => !wa.includes(x))];
    if (!d.length) return false;
    if (d.some(x => this.NUMW.test(x) || own.names.has(x) || own.kin.has(x) || own.meds.has(x))) return true;
    if (this.MEDW.test(A) || this.MEDW.test(B)) return true;
    try { if (Actions.named(a) || Actions.named(b)) return true; } catch (e) { }
    if (this.OUTW.test(A) || this.OUTW.test(B)) return true;
    try { if (Msg.parseSend(a) || Msg.parseSend(b)) return true; } catch (e) { }
    return false;
  },
  /** list = the guesses, the phone's first one first. → { text, ask: [first, other] or null, n: which one won } */
  pick(list, own) {
    const l = [...new Set(P2.arr(list).map(x => String(x || '').replace(/\s+/g, ' ').trim()).filter(Boolean))].slice(0, 5); if (!l.length) return { text: '', ask: null, n: 0 };
    if (l.length === 1) return { text: l[0], ask: null, n: 0 };
    own = own || this.priv(); const sc = l.map(g => this.score(g, own)); let best = 0; sc.forEach((x, i) => { if (x > sc[best]) best = i; });
    if (best === 0 || sc[best] < sc[0] + 2) return { text: l[0], ask: null, n: 0 };   // the first guess wins unless another is clearly better
    if (this.touchy(l[0], l[best], own)) return { text: l[0], ask: [l[0], l[best]], n: 0 };   // never silently
    return { text: l[best], ask: null, n: best };
  },
  /** the words of the microphone, on their way to the talk */
  take(text) {
    const L0 = this.last; this.last = null; this.now = null; text = String(text || ''); let list = [text];
    if (L0 && Date.now() - L0.at < 90000 && text.endsWith(L0.text)) { const pre = text.slice(0, text.length - L0.text.length); list = L0.list.map(g => pre + g); }
    if (!text.trim()) return text;
    // Check the raw alternatives before a helper changes focus or a correction
    // rewrites them. Never turn conflicting permission into a yes.
    const conflict = guesses => L() === 'en' && OpenQuestion.yes(Does.norm(guesses[0])) &&
      guesses.slice(1).some(g => OpenQuestion.no(Does.norm(g)) || OpenQuestion.stop(Does.norm(g)));
    // An urgent alternative also matters while a voice-only helper is listening.
    if (this.inTalk() || Live.sink || window.Lock?.on) {
      const urgent = list.find(g => Chat.isEmergency(g)); if (urgent) return urgent;
      if (conflict(list) && (window.Hands?.on || this.inTalk() || window.HandsFree?.page() || window.VoiceFirst?.asking)) return 'I am not sure';
    }
    if (!this.inTalk()) return text;
    list = [...new Set(list.map(g => this.fix(g)))];
    const sos = list.find(g => Chat.isEmergency(g)); if (sos) return sos;   // first of all, and never asked about
    if (this.waits()) {
      if (conflict(list)) return 'I am not sure';
      this.now = { text: list[0], ask: null, others: [], at: Date.now() }; return list[0]; }
    let p; try { p = this.pick(list); } catch (e) { console.warn('pick', e); p = { text: list[0], ask: null }; }
    this.now = { text: p.text, ask: p.ask, others: list.filter(g => g !== p.text), at: Date.now() }; return p.text;
  },

  /* ---- "Did you mean …?" ---- */
  dymHTML() { const d = this.dym; return `<div class="hrdym" role="group" aria-label="${h(t('hrMean'))}"><button type="button" class="hropt" data-act="hr-pick" data-k="a" dir="auto">${h(d.a)}</button><button type="button" class="hropt" data-act="hr-pick" data-k="b" dir="auto">${h(d.b)}</button><button type="button" class="hrnone" data-act="hr-pick" data-k="none">${h(t('hrNeither'))}</button></div>`; },
  ask(a, b, voice) {
    Himma.leave(); this.dym = { a, b, voice };
    const m = { role: 'bot', local: true, priv: 1, stay: 1, dym: 1, text: t('hrMean'), say: `${t('hrMean')} “${a}”? ${t('hrOr')} “${b}”?` };
    Chat.push(m); UI.renderAsk(); if (voice) Chat.saySoon(m);
  },
  endDym() { this.dym = null; const st = State.get(), n = st.chat.length; st.chat = st.chat.filter(m => !m.dym); if (st.chat.length !== n) State.save(); },
  /** the answer to it: 'a', 'b', 'none', or '' = something else was said */
  reply(text, d) {
    const s = Does.norm(text), near = x => s.length > 5 && Call.far(s, Does.norm(x)) <= 2;
    if (/^(?:(?:the )?(?:first|1st|top)(?: one)?|number one|one|yes|yeah|yep|correct|right)(?: please)?$/.test(s) || Msg.is(text, 'yes')) return 'a';
    if (/^(?:(?:the )?(?:second|2nd|last|other)(?: one)?|number two|two)(?: please)?$/.test(s)) return 'b';
    if (/^(?:neither|none|no|nope|both wrong|not that|wrong|neither one|none of them)(?: of them)?$/.test(s) || Msg.is(text, 'hrNeither') || Msg.is(text, 'no')) return 'none';
    if (s === Does.norm(d.a)) return 'a'; if (s === Does.norm(d.b)) return 'b';   // said once more
    const a = near(d.a), b = near(d.b); return a && !b ? 'a' : b && !a ? 'b' : '';
  },
  /** a tap on one of the three buttons */
  choose(k) {
    const d = this.dym; if (!d || window.Lock?.on) return; const H = window.Hands; this.endDym();
    if (H?.on) { if (Mic.active) { try { HimmaAndroid.stopListening(); } catch (e) { } Mic.active = false; Wait.stop(); } if (Speech.speaking || Speech.reply) Speech.stop(); } else { Talk.end(); if (Mic.active) Mic.listen(); Speech.stop(); }
    if (k === 'none') { UI.renderAsk(); this.again(false); return; }
    this.now = { text: d[k], ask: null, others: [], sure: true, at: Date.now() };
    if (H?.on) H.heard(d[k], true); else Chat.put(d[k], !!d.voice);
  },
  /** "Neither": she asks for it once more and listens */
  again(voice) {
    const say = t('hrSayAgain'); if (window.Hands?.on) { if (!voice) { Hands.say(say, () => Hands.listen()); } return { himma: say }; }
    const go = () => { if (UI.tab === 'ask' && !document.hidden && !UI.sheetOpen) this.listen(); };
    if (voice && !Quiet.on) Speech.himma(say, go); else { UI.toast(say); go(); } return { himma: say };
  },
  /** she listens now (after a tap, or after her own question) */
  listen() {
    if (Mic.active || window.Lock?.on) return; const H = window.Hands;
    if (H) { if (H.on) H.listen(); else H.start(); return; }
    if (Mic.ok()) Act.mic();
  },

  /* ===================== 4. The AI ===================== */
  /** the other guesses that may go to the AI: at most 2, different, and only when nothing in them had to be hidden */
  clean(text, others) {
    const out = [], seen = new Set([Does.norm(text)]);
    for (const g of P2.arr(others)) {
      const s = String(g || '').trim(), k = Does.norm(s); if (!s || s.length > 200 || seen.has(k)) continue; seen.add(k);
      let ok = false; try { ok = goesOut(s) === s && !Natural.secret(s) && !Meds.has(s) && !/\d[\d\s-]{5,}\d/.test(s); } catch (e) { ok = false; }   // not clean: left out
      if (ok) out.push(s); if (out.length >= 2) break;
    }
    return out;
  },

  /* ===================== 5. Repair ===================== */
  I: { again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.600-5.900M4 4.500v4.500h4.500"/></svg>', fix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.500-10.500a2.100 2.100 0 0 0-3-3L5 17zM13.500 8.500l3 3"/></svg>' },
  btns(i) { return `<button type="button" data-act="hr-again" data-i="${i}">${this.I.again}<span>${h(t('hrAgain'))}</span></button><button type="button" data-act="hr-fix" data-i="${i}">${this.I.fix}<span>${h(t('hrFix'))}</span></button>`; },
  repHTML(i) { return `<div class="hrfix" role="group" aria-label="${h(t('hrRepair'))}">${this.btns(i)}</div>`; },
  /** which message gets the buttons: the last thing the person said, when it was spoken. Not for an emergency, a locked phone, or while a yes or no waits. */
  repairAt() {
    const c = State.get().chat; if (!c.length || window.Lock?.on || Agent.busy || Chat.waiting() || Msg.live() || Msg.pending || Soon.cur || this.dym || Himma.pending || Task.waits()) return -1;
    for (let i = c.length - 1; i >= 0; i--) { const m = c[i]; if (m.role === 'me' && !m.askR) return m.spoke && i < c.length - 1 && !Chat.isEmergency(m.text) && !Lost.heard(m.text) ? i : -1; }
    return -1;
  },
  /** an answer that changed nothing */
  inert(m) { return !(P2.arr(m.cards).some(c => c.ok) || m.undoId || m.back || m.open || m.name0 !== undefined || m.call && ['did'].includes(m.call.st) || P2.arr(m.asks).some(q => q.done === 'yes')); },
  /** the wrong words and their answer leave the chat, when nothing was done with them. false = they stay (and so does Undo). */
  cut(m) {
    const st = State.get(), i = st.chat.indexOf(m); if (i < 0 || !m.spoke) return false;
    if (m.acts !== this.acts || st.chat.slice(i + 1).some(x => x.role === 'bot' && !this.inert(x))) return false;
    Soon.end(false); st.chat.splice(i); State.save(); return true;
  },
  hush() { if (window.Hands?.on) Hands.stop(); else { Talk.end(); if (Mic.active) Mic.listen(); Speech.stop(); } Flow.off?.(); },
  /* ---- the first Ask page: an answer to spoken words without a chat ---- */
  frontSaid: '', frontTm: 0,
  front(text) { this.frontSaid = text || ''; clearInterval(this.frontTm); this.frontTm = 0; if (text) this.frontTm = setInterval(() => this.frontPaint(), 350); this.frontPaint(); },
  frontPaint() {
    let e = $('#hrFront'); const on = !!this.frontSaid && UI.tab === 'ask' && Himma.front;
    if (this.frontSaid && !on) { this.frontSaid = ''; clearInterval(this.frontTm); this.frontTm = 0; }
    const show = on && !window.Lock?.on && !Himma.pending && !Task.waits() && !Task.busy() && !Mic.active && !Agent.busy && !window.Hands?.on;
    if (!show) { e?.remove(); return; }
    const host = $('#hmAgent .hm-copy'); if (!host) return;
    if (!e) { e = document.createElement('div'); e.id = 'hrFront'; e.className = 'hrfront'; e.setAttribute('role', 'group'); e.setAttribute('aria-label', t('hrRepair')); }
    if (e.dataset.said !== this.frontSaid) { e.dataset.said = this.frontSaid; e.innerHTML = `<p dir="auto"><small>${h(t('hrYou'))}</small>“${h(this.frontSaid)}”</p><div class="hrfix">${this.btns(-1)}</div>`; }
    if (e.previousElementSibling !== host) host.after(e);
  },

  /* ===================== 6. Safe: repeat, then wait for yes ===================== */
  DAYS: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  /** "tomorrow at 4 in the afternoon" */
  when(date, time, days) {
    if (L() !== 'en') return days && days.length ? `${days.length === 7 ? t('everyDay') : days.map(d => t('days')[d]).join(' ')} · ${fmtTime(time)}` : Actions.when(date, time);
    const tk = todayKey(), tm = String(Easier.text(time)).replace(/:00(?= )/, ''), l = P2.arr(days).map(d => this.DAYS[d]);
    const day = l.length ? l.length === 7 ? t('hrEvery') : t('hrEach', { days: l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0] }) : date === tk ? t('today').toLowerCase() : date === addDays(tk, 1) ? t('tomorrow').toLowerCase() : fmtDate(date, { abs: true });
    return t('hrAt', { day, time: tm });
  },
  seal(c) { return JSON.stringify([c.id, c.name, c.phone]); },
  /** a change that the AI wants to make after spoken words → the question for it, or null (then it goes on as always) */
  askFor(a) {
    const tk = todayKey(), days = [...new Set(P2.arr(a.days).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort();
    if (a.type === 'add_reminder') {
      const title = P2.str(a.title, 90), kind = Actions.KINDS.includes(a.kind) ? a.kind : 'other', time = P2.time(a.time) || (kind === 'renewal' ? '09:00' : ''), once = !days.length;
      if (!title || !time || Actions.isMed(title, kind, `${a.notes || ''} . ${a.who || ''}`) || once && (!isKey(a.date) || a.date < tk)) return null;   // she says no herself, with the reason
      return { plain: 1, a: { ...a, time }, text: `${title}, ${this.when(once ? a.date : '', time, days)}. ${t('hrAddQ')}` };
    }
    if (a.type === 'do') {
      const d = Does.get(P2.str(a.id, 40)), time = P2.time(a.time), date = isKey(a.date) ? a.date : ''; if (!d || !d.run || d.ai === false || d.hear || !d.at || !time) return null;
      const on = date || (days.length ? '' : toMin(time) > nowMin() ? tk : addDays(tk, 1));
      return { plain: 1, a: { ...a, time, ...(on ? { date: on } : {}) }, text: `${d.plan || d.name}, ${this.when(on, time, days)}. ${t('hrAddQ')}` };
    }
    return null;
  },
  callYes(q, voice) {
    const c = Call.one(q.a.id); if (!c || this.seal(c) !== q.seal) { q.done = 'old'; return { text: t('sfOld') }; }
    q.done = 'yes'; this.yes = true; let m; try { Soon.voice = !!voice || !!window.Hands?.on; m = Call.go(c); } finally { this.yes = false; }
    if (m?.call?.st === 'go' && Soon.cur?.ck === m.ck && (voice || window.Hands?.on || q.spoken)) Soon.cur.secs = 0;   // one yes is enough: no 3, 2, 1
    return m || { text: t('sfOld') };
  },
  /** yes or no to one of her questions here (a call, a new reminder). voice = the answer was spoken on the website. */
  settle(w, yes, voice) {
    const q = w.q, m = w.m, st = State.get(); let bot;
    if (window.Lock?.on) bot = { text: t('lockNoChange') };
    else if (!yes) { q.done = 'no'; bot = { text: t('hrNothing') }; }
    else if (q.a.type === 'call') bot = this.callYes(q, voice);
    else if (q.a.type === 'plan') {
      const d = Does.get(q.a.id); if (d) { q.done = 'yes'; this.yes = true; try { Does.answer({ d, w: q.a.w }, voice); } finally { this.yes = false; } const l = st.chat[st.chat.length - 1]; if (l && l.role === 'bot') l.askR = true; State.save(); UI.render(); return; }
      q.done = 'old'; bot = { text: t('sfOld') };
    } else {
      const b4 = Actions.snap(), card = Actions.apply([q.a]).cards[0] || { ok: false, text: t('sfOld') }; q.done = card.ok ? 'yes' : 'old'; m.cards = [...(m.cards || []), card];
      if (card.ok && q.visit) FamCheck.confirmed(m, q);
      const ops = Undo.diff(b4); if (ops.length) { if (!(st.undo && st.undo.id === m.undoId && st.undo.ops)) { m.undoId = uid(); st.undo = { id: m.undoId, ops: [] }; } st.undo.ops.push(...ops); }
      Notify.schedule(); bot = { text: card.text };
    }
    const more = Chat.waiting();
    Chat.push({ role: 'bot', local: true, askR: true, ...bot, ...(more ? { tail: more.q.plain ? more.q.text : `${t('msAskT')} ${more.q.text}` } : {}) }); UI.render();
    if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]);
  },
};

/* ---------- the microphone: the guesses come in here, one sentence goes on ---------- */
{ const listen = Mic.listen; Mic.listen = function (onText, onEnd) { return listen.call(this, onText && (text => onText(Heard.take(text))), onEnd); };
  const now = Wait.now; Wait.now = function (text) { return now.apply(this, arguments) || Heard.sos(text); }; }

/* ---------- every sentence passes here first ---------- */
{ const _send = Act.send; Act.send = function () {
  const inp = $('#askInput'); let text = inp ? inp.value.trim() : ''; const n = Heard.now; Heard.now = null; if (!text) return _send.apply(this, arguments);
  let mine = !!(n && n.text === text && Date.now() - n.at < 5000), info = mine ? n : null; const clear = () => { Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; };
  if (Chat.isEmergency(text) || Lost.heard(text)) { Heard.dym = null; Heard.sent = null; Heard.fixing = null; Heard.front(''); return _send.apply(this, arguments); }   // never delayed, never asked about
  if (Heard.dym) {   // the answer to "Did you mean …?"
    const d = Heard.dym, r = window.Lock?.on ? '' : Heard.reply(text, d), voice = Chat.voice || mine; Heard.endDym();
    if (r === 'none') { const v = Chat.voice; clear(); UI.renderAsk(); return Heard.again(v || voice); }
    if (r) { text = d[r]; inp.value = text; mine = true; info = { text, ask: null, others: [], sure: true }; }
  }
  const spoken = Chat.voice || mine;
  if (spoken && info && info.ask && !info.sure && !Heard.waits() && !window.Lock?.on) { const v = Chat.voice; clear(); Heard.fixing = null; Heard.front(''); Heard.ask(info.ask[0], info.ask[1], v); return; }
  const w = Chat.waiting();
  if (w && w.q.plain) {   // her own question about a call or a new reminder
    const yes = Msg.is(text, 'msYes') || Msg.yes(text), no = !yes && (Msg.is(text, 'msNo') || Msg.no(text) || Msg.stop(text));
    if (yes || no) { const v = Chat.voice; clear(); Chat.push({ role: 'me', local: true, askR: true, text }); Heard.settle(w, yes, v); return; }
    w.q.done = 'gone';   // something else was said: that question is over, nothing was done
  }
  if (Heard.fixing) { const f = Heard.fixing; Heard.fixing = null; if (!spoken) Heard.cut(f.m); }   // the fixed words take the place of the wrong ones
  Heard.front('');
  const S = Heard.sent = spoken ? { text, others: Heard.clean(text, info && info.others), busy: true } : null, count = State.get().chat.length; let r;
  Heard.spoke = spoken; Heard.saying = text;
  try { r = _send.apply(this, arguments); } finally { Heard.spoke = false; }
  if (spoken && Himma.front && State.get().chat.length === count && !Agent.busy) Heard.front(text);   // answered on the first page, without a chat
  if (S) { const done = () => { S.busy = false; }; Promise.resolve(r).then(done, done); }
  return r;
}; }
/* the person's spoken words are marked when they come into the chat */
{ const _p = Chat.push; Chat.push = function (m) {
  if (Heard.spoke && m && m.role === 'me' && !m.askR && m.text === Heard.saying) { m.spoke = 1; m.acts = Heard.acts; }
  if (m?.role === 'bot' && m.ai && P2.arr(m.asks).some(q => !q.done && (q.plain || L() === 'en')) && Heard.claimsDone(m.text)) m.text = t('hrFirst');
  return _p.apply(this, arguments);
}; }

/* ---------- what the AI is told about spoken words ---------- */
{ const _c = Agent.context; Agent.context = function (kind = 'full') { const c = _c.apply(this, arguments), s = Heard.sent; if (c && kind === 'full' && s && s.busy) { c.by_voice = true; if (s.others.length) c.other_guesses = s.others; } return c; }; }

/* ---------- spoken words: a new reminder waits for a yes (moving, stopping and medicine are asked in Actions.apply already) ---------- */
{ const _a = Actions.apply; Actions.apply = function (list, o = {}) {
  const s = Heard.sent; if (!o || !o.ask || L() !== 'en' && !s?.busy || window.Lock?.on) return _a.apply(this, arguments);
  const mine = [], rest = []; P2.arr(list).slice(0, 12).forEach(a => { let q = null; try { q = a && typeof a === 'object' ? Heard.askFor(a) : null; } catch (e) { q = null; } if (q && mine.length < 3) mine.push(q); else if (!q) rest.push(a); });
  const out = _a.call(this, rest, o); out.asks = [...P2.arr(out.asks), ...mine]; return out;
};
  /* a yes counts only here: never through the old way, which would not check what was shown */
  const _d = Chat.decide; Chat.decide = function (i, j, yes) { const m = State.get().chat[i], q = m && m.asks && m.asks[j]; if (q && q.plain) { if (!q.done) Heard.settle({ i, j, m, q }, !!yes, false); return ''; } return _d.apply(this, arguments); };
  for (const k of ['chat-yes', 'chat-no']) { const f = Act[k]; Act[k] = function (el) { const m = State.get().chat[+el.dataset.i], q = m && m.asks && m.asks[+el.dataset.j]; if (q && q.plain) { if (!q.done) { if (Speech.speaking && !window.Hands?.on) Speech.stop(); Heard.settle({ i: +el.dataset.i, j: +el.dataset.j, m, q }, k === 'chat-yes', false); } return; } return f.apply(this, arguments); }; }
}
/* Choosing a person or typing a call also needs a yes. The spoken yes skips the countdown. */
{ const _g = Call.go; Call.go = function (c) {
  if ((!Heard.spoke && L() !== 'en') || Heard.yes || window.Lock?.on) return _g.apply(this, arguments);
  const last = State.get().chat.slice().reverse().find(m => m.role === 'bot'), one = !!(c && (L() !== 'en' || OpenQuestion.yes(Does.norm(State.get().chat.slice(-1)[0]?.text || ''))) && last && last.text === t('klSure', { name: this.name(c) }) && last.call && last.call.st === 'which' && last.call.ids.length === 1 && last.call.ids[0] === c.id);   // "Do you want to call Mom?" was asked just now: this is the yes
  const m = _g.apply(this, arguments); if (!m || !m.call || m.call.st !== 'go' || !Soon.cur || Soon.cur.ck !== m.ck) return m;   // a number to tap, a question, no phone: as before
  if (one) { Soon.cur.secs = 0; return m; }
  Soon.end(false); const q = t('hrCallQ', { name: Msg.who(c) || this.name(c) });   // the name and who it is: "Mona (Mom)"
  return { text: '', ck: uid(), priv: 1, stay: 1, say: q, asks: [{ plain: 1, spoken: !!Heard.spoke, a: { type: 'call', id: c.id }, seal: Heard.seal(c), text: q }] };
};
  const _dial = Call.dial; Call.dial = function () { Heard.acts++; return _dial.apply(this, arguments); };
  const _sms = Msg.smsGo; Msg.smsGo = function () { Heard.acts++; return _sms.apply(this, arguments); };
  const _open = Msg.open; Msg.open = function () { Heard.acts++; return _open.apply(this, arguments); };
  /* All English messages use Msg.review. Keep the voice safeguard for other languages. */
  const _f = HelpMore.first; HelpMore.first = function () { return Heard.spoke || _f.apply(this, arguments); };
  /* "the feelings game tomorrow at 9" was spoken: "…, tomorrow at 9 in the morning. Shall I add it?" */
  const _an = Does.answer; Does.answer = function (r, voice) {
    if ((!Heard.spoke && L() !== 'en') || Heard.yes || !r || !r.d || !r.w || !r.w.time || window.Lock?.on) return _an.apply(this, arguments);
    const d = r.d, w = { ...r.w, days: P2.arr(r.w.days) }, tk = todayKey(); if (!w.days.length && !w.date) w.date = toMin(w.time) > nowMin() ? tk : addDays(tk, 1);
    if (!w.days.length && (w.date < tk || w.date === tk && toMin(w.time) <= nowMin())) return _an.apply(this, arguments);   // "That time is over.": she says so
    const q = `${d.plan || d.name}, ${Heard.when(w.date, w.time, w.days)}. ${t('hrAddQ')}`, m = { role: 'bot', local: true, text: '', stay: 1, say: q, asks: [{ plain: 1, a: { type: 'plan', id: d.id, w }, text: q }] };
    Chat.push(m); UI.renderAsk(); if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]); return m;
  };
}

/* ---------- on the screen ---------- */
{ const _h = Chat.html; Chat.html = function (m, i) {
  let x = _h.apply(this, arguments); if (!m) return x;
  if (m.role === 'me') return i === Heard.rep ? x + Heard.repHTML(i) : x;
  // her own questions: her sentence, then Yes and No
  P2.arr(m.asks).forEach((q, j) => { if (!q.plain || q.done) return; x = x.replace(`<b>${h(t('msAskT'))}</b><p dir="auto">${h(q.text)}</p>`, () => `<p dir="auto" class="hrq">${h(q.text)}</p>`).replace(`data-i="${i}" data-j="${j}">${ICON.check}<span>${h(t('msYes'))}</span>`, () => `data-i="${i}" data-j="${j}">${ICON.check}<span>${h(t('yes'))}</span>`); });
  if (!m.text && P2.arr(m.asks).length && m.asks.every(q => q.plain && q.done) && !P2.arr(m.cards).length) x = x.replace(/<\/div>$/, () => `<p dir="auto" class="hrq">${h(m.asks[0].text)}</p></div>`);   // answered: her question stays readable, never an empty bubble
  if (m.dym && Heard.dym && i === State.get().chat.length - 1) x = x.replace(/<\/div>$/, () => Heard.dymHTML() + '</div>');
  return x;
};
  const _r = UI.renderAsk; UI.renderAsk = function () {
    Heard.rep = Heard.repairAt(); const x = _r.apply(this, arguments);
    const f = $('#chat .hrfix'); if (f && f.previousElementSibling?.hidden) f.hidden = true;   // folded away with the older chat
    Heard.frontPaint(); return x;
  };
  /* the question is read as it stands: "Swimming, tomorrow at 4 in the afternoon. Shall I add it?" */
  const _s = Chat.say; Chat.say = function (m, tapped) { const q = m && !m.local && m.ai && !tapped && P2.arr(m.asks).find(x => !x.done); if (q && q.plain) return Speech.nice([Chat.words(m), q.text].filter(Boolean).join(' '), null, tapped, m); return _s.apply(this, arguments); };
}
Act['hr-pick'] = el => Heard.choose(el.dataset.k);
Act['hr-again'] = el => {
  if (window.Lock?.on) return; const i = +el.dataset.i, m = i >= 0 ? State.get().chat[i] : null; Heard.fixing = null; Heard.hush();
  if (i < 0) { Heard.front(''); Himma.back(); } else { if (!m || !m.spoke) return; Heard.cut(m); UI.renderAsk(); }
  setTimeout(() => Heard.listen(), 60);   // she listens at once
};
Act['hr-fix'] = el => {
  if (window.Lock?.on) return; const i = +el.dataset.i, m = i >= 0 ? State.get().chat[i] : null, text = i < 0 ? Heard.frontSaid : m && m.spoke ? m.text : ''; if (!text) return;
  Heard.hush(); Heard.front(''); Act['hm-type'](); Heard.fixing = m ? { m } : null;
  const inp = $('#askInput'); inp.value = text; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus({ preventScroll: true }); try { inp.setSelectionRange(text.length, text.length); } catch (e) { }
};

/* ---------- Settings, Voice: My English ---------- */
function engRow() {
  if (L() !== 'en') return null; const d = document.createElement('div'); d.className = 'waitrow engrow';
  d.innerHTML = `<b>${h(t('hrEngT'))}</b><span>${h(t('hrEngS'))}</span>${Heard.engHTML(Heard.mine())}`; return d;
}
Act['hr-eng'] = el => { Heard.set(el.dataset.v); $$('[data-act=hr-eng]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === el.dataset.v))); buzz(20); try { if (window.HimmaAndroid && typeof HimmaAndroid.offlineCheck === 'function' && State.get().onboarded) HimmaAndroid.offlineCheck(Heard.ear()); } catch (e) { } };
/* by voice: "My English is Philippines", "I speak Indian English" */
{ const W = { 'en-PH': 'philippines?|philippine|filipino|filipina|pinoy|tagalog', 'en-IN': 'india|indian', 'en-GB': 'uk|u k|british|britain|england|english english', 'en-US': 'us|u s|usa|america|american|united states' }, ANY = Object.values(W).join('|'), of = x => Object.keys(W).find(k => new RegExp(`^(?:${W[k]})$`).test(x)) || '';
  const RE = [new RegExp(`^(?:(?:please )?(?:set|change|make|put) )?my (?:english|accent)(?: accent)?(?: is| to| as)?(?: from| like)?(?: the)? (${ANY})(?: english| accent)?$`), new RegExp(`^i (?:speak|talk|have)(?: in)?(?: an?| with an?)? (${ANY}) (?:english|accent)$`), new RegExp(`^(?:i am|im|i come) from(?: the)? (${ANY})$`)];
  Does.setting('my-english', 'My English', 'My English is Philippines', s => { for (const r of RE) { const m = r.exec(s); if (m && of(m[1])) return { v: of(m[1]) }; } return null; },
    (S, a) => { S.myEnglish = a.v; Heard.fell = false; return `OK. I listen for English from ${{ 'en-PH': 'the Philippines', 'en-IN': 'India', 'en-GB': 'the UK', 'en-US': 'the US' }[a.v]} now.`; }); }

/* ---------- the first start: the page comes after the code, before the name ---------- */
{ const set = Act['set-lang']; Act['set-lang'] = function (el) { const first = !State.get().onboarded, at = Onboard.step; if (first && at === 0) Heard.picked = true; const r = set.apply(this, arguments); if (first && at === 'lang') $('#obRoot [data-act=set-lang][aria-pressed=true]')?.focus({ preventScroll: true }); Heard.tell(); return r; };
  const next = Act['ob-next']; Act['ob-next'] = function () { if (Onboard.step === 'lang' && L() === 'en') { const S = State.get().settings; if (!Heard.ENG.includes(S.myEnglish)) { S.myEnglish = Heard.guess(); State.save(); } } return next.apply(this, arguments); }; }

/* ---------- start ---------- */
{ const go = () => { const st = State.get(); if (!st) return; if (st.chat.some(m => m.dym)) { st.chat = st.chat.filter(m => !m.dym); State.save(); } Heard.tell(); };   // a question from the last visit is over
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(go, 0)); else setTimeout(go, 0); }
