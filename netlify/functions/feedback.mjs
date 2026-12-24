// Himmapod — tester feedback (Netlify Function + Netlify Blobs).
// People who tried the app answer a short form (feedback.html). Only the owner can read the answers.
// The form asks for NO name, phone, e-mail or medical detail. Links, e-mails and long numbers are removed from the two
// free-text answers, and no IP address or phone id is stored with an answer.
//
//   POST   /api/feedback { id, lang, role, hard[], now[], missed, tasks{visit,move,letter}, easy, weekly, best, worst, quote, trial, price }  → { ok }
//   GET    /api/feedback            with header x-feedback-code  → { ok, items: [...] }
//   DELETE /api/feedback?id=<id>    with header x-feedback-code  → { ok }
//
// The owner sets FEEDBACK_CODE in Netlify (at least 10 characters). Without it nobody can read the list.
// Testers do not need the app's access code to send an answer; daily limits stop flooding.
import { createHash, timingSafeEqual } from 'node:crypto';
import { env, json, allowedOrigins, burst, daily, num } from '../lib/guard.mjs';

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
let storeOverride = null; export function useStore(s) { storeOverride = s; }
async function getFbStore() { if (storeOverride) return storeOverride; const { getStore } = await import('@netlify/blobs'); return getStore({ name: STORE, consistency: 'strong' }); }
const sha = (s) => createHash('sha256').update(s).digest();

export default async (req) => {
  const c = {};   // same-site only: no cross-origin headers are ever sent
  const origin = String(req.headers.get('origin') || '').replace(/\/+$/, '');
  if (origin && !allowedOrigins(req).includes(origin)) return json(403, { ok: false, error: 'Origin not allowed' }, c);
  if (!['GET', 'POST', 'DELETE'].includes(req.method)) return json(405, { ok: false, error: 'Use GET, POST or DELETE' }, c);

  if (req.method === 'POST') {
    if (!origin && (req.headers.get('sec-fetch-site') || '') !== 'same-origin') return json(403, { ok: false, error: 'Only the Himmapod form can use this.' }, c);
    if (burst(req, 'fb-post', 12)) return json(429, { ok: false, error: 'Too many requests. Please wait a few minutes.' }, c);
    let b; try { const raw = await req.text(); if (raw.length > 6000) return json(413, { ok: false, error: 'Request too large' }, c); b = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'Invalid JSON body' }, c); }
    if (!b || typeof b !== 'object' || !ID.test(String(b.id || ''))) return json(400, { ok: false, error: 'Bad form id' }, c);
    const e = cleanEntry(b); if (!e.role || e.easy === null || e.weekly === null) return json(400, { ok: false, error: 'Some answers are missing.' }, c);
    try {
      const store = await getFbStore(); const key = 'f/' + b.id;
      if (await store.getMetadata(key) !== null) return json(200, { ok: true, again: true }, c);   // the same form sent twice (weak signal) counts once
      const over = await daily(req, 'feedback', num('FEEDBACK_PER_IP', 20), num('FEEDBACK_DAILY_LIMIT', 300), c); if (over) return over;
      const { blobs } = await store.list({ prefix: 'f/' }); if (blobs.length >= MAX) return json(507, { ok: false, error: 'The list is full.' }, c);
      await store.set(key, JSON.stringify({ ...e, ts: new Date().toISOString() })); return json(200, { ok: true }, c);
    } catch (err) { console.error('feedback store error', err); return json(502, { ok: false, error: 'Could not save right now.' }, c); }
  }

  // reading and deleting: the owner only
  const code = env('FEEDBACK_CODE');
  if (code.length < 10) return json(503, { ok: false, setup: true, error: 'The owner must set FEEDBACK_CODE (10 characters or more) in Netlify first.' }, c);
  if (burst(req, 'fb-read', 40)) return json(429, { ok: false, error: 'Too many tries. Please wait a few minutes.' }, c);
  if (!timingSafeEqual(sha(req.headers.get('x-feedback-code') || ''), sha(code))) return json(401, { ok: false, error: 'Wrong code.' }, c);
  try {
    const store = await getFbStore();
    if (req.method === 'DELETE') { const id = new URL(req.url).searchParams.get('id') || ''; if (!ID.test(id)) return json(400, { ok: false, error: 'Bad form id' }, c); await store.delete('f/' + id); return json(200, { ok: true }, c); }
    const { blobs } = await store.list({ prefix: 'f/' }); const items = [];
    for (let i = 0; i < blobs.length; i += 20) items.push(...(await Promise.all(blobs.slice(i, i + 20).map(async x => { try { const v = await store.get(x.key, { type: 'json' }); return v && { id: x.key.slice(2), ...v }; } catch (e) { return null; } }))).filter(Boolean));
    items.sort((a, b) => (a.ts < b.ts ? 1 : -1)); return json(200, { ok: true, items }, c);
  } catch (err) { console.error('feedback store error', err); return json(502, { ok: false, error: 'Could not read the list right now.' }, c); }
};
export const config = { path: '/api/feedback' };
