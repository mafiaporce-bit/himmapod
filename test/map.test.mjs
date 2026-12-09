// Checks the shared parking map function with a pretend store.
import assert from 'node:assert/strict';
import { useLimitStore } from '../netlify/lib/guard.mjs';
import { fakeStore as _limitFake } from './fake_store.mjs';
useLimitStore(_limitFake());
import handler, { useStore, cleanText, useFetch, resolveMapsLink } from '../netlify/functions/map.mjs';
import { fakeStore } from './fake_store.mjs';
const store = fakeStore(); useStore(store); const U = 'https://x.test/api/map';
const call = async (method, url, body, headers = {}) => { const r = await handler(new Request(url, { method, headers: { 'content-type': 'application/json', 'sec-fetch-site': 'same-origin', 'x-nf-client-connection-ip': body && body.device ? 'home-' + body.device : '1.2.3.4', ...headers }, body: body ? JSON.stringify(body) : undefined })); let j = null; try { j = await r.json(); } catch (e) { } return { s: r.status, j, h: r.headers }; };
let n = 0; const ok = (name) => console.log(`  ok ${++n} ${name}`);
const rep = (o = {}) => ({ em: 'Abu Dhabi', key: 'p-244882-546085', name: 'Yas Mall', area: 'Yas Island', lat: 24.48818, lon: 54.60845, device: 'devicea0001', pod: 'yes', entrance: 'yes', lift: 'unknown', toilet: 'yes', where: 'entrance', ...o });

