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
  say(text) { if (typeof Board !== 'undefined') Board.say(text); else Speech.speak(text); },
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
    setTimeout(() => { if (this.isOpen()) this.say(t('lostCalm')); }, 350);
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
