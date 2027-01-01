/* Himmapod Part 2 — the AI agent.
   Loaded after app.js inside the same <script>, so it can use and replace Part 1 pieces.
   The agent lives on the server (netlify/functions/agent.mjs). This file is the client:
   it sends a small context, gets back a message + actions, applies them and offers Undo. */
APP.version = '5.10.0'; APP.build = 'himma-five-10';

/* ------------------------------------------------------------ strings */
// The four carer dictionaries load later, so choose the language when the notice appears.
function voiceNotice(kind) {
  const messages = {
    own: { en: 'This device has no voice of its own for this. Please read it on the screen.' },
    playback: {
      en: 'I can’t read aloud right now.', ar: 'لا أستطيع القراءة بصوت عالٍ الآن.',
      ur: 'میں ابھی آواز میں نہیں پڑھ سکتی۔', hi: 'मैं अभी बोलकर नहीं पढ़ सकती।',
      tl: 'Hindi ko ito mabasa nang malakas ngayon.', ml: 'ഇപ്പോൾ എനിക്ക് ഉറക്കെ വായിക്കാൻ കഴിയുന്നില്ല.'
    },
    missed: {
      en: 'I didn’t hear that. Try again or type.', ar: 'لم أسمعك. حاول مرة أخرى أو اكتب.',
      ur: 'مجھے سنائی نہیں دیا۔ دوبارہ بولیں یا لکھیں۔', hi: 'मुझे सुनाई नहीं दिया। फिर से बोलें या टाइप करें।',
      tl: 'Hindi ko narinig. Magsalita ulit o mag-type.', ml: 'ഞാൻ കേട്ടില്ല. വീണ്ടും പറയുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക.'
    },
    unsupported: {
      en: 'Voice input is unavailable. Please type.', ar: 'الإدخال الصوتي غير متاح. يرجى الكتابة.',
      ur: 'آواز سے پیغام دینا ممکن نہیں ہے۔ براہ کرم لکھیں۔', hi: 'अभी बोलकर नहीं पूछ सकते। कृपया टाइप करें।',
      tl: 'Hindi magamit ang mikropono. Mag-type muna.', ml: 'ഇപ്പോൾ ശബ്ദം ഉപയോഗിക്കാൻ കഴിയില്ല. ദയവായി ടൈപ്പ് ചെയ്യുക.'
    },
    denied: {
      en: 'Allow microphone access or type instead.', ar: 'اسمح باستخدام الميكروفون أو اكتب.',
      ur: 'مائیکروفون استعمال کرنے کی اجازت دیں یا لکھیں۔', hi: 'माइक की अनुमति दें या टाइप करें।',
      tl: 'Payagan ang paggamit ng mikropono o mag-type.', ml: 'മൈക്രോഫോൺ ഉപയോഗിക്കാൻ അനുവദിക്കുക അല്ലെങ്കിൽ ടൈപ്പ് ചെയ്യുക.'
    }
  };
  UI.toast(messages[kind][L()] || messages[kind].en, 4800);
}

Object.assign(STR.en, {
  askHello: "Hi, I'm Himmapod. Tell me what you need in your own words. I can plan a visit with PoD parking, move a missed session, set reminders, track benefits and draft messages for you.",
  sugg1: 'Plan a visit to Yas Mall on Saturday morning', sugg2: 'We missed therapy today. Fix it.', sugg3: 'What should we apply for next?', sugg4: 'Read a letter for me', sugg5: 'Show the emergency card',
  rUnknown: "I'm in basic mode, so I can't do that yet. Try a suggestion, or open a tab below.",
  benefitsNote: 'Eligibility, fees and steps differ by emirate and authority, and they change. Himmapod gives guidance only. Always confirm with the issuing authority.',
  tripSoon: 'Access details come from map data and your own notes. They can be wrong or out of date. Please confirm on arrival.',
  agentOn: 'AI agent on', agentOff: 'Basic mode', agentNoKey: 'AI key missing', agentCode: 'Access code needed', agentChecking: 'Checking…',
  thinking: 'Himmapod is working on it…', clearChat: 'Clear chat', undoAll: 'Undo these changes', undone: 'Changes undone',
  aAdded: 'Reminder added', aMoved: 'Moved', aDone: 'Marked done', aSkipped: 'Marked skipped', aBenefit: 'Benefit updated', aPlace: 'Place saved',
  aNotFound: 'I could not find that reminder, so nothing was changed.', aNoMed: "I do not move or skip medicine. Please follow the doctor's or pharmacist's advice.", aPast: 'That date is in the past, so I did not add it', aExists: 'Already in your plan', everyDay: 'every day',
  draftFor: 'Draft message for {to}', draftAny: 'Draft message', sendWa: 'WhatsApp', copy: 'Copy', copied: 'Copied', share: 'Share',
  savePlace: 'Save place', placeSaved: 'Place saved', planVisitAi: 'Plan a visit', visitMsg: 'Plan a visit to {place}.',
  aiConsentT: 'Before the AI agent helps', aiConsentL: "To answer, Himmapod sends some details to the AI service (Claude, by Anthropic) through this app's own server.",
  aiSent: 'Sent: first names, age, needs, emirate, reminder titles and times, benefits, saved places, and the letters you ask Himmapod to read.',
  aiNotSent: 'Never sent: phone numbers, and the medical details on the emergency card (conditions, allergies, medicine list, blood type).',
  aiLimits: 'Himmapod is not a doctor. It cannot book, pay or submit forms. It prepares, reminds and drafts. You stay in control and can undo its changes.',
  agree: 'I agree', notNow: 'Not now',
  aiAgent: 'AI agent', aiAllow: 'Allow the AI agent', aiAllowSub: 'Sends the details below to get answers', aiPhotos: 'Read letter photos with the AI', aiPhotosSub: 'More accurate and reads PDFs. Off: photos are read on this phone only.',
  accessCode: 'Access code', accessCodeHelp: 'Only needed if the app owner set one.', agentAddr: 'Agent address', agentAddrHelp: 'Leave empty to use this site. Change it only if the owner gave you an address.', badAddr: 'The address must start with https://',
  agOwner: 'Only for the app owner', testConn: 'Test connection', connOk: 'Connected. Model: {model}. Place search: {places}.', connNoKey: 'The server answers, but the AI key is missing (ANTHROPIC_API_KEY). Place search still works.', connCode: 'The server needs the correct access code.', connOff: 'I can’t reach my AI right now. Please check the internet. The rest of the app still works.',
  planTitle: 'Your personal plan', planLead: 'Himmapod builds a short list of what to apply for next, with steps for your emirate.', planBuild: 'Build my plan', planRebuild: 'Update', planBuilding: 'Building your plan…',
  planSteps: 'Steps', planDocs: 'Usually asked for', planVerify: 'Confirm first', planAuthority: 'Who handles it', planStepsDone: '{a} of {b} steps done', planApplied: 'I applied', planNeedAgent: 'The plan needs the AI agent. Check Family → AI agent.', planFail: 'Could not build the plan. Please try again.',
  searchPlaces: 'Find a place', searchPh: 'e.g. Yas Mall, Abu Dhabi', search: 'Search', searching: 'Searching…', noResults: 'No places found. Try the name with the city.', searchNeedAgent: 'Live search needs the agent connection. You can still add places by hand.',
  srcGoogle: 'Google Maps data', srcOsm: 'OpenStreetMap data', confirmArrival: 'Confirm on arrival',
  explainBtn: 'Explain in plain words', explaining: 'Himmapod is reading the letter…', exSummary: 'In plain words', exPoints: 'Key facts', exTodo: 'What to do', exDates: 'Dates to remember',
  explainNeedAgent: 'Explaining needs the AI agent. You can still listen to the letter and add its dates.', explainFail: 'Could not explain this letter. Please try again.', needText: 'Add the letter text first',
  letterNote: 'Himmapod explains what the letter says. It does not give medical or legal advice.',
  choosePdf: 'Choose a PDF', pdfNeedAgent: 'PDF letters need the AI agent. You can paste the text instead.', pdfTooBig: 'This PDF is too large (3 MB at most).', aiReading: 'Himmapod is reading the letter…', aiReadFail: 'The AI could not read it. Trying on the phone…',
  photoModeAi: 'Photos and PDFs you choose here are sent to the AI service to be read. Only the text you save is kept.', photoModePhone: 'Photos are read on this phone and are not kept. Only the text you save is kept.',
  tapAnswer: 'Tap an answer', fixIt: 'Ask Himmapod to fix', fixMsg: 'We missed {title} today at {time}. Please move it to the next free slot and draft a short message to let them know.',
  aiBusy: 'The AI is busy. Please try again in a moment.', aiFail: 'I could not reach the AI agent just now. Please try again.',
});
Object.assign(STR.ar, {
  askHello: 'مرحباً، أنا Himmapod. أخبرني بما تحتاج بكلماتك. أستطيع التخطيط لزيارة مع مواقف أصحاب الهمم، وتأجيل جلسة فائتة، وضبط التذكيرات، ومتابعة الخدمات، وكتابة الرسائل لك.',
  sugg1: 'خطط لزيارة ياس مول صباح السبت', sugg2: 'فاتتنا جلسة العلاج اليوم. رتّب الأمر.', sugg3: 'ما الذي نتقدم له بعد ذلك؟', sugg4: 'اقرأ لي رسالة', sugg5: 'اعرض بطاقة الطوارئ',
  rUnknown: 'أنا في الوضع الأساسي، لذلك لا أستطيع ذلك الآن. جرّب أحد الاقتراحات، أو افتح أحد الأقسام بالأسفل.',
  benefitsNote: 'تختلف الأهلية والرسوم والخطوات حسب الإمارة والجهة، وقد تتغير. Himmapod تقدم إرشاداً فقط. تأكد دائماً من الجهة المصدرة.',
  tripSoon: 'تفاصيل الوصول تأتي من بيانات الخرائط ومن ملاحظاتك. قد تكون خاطئة أو قديمة. يرجى التأكد عند الوصول.',
  agentOn: 'الوكيل الذكي يعمل', agentOff: 'الوضع الأساسي', agentNoKey: 'مفتاح الذكاء الاصطناعي مفقود', agentCode: 'مطلوب رمز الدخول', agentChecking: 'جارٍ التحقق…',
  thinking: 'Himmapod تعمل على طلبك…', clearChat: 'مسح المحادثة', undoAll: 'تراجع عن هذه التغييرات', undone: 'تم التراجع',
  aAdded: 'تمت إضافة تذكير', aMoved: 'تم التأجيل', aDone: 'تم التعليم كمنجز', aSkipped: 'تم التعليم كمتخطى', aBenefit: 'تم تحديث الخدمة', aPlace: 'تم حفظ المكان',
  aNotFound: 'لم أجد هذا التذكير، فلم أغيّر شيئاً.', aNoMed: 'لا أؤجل الدواء ولا أتخطاه. يرجى اتباع نصيحة الطبيب أو الصيدلي.', aPast: 'هذا التاريخ في الماضي، فلم أضفه', aExists: 'موجود في خطتك', everyDay: 'كل يوم',
  draftFor: 'مسودة رسالة إلى {to}', draftAny: 'مسودة رسالة', sendWa: 'واتساب', copy: 'نسخ', copied: 'تم النسخ', share: 'مشاركة',
  savePlace: 'حفظ المكان', placeSaved: 'تم حفظ المكان', planVisitAi: 'خطط لزيارة', visitMsg: 'خطط لزيارة {place}.',
  aiConsentT: 'قبل أن يساعدك الوكيل الذكي', aiConsentL: 'للإجابة، ترسل Himmapod بعض التفاصيل إلى خدمة الذكاء الاصطناعي (Claude من Anthropic) عبر خادم هذا التطبيق.',
  aiSent: 'يُرسل: الأسماء الأولى، العمر، الاحتياجات، الإمارة، عناوين التذكيرات وأوقاتها، الخدمات، الأماكن المحفوظة، والرسائل التي تطلب من Himmapod قراءتها.',
  aiNotSent: 'لا يُرسل أبداً: أرقام الهواتف، والتفاصيل الطبية في بطاقة الطوارئ (الحالات، الحساسية، قائمة الأدوية، فصيلة الدم).',
  aiLimits: 'Himmapod ليست طبيباً. لا تستطيع الحجز أو الدفع أو تقديم النماذج. هي تجهّز وتذكّر وتكتب المسودات. القرار لك، ويمكنك التراجع عن تغييراتها.',
  agree: 'أوافق', notNow: 'ليس الآن',
  aiAgent: 'الوكيل الذكي', aiAllow: 'السماح للوكيل الذكي', aiAllowSub: 'يرسل التفاصيل المذكورة بالأسفل للحصول على إجابات', aiPhotos: 'قراءة صور الرسائل بالذكاء الاصطناعي', aiPhotosSub: 'أدق ويقرأ ملفات PDF. عند الإيقاف: تُقرأ الصور على هذا الهاتف فقط.',
  accessCode: 'رمز الدخول', accessCodeHelp: 'مطلوب فقط إذا حدده مالك التطبيق.', agentAddr: 'عنوان الوكيل', agentAddrHelp: 'اتركه فارغاً لاستخدام هذا الموقع. غيّره فقط إذا أعطاك المالك عنواناً.', badAddr: 'يجب أن يبدأ العنوان بـ https://',
  agOwner: 'لمالك التطبيق فقط', testConn: 'اختبار الاتصال', connOk: 'متصل. النموذج: {model}. البحث عن الأماكن: {places}.', connNoKey: 'الخادم يستجيب، لكن مفتاح الذكاء الاصطناعي مفقود. البحث عن الأماكن ما زال يعمل.', connCode: 'الخادم يحتاج رمز الدخول الصحيح.', connOff: 'تعذر الوصول إلى الوكيل. التطبيق ما زال يعمل في الوضع الأساسي.',
  planTitle: 'خطتك الشخصية', planLead: 'تبني Himmapod قائمة قصيرة بما تتقدم له بعد ذلك، مع الخطوات حسب إمارتك.', planBuild: 'ابنِ خطتي', planRebuild: 'تحديث', planBuilding: 'جارٍ بناء خطتك…',
  planSteps: 'الخطوات', planDocs: 'المطلوب عادةً', planVerify: 'تأكد أولاً', planAuthority: 'الجهة المسؤولة', planStepsDone: '{a} من {b} خطوات منجزة', planApplied: 'تقدمت بالطلب', planNeedAgent: 'الخطة تحتاج الوكيل الذكي. راجع العائلة ← الوكيل الذكي.', planFail: 'تعذر بناء الخطة. حاول مرة أخرى.',
  searchPlaces: 'ابحث عن مكان', searchPh: 'مثال: ياس مول، أبوظبي', search: 'بحث', searching: 'جارٍ البحث…', noResults: 'لم يتم العثور على أماكن. جرّب الاسم مع المدينة.', searchNeedAgent: 'البحث المباشر يحتاج اتصال الوكيل. يمكنك إضافة الأماكن يدوياً.',
  srcGoogle: 'بيانات خرائط Google', srcOsm: 'بيانات OpenStreetMap', confirmArrival: 'تأكد عند الوصول',
  explainBtn: 'اشرح بكلمات بسيطة', explaining: 'Himmapod تقرأ الرسالة…', exSummary: 'بكلمات بسيطة', exPoints: 'أهم المعلومات', exTodo: 'ما المطلوب', exDates: 'تواريخ مهمة',
  explainNeedAgent: 'الشرح يحتاج الوكيل الذكي. يمكنك الاستماع إلى الرسالة وإضافة تواريخها.', explainFail: 'تعذر شرح هذه الرسالة. حاول مرة أخرى.', needText: 'أضف نص الرسالة أولاً',
  letterNote: 'Himmapod تشرح ما تقوله الرسالة. لا تقدم نصيحة طبية أو قانونية.',
  choosePdf: 'اختر ملف PDF', pdfNeedAgent: 'رسائل PDF تحتاج الوكيل الذكي. يمكنك لصق النص بدلاً من ذلك.', pdfTooBig: 'ملف PDF كبير جداً (3 ميغابايت كحد أقصى).', aiReading: 'Himmapod تقرأ الرسالة…', aiReadFail: 'تعذرت القراءة بالذكاء الاصطناعي. جارٍ المحاولة على الهاتف…',
  photoModeAi: 'الصور وملفات PDF التي تختارها هنا تُرسل إلى خدمة الذكاء الاصطناعي لقراءتها. يُحفظ فقط النص الذي تحفظه.', photoModePhone: 'تُقرأ الصور على هذا الهاتف ولا تُحفظ. يُحفظ فقط النص الذي تحفظه.',
  tapAnswer: 'اضغط على إجابة', fixIt: 'اطلب من Himmapod الحل', fixMsg: 'فاتنا موعد {title} اليوم الساعة {time}. يرجى تأجيله إلى أقرب وقت متاح وكتابة رسالة قصيرة لإبلاغهم.',
  aiBusy: 'الذكاء الاصطناعي مشغول. حاول بعد قليل.', aiFail: 'تعذر الوصول إلى الوكيل الذكي الآن. حاول مرة أخرى.',
});