let r = await call('GET', U); assert.equal(r.j.service, 'himma-map'); ok('health');
r = await call('GET', `${U}?em=Abu%20Dhabi`); assert.deepEqual(r.j.places, []); ok('empty map');
r = await call('GET', `${U}?em=Atlantis`); assert.equal(r.s, 400); ok('unknown emirate refused');
r = await call('POST', U, rep()); assert.equal(r.s, 200); ok('report saved');
r = await call('POST', U, rep({ device: 'deviceb0002', pod: 'yes', toilet: 'no', where: 'basement' })); r = await call('POST', U, rep({ device: 'devicec0003', pod: 'no', entrance: 'unknown', toilet: 'unknown', where: 'roof' })); assert.equal(r.s, 200);
r = await call('GET', `${U}?em=Abu%20Dhabi`); let p = r.j.places[0]; assert.equal(r.j.places.length, 1); assert.equal(p.n, 3); assert.deepEqual(p.pod, [2, 1]); assert.deepEqual(p.toilet, [1, 1]); assert.deepEqual(p.entrance, [2, 0]); assert.equal(p.name, 'Yas Mall'); assert.ok(['entrance', 'basement'].includes(p.where)); ok('three phones → one place with counts');
r = await call('POST', U, rep({ pod: 'no', where: 'entrance' })); r = await call('GET', `${U}?em=Abu%20Dhabi`); p = r.j.places[0]; assert.equal(p.n, 3); assert.deepEqual(p.pod, [1, 2]); ok('one report per phone: a new answer replaces the old one');
const keys = [...store._m.keys()].filter(k => k.startsWith('r/')); assert.equal(keys.length, 3); assert.ok(keys.every(k => !/devicea0001|deviceb0002|devicec0003/.test(k))); assert.ok(!JSON.stringify([...store._m.values()]).includes('devicea0001')); ok('the phone id is stored only as a hash');
assert.ok(store._m.has('idx/abu-dhabi')); const gets = []; const g0 = store.get.bind(store); store.get = async (k, o) => { gets.push(k); return g0(k, o); }; r = await call('GET', `${U}?em=Abu%20Dhabi`); store.get = g0; assert.deepEqual(gets, ['idx/abu-dhabi']); ok('unchanged reports are not read again (cached list)');
r = await call('POST', U, rep({ key: 'p-252000-552700', em: 'Dubai', name: 'Dubai Mall', area: 'Downtown', lat: 25.1972, lon: 55.2796 })); r = await call('GET', `${U}?em=Dubai`); assert.equal(r.j.places.length, 1); r = await call('GET', `${U}?em=Abu%20Dhabi`); assert.equal(r.j.places.length, 1); ok('each emirate has its own list');
r = await call('POST', U, { em: 'Abu Dhabi', key: 'p-244882-546085', device: 'devicec0003', remove: true }); assert.equal(r.j.removed, true); r = await call('GET', `${U}?em=Abu%20Dhabi`); assert.equal(r.j.places[0].n, 2); ok('a phone can take its report back');
for (const [bad, why] of [[{ lat: 51.5, lon: -0.12 }, 'outside the UAE'], [{ name: '!!' }, 'no name'], [{ pod: 'maybe' }, 'bad answer'], [{ where: 'my house' }, 'bad where'], [{ key: '../x' }, 'bad key'], [{ device: 'x' }, 'bad device'], [{ em: 'Mars' }, 'bad emirate'], [{ pod: 'unknown', entrance: 'unknown', lift: 'unknown', toilet: 'unknown' }, 'no answers'], [{ lat: 'abc' }, 'bad number']]) { r = await call('POST', U, rep(bad)); assert.equal(r.s, 400, why); } ok('bad reports refused');
r = await call('POST', U, rep({ device: 'deviced0004', key: 'p-244000-545000', name: 'Call me 050 123 4567 <b>now</b> www.spam.com a@b.ae Best Mall', area: 'visit https://x.y/z today' })); assert.equal(r.s, 200); r = await call('GET', `${U}?em=Abu%20Dhabi`); const txt = JSON.stringify(r.j); assert.ok(!/050|4567|<b>|spam|@|https|x\.y/.test(txt), txt); assert.ok(txt.includes('Best Mall')); ok('phone numbers, links, e-mail and markup are stripped from names');
assert.equal(cleanText('  مول   ياس  ', 60), 'مول ياس'); assert.equal(cleanText('Al Wahda Mall (Level 2)', 60), 'Al Wahda Mall (Level 2)'); assert.equal(cleanText('x'.repeat(200), 60).length, 60); ok('normal names (English and Arabic) are kept');
r = await call('POST', U, rep({ extra: 'x'.repeat(3000) })); assert.equal(r.s, 413); ok('large body refused');
r = await call('DELETE', U); assert.equal(r.s, 405); ok('other methods refused');
process.env.ALLOWED_ORIGIN = 'https://himmapod.netlify.app'; r = await call('GET', U, null, { origin: 'https://evil.example' }); assert.equal(r.s, 403); delete process.env.ALLOWED_ORIGIN; ok('origin rule');
// one connection pretending to be many phones: counted once per place, cannot rename it, and is capped per day
const before = (await call('GET', `${U}?em=Dubai`)).j.places[0];
for (let i = 0; i < 5; i++) await call('POST', U, rep({ em: 'Dubai', key: 'p-252000-552700', name: 'Fake Mall', area: 'X', lat: 25.1972, lon: 55.2796, device: 'faker' + String(1000 + i), pod: 'no', entrance: 'no', toilet: 'no' }), { 'x-nf-client-connection-ip': '5.5.5.5' });
let dm = (await call('GET', `${U}?em=Dubai`)).j.places[0]; assert.equal(dm.n, before.n + 1); assert.equal(dm.name, 'Dubai Mall'); ok('one connection with many made-up phone ids counts once and cannot rename a place');
await call('POST', U, rep({ em: 'Dubai', key: 'p-252000-552700', name: 'Dubai Mall', lat: 25.1972, lon: 55.2796, device: 'honest00002', pod: 'yes' }));
dm = (await call('GET', `${U}?em=Dubai`)).j.places[0]; assert.deepEqual(dm.disputed.includes('pod'), true); assert.equal(dm.ip, undefined); assert.ok(!JSON.stringify(dm).includes('5.5.5.5')); ok('families disagreeing is shown; connection hashes are never sent out');
assert.equal(dm.lat, 25.1972); const raw = [...store._m.entries()].find(([k]) => k.startsWith('r/abu-dhabi/')); assert.equal(JSON.parse(raw[1].value).lat, 24.4882); ok('positions are rounded (about 11 m)');
let lastNew; for (let i = 0; i < 22; i++) lastNew = await call('POST', U, rep({ key: 'p-24' + String(1000 + i) + '-546085', name: 'Place ' + i, device: 'spam' + String(10000 + i) }), { 'x-nf-client-connection-ip': '4.4.4.' + (i % 1) });
assert.equal(lastNew.s, 429); ok('new reports per connection per day are capped');
r = await handler(new Request(U, { method: 'POST', body: JSON.stringify(rep({ device: 'plainscript01' })) })); assert.equal(r.status, 403); r = await handler(new Request(`${U}?em=Dubai`)); assert.equal(r.status, 200); ok('plain scripts cannot post without an access code; the public list stays readable');
await call('POST', U, rep({ em: 'Dubai', key: 'p-252000-552700', name: 'Dubai Mall', lat: 25.1972, lon: 55.2796, device: 'faker1000', pod: 'yes', entrance: 'yes', toilet: 'yes' }), { 'x-nf-client-connection-ip': '5.5.5.5' });
dm = (await call('GET', `${U}?em=Dubai`)).j.places[0]; assert.ok(!dm.disputed.includes('pod') && dm.pod[1] === 0, JSON.stringify(dm)); ok("a connection's newest answer is the one that counts");
// short Google Maps links: followed only on Google's own addresses
const hops = { 'https://maps.app.goo.gl/AbCd1234': 'https://www.google.com/maps/place/Mashreq+Bank/@24.4870,54.3700,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x1!8m2!3d24.48702!4d54.37011',
  'https://maps.app.goo.gl/Cons3nt1': 'https://consent.google.com/ml?continue=https://www.google.com/maps/place/X/@24.5,54.4,17z',
  'https://maps.app.goo.gl/Ev1lhop1': 'https://evil.example/steal', 'https://maps.app.goo.gl/QOnly123': 'https://maps.google.com/maps?q=Mashreq+Bank+Khalifa+Street&ftid=0x1' };
