/* Himmapod — messages and contacts by voice.
   "Send a message to my mum" → who → what → Himmapod reads it back with the name → "yes" → WhatsApp opens with it ready.
   "Save my sister's number" → name → number → read back → "yes" → saved.
   All of this happens on the phone: these words, names and numbers are marked `local`, are never sent to the AI,
   and are always read by the phone's own voice. Nothing is opened or saved without a clear yes. */
Object.assign(STR.en, {
  contacts: 'People to call and message', addContact: 'Add person', mgSugg: 'Send a message', mgEm: 'Show on the emergency card',
  mgWho: 'Who is the message for?', mgWhich: 'Which one?', twNames: 'Two names are the same. Tap the right number, or say first or second.', mgWhat: 'What do you want to say to {who}?', mgReview: 'Your message to {who}:', mgAsk: 'Shall I send it to {who}?',
  mgYes: 'Yes, send it', mgNo: 'No', mgRepeat: 'Read it again', mgChange: 'Okay, not sent. What would you like to change?', mgText: 'The words', mgOther: 'The person',
  mgOpen: 'Opening WhatsApp for {who}. Your message is ready there. Press Send in WhatsApp.', mgCancel: 'Okay. Nothing was sent.', mgSay: 'I did not understand. Please say yes, no, or read it again.',
  mgNoNum: 'I don\'t have a number for {who} yet. Shall I save it now?', mgSaveYes: 'Yes, save it', mgNew: 'Who is it? For example, say: my sister Sara.', mgName: 'What is the name?', mgSkip: 'No name',
  mgNum: 'What is the phone number for {who}? Say all the numbers slowly.', mgBad: 'That number does not look right. A mobile number in the UAE has 10 numbers and starts with 0 5. For another country, start with plus and the country code. Please say it again.',
  mgNumOk: '{who}. The number is {num}. Is it right?', mgAgain: 'No, say it again', mgOld: 'This will change the old number.', mgSaved: 'Saved: {who}.', mgTip: 'Now you can say: send a message to {who}.', mgNotSaved: 'Okay. Nothing was saved.',
});
Object.assign(STR.ar, {
  contacts: 'أشخاص للاتصال والمراسلة', addContact: 'إضافة شخص', mgSugg: 'أرسل رسالة', mgEm: 'إظهاره في بطاقة الطوارئ',
  mgWho: 'لمن الرسالة؟', mgWhich: 'أي واحد؟', mgWhat: 'ماذا تريد أن تقول إلى {who}؟', mgReview: 'رسالتك إلى {who}:', mgAsk: 'هل أرسلها إلى {who}؟',
  mgYes: 'نعم، أرسلها', mgNo: 'لا', mgRepeat: 'اقرأها مرة أخرى', mgChange: 'حسناً، لم تُرسل. ماذا تريد أن تغيّر؟', mgText: 'الكلام', mgOther: 'الشخص',
  mgOpen: 'أفتح واتساب إلى {who}. رسالتك جاهزة هناك. اضغط إرسال في واتساب.', mgCancel: 'حسناً. لم يُرسل أي شيء.', mgSay: 'لم أفهم. قل من فضلك نعم، أو لا، أو اقرأها مرة أخرى.',
  mgNoNum: 'ليس لدي رقم {who} بعد. هل أحفظه الآن؟', mgSaveYes: 'نعم، احفظه', mgNew: 'من هو؟ قل مثلاً: أختي سارة.', mgName: 'ما الاسم؟', mgSkip: 'بدون اسم',
  mgNum: 'ما رقم هاتف {who}؟ قل كل الأرقام ببطء.', mgBad: 'هذا الرقم لا يبدو صحيحاً. رقم الجوال في الإمارات من 10 أرقام ويبدأ بـ 0 5. لدولة أخرى ابدأ بزائد ثم رمز الدولة. قله مرة أخرى من فضلك.',
  mgNumOk: '{who}. الرقم هو {num}. هل هو صحيح؟', mgAgain: 'لا، سأعيده', mgOld: 'سيتغيّر الرقم القديم.', mgSaved: 'تم الحفظ: {who}.', mgTip: 'يمكنك الآن أن تقول: أرسل رسالة إلى {who}.', mgNotSaved: 'حسناً. لم يُحفظ أي شيء.',
});
{ const add = (l, o) => Object.assign(STR[l], o);
  add('tl', { mgSugg: 'Magpadala ng mensahe', mgWho: 'Para kanino ang mensahe?', mgWhich: 'Sino sa kanila?', mgWhat: 'Ano ang gusto mong sabihin kay {who}?', mgReview: 'Ang mensahe mo kay {who}:', mgAsk: 'Ipadala ko ba ito kay {who}?', mgYes: 'Oo, ipadala', mgNo: 'Hindi', mgRepeat: 'Basahin ulit', mgChange: 'Sige, hindi ipinadala. Ano ang gusto mong baguhin?', mgText: 'Ang sasabihin', mgOther: 'Ang tao', mgOpen: 'Binubuksan ang WhatsApp para kay {who}. Handa na roon ang mensahe mo. Pindutin ang Send sa WhatsApp.', mgCancel: 'Sige. Walang ipinadala.', mgSay: 'Hindi ko naintindihan. Sabihin ang oo, hindi, o basahin ulit.', mgNoNum: 'Wala pa akong numero ni {who}. I-save ko na ba ngayon?', mgSaveYes: 'Oo, i-save', mgNew: 'Sino siya? Halimbawa: Sara.', mgName: 'Ano ang pangalan?', mgSkip: 'Walang pangalan', mgNum: 'Ano ang numero ng telepono ni {who}? Sabihin nang dahan-dahan ang lahat ng numero.', mgBad: 'Parang hindi tama ang numero. Ang mobile sa UAE ay may 10 numero at nagsisimula sa 0 5. Para sa ibang bansa, magsimula sa plus at country code. Pakiulit.', mgNumOk: '{who}. Ang numero ay {num}. Tama ba?', mgAgain: 'Hindi, uulitin ko', mgOld: 'Papalitan nito ang lumang numero.', mgSaved: 'Na-save: {who}.', mgTip: 'Puwede ka nang magpadala ng mensahe kay {who}.', mgNotSaved: 'Sige. Walang na-save.' });
  add('hi', { mgSugg: 'संदेश भेजें', mgWho: 'संदेश किसके लिए है?', mgWhich: 'इनमें से कौन?', mgWhat: '{who} से आप क्या कहना चाहते हैं?', mgReview: '{who} के लिए आपका संदेश:', mgAsk: 'क्या मैं इसे {who} को भेजूँ?', mgYes: 'हाँ, भेजें', mgNo: 'नहीं', mgRepeat: 'फिर से पढ़ें', mgChange: 'ठीक है, नहीं भेजा। आप क्या बदलना चाहते हैं?', mgText: 'संदेश के शब्द', mgOther: 'व्यक्ति', mgOpen: '{who} के लिए WhatsApp खोल रहा हूँ। आपका संदेश वहाँ तैयार है। WhatsApp में Send दबाएँ।', mgCancel: 'ठीक है। कुछ नहीं भेजा गया।', mgSay: 'मैं समझ नहीं पाया। कृपया हाँ, नहीं, या फिर से पढ़ें कहें।', mgNoNum: 'मेरे पास अभी {who} का नंबर नहीं है। क्या मैं इसे अभी सेव करूँ?', mgSaveYes: 'हाँ, सेव करें', mgNew: 'यह कौन है? जैसे: सारा।', mgName: 'नाम क्या है?', mgSkip: 'कोई नाम नहीं', mgNum: '{who} का फ़ोन नंबर क्या है? सारे अंक धीरे-धीरे बोलें।', mgBad: 'यह नंबर सही नहीं लगता। UAE के मोबाइल नंबर में 10 अंक होते हैं और यह 0 5 से शुरू होता है। दूसरे देश के लिए प्लस और देश के कोड से शुरू करें। कृपया फिर से बोलें।', mgNumOk: '{who}। नंबर है {num}। क्या यह सही है?', mgAgain: 'नहीं, फिर से बोलूँगा', mgOld: 'इससे पुराना नंबर बदल जाएगा।', mgSaved: 'सेव हो गया: {who}।', mgTip: 'अब आप {who} को संदेश भेज सकते हैं।', mgNotSaved: 'ठीक है। कुछ सेव नहीं किया गया।' });
  add('ur', { mgSugg: 'پیغام بھیجیں', mgWho: 'پیغام کس کے لیے ہے؟', mgWhich: 'ان میں سے کون؟', mgWhat: 'آپ {who} سے کیا کہنا چاہتے ہیں؟', mgReview: '{who} کے لیے آپ کا پیغام:', mgAsk: 'کیا میں اسے {who} کو بھیج دوں؟', mgYes: 'ہاں، بھیجیں', mgNo: 'نہیں', mgRepeat: 'دوبارہ پڑھیں', mgChange: 'ٹھیک ہے، نہیں بھیجا۔ آپ کیا بدلنا چاہتے ہیں؟', mgText: 'پیغام کے الفاظ', mgOther: 'شخص', mgOpen: '{who} کے لیے WhatsApp کھول رہا ہوں۔ آپ کا پیغام وہاں تیار ہے۔ WhatsApp میں Send دبائیں۔', mgCancel: 'ٹھیک ہے۔ کچھ نہیں بھیجا گیا۔', mgSay: 'میں سمجھ نہیں سکا۔ براہ کرم ہاں، نہیں، یا دوبارہ پڑھیں کہیں۔', mgNoNum: 'میرے پاس ابھی {who} کا نمبر نہیں ہے۔ کیا میں اسے ابھی محفوظ کروں؟', mgSaveYes: 'ہاں، محفوظ کریں', mgNew: 'یہ کون ہے؟ مثلاً: سارہ۔', mgName: 'نام کیا ہے؟', mgSkip: 'کوئی نام نہیں', mgNum: '{who} کا فون نمبر کیا ہے؟ تمام ہندسے آہستہ آہستہ بولیں۔', mgBad: 'یہ نمبر درست نہیں لگتا۔ UAE کے موبائل نمبر میں 10 ہندسے ہوتے ہیں اور یہ 0 5 سے شروع ہوتا ہے۔ دوسرے ملک کے لیے پلس اور ملک کے کوڈ سے شروع کریں۔ براہ کرم دوبارہ بولیں۔', mgNumOk: '{who}۔ نمبر ہے {num}۔ کیا یہ درست ہے؟', mgAgain: 'نہیں، دوبارہ بولوں گا', mgOld: 'اس سے پرانا نمبر بدل جائے گا۔', mgSaved: 'محفوظ ہو گیا: {who}۔', mgTip: 'اب آپ {who} کو پیغام بھیج سکتے ہیں۔', mgNotSaved: 'ٹھیک ہے۔ کچھ محفوظ نہیں کیا گیا۔' });
  add('ml', { mgSugg: 'സന്ദേശം അയയ്ക്കൂ', mgWho: 'സന്ദേശം ആർക്കാണ്?', mgWhich: 'ഇവരിൽ ആർ?', mgWhat: '{who}-നോട് എന്താണ് പറയേണ്ടത്?', mgReview: '{who}-നുള്ള നിങ്ങളുടെ സന്ദേശം:', mgAsk: 'ഇത് {who}-ന് അയയ്ക്കട്ടെ?', mgYes: 'അതെ, അയയ്ക്കൂ', mgNo: 'വേണ്ട', mgRepeat: 'വീണ്ടും വായിക്കൂ', mgChange: 'ശരി, അയച്ചിട്ടില്ല. എന്താണ് മാറ്റേണ്ടത്?', mgText: 'വാക്കുകൾ', mgOther: 'വ്യക്തി', mgOpen: '{who}-നായി WhatsApp തുറക്കുന്നു. സന്ദേശം അവിടെ തയ്യാറാണ്. WhatsApp-ൽ Send അമർത്തൂ.', mgCancel: 'ശരി. ഒന്നും അയച്ചിട്ടില്ല.', mgSay: 'മനസ്സിലായില്ല. അതെ, വേണ്ട, അല്ലെങ്കിൽ വീണ്ടും വായിക്കൂ എന്ന് പറയൂ.', mgNoNum: '{who}-ന്റെ നമ്പർ ഇതുവരെ എന്റെ പക്കലില്ല. ഇപ്പോൾ സേവ് ചെയ്യട്ടെ?', mgSaveYes: 'അതെ, സേവ് ചെയ്യൂ', mgNew: 'ആരാണ്? ഉദാഹരണം: സാറ.', mgName: 'പേര് എന്താണ്?', mgSkip: 'പേരില്ല', mgNum: '{who}-ന്റെ ഫോൺ നമ്പർ എന്താണ്? എല്ലാ അക്കങ്ങളും പതുക്കെ പറയൂ.', mgBad: 'ഈ നമ്പർ ശരിയല്ലെന്ന് തോന്നുന്നു. UAE മൊബൈൽ നമ്പറിന് 10 അക്കങ്ങളുണ്ട്, 0 5-ൽ തുടങ്ങും. മറ്റൊരു രാജ്യത്തിന് പ്ലസും രാജ്യത്തിന്റെ കോഡും ആദ്യം പറയൂ. വീണ്ടും പറയൂ.', mgNumOk: '{who}. നമ്പർ {num}. ഇത് ശരിയാണോ?', mgAgain: 'അല്ല, വീണ്ടും പറയാം', mgOld: 'ഇത് പഴയ നമ്പർ മാറ്റും.', mgSaved: 'സേവ് ചെയ്തു: {who}.', mgTip: 'ഇനി {who}-ന് സന്ദേശം അയയ്ക്കാം.', mgNotSaved: 'ശരി. ഒന്നും സേവ് ചെയ്തിട്ടില്ല.' });
}

