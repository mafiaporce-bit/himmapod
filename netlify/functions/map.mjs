// Himmapod — shared People of Determination parking map (Netlify Function + Netlify Blobs).
// Families report what they found at a place: PoD parking, step-free entrance, lift, accessible toilet.
// The map is public, so it holds NO personal data: only a place name, its area, its position and yes/no answers.
// There is no free-text note, names and areas are cleaned, and each phone is stored only as a one-way hash.
//
//   GET  /api/map?em=<emirate>   → { ok, places: [{ key, name, area, lat, lon, n, pod:[yes,no], entrance:[..], lift:[..], toilet:[..], where, updated }] }
//   POST /api/map  { em, key, name, area, lat, lon, device, pod, entrance, lift, toilet, where }   → { ok }      (one report per phone per place)
//   POST /api/map  { em, key, device, remove: true }                                                → { ok }      (take my report back)
//
// How it is stored: every report is its own small record (nothing is overwritten by someone else's report).
// The list you read is worked out from those records, and a cached copy is kept so it stays fast.
// The site owner can remove a bad entry in Netlify → Data & Storage → Blobs → store "himmapod-map".
// Uses the same optional settings as the agent: ALLOWED_ORIGIN, AGENT_ACCESS_CODE.
import { createHash } from 'node:crypto';

const STORE = 'himmapod-map';
const EMIRATES = { 'Abu Dhabi': 'abu-dhabi', 'Dubai': 'dubai', 'Sharjah': 'sharjah', 'Ajman': 'ajman', 'Umm Al Quwain': 'umm-al-quwain', 'Ras Al Khaimah': 'ras-al-khaimah', 'Fujairah': 'fujairah' };
const TRI = new Set(['yes', 'no', 'unknown']);
const WHERE = new Set(['', 'entrance', 'basement', 'outdoor', 'multistorey', 'roof']);
const KEY = /^[a-z0-9][a-z0-9-]{2,59}$/;
const DEVICE = /^[a-z0-9]{8,40}$/;
const MAX_REPORTS = 4000;             // per emirate
const BOX = { latMin: 22.4, latMax: 26.4, lonMin: 51.4, lonMax: 56.7 };   // the UAE

