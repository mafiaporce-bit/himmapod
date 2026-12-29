// Asks the REAL OpenStreetMap (Overpass) once and prints the real numbers of accessible parking in the UAE. Nothing is saved.
// Usage, on a computer with internet:  node test/osm_live.mjs
// There is no pretend answer here: when OpenStreetMap cannot be reached or the answer is not whole, it says so and ends with 1.
import { fetchOsm, SECONDS, OVERPASS } from '../netlify/lib/osm.mjs';
const WHY = { network: 'No connection to OpenStreetMap. This network does not let it through, or there is no internet.', timeout: 'OpenStreetMap took too long to answer. Try again later.', remark: 'OpenStreetMap stopped before the end (too busy). Try again later.', empty: 'OpenStreetMap answered, but with no parking at all. The question or the tags may be wrong.', incomplete: 'The answer was cut off.', unclear: 'Most elements have no position or are not clear: look at the question in netlify/lib/osm.mjs.', answer: 'The answer cannot be read.' };
console.log(`Asking ${new URL(OVERPASS).host} for accessible parking in the UAE (up to ${SECONDS.live} seconds)…`); const t = Date.now();
try {
  const r = await fetchOsm(SECONDS.live), line = (a, b, c) => console.log(`${a.padEnd(18)}${String(b).padStart(8)}${String(c).padStart(8)}`); let bays = 0, places = 0;
  line('Emirate', 'bays', 'places'); for (const [em, n] of Object.entries(r.emirates)) { line(em, n.bays, n.places); bays += n.bays; places += n.places; } line('Total', bays, places);
  const named = r.spots.filter(s => s.name || s.nameAr).length; console.log(`\n${r.count} spots, ${named} with a name, ${r.skipped} left out (no position or not clear). ${((Date.now() - t) / 1000).toFixed(1)} seconds. © OpenStreetMap contributors.`);
  if (t + SECONDS.scheduled * 1000 < Date.now()) console.warn(`Slower than ${SECONDS.scheduled} seconds: the weekly function may not manage it. The background try of /api/parking has ${SECONDS.request} seconds.`);
} catch (e) { console.error('FAILED: ' + (WHY[e.why] || e.message)); process.exit(1); }
