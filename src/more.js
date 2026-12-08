/* Himmapod — more checked guides (December 2026).
   Free bus travel in Abu Dhabi (Hafilat), PoD parking in Sharjah and the northern emirates,
   therapy and rehabilitation centres, and school inclusion in Abu Dhabi and Dubai.
   Sources read for these: Abu Dhabi Mobility, u.ae, the Ministry's service page, ADEK, Dubai Media Office (KHDA),
   Gulf News, Khaleej Times and Gulf Today. Only what those pages say is written here. Where a detail was not on the page,
   the step tells the family to ask, instead of guessing. */
Object.assign(GUIDE_LINKS, {
  admob: { en: 'Open Abu Dhabi Mobility', ar: 'افتح موقع أبوظبي للتنقل', url: 'https://admobility.gov.ae/en/people-of-determination' },
  call800850: { en: 'Call 800 850', ar: 'اتصل 800850', url: 'tel:800850' },
  shjPortal: { en: 'Open Sharjah Municipality services', ar: 'افتح خدمات بلدية الشارقة', url: 'https://portal.shjmun.gov.ae/' },
  moceCentres: { en: 'Open the centre registration service', ar: 'افتح خدمة التسجيل في المراكز', url: 'https://moce.gov.ae/en/w/registration-of-pod-in-the-care-and-rehabilitation-center' },
  adek: { en: 'Open ADEK inclusion page', ar: 'افتح صفحة الدمج في دائرة التعليم والمعرفة', url: 'https://adek.gov.ae/Education-of-People-of-Determination' },
  adekMail: { en: 'Email ADEK family support', ar: 'راسل دعم الأسر في الدائرة', url: 'mailto:studentsofdeterminationoffice@adek.gov.ae' },
  adekTherapy: { en: 'Email ADEK in-school services', ar: 'راسل خدمات المدرسة في الدائرة', url: 'mailto:inschoolservices@adek.gov.ae' },
  khdaGuide: { en: 'Open the KHDA parents\' guide', ar: 'افتح دليل أولياء الأمور من هيئة المعرفة', url: 'https://www.khda.gov.ae/en/publications/article?id=10265' },
});

/* free bus travel in Abu Dhabi sits in the same slot as Dubai's nol card */
GUIDES.nol['Abu Dhabi'] = {
  who: { en: 'Abu Dhabi Mobility – a free People of Determination permit on a Hafilat bus card', ar: 'أبوظبي للتنقل – تصريح مجاني لأصحاب الهمم على بطاقة حافلات' },
  docs: [{ en: 'Emirates ID', ar: 'الهوية الإماراتية' }, { en: 'People of Determination card, or Aounak card', ar: 'بطاقة أصحاب الهمم أو بطاقة عونك' }, { en: 'Personal photo (it can be taken at the office)', ar: 'صورة شخصية (يمكن التقاطها في المكتب)' }, { en: 'Medical report, only for a temporary condition', ar: 'تقرير طبي، للحالات المؤقتة فقط' }],
  steps: [
    { en: 'Go to an Abu Dhabi Mobility customer happiness office. They are at the main bus stations and at the airport.', ar: 'اذهب إلى أحد مكاتب سعادة المتعاملين التابعة لأبوظبي للتنقل. توجد في محطات الحافلات الرئيسية وفي المطار.', link: 'admob' },
    { en: 'Ask for a personalised Hafilat card with the People of Determination permit, and show the documents.', ar: 'اطلب بطاقة حافلات شخصية مع تصريح أصحاب الهمم، وقدّم المستندات.' },
    { en: 'The card and the permit are free. The permit gives unlimited bus trips in Abu Dhabi city and its suburbs, Al Ain and Al Dhafra.', ar: 'البطاقة والتصريح مجانيان. يمنح التصريح رحلات غير محدودة بالحافلات في مدينة أبوظبي وضواحيها والعين والظفرة.' },
    { en: 'Ask for the companion permit too. One companion travels free. The companion needs their own personalised Hafilat card.', ar: 'اطلب تصريح المرافق أيضاً. يسافر مرافق واحد مجاناً، ويحتاج المرافق إلى بطاقة حافلات شخصية خاصة به.' },
    { en: 'The permit lasts one year. Add the date in Himmapod so we remind you to renew.', ar: 'التصريح صالح لسنة واحدة. أضف التاريخ في Himmapod لنذكّرك بالتجديد.' },
    { en: 'Questions? Call Abu Dhabi Mobility on 800 850.', ar: 'لديك أسئلة؟ اتصل بأبوظبي للتنقل على 800850.', link: 'call800850' },
  ],
  note: { en: 'All Abu Dhabi public buses can take wheelchairs. The free permit does not cover intercity buses (for example Abu Dhabi to Dubai).', ar: 'جميع الحافلات العامة في أبوظبي مهيأة للكراسي المتحركة. لا يشمل التصريح المجاني الحافلات بين المدن (مثل أبوظبي إلى دبي).' },
  help: [],
};

