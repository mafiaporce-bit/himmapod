/* Himmapod: "The medicine has 10 left" and "My son is having a meltdown".
   1. Stock: how long the medicine still lasts. Everything stays on this phone: these sentences are answered here, before the AI can see them, and are read
      aloud only with the phone's own voice. It is counted from what the person said, so every text says "about" and "please check the box".
      She never says or suggests a dose: a number of tablets is counted with the reminder times and the person must say yes to it once. She never tells anyone to take less.
      State.medStock = [{ id, rid, name, days, from, end, again }] (missing in old data = nothing known). rid = the medicine reminder ('' = "the medicine"), end = from + days, again = "remind me tomorrow".
      Reminders: 5 and 3 days before and on the last day, at 10:00: a card on Today, the reminder card (Pro) and the phone's own notification (Phone.plan), always without the name.
      Never in Agent.context. Family sharing: locked with the family code, the same rule as for medicine reminders.
   2. Calm: panic, a meltdown, stress. Works at once and without internet. FIRST one safety question. A danger sign in the sentence opens the emergency card, as always.
      Words about not wanting to live are not taken here: smalltalk.js ('care') answers them. General comfort only: no diagnosis, no medicine, no promise. Nothing of it is kept.
      The steps follow these pages (read on 30 Dec 2026), in our own words:
        National Autistic Society, Meltdowns: https://www.autism.org.uk/advice-and-guidance/behaviour/meltdowns/all-audiences  (time, a quiet and safe space, less noise and light, people move along)
        Autistica, Supporting with meltdowns: https://www.autistica.org.uk/what-is-autism/supporting-meltdowns  (slow, low voice, short sentences, move away what can hurt, do not hold)
        Raising Children Network, Meltdowns: https://raisingchildren.net.au/autism/behaviour/common-concerns/meltdowns-autistic-children-teenagers  (space, no touching, not too many words, wait)
        NHS, Panic disorder: https://www.nhs.uk/conditions/panic-disorder/  (stay where you are, breathe slowly) and NHS, Breathing exercises for stress:
        https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/  (feet flat on the floor, in through the nose, out through the mouth, do not force it)
        Mind, Panic attacks: https://www.mind.org.uk/panic-attacks  (use the senses, hold something soft) */
Object.assign(STR.en, {
  csThe: 'The medicine', csDays: 'How many days will it last?', csDaysNow: 'How many days will it last now, all together?', csDaysT: 'Please look in the box. Then I can remind you in time.', csWhich: 'Which medicine?', csDk: 'I don’t know', csDkT: 'No problem. Look in the box, and tell me later.', csD: '{n} days', csD1: '1 day',
  csEach: 'One each time', csPer1: 'once a day', csPerN: '{n} times a day', csPerW: '{n} times a week', csLeft: '{n} left. {how} = about {d}.', csNew: '{n} new. {how} = about {d}.', csPlus: 'With the {a} you still have: about {d}.', csRight: 'Is that right?', csYes: 'Yes, save', csChange: 'Change', csUntil: 'Good until about', csRem: 'I remind you',
  csSaved: 'OK. It is good for about {d}, until about {date}. Please check the box too.', csSoon: 'It is good for about {d}, until about {date}. It is time to get more. Please check the box.', csNone: 'Then please get more today. If you cannot get it, ask a doctor or a pharmacist.',
  csIs: 'It is good for about {d}, until about {date}. Please check the box.', csLast: 'Today is about the last day. Please check the box, and get more today.', csPast: 'It may be finished since about {date}. Please check the box, and get more today.', csNo: 'I don’t know yet.', csMany: 'This is what I know. It is about right, so please check the boxes.',
  csT: 'Time to get more medicine', csB: 'About {d} left', csB0: 'About the last day', csBx: 'It may be finished', csCheck: 'Please check the box.', csGot: 'I got more', csTom: 'Remind me tomorrow', csTomT: 'OK. I remind you tomorrow at {time}.', csPh: 'Call the pharmacy', csStop: 'Stop counting', csStopT: 'OK. I do not count it any more.', csUndo: 'Change it back',
  csDose: 'I cannot say anything about how much to take. Please do not change it by yourself. Ask the doctor or the pharmacist.', csAgain: 'I did not understand the days.', csOff: 'OK. I did not save anything.', csMed: 'Is this about a medicine?', csMedY: 'Yes', csMedN: 'No', csHere: 'That stays on this phone, so I answer it here.', csPriv: 'It stays on this phone.', csHide: '…',
  cmHere: 'I am here with you. First:', cmSafe: 'Is someone in danger, hurt, or not breathing well?', cmSafeS: 'Also when someone fainted, or suddenly cannot speak or move.', cmYes: 'Yes, call 998', cmNo: 'No, but help us', cmNoMe: 'No, but help me', cmStep: 'Step {i} of {n}', cmNext: 'Next', cmFrom: 'From the start', cmBetter: 'It is better now', cmBreathe: 'Breathe together', cmBoard: 'Talk board', cmCall: 'Call someone', cmQuiet: 'Quiet screen', cmLikes: 'What calms my child', cmEnd: 'I am glad. You did well. Take your time now.', cmTap: 'Tap the red button to call 998.', cmHurt: 'Danger: call 998',
  cmSrc: 'Where is this from?', cmSrcT: 'General tips from these pages, in my own words. Checked on {date}. This is not medical advice.', cmIn: 'Breathe in', cmOut: 'Breathe out', cmOwn: 'Go at your own speed.', cmBack: 'Back', cmLeave: 'Tap to go back',
  famWhat: 'Shared: the person\'s card and medical notes, contacts, reminders, how long the medicine lasts, benefits, places, letters, talk board and pictures. Not shared: your chats with the AI and this phone\'s settings.',
});

