/* Himmapod — the day under Himma's answer. Ask "What is on today?" and each reminder of that day gets its own row with "Cancel".
   Cancel = only that one time on that one day (status "skipped"), with Undo in the same row. The other days stay.
   Medicine has no Cancel button here: the app never makes it easy to skip a medicine by mistake. A tap on the row opens it.
   Only the date is kept in the chat, the rows are read again from the plan each time. */
Object.entries({ en: ['Cancelled', 'Cancel {title} at {time}'], ar: ['أُلغي', 'إلغاء {title} الساعة {time}'], ur: ['منسوخ', '{time} والا {title} منسوخ کریں'], hi: ['रद्द', '{time} वाला {title} रद्द करें'], tl: ['Kanselado', 'Kanselahin ang {title} sa {time}'], ml: ['റദ്ദാക്കി', '{time}-ലെ {title} റദ്ദാക്കൂ'] }).forEach(([l, x]) => Object.assign(STR[l], { dyOff: x[0], dyX: x[1] }));
const Day = {
  /** the day an answer is about, or ''. The question must name the day, and the answer must name something from that day's plan. */
  of(q, a) {
    q = String(q || ''); const tk = todayKey(), k = /\btomorrow\b|غد[اً]|\bbukas\b|कल|(?:^|\s)کل(?:\s|$)|നാളെ/i.test(q) ? addDays(tk, 1) : /\btoday\b|\bmy (?:day|plan|schedule)\b|اليوم|خطتي|\bngayon\b|आज|آج|ഇന്ന്/i.test(q) ? tk : ''; if (!k) return '';
    const n = Know.norm(a), hit = Sched.on(k).some(o => n.includes(Know.norm(o.r.title)) || String(a).includes(o.time) || String(a).includes(fmtTime(o.time))); return hit ? k : '';
  },
  html(m) {
    if (!isKey(m.day)) return ''; const l = Sched.on(m.day).slice(0, 8); if (!l.length) return ''; const open = m.day >= todayKey() && !window.Lock?.on;
    return `<div class="dyl">${l.map(o => { const off = o.status === 'skipped', done = o.status === 'done', med = o.r.kind === 'medicine', B = (act, label, cls = '') => `<button class="btn sm ${cls}" data-act="${act}" data-occ="${h(o.occ)}" aria-label="${h(act === 'day-off' ? t('dyX', { title: o.r.title, time: fmtTime(o.time) }) : label + ': ' + o.r.title)}">${h(label)}</button>`;
      return `<div class="dyr ${off ? 'off' : ''}"><button class="dyt" data-act="occ-open" data-occ="${h(o.occ)}" data-day="${h(m.day)}"><i class="ic ${KIND_CLASS[o.r.kind]}" aria-hidden="true">${ICON[KIND_ICON[o.r.kind]]}</i><span><b><bdi>${h(o.r.title)}</bdi></b><small>${h(off ? t('dyOff') : done ? t('done') : fmtTime(o.time))}</small></span></button>${!open || done || med && !off ? '' : off ? B('day-on', t('undo')) : B('day-off', t('cancel'))}</div>`; }).join('')}</div>`;
  },
  set(el, v) { const occ = el.dataset.occ; Sched.setStatus(occ, v); UI.render(); Notify.schedule(); buzz(20); setTimeout(() => $(`.dyr [data-act=day-${v ? 'on' : 'off'}][data-occ="${CSS.escape(occ)}"]`)?.focus({ preventScroll: true }), 30); },
};
Act['day-off'] = el => Day.set(el, 'skipped'); Act['day-on'] = el => Day.set(el, null);
{ const _p = Chat.push; Chat.push = function (m) { if (m?.role === 'bot' && !m.day && !m.asks?.length && !m.cards?.length) { const q = State.get().chat.slice(-1)[0]; if (q?.role === 'me') { const d = Day.of(q.text, m.text); if (d) m.day = d; } } return _p.apply(this, arguments); }; }
