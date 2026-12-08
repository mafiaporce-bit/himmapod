// Himmapod — family sharing (Netlify Function + Netlify Blobs).
// A family's plan is locked (AES-GCM) on the phone with a key made from the family code.
// This function only stores and returns the locked text. It never sees the code, the key or the plan,
// so nobody on the server side can read a family's data.
//
//   GET    /api/family?room=<id>[&rev=<n>]   → { ok, rev, data, updated }   or { ok, same:true }   or 404
//   POST   /api/family  { room, base, data } → { ok, rev }   or 409 { conflict, rev, data } when someone else saved first
//   DELETE /api/family?room=<id>             → { ok }   (removes the family's shared copy)
//
// "room" is a 64-character id made on the phone from the family code (a one-way hash). It cannot be turned back into the code.
// Uses the same optional settings as the agent: ALLOWED_ORIGIN, AGENT_ACCESS_CODE.

const STORE = 'himmapod-family';
const MAX_DATA = 2_000_000;           // characters of locked text (about 1.5 MB of plan)
const ROOM = /^[a-f0-9]{64}$/;
const DATA = /^[A-Za-z0-9+/=]+$/;

const json = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
function env(name) { try { if (typeof Netlify !== 'undefined' && Netlify.env) return Netlify.env.get(name) || ''; } catch (e) { } return (globalThis.process && process.env && process.env[name]) || ''; }
const allowedList = () => env('ALLOWED_ORIGIN').split(',').map(x => x.trim().replace(/\/+$/, '')).filter(Boolean);
function cors(req) {
  const list = allowedList(); const origin = req.headers.get('origin') || '';
  return { 'access-control-allow-origin': list.length ? (list.includes(origin) ? origin : list[0]) : (origin || '*'), 'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS', 'access-control-allow-headers': 'content-type, x-access-code', 'access-control-max-age': '86400', 'vary': 'origin' };
}
// Best-effort rate limit (per running instance): 240 requests per 10 minutes per IP (the app checks for changes about once a minute).
const hits = new Map();
function limited(req, max = 240) {
  const ip = req.headers.get('x-nf-client-connection-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const now = Date.now(); const list = (hits.get(ip) || []).filter(t => now - t < 600_000); list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

let storeOverride = null;
/** tests pass a pretend store; on Netlify the real one is used */
export function useStore(s) { storeOverride = s; }
async function getFamilyStore() {
  if (storeOverride) return storeOverride;
  const { getStore } = await import('@netlify/blobs');
  return getStore({ name: STORE, consistency: 'strong' });
}

export default async (req) => {
  const c = cors(req);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
  const allowed = allowedList(); const origin = req.headers.get('origin');
  if (allowed.length && origin && !allowed.includes(origin)) return json(403, { ok: false, error: 'Origin not allowed' }, c);
  const code = env('AGENT_ACCESS_CODE');
  if (code && (req.headers.get('x-access-code') || '') !== code) return json(401, { ok: false, error: 'Access code required or wrong. Enter it in Family → AI agent.' }, c);
  if (limited(req)) return json(429, { ok: false, error: 'Too many requests. Please wait a few minutes.' }, c);

  const url = new URL(req.url);
  let store;
  try { store = await getFamilyStore(); } catch (e) { console.error('blobs unavailable', e); return json(503, { ok: false, error: 'Sharing storage is not available.' }, c); }

  try {
    if (req.method === 'GET') {
      const room = url.searchParams.get('room') || '';
      if (!room) return json(200, { ok: true, service: 'himma-family' }, c);
      if (!ROOM.test(room)) return json(400, { ok: false, error: 'Bad room' }, c);
      const have = url.searchParams.get('rev');
      if (have) { const m = await store.getMetadata(room); if (m === null) return json(404, { ok: false, error: 'not_found' }, c); if (String(m.metadata && m.metadata.rev) === have) return json(200, { ok: true, same: true, rev: Number(have) }, c); }
      const cur = await store.get(room, { type: 'json' });
      if (cur === null) return json(404, { ok: false, error: 'not_found' }, c);
      return json(200, { ok: true, rev: cur.rev, data: cur.data, updated: cur.updated }, c);
    }

    if (req.method === 'DELETE') {
      const room = url.searchParams.get('room') || '';
      if (!ROOM.test(room)) return json(400, { ok: false, error: 'Bad room' }, c);
      await store.delete(room);
      return json(200, { ok: true }, c);
    }

    if (req.method !== 'POST') return json(405, { ok: false, error: 'Use GET, POST or DELETE' }, c);
    let body;
    try { const raw = await req.text(); if (raw.length > MAX_DATA + 2000) return json(413, { ok: false, error: 'too_large' }, c); body = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'Invalid JSON body' }, c); }
    const room = String(body.room || ''); const data = String(body.data || ''); const base = body.base == null ? null : Number(body.base);
    if (!ROOM.test(room)) return json(400, { ok: false, error: 'Bad room' }, c);
    if (!data || data.length > MAX_DATA || !DATA.test(data)) return json(data.length > MAX_DATA ? 413 : 400, { ok: false, error: data.length > MAX_DATA ? 'too_large' : 'Bad data' }, c);
    if (base !== null && (!Number.isInteger(base) || base < 1)) return json(400, { ok: false, error: 'Bad base' }, c);

    const cur = await store.getWithMetadata(room, { type: 'json' });
    const conflict = (x) => json(409, { ok: false, conflict: true, rev: x.rev, data: x.data }, c);
    if (cur === null) {
      if (base !== null) return json(404, { ok: false, error: 'not_found' }, c);       // the family's copy was deleted
      const rec = { rev: 1, data, updated: new Date().toISOString() };
      const out = await store.set(room, JSON.stringify(rec), { onlyIfNew: true, metadata: { rev: 1 } });
      if (out && out.modified === false) { const now = await store.get(room, { type: 'json' }); return now ? conflict(now) : json(503, { ok: false, error: 'Please try again.' }, c); }
      return json(200, { ok: true, rev: 1 }, c);
    }
    if (base !== cur.data.rev) return conflict(cur.data);                                // someone else saved first: the phone merges and retries
    const rec = { rev: cur.data.rev + 1, data, updated: new Date().toISOString() };
    const out = await store.set(room, JSON.stringify(rec), { onlyIfMatch: cur.etag, metadata: { rev: rec.rev } });
    if (out && out.modified === false) { const now = await store.get(room, { type: 'json' }); return now ? conflict(now) : json(404, { ok: false, error: 'not_found' }, c); }
    return json(200, { ok: true, rev: rec.rev }, c);
  } catch (e) {
    console.error('family store error', e);
    return json(502, { ok: false, error: 'Sharing is not available right now. Your plan is safe on this phone.' }, c);
  }
};

export const config = { path: '/api/family' };
