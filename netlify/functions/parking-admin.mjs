// Himmapod — the owner's side of the Parking Finder: import lists, look at what families reported, read OpenStreetMap again.
// POST /api/parking-admin with the header x-admin-key = PARKING_ADMIN_KEY (16 letters or more; not set = switched off). See netlify/PARKING.md.
//
// A list arrives in parts. Its rows wait under a batch name and nobody sees them. Only when the last part is there does the list point
// to the new batch, and the old rows go. A list that never arrived in full is cleaned up after a day.
// Positions are never guessed, swapped or moved: a row that is not clear is refused and named in the report.
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { json, cors as corsFor, allowedOrigins, burst, clientIp, env } from '../lib/guard.mjs';
import { BOX, cleanText, EMIRATES } from './map.mjs';
import { inUAE, round6, refreshOsm, SECONDS } from '../lib/osm.mjs';
import { load, out, parkingStore, SPOT, WHERE, LEN } from './parking.mjs';

const MAX_ROWS = 1500, MAX_PARTS = 60, MAX_BYTES = 3_000_000, DAY = 86400_000, SET = /^[a-z0-9][a-z0-9-]{1,30}$/;
const cors = (req) => ({ ...corsFor(req, 'POST, OPTIONS'), 'access-control-allow-headers': 'content-type, x-access-code, x-admin-key' });
const sha = (s) => createHash('sha256').update(String(s)).digest();
const emKey = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, ''), EM = Object.fromEntries(Object.keys(EMIRATES).map(e => [emKey(e), e]));

/** 40 wrong keys in 10 minutes: then not even the right one is looked at for a while */
const wrong = new Map();
const tries = (ip) => (wrong.get(ip) || []).filter(t => Date.now() - t < 600_000);

const number = (v) => typeof v === 'number' ? v : /^[+-]?\d{1,3}(?:\.\d+)?$/.test(String(v ?? '').trim()) ? Number(v) : NaN;
/** one row → { row } or { why } */
function readRow(r) {
  if (!r || typeof r !== 'object') return { why: 'position' };
  const lat = number(r.lat), lon = number(r.lon); if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return { why: 'position' };
  if (!inUAE(lat, lon)) return { why: lat >= BOX.lonMin && lat <= BOX.lonMax && lon >= BOX.latMin && lon <= BOX.latMax ? 'position' : 'outside' };   // latitude and longitude the wrong way round: said, never repaired
  if (r.kind !== 'bay' && r.kind !== 'place') return { why: 'kind' };
  const o = { n: 0, kind: r.kind, lat: round6(lat), lon: round6(lon) }; for (const k of ['name', 'area', 'floor', 'landmark']) { const v = cleanText(r[k], LEN[k]); if (v) o[k] = v; }
  const em = EM[emKey(r.em)], ref = cleanText(r.ref, 60), bays = Number(r.bays); if (em) o.em = em; if (WHERE.has(r.where)) o.where = r.where; if (Number.isInteger(bays) && bays > 0 && bays < 10000) o.bays = bays; if (ref) o.ref = ref;
  // the number comes from the place itself, so after a new import the families' answers stay with the right spot, also when the order changed
  o.n = parseInt(sha([o.kind, o.lat, o.lon, o.floor || '', ref].join('|')).toString('hex').slice(0, 11), 16); return { row: o };
}
/** the facts about a list, or a text that says what is wrong */
function readSet(d) {
  if (!d || typeof d !== 'object') return 'The name of the list is missing.';
  const name = cleanText(d.name, 80), date = String(d.date || ''), link = String(d.link || '').trim(), day = new Date(date + 'T00:00:00Z');
  if ((name.match(/\p{L}/gu) || []).length < 2) return 'The name of the list is missing.';
  if (date && (!/^\d{4}-\d\d-\d\d$/.test(date) || isNaN(day) || day.toISOString().slice(0, 10) !== date)) return 'The date must be like 2026-12-29.';
  if (link) { let u = null; try { u = new URL(link); } catch (e) { } if (!u || u.protocol !== 'https:' || u.username || link.length > 400) return 'The link must start with https://'; }
  return { name, official: d.official === true, date, link, licence: cleanText(d.licence, 120) };
}
const drop = async (store, prefix, keep = '') => { const { blobs } = await store.list({ prefix }); await Promise.all(blobs.filter(b => !keep || !b.key.startsWith(keep)).map(b => store.delete(b.key))); };
/** imports that were never finished */
async function sweep(store) { const { blobs } = await store.list({ prefix: 'dsp/' }); for (const b of blobs) { const p = await store.get(b.key, { type: 'json' }), id = b.key.slice(4); if (!p || Date.now() - Date.parse(p.at) < DAY) continue; await store.delete(b.key); await drop(store, `dsr/${id}/${p.batch}/`); } }

