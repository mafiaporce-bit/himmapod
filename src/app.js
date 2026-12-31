/* =====================================================================
   Himmapod (from همّة, "determination") — support for People of Determination and their families
   Part 1: app, reminders, letter reader, benefits checklist, accessible
   places, family profile, emergency card. Data stays on this phone.
   Part 2 adds the AI agent (Netlify Function + Claude).
   ===================================================================== */
const APP = { name: 'Himmapod', version: '1.0.0', build: 'part1' };
const LS_KEY = 'himma.v1';
const TESS_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';

/* ------------------------------------------------------------ utils */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const h = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const pad = (n) => String(n).padStart(2, '0');
const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = (k) => { const [y, m, d] = String(k).split('-').map(Number); return new Date(y, m - 1, d); };
const isKey = (k) => /^\d{4}-\d{2}-\d{2}$/.test(String(k || '')) && !isNaN(parseKey(k));
const isTime = (t) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(String(t || ''));
const todayKey = () => dkey(new Date());
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const dayDiff = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const L = () => State.get().settings.lang || 'en';
const LOCALES = { en: 'en-AE', ar: 'ar-AE', ur: 'ur-PK', hi: 'hi-IN', tl: 'fil-PH', ml: 'ml-IN' };   // ur, hi, tl, ml: languages for carers (see langs.js)
const RTL_LANGS = { ar: 1, ur: 1 };
const loc = () => LOCALES[L()] || 'en-AE';
function t(key, vars) { const d = STR[L()] || STR.en; let s = d[key] ?? STR.en[key] ?? key; if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ''); return s; }
function fmtTime(hhmm) { const m = toMin(hhmm); if (m == null) return ''; const d = new Date(2000, 0, 1, Math.floor(m / 60), m % 60); try { return d.toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' }); } catch (e) { return hhmm; } }
function fmtDate(k, opts = {}) { if (!isKey(k)) return ''; const tk = todayKey(); if (!opts.abs) { if (k === tk) return t('today'); if (k === addDays(tk, 1)) return t('tomorrow'); if (k === addDays(tk, -1)) return t('yesterday'); } try { return parseKey(k).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short', ...(opts.year ? { year: 'numeric' } : {}) }); } catch (e) { return k; } }
function fmtDur(min) { min = Math.max(0, Math.round(min)); if (min < 60) return `${min} ${t('min')}`; const hh = Math.floor(min / 60), mm = min % 60; return mm ? `${hh} ${t('h')} ${mm} ${t('min')}` : `${hh} ${t('h')}`; }
const hasArabic = (s) => /[؀-ۿ]/.test(s || '');
const isArabicText = (s) => { const a = (String(s).match(/[؀-ۿ]/g) || []).length, l = (String(s).match(/[A-Za-z]/g) || []).length; return a > l; };
/** which voice language fits a text: Hindi and Malayalam by their script, Urdu by its own letters, Tagalog by its common words */
function speechTag(text) { const s = String(text || ''); if (/[\u0900-\u097F]/.test(s)) return 'hi-IN'; if (/[\u0D00-\u0D7F]/.test(s)) return 'ml-IN'; if (isArabicText(s)) return /[ٹڈڑںےھ]/.test(s) ? 'ur-PK' : 'ar-AE'; if (L() === 'tl') { const w = s.toLowerCase().match(/[a-zñ']+/g) || []; const n = w.filter(x => /^(ang|ng|mga|sa|na|ay|po|ito|hindi|para|kung|at|ko|mo|ni|si|may|wala|ngayon|oras)$/.test(x)).length; if (w.length && n / w.length >= 0.08) return 'fil-PH'; } return 'en-US'; }
const greet = () => { const hr = new Date().getHours(); return hr < 12 ? t('goodMorning') : hr < 17 ? t('goodAfternoon') : t('goodEvening'); };

const ICON = {
  med: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12.5)"/><path d="m9.2 8.6 5.2 7.6"/></svg>',
  therapy: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  appointment: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  renewal: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>',
  other: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',
  speak: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  chev: '<span class="chev"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></span>',
  warn: '<svg viewBox="0 0 24 24"><path d="M12 3 2.5 20h19z"/><path d="M12 9v5M12 17h.01"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  cam: '<svg viewBox="0 0 24 24"><path d="M4 8a2 2 0 0 1 2-2h2l2-2h4l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  img: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
  paste: '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/></svg>',
  sos: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="4"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M8.5 11h2l1-2 1.5 4 1-2h1.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  data: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  parking: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="4"/><path d="M10 17V8h3a2.6 2.6 0 0 1 0 5.2h-3"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  board: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="7" rx="2"/><rect x="14" y="4" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="M14 17.5h7M17.5 14v7"/></svg>',
  pics: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 17l5-5 4 4 2.5-2.5L20 17"/></svg>',
  qr: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M20 20h-2v-2"/></svg>',
};
const KIND_ICON = { medicine: 'med', therapy: 'therapy', appointment: 'appointment', renewal: 'renewal', other: 'other' };
const KIND_CLASS = { medicine: 'med', therapy: 'therapy', appointment: 'appointment', renewal: 'renewal', other: '' };
const NEEDS = ['vision', 'hearing', 'deafblind', 'autism', 'adhd', 'intellectual', 'reading', 'speech', 'mobility', 'emotional', 'chronic', 'other'];   // the official UAE types (Cabinet Resolution 3 of 2018), long-term health and other
const NEED_EM = { mobility: '♿', vision: '👁️', hearing: '👂', autism: '🧩', intellectual: '📘', speech: '💬', deafblind: '🤝', adhd: '⚡', reading: '🔤', emotional: '💗', chronic: '❤️', other: '➕' };
const EMIRATES = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'];
const EMIRATES_AR = { 'Abu Dhabi': 'أبوظبي', 'Dubai': 'دبي', 'Sharjah': 'الشارقة', 'Ajman': 'عجمان', 'Umm Al Quwain': 'أم القيوين', 'Ras Al Khaimah': 'رأس الخيمة', 'Fujairah': 'الفجيرة' };
const emName = (e) => L() === 'ar' ? (EMIRATES_AR[e] || e) : e;
const BENEFIT_KEYS = ['card', 'parking', 'salik', 'nol', 'priority', 'therapy', 'school'];
/** Salik renews the exemption by itself (since December 2026), so an end date typed earlier is not used any more */
const AUTO_RENEW = ['salik'];
const endOf = (b) => AUTO_RENEW.includes(b.key) ? '' : b.expiry || '';

/* ------------------------------------------------------------ state */
function defaultState() {
  return {
    v: 1, onboarded: false,
    settings: { lang: (navigator.language || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en', textSize: 1, contrast: false, simple: false, theme: 'auto', notify: false, darkOnce: true },
    user: { role: 'parent', name: '' },
    person: { name: '', age: '', needs: [], emirate: 'Abu Dhabi', conditions: '', allergies: '', meds: '', blood: '' },
    contacts: [], reminders: [], status: {}, moves: {}, docs: [],
    benefits: BENEFIT_KEYS.map(k => ({ id: uid(), key: k, title: '', status: 'todo', expiry: '', notes: '' })),
    places: [], chat: [], meta: { created: new Date().toISOString(), demo: false },
  };
}
const State = (() => {
  let s = null, timer = null, last = null, gone = false;   // last = the text this tab read or wrote last
  const disk = () => { try { return localStorage.getItem(LS_KEY); } catch (e) { return last; } };
  function migrate(p) { const d = defaultState(); const o = { ...d, ...p }; o.settings = { ...d.settings, ...(p.settings || {}) }; if (!p.settings?.darkOnce) { o.settings.darkOnce = true; if (o.settings.theme === 'light') o.settings.theme = 'dark'; }   /* 4.10: everyone moves to dark blue one time; choosing Light again stays */ delete o.settings.voice; delete o.settings.kokoroVoice; o.user = { ...d.user, ...(p.user || {}) }; o.person = { ...d.person, ...(p.person || {}) }; o.meta = { ...d.meta, ...(p.meta || {}) }; ['contacts', 'reminders', 'docs', 'benefits', 'places', 'chat'].forEach(k => { if (!Array.isArray(o[k])) o[k] = d[k]; o[k] = o[k].filter(isObj); }); o.contacts.forEach(c => { if (typeof c.phone === 'string') c.phone = latin(c.phone); }); ['status', 'moves'].forEach(k => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; }); if (!Array.isArray(o.person.needs)) o.person.needs = []; return o; }
  return {
    load() { try { const raw = disk(); if (raw) { s = migrate(JSON.parse(raw)); last = raw; } } catch (e) { console.warn('load failed', e); } if (!s) s = defaultState(); return s; },
    get: () => s,
    save() { clearTimeout(timer); timer = setTimeout(() => this.saveNow(), 60); },
    /** another tab saved since this one last looked: take its changes in, and keep mine */
    pull() {
      const raw = disk(); if (!s || raw === last) return false; if (raw === null) { gone = true; return false; }   // deleted in another tab
      let other, base; try { other = migrate(JSON.parse(raw)); base = last ? migrate(JSON.parse(last)) : null; } catch (e) { return false; }
      const all = !s.onboarded ? other : base ? merge3(base, s, other) : s; last = raw; if (all !== s) adopt(s, all); return true;
    },
    saveNow() { clearTimeout(timer); if (gone) return; try { this.pull(); } catch (e) { console.warn('pull failed', e); } if (gone) return; const now = JSON.stringify(s); if (now === last) return; try { localStorage.setItem(LS_KEY, now); last = now; } catch (e) { console.warn('save failed', e); UI.toast('Storage is full or blocked'); } },
    /** a new plan instead of this one. check() runs first: if it throws, the old plan stays. */
    reset(n, check) { const old = s; s = n ? migrate(JSON.parse(JSON.stringify(n))) : defaultState(); if (check) { try { check(); } catch (e) { s = old; throw e; } } last = disk(); gone = false; this.saveNow(); },
  };
})();

/* ------------------------------------------------------------ schedule */
const Sched = {
  /** All reminder occurrences shown on a date, sorted by time. */
  on(key) {
    const st = State.get(); const out = []; const wd = parseKey(key).getDay();
    st.reminders.forEach(r => {
      if (r.active === false) return;
      const recurs = r.once ? r.date === key : (Array.isArray(r.days) && r.days.includes(wd) && (!r.start || key >= r.start) && (!r.until || key < r.until));   // until = the first day without it
      if (recurs) {
        const occ = `${r.id}|${key}`; const mv = st.moves[occ];
        if (mv && mv.date !== key) return; // moved away
        out.push({ r, occ, key, time: mv ? mv.time : r.time, moved: !!mv, status: st.status[occ] || null });
      }
    });
    Object.entries(st.moves).forEach(([occ, mv]) => {
      if (mv.date !== key) return; const [rid, orig] = occ.split('|'); if (orig === key) return;
      const r = st.reminders.find(x => x.id === rid); if (!r || r.active === false) return;
      if (r.once ? r.date !== orig : r.until && orig >= r.until) return;   // the day it was moved from is not part of the plan any more
      out.push({ r, occ, key, time: mv.time, moved: true, origDate: orig, status: st.status[occ] || null });
    });
    return out.sort((a, b) => (toMin(a.time) ?? 0) - (toMin(b.time) ?? 0));
  },
  isMissed(o) { if (o.status) return false; if (o.key < todayKey()) return true; if (o.key > todayKey()) return false; return (toMin(o.time) ?? 0) + 30 < nowMin(); },
  setStatus(occ, v) { const st = State.get(); if (v) st.status[occ] = v; else delete st.status[occ]; State.save(); Notify.schedule(); },
  move(occ, date, time) { const st = State.get(); st.moves[occ] = { date, time }; delete st.status[occ]; State.save(); Notify.schedule(); },
  /** Next free day (within 14 days) at the same time, avoiding another reminder within 60 minutes. */
  suggest(o) { for (let i = 1; i <= 14; i++) { const k = addDays(todayKey(), i); const clash = this.on(k).some(x => x.status !== 'skipped' && Math.abs((toMin(x.time) ?? 0) - (toMin(o.time) ?? 0)) < 60); if (!clash) return { date: k, time: o.time }; } return { date: addDays(todayKey(), 1), time: o.time }; },
  /** the first thing of today that is still open and not missed yet: also the one that was due some minutes ago */
  next() { return this.on(todayKey()).find(o => !o.status && !this.isMissed(o)) || null; },
  /** Alerts: missed today + renewals within 60 days. */
  alerts() {
    const st = State.get(); const out = []; const tk = todayKey();
    this.on(tk).filter(o => this.isMissed(o)).forEach(o => out.push({ kind: 'missed', o }));
    st.benefits.forEach(b => { if (!endOf(b) || b.status === 'na' || b.status === 'todo') return; const n = dayDiff(tk, b.expiry); if (n <= 60) out.push({ kind: n < 0 ? 'expired' : 'renew', title: Benefits.title(b), date: b.expiry, n, id: b.id }); });
    st.reminders.filter(r => r.kind === 'renewal' && r.once && r.date && r.active !== false).forEach(r => { const occ = `${r.id}|${r.date}`, date = (st.moves[occ] || {}).date || r.date, n = dayDiff(tk, date); if (n >= 0 && n <= 30 && !st.status[occ]) out.push({ kind: 'renew', title: r.title, date, n, rid: r.id }); });   // moved: the new day counts
    return out;
  },
};

/* ------------------------------------------------------------ speech */
/* What Himma is saying right now and how far she is. After a false alarm (a door, a cough, her own echo) she goes on from the sentence
   where she stopped (Speech.again in flow.js). In memory only: never saved, sent or logged. */
const Said = {
  job: null, cut: null, kept: null,   // kept: the rest of an answer whose first sentence was cut (flow.js)
  /** a voice begins a text. o: { done, reply, secret, live: the language of the live voice, audio: it plays in the page } */
  begin(text, o) { Turn.voice(); this.job = { text: String(text || '').replace(/\s+/g, ' ').trim(), at: 0, len: 0, pos: 0, ...o }; this.cut = this.kept = null; },
  /** she reached a new piece of it, or a word in that piece */
  cue(kind, text, index) {
    const j = this.job; if (!j) return;
    if (kind === 'start' && text) { const x = String(text).replace(/\s+/g, ' ').trim(); let i = j.text.indexOf(x, j.at); if (i < 0) i = j.text.indexOf(x); if (i >= 0) { j.at = j.pos = i; j.len = x.length; } }
    else if (kind === 'boundary' && Number.isInteger(index) && index >= 0) j.pos = Math.min(j.text.length, Math.max(j.pos, j.at + (j.len ? Math.min(index, j.len) : index)));
  },
  /** read to the end */
  end() { this.job = null; },
  /** stopped in the middle: keep the rest, from the start of the sentence where she was */
  mark() {
    const j = this.job; this.job = null; if (!j) return; let pos = j.pos; const a = Speech.audio;
    if (j.audio && j.len && a && a.duration > 0 && isFinite(a.duration)) pos = j.at + Math.floor(j.len * Math.min(1, a.currentTime / a.duration));
    const all = [...j.text.slice(0, pos).matchAll(/[.!?؟…]+["”’)]*\s+/g)], m = all[all.length - 1], from = m ? m.index + m[0].length : 0;
    if (j.audio && !j.live) { this.cut = { rest: j.text, whole: true, tape: true, done: j.done || null, reply: j.reply || null, live: '', at: Date.now() }; return; }   // a recorded sentence: once more as a whole, so the voice stays the same
    this.cut = { rest: j.text.slice(from).trim(), whole: from === 0, done: j.done || null, reply: j.reply || null, secret: j.secret, live: j.live || '', at: Date.now() };
  },
};
/* ONE voice of this device for each language, the same one every time: another voice would scare people. It is chosen once and remembered
   on this device only (himma.voice; never synced or shared), and changes only when the person picks another in Settings, or when it is gone
   from the device. First a voice that is on the device itself (it also works without internet, and only such a voice may read private words),
   then a woman's voice, then one we know nothing about. A man's voice comes last: silence would be worse for somebody who cannot read.
   A voice of another language is never used. The Android app does the same in Voice.kt. */
const OwnVoice = {
  KEY: 'himma.voice', mem: {}, told: false,
  WOMAN: /(?:^|[^\p{L}])(?:female|woman|samantha|zira|jenny|aria|ava|allison|susan|victoria|karen|moira|tessa|serena|kate|fiona|veena|hazel|heera|sonia|libby|emma|michelle|ana|joanna|salli|kendra|kimberly|ivy|catherine|natasha|neerja|rosa|hoda|salma|fatima|zariyah|laila|kalpana|swara|lekha|uzma|gul|blessica|sobhana)(?=$|[^\p{L}])|^google us english$/iu,
  MAN: /(?:^|[^\p{L}])(?:male|man|david|mark|guy|davis|tony|jason|daniel|alex|fred|george|ryan|james|ravi|prabhat|rishi|oliver|thomas|arthur|aaron|gordon|william|liam|brian|andrew|eric|roger|steffan|christopher|naayf|hamed|shakir|majed|maged|hemant|madhur|asad|salman|angelo|midhun)(?=$|[^\p{L}])/iu,
  lang(tag) { const l = String(tag).split(/[-_]/)[0].toLowerCase(); return l === 'tl' ? 'fil' : l; },
  all() { try { return window.speechSynthesis ? Array.from(speechSynthesis.getVoices()) : []; } catch (e) { return []; } },
  read() { let j = null; try { j = JSON.parse(localStorage.getItem(this.KEY) || 'null'); } catch (e) { } return j && typeof j === 'object' && !Array.isArray(j) ? j : this.mem; },
  keep(l, name) { const j = { ...this.read(), [l]: name }; this.mem = j; try { localStorage.setItem(this.KEY, JSON.stringify(j)); } catch (e) { } },
  /** the voices of one language, the best first. Always in the same order. */
  list(tag) {
    const l = this.lang(tag), rank = v => { const n = v.name || ''; return (this.WOMAN.test(n) ? 0 : this.MAN.test(n) ? 100 : 5) + (v.localService === true ? 0 : 10); }, exact = v => String(v.lang).replace('_', '-').toLowerCase() === String(tag).toLowerCase() ? 0 : 1, fine = v => /natural|enhanced|premium/i.test(v.name || '') ? 0 : 1;
    return this.all().filter(v => v.lang && this.lang(v.lang) === l).sort((a, b) => rank(a) - rank(b) || exact(a) - exact(b) || fine(a) - fine(b) || (b.default === true) - (a.default === true) || (String(a.name) < String(b.name) ? -1 : 1));
  },
  /** the one voice for this language, or null */
  get(tag) {
    const l = this.lang(tag), list = this.list(tag); if (!list.length) return null; const mine = this.read()[l], v = list.find(x => x.name === mine); if (v && (v.localService === true || !list.some(x => x.localService === true))) return v;
    this.keep(l, list[0].name); return list[0];
  },
  /** for Settings: up to 4 voices to hear, { name, on }. Only those on the device itself, when there are any. An old Android app has no list. */
  choices(tag) {
    if (window.HimmaAndroid) { try { return typeof HimmaAndroid.voices === 'function' ? P2.arr(JSON.parse(HimmaAndroid.voices(this.lang(tag)))).filter(v => v && typeof v.name === 'string').slice(0, 4) : []; } catch (e) { return []; } }
    const now = this.get(tag), all = this.list(tag), own = all.filter(v => v.localService === true), l = own.length ? own : all, four = l.slice(0, 4); if (now && !four.includes(now)) four[3] = now; return four.map(v => ({ name: v.name, on: v === now }));
  },
  choose(tag, name) { if (!window.HimmaAndroid) { if (this.list(tag).some(v => v.name === name)) this.keep(this.lang(tag), name); return; } try { if (typeof HimmaAndroid.setVoice === 'function') HimmaAndroid.setVoice(this.lang(tag), name); } catch (e) { } },
  /** no voice for this language: the words stay on the screen, and she says so once */
  none() { if (this.told) return; this.told = true; UI.toast(t('ovNone'), 6000); },
};
const Speech = {
  /** how fast she speaks: 1 = normal. "Slower please" makes it 0.8 and it stays so (settings.voiceRate) */
  RATES: [.7, .8, 1, 1.2],
  rate() { const r = State.get()?.settings.voiceRate; return this.RATES.includes(r) ? r : 1; },
  speaking: false, run: 0, audio: null, reply: null, preparingRun: -1,
  // The Stop button is available while loading. The voice indicator follows playback.
  voicing: false,
  cue(kind, text = '', index = 0, rate = 1) {
    Said.cue(kind, text, index);
    if (kind === 'end' && !this.voicing) return;
    this.voicing = kind !== 'end';
    try {
      if (typeof HimmaFace !== 'undefined') HimmaFace.cue?.(kind, text, index, rate);
    } catch { /* A drawing error must never interrupt the voice. */ }
  },
  SILENT: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=',
  unlock() { try { const a = this.audio || (this.audio = $('#ttsAudio')); if (a && (!a.src || a.src.startsWith('data:'))) { a.src = this.SILENT; a.play().catch(() => { }); } } catch (e) { } },
  chunk(text) { const parts = String(text).replace(/\s+/g, ' ').match(/[^.!?؟]+[.!?؟]+|[^.!?؟]+$/g) || [text]; const out = []; let cur = ''; parts.forEach(p => { if ((cur + p).length > 220 && cur) { out.push(cur.trim()); cur = p; } else cur += p; }); if (cur.trim()) out.push(cur.trim()); return out; },
  /** secret: true = the whole text is private (emergency card, reminders, letters, talk board). Other texts are private when a part of them is (Natural.secret).
      A browser may use a voice on the internet and send it the words. A private text is only read by a voice that is on this device. */
  async speak(text, onDone, reply, secret) {
    text = String(text || '').trim(); if (!text) return; this.stop(); const run = ++this.run, own = secret === true || Natural.secret(text);
    Said.begin(text, { done: onDone, reply, secret });
    this.reply = reply || null; this.speaking = true; this.paint();
    try {
      if (window.speechSynthesis && !OwnVoice.all().length && (own || Date.now() - this.born < 1000)) { await this.voices(); if (run !== this.run) return; }
      if (!own || !window.speechSynthesis || this.own(speechTag(text))) this.phone(text, speechTag(text), run, own);
      else {   // no voice of its own: only what is not private is said. The rest stays on the screen.
        const open = secret === true || L() !== 'en' ? '' : Natural.safe(text); if (!open || Natural.secret(open)) this.stop(); else this.phone(open, speechTag(open), run);
        voiceNotice('own');
      }
    } catch (_) { this.phoneError(run); }
  },
  /** a voice for this language that is installed on the device */
  own(tag) { const v = OwnVoice.get(tag); return v && v.localService === true ? v : null; },
  /** some browsers bring the list of voices a moment later */
  born: Date.now(),
  voices() { return new Promise(res => { const at = Date.now(), look = setInterval(() => { if (speechSynthesis.getVoices().length || Date.now() - at > 1000) { clearInterval(look); res(); } }, 50); }); },
  phoneError(run) {
    if (run !== this.run || !this.speaking) return;
    this.stop(); // Don't read the rest of a failed multi-part reply out of context.
    voiceNotice('playback');
  },
  phone(text, lang, run, own) {
    if (!window.speechSynthesis) { this.phoneError(run); return; }
    const tag = lang === 'ar' ? 'ar-AE' : lang === 'en' ? 'en-US' : lang; lang = tag.split('-')[0];
    const v = own ? this.own(tag) : OwnVoice.get(tag); if (!v && OwnVoice.all().length) { this.stop(); OwnVoice.none(); return; }   // never a voice of another language
    const parts = this.chunk(text); speechSynthesis.cancel();   // in short pieces: some browsers stop in the middle of a long text
    let active = -1;
    parts.forEach((x, i) => {
      if (run !== this.run || !this.speaking) return;
      const u = new SpeechSynthesisUtterance(x);
      u.lang = tag; u.rate = (State.get().settings.simple ? 0.9 : 1) * this.rate();
      if (v) u.voice = v;
      const valid = () => run === this.run && this.speaking && i >= active;
      u.onstart = () => {
        if (!valid()) return;
        active = i;
        this.cue('start', x, 0, u.rate);
      };
      u.onboundary = e => {
        if (!valid() || !Number.isInteger(e.charIndex) || e.charIndex < 0 || e.charIndex >= x.length) return;
        if (active !== i || !this.voicing) u.onstart();
        this.cue('boundary', x, e.charIndex, u.rate);
      };
      u.onpause = () => { if (valid() && active === i) this.cue('end'); };
      u.onresume = e => { if (valid() && active === i) this.cue('start', x, e.charIndex || 0, u.rate); };
      const finish = failed => {
        if (!valid()) return;
        active = i + 1;
        this.cue('end');
        if (failed || i === parts.length - 1) { Said.end(); this.speaking = false; this.paint(); }
      };
      u.onerror = e => {
        if (!valid()) return;
        if (e?.error === 'canceled' || e?.error === 'interrupted') finish(true);
        else this.phoneError(run);
      };
      u.onend = () => finish(false);
      speechSynthesis.speak(u);
    });
  },
  stop() { if (this.speaking) Said.mark(); else Said.job = null; this.run++; this.speaking = false; this.cue('end'); try { speechSynthesis.cancel(); } catch (e) { } if (this.audio) { try { this.audio.pause(); } catch (e) { } } this.paint(); },
  toggle(text, secret) { if (this.speaking) this.stop(); else this.speak(text, null, null, secret); },
  paint() {
    // One reply owns the Stop button, including the brief wait for a voice.
    if (!this.speaking && this.preparingRun !== this.run) this.reply = null;
    Chat.paintSpeech();
    const on = this.speaking; const rb = $('#readBtn'); if (rb) rb.classList.toggle('on', on); $$('[data-speak]').forEach(b => { b.innerHTML = (on ? ICON.stop : ICON.speak) + `<span>${h(on ? t('stop') : (b.dataset.label || t('listen')))}</span>`; }); },
};
/* How long Himma waits. One clock for the website and the Android app: it starts with the microphone, stands still while the
   person talks, and is not restarted when the phone or the browser closes its microphone too early (that is done quietly).
   NEVER cut a person off: "finished" means that the VOICE was quiet for PAUSE (3 seconds, or 5 or 8 in Settings), not only that no new
   words came: phones often write the words late. A sentence that is clearly not finished ("... and", "I want to") gets 3 seconds more.
   A whole question goes after 1 second of quiet, and never later than 2.2 seconds after its last word, however loud the room is. */
const Wait = {
  tick: 0, t0: 0, changed: 0, text: '', talk: 0, hushed: 0, loud: 0, floor: null, near: 0, last: [], call: false,
  /** quiet seconds after a finished sentence: 1 = quick, like a phone call. 5 and 8 (and 3, chosen after 5.0) are for people who speak slowly. */
  get PAUSE() { const S = State.get()?.settings || {}, n = S.micPause; return (n === 5 || n === 8 || n === 3 && S.micPauseV === 2 ? n : 1) * 1000; },
  OPEN: /(?:^| )(?:and|or|but|so|because|cause|to|the|a|an|my|our|his|her|your|for|with|at|in|on|of|from|about|i|we|he|she|they|is|are|am|was|um+|uh+|er+|hmm+|like|then|if|when|that|want|need|would|can|could|please|و|او|أو|لان|لأن|الى|إلى|في|من|مع|على|عن|ان|أن|يعني|اريد|أريد|اور|یا|لیکن|کیونکہ|کو|میں|سے|کا|کی|और|या|लेकिन|क्योंकि|को|में|से|का|की|at|o|pero|kasi|sa|ng|ang|para|gusto|എന്നിട്ട്|പിന്നെ|കാരണം|എനിക്ക്)$/u,
  /** how long it must be quiet after these words */
  need(text) { return this.PAUSE + (this.half(text) ? Math.max(2000, Math.min(3000, this.PAUSE)) : 0); },
  /** the sentence stops in the middle: "I want to…", "remind me to…", "call…". A whole question that ends with a small word ("where are you from") does not. */
  half(text) {
    const all = String(text || '').toLowerCase().replace(/(\p{L})['’](?=\p{L})/gu, '$1').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(), s = all.replace(/^(?:(?:um+|uh+|er+|so|and|but|ok|okay|hey|hi|hello|himma|hima|please|now|well|then) )+(?=\p{L})/u, '');
    const nice = s.replace(/(?: (?:please|himma|hima))+$/, ''); if (nice !== s) return nice.split(' ').length < 2 || this.half(nice);   // "call mom please" is whole, "can you please" is not
    return this.BARE.test(s) || this.OPEN.test(s) && !this.asked(s);
  },
  /** only a wish without the rest */
  BARE: /^(?:(?:can|could|will|would) you|(?:(?:(?:can|could|will|would) you|i (?:want|need|would like) to|id like to|lets|help me|help me to) )?(?:please )?(?:call|ring|text|remind me|remind|tell|tell me|send|open|find|find me|add|write|show me|take me|bring me|move|look for|search for))$/,
  /** a whole question, although its last word is a small one. At least 3 words, a question word (or do, is, can…) in front, and a verb.
      "What is the price of" and "is there a park in" still stop in the middle. */
  asked(s) {
    const w = s.split(' ').length, q = /^(?:what|whats|where|wheres|when|whens|who|whos|whom|whose|which|why|how|hows)(?= )/.exec(s)?.[0].replace(/s$/, '') || '', yn = /^(?:do|does|did|is|are|am|was|were|can|could|will|would|shall|should|has|have|may) /.test(s); if (w < 3 && !/^(?:whats|wheres|whos|hows) \w+$/.test(s) || !q && !yn) return false;
    const PRO = '(?:you|it|this|that|these|those|they|we|i|he|she)', be = '(?:is|are|am|was|were|s)', end = r => new RegExp('(?:^| )(?:' + r + ')$').test(s);
    if (end(PRO + ' (?:is|are|was|were|am)') && (q || / (?:what|where|who|how|when|which|why) /.test(s))) return true;   // "do you know what time it is"
    if (q) {
      if (end(be + ' (?:i|we|he|she|they)') || end('(?:whos|wheres|hows|whats) (?:he|she|that)')) return true;   // "who is he", "where am I"
      if (end(be + ' (?:that|his|hers)') || end('(?:do|does|did) \\w+(?: \\w+)? (?:want|need|like)')) return true;   // "what is that", "what do you want"
      if (end('would ' + PRO + ' like') || end('then')) return true;
      if (/^(?:what|where|who|which)$/.test(q) && end(PRO + '(?: \\w+ing)? (?:for|from|with|like|at|in|on|of|about)')) return !/^(?:what|which|who) (?:do|can|should|did) \w+ (?:want|need)/.test(s);   // "where are you from", "what is this for"
      if (/^(?:what|how)$/.test(q) && end('like') && !end('(?:i|we|he|she|they|you|would|will|to) like')) return true;   // "what is the weather like"
      if (q === 'where' && end('from') || q === 'what' && end('\\w+ for') && new RegExp('^whats? (?:' + be + ' )?(?:the|this|that|my|your|a) \\w+(?: \\w+)? for$').test(s)) return true;
      if (/^(?:what|who|which|where)$/.test(q) && end('(?:made|afraid|scared|thinking|dreaming|tired|proud) of|(?:look|looking|wait|waiting|ask|asking|pay|good|used) for|(?:talk|talking|speak|speaking|think|thinking|worried|happy) about|(?:talk|talking|speak|speaking|play|playing|live|living|stay|go|going|come|coming|eat|work) with|(?:talk|talking|speak|speaking|listen|listening|write|writing|go|going|belong) to|(?:live|stay|sit|sleep) in|(?:look|looking) at|(?:\\w+) (?:is it|are you|are we) (?:in|on|at|from)')) return true;
    }
    if (end('(?:do|repeat|say|read|explain|open|see|fix|play|stop|hear|know|like|show me|send|change|mean|turn|write) that')) return !/^(?:do|does|did) \w+ know that$/.test(s);
    if (end('(?:call|see|know|tell|ask|help|message|text|visit|meet|love|like|remind) (?:her|his)')) return true;
    if (end('(?:turn|switch|put) (?:it|that|this|(?:the|my) \\w+(?: \\w+)?) on') || end('(?:come|let \\w+|go|get) in')) return true;
    return false;
  },
  /** the last moment with a new word. A voice that is as loud as the person counts a little longer, because words can come late:
      up to 1.2 seconds after a finished sentence, up to 8 in the middle of one. Noise in the room (TV, fan, other people) never keeps her waiting. */
  get heard() { const v = this.talk ? Date.now() : this.loud; return Math.max(this.changed, Math.min(v, this.changed + (this.half(this.text) ? 8000 : 1200))); },
  /** how loud it is right now, 0 to 10, from the phone. The room (floor) and the person's own voice (near) are learned while listening. */
  sound(level) {
    const n = Date.now(); if (this.floor === null || level < this.floor) this.floor = level; else this.floor += (level - this.floor) * .012;
    this.last.push([n, level]); while (this.last.length && n - this.last[0][0] > 900) this.last.shift();
    if (level >= 3 && level >= this.floor + 2.500 && level >= this.near - 1.500) this.loud = n;
  },
  get ms() { const n = State.get()?.settings.micWait; return Math.max([10, 15, 30].includes(n) ? n : 10, this.call ? 20 : 0) * 1000; },   // in the middle of a talk she stays with the person longer
  /** send = the person has stopped talking. expire = nobody spoke. */
  start(send, expire) {
    this.stop(); this.t0 = Date.now(); this.changed = this.talk = this.hushed = this.loud = this.near = 0; this.floor = null; this.last = []; this.text = '';
    this.tick = setInterval(() => {
      if (!Mic.active) { this.stop(); return; } const n = Date.now();
      if (this.text) { if (n - this.heard >= this.need(this.text)) { this.stop(); send(); } return; }
      if (this.talk && n - this.talk < 10000 || n - this.hushed < Math.max(1500, this.PAUSE) || n - this.loud < 1500 && n - this.t0 < this.ms + 10000) return;   // a voice, but no words yet (a noise that goes on does not count)
      if (n - this.t0 >= this.ms) { this.stop(); expire(); }
    }, 150);
  },
  stop() { clearInterval(this.tick); this.tick = 0; },
  /** new words count, the same words once more do not */
  words(text) { const k = String(text || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(); if (k && k !== this.text) { this.text = k; this.changed = Date.now(); const top = Math.max(0, ...this.last.map(x => x[1])); this.near = this.near ? this.near * .6 + top * .4 : top; } },
  voice(on) { if (on) this.talk = this.talk || Date.now(); else if (this.talk) { this.talk = 0; this.hushed = Date.now(); } },
  /** the microphone closed by itself: is there still time? */
  more() { return !!this.tick && !document.hidden; },
  /** answered at once: an emergency, or a clear short yes or no to her question. Everything else waits for the end of the sentence. */
  now(text) { return !!text && (Chat.isEmergency(text) || !!((Himma.pending || Task.waits()) && HimmaActions.reply(text))); },
  open() { return this.more() && Date.now() - this.heard < this.need(this.text) - 150; },
};
const Mic = {
  /** open = the phone or the browser has said that it really hears now. Only then "Listening…", the ear and the soft sound (Cue in himma.js) */
  open: null, late: 0,
  opened() { clearTimeout(this.late); if (!this.active || this.open !== false) return; this.open = true; Cue.play('listen'); Himma.paintVoice?.(); window.Hands?.paint(); },
  /** called right after the microphone was asked for. An old app never says "open": there it counts at once. */
  opening() { this.open = false; clearTimeout(this.late); const old = window.HimmaAndroid && typeof HimmaAndroid.listenMore !== 'function'; if (old) this.opened(); else { this.late = setTimeout(() => this.opened(), 2000); window.Hands?.paint(); } },
  rec: null, active: false, again: false,   // again = nobody spoke: "Tap to talk again"
  ok() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); },
  listen(onText, onEnd) {
    if (this.active && this.rec) {
      // A second tap cancels. Never send a late transcript from a stopped mic.
      const old = this.rec;
      this.rec = null; this.active = false; Wait.stop();
      try { old.abort(); } catch (_) {}
      HimmaFace.level?.(0);
      onEnd?.(); Himma.paintVoice?.(); return;
    }
    if (!this.ok()) { voiceNotice('unsupported'); return; }
    Turn.ear();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    // A computer keeps one long recording. A phone closes it after each sentence, and then its own end counts.
    const long = matchMedia('(pointer:fine)').matches && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    let r = null, said = '', words = '', opened = 0, quick = 0;
    const join = (a, b) => [a, b].filter(Boolean).join(' ');
    // A browser may deliver both an error and an end event, or end after a new tap.
    const finish = () => {
      if (!r || this.rec !== r) return false;
      const wanted = this.active && !!r.onresult;
      this.rec = null; this.active = false; Wait.stop();
      HimmaFace.level?.(0);
      onEnd?.(); Himma.paintVoice?.();
      return wanted;
    };
    const send = () => { const old = r; if (!finish()) return; try { old.abort(); } catch (_) {} onText(words); };
    const expire = () => { const old = r; if (!finish()) return; try { old.abort(); } catch (_) {} this.again = true; Talk.missed(); Cue.play('stop'); Himma.paintVoice?.(); };
    const open = () => {
      const x = new SR(); r = this.rec = x; opened = Date.now();
      x.lang = L() === 'en' ? Heard.tag() : (LOCALES[L()] || 'en-US');   // My English (hear.js)
      x.maxAlternatives = 5;     // up to 5 guesses: Heard.pick chooses (hear.js)
      x.interimResults = true;   // the words show while the person talks (Live in himma.js)
      x.continuous = long;
      x.onstart = () => { if (this.rec === x) this.opened(); };
      // Reuse browser speech events. No second microphone stream is opened.
      x.onspeechstart = () => { if (this.active && this.rec === x) { Wait.voice(true); HimmaFace.level?.(1, true); } };
      x.onspeechend = () => { if (this.rec === x) { Wait.voice(false); HimmaFace.level?.(0, false); } };
      x.onresult = e => {
        if (this.rec !== x) return;
        const all = Array.from(e.results), text = all.map(y => y[0]?.transcript || '').join(' ').replace(/\s+/g, ' ').trim(); if (!text) return; this.opened();
        words = join(said, text); Heard.web(all, said, words); Wait.words(words); Live.words(words);
        if (all.every(y => y.isFinal) && Wait.now(words)) send();
      };
      x.onerror = e => {
        if (this.rec !== x) return;
        if (e.error === 'language-not-supported' && this.active && Heard.fall()) { x.over = true; try { open(); return; } catch (_) { } }   // this accent is not on the device: once more with en-US, quietly
        if (e.error === 'no-speech' && this.active && x.onresult && Wait.more()) return;   // only silence: onend opens it again
        if (words && this.active && !['network', 'aborted'].includes(e.error) && isOnline()) { send(); return; }   // it could not be opened again: use what was said
        if (!finish() || e.error === 'aborted') return;
        if (e.error === 'network' || !isOnline()) { Talk.end(); Live.hold(Live.text() || words, false); return; }   // the internet went away: keep what was heard
        const denied = ['not-allowed', 'service-not-allowed'].includes(e.error);
        if (Talk.missed(denied) && e.error === 'no-speech') return;   // nobody answered in a longer talk: end it quietly
        voiceNotice(denied ? 'denied' : e.error === 'no-speech' ? 'missed' : 'unsupported');
      };
      x.onend = () => {
        if (this.rec !== x || x.over) return; x.over = true;
        if (!this.active || !x.onresult || document.hidden) { finish(); return; }
        Wait.voice(false); if (words && !Wait.open()) { send(); return; }   // a phone closes it after each sentence: she opens it again and waits for the rest
        said = words; quick = Date.now() - opened < 400 ? quick + 1 : 0;
        if (quick > 4 || !Wait.more()) { if (words) send(); else if (finish() && !Talk.missed()) voiceNotice('missed'); return; }
        setTimeout(() => { if (this.rec !== x || !this.active) return; try { open(); } catch (_) { if (words) send(); else if (finish() && !Talk.missed()) voiceNotice('unsupported'); } }, quick ? 400 : 60);   // quietly, no sound and no new clock
      };
      x.start();
    };
    this.active = true; this.again = false; Wait.start(send, expire);
    /** the person taps "send": use the words heard so far */
    this.take = () => { if (!(words || Live.kept)) return; const old = r; if (!finish()) return; try { old.abort(); } catch (_) {} if (words) onText(words); else Live.give(); };
    Himma.paintVoice?.();
    try { open(); } catch (e) { if (finish()) voiceNotice(e.name === 'NotAllowedError' ? 'denied' : 'unsupported'); }
  },
};
/* ONE place that says what Himma is doing right now. Only one thing at a time: while she listens for words her voice is off,
   and while she speaks no words are heard. The picture (ear, cube, star), the labels and the checks all ask here. */
const Turn = {
  /** her turn is over: this long it is quiet, then the microphone opens. A tap never waits. */
  GAP: 1000,
  /** 'listening' | 'speaking' | 'thinking' | 'ready' */
  now() {
    const H = window.Hands;
    if (Mic.active) return Mic.open === false ? 'ready' : 'listening';
    if (Speech.voicing) return 'speaking';
    if (H?.gap) return 'ready';
    return Agent.busy || H?.thinking || H?.on || Speech.speaking || Speech.reply || UI.tab === 'ask' && Task.busy() ? 'thinking' : 'ready';
  },
  /** the microphone opens for words: her voice ends first */
  ear() { if (Speech.speaking || Speech.voicing) Speech.stop(); },
  /** a voice begins: the microphone closes first, and a longer talk ends (the voice was asked for by a tap, or is a reminder) */
  voice() { if (window.Hands?.gap) { window.Hands.park(); return; } if (!Mic.active) return; if (window.Hands?.on) window.Hands.park(); else { Talk.end(); Mic.listen(); } },
};
/* leaving the app or the browser page closes the microphone at once */
document.addEventListener('visibilitychange', () => { if (document.hidden && Mic.active && !window.HimmaAndroid) Mic.listen(); });

/* ------------------------------------------------------------ letter reader (OCR + dates) */
const Reader = {
  worker: null,
  loadScript() { return new Promise((res, rej) => { if (window.Tesseract) return res(); const s = document.createElement('script'); s.src = TESS_URL; s.integrity = 'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F'; s.crossOrigin = 'anonymous'; s.onload = () => res(); s.onerror = () => rej(new Error('offline')); document.head.appendChild(s); }); },
  async ocr(file, onProg) {
    await this.loadScript();
    if (!this.worker) this.worker = await Tesseract.createWorker('ara+eng', 1, { logger: m => { if (m && m.status === 'recognizing text' && onProg) onProg(Math.round((m.progress || 0) * 100)); } });
    const img = await this.shrink(file, 2000);
    const { data } = await this.worker.recognize(img);
    return (data && data.text || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  },
  shrink(file, max) { return new Promise((res, rej) => { const url = URL.createObjectURL(file); const im = new Image(); im.onload = () => { const sc = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c); }; im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('not an image')); }; im.src = url; }); },
  MONTHS: { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12, 'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'ابريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7, 'أغسطس': 8, 'اغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'اكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12 },
  /** the first clock time in a piece of a letter: "at 2 pm", "2 to 4 pm", "2 o'clock", "14.30". check = morning or afternoon is only a guess. */
  TIME: /(?<![\d.:/-])(\d{1,2})(?:\s?([:.])(\d{2})(?!\d))?\s*([ap]\.?m\b\.?|[صم](?!\p{L})|صباح\p{L}*|مساء\p{L}*)?(?:\s*(?:-|–|to|until|till)\s*(\d{1,2})(?:[:.](\d{2}))?\s*([ap]\.?m\b\.?|[صم](?!\p{L})))?(\s*o\s?['’]?\s?clock\b)?(?:\s*(?:in the|at)\s+(morning|afternoon|evening|night)\b)?/giu,
  time(seg) {
    seg = seg.replace(/\b(?:12\s*)?(?:noon|midday)\b/gi, '12:00 pm'); const pm = x => /^[pم]/i.test(x), h24 = (hh, ap) => hh > 12 ? hh : pm(ap) ? hh % 12 + 12 : hh % 12;
    for (const m of seg.matchAll(this.TIME)) {
      const pre = seg.slice(0, m.index), end = m.index + m[0].length, ap = m[4] || (m[9] ? (/morning/i.test(m[9]) ? 'am' : 'pm') : ''), said = !!m[8] || /الساعة\s*$/.test(pre); let hh = +m[1], mm = +(m[3] || 0), check = false;
      if (!m[3] && !ap && !m[7] && !said || hh > 23 || mm > 59) continue;
      if (/(?:clos\w*|opens?|opening|hours|until|till|call\w*|phone)\b[^.\n]{0,24}$/i.test(pre)) continue;   // office hours are not the appointment
      if (m[2] === '.' && !ap && (/(?:aed|dhs?|\$|درهم|fees?|price|room|floor|ward|gate|unit|no)[\s.:]*$/i.test(pre) || /^\s*(?:aed|dhs?\b|dirham|درهم|%|k[gm]\b)/i.test(seg.slice(end)))) continue;
      if (ap) hh = h24(hh, ap); else if (m[7]) { const to = h24(+m[5], m[7]) * 60 + +(m[6] || 0), late = h24(hh, 'pm'); hh = pm(m[7]) && late * 60 + mm <= to ? late : h24(hh, 'am'); } else if (hh < 7 && hh > 0) { check = true; if (m[1][0] !== '0') hh += 12; } else check = said;
      return { time: `${pad(hh)}:${pad(mm)}`, check, rest: seg.slice(end) };
    }
    return null;
  },
  /** Find dates (and the time that belongs to each) in letter text. UAE style: day/month/year. */
  dates(text) {
    const s = String(text || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
    const spots = []; const nowY = new Date().getFullYear();
    const push = (y, m, d, idx, len) => { if (spots.some(p => idx < p.end && idx + len > p.idx)) return;   /* "5 Jan 10 am" is not also 10 January */ const guess = !y; if (y && y < 100) y += 2000; if (!y) { y = nowY; const cand = new Date(y, m - 1, d); if (cand < new Date(Date.now() - 86400000 * 30)) y++; } if (m < 1 || m > 12 || d < 1 || d > 31) return; const dt = new Date(y, m - 1, d); if (dt.getMonth() !== m - 1) return; spots.push({ key: dkey(dt), idx, end: idx + len, guess }); };
    let m; const re1 = /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/g; while ((m = re1.exec(s))) push(+m[3], +m[2], +m[1], m.index, m[0].length);
    const re2 = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g; while ((m = re2.exec(s))) push(+m[1], +m[2], +m[3], m.index, m[0].length);
    const mn = Object.keys(this.MONTHS).sort((a, b) => b.length - a.length).join('|');
    const re3 = new RegExp(`(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${mn})[a-z]*\\.?,?\\s*(\\d{4})?`, 'gi'); while ((m = re3.exec(s))) push(+(m[3] || 0), this.MONTHS[m[2].toLowerCase()] || this.MONTHS[m[2]], +m[1], m.index, m[0].length);
    const re4 = new RegExp(`\\b(${mn})[a-z]*\\.?\\s+(\\d{1,2})(?!\\d)(?:st|nd|rd|th)?,?\\s*(\\d{4})?`, 'gi'); while ((m = re4.exec(s))) push(+(m[3] || 0), this.MONTHS[m[1].toLowerCase()] || this.MONTHS[m[1]], +m[2], m.index, m[0].length);
    // the time after a date, up to the next date. "At 2 pm on 5 January": the time before it, when it is not the time of the date before.
    const ON = /^\s*(?:,|on|يوم)?\s*(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day,?)?\s*(?:the\s+)?$/i; let at = 0, used = false; spots.sort((a, b) => a.idx - b.idx);
    const found = spots.map((p, i) => {
      const next = spots[i + 1], stop = Math.min(next ? next.idx : s.length, p.end + 60), before = !used && this.time(s.slice(Math.max(at, p.idx - 40), p.idx)); let x = this.time(s.slice(p.end, stop));
      if (x && next && stop === next.idx && /^\s*(?:on|يوم)\b/iu.test(x.rest) && ON.test(x.rest)) x = null;
      used = !!x; if (!x && before && ON.test(before.rest)) x = before; at = p.end;
      return { key: p.key, time: x ? x.time : '', snippet: s.slice(Math.max(0, p.idx - 30), p.end + 30).replace(/\s+/g, ' ').trim(), ...(p.guess ? { guess: true } : {}), ...(x && x.check ? { check: true } : {}) };
    });
    const seen = new Set(); return found.filter(f => { const k = f.key + f.time; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a.key.localeCompare(b.key)).slice(0, 12);
  },
};

/* ------------------------------------------------------------ benefits */
const Benefits = {
  title(b) { return b.key ? t('b_' + b.key) : b.title; },
  desc(b) { return b.key ? t('b_' + b.key + '_d') : (b.notes || ''); },
};

/* ------------------------------------------------------------ notifications (while open) */
const Notify = {
  timers: [],
  async enable() { if (!('Notification' in window)) { UI.toast('Notifications not supported'); return false; } let p = Notification.permission; if (p === 'default') p = await Notification.requestPermission(); return p === 'granted'; },
  show(title, body) { try { if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') { new Notification(title, { body, tag: 'himma-' + title }); return; } } catch (e) { } UI.toast(`${title} — ${body}`, 6000); },
  schedule() {
    this.timers.forEach(clearTimeout); this.timers = []; if (!State.get().settings.notify) return;
    const now = Date.now(); const tk = todayKey();
    [tk, addDays(tk, 1)].forEach(k => Sched.on(k).forEach(o => { if (o.status) return; const d = parseKey(k); const m = toMin(o.time) ?? 0; const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(m / 60), m % 60).getTime() - 10 * 60000; if (at > now && at - now < 20 * 3600000) this.timers.push(setTimeout(() => { const now = Sched.on(k).find(x => x.occ === o.occ && x.time === o.time); if (!now || now.status) return; this.show(now.r.title, `${fmtTime(o.time)} · ${t('kind_' + o.r.kind)}`); UI.render(); }, at - now)); }));
  },
};

/* ------------------------------------------------------------ UI core */
const UI = {
  tab: 'today', day: null, placeFilter: 'all', toastT: null, sheetOpen: false, pendingConfirm: null,
  init() {
    document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const fn = Act[el.dataset.act]; if (fn) { e.preventDefault(); fn(el, e); } });
    $$('.tab').forEach(b => b.addEventListener('click', () => this.go(b.dataset.tab)));
    $('#askInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !/Mobi|Android/i.test(navigator.userAgent)) { e.preventDefault(); Act.send(); } });
    $('#askInput').addEventListener('input', e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(130, e.target.scrollHeight) + 'px'; });
    $('#camFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) Docs.fromFile(f); });
    $('#picFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) Docs.fromFile(f); });
    $('#importFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) Act['import-file'](f); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#ecard').classList.contains('show')) Act['close-ecard'](); else if (this.sheetOpen) this.closeSheet(); } });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { this.render(); Notify.schedule(); } });
    setInterval(() => { if (document.visibilityState === 'visible' && this.tab === 'today' && !this.sheetOpen) this.renderToday(); }, 60000);
    if ('speechSynthesis' in window) speechSynthesis.getVoices();
  },
  applySettings() {
    const S = State.get().settings; const root = document.documentElement;
    root.lang = S.lang; root.dir = RTL_LANGS[S.lang] ? 'rtl' : 'ltr';
    root.style.setProperty('--fs', [15, 17, 19, 22][clamp(S.textSize, 0, 3)] + 'px');
    root.setAttribute('data-theme', S.theme === 'light' ? 'light' : 'dark');   // the dark blue look, unless the person chose light
    if (S.contrast) root.setAttribute('data-contrast', 'high'); else root.removeAttribute('data-contrast');
    document.body.classList.toggle('simple', !!S.simple);
    $$('[data-t]').forEach(el => { el.innerHTML = t(el.dataset.t); });
    $$('[data-tl]').forEach(el => el.setAttribute('aria-label', t(el.dataset.tl)));
    $('#askInput').placeholder = t('askPlaceholder');
    $('#langBtn').innerHTML = `<b style="font-size:.9rem">${S.lang === 'ar' ? 'EN' : 'ع'}</b>`;
    $('#credit').innerHTML = t('footer');
    document.title = `${t('appName')} — ${t('tagline')}`;
    const dark = S.theme !== 'light';
    const meta = $('meta[name=theme-color]'); if (meta) meta.content = dark ? '#081230' : '#EEF3FC';
  },
  /** Benefits and Places are pages inside Services: their button in the bottom bar is Services */
  HOME: { benefits: 'services', places: 'services' },
  go(tab) { this.tab = tab; Speech.stop(); $$('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + tab)); $$('.tab').forEach(b => { const on = b.dataset.tab === (this.HOME[tab] || tab); b.classList.toggle('active', on); b.setAttribute('aria-selected', on); }); $('#composer').hidden = tab !== 'ask'; window.scrollTo({ top: 0 }); this.render(); },
  render() { if (!State.get().onboarded) return; ({ today: () => this.renderToday(), ask: () => this.renderAsk(), community: () => this.renderCommunity(), services: () => this.renderServices(), benefits: () => this.renderBenefits(), places: () => this.renderPlaces(), family: () => this.renderFamily() })[this.tab](); const n = Sched.alerts().length; const tb = $('.tab[data-tab=today]'); let b = tb.querySelector('.badge'); if (n) { if (!b) { b = document.createElement('span'); b.className = 'badge'; tb.appendChild(b); } b.textContent = n; } else if (b) b.remove(); },
  toast(msg, ms = 2800, action) {
    const el = $('#toast'); el.innerHTML = `<span>${h(msg)}</span>`;
    if (action) { const b = document.createElement('button'); b.type = 'button'; b.textContent = action.label; b.addEventListener('click', () => { el.classList.remove('show'); action.fn(); }); el.appendChild(b); }
    el.classList.add('show'); clearTimeout(this.toastT); this.toastT = setTimeout(() => el.classList.remove('show'), action ? Math.max(ms, 5000) : ms);
  },
  sheet(title, body, foot = []) {
    if (!this.sheetOpen) { const a = document.activeElement; this.opener = a && a !== document.body ? a : null; } let shut = false;   // a quick second tap on the same button does nothing
    $('#sheetTitle').textContent = title; $('#sheetBody').innerHTML = body; const f = $('#sheetFoot'); f.innerHTML = '';
    foot.forEach(b => { let used = false; const el = document.createElement('button'); el.className = 'btn ' + (b.cls || ''); el.textContent = b.label; el.addEventListener('click', async () => { if (used || shut) return; used = true; let r; try { r = b.onClick ? await b.onClick() : null; } catch (e) { used = false; throw e; } if (shut) return; if (r !== false && !b.keep) { shut = true; this.closeSheet(); } else used = false; }); f.appendChild(el); });
    f.hidden = !foot.length; $('#backdrop').classList.add('show'); $('#sheet').classList.add('show'); this.sheetOpen = true;
    setTimeout(() => { const first = $('#sheetBody input, #sheetBody textarea, #sheetBody select, #sheetBody button'); if (!this.sheetOpen) return; if (first && first.tagName !== 'BUTTON' && !/Mobi|Android/i.test(navigator.userAgent)) first.focus(); else if (!$('#sheet').contains(document.activeElement)) $('#sheet').focus({ preventScroll: true }); }, 120);
  },
  closeSheet() { const back = this.opener; this.opener = null; if (back && this.sheetOpen && $('#sheet').contains(document.activeElement)) setTimeout(() => { if (!this.sheetOpen && document.contains(back) && back.offsetParent !== null) back.focus({ preventScroll: true }); }, 40); $('#backdrop').classList.remove('show'); $('#sheet').classList.remove('show'); this.sheetOpen = false; if (this.pendingConfirm) { const r = this.pendingConfirm; this.pendingConfirm = null; r(false); } },
  confirm(title, text, ok, cls = 'danger') { return new Promise(res => { const done = v => { this.pendingConfirm = null; res(v); }; this.pendingConfirm = done; this.sheet(title, `<p class="muted">${h(text)}</p>`, [{ label: t('cancel'), onClick: () => done(false) }, { label: ok, cls, onClick: () => done(true) }]); }); },
  item({ act, id, icon, cls = '', title, sub, end = '', extra = '' }) { return `<button class="item ${extra}" ${act ? `data-act="${act}"` : ''} ${id ? `data-id="${h(id)}"` : ''}><div class="ic ${cls}">${icon}</div><div class="txt"><b>${h(title)}</b>${sub ? `<span class="sub">${sub}</span>` : ''}</div><div class="end">${end}</div></button>`; },

  /* ---------- Today ---------- */
  renderToday() {
    const st = State.get(); const tk = todayKey(); if (!this.day) this.day = tk; const d = new Date();
    const who = st.user.role === 'self' ? '' : st.person.name;
    const next = Sched.next();
    const wave = '<svg class="wave" viewBox="0 0 120 46" aria-hidden="true"><path d="M2 34 12 22 20 30 30 12 40 26 50 18 60 32 70 8 80 24 90 16 100 28 110 10 118 20"/></svg>';
    const hero = next ? (() => { const mins = (toMin(next.time) ?? 0) - nowMin(); return `<div class="hero">${wave}<div class="lbl">${t('next')} · ${h(t('kind_' + next.r.kind))}</div><div class="big">${h(next.r.title)}</div><div class="sub">${fmtTime(next.time)} · ${mins <= 0 ? t('now') : h(t('inTime', { t: fmtDur(mins) }))}${next.r.who ? ' · ' + h(next.r.who) : ''}</div><div class="acts"><button class="btn primary" data-act="occ-done" data-occ="${h(next.occ)}">${ICON.check}<span>${t('markDone')}</span></button><button class="btn" data-act="speak-next" data-speak data-label="${h(t('listen'))}">${ICON.speak}<span>${t('listen')}</span></button></div></div>`; })()
      : '';   // nothing coming up: no big empty card (the plan below has "Add reminder")
    // missed items show once, in Today's plan; only renewals get a box here
    const alerts = Sched.alerts().filter(a => a.kind !== 'missed').slice(0, 3).map(a => {
      if (a.kind === 'missed') { const med = a.o.r.kind === 'medicine'; return `<div class="alert danger" role="alert">${ICON.warn}<div><div>${h(t(med ? 'missedMed' : 'missedOther', { title: a.o.r.title, time: fmtTime(a.o.time) }))}</div>${med ? `<div class="small" style="color:inherit;margin-top:4px">${h(t('missedMedHelp'))}</div>` : ''}<div class="acts"><button class="btn" data-act="occ-done" data-occ="${h(a.o.occ)}">${ICON.check}<span>${med ? t('takeNow') : t('markDone')}</span></button>${med ? `<button class="btn" data-act="occ-skip" data-occ="${h(a.o.occ)}">${t('skip')}</button>` : `<button class="btn" data-act="occ-move" data-occ="${h(a.o.occ)}">${t('reschedule')}</button>`}</div></div></div>`; }
      return `<div class="alert ${a.kind === 'expired' ? 'danger' : 'warn'}">${ICON.renewal}<div>${h(t(a.kind === 'expired' ? 'renewPast' : 'renewSoon', { title: a.title, date: fmtDate(a.date, { abs: true, year: true }), n: a.n }))}${a.id ? `<div class="acts"><button class="btn" data-act="edit-benefit" data-id="${h(a.id)}">${t('edit')}</button></div>` : ''}</div></div>`;
    }).join('');
    const tile = (act, cls, icon, title, pill) => `<button class="tile ${cls}" data-act="${act}"><span class="ti">${icon}</span><span class="tl"><b>${h(title)}</b><span class="pl">${h(pill)}</span></span></button>`;
    const tiles = `<div class="tiles">${tile('talk', 'talk', ICON.mic, t('tTalk'), t('tTalkS'))}${tile('open-board', 'board', ICON.board, t('tBoard'), t('tBoardS'))}${tile('read-letter', '', ICON.doc, t('qRead'), t('tReadS'))}${tile('open-ecard', 'sos', ICON.sos, t('tSos'), t('tSosS'))}</div>`;   // four big buttons; pictures are inside the Talk board, parking is in Places
    // the day's plan (like "Recent transactions")
    const occs = Sched.on(this.day); const isToday = this.day === tk;
    const rows = occs.map(o => { const missed = Sched.isMissed(o); const done = o.status === 'done'; const tag = done ? `<span class="tag active">${t('done')}</span>` : o.status === 'skipped' ? `<span class="tag">${t('skipped')}</span>` : missed ? `<span class="tag missed">${t('missed')}</span>` : o.moved ? `<span class="tag applied">${t('moved')}</span>` : '';
      return `<div class="item ${done ? 'done' : ''}"><div class="ic ${KIND_CLASS[o.r.kind]}">${ICON[KIND_ICON[o.r.kind]]}</div><button class="txt" style="text-align:start" data-act="occ-open" data-occ="${h(o.occ)}" data-day="${h(this.day)}"><b>${h(o.r.title)}</b><span class="time">${fmtTime(o.time)}${o.r.who ? ' · ' + h(o.r.who) : ''}</span>${tag ? `<span class="tagrow">${tag}</span>` : ''}</button><div class="end"><button class="donebtn ${done ? 'undo' : ''}" data-act="${done ? 'occ-undo' : 'occ-done'}" data-occ="${h(o.occ)}" aria-label="${h(done ? t('undo') : t('markDone'))}: ${h(o.r.title)}">${done ? `↺ <span>${t('undo')}</span>` : `${ICON.check}<span>${t('markDone')}</span>`}</button></div></div>`; }).join('');
    const allDone = isToday && occs.length && occs.every(o => o.status === 'done' || o.status === 'skipped');
    const plan = `<section class="card plancard" id="plan" aria-label="${h(isToday ? t('planTitleToday') : fmtDate(this.day))}"><div class="card-head"><h2>${ICON.appointment}<span>${h(fmtDate(this.day))}</span></h2><div class="nav"><button class="iconbtn" data-act="day-prev" aria-label="Previous day">${L() === 'ar' ? '›' : '‹'}</button><button class="iconbtn" data-act="day-next" aria-label="Next day">${L() === 'ar' ? '‹' : '›'}</button></div></div>
      ${allDone ? `<div class="alert ok">${ICON.check}<div>${h(t('allDoneToday'))}</div></div>` : ''}
      ${isToday && occs.some(o => o.r.kind === 'medicine' && Sched.isMissed(o)) ? `<p class="mednote">${ICON.info}<span>${h(t('missedMedHelp'))}</span></p>` : ''}
      ${occs.length ? `<div class="list flatlist">${rows}</div>` : `<div class="empty">${ICON.appointment.replace('<svg', '<svg aria-hidden="true"')}<b>${t('emptyDay')}</b>${t('emptyDaySub')}</div>`}
      <button class="btn block" data-act="new-reminder" data-date="${h(this.day)}" style="margin-top:12px">${ICON.plus}<span>${t('qRemind')}</span></button></section>`;
    // progress ring (like "Expense categories")
    const total = occs.length, doneN = occs.filter(o => o.status === 'done').length, C = 326.73;
    const KCOL = { medicine: '--med', therapy: '--ther', appointment: '--appt', renewal: '--renew', other: '--accent' };
    const legend = Object.keys(KCOL).map(k => { const os = occs.filter(o => o.r.kind === k); return os.length ? `<div style="--k:var(${KCOL[k]})"><span>${h(t('kind_' + k))}</span><b>${os.filter(o => o.status === 'done').length}/${os.length}</b></div>` : ''; }).join('');
    const ring = `<section class="card"><div class="card-head"><h2>${ICON.check}<span>${h(isToday ? t('ringTitle') : fmtDate(this.day))}</span></h2></div><div class="ringwrap"><div class="ring" role="img" aria-label="${h(t('doneOf', { a: doneN, b: total }))}"><svg viewBox="0 0 132 132" aria-hidden="true"><circle class="bg" cx="66" cy="66" r="52"/><circle class="fg" cx="66" cy="66" r="52" stroke-dasharray="${C}" stroke-dashoffset="${(C * (1 - (total ? doneN / total : 0))).toFixed(2)}" style="opacity:${doneN ? 1 : 0}"/></svg><div class="mid"><div><b>${doneN}/${total}</b><span>${t('doneWord')}</span></div></div></div><div class="legend">${legend || `<span class="small">${t('emptyDay')}</span>`}</div></div></section>`;
    // last 7 days (like "Cash flow")
    const week = Array.from({ length: 7 }, (_, i) => { const k = addDays(tk, i - 6); const os = Sched.on(k); return { k, n: os.length, done: os.filter(o => o.status === 'done').length, missed: os.filter(o => !o.status && (k < tk || Sched.isMissed(o))).length }; });
    const tight = ['ar', 'ur', 'ml'].includes(L()) && (st.settings.textSize >= 2 || innerWidth < 380);   // long day names with big letters: one letter
    const max = Math.max(1, ...week.map(w => w.n)); const sum = (f) => week.reduce((a, w) => a + w[f], 0);
    const weekCard = `<section class="card"><div class="card-head"><h2>${ICON.chart}<span>${t('weekTitle')}</span></h2></div><div class="wstats"><div><span>${t('wPlanned')}</span><b>${sum('n')}</b></div><div><span>${t('wDone')}</span><b style="color:var(--accent)">${sum('done')}</b></div><div><span>${t('wMissed')}</span><b style="color:var(--danger-ink)">${sum('missed')}</b></div></div>
      <div class="bars">${week.map(w => `<button class="bar ${w.k === this.day ? 'sel' : ''}" data-act="pick-day" data-day="${w.k}" aria-label="${h(fmtDate(w.k))}: ${h(t('doneOf', { a: w.done, b: w.n }))}"><i style="height:${Math.max(6, Math.round(w.n / max * 100))}%"><b style="height:${w.n ? Math.round(w.done / w.n * 100) : 0}%"></b></i></button>`).join('')}</div>
      <div class="blabels" aria-hidden="true">${week.map(w => `<span class="${w.k === tk ? 'on' : ''}">${h(tight ? parseKey(w.k).toLocaleDateString(loc(), { weekday: 'narrow' }) : t('days')[parseKey(w.k).getDay()])}</span>`).join('')}</div></section>`;
    $('#s-today').innerHTML = `
      <div class="hello hello-row"><div><div class="hi">${h(st.user.name ? t('hiName', { name: st.user.name }) : t('hiThere'))}</div><h1>${h(who ? t('dayOf', { name: who }) : t('yourDay'))}</h1></div><span class="datepill">${ICON.appointment}${h(d.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }))}</span></div>
      ${alerts}${tiles}
      <div class="dash"><div>${hero}${plan}</div><div class="stats-col">${ring}${weekCard}</div></div>`;
    Speech.paint();
  },

  /* ---------- Ask ---------- */
  renderAsk() {
    const st = State.get();
    $('#suggest').innerHTML = ['sugg1', 'sugg2', 'sugg3', 'sugg4', 'sugg5'].map(k => `<button class="chip" data-act="ask-suggest" data-text="${h(t(k))}">${h(t(k))}</button>`).join('');
    const msgs = st.chat.slice(-40);
    $('#chat').innerHTML = `<div class="msg bot" dir="auto">${h(t('askHello'))}<div class="small" style="margin-top:8px">${h(t('askPart2'))}</div></div>` + msgs.map(m => `<div class="msg ${m.role === 'me' ? 'me' : 'bot'}" dir="auto">${h(m.text)}${m.go ? `<div class="acts"><button class="btn sm primary" data-act="${h(m.go)}">${h(t('openIt'))}</button></div>` : ''}</div>`).join('');
    setTimeout(() => window.scrollTo({ top: document.body.scrollHeight }), 30);
  },

  /* ---------- Benefits ---------- */
  renderBenefits() {
    const st = State.get(); const list = st.benefits; const rel = list.filter(b => b.status !== 'na'); const act = rel.filter(b => b.status === 'active').length;
    $('#s-benefits').innerHTML = `
      <div class="hello"><h1>${t('benefitsTitle')}</h1><p class="muted sub" style="margin-top:6px">${t('benefitsLead')}</p></div>
      <div class="stat3" role="group" aria-label="${h(t('progressL', { a: act, b: rel.length }))}"><div class="stat ok"><span>${t('stActive')}</span><b>${act}</b><i>${t('stActiveP')}</i></div><div class="stat"><span>${t('stApplied')}</span><b>${rel.filter(b => b.status === 'applied').length}</b><i>${t('stAppliedP')}</i></div><div class="stat todo"><span>${t('stTodo')}</span><b>${rel.filter(b => b.status === 'todo').length}</b><i>${t('stTodoP')}</i></div></div>
      <div class="list">${list.map(b => { const exp = endOf(b) ? ` · ${h(t('expiry'))}: ${h(fmtDate(b.expiry, { abs: true, year: true }))}` : ''; return this.item({ act: 'edit-benefit', id: b.id, icon: ICON.card, title: Benefits.title(b), sub: h(Benefits.desc(b)) + exp, end: `<span class="tag ${h(b.status)}">${h(t('st_' + b.status))}</span>`, extra: 'benefit' }); }).join('')}</div>
      <button class="btn block" data-act="add-benefit">${ICON.plus}<span>${t('addBenefit')}</span></button>
      <div class="alert info" style="margin-top:14px">${ICON.info}<div>${h(t('benefitsNote'))}</div></div>`;
  },

  /* ---------- Places ---------- */
  renderPlaces() {
    const st = State.get(); const f = this.placeFilter; const list = st.places.filter(p => f === 'all' || p.pod === 'yes').sort((a, b) => a.name.localeCompare(b.name));
    $('#s-places').innerHTML = `
      <div class="hello"><h1>${t('placesTitle')}</h1><p class="muted sub" style="margin-top:6px">${t('placesLead')}</p></div>
      <div class="seg" role="tablist" style="margin-bottom:14px"><button class="${f === 'all' ? 'on' : ''}" data-act="place-filter" data-v="all">${t('all')}</button><button class="${f === 'pod' ? 'on' : ''}" data-act="place-filter" data-v="pod">${t('onlyPod')}</button></div>
      ${list.length ? `<div class="list">${list.map(p => this.item({ act: 'open-place', id: p.id, icon: ICON.pin, title: p.name, sub: `${h(p.area || '')}${p.spots ? ' · ' + h(p.spots) : ''}`, end: `<span class="tag ${h(p.pod)}">P · ${h(t(p.pod))}</span>${ICON.chev}` })).join('')}</div>` : `<div class="card flat empty">${ICON.pin}<b>${t('noPlaces')}</b>${t('noPlacesSub')}</div>`}
      <button class="btn block primary" data-act="add-place">${ICON.plus}<span>${t('addPlace')}</span></button>
      <div class="alert info" style="margin-top:14px">${ICON.info}<div>${h(t('tripSoon'))}</div></div>`;
  },

  /* ---------- Family ---------- */
  renderFamily() {
    const st = State.get(); const P = st.person; const S = st.settings;
    const needs = P.needs.map(n => `${NEED_EM[n]} ${t('need_' + n)}`).join(' · ');
    const sw = (act, on, title, sub) => `<div class="switch"><div class="t"><b>${h(title)}</b>${sub ? `<span class="sub">${h(sub)}</span>` : ''}</div><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" aria-label="${h(title)}" data-act="${act}"></button></div>`;
    $('#s-family').innerHTML = `
      <div class="hello"><h1>${t('familyTitle')}</h1></div>
      <button class="btn block" data-act="open-ecard" style="background:#B3123A;color:#fff;border-color:transparent;min-height:58px;margin-bottom:14px">${ICON.sos}<span>${t('eTitle')}</span></button>
      <div class="list">
        ${this.item({ act: 'edit-person', icon: ICON.person, title: P.name || t('personCard'), sub: [P.age ? P.age : '', emName(P.emirate), needs].filter(Boolean).map(h).join(' · '), end: ICON.chev })}
        ${this.item({ act: 'edit-medical', icon: ICON.heart, cls: 'renewal', title: t('medical'), sub: h([P.conditions, P.allergies && (t('allergies') + ': ' + P.allergies)].filter(Boolean).join(' · ') || t('medicalNote')), end: ICON.chev })}
      </div>
      <div class="sect"><h2>${t('contacts')}</h2><button class="link" data-act="add-contact">+ ${t('addContact')}</button></div>
      ${st.contacts.length ? `<div class="list">${st.contacts.map(c => this.item({ act: 'edit-contact', id: c.id, icon: ICON.phone, title: c.name, sub: h([c.relation, c.phone].filter(Boolean).join(' · ')), end: `<a class="btn sm ok" href="tel:${h(String(c.phone || '').replace(/[^\d+]/g, ''))}" aria-label="${h(t('phone'))} ${h(c.name)}" onclick="event.stopPropagation()">${ICON.phone}</a>` })).join('')}</div>` : ''}
      <div class="sect"><h2>${t('docs')}</h2><button class="link" data-act="read-letter">+ ${t('addDoc')}</button></div>
      ${st.docs.length ? `<div class="list">${st.docs.slice().sort((a, b) => b.created.localeCompare(a.created)).map(d => this.item({ act: 'open-doc', id: d.id, icon: ICON.doc, title: d.title, sub: h(fmtDate(d.created.slice(0, 10), { abs: true, year: true })) + (d.dates && d.dates.length ? ' · ' + d.dates.length + ' 📅' : ''), end: ICON.chev })).join('')}</div>` : `<div class="card flat empty">${ICON.doc}<b>${t('noDocs')}</b>${t('noDocsSub')}</div>`}
      <div class="sect"><h2>${t('settings')}</h2></div>
      <div class="card">
        <div class="field"><span class="lbl">${t('language')}</span><div class="seg"><button class="${S.lang === 'en' ? 'on' : ''}" data-act="set-lang" data-v="en">English</button><button class="${S.lang === 'ar' ? 'on' : ''}" data-act="set-lang" data-v="ar">العربية</button></div></div>
        <div class="field"><span class="lbl">${t('textSize')}</span><div class="stepper"><button data-act="text-size" data-d="-1" aria-label="Smaller">A−</button><output>${['S', 'M', 'L', 'XL'][S.textSize]}</output><button data-act="text-size" data-d="1" aria-label="Bigger">A+</button></div></div>
        <div class="field"><span class="lbl">${t('theme')}</span><div class="seg">${['dark', 'light'].map(v => `<button class="${(S.theme === 'light' ? 'light' : 'dark') === v ? 'on' : ''}" data-act="set-theme" data-v="${v}">${t('theme' + v[0].toUpperCase() + v.slice(1))}</button>`).join('')}</div></div>
        ${sw('tog-contrast', S.contrast, t('contrast'), t('contrastSub'))}
        ${sw('tog-simple', S.simple, t('simpleMode'), t('simpleModeSub'))}
        ${sw('tog-notify', S.notify, t('reminders'), t('remindersSub'))}
        <button class="btn block" style="margin-top:10px" data-act="test-voice" data-speak data-label="${h(t('testVoice'))}">${ICON.speak}<span>${t('testVoice')}</span></button>
      </div>
      <div class="list">
        ${this.item({ act: 'data', icon: ICON.data, title: t('data'), sub: h(t('exportData') + ' · ' + t('deleteAll')), end: ICON.chev })}
        ${this.item({ act: 'demo', icon: ICON.person, title: t('demo'), end: ICON.chev })}
        ${this.item({ act: 'about', icon: ICON.info, title: t('about'), sub: `v${APP.version}`, end: ICON.chev })}
      </div>`;
    Speech.paint();
  },

  /* ---------- screen reading ---------- */
  /** the plan of one day, as it is on the screen */
  dayText(key) {
    const l = Sched.on(key), date = fmtDate(key); if (!l.length) return t('sfDayNone', { date });
    return [t('sfDay', { date, n: l.length }), ...l.map(o => Sched.isMissed(o) ? t(o.r.kind === 'medicine' ? 'missedMed' : 'missedOther', { title: o.r.title, time: fmtTime(o.time) }) : `${t('brAt', { time: fmtTime(o.time), title: o.r.title })}${o.status ? ` (${t(o.status)})` : ''}.`)].join(' ');
  },
  screenText() {
    const st = State.get(); const tk = todayKey();
    if (this.tab === 'today' && Easy.sub === 'plan') return this.dayText(this.day || tk);
    if (this.tab === 'today') { const occ = Sched.on(tk).filter(o => !o.status); const parts = [greet() + (st.user.name ? ', ' + st.user.name : '') + '.']; parts.push(occ.length ? t('readTodaySummary', { name: st.person.name || '', n: occ.length }) : t(Sched.on(tk).length ? 'allDoneToday' : 'readTodayNone')); const nx = Sched.next(); if (nx) parts.push(t('readNext', { title: nx.r.title, time: fmtTime(nx.time) })); Sched.alerts().forEach(a => parts.push(a.kind === 'missed' ? t(a.o.r.kind === 'medicine' ? 'missedMed' : 'missedOther', { title: a.o.r.title, time: fmtTime(a.o.time) }) : t(a.kind === 'expired' ? 'renewPast' : 'renewSoon', { title: a.title, date: fmtDate(a.date, { abs: true }), n: a.n }))); return parts.join(' '); }
    const main = $('#s-' + this.tab); return main ? main.innerText.replace(/\s+\n/g, '\n').slice(0, 1500) : '';
  },
};

/* ------------------------------------------------------------ reminders UI */
const Rem = {
  form(r, presetDate) {
    const isNew = !r; const st = State.get(); const mv = r && r.once && st.moves[`${r.id}|${r.date}`];   // a moved appointment: the new day and time are what you edit
    const v = r ? (mv ? { ...r, date: mv.date, time: mv.time } : r) : { title: '', kind: 'medicine', time: '08:00', once: !!presetDate && presetDate !== todayKey(), days: [0, 1, 2, 3, 4, 5, 6], date: presetDate || todayKey(), notes: '', who: '' };
    if (presetDate && isNew) v.date = presetDate;
    const days = new Set(v.days || []);
    UI.sheet(isNew ? t('newReminder') : t('editReminder'), `
      <div class="field"><label for="rTitle">${t('what')}</label><input class="input" id="rTitle" maxlength="90" value="${h(v.title)}" placeholder="${L() === 'ar' ? 'مثال: جلسة النطق' : 'e.g. Speech therapy'}"></div>
      <div class="field"><span class="lbl">${t('type')}</span><div class="chips" id="rKind">${['medicine', 'therapy', 'appointment', 'renewal', 'other'].map(k => `<button class="chip ${v.kind === k ? 'on' : ''}" data-k="${k}">${t('kind_' + k)}</button>`).join('')}</div></div>
      <div class="field"><label for="rTime">${t('timeL')}</label><input class="input" type="time" id="rTime" value="${h(v.time)}"></div>
      <div class="field"><span class="lbl">${t('repeat')}</span><div class="seg" id="rMode"><button class="${!v.once ? 'on' : ''}" data-m="days">${t('repeatDays')}</button><button class="${v.once ? 'on' : ''}" data-m="once">${t('once')}</button></div></div>
      <div class="field" id="rDaysF" ${v.once ? 'hidden' : ''}><div class="daypick" id="rDays">${[0, 1, 2, 3, 4, 5, 6].map(i => `<button class="${days.has(i) ? 'on' : ''}" data-d="${i}" aria-pressed="${days.has(i)}">${t('days')[i]}</button>`).join('')}</div></div>
      <div class="field" id="rDateF" ${v.once ? '' : 'hidden'}><label for="rDate">${t('dateL')}</label><input class="input" type="date" id="rDate" value="${h(v.date || todayKey())}"></div>
      <div class="field"><label for="rWho">${t('who')} <span class="small">(${t('optional')})</span></label><input class="input" id="rWho" maxlength="60" value="${h(v.who || '')}"></div>
      <div class="field"><label for="rNotes">${t('notes')} <span class="small">(${t('optional')})</span></label><textarea class="input" id="rNotes" maxlength="500" style="min-height:80px">${h(v.notes || '')}</textarea></div>`,
      [...(isNew ? [] : [{ label: t('delete'), cls: 'danger', onClick: () => { st.reminders = st.reminders.filter(x => x.id !== r.id); Object.keys(st.status).forEach(k => { if (k.startsWith(r.id + '|')) delete st.status[k]; }); Object.keys(st.moves).forEach(k => { if (k.startsWith(r.id + '|')) delete st.moves[k]; }); State.save(); UI.render(); Notify.schedule(); UI.toast(t('deleted')); } }]),
      { label: t('save'), cls: 'primary', onClick: () => {
        const title = $('#rTitle').value.trim(); const time = $('#rTime').value; const once = $('#rMode .on').dataset.m === 'once'; const ds = $$('#rDays .on').map(b => +b.dataset.d); const date = $('#rDate').value;
        if (!title) { UI.toast(t('needTitle')); return false; } if (tooLong([['#rTitle', 90, 'what'], ['#rWho', 60, 'who'], ['#rNotes', 500, 'notes']])) return false; if (!isTime(time)) { UI.toast(t('needTime')); return false; } if (!once && !ds.length) { UI.toast(t('needDays')); return false; } if (once && !isKey(date)) { UI.toast(t('needDate')); return false; }
        const o = { title, kind: $('#rKind .on').dataset.k, time, once, days: ds, date: once ? date : '', who: $('#rWho').value.trim(), notes: $('#rNotes').value.trim(), active: true };
        if (isNew) st.reminders.push({ id: uid(), start: todayKey(), ...o }); else this.change(r, o);
        State.save(); if (once && isKey(date)) UI.day = date; UI.render(); Notify.schedule(); UI.toast(t('saved'));
      } }]);
    $$('#rKind .chip').forEach(b => b.addEventListener('click', () => { $$('#rKind .chip').forEach(x => x.classList.toggle('on', x === b)); }));
    $$('#rMode button').forEach(b => b.addEventListener('click', () => { $$('#rMode button').forEach(x => x.classList.toggle('on', x === b)); const once = b.dataset.m === 'once'; $('#rDaysF').hidden = once; $('#rDateF').hidden = !once; }));
    $$('#rDays button').forEach(b => b.addEventListener('click', () => { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); }));
  },
  /** saves an edited reminder, and tidies up the moves that belonged to its old days and times */
  change(r, o) {
    const st = State.get(), was = { ...r }; r = keepItem('reminders', r, o); const mine = (m) => Object.keys(st[m]).filter(k => k.startsWith(r.id + '|'));
    if (r.once) { const k0 = `${r.id}|${was.date}`, k1 = `${r.id}|${r.date}`, mv = was.once && st.moves[k0]; if (mv && k0 !== k1 && mv.date === r.date && mv.time === r.time && st.status[k0]) { st.status[k1] = st.status[k0]; delete st.status[k0]; }   // moved and done, only the words changed: still done
      mine('moves').forEach(k => delete st.moves[k]); if (!was.once || was.date !== r.date) mine('status').forEach(k => { if (k !== `${r.id}|${r.date}` && k.split('|')[1] >= todayKey()) delete st.status[k]; }); return; }
    mine('moves').forEach(k => { const d = k.split('|')[1]; if (was.once || !r.days.includes(parseKey(d).getDay())) { if (st.moves[k].date >= todayKey()) delete st.moves[k]; } else if (was.time !== r.time && st.moves[k].time === was.time && st.moves[k].date >= todayKey()) st.moves[k].time = r.time; });
  },
  find(occ, day) { const [rid] = occ.split('|'); const r = State.get().reminders.find(x => x.id === rid); if (!r) return null; const mv = State.get().moves[occ] || {}, at = mv.date || occ.split('|')[1] || todayKey(); return Sched.on(day || at).find(o => o.occ === occ) || Sched.on(at).find(o => o.occ === occ) || { r, occ, key: at, time: mv.time || r.time, status: State.get().status[occ] || null }; },
  moveSheet(o) {
    const sug = Sched.suggest(o);
    UI.sheet(t('moveTitle', { title: o.r.title }), `<p class="muted" style="margin-bottom:12px">${t('moveHelp')}</p><div class="alert info">${ICON.info}<div>${h(t('suggestNext', { date: fmtDate(sug.date, { abs: true }), time: fmtTime(sug.time) }))}</div></div><div class="grid2"><div class="field"><label for="mvDate">${t('dateL')}</label><input class="input" type="date" id="mvDate" value="${sug.date}"></div><div class="field"><label for="mvTime">${t('timeL')}</label><input class="input" type="time" id="mvTime" value="${h(sug.time)}"></div></div>`,
      [{ label: t('cancel') }, { label: t('confirm'), cls: 'primary', onClick: () => { const d = $('#mvDate').value, tm = $('#mvTime').value; if (!isKey(d)) { UI.toast(t('needDate')); return false; } if (!isTime(tm)) { UI.toast(t('needTime')); return false; } Sched.move(o.occ, d, tm); UI.render(); Notify.schedule(); UI.toast(t('movedTo', { date: fmtDate(d, { abs: true }), time: fmtTime(tm) })); } }]);
  },
};

/* ------------------------------------------------------------ letters UI */
const Docs = {
  start() {
    UI.sheet(t('readLetter'), `<div class="stack" style="display:flex;flex-direction:column;gap:10px">
      <button class="btn block primary" data-act="doc-cam" style="min-height:62px">${ICON.cam}<span>${t('takePhoto')}</span></button>
      <button class="btn block" data-act="doc-pic">${ICON.img}<span>${t('choosePhoto')}</span></button>
      <button class="btn block" data-act="doc-paste">${ICON.paste}<span>${t('pasteText')}</span></button>
      <p class="privacy" style="margin-top:6px">${h(t('privacy'))}</p></div>`, []);
  },
  async fromFile(file) {
    UI.sheet(t('readLetter'), `<p class="muted" id="ocrMsg">${h(t('ocrLoading'))}</p><div class="progress"><b id="ocrBar"></b></div>`, []);
    try {
      const text = await Reader.ocr(file, p => { const m = $('#ocrMsg'), b = $('#ocrBar'); if (m) m.textContent = t('reading', { p }); if (b) b.style.width = p + '%'; });
      if (!text || text.length < 3) throw new Error('empty');
      this.result({ title: '', text });
    } catch (e) { console.warn('OCR failed', e); const off = e && e.message === 'offline'; UI.sheet(t('readLetter'), `<div class="alert warn">${ICON.warn}<div>${h(off ? t('ocrOffline') : t('ocrFail'))}</div></div>`, [{ label: t('pasteText'), cls: 'primary', onClick: () => { setTimeout(() => this.result({ title: '', text: '' }), 260); } }]); }
  },
  result(doc) {
    const isNew = !doc.id; const firstLine = (doc.text || '').split('\n').find(l => l.trim().length > 3) || '';
    UI.sheet(isNew ? t('readLetter') : doc.title, `
      <div class="field"><label for="dTitle">${t('docTitle')}</label><input class="input" id="dTitle" value="${h(doc.title || firstLine.slice(0, 60))}" dir="auto"></div>
      <div class="field"><label for="dText">${t('docText')}</label><textarea class="input" id="dText" dir="auto" style="min-height:180px">${h(doc.text || '')}</textarea></div>
      <button class="btn block" data-act="doc-speak" data-speak data-label="${h(t('readAloud'))}">${ICON.speak}<span>${t('readAloud')}</span></button>
      <div class="sect" style="margin-top:16px"><h2>${t('foundDates')}</h2></div><div class="found" id="dDates"></div>
      <div class="alert info" style="margin-top:12px">${ICON.info}<div>${h(t('explainSoon'))}</div></div>`,
      [...(isNew ? [] : [{ label: t('delete'), cls: 'danger', onClick: () => { const st = State.get(); st.docs = st.docs.filter(x => x.id !== doc.id); State.save(); UI.render(); UI.toast(t('deleted')); } }]),
      { label: t('saveDoc'), cls: 'primary', onClick: () => { const st = State.get(); const text = $('#dText').value.trim(); const title = $('#dTitle').value.trim() || t('readLetter'); if (!text) { UI.toast(t('needTitle')); return false; } const dates = Reader.dates(text); if (isNew) st.docs.push({ id: uid(), title: title.slice(0, 80), text: text.slice(0, 20000), dates, created: new Date().toISOString() }); else Object.assign(doc, { title: title.slice(0, 80), text: text.slice(0, 20000), dates }); State.save(); UI.render(); UI.toast(t('docSaved')); } }]);
    const draw = () => { const ds = Reader.dates($('#dText').value); $('#dDates').innerHTML = ds.length ? ds.map(d => `<div class="row"><div><b>${h(fmtDate(d.key, { abs: true, year: true }))}${d.time ? ' · ' + h(fmtTime(d.time)) : ''}</b><div class="small" dir="auto">…${h(d.snippet)}…</div></div><button class="btn sm primary" data-act="doc-remind" data-date="${d.key}" data-time="${h(d.time)}">${t('addAsReminder')}</button></div>`).join('') : `<p class="small">${t('noDates')}</p>`; };
    draw(); let tm; $('#dText').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(draw, 400); });
    Speech.paint();
  },
};

/* ------------------------------------------------------------ actions */
const Act = {
  'close-sheet': () => UI.closeSheet(),
  'lang-toggle': () => Act['set-lang']({ dataset: { v: L() === 'ar' ? 'en' : 'ar' } }),
  'set-lang': (el) => { State.get().settings.lang = el.dataset.v; State.save(); Speech.stop(); UI.applySettings(); UI.render(); if (!State.get().onboarded) Onboard.render(); },
  'read-screen': () => Speech.toggle(UI.screenText(), UI.tab === 'today' || UI.tab === 'family'),   // the plan and the people
  'speak-next': () => { const n = Sched.next(); if (n) Speech.toggle(`${n.r.title}. ${fmtTime(n.time)}. ${n.r.notes || ''}`, true); },
  'day-prev': () => { UI.day = addDays(UI.day, -1); UI.renderToday(); },
  'day-next': () => { UI.day = addDays(UI.day, 1); UI.renderToday(); },
  'new-reminder': (el) => Rem.form(null, el && el.dataset && el.dataset.date),
  'occ-done': (el) => { const occ = el.dataset.occ; Sched.setStatus(occ, 'done'); UI.render(); Notify.schedule(); buzz(30); UI.toast(t('doneToast'), 5000, { label: t('undo'), fn: () => { Sched.setStatus(occ, null); UI.render(); Notify.schedule(); } }); },
  'occ-undo': (el) => { Sched.setStatus(el.dataset.occ, null); UI.render(); Notify.schedule(); },
  'occ-skip': (el) => { const occ = el.dataset.occ; Sched.setStatus(occ, 'skipped'); UI.render(); UI.toast(t('skippedToast'), 5000, { label: t('undo'), fn: () => { Sched.setStatus(occ, null); UI.render(); } }); },
  'pick-day': (el) => { UI.day = el.dataset.day; UI.renderToday(); if (innerWidth < 900) { const p = $('#plan'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
  'talk': () => { UI.go('ask'); setTimeout(() => { const b = $('#bigMic') || $('#micBtn'); if (b) Act.mic(b); }, 250); },
  'occ-move': (el) => { const o = Rem.find(el.dataset.occ, el.dataset.day); if (o) Rem.moveSheet(o); },
  'occ-open': (el) => { const o = Rem.find(el.dataset.occ, el.dataset.day); if (!o) return; const med = o.r.kind === 'medicine';
    UI.sheet(o.r.title, `<div class="kv"><span>${t('type')}</span><b>${h(t('kind_' + o.r.kind))}</b></div><div class="kv"><span>${t('timeL')}</span><b>${h(fmtDate(o.key))} · ${h(fmtTime(o.time))}</b></div>${o.r.who ? `<div class="kv"><span>${t('who')}</span><b>${h(o.r.who)}</b></div>` : ''}${o.r.notes ? `<div class="kv"><span>${t('notes')}</span><b dir="auto">${h(o.r.notes)}</b></div>` : ''}`,
      [{ label: t('edit'), onClick: () => setTimeout(() => Rem.form(o.r), 260) }, ...(med ? [] : [{ label: t('reschedule'), onClick: () => setTimeout(() => Rem.moveSheet(o), 260) }]), { label: o.status === 'done' ? t('undo') : t('markDone'), cls: 'primary', onClick: () => { Sched.setStatus(o.occ, o.status === 'done' ? null : 'done'); UI.render(); } }]); },
  'go-places': () => UI.go('places'),
  'read-letter': () => Docs.start(),
  'doc-cam': () => { UI.closeSheet(); $('#camFile').click(); },
  'doc-pic': () => { UI.closeSheet(); $('#picFile').click(); },
  'doc-paste': () => { UI.closeSheet(); setTimeout(() => Docs.result({ title: '', text: '' }), 260); },
  'doc-speak': () => { const tx = $('#dText'); if (tx) Speech.toggle(tx.value, true); },
  'doc-remind': (el) => { const title = ($('#dTitle') && $('#dTitle').value.trim()) || t('kind_appointment'); const date = el.dataset.date, time = Docs.time(el); if (!time) return; const st = State.get(); if (!Docs.addOnce(el, title.slice(0, 90), date, time)) return; st.reminders.push({ id: uid(), title: title.slice(0, 90), kind: 'appointment', time, once: true, date, days: [], who: '', notes: '', active: true, start: todayKey() }); State.save(); Notify.schedule(); UI.toast(`${t('added')}: ${fmtDate(date, { abs: true })} ${fmtTime(time)}`); },
  'open-doc': (el) => { const d = State.get().docs.find(x => x.id === el.dataset.id); if (d) Docs.result(d); },
  'open-ecard': () => ECard.open(),
  'close-ecard': () => ECard.close(),
  'ecard-speak': () => Speech.toggle(ECard.text(), true),
  /* ask */
  'ask-suggest': (el) => { Chat.put(el.dataset.text); },
  'send': () => { const inp = $('#askInput'); const text = inp.value.trim(); if (!text) return; inp.value = ''; inp.style.height = 'auto'; const st = State.get(); st.chat.push({ role: 'me', text }); const r = Ask.route(text); st.chat.push({ role: 'bot', text: r.text, go: r.go }); if (st.chat.length > 80) st.chat.splice(0, st.chat.length - 80); State.save(); UI.renderAsk(); if (r.auto && Act[r.go]) setTimeout(() => Act[r.go]({ dataset: {} }), 450); },
  'mic': (el) => { Mic.listen(txt => { $('#askInput').value = txt; Act.send(); }, () => el.classList.remove('on')); el.classList.toggle('on', Mic.active); },
  'go-benefits': () => UI.go('benefits'),
  /* benefits */
  'edit-benefit': (el) => { const st = State.get(); const b = st.benefits.find(x => x.id === el.dataset.id); if (b) Act._benefitSheet(b); },
  'add-benefit': () => Act._benefitSheet(null),
  _benefitSheet() { },   // benefits.js
  /* places */
  'place-filter': (el) => { UI.placeFilter = el.dataset.v; UI.renderPlaces(); },
  'add-place': () => Act._placeForm(null),
  'open-place': (el) => { const p = State.get().places.find(x => x.id === el.dataset.id); if (!p) return; const acc = (k, label) => `<div class="acc ${p[k] === 'yes' ? 'yes' : p[k] === 'no' ? 'no' : ''}"><i></i>${h(label)}: ${h(t(p[k] || 'unknown'))}</div>`;
    UI.sheet(p.name, `<p class="muted">${h(p.area || '')}</p><div class="acc-grid">${acc('pod', t('podParking'))}${acc('entrance', t('entrance'))}${acc('lift', t('lift'))}${acc('toilet', t('toilet'))}</div>${p.spots ? `<div class="kv" style="margin-top:12px"><span>${t('spots')}</span><b dir="auto">${h(p.spots)}</b></div>` : ''}${p.quiet ? `<div class="kv"><span>${t('quiet')}</span><b dir="auto">${h(p.quiet)}</b></div>` : ''}${p.notes ? `<div class="kv"><span>${t('notes')}</span><b dir="auto">${h(p.notes)}</b></div>` : ''}<p class="small" style="margin-top:8px">${h(t('updatedOn', { date: fmtDate((p.updated || '').slice(0, 10), { abs: true, year: true }) }))}</p>
      <div class="row wrap" style="margin-top:14px"><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + (p.area || ''))}">${ICON.map}<span>${t('openMaps')}</span></a><button class="btn sm" data-act="edit-place" data-id="${h(p.id)}">${t('edit')}</button></div>`,
      [{ label: t('planVisit'), cls: 'primary', onClick: () => { setTimeout(() => { const st = State.get(); const tmp = { title: t('visitTitle', { place: p.name }), kind: 'appointment', time: '10:00', once: true, date: addDays(todayKey(), 1), days: [], notes: t('visitChecklist') + (p.spots ? ' · P: ' + p.spots : ''), who: '' }; Rem.form(null, tmp.date); $('#rTitle').value = tmp.title; $('#rNotes').value = tmp.notes; $$('#rKind .chip').forEach(x => x.classList.toggle('on', x.dataset.k === 'appointment')); $$('#rMode button').forEach(x => x.classList.toggle('on', x.dataset.m === 'once')); $('#rDaysF').hidden = true; $('#rDateF').hidden = false; }, 260); } }]); },
  'edit-place': (el) => { const p = State.get().places.find(x => x.id === el.dataset.id); UI.closeSheet(); setTimeout(() => Act._placeForm(p), 260); },
  _placeForm(p) {
    const st = State.get(); const isNew = !p; const v = p || { name: '', area: '', pod: 'unknown', spots: '', entrance: 'unknown', lift: 'unknown', toilet: 'unknown', quiet: '', notes: '' };
    const tri = (id, label, val) => `<div class="field"><span class="lbl">${h(label)}</span><div class="seg" id="${id}">${['yes', 'no', 'unknown'].map(x => `<button class="${val === x ? 'on' : ''}" data-v="${x}">${t(x)}</button>`).join('')}</div></div>`;
    UI.sheet(isNew ? t('addPlace') : t('editPlace'), `<div class="field"><label for="pName">${t('placeName')}</label><input class="input" id="pName" value="${h(v.name)}" dir="auto"></div><div class="field"><label for="pArea">${t('area')}</label><input class="input" id="pArea" value="${h(v.area)}" dir="auto"></div>${tri('pPod', t('podParking'), v.pod)}<div class="field"><label for="pSpots">${t('spots')}</label><input class="input" id="pSpots" value="${h(v.spots)}" dir="auto" placeholder="${L() === 'ar' ? 'مثال: 4 مواقف قرب المدخل ب' : 'e.g. 4 bays near Entrance B, by the lift'}"></div>${tri('pEnt', t('entrance'), v.entrance)}${tri('pLift', t('lift'), v.lift)}${tri('pToilet', t('toilet'), v.toilet)}<div class="field"><label for="pQuiet">${t('quiet')}</label><input class="input" id="pQuiet" value="${h(v.quiet)}" dir="auto"></div><div class="field"><label for="pNotes">${t('notes')}</label><textarea class="input" id="pNotes" dir="auto" style="min-height:80px">${h(v.notes)}</textarea></div>`,
      [...(isNew ? [] : [{ label: t('delete'), cls: 'danger', onClick: () => { st.places = st.places.filter(x => x.id !== p.id); State.save(); UI.render(); } }]), { label: t('save'), cls: 'primary', onClick: () => { const name = $('#pName').value.trim(); if (!name) { UI.toast(t('needTitle')); return false; } if (tooLong([['#pName', 80, 'placeName'], ['#pArea', 60, 'area'], ['#pSpots', 120, 'spots'], ['#pQuiet', 80, 'quiet'], ['#pNotes', 300, 'notes']])) return false; const g = id => $(`#${id} .on`).dataset.v; const o = { name: name.slice(0, 80), area: $('#pArea').value.trim().slice(0, 60), pod: g('pPod'), spots: $('#pSpots').value.trim().slice(0, 120), entrance: g('pEnt'), lift: g('pLift'), toilet: g('pToilet'), quiet: $('#pQuiet').value.trim().slice(0, 80), notes: $('#pNotes').value.trim().slice(0, 300), updated: new Date().toISOString() }; if (isNew) st.places.push({ id: uid(), ...o }); else keepItem('places', p, o); State.save(); UI.render(); UI.toast(t('saved')); } }]);
    ['pPod', 'pEnt', 'pLift', 'pToilet'].forEach(id => $$(`#${id} button`).forEach(b => b.addEventListener('click', () => $$(`#${id} button`).forEach(x => x.classList.toggle('on', x === b)))));
  },
  /* family */
  'edit-person': () => { const st = State.get(); const P = st.person; let needs = new Set(P.needs);
    UI.sheet(t('personCard'), `<div class="field"><label for="ppName">${t('personName')}</label><input class="input" id="ppName" value="${h(P.name)}" dir="auto"></div><div class="grid2"><div class="field"><label for="ppAge">${t('personAge')}</label><input class="input" id="ppAge" inputmode="numeric" value="${h(P.age)}"></div><div class="field"><label for="ppEm">${t('emirate')}</label><select class="input" id="ppEm">${EMIRATES.map(e => `<option value="${e}" ${P.emirate === e ? 'selected' : ''}>${h(emName(e))}</option>`).join('')}</select></div></div><div class="field"><span class="lbl">${t('needsL')}</span><div class="chips" id="ppNeeds">${NEEDS.map(n => `<button class="chip ${needs.has(n) ? 'on' : ''}" data-n="${n}" aria-pressed="${needs.has(n)}">${NEED_EM[n]} ${t('need_' + n)}</button>`).join('')}</div></div>`,
      [{ label: t('cancel') }, { label: t('save'), cls: 'primary', onClick: () => { if (tooLong([['#ppName', 40, 'personName'], ['#ppAge', 3, 'personAge']])) return false; P.name = $('#ppName').value.trim().slice(0, 40); P.age = $('#ppAge').value.trim().slice(0, 3); P.emirate = $('#ppEm').value; P.needs = $$('#ppNeeds .on').map(b => b.dataset.n); State.save(); UI.render(); UI.toast(t('saved')); } }]);
    $$('#ppNeeds .chip').forEach(b => b.addEventListener('click', () => { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); })); },
  'edit-medical': () => { const P = State.get().person;
    UI.sheet(t('medical'), `<p class="privacy" style="margin-bottom:12px">${h(t('medicalNote'))}</p><div class="field"><label for="mCond">${t('conditions')}</label><textarea class="input" id="mCond" dir="auto" style="min-height:70px">${h(P.conditions)}</textarea></div><div class="field"><label for="mAll">${t('allergies')}</label><textarea class="input" id="mAll" dir="auto" style="min-height:70px">${h(P.allergies)}</textarea></div><div class="field"><label for="mMeds">${t('medsList')}</label><textarea class="input" id="mMeds" dir="auto" style="min-height:70px">${h(P.meds)}</textarea></div><div class="field"><label for="mBlood">${t('bloodType')}</label><select class="input" id="mBlood">${['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => `<option ${P.blood === b ? 'selected' : ''} value="${b}">${b || '—'}</option>`).join('')}</select></div>`,
      [{ label: t('cancel') }, { label: t('save'), cls: 'primary', onClick: () => {
        // never cut silently: a lost allergy could be dangerous
        const F = [['#mCond', 'conditions', 600, 'conditions'], ['#mAll', 'allergies', 400, 'allergies'], ['#mMeds', 'meds', 800, 'medsList']]; $$('#sheetBody .merr').forEach(x => x.remove());
        const long = F.filter(([q, , max]) => $(q).value.trim().length > max); long.forEach(([q, , max, k]) => $(q).insertAdjacentHTML('beforebegin', `<p class="merr" role="alert">${h(t('sfLong', { what: t(k), n: $(q).value.trim().length - max }))}</p>`));
        if (long.length) { $(long[0][0]).focus({ preventScroll: true }); $('#sheetBody .merr').scrollIntoView({ block: 'start' }); return false; }
        F.forEach(([q, f]) => { P[f] = $(q).value.trim(); }); P.blood = $('#mBlood').value; State.save(); UI.render(); UI.toast(t('saved')); } }]); },
  'add-contact': () => Act._contactForm(null),
  'edit-contact': (el) => { const c = State.get().contacts.find(x => x.id === el.dataset.id); if (c) Act._contactForm(c); },
  _contactForm(c) { const st = State.get(); const isNew = !c; const v = c || { name: '', phone: '', relation: '' };
    UI.sheet(isNew ? t('addContact') : c.name, `<div class="field"><label for="cName">${t('contactName')}</label><input class="input" id="cName" value="${h(v.name)}" dir="auto"></div><div class="field"><label for="cPhone">${t('phone')}</label><input class="input" id="cPhone" type="tel" inputmode="tel" value="${h(v.phone)}" dir="ltr"></div><div class="field"><label for="cRel">${t('relation')}</label><input class="input" id="cRel" value="${h(v.relation)}" dir="auto"></div><div class="switch"><div class="t"><b>${h(t('mgEm'))}</b></div><button class="toggle ${v.em !== false ? 'on' : ''}" id="cEm" type="button" role="switch" aria-checked="${v.em !== false}" aria-label="${h(t('mgEm'))}" onclick="this.classList.toggle('on');this.setAttribute('aria-checked',this.classList.contains('on'))"></button></div>`,
      [...(isNew ? [] : [{ label: t('delete'), cls: 'danger', onClick: () => { st.contacts = st.contacts.filter(x => x.id !== c.id); State.save(); UI.render(); } }]), { label: t('save'), cls: 'primary', onClick: () => { const name = $('#cName').value.trim(), phone = cleanPhone($('#cPhone').value); if (!name) { UI.toast(t('needTitle')); return false; } if (!phone) { UI.toast(t('sfNeedPhone')); $('#cPhone').focus(); return false; } if (tooLong([['#cName', 40, 'contactName'], ['#cRel', 30, 'relation']])) return false; const o = { name: name.slice(0, 40), phone, relation: $('#cRel').value.trim().slice(0, 30), em: $('#cEm').classList.contains('on') }; if (isNew) st.contacts.push({ id: uid(), ...o }); else keepItem('contacts', c, o); State.save(); UI.render(); UI.toast(t('saved')); } }]); },
  /* settings */
  'text-size': (el) => { const S = State.get().settings; S.textSize = clamp(S.textSize + +el.dataset.d, 0, 3); State.save(); UI.applySettings(); UI.render(); },
  'set-theme': (el) => { State.get().settings.theme = el.dataset.v; State.save(); UI.applySettings(); UI.render(); },
  'tog-contrast': () => { const S = State.get().settings; S.contrast = !S.contrast; State.save(); UI.applySettings(); UI.render(); },
  'tog-simple': () => { const S = State.get().settings; S.simple = !S.simple; State.save(); UI.applySettings(); UI.render(); },
  'tog-notify': async () => { const S = State.get().settings; if (!S.notify) { const ok = await Notify.enable(); S.notify = ok; if (!ok) UI.toast('Notifications were not allowed'); } else S.notify = false; State.save(); Notify.schedule(); UI.render(); },
  'test-voice': () => Speech.niceToggle(t('voiceTest')),
  'data': () => { const st = State.get(); UI.sheet(t('data'), `<p class="privacy">${h(t('privacy'))}</p><div style="display:flex;flex-direction:column;gap:10px;margin-top:14px"><button class="btn" data-act="export">${t('exportData')}</button><button class="btn" data-act="import">${t('importData')}</button><button class="btn danger" data-act="delete-all">${t('deleteAll')}</button></div><p class="small" style="margin-top:12px">${st.reminders.length} · ${st.docs.length} · ${st.places.length}</p>`, []); },
  'export': () => { const copy = JSON.parse(JSON.stringify(State.get())); delete copy.sync; if (copy.settings) { delete copy.settings.agentCode; delete copy.settings.agentUrl; delete copy.settings.podCode; } delete copy.mapDevice; delete copy.offerMine;   // codes stay on the phone: a backup file can be shared by mistake
    const blob = new Blob([JSON.stringify(copy, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); const url = URL.createObjectURL(blob); a.href = url; a.download = `himma-backup-${todayKey()}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500); },
  'import': () => $('#importFile').click(),
  'import-file': (f) => { const r = new FileReader(); r.onload = () => {
    let j; try { j = JSON.parse(r.result); } catch (e) { UI.toast(t('badFile')); return; }
    try { if (!backupOK(j)) throw new Error('damaged'); State.reset(j, tryAll); } catch (e) { console.warn('backup refused', e); UI.render(); UI.toast(t('sfBackup'), 6000); return; }   // the plan is replaced only when the whole file is good
    UI.closeSheet(); UI.applySettings(); UI.render(); Notify.schedule(); UI.toast(t('restored')); }; r.readAsText(f); },
  'delete-all': async () => {
    const fs = await FS.hasData().catch(() => false); let withFs = true;
    const ok = await new Promise(res => { const done = (v) => { UI.pendingConfirm = null; res(v); }; UI.pendingConfirm = done;
      UI.sheet(t('deleteAllQ'), `<p class="muted">${h(t('deleteAllT'))}</p>${fs ? `<div class="switch" style="margin-top:12px"><div class="t"><b>${h(t('sfFs'))}</b><span class="sub">${h(t('sfFsS'))}</span></div><button class="toggle on" id="delFs" role="switch" aria-checked="true" aria-label="${h(t('sfFs'))}"></button></div>` : ''}`,
        [{ label: t('cancel'), onClick: () => done(false) }, { label: t('deleteAll'), cls: 'danger', onClick: () => done(true) }]);
      const b = $('#delFs'); if (b) b.addEventListener('click', () => { withFs = !withFs; b.classList.toggle('on', withFs); b.setAttribute('aria-checked', withFs); }); });
    if (!ok) return; if (withFs) { const gone = await FS.wipeSilent().catch(() => false); if (gone === false && fs) { UI.toast(t('sfFsFail'), 6000); return; } }
    try { localStorage.removeItem(LS_KEY); localStorage.removeItem(Fam.BASE_KEY); } catch (e) { } Phone.forget(); await MyCard.wipe(); if (typeof Sounds !== 'undefined') Sounds.wipe(); if (typeof Sign !== 'undefined' && Sign.wipe) await Sign.wipe().catch(() => { }); location.reload(); },
  'demo': async () => { const ok = await UI.confirm(t('demoQ'), t('demoT'), t('demo'), 'primary'); if (!ok) return; Demo.load(); UI.applySettings(); UI.day = todayKey(); UI.go('ask'); },
  'about': () => UI.sheet(t('about'), `<p class="muted">${L() === 'ar' ? 'اسم Himmapod مأخوذ من "همّة" أي العزيمة. مساعد لأصحاب الهمم وعائلاتهم في الإمارات: التذكيرات، قراءة الرسائل بصوت عالٍ، الأماكن المهيأة، والخدمات.' : 'Himmapod comes from Himma (همّة), which means determination. An assistant for People of Determination and their families in the UAE: reminders, letters read aloud, accessible places and services.'}</p><div class="kv" style="margin-top:12px"><span>Version</span><b>${APP.version} (${APP.build})</b></div><div class="kv"><span>${t('voice')}</span><b>${L() === 'ar' ? 'صوت الجهاز' : 'This device'}</b></div><div class="kv"><span>OCR</span><b>Tesseract.js (on-device)</b></div><p class="small" style="margin-top:12px">${t('footer')}</p>`, [{ label: t('close'), cls: 'primary' }]),
};

/* ------------------------------------------------------------ ask (Part 1: local router) */
const Ask = {
  route(text) {
    const s = text.toLowerCase();
    const has = (...w) => w.some(x => s.includes(x));
    if (has('emergency', 'ambulance', '998', 'طوارئ', 'إسعاف', 'اسعاف')) return { text: t('rEmergency'), go: 'open-ecard', auto: true };
    if (has('read', 'letter', 'document', 'report', 'اقرأ', 'رسالة', 'مستند', 'تقرير')) return { text: t('rRead'), go: 'read-letter', auto: true };
    if (has('remind', 'medicine', 'therapy', 'session', 'appointment', 'dose', 'ذكر', 'دواء', 'علاج', 'جلسة', 'موعد', 'النطق')) return { text: t('rRemind'), go: 'new-reminder', auto: true };
    if (has('park', 'mall', 'trip', 'place', 'visit', 'موقف', 'مواقف', 'مول', 'زيارة', 'مكان')) return { text: t('rTrip'), go: 'go-places', auto: true };
    if (has('help card', 'help sign', 'show to staff', 'بطاقة المساعدة', 'لوحة المساعدة')) return { text: t('hcS'), go: 'hc-open', auto: true };
    if (has('show my card', 'open my card', 'اعرض بطاقتي', 'أظهر بطاقتي', 'افتح بطاقتي')) return { text: t('mcS'), go: 'mc-open', auto: true };
    if (has('offer', 'discount', 'free entry', 'free entrance', 'عروض', 'خصم', 'خصومات', 'دخول مجاني')) return { text: t('ofHere'), go: 'go-offers', auto: true };
    if (has('benefit', 'sanad', 'card', 'salik', 'nol', 'service', 'خدم', 'سند', 'بطاقة', 'سالك', 'نول')) return { text: t('rBenefits'), go: 'go-benefits', auto: true };
    return { text: t('rUnknown') };
  },
};

/* ------------------------------------------------------------ emergency card */
const ECard = {
  text() { const st = State.get(); const P = st.person; return [t('eTitle') + '.', `${t('eName')}: ${P.name || '-'}`, P.needs.length ? `${t('eNeeds')}: ${P.needs.map(n => t('need_' + n)).join(', ')}` : '', P.conditions ? `${t('eCond')}: ${P.conditions}` : '', P.allergies ? `${t('eAll')}: ${P.allergies}` : '', P.meds ? `${t('eMeds')}: ${P.meds}` : ''].filter(Boolean).join('. '); },
  open() {
    const st = State.get(); const P = st.person; const blk = (k, v) => `<div class="blk"><b>${h(t(k))}</b><span dir="auto">${h(v || t('eNone'))}</span></div>`;
    $('#ecardIn').innerHTML = `<div class="row" style="justify-content:space-between"><h1>${t('eTitle')}</h1><button class="btn ghost sm" data-act="close-ecard" aria-label="${h(t('close'))}">✕</button></div><p style="margin-top:6px;opacity:.9">${t('eShow')}</p>
      <div class="row" style="flex-direction:column;gap:10px;margin-top:16px;align-items:stretch"><a class="btn block" href="tel:998">${ICON.phone}<span>${t('eCall')}</span></a><a class="btn block ghost" href="tel:999">${ICON.phone}<span>${t('ePolice')}</span></a></div>
      ${blk('eName', [P.name, P.age && (P.age + (L() === 'ar' ? ' سنة' : ' y'))].filter(Boolean).join(', '))}${blk('eNeeds', P.needs.map(n => t('need_' + n)).join(', '))}${blk('eCond', P.conditions)}${blk('eAll', P.allergies)}${blk('eMeds', P.meds)}${blk('eBlood', P.blood)}
      <div class="blk"><b>${t('eContacts')}</b>${st.contacts.some(c => c.em !== false) ? st.contacts.filter(c => c.em !== false).map(c => `<div class="row" style="justify-content:space-between;margin-top:6px"><span dir="auto">${h(c.name)}${c.relation ? ' (' + h(c.relation) + ')' : ''}</span>${dial(c.phone) ? `<a class="btn sm" href="tel:${h(dial(c.phone))}" dir="ltr">${h(c.phone)}</a>` : ''}</div>`).join('') : `<span>${t('eNone')}</span>`}</div>
      <button class="btn block ghost" style="margin-top:14px" data-act="ecard-speak" data-speak data-label="${h(t('readAloud'))}">${ICON.speak}<span>${t('readAloud')}</span></button>`;
    $('#ecard').classList.add('show'); Speech.paint(); setTimeout(() => { const b = $('#ecard [data-act=close-ecard]'); if (b) b.focus(); }, 50);
  },
  close() { $('#ecard').classList.remove('show'); Speech.stop(); },
};

/* ------------------------------------------------------------ demo */
const Demo = {
  load() {
    const s = defaultState(); const tk = todayKey(); const lang = State.get().settings.lang; const ar = lang === 'ar';
    s.onboarded = true; s.meta.demo = true; s.settings = { ...State.get().settings };
    s.user = { role: 'parent', name: ar ? 'مريم' : 'Mariam' };
    s.person = { name: ar ? 'عمر' : 'Omar', age: '7', needs: ['autism', 'speech'], emirate: 'Abu Dhabi', conditions: ar ? 'اضطراب طيف التوحد. يتواصل بكلمات قليلة.' : 'Autism spectrum. Speaks a few words; uses pictures.', allergies: ar ? 'الفول السوداني' : 'Peanuts', meds: ar ? 'دواء الصباح (حسب وصفة الطبيب)' : 'Morning medicine (as prescribed)', blood: 'O+' };
    s.contacts = [{ id: uid(), name: ar ? 'مريم (الأم)' : 'Mariam (mother)', phone: '+971 50 000 0001', relation: ar ? 'الأم' : 'Mother' }, { id: uid(), name: ar ? 'أحمد (الأب)' : 'Ahmed (father)', phone: '+971 50 000 0002', relation: ar ? 'الأب' : 'Father' }];
    const nm = nowMin(); const past = `${pad(Math.max(0, Math.floor((nm - 90) / 60)))}:${pad(Math.max(0, nm - 90) % 60)}`; const soon = `${pad(Math.min(23, Math.floor((nm + 45) / 60)))}:${pad((nm + 45) % 60)}`;
    s.reminders = [
      { id: uid(), title: ar ? 'الدواء اليومي' : 'Daily medicine', kind: 'medicine', time: nm > 120 ? past : '07:30', once: false, days: [0, 1, 2, 3, 4, 5, 6], date: '', who: ar ? 'الأم' : 'Mum', notes: ar ? 'مع الإفطار' : 'With breakfast', active: true, start: addDays(tk, -7) },
      { id: uid(), title: ar ? 'جلسة النطق' : 'Speech therapy', kind: 'therapy', time: nm < 23 * 60 ? soon : '16:00', once: false, days: [0, 1, 2, 3, 4, 5, 6].filter(d => d === new Date().getDay() || d === (new Date().getDay() + 2) % 7), date: '', who: ar ? 'الأب' : 'Dad', notes: ar ? 'مركز العلاج (عينة)' : 'Sample Therapy Centre', active: true, start: addDays(tk, -7) },
      { id: uid(), title: ar ? 'العلاج الوظيفي' : 'Occupational therapy', kind: 'therapy', time: '10:00', once: false, days: [6], date: '', who: '', notes: '', active: true, start: addDays(tk, -7) },
      { id: uid(), title: ar ? 'موعد طبيب الأسنان' : 'Dentist appointment', kind: 'appointment', time: '17:00', once: true, days: [], date: addDays(tk, ((8 - new Date().getDay()) % 7) || 7),   /* next Monday: too close to the new therapy time in the sample letter */ who: ar ? 'الأم' : 'Mum', notes: ar ? 'أحضر بطاقة أصحاب الهمم' : 'Bring the PoD card', active: true, start: tk },
    ];
    s.benefits.forEach(b => { if (b.key === 'card') { b.status = 'active'; b.expiry = addDays(tk, 40); } if (b.key === 'parking') b.status = 'active'; if (b.key === 'therapy') b.status = 'active'; if (b.key === 'school') b.status = 'applied'; if (b.key === 'salik' || b.key === 'nol') b.status = 'na'; });
    s.places = [
      { id: uid(), name: ar ? 'مول تجريبي' : 'Sample Mall (demo)', area: ar ? 'أبوظبي' : 'Abu Dhabi', pod: 'yes', spots: ar ? '6 مواقف قرب المدخل ب، بجانب المصعد' : '6 bays near Entrance B, next to the lift', entrance: 'yes', lift: 'yes', toilet: 'yes', quiet: ar ? 'صباح أيام الأسبوع' : 'Weekday mornings', notes: '', updated: new Date().toISOString() },
      { id: uid(), name: ar ? 'حديقة تجريبية' : 'Sample Park (demo)', area: ar ? 'أبوظبي' : 'Abu Dhabi', pod: 'unknown', spots: '', entrance: 'yes', lift: 'no', toilet: 'unknown', quiet: ar ? 'بعد المغرب في الشتاء' : 'Winter evenings', notes: '', updated: new Date().toISOString() },
    ];
    s.docs = [{ id: uid(), title: ar ? 'رسالة مركز العلاج (عينة)' : 'Therapy centre letter (sample)', text: ar ? `عزيزتي ولية الأمر،\nنود إعلامكم بأن موعد التقييم السنوي لعمر سيكون يوم ${parseKey(addDays(tk, 10)).getDate()}/${parseKey(addDays(tk, 10)).getMonth() + 1}/${parseKey(addDays(tk, 10)).getFullYear()} الساعة 10:30 صباحاً.\nيرجى إحضار بطاقة أصحاب الهمم وآخر تقرير طبي.` : `Dear parent,\nOmar's yearly assessment is booked for ${parseKey(addDays(tk, 10)).getDate()}/${parseKey(addDays(tk, 10)).getMonth() + 1}/${parseKey(addDays(tk, 10)).getFullYear()} at 10:30 am.\nPlease bring the People of Determination card and the latest medical report.`, dates: [], created: new Date().toISOString() }];
    s.docs[0].dates = Reader.dates(s.docs[0].text);
    State.reset(s); State.load();
    // a believable last week: most things done, one session missed
    for (let i = 1; i <= 6; i++) { const k = addDays(tk, -i); Sched.on(k).forEach((o, j) => { if (!(i === 3 && j === 0)) Sched.setStatus(o.occ, 'done'); }); }
    State.saveNow();
  },
};

/* ------------------------------------------------------------ onboarding */
const Onboard = {
  step: 0, d: null,
  start() { const st = State.get(); this.d = { role: st.user.role, uname: st.user.name, pname: st.person.name, age: st.person.age, emirate: st.person.emirate, needs: new Set(st.person.needs) }; this.step = 0; $('#onboard').classList.add('show'); this.render(); },
  render() {
    const S = State.get().settings; const d = this.d; const N = 4; let body = '';
    if (this.step === 0) body = `<div class="ob-logo"><img src="${LOGO_FULL}" alt="Himmapod"></div><h1>${t('ob1T')}</h1><p class="lead">${t('ob1L')}</p><div class="field"><span class="lbl">${t('chooseLang')}</span><div class="seg"><button class="${S.lang === 'en' ? 'on' : ''}" data-act="set-lang" data-v="en">English</button><button class="${S.lang === 'ar' ? 'on' : ''}" data-act="set-lang" data-v="ar">العربية</button></div></div><button class="btn block" data-act="ob-demo" style="margin-top:6px">${t('tryDemo')}</button>`;
    if (this.step === 1) body = `<h1>${t('whoUses')}</h1><p class="lead"></p>${[['parent', '👨‍👩‍👧', 'roleParent', 'roleParentS'], ['self', '🙋', 'roleSelf', 'roleSelfS'], ['carer', '🤝', 'roleCarer', 'roleCarerS']].map(([v, em, a, b]) => `<button class="pick ${d.role === v ? 'on' : ''}" data-role="${v}" aria-pressed="${d.role === v}"><span class="em">${em}</span><span class="t">${t(a)}<span>${t(b)}</span></span></button>`).join('')}<div class="field" style="margin-top:8px"><label for="obU">${t('yourName')}</label><input class="input" id="obU" value="${h(d.uname)}" dir="auto" autocomplete="given-name"></div>`;
    if (this.step === 2) body = `<h1>${t('ob2T')}</h1><p class="lead"></p>${d.role === 'self' ? '' : `<div class="field"><label for="obP">${t('personName')}</label><input class="input" id="obP" value="${h(d.pname)}" dir="auto"></div>`}<div class="grid2"><div class="field"><label for="obA">${t('personAge')}</label><input class="input" id="obA" inputmode="numeric" value="${h(d.age)}"></div><div class="field"><label for="obE">${t('emirate')}</label><select class="input" id="obE">${EMIRATES.map(e => `<option value="${e}" ${d.emirate === e ? 'selected' : ''}>${h(emName(e))}</option>`).join('')}</select></div></div><span class="lbl">${t('ob3T')}</span><p class="small" style="margin:4px 0 10px">${t('ob3L')}</p><div class="pickgrid">${NEEDS.map(n => `<button class="pick ${d.needs.has(n) ? 'on' : ''}" data-need="${n}" aria-pressed="${d.needs.has(n)}"><span class="em">${NEED_EM[n]}</span>${t('need_' + n)}</button>`).join('')}</div>`;
    if (this.step === 3) body = `<h1>${t('ob4T')}</h1><p class="lead">${t('ob4L')}</p><div class="card"><div class="field"><span class="lbl">${t('textSize')}</span><div class="stepper"><button data-act="text-size" data-d="-1" aria-label="Smaller">A−</button><output>${['S', 'M', 'L', 'XL'][S.textSize]}</output><button data-act="text-size" data-d="1" aria-label="Bigger">A+</button></div></div><div class="switch"><div class="t"><b>${t('contrast')}</b><span>${t('contrastSub')}</span></div><button class="toggle ${S.contrast ? 'on' : ''}" role="switch" aria-checked="${S.contrast}" data-act="tog-contrast" aria-label="${h(t('contrast'))}"></button></div><div class="switch"><div class="t"><b>${t('simpleMode')}</b><span>${t('simpleModeSub')}</span></div><button class="toggle ${S.simple ? 'on' : ''}" role="switch" aria-checked="${S.simple}" data-act="tog-simple" aria-label="${h(t('simpleMode'))}"></button></div></div><p class="privacy">${t('privacy')}</p>`;
    $('#obRoot').innerHTML = `<div class="dots">${Array.from({ length: N }, (_, i) => `<i class="${i <= this.step ? 'on' : ''}"></i>`).join('')}</div><div>${body}</div><div class="foot">${this.step ? `<button class="btn" data-act="ob-back">${t('back')}</button>` : ''}<button class="btn primary" data-act="ob-next">${this.step === N - 1 ? t('start') : t('continue')}</button></div>`;
    $$('[data-role]').forEach(b => b.addEventListener('click', () => { this.collect(); d.role = b.dataset.role; this.render(); }));
    $$('[data-need]').forEach(b => b.addEventListener('click', () => { const n = b.dataset.need; if (d.needs.has(n)) d.needs.delete(n); else d.needs.add(n); b.classList.toggle('on'); b.setAttribute('aria-pressed', d.needs.has(n)); }));
  },
  collect() { const d = this.d; if ($('#obU')) d.uname = $('#obU').value.trim(); if ($('#obP')) d.pname = $('#obP').value.trim(); if ($('#obA')) d.age = $('#obA').value.trim(); if ($('#obE')) d.emirate = $('#obE').value; },
  finish() { const st = State.get(); const d = this.d; st.user = { role: d.role, name: d.uname.slice(0, 40) }; st.person.name = (d.role === 'self' ? d.uname : d.pname).slice(0, 40); st.person.age = d.age.slice(0, 3); st.person.emirate = d.emirate; st.person.needs = [...d.needs]; st.onboarded = true; State.saveNow(); $('#onboard').classList.remove('show'); UI.day = todayKey(); UI.go('ask'); },
};
Act['ob-next'] = () => { const O = Onboard; O.collect(); if (O.step === 1 && !O.d.uname) { UI.toast(t('needName')); return; } if (O.step === 2 && O.d.role !== 'self' && !O.d.pname) { UI.toast(t('needName')); return; } if (O.step < 3) { O.step++; O.render(); window.scrollTo({ top: 0 }); } else O.finish(); };
Act['ob-back'] = () => { Onboard.collect(); Onboard.step = Math.max(0, Onboard.step - 1); Onboard.render(); };
Act['ob-demo'] = () => { Demo.load(); $('#onboard').classList.remove('show'); UI.applySettings(); UI.day = todayKey(); UI.go('ask'); };
// re-render onboarding after settings toggles made from inside it
['text-size', 'tog-contrast', 'tog-simple'].forEach(k => { const f = Act[k]; Act[k] = async (el) => { await f(el); if (!State.get().onboarded) { Onboard.collect(); Onboard.render(); } }; });

/* ------------------------------------------------------------ boot */
const LOGO = document.querySelector('.brand .mark') ? document.querySelector('.brand .mark').outerHTML : '';
function boot() {
  State.load(); UI.init(); UI.applySettings();
  if (!State.get().onboarded) { Onboard.start(); return; }
  UI.day = todayKey(); UI.go('ask'); Notify.schedule();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
