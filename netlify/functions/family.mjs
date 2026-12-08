// Himmapod — family sharing (Netlify Function + Netlify Blobs).
// A family's plan is locked (AES-GCM) on the phone with a key made from the family code.
// This function only stores and returns the locked text. It never sees the code, the key or the plan,
// so nobody on the server side can read a family's data.
//
//   GET    /api/family?room=<id>[&rev=<n>]                       → { ok, rev, data, updated } | { ok, same:true } | 404
//   POST   /api/family  { room, base, data }  + x-family-token     → { ok, rev } | 409 { conflict, rev, data }
//   DELETE /api/family?room=<id>              + x-family-token     → { ok }
//
// "room" is a 64-character id made on the phone from the family code (a one-way hash). The write token is a
// second one-way value from the same code: the server keeps only a hash of it, and needs it to change or delete
// the family's copy. So knowing a room id (for example from logs) is not enough to overwrite or delete it.
// Uses the shared gate (AGENT_ACCESS_CODE / allowed origins) and per-connection limits (FAMILY_NEW_PER_IP new families per day,
// default 5). FAMILY_MAX_ROOMS and FAMILY_DAILY_LIMIT are off unless set.
import { env, json, cors as corsFor, gate, burst, daily, num, hashText } from '../lib/guard.mjs';

const STORE = 'himmapod-family';
const MAX_DATA = 2_000_000;           // characters of locked text (about 1.5 MB of plan)
const ROOM = /^[a-f0-9]{64}$/;
const TOKEN = /^[a-f0-9]{64}$/;
const DATA = /^[A-Za-z0-9+/=]+$/;
const cors = (req) => corsFor(req, 'GET, POST, DELETE, OPTIONS');
const tokenHash = (t) => hashText(t, 'himmapod.family.token');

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
  const denied = gate(req, c); if (denied) return denied;
  if (burst(req, 'family', 240)) return json(429, { ok: false, error: 'Too many requests. Please wait a few minutes.' }, c);

  const url = new URL(req.url);
  let store;
  try { store = await getFamilyStore(); } catch (e) { console.error('blobs unavailable', e); return json(503, { ok: false, error: 'Sharing storage is not available.' }, c); }
  const token = req.headers.get('x-family-token') || '';
  const tokenOk = (rec) => !rec.th || (TOKEN.test(token) && tokenHash(token) === rec.th);   // copies made before tokens existed accept the first token they see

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
      const cur = await store.get(room, { type: 'json' });
      if (cur === null) return json(200, { ok: true }, c);
      if (!TOKEN.test(token) || !tokenOk(cur)) return json(403, { ok: false, error: 'bad_token' }, c);   // a copy from before tokens: the first phone with the code claims it
      await store.delete(room);
      return json(200, { ok: true }, c);
    }

    if (req.method !== 'POST') return json(405, { ok: false, error: 'Use GET, POST or DELETE' }, c);
    let body;
    try { const raw = await req.text(); if (raw.length > MAX_DATA + 2000) return json(413, { ok: false, error: 'too_large' }, c); body = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'Invalid JSON body' }, c); }
    const room = String(body.room || ''); const data = String(body.data || ''); const base = body.base == null ? null : Number(body.base);
    if (!ROOM.test(room)) return json(400, { ok: false, error: 'Bad room' }, c);
    if (!TOKEN.test(token)) return json(403, { ok: false, error: 'bad_token' }, c);
    if (!data || data.length > MAX_DATA || !DATA.test(data)) return json(data.length > MAX_DATA ? 413 : 400, { ok: false, error: data.length > MAX_DATA ? 'too_large' : 'Bad data' }, c);
    if (base !== null && (!Number.isInteger(base) || base < 1)) return json(400, { ok: false, error: 'Bad base' }, c);
    { const over = await daily(req, 'family-writes', num('FAMILY_DAILY_PER_IP', 600), num('FAMILY_DAILY_LIMIT', 0), c); if (over) return over; }

    const cur = await store.getWithMetadata(room, { type: 'json' });
    const conflict = (x) => json(409, { ok: false, conflict: true, rev: x.rev, data: x.data }, c);
    if (cur === null) {
      if (base !== null) return json(404, { ok: false, error: 'not_found' }, c);       // the family's copy was deleted
      if (burst(req, 'family-new', 10, 3_600_000)) return json(429, { ok: false, error: 'Too many new families from this connection. Please try later.' }, c);
      { const over = await daily(req, 'family-new', num('FAMILY_NEW_PER_IP', 5), 0, c); if (over) return over; }
      const cap = num('FAMILY_MAX_ROOMS', 0); if (cap) { const { blobs } = await store.list(); if (blobs.length >= cap) return json(507, { ok: false, error: 'Family sharing is full for now.' }, c); }
      const rec = { rev: 1, data, updated: new Date().toISOString(), th: tokenHash(token) };
      const out = await store.set(room, JSON.stringify(rec), { onlyIfNew: true, metadata: { rev: 1 } });
      if (out && out.modified === false) { const now = await store.get(room, { type: 'json' }); return now ? conflict(now) : json(503, { ok: false, error: 'Please try again.' }, c); }
      return json(200, { ok: true, rev: 1 }, c);
    }
    if (!tokenOk(cur.data)) return json(403, { ok: false, error: 'bad_token' }, c);
    if (base !== cur.data.rev) return conflict(cur.data);                                // someone else saved first: the phone merges and retries
    const rec = { rev: cur.data.rev + 1, data, updated: new Date().toISOString(), th: cur.data.th || tokenHash(token) };
    const out = await store.set(room, JSON.stringify(rec), { onlyIfMatch: cur.etag, metadata: { rev: rec.rev } });
    if (out && out.modified === false) { const now = await store.get(room, { type: 'json' }); return now ? conflict(now) : json(404, { ok: false, error: 'not_found' }, c); }
    return json(200, { ok: true, rev: rec.rev }, c);
  } catch (e) {
    console.error('family store error', e && e.message);
    return json(502, { ok: false, error: 'Sharing is not available right now. Your plan is safe on this phone.' }, c);
  }
};

export const config = { path: '/api/family' };
void env;