async function importPart(store, body) {
  const set = readSet(body.dataset); if (typeof set === 'string') return [400, { error: set }];
  const { rows } = body, part = body.part === undefined ? 1 : body.part, parts = body.parts === undefined ? 1 : body.parts, dry = body.dry === true, given = String(body.dataset.id || '');
  if (!Array.isArray(rows)) return [400, { error: 'There are no rows.' }]; if (rows.length > MAX_ROWS) return [413, { error: `At most ${MAX_ROWS} rows in one part.` }];
  if (!Number.isInteger(part) || !Number.isInteger(parts) || part < 1 || part > parts || parts > MAX_PARTS) return [400, { error: 'Bad part number.' }]; if (given && !SET.test(given)) return [400, { error: 'Bad list id.' }];
  if (!given && part > 1 && !dry) return [400, { error: 'The list id from part 1 is missing.' }];
  const refused = [], good = [], seen = new Set(); let duplicates = 0;
  rows.forEach((r, i) => { const x = readRow(r); if (x.why) refused.push({ row: i, why: x.why }); else if (seen.has(x.row.n)) duplicates++; else { seen.add(x.row.n); good.push(x.row); } });
  const report = (id, kept, more = 0) => [200, { dataset: id, added: kept.length, refused, duplicates: duplicates + more, total: rows.length }];
  if (dry) return report(given, good);
  // for real
  const id = given || randomUUID().replace(/-/g, '').slice(0, 12); let wait;
  if (part === 1) {
    await sweep(store); const old = await store.get('dsp/' + id, { type: 'json' }); if (old) await drop(store, `dsr/${id}/${old.batch}/`);
    wait = { ...set, batch: randomUUID().slice(0, 8), parts, at: new Date().toISOString() }; await store.set('dsp/' + id, JSON.stringify(wait));
  } else { wait = await store.get('dsp/' + id, { type: 'json' }); if (!wait || wait.parts !== parts) return [409, { error: 'This import is not open any more. Please start it again.', why: 'restart' }]; }
  const base = `dsr/${id}/${wait.batch}/`, mine = base + String(part).padStart(3, '0'), { blobs } = await store.list({ prefix: base });
  const before = await Promise.all(blobs.filter(b => b.key !== mine).map(b => store.get(b.key, { type: 'json' }))), have = new Set(before.flat().map(r => r && r.n)), kept = good.filter(r => !have.has(r.n));
  if (part === parts && before.length < parts - 1) return [409, { error: 'Some parts are missing. Please start the import again.', why: 'restart' }];
  await store.set(mine, JSON.stringify(kept));
  if (part === parts) {   // everything is here: from now on the new rows count, then the old ones go
    const { parts: _, ...meta } = wait; await store.set('ds/' + id, JSON.stringify({ ...meta, count: before.flat().length + kept.length, at: new Date().toISOString() }));
    await store.delete('dsp/' + id); await drop(store, `dsr/${id}/`, base);
  }
  return report(id, kept, good.length - kept.length);
}

