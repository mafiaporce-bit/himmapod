// A tiny test server: the app page + the real sharing functions running on a pretend store.
// Usage: node test/dev_server.mjs <port>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { fakeStore } from './fake_store.mjs';
import { useLimitStore } from '../netlify/lib/guard.mjs';
useLimitStore(fakeStore());
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const PORT = Number(process.argv[2] || 8790);
const stores = { family: fakeStore(), map: fakeStore() }; const routes = {};
const fam = await import('../netlify/functions/family.mjs'); fam.useStore(stores.family); routes['/api/family'] = fam.default;
if (fs.existsSync(path.join(ROOT, 'netlify/functions/map.mjs'))) { const mp = await import('../netlify/functions/map.mjs'); mp.useStore(stores.map); routes['/api/map'] = mp.default;
  // pretend Google: maps.app.goo.gl/Test1234 redirects to a full place link (the test machine has no internet)
  if (mp.useFetch) mp.useFetch(async (url) => { const to = { 'https://maps.app.goo.gl/Test1234': 'https://www.google.com/maps/place/Mashreq+Bank/@24.4870,54.3700,17z/data=!4m6!3m5!8m2!3d24.48702!4d54.37011', 'https://maps.app.goo.gl/NoPos123': 'https://maps.google.com/maps?q=Mashreq+Bank+Khalifa+Street&ftid=0x1' }[url]; return { status: to ? 302 : 200, headers: { get: (k) => k === 'location' ? to || null : null } }; }); }
const fbk = await import('../netlify/functions/feedback.mjs'); stores.feedback = fakeStore(); fbk.useStore(stores.feedback); routes['/api/feedback'] = fbk.default;
const off = await import('../netlify/functions/offers.mjs'); stores.offers = fakeStore(); off.useStore(stores.offers); routes['/api/offers'] = off.default;
const com = await import('../netlify/functions/community.mjs'); stores.community = fakeStore(); com.useStore(stores.community); routes['/api/community'] = com.default;
// Parking Finder: everything outside is pretend. The spots are made up ("Test bay 1"), nothing here is a real parking place.
const prk = await import('../netlify/functions/parking.mjs'), osm = await import('../netlify/lib/osm.mjs'); stores.parking = fakeStore(); prk.useStore(stores.parking); prk.useMapStore(stores.map); routes['/api/parking'] = prk.default;
// HimmaPOD codes: only with TEST_CODES=1, so the other screen tests see the app without codes. Owner key = the admin key below.
if (!process.env.TEST_CODES) process.env.CODES_OFF = '1'; else process.env.OWNER_WHATSAPP = process.env.OWNER_WHATSAPP || '000000000000';
const cdl = await import('../netlify/lib/codes.mjs'); stores.codes = fakeStore(); cdl.useCodeStore(stores.codes); routes['/api/codes'] = (await import('../netlify/functions/codes.mjs')).default; (await import('../netlify/functions/offers-check.mjs')).useFetch(async () => new Response('<p>Free entry for People of Determination and one companion. ' + 'Sample text. '.repeat(20)));
// the weather: pretend MET Norway, a mild clear day, rain tomorrow afternoon
const wea = await import('../netlify/functions/weather.mjs'); wea.useStore(fakeStore()); routes['/api/weather'] = wea.default; const { fakeWeather } = await import('./fake_weather.mjs'); wea.useFetch(async () => Response.json(fakeWeather(Date.now())));
process.env.PARKING_ADMIN_KEY = 'test-admin-key-123456'; routes['/api/parking-admin'] = (await import('../netlify/functions/parking-admin.mjs')).default;
osm.useFetch(async () => {
  const bay = (id, lat, lon, tags) => ({ type: 'node', id, lat, lon, tags: { amenity: 'parking_space', parking_space: 'disabled', ...tags } }), park = (id, lat, lon, tags) => ({ type: 'way', id, center: { lat, lon }, tags: { amenity: 'parking', ...tags } });
  const parts = [[bay(9001, 24.4541, 54.3775, { name: 'Test bay 1', fee: 'no', parking: 'surface' }), bay(9002, 24.45412, 54.37754, { name: 'Test bay 2', parking: 'surface' }), bay(9003, 24.4602, 54.3852, { name: 'Test bay 3', 'name:ar': 'موقف تجريبي ٣', parking: 'underground', level: '-1', fee: 'yes' }), bay(9004, 24.4575, 54.3801, {}), park(9005, 24.4605, 54.3856, { name: 'Test Mall parking', 'capacity:disabled': '12', parking: 'multi-storey' }), park(9006, 24.448, 54.37, { name: 'Test car park', 'capacity:disabled': 'yes' })], [bay(9007, 25.2048, 55.2708, { name: 'Test bay 4' })], [], [], [], [], []];
  return Response.json({ elements: parts.flatMap(l => [{ type: 'count', id: 0, tags: { nodes: String(l.length), ways: '0', relations: '0', total: String(l.length) } }, ...l]) });
});
await osm.refreshOsm(stores.parking);
prk.useFetch(async (url) => {   // pretend Nominatim knows only "Test Mall"; pretend Google answers when /__google?on=1
  if (/nominatim/.test(url)) return Response.json(/test\s*mall/i.test(new URL(url).searchParams.get('q')) ? [{ name: 'Test Mall', display_name: 'Test Mall, Test Street, Abu Dhabi, United Arab Emirates', lat: '24.4600000', lon: '54.3850000' }] : []);
  const g = (id, text, latitude, longitude, yes) => ({ id, displayName: { text }, shortFormattedAddress: 'Test Street, Abu Dhabi', location: { latitude, longitude }, googleMapsUri: 'https://maps.google.com/?cid=' + id.length, accessibilityOptions: yes === undefined ? {} : { wheelchairAccessibleParking: yes } });
  return Response.json({ places: [g('test-place-1', 'Test Pharmacy', 24.4545, 54.378, true), g('test-place-22', 'Test Cafe', 24.4549, 54.3785, false), g('test-place-333', 'Test Hospital', 24.456, 54.38, true), g('test-place-4444', 'Test Bank', 24.457, 54.381)] });
});
let down = false;
http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname === '/__store') { const s = stores[url.searchParams.get('name') || 'family']; res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify([...s._m.entries()].map(([k, v]) => [k, v.value]))); }
  if (url.pathname === '/__google') { if (url.searchParams.get('on') === '1') process.env.GOOGLE_PLACES_KEY = 'test-google-key'; else delete process.env.GOOGLE_PLACES_KEY; return res.end('ok'); }
  if (url.pathname === '/__down') { down = url.searchParams.get('on') === '1'; return res.end('ok'); }
  const fn = routes[url.pathname];
  if (fn) {
    if (down) { res.statusCode = 503; return res.end('down'); }
    const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
    const r = await fn(new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'DELETE', 'OPTIONS'].includes(req.method) ? undefined : body }));
    res.statusCode = r.status; r.headers.forEach((v, k) => res.setHeader(k, v)); return res.end(Buffer.from(await r.arrayBuffer()));
  }
  const f = path.join(ROOT, url.pathname === '/' ? 'index.html' : ['/feedback', '/feedback-long', '/reviews', '/showcase', '/parking-admin'].includes(url.pathname) ? url.pathname.slice(1) + '.html' : url.pathname.slice(1));   // the short addresses of netlify.toml
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('content-type', f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream'); fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1');