Object.assign(STR.en, {"mgSmsAsk": "Shall I send it to {who} by SMS now?", "mgSmsParts": "It is long, so it counts as {n} SMS.", "mgSmsOffer": "In WhatsApp you must press Send yourself. I can also send a normal SMS by myself, after you say yes. Your phone company may charge for each SMS. Do you want to use SMS?", "mgSmsUse": "Yes, use SMS", "mgSmsWa": "No, WhatsApp", "mgSmsAllow": "Please press Allow on the screen.", "mgSending": "Sending the SMS to {who}.", "mgSent": "Done. Your phone sent the SMS to {who}.", "mgSmsFail": "The SMS was not sent. Shall I open WhatsApp for {who} instead?", "mgSmsWait": "I can't tell if the SMS went out. Please check your messages before you send it again.", "mgSmsNoPerm": "The phone does not let me send SMS, so I will use WhatsApp.", "mgSmsT": "Send SMS by voice", "mgSmsL": "After a yes, Himmapod sends the SMS by itself. The phone company may charge for each SMS.", "mgSmsHelp": "Android did not allow it. Open the phone's Settings → Apps → Himmapod. Tap ⋮ → Allow restricted settings, if you see it. Then Permissions → SMS → Allow."});
Object.assign(STR.ar, {"mgSmsAsk": "هل أرسلها إلى {who} برسالة SMS الآن؟", "mgSmsParts": "الرسالة طويلة، لذلك تُحسب {n} رسائل SMS.", "mgSmsOffer": "في واتساب يجب أن تضغط إرسال بنفسك. أستطيع أيضاً إرسال رسالة SMS عادية بنفسي بعد أن تقول نعم. قد تحسب شركة الاتصالات رسوماً على كل رسالة. هل تريد استخدام SMS؟", "mgSmsUse": "نعم، استخدم SMS", "mgSmsWa": "لا، واتساب", "mgSmsAllow": "اضغط سماح على الشاشة من فضلك.", "mgSending": "أرسل رسالة SMS إلى {who}.", "mgSent": "تم. أرسل هاتفك رسالة SMS إلى {who}.", "mgSmsFail": "لم تُرسل رسالة SMS. هل أفتح واتساب إلى {who} بدلاً من ذلك؟", "mgSmsWait": "لا أستطيع التأكد من خروج الرسالة. تحقق من رسائلك قبل إرسالها مرة أخرى.", "mgSmsNoPerm": "الهاتف لا يسمح لي بإرسال SMS، لذلك سأستخدم واتساب.", "mgSmsT": "إرسال SMS بالصوت", "mgSmsL": "بعد كلمة نعم يرسل Himmapod رسالة SMS بنفسه. قد تحسب شركة الاتصالات رسوماً على كل رسالة.", "mgSmsHelp": "لم يسمح أندرويد بذلك. افتح إعدادات الهاتف ← التطبيقات ← Himmapod. اضغط ⋮ ثم السماح بالإعدادات المقيدة إن ظهرت، ثم الأذونات ← SMS ← سماح."});
Object.assign(STR.tl, {"mgSmsAsk": "Ipadala ko na ba ito kay {who} sa SMS ngayon?", "mgSmsParts": "Mahaba ito, kaya katumbas ng {n} SMS.", "mgSmsOffer": "Sa WhatsApp, ikaw mismo ang pipindot ng Send. Kaya ko ring magpadala ng karaniwang SMS pagkatapos mong magsabi ng oo. Maaaring may bayad ang bawat SMS. Gusto mo bang gumamit ng SMS?", "mgSmsUse": "Oo, SMS", "mgSmsWa": "Hindi, WhatsApp", "mgSmsAllow": "Pakipindot ang Allow sa screen.", "mgSending": "Ipinapadala ang SMS kay {who}.", "mgSent": "Tapos na. Naipadala ng telepono ang SMS kay {who}.", "mgSmsFail": "Hindi naipadala ang SMS. Bubuksan ko ba ang WhatsApp para kay {who}?", "mgSmsWait": "Hindi ko matiyak kung naipadala ang SMS. Tingnan muna ang mga mensahe mo bago magpadala ulit.", "mgSmsNoPerm": "Hindi ako pinapayagan ng telepono na magpadala ng SMS, kaya WhatsApp ang gagamitin ko."});
Object.assign(STR.hi, {"mgSmsAsk": "क्या मैं इसे अभी SMS से {who} को भेजूँ?", "mgSmsParts": "यह लंबा है, इसलिए {n} SMS गिने जाएँगे।", "mgSmsOffer": "WhatsApp में आपको खुद Send दबाना होता है। आपके हाँ कहने के बाद मैं खुद सामान्य SMS भी भेज सकता हूँ। हर SMS का शुल्क लग सकता है। क्या आप SMS इस्तेमाल करना चाहते हैं?", "mgSmsUse": "हाँ, SMS", "mgSmsWa": "नहीं, WhatsApp", "mgSmsAllow": "कृपया स्क्रीन पर Allow दबाएँ।", "mgSending": "{who} को SMS भेज रहा हूँ।", "mgSent": "हो गया। आपके फ़ोन ने {who} को SMS भेज दिया।", "mgSmsFail": "SMS नहीं भेजा गया। क्या मैं {who} के लिए WhatsApp खोलूँ?", "mgSmsWait": "मुझे पक्का नहीं कि SMS गया या नहीं। दोबारा भेजने से पहले अपने संदेश देखें।", "mgSmsNoPerm": "फ़ोन मुझे SMS भेजने नहीं देता, इसलिए मैं WhatsApp इस्तेमाल करूँगा।"});
Object.assign(STR.ur, {"mgSmsAsk": "کیا میں اسے ابھی SMS سے {who} کو بھیج دوں؟", "mgSmsParts": "یہ لمبا ہے، اس لیے {n} SMS شمار ہوں گے۔", "mgSmsOffer": "WhatsApp میں آپ کو خود Send دبانا ہوتا ہے۔ آپ کے ہاں کہنے کے بعد میں خود عام SMS بھی بھیج سکتا ہوں۔ ہر SMS پر پیسے لگ سکتے ہیں۔ کیا آپ SMS استعمال کرنا چاہتے ہیں؟", "mgSmsUse": "ہاں، SMS", "mgSmsWa": "نہیں، WhatsApp", "mgSmsAllow": "براہ کرم اسکرین پر Allow دبائیں۔", "mgSending": "{who} کو SMS بھیج رہا ہوں۔", "mgSent": "ہو گیا۔ آپ کے فون نے {who} کو SMS بھیج دیا۔", "mgSmsFail": "SMS نہیں گیا۔ کیا میں {who} کے لیے WhatsApp کھولوں؟", "mgSmsWait": "مجھے یقین نہیں کہ SMS گیا یا نہیں۔ دوبارہ بھیجنے سے پہلے اپنے پیغامات دیکھیں۔", "mgSmsNoPerm": "فون مجھے SMS بھیجنے نہیں دیتا، اس لیے میں WhatsApp استعمال کروں گا۔"});
Object.assign(STR.ml, {"mgSmsAsk": "ഇത് ഇപ്പോൾ SMS ആയി {who}-ന് അയയ്ക്കട്ടെ?", "mgSmsParts": "ഇത് നീളമുള്ളതാണ്, അതിനാൽ {n} SMS ആയി കണക്കാക്കും.", "mgSmsOffer": "WhatsApp-ൽ നിങ്ങൾ തന്നെ Send അമർത്തണം. നിങ്ങൾ അതെ എന്ന് പറഞ്ഞാൽ എനിക്ക് സ്വയം സാധാരണ SMS അയയ്ക്കാനും കഴിയും. ഓരോ SMS-നും പണം ഈടാക്കിയേക്കാം. SMS ഉപയോഗിക്കണോ?", "mgSmsUse": "അതെ, SMS", "mgSmsWa": "വേണ്ട, WhatsApp", "mgSmsAllow": "സ്ക്രീനിൽ Allow അമർത്തൂ.", "mgSending": "{who}-ന് SMS അയയ്ക്കുന്നു.", "mgSent": "കഴിഞ്ഞു. നിങ്ങളുടെ ഫോൺ {who}-ന് SMS അയച്ചു.", "mgSmsFail": "SMS അയച്ചില്ല. പകരം {who}-നായി WhatsApp തുറക്കട്ടെ?", "mgSmsWait": "SMS പോയോ എന്ന് ഉറപ്പില്ല. വീണ്ടും അയയ്ക്കുന്നതിന് മുമ്പ് നിങ്ങളുടെ സന്ദേശങ്ങൾ നോക്കൂ.", "mgSmsNoPerm": "SMS അയയ്ക്കാൻ ഫോൺ അനുവദിക്കുന്നില്ല, അതിനാൽ ഞാൻ WhatsApp ഉപയോഗിക്കും."});

