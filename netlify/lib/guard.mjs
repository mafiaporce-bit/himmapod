// Himmapod — the shared gate for the three server functions (agent, family, map).
//
// Who may call:
//   • If AGENT_ACCESS_CODE is set (recommended), every request must send the same code (x-access-code).
//   • Without a code, only Himmapod's own pages may call: a browser request from an allowed origin
//     (ALLOWED_ORIGIN, or by default this site and the Android app) or a same-origin request.
//     Plain scripts that send neither are refused. Note: a script can fake these headers, so the
//     access code is the real protection — the README says to set it.
//
// How much (kept in Netlify Blobs, so it holds across all running copies of the function, best effort):
//   • per IP per day and in total per day, for each function (limits can be changed with env vars).
import { createHash } from 'node:crypto';

export const ANDROID_ORIGIN = 'https://appassets.androidplatform.net';

export function env(name) {
  try { if (typeof Netlify !== 'undefined' && Netlify.env) { const v = Netlify.env.get(name); if (v) return v; } } catch (e) { }
  return (globalThis.process && process.env && process.env[name]) || '';
}
const clean = (u) => String(u || '').trim().replace(/\/+$/, '');
export function allowedOrigins(req) {
  const set = env('ALLOWED_ORIGIN').split(',').map(clean).filter(Boolean);
  if (set.length) return set;
  // default: this site (all its Netlify addresses) and the Android app
  let own = ''; try { own = new URL(req.url).origin; } catch (e) { }
  return [own, env('URL'), env('DEPLOY_PRIME_URL'), env('DEPLOY_URL'), ANDROID_ORIGIN].map(clean).filter(Boolean);
}
export const json = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });

export function cors(req, methods) {
  const list = allowedOrigins(req); const origin = clean(req.headers.get('origin'));
  return { 'access-control-allow-origin': list.includes(origin) ? origin : list[0] || 'null', 'access-control-allow-methods': methods, 'access-control-allow-headers': 'content-type, x-access-code, x-family-token, x-himma-device, x-himma-code, x-owner-key', 'access-control-max-age': '86400', 'vary': 'origin' };
}

/** Returns a Response to send back when the request is not allowed, or null when it may go on. */
export function gate(req, c) {
  const code = env('AGENT_ACCESS_CODE');
  const origin = clean(req.headers.get('origin'));
  if (origin && !allowedOrigins(req).includes(origin)) return json(403, { ok: false, error: 'Origin not allowed' }, c);
  if (code) return (req.headers.get('x-access-code') || '') === code ? null : json(401, { ok: false, error: 'Access code required or wrong. Enter it in Family → AI agent.' }, c);
  if (origin) return null;                                                     // a browser on an allowed page
  if (req.method === 'GET') return null;                                      // reading is harmless (health, locked family copy, public map); older iPhones send no headers on it
  if ((req.headers.get('sec-fetch-site') || '') === 'same-origin') return null; // a same-site browser request
  return json(403, { ok: false, error: 'Only the Himmapod app can use this. (Owner: set AGENT_ACCESS_CODE.)' }, c);
}

export const clientIp = (req) => req.headers.get('x-nf-client-connection-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
export const hashText = (s, salt = 'himmapod') => createHash('sha256').update(salt + ':' + s).digest('hex');

/* quick limit inside one running copy (first line of defence, costs nothing) */
const hits = new Map();
export function burst(req, bucket, max, windowMs = 600_000) {
  const k = bucket + '|' + clientIp(req); const now = Date.now(); const list = (hits.get(k) || []).filter(t => now - t < windowMs); list.push(now); hits.set(k, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

/* daily limits kept in Netlify Blobs (best effort: two calls at the very same moment may both count as one) */
let limitStore = null;
export function useLimitStore(s) { limitStore = s; }
async function getLimitStore() {
  if (limitStore) return limitStore;
  const { getStore } = await import('@netlify/blobs');
  return (limitStore = getStore({ name: 'himmapod-limits', consistency: 'strong' }));
}
async function bump(store, key) { const cur = (await store.get(key, { type: 'json' })) || { n: 0 }; const n = (cur.n || 0) + 1; await store.set(key, JSON.stringify({ n })); return n; }
/** e.g. daily(req, 'ai', 150, 3000); perIp 0 = count only the total. Returns a Response when over the limit, else null. Never blocks if storage fails. */
export async function daily(req, name, perIp, total, c) {
  try {
    const store = await getLimitStore(); const day = new Date().toISOString().slice(0, 10); const ip = hashText(clientIp(req), 'limit-' + day).slice(0, 24);
    if (perIp && await bump(store, `${name}/${day}/ip/${ip}`) > perIp) return json(429, { ok: false, error: 'Daily limit reached for this connection. Please try again tomorrow.' }, c);
    if (!total) return null;   // no total cap unless the owner sets one (a total cap lets a few people switch a feature off for everyone)
    const all = await bump(store, `${name}/${day}/all`);
    if (all === 1) { try { const { blobs } = await store.list({ prefix: `${name}/` }); await Promise.all(blobs.filter(b => !b.key.startsWith(`${name}/${day}/`)).slice(0, 500).map(b => store.delete(b.key))); } catch (e) { } }   // first call of the day: clear old days
    if (all > total) return json(429, { ok: false, error: 'Himmapod is very busy today. Please try again tomorrow.' }, c);
  } catch (e) { console.warn('limit store unavailable', e && e.message); }
  return null;
}
export const num = (name, dflt) => { const v = parseInt(env(name), 10); return Number.isFinite(v) && v > 0 ? v : dflt; };
/** Counts an amount (e.g. letters spoken) for today. false when it would go over the limit. Unlike daily(), it says no when the counter cannot be read, because it protects a paid plan. */
export async function spend(name, amount, max) {
  try { const store = await getLimitStore(); const key = `${name}/${new Date().toISOString().slice(0, 10)}`; const cur = (await store.get(key, { type: 'json' })) || { n: 0 }; const n = (cur.n || 0) + amount; if (n > max) return false; await store.set(key, JSON.stringify({ n })); return true; }
  catch (e) { console.warn('limit store unavailable', e && e.message); return false; }
}
