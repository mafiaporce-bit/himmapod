/* Himmapod — step-by-step guides for benefits and services.
   Checked against official and news sources in December 2026. Rules change, so every guide ends by
   telling the family to confirm with the authority. Where a detail could not be confirmed, the step
   says so instead of guessing (no made-up fees, menu names or phone numbers). */
const GUIDE_LINKS = {
  // app: the Android app to open instead of the website (TAMM's Play Store id is abudhabi.tamm.live)
  tamm: { en: 'Open TAMM', ar: 'افتح تطبيق تم', url: 'https://www.tamm.abudhabi/', app: 'abudhabi.tamm.live' },
  zho: { en: 'Open the Zayed Authority website', ar: 'افتح موقع هيئة زايد لأصحاب الهمم', url: 'https://www.zho.gov.ae/' },
  cda: { en: 'Open CDA website', ar: 'افتح موقع هيئة تنمية المجتمع', url: 'https://www.cda.gov.ae/' },
  moce: { en: 'Open the card service', ar: 'افتح خدمة البطاقة', url: 'https://moce.gov.ae/en/w/apply-for-a-new-pod-card' },
  salik: { en: 'Open Salik website', ar: 'افتح موقع سالك', url: 'https://www.salik.ae/en' },
  salikMail: { en: 'Email Salik', ar: 'راسل سالك', url: 'mailto:specialaccounts@salik.ae' },
  nol: { en: 'Apply for a personal nol card', ar: 'اطلب بطاقة نول شخصية', url: 'https://rta.ae/wps/portal/rta/ae/public-transport/nol/apply-pcard' },
  rtaParking: { en: 'Open RTA parking services', ar: 'افتح خدمات المواقف في الطرق والمواصلات', url: 'https://www.rta.ae/wps/portal/rta/ae/driver-and-carowner/parking/parking-services' },
  call800623: { en: 'Call 800 623', ar: 'اتصل 800623', url: 'tel:800623' },
};