/* ================= how long the medicine lasts ================= */
const Stock = (() => {
  const AT = '10:00', BEFORE = [5, 3, 0], low = x => String(x || '').toLowerCase().replace(/\s+/g, ' ').trim(), days = n => t(n === 1 ? 'csD1' : 'csD', { n }), date = k => fmtDate(k, { abs: true });
  const ok = x => isObj(x) && typeof x.id === 'string' && !!x.id && isKey(x.end) && isKey(x.from);
  /** the medicines of the plan: the same name in the morning and in the evening is one medicine */
  function meds() {
    const out = []; State.get().reminders.forEach(r => { if (r.kind !== 'medicine' || r.active === false || !r.title || !r.once && r.until && r.until <= todayKey()) return; let g = out.find(x => low(x.name) === low(r.title)); if (!g) out.push(g = { rid: r.id, name: r.title, ids: [], week: 0, times: 0, daily: true }); g.ids.push(r.id); if (r.once) return; const n = new Set(P2.arr(r.days)).size; g.week += n; g.times++; if (n < 7) g.daily = false; }); return out;
  }
  const of = x => x.rid ? meds().find(g => g.ids.includes(x.rid) || low(g.name) === low(x.name)) || null : null;
  /** what is counted now. A medicine that is not in the plan any more is not counted. */
  const all = () => P2.arr(State.get().medStock).filter(x => ok(x) && (!x.rid || of(x)));
  const get = id => all().find(x => x.id === id) || null, name = x => x.rid ? (of(x)?.name || x.name) : t('csThe'), left = x => dayDiff(todayKey(), x.end), same = g => all().find(x => g ? x.rid && of(x)?.rid === g.rid : !x.rid) || null;
  const dues = x => [...new Set([...BEFORE.map(n => addDays(x.end, -n)).filter(k => k > x.from), ...(isKey(x.again) && x.again > x.from ? [x.again] : [])])].sort();
  const later = x => isKey(x.again) && x.again > todayKey(), soon = x => left(x) <= 5 && left(x) >= -14;

  function save(g, n, id) {
    const st = State.get(), old = id ? get(id) : same(g), was = old ? JSON.parse(JSON.stringify(old)) : null, tk = todayKey(); if (!Array.isArray(st.medStock)) st.medStock = [];
    const o = { days: n, from: tk, end: addDays(tk, n), again: '' }; let x = old; if (x) Object.assign(x, o); else { x = { id: uid(), rid: g?.rid || '', name: g?.name || '', ...o }; st.medStock.push(x); }
    if (Pro.cur?.stock?.id === x.id) Pro.hide(); State.save(); Notify.schedule(); if (UI.tab === 'today') UI.render(); return { x, was };
  }
  function drop(id) { const st = State.get(); st.medStock = P2.arr(st.medStock).filter(x => x && x.id !== id); if (Pro.cur?.stock?.id === id) Pro.hide(); State.save(); Notify.schedule(); }

  /* ---------- the words ---------- */
  const N1 = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), N10 = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const digits = s => s.replace(new RegExp(`\\b(${N10.join('|')})(?: (${N1.slice(0, 9).join('|')}))?\\b`, 'g'), (_, a, b) => String((N10.indexOf(a) + 2) * 10 + (b ? N1.indexOf(b) + 1 : 0))).replace(new RegExp(`\\b(?:${N1.join('|')})\\b(?! each)`, 'g'), w => String(N1.indexOf(w) + 1)).replace(/\b(?:a|1) hundred\b/g, '100').replace(/\b(?:a|another) (?=(?:day|week|month)\b)/g, '1 ').replace(/\ba couple of (?=(?:day|week|month)s\b)/g, '2 ');
  const UNIT = '(?:tablets?|tabs?|pills?|capsules?|sachets?|patches|doses?)', MED = `(?:medicines?|medicin|medecines?|medications?|meds?|syrups?|inhalers?|(?:eye|ear) ?drops|insulin|vitamins?|antibiotics?|${UNIT})`, WHO = '(?:we|i|he|she|they|you|there|mom|mum|dad|my \\w+)';
  const R = x => new RegExp(x);
  const OTHER = /^(?:tell|text|message|write|send|whatsapp|sms|ask|call|say|translate|read|remind|add|open|show|find|where|buy|order|move|cancel|delete|remove|plan|book|schedule|help me write|how (?:can|do|should) (?:i|we) (?:get|buy|order|refill|open|store|give|take))\b/;
  const ASK = [R(`\\b(?:do|does|have|has|is|are) (?:we|i|he|she|they|there)\\b(?: still| have| any| enough| got| some| more)* (?:of )?(?:the |his |her |my |our )?${MED}\\b(?: left| enough| remaining| for .*)?$`), R(`\\bhow (?:much|many|long)\\b.*\\b${MED}\\b.*\\b(?:left|last|lasts|remaining|remains?|have|enough|good)\\b`), R(`\\bhow (?:much|many|long)\\b.*\\b(?:left|last|good|have)\\b.*\\b${MED}\\b`), R(`\\bwhen\\b.*\\b${MED}\\b.*\\b(?:run|runs|out|finish(?:es|ed)?|ends?|over|empty)\\b`), R(`\\bwhen\\b.*\\b(?:run out of|need (?:more|new)|get more|buy (?:more|new))\\b.*\\b${MED}\\b`), R(`^(?:is|are) (?:the |his |her |my |our )?(?:\\w+ )?${MED} (?:still )?(?:enough|finished|running (?:out|low)|empty|good)`), R(`^(?:what about|how about|how is|check) (?:the |his |her |my |our )?${MED}(?: left| stock)?$`)];
  const SIG = /\b(?:left|remaining|remains?|runs? (?:out|low)|running (?:out|low)|ran out|(?:almost|nearly|soon|already|is|are|all|its) (?:\w+ )?(?:finish(?:ed|ing)|gone|empty|over|out)|finish(?:es)? (?:soon|today|tomorrow|in|on)|good (?:for|until|till)|enough|(?:will|does|can|should|would|to|it|medicine|tablets|pills|these|they|only) lasts?|lasts? (?:for |us |him |her |about |until |another |only )*\d|out of|no more|refill(?:ed|s)?|stock|supply|(?:\d+|few) days? of)\b/;
  const DOSE = /\b(?:give|gives|take|takes|use|using|taking|giving) (?:\w+ ){0,3}(?:less|half|double|extra|more)\b|\b(?:skip|stretch|half (?:a )?(?:tablet|pill|dose)|how (?:many|much) (?:should|can|do|must)|(?:should|can|may|could) (?:he|she|i|we|they|my \w+) (?:take|have|stop|miss|give|use))\b/;
  const MORE = R(`\\b(?:bought|got|picked up|received|collected|brought)\\b.*\\b(?:new|more|another|refill)\\b|\\brefilled\\b|\\b(?:bought|picked up|received|collected|got) (?:the |his |her |my |our |some )?(?:\\d+ )?(?:days? of )?${MED}\\b|\\b(?:have|has) (?:a |the )?(?:\\d+ )?new (?:box|bottle|pack|strip|ones|${MED})\\b`);
  const BARE = /^(?:(?:we|i|mom|mum|dad|he|she) )?(?:have |has |just |already )*(?:(?:bought|got|picked up) (?:about )?(?:\d+ )?(?:new|more)(?: ones| of (?:them|it))?|refilled(?: (?:it|them|that))?(?: with \d+)?)(?: today| now| already| yesterday)?$/;
  const ZERO = R(`\\b(?:no (?:more )?(?:\\w+ )?${MED}\\b|${MED}\\b.*\\b(?:ran out|(?:is|are|has|have) (?:all |already |completely |now )*(?:finished|gone|empty|over|out|run out))|(?:ran|run|are|am|is) out of|nothing left|0 left)`), NOTZERO = /\b(?:almost|nearly|soon|not|dont|will|going to|before|when|if|about to)\b/;
  const NOTMED = /\b(?:batter\w*|phone|tablet (?:battery|computer)|charg\w*|days?|minutes?|hours?|km|kilomet\w*|tasks?|guests?|money|dirhams?|seats?|tickets?|points?|pages?|lessons?|sessions?|percent|class|classes|weeks?|months?|years?|people|games?|car|fuel|petrol|taxi|meetings?|messages?|exams?|holidays?)\b/;

  /** days in a sentence: "10 days", "2 weeks", "until 9 January" */
  function span(s) {
    const l = [...s.matchAll(/\b(\d{1,3}) (?:more |full |whole |extra )?(day|week|month)s?\b/g)]; if (l.length === 1) return +l[0][1] * { day: 1, week: 7, month: 30 }[l[0][2]]; if (l.length) return null;
    const u = /\b(?:until|till|through|on|finish(?:es)?|ends?) (?:the )?(.+)$/.exec(s); if (u) { const w = Does.when('on ' + u[1].replace(/^on /, '')); if (w.date && !w.time) { const n = dayDiff(todayKey(), w.date); if (n >= 0) return n; } if (/^tomorrow\b/.test(u[1])) return 1; } return null;
  }
  /** pieces: one clear number of tablets. A bottle, a box or millilitres cannot be counted in days. */
  function pieces(s, raw) {
    if (/\d[.,]\d/.test(raw) || /\b(?:box(?:es)?|bottles?|packs?|packets?|strips?|sheets?|ml|litres?|spoons?|percent|half|quarter|few|some)\b/.test(s)) return null;
    const l = [...s.replace(/\b\d+ ?(?:mg|mcg|g|iu|ml|units?)\b/g, ' ').replace(/\b\d+ (?:more |full )?(?:day|week|month|hour|year|time)s?\b/g, ' ').matchAll(/(?<![\p{L}\d-])\d{1,4}(?![\p{L}\d:])/gu)]; return l.length === 1 ? +l[0][0] : null;
  }
  const named = s => { const l = meds().filter(g => { const w = Does.norm(g.name); return w.length > 2 && (` ${s} `).includes(` ${w} `) || Meds.has(g.name) && w.split(' ').some(x => x.length > 3 && !Meds.common(x) && (` ${s} `).includes(` ${x} `)); }); return l.length === 1 ? l[0] : null; };
  /** the last thing she asked about the medicine, when it is still the last thing in the chat */
  const last = () => { const c = State.get().chat; for (let i = c.length - 1; i >= 0 && i >= c.length - 2; i--) if (c[i].role === 'bot') return c[i].care === 'med' ? c[i] : null; return null; };

  /** a sentence → what is meant, or null. { k: 'ask' | 'left' | 'more' | 'dose' | 'maybe' | an answer to her question } */
  function hear(s, raw) {
    if (!s || L() !== 'en' || String(raw).length > 400) return null; raw = String(raw ?? s); const q = last(), a = q?.cs && q.choices?.length ? answer(q.cs, digits(s), raw) : null; if (a) { const n = a.again || a.k === 'left' && !a.g ? parse(s, raw, q) : null; return n && (n.n != null || n.days != null || n.k !== 'left') ? { ...n, g: n.g || q.cs.g } : a; }
    return parse(s, raw, q);
  }
  function parse(s, raw, q) {
    s = digits(s.replace(/^(?:(?:please|himma|hey|hi|hello|ok|okay|so|and|now|oh|well|can you|could you) )+/, '').replace(/^(?:tell|show) me (?=how|when|if|do )/, '').replace(/^remind me (?=(?:when|before|if)\b.*\b(?:run|runs|finish|finished|finishes|out|left|ends?|empty)\b)/, 'when '));
    if (/^stop counting (?:the |my |his |her |our )?(?:\w+ )?/.test(s) && (R(`\\b${MED}\\b`).test(s) || named(s))) return { k: 'stop', g: named(s)?.rid };
    if (OTHER.test(s)) return null; const g = named(s), med = R(`\\b${MED}\\b`).test(s) || !!g || Meds.has(raw), some = meds().length > 0 || all().length > 0, rid = g?.rid;
    if (!med) {
      if (some && BARE.test(s)) return { k: 'more', n: pieces(s, raw), days: span(s) };
      const m = /^(?:only |still |just )*(?:(.{1,40}?) (?:has|have|is|are|got) )?(?:only |about |just |still )*(\d{1,4})(?: of (?:them|it))? (?:left|remaining)(?: now| today)?$/.exec(s); if (m && !NOTMED.test(s) && (q || some)) return q && (!m[1] || /^(?:we|i|he|she|it|they|there)$/.test(m[1])) ? { k: 'left', n: +m[2] } : { k: 'maybe', n: +m[2], raw };
      return null;
    }
    if (/\bleft (?:his|her|my|our|the|their|it|them|at|behind|home)\b/.test(s) && !/\d+ (?:\w+ )?left\b/.test(s) || /\b(?:after opening|side effects?|expir\w*)\b/.test(s)) return null;
    const sig = SIG.test(s), many = MORE.test(s); if (DOSE.test(s) && (sig || many)) return { k: 'dose' };
    if (ASK.some(r => r.test(s))) return { k: 'ask', g: rid };
    if (many && !/\b(?:need|want|must|have to|should|will|tomorrow|going to)\b/.test(s)) return { k: 'more', g: rid, n: pieces(s, raw), days: span(s) };
    if (ZERO.test(s) && !NOTZERO.test(s)) return { k: 'left', g: rid, n: 0, days: 0 };
    if (sig || R(`\\bneeds? (?:to (?:buy|get) )?(?:more|new|another) (?:\\w+ )?${MED}\\b`).test(s)) return { k: 'left', g: rid, n: sig ? pieces(s, raw) : null, days: span(s) };
    const m = R(`^${WHO} (?:still |only |just |now )*(?:have|has|are|is|got) (?:only |about |still |just )*(\\d{1,4}) (?:more )?${UNIT}(?: of .{1,50})?$`).exec(s); return m ? { k: 'left', g: rid, n: +m[1] } : null;
  }
  /** the answer to her own question */
  function answer(c, s, raw) {
    const no = /^(?:cancel|stop|never ?mind|nothing|forget it|no thanks|no thank you|not now|later)$/.test(s), x = s.replace(/^(?:(?:it is|its|it will|they|it|i think|maybe|about|around|only|yes|for|ok|okay|good for|lasts?|last|the|all) )+/, '').trim();
    if (c.k === 'maybe') { if (/^(?:yes|yeah|yep|it is|sure)\b/.test(s)) return { k: 'left', n: c.n }; if (/^no\b/.test(s)) return { k: 'pass', raw: c.raw }; return no ? { k: 'off' } : null; }
    if (no) return { k: 'off' }; if (/^(?:i |we )?(?:dont|do not) know\b|^no idea$|^not sure$/.test(s)) return { k: 'dk' };
    if (c.k === 'which') { const l = c.list.map(r => meds().find(g => g.rid === r)).filter(Boolean), g = l.find(g => Does.norm(g.name) === Does.norm(raw)) || named(s) || l[['first', 'second', 'third', 'last'].findIndex(w => R(`\\b${w}\\b`).test(s)) === 3 ? l.length - 1 : ['first', 'second', 'third'].findIndex(w => R(`\\b${w}\\b`).test(s))]; return g ? { ...c.then, g: g.rid } : R(`\\b${MED}\\b`).test(s) || /^(?:both|all|all of them)$/.test(s) ? { ...c.then, g: '?' } : null; }
    if (c.k === 'ok') { if (/^(?:yes|yeah|yep|right|correct|its right|that is right|thats right|save|ok|okay|sure)\b/.test(s)) return { k: 'save', g: c.g, id: c.id, days: c.days }; if (/^(?:no|change|wrong|not right|thats not right|thats wrong)\b/.test(s) && !/\d/.test(s)) return { k: 'days', g: c.g, id: c.id, now: c.now }; }
    const d = /^\d{1,3}$/.test(x) && c.k !== 'ok' ? +x : span(x) ?? span('until ' + x); if (d != null) return { k: 'save', g: c.g, id: c.id, days: d };
    const n = pieces(x, raw); if (n != null && R(`\\b${UNIT}\\b`).test(s)) return { k: 'left', g: c.g, id: c.id, n };
    return /\d/.test(s) || SIG.test(s) || /^(?:a )?(?:few|some|many|not many|a lot|half)\b/.test(s) ? { k: 'days', g: c.g, id: c.id, now: c.now, again: true } : null;
  }

  /* ---------- what she says ---------- */
  const m = o => ({ role: 'bot', local: true, care: 'med', text: '', stay: 1, ...o }), LIST = [5, 7, 10, 14, 30];
  const askDays = (c, text) => m({ text: text || t('csDaysT'), q: t(c.now ? 'csDaysNow' : 'csDays'), choices: [...(c.now ? [7, 10, 14, 30, 60] : LIST).map(days), t('csDk')], cs: { k: 'days', g: c.g || '', id: c.id || '', now: c.now || 0 } });
  function saved(g, n, id) {
    const { x, was } = save(g, n, id), v = { d: days(n), date: date(x.end) };
    return m({ text: n === 0 ? t('csNone') : t(n <= 5 ? 'csSoon' : 'csSaved', v), stock: x.id, was: was || 0, card: n === 0 ? '' : 'saved', cs: { k: 'saved', g: x.rid, id: x.id } });
  }
  function reply(a) {
    if (window.Lock?.on) return m({ text: t('doLock') }); const l = meds(); let g = a.g ? l.find(x => x.ids.includes(a.g)) || null : null;
    if (a.k === 'off') return m({ text: t('csOff') }); if (a.k === 'dk') return m({ text: t('csDkT') }); if (a.k === 'dose') return m({ text: t('csDose'), card: 'dose' });
    if (a.k === 'maybe') return m({ q: t('csMed'), choices: [t('csMedY'), t('csMedN')], cs: { k: 'maybe', n: a.n, raw: a.raw } });
    if (a.k === 'ask') { const k = all().filter(x => !g || of(x)?.rid === g.rid); if (k.length === 1) { const n = left(k[0]); return m({ text: t(n < 0 ? 'csPast' : n === 0 ? 'csLast' : n <= 5 ? 'csSoon' : 'csIs', { d: days(n), date: date(k[0].end) }), stock: k[0].id, card: 'is' }); } if (k.length) return m({ text: t('csMany'), card: 'many' }); }
    if (a.k === 'stop') { const k = all().filter(x => !g || of(x)?.rid === g.rid); k.forEach(x => drop(x.id)); return m({ text: t('csStopT') }); }
    if (!a.id && !g && a.g !== '?' && l.length === 1) g = l[0];
    if (!a.id && !g && l.length > 1 && a.k !== 'save') return m({ q: t('csWhich'), choices: l.slice(0, 6).map(x => x.name), cs: { k: 'which', list: l.slice(0, 6).map(x => x.rid), then: { ...a, k: a.k === 'ask' ? 'days' : a.k } } });
    if (!g && a.id) { const x = get(a.id); if (x?.rid) g = of(x); }
    const c = { g: g?.rid || '', id: a.id || '' };
    if (a.k === 'save') return a.days > 730 ? askDays({ ...c, now: a.now }, t('csAgain')) : saved(g, a.days, a.id);
    if (a.k === 'ask' || a.k === 'days') return askDays({ ...c, now: a.now }, a.again ? t('csAgain') + ' ' + t('csDaysT') : a.k === 'ask' ? t('csNo') : '');
    const more = a.k === 'more', x = a.id ? get(a.id) : same(g), had = more && x ? Math.max(0, left(x)) : 0; if (a.days != null && a.days <= 730) return saved(g, had + a.days, a.id);
    if (a.n != null && g && g.week) {   // counted with the times in the plan, and always asked once: the dose is not known here
      const n = g.daily ? Math.floor(a.n / g.times) : Math.floor(a.n * 7 / g.week), how = `${t('csEach')}, ${g.daily ? g.times === 1 ? t('csPer1') : t('csPerN', { n: g.times }) : t('csPerW', { n: g.week })}`, all_ = Math.min(730, had + n);
      if (n > 0) return m({ text: t(more ? 'csNew' : 'csLeft', { n: a.n, how, d: days(n) }) + (had ? ' ' + t('csPlus', { a: days(had), d: days(all_) }) : ''), q: t('csRight'), choices: [t('csYes'), t('csChange')], card: 'plan', cs: { k: 'ok', ...c, days: all_, now: more ? 1 : 0 } });
    }
    return askDays({ ...c, now: more ? 1 : 0 });
  }

  /* ---------- what is on the screen ---------- */
  const PH = /pharmac|chemist|drug ?store|صيدل/i, pharmacy = () => State.get().contacts.find(c => PH.test(`${c.relation || ''} ${c.name || ''}`) && dial(c.phone)) || null;
  const call = (cls = '') => { const c = pharmacy(); return c ? `<a class="btn ${cls}" href="tel:${h(dial(c.phone))}">${ICON.phone}<span>${h(t('csPh'))}</span></a>` : ''; };
  const acts = x => `<div class="csb"><button type="button" class="btn primary" data-act="cs-more" data-id="${h(x.id)}">${h(t('csGot'))}</button><button type="button" class="btn" data-act="cs-tom" data-id="${h(x.id)}">${h(t('csTom'))}</button>${call('w')}</div>`;
  const short = k => parseKey(k).toLocaleDateString(loc(), { day: 'numeric', month: 'short' }).replace(/ /g, '\u00a0');
  const row = (a, b) => `<div class="csr"><span>${h(a)}</span><b dir="auto">${h(b)}</b></div>`, remind = (from, end) => dues({ from, end }).filter(k => k > todayKey()).map(short).join(', ');
  function card(o, i) {
    const x = o.stock ? get(o.stock) : null, now = i === State.get().chat.length - 1; if (window.Lock?.on) return '';
    if (o.card === 'plan') { const e = addDays(todayKey(), o.cs.days), r = remind(todayKey(), e), g = meds().find(y => y.rid === o.cs.g); return `<div class="cscard">${g ? `<h3 dir="auto">${h(g.name)}</h3>` : ''}${row(t('csUntil'), date(e))}${r ? row(t('csRem'), r) : ''}</div>`; }
    if (o.card === 'many') return `<div class="cscard">${all().map(y => row(name(y), left(y) < 0 ? t('csBx') : left(y) === 0 ? t('csB0') : days(left(y)))).join('')}</div>`;
    if (o.card === 'dose') return call() ? `<div class="csb one">${call('w')}</div>` : '';
    if (!x) return !o.card && o.stock && now ? call() ? `<div class="csb one">${call('w')}</div>` : '' : '';
    if (!o.card) return call() && now ? `<div class="csb one">${call('w')}</div>` : '';
    const r = remind(x.from, x.end); return `<div class="cscard"><h3 dir="auto">${h(name(x))}</h3>${row(t('csUntil'), date(x.end))}${r ? row(t('csRem'), r) : ''}${soon(x) && now ? acts(x) : ''}</div>${now ? `<div class="cslinks">${o.card === 'saved' && o.was !== undefined ? `<button type="button" data-act="cs-undo" data-i="${i}">${h(t('csUndo'))}</button>` : ''}<button type="button" data-act="cs-change" data-id="${h(x.id)}">${h(t('csChange'))}</button><button type="button" data-act="cs-stop" data-id="${h(x.id)}">${h(t('csStop'))}</button></div>` : ''}`;
  }
  const line = x => { const n = left(x); return n < 0 ? t('csBx') : n === 0 ? t('csB0') : t('csB', { d: days(n) }); };
  const todayHTML = () => window.Lock?.on ? '' : all().filter(x => soon(x) && !later(x)).sort((a, b) => a.end < b.end ? -1 : 1).slice(0, 2).map(x => `<section class="tdcard cstd" aria-label="${h(t('csT'))}"><h2>${h(t('csT'))}</h2><p><bdi>${h(name(x))}</bdi>: ${h(line(x))}. ${h(t('csCheck'))}</p>${acts(x)}</section>`).join('');

  /* ---------- the reminders: like one of the plan, but made here, so no other list and nobody else sees them ---------- */
  function occ(x, k) { const o = `stk-${x.id}|${k}`; return { r: { id: 'stk-' + x.id, title: t('csT'), kind: 'medicine', time: AT, once: true, date: k, days: [], who: '', notes: '', active: true }, occ: o, key: k, time: AT, moved: false, status: State.get().status[o] || null, stock: x }; }
  const on = k => all().filter(x => dues(x).includes(k)).map(x => occ(x, k));
  const find = id => { const p = /^stk-(.+)\|(\d{4}-\d\d-\d\d)$/.exec(String(id)), x = p && get(p[1]); return x && dues(x).includes(p[2]) ? occ(x, p[2]) : null; };
  function postpone(id) { const x = get(id); if (!x) return; const k = `stk-${x.id}|${todayKey()}`, st = State.get(); x.again = addDays(todayKey(), 1); if (dues(x).includes(todayKey())) st.status[k] = 'done'; if (Pro.cur?.stock?.id === id) Pro.hide(); State.save(); Notify.schedule(); UI.render(); UI.toast(t('csTomT', { time: fmtTime(AT) }), 4000); }
  /** she asks in the chat, after a tap on a button */
  function ask(id, now) {
    if (window.Lock?.on) { UI.toast(t('doLock')); return; } const x = get(id); if (!x) return; Pro.hide(); const k = `stk-${x.id}|${todayKey()}`; if (dues(x).includes(todayKey())) State.get().status[k] = 'done';
    UI.go('ask'); Himma.leave(); Chat.push(askDays({ g: x.rid, id: x.id, now: now ? 1 : 0 })); UI.renderAsk(); Chat.saySoon(State.get().chat.slice(-1)[0]);
  }
  return { AT, meds, all, get, name, left, dues, save, drop, hear, reply, card, todayHTML, occ, on, find, postpone, ask, line, acts, last, pharmacy, ok };
})();
Act['cs-more'] = el => Stock.ask(el.dataset.id, true);
Act['cs-change'] = el => Stock.ask(el.dataset.id, false);
Act['cs-tom'] = el => { if (!window.Lock?.on) Stock.postpone(el.dataset.id); };
Act['cs-stop'] = el => { if (window.Lock?.on) return; Stock.drop(el.dataset.id); UI.render(); UI.toast(t('csStopT')); };
Act['cs-undo'] = el => { const m = State.get().chat[+el.dataset.i]; if (!m || m.was === undefined || window.Lock?.on) return; Stock.drop(m.stock); if (m.was) State.get().medStock.push(m.was); delete m.was; m.card = ''; m.text = t('doGoneT'); delete m.stock; State.save(); Notify.schedule(); UI.render(); };

