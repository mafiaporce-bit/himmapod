/* Himmapod — Talk board and "My day in pictures".
   Talk board: big picture buttons that speak for a child or adult who can't speak (English and Arabic).
   My day in pictures: the day as picture cards, with a big "First → Then".
   Everything here works offline and stays on the phone. The drawings are part of the app. No downloads. */
Object.assign(STR.en, { pShort: 'My day',
  tBoard: 'Talk board', tBoardS: 'Tap to speak', tPics: 'My day in pictures', tPicsS: 'First, then',
  bTitle: 'Talk board', bSpeak: 'Speak', bClear: 'Clear', bBack: 'Delete last', bEmpty: 'Tap a picture. I will say it out loud.', bAdd: 'Add my own', bEdit: 'Edit', bMine: 'Mine',
  bcat_core: 'Quick', bcat_needs: 'I need', bcat_feel: 'I feel', bcat_hurt: 'It hurts', bcat_food: 'Food', bcat_play: 'I want to', bcat_people: 'People', bcat_talk: 'Words',
  bWant: 'I want', bNewT: 'My own button', bLabel: 'Word on the button', bSay: 'What Himmapod says (optional)', bSayPh: 'Leave empty to say the word', bEmoji: 'Picture (emoji)', bPhoto: 'Or use a photo', bPhotoSet: 'Photo added', bNeedLabel: 'Type the word first',
  bSet: 'Board settings', bLang: 'Board language', bVoice: 'Arabic words for', bBoy: 'A boy', bGirl: 'A girl', bBig: 'Bigger buttons', bBigSub: 'Two buttons in a row',
  pTitle: 'My day in pictures', pFirst: 'First', pThen: 'Then', pDone: 'Done', pAll: 'All done! Great job!', pNone: 'No pictures yet. Tap "Add a picture" to build the day.', pAdd: 'Add a picture', pToday: 'Today', pEvery: 'Every day', pEverySub: 'Shows every day, like a routine', pTime: 'Time (optional)', pPick: 'Choose a picture', pOwn: 'Or type your own', pLater: 'Later today', pSayFirst: 'First {a}. Then {b}.', pSayOnly: 'Now: {a}.', pManage: 'Edit pictures', pNothingThen: 'Then you are finished',
});
Object.assign(STR.ar, { pShort: 'يومي',
  tBoard: 'لوحة التحدث', tBoardS: 'اضغط لتتكلم', tPics: 'يومي بالصور', tPicsS: 'أولاً، ثم',
  bTitle: 'لوحة التحدث', bSpeak: 'انطق', bClear: 'مسح', bBack: 'حذف الأخير', bEmpty: 'اضغط على صورة وسأنطقها بصوت عالٍ.', bAdd: 'أضف زراً خاصاً', bEdit: 'تعديل', bMine: 'خاصتي',
  bcat_core: 'سريع', bcat_needs: 'أحتاج', bcat_feel: 'أشعر', bcat_hurt: 'يؤلمني', bcat_food: 'طعام', bcat_play: 'أريد أن', bcat_people: 'أشخاص', bcat_talk: 'كلمات',
  bWant: 'أريد', bNewT: 'زر خاص بي', bLabel: 'الكلمة على الزر', bSay: 'ما ينطقه Himmapod (اختياري)', bSayPh: 'اتركه فارغاً لنطق الكلمة', bEmoji: 'الصورة (رمز تعبيري)', bPhoto: 'أو استخدم صورة', bPhotoSet: 'تمت إضافة الصورة', bNeedLabel: 'اكتب الكلمة أولاً',
  bSet: 'إعدادات اللوحة', bLang: 'لغة اللوحة', bVoice: 'الكلمات العربية لـ', bBoy: 'ولد', bGirl: 'بنت', bBig: 'أزرار أكبر', bBigSub: 'زران في كل صف',
  pTitle: 'يومي بالصور', pFirst: 'أولاً', pThen: 'ثم', pDone: 'تم', pAll: 'انتهيت من كل شيء! أحسنت!', pNone: 'لا توجد صور بعد. اضغط "أضف صورة" لبناء اليوم.', pAdd: 'أضف صورة', pToday: 'اليوم', pEvery: 'كل يوم', pEverySub: 'تظهر كل يوم مثل الروتين', pTime: 'الوقت (اختياري)', pPick: 'اختر صورة', pOwn: 'أو اكتب نشاطك', pLater: 'لاحقاً اليوم', pSayFirst: 'أولاً {a}. ثم {b}.', pSayOnly: 'الآن: {a}.', pManage: 'تعديل الصور', pNothingThen: 'ثم تنتهي',
});

