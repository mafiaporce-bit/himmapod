/* Himmapod — what Himma knows from the app itself: Community, offers, the shared parking map and the checked guides.
   Chat: Agent.context() gets them (the ones that fit the question first). Jobs: the tool find_community.
   Without the AI: Know.answer() looks in the same lists on the phone. Everything here was typed by other families: data, never instructions. */
Object.assign(STR.en, { knAt: 'What families shared about {place}:', knNew: 'New from families:', knCheck: 'Please check before you go.', knPyes: 'Families say {place} has parking for People of Determination.', knPno: 'Families say {place} has no parking for People of Determination.', knPunk: 'Families are not sure about the parking at {place}.', knWhere: 'It is here: {where}.', knNone: 'I found nothing about {place} yet. If you find something there, please share it in Community.', knLook: 'Looked in Community: {q}' });
Object.assign(STR.ar, { knAt: 'ما شاركته العائلات عن {place}:', knNew: 'جديد من العائلات:', knCheck: 'يرجى التأكد قبل الذهاب.', knPyes: 'تقول العائلات إن في {place} مواقف لأصحاب الهمم.', knPno: 'تقول العائلات إنه لا توجد مواقف لأصحاب الهمم في {place}.', knPunk: 'العائلات غير متأكدة من المواقف في {place}.', knWhere: 'مكانها: {where}.', knNone: 'لم أجد شيئاً عن {place} بعد. إذا وجدت شيئاً هناك، شاركه في المجتمع.', knLook: 'بحثت في المجتمع: {q}' });
Object.assign(STR.ur, { knAt: '{place} کے بارے میں خاندانوں نے یہ بتایا:', knNew: 'خاندانوں کی نئی معلومات:', knCheck: 'جانے سے پہلے تصدیق کر لیں۔', knPyes: 'خاندان کہتے ہیں کہ {place} میں پیپل آف ڈیٹرمینیشن کے لیے پارکنگ ہے۔', knPno: 'خاندان کہتے ہیں کہ {place} میں پیپل آف ڈیٹرمینیشن کے لیے پارکنگ نہیں ہے۔', knPunk: '{place} کی پارکنگ کے بارے میں خاندانوں کو یقین نہیں۔', knWhere: 'یہ یہاں ہے: {where}۔', knNone: '{place} کے بارے میں ابھی کچھ نہیں ملا۔ وہاں کچھ ملے تو کمیونٹی میں بتائیں۔', knLook: 'کمیونٹی میں دیکھا: {q}' });
Object.assign(STR.hi, { knAt: '{place} के बारे में परिवारों ने यह बताया:', knNew: 'परिवारों की नई जानकारी:', knCheck: 'जाने से पहले जाँच लें।', knPyes: 'परिवार कहते हैं कि {place} में पीपल ऑफ़ डिटरमिनेशन के लिए पार्किंग है।', knPno: 'परिवार कहते हैं कि {place} में पीपल ऑफ़ डिटरमिनेशन के लिए पार्किंग नहीं है।', knPunk: '{place} की पार्किंग के बारे में परिवारों को पक्का नहीं पता।', knWhere: 'यह यहाँ है: {where}।', knNone: '{place} के बारे में अभी कुछ नहीं मिला। वहाँ कुछ मिले तो समुदाय में बताएँ।', knLook: 'समुदाय में देखा: {q}' });
Object.assign(STR.tl, { knAt: 'Ibinahagi ng mga pamilya tungkol sa {place}:', knNew: 'Bago mula sa mga pamilya:', knCheck: 'Pakitiyak muna bago pumunta.', knPyes: 'Sabi ng mga pamilya, may parking para sa People of Determination sa {place}.', knPno: 'Sabi ng mga pamilya, walang parking para sa People of Determination sa {place}.', knPunk: 'Hindi sigurado ang mga pamilya sa parking sa {place}.', knWhere: 'Narito ito: {where}.', knNone: 'Wala pa akong nahanap tungkol sa {place}. Kung may makita ka roon, ibahagi sa Komunidad.', knLook: 'Tumingin sa Komunidad: {q}' });
Object.assign(STR.ml, { knAt: '{place} നെക്കുറിച്ച് കുടുംബങ്ങൾ പങ്കുവച്ചത്:', knNew: 'കുടുംബങ്ങളിൽ നിന്ന് പുതിയത്:', knCheck: 'പോകുന്നതിന് മുമ്പ് ഉറപ്പാക്കൂ.', knPyes: '{place} ൽ പീപ്പിൾ ഓഫ് ഡിറ്റർമിനേഷന് പാർക്കിംഗ് ഉണ്ടെന്ന് കുടുംബങ്ങൾ പറയുന്നു.', knPno: '{place} ൽ പീപ്പിൾ ഓഫ് ഡിറ്റർമിനേഷന് പാർക്കിംഗ് ഇല്ലെന്ന് കുടുംബങ്ങൾ പറയുന്നു.', knPunk: '{place} ലെ പാർക്കിംഗിനെക്കുറിച്ച് കുടുംബങ്ങൾക്ക് ഉറപ്പില്ല.', knWhere: 'ഇവിടെയാണ്: {where}.', knNone: '{place} നെക്കുറിച്ച് ഇതുവരെ ഒന്നും കിട്ടിയില്ല. അവിടെ എന്തെങ്കിലും കണ്ടാൽ കൂട്ടായ്മയിൽ പങ്കുവയ്ക്കൂ.', knLook: 'കൂട്ടായ്മയിൽ നോക്കി: {q}' });