/* the reminder card */
{ const _t = Pro.today; Pro.today = function () { const l = Stock.on(todayKey()); return l.length ? _t.apply(this, arguments).concat(l) : _t.apply(this, arguments); };
  const _d = Pro.due; Pro.due = function () { const l = _d.apply(this, arguments), m = this.mem(), now = nowMin(); return l.concat(Stock.on(todayKey()).filter(o => !o.status && now >= toMin(o.time) && now < 1260 && !m.said[this.key(o)] && !m.snooze[this.key(o)] && !l.some(x => x.occ === o.occ))); };   // it is not a dose: any time of the day is fine
  const _s = Pro.sayText; Pro.sayText = function (o) { return o.stock ? `${t('csT')}. ${Stock.line(o.stock)}. ${t('csCheck')}` : _s.apply(this, arguments); };
  const _n = Pro.title; Pro.title = function (o) { return o.stock ? t('csT') : _n.apply(this, arguments); };
  const _f = Pro.face; Pro.face = function (o) { return o.stock ? `${L()}|stock|${o.stock.end}` : _f.apply(this, arguments); };
  const _w = Pro.show; Pro.show = function (o) { const r = _w.apply(this, arguments); if (o.stock) { const m = this.mem(); m.again = m.again || {}; m.again[this.key(o)] = 3; } return r; };   // once is enough: the card on Today stays
  const _p = Pro.draw; Pro.draw = function (o) {
    if (!o.stock) return _p.apply(this, arguments); this.cur = o; this.curTime = o.time; this.curSig = this.sig(o); this.curFace = this.face(o); this.el.setAttribute('aria-label', t('csT'));
    this.el.innerHTML = `<div class="in"><button class="iconbtn x" data-act="now-close" aria-label="${h(t('close'))}">✕</button><div class="nowtop"><span class="ic ${KIND_CLASS.medicine}">${ICON[KIND_ICON.medicine]}</span><div><small dir="auto">${h(Stock.name(o.stock))}</small><b>${h(t('csT'))}</b><span>${h(Stock.line(o.stock))}. ${h(t('csCheck'))}</span></div></div>${Stock.acts(o.stock)}</div>`;
  }; }
