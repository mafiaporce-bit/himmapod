/* Himmapod — Family Support (optional toolkit for parents and carers of children with autism, ADHD or other
   support needs). Picture routines with a one-step-at-a-time Child View, a library of home activities, neutral
   observation notes and mood check-ins, sensory preferences and functional goals, and a printable appointment report.

   PRIVACY: every Family Support record lives only on this device, in its own IndexedDB database
   ("himmapod-family-support"). It is NOT part of Himmapod's main state, so it is never in family sharing, the backup
   file, the AI agent's context, the shared map, URLs or logs. Nothing here makes a network request.
   Browser data can be cleared by the phone or browser, and it is not backed up automatically.

   Approved and on by default (2026-12-13). It can be hidden on a phone with ?fs=0 (localStorage "himma.fs" = "off"); ?fs=1 shows it again.

   TRANSLATIONS: FS_STR has one block per language ("en", "ar"). To add Filipino later, add a "fil" block with the
   same keys (and "fil" entries in FS_TEMPLATES / FS_ACTS); anything missing falls back to English. */

const FS_STR = {
  en: {
    openFs: 'Open Family Support', title: 'Family Support', entrySub: 'Routines, activities and notes for your child. Saved only on this phone.',
    privacy: 'Family Support is saved only on this phone, in this app. It is not shared with family members, not sent to the AI, and not in Himmapod\'s backup file. If the phone\'s browser data is cleared, it is deleted, and it is not backed up automatically.',
    noStore: 'This browser cannot save Family Support (private mode?). Anything you add now is lost when you close the app.',
    saveFail: 'Could not save on this phone.', delFail: 'Could not delete. Nothing was removed. Please try again.',
    back: 'Back', close: 'Close', save: 'Save', cancel: 'Cancel', edit: 'Edit', del: 'Delete', add: 'Add', done: 'Done', start: 'Start', optional: 'optional',
    forChild: 'For: {name}', switchChild: 'Switch child', child: 'Child {n}', noChild: 'No child added yet',
    // dashboard
    todayRoutine: 'Today\'s routine', noRoutine: 'No routine yet.', stepsDone: '{done} of {all} steps done today', notStarted: 'Not started today',
    childView: 'Child View', editRoutine: 'Edit routine', allRoutines: 'All routines',
    qNote: 'Add a note', qAct: 'Find an activity', qReport: 'Create a report',
    tRoutines: 'Picture routines', tActs: 'Activities', tNotes: 'Notes and mood', tSensory: 'Sensory and goals', tProfiles: 'Children',
    tRoutinesSub: 'Step by step, with pictures', tActsSub: '12 simple activities at home', tNotesSub: 'What happened, what helped', tSensorySub: 'Likes, avoids, what helps, goals', tProfilesSub: 'Add, switch or delete',
    // profiles
    profiles: 'Children', addChild: 'Add a child', nickname: 'Nickname', nicknameHelp: 'Optional. A nickname is enough: no full name, diagnosis, birth date or photo is needed.',
    ageBand: 'Age group', age_u3: 'Under 3', 'age_3-5': '3 to 5', 'age_6-8': '6 to 8', 'age_9-12': '9 to 12', 'age_13-17': '13 to 17', age_na: 'Prefer not to say',
    starsL: 'Stars for trying', starsSub: 'A star for each step the child tries. Never taken away, and breaks are always fine.',
    active: 'Selected', switchTo: 'Switch to {name}', switched: 'Now showing {name}',
    delChild: 'Delete this child', delChildQ: 'Delete {name}?', delChildBody: 'This deletes {name}\'s routines, notes, mood check-ins, sensory notes, goals and activity log from this phone. It cannot be undone.', deleted: '{name} and all their records were deleted.',
    delAll: 'Delete all Family Support data', delAllQ: 'Delete all Family Support data?', delAllBody: 'This deletes every child and every record in Family Support from this phone. The rest of Himmapod is not changed. It cannot be undone.', delAllDone: 'All Family Support data was deleted.',
    // routines
    routines: 'Picture routines', newRoutine: 'New routine', routineName: 'Routine name', steps: 'Steps', step: 'Step', stepName: 'Step name', icon: 'Picture', timer: 'Timer (minutes)', timerHelp: 'Optional. Leave empty for no timer.',
    addStep: 'Add a step', up: 'Move up', down: 'Move down', removeStep: 'Remove step', delRoutine: 'Delete this routine', delRoutineQ: 'Delete the routine "{name}"?', needName: 'Give it a name first.', needStep: 'Add at least one step.',
    usedToday: 'Used today', minShort: '{n} min',
    // child view
    now: 'Now', next: 'Next', lastStep: 'Last step', stepOf: 'Step {n} of {all}',
    cvDone: 'Done', cvSkip: 'Skip', cvBreak: 'Break', cvBackStep: 'Go back one step', cvExit: 'Exit Child View',
    breakTitle: 'Break time', breakBody: 'Take your time. Come back when you are ready.', ready: 'I\'m ready',
    finishTitle: 'All done for now!', finishStars: 'You tried {n} steps. ⭐', finishBody: 'Well done for trying.',
    timerStart: 'Start timer', timerPause: 'Pause', timerReset: 'Reset', timeUp: 'Time is up',
    // activities
    acts: 'Activities', actIntro: 'Simple things to do together at home. Stop or skip any activity at any time.', allCats: 'All',
    cat_move: 'Movement', cat_hands: 'Hand skills', cat_sense: 'Sensory', cat_daily: 'Daily living', cat_focus: 'Focus', cat_together: 'Playing together',
    materials: 'You need', howTo: 'How to do it', supervision: 'Stay close', simpler: 'Simpler version', about: 'About {n} minutes',
    tried: 'We tried it', triedNote: 'A short note (optional)', triedSaved: 'Saved to the activity log.', skipAct: 'Skip this one', skipOk: 'Skipping is always fine.',
    actLog: 'Activity log', noActLog: 'Nothing logged yet.',
    // notes
    notes: 'Notes and mood', addNote: 'Add a note', addMood: 'Mood check-in', from: 'From', to: 'To', filter: 'Show', noNotes: 'No notes in these dates.',
    date: 'Date', time: 'Time', qBefore: 'What happened before?', qNoticed: 'What did you notice?', qAfter: 'What happened afterward?', qHelped: 'What helped?',
    noteHelp: 'Write what you saw and heard, in your own words. Fill in only what you know.', needOne: 'Write at least one answer.',
    observation: 'Note', moodCheck: 'Mood', mood: 'How does your child seem?', moodNote: 'Anything to add (optional)', delNoteQ: 'Delete this note?', delMoodQ: 'Delete this mood check-in?',
    m_calm: 'Calm', m_happy: 'Happy', m_excited: 'Excited', m_tired: 'Tired', m_worried: 'Worried', m_upset: 'Upset', m_unsure: 'Not sure',
    // sensory and goals
    sensory: 'Sensory preferences', sensIntro: 'Write what your child likes, avoids or has not tried yet. One item per line.',
    s_sound: 'Sound', s_light: 'Light', s_touch: 'Touch', s_move: 'Movement', s_tastesmell: 'Taste and smell', s_places: 'Places and crowds',
    likes: 'Likes', avoids: 'Avoids', notTried: 'Not tried yet', helps: 'What helps', helpsPh: 'e.g. A quiet corner after school, headphones at the mall, a 5-minute warning before leaving.',
    goals: 'Goals', goalsIntro: 'Small everyday goals you are working on. Add notes over time, in your own words.', addGoal: 'Add a goal', goalTitle: 'Goal', goalPh: 'e.g. Asks for a break', progressNote: 'Add a progress note', progressPh: 'e.g. Pointed to the break card twice today.', noGoals: 'No goals yet.', delGoalQ: 'Delete the goal "{name}" and its notes?', saved: 'Saved.',
    goalEx1: 'Asks for a break', goalEx2: 'Gets shoes on with help', goalEx3: 'Waits for a turn in a game',
    // report
    report: 'Appointment report', reportIntro: 'Choose the dates and what to include. Look at the preview, then save it as a PDF or print it. Nothing is sent from the app.',
    include: 'Include', r_routines: 'Routines', r_notes: 'Notes', r_moods: 'Mood check-ins', r_sensory: 'Sensory preferences', r_goals: 'Goals and progress', r_acts: 'Activities tried', r_questions: 'Questions for the appointment',
    incName: 'Show the nickname', incAge: 'Show the age group', idHelp: 'Off by default so the report does not identify your child. Check your own notes for names before sharing.',
    questionsPh: 'e.g. How can we make mornings calmer? Is there a quieter time for appointments?',
    preview: 'Preview', savePdf: 'Save as PDF or print', pdfHelp: 'In the print screen, choose "Save as PDF".', repStale: 'Something changed after the preview. Tap Preview again before you print.',
    rTitle: 'Notes from home for an appointment', rDisclaimer: 'These are a caregiver\'s observations at home. They are not a clinical assessment or a diagnosis.',
    rPeriod: 'Dates: {from} to {to}', rMade: 'Made on {date} with Himmapod Family Support.', rChild: 'Child: {name}', rAge: 'Age group: {age}',
    rRoutineLine: 'Used {n} times · steps done {d} · skipped {s} · breaks {b}', rStepLine: '{step}: done {d}, skipped {s}', rNone: 'Nothing recorded in these dates.', rEmpty: 'Choose at least one part to include.',
    rLikes: 'Likes', rAvoids: 'Avoids', rNotTried: 'Not tried yet',
  },
  ar: {
    openFs: 'افتح دعم الأسرة', title: 'دعم الأسرة', entrySub: 'روتين وأنشطة وملاحظات لطفلك. تُحفظ على هذا الهاتف فقط.',
    privacy: 'يُحفظ دعم الأسرة على هذا الهاتف فقط، داخل هذا التطبيق. لا يُشارك مع أفراد العائلة، ولا يُرسل إلى المساعد الذكي، وليس ضمن ملف النسخ الاحتياطي لهمّة. إذا مُسحت بيانات المتصفح على الهاتف فسيُحذف، ولا يُنسخ احتياطياً تلقائياً.',
    noStore: 'لا يستطيع هذا المتصفح حفظ دعم الأسرة (وضع التصفح الخاص؟). ما تضيفه الآن سيضيع عند إغلاق التطبيق.',
    saveFail: 'تعذّر الحفظ على هذا الهاتف.', delFail: 'تعذّر الحذف. لم يُحذف شيء. حاول مرة أخرى.',
    back: 'رجوع', close: 'إغلاق', save: 'حفظ', cancel: 'إلغاء', edit: 'تعديل', del: 'حذف', add: 'إضافة', done: 'تم', start: 'ابدأ', optional: 'اختياري',
    forChild: 'لـ: {name}', switchChild: 'تبديل الطفل', child: 'الطفل {n}', noChild: 'لم تتم إضافة طفل بعد',
    todayRoutine: 'روتين اليوم', noRoutine: 'لا يوجد روتين بعد.', stepsDone: 'تمت {done} من {all} خطوات اليوم', notStarted: 'لم يبدأ اليوم',
    childView: 'عرض الطفل', editRoutine: 'تعديل الروتين', allRoutines: 'كل الروتينات',
    qNote: 'أضف ملاحظة', qAct: 'ابحث عن نشاط', qReport: 'أنشئ تقريراً',
    tRoutines: 'روتين بالصور', tActs: 'الأنشطة', tNotes: 'الملاحظات والمزاج', tSensory: 'الحواس والأهداف', tProfiles: 'الأطفال',
    tRoutinesSub: 'خطوة بخطوة، بالصور', tActsSub: '12 نشاطاً بسيطاً في البيت', tNotesSub: 'ماذا حدث، وما الذي ساعد', tSensorySub: 'يحب، يتجنب، ما يساعد، الأهداف', tProfilesSub: 'إضافة أو تبديل أو حذف',
    profiles: 'الأطفال', addChild: 'أضف طفلاً', nickname: 'اسم التدليل', nicknameHelp: 'اختياري. يكفي اسم تدليل: لا حاجة للاسم الكامل أو التشخيص أو تاريخ الميلاد أو الصورة.',
    ageBand: 'الفئة العمرية', age_u3: 'أقل من 3', 'age_3-5': 'من 3 إلى 5', 'age_6-8': 'من 6 إلى 8', 'age_9-12': 'من 9 إلى 12', 'age_13-17': 'من 13 إلى 17', age_na: 'أفضّل عدم الذكر',
    starsL: 'نجوم للمحاولة', starsSub: 'نجمة لكل خطوة يحاولها الطفل. لا تُسحب أبداً، والاستراحة مقبولة دائماً.',
    active: 'المحدد', switchTo: 'التبديل إلى {name}', switched: 'يُعرض الآن {name}',
    delChild: 'احذف هذا الطفل', delChildQ: 'حذف {name}؟', delChildBody: 'سيؤدي هذا إلى حذف روتين {name} وملاحظاته ومتابعات المزاج والملاحظات الحسية والأهداف وسجل الأنشطة من هذا الهاتف. لا يمكن التراجع.', deleted: 'تم حذف {name} وكل سجلاته.',
    delAll: 'احذف كل بيانات دعم الأسرة', delAllQ: 'حذف كل بيانات دعم الأسرة؟', delAllBody: 'سيؤدي هذا إلى حذف كل الأطفال وكل السجلات في دعم الأسرة من هذا الهاتف. لن يتغير باقي همّة. لا يمكن التراجع.', delAllDone: 'تم حذف كل بيانات دعم الأسرة.',
    routines: 'روتين بالصور', newRoutine: 'روتين جديد', routineName: 'اسم الروتين', steps: 'الخطوات', step: 'خطوة', stepName: 'اسم الخطوة', icon: 'الصورة', timer: 'مؤقت (دقائق)', timerHelp: 'اختياري. اتركه فارغاً بلا مؤقت.',
    addStep: 'أضف خطوة', up: 'إلى الأعلى', down: 'إلى الأسفل', removeStep: 'احذف الخطوة', delRoutine: 'احذف هذا الروتين', delRoutineQ: 'حذف الروتين "{name}"؟', needName: 'أعطه اسماً أولاً.', needStep: 'أضف خطوة واحدة على الأقل.',
    usedToday: 'استُخدم اليوم', minShort: '{n} د',
    now: 'الآن', next: 'التالي', lastStep: 'آخر خطوة', stepOf: 'الخطوة {n} من {all}',
    cvDone: 'تم', cvSkip: 'تخطَّ', cvBreak: 'استراحة', cvBackStep: 'ارجع خطوة', cvExit: 'الخروج من عرض الطفل',
    breakTitle: 'وقت الاستراحة', breakBody: 'خذ وقتك. عُد عندما تكون جاهزاً.', ready: 'أنا جاهز',
    finishTitle: 'انتهينا الآن!', finishStars: 'حاولت {n} خطوات. ⭐', finishBody: 'أحسنت على المحاولة.',
    timerStart: 'ابدأ المؤقت', timerPause: 'إيقاف مؤقت', timerReset: 'إعادة', timeUp: 'انتهى الوقت',
    acts: 'الأنشطة', actIntro: 'أشياء بسيطة نفعلها معاً في البيت. أوقف أي نشاط أو تخطَّه في أي وقت.', allCats: 'الكل',
    cat_move: 'الحركة', cat_hands: 'مهارات اليد', cat_sense: 'الحواس', cat_daily: 'الحياة اليومية', cat_focus: 'التركيز', cat_together: 'اللعب معاً',
    materials: 'تحتاج', howTo: 'طريقة النشاط', supervision: 'ابقَ قريباً', simpler: 'نسخة أسهل', about: 'حوالي {n} دقائق',
    tried: 'جربناه', triedNote: 'ملاحظة قصيرة (اختياري)', triedSaved: 'تم الحفظ في سجل الأنشطة.', skipAct: 'تخطَّ هذا النشاط', skipOk: 'التخطي مقبول دائماً.',
    actLog: 'سجل الأنشطة', noActLog: 'لا شيء مسجل بعد.',
    notes: 'الملاحظات والمزاج', addNote: 'أضف ملاحظة', addMood: 'متابعة المزاج', from: 'من', to: 'إلى', filter: 'اعرض', noNotes: 'لا ملاحظات في هذه التواريخ.',
    date: 'التاريخ', time: 'الوقت', qBefore: 'ماذا حدث قبل ذلك؟', qNoticed: 'ماذا لاحظت؟', qAfter: 'ماذا حدث بعد ذلك؟', qHelped: 'ما الذي ساعد؟',
    noteHelp: 'اكتب ما رأيته وسمعته بكلماتك. املأ ما تعرفه فقط.', needOne: 'اكتب إجابة واحدة على الأقل.',
    observation: 'ملاحظة', moodCheck: 'المزاج', mood: 'كيف يبدو طفلك؟', moodNote: 'أي شيء تضيفه (اختياري)', delNoteQ: 'حذف هذه الملاحظة؟', delMoodQ: 'حذف متابعة المزاج هذه؟',
    m_calm: 'هادئ', m_happy: 'سعيد', m_excited: 'متحمس', m_tired: 'متعب', m_worried: 'قلق', m_upset: 'منزعج', m_unsure: 'غير متأكد',
    sensory: 'التفضيلات الحسية', sensIntro: 'اكتب ما يحبه طفلك أو يتجنبه أو لم يجربه بعد. عنصر واحد في كل سطر.',
    s_sound: 'الصوت', s_light: 'الضوء', s_touch: 'اللمس', s_move: 'الحركة', s_tastesmell: 'التذوق والشم', s_places: 'الأماكن والزحام',
    likes: 'يحب', avoids: 'يتجنب', notTried: 'لم يجربه بعد', helps: 'ما الذي يساعد', helpsPh: 'مثال: ركن هادئ بعد المدرسة، سماعات في المول، تنبيه قبل المغادرة بخمس دقائق.',
    goals: 'الأهداف', goalsIntro: 'أهداف يومية صغيرة تعملون عليها. أضف ملاحظات مع الوقت بكلماتك.', addGoal: 'أضف هدفاً', goalTitle: 'الهدف', goalPh: 'مثال: يطلب استراحة', progressNote: 'أضف ملاحظة تقدم', progressPh: 'مثال: أشار إلى بطاقة الاستراحة مرتين اليوم.', noGoals: 'لا أهداف بعد.', delGoalQ: 'حذف الهدف "{name}" وملاحظاته؟', saved: 'تم الحفظ.',
    goalEx1: 'يطلب استراحة', goalEx2: 'يلبس حذاءه بمساعدة', goalEx3: 'ينتظر دوره في اللعبة',
    report: 'تقرير الموعد', reportIntro: 'اختر التواريخ وما تريد تضمينه. راجع المعاينة، ثم احفظه PDF أو اطبعه. لا يُرسل شيء من التطبيق.',
    include: 'تضمين', r_routines: 'الروتين', r_notes: 'الملاحظات', r_moods: 'متابعات المزاج', r_sensory: 'التفضيلات الحسية', r_goals: 'الأهداف والتقدم', r_acts: 'الأنشطة التي جربناها', r_questions: 'أسئلة للموعد',
    incName: 'أظهر اسم التدليل', incAge: 'أظهر الفئة العمرية', idHelp: 'متوقف افتراضياً حتى لا يعرّف التقرير بطفلك. تحقق من ملاحظاتك من الأسماء قبل المشاركة.',
    questionsPh: 'مثال: كيف نجعل الصباح أهدأ؟ هل يوجد وقت أهدأ للمواعيد؟',
    preview: 'معاينة', savePdf: 'احفظ PDF أو اطبع', pdfHelp: 'في شاشة الطباعة اختر "حفظ بتنسيق PDF".', repStale: 'تغيّر شيء بعد المعاينة. اضغط "معاينة" مرة أخرى قبل الطباعة.',
    rTitle: 'ملاحظات من البيت لموعد', rDisclaimer: 'هذه ملاحظات مقدّم الرعاية في البيت. ليست تقييماً سريرياً ولا تشخيصاً.',
    rPeriod: 'التواريخ: من {from} إلى {to}', rMade: 'أُعدّ في {date} باستخدام دعم الأسرة في همّة.', rChild: 'الطفل: {name}', rAge: 'الفئة العمرية: {age}',
    rRoutineLine: 'استُخدم {n} مرات · خطوات تمت {d} · تم تخطي {s} · استراحات {b}', rStepLine: '{step}: تمت {d}، تم تخطيها {s}', rNone: 'لا شيء مسجل في هذه التواريخ.', rEmpty: 'اختر جزءاً واحداً على الأقل.',
    rLikes: 'يحب', rAvoids: 'يتجنب', rNotTried: 'لم يجربه بعد',
  },
};
const fsLang = () => (FS_STR[L()] ? L() : 'en');
const ft = (k, v) => { let s = (FS_STR[fsLang()] || {})[k]; if (s == null) s = FS_STR.en[k]; if (s == null) s = k; if (v) Object.keys(v).forEach(x => { s = s.split(`{${x}}`).join(v[x]); }); return s; };
const fl = (o) => (o && (o[fsLang()] || o.en)) || '';   // a { en, ar, … } text

