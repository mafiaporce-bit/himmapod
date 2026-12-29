/* Real phone reminders (Settings → Connections → Phone reminders). The page makes the plan, the Android app shows it on time,
   also when Himmapod is closed. Bridge: HimmaAndroid.remState / remOn / remOff / remSettings / remPlan / remTake / remTest;
   the phone calls HimmaNative.onReminders / onReminderAnswer / onReminderDue / onReminderOpen.
   The plan, medicine names too, goes only from this page to this phone. Nothing here uses the internet or writes a log. */
Object.assign(STR.en, {
  phOn: 'On', phOff: 'Off', phWeb: 'Works in the Android app', phWebT: 'This works in the Android app.', phOld: 'Please install the newest Himmapod app first.',
  phIsOn: 'Phone reminders are on.', phIsOff: 'Phone reminders are off.', phNo: 'Your phone does not allow reminders yet. That is OK. You can allow them in the phone’s settings.', phBlock: 'Reminders are blocked in the phone’s settings, so they cannot come.', phSet: 'Open the phone’s settings', phLate: 'A reminder can come a few minutes late on this phone.',
  phTry: 'Try it: a reminder in 10 seconds', phTryS: 'Then lock the phone or close the app.', phTryT: 'It comes in 10 seconds. Lock the phone or close the app now.', phTestT: 'This is a test', phTestB: 'This is how I will remind you.',
  phHow: 'How it works', phWill: 'What Himma reads', phNot: 'What Himma does not read', phLock: 'On a locked screen', phLockS: 'It only says: “{text}”.', phTwo: 'Two buttons', phTwoS: '“{a}” and “{b}”.', phStay: 'No internet needed', phStayS: 'The phone shows them by itself. Turning this on sends nothing.', phBad: 'Blocked', phNew: 'Needs the newest app',
  phPriv: 'You have a reminder from Himma', phLater: 'Remind me in 10 minutes', phChan: 'Reminders', phRenew: 'Please open Himmapod, so I can keep reminding you.', phDone: 'Marked as done: {list}', phLaterT: 'OK. I will remind you again in 10 minutes.',
});
Object.assign(STR.ar, {
  phOn: 'مفعّل', phOff: 'متوقف', phWeb: 'يعمل في تطبيق أندرويد', phWebT: 'هذا يعمل في تطبيق أندرويد.', phOld: 'يرجى تثبيت أحدث إصدار من تطبيق Himmapod أولاً.',
  phIsOn: 'تذكيرات الهاتف مفعّلة.', phIsOff: 'تذكيرات الهاتف متوقفة.', phNo: 'هاتفك لا يسمح بالتذكيرات بعد. لا بأس. يمكنك السماح بها من إعدادات الهاتف.', phBlock: 'التذكيرات محظورة في إعدادات الهاتف، لذلك لا يمكن أن تصل.', phSet: 'افتح إعدادات الهاتف', phLate: 'قد يتأخر التذكير بضع دقائق على هذا الهاتف.',
  phTry: 'جرّب الآن: تذكير بعد 10 ثوانٍ', phTryS: 'ثم اقفل الهاتف أو أغلق التطبيق.', phTryT: 'سيصل بعد 10 ثوانٍ. اقفل الهاتف أو أغلق التطبيق الآن.', phTestT: 'هذه تجربة', phTestB: 'هكذا سأذكّرك.',
  phHow: 'كيف يعمل', phWill: 'ما تقرؤه همّة', phNot: 'ما لا تقرؤه همّة', phLock: 'على الشاشة المقفلة', phLockS: 'تظهر هذه الجملة فقط: «{text}».', phTwo: 'زران', phTwoS: '«{a}» و«{b}».', phStay: 'لا يحتاج إلى إنترنت', phStayS: 'يعرضها الهاتف بنفسه. تشغيل هذا لا يرسل أي شيء.', phBad: 'محظورة', phNew: 'يحتاج إلى أحدث تطبيق',
  phPriv: 'لديك تذكير من همّة', phLater: 'ذكّريني بعد 10 دقائق', phChan: 'التذكيرات', phRenew: 'يرجى فتح Himmapod حتى أستمر في تذكيرك.', phDone: 'تم التعليم كمنجز: {list}', phLaterT: 'حسناً. سأذكّرك مرة أخرى بعد 10 دقائق.',
});
Object.assign(STR.ur, {
  phOn: 'آن', phOff: 'بند', phWeb: 'اینڈرائیڈ ایپ میں کام کرتا ہے', phWebT: 'یہ اینڈرائیڈ ایپ میں کام کرتا ہے۔', phOld: 'براہ کرم پہلے Himmapod کی نئی ایپ انسٹال کریں۔',
  phIsOn: 'فون کی یاد دہانیاں آن ہیں۔', phIsOff: 'فون کی یاد دہانیاں بند ہیں۔', phNo: 'آپ کا فون ابھی یاد دہانیوں کی اجازت نہیں دیتا۔ کوئی بات نہیں۔ آپ فون کی سیٹنگز میں اجازت دے سکتے ہیں۔', phBlock: 'فون کی سیٹنگز میں یاد دہانیاں روکی ہوئی ہیں، اس لیے وہ نہیں آ سکتیں۔', phSet: 'فون کی سیٹنگز کھولیں', phLate: 'اس فون پر یاد دہانی چند منٹ دیر سے آ سکتی ہے۔',
  phTry: 'آزمائیں: 10 سیکنڈ میں یاد دہانی', phTryS: 'پھر فون لاک کریں یا ایپ بند کریں۔', phTryT: 'یہ 10 سیکنڈ میں آئے گی۔ ابھی فون لاک کریں یا ایپ بند کریں۔', phTestT: 'یہ ایک آزمائش ہے', phTestB: 'میں آپ کو اس طرح یاد دلاؤں گی۔',
  phHow: 'یہ کیسے کام کرتا ہے', phWill: 'ہمّہ کیا پڑھتی ہے', phNot: 'ہمّہ کیا نہیں پڑھتی', phLock: 'لاک اسکرین پر', phLockS: 'صرف یہ لکھا ہوتا ہے: ”{text}“', phTwo: 'دو بٹن', phTwoS: '”{a}“ اور ”{b}“۔', phStay: 'انٹرنیٹ کی ضرورت نہیں', phStayS: 'فون انہیں خود دکھاتا ہے۔ اسے آن کرنے سے کچھ نہیں بھیجا جاتا۔', phBad: 'روکی ہوئی ہیں', phNew: 'نئی ایپ درکار ہے',
  phPriv: 'آپ کے لیے ہمّہ کی ایک یاد دہانی ہے', phLater: '10 منٹ بعد یاد دلائیں', phChan: 'یاد دہانیاں', phRenew: 'براہ کرم Himmapod کھولیں، تاکہ میں آپ کو یاد دلاتی رہوں۔', phDone: 'مکمل نشان زد: {list}', phLaterT: 'ٹھیک ہے۔ میں 10 منٹ بعد دوبارہ یاد دلاؤں گی۔',
});
Object.assign(STR.hi, {
  phOn: 'चालू', phOff: 'बंद', phWeb: 'Android ऐप में काम करता है', phWebT: 'यह Android ऐप में काम करता है।', phOld: 'कृपया पहले Himmapod का नया ऐप इंस्टॉल करें।',
  phIsOn: 'फ़ोन रिमाइंडर चालू हैं।', phIsOff: 'फ़ोन रिमाइंडर बंद हैं।', phNo: 'आपका फ़ोन अभी रिमाइंडर की अनुमति नहीं देता। कोई बात नहीं। आप फ़ोन की सेटिंग में अनुमति दे सकते हैं।', phBlock: 'फ़ोन की सेटिंग में रिमाइंडर रोके गए हैं, इसलिए वे नहीं आ सकते।', phSet: 'फ़ोन की सेटिंग खोलें', phLate: 'इस फ़ोन पर रिमाइंडर कुछ मिनट देर से आ सकता है।',
  phTry: 'आज़माएँ: 10 सेकंड में रिमाइंडर', phTryS: 'फिर फ़ोन लॉक करें या ऐप बंद करें।', phTryT: 'यह 10 सेकंड में आएगा। अभी फ़ोन लॉक करें या ऐप बंद करें।', phTestT: 'यह एक परीक्षण है', phTestB: 'मैं आपको इस तरह याद दिलाऊँगी।',
  phHow: 'यह कैसे काम करता है', phWill: 'हिम्मा क्या पढ़ती है', phNot: 'हिम्मा क्या नहीं पढ़ती', phLock: 'लॉक स्क्रीन पर', phLockS: 'सिर्फ़ यह लिखा होता है: “{text}”।', phTwo: 'दो बटन', phTwoS: '“{a}” और “{b}”।', phStay: 'इंटरनेट की ज़रूरत नहीं', phStayS: 'फ़ोन इन्हें खुद दिखाता है। इसे चालू करने से कुछ नहीं भेजा जाता।', phBad: 'रोका गया है', phNew: 'नया ऐप चाहिए',
  phPriv: 'आपके लिए हिम्मा का एक रिमाइंडर है', phLater: '10 मिनट बाद याद दिलाएँ', phChan: 'रिमाइंडर', phRenew: 'कृपया Himmapod खोलें, ताकि मैं आपको याद दिलाती रहूँ।', phDone: 'पूरा चिह्नित किया: {list}', phLaterT: 'ठीक है। मैं 10 मिनट बाद फिर याद दिलाऊँगी।',
});
Object.assign(STR.tl, {
  phOn: 'Naka-on', phOff: 'Naka-off', phWeb: 'Gumagana sa Android app', phWebT: 'Gumagana ito sa Android app.', phOld: 'Paki-install muna ang pinakabagong Himmapod app.',
  phIsOn: 'Naka-on na ang paalala sa telepono.', phIsOff: 'Naka-off na ang paalala sa telepono.', phNo: 'Hindi pa pinapayagan ng telepono mo ang mga paalala. Ayos lang iyon. Puwede mo itong payagan sa settings ng telepono.', phBlock: 'Naka-block ang mga paalala sa settings ng telepono, kaya hindi sila darating.', phSet: 'Buksan ang settings ng telepono', phLate: 'Puwedeng mahuli nang ilang minuto ang paalala sa teleponong ito.',
  phTry: 'Subukan: paalala sa loob ng 10 segundo', phTryS: 'Pagkatapos, i-lock ang telepono o isara ang app.', phTryT: 'Darating ito sa loob ng 10 segundo. I-lock na ang telepono o isara ang app.', phTestT: 'Pagsubok lang ito', phTestB: 'Ganito kita paaalalahanan.',
  phHow: 'Paano ito gumagana', phWill: 'Ano ang binabasa ni Himma', phNot: 'Ano ang hindi binabasa ni Himma', phLock: 'Kapag naka-lock ang screen', phLockS: 'Ito lang ang nakasulat: “{text}”.', phTwo: 'Dalawang button', phTwoS: '“{a}” at “{b}”.', phStay: 'Hindi kailangan ng internet', phStayS: 'Ang telepono mismo ang nagpapakita. Walang ipinapadala kapag in-on mo ito.', phBad: 'Naka-block', phNew: 'Kailangan ang bagong app',
  phPriv: 'May paalala ka mula kay Himma', phLater: 'Ipaalala pagkalipas ng 10 minuto', phChan: 'Mga paalala', phRenew: 'Pakibuksan ang Himmapod para patuloy kitang mapaalalahanan.', phDone: 'Minarkahang tapos: {list}', phLaterT: 'Sige. Paaalalahanan kita ulit pagkalipas ng 10 minuto.',
});
Object.assign(STR.ml, {
  phOn: 'ഓൺ', phOff: 'ഓഫ്', phWeb: 'Android ആപ്പിൽ പ്രവർത്തിക്കും', phWebT: 'ഇത് Android ആപ്പിൽ പ്രവർത്തിക്കും.', phOld: 'ആദ്യം പുതിയ Himmapod ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യൂ.',
  phIsOn: 'ഫോൺ റിമൈൻഡർ ഓണാണ്.', phIsOff: 'ഫോൺ റിമൈൻഡർ ഓഫാണ്.', phNo: 'നിങ്ങളുടെ ഫോൺ ഇപ്പോൾ റിമൈൻഡർ അനുവദിക്കുന്നില്ല. സാരമില്ല. ഫോണിന്റെ സെറ്റിംഗ്സിൽ അനുവദിക്കാം.', phBlock: 'ഫോണിന്റെ സെറ്റിംഗ്സിൽ റിമൈൻഡർ തടഞ്ഞിരിക്കുന്നു, അതിനാൽ അവ വരില്ല.', phSet: 'ഫോണിന്റെ സെറ്റിംഗ്സ് തുറക്കൂ', phLate: 'ഈ ഫോണിൽ റിമൈൻഡർ കുറച്ച് മിനിറ്റ് വൈകി വരാം.',
  phTry: 'പരീക്ഷിക്കൂ: 10 സെക്കൻഡിൽ റിമൈൻഡർ', phTryS: 'പിന്നെ ഫോൺ ലോക്ക് ചെയ്യുക, അല്ലെങ്കിൽ ആപ്പ് അടയ്ക്കുക.', phTryT: 'ഇത് 10 സെക്കൻഡിൽ വരും. ഇപ്പോൾ ഫോൺ ലോക്ക് ചെയ്യുക, അല്ലെങ്കിൽ ആപ്പ് അടയ്ക്കുക.', phTestT: 'ഇതൊരു പരീക്ഷണമാണ്', phTestB: 'ഇങ്ങനെയാണ് ഞാൻ ഓർമ്മിപ്പിക്കുക.',
  phHow: 'ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു', phWill: 'ഹിമ്മ വായിക്കുന്നത്', phNot: 'ഹിമ്മ വായിക്കാത്തത്', phLock: 'ലോക്ക് സ്ക്രീനിൽ', phLockS: 'ഇത്ര മാത്രം കാണിക്കും: “{text}”.', phTwo: 'രണ്ട് ബട്ടണുകൾ', phTwoS: '“{a}”, “{b}”.', phStay: 'ഇന്റർനെറ്റ് വേണ്ട', phStayS: 'ഫോൺ തന്നെ ഇവ കാണിക്കും. ഇത് ഓൺ ചെയ്താൽ ഒന്നും അയയ്ക്കില്ല.', phBad: 'തടഞ്ഞിരിക്കുന്നു', phNew: 'പുതിയ ആപ്പ് വേണം',
  phPriv: 'ഹിമ്മയുടെ ഒരു റിമൈൻഡർ ഉണ്ട്', phLater: '10 മിനിറ്റ് കഴിഞ്ഞ് ഓർമ്മിപ്പിക്കൂ', phChan: 'റിമൈൻഡറുകൾ', phRenew: 'ഞാൻ തുടർന്നും ഓർമ്മിപ്പിക്കാൻ ദയവായി Himmapod തുറക്കൂ.', phDone: 'കഴിഞ്ഞതായി അടയാളപ്പെടുത്തി: {list}', phLaterT: 'ശരി. 10 മിനിറ്റ് കഴിഞ്ഞ് ഞാൻ വീണ്ടും ഓർമ്മിപ്പിക്കാം.',
});

