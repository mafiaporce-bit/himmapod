// Phone numbers never reach the AI or a public list: the same code on the phone (src/safe.js) and on the server.
import assert from 'node:assert/strict'; import fs from 'node:fs';
import { latin, hidePhones, hideDeep } from '../netlify/lib/phones.mjs';
let n = 0; const ok = (t) => console.log(`  ok ${++n} ${t}`);
const cut = (s, a, b) => s.split(a)[1].split(b)[0].replace(/^export /gm, '').trim();
const app = fs.readFileSync(new URL('../src/safe.js', import.meta.url), 'utf8'), srv = fs.readFileSync(new URL('../netlify/lib/phones.mjs', import.meta.url), 'utf8');
assert.equal(cut(app, 'netlify/lib/phones.mjs)\n', '//#end'), srv.slice(srv.indexOf('/** Arabic')).replace(/^export /gm, '').trim()); ok('the phone and the server use the same code');
assert.equal(latin('٠٥٠ ۰۵۰ ०५० ൦൫൦ ０５０'), '050 050 050 050 050'); ok('digits of every language');
const H = '[number hidden]';
for (const x of ['0500000001', '050 000 0001', '050-000-0001', '+971 50 000 0001', '+971500000001', '00971 50 000 0001', '(050) 000 0001', '02 123 4567', '04-1234567', '800 12345', '٠٥٠٠٠٠٠٠٠١', '٠٥٠ ٠٠٠ ٠٠٠١', '۰۵۰۰۰۰۰۰۰۱', '०५००००००००१', '050/000/0001', '0917 123 4567', '123 4567', '5 0 0 0 0 0 0 0 1', '050\u200e 000\u00a00001', 'zero five zero one two three four five six seven', 'صفر خمسة صفر واحد اثنين ثلاثة أربعة خمسة'])
  { const r = hidePhones(`Call Sara ${x} please`); assert.equal(r.replace(/\s+/g, ' '), `Call Sara ${H} please`, `${x} -> ${r}`); }
ok('phone numbers in many forms are hidden');
for (const x of ['Meeting on 28/12/2026 at 10:30 am', 'From 2026-12-28 10:30 to 2026-12-30', 'on 28-12-2026', '28.12.2026', 'open 08.30 - 09.30 10.30', 'school year 2026-2027', 'Room 12, floor 3, building 450', 'AED 1,500.00', '4 January at 10:30', 'ages 7 8 9', '١٠:٣٠ يوم ٢٨/١٢/٢٠٢٦', 'one two three', 'Call 998 or 999', '28/12 29/12 30/12'])
  assert.equal(hidePhones(x), x); ok('dates, times, prices and 998 / 999 stay');
const p = hideDeep({ task: 'mission', goal: 'Tell 0500000001', trail: [{ say: 'x', calls: [{ name: 'get_schedule', input: { occ: 'ab12345678c|2026-12-28', why: 'number 050 000 0001' }, result: JSON.stringify({ items: [{ occ: 'k1234567890|2026-12-28', date: '2026-12-28', who: 'Sara 0500000001', lat: 24.48818 }] }) }] }], image: { data: 'A1234567890' } });
assert.ok(!JSON.stringify(p).includes('0500000001') && !JSON.stringify(p).includes('050 000')); assert.equal(p.trail[0].calls[0].input.occ, 'ab12345678c|2026-12-28'); const it = JSON.parse(p.trail[0].calls[0].result).items[0]; assert.equal(it.occ, 'k1234567890|2026-12-28'); assert.equal(it.date, '2026-12-28'); assert.equal(it.lat, 24.48818); assert.equal(p.image.data, 'A1234567890'); assert.equal(hideDeep({ id: '0500000001' }).id, H); ok('whole requests: numbers hidden, ids, dates and photos whole');
for (const x of ['Demo centre ٠٥٠٠٠٠٠٠٠١', 'Demo centre 050•000•0001', 'Demo centre 0️⃣5️⃣0️⃣0️⃣0️⃣0️⃣0️⃣0️⃣0️⃣1️⃣', 'Demo centre 050,000,0001', 'Demo centre 28.12.2026']) assert.equal(hidePhones(x, '', true).trim(), 'Demo centre', x); assert.equal(hidePhones('مبنى ٣ بوابة ١٢', '', true), 'مبنى ٣ بوابة ١٢'); ok('public names: stricter');
for (const x of ['050, 000, 0001', '050 / 000 / 0001', '050 000\n0001', '050_000_0001', '050*000*0001', '+971, 50, 000 0001', 'शून्य पाँच शून्य एक दो तीन चार पाँच छह सात', '05 00 00 00 01']) assert.equal(hidePhones(`Call ${x} please`).replace(/\s+/g, ' '), `Call ${H} please`, x);
for (const x of ['Our session is 8-9 10-11 or 12-13', 'sessions 9 10 11 12 14 15', 'AED 1500 2000 3000', 'Fee 1500000', '1500000 AED', '05/12 06/12 07/12', 'Pay AED 1,500, 2,000 and 3,000']) assert.equal(hidePhones(x), x); ok('commas, slashes, two lines and Hindi words; class times and money stay');
const t0 = Date.now(); hidePhones('1 '.repeat(10000) + 'x'.repeat(10000)); hidePhones(('one two ' + '- '.repeat(50)).repeat(200)); hidePhones('0'.repeat(20000), '', true); assert.ok(Date.now() - t0 < 1500, 'fast'); ok('long texts are quick');
console.log(`\nAll ${n} phone-number checks passed.`);
