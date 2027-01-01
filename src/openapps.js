/* Himmapod — three ways to help more.
   A) RApp: "Open TAMM" opens the real app on the phone (Android app: Bridge.openApp), not a browser. Every step with a link has
      a question and one big button. After coming back the person is on the same step: "Did you do it?"
      Which apps: RApp.LIST here, and the same names in Apps (Bridge.kt), which holds the checked package names.
   B) Cal: "My calendar" (Settings → Himma can help more). Off at first, reading only, the next 14 days. The names of events stay in
      the memory of this page: never saved, shared, logged or sent. The AI gets only "Busy (phone calendar)" with the times.
   C) WhatsApp: when the person asked for a message in their own words, WhatsApp opens at once (settings.waAsk = show it first).
      The person always presses send. A message that was Himma's own idea is still shown first. */
Object.assign(STR.en, {
  oaOpen: 'Open {app}', oaWeb: 'Open website', oaMail: 'Write an email', oaReady: 'Ready? I will open {app}.', oaReadyW: 'Ready? I will open the website.', oaReadyC: 'Ready to call?', oaReadyM: 'Ready to write?',
  oaSearch: 'In {app}, search for', oaBack: 'Welcome back! You are on the same step.', oaDid: 'Did you do it?', oaYes: 'Yes, next step', oaNot: 'Not yet', oaHelp: 'I need help',
  oaNoT: 'You don’t have the {app} app', oaWant: 'What do you want?', oaGet: 'Get the app', oaUse: 'Use the website', oaAsk: 'How do I do this step? “{step}” It is for: {title}.',
  hmT: 'Himma can help more', hmS: 'Calendar, WhatsApp', hmFoot: 'The calendar is off until you turn it on.',
  cdT: 'My calendar', cdS: 'She sees when you are busy', cdWeb: 'Only in the Android app', cdQ: 'Let Himma see your calendar?', cdA: 'She only looks. She changes nothing.', cdB: 'Names of events stay on this phone.', cdAny: 'You can turn it off anytime', cdYes: 'Yes', clNo: 'No',
  cdOn: 'Himma can see when you are busy.', cdOff: 'The calendar is off.', cdRef: 'That is okay. Himma will not look at your calendar.', cdSet: 'Changed your mind? Allow it in the phone settings: Permissions, then Calendar.', cdOpen: 'Open phone settings', clAll: 'All day', cdEv: 'Event', cdNew: 'Please update the app first', cdLab: 'From your calendar',
  waT: 'WhatsApp', waA: 'Open WhatsApp right away', waAs: 'You asked for the message, so it opens at once', waB: 'Show me the message first', waBs: 'You check it, then you say yes', waQ: 'When you ask for a message', waFoot: 'You always press send in WhatsApp yourself.', waGo: 'Opening WhatsApp for {who}. Just press send.', waTap: 'Tap WhatsApp to open it.',
});