const seen = []; useFetch(async (url) => { seen.push(url); const to = hops[url]; return { status: to ? 302 : 200, headers: { get: (k) => k === 'location' ? to || null : null } }; });
assert.ok((await resolveMapsLink('https://maps.app.goo.gl/AbCd1234')).includes('!3d24.48702!4d54.37011'));
assert.ok((await resolveMapsLink('https://maps.app.goo.gl/Cons3nt1')).includes('@24.5,54.4'));
assert.equal(await resolveMapsLink('https://maps.app.goo.gl/Ev1lhop1'), ''); assert.ok(!seen.includes('https://evil.example/steal'));
assert.ok((await resolveMapsLink('https://maps.app.goo.gl/QOnly123')).includes('q=Mashreq'));
for (const bad of ['https://evil.example/x', 'http://maps.app.goo.gl/AbCd1234', 'https://maps.app.goo.gl.evil.com/AbCd', 'https://maps.app.goo.gl/../../x', 'file:///etc/passwd']) assert.equal(await resolveMapsLink(bad), '', bad);
ok('short Google Maps links are followed only on Google addresses');
r = await call('POST', U, { resolve: 'https://maps.app.goo.gl/AbCd1234' }); assert.equal(r.s, 200); assert.ok(r.j.url.includes('!3d24.48702')); r = await call('POST', U, { resolve: 'https://evil.example/x' }); assert.equal(r.s, 400); ok('the map function resolves a shared link');
useFetch(null);
let last; for (let i = 0; i < 32; i++) last = await call('POST', U, rep({ device: 'devicez' + String(1000 + i) }), { 'x-nf-client-connection-ip': '7.7.7.7' }); assert.equal(last.s, 429); ok('rate limit on reports');
console.log(`\nAll ${n} shared-map checks passed.`);
