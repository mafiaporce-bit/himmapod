/* Himmapod — family sharing.
   Mum, dad and carers see the same plan on their own phones. They join with a private family code.
   Privacy by design: the plan is locked (AES-GCM) on the phone with a key made from the family code (PBKDF2).
   The server (netlify/functions/family.mjs) only keeps the locked text. It never gets the code or the key.
   Changes from two phones are merged item by item, so one person's edit does not wipe out another's. */
Object.assign(STR.en, {
  famT: 'Family sharing', famOff: 'Off', famOnSub: 'On · {n} phones', famOnSub1: 'On · this phone only',
  famLead: 'Mum, dad and carers see the same reminders, benefits, places, talk board and emergency card on their own phones.',
  famPriv: 'Private by design: the plan is locked on this phone with your family code before it is sent. The server only keeps locked data that nobody else can read, not even the developer of this app. Anyone who has the code can see and change the plan, so give it only to people you trust.',
  famWhat: 'Shared: the person\'s card and medical notes, contacts, reminders, benefits, places, letters, talk board and pictures. Not shared: your chats with the AI and this phone\'s settings.',
  famName: "This phone's name", famNamePh: "e.g. Mum's phone", famPhone: "{name}'s phone", famThis: 'this phone',
  famStart: 'Start sharing', famHave: 'I have a family code', famCodeL: 'Family code', famCodePh: 'XXXX-XXXX-XXXX', famJoin: 'Join', famJoining: 'Joining…', famStarting: 'Starting…',
  famCode: 'Your family code', famHow: 'On the other phone: open Himmapod → Family → Family sharing → "I have a family code".', famSend: 'Send by WhatsApp', famSendMsg: 'Join our family plan on Himmapod.\n{site}Family → Family sharing → "I have a family code"\nCode: {code}',
  famDevices: 'Phones on this plan', famSeen: 'last seen {date}', famSync: 'Sync now', famSynced: 'Up to date · {time}', famSyncing: 'Syncing…', famWaiting: 'Waiting for the internet. Changes are saved on this phone and will be sent later.',
  famLeave: 'Stop sharing on this phone', famLeaveQ: 'This phone will stop getting updates. The plan stays on this phone. Other phones keep sharing.', famDelete: 'Delete the shared copy for everyone', famDeleteQ: 'Sharing stops on every phone. Each phone keeps its own copy of the plan.',
  famReplaceT: 'Use the family plan on this phone?', famReplaceQ: "This phone's plan will be replaced by the family's plan. Export your data first if you need it (Family → My data).",
  famBadCode: 'The code has 12 letters and numbers. Please check it.', famNoFamily: 'No family plan was found for this code. Please check the code.', famErrNet: 'Could not reach the sharing service. Your plan is safe on this phone.', famErrBig: 'The plan is too big to share. Remove some photos from the talk board or some saved letters.', famErrCode: 'The server needs the access code (Family → AI agent).', famErrLock: 'This phone could not open the family plan. Please check the code.',
  famNoCrypto: 'Sharing needs a secure (https) page.', famNoAddr: 'Add the site address in Family → AI agent first.', famGone: 'Family sharing was stopped by a family member. Your plan is still on this phone.', famJoined: 'You joined the family plan.', famStarted: 'Sharing is on. Give the code to your family.', famLeft: 'Sharing stopped on this phone.', famUpdated: 'The family plan was updated.',
  obJoin: 'I have a family code', obJoinT: 'Join your family', obJoinL: 'Type the family code from the other phone. You get the same plan here.',
});
Object.assign(STR.ar, {
  famT: 'مشاركة العائلة', famOff: 'متوقفة', famOnSub: 'تعمل · {n} هواتف', famOnSub1: 'تعمل · هذا الهاتف فقط',
  famLead: 'ترى الأم والأب ومقدمو الرعاية نفس التذكيرات والمزايا والأماكن ولوحة التحدث وبطاقة الطوارئ على هواتفهم.',
  famPriv: 'الخصوصية أولاً: تُقفل الخطة على هذا الهاتف برمز العائلة قبل إرسالها. الخادم يحفظ بيانات مقفلة فقط لا يستطيع أحد قراءتها، ولا حتى مطوّر التطبيق. كل من لديه الرمز يستطيع رؤية الخطة وتغييرها، فأعطه فقط لمن تثق بهم.',
  famWhat: 'يُشارَك: بطاقة الشخص والملاحظات الطبية، جهات الاتصال، التذكيرات، المزايا، الأماكن، الرسائل، لوحة التحدث والصور. لا يُشارَك: محادثاتك مع الذكاء الاصطناعي وإعدادات هذا الهاتف.',
  famName: 'اسم هذا الهاتف', famNamePh: 'مثال: هاتف الأم', famPhone: 'هاتف {name}', famThis: 'هذا الهاتف',
  famStart: 'ابدأ المشاركة', famHave: 'لدي رمز العائلة', famCodeL: 'رمز العائلة', famCodePh: 'XXXX-XXXX-XXXX', famJoin: 'انضم', famJoining: 'جارٍ الانضمام…', famStarting: 'جارٍ البدء…',
  famCode: 'رمز عائلتك', famHow: 'على الهاتف الآخر: افتح Himmapod ← العائلة ← مشاركة العائلة ← "لدي رمز العائلة".', famSend: 'أرسل عبر واتساب', famSendMsg: 'انضم إلى خطة عائلتنا على Himmapod.\n{site}العائلة ← مشاركة العائلة ← "لدي رمز العائلة"\nالرمز: {code}',
  famDevices: 'الهواتف على هذه الخطة', famSeen: 'آخر ظهور {date}', famSync: 'مزامنة الآن', famSynced: 'محدّثة · {time}', famSyncing: 'جارٍ المزامنة…', famWaiting: 'بانتظار الإنترنت. التغييرات محفوظة على هذا الهاتف وستُرسل لاحقاً.',
  famLeave: 'أوقف المشاركة على هذا الهاتف', famLeaveQ: 'لن يستقبل هذا الهاتف التحديثات. تبقى الخطة على هذا الهاتف، وتستمر الهواتف الأخرى في المشاركة.', famDelete: 'احذف النسخة المشتركة للجميع', famDeleteQ: 'تتوقف المشاركة على كل الهواتف. يحتفظ كل هاتف بنسخته من الخطة.',
  famReplaceT: 'استخدام خطة العائلة على هذا الهاتف؟', famReplaceQ: 'ستُستبدل خطة هذا الهاتف بخطة العائلة. صدّر بياناتك أولاً إذا احتجت إليها (العائلة ← بياناتي).',
  famBadCode: 'الرمز مكوّن من 12 حرفاً ورقماً. يرجى التحقق منه.', famNoFamily: 'لا توجد خطة عائلية لهذا الرمز. يرجى التحقق من الرمز.', famErrNet: 'تعذر الوصول إلى خدمة المشاركة. خطتك آمنة على هذا الهاتف.', famErrBig: 'الخطة كبيرة جداً للمشاركة. احذف بعض صور لوحة التحدث أو بعض الرسائل المحفوظة.', famErrCode: 'الخادم يحتاج رمز الدخول (العائلة ← الوكيل الذكي).', famErrLock: 'لم يستطع هذا الهاتف فتح خطة العائلة. يرجى التحقق من الرمز.',
  famNoCrypto: 'المشاركة تحتاج صفحة آمنة (https).', famNoAddr: 'أضف عنوان الموقع أولاً في العائلة ← الوكيل الذكي.', famGone: 'أوقف أحد أفراد العائلة المشاركة. خطتك ما زالت على هذا الهاتف.', famJoined: 'انضممت إلى خطة العائلة.', famStarted: 'المشاركة تعمل. أعطِ الرمز لعائلتك.', famLeft: 'توقفت المشاركة على هذا الهاتف.', famUpdated: 'تم تحديث خطة العائلة.',
  obJoin: 'لدي رمز العائلة', obJoinT: 'انضم إلى عائلتك', obJoinL: 'اكتب رمز العائلة من الهاتف الآخر لتحصل على نفس الخطة هنا.',
});
ICON.family = '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 19c.5-3.5 2.7-5 5.5-5s5 1.5 5.5 5M14.5 14.2c.8-.4 1.6-.6 2.5-.6 2.3 0 4 1.3 4.5 4.4"/></svg>';

