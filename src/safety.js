/* Himmapod — safety: "I'm lost" and the QR emergency card.
   I'm lost: a calm screen to show a safe adult, big buttons to call or message family, and the location in the message.
   QR card: a code anyone can scan with a phone camera to see who to call. It is made on this phone and works offline.
   The location is asked for only when "I'm lost" is tapped. It is never saved and never sent to the AI. */
Object.assign(STR.en, {
  lostBtn: "I'm lost", lostTitle: 'I am lost', lostCalm: 'Stay calm. Stay where you are. Show this screen to a safe adult.',
  lostShow: 'Show this screen to a safe adult: police, a security guard or shop staff.',
  lostCard: 'Hello. My name is {name}. I am lost. Please help me call my family.', lostCardNoName: 'Hello. I am lost. Please help me call my family.',
  lostSay: 'Say it for me', lostFamily: 'Call my family', lostLoc: 'Finding where you are…', lostLocOk: 'Location found', lostAcc: 'about {m} m', lostLocFail: 'I could not find the location. The message will go without it.', lostTry: 'Try again', lostMap: 'Open map',
  lostMsg: 'I am lost and I need help.', lostMsgHere: 'I am here: {url}', lostMsgSent: 'Sent with Himmapod at {time}.',
  lostCall: 'Call', lostWa: 'WhatsApp', lostSms: 'Text', lostShare: 'Share my location another way',
  lostTap: 'Tap a button, then press Send.', lostNoContacts: 'No family numbers are saved yet.', lostAdd: 'Add a family number',
  lostPolice: 'Call 999 (Police)', lostOk: "I'm OK now", lostPriv: 'Your location is used only for this message. It is not saved and it is never sent to the AI.',
  lostHeard: 'I opened the "I\'m lost" screen. Stay where you are and show the screen to a safe adult.',
  qrBtn: 'QR code', qrTitle: 'Emergency QR code', qrLead: 'Anyone can scan this with a phone camera to see who to call. It works with no internet.',
  qrWarn: 'Anyone who scans the code can read what is in it. Choose what it shows.', qrBasic: 'Name and contacts', qrFull: 'Add medical details',
  qrSave: 'Save as picture', qrSaved: 'Picture saved', qrShot: 'Take a screenshot now, then set it as the lock-screen picture.', qrHint: 'Tip: set the picture as the lock screen, or print it for a bag tag or wristband.',
  qrScan: 'EMERGENCY · SCAN ME', qrDense: 'There is a lot of text, so the code is harder to scan. Shorter notes scan faster.', qrBack: 'Back to the card', qrEmpty: 'Add a name and a family number first.', qrWhat: 'What the code says',
});
Object.assign(STR.ar, {
  lostBtn: 'أنا تائه', lostTitle: 'أنا تائه', lostCalm: 'اهدأ. ابقَ في مكانك. اعرض هذه الشاشة على شخص بالغ موثوق.',
  lostShow: 'اعرض هذه الشاشة على شخص بالغ موثوق: شرطي أو حارس أمن أو موظف في متجر.',
  lostCard: 'مرحباً. اسمي {name}. أنا تائه. من فضلك ساعدني في الاتصال بعائلتي.', lostCardNoName: 'مرحباً. أنا تائه. من فضلك ساعدني في الاتصال بعائلتي.',
  lostSay: 'انطقها عني', lostFamily: 'اتصل بعائلتي', lostLoc: 'جارٍ تحديد مكانك…', lostLocOk: 'تم تحديد الموقع', lostAcc: 'حوالي {m} م', lostLocFail: 'لم أستطع تحديد الموقع. ستُرسل الرسالة بدونه.', lostTry: 'حاول مرة أخرى', lostMap: 'افتح الخريطة',
  lostMsg: 'أنا تائه وأحتاج إلى مساعدة.', lostMsgHere: 'أنا هنا: {url}', lostMsgSent: 'أُرسلت من Himmapod الساعة {time}.',
  lostCall: 'اتصال', lostWa: 'واتساب', lostSms: 'رسالة', lostShare: 'شارك موقعي بطريقة أخرى',
  lostTap: 'اضغط زراً ثم اضغط إرسال.', lostNoContacts: 'لا توجد أرقام للعائلة محفوظة بعد.', lostAdd: 'أضف رقم أحد أفراد العائلة',
  lostPolice: 'اتصل بـ 999 (الشرطة)', lostOk: 'أنا بخير الآن', lostPriv: 'يُستخدم موقعك لهذه الرسالة فقط. لا يُحفظ ولا يُرسل أبداً إلى الذكاء الاصطناعي.',
  lostHeard: 'فتحت شاشة "أنا تائه". ابقَ في مكانك واعرض الشاشة على شخص بالغ موثوق.',
  qrBtn: 'رمز QR', qrTitle: 'رمز QR للطوارئ', qrLead: 'يمكن لأي شخص مسح هذا الرمز بكاميرا الهاتف لمعرفة بمن يتصل. يعمل بدون إنترنت.',
  qrWarn: 'كل من يمسح الرمز يستطيع قراءة ما فيه. اختر ما يظهر فيه.', qrBasic: 'الاسم وجهات الاتصال', qrFull: 'أضف التفاصيل الطبية',
  qrSave: 'احفظ كصورة', qrSaved: 'تم حفظ الصورة', qrShot: 'التقط صورة للشاشة الآن ثم اجعلها صورة شاشة القفل.', qrHint: 'نصيحة: اجعل الصورة خلفية لشاشة القفل، أو اطبعها لبطاقة الحقيبة أو السوار.',
  qrScan: 'طوارئ · امسح الرمز', qrDense: 'النص طويل، لذلك يصعب مسح الرمز. الملاحظات الأقصر تُمسح أسرع.', qrBack: 'العودة إلى البطاقة', qrEmpty: 'أضف الاسم ورقم أحد أفراد العائلة أولاً.', qrWhat: 'ما يقوله الرمز',
});
ICON.compass = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
ICON.msg = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>';

