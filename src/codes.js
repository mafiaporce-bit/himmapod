/* Himmapod — HimmaPOD codes. A guest has 10 tasks a day with Himma, a phone with a code 50. No account, no e-mail, no password.
   The server counts and decides (netlify/lib/codes.mjs). This file only asks and shows:
   • Codes.choose(done)  the first page "How do you want to start?" (start.js opens it and goes on in done)
   • Codes.enter(then)   type a code · Codes.full(limit, then) "That's all for today" · Codes.need(then) "to share you need a code"
   • Settings, "HimmaPOD code"; and Help and about, "Only for the app owner": My codes and Offers check (Owner)
   When the server has no codes (Codes.on === false) nothing here is shown, and everybody may do everything as before.
   The code is in settings.podCode: not in family sharing, not in a backup file, not in what the AI gets. The owner's key is only in OWNER_LS.
   Emergency, "I'm lost", reminders and benefits never look at any of this. */
Object.assign(STR.en, {
  cdHow: 'How do you want to start?', cdGuest: 'Guest', cdWith: 'With a code', cdG1: 'Benefits, offers and parking', cdG2: 'Reminders, emergency, I’m lost', cdTasks: '*{n} tasks a day* with Himma', cdC1: 'Everything a guest has', cdC2: 'Himma’s natural voice', cdC3: 'Post in Community', cdHave: 'I have a code', cdFree: 'Free. No email, no password.',
  cdYour: 'Your HimmaPOD code', cdNo: 'You don’t have a code yet?', cdAskMe: 'Ask me. It is free.', cdWa: 'Ask on WhatsApp', cdNext: 'Next', cdAsGuest: 'Start as guest', cdLater: 'Not now', cdLook: 'A code looks like {code}.', cdWaText: 'Hello, can I have a HimmaPOD code? My name is ', cdNoWa: 'Codes cannot be asked for right now. Please try again another day.', cdOpenWa: 'Open WhatsApp', cdNet: 'This needs the internet. Please try again.',
  cdBad_unknown: 'I do not know this code. Please check it.', cdBad_stopped: 'This code was stopped. Please ask for a new one.', cdBad_phones: 'This code is on {n} phones already.', cdBad_wait: 'Too many tries. Please wait one hour.', cdOk: 'Your code works. You have {n} tasks a day.',
  cdAll: 'That’s all for today', cdAllG: 'You used your {n} tasks. Tomorrow you get {n} new ones. Everything else still works.', cdAllC: 'Your code used its {n} tasks. Tomorrow there are {n} new ones. Everything else still works.', cdAllS: 'Many people used Himma on this internet connection today. You can go on tomorrow. Everything else still works.', cdMore: 'Do you want more?', cdAsk1: 'Ask for one', cdTom: 'Tomorrow is fine',
  cdNeedT: 'Share with families', cdNeed: 'To share with families you need a HimmaPOD code.', cdNeedS: 'It is free. You can read everything without a code.',
  cdRow: 'HimmaPOD code', cdRowG: 'Guest, {n} tasks a day', cdRowC: '{code}, {n} tasks a day', cdUsed: '{a} of {b} tasks used today', cdShared: 'All phones with this code share these tasks.', cdStopped: 'Your code {code} does not work any more. You are a guest now.', cdRemove: 'Remove the code', cdRemoveQ: 'You are a guest then, with {n} tasks a day. Nothing on this phone is lost.', cdOther: 'Another code', cdGone: 'The code is removed.',
  cdCountT: 'How tasks are counted', cdCount: 'One question, one letter, one plan or one whole job is one task. To count them, the app sends a random number for this phone. It does not say who you are.',
  cdOwner: 'Only for the app owner', cdKey: 'Owner key', cdKeyS: 'You type it once. It stays on this phone.', cdKeyBad: 'This key is not right.', cdKeyWait: 'Too many tries. Please wait a few minutes.', cdKeyOff: 'This is not switched on. Add OWNER_KEY (16 letters or more) and OWNER_WHATSAPP in Netlify first.', cdForget: 'Forget the key on this phone',
  cdMine: 'My codes', cdMineS: 'Make, send and stop codes', cdMineNo: 'No codes yet.', cdTasksN: '{n} tasks today', cdTasks1: '1 task today', cdWorks: 'Works', cdStop: 'Stopped', cdSee: 'You see only the number of tasks, never what they wrote.', cdMake: 'Make a new code', cdFor: 'Who is it for?', cdForPh: 'Family 1', cdForS: 'Only you see this name.', cdForL: 'For', cdTodayL: 'Tasks today', cdPhonesL: 'Phones', cdOf: '{a} of {b}', cdSendWa: 'Send on WhatsApp', cdStopIt: 'Stop this code', cdStartIt: 'Let it work again', cdSendText: 'Hello! This is your HimmaPOD code: {code}\nOpen {site} and tap "I have a code". It is free.',
  ocT: 'Offers check', ocS: 'Are the offers still the same?', ocSame: '{n} are the same', ocSame1: '1 is the same', ocToday: 'Checked today', ocOn: 'Checked {date}', ocNever: 'Not checked yet', ocCh: '{n} have changed', ocCh1: '1 has changed', ocNew: '{name}: the page says something new', ocOff: '{name}: the page did not open two times', ocFam: 'Families see "Please check first" until you decide.', ocQ: 'Keep this offer?', ocKeep: 'Keep', ocRem: 'Remove', ocPage: 'Open the page', ocNone: 'Nothing to decide.', ocOffN: '{n} pages did not open. They are tried again next week.', ocOff1: '1 page did not open. It is tried again next week.', ocGone: 'Removed offers', ocBack: 'Show again', ocNow: 'Check now', ocBusy: 'Checking… {a} of {b}', ocFirst: 'Please check first',
});
const OWNER_LS = 'himma.owner', OC_LS = 'himma.offers.check';
try { if (!localStorage.getItem(LS_KEY)) [OWNER_LS, OC_LS].forEach(k => localStorage.removeItem(k)); } catch (e) { }   // "Delete everything" was used: these two go too

