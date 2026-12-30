// Himmapod — accessible parking from OpenStreetMap (© OpenStreetMap contributors, ODbL).
// The public Overpass server is not for apps, so no phone ever makes us ask it: the whole UAE is read once a week in ONE
// request, and a copy is kept in Blobs (store "himmapod-parking", key "osm"), apart from all other data.
// Nothing is guessed: a value that is not clearly written in OpenStreetMap is left out.
// A failed, empty, cut-off or much smaller answer never replaces a good copy.
import { cleanText, BOX, EMIRATES } from '../functions/map.mjs';

export const UA = 'Himmapod/4.17.0 (+https://himmapod.netlify.app)';   // the same version as package.json
export const OVERPASS = 'https://overpass-api.de/api/interpreter';
export const ISO = [['AE-AZ', 'Abu Dhabi'], ['AE-DU', 'Dubai'], ['AE-SH', 'Sharjah'], ['AE-AJ', 'Ajman'], ['AE-UQ', 'Umm Al Quwain'], ['AE-RK', 'Ras Al Khaimah'], ['AE-FU', 'Fujairah']];
// How long Overpass may take. Netlify stops a scheduled function after 30 seconds and a normal one after 60.
export const SECONDS = { scheduled: 24, request: 48, live: 90 };
const HOUR = 3600_000, OLD_DAYS = 10;

let fetchOverride = null;
export function useFetch(f) { fetchOverride = f; }

/** one request for all seven emirates; `out count` stands in front of each emirate's part */
export function overpassQuery(seconds = SECONDS.live) {
  const one = ([iso]) => `area["ISO3166-2"="${iso}"]->.a;
(
  nwr(area.a)["amenity"="parking_space"]["parking_space"="disabled"];
  nwr(area.a)["amenity"="parking_space"]["disabled"~"^(yes|designated)$"];
  nwr(area.a)["amenity"="parking_space"]["access:disabled"="designated"];
  nwr(area.a)["amenity"="parking_space"]["wheelchair"="designated"];
  nwr(area.a)["amenity"="parking"]["capacity:disabled"]["capacity:disabled"!="no"]["capacity:disabled"!="0"];
)->.s;
.s out count;
.s out center qt;`;
  return `[out:json][timeout:${seconds}];\n${ISO.map(one).join('\n')}\n`;
}

const WHERE = { underground: 'basement', 'multi-storey': 'multistorey', rooftop: 'roof', surface: 'outdoor', street_side: 'street', lane: 'street' };
const NOT = /^(?:no|none|false|unknown|0+|)$/i;
const bad = (why) => Object.assign(new Error('OpenStreetMap answer refused: ' + why), { why });
export const inUAE = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && lat >= BOX.latMin && lat <= BOX.latMax && lon >= BOX.lonMin && lon <= BOX.lonMax;
export const round6 = (n) => Math.round(n * 1e6) / 1e6;

/** one OpenStreetMap element → a spot, or null when it is not clearly accessible parking inside the UAE */
function toSpot(e, em) {
  const t = e.tags && typeof e.tags === 'object' ? e.tags : {}, letter = { node: 'n', way: 'w', relation: 'r' }[e.type]; if (!letter || !Number.isSafeInteger(e.id) || e.id <= 0) return null;
  const at = e.type === 'node' ? e : e.center || {}; if (typeof at.lat !== 'number' || typeof at.lon !== 'number' || !inUAE(at.lat, at.lon)) return null;
  const s = { id: `o-${letter}${e.id}`, kind: '', lat: round6(at.lat), lon: round6(at.lon), em }, tag = (k) => String(t[k] ?? '').trim();
  if (tag('amenity') === 'parking_space') { if (tag('parking_space') !== 'disabled' && !/^(?:yes|designated)$/.test(tag('disabled')) && tag('access:disabled') !== 'designated' && tag('wheelchair') !== 'designated') return null; s.kind = 'bay'; }
  else if (tag('amenity') === 'parking') { const n = tag('capacity:disabled'); if (NOT.test(n)) return null; s.kind = 'place'; if (/^\d{1,4}$/.test(n)) s.bays = Number(n); }
  else return null;
  const access = tag('access').toLowerCase(), own = /^(?:yes|designated)$/.test(tag('access:disabled')) || /^(?:yes|designated)$/.test(tag('disabled'));
  if (/^(?:no|private|residents?|employees|staff|delivery|military)$/.test(access) && !own) return null;   // not for visitors
  if (/^(?:customers|permit)$/.test(access)) s.access = access;
  const name = cleanText(tag('name:en') || tag('name'), 60), ar = cleanText(tag('name:ar'), 60), floor = cleanText(tag('level'), 20), where = Object.hasOwn(WHERE, tag('parking')) ? WHERE[tag('parking')] : '';
  if (name) s.name = name; if (ar && ar !== name) s.nameAr = ar; if (floor) s.floor = floor; if (where) s.where = where; if (/^(?:yes|no)$/.test(tag('fee'))) s.fee = tag('fee');
  return s;
}