/* ------------------------------------------------------------ small helpers */
const P2 = {
  str: (v, n) => cut(String(v ?? '').trim(), n),
  arr: (v) => Array.isArray(v) ? v : [],
  tri: (v) => v === 'yes' || v === true ? 'yes' : v === 'no' || v === false ? 'no' : 'unknown',
  time: (v) => { const m = isTime(v) ? toMin(v) : null; return m == null ? '' : `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; },
  wait: (ms) => new Promise(r => setTimeout(r, ms)),
  b64: (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(new Error('read failed')); r.readAsDataURL(file); }),
  async copy(text) { try { await navigator.clipboard.writeText(text); } catch (e) { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) { } ta.remove(); } UI.toast(t('copied')); },
  wa(phone) { let d = latin(phone).replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); else if (/^09\d{9}$/.test(d)) d = '63' + d.slice(1); else if (d.startsWith('0')) d = '971' + d.slice(1); return d; },
};

/* ------------------------------------------------------------ agent client */
// The person who set up a shared phone need not be the person talking to Himma.
// Use the active Ask mode. Never infer who is speaking from a disability.
const AskSpeaker = {
  parent(st = State.get()) {
    return !st.settings.kidLock && (L() === 'en' ? !!st.settings.parentMode : st.user.role !== 'self');
  },
  name(st = State.get()) {
    const name = this.parent(st) ? st.user.name : String(st.person.name || '').trim() ||
      (st.user.role === 'self' ? st.user.name : '');
    return P2.str(name, 60).trim().split(/\s+/)[0].slice(0, 30);
  },
  child(st = State.get()) {
    const age = parseInt(st.person.age, 10);
    return !this.parent(st) && (st.settings.kidLock === true || age > 0 && age < 18);
  },
};
const Agent = {
  HOME: 'https://himmapod.netlify.app',   // the Android app is not a website: it needs the address of its own server from the first start
  status: 'unknown', info: null, base: null, busy: false, checked: 0, checking: null,
  urls() {
    // a site address like https://himma.netlify.app also works: the agent path is added for you
    let custom = P2.str(State.get().settings.agentUrl, 300).replace(/\/+$/, '');
    if (custom && /^https:\/\//i.test(custom) && !/\/(api\/agent|\.netlify\/functions\/agent)$/i.test(custom)) custom += '/api/agent';
    return [...(custom ? [custom] : []), ...(window.HimmaAndroid ? [this.HOME + '/api/agent'] : location.protocol === 'file:' ? [] : ['/api/agent', '/.netlify/functions/agent'])];
  },
  headers() { const code = P2.str(State.get().settings.agentCode, 80); return code ? { 'x-access-code': code } : {}; },
  async fetchT(url, opts, ms) { const c = new AbortController(); const tm = setTimeout(() => c.abort(), ms); try { return await fetch(url, { ...opts, signal: c.signal }); } finally { clearTimeout(tm); } },
  reset() { this.status = 'unknown'; this.base = null; this.info = null; this.checked = 0; },
  /** Finds the agent endpoint. Returns 'online' | 'nokey' | 'code' | 'offline'. */
  async health(force) {
    if (!force && this.status !== 'unknown' && Date.now() - this.checked < 120000) return this.status;
    if (this.checking) return this.checking;
    this.checking = (async () => {
      for (const u of this.urls()) {
        try {
          const r = await this.fetchT(u, { method: 'GET', headers: this.headers() }, 6000);
          if (r.status === 401) { this.base = u; this.info = null; return 'code'; }
          if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) continue;
          const j = await r.json(); if (!j || j.service !== 'himma-agent') continue;
          this.base = u; this.info = j; return j.hasKey ? 'online' : 'nokey';
        } catch (e) { /* try the next address */ }
      }
      this.base = null; this.info = null; return 'offline';
    })();
    try { this.status = await this.checking; } finally { this.checking = null; this.checked = Date.now(); }
    return this.status;
  },
  /** every request goes through here: no yes, no personal detail; phone numbers and the names of medicines are taken out of all texts (goesOut in safe.js) */
  async call(payload, ms = 65000) {
    if (payload.task !== 'places' && !State.get().settings.aiConsent) { const e = new Error('consent'); e.noConsent = true; throw e; }
    payload = goesOut(payload);
    if (!this.base) { await this.health(true); if (!this.base) throw new Error('offline'); }
    const onLine = this.onLine; this.onLine = null; if (onLine) payload.stream = true;   // the answer while it is being written (flow.js)
    const r = await this.fetchT(this.base, { method: 'POST', headers: { 'content-type': 'application/json', ...this.headers() }, body: JSON.stringify(payload) }, ms);
    let j = null; try { j = onLine && /ndjson/.test(r.headers.get('content-type') || '') ? await this.lines(r, onLine, ms) : await r.json(); } catch (e) { }
    if (!r.ok || !j || !j.ok) { const err = new Error((j && j.error) || `HTTP ${r.status}`); err.status = r.ok && j && j.status || r.status; err.server = !!(j && j.error); if (j && j.limit) Object.assign(err, { limit: j.limit, max: j.max, shared: j.shared === true }); throw err; }
    return j;
  },
  /** one JSON object in each line; the last one is the whole answer */
  async lines(r, onLine, ms) {
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', last = null; const tm = setTimeout(() => rd.cancel().catch(() => { }), ms);
    const one = x => { if (!x.trim()) return; let o; try { o = JSON.parse(x); } catch (e) { return; } if ('ok' in o) last = o; else try { onLine(o); } catch (e) { console.warn('line', e); } };
    try { for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf('\n')) >= 0) { one(buf.slice(0, k)); buf = buf.slice(k + 1); } } one(buf); } finally { clearTimeout(tm); }
    return last;
  },
  /** One-time consent before any personal detail leaves the phone. */
  ensureConsent() {
    const S = State.get().settings; if (S.aiConsent) return Promise.resolve(true);
    return new Promise(res => {
      const done = v => { UI.pendingConfirm = null; if (v) { S.aiConsent = true; State.save(); } setTimeout(() => res(v), 290); };
      UI.pendingConfirm = done;
      UI.sheet(t('aiConsentT'), `<p class="muted">${h(t('aiConsentL'))}</p><div class="alert info" style="margin-top:12px">${ICON.info}<div>${h(t('aiSent'))}</div></div><div class="alert ok">${ICON.check}<div>${h(t('aiNotSent'))}</div></div><p class="privacy">${h(t('sfPhoto'))}<br><br>${h(t('aiLimits'))}</p>`,
        [{ label: t('notNow'), onClick: () => done(false) }, { label: t('agree'), cls: 'primary', onClick: () => done(true) }]);
    });
  },
  /** The smallest context the task needs. Phone numbers and emergency-card medical details are never included. */
  context(kind = 'full') {
    const st = State.get(); const tk = todayKey(); const d = new Date();
    const first = (n) => P2.str(n, 60).split(/\s+/)[0].slice(0, 30);
    const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const c = { lang: L(), simple: !!st.settings.simple, now: `${tk} ${pad(d.getHours())}:${pad(d.getMinutes())}`, weekday: DAYS[d.getDay()], user: { name: first(st.user.name), role: st.user.role }, person: { name: first(st.person.name), age: st.person.age || '', needs: st.person.needs, emirate: st.person.emirate } };
    if (st.settings.parentMode && !st.settings.kidLock && c.lang === 'en') c.parentMode = true;
    if (kind === 'full' && c.lang === 'en') {
      c.speaker = AskSpeaker.parent(st) ? 'parent' : 'person';
      c.user = { name: AskSpeaker.name(st), role: c.parentMode ? (st.user.role === 'carer' ? 'carer' : 'parent') : 'self' };
    }
    if (kind === 'lite') return c;
    c.benefits = st.benefits.map(b => ({ key: b.key || undefined, title: b.key ? STR.en['b_' + b.key] : b.title, status: b.status, expiry: endOf(b) || undefined }));
    if (kind === 'plan') return c;
    const up = [];
    for (let i = -1; i <= 13 && up.length < 50; i++) { const k = addDays(tk, i); Sched.on(k).forEach(o => { const missed = Sched.isMissed(o); if (i < 0 && !missed) return; up.push({ occ: o.occ, date: k, day: DAYS[parseKey(k).getDay()], time: o.time, title: o.r.kind === 'medicine' ? 'Medicine' : o.r.title, kind: o.r.kind, who: o.r.who || undefined, status: o.status || (missed ? 'missed' : 'due') }); }); }
    c.upcoming = up;
    c.reminders = st.reminders.filter(r => r.active !== false).slice(0, 40).map(r => ({ title: r.kind === 'medicine' ? 'Medicine' : r.title, kind: r.kind, time: r.time, repeat: r.once ? `once ${(st.moves[`${r.id}|${r.date}`] || r).date}` : (r.days || []).map(x => DAYS[x].slice(0, 3)).join(','), who: r.who || undefined, notes: r.kind !== 'medicine' && r.notes ? r.notes.slice(0, 120) : undefined }));
    c.places = st.places.slice(0, 25).map(p => ({ name: p.name, area: p.area || undefined, pod: p.pod, spots: p.spots || undefined, entrance: p.entrance, lift: p.lift, toilet: p.toilet, quiet: p.quiet || undefined }));
    c.contacts = st.contacts.slice(0, 8).map(x => ({ name: first(x.name), relation: x.relation || undefined }));
    c.docs = st.docs.slice(-6).map(x => ({ title: x.title, dates: (x.dates || []).slice(0, 4).map(y => y.key + (y.time ? ' ' + y.time : '')) }));
    return c;
  },
};

/* ------------------------------------------------------------ places helpers */
const Places = {
  clean(p) { p = p || {}; const url = P2.str(p.mapsUrl, 400); return { name: P2.str(p.name, 100), address: P2.str(p.address, 180), lat: typeof p.lat === 'number' ? p.lat : null, lng: typeof p.lng === 'number' ? p.lng : null, mapsUrl: /^https:\/\//.test(url) ? url : '', pod: P2.tri(p.pod), entrance: P2.tri(p.entrance), toilet: P2.tri(p.toilet), note: P2.str(p.note, 140), source: p.source === 'google' ? 'google' : 'osm' }; },
  maps(p) { return p.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address || p.area || ''}`.trim())}`; },
  area(p) { const parts = String(p.address || '').split(/[,،]/).map(x => x.trim()).filter(x => x && x.toLowerCase() !== p.name.toLowerCase()); const em = parts.find(x => EMIRATES.some(e => x.toLowerCase().includes(e.toLowerCase())) || Object.values(EMIRATES_AR).some(e => x.includes(e))); return (em || parts[0] || '').slice(0, 60); },
  /** the same name: capital letters, signs and the word "the" do not count */
  nameKey(n) { const x = String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/&/g, ' and ').replace(/['’‘`]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(); return x.split(' ').filter(w => w !== 'the').join(' ') || x; },
  /** the emirate that is named last in an address, or '' */
  emOf(p) { const x = `${p.area || ''} , ${p.address || ''}`.toLowerCase(); let em = '', at = -1; EMIRATES.forEach(e => { const i = Math.max(x.lastIndexOf(e.toLowerCase()), x.lastIndexOf(EMIRATES_AR[e])); if (i > at) { at = i; em = e; } }); return em; },
  /** the saved place that this one is, or null. Same name, but far away or in another emirate = another branch. */
  saved(o) {
    const k = this.nameKey(P2.str(o.name, 80)); if (!k) return null;
    const l = State.get().places.filter(x => this.nameKey(x.name) === k && this.branch(x, o)); if (!l.length) return null;
    const near = l.filter(x => this.branch(x, o) === 2), best = near.length ? near : l; if (best.some(x => !this.branch(best[0], x))) return best.find(x => !x.area && !Number.isFinite(x.lat)) || null;   // two branches fit and nothing says which one: not sure
    return best.find(x => x.name.toLowerCase() === String(o.name).trim().toLowerCase()) || best[0];
  },
  /** Can two places with one name be the same branch? 0 = no, 1 = nothing speaks against it, 2 = the position or the area says so. */
  branch(a, b) {
    const num = Number.isFinite, la = a.lng ?? a.lon, lb = b.lng ?? b.lon; if (num(a.lat) && num(la) && num(b.lat) && num(lb)) return Math.hypot((a.lat - b.lat) * 111, (la - lb) * 101) < 2 ? 2 : 0;
    const ea = this.emOf(a), eb = this.emOf(b); if (ea && eb && ea !== eb) return 0; const wa = this.areaWords(a.area), wb = this.areaWords(b.area), all = (p) => this.areaWords(`${p.area || ''} ${p.address || ''}`), hit = wa.some(w => all(b).includes(w)) || wb.some(w => all(a).includes(w));
    if (hit) return 2; if (wa.length && wb.length) return 0; return ea && ea === eb ? 2 : 1;
  },
  /** the words of the area or address, without the emirate and words like "street" */
  areaWords(area) { let x = ` ${this.nameKey(area)} `; EMIRATES.forEach(e => [e, EMIRATES_AR[e]].forEach(y => { x = x.replaceAll(` ${this.nameKey(y)} `, ' '); })); return x.split(' ').filter(w => w.length > 2 && !/^(?:street|road|city|island|area|mall|uae|emirates|united|arab|near|شارع|جزيرة|مدينة|منطقة|الامارات|الإمارات)$/.test(w) && !/^\d+$/.test(w)); },
  same(a, b) { return this.nameKey(a.name) === this.nameKey(b.name) && this.branch(a, b) > 0; },
  /** Adds or updates a saved place by name. Never replaces a known value with "unknown". */
  upsert(o) {
    const st = State.get(); const name = P2.str(o.name, 80); if (!name) return null;
    let p = this.saved({ ...o, name });
    if (!p) { p = { id: uid(), name, area: '', pod: 'unknown', spots: '', entrance: 'unknown', lift: 'unknown', toilet: 'unknown', quiet: '', notes: '' }; st.places.push(p); }
    ['pod', 'entrance', 'lift', 'toilet'].forEach(k => { const v = P2.tri(o[k]); if (v !== 'unknown') p[k] = v; });
    [['area', 60], ['spots', 120], ['quiet', 80], ['notes', 300]].forEach(([k, n]) => { const v = P2.str(o[k], n); if (v) p[k] = v; });
    const lng = o.lng ?? o.lon; if (Number.isFinite(o.lat) && Number.isFinite(lng)) { p.lat = o.lat; p.lng = lng; }   // tells two branches with one name apart
    p.updated = new Date().toISOString(); return p;
  },
  /** "Save place", or a green "Saved" that opens it */
  saveBtn(p, act, attrs, label, cls = '') { const s = this.saved(p); return `<button class="btn sm plsave ${s ? 'is-saved' : cls}" data-act="${act}" ${attrs}${s ? ` aria-label="${h(t('plOpenB', { place: p.name }))}"` : ''}>${s ? ICON.check : ICON.plus}<span>${h(s ? t('plSavedB') : label)}</span></button>`; },
  /** the save buttons on the page follow what is saved; the buttons themselves stay, so the focus stays too */
  sync() { $$('.plsave').forEach(b => { const map = b.dataset.act === 'cmap-save', p = map ? CMap.places.find(x => x.key === b.dataset.key) : this.from(b); if (!p || !!this.saved(p) === b.classList.contains('is-saved')) return; const x = document.createElement('template'); x.innerHTML = this.saveBtn(p, b.dataset.act, '', t(map ? 'cmSaveMine' : 'savePlace'), map ? '' : 'primary'); const n = x.content.firstChild; b.className = n.className; b.innerHTML = n.innerHTML; if (n.hasAttribute('aria-label')) b.setAttribute('aria-label', n.getAttribute('aria-label')); else b.removeAttribute('aria-label'); }); },
  /** a tap on the button: saves once, with the stars; when it is saved already, it opens the place */
  tapSave(el, p, make) {
    const s = this.saved(p); if (s) { if (Date.now() - (this.savedAt || 0) > 900) Act['open-place']({ dataset: { id: s.id } }); return; }   // the second tap of a double tap does nothing
    this.savedAt = Date.now(); Magic.save(el); this.upsert(make()); State.save(); buzz(20); this.sync(); UI.toast(t('placeSaved'));
  },
  card(p, attrs) {
    const tag = (k, label) => `<span class="tag ${p[k]}">${h(label)}: ${h(t(p[k]))}</span>`;
    return `<div class="pcard"><b dir="auto">${h(p.name)}</b>${p.address ? `<div class="addr" dir="auto">${h(p.address)}</div>` : ''}<div class="tags"><span class="tag ${p.pod}">P · ${h(t(p.pod))}</span>${tag('entrance', t('entrance'))}${tag('toilet', t('toilet'))}</div>${p.note ? `<div class="small" style="margin-top:6px">${h(p.note)}</div>` : ''}<div class="acts placts" dir="${document.documentElement.dir || 'ltr'}">${this.saveBtn(p, 'place-save', attrs, t('savePlace'), 'primary')}<a class="btn sm" target="_blank" rel="noopener" href="${h(this.maps(p))}">${ICON.map}<span>${t('openMaps')}</span></a><button class="btn sm" data-act="place-plan" ${attrs}>${ICON.appointment}<span>${t('planVisitAi')}</span></button></div><div class="small" style="margin-top:8px">${h(t(p.source === 'google' ? 'srcGoogle' : 'srcOsm'))} · ${h(t('confirmArrival'))}</div></div>`;
  },
  from(el) { const d = el.dataset; if (d.src === 'chat') { const m = State.get().chat[+d.i]; return m && m.places ? m.places[+d.j] : null; } return (UI.placeResults || [])[+d.j] || null; },
};