const Codes = {
  on: null, G: 10, C: 50, P: 3, state: '', used: 0, busy: null, view: '', first: false, then: null, el: null, shown: 0, bad: '', text: '',
  KEY: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3"/></svg>',
  code() { return P2.str(State.get()?.settings.podCode, 12); },
  has() { return !!this.code() && !['stopped', 'unknown'].includes(this.state); },
  guest() { return this.on === true && !this.has(); },
  /** may this phone post? The server decides again. */
  async may() { if (this.on === null) await this.soon(3000); return !this.guest(); },
  url() { return CMap.url().replace(/map$/, 'codes'); },
  /** what goes with every question to the server: the random number of this phone, and the code. force = before the first start is finished. */
  headers(force) { const st = State.get(); if (!st || this.on === false) return {}; const d = st.mapDevice || (st.onboarded || force ? CMap.device() : ''), c = this.code(); return { ...(d ? { 'x-himma-device': d } : {}), ...(d && c ? { 'x-himma-code': c } : {}) }; },
  async api(query, body, more = {}, ms = 15000) {
    let r, j = null; try { r = await Agent.fetchT(this.url() + query, { method: body ? 'POST' : 'GET', headers: { ...Agent.headers(), ...this.headers(!!body), ...more, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }, ms); j = await r.json(); } catch (e) { throw new Error('off'); }
    if (!r.ok || !j || !j.ok) { const e = new Error(j?.error || 'off'); e.why = j?.why || ''; e.status = r.status; throw e; } return j;
  },
  /** asked once when the app starts, and again when someone looks at their code */
  load(force) {
    if (this.busy) return this.busy; if (!force && this.on !== null) return Promise.resolve(); const n = v => Math.max(1, Math.min(9999, parseInt(v, 10) || 1));
    return (this.busy = (async () => { try { const j = await this.api(this.headers()['x-himma-device'] ? '?me=1' : '', null, {}, 8000); if (j.service === 'himma-codes') { this.on = j.on === true; this.G = n(j.guest); this.C = n(j.code_tasks); this.P = n(j.phones); if (this.on) { this.state = this.code() ? P2.str(j.code, 10) : ''; this.used = Math.max(0, parseInt(j.used, 10) || 0); } } } catch (e) { } this.busy = null; })());
  },
  soon(ms) { return Promise.race([this.load(), new Promise(f => setTimeout(f, ms))]); },
  bold(k, o) { return h(t(k, o)).replace(/\*([^*]+)\*/, '<b>$1</b>'); },

  /* ---------- the big pages ---------- */
  isOpen() { return !!this.view; },
  show(view, then, first) {
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'cdv'; this.el.setAttribute('role', 'dialog'); this.el.setAttribute('aria-modal', 'true'); this.el.setAttribute('aria-labelledby', 'cdT'); document.body.append(this.el); }
    if (!this.view) { this.back = document.activeElement; if (!first) Overlays.push('cdv'); } this.view = view; this.then = then || null; this.first = !!first; this.bad = ''; this.text = ''; Speech.stop(); this.paint(); this.el.classList.add('show'); this.el.classList.toggle('first', this.first); this.el.scrollTop = 0; $('#cdT').focus({ preventScroll: true });
  },
  /** ok = go on with what the person wanted */
  close(ok) {
    if (!this.view) return; const f = this.then, first = this.first; this.view = ''; this.then = null; this.el.classList.remove('show'); this.el.replaceChildren(); if (Overlays.stack.includes('cdv')) { Overlays.stack.splice(Overlays.stack.lastIndexOf('cdv'), 1); Overlays.ask(); }
    if (this.back?.isConnected) try { this.back.focus({ preventScroll: true }); } catch (e) { } if (f && (ok || first)) f(); else if (State.get().onboarded && !UI.sheetOpen) UI.render();
  },
  /** the first page goes away without an answer: Back to the welcome page */
  hide() { if (!this.view) return; this.view = ''; this.then = null; this.first = false; this.el.classList.remove('show', 'first'); this.el.replaceChildren(); },
  /** Back: from typing a code to the first page. The first page itself is closed by Start.back (start.js). */
  goBack() { if (!this.view) return false; if (this.first) { if (this.view === 'choose') return false; this.view = 'choose'; this.bad = ''; this.paint(); $('#cdT').focus({ preventScroll: true }); return true; } this.close(); return true; },
  page() {
    const yes = l => l.map(x => `<li>${ICON.check}<span>${x}</span></li>`).join(''), B = (act, k, c = '') => `<button class="btn ${c}" data-act="${act}"><span>${h(t(k))}</span></button>`;
    if (this.view === 'choose') return `<h1 id="cdT" tabindex="-1">${h(t('cdHow'))}</h1><section class="cdg"><h2>${h(t('cdGuest'))}</h2><ul>${yes([h(t('cdG1')), h(t('cdG2')), this.bold('cdTasks', { n: this.G })])}</ul></section><section class="cdg on"><h2>${h(t('cdWith'))}</h2><ul>${yes([h(t('cdC1')), this.bold('cdTasks', { n: this.C }), h(t('cdC2')), h(t('cdC3'))])}</ul></section>
      <div class="cdlow"><div class="cdtwo">${B('cd-have', 'cdHave', 'primary')}${B('cd-guest', 'cdGuest')}</div><p>${h(t('cdFree'))}</p></div>`;
    if (this.view === 'enter') return `<i class="cdbig">${this.KEY}</i><h1 id="cdT" tabindex="-1">${h(t('cdYour'))}</h1><input class="input" id="cdIn" dir="ltr" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="STAR-00000" aria-label="${h(t('cdYour'))}" value="${h(this.text)}"><p class="cdbad" id="cdBad" role="alert">${h(this.bad)}</p><p class="cdsoft">${h(t('cdNo'))}<br>${h(t('cdAskMe'))}</p><button class="btn block cdwa" data-act="cd-ask"><span>${h(t('cdWa'))}</span></button>
      <div class="cdlow"><div class="cdtwo">${B('cd-next', 'cdNext', 'primary')}${B('cd-guest', this.first ? 'cdAsGuest' : 'cdLater')}</div></div>`;
    const c = this.lim, x = c.limit === 'code'; return `<img class="cdstar" src="${LOGO_FULL}" alt=""><h1 id="cdT" tabindex="-1">${h(t('cdAll'))}</h1><p class="cdsoft big">${h(this.allText(c))}</p>
      <div class="cdlow">${x ? '' : `<h2>${h(t('cdMore'))}</h2><div class="cdtwo">${B('cd-have', 'cdHave', 'primary')}<button class="btn cdwa" data-act="cd-ask"><span>${h(t('cdAsk1'))}</span></button></div>`}<button class="btn block" data-act="cd-close"><span>${h(t('cdTom'))}</span></button></div>`;
  },
  paint() { if (this.view) this.el.scrollTop = 0, this.el.innerHTML = `<div class="cdin ${this.view}">${this.page()}</div>`; },

  /** the first start. done() is called once: as a guest, with a code, or at once when this server has no codes (or cannot be reached). */
  async choose(done, still) { if (this.on === null) await this.soon(2500); if (this.view || still && !still()) return; if (this.on !== true || this.has()) { if (done) done(false); return; } this.show('choose', done && (() => done(true)), true); },   // still = is the person still on that page?
  enter(then) { this.show('enter', then); if (!/Mobi|Android/i.test(navigator.userAgent)) $('#cdIn').focus(); },
  allText(c) { return c.limit === 'code' ? t('cdAllC', { n: c.max || this.C }) : c.shared ? t('cdAllS') : t('cdAllG', { n: c.max || this.G }); },
  /** "That's all for today": limit = 'guest' or 'code' (or the answer of the server). then = go on with the same thing when a code was added. */
  full(limit, then) { this.lim = typeof limit === 'string' ? { limit } : { limit: limit.limit, max: limit.max, shared: limit.shared }; this.shown = Date.now(); if (this.first && this.view) return; this.show('full', then); },
  async next() {
    if (this.wait) return; const x = latin($('#cdIn')?.value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), m = /^([A-Z]{3,6})(\d{5})$/.exec(x), say = (k, o) => { this.bad = t(k, o); const e = $('#cdBad'); if (e) e.textContent = this.bad; $('#cdIn')?.focus(); };
    if (!m) { say('cdLook', { code: 'STAR-48213' }); return; } this.wait = true; const b = $('#cdv [data-act=cd-next]'); if (b) b.disabled = true;
    try {
      const j = await this.api('', { enter: `${m[1]}-${m[2]}` }), code = P2.str(j.code, 12); if (!/^[A-Z]{3,6}-\d{5}$/.test(code)) throw new Error('off'); State.get().settings.podCode = code; this.state = 'ok'; this.on = true; this.C = parseInt(j.max, 10) || this.C; this.used = parseInt(j.used, 10) || 0; State.saveNow();
      this.changed(); this.close(true); UI.toast(t('cdOk', { n: this.C }), 5000);
    } catch (e) { say(['unknown', 'stopped', 'phones', 'wait'].includes(e.why) ? 'cdBad_' + e.why : 'cdNet', { n: this.P }); } finally { this.wait = false; if (b) b.disabled = false; }
  },
  /** the voice depends on the code, so it is asked again */
  changed() { Natural.on = null; Natural.halt(); if (State.get().onboarded) Natural.check(true).then(() => { if (UI.tab === 'family' && !UI.sheetOpen && !this.view) UI.render(); }); },
  /** the number comes from the server only now, after the tap */
  async ask(b) {
    if (this.asking) return; this.asking = true; if (b) b.disabled = true; let n = '';
    try { n = P2.str((await this.api('?contact=1')).whatsapp, 15); } catch (e) { UI.toast(t('cdNet'), 5000); n = null; } finally { this.asking = false; if (b) b.disabled = false; }
    if (n === null) return; if (!/^\d{8,15}$/.test(n)) { UI.toast(t('cdNoWa'), 6000); return; } const url = `https://wa.me/${n}?text=${encodeURIComponent(t('cdWaText'))}`;
    if (window.HimmaAndroid) { location.href = url; return; } const w = window.open(url, '_blank'); if (w) { try { w.opener = null; } catch (e) { } } else UI.toast(t('cdWa'), 9000, { label: t('cdOpenWa'), fn: () => { location.href = url; } });   // the browser stopped the new page: one more tap opens it
  },
  /** a kind line when a guest wants to post */
  need(then) { UI.sheet(t('cdNeedT'), `<div class="cdneed"><i class="cdbig">${this.KEY}</i><p class="q">${h(t('cdNeed'))}</p><p class="cdsoft">${h(t('cdNeedS'))}</p><div class="cdtwo"><button class="btn primary" data-act="cd-need-yes"><span>${h(t('cdHave'))}</span></button><button class="btn cdwa" data-act="cd-ask"><span>${h(t('cdAsk1'))}</span></button></div></div>`, []); this.after = then || null; },

  /* ---------- Settings ---------- */
  rowNote() { return this.has() ? t('cdRowC', { code: this.code(), n: this.C }) : t('cdRowG', { n: this.G }); },
  mine() {
    const box = () => { const c = this.has(); return `<div class="cdneed"><i class="cdbig">${this.KEY}</i><p class="q" dir="auto">${h(c ? this.code() : t('cdGuest'))}</p><p class="cdsoft">${h(t('cdUsed', { a: Math.min(this.used, c ? this.C : this.G), b: c ? this.C : this.G }))}${c ? '<br>' + h(t('cdShared')) : ''}</p>${!c && this.code() ? `<p class="cdsoft">${h(t('cdStopped', { code: this.code() }))}</p>` : ''}</div>${noteBox(t('cdCountT'), h(t('cdCount')))}`; };
    const c = this.has(); UI.sheet(t('cdRow'), `<div id="cdMine">${box()}</div>`, c ? [{ label: t('cdRemove'), onClick: () => { setTimeout(() => this.remove(), 280); } }, { label: t('cdOther'), onClick: () => { setTimeout(() => this.enter(), 280); } }] : [{ label: t('cdHave'), cls: 'primary', onClick: () => { setTimeout(() => this.enter(), 280); } }, { label: t('cdAsk1'), cls: 'cdwa', keep: true, onClick: () => { this.ask(); } }]);
    this.load(true).then(() => { const e = $('#cdMine'); if (!e) return; if (this.has() !== c) { this.mine(); return; } e.innerHTML = box(); });
  },
  async remove() { if (!await UI.confirm(t('cdRemove'), t('cdRemoveQ', { n: this.G }), t('cdRemove'), 'primary')) return; this.api('', { leave: true }).catch(() => { }); delete State.get().settings.podCode; this.state = ''; State.saveNow(); this.changed(); UI.toast(t('cdGone')); UI.render(); },
};
Object.assign(Act, {
  'cd-have': () => { Codes.view = 'enter'; Codes.paint(); $('#cdT').focus({ preventScroll: true }); },
  'cd-guest': () => Codes.close(), 'cd-close': () => Codes.close(), 'cd-next': () => Codes.next(), 'cd-ask': el => Codes.ask(el), 'cd-mine': () => Codes.mine(), 'cd-need-yes': () => { const f = Codes.after; UI.closeSheet(); setTimeout(() => Codes.enter(f), 280); },
});
document.addEventListener('keydown', e => {   // the big page is on top: Tab stays in it, Escape goes back, Enter sends the code
  if (!Codes.view || $('#ecard.show, #lost.show')) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); Codes.goBack(); return; } if (e.key === 'Enter' && e.target.id === 'cdIn') { e.preventDefault(); Codes.next(); return; }
  if (e.key !== 'Tab') return; const f = [...Codes.el.querySelectorAll('button,input')].filter(x => !x.disabled), i = f.indexOf(document.activeElement); e.stopImmediatePropagation(); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
}, true);
document.addEventListener('input', e => { if (e.target.id === 'cdIn') { Codes.text = e.target.value; Codes.bad = ''; const b = $('#cdBad'); if (b) b.textContent = ''; } });
window.addEventListener('popstate', () => { if (Codes.view && !Codes.first && !Overlays.stack.includes('cdv')) Codes.goBack(); });   // nav.js took the step away
if (window.HimmaNative) { const b = HimmaNative.back; HimmaNative.back = function () { if (Codes.view && !Codes.first && !$('#ecard.show, #lost.show')) return Codes.goBack(); return b.apply(this, arguments); }; }