const GUIDES = {
  card: {
    'Abu Dhabi': {
      who: { en: 'Zayed Authority for People of Determination (formerly Zayed Higher Organization, ZHO), through TAMM', ar: 'هيئة زايد لأصحاب الهمم (مؤسسة زايد العليا سابقاً)، عبر منصة تم' },
      docs: [{ en: 'Emirates ID', ar: 'الهوية الإماراتية' }, { en: 'Passport copy (for residents)', ar: 'نسخة جواز السفر (للمقيمين)' }, { en: 'Recent photo, white background', ar: 'صورة حديثة بخلفية بيضاء' }, { en: 'Medical or psychological report from a licensed UAE doctor', ar: 'تقرير طبي أو نفسي من طبيب مرخص في الإمارات' }],
      steps: [
        { en: 'Put the documents above on your phone as photos or PDFs, so they are ready to upload.', ar: 'صوّر المستندات أعلاه أو احفظها بصيغة PDF على هاتفك لتكون جاهزة للرفع.' },
        { en: 'Open TAMM (the app or the website) and sign in with UAE PASS.', ar: 'افتح "تم" (التطبيق أو الموقع) وسجّل الدخول عبر الهوية الرقمية UAE PASS.', link: 'tamm' },
        { en: 'In the search box, type "People of Determination card" and choose the service from the Zayed Authority (it may still show as ZHO).', ar: 'في خانة البحث اكتب "بطاقة أصحاب الهمم" واختر الخدمة التابعة لهيئة زايد لأصحاب الهمم (قد تظهر باسم مؤسسة زايد العليا).' },
        { en: 'Fill in the form and upload the documents. Check the name and Emirates ID number before you send.', ar: 'املأ النموذج وارفع المستندات. تأكد من الاسم ورقم الهوية قبل الإرسال.' },
        { en: 'Write down the reference number. You will get an SMS about your request.', ar: 'اكتب رقم الطلب. ستصلك رسالة نصية بخصوص طلبك.' },
        { en: 'When it is approved, add the card\'s expiry date in Himmapod so we remind you to renew.', ar: 'عند الموافقة، أضف تاريخ انتهاء البطاقة في Himmapod لنذكّرك بالتجديد.' },
      ],
      note: { en: 'Abu Dhabi now issues a unified card with the Ministry of Family. If TAMM shows a slightly different service name, choose the one from the Zayed Authority (ZHO).', ar: 'تصدر أبوظبي الآن بطاقة موحدة مع وزارة الأسرة. إذا ظهر اسم مختلف قليلاً في "تم"، اختر خدمة هيئة زايد لأصحاب الهمم (مؤسسة زايد العليا).' },
      help: ['zho'],
    },
    'Dubai': {
      who: { en: 'Community Development Authority (CDA) – the Sanad card. It is free.', ar: 'هيئة تنمية المجتمع – بطاقة سند. مجانية.' },
      docs: [{ en: 'Emirates ID or residence permit', ar: 'الهوية الإماراتية أو الإقامة' }, { en: 'Passport (valid at least 6 months)', ar: 'جواز سفر (صالح 6 أشهر على الأقل)' }, { en: 'Photo, 4 × 5 cm', ar: 'صورة شخصية 4 × 5 سم' }, { en: 'Medical report from an accredited diagnostic centre', ar: 'تقرير طبي من جهة تشخيص معتمدة' }, { en: 'Family book or proof you live in Dubai (if asked)', ar: 'خلاصة القيد أو ما يثبت السكن في دبي (إذا طُلب)' }],
      steps: [
        { en: 'Put the documents above on your phone as photos or PDFs.', ar: 'صوّر المستندات أعلاه أو احفظها بصيغة PDF على هاتفك.' },
        { en: 'Apply on the CDA website, in the Dubai Now app, or at a CDA customer happiness centre.', ar: 'قدّم الطلب عبر موقع هيئة تنمية المجتمع أو تطبيق دبي الآن أو في أحد مراكز سعادة المتعاملين.', link: 'cda' },
        { en: 'Choose the Sanad card (People of Determination card) service, fill in the form and upload the documents.', ar: 'اختر خدمة بطاقة سند (بطاقة أصحاب الهمم)، واملأ النموذج وارفع المستندات.' },
        { en: 'You will get an SMS that your request is registered. Keep the reference number.', ar: 'ستصلك رسالة نصية بتسجيل الطلب. احتفظ برقم الطلب.' },
        { en: 'Your medical report is reviewed by the Dubai Health Authority medical committee. Wait for an SMS or email.', ar: 'تُراجع اللجنة الطبية في هيئة الصحة بدبي التقرير الطبي. انتظر رسالة نصية أو بريداً إلكترونياً.' },
        { en: 'When it is approved, add the card\'s expiry date in Himmapod so we remind you to renew.', ar: 'عند الموافقة، أضف تاريخ انتهاء البطاقة في Himmapod لنذكّرك بالتجديد.' },
      ],
      help: [],
    },
    '*': {
      who: { en: 'Ministry of Family (federal People of Determination card)', ar: 'وزارة الأسرة (بطاقة أصحاب الهمم الاتحادية)' },
      docs: [{ en: 'Emirates ID', ar: 'الهوية الإماراتية' }, { en: 'Passport photo, white background', ar: 'صورة شخصية بخلفية بيضاء' }, { en: 'Medical or psychological diagnosis report', ar: 'تقرير تشخيص طبي أو نفسي' }],
      steps: [
        { en: 'Put the documents above on your phone as photos or PDFs.', ar: 'صوّر المستندات أعلاه أو احفظها بصيغة PDF على هاتفك.' },
        { en: 'Open the Ministry\'s People of Determination card service.', ar: 'افتح خدمة بطاقة أصحاب الهمم في الوزارة.', link: 'moce' },
        { en: 'Sign in, fill in the form and upload the documents.', ar: 'سجّل الدخول، واملأ النموذج وارفع المستندات.' },
        { en: 'Write down the reference number and wait for their message.', ar: 'اكتب رقم الطلب وانتظر رسالتهم.' },
        { en: 'Stuck? Call the Ministry on 800 623 (free).', ar: 'هل واجهت مشكلة؟ اتصل بالوزارة على 800623 (مجاني).', link: 'call800623' },
        { en: 'When it is approved, add the card\'s expiry date in Himmapod so we remind you to renew.', ar: 'عند الموافقة، أضف تاريخ انتهاء البطاقة في Himmapod لنذكّرك بالتجديد.' },
      ],
      help: [],
    },
  },
  parking: {
    'Abu Dhabi': {
      who: { en: 'Zayed Authority for People of Determination (formerly ZHO), through TAMM', ar: 'هيئة زايد لأصحاب الهمم (مؤسسة زايد العليا سابقاً)، عبر منصة تم' },
      docs: [{ en: 'Valid People of Determination card (Zayed Authority / ZHO)', ar: 'بطاقة أصحاب الهمم سارية (هيئة زايد / مؤسسة زايد العليا)' }, { en: 'Proof of relationship, if the car is a relative\'s', ar: 'إثبات صلة القرابة إذا كانت السيارة لقريب' }, { en: 'For a temporary condition: a recent medical report from a licensed UAE provider', ar: 'للحالات المؤقتة: تقرير طبي حديث من جهة صحية مرخصة في الإمارات' }],
      steps: [
        { en: 'Open TAMM and sign in with UAE PASS.', ar: 'افتح "تم" وسجّل الدخول عبر UAE PASS.', link: 'tamm' },
        { en: 'Search for "parking permit for People of Determination".', ar: 'ابحث عن "تصريح موقف لأصحاب الهمم".' },
        { en: 'Fill in the form and upload the documents.', ar: 'املأ النموذج وارفع المستندات.' },
        { en: 'Wait for the SMS that it is approved.', ar: 'انتظر الرسالة النصية بالموافقة.' },
        { en: 'Pay the delivery charge. The printed permit is delivered to you.', ar: 'ادفع رسوم التوصيل. سيصلك التصريح المطبوع.' },
        { en: 'Put the permit where it can be seen in the car. How long it lasts depends on the person\'s condition and age.', ar: 'ضع التصريح في مكان ظاهر في السيارة. مدة صلاحيته حسب الحالة والعمر.' },
      ],
      help: ['zho'],
    },
    'Dubai': {
      who: { en: 'Roads and Transport Authority (RTA)', ar: 'هيئة الطرق والمواصلات' },
      docs: [{ en: 'Sanad card or People of Determination card', ar: 'بطاقة سند أو بطاقة أصحاب الهمم' }, { en: 'Emirates ID', ar: 'الهوية الإماراتية' }, { en: 'Car registration (mulkiya)', ar: 'ملكية السيارة' }],
      steps: [
        { en: 'Open RTA parking services.', ar: 'افتح خدمات المواقف في هيئة الطرق والمواصلات.', link: 'rtaParking' },
        { en: 'Choose the special parking permit for People of Determination.', ar: 'اختر تصريح المواقف الخاص بأصحاب الهمم.' },
        { en: 'Fill in the form and upload what it asks for. The list above is what is usually needed.', ar: 'املأ النموذج وارفع ما يُطلب. القائمة أعلاه هي ما يُطلب عادةً.' },
        { en: 'Keep the reference number and wait for their message.', ar: 'احتفظ برقم الطلب وانتظر رسالتهم.' },
      ],
      help: [],
    },
  },
  salik: {
    'Dubai': {
      who: { en: 'Salik (Dubai road tolls) – free, for one car', ar: 'سالك (بوابات التعرفة في دبي) – مجانية، لسيارة واحدة' },
      docs: [{ en: 'Car registration (in the name of the person or a close relative)', ar: 'ملكية السيارة (باسم صاحب الهمة أو قريب من الدرجة الأولى أو الثانية)' }, { en: 'Emirates ID of the applicant', ar: 'هوية مقدّم الطلب' }, { en: 'Sanad card or Ministry People of Determination card', ar: 'بطاقة سند أو بطاقة أصحاب الهمم من الوزارة' }, { en: 'Proof of relationship, if the car is a relative\'s', ar: 'إثبات صلة القرابة إذا كانت السيارة لقريب' }],
      steps: [
        { en: 'Open the Salik website and find the exemption for People of Determination.', ar: 'افتح موقع سالك وابحث عن الإعفاء لأصحاب الهمم.', link: 'salik' },
        { en: 'Fill in the details and upload the documents. Or email everything to specialaccounts@salik.ae.', ar: 'أدخل البيانات وارفع المستندات. أو أرسلها كلها إلى specialaccounts@salik.ae.', link: 'salikMail' },
        { en: 'Salik checks your request. It usually takes about 5 working days, and they call or message you.', ar: 'يراجع سالك الطلب. يستغرق عادةً نحو 5 أيام عمل، وسيتواصلون معك.' },
        { en: 'The exemption lasts one year. Add the date in Himmapod so we remind you to renew.', ar: 'الإعفاء صالح لسنة واحدة. أضف التاريخ في Himmapod لنذكّرك بالتجديد.' },
      ],
      note: { en: 'Only one car can be exempt at a time. If you change car, the old exemption must be cancelled first.', ar: 'يمكن إعفاء سيارة واحدة فقط. عند تغيير السيارة يجب إلغاء الإعفاء القديم أولاً.' },
      help: [],
    },
  },
  nol: {
    'Dubai': {
      who: { en: 'RTA – personal nol card for People of Determination (free Metro and bus travel)', ar: 'هيئة الطرق والمواصلات – بطاقة نول شخصية لأصحاب الهمم (تنقل مجاني بالمترو والحافلات)' },
      docs: [{ en: 'Sanad card or People of Determination card', ar: 'بطاقة سند أو بطاقة أصحاب الهمم' }, { en: 'Emirates ID', ar: 'الهوية الإماراتية' }, { en: 'Recent photo', ar: 'صورة حديثة' }],
      steps: [
        { en: 'Open the RTA page to apply for a personal nol card.', ar: 'افتح صفحة طلب بطاقة نول الشخصية في هيئة الطرق والمواصلات.', link: 'nol' },
        { en: 'Choose the People of Determination card type and upload the documents.', ar: 'اختر نوع بطاقة أصحاب الهمم وارفع المستندات.' },
        { en: 'Pay AED 70 (AED 50 for the card + AED 20 credit).', ar: 'ادفع 70 درهماً (50 للبطاقة + 20 رصيد).' },
        { en: 'The card lasts 5 years. Add the date in Himmapod so we remind you to renew.', ar: 'البطاقة صالحة 5 سنوات. أضف التاريخ في Himmapod لنذكّرك بالتجديد.' },
      ],
      help: [],
    },
  },
};

