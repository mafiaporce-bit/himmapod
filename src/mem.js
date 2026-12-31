/* Himmapod: "What Himma knows about me" (loaded after rest.js). One page for everything she knows or remembers, with Change and Delete at each line.
   State.memory = [{ id, text, on, thing?, where? }]   only what the person asked to remember, in the person's own words, and only after a yes. It stays on this phone:
   not in family sharing. The AI gets it only when the person switches that on (settings.memAi), and never private words (Mem.clean).
   Not here: medicine and medical details (medical page), passwords, PINs, card and phone numbers. She never writes down a guess about a person.
   Places of things ("my keys are by the door") have thing and where: "Where are my keys?" is answered on the phone, and Find it (finder.js) says them first. */
Object.assign(STR.en, {
  mmT: 'What Himma knows about me', mmShort: 'What Himma knows', mmNote: 'This is all on your phone. You decide what stays.', mmQ: 'Shall I remember this?', mmYes: 'Yes, remember it', mmNo: 'No', mmOk: 'I will remember that. You can delete it at any time.', mmOkT: 'OK. I will not keep it.', mmSee: 'See what I know',
  mmAsked: 'You asked me to remember', mmNone: 'Nothing yet. Say: “Remember that my keys are by the door”.', mmChange: 'Change', mmDel: 'Delete', mmDelQ: 'Delete this?', mmGone: 'Deleted', mmAll: 'Forget everything I told you', mmAllQ: 'Forget all of this?', mmAllS: 'Everything in “You asked me to remember” is deleted. Your plan and your cards stay.', mmAllOk: 'I forgot it.', mmEdit: 'Change it', mmPriv: 'I do not keep passwords, PINs, card numbers or phone numbers. Please keep them in a safe place.', mmMed: 'This is about medicine or health. It belongs on your medical page. It stays on this phone. Shall I open it?', mmMedO: 'Open my medical page',
  mmMe: 'About me', mmLike: 'How you like it', mmHere: 'Kept on this phone', mmNoName: 'No name yet', mmLetters: 'Letters', mmL0: 'normal', mmL1: 'big', mmL2: 'very big', mmL3: 'the biggest', mmSlow: 'I speak slowly', mmFast: 'I speak at normal speed', mmWait: 'I wait {n} seconds for you', mmEng: 'Your English: {x}', mmOpen: 'Open',
  mmHome: 'My home', mmHomeN: 'Not saved', mmPlaces: 'Saved places', mmTrips: 'My trips', mmSigns: 'My signs', mmSteps: 'My picture steps', mmMedL: 'Medical page', mmMedS: 'Only on this phone, never to the AI', mmCount: '{n} saved', mmTripsQ: 'Delete all my trips?', mmTripsS: 'Your visits stay in the plan.', mmSounds: 'My sounds',
  mmAi: 'The AI may use what I asked you to remember', mmAiS: 'Then answers fit you better. Off: it stays on this phone.', mmTold: 'You told me: {x}', mmFind: 'Help me find it', mmNothing: 'You have not told me where. Shall I help you find it?', mmFull: 'I can remember 60 things. Please delete one first.', mmForgot: 'I forgot it: {x}', mmNoSuch: 'I do not have that. Here is what I know.', mmLong: 'Please say it in one short sentence.', mmHereIs: 'Here is what I know about you. You can change it or delete it.',
});
Object.assign(Tiles.SET, { memory: ['purple', '<path d="M12 5.500A3.500 3.500 0 0 0 5.500 7 3.500 3.500 0 0 0 4 13a3.500 3.500 0 0 0 4 5.500 3 3 0 0 0 4 0 3 3 0 0 0 4 0A3.500 3.500 0 0 0 20 13a3.500 3.500 0 0 0-1.500-6A3.500 3.500 0 0 0 12 5.500zM12 5.500v13"/>'] });
Object.assign(Tiles.MAP, { 'mm-open': 'memory' });
const Mem = {
  /** things that people put down somewhere at home */
  THINGS: 'keys?|glasses|sunglasses|reading glasses|wallet|purse|bag|hand ?bag|back ?pack|school ?bag|shoes?|slippers|sandals|remote|remote control|cup|mug|glass|bottle|water bottle|water|plate|spoon|fork|book|notebook|hat|cap|jacket|coat|shirt|trousers|pants|socks?|scarf|abaya|kandura|charger|cable|headphones|ear ?phones|ear ?buds|hearing aids?|cane|white cane|walking stick|stick|crutch|crutches|walker|umbrella|watch|ring|pens?|pencil|towel|toothbrush|tooth ?paste|soap|comb|hair ?brush|brush|toy|teddy|doll|ball|tablet|laptop|papers?|envelope|chair|door|light switch|switch|bin|scissors|tape|torch|flash ?light|batteries|blanket|pillow|cushion|box|basket|lunch ?box|mask|gloves|belt|tie|prayer mat|quran|bible|tissues|handbag',
  MED: /\b(?:medicines?|medications?|meds|pills?|tablets? (?:for|against)|insulin|inhaler|dose|doses|mg|ml|syrup|injections?|blood type|blood group|allerg\w*|epilep\w*|seizures?|diabet\w*|asthma|diagnos\w*|disease|illness|surgery|operation|depress\w*|anxiety|hiv|cancer|pregnan\w*|doctor said|condition|therapy|therapist)\b/i,
  SECRET: /\b(?:pass ?words?|pass ?codes?|pin|pins|pin code|otp|one time code|cvv|iban|bank|account number|card number|credit card|debit card|emirates id|id number|passport|unlock code|door code|code is|secret)\b/i,
  num(x) { return /(?:\d[\s-]?){5,}/.test(x) || !!hidePhones && hidePhones(x) !== x; },
  all() { return P2.arr(State.get()?.memory).filter(m => m && m.id && typeof m.text === 'string'); },
  key(x) { return Does.norm(x).replace(/^(?:my|the|a|an|our) /, '').replace(/ /g, '').replace(/s$/, ''); },
  /** where a thing is, as the person said it. null = not told */
  place(thing) { const k = this.key(thing); return k ? this.all().find(m => m.thing && this.key(m.thing) === k) || null : null; },
  /** the words for the AI: only with both switches, never private words, a number or a name of the family */
  forAI() { const S = State.get()?.settings; return S?.memAi && S.aiConsent ? this.all().map(m => m.text).filter(x => !this.MED.test(x) && !this.SECRET.test(x) && !this.num(x)).slice(0, 25) : []; },

  /** a sentence → { text, thing, where } to remember, { ask: thing }, { see }, { forget: words } or null */
  hear(s, raw) {
    const T = this.THINGS, clean = String(raw).trim().replace(/^(?:(?:hey|hi|ok|okay|please|himma)[, ]+)+/i, '').replace(/[,\s]*(?:please|thank you|thanks|himma)?[.!\s]*$/i, '').trim(); let m;
    if (/^(?:(?:please )?(?:show me |tell me )?what (?:do |did )?you (?:know|remember|learn(?:ed|t)?|have)(?: about me| of me| from me)?|what (?:have )?i (?:have )?(?:told|asked) you(?: to remember)?|(?:open |show )?(?:my |your )?memory|what himma knows(?: about me)?|do you remember me)$/.test(s)) return { see: true };
    if (/^(?:please )?(?:forget (?:everything|all)(?: (?:i told you|about me|you know|of it))*|delete (?:your|my) memory)$/.test(s)) return { see: true, all: true };
    if ((m = /^(?:please )?forget (?:that |about |what i (?:said|told you) about )?(.{2,60})$/.exec(s)) && !/^(?:it|that|this|me|him|her|them|to |the (?:last|message|question))\b/.test(m[1])) return { forget: m[1] };
    if ((m = new RegExp(`^(?:where (?:is|are|did i (?:put|leave)|have i (?:put|left)|did you say)|do you (?:know|remember) where) (?:my|the|our) (${T})(?: (?:is|are))?(?: now)?$`).exec(s))) return { ask: m[1] };
    if ((m = /^(?:can you |could you |will you )?(?:remember|do not forget|dont forget|don['’]?t forget|keep in mind|note)(?: this| that|:|,)*\s+(.{4,160})$/i.exec(clean)) && !/^(?:to|me|when|the time|about|if|it|this|that)\b/i.test(m[1])) return this.cut(m[1]);
    if ((m = new RegExp(`^(?:my|the) (?:${T}) (?:is|are) (?:always |now )?(?:in|on|by|under|next to|behind|beside|near|at|inside|with)\\b.{2,70}$`).test(s)) || new RegExp(`^i (?:put|left|have put|keep|always keep) (?:my|the) (?:${T}) (?:in|on|by|under|next to|behind|beside|near|at|inside)\\b.{2,70}$`).test(s)) return this.cut(clean);
    return null;
  },
  /** thing and place out of the sentence, when it is about a thing */
  cut(text) {
    const x = text.trim().replace(/\s+/g, ' '), s = Does.norm(x), P = '((?:in|on|by|under|next to|behind|beside|near|at|inside|with)\\b.{2,70})', m = new RegExp(`^(?:my|the|our) (${this.THINGS}) (?:is|are) (?:always |now )?${P}$`).exec(s) || new RegExp(`^i (?:put|left|have put|keep|always keep) (?:my|the|our) (${this.THINGS}) ${P}$`).exec(s);
    return { text: x.charAt(0).toUpperCase() + x.slice(1), ...(m ? { thing: m[1], where: m[2] } : {}) };
  },
  bot: o => ({ role: 'bot', local: true, text: '', ...o }),
  put(m, voice) { Chat.push(m); if (UI.tab !== 'ask') UI.go('ask'); Himma.leave(); UI.renderAsk(); if (voice) Chat.saySoon(m); },
  /** her question that is still open */
  live() { const m = State.get().chat.slice(-1)[0]; return m?.role === 'bot' && m.mm && !(m.at && Date.now() - Date.parse(m.at) > 36e5) ? m : null; },
  /** the answer to a sentence. Nothing is kept here before the yes */
  ask(d, voice) {
    if (d.see) { this.put(this.bot({ text: t('mmHereIs'), mmGo: 1 }), voice); setTimeout(() => { Fit.open('mem'); if (d.all) this.forgetAll(); }, voice ? 1400 : 250); return; }
    if (d.ask) { const p = this.place(d.ask); this.put(this.bot(p ? { text: t('mmTold', { x: p.text }), mmFind: d.ask } : { text: t('mmNothing'), mm: { find: d.ask } }), voice); return; }
    if (d.forget) { const w = Does.norm(d.forget).split(' ').filter(x => x.length > 2 && !/^(?:the|my|are|is|that|and|for|you|about)$/.test(x)), hit = w.length ? this.all().filter(m => { const y = ' ' + Does.norm(m.text) + ' '; return w.every(x => y.includes(' ' + x + ' ')); }) : []; if (hit.length === 1) this.put(this.bot({ text: `${t('mmDelQ')} “${hit[0].text}”`, mm: { del: hit[0].id } }), voice); else this.put(this.bot({ text: t(hit.length ? 'mmHereIs' : 'mmNoSuch'), mmGo: 1 }), voice); return; }
    if (this.SECRET.test(d.text) || this.num(d.text)) { const c = State.get().chat, l = c[c.length - 1]; if (l?.role === 'me') l.text = '…'; this.put(this.bot({ text: t('mmPriv') }), voice); return; }   // the number does not stay in the chat either
    if (this.MED.test(d.text)) { const l = State.get().chat.slice(-1)[0]; if (l?.role === 'me') l.text = '…'; this.put(this.bot({ text: t('mmMed'), mm: { med: 1 } }), voice); return; }
    if (this.all().length >= 60 && !(d.thing && this.place(d.thing))) { this.put(this.bot({ text: t('mmFull'), mmGo: 1 }), voice); return; }
    this.put(this.bot({ text: `${t('mmQ')} “${d.text}”`, mm: d }), voice);
  },
  save(d) {
    if (this.MED.test(d.text) || this.SECRET.test(d.text) || this.num(d.text)) return false; const st = State.get(), old = d.thing && this.place(d.thing), same = this.all().find(m => Does.norm(m.text) === Does.norm(d.text)); if (same) return true;
    const m = { id: old?.id || uid(), text: P2.str(d.text, 160), on: todayKey(), ...(d.thing ? { thing: P2.str(d.thing, 40), where: P2.str(d.where, 90) } : {}) }; st.memory = [m, ...this.all().filter(x => x.id !== m.id)].slice(0, 60); State.save(); return true;
  },
  yes(m, voice) { const d = m.mm; if (d.find) { Finder.go(d.find); return; } if (d.med) { UI.go('family'); setTimeout(() => Act['edit-medical']?.({ dataset: {} }), 260); return; } if (d.del) { this.drop(d.del); this.put(this.bot({ text: t('mmGone') + '.' }), voice); return; } this.put(this.bot({ text: t(this.save(d) ? 'mmOk' : 'mmPriv'), mmGo: 1 }), voice); },
  drop(id) { const st = State.get(); st.memory = this.all().filter(m => m.id !== id); State.save(); },
  async forgetAll() { const run = Fit.run; if (!this.all().length || !(await UI.confirm(t('mmAllQ'), t('mmAllS'), t('mmDel')))) return; State.get().memory = []; State.save(); UI.toast(t('mmAllOk'), 4000); if (run === Fit.run) Fit.paint(); },
  cmd(raw, voice) {
    const m = this.live(); if (!m) return false; const s = Does.tidy(Does.norm(raw)), me = () => Chat.push({ role: 'me', local: true, text: raw });
    if (/^(?:yes|yeah|yep|yes please|ok|okay|sure|please do|do it|yes remember(?: it| that)?|remember it)$/.test(s)) { me(); this.yes(m, voice); return true; }
    if (/^(?:no|nope|no thanks?|no thank you|cancel|stop|never ?mind|do not|dont|not now)$/.test(s)) { me(); this.put(this.bot({ text: m.mm.find || m.mm.del || m.mm.med ? 'OK.' : t('mmOkT') }), voice); return true; } return false;
  },

  /* ---------- the page ---------- */
  line(icon, title, note, act, label, more = '', data = '') { return `<div class="mmr">${icon ? Tiles.icon(icon) : ''}<span><b dir="auto">${h(title)}</b>${note ? `<small dir="auto">${h(note)}</small>` : ''}</span><div>${act ? `<button type="button" class="ftx" data-act="${act}" ${data} aria-label="${h(label + ': ' + title)}">${h(label)}</button>` : ''}${more}</div></div>`; },
  html() {
    const st = State.get(), S = st.settings, p = st.person || {}, L1 = (i, a, b, c, d, e, f) => this.line(i, a, b, c, d, e, f), n = k => t('mmCount', { n: k }), needs = P2.arr(p.needs).map(x => t('need_' + x)).join(', '), eng = { 'en-PH': 'Philippines', 'en-IN': 'India', 'en-GB': 'UK', 'en-US': 'US' }[S.myEnglish];
    const like = [`${t('mmLetters')}: ${t('mmL' + Math.max(0, Math.min(3, S.textSize || 0)))}`, t(+S.voiceRate && +S.voiceRate < 1 ? 'mmSlow' : 'mmFast'), t('mmWait', { n: S.micWait || 10 }), eng ? t('mmEng', { x: eng }) : ''].filter(Boolean).join('. ') + '.';
    const trips = P2.arr(st.trips).length, signs = this.signs, own = Guide1.own().length, places = P2.arr(st.places).length, snd = typeof Sounds !== 'undefined' ? Sounds.all().length : 0;
    return `${Fit.head(t('mmT'))}<p class="fts">${h(t('mmNote'))}</p>
      <h2>${h(t('mmAsked'))}</h2><div class="mml">${this.all().map(m => this.line('', m.text, '', 'mm-edit', t('mmChange'), `<button type="button" class="ftx" data-act="mm-del" data-id="${h(m.id)}" aria-label="${h(t('mmDel') + ': ' + m.text)}">${h(t('mmDel'))}</button>`, `data-id="${h(m.id)}"`)).join('') || `<p class="mmn">${h(t('mmNone'))}</p>`}</div>
      <button type="button" class="mmai" data-act="mm-ai" role="switch" aria-checked="${!!S.memAi}"><span><b>${h(t('mmAi'))}</b><small>${h(t('mmAiS'))}</small></span><i aria-hidden="true"></i></button>
      <h2>${h(t('mmMe'))}</h2><div class="mml">${L1('person', p.name || t('mmNoName'), [p.age ? `${p.age}` : '', needs].filter(Boolean).join('. '), 'mm-go', t('mmChange'), '', 'data-k="me"')}${L1('settings', t('mmLike'), like, 'mm-go', t('mmChange'), '', 'data-k="set"')}</div>
      <h2>${h(t('mmHere'))}</h2><div class="mml">${st.home?.a ? L1('home', t('mmHome'), st.home.a, 'mm-go', t('mmDel'), '', 'data-k="home"') : ''}${places ? L1('places', t('mmPlaces'), n(places), 'mm-go', t('mmOpen'), '', 'data-k="places"') : ''}${trips ? L1('trip', t('mmTrips'), n(trips), 'mm-go', t('mmDel'), '', 'data-k="trips"') : ''}${signs ? L1('signs', t('mmSigns'), n(signs), 'mm-go', t('mmOpen'), '', 'data-k="signs"') : ''}${own ? L1('plan', t('mmSteps'), n(own), 'mm-go', t('mmOpen'), '', 'data-k="steps"') : ''}${snd ? L1('hearing', t('mmSounds'), n(snd), 'mm-go', t('mmOpen'), '', 'data-k="sounds"') : ''}${L1('medical', t('mmMedL'), t('mmMedS'), 'mm-go', t('mmOpen'), '', 'data-k="med"')}</div>
      ${this.all().length ? Fit.btn('mm-all', t('mmAll'), '', 'q') : ''}`;
  },
  signs: 0,
  async start() { const run = Fit.run; try { const n = (await SignDB.all() || []).length; if (n !== this.signs) { this.signs = n; if (run === Fit.run) Fit.paint(); } } catch (e) { } },
  edit(id) {
    const m = this.all().find(x => x.id === id); if (!m) return; UI.sheet(t('mmEdit'), `<label class="field">${h(t('mmQ'))}<input class="input" id="mmI" maxlength="160" dir="auto" value="${h(m.text)}"></label>`, [{ label: t('cancel') }, { label: t('save'), cls: 'primary', onClick: () => {
      const x = $('#mmI').value.trim(); if (x.length < 3) return false; if (this.SECRET.test(x) || this.num(x) || this.MED.test(x)) { UI.toast(t(this.MED.test(x) ? 'mmMedS' : 'mmPriv'), 6000); return false; }
      const c = this.cut(x), st = State.get(); st.memory = this.all().map(y => y.id === id ? { id, on: todayKey(), ...c } : y); State.save(); Fit.paint();
    } }]);
  },
  go(k) {
    const st = State.get(), out = f => { Fit.close(); setTimeout(f, 80); };
    if (k === 'steps') return Fit.open('guides'); if (k === 'sounds') return Fit.open('sounds'); if (k === 'me') return out(() => Person.open()); if (k === 'set') return out(() => { UI.go('family'); Easy.open('settings'); }); if (k === 'places') return out(() => UI.go('places')); if (k === 'signs') return out(async () => { await Sign.open(); Sign.go('list'); }); if (k === 'med') return out(() => { UI.go('family'); setTimeout(() => Act['edit-medical']?.({ dataset: {} }), 200); });
    const [q, s, f] = k === 'home' ? [t('mmDelQ'), t('mmHome'), () => { delete st.home; }] : [t('mmTripsQ'), t('mmTripsS'), () => { st.trips = []; }]; UI.confirm(q, s, t('mmDel')).then(ok => { if (!ok) return; f(); State.save(); UI.toast(t('mmGone')); Fit.paint(); UI.render(); });
  },
};
Fit.X.mem = { title: () => t('mmT'), html: () => Mem.html(), start: () => Mem.start() };
Act['mm-open'] = () => Fit.open('mem'); Act['mm-edit'] = el => Mem.edit(el.dataset.id); Act['mm-go'] = el => Mem.go(el.dataset.k); Act['mm-all'] = () => Mem.forgetAll();
Act['mm-del'] = el => { const id = el.dataset.id, m = Mem.all().find(x => x.id === id); if (m) UI.confirm(t('mmDelQ'), m.text, t('mmDel')).then(ok => { if (!ok) return; Mem.drop(id); UI.toast(t('mmGone')); Fit.paint(); }); };
Act['mm-ai'] = async () => { const S = State.get().settings; if (!S.memAi && !(await Agent.ensureConsent())) return; S.memAi = !S.memAi; State.save(); Fit.paint(); };
Act['mm-yes'] = () => { const m = Mem.live(); Speech.stop(); if (m) Mem.yes(m, false); }; Act['mm-no'] = () => { const m = Mem.live(); Speech.stop(); if (m) Mem.put(Mem.bot({ text: m.mm.find || m.mm.del || m.mm.med ? 'OK.' : t('mmOkT') }), false); }; Act['mm-find'] = el => Finder.go(el.dataset.v);
Does.add({ id: 'memory', g: 'me', name: 'What Himma knows about me', say: 'What do you know about me?', re: /\b(?:my memory|what himma knows)\b/, bare: true, run: () => Fit.open('mem') });
Does.add({ id: 'memory-add', g: 'me', name: 'Remember something', say: 'Remember that my keys are by the door', fill: true, ai: false, run: () => Fit.open('mem') });
{ const _s = Act.send; Act.send = function () {
  const inp = $('#askInput'), text = inp ? inp.value.trim() : ''; if (!text || L() !== 'en' || Agent.busy || window.Lock?.on || Chat.isEmergency(text) || Lost.heard(text) || Calm.danger(text) || Msg.live() || Chat.waiting() || Himma.pending || Task.waits() || Soon.cur || Every.live() || Calm.live() || Feel.live() || Trip.live()) return _s.apply(this, arguments);
  const take = () => { const v = Chat.voice; Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; Easy.typed(); return v; };
  if (Mem.live() && Mem.cmd(text, Chat.voice)) { take(); return; }
  const d = Mem.hear(Does.tidy(Does.norm(text)), text); if (!d) return _s.apply(this, arguments); const voice = take(); Himma.leave(); Every.clean(); Chat.push({ role: 'me', local: true, text }); Mem.ask(d, voice);
}; }
{ const _h = Chat.html; Chat.html = function (m, i) {
  let x = _h.apply(this, arguments), y = ''; if (m?.role !== 'bot' || window.Lock?.on) return x;
  if (m.mm && Mem.live() === m && i === State.get().chat.length - 1) y = `<button type="button" class="btn primary block" data-act="mm-yes">${h(t(m.mm.find ? 'mmFind' : m.mm.del ? 'mmDel' : m.mm.med ? 'mmMedO' : 'mmYes'))}</button><button type="button" class="btn block" data-act="mm-no">${h(t('mmNo'))}</button>`;
  else if (m.mmFind) y = `<div class="acts"><button type="button" class="btn sm primary" data-act="mm-find" data-v="${h(m.mmFind)}">${h(t('mmFind'))}</button></div>`; else if (m.mmGo) y = `<div class="acts"><button type="button" class="btn sm" data-act="mm-open">${h(t('mmSee'))}</button></div>`;
  return y ? x.replace(/<\/div>$/, () => y + '</div>') : x;
}; }
{ const _c = Agent.context; Agent.context = function (kind = 'full') { const c = _c.apply(this, arguments); if (kind === 'full' && c) { const m = Mem.forAI(); if (m.length) c.remember = m; } return c; }; }
/* Family: a picture beside "My help" */
{ const _r = UI.renderFamily; UI.renderFamily = function () { const x = _r.apply(this, arguments), g = L() === 'en' && !window.Lock?.on && $('#famHelp .tlgrid, #famHelp.tlgrid'); if (g && !$('[data-act=mm-open]', g)) (g.querySelector('[data-act=ft-open]') || g.lastElementChild)?.insertAdjacentHTML('afterend', Tiles.tile({ act: 'mm-open', icon: 'memory', title: t('mmShort') })); return x; }; }
