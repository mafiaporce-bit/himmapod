/* Himmapod 5.0 — what makes Himma different: she thinks about the person first, and she shows it.
   1. FamCheck: when a visit is planned, four pictures: time, what fits this person (quiet room or wheelchairs), PoD parking, entrance.
      Green = known and good, yellow = nobody has told us yet, orange = known to be missing. Only facts from the plan, the offers, the map and families.
   2. Way: "Shall I show you the way?" today, or a reminder one hour before on the day, with the way ready. After the visit one question about PoD parking.
   3. Help: "Can you help me?" She asks what kind of help first, and then shows real things to do. All of it works without the AI. */
Object.assign(STR.en, {
  fcTime: 'Time', fcQuiet: 'Quiet room', fcChair: 'Wheelchair', fcPark: 'Parking', fcDoor: 'Entrance',
  fcTime_y: 'You have time', fcTime_n: 'Something else is close to this time', fcQuiet_y: 'There is a quiet room', fcChair_y: 'There are wheelchairs to use', fcPark_y: 'It has PoD parking', fcPark_u: 'PoD parking: I don’t know yet', fcPark_n: 'I found no PoD parking', fcDoor_y: 'Step-free entrance', fcDoor_u: 'Step-free entrance: I don’t know yet', fcDoor_n: 'The entrance has steps',
  fcKey: '? = not known yet', fcAll: 'Good news! {place} is ready for you. {when}.', fcSay: '{place}, {when}. {good}{bad}', fcDont: 'I don’t know about the {list} yet.', fcAnd: 'and', fcW_park: 'parking', fcW_door: 'entrance', fcSee: 'Tap a picture to read more',
  wyQ: 'Shall I show you the way?', wyYes: 'Yes', wyLater: 'Later', wyDay: 'I will remind you on {day}, with the way ready.', wyNow: 'Show me the way now', wyT: 'Time to go: {place}', wyOpen: 'Opening the map…', wyAsk: 'Did you find PoD parking at {place}?', wyNo: 'No', wyNl: 'I didn’t look', wyThanks: 'Thank you. I will remember it.', wyShow: 'Show me the way', wyBack: 'Welcome back!',
});
const FI = { time: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>', quiet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4.500" height="7" rx="2"/><rect x="16.500" y="13" width="4.500" height="7" rx="2"/></svg>', chair: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="4" r="1.600"/><path d="M10 8v6h5l3 5M10 11h5"/><path d="M8 11.500a5 5 0 1 0 6.300 6.200"/></svg>', park: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="4"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/></svg>', door: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M4 20 20 12v8"/></svg>',
  y: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>', u: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.100-1.500 2.300M12 18.300v.1"/></svg>', n: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>' };

const FamCheck = {
  /** the facts for one visit: { place, date, time, lat, lng, tiles: [[key, 'y'|'u'|'n']] } */
  make(place, date, time, spot, rid) {
    place = P2.str(place, 60); if (!place || !isKey(date)) return null; const st = State.get(), P = st.person, at0 = { area: spot?.area, address: spot?.address, lat: spot?.lat, lng: spot?.lng, name: place }, own = Know.pick(at0, st.places), tri = (...l) => { const v = l.find(x => x === 'yes' || x === 'no'); return v === 'yes' ? 'y' : v === 'no' ? 'n' : 'u'; };
    const fam = Know.pick(spot || !own ? at0 : { ...own, name: place }, Know.ems(place).flatMap(em => P2.arr(Know.maps[em]?.places).map(p => ({ ...p, em })))), v = f => fam ? CMap.verdict(fam, f) : '', here = Offers.all().filter(o => this.offerAt(o, place)), says = r => here.some(o => r.test([Offers.en(o.what), ...[].concat(o.how || '').slice(0, 1)].join(' ')));
    const clash = Sched.on(date).some(o => o.r.id !== rid && !o.status && o.r.kind !== 'medicine' && !o.r.way && Math.abs((toMin(o.time) ?? 0) - (toMin(time) ?? 0)) < 60), quiet = says(/quiet|calm|sensory/i), chair = says(/wheelchair/i), likesQuiet = P2.arr(P.needs).some(n => ['autism', 'intellectual', 'hearing'].includes(n)), tiles = [['time', clash ? 'n' : 'y']];
    if (quiet && (likesQuiet || !chair)) tiles.push(['quiet', 'y']); else if (chair) tiles.push(['chair', 'y']);
    tiles.push(['park', tri(own?.pod, v('pod'), spot?.pod)], ['door', tri(own?.entrance, v('entrance'), spot?.entrance)]);
    const at = [spot, own, fam && { lat: fam.lat, lng: fam.lon }].find(x => x && Number.isFinite(x.lat) && Number.isFinite(x.lng)); return { place, date, time, tiles, ...(at ? { lat: at.lat, lng: at.lng } : {}) };
  },
  /** an offer of this very place: "Yas Mall wheelchairs" for Yas Mall, "SeaWorld Yas Island" for SeaWorld */
  offerAt(o, place) { const plain = n => P2.str(n, 90).replace(/\b(?:Yas|Saadiyat|Al Maryah|Al Reem) Island\b/gi, ' ').replace(/ (?:parking|wheelchairs?|quiet hours?|entry|tickets?)$/i, ''), v = { name: plain(place) }; return [...[].concat(o.name), o.spot].filter(Boolean).some(n => Know.is(v, { name: plain(n), em: o.em })); },
  /** the visit that a job planned, if it planned one */
  of(m) {
    if (!m || m.undone) return null; if (m.check !== undefined) return m.check; let add = null, name = '';
    m.trail.forEach(r => r.calls.forEach(c => { const i = c.input || {}; if (c.name === 'add_reminder' && isKey(i.date) && /"done":true/.test(String(c.result)) && i.kind !== 'therapy' && i.kind !== 'renewal') add = i; if (c.name === 'save_place' && i.name) name = i.name; if (!name && c.name === 'check_parking_map' && i.name) name = i.name; }));
    const o = add?.offer && Offers.get(add.offer); if (o) name = [].concat(o.name)[0]; const said = `${P2.str(add?.title, 90)} ${P2.str(add?.notes, 300)}`, l = P2.arr(m.spots), one = name ? null : l.filter(s => Know.named(said, s.name)), spot = name ? Know.pick({ name }, l) : one.length ? Know.pick({ name: one[0].name }, one) : l.every(s => Know.is(l[0], s)) ? l[0] : null; name = name || spot?.name || ''; if (!add || !name) return m.status === 'done' ? (m.check = null) : null;
    const time = P2.time(add.time) || '09:00', r = State.get().reminders.find(x => x.once && x.date === add.date && x.time === time && x.title === P2.str(add.title, 90)); return (m.check = this.make(name, add.date, time, spot, r?.id));
  },
  when(c) { return `${c.date === todayKey() ? t('today') : fmtDate(c.date, { abs: true })}, ${fmtTime(c.time)}`; },
  html(c, id = '') {
    if (!c) return ''; const unknown = c.tiles.some(x => x[1] === 'u'), today = Way.today(c), done = c.date < todayKey();
    return `<section class="fchk" data-fc="${h(JSON.stringify([c.place, c.date]))}"><h3 dir="auto">${h(c.place)}</h3><p class="fcw">${h(this.when(c))}</p>
      <div class="fcg n${c.tiles.length}">${c.tiles.map(([k, v]) => `<button type="button" class="${v}" data-act="fc-tile" data-k="${k}" data-v="${v}" aria-label="${h(t(`fc${this.N[k]}_${v}`))}"><span class="k">${FI[k]}<span class="m">${FI[v]}</span></span>${h(t('fc' + this.N[k]))}</button>`).join('')}</div>
      <p class="fcn" aria-live="polite">${unknown ? h(t('fcKey')) : ''}</p>
      ${done ? '' : today ? `<p class="msgq">${h(t('wyQ'))}</p><div class="fca"><button class="btn primary" data-act="way-go" data-w="${h(JSON.stringify(Way.pack(c)))}">${h(t('wyYes'))}</button><button class="btn" data-act="way-later">${h(t('wyLater'))}</button></div>` : `<p class="fcn">${h(t('wyDay', { day: fmtDate(c.date, { abs: true }) }))}</p>`}</section>`;
  },
  N: { time: 'Time', quiet: 'Quiet', chair: 'Chair', park: 'Park', door: 'Door' },
  /** her words: what is good first, then what she does not know. Never "not okay" for something that is only unknown. */
  say(c) {
    if (!c) return ''; const got = Object.fromEntries(c.tiles), unknown = ['park', 'door'].filter(k => got[k] === 'u'), bad = c.tiles.filter(x => x[1] === 'n').map(x => t(`fc${this.N[x[0]]}_n`) + '.'), good = c.tiles.filter(x => x[1] === 'y').map(x => t(`fc${this.N[x[0]]}_y`));
    const end = Way.today(c) ? t('wyQ') : c.date > todayKey() ? t('wyDay', { day: fmtDate(c.date, { abs: true }) }) : '';
    if (!unknown.length && !bad.length) return `${t('fcAll', { place: c.place, when: this.when(c) })} ${end}`.trim();
    const low = x => /^PoD/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1), g = good.length ? good.map((x, i) => i ? low(x) : x).join(', ').replace(/, ([^,]*)$/, `, ${t('fcAnd')} $1`) + '. ' : '';
    return `${t('fcSay', { place: c.place, when: this.when(c), good: g, bad: bad.join(' ') })}${unknown.length ? (bad.length ? ' ' : '') + t('fcDont', { list: unknown.map(k => t('fcW_' + k)).join(` ${t('fcAnd')} `) }) : ''} ${end}`.trim();
  },
  /** each picture lights up softly about when she says it */
  light(text) {
    clearTimeout(this.tm); const box = [...document.querySelectorAll('.fchk')].filter(e => e.offsetParent).pop(); if (!box) return; const at = { time: /time/i, quiet: /quiet/i, chair: /wheelchair/i, park: /parking/i, door: /entrance/i }, list = [...box.querySelectorAll('.fcg button')].map(b => [b, text.search(at[b.dataset.k])]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]); let t0 = 0; const run = Speech.run;
    const step = () => { if (run !== Speech.run && !Speech.speaking || !box.isConnected) { list.forEach(x => x[0].classList.remove('say')); return; } if (Speech.speaking && !t0) t0 = Date.now(); const ch = t0 ? (Date.now() - t0) / 66 : -1; let on = -1; list.forEach((x, i) => { if (ch >= x[1] - 4) on = i; }); list.forEach((x, i) => x[0].classList.toggle('say', i === on && ch < x[1] + 26)); if (ch < text.length + 20) this.tm = setTimeout(step, 90); else list.forEach(x => x[0].classList.remove('say')); }; step();
  },
};
Act['fc-tile'] = el => { const n = el.closest('.fchk').querySelector('.fcn'); n.textContent = t(`fc${FamCheck.N[el.dataset.k]}_${el.dataset.v}`) + '.'; };