const Phone = {
  DAYS: 30, MAX: 500, st: {}, sent: '', timer: 0, asked: '', want: 0, refused: false, told: null, toOpen: '',
  can() { return !!(window.HimmaAndroid && typeof HimmaAndroid.remPlan === 'function'); },
  old() { return !!window.HimmaAndroid && !this.can(); },
  ready() { return this.can() && !!State.get() && !!State.get().onboarded; },
  call(name, ...a) { try { return HimmaAndroid[name](...a); } catch (e) { console.warn('phone reminders', name); return null; } },
  use(raw) { let s = raw; try { if (typeof s === 'string') s = JSON.parse(s); } catch (e) { s = null; } return this.st = isObj(s) ? s : {}; },
  read() { return this.can() ? this.use(this.call('remState')) : this.st = {}; },
  /** the phone really shows them now: only then the page stays quiet in the background */
  works() { const s = this.st; return this.can() && s.on === true && s.allowed !== false && s.channel !== false; },
  locked() { return !!(window.Lock && Lock.on) || (this.can() && typeof HimmaAndroid.isLocked === 'function' && this.call('isLocked') === true); },

  /* ---------- the plan ---------- */
  hm(x) { const m = toMin(x); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; },
  texts() { return { channel: t('phChan'), private: t('phPriv'), done: t('markDone'), later: t('phLater'), renew: t('phRenew') }; },
  plan() {
    const st = State.get(), tk = todayKey(), snooze = Pro.mem().snooze, now = Date.now(); let items = [], until = addDays(tk, this.DAYS), cut = false; const old = new Set(Pro.today().filter(o => o.over).map(o => o.occ));
    for (let i = -1; i <= this.DAYS; i++) {   // yesterday only for "in 10 minutes" over midnight
      const date = addDays(tk, i);
      Sched.on(date).forEach(o => {
        if (o.status || !isTime(o.time)) return; const due = snooze[Pro.key(o)], wait = due > now - 36e5; if (i < 0 && !old.has(o.occ)) return;
        items.push({ id: o.occ, date, time: this.hm(o.time), title: String(o.r.title || t('kind_' + o.r.kind)), body: [t('kind_' + o.r.kind), o.r.who].filter(Boolean).join(' · '), ...(wait ? { due } : {}) });
      });
    }
    if (items.length > this.MAX) {   // only whole days: "until" must be true
      const d = items[this.MAX].date, whole = items.filter(x => x.date < d); cut = true; until = whole.length ? addDays(d, -1) : d; items = whole.length ? whole : items.slice(0, this.MAX);
    }
    // something comes after "until": a repeating reminder, or one appointment further away
    const more = cut || st.reminders.some(r => r.active !== false && (r.once ? !st.moves[`${r.id}|${r.date}`] && r.date > until && !st.status[`${r.id}|${r.date}`] : P2.arr(r.days).length > 0 && (!r.until || r.until > addDays(until, 1))))
      || Object.entries(st.moves).some(([occ, m]) => m && m.date > until && !st.status[occ] && st.reminders.some(r => r.active !== false && occ.startsWith(r.id + '|')));
    return { v: 1, texts: this.texts(), inApp: st.settings.nowCard !== false, more, until, items };
  },
  /** the answers first, then the plan, and only when it is another one */
  push() {
    clearTimeout(this.timer); this.timer = 0; if (!this.ready()) return; this.take();
    if (!this.read().on) { this.sent = ''; return; }
    const j = JSON.stringify(this.plan()); if (j === this.sent) return; this.call('remPlan', j); this.sent = j;
  },
  soon() { if (!this.can()) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 350); },

  /* ---------- the answers from the notification ---------- */
  find(id) { const mv = State.get().moves[id], day = mv ? mv.date : String(id).split('|')[1]; return isKey(day) ? Sched.on(day).find(o => o.occ === id) || null : null; },
  take() {
    if (!this.ready()) return; let list; try { list = JSON.parse(this.call('remTake') || '[]'); } catch (e) { list = []; }
    const done = []; let later = false;
    P2.arr(list).filter(isObj).forEach(a => {
      const o = this.find(a.id); if (!o || o.status || o.key !== a.date || !isTime(o.time) || this.hm(o.time) !== a.time) return;   // gone, moved or answered meanwhile: nothing is changed
      if (a.act === 'done') { Sched.setStatus(o.occ, 'done'); done.push(o); }   // the person's own tap is the yes
      else if (a.act === 'later' && Number.isFinite(a.due) && a.due < Date.now() + 86400000 && (a.due > Date.now() - 36e5 || o.key === todayKey())) { Pro.mem().snooze[Pro.key(o)] = a.due; later = later || a.due > Date.now(); this.away(o.occ); }
      else return;
      this.changed = true;
    });
    if (!this.changed) return; this.changed = false;
    State.save(); State.saveNow(); Notify.schedule(); this.redraw(); this.tell(done, later);   // saved at once: the phone has already forgotten these answers
  },
  away(occ) { if (Pro.cur && Pro.cur.occ === occ) Pro.hide(); if (Pro.waiting && Pro.waiting.occ === occ) { Pro.waiting = null; Pro.paintChip(); } },
  redraw() { if (Board.isOpen()) Board.render(); else UI.render(); },
  /** says what was marked, never on a locked phone and never while nobody can see it: then it waits */
  tell(done, later) {
    if (this.locked() || document.visibilityState !== 'visible') { const w = this.told || { done: [], later: false }; this.told = { done: [...w.done, ...done], later: w.later || later }; return; }
    this.told = null; const left = done.filter(o => State.get().status[o.occ] === 'done');
    if (left.length) UI.toast(t('phDone', { list: left.map(o => `\u2068${o.r.title}\u2069`).join(L() === 'ar' || L() === 'ur' ? '، ' : ', ') }), 8000, { label: t('undo'), fn: () => { if (this.locked()) return; left.forEach(o => { if (State.get().status[o.occ] === 'done') Sched.setStatus(o.occ, null); }); this.redraw(); Notify.schedule(); } });
    else if (later) UI.toast(t('phLaterT'), 5000);
  },
  /** in front again, or unlocked: what waited comes now */
  front() { if (!this.ready() || this.locked() || document.visibilityState !== 'visible') return; if (this.told) this.tell(this.told.done, this.told.later); if (this.toOpen) this.open(this.toOpen); },

  /* ---------- the page's own card ---------- */
  /** shows the card for this one now. Another card that is open comes back afterwards. */
  showNow(o, over) { const c = Pro.cur; if (c && c.occ !== o.occ) delete Pro.mem().said[Pro.key(c)]; if (over || !Pro.blocked()) { Pro.show(o); if (over) Pro.el.classList.add('over'); } else Pro.defer(o); },
  due(id) {
    if (!this.ready() || this.locked()) return; this.take(); const o = Pro.due().find(x => x.occ === id), c = Pro.cur;
    if (o && c && c.occ !== id && Date.now() - (Pro.mem().said[Pro.key(c)] || 0) > 60000) this.showNow(o);   // an old card must not hide the new reminder
    else Pro.tick();   // two at the same minute come one after the other
  },
  open(id) {
    if (!this.ready()) return; if (this.locked()) { this.toOpen = id; return; } this.toOpen = ''; this.take();
    if (UI.tab !== 'today' || Easy.sub) UI.go('today'); const o = this.find(id);
    if (o && !o.status && (Pro.today().some(x => x.over && x.occ === id) || o.key === todayKey() && toMin(o.time) <= nowMin()) && !(Pro.cur && Pro.cur.occ === id)) this.showNow(o, UI.sheetOpen || Pro.blocked());   // over an open form or page, which stays as it is
  },
  /** everything is deleted: the phone forgets the plan too */
  forget() { if (this.can()) this.call('remOff'); },

  /* ---------- the card in Settings → Connections ---------- */
  html() {
    const app = this.can(), s = app ? this.read() : {}, on = s.on === true, bad = on && (s.allowed === false || s.channel === false), no = !on && this.refused, label = t(app ? bad ? 'phBad' : on ? 'phOn' : 'phOff' : 'phWeb');
    const li = (icon, cls, a, b) => `<li class="${cls}">${Conn.svg(Conn.I[icon] || this.I[icon])}<span><b>${h(t(a))}</b>${h(b)}</span></li>`, set = `<button class="btn block" data-act="ph-settings">${h(t('phSet'))}</button>`;
    return `<section class="cncard phcard" aria-labelledby="cnR"><div class="cnh"><span class="ezi">${Conn.svg(Conn.I.R)}</span><h2 id="cnR">${h(t('cnR'))}<em class="${on && !bad ? 'on' : bad ? '' : 'off'}">${h(label)}</em></h2><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}"${app ? '' : ' aria-disabled="true"'} aria-label="${h(t('cnR'))}${app ? '' : '. ' + h(label)}" data-act="${app ? 'ph-switch' : 'ph-no'}"${bad || no ? ' aria-describedby="phBox"' : ''}></button></div><p>${h(t('cnRs'))}</p>
      ${bad || no ? `<div class="phbox"><p id="phBox">${Conn.svg(this.I.warn)}<span>${h(t(bad ? 'phBlock' : 'phNo'))}</span></p>${set}</div>` : ''}${on && s.exact === false ? `<p class="phlate">${h(t('phLate'))}</p>` : ''}
      ${on && !bad ? `<button class="btn block phtry" data-act="ph-test" aria-describedby="phTryS">${h(t('phTry'))}</button><p class="phhint" id="phTryS">${h(t('phTryS'))}</p>` : ''}
      <details><summary>${h(t('phHow'))}${Conn.svg(Conn.I.more)}</summary><ul>${li('will', 'will', 'phWill', t('cnRw'))}${li('not', 'not', 'phNot', t('cnRn'))}${li('lock', '', 'phLock', t('phLockS', { text: t('phPriv') }))}${li('two', '', 'phTwo', t('phTwoS', { a: t('markDone'), b: t('phLater') }))}${li('phone', '', 'phStay', t('phStayS'))}</ul></details></section>`;
  },
  I: { warn: 'M12 4 3 19.500h18zM12 10v4.500M12 17h.01', lock: 'M7 11h10a1.500 1.500 0 0 1 1.500 1.500v6A1.500 1.500 0 0 1 17 20H7a1.500 1.500 0 0 1-1.500-1.500v-6A1.500 1.500 0 0 1 7 11zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', two: 'M4 5h16v5.500H4zM4 13.500h16V19H4z', phone: 'M8.500 3h7A1.500 1.500 0 0 1 17 4.500v15a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 7 19.500v-15A1.500 1.500 0 0 1 8.500 3zM11 18h2' },
  /** only this card is drawn again: the page does not jump, "How it works" stays open, the focus stays */
  paint() {
    const el = $('#s-family .phcard'); if (!el) return; const open = $('details', el).open, a = document.activeElement, act = a && el.contains(a) ? a.dataset.act || 'summary' : '';
    el.outerHTML = this.html(); const now = $('#s-family .phcard'); $('details', now).open = open;
    if (act) { const b = $(act === 'summary' ? 'summary' : `[data-act="${act}"]`, now) || $('.toggle', now); b.focus({ preventScroll: true }); }
  },
  turnOn() { this.asked = 'on'; this.want = 0; this.call('remOn'); },
  /** the phone says how it is now */
  state(raw) {
    if (!this.can()) return; const s = this.use(raw), asked = this.asked; this.asked = '';
    this.refused = !s.on && s.allowed === false && (asked === 'on' || this.refused); if (!s.on) this.sent = '';
    if (!s.on && s.allowed && this.want > Date.now()) return this.turnOn();   // switched on here, then allowed in the phone's settings: finish it
    this.paint(); Notify.schedule(); if (s.on) this.push();
    if (asked) UI.toast(t(s.on ? 'phIsOn' : 'phIsOff'));
  },
  start() { if (!this.can()) return; this.read(); Notify.schedule(); this.push(); },
};