/* ---------- with every question to the server ---------- */
{ const x = Agent.headers; Agent.headers = function () { return { ...x.apply(this, arguments), ...Codes.headers() }; }; }
{ const x = Agent.call; Agent.call = async function (p) {
  try { return await x.apply(this, arguments); } catch (e) {
    if (!e.limit) throw e; e.message = `${t('cdAll')}. ${Codes.allText(e)}`; e.server = true; e.status = 0;   // everywhere: this sentence, not "the AI is busy"
    if (e.limit === 'guest' && Codes.code()) Codes.load(true);   // the code was stopped meanwhile
    const m = p.task === 'mission' ? Mission.list().find(y => y.id.replace(/\d/g, d => 'ghijklmnop'[d]) === p.job) : null, chat = p.task === 'chat';
    if (!chat || Date.now() - Codes.shown > 600000) setTimeout(() => Codes.full(e, m ? () => Codes.goOn(m.id) : chat ? () => { UI.go('ask'); const i = $('#askInput'); if (i && !i.value) { i.value = P2.str(p.message, 3000); Easy.typed(); } } : null), 60); throw e;
  } }; }
/** the job waits as it is, with every step it did. With a code it goes on from there. */
Codes.goOn = id => { const m = Mission.get(id); if (!m || m.status !== 'error') return; m.status = 'running'; delete m.err; Mission.save(); Mission.paint(id); if (UI.tab === 'ask') UI.render(); Mission.run(id); };
/* the code and the number of this phone stay when a backup is opened or the demo starts, and never come from a file */
{ const x = State.reset; State.reset = function (n, check) { const st = State.get(), dev = st?.mapDevice, code = st?.settings.podCode; if (n && isObj(n.settings) && 'podCode' in n.settings) { n = { ...n, settings: { ...n.settings } }; delete n.settings.podCode; } const r = x.call(this, n, check), now = State.get(); if (dev) now.mapDevice = dev; if (code) now.settings.podCode = code; if (dev || code) State.saveNow(); return r; }; }