/* ------------------------------------------------------------ applying the agent's actions */
const Actions = {
  KINDS: ['medicine', 'therapy', 'appointment', 'renewal', 'other'],
  snap() { const st = State.get(); return JSON.stringify({ reminders: st.reminders, status: st.status, moves: st.moves, benefits: st.benefits, places: st.places }); },
  /** an AI never adds medicine: also not when it calls it something else, or hides it in the notes */
  isMed(title, kind, notes = '') {
    if (kind === 'medicine') return true; const x = latin(title || '').toLowerCase().trim(), z = latin(notes || '').toLowerCase(), y = `${x} . ${z}`;
    if (State.get().reminders.some(r => r.kind === 'medicine' && r.title.trim().length > 2 && x.includes(r.title.trim().toLowerCase()))) return true;
    if (this.named(y)) return true;
    // a strength or an amount: "10 mg", "2 tablets" (a bottle of water is not medicine)
    if (/\b(?:mg|mcg)\b|\b(?:one|two|three|four|half(?: an?)?)\s+(?:tablets?|pills?|capsules?|doses?|drops?|puffs?|spoons?|teaspoons?)\b/i.test(y)) return true;
    if (/\d\s*(?:mg|mcg|µg|iu|tablets?|pills?|capsules?|caps?|drops?|puffs?|sachets?|units?|ملغ|ملغم|حبة|حبات|حبوب|قطرات|قطرة|بخات|गोली|गोलियाँ|मिग्रा|گولی|گولیاں|ഗുളിക)(?![\p{L}\p{M}])/iu.test(y)) return true;
    if (/\d\s*(?:ml|مل)(?![\p{L}\p{M}])/iu.test(y) && !/water|juice|milk|ماء|حليب|عصير/i.test(y)) return true;
    const med = "(?:medicines?|medications?|meds|tablets?|pills?|capsules?|doses?|syrup|insulin|inhaler|nebuli[sz]er|antibiotics?|paracetamol|panadol|adol|ibuprofen|brufen|ritalin|concerta|melatonin|ventolin|keppra|depakine|epilim|tegretol|risperidone|risperdal|(?:eye|ear) drops|gamot)(?!\\s+(?:list|names?|report|bag|card|papers?))";
    if (new RegExp(`\\b(?:give|take|taking|swallow|drink|apply|inject|inumin|uminom|painumin)\\b[^.;\\n]{0,40}\\b${med}\\b`, 'i').test(y) || /(?:أعط|إعطاء|اعطاء|تناول|خذ|يأخذ|تأخذ)[^.،\n]{0,40}(?:دواء|أدوية|جرعة|حبوب|أنسولين)/.test(y)) return true;   // giving it, whoever is named too
    if (z.split(/[.;\n]+/).some(p => /\b(?:tablets?|pills?|capsules?|doses?|dosage|syrup)\b|جرعة|حبوب|أقراص/i.test(p) && !/\b(?:bring|buy|pick up|collect|get|refill|order|renew|ask|call|talk|discuss|show|tell|review|pack|carry|pharmacy|list)\b|أحضر|احضر|اسأل|شراء|قائمة/i.test(p))) return true;   // "Tablet after breakfast" in the notes; "Ask about the dose" is an errand
    if (/^(?:buy|pick up|collect|get|refill|order|renew|ask|call|bring|pharmacy|doctor|dr\b)|\b(?:pharmacy|review|appointment|clinic|visit|check-?up)\b|صيدلية|شراء|استلام|موعد|مراجعة|عيادة|^طبيب|^الطبيب/i.test(x)) return false;   // an errand, not a dose
    return new RegExp(`\\b${med}\\b`, 'i').test(x) || /دواء|أدوية|جرعة|حبة|حبوب|أنسولين|दवा|गोली|دوا|گولی|മരുന്ന്|ഗുളിക/.test(x);
  },
  /** words around a medicine name that say nothing: they are not looked for in other texts */
  PLAIN: new Set(('a an the of for with and or in on at to as per my his her our your is it daily every day days week weekly once twice time times morning noon midday afternoon evening night bedtime breakfast lunch dinner food meal meals water milk juice before after when if needed doctor doctors prescribed prescription take taking give giving medicine medicines medication medications meds med tablet tablets pill pills capsule capsules dose doses syrup drop drops spray inhaler injection cream ointment gel patch puff puffs sachet sachets spoon spoons teaspoon ml mg mcg iu g gram grams unit units half one two three four blue red white yellow green pink orange purple brown black big small little new old first second third last left right eye eyes ear ears nose skin heart blood pressure sugar stomach head pain fever cough cold allergy sleep asthma epilepsy diabetes thyroid emergency only none nil no not nothing school home hospital clinic pharmacy therapy speech visit appointment am pm please remind reminder box bottle bag card list routine ' +
    'gamot sa ng ang umaga gabi tanghali araw bago pagkatapos kumain pang دواء الدواء ادوية أدوية الأدوية صباح الصباح صباحا صباحاً مساء المساء مساءً ليل الليل يومي اليومي يوميا يومياً يوم كل بعد قبل مع عند في من الى إلى الفطور الإفطار الغداء العشاء الأكل حبة حبتان حبوب جرعة شراب قطرة قطرات بخاخ حسب وصفة الطبيب ملغ ملغم مل لا يوجد').split(' ')),
  /** the medicine names of this family, from the reminders and the emergency card, also without the strength: "DemoMedX 5 mg" = "demomedx" */
  medNames() {
    const st = State.get(), P = st.person || {}, W = s => latin(s).toLowerCase().match(/[\p{L}\p{M}][\p{L}\p{M}\p{N}-]*/gu) || [], people = new Set([P.name, st.user?.name, ...st.contacts.flatMap(c => [c.name, c.relation]), ...st.reminders.map(r => r.who)].flatMap(W)), out = new Set();
    [...st.reminders.filter(r => r.kind === 'medicine').map(r => r.title), ...String(P.meds || '').split(/[,;\n،؛•()+/]|\band\b/i)].forEach(s => {
      const w = W(s).filter(x => /^[a-z]/.test(x) || L() === 'ar').filter(x => !this.PLAIN.has(x) && !people.has(x)); if (!w.length) return;
      const all = latin(s).toLowerCase().trim(); if (all.length > 3) out.add(all); if (w.join(' ').length > 3) out.add(w.join(' ')); if (w[0].length > 3) out.add(w[0]);
    });
    return [...out];
  },
  /** does a text name one of them? */
  named(text) { const y = latin(text || '').toLowerCase(); return this.medNames().some(n => /^[a-z]/.test(n) ? new RegExp(`(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u').test(y) : y.includes(n)); },
  /** a medicine, also when the person saved it as another kind */
  med(r) { return this.isMed(r.title, r.kind); },
  /** where an occurrence is now: "2026-12-28|10:00" */
  at(o) { const m = State.get().moves[o.occ]; return `${m ? m.date : o.occ.split('|')[1]}|${o.time}`; },
  occ(id) { const [rid, date] = String(id || '').split('|'); const st = State.get(); const r = st.reminders.find(x => x.id === rid); if (!r || !isKey(date)) return null; const occ = `${rid}|${date}`, mv = st.moves[occ] || {}; return Sched.on(mv.date || date).some(x => x.occ === occ) ? { r, occ, time: mv.time || r.time } : null; },   // only what is really in the plan
  /** everything that was on the screen when a yes was asked for: a yes counts only for exactly this */
  seal(o) { return JSON.stringify([o.r.id, o.r.title, o.r.kind, this.at(o), State.get().status[o.occ] || '', o.r.time, (o.r.days || []).join(), o.r.until || '']); },
  /** the same one-time thing is there already on that day (a cancelled one, or one that was moved away, does not count) */
  has(title, date, time) { return Sched.on(date).some(o => o.r.once && o.status !== 'skipped' && o.time === time && o.r.title.toLowerCase() === title.toLowerCase()); },
  when(date, time) { return `${fmtDate(date, { abs: true })} · ${fmtTime(time)}`; },
  /** Validates and applies each action. Anything unsafe or unclear is skipped and reported.
      ask: moving, skipping, or marking a medicine is not done but returned in `asks`, for a clear yes (the chat). */
  apply(list, { ask = false } = {}) {
    const asks = []; const wait = (a, o, text) => asks.push({ a, seal: this.seal(o), text });
    const st = State.get(); const cards = [], drafts = []; let changed = false, go = '', emergency = false; const tk = todayKey();
    const ok = (text) => { cards.push({ ok: true, text }); changed = true; }; const no = (text) => cards.push({ ok: false, text });
    P2.arr(list).slice(0, 12).forEach(a => {
      if (!a || typeof a !== 'object') return;
      try {
        if (a.type === 'add_reminder') {
          const title = P2.str(a.title, 90); if (!title) return; const kind = this.KINDS.includes(a.kind) ? a.kind : 'other'; const time = P2.time(a.time) || (kind === 'renewal' ? '09:00' : '');
          const days = [...new Set(P2.arr(a.days).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort(); const once = !days.length;
          if (this.isMed(title, kind, `${a.notes || ''} . ${a.who || ''}`)) { go = go || 'new-reminder'; return no(`${title}: ${t('sfNoMedAdd')}`); }
          if (once && !isKey(a.date)) return no(`${title}: ${t('needDate')}`);
          if (once && a.date < tk) return no(`${title}: ${t('aPast')}`);
          if (!time) return no(`${title}: ${t('aNoTime')}`);   // never a time that nobody said
          // the same class twice: only when both are in the plan at the same time. One that ends is followed by the new one.
          const same = once ? [] : st.reminders.filter(r => r.active !== false && !r.once && r.title.toLowerCase() === title.toLowerCase() && r.time === time && (r.days || []).join() === days.join());
          if (once ? this.has(title, a.date, time) : same.some(r => !r.until)) return no(`${title}: ${t('aExists')}`);
          const start = [tk, !once && isKey(a.start) ? a.start : tk, ...same.map(r => r.until)].sort().pop();
          st.reminders.push({ id: uid(), title, kind, time, once, days, date: once ? a.date : '', who: P2.str(a.who, 60), notes: P2.str(a.notes, 300), active: true, start });
          ok(`${t('aAdded')}: ${title} · ${once ? this.when(a.date, time) : `${days.length === 7 ? t('everyDay') : days.map(d => t('days')[d]).join(' ')} · ${fmtTime(time)}${start > tk ? ` · ${t('gtFrom', { date: fmtDate(start, { abs: true }) })}` : ''}`}`);
        } else if (a.type === 'move_reminder') {
          const o = this.occ(a.occ); if (!o) return no(t('aNotFound')); if (this.med(o.r)) return no(t('aNoMed'));
          if (!isKey(a.date) || a.date < tk) return no(`${o.r.title}: ${t('aPast')}`); const time = P2.time(a.time) || o.time;
          if (ask) { const [d0, t0] = this.at(o).split('|'); if (d0 === a.date && t0 === time) return; return wait({ type: a.type, occ: o.occ, date: a.date, time }, o, t('msAsk_move', { title: o.r.title, from: this.when(d0, t0), to: this.when(a.date, time) })); }
          Sched.move(o.occ, a.date, time); ok(`${t('aMoved')}: ${o.r.title} → ${this.when(a.date, time)}`);
        } else if (a.type === 'mark') {
          const o = this.occ(a.occ); if (!o) return no(t('aNotFound')); const s = a.status === 'skipped' ? 'skipped' : a.status === 'done' ? 'done' : '';
          const med = this.med(o.r); if (!s) return; if (s === 'skipped' && med) return no(t('aNoMed'));
          if (ask && (s === 'skipped' || med || a.again)) return wait({ type: a.type, occ: o.occ, status: s }, o, `${L() === 'en' ? s === 'done' ? 'Mark as done' : 'Cancel' : t(s === 'done' ? 'aDone' : 'aSkipped')}: ${o.r.title} · ${this.when(...this.at(o).split('|'))}`);
          Sched.setStatus(o.occ, s); ok(`${t(s === 'done' ? 'aDone' : 'aSkipped')}: ${o.r.title}`);
        } else if (a.type === 'set_benefit') {
          const title = P2.str(a.title, 80); let b = (BENEFIT_KEYS.includes(a.key) && st.benefits.find(x => x.key === a.key)) || (title && st.benefits.find(x => Benefits.title(x).toLowerCase() === title.toLowerCase()));
          if (!b) { if (!title) return; if (this.isMed('', '', title)) return no(`${title}: ${t('sfNoMedAdd')}`); b = { id: uid(), key: '', title, status: 'todo', expiry: '', notes: '' }; st.benefits.push(b); }
          if (['todo', 'applied', 'active', 'na'].includes(a.status)) b.status = a.status; if (isKey(a.expiry)) b.expiry = a.expiry;
          ok(`${t('aBenefit')}: ${Benefits.title(b)} · ${t('st_' + b.status)}${b.expiry ? ` · ${t('expiry')}: ${fmtDate(b.expiry, { abs: true, year: true })}` : ''}`);
        } else if (a.type === 'save_place') {
          if (this.isMed('', '', [a.name, a.notes, a.spots, a.quiet].filter(Boolean).join(' . '))) return no(`${P2.str(a.name, 80)}: ${t('sfNoMedAdd')}`);
          const p = Places.upsert(a); if (p) ok(`${t('aPlace')}: ${p.name}`);
        } else if (a.type === 'draft_message') {
          const text = P2.str(a.text, 6000); if (text) drafts.push({ to: P2.str(a.to, 60), text });
        } else if (a.type === 'open') {
          if (a.what === 'emergency') emergency = true; else go = ({ letter: 'read-letter', benefits: 'go-benefits', offers: 'go-offers', community: 'go-community', services: 'go-services', parking_map: 'pk-open', mycard: 'mc-open', helpsign: 'hc-open', places: 'go-places', today: 'go-today' })[a.what] || go;
        }
      } catch (e) { console.warn('action skipped', a, e); }
    });
    if (changed) { State.save(); Notify.schedule(); }
    return { cards, drafts, changed, go, emergency, asks };
  },
};

/* ------------------------------------------------------------ chat */
const Chat = {
  voice: false,
  push(m) { const st = State.get(); st.chat.push(m); if (st.chat.length > 80) st.chat.splice(0, st.chat.length - 80); State.save(); },
  isEmergency(s) { return /\b(emergency|ambulance|998|not breathing|stopped breathing|can['’]?t breathe|cannot breathe|unconscious|choking|saklolo|ambulansya|hindi humihinga|walang malay)\b/i.test(latin(s)) || /(طوارئ|إسعاف|اسعاف|لا يتنفس|لا تتنفس|فاقد الوعي|فاقدة الوعي|يختنق|تختنق|आपातकाल|एम्बुलेंस|साँस नहीं|सांस नहीं|बेहोश|ایمرجنسی|ایمبولینس|سانس نہیں|بے ہوش|ആംബുലൻസ്|ശ്വാസം കിട്ടുന്നില്ല|ശ്വസിക്കുന്നില്ല|ബോധമില്ല)/.test(s); },
  history() {
    // Himmapod's own replies may name a medicine ("Marked done: …"); those names stay on the phone, like the medicine list
    const meds = State.get().reminders.filter(r => r.kind === 'medicine' && r.title && r.title.length > 2).map(r => r.title).sort((a, b) => b.length - a.length);
    const scrub = (s) => meds.reduce((x, n) => x.split(n).join('Medicine'), String(s || ''));
    const parent = !!State.get().settings.parentMode;
    return State.get().chat.slice(0, -1).filter(m => !m.local && !!m.forParent === parent && !m.forChild).slice(-8).map(m => { const mine = m.role === 'me'; const done = (m.cards || []).some(c => c.ok) ? `\n[Done: ${m.cards.filter(c => c.ok).map(c => c.text).join('; ')}]` : ''; return { role: mine ? 'user' : 'assistant', text: mine ? m.text + scrub(done) : scrub(this.words(m) + done) }; });
  },
  ask(text) { UI.go('ask'); this.put(text); },
  /** sends words that were spoken or tapped. What someone is typing in the box is never erased: it is there again afterwards. */
  put(text, voice = false) {
    const i = $('#askInput'), d = i.value; i.value = text; this.voice = voice; const r = Act.send(); if (!d.trim() || d === text) return r;
    i.value = i.value.trim() ? d.trimEnd() + '\n' + i.value : d; i.dispatchEvent(new Event('input', { bubbles: true })); return r;
  },
  /** the change that is waiting for a yes, if the last thing said was that question */
  waiting() { const c = State.get().chat; for (let i = c.length - 1; i >= 0; i--) { const m = c[i]; if (m.asks) { const j = m.asks.findIndex(x => !x.done); return j < 0 ? null : { i, j, m, q: m.asks[j] }; } if (!m.askR) return null; } return null; },
  /** yes or no to one change. The plan may have changed since: then nothing is done. Returns what happened. */
  decide(i, j, yes) {
    const st = State.get(), m = st.chat[i], q = m && m.asks && m.asks[j]; if (!q || q.done) return ''; if (window.Lock && window.Lock.on) return t('lockNoChange');
    let card; const o = Actions.occ(q.a.occ);
    if (!yes) { q.done = 'no'; card = { ok: false, text: t('msNoSaid', { what: q.text }) }; }
    else if (!o || Actions.seal(o) !== q.seal) {   // not exactly what was shown: nothing is done, and the question comes again with what is in the plan now
      q.done = 'old'; const r = st.reminders.find(x => x.id === String(q.a.occ).split('|')[0]), occ = r && r.once ? `${r.id}|${r.date}` : q.a.occ;
      const out = st.status[occ] ? { asks: [], cards: [] } : Actions.apply([{ ...q.a, occ, again: true }], { ask: true }); m.asks.push(...out.asks); card = out.asks.length ? { ok: false, text: t('sfAgain') } : out.cards[0] || { ok: false, text: t('sfOld') };
    }
    else { const b4 = Actions.snap(); card = Actions.apply([q.a]).cards[0] || { ok: false, text: t('sfOld') }; q.done = card.ok ? 'yes' : 'old'; const ops = Undo.diff(b4); if (ops.length) { if (!(st.undo && st.undo.id === m.undoId && st.undo.ops)) { m.undoId = uid(); st.undo = { id: m.undoId, ops: [] }; } st.undo.ops.push(...ops); } }
    m.cards = [...(m.cards || []), card]; State.save(); Notify.schedule(); return card.text;
  },
  /** Part 1's keyword router, used when the agent is not connected or not allowed. */
  local(text, voice) {
    const r = Ask.route(text), msg = { role: 'bot', text: r.text, go: r.go };
    this.push(msg); UI.renderAsk();
    // Opening another tab would immediately cut off a spoken answer. Reuse
    // the same Yes/No question as a direct request for that page.
    if (r.auto && (voice || window.Hands?.on) && ['go-places', 'go-benefits', 'go-offers'].includes(r.go)) {
      return Himma.offerPage(r.go.slice(3), voice);
    }
    if (voice && r.go !== 'open-ecard') this.saySoon(msg);
    if (r.auto && Act[r.go]) setTimeout(() => Act[r.go]({ dataset: {} }), 450);
  },
  // Compare message objects, not text or positions. Replies can repeat, and
  // adding a message to a full chat moves every remaining button by one.
  speechLabel(active) { return (active ? ICON.stop : ICON.speak) + '<span>' + h(t(active ? 'stop' : 'listen')) + '</span>'; },
  paintSpeech() {
    const chat = State.get()?.chat;
    if (!chat) return;
    $$('#chat [data-act=msg-speak]').forEach(b => {
      const active = !!Speech.reply && chat[+b.dataset.i] === Speech.reply;
      if (active === b.classList.contains('is-speaking')) return;
      b.classList.toggle('is-speaking', active);
      b.setAttribute('aria-label', t(active ? 'stop' : 'listen'));
      b.innerHTML = this.speechLabel(active);
    });
  },
  /** an answer in words: the line, the short steps, the question. What is behind "More" is not read by itself. */
  words(m) { return [m.text, ...P2.arr(m.steps).map((x, i) => `${i + 1}. ${x}.`), m.q].filter(Boolean).join(' '); },
  /** the question sits big and right above the buttons. An older answer has it at the end of its text: then it is taken from there. */
  cut(m) {
    let text = String(m.text || ''), q = m.q || '';
    if (!q && !m.local && !m.asks?.some(x => !x.done) && m.choices?.length) { const x = /^([\s\S]*?[.!…؟?\n])\s*([^.!?؟\n]{4,160}[?؟])\s*$/.exec(text); if (x) { text = x[1].trim(); q = x[2].trim(); } }
    return { text, q };
  },
  say(m, tapped) {
    if (m.local) return Speech.nice(tapped ? m.say || m.text : Msg.speech(m), null, tapped, m);
    if (!m.ai) return Speech.nice(m.text, null, tapped, m);
    const q = !tapped && m.asks?.find(x => !x.done);
    return Speech.nice(q ? [this.words(m), t('msAskT'), q.text].join(' ') : this.words(m), null, tapped, m);
  },
  saySoon(m) {
    if (Flow.on) { if (UI.tab !== 'ask' || document.hidden || window.Lock?.on || $('#ecard').classList.contains('show')) return Flow.off(); return this.say(m, false); }   // she has already started
    const run = Speech.run;
    setTimeout(() => {
      if (run !== Speech.run || UI.tab !== 'ask' || Himma.front || window.Lock?.on || $('#ecard').classList.contains('show')) return;
      if (document.hidden || Mic.active || window.Hands?.on || FS.isOpen() || Board.isOpen()) return;
      if (m && State.get().chat.slice(-1)[0] === m) this.say(m, false);
    }, 200);
  },
  html(m, i) {
    if (m.role === 'me') return `<div class="msg me" dir="auto">${h(m.text)}</div>`;
    const st = State.get(), newest = i === st.chat.length - 1 && !Agent.busy, cut = this.cut(m); let x = `<div class="msg bot" dir="auto"><span id="reply-${i}">${h(cut.text)}</span>`;
    if (m.steps?.length) x += `<ol class="msgsteps">${m.steps.map(s => `<li dir="auto"><span>${h(s)}</span></li>`).join('')}</ol>`;
    (m.cards || []).forEach(c => { x += `<div class="card-act ${c.ok ? '' : 'skip'}">${c.ok ? ICON.check : ICON.info}<span>${h(c.text)}</span></div>`; });
    (m.asks || []).forEach((q, j) => { if (!q.done && (L() !== 'en' || Chat.waiting()?.q === q)) x += `<div class="msask" role="group" aria-label="${h(t('msAskT'))}"><b>${h(t('msAskT'))}</b><p dir="auto">${h(q.text)}</p><div class="acts"><button class="btn primary" data-act="chat-yes" data-i="${i}" data-j="${j}">${ICON.check}<span>${h(t('msYes'))}</span></button><button class="btn" data-act="chat-no" data-i="${i}" data-j="${j}">${h(t('msNo'))}</button></div></div>`; });
    if (m.day) x += Day.html(m);
    P2.arr(m.posts).forEach(p => { x += Know.card(p); });
    P2.arr(m.parks).forEach((p, j) => { x += Park.chatCard(p, i, j); });
    (m.places || []).forEach((p, j) => { x += Places.card(p, `data-src="chat" data-i="${i}" data-j="${j}"`); });
    (m.drafts || []).forEach((d, j) => { x += Draft.html(d, { wait: d.wait, attr: `data-i="${i}" data-j="${j}"`, copy: 'draft-copy', newest: i === st.chat.length - 1 }); });
    if (m.tail) x += `<div style="margin-top:10px">${h(m.tail)}</div>`;
    if (m.more) x += `<details class="msgmore"><summary>${h(t('msgMore'))}</summary><p dir="auto">${h(m.more)}</p></details>`;
    if (cut.q) x += `<p class="msgq" dir="auto">${h(cut.q)}</p>`;
    // tap answers: only under the newest message, so old questions can't be answered by mistake
    if (m.choices && m.choices.length && i === st.chat.length - 1 && !Agent.busy) x += `<div class="choices" role="group" aria-label="${h(t('tapAnswer'))}">${m.choices.map((c, k) => `<button class="choice ${k === 0 ? 'first' : ''}" data-act="choice" data-text="${h(c)}" dir="auto">${h(c)}</button>`).join('')}</div>`;
    if (m.help) x += Help.html(m, i);
    const acts = [];
    if (m.undoId && st.undo && st.undo.ops && st.undo.id === m.undoId) acts.push(`<button class="btn sm" data-act="ai-undo">↺ ${t('undoAll')}</button>`);
    if (m.go) acts.push(`<button class="btn sm primary" data-act="${h(m.go)}" data-i="${i}">${h(t('openIt'))}</button>`);
    const active = Speech.reply === m;
    if (m.text) acts.push(`<button type="button" class="btn sm${active ? ' is-speaking' : ''}" data-act="msg-speak" data-i="${i}" aria-label="${h(t(active ? 'stop' : 'listen'))}" aria-describedby="reply-${i}">${this.speechLabel(active)}</button>`);
    if (m.text && Natural.hides(this.words(m))) acts.push(`<button type="button" class="btn sm" data-act="msg-phone" data-i="${i}">${ICON.speak}<span>${h(t('spRead'))}</span></button>`);
    return x + (acts.length ? `<div class="acts">${acts.join('')}</div>` : '') + '</div>';
  },
};

Act['go-today'] = () => UI.go('today');
Act['choice'] = (el) => { const text = el.dataset.text; if (text) Chat.ask(text); };
Act['chat-clear'] = () => { if (window.Hands?.on) window.Hands.stop(); else Speech.stop(); const st = State.get(); st.chat = []; State.save(); UI.renderAsk(); };
/** the whole answer with the phone's own voice, for what may not leave the phone */
Act['msg-phone'] = (el) => { const m = State.get().chat[+el.dataset.i]; if (!m || window.Lock?.on) return; if (window.Hands?.on) window.Hands.stop(); if (Mic.active) Mic.listen(); Speech.stop(); Speech.speak(m.local ? Msg.speech(m) : Chat.words(m)); };
/** A message to send looks like a chat: who it is for, "Not sent yet", the green bubble, and three small buttons in one row. The person always presses send in WhatsApp. */
Object.assign(STR.en, { dfNot: 'Not sent yet', dfChange: 'Change', dfMore: 'More', msgMore: 'More about this', dfAny: 'Your message', dfTip: 'WhatsApp opens with the message ready. You press send.' });
const Draft = {
  WA: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>',
  link(d) { const c = d.id ? State.get().contacts.find(k => k.id === d.id) : Msg.find(d.to); return { c, href: `https://wa.me/${c ? P2.wa(c.phone) : ''}?text=${encodeURIComponent(d.text)}` }; },
  html(d, o) {
    const { c, href } = this.link(d), who = d.to || t('dfAny'), a = [];
    if (!o.wait) {
      a.push(`<a class="dfb wa" target="_blank" rel="noopener" href="${href}">${this.WA}<span>WhatsApp</span></a>`, `<button class="dfb" data-act="draft-edit" ${o.attr}>${h(t('dfChange'))}</button>`, `<button class="dfb" data-act="${o.copy}" ${o.attr}>${h(t('copy'))}</button>`);
      if (d.id && c) a.push(`<a class="dfb" href="sms:${h(dial(c.phone))}?&body=${encodeURIComponent(d.text)}">${h(t('lostSms'))}</a>`);
    }
    return `<div class="draft df"><div class="dfto"><i aria-hidden="true">${h([...who][0].toUpperCase())}</i><span><b dir="auto">${h(who)}</b><small>${h(t('dfNot'))}</small></span></div><div class="tx" dir="auto">${h(d.text)}</div>${a.length ? `<div class="dfa">${a.join('')}</div><p class="dfn">${h(t('dfTip'))}</p>` : ''}</div>`;
  },
};
Act['draft-edit'] = (el) => {
  const job = el.dataset.id ? Mission.get(el.dataset.id) : null, m = job || State.get().chat[+el.dataset.i], j = +el.dataset.j, d = m?.drafts?.[j]; if (!d) return;
  const back = () => { if (job) setTimeout(() => Mission.sheet(job.id), 290); };
  UI.sheet(t('dfChange'), `<textarea id="dfText" class="input" rows="8" dir="auto" aria-label="${h(t('dfAny'))}">${h(d.text)}</textarea>`, [{ label: t('cancel'), onClick: back }, { label: t('save'), cls: 'primary', onClick: () => { const v = $('#dfText').value.trim(); if (!v) return false; const long = Msg.long(v); if (long && v.length > d.text.length) { UI.toast(long.text, 6000); return false; } const x = (job ? Mission.get(job.id) : m)?.drafts?.[j]; if (x) { x.text = v; State.save(); if (UI.tab === 'ask') UI.renderAsk(); } back(); } }]);
};
Act['msg-speak'] = (el) => {
  const m = State.get().chat[+el.dataset.i];
  if (!m || m.role !== 'bot' || window.Lock?.on) return;
  const stopping = Speech.reply === m;
  // Do not read a message into a listening mic or resume hands-free actions
  // when a person switches to a different message.
  if (window.Hands?.on) window.Hands.stop();
  else {
    if (Mic.active && Mic.rec) {
      Mic.rec.onresult = null;
      try { Mic.rec.abort(); } catch (_) {}
      Mic.active = false;
    }
    Speech.stop();
  }
  if (!stopping) Chat.say(m, true);
};
Act['chat-yes'] = (el) => { Chat.decide(+el.dataset.i, +el.dataset.j, true); UI.renderAsk(); };
Act['chat-no'] = (el) => { Chat.decide(+el.dataset.i, +el.dataset.j, false); UI.renderAsk(); };
Act['ai-undo'] = () => { const st = State.get(); if (!st.undo) return; const kept = Undo.revert(st.undo.ops); delete st.undo; State.save(); UI.render(); UI.toast(Undo.said(kept, 'undone'), kept.length ? 6000 : 2800); };
Act['draft-copy'] = (el) => { const m = State.get().chat[+el.dataset.i]; const d = m && m.drafts && m.drafts[+el.dataset.j]; if (d) P2.copy(d.text); };
Act['draft-share'] = (el) => { const m = State.get().chat[+el.dataset.i]; const d = m && m.drafts && m.drafts[+el.dataset.j]; if (d) navigator.share({ text: d.text }).catch(() => { }); };
Act['mic'] = (el) => { const paint = () => ['#micBtn', '#bigMic'].forEach(id => { const b = $(id); if (b) b.classList.toggle('on', Mic.active); }); Mic.listen(txt => { if (Talk.heard(txt)) return; Chat.put(txt, true); }, paint); paint(); };
Act['send'] = async () => {
  const voice = Chat.voice, talk = voice || !!window.Hands?.on; Chat.voice = false;
  const inp = $('#askInput'); const text = inp.value.trim(); if (!text) return; const help = Chat.isEmergency(text); if (Agent.busy && !help) return;
  inp.value = ''; inp.style.height = 'auto'; const st = State.get();
  // Emergencies never wait: not for the network, and not for an answer that is still coming.
  if (help) { Chat.push({ role: 'me', text }); Chat.push({ role: 'bot', text: t('rEmergency') }); UI.renderAsk(); setTimeout(() => ECard.open(), 300); return; }
  // "Yes" or "No" to a change Himmapod asked about: decided here, nothing is sent
  const w = Chat.waiting(), yes = w && (Msg.is(text, 'msYes') || Msg.yes(text)), no = w && !yes && (Msg.is(text, 'msNo') || Msg.no(text) || Msg.stop(text));
  if (yes || no) { Chat.push({ role: 'me', local: true, askR: true, text }); const c = State.get().chat, i = c.indexOf(w.m); const said = Chat.decide(i, w.j, yes), more = Chat.waiting(); Chat.push({ role: 'bot', local: true, askR: true, text: said, ...(more ? { tail: `${t('msAskT')} ${more.q.text}`, choices: [t('msYes'), t('msNo')] } : {}) }); UI.render(); if (voice) Chat.saySoon(c.slice(-1)[0]); return; }
  // Message, emergency, lost and existing change approvals always have priority.
  const asks = !Himma.pending && !Task.waits() && Conn.asks(text), local = asks ? Himma.leave() : Himma.request(text, voice);   // "read my WhatsApp": answered here, honestly, without the AI
  if (asks) return Conn.answer(text, voice);
  if (local) return local;
  const small = Small.answer(text);   // a hello, a thank you, a joke: she answers by herself, at once
  if (small) { Chat.push({ role: 'me', local: true, text }); const m = { ...small, local: true }; Chat.push(m); UI.renderAsk(); if (voice) Chat.saySoon(m); return; }
  // A late response must not put a question over emergency help.
  const ticket = OpenQuestion.epoch;
  Chat.push({ role: 'me', text });
  UI.renderAsk();
  Agent.busy = true; UI.renderAsk(); let health = ''; try { [health] = await Promise.all([Agent.health(), Know.load(Know.said(), Flow.wait(text))]); } finally { Agent.busy = false; }   // Community, offers and the parking map, so the answer can use them
  if (ticket !== OpenQuestion.epoch) return;
  let useAI = health === 'online'; if (useAI) useAI = await Agent.ensureConsent();
  if (ticket !== OpenQuestion.epoch) return;
  if (!useAI) return Chat.local(text, voice);
  Agent.busy = true; UI.renderAsk();
  try {
    Agent.onLine = Flow.open(talk); const res = await Agent.call({ task: 'chat', v: 2, message: text, history: Chat.history(), context: Agent.context() });
    if (ticket !== OpenQuestion.epoch) return;
    const b4 = Actions.snap(); const out = Actions.apply(res.actions, { ask: true });
    const msg = { role: 'bot', ai: true, text: P2.str(res.message, 1500) || t('aiFail'), steps: P2.arr(res.steps).slice(0, 4).map(x => P2.str(x, 90)).filter(Boolean), more: P2.str(res.more, 900), q: P2.arr(res.questions).slice(0, 1).map(q => P2.str(q, 300)).filter(Boolean).join(' '), cards: out.cards, drafts: out.drafts, posts: out.posts, places: P2.arr(res.places).slice(0, 3).map(Places.clean).filter(p => p.name), choices: P2.arr(res.choices).slice(0, 4).map(c => P2.str(c, talk && P2.arr(res.choices).length === 2 ? 90 : 40)).filter(Boolean) };   // "Did you mean A or B?": two whole sentences
    if (out.asks.length) { msg.asks = out.asks; msg.q = ''; msg.choices = []; }   // first the yes or no
    if (out.changed) { const id = uid(); st.undo = { id, ops: Undo.diff(b4) }; msg.undoId = id; }
    if (out.go) msg.go = out.go;
    Chat.push(msg); if (out.emergency) setTimeout(() => ECard.open(), 300);
    if (voice && !out.emergency) Chat.saySoon(msg);
  } catch (e) {
    if (ticket !== OpenQuestion.epoch) return;
    console.warn('agent failed', e); if (!e.server) Agent.reset();
    const k = Know.answer(text); if (k) { const m = { role: 'bot', ...k }; Chat.push(m); if (voice) Chat.saySoon(m); return; }   // no AI right now: what the lists on the phone say
    const r = Ask.route(text), msg = { role: 'bot', text: e.status === 429 ? t('aiBusy') : e.server ? e.message : t('aiFail'), go: r.go };
    Chat.push(msg);
    if (voice && r.go !== 'open-ecard') Chat.saySoon(msg);
  } finally { Agent.busy = false; Flow.early = ''; UI.render(); }
};

UI.renderAsk = function () {
  const st = State.get(); const s = Agent.status;
  const pill = s === 'online' ? ['on', 'agentOn'] : s === 'unknown' ? ['', 'agentChecking'] : s === 'nokey' ? ['warn', 'agentNoKey'] : s === 'code' ? ['warn', 'agentCode'] : ['', 'agentOff'];
  $('#suggest').innerHTML = ['sugg1', 'sugg2', 'sugg3', 'sugg4', 'sugg5', 'mgSugg'].map(k => `<button class="chip" data-act="ask-suggest" data-text="${h(t(k))}">${h(t(k))}</button>`).join('');
  // Do not put the parent's earlier drafts or approval controls on the child's page.
  const tail = st.chat.slice(-40);
  const msgs = st.settings.kidLock ? tail.slice(tail.map(m => !!m.forChild).lastIndexOf(false) + 1) : tail;
  const base = st.chat.length - msgs.length;
  $('#chat').innerHTML = `<div class="agentbar"><button class="pill ${pill[0]}" data-act="agent-settings"><i></i>${h(t(pill[1]))}</button>${st.chat.length ? `<button class="pill" data-act="chat-clear">${h(t('clearChat'))}</button>` : ''}</div>`
    + msgs.map((m, i) => Chat.html(m, base + i)).join('')
    + (!Agent.busy ? '' : `<div class="msg bot" role="status" dir="auto">${Flow.early ? `<span>${h(Flow.early)}</span> ` : ''}<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>${Flow.early ? '' : ` <span class="small">${h(t('thinking'))}</span>`}</div>`);
  if (UI.tab === 'ask' && st.chat.length) setTimeout(() => {
    Himma.revealReply();
  }, 30);
};

/* ------------------------------------------------------------ Today: let the agent fix a missed session */
const _renderToday = UI.renderToday;
UI.renderToday = function () {
  _renderToday.call(this);
  if (Agent.status === 'online' && UI.day === todayKey()) { const m = Sched.on(todayKey()).find(o => o.r.kind !== 'medicine' && Sched.isMissed(o)); const add = $('#plan [data-act=new-reminder]'); if (m && add) add.insertAdjacentHTML('beforebegin', `<button class="btn block fixbtn" data-act="fix-missed" data-occ="${h(m.occ)}">✨ ${h(t('fixIt'))}</button>`); }
};
Act['fix-missed'] = (el) => { const o = Rem.find(el.dataset.occ, todayKey()); if (o) Chat.ask(t('fixMsg', { title: o.r.title, time: fmtTime(o.time) })); };

/* ------------------------------------------------------------ Benefits: personal plan */
const _renderBenefits = UI.renderBenefits;
UI.renderBenefits = function () {
  _renderBenefits.call(this);
  const plan = State.get().plan; let x;
  if (this.planBusy) x = `<div class="card" role="status"><div class="row"><span class="spin"></span><b>${t('planBuilding')}</b></div></div>`;
  else if (plan && plan.items && plan.items.length) x = `<div class="card"><div class="sect" style="margin:0 0 4px"><h2>${t('planTitle')}</h2><button class="link" data-act="plan-build">${t('planRebuild')}</button></div>${plan.message ? `<p class="muted" dir="auto" style="margin-bottom:6px">${h(plan.message)}</p>` : ''}${plan.items.map((it, i) => { const gg = typeof Guide !== 'undefined' ? Guide.build(it.key, it) : null; const tot = gg ? gg.steps.length : it.steps.length; const dn = gg ? Guide.doneCount(gg) : it.steps.filter(s => s.done).length; const own = Ben.of(it), sw = own && own.status === 'active' ? t('bnHave') : own && own.status === 'applied' ? t('ezApp') : ''; const ok = own && own.status === 'active' || !sw && dn && dn === tot; return `<button class="plan-item ${ok ? 'all' : ''}" data-act="plan-open" data-i="${i}"><span class="n">${ok ? '✓' : i + 1}</span><span class="tx"><b dir="auto">${h(it.title)}</b><span>${h(sw || t('planStepsDone', { a: dn, b: tot }))}</span></span><span class="small" aria-hidden="true">${L() === 'ar' ? '‹' : '›'}</span></button>`; }).join('')}</div>`;
  else x = `<div class="card"><b>${t('planTitle')}</b><p class="muted" style="margin:6px 0 12px">${t('planLead')}</p><button class="btn block primary" data-act="plan-build">✨ ${t('planBuild')}</button></div>`;
  $('#s-benefits .hello').insertAdjacentHTML('afterend', x);
};
Act['plan-build'] = async () => {
  if (UI.planBusy) return; if ((await Agent.health()) !== 'online') { UI.toast(t('planNeedAgent'), 4500); return; }
  if (!(await Agent.ensureConsent())) return;
  UI.planBusy = true; UI.render();
  try {
    const r = await Agent.call({ task: 'benefits_plan', context: Agent.context('plan') });
    const items = P2.arr(r.items).slice(0, 7).map(it => ({ key: BENEFIT_KEYS.includes(it.key) ? it.key : '', title: P2.str(it.title, 90), why: P2.str(it.why, 300), authority: P2.str(it.authority, 180), steps: P2.arr(it.steps).slice(0, 6).map(s => ({ text: P2.str(s, 260), done: false })).filter(s => s.text), documents: P2.arr(it.documents).slice(0, 8).map(s => P2.str(s, 120)).filter(Boolean), verify: P2.str(it.verify, 260) })).filter(it => it.title && it.steps.length);
    if (!items.length) throw new Error('empty plan');
    State.get().plan = { created: new Date().toISOString(), message: P2.str(r.message, 500), items }; State.save();
  } catch (e) { console.warn('plan failed', e); UI.toast(e.server ? e.message : t('planFail'), 4500); }
  finally { UI.planBusy = false; UI.render(); }
};
Act['plan-open'] = (el) => {
  const st = State.get(); const i = +el.dataset.i; const it = st.plan && st.plan.items[i]; if (!it) return;
  UI.sheet(it.title, `${it.why ? `<p class="muted" dir="auto">${h(it.why)}</p>` : ''}${it.authority ? `<div class="kv" style="margin-top:10px"><span>${t('planAuthority')}</span><b dir="auto">${h(it.authority)}</b></div>` : ''}
    <div class="sect"><h2>${t('planSteps')}</h2></div><div class="steps">${it.steps.map((s, j) => `<button class="step ${s.done ? 'done' : ''}" role="checkbox" aria-checked="${!!s.done}" data-act="plan-step" data-i="${i}" data-j="${j}"><i class="box">✓</i><span dir="auto">${h(s.text)}</span></button>`).join('')}</div>
    ${it.documents.length ? `<div class="sect"><h2>${t('planDocs')}</h2></div><div class="chips">${it.documents.map(d => `<span class="tag" dir="auto">${h(d)}</span>`).join('')}</div>` : ''}
    ${it.verify ? `<div class="alert warn" style="margin-top:14px">${ICON.warn}<div dir="auto"><b>${t('planVerify')}:</b> ${h(it.verify)}</div></div>` : ''}
    <div class="alert info" style="margin-top:8px">${ICON.info}<div>${h(t('benefitsNote'))}</div></div>`,
    [{ label: t('close') }, { label: t('planApplied'), cls: 'primary', onClick: () => { let b = (it.key && st.benefits.find(x => x.key === it.key)) || st.benefits.find(x => Benefits.title(x).toLowerCase() === it.title.toLowerCase()); if (!b) { b = { id: uid(), key: '', title: it.title.slice(0, 80), status: 'todo', expiry: '', notes: '' }; st.benefits.push(b); } if (b.status !== 'active') b.status = 'applied'; State.save(); UI.render(); UI.toast(t('saved')); } }]);
};
Act['plan-step'] = (el) => { const st = State.get(); const it = st.plan && st.plan.items[+el.dataset.i]; const s = it && it.steps[+el.dataset.j]; if (!s) return; s.done = !s.done; el.classList.toggle('done', s.done); el.setAttribute('aria-checked', s.done); State.save(); UI.renderBenefits(); };

/* ------------------------------------------------------------ Places: live search */
const _renderPlaces = UI.renderPlaces;
UI.renderPlaces = function () {
  _renderPlaces.call(this);
  const res = this.placeResults; let body = '';
  if (this.placeBusy) body = `<div class="row" role="status" style="margin-top:12px"><span class="spin"></span><span>${t('searching')}</span></div>`;
  else if (this.placeMsg) body = `<p class="small" style="margin-top:10px">${h(this.placeMsg)}</p>`;
  else if (res) body = res.length ? res.map((p, j) => Places.card(p, `data-src="search" data-j="${j}"`)).join('') : `<p class="small" style="margin-top:10px">${t('noResults')}</p>`;
  $('#s-places .hello').insertAdjacentHTML('afterend', `<div class="card"><label class="lbl" for="plQ">${t('searchPlaces')}</label><div class="searchbar" style="margin-top:8px"><input class="input" id="plQ" dir="auto" enterkeyhint="search" value="${h(this.placeQ || '')}" placeholder="${h(t('searchPh'))}"><button class="btn primary" data-act="place-search">${t('search')}</button></div>${body}</div>`);
  const q = $('#plQ'); q.addEventListener('input', () => { this.placeQ = q.value; }); q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); Act['place-search'](); } });
};
Act['place-search'] = async () => {
  const q = P2.str($('#plQ') && $('#plQ').value, 120); if (!q || UI.placeBusy) return; UI.placeQ = q; UI.placeMsg = '';
  const s = await Agent.health(); if (s === 'offline' || s === 'code') { UI.placeMsg = t(s === 'code' ? 'connCode' : 'searchNeedAgent'); UI.placeResults = null; UI.renderPlaces(); return; }
  UI.placeBusy = true; UI.renderPlaces();
  try { const r = await Agent.call({ task: 'places', query: q, context: { lang: L() } }, 30000); UI.placeResults = P2.arr(r.places).slice(0, 5).map(Places.clean).filter(p => p.name); }
  catch (e) { console.warn('place search failed', e); UI.placeResults = null; UI.placeMsg = e.server ? e.message : t('searchNeedAgent'); }
  finally { UI.placeBusy = false; if (UI.tab === 'places') UI.renderPlaces(); }
};
Act['place-save'] = (el) => { const p = Places.from(el); if (!p) return; const had = Places.saved(p); Places.tapSave(el, p, () => ({ name: p.name, area: Places.area(p), lat: p.lat, lng: p.lng, pod: p.pod, entrance: p.entrance, toilet: p.toilet, spots: p.note, notes: `${t(p.source === 'google' ? 'srcGoogle' : 'srcOsm')} · ${t('confirmArrival')}` })); if (!had && UI.tab === 'places') { const j = document.activeElement === el ? el.dataset.j : ''; UI.renderPlaces(); if (j) $(`#s-places .plsave[data-j="${j}"]`)?.focus({ preventScroll: true }); } };
Act['place-plan'] = (el) => { const p = Places.from(el); if (p) Chat.ask(t('visitMsg', { place: p.name })); };

