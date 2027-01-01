/* Himmapod: the Ask page fits the person, and Parent mode (loaded after sounds.js).
   After the person chose a type (Person.save, first start) she ASKS: "Shall I make this page fit you?" Nothing changes before the yes. "Change back" stands on the page and in Settings.
     big    Blind or low vision, Deaf-blind    black and white, very big letters, one huge Talk button, two helpers. No star, nothing moves
     hear   Deaf or hard of hearing, Deaf-blind    her voice is off, a typing box first, then sign language
     calm   Autism    nothing moves, two pictures
     reach  Physical    one very big Talk button, she waits 30 seconds
   Two types work together: the first of big, calm, hear, reach makes the page, the other ones still change voice, movement and waiting.
   settings: askFit = yes was said, fitBack = the old values that come back, fitQuiet = her voice stays off at the next visit (quiet.js), parentMode, kidLock.
   Parent mode: a switch in Settings. Ask is then for the parent, and the settings of the person rest (off). When it goes off: "Shall I hide the menu?" = kidLock: only Ask and the helpers, no settings, nothing to delete
   or change. Hold "Parent" for 3 seconds to leave. It stops a young child. It is no real lock, and the app says so. Emergency is always there. English only for now. */
Object.assign(STR.en, {
  mdQ: 'Shall I make the Ask page fit you?', mdQ2: 'Shall I make the Ask page fit {name}?', mdYes: 'Yes, please', mdNo: 'No, keep it as it is', mdAny: 'You can change it back at any time.', mdOk: 'Done. This page fits you now.', mdBack: 'Change back', mdBackOk: 'It is as before.', mdAgain: 'Undo',
  mdL_big: 'Very big letters and one big Talk button.', mdL_hear: 'Typing and sign language come first. My voice is off.', mdL_calm: 'A calm page with pictures. Nothing moves.', mdL_reach: 'One very big Talk button. I wait longer for you.', mdL_both: 'Very big letters. Typing comes first. My voice is off.',
  mdNeed: 'What do you need?', mdWhat: 'What now?', mdSay: 'Just say it.', mdSayS: 'I wait for you. No hurry.', mdType: 'Type here…', mdTypeB: 'Type', mdMore: 'More', mdDay: 'My day', mdTell: 'I want to say something',
  mdRow: 'The Ask page fits the person', mdRowOn: 'On', mdRowOff: 'Off', mdPick: 'First choose what fits. Then press Save.',
  pmT: 'Parent mode', pmOn: 'On. Ask is for the parent', pmOff: 'For parents and carers', pmHi: 'Hi {name}.', pmHi0: 'Hi.', pmHelp: 'How can I help you and {name}?', pmHelp0: 'How can I help your family?', pmDay: '{name}’s day', pmDay0: 'Plan for today', pmLetter: 'Read a letter', pmMore: 'More for parents', pmNowOn: 'Parent mode is on.', pmNowOff: 'Parent mode is off.',
  pmBen: 'Benefits and cards', pmBenS: 'What you can get, step by step', pmSch: 'Write to school', pmSchS: 'You check it before you send it', pmSchX: 'Write a short message to the school: ', pmLearn: 'Learn and play', pmLearnS: 'Games, routines, lessons for parents', pmOffer: 'Offers', pmOfferS: 'Discounts with the PoD card', pmFit: 'What fits {name}', pmFit0: 'What fits the person', pmFitS: 'This changes the Ask page', pmSet: 'Settings', pmSetS: 'Turn Parent mode off here',
  kdQ: 'Shall I hide the menu for {name}?', kdQ0: 'Shall I hide the menu?', kdS: 'Then only the Ask page is there: no settings, and nothing to change or delete. To leave, hold “Parent” for 3 seconds. This stops a young child. It is not a real lock.', kdY: 'Yes, hide the menu', kdN: 'No', kdHold: 'Parent: hold for 3 seconds', kdP: 'Parent', kdAsk: 'Please ask your parent.', kdKeep: 'Keep holding…',
});
Object.assign(Tiles.SET, { parent: ['green', '<circle cx="9" cy="8" r="3.500"/><path d="M3 19.500a6 6 0 0 1 12 0"/><circle cx="17" cy="11.500" r="2.500"/><path d="M15.500 19.500a4 4 0 0 1 5.500-3.300"/>'], fits: ['purple', '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="m9 12 2.200 2.200L15.200 10"/>'] });
Object.assign(Tiles.MAP, { 'md-parent-tog': 'parent', 'md-fit-tog': 'fits' });
const AskFit = {
  ORDER: ['big', 'calm', 'hear', 'reach'], OF: { vision: ['big'], deafblind: ['big', 'hear'], hearing: ['hear'], autism: ['calm'], mobility: ['reach'] },
  S() { return State.get()?.settings || {}; },
  name() { const st = State.get(), n = String(st.person.name || '').trim().split(/\s+/)[0]; return n && n !== String(st.user.name || '').trim().split(/\s+/)[0] ? n : ''; },
  /** what the chosen types need. Unknown types change nothing: nobody is guessed */
  flags() { const N = P2.arr(State.get()?.person.needs), f = new Set(N.flatMap(n => this.OF[n] || [])); return this.ORDER.filter(k => f.has(k)); },
  /** the look of Ask now: parent, big, calm, hear, reach or '' (as before) */
  kind() { const S = this.S(); if (!State.get()?.onboarded || L() !== 'en' || window.Lock?.on) return ''; return S.parentMode ? 'parent' : S.askFit ? this.flags()[0] || '' : ''; },
  locked() { return this.S().kidLock === true && !!State.get()?.onboarded && L() === 'en'; },
  /* ---------- the settings that go with it. The old values come back, but never over a choice the person made later ---------- */
  want() { const f = this.flags(), S = this.S(), w = {}; if (f.includes('big')) { w.contrast = 'high'; if ((S.textSize || 0) < 2) w.textSize = 2; } if (f.includes('hear')) { w.quiet = true; w.fitQuiet = true; } if (f.includes('calm') || f.includes('big')) w.moving = false; if (f.includes('reach')) w.micWait = 30; return w; },
  wear() {
    this.rest(); const S = this.S(); if (!S.askFit || S.parentMode) { this.show(); return; } const w = this.want(), b = {}; for (const [k, v] of Object.entries(w)) { b[k] = [S[k] === undefined ? null : S[k], v]; S[k] = v; } S.fitBack = b; if (w.quiet) Speech.stop(); this.show();
  },
  rest() { const S = this.S(), b = S.fitBack; if (isObj(b)) for (const [k, x] of Object.entries(b)) if (Array.isArray(x) && S[k] === x[1]) { if (x[0] === null) delete S[k]; else S[k] = x[0]; } delete S.fitBack; },
  show() { State.save(); UI.applySettings(); Scene.tint(); this.fresh(); },
  fresh() { const r = $('#hmAgent'); if (r) { const c = $('.hm-copy', r), o = $('.hm-choices', r); if (c) c._hm = null; if (o) o._hm = null; } UI.render(); if (UI.tab === 'ask') { Himma.paintVoice?.(); this.paint(); } },
  /* ---------- she asks first ---------- */
  text() { const f = this.flags(); return (f.includes('big') && f.includes('hear') ? [t('mdL_both'), ...f.filter(k => k === 'calm').map(() => t('mdL_calm'))] : f.map(k => t('mdL_' + k))).join(' '); },
  offer() {
    const S = this.S(), f = this.flags().join(), n = this.name(); if (!f || L() !== 'en' || window.Lock?.on) return; if (S.askFit) { if (S.fitFor !== f) { S.fitFor = f; this.wear(); } return; } if (S.fitNo === f) return;
    const go = k => { if (UI.sheetOpen || Overlays.top() || $('#onboard.show') || document.hidden) { if (k < 40) setTimeout(() => go(k + 1), 500); return; } if (this.S().askFit || this.flags().join() !== f) return;
      $('#toast')?.classList.remove('show'); UI.sheet(n ? t('mdQ2', { name: n }) : t('mdQ'), `<div class="mdoffer"><i class="lkstar mdstar" aria-hidden="true"></i><p>${h(this.text())}</p><button type="button" class="btn primary block" data-act="md-yes">${h(t('mdYes'))}</button><button type="button" class="btn block" data-act="md-no">${h(t('mdNo'))}</button><small>${h(t('mdAny'))}</small></div>`); if (!Quiet.on && !f.includes('hear')) Speech.nice(`${n ? t('mdQ2', { name: n }) : t('mdQ')} ${this.text()}`, null, true); }; setTimeout(() => go(0), 650);
  },
  yes() { const S = this.S(); Speech.stop(); S.askFit = true; S.fitFor = this.flags().join(); delete S.fitNo; UI.closeSheet(); setTimeout(() => { this.wear(); if (!S.parentMode) { UI.go('ask'); UI.toast(t('mdOk'), 4500); } }, 290); },
  no() { this.S().fitNo = this.flags().join(); State.save(); Speech.stop(); UI.closeSheet(); },
  back() { const S = this.S(); this.rest(); S.askFit = false; S.fitNo = this.flags().join(); this.show(); UI.toast(t('mdBackOk'), 7000, { label: t('mdAgain'), fn: () => { S.askFit = true; delete S.fitNo; this.wear(); } }); },
  /* ---------- the page ---------- */
  kid() { const a = parseInt(State.get().person.age, 10); return a > 0 && a < 13; },
  paint() {
    const B = document.body, root = $('#hmAgent'), k = this.kind(), lock = this.locked(), plain = !!root && B.classList.contains('hm-front') && !root.matches('.hm-task,.hm-prompt,.hm-replying') && !Tour.isOpen(), on = plain && UI.tab === 'ask' ? k : ''; B.classList.toggle('kidlock', lock); ['parent', ...this.ORDER].forEach(x => B.classList.toggle('md-' + x, on === x)); B.classList.toggle('md', !!on);
    if (!root) return; let pill = $('#mdPill'); const pk = UI.tab !== 'ask' || !B.classList.contains('hm-front') ? '' : lock ? 'lock' : k === 'parent' ? 'parent' : on ? 'back' : '';
    if (!pk) pill?.remove(); else if (pill?.dataset.k !== pk) { pill?.remove(); root.insertAdjacentHTML('beforeend', `<button type="button" id="mdPill" data-k="${pk}" ${pk === 'lock' ? `aria-label="${h(t('kdHold'))}"` : `data-act="${pk === 'parent' ? 'md-set' : 'md-back'}"`}>${pk === 'lock' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/></svg>' : pk === 'back' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.500-5.400M5 4v4h4"/></svg>' : ''}<span>${h(t({ lock: 'kdP', parent: 'pmT', back: 'mdBack' }[pk]))}</span></button>`); if (pk === 'lock') this.hold($('#mdPill')); }
    let em = $('#mdEm'); if (lock && UI.tab === 'ask' && plain) { if (!em) $('.hm-row', root).insertAdjacentHTML('afterend', `<button type="button" id="mdEm" data-act="open-ecard">${ICON.sos}<span>${h(t('sgEm'))}</span></button>`); } else em?.remove();
    let e2 = $('#mdEm2'); if (lock && !plain) { if (!e2) $('.topbar')?.insertAdjacentHTML('beforeend', `<button type="button" id="mdEm2" data-act="open-ecard" aria-label="${h(t('sgEm'))}">${ICON.sos}<span>${h(t('sgEm'))}</span></button>`); } else e2?.remove();   // in the chat and on a question
    const go = $('#mdGo', root), key = on + [this.kid(), this.name(), this.flags()].join(); if (!on) { go?.remove(); return; } $('#ftGo', root)?.remove();
    const copy = $('.hm-copy', root), st = State.get(), n = this.name(), me = String(st.user.name || '').trim().split(/\s+/)[0], T = { parent: [me ? t('pmHi', { name: me }) : t('pmHi0'), n ? t('pmHelp', { name: n }) : t('pmHelp0')], big: [window.VoiceFirst?.on() && (n || me) && (n || me).length < 13 ? t('vfNeed', { name: n || me }) : t('mdNeed'), ''], hear: [t('mdNeed'), ''], calm: [t('mdWhat'), ''], reach: [t('mdSay'), t('mdSayS')] }[on], tk = T.join('|'); if (copy.firstElementChild?.dataset.md !== tk) { copy.innerHTML = `<h1 data-md="${h(tk)}" dir="auto">${h(T[0])}</h1>${T[1] ? `<p dir="auto">${h(T[1])}</p>` : ''}`; copy._hm = null; }
    const more = $('.hm-choices .gtsee', root); if (more && more.dataset.act !== 'md-more') { more.dataset.act = 'md-more'; $('span', more).textContent = t(on === 'parent' ? 'pmMore' : 'mdMore'); $('.hm-choices', root)._hm = null; }
    if (go?.dataset.k === key) return; go?.remove(); const b = (act, icon, text, cls = '', d = '') => `<button type="button" class="${cls}" data-act="${act}" ${d}>${icon ? Tiles.icon(icon) : ''}<span dir="auto">${h(text)}</span></button>`, pic = (act, e, icon, text) => `<button type="button" class="mdpic" data-act="${act}">${this.kid() ? Paper.art(e, 104) : Tiles.icon(icon)}<b>${h(text)}</b></button>`, f = this.flags(), box = `<button type="button" class="mdbox" data-act="md-type">${h(t('mdType'))}</button>`;
    const X = { parent: b('md-day1', 'plan', n ? t('pmDay', { name: n }) : t('pmDay0'), 'one') + b('read-letter', 'letters', t('pmLetter')), big: f.includes('hear') ? b('md-type', 'reading', t('mdTypeB'), 'one') + b('ft-start', 'hearing', t('ft_listens'), '', 'data-k="listens"') : b('ft-start', 'sees', t('ft_sees'), '', 'data-k="sees"') + b('ft-start', 'finder', t('ft_find'), '', 'data-k="find"'), hear: box + b('ft-start', 'signs', t('ft_sign'), 'one', 'data-k="sign"') + b('tp-open', 'trip', t('ft_trip')), calm: pic('md-day', '🌅', 'plan', t('mdDay')) + pic('open-board', '🧑‍🏫', 'speech', t('mdTell')), reach: '' }[on];
    if (X) $('.hm-row', root).insertAdjacentHTML('beforebegin', `<div id="mdGo" data-k="${h(key)}" class="${on}">${X}</div>`);
  },
  /** 3 seconds on "Parent": finger, mouse or keyboard */
  hold(b) {
    let T = 0; const up = () => { clearTimeout(T); T = 0; b.classList.remove('hold'); const s = b.querySelector('span'); if (s) s.textContent = t('kdP'); }, down = e => { if (T || e.type === 'keydown' && ![' ', 'Enter'].includes(e.key)) { if (e.type === 'keydown') e.preventDefault(); return; } e.preventDefault(); b.classList.add('hold'); b.querySelector('span').textContent = t('kdKeep'); buzz(20); T = setTimeout(() => { up(); this.unlock(); }, 3000); };
    b.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(x => b.addEventListener(x, up)); b.addEventListener('keydown', down); b.addEventListener('contextmenu', e => e.preventDefault());
  },
  unlock() { const S = this.S(); S.kidLock = false; S.parentMode = true; buzz([40, 60, 40]); this.wear(); UI.toast(t('pmNowOn'), 3500); },
  /* ---------- Parent mode ---------- */
  async parent(on) {
    const S = this.S(), n = this.name(); S.parentMode = on; S.kidLock = false; this.wear(); buzz(25); if (on) { UI.go('ask'); UI.toast(t('pmNowOn'), 3500); return; }
    const y = await new Promise(r => UI.sheet(n ? t('kdQ', { name: n }) : t('kdQ0'), `<p>${h(t('kdS'))}</p>`, [{ label: t('kdN'), onClick: () => r(false) }, { label: t('kdY'), cls: 'primary', onClick: () => r(true) }])); if (!y || this.S().parentMode) { UI.toast(t('pmNowOff'), 2500); return; } await new Promise(r => setTimeout(r, 290)); this.S().kidLock = true; State.save(); for (let v; (v = Overlays.top());) v.get().close(); UI.go('ask'); this.fresh();
  },
  page() {
    const n = this.name(), R = (k, icon, a, b) => `<button type="button" class="ftr" data-act="md-go" data-k="${k}">${Tiles.icon(icon)}<span><b dir="auto">${h(a)}</b><small>${h(b)}</small></span></button>`;
    return `${Fit.head(t('pmT'))}<div class="ftl">${R('benefits', 'benefits', t('pmBen'), t('pmBenS'))}${R('school', 'speech', t('pmSch'), t('pmSchS'))}${R('learn', 'support', t('pmLearn'), t('pmLearnS'))}${R('offers', 'offers', t('pmOffer'), t('pmOfferS'))}${R('fit', 'person', n ? t('pmFit', { name: n }) : t('pmFit0'), t('pmFitS'))}${R('set', 'settings', t('pmSet'), t('pmSetS'))}</div>`;
  },
  go(k) { Fit.close(); setTimeout(() => ({ benefits: () => UI.go('benefits'), offers: () => Act['go-offers']({ dataset: {} }), learn: () => Act['fs-open']({ dataset: {} }), fit: () => Person.open(), set: () => { UI.go('family'); Easy.open('settings'); }, school: () => { UI.go('ask'); Act['hm-type']({ dataset: {} }); setTimeout(() => { const i = $('#askInput'); if (!i) return; i.value = t('pmSchX'); i.dispatchEvent(new Event('input', { bubbles: true })); i.focus(); }, 120); } })[k]?.(), 80); },
};
Fit.X.parent = { title: () => t('pmT'), html: () => AskFit.page() };
/* its own name: himma.js looks for the one [data-act=hm-type] */
Act['md-type'] = () => Act['hm-type']({ dataset: {} }); Act['md-yes'] = () => AskFit.yes(); Act['md-no'] = () => AskFit.no(); Act['md-back'] = () => AskFit.back(); Act['md-more'] = () => Fit.open(AskFit.kind() === 'parent' ? 'parent' : 'help'); Act['md-go'] = el => AskFit.go(el.dataset.k); Act['md-day'] = () => { Fit.open('guides'); Guide1.go('day'); }; Act['md-day1'] = () => UI.go('today');
Act['md-set'] = () => { UI.go('family'); Easy.open('settings'); }; Act['md-parent-tog'] = () => AskFit.parent(!AskFit.S().parentMode); Act['md-fit-tog'] = () => { const S = AskFit.S(); if (S.askFit) { AskFit.back(); return; } if (!AskFit.flags().length) { Person.open(); UI.toast(t('mdPick'), 5000); return; } S.askFit = true; S.fitFor = AskFit.flags().join(); delete S.fitNo; AskFit.wear(); UI.toast(t('mdOk'), 3500); };
/* she asks after the type was chosen */
{ const _s = Person.save; Person.save = function () { const x = _s.apply(this, arguments); AskFit.offer(); return x; }; const _f = Start.finish; Start.finish = function () { const x = _f.apply(this, arguments); AskFit.offer(); return x; }; }
/* the page follows every drawing of Ask */
{ const _f = Fit.front; Fit.front = function () { const x = _f.apply(this, arguments); AskFit.paint(); return x; }; const g = UI.go; UI.go = function (tab) { if (AskFit.locked() && tab !== 'ask') { UI.toast(t('kdAsk'), 2500); tab = 'ask'; } const x = g.call(this, tab, ...[...arguments].slice(1)); AskFit.paint(); return x; }; }
/* Settings: two switches at the top */
{ const _r = UI.renderFamily; UI.renderFamily = function () {
  const x = _r.apply(this, arguments); if (L() !== 'en' || window.Lock?.on || Easy.sub !== 'settings') return x; const l = $$('#s-family .ezlist').find(e => e.querySelector('[data-sub=set-lang]')), S = AskFit.S(); if (!l || $('[data-act=md-parent-tog]', l)) return x; const sw = on => `<i class="mdsw ${on ? 'on' : ''}" aria-hidden="true"></i>`;
  l.insertAdjacentHTML('afterbegin', Easy.row({ act: 'md-parent-tog', icon: Easy.I.eye, title: t('pmT'), note: t(S.parentMode ? 'pmOn' : 'pmOff'), end: sw(S.parentMode) }) + Easy.row({ act: 'md-fit-tog', icon: Easy.I.eye, title: t('mdRow'), note: t(S.askFit ? 'mdRowOn' : 'mdRowOff'), end: sw(S.askFit) })); [['md-parent-tog', S.parentMode], ['md-fit-tog', S.askFit]].forEach(([a, on]) => { const b = $(`[data-act=${a}]`, l); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!!on)); const i = b.querySelector('.ezi'); if (i) i.outerHTML = Tiles.icon(Tiles.MAP[a]); }); return x;
}; }
/* ---------- the menu is hidden: what a child must not reach, by tap, by voice or through the AI ---------- */
const KidLock = {
  NO: /^(?:occ-(?:skip|move|open|undo)|new-reminder|day-o|rem|edit-|add-|del|data$|export|import|demo$|tour|mm-|set-|tog-|text-size|style-|look-|agent-settings|pro-settings|wake-settings|fam-|chat-clear|old-chat|ms-|ai-|bk-|fg-del|fg-make|sg-del|sd-del|ft-change|ez-open|go-|place-|ben-|plan-|person|board-(?:add|edit|settings|all)|bc-|os-drop|br-fix|hc-edit|mc-|cm-|md-(?:back|set|fit|go|parent)|lang-toggle|own-voice|mic-wait|mic-pause|do-(?:all|more)|qr-|gt-|read-letter|doc-|tp-cancel|tp-change|who-|cd-)/,
  /** helpers that are fine by voice */
  OK: /^(?:fit-(?:sees|listens|sign|speaks|guides)|one-step|find-it|sound-alerts|trip|clock|weather|weather-show|feelings|emergency|lost|calm\S*|call|call-people|board|game\S*|helpme)$/,
  no() { buzz(20); UI.toast(t('kdAsk'), 2500); },
};
document.addEventListener('click', e => { const b = AskFit.locked() && e.target.closest?.('[data-act]'); if (b && KidLock.NO.test(b.dataset.act)) { e.preventDefault(); e.stopImmediatePropagation(); KidLock.no(); } }, true);
{ const _r = Does.run; Does.run = function (id) { if (AskFit.locked() && !KidLock.OK.test(id)) { KidLock.no(); return false; } return _r.apply(this, arguments); }; const _a = Does.answer; Does.answer = function (r, voice) { if (AskFit.locked() && r && !KidLock.OK.test(r.d.id)) { Chat.push({ role: 'bot', local: true, text: t('kdAsk') }); UI.renderAsk(); if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]); return; } return _a.apply(this, arguments); };
  const _p = Actions.apply; Actions.apply = function (list, o) { if (!AskFit.locked()) return _p.apply(this, arguments); const l = P2.arr(list), ok = l.filter(a => a && (a.type === 'show_posts' || a.type === 'do' && KidLock.OK.test(a.id) && !a.time && !a.date)), out = _p.call(this, ok, o); if (ok.length < l.length) out.cards.push({ ok: false, text: t('kdAsk') }); return out; };
  const _d = Chat.decide; Chat.decide = function (i, j, yes) { if (AskFit.locked() && yes) { KidLock.no(); return _d.call(this, i, j, false); } return _d.apply(this, arguments); };
  const _o = Fit.open; Fit.open = function (v) { if (AskFit.locked() && ['mem', 'parent', 'make'].includes(v)) { KidLock.no(); return; } return _o.apply(this, arguments); }; const _h = Mem.hear; Mem.hear = function () { const x = _h.apply(this, arguments); return AskFit.locked() && x && !x.ask ? null : x; };
  const _po = Person.open; Person.open = function () { if (AskFit.locked()) { KidLock.no(); return; } return _po.apply(this, arguments); }; const _m = Mission.start; Mission.start = function () { if (AskFit.locked()) { KidLock.no(); return; } return _m.apply(this, arguments); }; }
Does.add({ id: 'ask-fit', g: 'set', name: 'The Ask page fits me', say: 'Make this page fit me', re: /\b(?:page fits? me|make (?:this|the ask) page fit me)\b/, bare: true, run: () => { const S = AskFit.S(); if (!AskFit.flags().length) { Person.open(); UI.toast(t('mdPick'), 5000); } else { S.askFit = false; delete S.fitNo; AskFit.offer(); } } });
Does.add({ id: 'parent-mode', g: 'set', name: 'Parent mode', say: 'Open parent mode', re: /\bparents? mode\b/, bare: true, run: () => Act['md-set']() });
if (AskFit.S().askFit || AskFit.S().kidLock || AskFit.S().parentMode) setTimeout(() => AskFit.paint(), 0);