Object.assign(STR.en, { gStart: 'Before you start', gWho: 'Who handles it', gNeed: 'What you need', gHave: 'I have it', gStepOf: 'Step {a} of {b}', gNext: 'Done, next step', gBack: 'Back', gBegin: 'Start', gFinish: 'All steps done', gFinishL: 'Well done. When you get an answer, update it here.', gRemind: 'Remind me in 7 days to check', gReminded: 'I will remind you to check', gConfirm: 'Rules change. If something looks different, ask the authority.', gShow: 'Show me how', gChecked: 'Official sources checked: Dec 2026', gGood: 'Good', gGoodSub: 'You have everything', gMissing: 'Tick what you have. You can still continue.', gAi: 'Steps from Himmapod\'s AI. Please confirm details with the authority.' });
Object.assign(STR.ar, { gStart: 'قبل أن تبدأ', gWho: 'الجهة المسؤولة', gNeed: 'ما تحتاجه', gHave: 'لدي', gStepOf: 'الخطوة {a} من {b}', gNext: 'تم، الخطوة التالية', gBack: 'رجوع', gBegin: 'ابدأ', gFinish: 'اكتملت كل الخطوات', gFinishL: 'أحسنت. عندما يصلك الرد، حدّثه هنا.', gRemind: 'ذكّرني بعد 7 أيام للمتابعة', gReminded: 'سأذكّرك بالمتابعة', gConfirm: 'القواعد تتغير. إذا ظهر شيء مختلف، اسأل الجهة المختصة.', gShow: 'أرني الطريقة', gChecked: 'تمت مراجعة المصادر الرسمية: ديسمبر 2026', gGood: 'ممتاز', gGoodSub: 'لديك كل شيء', gMissing: 'ضع علامة على ما لديك. يمكنك المتابعة على أي حال.', gAi: 'خطوات من الذكاء الاصطناعي في Himmapod. يرجى التأكد من التفاصيل مع الجهة.' });