const json = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
function env(name) { try { if (typeof Netlify !== 'undefined' && Netlify.env) return Netlify.env.get(name) || ''; } catch (e) { } return (globalThis.process && process.env && process.env[name]) || ''; }
const allowedList = () => env('ALLOWED_ORIGIN').split(',').map(x => x.trim().replace(/\/+$/, '')).filter(Boolean);
function cors(req) {
  const list = allowedList(); const origin = req.headers.get('origin') || '';
  return { 'access-control-allow-origin': list.length ? (list.includes(origin) ? origin : list[0]) : (origin || '*'), 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type, x-access-code', 'access-control-max-age': '86400', 'vary': 'origin' };
}
const hits = new Map();
function limited(req, bucket, max) {
  const ip = req.headers.get('x-nf-client-connection-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const k = bucket + ip; const now = Date.now(); const list = (hits.get(k) || []).filter(t => now - t < 600_000); list.push(now); hits.set(k, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}
/** a place name or area that is safe to show to everyone: no links, no phone numbers, no e-mail, no markup */
export function cleanText(v, max) {
  let s = String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>{}\[\]\\|`^~$%*=_#"]/g, ' ');
  s = s.replace(/\b(?:https?:\/\/|www\.)\S+/gi, ' ').replace(/\S+@\S+/g, ' ').replace(/\S+\.(?:com|net|org|ae|io|me|co)\b\S*/gi, ' ').replace(/[+\d][\d\s().-]{5,}\d/g, ' ');
  return s.replace(/\s+/g, ' ').trim().slice(0, max).trim();
}
const hashDevice = (d) => createHash('sha256').update('himmapod.map.v1:' + d).digest('hex').slice(0, 20);

let storeOverride = null;
export function useStore(s) { storeOverride = s; }
async function getMapStore() {
  if (storeOverride) return storeOverride;
  const { getStore } = await import('@netlify/blobs');
  return getStore({ name: STORE, consistency: 'strong' });
}

/** Works the place list out of the single reports. Only new or changed reports are read again. */
async function buildList(store, slug) {
  const prefix = `r/${slug}/`; const { blobs } = await store.list({ prefix });
  const idxKey = `idx/${slug}`; let idx = null; try { idx = await store.get(idxKey, { type: 'json' }); } catch (e) { idx = null; }
  const old = (idx && idx.entries) || {}; const entries = {}; const todo = []; let changed = !idx || Object.keys(old).length !== blobs.length;
  for (const b of blobs) { const e = old[b.key]; if (e && e.etag === b.etag) entries[b.key] = e; else { todo.push(b); changed = true; } }
  for (let i = 0; i < todo.length; i += 20) {
    await Promise.all(todo.slice(i, i + 20).map(async b => { try { const rep = await store.get(b.key, { type: 'json' }); if (rep) entries[b.key] = { etag: b.etag, rep }; } catch (e) { /* skip a broken record */ } }));
  }
  if (changed) { try { await store.set(idxKey, JSON.stringify({ entries })); } catch (e) { /* the cache is only a shortcut */ } }
  const places = new Map();
  for (const [k, e] of Object.entries(entries)) {
    const key = k.slice(prefix.length).split('/')[0]; const r = e.rep; if (!r) continue;
    let p = places.get(key); if (!p) { p = { key, name: r.name, area: r.area, lat: r.lat, lon: r.lon, n: 0, pod: [0, 0], entrance: [0, 0], lift: [0, 0], toilet: [0, 0], where: {}, updated: '' }; places.set(key, p); }
    p.n++; for (const f of ['pod', 'entrance', 'lift', 'toilet']) { if (r[f] === 'yes') p[f][0]++; else if (r[f] === 'no') p[f][1]++; }
    if (r.where) p.where[r.where] = (p.where[r.where] || 0) + 1;
    if (r.ts > p.updated) { p.updated = r.ts; p.name = r.name; p.area = r.area; p.lat = r.lat; p.lon = r.lon; }
  }
  return [...places.values()].map(p => ({ ...p, where: Object.entries(p.where).sort((a, b) => b[1] - a[1]).map(x => x[0])[0] || '', updated: p.updated.slice(0, 10) })).sort((a, b) => b.n - a.n || (a.name < b.name ? -1 : 1)).slice(0, 600);
}

export default async (req) => {
  const c = cors(req);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
  const allowed = allowedList(); const origin = req.headers.get('origin');
  if (allowed.length && origin && !allowed.includes(origin)) return json(403, { ok: false, error: 'Origin not allowed' }, c);
  const code = env('AGENT_ACCESS_CODE');
  if (code && (req.headers.get('x-access-code') || '') !== code) return json(401, { ok: false, error: 'Access code required or wrong. Enter it in Family → AI agent.' }, c);
  if (req.method !== 'GET' && req.method !== 'POST') return json(405, { ok: false, error: 'Use GET or POST' }, c);
  if (limited(req, req.method, req.method === 'POST' ? 30 : 120)) return json(429, { ok: false, error: 'Too many requests. Please wait a few minutes.' }, c);

  const url = new URL(req.url);
  let store;
  try { store = await getMapStore(); } catch (e) { console.error('blobs unavailable', e); return json(503, { ok: false, error: 'The shared map is not available.' }, c); }

  try {
    if (req.method === 'GET') {
      const em = url.searchParams.get('em') || '';
      if (!em) return json(200, { ok: true, service: 'himma-map' }, c);
      const slug = EMIRATES[em]; if (!slug) return json(400, { ok: false, error: 'Unknown emirate' }, c);
      return json(200, { ok: true, emirate: em, places: await buildList(store, slug) }, c);
    }

    let body;
    try { const raw = await req.text(); if (raw.length > 2000) return json(413, { ok: false, error: 'Request too large' }, c); body = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'Invalid JSON body' }, c); }
    const slug = EMIRATES[String(body.em || '')]; const key = String(body.key || ''); const device = String(body.device || '');
    if (!slug) return json(400, { ok: false, error: 'Unknown emirate' }, c);
    if (!KEY.test(key) || !DEVICE.test(device)) return json(400, { ok: false, error: 'Bad place or phone id' }, c);
    const blobKey = `r/${slug}/${key}/${hashDevice(device)}`;
    if (body.remove === true) { await store.delete(blobKey); return json(200, { ok: true, removed: true }, c); }

    const name = cleanText(body.name, 60); const area = cleanText(body.area, 60); const lat = Number(body.lat), lon = Number(body.lon);
    if ((name.match(/\p{L}/gu) || []).length < 2) return json(400, { ok: false, error: 'Please give the place a name.' }, c);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < BOX.latMin || lat > BOX.latMax || lon < BOX.lonMin || lon > BOX.lonMax) return json(400, { ok: false, error: 'The place must be in the UAE.' }, c);
    const ans = {}; for (const f of ['pod', 'entrance', 'lift', 'toilet']) { const v = String(body[f] || 'unknown'); if (!TRI.has(v)) return json(400, { ok: false, error: 'Bad answer' }, c); ans[f] = v; }
    if (Object.values(ans).every(v => v === 'unknown')) return json(400, { ok: false, error: 'Answer at least one question.' }, c);
    const where = String(body.where || ''); if (!WHERE.has(where)) return json(400, { ok: false, error: 'Bad answer' }, c);
    const mine = await store.getMetadata(blobKey);
    if (mine === null) { const { blobs } = await store.list({ prefix: `r/${slug}/` }); if (blobs.length >= MAX_REPORTS) return json(507, { ok: false, error: 'The map is full for now.' }, c); }
    const rep = { name, area, lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5, ...ans, where: ans.pod === 'yes' ? where : '', ts: new Date().toISOString() };
    await store.set(blobKey, JSON.stringify(rep));
    return json(200, { ok: true }, c);
  } catch (e) {
    console.error('map store error', e);
    return json(502, { ok: false, error: 'The shared map is not available right now.' }, c);
  }
};

export const config = { path: '/api/map' };
