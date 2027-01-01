/* Himmapod: people to call, "Call my mom", the phone's alarm and timer, and "Put this in my calendar".
   Everything here is understood on the phone (Does.hear): names, numbers and titles never go to the AI, and only the phone's own voice reads them (priv).
   Soon    = the few seconds before something opens. Leaving the page, locking the phone, a tap elsewhere, "stop" or "no" ends it.
   Call    = who is meant (relation or name), the card with 3, 2, 1 and STOP, and the call. Emergency and short numbers are only buttons: never a countdown.
   Pick    = contacts from the phone: only the ones that the person picks. Then "Who is Sara?" with big buttons, because "Call my mom" needs it.
   Clock   = alarm and timer (Android app). The phone's clock has no date: only the next time, or repeated days. Else a Himmapod reminder.
   CalAdd  = the phone's calendar opens filled in, the PERSON presses Save. The name of a medicine is asked about first.
   Android: Calls.kt. Every call to it has a typeof check: old apps stay on phones. What a message shows is in m.call, m.ala, m.cal; m.ck is its key. */
Object.assign(STR.en, {
  klPick: 'Add from my phone', klHand: 'Add by hand', klPriv: 'Only the people you pick are saved.', klPeopleN: 'Then say: “Call my mom”.',
  klWho: 'Who is {name}?', klNum: 'Which number of {name}?', klOther: 'Who is this person to you?', klSkip: 'Skip', klNext: '{a} of {b}', klSaved: 'Saved', klMore: 'Add another', klDone: 'Done', klNoTel: '{name} has no phone number, so I did not save it.', klPickBad: 'I could not open your contacts. Please add the person by hand.',
  klCalling: 'Calling {name}.', klIn: 'Calling in {n}…', klStop: 'STOP', klGreen: 'Then press the green button in your phone.', klFrom: 'From your contacts', klNot: 'OK. I did not call {name}.', klNotS: 'OK. I did not call.', klNow: 'Call now', klAgain: 'Call again', klOpen: 'Your phone is open with {name}. Press the green button to call.', klNoCall: 'I could not open the phone. Here is the number.', klNoPhone: 'This device cannot make calls. Here is the number.', klCopy: 'Copy the number',
  klWhich: 'Which one?', klSure: 'Do you want to call {name}?', klAsk: 'Who do you want to call?', klNone: 'I do not know {name} yet.', klNoKin: 'I do not have a number for {name} yet.', klEmpty: 'I do not have any phone numbers yet.', klFind: 'Find in my phone', klType: 'Type the number', klSee: 'My people', klStay: 'Phone numbers never go to the AI.', klTap: 'Tap the button to call {name}.', klFire: 'Fire and rescue', klThis: 'this number', klPol: 'Opening the emergency card. Tap “Call 999”.',
  klPerm: 'May I start calls for you? Your phone asks one time.', klPermY: 'Yes, start calls', klPermN: 'No, I press the button', klPermNo: 'OK. You press the green button yourself.', klSelfT: 'Himma starts the call', klSelfS: 'Off: you press the green button in your phone.', klAllow: 'Please tap Allow.',
  klAlW: 'What time?', klAlAp: '{time}: in the morning or in the evening?', klAlGo: 'Opening your clock: {when}. Please check it there.', klAlWeb: 'A website cannot set your phone’s alarm. I can remind you here while the app is open.', klAlOld: 'This version of the app cannot set an alarm. I can remind you here.', klAlNone: 'I found no clock app that I can open. I can remind you here.', klAlDate: 'Your phone’s alarm has no date. It would ring {next}. I can remind you here on {day}.', klRem: 'Remind me here', klRemOk: 'OK. I remind you here while the app is open.', klRemPh: 'OK. I remind you on this phone.', klAlT: 'Alarm', klWake: 'Wake up', klTiT: 'Timer', klTiGo: 'Opening your clock: timer, {time}.', klTiWeb: 'A website cannot start your phone’s timer. I can remind you here in {time}.', klTiShort: 'A website cannot start your phone’s timer.', klTiEnd: 'The time is over', klPast: 'That time is over. Please say another time.', klEvery: 'every day',
  klCaGo: 'Opening your calendar. Please check it, then press Save.', klCaWeb: 'Ready for your calendar. Choose one, then press Save.', klCaG: 'Google Calendar', klCaF: 'Calendar file', klCaWhat: 'What shall I put in your calendar?', klCaWhich: 'Which one shall I put in your calendar?', klCaWhen: 'When is it?', klCaMed: 'The medicine name will be in your calendar. OK?', klCaY: 'Yes, add it', klCaN: 'No', klCaNo: 'OK. I did not add it.', klCaDay: 'All day', klCaOne: 'Only this one day.', klCaBad: 'I could not open your calendar.',
});

/* ===================== the seconds before something opens ===================== */
const Soon = {
  cur: null, timer: 0, voice: false, was: 0,
  STOP: /\b(?:stop|no|nope|cancel|wait|dont|not|wrong|never ?mind|hang up)\b/,
  stopish(x) { return this.STOP.test(Does.norm(x)); },
  /** o = { ck: key of the message, secs, fire, off } . By voice: she finishes her sentence first. */
  arm(o) { this.end(false); this.cur = { ...o, voice: this.voice, t0: Date.now(), at: 0, heard: false }; this.voice = false; this.timer = setInterval(() => this.tick(), 100); },
  left() { const c = this.cur; return !c ? 0 : !c.at ? c.secs : Math.max(1, Math.ceil((c.at - Date.now()) / 1000)); },
  here(c) { return UI.tab === 'ask' && !Himma.front && !document.hidden && !UI.sheetOpen && !window.Lock?.on && !$('#ecard').classList.contains('show') && State.get().chat.slice(-1)[0]?.ck === c.ck; },
  tick() {
    const c = this.cur; if (!c) return; if (!this.here(c)) { this.end(true); return; }
    if (c.call && !c.seen && $('.klcall.live')) this.show(c);
    if (!c.at) { if (Speech.speaking) c.heard = true; const age = Date.now() - c.t0; if (c.voice && (c.heard ? Speech.speaking && age < 12000 : !Quiet.on && age < 1500)) return; c.at = Date.now() + c.secs * 1000; }
    if (Date.now() >= c.at) { clearInterval(this.timer); this.cur = null; this.hush(); c.fire(); return; }
    const e = $('#chat .klnum'), x = c.call && t('klIn', { n: this.left() }); if (e && x && e.textContent !== x) e.textContent = x;
  },
  /** STOP is always on the screen, also with the biggest letters */
  show(c) { c.seen = true; const r = $('.klcall.live .klstop').getBoundingClientRect(), low = Math.min($('#composer')?.getBoundingClientRect().top || innerHeight, innerHeight); if (r.bottom > low - 10 || r.top < 60) scrollBy({ top: Math.round(r.bottom - low + 22), behavior: 'instant' }); },
  /** one microphone and one voice: both are closed before another app opens */
  hush() { if (window.Hands?.on) Hands.stop(); Talk.end(); if (Mic.active) Mic.listen(); Speech.stop(); },
  end(told) { const c = this.cur; clearInterval(this.timer); this.cur = null; if (c && told) { this.was = Date.now(); c.off?.(); } return !!c; },
  /** something was said in the seconds before a call. true = it was "stop" */
  said(x) { if (!this.stopish(x)) return false; if (this.cur?.call) { this.end(true); return true; } return Date.now() - this.was < 5000; },
};
document.addEventListener('click', e => { if (Soon.cur && e.isTrusted && !e.target.closest?.('.klcall.live') && e.target.closest?.('button,a,input,textarea,summary,[data-act]')) Soon.end(true); }, true);
document.addEventListener('keydown', e => { if (Soon.cur && (e.key === 'Escape' || e.isTrusted && e.target.id === 'askInput')) Soon.end(true); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) Soon.end(true); });
{ const _w = Live.words; Live.words = function (x) { if (Soon.cur?.call && Soon.stopish(x)) Soon.end(true); return _w.apply(this, arguments); };   // "stop" counts as soon as it is heard
  const _t = Talk.heard; Talk.heard = function (x) { if (Soon.said(x)) { Talk.end(); if (!Quiet.on) Speech.speak(t('klNotS')); return true; } return _t.apply(this, arguments); };
  if (window.Hands) { const _h = Hands.heard, _c = Hands.cutIn; Hands.heard = async function (x) { if (this.on && Soon.said(x)) { this.say(t('klNotS'), () => this.listen()); return; } return _h.apply(this, arguments); }; Hands.cutIn = function () { if (Soon.cur?.call) Soon.end(true); return _c.apply(this, arguments); }; }
  const _n = Speech.nice; Speech.nice = function (text, done, tapped, reply) { return reply?.priv ? Speech.speak(text, done, reply) : _n.apply(this, arguments); };   // names, numbers and titles: only a voice of this device
  const _p = Chat.push; Chat.push = function (m) { const r = _p.apply(this, arguments); if (m?.ck && m.day) delete m.day; return r; };
  const _s = Act.send; Act.send = function () {
    const text = ($('#askInput')?.value || '').trim(); if (!text || Agent.busy) return _s.apply(this, arguments); const by = Chat.voice || !!window.Hands?.on;
    const say = m => { const v = Chat.voice; Chat.voice = false; const i = $('#askInput'); i.value = ''; i.style.height = 'auto'; Himma.leave(); Chat.push({ role: 'me', local: true, text }); Chat.push({ role: 'bot', local: true, priv: 1, text: m }); UI.renderAsk(); if (v) Chat.saySoon(State.get().chat.slice(-1)[0]); };
    if (Soon.cur) { const call = !!Soon.cur.call; Soon.end(true); if (call && Soon.stopish(text)) return say(t('klNotS')); }
    const emer = Chat.isEmergency(text) || Lost.heard(text); Soon.voice = by;
    if (!emer && !Msg.live() && !Task.waits()) {
      if (window.Lock?.on) { if (Call.hear(Does.norm(text), text)) return say(t('doLock')); }
      else if (Himma.pending || Chat.waiting()) { const r = Does.hear(text); if (r && ['call', 'alarm', 'timer', 'cal-add'].includes(r.d.id)) { const v = Chat.voice; Chat.voice = false; const i = $('#askInput'); i.value = ''; i.style.height = 'auto'; Himma.leave(); Chat.push({ role: 'me', local: true, text }); return Does.answer(r, v); } }
    }
    return _s.apply(this, arguments);
  }; }

