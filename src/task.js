/* Himmapod "Give me a task": the Ask page shows the whole job of the agent, one simple view at a time.
   list → letter (photo, PDF, sample) → read → found (what it says, yes or no) → work (live steps, one question, done).
   The work itself is Mission in mission.js; this file only shows it. himma.js draws the page around it (Himma.task). */
Object.assign(STR.en, { ltMed: 'There is medicine in this letter. I never add medicine. Please add it yourself in My plan.' });
Object.assign(STR.en, {
  gtT: 'Give me a task.', gtS: 'I’ll help you get it done.', gtSee: 'See what I can do', gtWhat: 'What should I do?', gtLetter: 'Do what a letter says', gtVisit: 'Plan a visit', gtWeek: 'Check my week',
  gtShow: 'Show me the letter', gtCam: 'Take a photo', gtPic: 'Choose a photo or PDF', gtSample: 'Try a sample letter', gtPriv: 'The AI reads the photo. Cover anything private first, like ID or phone numbers.',
  gtRead: 'Reading your letter…', gtSays: 'Here is what it says', gtNew: '{what}: new days', gtFrom: 'It starts on {date}', gtOld: 'The old days end', gtAll: 'Read the whole letter', ltMiss: 'Not in your plan yet: {what}. Please add it.', ltNoTime: 'The letter has no time. Please check it.', ltAskTime: 'Ask for the time: {what}', ltCheck: 'Check the time. The letter says: {what}',
  gtQSwap: 'Shall I put the new days in your plan and stop the old ones ({when})?', gtQPlan: 'Shall I put this in your plan?', gtNone: 'I found nothing to plan in this letter.', gtKept: 'Okay. Nothing was changed.',
  gtWork: 'Working on it…', gtNext: 'Next step…', gtOne: 'One question', gtClose: 'Two things too close together', gtQMove: 'Can I move {title} to {to}?', gtQStop: 'Can I stop {title} ({when})?', gtQBen: 'Can I update {title}? {what}', gtQAdd: 'Can I add a reminder? {title}, {when}', gtQPlace: 'Can I save {name}?',
  gtDone: 'Done!', gtBad: 'That did not work', gtAgain: 'Try again', gtWhy: 'What I did and why', gtMsg: 'See the message', gtTodo: 'For you to do', gtReady: 'Himma finished your task.',
  gtDo_add: '{title} added', gtDo_move: '{title} moved', gtDo_stop: '{title} stopped', gtDo_benefit: '{title} updated', gtDo_place: '{title} saved', gtDo_draft: 'Message is ready', gtTo: 'For {to}',
  gtLk_get_schedule: 'Looked at your week', gtLk_find_free_time: 'Looked for a free time', gtLk_get_benefits: 'Checked your cards', gtLk_search_places: 'Looked at the place', gtLk_check_parking_map: 'Checked the parking', gtLk_open_guide: 'Read the official steps', gtLk_find_offers: 'Looked for offers', gtLk_find_community: 'Looked in Community',
  gtWhere: 'Where do you want to go?', gtWherePh: 'Marina Mall, on Saturday',
  gtGLetter: 'Do what this letter says. Put the new days and dates in our plan. If the letter changes the days of a session, stop the old days. Then check the next 14 days for things that are too close together, and ask me before you move one. If someone needs to know, write the message.',
  gtGVisit: 'Plan this visit for us: {text}. Look at our plan, the parking and the offers, add a reminder, and tell me what to bring.', gtGWeek: 'Check our next 7 days. Find things that are too close together or missed, and ask me before you change anything.', gtOk: 'I already said yes to stopping: {title} ({when}).',
});
Object.assign(STR.ar, {
  gtT: 'أعطني مهمة.', gtS: 'سأساعدك على إنجازها.', gtSee: 'ماذا يمكنني أن أفعل؟', gtWhat: 'ماذا تريدني أن أفعل؟', gtLetter: 'تنفيذ ما في الرسالة', gtVisit: 'التخطيط لزيارة', gtWeek: 'مراجعة أسبوعي',
  gtShow: 'أرني الرسالة', gtCam: 'التقط صورة', gtPic: 'اختر صورة أو ملف PDF', gtSample: 'جرّب رسالة تجريبية', gtPriv: 'يقرأ الذكاء الاصطناعي الصورة. غطِّ أولاً أي شيء خاص، مثل رقم الهوية أو الهاتف.',
  gtRead: 'أقرأ رسالتك…', gtSays: 'هذا ما تقوله الرسالة', gtNew: '{what}: أيام جديدة', gtFrom: 'تبدأ يوم {date}', gtOld: 'تنتهي الأيام القديمة', gtAll: 'قراءة الرسالة كاملة', gtMore: '{n} أخرى في الرسالة',
  gtQSwap: 'هل أضع الأيام الجديدة في خطتك وأوقف القديمة ({when})؟', gtQPlan: 'هل أضع هذا في خطتك؟', gtNone: 'لم أجد في هذه الرسالة شيئاً لإضافته إلى الخطة.', gtKept: 'حسناً. لم يتغير شيء.',
  gtWork: 'أعمل على ذلك…', gtNext: 'الخطوة التالية…', gtOne: 'سؤال واحد', gtClose: 'موعدان متقاربان جداً', gtQMove: 'هل أنقل {title} إلى {to}؟', gtQStop: 'هل أوقف {title} ({when})؟', gtQBen: 'هل أحدّث {title}؟ {what}', gtQAdd: 'هل أضيف تذكيراً؟ {title}، {when}', gtQPlace: 'هل أحفظ {name}؟',
  gtDone: 'تم!', gtBad: 'لم ينجح ذلك', gtAgain: 'حاول مرة أخرى', gtWhy: 'ماذا فعلت ولماذا', gtMsg: 'عرض الرسالة', gtTodo: 'مطلوب منك', gtReady: 'أنهت همّة مهمتك.',
  gtDo_add: 'أضفت: {title}', gtDo_move: 'نقلت: {title}', gtDo_stop: 'أوقفت: {title}', gtDo_benefit: 'حدّثت: {title}', gtDo_place: 'حفظت: {title}', gtDo_draft: 'الرسالة جاهزة', gtTo: 'إلى {to}',
  gtLk_get_schedule: 'نظرت في أسبوعك', gtLk_find_free_time: 'بحثت عن وقت فارغ', gtLk_get_benefits: 'راجعت بطاقاتك', gtLk_search_places: 'بحثت عن المكان', gtLk_check_parking_map: 'تحققت من المواقف', gtLk_open_guide: 'قرأت الخطوات الرسمية', gtLk_find_offers: 'بحثت عن العروض', gtLk_find_community: 'بحثت في المجتمع',
  gtWhere: 'إلى أين تريد الذهاب؟', gtWherePh: 'مارينا مول، يوم السبت',
  gtGLetter: 'نفّذ ما تقوله هذه الرسالة. ضع الأيام والمواعيد الجديدة في خطتنا. إذا غيّرت الرسالة أيام جلسة، فأوقف الأيام القديمة. ثم راجع الأيام الـ14 القادمة بحثاً عن مواعيد متقاربة جداً، واسألني قبل نقل أي منها. إذا كان يجب إبلاغ أحد، فاكتب الرسالة.',
  gtGVisit: 'خطط لنا هذه الزيارة: {text}. انظر في خطتنا والمواقف والعروض، وأضف تذكيراً، وأخبرني بما يجب إحضاره.', gtGWeek: 'راجع أيامنا السبعة القادمة. ابحث عن مواعيد متقاربة جداً أو فائتة، واسألني قبل أي تغيير.', gtOk: 'وافقت مسبقاً على إيقاف: {title} ({when}).',
});
Object.assign(STR.ur, {
  gtT: 'مجھے کوئی کام دیں۔', gtS: 'میں اسے پورا کرنے میں مدد کروں گی۔', gtSee: 'دیکھیں میں کیا کر سکتی ہوں', gtWhat: 'میں کیا کروں؟', gtLetter: 'خط کے مطابق کام کریں', gtVisit: 'کہیں جانے کا منصوبہ', gtWeek: 'میرا ہفتہ دیکھیں',
  gtShow: 'مجھے خط دکھائیں', gtCam: 'تصویر لیں', gtPic: 'تصویر یا PDF چنیں', gtSample: 'نمونے کا خط آزمائیں', gtPriv: 'AI تصویر پڑھتا ہے۔ پہلے نجی چیزیں ڈھانپ دیں، جیسے شناختی یا فون نمبر۔',
  gtRead: 'آپ کا خط پڑھ رہی ہوں…', gtSays: 'خط میں یہ لکھا ہے', gtNew: '{what}: نئے دن', gtFrom: '{date} سے شروع', gtOld: 'پرانے دن ختم ہوں گے', gtAll: 'پورا خط پڑھیں', gtMore: 'خط میں {n} اور باتیں',
  gtQSwap: 'کیا میں نئے دن آپ کے منصوبے میں ڈال دوں اور پرانے ({when}) بند کر دوں؟', gtQPlan: 'کیا میں یہ آپ کے منصوبے میں ڈال دوں؟', gtNone: 'اس خط میں منصوبے کے لیے کچھ نہیں ملا۔', gtKept: 'ٹھیک ہے۔ کچھ نہیں بدلا۔',
  gtWork: 'کام کر رہی ہوں…', gtNext: 'اگلا قدم…', gtOne: 'ایک سوال', gtClose: 'دو کام بہت قریب ہیں', gtQMove: 'کیا میں {title} کو {to} پر کر دوں؟', gtQStop: 'کیا میں {title} ({when}) بند کر دوں؟', gtQBen: 'کیا میں {title} بدل دوں؟ {what}', gtQAdd: 'کیا میں یاد دہانی شامل کروں؟ {title}، {when}', gtQPlace: 'کیا میں {name} محفوظ کروں؟',
  gtDone: 'ہو گیا!', gtBad: 'یہ نہیں ہو سکا', gtAgain: 'دوبارہ کوشش کریں', gtWhy: 'میں نے کیا کیا اور کیوں', gtMsg: 'پیغام دیکھیں', gtTodo: 'آپ کے کرنے کا کام', gtReady: 'ہمّہ نے آپ کا کام مکمل کر لیا۔',
  gtDo_add: 'شامل: {title}', gtDo_move: 'وقت بدلا: {title}', gtDo_stop: 'بند: {title}', gtDo_benefit: 'تازہ: {title}', gtDo_place: 'محفوظ: {title}', gtDo_draft: 'پیغام تیار ہے', gtTo: '{to} کے لیے',
  gtLk_get_schedule: 'آپ کا ہفتہ دیکھا', gtLk_find_free_time: 'خالی وقت تلاش کیا', gtLk_get_benefits: 'آپ کے کارڈ دیکھے', gtLk_search_places: 'جگہ دیکھی', gtLk_check_parking_map: 'پارکنگ دیکھی', gtLk_open_guide: 'سرکاری مراحل پڑھے', gtLk_find_offers: 'آفرز تلاش کیں', gtLk_find_community: 'کمیونٹی میں دیکھا',
  gtWhere: 'آپ کہاں جانا چاہتے ہیں؟', gtWherePh: 'مرینا مال، ہفتے کو',
  gtGLetter: 'اس خط کے مطابق کام کریں۔ نئے دن اور تاریخیں ہمارے منصوبے میں ڈالیں۔ اگر خط کسی سیشن کے دن بدلتا ہے تو پرانے دن بند کریں۔ پھر اگلے 14 دن دیکھیں کہ کون سے کام بہت قریب ہیں، اور کچھ بدلنے سے پہلے مجھ سے پوچھیں۔ اگر کسی کو بتانا ضروری ہو تو پیغام لکھیں۔',
  gtGVisit: 'ہمارے لیے یہ دورہ منصوبہ کریں: {text}۔ ہمارا منصوبہ، پارکنگ اور آفرز دیکھیں، یاد دہانی شامل کریں اور بتائیں کیا ساتھ لانا ہے۔', gtGWeek: 'ہمارے اگلے 7 دن دیکھیں۔ جو کام بہت قریب ہوں یا رہ گئے ہوں انہیں ڈھونڈیں، اور کچھ بدلنے سے پہلے مجھ سے پوچھیں۔', gtOk: 'میں پہلے ہی اسے بند کرنے کی ہاں کہہ چکا ہوں: {title} ({when})۔',
});
Object.assign(STR.hi, {
  gtT: 'मुझे कोई काम दें।', gtS: 'मैं उसे पूरा करने में मदद करूँगी।', gtSee: 'देखें मैं क्या कर सकती हूँ', gtWhat: 'मैं क्या करूँ?', gtLetter: 'पत्र के अनुसार काम करें', gtVisit: 'कहीं जाने की योजना', gtWeek: 'मेरा हफ़्ता देखें',
  gtShow: 'मुझे पत्र दिखाएँ', gtCam: 'फ़ोटो लें', gtPic: 'फ़ोटो या PDF चुनें', gtSample: 'नमूना पत्र आज़माएँ', gtPriv: 'AI फ़ोटो पढ़ता है। पहले निजी चीज़ें ढक दें, जैसे पहचान या फ़ोन नंबर।',
  gtRead: 'आपका पत्र पढ़ रही हूँ…', gtSays: 'पत्र में यह लिखा है', gtNew: '{what}: नए दिन', gtFrom: '{date} से शुरू', gtOld: 'पुराने दिन बंद होंगे', gtAll: 'पूरा पत्र पढ़ें', gtMore: 'पत्र में {n} और बातें',
  gtQSwap: 'क्या मैं नए दिन आपकी योजना में डालूँ और पुराने ({when}) बंद कर दूँ?', gtQPlan: 'क्या मैं इसे आपकी योजना में डालूँ?', gtNone: 'इस पत्र में योजना के लिए कुछ नहीं मिला।', gtKept: 'ठीक है। कुछ नहीं बदला।',
  gtWork: 'काम कर रही हूँ…', gtNext: 'अगला कदम…', gtOne: 'एक सवाल', gtClose: 'दो काम बहुत पास-पास हैं', gtQMove: 'क्या मैं {title} को {to} पर कर दूँ?', gtQStop: 'क्या मैं {title} ({when}) बंद कर दूँ?', gtQBen: 'क्या मैं {title} बदल दूँ? {what}', gtQAdd: 'क्या मैं रिमाइंडर जोड़ दूँ? {title}, {when}', gtQPlace: 'क्या मैं {name} सहेज दूँ?',
  gtDone: 'हो गया!', gtBad: 'यह नहीं हो पाया', gtAgain: 'फिर कोशिश करें', gtWhy: 'मैंने क्या किया और क्यों', gtMsg: 'संदेश देखें', gtTodo: 'आपको करना है', gtReady: 'हिम्मा ने आपका काम पूरा कर दिया।',
  gtDo_add: 'जोड़ा: {title}', gtDo_move: 'समय बदला: {title}', gtDo_stop: 'बंद किया: {title}', gtDo_benefit: 'बदला: {title}', gtDo_place: 'सहेजा: {title}', gtDo_draft: 'संदेश तैयार है', gtTo: '{to} के लिए',
  gtLk_get_schedule: 'आपका हफ़्ता देखा', gtLk_find_free_time: 'खाली समय ढूँढा', gtLk_get_benefits: 'आपके कार्ड देखे', gtLk_search_places: 'जगह देखी', gtLk_check_parking_map: 'पार्किंग देखी', gtLk_open_guide: 'सरकारी कदम पढ़े', gtLk_find_offers: 'ऑफ़र ढूँढे', gtLk_find_community: 'समुदाय में देखा',
  gtWhere: 'आप कहाँ जाना चाहते हैं?', gtWherePh: 'मरीना मॉल, शनिवार को',
  gtGLetter: 'इस पत्र के अनुसार काम करें। नए दिन और तारीखें हमारी योजना में डालें। अगर पत्र किसी सेशन के दिन बदलता है, तो पुराने दिन बंद करें। फिर अगले 14 दिन देखें कि कौन से काम बहुत पास-पास हैं, और कुछ बदलने से पहले मुझसे पूछें। अगर किसी को बताना ज़रूरी हो, तो संदेश लिखें।',
  gtGVisit: 'हमारे लिए इस यात्रा की योजना बनाएँ: {text}। हमारी योजना, पार्किंग और ऑफ़र देखें, रिमाइंडर जोड़ें और बताएँ क्या साथ लाना है।', gtGWeek: 'हमारे अगले 7 दिन देखें। जो काम बहुत पास-पास हों या छूट गए हों उन्हें ढूँढें, और कुछ बदलने से पहले मुझसे पूछें।', gtOk: 'मैं इसे बंद करने के लिए पहले ही हाँ कह चुका हूँ: {title} ({when})।',
});
Object.assign(STR.tl, {
  gtT: 'Bigyan mo ako ng gawain.', gtS: 'Tutulungan kitang matapos ito.', gtSee: 'Tingnan ang kaya kong gawin', gtWhat: 'Ano ang gagawin ko?', gtLetter: 'Gawin ang sabi ng sulat', gtVisit: 'Magplano ng pagbisita', gtWeek: 'Tingnan ang linggo ko',
  gtShow: 'Ipakita ang sulat', gtCam: 'Kumuha ng litrato', gtPic: 'Pumili ng litrato o PDF', gtSample: 'Subukan ang sample na sulat', gtPriv: 'Babasahin ng AI ang litrato. Takpan muna ang pribado, tulad ng ID o numero ng telepono.',
  gtRead: 'Binabasa ang sulat mo…', gtSays: 'Ito ang sabi ng sulat', gtNew: '{what}: bagong araw', gtFrom: 'Magsisimula sa {date}', gtOld: 'Matatapos ang lumang araw', gtAll: 'Basahin ang buong sulat', gtMore: '{n} pa sa sulat',
  gtQSwap: 'Ilalagay ko ba ang bagong araw sa plano mo at ititigil ang luma ({when})?', gtQPlan: 'Ilalagay ko ba ito sa plano mo?', gtNone: 'Wala akong nakitang ilalagay sa plano mula sa sulat na ito.', gtKept: 'Sige. Walang binago.',
  gtWork: 'Ginagawa ko na…', gtNext: 'Susunod na hakbang…', gtOne: 'Isang tanong', gtClose: 'Magkalapit ang dalawang bagay', gtQMove: 'Ililipat ko ba ang {title} sa {to}?', gtQStop: 'Ititigil ko ba ang {title} ({when})?', gtQBen: 'Babaguhin ko ba ang {title}? {what}', gtQAdd: 'Magdadagdag ba ako ng paalala? {title}, {when}', gtQPlace: 'Ise-save ko ba ang {name}?',
  gtDone: 'Tapos na!', gtBad: 'Hindi ito gumana', gtAgain: 'Subukan ulit', gtWhy: 'Ano ang ginawa ko at bakit', gtMsg: 'Tingnan ang mensahe', gtTodo: 'Gagawin mo', gtReady: 'Natapos ni Himma ang gawain mo.',
  gtDo_add: 'Idinagdag: {title}', gtDo_move: 'Inilipat: {title}', gtDo_stop: 'Itinigil: {title}', gtDo_benefit: 'Binago: {title}', gtDo_place: 'Na-save: {title}', gtDo_draft: 'Handa na ang mensahe', gtTo: 'Para kay {to}',
  gtLk_get_schedule: 'Tiningnan ang linggo mo', gtLk_find_free_time: 'Naghanap ng libreng oras', gtLk_get_benefits: 'Tiningnan ang mga card mo', gtLk_search_places: 'Tiningnan ang lugar', gtLk_check_parking_map: 'Tiningnan ang paradahan', gtLk_open_guide: 'Binasa ang opisyal na hakbang', gtLk_find_offers: 'Naghanap ng alok', gtLk_find_community: 'Tumingin sa Komunidad',
  gtWhere: 'Saan mo gustong pumunta?', gtWherePh: 'Marina Mall, sa Sabado',
  gtGLetter: 'Gawin ang sabi ng sulat na ito. Ilagay ang bagong araw at petsa sa plano namin. Kung binago ng sulat ang araw ng session, itigil ang lumang araw. Pagkatapos, tingnan ang susunod na 14 na araw kung may magkalapit, at magtanong muna bago maglipat. Kung may dapat sabihan, isulat ang mensahe.',
  gtGVisit: 'Iplano ang pagbisitang ito para sa amin: {text}. Tingnan ang plano namin, ang paradahan at mga alok, magdagdag ng paalala, at sabihin ang dapat dalhin.', gtGWeek: 'Tingnan ang susunod naming 7 araw. Hanapin ang magkalapit o nakaligtaan, at magtanong muna bago magbago.', gtOk: 'Pumayag na akong itigil ang: {title} ({when}).',
});
Object.assign(STR.ml, {
  gtT: 'എനിക്ക് ഒരു ജോലി തരൂ.', gtS: 'അത് ചെയ്തുതീർക്കാൻ ഞാൻ സഹായിക്കാം.', gtSee: 'എനിക്ക് ചെയ്യാനാകുന്നത് കാണൂ', gtWhat: 'ഞാൻ എന്ത് ചെയ്യണം?', gtLetter: 'കത്തിൽ പറയുന്നത് ചെയ്യുക', gtVisit: 'യാത്ര പ്ലാൻ ചെയ്യുക', gtWeek: 'എന്റെ ആഴ്ച നോക്കുക',
  gtShow: 'കത്ത് കാണിക്കൂ', gtCam: 'ഫോട്ടോ എടുക്കുക', gtPic: 'ഫോട്ടോയോ PDF-ഓ തിരഞ്ഞെടുക്കുക', gtSample: 'സാമ്പിൾ കത്ത് പരീക്ഷിക്കുക', gtPriv: 'AI ഫോട്ടോ വായിക്കും. ഐഡി, ഫോൺ നമ്പർ പോലുള്ള സ്വകാര്യ കാര്യങ്ങൾ ആദ്യം മറയ്ക്കുക.',
  gtRead: 'കത്ത് വായിക്കുന്നു…', gtSays: 'കത്തിൽ പറയുന്നത്', gtNew: '{what}: പുതിയ ദിവസങ്ങൾ', gtFrom: '{date}-ന് തുടങ്ങും', gtOld: 'പഴയ ദിവസങ്ങൾ അവസാനിക്കും', gtAll: 'കത്ത് മുഴുവൻ വായിക്കുക', gtMore: 'കത്തിൽ {n} കാര്യങ്ങൾ കൂടി',
  gtQSwap: 'പുതിയ ദിവസങ്ങൾ പ്ലാനിൽ ചേർത്ത് പഴയത് ({when}) നിർത്തട്ടേ?', gtQPlan: 'ഇത് നിങ്ങളുടെ പ്ലാനിൽ ചേർക്കട്ടേ?', gtNone: 'ഈ കത്തിൽ പ്ലാൻ ചെയ്യാൻ ഒന്നും കണ്ടില്ല.', gtKept: 'ശരി. ഒന്നും മാറ്റിയില്ല.',
  gtWork: 'ചെയ്തുകൊണ്ടിരിക്കുന്നു…', gtNext: 'അടുത്ത പടി…', gtOne: 'ഒരു ചോദ്യം', gtClose: 'രണ്ട് കാര്യങ്ങൾ വളരെ അടുത്താണ്', gtQMove: '{title} {to}-ലേക്ക് മാറ്റട്ടേ?', gtQStop: '{title} ({when}) നിർത്തട്ടേ?', gtQBen: '{title} പുതുക്കട്ടേ? {what}', gtQAdd: 'ഓർമ്മപ്പെടുത്തൽ ചേർക്കട്ടേ? {title}, {when}', gtQPlace: '{name} സേവ് ചെയ്യട്ടേ?',
  gtDone: 'കഴിഞ്ഞു!', gtBad: 'അത് നടന്നില്ല', gtAgain: 'വീണ്ടും ശ്രമിക്കുക', gtWhy: 'ഞാൻ ചെയ്തതും കാരണവും', gtMsg: 'സന്ദേശം കാണുക', gtTodo: 'നിങ്ങൾ ചെയ്യേണ്ടത്', gtReady: 'ഹിമ്മ നിങ്ങളുടെ ജോലി പൂർത്തിയാക്കി.',
  gtDo_add: 'ചേർത്തു: {title}', gtDo_move: 'മാറ്റി: {title}', gtDo_stop: 'നിർത്തി: {title}', gtDo_benefit: 'പുതുക്കി: {title}', gtDo_place: 'സേവ് ചെയ്തു: {title}', gtDo_draft: 'സന്ദേശം തയ്യാർ', gtTo: '{to}-ന്',
  gtLk_get_schedule: 'നിങ്ങളുടെ ആഴ്ച നോക്കി', gtLk_find_free_time: 'ഒഴിവുസമയം നോക്കി', gtLk_get_benefits: 'കാർഡുകൾ പരിശോധിച്ചു', gtLk_search_places: 'സ്ഥലം നോക്കി', gtLk_check_parking_map: 'പാർക്കിങ് പരിശോധിച്ചു', gtLk_open_guide: 'ഔദ്യോഗിക പടികൾ വായിച്ചു', gtLk_find_offers: 'ഓഫറുകൾ നോക്കി', gtLk_find_community: 'കൂട്ടായ്മയിൽ നോക്കി',
  gtWhere: 'എവിടെ പോകണം?', gtWherePh: 'മറീന മാൾ, ശനിയാഴ്ച',
  gtGLetter: 'ഈ കത്തിൽ പറയുന്നത് ചെയ്യുക. പുതിയ ദിവസങ്ങളും തീയതികളും ഞങ്ങളുടെ പ്ലാനിൽ ചേർക്കുക. കത്ത് ഒരു സെഷന്റെ ദിവസങ്ങൾ മാറ്റുന്നെങ്കിൽ പഴയ ദിവസങ്ങൾ നിർത്തുക. പിന്നെ അടുത്ത 14 ദിവസം നോക്കി വളരെ അടുത്തുള്ള കാര്യങ്ങൾ കണ്ടെത്തുക, മാറ്റുന്നതിന് മുമ്പ് എന്നോട് ചോദിക്കുക. ആരെയെങ്കിലും അറിയിക്കണമെങ്കിൽ സന്ദേശം എഴുതുക.',
  gtGVisit: 'ഈ യാത്ര ഞങ്ങൾക്കായി പ്ലാൻ ചെയ്യുക: {text}. ഞങ്ങളുടെ പ്ലാൻ, പാർക്കിങ്, ഓഫറുകൾ എന്നിവ നോക്കുക, ഓർമ്മപ്പെടുത്തൽ ചേർക്കുക, എന്ത് കൊണ്ടുവരണമെന്ന് പറയുക.', gtGWeek: 'ഞങ്ങളുടെ അടുത്ത 7 ദിവസം നോക്കുക. വളരെ അടുത്തോ വിട്ടുപോയതോ ആയ കാര്യങ്ങൾ കണ്ടെത്തുക, മാറ്റുന്നതിന് മുമ്പ് എന്നോട് ചോദിക്കുക.', gtOk: 'ഇത് നിർത്താൻ ഞാൻ നേരത്തെ സമ്മതിച്ചു: {title} ({when}).',
});