/** Overpass JSON → { spots, count, emirates: { name: { bays, places } }, skipped }. Throws (with .why) when the answer is not whole. */
export function parseOverpass(data) {
  if (!data || !Array.isArray(data.elements)) throw bad('answer');
  if (data.remark) throw bad('remark');                                          // Overpass ran out of time or memory: the list is cut off
  const emirates = Object.fromEntries(Object.keys(EMIRATES).map(e => [e, { bays: 0, places: 0 }])), seen = new Set(), spots = []; let i = -1, left = 0, skipped = 0;
  for (const e of data.elements) {
    if (!e || typeof e !== 'object') throw bad('answer');
    if (e.type === 'count') { if (left !== 0) throw bad('incomplete'); i++; left = Number(e.tags && e.tags.total); if (!Number.isInteger(left) || i >= ISO.length) throw bad('answer'); continue; }
    if (i < 0) throw bad('answer'); left--;
    const s = toSpot(e, ISO[i][1]); if (!s) { skipped++; continue; } if (seen.has(s.id)) continue;   // on the border of two emirates: counts once
    seen.add(s.id); spots.push(s); emirates[s.em][s.kind === 'bay' ? 'bays' : 'places']++;
  }
  if (left !== 0 || i !== ISO.length - 1) throw bad('incomplete');
  if (!spots.length) throw bad('empty');
  if (skipped > spots.length) throw bad('unclear');                              // most of it without a position: the question or the answer changed
  return { spots, count: spots.length, emirates, skipped };
}

export async function fetchOsm(seconds = SECONDS.live) {
  let r; try { r = await (fetchOverride || fetch)(OVERPASS, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json', 'user-agent': UA }, body: 'data=' + encodeURIComponent(overpassQuery(seconds)), signal: AbortSignal.timeout((seconds + 2) * 1000) }); }
  catch (e) { throw bad(e && e.name === 'TimeoutError' ? 'timeout' : 'network'); }
  if (!r.ok) throw bad('status ' + r.status);
  let data; try { data = await r.json(); } catch (e) { throw bad(e && e.name === 'TimeoutError' ? 'timeout' : 'answer'); }
  return parseOverpass(data);
}

/** Reads OpenStreetMap again and replaces the copy, but only with a good answer. Throws with .why otherwise. */
export async function refreshOsm(store, seconds = SECONDS.request) {
  await store.set('lock/osm', JSON.stringify({ at: new Date().toISOString() }));   // nobody else starts one meanwhile
  const got = await fetchOsm(seconds); const old = await store.get('osm', { type: 'json' });
  if (old && old.count >= 20 && got.count < old.count / 2) throw bad('small');
  for (const [em, o] of Object.entries(old?.emirates || {})) { const n = got.emirates[em] || { bays: 0, places: 0 }, was = o.bays + o.places; if (was >= 10 && n.bays + n.places < was / 2) throw bad('small'); }   // one emirate went missing
  await store.set('osm', JSON.stringify({ at: new Date().toISOString(), count: got.count, emirates: got.emirates, spots: got.spots }));
  return got;
}

/** No copy yet, or an old one: one try in the background, not more than one in 6 hours. The person never waits for it. */
export async function refreshIfOld(store, copy, context) {
  if (copy && Date.now() - Date.parse(copy.at) < OLD_DAYS * 24 * HOUR) return false;
  if (!context || typeof context.waitUntil !== 'function') return false;
  try {
    const lock = await store.getWithMetadata('lock/osm', { type: 'json' }); if (lock && Date.now() - Date.parse(lock.data.at) < 6 * HOUR) return false;
    const mine = await store.set('lock/osm', JSON.stringify({ at: new Date().toISOString() }), lock ? { onlyIfMatch: lock.etag } : { onlyIfNew: true }); if (mine && mine.modified === false) return false;
  } catch (e) { return false; }
  context.waitUntil(refreshOsm(store, SECONDS.request).then(r => console.log('parking: OpenStreetMap copy', r.count), e => console.warn('parking: OpenStreetMap copy not replaced:', e.why || e.name)));
  return true;
}
