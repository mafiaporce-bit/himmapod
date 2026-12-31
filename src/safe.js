/* Himmapod — small safety helpers used by many screens.
   • hidePhones(): takes phone numbers out of a text. Used before anything goes to the AI, and before a place name is shared.
     The server does the same again (netlify/lib/phones.mjs is the same code; test/phones.test.mjs compares the two).
   • merge3() / adopt(): two tabs of Himmapod on one device keep both changes.
   • backupOK(): a backup file is checked completely before it replaces the plan.
   • Undo: only what the agent changed goes back; what the family did later stays. */
Object.assign(STR.en, { sfAgain: 'Your plan changed in the meantime, so I did nothing yet. Please look again.', sfKept: 'I kept {list}, because you changed it later.', aNoTime: 'I do not know the time, so I did not add it. What time?', rdTime: 'The letter gives no time. What time?', rdSure: 'Is this time right?', sfNoPhone: 'Everyone can see this name. Please take out the phone number.', sfNeedPhone: 'Please enter a phone number.', sfLong: '{what}: {n} letters too long. Please make it shorter, so nothing gets lost.', sfQrCut: 'Not everything fits in the code. Cut short: {list}. Make it shorter, or show the card itself.', sfMiss: 'Not marked as done', sfNoMedAdd: 'I never add medicine. Please add it yourself: My plan, then Add reminder.', sfYear: 'The letter does not say the year. Please check the date.', sfDay: '{date}: {n} planned.', sfDayNone: '{date}: nothing is planned.', sfPlanOf: 'Plan: {date}', sfExOld: 'The text of the letter has changed. Tap Explain again.', sfFs: 'Also delete Learn and play', sfFsS: 'Its children, notes, goals and routines are kept separately on this device.', sfFsFail: 'Learn and play could not be deleted. Nothing was deleted. Please try again.', sfAiOff: 'The AI is switched off, so this task stopped. Nothing more was sent.', sfPhoto: 'A phone number printed on a photo or PDF goes with it. To hide it, paste the text instead.', sfBackup: 'This backup is damaged. Your plan was not changed.', sfOld: 'Your plan changed in the meantime. Please ask me again.' });
Object.assign(STR.ar, { sfNoPhone: 'يستطيع الجميع رؤية هذا الاسم. يرجى حذف رقم الهاتف.', sfNeedPhone: 'يرجى إدخال رقم هاتف.', sfLong: '{what}: النص أطول من المسموح بـ {n} حرفاً. يرجى اختصاره حتى لا يضيع شيء.', sfQrCut: 'لا يتسع الرمز لكل شيء. تم اختصار: {list}. اختصر النص، أو أظهر البطاقة نفسها.', sfMiss: 'لم يُعلَّم كمنجز', sfNoMedAdd: 'لا أضيف الأدوية أبداً. يرجى إضافتها بنفسك: خطتي، ثم إضافة تذكير.', sfYear: 'لا تذكر الرسالة السنة. يرجى التحقق من التاريخ.', sfDay: '{date}: عدد المواعيد {n}.', sfDayNone: '{date}: لا يوجد شيء مخطط.', sfPlanOf: 'الخطة: {date}', sfExOld: 'تغيّر نص الرسالة. اضغط على الشرح مرة أخرى.', sfFs: 'احذف دعم العائلة أيضاً', sfFsS: 'الأطفال والملاحظات والأهداف والروتين فيه محفوظة بشكل منفصل على هذا الجهاز.', sfFsFail: 'تعذر حذف دعم العائلة. لم يُحذف أي شيء. يرجى المحاولة مرة أخرى.', sfAiOff: 'الذكاء الاصطناعي متوقف، لذلك توقفت هذه المهمة. لم يُرسل أي شيء آخر.', sfPhoto: 'رقم الهاتف المطبوع على صورة أو ملف PDF يُرسل معها. لإخفائه، الصق النص بدلاً من ذلك.', sfBackup: 'ملف النسخة الاحتياطية تالف. لم تتغير خطتك.', sfOld: 'تغيّرت خطتك في هذه الأثناء. يرجى أن تطلب مني مرة أخرى.' });
Object.assign(STR.tl, { sfNoPhone: 'Makikita ng lahat ang pangalang ito. Pakialis ang numero ng telepono.', sfNeedPhone: 'Pakilagay ang numero ng telepono.', sfLong: '{what}: sobra ng {n} letra. Pakiiklian para walang mawala.', sfQrCut: 'Hindi kasya ang lahat sa code. Naputol: {list}. Iklian ito, o ipakita mismo ang card.', sfMiss: 'Hindi pa minarkahang tapos', sfNoMedAdd: 'Hindi ako kailanman nagdadagdag ng gamot. Ikaw ang magdagdag: Plano ko, tapos Magdagdag ng paalala.', sfYear: 'Walang taon sa sulat. Pakitingnan ang petsa.', sfDay: '{date}: {n} ang nakaplano.', sfDayNone: '{date}: walang nakaplano.', sfPlanOf: 'Plano: {date}', sfExOld: 'Nagbago ang teksto ng sulat. Pindutin ulit ang paliwanag.', sfFs: 'Burahin din ang Family Support', sfFsS: 'Hiwalay na nakatago sa device na ito ang mga bata, tala, layunin at routine nito.', sfFsFail: 'Hindi mabura ang Family Support. Walang nabura. Pakisubukan ulit.', sfAiOff: 'Naka-off ang AI, kaya huminto ang gawaing ito. Wala nang ipinadala pa.', sfPhoto: 'Kasamang ipinapadala ang numero ng telepono na nakasulat sa larawan o PDF. Para itago ito, i-paste ang teksto.', sfBackup: 'Sira ang backup na ito. Hindi nabago ang plano mo.', sfOld: 'Nagbago na ang plano mo. Pakitanong ulit sa akin.' });
Object.assign(STR.hi, { sfNoPhone: 'यह नाम सबको दिखता है। कृपया फ़ोन नंबर हटा दें।', sfNeedPhone: 'कृपया फ़ोन नंबर लिखें।', sfLong: '{what}: {n} अक्षर ज़्यादा हैं। कृपया छोटा करें, ताकि कुछ छूटे नहीं।', sfQrCut: 'कोड में सब कुछ नहीं आ सकता। छोटा किया गया: {list}। इसे छोटा करें, या कार्ड ही दिखाएँ।', sfMiss: 'पूरा हुआ चिह्नित नहीं है', sfNoMedAdd: 'मैं दवा कभी नहीं जोड़ता। कृपया खुद जोड़ें: मेरी योजना, फिर रिमाइंडर जोड़ें।', sfYear: 'पत्र में साल नहीं लिखा है। कृपया तारीख़ जाँचें।', sfDay: '{date}: {n} तय हैं।', sfDayNone: '{date}: कुछ तय नहीं है।', sfPlanOf: 'योजना: {date}', sfExOld: 'पत्र का पाठ बदल गया है। समझाने का बटन फिर दबाएँ।', sfFs: 'Family Support भी मिटाएँ', sfFsS: 'इसके बच्चे, नोट, लक्ष्य और दिनचर्या इस डिवाइस पर अलग रखे जाते हैं।', sfFsFail: 'Family Support नहीं मिट सका। कुछ भी नहीं मिटाया गया। कृपया फिर कोशिश करें।', sfAiOff: 'AI बंद है, इसलिए यह काम रुक गया। आगे कुछ नहीं भेजा गया।', sfPhoto: 'फ़ोटो या PDF पर छपा फ़ोन नंबर उसके साथ जाता है। छिपाने के लिए पाठ पेस्ट करें।', sfBackup: 'यह बैकअप ख़राब है। आपकी योजना नहीं बदली।', sfOld: 'इस बीच आपकी योजना बदल गई। कृपया मुझसे फिर पूछें।' });
Object.assign(STR.ur, { sfNoPhone: 'یہ نام سب کو نظر آتا ہے۔ براہ کرم فون نمبر ہٹا دیں۔', sfNeedPhone: 'براہ کرم فون نمبر لکھیں۔', sfLong: '{what}: {n} حروف زیادہ ہیں۔ براہ کرم مختصر کریں تاکہ کچھ ضائع نہ ہو۔', sfQrCut: 'کوڈ میں سب کچھ نہیں آ سکتا۔ مختصر کیا گیا: {list}۔ اسے مختصر کریں، یا کارڈ ہی دکھائیں۔', sfMiss: 'مکمل نشان زد نہیں', sfNoMedAdd: 'میں دوا کبھی شامل نہیں کرتا۔ براہ کرم خود شامل کریں: میرا منصوبہ، پھر یاددہانی شامل کریں۔', sfYear: 'خط میں سال نہیں لکھا۔ براہ کرم تاریخ دیکھ لیں۔', sfDay: '{date}: {n} طے ہیں۔', sfDayNone: '{date}: کچھ طے نہیں۔', sfPlanOf: 'منصوبہ: {date}', sfExOld: 'خط کا متن بدل گیا ہے۔ وضاحت کا بٹن دوبارہ دبائیں۔', sfFs: 'Family Support بھی مٹائیں', sfFsS: 'اس کے بچے، نوٹس، اہداف اور معمولات اس ڈیوائس پر الگ محفوظ ہیں۔', sfFsFail: 'Family Support نہیں مٹ سکا۔ کچھ بھی نہیں مٹایا گیا۔ براہ کرم دوبارہ کوشش کریں۔', sfAiOff: 'AI بند ہے، اس لیے یہ کام رک گیا۔ مزید کچھ نہیں بھیجا گیا۔', sfPhoto: 'تصویر یا PDF پر چھپا فون نمبر اس کے ساتھ جاتا ہے۔ چھپانے کے لیے متن پیسٹ کریں۔', sfBackup: 'یہ بیک اپ خراب ہے۔ آپ کا منصوبہ نہیں بدلا۔', sfOld: 'اس دوران آپ کا منصوبہ بدل گیا۔ براہ کرم مجھ سے دوبارہ پوچھیں۔' });
Object.assign(STR.ml, { sfNoPhone: 'ഈ പേര് എല്ലാവർക്കും കാണാം. ദയവായി ഫോൺ നമ്പർ നീക്കുക.', sfNeedPhone: 'ദയവായി ഫോൺ നമ്പർ നൽകുക.', sfLong: '{what}: {n} അക്ഷരം കൂടുതലാണ്. ഒന്നും നഷ്ടപ്പെടാതിരിക്കാൻ ചുരുക്കുക.', sfQrCut: 'കോഡിൽ എല്ലാം കൊള്ളില്ല. ചുരുക്കിയത്: {list}. ഇത് ചുരുക്കുക, അല്ലെങ്കിൽ കാർഡ് തന്നെ കാണിക്കുക.', sfMiss: 'കഴിഞ്ഞതായി അടയാളപ്പെടുത്തിയിട്ടില്ല', sfNoMedAdd: 'ഞാൻ ഒരിക്കലും മരുന്ന് ചേർക്കില്ല. ദയവായി നിങ്ങൾ തന്നെ ചേർക്കുക: എന്റെ പ്ലാൻ, പിന്നെ ഓർമ്മപ്പെടുത്തൽ ചേർക്കുക.', sfYear: 'കത്തിൽ വർഷം പറയുന്നില്ല. ദയവായി തീയതി പരിശോധിക്കുക.', sfDay: '{date}: {n} എണ്ണം പ്ലാൻ ചെയ്തിട്ടുണ്ട്.', sfDayNone: '{date}: ഒന്നും പ്ലാൻ ചെയ്തിട്ടില്ല.', sfPlanOf: 'പ്ലാൻ: {date}', sfExOld: 'കത്തിലെ വാചകം മാറി. വിശദീകരണം വീണ്ടും അമർത്തുക.', sfFs: 'Family Support കൂടി മായ്ക്കുക', sfFsS: 'ഇതിലെ കുട്ടികൾ, കുറിപ്പുകൾ, ലക്ഷ്യങ്ങൾ, ദിനചര്യകൾ എന്നിവ ഈ ഉപകരണത്തിൽ വേറെയായി സൂക്ഷിച്ചിരിക്കുന്നു.', sfFsFail: 'Family Support മായ്ക്കാനായില്ല. ഒന്നും മായ്ച്ചിട്ടില്ല. വീണ്ടും ശ്രമിക്കുക.', sfAiOff: 'AI ഓഫാണ്, അതിനാൽ ഈ ജോലി നിന്നു. കൂടുതലൊന്നും അയച്ചിട്ടില്ല.', sfPhoto: 'ഫോട്ടോയിലോ PDF-ലോ അച്ചടിച്ച ഫോൺ നമ്പർ അതിനൊപ്പം പോകും. മറയ്ക്കാൻ വാചകം പേസ്റ്റ് ചെയ്യുക.', sfBackup: 'ഈ ബാക്കപ്പ് കേടാണ്. നിങ്ങളുടെ പ്ലാൻ മാറ്റിയിട്ടില്ല.', sfOld: 'ഇതിനിടയിൽ നിങ്ങളുടെ പ്ലാൻ മാറി. ദയവായി എന്നോട് വീണ്ടും ചോദിക്കുക.' });

