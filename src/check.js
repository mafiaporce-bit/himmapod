/* Himmapod 5.0 — what makes Himma different: she thinks about the person first, and she shows it.
   1. FamCheck: when a visit is planned, four pictures: time, what fits this person (a quiet place or wheelchairs, in the words of the offer), PoD parking, entrance.
      Green = known and good, yellow = nobody has told us yet, orange = known to be missing. Only facts from the plan, the offers, the map and families.
   2. Way: "Shall I show you the way?" today, or a reminder one hour before on the day, with the way ready. After the visit one question about PoD parking.
   3. Help: "Can you help me?" She asks what kind of help first, and then shows real things to do. All of it works without the AI. */
Object.assign(STR.en, {
  fcTime: 'Time', fcQuiet: 'Quiet place', fcChair: 'Wheelchair', fcPark: 'Parking', fcDoor: 'Entrance',
  fcTime_y: 'You have time', fcTime_n: 'Something else is close to this time', fcTime_u: 'Nothing else in my plan. I cannot see your calendar that far ahead', fcOne: 'There is a {x}', fcMany: 'There are {x}', fcPark_y: 'It has PoD parking', fcPark_u: 'PoD parking: I don’t know yet', fcPark_n: 'I found no PoD parking', fcDoor_y: 'Step-free entrance', fcDoor_u: 'Step-free entrance: I don’t know yet', fcDoor_n: 'The entrance has steps',
  fcKey: '? = not known yet', fcAll: 'Good news! {place} is ready for you. {when}.', fcSay: '{place}, {when}. {good}{bad}', fcDont: 'I don’t know about the {list} yet.', fcAnd: 'and', fcW_time: 'your calendar that day', fcW_park: 'parking', fcW_door: 'entrance', fcSee: 'Tap a picture to read more',
  wyQ: 'Shall I show you the way?', wyYes: 'Yes', wyLater: 'Later', wyDay: 'I will remind you on {day}, with the way ready.', wyNow: 'Show me the way now', wyT: 'Time to go: {place}', wyOpen: 'Opening the map…', wyAsk: 'Did you find PoD parking at {place}?', wyNo: 'No', wyNl: 'I didn’t look', wyThanks: 'Thank you. I will remember it.', wyShow: 'Show me the way', wyBack: 'Welcome back!',
});
const FI = { time: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>', quiet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4.500" height="7" rx="2"/><rect x="16.500" y="13" width="4.500" height="7" rx="2"/></svg>', chair: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="4" r="1.600"/><path d="M10 8v6h5l3 5M10 11h5"/><path d="M8 11.500a5 5 0 1 0 6.300 6.200"/></svg>', park: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="4"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/></svg>', door: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M4 20 20 12v8"/></svg>',
  y: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>', u: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.100-1.500 2.300M12 18.300v.1"/></svg>', n: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>' };

const FamCheck = {
  // A chat visit now waits for confirmation. Identify it from its actual
  // title, not from a different saved appointment or an unrelated map pin.
  propose(m, q) {
    const a = q.a;
    if (L() !== 'en' || !q.plain || a?.type !== 'add_reminder' || !isKey(a.date) ||
        P2.arr(a.days).length || !['appointment', 'other'].includes(a.kind || 'other')) return;
    const title = P2.str(a.title, 90), places = P2.arr(m.places);
    const hit = places.find(p => p.name && Know.named(title, p.name));
    const place = hit?.name || State.get().places.find(p => p.name && Know.named(title, p.name))?.name ||
      Offers.all().map(o => [].concat(o.name)[0]).find(n => n && Know.named(title, n));
    if (!place || P2.arr(m.asks).some(x => x.visit)) return; // one travel card per reply
    q.visit = { place, before: Way.before(a.date, a.time).ok };
    if (q.visit.before) q.text = q.text.replace(t('hrAddQ'), 'Shall I add it with a reminder one hour before?');
  },
  confirmed(m, q) {
    const a = q.a, visit = q.visit;
    if (!visit || !m.ai || m.check || a.type !== 'add_reminder') return;
    const r = State.get().reminders.slice(-1)[0];
    if (!r?.once || r.title !== P2.str(a.title, 90) || r.date !== a.date || r.time !== a.time) return;
    m.check = this.make(visit.place, r.date, r.time, Know.pick({ name: visit.place }, P2.arr(m.places)), r.id);
    if (!m.check) return;
    m.places = [];
    if (visit.before) Way.remind(m.check);
  },
  /** the words of the offer, never more: "quiet zones" is not a quiet room, "water wheelchairs" are not wheelchairs for the mall */
  WORDS: { quiet: /\b(?:quiet|calm|sensory)[- ](?:rooms?|zones?|areas?|lounges?|hours?|times?|spaces?|corners?)\b/i, chair: /\b(?:free |water )?wheelchairs?\b(?: to borrow)?/i },
  fit(place) {
    const here = Offers.all().filter(o => this.offerAt(o, place)), says = r => { for (const o of here) for (const x of [Offers.en(o.what), Offers.en(o.how)]) { const f = r.exec(x || ''); if (f) return f[0].toLowerCase(); } return ''; };
    const quiet = says(this.WORDS.quiet), chair = says(this.WORDS.chair), likesQuiet = P2.arr(State.get().person.needs).some(n => ['autism', 'intellectual', 'hearing'].includes(n)); return quiet && (likesQuiet || !chair) ? ['quiet', 'y', quiet] : chair ? ['chair', 'y', chair] : null;
  },
  /** the time: the plan here and, when it is switched on, the phone's own calendar (the same check as for free times). 'u' = the calendar cannot be seen for that day. */
  free(date, time, rid) {
    const at = toMin(time) ?? 0, days = [-1, 0, 1]; if (days.some(d => Sched.on(addDays(date, d)).some(o => o.r.id !== rid && !o.status && o.r.kind !== 'medicine' && !o.r.way && Math.abs((toMin(o.time) ?? 0) + d * 1440 - at) < 60))) return 'n';
    if (!Cal.on()) return 'y'; Cal.load(); if (days.some(d => Cal.hits(addDays(date, d), at - d * 1440))) return 'n'; return Cal.at && date <= addDays(todayKey(), Cal.DAYS - 1) ? 'y' : 'u';
  },
  /** the check as it is today: the visit may have been moved, cancelled or deleted since */
  now(c) {
    if (!c) return c; const r = c.rid && State.get().reminders.find(x => x.id === c.rid), v = r && Way.at(r), x = { ...c, off: !!c.rid && (!v || !v.active || v.status === 'skipped') }; if (v) { x.date = v.date; x.time = v.time; }
    x.tiles = c.tiles.map(a => a[0] === 'time' && !x.off && x.date >= todayKey() ? ['time', this.free(x.date, x.time, c.rid)] : ['quiet', 'chair'].includes(a[0]) && !a[2] ? this.fit(c.place) : a).filter(Boolean); return x;
  },
  /** one picture in words */
  tx([k, v, x]) { return x ? t(/s$/.test(x.replace(/ to borrow$/, '')) ? 'fcMany' : 'fcOne', { x }) : t(`fc${this.N[k]}_${v}`); },
  label([k, , x]) { return k === 'quiet' && x ? x[0].toUpperCase() + x.slice(1) : t('fc' + this.N[k]); },
  /** the facts for one visit: { place, date, time, rid, lat, lng, tiles: [[key, 'y'|'u'|'n', the words of the offer]] } */
  make(place, date, time, spot, rid) {
    place = P2.str(place, 60); if (!place || !isKey(date)) return null; const st = State.get(), P = st.person, at0 = { area: spot?.area, address: spot?.address, lat: spot?.lat, lng: spot?.lng, name: place }, own = Know.pick(at0, st.places), tri = (...l) => { const v = l.find(x => x === 'yes' || x === 'no'); return v === 'yes' ? 'y' : v === 'no' ? 'n' : 'u'; };
    const fam = Know.pick(spot || !own ? at0 : { ...own, name: place }, Know.ems(place).flatMap(em => P2.arr(Know.maps[em]?.places).map(p => ({ ...p, em })))), v = f => fam ? CMap.verdict(fam, f) : '', fit = this.fit(place), tiles = [['time', this.free(date, time, rid)], ...(fit ? [fit] : [])];
    tiles.push(['park', tri(own?.pod, v('pod'), spot?.pod)], ['door', tri(own?.entrance, v('entrance'), spot?.entrance)]);
    const at = [spot, own, fam && { lat: fam.lat, lng: fam.lon }].find(x => x && Number.isFinite(x.lat) && Number.isFinite(x.lng)); return { place, date, time, ...(rid ? { rid } : {}), tiles, ...(at ? { lat: at.lat, lng: at.lng } : {}) };
  },
  /** an offer of this very place: "Yas Mall wheelchairs" for Yas Mall, "SeaWorld Yas Island" for SeaWorld */
  offerAt(o, place) { const plain = n => P2.str(n, 90).replace(/\b(?:Yas|Saadiyat|Al Maryah|Al Reem) Island\b/gi, ' ').replace(/ (?:parking|wheelchairs?|quiet hours?|entry|tickets?)$/i, ''), v = { name: plain(place) }; return [...[].concat(o.name), o.spot].filter(Boolean).some(n => Know.is(v, { name: plain(n), em: o.em })); },
  /** the visit that a job planned, if it planned one */
  of(m) {
    if (!m || m.undone) return null; if (m.check !== undefined) return m.check; let add = null, name = '';
    m.trail.forEach(r => r.calls.forEach(c => { const i = c.input || {}; if (c.name === 'add_reminder' && isKey(i.date) && /"done":true/.test(String(c.result)) && i.kind !== 'therapy' && i.kind !== 'renewal') add = i; if (c.name === 'save_place' && i.name) name = i.name; if (!name && c.name === 'check_parking_map' && i.name) name = i.name; }));
    const o = add?.offer && Offers.get(add.offer); if (o) name = [].concat(o.name)[0]; const said = `${P2.str(add?.title, 90)} ${P2.str(add?.notes, 300)}`, l = P2.arr(m.spots), one = name ? null : l.filter(s => Know.named(said, s.name)), spot = name ? Know.pick({ name }, l) : one.length ? Know.pick({ name: one[0].name }, one) : l.every(s => Know.is(l[0], s)) ? l[0] : null; name = name || spot?.name || ''; if (!add || !name) return m.status === 'done' ? (m.check = null) : null;
    const time = P2.time(add.time) || '09:00', r = State.get().reminders.find(x => x.once && x.date === add.date && x.time === time && x.title === P2.str(add.title, 90)); const v = r && Way.at(r); return (m.check = this.make(name, v ? v.date : add.date, v ? v.time : time, spot, r?.id));
  },
  when(c) { return `${c.date === todayKey() ? t('today') : fmtDate(c.date, { abs: true })}, ${fmtTime(c.time)}`; },
  html(c, id = '') {
    if (!c) return ''; c = this.now(c); const unknown = c.tiles.some(x => x[1] === 'u'), today = !c.off && Way.today(c), say = c.off ? '' : Way.promise(c);
    return `<section class="fchk" data-fc="${h(JSON.stringify([c.place, c.date]))}"><h3 dir="auto">${h(c.place)}</h3><p class="fcw">${h(this.when(c))}${c.off ? ` · ${h(t('dyOff'))}` : ''}</p>
      <div class="fcg n${c.tiles.length}">${c.tiles.map(([k, v, x]) => `<button type="button" class="${v}" data-act="fc-tile" data-k="${k}" data-t="${h(this.tx([k, v, x]))}" aria-label="${h(this.tx([k, v, x]))}"><span class="k">${FI[k]}<span class="m">${FI[v]}</span></span>${h(this.label([k, v, x]))}</button>`).join('')}</div>
      <p class="fcn" aria-live="polite">${unknown ? h(t('fcKey')) : ''}</p>
      ${today ? `<p class="msgq">${h(t('wyQ'))}</p><div class="fca"><button class="btn primary" data-act="way-go" data-w="${h(JSON.stringify(Way.pack(c)))}">${h(t('wyYes'))}</button><button class="btn" data-act="way-later">${h(t('wyLater'))}</button></div>` : say ? `<p class="fcn way">${h(say)}</p>` : ''}</section>`;
  },
  N: { time: 'Time', quiet: 'Quiet', chair: 'Chair', park: 'Park', door: 'Door' },
  /** her words: what is good first, then what she does not know. Never "not okay" for something that is only unknown. */
  say(c) {
    if (!c) return ''; c = this.now(c); const got = Object.fromEntries(c.tiles), unknown = ['time', 'park', 'door'].filter(k => got[k] === 'u'), bad = c.tiles.filter(x => x[1] === 'n').map(x => this.tx(x) + '.'), good = c.tiles.filter(x => x[1] === 'y').map(x => this.tx(x));
    const end = c.off ? '' : Way.today(c) ? t('wyQ') : Way.promise(c);
    if (!unknown.length && !bad.length) return `${t('fcAll', { place: c.place, when: this.when(c) })} ${end}`.trim();
    const low = x => /^PoD/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1), g = good.length ? good.map((x, i) => i ? low(x) : x).join(', ').replace(/, ([^,]*)$/, `, ${t('fcAnd')} $1`) + '. ' : '';
    return `${t('fcSay', { place: c.place, when: this.when(c), good: g, bad: bad.join(' ') })}${unknown.length ? (bad.length ? ' ' : '') + t('fcDont', { list: unknown.map(k => t('fcW_' + k)).join(` ${t('fcAnd')} `) }) : ''} ${end}`.trim();
  },
  /** each picture lights up softly about when she says it */
  light(text) {
    clearTimeout(this.tm); const box = [...document.querySelectorAll('.fchk')].filter(e => e.offsetParent).pop(); if (!box) return; const at = { time: /time/i, quiet: /quiet|calm|sensory/i, chair: /wheelchair/i, park: /parking/i, door: /entrance/i }, list = [...box.querySelectorAll('.fcg button')].map(b => [b, text.search(at[b.dataset.k])]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]); let t0 = 0; const run = Speech.run;
    const step = () => { if (run !== Speech.run && !Speech.speaking || !box.isConnected) { list.forEach(x => x[0].classList.remove('say')); return; } if (Speech.speaking && !t0) t0 = Date.now(); const ch = t0 ? (Date.now() - t0) / 66 : -1; let on = -1; list.forEach((x, i) => { if (ch >= x[1] - 4) on = i; }); list.forEach((x, i) => x[0].classList.toggle('say', i === on && ch < x[1] + 26)); if (ch < text.length + 20) this.tm = setTimeout(step, 90); else list.forEach(x => x[0].classList.remove('say')); }; step();
  },
};
Act['fc-tile'] = el => { const n = el.closest('.fchk').querySelector('.fcn'); n.textContent = el.dataset.t + '.'; };

