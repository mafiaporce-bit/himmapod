// Himmapod — HimmaPOD codes: who is asking (a guest or a phone with a code), and how many tasks a day.
// No accounts, no e-mail, no password. The server decides, never the phone.
//
//   guest   10 tasks a day for each phone, and at most 60 a day for one connection (a phone id can be made up)
//   code    50 tasks a day, shared by all phones of that code, on at most 3 phones
//   old     an older app that sends no x-himma-device: the limits it always had (per connection)
//   off     no OWNER_KEY and no PARKING_ADMIN_KEY, or no OWNER_WHATSAPP on the server, so nobody can make a code: everything as before codes
//
// Settings: OWNER_KEY (or PARKING_ADMIN_KEY), OWNER_WHATSAPP, GUEST_TASKS_PER_DAY, CODE_TASKS_PER_DAY, CODE_PHONES, GUEST_TASKS_PER_IP,
//           CODES_OFF=1 switches the codes off although a key is set.
//
// Store "himmapod-codes": c/<code> = { who, at, stopped, p: [hashes of its phones] } · t/<day>/d/<phone hash>, t/<day>/i/<connection hash>
// and t/<day>/c/<code hash> = { n: tasks, j: { job: calls }, k: { check-in: calls } } · w/<hash> = wrong tries · swept = the last day that
// old counters were deleted. Only numbers: never what people wrote, never a phone id or an address that can be read back.
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import { env, json, num, hashText, clientIp } from './guard.mjs';

const DEVICE = /^[a-z0-9]{8,40}$/, JOB = /^[a-z0-9_-]{4,60}$/i, HOUR = 3600_000, TRIES = 5;
export const JOB_CALLS = 14, CHECKINS = 2;
/** friendly words, easy to say and to write, that do not sound like another word */
const WORDS = ['STAR', 'MOON', 'KITE', 'PALM', 'LAMP', 'BOAT', 'BIRD', 'LION', 'DOVE', 'LEAF', 'SHIP', 'FISH', 'DUCK', 'MINT', 'GOLD', 'DRUM', 'FROG', 'CAMEL'];
export const limits = () => ({ guest: num('GUEST_TASKS_PER_DAY', 10), code: num('CODE_TASKS_PER_DAY', 50), phones: num('CODE_PHONES', 3) });

let storeOverride = null, clock = () => Date.now();
export function useCodeStore(s) { storeOverride = s; } export function useClock(f) { clock = f; }
export async function codeStore() { if (storeOverride) return storeOverride; const { getStore } = await import('@netlify/blobs'); return (storeOverride = getStore({ name: 'himmapod-codes', consistency: 'strong' })); }
/** the day in the UAE: "tomorrow" begins at midnight there */
const today = () => new Date(clock() + 4 * HOUR).toISOString().slice(0, 10);
const pause = (ms) => new Promise(f => setTimeout(f, ms));

/** Changes one record safely when two requests come at the same moment. fn gets the record (or null) and returns the new one; undefined = leave it. */
export async function change(store, key, fn) {
  for (let i = 0; i < 8; i++) {
    const had = await store.getWithMetadata(key, { type: 'json' }), out = fn(had ? had.data : null); if (out === undefined) return;
    const r = await store.set(key, JSON.stringify(out), had ? { onlyIfMatch: had.etag } : { onlyIfNew: true }); if (!r || r.modified !== false) return out;
    await pause(15 + Math.random() * 50 * (i + 1));
  }
  throw Object.assign(new Error('busy'), { busy: true });
}

/* ---------- the owner ---------- */
const sha = (s) => createHash('sha256').update(String(s)).digest();
const ownerKey = () => env('OWNER_KEY') || env('PARKING_ADMIN_KEY');
const askNumber = () => /^\d{8,15}$/.test(env('OWNER_WHATSAPP').replace(/\D/g, ''));   // without a number nobody could ask for a code, so codes wait for it
export const codesOn = () => ownerKey().length >= 16 && askNumber() && !/^(?:1|true|yes|on)$/i.test(env('CODES_OFF'));
const wrong = new Map();
/** null when the key is right, else the answer to send. 40 wrong keys in 10 minutes: then not even the right one is looked at for a while. */
export function ownerGate(req, c) {
  if (!codesOn()) return json(503, { ok: false, why: 'off', error: 'This is not switched on. Set OWNER_KEY (16 letters or more) and OWNER_WHATSAPP in Netlify first.' }, c);
  const ip = clientIp(req), before = (wrong.get(ip) || []).filter(t => Date.now() - t < 600_000); if (before.length >= 40) return json(429, { ok: false, why: 'wait', error: 'Too many tries. Please wait a few minutes.' }, c);
  if (timingSafeEqual(sha(req.headers.get('x-owner-key') || ''), sha(ownerKey()))) return null;
  if (wrong.size > 5000) wrong.clear(); wrong.set(ip, [...before, Date.now()]); return json(401, { ok: false, why: 'key', error: 'Wrong key.' }, c);
}