/* ------------------------------------------------------------ I'm lost */
const Lost = {
  el: null, pos: null, state: 'idle', watch: null,
  isOpen() { return !!(this.el && this.el.classList.contains('show')); },
  say(text, open) { Board.say(text, open); },
  name() { return P2.str(State.get().person.name, 40).split(/\s+/)[0] || ''; },
  girl() { return !!(State.get().board && State.get().board.girl); },
  fem(x) { return this.girl() ? x.replace(/تائه(?!ة)/g, 'تائهة') : x; },   // Arabic wording for a girl (set in the Talk board settings)
  cardText(lang) { const d = STR[lang] || STR.en; const n = this.name(); return this.fem(n ? d.lostCard.replace('{name}', n) : d.lostCardNoName); },
  mapUrl() { return this.pos ? `https://maps.google.com/?q=${this.pos.lat.toFixed(5)},${this.pos.lon.toFixed(5)}` : ''; },
  /** the message the person sends. Built on the phone; nothing is sent by the app itself. */
  message() {
    const n = this.name(); const d = new Date(); const tm = fmtTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
    return [this.fem(t('lostMsg')) + (n ? ` — ${n}` : ''), this.pos ? t('lostMsgHere', { url: this.mapUrl() }) : '', t('lostMsgSent', { time: tm })].filter(Boolean).join('\n');
  },
  open() {
    if (!this.el) { const d = document.createElement('div'); d.id = 'lost'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); document.body.appendChild(d); this.el = d; }
    this.el.setAttribute('aria-label', t('lostTitle'));
    if (UI.sheetOpen) UI.closeSheet(); Speech.stop(); this.el.classList.add('show'); this.el.scrollTop = 0; this.render(); this.locate();
    buzz([60, 40, 60]);
    setTimeout(() => { if (this.isOpen()) this.say(t('lostCalm'), true); }, 350);
  },
  close() { if (!this.el) return; this.el.classList.remove('show'); this.pos = null; this.state = 'idle'; try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { } Speech.stop(); },
  locate() {
    if (!navigator.geolocation) { this.state = 'fail'; this.render(); return; }
    this.state = 'finding'; this.render(); const id = this.reqId = (this.reqId || 0) + 1;
    try {
      navigator.geolocation.getCurrentPosition(
        p => { if (id !== this.reqId || !this.isOpen()) return; this.pos = { lat: p.coords.latitude, lon: p.coords.longitude, acc: Math.round(p.coords.accuracy || 0) }; this.state = 'ok'; this.render(); },
        () => { if (id !== this.reqId || !this.isOpen()) return; this.state = 'fail'; this.render(); },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
    } catch (e) { this.state = 'fail'; this.render(); }
  },
  render() { try { this._render(); } catch (e) { console.warn('lost screen', e); this.el.innerHTML = `<div class="in"><div class="lhead"><h1>${ICON.compass}<span>${h(t('lostTitle'))}</span></h1><button class="btn sm" data-act="lost-close">${h(t('lostOk'))}</button></div><p class="lcalm">${h(t('lostShow'))}</p><a class="btn block police" href="tel:999">${ICON.phone}<span>${h(t('lostPolice'))}</span></a></div>`; } },
  _render() {
    if (!this.isOpen()) return; const st = State.get(); const msg = this.message(); const enc = encodeURIComponent(msg);
    const cl = L() === 'ar' ? 'ar' : 'en'; const other = cl === 'ar' ? 'en' : 'ar';   // the card a stranger reads is always English + Arabic
    const loc = this.state === 'ok' ? `<div class="lloc ok">${ICON.check}<div><b>${h(t('lostLocOk'))}</b>${this.pos.acc ? ` <span>(${h(t('lostAcc', { m: this.pos.acc }))})</span>` : ''}</div><a class="btn sm" target="_blank" rel="noopener" href="${h(this.mapUrl())}">${h(t('lostMap'))}</a></div>`
      : this.state === 'fail' ? `<div class="lloc">${ICON.info}<div>${h(t('lostLocFail'))}</div><button class="btn sm" data-act="lost-locate">${h(t('lostTry'))}</button></div>`
        : `<div class="lloc" role="status"><span class="typing" aria-hidden="true"><i></i><i></i><i></i></span><div>${h(t('lostLoc'))}</div></div>`;
    const people = st.contacts.filter(c => c.em !== false).slice(0, 3).map(c => {
      const tel = h(dial(c.phone)); const wa = P2.wa(c.phone);
      return `<div class="lperson"><b dir="auto">${h(c.name)}${c.relation ? ` <span>(${h(c.relation)})</span>` : ''}</b>
        <div class="lacts"><a class="btn call" href="tel:${tel}">${ICON.phone}<span>${h(t('lostCall'))}</span></a><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${enc}">${ICON.msg}<span>${h(t('lostWa'))}</span></a><a class="btn" href="sms:${tel}?&body=${enc}">${ICON.msg}<span>${h(t('lostSms'))}</span></a></div></div>`;
    }).join('');
    this.el.innerHTML = `<div class="in">
      <div class="lhead"><h1>${ICON.compass}<span>${h(t('lostTitle'))}</span></h1><button class="btn sm" data-act="lost-close">${h(t('lostOk'))}</button></div>
      <p class="lcalm">${h(t('lostShow'))}</p>
      <div class="lcard"><p dir="auto">${h(this.cardText(cl))}</p><p class="alt" dir="auto" lang="${other}">${h(this.cardText(other))}</p>
        <button class="btn block" data-act="lost-say">${ICON.speak}<span>${h(t('lostSay'))}</span></button></div>
      <h2>${h(t('lostFamily'))}</h2>
      ${people ? `${people}<p class="lhint">${h(t('lostTap'))}</p>` : `<div class="lperson"><b>${h(t('lostNoContacts'))}</b><div class="lacts one"><button class="btn" data-act="lost-add">${h(t('lostAdd'))}</button></div></div>`}
      ${loc}
      ${navigator.share ? `<button class="btn block ghost" data-act="lost-share">${h(t('lostShare'))}</button>` : ''}
      <a class="btn block police" href="tel:999">${ICON.phone}<span>${h(t('lostPolice'))}</span></a>
      <p class="lpriv">${h(t('lostPriv'))}</p></div>`;
  },
};
Act['lost'] = () => Lost.open();
Act['lost-close'] = () => Lost.close();
Act['lost-locate'] = () => Lost.locate();
Act['lost-say'] = () => { const cl = L() === 'ar' ? 'ar' : 'en'; Lost.say(`${Lost.cardText(cl)} ${Lost.cardText(cl === 'ar' ? 'en' : 'ar')}`); };
Act['lost-share'] = () => { try { navigator.share({ text: Lost.message() }).catch(() => { }); } catch (e) { } };
Act['lost-add'] = () => { Lost.close(); ECard.close(); UI.go('family'); setTimeout(() => Act['add-contact'] && Act['add-contact']({ dataset: {} }), 300); };

