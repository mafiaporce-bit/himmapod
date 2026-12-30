// Himmapod — offers for People of Determination shared by families (Netlify Function + Netlify Blobs).
// A family shares with buttons only: free entry, a discount or free parking, at a place, in an emirate.
// The list is public, so it holds NO personal data: no names of people, no free text except the place name (cleaned),
// and each phone and connection is stored only as a one-way hash that is never sent out.
//
//   GET  /api/offers?em=all  → { ok, offers: [{ id, em, cat, kind, pct, plus, name, ok, bad, updated }], official: { id: { ok, bad } }, check: [ids], gone: [ids] }
//        check = the official page has changed (offers-check.mjs), gone = the owner removed it. Older apps do not know these two.
//   POST /api/offers  { em, kind, pct, plus, name, device }     → { ok, offer }   (the same offer at the same place counts as one more "it worked")
//   POST /api/offers  { id, vote: "ok"|"bad", device }          → { ok, offer }   (one answer per phone and per connection; the newest counts)
//   POST /api/offers  { id, remove: true, device }              → { ok }          (take my own offer or answer back)
//
// Trust: an offer needs three different connections that say "it worked" before the app stops calling it "new, not checked yet".
// When at least two say "not anymore", and more say so than "it worked", it is no longer listed.
// The site owner can remove a bad entry in Netlify → Data & Storage → Blobs → store "himmapod-offers" (records "o/…").
import { json, cors as corsFor, gate, burst, daily, num, clientIp, hashText } from '../lib/guard.mjs';
import { needCode } from '../lib/codes.mjs';
import { cleanText } from './map.mjs';

const STORE = 'himmapod-offers';
const EMIRATES = new Set(['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah']);
const KINDS = { free: 'fun', pct: 'shop', park: 'car' };
const PCTS = new Set([10, 20, 25, 30, 50]);
/** the offers read on official websites live in the app (src/offers.js); families can only answer about these */
export const OFFICIAL = new Set(['louvre', 'qasr', 'yas', 'gv', 'darb', 'adtaxi', 'salik', 'dmall', 'eand', 'du',
  'admawaqif', 'adpermit', 'yasmallpark', 'adbus', 'alainzoo', 'zayedmuseum', 'guggenheim', 'seaworld', 'yaswater', 'wbworld', 'ferrari', 'aquarium', 'cornicheblind', 'grandmosque', 'alwahda', 'yasmallwc', 'yasquiet', 'galleria', 'marinamall', 'reemmall', 'aljimi', 'auhlanyard', 'auhsensory', 'dxnol', 'dxpark', 'dxtaxi', 'dxcarreg', 'dxlicence', 'dxframe', 'dxparks', 'dxchildren', 'dxsafari', 'dxshindagha', 'dxbutterfly', 'dxdolphin', 'dxterra', 'dxvision', 'dxalif', 'dxbpark', 'dxblanyard', 'dxblounge', 'dxbplanner', 'moewc', 'dmallwc', 'dfcwc', 'greenplanet', 'voxmoe', 'aquaventure', 'shaquarium', 'shislamic', 'sharchaeology', 'shhisn', 'shnaboodah', 'shrain', 'shbus', 'shjpark', 'shjwc', 'dreamland', 'rakairport', 'fujpermit', 'fazaa', 'passport', 'icp', 'enbd']);
const ID = /^f[a-f0-9]{14}$/; const DEVICE = /^[a-z0-9]{8,40}$/;
const MAX_OFFERS = 1500;
const cors = (req) => corsFor(req, 'GET, POST, OPTIONS');
const devHash = (d) => hashText(d, 'himmapod.offers.device').slice(0, 20);
const ipHash = (req) => hashText(clientIp(req), 'himmapod.offers.ip').slice(0, 16);
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

