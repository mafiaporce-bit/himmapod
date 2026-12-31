// Himmapod — reviews and tester answers (Netlify Function + Netlify Blobs).
// Two forms: the short review (feedback.html, 3 pages, v: 2, kept under r/) and the old long form (feedback-long.html, kept under f/).
// The forms ask for NO name, phone, e-mail or medical detail. Links, e-mails and long numbers are removed from free text,
// and no IP address or phone id is stored with an answer.
//
//   POST   /api/feedback { v: 2, id, nick, role, useful, look, easy, help, liked[], better[], more }  → { ok }     a short review. Everything can be skipped, but not all of it
//   POST   /api/feedback { id, lang, role, hard[], … }                                                → { ok }     the old long form
//   GET    /api/feedback?public=1                    no code → the numbers and the approved comments for the judges page (reviews.html). No nicknames, no ids, no old answers
//   With header x-feedback-code (the code, or a pass from it, lib/owner.mjs), only Jim:
//   GET    /api/feedback[?pass=1]                    → { ok, reviews, items (old), removed, how, pass }
//   POST   /api/feedback { act: 'test' | 'show', id, on } or { act: 'how', text }                      → { ok }
//   DELETE /api/feedback?id=<id>                     → { ok }. For a short review an empty mark stays (x/), so the judges page can say how many were removed
//
// A comment is public only after Jim's "show". Its stars and taps count at once. Test reviews never count.
// The owner sets FEEDBACK_CODE in Netlify (at least 10 characters). Without it nobody can read the list.
// Testers do not need the app's access code to send an answer; daily limits stop flooding.
import { json, allowedOrigins, burst, daily, num } from '../lib/guard.mjs';
import { ownerReady, isOwner, makePass, tooMany, noteWrong } from '../lib/owner.mjs';

const STORE = 'himmapod-feedback'; const MAX = 2000;
export const LISTS = {
  role: ['parent', 'carer', 'pod', 'therapist', 'teacher', 'other'],
  hard: ['visits', 'sessions', 'letters', 'benefits', 'reminders', 'talking', 'help', 'none'],
  now: ['memory', 'paper', 'calendar', 'whatsapp', 'app', 'person'],
  missed: ['0', '1-2', '3+', 'unsure'],
  trial: ['yes', 'maybe', 'no'], price: ['0', '1-200', '201-500', '501+', 'unsure'], done: ['yes', 'help', 'no', 'skip'],
};
const TASKS = ['visit', 'move', 'letter']; const ID = /^[a-z0-9]{16,40}$/;
const pick = (list, v) => (LISTS[list].includes(v) ? v : '');
const many = (list, v) => (Array.isArray(v) ? [...new Set(v.filter(x => LISTS[list].includes(x)))] : []);
const whole = (v, a, b) => { const n = Number(v); return v !== null && v !== '' && Number.isInteger(n) && n >= a && n <= b ? n : null; };
/** keeps normal writing (English and Arabic), takes out ways to identify or contact someone */
export function cleanNote(v, max = 400) {
  let s = String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, ' ');
  s = s.replace(/\b(?:https?:\/\/|www\.)\S+/gi, ' ').replace(/\S+@\S+/g, ' ').replace(/[+\d\u0660-\u0669][\d\u0660-\u0669\s().-]{5,}[\d\u0660-\u0669]/g, ' ');
  return s.replace(/\s+/g, ' ').trim().slice(0, max).trim();
}
export function cleanEntry(b) {
  const tasks = {};
  for (const k of TASKS) { const x = (b.tasks && b.tasks[k]) || {}; const done = pick('done', x.done) || 'skip'; tasks[k] = { old: whole(x.old, 1, 600), secs: done === 'skip' ? null : whole(x.secs, 3, 7200), done }; }
  const role = pick('role', b.role); const pro = role === 'therapist' || role === 'teacher';
  return { lang: b.lang === 'ar' ? 'ar' : 'en', role, hard: many('hard', b.hard), now: many('now', b.now), missed: pick('missed', b.missed), tasks, easy: whole(b.easy, 1, 5), weekly: whole(b.weekly, 1, 5), best: cleanNote(b.best), worst: cleanNote(b.worst), quote: b.quote === true, trial: pro ? pick('trial', b.trial) : '', price: pro ? pick('price', b.price) : '' };
}
/* ---------- the short review ---------- */
export const SHORT = {
  role: ['pod', 'parent', 'family', 'pro'], help: ['yes', 'little', 'notyet', 'unsure'],
  liked: ['sees', 'listens', 'sign', 'guides', 'board', 'voice', 'reminders', 'letters', 'benefits', 'parking', 'community', 'tasks', 'easy'],
  better: ['hears', 'easier', 'faster', 'bigger', 'voice', 'places', 'nothing'],
};
const STARS = ['useful', 'look', 'easy'];
export function cleanReview(b) {
  const one = (k) => (SHORT[k].includes(b[k]) ? b[k] : ''), some = (k) => (Array.isArray(b[k]) ? SHORT[k].filter(x => b[k].includes(x)) : []);
  let better = some('better'); if (better.includes('nothing')) better = ['nothing'];
  return { v: 2, nick: cleanNote(b.nick, 30), role: one('role'), useful: whole(b.useful, 1, 5), look: whole(b.look, 1, 5), easy: whole(b.easy, 1, 5), help: one('help'), liked: some('liked'), better, more: cleanNote(b.more, 600) };
}
const empty = (e) => !e.role && !e.help && !e.more && !e.liked.length && !e.better.length && STARS.every(k => e[k] === null);
const r1 = (n) => Math.round(n * 10) / 10;
/** The numbers of all reviews that are not a test. The same for Jim's page and the judges page. */
export function sums(all) {
  const L = all.filter(x => !x.test), per = {}, every = [];
  for (const k of STARS) { const v = L.map(x => x[k]).filter(n => n !== null && n !== undefined); every.push(...v); per[k] = { n: v.length, avg: v.length ? r1(v.reduce((a, b) => a + b, 0) / v.length) : null }; }
  const count = (k) => Object.fromEntries(SHORT[k].map(v => [v, L.filter(x => (Array.isArray(x[k]) ? x[k].includes(v) : x[k] === v)).length]));
  const asked = (k) => L.filter(x => (Array.isArray(x[k]) ? x[k].length : x[k])).length;   // how many people answered this question
  const ts = L.map(x => x.ts).sort();
  return { n: L.length, first: ts[0] || '', last: ts[ts.length - 1] || '', avg: every.length ? r1(every.reduce((a, b) => a + b, 0) / every.length) : null, stars: per, role: count('role'), help: count('help'), liked: count('liked'), better: count('better'), answered: { role: asked('role'), help: asked('help'), liked: asked('liked'), better: asked('better') }, tests: all.length - L.length };
}
/** the day in Dubai */
const day = (ts) => new Date(Date.parse(ts) + 4 * 3600000).toISOString().slice(0, 10);

