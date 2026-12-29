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
let down = false;
http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname === '/__store') { const s = stores[url.searchParams.get('name') || 'family']; res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify([...s._m.entries()].map(([k, v]) => [k, v.value]))); }
  if (url.pathname === '/__down') { down = url.searchParams.get('on') === '1'; return res.end('ok'); }
  const fn = routes[url.pathname];
  if (fn) {
    if (down) { res.statusCode = 503; return res.end('down'); }
    const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
    const r = await fn(new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'DELETE', 'OPTIONS'].includes(req.method) ? undefined : body }));
    res.statusCode = r.status; r.headers.forEach((v, k) => res.setHeader(k, v)); return res.end(Buffer.from(await r.arrayBuffer()));
  }
  const f = path.join(ROOT, url.pathname === '/' ? 'index.html' : url.pathname.slice(1));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('content-type', f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream'); fs.createReadStream(f).pipe(res);
}).listen(PORT, '127.0.0.1');
