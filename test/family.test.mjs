// Checks the family-sharing function with a pretend store: create, read, quick "no change" check,
// write token (needed to change or delete), conflicts, bad input, size and room limits, gate, rate limit.
import assert from 'node:assert/strict';
import { useLimitStore } from '../netlify/lib/guard.mjs';
import { fakeStore } from './fake_store.mjs';
import handler, { useStore } from '../netlify/functions/family.mjs';
useLimitStore(fakeStore());
const store = fakeStore(); useStore(store);
const ROOM = 'a'.repeat(64), TOK = 'b'.repeat(64), BAD = 'c'.repeat(64); const U = 'https://x.test/api/family';
let ipN = 0;
const call = async (method, url, body, headers = {}, token = TOK) => { const r = await handler(new Request(url, { method, headers: { 'content-type': 'application/json', 'sec-fetch-site': 'same-origin', 'x-nf-client-connection-ip': '10.0.0.' + (++ipN % 200), ...(token ? { 'x-family-token': token } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined })); let j = null; try { j = await r.json(); } catch (e) { } return { s: r.status, j, h: r.headers }; };
let n = 0; const ok = (name) => console.log(`  ok ${++n} ${name}`);

let r = await call('GET', U); assert.equal(r.j.service, 'himma-family'); ok('health');
r = await call('GET', `${U}?room=${ROOM}`); assert.equal(r.s, 404); assert.equal(r.j.error, 'not_found'); ok('unknown family is 404');
r = await call('GET', `${U}?room=../../etc`); assert.equal(r.s, 400); ok('bad room id refused');
r = await call('POST', U, { room: ROOM, base: 3, data: 'QUJD' }); assert.equal(r.s, 404); ok('cannot update a family that does not exist');
r = await call('POST', U, { room: ROOM, base: null, data: 'QUJD' }, {}, ''); assert.equal(r.s, 403); ok('no write token, no create');
r = await call('POST', U, { room: ROOM, base: null, data: 'QUJD' }); assert.equal(r.s, 200); assert.equal(r.j.rev, 1); ok('create');
assert.ok(!store._m.get(ROOM).value.includes(TOK), 'the token itself is never stored'); ok('only a hash of the token is stored');
r = await call('POST', U, { room: ROOM, base: null, data: 'WFla' }); assert.equal(r.s, 409); assert.equal(r.j.rev, 1); assert.equal(r.j.data, 'QUJD'); ok('second create gets the existing copy (conflict)');
r = await call('GET', `${U}?room=${ROOM}`, null, {}, ''); assert.equal(r.j.rev, 1); assert.equal(r.j.data, 'QUJD'); assert.equal(r.j.th, undefined); assert.equal(r.h.get('cache-control'), 'no-store'); ok('read (locked data only, never the token hash)');
r = await call('GET', `${U}?room=${ROOM}&rev=1`); assert.equal(r.j.same, true); assert.equal(r.j.data, undefined); ok('quick check: nothing new');
r = await call('POST', U, { room: ROOM, base: 1, data: 'SlVOSw==' }, {}, BAD); assert.equal(r.s, 403); assert.equal(r.j.error, 'bad_token'); ok('wrong token cannot overwrite');
r = await call('POST', U, { room: ROOM, base: 1, data: 'REVG' }); assert.equal(r.j.rev, 2); ok('update with the right token');
r = await call('GET', `${U}?room=${ROOM}&rev=1`); assert.equal(r.j.rev, 2); assert.equal(r.j.data, 'REVG'); ok('quick check returns the new copy');
r = await call('POST', U, { room: ROOM, base: 1, data: 'T0xE' }); assert.equal(r.s, 409); assert.equal(r.j.rev, 2); assert.equal(r.j.data, 'REVG'); ok('stale save is refused and returns the newer copy');
const realGet = store.getWithMetadata.bind(store); store.getWithMetadata = async (k, o) => { const cur = await realGet(k, o); const d = JSON.parse(store._m.get(k).value); await store.set(k, JSON.stringify({ ...d, rev: 3, data: 'UkFDRQ==' }), { metadata: { rev: 3 } }); return cur; };
r = await call('POST', U, { room: ROOM, base: 2, data: 'TUlORQ==' }); store.getWithMetadata = realGet; assert.equal(r.s, 409); assert.equal(r.j.rev, 3); assert.equal(r.j.data, 'UkFDRQ==');
assert.ok(!store._m.get(ROOM).value.includes('TUlORQ==')); ok('a race between two phones never overwrites: the loser gets a conflict');
for (const bad of [{ room: ROOM, base: 3, data: '<script>' }, { room: ROOM, base: 3, data: '' }, { room: 'zz', base: 3, data: 'QUJD' }, { room: ROOM, base: -1, data: 'QUJD' }, { room: ROOM, base: 'x', data: 'QUJD' }]) { r = await call('POST', U, bad); assert.equal(r.s, 400, JSON.stringify(bad)); } ok('bad input refused');
r = await call('POST', U, { room: ROOM, base: 3, data: 'A'.repeat(2_000_001) }); assert.equal(r.s, 413); ok('too large refused');
r = await handler(new Request(U, { method: 'POST', headers: { 'sec-fetch-site': 'same-origin', 'x-family-token': TOK }, body: '{nope' })); assert.equal(r.status, 400); ok('broken JSON refused');
r = await call('PUT', U, {}); assert.equal(r.s, 405); ok('other methods refused');
r = await call('DELETE', `${U}?room=${ROOM}`, null, {}, ''); assert.equal(r.s, 403); r = await call('DELETE', `${U}?room=${ROOM}`, null, {}, BAD); assert.equal(r.s, 403); assert.ok(store._m.has(ROOM)); ok('nobody can delete without the token');
r = await call('DELETE', `${U}?room=${ROOM}`); assert.equal(r.s, 200); r = await call('GET', `${U}?room=${ROOM}`); assert.equal(r.s, 404); r = await call('GET', `${U}?room=${ROOM}&rev=3`); assert.equal(r.s, 404); ok('delete with the token removes the family copy');
// a copy made before tokens existed takes the first token it sees, then needs it
const OLD = 'd'.repeat(64); await store.set(OLD, JSON.stringify({ rev: 1, data: 'QUJD', updated: 'x' }), { metadata: { rev: 1 } });
r = await call('POST', U, { room: OLD, base: 1, data: 'REVG' }); assert.equal(r.s, 200); r = await call('POST', U, { room: OLD, base: 2, data: 'REVG' }, {}, BAD); assert.equal(r.s, 403); ok('older copies are protected from their next save');
// room limit
process.env.FAMILY_MAX_ROOMS = String(store._m.size); r = await call('POST', U, { room: 'e'.repeat(64), base: null, data: 'QUJD' }); assert.equal(r.s, 507); delete process.env.FAMILY_MAX_ROOMS; ok('total rooms are capped');
// many new rooms from one connection
let last; for (let i = 0; i < 12; i++) last = await call('POST', U, { room: (i.toString(16).padStart(2, '0')).repeat(32), base: null, data: 'QUJD' }, { 'x-nf-client-connection-ip': '6.6.6.6' }); assert.equal(last.s, 429); ok('new rooms per connection are limited');
// gate
r = await handler(new Request(U, { method: 'POST', headers: { 'x-family-token': TOK }, body: JSON.stringify({ room: 'f'.repeat(64), base: null, data: 'QUJD' }) })); assert.equal(r.status, 403); r = await handler(new Request(U)); assert.equal(r.status, 200); ok('plain scripts cannot write without an access code; reading stays open (older iPhones send no headers)');
process.env.ALLOWED_ORIGIN = 'https://himmapod.netlify.app, https://appassets.androidplatform.net';
r = await call('GET', U, null, { origin: 'https://evil.example' }); assert.equal(r.s, 403); r = await call('GET', U, null, { origin: 'https://appassets.androidplatform.net' }); assert.equal(r.s, 200); assert.equal(r.h.get('access-control-allow-origin'), 'https://appassets.androidplatform.net'); ok('origin rules');
delete process.env.ALLOWED_ORIGIN;
process.env.AGENT_ACCESS_CODE = 'sesame'; r = await call('GET', U); assert.equal(r.s, 401); r = await call('GET', U, null, { 'x-access-code': 'sesame' }); assert.equal(r.s, 200); delete process.env.AGENT_ACCESS_CODE; ok('access code rule');
r = await handler(new Request(U, { method: 'OPTIONS' })); assert.equal(r.status, 204); assert.ok(r.headers.get('access-control-allow-methods').includes('DELETE')); assert.ok(r.headers.get('access-control-allow-headers').includes('x-family-token')); ok('preflight');
for (let i = 0; i < 245; i++) last = await call('GET', U, null, { 'x-nf-client-connection-ip': '9.9.9.9' }); assert.equal(last.s, 429); ok('rate limit');
const OLD2 = '9'.repeat(64); await store.set(OLD2, JSON.stringify({ rev: 1, data: 'QUJD', updated: 'x' }), { metadata: { rev: 1 } });
r = await call('DELETE', `${U}?room=${OLD2}`); assert.equal(r.s, 200); assert.ok(!store._m.has(OLD2)); ok('an old copy without a token can still be deleted by a phone with the code');
let nn; for (let i = 0; i < 6; i++) nn = await call('POST', U, { room: ('7' + i).repeat(32), base: null, data: 'QUJD' }, { 'x-nf-client-connection-ip': '3.3.3.3' }); assert.equal(nn.s, 429); ok('new families per connection per day are limited (kept across server copies)');
console.log(`\nAll ${n} family-sharing checks passed.`);