/* ===================== A) the real app ===================== */
const RApp = {
  LIST: { tamm: { name: 'TAMM', host: /^(?:[a-z0-9-]+\.)*tamm\.abudhabi$/i }, dubainow: { name: 'DubaiNow', host: /^dubainow\.dubai\.ae$/i } },
  ALSO: { cda: 'dubainow' },   // the checked step says "or in the Dubai Now app"
  KEEP: 36e5, cur: null, out: null,
  can() { return !!Native && typeof Native.openApp === 'function'; },
  of(url) { try { const x = new URL(url); return x.protocol === 'https:' && Object.keys(this.LIST).find(k => this.LIST[k].host.test(x.hostname)) || ''; } catch (e) { return ''; } },
  kind(url) { return /^tel:/i.test(url) ? 'tel' : /^mailto:/i.test(url) ? 'mail' : this.of(url) ? 'app' : 'web'; },
  name(id) { return this.LIST[id].name; },
  /** the name on the button. Links in Arabic keep the names they had. */
  label(link) { const k = this.kind(link.url); return L() === 'ar' && link.ar ? link.ar : k === 'app' ? t('oaOpen', { app: this.name(this.of(link.url)) }) : k === 'mail' ? t('oaMail') : k === 'tel' ? link.en || link.url.slice(4) : t('oaWeb'); },
  ready(link) { const k = this.kind(link.url); return k === 'app' ? t('oaReady', { app: this.name(this.of(link.url)) }) : t({ tel: 'oaReadyC', mail: 'oaReadyM', web: 'oaReadyW' }[k]); },
  button(id, link, cls) { return `<button class="btn block ${cls}" data-act="oa-go" data-app="${h(id)}" data-u="${h(link.url)}">${h(t('oaOpen', { app: this.name(id) }))}</button>`; },
  /** a known app in the Android app: a button. Everything else is a normal link, as before. */
  go(link, cls = 'primary glink') { const id = this.of(link.url); return id && this.can() ? this.button(id, link, cls) : `<a class="btn block oalink ${cls}" href="${h(InApp ? Guide.href(link) : link.url)}"${InApp || /^(?:tel|mailto):/i.test(link.url) ? '' : ' target="_blank" rel="noopener"'}>${h(this.label(link))}</a>`; },
  /** the words to type, only from the checked text of the step itself: Search for "…" */
  words(text) { const m = /(?:\btype|\bsearch for|اكتب|ابحث عن)\s+["“]([^"”]{3,80})["”]/i.exec(String(text || '')); return m ? m[1] : ''; },

  /* ---- where the person is: benefit id and step number, on this phone only (meta is never shared) ---- */
  mark(key) { const m = State.get().meta || (State.get().meta = {}); if (key) m.away = { key, at: Date.now() }; else delete m.away; State.save(); },
  marked(key) { const a = State.get().meta && State.get().meta.away; return !!a && a.key === key && Date.now() - a.at < this.KEEP && a.at <= Date.now(); },

  /** turns the sheet that shows a step with a link into: the words to copy, one question, one big button.
      s = { key, title, text, count, link, also, draw, next, ask } */
  step(s) {
    this.cur = s; const body = $('#sheetBody'), card = $('.gcard', body), foot = $('#sheetFoot'), old = $('.glink', card); if (old) old.remove();
    if (this.marked(s.key)) {
      body.innerHTML = `${$('.gdots', body)?.outerHTML || ''}<div class="gcard"><div class="glbl">${h(s.count)}</div>${s.seen === false ? '' : `<h3 class="oawel">${h(t('oaBack'))}</h3>`}<p class="oastep" dir="auto">${h(s.text)}</p></div>
        <div class="oabox"><p class="oaq">${h(t('oaDid'))}</p><div class="oab"><button class="btn primary" data-act="oa-yes">${h(t('oaYes'))}</button><button class="btn" data-act="oa-not">${h(t('oaNot'))}</button><button class="btn wide" data-act="oa-help">${h(t('oaHelp'))}</button></div></div>`;
      foot.replaceChildren(); foot.hidden = true; return;
    }
    const w = this.words(s.text), id = this.of(s.link.url), also = s.also && this.can() ? this.button(s.also, s.link, '') : '';
    const box = `<div class="oabox">${w && id ? `<div class="oaw"><span><small>${h(t('oaSearch', { app: this.name(id) }))}</small><b dir="auto">${h(w)}</b></span><button class="btn" data-act="oa-copy" data-w="${h(w)}" aria-label="${h(t('copy'))}: ${h(w)}">${h(t('copy'))}</button></div>` : ''}<p class="oaq">${h(this.ready(s.link))}</p>${this.go(s.link)}${also}</div>`;
    const listen = $('[data-act=guide-speak],[data-act=offer-say]', body); card.insertAdjacentHTML('afterend', box); if (listen) { const l = $('.glbl', card); l.classList.add('oahead'); listen.removeAttribute('style'); listen.className = 'btn sm'; l.appendChild(listen); }
    foot.querySelectorAll('.primary').forEach(b => b.classList.remove('primary'));   // one main button on a page: the one that opens
  },
  /** the person goes to another app now */
  left() {
    Speech.stop(); const s = this.cur, shown = UI.sheetOpen && !!$('#sheetBody .oabox') && s && s.key; if (!shown) return; this.mark(s.key); const o = this.out = { s, hid: document.hidden };
    setTimeout(() => { if (this.out === o && !o.hid && !document.hidden) this.back(); }, 2500);   // no other screen came to the front (a computer without an email program)
  },
  /** in front again: the same step, with the question */
  back() {
    const o = this.out; if (!o || document.hidden || window.Lock?.on) return; this.out = null; if (!UI.sheetOpen || !$('#sheetBody .oabox') || this.cur !== o.s) return;
    o.s.draw(); if (!o.hid && this.cur && this.marked(this.cur.key)) $('#sheetBody .oawel')?.remove();
  },
  /** the app is not on the phone */
  missing(id, url) {
    const s = this.cur, star = $('.askstar'), pic = star ? getComputedStyle(star).backgroundImage : '';
    UI.sheet(this.name(id), `<div class="oabox oano"><i class="oastar" aria-hidden="true"></i><h3>${h(t('oaNoT', { app: this.name(id) }))}</h3><p class="oaq">${h(t('oaWant'))}</p><div class="oab"><button class="btn primary" data-act="oa-get" data-app="${h(id)}">${h(t('oaGet'))}</button><button class="btn" data-act="oa-web" data-u="${h(url)}">${h(t('oaUse'))}</button></div></div>`);
    const i = $('.oastar'), u = /^url\("[^"]+"\)/.exec(pic); if (i && u) i.style.backgroundImage = u[0]; this.cur = s; this.no = true;
  },
  /** Back from "You don't have the app": the step again, not out of the guide */
  undo() { if (!this.no || !UI.sheetOpen || !$('#sheetBody .oano') || !this.cur) return false; this.cur.draw(); return true; },
  open(id, url) {
    let r = 'bad'; try { r = Native.openApp(id, url); } catch (e) { }
    if (r === 'none') return this.missing(id, url); if (r !== 'app') location.href = url; this.left();
  },
};
Act['oa-go'] = el => { if (RApp.LIST[el.dataset.app]) RApp.open(el.dataset.app, el.dataset.u); };
Act['oa-get'] = el => { try { Native.getApp(el.dataset.app); } catch (e) { } RApp.undo(); };   // back from the store: the step with "Open TAMM"
Act['oa-web'] = el => { const s = RApp.cur, u = el.dataset.u; if (s) s.draw(); location.href = u; RApp.left(); };
Act['oa-copy'] = el => P2.copy(el.dataset.w);
Act['oa-yes'] = () => { const s = RApp.cur; if (!s) return; RApp.mark(''); buzz(20); s.next(); };
Act['oa-not'] = () => { const s = RApp.cur; if (!s) return; RApp.mark(''); s.draw(); };
Act['oa-help'] = () => {
  const s = RApp.cur; if (!s) return; RApp.mark(''); const q = t('oaAsk', { step: s.text, title: s.title }); UI.closeSheet();
  setTimeout(() => { RApp.asked = { q, s }; Chat.voice = false; Chat.ask(q); }, 280);
};
Act['oa-step'] = el => {   // the step of this answer, also after a new start of the app
  const m = State.get().chat[+el?.dataset?.i], [k, n] = String(m?.oa || '').split('|'), i = parseInt(n, 10); if (!k || !(i > 0)) { if (RApp.last) RApp.last.draw(); return; }
  if (k.startsWith('offer:')) { if (Offers.get(k.slice(6))) Offers.help(k.slice(6), i); return; } const g = Guide.build(k); if (g && i <= g.steps.length) Guide.open(g, i); else if (RApp.last?.key === m.oa) RApp.last.draw();
};
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a.oalink')) RApp.left(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (RApp.out) RApp.out.hid = true; } else RApp.back(); });
{ const _r = HimmaNative.onResume; HimmaNative.onResume = function (locked) { const x = _r.apply(this, arguments); if (RApp.out && locked !== true) { RApp.out.hid = true; RApp.back(); } return x; }; }
{ const _b = HimmaNative.back; HimmaNative.back = function () { return !window.Lock?.on && !window.Hands?.on && RApp.undo() ? true : _b.apply(this, arguments); }; }
{ const _s = UI.sheet; UI.sheet = function () { RApp.no = false; RApp.cur = null; return _s.apply(this, arguments); }; }
/* without the AI: the step itself and where it comes from, not "I cannot do that" */
{ const _l = Chat.local; Chat.local = function (text, voice) {
  const a = RApp.asked; RApp.asked = null; if (!a || a.q !== text) return _l.apply(this, arguments); RApp.last = a.s;
  const msg = { role: 'bot', local: true, text: [a.s.text, a.s.who ? `${t('gWho')}: ${a.s.who}.` : '', t('gConfirm')].filter(Boolean).join('\n'), go: 'oa-step', oa: a.s.key || '' }; this.push(msg); UI.renderAsk(); if (voice) this.saySoon(msg);
}; }

/* the guides: a search step inside an app opens that app too */
{ const _b = Guide.build; Guide.build = function () { const g = _b.apply(this, arguments); if (g && g.checked) g.steps.forEach((s, i) => { const p = g.steps[i - 1]; if (!s.link && RApp.words(s.text) && p && p.link && RApp.of(p.link.url)) s.link = p.link; }); return g; };
  const _o = Guide.open; Guide.open = function (g) {
    const r = _o.apply(this, arguments), i = this.prog(g.id).step, n = g.steps.length, s = i > 0 && i <= n && g.steps[i - 1]; if (!s || !s.link) return r;
    const also = RApp.ALSO[Object.keys(GUIDE_LINKS).find(k => GUIDE_LINKS[k] === s.link)];
    RApp.step({ key: `${g.id}|${i}`, title: g.title, who: g.who, text: s.text, count: t('gStepOf', { a: i, b: n }), link: s.link, also, draw: () => Guide.open(g, i), next: () => Guide.open(g, i + 1) }); $('#sheetBody').scrollTop = 0; return r;
  }; }
/* the offers: the page of the offer and "Help me get it" */
{ const _h = Offers.help; Offers.help = function (id, i = 1) {
  const r = _h.apply(this, arguments), o = this.get(id), c = $('#sheetBody .ofhelp'); if (!o || !o.url || !c || !$('.glink', c)) return r; const l = this.steps(o), s = l[i - 1];
  RApp.step({ key: `offer:${id}|${i}`, title: `${this.name(o)}, ${this.what(o)}`, text: s.text, count: t('gStepOf', { a: i, b: l.length }), link: { url: o.url }, draw: () => this.help(id, i), next: () => i < l.length ? this.help(id, i + 1) : UI.closeSheet() }); return r;
};
  const _o = Offers.open; Offers.open = function (id) { const r = _o.apply(this, arguments), o = this.get(id), a = $('#sheetBody .ofurl'); if (o && a) { a.outerHTML = RApp.go({ url: o.url }, 'ofurl'); RApp.cur = { key: '', draw: () => this.open(id) }; } return r; }; }

/* ===================== B) my calendar ===================== */
const Cal = {
  DAYS: 14, list: [], at: 0, refused: false,
  can() { return !!Native && typeof Native.calRead === 'function'; },
  allowed() { try { return Native.calState() === 'ok'; } catch (e) { return false; } },
  on() { return this.can() && State.get().settings.calendar === true; },
  /** what the phone sent, field by field */
  clean(x) { x = isObj(x) ? x : {}; const hm = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v); return isKey(x.d) && isKey(x.ed) && hm(x.s) && hm(x.e) && x.ed >= x.d ? { d: x.d, s: x.s, ed: x.ed, e: x.e, all: x.a === true, free: x.f === true, title: P2.str(x.t, 80) || t('cdEv') } : null; },
  load(force) {
    if (!this.on() || window.Lock?.on) return; if (!force && Date.now() - this.at < 60000) return;
    if (!this.allowed()) { State.get().settings.calendar = false; this.list = []; State.save(); return; }   // taken back in the phone's settings
    let raw = ''; try { raw = Native.calRead(this.DAYS); } catch (e) { } if (!raw) return; try { this.list = P2.arr(JSON.parse(raw)).map(x => this.clean(x)).filter(Boolean).slice(0, 300); this.at = Date.now(); } catch (e) { }
  },
  /** the events of one day, cut at midnight */
  day(k) { return !this.on() ? [] : this.list.filter(x => x.d <= k && x.ed >= k && !(!x.all && x.d < k && x.ed === k && x.e === '00:00')).map(x => ({ time: x.d < k || x.all ? '00:00' : x.s, end: x.ed > k || x.all ? '23:59' : x.e, all: x.all, free: x.free, title: x.title })).sort((a, b) => (b.all - a.all) || a.time.localeCompare(b.time)); },
  /** for the AI and for free times: only when, never what */
  busy(k) { return this.day(k).filter(x => !x.all && !x.free).map(x => ({ time: x.time, end: x.end, title: 'Busy (phone calendar)', kind: 'calendar' })); },
  /** at least an hour before and after, like the reminders */
  hits(k, min) { return this.busy(k).some(x => min > toMin(x.time) - 60 && min < toMin(x.end) + 60); },
  NOTE: 'kind "calendar" = busy in the phone\'s own calendar. Only the times are known. Do not plan anything then. It cannot be moved or stopped here.',
  weekday(k) { return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][parseKey(k).getDay()]; },
  ahead(n) { this.load(); const out = []; for (let i = 0; i < n && out.length < 40; i++) { const k = addDays(todayKey(), i); this.busy(k).forEach(x => out.push({ date: k, day: this.weekday(k), ...x })); } return out.slice(0, 40); },
  set(on) { State.get().settings.calendar = on; this.list = []; this.at = 0; State.save(); if (on) this.load(true); },
  answer(ok) { if (!this.asking) return; this.asking = false; this.refused = !ok; this.set(!!ok); if (Easy.sub === 'set-cal') Easy.back(); else UI.render(); UI.toast(t(ok ? 'cdOn' : 'cdRef'), 5000); },
  lines() { this.load(); const now = nowMin(); return this.day(todayKey()).filter(x => x.all || toMin(x.end) >= now).slice(0, 4).map(x => `<div class="tdline oacal"><time>${h(x.all ? t('clAll') : fmtTime(x.time))}</time><span dir="auto"><i class="sr">${h(t('cdLab'))}: </i>${h(x.title)}</span></div>`).join(''); },
};
HimmaNative.onCalendar = ok => Cal.answer(ok === true);
{ const _r = HimmaNative.onResume; HimmaNative.onResume = function (locked) { const x = _r.apply(this, arguments); if (locked !== true && Cal.on()) { Cal.load(true); if (UI.tab === 'today' && !Easy.sub && !UI.sheetOpen) UI.render(); } return x; }; }
{ const _t = UI.renderToday; UI.renderToday = function () { const r = _t.apply(this, arguments); if (!Cal.on() || Easy.sub) return r; const l = $('#s-today .tdlist'), x = l && Cal.lines(); if (x) { const p = l.querySelector('[data-act=ez-open]'); if (p) p.insertAdjacentHTML('beforebegin', x); else l.insertAdjacentHTML('beforeend', x); } return r; }; }
{ const _c = Agent.context; Agent.context = function (kind = 'full') { const c = _c.apply(this, arguments); if (kind === 'full' && Cal.on() && Array.isArray(c.upcoming)) { const l = Cal.ahead(Cal.DAYS); if (l.length) { c.upcoming = [...c.upcoming, ...l].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)); c.upcoming_note = Cal.NOTE; } } return c; }; }
{ const _s = Sched.suggest; Sched.suggest = function (o) { const r = _s.apply(this, arguments); if (!Cal.on() || !Cal.hits(r.date, toMin(r.time) ?? 0)) return r; for (let i = 1; i <= 14; i++) { const k = addDays(todayKey(), i), m = toMin(o.time) ?? 0; if (!Cal.hits(k, m) && !this.on(k).some(x => x.status !== 'skipped' && Math.abs((toMin(x.time) ?? 0) - m) < 60)) return { date: k, time: o.time }; } return r; }; }
{ const _x = Mission.exec; Mission.exec = async function (m, cl) {
  const r = await _x.apply(this, arguments); if (!Cal.on() || typeof r !== 'string' || !['get_schedule', 'find_free_time'].includes(cl.name)) return r; let j; try { j = JSON.parse(r); } catch (e) { return r; } const i = cl.input || {};
  if (cl.name === 'get_schedule' && Array.isArray(j.items)) {
    const n = Math.max(1, Math.min(14, parseInt(i.days, 10) || 7)), l = Cal.ahead(n).filter(x => !j.cut_after || x.date <= j.cut_after); if (!l.length) return r;
    j.items = [...j.items, ...l].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)); j.note = [j.note, Cal.NOTE].filter(Boolean).join(' ');
    while (JSON.stringify(j).length > 3750 && j.items.length > 1) { j.items.pop(); j.cut_after = j.items[j.items.length - 1].date; } return JSON.stringify(j);
  }
  if (cl.name === 'find_free_time' && isKey(j.date) && Array.isArray(j.free)) {
    Cal.load(); const b = Cal.busy(j.date); if (!b.length) return r;
    const e0 = toMin(P2.time(i.earliest) || '08:00'), e1 = toMin(P2.time(i.latest) || '20:00'), rem = Sched.on(j.date).filter(o => o.status !== 'skipped').map(o => toMin(o.time) ?? 0), free = [];
    for (let x = e0; x <= e1; x += 30) if (!(j.date === todayKey() && x < nowMin() + 30) && rem.every(y => Math.abs(y - x) >= 60) && !Cal.hits(j.date, x)) free.push(`${pad(Math.floor(x / 60))}:${pad(x % 60)}`);
    j.free = free.length > 8 ? free.filter((_, k) => k % Math.ceil(free.length / 8) === 0) : free; j.busy = [...P2.arr(j.busy), ...b.slice(0, 15)].sort((a, c) => a.time.localeCompare(c.time)); j.note = Cal.NOTE; return JSON.stringify(j).slice(0, 3800);
  }
  return r;
}; }