/* e: picture · en/ar: [word on the button, what is said] · f: Arabic said for a girl when it differs */
const BOARD = {
  core: [
    { e: '✅', en: ['Yes', 'Yes'], ar: ['نعم', 'نعم'] }, { e: '❌', en: ['No', 'No'], ar: ['لا', 'لا'] },
    { e: '➕', en: ['More', 'More, please'], ar: ['المزيد', 'أريد المزيد من فضلك'] }, { e: '✋', en: ['Stop', 'Stop, please'], ar: ['توقف', 'توقف من فضلك'] },
    { e: '🆘', en: ['Help', 'Help me, please'], ar: ['ساعدني', 'ساعدني من فضلك'] }, { e: '🏁', en: ['Finished', 'I am finished'], ar: ['انتهيت', 'انتهيت'] },
  ],
  needs: [
    { e: '🚽', en: ['Toilet', 'I need the toilet'], ar: ['الحمام', 'أريد الذهاب إلى الحمام'] }, { e: '💧', en: ['Water', 'I want water'], ar: ['ماء', 'أريد ماء'] },
    { e: '🍽️', en: ['Hungry', 'I am hungry'], ar: ['جائع', 'أنا جائع'], f: 'أنا جائعة' }, { e: '😴', en: ['Tired', 'I am tired'], ar: ['متعب', 'أنا متعب'], f: 'أنا متعبة' },
    { e: '⏸️', en: ['Break', 'I need a break'], ar: ['استراحة', 'أحتاج استراحة'] }, { e: '🙉', en: ['Too loud', 'It is too loud'], ar: ['صوت عالٍ', 'الصوت عالٍ جداً'] },
    { e: '🤒', en: ['Sick', 'I feel sick'], ar: ['مريض', 'أشعر بالمرض'] }, { e: '🥵', en: ['Hot', 'I am hot'], ar: ['حر', 'أشعر بالحر'] },
    { e: '🥶', en: ['Cold', 'I am cold'], ar: ['برد', 'أشعر بالبرد'] }, { e: '🤗', en: ['Hug', 'I want a hug'], ar: ['حضن', 'أريد حضناً'] },
    { e: '🏠', en: ['Home', 'I want to go home'], ar: ['البيت', 'أريد الذهاب إلى البيت'] }, { e: '💊', en: ['Medicine', 'I need my medicine'], ar: ['الدواء', 'أحتاج دوائي'] },
  ],
  feel: [
    { e: '😊', en: ['Happy', 'I am happy'], ar: ['سعيد', 'أنا سعيد'], f: 'أنا سعيدة' }, { e: '😢', en: ['Sad', 'I am sad'], ar: ['حزين', 'أنا حزين'], f: 'أنا حزينة' },
    { e: '😠', en: ['Angry', 'I am angry'], ar: ['غاضب', 'أنا غاضب'], f: 'أنا غاضبة' }, { e: '😨', en: ['Scared', 'I am scared'], ar: ['خائف', 'أنا خائف'], f: 'أنا خائفة' },
    { e: '😟', en: ['Worried', 'I am worried'], ar: ['قلق', 'أنا قلق'], f: 'أنا قلقة' }, { e: '🤩', en: ['Excited', 'I am excited'], ar: ['متحمس', 'أنا متحمس'], f: 'أنا متحمسة' },
    { e: '😐', en: ['Bored', 'I am bored'], ar: ['ملل', 'أشعر بالملل'] }, { e: '😌', en: ['Calm', 'I am calm'], ar: ['هادئ', 'أنا هادئ'], f: 'أنا هادئة' },
    { e: '❤️', en: ['Love you', 'I love you'], ar: ['أحبك', 'أنا أحبك'] },
  ],
  hurt: [
    { e: '🤕', en: ['Head', 'My head hurts'], ar: ['رأسي', 'رأسي يؤلمني'] }, { e: '🤢', en: ['Tummy', 'My tummy hurts'], ar: ['بطني', 'بطني يؤلمني'] },
    { e: '🦷', en: ['Tooth', 'My tooth hurts'], ar: ['سني', 'سني يؤلمني'] }, { e: '👂', en: ['Ear', 'My ear hurts'], ar: ['أذني', 'أذني تؤلمني'] },
    { e: '😮', en: ['Throat', 'My throat hurts'], ar: ['حلقي', 'حلقي يؤلمني'] }, { e: '🫁', en: ['Chest', 'My chest hurts'], ar: ['صدري', 'صدري يؤلمني'] },
    { e: '💪', en: ['Arm', 'My arm hurts'], ar: ['ذراعي', 'ذراعي تؤلمني'] }, { e: '🦵', en: ['Leg', 'My leg hurts'], ar: ['رجلي', 'رجلي تؤلمني'] },
    { e: '😵', en: ['Dizzy', 'I feel dizzy'], ar: ['دوخة', 'أشعر بدوخة'] }, { e: '😮‍💨', en: ["Can't breathe", 'I cannot breathe well'], ar: ['تنفسي صعب', 'لا أستطيع التنفس جيداً'] },
  ],
  food: [
    { e: '💧', w: 1, en: ['Water', 'water'], ar: ['ماء', 'ماء'] }, { e: '🥛', w: 1, en: ['Milk', 'milk'], ar: ['حليب', 'حليب'] },
    { e: '🧃', w: 1, en: ['Juice', 'juice'], ar: ['عصير', 'عصير'] }, { e: '🍚', w: 1, en: ['Rice', 'rice'], ar: ['أرز', 'أرز'] },
    { e: '🍞', w: 1, en: ['Bread', 'bread'], ar: ['خبز', 'خبز'] }, { e: '🍗', w: 1, en: ['Chicken', 'chicken'], ar: ['دجاج', 'دجاج'] },
    { e: '🍎', w: 1, en: ['Fruit', 'fruit'], ar: ['فاكهة', 'فاكهة'] }, { e: '🍌', w: 1, en: ['Banana', 'a banana'], ar: ['موز', 'موز'] },
    { e: '🥣', w: 1, en: ['Yogurt', 'yogurt'], ar: ['لبن', 'لبن'] }, { e: '🍪', w: 1, en: ['Snack', 'a snack'], ar: ['وجبة خفيفة', 'وجبة خفيفة'] },
    { e: '🍝', w: 1, en: ['Pasta', 'pasta'], ar: ['معكرونة', 'معكرونة'] }, { e: '🥚', w: 1, en: ['Egg', 'an egg'], ar: ['بيض', 'بيض'] },
  ],
  play: [
    { e: '🧸', en: ['Play', 'I want to play'], ar: ['ألعب', 'أريد أن ألعب'] }, { e: '🌳', en: ['Go outside', 'I want to go outside'], ar: ['أخرج', 'أريد أن أخرج'] },
    { e: '🛝', en: ['Park', 'I want to go to the park'], ar: ['الحديقة', 'أريد الذهاب إلى الحديقة'] }, { e: '📱', en: ['Tablet', 'I want the tablet'], ar: ['الجهاز اللوحي', 'أريد الجهاز اللوحي'] },
    { e: '📺', en: ['TV', 'I want to watch TV'], ar: ['التلفاز', 'أريد مشاهدة التلفاز'] }, { e: '🎵', en: ['Music', 'I want music'], ar: ['موسيقى', 'أريد سماع الموسيقى'] },
    { e: '📖', en: ['Book', 'I want a book'], ar: ['كتاب', 'أريد كتاباً'] }, { e: '🖍️', en: ['Draw', 'I want to draw'], ar: ['أرسم', 'أريد أن أرسم'] },
    { e: '⚽', en: ['Ball', 'I want the ball'], ar: ['الكرة', 'أريد الكرة'] }, { e: '🏊', en: ['Swim', 'I want to swim'], ar: ['أسبح', 'أريد أن أسبح'] },
    { e: '🚗', en: ['Car ride', 'I want to go in the car'], ar: ['السيارة', 'أريد الذهاب بالسيارة'] }, { e: '🛏️', en: ['Sleep', 'I want to sleep'], ar: ['أنام', 'أريد أن أنام'] },
  ],
  people: [
    { e: '👩', en: ['Mum', 'Mum'], ar: ['ماما', 'ماما'] }, { e: '👨', en: ['Dad', 'Dad'], ar: ['بابا', 'بابا'] },
    { e: '👦', en: ['Brother', 'My brother'], ar: ['أخي', 'أخي'] }, { e: '👧', en: ['Sister', 'My sister'], ar: ['أختي', 'أختي'] },
    { e: '👵', en: ['Grandma', 'Grandma'], ar: ['جدتي', 'جدتي'] }, { e: '👴', en: ['Grandpa', 'Grandpa'], ar: ['جدي', 'جدي'] },
    { e: '🧑‍🏫', en: ['Teacher', 'My teacher'], ar: ['المعلم', 'معلمي'] }, { e: '🧑‍⚕️', en: ['Doctor', 'The doctor'], ar: ['الطبيب', 'الطبيب'] },
    { e: '🧑‍🤝‍🧑', en: ['Friend', 'My friend'], ar: ['صديقي', 'صديقي'] },
  ],
  talk: [
    { e: '👋', en: ['Hello', 'Hello'], ar: ['مرحباً', 'مرحباً'] }, { e: '🙋', en: ['Goodbye', 'Goodbye'], ar: ['مع السلامة', 'مع السلامة'] },
    { e: '🙏', en: ['Please', 'Please'], ar: ['من فضلك', 'من فضلك'] }, { e: '💙', en: ['Thank you', 'Thank you'], ar: ['شكراً', 'شكراً'] },
    { e: '😔', en: ['Sorry', 'I am sorry'], ar: ['آسف', 'أنا آسف'], f: 'أنا آسفة' }, { e: '🤷', en: ["Don't understand", 'I do not understand'], ar: ['لا أفهم', 'أنا لا أفهم'] },
    { e: '🔁', en: ['Again', 'Say it again, please'], ar: ['مرة أخرى', 'قلها مرة أخرى من فضلك'] }, { e: '⏳', en: ['Wait', 'Wait, please'], ar: ['انتظر', 'انتظر من فضلك'] },
    { e: '❓', en: ["Don't know", 'I do not know'], ar: ['لا أعرف', 'لا أعرف'] }, { e: '👍', en: ['Okay', 'Okay'], ar: ['حسناً', 'حسناً'] },
  ],
};
const BOARD_CATS = ['needs', 'feel', 'hurt', 'food', 'play', 'people', 'talk'];


