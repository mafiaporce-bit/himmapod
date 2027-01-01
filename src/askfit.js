/* Himmapod: the Ask page fits the person, and Parent mode (loaded after sounds.js).
   After the person chose a type (Person.save, first start) she ASKS: "Shall I make this page fit you?" Nothing changes before the yes. "Change back" stands on the page and in Settings.
     big    Blind or low vision, Deaf-blind    black and white, very big letters, one huge Talk button, two helpers. No star, nothing moves
     hear   Deaf or hard of hearing, Deaf-blind    her voice is off, a typing box first, then sign language
     calm   Autism    still background, two pictures, Himma follows the motion switch
     reach  Physical    one very big Talk button, she waits 30 seconds
   Two types work together: the first of big, calm, hear, reach makes the page, the other ones still change voice, movement and waiting.
   settings: askFit = yes was said, fitBack = the old values that come back, fitQuiet = her voice stays off at the next visit (quiet.js), parentMode, kidLock.
   Parent mode: a switch in Settings. Ask is then for the parent, and the settings of the person rest (off). When it goes off: "Shall I hide the menu?" = kidLock: only Ask and the helpers, no settings, nothing to delete
   or change. Hold "Parent" for 3 seconds to leave. It stops a young child. It is no real lock, and the app says so. Emergency is always there. English only for now. */