let storeOverride = null;
export function useStore(s) { storeOverride = s; }
export async function offersStore() { return getOffersStore(); }
async function getOffersStore() { if (storeOverride) return storeOverride; const { getStore } = await import('@netlify/blobs'); return getStore({ name: STORE, consistency: 'strong' }); }

/** Reads every record; only new or changed ones are read again (a cached copy keeps it fast). */
export async function readAll(store, keys = /^[ov]\//) {
  const { blobs: all } = await store.list(); const blobs = all.filter(b => keys.test(b.key));
  let idx = null; try { idx = await store.get('idx', { type: 'json' }); } catch (e) { idx = null; }
  const old = (idx && idx.entries) || {}; const entries = {}; const todo = []; let changed = !idx || Object.keys(old).length !== blobs.length;
  for (const b of blobs) { const e = old[b.key]; if (e && e.etag === b.etag) entries[b.key] = e; else { todo.push(b); changed = true; } }
  for (let i = 0; i < todo.length; i += 20) await Promise.all(todo.slice(i, i + 20).map(async b => { try { const rec = await store.get(b.key, { type: 'json' }); if (rec) entries[b.key] = { etag: b.etag, rec }; } catch (e) { /* skip a broken record */ } }));
  if (changed) { try { await store.set('idx', JSON.stringify({ entries })); } catch (e) { /* the cache is only a shortcut */ } }
  return entries;
}
/** counts the answers for each offer: one per connection, its newest answer */
function build(entries) {
  const count = {}; const votes = Object.entries(entries).filter(([k]) => k.startsWith('v/')).map(([k, e]) => ({ id: k.split('/')[1], ...e.rec })).sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
  for (const v of votes) { const c = (count[v.id] = count[v.id] || { ok: 0, bad: 0, ips: new Set(), updated: '' }); if (c.ips.has(v.ip)) continue; c.ips.add(v.ip); c[v.v === 'bad' ? 'bad' : 'ok']++; if (v.ts > c.updated) c.updated = v.ts; }
  const of = (id) => ({ ok: count[id] ? count[id].ok : 0, bad: count[id] ? count[id].bad : 0 });
  const offers = Object.entries(entries).filter(([k]) => k.startsWith('o/')).map(([k, e]) => { const id = k.slice(2); const o = e.rec; const c = of(id); return { id, em: o.em, cat: o.cat, kind: o.kind, pct: o.pct, plus: o.plus, name: cleanText(o.name, 60), ...c, updated: String((count[id] && count[id].updated) || o.ts || '').slice(0, 10) }; }).filter(o => /\p{L}.*\p{L}/u.test(o.name));
  const official = {}; for (const id of OFFICIAL) if (count[id]) official[id] = of(id);
  return { offers, official };
}
const listed = (o) => o.ok > 0 && !(o.bad >= 2 && o.bad > o.ok);