/* ---------- the way there ---------- */
const Way = {
  /** minutes from now until a day and time */
  left(date, time) { return dayDiff(todayKey(), date) * 1440 + (toMin(time) ?? 0) - nowMin(); },
  /** today, or so soon after midnight that a reminder one hour before is too late */
  today(c) { const n = this.left(c.date, c.time); return n > -60 && (c.date === todayKey() || n <= 65); },
  /** when and how a one-time reminder really is: moved, done, cancelled */
  at(r) { const st = State.get(), k = `${r.id}|${r.date}`, m = st.moves[k]; return { date: m ? m.date : r.date, time: m ? m.time : r.time, status: st.status[k] || '', active: r.active !== false }; },
  /** one hour before, also when that is the evening before */
  before(date, time) { let m = (toMin(time) ?? 0) - 60; if (m < 0) { m += 1440; date = addDays(date, -1); } time = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; return { date, time, ok: this.left(date, time) >= 5 }; },
  /** the travel reminder of a visit */
  of(c) { return State.get().reminders.find(r => r.way && r.once && (c.rid && r.way.visit ? r.way.visit === c.rid : r.way.place === c.place && r.date === c.date)) || null; },
  /** "I will remind you …", only when that reminder is really in the plan and still to come */
  promise(c) { const r = this.of(c), v = r && this.at(r); return v && v.active && !v.status && this.left(v.date, v.time) > 0 ? t('wyDay', { day: `${fmtDate(v.date, { abs: true })}, ${fmtTime(v.time)}` }) : ''; },
  pack(c) { return { place: c.place, ...(Number.isFinite(c.lat) ? { lat: c.lat, lng: c.lng } : {}) }; },
  go(w) {
    if (!w?.place) return; if (window.Lock?.on) { UI.toast(t('pkLock')); return; }
    if (Number.isFinite(w.lat) && Number.isFinite(w.lng)) return Nav.go({ lat: w.lat, lon: w.lng, name: w.place, kind: 'place' });
    const q = encodeURIComponent(`${w.place}, ${emName(State.get().person.emirate || 'Abu Dhabi')}`), k = Nav.pref(), url = k === 'waze' ? `https://waze.com/ul?q=${q}&navigate=yes` : k === 'apple' ? `https://maps.apple.com/?daddr=${q}&dirflg=d` : `https://www.google.com/maps/dir/?api=1&destination=${q}&travelmode=driving`;
    UI.toast(t('wyOpen')); if (window.HimmaAndroid || Nav.small) location.href = url; else window.open(url, '_blank', 'noopener');
  },
  /** a planned visit gets one more reminder: one hour before, with the way. It belongs to the visit (way.visit) and to the same change, so Undo takes both back.
      way: place, lat, lng = where · visit = the visit's id, t = its title · on, at = its day and time · key = what this reminder was made for · auto = its status came from the visit, off = hidden by sync */
  remind(c) {
    const st = State.get(), x = c && c.rid && st.reminders.find(r => r.id === c.rid); if (!x || !x.once || st.reminders.some(r => r.way && r.way.visit === x.id)) return; const v = this.at(x), b = this.before(v.date, v.time); if (!b.ok || v.status || !v.active) return;
    st.reminders.push({ id: uid(), title: t('wyT', { place: c.place }), kind: 'other', time: b.time, once: true, days: [], date: b.date, who: '', notes: '', active: true, start: todayKey(), way: { ...this.pack(c), at: v.time, on: v.date, visit: x.id, t: x.title, key: this.key(v) } }); State.save(); Notify.schedule();
  },
  key(v) { return [v.date, v.time, v.status, v.active].join('|'); },
  /** before every save: a travel reminder follows its visit. Moved → moved, cancelled or done → the same, deleted (or another place now) → gone.
      Only a change of the visit does something here, so what the person does with the travel reminder itself stays. */
  sync() {
    const st = State.get(); if (!st || !st.reminders.some(r => r.way)) return false; const gone = new Set(); let hit = false; const wipe = id => ['status', 'moves'].forEach(k => Object.keys(st[k]).forEach(o => { if (o.startsWith(id + '|')) delete st[k][o]; }));
    st.reminders.forEach(r => {
      const w = r.way; if (!isObj(w) || !r.once) return;
      if (!w.visit) { const l = st.reminders.filter(x => x.once && !x.way && x.kind !== 'medicine' && x.date === r.date && x.time === w.at && Know.named(x.title, w.place)); if (l.length !== 1) return; Object.assign(w, { visit: l[0].id, t: l[0].title, on: r.date }); }   // saved by 5.0
      const x = st.reminders.find(o => o.id === w.visit); if (!x || !x.once || (Know.named(w.t || '', w.place) && !Know.named(x.title, w.place))) { gone.add(r.id); return; }
      const v = this.at(x), key = this.key(v); if (w.key === key) return; w.key = key; w.t = x.title; hit = true;
      if (v.date !== w.on || v.time !== w.at) { wipe(r.id); const b = this.before(v.date, v.time); r.date = b.date; r.time = b.time; w.on = v.date; w.at = v.time; delete w.auto; delete w.told; if (b.ok) { if (w.off) { r.active = true; delete w.off; } } else if (r.active !== false) { r.active = false; w.off = true; } }
      const k = `${r.id}|${r.date}`; if (v.status && (w.auto || !st.status[k])) { st.status[k] = v.status; w.auto = true; } else if (!v.status && w.auto) { delete st.status[k]; delete w.auto; }
      if (!v.active && r.active !== false) { r.active = false; w.off = true; } else if (v.active && w.off && this.before(v.date, v.time).ok) { r.active = true; delete w.off; }
    });
    if (gone.size) { st.reminders = st.reminders.filter(r => !gone.has(r.id)); gone.forEach(wipe); hit = true; } return hit;
  },
  /** after the visit: one question, once, for three days */
  pending() { return State.get().reminders.find(r => { const w = r.way; if (!w || !r.once || w.told || r.run) return false; const n = this.left(w.on || r.date, w.at), v = this.visit(w); return n < -90 && n > -4 * 1440 && !(v && (v.status === 'skipped' || !v.active)); }) || null; },
  visit(w) { const x = w.visit && State.get().reminders.find(r => r.id === w.visit); return x ? this.at(x) : null; },
  /** the visit that is near: from three hours before until half an hour after. Not after the visit or this reminder was ticked. */
  due() { const n = r => this.left(r.way.on || r.date, r.way.at); return State.get().reminders.filter(r => { const w = r.way; if (!w || !r.once || r.run || r.active === false && !w.off) return false; const v = this.at(r), x = this.visit(w); return !v.status && !(x && (x.status || !x.active)) && this.left(w.on || r.date, w.at) > -30 && this.left(v.date, v.time) < 120; }).sort((a, b) => n(a) - n(b))[0] || null; },
  askHTML() { const r = this.pending(); return r ? `<section class="gtpan gttop waytop" aria-label="${h(t('wyBack'))}"><img src="${LOGO_FULL}" alt=""><div><p class="gtq" dir="auto">${h(t('wyAsk', { place: r.way.place }))}</p><div class="gtyn"><button class="yes" data-act="way-told" data-id="${h(r.id)}" data-v="yes">${h(t('yes'))}</button><button data-act="way-told" data-id="${h(r.id)}" data-v="no">${h(t('wyNo'))}</button></div><div class="gtyn one"><button data-act="way-told" data-id="${h(r.id)}" data-v="">${h(t('wyNl'))}</button></div></div></section>` : ''; },
};
Act['way-go'] = el => { let w; try { w = JSON.parse(el.dataset.w); } catch (e) { } Speech.stop(); Way.go(w); };
Act['way-later'] = el => { Speech.stop(); const b = el.closest('.fchk'); b?.querySelector('.fca')?.remove(); b?.querySelector('.msgq')?.remove(); };
Act['way-told'] = el => {
  const st = State.get(), r = st.reminders.find(x => x.id === el.dataset.id), v = el.dataset.v; if (!r?.way) return; r.way.told = true;
  if (v) { const w = { name: r.way.place, lat: r.way.lat, lng: r.way.lng }, p = Know.pick(w, st.places); if (p) p.pod = v; else Actions.apply([{ type: 'save_place', ...w, pod: v, entrance: 'unknown', lift: 'unknown', toilet: 'unknown' }]); UI.toast(t('wyThanks'), 4500, v === 'yes' ? { label: t('cmSend'), fn: () => CMap.open() } : undefined); }
  State.save(); UI.render();
};
{ const _s = State.save; State.save = function () { let hit = false; try { hit = Way.sync(); } catch (e) { console.warn('travel reminder', e); } const r = _s.apply(this, arguments); if (hit) setTimeout(() => Notify.schedule(), 0); return r; }; }
/* Himma moves or cancels a visit: its travel reminder follows by itself, so she never does (or asks) it a second time */
{ const get = occ => State.get().reminders.find(r => r.id === String(occ || '').split('|')[0]), _o = Actions.occ; Actions.occ = function (id) { const o = _o.apply(this, arguments); return o && o.r.way && o.occ !== `${o.r.id}|${o.r.date}` ? null : o; };
  const _a = Actions.apply; Actions.apply = function (list, ...x) { list = P2.arr(list).filter((a, i, l) => { const w = a && ['move_reminder', 'mark'].includes(a.type) && get(a.occ)?.way; return !w || !w.visit || !l.some(b => b && b !== a && b.type === a.type && String(b.occ || '').split('|')[0] === w.visit); }); return _a.call(this, list, ...x); }; }