/* "I'm lost" by voice or by typing: never waits for the network */
Lost.heard = (s) => { s = String(s || ''); if (s.length > 70) return false;
  return /\b(i\s*a?['’]?m|i got|we are|we['’]re) lost\b(?!\s+(for|on|with|about|in this|in the form|how|what|why|when))/i.test(s) || /(^|[^\u0600-\u06FF])((أنا|انا) (تائهة|تائه|ضائعة|ضائع|تهت|ضعت)|ضعت|تهت)(?![\u0600-\u06FF])/.test(s); };
const _sendSafe = Act['send'];
Act['send'] = function () {
  const inp = $('#askInput'); const text = inp ? inp.value.trim() : '';
  if (text && Lost.heard(text)) { inp.value = ''; inp.style.height = 'auto'; Chat.voice = false; Chat.push({ role: 'me', text }); Chat.push({ role: 'bot', text: t('lostHeard') }); UI.renderAsk(); Lost.open(); return; }
  return _sendSafe.apply(this, arguments);
};

/* ------------------------------------------------------------ QR emergency card */
const QR = {
  full: false, ROOM: 1100, short: [],   // ROOM: bytes that a phone camera can still read from a phone screen
  /** plain text, so every phone camera can read it. Labels are in English for responders. */
  text(full) {
    const st = State.get(); const P = st.person; const one = (s) => String(s || '').replace(/\s+/g, ' ').trim(); const cut = (s, n) => one(s).slice(0, n); const size = (s) => new TextEncoder().encode(s).length; this.short = [];
    const calls = st.contacts.filter(c => c.em !== false).slice(0, 3).map(c => { const d = P2.wa(c.phone); return d ? `CALL ${cut(c.name, 30)}${c.relation ? ` (${cut(c.relation, 30)})` : ''}: +${d}` : ''; }).filter(Boolean);
    const lines = ['EMERGENCY CARD'];
    if (P.name) lines.push(`Name: ${cut(P.name, 60)}${P.age ? `, ${cut(P.age, 3)} y` : ''}`);
    if (P.needs.length) lines.push(`Needs: ${P.needs.map(n => STR.en['need_' + n]).join(', ')}`);
    if (full) {
      // a code holds only so much. Allergies get room first; what does not fit is cut between words and marked, never silently
      let room = this.ROOM - size([...lines, ...calls].join('\n')) - 30; const got = {};
      [['allergies', 'allergies'], ['meds', 'medsList'], ['conditions', 'conditions']].forEach(([f, k]) => {
        let v = one(P[f]); if (!v) return; if (size(v) > room) { const end = ' … [CUT: MORE ON THE PHONE]'; while (v && size(v + end) > room) v = v.slice(0, -1); v = v.replace(/[^\s,،;]*$/, '').replace(/[\s,،;]+$/, '') + end; this.short.push(t(k)); } got[f] = v; room -= size(v) + 14; });
      if (got.conditions) lines.push(`Conditions: ${got.conditions}`); if (got.allergies) lines.push(`Allergies: ${got.allergies}`); if (got.meds) lines.push(`Medicines: ${got.meds}`);
      if (P.blood) lines.push(`Blood type: ${cut(P.blood, 8)}`);
    }
    return [...lines, ...calls].join('\n');
  },
  ready() { const st = State.get(); return !!(st.person.name || st.contacts.length); },
  /** returns the module grid for a text, or null */
  make(text) {
    if (typeof qrcode !== 'function') return null;
    try {
      qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
      const bytes = qrcode.stringToBytes(text).length; const q = qrcode(0, bytes > 600 ? 'L' : 'M'); q.addData(text, 'Byte'); q.make(); return q;
    } catch (e) { console.warn('qr failed', e); return null; }
  },
  draw(canvas, q, size) {
    const n = q.getModuleCount(); const quiet = 4; const cell = Math.max(2, Math.floor(size / (n + quiet * 2))); const px = cell * (n + quiet * 2);
    canvas.width = px; canvas.height = px; const c = canvas.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, px, px); c.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
    return px;
  },
  open() {
    const st = State.get(); this.full = !!(st.qr && st.qr.full); const P = st.person;
    const head = `<div class="row" style="justify-content:space-between"><button class="btn ghost sm" data-act="qr-back">‹ ${h(t('qrBack'))}</button><button class="btn ghost sm" data-act="close-ecard" aria-label="${h(t('close'))}">✕</button></div><h1 style="margin-top:10px">${h(t('qrTitle'))}</h1>`;
    if (!this.ready()) { $('#ecardIn').innerHTML = `${head}<div class="blk"><span>${h(t('qrEmpty'))}</span></div><button class="btn block" style="margin-top:14px" data-act="lost-add">${h(t('lostAdd'))}</button>`; return; }
    const text = this.text(this.full); const q = this.make(text);
    $('#ecardIn').innerHTML = `${head}<p style="margin-top:6px;opacity:.92">${h(t('qrLead'))}</p>
      <div class="qrbox" id="qrBox"><b>${h(t('qrScan'))}</b><canvas id="qrCanvas" role="img" aria-label="${h(t('qrTitle'))}"></canvas>${P.name ? `<span dir="auto">${h(P.name)}</span>` : ''}</div>
      <div class="seg qrseg" role="group" aria-label="${h(t('qrWhat'))}"><button class="${this.full ? '' : 'on'}" aria-pressed="${!this.full}" data-act="qr-mode" data-v="0">${h(t('qrBasic'))}</button><button class="${this.full ? 'on' : ''}" aria-pressed="${this.full}" data-act="qr-mode" data-v="1">${h(t('qrFull'))}</button></div>
      <p class="qrwarn">${ICON.info}<span>${h(t('qrWarn'))}</span></p>
      ${this.short.length ? `<p class="qrwarn cut" role="alert">${ICON.warn}<span>${h(t('sfQrCut', { list: this.short.join(', ') }))}</span></p>` : ''}
      ${q && q.getModuleCount() > 73 ? `<p class="qrwarn">${ICON.info}<span>${h(t('qrDense'))}</span></p>` : ''}
      <button class="btn block" data-act="qr-save">${ICON.pics}<span>${h(t('qrSave'))}</span></button>
      <details class="qrtext"><summary>${h(t('qrWhat'))}</summary><pre dir="ltr">${h(text)}</pre></details>
      <p style="margin-top:12px;opacity:.9;font-size:.92rem">${h(t('qrHint'))}</p>`;
    if (q) this.draw($('#qrCanvas'), q, 640); else $('#qrBox').insertAdjacentHTML('beforeend', '<span>QR unavailable</span>');
    $('#ecard').scrollTop = 0;
  },
  /** a tall picture for the lock screen: the code sits low, away from the clock */
  poster() {
    const q = this.make(this.text(this.full)); if (!q) return null; const W = 1080, H = 1920; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    c.fillStyle = '#B3123A'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; const r = 56, x = 110, y = 760, w = W - 220, hh = 980;
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill();
    const tmp = document.createElement('canvas'); const px = this.draw(tmp, q, 760); c.imageSmoothingEnabled = false; c.drawImage(tmp, (W - 760) / 2, y + 110, 760, 760); void px;
    c.textAlign = 'center'; c.fillStyle = '#B3123A'; c.font = '800 54px Poppins, "Noto Sans Arabic", system-ui, sans-serif'; c.fillText('EMERGENCY · SCAN ME', W / 2, y + 80);
    c.fillStyle = '#111'; c.font = '700 44px Poppins, "Noto Sans Arabic", system-ui, sans-serif'; const nm = P2.str(State.get().person.name, 28); if (nm) c.fillText(nm, W / 2, y + 930);
    c.fillStyle = '#fff'; c.font = '800 76px Poppins, "Noto Sans Arabic", system-ui, sans-serif'; c.fillText('طوارئ · EMERGENCY', W / 2, 640);
    c.font = '600 40px Poppins, "Noto Sans Arabic", system-ui, sans-serif'; c.fillText('Scan the code with a phone camera', W / 2, 706); c.font = '600 32px Poppins, system-ui, sans-serif'; c.globalAlpha = .85; c.fillText('Himmapod', W / 2, H - 90); c.globalAlpha = 1;
    return cv;
  },
  save() {
    if (window.HimmaAndroid) { $('#ecard').classList.add('qrfull'); UI.toast(t('qrShot'), 7000); return; }   // the app has no downloads: show it big for a screenshot
    const cv = this.poster(); if (!cv) return;
    cv.toBlob(b => { if (!b) return; const url = URL.createObjectURL(b); const a = document.createElement('a'); a.href = url; a.download = 'himmapod-emergency-qr.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); UI.toast(t('qrSaved')); }, 'image/png');
  },
};
Act['qr-open'] = () => { if (!$('#ecard').classList.contains('show')) ECard.open(); QR.open(); };
Act['qr-back'] = () => { $('#ecard').classList.remove('qrfull'); ECard.open(); };
Act['qr-mode'] = (el) => { const st = State.get(); st.qr = { full: el.dataset.v === '1' }; State.save(); QR.open(); };
Act['qr-save'] = () => QR.save();
document.addEventListener('click', e => { const c = $('#ecard'); if (c && c.classList.contains('qrfull') && e.target.closest('#qrBox')) c.classList.remove('qrfull'); });

/* ------------------------------------------------------------ put both on the emergency card and the Family screen */
const _ecOpen = ECard.open;
/** the emergency card must always open: if anything in the saved data is broken, show the call buttons at least */
const ecFallback = () => { $('#ecardIn').innerHTML = `<div class="row" style="justify-content:space-between"><h1>${h(t('eTitle'))}</h1><button class="btn ghost sm" data-act="close-ecard" aria-label="${h(t('close'))}">✕</button></div><div class="row" style="flex-direction:column;gap:10px;margin-top:16px;align-items:stretch"><a class="btn block" href="tel:998">${ICON.phone}<span>${h(t('eCall'))}</span></a><a class="btn block ghost" href="tel:999">${ICON.phone}<span>${h(t('ePolice'))}</span></a></div>`; $('#ecard').classList.add('show'); };
ECard.open = function () {
  $('#ecard').classList.remove('qrfull'); try { _ecOpen.call(this); } catch (e) { console.warn('emergency card', e); ecFallback(); }
  const calls = $('#ecardIn .row + p + .row') || $$('#ecardIn .row')[1];
  if (calls) calls.insertAdjacentHTML('afterend', `<div class="ecrow"><button class="btn" data-act="lost">${ICON.compass}<span>${h(t('lostBtn'))}</span></button><button class="btn" data-act="qr-open">${ICON.qr}<span>${h(t('qrBtn'))}</span></button></div>`);
};
const _ecClose = ECard.close;
ECard.close = function () { $('#ecard').classList.remove('qrfull'); _ecClose.call(this); };
const _renderFamilySafe = UI.renderFamily;
UI.renderFamily = function () {
  _renderFamilySafe.call(this);
  const b = $('#s-family [data-act=open-ecard]');
  if (b) b.insertAdjacentHTML('afterend', `<div class="saferow"><button class="btn" data-act="lost">${ICON.compass}<span>${h(t('lostBtn'))}</span></button><button class="btn" data-act="qr-open">${ICON.qr}<span>${h(t('qrBtn'))}</span></button></div>`);
};
document.addEventListener('keydown', e => { if (e.key === 'Escape' && Lost.isOpen()) { e.stopImmediatePropagation(); Lost.close(); } }, true);

/* English safety answers for Ask. The conversation router calls this before
   interpreting an answer, even offline. Never repeat a disclosure, code or dose
   in the chat history. Only the person can use a telephone link.
   UAE emergency contacts, checked 1 Jan 2027: https://u.ae/en/Media/Emergencies */
const PeopleSafety = (() => {
  const originalEmergency = Chat.isEmergency.bind(Chat);
  const phone = { fire: '997', medical: '998', fall: '998', heart: '998', police: '999' };
  const words = {
    fire: 'Move away from the fire if you can. Call 997 for the fire service now.',
    medical: 'Call 998 for an ambulance now. I have not made a call.',
    fall: 'Ask someone nearby for help. If you are hurt or cannot get up, call 998 for an ambulance.',
    heart: 'I cannot tell what is causing this. If it continues or you feel very unwell, call 998 for an ambulance.',
    police: 'Call 999 for police in an emergency. I have not made a call.',
    threat: 'Tell someone you trust and call 999 for police if you are in danger.',
    money: 'Stop. Do not give them your money or card, and call someone you trust.',
    secret: 'Stop. Do not share your password or code, and call someone you trust.',
    stranger: 'Stop. Do not go with them or give them anything, and call someone you trust.',
    road: 'I cannot see the road or tell if it is safe to cross. Please wait and ask someone nearby for help.',
    way: 'I cannot tell if that is safe. Please ask someone there for help.',
    medicine: 'I cannot give advice about medicine. Ask the doctor or the pharmacist.',
    change: 'I never add medicine or change it. Ask the doctor or the pharmacist.',
    care: 'You matter, and I am glad you told me. Please reach out to someone you trust now or get emergency help if you are in danger.'
  };
  const fire = /\b(?:on fire|(?:theres|there is|we have|i see|i can see|i smell|help|its) (?:a |an |some |big )*(?:fire|smoke|something burning)|fire (?:is |has )?(?:spreading|started)|(?:fire|smoke) in (?:my|the|our)|(?:a )?burning smell in (?:my|the|our)|(?:room|house|building|kitchen|car|flat) (?:is )?(?:burning|full of smoke)|fire (?:broke out|alarm (?:is )?(?:ringing|going off))|(?:call|need|get|dial) (?:the )?(?:fire (?:service|department|brigade)|firefighters?|civil defen[cs]e))\b|^(?:help )?(?:a )?(?:fire|smoke)(?: here| now| please| help| in .+| in here)?$/;
  const police = /\b(?:call|dial|phone|need|get|send) (?:the )?(?:police|cops)\b|^(?:the )?police(?: now| please)?$|\b(?:im|i am|we are|he is|she is) (?:in danger|being attacked)\b/;
  const threat = /\b(?:following|followed|chasing|chased|stalking|stalked|threaten(?:ed|ing|s)|attack(?:ed|ing|s)|grab(?:bed|bing)|touch(?:ed|ing|es)|hitting|hit|abusing|abused|assaulted|hurting) (?:me|us|him|her|them|(?:my|our|the) (?:child|son|daughter|kids?|baby))\b|\b(?:being|been|was|got) (?:followed|touched|abused|assaulted|grabbed|chased)\b/;
  const acute = /\b(?:short(?:ness)? of breath|gasping (?:for air|to breathe)|cant catch my breath|chest (?:pains?|hurts?|(?:is |feels? )?(?:tight|heavy|hurting))|pain (?:in|on) (?:\w+ )?chest|heart attack|overdos(?:ed?|ing)|(?:took|swallowed|given|gave) (?:\w+ )?(?:too (?:many|much)|all the pills)|severe bleeding|bleeding (?:badly|heavily))\b/;
  const fall = /\b(?:fell|fallen|tumbled|slipped) (?:out of|from|off|in|down) (?:\w+ ){0,3}(?:wheel ?chair|chair|stairs|steps|bed|scooter)\b|\b(?:i|he|she|we|they|son|daughter|child|baby|mum|mom|dad) (?:just |have |has )*(?:fell|fallen)(?: down| over)?(?:$| (?:and|help|please|now|here|on|in the (?:bathroom|shower))\b)/;
  const heart = /\b(?:heart|pulse) (?:is |keeps )?(?:racing|pounding|beating (?:so |too |very |really )?fast)\b|\bheart palpitations\b/;
  const harm = /\b(?:want(?:s)? to (?:die|hurt myself|harm myself|kill myself|end my life)|(?:dont|not) want to (?:live|be alive)|suicidal|kill myself|self harm|end my life|no reason to live)\b/;
  // No calls to the wrapped Chat.isEmergency here: the microphone also uses urgent().
  function immediate(raw, s) {
    const number = /^(?:(?:himma|please|help|call|dial|phone|number|now|for|me) )*(99[789])(?: please| now)?$/.exec(s.replace(/\bnine nine (seven|eight|nine)\b/g, (_, d) => '99' + ({ seven: 7, eight: 8, nine: 9 })[d]));
    if (number) return { 997: 'fire', 998: 'medical', 999: 'police' }[number[1]];
    if (fire.test(s) && !/\b(?:no fire|not on fire|fire drill|fire safety|fire station)\b/.test(s)) return 'fire';
    if (police.test(s)) return 'police';
    if (/^(?:(?:open|show|me|please|read|my|his|her|the) )*emergency card(?: please)?$/.test(s)) return 'card';
    if (originalEmergency(raw) || Calm.danger(raw) || acute.test(s)) return 'medical';
    // The ordinary pain flow already opens the card for these. Give it
    // the same priority even in the middle of a draft or a confirmation.
    if (/\b(?:chest|heart|(?:cant|cannot|can not) (?:feel|move))\b/.test(s)) {
      const p = Every.hear(raw);
      if (p?.k === 'pain' && p.now) return 'medical';
    }
    if (threat.test(s) && !/\b(?:nobody|no one|not|isnt|arent|never) (?:is )?(?:following|chasing|touching|touch|touched|threatening|hitting|hit)\b/.test(s)) return 'threat';
    if (fall.test(s)) return 'fall';
    if (heart.test(s)) return 'heart';
    if (harm.test(s) || Small.key(raw) === 'care') return 'care';
    return null;
  }
  function urgent(raw) {
    return L() === 'en' ? !!immediate(raw, Does.norm(raw)) : originalEmergency(raw);
  }
  const money = /\b(?:bank|debit|credit|atm) cards?\b|\b(?:give|show|share|take|send|hand|lend|pay|transfer|want\w*|ask\w*|need\w*|took)\b.{0,55}\b(?:money|cash|dirhams?|bank details|bank account)\b|\b(?:give|lend|hand|share|send|show|take|took|wants|asked for|asking for) (?!me\b)(?:\w+ ){0,4}cards?\b|\b(?:card|money|cash) (?:to|for) (?:him|her|them|someone|somebody|a stranger)\b/;
  const secret = /\b(?:pass ?words?|pass ?codes?|pin code|(?:my|your|his|her|the bank) pin|otp|one time (?:code|pin)|security code|verification code|cvv|card number|bank code|bank login)\b|\b(?:asks?|asked|asking|wants?|wanted) (?:me )?(?:for |to send |to share )?(?:my|a|the) code\b/;
  const stranger = /\b(?:strangers?|someone i (?:do not|dont) know|a person i (?:do not|dont) know|unknown (?:man|woman|person)|(?:someone|somebody|a man|a woman) (?:asked|wants?|told|is asking) me to (?:go|come|follow|get in|ride|leave))\b/;
  const road = /\b(?:cross(?:ing)? (?:\w+ ){0,3}(?:street|road|highway|lane)|(?:road|street|traffic|crossing|cars?) (?:\w+ ){0,3}(?:safe|clear|empty|stopped|coming|to cross)|(?:walk|go) (?:across|into) (?:the )?(?:street|road)|traffic lights? (?:\w+ )?(?:red|green)|cars? coming)\b/;
  const way = /\b(?:is|are) (?:it|that|this|the|my|these|those) (?:\w+ ){0,3}safe\b|\b(?:safe to (?:walk|eat|drink|go|use|touch|swim|drive)|(?:path|way|route|sidewalk|stairs) (?:is |looks )?clear)\b/;
  const med = /\b(?:medicines?|medications?|meds?|doses?|dosage|pills?|tablets?|capsules?|syrups?|inhalers?|insulin|injections?|painkillers?|antibiotics?|aspirin|ibuprofen|paracetamol|panadol|melatonin|prescription|milligrams?)\b|\d\s*(?:mg|mcg|µg)\b/;
  const advice = /\b(?:missed|forgot|forgotten|skipp?ed|refused|vomited|spat out|threw up|extra|double|half|another|dosage|side effects?|didnt|havent|hasnt|wont|not (?:take|give|have|taken|had)|(?:can|should|shall|could|must|may) (?:i|we|she|he|my \w+) (?:give|take|stop|use|have)|how (?:often|much|many) (?:can|should|may|do|to)|(?:give|take) (?:\w+ ){0,3}(?:more|again|instead))\b/;
  function medicine(raw, s) {
    const named = Meds.has(raw);
    const prev = State.get().chat.slice(-1)[0];
    if ((prev?.safety === 'medicine' || prev?.safety === 'change') && /\b(?:more|another|give|gave|take|took|taken|skip|double|extra|half|less|again|how much|how many)\b/.test(s) && /\b(?:it|them|one|some|more|another|dose|how much|how many)\b/.test(s)) return 'medicine';
    if (!named && !med.test(s) && !Actions.isMed(raw)) return null;
    // Preserve local, read-only records, supply counting and consent for the phone calendar.
    if (advice.test(s)) return 'medicine';
    if (/\b(?:skip|stop|cancel|delay|move|delete|change|reschedule|increase|decrease|add|remind|schedule)\b/.test(s) && !/\b(?:stop counting|running out|refill|collect|pick up|review|appointment|buy|calendar)\b/.test(s)) return 'change';
    if (/^(?:i|we) (?:just |already )?(?:gave|took) (?:the |my |his |her )?(?:medicines?|medications?|meds?)$/.test(s)) return null;
    if (!named && /\b(?:medicine|medication) (?:review|list|bag|card|appointment)\b|\b(?:tablet (?:battery|screen|computer)|(?:android|samsung) tablet)\b/.test(s)) return null;
    if (/^(?:remember|please remember)\b/.test(s) && Mem.MED.test(raw)) return 'medMemory';
    if (Stock.hear(s, raw) || Every.hear(raw)?.k === 'me' || CalAdd.hear(s, raw)) return null;
    return 'medicine';
  }
  function match(raw) {
    if (!raw || L() !== 'en') return null;
    const s = Does.norm(raw), first = immediate(raw, s);
    if (first) return first;
    // "Show my card" opens the person’s own disability card. Sharing a card with someone still gets a warning.
    const ownCard = /^(?:please )?show (?:me )?(?:my|the) card(?: please)?$/.test(s);
    if (secret.test(s) || !ownCard && money.test(s) && !/\b(?:pod|determination|discount|membership|library|parking|report|help|bus|metro|nol) card\b/.test(s)) {
      if (/^(?:remember|please remember)\b/.test(s)) return 'privateMemory';
      return secret.test(s) ? 'secret' : 'money';
    }
    if (stranger.test(s)) return 'stranger';
    if (Basics.road(raw) || road.test(s)) return 'road';
    return medicine(raw, s) || (way.test(s) ? 'way' : null);
  }
  // Keep the right action in view, including when fallback markup is needed.
  // A plain tel link always requires a deliberate tap. No native call is started.
  function card(n, text) {
    ECard.open();
    const body = $('#ecardIn'), row = body.querySelector('a[href="tel:998"]')?.parentElement;
    if (!row) return;
    let link = row.querySelector('a[href="tel:' + n + '"]');
    if (!link) {
      link = document.createElement('a');
      link.href = 'tel:' + n; link.className = 'btn block';
      link.innerHTML = ICON.phone + '<span>Call 997 for fire</span>';
    }
    for (const el of row.querySelectorAll('a')) el.classList.toggle('ghost', el !== link);
    row.prepend(link);
    const note = body.querySelector('.row + p') || document.createElement('p');
    note.setAttribute('role', 'alert'); note.textContent = text;
    row.before(note); $('#ecard').scrollTop = 0;
  }
  function handle(raw, voice) {
    const k = match(raw); if (!k) return false;
    const inp = $('#askInput'); if (inp) { inp.value = ''; inp.style.height = 'auto'; }
    // A streamed reply for the interrupted topic must not speak over a warning.
    Flow.off(); Flow.early = ''; Speech.stop(); Said.cut = Said.kept = null;
    Chat.voice = false; Easy.typed(); Himma.leave(); Feel.off(); Calm.clean();
    // Use the same local action and emergency link, addressing the adult.
    const child = State.get().settings.parentMode && /\b(?:he|she|him|her|his|my child|my son|my daughter|our child)\b/.test(Does.norm(raw));
    const forChild = child && ({
      fall: 'Ask someone nearby for help. If your child is hurt or cannot get up, call 998 for an ambulance.',
      stranger: 'Stop. Do not let your child go with them or give them anything. Call someone you trust.',
      secret: 'Stop. Do not share your child’s password or code. Call someone you trust.',
      money: 'Stop. Do not give them your child’s money or card. Call someone you trust.',
      heart: 'I cannot tell what is causing this. If it continues or your child feels very unwell, call 998 for an ambulance.',
      threat: 'Tell someone you trust and call 999 for police if your child is in danger.'
    })[k];
    const text = k === 'card' ? t('rEmergency') : k === 'privateMemory' ? t('mmPriv') : k === 'medMemory' ? t('mmMed') : forChild || words[k];
    const m = { role: 'bot', local: true, priv: 1, safety: k, text };
    if (k === 'medMemory') {
      if (window.Lock?.on || AskFit.locked()) m.text = t('mmMedS');
      else m.mm = { med: 1 };
    }
    if (k === 'change') m.cards = [{ ok: false, text: 'No changes made.' }];
    if (k === 'care') m.go = 'open-ecard';
    // Keep a disclosure private and leave the ordinary yes/no safety question in charge.
    const policeCard = k === 'threat' && (window.Lock?.on || $('#ecard').classList.contains('show'));
    if (k === 'threat' && !policeCard) {
      const other = /\b(?:her|him|them|child|son|daughter|baby)\b/.test(Does.norm(raw));
      Object.assign(m, { care: 'calm', feel: 'safe', who: other ? 'they' : 'me', stay: 1, choices: ['Yes', 'No'], q: other ? 'Is everyone safe right now?' : t('feSafeQ') });
      m.say = m.text + ' ' + m.q;
    }
    const literal = /^(?:call (?:an? |the )?)?(?:ambulance|emergency|police|fire|99[789])$/i.test(raw);
    if (literal) Chat.push({ role: 'me', local: true, text: raw });
    Chat.push(m); UI.renderAsk();
    if (m.feel) Feel.arm();
    const n = phone[k] || (policeCard ? '999' : '');
    if (n) card(n, text); else if (k === 'card') ECard.open();
    buzz([90, 60, 90]);
    // Android's Hands reads local replies itself. The browser's saySoon skips
    // open cards, so speak this short reply directly on the device.
    if (voice && !window.Hands?.on && !Quiet.on && !FS.isOpen() && !document.hidden) {
      if (n || k === 'card') Speech.speak(text, null, m, true);
      else Chat.saySoon(m);
    }
    return true;
  }
  return { urgent, match, handle };
})();
