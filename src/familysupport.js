/* Himmapod — Learn and play (its old name is Family Support, and it still has that name in the code and in the database: FS. An optional toolkit for parents and carers of children with autism, ADHD or other
   support needs). Picture routines with a one-step-at-a-time Child View, a library of home activities, neutral
   observation notes and mood check-ins, sensory preferences and functional goals, and a printable appointment report.

   PRIVACY: every Family Support record lives only on this device, in its own IndexedDB database
   ("himmapod-family-support"). It is NOT part of Himmapod's main state, so it is never in family sharing, the backup
   file, the AI agent's context, the shared map, URLs or logs. Nothing here makes a network request.
   Browser data can be cleared by the phone or browser, and it is not backed up automatically.

   Approved and on by default (2026-12-13). It can be hidden on a phone with ?fs=0 (localStorage "himma.fs" = "off"); ?fs=1 shows it again.

   TRANSLATIONS: FS_STR and the original caregiver instructions use English and Arabic.
   FS_WORDS and FS_PLAY use all six app languages. */

const FS_STR = {
  en: {
    openFs: 'Open Learn and play', title: 'Learn and play', entrySub: 'Routines, activities and notes for your child. Saved only on this phone.',
    privacy: 'Learn and play is saved only on this phone, in this app. It is not shared with family members, not sent to the AI, and not in Himmapod\'s backup file. If the phone\'s browser data is cleared, it is deleted, and it is not backed up automatically.',
    noStore: 'This browser cannot save Learn and play (private mode?). Anything you add now is lost when you close the app.',
    sameNote: 'This was changed in two places. Both texts are kept.', childGone: 'This child was deleted in another window. Nothing was saved.', saveFail: 'Could not save on this phone.', delFail: 'Could not delete. Nothing was removed. Please try again.',
    back: 'Back', close: 'Close', save: 'Save', cancel: 'Cancel', edit: 'Edit', del: 'Delete', add: 'Add', done: 'Done', start: 'Start', optional: 'optional',
    forChild: 'For: {name}', switchChild: 'Switch child', child: 'Child {n}', noChild: 'No child added yet',
    // the first page: English only, the other languages use the words they already have (FS.tx)
    hAgeQ: 'How old is your child?', hSkip: 'Skip', hAge: 'Age: {age}', hAgeNo: 'Age: not set', hChange: 'Change', hKid: 'For my child', hPar: 'For parents', hMore: 'More', hMoreS: 'Today\'s routine, notes, goals, children',
    hGames: 'Learning games', hGamesS: 'Feelings, words, shapes, numbers', hRout: 'Picture routines', hRoutS: 'The day, one picture at a time', hActs: 'Play ideas', hActsS: 'Easy things to do at home', hLess: 'Short lessons', hLessS: 'How to help your child at home', hSpec: 'When to ask a specialist', hSpecS: 'Signs, and who can help',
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
    delChild: 'Delete this child', delChildQ: 'Delete {name}?', delChildBody: 'This deletes {name}\'s routines, notes, mood check-ins, sensory notes, goals, activity log and own pictures from this phone. It cannot be undone.', deleted: '{name} and all their records were deleted.',
    delAll: 'Delete all Learn and play data', delAllQ: 'Delete all Learn and play data?', delAllBody: 'This deletes every child and every record in Learn and play from this phone. The rest of Himmapod is not changed. It cannot be undone.', delAllDone: 'All Learn and play data was deleted.',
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
    rPeriod: 'Dates: {from} to {to}', rMade: 'Made on {date} with Himmapod, Learn and play.', rChild: 'Child: {name}', rAge: 'Age group: {age}',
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
    delChild: 'احذف هذا الطفل', delChildQ: 'حذف {name}؟', delChildBody: 'سيؤدي هذا إلى حذف روتين {name} وملاحظاته ومتابعات المزاج والملاحظات الحسية والأهداف وسجل الأنشطة والصور الخاصة من هذا الهاتف. لا يمكن التراجع.', deleted: 'تم حذف {name} وكل سجلاته.',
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
// Short, child-facing prompts. Each row follows the same language order.
const FS_WORDS = {
  localOnly: ['No offline voice for this step.','لا يتوفر صوت من دون إنترنت لهذه الخطوة.','اس مرحلے کے لیے آف لائن آواز دستیاب نہیں ہے۔','इस कदम के लिए ऑफ़लाइन आवाज़ उपलब्ध नहीं है।','Walang offline na boses para sa hakbang na ito.','ഈ ഘട്ടത്തിന് ഓഫ്‌ലൈൻ ശബ്ദം ലഭ്യമല്ല.'],
  parents: ['For parents and carers','للأهل ومقدّمي الرعاية','والدین اور دیکھ بھال کرنے والوں کے لیے','माता-पिता और देखभाल करने वालों के लिए','Para sa mga magulang at tagapag-alaga','മാതാപിതാക്കൾക്കും പരിചരിക്കുന്നവർക്കും'],
  parentTools: ['Notes, goals and reports','الملاحظات والأهداف والتقارير','نوٹس، اہداف اور رپورٹس','नोट्स, लक्ष्य और रिपोर्ट','Mga tala, layunin at ulat','കുറിപ്പുകൾ, ലക്ഷ്യങ്ങൾ, റിപ്പോർട്ടുകൾ'],
  private: ['Saved only on this phone','محفوظ على هذا الهاتف فقط','صرف اسی فون پر محفوظ ہے','केवल इस फ़ोन पर सेव है','Dito lang sa telepono naka-save','ഈ ഫോണിൽ മാത്രം സൂക്ഷിക്കുന്നു'],
  count: ['{n} steps','عدد الخطوات {n}','{n} قدم','{n} कदम','{n} hakbang','{n} ഘട്ടങ്ങൾ'],
  turn: ['Your turn','دورك','آپ کی باری','आपकी बारी','Ikaw naman','നിങ്ങളുടെ ഊഴം'],
  together: ['Try it together','جرّبا معاً','مل کر کریں','साथ में करें','Subukan nang magkasama','ഒരുമിച്ച് ശ്രമിക്കാം'],
  cupHint: ['Take turns adding cups.','تناوبا على إضافة الأكواب.','باری باری کپ رکھیں۔','बारी-बारी से कप रखें।','Magsalitan sa pagdagdag ng tasa.','മാറിമാറി കപ്പുകൾ വയ്ക്കാം.'],
  rest: ['Rest as long as you like.','خذ وقتك في الراحة.','جتنی دیر چاہیں آرام کریں۔','जितनी देर चाहो आराम करो।','Magpahinga hangga’t gusto mo.','ഇഷ്ടമുള്ളത്ര സമയം വിശ്രമിക്കാം.'],
  playTogether: ['Start together','ابدآ معاً','مل کر شروع کریں','साथ शुरू करें','Magsimula nang magkasama','ഒരുമിച്ച് തുടങ്ങാം']
};
const fsLocal = row => row[['en','ar','ur','hi','tl','ml'].indexOf(L())] || row[0];
const fsWord = (k, n) => fsLocal(FS_WORDS[k]).replace('{n}', n);
// Four short prompts for the four steps of each activity. Parent directions stay available in full.
const FS_PLAY = {
  cups: [
    'Put out the cups|Turn two cups over|Add one more cup|Build again if you like',
    'ضع الأكواب أمامك|اقلب كوبين|أضف كوباً آخر|ابنِ من جديد إذا أردت',
    'کپ سامنے رکھیں|دو کپ الٹے رکھیں|ایک اور کپ رکھیں|چاہیں تو پھر بنائیں',
    'कप सामने रखो|दो कप उलटे रखो|एक और कप रखो|चाहो तो फिर बनाओ',
    'Ihanda ang mga tasa|Itaob ang dalawang tasa|Magdagdag ng isang tasa|Ulitin kung gusto mo',
    'കപ്പുകൾ എടുക്കാം|രണ്ട് കപ്പ് കമിഴ്ത്താം|ഒരു കപ്പ് കൂടി വയ്ക്കാം|ഇഷ്ടമെങ്കിൽ വീണ്ടും ഉണ്ടാക്കാം'
  ],
  dates: [
    'Sit together|Put one in the bowl|Count together|Try again if you like',
    'اجلسا معاً|ضع واحدة في الوعاء|عُدّا معاً|كرّر إذا أردت',
    'ساتھ بیٹھیں|پیالے میں ایک ڈالیں|مل کر گنیں|چاہیں تو دہرائیں',
    'साथ बैठो|कटोरे में एक डालो|साथ गिनो|चाहो तो फिर करो',
    'Umupo nang magkasama|Maglagay ng isa sa mangkok|Sabay na magbilang|Ulitin kung gusto mo',
    'ഒരുമിച്ച് ഇരിക്കാം|ഒരെണ്ണം പാത്രത്തിൽ ഇടാം|ഒരുമിച്ച് എണ്ണാം|ഇഷ്ടമെങ്കിൽ ആവർത്തിക്കാം'
  ],
  texture: [
    'Fill the basket|Choose one thing|How does it feel?|Put it away if you like',
    'املأ السلة|اختر شيئاً واحداً|ما ملمسه؟|أبعده إذا أردت',
    'ٹوکری بھریں|ایک چیز چنیں|کیسا محسوس ہوتا ہے؟|چاہیں تو ہٹا دیں',
    'टोकरी भरो|एक चीज़ चुनो|कैसा लगता है?|चाहो तो हटा दो',
    'Punuin ang basket|Pumili ng isa|Ano ang pakiramdam?|Itabi kung gusto mo',
    'കൊട്ട നിറയ്ക്കാം|ഒന്ന് തിരഞ്ഞെടുക്കാം|തൊട്ടാൽ എങ്ങനെ തോന്നുന്നു?|ഇഷ്ടമെങ്കിൽ മാറ്റിവയ്ക്കാം'
  ],
  pour: [
    'Put two cups on a tray|Watch how to pour|Pour slowly together|Wipe up together',
    'ضع كوبين على صينية|شاهد كيف نسكب|اسكبا ببطء معاً|امسحا معاً',
    'ٹرے پر دو کپ رکھیں|دیکھیں کیسے انڈیلتے ہیں|مل کر آہستہ ڈالیں|مل کر صاف کریں',
    'ट्रे पर दो कप रखो|देखो कैसे डालते हैं|साथ में धीरे डालो|साथ मिलकर पोंछो',
    'Maglagay ng dalawang tasa sa tray|Tingnan kung paano magsalin|Sabay na magsalin nang dahan-dahan|Sabay na magpunas',
    'ട്രേയിൽ രണ്ട് കപ്പ് വയ്ക്കാം|ഒഴിക്കുന്നത് കാണാം|ഒരുമിച്ച് പതുക്കെ ഒഴിക്കാം|ഒരുമിച്ച് തുടയ്ക്കാം'
  ],
  camel: [
    'Walk like a camel|Tiptoe like a cat|Stop and stand still|Ready to walk again?',
    'امشِ مثل الجمل|امشِ بهدوء مثل القطة|توقف واثبت|هل نمشي من جديد؟',
    'اونٹ کی طرح چلیں|بلی کی طرح دبے پاؤں چلیں|رک کر ساکن کھڑے ہوں|پھر چلیں؟',
    'ऊँट की तरह चलो|बिल्ली की तरह दबे पाँव चलो|रुककर खड़े रहो|फिर चलें?',
    'Lumakad na parang kamelyo|Maglakad nang patiyad tulad ng pusa|Tumigil at huwag gumalaw|Lakad ulit?',
    'ഒട്ടകത്തെപ്പോലെ നടക്കാം|പൂച്ചയെപ്പോലെ വിരൽത്തുമ്പിൽ നടക്കാം|അനങ്ങാതെ നിൽക്കാം|വീണ്ടും നടക്കാമോ?'
  ],
  scarf: [
    'Toss the scarf up|Try to catch it|Take turns|Try your other hand',
    'ارمِ الوشاح للأعلى|حاول التقاطه|تبادلا الأدوار|جرّب اليد الأخرى',
    'اسکارف اوپر اچھالیں|پکڑنے کی کوشش کریں|باری باری کھیلیں|دوسرے ہاتھ سے پکڑیں',
    'स्कार्फ़ उछालो|पकड़ने की कोशिश करो|बारी-बारी से खेलो|दूसरे हाथ से कोशिश करो',
    'Ihagis pataas ang scarf|Subukang saluhin|Magsalitan|Gamitin ang kabilang kamay',
    'സ്കാർഫ് മുകളിലേക്ക് എറിയാം|പിടിക്കാൻ നോക്കാം|മാറിമാറി കളിക്കാം|മറ്റേ കൈ കൊണ്ട് നോക്കാം'
  ],
  socks: [
    'Make a pile of socks|Find a pair|Check the colours|Put the pair in a basket',
    'اجمع الجوارب|ابحث عن جوربين متطابقين|انظر إلى الألوان|ضعهما في السلة',
    'جرابیں جمع کریں|جوڑا ڈھونڈیں|رنگ دیکھیں|جوڑا ٹوکری میں ڈالیں',
    'मोज़े इकट्ठे करो|जोड़ी ढूँढो|रंग देखो|जोड़ी टोकरी में रखो',
    'Tipunin ang mga medyas|Hanapin ang magkapareho|Tingnan ang kulay|Ilagay ang pares sa basket',
    'സോക്സുകൾ കൂട്ടിവയ്ക്കാം|ഒരു ജോഡി കണ്ടെത്താം|നിറങ്ങൾ നോക്കാം|ജോഡി കൊട്ടയിൽ ഇടാം'
  ],
  bag: [
    'Lay out your things|Put them in the bag|Anything left?|Put the bag by the door',
    'ضع أغراضك أمامك|ضعها في الحقيبة|هل بقي شيء؟|ضع الحقيبة قرب الباب',
    'سامان سامنے رکھیں|بیگ میں ڈالیں|کچھ باقی ہے؟|بیگ دروازے کے پاس رکھیں',
    'सामान सामने रखो|बैग में रखो|कुछ बचा है?|बैग दरवाज़े के पास रखो',
    'Ilatag ang mga gamit|Ilagay sa bag|May naiwan ba?|Ilagay ang bag sa tabi ng pinto',
    'സാധനങ്ങൾ നിരത്താം|ബാഗിൽ ഇടാം|എന്തെങ്കിലും ബാക്കിയുണ്ടോ?|ബാഗ് വാതിലിനരികിൽ വയ്ക്കാം'
  ],
  bubbles: [
    'Blow one big bubble|Watch it float|Try small bubbles|Blow out pretend candles',
    'انفخ فقاعة كبيرة|شاهدها تطفو|جرّب فقاعات صغيرة|أطفئ شموعاً خيالية',
    'بڑا بلبلہ بنائیں|اسے اڑتے دیکھیں|چھوٹے بلبلے بنائیں|خیالی موم بتیاں بجھائیں',
    'एक बड़ा बुलबुला बनाओ|उसे उड़ते देखो|छोटे बुलबुले बनाओ|काल्पनिक मोमबत्तियाँ बुझाओ',
    'Gumawa ng malaking bula|Panooring lumutang|Gumawa ng maliliit na bula|Hipan ang kunwaring kandila',
    'വലിയൊരു കുമിള ഊതാം|അത് പറക്കുന്നത് കാണാം|ചെറിയ കുമിളകൾ ഊതാം|മെഴുകുതിരികൾ ഊതിക്കെടുത്തുന്നതായി അഭിനയിക്കാം'
  ],
  colour: [
    'Choose a colour|Look around|Point to a match|Try another colour',
    'اختر لوناً|انظر حولك|أشر إلى اللون نفسه|جرّب لوناً آخر',
    'رنگ چنیں|آس پاس دیکھیں|اسی رنگ کی طرف اشارہ کریں|دوسرا رنگ آزمائیں',
    'रंग चुनो|चारों तरफ़ देखो|उसी रंग की ओर इशारा करो|दूसरा रंग चुनो',
    'Pumili ng kulay|Tumingin sa paligid|Ituro ang kaparehong kulay|Pumili ng ibang kulay',
    'ഒരു നിറം തിരഞ്ഞെടുക്കാം|ചുറ്റും നോക്കാം|അതേ നിറം ചൂണ്ടിക്കാണിക്കാം|മറ്റൊരു നിറം നോക്കാം'
  ],
  draw: [
    'Draw a line|Add a shape|Take turns drawing|Name your picture',
    'ارسم خطاً|أضف شكلاً|تناوبا على الرسم|سمِّ رسمتك',
    'لکیر بنائیں|ایک شکل بنائیں|باری باری بنائیں|تصویر کو نام دیں',
    'एक रेखा खींचो|एक आकार बनाओ|बारी-बारी से बनाओ|चित्र को नाम दो',
    'Gumuhit ng linya|Magdagdag ng hugis|Magsalitan sa pagguhit|Pangalanan ang larawan',
    'ഒരു വര വരയ്ക്കാം|ഒരു രൂപം വരയ്ക്കാം|മാറിമാറി വരയ്ക്കാം|ചിത്രത്തിന് പേരിടാം'
  ],
  road: [
    'Make a road|Build a bridge|Drive the toy car|Where shall we go?',
    'اصنع طريقاً|ابنِ جسراً|حرّك السيارة اللعبة|إلى أين نذهب؟',
    'سڑک بنائیں|پل بنائیں|کھلونا گاڑی چلائیں|کہاں چلیں؟',
    'सड़क बनाओ|पुल बनाओ|खिलौना कार चलाओ|कहाँ चलें?',
    'Gumawa ng daan|Gumawa ng tulay|Paandarin ang laruang kotse|Saan tayo pupunta?',
    'റോഡ് ഉണ്ടാക്കാം|പാലം പണിയാം|കളിപ്പാട്ട കാർ ഓടിക്കാം|നമ്മൾ എവിടെ പോകും?'
  ]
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
  /** Read the newest version and write in one step, so another window cannot save in between. make(newest) gives what is written, or null = write nothing. */
  change(id, make) { let out = null; return this.tx('profiles', 'readwrite', st => { const r = st.get(id); r.onsuccess = () => { out = make(r.result || null); if (out) st.put(out); }; return null; }).then(() => out); },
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

const copyOf = (x) => JSON.parse(JSON.stringify(x));
/** b = what both windows started from, m = mine, t = the other one. Every change of both stays. When both wrote another text in the same box, both texts stay (told = say so). */
function fsMerge(b, m, t, told, key = '') {
  if (sameJSON(m, t) || sameJSON(t, b)) return m; if (sameJSON(m, b)) return t;
  if (isObj(m) && isObj(t)) { b = isObj(b) ? b : {}; const out = {}; new Set([...Object.keys(m), ...Object.keys(t)]).forEach(k => { const im = k in m, it = k in t; if (im && it) out[k] = fsMerge(b[k], m[k], t[k], told, k); else if (im ? !(k in b) || !sameJSON(m[k], b[k]) : !(k in b) || !sameJSON(t[k], b[k])) out[k] = im ? m[k] : t[k]; }); return out; }
  if (Array.isArray(m) && Array.isArray(t)) {
    b = Array.isArray(b) ? b : []; const ids = (a) => a.every(x => isObj(x) && x.id);
    if (ids(m) && ids(t) && ids(b)) {
      const by = (a) => new Map(a.map(x => [x.id, x])), M = by(m), T = by(t), B = by(b), gone = (x) => B.has(x.id) && sameJSON(x, B.get(x.id));
      return [...m.filter(x => T.has(x.id) || !gone(x)).map(x => T.has(x.id) ? fsMerge(B.get(x.id), x, T.get(x.id), told, key) : x), ...t.filter(x => !M.has(x.id) && !gone(x))];
    }
    const left = (a, c) => { const r = c.map(sorted); return a.filter(x => { const i = r.indexOf(sorted(x)); if (i < 0) return true; r.splice(i, 1); return false; }); };   // a without c
    const out = [...left(m, left(b, t)), ...left(left(t, b), left(m, b))]; return key === 'log' ? out.sort((x, y) => String(x.date).localeCompare(String(y.date))) : out;
  }
  if (typeof m === 'string' && typeof t === 'string' && ['helps', 'before', 'noticed', 'after', 'helped', 'note'].includes(key)) { if (t.includes(m)) return t; if (m.includes(t)) return m; told(); return `${t}\n${m}`; }
  return m;
}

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
    try { this.profiles = (await FSDB.all()).sort((a, b) => String(a.created).localeCompare(String(b.created))); this.profiles.forEach(p => this.base.set(p.id, copyOf(p))); this.pid = await FSDB.getMeta('active'); } catch (e) { this.profiles = []; }
    if (!this.cur()) this.pid = this.profiles[0] ? this.profiles[0].id : null;
    this.loaded = true;
  },
  base: new Map(),   // each child as it was last read or saved here: what is different now was changed in this window
  /** Saves the child. Another window may have saved too: both changes stay. true = it is saved. */
  async save(p) {
    p = p || this.cur(); if (p && this.unsaved === p.id) this.unsaved = null; if (!p || !this.profiles.includes(p)) return false; if (!FSDB.db) return true;   // this browser keeps nothing: the page says so at the top
    const was = this.base.get(p.id); let gone = false, both = false;
    try {
      await FSDB.change(p.id, now => {
        const b = this.base.get(p.id); if (!now && b) { gone = true; return null; }
        const all = now && b ? fsMerge(b, copyOf(p), now, () => { both = true; }) : copyOf(p); if (all.runs.length > 300) all.runs = all.runs.slice(-300); adopt(p, copyOf(all)); this.base.set(p.id, copyOf(all)); return all;
      });
    } catch (e) { if (was) this.base.set(p.id, was); else this.base.delete(p.id); UI.toast(ft('saveFail')); return false; }
    if (gone) { this.profiles = this.profiles.filter(x => x !== p); this.base.delete(p.id); if (this.pid === p.id) { this.pid = this.profiles[0]?.id || null; this.clearDrafts(); if (this.isOpen()) this.go('profiles'); } UI.toast(ft('childGone'), 6000); return false; }
    if (both) UI.toast(ft('sameNote'), 6000); return true;
  },
  /** what another window saved meanwhile */
  async fresh() {
    if (!FSDB.db) return; let l; try { l = await FSDB.all(); } catch (e) { return; } const ids = new Set(l.map(x => x.id));
    l.forEach(x => { const p = this.profiles.find(y => y.id === x.id), b = this.base.get(x.id); if (!p) this.profiles.push(x); else if (sameJSON(p, b)) adopt(p, copyOf(x)); else return; this.base.set(x.id, copyOf(x)); });
    this.profiles = this.profiles.filter(p => ids.has(p.id) || !this.base.has(p.id)); if (!this.cur()) this.pid = this.profiles[0]?.id || null;
  },
  /** the only way to change the child: drafts typed for one child are never shown for another */
  setActive(id) { if (id !== this.pid) this.clearDrafts(); this.pid = id; FSDB.setMeta('active', id).catch(() => { }); },
  clearDrafts() {
    this.stopRead(); this.stopTimer(); this.rep = null; this.draft = null; this.cv = null; this.from = ''; this.to = ''; this.cat = ''; this.actLeft = null; this.actFor = null;
    const doc = $('#fsReport'); if (doc) doc.remove(); document.body.classList.remove('fs-print');
  },
  /** for "Delete everything": is anything saved here? Promise<boolean>, never throws */
  hasData() { return FSDB.hasAny().catch(() => false); },
  /** deletes every child, record and draft without asking. Promise<boolean>: true only when it is really gone; false = nothing saved was deleted */
  async wipeSilent() {
    await this.load(); const keep = this.profiles, pid = this.pid;
    this.clearDrafts(); this.profiles = []; this.pid = null; this.unsaved = null; const base = this.base; this.base = new Map();   // first out of memory, so nothing can save a record again meanwhile
    let ok = true; try { await FSDB.wipe(); } catch (e) { ok = false; this.profiles = keep; this.pid = pid; this.base = base; }
    if (this.isOpen()) { this.view = 'profiles'; this.render(); } else if (this.el) this.el.innerHTML = '';
    return ok;
  },
  newProfile(nick, age) {
    const num = this.profiles.reduce((n, x, i) => Math.max(n, x.num || i + 1), 0) + 1;
    const p = { id: uid(), num, nick: P2.str(nick, 30), age: FS_AGES.includes(age) ? age : 'na', stars: true, created: new Date().toISOString(), routines: [], runs: [], notes: [], moods: [], sensory: {}, helps: '', goals: [], acts: [] };
    FS_TEMPLATES.forEach(tp => p.routines.push(this.fromTemplate(tp)));
    return p;
  },
  /** Nobody has to add a child first. A page that needs one gets a child without a name and without an age. It is only in memory until something is really changed. */
  unsaved: null,
  blank() { const p = this.newProfile('', 'na'); p.auto = true; this.profiles.push(p); this.pid = p.id; this.unsaved = p.id; return p; },
  /** the name is only shown when it says something: a nickname, or more than one child */
  named() { const p = this.cur(); return p && p.id !== this.unsaved && (p.nick || this.profiles.length > 1) ? p : null; },
  /** the answer to "How old is your child?", kept with the child in this database only. 'na' = skipped */
  setAge(v) {
    if (!FS_AGES.includes(v)) return; let p = this.cur(); if (!p) p = this.blank(); p.age = v; delete p.auto; this.askAge = false; FSDB.setMeta('active', p.id).catch(() => { }); this.save(p); this.render();
    const b = this.el.querySelector('[data-act=fs-age-ask]'); if (b) b.focus({ preventScroll: true });
  },
  tx(k, old, v) { const s = (FS_STR[L()] || {})[k]; return s == null ? old : ft(k, v); },
  fromTemplate(tp) { return { id: uid(), key: tp.key, icon: tp.icon, name: fl(tp.name), steps: tp.steps.map(([icon, name, mins], i) => ({ id: uid(), tpl: i, icon, name: fl(name), mins: mins || 0 })) }; },
  /** a starting routine the family has not renamed follows the app's language */
  rName(r) { const tp = FS_TEMPLATES.find(x => x.key === r.key); return tp && Object.values(tp.name).includes(r.name) ? fl(tp.name) : r.name; },
  sName(r, s) { const tp = FS_TEMPLATES.find(x => x.key === r.key); const e = tp && s.tpl != null ? tp.steps[s.tpl] : null; return e && Object.values(e[1]).includes(s.name) ? fl(e[1]) : s.name; },

  /* ---------- opening, views and Back ---------- */
  async open(view, arg) {
    if (!this.el) { const d = document.createElement('div'); d.id = 'fsv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', ft('title')); document.body.appendChild(d); this.el = d; }
    this.el.classList.add('show'); document.body.classList.add('fs-open');   // shown at once (Back and focus handling see it open)
    Pro.collapse();
    await this.load(); await this.fresh(); if (!this.isOpen()) return;
    this.go(view || 'home', arg);
  },
  close() { if (!this.el) return; this.direct = ''; this.askAge = false; this.stopRead(); this.stopTimer(); this.cv = null; this.el.classList.remove('show'); document.body.classList.remove('fs-open', 'fs-print'); this.view = 'home'; this.fromToday = false; },
  go(view, arg) {
    this.stopTimer(); if (view !== 'child') this.fromToday = false; if (view !== 'report') document.body.classList.remove('fs-print');
    if (!this.cur() && !['home', 'profiles', 'profile-new'].includes(view)) this.blank(); if (view === 'home') this.direct = ''; else this.askAge = false; if (view === 'lnask') this.askUp = this.view === 'home' ? 'home' : 'parents';
    this.view = view; this.arg = arg; this.render(); this.el.scrollTop = 0;
    setTimeout(() => { const f = this.el.querySelector('[data-focus]') || this.el.querySelector('h1'); if (f) { if (!f.hasAttribute('tabindex') && f.tagName === 'H1') f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) { } } }, 30);
  },
  /** Back inside Family Support: up one level; closes it from the dashboard. Returns false when nothing was done. */
  back() {
    if (!this.isOpen()) return false;
    if (this.direct && this.view === this.direct) { this.close(); return true; }   // opened with its own button on the Family page: Back goes there
    const up = { home: null, profiles: 'home', 'routine-edit': 'routines', child: 'home', act: 'acts', report: 'home', game: 'learn', lnpics: 'learn', lesson: 'parents', lnask: this.askUp }[this.view];
    if (this.view === 'child') { this.endChild(); return true; }
    if (up === null || (up === undefined && this.view === 'home')) { this.close(); return true; }
    this.go(up || 'home'); return true;
  },
  direct: '', askAge: false, askUp: 'parents',
  head(title, opts = {}) {
    const p = this.named(); const who = p ? ft('forChild', { name: this.label(p) }) : '';
    return `<div class="fshead"><button class="iconbtn" data-act="fs-back" aria-label="${h(this.view === 'home' ? ft('close') : ft('back'))}">${this.view === 'home' ? FS_SVG.x : FS_SVG.back}</button><h1>${h(title)}</h1>${p && !opts.noWho ? `<button class="fswho" data-act="fs-go" data-v="profiles" aria-label="${h(ft('switchChild'))}: ${h(this.label(p))}"><span>${h(who)}</span>${Paper.icon('down')}</button>` : ''}</div>`;
  },
  render() {
    if (!this.isOpen()) return; this.stopRead(); const v = this.view;
    this.el.dir = document.dir || 'ltr';
    const html = Learn.view(v) || Lessons.view(v) || (v === 'profiles' ? this.profilesHTML() : v === 'routines' ? this.routinesHTML() : v === 'routine-edit' ? this.routineEditHTML() : v === 'child' ? this.childHTML()
      : v === 'acts' ? this.actsHTML() : v === 'act' ? this.actHTML() : v === 'notes' ? this.notesHTML() : v === 'sensory' ? this.sensoryHTML() : v === 'report' ? this.reportHTML() : this.homeHTML());
    this.el.classList.toggle('child', v === 'child' || v === 'game');
    this.el.innerHTML = (FSDB.mem ? `<div class="alert warn fsnostore" role="alert">${ICON.warn}<div>${h(ft('noStore'))}</div></div>` : '') + html;
    if (v === 'home') {
      const more = this.el.querySelector('.fsparents');
      more.addEventListener('toggle', () => { if (more.open) more.scrollIntoView({ block: 'nearest', behavior: 'instant' }); });
    }
    Pro.paintChip();
    if (v === 'routine-edit') this.bindRoutineEdit(); if (v === 'sensory') this.bindSensory(); if (v === 'report') this.bindReport(); if (v === 'notes') this.bindNotes();
  },

  // Acknowledgements stay in the page, away from the buttons. Navigation removes them.
  notice(message, after = '.fshead') {
    const target = this.isOpen() && this.el.querySelector(after);
    if (!target) return;
    this.el.querySelector('.fsnotice')?.remove();
    const note = document.createElement('p');
    note.className = 'fsnotice'; note.setAttribute('role', 'status');
    target.after(note); note.textContent = message;
  },

  /* ---------- dashboard ---------- */
  todayRoutine(p) {
    const hr = new Date().getHours(); const key = hr < 11 ? 'morning' : hr < 18 ? 'after' : 'bed';
    return p.routines.find(r => r.key === key) || p.routines[0] || null;
  },
  runToday(p, r) { const tk = todayKey(); return p.runs.slice().reverse().find(x => x.rid === r.id && x.date === tk) || null; },

  // Saved pictures are still the same editor values. Only their presentation changes.
  picture(icon, size) {
    const known = FS_ICONS.some(([value]) => value === icon);
    return Paper.art(known ? icon : '⭐', size);
  },
  routineArt(r, size) {
    const original = FS_TEMPLATES.find(t => t.key === r.key && t.icon === r.icon);
    if (original) return Paper.art(({ morning: 'school', after: 'pack', bed: 'moon' })[r.key], size);
    return this.picture(r.icon, size);
  },
  homeHTML() {
    const p = this.cur(), r = p && p.id !== this.unsaved && this.todayRoutine(p), run = r && this.runToday(p, r), named = this.named(), ask = !p || p.auto || this.askAge;
    const steps = run ? ft('stepsDone', { done: run.steps.filter(s => s.s === 'done').length, all: r.steps.length })
      : r && (r.steps.length === 1 ? ft('stepOf', { n: 1, all: 1 }) : fsWord('count', r.steps.length));
    const tool = (act, icon, title) => `<button class="fstool" data-act="${act}">${Paper.icon(icon)}<span>${h(title)}</span>${Paper.icon('go')}</button>`, go = v => `fs-go" data-v="${v}`;
    const row = (v, icon, k, old) => `<button data-act="fs-go" data-v="${v}">${Tiles.icon(icon)}<span><b>${h(this.tx(k, old))}</b>${this.tx(k + 'S') ? `<small>${h(this.tx(k + 'S'))}</small>` : ''}</span></button>`;
    const age = ask ? `<h2 class="fsh" id="fsAgeQ">${h(this.tx('hAgeQ', ft('ageBand')))}</h2><div class="fsages" role="group" aria-labelledby="fsAgeQ">${FS_AGES.map(a => `<button data-act="fs-age" data-v="${a}"${this.askAge && p && p.age === a ? ' aria-pressed="true"' : ''}>${h(a !== 'na' ? ft('age_' + a) : this.askAge ? ft('age_na') : this.tx('hSkip', fsLocal(LN_TXT.skip)))}</button>`).join('')}</div>`
      : `<div class="fsageline">${named ? `<button class="fswho" data-act="fs-go" data-v="profiles" aria-label="${h(ft('switchChild'))}: ${h(this.label(named))}"><span>${h(ft('forChild', { name: this.label(named) }))}</span>${Paper.icon('down')}</button>` : ''}<button class="fsagebtn" data-act="fs-age-ask"><span>${h(p.age === 'na' ? this.tx('hAgeNo', ft('ageBand')) : this.tx('hAge', ft('age_' + p.age), { age: ft('age_' + p.age) }))}</span><b>${h(this.tx('hChange', ft('edit')))}</b></button></div>`;
    return `<div class="fshome fsfirst">
      <div class="fshead"><button class="iconbtn" data-act="fs-back" aria-label="${h(ft('back'))}">${FS_SVG.back}</button><h1>${h(ft('title'))}</h1></div>
      ${age}
      <h2 class="fsh">${h(this.tx('hKid', fsLocal(LN_TXT.title)))}</h2><div class="fsrows">${row('learn', 'face', 'hGames', fsLocal(LN_TXT.sub))}${row('routines', 'plan', 'hRout', ft('tRoutines'))}${row('acts', 'support', 'hActs', ft('tActs'))}</div>
      <h2 class="fsh">${h(this.tx('hPar', fsWord('parents')))}</h2><div class="fsrows">${row('parents', 'intellectual', 'hLess', fsLocal(LS_TXT.title))}${row('lnask', 'medical', 'hSpec', fsLocal(LS_TXT.sT))}</div>
      <details class="fsparents fspanel"><summary><span class="fssquare">${Paper.icon('people')}</span><span><strong>${h(this.tx('hMore', fsWord('parentTools')))}</strong>${this.tx('hMoreS') ? `<small>${h(this.tx('hMoreS'))}</small>` : ''}</span>${Paper.icon('go')}</summary>
        ${r ? `<section aria-labelledby="fsTodayH" class="fstoday"><div class="fscopy"><small id="fsTodayH">${h(ft('todayRoutine'))}</small><h2 dir="auto">${h(this.rName(r))}</h2><p>${h(steps)}</p>
          <button class="btn primary" data-act="fs-child" data-id="${h(r.id)}">${h(ft('start'))}${Paper.icon('next')}</button></div>${this.routineArt(r, 'var(--fs-hero)')}</section>` : ''}
        <div class="fsquick fstools">
          ${tool('fs-note-new', 'add', ft('qNote'))}${tool(go('notes'), 'file', ft('tNotes'))}${tool(go('sensory'), 'heart', ft('tSensory'))}${tool(go('report'), 'calendar', ft('qReport'))}
          ${r ? tool(go('routine-edit') + `" data-id="${h(r.id)}`, 'tune', ft('editRoutine')) : ''}
          ${tool('fs-talk', 'talk', t('tBoard'))}${tool(go('profiles'), 'people', ft('tProfiles'))}
        </div>
      </details>
      <details class="fsprivate"><summary>${Paper.icon('lock')}${h(fsWord('private'))}</summary><p>${h(ft('privacy'))}</p></details>
    </div>`;
  },

  /* ---------- children (profiles) ---------- */
  profilesHTML() {
    const list = this.profiles.filter(p => p.id !== this.unsaved);
    return `${this.head(ft('profiles'), { noWho: true })}
      ${list.length ? `<div class="list">${list.map((p, i) => `<div class="fsprof ${p.id === this.pid ? 'on' : ''}"><button class="fspick" data-act="fs-switch" data-id="${h(p.id)}" aria-pressed="${p.id === this.pid}" aria-label="${h(ft('switchTo', { name: this.label(p, i) }))}"><span class="fsav" aria-hidden="true">${h((this.label(p, i)[0] || '?').toUpperCase())}</span><span class="tx"><b dir="auto">${h(this.label(p, i))}</b><span class="sub">${h(ft('age_' + p.age))}${p.id === this.pid ? ' · ' + h(ft('active')) : ''}</span></span></button><button class="btn sm" data-act="fs-prof-edit" data-id="${h(p.id)}">${h(ft('edit'))}</button></div>`).join('')}</div>` : `<section class="fswelcome">${Paper.art('school', 'min(215px,60vw)')}<h2>${h(ft('noChild'))}</h2><p>${h(ft('entrySub'))}</p></section>`}
      <button class="btn primary block" data-act="fs-prof-edit" data-focus style="margin-top:12px">＋ ${h(ft('addChild'))}</button>
      ${list.length ? `<button class="btn block danger-o" data-act="fs-wipe" style="margin-top:22px">${h(ft('delAll'))}</button>` : ''}
      ${noteBox(fsWord('private'), h(ft('privacy')))}`;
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
        if (p) { p.nick = P2.str(nick, 30); p.age = age; p.stars = stars; delete p.auto; this.save(p); }
        else { if (this.unsaved) { this.profiles = this.profiles.filter(x => x.id !== this.unsaved); this.unsaved = null; } const np = this.newProfile(nick, age); np.stars = stars; this.profiles.push(np); this.setActive(np.id); this.save(np); }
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
      <div class="list">${p.routines.map(r => { const used = p.runs.some(x => x.rid === r.id && x.date === tk); return `<div class="fsroutine">${this.routineArt(r,68)}<div class="tx"><b dir="auto">${h(this.rName(r))}</b><span class="sub">${h(r.steps.length === 1 ? ft('stepOf', { n: 1, all: 1 }) : fsWord('count', r.steps.length))}${used ? ' · ' + h(ft('usedToday')) : ''}</span></div><div class="acts"><button class="btn sm primary" data-act="fs-child" data-id="${h(r.id)}" aria-label="${h(ft('start'))} ${h(ft('childView'))}: ${h(this.rName(r))}">${h(ft('start'))}</button><button class="btn sm" data-act="fs-go" data-v="routine-edit" data-id="${h(r.id)}" aria-label="${h(ft('edit'))}: ${h(this.rName(r))}">${h(ft('edit'))}</button></div></div>`; }).join('')}</div>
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
      <ol class="fssteps">${d.steps.map((s, i) => `<li class="fsstep" data-i="${i}"><div class="fsstep-h"><span class="fsbig" aria-hidden="true">${this.picture(s.icon,40)}</span><b>${h(ft('step'))} ${i + 1}</b>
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
    $$('#fsv .fsstep [data-sf=icon]').forEach(sel => sel.addEventListener('change', () => { const li = sel.closest('.fsstep'); li.querySelector('.fsbig').innerHTML = this.picture(sel.value,40); }));
    $('#fsAddStep').addEventListener('click', () => { read(); d.steps.push({ id: uid(), icon: '⭐', name: '', mins: 0 }); redraw(`#fsSN${d.steps.length - 1}`); });
    $('#fsRSave').addEventListener('click', () => {
      // the draft itself is not touched here: after an error every step on the screen can still be corrected
      read(); const name = P2.str(d.name, 40); const steps = d.steps.map(s => ({ id: s.id, tpl: s.tpl, icon: s.icon, name: P2.str(s.name, 40), mins: s.mins })).filter(s => s.name);
      if (!name) { UI.toast(ft('needName')); $('#fsRName').focus(); return; } if (!steps.length) { UI.toast(ft('needStep')); ($('#fsSN0') || $('#fsAddStep')).focus(); return; }
      const p = this.cur(); const clean = { id: d.id, key: d.key, icon: d.icon, name, steps }; const i = p.routines.findIndex(x => x.id === d.id);
      if (i >= 0) p.routines[i] = clean; else p.routines.push(clean); const done = this.save(p); this.draft = null; this.go('routines'); done.then(ok => { if (ok && this.view === 'routines') this.notice(ft('saved')); });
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
  startPlay(id) {
    const a = FS_ACTS.find(x => x.id === id);
    if (!a || this.view !== 'act' || this.arg !== id) return;
    // Guided play is transient. Only a carer pressing “We tried it” can add to the log.
    const timed = !!this.timer && this.actFor === a.id;
    this.cv = { aid: a.id, i: 0, pause: false, end: false, timed };
    this.go('child');
    if (timed) this.actTimer(a.id);
  },
  endChild() { const aid = this.cv && this.cv.aid; this.cv = null; if (aid) { this.go('act', aid); return; } if (this.fromToday) { this.fromToday = false; this.close(); return; } this.go(this.direct === 'routines' ? 'routines' : 'home'); },   // started from Today: back to Today
  cvRun() { const p = this.cur(); return p && this.cv ? p.runs.find(x => x.id === this.cv.run) : null; },

  childHTML() {
    const p = this.cur(), c = this.cv;
    const a = c && FS_ACTS.find(x => x.id === c.aid);
    const r = c && p.routines.find(x => x.id === c.rid);
    if (!r && !a) return this.homeHTML();
    const name = a ? fl(a.name) : this.rName(r);
    const prompts = a ? fsLocal(FS_PLAY[a.id]).split('|') : [];
    const n = a ? prompts.length : r.steps.length;
    const s = r && r.steps[c.i], nx = r && r.steps[c.i + 1];
    const run = this.cvRun();
    const stars = p.stars !== false && run ? run.steps.filter(x => x.s === 'done').length : 0;
    const header = `<div class="fsbar fscv-nav">
        <button class="fsexit fsback" data-act="fs-child-exit">${Paper.icon('back')}${h(ft('back'))}</button><b dir="auto">${h(name)}</b>
        <button class="fsread" data-act="fs-read" aria-label="${h(t('listen'))}">${Paper.icon('sound')}</button>
      </div>`;
    if (c.end || c.pause) {
      const title = c.pause ? ft('breakTitle') : ft('finishTitle');
      const note = c.pause ? fsWord('rest') : stars ? ft('finishStars', { n: stars }) : ft('finishBody');
      return `<div class="fscv">${header}<div class="fscv-card ${c.pause ? 'brk' : 'fin'}" role="status">
          ${Paper.art(c.pause ? 'rest' : 'hand', 'min(302px,76vw,39dvh)')}
          <h1 tabindex="-1" data-focus>${h(title)}</h1><p>${h(note)}</p></div>
        <button class="btn primary block fscv-big" ${c.pause ? 'data-act="fs-cv" data-do="ready"' : 'data-act="fs-child-exit"'}>
          ${h(ft(c.pause ? 'ready' : 'done'))}${Paper.icon(c.pause ? 'next' : 'yes')}</button></div>`;
    }
    const title = a ? prompts[c.i] : this.sName(r,s);
    const timer = a && c.timed ? `<div class="fscv-timer"><span id="fsTime" aria-live="off">${this.fmtLeft(this.actLeft)}</span><button class="btn sm" data-act="fs-act-timer" data-id="${a.id}">${h(this.timer ? ft('timerPause') : ft('timerStart'))}</button></div>` : s && s.mins ? `<div class="fscv-timer"><span id="fsTime" aria-live="off">${this.fmtLeft(c.left != null ? c.left : s.mins * 60)}</span><button class="btn sm" data-act="fs-cv" data-do="timer">${h(c.ticking ? ft('timerPause') : ft('timerStart'))}</button></div>` : '';
    const count = ft('stepOf', { n: c.i + 1, all: n });
    const segments = Math.min(n, 14), current = Math.floor(c.i * segments / n);
    const track = Array.from({ length: segments }, (_, j) => `<i class="${j < current ? 'past' : j === current ? 'on' : ''}"></i>`).join('');
    const cue = a && c.i === 2 && a.id === 'cups'
      ? `${Paper.icon('people')}<div><small>${h(fsWord('together'))}</small><b>${h(fsWord('cupHint'))}</b></div>`
      : (a ? c.i + 1 < n : nx)
        ? `${a ? Paper.icon('people') : this.picture(nx.icon,57)}<div><small>${h(ft('next'))}</small><b dir="auto">${h(a ? prompts[c.i+1] : this.sName(r,nx))}</b></div>`
        : `${Paper.icon('flag')}<b>${h(ft('lastStep'))}</b>`;
    return `<div class="fscv${a ? ' fsplaying' : ''}">${header}
      <div class="fscv-top"><span>${h(count)}</span><span class="fstrack" aria-hidden="true">${track}</span>
        ${stars ? `<span class="fsstars">⭐ ${stars}</span>` : ''}
        ${c.i ? `<button class="fsprev" data-act="fs-cv" data-do="prev" title="${h(ft('cvBackStep'))}" aria-label="${h(ft('cvBackStep'))}">${Paper.icon('back')}</button>` : ''}</div>
      <div class="fscv-card${timer ? ' fstimed' : ''}">
        <span class="fscv-now">${h(a ? fsWord('turn') : ft('now'))}</span>
        <h1 dir="auto" tabindex="-1" data-focus>${h(title)}</h1>
        ${a ? Paper.art(a.id,'var(--fs-action)', c.i) : this.picture(s.icon,'var(--fs-action)')}${timer}
      </div>
      <div class="fscv-next">${cue}</div>
      <div class="fscv-btns">
        <button class="fscv-b ok" data-act="fs-cv" data-do="done">${Paper.icon('yes')}${h(ft('cvDone'))}</button>
        <button class="fscv-b brk" data-act="fs-cv" data-do="break">${Paper.icon('pause')}${h(ft('cvBreak'))}</button>
        <button class="fscv-b" data-act="fs-cv" data-do="skip">${Paper.icon('skip')}${h(ft('cvSkip'))}</button>
      </div></div>`;
  },
  stopRead() {
    if (!this.reading) return;
    const button = this.reading; this.reading = null;
    button.setAttribute('aria-label', t('listen')); button.innerHTML = Paper.icon('sound');
    Speech.stop();
  },
  readStep(button, quiet) {   // quiet: read by itself, so a missing voice is not announced each time
    const own = { game: Learn, lesson: Lessons }[this.view];   // these pages say what to read
    if (!(own || this.view === 'child') || !this.isOpen()) return;
    const show = on => {
      button.setAttribute('aria-label', t(on ? 'stop' : 'listen'));
      button.innerHTML = Paper.icon(on ? 'pause' : 'sound');
    };
    if (this.reading) { this.stopRead(); show(false); return; }
    const text = own ? own.speech() : this.el.querySelector('.fscv-card h1')?.textContent;
    if (!text) return;
    this.el.querySelector('.fsnotice')?.remove();
    const finished = () => { if (this.reading === button) { this.reading = null; show(false); } };
    // Child screens use only device speech. Never pass a step to the assistant or natural voice.
    Speech.stop();
    this.reading = button; show(true);
    const missing = () => {
      if (this.reading !== button) return;
      finished(); if (!quiet) this.notice(fsWord('localOnly'), '.fscv-nav');
    };
    const promptLang = own ? L() : this.cv?.aid && !this.cv.pause && !this.cv.end && L();
    const lang = promptLang ? (promptLang === 'tl' ? 'fil' : promptLang) : speechTag(text).split('-')[0];
    if (window.HimmaAndroid) {
      if (!Speech.localStep) missing();
      else Speech.localStep(text, lang, finished, missing);
      return;
    }
    try {
      if (Mic.active) {
        if (!Mic.rec?.abort) { missing(); return; }
        Mic.rec.onresult = null;
        Mic.rec.abort();
      }
      const voice = window.speechSynthesis.getVoices().find(v => v.localService &&
        (v.lang.toLowerCase().startsWith(lang) || (lang === 'fil' && v.lang.toLowerCase().startsWith('tl'))));
      if (voice) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = voice.lang; u.voice = voice; u.rate = .9;
        u.onend = finished; u.onerror = missing;
        window.speechSynthesis.speak(u); return;
      }
    } catch (e) { /* The browser has no usable local voice. */ }
    missing();
  },
  fmtLeft(sec) { sec = Math.max(0, Math.round(sec)); return sec === 0 ? ft('timeUp') : `${Math.floor(sec / 60)}:${pad(sec % 60)}`; },
  stopTimer() { if (this.timer) { clearInterval(this.timer); this.timer = null; } if (this.cv) this.cv.ticking = false; },
  cvDo(what) {
    const p = this.cur(), c = this.cv;
    if (!c || this.view !== 'child' || c.end) return;
    if (what === 'done' || what === 'skip') {
      const now = performance.now();
      if (now - (c.lastAdvance ?? -Infinity) < 300) return;
      c.lastAdvance = now;
    }
    if (c.aid) {
      if (what === 'break') { this.stopTimer(); c.pause = true; }
      else if (what === 'ready') c.pause = false;
      else if (what === 'prev') c.i = Math.max(0, c.i - 1);
      else if (what === 'done' || what === 'skip') {
        if (c.i + 1 >= fsLocal(FS_PLAY[c.aid]).split('|').length) { this.stopTimer(); c.end = true; }
        else c.i++;
      }
      this.render(); this.focusFirst();
      return;
    }
    const r = p.routines.find(x => x.id === c.rid); const run = this.cvRun(); if (!r || !run) return;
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
  focusFirst() { this.el.scrollTop = 0; setTimeout(() => { const f = this.el.querySelector('[data-focus]'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } }, 30); },

  /* ---------- activities ---------- */
  actsHTML() {
    const cat = this.cat; const list = FS_ACTS.filter(a => !cat || a.cat === cat); const p = this.cur();
    return `${this.head(ft('acts'))}<p class="muted">${h(ft('actIntro'))}</p>
      <div class="chips fscats" role="group" aria-label="${h(ft('acts'))}"><button class="chip ${!cat ? 'on' : ''}" data-act="fs-cat" data-v="" aria-pressed="${!cat}" data-focus>${h(ft('allCats'))}</button>${FS_CATS.map(c => `<button class="chip ${cat === c ? 'on' : ''}" data-act="fs-cat" data-v="${c}" data-c="${c}" aria-pressed="${cat === c}">${Paper.art(FS_ACTS.find(x => x.cat === c)?.id, 44)}<span>${h(ft('cat_' + c))}</span></button>`).join('')}</div>
      <div class="fsacts">${list.map(a => `<button class="fsact" data-c="${a.cat}" data-act="fs-go" data-v="act" data-id="${a.id}">${Paper.art(a.id, 'min(114px,28vw)')}<span class="tx"><b dir="auto">${h(fl(a.name))}</b><span class="sub">${h(ft('cat_' + a.cat))} · ${h(ft('minShort', { n: a.mins }))}</span></span></button>`).join('')}</div>
      <h2 class="lbl" style="margin-top:18px">${h(ft('actLog'))}</h2>
      ${p.acts.length ? `<ul class="fslog">${p.acts.slice(-8).reverse().map(x => { const a = FS_ACTS.find(y => y.id === x.aid); return `<li><b>${h(fmtDate(x.date, { abs: true }))}</b> · ${a ? h(fl(a.name)) : ''}${x.note ? ` · <span dir="auto">${h(x.note)}</span>` : ''}</li>`; }).join('')}</ul>` : `<p class="small">${h(ft('noActLog'))}</p>`}`;
  },
  actHTML() {
    const a = FS_ACTS.find(x => x.id === this.arg) || FS_ACTS[0]; const steps = fl(a.steps); const mat = fl(a.mat); const sup = a.sup ? fl(a.sup) : '';
    return `${this.head(fl(a.name))}
      <div class="fsacth fspanel">${Paper.art(a.id,'min(124px,30vw)')}<div><strong>${h(ft('cat_' + a.cat))}</strong><p>${h(ft('about', { n: a.mins }))}</p></div></div>
      <h2 class="lbl">${h(ft('materials'))}</h2><ul class="fsul">${mat.map(m => `<li>${h(m)}</li>`).join('')}</ul>
      ${sup ? `<div class="alert warn" role="note">${ICON.info}<div><b>${h(ft('supervision'))}</b><div>${h(sup)}</div></div></div>` : ''}
      <button class="btn primary block fsplay" data-act="fs-play" data-id="${a.id}">${h(fsWord('playTogether'))}${Paper.icon('next')}</button>
      <details class="fsdirections fspanel"><summary>${h(ft('howTo'))}${Paper.icon('down')}</summary><ol class="fsol">${steps.map(m => `<li>${h(m)}</li>`).join('')}</ol></details>

      <div class="alert info">${ICON.info}<div><b>${h(ft('simpler'))}</b><div>${h(fl(a.simpler))}</div></div></div>
      <div class="fscv-timer act"><span id="fsTime">${this.fmtLeft(this.actLeft != null && this.actFor === a.id ? this.actLeft : a.mins * 60)}</span><button class="btn sm" data-act="fs-act-timer" data-id="${a.id}">${h(this.timer ? ft('timerPause') : ft('timerStart'))}</button><button class="btn sm" data-act="fs-act-reset" data-id="${a.id}">${h(ft('timerReset'))}</button></div>
      <div class="fsrow" style="margin-top:14px"><button class="btn primary" data-act="fs-act-tried" data-id="${a.id}">${Paper.icon('yes')} ${h(ft('tried'))}</button><button class="btn" data-act="fs-act-skip">${h(ft('skipAct'))}</button></div>`;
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
      <div class="fsrow"><button class="btn primary" data-act="fs-note-new" data-focus>${Paper.icon('add')} <span>${h(ft('addNote'))}</span></button><button class="btn" data-act="fs-mood-new">${Paper.icon('heart')} <span>${h(ft('addMood'))}</span></button></div>
      <div class="fsrange"><div class="field"><label for="fsFrom">${h(ft('from'))}</label><input class="input" type="date" id="fsFrom" value="${from}" max="${to}"></div><div class="field"><label for="fsTo">${h(ft('to'))}</label><input class="input" type="date" id="fsTo" value="${to}" min="${from}"></div></div>
      ${items.length ? `<div class="fsnotes">${items.map(x => x.k === 'note' ? `<article class="card fsnote"><div class="fsnote-h"><span class="tag">${Paper.icon('file')} ${h(ft('observation'))}</span><span class="small">${h(fmtDate(x.date, { abs: true }))} · ${h(fmtTime(x.time))}</span><span class="sp"></span><button class="btn sm" data-act="fs-note-edit" data-id="${h(x.id)}">${h(ft('edit'))}</button></div>${line(ft('qBefore'), x.before)}${line(ft('qNoticed'), x.noticed)}${line(ft('qAfter'), x.after)}${line(ft('qHelped'), x.helped)}</article>`
        : `<article class="card fsnote"><div class="fsnote-h"><span class="tag">${Paper.art((FS_MOODS.find(m => m[0] === x.mood) || ['', '🙂'])[1],35)} ${h(ft('moodCheck'))}: ${h(ft('m_' + x.mood))}</span><span class="small">${h(fmtDate(x.date, { abs: true }))} · ${h(fmtTime(x.time))}</span><span class="sp"></span><button class="btn sm" data-act="fs-mood-edit" data-id="${h(x.id)}">${h(ft('edit'))}</button></div>${x.note ? `<p dir="auto">${h(x.note)}</p>` : ''}</article>`).join('')}</div>` : `<div class="card flat empty"><b>${h(ft('noNotes'))}</b></div>`}`;
  },
  bindNotes() {
    const upd = () => { const f = $('#fsFrom').value, t2 = $('#fsTo').value; if (isKey(f)) this.from = f; if (isKey(t2)) this.to = t2; if (this.from > this.to) [this.from, this.to] = [this.to, this.from]; this.render(); };
    $('#fsFrom').addEventListener('change', upd); $('#fsTo').addEventListener('change', upd);
  },
  nowHM() { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; },
  noteSheet(id) {
    if (!this.cur()) this.blank();
    const p = this.cur(); const n = id ? p.notes.find(x => x.id === id) : null; const ta = (k, q) => `<div class="field"><label for="fsN_${k}">${h(q)}</label><textarea class="input" id="fsN_${k}" rows="2" maxlength="1000" dir="auto">${h(n ? n[k] : '')}</textarea></div>`;
    UI.sheet(n ? ft('edit') : ft('addNote'), `<p class="small">${h(ft('noteHelp'))}</p>
      <div class="fsrange"><div class="field"><label for="fsNDate">${h(ft('date'))}</label><input class="input" type="date" id="fsNDate" value="${n ? n.date : todayKey()}" max="${todayKey()}"></div><div class="field"><label for="fsNTime">${h(ft('time'))}</label><input class="input" type="time" id="fsNTime" value="${n ? n.time : this.nowHM()}"></div></div>
      ${ta('before', ft('qBefore'))}${ta('noticed', ft('qNoticed'))}${ta('after', ft('qAfter'))}${ta('helped', ft('qHelped'))}`,
      [...(n ? [{ label: ft('del'), cls: 'danger', onClick: () => { setTimeout(() => this.confirmDel(ft('delNoteQ'), () => { p.notes = p.notes.filter(x => x.id !== n.id); this.save(p); this.go('notes'); }), 250); } }] : []), { label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => {
        const v = {}; ['before', 'noticed', 'after', 'helped'].forEach(k => { v[k] = $('#fsN_' + k).value.trim(); }); if (!Object.values(v).some(Boolean)) { UI.toast(ft('needOne')); return false; }
        const date = isKey($('#fsNDate').value) ? $('#fsNDate').value : todayKey(); const time = P2.time($('#fsNTime').value) || this.nowHM();
        if (n) Object.assign(n, v, { date, time }); else p.notes.push({ id: uid(), date, time, ...v });
        const done = this.save(p); setTimeout(async () => { const ok = await done; if (this.cur() !== p) return; if (this.view === 'notes' || !n) { this.go('notes'); if (ok) this.notice(ft('saved')); } }, 50);
      } }]);
  },
  moodSheet(id) {
    const p = this.cur(); const m = id ? p.moods.find(x => x.id === id) : null; let mood = m ? m.mood : '';
    UI.sheet(ft('addMood'), `<div class="fsrange"><div class="field"><label for="fsMDate">${h(ft('date'))}</label><input class="input" type="date" id="fsMDate" value="${m ? m.date : todayKey()}" max="${todayKey()}"></div><div class="field"><label for="fsMTime">${h(ft('time'))}</label><input class="input" type="time" id="fsMTime" value="${m ? m.time : this.nowHM()}"></div></div>
      <span class="lbl" id="fsMoodL">${h(ft('mood'))}</span><div class="fsmoods" role="radiogroup" aria-labelledby="fsMoodL">${FS_MOODS.map(([k, e]) => `<button class="fsmood ${k === mood ? 'on' : ''}" role="radio" aria-checked="${k === mood}" data-v="${k}">${Paper.art(e,55)}${h(ft('m_' + k))}</button>`).join('')}</div>
      <div class="field" style="margin-top:10px"><label for="fsMNote">${h(ft('moodNote'))}</label><textarea class="input" id="fsMNote" rows="2" maxlength="500" dir="auto">${h(m ? m.note : '')}</textarea></div>`,
      [...(m ? [{ label: ft('del'), cls: 'danger', onClick: () => { setTimeout(() => this.confirmDel(ft('delMoodQ'), () => { p.moods = p.moods.filter(x => x.id !== m.id); this.save(p); this.go('notes'); }), 250); } }] : []), { label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => {
        if (!mood) { UI.toast(ft('mood')); return false; }
        const date = isKey($('#fsMDate').value) ? $('#fsMDate').value : todayKey(); const time = P2.time($('#fsMTime').value) || this.nowHM(); const note = $('#fsMNote').value.trim();
        if (m) Object.assign(m, { mood, date, time, note }); else p.moods.push({ id: uid(), mood, date, time, note });
        const done = this.save(p); setTimeout(async () => { const ok = await done; if (this.cur() !== p) return; this.go('notes'); if (ok) this.notice(ft('saved')); }, 50);
      } }]);
    $$('.fsmood').forEach(b => b.addEventListener('click', () => { mood = b.dataset.v; $$('.fsmood').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); }));
  },
  confirmDel(q, fn) { UI.sheet(q, '', [{ label: ft('cancel') }, { label: ft('del'), cls: 'danger', onClick: () => { fn(); } }]); },

  /* ---------- sensory preferences and goals ---------- */
  sensoryHTML() {
    const p = this.cur(); const sv = p.sensory || {}; const ta = (area, k) => `<div class="field"><label for="fsS_${area}_${k}">${h(ft(k === 'likes' ? 'likes' : k === 'avoids' ? 'avoids' : 'notTried'))}</label><textarea class="input" id="fsS_${area}_${k}" data-area="${area}" data-k="${k}" rows="2" maxlength="600" dir="auto">${h(((sv[area] || {})[k] || []).join('\n'))}</textarea></div>`;
    return `${this.head(ft('tSensory'))}
      <h2 class="lbl">${h(ft('sensory'))}</h2><p class="small">${h(ft('sensIntro'))}</p>
      ${FS_SENSES.map(([a, e]) => `<details class="card fssense" ${Object.keys(sv[a] || {}).some(k => (sv[a][k] || []).length) ? 'open' : ''}><summary>${Paper.icon(({ sound:'sound', light:'sun', touch:'stop', move:'next', tastesmell:'heart', places:'people' })[a])}<span>${h(ft('s_' + a))}</span>${Paper.icon('down')}</summary>${ta(a, 'likes')}${ta(a, 'avoids')}${ta(a, 'nottried')}</details>`).join('')}
      <div class="field"><label for="fsHelps">${h(ft('helps'))}</label><textarea class="input" id="fsHelps" rows="3" maxlength="1500" dir="auto" placeholder="${h(ft('helpsPh'))}">${h(p.helps || '')}</textarea></div>
      <button class="btn primary block" id="fsSensSave">${h(ft('save'))}</button>
      <h2 class="lbl" style="margin-top:22px">${h(ft('goals'))}</h2><p class="small">${h(ft('goalsIntro'))}</p>
      ${p.goals.length ? p.goals.map(g => `<article class="card fsgoal"><div class="fsnote-h"><b dir="auto">${Paper.icon('flag')} ${h(g.title)}</b><span class="sp"></span><button class="btn sm" data-act="fs-goal-edit" data-id="${h(g.id)}">${h(ft('edit'))}</button></div>
        ${g.log.length ? `<ul class="fslog">${g.log.slice().reverse().map(x => `<li><b>${h(fmtDate(x.date, { abs: true }))}</b> · <span dir="auto">${h(x.note)}</span></li>`).join('')}</ul>` : ''}
        <button class="btn sm" data-act="fs-goal-log" data-id="${h(g.id)}">＋ ${h(ft('progressNote'))}</button></article>`).join('') : `<p class="small">${h(ft('noGoals'))}</p>`}
      <button class="btn block" data-act="fs-goal-edit" style="margin-top:10px">＋ ${h(ft('addGoal'))}</button>`;
  },
  bindSensory() {
    const first = this.el.querySelector('.fssense summary'); if (first) first.setAttribute('data-focus', '');
    $('#fsSensSave').addEventListener('click', async () => {
      const p = this.cur(); const sv = {};
      $$('#fsv textarea[data-area]').forEach(t2 => { const items = t2.value.split('\n').map(x => x.trim()).filter(Boolean); if (!items.length) return; (sv[t2.dataset.area] = sv[t2.dataset.area] || {})[t2.dataset.k] = items; });
      p.sensory = sv; p.helps = $('#fsHelps').value.trim(); const mine = copyOf(p), ok = await this.save(p); if (this.view !== 'sensory' || this.cur() !== p) return;
      if (!sameJSON(mine, p)) this.render(); if (ok) this.notice(ft('saved'), '#fsSensSave');   // drawn again only when another window had added something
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
      <div class="fsrow" style="margin-top:14px"><button class="btn primary" id="fsRPrev">${h(ft('preview'))}</button>${R.shown ? `<button class="btn ok" id="fsRPdf">${Paper.icon('file')} <span>${h(ft('savePdf'))}</span></button>` : ''}</div>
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
  const p = this.cur(); const head = `<div class="fstc-h">${Paper.art('cups',52)}<div class="tx"><b>${h(ft('title'))}</b><span class="small">${h(p ? ft('forChild', { name: this.label(p) }) : ft('entrySub'))}</span></div></div>`;
  if (!p) return `<section id="fsToday" class="card fstc" aria-label="${h(ft('title'))}">${head}<button class="btn block" data-act="fs-open">${h(ft('openFs'))}</button></section>`;
  const r = this.todayRoutine(p); const run = r ? this.runToday(p, r) : null; const doneN = run ? run.steps.filter(x => x.s === 'done').length : 0;
  return `<section id="fsToday" class="card fstc" aria-label="${h(ft('title'))}">${head}
    ${r ? `<div class="fsrt">${this.routineArt(r,60)}<div><span class="lbl">${h(ft('todayRoutine'))}</span><b dir="auto">${h(this.rName(r))}</b><span class="small">${h(run ? ft('stepsDone', { done: doneN, all: r.steps.length }) : ft('notStarted'))}</span></div></div>` : ''}
    <div class="fsrow">${r ? `<button class="btn primary" data-act="fs-today-child" data-id="${h(r.id)}">${h(ft('childView'))}${Paper.icon('next')}</button>` : ''}<button class="btn" data-act="fs-open">${h(ft('openFs'))}</button></div></section>`;
};

/* ---------- actions ---------- */
Act['fs-today-child'] = async (el) => { const id = el.dataset.id; await FS.open(); if (FS.cur() && FS.cur().routines.some(r => r.id === id)) { FS.startChild(id); FS.fromToday = true; } };
Act['fs-open'] = () => FS.open();
Act['fs-page'] = async el => { const v = el.dataset.v; await FS.open(v); if (FS.isOpen() && FS.view === v) FS.direct = v; };
Act['fs-age'] = el => FS.setAge(el.dataset.v);
Act['fs-age-ask'] = () => { FS.askAge = true; FS.render(); FS.el.querySelector('[data-act=fs-age]')?.focus({ preventScroll: true }); };
document.addEventListener('visibilitychange', () => { if (document.hidden) FS.stopRead(); });
Act['fs-talk'] = () => Paper.openTalk();
Act['fs-back'] = () => FS.back();
Act['fs-go'] = (el) => FS.go(el.dataset.v, el.dataset.id);
Act['fs-switch'] = (el) => { FS.setActive(el.dataset.id); FS.go('home'); };
Act['fs-prof-edit'] = (el) => FS.profileSheet(el.dataset.id);
Act['fs-wipe'] = () => FS.wipeAll();
Act['fs-child'] = (el) => FS.startChild(el.dataset.id);
Act['fs-child-exit'] = () => FS.endChild();
Act['fs-play'] = el => FS.startPlay(el.dataset.id);
Act['fs-read'] = el => FS.readStep(el);
Act['fs-cv'] = (el) => FS.cvDo(el.dataset.do);
Act['fs-cat'] = (el) => { FS.cat = el.dataset.v; FS.render(); const b = FS.el.querySelector(`[data-act=fs-cat][data-v="${FS.cat}"]`); if (b) b.focus(); };
Act['fs-act-timer'] = (el) => FS.actTimer(el.dataset.id);
Act['fs-act-reset'] = (el) => { if (FS.timer) { clearInterval(FS.timer); FS.timer = null; } FS.actLeft = null; FS.actFor = el.dataset.id; FS.render(); };
Act['fs-act-skip'] = () => { if (FS.timer) { clearInterval(FS.timer); FS.timer = null; } FS.go('acts'); FS.notice(ft('skipOk')); };
Act['fs-act-tried'] = (el) => {
  const id = el.dataset.id; UI.sheet(ft('tried'), `<div class="field"><label for="fsTNote">${h(ft('triedNote'))}</label><textarea class="input" id="fsTNote" rows="2" maxlength="300" dir="auto"></textarea></div>`,
    [{ label: ft('cancel') }, { label: ft('save'), cls: 'primary', onClick: () => { const p = FS.cur(); p.acts.push({ aid: id, date: todayKey(), note: P2.str($('#fsTNote').value, 300) }); if (p.acts.length > 300) p.acts.splice(0, p.acts.length - 300); const done = FS.save(p); setTimeout(async () => { const ok = await done; if (FS.cur() !== p) return; FS.go('acts'); if (ok) FS.notice(ft('triedSaved')); }, 50); } }]);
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
    const first = $('#s-family .list'); if (first) first.insertAdjacentHTML('beforebegin', `<div class="list fsentry">${this.item({ act: 'fs-open', icon: Paper.icon('people'), cls: 'fsic', title: ft('title'), sub: h(ft('entrySub')), end: ICON.chev })}</div>`);
  };
  const _renderToday = UI.renderToday;
  UI.renderToday = function () { _renderToday.apply(this, arguments); const tiles = $('#s-today .tiles'); if (tiles) tiles.insertAdjacentHTML('afterend', FS.todayHTML()); };
  // coming back from Family Support: Today shows the new progress
  const _close = FS.close; FS.close = function () { _close.apply(this, arguments); const c = $('#fsToday'); if (c) c.outerHTML = FS.todayHTML(); };
  window.addEventListener('afterprint', () => document.body.classList.remove('fs-print'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && FS.isOpen() && !Board.isOpen() && !UI.sheetOpen && !e.defaultPrevented) { e.preventDefault(); FS.back(); } });
})();
