/* Himmapod — Parking Finder: accessible parking near the person or near a place, nearest first. One tap opens the navigation app.
   Where it comes from (netlify/PARKING.md): OpenStreetMap, files the owner imports, families. Google's places only in their own list (Google's rules).
   Two kinds, never mixed up: "bay" = the exact bay, "place" = a building or car park, NOT the exact bay.
   Nobody can see here if a space is free now, and the page says so. The position leaves the phone only rounded to about 100 m. */
const PkI = (() => { const s = (d, v = '0 0 24 24') => `<svg viewBox="${v}" aria-hidden="true">${d}</svg>`; return {
  chair: s('<circle cx="10.500" cy="4.200" r="1.900" fill="currentColor" stroke="none"/><path d="M10.500 8v6h5l2.800 5M10.500 10.500h4.500M8.400 11.200a5 5 0 1 0 6.700 6.300"/>'),
  build: s('<path d="M5 20.500V5.500a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M14 10h4a1 1 0 0 1 1 1v9.500M3.500 20.500h17M8 8.500h3M8 12h3M8 15.500h3"/>'),
  go: s('<path d="M20.500 3.500 3.500 11l7 2.500 2.500 7z"/>'), gear: s('<circle cx="12" cy="12" r="3.200"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800"/>'),
}; })();

