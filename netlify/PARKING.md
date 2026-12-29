# Parking Finder: agreement between the server, the app and the admin page

Rules: never invent a parking place or an accessibility fact. Never say a space is free now. No names of people, no phone numbers. The phone sends its position rounded to 3 decimals (about 100 m) and works out exact distances itself. The server never stores or logs a position of a person.

## Spot (what the app gets)
`{ id, src, kind, lat, lon, name, area, em, where, entrance, floor, landmark, bays, ok, bad, updated, ds, dsDate, label, changed, access }` (access: `customers` | `permit`, from OpenStreetMap; private bays are left out)
- `src`: `osm` (OpenStreetMap), `data` (admin import), `family` (added in the Finder), `map` (families' shared map, only places where PoD parking = yes)
- `kind`: `bay` = the exact bay; `place` = a building or a car park with accessible parking, NOT the exact bay
- `label`: `official` (import marked official) | `confirmed` (3 or more different families say it is there, more yes than no) | `bay` (exact bay, from osm or a not-official import) | `place` (car park or building, from osm or a not-official import) | `new` (family, fewer than 3)
- `changed`: true when 2 or more families say wrong/gone and more say so than "it is there". A `family` spot with 3 or more (and more than "it is there") is not sent at all; the others stay, marked.
- ids: `o-n123` / `o-w123` / `o-r123`, `d-<dataset>-<number>`, `f-<14 hex>`, `m-<map key>`
- empty text fields are left out. `where`: `` entrance basement outdoor multistorey roof street ``. `bays` = number or left out.

## GET /api/parking
- `?lat=&lon=&r=` (metres, 100 to 20000) → `{ ok, spots, total, osm: { at, count }, google: true|false }`, at most 300, nearest first. The search is 150 m wider than r, because the position is rounded.
- `?em=Abu Dhabi` → the same for one emirate (at most 1500)
- `?q=Yas Mall` → `{ ok, results: [{ name, area, lat, lon }] }` at most 5. First our own spots by name, then Nominatim (OpenStreetMap): only after a person searched, 1 request a second at most for the whole app, own User-Agent, answers kept 30 days, UAE only. Never as-you-type.
- `?stats=1` → `{ ok, stats: { at, emirates: { "Abu Dhabi": { osmBays, osmPlaces, official, imported, family, map }, … }, total } }`: real counts only
## POST /api/parking
- `{ google: true, lat, lon, r }` → `{ ok, places: [{ id, name, area, lat, lon, url }] }`: Places API (New) searchNearby, only places with `accessibilityOptions.wheelchairAccessibleParking === true`. Never stored, never on our map (Google's rules), shown as a list with "Google Maps". No key (`GOOGLE_PLACES_KEY`) → `{ ok: false, why: 'off' }` 503.
- `{ add: true, device, em, kind, lat, lon, name, area, where, entrance, floor, landmark, bays, force }` → `{ ok, spot }`, or 409 `{ ok: false, why: 'duplicate', near: [Spot] }` (within 20 m of a bay, or 80 m with a similar name) unless `force`. Text refused: 400 `{ why: 'contact'|'medical'|'name'|'rude'|'advert'|'other' }`; the text check cannot run: 503 `{ why: 'check' }`.
- `{ id, device, vote: 'ok'|'wrong'|'gone' }` → `{ ok, spot }` one answer per phone and per connection, the newest counts
- `{ id, device, remove: true }` → `{ ok }` take back my own spot or answer
## POST /api/parking-admin (header `x-admin-key` = env `PARKING_ADMIN_KEY`; not set = switched off)
- `{ action: 'check' }` → `{ ok }`
- `{ action: 'import', dry, dataset: { id?, name, official, date, link, licence }, rows: [{ lat, lon, kind, name, area, em, where, floor, landmark, bays, ref }], part, parts }` at most 1500 rows a part. → `{ ok, dataset: id, added, refused: [{ row, why }], duplicates, total }`. `why`: `position` `outside` `kind`. Coordinates are never guessed or moved.
- `{ action: 'datasets' }` → `{ ok, datasets: [{ id, name, official, date, link, licence, count, at }] }` · `{ action: 'delete-dataset', id }`
- `{ action: 'reported' }` → `{ ok, spots }` (family spots with bad >= 1 and every `changed` one) · `{ action: 'hide', id }` · `{ action: 'show', id }`
- `{ action: 'refresh-osm' }` → `{ ok, count, emirates }`
## OpenStreetMap
The public Overpass server is not for apps, so the app never asks it. `parking-refresh.mjs` reads the UAE once a week in ONE request and keeps a copy in Blobs (store `himmapod-parking`, key `osm`), apart from the other data (ODbL). A failed, empty or much smaller answer never replaces a good copy. Credit: © OpenStreetMap contributors.