/* ------------------------------------------------------------ Letters: explain in plain words, photos and PDFs through the agent */
Docs.cur = null; Docs.MAX = 20000;   // letters in one text: the server and every family phone can hold this much
Docs.cleanExplain = (r) => { r = r || {}; const ex = { summary: P2.str(r.summary, 1500), points: P2.arr(r.points).slice(0, 6).map(x => P2.str(x, 300)).filter(Boolean), todo: P2.arr(r.todo).slice(0, 6).map(x => P2.str(x, 300)).filter(Boolean), dates: P2.arr(r.dates).slice(0, 10).map(d => ({ date: isKey(d && d.date) ? d.date : '', time: P2.time(d && d.time), what: P2.str(d && d.what, 80), kind: Actions.KINDS.includes(d && d.kind) ? d.kind : 'appointment' })).filter(d => d.date && !Actions.isMed(d.what, d.kind)) }; /* a medicine is never added from a letter, and that is said */ if (P2.arr(r.dates).some(d => d && isKey(d.date) && (d.kind === 'medicine' || Actions.isMed(P2.str(d.what, 80), d.kind)))) ex.med = true; return ex.summary || ex.points.length ? ex : null; };
Docs.explainHTML = (ex) => { if (!ex) return ''; const ul = (a) => `<ul>${a.map(x => `<li dir="auto">${h(x)}</li>`).join('')}</ul>`;
  return `<div class="explain"><h3>${t('exSummary')}</h3><div dir="auto">${h(ex.summary)}</div>${ex.todo.length ? `<h3>${t('exTodo')}</h3>${ul(ex.todo)}` : ''}${ex.points.length ? `<h3>${t('exPoints')}</h3>${ul(ex.points)}` : ''}<div class="acts" style="margin-top:10px"><button class="btn sm" data-act="explain-speak">${ICON.speak}<span>${t('listen')}</span></button></div></div>${ex.dates.length ? `<div class="sect" style="margin-top:14px"><h2>${t('exDates')}</h2></div><div class="found">${ex.dates.map(d => `<div class="row"><div><b>${h(fmtDate(d.date, { abs: true, year: true }))}${d.time ? ' · ' + h(fmtTime(d.time)) : ''}</b><div class="small" dir="auto">${h(d.what)}</div></div>${d.date < todayKey() ? '' : `<button class="btn sm primary" data-act="ai-remind" data-date="${d.date}" data-time="${h(d.time)}" data-title="${h(d.what)}" data-kind="${d.kind}">${t('addAsReminder')}</button>`}</div>`).join('')}</div>` : ''}`; };