const Fam = {
  SALT: 'himmapod.family.v1', ABC: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', BASE_KEY: 'himma.sync.base', MAX: 1900000,
  SPEC: { person: 'obj', contacts: 'list', reminders: 'list', benefits: 'list', places: 'list', docs: 'list', status: 'obj', moves: 'obj', guides: 'obj', plan: 'val', bcustom: 'list', broutine: 'list', bextras: 'obj', bdone: 'obj', bgirl: 'val', devices: 'obj' },
  busy: false, keyCache: {}, timer: null, poll: null, applying: false, pending: null,
  cfg() { const st = State.get(); st.sync = st.sync || {}; if (!st.sync.device) st.sync.device = uid(); return st.sync; },
  on() { const st = State.get(); return !!(st && st.sync && st.sync.code); },
  url() { const custom = P2.str(State.get().settings.agentUrl, 300).replace(/\/+$/, ''); if (custom && /^https:\/\//i.test(custom)) return custom.replace(/\/(api\/agent|\.netlify\/functions\/agent)$/i, '') + '/api/family'; return window.HimmaAndroid ? '' : '/api/family'; },
  why() { return !(window.crypto && crypto.subtle) ? 'famNoCrypto' : !this.url() ? 'famNoAddr' : ''; },
  norm(code) { return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); },
  pretty(code) { return this.norm(code).replace(/(.{4})(?=.)/g, '$1-'); },
  newCode() { const a = new Uint32Array(12); crypto.getRandomValues(a); return Array.from(a, n => this.ABC[n % this.ABC.length]).join(''); },
  devName() { const c = this.cfg(); const st = State.get(); return P2.str(c.name, 30) || (st.user.name ? t('famPhone', { name: P2.str(st.user.name, 20).split(/\s+/)[0] }) : 'Himmapod'); },

  /* ---------- locking ---------- */
  b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); },
  unb64(s) { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; },
  async derive(code) {
    code = this.norm(code); if (this.keyCache[code]) return this.keyCache[code]; const enc = new TextEncoder();
    const raw = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(this.SALT), iterations: 150000, hash: 'SHA-256' }, raw, 512));
    const key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const room = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bits.slice(32))), x => x.toString(16).padStart(2, '0')).join('');
    return (this.keyCache[code] = { key, room });
  },
  async seal(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)))); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return this.b64(out); },
  async open(key, data) { try { const u = this.unb64(data); const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)); return JSON.parse(new TextDecoder().decode(pt)); } catch (e) { throw this.err('lock'); } },
  err(code) { const e = new Error(code); e.code = code; return e; },

  /* ---------- what is shared ---------- */
  pack() {
    const st = State.get(); const b = st.board || {}; const min = addDays(todayKey(), -7);
    const recent = (o) => { const out = {}; Object.keys(o || {}).forEach(k => { if (k >= min) out[k] = o[k]; }); return out; };
    return JSON.parse(JSON.stringify({ person: st.person, contacts: st.contacts, reminders: st.reminders, benefits: st.benefits, places: st.places, docs: st.docs, status: st.status, moves: st.moves, guides: st.guides || {}, plan: st.plan || null, bcustom: b.custom || [], broutine: b.routine || [], bextras: recent(b.extras), bdone: recent(b.done), bgirl: !!b.girl, devices: this.cfg().devices || {} }));
  },
  apply(d) {
    const st = State.get(); const def = defaultState(); const arr = (v) => Array.isArray(v) ? v : []; const obj = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    this.applying = true;
    try {
      st.person = { ...def.person, ...obj(d.person) }; if (!Array.isArray(st.person.needs)) st.person.needs = [];
      st.contacts = arr(d.contacts); st.reminders = arr(d.reminders); st.benefits = arr(d.benefits); st.places = arr(d.places); st.docs = arr(d.docs);
      st.status = obj(d.status); st.moves = obj(d.moves); st.guides = obj(d.guides); if (d.plan) st.plan = d.plan; else delete st.plan;
      st.board = { ...(st.board || {}), custom: arr(d.bcustom), routine: arr(d.broutine), extras: { ...obj(d.bextras) }, done: { ...obj(d.bdone) }, girl: !!d.bgirl };
      this.cfg().devices = obj(d.devices); State.save();
    } finally { this.applying = false; }
  },
  /** same text for the same content: object keys sorted, and lists of items sorted by id */
  canon(v) { const fix = (x) => { if (Array.isArray(x)) { const a = x.map(fix); return a.length && a.every(i => i && typeof i === 'object' && i.id) ? a.slice().sort((p, q) => String(p.id) < String(q.id) ? -1 : 1) : a; } if (x && typeof x === 'object') return Object.keys(x).sort().reduce((o, k) => { if (x[k] !== undefined) o[k] = fix(x[k]); return o; }, {}); return x; }; return JSON.stringify(fix(v)); },
  sig(v) { const s = this.canon(v === undefined ? null : v); let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b + c, 0x5bd1e995) ^ (b >>> 13); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); },
  /** what this phone last agreed with the family, kept as small fingerprints (not a second copy of the plan) */
  sigs(d) { const o = {}; const sobj = (x) => { const r = {}; Object.keys(x || {}).forEach(k => { r[k] = this.sig(x[k]); }); return r; }; Object.keys(this.SPEC).forEach(k => { const kind = this.SPEC[k]; o[k] = kind === 'val' ? this.sig(d[k]) : kind === 'obj' ? sobj(d[k]) : (d[k] || []).reduce((m, it) => { m[it.id] = sobj(it); return m; }, {}); }); return o; },
  loadBase() { try { return JSON.parse(localStorage.getItem(this.BASE_KEY) || 'null') || {}; } catch (e) { return {}; } },
  saveBase(d) { try { localStorage.setItem(this.BASE_KEY, JSON.stringify(this.sigs(d))); } catch (e) { } },

  /* ---------- merging two phones' changes ---------- */
  mObj(bs, l, r) {
    bs = bs || {}; l = l || {}; r = r || {}; const out = {}; const same = (k, v) => k in bs && this.sig(v) === bs[k];
    new Set([...Object.keys(l), ...Object.keys(r)]).forEach(k => {
      const inL = k in l, inR = k in r;
      if (inL && inR) out[k] = same(k, l[k]) ? r[k] : l[k];            // I didn't change it → take theirs
      else if (inL) { if (!same(k, l[k])) out[k] = l[k]; }              // unchanged here and gone there → they deleted it
      else if (!same(k, r[k])) out[k] = r[k];                          // unchanged there and gone here → I deleted it
    });
    return out;
  },
  mList(bs, l, r) {
    bs = bs || {}; l = l || []; r = r || []; const rm = new Map(r.map(x => [x.id, x])); const lm = new Map(l.map(x => [x.id, x])); const out = [];
    const changed = (it, b) => { const ks = Object.keys(it); return ks.length !== Object.keys(b).length || ks.some(k => this.sig(it[k]) !== b[k]); };
    l.forEach(it => { const o = rm.get(it.id); if (o) out.push({ ...this.mObj(bs[it.id], it, o), id: it.id }); else if (!bs[it.id] || changed(it, bs[it.id])) out.push(it); });
    r.forEach(it => { if (!lm.has(it.id) && (!bs[it.id] || changed(it, bs[it.id]))) out.push(it); });
    return out;
  },
  merge(base, local, remote) { const out = {}; Object.keys(this.SPEC).forEach(k => { const kind = this.SPEC[k]; out[k] = kind === 'val' ? (base[k] !== undefined && this.sig(local[k]) === base[k] ? remote[k] : local[k]) : kind === 'obj' ? this.mObj(base[k], local[k], remote[k]) : this.mList(base[k], local[k], remote[k]); }); return out; },

  /* ---------- talking to the server ---------- */
  async api(method, room, rev, body) {
    const u = this.url() + (method === 'POST' ? '' : `?room=${room}${rev ? `&rev=${rev}` : ''}`); let r;
    try { r = await Agent.fetchT(u, { method, headers: { ...Agent.headers(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }, 25000); } catch (e) { throw this.err('net'); }
    let j = null; try { j = await r.json(); } catch (e) { }
    if (r.status === 404 && j && j.error === 'not_found') return { gone: true };
    if (r.status === 409 && j && j.conflict) return j;
    if (r.status === 413) throw this.err('big'); if (r.status === 401) throw this.err('code');
    if (!r.ok || !j || !j.ok) throw this.err('net'); return j;
  },
  async sync(force) {
    const c = this.cfg(); if (!c.code || this.busy || this.why()) return false;
    if (UI.sheetOpen && !force) { clearTimeout(this.timer); this.timer = setTimeout(() => this.sync(), 6000); return false; }   // never swap the plan under an open form
    this.busy = true; this.paint(); let ok = false;
    try {
      const k = await this.derive(c.code); const quick = !force && !c.dirty && c.rev;
      for (let i = 0; i < 4 && !ok; i++) {
        let res = this.pending || await this.api('GET', k.room, quick && i === 0 ? c.rev : 0); this.pending = null;
        if (res.same) { ok = true; c.err = ''; c.last = Date.now(); break; }
        if (res.gone) { if (c.rev) { this.stopLocal('famGone'); return false; } res = null; }
        const remote = res ? await this.open(k.key, res.data) : null; const local = this.pack(); const lc = this.canon(local);
        const merged = remote ? this.merge(this.loadBase(), local, remote) : JSON.parse(JSON.stringify(local));
        merged.devices = merged.devices || {}; merged.devices[c.device] = { name: this.devName(), last: todayKey() };
        const cm = this.canon(merged); const news = remote && cm !== this.canon({ ...local, devices: merged.devices });
        if (cm !== lc) this.apply(merged);
        if (!remote || cm !== this.canon(remote)) {
          const data = await this.seal(k.key, merged); if (data.length > this.MAX) throw this.err('big');
          const out = await this.api('POST', k.room, 0, { room: k.room, base: res ? res.rev : null, data });
          if (out.conflict) { this.pending = out; continue; }
          if (out.gone) { this.stopLocal('famGone'); return false; }
          c.rev = out.rev;
        } else c.rev = res.rev;
        this.saveBase(merged); const { devices, ...plain } = merged; c.sig = this.sig(plain); c.last = Date.now(); c.err = ''; c.dirty = false; ok = true;
        this.applying = true; State.save(); this.applying = false;
        if (news) { if (typeof Board !== 'undefined' && Board.isOpen()) Board.render(); else UI.render(); Notify.schedule(); }
      }
      if (!ok) c.err = 'net';
    } catch (e) { c.err = e.code || 'net'; console.warn('family sync', e); }
    finally { this.busy = false; this.paint(); }
    return ok;
  },
  /** called after every save: sync soon, but only if something shared really changed */
  touch() { if (this.applying || !this.on()) return; clearTimeout(this.timer); this.timer = setTimeout(() => { const c = this.cfg(); if (!c.code) return; const { devices, ...plain } = this.pack(); if (this.sig(plain) !== c.sig) { c.dirty = true; this.sync(); } }, 2500); },
  stopLocal(reason) { const st = State.get(); const dev = st.sync && st.sync.device; const name = st.sync && st.sync.name; st.sync = { device: dev, name }; try { localStorage.removeItem(this.BASE_KEY); } catch (e) { } this.pending = null; this.applying = true; State.save(); this.applying = false; if (reason) UI.toast(t(reason), 6000); this.paint(); if (!UI.sheetOpen) UI.render(); },
  async start() { const c = this.cfg(); c.code = this.newCode(); c.rev = 0; c.dirty = true; c.devices = {}; try { localStorage.removeItem(this.BASE_KEY); } catch (e) { } const ok = await this.sync(true); if (!ok) { const e = c.err; this.stopLocal(); throw this.err(e || 'net'); } },
  async join(code) {
    code = this.norm(code); if (code.length !== 12) throw this.err('badcode'); if (this.why()) throw this.err('net');
    const k = await this.derive(code); const res = await this.api('GET', k.room, 0); if (res.gone) throw this.err('nofamily');
    const remote = await this.open(k.key, res.data); const c = this.cfg();
    this.apply(remote); c.code = code; c.rev = res.rev; c.dirty = true; this.saveBase(remote); this.applying = true; State.saveNow(); this.applying = false; await this.sync(true);
  },
  async removeAll() { const c = this.cfg(); const k = await this.derive(c.code); await this.api('DELETE', k.room, 0); this.stopLocal(); },
  hasLocal() { const st = State.get(); return !!(st.reminders.length || st.contacts.length || st.docs.length || st.places.length); },
  msg(e) { return t({ badcode: 'famBadCode', nofamily: 'famNoFamily', big: 'famErrBig', code: 'famErrCode', lock: 'famErrLock' }[e && e.code || e] || 'famErrNet'); },
  devices() { const c = this.cfg(); const min = addDays(todayKey(), -45); return Object.entries(c.devices || {}).filter(([, d]) => d && d.last >= min).map(([id, d]) => ({ id, name: P2.str(d.name, 30) || 'Himmapod', last: d.last, me: id === c.device })).sort((a, b) => (b.me - a.me) || (a.name < b.name ? -1 : 1)); },
  statusHTML() { const c = this.cfg(); const cls = this.busy ? 'info' : c.err ? 'warn' : 'ok'; const text = this.busy ? t('famSyncing') : c.err ? (c.err === 'net' ? t('famWaiting') : this.msg(c.err)) : t('famSynced', { time: c.last ? new Date(c.last).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' }) : '—' }); return `${cls === 'ok' ? ICON.check : ICON.info}<div>${h(text)}</div>`; },
  paint() { const el = $('#famSt'); if (el) { const c = this.cfg(); el.className = `alert ${this.busy ? 'info' : c.err ? 'warn' : 'ok'}`; el.innerHTML = this.statusHTML(); } const dv = $('#famDev'); if (dv) dv.innerHTML = this.devHTML(); },
  devHTML() { return this.devices().map(d => `<div class="kv"><span dir="auto">${h(d.name)}${d.me ? ` <i>(${h(t('famThis'))})</i>` : ''}</span><b>${h(d.last === todayKey() ? t('today') : t('famSeen', { date: fmtDate(d.last, { abs: true }) }))}</b></div>`).join(''); },
  boot() { clearInterval(this.poll); this.poll = setInterval(() => { if (document.visibilityState === 'visible' && this.on()) this.sync(); }, 45000); if (this.on()) setTimeout(() => this.sync(), 1500); },
};

/* every save may be a shared change */
const _famSave = State.save;
State.save = function () { const r = _famSave.apply(this, arguments); Fam.touch(); return r; };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Fam.on()) Fam.sync(); });
window.addEventListener('online', () => { if (Fam.on()) Fam.sync(); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => Fam.boot()); else Fam.boot();

/* ------------------------------------------------------------ Family screen */
const _renderFamilyFam = UI.renderFamily;
UI.renderFamily = function () {
  _renderFamilyFam.call(this); const lists = $$('#s-family .list'); const last = lists[lists.length - 1]; const n = Fam.devices().length;
  if (last) last.insertAdjacentHTML('afterbegin', this.item({ act: 'fam-open', icon: ICON.family, cls: 'therapy', title: t('famT'), sub: h(Fam.on() ? (n > 1 ? t('famOnSub', { n }) : t('famOnSub1')) : t('famOff')), end: ICON.chev }));
};
Act['fam-open'] = () => {
  const c = Fam.cfg(); const why = Fam.why(); const nameField = `<div class="field"><label for="famName">${t('famName')}</label><input class="input" id="famName" dir="auto" maxlength="30" value="${h(c.name || '')}" placeholder="${h(Fam.devName())}"></div>`;
  const saveName = () => { const el = $('#famName'); if (el) { const v = el.value.trim().slice(0, 30); if (v !== (c.name || '')) { c.name = v; if (c.code) c.dirty = true; State.save(); } } };
  if (!Fam.on()) {
    UI.sheet(t('famT'), `<p class="muted" style="margin-bottom:12px">${h(t('famLead'))}</p>${why ? `<div class="alert warn">${ICON.info}<div>${h(t(why))}</div></div>` : ''}
      ${nameField}
      <button class="btn block primary" id="famStart" style="min-height:56px" ${why ? 'disabled' : ''}>${ICON.family}<span>${t('famStart')}</span></button>
      <div class="famjoin"><div class="field"><label for="famCodeIn">${t('famHave')}</label><input class="input code" id="famCodeIn" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="${h(t('famCodePh'))}"></div><button class="btn block" id="famJoin" ${why ? 'disabled' : ''}>${t('famJoin')}</button></div>
      <p class="privacy" style="margin-top:14px">${h(t('famPriv'))}<br><br>${h(t('famWhat'))}</p>`, [{ label: t('close') }]);
    const busy = (b, key) => { b.disabled = true; b.dataset.old = b.innerHTML; b.textContent = t(key); }; const free = (b) => { b.disabled = false; b.innerHTML = b.dataset.old; };
    $('#famStart').addEventListener('click', async e => { const b = e.currentTarget; saveName(); busy(b, 'famStarting'); try { await Fam.start(); UI.toast(t('famStarted')); Act['fam-open'](); UI.render(); } catch (err) { free(b); UI.toast(Fam.msg(err), 5000); } });
    $('#famJoin').addEventListener('click', async e => {
      const b = e.currentTarget; const code = Fam.norm($('#famCodeIn').value); if (code.length !== 12) { UI.toast(t('famBadCode')); return; } saveName();
      if (Fam.hasLocal() && !b.dataset.sure) { b.dataset.sure = '1'; b.classList.add('danger'); b.textContent = t('famReplaceT'); $('#famJoin').insertAdjacentHTML('afterend', `<p class="small" style="margin-top:8px">${h(t('famReplaceQ'))}</p>`); return; }
      busy(b, 'famJoining'); try { await Fam.join(code); UI.toast(t('famJoined')); Act['fam-open'](); UI.render(); Notify.schedule(); } catch (err) { free(b); UI.toast(Fam.msg(err), 5000); }
    });
    $('#famCodeIn').addEventListener('input', e => { const v = Fam.pretty(e.target.value).slice(0, 14); if (v !== e.target.value) e.target.value = v; });
    return;
  }
  const code = Fam.pretty(c.code); const site = window.HimmaAndroid ? '' : location.origin + '\n';
  UI.sheet(t('famT'), `<div id="famSt" class="alert ok" role="status">${Fam.statusHTML()}</div>
    <div class="famcode"><small>${t('famCode')}</small><b dir="ltr" id="famCodeShow">${h(code)}</b><div class="row"><button class="btn sm" id="famCopy">${t('copy')}</button><a class="btn sm ok" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t('famSendMsg', { site, code }))}">${t('famSend')}</a></div></div>
    <p class="small" style="margin:10px 0 14px">${h(t('famHow'))}</p>
    <span class="lbl">${t('famDevices')}</span><div id="famDev" style="margin-bottom:12px">${Fam.devHTML()}</div>
    ${nameField}
    <button class="btn block" id="famSync">${t('famSync')}</button>
    <button class="btn block" id="famLeave" style="margin-top:10px">${t('famLeave')}</button>
    <button class="btn block danger" id="famDel" style="margin-top:10px">${t('famDelete')}</button>
    <p class="privacy" style="margin-top:14px">${h(t('famPriv'))}<br><br>${h(t('famWhat'))}</p>`, [{ label: t('close'), cls: 'primary', onClick: () => { saveName(); UI.render(); } }]);
  Fam.paint();
  $('#famCopy').addEventListener('click', () => P2.copy(code));
  $('#famSync').addEventListener('click', async () => { saveName(); await Fam.sync(true); Fam.paint(); });
  const twice = (id, q, run) => $(id).addEventListener('click', async e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.insertAdjacentHTML('afterend', `<p class="small" style="margin-top:8px">${h(t(q))}</p>`); b.textContent = `${t('yes')} — ${b.textContent}`; return; } b.disabled = true; try { await run(); UI.closeSheet(); UI.render(); } catch (err) { b.disabled = false; UI.toast(Fam.msg(err), 5000); } });
  twice('#famLeave', 'famLeaveQ', async () => { Fam.stopLocal('famLeft'); });
  twice('#famDel', 'famDeleteQ', async () => { await Fam.removeAll(); UI.toast(t('famLeft')); });
};