/* ---------- sharing with families needs a code: said before someone writes, not after ---------- */
{ const gate = (o, k, when = () => true) => { const x = o[k]; o[k] = function () { const go = () => x.apply(this, arguments); if (!when.apply(this, arguments)) return go(); if (Codes.on === null) return Codes.may().then(y => y ? go() : Codes.need(go)); return Codes.guest() ? Codes.need(go) : go(); }; };
  gate(Act, 'cm-new'); gate(Act, 'cm-topic'); gate(Act, 'cm-mic', () => !Mic.active); gate(Comm, 'start', (k, x, from) => from !== 'places'); gate(Comm, 'post'); gate(Offers, 'form'); gate(Act, 'cmap-add'); gate(Park, 'startAdd'); gate(Park, 'send');   // from Places: a place may be saved for me only, so that asks at the end
  const c = Comm.park; Comm.park = async function () { if (await Codes.may()) return c.apply(this, arguments); };
  [CMap, Park].forEach(o => { const x = o.call; o.call = async function () { try { return await x.apply(this, arguments); } catch (e) { if (e.why === 'code') { e.message = t('cdNeed'); Codes.load(true).then(() => { if (Codes.guest()) Codes.need(); }); } throw e; } }; }); }   // the code was stopped since the app started

/* ---------- the owner: My codes, Offers check ---------- */
const Owner = {
  codes: null, rep: null, err: '', busy: '',
  key() { try { return localStorage.getItem(OWNER_LS) || ''; } catch (e) { return ''; } },
  put(k) { try { if (k) localStorage.setItem(OWNER_LS, k); else localStorage.removeItem(OWNER_LS); } catch (e) { } },
  async api(body, key) { try { return await Codes.api('', body, { 'x-owner-key': key || this.key() }, 60000); } catch (e) { if (e.why === 'key' && !key) this.put(''); this.err = { key: 'cdKeyBad', wait: 'cdKeyWait', off: 'cdKeyOff' }[e.why] || 'cdNet'; throw e; } },
  is(k) { return UI.tab === 'family' && Easy.sub === k; },
  paint() { if (UI.tab !== 'family' || !/^cd-/.test(Easy.sub)) return; const y = scrollY; UI.renderFamily(); scrollTo(0, y); },
  async open() { const i = $('#cdKey'), k = (i?.value || '').trim(); if (!k || this.busy) return; this.busy = 'key'; this.err = ''; this.paint(); try { await this.api({ action: 'check' }, k); this.put(k); } catch (e) { } this.busy = ''; this.paint(); if (this.key() && /^cd-(codes|offers)$/.test(Easy.sub)) this.load(Easy.sub.slice(3)); },
  /** reads the list again whenever the page is opened */
  async load(what) { if (this.busy) return; this.busy = what; this.err = ''; try { const j = await this.api({ action: what === 'codes' ? 'list' : 'offers' }); if (what === 'codes') this.codes = P2.arr(j.codes); else this.rep = j; } catch (e) { } this.busy = ''; this.paint(); },
  html(sub) {
    const err = this.err ? `<p class="cdbad" role="alert">${h(t(this.err))}</p>` : '', spin = '<p class="cmnone"><span class="spin"></span></p>';
    if (!this.key()) return `<div class="cdkey"><label class="lbl" for="cdKey">${h(t('cdKey'))}</label><input class="input" id="cdKey" type="password" dir="ltr" autocomplete="off" maxlength="200"><p class="ezfoot">${h(t('cdKeyS'))}</p>${err}<button class="btn block primary" data-act="cd-key" ${this.busy ? 'disabled' : ''}><span>${h(t('cdNext'))}</span></button></div>`;
    if (sub === 'cd-owner') return `<div class="ezlist">${Easy.row({ sub: 'cd-codes', icon: Codes.KEY, c: 'cdk', title: t('cdMine'), note: t('cdMineS') })}${Easy.row({ sub: 'cd-offers', icon: Offers.svg('fun'), c: 'cdo', title: t('ocT'), note: t('ocS') })}</div><button class="btn block" data-act="cd-forget"><span>${h(t('cdForget'))}</span></button>`;
    if (sub === 'cd-codes') { if (!this.codes) return err || spin; const l = this.codes;
      return `${l.length ? `<div class="ezlist">${l.map(c => Easy.row({ act: 'cd-code', id: c.code, icon: Codes.KEY, c: 'cdk', title: c.code, note: [c.who, c.today === 1 ? t('cdTasks1') : t('cdTasksN', { n: c.today })].filter(Boolean).join(' · '), end: `<span class="cdst ${c.stopped ? '' : 'on'}">${h(t(c.stopped ? 'cdStop' : 'cdWorks'))}</span>` })).join('')}</div>` : `<p class="ezfoot">${h(t('cdMineNo'))}</p>`}${err}<p class="ezfoot">${h(t('cdSee'))}</p><button class="btn block primary cdnew" data-act="cd-new">${Easy.I.plus}<span>${h(t('cdMake'))}</span></button>`; }
    const r = this.rep; if (!r) return err || spin; const day = r.at ? localKey(r.at) : '', ch = P2.arr(r.changed), c = ch[0], off = P2.arr(r.off).length, gone = P2.arr(r.removed), row = (cls, title, note) => `<div class="ezrow solo ${cls}"><span class="ezi cdo">${Offers.svg('fun')}</span><span class="ezt"><b>${h(title)}</b><span dir="auto">${h(note)}</span></span></div>`;
    return `${row('', !day ? t('ocT') : r.same === 1 ? t('ocSame1') : t('ocSame', { n: r.same }), !day ? t('ocNever') : day === todayKey() ? t('ocToday') : t('ocOn', { date: fmtDate(day) }))}${c ? row('cdwarn', ch.length === 1 ? t('ocCh1') : t('ocCh', { n: ch.length }), t(c.why === 'off' ? 'ocOff' : 'ocNew', { name: c.name })) : ''}
      ${c ? `${P2.arr(c.news).length ? `<ul class="cdnews">${c.news.map(x => `<li dir="auto">${h(x)}</li>`).join('')}</ul>` : ''}${/^https:\/\//.test(c.url) ? `<a class="btn block" target="_blank" rel="noopener" href="${h(c.url)}">${ICON.map}<span>${h(t('ocPage'))}</span></a>` : ''}<p class="ezfoot">${h(t('ocFam'))}</p><h2 class="cdq">${h(t('ocQ'))}</h2><div class="cdtwo"><button class="btn primary" data-act="cd-oc" data-v="keep" data-id="${h(c.id)}"><span>${h(t('ocKeep'))}</span></button><button class="btn" data-act="cd-oc" data-v="remove" data-id="${h(c.id)}"><span>${h(t('ocRem'))}</span></button></div>` : r.checked ? `<p class="ezfoot">${h(t('ocNone'))}</p>` : ''}
      ${off ? `<p class="ezfoot">${h(off === 1 ? t('ocOff1') : t('ocOffN', { n: off }))}</p>` : ''}${err}<button class="btn block cdnow" data-act="cd-check" ${this.busy ? 'disabled' : ''}><span id="ocGo">${h(this.busy === 'check' ? t('ocBusy', { a: this.did || 0, b: r.total }) : t('ocNow'))}</span></button>
      ${gone.length ? `<h2 class="ezh">${h(t('ocGone'))}<em>${gone.length}</em></h2><div class="ezlist">${gone.map(x => `<div class="ezrow"><span class="ezt"><b dir="auto">${h(x.name)}</b></span><button class="btn sm" data-act="cd-oc" data-v="back" data-id="${h(x.id)}">${h(t('ocBack'))}</button></div>`).join('')}</div>` : ''}`;
  },
  sheet(code) {
    const c = P2.arr(this.codes).find(x => x.code === code); if (!c) return; const kv = (a, b) => `<div class="kv"><span>${h(a)}</span><b dir="auto">${h(b)}</b></div>`;
    UI.sheet(c.code, `<p><span class="cdst ${c.stopped ? '' : 'on'}">${h(t(c.stopped ? 'cdStop' : 'cdWorks'))}</span></p>${c.who ? kv(t('cdForL'), c.who) : ''}${kv(t('cdTodayL'), t('cdOf', { a: c.today, b: Codes.C }))}${kv(t('cdPhonesL'), t('cdOf', { a: c.phones, b: Codes.P }))}${c.stopped ? '' : `<a class="btn block cdwa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t('cdSendText', { code: c.code, site: Agent.HOME }))}"><span>${h(t('cdSendWa'))}</span></a>`}`,
      [{ label: t(c.stopped ? 'cdStartIt' : 'cdStopIt'), cls: c.stopped ? 'primary' : '', onClick: async () => { try { await this.api({ action: c.stopped ? 'start' : 'stop', code: c.code }); c.stopped = !c.stopped; this.err = ''; this.paint(); } catch (e) { UI.toast(t(this.err), 5000); return false; } } }, { label: t('close') }]);
  },
  make() {
    UI.sheet(t('cdMake'), `<div class="field"><label for="cdWho">${h(t('cdFor'))}</label><input class="input" id="cdWho" dir="auto" maxlength="40" autocomplete="off" placeholder="${h(t('cdForPh'))}"><p class="help">${h(t('cdForS'))}</p></div>`, [{ label: t('cancel') }, { label: t('cdNext'), cls: 'primary', keep: true, onClick: async () => {
      const who = $('#cdWho').value.trim(); if (phoneSpots(who, true).length) { UI.toast(t('sfNoPhone'), 5000); return false; }
      try { const j = await this.api({ action: 'make', who }); this.codes = [{ code: P2.str(j.code, 12), who, stopped: false, phones: 0, today: 0 }, ...P2.arr(this.codes)]; this.err = ''; this.paint(); this.sheet(j.code); } catch (e) { UI.toast(t(this.err), 5000); return false; } } }]);
  },
  /** a part of the pages in each call, until none is left */
  async check() {
    if (this.busy) return; this.busy = 'check'; this.err = ''; this.did = 0; this.paint(); let since; try { for (let i = 0; i < 40; i++) { const j = await this.api({ action: 'offers-check', ...(since ? { since } : {}) }); since = j.since; this.rep = j; this.did = Math.max(0, j.total - j.left); if (!j.left) break; this.paint(); } } catch (e) { } this.busy = ''; Offers.at = 0; Offers.state = 'idle'; this.paint();
  },
  async decide(id, v) { if (this.busy) return; this.busy = v; this.err = ''; try { this.rep = await this.api({ action: 'offers-' + v, id }); Offers.at = 0; Offers.state = 'idle'; Offers.load(); } catch (e) { } this.busy = ''; this.paint(); },
};
const localKey = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
Object.assign(Act, {
  'cd-key': () => Owner.open(), 'cd-forget': () => { Owner.put(''); Owner.codes = Owner.rep = null; Owner.err = ''; Owner.paint(); }, 'cd-code': el => Owner.sheet(el.dataset.id), 'cd-new': () => Owner.make(), 'cd-check': () => Owner.check(), 'cd-oc': el => Owner.decide(el.dataset.id, el.dataset.v),
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'cdKey') { e.preventDefault(); Owner.open(); } });
Object.assign(Easy.PARENT, { 'cd-owner': 'set-help', 'cd-codes': 'cd-owner', 'cd-offers': 'cd-owner' });
{ const x = UI.renderFamily; UI.renderFamily = function () {
  x.apply(this, arguments); const s = $('#s-family'), sub = Easy.sub;
  if (sub === 'settings' && Codes.on) { const b = $('[data-sub=set-help]', s); if (b) b.insertAdjacentHTML('beforebegin', Easy.row({ act: 'cd-mine', icon: Codes.KEY, title: t('cdRow'), note: Codes.rowNote() })); }
  if (sub === 'set-help') $('.ezsub', s)?.insertAdjacentHTML('beforeend', `<div class="ezlist cdown">${Easy.row({ sub: 'cd-owner', icon: Easy.I.lock, c: 'off', title: t('cdOwner') })}</div>`);
  const T = { 'cd-owner': 'cdOwner', 'cd-codes': 'cdMine', 'cd-offers': 'ocT' }[sub]; if (!T) return; Easy.frame('family', [], { [sub]: { title: t(T), nodes: [Owner.html(sub)] } });
}; }
{ const x = Easy.open; Easy.open = function (k) { if (/^cd-/.test(k)) Owner.err = ''; const r = x.apply(this, arguments); if (Owner.key() && (k === 'cd-codes' || k === 'cd-offers')) Owner.load(k === 'cd-codes' ? 'codes' : 'offers'); return r; }; }

/* ---------- what the weekly check found, in the list for families ---------- */
{ const ALL = OFFERS.slice(); let mark = new Set();
  const use = j => { const ids = a => P2.arr(a).map(String).filter(id => ALL.some(o => o.id === id)); mark = new Set(ids(j?.check)); const gone = new Set(ids(j?.gone)); OFFERS.splice(0, OFFERS.length, ...ALL.filter(o => !gone.has(o.id))); return { check: [...mark], gone: [...gone] }; };
  try { use(JSON.parse(localStorage.getItem(OC_LS) || 'null')); } catch (e) { }   // what was known the last time, for a start without internet
  const f = Offers.fetch; Offers.fetch = async function () { const j = await f.apply(this, arguments); if (j && Array.isArray(j.check)) { const k = use(j); try { localStorage.setItem(OC_LS, JSON.stringify(k)); } catch (e) { } } return j; };
  const m = o => !!o?.official && mark.has(o.id), d = Offers.doubt, tr = Offers.trust, c = Offers.card, b = Offers.brief;
  Offers.doubt = function (o) { return m(o) || d.apply(this, arguments); }; Offers.trust = function (o) { return m(o) ? t('ocFirst') : tr.apply(this, arguments); }; Offers.card = function (o) { const x = c.apply(this, arguments); return m(o) ? x.replace(h(t('ofSome')), h(t('ocFirst'))) : x; };
  Offers.brief = function (o) { const x = b.apply(this, arguments); if (m(o)) x.source = 'official website, but the page has changed since: tell the family to check it first'; return x; }; }

setTimeout(() => Codes.load().then(() => { if (Codes.on && UI.tab === 'family' && Easy.sub === 'settings' && !UI.sheetOpen) UI.render(); }), 400);