/* ---------- Navigation: one tap. The first time the person chooses the app, then it is remembered. ---------- */
const Nav = {
  ua: navigator.userAgent, NAMES: { google: 'Google Maps', waze: 'Waze', apple: 'Apple Maps' },
  get apple() { return !window.HimmaAndroid && /iPhone|iPad|iPod|Macintosh/.test(this.ua); }, get droid() { return !!window.HimmaAndroid || /Android/.test(this.ua); }, get small() { return this.droid || /iPhone|iPad|iPod/.test(this.ua) || (/Macintosh/.test(this.ua) && navigator.maxTouchPoints > 1); },
  apps() { return ['google', 'waze', ...(this.apple ? ['apple'] : []), ...(this.droid ? ['device'] : [])]; },
  name(k) { return this.NAMES[k] || t('pkDev'); },
  pref() { const k = State.get().settings.navApp; return this.apps().includes(k) ? k : ''; },
  set(k) { State.get().settings.navApp = k; State.save(); },
  /** the official links of each app: they open the app, or its website when the app is not there */
  url(k, s) {
    const at = `${(+s.lat).toFixed(6)},${(+s.lon).toFixed(6)}`, id = s.gid ? `&destination_place_id=${encodeURIComponent(s.gid)}` : '';
    if (k === 'waze') return `https://waze.com/ul?ll=${encodeURIComponent(at)}&navigate=yes`; if (k === 'apple') return `https://maps.apple.com/?daddr=${at}&dirflg=d`;
    if (k === 'device') return `geo:${at}?q=${at}(${encodeURIComponent(Park.title(s).slice(0, 60))})`; return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(at)}${id}&travelmode=driving&dir_action=navigate`;
  },
  /** the door out of the app: tests put their own here */
  leave(url, k, s) {
    if (window.HimmaAndroid) { if (typeof HimmaAndroid.navigate === 'function') try { if (HimmaAndroid.navigate(k, +s.lat, +s.lon, Park.title(s).slice(0, 60))) return true; } catch (e) { } location.href = k === 'device' ? this.url('google', s) : url; return true; }
    if (this.small) { location.href = url; return true; }
    const w = window.open(url, '_blank'); if (w) try { w.opener = null; } catch (e) { } return !!w;
  },
  timer: 0, last: '', lastAt: 0,
  /** only one navigation can wait. Another tap, "stop", closing or leaving the page takes it back. */
  cancel() { if (!this.timer) return; clearTimeout(this.timer); this.timer = 0; $('#pkNote')?.remove(); },
  go(s, how = {}) {
    if (!s) return; const key = `${s.lat},${s.lon}`; if (key === this.last && Date.now() - this.lastAt < 1200) return; this.cancel();   // a double tap opens it once
    if (window.Lock?.on) { UI.toast(t('pkLock')); return; } const k = this.pref(); if (!k) { this.choose(s); return; } this.last = key; this.lastAt = Date.now();
    const app = this.name(k), out = () => { this.timer = 0; if (window.Lock?.on) { UI.toast(t('pkLock')); return; } if (document.hidden) return; let ok = false; try { ok = this.leave(this.url(k, s), k, s); } catch (e) { } if (!ok) { this.last = ''; this.link(k, s); } };
    if (s.kind === 'place') { this.note(`${t('pkWarn')} ${t('pkOpen', { app })}…`); this.timer = setTimeout(out, how.wait || 1100); } else { this.note(`${t('pkOpen', { app })}…`); if (how.wait) this.timer = setTimeout(out, how.wait); else out(); }
  },
  note(text) { $('#pkNote')?.remove(); const d = document.createElement('div'); d.id = 'pkNote'; d.setAttribute('role', 'alert'); d.innerHTML = `${PkI.chair}<span>${h(text)}</span>`; document.body.append(d); clearTimeout(this.tm); this.tm = setTimeout(() => d.remove(), 4500); },
  /** the browser did not let me open a new page: a big link instead */
  link(k, s) { const d = document.createElement('a'); $('#pkNote')?.remove(); d.id = 'pkNote'; d.href = this.url(k, s); d.target = '_blank'; d.rel = 'noopener'; d.innerHTML = `${PkI.go}<span>${h(t('pkLink', { app: this.name(k) }))}</span>`; (Park.isOpen() ? Park.el : document.body).append(d); d.focus(); clearTimeout(this.tm); this.tm = setTimeout(() => d.remove(), 30000); },
  choose(s) {
    const now = this.pref();
    UI.sheet(t('pkAppT'), `<p class="muted">${h(t('pkAppS'))}</p><div class="pkapps">${this.apps().map(k => `<button class="btn block" data-act="pk-app" data-k="${k}" aria-pressed="${k === now}">${PkI.go}<span>${h(this.name(k))}</span>${k === now ? ICON.check : ''}</button>`).join('')}</div>`, [{ label: t('close') }]); this.next = s || null;
  },
};
Act['pk-app'] = el => { Nav.set(el.dataset.k); const s = Nav.next; Nav.next = null; UI.closeSheet(); if (s) Nav.go(s); else UI.render(); };
Act['pk-nav'] = () => Nav.choose(null);
document.addEventListener('click', e => { if (Nav.timer && e.target.closest?.('button,a,[data-act]') && !e.target.closest('[data-act=pk-go],[data-act=pk-goog],[data-act=pk-chat]')) Nav.cancel(); }, true);
{ const go = UI.go; UI.go = function (tab) { if (tab !== UI.tab) Nav.cancel(); return go.apply(this, arguments); }; }

/* ---------- the parking places ---------- */
const Park = {
  el: null, at: null, all: [], state: '', view: 'map', map: null, layer: null, opts: null, goo: null, adding: false, sel: '', osm: null, google: false, job: 0,
  R: [500, 1000, 3000, 10000], FAR: 20000,
  isOpen() { return !!this.el?.classList.contains('show'); },
  tmp: 0, max: 60, total: 0,
  get r() { if (this.tmp) return this.tmp; const n = State.get().settings.parkR; return this.R.includes(n) ? n : 1000; },
  url() { return CMap.url().replace(/map$/, 'parking'); },
  async call(query, body) {
    const base = this.url(); if (!base) throw new Error('off'); let r, j = null;
    try { r = await Agent.fetchT(base + (query || ''), { method: body ? 'POST' : 'GET', headers: { ...Agent.headers(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }, 20000); } catch (e) { throw new Error('off'); }
    try { j = await r.json(); } catch (e) { } if (!r.ok || !j || !j.ok) { const e = new Error(j?.error || 'off'); e.server = !!j?.error; e.why = j?.why; e.near = j?.near; e.status = r.status; throw e; } return j;
  },
  /** everything that arrives is checked field by field */
  clean(s) {
    if (!s || typeof s !== 'object' || !Number.isFinite(s.lat) || !Number.isFinite(s.lon) || !CMap.inUae(s) || !['bay', 'place'].includes(s.kind) || !/^[odfm]-[\w-]{1,80}$/.test(String(s.id))) return null; const n = v => Math.max(0, Math.min(1e5, parseInt(v, 10) || 0));
    return { id: String(s.id), src: s.src, kind: s.kind, lat: s.lat, lon: s.lon, label: ['official', 'confirmed', 'bay', 'place', 'new'].includes(s.label) ? s.label : 'new', name: P2.str(L() === 'ar' && s.nameAr || s.name, 80), area: P2.str(s.area, 60), em: EMIRATES.includes(s.em) ? s.em : '', where: CMap.WHERE.concat('street').includes(s.where) ? s.where : '', entrance: P2.str(s.entrance, 60), floor: P2.str(s.floor, 30), landmark: P2.str(s.landmark, 80), bays: n(s.bays), ok: n(s.ok), bad: n(s.bad), updated: /^\d{4}-\d\d-\d\d/.test(s.updated || '') ? s.updated.slice(0, 10) : '', ds: P2.str(s.ds, 80), dsDate: P2.str(s.dsDate, 10), changed: s.changed === true, access: ['customers', 'permit'].includes(s.access) ? s.access : '' };
  },
  access(s) { return s.access ? t(s.access === 'permit' ? 'pkPerm' : 'pkCust') : ''; },
  title(s) { return s.name || t(s.kind === 'bay' ? 'pkBayN' : 'pkLot'); },
  far(km) { const m = km * 1000; return m < 950 ? t('pkM', { n: Math.max(10, Math.round(m / 10) * 10) }) : t('pkKm', { n: m < 9950 ? (m / 1000).toFixed(1).replace(/\.0$/, '') : Math.round(m / 1000) }); },
  span(m) { return m < 1000 ? t('pkM', { n: m }) : t('pkKm', { n: m / 1000 }); },
  /** the nearest places around a point, sorted by the real distance (worked out on the phone) */
  async near(p) {
    const j = await this.call(`?lat=${p.lat.toFixed(3)}&lon=${p.lon.toFixed(3)}&r=${this.FAR}`); this.osm = j.osm || null; this.google = j.google === true; this.total = +j.total || 0;
    return P2.arr(j.spots).map(s => this.clean(s)).filter(Boolean).map(s => ({ ...s, km: CMap.dist(p, s) })).sort((a, b) => a.km - b.km);
  },
  async find(q) { const j = await this.call('?q=' + encodeURIComponent(q.slice(0, 80))); return P2.arr(j.results).filter(x => x && Number.isFinite(x.lat) && Number.isFinite(x.lon) && CMap.inUae(x)).slice(0, 5).map(x => ({ name: P2.str(x.name, 80), area: P2.str(x.area, 80), lat: x.lat, lon: x.lon })).sort((a, b) => this.same(b.name, q) - this.same(a.name, q)).filter((x, i, l) => !l.slice(0, i).some(y => CMap.dist(x, y) < .4 && (Know.norm(x.name).includes(Know.norm(y.name)) || Know.norm(y.name).includes(Know.norm(x.name))))); },   // the exact name first; the mall and its own car park are one place
  /** what is shown: inside the distance, or the nearest ones when there is nothing */
  shown() { const inside = this.all.filter(s => s.km * 1000 <= this.r); return inside.length ? { l: inside, wide: false } : { l: this.all.slice(0, 5), wide: this.all.length > 0 }; },

  open(at) {
    if (!this.el) { const d = this.el = document.createElement('div'); d.id = 'pk'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); document.body.append(d); }
    this.el.setAttribute('aria-label', t('pkT')); this.el.classList.add('show'); document.body.classList.add('board-open'); Speech.stop(); this.adding = false; this.opts = this.goo = null; this.sel = '';
    this.el.innerHTML = `<div class="cmhead"><button class="iconbtn" data-act="pk-close" aria-label="${h(t('close'))}">✕</button><h1>${h(t('pkT'))}</h1><button class="iconbtn pkset" data-act="pk-nav" aria-label="${h(t('pkNav'))}">${PkI.gear}</button></div>
      <form class="pksearch" id="pkForm" role="search"><button type="submit" aria-label="${h(t('search'))}">${Easy.I.search}</button><input id="pkQ" dir="auto" maxlength="80" enterkeyhint="search" autocomplete="off" placeholder="${h(t('pkFind'))}" aria-label="${h(t('pkFind'))}"><button type="button" data-act="pk-mic" aria-label="${h(t('pkMic'))}">${ICON.mic}</button></form>
      <div class="pkbar"><button class="pkme" data-act="pk-me">${Easy.I.compass}<span>${h(t('pkMe'))}</span></button><div class="pkseg" role="group" aria-label="${h(t('pkMap'))} / ${h(t('pkList'))}"><button data-act="pk-view" data-v="map">${h(t('pkMap'))}</button><button data-act="pk-view" data-v="list">${h(t('pkList'))}</button></div></div>
      <div class="pkr" role="group" aria-label="${h(t('pkR'))}"></div>
      <div id="pkMapBox"><div id="pkMap" class="cmmap"><p class="cmwait">${h(t('cmLoading'))}</p></div><div id="pkCross" hidden aria-hidden="true">${ICON.pin || PkI.chair}</div></div><p id="pkLive" class="sr" role="status"></p><div id="pkBody"></div>`;
    $('#pkForm').addEventListener('submit', e => { e.preventDefault(); this.search($('#pkQ').value); });
    this.map = this.layer = null; this.marks(); CMap.leaflet().then(() => this.draw()).catch(() => { const m = $('#pkMap'); if (m && !this.map) m.innerHTML = `<p class="cmwait">${h(t('cmNoMap'))}</p>`; });
    if (at?.ask) { $('#pkQ').value = at.ask; this.search(at.ask); } else if (at) this.load(at); else this.me();
  },
  close() { if (!this.isOpen()) return; Nav.cancel(); this.job++; this.tmp = 0; this.max = 60; if (Mic.active) Mic.listen(); try { this.map?.remove(); } catch (e) { } this.map = this.layer = null; this.el.classList.remove('show'); this.el.innerHTML = ''; document.body.classList.remove('board-open'); UI.render(); },
  /** the distances. One from a sentence ("within 15 km") gets its own button until another one is tapped. */
  spans() { const l = [...new Set([...this.R, this.r])].sort((a, b) => a - b), e = $('.pkr', this.el); if (!e || e.dataset.l === l.join()) return; const on = e.contains(document.activeElement); e.dataset.l = l.join(); e.innerHTML = l.map(m => `<button data-act="pk-r" data-v="${m}">${h(this.span(m))}</button>`).join(''); if (on) $(`[data-v="${this.r}"]`, e)?.focus({ preventScroll: true }); },
  /** what a person must know before going there: a permit, only customers, or families say it changed */
  notes(s) { return [s.access ? this.access(s) : '', s.changed ? t('pkChanged') : ''].filter(Boolean); },
  marks() { if (!this.isOpen()) return; this.spans(); $$('.pkr button', this.el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === this.r)); $$('.pkseg button', this.el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === this.view)); $('.pkme', this.el).setAttribute('aria-pressed', !!this.at?.me); this.el.classList.toggle('list', this.view === 'list' && !this.adding); this.el.classList.toggle('adding', this.adding); },
  /** near me: the phone asks for the position. Without it: the person can search. */
  async me() { const j = ++this.job; this.redo = () => this.me(); this.state = 'loc'; this.opts = null; this.paint(); let p; try { p = await CMap.locate(); } catch (e) { if (j === this.job) { this.state = 'noloc'; this.at = null; this.all = []; this.paint(); this.draw(true); } return; } if (j !== this.job) return; if (!CMap.inUae(p)) { this.state = 'noloc'; this.at = null; this.all = []; this.paint(); UI.toast(t('cmNearOut'), 5000); return; } this.load({ ...p, me: true, name: '' }); },
  async load(at) { const j = ++this.job; this.redo = () => this.load(at); this.max = 60; this.at = at; this.state = 'load'; this.all = []; this.goo = this.opts = null; this.marks(); this.paint(); try { const l = await this.near(at); if (j !== this.job) return; this.all = l; this.state = 'ok'; } catch (e) { if (j !== this.job) return; this.state = 'off'; } this.paint(); this.draw(true); },
  async search(q) {
    q = String(q || '').trim(); if (q.length < 2) return; if (this.help(q)) return; $('#pkQ')?.blur(); const j = ++this.job; this.redo = () => this.search(q); this.state = 'load'; this.opts = null; this.paint(); let l; try { l = await this.find(q); } catch (e) { if (j === this.job) { this.state = 'off'; this.paint(); } return; } if (j !== this.job || !this.isOpen()) return;
    if (!l.length) { this.state = this.at ? 'ok' : ''; this.paint(); UI.toast(t('pkQnf', { place: q }), 5000); return; } if (l.length === 1 || this.same(l[0].name, q)) { this.load(l[0]); return; } this.opts = l; this.state = 'opts'; this.paint();
  },
  /** an emergency or "I am lost", also here: the help screen, and the words are not sent anywhere */
  help(x) { if (!Chat.isEmergency(x) && !Lost.heard(x)) return false; this.close(); UI.go('ask'); $('#askInput').value = x; Chat.voice = false; Act.send(); return true; },
  same(a, b) { return Know.norm(a) === Know.norm(b); },

  icon(s) { return `<i class="pki ${s.kind}" aria-hidden="true">${s.kind === 'bay' ? PkI.chair : PkI.build}</i>`; },
  /** one result: the whole row is the button that starts the navigation */
  row(s) {
    return `<article class="pkrow ${this.sel === s.id ? 'sel' : ''}" id="pk-${h(s.id)}"><button class="pkgo" data-act="pk-go" data-id="${h(s.id)}" aria-label="${h([t('pkGo'), this.title(s), this.far(s.km), t(s.kind === 'bay' ? 'pkBay' : 'pkPlace'), t('pkL_' + s.label), ...this.notes(s)].join('. '))}">${this.icon(s)}<span class="pkt"><b><bdi>${h(this.title(s))}</bdi></b><span class="pkd">${h([this.far(s.km), s.where ? this.where(s) : '', s.floor ? `${t('pkFloor')} ${s.floor}` : '', this.access(s)].filter(Boolean).join(' · '))}</span><span class="pkk ${s.kind}">${s.kind === 'bay' ? ICON.check : ICON.info}${h(t(s.kind === 'bay' ? 'pkBay' : 'pkPlace'))}</span><em class="pkl ${s.label}">${h(t('pkL_' + s.label))}</em>${s.changed ? `<em class="pkl new">${h(t('pkChanged'))}</em>` : ''}</span><span class="pkgob">${PkI.go}<span>${h(t('pkGo'))}</span></span></button><button class="pkinfo" data-act="pk-info" data-id="${h(s.id)}" aria-label="${h(t('pkInfo'))}: ${h(this.title(s))}">${ICON.info}</button></article>`;
  },
  where(s) { return s.where === 'street' ? '' : t('where_' + s.where); },
  /** draws the page and keeps the focus on the same button. Only the short line is read out, not the whole list. */
  paint() {
    const el = $('#pkBody'); if (!el) return; const a = document.activeElement, b = el.contains(a) && a.closest('[data-act]'), key = b && ['act', 'id', 'i', 'v'].filter(k => b.dataset[k] !== undefined).map(k => `[data-${k}="${CSS.escape(b.dataset[k])}"]`).join('');
    this.body(el); if (key) { const to = $(key, el) || $('h2, .pkhint, .pksum, [role=status]', el) || el; if (!to.matches('button')) to.tabIndex = -1; to.focus({ preventScroll: true }); }
    const live = $('#pkLive'), say = $('.pkhint, .pksum, .pkwait, .alert > div, h2', el)?.firstChild?.textContent || $('.pksum, .pkwait', el)?.textContent || ''; if (live && live.textContent !== say) live.textContent = say;
  },
  body(el) {
    this.marks(); const spin = x => `<div class="row pkwait" role="status"><span class="spin"></span><span>${h(t(x))}</span></div>`, add = `<button class="btn block" data-act="pk-add">${ICON.plus}<span>${h(t('pkAdd'))}</span></button>`;
    if (this.adding) { el.innerHTML = `<p class="pkhint">${h(this.hint || t('pkPin'))}</p><div class="pktwo"><button class="btn" data-act="pk-gps">${Easy.I.compass}<span>${h(t('cmHere'))}</span></button><button class="btn primary" data-act="pk-spot">${ICON.check}<span>${h(t('pkNext'))}</span></button></div><button class="btn block" data-act="pk-noadd">${h(t('cancel'))}</button>`; return; }
    if (this.state === 'loc' || this.state === 'load') { el.innerHTML = spin(this.state === 'loc' ? 'pkLoc' : 'cmLoading'); return; }
    if (this.state === 'opts') { el.innerHTML = `<h2 class="ezh pksum">${h(t('pkQmany'))}</h2><div class="ezlist">${this.opts.map((o, i) => `<button class="ezrow" data-act="pk-opt" data-i="${i}"><span class="ezi">${ICON.pin}</span><span class="ezt"><b dir="auto">${h(o.name)}</b><span dir="auto">${h(o.area)}</span></span><span class="chev">${ICON.chev}</span></button>`).join('')}</div>`; return; }
    if (this.state === 'off') { el.innerHTML = `<div class="alert warn">${ICON.info}<div>${h(t('pkOff'))}<div class="acts"><button class="btn" data-act="pk-again">${h(t('lostTry'))}</button></div></div></div>`; return; }
    const foot = `<p class="ezfoot">${h(t('pkFree'))}</p><button class="btn block pkold" data-act="pk-places">${ICON.lift || ICON.parking}<span>${h(t('pkMore'))}</span></button><p class="ezfoot">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>${this.osm?.at ? ' · ' + h(t('pkUpd', { date: fmtDate(String(this.osm.at).slice(0, 10), { abs: true, year: true }) })) : ''}</p>`;
    if (this.state === 'noloc' || !this.at) { el.innerHTML = `<div class="alert warn">${ICON.info}<div>${h(t('pkNoLoc'))}</div></div>${add}${foot}`; return; }
    const { l, wide } = this.shown();
    el.innerHTML = `<h2 class="ezh" dir="auto">${h(this.at.me ? t('pkMe') : this.at.name)}<em>${l.length}</em></h2><p class="pksum">${h(!l.length ? t('pkNoAll') : wide ? t('pkWider', { d: this.span(this.r) }) : this.all.length < this.total && l.length === this.all.length ? t('pkPlus', { n: l.length }) : t('pkN', { n: l.length }))}</p>${l.slice(0, this.max).map(s => this.row(s)).join('')}${l.length > this.max ? `<button class="btn block" data-act="pk-more">${h(t('pkMoreN'))}</button>` : ''}${this.google ? this.gooHTML() : ''}${add}${foot}`;
  },
  /* Google's places: never on or beside our map (it goes away while they are shown) and never kept (Google's rules), so a list of their own with Google's name */
  gooHTML() { const g = this.goo; if (!g) return `<button class="btn block" data-act="pk-goo">${PkI.build}<span>${h(t('pkGoo'))}</span></button>`; if (g === 'wait') return `<div class="row pkwait" role="status"><span class="spin"></span></div>`; return `<section class="pkgoo" aria-label="Google Maps"><h2 class="ezh"><span translate="no">Google Maps</span><em>${g.length}</em></h2>${g.length ? g.map((s, i) => `<article class="pkrow"><button class="pkgo" data-act="pk-goog" data-i="${i}">${this.icon(s)}<span class="pkt"><b><bdi>${h(s.name)}</bdi></b><span class="pkd" dir="auto">${h([this.far(s.km), s.area].filter(Boolean).join(' · '))}</span><span class="pkk place">${ICON.info}${h(t('pkPlace'))}</span><em class="pkl place">${h(t('pkL_place'))}</em></span><span class="pkgob">${PkI.go}<span>${h(t('pkGo'))}</span></span></button></article>`).join('') : `<p class="ezfoot">${h(t('pkGooNone'))}</p>`}</section>`; },
  async google_() { if (!this.at || this.goo === 'wait') return; const at = this.at, j = this.job; this.goo = 'wait'; this.view = 'list'; this.paint(); try { const l = await this.fromGoogle(at, Math.max(this.r, 1000)); if (j !== this.job) return; this.goo = l; } catch (e) { if (j !== this.job) return; this.goo = null; UI.toast(e.why === 'off' ? t('pkGooOff') : e.server ? e.message : t('pkOff'), 5000); } this.paint(); },
  async fromGoogle(at, r) { const j = await this.call('', { google: true, lat: +at.lat.toFixed(3), lon: +at.lon.toFixed(3), r }); return P2.arr(j.places).filter(x => x && Number.isFinite(x.lat) && Number.isFinite(x.lon)).slice(0, 20).map(x => ({ gid: P2.str(x.id, 300), kind: 'place', label: 'place', google: true, name: P2.str(x.name, 80), area: P2.str(x.area, 100), lat: x.lat, lon: x.lon, km: CMap.dist(at, x) })).sort((a, b) => a.km - b.km); },

  /** the map: a square with the wheelchair = the exact bay, a round building = only the place */
  draw(fit) {
    const LF = window.L; if (!this.isOpen() || !(LF && LF.map) || !$('#pkMap') || this.view === 'list' && !this.adding) return; const c = CMap.CENTER[Offers.em()] || CMap.CENTER['Abu Dhabi'];
    try {
      if (!this.map) { fit = true; $('#pkMap').innerHTML = ''; this.map = LF.map('pkMap', { zoomControl: true, zoomAnimation: false }).setView(this.at ? [this.at.lat, this.at.lon] : [c[0], c[1]], this.at ? 15 : c[2]); LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(this.map); try { this.map.attributionControl.setPrefix(''); } catch (e) { } this.layer = LF.layerGroup().addTo(this.map); }
      this.map.invalidateSize({ animate: false }); this.layer.clearLayers(); const { l } = this.shown();
      l.slice(0, 150).slice().reverse().forEach(s => { const name = `${this.title(s)}, ${[this.far(s.km), t(s.kind === 'bay' ? 'pkBay' : 'pkPlace'), ...this.notes(s)].join(', ')}`; LF.marker([s.lat, s.lon], { title: name, alt: name, keyboard: true, zIndexOffset: s.kind === 'bay' ? 500 : 0, icon: LF.divIcon({ className: 'pkpin ' + s.kind + (s.label === 'new' ? ' new' : ''), html: s.kind === 'bay' ? PkI.chair : PkI.build, iconSize: [44, 44], iconAnchor: [22, 22] }) }).addTo(this.layer).on('click', () => this.go(s.id)).getElement()?.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); this.go(s.id); } }); });
      if (this.at) LF.circleMarker([this.at.lat, this.at.lon], { radius: 8, color: '#fff', weight: 3, fillColor: '#1B5BE0', fillOpacity: 1, interactive: false }).addTo(this.layer);
      if (fit && !this.adding) { const pts = [...(this.at ? [[this.at.lat, this.at.lon]] : []), ...l.slice(0, 12).map(s => [s.lat, s.lon])]; if (pts.length > 1) this.map.fitBounds(LF.latLngBounds(pts).pad(.18), { maxZoom: 17, animate: false }); else if (this.at) this.map.setView([this.at.lat, this.at.lon], 15); }
      setTimeout(() => { try { this.map?.invalidateSize(); } catch (e) { } }, 60);
    } catch (e) { console.warn('parking map', e); }
  },
  get(id) { return this.all.find(s => s.id === id); },
  go(id) { const s = this.get(id); if (!s) return; this.sel = id; Nav.go(s); },
  votes() { const st = State.get(); return st.parkVotes || (st.parkVotes = {}); }, mine() { const st = State.get(); return st.parkMine || (st.parkMine = {}); },
  info(id) {
    const s = this.get(id); if (!s) return; const v = this.votes()[id], line = (k, x) => x ? `<div class="kv"><span>${h(k)}</span><b dir="auto">${h(x)}</b></div>` : '', from = s.src === 'osm' ? t('pkOsm') : s.ds ? [s.ds, s.dsDate].filter(Boolean).join(', ') : s.ok ? t(s.ok === 1 ? 'cmFam1' : 'cmFamN', { n: s.ok }) : '';
    UI.sheet(this.title(s), `<p class="pkk ${s.kind}">${s.kind === 'bay' ? ICON.check : ICON.info}${h(t(s.kind === 'bay' ? 'pkBay' : 'pkPlace'))}</p><p><em class="pkl ${s.label}">${h(t('pkL_' + s.label))}</em></p>${s.changed ? `<p class="cmdisp">${ICON.info}<span>${h(t('pkChanged'))}</span></p>` : ''}${line(t('cmAreaL'), s.area)}${line(t('cmWhere'), s.where ? this.where(s) : '')}${line(t('pkFloor'), s.floor)}${line(t('pkEnt'), s.entrance)}${line(t('pkMark'), s.landmark)}${s.bays ? `<p>${h(t('pkBays', { n: s.bays }))}</p>` : ''}${s.access ? `<p>${h(this.access(s))}</p>` : ''}<p class="small">${h(from)}</p>
      <div class="pkvote" role="group">${[['ok', 'pkOk'], ['wrong', 'pkWrong'], ['gone', 'pkGone']].map(([x, k]) => `<button class="btn" data-act="pk-vote" data-id="${h(id)}" data-v="${x}" aria-pressed="${v === x}">${x === 'ok' ? Offers.svg('up') : x === 'gone' ? Offers.svg('down') : ICON.pin}<span>${h(t(k))}</span></button>`).join('')}</div>${this.mine()[id] ? `<button class="btn block" data-act="pk-del" data-id="${h(id)}">${h(t('ofDel'))}</button>` : ''}<p class="ezfoot">${h(t('pkFree'))}</p>`,
      [{ label: `${t('pkGo')} · ${this.far(s.km)}`, cls: 'primary', onClick: () => { setTimeout(() => Nav.go(s), 60); } }]);
  },
  async vote(id, v) { if (this.voting) return; this.voting = true; const was = this.votes()[id]; try { const o = this.clean((await this.call('', { id, device: CMap.device(), vote: v })).spot); this.votes()[id] = v; State.save(); const i = this.all.findIndex(s => s.id === id); if (i >= 0) { if (o) this.all[i] = { ...o, km: this.all[i].km }; else this.all.splice(i, 1); } UI.closeSheet(); UI.toast(t('pkThanks')); if (this.adding) { this.sel = id; this.stopAdd(); } else { this.paint(); this.draw(); } this.focus(id); } catch (e) { if (was) this.votes()[id] = was; UI.toast(e.server ? e.message : t('pkOff'), 5000); } this.voting = false; },

  /* add a place: here (GPS) or with the pin in the middle of the map */
  focus(id) { setTimeout(() => { if (this.isOpen() && !UI.sheetOpen) $(`#pk-${CSS.escape(id)} .pkinfo`, this.el)?.focus({ preventScroll: true }); }, 60); },
  startAdd() { Nav.cancel(); this.adding = true; this.hint = ''; this.marks(); this.paint(); this.draw(); $('#pkCross').hidden = false; this.el.scrollTo(0, 0); if (this.map && this.at) this.map.setView([this.at.lat, this.at.lon], Math.max(17, this.map.getZoom())); },
  stopAdd() { this.adding = false; const c = $('#pkCross'); if (c) c.hidden = true; this.marks(); this.paint(); this.draw(true); },
  async gps() { this.hint = t('pkLoc'); this.paint(); try { const p = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(x => ok(x.coords), no, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 })); if (!this.adding) return; const at = { lat: p.latitude, lon: p.longitude }; if (!CMap.inUae(at)) { this.hint = t('cmNotUae'); this.paint(); return; } this.map?.setView([at.lat, at.lon], 19); if (p.accuracy > 25 || !this.map) { this.hint = t('pkGps'); if (this.map) { this.paint(); return; } } this.hint = ''; this.paint(); if (!this.map) this.form(at); } catch (e) { if (this.adding) { this.hint = t('pkNoLoc'); this.paint(); } } },
  spot() { if (!this.map) { UI.toast(t('cmNoMap'), 5000); return; } const c = this.map.getCenter(), at = { lat: Math.round(c.lat * 1e6) / 1e6, lon: Math.round(c.lng * 1e6) / 1e6 }; if (!CMap.inUae(at)) { UI.toast(t('cmNotUae')); return; } this.form(at); },
  form(at, v = { kind: '', where: '' }) {
    const o = v.o || {}, old = { pkName: o.name, pkFl: o.floor, pkEn: o.entrance, pkLm: o.landmark }; const pick = (k, ic) => `<button class="btn pkpick" data-k="${k}" aria-pressed="${v.kind === k}"><i class="pki ${k}">${ic}</i><span>${h(t('pkK' + k))}</span></button>`, f = (id, label, max) => `<div class="field"><label for="${id}">${h(label)}</label><input class="input" id="${id}" dir="auto" maxlength="${max}" value="${h(old[id] || '')}"></div>`;
    UI.sheet(t('pkAdd'), `<span class="lbl">${h(t('pkWhat'))}</span><div class="pkpicks">${pick('bay', PkI.chair)}${pick('place', PkI.build)}</div>${f('pkName', t('cmName'), 60)}<div class="field"><span class="lbl">${h(t('cmWhere'))}</span><div class="chips" id="pkWh">${CMap.WHERE.map(w => `<button class="chip ${v.where === w ? 'on' : ''}" data-w="${w}">${h(t('where_' + w))}</button>`).join('')}</div></div>${f('pkFl', t('pkFloor'), 20)}${f('pkEn', t('pkEnt'), 60)}${f('pkLm', t('pkMark'), 80)}<p class="ezsafe">${Easy.I.lock}<span>${h(t('pkPriv'))}</span></p>`,
      [{ label: t('cancel') }, { label: t('pkSend'), cls: 'primary', onClick: () => { this.send(at, v); return false; } }]);
    $$('#sheetBody .pkpick').forEach(b => b.addEventListener('click', () => { v.kind = b.dataset.k; $$('#sheetBody .pkpick').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    $('#pkWh').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; v.where = v.where === b.dataset.w ? '' : b.dataset.w; $$('#pkWh .chip').forEach(x => x.classList.toggle('on', x.dataset.w === v.where)); });
  },
  async send(at, v, force) {
    const val = id => $('#' + id)?.value.trim() || '', o = $('#sheetBody #pkName') ? { name: val('pkName'), floor: val('pkFl'), entrance: val('pkEn'), landmark: val('pkLm') } : v.o || {}; v.o = o;
    if (!v.kind) { UI.toast(t('pkWhat')); return; } if (v.kind === 'place' && o.name.length < 2) { UI.toast(t('needTitle')); return; } if (phoneSpots(Object.values(o).join('\n'), true).length) { UI.toast(t('sfNoPhone'), 5000); return; } if (this.sending) return; this.sending = true;
    try {
      const s = this.clean((await this.call('', { add: true, device: CMap.device(), em: this.emOf(at), kind: v.kind, lat: at.lat, lon: at.lon, where: v.where, ...o, ...(force ? { force: true } : {}) })).spot); if (!s) throw new Error('off');
      this.mine()[s.id] = 1; this.votes()[s.id] = 'ok'; State.save(); UI.closeSheet(); this.adding = false; $('#pkCross').hidden = true; if (!this.at) this.at = { ...at, name: this.title(s) }; this.all = [{ ...s, km: CMap.dist(this.at, s) }, ...this.all.filter(x => x.id !== s.id)].sort((a, b) => a.km - b.km); this.state = 'ok'; this.sel = s.id; UI.toast(t('ofSent')); this.paint(); this.draw(true); this.focus(s.id);
    } catch (e) {
      if (e.why === 'duplicate') { const l = P2.arr(e.near).map(x => this.clean(x)).filter(Boolean).slice(0, 4).map(x => ({ ...x, km: CMap.dist(at, x) })); l.forEach(x => { if (!this.get(x.id)) this.all.push({ ...x, km: CMap.dist(this.at || at, x) }); }); this.again = { at, v }; UI.sheet(t('pkDup'), `<div class="ezlist">${l.map(x => `<button class="ezrow" data-act="pk-vote" data-id="${h(x.id)}" data-v="ok"><span class="ezi">${PkI.chair}</span><span class="ezt"><b dir="auto">${h(this.title(x))}</b><span>${h(this.far(x.km))} · ${h(t('pkL_' + x.label))}</span></span></button>`).join('')}</div>`, [{ label: t('cancel') }, { label: t('pkDupNo'), cls: 'primary', onClick: () => { this.send(at, v, true); return false; } }]); }
      else { if (!$('#sheetBody #pkName') && e.why && e.why !== 'check') this.form(at, v); UI.toast(t({ contact: 'cmyNoC', medical: 'cmyNoM', name: 'cmyNoN', rude: 'cmyNoR', advert: 'cmyNoA', other: 'cmyNoO', check: 'cmyWait' }[e.why] || (e.status === 429 ? 'aiBusy' : 'pkOff')), 6000); }
    } finally { this.sending = false; }
  },
  /** the emirate by the nearest town. Al Ain, Liwa and Ruwais belong to Abu Dhabi, Hatta to Dubai. */
  emOf(at) { return [...Object.entries(CMap.CENTER), ['Abu Dhabi', [24.2075, 55.7447]], ['Abu Dhabi', [23.13, 53.77]], ['Abu Dhabi', [24.09, 52.73]], ['Dubai', [24.8, 56.12]]].map(([e, c]) => [e, CMap.dist(at, { lat: c[0], lon: c[1] })]).sort((a, b) => a[1] - b[1])[0][0]; },
  async del(id) { try { await this.call('', { id, device: CMap.device(), remove: true }); delete this.mine()[id]; delete this.votes()[id]; State.save(); this.all = this.all.filter(s => s.id !== id); UI.closeSheet(); UI.toast(t('ofRemoved')); this.paint(); this.draw(); } catch (e) { UI.toast(t('pkOff'), 5000); } },
  mic() { if (Mic.active) { Mic.listen(); return; } Mic.listen(x => { if (this.help(x) || Talk.stops(x)) return; if (/^(?:close|go back|back|exit|اغلق|أغلق|سكر|رجوع|ارجع)[.!]?$/i.test(x.trim())) { this.close(); return; } const q = this.asks?.(x) || null, w = q ? q.near : x; if (!q && x.trim().split(/\s+/).length > 6) { UI.toast(t('pkQnf', { place: x.slice(0, 40) }), 5000); return; } if (q?.r) this.setR(q.r); if (!w) { this.me(); return; } if ($('#pkQ')) $('#pkQ').value = w; this.search(w); }, () => $('[data-act=pk-mic]')?.classList.remove('on')); $('[data-act=pk-mic]')?.classList.toggle('on', Mic.active); },
  /** a distance from one sentence counts only now. The saved one changes with a tap on the page. */
  setR(m) { this.tmp = m > 0 ? Math.min(this.FAR, m) : 0; },
};
Object.assign(Act, {
  'pk-open': () => Park.open(), 'pk-close': () => Park.close(), 'pk-me': () => { if ($('#pkQ')) $('#pkQ').value = ''; Park.me(); }, 'pk-again': () => (Park.redo || (() => Park.me()))(), 'pk-more': () => { Park.max += 60; Park.paint(); }, 'pk-mic': () => Park.mic(),
  'pk-view': el => { Park.view = el.dataset.v; if (Park.view === 'map' && Park.goo) { Park.goo = null; Park.paint(); } Park.marks(); Park.draw(true); }, 'pk-r': el => { Park.tmp = 0; Park.max = 60; State.get().settings.parkR = +el.dataset.v; State.save(); Park.goo = null; Park.paint(); Park.draw(true); }, 'pk-opt': el => { const o = Park.opts?.[+el.dataset.i]; if (o) Park.load(o); },
  'pk-go': el => Park.go(el.dataset.id), 'pk-goog': el => Nav.go(P2.arr(Park.goo)[+el.dataset.i]), 'pk-goo': () => Park.google_(), 'pk-info': el => Park.info(el.dataset.id), 'pk-vote': el => Park.vote(el.dataset.id, el.dataset.v), 'pk-del': el => Park.del(el.dataset.id),
  'pk-add': () => Park.startAdd(), 'pk-noadd': () => { Park.stopAdd(); $('#pkBody [data-act=pk-add]')?.focus({ preventScroll: true }); }, 'pk-gps': () => Park.gps(), 'pk-spot': () => Park.spot(), 'pk-places': () => { Park.close(); CMap.open(); },
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && Park.isOpen() && !UI.sheetOpen && !$('#ecard.show, #lost.show, #mycard.show, #helpcard.show, #nowcard.show.over')) { if (Park.adding) Park.stopAdd(); else Park.close(); } });