/* the phone's own notification: only "Time to get more medicine", never a name */
{ const _p = Phone.plan; Phone.plan = function () {
    const p = _p.apply(this, arguments), tk = todayKey(), snooze = Pro.mem().snooze, now = Date.now(), end = [p.until, addDays(tk, this.DAYS)].sort()[0]; let hit = false;
    Stock.all().forEach(x => Stock.dues(x).forEach(k => { if (k < addDays(tk, -1)) return; if (k > end) { p.more = true; return; } const o = Stock.occ(x, k), due = snooze[Pro.key(o)]; if (o.status) return; hit = true; p.items.push({ id: o.occ, date: k, time: o.time, title: t('csT'), body: `${t(dayDiff(k, x.end) <= 0 ? 'csB0' : 'csB', { d: t(dayDiff(k, x.end) === 1 ? 'csD1' : 'csD', { n: dayDiff(k, x.end) }) })}. ${t('csCheck')}`, ...(due > now - 36e5 ? { due } : {}) }); }));
    if (hit) p.items.sort((a, b) => a.date + a.time < b.date + b.time ? -1 : a.date + a.time > b.date + b.time ? 1 : 0); return p; };
  const _f = Phone.find; Phone.find = function (id) { return /^stk-/.test(String(id)) ? Stock.find(id) : _f.apply(this, arguments); }; }