{ const _c = Conn.card; Conn.card = function (k) { return k !== 'R' ? _c.apply(this, arguments) : Phone.old() ? _c.apply(this, arguments).replace('data-act="cn-soon"', 'data-act="ph-no"').replaceAll(h(t('cnSoon')), h(t('phNew'))) : Phone.html(); }; }
Act['ph-no'] = () => UI.toast(t(Phone.old() ? 'phOld' : 'phWebT'), 4000);
Act['ph-switch'] = () => { if (Phone.read().on) { Phone.asked = 'off'; Phone.want = 0; Phone.call('remOff'); } else Phone.turnOn(); };
Act['ph-settings'] = () => { if (Phone.refused) Phone.want = Date.now() + 10 * 60000; Phone.call('remSettings'); };
Act['ph-test'] = () => { Phone.call('remTest', JSON.stringify({ title: t('phTestT'), body: t('phTestB') })); UI.toast(t('phTryT'), 6000); };

HimmaNative.onReminders = s => Phone.state(s);
HimmaNative.onReminderAnswer = () => Phone.take();
HimmaNative.onReminderDue = id => Phone.due(String(id));
HimmaNative.onReminderOpen = id => Phone.open(String(id));
['onUnlocked', 'onResume'].forEach(k => { const f = HimmaNative[k]; HimmaNative[k] = function () { const r = f.apply(this, arguments); Phone.front(); return r; }; });