Object.assign(STR.en, {
  mdQ: 'Shall I make the Ask page fit you?', mdQ2: 'Shall I make the Ask page fit {name}?', mdYes: 'Yes, please', mdNo: 'No, keep it as it is', mdAny: 'You can change it back at any time.', mdOk: 'Done. This page fits you now.', mdBack: 'Change back', mdBackOk: 'It is as before.', mdAgain: 'Undo',
  mdL_personal: 'Keep my personal tools under More.', mdL_big: 'Very big letters and one big Talk button.', mdL_hear: 'Typing and sign language come first. My voice is off.', mdL_calm: 'A calm page with pictures. The background stays still.', mdL_reach: 'One very big Talk button. I wait longer for you.', mdL_both: 'Very big letters. Typing comes first. My voice is off.',
  mdNeed: 'What do you need?', mdWhat: 'What now?', mdSay: 'Just say it.', mdSayS: 'I wait for you. No hurry.', mdType: 'Type here…', mdTypeB: 'Type', mdMore: 'More', mdDay: 'My day', mdTell: 'I want to say something',
  mdRow: 'The Ask page fits the person', mdRowOn: 'On', mdRowOff: 'Off', mdPick: 'First choose what fits. Then press Save.',
  pmT: 'Parent mode', pmOn: 'On. Ask is for the parent', pmOff: 'For parents and carers', pmHi: 'Hi {name}.', pmHi0: 'Hi.', pmHelp: 'How can I help you and {name}?', pmHelp0: 'How can I help your family?', pmDay: '{name}’s day', pmDay0: 'Plan for today', pmLetter: 'Read a letter', pmMore: 'More for parents', pmNowOn: 'Parent mode is on.', pmNowOff: 'Parent mode is off.',
  pmBen: 'Benefits and cards', pmBenS: 'What you can get, step by step', pmSch: 'Write to school', pmSchS: 'You check it before you send it', pmSchX: 'Write a short message to the school: ', pmLearn: 'Learn and play', pmLearnS: 'Games, routines, lessons for parents', pmOffer: 'Offers', pmOfferS: 'Discounts with the PoD card', pmFit: 'What fits {name}', pmFit0: 'What fits the person', pmFitS: 'This changes the Ask page', pmSet: 'Settings', pmSetS: 'Turn Parent mode off here',
  kdQ: 'Shall I hide the menu for {name}?', kdQ0: 'Shall I hide the menu?', kdS: 'Then only the Ask page is there: no settings, and nothing to change or delete. To leave, hold “Parent” for 3 seconds. This stops a young child. It is not a real lock.', kdY: 'Yes, hide the menu', kdN: 'No', kdHold: 'Parent: hold for 3 seconds', kdP: 'Parent', kdAsk: 'Please ask your parent.', kdKeep: 'Keep holding…',
});
Object.assign(Tiles.SET, { parent: ['green', '<circle cx="9" cy="8" r="3.500"/><path d="M3 19.500a6 6 0 0 1 12 0"/><circle cx="17" cy="11.500" r="2.500"/><path d="M15.500 19.500a4 4 0 0 1 5.500-3.300"/>'], fits: ['purple', '<rect x="6" y="3" width="12" height="18" rx="3"/><path d="m9 12 2.200 2.200L15.200 10"/>'] });
Object.assign(Tiles.MAP, { 'md-parent-tog': 'parent', 'md-fit-tog': 'fits' });
const AskFit = {
  ORDER: ['big', 'calm', 'hear', 'reach', 'personal'], OF: { vision: ['big'], deafblind: ['big', 'hear'], hearing: ['hear'], autism: ['calm'], mobility: ['reach'], intellectual: ['personal'], speech: ['personal'], adhd: ['personal'], reading: ['personal'], emotional: ['personal'], chronic: ['personal'] },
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
    const B = document.body, root = $('#hmAgent'), k = this.kind(), lock = this.locked(), plain = !!root && B.classList.contains('hm-front') && !root.matches('.hm-task,.hm-prompt,.hm-replying') && !Tour.isOpen(), on = plain && UI.tab === 'ask' ? k : ''; B.classList.toggle('kidlock', lock); ['parent', ...this.ORDER].forEach(x => B.classList.toggle('md-' + x, on === x && x !== 'personal')); B.classList.toggle('md', !!on && on !== 'personal');
    if (!root) return;
    // The star, voice switch and navigation are the landing screen on every visit.
    // Only an explicit choice in More may open the full task card.
    if (AskPanel.opened && on && !lock && !B.classList.contains('hm-writing') && !Pro.cur && !Mission.active() && AskPanel.draw(root)) return;
    AskPanel.opened = false;
    AskPanel.remove(root);
    if (on === 'personal' && !lock) {
      $('#mdGo',root)?.remove(); $('#mdPill',root)?.remove();
      const more = $('.hm-choices .gtsee',root);
      if (more && more.dataset.act !== 'md-more') {
        more.dataset.act='md-more'; $('span',more).textContent=t('mdMore'); $('.hm-choices',root)._hm=null;
      }
      return;
    }
    let pill = $('#mdPill'); const pk = UI.tab !== 'ask' || !B.classList.contains('hm-front') ? '' : lock ? 'lock' : k === 'parent' ? 'parent' : on ? 'back' : '';
    if (!pk) pill?.remove(); else if (pill?.dataset.k !== pk) { pill?.remove(); root.insertAdjacentHTML('beforeend', `<button type="button" id="mdPill" data-k="${pk}" ${pk === 'lock' ? `aria-label="${h(t('kdHold'))}"` : `data-act="${pk === 'parent' ? 'md-set' : 'md-back'}"`}>${pk === 'lock' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/></svg>' : pk === 'back' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.500-5.400M5 4v4h4"/></svg>' : ''}<span>${h(t({ lock: 'kdP', parent: 'pmT', back: 'mdBack' }[pk]))}</span></button>`); if (pk === 'lock') this.hold($('#mdPill')); }
    let em = $('#mdEm'); if (lock && UI.tab === 'ask' && plain) { if (!em) $('.hm-row', root).insertAdjacentHTML('afterend', `<button type="button" id="mdEm" data-act="open-ecard">${ICON.sos}<span>${h(t('sgEm'))}</span></button>`); } else em?.remove();
    let e2 = $('#mdEm2'); if (lock && !plain) { if (!e2) $('.topbar')?.insertAdjacentHTML('beforeend', `<button type="button" id="mdEm2" data-act="open-ecard" aria-label="${h(t('sgEm'))}">${ICON.sos}<span>${h(t('sgEm'))}</span></button>`); } else e2?.remove();   // in the chat and on a question
    const go = $('#mdGo', root), key = on + [this.kid(), this.name(), this.flags()].join(); if (!on || on === 'personal') { go?.remove(); return; } $('#ftGo', root)?.remove();
    const copy = $('.hm-copy', root), st = State.get(), n = this.name(), me = String(st.user.name || '').trim().split(/\s+/)[0], T = { parent: [me ? t('pmHi', { name: me }) : t('pmHi0'), n ? t('pmHelp', { name: n }) : t('pmHelp0')], big: [window.VoiceFirst?.on() && (n || me) && (n || me).length < 13 ? t('vfNeed', { name: n || me }) : t('mdNeed'), ''], hear: [t('mdNeed'), ''], calm: [t('mdWhat'), ''], reach: [t('mdSay'), t('mdSayS')] }[on], tk = T.join('|'); if (copy.firstElementChild?.dataset.md !== tk) { copy.innerHTML = `<h1 data-md="${h(tk)}" dir="auto">${h(T[0])}</h1>${T[1] ? `<p dir="auto">${h(T[1])}</p>` : ''}`; copy._hm = null; }
    const more = $('.hm-choices .gtsee', root); if (more && more.dataset.act !== 'md-more') { more.dataset.act = 'md-more'; $('span', more).textContent = t(on === 'parent' ? 'pmMore' : 'mdMore'); $('.hm-choices', root)._hm = null; }
    if (go?.dataset.k === key) return; go?.remove(); const b = (act, icon, text, cls = '', d = '') => `<button type="button" class="${cls}" data-act="${act}" ${d}>${icon ? Tiles.icon(icon) : ''}<span dir="auto">${h(text)}</span></button>`, pic = (act, e, icon, text) => `<button type="button" class="mdpic" data-act="${act}">${this.kid() ? Paper.art(e, 104) : Tiles.icon(icon)}<b>${h(text)}</b></button>`, f = this.flags(), box = `<button type="button" class="mdbox" data-act="md-type">${h(t('mdType'))}</button>`;
    const X = { parent: b('md-day1', 'plan', n ? t('pmDay', { name: n }) : t('pmDay0'), 'one') + b('read-letter', 'letters', t('pmLetter')), big: f.includes('hear') ? b('md-type', 'reading', t('mdTypeB'), 'one') + b('ft-start', 'hearing', t('ft_listens'), '', 'data-k="listens"') : b('ft-start', 'sees', t('ft_sees'), '', 'data-k="sees"') + b('ft-start', 'finder', t('ft_find'), '', 'data-k="find"'), hear: box + b('sg-reply', 'signs', t('ft_sign'), 'one', 'data-k="sign"') + b('tp-open', 'trip', t('ft_trip')), calm: pic('md-day', '🌅', 'plan', t('mdDay')) + pic('open-board', '🧑‍🏫', 'speech', t('mdTell')), reach: '' }[on];
    if (X) $('.hm-row', root).insertAdjacentHTML('beforebegin', `<div id="mdGo" data-k="${h(key)}" class="${on}">${X}</div>`);
  },
  /** 3 seconds on "Parent": finger, mouse or keyboard */
  hold(b) {
    let T = 0; const up = () => { clearTimeout(T); T = 0; b.classList.remove('hold'); const s = b.querySelector('span'); if (s) s.textContent = t('kdP'); }, down = e => { if (T || e.type === 'keydown' && ![' ', 'Enter'].includes(e.key)) { if (e.type === 'keydown') e.preventDefault(); return; } e.preventDefault(); b.classList.add('hold'); b.querySelector('span').textContent = t('kdKeep'); buzz(20); T = setTimeout(() => { up(); this.unlock(); }, 3000); };
    b.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(x => b.addEventListener(x, up)); b.addEventListener('keydown', down); b.addEventListener('contextmenu', e => e.preventDefault());
  },
  unlock() { ParentAsk.clear(); const S = this.S(); S.kidLock = false; S.parentMode = true; buzz([40, 60, 40]); this.wear(); UI.go('ask'); UI.toast(t('pmNowOn'), 3500); },
  /* ---------- Parent mode ---------- */
  hideMenu() {
    if (this.S().parentMode || window.Lock?.on) return;
    this.S().kidLock = true; State.save();
    for (let v; (v = Overlays.top());) v.get().close();
    UI.go('ask'); this.fresh();
  },
  async parent(on) {
    ParentAsk.clear();
    const S = this.S(), n = this.name(); S.parentMode = on; S.kidLock = false; this.wear(); buzz(25); if (on) { UI.go('ask'); UI.toast(t('pmNowOn'), 3500); return; }
    const y = await new Promise(r => UI.sheet(n ? t('kdQ', { name: n }) : t('kdQ0'), `<p>${h(t('kdS'))}</p>`, [{ label: t('kdN'), onClick: () => r(false) }, { label: t('kdY'), cls: 'primary', onClick: () => r(true) }])); if (!y || this.S().parentMode) { UI.toast(t('pmNowOff'), 2500); return; } await new Promise(r => setTimeout(r, 290)); this.hideMenu();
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
{ const _f = Fit.front; Fit.front = function () { const x = _f.apply(this, arguments); AskFit.paint(); return x; }; const g = UI.go; UI.go = function (tab) { AskPanel.opened = false; if (AskFit.locked() && tab !== 'ask') { UI.toast(t('kdAsk'), 2500); tab = 'ask'; } const x = g.call(this, tab, ...[...arguments].slice(1)); AskFit.paint(); return x; }; }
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

/* English, typed conversations. Existing choices and the existing communication
   pages stay in charge. A staff phrase is private and is spoken only by a tap. */
const HearingHelp = {
  on() {
    const st = State.get();
    return !!(st?.onboarded && !st.settings.parentMode && L() === 'en' &&
      P2.arr(st.person?.needs).some(x => x === 'hearing' || x === 'deafblind'));
  },
  notify() { if (this.on()) buzz(50); },
  show(text, choices = [], ear = '', phrase = '') {
    OpenQuestion.take(); Himma.leave();
    const m = { role: 'bot', local: true, priv: 1, stay: 1, text, choices, ear, phrase };
    // A staff message may contain health or contact details. It stays in memory.
    if (phrase) Object.defineProperty(m, 'toJSON', { configurable: true, value() { return { role:'bot', local:true, text:'Private message closed.' }; } });
    Chat.push(m); UI.renderAsk(); return true;
  },
  staff(text, note = '') {
    const choices = AskFit.locked() || AskFit.kid() ? ['Show captions','Close'] : ['Say it for me','Show captions','Close'];
    return this.show(text + (note ? '\n' + note : ''), choices, 'staff', text);
  },
  launch(view, hint = '') {
    OpenQuestion.take(); Himma.leave(); this.notify();
    if (view === 'sign') Sign.open();
    else if (view === 'board') Board.open('talk');
    else {
      Fit.open(view);
      if (view === 'sounds' && hint && Fit.isOpen() && Fit.view === view) { Sounds.question = hint; Fit.paint(); }
    }
    return true;
  },
  help() {
    return this.show('How can I help?', ['Please repeat','Please write it down','Show captions','Close'], 'help');
  },
  school() {
    return this.show('What should the school know?', ['Running late','Absent today','Ask for a meeting','Close'], 'school');
  },
  handle(raw, o) {
    if (!this.on() || window.Lock?.on || o && o.type !== 'hearing') return false;
    const s = Does.norm(raw), stage = o?.m?.ear;
    // Let written assistance handle this before parsing a staff message.
    if (!o && Support.has('deafblind') && /^(?:(?:can you|could you|please|himma) )*tell them to write(?: (?:for me|please))*$/.test(s)) return false;
    if (stage) {
      if (OpenQuestion.stop(s) || OpenQuestion.no(s) || s === 'close') return this.show('Closed. Nothing was sent.');
      if (s === 'show captions') return this.launch('listens');
      if (stage === 'staff') {
        if (s === 'say it for me' || OpenQuestion.yes(s)) return this.show(o.m.phrase + '\nTap “Say it for me” to speak.', o.m.choices, stage, o.m.phrase);
      }
      if (stage === 'help') {
        if (s === 'please repeat') return this.staff('Please say that again.');
        if (s === 'please write it down') return this.staff('Please write it down for me.');
      }
      if (stage === 'school') {
        const example = { 'running late': 'Hello, we are running late today.', 'absent today':'Hello, my child will be absent today.', 'ask for a meeting':'Hello, could we arrange a meeting?' }[s];
        if (typeof example === 'string') return this.show(example + '\nDraft only. Nothing was sent.', ['Change message','Close'], 'draft', example);
      }
      if (stage === 'draft' && s === 'change message') return this.school();
      if (stage === 'benefits' && s === 'open benefits') {
        OpenQuestion.take(); Himma.leave(); this.notify(); UI.go('benefits'); return true;
      }
      if (stage === 'interpreter' && s === 'show request') return this.staff('I need a sign language interpreter, please.');
      if (stage === 'sign' && s === 'open hand signs') return this.launch('sign');
      if (stage === 'sign' && s === 'ask someone') return this.staff('Please tell me what this sign means.');
      if (stage === 'card' && s === 'open guide') {
        OpenQuestion.take(); Himma.leave(); this.notify(); Guide.open(Guide.build('card'), 0); return true;
      }
    }
    if (/^(?:please )?(?:did|has|have|was|is|are|can you hear|do you hear|could you hear|was there|were there|who|what|someone|a person|a baby|the baby|my phone|my doorbell)\b/.test(s)) {
      let sound = '';
      if (/\b(?:baby|child|infant)\b/.test(s) && /\b(?:cry|crying|cried|scream|screaming|cries)\b/.test(s)) sound = 'a baby crying';
      else if (/\b(?:door ?bell|knock|knocking|knocked|at (?:my |the |our )?(?:front )?door)\b/.test(s)) sound = 'a knock or doorbell';
      else if (/\b(?:phone|mobile|telephone)\b/.test(s) && /\b(?:ring|ringing|rang|rings|buzz|buzzing|beep)\b/.test(s)) sound = 'a phone ringing';
      else if (/\b(?:sound|noise|beeping|bang|bell)\b/.test(s)) sound = 'a sound';
      if (sound) return this.launch('sounds', 'I cannot tell what happened earlier. Sound alerts can only listen for ' + sound + ' while this page is open.');
    }
    if (/^(?:(?:open|show me|use) )?(?:the )?(?:sound alerts?|sound notifications?)$|^(?:tell|alert|warn|show|notify) me (?:when|if) (?:the |my |a )?(?:doorbell|baby|phone|someone)\b/.test(s)) return this.launch('sounds');
    if (/^(?:(?:please |can you |could you )?(?:show me |write down |tell me )?what (?:did |is |are )?(?:he|she|they|people|the doctor|the nurse|the teacher|the staff) (?:say|saying|said)|(?:show |start |open |turn on )?(?:live )?(?:captions?|subtitles?|himma listens)|listen to (?:him|her|them|the doctor|the nurse))$/.test(s)) return this.launch('listens');
    if (/^(?:please |can you )?(?:talk for me|speak for me|open (?:the )?talk board|i want to say something)$/.test(s)) return this.launch('board');
    if (/\b(?:interpreter|sign language translator)\b/.test(s)) return this.show('I cannot connect you to an interpreter. You can show a request to staff.', ['Show request','Show captions','Close'], 'interpreter');
    if (/^(?:(?:open|start|use|show me) )?(?:hand signs|sign language|my signs)|^teach (?:you|himma) (?:my |a )?sign/.test(s)) return this.launch('sign');
    if (/\b(?:this sign mean|that sign mean|translate (?:this |a |my )?sign|understand (?:this |a |my )?sign)\b/.test(s)) return this.show('I cannot tell from here. I only know a few hand signs.', ['Open hand signs','Ask someone','Close'], 'sign');
    if (/^(?:i (?:do not|dont|cannot|cant) (?:understand|hear)(?: (?:him|her|you|them|that|it))?|i missed that|can you help me understand)$/.test(s)) return this.help();
    if (/^(?:(?:please|can you) )?(?:write|draft|prepare) (?:a )?(?:message|note) (?:to|for) (?:my |the )?school$/.test(s)) return this.school();
    if (/\bhearing aids?\b/.test(s) && /\b(?:benefits?|support|help|discounts?|free|cost|fees?)\b/.test(s)) return this.show('I cannot confirm what is covered. Check the official benefit details.', ['Open benefits','Close'], 'benefits');
    if (/^how (?:do|can) i (?:get|apply for) (?:my |the |a )?(?:pod|people of determination) card$/.test(s)) return this.show('Shall I open the PoD card application guide?', ['Open guide','Close'], 'card');
    if (/^i have (?:an? |my )?appointment\b/.test(s)) return PeoplePlan.start('Remind me about ' + s.replace(/^i have (?:an? |my )?/, ''), false);
    if (/^(?:turn off your voice|voice off|please be quiet|mute your voice|stop talking)$/.test(s)) {
      State.get().settings.quiet = true; State.save(); Speech.stop(); return this.show('My voice is off. I will write my answers.');
    }
    if (/^ask (?:him|her|them|(?:the )?(?:nurse|doctor|staff)) how long (?:i (?:must|have to|need to) wait|is the wait)$/.test(s)) return this.staff('How long do I need to wait?');
    const line = /^(?:please )?(?:tell (?:the |my )?(?:doctor|nurse|teacher|receptionist|staff|driver|cashier|lady|man|him|her|them)(?: that)?|say)\s+(.+?)\s*$/i.exec(raw);
    if (line) {
      const words = line[1].replace(/\s+to (?:the |my )?(?:doctor|nurse|teacher|receptionist|staff|driver|cashier|lady|man|him|her|them)$/i,'');
      if (words.length > 300) return this.show('Please use a shorter message.');
      return this.staff(words.charAt(0).toUpperCase() + words.slice(1));
    }
    return false;
  },
};
/* The draft and target must still be the newest response when the person taps. */
{ const choose = Act.choice;
  Act.choice = function (el) {
    const m = State.get().chat.at(-1);
    if (HearingHelp.on() && m?.ear === 'staff' && el.dataset.text === 'Say it for me') {
      if (!el.isConnected || window.Lock?.on || AskFit.locked() || AskFit.kid() || !m.phrase || el.closest('.msg') !== $$('#chat .msg.bot').at(-1)) return;
      buzz(30); Speech.speak(m.phrase, null, m, true); return;
    }
    return choose.apply(this, arguments);
  };
}
{ const push = Chat.push; Chat.push = function (m) {
    const result = push.apply(this, arguments);
    if (m?.role === 'bot' && !m.safety) HearingHelp.notify();
    return result;
  };
  const paint = AskFit.paint; AskFit.paint = function () {
    document.body.classList.toggle('ear-replies', HearingHelp.on());
    return paint.apply(this, arguments);
  };
  const original = Cap.html; Cap.html = function () {
    const x = original.apply(this, arguments);
    return HearingHelp.on() ? x.replace('<div class="flbar">','<p class="ftn">I cannot hear past words. Live captions show new speech.</p><div class="flbar">') : x;
  };
  const speak = Speech.nice; Speech.nice = function (text, done, tapped, reply) {
    if (!HearingHelp.on()) {
      // A locked child screen must never select a recorded or live voice.
      if (AskFit.locked() || reply?.forParent && reply.priv) return Speech.speak(text, done, reply, true);
      return speak.apply(this, arguments);
    }
    if (tapped && Cap.on === false && Fit.isOpen() && Fit.view === 'listens' && !AskFit.locked() && !AskFit.kid()) return Speech.speak(text, done, reply, true);
    if (typeof done === 'function') done();
  };
  // Keep explicit 'say it to staff' actions available. The old automatic
  // Lost greeting, due reminders and microphone tones must stay silent.
  const lost = Lost.say; Lost.say = function (text, auto) {
    if (auto && HearingHelp.on()) { HearingHelp.notify(); return; }
    return lost.apply(this, arguments);
  };
  const due = Pro.speakUp; Pro.speakUp = function () {
    if (HearingHelp.on()) { HearingHelp.notify(); return; }
    return due.apply(this, arguments);
  };
  const play = Cue.play; Cue.play = function () {
    if (HearingHelp.on()) { HearingHelp.notify(); return; }
    return play.apply(this, arguments);
  };
  const yes = Act['sg-yes']; Act['sg-yes'] = function () {
    if (!HearingHelp.on()) return yes.apply(this, arguments);
    if (!Sign.res || Sign.res.items.some(x=>x.unsure || x.ask) || AskFit.locked() || AskFit.kid()) return;
    Sign.res.said = true; Sign.draw(); Speech.speak(Sign.sentence(), null, null, true);
  };
}

/* English answers on Ask. Only the latest bot question owns the next reply.
   A profile can give an answer, or pass back to the shared task handlers. */
const Support = {
  keys() {
    const a = State.get();
    if (!a?.onboarded || L() !== 'en' || window.Lock?.on) return [];
    if (a.settings.parentMode && !a.settings.kidLock) return ['parent'];
    const needs = P2.arr(a.person.needs);
    // Respect the choice about adapting Ask when combining profiles.
    return needs.length === 1 || a.settings.askFit ? needs : [];
  },
  has(k) { return this.keys().includes(k); },
  silent() { return this.has('autism') || HearingHelp.on(); },
  readOn() { return this.has('reading') && !Quiet.on && !this.silent() && !AskFit.kid() && !AskFit.locked(); },
  reply(text, choices = [], stage = '', data = null) {
    const c = this.context;
    OpenQuestion.take(); Himma.leave(); Feel.off();
    const m = { role: 'bot', local: true, priv: 1, stay: 1, text, choices: [...choices] };
    if (c.key === 'parent') m.deviceOnly = true;
    if (stage) m.support = { profile: c.key, stage, data };
    // Personal drafts, spoken phrases and temporary questions are never
    // reactivated after a reload or included in the conversation sent online.
    Object.defineProperty(m, 'toJSON', { value: () => ({ role: 'bot', local: true, text: 'Conversation closed.' }) });
    Chat.push(m); UI.renderAsk();
    if (c.voice && !window.Hands?.on && !Quiet.on && !this.silent() && !c.phrase) Chat.saySoon(m);
    return true;
  },
  speak(value) {
    const text = String(value || '').trim();
    if (!text || text.length > 400) return this.reply('Please give me a short phrase.');
    this.context.phrase = true;
    this.reply(text);
    const m = OpenQuestion.last();
    m.phrase = text;
    if (!this.silent() && !AskFit.locked() && !AskFit.kid() && !FS.isOpen() && !document.hidden) {
      Speech.stop(); Speech.speak(text, null, m, true);
    }
    return true;
  },
  begin(words) { return this.context.run(words); },
  handle(raw, s, o, voice, run) {
    if (o && o.type !== 'support' || Heard.now?.ask) return false;
    const all = ParentAsk.closing(o?.m) ? ['parent'] : this.keys();
    if (!all.length) return false;
    const prev = this.context;
    const order = o ? [o.key.profile] : ['parent','speech','autism','intellectual','mobility','adhd','emotional','chronic','reading','deafblind'];
    try {
      for (const key of order) {
        if (!all.includes(key)) continue;
        this.context = { key, voice, run };
        let result;
        if (key === 'parent') result = ParentAsk.handle(raw, s, o);
        else if (['autism','intellectual'].includes(key)) result = CalmProfiles.handle(key, raw, s, o, voice);
        else if (['speech','mobility'].includes(key)) result = AccessProfiles.handle(key, raw, s, o, voice);
        else if (['adhd','chronic','emotional'].includes(key)) result = WellProfiles.handle(key, raw, s, o, voice);
        else result = TextProfiles.handle(key, raw, s, o, voice);
        if (result) return result;
      }
      return false;
    } finally { this.context = prev; }
  },
  // The returned text never goes to the online voice. Respect Quiet and
  // skip stale replies if a new request has taken their place.
  read(m, result) {
    if (!this.readOn() || !m || m !== OpenQuestion.last() || m.role !== 'bot' || m.phrase || window.Hands?.on ||
        FS.isOpen() || document.hidden || UI.tab !== 'ask' || Lost.isOpen()) return;
    const q = m.asks?.find(a => !a.done);
    const body = m.local ? Msg.speech(m) : Chat.words(m);
    // Simple call cards already contain the exact approval question.
    const text = result?.himma || (q?.text && !body.includes(q.text) ? [body, q.text].filter(Boolean).join(' ') : body);
    if (text) Speech.speak(text, null, m, true);
  },
  symbol(value) {
    const s = Does.norm(value);
    return /mom|dad|friend|family|person|someone/.test(s) ? 'people' :
      /school|learn/.test(s) ? 'school' : /home/.test(s) ? 'home' :
      /doctor|hospital|hurt|ambulance/.test(s) ? 'medical' :
      /day|time|today|next|plan/.test(s) ? 'plan' :
      /help|stop|danger/.test(s) ? 'helpme' : /write|letter|word/.test(s) ? 'letters' : 'board';
  }
};

{ const push = Chat.push;
  Chat.push = function (m) {
    if (m?.role === 'bot' && Support.has('intellectual') && m.choices?.length > 2) m.choices = m.choices.slice(0, 2);
    return push.apply(this, arguments);
  };
  const html = Chat.html;
  Chat.html = function (m) {
    let out = html.apply(this, arguments);
    if (m?.role !== 'bot' || !(Support.has('intellectual') || Support.has('reading'))) return out;
    const pic = x => Tiles.icon(Support.symbol(x), 'simple-picture');
    out = out.replace(/(<span id="reply-\d+"[^>]*>)/, v => v + pic(m.text || m.q || ''));
    return out.replace(/(<button class="choice [^>]*>)([^<]+)(<\/button>)/g, (_, a, t, b) => a + pic(t) + t + b);
  };
  const paint = AskFit.paint;
  AskFit.paint = function () {
    const value = paint.apply(this, arguments);
    for (const k of ['autism','mobility','reading','deafblind','intellectual']) document.body.classList.toggle('support-' + k, Support.has(k));
    return value;
  };
}

// Do not play an unsolicited voice or microphone tone on a calm Ask page.
// A deliberately requested adult device phrase is handled separately above.
{
  const nice = Speech.nice, speak = Speech.speak, cue = Cue.play, chime = Pro.chime;
  const calm = () => Support.has('autism') && UI.tab === 'ask';
  Quiet.silentProfile = () => {
    if (HearingHelp.on()) return 'hearing';
    if (Support.has('autism') && (AskFit.locked() || AskFit.kid() && AskFit.S().askFit)) return 'calm-child';
    return '';
  };
  Speech.nice = function (text, done, tapped, reply) {
    // A microphone answer with Voice on is requested speech. Silently calling
    // done() here sent the microphone straight back into Listening.
    const answering = !tapped && !Quiet.on && UI.tab === 'ask' && !document.hidden &&
      !AskFit.locked() && !window.Lock?.on && !Mic.active && !Fit.isOpen() &&
      (window.Hands ? Hands.on && Wait.call && typeof done === 'function' :
        Talk.on || reply?.role === 'bot' || $('#hmAgent.hm-replying, #hmAgent.hm-prompt, #hmAgent.hm-task'));
    const requested = answering || tapped && !AskFit.locked() && (!HearingHelp.on() || !Quiet.on);
    if (UI.tab === 'ask' && !Flow.on && !Flow.busy && !Mic.active && !Fit.isOpen() &&
        (requested || !Quiet.on && !calm() && !HearingHelp.on())) {
      if (Recorded.ask(text, done, reply)) return;
      if (Natural.childAllowed() && Natural.publicReply(text, reply))
        return Natural.childReply(text, done, reply);
    }
    if (answering && (calm() || HearingHelp.on())) {
      if (!AskFit.kid() && !HearingHelp.on()) return nice.apply(this, arguments);
      // Remaining private or unapproved replies stay on the device.
      const plain = Natural.plain;
      Natural.plain = true;
      try { return speak.call(this, text, done, reply, true); }
      finally { Natural.plain = plain; }
    }
    if (calm() && (!tapped || AskFit.kid() || AskFit.locked())) { if (typeof done === 'function') done(); return; }
    return nice.apply(this, arguments);
  };
  Speech.speak = function (text, done, reply) {
    // Only the parent's explicit, local handoff question may finish after
    // switching modes. Never speak it once the child menu is active.
    if (!Quiet.on && reply?.deviceOnly && ParentAsk.closing(OpenQuestion.last()))
      return speak.apply(this, arguments);
    if (calm() && (AskFit.kid() || AskFit.locked())) { if (typeof done === 'function') done(); return; }
    return speak.apply(this, arguments);
  };
  Cue.play = function () { if (!calm()) return cue.apply(this, arguments); };
  Pro.chime = function () { if (!Support.silent()) return chime.apply(this, arguments); };
}

/* Reading and writing support stays local. Only read the text that was
   supplied, never pretend to have opened someone's inbox or camera. */
const TextProfiles = {
  phrase(value) {
    const words = String(value || '').trim();
    if (!words || words.length > 320) return Support.reply('Please give me one short sentence.', ['Stop'], 'read');
    if (phoneSpots(words, true).length || Meds.has(words) || /\b(?:password|pin code|passport|card number|bank account)\b/i.test(words))
      return Support.reply('Keep those details private. I did not read them out.');
    return Support.reply(words);
  },
  next() {
    const item = Sched.on(todayKey()).find(o => !o.status && !Sched.isMissed(o));
    if (!item) return Support.reply('I cannot find another reminder for today.');
    return Support.reply('Next — ' + (item.r.kind === 'medicine' || Meds.has(item.r.title) ? 'Medicine reminder' : P2.str(item.r.title,55)) + ' at ' + fmtTime(item.time) + '.');
  },
  handle(key, raw, s, o) {
    const reply = (...a) => Support.reply(...a);
    const stage = o?.key?.stage;
    const x = s.replace(/^(?:(?:can you|could you|please|himma) )+/, '').replace(/(?: (?:for me|please))+$/, '');
    const first = /^(?:the )?(?:first|one|1)(?: one)?$/.test(x);
    if (o && OpenQuestion.no(x)) return reply('Okay, I stopped.');
    if (stage === 'readHelp') {
      if (first || /^(?:a word|word|meaning)$/.test(x)) return reply('Which word?', ['Stop'], 'meaning');
      if (/^(?:the second one|some text|text|a sentence)$/.test(x)) return reply('Give me one short sentence to read.', ['Stop'], 'read');
    }
    if (stage === 'read' || stage === 'write') {
      if (/^(?:i dont know|i do not know|i forgot)$/.test(x)) return reply('One word is enough. What word?', ['Stop'], stage);
      return this.phrase(raw);
    }
    if (stage === 'meaning' && /^[a-z]+$/.test(x)) return this.meaning(x);
    if (stage === 'spell' && /^[a-z]+$/i.test(x)) return this.spell(x);
    if (stage === 'writtenHelp') {
      if (first || x === 'write' || x === 'please write') return reply('Please write it down for me.');
      if (/^(?:big letters|the second one)$/.test(x)) return reply('Please use big letters.');
    }
    if (/^(?:what is next|whats next|what do i have next|what is my next (?:task|reminder|appointment)|read my next reminder|what should i do next|what is next today)$/.test(x)) return this.next();
    if (/^(?:read|check|open|show me|tell me) (?:my |the |my latest )?(?:whatsapp(?: messages?)?|emails?|inbox|texts?|messages?|mail|text messages?)(?: out loud)?$/.test(x))
      return reply('I cannot read your inbox. You can share a short line here.', ['Give a line', 'Stop'], 'line');
    if (stage === 'line' && (first || x === 'give a line' || OpenQuestion.yes(x))) return reply('What line should I read?', ['Stop'], 'read');
    if (key === 'deafblind') {
      if (/^(?:i (?:need|want) (?:text|big letters|large letters|help reading)|write (?:it|that) down|help me communicate|i cannot see the words|i need written help|tell them to write)$/.test(x))
        return reply('What should I show?', ['Please write','Big letters'], 'writtenHelp');
      if (/^(?:is your voice off|are you quiet|use text only|no sound|no voice|type only|do not speak)$/.test(x)) {
        State.get().settings.quiet = true; State.save(); Speech.stop();
        return reply('My voice is off. I will use text.');
      }
      if (/^(?:are (?:the )?letters big|is high contrast on|what are my display settings|is (?:my )?text large)$/.test(x)) {
        const st = State.get().settings;
        return reply('Large text is ' + (st.textSize >= 2 ? 'on' : 'off') + '. High contrast is ' + (st.contrast === 'high' ? 'on' : 'off') + '.');
      }
      return false;
    }
    if (/^(?:help me (?:read|understand|with reading)|i (?:cannot|cant|struggle to) read(?: this)?|i (?:dont|do not) understand|make it easier|say it easier|use easy words|help with reading|easy words)$/.test(x))
      return reply('Would you like help with a word or some text?', ['A word','Some text'], 'readHelp');
    if (/^(?:read(?: this| it| that| this text| the text| my text| a sentence| a line)?(?: aloud| out loud| to me)?|help me read this)$/.test(x))
      return reply('Give me one short sentence to read.', ['Stop'], 'read');
    if (/^(?:help me write|write|take dictation|i (?:cant|cannot) write|write it down|write this down|help me spell a sentence|(?:i need )?help (?:me )?with writing)(?: a sentence| a short note| something| a note)?$/.test(x))
      return reply('What words should I write?', ['Stop'], 'write');
    if (/^(?:what does this (?:word )?mean|explain a word|what is this word|what is the meaning of this word)$/.test(x)) return reply('Which word?', ['Stop'], 'meaning');
    const meaning = /^(?:what does (?:the word )?([a-z]+) mean|what is (?:the )?meaning of ([a-z]+)|explain (?:the word )?([a-z]+))$/.exec(x);
    if (meaning) return this.meaning(meaning[1] || meaning[2] || meaning[3]);
    const spell = /^(?:spell|how (?:do i|do you|to) spell|help me spell)(?: (?:the word )?([a-z]+))?$/.exec(x);
    if (spell) return spell[1] ? this.spell(spell[1]) : reply('Which word should I spell?', ['Stop'], 'spell');
    const line = /^(?:(?:please|can you|could you|himma)\s+)*(?:read(?: this| out loud| aloud)?|write(?: this)? down)\s*[:—-]\s*(.+)$/i.exec(raw);
    if (line) return this.phrase(line[1]);
    if (/^(?:what did you say|read it again|say that again|repeat that|repeat|read that again)$/.test(x)) {
      const last = OpenQuestion.last();
      if (last?.role === 'bot' && last.text && !last.safety) return this.phrase(last.text);
      return reply('What should I read?', ['Stop'], 'read');
    }
    return false;
  },
  spell(x) { return x.length <= 24 ? Support.reply(x.toUpperCase().split('').join('. ') + '.') : Support.reply('Please give me a shorter word.', ['Stop'], 'spell'); },
  meaning(x) {
    return Object.hasOwn(CalmProfiles.words, x) ? Support.reply(CalmProfiles.words[x]) : Support.reply('I do not know that word. Please check with someone you trust.');
  }
};

/* Short answers in Ask. Keep only the name and index of a routine in the
   open question. A step never marks a reminder or changes the person's day. */
const CalmProfiles = {
  steps: {
    hands: ['Wet your hands.', 'Put soap on your hands.', 'Rub your hands together.', 'Rinse your hands.', 'Dry your hands.'],
    teeth: ['Get your toothbrush.', 'Put toothpaste on the brush.', 'Brush your teeth.', 'Put your brush away.'],
    sandwich: ['Wash your hands.', 'Get two slices of bread.', 'Choose a filling you can eat.', 'Put the filling between the slices.'],
    bread: ['Find the bread in the shop.', 'Check the price.', 'Ask the person at the till for help.'],
    bag: ['Get your bag.', 'Check your list with someone you trust.', 'Put the things on the list in your bag.'],
    shoes: ['Get your shoes.', 'Put on one shoe.', 'Put on the other shoe.'],
  },
  words: {
    appointment: 'A time to meet someone.',
    reminder: 'A message that helps you remember.',
    clinic: 'A place where you can see a doctor or nurse.',
    pharmacy: 'A place where a pharmacist helps you with medicines.',
    dentist: 'A person who looks after teeth.',
    therapy: 'Time with someone who helps you practise a skill or feel better.',
    queue: 'A line of people waiting for a turn.',
    receipt: 'A note that shows what you paid for.',
    address: 'The place where someone lives or works.',
    entrance: 'The way in.',
    exit: 'The way out.',
    tomorrow: 'The day after today.',
    yesterday: 'The day before today.',
    cancel: 'To stop a plan from happening.',
    break: 'Time to rest.'
  },
  step(task, i, easy) {
    const list = this.steps[task], line = list[i];
    if (!line) return Support.reply('That was the last step.');
    const label = easy ? ['First', 'Next', 'Then'][Math.min(i, 2)] : 'Now';
    const next = i + 1 < list.length ? 'Next step' : 'Finish';
    return Support.reply(label + ' — ' + line, [next, 'Stop'], 'dailyStep', { task, i });
  },
  meaning(word) {
    const text = Object.hasOwn(this.words, word) && this.words[word];
    if (text) return Support.reply(text);
    return Support.reply('I do not know that word. Can someone you trust explain it?', ['Ask for help', 'Stop'], 'wordHelp');
  },
  plan(easy) {
    const items = Sched.on(todayKey()).filter(o => !o.status && !Sched.isMissed(o));
    if (!items.length) return Support.reply('I cannot find another item in your plan today.');
    const item = o => (o.r.kind === 'medicine' || Meds.has(o.r.title) ? 'Medicine reminder' : P2.str(o.r.title, 55)) + ' at ' + fmtTime(o.time);
    const now = toMin(items[0].time) <= nowMin();
    const first = (now ? 'Now' : 'Next') + ' — ' + item(items[0]) + '.';
    return Support.reply(easy || !items[1] ? first : first + (now ? ' Next' : ' Then') + ' — ' + item(items[1]) + '.');
  },
  school(s) {
    const today = Sched.on(todayKey()).filter(o => o.status !== 'skipped');
    if (/^(?:is (?:today|it) (?:a )?school day|do i have school today)$/.test(s)) {
      const school = today.find(o => /^(?:school|school day|go to school)$/i.test(o.r.title.trim()));
      return Support.reply(school ? 'School is in your plan today at ' + fmtTime(school.time) + '.' : 'I do not see school in your plan today. Ask your teacher to check.');
    }
    const lunch = /^(?:how (?:many minutes|long) (?:until|till|to)|when is|what time is) (?:my )?lunch(?: time)?(?: today)?$/.test(s);
    if (!lunch && !/^(?:(?:when|what time) (?:is school (?:over|finished|done)|does school (?:end|finish))|when can i leave school)(?: today)?$/.test(s)) return false;
    const title = lunch ? /^(?:my )?lunch(?: time| break)?$/i : /^(?:end of school|school (?:ends|finishes|pick ?up)|leave school|pick ?up from school)$/i;
    const label = lunch ? 'lunch' : 'the end of school';
    const r = today.find(x => !x.status && title.test(x.r.title.trim()) && toMin(x.time) >= nowMin());
    if (!r) return Support.reply('I do not have a time for ' + label + ' in your plan today. Ask a trusted adult to check.');
    if (lunch && /^how/.test(s)) {
      const n = toMin(r.time) - nowMin();
      return Support.reply(n ? 'Lunch is in ' + n + (n === 1 ? ' minute.' : ' minutes.') : 'Lunch is in your plan now.');
    }
    return Support.reply('Your plan shows ' + label + ' at ' + fmtTime(r.time) + '.');
  },
  handle(key, raw, s, o, voice) {
    if (key !== 'autism' && key !== 'intellectual') return false;
    const easy = key === 'intellectual', say = (...a) => Support.reply(...a);
    const x = s.replace(/^(?:please |himma )+|(?: please| for me)+$/g, '');
    const { stage, data } = o?.key || {};
    const first = /^(?:the )?(?:one|first|1)(?: one)?$/.test(x);
    const unsure = /^(?:i )?(?:do not know|dont know|dont understand|do not understand|forgot|forget|am not sure|not sure|cant remember|cannot remember)$/.test(x);
    const easier = /^(?:(?:say|make|explain) (?:it |that |this )?(?:easier|simpler|more simply|simply)|easy words|i need easy words)$/.test(x);
    if (stage && (OpenQuestion.no(x) || OpenQuestion.stop(x) || /^(?:the )?(?:two|second|2)(?: one)?$/.test(x) && o.m?.choices?.[1] === 'Stop')) return say('Okay. I stopped.');
    if (/^(?:i (?:need|want|would like) (?:a |to )?|can i (?:have |take )?(?:a )?|take a )?(?:break|rest|pause|quiet time)(?: now)?$/.test(x))
      return say('Take a break now. I will wait.');
    if (stage === 'dailyStep') {
      if (first || OpenQuestion.yes(x) || /^(?:next|next step|done|i did it|i am done|continue|finish|then what|what next|what is next)$/.test(x)) return this.step(data.task, data.i + 1, easy);
      if (unsure || easier || /^(?:again|help|help me)$/.test(x)) return this.step(data.task, data.i, easy);
    }
    if (stage === 'showHelp') {
      if (x === 'show it' || first || OpenQuestion.yes(x)) return say(data);
      if (/^(?:call (?:someone|family|my family)|the second one)$/.test(x)) return Support.begin('Call someone');
    }
    if (stage === 'quietHelp') {
      if (first || x === 'quiet place') return say('Ask someone you trust for a quiet place.');
      if (/^(?:tell someone|show it|the second one)$/.test(x)) return say('Please help me find a quiet place.');
    }
    if (stage === 'smallHelp') {
      if (x === 'my plan' || first) return this.plan(easy);
      if (/^(?:a word|word|the second one)$/.test(x)) return say('What word do you need help with?', ['Stop'], 'word');
    }
    if (stage === 'helpChoice') {
      if (x === 'my family' || x === 'call family' || first) return Support.begin('Call someone');
      if (x === 'the second one') return Support.begin('I am lost');
    }
    if (stage === 'wordHelp' && (first || x === 'ask for help' || OpenQuestion.yes(x))) return say('Please tell me what this word means.');
    if (stage === 'word' && /^(?:the word )?[a-z]+$/.test(x) && !OpenQuestion.yes(x)) return this.meaning(x.replace(/^the word /, ''));
    if (stage === 'dayChoice') {
      if (first || x === 'my plan') return this.plan(easy);
      if (/^(?:ask someone|the second one)$/.test(x)) return say('Please tell me what happens next.');
    }
    if (stage && /^(?:call|message|tell|remind|show|send|open|move|cancel)\b/.test(x)) return false;
    if (/^(?:what(?:s| is) (?:happening )?(?:now|next)|what (?:do|should) i do (?:now|next)|what comes next|whats my next step|(?:show me )?my (?:day|plan)(?: today)?|what is (?:on )?my plan today|what happens (?:now|next))$/.test(x)) return this.plan(easy);
    if (this.school(x)) return true;
    if (/^(?:why (?:did|has) (?:the |my )?(?:time|plan|schedule) change(?:d)?|why is (?:it|my day|today) different|i want (?:it )?the same as yesterday|can we do the same as yesterday|what changed)$/.test(x)) {
      const why = /yesterday/.test(x) ? 'I cannot promise today will be the same.' : 'I do not know why it changed.';
      return say(why + ' What would help?', ['My plan', 'Ask someone'], 'dayChoice');
    }
    if (/^(?:i (?:want|need|miss)|where is) (?:my )?(?:mom|mum|mummy|mommy|mother)$/.test(x)) {
      if (x.startsWith('where')) return say('I do not know where she is. You can ask someone you trust.');
      return Support.begin('Call Mom');
    }
    if (/^(?:i (?:dont|do not) like (?:it|this|that)|i want this to stop|i need space|leave me alone)$/.test(x)) return say('Okay. We can stop now.');
    if (/^(?:it is |its |this is |the (?:room|music|noise) is |the lights are |there is )?(?:too (?:noisy|loud|bright|much|busy|crowded)|so loud|too much noise|too many people|too many sounds|i feel overwhelmed)$/.test(x)) {
      const line = /bright/.test(x) ? 'The light feels too bright.' : /loud|noise|sounds|noisy/.test(x) ? 'Loud sounds can feel too strong.' : 'You can pause now.';
      return say(line + ' What would help?', ['Quiet place', 'Tell someone'], 'quietHelp');
    }
    if (/^(?:i (?:cannot|cant|can not) sleep|i had a bad dream|i am afraid of the dark|im afraid of the dark)$/.test(x)) return say('You can tell someone you trust. Would you like to show them?', ['Show it','Stop'], 'showHelp', /dream/.test(x) ? 'I had a bad dream. Please stay with me.' : /dark/.test(x) ? 'The dark scares me. Please stay with me.' : 'I cannot sleep. Please stay with me.');
    if (/^(?:im|i am|we are) (?:going to|visiting|seeing) (?:the |a |my )?(?:dentist|doctor|clinic)(?: today| tomorrow)?$/.test(x)) return say('Now, ask who will go with you. Next, ask what will happen at the visit.');
    if (/^(?:i need help|help me|help|can you help me)$/.test(x)) return say('What help do you need?', ['My family', 'I am lost'], 'helpChoice');
    const task = /^(?:(?:can you )?help me (?:to )?|how (?:do|can|should) i |i (?:want|need) to |show me how to )?(brush(?:ing)? (?:my |the )?teeth|wash(?:ing)? (?:my |the )?hands|make (?:a |my )?sandwich|buy (?:some |a loaf of )?bread|pack (?:a |my |the )?bag|put on (?:my )?shoes)$/.exec(x);
    if (task) return this.step(task[1].split(' ').pop(), 0, easy);
    if (unsure || easier) return say('That is okay. Do you need help with your plan or a word?', ['My plan','A word'], 'smallHelp');
    if (/^(?:what (?:is|does) (?:this|that) word(?: mean)?|what does (?:it|this|that) mean|help me read (?:this |a )?word|explain (?:this|that) word)$/.test(x)) return say('What word do you need help with?', ['Stop'], 'word');
    const word = /^(?:what does (?:the word )?([a-z]+) mean|what is (?:a|an) ([a-z]+)|explain the word ([a-z]+))$/.exec(x);
    if (word && (easy || Object.hasOwn(this.words, word[1] || word[2] || word[3]))) return this.meaning(word[1] || word[2] || word[3]);
    if (/^(?:who is|whos|what is the name of|whats the name of) my (?:doctor|dentist|teacher|therapist)$/.test(x)) {
      const role = x.split(' ').pop(), contacts = P2.arr(State.get().contacts).filter(c => Does.norm(c.relation || '') === role && c.name);
      return say(contacts.length === 1 ? 'Your saved ' + role + ' is ' + P2.str(contacts[0].name, 40) + '.' : 'I am not sure who your ' + role + ' is. Ask someone you trust.');
    }
    return false;
  }
};

/* Existing local actions expressed without a gesture. Keep an unanswered offer
   on the current reply. A new name or a correction is never treated as yes. */
const AccessProfiles = {
  handle(key, raw, s, o, voice) {
    if (key === 'speech') return this.phrase(raw, s, o);
    if (key !== 'mobility') return false;
    const reply = (...args) => Support.reply(...args);
    const ask = (text, stage, data) => reply(text, ['Yes', 'No'], stage, data);
    const family = () => Support.begin('Call someone');
    const x = s.replace(/^(?:(?:please|can you|could you|would you|himma) )+/, '').replace(/(?: (?:please|for me))+$/, '');
    if (o) {
      const { stage, data } = o.key;
      if (OpenQuestion.no(s)) return reply('Okay. I did nothing.');
      const yes = OpenQuestion.yes(s);
      if (stage === 'mob-call' && (yes || x === 'call someone')) return family();
      if (stage === 'mob-call' && !/^(?:call|phone|ring) /.test(x) && Call.find(x).list.length)
        return Support.begin('Call ' + raw);
      if (stage === 'mob-app' && (yes || x === 'open ' + data || x === 'open maps' && data === 'google maps')) {
        const name = { 'google maps': 'Google Maps', whatsapp: 'WhatsApp', careem: 'Careem', uber: 'Uber' }[data];
        if (!name) return reply('I cannot open this app.');
        // No recipient, greeting or draft when the person only asks to open WhatsApp.
        return VoiceHelp.open(data === 'whatsapp' ? 'https://wa.me/' : Every.view({ ev: 'app', x: data }).b?.[0]?.u, name, voice);
      }
      if (stage === 'mob-near' && (yes || /^(?:open )?(?:google )?maps$/.test(x)))
        return VoiceHelp.open(Help.near(data), 'Maps', voice);
      if (stage === 'mob-park' && yes) {
        // Reuse the existing nearby search, including its permission and error handling.
        return Support.begin(data);
      }
      if (stage === 'mob-permit' && (yes || x === 'open guide')) {
        const guide = Guide.build('parking');
        if (!guide) return reply('I could not open the guide. No permit was renewed.');
        reply('Opening the parking permit guide. Nothing was submitted.');
        Guide.open(guide, 0); return true;
      }
      if (stage === 'mob-offers' && (yes || x === 'open offers')) {
        reply('Opening the offers list. Please check each offer with the provider.');
        Act['go-offers'](); return true;
      }
      if (stage === 'mob-undo' && yes) {
        const st = State.get(), u = this.lastEdit();
        if (!u || !sameJSON(data, { id: u.id, ops: u.ops }) || AskFit.locked()) return reply('The plan changed. I did not undo anything.');
        const before = Actions.snap(), kept = Undo.revert(u.ops);
        delete st.undo; State.save(); Notify.schedule();
        return reply(before === Actions.snap() ? 'Nothing changed. I kept later edits.' : Undo.said(kept, 'undone'));
      }
      return false;
    }
    if (/^(?:undo(?: (?:that|it|the last change|my last change))?|change it back)$/.test(x)) {
      const u = this.lastEdit();
      if (!u || AskFit.locked() || !this.latestReceipt(u)) return reply('I have no recent plan change I can undo.');
      const op = u.ops[0], item = State.get().reminders.find(r => r.id === String(op.id).split('|')[0]);
      const action = { reminders: 'adding', status: 'the status change to', moves: 'moving' }[op.k];
      return ask('Undo ' + action + ' ' + item.title + '?', 'mob-undo', JSON.parse(JSON.stringify({ id: u.id, ops: u.ops })));
    }
    if (/\bparking (?:permit|pass|badge)\b/.test(x) && /\b(?:renew|renewal|apply|get|replace|expired|expires|extend|need|how)\b/.test(x))
      return ask('I cannot submit or renew a permit. Shall I open the parking permit guide?', 'mob-permit');
    if (/\bparking\b/.test(x) && /\b(?:near me|nearby|around me|closest|nearest|here)\b/.test(x)) {
      const q = Park.asks(raw);
      if (q && !q.near) return ask('May I use your location to search for nearby accessible parking?', 'mob-park', raw);
    }
    if (/\b(?:taxi|cab|ride|transport)\b/.test(x) && /\b(?:wheel ?chair|accessible|adapted|pod|disabled)\b/.test(x) && !/^(?:tell|text|message|remind)\b/.test(x))
      return ask('I cannot book an accessible taxi or confirm space for a wheelchair. Shall I help you call someone?', 'mob-call');
    if (/\b(?:lift|elevator|wheel ?chair|scooter|walker|ramp|accessible entrance|door|escalator)\b/.test(x) && /\b(?:broken|blocked|doesnt work|isnt working|not working|out of order|closed|stuck|has stopped working|is damaged)\b/.test(x) && !/^(?:tell|text|message|remind)\b/.test(x))
      return ask('Ask a person nearby or a staff member for help. Shall I help you call someone?', 'mob-call');
    if (/^(?:(?:is|are|do|does|has|can|will|which|what|where|check|tell me|how) )/.test(x) &&
        /\b(?:ramp|ramps|step free|wheel ?chair (?:access|accessible|friendly)|lift|elevator|accessible|barrier free)\b/.test(x) &&
        !/\b(?:toilets?|restrooms?|bathrooms?|parking)\b/.test(x))
      return ask('I cannot confirm access there. Shall I help you call someone to check?', 'mob-call');
    if (/^(?:what|which|where|how|do|can|show|find|are|any|open|i want|i need)\b.*\b(?:discounts?|offers?|special prices?)\b/.test(x))
      return ask('I cannot confirm which discounts you qualify for. Shall I open the offers list?', 'mob-offers');
    const d = Every.hear(raw);
    if (d?.k === 'app') {
      const id = ['maps','the map'].includes(d.x) ? 'google maps' : d.x;
      const name = { 'google maps': 'Google Maps', whatsapp: 'WhatsApp', uber: 'Uber', careem: 'Careem' }[id];
      if (name) return ask('Shall I open ' + name + '?', 'mob-app', id);
    }
    const toilet = /\b(?:toilet|restroom|bathroom)s?\b/.test(x) && /\b(?:nearest|closest|accessible|near me|nearby|wheel ?chair)\b/.test(x) && !/^(?:tell|message|text|remind)\b/.test(x);
    if (toilet || d?.k === 'near') {
      const term = toilet ? 'accessible toilet' : d.g;
      if (term) return ask('I cannot confirm access. Shall I search Maps for ' + term + ' near you?', 'mob-near', term);
    }
    return false;
  },
  latestReceipt(u) {
    const chat = State.get().chat;
    if (chat.at(-1)?.undoId === u.id) return true;
    // After a voice confirmation the proposal holds the undo ID and
    // the newest message is its receipt. Reject any intervening topic.
    if (chat.length < 3) return false;
    const [source, approval, receipt] = chat.slice(-3), op = u.ops[0];
    const card = source.cards?.at(-1);
    return source.undoId === u.id && op.k === 'moves' &&
      source.asks?.some(q => q.done === 'yes' && q.a?.type === 'move_reminder' && q.a.occ === op.id) &&
      approval.role === 'me' && approval.askR && receipt.role === 'bot' && receipt.askR &&
      card?.ok && card.text === receipt.text;
  },
  lastEdit() {
    const st = State.get(), u = st.undo;
    if (!u?.id || !Array.isArray(u.ops) || u.ops.length !== 1 || !st.chat.some(m => m.undoId === u.id)) return null;
    // Limit chat undo to a single ordinary plan edit, still matching its journal.
    for (const op of u.ops) {
      if (!['reminders','moves','status'].includes(op.k)) return null;
      const item = st.reminders.find(r => r.id === String(op.id).split('|')[0]);
      if (!item || item.kind === 'medicine' || PeoplePlan.blocked(item.title)) return null;
      if (op.k === 'reminders' && (!op.add || !sameJSON(item, op.add))) return null;
      if (op.k !== 'reminders' && (!sameJSON(st[op.k][op.id], op.now) || op.k === 'moves' && st.status[op.id])) return null;
    }
    return u;
  },
  phrase(raw, s, o) {
    const tell = line => {
      const msg = line.trim();
      if (!msg || msg.length > 300) return Support.reply('What short phrase should I say?', [], 'sp-words');
      // Never treat the speaker's words as an executable app request or send them to chat AI.
      if (phoneSpots(msg, true).length || /\b(?:password|passcode|pin code|card number|bank account|security code)\b/.test(Does.norm(msg)))
        return Support.reply('Keep those details private. I did not read them out.');
      return Support.speak(msg);
    };
    if (o) {
      if (o.key.stage !== 'sp-words') return false;
      if (OpenQuestion.no(s)) return Support.reply('Okay. I stopped.');
      if (OpenQuestion.yes(s) || /^(?:i dont know|i do not know|not sure)$/.test(s)) return false;
      return tell(raw);
    }
    if (/^(?:please )?(?:open |show (?:me )?)?(?:the |my )?(?:talk board|communication board|speak for me|talk for me)$/.test(s)) {
      OpenQuestion.take(); Himma.leave(); Board.open('talk'); return true;
    }
    if (/^(?:please )?(?:say|tell (?:him|her|them)|speak|say something|say something for me)$/.test(s))
      return Support.reply('What would you like me to say?', [], 'sp-words');
    if (/^(?:(?:please|can you) )?(?:say (?:that|it) again|repeat(?: that| it)?|again|say (?:it |that )?louder|speak louder)$/.test(s)) {
      const last = State.get().chat.at(-1);
      if (last?.phrase && last.role === 'bot') return tell(last.phrase);
      return Support.reply(/louder/.test(s) ? 'I cannot change the volume. What would you like me to say?' : 'What would you like me to say?', [], 'sp-words');
    }
    const phrase = /^(?:(?:please|can you|could you|would you|will you|himma)\s+)*(?:say(?:\s+(?:out loud|aloud|for me))?|speak|tell\s+(?:(?:the|my)\s+)?(?:him|her|them|nurse|doctor|teacher|staff|driver|receptionist|cashier)(?:\s+that)?)[\s,:]+(.+)$/i.exec(raw);
    if (phrase) return tell(phrase[1]);
    if (/^(?:i (?:want|need|would like|like|am hungry|am thirsty|am tired|am cold|am hot)|id like|can i have|could i have|please (?:wait|help|give|bring|show|write|repeat)|thank you|no thank you|good morning|good evening|excuse me|i do not understand|i dont understand)\b/.test(s) &&
        !/\b(?:to (?:call|message|send|remind|go by myself|open|book|cancel)|my plan|my schedule|reminder|directions)\b/.test(s)) return tell(raw);
    if (/^(?:yes|yeah|no|nope|ok|okay|no thanks|not now|no not that|stop|cancel|help|emergency|pain|ouch|hurts|sick|dizzy|blood|bleeding|call|phone|text|message|send|wait|today|tomorrow|settings|benefits|weather|time|date|undo|quiet|listen|again|voice|volume|parking|reminder|alarm|timer|medicine|whatsapp|maps|back|home page)$/.test(s)) return false;
    if (/^[\p{L}][\p{L}’'-]{0,39}[.!?]?$/u.test(raw)) return tell(raw);
    return false;
  }
};

/* The existing one-step, rest and listening prompts in the ordinary Ask
   conversation. Only the current prompt holds a step number or a category.
   Never save the person's account of what happened as a task or in chat. */
const WellProfiles = {
  handle(key, raw, s, o, voice) {
    const stage = o?.key?.stage || '', data = o?.key?.data;
    const x = s.replace(/^(?:(?:hey )?himma |please |can you |could you |would you )+/, '').replace(/(?: please| thanks| right now| now| for me)+$/, '');
    if (stage && (OpenQuestion.no(s) || /^(?:nothing|no more|no thank you|leave me alone|enough|im done talking|not today)$/.test(x))) {
      return Support.reply(key === 'emotional' ? 'Okay. I’m here if you need me.' : 'Okay, we can stop here.');
    }
    if (stage && /^(?:call|ring|phone) (?:someone|somebody|my family|mom|my mom|mum|my mum|dad|my dad)$/.test(x)) return Support.begin(x);
    if (/^(?:tell|message|text|send|call|ring|phone|remind|add|move|cancel|set|open|delete|schedule|read|write a message)\b/.test(x) && !(key === 'emotional' && /^tell me (?:a |something )/.test(x))) return false;
    const nth = /^(?:the )?(first|second|1|2|one|two)(?: one)?$/.exec(x);
    const choice = nth ? Does.norm(o?.m?.choices?.[/^(?:1|first|one)$/.test(nth[1]) ? 0 : 1] || '') : x;
    if (choice === 'call someone' && stage === 'restHelp') return Support.begin('Call someone');
    if (key === 'emotional') return this.feeling(choice, stage);
    if (key === 'chronic') return this.rest(choice, stage, data);
    if (key === 'adhd') return this.step(choice, stage, data);
    return false;
  },
  feeling(x, stage) {
    // The existing panic and emergency paths keep priority.
    if (Calm.hear(x) || Calm.danger(x) || /\b(?:panic|meltdown|self harm|harm myself|hurt myself|die|kill|suicid\w*)\b/.test(x)) return false;
    const offer = lead => Support.reply(lead + ' Would you like to talk or take a break?', ['Talk','Take a break'], 'comfort');
    const pause = () => Support.reply('I’ll give you some space. I’m here when you want to talk.');
    if (/^(?:(?:i (?:need|want|would like)|let me|give me|can i have|i need to take|take) )?(?:a |some |a little )?(?:space|break|quiet|quiet time|time alone|time to myself|to be alone|to be left alone|to rest|a moment)$/.test(x) || /^(?:i dont want to talk|i do not want to talk|leave me alone|let me be alone)$/.test(x)) return pause();
    if (/^(?:(?:i|im|i am|i feel|im feeling|i am feeling|ive been feeling) )?(?:(?:very|so|really|a bit|a little|quite|still) )?(?:better|fine|okay again|calmer|alright now|happy)$/.test(x)) return Support.reply('I’m glad to hear that. I’m here if you need me.');
    if (Feel.wantsTalk(x) || /^(?:i need someone to talk to|stay with me|i need a friend)$/.test(x))
      return Support.reply('I’m here with you. What’s on your mind?', ['School','Home'], 'listen');
    if (/^(?:tell me (?:something (?:nice|kind|good|positive|happy)|a kind word)|say something (?:kind|nice|positive)|cheer me up|i need (?:some )?(?:encouragement|kind words))$/.test(x)) return Support.reply('You matter, even on hard days. Would you like to talk?', ['Yes','No'], 'talkOffer');
    if (stage === 'talkOffer' && OpenQuestion.yes(x)) return this.feeling('talk', '');
    if (/^(?:i (?:want|need) to cry|i feel like crying|i(?:m| am) crying|i cried|i am close to tears)$/.test(x)) return offer('It’s okay to cry.');
    if (/^(?:nobody|no one|none of my friends) (?:likes|loves|wants|cares|listens|understands|like|understand)\b|^(?:i have no friends|i feel (?:left out|lonely|alone|unwanted|ignored|invisible|rejected)|i miss (?:my )?(?:mum|mom|dad|friends?|family))$/.test(x)) return offer('Feeling alone can really hurt.');
    const f = /^(?:(?:i am|im|i feel|i am feeling|im feeling) )?(?:(?:very|so|really|a bit|a little|quite|still) )?(sad|upset|worried|scared|afraid|nervous|angry|mad|frustrated|embarrassed|disappointed|homesick|hurt inside|unhappy|lonely|confused|ashamed|irritated)(?: today| again)?$/.exec(x);
    if (f) return Support.reply('I’m here with you. What is making you ' + f[1] + '?', ['I don’t know','Take a break'], 'listen');
    if (/^(?:i (?:feel|am)|im) (?:not (?:ok|okay|fine)|having a (?:hard|bad|rough) day)|^(?:today was hard|i had a bad day|i dont feel happy|everything is too much|i feel empty)$/.test(x)) return offer('I’m sorry today feels hard.');
    if (stage === 'listen' || stage === 'comfort') {
      if (this.unsure(x)) return offer('You don’t have to know why.');
      if (/\b(?:school|homework|class|exam|grades?|studying)\b/.test(x)) return offer('School can feel like a lot.');
      if (/\b(?:work|job|boss|office|deadline)\b/.test(x)) return offer('Work can feel like a lot.');
      if (/\b(?:home|family|mom|mum|dad|sister|brother)\b/.test(x)) return offer('Family worries can be hard.');
      if (/\b(?:friend|friends|mean to me|left out|ignored|argument)\b/.test(x)) return offer('That sounds hurtful.');
      if (/\b(?:nois[ey]|loud|too many people|crowds?)\b/.test(x)) return offer('That sounds overwhelming.');
      if (stage === 'listen' && /^(?:because |my |it was |i had |i lost |i missed |i was )/.test(x)) return offer('Thank you for telling me.');
    }
    return false;
  },
  rest(x, stage, data) {
    const need = () => Support.reply('We can pause. Do you need a seat or a quiet place?', ['A seat','A quiet place'], 'restNeed');
    const seat = 'seat', quiet = 'quiet place';
    const ask = need => Support.reply('I can’t confirm a ' + need + ' nearby. Would you like words to show staff?', ['Yes','No'], 'staffNeed', need);
    if (stage === 'staffNeed' && OpenQuestion.yes(x)) {
      const where = data === quiet ? 'a quiet place to rest' : 'a place to sit';
      return Support.reply('Please help me find ' + where + '.');
    }
    if (stage === 'restNeed' && this.unsure(x)) return Support.reply('That’s okay. Would you like to ask for a seat?', ['Yes','No'], 'seatOffer');
    if (stage === 'seatOffer' && OpenQuestion.yes(x)) return ask(seat);
    if (/\b(?:quiet (?:place|spot|space|area|room)|somewhere quiet|quiet corner|rest (?:room for a break|area|spot)|place to rest)\b/.test(x) || /^(?:quiet|some quiet)$/.test(x)) return ask(quiet);
    const sitting = /\b(?:seats?|seating|chairs?|bench(?:es)?|sit|sitting|stand for long|stand (?:any longer|anymore)|standing (?:is|for)|stand in (?:a |the )?(?:line|queue))\b/;
    if (sitting.test(x) && /^(?:(?:a |the )?(?:seat|bench|chair|seating)$|(?:help|find|show|where|is|are|does|can|could|how|standing|i need|i want|i would like|i cant|i cannot|i can not|any)\b)/.test(x)
        && !/\b(?:buy|repair|broken|ticket|book|reserve|car seat|seat belt|wheelchair)\b/.test(x)) return ask(seat);
    if (/^(?:i (?:need|want|would like|have to)|let me|can i|may i|let us|lets|time for|help me)? ?(?:to )?(?:take |have |get )?(?:a |some |another |short |little |quick )*(?:rest|break|pause|time out|breather)(?: a bit| for a while| for a minute| today)?$/.test(x) ||
        /^(?:i am|im|i feel|i get|i am feeling|im feeling|i have|my body is|my energy is) (?:so |a bit |very |really |too |always |easily )*(?:tired|exhausted|fatigued|weak|worn out|drained|out of energy|running out of energy|no energy|little energy|low on energy|low energy|low|fatigue|sleepy)(?: today| easily| again| to .+)?$/.test(x) ||
        /^(?:i (?:cant|cannot|can not) (?:walk (?:far|much|any further|anymore)|keep going|go on|cope with the queue)|i need to slow down|i run out of energy|im running out of energy|i tire easily|fatigue|too tired|low energy)$/.test(x)) return need();
    if (/^(?:how (?:do|can|should) i|help me|can we|lets) (?:manage my energy|save (?:my )?energy|pace myself|plan (?:my|a) (?:day|outing|trip|visit)|plan (?:my )?(?:rest|breaks)|take it slow)$/.test(x)) return Support.reply('Let’s plan one break. At home or outside?', ['At home','Outside'], 'pace');
    if (stage === 'pace') {
      if (/^(?:at home|home|inside|in the house)$/.test(x)) return Support.reply('Choose a place to rest before your next task. Would you like a reminder?', ['Yes','No'], 'restRem');
      if (/^(?:outside|out|outdoors|at (?:the )?(?:mall|clinic|hospital|park|school))$/.test(x)) return need();
      if (this.unsure(x)) return need();
    }
    if (stage === 'restRem' && OpenQuestion.yes(x)) return Support.begin('Remind me to rest');
    if (/^(?:what (?:illness|condition|disease) do i have|what is wrong with me|why am i (?:so )?(?:tired|weak|in pain)|am i sick|diagnose me|what is causing my (?:fatigue|pain)|how do i treat .+)$/.test(x)) return Support.reply('I can’t diagnose this. Please ask your doctor.');
    if (/^(?:i (?:need|want) (?:help|someone to help me)|help me)$/.test(x)) return Support.reply('I’m here. Do you need a break or a call?', ['A break','Call someone'], 'restHelp');
    return false;
  },
  unsure(x) { return /^(?:i )?(?:do not know|dont know|am not sure|not sure|forgot|cant decide|cannot decide|have no idea)$/.test(x); },
  // Use the existing One small step tasks. A turn gives just one instruction.
  // The chat does not overwrite a saved step job or mark a reminder complete.
  step(x, stage, data) {
    const choose = () => Support.reply('What is one thing you want to start?', ['Homework','Tidy my room'], 'pickGoal');
    const show = (id,i) => {
      const job = OneStep.LIST.find(row => row[0] === id);
      if (!job) return choose();
      const item = job[4][i];
      const line = Support.has('mobility') && /^stand up/i.test(item) ? 'Choose one item within reach' : item;
      if (!line) return Support.reply('That was the last step. We can stop here.');
      return Support.reply(line + '.', ['Next','Too hard'], 'doStep', {id,i});
    };
    if (stage === 'doStep') {
      if (/^(?:next|move on|next step|what next|whats next|what is next|go on|continue|i did (?:it|that)|finished|done|done that|ready|im ready|i am ready|another step|one more|then what|all done)$/.test(x)) return show(data.id,data.i+1);
      if (/^(?:back|previous|go back|previous step|last step)$/.test(x)) return show(data.id,Math.max(0,data.i-1));
      if (/^(?:too hard|too much|make it (?:smaller|easier)|i (?:cant|cannot)(?: do (?:it|this))?|im stuck|i need help|smaller|break it down)$/.test(x) || this.unsure(x)) {
        const line = {room:'Choose just one item.',home:'Find one page.',wash:'Find one piece of clothing.',dish:'Choose one cup.',ready:'Choose one thing to take.',day:'Pick one small morning task.'}[data.id];
        return Support.reply(line, ['Try again','Take a break'], 'smaller', data);
      }
    }
    if (stage === 'smaller' && /^(?:try again|try|ready|go on|continue|done|next)$/.test(x)) return show(data.id,data.i);
    if (/^(?:i need (?:a )?break|take (?:a )?break|pause|a break|i need to pause|lets pause|i need a rest)$/.test(x)) return Support.reply('Take a break. We can stop here.');
    if (x === 'i need help' || x === 'i need help starting') return choose();
    if (stage === 'pickGoal' && this.unsure(x)) return Support.reply('Would you like to start with homework?', ['Yes','No'], 'tryGoal');
    if (stage === 'tryGoal' && OpenQuestion.yes(x)) return show('home',0);
    const q = x.replace(/^(?:(?:help me|i need help|i want|i have|i need|i must|lets|i should|i would like|break|split|make|small steps|one step|start|begin) (?:with |for |to )?)+/, '').replace(/ (?:into (?:small |easy |tiny )?steps|one step at a time|in small steps|but i (?:cant|cannot) start|but i dont know where to start)$/,'');
    const patterns = {home:/^(?:do |start |finish |work on |begin )?(?:(?:my|the) )?(?:homework|assignment|studying|study|schoolwork|school work|revision|study for (?:my |an? )?(?:test|exam))$/,room:/^(?:(?:clean|tidy|pick up|organise|organize)(?: up)? )?(?:(?:my|the|a) )?(?:room|bedroom|toys)$/,day:/^(?:morning|morning routine|my morning|my day|get up|get out of bed|wake up|start my day)$/,wash:/^(?:do |wash |start |sort )?(?:(?:the|my) )?(?:laundry|clothes|washing)$/,dish:/^(?:do |wash |clean )?(?:the |my )?(?:dishes|plates|cups|washing up)$/,ready:/^(?:get ready|ready|go out|get ready to go out|get ready for school|get ready to leave|leave (?:the )?(?:house|home)|get dressed)$/};
    if (!OneStep.NOT.test(x) && !/^(?:my day|my morning|my room|my schoolwork)$/.test(x)) {
      const id = Object.keys(patterns).find(k => patterns[k].test(q));
      if (id) return show(id,0);
    }
    if (/^(?:i (?:cant|cannot|can not|dont know how to|do not know how to|struggle to) (?:get started|focus|concentrate|start|begin|stay on task|pay attention)|i (?:am |keep getting |feel )?distracted|im distracted|i keep (?:forgetting|losing focus|putting things off|getting distracted)|i (?:am |feel )?stuck|im stuck|i dont know (?:where to start|what to do first|what to do)|i (?:do not|dont) know how to begin|i have too (?:much to do|many things to do|many tasks)|too much|one (?:small )?step(?: at a time)?|help me(?: (?:start|focus|concentrate|get started|choose|plan|pick one|prioriti[sz]e))?|focus|focus please|what (?:do|should) i do first|where (?:do|should) i (?:start|begin)|make it (?:easy|smaller)|break it down|give me one (?:small )?(?:task|step|goal))$/.test(x)) return choose();
    return false;
  },
};

/* In Parent mode a request belongs to the carer, even when the saved
   profile belongs to a young child. The one open question stays on Ask. */
const ParentAsk = {
  wantsOff(s) {
    return /^(?:(?:hey himma|himma|please|can you|could you|would you|i want to) )*(?:(?:turn|switch) (?:off (?:the )?parent(?:s|al)? mode|(?:the )?parent(?:s|al)? mode off)|(?:leave|exit|disable|end|stop) (?:the )?parent(?:s|al)? mode|parent(?:s|al)? mode off|(?:switch|go) (?:back )?to (?:child|kid) mode)(?: please| now)?$/.test(s);
  },
  closing(m) {
    return !AskFit.S().parentMode && !AskFit.locked() && m?.support?.stage === 'menu' && m.support.profile === 'parent';
  },
  clear() {
    OpenQuestion.cancel();
    if (Task.waits() || Task.step === 'found') Task.clear();
    const m = OpenQuestion.last();
    if (m?.support) { delete m.support; delete m.choices; }
    Speech.stop();
  },
  askMenu(voice) {
    this.clear(); OpenQuestion.take();
    AskFit.S().parentMode = false;
    AskFit.wear();
    const m = { role: 'bot', local: true, priv: 1, stay: 1, deviceOnly: true, choices: ['Yes','No'],
      text: 'Parent mode is off. Shall I hide the menu for your child?',
      support: { profile: 'parent', stage: 'menu' } };
    // A late yes after restarting the app cannot hide the menu.
    Object.defineProperty(m, 'toJSON', { value: () => ({role:'bot',local:true,text:'Parent mode is off.'}) });
    Chat.push(m); UI.renderAsk();
    if (voice && !window.Hands?.on && !Quiet.on) Speech.speak(m.text, null, m, true);
    return true;
  },
  handle(raw, s, o) {
    if (AskFit.locked()) return false;
    if (this.closing(o?.m)) {
      if (OpenQuestion.no(s) || /^(?:keep (?:the )?menu|leave it visible|keep it visible|show the menu)$/.test(s))
        return Support.reply('Parent mode is off. The menu is still visible.');
      if (OpenQuestion.yes(s) || /^(?:yes )?hide (?:it|the menu)$/.test(s)) {
        this.clear();
        AskFit.hideMenu();
        return Support.reply('The menu is hidden. Hold Parent for 3 seconds to return. This is not a real lock.');
      }
      return false;
    }
    if (!AskFit.S().parentMode) return false;
    if (!o && /^(?:is parent mode (?:on|off)|am i in parent mode|(?:turn on|enable) parent mode)$/.test(s))
      return Support.reply('Parent mode is on.');
    if (!o && /^(?:please )?(?:add|schedule) (?:his|her|my (?:son|daughter|child)s) (?:(?:speech|occupational|physical) )?therapy\b/.test(s)) {
      const what = s.replace(/^.*?(?=(?:speech |occupational |physical )?therapy\b)/, '');
      return Support.begin('Add ' + what);
    }
    if ((!o && /^(?:please )?(?:undo(?: that| it| the last change)?|change it back)$/.test(s)) || o?.key?.stage === 'mob-undo')
      return AccessProfiles.handle('mobility', raw, s, o);
    if (!o && /\b(?:does (?:he|she|my (?:son|daughter|child)) have (?:autism|adhd)|(?:is (?:he|she|my (?:son|daughter|child))|could (?:he|she) be) autistic|diagnose (?:him|her|my (?:child|son|daughter)))\b/.test(s))
      return Support.reply('I cannot diagnose your child. Please ask your child’s doctor.');
    if (!o && /^(?:he|she|my (?:child|son|daughter)) (?:is|feels|looks) (?:very |really )?(?:sad|angry|scared|afraid|upset|anxious|worried)$/.test(s))
      return Support.reply('That sounds hard for your child. Would you like a short question to show them?', ['Yes','No'], 'ph-quiet');
    return ParentRead.handle(raw, s, o) || ParentHelp.handle(raw, s, o);
  }
};

// Keep the two speakers' chat turns separate, including after a restart.
{ const push = Chat.push;
  Chat.push = function (m) {
    if (m && AskFit.locked()) m.forChild = true;
    else if (m && AskFit.S().parentMode) m.forParent = true;
    return push.apply(this, arguments);
  };
}

/* Parent's practical questions. A note is a local draft only. Each offer
   opens the existing page it named, without submitting anything. */
const ParentHelp = {
  school() {
    return Support.reply('What should the school know?', ['Running late', 'Ask for a meeting'], 'ph-school');
  },
  draft(line) {
    const text = line.trim().replace(/[.]+$/, '');
    if (!text || text.length > 220 || phoneSpots(text, true).length || Meds.has(text) ||
        /\b(?:passport|emirates id|password|pin code|card number)\b/i.test(text))
      return Support.reply('Please give a short school note without private details.', ['Try again', 'Stop'], 'ph-revise');
    return Support.reply('Draft only — Hello, ' + text + (/[?!]$/.test(text) ? '' : '.') + ' Not sent.', ['Change note', 'Close'], 'ph-revise');
  },
  handle(raw, s, o) {
    if (AskFit.locked() || !AskFit.S().parentMode) return false;
    const x = s.replace(/^(?:(?:please|can you|could you|would you|himma) )+/, '').replace(/(?: (?:please|for me))+$/, '');
    const reply = (...args) => Support.reply(...args);
    const ask = (text, stage, data) => reply(text, ['Yes', 'No'], 'ph-' + stage, data);
    const stage = o?.key?.stage;
    const first = /^(?:the )?(?:first|one|1)(?: one)?$/.test(x);
    const second = /^(?:the )?(?:second|two|2)(?: one)?$/.test(x);
    if (stage) {
      if (!stage.startsWith('ph-')) return false;
      if (OpenQuestion.no(s) || x === 'close') return reply('Okay, I stopped. Nothing was sent.');
      if (stage === 'ph-school') {
        if (first || /^(?:running late|late|we are late|he is late|she is late)$/.test(x)) return this.draft('we are running late today');
        if (second || /^(?:ask for a meeting|a meeting|meeting)$/.test(x)) return this.draft('could we arrange a meeting about my child?');
        if (/^(?:i (?:do not know|dont know|forgot)|not sure)$/.test(x))
          return ask('Would you like to ask for a meeting?', 'meeting');
        if (/^(?:absent|absent today|sick today)$/.test(x)) return this.draft('my child is ' + (x === 'sick today' ? x : 'absent today'));
        if (/^(?:my (?:child|son|daughter)|she|he|we) (?:is|will|cannot|cant|needs|has|are)\b/.test(x)) return this.draft(raw);
      }
      if (stage === 'ph-revise') {
        if (first || /^(?:change(?: the| my)? (?:note|message)|change it|try again|edit)$/.test(x)) return this.school();
        if (second) return reply('Closed. Nothing was sent.');
        if (OpenQuestion.yes(x) || /^(?:send(?: it)?|share it)$/.test(x)) return reply('This is a draft only. Nothing was sent.', ['Change note', 'Close'], 'ph-revise');
      }
      if (OpenQuestion.yes(x)) {
        switch (stage) {
          case 'ph-meeting': return this.draft('could we arrange a meeting about my child?');
          case 'ph-card': {
            const guide = Guide.build('card');
            if (!guide) return reply('I cannot find the card guide here.');
            reply('Opening the card guide. Nothing was submitted.');
            Guide.open(guide); return true;
          }
          case 'ph-benefits': reply('Opening benefits. Please check eligibility with the provider.'); UI.go('benefits'); return true;
          case 'ph-offers': reply('Opening offers. Please check the details with the provider.'); Act['go-offers'](); return true;
          case 'ph-family': reply('Opening Family Support.'); Act['fs-open'](); return true;
          case 'ph-share': reply('Opening family sharing options. Nothing has been shared.'); Act['fam-open'](); return true;
          case 'ph-letter': reply('Opening Read a letter.'); Act['read-letter'](); return true;
          case 'ph-map': return VoiceHelp.open(Help.near(o.key.data), 'Maps', Support.context.voice);
          case 'ph-schoolHelp': return this.draft('what support could you offer my child at school?');
          case 'ph-quiet': return reply('You can show your child “A break or a quiet place?” and give them time to answer.');
        }
      }
      return false;
    }
    // An explicit request opens just the form or the document picker.
    if (/^(?:open|show|show me|view) (?:my |the )?(?:(?:childs?|sons?|daughters?|his|her) )?(?:profile|personal details)$/.test(x)) {
      reply('Opening Personal details.'); Person.open(); return true;
    }
    if (/^(?:read|explain|check) (?:this |a |the |my |his |her )?(?:(?:school|doctors?|hospital) )?(?:letter|note|document)$/.test(x)) {
      reply('Opening Read a letter.'); Act['read-letter'](); return true;
    }
    if (/\b(?:doctor|teacher|school|hospital|nurse|therapist)\b/.test(x) && /\b(?:what did .+ (?:write|say)|what does .+ (?:say|mean)|wrote in (?:this|the) letter)\b/.test(x))
      return ask('I cannot see what they wrote. Shall I open Read a letter?', 'letter');
    const note = /^(?:(?:please|can you|could you|would you|himma)\s+)*(?:write|draft|prepare|tell)(?:\s+(?:a |the )?(?:message|note|letter))?(?:\s+(?:to|for))?\s+(?:(?:the|his|her|my child['’]?s)\s+)?(?:school|teacher)(?:[,:]?\s+(?:that\s+)?(.+))?$/i.exec(raw.trim().replace(/\?$/, ''));
    if (note) return note[1] && !/^please$/i.test(note[1]) ? this.draft(note[1]) : this.school();
    if (/\b(?:pod|people of determination|sanad|disability) card\b/.test(x) && /\b(?:get|apply|renew|replace|need|guide|help|obtain)\b/.test(x))
      return ask('Shall I open the PoD card guide for your child?', 'card');
    if (/\bemirates id\b/.test(x) && /\b(?:renew|renewal|extend|expire[ds]?|replace)\b/.test(x))
      return reply('I cannot renew your child’s Emirates ID. Please check the official renewal service and keep the ID number private.');
    if (/\b(?:share|send|sharing)\b/.test(x) && /\b(?:family sharing|plan|schedule|calendar|reminders)\b/.test(x))
      return ask('Shall I open family sharing options? Nothing has been shared.', 'share');
    if (/\b(?:benefits?|eligible|eligibility|entitlements?)\b/.test(x))
      return ask('I cannot confirm your child’s eligibility. Shall I open benefits?', 'benefits');
    if (/\b(?:schools?|teachers?)\b/.test(x) && /\b(?:what|which|how)\b/.test(x) && /\b(?:support|accommodations?|adjustments?)\b/.test(x))
      return ask('The school can explain what it provides. Would you like a note asking about support for your child?', 'schoolHelp');
    if (/\b(?:offers?|discounts?|special prices?)\b/.test(x))
      return ask('I cannot confirm an offer for your child. Shall I open offers?', 'offers');
    if (/\b(?:which|recommend|best|good|choose|suitable|right)\b/.test(x) && /\bschools?\b/.test(x))
      return ask('I cannot recommend a school without knowing what it provides. Would you like a note asking about support for your child?', 'schoolHelp');
    if (/^(?:i am|im|i feel|i am feeling|im feeling) (?:really |so |very )?(?:overwhelmed|worried|upset|stressed)(?: about my (?:child|daughter|son))?$/.test(x))
      return ask('That sounds hard for you. Would you like to open Family Support?', 'family');
    if (/\b(?:meltdowns?|overwhelmed|too loud|sensory overload|overstimulated)\b/.test(x))
      return ask('You can offer your child a quiet break. Would you like a short question to show them?', 'quiet');
    if (/\b(?:(?:doesnt|does not|cannot|cant|is not|isnt|not|hasnt started|has not started) (?:talk|speak)(?:ing)?|nonverbal|non verbal|speech delay|late talking)\b/.test(x))
      return ask('A speech specialist can discuss how your child communicates. Shall I open Family Support for ideas at home?', 'family');
    if (/\b(?:learn(?:ing)? at home|home learning|home activities|activities at home|teach .+ at home|practise at home|practice at home|help .+ learn)\b/.test(x))
      return ask('You can start with one activity your child enjoys. Shall I open Family Support?', 'family');
    if (/\b(?:therapy|therapists?)\b/.test(x) && /\b(?:near me|nearby|closest|nearest|around me|in my area|near us)\b/.test(x)) {
      // Do not include the child's name or the original request in a map query.
      const kind = /\bspeech\b/.test(x) ? 'speech therapy' : /\boccupational\b/.test(x) ? 'occupational therapy' : /\bphysical\b/.test(x) ? 'physical therapy' : 'therapy';
      return ask('Shall I search Maps for ' + kind + ' centres near you?', 'map', kind + ' centres');
    }
    return false;
  }
};

/* Read from the saved plan each time. A booking or missed reminder is
   not evidence that the child did or did not attend. */
const ParentRead = {
  items(day) {
    return Sched.on(day).filter(({ r, status }) => status !== 'skipped' && !r.way &&
      r.kind !== 'medicine' && !Meds.has(r.title) && !/\b(?:medicines?|medications?|dose|tablets?)\b/i.test(r.title));
  },
  title({ r }) {
    const text = P2.str(r.title, 52);
    if (!text || phoneSpots(r.title, true).length) return r.kind === 'therapy' ? 'Therapy' : 'Saved activity';
    return text;
  },
  completed(day) {
    const list = this.items(day).filter(o => o.status === 'done');
    const label = fmtDate(day).toLowerCase();
    if (!list.length) return Support.reply('Nothing is marked done in the activity plan for ' + label + '. I can only check saved records.');
    const more = list.length > 2 ? ' and ' + (list.length - 2) + ' more' : '';
    return Support.reply('The activity plan shows ' + list.slice(0, 2).map(o => this.title(o)).join(' and ') + more + ' marked done ' + label + '.');
  },
  next(kind, day, speech) {
    const today = todayKey(), start = day || today;
    const title = speech ? 'speech therapy' : kind;
    for (let n = 0; n < (day ? 1 : 90); n++) {
      const key = addDays(start, n);
      const item = this.items(key).find(({ r, status, time }) => !status &&
        (key !== today || toMin(time) >= nowMin()) &&
        (r.kind === kind || (kind === 'therapy' && /\btherapy\b/i.test(r.title))) &&
        (!speech || /\bspeech\b/i.test(r.title)));
      if (item) return Support.reply(this.title(item) + ' is on the plan for ' + fmtDate(key) + ' at ' + fmtTime(item.time) + '.');
    }
    return Support.reply('I found no upcoming ' + title + ' on the plan ' + (day ? 'for ' + fmtDate(day) : 'in the next 90 days') + '.');
  },
  day(key, through) {
    const rows = this.items(key).filter(o => !o.status);
    const times = rows.slice(0, 2).map(o => this.title(o) + ' at ' + fmtTime(o.time));
    const more = rows.length > 2 ? ' and ' + (rows.length - 2) + ' more' : '';
    const details = times.length ? times.join(' and ') + more : 'No open activities in the plan';
    const text = fmtDate(key) + ' — ' + details + '.';
    if (!through || key >= through) return Support.reply(text);
    return Support.reply(text + ' Shall I read the next day?', ['Next day', 'Stop'], 'pr-next', { key, through });
  },
  handle(raw, s, o) {
    const stage = o?.key?.stage, data = o?.key?.data;
    const today = todayKey(), tomorrow = addDays(today, 1);
    const x = s.replace(/^(?:(?:please|could you|can you|himma) )+/, '').replace(/ please$/, '');
    if (stage === 'pr-start' || stage === 'pr-next') {
      if (OpenQuestion.no(x)) return Support.reply('Okay. I left the plan unchanged.');
      const first = /^(?:the )?(?:first|one|1)(?: one)?$/.test(x);
      if (stage === 'pr-next') {
        if (first || OpenQuestion.yes(x) || /^(?:next|next day|the next day)$/.test(x)) return this.day(addDays(data.key, 1), data.through);
        if (/^(?:the )?second(?: one)?$/.test(x)) return Support.reply('Okay. I stopped.');
      }
      const choice = x.replace(/^(?:(?:no|i meant|i mean|lets start with|start with|how about|what about|actually|on) )+/, '');
      const date = Does.when(choice);
      const key = first ? today : /^(?:the )?second(?: one)?$/.test(choice) ? tomorrow : !date.rest && !date.time && date.date;
      if (key) return this.day(key, stage === 'pr-start' ? addDays(key, 6) : data.through);
      if (/^(?:i dont know|i do not know|i forgot|not sure|im not sure)$/.test(x))
        return Support.reply('Would you like to start with today?', ['Today', 'Stop'], 'pr-today');
    }
    if (stage === 'pr-today') {
      if (OpenQuestion.yes(x) || x === 'today') return this.day(today, addDays(today, 6));
      if (x === 'tomorrow') return this.day(tomorrow, addDays(tomorrow, 6));
      if (OpenQuestion.no(x)) return Support.reply('Okay. I left the plan unchanged.');
    }
    if (/^(?:what (?:did (?:he|she|they|my (?:child|son|daughter)) (?:do|finish|complete)|has (?:he|she|my (?:child|son|daughter)) (?:done|finished|completed)|was (?:done|finished|completed))|show (?:his|her|their|my childs) completed activities)(?: (?:today|yesterday))?$/.test(x))
      return this.completed(x.endsWith('yesterday') ? addDays(today, -1) : today);
    const timing = /^(?:when is|whens|what time is|show me|what is|whats|is) (?:the |his |her |their |my (?:sons|daughters|childs) )?(?:next )?|^(?:when does|what time does|does) (?:he|she|my (?:child|son|daughter)) have (?:an? |his |her )?(?:next )?/;
    const slot = x.replace(timing, '');
    if (slot !== x && /^(?:(?:speech )?therapy(?: session| appointment)?|appointment)(?: (?:today|tomorrow|on (?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)))?$/.test(slot) &&
        (!/^(?:what is|whats) /.test(x) || x.includes('next ')))
      return this.next(/\btherapy\b/.test(x) ? 'therapy' : 'appointment', Does.when(x).date, /\bspeech therapy\b/.test(x));
    if (/^(?:plan (?:his|her|their|my (?:sons|daughters|childs)) week|(?:show|read|review|help me plan|help me with)(?: me)? (?:his|her|their|my (?:sons|daughters|childs)) (?:week|weekly plan|plan for the week|schedule for the week))$/.test(x))
      return Support.reply('Which day should we start reviewing the saved plan?', ['Today','Tomorrow'], 'pr-start');
    if (/^(?:(?:show|read|review)(?: me)?|what is|whats) (?:his|her|their|my (?:sons|daughters|childs)) (?:plan|schedule)(?: (?:for )?(?:today|tomorrow))?$|^what (?:does (?:he|she|my (?:child|son|daughter))|do they) have (?:today|tomorrow)$/.test(x))
      return this.day(x.endsWith('tomorrow') ? tomorrow : today);
    return false;
  }
};


/* Ask is still available with the menu hidden. Check ordinary edit requests
   before the different local handlers can stage a change or ask the AI.
   Emergency, medicine and lost-person handling have already run. */
KidLock.blocks = function (raw, s) {
  if (OpenQuestion.stop(s)) return false;
  const x = Does.tidy(s).replace(/^(?:(?:himma|please|can you|could you|would you|will you) )+/, '');
  if (Trip.word(raw)) return true;
  if (/\b(?:parent(?:s|al)? mode|kid lock|child lock|settings|profile|personal details|medical page|what (?:do )?you know about me)\b/.test(x)) return true;
  if (/^(?:unlock|unhide|hide the menu|show the menu|remember|note that|keep in mind|forget|undo|change it back|delete|erase|remove|reset|clear|edit|save|add|create|schedule|remind me|set (?:a |an |my )?(?:reminder|alarm|timer|language|voice)|(?:change|update) (?:my |the )?(?:name|age|number|language|address|voice|look|theme|plan|time|alarm|appointment|reminder))\b/.test(x)) return true;
  if (/\b(?:move|cancel|skip|reschedule|postpone|mark|change)\b.*\b(?:appointments?|therapy|trips?|plans?|visits?|reminders?|activities|done|finished|tomorrow)\b/.test(x)) return true;
  if (/^(?:my name is|call me|turn off your voice|voice off|be quiet|mute your voice|stop talking|use text only|no sound|no voice|type only|do not speak)\b/.test(x)) return true;
  const rate = Again.what(raw);
  if (rate && rate !== 'again') return true;
  const command = Does.hear(raw);
  return !!command && (!!command.w || command.d.g === 'set');
};

// Extra actions from helper pages, previous replies and due reminders.
// Keep viewing, playing, communication, Emergency and the Parent hold.
KidLock.NO = new RegExp(KidLock.NO.source + '|^(?:chat-voice|read-screen|occ-done|tp-(?:step|own|named)|do-(?:back|run)|now-(?:done|later)|fix-missed|ev-addr|lost-add|kl-(?:em|pick|rel|self|rem|fill|type)|board-lang|pic-(?:done|toggle|manage|add|del)|sg-(?:teach|next|keep)|sd-(?:ok|loud|teach|name)|fg-save|fi-(?:ok|keep)|fs1-ok|vf-(?:yes|no|tap|tog)|md-(?:yes|no))$');
{
  // A permitted helper with a time is a new scheduled activity.
  const answer = Does.answer;
  Does.answer = function (r, voice) {
    if (AskFit.locked() && r?.w) return OpenQuestion.tell(t('kdAsk'), voice);
    return answer.apply(this, arguments);
  };
  const named = Trip.named;
  Trip.named = function () {
    if (AskFit.locked()) return KidLock.no();
    return named.apply(this, arguments);
  };
  // Only a parent can opt in, including while using a helper.
  const consent = Agent.ensureConsent;
  Agent.ensureConsent = function () {
    if (AskFit.locked() && State.get().settings.aiConsent !== true) {
      KidLock.no(); return Promise.resolve(false);
    }
    return consent.apply(this, arguments);
  };
  const askBook = Book.mayAsk;
  Book.mayAsk = function () { return !AskFit.locked() && askBook.apply(this, arguments); };
  const call = Call.go;
  Call.go = function (c) {
    if (AskFit.locked() && c && !this.sos(c.phone) && this.state() === 'ask' && State.get().settings.callSelf === undefined)
      return this.msg(t('kdAsk'), { st: 'off' });
    return call.apply(this, arguments);
  };
}


/* The personal Ask card. A schedule is a preview. Tapping Done on a step
   never marks a reminder. Only an adult's open One small step job is saved. */
const AskRoutine = {
  sessions: new WeakMap(),
  today() {
    const day = todayKey(), b = State.get().board || {};
    const rows = ParentRead.items(day).filter(o => !o.status && !Sched.isMissed(o)).map(o => {
      const text = ParentRead.title(o);
      return { text, time: o.time, pic: Guide1.pic(text) };
    });
    const done = P2.arr(b.done?.[day]);
    for (const x of [...P2.arr(b.routine), ...P2.arr(b.extras?.[day])]) {
      if (!x || done.includes(x.id)) continue;
      const text = P2.str(x.label || x.en || x.ar, 52);
      if (!text || Meds.has(text) || /\b(?:medicines?|medications?|dose|tablets?)\b/i.test(text) || phoneSpots(text, true).length) continue;
      rows.push({ text, time: toMin(x.time) == null ? '' : x.time, pic: x.e || Guide1.pic(text), picture: true });
    }
    return rows.sort((a, b) => (toMin(a.time) ?? 1440) - (toMin(b.time) ?? 1440));
  },
  render(kind) {
    if (window.Lock?.on || AskFit.locked() || !State.get()?.onboarded) return '';
    const title = s => `<h2 class="hp-title" dir="auto">${h(s)}</h2>`;
    const btn = (act, label, icon, cls = 'hp-main', data = '') => `<button type="button" class="${cls}" data-act="${act}" ${data}>${icon ? Paper.icon(icon) : ''}<span dir="auto">${h(label)}</span></button>`;
    const local = (key, label, icon, cls) => btn('hp-routine', label, icon, cls, `data-rk="${key}"`);
    const card = (pic, line, note = '') => `<div class="hp-card hp-step" role="status">${Paper.art(pic, 'clamp(74px, 17vh, 170px)')}<strong dir="auto">${h(line)}</strong>${note ? `<small>${h(note)}</small>` : ''}</div>`;
    if (kind === 'parent') {
      if (!AskFit.S().parentMode) return '';
      const name = AskFit.name(), day = name ? name + '’s day' : 'Today’s plan', item = this.today()[0];
      return title(day) + `<div class="hp-card hp-planner">${Paper.icon('calendar')}<small>${item ? 'Next activity' : 'Today'}</small><strong dir="auto">${h(item?.text || 'No upcoming activities')}</strong>${item?.time ? `<b>${h(fmtTime(item.time))}</b>` : ''}</div>` +
        btn(item?.picture ? 'open-pics' : 'md-day1', item ? 'Open ' + day : 'Plan the day', 'calendar') + btn('read-letter', 'Read a letter', 'file', 'hp-alt');
    }
    const person = State.get().person, day = todayKey();
    let s = this.sessions.get(person);
    if (!s || s.kind !== kind || s.day !== day || s.kid !== AskFit.kid()) {
      s = { kind, day, kid: AskFit.kid() };
      this.sessions.set(person, s);
    }
    const wrap = body => `<div class="hp-routine" data-rkind="${kind}">${body}</div>`;
    if (s.break) return wrap(title('My day') + card('rest', 'Take a break') + local('resume', 'Back to my day', 'back'));
    if (kind === 'autism') {
      const rows = this.today(), first = rows[0];
      const now = !first?.time || toMin(first.time) <= nowMin();
      const list = rows.slice(0, now ? 3 : 2).map((x, i) =>
        `<div class="hp-card hp-rday${i ? '' : ' hp-current'}">${Paper.art(x.pic, i ? 'clamp(44px, 8vh, 78px)' : 'clamp(70px, 13vh, 126px)')}<span><small>${['Now', 'Next', 'Then'][i + (now ? 0 : 1)]}${x.time ? ' · ' + h(fmtTime(x.time)) : ''}</small><strong dir="auto">${h(x.text)}</strong></span></div>`
      ).join('');
      return wrap(title('My day') + (list || card('wake', 'No plan yet')) +
        btn('open-pics', 'My day in pictures', 'calendar', first ? 'hp-soft' : 'hp-main') +
        local('break', 'I need a break', 'pause', 'hp-alt') + local('stop', 'Stop', 'stop', 'hp-soft'));
    }
    const easy = kind === 'intellectual', live = OneStep.job();
    if (live !== s.source) {
      s.source = live; s.practice = null; s.paused = s.help = false;
      if (live) { s.finished = false; s.sequence = ''; }
    }
    // Practise only the pictures the person saved. Reminders and the picture board stay intact.
    if (easy && !live && (!s.practice || s.practice.pics)) {
      const pictures = this.today().filter(x => x.picture && (!x.time || toMin(x.time) <= nowMin()));
      const sequence = JSON.stringify(pictures);
      if (sequence !== s.sequence) {
        s.sequence = sequence; s.help = false;
        s.practice = pictures.length ? { name: 'My day', pics: pictures, steps: pictures.map(x => x.text), i: 0 } : null;
        if (pictures.length) s.finished = false;
      }
    }
    const job = s.practice || (s.kid && s.finished ? null : live);
    if (!job || !Number.isInteger(job.i) || job.i < 0 || !job.steps[job.i]) {
      const simple = easy || s.kid;
      return wrap(title(simple ? 'What do you want to do?' : 'One small step') +
        card(simple ? 'wash' : 'book', s.finished ? 'All done' : simple ? 'Choose one' : 'What do you want to do?') +
        (simple ? local('hands', 'Wash my hands', 'yes') + local('shoes', 'Put on shoes', 'go', 'hp-alt') :
          btn('ft-start', 'Choose a task', 'next', 'hp-main', 'data-k="one"')));
    }
    const x = P2.str(job.steps[job.i], 90);
    if (OneStep.NOT.test(x) || Meds.has(x)) return wrap(title('One small step') + card('hand', 'Ask someone you trust for help.') + btn('open-board', 'My words', 'talk'));
    const pic = job.pics?.[job.i]?.pic || job.pic || OneStep.pic(x), count = 'Step ' + (job.i + 1) + ' of ' + job.steps.length;
    const top = easy ? '' : title(P2.str(job.name, 50) || 'One small step') + `<p class="hp-note">${h(count)}</p><progress class="hp-meter" value="${job.i + 1}" max="${job.steps.length}" aria-label="${h(count)}"></progress>`;
    if (s.help) {
      const cue = /shoe/i.test(x) ? 'Find one shoe.' : /tooth|teeth/i.test(x) ? 'Find your toothbrush.' :
        /bag/i.test(x) ? 'Find your bag.' : /book/i.test(x) ? 'Find one book.' : 'Can someone help me?';
      return wrap(card(pic, cue, x) + local('resume', 'Try again', 'back') + local('stop', 'Stop', 'stop', 'hp-alt'));
    }
    return wrap(top + card(pic, x, s.paused ? 'Paused' : job.pics ? 'Practice' : '') + (s.paused ? local('resume', 'Resume', 'next') :
      local('done', 'Done', 'yes') + (easy ? local('help', 'Help me', 'talk', 'hp-alt') : local('pause', 'Pause', 'pause', 'hp-alt'))));
  },
  act(el) {
    const card = el.closest('.hp-routine'), s = this.sessions.get(State.get().person);
    if (!el.isConnected || !card || !s || s.kind !== card.dataset.rkind || window.Lock?.on || AskFit.locked() ||
        AskFit.S().parentMode || UI.tab !== 'ask' || Fit.isOpen() || s.kid !== AskFit.kid()) return;
    const k = el.dataset.rk;
    if (s.day !== todayKey() || (s.kind !== 'autism' && s.source !== OneStep.job())) return AskFit.paint();
    if (k === 'hands' || k === 'shoes') {
      s.practice = { name: k === 'hands' ? 'Wash my hands' : 'Put on shoes', pic: k === 'hands' ? 'wash' : 'shoes', steps: CalmProfiles.steps[k], i: 0 };
      s.finished = s.paused = s.help = false;
    } else if (k === 'done') {
      const j = s.practice || s.source;
      if (!j || s.paused || s.help) return;
      const next = j.i + 1 < j.steps.length ? { ...j, i: j.i + 1 } : null;
      if (s.practice || s.kid) s.practice = next;
      else OneStep.setJob(next);
      s.finished = !next;
    } else if (k === 'resume') s.break = s.help = s.paused = false;
    else if (k === 'help') s.help = true;
    else if (k === 'pause') s.paused = true;
    else if (k === 'break' || k === 'stop') {
      Speech.stop();
      if (window.Hands?.on) window.Hands.stop(); else if (Mic.active) Mic.listen();
      if (s.kind === 'autism' && k === 'stop') { s.break = false; return Act['hp-home'](); }
      if (s.kind === 'autism') s.break = k;
      else { s.help = false; s.practice = null; s.paused = true; }
    }
    AskFit.paint();
  }
};
Act['hp-routine'] = el => AskRoutine.act(el);

/* Personal tools open only from More on an idle Ask. All normal questions, active
   conversations, reminders, onboarding and the child's restricted menu keep their
   existing handlers. Never open a microphone or camera just because a card appears. */
const AskPanel = {
  opened: false,
  names: {vision:'Voice and large text',hearing:'Sign or type',deafblind:'Large text and typing',autism:'My day',mobility:'One large Talk button',intellectual:'Picture steps',speech:'My words',adhd:'One small step',reading:'Read or write',emotional:'Talk or take a break',chronic:'Ask for a seat'},
  needs() { return P2.arr(State.get()?.person?.needs).filter(k => Object.hasOwn(this.names,k)); },
  choice() {
    if (AskFit.S().parentMode) return 'parent';
    const n=this.needs(), chosen=AskFit.S().firstTask;
    if (n.includes('deafblind') || n.includes('vision') && n.includes('hearing')) return 'deafblind';
    if(n.includes(chosen)) return chosen;
    return ['vision','hearing','speech','autism','mobility'].find(k=>n.includes(k)) || n[0];
  },
  btn(a,label,i='',cls='hp-alt',data='') {
    return '<button type="button" class="'+cls+'" data-act="'+a+'" '+data+'>'+(i?Paper.icon(i):cls.includes('hp-sign')?Paper.icon('stop'):'')+'<span>'+h(label)+'</span></button>';
  },
  words: [['water','Water','I need water.'],['food','Food','I need food.'],['rest','Break','I need a break.']],
  clear() { this.phrase=''; this.ask=false; this.paused=false; this.full=false; },
  refresh() { AskFit.paint(); },
  card(kind) {
    const b=this.btn, title=s=>'<h2 class="hp-title">'+h(s)+'</h2>', note=s=>'<p class="hp-note">'+h(s)+'</p>';
    const type=b('md-type','Type a question','talk','hp-alt mdbox'), ask=title('How can I help?')+note('Try “Remind me about school tomorrow.”')+type;
    if(this.ask) return ask+b('hp-home','Back to my task','back','hp-soft');
    if(this.paused)return title('Take your time.')+note('Come back when you’re ready.')+b('hp-resume','Resume','next','hp-main');
    if(this.full)return '<p class="hp-display" dir="auto">'+h(this.phrase)+'</p>'+b('hp-close','Back','back','hp-alt');
    if(['parent','autism','intellectual','adhd'].includes(kind)) return AskRoutine.render(kind);
    if(kind==='vision')return title('What do you need?')+note('You can say “Read this” or “Find my keys”.')+
      '<div class="hp-row">'+b('ft-start','Read this','file','hp-alt','data-k="sees"')+b('ft-start','Find it','all','hp-alt','data-k="find"')+'</div>';
    if(kind==='mobility')return title('Take your time.')+note('I’ll wait for you.')+type;
    if(kind==='hearing'||kind==='deafblind'){
      const sign=b('sg-reply','Sign my reply','',kind==='hearing'?'hp-main hp-sign':'hp-alt hp-sign'),
        write=b('hp-write',kind==='hearing'?'Type a reply':'Type a message','talk',kind==='hearing'?'hp-alt mdbox':'hp-main mdbox'),
        cap=b('ft-start','Show live captions','talk','hp-alt','data-k="listens"');
      return title('Talk with staff')+note('See their words. Choose how to reply.')+
        (kind==='hearing'?sign+write:write+sign)+cap+b('sg-interpreter','Ask for an interpreter','people','hp-soft');
    }
    if(kind==='speech')return title('My words')+
      '<button class="hp-display" type="button" data-act="hp-show" aria-live="polite" dir="auto">'+h(this.phrase||'Choose a picture')+'</button>'+
      '<div class="hp-words">'+this.words.map(([i,s,t],j)=>'<button type="button" data-act="hp-phrase" data-i="'+j+'" aria-pressed="'+(this.phrase===t)+'">'+Paper.art(i,72)+'<span>'+s+'</span></button>').join('')+'</div>'+
      '<div class="hp-row">'+b('hp-type','Type my words','talk')+b('sg-reply','Sign','','hp-alt hp-sign')+'</div>'+
      (this.phrase?b('hp-show','Show to staff','people','hp-alt')+(AskFit.kid()?'':b('hp-say','Say it aloud','sound','hp-main')):b('open-board','More pictures','all','hp-main'));
    if(kind==='reading')return title('Read or write')+'<div class="hp-card hp-book">'+Paper.icon('file')+note('Choose a photo or add text.')+'</div>'+
       b('read-letter','Read a letter','file','hp-main')+b('ez-msg','Help me write','talk')+type;
    if(kind==='emotional')return note('I’m here with you.')+title('What would help right now?')+
      b('hp-chat','Talk with me','talk','hp-main')+b('hp-pause','Take a quiet break','pause')+b('hp-stop','Stop','stop','hp-soft');
    if(kind==='chronic')return title('I need a seat')+'<p class="hp-display">Please help me find a place to sit.</p>'+
      b('hp-seat','Show to staff','people','hp-main')+b('hp-pause','Pause','pause')+type;
    return ask;
  },
  remove(root) {
    if(!root?.hasAttribute('data-hp'))return;
    delete root.dataset.hp; delete root.dataset.hpMic; document.body.classList.remove('hp-personal');
    for (const el of root.querySelectorAll('.hp-top,.hp-foot,#mdGo.hp-body'))el.remove();
    this.clear();
  },
  draw(root) {
    const kind=this.choice(), S=AskFit.S(), n=this.needs(), parent=kind==='parent', b=this.btn;
    if(!kind) return false;
    const stamp=JSON.stringify([kind,n,State.get().person.name,State.get().person.age]);
    if(this.stamp!==stamp){this.clear();this.stamp=stamp;}
    this.quiet=!parent&&(n.includes('hearing')||n.includes('deafblind')||AskFit.kid());
    if (!root.hasAttribute('data-hp')) {
      $('#mdGo',root)?.remove(); $('#mdPill',root)?.remove();
      root.insertAdjacentHTML('afterbegin','<div class="hp-top"></div><div id="mdGo" class="hp-body"></div>');
      root.insertAdjacentHTML('beforeend','<div class="hp-foot"></div>');
    }
    $('#ftGo',root)?.remove();
    document.body.classList.toggle('hp-personal',true); root.dataset.hp=kind;
    root.dataset.hpMic=String(!this.paused&&!this.quiet&&(this.ask||['vision','mobility'].includes(kind)));
    const head='<button class="hp-home" type="button" data-act="hp-home"><img alt="" src="'+LOGO_FULL+'">Himma</button>'+
     (parent?'<span>Parent mode</span>'+b('md-parent-tog','Switch','','hp-switch'):
       '<button type="button" data-act="hp-voice" class="hp-switch">'+Quiet.inside()+'</button>');
    let main=this.card(kind);
    if(!parent&&!this.full&&!this.paused&&!this.ask&&n.length>1&&kind!=='deafblind'){
      if(n.includes('hearing')&&!['hearing','speech'].includes(kind))main+='<div class="hp-row">'+b('sg-reply','Sign','','hp-alt hp-sign')+b('hp-write','Type','talk')+'</div>';
      if(n.includes('autism')&&kind==='hearing')main+=b('md-day','My day','calendar','hp-alt');
      main+=b('hp-layout','Change first task','tune','hp-soft');
    }
    const footer=b('md-more',parent?'More for parents':'More','all','hp-soft')+b('open-ecard','Emergency','help','hp-soft');
    for(const [selector,html] of [['.hp-top',head],['#mdGo',main],['.hp-foot',footer]]) {
      const el=$(selector,root);
      if(el._panel===html)continue;
      const focus=el.contains(document.activeElement)?document.activeElement:null;
      el.innerHTML=html;el._panel=html;
      if (selector==='.hp-top' && !parent) Quiet.mark($('[data-act=hp-voice]',el));
      if(focus) {
        const next=[...el.querySelectorAll('button')].find(q=>q.dataset.act===focus.dataset.act&&q.dataset.i===focus.dataset.i);
        if(next)next.focus({preventScroll:true});else{el.tabIndex=-1;el.focus({preventScroll:true});}
      }
    }
    return true;
  },
  menu() {
    if(AskFit.locked() || !AskFit.kind() || UI.tab!=='ask')return '';
    const b=this.btn;
    if(!this.opened)return '<div class="hp-tools">'+b('hp-panel','My tools','all')+'</div>';
    return '<div class="hp-tools">'+(AskFit.S().parentMode?'':b('hp-layout','Change layout','tune'))+
      b('hp-open-ask','Ask a question','talk')+
      ['Today','Community','Services','Family'].map(x=>b('hp-nav',x,'','hp-alt','data-tab="'+x.toLowerCase()+'"')).join('')+'</div>';
  },
  layout() {
    if(AskFit.locked()||AskFit.S().parentMode)return;
    const b=this.btn, n=this.needs(), choices=this.choice()==='deafblind'?['deafblind']:n;
    UI.sheet('What should come first?', '<div class="hp-tools hp-options">'+choices.map(k=>b('hp-choose',this.names[k],this.choice()===k?'yes':'','hp-alt','data-kind="'+k+'"')).join('')+
      b('hp-profile','Choose support','people')+b('hp-original','Change back','back')+'</div>');
  }
};
for(const [obj,key] of [[Fit,'help'],[AskFit,'page']]){
  const old=obj[key]; obj[key]=function(){const s=old.apply(this,arguments);return s.replace('</div>',m=>m+AskPanel.menu());};
}
function hpLeave(next) {
  if(AskFit.locked())return;
  if(Fit.isOpen())Fit.close();
  if(UI.sheetOpen)UI.closeSheet();
  setTimeout(()=>{if(!AskFit.locked())next();},100);
}
Act['hp-write']=()=>Sign.open('write');
Act['hp-panel']=()=>hpLeave(()=>{
  if(UI.tab!=='ask' || !AskFit.kind() || AskFit.locked())return;
  AskPanel.opened=true; AskPanel.refresh();
  $('.hp-top .hp-home')?.focus({preventScroll:true});
});
Act['hp-home']=()=>{
  if(AskFit.locked())return;
  Speech.stop(); AskPanel.opened=false; AskPanel.clear(); AskFit.fresh();
  $('#bigMic')?.focus({preventScroll:true});
};
Act['hp-voice']=()=>{Act['read-screen'](); AskPanel.refresh();};
Act['hp-nav']=el=>{const tab=el.dataset.tab;if(['today','community','services','family'].includes(tab))hpLeave(()=>UI.go(tab));};
Act['hp-layout']=()=>hpLeave(()=>AskPanel.layout());
Act['hp-profile']=()=>hpLeave(()=>Person.open());
Act['hp-original']=()=>hpLeave(()=>AskFit.back());
Act['hp-choose']=el=>{const k=el.dataset.kind;if(AskFit.locked()||!AskPanel.needs().includes(k)&&!(k==='deafblind'&&AskPanel.choice()===k))return;
  AskFit.S().firstTask=k;State.save();UI.closeSheet();AskPanel.clear();AskFit.fresh();};
Act['hp-open-ask']=()=>hpLeave(()=>Act['md-type']());
Act['hp-chat']=()=>Act['md-type']();
Act['hp-pause']=()=>{Speech.stop();AskPanel.paused=true;AskPanel.refresh();};
Act['hp-stop']=()=>{Speech.stop();AskPanel.clear();AskPanel.ask=true;AskPanel.refresh();};
Act['hp-resume']=()=>{AskPanel.paused=false;AskPanel.refresh();};
Act['hp-phrase']=el=>{const w=AskPanel.words[+el.dataset.i];if(w){AskPanel.phrase=w[2];AskPanel.refresh();}};
Act['hp-seat']=()=>{AskPanel.phrase='Please help me find a place to sit.';Act['hp-show']();};
Act['hp-show']=()=>{if(!AskPanel.phrase)return Act['hp-type']();AskPanel.full=true;AskPanel.refresh();};
Act['hp-close']=()=>{AskPanel.full=false;AskPanel.refresh();};
Act['hp-say']=()=>{if(!AskFit.kid()&&!AskFit.locked()&&AskPanel.phrase)Board.say(AskPanel.phrase);};
Act['hp-type']=()=>{
  if(AskFit.locked())return;
  UI.sheet('Type my words','<textarea id="hpInput" class="input" rows="3" maxlength="300" dir="auto" aria-label="My words"></textarea>',
   [{label:'Cancel'},{label:'Use these words',cls:'primary',onClick:()=>{const s=$('#hpInput')?.value.trim();if(s){AskPanel.phrase=s;AskPanel.refresh();}}}]);
  const field=$('#hpInput');if(field){field.value=AskPanel.phrase||'';field.focus();}
};