/* the yes-or-no box of the chat, in the carers' languages (\u2068 … \u2069 keep a date or a name in one piece inside right-to-left text) */
Object.assign(STR.tl, { msAskT: 'Puwede ko bang gawin ito?', msYes: 'Oo, gawin mo', msNo: 'Hindi', msAsk_move: 'Ilipat ang {title} mula {from} papuntang {to}', msNoSaid: 'Sinabi mong hindi: {what}', aMoved: 'Inilipat', aDone: 'Minarkahang tapos', aSkipped: 'Nilaktawan', aNotFound: 'Hindi ko mahanap ang paalalang iyon, kaya walang nabago.', aNoMed: 'Hindi ako naglilipat o naglalaktaw ng gamot. Sundin ang payo ng doktor o pharmacist.', undoAll: 'Ibalik ang mga binago', undone: 'Naibalik na', aExists: 'Nasa plano mo na', conditions: 'Mga kondisyon', allergies: 'Mga allergy', medsList: 'Mga gamot' });
Object.assign(STR.hi, { msAskT: 'क्या मैं यह करूँ?', msYes: 'हाँ, करें', msNo: 'नहीं', msAsk_move: '{title} को {from} से {to} पर ले जाएँ', msNoSaid: 'आपने मना किया: {what}', aMoved: 'समय बदला गया', aDone: 'पूरा चिह्नित किया', aSkipped: 'छोड़ा गया', aNotFound: 'मुझे वह रिमाइंडर नहीं मिला, इसलिए कुछ नहीं बदला।', aNoMed: 'मैं दवा का समय नहीं बदलता और न छोड़ता हूँ। डॉक्टर या फार्मासिस्ट की सलाह मानें।', undoAll: 'ये बदलाव वापस लें', undone: 'बदलाव वापस लिए गए', aExists: 'पहले से आपकी योजना में है', conditions: 'बीमारियाँ', allergies: 'एलर्जी', medsList: 'दवाएँ' });
Object.assign(STR.ur, { msAskT: 'کیا میں یہ کروں؟', msYes: 'ہاں، کریں', msNo: 'نہیں', msAsk_move: '\u2068{title}\u2069 کو \u2068{from}\u2069 سے \u2068{to}\u2069 پر منتقل کریں', msNoSaid: 'آپ نے منع کیا: {what}', aMoved: 'وقت بدل دیا گیا', aDone: 'مکمل نشان زد کیا', aSkipped: 'چھوڑ دیا گیا', aNotFound: 'مجھے وہ یاددہانی نہیں ملی، اس لیے کچھ نہیں بدلا۔', aNoMed: 'میں دوا کا وقت نہیں بدلتا اور نہ چھوڑتا ہوں۔ ڈاکٹر یا فارماسسٹ کے مشورے پر عمل کریں۔', undoAll: 'یہ تبدیلیاں واپس لیں', undone: 'تبدیلیاں واپس لی گئیں', aExists: 'پہلے سے آپ کے منصوبے میں ہے', conditions: 'بیماریاں', allergies: 'الرجی', medsList: 'دوائیں' });
Object.assign(STR.ml, { msAskT: 'ഞാൻ ഇത് ചെയ്യട്ടെ?', msYes: 'അതെ, ചെയ്യൂ', msNo: 'വേണ്ട', msAsk_move: '{title}: {from}-ൽ നിന്ന് {to}-ലേക്ക് മാറ്റുക', msNoSaid: 'നിങ്ങൾ വേണ്ടെന്ന് പറഞ്ഞു: {what}', aMoved: 'മാറ്റി', aDone: 'കഴിഞ്ഞതായി അടയാളപ്പെടുത്തി', aSkipped: 'ഒഴിവാക്കി', aNotFound: 'ആ ഓർമ്മപ്പെടുത്തൽ കണ്ടെത്താനായില്ല, അതിനാൽ ഒന്നും മാറ്റിയില്ല.', aNoMed: 'ഞാൻ മരുന്നിന്റെ സമയം മാറ്റുകയോ ഒഴിവാക്കുകയോ ചെയ്യില്ല. ഡോക്ടറുടെയോ ഫാർമസിസ്റ്റിന്റെയോ നിർദേശം പാലിക്കൂ.', undoAll: 'ഈ മാറ്റങ്ങൾ പഴയപടിയാക്കുക', undone: 'പഴയപടിയാക്കി', aExists: 'ഇത് നിങ്ങളുടെ പ്ലാനിലുണ്ട്', conditions: 'രോഗാവസ്ഥകൾ', allergies: 'അലർജികൾ', medsList: 'മരുന്നുകൾ' });
STR.ar.msAsk_move = 'نقل \u2068{title}\u2069 من \u2068{from}\u2069 إلى \u2068{to}\u2069';

