// Himmapod — HimmaPOD codes and the owner's page (Netlify Function + Netlify Blobs). How the counting works: netlify/lib/codes.mjs.
//
//   GET  /api/codes              → { ok, on, guest, code_tasks, phones }                 on: false = this server has no codes, everything as before
//   GET  /api/codes?me=1         → { …, kind: guest|code, code: ''|ok|stopped|unknown, used, max }   headers x-himma-device, x-himma-code
//   GET  /api/codes?contact=1    → { ok, on, whatsapp }                                  only when someone taps "Ask on WhatsApp"
//   POST /api/codes { enter: "STAR-48213" } → { ok, code, used, max } or why: unknown | stopped | phones | wait
//   POST /api/codes { leave: true }         → { ok }
//   POST /api/codes { action, … } with x-owner-key: check, list, make { who }, stop { code }, start { code },
//        offers, offers-check { since }, offers-keep { id }, offers-remove { id }, offers-back { id }   (offers-check.mjs)
import { env, json, cors as corsFor, gate, burst } from '../lib/guard.mjs';
import { codesOn, limits, who, usedToday, enterCode, leaveCode, ownerGate, listCodes, makeCode, stopCode } from '../lib/codes.mjs';
import { cleanText } from './map.mjs';
import { offersStore } from './offers.mjs';
import { checkSome, report, decide } from './offers-check.mjs';

const WHY = { unknown: [404, 'I do not know this code. Please check it.'], stopped: [403, 'This code was stopped.'], phones: [409, 'This code is on all its phones already.'], wait: [429, 'Too many tries. Please wait one hour.'], device: [400, 'Bad phone id'] };

async function owner(body) {
  const { action } = body, id = String(body.id || '');
  if (action === 'check') return {};
  if (action === 'list') return { codes: await listCodes() };
  if (action === 'make') { const code = await makeCode(cleanText(body.who, 40)); return code ? { code } : [507, 'The list is full for now.']; }
  if (action === 'stop' || action === 'start') return await stopCode(body.code, action === 'stop') ? {} : [404, 'Unknown code'];
  if (/^offers/.test(String(action))) {
    const store = await offersStore(), now = new Date().toISOString();
    if (action === 'offers') return report(store);
    if (action === 'offers-check') { const since = typeof body.since === 'string' && body.since <= now && !isNaN(Date.parse(body.since)) ? body.since : now; const left = await checkSome(store, { since }); return { since, left, ...await report(store) }; }
    const what = { 'offers-keep': 'keep', 'offers-remove': 'remove', 'offers-back': 'back' }[action]; if (what) return await decide(store, id, what) ? report(store) : [404, 'Unknown offer'];
  }
  return [400, 'Unknown action'];
}

export default async (req) => {
  const c = corsFor(req, 'GET, POST, OPTIONS'), fail = (s, error, more = {}) => json(s, { ok: false, error, ...more }, c);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
  const denied = gate(req, c); if (denied) return denied;
  if (req.method !== 'GET' && req.method !== 'POST') return fail(405, 'Use GET or POST');
  if (burst(req, 'codes-' + req.method, req.method === 'POST' ? 120 : 200)) return fail(429, 'Too many requests. Please wait a few minutes.', { why: 'busy' });
  const on = codesOn(), L = limits(), base = { ok: true, service: 'himma-codes', on, guest: L.guest, code_tasks: L.code, phones: L.phones };
  try {
    if (req.method === 'GET') {
      const q = new URL(req.url).searchParams;
      if (q.get('contact')) { const n = env('OWNER_WHATSAPP').replace(/\D/g, ''); return json(200, { ok: true, on, whatsapp: on && /^\d{8,15}$/.test(n) ? n : '' }, c); }
      if (!q.get('me') || !on) return json(200, base, c);
      const me = await who(req), known = me.kind === 'guest' || me.kind === 'code'; return json(200, { ...base, kind: me.kind === 'code' ? 'code' : 'guest', code: me.state, used: known ? await usedToday(me).catch(() => 0) : 0, max: me.kind === 'code' ? L.code : L.guest }, c);
    }
    let body; try { const raw = await req.text(); if (raw.length > 2000) return fail(413, 'Request too large'); body = JSON.parse(raw); } catch (e) { return fail(400, 'Invalid JSON body'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400, 'Invalid JSON body');
    if (body.action !== undefined) { const no = ownerGate(req, c); if (no) return no; const r = await owner(body); return Array.isArray(r) ? fail(r[0], r[1]) : json(200, { ok: true, ...r }, c); }
    if (!on) return fail(503, 'HimmaPOD codes are not switched on.', { why: 'off' });
    if (body.leave === true) { await leaveCode(req); return json(200, { ok: true }, c); }
    if (body.enter === undefined) return fail(400, 'Unknown request');
    const r = await enterCode(req, body.enter); if (r.why) return fail(...WHY[r.why], { why: r.why });
    return json(200, { ok: true, code: r.code, used: await usedToday({ kind: 'code', code: r.code }).catch(() => 0), max: L.code }, c);
  } catch (e) { console.error('codes store error', e && e.name); return fail(502, 'Codes are not available right now. Please try again later.'); }
};

export const config = { path: '/api/codes' };
