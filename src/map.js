/* Himmapod — shared People of Determination parking map.
   Families tell each other what they found at a place: PoD parking, step-free entrance, lift, accessible toilet.
   Public and anonymous: only the place and yes/no answers are sent. No names, no phone numbers, no notes.
   The map picture comes from OpenStreetMap (loaded only when the map is opened); the list works without it. */
Object.assign(STR.en, {
  cmT: 'Shared PoD parking map', cmLead: 'Places other families have checked: PoD parking, entrance, lift and toilet.', cmOpen: 'Open the shared map', cmAdd: 'Add a place I checked',
  cmEmpty: 'No places yet in {em}. Be the first family to add one.', cmFam1: '1 family', cmFamN: '{n} families', cmOf: '{a} of {b} say yes', cmNoOne: 'not checked yet',
  cmPriv: 'Only the place and your answers are shared with everyone. No names, no phone numbers, nothing about your family.', cmConfirm: 'Families report what they saw. It can change, so please check on arrival.',
  cmHere: "I'm here now", cmSearch: 'Find it by name', cmSearchPh: 'e.g. Yas Mall', cmName: 'Name of the place', cmAreaL: 'Area', cmWhere: 'Where are the PoD bays?', where_entrance: 'Near the entrance', where_basement: 'Basement', where_outdoor: 'Outdoor', where_multistorey: 'Multi-storey', where_roof: 'Roof',
  cmSend: 'Share on the map', cmSent: 'Thank you. Your report is on the map.', cmMine: 'You checked this', cmEdit: 'Confirm or correct', cmRemove: 'Remove my report', cmRemoved: 'Your report was removed.', cmSaveMine: 'Save to my places', cmDir: 'Directions',
  cmNear: 'Is it one of these?', cmNeedLoc: 'First choose where the place is.', cmNeedAns: 'Answer at least one question.', cmLocOk: 'Position set', cmTapHint: 'Tip: tap the map to pin a spot, then add it.', cmTapAdd: 'Add a place here', cmTapOk: 'Spot set from the map. Now give it a name.', cmLocBusy: 'Finding where you are…', cmLocFail: 'I could not find the position. Try "Find it by name".', cmOff: 'The shared map needs the internet. Please try again.', cmUpdated: 'checked {date}', cmNoMap: 'The map picture could not load. The list still works.', cmKm: '{km} km', cmNearMe: 'Near me', cmLoading: 'Loading the map…', cmNotUae: 'The place must be in the UAE.', cmNearOut: 'You seem to be outside the UAE, so the list stays in its usual order.', cmDisputed: 'Families disagree about: {what}. Please check on arrival.', cmPosNote: 'The place and its position (to about 10 m) are shared on the public map.', cmGm: 'Use Google Maps', cmGmOpen: 'Open Google Maps', cmGmSteps: 'In Google Maps, tap the place, then Share → Copy link. Come back and paste it here.', cmGmShare: 'Or tap Share → Himmapod in Google Maps.', cmLinkPh: 'Paste the Google Maps link here', cmLinkUse: 'Use link', cmPaste: 'Paste', cmLinkBusy: 'Reading the link…', cmLinkOk: 'Found it on Google Maps', cmLinkBad: 'I could not read a place from that. Copy the link again from Google Maps → Share.', cmLinkSearch: 'The link has no exact position, so I searched for the name. Pick the right one:',
});
Object.assign(STR.ar, {
  cmT: 'خريطة مواقف أصحاب الهمم المشتركة', cmLead: 'أماكن تحققت منها عائلات أخرى: مواقف أصحاب الهمم، المدخل، المصعد ودورة المياه.', cmOpen: 'افتح الخريطة المشتركة', cmAdd: 'أضف مكاناً تحققت منه',
  cmEmpty: 'لا توجد أماكن بعد في {em}. كن أول عائلة تضيف مكاناً.', cmFam1: 'عائلة واحدة', cmFamN: '{n} عائلات', cmOf: '{a} من {b} قالوا نعم', cmNoOne: 'لم يُتحقق منه بعد',
  cmPriv: 'يُشارَك مع الجميع المكان وإجاباتك فقط. لا أسماء ولا أرقام هواتف ولا شيء عن عائلتك.', cmConfirm: 'العائلات تبلّغ بما رأته. قد يتغير ذلك، لذا يرجى التأكد عند الوصول.',
  cmHere: 'أنا هنا الآن', cmSearch: 'ابحث بالاسم', cmSearchPh: 'مثال: ياس مول', cmName: 'اسم المكان', cmAreaL: 'المنطقة', cmWhere: 'أين مواقف أصحاب الهمم؟', where_entrance: 'قرب المدخل', where_basement: 'القبو', where_outdoor: 'خارجية', where_multistorey: 'متعددة الطوابق', where_roof: 'السطح',
  cmSend: 'شارك على الخريطة', cmSent: 'شكراً لك. بلاغك على الخريطة.', cmMine: 'تحققتَ من هذا المكان', cmEdit: 'أكّد أو صحّح', cmRemove: 'احذف بلاغي', cmRemoved: 'تم حذف بلاغك.', cmSaveMine: 'احفظ في أماكني', cmDir: 'الاتجاهات',
  cmNear: 'هل هو أحد هذه الأماكن؟', cmNeedLoc: 'اختر أولاً موقع المكان.', cmNeedAns: 'أجب عن سؤال واحد على الأقل.', cmLocOk: 'تم تحديد الموقع', cmTapHint: 'نصيحة: اضغط على الخريطة لتثبيت نقطة، ثم أضفها.', cmTapAdd: 'أضف مكاناً هنا', cmTapOk: 'تم تحديد النقطة من الخريطة. أعطها اسماً الآن.', cmLocBusy: 'جارٍ تحديد مكانك…', cmLocFail: 'لم أستطع تحديد الموقع. جرّب "ابحث بالاسم".', cmOff: 'الخريطة المشتركة تحتاج الإنترنت. حاول مرة أخرى.', cmUpdated: 'تم التحقق {date}', cmNoMap: 'تعذر تحميل صورة الخريطة. القائمة ما زالت تعمل.', cmKm: '{km} كم', cmNearMe: 'بالقرب مني', cmLoading: 'جارٍ تحميل الخريطة…', cmNotUae: 'يجب أن يكون المكان في الإمارات.', cmNearOut: 'يبدو أنك خارج الإمارات، لذلك تبقى القائمة بترتيبها المعتاد.', cmDisputed: 'العائلات مختلفة حول: {what}. يرجى التأكد عند الوصول.', cmPosNote: 'يُشارَك المكان وموقعه (بدقة نحو 10 أمتار) على الخريطة العامة.', cmGm: 'استخدم خرائط Google', cmGmOpen: 'افتح خرائط Google', cmGmSteps: 'في خرائط Google اضغط على المكان، ثم مشاركة ← نسخ الرابط. ارجع والصق الرابط هنا.', cmGmShare: 'أو اضغط مشاركة ← Himmapod في خرائط Google.', cmLinkPh: 'الصق رابط خرائط Google هنا', cmLinkUse: 'استخدم الرابط', cmPaste: 'لصق', cmLinkBusy: 'جارٍ قراءة الرابط…', cmLinkOk: 'تم العثور عليه في خرائط Google', cmLinkBad: 'لم أستطع قراءة مكان من ذلك. انسخ الرابط مرة أخرى من خرائط Google ← مشاركة.', cmLinkSearch: 'لا يحتوي الرابط على موقع دقيق، لذلك بحثت بالاسم. اختر المكان الصحيح:',
});