/* ---------- who is asking ---------- */
const devHash = (d) => hashText(d, 'himmapod.codes.device').slice(0, 20), ipHash = (req) => hashText(clientIp(req), 'himmapod.codes.ip').slice(0, 20), codeHash = (code) => hashText(code, 'himmapod.codes.code').slice(0, 20);
/** "star 48213", "STAR-٤٨٢١٣" → "STAR-48213", or '' */
export function readCode(s) {
  const x = String(s || '').slice(0, 40).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) & 15)).toUpperCase().replace(/[^A-Z0-9]/g, ''), m = /^([A-Z]{3,6})(\d{5})$/.exec(x); return m ? `${m[1]}-${m[2]}` : '';
}
/** { kind: off | old | guest | code, dev, code, state }. state: '' no code, ok, stopped, unknown (never made, or this phone did not enter it) */
export async function who(req) {
  if (!codesOn()) return { kind: 'off', state: '' };
  const device = req.headers.get('x-himma-device') || ''; if (!DEVICE.test(device)) return { kind: 'old', state: '' };
  const me = { kind: 'guest', dev: devHash(device), state: '' }, code = readCode(req.headers.get('x-himma-code')); if (!code) return me;
  try {
    const rec = await (await codeStore()).get('c/' + code, { type: 'json' });
    if (!rec || !rec.p.includes(me.dev)) me.state = 'unknown'; else if (rec.stopped) me.state = 'stopped'; else Object.assign(me, { kind: 'code', code, state: 'ok' });
  } catch (e) { console.warn('codes: store unavailable', e && e.name); Object.assign(me, { kind: 'code', code, state: 'ok' }); }   // our fault, not theirs
  return me;
}
/** For sharing with families: null = go on, else "you need a code". Older apps, and a server without codes, go on as before. */
export async function needCode(req, c) {
  const me = await who(req); return me.kind === 'guest' ? json(403, { ok: false, need: 'code', why: 'code', code: me.state, error: 'To share with families you need a HimmaPOD code.' }, c) : null;
}

/* ---------- counting ---------- */
const recKey = (me, day = today()) => me.kind === 'code' ? `t/${day}/c/${codeHash(me.code)}` : `t/${day}/d/${me.dev}`;
/** once a day the counters of other days, and old wrong tries, are deleted */
async function sweep(store) {
  const day = today(); if (await store.get('swept', { type: 'json' }) === day) return; await store.set('swept', JSON.stringify(day));
  const { blobs } = await store.list({ prefix: 't/' }), old = blobs.filter(b => !b.key.startsWith(`t/${day}/`)).map(b => b.key), { blobs: tries } = await store.list({ prefix: 'w/' });
  for (const b of tries.slice(0, 300)) { const r = await store.get(b.key, { type: 'json' }); if (!r || clock() - r.at > HOUR) old.push(b.key); }
  for (let i = 0; i < Math.min(old.length, 1000); i += 25) await Promise.all(old.slice(i, i + 25).map(k => store.delete(k)));
}
/** adds one task (or one more call of a job) to a record: new, again, full or long */
async function add(store, key, list, job, max) {
  let first = false, how; await change(store, key, r => {
    first = !r; r = r || { n: 0 }; const l = (r[list] = r[list] || {}), n = list === 'k' ? Object.keys(l).length : r.n;
    if (job && l[job]) { if (l[job] >= JOB_CALLS) { how = 'long'; return; } l[job]++; how = 'again'; return r; }
    if (n >= max) { how = 'full'; return; } if (list !== 'k') r.n++; if (job) l[job] = 1; how = 'new'; return r;
  }); if (first) await sweep(store).catch(e => console.warn('codes: sweep', e && e.name)); return how;
}
const take = (store, key, job) => change(store, key, r => { if (!r || !r.n) return; r.n--; if (job && r.j) delete r.j[job]; return r; });
/** Counts one task for a guest or a code. { over } = the answer to send when it is too much; { undo } = give the task back when the AI did not answer.
    A job is one task, however many steps it has. The daily check-in of the app is nobody's task, but at most 2 a day for each phone. */