export default async (req) => {
  const c = cors(req), send = (s, body) => json(s, { ok: s === 200, ...body }, c), fail = (s, error, more) => send(s, { error, ...more });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
  const origin = String(req.headers.get('origin') || '').replace(/\/+$/, ''); if (origin && !allowedOrigins(req).includes(origin)) return fail(403, 'Origin not allowed');
  if (req.method !== 'POST') return fail(405, 'Use POST');
  const key = env('PARKING_ADMIN_KEY'); if (key.length < 16) return fail(503, 'Set PARKING_ADMIN_KEY in Netlify first (16 letters or more).', { why: 'off' });
  const ip = clientIp(req), before = tries(ip); if (before.length >= 40) return fail(429, 'Too many tries. Please wait a few minutes.');
  if (!timingSafeEqual(sha(req.headers.get('x-admin-key') || ''), sha(key))) { if (wrong.size > 5000) wrong.clear(); wrong.set(ip, [...before, Date.now()]); return fail(401, 'Wrong key.'); }
  if (Number(req.headers.get('content-length')) > MAX_BYTES) return fail(413, 'Request too large');
  let body; try { const raw = await req.text(); if (Buffer.byteLength(raw) > MAX_BYTES) return fail(413, 'Request too large'); body = JSON.parse(raw); } catch (e) { return fail(400, 'Invalid JSON body'); }
  if (!body || typeof body !== 'object') return fail(400, 'Invalid JSON body');
  let store; try { store = await parkingStore(); } catch (e) { console.error('parking: blobs unavailable', e && e.name); return fail(503, 'The parking list is not available.'); }
  try {
    const { action } = body;
    if (action === 'check') return send(200, {});
    if (action === 'import') return send(...await importPart(store, body));
    if (action === 'datasets') { const { blobs } = await store.list({ prefix: 'ds/' }); const l = await Promise.all(blobs.map(async b => { const d = await store.get(b.key, { type: 'json' }); return d && { id: b.key.slice(3), name: d.name, official: d.official, date: d.date, link: d.link, licence: d.licence, count: d.count, at: d.at }; })); return send(200, { datasets: l.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1)) }); }
    if (action === 'delete-dataset') { const id = String(body.id || ''); if (!SET.test(id)) return fail(400, 'Unknown list'); await store.delete('ds/' + id); await store.delete('dsp/' + id); await drop(store, `dsr/${id}/`); return send(200, {}); }   // the list first: nobody sees half of it
    if (action === 'reported') {   // also what is hidden now, or it could never be put back
      const { list } = await load(store, true); return send(200, { spots: list.map(s => ({ ...out(s), ...(s.hidden ? { hidden: true } : {}) })).filter(s => s.hidden || s.changed || s.src === 'family' && s.bad >= 1).sort((a, b) => b.bad - a.bad || (a.id < b.id ? -1 : 1)).slice(0, 1000) });
    }
    if (action === 'hide' || action === 'show') { const id = String(body.id || ''); if (!SPOT.test(id)) return fail(400, 'Unknown spot'); await store.set('h/' + id, JSON.stringify(action === 'hide' ? { hidden: true } : { kept: new Date().toISOString() })); return send(200, {}); }   // kept: "wrong" answers from before this moment do not count
    if (action === 'refresh-osm') {
      if (burst(req, 'parking-osm', 6)) return fail(429, 'OpenStreetMap was asked a few times. Please wait a few minutes.');
      try { const r = await refreshOsm(store, SECONDS.request); return send(200, { count: r.count, emirates: r.emirates }); }
      catch (e) { if (!e.why) throw e; console.warn('parking: OpenStreetMap copy not replaced:', e.why); return fail(502, `OpenStreetMap did not give a good answer (${e.why}).`, { why: 'osm' }); }
    }
    return fail(400, 'Unknown action');
  } catch (e) { console.error('parking admin error', e && e.name); return fail(502, 'The parking list is not available right now.'); }
};

export const config = { path: '/api/parking-admin' };