GUIDES.parking['Sharjah'] = {
  who: { en: 'Sharjah City Municipality – Public Parking Department', ar: 'بلدية مدينة الشارقة – إدارة المواقف العامة' },
  docs: [{ en: 'People of Determination card', ar: 'بطاقة أصحاب الهمم' }, { en: 'Emirates ID', ar: 'الهوية الإماراتية' }, { en: 'Car registration (mulkiya)', ar: 'ملكية السيارة' }],
  steps: [
    { en: 'Open the Sharjah Municipality services website and sign in.', ar: 'افتح موقع خدمات بلدية الشارقة وسجّل الدخول.', link: 'shjPortal' },
    { en: 'Tap "Smart Services", then "Public Parking Department services".', ar: 'اضغط "الخدمات الذكية" ثم "خدمات إدارة المواقف العامة".' },
    { en: 'Choose "Apply for People with Disabilities Permit".', ar: 'اختر "طلب تصريح أصحاب الهمم".' },
    { en: 'Fill in the form and upload what it asks for. The list above is what is usually needed; the website shows the exact list.', ar: 'املأ النموذج وارفع ما يُطلب. القائمة أعلاه هي ما يُطلب عادةً، والموقع يعرض القائمة الدقيقة.' },
    { en: 'You do not need a sticker on the windscreen. Your car\'s number plate is linked to the parking system, and the scanning cars read it.', ar: 'لا تحتاج إلى ملصق على الزجاج. تُربط لوحة سيارتك بنظام المواقف وتقرؤها سيارات المسح.' },
  ],
  note: { en: 'The website did not show how long the permit lasts. Ask the municipality, then add the date in Himmapod.', ar: 'لم يوضح الموقع مدة صلاحية التصريح. اسأل البلدية ثم أضف التاريخ في Himmapod.' },
  help: [],
};
GUIDES.parking['*'] = {
  who: { en: 'The traffic police department in your emirate. The permit is free.', ar: 'إدارة المرور في إمارتك. التصريح مجاني.' },
  docs: [{ en: 'People of Determination card', ar: 'بطاقة أصحاب الهمم' }, { en: 'Car registration card (mulkiya)', ar: 'ملكية السيارة' }, { en: 'Emirates ID (asked for in Ajman and Umm Al Quwain)', ar: 'الهوية الإماراتية (تُطلب في عجمان وأم القيوين)' }, { en: 'Medical report (asked for in Ras Al Khaimah)', ar: 'تقرير طبي (يُطلب في رأس الخيمة)' }],
  steps: [
    { en: 'Put the documents above in a folder, or as photos on your phone.', ar: 'ضع المستندات أعلاه في ملف، أو صوّرها على هاتفك.' },
    { en: 'Go to a traffic police department in your emirate. Some police apps also offer this service, so ask first.', ar: 'اذهب إلى إدارة المرور في إمارتك. بعض تطبيقات الشرطة تقدم هذه الخدمة أيضاً، فاسأل أولاً.' },
    { en: 'Ask for the People of Determination parking permit and hand in the documents.', ar: 'اطلب تصريح مواقف أصحاب الهمم وقدّم المستندات.' },
    { en: 'The permit is free. Ask if it is a card to show in the car or a digital permit linked to your number plate.', ar: 'التصريح مجاني. اسأل إن كان بطاقة تُعرض في السيارة أو تصريحاً إلكترونياً مرتبطاً بلوحة سيارتك.' },
    { en: 'Ask how long it lasts, then add the date in Himmapod so we remind you to renew.', ar: 'اسأل عن مدة صلاحيته، ثم أضف التاريخ في Himmapod لنذكّرك بالتجديد.' },
  ],
  note: { en: 'What each emirate asks for can differ a little. If they ask for something else, that is normal.', ar: 'قد تختلف المتطلبات قليلاً بين الإمارات. إذا طلبوا شيئاً آخر فهذا طبيعي.' },
  help: [],
};