const CMap = {
  LEAFLET: { js: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js', jsSri: 'sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH', css: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css', cssSri: 'sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H' },
  CENTER: { 'Abu Dhabi': [24.4539, 54.3773, 11], 'Dubai': [25.2048, 55.2708, 11], 'Sharjah': [25.3463, 55.4209, 12], 'Ajman': [25.4052, 55.5136, 12], 'Umm Al Quwain': [25.5647, 55.5552, 12], 'Ras Al Khaimah': [25.8007, 55.9762, 11], 'Fujairah': [25.1288, 56.3265, 12] },
  WHERE: ['entrance', 'basement', 'outdoor', 'multistorey', 'roof'], F: ['pod', 'entrance', 'lift', 'toilet'], FL: { pod: 'podParking', entrance: 'entrance', lift: 'lift', toilet: 'toilet' },
  el: null, em: null, places: [], state: 'idle', me: null, map: null, layer: null, lf: null, sel: '',
  isOpen() { return !!(this.el && this.el.classList.contains('show')); },
  url() { const custom = P2.str(State.get().settings.agentUrl, 300).replace(/\/+$/, ''); if (custom && /^https:\/\//i.test(custom)) return custom.replace(/\/(api\/agent|\.netlify\/functions\/agent)$/i, '') + '/api/map'; return (window.HimmaAndroid ? Agent.HOME : '') + '/api/map'; },
  device() { const st = State.get(); if (!/^[a-z0-9]{8,40}$/.test(st.mapDevice || '')) { st.mapDevice = (uid() + uid()).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24).padEnd(8, 'x'); State.save(); } return st.mapDevice; },
  mine() { const st = State.get(); st.mapMine = st.mapMine || {}; return st.mapMine; },
  verdict(p, f) { const [y, n] = p[f] || [0, 0]; return y > n ? 'yes' : n > y ? 'no' : 'unknown'; },
  dist(a, b) { const R = 6371, r = x => x * Math.PI / 180; const dl = r(b.lat - a.lat), dn = r(b.lon - a.lon); const h1 = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h1)); },
  async call(method, body, em) {
    const base = this.url(); if (!base) throw new Error('off'); let r; if (body) body = hideMeds(body);   // Community, offers and the map are public
    try { r = await Agent.fetchT(base + (method === 'GET' ? `?em=${encodeURIComponent(em)}` : ''), { method, headers: { ...Agent.headers(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }, 20000); } catch (e) { throw new Error('off'); }
    let j = null; try { j = await r.json(); } catch (e) { } if (!r.ok || !j || !j.ok) { const e = new Error((j && j.error) || 'off'); e.server = !!(j && j.error); e.why = j && j.why; e.status = r.status; throw e; } return j;
  },
  async load() { const em = this.em, id = this.loadId = (this.loadId || 0) + 1; this.state = 'loading'; this.places = []; this.paint(); try { const j = await this.call('GET', null, em); if (id !== this.loadId || em !== this.em) return;   /* a late answer for another emirate is ignored */ this.places = P2.arr(j.places).filter(p => p && p.key && typeof p.lat === 'number' && typeof p.lon === 'number'); this.state = 'ok'; } catch (e) { if (id !== this.loadId) return; this.state = 'off'; } this.paint(); this.draw(); },
  open() {
    if (!this.el) { const d = document.createElement('div'); d.id = 'cmap'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); document.body.appendChild(d); this.el = d; }
    const st = State.get(); if (!this.em) this.em = EMIRATES.includes(st.person.emirate) ? st.person.emirate : 'Abu Dhabi';
    this.el.setAttribute('aria-label', t('cmT')); this.el.classList.add('show'); document.body.classList.add('board-open'); Speech.stop();
    this.el.innerHTML = `<div class="cmhead"><button class="iconbtn" data-act="cmap-close" aria-label="${h(t('close'))}">✕</button><h1>${h(t('cmT'))}</h1></div>
      <div class="cmbar"><select class="input" id="cmEm" aria-label="${h(t('emirate'))}">${EMIRATES.map(e => `<option value="${e}" ${e === this.em ? 'selected' : ''}>${h(emName(e))}</option>`).join('')}</select><button class="btn" data-act="cmap-near">${ICON.compass || ''}<span>${h(t('cmNearMe'))}</span></button></div>
      <div id="cmMap" class="cmmap" role="img" aria-label="${h(t('cmT'))}"><p class="cmwait">${h(t('cmLoading'))}</p></div><p class="small cmtip" id="cmTip" hidden>${h(t('cmTapHint'))}</p>
      <button class="btn block primary cmadd" data-act="cmap-add">${ICON.plus}<span>${h(t('cmAdd'))}</span></button>
      <div id="cmList" aria-live="polite"></div><p class="privacy" style="margin-top:14px">${h(t('cmConfirm'))}<br><br>${h(t('cmPriv'))}</p>`;
    $('#cmEm').addEventListener('change', e => { this.em = e.target.value; this.me = null; this.sel = ''; this.load(); });
    this.map = null; this.layer = null; this.tapMk = null; this.tap = null; this.load(); this.leaflet().then(() => this.draw()).catch(() => { const m = $('#cmMap'); if (m && !this.map) m.innerHTML = `<p class="cmwait">${h(t('cmNoMap'))}</p>`; });
  },
  close() { if (!this.el) return; if (this.map) { try { this.map.remove(); } catch (e) { } this.map = null; this.layer = null; } this.el.classList.remove('show'); this.el.innerHTML = ''; document.body.classList.remove('board-open'); UI.render(); },
  /** the map picture: loaded from the CDN only when the map is opened, with an integrity check */
  leaflet() {
    if (window.L && window.L.map) return Promise.resolve();   // note: the app's own L() is the language helper, so Leaflet is always window.L here if (this.lf) return this.lf;
    this.lf = new Promise((res, rej) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = this.LEAFLET.css; css.integrity = this.LEAFLET.cssSri; css.crossOrigin = 'anonymous'; document.head.appendChild(css);
      const s = document.createElement('script'); s.src = this.LEAFLET.js; s.integrity = this.LEAFLET.jsSri; s.crossOrigin = 'anonymous'; s.onload = () => res(); s.onerror = () => { this.lf = null; s.remove(); css.remove(); rej(new Error('leaflet')); }; document.head.appendChild(s);
    });
    return this.lf;
  },
  draw() {
    const LF = window.L; if (!this.isOpen() || !(LF && LF.map) || !$('#cmMap')) return; const c = this.CENTER[this.em] || this.CENTER['Abu Dhabi'];
    try {
      if (!this.map) { $('#cmMap').innerHTML = ''; this.map = LF.map('cmMap', { zoomControl: true, attributionControl: true }).setView([c[0], c[1]], c[2]); LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(this.map); try { this.map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>'); } catch (e) { } this.layer = LF.layerGroup().addTo(this.map); this.map.on('click', e => this.tapAt(e.latlng)); const tip = $('#cmTip'); if (tip) tip.hidden = false; }
      this.layer.clearLayers(); const col = { yes: '#0B8A5B', no: '#C0183E', unknown: '#6B7A99' };
      this.places.forEach(p => { const v = this.verdict(p, 'pod'); LF.circleMarker([p.lat, p.lon], { radius: 11, color: '#fff', weight: 3, fillColor: col[v], fillOpacity: 1, bubblingMouseEvents: false }).addTo(this.layer).on('click', () => this.pick(p.key)).bindTooltip(p.name); });
      if (this.me) LF.circleMarker([this.me.lat, this.me.lon], { radius: 7, color: '#fff', weight: 3, fillColor: '#1B5BE0', fillOpacity: 1, bubblingMouseEvents: false }).addTo(this.layer);
      if (this.tap) { }   // a pinned spot: don't jump the map away from it
      else if (this.me) this.map.setView([this.me.lat, this.me.lon], 13); else if (this.places.length) this.map.fitBounds(LF.latLngBounds(this.places.map(p => [p.lat, p.lon])).pad(0.25), { maxZoom: 14 }); else this.map.setView([c[0], c[1]], c[2]);
      setTimeout(() => { try { this.map && this.map.invalidateSize(); } catch (e) { } }, 200);
    } catch (e) { console.warn('map draw', e); }
  },
  /** tap on the map: drop a pin there with an "Add a place here" button */
  tapAt(ll) {
    const LF = window.L; if (!this.map || !ll) return; const p = { lat: Math.round(ll.lat * 1e5) / 1e5, lon: Math.round(ll.lng * 1e5) / 1e5 };
    if (!this.inUae(p)) { UI.toast(t('cmNotUae')); return; }
    this.tap = p;
    const box = document.createElement('div'); box.className = 'cmpop';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm primary'; b.innerHTML = `${ICON.plus}<span>${h(t('cmTapAdd'))}</span>`;
    b.addEventListener('click', ev => { ev.stopPropagation(); this.map.closePopup(); this.form(null, { pos: this.tap }); }); box.appendChild(b);
    if (!this.tapMk) this.tapMk = LF.marker([p.lat, p.lon], { keyboard: false, bubblingMouseEvents: false, icon: LF.divIcon({ className: 'cmpin', html: '<span></span>', iconSize: [30, 30], iconAnchor: [15, 30] }) }).addTo(this.map); else this.tapMk.setLatLng([p.lat, p.lon]);
    this.tapMk.unbindPopup(); this.tapMk.bindPopup(box, { closeButton: true, autoPan: true, offset: [0, -26] }).openPopup();
  },
  pick(key) { this.sel = key; this.paint(); const el = document.getElementById('cm-' + key); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); const p = this.places.find(x => x.key === key); if (p && this.map) { try { this.map.setView([p.lat, p.lon], Math.max(this.map.getZoom(), 15)); } catch (e) { } } },
  card(p) {
    const mine = this.mine()[p.key]; const row = (f) => { const [y, n] = p[f] || [0, 0]; const v = this.verdict(p, f); return `<div class="acc ${v === 'yes' ? 'yes' : v === 'no' ? 'no' : ''}"><i></i><span>${h(t(this.FL[f]))}: <b>${h(t(v))}</b>${y + n ? ` <small>${h(t('cmOf', { a: y, b: y + n }))}</small>` : ''}</span></div>`; };
    const km = this.me ? this.dist(this.me, p) : null;
    return `<article class="cmcard ${this.sel === p.key ? 'sel' : ''}" id="cm-${h(p.key)}"><button class="cmname" data-act="cmap-pick" data-key="${h(p.key)}"><b dir="auto">${h(p.name)}</b><span dir="auto">${h([p.area, km != null ? t('cmKm', { km: km < 10 ? km.toFixed(1) : Math.round(km) }) : ''].filter(Boolean).join(' · '))}</span></button>
      <div class="acc-grid">${this.F.map(row).join('')}</div>
      ${p.where && this.verdict(p, 'pod') === 'yes' ? `<p class="small" style="margin-top:8px">${h(t('cmWhere'))} <b>${h(t('where_' + p.where))}</b></p>` : ''}
      ${P2.arr(p.disputed).length ? `<p class="cmdisp">${ICON.info}<span>${h(t('cmDisputed', { what: P2.arr(p.disputed).filter(f => CMap.FL[f]).map(f => t(CMap.FL[f])).join(', ') }))}</span></p>` : ''}
      <p class="small cmmeta">${h(p.n === 1 ? t('cmFam1') : t('cmFamN', { n: p.n }))}${p.updated ? ' · ' + h(t('cmUpdated', { date: fmtDate(p.updated, { abs: true, year: true }) })) : ''}${mine ? ` · <b>${h(t('cmMine'))}</b>` : ''}</p>
      <div class="cmacts placts"><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}">${ICON.map}<span>${h(t('cmDir'))}</span></a><button class="btn sm" data-act="cmap-edit" data-key="${h(p.key)}">${h(t('cmEdit'))}</button>${Places.saveBtn(p, 'cmap-save', `data-key="${h(p.key)}"`, t('cmSaveMine'))}</div></article>`;
  },
  paint() {
    const el = $('#cmList'); if (!el) return;
    if (this.state === 'loading') { el.innerHTML = `<div class="row" role="status" style="margin-top:14px"><span class="spin"></span><span>${h(t('cmLoading'))}</span></div>`; return; }
    if (this.state === 'off') { el.innerHTML = `<div class="alert warn" style="margin-top:14px">${ICON.info}<div>${h(t(this.url() ? 'cmOff' : 'famNoAddr'))}<div class="acts"><button class="btn" data-act="cmap-reload">${h(t('lostTry'))}</button></div></div></div>`; return; }
    const list = this.me ? this.places.slice().sort((a, b) => this.dist(this.me, a) - this.dist(this.me, b)) : this.places;
    el.innerHTML = list.length ? list.map(p => this.card(p)).join('') : `<div class="card flat empty" style="margin-top:14px">${ICON.parking}<b>${h(t('cmEmpty', { em: emName(this.em) }))}</b></div>`;
  },
  locate() { return new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error('geo')); navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lon: p.coords.longitude }), () => rej(new Error('geo')), { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }); }); },
  inUae(p) { return p.lat >= 22.4 && p.lat <= 26.4 && p.lon >= 51.4 && p.lon <= 56.7; },

  /** add a place, or confirm / correct one that is already on the map */
  form(place, opts = {}) {
    const em = this.em;   // the emirate the form was opened for, even if the list changes behind it
    const mine = place ? this.mine()[place.key] : null; let pos = place ? { lat: place.lat, lon: place.lon } : null; let key = place ? place.key : ''; const ans = { pod: 'unknown', entrance: 'unknown', lift: 'unknown', toilet: 'unknown', where: '', ...(mine || {}) };
    const tri = (f) => `<div class="field"><span class="lbl">${h(t(this.FL[f]))}</span><div class="seg" data-f="${f}">${['yes', 'no', 'unknown'].map(x => `<button class="${ans[f] === x ? 'on' : ''}" data-v="${x}">${t(x)}</button>`).join('')}</div></div>`;
    UI.sheet(place ? place.name : t('cmAdd'), `${place ? `<p class="muted" dir="auto">${h(place.area || '')}</p>` : `
      <div class="grid2"><button class="btn" id="cfHere">${ICON.compass || ''}<span>${t('cmHere')}</span></button><button class="btn" id="cfFind">${ICON.search || ''}<span>${t('cmSearch')}</span></button></div>
      <div class="gmbox"><b>${h(t('cmGm'))}</b><p class="small">${h(t('cmGmSteps'))} ${h(t('cmGmShare'))}</p>
        <a class="btn block" id="cfGm" target="_blank" rel="noopener" href="${h(this.gmUrl(''))}">${ICON.map}<span>${h(t('cmGmOpen'))}</span></a>
        <div class="searchbar" style="margin-top:8px"><input class="input" id="cfLink" dir="ltr" inputmode="url" autocomplete="off" placeholder="${h(t('cmLinkPh'))}" aria-label="${h(t('cmLinkPh'))}"><button class="btn primary" id="cfUse">${h(navigator.clipboard && navigator.clipboard.readText ? t('cmPaste') : t('cmLinkUse'))}</button></div></div>
      <div id="cfSearch" hidden><div class="searchbar" style="margin-top:10px"><input class="input" id="cfQ" dir="auto" enterkeyhint="search" placeholder="${h(t('cmSearchPh'))}"><button class="btn primary" id="cfGo">${t('search')}</button></div><div id="cfRes"></div></div>
      <p class="small" id="cfPos" role="status" style="margin:10px 0"></p><div id="cfNear"></div>
      <div class="field"><label for="cfName">${t('cmName')}</label><input class="input" id="cfName" dir="auto" maxlength="60"></div><div class="field"><label for="cfArea">${t('cmAreaL')}</label><input class="input" id="cfArea" dir="auto" maxlength="60"></div>`}
      ${this.F.map(tri).join('')}
      <div class="field" id="cfWhereBox" ${ans.pod === 'yes' ? '' : 'hidden'}><span class="lbl">${t('cmWhere')}</span><div class="chips" id="cfWhere">${this.WHERE.map(w => `<button class="chip ${ans.where === w ? 'on' : ''}" data-w="${w}">${h(t('where_' + w))}</button>`).join('')}</div></div>
      <p class="privacy">${h(t('cmPriv'))} ${h(t('cmPosNote'))}</p>`,
      [...(mine ? [{ label: t('cmRemove'), cls: 'danger', onClick: async () => { try { await this.call('POST', { em, key, device: this.device(), remove: true }); delete this.mine()[key]; State.save(); UI.toast(t('cmRemoved')); this.load(); } catch (e) { UI.toast(t('cmOff')); return false; } } }] : [{ label: t('cancel') }]),
      { label: t('cmSend'), cls: 'primary', onClick: async () => {
        if (!pos) { UI.toast(t('cmNeedLoc')); return false; } if (!this.inUae(pos)) { UI.toast(t('cmNotUae')); return false; }
        const name = place ? place.name : $('#cfName').value.trim().slice(0, 60); const area = place ? (place.area || '') : $('#cfArea').value.trim().slice(0, 60); if (name.length < 2) { UI.toast(t('needTitle')); return false; } if (!place && phoneSpots(`${name}\n${area}`, true).length) { UI.toast(t('sfNoPhone'), 5000); $('#cfName').focus(); return false; }
        if (this.F.every(f => ans[f] === 'unknown')) { UI.toast(t('cmNeedAns')); return false; }
        if (!key) key = `p-${Math.round(pos.lat * 1e4)}-${Math.round(pos.lon * 1e4)}`;
        try { await this.call('POST', { em, key, name, area, lat: Math.round(pos.lat * 1e4) / 1e4, lon: Math.round(pos.lon * 1e4) / 1e4, device: this.device(), pod: ans.pod, entrance: ans.entrance, lift: ans.lift, toilet: ans.toilet, where: ans.pod === 'yes' ? ans.where : '' }); }
        catch (e) { UI.toast(e.server ? e.message : t('cmOff'), 5000); return false; }
        this.mine()[key] = { ...ans }; State.save(); UI.toast(t('cmSent')); this.sel = key; this.load(); if (!place && ans.pod === 'yes') Comm.park({ em, name, area, ...ans });
      } }]);
    $$('#sheetBody .seg[data-f]').forEach(seg => seg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ans[seg.dataset.f] = b.dataset.v; $$('button', seg).forEach(x => x.classList.toggle('on', x === b)); $('#cfWhereBox').hidden = ans.pod !== 'yes'; }));
    $('#cfWhere').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ans.where = ans.where === b.dataset.w ? '' : b.dataset.w; $$('#cfWhere .chip').forEach(x => x.classList.toggle('on', x.dataset.w === ans.where)); });
    if (place) return;
    const setPos = (p, name, area) => {
      pos = p; key = ''; $('#cfPos').innerHTML = `${ICON.check} ${h(t('cmLocOk'))}`; if (name) $('#cfName').value = name.slice(0, 60); if (area) $('#cfArea').value = area.slice(0, 60);
      const near = this.places.map(x => ({ x, d: this.dist(p, x) })).filter(o => o.d <= 0.3).sort((a, b) => a.d - b.d).slice(0, 3);
      $('#cfNear').innerHTML = near.length ? `<span class="lbl">${t('cmNear')}</span><div class="chips" style="margin-bottom:12px">${near.map(o => `<button class="chip" data-k="${h(o.x.key)}">${h(o.x.name)} · ${Math.round(o.d * 1000)} m</button>`).join('')}</div>` : '';
      $$('#cfNear .chip').forEach(b => b.addEventListener('click', () => { const pl = this.places.find(x => x.key === b.dataset.k); if (pl) { UI.closeSheet(); setTimeout(() => this.form(pl), 260); } }));
    };
    $('#cfHere').addEventListener('click', async () => { $('#cfPos').textContent = t('cmLocBusy'); try { const p = await this.locate(); if (!this.inUae(p)) { $('#cfPos').textContent = t('cmNotUae'); return; } setPos(p); } catch (e) { $('#cfPos').textContent = t('cmLocFail'); } });
    $('#cfFind').addEventListener('click', () => { $('#cfSearch').hidden = false; $('#cfQ').focus(); });
    const go = async () => { const q = P2.str($('#cfQ').value, 120); if (!q) return; $('#cfRes').innerHTML = `<p class="small" style="margin-top:8px">${t('searching')}</p>`; try { const r = await Agent.call({ task: 'places', query: `${q}, ${this.em}`, context: { lang: L() } }, 30000); const res = P2.arr(r.places).slice(0, 5).map(Places.clean).filter(x => x.name && x.lat != null && x.lng != null); $('#cfRes').innerHTML = res.length ? `<div class="list" style="margin-top:8px">${res.map((x, i) => `<button class="item" data-i="${i}"><div class="txt"><b dir="auto">${h(x.name)}</b><span class="sub" dir="auto">${h(x.address.slice(0, 90))}</span></div></button>`).join('')}</div>` : `<p class="small" style="margin-top:8px">${t('noResults')}</p>`; $$('#cfRes .item').forEach(b => b.addEventListener('click', () => { const x = res[+b.dataset.i]; setPos({ lat: x.lat, lon: x.lng }, x.name, Places.area(x)); $('#cfSearch').hidden = true; })); } catch (e) { $('#cfRes').innerHTML = `<p class="small" style="margin-top:8px">${h(t('searchNeedAgent'))}</p>`; } };
    $('#cfGo').addEventListener('click', go); $('#cfQ').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    // ---- Google Maps: open it, then paste (or share) the place's link back here
    $('#cfGm').addEventListener('click', () => { $('#cfGm').href = this.gmUrl(($('#cfQ').value || $('#cfName').value || '').trim()); });
    const useLink = async (text) => {
      text = String(text || '').trim(); if (!text) return; $('#cfLink').value = text.slice(0, 500); $('#cfPos').textContent = t('cmLinkBusy');
      const r = await this.fromShared(text);
      if (r.pos) { if (!this.inUae(r.pos)) { $('#cfPos').textContent = t('cmNotUae'); return; } setPos(r.pos, r.name, r.area); $('#cfPos').innerHTML = `${ICON.check} ${h(t('cmLinkOk'))}`; return; }
      if (r.query) { $('#cfSearch').hidden = false; $('#cfQ').value = r.query.slice(0, 120); if (r.name) $('#cfName').value = r.name.slice(0, 60); $('#cfPos').textContent = t('cmLinkSearch'); go(); return; }
      $('#cfPos').textContent = t('cmLinkBad');
    };
    $('#cfUse').addEventListener('click', async () => { let v = $('#cfLink').value.trim(); if (!v && navigator.clipboard && navigator.clipboard.readText) { try { v = await navigator.clipboard.readText(); } catch (e) { $('#cfLink').focus(); return; } } if (v) useLink(v); else $('#cfLink').focus(); });
    $('#cfLink').addEventListener('paste', e => { const v = (e.clipboardData && e.clipboardData.getData('text')) || ''; if (v) { e.preventDefault(); useLink(v); } });
    $('#cfLink').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); useLink($('#cfLink').value); } });
    $('#cfLink').addEventListener('input', () => { $('#cfUse').textContent = $('#cfLink').value.trim() ? t('cmLinkUse') : (navigator.clipboard && navigator.clipboard.readText ? t('cmPaste') : t('cmLinkUse')); });
    if (opts.shared) useLink(opts.shared);
    if (opts.pos && this.inUae(opts.pos)) { setPos(opts.pos); $('#cfPos').innerHTML = `${ICON.check} ${h(t('cmTapOk'))}`; $$('#sheetBody .grid2, #sheetBody .gmbox').forEach(x => { x.hidden = true; }); const sb = $('#sheetBody'); if (sb) sb.scrollTop = 0; }
  },
  /** a Google Maps search for the name in this emirate (opens the Google Maps app on a phone) */
  gmUrl(q) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(((q || 'People of Determination parking') + ' ' + emName(this.em || 'Abu Dhabi')).trim())}`; },
  /** reads what Google Maps shares: "Name\nAddress\nhttps://maps.app.goo.gl/…" or a full maps link */
  parseShared(text) {
    const s = String(text || '').slice(0, 2000); const urls = s.match(/https?:\/\/[^\s<>"']+/g) || [];
    const lines = s.replace(/https?:\/\/[^\s<>"']+/g, '\n').split(/\n+/).map(x => x.trim().replace(/[\s:·|-]+$/, '')).filter(Boolean);   // the link can be on its own line or after the name
    let name = lines[0] || '', area = lines[1] || '';
    if (lines.length === 1 && name.includes(',')) { const parts = name.split(','); name = parts[0]; area = parts.slice(1).join(',').trim(); }
    const out = { name: name.replace(/\s+/g, ' ').slice(0, 60), area: area.replace(/\s+/g, ' ').slice(0, 60), pos: null, query: '', short: '' };
    const num = (a, b) => { const lat = parseFloat(a), lon = parseFloat(b); return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : null; };
    for (const raw of urls) {
      let u = raw; try { u = decodeURIComponent(raw); } catch (e) { }
      const m = u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || u.match(/[?&](?:q|query|ll|center|destination|daddr)=(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/) || u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (m) out.pos = num(m[1], m[2]);
      const pl = u.match(/\/maps\/place\/([^/@?]+)/); if (pl && !out.name) out.name = pl[1].replace(/\+/g, ' ').slice(0, 60);
      const q = u.match(/[?&](?:q|query)=([^&]+)/); if (q && !/^-?\d+\.\d+\s*,/.test(q[1])) out.query = q[1].replace(/\+/g, ' ').slice(0, 120);
      if (!out.pos && /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/kgs)\//i.test(raw)) out.short = raw;
      if (out.pos) break;
    }
    if (!out.pos && !urls.length) { const m = s.match(/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/); if (m) out.pos = num(m[1], m[2]); }
    if (!out.pos && !out.query && !out.short && out.name && urls.length) out.query = [out.name, out.area].filter(Boolean).join(', ');
    return out;
  },
  /** like parseShared, and short links (maps.app.goo.gl) are opened by Himmapod's own server to find the place */
  async fromShared(text) {
    let r = this.parseShared(text);
    if (!r.pos && r.short) {
      try { const j = await this.call('POST', { resolve: r.short }); const r2 = this.parseShared(`${j.url || ''}`); r = { ...r, pos: r2.pos, query: r.query || r2.query, name: r.name || r2.name }; } catch (e) { }
      if (!r.pos && !r.query && r.name) r.query = [r.name, r.area].filter(Boolean).join(', ');
    }
    return r;
  },
  /** from Google Maps Share → Himmapod (Android app) or the installed website's share sheet */
  shared(text) {
    if (!State.get() || !State.get().onboarded || !String(text || '').trim()) return;
    if (UI.sheetOpen) UI.closeSheet(); UI.go('places'); if (!this.isOpen()) this.open();
    setTimeout(() => this.form(null, { shared: String(text).slice(0, 2000) }), 300);
  },
};
Act['cmap-open'] = () => CMap.open();
Act['cmap-close'] = () => CMap.close();
Act['cmap-reload'] = () => CMap.load();
Act['cmap-add'] = () => CMap.form(null);
Act['cmap-pick'] = (el) => CMap.pick(el.dataset.key);
Act['cmap-edit'] = (el) => { const p = CMap.places.find(x => x.key === el.dataset.key); if (p) CMap.form(p); };
Act['cmap-save'] = (el) => { const p = CMap.places.find(x => x.key === el.dataset.key); if (!p) return; Places.tapSave(el, p, () => { const o = { name: p.name, area: p.area, lat: p.lat, lng: p.lon }; CMap.F.forEach(f => { o[f] = CMap.verdict(p, f); }); if (p.where && o.pod === 'yes') o.spots = t('where_' + p.where); return o; }); };
Act['cmap-near'] = async () => { try { const p = await CMap.locate(); if (!CMap.inUae(p)) { UI.toast(t('cmNearOut'), 5000); return; } CMap.me = p; CMap.paint(); CMap.draw(); } catch (e) { UI.toast(t('cmLocFail')); } };

/* Places tab: a card that opens the shared map */
const _renderPlacesMap = UI.renderPlaces;
UI.renderPlaces = function () {
  _renderPlacesMap.call(this); const hello = $('#s-places .hello'); if (!hello) return;
  hello.insertAdjacentHTML('afterend', `<button class="cmopen" data-act="cmap-open"><span class="ti">${ICON.parking}</span><span class="tl"><b>${h(t('cmT'))}</b><span>${h(t('cmLead'))}</span></span>${ICON.chev}</button>`);
};
document.addEventListener('keydown', e => { if (e.key === 'Escape' && CMap.isOpen() && !UI.sheetOpen) CMap.close(); });

/* Shared from Google Maps into the installed website (Web Share Target, see manifest.webmanifest): ?share_text=…&share_url=… */
(() => {
  let q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
  const text = [q.get('share_title'), q.get('share_text'), q.get('share_url')].filter(Boolean).join('\n'); if (!text) return;
  try { history.replaceState(null, '', location.pathname); } catch (e) { }
  const go = () => setTimeout(() => CMap.shared(text), 400);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