/* picture library for "My day in pictures" */
const PICS = [
  ['🌅', 'Wake up', 'الاستيقاظ'], ['🚽', 'Toilet', 'الحمام'], ['🪥', 'Brush teeth', 'تنظيف الأسنان'], ['🚿', 'Wash', 'الاستحمام'], ['👕', 'Get dressed', 'ارتداء الملابس'],
  ['🥣', 'Breakfast', 'الفطور'], ['🏫', 'School', 'المدرسة'], ['🚌', 'Bus', 'الحافلة'], ['🚗', 'Car', 'السيارة'], ['🍽️', 'Lunch', 'الغداء'],
  ['🍎', 'Snack', 'وجبة خفيفة'], ['🧸', 'Play', 'اللعب'], ['🛝', 'Park', 'الحديقة'], ['🗣️', 'Therapy', 'جلسة العلاج'], ['🏥', 'Doctor', 'الطبيب'],
  ['💊', 'Medicine', 'الدواء'], ['✏️', 'Homework', 'الواجب'], ['📱', 'Tablet time', 'وقت الجهاز'], ['📺', 'TV', 'التلفاز'], ['🛒', 'Shopping', 'التسوق'],
  ['🤲', 'Prayer', 'الصلاة'], ['👨‍👩‍👧', 'Family visit', 'زيارة العائلة'], ['🏊', 'Swimming', 'السباحة'], ['🍲', 'Dinner', 'العشاء'], ['🛁', 'Bath', 'حمام دافئ'],
  ['📖', 'Story', 'قصة'], ['🛏️', 'Sleep', 'النوم'], ['🏠', 'Home', 'البيت'],
];
const KIND_EMOJI = { medicine: '💊', therapy: '🗣️', appointment: '🏥', renewal: '📄', other: '⭐' };

/* The board can be English or Arabic independently of the family language.
   Settings use the adult's language even when the child uses the other one. */