/* ---------- Settings → Himma can help more ---------- */
const HelpMore = {
  I: { cal: Conn.svg('M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM4 10h16M8.500 3v4M15.500 3v4'), msg: Conn.svg('M5 5h14v11h-7l-4 4v-4H5z'), more: Conn.svg('M12 4v16M4 12h16') },
  tick: Conn.svg('M5 12.500l4.500 4.500L19 7.500'),
  first() { return L() === 'en' || State.get().settings.waAsk === true; },
  row() { return Easy.row({ sub: 'set-more', icon: this.I.more, title: t('hmT'), note: t('hmS') }); },
  html() {
    const app = Cal.can(), on = Cal.on(), note = app ? t('cdS') : t(InApp ? 'cdNew' : 'cdWeb');
    return `<section class="oarow"><span class="oai cal">${this.I.cal}</span><span class="ezt"><b id="oaCalT">${h(t('cdT'))}</b><span id="oaCalS">${h(note)}</span></span><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-labelledby="oaCalT" aria-describedby="oaCalS" data-act="oa-cal"${app ? '' : ' aria-disabled="true"'}></button></section>
      ${app && !on && Cal.refused ? `<div class="oahint"><p>${h(t('cdSet'))}</p>${typeof Native.appSettings === 'function' ? `<button class="btn block" data-act="oa-set">${h(t('cdOpen'))}</button>` : ''}</div>` : ''}
      <button class="oarow" data-act="ez-open" data-sub="set-wa"><span class="oai wa">${this.I.msg}</span><span class="ezt"><b>${h(t('waT'))}</b><span>${h(t(this.first() ? 'waB' : 'waA'))}</span></span><span class="chev">${ICON.chev}</span></button><p class="ezfoot oafoot">${h(t('hmFoot'))}</p>`;
  },
  calHTML() { const li = k => `<li>${this.tick}<span>${h(t(k))}</span></li>`; return `<div class="oacard"><span class="oai cal big">${this.I.cal}</span><h2>${h(t('cdQ'))}</h2><ul>${li('cdA')}${li('cdB')}</ul><p class="oaq">${h(t('cdAny'))}</p><div class="oab"><button class="btn primary" data-act="oa-cal-yes">${h(t('cdYes'))}</button><button class="btn" data-act="ez-back">${h(t('clNo'))}</button></div></div>`; },
  waHTML() { const f = this.first(), c = (v, a, b) => `<button class="oapick ${v === f ? 'on' : ''}" role="radio" aria-checked="${v === f}" data-act="oa-wa" data-v="${v ? 1 : 0}"><b>${h(t(a))}</b><span>${h(t(b))}</span></button>`; return `<p class="oaq" id="oaWaQ">${h(t('waQ'))}</p><div role="radiogroup" aria-labelledby="oaWaQ">${L() === 'en' ? '' : c(false, 'waA', 'waAs')}${c(true, 'waB', 'waBs')}</div><p class="ezfoot oafoot">${h(t('waFoot'))}</p>`; },
};
Object.assign(Easy.PARENT, { 'set-more': 'settings', 'set-cal': 'set-more', 'set-wa': 'set-more' });
{ const _f = Easy.frame; Easy.frame = function (tab, main, subs) {
  if (tab === 'family' && subs) {
    const s = subs.settings, n = s && s.nodes, at = '<button class="ezrow" data-act="ez-open" data-sub="set-help"'; if (n && typeof n[0] === 'string' && !n[0].includes('data-sub="set-more"')) n[0] = n[0].includes(at) ? n[0].replace(at, HelpMore.row() + at) : n[0] + `<div class="ezlist">${HelpMore.row()}</div>`;
    const page = (k, title, f) => { subs[k] = { title: t(title), nodes: [Easy.sub === k ? f() : ''] }; };
    page('set-more', 'hmT', () => HelpMore.html()); page('set-cal', 'cdT', () => HelpMore.calHTML()); page('set-wa', 'waT', () => HelpMore.waHTML());
  }
  return _f.apply(this, arguments);
}; }
Act['oa-cal'] = () => { if (!Cal.can()) { UI.toast(t(InApp ? 'cdNew' : 'cdWeb')); return; } if (Cal.on()) { Cal.set(false); UI.render(); UI.toast(t('cdOff')); $('[data-act=oa-cal]')?.focus({ preventScroll: true }); } else Easy.open('set-cal'); };
Act['oa-cal-yes'] = () => { if (!Cal.can()) return; Cal.asking = true; if (Cal.allowed()) { Cal.answer(true); return; } try { Native.askCalendar(); } catch (e) { Cal.answer(false); } };
Act['oa-set'] = () => { try { Native.appSettings(); } catch (e) { } };
Act['oa-wa'] = el => { const S = State.get().settings; if (el.dataset.v === '1') S.waAsk = true; else delete S.waAsk; State.save(); UI.render(); $(`[data-act=oa-wa][data-v="${el.dataset.v}"]`)?.focus({ preventScroll: true }); };