export async function countTask(req, me, { task, mode, job }, c) {
  const L = limits(), check = task === 'mission' && mode === 'checkin', id = task === 'mission' ? (JOB.test(String(job || '')) ? hashText(String(job), 'job').slice(0, 12) : check ? 'none' : '') : '';
  const long = () => ({ over: json(429, { ok: false, error: 'This job has too many steps. Please start a new one.' }, c) });
  const over = (limit, more = {}) => ({ over: json(429, { ok: false, limit, max: L[limit], error: limit === 'code' ? `That is all for today. This code used its ${L.code} tasks. Tomorrow there are ${L.code} new ones.` : `That is all for today. You used your ${L.guest} tasks. Tomorrow you get ${L.guest} new ones.`, ...more }, c) });
  try {
    const store = await codeStore(), ip = `t/${today()}/i/${ipHash(req)}`, perIp = num('GUEST_TASKS_PER_IP', 60);
    if (check) {
      const how = await add(store, recKey({ kind: 'guest', dev: me.dev }), 'k', id, CHECKINS); if (how === 'long') return long();
      if (how === 'full' || how === 'new' && await add(store, ip, 'k', hashText(me.dev + id, 'k').slice(0, 12), perIp) === 'full') return { over: json(429, { ok: false, error: 'The daily check was done already.' }, c) };
      return {};
    }
    const key = recKey(me), how = await add(store, key, 'j', id, L[me.kind]); if (how === 'long') return long(); if (how === 'full') return over(me.kind);
    if (how === 'new' && me.kind === 'guest' && await add(store, ip, 'j', '', perIp) === 'full') { await take(store, key, id); return over('guest', { shared: true, error: 'That is all for today. Many people used Himma on this internet connection.' }); }
    return how === 'new' ? { undo: () => take(store, key, id).catch(() => { }) } : {};
  } catch (e) {
    if (e && e.busy) return { over: json(429, { ok: false, error: 'Too many requests at once. Please try again in a moment.' }, c) };
    console.warn('codes: counter unavailable', e && e.name); return {};   // nobody is locked out because of our storage
  }
}
export async function usedToday(me) { const r = await (await codeStore()).get(recKey(me), { type: 'json' }); return r ? r.n : 0; }

/* ---------- a phone enters or leaves a code ---------- */
/** { ok, code } or { why: unknown | stopped | phones | wait }. At most 5 wrong tries for a phone and for a connection, then an hour of waiting. */
export async function enterCode(req, text) {
  const device = req.headers.get('x-himma-device') || ''; if (!DEVICE.test(device)) return { why: 'device' };
  const store = await codeStore(), dev = devHash(device), code = readCode(text), keys = ['w/d' + dev, 'w/i' + ipHash(req)]; let wait = false;
  // the try is counted first and given back when the code is right, so many tries at the same moment do not help
  for (const k of keys) await change(store, k, r => { if (!r || clock() - r.at > HOUR) return { n: 1, at: clock() }; if (r.n >= TRIES) { wait = true; return; } return { n: r.n + 1, at: clock() }; });
  if (wait) return { why: 'wait' }; let why = 'unknown';
  if (code) await change(store, 'c/' + code, r => {
    if (!r) return; if (r.stopped) { why = 'stopped'; return; } if (r.p.includes(dev)) { why = ''; return; }
    if (r.p.length >= limits().phones) { why = 'phones'; return; } why = ''; return { ...r, p: [...r.p, dev] };
  });
  if (why) return { why }; for (const k of keys) await change(store, k, r => r && r.n ? { ...r, n: r.n - 1 } : undefined); return { ok: true, code, dev };
}
export async function leaveCode(req) {
  const device = req.headers.get('x-himma-device') || '', code = readCode(req.headers.get('x-himma-code')); if (!DEVICE.test(device) || !code) return; const dev = devHash(device);
  await change(await codeStore(), 'c/' + code, r => r && r.p.includes(dev) ? { ...r, p: r.p.filter(x => x !== dev) } : undefined);
}

/* ---------- the owner's list ---------- */
export async function listCodes() {
  const store = await codeStore(), { blobs } = await store.list({ prefix: 'c/' }), out = [];
  for (let i = 0; i < blobs.length; i += 20) out.push(...await Promise.all(blobs.slice(i, i + 20).map(async b => { const code = b.key.slice(2), r = await store.get(b.key, { type: 'json' }); return r && { code, who: r.who, at: r.at, stopped: !!r.stopped, phones: r.p.length, today: await usedToday({ kind: 'code', code }) }; })));
  return out.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1));
}
export async function makeCode(who) {
  const store = await codeStore(), { blobs } = await store.list({ prefix: 'c/' }); if (blobs.length >= 1000) return '';
  for (let i = 0; i < 20; i++) { const code = `${WORDS[randomInt(WORDS.length)]}-${randomInt(10000, 100000)}`, r = await store.set('c/' + code, JSON.stringify({ who, at: new Date(clock()).toISOString(), stopped: false, p: [] }), { onlyIfNew: true }); if (!r || r.modified !== false) return code; }
  return '';
}
export async function stopCode(text, stopped) { const code = readCode(text); return !!code && !!await change(await codeStore(), 'c/' + code, r => r ? { ...r, stopped } : undefined); }