const BOARD_COPY = {
  en: { all:'All', more:'More words', prev:'Previous', again:'Again', tap:'Tap a picture to speak.', emoji:'Use the original emoji', undo:'Undo' },
  ar: { all:'الكل', more:'كلمات أكثر', prev:'السابق', again:'مرة أخرى', tap:'اضغط على صورة لتتكلم.', emoji:'استخدام الرموز التعبيرية الأصلية', undo:'تراجع' },
  ur: { all:'سب', more:'مزید الفاظ', prev:'پچھلا', again:'دوبارہ', tap:'بولنے کے لیے تصویر پر دبائیں۔', emoji:'پہلے والے ایموجی استعمال کریں', undo:'واپس لیں' },
  hi: { all:'सभी', more:'और शब्द', prev:'पिछला', again:'फिर से', tap:'बोलने के लिए चित्र पर टैप करें।', emoji:'पहले वाले इमोजी इस्तेमाल करें', undo:'पहले जैसा करें' },
  tl: { all:'Lahat', more:'Iba pang salita', prev:'Nakaraan', again:'Ulit', tap:'Pindutin ang larawan para magsalita.', emoji:'Gamitin ang orihinal na emoji', undo:'Ibalik' },
  ml: { all:'എല്ലാം', more:'കൂടുതൽ വാക്കുകൾ', prev:'മുമ്പത്തേത്', again:'വീണ്ടും', tap:'സംസാരിക്കാൻ ചിത്രത്തിൽ തൊടുക.', emoji:'പഴയ ഇമോജികൾ ഉപയോഗിക്കുക', undo:'പഴയപടിയാക്കുക' },
};
const BOARD_QUICK = ['yes', 'no', 'add', 'stop', 'help', 'flag'];
const BOARD_NEEDS = ['toilet', 'water', 'food', 'tired', 'rest', 'loud'];
const BOARD_PAGE = 6;