GUIDES.therapy = {
  'Abu Dhabi': {
    who: { en: 'Zayed Authority for People of Determination (formerly ZHO) for centres. ADEK for therapy inside private and charter schools.', ar: 'هيئة زايد لأصحاب الهمم (مؤسسة زايد العليا سابقاً) للمراكز. دائرة التعليم والمعرفة للعلاج داخل المدارس الخاصة ومدارس الشراكات.' },
    docs: [{ en: 'People of Determination card (apply for it first if you do not have it)', ar: 'بطاقة أصحاب الهمم (قدّم عليها أولاً إذا لم تكن لديك)' }, { en: 'Emirates ID', ar: 'الهوية الإماراتية' }, { en: 'Recent medical or psychological report', ar: 'تقرير طبي أو نفسي حديث' }],
    steps: [
      { en: 'Open TAMM and sign in with UAE PASS.', ar: 'افتح "تم" وسجّل الدخول عبر UAE PASS.', link: 'tamm' },
      { en: 'Search for "Zayed Authority" (or "ZHO") and look at its care and rehabilitation services. Choose the one that fits the person\'s age and needs.', ar: 'ابحث عن "هيئة زايد لأصحاب الهمم" (أو "مؤسسة زايد العليا") واطّلع على خدمات الرعاية والتأهيل. اختر ما يناسب عمر الشخص واحتياجاته.' },
      { en: 'Not sure which service? Open the Zayed Authority website and ask them. They will tell you the right centre.', ar: 'لست متأكداً من الخدمة؟ افتح موقع هيئة زايد لأصحاب الهمم واسألهم، وسيرشدونك إلى المركز المناسب.', link: 'zho' },
      { en: 'Is the child in a private or charter school? Speech therapy, occupational therapy and psychotherapy can be given inside the school, during school hours. Ask the school\'s Head of Inclusion.', ar: 'هل الطفل في مدرسة خاصة أو مدرسة شراكات؟ يمكن تقديم علاج النطق والعلاج الوظيفي والعلاج النفسي داخل المدرسة خلال الدوام. اسأل رئيس قسم الدمج في المدرسة.', link: 'adekTherapy' },
      { en: 'When the sessions start, add them in Himmapod as therapy reminders.', ar: 'عند بدء الجلسات، أضفها في Himmapod كتذكيرات علاج.' },
    ],
    note: { en: 'I could not confirm the exact service names on TAMM, so choose the one from the Zayed Authority (ZHO) that matches.', ar: 'لم أتمكن من تأكيد أسماء الخدمات بدقة في "تم"، لذا اختر الخدمة المناسبة التابعة لهيئة زايد لأصحاب الهمم (مؤسسة زايد العليا).' },
    help: [],
  },
  '*': {
    who: { en: 'Government care and rehabilitation centres for People of Determination (federal Ministry service)', ar: 'مراكز الرعاية والتأهيل الحكومية لأصحاب الهمم (خدمة الوزارة الاتحادية)' },
    docs: [{ en: 'Copy of the child\'s passport', ar: 'نسخة من جواز سفر الطفل' }, { en: 'Copy of the child\'s Emirates ID', ar: 'نسخة من هوية الطفل' }, { en: 'Passport photo, white background', ar: 'صورة شخصية بخلفية بيضاء' }, { en: 'Medical and psychological report from an accredited centre', ar: 'تقرير طبي ونفسي من جهة معتمدة' }, { en: 'Under 5 years: hearing test and vision test reports', ar: 'لمن هم دون 5 سنوات: تقرير فحص السمع وتقرير فحص النظر' }],
    steps: [
      { en: 'Check the age. Children under 5 go to an Early Intervention Centre. Children aged 5 to 12 go to a Care and Rehabilitation Centre.', ar: 'تحقق من العمر. الأطفال دون 5 سنوات يلتحقون بمركز التدخل المبكر، والأطفال من 5 إلى 12 سنة بمركز الرعاية والتأهيل.' },
      { en: 'Put the documents above on your phone as photos or PDFs.', ar: 'صوّر المستندات أعلاه أو احفظها بصيغة PDF على هاتفك.' },
      { en: 'Open the Ministry\'s registration service for care and rehabilitation centres.', ar: 'افتح خدمة الوزارة للتسجيل في مراكز الرعاية والتأهيل.', link: 'moceCentres' },
      { en: 'Fill in the form and upload the documents. Write down the reference number.', ar: 'املأ النموذج وارفع المستندات. اكتب رقم الطلب.' },
      { en: 'Stuck, or older than 12? Call the Ministry on 800 623 (free) and ask what is available near you.', ar: 'واجهت مشكلة أو العمر أكبر من 12؟ اتصل بالوزارة على 800623 (مجاني) واسأل عن المتاح بالقرب منك.', link: 'call800623' },
      { en: 'When the sessions start, add them in Himmapod as therapy reminders.', ar: 'عند بدء الجلسات، أضفها في Himmapod كتذكيرات علاج.' },
    ],
    note: { en: 'The service page did not show a fee or how long it takes. Ask when you apply.', ar: 'لم توضح صفحة الخدمة الرسوم أو مدة الإنجاز. اسأل عند التقديم.' },
    help: [],
  },
};