/* ===================== C) WhatsApp opens right away ===================== */
/* Msg.start sees only the person's own sentence: an answer that Himma suggested does not come here (Act.send), nor does an AI draft (Msg.fromDraft). */
{ const _s = Msg.start; Msg.start = function () {
  const r = _s.apply(this, arguments), c = this.cur; if (!r || !c || c.step !== 'review' || c.save || !c.text || HelpMore.first() || c.sms || !this.callable(this.contact())) return r;   // who and what were both said, and one person fits
  const who = this.who(this.contact()), x = this.wa(); return { ...x, text: t('waGo', { who }), now: true };
}; }
{ // by voice in the Android app: the sentence first, then WhatsApp
  let first = null; const _y = Chat.saySoon; Chat.saySoon = function (m) { if (InApp && m && m.open && !Quiet.on) { first = m; return; } return _y.apply(this, arguments); };
  const _o = Msg.open; Msg.open = function (url) {
    const m = first; first = null; if (m && m.open === url) { let done = false; const go = () => { if (done) return; done = true; if (Speech.speaking) Speech.stop(); if (!window.Lock?.on) _o.call(this, url); }; Speech.himma(Msg.speech(m), go, m); setTimeout(go, 6000); return; }
    if (InApp || !/^https:\/\/wa\.me\/\d{8,15}\?text=/.test(url)) return _o.apply(this, arguments);
    // a browser may stop a window that nobody tapped for: then the message box with its WhatsApp button stays
    let w = null; try { w = window.open(url, '_blank'); if (w) w.opener = null; } catch (e) { }
    if (w) return; const l = State.get().chat.slice(-1)[0]; if (l && l.open === url) { l.text = t('waTap'); delete l.open; State.save(); UI.renderAsk(); }
  }; }