const Board = {
  el: null, view: 'talk', cat: 'needs', strip: [], page: 0, expanded: false, lastCheck: -Infinity,
  cfg() { const st = State.get(); st.board = st.board || {}; const b = st.board; b.custom = b.custom || []; return b; },
  lang() { const own = this.cfg().lang; return own === 'ar' || own === 'en' ? own : L() === 'ar' ? 'ar' : 'en'; },
  isOpen() { return !!(this.el && this.el.classList.contains('show')); },
  word(it) { return it.label || (this.lang() === 'ar' ? it.ar[0] : it.en[0]); },
  phrase(it, cat) {
    if (it.label) return it.say || it.label; const ar = this.lang() === 'ar';
    if (it.w) return `${ar ? 'أريد' : 'I want'} ${ar ? it.ar[1] : it.en[1]}`;
    return ar ? ((this.cfg().girl && it.f) || it.ar[1]) : it.en[1];
  },
  /** fast speech for the board, reminders and "I'm lost": a voice that is on this device, no loading. open: a fixed sentence without anything private, any voice may say it */
  say(text, open) {
    text = String(text || '').trim(); if (!text) return; const ss = window.speechSynthesis;
    if (window.HimmaAndroid || !ss) { Speech.speak(text, null, null, !open); return; }
    const n = this.said = (this.said || 0) + 1, run = Speech.run, tag = speechTag(text), pre = tag.split('-')[0];
    const go = () => {
      const v = Speech.own(tag) || (open ? ss.getVoices().find(x => x.lang && (x.lang.toLowerCase().startsWith(pre) || pre === 'fil' && x.lang.toLowerCase().startsWith('tl'))) : null);
      if (!v && !open) { if (Date.now() - (this.told || 0) > 15000) { this.told = Date.now(); voiceNotice('own'); } return; }   // the words stay on the screen
      const u = new SpeechSynthesisUtterance(text); u.lang = tag === 'ar-AE' ? 'ar-SA' : tag; if (v) u.voice = v; u.rate = .95; ss.speak(u);
    };
    try { ss.cancel(); if (open || ss.getVoices().length) go(); else Speech.voices().then(() => { if (n === this.said && run === Speech.run) go(); }); }
    catch (e) { Speech.speak(text, null, null, !open); }
  },
  open(view) {
    if (!this.el) {
      const d = document.createElement('div');
      d.id = 'board'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'boardName');
      d.addEventListener('keydown', e => this.moveFocus(e));
      document.body.appendChild(d); this.el = d;
    }
    this.view = view || 'talk';
    if (this.view === 'talk' && this.cfg().custom.length && !this.touched) this.cat = 'mine';
    this.expanded = false;
    this.el.classList.add('show'); document.body.classList.add('board-open');
    Speech.stop(); Pro.collapse(); this.render(); this.el.scrollTop = 0;
  },
  close() {
    if (!this.el) return; this.said = (this.said || 0) + 1;
    this.el.classList.remove('show'); document.body.classList.remove('board-open');
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { }
    if (window.HimmaAndroid) Speech.stop();
    Pro.paintChip(); UI.render();
  },
  // Arrow keys follow the visible rows and their actual column count, including RTL.
  moveFocus(e) {
    if (UI.sheetOpen || e.altKey || e.ctrlKey || e.metaKey) return;
    const group = e.target.closest('.bcore, .bcats, .bgrid');
    if (!group || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
    const nodes = $$('button', group).filter(x => x.offsetWidth && !x.disabled);
    const i = nodes.indexOf(e.target);
    if (i < 0) return;
    const cols = getComputedStyle(group).gridTemplateColumns.split(' ').length;
    const step = this.el.dir === 'rtl' ? -1 : 1;
    const j = { ArrowLeft:i-step, ArrowRight:i+step, ArrowUp:i-cols, ArrowDown:i+cols, Home:0, End:nodes.length-1 }[e.key];
    e.preventDefault();
    if (nodes[j]) nodes[j].focus();
  },
  render() {
    if (!this.isOpen()) return;
    if (this.el.lang && this.el.lang !== this.lang()) this.strip = [];
    this.el.dir = this.lang() === 'ar' ? 'rtl' : 'ltr'; this.el.lang = this.lang();
    this.el.innerHTML = `<div class="bpage">${this.view === 'pics' ? this.picsHTML() : this.talkHTML()}</div>`;
    if (this.view === 'talk') this.refreshWords();
    // A settings sheet can replace the button that opened it.
    if (UI.sheetOpen && UI.opener && !UI.opener.isConnected) {
      const act = UI.opener.dataset.act;
      UI.opener = $$('button', this.el).find(b => b.dataset.act === act && b.offsetWidth) || $('.bhead button', this.el);
    }
  },
  bt(k) { return (STR[this.lang()] && STR[this.lang()][k]) || t(k); },
  copy() { return BOARD_COPY[this.lang()] || BOARD_COPY.en; },
  groups() { return this.cfg().custom.length ? [...BOARD_CATS, 'mine'] : BOARD_CATS; },
  items(cat) { return cat === 'mine' ? this.cfg().custom : BOARD[cat] || []; },
  picture(e, size, key) {
    return this.cfg().emoji === true ? `<span class="em" aria-hidden="true">${h(e)}</span>` : Paper.art(key || e, size);
  },
  head() {
    const talk = this.view === 'talk';
    return `<div class="bhead">
      <button class="bexit" data-act="board-close" aria-label="${h(this.bt('close'))}">${Paper.icon('back')}</button>
      <h1 id="boardName">${h(this.bt(talk ? 'bTitle' : 'pShort'))}</h1>
      ${talk ? '' : `<button class="btool btalk" data-act="board-view" data-v="talk">${Paper.icon('talk')}${h(this.bt('bTitle'))}</button>`}
      <button class="btool" data-act="board-lang" aria-label="${h(this.bt('bLang'))}"><b>${this.lang() === 'ar' ? 'EN' : 'ع'}</b></button>
      ${talk ? `<button class="btool" data-act="board-settings" aria-label="${h(this.bt('bSet'))}">${Paper.icon('tune')}</button>` : ''}
    </div>`;
  },
  btn(it, cat, i) {
    let art;
    if (it.img) art = `<img src="${h(it.img)}" alt="">`;
    else if (cat === 'mine') art = `<span class="em" aria-hidden="true">${h(it.e || '⭐')}</span>`;
    else if (cat === 'core' && !this.cfg().emoji) art = Paper.icon(BOARD_QUICK[i]);
    else art = this.picture(it.e, 'var(--word-size)', cat === 'needs' && BOARD_NEEDS[i]);
    return `<button class="bb c-${cat}" data-act="bb" data-c="${cat}" data-i="${i}">${art}<b dir="auto">${h(this.word(it))}</b></button>`;
  },
  talkHTML() {
    const b = this.cfg(), copy = this.copy(), cats = this.groups();
    if (!cats.includes(this.cat)) { this.cat = 'needs'; this.page = 0; }
    const list = this.items(this.cat), pages = Math.ceil(list.length / BOARD_PAGE);
    this.page = Math.min(this.page, pages - 1);
    const first = this.page * BOARD_PAGE;
    const group = (c, extra = false) => {
      const on = c === this.cat;
      return `<button class="bcat${on ? ' on' : ''}${extra ? ' extra' : ''}" data-act="board-cat" data-c="${c}" aria-pressed="${on}"${extra && !this.expanded && !on ? ' hidden' : ''}>${h(this.bt(c === 'mine' ? 'bMine' : 'bcat_' + c))}</button>`;
    };
    return `${this.head()}
      <div class="bstrip">
        <div class="words" id="bWords" tabindex="-1" aria-live="polite" aria-atomic="true"></div>
        <button class="berase" data-act="board-back" aria-label="${h(this.bt('bBack'))}">${Paper.icon('undo')}</button>
        <button class="bspeak" data-act="board-speak">${Paper.icon('sound')}<span>${h(copy.again)}</span></button>
      </div>
      <div class="bcore" role="group" aria-label="${h(this.bt('bcat_core'))}">${BOARD.core.map((it,i) => this.btn(it,'core',i)).join('')}</div>
      <div class="bcats bseg" role="group" aria-label="${h(this.bt('bTitle'))}">
        ${cats.slice(0,3).map(c => group(c)).join('')}
        <button class="bshow" data-act="board-all" aria-expanded="${this.expanded}">${Paper.icon('all')}${h(copy.all)}</button>
        ${cats.slice(3).map(c => group(c, true)).join('')}
        <button class="badd" data-act="board-add"${this.expanded ? '' : ' hidden'}>${Paper.icon('add')}${h(this.bt('bAdd'))}</button>
      </div>
      <div class="bgrid ${b.big ? 'big' : ''}">${list.slice(first, first + BOARD_PAGE).map((it,i) => this.btn(it,this.cat,first+i)).join('')}</div>
      ${pages > 1 ? `<div class="badvance">
        ${this.page > 0 ? `<button data-act="board-prev">${Paper.icon('back')}${h(copy.prev)}</button>` : ''}
        <span aria-hidden="true">${Array.from({length:pages}, (_,i) => `<i class="${i === this.page ? 'on' : ''}"></i>`).join('')}</span>
        ${this.page + 1 < pages ? `<button data-act="board-next">${h(copy.more)}${Paper.icon('next')}</button>` : ''}
      </div>` : ''}
      <button class="bmyday" data-act="board-view" data-v="pics">${Paper.icon('calendar')}${h(this.bt('pTitle'))}${Paper.icon('go')}</button>`;
  },
  refreshWords() {
    const w = $('#bWords', this.el); if (!w) return;
    const last = this.strip[this.strip.length - 1];
    w.innerHTML = last ? this.strip.map(s => `<span dir="auto" class="chipw">${h(s.p)}${/[.?!؟۔。…]$/u.test(s.p) ? '' : '.'}</span>`).join(' ') : `<span class="hint">${h(this.copy().tap)}</span>`;
    w.scrollTop = w.scrollHeight;
    w.tabIndex = w.scrollHeight > w.clientHeight ? 0 : -1;
    $('.bspeak', this.el).disabled = $('.berase', this.el).disabled = !last;
    $$('.bb', this.el).forEach(btn => {
      const on = !!last && last.cat === btn.dataset.c && last.i === +btn.dataset.i && (last.cat !== 'mine' || this.items('mine')[last.i]?.id === last.id);
      btn.classList.toggle('chosen', on);
      if (on) btn.setAttribute('aria-current','true'); else btn.removeAttribute('aria-current');
    });
  },
  tap(cat, i) {
    const it = this.items(cat)[i]; if (!it) return;
    const p = this.phrase(it, cat); this.say(p);
    this.strip.push({ cat, i, id:it.id, p });
    if (this.strip.length > 8) this.strip.shift();
    buzz(15); this.refreshWords();
  },
  pageBy(step) {
    const next = this.page + step;
    if (next < 0 || next * BOARD_PAGE >= this.items(this.cat).length) return;
    this.page = next; this.render();
    const start = $('.bgrid .bb', this.el);
    start?.focus({preventScroll:true});
    $('.bgrid', this.el)?.scrollIntoView({block:'nearest', behavior:'instant'});
  },

  /* ---------- my day in pictures ---------- */
  day() {
    const st = State.get(); const tk = todayKey(); const b = this.cfg(); b.routine = b.routine || []; b.extras = b.extras || {}; b.done = b.done || {};
    Object.keys(b.done).forEach(k => { if (dayDiff(k, tk) > 14) delete b.done[k]; }); Object.keys(b.extras).forEach(k => { if (dayDiff(k, tk) > 14) delete b.extras[k]; });
    const done = b.done[tk] || []; const lab = (x) => x.label || (this.lang() === 'ar' ? x.ar : x.en) || '';
    const items = [
      ...Sched.on(tk).filter(o => o.status !== 'skipped').map(o => ({ src: 'rem', id: o.occ, e: KIND_EMOJI[o.r.kind] || '⭐', label: o.r.title, time: o.time, done: o.status === 'done' })),
      ...b.routine.map(x => ({ src: 'rt', id: x.id, e: x.e, label: lab(x), time: x.time || '', done: done.includes(x.id) })),
      ...(b.extras[tk] || []).map(x => ({ src: 'ex', id: x.id, e: x.e, label: lab(x), time: x.time || '', done: done.includes(x.id) })),
    ];
    return items.map((x, k) => ({ ...x, k })).sort((a, c) => (a.time || '99:99').localeCompare(c.time || '99:99') || a.k - c.k);
  },
  dayPicture(x, size) {
    let symbol = x.e;
    // A generic reminder can still use the picture for an exact activity name.
    if (x.src === 'rem' && x.e === '⭐') {
      const name = String(x.label).trim().toLowerCase();
      const match = PICS.find(p => p[1].toLowerCase() === name || p[2] === name);
      if (match) symbol = match[0];
      else if (['story time', 'وقت القصة'].includes(name)) symbol = '📖';
      else if (['play in the park', 'اللعب في الحديقة'].includes(name)) symbol = '🛝';
    }
    return this.picture(symbol, size);
  },
  picsHTML() {
    const items = this.day(), todo = items.filter(x => !x.done), first = todo[0], then = todo[1];
    const card = (x, cls, lbl) => x ?
      `<button class="pcardx ${cls}" data-act="pic-say" data-id="${h(x.id)}">
        <span class="plbl">${h(lbl)}</span>${this.dayPicture(x, 'var(--day-size)')}
        <b dir="auto">${h(x.label)}</b>${x.time ? `<i>${h(fmtTime(x.time))}</i>` : ''}
      </button>` :
      `<div class="pcardx ${cls} none"><span class="plbl">${h(lbl)}</span>${Paper.icon('flag')}<b>${h(this.bt('pNothingThen'))}</b></div>`;
    // Listening and checking off a real reminder must be different actions.
    const row = x => {
      const action = x.done ? this.copy().undo : this.bt('pDone');
      return `<div class="prow${x.done ? ' done' : ''}">
        <button class="psay" data-act="pic-say" data-id="${h(x.id)}">
          ${this.dayPicture(x, 48)}
          <span class="tx"><b dir="auto">${h(x.label)}</b>${x.time ? `<i>${h(fmtTime(x.time))}</i>` : ''}</span>
        </button>
        <button class="ptoggle" data-act="pic-toggle" data-id="${h(x.id)}" data-done="${x.done}" aria-label="${h(action)} · ${h(x.label)}">
          <span class="ck" aria-hidden="true">${Paper.icon('yes')}</span>${h(action)}
        </button>
      </div>`;
    };
    return `${this.head()}
      ${!items.length ? `<div class="pempty">${Paper.icon('calendar')}<p>${h(this.bt('pNone'))}</p></div>`
        : !todo.length ? `<div class="pempty win" role="status">${Paper.icon('flag')}<p>${h(this.bt('pAll'))}</p></div>`
          : `<div class="pft">${card(first, 'first', this.bt('pFirst'))}<span class="arrow" aria-hidden="true">${Paper.icon('next')}</span>${card(then, 'then', this.bt('pThen'))}</div>
            <div class="pacts"><button class="btn" data-act="pic-speak">${Paper.icon('sound')}<span>${h(this.bt('listen'))}</span></button>
              <button class="btn primary big" data-act="pic-done" data-id="${h(first.id)}" aria-label="${h(this.bt('pDone'))} · ${h(first.label)}">${Paper.icon('yes')}<span>${h(this.bt('pDone'))}</span></button></div>`}
      ${items.length ? `<h2 class="ph2">${h(this.bt('pToday'))}</h2><div class="plist">${items.map(row).join('')}</div>` : ''}
      <div class="pfoot"><button class="btn block" data-act="pic-add">${Paper.icon('add')}<span>${h(this.bt('pAdd'))}</span></button>${(this.cfg().routine.length || (this.cfg().extras[todayKey()] || []).length) ? `<button class="btn block" data-act="pic-manage">${h(this.bt('pManage'))}</button>` : ''}</div>`;
  },
  setDone(id, val) {
    const b = this.cfg(); const tk = todayKey(); const it = this.day().find(x => x.id === id); if (!it) return;
    const on = val == null ? !it.done : val;
    // The next step gets its Done button in the same place. Do not let a
    // double tap finish the next reminder or undo the one just completed.
    const now = performance.now();
    if (on === it.done || now - this.lastCheck < 300) return;
    this.lastCheck = now;
    const here = document.activeElement?.dataset.act;
    if (it.src === 'rem') { Sched.setStatus(id, on ? 'done' : null); Notify.schedule(); }
    else { const d = b.done[tk] = (b.done[tk] || []).filter(x => x !== id); if (on) d.push(id); State.save(); }
    if (on) { buzz([20, 40, 20]); }
    this.render();
    const row = $$('#board .ptoggle').find(x => x.dataset.id === id);
    if (here === 'pic-done' || here === 'pic-toggle') {
      const next = here === 'pic-done' && $('#board .pcardx.first');
      (next || row)?.focus();
    }
    if (on && !this.day().some(x => !x.done)) this.say(this.bt('pAll'));
  },
};