/* Today */
{ const _r = UI.renderToday; UI.renderToday = function () { const r = _r.apply(this, arguments); if (Easy.sub) return r; const e = $('#s-today .tdhello'), x = e ? Stock.todayHTML() : ''; if (x) e.insertAdjacentHTML('afterend', x); return r; }; }
/* family sharing: the same way as the medicine reminders. A phone with an older version does not know the list, so a missing one is never "deleted". */
{ const F = Fam, clean = x => Stock.ok(x) ? { id: FamClean.id(x.id), rid: x.rid ? FamClean.id(x.rid) : '', name: FamClean.str(x.name, 90), days: FamClean.int(x.days, 0, 730), from: x.from, end: x.end, again: FamClean.key(x.again) } : null; F.SPEC.medStock = 'list';
  const _p = F.pack; F.pack = function () { const o = _p.apply(this, arguments); o.medStock = JSON.parse(JSON.stringify(P2.arr(State.get().medStock).filter(Stock.ok))); return o; };
  const _m = F.merge; F.merge = function (base, l, r) { if (!Array.isArray(r?.medStock)) { base = { ...base }; delete base.medStock; } return _m.call(this, base, l, r); };
  const _a = F.apply; F.apply = function (d) { State.get().medStock = FamClean.list(d?.medStock, clean, 60); return _a.apply(this, arguments); };
  const _b = F.both; F.both = function (f, m) { const o = _b.apply(this, arguments), a = P2.arr(f?.medStock).filter(Stock.ok), k = x => x.rid ? P2.str(x.name, 90).toLowerCase() : ''; o.medStock = [...a, ...P2.arr(m?.medStock).filter(x => Stock.ok(x) && !a.some(y => y.id === x.id || k(y) === k(x)))]; return o; }; }