Docs.result = function (doc) {
  const isNew = !doc.id; const norm = (x) => String(x || '').replace(/\s+/g, ' ').trim(); const firstLine = (doc.text || '').split('\n').find(l => l.trim().length > 3) || ''; const cur = this.cur = { id: doc.id || '', explain: doc.explain || null, src: norm(doc.src || doc.text) };
  /** the explanation belongs to this text; after an edit it is out of date */
  cur.fresh = () => !!cur.explain && norm($('#dText') ? $('#dText').value : '') === cur.src; cur.paint = () => { const b = $('#dExplain'); if (b && !Docs.explaining) b.innerHTML = !cur.explain ? '' : cur.fresh() ? Docs.explainHTML(cur.explain) : `<div class="alert warn" style="margin-top:12px">${ICON.info}<div>${h(t('sfExOld'))}</div></div>`; };
  UI.sheet(isNew ? t('readLetter') : (doc.title || t('readLetter')), `
      <div class="field"><label for="dTitle">${t('docTitle')}</label><input class="input" id="dTitle" value="${h(doc.title || firstLine.slice(0, 60))}" dir="auto"></div>
      <div class="field"><label for="dText">${t('docText')}</label><textarea class="input" id="dText" dir="auto" style="min-height:160px">${h(doc.text || '')}</textarea></div>
      <div class="row wrap"><button class="btn" style="flex:1 1 150px" data-act="doc-speak" data-speak data-label="${h(t('readAloud'))}">${ICON.speak}<span>${t('readAloud')}</span></button><button class="btn primary" style="flex:1 1 150px" data-act="doc-explain">✨ ${t('explainBtn')}</button></div>
      <div id="dExplain" aria-live="polite">${Docs.explainHTML(cur.explain)}</div>
      <div class="sect" style="margin-top:16px"><h2>${t('foundDates')}</h2></div><div class="found" id="dDates"></div>
      <div class="alert info" style="margin-top:12px">${ICON.info}<div>${h(t('letterNote'))}</div></div>`,
    [...(isNew ? [] : [{ label: t('delete'), cls: 'danger', onClick: () => { const st = State.get(); st.docs = st.docs.filter(x => x.id !== doc.id); State.save(); UI.render(); UI.toast(t('deleted')); } }]),
    { label: t('saveDoc'), cls: 'primary', onClick: () => { const st = State.get(); const text = $('#dText').value.trim(); const title = $('#dTitle').value.trim() || t('readLetter'); if (!text) { UI.toast(t('needText')); return false; } if (tooLong([['#dTitle', 80, 'docTitle'], ['#dText', Docs.MAX, 'docText']])) return false; const o = { title, text, dates: Reader.dates(text), explain: cur.fresh() ? cur.explain : null }; const target = doc.id && st.docs.find(x => x.id === doc.id); if (target) Object.assign(target, o); else st.docs.push({ id: uid(), created: new Date().toISOString(), ...o }); State.save(); UI.render(); UI.toast(t('docSaved')); } }]);
  const draw = () => { const ds = Reader.dates($('#dText').value); $('#dDates').innerHTML = ds.length ? ds.map(d => `<div class="row"><div><b>${h(fmtDate(d.key, { abs: true, year: true }))}${d.time ? ' · ' + h(fmtTime(d.time)) : ''}</b><div class="small" dir="auto">…${h(d.snippet)}…</div>${d.guess ? `<div class="small yr">${ICON.info}<span>${h(t('sfYear'))}</span></div>` : ''}</div>${d.key < todayKey() ? '' : `<button class="btn sm primary" data-act="doc-remind" data-date="${d.key}" data-time="${h(d.time)}"${d.check ? ' data-check="1"' : ''}>${t('addAsReminder')}</button>`}</div>`).join('') : `<p class="small">${t('noDates')}</p>`; };
  draw(); let tm; $('#dText').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { draw(); cur.paint(); }, 400); if (cur.explain && !cur.fresh()) cur.paint(); });
  Speech.paint();
};
Act['explain-speak'] = () => { const ex = Docs.cur && Docs.cur.explain; if (ex) Speech.toggle([ex.summary, ...ex.todo].join('. '), true); };
/** adds the same date only once, however fast the taps are */
/** the time for a date of a letter. The letter gives none, or only "2 o'clock": asked right above the button, and the letter stays open. '' = still waiting for the answer. */
Docs.time = (el) => {
  const box = el.parentElement, was = P2.time(el.dataset.time), q = $('.dtime', box); if (was && !el.dataset.check) return was;
  if (!q) { el.insertAdjacentHTML('beforebegin', `<div class="dtime"><label>${h(t(was ? 'rdSure' : 'rdTime'))}<input class="input" type="time" value="${h(was)}"></label></div>`); $('.dtime input', box).focus(); return ''; }
  const v = P2.time($('input', q).value); if (!v) { UI.toast(t('needTime')); $('input', q).focus(); return ''; } q.remove(); return v;
};
Docs.addOnce = (el, title, date, time) => { const has = Actions.has(title, date, time); el.disabled = true; el.classList.add('isadded'); el.textContent = `✓ ${t('added')}`; if (has) UI.toast(`${title}: ${t('aExists')}`); return !has; };
Act['ai-remind'] = (el) => { const d = el.dataset; if (!isKey(d.date)) return; const time = Docs.time(el); if (!time) return; const title = P2.str(d.title, 90) || P2.str($('#dTitle') && $('#dTitle').value, 90) || t('kind_appointment'); if (!Docs.addOnce(el, title, d.date, time)) return; State.get().reminders.push({ id: uid(), title, kind: Actions.KINDS.includes(d.kind) ? d.kind : 'appointment', time, once: true, date: d.date, days: [], who: '', notes: '', active: true, start: todayKey() }); State.save(); Notify.schedule(); UI.toast(`${t('added')}: ${fmtDate(d.date, { abs: true })} ${fmtTime(time)}`); };
Act['doc-explain'] = async () => {
  const box = () => $('#dExplain'); if (!box() || Docs.explaining) return; const text = $('#dText').value.trim(); if (text.length < 10) { UI.toast(t('needText')); return; } if (tooLong([['#dText', Docs.MAX, 'docText']])) return;
  if ((await Agent.health()) !== 'online') { if (box()) box().innerHTML = `<div class="alert warn" style="margin-top:12px">${ICON.warn}<div>${h(t('explainNeedAgent'))}</div></div>`; return; }
  if (!State.get().settings.aiConsent) { // the consent sheet replaces this one, so keep the letter and reopen it
    const draft = { id: Docs.cur.id, title: $('#dTitle').value, text, explain: Docs.cur.explain, src: Docs.cur.src }; const yes = await Agent.ensureConsent(); Docs.result(draft); if (!yes) return;
  }
  Docs.explaining = true; const cur = Docs.cur; box().innerHTML = `<div class="row" role="status" style="margin-top:12px"><span class="spin"></span><span>${h(t('explaining'))}</span></div>`;
  try { const r = await Agent.call({ task: 'explain_letter', text, context: Agent.context('lite') }); const ex = Docs.cleanExplain(r); if (!ex) throw new Error('empty'); cur.explain = ex; cur.src = text.replace(/\s+/g, ' ').trim(); if (Docs.cur === cur && box()) { Docs.explaining = false; cur.paint(); if (r.title && !$('#dTitle').value.trim()) $('#dTitle').value = P2.str(r.title, 80); } }
  catch (e) { console.warn('explain failed', e); if (Docs.cur === cur && box()) box().innerHTML = `<div class="alert warn" style="margin-top:12px">${ICON.warn}<div>${h(e.server ? e.message : t('explainFail'))}</div></div>`; }
  finally { Docs.explaining = false; }
};
const _docsStart = Docs.start;
Docs.start = function () {
  _docsStart.call(this);
  const S = State.get().settings; const ai = Agent.status === 'online' && S.aiPhotos !== false;
  const paste = $('#sheetBody [data-act=doc-paste]'); if (paste) paste.insertAdjacentHTML('beforebegin', `<button class="btn block" data-act="doc-pdf">${ICON.doc}<span>${t('choosePdf')}</span></button>`);
  const note = $('#sheetBody .privacy'); if (note) note.textContent = ai ? `${t('photoModeAi')} ${t('sfPhoto')}` : t('photoModePhone');
};
const _ocrFromFile = Docs.fromFile;
/** noAi = the person just said "Not now": the phone reads it, and nobody asks again */
Docs.fromFile = async function (file, noAi) {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || ''); const S = State.get().settings;
  let ai = !noAi && (await Agent.health()) === 'online' && (isPdf || S.aiPhotos !== false); if (ai) ai = await Agent.ensureConsent();
  const fail = (key) => UI.sheet(t('readLetter'), `<div class="alert warn">${ICON.warn}<div>${h(t(key))}</div></div>`, [{ label: t('pasteText'), cls: 'primary', onClick: () => { setTimeout(() => this.result({ title: '', text: '' }), 260); } }]);
  if (!ai) return isPdf ? fail('pdfNeedAgent') : _ocrFromFile.call(this, file);
  if (isPdf && file.size > 3e6) return fail('pdfTooBig');
  UI.sheet(t('readLetter'), `<div class="row" role="status"><span class="spin"></span><span>${h(t('aiReading'))}</span></div>`, []);
  try {
    const payload = isPdf ? { pdf: { data: await P2.b64(file) } } : { image: { media_type: 'image/jpeg', data: (await Reader.shrink(file, 1600)).toDataURL('image/jpeg', 0.82).split(',')[1] } };
    const r = await Agent.call({ task: 'explain_letter', context: Agent.context('lite'), ...payload });
    const ex = Docs.cleanExplain(r); const text = P2.str(r.text, 200000) || (ex ? ex.summary : ''); if (!text) throw new Error('empty');
    this.result({ title: P2.str(r.title, 80), text, explain: ex });
  } catch (e) { console.warn('AI read failed', e); if (isPdf) return fail('explainFail'); UI.toast(t('aiReadFail')); return _ocrFromFile.call(this, file); }
};
(() => { const pf = document.createElement('input'); pf.type = 'file'; pf.id = 'pdfFile'; pf.accept = 'application/pdf,.pdf'; pf.hidden = true; document.body.appendChild(pf); pf.addEventListener('change', e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) Docs.fromFile(f); }); })();
Act['doc-pdf'] = () => { UI.closeSheet(); $('#pdfFile').click(); };