/* ---------- phone numbers ---------- */
//#phones (the same code is in netlify/lib/phones.mjs)
/** Arabic, Persian, Hindi and Malayalam digits become 0-9. The text keeps its length. */
function latin(s) { return String(s ?? '').replace(/[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u0D66-\u0D6F\uFF10-\uFF19]/g, c => { const n = c.charCodeAt(0); return String(n - [0x660, 0x6F0, 0x966, 0xD66, 0xFF10].find(z => n >= z && n < z + 10)); }); }
/** where the phone numbers are in a text: [[start, end], …]. Dates and times are left alone. all = every run of 7 or more digits (public names). */
function phoneSpots(text, all) {
  const s = latin(text); const out = []; const add = (re, ok) => { for (const m of s.matchAll(re)) if (!ok || ok(m[0])) out.push([m.index, m.index + m[0].replace(/[\s,.-]+$/, '').length]); };
  if (all) add(/[+(]{0,2}\d(?:[^\p{L}\d\n]{0,4}\d){6,}[\ufe0f\u20e3]*/gu);
  else {
    const hide = (x) => x.replace(/\d/g, '\u00a7'); let u = s;
    u = u.replace(/(?<!\d)(?:19|20)\d\d([-/.])(?:0?[1-9]|1[0-2])\1(?:0?[1-9]|[12]\d|3[01])(?!\d|[-.]\d)/g, hide).replace(/(?<!\d|\d[-.])(?:0?[1-9]|[12]\d|3[01])([-/.])(?:0?[1-9]|1[0-2])\1(?:19|20)?\d\d(?!\d|[-.]\d)/g, hide).replace(/(?<!\d|\d\.)(?:[01]?\d|2[0-3])\.[0-5]\d(?!\d|\.\d)/g, hide);
    const ok = (run, at) => {
      const d = run.replace(/\D/g, ''), g = run.match(/\d+/g), n = d.length;
      if (run[0] === '+' || /^(?:0|971)/.test(d)) return n >= 9 || g.some(x => x.length >= 7) || (g.length > 1 && g[g.length - 1].length === 4);
      if (/(?:aed|dhs?|dirhams?|usd|\$|fees?|price|cost|total|درهم|رسوم)[\s:.]*$/i.test(s.slice(Math.max(0, at - 14), at)) || /^\s*(?:aed|dhs?\b|dirhams?|درهم)/i.test(s.slice(at + run.length, at + run.length + 10))) return false;   // money
      if (g.some(x => x.length >= 7)) return true; if (n >= 10) return g.some(x => x.length >= 3) || g.every(x => x.length === 1);
      if (n === 9) return d[0] === '5' && (g.some(x => x.length >= 3) || g.every(x => x.length === 1));
      return /^(?:800|600|900)/.test(d) || (g.length > 1 && g[g.length - 1].length === 4 && g[g.length - 2].length === 3);
    };
    for (const m of u.matchAll(/[+(]{0,2}\d(?:[ \t\u00a0().\-\u2010-\u2015\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufe0f\u20e3]{0,4}\d){6,}/g)) if (ok(m[0], m.index)) out.push([m.index, m.index + m[0].length]);
    // written with commas, slashes, stars or over two lines: only when it starts like a phone number and has a group of 3 or more
    for (const m of u.matchAll(/(?<![\d\u00a7])(?:\+|00)?(?:971|0)(?:[ \t\u00a0().,;\u060c/_*\-]{0,4}(?:\r?\n[ \t]{0,4})?\d){7,10}(?!\d)/g)) { const n = m[0].replace(/\D/g, '').replace(/^00/, '').length; if (n >= 9 && n <= 12 && /\d{3}/.test(m[0])) out.push([m.index, m.index + m[0].length]); }
    // read out in ones or twos: "0 5 0, 1 2 3, 4 5 6 7", "+ 9 7 1, 5 0 ...", "05, 01, 23, 45, 67". Counting (1, 2, 3 ...) and lists of days (01, 08, 15, 22, 29) stay.
    for (const m of u.matchAll(/(?<![\d\u00a7]|\d[.:/])(?:\+[ \t]{0,3})?\d{1,3}(?:[ \t\u00a0.,;:\u060c()\-\u2010-\u2015]{1,5}\d{1,3}){4,40}(?![\d\u00a7]|[:/]\d)/g)) {
      const g = m[0].match(/\d+/g), d = g.join(''), n = d.length, ones = g.filter(x => x.length === 1).length >= g.length - 1;
      if (g.every((x, i) => !i || +x > +g[i - 1]) && new Set(m[0].match(/\D+/g)).size < 2 || /\d:\d/.test(m[0]) || /\d\.\d/.test(m[0]) && /[ ,]/.test(m[0]) || !(ones || g.every(x => x.length === 2))) continue;
      if (/^\+|^(?:00)?971/.test(m[0]) ? n >= 10 : /^0/.test(d) ? n >= 9 : ones && (/^5/.test(d) ? n === 9 : /^(?:800|600)/.test(d) ? n >= 7 && n <= 10 : /^\d(?: \d){2}, \d(?: \d){3}$/.test(m[0]))) out.push([m.index, m.index + m[0].length]);
    }
  }
  // said in words: "zero five zero one two three …"
  const w = 'zero|oh|one|two|three|four|five|six|seven|eight|nine|double|triple|plus|صفر|واحد|اثنين|اثنان|ثلاثة|أربعة|اربعة|خمسة|ستة|سبعة|ثمانية|تسعة|शून्य|एक|दो|तीन|चार|पांच|पाँच|छह|छः|सात|आठ|नौ|ایک|دو|تین|چار|پانچ|چھ|سات|آٹھ|نو|sero|isa|dalawa|tatlo|apat|lima|anim|pito|walo|siyam|പൂജ്യം|ഒന്ന്|രണ്ട്|മൂന്ന്|നാല്|അഞ്ച്|ആറ്|ഏഴ്|എട്ട്|ഒമ്പത്';
  add(new RegExp(`(?:(?<![\\p{L}\\p{M}\\p{N}])(?:${w}|\\d{1,4})(?![\\p{L}\\p{M}\\p{N}])[ \\t,.-]*){7,}`, 'giu'), x => (x.match(/\p{L}+/gu) || []).length >= 5);
  return out.sort((a, b) => a[0] - b[0]);
}
function hidePhones(text, by = '[number hidden]', all = false) {
  const s = String(text ?? ''); let out = '', at = 0; for (const [a, b] of phoneSpots(s, all)) { if (b <= at) continue; out += s.slice(at, Math.max(a, at)) + (a < at ? '' : by); at = b; } return out + s.slice(at);
}
/** the same for everything inside a request. Ids stay whole; a photo or PDF is sent as it is (the app says so). */
function hideDeep(v, key = '') {
  if (typeof v === 'string') {
    if (/^(?:occ|id|key|offer)$/.test(key) && /^(?=.*[a-z])[\w-]{1,40}(?:\|\d{4}-\d\d-\d\d)?$/i.test(v)) return v;
    if (key === 'result' && v[0] === '{') { try { return JSON.stringify(hideDeep(JSON.parse(v))); } catch (e) { /* cut short: hidden as plain text */ } }
    return hidePhones(v);
  }
  if (Array.isArray(v)) return v.map(x => hideDeep(x, key));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'image' || k === 'pdf' ? x : hideDeep(x, k)]));
  return v;
}
//#end
/* ---------- names of medicines ----------
   The names of the saved medicines (medicine reminders and the emergency card) never leave the phone: everything that goes out says "medicine".
   Whole words only. Ordinary words ("Daily medicine", "Vitamins") and the names of people are not names of medicines. The screen keeps the real names. */