/* every change of the plan goes through one of these */
['save', 'saveNow'].forEach(k => { const f = State[k]; State[k] = function () { const r = f.apply(this, arguments); Phone.soon(); return r; }; });
{ const _s = Notify.schedule; Notify.schedule = function () { if (Phone.works()) { this.timers.forEach(clearTimeout); this.timers = []; } else _s.apply(this, arguments); Phone.soon(); }; }   // the old reminder while the page is open: not next to the real one
{ const _t = Pro.tick; Pro.tick = function () { if (Phone.works() && document.visibilityState !== 'visible') return; if (Phone.day !== todayKey()) { Phone.day = todayKey(); Phone.soon(); } return _t.apply(this, arguments); }; }   // in the background the phone reminds, not the page as well
document.addEventListener('visibilitychange', () => { if (!Phone.can()) return; Phone.push(); Phone.front(); });   // leaving: the newest plan at once. Back: the answers first, before the card
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => Phone.start()); else Phone.start();
/* a locked phone shows no name of a reminder, also not in a message that is still on the screen */
if (window.Lock) { const _k = Lock.set; Lock.set = function (on) { if (on) { const x = $('#toast'); x.classList.remove('show'); x.textContent = ''; } return _k.apply(this, arguments); }; }
/* the old switch "10 minutes before, while Himmapod is open" has nothing to do while the phone reminds */
{ const _f = UI.renderFamily; UI.renderFamily = function () { _f.apply(this, arguments); if (Phone.works()) { const b = $('#s-family [data-act=tog-notify]'); if (b) (b.closest('.switch') || b).remove(); } }; }