/* ---------- the way there ---------- */
const Way = {
  today(c) { return c.date === todayKey() && (toMin(c.time) ?? 0) + 60 > nowMin(); },
  pack(c) { return { place: c.place, ...(Number.isFinite(c.lat) ? { lat: c.lat, lng: c.lng } : {}) }; },
  go(w) {
    if (!w?.place) return; if (window.Lock?.on) { UI.toast(t('pkLock')); return; }
    if (Number.isFinite(w.lat) && Number.isFinite(w.lng)) return Nav.go({ lat: w.lat, lon: w.lng, name: w.place, kind: 'place' });
    const q = encodeURIComponent(`${w.place}, ${emName(State.get().person.emirate || 'Abu Dhabi')}`), k = Nav.pref(), url = k === 'waze' ? `https://waze.com/ul?q=${q}&navigate=yes` : k === 'apple' ? `https://maps.apple.com/?daddr=${q}&dirflg=d` : `https://www.google.com/maps/dir/?api=1&destination=${q}&travelmode=driving`;
    UI.toast(t('wyOpen')); if (window.HimmaAndroid || Nav.small) location.href = url; else window.open(url, '_blank', 'noopener');
  },
  /** a planned visit gets one more reminder: one hour before, with the way. It belongs to the same change, so Undo takes both back. */
  remind(c) {
    if (!c || !isKey(c.date)) return; const st = State.get(), m = toMin(c.time) ?? 0, at = m - 60; if (at < 0 || c.date === todayKey() && at < nowMin() + 5) return; const time = `${pad(Math.floor(at / 60))}:${pad(at % 60)}`, title = t('wyT', { place: c.place });
    if (st.reminders.some(r => r.way && r.date === c.date && r.way.place === c.place)) return; st.reminders.push({ id: uid(), title, kind: 'other', time, once: true, days: [], date: c.date, who: '', notes: '', active: true, start: todayKey(), way: { ...this.pack(c), at: c.time } }); State.save(); Notify.schedule();
  },
  /** after the visit: one question, once, for three days */
  pending() { const tk = todayKey(); return State.get().reminders.find(r => r.way && r.once && !r.way.told && r.date <= tk && dayDiff(r.date, tk) <= 3 && (r.date < tk || (toMin(r.way.at) ?? 0) + 90 < nowMin())) || null; },
  askHTML() { const r = this.pending(); return r ? `<section class="gtpan gttop waytop" aria-label="${h(t('wyBack'))}"><img src="${LOGO_FULL}" alt=""><div><p class="gtq" dir="auto">${h(t('wyAsk', { place: r.way.place }))}</p><div class="gtyn"><button class="yes" data-act="way-told" data-id="${h(r.id)}" data-v="yes">${h(t('yes'))}</button><button data-act="way-told" data-id="${h(r.id)}" data-v="no">${h(t('wyNo'))}</button></div><div class="gtyn one"><button data-act="way-told" data-id="${h(r.id)}" data-v="">${h(t('wyNl'))}</button></div></div></section>` : ''; },
};
Act['way-go'] = el => { let w; try { w = JSON.parse(el.dataset.w); } catch (e) { } Speech.stop(); Way.go(w); };
Act['way-later'] = el => { Speech.stop(); const b = el.closest('.fchk'); b?.querySelector('.fca')?.remove(); b?.querySelector('.msgq')?.remove(); };
Act['way-told'] = el => {
  const st = State.get(), r = st.reminders.find(x => x.id === el.dataset.id), v = el.dataset.v; if (!r?.way) return; r.way.told = true;
  if (v) { const w = { name: r.way.place, lat: r.way.lat, lng: r.way.lng }, p = Know.pick(w, st.places); if (p) p.pod = v; else Actions.apply([{ type: 'save_place', ...w, pod: v, entrance: 'unknown', lift: 'unknown', toilet: 'unknown' }]); UI.toast(t('wyThanks'), 4500, v === 'yes' ? { label: t('cmSend'), fn: () => CMap.open() } : undefined); }
  State.save(); UI.render();
};
/* the reminder "Time to go" has the way in it: on Today and in its own sheet */
{ const _r = UI.renderToday; UI.renderToday = function () {
  _r.apply(this, arguments); const s = $('#s-today'), hello = s.querySelector('.tdhello'); if (!hello || Easy.sub) return;
  if (!Mission.topOf()) { const q = Way.askHTML(); if (q) hello.insertAdjacentHTML('afterend', q); }
  const go = Sched.on(todayKey()).find(o => o.r.way && !o.status && (toMin(o.r.way.at) ?? 0) + 30 > nowMin() && (toMin(o.time) ?? 0) - 120 < nowMin()), next = s.querySelector('.tdnext');
  if (go && next) next.insertAdjacentHTML('beforebegin', `<section class="tdcard tdnext wayday"><h2 dir="auto">${h(go.r.way.place)}</h2><p>${h(fmtTime(go.r.way.at))}</p><button class="btn primary" data-act="way-go" data-w="${h(JSON.stringify(go.r.way))}">${PkI.go}<span>${h(t('wyShow'))}</span></button></section>`);
}; }