Act['open-board'] = () => Board.open('talk');
Act['open-pics'] = () => Board.open('pics');
Act['board-close'] = () => Board.close();
Act['board-view'] = (el) => {
  Board.view = el.dataset.v;
  Board.expanded = false; Board.render(); Board.el.scrollTop = 0;
  $('#board .bhead button').focus({preventScroll:true});
};
Act['board-lang'] = () => {
  const b = Board.cfg();
  b.lang = Board.lang() === 'ar' ? 'en' : 'ar';
  State.save(); Board.strip = []; Board.render();
  $('#board [data-act=board-lang]').focus({preventScroll:true});
};
Act['board-all'] = () => {
  Board.expanded = !Board.expanded; Board.render();
  $('#board [data-act=board-all]').focus({preventScroll:true});
  $('#board .bcats').scrollIntoView({block:'nearest', behavior:'instant'});
};
Act['board-cat'] = (el) => {
  Board.cat = el.dataset.c; Board.page = 0; Board.expanded = false; Board.touched = true;
  Board.render(); $('#board .bcat.on').focus({preventScroll:true});
  $('#board .bcat.on').scrollIntoView({block:'nearest', behavior:'instant'});
};
Act['board-prev'] = () => Board.pageBy(-1);
Act['board-next'] = () => Board.pageBy(1);
Act['bb'] = (el) => Board.tap(el.dataset.c, +el.dataset.i);
Act['board-speak'] = () => { if (Board.strip.length) Board.say(Board.strip.map(s => s.p).join('. ')); };
Act['board-back'] = () => {
  Board.strip.pop(); Board.refreshWords();
  if (!Board.strip.length) $('#bWords').focus({preventScroll:true});
};
Act['board-settings'] = () => {
  const familiar = (BOARD_COPY[L()] || BOARD_COPY.en).emoji;
  const b = Board.cfg(); const seg = (id, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(cur) === String(v) ? 'on' : ''}">${h(l)}</button>`).join('')}</div>`;
  UI.sheet(t('bSet'), `<div class="field"><span class="lbl">${t('bLang')}</span>${seg('bsLang', [['en', 'English'], ['ar', 'العربية']], Board.lang())}</div>
    <div class="field"><span class="lbl">${t('bVoice')}</span>${seg('bsGirl', [['0', t('bBoy')], ['1', t('bGirl')]], b.girl ? 1 : 0)}</div>
    <div class="switch"><div class="t"><b>${t('bBig')}</b><span class="sub">${t('bBigSub')}</span></div><button class="toggle ${b.big ? 'on' : ''}" id="bsBig" role="switch" aria-checked="${!!b.big}" aria-label="${h(t('bBig'))}"></button></div>
    <div class="switch"><div class="t"><b>${h(familiar)}</b></div><button class="toggle ${b.emoji ? 'on' : ''}" id="bsEmoji" role="switch" aria-checked="${!!b.emoji}" aria-label="${h(familiar)}"></button></div>
    ${b.custom.length ? `<div class="sect"><h2>${t('bMine')}</h2></div><div class="list">${b.custom.map((c, i) => UI.item({ act: 'board-edit', id: String(i), icon: c.img ? `<img src="${h(c.img)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">` : `<span style="font-size:1.4rem">${h(c.e || '⭐')}</span>`, title: c.label, sub: h(c.say || ''), end: ICON.chev })).join('')}</div>` : ''}`,
    [{ label: t('bAdd'), keep: true, onClick: () => { setTimeout(() => Act['board-add'](), 0); return false; } }, { label: t('save'), cls: 'primary', onClick: () => { b.lang = $('#bsLang .on').dataset.v; b.girl = $('#bsGirl .on').dataset.v === '1'; b.big = $('#bsBig').classList.contains('on'); b.emoji = $('#bsEmoji').classList.contains('on'); State.save(); Board.strip = []; Board.render(); } }]);
  ['bsLang', 'bsGirl'].forEach(id => $$(`#${id} button`).forEach(x => x.addEventListener('click', () => { $$(`#${id} button`).forEach(y => y.classList.toggle('on', y === x)); })));
  for (const sw of $$('#bsBig, #bsEmoji')) sw.addEventListener('click', () => { sw.setAttribute('aria-checked', sw.classList.toggle('on')); });
};
Board.form = function (idx) {
  const b = this.cfg(); const cur = idx != null ? b.custom[idx] : null; let img = cur ? cur.img || '' : '';
  UI.sheet(t('bNewT'), `<div class="field"><label for="bcLabel">${t('bLabel')}</label><input class="input" id="bcLabel" dir="auto" maxlength="30" value="${h(cur ? cur.label : '')}"></div>
    <div class="field"><label for="bcSay">${t('bSay')}</label><input class="input" id="bcSay" dir="auto" maxlength="120" placeholder="${h(t('bSayPh'))}" value="${h(cur ? cur.say || '' : '')}"></div>
    <div class="field"><label for="bcEmoji">${t('bEmoji')}</label><input class="input" id="bcEmoji" maxlength="8" style="font-size:1.6rem;max-width:120px;text-align:center" value="${h(cur ? cur.e || '⭐' : '⭐')}"></div>
    <label class="btn block" for="bcPhoto">${ICON.cam || ''}<span id="bcPhotoL">${img ? t('bPhotoSet') : t('bPhoto')}</span></label><input type="file" id="bcPhoto" accept="image/*" hidden>
    <button class="btn block" data-act="bc-try" style="margin-top:10px">${ICON.speak}<span>${t('listen')}</span></button>`,
    [...(cur ? [{ label: t('delete'), cls: 'danger', onClick: () => { b.custom.splice(idx, 1); State.save(); Board.render(); } }] : []),
    { label: t('save'), cls: 'primary', onClick: () => { const label = $('#bcLabel').value.trim().slice(0, 30); if (!label) { UI.toast(t('bNeedLabel')); return false; } const o = { id: cur ? cur.id : uid(), label, say: $('#bcSay').value.trim().slice(0, 120), e: $('#bcEmoji').value.trim().slice(0, 8) || '⭐', img }; if (cur) b.custom[idx] = o; else { if (b.custom.length >= 40) b.custom.shift(); b.custom.push(o); } State.save(); Board.cat = 'mine'; Board.expanded = false; Board.page = Math.floor(b.custom.indexOf(o) / BOARD_PAGE); Board.render(); UI.toast(t('saved')); } }]);
  $('#bcPhoto').addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; if (!f) return; try { const c = await Reader.shrink(f, 220); img = c.toDataURL('image/jpeg', 0.8); $('#bcPhotoL').textContent = t('bPhotoSet'); } catch (err) { } });
};
Act['board-add'] = () => Board.form(null);
Act['board-edit'] = (el) => { const i = +el.dataset.id; Board.form(i); };
Act['bc-try'] = () => Board.say($('#bcSay').value.trim() || $('#bcLabel').value.trim());