export default async (req) => {
  const c = cors(req);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
  const denied = gate(req, c); if (denied) return denied;
  if (req.method !== 'GET' && req.method !== 'POST') return json(405, { ok: false, error: 'Use GET or POST' }, c);
  if (burst(req, 'offers-' + req.method, req.method === 'POST' ? 30 : 120)) return json(429, { ok: false, error: 'Too many requests. Please wait a few minutes.' }, c);
  let store; try { store = await getOffersStore(); } catch (e) { console.error('blobs unavailable', e); return json(503, { ok: false, error: 'The shared offers are not available.' }, c); }
  try {
    if (req.method === 'GET') {
      if (!new URL(req.url).searchParams.get('em')) return json(200, { ok: true, service: 'himma-offers' }, c);
      const r = build(await readAll(store)), chk = Object.entries((await store.get('chk', { type: 'json' }).catch(() => null)) || {}), ids = (f) => chk.filter(([id, x]) => OFFICIAL.has(id) && f(x)).map(([id]) => id);
      return json(200, { ok: true, offers: r.offers.filter(listed).sort((a, b) => b.ok - a.ok || (a.name < b.name ? -1 : 1)).slice(0, 400), official: r.official, check: ids(x => x.flag && !x.gone), gone: ids(x => x.gone) }, c);
    }
    let body; try { const raw = await req.text(); if (raw.length > 1500) return json(413, { ok: false, error: 'Request too large' }, c); body = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'Invalid JSON body' }, c); }
    if (!body || typeof body !== 'object') return json(400, { ok: false, error: 'Invalid JSON body' }, c);
    const device = String(body.device || ''); if (!DEVICE.test(device)) return json(400, { ok: false, error: 'Bad phone id' }, c); const dev = devHash(device);
    const answer = async (id, v) => store.set(`v/${id}/${dev}`, JSON.stringify({ v, ip: ipHash(req), ts: new Date().toISOString() }));
    const current = async (id) => { const r = build(await readAll(store)); return OFFICIAL.has(id) ? { id, official: true, ...(r.official[id] || { ok: 0, bad: 0 }) } : r.offers.find(o => o.id === id) || null; };

    if (body.id !== undefined) {   // an answer about an offer that is already there
      const id = String(body.id); if (!OFFICIAL.has(id) && !ID.test(id)) return json(400, { ok: false, error: 'Unknown offer' }, c);
      const rec = OFFICIAL.has(id) ? {} : await store.get(`o/${id}`, { type: 'json' }); if (!rec) return json(404, { ok: false, error: 'This offer is no longer there.' }, c);
      if (body.remove === true) {
        await store.delete(`v/${id}/${dev}`);
        if (rec.dev === dev) { const { blobs } = await store.list({ prefix: `v/${id}/` }); if (!blobs.length) await store.delete(`o/${id}`); }   // others confirmed it: the offer stays, only my part goes
        return json(200, { ok: true, removed: true }, c);
      }
      if (body.vote !== 'ok' && body.vote !== 'bad') return json(400, { ok: false, error: 'Bad answer' }, c);
      if (await store.getMetadata(`v/${id}/${dev}`) === null) { const over = await daily(req, 'offer-votes', num('OFFER_VOTES_PER_IP', 60), 0, c); if (over) return over; }
      await answer(id, body.vote); return json(200, { ok: true, offer: await current(id) }, c);
    }

    const em = String(body.em || ''), kind = String(body.kind || ''), pct = kind === 'pct' ? Number(body.pct) : 0, plus = Number(body.plus); const name = cleanText(body.name, 60);
    if (!EMIRATES.has(em)) return json(400, { ok: false, error: 'Unknown emirate' }, c);
    if (!Object.hasOwn(KINDS, kind) || (kind === 'pct' && !PCTS.has(pct)) || ![0, 1, 2].includes(plus)) return json(400, { ok: false, error: 'Bad answer' }, c);
    if ((name.match(/\p{L}/gu) || []).length < 2) return json(400, { ok: false, error: 'Please give the place a name.' }, c);
    const id = 'f' + hashText(`${em}|${kind}|${pct}|${norm(name)}`, 'himmapod.offers.id').slice(0, 14);
    { const no = await needCode(req, c); if (no) return no; }
    { const over = await daily(req, 'offer-new', num('OFFERS_DAILY_PER_IP', 10), 0, c); if (over) return over; }
    if (await store.getMetadata(`o/${id}`) === null) {
      const { blobs } = await store.list({ prefix: 'o/' }); if (blobs.length >= MAX_OFFERS) return json(507, { ok: false, error: 'The list is full for now.' }, c);
      await store.set(`o/${id}`, JSON.stringify({ em, cat: KINDS[kind], kind, pct, plus, name, dev, ts: new Date().toISOString() }));
    }
    await answer(id, 'ok'); return json(200, { ok: true, offer: await current(id) }, c);
  } catch (e) { console.error('offers store error', e); return json(502, { ok: false, error: 'The shared offers are not available right now.' }, c); }
};

export const config = { path: '/api/offers' };
