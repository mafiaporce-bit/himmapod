/* Himmapod: everything Himma can do when a person only asks. ONE list for all of it: what she opens, starts or changes, now or at a set time.
   Does.add({ id, g: group, name, say: 'an example', re: /the words for it/, run() })          opens or starts something
     at: true    it can be planned ("the feelings game tomorrow at 9"): a reminder with a "Start now" button
     no: /words/ then it is something else     hear(s, raw) → data for run(data), or null: for sentences with something in them (a name, a number)
     ai: false   the AI is never told about it     show: false   not in the list "What can you do?"     fill: true   a tap writes the example in the box, so the person can change it
   How she understands: the known words and the small words are taken away. Only when nothing is left is it this. Everything else goes on as before (the AI knows the same list).
   Here, on the phone: names, medical words and Family Support never go out. A change of the person or the medical page is only written in the form: the person presses Save.
   Medicine is never changed from here. Phone calls, alarm and calendar: calls.js. */
Object.assign(STR.en, {
  doOpen: 'Opening {name}.', doStart: 'Let’s start: {name}.', doPlan: 'I’ll remind you. When it is time, tap “Start now”.', doTime: 'What time?', doNow: 'Start now', doBack: 'Change it back', doAgain: 'Open again', doGoneT: 'OK, it is back.',
  doCanT: 'I can do this for you', doCan: 'I can do many things. Just say it, or tap one.', doCanAll: 'See everything', doCanNote: 'Say it in your own words. These are only examples.', doTry: 'Say', doHelpQ: 'What do you need right now?', doAmb: 'Call an ambulance', doPol: 'Call the police', doLost: 'I am lost', doFam: 'Call my family', doSign: 'Show a help sign', doMore: 'Something else',
  doCheck: 'Please check it. Then press Save.', doWrote: 'I wrote it in the form. Please check it, then press Save.', doStay: 'I wrote it in the medical page. It stays on this phone. Please check it, then press Save.', doLock: 'Please unlock the phone first.',
  doShareT: 'Share Himmapod', doShareR: 'Here you can share it.', doShareS: 'It is free. Send the link to your family or a friend.', doShareM: 'Himmapod helps People of Determination and their families in the UAE: plans, reminders, benefits, parking and letters. It is free:', doCopy: 'Copy the link', doCopied: 'Copied',
  doPlanned: 'In your plan', doPast: 'That time is over. Please say another time.',
});
const Does = (() => {
  const LIST = [], SITE = 'https://himmapod.netlify.app', two = n => String(n).padStart(2, '0');
  const G = [['need', 'I need…'], ['know', 'Questions about me'], ['plan', 'Plan and reminders'], ['play', 'Games and learning'], ['talk', 'Messages and people'], ['find', 'Benefits and places'], ['help', 'Help and safety'], ['med', 'Medicine'], ['me', 'My details and cards'], ['day', 'Apps, dates and fun'], ['set', 'Settings']];

  /* ---------- the words ---------- */
  const norm = x => String(x || '').normalize('NFKC').toLowerCase().replace(/(\d)\s*([ap])\s?\.?\s?m\b\.?/g, '$1 $2m').replace(/(\d)\.(\d\d)(?!\d)/g, '$1:$2').replace(/['’‘`]/g, '').replace(/[^\p{L}\p{M}\p{N}:+ ]+/gu, ' ').replace(/(^|\D):|:(?=\D|$)/g, '$1 ').replace(/\s+/g, ' ').trim();
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, a: 1, an: 1 }, N = '(\\d{1,2}|' + Object.keys(NUM).filter(k => k.length > 2).join('|') + ')', num = x => NUM[x] ?? +x;
  const DAY = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6, sun: 0, mon: 1, tue: 2, tues: 2, wed: 3, thu: 4, thurs: 4, fri: 5, sat: 6 }, D = '(' + Object.keys(DAY).sort((a, b) => b.length - a.length).join('|') + ')s?';
  const MON = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'], M = '(' + MON.join('|') + ')';
  /** takes the time out of a sentence: { rest, date, days, time, any: something about time was said } */
  function when(text) {
    let s = ' ' + norm(text) + ' ', date = '', days = null, time = '', part = '', any = false; const tk = todayKey(), now = nowMin();
    const cut = (re, fn) => { const m = re.exec(s); if (!m) return false; s = s.replace(m[0], ' '); any = true; fn(m); return true; };
    const soon = min => { const d = new Date(Date.now() + min * 6e4); date = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; time = `${two(d.getHours())}:${two(d.getMinutes())}`; };
    if (cut(/ (?:in|after) half an hour /, () => soon(30)) || cut(new RegExp(` (?:in|after) (\\d{1,3}|a|an|${Object.keys(NUM).filter(k => k.length > 2).join('|')}) (min|mins|minutes?|hours?|hrs?) `), m => soon(num(m[1]) * (/^h/.test(m[2]) ? 60 : 1)))) return { rest: s.trim().replace(/\s+/g, ' '), date, days, time, any };
    cut(/ (?:every|each) (morning|afternoon|evening|night) /, m => { days = [0, 1, 2, 3, 4, 5, 6]; part = m[1]; }) || cut(/ (?:every ?day|each day|daily) /, () => { days = [0, 1, 2, 3, 4, 5, 6]; }) || cut(/ (?:every|on) (?:week ?days?|school ?days?) /, () => { days = [1, 2, 3, 4, 5]; })
      || cut(new RegExp(` (?:every|each) ${D}((?: (?:and )?${D})*) `), m => { days = [...new Set(m[0].trim().split(' ').map(w => DAY[w] ?? DAY[w.replace(/s$/, '')]).filter(x => x !== undefined))].sort(); });
    if (!days) cut(/ (?:the )?day after tomorrow /, () => { date = addDays(tk, 2); }) || cut(/ tomorrow(?: (morning|afternoon|evening|night))? /, m => { date = addDays(tk, 1); part = m[1] || ''; }) || cut(/ (tonight|this evening) /, () => { date = tk; part = 'evening'; }) || cut(/ this (morning|afternoon) /, m => { date = tk; part = m[1]; }) || cut(/ (?:today|later today) /, () => { date = tk; })
      || cut(new RegExp(` (?:on |this |next |coming )*${D}(?: (morning|afternoon|evening|night))? `), m => { const w = DAY[m[1]]; let i = 1; while (parseKey(addDays(tk, i)).getDay() !== w) i++; date = addDays(tk, i); part = m[2] || ''; })
      || cut(new RegExp(` (?:on )?(?:the )?(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${M} | (?:on )?${M} (?:the )?(\\d{1,2})(?:st|nd|rd|th)? `), m => { const d = +(m[1] || m[4]), k = MON.indexOf(m[2] || m[3]), y = +tk.slice(0, 4), f = a => `${a}-${two(k + 1)}-${two(d)}`; date = f(y) >= tk ? f(y) : f(y + 1); if (!isKey(date)) date = ''; });
    let ap = ''; const set = (H, m) => { let x = +H; if (x > 23 || m > 59) return; if (ap === 'pm' && x < 12) x += 12; if (ap === 'am' && x === 12) x = 0; if (!ap && x <= 12) { if (/after|even|night/.test(part)) { if (x < 12 && !(part === 'night' && x < 5)) x += 12; } else if (part !== 'morning') { if (x < 7) x += 12; else if (x < 12 && (!date && !days || date === tk) && x * 60 + m <= now) x += 12; } } time = `${two(x % 24)}:${two(m)}`; };
    const AP = '(?: (am|pm|oclock))?(?: (?:in the |at )?(morning|afternoon|evening|night))?', use = (a, p) => { ap = a === 'am' || a === 'pm' ? a : ''; if (p) part = p; };
    cut(/ (?:at |by )?(noon|midday|midnight) /, m => { time = m[1] === 'midnight' ? '00:00' : '12:00'; }) || cut(new RegExp(` (?:at |by |from |around )?(half|quarter) (past|to) ${N}${AP} `), m => { use(m[4], m[5]); const x = num(m[3]); m[2] === 'to' ? set(x === 1 ? 12 : x - 1, 45) : set(x, m[1] === 'half' ? 30 : 15); })
      || cut(new RegExp(` (?:at |by |from |around )?(\\d{1,2}):(\\d\\d)${AP} `), m => { use(m[3], m[4]); set(m[1], +m[2]); }) || cut(new RegExp(` (?:at|by|from|around) ${N}(?: (fifteen|thirty|\\d\\d))?${AP} `), m => { use(m[3], m[4]); set(num(m[1]), m[2] ? num(m[2]) : 0); }) || cut(new RegExp(` ${N}(?: (\\d\\d))? (am|pm|oclock)(?: (?:in the |at )?(morning|afternoon|evening|night))? `), m => { use(m[3], m[4]); set(num(m[1]), m[2] ? +m[2] : 0); });
    return { rest: s.trim().replace(/\s+/g, ' '), date, days, time, any };
  }
  const VERB = 'open|show|go|take|start|play|begin|run|do|see|look|view|launch|bring|check|change|edit|update|set|put|turn|make|find|use|have|get|read|practi[cs]e|schedule|plan|remind|book|add|need|want|give';
  const SMALL = new RegExp(`\\b(?:${VERB}|himma|hima|hey|hi|please|pls|now|can|could|will|would|should|may|you|u|we|i|id|ill|lets|let|us|me|it|its|this|that|to|the|a|an|my|our|his|her|their|your|mine|sons?|daughters?|childs?|childrens?|child|kids?|boys?|girls?|for|of|with|on|in|into|at|and|also|up|out|like|love|just|some|time|okay|ok|inside|app|himmapod|page|screen|section|part|menu|again|here|there|quickly|um|uh|er|so|is|are|how|do|does|where|family support|learn and play|family|friends?|everyone|someone|list|together|ones?|thing|stuff|session)\\b`, 'g');
  const NOT = /\b(?:dont|do not|not|never|cancel|stop|delete|remove|without|why|what|when|who|which|because|did|was|were|move)\b/;
  /** which thing of the list is meant, when nothing else was said. */
  function find(rest) {
    if (!rest || rest.length > 110 || NOT.test(rest)) return null; let best = null;
    for (const d of LIST) { if (!d.re || d.no && d.no.test(rest)) continue; const m = d.re.exec(rest); if (!m || !m[0].trim()) continue; const left = rest.replace(m[0], ' ').replace(SMALL, ' ').trim(); if (!left && (!best || m[0].length > best.n)) best = { d, n: m[0].length, bare: rest === m[0].trim() }; }
    return best;
  }
  const VERBS = new RegExp(`\\b(?:${VERB}|where|lets|take|to)\\b`), PLAN = /\b(?:schedule|plan|remind|book|set|add)\b/;

  /** is a question of hers still open (not older than 3 minutes)? Then one word is an answer to it, not the name of a page */
  const asked = raw => { const m = State.get().chat.slice(-1)[0]; if (m?.role !== 'bot' || m.at && Date.now() - Date.parse(m.at) > 18e4) return false; const w = norm(raw); return P2.arr(m.choices).some(c => norm(c) === w) || /[?؟]\s*$/.test(m.q || m.text || ''); };
  /** what a microphone adds or gets wrong: "uh", a word said twice, and "when you open…" or "then open…" for "can you open…".
      Only in front of a clear order word; a question ("when do you…", "what…") stays a question. */
  const tidy = s => s.replace(/\b(?:uh+|erm+|ehm+|hmm+)\b/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b([a-z]{2,})(?: \1\b)+/g, '$1')
    .replace(/^(?:(?:when|then|than) (?:you|u) |(?:then|than) )(?=(?:please )?(?:open|show|start|play|launch|read|turn|set|schedule|remind|put|make|change)\b)/, 'can you ');
  /** a text of the person → what to do, or null */
  /** the name of a page exactly as it is written in the app, or its example sentence: "Look and letter size", "open Daily skills" */
  const named = (s, raw) => { const x = s.replace(/^(?:(?:please|hey|hi|ok|okay|himma|can you|could you|i want|i want to|lets|let us|open|show|show me|go to|take me to|start|play|see|use|do) )+/, '').replace(/(?: (?:please|now|page|himma))+$/, ''), d = LIST.find(d => d.run && !d.fill && d.show !== false && d.id !== 'game-next' && (norm(d.name) === x || d.say && norm(d.say) === s)) || LIST.find(d => d.id === 'game-next' && x !== s && norm(d.name) === x); return d && !(x === s && asked(raw)) ? { d } : null; };
  function hear(text) {
    const raw = String(text || ''), s = tidy(norm(raw)); if (!s || raw.length > 200) return null;
    for (const d of LIST) { if (!d.hear || !d.any && L() !== 'en') continue; const a = d.hear(s, raw); if (a) return { d, a }; }
    if (L() !== 'en') return null; const last = State.get().chat.slice(-1)[0];
    if (last?.role === 'bot' && last.doAsk) {
      const { id, ...draft } = last.doAsk, d = get(id), w = PeoplePlan.when(s, draft);
      if (d?.at && w.any && !w.invalid && PeoplePlan.onlyTime(w.rest)) {
        PeoplePlan.merge(draft, w);
        return { d, w: draft };
      }
    }
    const nm = named(s, raw); if (nm) return nm;
    const w = when(s), f = find(w.any ? w.rest : s); if (!f) return null;
    if (w.any || /\b(?:schedule|remind)\b/.test(s)) return f.d.at ? { d: f.d, w: w.time ? w : PeoplePlan.fields(PeoplePlan.when(s)) } : null;
    return !f.bare || VERBS.test(f.d.name.toLowerCase()) || f.d.bare || !asked(raw) && !/^(?:look|colou?rs?|theme|ai|demo|tour)$/.test(s) ? { d: f.d } : null;   // only the name is enough ("offers"), like a phone assistant. Not when it can be the answer to a question of hers
  }
  const get = id => LIST.find(d => d.id === id) || null;

  /* ---------- do it ---------- */
  const bot = o => ({ role: 'bot', local: true, text: '', ...o });
  function run(id, a) {
    const d = get(id); if (!d) return false; if (window.Lock?.on) { UI.toast(t('doLock')); return false; } if (UI.sheetOpen) { UI.closeSheet(); setTimeout(() => d.run(a), 290); } else d.run(a); return true;
  }
  /** planned: a normal reminder, with the thing to start in it */
  function plan(d, w) {
    const tk = todayKey(); let date = w.date, days = w.days || []; if (!days.length && !date) date = toMin(w.time) > nowMin() ? tk : addDays(tk, 1);
    if (!days.length && (date < tk || date === tk && toMin(w.time) <= nowMin())) return { ok: false, text: t('doPast') };
    const st = State.get(), title = d.plan || d.name, once = !days.length, on = once ? Actions.when(date, w.time) : `${days.length === 7 ? t('everyDay') : days.map(x => t('days')[x]).join(' ')} · ${fmtTime(w.time)}`;
    if (once ? Actions.has(title, date, w.time) : st.reminders.some(r => r.active !== false && !r.once && r.run === d.id && r.time === w.time && (r.days || []).join() === days.join())) return { ok: false, text: `${title}: ${t('aExists')}` };
    st.reminders.push({ id: uid(), title, kind: 'other', time: w.time, once, days, date: once ? date : '', who: '', notes: '', active: true, start: tk, run: d.id }); State.save(); Notify.schedule(); return { ok: true, text: `${t('aAdded')}: ${title} · ${on}` };
  }
  /** what she answers, and what happens after it */
  function answer({ d, a, w }, voice) {
    let m, then = null;
    if (w) {
      if (!w.time) m = bot({ doAsk: { id: d.id, ...w }, ...PeoplePlan.question(PeoplePlan.timeQuestion(w), PeoplePlan.times(w), w.hour) });
      else { const b4 = Actions.snap(), c = plan(d, w); m = bot({ text: c.ok ? t('doPlan') : '', cards: [c], say: c.ok ? `OK. ${d.plan || d.name}, ${c.text.split(' · ').slice(1).join(', ')}. ${t('doPlan')}` : c.text }); if (c.ok) { const id = uid(); State.get().undo = { id, ops: Undo.diff(b4) }; m.undoId = id; } }
    } else {
      const r = d.reply ? d.reply(a) : null; m = bot(typeof r === 'string' ? { text: r } : r || { text: t(d.g === 'play' ? 'doStart' : 'doOpen', { name: d.name }) });
      if (d.run && !m.stay) { then = () => run(d.id, a); if (!a) m.does = d.id; }
    }
    Chat.push(m); UI.renderAsk(); if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]); if (then) setTimeout(then, d.now ? 0 : voice ? 900 : 620); return m;
  }
  /** a change of a setting: at once, with a way back */
  const setting = (id, name, say, hearFn, change, more = {}) => LIST.push({ id, g: 'set', name, say, ai: false, now: true, ...more, hear: s => hearFn(s), reply: a => { const S = State.get().settings, b4 = JSON.stringify(S), text = change(S, a); const was = JSON.parse(b4), back = {}; for (const k of new Set([...Object.keys(was), ...Object.keys(S)])) if (JSON.stringify(was[k]) !== JSON.stringify(S[k])) back[k] = was[k] ?? null; fresh(); return { text, ...(Object.keys(back).length ? { back } : {}) }; } });
  const fresh = () => { State.save(); UI.applySettings(); Style.apply(); Scene.tint?.(); UI.render(); Himma.paintVoice?.(); Quiet.chat(); };

  /* ---------- pages ---------- */
  const tab = x => () => UI.go(x), sub = (x, y) => () => { UI.go(x); Easy.open(y); }, act = (x, data) => () => Act[x]({ dataset: data || {} });
  const fs = (v, then) => async () => { await FS.open(v); if (then && FS.cur()) then(); };
  const game = (id, name, re, say, plan) => LIST.push({ id: 'game-' + id, g: 'play', name, plan: plan || `Play: ${name}`, say, re, at: true, run: fs('learn', () => Act['ln-start']({ dataset: { id } })) });
  const routine = (key, name, re, say) => LIST.push({ id: 'routine-' + key, g: 'play', name, say, re, at: true, run: fs('routines', () => { const r = FS.cur().routines.find(x => x.key === key); if (r) FS.startChild(r.id); }) });
  const add = d => { const i = LIST.findIndex(x => x.id === d.id); if (i >= 0) LIST[i] = d; else LIST.push(d); return d; };

  [ // plan
    { id: 'remind', g: 'plan', name: 'Add a reminder', say: 'Remind me about speech therapy on Monday at 5 PM', fill: true, ai: false },
    { id: 'move', g: 'plan', name: 'Move or cancel something', say: 'Move speech therapy to Tuesday at 6 PM', fill: true, ai: false },
    { id: 'today', g: 'plan', name: 'Today', say: 'What is my plan today?', ask: true, re: /\b(?:todays? (?:page|plan|schedule)|today page|home page|(?:my )?day plan)\b/, run: tab('today') },
    { id: 'plan', g: 'plan', name: 'The week plan', say: 'Show the week plan', re: /\b(?:week(?:ly)? (?:plan|calendar|schedule)|calendar page|(?:full|whole) plan|all (?:my )?plans|plan page)\b/, run: sub('today', 'plan') },
    { id: 'needs', g: 'plan', name: 'What needs attention', say: 'Show what needs attention', re: /\b(?:whats? needs? (?:my )?attention|needs? attention|missed (?:things|reminders))\b/, run: sub('today', 'needs') },
    { id: 'reminder-new', g: 'plan', name: 'New reminder', say: 'Open a new reminder', re: /\b(?:new|another) reminder\b/, run: act('new-reminder') },
    { id: 'pictures-day', g: 'plan', name: 'My day in pictures', say: 'Show my day in pictures', re: /\b(?:(?:my )?day in pictures|picture (?:plan|schedule)|visual schedule|day pictures)\b/, at: true, run: act('open-pics') },
    { id: 'briefing', g: 'plan', name: 'Today’s briefing', say: 'Read my briefing', re: /\b(?:(?:morning |todays? |daily )?briefing)\b/, run: act('brief-open') },
    // people
    { id: 'message', g: 'talk', name: 'Write a message', say: 'Tell Mom we will be late', fill: true, ai: false },
    { id: 'talkboard', g: 'talk', name: 'Talk board', say: 'Open the talk board', re: /\b(?:(?:talk(?:ing)?|communication|speech|speaking) board|board to talk|pictures that (?:talk|speak))\b/, at: true, bare: true, run: act('open-board') },
    { id: 'community', g: 'talk', name: 'Community', say: 'Open Community', re: /\b(?:community|family posts|what families (?:found|say))\b/, run: act('go-community') },
    { id: 'share-app', g: 'talk', name: 'Share the app', say: 'Share the app with my family', re: /\b(?:(?:share|send)(?: the| this| my)?(?: himma(?:pod)?)? (?:app|link|himmapod|himma)|app link)\b/, no: /\b(?:plan|code|location)\b/, bare: true, reply: () => t('doShareR'), run: () => shareApp() },
    { id: 'share-plan', g: 'talk', name: 'Share the plan with family', say: 'Share the plan with my family', re: /\b(?:(?:share|send) (?:the |my |our |this )?(?:plan|schedule|reminders|calendar)|family (?:sharing|code)|join (?:my |the )?family|share (?:this |it )?with (?:my |the )?family|connect (?:my )?family)\b/, bare: true, reply: () => t('doShareR'), run: act('fam-open') },
    { id: 'family', g: 'talk', name: 'Family', say: 'Open the Family page', re: /\bfamily\b/, no: /family support|learn and play|call|message/, run: tab('family') },
    // find
    { id: 'benefits', g: 'find', name: 'Benefits', say: 'Open benefits', re: /\b(?:benefits?|cards? and permits?)\b/, run: act('go-benefits') },
    { id: 'offers', g: 'find', name: 'Offers', say: 'Show the offers', re: /\b(?:offers?|discounts?|free entr(?:y|ies))\b/, run: act('go-offers') },
    { id: 'services', g: 'find', name: 'Services', say: 'Open Services', re: /\bservices\b/, run: act('go-services') },
    { id: 'places', g: 'find', name: 'Places', say: 'Open my places', re: /\b(?:(?:saved )?places)\b/, run: act('go-places') },
    { id: 'parking-map', g: 'find', name: 'Parking map', say: 'Open the parking map', re: /\b(?:parking map|map of (?:the )?parking|shared map)\b/, run: act('cmap-open') },
    { id: 'parking', g: 'find', name: 'Find parking', say: 'Find parking near me', ask: true, ai: false },
    { id: 'card-guide', g: 'find', name: 'Steps for the PoD card', say: 'How do I get a PoD card?', ask: true, ai: false },
    { id: 'letter', g: 'find', name: 'Read a letter', say: 'Read a letter for me', ask: true, ai: false, re: /\b(?:read|scan|explain|check) (?:a |the |my |this )?(?:new )?(?:letter|document)\b/, run: act('read-letter') },
    { id: 'letters', g: 'find', name: 'Saved letters', say: 'Show my saved letters', re: /\b(?:saved (?:letters|documents)|(?:my )?letters|(?:my )?documents)\b/, no: /\bread\b/, run: sub('services', 'letters') },
    { id: 'task', g: 'find', name: 'Give me a task', say: 'Give me a task', ask: true, ai: false },
    // help
    { id: 'emergency', g: 'help', name: 'Emergency card', say: 'Open the emergency card', re: /\bemergency (?:card|page|info(?:rmation)?)\b/, ai: false, run: act('open-ecard') },
    { id: 'lost', g: 'help', name: 'I am lost', say: 'I am lost', ask: true, ai: false },
    { id: 'helpsign', g: 'help', name: 'Help sign for staff', say: 'Show the help sign', re: /\b(?:(?:help|staff) (?:sign|card)|sign for (?:the )?staff)\b/, run: act('hc-open') },
    { id: 'qr', g: 'help', name: 'Emergency QR code', say: 'Show the QR code', re: /\b(?:emergency )?qr(?: code)?\b/, ai: false, run: act('qr-open') },
    // me
    { id: 'pod-card', g: 'me', name: 'My PoD card', say: 'Show my card', re: /\b(?:(?:my|his|her|our|sons?|daughters?|the) (?:pod |p o d |people of determination |determination )?card|(?:pod|determination) card)\b/, no: /\b(?:get|apply|need|want|renew|how|help|emergency|bank|find|book|read)\b/, run: act('mc-open') },
    { id: 'person', g: 'me', name: 'Personal details', say: 'Change the personal details', re: /\b(?:(?:personal|persons?) (?:details?|info(?:rmation)?|data|page|profile)|profile|(?:sons?|daughters?|childs?) (?:details?|info(?:rmation)?|profile|page))\b/, run: act('edit-person') },
    { id: 'medical-card', g: 'me', name: 'Medical card', say: 'Open the medical card', re: /\bmedical cards?\b/, run: sub('family', 'medcard') },
    { id: 'medical', g: 'me', name: 'Medical information', say: 'Open the medical information', re: /\b(?:medical (?:info(?:rmation)?|details?|page|data|record|notes?)|allerg(?:y|ies)(?: list)?|blood (?:type|group))\b/, run: act('edit-medical') },
    // settings
    { id: 'settings', g: 'set', name: 'Settings', say: 'Open settings', re: /\bsettings?\b/, bare: true, run: sub('family', 'settings') },
    { id: 'set-language', g: 'set', name: 'Language', say: 'Open the languages', re: /\b(?:languages?(?: settings?)?)\b/, bare: true, run: sub('family', 'set-lang') },
    { id: 'set-look', g: 'set', name: 'Look and letter size', say: 'Open the look settings', re: /\b(?:(?:look|colou?rs?|letter size|text size|font size|theme)(?: settings?)?|look and text size)\b/, no: /look (?:at|for)/, run: sub('family', 'set-look') },
    { id: 'set-voice', g: 'set', name: 'Voice settings', say: 'Open the voice settings', re: /\b(?:voice|sound|speaking|listening)(?: settings?)\b/, run: sub('family', 'set-voice') },
    { id: 'set-ai', g: 'set', name: 'AI and privacy', say: 'Open the AI settings', re: /\b(?:ai|privacy)(?: and privacy)?(?: settings?)?\b/, run: sub('family', 'set-ai') },
    { id: 'set-connect', g: 'set', name: 'Connections', say: 'Open the connections', re: /\b(?:connections?|connected apps)\b/, run: sub('family', 'set-conn') },
    { id: 'character', g: 'set', name: 'Choose a character', say: 'Change your character', re: /\b(?:characters?|avatars?|(?:your|himmas?) (?:face|look|picture|icon))\b/, run: act('look-open') },
    { id: 'backup', g: 'set', name: 'Save a copy of my data', say: 'Make a backup', re: /\b(?:back ?up|copy of my data|my data|export (?:my )?data)\b/, ai: false, run: act('data') },
    { id: 'tour', g: 'set', name: 'The tour', say: 'Start the tour', re: /\b(?:tour|demo|show me around)\b/, ai: false, run: act('tour-start') },
  ].forEach(add);
  // games and learning
  game('feel', 'Feelings', /\b(?:feelings?|emotions?)(?: games?)?\b/, 'Play the feelings game'); game('word', 'First words', /\b(?:first words?|words?)(?: games?)?\b/, 'Start First words'); game('match', 'Matching', /\bmatch(?:ing)?(?: games?)?\b/, 'Play the matching game');
  game('shape', 'Shapes and colours', /\b(?:shapes?(?: and colou?rs?)?|colou?rs? and shapes?)(?: games?)?\b/, 'Play shapes and colours'); game('count', 'Counting', /\b(?:count(?:ing)?|numbers?)(?: games?)?\b/, 'Play the counting game'); game('next', 'What comes next', /\b(?:whats? comes? next|next step)(?: games?)?\b/, 'Play What comes next'); game('daily', 'Daily skills', /\b(?:daily (?:skills?|life|living))(?: games?)?\b/, 'Play Daily skills');
  [ { id: 'games', g: 'play', name: 'Games', plan: 'Play and learn', say: 'Schedule the games tomorrow at 9 AM', re: /\b(?:(?:the )?(?:learning |play )?games?|play time|playtime|learning|teaching|lessons? time)\b/, at: true, bare: true, run: fs('learn') },
    { id: 'own-pictures', g: 'play', name: 'Our own pictures', plan: 'Learn with our pictures', say: 'Schedule the picture teaching at 4 PM', re: /\b(?:(?:teach(?:ing)?|learn(?:ing)?|lessons?|games?)(?: \w+){0,3} (?:pictures?|photos?)|(?:own |our |family |my |his |her )(?:own )?(?:pictures?|photos?)|(?:pictures?|photos?)(?: (?:teaching|learning|lessons?|games?))?)\b/, no: /\b(?:take|day|card|send|profile)\b/, at: true, run: fs('lnpics') },
    { id: 'family-support', g: 'play', name: 'Learn and play', say: 'Open Learn and play', re: /\b(?:family support|learn(?:ing)? and play(?:ing)?)\b/, at: true, run: fs('home') },
    { id: 'routines', g: 'play', name: 'Routines', say: 'Show the routines', re: /\broutines?\b/, at: true, run: fs('routines') },
    { id: 'activities', g: 'play', name: 'Activities at home', say: 'Open the activities', re: /\b(?:activit(?:y|ies)(?: at home)?|home activities)\b/, at: true, run: fs('acts') },
    { id: 'notes', g: 'play', name: 'Notes about my child', say: 'Open my notes', re: /\b(?:(?:daily |my )?notes?|diary|journal|mood)\b/, no: /medical/, run: fs('notes') },
    { id: 'sensory', g: 'play', name: 'What calms my child', say: 'Open the sensory page', re: /\b(?:sensory(?: profile| page| needs)?|what calms(?: \w+){0,2})\b/, run: fs('sensory') },
    { id: 'report', g: 'play', name: 'Report for the therapist', say: 'Open the report', re: /\b(?:(?:progress |therapist |weekly )?report(?: for the (?:therapist|doctor|school))?)\b/, run: fs('report') },
    { id: 'parent-lessons', g: 'play', name: 'Lessons for parents', say: 'Open the lessons for parents', re: /\b(?:lessons? for parents|parents? lessons?|parents? tips|tips for parents)\b/, run: fs('parents') },
    { id: 'specialist', g: 'play', name: 'When to ask a specialist', say: 'When should I ask a specialist?', re: /\b(?:when (?:should|do|to) (?:i |we )?ask a specialist)\b/, sure: true, run: fs('lnask') },
  ].forEach(add);
  routine('morning', 'Morning routine', /\bmorning(?: routine)\b/, 'Start the morning routine'); routine('after', 'After school routine', /\bafter ?school(?: routine)?\b/, 'Start the after school routine'); routine('bed', 'Bedtime routine', /\b(?:bed ?time|bed|sleep(?:ing)?|night)(?: routine)\b/, 'Start the bedtime routine');

  /* ---------- settings she changes at once ---------- */
  const BIG = /^(?:.{0,24}\b)?(?:(?:make|put|turn|set|change|increase) )?(?:the |my |all )?(?:letters?|text|words?|fonts?|writing)(?: size)?(?: to)? (?:much |a bit |a little )?(bigger|larger|big|large|smaller|small|normal)(?: again)?(?: please)?$|^(?:.{0,20}\b)?(bigger|larger|big|large|smaller|small|normal) (?:letters?|text|words?|fonts?|writing|text size|letter size)(?: please)?$|^(?:the )?(?:letters?|text|words?|writing) (?:is|are) too (small|big|large)$|^(increase|decrease) (?:the )?(?:text|letter|font)(?: size)?$/;
  setting('size', 'Bigger or smaller letters', 'Make the letters bigger', s => { const m = BIG.exec(s); if (!m || NOT.test(s)) return null; const w = m[1] || m[2] || { small: 'bigger', big: 'smaller', large: 'smaller' }[m[3]] || { increase: 'bigger', decrease: 'smaller' }[m[4]]; return { d: /^small/.test(w) ? -1 : w === 'normal' ? 0 : 1 }; },
    (S, a) => { const b = S.textSize; S.textSize = a.d ? clamp(b + a.d, 0, 3) : 1; return S.textSize === b ? a.d > 0 ? 'The letters are already as big as they can be.' : a.d < 0 ? 'The letters are already as small as they can be.' : 'The letters are normal already.' : a.d > 0 ? 'The letters are bigger now.' : a.d < 0 ? 'The letters are smaller now.' : 'The letters are normal again.'; });
  const LANGS = [['en', /\b(?:english|ingles|inglis)\b|الإنجليزي|الانجليزي|انجليزي|انگریزی|अंग्रेज|इंग्लिश|ഇംഗ്ലീഷ/], ['ar', /\barabic\b|العربية|عربي|عربی|अरबी|അറബി/], ['ur', /\burdu\b|اردو|उर्दू|ഉർദു/], ['hi', /\bhindi\b|هندي|الهندية|ہندی|हिंदी|हिन्दी|ഹിന്ദി/], ['tl', /\b(?:tagalog|filipino|pilipino)\b|تاغالوغ|فلبيني|ٹیگالوگ|टैगलॉग|തഗാലോഗ്/], ['ml', /\bmalayalam\b|المالايالامية|مالايالام|ملیالم|मलयालम|മലയാളം/]], LN = { en: 'OK. I speak English now.', ar: 'حسناً، سأتكلم العربية الآن.', ur: 'ٹھیک ہے، اب میں اردو میں بات کروں گی۔', hi: 'ठीक है, अब मैं हिन्दी में बात करूँगी।', tl: 'Sige, Tagalog na ang gagamitin ko.', ml: 'ശരി, ഇനി ഞാൻ മലയാളത്തിൽ സംസാരിക്കും.' };
  LIST.push({ id: 'language', g: 'set', name: 'Change the language', say: 'Change the language to Arabic', any: true, ai: false, now: true, hear: s => {
    if (s.split(' ').length > 8 || /\b(?:translate|say|write|school|teacher|class|learn|does|dont|not)\b/.test(s)) return null; const m = LANGS.find(([, r]) => r.test(s)); if (!m || m[0] === L()) return null;
    return /\b(?:language|speak|talk|switch|change|use|in|to|salita|gamitin)\b|لغة|اللغة|تكلم|بال|غير|زبان|بولو|بدل|भाषा|बोलो|बदल|ഭാഷ|സംസാരിക്ക/.test(s) || !s.replace(m[1], '').trim() ? { v: m[0] } : null; },
    reply: a => { const was = L(); State.get().settings.lang = a.v; Speech.stop(); fresh(); return { text: LN[a.v], back: { lang: was } }; } });
  const flip = (id, name, say, re, off, fn) => setting(id, name, say, s => re.test(s) && !/\b(?:dont|not)\b/.test(s) ? { on: !off.test(s) } : null, fn);
  flip('theme', 'Dark or light', 'Make it light', /^(?:(?:please )?(?:make|turn|switch|change|set|use|put|go) )?(?:it |the app |the screen |everything |to |on |the )*(?:dark|light|bright|night|day)(?: (?:mode|look|theme|colou?rs?))?(?: on)?$/, /\b(?:light|bright|day)\b/, (S, a) => { S.theme = a.on ? 'dark' : 'light'; return a.on ? 'It is dark now.' : 'It is light now.'; });
  flip('contrast', 'Strong contrast', 'Turn on high contrast', /^(?:turn |switch |use |make |set |put )?(?:it )?(?:on |off )?(?:the )?(?:high|strong|more) contrast(?: mode)?(?: on| off)?$/, /\boff\b/, (S, a) => { S.contrast = a.on; return a.on ? 'Strong contrast is on.' : 'Strong contrast is off.'; });
  flip('easy', 'Easy mode', 'Turn on Easy mode', /^(?:turn |switch |use |set |put )?(?:on |off )?(?:the )?(?:easy|simple) (?:mode|look|view)(?: on| off)?$/, /\boff\b/, (S, a) => { S.simple = a.on; return a.on ? 'Easy mode is on: fewer words, bigger buttons.' : 'Easy mode is off.'; });
  flip('moving', 'Moving pictures', 'Stop the moving pictures', /^(?:turn |switch )?(?:on |off |stop |start )?(?:the )?(?:moving pictures?|animations?|movement|motion)(?: on| off)?$/, /\b(?:off|stop)\b/, (S, a) => { Scene.setMotion(a.on); return a.on ? 'The pictures move again.' : 'The pictures stand still now.'; });
  flip('style', 'Star or Aurora look', 'Change to the Aurora look', /^(?:(?:change|switch|turn|use|set|put|make|show|go) )?(?:it |me |you )?(?:back )?(?:to |on )?(?:the )?(?:aurora|star)(?: (?:look|style|mode|theme))?$/, /\bstar\b/, (S, a) => { S.style = a.on ? 'aurora' : 'star'; return a.on ? 'This is my Aurora look.' : 'I am a star again.'; });
  flip('voice', 'My voice on or off', 'Turn off your voice', /^(?:(?:turn |switch )(?:on |off )?(?:your |the |himmas? )?(?:voice|sound)(?: on| off)?|(?:be|stay) (?:quiet|silent)|mute(?: yourself)?|unmute(?: yourself)?|(?:your )?voice (?:on|off)|(?:please )?(?:talk|speak) (?:to me )?again)$/, /\b(?:off|quiet|silent|mute)\b/, (S, a) => { S.quiet = !a.on; if (!a.on) Speech.stop(); return a.on ? 'My voice is on again.' : 'OK, I am quiet now. I still listen and write the answer.'; });
  flip('keep', 'Keep listening', 'Keep listening after your answer', /^(?:(?:turn (?:on|off) )?(?:keep (?:talking|listening)|continuous talk)(?: after (?:your|the|an) answer)?(?: on| off)?|stop listening after (?:your|the|an) answer)$/, /\b(?:off|stop)\b/, (S, a) => { S.keepTalking = a.on; return a.on ? 'I keep listening after my answer.' : 'I stop listening after my answer. Tap the microphone to talk.'; });

  /* ---------- details of the person: she writes them in the form, the person saves ---------- */
  const EM = { 'abu dhabi': 'Abu Dhabi', dubai: 'Dubai', sharjah: 'Sharjah', ajman: 'Ajman', 'umm al quwain': 'Umm Al Quwain', 'ras al khaimah': 'Ras Al Khaimah', fujairah: 'Fujairah', 'al ain': 'Abu Dhabi' };
  const OF = '(?:my |our |the |his |her )?(?:(?:sons?|daughters?|childs?|kids?|boys?|girls?|brothers?|sisters?|persons?) )?', cap = x => x.trim().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
  LIST.push({ id: 'person-change', g: 'me', name: 'Change the name, age or emirate', say: 'Change the age to 8', fill: true, ai: false, hear(s) {
    if (NOT.test(s) || State.get().user.role === 'self' && /^my name/.test(s)) return null; let m;
    if (m = new RegExp(`^(?:please )?(?:change|update|correct|set) ${OF}name to ([\\p{L} ]{2,40})$`, 'u').exec(s) || new RegExp(`^(?:my |our )(?:son|daughter|child)s? name is ([\\p{L} ]{2,40})$`, 'u').exec(s)) return { ppName: cap(m[1]) };
    if (m = new RegExp(`^(?:please )?(?:change|update|correct|set) ${OF}age to (\\d{1,3})(?: years?(?: old)?)?$`).exec(s) || /^(?:my |our )(?:son|daughter|child) (?:is|turned|just turned) (?:now )?(\d{1,2})(?: years? old)?(?: now| today)?$/.exec(s)) return +m[1] > 0 && +m[1] < 120 ? { ppAge: m[1] } : null;
    if (m = new RegExp(`^(?:(?:we|i) (?:have )?moved to|(?:we|i) (?:now )?live in|(?:please )?(?:change|update|set) ${OF}(?:emirate|city|home|address|place) to) (${Object.keys(EM).join('|')})(?: now)?$`).exec(s)) return { ppEm: EM[m[1]] };
    return null; },
    reply: () => t('doWrote'), run(a) { Person.open(); setTimeout(() => { for (const [k, v] of Object.entries(a || {})) { const e = $('#' + k); if (!e) continue; e.value = v; e.dispatchEvent(new Event(k === 'ppEm' ? 'change' : 'input', { bubbles: true })); glow(e); } }, 60); } });
  LIST.push({ id: 'my-name', g: 'me', name: 'How I call you', say: 'Call me Sara', fill: true, ai: false, now: true, hear(s) { const m = /^(?:please )?(?:call me|my name is|change my name to) ([\p{L}]{2,20}(?: [\p{L}]{2,20})?)$/u.exec(s); return m && !/\b(?:an?|the|my|ambulance|taxi|later|back|tomorrow|not|when|if|mom|police|someone)\b/.test(m[1]) ? { n: cap(m[1]) } : null; },
    reply(a) { const u = State.get().user, was = u.name; u.name = a.n; State.save(); UI.render(); return { text: `OK, ${a.n}!`, name0: was || '' }; } });
  /** medical words are found here, before anything could be sent. She writes them in the page, reads them back with the phone's own voice, and waits for Save. */
  const FIELD = [['mAll', /^allerg/, 'Allergies'], ['mMeds', /^(?:medicin|medicat|tablet|pill)/, 'Medicines'], ['mCond', /^(?:condition|diagnos|illness|disease)/, 'Conditions']];
  LIST.push({ id: 'medical-add', g: 'me', name: 'Add to the medical information', say: 'Add peanuts to the allergies', fill: true, ai: false, hear(s, raw) {
    if (/\b(?:dont|do not|not|never|remind|what|when|how|why|should|can i|is it|at \d)\b/.test(s)) return null; let m; const low = String(raw).toLowerCase().trim();
    if (m = /^(?:please )?(?:(?:my |his |her |our |the )?(?:(?:sons?|daughters?|childs?) )?blood (?:type|group) is|(?:set|change|update|add) (?:my |his |her |the )?(?:(?:sons?|daughters?|childs?) )?blood (?:type|group) (?:to|as)?) *(ab|a|b|o|0)\s*(\+|-|−|positive|negative|plus|minus)\.?$/.exec(low.replace(/['’]/g, ''))) return { f: 'mBlood', x: (m[1] === '0' ? 'O' : m[1].toUpperCase()) + (/^(?:\+|p)/.test(m[2]) ? '+' : '-') };
    if (m = /^(?:please )?(?:add|put|write|save) (?:the )?(.{2,80}?) (?:to|in|into|under|as) (?:an? |the |my |his |her |our )?(?:(?:sons?|daughters?|childs?) )?(?:list of )?(allerg\w*|conditions?|diagnos\w*|medicines?|medications?|medicine list|medication list)(?: list| page)?$/.exec(s)) { const f = FIELD.find(([, r]) => r.test(m[2])); return f ? { f: f[0], x: m[1] } : null; }
    if (m = /^(?:my (?:son|daughter|child|brother|sister|mother|father|mom|dad)|he|she|i|we) (?:is|am|are|has|have) (?:also )?(?:an? )?(?:allergic to|allerg(?:y|ies) to) (.{2,60})$/.exec(s)) return { f: 'mAll', x: m[1] };
    return null; },
    reply: () => t('doStay'), run(a) { Act['edit-medical'](); setTimeout(() => { const e = $('#' + a.f); if (!e) return; const has = e.value.trim(); if (a.f === 'mBlood') e.value = a.x; else if (!has.toLowerCase().split(/[,\n]+/).map(y => y.trim()).includes(a.x)) e.value = has ? `${has.replace(/[,\s]+$/, '')}, ${a.x}` : cap(a.x.slice(0, 1)) + a.x.slice(1); glow(e);
      if (!Quiet.on) setTimeout(() => { if (!$('#' + a.f)) return; const n = a.f === 'mBlood' ? 'Blood type' : FIELD.find(f => f[0] === a.f)[2]; Speech.stop(); Pro.say(`${n}: ${a.x.replace('+', ' positive').replace(/-$/, ' negative')}. ${t('doCheck')}`); }, 1500); }, 80); } });
  const glow = e => { e.classList.add('doglow'); e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  /* ---------- share the app ---------- */
  function shareApp() {
    const text = `${t('doShareM')} ${SITE}`;
    UI.sheet(t('doShareT'), `<p class="muted">${h(t('doShareS'))}</p><div class="dosh"><a class="btn block primary" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">${ICON.msg}<span>WhatsApp</span></a>${navigator.share ? `<button class="btn block" data-act="do-share">${FAM_SHARE}<span>${h(t('lostShare'))}</span></button>` : ''}<button class="btn block" data-act="do-copy">${FAM_COPY}<span>${h(t('doCopy'))}</span></button><p class="dolink" dir="ltr">${h(SITE.replace('https://', ''))}</p></div>`, [{ label: t('close') }]);
  }
  const FAM_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2.600"/><circle cx="17.500" cy="6" r="2.600"/><circle cx="17.500" cy="18" r="2.600"/><path d="M8.400 10.800l6.700-3.600M8.400 13.200l6.700 3.600"/></svg>';
  Act['do-share'] = () => { try { navigator.share({ text: t('doShareM'), url: SITE }).catch(() => { }); } catch (e) { } };
  Act['do-copy'] = async () => { try { await navigator.clipboard.writeText(`${t('doShareM')} ${SITE}`); UI.toast(t('doCopied')); } catch (e) { UI.toast(SITE, 9000); } };

  /* ---------- "I need help" and "What can you do?" ---------- */
  const HELP = [['tel:998', 'call', 'doAmb', '998', 'sos'], ['tel:999', 'call', 'doPol', '999', 'sos'], ['lost', 'pin', 'doLost', ''], ['do-family', 'fam', 'doFam', ''], ['hc-open', 'sign', 'doSign', ''], ['do-more', 'more', 'doMore', '']];
  const PIC = { call: '<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15.500 15.500 0 0 1 4.500 5.500a2 2 0 0 1 2-2z"/>', pin: '<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', fam: '<circle cx="8.500" cy="8" r="3.200"/><circle cx="16.500" cy="9.500" r="2.500"/><path d="M2.500 20c0-3.800 2.700-6 6-6s6 2.200 6 6M15.500 14.600c3 0 5.500 1.700 5.500 5"/>', sign: '<rect x="4" y="3.500" width="16" height="12" rx="2.500"/><path d="M12 15.500v5M8 20.500h8M8 8h8M8 11h5"/>', more: '<circle cx="6" cy="12" r="1.600"/><circle cx="12" cy="12" r="1.600"/><circle cx="18" cy="12" r="1.600"/>' };
  const pic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${PIC[k]}</svg>`;
  const helpHTML = () => `<div class="dohelp" role="group" aria-label="${h(t('doHelpQ'))}">${HELP.map(([a, i, k, n, c = '']) => /^tel:/.test(a) ? `<a class="${c}" href="${a}">${pic(i)}<b>${h(t(k))}</b><small>${n}</small></a>` : `<button type="button" data-act="${a}">${pic(i)}<b>${h(t(k))}</b></button>`).join('')}</div>`;
  LIST.push({ id: 'help', g: 'help', name: 'I need help', say: 'I need help', ai: false, hear: s => /^(?:(?:please |himma )*(?:i|we) (?:really )?need (?:some |your )?help(?: now| please| right now)?|(?:please )?help(?: me| us)?(?: please| now)?)$/.test(s) ? {} : null, reply: () => ({ text: '', q: t('doHelpQ'), say: t('doHelpQ'), dohelp: 1, stay: 1 }) });
  Act['do-more'] = () => { const m = Help.hear('can you help me'); if (m) { Chat.push(m); UI.renderAsk(); } };
  Act['do-family'] ||= () => Act['hl-people']();
  const TOP = ['ev-toilet', 'remind', 'games', 'message', 'parking', 'own-pictures', 'size'];
  LIST.push({ id: 'can', g: 'help', name: 'What can you do?', ai: false, show: false, hear: s => /^(?:himma )?(?:what (?:else )?(?:can|do) you do(?: for (?:me|us))?|what are you able to do|how can you help(?: (?:me|us))?|what can (?:i|we) (?:ask|say|do)(?: (?:you|here|with (?:you|this app|himma)))?|show (?:me )?(?:everything|all) you can do|what can himma do|show (?:me )?(?:your |the )?(?:skills|abilities|features|commands))$/.test(s) ? {} : null, reply: () => ({ text: t('doCan'), say: t('doCan'), docan: 1, stay: 1 }) });
  const rowHTML = d => `<button type="button" class="dorow" data-act="do-try" data-id="${h(d.id)}"><span><b>${h(d.name)}</b><small>“${h(d.say)}”</small></span>${ICON.chev}</button>`;
  const shown = g => LIST.filter(d => d.g === g && d.say && d.show !== false);
  function all() { UI.sheet(t('doCanT'), `<p class="muted">${h(t('doCanNote'))}</p>${G.filter(([g]) => shown(g).length).map(([g, n]) => `<details class="dogrp"><summary><b>${h(n)}</b><small>${shown(g).length}</small></summary><div>${shown(g).map(rowHTML).join('')}</div></details>`).join('')}`, [{ label: t('close') }]); }
  Act['do-all'] = all;
  Act['do-try'] = el => {
    const d = get(el.dataset.id); if (!d) return; const go = () => { if (d.fill) { UI.go('ask'); Himma.leave(); UI.renderAsk(); const i = $('#askInput'); if (i) { i.value = d.say; i.dispatchEvent(new Event('input', { bubbles: true })); i.focus(); i.select?.(); } } else Chat.ask(d.say); };
    if (UI.sheetOpen) { UI.closeSheet(); setTimeout(go, 290); } else go();
  };
  Act['do-run'] = el => { const id = el.dataset.id, occ = el.dataset.occ; if (occ && !window.Lock?.on) { Sched.setStatus(occ, 'done'); Pro.hide(); UI.render(); } run(id); };
  Act['do-back'] = el => { const m = State.get().chat[+el.dataset.i]; if (!m || !m.back) return; const S = State.get().settings; for (const [k, v] of Object.entries(m.back)) if (v === null) delete S[k]; else S[k] = v; delete m.back; fresh(); UI.toast(t('doGoneT')); };

  return { LIST, G, add, get, hear, when, find, norm, tidy, asked, run, plan, answer, setting, helpHTML, all, rowHTML,
    /** what the AI is told: the same list, only names. Never what is inside. */
    forAI: () => LIST.filter(d => d.run && d.ai !== false && (!d.hear || d.re)).map(d => ({ id: d.id, what: d.name, ...(d.at ? { at: true } : {}) })),
    topHTML: () => `<div class="docan">${TOP.map(get).filter(Boolean).map(rowHTML).join('')}<button type="button" class="btn block" data-act="do-all">${h(t('doCanAll'))}</button></div>` };
})();

/* ---------- where it is used ---------- */
{ const _s = Act.send; Act.send = function () {
  const inp = $('#askInput'), text = inp ? inp.value.trim() : ''; if (!text || Agent.busy || window.Lock?.on || Msg.live() || Chat.waiting() || Himma.pending || Task.waits()) return _s.apply(this, arguments);
  const r = Does.hear(text); if (!r || Lost.heard(text) || Chat.isEmergency(text) && r.d.id !== 'emergency') return _s.apply(this, arguments);
  const voice = Chat.voice; Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; Himma.leave(); Chat.push({ role: 'me', local: true, text }); return Does.answer(r, voice);
}; }
{ const _h = Chat.html; Chat.html = function (m, i) {
  let x = _h.apply(this, arguments); if (!m || m.role === 'me') return x; let y = m.dohelp ? Does.helpHTML() : m.docan ? Does.topHTML() : '';
  if (m.back) y += `<div class="acts"><button class="btn sm" data-act="do-back" data-i="${i}">↺ ${h(t('doBack'))}</button></div>`; if (m.does && Does.get(m.does)) y += `<div class="acts"><button class="btn sm" data-act="do-run" data-id="${h(m.does)}">${h(t('doAgain'))}</button></div>`;
  return y ? x.replace(/<\/div>$/, () => y + '</div>') : x;
}; }
/* the AI may use the list too: "do" opens or plans it. Plans are saved here, with the same checks. */
{ const _c = Agent.context; Agent.context = function (kind = 'full') { const c = _c.apply(this, arguments); if (kind === 'full' && c) c.does = Does.forAI(); return c; };
  const _a = Actions.apply; Actions.apply = function (list, o = {}) {
    const mine = P2.arr(list).filter(a => a && a.type === 'do'), out = _a.call(this, P2.arr(list).filter(a => !a || a.type !== 'do'), o); if (!mine.length) return out;
    mine.slice(0, 4).forEach(a => {
      const d = Does.get(P2.str(a.id, 40)); if (!d || !d.run || d.ai === false || d.hear && !d.re) return; if (window.Lock?.on) { out.cards.push({ ok: false, text: t('doLock') }); return; }
      const days = [...new Set(P2.arr(a.days).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort(), time = P2.time(a.time), date = isKey(a.date) ? a.date : '';
      if (time || days.length || date) { if (!d.at) return; if (!time) { out.cards.push({ ok: false, text: `${d.name}: ${t('aNoTime')}` }); return; } const c = Does.plan(d, { date, days, time }); out.cards.push(c); if (c.ok) out.changed = true; }
      else if (o.ask && !out.opened) { out.opened = true; setTimeout(() => Does.run(d.id), 1100); }
    }); return out;
  }; }
/* the reminder card and the reminder's own page have the button "Start now" */
{ const btn = (o, big) => { const d = o.r.run && Does.get(o.r.run); return d ? `<button class="btn primary dostart${big ? ' block' : ''}" data-act="do-run" data-id="${h(d.id)}" data-occ="${h(o.occ)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z"/></svg><span>${h(t('doNow'))}</span></button>` : ''; };
  const _d = Pro.draw; Pro.draw = function (o) { const r = _d.apply(this, arguments), b = btn(o); if (b) { const a = this.el.querySelector('.nowacts'); if (a) { a.querySelector('.primary')?.classList.remove('primary'); a.insertAdjacentHTML('beforebegin', b); } } return r; };
  const _o = Act['occ-open']; Act['occ-open'] = function (el) { const r = _o.apply(this, arguments), o = Rem.find(el.dataset.occ, el.dataset.day), b = o && btn(o, true); if (b) $('#sheetBody')?.insertAdjacentHTML('beforeend', b); return r; }; }
