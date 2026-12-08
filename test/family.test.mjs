// Checks the family-sharing function with a pretend store: create, read, quick "no change" check,
// save-conflict handling, bad input, size limit, delete, origin and access-code rules.
import assert from 'node:assert/strict';
import handler, { useStore } from '../netlify/functions/family.mjs';
import { fakeStore } from './fake_store.mjs';
const store = fakeStore(); useStore(store);
const ROOM = 'a'.repeat(64); const U = 'https://x.test/api/family';
const call = async (method, url, body, headers = {}) => { const r = await handler(new Request(url, { method, headers: { 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined })); let j = null; try { j = await r.json(); } catch (e) { } return { s: r.status, j, h: r.headers }; };
let n = 0; const ok = (name) => console.log(`  ok ${++n} ${name}`);

let r = await call('GET', U); assert.equal(r.j.service, 'himma-family'); ok('health');
r = await call('GET', `${U}?room=${ROOM}`); assert.equal(r.s, 404); assert.equal(r.j.error, 'not_found'); ok('unknown family is 404');
r = await call('GET', `${U}?room=../../etc`); assert.equal(r.s, 400); ok('bad room id refused');
r = await call('POST', U, { room: ROOM, base: 3, data: 'QUJD' }); assert.equal(r.s, 404); ok('cannot update a family that does not exist');
r = await call('POST', U, { room: ROOM, base: null, data: 'QUJD' }); assert.equal(r.s, 200); assert.equal(r.j.rev, 1); ok('create');
r = await call('POST', U, { room: ROOM, base: null, data: 'WFla' }); assert.equal(r.s, 409); assert.equal(r.j.rev, 1); assert.equal(r.j.data, 'QUJD'); ok('second create gets the existing copy (conflict)');
r = await call('GET', `${U}?room=${ROOM}`); assert.equal(r.j.rev, 1); assert.equal(r.j.data, 'QUJD'); assert.ok(r.j.updated); assert.equal(r.h.get('cache-control'), 'no-store'); ok('read');
r = await call('GET', `${U}?room=${ROOM}&rev=1`); assert.equal(r.j.same, true); assert.equal(r.j.data, undefined); ok('quick check: nothing new');
r = await call('POST', U, { room: ROOM, base: 1, data: 'REVG' }); assert.equal(r.j.rev, 2); ok('update');
r = await call('GET', `${U}?room=${ROOM}&rev=1`); assert.equal(r.j.rev, 2); assert.equal(r.j.data, 'REVG'); ok('quick check returns the new copy');
r = await call('POST', U, { room: ROOM, base: 1, data: 'T0xE' }); assert.equal(r.s, 409); assert.equal(r.j.conflict, true); assert.equal(r.j.rev, 2); assert.equal(r.j.data, 'REVG'); ok('stale save is refused and returns the newer copy');
// someone else saves between our read and our write
const realGet = store.getWithMetadata.bind(store); store.getWithMetadata = async (k, o) => { const cur = await realGet(k, o); await store.set(k, JSON.stringify({ rev: 3, data: 'UkFDRQ==', updated: 'x' }), { metadata: { rev: 3 } }); return cur; };
r = await call('POST', U, { room: ROOM, base: 2, data: 'TUlORQ==' }); store.getWithMetadata = realGet; assert.equal(r.s, 409); assert.equal(r.j.rev, 3); assert.equal(r.j.data, 'UkFDRQ=='); ok('a race between two phones never overwrites: the loser gets a conflict');
for (const bad of [{ room: ROOM, base: 3, data: '<script>' }, { room: ROOM, base: 3, data: '' }, { room: 'zz', base: 3, data: 'QUJD' }, { room: ROOM, base: -1, data: 'QUJD' }, { room: ROOM, base: 'x', data: 'QUJD' }]) { r = await call('POST', U, bad); assert.equal(r.s, 400, JSON.stringify(bad)); } ok('bad input refused');
r = await call('POST', U, { room: ROOM, base: 3, data: 'A'.repeat(2_000_001) }); assert.equal(r.s, 413); ok('too large refused');
r = await handler(new Request(U, { method: 'POST', body: '{nope' })); assert.equal(r.status, 400); ok('broken JSON refused');
r = await call('PUT', U, {}); assert.equal(r.s, 405); ok('other methods refused');
assert.deepEqual([...store._m.keys()], [ROOM]); assert.ok(!JSON.stringify([...store._m.values()]).includes('TUlORQ==')); ok('only one record per family; the losing save was not stored');
r = await call('DELETE', `${U}?room=${ROOM}`); assert.equal(r.s, 200); r = await call('GET', `${U}?room=${ROOM}`); assert.equal(r.s, 404); r = await call('GET', `${U}?room=${ROOM}&rev=3`); assert.equal(r.s, 404); ok('delete removes the family copy');
process.env.ALLOWED_ORIGIN = 'https://himmapod.netlify.app, https://appassets.androidplatform.net';
r = await call('GET', U, null, { origin: 'https://evil.example' }); assert.equal(r.s, 403); r = await call('GET', U, null, { origin: 'https://appassets.androidplatform.net' }); assert.equal(r.s, 200); assert.equal(r.h.get('access-control-allow-origin'), 'https://appassets.androidplatform.net'); ok('origin rules');
process.env.AGENT_ACCESS_CODE = 'sesame'; r = await call('GET', U); assert.equal(r.s, 401); r = await call('GET', U, null, { 'x-access-code': 'sesame' }); assert.equal(r.s, 200); delete process.env.AGENT_ACCESS_CODE; delete process.env.ALLOWED_ORIGIN; ok('access code rule');
r = await handler(new Request(U, { method: 'OPTIONS' })); assert.equal(r.status, 204); assert.ok(r.headers.get('access-control-allow-methods').includes('DELETE')); ok('preflight');
let last; for (let i = 0; i < 245; i++) last = await call('GET', U, null, { 'x-nf-client-connection-ip': '9.9.9.9' }); assert.equal(last.s, 429); ok('rate limit');
console.log(`\nAll ${n} family-sharing checks passed.`);