/* pictures for routine steps: an emoji with a plain-language label */
const FS_ICONS = [
  ['🌅', { en: 'Wake up', ar: 'الاستيقاظ' }], ['🚽', { en: 'Toilet', ar: 'الحمّام' }], ['🧼', { en: 'Wash', ar: 'الغسل' }], ['🪥', { en: 'Teeth', ar: 'الأسنان' }],
  ['👕', { en: 'Clothes', ar: 'الملابس' }], ['🍳', { en: 'Breakfast', ar: 'الفطور' }], ['🍎', { en: 'Snack', ar: 'وجبة خفيفة' }], ['🍽️', { en: 'Meal', ar: 'الوجبة' }],
  ['🥤', { en: 'Drink', ar: 'شرب' }], ['👟', { en: 'Shoes', ar: 'الحذاء' }], ['🎒', { en: 'School bag', ar: 'الحقيبة' }], ['🚌', { en: 'Bus or car', ar: 'الحافلة أو السيارة' }],
  ['🏫', { en: 'School', ar: 'المدرسة' }], ['✏️', { en: 'Homework', ar: 'الواجب' }], ['🧸', { en: 'Play', ar: 'اللعب' }], ['🛋️', { en: 'Rest', ar: 'الراحة' }],
  ['🎧', { en: 'Quiet time', ar: 'وقت هادئ' }], ['🛁', { en: 'Bath', ar: 'الاستحمام' }], ['🩳', { en: 'Pyjamas', ar: 'ملابس النوم' }], ['📖', { en: 'Story', ar: 'القصة' }],
  ['🌙', { en: 'Sleep', ar: 'النوم' }], ['🤲', { en: 'Prayer', ar: 'الصلاة' }], ['🧹', { en: 'Tidy up', ar: 'الترتيب' }], ['💊', { en: 'Medicine (adult gives)', ar: 'الدواء (يعطيه الكبير)' }],
  ['🚶', { en: 'Walk', ar: 'المشي' }], ['⭐', { en: 'Something else', ar: 'شيء آخر' }],
];
/* editable starting routines */
const FS_TEMPLATES = [
  { key: 'morning', icon: '🌅', name: { en: 'School morning', ar: 'صباح المدرسة' }, steps: [['🌅', { en: 'Wake up', ar: 'الاستيقاظ' }], ['🚽', { en: 'Toilet', ar: 'الحمّام' }], ['🪥', { en: 'Brush teeth', ar: 'تنظيف الأسنان' }], ['👕', { en: 'Get dressed', ar: 'ارتداء الملابس' }, 5], ['🍳', { en: 'Breakfast', ar: 'الفطور' }, 15], ['👟', { en: 'Shoes on', ar: 'لبس الحذاء' }], ['🎒', { en: 'Take the school bag', ar: 'أخذ الحقيبة' }]] },
  { key: 'after', icon: '🏫', name: { en: 'After school', ar: 'بعد المدرسة' }, steps: [['👟', { en: 'Shoes off', ar: 'خلع الحذاء' }], ['🧼', { en: 'Wash hands', ar: 'غسل اليدين' }], ['🍎', { en: 'Snack', ar: 'وجبة خفيفة' }], ['🛋️', { en: 'Quiet rest', ar: 'راحة هادئة' }, 15], ['✏️', { en: 'Homework', ar: 'الواجب' }, 20], ['🧸', { en: 'Play', ar: 'اللعب' }]] },
  { key: 'bed', icon: '🌙', name: { en: 'Bedtime', ar: 'وقت النوم' }, steps: [['🛁', { en: 'Bath', ar: 'الاستحمام' }], ['🩳', { en: 'Pyjamas', ar: 'ملابس النوم' }], ['🪥', { en: 'Brush teeth', ar: 'تنظيف الأسنان' }], ['📖', { en: 'Story', ar: 'القصة' }, 10], ['🌙', { en: 'Lights off', ar: 'إطفاء النور' }]] },
];
const FS_CATS = ['move', 'hands', 'sense', 'daily', 'focus', 'together'];
/* 12 original, low-risk activities to do together at home. Not therapy, not tests: any activity can be stopped or skipped. */
const FS_ACTS = [
  { id: 'cups', cat: 'hands', icon: '🥤', mins: 10,
    name: { en: 'Cup tower', ar: 'برج الأكواب' },
    mat: { en: ['6 to 10 plastic or paper cups'], ar: ['من 6 إلى 10 أكواب بلاستيك أو ورق'] },
    steps: { en: ['Put the cups on the floor or a table.', 'Show how to place one cup upside down, then another next to it.', 'Take turns adding a cup to build up.', 'Knock the tower down together if your child likes that, and build again.'], ar: ['ضع الأكواب على الأرض أو الطاولة.', 'أرِ طفلك كيف يضع كوباً مقلوباً ثم آخر بجانبه.', 'تناوبا على إضافة كوب لبناء البرج.', 'أسقطا البرج معاً إذا كان طفلك يحب ذلك، ثم ابنيا من جديد.'] },
    simpler: { en: 'Stack just 2 or 3 cups, one on top of another.', ar: 'كدّسا كوبين أو ثلاثة فقط فوق بعضها.' } },
  { id: 'dates', cat: 'hands', icon: '🫘', mins: 10,
    name: { en: 'Counting dates into a bowl', ar: 'عدّ التمر في وعاء' },
    mat: { en: ['A small plate of dates (or large wooden blocks)', 'A bowl'], ar: ['طبق صغير من التمر (أو مكعبات خشبية كبيرة)', 'وعاء'] },
    steps: { en: ['Sit together at the table.', 'Pick up one date at a time and drop it into the bowl.', 'Count out loud together, or just say "one more".', 'Tip them back out and do it again if your child wants.'], ar: ['اجلسا معاً إلى الطاولة.', 'التقطا تمرة واحدة في كل مرة وضعاها في الوعاء.', 'عُدّا معاً بصوت عالٍ، أو قولا فقط "واحدة أخرى".', 'أفرغا الوعاء وأعيدا النشاط إذا رغب طفلك.'] },
    sup: { en: 'Small food can be a choking risk. Stay close, and use large blocks instead for young children or anyone who puts things in their mouth. Remove the stones from dates.', ar: 'قد يسبب الطعام الصغير خطر الاختناق. ابقَ قريباً، واستخدم مكعبات كبيرة بدلاً منه للأطفال الصغار أو لمن يضع الأشياء في فمه. أزل نوى التمر.' },
    simpler: { en: 'Drop big blocks into a box, without counting.', ar: 'ضعا مكعبات كبيرة في صندوق، دون عدّ.' } },
  { id: 'texture', cat: 'sense', icon: '🧺', mins: 10,
    name: { en: 'Texture treasure basket', ar: 'سلة الملامس' },
    mat: { en: ['A basket or box', 'Safe things from home with different feels: a soft scarf, a sponge, a wooden spoon, a smooth stone, a towel'], ar: ['سلة أو صندوق', 'أشياء آمنة من البيت بملامس مختلفة: وشاح ناعم، إسفنجة، ملعقة خشبية، حجر أملس، منشفة'] },
    steps: { en: ['Put the things in the basket.', 'Let your child look and choose what to take out.', 'Name how things feel: soft, rough, smooth, cold.', 'If your child does not want to touch something, that is fine. Put it away.'], ar: ['ضع الأشياء في السلة.', 'دع طفلك ينظر ويختار ما يخرجه.', 'سمِّ الإحساس: ناعم، خشن، أملس، بارد.', 'إذا لم يرغب طفلك في لمس شيء، فلا بأس. أبعده.'] },
    sup: { en: 'Choose things that are too big to swallow and have no sharp edges.', ar: 'اختر أشياء أكبر من أن تُبلع وبلا حواف حادة.' },
    simpler: { en: 'Offer just two things: one soft and one hard.', ar: 'قدّم شيئين فقط: واحد ناعم وواحد صلب.' } },
  { id: 'pour', cat: 'sense', icon: '💧', mins: 10,
    name: { en: 'Pouring station', ar: 'محطة السكب' },
    mat: { en: ['Two plastic cups or small jugs', 'A tray or towel', 'Some water'], ar: ['كوبان بلاستيكيان أو إبريقان صغيران', 'صينية أو منشفة', 'قليل من الماء'] },
    steps: { en: ['Put the cups on the tray. Fill one cup a little.', 'Show how to pour slowly into the other cup.', 'Let your child pour back and forth.', 'Spills are fine: wipe them up together.'], ar: ['ضع الكوبين على الصينية. املأ أحدهما قليلاً.', 'أرِه كيف يسكب ببطء في الكوب الآخر.', 'دع طفلك يسكب ذهاباً وإياباً.', 'الانسكاب لا بأس به: امسحاه معاً.'] },
    sup: { en: 'Always stay with a child near water, even a small amount.', ar: 'ابقَ دائماً مع الطفل قرب الماء، حتى لو كان قليلاً.' },
    simpler: { en: 'Pour dry rice or pasta instead of water, with a bigger cup.', ar: 'اسكبا الأرز أو المعكرونة الجافة بدلاً من الماء، بكوب أكبر.' } },
  { id: 'camel', cat: 'move', icon: '🐪', mins: 5,
    name: { en: 'Camel walk and freeze', ar: 'مشية الجمل والتوقف' },
    mat: { en: ['Some space', 'Music (optional)'], ar: ['مساحة', 'موسيقى (اختياري)'] },
    steps: { en: ['Walk slowly with long steps like a camel.', 'Try other walks: tiptoe like a cat, stomp like an elephant.', 'When the music stops (or you say "freeze"), stand still.', 'Start again when your child is ready.'], ar: ['امشيا ببطء بخطوات طويلة مثل الجمل.', 'جرّبا مشيات أخرى: على رؤوس الأصابع مثل القطة، أو بخطوات قوية مثل الفيل.', 'عندما تتوقف الموسيقى (أو تقول "قف")، قفا بلا حركة.', 'ابدآ من جديد عندما يكون طفلك جاهزاً.'] },
    sup: { en: 'Clear the floor of things to trip on.', ar: 'أزل من الأرض ما قد يسبب التعثر.' },
    simpler: { en: 'Just walk together and stop when you clap.', ar: 'امشيا معاً فقط وتوقفا عندما تصفق.' } },
  { id: 'scarf', cat: 'move', icon: '🧣', mins: 5,
    name: { en: 'Scarf catch', ar: 'التقاط الوشاح' },
    mat: { en: ['A light scarf or thin cloth'], ar: ['وشاح خفيف أو قطعة قماش رقيقة'] },
    steps: { en: ['Throw the scarf up. It falls slowly.', 'Try to catch it before it lands.', 'Take turns throwing and catching.', 'Try catching with the other hand.'], ar: ['ارمِ الوشاح للأعلى. سيسقط ببطء.', 'حاولا التقاطه قبل أن يلمس الأرض.', 'تناوبا على الرمي والالتقاط.', 'جرّبا الالتقاط باليد الأخرى.'] },
    simpler: { en: 'Drop the scarf from above your child\'s hands so it lands in them.', ar: 'أسقط الوشاح من فوق يدي طفلك ليقع فيهما.' } },
  { id: 'socks', cat: 'daily', icon: '🧦', mins: 10,
    name: { en: 'Sock sorting', ar: 'ترتيب الجوارب' },
    mat: { en: ['Clean socks from the laundry'], ar: ['جوارب نظيفة من الغسيل'] },
    steps: { en: ['Put the socks in a pile.', 'Find two that match and put them together.', 'Your child can match by colour or by pattern.', 'Fold or roll each pair and put it in a basket.'], ar: ['ضع الجوارب في كومة.', 'ابحثا عن جوربين متشابهين وضعاهما معاً.', 'يمكن لطفلك المطابقة حسب اللون أو النقش.', 'اطويا كل زوج أو لفّاه وضعاه في سلة.'] },
    simpler: { en: 'Use 3 pairs with very different colours.', ar: 'استخدما 3 أزواج بألوان مختلفة جداً.' } },
  { id: 'bag', cat: 'daily', icon: '🎒', mins: 10,
    name: { en: 'Pack the school bag', ar: 'تجهيز الحقيبة المدرسية' },
    mat: { en: ['School bag', 'Water bottle, lunch box, books'], ar: ['الحقيبة المدرسية', 'قارورة الماء، صندوق الغداء، الكتب'] },
    steps: { en: ['The evening before, put everything for tomorrow on the table.', 'Name each thing and let your child put it in the bag.', 'Check together: is anything left on the table?', 'Put the bag by the door.'], ar: ['في المساء السابق، ضع كل ما يلزم للغد على الطاولة.', 'سمِّ كل شيء ودع طفلك يضعه في الحقيبة.', 'تحققا معاً: هل بقي شيء على الطاولة؟', 'ضعا الحقيبة عند الباب.'] },
    simpler: { en: 'Your child puts in just one thing, like the water bottle.', ar: 'يضع طفلك شيئاً واحداً فقط، مثل قارورة الماء.' } },
  { id: 'bubbles', cat: 'focus', icon: '🫧', mins: 5,
    name: { en: 'Slow bubbles', ar: 'فقاعات ببطء' },
    mat: { en: ['Bubble mix and a wand (or pretend candles)'], ar: ['سائل فقاعات وعصا (أو شموع وهمية)'] },
    steps: { en: ['Blow slowly to make one big bubble.', 'Watch where it floats.', 'Try a fast blow: lots of small bubbles!', 'Or hold up fingers as "candles" and blow them out one by one.'], ar: ['انفخ ببطء لصنع فقاعة كبيرة.', 'راقبا إلى أين تطير.', 'جرّبا نفخة سريعة: فقاعات صغيرة كثيرة!', 'أو ارفع أصابعك كأنها "شموع" وأطفئاها واحدة تلو الأخرى.'] },
    sup: { en: 'Bubble mix is not for drinking. Do this sitting down if your child gets dizzy.', ar: 'سائل الفقاعات ليس للشرب. افعلاه جالسين إذا شعر طفلك بالدوار.' },
    simpler: { en: 'You blow the bubbles; your child watches or pops them.', ar: 'أنت تنفخ الفقاعات، وطفلك يراقبها أو يفقعها.' } },
  { id: 'colour', cat: 'focus', icon: '🔍', mins: 10,
    name: { en: 'Colour hunt', ar: 'البحث عن الألوان' },
    mat: { en: ['Nothing, or a small basket'], ar: ['لا شيء، أو سلة صغيرة'] },
    steps: { en: ['Choose a colour together, for example blue.', 'Look around the room for blue things.', 'Point to them, or put small safe ones in the basket.', 'Choose a new colour.'], ar: ['اختارا لوناً معاً، مثلاً الأزرق.', 'ابحثا في الغرفة عن أشياء زرقاء.', 'أشيرا إليها، أو ضعا الصغيرة الآمنة في السلة.', 'اختارا لوناً جديداً.'] },
    simpler: { en: 'Hold up a blue cup and find one more thing like it.', ar: 'ارفع كوباً أزرق وابحثا عن شيء واحد آخر مثله.' } },
  { id: 'draw', cat: 'together', icon: '🖍️', mins: 10,
    name: { en: 'Taking turns drawing', ar: 'الرسم بالتناوب' },
    mat: { en: ['Paper', 'Crayons or pens'], ar: ['ورق', 'ألوان شمعية أو أقلام'] },
    steps: { en: ['You draw one line or shape.', 'Your child adds something.', 'Keep taking turns: it can become a house, a car, a camel, or nothing at all.', 'Give the drawing a name together.'], ar: ['ارسم خطاً أو شكلاً واحداً.', 'يضيف طفلك شيئاً.', 'استمرا بالتناوب: قد يصبح بيتاً أو سيارة أو جملاً أو لا شيء أبداً.', 'أعطيا الرسمة اسماً معاً.'] },
    simpler: { en: 'Draw circles together, or colour inside a shape you draw.', ar: 'ارسما دوائر معاً، أو لوّنا داخل شكل ترسمه.' } },
  { id: 'road', cat: 'together', icon: '🚗', mins: 15,
    name: { en: 'Build a road', ar: 'بناء طريق' },
    mat: { en: ['Blocks, books or boxes', 'A toy car'], ar: ['مكعبات أو كتب أو صناديق', 'سيارة لعبة'] },
    steps: { en: ['Lay blocks or books in a line to make a road.', 'Add a bridge or a roundabout together.', 'Take turns driving the car along the road.', 'Ask: where is the car going? The mall? The beach?'], ar: ['صفّا المكعبات أو الكتب في خط لصنع طريق.', 'أضيفا جسراً أو دواراً معاً.', 'تناوبا على قيادة السيارة على الطريق.', 'اسأل: إلى أين تذهب السيارة؟ إلى المول؟ إلى الشاطئ؟'] },
    simpler: { en: 'Push the car to each other across the floor.', ar: 'ادفعا السيارة لبعضكما على الأرض.' } },
];
const FS_SVG = { x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>', back: '<svg class="fsflip" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>' };
const FS_SENSES = [['sound', '🔊'], ['light', '💡'], ['touch', '✋'], ['move', '🤸'], ['tastesmell', '👃'], ['places', '🏬']];
const FS_MOODS = [['calm', '😌'], ['happy', '🙂'], ['excited', '🤩'], ['tired', '😴'], ['worried', '😟'], ['upset', '😣'], ['unsure', '🤔']];
const FS_AGES = ['u3', '3-5', '6-8', '9-12', '13-17', 'na'];

/* ---------- storage: its own IndexedDB database, nothing in Himmapod's main state ---------- */
const FSDB = {
  NAME: 'himmapod-family-support', db: null, mem: false, err: '',
  open() {
    if (this.db || this.mem) return Promise.resolve();
    return new Promise((res) => {
      let req; try { req = indexedDB.open(this.NAME, 1); } catch (e) { this.mem = true; return res(); }
      req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains('profiles')) db.createObjectStore('profiles', { keyPath: 'id' }); if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta'); };
      req.onsuccess = () => { this.db = req.result; res(); };
      req.onerror = () => { this.mem = true; this.err = (req.error && req.error.name) || 'Error'; res(); };
      req.onblocked = () => { this.mem = true; this.err = 'Blocked'; res(); };
    });
  },
  tx(store, mode, fn) {
    if (!this.db) return Promise.resolve(null);
    return new Promise((res, rej) => { try { const tx = this.db.transaction(store, mode); const st = tx.objectStore(store); const r = fn(st); tx.oncomplete = () => res(r && 'result' in r ? r.result : null); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); } catch (e) { rej(e); } });
  },
  all() { return this.tx('profiles', 'readonly', st => st.getAll()).then(r => r || []); },
  put(p) { return this.tx('profiles', 'readwrite', st => st.put(JSON.parse(JSON.stringify(p)))); },
  del(id) { return this.tx('profiles', 'readwrite', st => st.delete(id)); },
  getMeta(k) { return this.tx('meta', 'readonly', st => st.get(k)); },
  setMeta(k, v) { return this.tx('meta', 'readwrite', st => st.put(v, k)); },
  /** everything in one step: all of it is gone, or (rejected) nothing is. Resolves when the phone has finished deleting. */
  wipe() {
    // no database: fine when this browser never lets the app keep one; any other error may hide saved records, so it is not called deleted
    if (!this.db) return this.err && !['InvalidStateError', 'SecurityError'].includes(this.err) ? Promise.reject(new Error(this.err)) : Promise.resolve();
    return new Promise((res, rej) => { try { const tx = this.db.transaction(['profiles', 'meta'], 'readwrite'); tx.objectStore('profiles').clear(); tx.objectStore('meta').clear(); tx.oncomplete = () => res(); tx.onerror = tx.onabort = () => rej(tx.error); } catch (e) { rej(e); } });
  },
  /** is any child saved? Only looks: a database that is not there yet is not made. Never throws; false when it cannot be read. */
  hasAny() {
    const count = (db) => new Promise((res) => { try { const q = db.transaction('profiles', 'readonly').objectStore('profiles').count(); q.onsuccess = () => res(q.result > 0); q.onerror = () => res(false); } catch (e) { res(false); } });
    if (this.db) return count(this.db);
    return new Promise((res) => {
      let req; try { req = indexedDB.open(this.NAME); } catch (e) { return res(false); }
      req.onupgradeneeded = () => { try { req.transaction.abort(); } catch (e) { } };   // not there: leave it that way
      req.onsuccess = () => { const db = req.result; count(db).then(v => { db.close(); res(v); }); };
      req.onerror = (e) => { e.preventDefault(); res(false); }; req.onblocked = () => res(false);
    });
  },
};