/* ------------------------------------------------------------ Family: AI agent settings */
const _renderFamily = UI.renderFamily;
UI.renderFamily = function () {
  _renderFamily.call(this);
  const s = Agent.status; const lists = $$('#s-family .list'); const last = lists[lists.length - 1];
  if (last) last.insertAdjacentHTML('afterbegin', this.item({ act: 'agent-settings', icon: ICON.gear, title: t('aiAgent'), sub: h(t(s === 'online' ? 'agentOn' : s === 'nokey' ? 'agentNoKey' : s === 'code' ? 'agentCode' : s === 'unknown' ? 'agentChecking' : 'agentOff')), end: ICON.chev }));
};
Act['agent-settings'] = () => {
  const S = State.get().settings;
  const msg = () => { const s = Agent.status; const i = Agent.info || {}; return s === 'online' ? ['ok', t('connOk', { model: i.model || '-', places: i.places === 'google' ? 'Google' : 'OpenStreetMap' })] : s === 'nokey' ? ['warn', t('connNoKey')] : s === 'code' ? ['warn', t('connCode')] : s === 'unknown' ? ['info', t('agentChecking')] : ['info', t('connOff')]; };
  const paint = () => { const el = $('#agSt'); if (!el) return; const [cls, text] = msg(); el.className = `alert ${cls}`; el.innerHTML = `${cls === 'ok' ? ICON.check : ICON.info}<div>${h(text)}</div>`; };
  const sw = (id, on, title, sub) => `<div class="switch"><div class="t"><b>${h(title)}</b><span class="sub">${h(sub)}</span></div><button class="toggle ${on ? 'on' : ''}" id="${id}" role="switch" aria-checked="${!!on}" aria-label="${h(title)}"></button></div>`;
  const read = () => { const url = P2.str($('#agUrl').value, 300); if (url && !/^https:\/\//i.test(url) && !url.startsWith('/')) { UI.toast(t('badAddr')); return false; } S.aiConsent = $('#agAllow').classList.contains('on'); if (!S.aiConsent) Mission.aiOff(); S.aiPhotos = $('#agPhotos').classList.contains('on'); S.agentCode = P2.str($('#agCode').value, 80); S.agentUrl = url; State.save(); Agent.reset(); return true; };
  UI.sheet(t('aiAgent'), `<div id="agSt" class="alert info" role="status"></div>
    ${sw('agAllow', S.aiConsent, t('aiAllow'), t('aiAllowSub'))}${sw('agPhotos', S.aiPhotos !== false, t('aiPhotos'), t('aiPhotosSub'))}
    <p class="privacy" style="margin:10px 0 14px">${h(t('aiSent'))}<br><br>${h(t('aiNotSent'))} ${h(t('sfPhoto'))}<br><br>${h(t('aiLimits'))}</p>
    <details class="agown"><summary>${h(t('agOwner'))}</summary><div class="field"><label for="agCode">${t('accessCode')} <span class="small">(${t('optional')})</span></label><input class="input" id="agCode" value="${h(S.agentCode || '')}" autocomplete="off" autocapitalize="off" dir="ltr"><div class="help">${t('accessCodeHelp')}</div></div>
    <div class="field"><label for="agUrl">${t('agentAddr')} <span class="small">(${t('optional')})</span></label><input class="input" id="agUrl" value="${h(S.agentUrl || '')}" inputmode="url" autocomplete="off" autocapitalize="off" dir="ltr" placeholder="https://…/api/agent"><div class="help">${t('agentAddrHelp')}</div></div></details>`,
    [{ label: t('testConn'), keep: true, onClick: async () => { if (!read()) return false; paint(); await Agent.health(true); paint(); return false; } }, { label: t('save'), cls: 'primary', onClick: () => { if (!read()) return false; Agent.health(true).then(() => { if (!UI.sheetOpen) UI.render(); }); UI.toast(t('saved')); } }]);
  ['agAllow', 'agPhotos'].forEach(id => $(`#${id}`).addEventListener('click', e => { const b = e.currentTarget; b.classList.toggle('on'); b.setAttribute('aria-checked', b.classList.contains('on')); }));
  paint(); Agent.health().then(paint);
};

/* ------------------------------------------------------------ start: look for the agent once the app is up */
(() => {
  const start = () => { if (!State.get()) return; Agent.health().then(() => { if (State.get().onboarded && !UI.sheetOpen && !$('#ecard').classList.contains('show')) UI.render(); }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