/* ---------- where the check shows ---------- */
{ const _w = Task.work; Task.work = function () { const m = this.m(), x = _w.apply(this, arguments); if (m?.status !== 'done') return x; const c = FamCheck.of(m); return c ? FamCheck.html(c, m.id) + `<div class="gtlk"><button data-act="gt-why" data-id="${h(m.id)}">${h(t('gtWhy'))}</button>${Mission.canUndo(m) ? `<button data-act="ms-undo" data-id="${h(m.id)}">${h(t('undo'))}</button>` : ''}</div>` : x; };
  const _s = Task.say; Task.say = function () { const m = this.step === 'work' ? this.m() : null, c = m?.status === 'done' ? FamCheck.of(m) : null; if (!c) return _s.apply(this, arguments); const x = FamCheck.say(c); setTimeout(() => FamCheck.light(x), 60); return x; };
  const _f = Mission.finish; Mission.finish = function (m) { const r = _f.apply(this, arguments); const c = FamCheck.of(m); if (c) { const b4 = Actions.snap(); Way.remind(c); m.ops = (m.ops || []).concat(Undo.diff(b4)); } return r; }; }
/* in the talk: a visit that was added there */
{ const _p = Chat.push; Chat.push = function (m) {
  if (m?.role === 'bot' && m.ai && !m.check && P2.arr(m.cards).some(c => c.ok)) { const tk = todayKey(), r = State.get().reminders.slice(-3).reverse().find(x => x.once && x.date >= tk && ['appointment', 'other'].includes(x.kind) && !x.way && m.cards.some(c => c.ok && c.text.includes(x.title))), seen = P2.arr(m.places), hit = r && (seen.find(p => Know.named(`${r.title} ${r.notes || ''}`, p.name)) || (seen.length === 1 ? seen[0] : null)), place = r && (hit?.name || Offers.all().map(o => [].concat(o.name)[0]).find(n => Know.named(r.title, n)) || State.get().places.map(p => p.name).find(n => Know.named(r.title, n)));
    if (place) { m.check = FamCheck.make(place, r.date, r.time, hit && Know.pick({ name: hit.name }, seen), r.id); if (m.check) { m.places = []; const b4 = Actions.snap(); Way.remind(m.check); const u = State.get().undo; if (u && u.id === m.undoId) u.ops.push(...Undo.diff(b4)); } } }
  return _p.apply(this, arguments);
};
  const _h = Chat.html; Chat.html = function (m) { let x = _h.apply(this, arguments); if (m.check) x = x.replace(/(<span id="reply-\d+">[\s\S]*?<\/span>)/, (a) => a + FamCheck.html(m.check)); return x; };
  const _w = Chat.words; Chat.words = function (m) { if (!m.check) return _w.apply(this, arguments); const x = FamCheck.say(m.check); setTimeout(() => FamCheck.light(x), 60); return x; }; }