let storeOverride = null; export function useStore(s) { storeOverride = s; }
async function getFbStore() { if (storeOverride) return storeOverride; const { getStore } = await import('@netlify/blobs'); return getStore({ name: STORE, consistency: 'strong' }); }
async function readAll(store, prefix) {
  const { blobs } = await store.list({ prefix }), out = [];
  for (let i = 0; i < blobs.length; i += 20) out.push(...(await Promise.all(blobs.slice(i, i + 20).map(async x => { try { const v = await store.get(x.key, { type: 'json' }); return v && { id: x.key.slice(2), ...v }; } catch (e) { return null; } }))).filter(Boolean));
  return out.sort((a, b) => (a.ts < b.ts ? 1 : -1));
}
const removedCount = async (store) => (await store.list({ prefix: 'x/' })).blobs.length;
const howText = async (store) => { const h = await store.get('meta/how', { type: 'json' }); return h && typeof h.text === 'string' ? h.text : null; };

export default async (req) => {
  const c = {};   // same-site only: no cross-origin headers are ever sent
  const origin = String(req.headers.get('origin') || '').replace(/\/+$/, ''), url = new URL(req.url);
  if (origin && !allowedOrigins(req).includes(origin)) return json(403, { ok: false, error: 'Origin not allowed' }, c);
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) return json(405, { ok: false, error: 'Use GET, POST or DELETE' }, c);

  // the judges page: open for everyone, only numbers and approved words
  if (req.method === 'GET' && url.searchParams.get('public')) {
    if (burst(req, 'fb-public', 120)) return json(429, { ok: false, error: 'Too many requests. Please wait a few minutes.' }, c);
    try {
      const store = await getFbStore(), [all, removed, how] = await Promise.all([readAll(store, 'r/'), removedCount(store), howText(store)]), L = all.filter(x => !x.test), s = sums(all);
      return json(200, { ok: true, ...s, first: s.first && day(s.first), last: s.last && day(s.last), removed, how, waiting: L.filter(x => x.more && !x.show).length, comments: L.filter(x => x.more && x.show).map(x => ({ role: x.role, day: day(x.ts), text: x.more })) }, { ...c, 'x-robots-tag': 'noindex, nofollow' });
    } catch (err) { console.error('feedback store error', err); return json(502, { ok: false, error: 'Could not read the reviews right now.' }, c); }
  }

  let b = null;
  if (req.method === 'POST') {
    if (!origin && (req.headers.get('sec-fetch-site') || '') !== 'same-origin') return json(403, { ok: false, error: 'Only the Himmapod form can use this.' }, c);
    try { const raw = await req.text(); if (raw.length > 6000) return json(413, { ok: false, error: 'Request too large' }, c); b = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'Invalid JSON body' }, c); }
    if (!b || typeof b !== 'object') return json(400, { ok: false, error: 'Bad form id' }, c);
  }
  if (b && !b.act) {
    if (burst(req, 'fb-post', 12)) return json(429, { ok: false, error: 'Too many requests. Please wait a few minutes.' }, c);
    if (!ID.test(String(b.id || ''))) return json(400, { ok: false, error: 'Bad form id' }, c);
    const short = b.v === 2, e = short ? cleanReview(b) : cleanEntry(b);
    if (short ? empty(e) : !e.role || e.easy === null || e.weekly === null) return json(400, { ok: false, error: short ? 'Please answer one question first.' : 'Some answers are missing.' }, c);
    try {
      const store = await getFbStore(); const key = (short ? 'r/' : 'f/') + b.id;
      if (await store.getMetadata(key) !== null || short && await store.getMetadata('x/' + b.id) !== null) return json(200, { ok: true, again: true }, c);   // the same form sent twice (weak signal) counts once
      const over = await daily(req, 'feedback', num('FEEDBACK_PER_IP', 20), num('FEEDBACK_DAILY_LIMIT', 300), c); if (over) return over;
      const { blobs } = await store.list({ prefix: key.slice(0, 2) }); if (blobs.length >= MAX) return json(507, { ok: false, error: 'The list is full.' }, c);
      await store.set(key, JSON.stringify({ ...e, ts: new Date().toISOString() })); return json(200, { ok: true }, c);
    } catch (err) { console.error('feedback store error', err); return json(502, { ok: false, error: 'Could not save right now.' }, c); }
  }

  // reading, marking and deleting: the owner only
  if (!ownerReady()) return json(503, { ok: false, setup: true, error: 'The owner must set FEEDBACK_CODE (10 characters or more) in Netlify first.' }, c);
  if (tooMany(req)) return json(429, { ok: false, error: 'Too many tries. Please wait a few minutes.' }, c);
  if (!isOwner(req)) { noteWrong(req); return json(401, { ok: false, error: 'Wrong code.' }, c); }
  try {
    const store = await getFbStore();
    if (b) {
      if (b.act === 'how') { await store.set('meta/how', JSON.stringify({ text: String(b.text ?? '').normalize('NFC').replace(/[\u0000-\u0009\u000b-\u001f\u007f<>]/g, ' ').trim().slice(0, 1500) })); return json(200, { ok: true }, c); }
      if (!['test', 'show'].includes(b.act) || typeof b.on !== 'boolean' || !ID.test(String(b.id || ''))) return json(400, { ok: false, error: 'Unknown wish' }, c);
      const rec = await store.get('r/' + b.id, { type: 'json' }); if (!rec) return json(404, { ok: false, error: 'This review is no longer there.' }, c);
      await store.set('r/' + b.id, JSON.stringify({ ...rec, [b.act]: b.on })); return json(200, { ok: true }, c);
    }
    if (req.method === 'DELETE') {
      const id = url.searchParams.get('id') || ''; if (!ID.test(id)) return json(400, { ok: false, error: 'Bad form id' }, c);
      if (await store.getMetadata('r/' + id) !== null) { await store.set('x/' + id, JSON.stringify({ ts: new Date().toISOString() })); await store.delete('r/' + id); }
      else await store.delete('f/' + id);
      return json(200, { ok: true }, c);
    }
    const [reviews, items, removed, how] = await Promise.all([readAll(store, 'r/'), readAll(store, 'f/'), removedCount(store), howText(store)]);
    return json(200, { ok: true, reviews, items, sums: sums(reviews), removed, how, ...(url.searchParams.get('pass') ? { pass: makePass() } : {}) }, c);
  } catch (err) { console.error('feedback store error', err); return json(502, { ok: false, error: 'Could not do this right now.' }, c); }
};
export const config = { path: '/api/feedback' };