const Task = {
  step: '', id: '', src: null, ex: null, old: null, run: 0, told: '',
  I: { visit: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0ZM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z', letter: 'M6 3.500h8l4 4V20.500H6zM14 3.500v4h4M9 12h6M9 16h6', week: 'M7 5.500h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3ZM4 10.500h16M8.500 3.500v4M15.500 3.500v4', cam: 'M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4zM12 9.700a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600Z', pic: 'M6.500 5h11A2.500 2.500 0 0 1 20 7.500v9a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 16.500v-9A2.500 2.500 0 0 1 6.500 5ZM4.500 16 9 11.500l4 4 2.500-2.500 4 4', check: 'M5 12.500l4.500 4.500L19 7.500', bag: 'M8 6.500V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1.500M5 6.500h14v13H5zM9 13h6', no: 'M7 7l10 10M17 7 7 17' },
  svg(k) { return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${this.I[k]}"/></svg>`; },
  m() { return this.id ? Mission.get(this.id) : null; },
  /** her question is on the page: whatever is said now belongs to it */
  waits() { return this.step === 'work' && this.m()?.status === 'waiting'; },
  busy() { return this.step === 'read' || (this.step === 'work' && this.m()?.status === 'running'); },
  /** the person looks at this job right now */
  seen(id) { return this.step === 'work' && this.id === id && UI.tab === 'ask' && Himma.front && !UI.sheetOpen && !document.hidden; },
  clear() { if (this.step === 'read') this.run++; this.step = this.id = ''; this.drop(); },
  drop() { if (this.src?.url) URL.revokeObjectURL(this.src.url); this.src = this.ex = this.old = null; },
  /** Back inside the task: one view up. false = leave the task */
  up() { const s = this.step; if (s === 'letter' || s === 'visit') this.step = 'list'; else if (s === 'read' || s === 'found' || s === 'bad') { this.run++; this.drop(); this.step = 'letter'; } else return false; return true; },

  /* ---------- what is on the page ---------- */
  title() {
    const m = this.step === 'work' ? this.m() : null;
    if (m) return t({ running: 'gtWork', waiting: 'gtOne', done: 'gtDone', error: 'gtBad' }[m.status] || 'msStopped');
    return t({ list: 'gtWhat', letter: 'gtShow', visit: 'gtWhere', read: 'gtRead', found: 'gtSays', bad: 'gtBad' }[this.step] || 'gtT');
  },
  head() { return `<h1>${h(this.title())}</h1>`; },
  opt(act, icon, label, cls = '') { return `<button class="gtopt ${cls}" data-act="${act}">${this.svg(icon)}<span>${h(label)}</span></button>`; },
  yn(yes, no, id = '') { const d = id ? ` data-id="${h(id)}"` : ''; return `<div class="gtyn"><button class="yes" data-act="${yes}"${d}>${h(t('yes'))}</button><button data-act="${no}"${d}>${h(t('no'))}</button></div>`; },
  body() {
    const s = this.step, st = State.get();
    if (s === 'list') return this.opt('gt-letter', 'letter', t('gtLetter')) + this.opt('gt-visit', 'visit', t('gtVisit')) + this.opt('gt-week', 'week', t('gtWeek'));
    if (s === 'letter') { const docs = st.docs.slice(-2).reverse(); return this.opt('gt-cam', 'cam', t('gtCam'), 'main') + this.opt('gt-pic', 'pic', t('gtPic')) + (st.meta?.demo ? this.opt('gt-sample', 'letter', t('gtSample')) : docs.map(d => `<button class="gtopt sm" data-act="gt-doc" data-id="${h(d.id)}">${this.svg('letter')}<span dir="auto">${h(P2.str(d.title, 40))}</span></button>`).join('')) + `<p class="gtnote">${h(t('gtPriv'))}</p>`; }
    if (s === 'visit') return `<form class="gtform"><input id="gtWhere" class="input" dir="auto" maxlength="160" autocomplete="off" enterkeyhint="go" aria-label="${h(t('gtWhere'))}" placeholder="${h(t('gtWherePh'))}"><button class="gtopt main" data-act="gt-go" type="submit"><span>${h(t('ezStart'))}</span></button></form>`;
    if (s === 'read') return this.paper();
    if (s === 'bad') return `<div class="gtpan"><p class="gtq">${h(this.src?.err || t('explainFail'))}</p><div class="gtyn one"><button class="yes" data-act="gt-letter">${h(t('gtAgain'))}</button></div></div>`;
    if (s === 'found') return this.found();
    if (s === 'work') return this.work();
    return '';
  },
  paper() {
    const x = this.src || {};
    const in_ = x.url ? `<img src="${x.url}" alt="">` : x.text ? `<p dir="auto">${h(P2.str(x.text, 900))}</p>` : `<span class="gtpdf">${this.svg('letter')}<b dir="auto">${h(P2.str(x.name, 40) || 'PDF')}</b></span>`;
    return `<div class="gtpaper ${x.url ? 'pic' : ''}">${in_}<i aria-hidden="true"></i></div>`;
  },
  days(l) { return l.map(d => t('days')[d]).join(' · '); },
  row(icon, title, sub, cls = '') { return `<div class="gtfx ${cls}">${icon}<span><b dir="auto">${h(title)}</b>${sub ? `<span dir="auto">${h(sub)}</span>` : ''}</span></div>`; },
  /** is this date of the letter the regular session itself? Only when the day, the time and the name fit. With any doubt it is a line of its own. */
  isSession(d, s) {
    if (!s || !s.days.includes(parseKey(d.date).getDay()) || (s.start && d.date < s.start) || (d.time ? d.time !== s.time : d.date !== s.start)) return false;
    const a = this.sense(d.what), b = this.sense(s.what); return !a.length || a.some(x => b.includes(x));
  },
  /** the words that say what it is: without "new", "class", "for" and without the names of the family */
  sense(x) {
    const p = State.get(), names = `${p.person.name || ''} ${p.user.name || ''}`.toLowerCase().split(/\s+/);
    return String(x || '').toLowerCase().normalize('NFKD').split(/[^\p{L}\p{M}]+/u).filter(a => a.length > 2 && !names.includes(a) && !/^(?:the|and|for|from|our|your|has|have|will|with|first|new|next|start|starts|begin|begins|day|days|time|times|date|regular|weekly|every|therapy|session|sessions|class|classes|lesson|lessons|جلسة|الجلسة|جلسات|الجلسات|علاج|العلاج|أول|اول|الأولى|جديدة|الجديدة|بداية|موعد|مواعيد|حصة)$/.test(a));
  },
  /** the letter in short lines. Everything that a yes puts in the plan is here, nothing is only counted. */
  facts() {
    const e = this.ex, s = e.session, out = [], day = d => fmtDate(d, { abs: true });
    if (s) { out.push(['week', t('gtNew', { what: s.what }), `${this.days(s.days)} · ${fmtTime(s.time)}`]); if (s.start) out.push(['week', t('gtFrom', { date: day(s.start) }), s.old ? t('gtOld') : '']); }
    e.dates.filter(d => !this.isSession(d, s)).forEach(d => out.push(['week', d.what || t('ezPlan'), `${day(d.date)}${d.time ? ' · ' + fmtTime(d.time) : ''}`]));
    e.todo.forEach(x => out.push(['bag', x, '']));
    return out;
  },
  found() {
    const e = this.ex, all = this.facts(), act = !!(e.session || e.dates.length || e.todo.length);
    const q = !act ? t('gtNone') : this.old ? t('gtQSwap', { when: Mission.rwhen(this.old) }) : t('gtQPlan');
    return `<div class="gtpan">${all.length ? all.map(([i, a, b]) => this.row(this.svg(i), a, b)).join('') : `<p class="gtsum" dir="auto">${h(e.summary || e.points[0] || '')}</p>`}${e.med ? `<p class="gtsum" data-med>${h(t('ltMed'))}</p>` : ''}<p class="gtq">${h(q)}</p>${act ? this.yn('gt-yes', 'gt-no') : `<div class="gtyn one"><button class="yes" data-act="gt-letter">${h(t('gtAgain'))}</button></div>`}</div><div class="gtlk"><button data-act="gt-all">${h(t('gtAll'))}</button></div>`;
  },

  /* ---------- the job at work ---------- */
  ok: '<i class="gtok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i>', off: '<i class="gtok off"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></i>',
  line(e) {
    const x = e.x || {}, key = x.n && (e.k === 'act' ? 'gtDo_' : 'gtLk_') + x.n;
    return key && STR.en[key] ? [t(key, { title: x.title || '' }), x.n === 'draft' ? (x.to ? t('gtTo', { to: x.to }) : '') : x.when || ''] : [e.text, ''];
  },
  steps(m, acts) {
    return m.log.map((e, i) => ({ e, i })).filter(o => o.e.k === 'act' || (!acts && o.e.k === 'look') || o.e.k === 'no').slice(acts && m.final ? -5 : -4)
      .map(({ e, i }) => { const [a, b] = this.line(e); return `<li data-i="${i}">${e.k === 'no' ? this.off : this.ok}<span><b dir="auto">${h(a)}</b>${b ? `<span dir="auto">${h(b)}</span>` : ''}</span></li>`; }).join('');
  },
  /** another thing within an hour of the one that has to move */
  near(o) { const a = toMin(o.time) ?? 0; return Sched.on(o.date).filter(x => x.occ !== o.occ && x.r.id !== o.r.id && x.r.kind !== 'medicine' && x.status !== 'skipped' && Math.abs((toMin(x.time) ?? 0) - a) <= 60).sort((x, y) => Math.abs(toMin(x.time) - a) - Math.abs(toMin(y.time) - a))[0] || null; },
  /** the question the agent waits with: { text, two } */
  ask(m) {
    const cl = m?.status === 'waiting' && m.cur?.calls.find(x => x.result == null); if (!cl) return null; const i = cl.input || {};
    if (cl.name === 'move_reminder') { const o = Mission.occAt(i.occ); if (!o) return { text: Mission.ask(cl) }; const n = this.near(o); return { text: t('gtQMove', { title: o.r.title, to: Mission.when(i.date, P2.time(i.time) || o.time) }), two: n ? [[n.r.title, n.time], [o.r.title, o.time]].map(([a, x]) => [a, `${t('days')[parseKey(o.date).getDay()]} ${fmtTime(x)}`]) : null, why: i.why }; }
    if (cl.name === 'stop_reminder') { const o = Mission.occAt(i.occ); return { text: o ? t('gtQStop', { title: o.r.title, when: Mission.rwhen(o.r) }) : Mission.ask(cl), why: i.why }; }
    if (cl.name === 'set_benefit') { const b = Mission.benefitOf(i); return { text: t('gtQBen', { title: b ? Benefits.title(b) : P2.str(i.title, 80), what: Mission.benefitWhat(i) }), why: i.why }; }
    if (cl.name === 'add_reminder') return { text: t('gtQAdd', { title: P2.str(i.title, 90), when: Mission.addWhen(i) }), why: i.why };
    if (cl.name === 'save_place') return { text: t('gtQPlace', { name: P2.str(i.name, 80) }), why: i.why };
    return { text: Mission.ask(cl), why: i.why };
  },
  /** the plan changed after she asked: said in one line, above the new question */
  again(m) { return m?.status === 'waiting' && m.cur?.calls.find(x => x.result == null)?.again || 0; },
  askHTML(m) {
    const q = this.ask(m); if (!q) return '';
    return `${this.again(m) ? `<p class="gtwhy">${h(t('sfAgain'))}</p>` : ''}${q.two ? `<p class="gtclash">${h(t('gtClose'))}</p><div class="gttwo">${q.two.map(([a, b]) => `<div><b dir="auto">${h(a)}</b><span>${h(b)}</span></div>`).join('')}</div>` : q.why ? `<p class="gtwhy" dir="auto">${h(P2.str(q.why, 160))}</p>` : ''}<p class="gtq" dir="auto">${h(q.text)}</p>${this.yn('ms-yes', 'ms-no', m.id)}`;
  },
  work() {
    const m = this.m(); if (!m) return ''; const lk = (a, x) => `<button data-act="${a}" data-id="${h(m.id)}">${h(x)}</button>`;
    if (m.status === 'waiting') return `<div class="gtpan" role="group" aria-label="${h(t('gtOne'))}">${this.askHTML(m)}</div>`;
    if (m.status === 'running') return `<div class="gtpan"><ol class="gtst">${this.steps(m)}<li class="now"><i></i><span><b>${h(t('gtNext'))}</b></span></li></ol></div><div class="gtlk">${lk('ms-stop', t('msStop'))}</div>`;
    const f = m.final, d = (m.drafts || []).length, todo = f ? f.todo.filter(x => !x.done) : [], acts = m.undone ? '' : this.steps(m, true), under = Mission.canUndo(m) ? lk('ms-undo', t('undo')) : '';
    const say = m.undone ? Undo.said(m.kept, 'msUndone') : m.status === 'error' ? m.err || t('msFail') : !acts ? f?.message || t('gtKept') : '';
    return `<div class="gtpan">${say ? `<p class="gtsum" dir="auto">${h(say)}</p>` : `<ol class="gtst">${acts}</ol>`}${todo.length && !m.undone ? `<button class="gtfx tap" data-act="gt-why" data-id="${h(m.id)}">${this.svg('bag')}<span><b dir="auto">${h(todo[0].text)}</b><span>${h(t('gtTodo'))}${todo.length > 1 ? ' · +' + (todo.length - 1) : ''}</span></span>${ICON.chev}</button>` : ''}${m.status === 'error' ? `<div class="gtyn one"><button class="yes" data-act="gt-again" data-id="${h(m.id)}">${h(t('gtAgain'))}</button></div>` : d && !m.undone ? `<div class="gtyn one"><button class="yes" data-act="gt-why" data-id="${h(m.id)}">${h(t('gtMsg'))}</button></div>` : ''}</div><div class="gtlk">${lk('gt-why', t('gtWhy'))}${under}</div>`;
  },
  /** draws the view. While a job runs only the new steps are added, so each one appears once, calmly after the other. */
  paint(box) {
    const m = this.step === 'work' ? this.m() : null; const html = this.body(); if (box._gt === html) return;
    const ol = $('.gtst', box); const live = m?.status === 'running' && ol && box._id === m.id;
    if (live) {
      const now = $('.now', ol), next = document.createElement('ol'); next.innerHTML = this.steps(m); const keep = new Set([...next.children].map(x => x.dataset.i)); let n = 0;
      [...ol.children].forEach(x => { if (x !== now && !keep.has(x.dataset.i)) x.remove(); });
      [...next.children].forEach(x => { if ($(`[data-i="${x.dataset.i}"]`, ol)) return; x.style.animationDelay = (n++ * .35) + 's'; now.before(x); });
    } else { const typed = this.step === 'visit' && $('#gtWhere')?.value; box.innerHTML = html; if (typed) $('#gtWhere').value = typed; }
    box._gt = html; box._id = m?.id || '';
  },
  /** words for the voice */
  say() {
    const m = this.step === 'work' ? this.m() : null; const q = this.ask(m);
    if (q) return `${this.again(m) ? t('sfAgain') + ' ' : ''}${q.two ? t('gtClose') + ': ' + q.two.map(x => x.join(', ')).join('; ') + '. ' : ''}${q.text}`;
    if (m?.status === 'done') return `${t('gtDone')} ${m.final?.message || ''}`.trim();
    if (this.step === 'found') { const f = this.facts().map(x => x.slice(1).filter(Boolean).join(', ')); return [this.title(), ...(f.length ? f : [this.ex.summary]), $('#gtView .gtq')?.textContent].filter(Boolean).join('. '); }
    if (this.step === 'list') return `${this.title()} ${[t('gtLetter'), t('gtVisit'), t('gtWeek')].join(', ')}.`;
    return this.title();
  },
  tell() {
    const H = window.Hands;
    if (H?.on && !document.hidden && !UI.sheetOpen) { H.thinking = false; if (Mic.active) Mic.listen(); H.say(this.say(), () => H.listen(), true); return; }   // hands-free: say it, then listen for the answer
    if (Quiet.on || State.get().settings.speakOut === false || document.hidden || UI.sheetOpen || Mic.active) return; Speech.himma(this.say());
  },

  /* ---------- the letter ---------- */
  pick(cam) { let i = $('#gtFile'); if (!i) { i = document.createElement('input'); i.type = 'file'; i.id = 'gtFile'; i.hidden = true; document.body.append(i); i.addEventListener('change', e => { const f = e.target.files?.[0]; if (f) this.letter({ file: f }); e.target.value = ''; }); } i.accept = cam ? 'image/*' : 'image/*,application/pdf'; if (cam) i.setAttribute('capture', 'environment'); else i.removeAttribute('capture'); i.click(); },
  sample() { const start = addDays(todayKey(), ((8 - new Date().getDay()) % 7) || 7); return t('msDemoLetter', { start: fmtDate(start, { abs: true, year: true }), name: State.get().person.name || 'Omar' }); },
  async letter({ file, text }) {
    const pdf = file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '')), S = State.get().settings;
    let ai = (await Agent.health()) === 'online' && !(file && !pdf && S.aiPhotos === false); const no = ai && !(await Agent.ensureConsent()); if (no) ai = false;   // no = "Not now", just said
    if (!ai) { if (file) { Himma.task(''); Docs.fromFile(file, no); } else UI.toast(t('msNeedAgent'), 4500); return; }   // without the AI the phone reads the photo itself, as before
    if (pdf && file.size > 3e6) { this.src = { err: t('pdfTooBig') }; Himma.task('bad'); return; }
    if (text && text.length > Docs.MAX) { UI.toast(t('sfLong', { what: t('docText'), n: text.length - Docs.MAX }), 7000); return; }   // never read only a part of it
    this.drop(); this.src = { text, name: file?.name, url: file && !pdf ? URL.createObjectURL(file) : '' }; const run = ++this.run; Himma.task('read');
    try {
      const put = text ? { text: text.slice(0, 20000) } : pdf ? { pdf: { data: await P2.b64(file) } } : { image: { media_type: 'image/jpeg', data: (await Reader.shrink(file, 1600)).toDataURL('image/jpeg', .82).split(',')[1] } };
      const r = await Agent.call({ task: 'explain_letter', context: Agent.context('lite'), ...put }); if (run !== this.run || this.step !== 'read') return;
      const ex = Docs.cleanExplain(r); if (!ex) throw new Error('empty');
      ex.session = this.session(r.session); this.src.text = text || P2.str(r.text, 20000) || ex.summary; this.src.title = P2.str(r.title, 80); this.ex = ex; this.old = this.before(ex.session); this.oldSig = Mission.sig(this.old);
      Himma.task('found'); this.tell();
    } catch (e) { if (run !== this.run || this.step !== 'read') return; console.warn('letter failed', e); this.src.err = e.limit ? e.message : e.status === 429 ? t('aiBusy') : t('explainFail'); Himma.task('bad'); }
  },
  /** new regular days in the letter, checked here again */
  session(s) { if (!s || typeof s !== 'object') return null; const days = [...new Set(P2.arr(s.days).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort(), time = P2.time(s.time), what = P2.str(s.what, 60); return days.length && time && what && !Actions.isMed(what, '', '') ? { what, days, time, start: isKey(s.start) ? s.start : '', old: s.replaces_old === true } : null; },
  /** the one regular reminder that the letter replaces. With any doubt there is none, and the agent asks later by itself. */
  before(s) {
    if (!s?.old) return null; const w = x => new Set(String(x).toLowerCase().normalize('NFKD').split(/[^\p{L}\p{M}]+/u).filter(a => a.length > 3 && !/^(therapy|session|sessions|class|classes|appointment|علاج|العلاج|جلسة|جلسات|موعد)$/.test(a))), a = w(s.what);
    const hit = State.get().reminders.filter(r => r.active !== false && !r.once && r.kind !== 'medicine' && !r.until && [...w(r.title)].some(x => a.has(x))); return hit.length === 1 ? hit[0] : null;
  },
  accept() {
    const x = this.src, old = this.old, s = this.ex?.session; if (this.step !== 'found' || !x?.text) return;
    if (old && Mission.sig(State.get().reminders.find(r => r.id === old.id && r.active !== false)) !== this.oldSig) { this.old = this.before(s); this.oldSig = Mission.sig(this.old); UI.toast(t('sfAgain'), 5000); Himma.task('found'); return false; }   // not the days that were shown: ask again
    const ask = t('gtGLetter'), want = this.want(), head = `${ask}${old ? '\n' + t('gtOk', { title: old.title, when: Mission.rwhen(old) }) : ''}${this.yes(want)}\n\nLETTER "${x.title || t('gtLetter')}":\n`, room = Math.max(1000, Math.min(6000, 8900 - head.length));
    Mission.start(head + (x.text.length > room ? x.text.slice(0, room) + '\n[The letter is longer. The list above has everything the family said yes to.]' : x.text), `${t('gtLetter')}${x.title ? ': ' + x.title : ''}`, { want, ...(old ? { okStop: [old.id], okSig: this.oldSig, from: s.start } : {}) });
  },
  /** what the person said yes to, as plain facts: it goes with the job, and Task.rest checks it at the end */
  want() { const e = this.ex, s = e.session, tk = todayKey(); return { ...(s ? { session: { what: s.what, days: s.days, time: s.time, start: s.start } } : {}), dates: e.dates.filter(d => d.date >= tk && !this.isSession(d, s)).map(d => ({ what: d.what || t('kind_appointment'), date: d.date, time: d.time, kind: d.kind })), todo: e.todo }; },
  yes(w) {
    const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], l = [...(w.session ? [`Every ${w.session.days.map(d => D[d]).join(' and ')} at ${w.session.time}${w.session.start ? `, from ${w.session.start}` : ''}: ${w.session.what}`] : []), ...w.dates.map(d => `${d.date}${d.time ? ' at ' + d.time : ' (no time in the letter)'}: ${d.what}`), ...w.todo.map(x => `To do for the family: ${x}`)];
    return l.length ? `\n\nTHE FAMILY SAID YES TO ALL OF THIS (put every date in the plan, and every task in family_todo):\n${l.map(x => '- ' + x).join('\n')}` : '';
  },
  /** before a letter job is done: nothing that got a yes may be missing. What the agent forgot is added here; what cannot be added is said. Returns the lines for "For you to do". */
  async rest(m, f) {
    const w = m.want, miss = [], todo = P2.arr(f.family_todo).map(x => P2.str(x, 200)); if (!w) return todo; const used = new Map(), alike = (a, b) => { const l = this.sense(b); return this.sense(a).some(x => l.includes(x)); };
    const made = m.trail.flatMap(r => r.calls).filter(c => c.name === 'add_reminder' && /"done":true/.test(String(c.result))).map(c => c.input || {}), add = async (input, say) => { const r = await Mission.exec(m, { name: 'add_reminder', input }); if (!/"done":true/.test(String(r))) miss.push(t('ltMiss', { what: say })); };
    const s = w.session, has = () => State.get().reminders.some(r => r.active !== false && !r.once && r.time === s.time && s.days.every(d => P2.arr(r.days).includes(d)) && (!r.until || r.until > (s.start || todayKey()))); if (s && !has()) await add({ title: s.what, kind: 'therapy', days: s.days, time: s.time, start: s.start || undefined }, `${s.what}, ${this.days(s.days)}, ${fmtTime(s.time)}`);
    // one reminder counts for one line of the letter: first the same time and name, then the same time, then the same name at another time
    const at = (i, d) => !d.time || P2.time(i.time) === d.time; [(i, d) => at(i, d) && alike(i.title, d.what), at, (i, d) => alike(i.title, d.what)].forEach(fits => P2.arr(w.dates).forEach(d => { if ([...used.values()].includes(d)) return; const i = made.find(i => i.date === d.date && !used.has(i) && fits(i, d)); if (i) used.set(i, d); }));
    for (const d of P2.arr(w.dates)) {
      if (d.date < todayKey()) continue; const got = [...used].find(x => x[1] === d); if (got) { if (!at(got[0], d)) miss.push(t('ltCheck', { what: `${d.what}, ${fmtDate(d.date, { abs: true })}, ${fmtTime(d.time)}` })); continue; }
      if (Sched.on(d.date).some(o => o.r.kind !== 'medicine' && !o.r.way && (!d.time || o.time === d.time) && alike(o.r.title, d.what))) continue;
      const say = `${d.what}, ${fmtDate(d.date, { abs: true })}${d.time ? ', ' + fmtTime(d.time) : ''}`; await add({ title: d.what, kind: d.kind, date: d.date, time: d.time || '09:00', notes: d.time ? '' : t('ltNoTime') }, say); if (!d.time) miss.push(t('ltAskTime', { what: say }));
    }
    if (s && has()) for (const id of P2.arr(m.okStop)) { const r = State.get().reminders.find(x => x.id === id); if (r && r.active !== false && !r.until && !m.trail.some(x => x.calls.some(c => c.name === 'stop_reminder' && String(c.input?.occ || '').startsWith(id + '|')))) await Mission.exec(m, { name: 'stop_reminder', input: { occ: `${id}|${todayKey()}`, from: m.from || undefined } }); }
    const known = new Set([...todo, ...made.map(i => `${i.title || ''} ${i.notes || ''}`)].flatMap(x => this.sense(x))); P2.arr(w.todo).forEach(x => { const l = this.sense(x); if (l.filter(a => known.has(a)).length < Math.max(1, l.length / 2)) todo.push(x); });
    return [...miss, ...todo];
  },
  visit(text) { text = P2.str(text, 160).trim(); if (text.length < 3) { $('#gtWhere')?.focus(); return; } Mission.start(t('gtGVisit', { text }), `${t('gtVisit')}: ${text}`); },
  week() { Mission.start(t('gtGWeek'), t('gtWeek')); },

  /* ---------- said or typed ---------- */
  WORDS: { letter: /\b(?:do|follow) what (?:the|this|a|my) letter says\b|^(?:نف[ذّ]\S* )?ما في الرسالة$/i, week: /^(?:please |can you |could you )*(?:check|fix|look at|sort out) (?:my|our|the) (?:week|plan|calendar|schedule)\b|^راجع(?:ي)? أسبوع/i,
    plan: /^(?:hey |please |can you |could you |himma+,? )*(?:plan|organi[sz]e|arrange|help me (?:plan|prepare|get ready)|prepare|get ready for) .{4,}|^(?:خط[طّ]\S*|رت[بّ]\S*|نظ[مّ]\S*|جه[زّ]\S*) .{4,}|^(?:iplano|planuhin|ayusin) .{4,}|منصوبہ بنا|योजना बना|പ്ലാൻ ചെയ്യ/i },
  /** null = not for me */
  hear(text, voice) {
    const s = String(text || '').trim(), m = this.step === 'work' ? this.m() : null, yn = HimmaActions.reply(s), on = r => { if (voice && !window.Hands?.on && !Quiet.on && r) Speech.himma(r); return { himma: r }; };
    if (m?.status === 'waiting') { if (!yn) return on(this.ask(m).text); Mission.answer(m.id, yn === 'yes'); return { himma: t(yn === 'yes' ? 'gtWork' : 'gtKept') }; }
    if (this.step === 'found' && yn) { if (yn === 'yes') { if (this.accept() === false) return on(`${t('sfAgain')} ${$('#gtView .gtq')?.textContent || ''}`.trim()); } else Act['gt-no'](); return { himma: t(yn === 'yes' ? 'gtWork' : 'gtKept') }; }
    if (Agent.status !== 'online') return null;
    const k = Object.keys(this.WORDS).find(x => this.WORDS[x].test(s));
    if (this.step === 'visit' && !yn && k !== 'letter' && k !== 'week') { this.visit(s); return { himma: t('gtWork') }; }
    if (!k || /remind|ذك[رّ]|تذكير/i.test(s) || Actions.isMed(s, '', '')) return null;
    if (k === 'letter') { Himma.task('letter'); return on(t('gtShow')); }
    if (k === 'week') this.week(); else Mission.start(s, s);
    return { himma: t('gtWork') };
  },
};
Act['gt-list'] = () => { Himma.task('list'); Task.tell(); };
Act['gt-letter'] = () => Himma.task('letter'); Act['gt-visit'] = () => { Himma.task('visit'); $('#gtWhere')?.focus({ preventScroll: true }); }; Act['gt-week'] = () => Task.week();
Act['gt-cam'] = () => Task.pick(true); Act['gt-pic'] = () => Task.pick(false); Act['gt-sample'] = () => Task.letter({ text: Task.sample() });
Act['gt-doc'] = el => { const d = State.get().docs.find(x => x.id === el.dataset.id); if (d) Task.letter({ text: d.text }); };
Act['gt-go'] = () => Task.visit($('#gtWhere')?.value);
document.addEventListener('submit', e => { if (e.target.closest('.gtform')) e.preventDefault(); });
Act['gt-yes'] = () => { Speech.stop(); Task.accept(); }; Act['gt-no'] = () => { Speech.stop(); Himma.task(''); UI.toast(t('gtKept')); };
Act['gt-all'] = () => { const x = Task.src; if (x) { Speech.stop(); Docs.result({ title: x.title || '', text: x.text, explain: Task.ex }); } };
Act['gt-why'] = el => { Speech.stop(); Mission.sheet(el.dataset.id); };
Act['gt-again'] = el => { const m = Mission.get(el.dataset.id); if (m) Mission.start(m.goal, m.ask, m.okStop || m.want ? { ...(m.okStop ? { okStop: m.okStop, okSig: m.okSig, from: m.from } : {}), ...(m.want ? { want: m.want } : {}) } : null); };
Act['ms-new'] = () => Himma.task('list');
Mission.newSheet = () => Himma.task('list');

/* A job of the family opens on the Ask page. "What I did and why" (and the daily check) stays a sheet. */
Mission.sheet = Mission.open; Mission.open = function (id) { const m = this.get(id); if (!m) return; if (m.mode !== 'goal') return this.sheet(id); if (UI.sheetOpen) { UI.closeSheet(); setTimeout(() => this.open(id), 280); return; } Himma.task('work', id); };
{ const _p = Mission.paint; Mission.paint = function (id) {
  _p.apply(this, arguments); const m = this.get(id); if (!m || m.mode !== 'goal') return;
  if (Task.step === 'work' && Task.id === id && UI.tab === 'ask' && Himma.front) Himma.render();
  const key = `${id}|${m.status}|${m.trail.length}|${m.status === 'waiting' ? m.cur.calls.findIndex(x => x.result == null) + '.' + Task.again(m) : ''}`; if (Task.told === key || m.status === 'running' || m.undone) return; Task.told = key;
  if (!['waiting', 'done'].includes(m.status)) { if (window.Hands?.on && Task.id === id) Hands.stop(); return; }
  if (Task.seen(id)) Task.tell(); else if (m.status === 'done' && State.get().onboarded && !UI.sheetOpen) UI.toast(t('gtReady'), 5000, { label: t('msOpen'), fn: () => this.open(id) });
};
const _n = Mission.notifyWait; Mission.notifyWait = function (m) { if (!Task.seen(m.id)) _n.apply(this, arguments); }; }

/* Today: Himma checks the week by herself. Her question (or the question of a task) comes first on the page. */
Mission.topOf = function () { const a = this.active(); if (a?.status === 'waiting') return a; const c = this.todayCheckin(); return c && State.get().checkinHide !== todayKey() && (c.status === 'waiting' || c.status === 'running') ? c : null; };
Mission.topHTML = function () { const m = this.topOf(); if (!m) return ''; const img = `<img src="${LOGO_FULL}" alt="">`; return m.status === 'running' ? `<section class="gtpan gttop run" role="status">${img}<span>${h(t('msCheckRun'))}</span><span class="spin"></span></section>` : `<section class="gtpan gttop" aria-label="${h(t('gtOne'))}">${img}<div>${Task.askHTML(m)}</div></section>`; };