const Msg = {
  cur: null,
  /* ---- SMS that the Android app sends by itself after a yes (off until someone switches it on) ---- */
  smsState() { try { return Native && Native.smsState ? Native.smsState() : 'none'; } catch (e) { return 'none'; } },
  smsOn() { return State.get().settings.smsSend === true && this.smsState() === 'ok'; },
  /** how many SMS the phone company counts: 160 plain letters or 70 other letters (Arabic, emoji) in one */
  parts(s) { const plain = /^[\x20-\x5F\x61-\x7E\n£¥èéùìòÇØøÅåÆæßÉÄÖÑÜ§¿äöñüà]*$/.test(s) && !/[\[\]\\^{|}~`]/.test(s); const [one, more] = plain ? [160, 153] : [70, 67]; return s.length <= one ? 1 : Math.ceil(s.length / more); },
  smsPermission() { return new Promise(res => { let done = false; const f = (ok) => { if (!done) { done = true; res(!!ok); } }; HimmaNative.onSmsPermission = f; setTimeout(() => f(this.smsState() === 'ok'), 60000); try { Native.askSms(); } catch (e) { f(false); } }); },
  /** 'sent', 'failed' or 'unknown' (no answer from the phone in 40 seconds: never sent again by itself) */
  smsGo(o) { return new Promise(res => { const id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); const tm = setTimeout(() => { HimmaNative.onSms = () => { }; res('unknown'); }, 40000); HimmaNative.onSms = (i, ok) => { if (i !== id) return; clearTimeout(tm); HimmaNative.onSms = () => { }; res(ok ? 'sent' : 'failed'); }; try { Native.sendSms(o.num, o.text, id); } catch (e) { clearTimeout(tm); res('failed'); } }); },
  /** the part of an answer that needs the phone: the permission question, or sending. Returns what Himmapod says next. */
  async after(r) {
    if (r.smsAsk) { const ok = await this.smsPermission(); const S = State.get().settings; S.smsSend = ok; State.save(); if (!this.live()) return null; return ok ? this.review() : this.wa(t('mgSmsNoPerm')); }
    if (r.sms) { const x = await this.smsGo(r.sms); const who = r.sms.who; if (x === 'sent') return { text: t('mgSent', { who }) }; if (x === 'unknown') return { text: t('mgSmsWait') };
      this.cur = { id: r.sms.id, text: r.sms.text, at: Date.now() }; return this.ask('wa', { text: t('mgSmsFail', { who }), choices: [t('sendWa'), t('cancel')] }); }
    return null;
  },
  wa(lead) { const p = this.contact(); if (!p) return this.askWho(); const who = this.who(p), d = this.cur.text; this.cur = null; return { text: (lead ? lead + ' ' : '') + (window.VoiceFirst?.on() ? 'Opening WhatsApp for ' + who + '. The draft still needs to be sent in WhatsApp.' : t('mgOpen', { who })), drafts: [{ to: this.tag(p), id: p.id, text: d }], open: `https://wa.me/${P2.wa(p.phone)}?text=${encodeURIComponent(d)}` }; },
  // family words people really say. `f` = close family or friend: Himmapod offers to save the number when it is missing
  KIN: [
    ['mother', 'Mother', 'الأم', 1, "mother|mom|mum|mommy|mummy|mama", 'أمي|امي|ماما|والدتي|الوالدة|الأم|الام|أم'],
    ['father', 'Father', 'الأب', 1, "father|dad|daddy|papa|baba", 'أبي|ابي|أبوي|ابوي|بابا|والدي|الوالد|الأب|الاب|أب'],
    ['sister', 'Sister', 'الأخت', 1, "sister|sis", 'أختي|اختي|الأخت|الاخت|أخت'],
    ['brother', 'Brother', 'الأخ', 1, "brother|bro", 'أخي|اخي|أخوي|اخوي|الأخ|الاخ|أخ'],
    ['wife', 'Wife', 'الزوجة', 1, "wife", 'زوجتي|الزوجة'], ['husband', 'Husband', 'الزوج', 1, "husband", 'زوجي|الزوج'],
    ['daughter', 'Daughter', 'الابنة', 1, "daughter", 'ابنتي|إبنتي|بنتي|الابنة'], ['son', 'Son', 'الابن', 1, "son", 'ابني|إبني|ولدي|الابن'],
    ['grandmother', 'Grandmother', 'الجدة', 1, "grandmother|grandma|granny|grandmom", 'جدتي|الجدة'], ['grandfather', 'Grandfather', 'الجد', 1, "grandfather|grandpa|granddad", 'جدي|الجد'],
    ['aunt', 'Aunt', 'العمة / الخالة', 1, "aunt|auntie|aunty", 'عمتي|خالتي'], ['uncle', 'Uncle', 'العم / الخال', 1, "uncle", 'عمي|خالي'],
    ['cousin', 'Cousin', 'ابن العم', 1, "cousin", 'ابن عمي|بنت عمي'], ['friend', 'Friend', 'صديق', 1, "friend", 'صديقي|صديقتي|صديق'],
    ['carer', 'Carer', 'مقدم الرعاية', 0, "carer|caregiver|helper|nanny", 'المربية|المساعدة'], ['driver', 'Driver', 'السائق', 0, "driver", 'السائق'],
    ['teacher', 'Teacher', 'المعلم', 0, "teacher", 'المعلمة|المعلم|معلمتي|معلمي'], ['coach', 'Coach', 'المدرب', 0, "coach|trainer", 'المدربة|المدرب|مدربي'],
    ['doctor', 'Doctor', 'الطبيب', 0, "doctor", 'الدكتورة|الدكتور|الطبيبة|الطبيب'], ['therapist', 'Therapist', 'المعالج', 0, "therapist", 'المعالجة|المعالج'],
  ],
  rx(k) { return this._rx || (this._rx = {}), this._rx[k[0]] || (this._rx[k[0]] = { at: new RegExp(`^(?:my |the |our )?(?:${k[4]}|${k[5]})(?![\\p{L}\\p{N}])`, 'iu'), any: new RegExp(`(?<![\\p{L}\\p{N}])(?:${k[4]}|${k[5]})(?![\\p{L}\\p{N}])`, 'iu') }); },
  bare(c) { return String(c.name || '').replace(/\s*[([].*?[)\]]\s*/g, ' ').trim() || String(c.name || '').trim(); },
  rel(c) { if (c.relation) return String(c.relation).trim(); const m = /[([](.+?)[)\]]/.exec(c.name || ''); return m ? m[1].trim() : ''; },
  who(c) { const n = this.bare(c), r = this.rel(c); return r && r.toLowerCase() !== n.toLowerCase() ? `${n} (${r})` : n; },
  /** a name on a button. Two contacts that look the same get the last digits of their number too, so the right one is chosen (only on the screen). */
  tag(c, l) { const w = this.who(c), n = P2.wa(c.phone), same = (l || this.pool()).filter(x => x.id !== c.id && this.callable(x) && this.norm(this.who(x)) === this.norm(w)).map(x => P2.wa(x.phone)).filter(x => x !== n); if (!same.length) return w; let k = 4; while (k < n.length && same.some(x => x.slice(-k) === n.slice(-k))) k++; return `${w} …${n.slice(-k)}`; },
  kinOf(c) { const s = `${this.rel(c)} ${this.rel(c) ? '' : c.name}`; const k = this.KIN.find(x => this.rx(x).any.test(s)); return k ? k[0] : ''; },
  /** everybody a message can go to. book.js adds the ones it has just found in the phone's contacts (never saved) */
  pool() { return State.get().contacts; },
  callable(c) { return !!c && P2.wa(c.phone).length >= 8; },
  kinName(key) { const k = this.KIN.find(x => x[0] === key); return k ? k[L() === 'ar' ? 2 : 1] : ''; },
  esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); },
  /** who is meant at the start of a text: {list: contacts, kin, rest} or null */
  match(text) {
    const s = String(text || '').trim(); const st = { contacts: this.pool() }; const low = s.replace(/^(?:my|the|our)\s+/i, '');
    const names = (from, pool) => { let best = null; pool.forEach(c => { const b = this.bare(c); [b, b.split(/\s+/)[0], ...P2.arr(c.said)].forEach(n => { if (n.length < 2) return; const m = new RegExp(`^${this.esc(n)}(?![\\p{L}\\p{N}])`, 'iu').exec(from); if (!m) return; if (!best || m[0].length > best.len) best = { len: m[0].length, list: [c] }; else if (m[0].length === best.len && !best.list.includes(c)) best.list.push(c); }); }); return best; };
    const both = /^(?:my |the |our )?(?:parents|mom and dad|mum and dad|family)(?![\p{L}])/iu.exec(s) || /^(?:والديّ|والدي وأمي|أهلي|اهلي|عائلتي)(?![\p{L}])/u.exec(s);
    if (both) { const fam = /family|أهلي|اهلي|عائلتي/i.test(both[0]); const l = st.contacts.filter(c => { const k = this.kinOf(c); return k && (fam ? this.KIN.find(x => x[0] === k)[3] : k === 'mother' || k === 'father'); }); return { list: l, kin: '', word: both[0], rest: s.slice(both[0].length) }; }
    for (const k of this.KIN) {
      const m = this.rx(k).at.exec(s); if (!m) continue; let list = st.contacts.filter(c => this.kinOf(c) === k[0]); let rest = s.slice(m[0].length); const lead = rest.length - rest.trimStart().length;
      const nm = names(rest.trimStart(), list); if (nm) { list = nm.list; rest = rest.trimStart().slice(nm.len); } else rest = rest.slice(lead);
      // "my mum or my dad", "my mum and dad": one message at a time, so ask which one
      const more = /^(?:,|or|and|أو|و)\s*(.+)$/iu.exec(rest); if (more) { const b = this.KIN.find(x => x[0] !== k[0] && this.rx(x).at.test(more[1])); if (b) { const r2 = more[1].slice(this.rx(b).at.exec(more[1])[0].length); return { list: [...list, ...st.contacts.filter(c => this.kinOf(c) === b[0])], kin: k[0], rest: r2 }; } }
      return { list, kin: k[0], rest };
    }
    const nm = names(low, st.contacts); return nm ? { list: nm.list, kin: '', rest: low.slice(nm.len) } : null;
  },
  /** the contact an AI draft is for ("Ahmed", "Dad", "Ahmed (father)") — only when it is certain */
  find(to) { const m = to ? this.match(to) : null; const l = m ? m.list : []; return l.length === 1 ? l[0] : null; },
  words(rest) {
    let s = String(rest || '').trim().replace(/^[,:;.-]+\s*/, '');
    s = s.replace(/^(?:a |the )?(?:message|text|whatsapp)(?: message)?(?![\p{L}])\s*/iu, '').replace(/^(?:on|by|via|through|in) whats ?app(?![\p{L}])\s*/iu, '');
    s = s.replace(/^(?:and )?(?:saying|that says|which says|to say|say|tell (?:her|him|them)|telling (?:her|him|them)|that|with the words|وقل لها|وقل له|قل لها|قل له|تقول|يقول|أنني|انني|بأنني|أني|اني|بأن|أن|ان)(?![\p{L}])[\s,:]*/iu, '').replace(/^that\s+/i, '');
    s = s.replace(/^["“'«]+|["”'»]+$/g, '').trim(); if (/^(?:please|now|for me|من فضلك|الآن)?[.!?]*$/iu.test(s)) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  },
  LEAD: /^(?:(?:hey |hi |ok |okay )?(?:himmapod|himma|hima)[\s,]+)?(?:(?:please|can you|could you|would you|will you|i want to|i'd like to|i would like to|i want you to|i need to|help me|help me to|من فضلك|لو سمحت|ممكن|هل يمكنك أن|هل يمكنك|أريد أن|اريد ان|أبغى|ابغى|ابي)[\s,]+)*/iu,
  /** "send a message to my mum saying …" → {who, text}, or null when it is something else (then the AI answers as usual) */
  parseSend(text) {
    const s = String(text || '').trim().replace(this.LEAD, ''); let m, r;
    const MSGW = '(?:an?|the|my|this)?\\s*(?:new |quick |short |whats ?app |text |voice )*(?:message|text|whats ?app|sms|msg)';
    if (new RegExp(`^(?:send|write|make)\\s+${MSGW}[\\s.!?]*$`, 'iu').test(s) || /^(?:send|write) (?:someone|somebody) a message[\s.!?]*$/i.test(s) || /^(?:أرسل|ارسل|أرسلي|ابعث|اكتب)\s+رسالة[\s.!?؟]*$/u.test(s)) return { who: null, text: '' };
    if ((m = new RegExp(`^(?:send|write|make)\\s+${MSGW}\\s+(?:to|for)\\s+(.+)$`, 'isu').exec(s))) {
      r = this.match(m[1]); if (r) return { who: r, text: this.words(r.rest) };
      // someone who is not saved: only a plain name, "send a message to Ali"
      const n = /^([\p{L}'’-]{2,20}(?: [\p{L}'’-]{2,20})?)(?:\s+(?:saying|that says|to say)\s+(.+))?[\s.!?]*$/isu.exec(m[1]); if (n && !/^(?:the|my|our|a|an|this|all|every|everyone|them|him|her|me|someone|somebody|school|centre|center|clinic|hospital)\b/i.test(n[1])) return { who: { list: [], kin: '', name: n[1] }, text: this.words(n[2] || '') };
      return null;
    }
    if ((m = /^(?:text|message|whats ?app)\s+(.+)$/isu.exec(s)) && (r = this.match(m[1]))) return { who: r, text: this.words(r.rest) };
    if ((m = /^send\s+(.+)$/isu.exec(s)) && (r = this.match(m[1])) && /^\s*(?:an?|the)?\s*(?:message|text|whats ?app)(?![\p{L}])/iu.test(r.rest)) return { who: r, text: this.words(r.rest) };
    if ((m = /^(?:tell|أخبر|اخبر|أخبري)\s+(.+)$/isu.exec(s)) && (r = this.match(m[1]))) { const w = this.words(r.rest); if (!w && L() === 'en' && r.list.length && !r.rest.trim()) return { who: r, text: '' }; if (w && !/^(?:about|عن)\s/iu.test(w)) return { who: r, text: w }; return null; }
    if ((m = /^(?:أرسل|ارسل|أرسلي|ترسل|ابعث|تبعث|اكتب|تكتب)\s+(?:رسالة\s+)?(?:إلى|الى|ل)\s*(.+)$/su.exec(s)) && (r = this.match(m[1]))) return { who: r, text: this.words(r.rest) };
    return null;
  },
  /** "save my sister's number", "add a contact", "save Sara 050 123 4567" */
  parseSave(text) {
    let s = String(text || '').trim().replace(this.LEAD, ''); if (!/^(?:save|add|store|keep|أضف|اضف|احفظ|سجل|سجّل|خزن)(?![\p{L}])/iu.test(s)) return null;
    if (/remind|parking|place|\bcard\b|salik|appointment|therapy|session|medicine|تذكير|موقف|موعد|دواء/i.test(s)) return null;
    s = s.replace(/^\S+\s*/, ''); const num = (/[+\d\u0660-\u0669][\d\u0660-\u0669\s-]{6,}[\d\u0660-\u0669]/.exec(s) || [''])[0];
    if (!num && !/(?:contacts?|numbers?|phone|جهة اتصال|رقم|هاتف|جوال)(?![\p{L}])/iu.test(s)) return null;
    s = s.replace(num, ' ').replace(/['’]s(?![\p{L}])/giu, ' ').replace(/(?<![\p{L}])(?:contacts?|numbers?|phone|mobile|new|as|to|for|of|a|an|the|my|our|person|with|is|in|جهة|اتصال|جهات|رقم|هاتف|جوال|جديدة|جديد|إلى|الى)(?![\p{L}])/giu, ' ');
    return { ...this.person(s), num };
  },
  person(s) {
    s = String(s || '').replace(/[,:.!?؟،]/g, ' ').replace(/^\s*(?:it'?s|this is|he is|she is|her name is|his name is|the name is|my name is|اسمها|اسمه|هو|هي)\s+/iu, '').replace(/(?<![\p{L}])(?:my|our|the|is|called|named|اسمها|اسمه)(?![\p{L}])/giu, ' ');
    const k = this.KIN.find(x => this.rx(x).any.test(s)); if (k) s = s.replace(this.rx(k).any, ' ');
    const name = s.replace(/[^\p{L}\p{M}'’ -]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40).replace(/(^|\s)(\p{Ll})/gu, (a, b, c) => b + c.toUpperCase());
    return { kin: k ? k[0] : '', name };
  },
  DIG: { zero: 0, oh: 0, o: 0, one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, 'صفر': 0, 'واحد': 1, 'اثنين': 2, 'اثنان': 2, 'ثلاثة': 3, 'أربعة': 4, 'اربعة': 4, 'خمسة': 5, 'ستة': 6, 'سبعة': 7, 'ثمانية': 8, 'تسعة': 9 },
  digits(text) {
    const s = String(text || '').toLowerCase().replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, d => d.charCodeAt(0) - 0x6F0).replace(/\bplus\b|زائد/g, '+'); let out = '', rep = 1;
    (s.match(/\+|\d+|[\p{L}]+/gu) || []).forEach(w => { if (w === 'double') { rep = 2; return; } if (w === 'triple') { rep = 3; return; } const d = /^\d+$/.test(w) ? w : w === '+' ? (out ? '' : '+') : w in this.DIG ? String(this.DIG[w]) : ''; if (d) out += rep > 1 && d.length === 1 ? d.repeat(rep) : d; rep = 1; }); return out;
  },
  /** the number as it is saved, or '' when it can't be right */
  phone(raw) {
    let d = this.digits(raw); if (d.startsWith('00')) d = '+' + d.slice(2);
    if (d.startsWith('+')) return /^\+[1-9]\d{7,14}$/.test(d) && !(d.startsWith('+971') && !/^\+971(5\d{8}|[234679]\d{7})$/.test(d)) ? d : '';
    if (/^9715\d{8}$/.test(d)) return '+' + d; if (/^5\d{8}$/.test(d)) return '0' + d; if (/^09\d{9}$/.test(d)) return '+63' + d.slice(1);   // a Philippine mobile
    return /^05\d{8}$/.test(d) || /^0[234679]\d{7}$/.test(d) ? d : '';
  },
  spoken(p) { const plus = p.startsWith('+'); const d = p.replace(/\D/g, ''); const g = plus ? d.replace(/^(\d{1,3}?)(?=(?:\d{3})+\d?$)/, '$1 ') : `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`; return (plus ? '+ ' : '') + g.trim().split(/\s+/).map(x => x.split('').join(' ')).join(', '); },
  norm(s) { return String(s || '').toLowerCase().replace(/[.,!?؟،।"“”]/g, ' ').replace(/\s+/g, ' ').trim(); },
  is(text, key) { return this.norm(text) === this.norm(t(key)); },
  YES: /^(?:(?:yes|yeah|yep|yup|ok|okay|sure|correct|right|confirm|نعم|ايوه|أيوه|اي|أي|تمام|صحيح|موافق|oo|opo|sige|हाँ|हां|जी|जी हाँ|ہاں|جی|جی ہاں|അതെ|ശരി)(?: (?:please|yes|ok|okay|send|send it|send it please|save|save it|it is|it's right|that's right|that is right|correct|أرسلها|ارسلها|أرسل|احفظه))?|send|send it|send it now|please send it|please send|go ahead|do it|that's right|that is right|it's right|save it|save|أرسلها|ارسلها|أرسل|احفظه)$/u,
  NO: /^(?:no|nope|no no|not|don't|do not|don't send|don't send it|do not send it|no don't send it|wrong|that's wrong|not right|no it's wrong|change|change it|لا|لا ترسل|لا ترسلها|خطأ|غلط|hindi|huwag|नहीं|नही|نہیں|വേണ്ട|അല്ല|ഇല്ല)$/u,
  STOP: /^(?:cancel|cancel it|stop|never ?mind|forget it|cancel the message|إلغاء|الغاء|الغِ|توقف|خلاص|انسى|انس)$/u,
  AGAIN: /^(?:again|repeat|repeat it|read it|read again|read it again|say it again|read it to me|read the message|what does it say|مرة أخرى|مرة ثانية|أعد|اعد|اقرأها|اقرأ|كررها)$/u,
  yes(x) { const s = this.norm(x); return this.is(x, 'mgYes') || this.is(x, 'mgSaveYes') || this.is(x, 'yes') || this.YES.test(s); },
  no(x) { return this.is(x, 'mgNo') || this.is(x, 'mgAgain') || this.NO.test(this.norm(x)); },
  stop(x) { return this.is(x, 'cancel') || this.STOP.test(this.norm(x)); },
  live() { if (this.cur && Date.now() - this.cur.at > 600000) this.cur = null; return this.cur; },

  MAX: 1500,   // letters in one message, the same as in the box "Change"
  /** too long: nothing is cut. She says how much, and the words stay in the box (back). */
  long(text) { const n = String(text || '').length - this.MAX; return n > 0 ? { text: t('sfLong', { what: t('dfAny'), n }), back: true } : null; },

  /* ---- each step returns what Himmapod says: { text, say, choices, drafts, open } ---- */
  ask(step, out) { this.cur = { ...(this.cur || {}), step, at: Date.now(), miss: 0 }; return out; },
  end(text) { this.cur = null; return { text }; },
  contact() { return this.pool().find(c => c.id === (this.cur && this.cur.id)); },
  start(text) {
    const send = this.parseSend(text); const save = send ? null : this.parseSave(text); if (!send && !save) return null;
    if (window.Lock && window.Lock.on) return this.end(t('lockNoChange'));   // a locked phone never reads out or uses the family's contacts
    if (save) { this.cur = { save: { kin: save.kin, name: save.name, phone: '' }, at: Date.now() }; if (save.num) this.cur.save.phone = this.phone(save.num); return this.saveNext(); }
    if (send.who && !send.who.list.length && send.who.kin && !this.KIN.find(k => k[0] === send.who.kin)[3]) return null;   // "message the coach" with nobody saved: the AI can still write it
    const long = this.long(send.text); if (long) { this.cur = null; return long; }
    this.cur = { text: send.text, at: Date.now() }; return send.who ? this.pick(send.who) : this.askWho();
  },
  askWho(key = 'mgWho', list) { const l = (list || State.get().contacts).filter(c => this.callable(c)).slice(0, 4); this.cur.list = list ? l.map(c => c.id) : null; this.cur.shown = l.map(c => c.id); const twin = new Set(l.map(c => this.who(c))).size < l.length; return this.ask('who', { text: t(key), ...(twin && L() === 'en' ? { say: t('twNames') } : {}), choices: l.length > 1 || !list ? [...l.map(c => this.tag(c)), ...(l.length < 4 ? [t('cancel')] : [])] : [] }); },
  pick(r) {
    const ok = r.list.filter(c => this.callable(c)); if (ok.length > 1) return this.askWho('mgWhich', ok);
    if (ok.length === 1) { this.cur.id = ok[0].id; return this.cur.text ? this.review() : this.ask('what', { text: t('mgWhat', { who: this.who(ok[0]) }) }); }
    const c = r.list[0]; this.cur.save = { kin: r.kin || (c ? this.kinOf(c) : ''), name: c ? this.bare(c) : this.person(r.name || '').name, phone: '', id: c ? c.id : '' };
    if (!this.cur.save.kin && !this.cur.save.name) return this.askWho();
    return this.ask('nonum', { text: t('mgNoNum', { who: this.label(this.cur.save) }), choices: [t('mgSaveYes'), t('mgNo')] });
  },
  review(lead) { const c = this.contact(); if (!c) return this.askWho(); const who = this.who(c), tag = this.tag(c), d = this.cur.text; const n = this.parts(d), sms = this.smsOn() && n <= 6; this.cur.sms = sms; this.cur.reviewed = JSON.stringify([c.id, c.name, c.phone, d, sms]); const q = sms ? (n > 1 ? t('mgSmsParts', { n }) + ' ' : '') + t('mgSmsAsk', { who }) : t('mgAsk', { who }); return this.ask('review', { text: `${lead ? lead + '\n\n' : ''}${t('mgReview', { who: tag })}`, tail: q, say: `${lead ? lead + ' ' : ''}${t('mgReview', { who })} ${/[.!?؟।]$/.test(d) ? d : d + '.'} ${q}`, drafts: [{ to: tag, id: c.id, text: d, wait: true }], choices: sms ? [t('mgYes'), t('sendWa'), t('mgNo'), t('mgRepeat')] : [t('mgYes'), t('mgNo'), t('mgRepeat')] }); },
  label(s) { const k = this.kinName(s.kin); return s.name && k && s.name.toLowerCase() !== k.toLowerCase() ? `${s.name} (${k})` : s.name || k; },
  saveNext() {
    const s = this.cur.save; if (!s.name && !s.kin) return this.ask('sname', { text: t('mgNew') });
    if (!s.name && !s.noName) return this.ask('sname', { text: t('mgName'), choices: [t('mgSkip'), t('cancel')] });
    if (!s.phone) return this.ask('snum', { text: t('mgNum', { who: this.label(s) }) });
    const old = this.same(s); const p = { who: this.label(s) }; const tail = old && P2.wa(old.phone) && P2.wa(old.phone) !== P2.wa(s.phone) ? ' ' + t('mgOld') : '';
    return this.ask('sok', { text: t('mgNumOk', { ...p, num: s.phone }) + tail, say: t('mgNumOk', { ...p, num: this.spoken(s.phone) }) + tail, choices: [t('mgSaveYes'), t('mgAgain'), t('cancel')] });
  },
  same(s) { const n = (s.name || this.kinName(s.kin)).toLowerCase(), l = State.get().contacts; return l.find(c => s.id && c.id === s.id) || l.find(c => (this.bare(c).toLowerCase() === n && (!s.kin || !this.kinOf(c) || this.kinOf(c) === s.kin))); },
  store() {
    const st = State.get(), s = this.cur.save; let c = this.same(s);
    if (c) c.phone = s.phone; else { c = { id: uid(), name: (s.name || this.kinName(s.kin)).slice(0, 40), phone: s.phone, relation: this.kinName(s.kin), em: false }; st.contacts.push(c); }   // the family decides who is on the emergency card
    State.save(); return c;
  },
  step(text) {
    const c = this.cur; const again = (key) => { if (c.miss++) { this.cur = null; return null; } return { text: t(key), choices: c.step === 'wa' ? [t('sendWa'), t('cancel')] : c.step === 'review' ? [t('mgYes'), t('mgNo'), t('mgRepeat')] : [t('mgSaveYes'), t('mgNo')] }; };
    if (window.Lock && window.Lock.on) return this.end(t('lockNoChange'));
    if (this.stop(text)) return this.end(t(c.save && !c.text ? 'mgNotSaved' : 'mgCancel'));
    if (c.step === 'who') {
      const pool = this.pool(); const nth = c.shown?.length > 1 ? [/^(?:the )?(?:first|1st|number one)(?: one)?$/, /^(?:the )?(?:second|2nd|number two)(?: one)?$/, /^(?:the )?(?:third|3rd|number three)(?: one)?$/, /^(?:the )?(?:fourth|4th|number four)(?: one)?$/].findIndex(r => r.test(this.norm(text))) : -1, same = pool.filter(x => this.norm(this.who(x)) === this.norm(text)), hit = pool.find(x => this.norm(this.tag(x)) === this.norm(text)) || (nth >= 0 ? pool.find(x => x.id === c.shown[nth]) : null) || (same.length === 1 ? same[0] : null); if (hit) return this.pick({ list: [hit] });
      let r = this.match(String(text).replace(/^(?:to|for|it's for|it is for|send it to|إلى|الى)\s+/iu, '')); if (r && c.list) { const l = r.list.filter(x => c.list.includes(x.id)); if (l.length) r = { ...r, list: l }; } if (r) return this.pick(r);
      const p = this.person(text); if (p.name && p.name.split(' ').length <= 2) return this.pick({ list: [], kin: p.kin, name: p.name });
      if (c.miss++) { this.cur = null; return null; } return this.askWho();
    }
    if (c.step === 'what') { const w = this.words(text) || String(text).trim(), long = this.long(w); if (long) return long; c.text = w; return this.review(); }
    if (c.step === 'review') {
      const recipient = this.contact();
      if (!recipient || c.reviewed !== JSON.stringify([recipient.id, recipient.name, recipient.phone, c.text, c.sms])) return this.end('The contact or message changed. Nothing was sent.');
      if (this.is(text, 'sendWa') || /^(?:(?:yes |use |by |on |open )*whats ?app|واتساب|واتس ?اب)$/iu.test(this.norm(text))) return this.wa();
      if (this.yes(text)) {
        const p = this.contact(); if (!p) return this.askWho();
        if (c.sms && this.smsOn()) { const who = this.who(p); const o = { num: '+' + P2.wa(p.phone), text: c.text, who, id: p.id }; this.cur = null; return { text: t('mgSending', { who }), sms: o }; }
        // talking hands-free in the Android app: once, offer the way that needs no pressing
        if (window.Hands && window.Hands.on && State.get().settings.smsSend === undefined && this.smsState() !== 'none' && Natural.adult()) return this.ask('offer', { text: t('mgSmsOffer'), choices: [t('mgSmsUse'), t('mgSmsWa')] });
        return this.wa();
      }
      if (this.is(text, 'mgRepeat') || this.AGAIN.test(this.norm(text))) return this.review();
      if (this.no(text)) return this.ask('change', { text: t('mgChange'), choices: [t('mgText'), t('mgOther'), t('cancel')] });
      const m = /^(?:no[, ]+)?(?:change it to|say|write|غيّرها إلى|غيرها الى|قل)\s+(.+)$/isu.exec(text); if (m) { const w = this.words(m[1]), long = this.long(w); if (long) return long; c.text = w; return this.review(); }
      return again('mgSay');
    }
    if (c.step === 'offer') {
      if (this.is(text, 'mgSmsUse') || this.yes(text) || /^(?:use )?(?:sms|text message)$/i.test(this.norm(text))) { if (this.smsState() === 'ok') { State.get().settings.smsSend = true; State.save(); return this.review(); } return { text: t('mgSmsAllow'), smsAsk: true }; }
      if (this.is(text, 'mgSmsWa') || this.no(text) || /whats ?app|واتس/i.test(text)) { State.get().settings.smsSend = false; State.save(); return this.wa(); }
      if (c.miss++) return this.end(t('mgCancel')); return { text: t('mgSmsOffer'), choices: [t('mgSmsUse'), t('mgSmsWa')] };
    }
    if (c.step === 'wa') { if (this.yes(text) || /whats ?app|واتس/i.test(text)) return this.wa(); if (this.no(text)) return this.end(t('mgCancel')); return again('mgSay'); }
    if (c.step === 'change') {
      if (this.is(text, 'mgText') || /word|message|text|كلام|رسالة|نص/i.test(text)) { const p = this.contact(); return this.ask('what', { text: t('mgWhat', { who: p ? this.who(p) : '' }) }); }
      if (this.is(text, 'mgOther') || /person|someone|other|شخص/i.test(text)) return this.askWho();
      const r = this.match(text); if (r) return this.pick(r); if (this.no(text) || c.miss++) return this.end(t('mgCancel'));
      return { text: t('mgChange'), choices: [t('mgText'), t('mgOther'), t('cancel')] };
    }
    if (c.step === 'nonum') { if (this.yes(text)) return this.saveNext(); if (this.no(text)) return this.end(t('mgCancel')); if (this.phone(text)) { c.save.phone = this.phone(text); return this.saveNext(); } return again('mgSay'); }
    if (c.step === 'sname') {
      if (this.is(text, 'mgSkip') || /^(?:skip|no name|no|لا|بدون)$/iu.test(this.norm(text))) c.save.noName = true;
      else { const p = this.person(text); if (p.kin) c.save.kin = c.save.kin || p.kin; if (p.name) c.save.name = p.name; }
      if (!c.save.name && !c.save.kin && c.miss++) return this.end(t('mgNotSaved')); return this.saveNext();
    }
    if (c.step === 'snum') { const p = this.phone(text); if (!p) { if (c.miss++ >= 3) return this.end(t('mgNotSaved')); return { text: t('mgBad'), choices: [] }; } c.save.phone = p; return this.saveNext(); }
    if (c.step === 'sok') {
      if (this.yes(text)) { const p = this.store(); const who = this.who(p); const lead = t('mgSaved', { who }); if ('text' in c) { c.id = p.id; delete c.save; return c.text ? this.review(lead) : this.ask('what', { text: `${lead} ${t('mgWhat', { who })}` }); } this.cur = null; return { text: `${lead} ${t('mgTip', { who: this.bare(p) })}` }; }
      if (this.no(text)) { const p = this.phone(text); c.save.phone = p; return this.saveNext(); } if (this.phone(text)) { c.save.phone = this.phone(text); return this.saveNext(); }
      return again('mgSay');
    }
    this.cur = null; return null;
  },
  /** the AI wrote a message while the person is talking hands-free: read it back and ask, like any other message */
  fromDraft(d) {
    this.cur = { text: String(d.text || '').trim(), at: Date.now() }; const c = this.find(d.to); if (c && this.callable(c)) { this.cur.id = c.id; return this.review(); }
    const m = d.to ? this.match(d.to) : null; return m && m.list.length > 1 ? this.pick(m) : this.pick({ list: m ? m.list : [], kin: m ? m.kin : '', name: d.to });
  },
  post(r) { Chat.push({ role: 'bot', local: true, text: r.text, ...(r.tail ? { tail: r.tail } : {}), ...(r.say ? { say: r.say } : {}), ...(r.drafts ? { drafts: r.drafts } : {}), choices: P2.arr(r.choices).slice(0, 5), ...(r.open ? { open: r.open } : {}) }); },
  speech(m) { const c = [...P2.arr(m.choices)]; if (window.VoiceFirst?.on()) c.splice(3); if (L() === 'en' && m.say === t('twNames')) return m.say; c.forEach((x, i) => { c[i] = String(x).replace(/ …\d+$/, ''); }); return (m.say || [m.text, m.tail].filter(Boolean).join(' ')) + (c.length > 1 ? ' ' + t('hfChoices', { list: c.slice(0, -1).join(L() === 'ar' ? '، ' : ', ') + ' ' + t('hfOr') + ' ' + c[c.length - 1] }) : ''); },
  open(url) { if (!/^https:\/\/wa\.me\/\d{8,15}\?text=/.test(url)) return; if (InApp) location.href = url; else window.open(url, '_blank', 'noopener'); },
};
const _sendMsg = Act['send'];
Act['send'] = function () {
  const inp = $('#askInput'); const text = inp ? inp.value.trim() : '';
  if (text && (Chat.isEmergency(text) || Lost.heard(text))) { Msg.cur = null; return _sendMsg.apply(this, arguments); }   // help always comes first, also while an answer is still coming
  if (!text || Agent.busy) return _sendMsg.apply(this, arguments);
  const last = State.get().chat.slice(-1)[0]; const aiButton = !!(last && last.ai && P2.arr(last.choices).includes(text));
  const was = Msg.live(); const step = was && was.step; const r = was ? (Msg.step(text) || Msg.start(text)) : aiButton || Conn.asks(text) ? null : Msg.start(text);
  if (!r) return _sendMsg.apply(this, arguments);
  const voice = Chat.voice; Chat.voice = false;
  if (r.back) { Msg.post(r); UI.render(); if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]); return; }   // the words stay in the box
  inp.value = ''; inp.style.height = 'auto';
  // a phone number is shown only once, in the question "is it right?"
  const hide = step === 'snum' || /[+\d\u0660-\u0669][\d\u0660-\u0669\s-]{6,}[\d\u0660-\u0669]/.test(text); Chat.push({ role: 'me', local: true, text: hide ? '•••' + Msg.digits(text).slice(-3) : text });
  Msg.post(r); UI.render(); const hands = window.Hands && window.Hands.on;
  if (hands) { Msg.next = r.sms || r.smsAsk ? r : null; return; }   // the hands-free talk reads it, then sends or opens WhatsApp
  if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]);
  if (r.open) Msg.open(r.open);
  if (r.sms || r.smsAsk) Msg.after(r).then(x => { if (!x) return; Msg.post(x); UI.render(); if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]); if (x.open) Msg.open(x.open); });
};
/* Family → Settings: "Send SMS by voice" (only in the Android app, on a phone that can send SMS) */
{ const _f = UI.renderFamily; UI.renderFamily = function () { _f.apply(this, arguments); const e = $('#s-family [data-act=test-voice]'); if (!e || Msg.smsState() === 'none') return; const on = Msg.smsOn(); e.insertAdjacentHTML('beforebegin', `<div class="switch"><div class="t"><b>${h(t('mgSmsT'))}</b><span class="sub">${h(t('mgSmsL'))}</span></div><button class="toggle ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="tog-sms" aria-label="${h(t('mgSmsT'))}"></button></div>`); }; }
Act['tog-sms'] = async () => { const S = State.get().settings; if (Msg.smsOn()) S.smsSend = false; else { S.smsSend = Msg.smsState() === 'ok' || await Msg.smsPermission(); if (!S.smsSend) UI.toast(t('mgSmsHelp'), 12000); } State.save(); UI.render(); };
const _clearMsg = Act['chat-clear']; Act['chat-clear'] = function () { Msg.cur = null; return _clearMsg.apply(this, arguments); };
/* "a message to my son's teacher" is for the teacher, not for the son: nobody in People is taken, and the AI helps with the text */
{ const _m = Msg.match; Msg.match = function (x) { return /^\s*(?:(?:my|our|the)\s+)?\p{L}+['’]s\s+(?!(?:phone|number|mobile|whats ?app)(?!\p{L}))\p{L}{3,}/iu.test(String(x || '')) ? null : _m.apply(this, arguments); }; }