GUIDES.school = {
  'Abu Dhabi': {
    who: { en: 'ADEK (Department of Education and Knowledge) – private and charter schools', ar: 'دائرة التعليم والمعرفة – المدارس الخاصة ومدارس الشراكات' },
    docs: [{ en: 'Medical or clinical report about the child\'s needs', ar: 'تقرير طبي أو سريري عن احتياجات الطفل' }, { en: 'Reports or learning plan from the last school or nursery', ar: 'تقارير أو خطة تعلّم من المدرسة أو الحضانة السابقة' }, { en: 'People of Determination card, if you have it', ar: 'بطاقة أصحاب الهمم، إن وجدت' }],
    steps: [
      { en: 'Know the rule. ADEK says a private school that has a free seat in the year group cannot refuse a student with additional learning needs. These students and their brothers and sisters get priority.', ar: 'اعرف القاعدة. تنص الدائرة على أن المدرسة الخاصة التي لديها مقعد شاغر في الصف لا يمكنها رفض طالب من ذوي الاحتياجات التعليمية الإضافية، ولهؤلاء الطلبة وإخوتهم الأولوية.', link: 'adek' },
      { en: 'Apply to the school and share the report, so the school can plan the right support.', ar: 'قدّم الطلب إلى المدرسة وشارك التقرير حتى تخطط المدرسة للدعم المناسب.' },
      { en: 'If the school says it cannot meet the child\'s needs, it must send a written notice to ADEK and to you within 7 days. ADEK can accept the notice or cancel it.', ar: 'إذا قالت المدرسة إنها لا تستطيع تلبية احتياجات الطفل، فعليها إرسال إشعار خطي إلى الدائرة وإليك خلال 7 أيام. وللدائرة أن تقبل الإشعار أو تلغيه.' },
      { en: 'About extra fees: a school can ask for them only when the report shows needs beyond its own inclusion programme, and only with your agreement, renewed at least once a year. You get a statement each term of how the fees are used.', ar: 'عن الرسوم الإضافية: لا تطلبها المدرسة إلا إذا أظهر التقرير احتياجات تتجاوز برنامج الدمج لديها، وبموافقتك التي تُجدَّد مرة في السنة على الأقل. ويصلك كشف كل فصل دراسي يوضح كيفية صرف الرسوم.' },
      { en: 'Ask the school\'s Head of Inclusion about therapy inside the school and about the child\'s learning plan.', ar: 'اسأل رئيس قسم الدمج في المدرسة عن العلاج داخل المدرسة وعن خطة تعلّم الطفل.' },
      { en: 'Need help, or the school and you do not agree? Email ADEK\'s family support office. They guide families and mediate with schools.', ar: 'تحتاج مساعدة أو لم تتفق مع المدرسة؟ راسل مكتب دعم الأسر في الدائرة. يقدمون الإرشاد والوساطة مع المدارس.', link: 'adekMail' },
    ],
    note: { en: 'ADEK\'s inclusion policy says extra fees paid by parents should not be more than half of the tuition fees (low-fee schools can ask for an exception). Ask ADEK if your school asks for more.', ar: 'تنص سياسة الدمج في الدائرة على ألا تتجاوز الرسوم الإضافية التي يدفعها أولياء الأمور نصف الرسوم الدراسية (ويمكن للمدارس منخفضة الرسوم طلب استثناء). اسأل الدائرة إذا طلبت مدرستك أكثر.' },
    help: [],
  },
  'Dubai': {
    who: { en: 'KHDA (Knowledge and Human Development Authority) – private schools in Dubai', ar: 'هيئة المعرفة والتنمية البشرية – المدارس الخاصة في دبي' },
    docs: [{ en: 'Medical or assessment report about the child\'s needs', ar: 'تقرير طبي أو تقييم عن احتياجات الطفل' }, { en: 'Reports from the last school or nursery', ar: 'تقارير من المدرسة أو الحضانة السابقة' }, { en: 'Sanad card, if you have it', ar: 'بطاقة سند، إن وجدت' }],
    steps: [
      { en: 'Open KHDA\'s guide for parents. It lists your rights and has checklists to use with the school.', ar: 'افتح دليل هيئة المعرفة لأولياء الأمور. يوضح حقوقك ويحتوي على قوائم تحقق لاستخدامها مع المدرسة.', link: 'khdaGuide' },
      { en: 'Choose an inclusive school. Ask to see its inclusion policy and to meet the person who leads inclusion.', ar: 'اختر مدرسة دامجة. اطلب الاطلاع على سياسة الدمج ومقابلة المسؤول عن الدمج.' },
      { en: 'The school does an entry assessment of need with your child. Share the reports you have.', ar: 'تُجري المدرسة تقييماً أولياً لاحتياجات طفلك. شارك التقارير المتوفرة لديك.' },
      { en: 'Talk with the school about what makes learning hard for your child and what support will lower those barriers.', ar: 'ناقش مع المدرسة ما يصعّب التعلّم على طفلك وما الدعم الذي سيخفف هذه العوائق.' },
      { en: 'Agree an Individual Education Plan. If extra services are needed, the school writes an Individualised Service Agreement with you. Read it before you sign.', ar: 'اتفق على خطة تعليمية فردية. إذا لزمت خدمات إضافية، تكتب المدرسة معك اتفاقية خدمات فردية. اقرأها قبل التوقيع.' },
      { en: 'Keep in touch with the school and add review meetings in Himmapod as reminders.', ar: 'ابقَ على تواصل مع المدرسة وأضف اجتماعات المراجعة في Himmapod كتذكيرات.' },
    ],
    note: { en: 'If you and the school do not agree, contact KHDA. I could not confirm the contact details, so use the ones on the KHDA website.', ar: 'إذا لم تتفق مع المدرسة، تواصل مع هيئة المعرفة. لم أتمكن من تأكيد بيانات الاتصال، فاستخدم الموجودة في موقع الهيئة.' },
    help: [],
  },
};

/* In Abu Dhabi the public-transport benefit is the Hafilat bus permit, not Dubai's nol card */
Object.assign(STR.en, { b_bus: 'Free bus travel (Hafilat)', b_bus_d: 'Free unlimited bus trips with a People of Determination permit on a Hafilat card (Abu Dhabi).' });
Object.assign(STR.ar, { b_bus: 'تنقل مجاني بالحافلات (حافلات)', b_bus_d: 'رحلات غير محدودة بالحافلات مجاناً بتصريح أصحاب الهمم على بطاقة حافلات (أبوظبي).' });
const _benTitle = Benefits.title, _benDesc = Benefits.desc;
Benefits.title = function (b) { return b.key === 'nol' && State.get().person.emirate === 'Abu Dhabi' ? t('b_bus') : _benTitle.call(this, b); };
Benefits.desc = function (b) { return b.key === 'nol' && State.get().person.emirate === 'Abu Dhabi' ? t('b_bus_d') : _benDesc.call(this, b); };