const FS = {
  el: null, view: 'home', arg: null, profiles: [], pid: null, loaded: false, cat: '', from: '', to: '', rep: null, cv: null, timer: null,
  enabled() { try { return localStorage.getItem('himma.fs') !== 'off'; } catch (e) { return true; } },
  isOpen() { return !!(this.el && this.el.classList.contains('show')); },
  cur() { return this.profiles.find(p => p.id === this.pid) || null; },
  /** a child without a nickname keeps the number it was given ("Child 2" stays Child 2 after Child 1 is deleted) */
  label(p, i) { return (p && p.nick) || ft('child', { n: (p && p.num) || (i != null ? i : this.profiles.indexOf(p)) + 1 }); },
  load() { return this.loading || (this.loading = this.loadNow()); },   // one load, even when Today and Family Support ask together
  async loadNow() {
    await FSDB.open();
    try { this.profiles = (await FSDB.all()).sort((a, b) => String(a.created).localeCompare(String(b.created))); this.pid = await FSDB.getMeta('active'); } catch (e) { this.profiles = []; }
    if (!this.cur()) this.pid = this.profiles[0] ? this.profiles[0].id : null;
    this.loaded = true;
  },
  async save(p) { p = p || this.cur(); if (!p || !this.profiles.includes(p)) return; try { await FSDB.put(p); } catch (e) { UI.toast(ft('saveFail')); } },
  /** the only way to change the child: drafts typed for one child are never shown for another */
  setActive(id) { if (id !== this.pid) this.clearDrafts(); this.pid = id; FSDB.setMeta('active', id).catch(() => { }); },
  clearDrafts() {
    this.stopTimer(); this.rep = null; this.draft = null; this.cv = null; this.from = ''; this.to = ''; this.cat = ''; this.actLeft = null; this.actFor = null;
    const doc = $('#fsReport'); if (doc) doc.remove(); document.body.classList.remove('fs-print');
  },
  /** for "Delete everything": is anything saved here? Promise<boolean>, never throws */
  hasData() { return FSDB.hasAny().catch(() => false); },
  /** deletes every child, record and draft without asking. Promise<boolean>: true only when it is really gone; false = nothing saved was deleted */
  async wipeSilent() {
    await this.load(); const keep = this.profiles, pid = this.pid;
    this.clearDrafts(); this.profiles = []; this.pid = null;   // first out of memory, so nothing can save a record again meanwhile
    let ok = true; try { await FSDB.wipe(); } catch (e) { ok = false; this.profiles = keep; this.pid = pid; }
    if (this.isOpen()) { this.view = 'profiles'; this.render(); } else if (this.el) this.el.innerHTML = '';
    return ok;
  },
  newProfile(nick, age) {
    const num = this.profiles.reduce((n, x, i) => Math.max(n, x.num || i + 1), 0) + 1;
    const p = { id: uid(), num, nick: P2.str(nick, 30), age: FS_AGES.includes(age) ? age : 'na', stars: true, created: new Date().toISOString(), routines: [], runs: [], notes: [], moods: [], sensory: {}, helps: '', goals: [], acts: [] };
    FS_TEMPLATES.forEach(tp => p.routines.push(this.fromTemplate(tp)));
    return p;
  },
  fromTemplate(tp) { return { id: uid(), key: tp.key, icon: tp.icon, name: fl(tp.name), steps: tp.steps.map(([icon, name, mins], i) => ({ id: uid(), tpl: i, icon, name: fl(name), mins: mins || 0 })) }; },
  /** a starting routine the family has not renamed follows the app's language */
  rName(r) { const tp = FS_TEMPLATES.find(x => x.key === r.key); return tp && Object.values(tp.name).includes(r.name) ? fl(tp.name) : r.name; },
  sName(r, s) { const tp = FS_TEMPLATES.find(x => x.key === r.key); const e = tp && s.tpl != null ? tp.steps[s.tpl] : null; return e && Object.values(e[1]).includes(s.name) ? fl(e[1]) : s.name; },

  /* ---------- opening, views and Back ---------- */
  async open(view, arg) {
    if (!this.el) { const d = document.createElement('div'); d.id = 'fsv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', ft('title')); document.body.appendChild(d); this.el = d; }
    this.el.classList.add('show'); document.body.classList.add('fs-open');   // shown at once (Back and focus handling see it open)
    await this.load(); if (!this.isOpen()) return;
    this.go(view || (this.cur() ? 'home' : 'profiles'), arg);
  },
  close() { if (!this.el) return; this.stopTimer(); this.el.classList.remove('show'); document.body.classList.remove('fs-open', 'fs-print'); this.view = 'home'; },
  go(view, arg) {
    this.stopTimer(); if (view !== 'child') this.fromToday = false; if (view !== 'report') document.body.classList.remove('fs-print');
    if (!this.cur() && !['profiles', 'profile-new'].includes(view)) view = 'profiles';
    this.view = view; this.arg = arg; this.render(); this.el.scrollTop = 0;
    setTimeout(() => { const f = this.el.querySelector('[data-focus]') || this.el.querySelector('h1'); if (f) { if (!f.hasAttribute('tabindex') && f.tagName === 'H1') f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) { } } }, 30);
  },
  /** Back inside Family Support: up one level; closes it from the dashboard. Returns false when nothing was done. */
  back() {
    if (!this.isOpen()) return false;
    const up = { home: null, profiles: this.cur() ? 'home' : null, 'routine-edit': 'routines', child: 'home', act: 'acts', report: 'home' }[this.view];
    if (this.view === 'child') { this.endChild(); return true; }
    if (up === null || (up === undefined && this.view === 'home')) { this.close(); return true; }
    this.go(up || 'home'); return true;
  },
  head(title, opts = {}) {
    const p = this.cur(); const who = p ? ft('forChild', { name: this.label(p) }) : '';
    return `<div class="fshead"><button class="iconbtn" data-act="fs-back" aria-label="${h(this.view === 'home' ? ft('close') : ft('back'))}">${this.view === 'home' ? FS_SVG.x : FS_SVG.back}</button><h1>${h(title)}</h1>${p && !opts.noWho ? `<button class="fswho" data-act="fs-go" data-v="profiles" aria-label="${h(ft('switchChild'))}: ${h(this.label(p))}"><span>${h(who)}</span><span aria-hidden="true">▾</span></button>` : ''}</div>`;
  },
  render() {
    if (!this.isOpen()) return; const v = this.view;
    this.el.dir = document.dir || 'ltr';
    const html = v === 'profiles' ? this.profilesHTML() : v === 'routines' ? this.routinesHTML() : v === 'routine-edit' ? this.routineEditHTML() : v === 'child' ? this.childHTML()
      : v === 'acts' ? this.actsHTML() : v === 'act' ? this.actHTML() : v === 'notes' ? this.notesHTML() : v === 'sensory' ? this.sensoryHTML() : v === 'report' ? this.reportHTML() : this.homeHTML();
    this.el.classList.toggle('child', v === 'child');
    this.el.innerHTML = (FSDB.mem ? `<div class="alert warn fsnostore" role="alert">${ICON.warn}<div>${h(ft('noStore'))}</div></div>` : '') + html;
    if (v === 'routine-edit') this.bindRoutineEdit(); if (v === 'sensory') this.bindSensory(); if (v === 'report') this.bindReport(); if (v === 'notes') this.bindNotes();
  },

  /* ---------- dashboard ---------- */
  todayRoutine(p) {
    const hr = new Date().getHours(); const key = hr < 11 ? 'morning' : hr < 18 ? 'after' : 'bed';
    return p.routines.find(r => r.key === key) || p.routines[0] || null;
  },
  runToday(p, r) { const tk = todayKey(); return p.runs.slice().reverse().find(x => x.rid === r.id && x.date === tk) || null; },
  homeHTML() {
    const p = this.cur(); const r = this.todayRoutine(p); const run = r ? this.runToday(p, r) : null;
    const doneN = run ? run.steps.filter(s => s.s === 'done').length : 0;
    const tile = (view, icon, title, sub) => `<button class="fstile" data-act="fs-go" data-v="${view}"><span class="fsi" aria-hidden="true">${icon}</span><span class="tx"><b>${h(title)}</b><span>${h(sub)}</span></span></button>`;
    return `${this.head(ft('title'))}
      <section class="card fstoday" aria-labelledby="fsTodayH"><h2 id="fsTodayH" class="lbl">${h(ft('todayRoutine'))}</h2>
        ${r ? `<div class="fsrt"><span class="fsbig" aria-hidden="true">${h(r.icon || '⭐')}</span><div><b dir="auto">${h(this.rName(r))}</b><span class="small">${h(run ? ft('stepsDone', { done: doneN, all: r.steps.length }) : ft('notStarted'))}</span></div></div>
        <div class="fsrow"><button class="btn primary" data-act="fs-child" data-id="${h(r.id)}" data-focus>${h('▶ ' + ft('childView'))}</button><button class="btn" data-act="fs-go" data-v="routine-edit" data-id="${h(r.id)}">${h(ft('editRoutine'))}</button></div>` : `<p>${h(ft('noRoutine'))}</p>`}
      </section>
      <div class="fsquick">
        <button class="btn" data-act="fs-note-new">📝 <span>${h(ft('qNote'))}</span></button>
        <button class="btn" data-act="fs-go" data-v="acts">🧩 <span>${h(ft('qAct'))}</span></button>
        <button class="btn" data-act="fs-go" data-v="report">📄 <span>${h(ft('qReport'))}</span></button>
      </div>
      <div class="fstiles">${tile('routines', '🗓️', ft('tRoutines'), ft('tRoutinesSub'))}${tile('acts', '🧩', ft('tActs'), ft('tActsSub'))}${tile('notes', '📝', ft('tNotes'), ft('tNotesSub'))}${tile('sensory', '🎧', ft('tSensory'), ft('tSensorySub'))}${tile('profiles', '👧', ft('tProfiles'), ft('tProfilesSub'))}</div>
      <p class="privacy fspriv">🔒 ${h(ft('privacy'))}</p>`;
  },

  /* ---------- children (profiles) ---------- */
  profilesHTML() {
    const list = this.profiles;
    return `${this.head(ft('profiles'), { noWho: true })}
      ${list.length ? `<div class="list">${list.map((p, i) => `<div class="fsprof ${p.id === this.pid ? 'on' : ''}"><button class="fspick" data-act="fs-switch" data-id="${h(p.id)}" aria-pressed="${p.id === this.pid}" aria-label="${h(ft('switchTo', { name: this.label(p, i) }))}"><span class="fsav" aria-hidden="true">${h((this.label(p, i)[0] || '?').toUpperCase())}</span><span class="tx"><b dir="auto">${h(this.label(p, i))}</b><span class="sub">${h(ft('age_' + p.age))}${p.id === this.pid ? ' · ' + h(ft('active')) : ''}</span></span></button><button class="btn sm" data-act="fs-prof-edit" data-id="${h(p.id)}">${h(ft('edit'))}</button></div>`).join('')}</div>` : `<div class="card flat empty"><b>${h(ft('noChild'))}</b></div>`}
      <button class="btn primary block" data-act="fs-prof-edit" data-focus style="margin-top:12px">＋ ${h(ft('addChild'))}</button>
      ${list.length ? `<button class="btn block danger-o" data-act="fs-wipe" style="margin-top:22px">${h(ft('delAll'))}</button>` : ''}
      <p class="privacy fspriv">🔒 ${h(ft('privacy'))}</p>`;
  },
  profileSheet(id) {
    const p = id ? this.profiles.find(x => x.id === id) : null; let age = p ? p.age : 'na'; let stars = p ? p.stars !== false : true;
    UI.sheet(p ? this.label(p) : ft('addChild'), `
      <div class="field"><label for="fsNick">${h(ft('nickname'))} <span class="small">(${h(ft('optional'))})</span></label><input class="input" id="fsNick" maxlength="30" dir="auto" autocomplete="off" value="${h(p ? p.nick : '')}"><div class="help">${h(ft('nicknameHelp'))}</div></div>
      <div class="field"><span class="lbl" id="fsAgeL">${h(ft('ageBand'))}</span><div class="chips" id="fsAge" role="radiogroup" aria-labelledby="fsAgeL">${FS_AGES.map(a => `<button class="chip ${a === age ? 'on' : ''}" role="radio" aria-checked="${a === age}" data-v="${a}">${h(ft('age_' + a))}</button>`).join('')}</div></div>
      <div class="switch"><div class="t"><b>${h(ft('starsL'))}</b><span class="sub">${h(ft('starsSub'))}</span></div><button class="toggle ${stars ? 'on' : ''}" id="fsStars" role="switch" aria-checked="${stars}" aria-label="${h(ft('starsL'))}"></button></div>
      ${p ? `<button class="btn block danger-o" id="fsDelChild" style="margin-top:18px">${h(ft('delChild'))}</button>` : ''}`,
      [{ label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => {
        const nick = $('#fsNick').value.trim();
        if (p) { p.nick = P2.str(nick, 30); p.age = age; p.stars = stars; this.save(p); }
        else { const np = this.newProfile(nick, age); np.stars = stars; this.profiles.push(np); this.setActive(np.id); this.save(np); }
        setTimeout(() => this.go(p ? 'profiles' : 'home'), 50);
      } }]);
    $$('#fsAge .chip').forEach(b => b.addEventListener('click', () => { age = b.dataset.v; $$('#fsAge .chip').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); }));
    $('#fsStars').addEventListener('click', e => { stars = !stars; e.currentTarget.classList.toggle('on', stars); e.currentTarget.setAttribute('aria-checked', stars); });
    const del = $('#fsDelChild'); if (del) del.addEventListener('click', () => { UI.closeSheet(); setTimeout(() => this.deleteProfile(p.id), 250); });
  },
  deleteProfile(id) {
    const p = this.profiles.find(x => x.id === id); if (!p) return; const name = this.label(p);
    UI.sheet(ft('delChildQ', { name }), `<p>${h(ft('delChildBody', { name }))}</p>`, [{ label: ft('cancel') }, { label: ft('del'), cls: 'danger', onClick: async () => {
      const keep = this.profiles; this.profiles = keep.filter(x => x.id !== id);
      try { await FSDB.del(id); } catch (e) { this.profiles = keep; UI.toast(ft('delFail')); return; }
      if (this.pid === id) this.setActive(this.profiles[0] ? this.profiles[0].id : null);
      UI.toast(ft('deleted', { name })); setTimeout(() => this.go('profiles'), 50);
    } }]);
  },
  wipeAll() {
    UI.sheet(ft('delAllQ'), `<p>${h(ft('delAllBody'))}</p>`, [{ label: ft('cancel') }, { label: ft('del'), cls: 'danger', onClick: async () => {
      const ok = await this.wipeSilent(); UI.toast(ft(ok ? 'delAllDone' : 'delFail')); setTimeout(() => this.go('profiles'), 50);
    } }]);
  },

  /* ---------- picture routines ---------- */
  routinesHTML() {
    const p = this.cur(); const tk = todayKey();
    return `${this.head(ft('routines'))}
      <div class="list">${p.routines.map(r => { const used = p.runs.some(x => x.rid === r.id && x.date === tk); return `<div class="fsroutine"><span class="fsbig" aria-hidden="true">${h(r.icon || '⭐')}</span><div class="tx"><b dir="auto">${h(this.rName(r))}</b><span class="sub">${h(r.steps.map(s => s.icon).join(' '))}${used ? ' · ' + h(ft('usedToday')) : ''}</span></div><div class="acts"><button class="btn sm primary" data-act="fs-child" data-id="${h(r.id)}" aria-label="${h(ft('childView'))}: ${h(this.rName(r))}">▶</button><button class="btn sm" data-act="fs-go" data-v="routine-edit" data-id="${h(r.id)}" aria-label="${h(ft('edit'))}: ${h(this.rName(r))}">${h(ft('edit'))}</button></div></div>`; }).join('')}</div>
      <button class="btn block" data-act="fs-go" data-v="routine-edit" data-id="new" style="margin-top:12px" data-focus>＋ ${h(ft('newRoutine'))}</button>`;
  },
  draft: null,
  routineEditHTML() {
    const p = this.cur(); const id = this.arg && this.arg.id !== undefined ? this.arg.id : this.arg;
    if (!this.draft || this.draft._for !== id || this.draft._pid !== this.pid) { const r = id && id !== 'new' ? p.routines.find(x => x.id === id) : null; this.draft = r ? Object.assign(JSON.parse(JSON.stringify(r)), { name: this.rName(r), steps: r.steps.map(s => ({ ...s, name: this.sName(r, s) })) }) : { id: uid(), icon: '⭐', name: '', steps: [{ id: uid(), icon: '⭐', name: '', mins: 0 }], _new: true }; this.draft._for = id; this.draft._pid = this.pid; }
    const d = this.draft; const iconOpts = (sel) => FS_ICONS.map(([e, n]) => `<option value="${e}" ${e === sel ? 'selected' : ''}>${e} ${h(fl(n))}</option>`).join('');
    return `${this.head(d._new ? ft('newRoutine') : ft('editRoutine'))}
      <div class="field"><label for="fsRName">${h(ft('routineName'))}</label><input class="input" id="fsRName" maxlength="40" dir="auto" value="${h(d.name)}" data-focus></div>
      <div class="field"><label for="fsRIcon">${h(ft('icon'))}</label><select class="input" id="fsRIcon">${iconOpts(d.icon)}</select></div>
      <h2 class="lbl">${h(ft('steps'))}</h2>
      <ol class="fssteps">${d.steps.map((s, i) => `<li class="fsstep" data-i="${i}"><div class="fsstep-h"><span class="fsbig" aria-hidden="true">${h(s.icon)}</span><b>${h(ft('step'))} ${i + 1}</b>
        <span class="sp"></span><button class="iconbtn sm" data-sact="up" ${i === 0 ? 'disabled' : ''} aria-label="${h(ft('up'))}: ${h(ft('step'))} ${i + 1}">↑</button><button class="iconbtn sm" data-sact="down" ${i === d.steps.length - 1 ? 'disabled' : ''} aria-label="${h(ft('down'))}: ${h(ft('step'))} ${i + 1}">↓</button><button class="iconbtn sm" data-sact="rm" aria-label="${h(ft('removeStep'))}: ${h(ft('step'))} ${i + 1}">✕</button></div>
        <div class="fsstep-f"><div class="field"><label for="fsSN${i}">${h(ft('stepName'))}</label><input class="input" id="fsSN${i}" data-sf="name" maxlength="40" dir="auto" value="${h(s.name)}"></div>
        <div class="fsstep-2"><div class="field"><label for="fsSI${i}">${h(ft('icon'))}</label><select class="input" id="fsSI${i}" data-sf="icon">${iconOpts(s.icon)}</select></div>
        <div class="field"><label for="fsST${i}">${h(ft('timer'))}</label><input class="input" id="fsST${i}" data-sf="mins" type="number" inputmode="numeric" min="0" max="120" value="${s.mins || ''}" placeholder="—"></div></div></div></li>`).join('')}</ol>
      <button class="btn block" id="fsAddStep">＋ ${h(ft('addStep'))}</button>
      <div class="fsrow" style="margin-top:16px"><button class="btn primary" id="fsRSave">${h(ft('save'))}</button>${d._new ? '' : `<button class="btn danger-o" id="fsRDel">${h(ft('delRoutine'))}</button>`}</div>`;
  },
  bindRoutineEdit() {
    const d = this.draft; const read = () => { d.name = $('#fsRName').value; d.icon = $('#fsRIcon').value; $$('#fsv .fsstep').forEach(li => { const s = d.steps[+li.dataset.i]; if (!s) return; s.name = li.querySelector('[data-sf=name]').value; s.icon = li.querySelector('[data-sf=icon]').value; const m = parseInt(li.querySelector('[data-sf=mins]').value, 10); s.mins = m > 0 ? Math.min(120, m) : 0; }); };
    const redraw = (focusSel) => { const top = this.el.scrollTop; this.render(); this.el.scrollTop = top; if (focusSel) { const f = this.el.querySelector(focusSel); if (f) f.focus(); } };
    $$('#fsv .fsstep [data-sact]').forEach(b => b.addEventListener('click', () => {
      read(); const i = +b.closest('.fsstep').dataset.i; const a = b.dataset.sact; const st = d.steps;
      if (a === 'up' && i > 0) { [st[i - 1], st[i]] = [st[i], st[i - 1]]; redraw(`.fsstep[data-i="${i - 1}"] [data-sact=up]`) ; return; }
      if (a === 'down' && i < st.length - 1) { [st[i + 1], st[i]] = [st[i], st[i + 1]]; redraw(`.fsstep[data-i="${i + 1}"] [data-sact=down]`); return; }
      if (a === 'rm') { st.splice(i, 1); redraw('#fsAddStep'); }
    }));
    $$('#fsv .fsstep [data-sf=icon]').forEach(sel => sel.addEventListener('change', () => { const li = sel.closest('.fsstep'); li.querySelector('.fsbig').textContent = sel.value; }));
    $('#fsAddStep').addEventListener('click', () => { read(); d.steps.push({ id: uid(), icon: '⭐', name: '', mins: 0 }); redraw(`#fsSN${d.steps.length - 1}`); });
    $('#fsRSave').addEventListener('click', () => {
      // the draft itself is not touched here: after an error every step on the screen can still be corrected
      read(); const name = P2.str(d.name, 40); const steps = d.steps.map(s => ({ id: s.id, tpl: s.tpl, icon: s.icon, name: P2.str(s.name, 40), mins: s.mins })).filter(s => s.name);
      if (!name) { UI.toast(ft('needName')); $('#fsRName').focus(); return; } if (!steps.length) { UI.toast(ft('needStep')); ($('#fsSN0') || $('#fsAddStep')).focus(); return; }
      const p = this.cur(); const clean = { id: d.id, key: d.key, icon: d.icon, name, steps }; const i = p.routines.findIndex(x => x.id === d.id);
      if (i >= 0) p.routines[i] = clean; else p.routines.push(clean); this.save(p); this.draft = null; UI.toast(ft('saved')); this.go('routines');
    });
    const del = $('#fsRDel'); if (del) del.addEventListener('click', () => UI.sheet(ft('delRoutineQ', { name: d.name }), '', [{ label: ft('cancel') }, { label: ft('del'), cls: 'danger', onClick: () => { const p = this.cur(); p.routines = p.routines.filter(x => x.id !== d.id); this.save(p); this.draft = null; setTimeout(() => this.go('routines'), 50); } }]));
  },

  /* ---------- Child View: one big step at a time ---------- */
  startChild(rid) {
    const p = this.cur(); const r = p && p.routines.find(x => x.id === rid); if (!r || !r.steps.length) return;
    const run = { id: uid(), rid: r.id, date: todayKey(), at: new Date().toISOString(), steps: [], breaks: 0 };
    p.runs.push(run); if (p.runs.length > 300) p.runs.splice(0, p.runs.length - 300); this.save(p);
    this.cv = { rid: r.id, run: run.id, i: 0, pause: false, end: false, left: null, ticking: false };
    this.go('child');
  },
  endChild() { this.cv = null; if (this.fromToday) { this.fromToday = false; this.close(); return; } this.go('home'); },   // started from Today: back to Today
  cvRun() { const p = this.cur(); return p && this.cv ? p.runs.find(x => x.id === this.cv.run) : null; },
  childHTML() {
    const p = this.cur(); const c = this.cv; const r = c && p.routines.find(x => x.id === c.rid); if (!r) return this.homeHTML();
    const exit = `<button class="btn sm fsexit" data-act="fs-child-exit">✕ <span>${h(ft('cvExit'))}</span></button>`;
    if (c.end) { const run = this.cvRun(); const tried = run ? run.steps.filter(s => s.s === 'done').length : 0;
      return `<div class="fscv">${exit}<div class="fscv-card fin" role="status"><span class="fscv-ic" aria-hidden="true">🎉</span><h1 tabindex="-1" data-focus>${h(ft('finishTitle'))}</h1><p>${h(p.stars !== false && tried ? ft('finishStars', { n: tried }) : ft('finishBody'))}</p></div><button class="btn primary block fscv-big" data-act="fs-child-exit">${h(ft('done'))}</button></div>`; }
    if (c.pause) return `<div class="fscv">${exit}<div class="fscv-card brk" role="status"><span class="fscv-ic" aria-hidden="true">☕</span><h1 tabindex="-1" data-focus>${h(ft('breakTitle'))}</h1><p>${h(ft('breakBody'))}</p></div><button class="btn primary block fscv-big" data-act="fs-cv" data-do="ready">${h(ft('ready'))}</button></div>`;
    const s = r.steps[c.i]; const nx = r.steps[c.i + 1]; const run = this.cvRun(); const stars = p.stars !== false ? (run ? run.steps.filter(x => x.s === 'done').length : 0) : 0;
    const timer = s.mins ? `<div class="fscv-timer"><span id="fsTime" aria-live="off">${this.fmtLeft(c.left != null ? c.left : s.mins * 60)}</span><button class="btn sm" data-act="fs-cv" data-do="timer">${h(c.ticking ? ft('timerPause') : ft('timerStart'))}</button></div>` : '';
    return `<div class="fscv">${exit}
      <div class="fscv-top"><span>${h(ft('stepOf', { n: c.i + 1, all: r.steps.length }))}</span>${stars ? `<span aria-label="${stars} ⭐">${'⭐'.repeat(Math.min(stars, 10))}</span>` : ''}</div>
      <div class="fscv-card" role="group" aria-label="${h(ft('now'))}: ${h(this.sName(r, s))}"><span class="fscv-now">${h(ft('now'))}</span><span class="fscv-ic" aria-hidden="true">${h(s.icon)}</span><h1 dir="auto" tabindex="-1" data-focus>${h(this.sName(r, s))}</h1>${timer}</div>
      <div class="fscv-next">${nx ? `<span>${h(ft('next'))}:</span> <span aria-hidden="true">${h(nx.icon)}</span> <b dir="auto">${h(this.sName(r, nx))}</b>` : `<b>${h(ft('lastStep'))}</b>`}</div>
      <div class="fscv-btns"><button class="fscv-b ok" data-act="fs-cv" data-do="done"><span aria-hidden="true">✓</span>${h(ft('cvDone'))}</button><button class="fscv-b" data-act="fs-cv" data-do="skip"><span aria-hidden="true">↷</span>${h(ft('cvSkip'))}</button><button class="fscv-b brk" data-act="fs-cv" data-do="break"><span aria-hidden="true">☕</span>${h(ft('cvBreak'))}</button></div>
      ${c.i > 0 ? `<button class="link fscv-backstep" data-act="fs-cv" data-do="prev">↶ ${h(ft('cvBackStep'))}</button>` : ''}</div>`;
  },
  fmtLeft(sec) { sec = Math.max(0, Math.round(sec)); return sec === 0 ? ft('timeUp') : `${Math.floor(sec / 60)}:${pad(sec % 60)}`; },
  stopTimer() { if (this.timer) { clearInterval(this.timer); this.timer = null; } if (this.cv) this.cv.ticking = false; },
  cvDo(what) {
    const p = this.cur(); const c = this.cv; if (!c) return; const r = p.routines.find(x => x.id === c.rid); const run = this.cvRun(); if (!r || !run) return;
    const s = r.steps[c.i];
    if (what === 'timer') {
      if (c.ticking) { this.stopTimer(); this.render(); return; }
      if (c.left == null || c.left <= 0) c.left = s.mins * 60; c.ticking = true; const until = Date.now() + c.left * 1000;
      this.timer = setInterval(() => { c.left = Math.max(0, (until - Date.now()) / 1000); const el = $('#fsTime'); if (el) el.textContent = this.fmtLeft(c.left); if (c.left <= 0) { this.stopTimer(); const b = this.el.querySelector('[data-do=timer]'); if (b) b.textContent = ft('timerStart'); if (el) el.setAttribute('aria-live', 'polite'); } }, 500);
      this.render(); return;
    }
    if (what === 'break') { this.stopTimer(); run.breaks = (run.breaks || 0) + 1; c.pause = true; this.save(p); this.render(); this.focusFirst(); return; }
    if (what === 'ready') { c.pause = false; this.render(); this.focusFirst(); return; }
    if (what === 'prev') { this.stopTimer(); c.i = Math.max(0, c.i - 1); run.steps = run.steps.filter(x => x.sid !== r.steps[c.i].id); c.left = null; this.save(p); this.render(); this.focusFirst(); return; }
    if (what === 'done' || what === 'skip') {
      this.stopTimer(); run.steps = run.steps.filter(x => x.sid !== s.id); run.steps.push({ sid: s.id, s: what === 'done' ? 'done' : 'skip' });
      c.left = null; if (c.i >= r.steps.length - 1) { c.end = true; run.finished = true; } else c.i++;
      this.save(p); this.render(); this.focusFirst();
    }
  },
  focusFirst() { setTimeout(() => { const f = this.el.querySelector('[data-focus]'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } }, 30); },

  /* ---------- activities ---------- */
  actsHTML() {
    const cat = this.cat; const list = FS_ACTS.filter(a => !cat || a.cat === cat); const p = this.cur();
    return `${this.head(ft('acts'))}<p class="muted">${h(ft('actIntro'))}</p>
      <div class="chips fscats" role="group" aria-label="${h(ft('acts'))}"><button class="chip ${!cat ? 'on' : ''}" data-act="fs-cat" data-v="" aria-pressed="${!cat}" data-focus>${h(ft('allCats'))}</button>${FS_CATS.map(c => `<button class="chip ${cat === c ? 'on' : ''}" data-act="fs-cat" data-v="${c}" aria-pressed="${cat === c}">${h(ft('cat_' + c))}</button>`).join('')}</div>
      <div class="fsacts">${list.map(a => `<button class="fsact" data-act="fs-go" data-v="act" data-id="${a.id}"><span class="fsbig" aria-hidden="true">${a.icon}</span><span class="tx"><b dir="auto">${h(fl(a.name))}</b><span class="sub">${h(ft('cat_' + a.cat))} · ${h(ft('minShort', { n: a.mins }))}</span></span></button>`).join('')}</div>
      <h2 class="lbl" style="margin-top:18px">${h(ft('actLog'))}</h2>
      ${p.acts.length ? `<ul class="fslog">${p.acts.slice(-8).reverse().map(x => { const a = FS_ACTS.find(y => y.id === x.aid); return `<li><b>${h(fmtDate(x.date, { abs: true }))}</b> · ${a ? a.icon + ' ' + h(fl(a.name)) : ''}${x.note ? ` · <span dir="auto">${h(x.note)}</span>` : ''}</li>`; }).join('')}</ul>` : `<p class="small">${h(ft('noActLog'))}</p>`}`;
  },
  actHTML() {
    const a = FS_ACTS.find(x => x.id === this.arg) || FS_ACTS[0]; const steps = fl(a.steps); const mat = fl(a.mat); const sup = a.sup ? fl(a.sup) : '';
    return `${this.head(fl(a.name))}
      <div class="fsacth"><span class="fsbig xl" aria-hidden="true">${a.icon}</span><span class="tag">${h(ft('cat_' + a.cat))}</span><span class="tag">${h(ft('about', { n: a.mins }))}</span></div>
      <h2 class="lbl">${h(ft('materials'))}</h2><ul class="fsul">${mat.map(m => `<li>${h(m)}</li>`).join('')}</ul>
      <h2 class="lbl">${h(ft('howTo'))}</h2><ol class="fsol">${steps.map(m => `<li>${h(m)}</li>`).join('')}</ol>
      ${sup ? `<div class="alert warn" role="note">${ICON.info}<div><b>${h(ft('supervision'))}</b><div>${h(sup)}</div></div></div>` : ''}
      <div class="alert info">${ICON.info}<div><b>${h(ft('simpler'))}</b><div>${h(fl(a.simpler))}</div></div></div>
      <div class="fscv-timer act"><span id="fsTime">${this.fmtLeft(this.actLeft != null && this.actFor === a.id ? this.actLeft : a.mins * 60)}</span><button class="btn sm" data-act="fs-act-timer" data-id="${a.id}">${h(this.timer ? ft('timerPause') : ft('timerStart'))}</button><button class="btn sm" data-act="fs-act-reset" data-id="${a.id}">${h(ft('timerReset'))}</button></div>
      <div class="fsrow" style="margin-top:14px"><button class="btn primary" data-act="fs-act-tried" data-id="${a.id}" data-focus>✓ ${h(ft('tried'))}</button><button class="btn" data-act="fs-act-skip">${h(ft('skipAct'))}</button></div>`;
  },
  actTimer(id) {
    const a = FS_ACTS.find(x => x.id === id); if (!a) return;
    if (this.timer) { clearInterval(this.timer); this.timer = null; this.render(); return; }
    if (this.actFor !== id || this.actLeft == null || this.actLeft <= 0) { this.actFor = id; this.actLeft = a.mins * 60; }
    const until = Date.now() + this.actLeft * 1000;
    this.timer = setInterval(() => { this.actLeft = Math.max(0, (until - Date.now()) / 1000); const el = $('#fsTime'); if (el) el.textContent = this.fmtLeft(this.actLeft); if (this.actLeft <= 0) { clearInterval(this.timer); this.timer = null; const b = this.el.querySelector('[data-act=fs-act-timer]'); if (b) b.textContent = ft('timerStart'); } }, 500);
    this.render();
  },

  /* ---------- notes (observations) and mood check-ins ---------- */
  range() { const tk = todayKey(); return { from: this.from || addDays(tk, -30), to: this.to || tk }; },
  notesHTML() {
    const p = this.cur(); const { from, to } = this.range();
    const items = [...p.notes.map(n => ({ ...n, k: 'note' })), ...p.moods.map(m => ({ ...m, k: 'mood' }))].filter(x => x.date >= from && x.date <= to).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const line = (q, v) => v ? `<div class="fsq"><span>${h(q)}</span><p dir="auto">${h(v)}</p></div>` : '';
    return `${this.head(ft('notes'))}
      <div class="fsrow"><button class="btn primary" data-act="fs-note-new" data-focus>📝 <span>${h(ft('addNote'))}</span></button><button class="btn" data-act="fs-mood-new">🙂 <span>${h(ft('addMood'))}</span></button></div>
      <div class="fsrange"><div class="field"><label for="fsFrom">${h(ft('from'))}</label><input class="input" type="date" id="fsFrom" value="${from}" max="${to}"></div><div class="field"><label for="fsTo">${h(ft('to'))}</label><input class="input" type="date" id="fsTo" value="${to}" min="${from}"></div></div>
      ${items.length ? `<div class="fsnotes">${items.map(x => x.k === 'note' ? `<article class="card fsnote"><div class="fsnote-h"><span class="tag">📝 ${h(ft('observation'))}</span><span class="small">${h(fmtDate(x.date, { abs: true }))} · ${h(fmtTime(x.time))}</span><span class="sp"></span><button class="btn sm" data-act="fs-note-edit" data-id="${h(x.id)}">${h(ft('edit'))}</button></div>${line(ft('qBefore'), x.before)}${line(ft('qNoticed'), x.noticed)}${line(ft('qAfter'), x.after)}${line(ft('qHelped'), x.helped)}</article>`
        : `<article class="card fsnote"><div class="fsnote-h"><span class="tag">${h((FS_MOODS.find(m => m[0] === x.mood) || ['', '🙂'])[1])} ${h(ft('moodCheck'))}: ${h(ft('m_' + x.mood))}</span><span class="small">${h(fmtDate(x.date, { abs: true }))} · ${h(fmtTime(x.time))}</span><span class="sp"></span><button class="btn sm" data-act="fs-mood-edit" data-id="${h(x.id)}">${h(ft('edit'))}</button></div>${x.note ? `<p dir="auto">${h(x.note)}</p>` : ''}</article>`).join('')}</div>` : `<div class="card flat empty"><b>${h(ft('noNotes'))}</b></div>`}`;
  },
  bindNotes() {
    const upd = () => { const f = $('#fsFrom').value, t2 = $('#fsTo').value; if (isKey(f)) this.from = f; if (isKey(t2)) this.to = t2; if (this.from > this.to) [this.from, this.to] = [this.to, this.from]; this.render(); };
    $('#fsFrom').addEventListener('change', upd); $('#fsTo').addEventListener('change', upd);
  },
  nowHM() { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; },
  noteSheet(id) {
    const p = this.cur(); const n = id ? p.notes.find(x => x.id === id) : null; const ta = (k, q) => `<div class="field"><label for="fsN_${k}">${h(q)}</label><textarea class="input" id="fsN_${k}" rows="2" maxlength="1000" dir="auto">${h(n ? n[k] : '')}</textarea></div>`;
    UI.sheet(n ? ft('edit') : ft('addNote'), `<p class="small">${h(ft('noteHelp'))}</p>
      <div class="fsrange"><div class="field"><label for="fsNDate">${h(ft('date'))}</label><input class="input" type="date" id="fsNDate" value="${n ? n.date : todayKey()}" max="${todayKey()}"></div><div class="field"><label for="fsNTime">${h(ft('time'))}</label><input class="input" type="time" id="fsNTime" value="${n ? n.time : this.nowHM()}"></div></div>
      ${ta('before', ft('qBefore'))}${ta('noticed', ft('qNoticed'))}${ta('after', ft('qAfter'))}${ta('helped', ft('qHelped'))}`,
      [...(n ? [{ label: ft('del'), cls: 'danger', onClick: () => { setTimeout(() => this.confirmDel(ft('delNoteQ'), () => { p.notes = p.notes.filter(x => x.id !== n.id); this.save(p); this.go('notes'); }), 250); } }] : []), { label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => {
        const v = {}; ['before', 'noticed', 'after', 'helped'].forEach(k => { v[k] = P2.str($('#fsN_' + k).value, 1000); }); if (!Object.values(v).some(Boolean)) { UI.toast(ft('needOne')); return false; }
        const date = isKey($('#fsNDate').value) ? $('#fsNDate').value : todayKey(); const time = P2.time($('#fsNTime').value) || this.nowHM();
        if (n) Object.assign(n, v, { date, time }); else p.notes.push({ id: uid(), date, time, ...v });
        this.save(p); UI.toast(ft('saved')); setTimeout(() => { if (this.view === 'notes' || !n) this.go('notes'); }, 50);
      } }]);
  },
  moodSheet(id) {
    const p = this.cur(); const m = id ? p.moods.find(x => x.id === id) : null; let mood = m ? m.mood : '';
    UI.sheet(ft('addMood'), `<div class="fsrange"><div class="field"><label for="fsMDate">${h(ft('date'))}</label><input class="input" type="date" id="fsMDate" value="${m ? m.date : todayKey()}" max="${todayKey()}"></div><div class="field"><label for="fsMTime">${h(ft('time'))}</label><input class="input" type="time" id="fsMTime" value="${m ? m.time : this.nowHM()}"></div></div>
      <span class="lbl" id="fsMoodL">${h(ft('mood'))}</span><div class="fsmoods" role="radiogroup" aria-labelledby="fsMoodL">${FS_MOODS.map(([k, e]) => `<button class="fsmood ${k === mood ? 'on' : ''}" role="radio" aria-checked="${k === mood}" data-v="${k}"><span aria-hidden="true">${e}</span>${h(ft('m_' + k))}</button>`).join('')}</div>
      <div class="field" style="margin-top:10px"><label for="fsMNote">${h(ft('moodNote'))}</label><textarea class="input" id="fsMNote" rows="2" maxlength="500" dir="auto">${h(m ? m.note : '')}</textarea></div>`,
      [...(m ? [{ label: ft('del'), cls: 'danger', onClick: () => { setTimeout(() => this.confirmDel(ft('delMoodQ'), () => { p.moods = p.moods.filter(x => x.id !== m.id); this.save(p); this.go('notes'); }), 250); } }] : []), { label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => {
        if (!mood) { UI.toast(ft('mood')); return false; }
        const date = isKey($('#fsMDate').value) ? $('#fsMDate').value : todayKey(); const time = P2.time($('#fsMTime').value) || this.nowHM(); const note = P2.str($('#fsMNote').value, 500);
        if (m) Object.assign(m, { mood, date, time, note }); else p.moods.push({ id: uid(), mood, date, time, note });
        this.save(p); UI.toast(ft('saved')); setTimeout(() => this.go('notes'), 50);
      } }]);
    $$('.fsmood').forEach(b => b.addEventListener('click', () => { mood = b.dataset.v; $$('.fsmood').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); }));
  },
  confirmDel(q, fn) { UI.sheet(q, '', [{ label: ft('cancel') }, { label: ft('del'), cls: 'danger', onClick: () => { fn(); } }]); },

  /* ---------- sensory preferences and goals ---------- */
  sensoryHTML() {
    const p = this.cur(); const sv = p.sensory || {}; const ta = (area, k) => `<div class="field"><label for="fsS_${area}_${k}">${h(ft(k === 'likes' ? 'likes' : k === 'avoids' ? 'avoids' : 'notTried'))}</label><textarea class="input" id="fsS_${area}_${k}" data-area="${area}" data-k="${k}" rows="2" maxlength="600" dir="auto">${h(((sv[area] || {})[k] || []).join('\n'))}</textarea></div>`;
    return `${this.head(ft('tSensory'))}
      <h2 class="lbl">${h(ft('sensory'))}</h2><p class="small">${h(ft('sensIntro'))}</p>
      ${FS_SENSES.map(([a, e]) => `<details class="card fssense" ${Object.keys(sv[a] || {}).some(k => (sv[a][k] || []).length) ? 'open' : ''}><summary><span aria-hidden="true">${e}</span> ${h(ft('s_' + a))}</summary>${ta(a, 'likes')}${ta(a, 'avoids')}${ta(a, 'nottried')}</details>`).join('')}
      <div class="field"><label for="fsHelps">${h(ft('helps'))}</label><textarea class="input" id="fsHelps" rows="3" maxlength="1500" dir="auto" placeholder="${h(ft('helpsPh'))}">${h(p.helps || '')}</textarea></div>
      <button class="btn primary block" id="fsSensSave">${h(ft('save'))}</button>
      <h2 class="lbl" style="margin-top:22px">${h(ft('goals'))}</h2><p class="small">${h(ft('goalsIntro'))}</p>
      ${p.goals.length ? p.goals.map(g => `<article class="card fsgoal"><div class="fsnote-h"><b dir="auto">🎯 ${h(g.title)}</b><span class="sp"></span><button class="btn sm" data-act="fs-goal-edit" data-id="${h(g.id)}">${h(ft('edit'))}</button></div>
        ${g.log.length ? `<ul class="fslog">${g.log.slice().reverse().map(x => `<li><b>${h(fmtDate(x.date, { abs: true }))}</b> · <span dir="auto">${h(x.note)}</span></li>`).join('')}</ul>` : ''}
        <button class="btn sm" data-act="fs-goal-log" data-id="${h(g.id)}">＋ ${h(ft('progressNote'))}</button></article>`).join('') : `<p class="small">${h(ft('noGoals'))}</p>`}
      <button class="btn block" data-act="fs-goal-edit" style="margin-top:10px">＋ ${h(ft('addGoal'))}</button>`;
  },
  bindSensory() {
    const first = this.el.querySelector('.fssense summary'); if (first) first.setAttribute('data-focus', '');
    $('#fsSensSave').addEventListener('click', () => {
      const p = this.cur(); const sv = {};
      $$('#fsv textarea[data-area]').forEach(t2 => { const items = t2.value.split('\n').map(x => P2.str(x, 80)).filter(Boolean).slice(0, 20); if (!items.length) return; (sv[t2.dataset.area] = sv[t2.dataset.area] || {})[t2.dataset.k] = items; });
      p.sensory = sv; p.helps = P2.str($('#fsHelps').value, 1500); this.save(p); UI.toast(ft('saved'));
    });
  },
  goalSheet(id) {
    const p = this.cur(); const g = id ? p.goals.find(x => x.id === id) : null;
    UI.sheet(g ? ft('edit') : ft('addGoal'), `<div class="field"><label for="fsGTitle">${h(ft('goalTitle'))}</label><input class="input" id="fsGTitle" maxlength="80" dir="auto" placeholder="${h(ft('goalPh'))}" value="${h(g ? g.title : '')}"></div>
      ${g ? '' : `<div class="chips" id="fsGEx">${['goalEx1', 'goalEx2', 'goalEx3'].map(k => `<button class="chip" data-t="${h(ft(k))}">${h(ft(k))}</button>`).join('')}</div>`}`,
      [...(g ? [{ label: ft('del'), cls: 'danger', onClick: () => { setTimeout(() => this.confirmDel(ft('delGoalQ', { name: g.title }), () => { p.goals = p.goals.filter(x => x.id !== g.id); this.save(p); this.go('sensory'); }), 250); } }] : []), { label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => {
        const title = P2.str($('#fsGTitle').value, 80); if (!title) { UI.toast(ft('needName')); return false; }
        if (g) g.title = title; else p.goals.push({ id: uid(), title, created: todayKey(), log: [] }); this.save(p); setTimeout(() => this.go('sensory'), 50);
      } }]);
    $$('#fsGEx .chip').forEach(b => b.addEventListener('click', () => { $('#fsGTitle').value = b.dataset.t; }));
  },
  goalLogSheet(id) {
    const p = this.cur(); const g = p.goals.find(x => x.id === id); if (!g) return;
    UI.sheet(g.title, `<div class="field"><label for="fsGDate">${h(ft('date'))}</label><input class="input" type="date" id="fsGDate" value="${todayKey()}" max="${todayKey()}"></div><div class="field"><label for="fsGNote">${h(ft('progressNote'))}</label><textarea class="input" id="fsGNote" rows="3" maxlength="600" dir="auto" placeholder="${h(ft('progressPh'))}"></textarea></div>`,
      [{ label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => {
        const note = P2.str($('#fsGNote').value, 600); if (!note) { UI.toast(ft('needOne')); return false; }
        g.log.push({ date: isKey($('#fsGDate').value) ? $('#fsGDate').value : todayKey(), note }); g.log.sort((a, b) => a.date.localeCompare(b.date)); this.save(p); setTimeout(() => this.go('sensory'), 50);
      } }]);
  },

  /* ---------- appointment report ---------- */
  repDefaults() { const { from, to } = this.range(); return { from, to, parts: { routines: true, notes: true, moods: true, sensory: true, goals: true, acts: true, questions: true }, name: false, age: false, questions: '', shown: false, stale: false, doc: '', pid: this.pid }; },
  reportHTML() {
    if (!this.rep || this.rep.pid !== this.pid) this.rep = this.repDefaults(); const R = this.rep;
    if (R.shown && this.reportDoc() !== R.doc) this.repOut();   // a note, the child or the day changed since the preview
    const parts = ['routines', 'notes', 'moods', 'sensory', 'goals', 'acts', 'questions'];
    const sw = (id, on, title, sub) => `<div class="switch"><div class="t"><b>${h(title)}</b>${sub ? `<span class="sub">${h(sub)}</span>` : ''}</div><button class="toggle ${on ? 'on' : ''}" id="${id}" role="switch" aria-checked="${!!on}" aria-label="${h(title)}"></button></div>`;
    return `${this.head(ft('report'))}<p class="muted">${h(ft('reportIntro'))}</p>
      <div class="fsrange"><div class="field"><label for="fsRFrom">${h(ft('from'))}</label><input class="input" type="date" id="fsRFrom" value="${R.from}" max="${R.to}" data-focus></div><div class="field"><label for="fsRTo">${h(ft('to'))}</label><input class="input" type="date" id="fsRTo" value="${R.to}" min="${R.from}"></div></div>
      <fieldset class="fsparts"><legend class="lbl">${h(ft('include'))}</legend>${parts.map(k => `<label class="fscheck"><input type="checkbox" data-part="${k}" ${R.parts[k] ? 'checked' : ''}><span>${h(ft('r_' + k))}</span></label>`).join('')}</fieldset>
      ${R.parts.questions ? `<div class="field"><label for="fsRQ">${h(ft('r_questions'))}</label><textarea class="input" id="fsRQ" rows="3" maxlength="1500" dir="auto" placeholder="${h(ft('questionsPh'))}">${h(R.questions)}</textarea></div>` : ''}
      ${sw('fsRName', R.name, ft('incName'), ft('idHelp'))}${sw('fsRAge', R.age, ft('incAge'), '')}
      <div class="fsrow" style="margin-top:14px"><button class="btn primary" id="fsRPrev">${h(ft('preview'))}</button>${R.shown ? `<button class="btn ok" id="fsRPdf">📄 <span>${h(ft('savePdf'))}</span></button>` : ''}</div>
      <p class="small" id="fsRHelp" role="status">${h(R.shown ? ft('pdfHelp') : R.stale ? ft('repStale') : '')}</p>
      ${R.shown ? this.reportDoc() : ''}`;
  },
  /** the preview is out of date: it cannot be printed until Preview is tapped again */
  repOut() { const R = this.rep; if (R && R.shown) { R.shown = false; R.stale = true; R.doc = ''; } document.body.classList.remove('fs-print'); },
  bindReport() {
    const R = this.rep; const keep = () => { const f = $('#fsRFrom').value, t2 = $('#fsRTo').value; if (isKey(f)) R.from = f; if (isKey(t2)) R.to = t2; if (R.from > R.to) [R.from, R.to] = [R.to, R.from]; const q = $('#fsRQ'); if (q) R.questions = P2.str(q.value, 1500); };
    $('#fsRFrom').addEventListener('change', () => { keep(); this.repOut(); this.render(); }); $('#fsRTo').addEventListener('change', () => { keep(); this.repOut(); this.render(); });
    const q = $('#fsRQ'); if (q) q.addEventListener('input', () => {
      R.questions = P2.str(q.value, 1500); if (!R.shown) return;
      this.repOut(); ['#fsRPdf', '#fsReport'].forEach(x => { const e = $(x); if (e) e.remove(); }); $('#fsRHelp').textContent = ft('repStale');   // not drawn again: the cursor stays in the box
    });
    $$('#fsv [data-part]').forEach(c => c.addEventListener('change', () => { keep(); R.parts[c.dataset.part] = c.checked; this.repOut(); this.render(); const again = this.el.querySelector(`[data-part="${c.dataset.part}"]`); if (again) again.focus(); }));
    $('#fsRName').addEventListener('click', () => { keep(); R.name = !R.name; this.repOut(); this.render(); $('#fsRName').focus(); });
    $('#fsRAge').addEventListener('click', () => { keep(); R.age = !R.age; this.repOut(); this.render(); $('#fsRAge').focus(); });
    $('#fsRPrev').addEventListener('click', () => { keep(); if (!Object.values(R.parts).some(Boolean)) { UI.toast(ft('rEmpty')); return; } R.doc = this.reportDoc(); R.shown = true; R.stale = false; this.render(); const d = $('#fsReport'); if (d) { d.scrollIntoView({ block: 'start' }); d.focus({ preventScroll: true }); } });
    const pdf = $('#fsRPdf'); if (pdf) pdf.addEventListener('click', () => { keep(); this.printReport(); });
  },
  printReport() {
    const R = this.rep; if (!R || !R.shown || !$('#fsReport') || this.reportDoc() !== R.doc) { this.repOut(); this.render(); UI.toast(ft('repStale')); return; }
    document.body.classList.add('fs-print');
    // the Android app has no print in its web view: it hands the page to Android's own print screen (Save as PDF)
    if (window.HimmaAndroid && typeof window.HimmaAndroid.printPage === 'function') { try { window.HimmaAndroid.printPage('Himmapod report'); } catch (e) { } return; }
    try { window.print(); } catch (e) { }
  },
  reportDoc() {
    const p = this.cur(); const R = this.rep; const inR = (d) => d && d >= R.from && d <= R.to; const D = (k) => fmtDate(k, { abs: true, year: true });
    const sec = (title, body) => `<section class="rsec"><h2>${h(title)}</h2>${body || `<p class="rnone">${h(ft('rNone'))}</p>`}</section>`; const out = [];
    if (R.parts.routines) {
      const body = p.routines.map(r => { const runs = p.runs.filter(x => x.rid === r.id && inR(x.date) && (x.steps.length || x.breaks)); if (!runs.length) return '';   // opened and closed at once: not counted
        const all = runs.flatMap(x => x.steps); const d = all.filter(x => x.s === 'done').length, s = all.filter(x => x.s === 'skip').length, b = runs.reduce((n, x) => n + (x.breaks || 0), 0);
        return `<div class="ritem"><h3>${h(r.icon || '')} ${h(this.rName(r))}</h3><p>${h(ft('rRoutineLine', { n: runs.length, d, s, b }))}</p><ul>${r.steps.map(st => { const dd = all.filter(x => x.sid === st.id && x.s === 'done').length, ss = all.filter(x => x.sid === st.id && x.s === 'skip').length; return dd || ss ? `<li>${h(ft('rStepLine', { step: `${st.icon} ${this.sName(r, st)}`, d: dd, s: ss }))}</li>` : ''; }).join('')}</ul></div>`; }).join('');
      out.push(sec(ft('r_routines'), body));
    }
    if (R.parts.notes) { const list = p.notes.filter(n => inR(n.date)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      out.push(sec(ft('r_notes'), list.map(n => `<div class="ritem"><h3>${h(D(n.date))} · ${h(fmtTime(n.time))}</h3>${[['qBefore', n.before], ['qNoticed', n.noticed], ['qAfter', n.after], ['qHelped', n.helped]].filter(x => x[1]).map(([q, v]) => `<p><b>${h(ft(q))}</b> <span dir="auto">${h(v)}</span></p>`).join('')}</div>`).join(''))); }
    if (R.parts.moods) { const list = p.moods.filter(m => inR(m.date)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      out.push(sec(ft('r_moods'), list.length ? `<ul>${list.map(m => `<li>${h(D(m.date))} · ${h(fmtTime(m.time))}: ${h(ft('m_' + m.mood))}${m.note ? ` (<span dir="auto">${h(m.note)}</span>)` : ''}</li>`).join('')}</ul>` : '')); }
    if (R.parts.sensory) { const sv = p.sensory || {};
      const rows = FS_SENSES.map(([a, e]) => { const x = sv[a] || {}; const parts = [['rLikes', x.likes], ['rAvoids', x.avoids], ['rNotTried', x.nottried]].filter(y => y[1] && y[1].length); return parts.length ? `<div class="ritem"><h3>${e} ${h(ft('s_' + a))}</h3>${parts.map(([k, v]) => `<p><b>${h(ft(k))}:</b> <span dir="auto">${h(v.join(', '))}</span></p>`).join('')}</div>` : ''; }).join('');
      out.push(sec(ft('r_sensory'), rows + (p.helps ? `<div class="ritem"><h3>${h(ft('helps'))}</h3><p dir="auto">${h(p.helps)}</p></div>` : ''))); }
    if (R.parts.goals) { out.push(sec(ft('r_goals'), p.goals.map(g => { const log = g.log.filter(x => inR(x.date)); return `<div class="ritem"><h3>🎯 ${h(g.title)}</h3>${log.length ? `<ul>${log.map(x => `<li>${h(D(x.date))}: <span dir="auto">${h(x.note)}</span></li>`).join('')}</ul>` : `<p class="rnone">${h(ft('rNone'))}</p>`}</div>`; }).join(''))); }
    if (R.parts.acts) { const list = p.acts.filter(x => inR(x.date)); out.push(sec(ft('r_acts'), list.length ? `<ul>${list.map(x => { const a = FS_ACTS.find(y => y.id === x.aid); return `<li>${h(D(x.date))}: ${a ? h(fl(a.name)) : ''}${x.note ? ` (<span dir="auto">${h(x.note)}</span>)` : ''}</li>`; }).join('')}</ul>` : '')); }
    if (R.parts.questions) out.push(sec(ft('r_questions'), R.questions ? `<p dir="auto" class="rq">${h(R.questions)}</p>` : ''));
    const idl = [R.name && p.nick ? ft('rChild', { name: p.nick }) : '', R.age && p.age !== 'na' ? ft('rAge', { age: ft('age_' + p.age) }) : ''].filter(Boolean);
    return `<article id="fsReport" tabindex="-1" aria-label="${h(ft('rTitle'))}" dir="${document.dir || 'ltr'}">
      <header><h1>${h(ft('rTitle'))}</h1><p>${h(ft('rPeriod', { from: D(R.from), to: D(R.to) }))}</p>${idl.map(x => `<p>${h(x)}</p>`).join('')}<p class="rdisc">${h(ft('rDisclaimer'))}</p></header>
      ${out.join('')}<footer><p>${h(ft('rMade', { date: D(todayKey()) }))}</p><p>${h(ft('rDisclaimer'))}</p></footer></article>`;
  },
};

/* ---------- on Today: a small card with today's routine (read from this phone only) ---------- */
FS.todayHTML = function () {
  if (!this.enabled()) return '';
  if (!this.loaded) { this.load().then(() => { const c = $('#fsToday'); if (c) c.outerHTML = this.todayHTML(); }); return '<div id="fsToday"></div>'; }
  const p = this.cur(); const head = `<div class="fstc-h"><span class="fsbig" aria-hidden="true">🧩</span><div class="tx"><b>${h(ft('title'))}</b><span class="small">${h(p ? ft('forChild', { name: this.label(p) }) : ft('entrySub'))}</span></div></div>`;
  if (!p) return `<section id="fsToday" class="card fstc" aria-label="${h(ft('title'))}">${head}<button class="btn block" data-act="fs-open">${h(ft('openFs'))}</button></section>`;
  const r = this.todayRoutine(p); const run = r ? this.runToday(p, r) : null; const doneN = run ? run.steps.filter(x => x.s === 'done').length : 0;
  return `<section id="fsToday" class="card fstc" aria-label="${h(ft('title'))}">${head}
    ${r ? `<div class="fsrt"><span class="fsbig" aria-hidden="true">${h(r.icon || '⭐')}</span><div><span class="lbl">${h(ft('todayRoutine'))}</span><b dir="auto">${h(this.rName(r))}</b><span class="small">${h(run ? ft('stepsDone', { done: doneN, all: r.steps.length }) : ft('notStarted'))}</span></div></div>` : ''}
    <div class="fsrow">${r ? `<button class="btn primary" data-act="fs-today-child" data-id="${h(r.id)}">▶ ${h(ft('childView'))}</button>` : ''}<button class="btn" data-act="fs-open">${h(ft('openFs'))}</button></div></section>`;
};

/* ---------- actions ---------- */
Act['fs-today-child'] = async (el) => { const id = el.dataset.id; await FS.open(); if (FS.cur() && FS.cur().routines.some(r => r.id === id)) { FS.startChild(id); FS.fromToday = true; } };
Act['fs-open'] = () => FS.open();
Act['fs-back'] = () => FS.back();
Act['fs-go'] = (el) => FS.go(el.dataset.v, el.dataset.id);
Act['fs-switch'] = (el) => { FS.setActive(el.dataset.id); const p = FS.cur(); UI.toast(ft('switched', { name: FS.label(p) })); FS.go('home'); };
Act['fs-prof-edit'] = (el) => FS.profileSheet(el.dataset.id);
Act['fs-wipe'] = () => FS.wipeAll();
Act['fs-child'] = (el) => FS.startChild(el.dataset.id);
Act['fs-child-exit'] = () => FS.endChild();
Act['fs-cv'] = (el) => FS.cvDo(el.dataset.do);
Act['fs-cat'] = (el) => { FS.cat = el.dataset.v; FS.render(); const b = FS.el.querySelector(`[data-act=fs-cat][data-v="${FS.cat}"]`); if (b) b.focus(); };
Act['fs-act-timer'] = (el) => FS.actTimer(el.dataset.id);
Act['fs-act-reset'] = (el) => { if (FS.timer) { clearInterval(FS.timer); FS.timer = null; } FS.actLeft = null; FS.actFor = el.dataset.id; FS.render(); };
Act['fs-act-skip'] = () => { if (FS.timer) { clearInterval(FS.timer); FS.timer = null; } UI.toast(ft('skipOk')); FS.go('acts'); };
Act['fs-act-tried'] = (el) => {
  const id = el.dataset.id; UI.sheet(ft('tried'), `<div class="field"><label for="fsTNote">${h(ft('triedNote'))}</label><textarea class="input" id="fsTNote" rows="2" maxlength="300" dir="auto"></textarea></div>`,
    [{ label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => { const p = FS.cur(); p.acts.push({ aid: id, date: todayKey(), note: P2.str($('#fsTNote').value, 300) }); if (p.acts.length > 300) p.acts.splice(0, p.acts.length - 300); FS.save(p); UI.toast(ft('triedSaved')); setTimeout(() => FS.go('acts'), 50); } }]);
};
Act['fs-note-new'] = () => FS.noteSheet();
Act['fs-note-edit'] = (el) => FS.noteSheet(el.dataset.id);
Act['fs-mood-new'] = () => FS.moodSheet();
Act['fs-mood-edit'] = (el) => FS.moodSheet(el.dataset.id);
Act['fs-goal-edit'] = (el) => FS.goalSheet(el.dataset.id);
Act['fs-goal-log'] = (el) => FS.goalLogSheet(el.dataset.id);

/* ---------- the flag, and the entry in the Family tab ---------- */
(() => {
  try { const q = new URLSearchParams(location.search).get('fs'); if (q === '1') localStorage.removeItem('himma.fs'); if (q === '0') localStorage.setItem('himma.fs', 'off'); } catch (e) { }
  const _renderFamily = UI.renderFamily;
  UI.renderFamily = function () {
    _renderFamily.apply(this, arguments); if (!FS.enabled()) return;
    const first = $('#s-family .list'); if (first) first.insertAdjacentHTML('beforebegin', `<div class="list fsentry">${this.item({ act: 'fs-open', icon: '<span class="fsemoji" aria-hidden="true">🧩</span>', cls: 'fsic', title: ft('title'), sub: h(ft('entrySub')), end: ICON.chev })}</div>`);
  };
  const _renderToday = UI.renderToday;
  UI.renderToday = function () { _renderToday.apply(this, arguments); const tiles = $('#s-today .tiles'); if (tiles) tiles.insertAdjacentHTML('afterend', FS.todayHTML()); };
  // coming back from Family Support: Today shows the new progress
  const _close = FS.close; FS.close = function () { _close.apply(this, arguments); const c = $('#fsToday'); if (c) c.outerHTML = FS.todayHTML(); };
  window.addEventListener('afterprint', () => document.body.classList.remove('fs-print'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && FS.isOpen() && !UI.sheetOpen) { e.preventDefault(); FS.back(); } });
})();