/* the reminder "Time to go" has the way in it: on Today and in its own sheet */
{ const _r = UI.renderToday; UI.renderToday = function () {
  _r.apply(this, arguments); const s = $('#s-today'), hello = s.querySelector('.tdhello'); if (!hello || Easy.sub) return;
  if (!Mission.topOf()) { const q = Way.askHTML(); if (q) hello.insertAdjacentHTML('afterend', q); }
  const go = Way.due(), next = s.querySelector('.tdnext');
  if (go && next) next.insertAdjacentHTML('beforebegin', `<section class="tdcard tdnext wayday"><h2 dir="auto">${h(go.way.place)}</h2><p>${h(fmtTime(go.way.at))}</p><button class="btn primary" data-act="way-go" data-w="${h(JSON.stringify(Way.pack(go.way)))}">${PkI.go}<span>${h(t('wyShow'))}</span></button></section>`);
}; }

/* ---------- where the check shows ---------- */
{ const _w = Task.work; Task.work = function () { const m = this.m(), x = _w.apply(this, arguments); if (m?.status !== 'done') return x; const c = FamCheck.of(m); return c ? FamCheck.html(c, m.id) + `<div class="gtlk"><button data-act="gt-why" data-id="${h(m.id)}">${h(t('gtWhy'))}</button>${Mission.canUndo(m) ? `<button data-act="ms-undo" data-id="${h(m.id)}">${h(t('undo'))}</button>` : ''}</div>` : x; };
  const _s = Task.say; Task.say = function () { const m = this.step === 'work' ? this.m() : null, c = m?.status === 'done' ? FamCheck.of(m) : null; if (!c) return _s.apply(this, arguments); const x = FamCheck.say(c); setTimeout(() => FamCheck.light(x), 60); return x; };
  const _f = Mission.finish; Mission.finish = function (m) { const r = _f.apply(this, arguments); const c = FamCheck.of(m); if (c) { const b4 = Actions.snap(); Way.remind(c); m.ops = (m.ops || []).concat(Undo.diff(b4)); } return r; }; }
/* in the talk: a visit that was added there */
{ const _p = Chat.push; Chat.push = function (m) {
  if (m?.role === 'bot' && m.ai && L() === 'en') P2.arr(m.asks).forEach(q => FamCheck.propose(m, q));
  else if (m?.role === 'bot' && m.ai && !m.check && P2.arr(m.cards).some(c => c.ok)) { const tk = todayKey(), r = State.get().reminders.slice(-3).reverse().find(x => x.once && x.date >= tk && ['appointment', 'other'].includes(x.kind) && !x.way && m.cards.some(c => c.ok && c.text.includes(x.title))), seen = P2.arr(m.places), hit = r && (seen.find(p => Know.named(`${r.title} ${r.notes || ''}`, p.name)) || (seen.length === 1 ? seen[0] : null)), place = r && (hit?.name || Offers.all().map(o => [].concat(o.name)[0]).find(n => Know.named(r.title, n)) || State.get().places.map(p => p.name).find(n => Know.named(r.title, n)));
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
    I, rows, Q, near,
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