/* ================= calm help ================= */
const Calm = (() => {
  const CHECKED = '2026-12-30', I = { breathe: '<circle cx="12" cy="12" r="3.500"/><circle cx="12" cy="12" r="8.500"/>', board: '<rect x="3.500" y="3.500" width="7" height="7" rx="2"/><rect x="13.500" y="3.500" width="7" height="7" rx="2"/><rect x="3.500" y="13.500" width="7" height="7" rx="2"/><rect x="13.500" y="13.500" width="7" height="7" rx="2"/>', call: '<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15.500 15.500 0 0 1 4.500 5.500a2 2 0 0 1 2-2z"/>', quiet: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>', heart: '<path d="M12 20s-8-4.700-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15.300 12 20 12 20z"/>' }, svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const LINKS = { other: [['National Autistic Society', 'https://www.autism.org.uk/advice-and-guidance/behaviour/meltdowns/all-audiences'], ['Autistica', 'https://www.autistica.org.uk/what-is-autism/supporting-meltdowns'], ['Raising Children Network', 'https://raisingchildren.net.au/autism/behaviour/common-concerns/meltdowns-autistic-children-teenagers']], me: [['NHS: panic', 'https://www.nhs.uk/conditions/panic-disorder/'], ['NHS: breathing', 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/'], ['Mind: panic attacks', 'https://www.mind.org.uk/panic-attacks']] };
  const STEPS = {
    other: w => ['Stay near. Speak slowly. Use few words.', 'Less noise. Less light. Fewer people.', 'Do not force talking or touch.', 'Give space and time. Move away things that can hurt.', `Offer something ${{ he: 'he likes', she: 'she likes' }[w] || 'they like'}.`],
    me: () => ['Stay where you are, if it is safe. Put both feet on the floor.', 'Breathe slowly. In through the nose, out through the mouth.', 'Look around. Find 5 things you can see.', 'Hold something soft. How does it feel?', 'You are not alone. Take your time.'],
  };
  /* ---------- the words ---------- */
  const PER = '(?:he|she|they|(?:my|our|the|a) (?:little |older |younger |autistic )?(?:son|daughter|child|children|kids?|boy|girl|brother|sister|husband|wife|mother|father|mom|mum|dad|baby|student|friend|grandson|granddaughter|nephew|niece|cousin)|xnamex)', HIM = '(?:him|her|them|my \\w+|our \\w+|the (?:child|boy|girl|kids?|baby)|xnamex)', VERY = '(?:(?:so|very|really|too|a bit|a little|extremely|now|still|just|getting|feeling|completely|totally|always|again) )*';
  const FEEL = '(?:stressed(?: out)?|panicking|panicked|panicky|in (?:a )?panic|overwhelmed|anxious|having (?:a |an )?(?:bad |big |huge )?(?:panic(?: attack)?|anxiety attack|meltdown|breakdown)|melting down|freaking out)', LOUD = '(?:screaming|yelling|shouting and crying|crying and \\w+ing|out of control|very upset|so upset|really upset)';
  const R = x => new RegExp(x), OTHER = [R(`\\b${PER} (?:is|are|was just|has been|keeps|looks|seems|feels|started|starts) ${VERY}(?:${FEEL}|${LOUD})\\b`), R(`\\b${PER} (?:has|have|had just|got) (?:a |an )?(?:bad |big |huge )?(?:panic(?: attack)?|anxiety attack|meltdown|breakdown)\\b`), R(`\\b${PER} (?:just )?(?:cant|cannot|can not|wont|will not|does not|doesnt) (?:stop (?:screaming|crying|yelling|shaking)|calm down|relax)\\b`), R(`\\b(?:make|help|get|keep|calm) ${HIM}(?: to)?(?: be| stay)? ?(?:calm(?: down)?|down|relax)(?: down)?\\b`), R(`^calm ${HIM}(?: please| now)?$`), R(`\\bhow (?:can|do|should|to)\\b.*\\bcalm ${HIM}\\b`)];
  const SELF = [R(`\\b(?:i am|im|i feel|ive been|i have been|i was just) ${VERY}${FEEL}\\b`), /\bi (?:have|got|am having|think i have) (?:a |an )?(?:panic attack|anxiety attack|meltdown)\b/, /\bi (?:just )?(?:cant|cannot|can not) (?:calm down|relax|stop (?:crying|shaking|panicking))\b/, /\b(?:help me|i need|i want|i have) (?:to )?(?:calm down|relax|be calm)\b/, /^calm me(?: down)?(?: please| now)?$/, /^(?:help )?(?:panic(?: attack)?|meltdown)(?: help| now)?$/];
  const NOT = /^(?:tell|write|text|message|send|remind|ask|say|translate|whatsapp|call|read|what is|what are|why|plan|add|when is|book|find|open|show|play)\b|\b(?:yesterday|last (?:week|night|month|year|time)|ago|tomorrow|next (?:week|time|month)|sometimes|often|usually|every (?:day|time|week|night|morning)|never|not (?:stressed|panicking|anxious|overwhelmed|in panic|having)|dont panic|no longer|used to|prevent|avoid|in the future)\b/, IF = /\b(?:when|if|whenever)\b/, HOW = /\b(?:what (?:can|should|do|to|shall) (?:i|we|do)|how (?:can|do|should|to) )/;
  /** not wanting to live, hurting oneself on purpose: never here, the answer for that stays as it is */
  const CARE = /\b(?:die|dying|dead|suicid\w*|kill (?:my|him|her|them)\w*|end (?:my|his|her|their|it all|everything)\b.*|(?:want|wants|going|wish|wishes) to (?:hurt|harm|cut) \w+|self ?harm|(?:hurt|hurting|harm|cut|cutting) myself|not want to (?:live|be alive)|dont want to (?:live|be alive)|doesnt want to (?:live|be alive))\b/;
  const DANGER = [/\b(?:not|isnt|stopped|stops|no longer|hardly|barely) breathing\b|\b(?:cant|cannot|can not|hard to|unable to|struggling to|struggles to) breathe?\b|\b(?:trouble|difficulty|problems?) breathing\b/, /\b(?:lips?|face|skin|fingers?) (?:\w+ ){0,3}blue\b|\b(?:blue lips|turning blue|turned blue|going blue)\b/, /\b(?:unconscious|fainted|passed out|collapsed|(?:not|isnt) (?:responding|waking up)|(?:wont|cant|cannot|doesnt|does not|will not) (?:wake up|respond))\b/, /\b(?:is|are|now|having|has|started|still) (?:having )?(?:a |an )?(?:long |bad )?(?:seizure|convulsions?)\b|\bhaving (?:a )?fit\b|\bhas a fit(?: now)?$|\bis (?:seizing|convulsing)\b/, /\b(?:hit|hitting|hits|banging|bangs|banged|bumped|smashing|injured|hurt) (?:his|her|my|their|the) head\b|\bfell on (?:his|her|my|their) head\b|\bhead (?:is )?bleeding\b/, /\b(?:hurting|injuring|harming|cutting) (?:himself|herself|themselves|themself)\b|\b(?:hitting|biting|scratching) (?:himself|herself|themselves|themself) (?:\w+ )?(?:badly|hard|bleeding|blood)\b/, /\bswallowed (?!(?:his |her |my |the |their |some )?(?:medicine|tablets?|pills?|food|water|lunch|dinner|breakfast|milk|juice)\b)|\bswallowed (?:too many|all)\b|\b(?:overdose|took too (?:many|much)|drank (?:bleach|poison|cleaner|detergent))\b/, /\bbleeding (?:a lot|badly|heavily|very much)\b|\b(?:lots of|so much) blood\b/, /\bsuddenly (?:\w+ )?(?:cant|cannot|lost|stopped|unable)\b.*\b(?:speak|speaking|talk|talking|speech|move|walk|see)\b/];
  const OLD = /^(?:tell|write|text|remind|add|translate|what is|what are|why|read|book)\b|\b(?:yesterday|last (?:week|night|month|year)|ago|tomorrow|history|sometimes|often|usually|used to|never|if|years?|before)\b/;
  const names = s => { const n = [State.get().person.name, ...State.get().contacts.map(c => c.name)].map(x => Does.norm(String(x || '').split(/[\s(]/)[0])).filter(x => x.length > 2); return n.length ? s.replace(R(`\\b(?:${n.map(x => x.replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean).join('|') || '-'})\\b`), 'xnamex') : s; };
  const danger = text => { if (L() !== 'en') return false; const s = Does.norm(text); return !!s && s.length < 300 && !CARE.test(s) && !OLD.test(s) && DANGER.some(r => r.test(s)); };
  function hear(raw) {
    if (L() !== 'en') return null; const s = names(Does.norm(raw)); if (!s || s.length > 300 || CARE.test(s) || NOT.test(s) || IF.test(s) && !HOW.test(s)) return null;
    const o = OTHER.some(r => r.test(s)); if (!o && !SELF.some(r => r.test(s))) return null; if (!o) return { who: 'me' };
    return { who: /\b(?:he|him|his|son|boy|brother|husband|father|dad|grandson|nephew)\b/.test(s) ? 'he' : /\b(?:she|her|daughter|girl|sister|wife|mother|mom|mum|granddaughter|niece)\b/.test(s) ? 'she' : 'they' };
  }

  /* ---------- the talk ---------- */
  const kind = m => m.who === 'me' ? 'me' : 'other', bot = o => ({ role: 'bot', local: true, care: 'calm', stay: 1, ...o });
  const first = a => bot({ k: 'safe', who: a.who, text: t('cmHere'), q: t('cmSafe'), choices: [t('cmYes'), 'yes', t(a.who === 'me' ? 'cmNoMe' : 'cmNo'), 'no', 'stop', t('cmBetter')] });
  const step = (who, i) => { const l = STEPS[who === 'me' ? 'me' : 'other'](who), n = ((i % l.length) + l.length) % l.length; return bot({ k: 'step', who, i: n, n: l.length, text: l[n], choices: [t('cmNext'), 'stop', t('cmBetter'), t('cmBreathe'), t('cmBoard'), t('cmCall'), t('cmQuiet')] }); };
  const live = () => { const m = State.get().chat.slice(-1)[0]; return m?.care === 'calm' && m.k !== 'end' ? m : null; };
  /** nothing of it is kept */
  function clean() { const c = State.get()?.chat; if (!Array.isArray(c) || !c.some(m => m.care === 'calm')) return false; for (let i = c.length - 1; i >= 0; i--) if (c[i].care === 'calm') c.splice(i, 1); mark(); State.save(); return true; }
  /** the older chat stays folded, and the steps are never folded with it */
  function mark() { const c = State.get().chat; const gone = m => m.care === 'calm' || m.ev === 'pain'; if (chatMark && (gone(chatMark) || !c.includes(chatMark))) chatMark = c.filter(m => !gone(m)).pop() || null; }
  /** the new step takes the place of the old one: one sentence on the screen, not a long chat */
  function put(m, voice) { const c = State.get().chat; if (c.slice(-1)[0]?.care === 'calm' && c.slice(-1)[0].role === 'bot') c.pop(); Chat.push(m); mark(); if (UI.tab !== 'ask') UI.go('ask'); Himma.leave(); UI.renderAsk(); if (voice) Chat.saySoon(m); return m; }
  const start = (who, voice) => { const m = live(); return m ? put(m.k === 'safe' ? step(m.who, 0) : m, voice) : put(first({ who: who || 'they' }), voice); };
  function end(voice) { clean(); return put(bot({ k: 'end', text: t('cmEnd') }), voice); }
  /** a word or a button while the steps are open. Returns true when it was for here. */
  function cmd(raw, voice) {
    const m = live(); if (!m || L() !== 'en') return false; const s = Does.norm(raw).replace(/^(?:(?:ok|okay|yes|please|himma|and|now) )+(?=\w)/, '').replace(/ (?:please|now|himma)$/, '');
    if (/^(?:its?|it is|he is|hes|she is|shes|they are|i am|im|we are|i feel|he feels|she feels)? ?(?:much |a bit |a little |all )?(?:better|calm|calmer|fine|ok|okay|good)(?: again)?$|^it is better now$|^its better$|^(?:stop|stop it|enough|thats enough|done|finish(?:ed)?|thank you|thanks|cancel|close)$/.test(s) && !(m.k === 'safe' && /^(?:ok|okay|good)$/.test(s))) { end(voice); return true; }
    if (m.k === 'safe') {
      if (/^(?:yes|yeah|yep)\b|^call 998$|^(?:he|she|they) (?:is|are) hurt$|^i am hurt$/.test(Does.norm(raw))) { put({ ...m, tap: 1, text: t('cmTap'), q: '' }, false); setTimeout(() => ECard.open(), 250); return true; }   // the call itself is always the person's tap
      if (/^(?:no|nope|nobody|not hurt|help (?:us|me|him|her)|next)\b|^(?:he|she|they) (?:is|are) (?:just |only )?(?:upset|not hurt|safe)$|^i am safe$/.test(s)) { put(step(m.who, 0), voice); return true; }
    } else {
      if (/^(?:next|next step|continue|go on|more|what next|whats next|and then|yes|ok|okay|done that|did it|it (?:does not|doesnt) help|not better|no)$/.test(s) || /^(?:ok|okay|yes)$/.test(Does.norm(raw))) { put(step(m.who, m.i + 1), voice); return true; }
      if (/^(?:back|go back|previous|step back|the last one)$/.test(s)) { put(step(m.who, m.i - 1), voice); return true; } if (/^(?:again|repeat|say (?:it|that) again|what|once more)$/.test(s)) { put(step(m.who, m.i), voice); return true; }
    }
    if (/^(?:(?:lets |let us |can we )?breathe?(?: together| with me| with us)?|breathing)$/.test(s)) { breathe(); return true; } if (/^(?:(?:the )?quiet screen|(?:the )?dark screen)$/.test(s)) { quiet(); return true; } if (/^call (?:someone|somebody|my family|a person)$/.test(s)) { Act['do-family'](); return true; }
    return false;
  }
  const speech = m => m.k === 'safe' ? m.tap ? m.text : `${m.text} ${m.q}` : m.text;
  function html(m, i) {
    const now = i === State.get().chat.length - 1, b = (k, ic, act, d = '') => `<button type="button" data-act="${act}"${d}>${svg(ic)}<span>${h(t(k))}</span></button>`, listen = `<button type="button" class="btn sm" data-act="msg-speak" data-i="${i}" aria-label="${h(t(Speech.reply === m ? 'stop' : 'listen'))}">${Chat.speechLabel(Speech.reply === m)}</button>`;
    if (m.k === 'end' || !now) return `<div class="msg bot cmend" dir="auto"><span id="reply-${i}">${h(m.text)}</span></div>`;
    const tools = `<div class="cmt">${b('cmBreathe', 'breathe', 'cm-breathe')}${b('cmBoard', 'board', 'open-board')}${b('cmCall', 'call', 'do-family')}${b('cmQuiet', 'quiet', 'cm-quiet')}</div>`;
    if (m.k === 'safe') return `<div class="msg bot cmsg" dir="auto"><span id="reply-${i}">${h(m.text)}</span>${m.q ? `<p class="cmbig sm">${h(m.q)}</p>` : ''}<a class="cmsos" href="tel:998">${svg('call')}<span>${h(t('cmYes'))}</span></a><button type="button" class="btn primary cmbtn" data-act="cm-no">${h(t(m.who === 'me' ? 'cmNoMe' : 'cmNo'))}</button><p class="cmnote">${h(t('cmSafeS'))}</p><div class="acts">${listen}</div></div>`;
    const src = `<details class="cmsrc"><summary>${h(t('cmSrc'))}</summary><p>${h(t('cmSrcT', { date: fmtDate(CHECKED, { abs: true, year: true }) }))}</p>${LINKS[kind(m)].map(([n, u]) => `<a href="${h(u)}" target="_blank" rel="noopener">${h(n)}</a>`).join('')}</details>`;
    return `<div class="msg bot cmsg" dir="auto"><small class="cmn">${h(t('cmStep', { i: m.i + 1, n: m.n }))}</small><span id="reply-${i}" class="cmbig">${h(m.text)}</span>
      <button type="button" class="btn primary cmbtn" data-act="cm-next">${h(t(m.i === m.n - 1 ? 'cmFrom' : 'cmNext'))}</button><button type="button" class="btn cmbtn" data-act="cm-better">${h(t('cmBetter'))}</button>
      ${m.i === m.n - 1 && m.who !== 'me' && FS.enabled() ? `<button type="button" class="btn cmbtn" data-act="do-run" data-id="sensory">${svg('heart')}<span>${h(t('cmLikes'))}</span></button>` : ''}${tools}<div class="acts cma">${listen}<a class="cmsos s" href="tel:998">${h(t('cmHurt'))}</a></div>${src}</div>`;
  }

  /* ---------- the two full screens ---------- */
  let el = null, view = '', timers = [], opener = null; const isOpen = () => !!view, still = () => document.body.classList.contains('nomove') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = () => { timers.forEach(clearTimeout); timers = []; try { if (!window.HimmaAndroid) speechSynthesis.cancel(); } catch (e) { } };
  function hush() { Talk.end(); if (window.Hands?.on) window.Hands.stop(); else if (Mic.active) { try { if (Mic.rec) { Mic.rec.onresult = null; Mic.rec.abort(); } } catch (e) { } Mic.active = false; } Speech.stop(); }
  function open(v, body) {
    if (view) close(); hush(); opener = document.activeElement; if (!el) { el = document.createElement('div'); el.id = 'calmv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
    if (Pro.cur) Pro.collapse(); view = v; el.className = 'show ' + v; el.setAttribute('aria-label', t(v === 'q' ? 'cmQuiet' : 'cmBreathe')); el.innerHTML = body; $('#app').inert = true; HimmaFace.stop(); Overlays.push('calm'); setTimeout(() => $('button', el)?.focus({ preventScroll: true }), 40);
  }
  function close(fromPop) {
    if (!view) return; off(); if (window.HimmaAndroid) Speech.stop(); view = ''; el.className = ''; el.innerHTML = ''; $('#app').inert = !!window.Lock?.on; if (!fromPop) Overlays.drop('calm', 1); if (UI.tab === 'ask') UI.renderAsk(); const o = opener; opener = null; setTimeout(() => { const b = o && document.contains(o) && o.offsetParent ? o : o?.dataset?.act ? $$(`[data-act="${o.dataset.act}"]`).find(x => x.offsetParent) : null; b?.focus({ preventScroll: true }); Pro.tick(); }, 80);
  }
  /** one soft word. In a browser: her counting, quietly. In the Android app only "Breathe in" and "Breathe out". */
  function soft(text, count) {
    if (Quiet.on || document.hidden) return; if (window.HimmaAndroid) { if (!count) Speech.speak(text); return; }
    try { const u = new SpeechSynthesisUtterance(text), v = Speech.own('en-US') || speechSynthesis.getVoices().find(x => /^en/i.test(x.lang || '')); u.lang = 'en-US'; if (v) u.voice = v; u.rate = .85; u.volume = .6; speechSynthesis.speak(u); } catch (e) { }
  }
  /** in 4 seconds, out 6 seconds, never holding the breath */
  function breathe() {
    open('b', `<div class="cbin"><p class="cbw" aria-live="off"></p><div class="cbc" aria-hidden="true"><i></i><b></b></div><p class="cbo">${h(t('cmOwn'))}</p><div class="cbb"><button type="button" class="btn primary" data-act="cm-better">${h(t('cmBetter'))}</button><button type="button" class="btn" data-act="cm-close">${h(t('cmBack'))}</button></div></div>`);
    if (still()) el.classList.add('still'); const w = $('.cbw', el), n = $('.cbc b', el), i = $('.cbc i', el), NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
    const go = into => { if (view !== 'b') return; const s = into ? 4 : 6; w.textContent = t(into ? 'cmIn' : 'cmOut'); if (!still()) { i.style.transitionDuration = s + 's'; i.style.transform = `scale(${into ? 1 : .5})`; } for (let k = 1; k <= s; k++) timers.push(setTimeout(() => { if (view !== 'b') return; n.textContent = k; if (k === 1) soft(t(into ? 'cmIn' : 'cmOut')); else soft(NUM[k], true); }, (k - 1) * 1000)); timers.push(setTimeout(() => { timers = []; go(!into); }, s * 1000)); };
    w.textContent = t('cmIn'); timers.push(setTimeout(() => go(true), 700));
  }
  /** dark, nothing moves, no sound */
  function quiet() { open('q', `<button type="button" data-act="cm-close"><span>${h(t('cmLeave'))}</span></button>`); }
  document.addEventListener('visibilitychange', () => { if (view === 'b') { if (document.hidden) off(); else { const o = opener; view = ''; Overlays.drop('calm', 1); breathe(); opener = o; } } });
  window.addEventListener('popstate', () => { if (view && !Overlays.stack.includes('calm')) close(true); });
  document.addEventListener('keydown', e => { if (!view || UI.sheetOpen) return; if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Tab') { const f = $$('button', el), k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? f.length - 1 : 1)) % f.length]?.focus(); } }, true);
  return { mark, hear, danger, first, step, start, cmd, end, live, clean, html, speech, breathe, quiet, close, isOpen, get view() { return view; } };
})();
Act['cm-no'] = () => { Speech.stop(); const m = Calm.live(); if (m) Calm.cmd('no', !Quiet.on); };
Act['cm-next'] = () => { Speech.stop(); Calm.cmd('next', !Quiet.on); };
Act['cm-better'] = () => { Speech.stop(); const had = !!Calm.live(); Calm.close(); if (had) Calm.end(!Quiet.on); else UI.toast(t('cmEnd'), 4000); };
/* "Call someone" in the calm steps: the people stand in front of the steps. A tap calls at once, and the steps are still there after it. */
Calm.people = () => {
  const l = State.get().contacts.filter(c => c && c.phone && dial(c.phone)); if (!l.length) return false;
  UI.sheet(t('cmCall'), `<div class="cmppl">${l.slice(0, 12).map(c => `<a href="tel:${h(dial(c.phone))}">${ICON.phone}<span><b dir="auto">${h(c.name)}</b><small dir="auto">${h(c.relation || '')} <bdi dir="ltr">${h(c.phone)}</bdi></small></span></a>`).join('')}</div>`, [{ label: t('close') }]); return true;
};
{ const _f = Act['do-family']; Act['do-family'] = function () { if (!Calm.live()) return _f.apply(this, arguments); Speech.stop(); return Calm.people() || _f.apply(this, arguments); }; }
Act['cm-breathe'] = () => Calm.breathe(); Act['cm-quiet'] = () => Calm.quiet(); Act['cm-close'] = () => Calm.close();
{ const _b = Pro.blocked; Pro.blocked = function () { return Calm.isOpen() || _b.apply(this, arguments); }; const _c = Pro.chime; Pro.chime = function () { if (!Calm.isOpen()) return _c.apply(this, arguments); }; }   // no card and no sound over the quiet screen: it comes right after
{ const _b = HimmaNative.back; HimmaNative.back = function () { if (Calm.isOpen()) { Calm.close(); return true; } return _b.apply(this, arguments); }; }
if (window.Lock) { const _l = Lock.set; Lock.set = function (on) { if (on) Calm.close(); return _l.apply(this, arguments); }; }
{ const go = () => setTimeout(() => { if (Calm.clean() && UI.tab === 'ask') UI.renderAsk(); }, 0); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); }   // left open the last time: gone now

/* ================= where it is used ================= */
[ { id: 'med-left', g: 'med', name: 'How long the medicine lasts', say: 'The medicine is good for 10 days', fill: true, ai: false, hear: (s, raw) => { const a = Stock.hear(s, raw); return a && a.k !== 'pass' ? a : null; }, reply: a => Stock.reply(a) },
  { id: 'med-more', g: 'med', name: 'I got new medicine', say: 'We bought 30 new tablets', fill: true, ai: false },
  { id: 'med-ask', g: 'med', name: 'Do we still have medicine?', say: 'Do we still have medicine?', ai: false },
  { id: 'calm', g: 'help', name: 'Panic or a meltdown', say: 'My son is having a meltdown', ai: false, hear: (s, raw) => Calm.danger(raw) ? { danger: 1 } : Calm.hear(raw), reply: a => { const c = State.get().chat; if (a.danger) { setTimeout(() => ECard.open(), 300); return { text: t('rEmergency'), stay: 1 }; } const me = c.slice(-1)[0]; if (me?.role === 'me') me.care = 'calm'; return Calm.first(a); } },
  { id: 'calm-me', g: 'help', name: 'I feel stressed', say: 'I feel stressed', ai: false },
  { id: 'breathe', g: 'help', name: 'Breathe together', say: 'Breathe with me', re: /\b(?:breath(?:e|ing)?(?: (?:exercises?|together|slowly))?)\b/, at: true, run: () => Calm.breathe() },
  { id: 'quiet-screen', g: 'help', name: 'Quiet screen', say: 'Open the quiet screen', re: /\b(?:(?:quiet|black|calm) screen)\b/, run: () => Calm.quiet() },
].forEach(Does.add);

/* These sentences are found before anything else, also when another question of Himma is open. Not while a message is being written: there they are the words of the message. */
{ let pass = false; const _s = Act.send; Act.send = function () {
  const inp = $('#askInput'), text = inp ? inp.value.trim() : ''; if (pass || !text || Lost.heard(text) || Msg.live() || Chat.waiting()) return _s.apply(this, arguments);
  const take = () => { const v = Chat.voice; Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; Easy.typed(); return v; }, emergency = Chat.isEmergency(text) || Calm.danger(text);
  if (emergency) { Calm.clean(); if (Chat.isEmergency(text)) return _s.apply(this, arguments); take(); Chat.push({ role: 'me', local: true, text }); Chat.push({ role: 'bot', local: true, text: t('rEmergency') }); Himma.leave(); UI.renderAsk(); setTimeout(() => ECard.open(), 300); return; }
  if (Agent.busy) return _s.apply(this, arguments);
  if (Calm.live()) { const v = Chat.voice; if (Calm.cmd(text, v && !window.Hands?.on)) { take(); return; } }
  const s = Does.norm(text), a = Stock.hear(s, text), c = a ? null : Calm.hear(text);
  if (!a && !c) { Calm.clean(); return _s.apply(this, arguments); }
  if (a?.k === 'pass') { inp.value = a.raw; Chat.push({ role: 'me', local: true, text }); pass = true; try { return _s.apply(this, arguments); } finally { pass = false; } }
  const voice = take(); Himma.leave(); if (c) Calm.clean(); Chat.push({ role: 'me', local: true, text }); return Does.answer({ d: Does.get(a ? 'med-left' : 'calm'), a: a || c }, voice);
}; }
/* the last gate: a sentence about the medicine that is left does not go to the AI, whichever way it came */
{ const _c = Agent.call; Agent.call = function (p) {
  if (p?.task === 'chat') { const a = Stock.hear(Does.norm(p.message), p.message); if (a && a.k !== 'maybe' && a.k !== 'pass') { const me = State.get().chat.slice().reverse().find(m => m.role === 'me'); if (me) me.local = true; return Promise.resolve({ ok: true, message: t('csHere'), questions: [], actions: [] }); } }
  return _c.apply(this, arguments);
}; }
/* coming back from the talk board or the family: the steps are still there */
{ const _g = UI.go; UI.go = function (tab) { const r = _g.apply(this, arguments); if (tab === 'ask' && Calm.live()) { Calm.mark(); Himma.leave(); UI.renderAsk(); } return r; }; }
/* the menu "What kind of help?" */
{ const _p = Help.pick; Help.pick = function (k, o) { return o === 'I feel stressed' ? Calm.first({ who: 'me' }) : _p.apply(this, arguments); }; }
/* the chat */
{ const _h = Chat.html; Chat.html = function (m, i) {
    if (!m?.care || m.role === 'me') return _h.apply(this, arguments); if (m.care === 'calm') return Calm.html(m, i);
    let x = _h.apply(this, arguments).replace(/<button[^>]*data-act="msg-phone"[\s\S]*?<\/button>/, ''); const c = Stock.card(m, i); if (c) x = x.replace(/(<span id="reply-\d+">[\s\S]*?<\/span>)/, a => a + c); return x; };
  const _w = Msg.speech; Msg.speech = function (m) { return m?.care ? m.care === 'calm' ? Calm.speech(m) : [m.text, m.q, m.cs?.k === 'which' && m.choices?.length ? m.choices.join(', ') + '.' : ''].filter(Boolean).join(' ') : _w.apply(this, arguments); };
  // the phone's own voice: at once, without internet, and nothing of it leaves the phone
  const _n = Speech.nice; Speech.nice = function (text, done, tapped, reply) { if (!reply?.care) return _n.apply(this, arguments); Flow.off(); const s = Msg.speech(reply); if (reply.care === 'med') return Speech.speak(s, done, reply); return Speech.speak(s, done, reply, !window.HimmaAndroid && !!Speech.own('en-US')); }; }