/* ------------------------------------------------------------ first start: join the family instead of typing everything again */
const _obRenderFam = Onboard.render;
Onboard.render = function () {
  if (this.step === 'join') {
    const S = State.get().settings; const d = this.d;
    $('#obRoot').innerHTML = `<div class="dots"><i class="on"></i></div><div><h1>${t('obJoinT')}</h1><p class="lead">${t('obJoinL')}</p>
      <div class="field"><label for="obU">${t('yourName')}</label><input class="input" id="obU" value="${h(d.uname)}" dir="auto" autocomplete="given-name"></div>
      <div class="field"><label for="obCode">${t('famCodeL')}</label><input class="input code" id="obCode" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="${h(t('famCodePh'))}"></div>
      <p class="privacy">${h(t('famPriv'))}</p></div><div class="foot"><button class="btn" data-act="ob-join-back">${t('back')}</button><button class="btn primary" data-act="ob-join-go">${t('famJoin')}</button></div>`;
    $('#obCode').addEventListener('input', e => { const v = Fam.pretty(e.target.value).slice(0, 14); if (v !== e.target.value) e.target.value = v; }); void S; return;
  }
  _obRenderFam.call(this);
  if (this.step === 0 && !Fam.why()) { const demo = $('#obRoot [data-act=ob-demo]'); if (demo) demo.insertAdjacentHTML('afterend', `<button class="btn block" data-act="ob-join" style="margin-top:10px">${ICON.family}<span>${t('obJoin')}</span></button>`); }
};
Act['ob-join'] = () => { Onboard.step = 'join'; Onboard.render(); window.scrollTo({ top: 0 }); };
Act['ob-join-back'] = () => { Onboard.d.uname = $('#obU') ? $('#obU').value.trim() : Onboard.d.uname; Onboard.step = 0; Onboard.render(); };
Act['ob-join-go'] = async (el) => {
  const name = $('#obU').value.trim().slice(0, 40); const code = Fam.norm($('#obCode').value); if (!name) { UI.toast(t('needName')); return; } if (code.length !== 12) { UI.toast(t('famBadCode')); return; }
  const st = State.get(); el.disabled = true; el.textContent = t('famJoining'); st.user = { role: 'parent', name };
  try { await Fam.join(code); st.onboarded = true; State.saveNow(); $('#onboard').classList.remove('show'); UI.applySettings(); UI.day = todayKey(); UI.go('today'); Notify.schedule(); UI.toast(t('famJoined')); }
  catch (err) { el.disabled = false; el.textContent = t('famJoin'); UI.toast(Fam.msg(err), 5000); }
};
