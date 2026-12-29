// Himmapod — once a week: a new copy of the accessible parking in OpenStreetMap (see netlify/lib/osm.mjs).
// Netlify runs this by itself, nobody can call it from outside. It may take 30 seconds at most. When it fails, the old copy
// stays, and parking.mjs tries again in the background when the copy is older than 10 days.
import { refreshOsm, SECONDS } from '../lib/osm.mjs';
import { parkingStore, sweepGeo } from './parking.mjs';

export default async () => {
  let store; try { store = await parkingStore(); } catch (e) { console.error('parking: blobs unavailable', e && e.name); return; }
  await Promise.all([
    refreshOsm(store, SECONDS.scheduled).then(r => console.log('parking: OpenStreetMap copy', r.count), e => console.warn('parking: OpenStreetMap copy not replaced:', e.why || e.name)),
    sweepGeo(store).catch(() => { }),
  ]);
};

export const config = { schedule: '@weekly' };