const Meds = {
  GEN: /^(?:med(?:icine|ication|s)?s?|tab(?:let)?s?|pills?|cap(?:sule)?s?|drops?|syrups?|injections?|inhalers?|creams?|doses?|vitamins?|دواء|أدوية|حبة|حبوب|gamot|दवा|دوا|മരുന്ന്)$/iu,
  CUT: new RegExp('^(?:after|before|with|without|for|to|from|at|until|by|on|in|because|dr|doctor|بعد|قبل|مع|من|في|إلى|الى)$', 'iu'),
  WORDS: new Set(`a an the and or of in on at to for from by with without after before until about no not none nil na nothing unknown yes ok my our your his her their its it is are be was as if when then than so only also plus per each every all both any some more less extra other another same new old last next first second third half quarter one two three four five six seven eight nine ten once twice thrice times time daily weekly monthly hourly day days week weeks weekday weekdays weekend month months year years hour hours minute minutes morning mornings noon midday afternoon evening evenings night nights nightly bedtime bed sleep today tomorrow monday tuesday wednesday thursday friday saturday sunday mon tue wed thu fri sat sun
january february march april may june july august september october november december am pm early late now soon always sometimes needed need regular normal usual long short term slow fast release strong strength mild low high small big little large
medicine medicines medication medications meds med drug drugs tablet tablets tab tabs pill pills capsule capsules cap caps drop drops syrup syrups suspension solution liquid powder sachet sachets injection injections shot shots needle pen patch patches inhaler inhalers puff puffs pump spray sprays nebuliser nebulizer cream creams ointment gel lotion dose doses dosage spoon spoons teaspoon tablespoon cup bottle box pack packet strip refill refills prescription prescribed prescriptions pharmacy pharmacist chemist doctor dr nurse clinic hospital treatment therapy remedy supplement supplements vitamin vitamins multivitamin multivitamins minerals antibiotic antibiotics painkiller painkillers list names name reminder check mg mcg ml gram grams unit units percent
take takes taking taken give gives giving given drink drinks swallow chew apply use used using put inject keep buy bring get order collect ask remember remind dont do stop start finish continue see show call school home work bus car park mall shop place travel trip visit going out class session appointment lunch lunchtime breakfast dinner supper snack meal meals food eat eating empty full stomach water milk juice yoghurt yogurt honey bread rice fruit apple banana egg eggs cheese sugar salt oil fish cod chicken meat nuts nut soy tea coffee chocolate
eye eyes ear ears nose nasal mouth skin head hair hand hands foot feet leg legs arm arms back chest throat tooth teeth heart blood pressure lung lungs bone bones muscle tummy belly body left right side pain ache headache fever cold flu cough allergy allergies asthma epilepsy seizure seizures diabetes sugar attention focus calm anxiety mood behaviour behavior infection swelling itch rash reflux constipation
red blue green yellow white pink orange purple brown black grey gray round
child children kid kids baby boy girl son daughter mum mom mother dad father sister brother family friend teacher carer nanny driver him her them me us you we i he she they
done due missed skipped planned moved upcoming pending active applied todo renewal goal task chat
دواء أدوية ادوية حبة حبتان حبتين حبات حبوب قرص أقراص كبسولة كبسولات جرعة جرعات شراب قطرة قطرات بخاخ بخة بخات كريم مرهم إبرة ابرة حقنة ملعقة فيتامين فيتامينات مكمل مضاد حيوي مسكن وصفة صيدلية طبيب دكتور دكتورة صباح صباحا صباحي مساء مساءا مسائي ظهر ظهرا عصر مغرب عشاء ليل ليلا ليلة نوم يوم يوميا يومي أيام كل مرة مرتين مرات ساعة ساعات أسبوع اسبوع شهر أكل اكل طعام فطور إفطار افطار غداء وجبة ماء حليب عصير بعد قبل مع بدون من في على إلى الى عند و أو او تناول حسب خذ أخذ اخذ إعطاء اعطاء أعط اعط وقت موعد تذكير عين أذن انف أنف ضغط سكر ألم حرارة لا يوجد شيء ملغ ملغم مل غرام وحدة الاحد الاثنين الثلاثاء الأربعاء الخميس الجمعة السبت أحد اثنين ثلاثاء أربعاء خميس جمعة سبت
gamot gamutan tableta kapsula patak bitamina umaga tanghali hapon gabi araw arawan linggo inumin uminom painumin ng sa mga ang ni at bago pagkatapos kumain kain pagkain tubig wala oras
दवा दवाई दवाइयाँ गोली गोलियाँ सिरप बूँदें विटामिन सुबह दोपहर शाम रात रोज़ रोज दिन बार खाने खाना के की का को से बाद पहले साथ में और दें लें पानी दूध नहीं कोई
دوا دوائی دوائیں گولی گولیاں شربت قطرے وٹامن صبح دوپہر شام رات روز روزانہ دن بار کھانے کھانا کے کی کا کو سے بعد پہلے ساتھ میں اور دیں لیں پانی دودھ نہیں کوئی
മരുന്ന് മരുന്നുകൾ ഗുളിക ഗുളികകൾ സിറപ്പ് തുള്ളി വിറ്റാമിൻ രാവിലെ ഉച്ചയ്ക്ക് ഉച്ച വൈകുന്നേരം വൈകിട്ട് രാത്രി ദിവസവും ദിവസം ഭക്ഷണത്തിന് ഭക്ഷണം ശേഷം മുമ്പ് വെള്ളം പാൽ ഇല്ല`.split(/\s+/)),
  common(w) { const x = w.toLowerCase().replace(/\u064b/g, ''); return this.WORDS.has(x) || /^[\u0600-\u06ff]+$/.test(x) && [/^ال/, /^لل/, /^[وفبلك]/, /^[وفبك]ال/].some(p => p.test(x) && this.WORDS.has(x.replace(p, ''))) || /^[a-z]?\d+[a-z]{0,4}$/.test(x) || x.replace(/[\p{M}]/gu, '').length < 3; },   // "5mg", "B12"
  /** the names in one saved text: "Give DemoMedX 5 mg to Sami after lunch" gives "DemoMedX" */
  pick(text, people, out) {
    latin(text).normalize('NFC').split(/[:()\[\]\n,;،؛•+&|/]| [-\u2010-\u2015] /).forEach(part => {
      let run = [], seen = false, off = false; const end = () => { const l = run; run = []; while (l.length && this.common(l[0])) l.shift(); while (l.length && this.common(l[l.length - 1])) l.pop(); if (!l.length) return; seen = true; if (l.length > 1) out.add(l.join(' ')); l.filter(w => !this.common(w)).forEach(w => out.add(w)); };
      part.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).forEach(w => {
        if (this.CUT.test(w)) { end(); if (seen) off = true; return; }
        if (off || people.has(w.toLowerCase())) { end(); return; }
        if (this.GEN.test(w)) { end(); seen = true; return; }
        if (this.common(w) && !run.length) return; run.push(w);
      }); end();
    });
  },
  key: '', list: null, rx: null,
  /** one pattern for all saved names, or null */
  find() {
    const st = State.get(); if (!st) return null; const own = st.reminders.filter(r => r && r.kind === 'medicine');
    const from = [own.map(r => [r.title, r.notes]), st.person.meds, st.person.name, st.user.name, st.contacts.map(c => c.name), own.map(r => r.who)], key = JSON.stringify(from); if (key === this.key) return this.rx; this.key = key;
    const people = new Set([st.person.name, st.user.name, ...st.contacts.map(c => c.name), ...own.map(r => r.who)].join(' ').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean)), out = new Set();
    own.forEach(r => { this.pick(r.title || '', people, out); for (const m of latin(r.notes || '').matchAll(/([\p{L}][\p{L}\p{M}\d-]{2,})\s*\d+(?:[.,]\d+)?\s*(?:mg|mcg|µg|ml|iu|ملغ|مل)(?![\p{L}\p{M}])/giu)) this.pick(m[1], people, out); }); this.pick(st.person.meds || '', people, out);   // in a note only what stands before a strength: "DemoMedX 5 mg"
    this.list = [...out].sort((a, b) => b.length - a.length);
    const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    this.rx = this.list.length ? new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])(?:[وفبلك]?(?:ال)?(?=[\\u0600-\\u06ff]))?(?:${this.list.map(n => n.split(' ').map(esc).join('[\\s_.\\u2010-\\u2015-]*')).join('|')})(?:[\\s-]*\\d+(?:[.,]\\d+)?\\s*(?:mg|mcg|µg|ml|iu|ملغ|ملغم|مل)|\\d+)?(?![\\p{L}\\p{M}_])`, 'giu') : null;
    return this.rx;
  },
  has(text) { const rx = this.find(); return !!rx && String(text ?? '').normalize('NFC').search(rx) >= 0; },
  word(x) { return /[\u0600-\u06ff]/.test(x) ? L() === 'ur' ? 'دوا' : 'الدواء' : /[\u0900-\u097f]/.test(x) ? 'दवा' : /[\u0d00-\u0d7f]/.test(x) ? 'മരുന്ന്' : 'medicine'; },
  hide(text) { const s = String(text ?? ''), rx = this.find(); return rx ? s.normalize('NFC').replace(rx, x => this.word(x)) : s; },
};
/** the names of medicines in everything of a request. Words that belong to the program (kinds, ids, days) stay whole. */
function hideMeds(v, key = '') {
  if (typeof v === 'string') return /^(?:occ|id|key|offer|task|mode|lang|kind|status|role|em|cats|has|device|job|date|time|now|weekday|repeat|where|vote|image|pdf)$/.test(key) && !/\s\S+\s/.test(v) ? v : Meds.hide(v);
  if (Array.isArray(v)) return v.map(x => hideMeds(x, key));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'image' || k === 'pdf' ? x : hideMeds(x, k)]));
  return v;
}
/** the one gate for everything that leaves the phone in plain words: no phone number, no name of a medicine */
const goesOut = v => hideMeds(hideDeep(v));
/** the first n letters, and never half an emoji (half of one breaks a WhatsApp link) */
function cut(s, n) {
  s = String(s ?? ''); if (!(s.length > n)) return s; let k = 0; const a = Math.max(0, n - 80);
  if (window.Intl && Intl.Segmenter) for (const x of new Intl.Segmenter().segment(s.slice(a, n + 40))) { const e = a + x.index + x.segment.length; if (e > n) break; k = e; }
  if (!k) k = /[\ud800-\udbff]/.test(s[n - 1]) ? n - 1 : n; return s.slice(0, k);
}
/** a number the phone can dial: digits, and + in front */
function dial(s) { const d = latin(s).replace(/[^\d+]/g, ''); return d.replace(/(?!^)\+/g, ''); }
/** a phone number as it is saved: only what belongs to a number, in digits every phone understands */
function cleanPhone(s) { const x = latin(s).replace(/[^\d+\s()-]/g, ' ').replace(/\(\s*\)/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30); return dial(x).replace('+', '').length >= 3 ? x : ''; }
/** a short buzz. Browsers block it (and complain) before the first tap. */
function buzz(p) { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) { } }

/** Before "Saved": is a text longer than what can be kept? Then it says so above that box, and the form stays open with everything in it. F = [[box, letters, name of the field], …] */
function tooLong(F) {
  $$('#sheetBody .merr').forEach(x => x.remove()); const n = ([q, max]) => ($(q) ? $(q).value.trim().length : 0) - max, long = F.filter(f => n(f) > 0); if (!long.length) return false;
  long.forEach(f => $(f[0]).insertAdjacentHTML('beforebegin', `<p class="merr" role="alert">${h(t('sfLong', { what: t(f[2]), n: n(f) }))}</p>`)); $(long[0][0]).focus({ preventScroll: true }); $('#sheetBody .merr').scrollIntoView({ block: 'start' }); return true;
}

/* ---------- two tabs on one device ---------- */
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const sorted = (v) => JSON.stringify(v, (k, x) => isObj(x) ? Object.keys(x).sort().reduce((o, y) => { o[y] = x[y]; return o; }, {}) : x);
/** the same content: family sharing writes the fields of an item in another order, and that is not a change */
function sameJSON(a, b) { return a === b || JSON.stringify(a) === JSON.stringify(b) || (!!a && !!b && typeof a === 'object' && typeof b === 'object' && sorted(a) === sorted(b)); }
/** saves an edited item. When it was deleted meanwhile (another tab, another family phone), it is put back: "Saved" must be true. */
function keepItem(list, x, o) { const l = State.get()[list], now = l.find(y => y.id === x.id); if (now) return Object.assign(now, o); Object.assign(x, o); l.push(x); return x; }
/** b = what both tabs started from, m = mine, t = the other tab's. Both changes are kept; for the very same field, mine counts. */
function merge3(b, m, t) {
  if (sameJSON(m, t) || sameJSON(t, b)) return m; if (sameJSON(m, b)) return t;
  if (isObj(m) && isObj(t)) {
    b = isObj(b) ? b : {}; const out = {};
    new Set([...Object.keys(m), ...Object.keys(t)]).forEach(k => { const im = k in m, it = k in t; if (im && it) out[k] = merge3(b[k], m[k], t[k]); else if (im ? !(k in b) || !sameJSON(m[k], b[k]) : !(k in b) || !sameJSON(t[k], b[k])) out[k] = im ? m[k] : t[k]; });
    return out;
  }
  if (Array.isArray(m) && Array.isArray(t)) {
    b = Array.isArray(b) ? b : []; const ids = (a) => a.every(x => isObj(x) && x.id);
    if (ids(m) && ids(t) && ids(b)) {
      const by = (a) => new Map(a.map(x => [x.id, x])), M = by(m), T = by(t), B = by(b), out = []; const gone = (x) => B.has(x.id) && sameJSON(x, B.get(x.id));
      m.forEach(x => { if (T.has(x.id)) out.push(merge3(B.get(x.id), x, T.get(x.id))); else if (!gone(x)) out.push(x); }); t.forEach(x => { if (!M.has(x.id) && !gone(x)) out.push(x); }); return out;
    }
    const n = b.length, starts = (a) => a.length >= n && sameJSON(a.slice(0, n), b); if (starts(m) && starts(t)) return [...b, ...t.slice(n), ...m.slice(n)];   // the chat: both added at the end
    if (n && [m, t, b].every(a => a.every(isObj))) {   // a full chat: the oldest messages went away and new ones came
      const cut = (a) => { for (let i = 0; i < n; i++) if (a.length >= n - i && sameJSON(a.slice(0, n - i), b.slice(i))) return i; return -1; }; const i = cut(m), j = cut(t);
      if (i >= 0 && j >= 0) return [...b.slice(Math.max(i, j)), ...t.slice(n - j), ...m.slice(n - i)];
    }
  }
  return m;
}
/** puts the new values into the same objects, so a form that is open still writes into the living plan */
function adopt(a, b) {
  if (a === b) return a;
  if (isObj(a) && isObj(b)) { Object.keys(a).forEach(k => { if (!(k in b)) delete a[k]; }); Object.keys(b).forEach(k => { a[k] = adopt(a[k], b[k]); }); return a; }
  if (Array.isArray(a) && Array.isArray(b)) { const old = new Map(a.filter(x => isObj(x) && x.id).map(x => [x.id, x])); const next = b.map(x => isObj(x) && old.has(x.id) ? adopt(old.get(x.id), x) : x); a.splice(0, a.length, ...next); return a; }
  return b;
}
/** the other tab saved something: show it here too (an open form stays open) */
function otherTab(was) {
  if (!was && State.get().onboarded) { $('#onboard').classList.remove('show'); UI.applySettings(); UI.day = todayKey(); UI.go('ask'); return; }
  UI.applySettings(); Pro.recheck(); Notify.schedule(); if (UI.sheetOpen) return; if (Board.isOpen()) Board.render(); else UI.render();
}
window.addEventListener('storage', e => {
  if (e.key === null || (e.key === LS_KEY && e.newValue === null)) { if (State.get() && State.get().onboarded) location.reload(); return; }   // deleted in the other tab: gone here too
  if (e.key !== LS_KEY || !State.get()) return; const was = State.get().onboarded; if (State.pull()) otherTab(was);
});

/* ---------- backup ---------- */
function backupOK(j) {
  const S = (v) => v === undefined || typeof v === 'string', text = (v) => typeof v === 'string', opt = (o, ks) => ks.every(k => S(o[k])), id = (o) => typeof o.id === 'string' && !!o.id;
  if (!isObj(j) || !isObj(j.settings) || !Array.isArray(j.reminders)) return false;
  const list = (k, ok) => j[k] === undefined || (Array.isArray(j[k]) && j[k].every(x => isObj(x) && ok(x)));
  const map = (k, ok) => j[k] === undefined || (isObj(j[k]) && Object.values(j[k]).every(ok));
  return S(j.settings.lang) && (j.settings.lang === undefined || !!STR[j.settings.lang]) && (j.settings.textSize === undefined || Number.isFinite(j.settings.textSize))
    && ['user', 'person', 'meta', 'board', 'guides', 'pro'].every(k => j[k] === undefined || isObj(j[k])) && opt(j.user || {}, ['name', 'role'])
    && (!j.person || (opt(j.person, ['name', 'emirate', 'conditions', 'allergies', 'meds', 'blood']) && (j.person.needs === undefined || (Array.isArray(j.person.needs) && j.person.needs.every(text)))))
    && list('reminders', r => id(r) && text(r.title) && !!KIND_ICON[r.kind] && isTime(r.time) && opt(r, ['who', 'notes', 'start', 'until']) && (r.once ? isKey(r.date) : Array.isArray(r.days) && r.days.every(d => Number.isInteger(d) && d >= 0 && d <= 6)))
    && list('contacts', c => id(c) && text(c.name) && opt(c, ['phone', 'relation'])) && list('docs', d => id(d) && text(d.text) && S(d.title) && text(d.created)) && list('places', p => id(p) && text(p.name) && opt(p, ['area', 'spots', 'quiet', 'notes', 'updated']))
    && list('benefits', b => id(b) && ['todo', 'applied', 'active', 'na'].includes(b.status) && opt(b, ['key', 'title', 'expiry', 'notes']) && (!b.expiry || isKey(b.expiry))) && list('chat', m => ['me', 'bot'].includes(m.role) && S(m.text)) && list('missions', id)
    && (!j.plan || (isObj(j.plan) && Array.isArray(j.plan.items) && j.plan.items.every(x => isObj(x) && opt(x, ['key', 'title', 'why', 'authority']) && [x.steps, x.documents].every(Array.isArray) && x.steps.every(s => isObj(s) && text(s.text)))))
    && ['custom', 'routine'].every(k => !j.board || j.board[k] === undefined || (Array.isArray(j.board[k]) && j.board[k].every(x => isObj(x) && id(x))))
    && map('status', v => v === 'done' || v === 'skipped') && map('moves', v => isObj(v) && isKey(v.date) && isTime(v.time));
}
/** draws the main parts once with the new data; anything broken throws before the old plan is replaced */
function tryAll() { for (let i = -7; i <= 7; i++) Sched.on(addDays(todayKey(), i)); Sched.alerts(); ECard.text(); QR.text(true); Agent.context(); Fam.pack(); Board.day(); Pro.build(); Mission.list().forEach(m => Mission.viewHTML(m)); [...Array(State.get().chat.length).keys()].forEach(i => Chat.html(State.get().chat[i], i)); ['Today', 'Ask', 'Benefits', 'Places', 'Family'].forEach(x => UI['render' + x]()); }

/* ---------- Undo: only what the agent changed ---------- */
const Undo = {
  LISTS: ['reminders', 'benefits', 'places'], MAPS: ['status', 'moves'],
  /** what is different now from a picture of the plan taken before (Actions.snap) */
  diff(before) {
    const b = JSON.parse(before), a = JSON.parse(Actions.snap()), ops = []; const ch = (o, x, y, k) => { if (!sameJSON(x[k], y[k])) o[k] = { ...(k in x ? { was: x[k] } : {}), ...(k in y ? { now: y[k] } : {}) }; };
    this.LISTS.forEach(k => { const B = new Map(b[k].map(x => [x.id, x])); a[k].forEach(x => { const o = B.get(x.id); if (!o) { ops.push({ k, id: x.id, add: x }); return; } const f = {}; new Set([...Object.keys(o), ...Object.keys(x)]).forEach(p => ch(f, o, x, p)); if (Object.keys(f).length) ops.push({ k, id: x.id, f }); }); });
    this.MAPS.forEach(k => new Set([...Object.keys(b[k]), ...Object.keys(a[k])]).forEach(id => { const f = {}; ch(f, b[k], a[k], id); if (f[id]) ops.push({ k, id, ...f[id] }); }));
    return ops;
  },
  /** takes the agent's changes back. A field, or a new item, that the family changed, moved or marked afterwards stays as the family left it. Returns the names of what stayed. */
  revert(ops) {
    const st = State.get(), list = P2.arr(ops).slice().reverse(), kept = new Set(), keep = x => { if (x) kept.add(P2.str(x.name || (x.status ? Benefits.title(x) : x.title), 60)); };
    const back = (o, p, c, x) => { if (!sameJSON(o[p], c.now)) { if (!sameJSON(o[p], c.was)) keep(x); return; } if ('was' in c) o[p] = c.was; else delete o[p]; };
    const mine = id => list.some(c => c.k === 'status' && c.id === id && 'now' in c && c.now === st.status[id]);   // the agent's own mark
    const one = c => {
      if (this.MAPS.includes(c.k)) { const r = st.reminders.find(o => o.id === c.id.split('|')[0]); if (c.k === 'moves' && st.status[c.id] && !mine(c.id)) return keep(r); back(st[c.k], c.id, c, r); return; }   // moved by the agent, then marked by the family: it stays on that day
      const x = st[c.k].find(o => o.id === c.id); if (!x) return;
      if (c.f) { Object.entries(c.f).forEach(([p, v]) => back(x, p, v, x)); return; }
      if (!Object.keys({ ...x, ...c.add }).every(p => sameJSON(x[p], c.add[p]) || !x[p] && !c.add[p])) return keep(x);
      if (c.k === 'reminders' && this.MAPS.some(k => Object.keys(st[k]).some(o => o.startsWith(c.id + '|')))) return keep(x);   // the agent's own marks and moves are gone already: these are the family's
      if (x.way && list.some(d => d.k === 'reminders' && d.add && !d.add.way && (x.way.visit ? d.id === x.way.visit : d.add.date === x.date) && st.reminders.some(r => r.id === d.id))) return;   // the visit stays, so its "Time to go" stays too
      st[c.k] = st[c.k].filter(o => o !== x);
    };
    list.filter(c => !c.add?.way).forEach(one); list.filter(c => c.add?.way).forEach(one);
    State.save(); Notify.schedule(); return [...kept];
  },
  said(kept, all) { return kept?.length ? t('sfKept', { list: kept.join(', ') }) : t(all); },
};

/* The Kokoro voice (about 90 MB, up to version 4.4.3) froze phones. It is gone: give its space back. */
setTimeout(() => { try { if (window.caches) ['transformers-cache', 'kokoro-voices'].forEach(k => caches.delete(k).catch(() => { })); } catch (e) { } }, 4000);