/* ---------- the one-step-at-a-time walk-through ---------- */
const Guide = {
  find(key) { const g = GUIDES[key]; if (!g) return null; const em = State.get().person.emirate; return g[em] || g['*'] || null; },
  tx(o) { return o ? (L() === 'ar' ? (o.ar || o.en) : (o.en || o.ar)) : ''; },
  /** from a curated guide, or from the AI plan item when there is no checked guide */
  build(key, item) {
    const g = key && this.find(key);
    if (g) return { id: key, title: item ? item.title : Benefits.title({ key }), who: this.tx(g.who), docs: g.docs.map(d => this.tx(d)), steps: g.steps.map(s => ({ text: this.tx(s), link: s.link && GUIDE_LINKS[s.link] })), note: this.tx(g.note), checked: true, key };
    if (!item) return null;
    return { id: 'ai:' + item.title, title: item.title, who: item.authority, docs: item.documents || [], steps: item.steps.map(s => ({ text: s.text })), note: item.verify, checked: false, key: item.key || '' };
  },
  /** On Android, links with an app open that app (e.g. TAMM) instead of the website;
      if the app isn't installed, Android opens the website instead. */
  inApp(link) { return !!(link && link.app && /Android/i.test(navigator.userAgent)); },
  href(link) {
    if (!this.inApp(link)) return link.url;
    const u = new URL(link.url);
    return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=${link.app};S.browser_fallback_url=${encodeURIComponent(link.url)};end`;
  },
  doneCount(g) { const st = State.get(); const p = st.guides && st.guides[g.id]; return p ? Math.max(0, Math.min(p.step - 1, g.steps.length)) : 0; },
  prog(id) { const st = State.get(); st.guides = st.guides || {}; return st.guides[id] || (st.guides[id] = { step: 0, have: [] }); },
  open(g, step) {
    const p = this.prog(g.id); if (step != null) p.step = step; State.save(); this.cur = g; if (UI.tab === 'benefits') UI.renderBenefits();   // keep "x of y steps done" behind the sheet up to date
    const n = g.steps.length; const i = Math.max(0, Math.min(p.step, n + 1));
    const dots = `<div class="gdots" aria-hidden="true">${Array.from({ length: n + 2 }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</div>`;
    let body, foot;
    if (i === 0) {
      const all = g.docs.length && g.docs.every((_, k) => p.have.includes(k));
      body = `${dots}<div class="gcard intro"><div class="glbl">${h(t('gStart'))}</div>
        ${g.who ? `<div class="kv"><span>${h(t('gWho'))}</span><b dir="auto">${h(g.who)}</b></div>` : ''}
        ${g.docs.length ? `<div class="glbl" style="margin-top:14px">${h(t('gNeed'))}</div><div class="gdocs">${g.docs.map((d, k) => `<button class="gdoc ${p.have.includes(k) ? 'on' : ''}" data-act="guide-have" data-k="${k}" role="checkbox" aria-checked="${p.have.includes(k)}"><i class="box">✓</i><span dir="auto">${h(d)}</span></button>`).join('')}</div>
        <p class="small" style="margin-top:8px">${h(all ? t('gGoodSub') : t('gMissing'))}</p>` : ''}</div>
        <button class="btn block" data-act="guide-speak" style="margin-top:10px">${ICON.speak}<span>${t('listen')}</span></button>`;
      foot = [{ label: t('close') }, { label: t('gBegin'), cls: 'primary', keep: true, onClick: () => this.open(g, 1) }];
    } else if (i <= n) {
      const s = g.steps[i - 1];
      body = `${dots}<div class="gcard"><div class="glbl">${h(t('gStepOf', { a: i, b: n }))}</div><div class="gnum">${i}</div><p class="gtext" dir="auto">${h(s.text)}</p>
        ${s.link ? `<a class="btn block primary glink" href="${h(Guide.href(s.link))}"${Guide.inApp(s.link) ? '' : ' target="_blank" rel="noopener"'}>${h(L() === 'ar' ? s.link.ar : s.link.en)} ↗</a>` : ''}</div>
        <button class="btn block" data-act="guide-speak" style="margin-top:10px">${ICON.speak}<span>${t('listen')}</span></button>
        ${i === n && g.note ? `<div class="alert info" style="margin-top:12px">${ICON.info}<div dir="auto">${h(g.note)}</div></div>` : ''}`;
      foot = [{ label: t('gBack'), keep: true, onClick: () => this.open(g, i - 1) }, { label: t('gNext'), cls: 'primary', keep: true, onClick: () => { try { navigator.vibrate && navigator.vibrate(20); } catch (e) { } this.open(g, i + 1); } }];
    } else {
      body = `${dots}<div class="gcard done"><div class="gnum ok">✓</div><h3 style="font-size:1.3rem">${h(t('gFinish'))}</h3><p class="muted" style="margin-top:6px">${h(t('gFinishL'))}</p></div>
        <button class="btn block" data-act="guide-remind" style="margin-top:12px">${ICON.plus}<span>${t('gRemind')}</span></button>
        <div class="alert ${g.checked ? 'ok' : 'warn'}" style="margin-top:12px">${g.checked ? ICON.check : ICON.warn}<div>${h(g.checked ? t('gChecked') : t('gAi'))}. ${h(t('gConfirm'))}</div></div>`;
      foot = [{ label: t('gBack'), keep: true, onClick: () => this.open(g, n) }, { label: t('planApplied'), cls: 'primary', onClick: () => this.applied(g) }];
    }
    UI.sheet(g.title, body, foot); $('#sheetBody').scrollTop = 0;
  },
  applied(g) {
    const st = State.get(); let b = (g.key && st.benefits.find(x => x.key === g.key)) || st.benefits.find(x => Benefits.title(x).toLowerCase() === g.title.toLowerCase());
    if (!b) { b = { id: uid(), key: '', title: g.title.slice(0, 80), status: 'todo', expiry: '', notes: '' }; st.benefits.push(b); }
    if (b.status !== 'active') b.status = 'applied'; State.save(); UI.render(); UI.toast(t('saved'));
  },
  speakText() { const g = this.cur; if (!g) return ''; const p = this.prog(g.id); const n = g.steps.length; const i = p.step;
    if (i === 0) return [t('gStart') + '.', g.who, g.docs.length ? t('gNeed') + ': ' + g.docs.join(', ') + '.' : ''].filter(Boolean).join(' ');
    if (i <= n) return `${t('gStepOf', { a: i, b: n })}. ${g.steps[i - 1].text}`; return t('gFinish') + '. ' + t('gFinishL'); },
};
Act['guide-speak'] = () => Speech.niceToggle(Guide.speakText());
Act['guide-have'] = (el) => { const g = Guide.cur; if (!g) return; const p = Guide.prog(g.id); const k = +el.dataset.k; p.have = p.have.includes(k) ? p.have.filter(x => x !== k) : [...p.have, k]; State.save(); Guide.open(g); };
Act['guide-remind'] = (el) => { const g = Guide.cur; if (!g) return; const d = addDays(todayKey(), 7); State.get().reminders.push({ id: uid(), title: (L() === 'ar' ? 'تابع: ' : 'Check: ') + g.title.slice(0, 70), kind: 'renewal', time: '10:00', once: true, date: d, days: [], who: '', notes: '', active: true, start: todayKey() }); State.save(); Notify.schedule(); el.disabled = true; UI.toast(`${t('gReminded')}: ${fmtDate(d, { abs: true })}`); };
// the AI plan opens as a walk-through (checked guide when there is one for this emirate)
Act['plan-open'] = (el) => { const st = State.get(); const it = st.plan && st.plan.items[+el.dataset.i]; if (!it) return; const g = Guide.build(it.key, it); if (g) Guide.open(g); };
Act['guide-open'] = (el) => { const g = Guide.build(el.dataset.key); if (g) Guide.open(g); };
// "Show me how" on benefits that have a checked guide for the family's emirate
const _benefitSheetG = Act._benefitSheet;
Act._benefitSheet = function (b) {
  _benefitSheetG.call(Act, b);
  if (b && b.key && Guide.find(b.key)) $('#sheetBody').insertAdjacentHTML('afterbegin', `<button class="btn block primary" data-act="guide-open" data-key="${h(b.key)}" style="margin-bottom:14px;min-height:56px">${ICON.doc}<span>${h(t('gShow'))}</span></button>`);
};