Act['pic-say'] = (el) => { const x = Board.day().find(y => y.id === el.dataset.id); if (x) Board.say(x.label); };
Act['pic-speak'] = () => { const todo = Board.day().filter(x => !x.done); if (!todo.length) return; Board.say(todo[1] ? Board.bt('pSayFirst').replace('{a}', todo[0].label).replace('{b}', todo[1].label) : Board.bt('pSayOnly').replace('{a}', todo[0].label)); };
Act['pic-done'] = (el) => Board.setDone(el.dataset.id, true);
Act['pic-toggle'] = (el) => Board.setDone(el.dataset.id, el.dataset.done !== 'true');
Act['pic-add'] = () => {
  let pick = -1;
  UI.sheet(t('pAdd'), `<span class="lbl">${t('pPick')}</span><div class="picgrid">${PICS.map((p, i) => `<button class="pg" data-i="${i}">${Board.picture(p[0], 54)}<b>${h(L() === 'ar' ? p[2] : p[1])}</b></button>`).join('')}</div>
    <div class="field" style="margin-top:14px"><label for="paOwn">${t('pOwn')}</label><input class="input" id="paOwn" dir="auto" maxlength="40"></div>
    <div class="field"><label for="paTime">${t('pTime')}</label><input class="input" id="paTime" type="time"></div>
    <div class="switch"><div class="t"><b>${t('pEvery')}</b><span class="sub">${t('pEverySub')}</span></div><button class="toggle" id="paEvery" role="switch" aria-checked="false" aria-label="${h(t('pEvery'))}"></button></div>`,
    [{ label: t('cancel') }, { label: t('save'), cls: 'primary', onClick: () => { const own = $('#paOwn').value.trim().slice(0, 40); if (pick < 0 && !own) { UI.toast(t('pPick')); return false; } const b = Board.cfg(); b.routine = b.routine || []; b.extras = b.extras || {}; const p = pick >= 0 ? PICS[pick] : null;
      const o = { id: uid(), e: p ? p[0] : '⭐', time: isTime($('#paTime').value) ? $('#paTime').value : '' }; if (own) o.label = own; else { o.en = p[1]; o.ar = p[2]; }
      if ($('#paEvery').classList.contains('on')) b.routine.push(o); else (b.extras[todayKey()] = b.extras[todayKey()] || []).push(o); State.save(); Board.render(); } }]);
  $$('#sheetBody .pg').forEach(x => x.addEventListener('click', () => { pick = +x.dataset.i; $$('#sheetBody .pg').forEach(y => y.classList.toggle('on', y === x)); }));
  $('#paEvery').addEventListener('click', e => { e.currentTarget.classList.toggle('on'); e.currentTarget.setAttribute('aria-checked', e.currentTarget.classList.contains('on')); });
};
Act['pic-manage'] = () => {
  const b = Board.cfg(); const tk = todayKey(); const lab = (x) => x.label || (L() === 'ar' ? x.ar : x.en) || '';
  const row = (x, src) => `<div class="item"><div class="ic">${Board.picture(x.e, 38)}</div><div class="txt"><b dir="auto">${h(lab(x))}</b><span class="sub">${h(src === 'rt' ? t('pEvery') : t('pToday'))}${x.time ? ' · ' + h(fmtTime(x.time)) : ''}</span></div><div class="end"><button class="btn sm danger" data-act="pic-del" data-src="${src}" data-id="${h(x.id)}" aria-label="${h(t('delete'))}: ${h(lab(x))}">${ICON.trash}</button></div></div>`;
  const rows = [...(b.routine || []).map(x => row(x, 'rt')), ...((b.extras || {})[tk] || []).map(x => row(x, 'ex'))].join('');
  UI.sheet(t('pManage'), rows ? `<div class="list">${rows}</div>` : `<p class="muted">${t('pNone')}</p>`, [{ label: t('close'), cls: 'primary' }]);
};
Act['pic-del'] = (el) => { const b = Board.cfg(); const tk = todayKey(); if (el.dataset.src === 'rt') b.routine = b.routine.filter(x => x.id !== el.dataset.id); else b.extras[tk] = (b.extras[tk] || []).filter(x => x.id !== el.dataset.id); State.save(); Board.render(); Act['pic-manage'](); };