/* ---------- "Can you help me?" ---------- */
const Help = (() => {
  const T = (en) => en; // English for now: the words are both the button and what the person says back
  const near = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + ' near me')}`, I = { ...FI, web: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>', heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-4.700-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15.300 12 20 12 20z"/></svg>', msg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-4 4v-4H4z"/></svg>', ask: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM9 12h6M9 16h6"/></svg>', card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.500" cy="11" r="1.800"/><path d="M5.800 15.600c.6-1.400 4.800-1.400 5.400 0M14.500 10h4M14.500 14h4"/></svg>', call: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h4l1.500 5-2.500 1.500a11 11 0 0 0 5.500 5.500L16 12.500l5 1.500v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg>' };
  const THER = { Speech: 'speech therapy', 'Movement (physio)': 'physiotherapy', 'Daily skills (OT)': 'occupational therapy', Behaviour: 'behaviour therapy', 'Something else': 'therapy', 'I’m not sure': 'therapy' };
  const Q = {
    root: { q: 'What kind of help?', say: 'Of course! What kind of help do you need?', lead: 'Of course!', opts: ['Therapy', 'School', 'Card and benefits', 'Doctor visit', 'Places and parking', 'Offers', 'Write a message', 'I feel stressed', 'Emergency'] },
    therapy: { q: 'Which therapy?', opts: Object.keys(THER), note: 'Not sure? A doctor or a specialist can tell you which one fits.' },
  };
  /** real things to do: [icon, title, note, act or link, data] */
  const rows = {
    therapy: x => { const w = THER[x] || 'therapy'; return [['card', 'Ask the Zayed Authority', 'Before: ZHO. The steps in the app', 'guide-open', { key: 'therapy' }], ['web', 'Find a centre near you', `Opens the map: ${w}`, near(w + ' centre')], ['heart', 'Activities at home', 'Simple things to do today', 'fs-open'], ['time', 'Add therapy to my plan', 'I will remind you', 'hl-plan', { kind: 'therapy' }], ['msg', 'Write to a centre', 'I write it, you send it', 'hl-ask', { text: `Write a short message to a therapy centre. We want to ask about ${w}.` }], ['ask', 'Questions to ask', 'For the first visit', 'hl-ask', { text: `Which 3 questions should we ask at the first visit for ${w}?` }]]; },
    school: () => [['ask', 'Support at school', 'The steps for your emirate', 'guide-open', { key: 'school' }], ['msg', 'Write to the school', 'I write it, you send it', 'hl-ask', { text: 'Write a short message to the school. We want to talk about support for our child.' }], ['ask', 'Questions for a meeting', 'The 3 most important', 'hl-ask', { text: 'Which 3 questions should we ask at the school meeting?' }], ['time', 'Add a school meeting', 'I will remind you', 'hl-plan', { kind: 'appointment' }]],
    card: () => [['card', 'People of Determination card', 'Step by step', 'guide-open', { key: 'card' }], ['ask', 'What can we get?', 'All cards and permits', 'go-benefits'], ['heart', 'Free entry and discounts', 'Official offers', 'go-offers'], ['ask', 'Read a letter for me', 'Take a photo of it', 'read-letter']],
    doctor: () => [['time', 'Add the appointment', 'I will remind you', 'hl-plan', { kind: 'appointment' }], ['ask', 'Questions for the doctor', 'I help you prepare', 'hl-ask', { text: 'Help me prepare 3 questions for a doctor visit.' }], ['heart', 'Medical information', 'It stays on this phone', 'edit-medical'], ['msg', 'Talk board', 'Pictures that speak', 'open-board']],
    places: () => [['park', 'Find PoD parking', 'Near you or near a place', 'pk-open'], ['time', 'Plan a visit', 'Time, offers and parking', 'gt-visit'], ['chair', 'Shared parking map', 'What families found', 'cmap-open'], ['heart', 'Free entry and discounts', 'Official offers', 'go-offers']],
    offers: () => [['heart', 'See all offers', 'Free entry and discounts', 'go-offers'], ['card', 'Get the PoD card', 'You need it for most offers', 'guide-open', { key: 'card' }], ['quiet', 'What families found', 'Community', 'go-community']],
    calm: () => [['msg', 'Write to someone you trust', 'I help you with the words', 'hl-ask', { text: t('mgSugg') }], ['call', 'Call someone', 'Your people', 'hl-people'], ['heart', 'Calm things to do', 'Activities at home', 'fs-open']],
  };
  const TOP = [['therapy', /therap(?:y|ies|ist)\b|\bphysio\b/i], ['school', /\b(?:school|teacher|class)\b/i], ['card', /\b(?:benefits?|pod card|determination card|cards?)\b/i], ['doctor', /\bdoctor\b|\bhospital visit\b|\bappointment\b/i], ['places', /\bparking\b|\bplaces?\b/i], ['offers', /\boffers?\b|\bdiscounts?\b/i]], KEY = { Therapy: 'therapy', School: 'school', 'Card and benefits': 'card', 'Doctor visit': 'doctor', 'Places and parking': 'places', Offers: 'offers' };
  const WHICH = [['Speech', /\bspeech\b|\bspeak(?:ing)?\b/i], ['Movement (physio)', /\bphysio\w*|\bmovement\b/i], ['Daily skills (OT)', /\boccupational\b|\bot\b|\bdaily skills\b/i], ['Behaviour', /\bbehaviou?r\w*|\baba\b/i]];
  const bot = (k, o = {}) => ({ role: 'bot', local: true, help: { k, ...o } });
  const menu = k => ({ ...bot(k), text: Q[k].lead || '', q: Q[k].q, say: Q[k].say || Q[k].q, choices: [] });
  const list = (k, x) => ({ ...bot('do', { top: k, x }), text: k === 'calm' ? 'I’m sorry it is hard right now. I’m here. Let’s take one small step.' : '', q: 'What do you want to do?', say: k === 'calm' ? 'I’m sorry it is hard right now. I’m here. Let’s take one small step. You can write to someone you trust, call someone, or do something calm.' : `Here is what we can do. What do you want to do?` });
  return {
    I, rows, Q,
    /** an open cry for help, or help with one of these things. Everything more exact goes to the AI as before. */
    hear(text) {
      if (L() !== 'en') return null; const s = Small.tidy(text).replace(/^(?:(?:hey|hi|hello|ok|please) )?(?:himm?a )?/, '').replace(/ (?:please|himm?a)$/, '');
      const last = State.get().chat.slice(-1)[0], in_ = last?.role === 'bot' && last.help ? last.help.k : '';
      if (in_ === 'root' || in_ === 'therapy') { const o = Q[in_].opts.find(o => Small.tidy(o) === s || Small.tidy(o).split(' ')[0] === s); if (o) return this.pick(in_, o); }
      if (/^(?:(?:can|could|will|would) (?:you|u) (?:please )?help(?: (?:me|us))?(?: out)?|(?:i|we) (?:really )?need (?:some |your )?help|help(?: me| us)?|i need something|what can you help (?:me )?with)$/.test(s)) return menu('root');
      const m = /^(?:(?:can|could|will|would) (?:you|u) (?:please )?help (?:me|us)(?: out)? (?:with|about|find|get)|(?:i|we) need (?:some |your )?help (?:with|about|for)|help (?:me |us )?(?:with|about)|(?:i|we) need|(?:i|we) want) (?:a |an |the |some |my |our |his |her )?(.{3,60})$/.exec(s); if (!m || m[1].split(' ').length > 5) return null;
      const k = TOP.find(([, r]) => r.test(m[1]))?.[0]; if (!k) return null; if (k !== 'therapy') return list(k); const w = WHICH.find(([, r]) => r.test(m[1])); return w ? list('therapy', w[0]) : menu('therapy');
    },
    pick(k, o) { if (o === 'Emergency') { setTimeout(() => ECard.open(), 250); return { role: 'bot', local: true, text: t('rEmergency') }; } if (o === 'I feel stressed') return list('calm'); if (o === 'Write a message') return 'msg'; if (k === 'therapy') return list('therapy', o); return o === 'Therapy' ? menu('therapy') : list(KEY[o]); },
    html(m, i) {
      const H = m.help, live = i === State.get().chat.length - 1, dis = live ? '' : ' disabled';
      if (Q[H.k]) return `<div class="hlpg" role="group" aria-label="${h(Q[H.k].q)}">${Q[H.k].opts.map((o, n, a) => `<button type="button" class="${o === 'Emergency' ? 'w sos' : a.length % 2 && n === a.length - 1 ? 'w' : ''}" data-act="choice" data-text="${h(o)}"${dis}>${h(o)}</button>`).join('')}</div>${Q[H.k].note ? `<p class="dfn">${h(Q[H.k].note)}</p>` : ''}`;
      return `<div class="hlpr">${(rows[H.top] ? rows[H.top](H.x) : []).map(([ic, a, b, act, data]) => { const in_ = `<i>${I[ic]}</i><span><b>${h(a)}</b><span>${h(b)}</span></span>${ICON.chev}`; return /^https:/.test(act) ? `<a href="${h(act)}" target="_blank" rel="noopener">${in_}</a>` : `<button type="button" data-act="${act}" ${Object.entries(data || {}).map(([k, v]) => `data-${k}="${h(v)}"`).join(' ')}>${in_}</button>`; }).join('')}</div>`;
    },
  };
})();
Act['hl-ask'] = el => Chat.ask(el.dataset.text);
Act['hl-people'] = () => { UI.go('family'); Easy.open('people'); };
{ const _s = Msg.speech; Msg.speech = function (m) { return m.help ? m.say || m.text : _s.apply(this, arguments); }; }
{ const _s = Act['send']; Act['send'] = function () {
  const inp = $('#askInput'), text = inp ? inp.value.trim() : ''; if (!text || Agent.busy || Chat.isEmergency(text) || Lost.heard(text) || Msg.live() || Chat.waiting() || Himma.pending || Task.waits() || window.Lock?.on) return _s.apply(this, arguments);
  const r = Help.hear(text); if (!r) return _s.apply(this, arguments); if (r === 'msg') { inp.value = t('mgSugg'); return _s.apply(this, arguments); }
  const voice = Chat.voice; Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; Himma.leave(); Chat.push({ role: 'me', local: true, text }); Chat.push(r); UI.renderAsk(); if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]);
}; }
Act['hl-plan'] = el => { Rem.form(null, todayKey()); $(`#rKind [data-k="${el.dataset.kind}"]`)?.click(); if (el.dataset.kind === 'appointment') $('#rMode [data-m="once"]')?.click(); };