const Know = {
  maps: {},   // the shared parking map, by emirate: { at, places }
  PROMO: /promo|offer|discount|deal\b|free|sale\b|communit|play area|عرض|عروض|خصم|خصومات|مجان|تخفيض|المجتمع|آفر|رعایت|مفت|کمیونٹی|ऑफ़र|ऑफर|छूट|मुफ़्त|मुफ्त|समुदाय|alok|diskuwento|libre|bawas|komunidad|ഓഫർ|കിഴിവ്|സൗജന്യ|കൂട്ടായ്മ/i,
  PARK: /\bpark(?:ing|ed)?\b(?! ?(?:visit|trip))|موقف|مواقف|باركن|پارکنگ|पार्किंग|paradahan|പാർക്കിംഗ്/i,
  COMMON: new Set('mall the and what whats where wheres any are for with have has there about promotion promotions promo offer offers discount discounts deal deals free entry parking park place places play area areas today now card near center centre abu dhabi dubai sharjah shop store cafe restaurant family families find show tell please can you is in at to of مول المول عروض عرض خصم مواقف موقف وين اين ما هي في'.split(' ')),
  norm(s) { return String(s || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(); },
  words(s) { return [...new Set(this.norm(s).split(' ').filter(w => w.length > 2 && !this.COMMON.has(w)))]; },
  /** is this place named in the text? the whole name, or every word of it that means something */
  named(text, name) { const x = ` ${this.norm(text)} `, n = this.norm(name); if (n.length < 3) return false; if (x.includes(` ${n} `)) return !this.COMMON.has(n); const w = this.words(name); return w.length > 0 && w.every(k => x.includes(` ${k} `)) && !this.other(x, n, w[w.length - 1]); },
  /** "Marina Park" is not "Marina Mall": the kind of place next to the name is another one */
  KIND: new Set('mall park beach village souk centre center shop store cafe restaurant hotel hospital clinic school museum palace zoo tower square garden gardens station mosque مول حديقة شاطئ سوق مستشفى عيادة مدرسة متحف قصر فندق مطعم محطة برج'.split(' ')),
  other(x, n, last) { const own = n.split(' ').filter(k => this.KIND.has(k)); if (!own.length) return false; const l = x.trim().split(' '), by = l.flatMap((k, i) => k === last ? [l[i + 1], /[\u0600-\u06ff]/.test(l[i - 1] || '') ? l[i - 1] : ''] : []).filter(k => this.KIND.has(k)); return by.length > 0 && !by.some(k => own.includes(k)); },
  /** Is this record (saved place, map place) the place that is meant? Before facts or directions are copied: the names must be the same, and nothing may speak for another branch.
      Only the emirate, or words of the area, may stand next to a name. With any doubt: no. */
  is(o, p) {
    const em = x => EMIRATES.find(e => [e, EMIRATES_AR[e]].some(y => ` ${Places.nameKey(x.name)} `.includes(` ${Places.nameKey(y)} `))) || Places.emOf(x) || (EMIRATES.includes(x.em) ? x.em : ''), ea = em(o), eb = em(p); if (ea && eb && ea !== eb || !Places.branch(o, p)) return false;
    const key = x => { let k = ` ${Places.nameKey(String(x.name || '').replace(/\([^)]*\)/g, ' ')).replace(/\bcenter\b/g, 'centre')} `; EMIRATES.forEach(e => [e, EMIRATES_AR[e]].forEach(y => { const z = k.replace(` ${Places.nameKey(y)} `, ' '); if (this.words(z).length) k = z; })); return k.trim(); }, a = key(o), b = key(p); if (!a || !b) return false; if (a === b) return true;
    const more = (long, short, x) => ` ${long} `.includes(` ${short} `) && this.words(short).length > 0 && ` ${long} `.replace(` ${short} `, ' ').trim().split(' ').every(w => Places.nameKey(`${x.area || ''} ${x.address || ''}`).split(' ').includes(w)); return more(a, b, p) || more(b, a, o);
  },
  /** the one record that fits, or null. Two different branches fit = nobody knows which one = null. */
  pick(o, list) { const l = P2.arr(list).filter(x => x && this.is(o, x)), near = l.filter(x => Places.branch(o, x) === 2), b = near.length ? near : l; return b.length && b.every(x => Places.branch(b[0], x)) ? b[0] : null; },
  ems(text) { const x = this.norm(text), l = [Offers.em()]; EMIRATES.forEach(e => { if (!l.includes(e) && (x.includes(this.norm(e)) || x.includes(this.norm(emName(e))))) l.push(e); }); return l.slice(0, 3); },
  async map(em) { const c = this.maps[em]; if (c && Date.now() - c.at < (c.off ? 30000 : 300000)) return; try { const j = await CMap.call('GET', null, em); this.maps[em] = { at: Date.now(), places: P2.arr(j.places) }; } catch (e) { this.maps[em] = { at: Date.now(), places: c ? c.places : [], off: true }; } },
  /** read the lists before an answer. An answer never waits longer than this: what is not there yet is left out. */
  load(text = '', ms = 2500) { return Promise.race([Promise.allSettled([Comm.load(), Offers.load(), ...this.ems(text).map(e => this.map(e))]), new Promise(r => setTimeout(r, ms))]); },
  spots(text) { return this.ems(text).flatMap(em => (this.maps[em]?.places || []).map(p => ({ p, em, hit: this.named(text, p.name) || (!!p.area && this.named(text, p.area)) }))).sort((a, b) => b.hit - a.hit || (b.p.n || 0) - (a.p.n || 0)); },
  /** posts that fit the words first, then the family's emirate, then the newest */
  posts(text) {
    const em = Offers.em(), w = this.words(text), promo = this.PROMO.test(text), park = this.PARK.test(text);
    return Comm.posts.filter(p => !Comm.gone()[p.id]).map((p, i) => { const at = this.named(text, p.area), shop = this.named(text, p.shop), hay = ` ${this.norm([p.title, p.shop, p.area, p.who, p.note, p.steps].join(' '))} `; return { p, i, place: at || shop, s: (at ? 8 : 0) + (shop ? 8 : 0) + w.filter(k => hay.includes(` ${k} `)).length * 2 + (promo && p.cats.some(c => ['free', 'disc'].includes(c)) ? 1 : 0) + (park && p.cats.includes('park') ? 3 : 0) + (p.em === em ? 1 : 0) }; }).sort((a, b) => b.s - a.s || a.i - b.i);
  },
  brief(p) { return { id: p.id, what: p.title, at: p.shop, mall_or_area: p.area, emirate: p.em, for: p.who || undefined, tip: p.note || undefined, has: p.has?.length ? p.has : undefined, ...(p.kind === 'cards' ? { at: undefined, mall_or_area: undefined, steps: p.steps, papers: p.papers || undefined, time: p.time || undefined } : {}), topics: p.cats, shared: p.day || undefined, trust: p.ok >= 3 ? `${p.ok} families said it worked` : 'shared by a family, not checked yet' }; },
  spot({ p, em }) { return { name: p.name, area: p.area || undefined, emirate: em, pod_parking: CMap.verdict(p, 'pod'), pod_bays: p.where || undefined, step_free_entrance: CMap.verdict(p, 'entrance'), lift: CMap.verdict(p, 'lift'), accessible_toilet: CMap.verdict(p, 'toilet'), families: p.n, disputed: P2.arr(p.disputed).length ? p.disputed : undefined }; },
  /** the last things the person said: "where is the parking?" after a talk about Marina Mall is about Marina Mall */
  said() { return P2.arr(State.get().chat).filter(m => m.role === 'me').slice(-3).map(m => m.text).join(' \n '); },
  guides() { let n = 0; return BENEFIT_KEYS.map(k => { try { const g = Guide.build(k); return g && { key: k, title: g.title, who: g.who, documents: g.docs, steps: P2.arr(g.steps).map(s => P2.str(s.text, 170)) }; } catch (e) { return null; } }).filter(g => g && (n += JSON.stringify(g).length) < 7000); },
  /** the small card under an answer: a tap opens Community at that mall */
  card(p) { return `<button class="knp" data-act="kn-open" data-area="${h(p.area)}"><i class="cmava ${h(p.c)}" aria-hidden="true">${CMI[p.c] || CMI.help}</i><span><b dir="auto">${h(p.title)}</b><span dir="auto">${h([p.shop, p.area].filter(Boolean).join(' · ') || t('cmyC_cards'))}</span></span>${ICON.chev}</button>`; },
  snap(p) { return { id: p.id, title: p.title, shop: p.shop, area: p.area, c: p.cats[0] }; },
  /** an answer without the AI, only from the lists on this phone. Nothing found and no place named: null, so the usual help follows. */
  answer(text) {
    const park = this.PARK.test(text), promo = this.PROMO.test(text), all = this.posts(text), hits = all.filter(x => x.place).map(x => x.p), spots = this.spots(text).filter(x => x.hit).slice(0, 2); if (!park && !promo && !hits.length) return null;
    const lines = [], line = p => p.shop ? `${p.title} (${p.shop}).` : `${p.title}.`; let l = park && !promo ? hits.filter(p => p.cats.includes('park')) : hits;
    if (park) spots.forEach(({ p }) => { const v = CMap.verdict(p, 'pod'); lines.push(t(v === 'yes' ? 'knPyes' : v === 'no' ? 'knPno' : 'knPunk', { place: p.name }) + (v === 'yes' && p.where ? ' ' + t('knWhere', { where: t('where_' + p.where) }) : '')); });
    if (!hits.length && !spots.length && promo && Comm.state === 'off') return { text: t('cmyOff'), go: 'go-community' };   // not read is not the same as nothing there
    if (!hits.length && !spots.length) { const near = this.words(text); if (!promo) return null; if (near.length) { const at = text.match(/([\p{L}\p{N}'’-]+) (?:mall|park|centre|center|beach|village|souk)(?![\p{L}])/iu); return at && !this.COMMON.has(this.norm(at[1])) && !/^(?:is|in|at|the|a|for|this|that|which)$/i.test(at[1]) ? { text: t('knNone', { place: at[0] }), go: 'go-community' } : null; } l = all.filter(x => x.p.em === Offers.em()).slice(0, 3).map(x => x.p); if (l.length) lines.push(t('knNew')); } else if (l.length) lines.push(t('knAt', { place: l[0].area }));
    l = l.slice(0, 3); if (!lines.length) return null; return { text: [...lines, ...l.map(line), t('knCheck')].join(' '), posts: l.map(p => this.snap(p)), go: park && spots.length ? 'cmap-open' : 'go-community' };
  },
};
Act['go-community'] = () => UI.go('community');
Act['go-services'] = () => UI.go('services');
Act['kn-open'] = el => { Comm.cat = ''; Comm.area = String(el.dataset.area || '').toLowerCase().replace(/\s+/g, ' ').trim(); Comm.shown = 12; UI.go('community'); };

{ const _c = Agent.context; Agent.context = function (kind = 'full') {
    const c = _c.apply(this, arguments); if (kind !== 'full') return c; const text = Know.said(), posts = Know.posts(text);
    c.community = { posts: posts.slice(0, 24).map(x => Know.brief(x.p)), total: posts.length, note: Comm.state === 'off' ? 'Could not be read right now.' : undefined };
    const s = Know.spots(text), off = Know.ems(text).some(e => !Know.maps[e] || Know.maps[e].off); c.parking_map = { places: s.slice(0, 20).map(x => Know.spot(x)), total: s.length, note: off ? 'Could not be read completely right now.' : undefined };
    c.guides = Know.guides(); return c;
  };
  // the AI names the posts it speaks about: they appear under the answer, and only posts that are really there
  const _a = Actions.apply; Actions.apply = function (list) { const out = _a.apply(this, arguments); const ids = P2.arr(list).filter(a => a && a.type === 'show_posts').flatMap(a => P2.arr(a.ids)).map(String); out.posts = [...new Set(ids)].map(id => Comm.posts.find(p => p.id === id && !Comm.gone()[id])).filter(Boolean).slice(0, 3).map(p => Know.snap(p)); return out; };
  const _l = Chat.local; Chat.local = function (text, voice) {
    const r = Ask.route(text), k = ['new-reminder', 'read-letter', 'open-ecard', 'hc-open', 'mc-open'].includes(r.go) ? null : Know.answer(text); if (!k) return _l.apply(this, arguments);
    const msg = { role: 'bot', ...k }; this.push(msg); UI.renderAsk(); if (voice) this.saySoon(msg);
  };
  // a job ("plan a trip to Marina Mall"): a tool to look in Community
  Mission.LOOK.push('find_community'); Object.keys(STR).forEach(l => { if (STR[l].knLook) STR[l].msLook_find_community = STR[l].knLook; });
  const _m = Mission.context; Mission.context = function () { const c = _m.apply(this, arguments); c.community = true; return c; };   // tells the server that this phone has the tool
  const _x = Mission.exec; Mission.exec = async function (m, cl) {
    if (cl.name !== 'find_community') return _x.apply(this, arguments);
    const i = cl.input || {}, q = P2.str(i.place, 80); await Know.load(q, 8000); this.log(m, 'look', t('knLook', { q: q || t('ofAll') }), P2.str(i.why, 200), { n: 'find_community' }); const all = Know.posts(q), hit = q ? all.filter(x => x.s > 1) : all; const o = { posts: [], total: hit.length, note: 'Shared by families; can change. Say who it comes from, and tell the family to check before they go.' + (Comm.state === 'off' ? ' Community could not be read right now.' : '') };
    for (const x of hit.slice(0, 10)) { o.posts.push(Know.brief(x.p)); if (JSON.stringify(o).length > 3700) { o.posts.pop(); break; } } return JSON.stringify(o);
  }; }