/* ===================== who is meant, and the call ===================== */
const Call = {
  REL: ['Mom', 'Dad', 'Sister', 'Brother', 'Wife', 'Husband', 'Therapist', 'Doctor', 'School', 'Friend', 'Other'],
  KIN: { Mom: 'mother|mom|mum|mommy|mummy|mama|mamma|mam|ma|nanay|inay|nay|ummi|umma|ummy|ammi|amma|yumma', Dad: 'father|dad|daddy|papa|pappa|baba|tatay|itay|tay|abi|abu|abbu|abba|appa|pops|yuba', Sister: 'sister|sis|ate|ukhti', Brother: 'brother|bro|kuya|akhi', Wife: 'wife', Husband: 'husband|hubby', Son: 'son', Daughter: 'daughter', Grandmother: 'grandmother|grandma|granny|grandmom|lola|teta', Grandfather: 'grandfather|grandpa|granddad|lolo|jiddo', Aunt: 'aunt|auntie|aunty|tita|khala', Uncle: 'uncle|tito', Cousin: 'cousin', Friend: 'friend', Therapist: 'therapist', Doctor: 'doctor|dr|doc', School: 'school', Teacher: 'teacher', Carer: 'carer|caregiver|nanny|helper|nurse', Driver: 'driver', Coach: 'coach|trainer', Neighbour: 'neighbour|neighbor', Boss: 'boss|manager' },
  CLOSE: ['Mom', 'Dad', 'Sister', 'Brother', 'Wife', 'Husband', 'Son', 'Daughter', 'Grandmother', 'Grandfather', 'Aunt', 'Uncle', 'Cousin'],
  digits(p) { return dial(p || '').replace(/\D/g, ''); },
  /** 998, 999, 997 and every other number of 3 or 4 digits, also with a country or area code in front: only a button to tap */
  sos(p) { const d = this.digits(p).replace(/^(?:00)?971/, '').replace(/^0+/, ''); return d.length <= 4; },
  people() { return State.get().contacts.filter(c => this.digits(c.phone).length >= 3); },
  one(id) { return State.get().contacts.find(c => c.id === id) || null; },
  name(c) { return Msg.bare(c) || Msg.rel(c); },
  native() { return !!Native && typeof Native.call === 'function' && typeof Native.callState === 'function'; },
  state() { try { return this.native() ? Native.callState() : ''; } catch (e) { return ''; } },
  /** can this device call? A computer cannot: it shows the number */
  can() { return Native ? this.state() !== 'none' : !!navigator.userAgentData?.mobile || /Android|iPhone|iPod|Mobile/i.test(navigator.userAgent); },
  self() { return this.state() === 'ok' && State.get().settings.callSelf === true; },

  /* ---- the words ---- */
  kin(w) { return Object.keys(this.KIN).find(k => new RegExp(`^(?:${this.KIN[k]})$`).test(w)) || ''; },
  /** the relations in the words of a contact. sure = nothing else is said ("Mom", not "Sami's mom" or "mother in law") */
  rels(c) { const r = Does.norm(Msg.rel(c)) || Does.norm(c.name), w = r.replace(/^my /, '').split(' '), k = w.map(x => this.kin(x)).filter(Boolean); return { r, k, sure: w.length === 1, law: /\bin law\b/.test(r) }; },
  /** how a name sounds: Shama, Shamma and Shema are written the same */
  sound(x) { return x.normalize('NFD').replace(/\p{M}/gu, '').replace(/ph/g, 'f').replace(/kh|ck|q|c(?!h)/g, 'k').replace(/z/g, 's').replace(/ee|ie|y|i/g, 'i').replace(/oo|ou|u|o/g, 'u').replace(/e/g, 'a').replace(/(.)\1+/g, '$1').replace(/(?<=.)h$|(?<=[aiu])h(?=[^aiu])/g, ''); },
  far(a, b) { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } } return d[b.length]; },
  one1(l) { const s = new Set(); return l.filter(c => { const k = P2.wa(c.phone) || this.digits(c.phone); return !s.has(k) && s.add(k); }); },
  find(q0) {
    const all = this.people(); let q = q0.replace(/^(?:(?:my|the|our|his|her|their) )+/, ''); const nm = c => Does.norm(this.name(c));
    if (/^(?:family|people|contacts|parents|mom and dad|mum and dad|mother and father)$/.test(q)) { const two = !/family|people|contacts/.test(q); return { all: true, list: two ? all.filter(c => { const r = this.rels(c); return r.sure && (r.k[0] === 'Mom' || r.k[0] === 'Dad'); }) : all }; }
    const said = all.filter(c => Does.norm(Msg.rel(c)) === q || Does.norm(Msg.rel(c)) === q0); q = q.replace(/^(?:sons?|daughters?|childs?|kids?|boys?|girls?|childrens?|speech|physio|physical|occupational|family|best) (?=\S)/, '');
    const w = q.split(' '), k = this.kin(w[0]);
    if (k && w.length === 1) {
      const by = all.map(c => ({ c, r: this.rels(c) })).filter(x => x.r.k.includes(k) && !x.r.law), sure = by.filter(x => x.r.sure).map(x => x.c), named = all.filter(c => nm(c) === q), l = this.one1(said.length ? said : [...new Set([...sure, ...named])]);
      return l.length ? { list: l, kin: k } : { list: this.one1(by.map(x => x.c)), kin: k, ask: true };   // only "Sami's mom" fits: she asks
    }
    if (said.length) return { list: this.one1(said) };
    if (k) { const rest = w.slice(1).join(' '), l = all.filter(c => this.rels(c).k.includes(k) && ` ${nm(c)} `.includes(` ${rest} `)); if (l.length) return { list: this.one1(l), kin: k }; }
    const full = all.filter(c => nm(c) === q); if (full.length) return { list: this.one1(full) };
    const part = all.filter(c => ` ${nm(c)} `.includes(` ${q} `)); if (part.length) return { list: this.one1(part) };
    const s = this.sound(q), like = all.filter(c => [nm(c), nm(c).split(' ')[0]].some(n => { const x = this.sound(n); return x && (x === s || Math.min(x.length, s.length) >= 4 && this.far(x, s) <= 1); })); return { list: this.one1(like), like: true };
  },
  BE: '^(?:(?:please|pls|hey|hi|himma|hima|ok|okay|can you|could you|would you|will you|can we|can i|i want to|i wanna|i need to|i would like to|id like to|i have to|lets|help me(?: to)?|now|just|go and) )*',
  /* A microphone gets small words wrong ("when you call someone" for "can you call someone") and people add some ("um", "for me", a word twice).
     tidy takes those away. LEAD is one wrong small word in front of "call": then she is not fully sure, so she never starts the call by herself:
     she shows the people as big buttons, or asks "Do you want to call Mom?" (maybe). A question ("when do you call the doctor?", "who called me")
     or a message ("tell Mom to call me") is never a call. */
  V: '(?:call|ring|phone|dial|telephone)',
  tidy(s) {
    return String(s || '').replace(/\b(?:uh+|erm+|ehm+|hmm+|mm+)\b/g, ' ').replace(new RegExp(`\\b(?:um+|er+|ah+|well|you know|i mean)\\b(?=(?: \\w+){0,3} ${this.V}\\b)`, 'g'), ' ').replace(new RegExp(`\\blike(?= ${this.V}\\b)`, 'g'), ' ')   // "um" only in front of "call": Um Ali is a name
      .replace(/\s+/g, ' ').trim().replace(/\b([a-z]{2,})(?: \1\b)+/g, '$1').replace(/(?: (?:please|pls|for me|for us|now|right now|thanks|thank you|okay|ok|himma|if you can|can you|could you))+$/, '').trim();
  },
  LEAD: /^(?:(?:when|then|than|and|so|but|ken|kan|will|would) (?:you|u) |(?:when|then|than|and|so|but|can|could) |(?:i|you|we) can |when you can )(?=(?:please )?(?:call|ring|phone|dial)\b)/,
  hear(s0, raw) {
    const s = this.tidy(s0), a = this.hear1(s, raw); if (a) return a;
    const m = this.LEAD.exec(s), b = m ? this.hear1(s.slice(m[0].length), raw, true) : null;
    if (!b || b.none) return null;   // only people she knows: everything else goes on as before
    const last = State.get().chat.slice(-1)[0], asked = last?.role === 'bot' && last.call?.st === 'which' ? last.call.ids : [];
    return b.ids?.length === 1 && !b.ask && asked.includes(b.ids[0]) ? { id: b.ids[0] } : { ...b, maybe: true };   // she had just asked "Who do you want to call?": then the name is the answer
  },
  hear1(s, raw, again) {
    const last = State.get().chat.slice(-1)[0], m = !again && last?.role === 'bot' ? last.call : null;
    if (m?.st === 'perm') { if (Msg.is(raw, 'klPermY') || Msg.yes(raw)) return { perm: true, m }; if (Msg.is(raw, 'klPermN') || Msg.no(raw)) return { perm: false, m }; }
    if (m?.st === 'which' && !window.Lock?.on) {
      if (Msg.no(raw) || Msg.stop(raw)) return { off: true }; if (m.ids.length === 1 && (Msg.yes(raw) || /^(?:yes|yeah|yep|ok|okay|sure|call)(?: please)?$/.test(s))) return { id: m.ids[0] }; const n = [/^(?:the )?(?:first|1st|number one)(?: one)?$/, /^(?:the )?(?:second|2nd|number two)(?: one)?$/, /^(?:the )?(?:third|3rd|number three)(?: one)?$/].findIndex(r => r.test(s)); if (n >= 0 && m.ids[n]) return { id: m.ids[n] };
      const l = this.find(s.replace(new RegExp(this.BE + '(?:call |ring |phone )?'), '')).list.filter(c => m.ids.includes(c.id)); if (l.length === 1) return { id: l[0].id };
    }
    let x, soft = false, q = '';
    if (new RegExp(this.BE + '(?:make a (?:phone )?call|call|(?:call|ring|phone) (?:someone|somebody|some one|some body|anyone|anybody|a person)(?: (?:in|from|of) (?:my|the|our) (?:family|people|contacts|list))?|(?:talk|speak) to (?:someone|somebody) in my family)(?: please)?$').test(s)) return { all: true };
    if ((x = new RegExp(this.BE + '(?:call up|call|ring up|ring|phone|dial|telephone|make a (?:phone )?call (?:to|with)|start a (?:phone )?call (?:to|with)|have a (?:phone )?call with) (.+)$').exec(s)) || (x = new RegExp(this.BE + 'give (.+?) a (?:call|ring)(?: please| now)*$').exec(s))) q = x[1];
    else if (x = new RegExp(this.BE + '(?:talk|speak) (?:to|with) (.+)$').exec(s)) { q = x[1]; soft = true; } else return null;
    q = q.replace(/(?: (?:please|now|right now|right away|again|back|for me|on the phone|by phone|himma))+$/, '').replace(/^an? (?=friend)/, '');
    if (/^(?:the )?(?:police|999)$/.test(q)) return { police: true }; if (/^(?:the )?(?:fire (?:brigade|department|station|fighters?|service)|firefighters?|firemen)$/.test(q)) return { n: '997', fire: true };
    if (/^\+?[\d ]{3,}$/.test(q)) return { n: Msg.digits(q) }; if (/^(?:him|her|them)$/.test(q)) return { all: true };
    if (!q || q.split(' ').length > 5 || /^(?:me|you|us|it|this|that|these|those|an?|off|out|later|cent(?:er|re)|for|when|if|in|on|at|of|to|number|numbers|book|case|calls?|bill|is|was|has|does|history|log|tone|battery|and|or|someone|somebody|anyone|people about)\b/.test(q) || /\b(?:about|because|tell|say|ask|that|whatsapp|video|ambulance|emergency|not|dont)\b/.test(q) || Does.when(q).any) return null;
    const f = this.find(q); if (f.list.length || f.all) return { ...(f.all ? { all: true, ids: f.list.map(c => c.id) } : { ids: f.list.map(c => c.id), ask: f.ask, ...(f.like || f.ask ? { like: true, q } : {}), rel: f.ask ? f.kin : '' }) };   // like = only sounds the same: book.js looks in the phone contacts too
    if (f.kin) return soft && !this.CLOSE.includes(f.kin) ? null : { none: f.kin, rel: f.kin, q }; if (/\band\b/.test(q)) return null;
    const bare = q.replace(/^(?:my|our) /, ''); if (/^the\b/.test(bare) || bare.split(' ').length > 3 || /\b(?:tamm|dubainow|uber|careem|taxi|cab|bank|hospital|clinic|pharmacy|restaurant|hotel|shop|office|cent(?:er|re)|service|support|customer|help ?line|company|embassy|rta|dewa|etisalat|himma(?:pod)?|god|ai|robot)\b/.test(bare)) return Book.on() && !/^(?:the )?(?:taxi|cab|god|ai|robot|himma(?:pod)?)$/.test(bare) ? { none: bare, q, shy: true } : null;   // "the clinic": only when the phone contacts have it (book.js)
    const as = bare.split(' ').map(y => (String(raw).match(/[\p{L}\p{M}'’-]+/gu) || []).find(z => Does.norm(z) === y) || y), big = as.every(y => /^\p{Lu}/u.test(y) || !/\p{Ll}/u.test(y)); if (soft && !big) return null;   // "I want to talk to doctors": not a name
    return { none: as.map(y => y.slice(0, 1).toUpperCase() + y.slice(1)).join(' ').slice(0, 40), q };
  },

  /* ---- the answer ---- */
  msg(text, call, more = {}) {
    if (call.st === 'tap' && window.VoiceFirst?.on()) more.say = 'I have not placed a call. Your phone needs you to confirm the call.';
    return { text, ck: uid(), priv: 1, stay: 1, call, ...more }; },
  answer(a) {
    const C = this.people();
    if (a.off) return { text: t('klNotS'), stay: 1, priv: 1 };
    if (a.perm !== undefined) { if (a.perm) { this.ask(a.m); return { text: t('klAllow'), stay: 1 }; } State.get().settings.callSelf = false; State.save(); return a.m.id ? this.go(this.one(a.m.id)) : { text: t('klPermNo'), stay: 1 }; }
    if (a.n) {
      const me = State.get().chat.slice(-1)[0], short = this.sos(a.n), num = Msg.phone(a.n) || a.n; if (!short && me?.role === 'me') me.text = me.text.replace(/\+?\d[\d\s-]{3,}\d/, '•••' + a.n.slice(-3));
      const who = a.fire ? t('klFire') : short ? a.n : t('klThis'); return this.msg(this.can() ? t('klTap', { name: who }) : t('klNoPhone'), { st: this.can() ? 'tap' : 'num', n: num, name: a.fire ? t('klFire') : '' });
    }
    if (a.none) return this.none(a.none, a.rel);
    if (a.all) { const l = a.ids?.length ? C.filter(c => a.ids.includes(c.id)) : C; return this.list(l); }
    const l = a.id ? C.filter(c => c.id === a.id) : C.filter(c => a.ids.includes(c.id)); if (!l.length) return this.list(C); if (l.length > 1 || a.ask) return this.which(l); return a.maybe ? this.sure(l[0]) : this.go(l[0]);
  },
  list(l) {
    if (!l.length) return this.msg(t('klEmpty'), { st: 'new' });
    const extra = {};
    if (window.VoiceFirst?.on()) {
      const names = l.slice(0, 3).map(c => Msg.who(c));
      extra.say = 'Who do you want to call? You can say ' + names.join(', or ') + '.';
    }
    return this.msg(t('klAsk'), { st: 'which', ids: l.slice(0, 12).map(c => c.id) }, extra);
  },
  which(l) { const n = l.slice(0, window.VoiceFirst?.on() ? 3 : 6).map(c => Msg.who(c)); return this.msg(t('klWhich'), { st: 'which', ids: l.slice(0, 6).map(c => c.id) }, { say: `${t('klWhich')} ${n.slice(0, -1).join(', ')}${n.length > 1 ? ` ${t('hfOr')} ` : ''}${n[n.length - 1]}?` }); },
  /** not fully sure that a call was asked for: one short question, the person as a big button. Nothing starts by itself. */
  sure(c) { const x = t('klSure', { name: this.name(c) }); return { ...this.msg(x, { st: 'which', ids: [c.id] }, { say: x }), choices: [t('klCaN')] }; },
  none(name, rel) { const low = rel ? (/^(?:Doctor|Therapist|School|Teacher|Carer|Driver|Coach|Boss|Neighbour|Friend|Cousin|Son|Daughter|Wife|Husband|Sister|Brother)$/.test(rel) ? 'your ' : '') + (/^(?:Mom|Dad)$/.test(rel) ? rel : rel.toLowerCase()) : name; return this.msg(t(rel ? 'klNoKin' : 'klNone', { name: low }), { st: 'new', name: rel ? '' : name, rel: rel || '' }); },
  /** one person: the emergency button, the number, the one question about the permission, or 3, 2, 1 */
  go(c) {
    if (!c) return this.list(this.people()); const name = this.name(c);
    if (!this.can()) return this.msg(t('klNoPhone'), { st: 'num', id: c.id }); if (this.sos(c.phone)) return this.msg(t('klTap', { name }), { st: 'tap', id: c.id });
    if (this.state() === 'ask' && State.get().settings.callSelf === undefined) return { ...this.msg(t('klPerm'), { st: 'perm', id: c.id }), choices: [t('klPermY'), t('klPermN')] };
    const m = this.msg(t('klCalling', { name }), { st: 'go', id: c.id }, this.self() ? {} : { say: window.VoiceFirst?.on() ? 'Opening the phone for ' + name + '. Your phone needs you to confirm the call.' : `${t('klCalling', { name })} ${t('klGreen')}` });
    Soon.arm({ ck: m.ck, secs: 3, call: true, fire: () => this.dial(m.ck), off: () => this.mark(m.ck, 'off', t('klNot', { name })) }); return m;
  },
  at(ck) { return State.get().chat.find(m => m.ck === ck && m.call) || null; },
  mark(ck, st, text) { const m = this.at(ck); if (!m) return; m.call.st = st; if (text) { m.text = text; delete m.say; } State.save(); if (UI.tab === 'ask') UI.renderAsk(); },
  /** the call itself. A short number never comes here without a tap (tel: link), and the app checks it again. */
  dial(ck) {
    const m = this.at(ck), c = m && this.one(m.call.id); if (!c || window.Lock?.on) return; const n = dial(c.phone), name = this.name(c); if (this.sos(n)) { this.mark(ck, 'tap', t('klTap', { name })); return; } buzz(30);
    let r = ''; if (this.native()) { try { r = Native.call(n, this.self()); } catch (e) { r = 'bad'; } } else { this.tel(n); r = 'dial'; }
    if (r === 'call') this.mark(ck, 'did', t('klCalling', { name })); else if (r === 'dial') this.mark(ck, 'did', window.VoiceFirst?.on() ? 'The phone is open for ' + name + '. You still need to confirm the call.' : t('klOpen', { name })); else this.mark(ck, 'num', t('klNoCall'));
  },
  tel(n) { location.href = 'tel:' + n; },
  say(m) { if (UI.tab !== 'ask') UI.go('ask'); Chat.push({ role: 'bot', local: true, ...m }); Himma.leave();   // first the page: what is in the chat before UI.go is folded away, and STOP must be on the screen
    UI.renderAsk(); },
  ask(m) { this.asking = m; setTimeout(() => { try { Native.askCall(); } catch (e) { this.answered(false); } }, 60); },
  answered(ok) { const m = this.asking; this.asking = null; State.get().settings.callSelf = !!ok; State.save(); if (!m) { UI.render(); return; } if (window.Lock?.on) return; Soon.voice = false; if (m.id) this.say(this.go(this.one(m.id))); },

  html(m, i) {
    const o = m.call, c = o.id ? this.one(o.id) : null, live = Soon.cur?.ck === m.ck, B = (act, label, cls = '', data = '') => `<button type="button" class="btn block ${cls}" data-act="${act}" ${data}>${h(label)}</button>`;
    if (o.st === 'perm') return ''; if (o.st === 'which') { const l = o.ids.map(x => this.one(x)).filter(Boolean); return `<div class="klcard klpeople" role="group" aria-label="${h(t('klWhich'))}">${l.map(x => this.sos(x.phone) ? `<a class="btn block klsos" href="tel:${h(dial(x.phone))}"><b dir="auto">${h(this.name(x))}</b><small>${h(dial(x.phone))}</small></a>` : `<button type="button" class="btn block" data-act="kl-one" data-id="${h(x.id)}"><b dir="auto">${h(Msg.bare(x))}</b>${this.sub(x, l) ? `<small dir="auto">${h(this.sub(x, l))}</small>` : ''}</button>`).join('')}</div>`; }
    if (o.st === 'new') return `<div class="klcard">${Pick.can() ? B('kl-pick', t('klFind'), 'primary', `data-i="${i}"`) : ''}${B('kl-type', t('klType'), Pick.can() ? '' : 'primary', `data-i="${i}"`)}${this.people().length ? B('do-family', t('klSee')) : ''}<p>${h(t('klStay'))}</p></div>`;
    const n = c ? dial(c.phone) : o.n || ''; if (!n) return ''; const head = `<b class="klname" dir="auto">${h(c ? this.name(c) : o.name || '')}</b>`;
    if (o.st === 'num') return `<div class="klcard">${head}<b class="kltel" dir="ltr">${h(n)}</b>${B('kl-copy', t('klCopy'), 'primary', `data-n="${h(n)}"`)}</div>`;
    if (o.st === 'tap') return `<div class="klcard">${this.sos(n) ? '' : head}<a class="btn block ${this.sos(n) ? 'klsos' : 'primary'}" href="tel:${h(n)}">${ICON.phone}<b dir="auto">${h((c ? this.name(c) : o.name) || '')}</b><span dir="ltr">${h(n)}</span></a></div>`;
    const rel = c && Msg.rel(c), sub = `<p>${h(rel && Does.norm(rel) !== Does.norm(this.name(c)) ? rel : t('klFrom'))}</p>`;
    if (live) return `<div class="klcard klcall live">${head}${sub}${Soon.cur.secs ? `<div class="klnum" role="timer">${h(t('klIn', { n: Soon.left() }))}</div>` : ''}<button type="button" class="btn block klstop" data-act="kl-stop">${h(t('klStop'))}</button>${this.self() ? '' : `<p>${h(t('klGreen'))}</p>`}</div>`;
    return `<div class="klcard">${head}${sub}${B('kl-now', t(o.st === 'did' ? 'klAgain' : 'klNow'), '', `data-k="${h(m.ck)}"`)}</div>`;
  },
  /** under the name: the relation, and the last digits when two look the same */
  sub(c, l) { const r = Msg.rel(c), same = l.filter(x => x.id !== c.id && Msg.norm(Msg.who(x)) === Msg.norm(Msg.who(c))).length; return [r && r.toLowerCase() !== Msg.bare(c).toLowerCase() ? r : '', same ? '…' + this.digits(c.phone).slice(-4) : ''].filter(Boolean).join(' '); },
};
HimmaNative.onCallPermission = ok => Call.answered(ok === true);
Act['kl-stop'] = () => { Soon.end(true); buzz(20); };
// The page may still be scrolling when a finger reaches Stop. Any touch
// during a visible countdown cancels it, even if the button has moved.
// A release over the replacement "Call now" button must not undo the stop.
let stoppedTouch = null;
document.addEventListener('pointerdown', e => {
  const c = Soon.cur;
  if (!c?.call || !c.secs || e.pointerType !== 'touch') return;
  stoppedTouch = { ck: c.ck, at: Date.now() };
  Act['kl-stop']();
}, true);
Act['kl-one'] = el => { const c = Call.one(el.dataset.id); if (c) { Soon.voice = false; if (Speech.speaking) Speech.stop(); Call.say(Call.go(c)); } };
Act['kl-now'] = el => {
  if (stoppedTouch?.ck === el.dataset.k && Date.now() - stoppedTouch.at < 800) return;
  Soon.end(true); Soon.hush(); Call.dial(el.dataset.k); };
Act['kl-copy'] = el => P2.copy(el.dataset.n);
Act['do-family'] = () => { Soon.voice = false; Call.say(Call.answer({ all: true })); };
Act['kl-self'] = () => { const S = State.get().settings; if (S.callSelf === true && Call.state() === 'ok') { S.callSelf = false; State.save(); UI.render(); } else if (Call.state() === 'ok') { S.callSelf = true; State.save(); UI.render(); } else { Call.asking = null; try { Native.askCall(); } catch (e) { } } };

/* ===================== contacts from the phone ===================== */
const Pick = {
  todo: [], done: [], n: 0, want: null,
  can() { return Native ? typeof Native.pickContact === 'function' : 'contacts' in navigator && typeof navigator.contacts?.select === 'function'; },
  async start(want) {
    if (want !== undefined) { this.want = want; this.done = []; }
    if (Native) { try { Native.pickContact(); } catch (e) { UI.toast(t('klPickBad'), 5000); } return; }
    let l; try { l = await navigator.contacts.select(['name', 'tel'], { multiple: !this.want }); } catch (e) { UI.toast(t('klPickBad'), 5000); return; } this.got(l);
  },
  got(l) { if (window.Lock?.on) return; this.todo = P2.arr(l).slice(0, 30).map(x => ({ name: P2.str(Array.isArray(x?.name) ? x.name.find(Boolean) : x?.name, 40), tels: [...new Map(P2.arr(x?.tel).map(y => cleanPhone(P2.str(y, 40))).filter(Boolean).map(y => [P2.wa(y) || dial(y), y])).values()] })); this.n = this.todo.length; if (this.n) this.next(); },
  /** the next one of the picked people: number, relation, saved */
  next() {
    const x = this.cur = this.todo.shift(); if (!x) { this.end(); return; } x.name ||= x.tels[0] || ''; if (!x.tels.length) { UI.toast(t('klNoTel', { name: x.name }), 5000); this.next(); return; }
    if (x.tels.length > 1) { UI.sheet(t('klNum', { name: x.name }), `<div class="klgrid one">${x.tels.map((y, i) => `<button type="button" class="btn block" data-act="kl-num" data-i="${i}" dir="ltr">${h(y)}</button>`).join('')}</div>`); return; } this.who();
  },
  who() { const x = this.cur; if (this.want?.rel) { this.save(this.want.rel); return; } const k = this.n - this.todo.length; UI.sheet(t('klWho', { name: x.name }), `${this.n > 1 ? `<p class="muted">${h(t('klNext', { a: k, b: this.n }))}</p>` : ''}<div class="klgrid">${Call.REL.map(r => `<button type="button" class="btn block" data-act="kl-rel" data-r="${r}">${r}</button>`).join('')}</div>`); },
  other() { UI.sheet(t('klWho', { name: this.cur.name }), `<div class="field"><label for="klRel">${h(t('klOther'))}</label><input class="input" id="klRel" maxlength="30" dir="auto"></div>`, [{ label: t('klSkip'), onClick: () => { this.save(''); return false; } }, { label: t('save'), cls: 'primary', onClick: () => { this.save($('#klRel').value.trim().slice(0, 30)); return false; } }]); },
  save(rel) {
    const x = this.cur; if (!x) return; this.cur = null; const st = State.get(), key = P2.wa(x.tels[0]) || dial(x.tels[0]), old = st.contacts.find(c => (P2.wa(c.phone) || dial(c.phone)) === key); let id;
    if (old) { id = old.id; if (rel) keepItem('contacts', old, { relation: rel }); } else { id = uid(); st.contacts.push({ id, name: x.name, phone: x.tels[0], relation: rel, em: false }); }   // the family decides who is on the emergency card
    State.save(); this.done.push(id); this.next();
  },
  end() {
    const l = [...new Set(this.done)].map(id => Call.one(id)).filter(Boolean); UI.render(); if (!l.length) { if (UI.sheetOpen) UI.closeSheet(); return; } const w = this.want;
    UI.sheet(t('klSaved'), `<div class="klsaved">${l.map(c => `<div class="switch"><div class="t"><b dir="auto">${h(Msg.who(c))}</b><span class="sub">${h(t('mgEm'))}</span></div><button type="button" class="toggle ${c.em !== false ? 'on' : ''}" role="switch" aria-checked="${c.em !== false}" aria-label="${h(t('mgEm'))}: ${h(c.name)}" data-act="kl-em" data-id="${h(c.id)}"></button></div>`).join('')}</div>${w ? `<button type="button" class="btn block primary" data-act="kl-then" data-id="${h(l[0].id)}">${ICON.phone}<span dir="auto">${h(t('lostCall'))}: ${h(Call.name(l[0]))}</span></button>` : ''}`,
      [{ label: t('klMore'), onClick: () => { this.want = null; this.start(); return false; } }, { label: t('klDone'), cls: w ? '' : 'primary' }]);
  },
  /** the page "People to call": two big buttons, and the switch for the call */
  page() {
    return `<div class="kladd">${this.can() ? `<button type="button" class="btn block primary" data-act="kl-pick">${ICON.phone}<span>${h(t('klPick'))}</span></button>` : ''}<button type="button" class="btn block ${this.can() ? '' : 'primary'}" data-act="add-contact"><span>${h(t('klHand'))}</span></button><p>${h(this.can() ? t('klPriv') : t('klStay'))} ${h(t('klPeopleN'))}</p></div>`;
  },
  self() {
    const s = Call.state(), on = Call.self(); return `${s === 'ok' || s === 'ask' ? `<div class="card"><div class="switch"><div class="t"><b>${h(t('klSelfT'))}</b><span class="sub">${h(t('klSelfS'))}</span></div><button type="button" class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="kl-self" aria-label="${h(t('klSelfT'))}"></button></div></div>` : ''}`;
  },
};
HimmaNative.onContact = x => { if (x && typeof x === 'object') Pick.got([{ name: [x.name], tel: [x.number] }]); };
HimmaNative.onContactFail = () => UI.toast(t('klPickBad'), 5000);
const chatCall = el => { const m = State.get().chat[+el?.dataset?.i]; return el?.dataset?.i !== undefined && m?.call ? { name: m.call.name || '', rel: m.call.rel || '' } : null; };
Act['kl-pick'] = el => Pick.start(chatCall(el));
Act['kl-type'] = el => { const w = chatCall(el) || {}; Act._contactForm(null); if (w.name) $('#cName').value = w.name; if (w.rel) { $('#cRel').value = w.rel; if (!w.name) $('#cName').value = w.rel; relOn(); } if (w.name || w.rel) setTimeout(() => $('#cPhone')?.focus(), 160); };
Act['kl-num'] = el => { const x = Pick.cur; if (!x) return; x.tels = [x.tels[+el.dataset.i]].filter(Boolean); if (x.tels.length) Pick.who(); };
Act['kl-rel'] = el => { if (!Pick.cur) return; if (el.dataset.r === 'Other') Pick.other(); else Pick.save(el.dataset.r); };
Act['kl-em'] = el => { const c = Call.one(el.dataset.id); if (!c) return; const on = c.em === false; keepItem('contacts', c, { em: on }); State.save(); el.classList.toggle('on', on); el.setAttribute('aria-checked', on); };
Act['kl-then'] = el => { const id = el.dataset.id; UI.closeSheet(); setTimeout(() => { const c = Call.one(id); if (c) { Soon.voice = false; Call.say(Call.go(c)); } }, 290); };
/* by hand: the same relations as buttons under the box */
const relOn = () => { const v = ($('#cRel')?.value || '').trim().toLowerCase(); $$('#sheetBody .klrel button').forEach(b => { const on = b.dataset.r.toLowerCase() === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
Act['kl-fill'] = el => { const i = $('#cRel'); if (i) { i.value = i.value.trim() === el.dataset.r ? '' : el.dataset.r; relOn(); } };
{ const _f = Act._contactForm; Act._contactForm = function () { const r = _f.apply(this, arguments), e = $('#sheetBody #cRel'); if (e && L() === 'en') { e.closest('.field').insertAdjacentHTML('beforeend', `<div class="klrel" role="group" aria-label="${h(t('relation'))}">${Call.REL.filter(x => x !== 'Other').map(x => `<button type="button" data-act="kl-fill" data-r="${x}">${x}</button>`).join('')}</div>`); e.addEventListener('input', relOn); relOn(); } return r; };
  const _e = Easy.frame; Easy.frame = function (tab, main, subs) { const p = tab === 'family' && subs?.people; if (p) p.nodes = Easy.sub === 'people' ? [Pick.page(), p.nodes[0], Pick.self()] : p.nodes; return _e.apply(this, arguments); }; }

/* ===================== alarm and timer ===================== */
const Clock = {
  BE: '^(?:(?:please|pls|hey|himma|hima|ok|okay|can you|could you|would you|will you|i want to|i want you to|i need to|i need you to|i would like to|id like to|lets|help me(?: to)?) )*',
  MED: /\b(?:medicin\w*|medicat\w*|tablets?|pills?|syrup|insulin|inhaler|drops|dose|doses|injection)\b/,
  LOOSE: /\b(?:for|to|the|a|an|my|me|please|himma|up|alarm|clock|of|it|by|on|at|and)\b/g,
  native(k) { return !!Native && typeof Native[k] === 'function'; },
  /** the time in the words. "6" for waking up is the morning. ap = morning or evening is not clear. */
  when(s, wake) {
    const said = /\b(?:am|pm|morning|afternoon|evening|night|tonight|noon|midday|midnight|(?:in|after) (?:\d+|an?|half|\w+) (?:an? )?(?:min\w*|hours?|hrs?))\b/.test(s) || /\b(?:1[3-9]|2[0-3]|0\d?):\d\d\b/.test(s), w = Does.when(s.replace(/\b(every|on) weekends?\b/, 'every saturday and sunday').replace(/\b(?:for|to|on) (?=(?:\d|half |quarter |noon|midnight|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b)/, 'at ').replace(/\b(?:for|to|on) (?=\d)/, 'at '));
    if (w.time && !said) { const [H, m] = w.time.split(':').map(Number), am = `${pad(H % 12)}:${pad(m)}`; if (wake || w.days || w.date > todayKey()) w.time = am; else w.ap = [am, `${pad(H % 12 + 12)}:${pad(m)}`]; } return w;
  },
  hear(s) {
    const last = State.get().chat.slice(-1)[0], o = last?.role === 'bot' ? last.ala : null;
    if (o && (o.st === 'when' || o.st === 'ap')) { const w = this.when(/^\d{1,2}(?::\d\d)?(?: (?:am|pm))?$/.test(s) ? 'at ' + s : s, o.wake); if (o.st === 'ap') { const k = /\b(?:am|morning)\b/.test(s) ? 0 : /\b(?:pm|evening|afternoon|night)\b/.test(s) ? 1 : -1; if (k >= 0) return { ...o, st: '', ap: null, time: o.ap[k] }; } if (w.time && !w.rest.replace(this.LOOSE, '').trim()) return { ...o, st: '', time: w.time, ap: w.ap, ...(w.days ? { days: w.days } : {}), ...(w.date ? { date: w.date } : {}) }; }
    let m = new RegExp(this.BE + '(?:(?:set|make|create|put|add|start|turn on|i need|i want|give me)(?: up| on)? )?(?:an? |the |my |another )?(?:new )?alarm(?: clock)?( .*)?$').exec(s), wake = false; if (!m) { m = new RegExp(this.BE + '(?:wake|get) me(?: up)?( .*)?$').exec(s); wake = !!m; } if (!m) return null;
    const x = (m[1] || '').trim(), w = this.when(x, wake), left = w.rest.replace(this.LOOSE, ' ').replace(/\s+/g, ' ').trim(); if (/^get\b/.test(s.replace(new RegExp(this.BE), '')) && !(/get me up/.test(s) && w.time)) return null;
    if (this.MED.test(s) || Meds.has(s) || left.split(' ').length > 3 || left && !w.time || /\b(?:not|dont|off|when|if|why|what|how|is|was|rings?|sound|stop|cancel|every)\b/.test(left)) return null;
    return { wake, label: left ? left.slice(0, 1).toUpperCase() + left.slice(1) : t(wake ? 'klWake' : 'klAlT'), time: w.time, date: w.date, days: w.days, ap: w.ap };
  },
  days(l) { return l.length === 7 ? t('klEvery') : l.map(x => t('days')[x]).join(', '); },
  next(time) { return toMin(time) > nowMin() ? todayKey() : addDays(todayKey(), 1); },
  answer(a) {
    const ck = uid(), M = (text, st, more) => ({ text, ck, priv: 1, stay: 1, ala: { ...a, st }, ...more }); if (!a.time) return M('', 'when', { q: t('klAlW'), say: t('klAlW'), choices: ['6:00 AM', '7:00 AM', '8:00 AM', '5:00 PM'] });
    if (a.ap) return M('', 'ap', { q: t('klAlAp', { time: `${+a.ap[0].slice(0, 2) || 12}:${a.ap[0].slice(3)}` }), say: t('klAlAp', { time: `${+a.ap[0].slice(0, 2) || 12}:${a.ap[0].slice(3)}` }), choices: a.ap.map(fmtTime) });
    const rep = a.days?.length, next = this.next(a.time); if (!rep && a.date && (a.date < todayKey() || a.date === todayKey() && toMin(a.time) <= nowMin())) return { text: t('klPast'), stay: 1 };
    const day = x => fmtDate(x).toLowerCase() === t('today').toLowerCase() || x === addDays(todayKey(), 1) ? fmtDate(x).toLowerCase() : fmtDate(x), when = `${fmtTime(a.time)}, ${rep ? this.days(a.days) : day(next)}`;
    if (!this.native('setAlarm')) return M(t(Native ? 'klAlOld' : 'klAlWeb'), 'rem'); if (!rep && a.date && a.date !== next) return M(t('klAlDate', { next: `${day(next)}, ${fmtTime(a.time)}`, day: fmtDate(a.date) }), 'rem');
    Soon.arm({ ck, secs: .7, fire: () => { const [H, m] = a.time.split(':').map(Number); let r = 'bad'; try { r = Native.setAlarm(H, m, rep ? a.days.join(',') : '', a.label); } catch (e) { } if (r !== 'ok') this.fail(ck, 'klAlNone'); } }); return M(t('klAlGo', { when }), 'did');
  },
  fail(ck, key) { const m = State.get().chat.find(x => x.ck === ck); if (!m) return; m.text = t(key); delete m.say; if (m.ala) m.ala.st = 'rem'; State.save(); UI.renderAsk(); },
  /** a normal Himmapod reminder instead */
  remind(i) {
    const m = State.get().chat[i], a = m?.ala; if (!a || window.Lock?.on || m.ala.st !== 'rem') return; let date = a.date, time = a.time; if (a.secs) { const d = new Date(Date.now() + a.secs * 1000); if (d.getSeconds()) d.setMinutes(d.getMinutes() + 1); date = dkey(d); time = `${pad(d.getHours())}:${pad(d.getMinutes())}`; }
    const b4 = Actions.snap(), c = Does.plan({ id: '', name: a.label, plan: a.label }, { date, days: a.days, time }), n = { role: 'bot', local: true, priv: 1, ck: uid(), text: c.ok ? t(Phone.works() ? 'klRemPh' : 'klRemOk') : '', cards: [c] }; if (c.ok) { m.ala.st = 'did'; n.undoId = uid(); State.get().undo = { id: n.undoId, ops: Undo.diff(b4) }; } Chat.push(n); UI.renderAsk();
  },
  html(m, i) { return m.ala.st === 'rem' ? `<div class="klcard"><button type="button" class="btn block primary" data-act="kl-rem" data-i="${i}">${h(t('klRem'))}</button></div>` : ''; },

  /* ---- timer ---- */
  N: { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15, twenty: 20, thirty: 30, forty: 40, 'forty five': 45, fifty: 50, sixty: 60 },
  hearTimer(s) {
    const D = '(half an hour|(?:\\d{1,3}|forty five|[a-z]+) (?:seconds?|secs?|minutes?|mins?|hours?|hrs?)(?: and (?:a half|(?:\\d{1,2}|[a-z]+) (?:seconds?|secs?|minutes?|mins?)))?)', G = '(?:(?:set|start|make|put|begin|give me|i need|i want)(?: on)? )?(?:an? |the |my )?', m = new RegExp(this.BE + G + `timer (?:for |of |to )?${D}(?: please)?$`).exec(s) || new RegExp(this.BE + G + D + ' timer(?: please)?$').exec(s); if (!m) return null;
    let n = 0; if (m[1] === 'half an hour') n = 1800; else for (const p of m[1].split(' and ')) { if (p === 'a half') { n *= 1.5; continue; } const x = /^(.+) ([a-z]+)$/.exec(p), v = /^\d+$/.test(x[1]) ? +x[1] : this.N[x[1]]; if (!v) return null; n += v * (/^h/.test(x[2]) ? 3600 : /^m/.test(x[2]) ? 60 : 1); } n = Math.round(n); return n >= 1 && n <= 86400 ? { secs: n } : null;
  },
  long(n) { const H = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60), s = n % 60, f = (v, x) => v ? `${v} ${x}${v > 1 ? 's' : ''}` : ''; return [f(H, 'hour'), f(m, 'minute'), f(s, 'second')].filter(Boolean).join(' '); },
  answerTimer(a) {
    const ck = uid(), time = this.long(a.secs), M = (text, st) => ({ text, ck, priv: 1, stay: 1, ala: { secs: a.secs, label: t('klTiEnd'), st } }); if (!this.native('setTimer')) return a.secs < 60 ? { text: t('klTiShort'), stay: 1 } : M(t('klTiWeb', { time }), 'rem');
    Soon.arm({ ck, secs: .7, fire: () => { let r = 'bad'; try { r = Native.setTimer(a.secs, t('klTiT')); } catch (e) { } if (r !== 'ok') this.fail(ck, 'klAlNone'); } }); return M(t('klTiGo', { time }), 'did');
  },
};
Act['kl-rem'] = el => Clock.remind(+el.dataset.i);

/* ===================== into the phone's calendar ===================== */
const CalAdd = {
  RE: new RegExp(Clock.BE + '(?:add|put|save|write|copy|send) (.+?) (?:to|in|into|on|onto) (?:my |the |our |his |her )?(?:phones? |google |samsung )?calendar(?: (.+?))?(?: please)?$'), THIS: /^(?:this|that|it|them|this one|that one|(?:this|that|the) (?:reminder|appointment|event|date))$/,
  med(e) { return !!e.med || Clock.MED.test(e.title.toLowerCase()) || Meds.has(e.title); },
  /** the next time of each reminder in the next 60 days */
  plan() { const seen = new Set(), out = []; for (let i = 0; i < 61; i++) { const k = addDays(todayKey(), i); Sched.on(k).forEach(o => { if (o.status || seen.has(o.r.id) || !i && toMin(o.time) < nowMin() - 30) return; seen.add(o.r.id); out.push({ title: P2.str(o.r.title, 80), date: k, time: o.time, id: o.r.id, med: o.r.kind === 'medicine', many: !o.r.once }); }); } return out; },
  /** "this": what was added or spoken about last in the chat */
  last() {
    const st = State.get(), all = this.plan(), c = st.chat; if (!all.length) return [];
    for (let i = c.length - 1, n = 0; i >= 0 && n < 8; i--, n++) {
      const m = c[i]; if (m.cal && m.role === 'bot') continue; if (m.undoId && st.undo?.id === m.undoId) { const ids = P2.arr(st.undo.ops).filter(o => o.k === 'reminders').map(o => o.id), mv = P2.arr(st.undo.ops).filter(o => o.k === 'moves' || o.k === 'status').map(o => String(o.id).split('|')[0]), l = all.filter(e => ids.includes(e.id) || mv.includes(e.id)); if (l.length) return l; }
      const s = ' ' + Does.norm([m.text, m.q, ...P2.arr(m.steps), ...P2.arr(m.cards).map(x => x.text), ...P2.arr(m.asks).map(x => x.text)].join(' ')) + ' ', l = all.filter(e => s.includes(` ${Does.norm(e.title)} `)); if (l.length) return l;
      if (m.day) { const d = all.filter(e => e.date === m.day); if (d.length) return d; }
    } return [];
  },
  case(x, raw) { const w = String(raw).match(/[\p{L}\p{M}\p{N}'’-]+/gu) || [], y = x.split(' ').map(a => w.find(b => Does.norm(b) === a) || a).join(' '); return (y.slice(0, 1).toUpperCase() + y.slice(1)).slice(0, 80); },
  hear(s, raw) {
    const last = State.get().chat.slice(-1)[0], o = last?.role === 'bot' ? last.cal : null;
    if (o?.st === 'med') { if (Msg.is(raw, 'klCaY') || Msg.yes(raw)) return { ...o.e, okMed: true }; if (Msg.is(raw, 'klCaN') || Msg.no(raw) || Msg.stop(raw)) return { off: true }; }
    if (o?.st === 'which') { const e = o.l.find(x => Does.norm(x.title) === s); if (e) return e; if (Msg.no(raw) || Msg.stop(raw)) return { off: true }; }
    if (o?.st === 'when') { const w = Does.when(/^\d{1,2}(?::\d\d)?$/.test(s) ? 'at ' + s : s); if ((w.date || w.time || w.days) && !w.rest.replace(Clock.LOOSE, '').trim()) return this.at({ title: o.e.title, date: o.e.date }, w); if (Msg.no(raw) || Msg.stop(raw)) return { off: true }; }
    if (o?.st === 'what' && (Msg.no(raw) || Msg.stop(raw))) return { off: true };
    const m = this.RE.exec(s) || (o?.st === 'what' && s.split(' ').length < 12 ? this.RE.exec(`put ${s} in my calendar`) : null); if (!m) return null; const w = Does.when(m[1] + (m[2] ? ' ' + m[2] : '')), x = w.rest.replace(/^(?:the|an?) /, '').replace(/ (?:for|on|at|from)$/, '').trim();
    if (!x || this.THIS.test(w.rest) || /^(?:reminder|appointment|event|date|something|one)$/.test(x)) { if (w.date || w.time) { const l = this.last(); return l.length === 1 ? this.at({ title: l[0].title, med: l[0].med }, w) : { what: true }; } return /^(?:something|an? \w+)$/.test(w.rest) ? { what: true } : { last: true }; }
    if (/\b(?:when|if|why|what|how|dont|not)\b/.test(x)) return null; const title = this.case(x, raw); if (w.date || w.time || w.days) return this.at({ title }, w);
    const hit = this.plan().filter(e => ` ${Does.norm(e.title)} `.includes(` ${x.replace(/^my /, '')} `)); return hit.length === 1 ? hit[0] : hit.length ? { l: hit } : { title, ask: true };
  },
  /** the day and time that were said, as one real date */
  at(e, w) { let date = w.date || e.date || ''; if (!date && w.days?.length) { let i = w.time && toMin(w.time) <= nowMin() ? 1 : 0; while (!w.days.includes(parseKey(addDays(todayKey(), i)).getDay())) i++; date = addDays(todayKey(), i); } if (!date) date = Clock.next(w.time); return { ...e, date, time: w.time || '', many: !!w.days?.length }; },
  answer(a) {
    const ck = uid(), M = (text, cal, more) => ({ text, ck, priv: 1, stay: 1, cal, ...more }), ask = (q, cal, choices) => M('', cal, { q, say: q, choices }); if (a.off) return { text: t('klCaNo'), stay: 1 };
    if (a.last) { const l = this.last(); if (l.length !== 1) a = l.length ? { l } : { what: true }; else a = l[0]; } if (a.l) return ask(t('klCaWhich'), { st: 'which', l: a.l.slice(0, 5) }, a.l.slice(0, 5).map(e => e.title));
    if (a.what) return M(t('klCaWhat'), { st: 'what' }); if (a.ask) return ask(t('klCaWhen'), { st: 'when', e: { title: a.title } });
    if (a.date < todayKey()) return { text: t('klPast'), stay: 1 }; if (this.med(a) && !a.okMed) return ask(t('klCaMed'), { st: 'med', e: a }, [t('klCaY'), t('klCaN')]);
    const e = { title: a.title, date: a.date, time: a.time, many: !!a.many }; if (!Clock.native('calAdd')) return M(t('klCaWeb'), { st: 'web', e });
    Soon.arm({ ck, secs: .7, fire: () => { const [b, z] = this.ms(e); let r = 'bad'; try { r = Native.calAdd(e.title, b, z, !e.time); } catch (x) { } if (r !== 'ok') { const m = State.get().chat.find(x => x.ck === ck); if (m) { m.text = t('klCaBad'); m.cal.st = 'web'; State.save(); UI.renderAsk(); } } } }); return M(t('klCaGo'), { st: 'did', e });
  },
  /** begin and end, one hour. A whole day is midnight UTC, as Android wants it */
  ms(e) { const [y, m, d] = e.date.split('-').map(Number), [H, i] = (e.time || '0:0').split(':').map(Number), b = e.time ? +new Date(y, m - 1, d, H, i) : Date.UTC(y, m - 1, d); return [b, b + (e.time ? 36e5 : 864e5)]; },
  stamp(e) { const f = (k, x) => k.replace(/-/g, '') + (x ? `T${x.replace(':', '')}00` : ''); if (!e.time) return [f(e.date), f(addDays(e.date, 1))]; const n = toMin(e.time) + 60; return [f(e.date, e.time), f(n >= 1440 ? addDays(e.date, 1) : e.date, `${pad(Math.floor(n / 60) % 24)}:${pad(n % 60)}`)]; },
  google(e) { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (x) { } return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${this.stamp(e).join('/')}${z ? '&ctz=' + encodeURIComponent(z) : ''}`; },
  ics(e) { const [b, z] = this.stamp(e), D = e.time ? '' : ';VALUE=DATE', x = e.title.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\s+/g, ' '); return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Himmapod//EN', 'BEGIN:VEVENT', `UID:${uid()}@himmapod`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART${D}:${b}`, `DTEND${D}:${z}`, `SUMMARY:${x}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'); },
  file(e) { const u = URL.createObjectURL(new Blob([this.ics(e)], { type: 'text/calendar' })), a = document.createElement('a'); a.href = u; a.download = 'himmapod.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); },
  html(m, i) { const { st, e } = m.cal; if (st !== 'web' && st !== 'did' || !e) return ''; return `<div class="klcard"><b class="klname" dir="auto">${h(e.title)}</b><p>${h(fmtDate(e.date, { abs: true }))}, ${h(e.time ? fmtTime(e.time) : t('klCaDay'))}${e.many ? `. ${h(t('klCaOne'))}` : ''}</p>${st === 'web' ? `<a class="btn block primary" target="_blank" rel="noopener" href="${h(this.google(e))}">${h(t('klCaG'))}</a>${Native ? '' : `<button type="button" class="btn block" data-act="kl-ics" data-i="${i}">${h(t('klCaF'))}</button>`}` : ''}</div>`; },
};
Act['kl-ics'] = el => { const e = State.get().chat[+el.dataset.i]?.cal?.e; if (e) CalAdd.file(e); };

/* ===================== in the list of everything Himma can do ===================== */
Does.add({ id: 'call', g: 'talk', name: 'Call someone', say: 'Call my mom', fill: true, ai: false, hear: (s, raw) => { const a = Call.hear(s, raw); return a && !a.police ? a : null; }, reply: a => Call.answer(a) });
Does.add({ id: 'call-police', g: 'help', name: 'Call the police', ai: false, show: false, hear: (s, raw) => Call.hear(s, raw)?.police ? {} : null, reply: () => t('klPol'), run: () => Act['open-ecard']() });
Does.add({ id: 'people', g: 'talk', name: 'People to call', say: 'Open my contacts', ai: false, re: /\b(?:contacts?(?: list)?|phone ?book|people to call|(?:phone |my )numbers)\b/, no: /\b(?:add|save|new|emergency|delete|remove)\b/, run: () => { UI.go('family'); Easy.open('people'); } });
Does.add({ id: 'alarm', g: 'plan', name: 'Set an alarm', say: 'Set an alarm for 6:30 AM', fill: true, ai: false, hear: s => Clock.hear(s), reply: a => Clock.answer(a) });
Does.add({ id: 'timer', g: 'plan', name: 'Start a timer', say: 'Set a timer for 10 minutes', fill: true, ai: false, hear: s => Clock.hearTimer(s), reply: a => Clock.answerTimer(a) });
Does.add({ id: 'cal-add', g: 'plan', name: 'Put it in my calendar', say: 'Put the dentist on Friday at 4 PM in my calendar', fill: true, ai: false, hear: (s, raw) => CalAdd.hear(s, raw), reply: a => CalAdd.answer(a) });
{ const _h = Chat.html; Chat.html = function (m, i) {
  const x = _h.apply(this, arguments); if (!m || m.role === 'me' || !(m.call || m.ala || m.cal)) return x; const y = m.call ? Call.html(m, i) : m.ala ? Clock.html(m, i) : CalAdd.html(m, i); if (!y) return x;
  const k = x.lastIndexOf('<div class="acts">'); return k > 0 && !m.choices?.length ? x.slice(0, k) + y + x.slice(k) : x.replace(/<\/div>$/, () => y + '</div>');   // above "Listen"
}; }
