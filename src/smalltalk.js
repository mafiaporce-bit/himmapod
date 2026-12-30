/* Himmapod — friendly small talk. Himma answers a hello, "how are you", a thank you, a joke and other everyday sentences by herself:
   at once, happily, with or without the AI and the internet. Nothing is sent. Only a WHOLE sentence counts: "good morning, find
   parking" is a real request and goes on as before. Always honest: she says that she is an AI. A sad sentence gets a calm answer,
   never a joke, and words about not wanting to live lead to people and the emergency card.
   English lines are in voice/sentences.json too (her recorded voice): change both. No names in the answers. */
const Small = (() => { const HOW = '(?:and )?(?:how (?:are|r) (?:you|u|things)(?: doing)?(?: today| this morning)?|how(?: is| s) it going|how(?: is| s) your day|(?:what(?: is|s| s) up)|كيف (?:حالك|الحال)|كيفك|شحال[كج]|شلون[كج]|آپ کیس[یے] ہیں|आप कैस[ेी] हैं|कैसी हो|kumusta(?: ka)?(?: na)?(?: po)?|kamusta(?: ka)?|സുഖമാണോ|എങ്ങനെയുണ്ട്)', HOWS = new RegExp('(?:^| )' + HOW + '$', 'u');
return {
  SAY: {
    en: { hi: 'Hello! So happy to see you!', how: 'I’m great, thank you for asking!', morning: 'Good morning, sunshine!', noon: 'Good afternoon! Lovely to see you!', evening: 'Good evening! Lovely to see you!', what: 'What shall we do today?',
      night: 'Good night! Sleep well. I’ll be right here tomorrow.', thanks: 'You’re very welcome! I love helping you.', bye: 'Bye for now! Come back any time.', who: 'I’m Himma, your happy little helper! I’m an AI agent for People of Determination and their families.', real: 'I’m an AI, not a person. But I really like helping you!',
      age: 'I’m very new! I was born in 2026, so I learn something every day.', maker: 'JPSums made me here in the UAE, with a lot of love.', can: 'Lots of things! I can plan your day, read a letter, find parking, look for benefits and write a message.', love: 'Aww, thank you! You just made my star shine brighter!',
      good: 'Yay, that makes me happy!', bored: 'Let’s do something fun! We can plan a trip, or play a game in Family Support.', here: 'Yes, I’m here, and I’m listening!', sorry: 'No problem at all! We can always try again.', sing: 'La la la! I sing better as a star than as a singer!', party: 'Thank you! I wish you and your family a wonderful time!',
      sad: 'I’m sorry you feel this way. I’m here with you. It can help to talk to someone you trust. I can help you write to them.', care: 'I’m glad you told me. You matter, and you don’t have to be alone with this. Please go to someone you trust now, or call them. If you are in danger, use the emergency card.',
      time: 'It’s {x}.', date: 'Today is {x}.', none: 'That one needs my AI, and it is off right now. But I can still show your day, read a letter or write a message!',
      jokes: ['Why did the star go to school? To get brighter!', 'What do you call a camel with no humps? Humphrey!', 'Why was the phone wearing glasses? It lost its contacts!'], ask: ['What is my plan today?', 'Tell me a joke'] },
    ar: { hi: 'أهلاً! سعيدة جداً برؤيتك!', how: 'أنا بأفضل حال، شكراً لسؤالك!', morning: 'صباح النور والسرور!', noon: 'أسعد الله يومك! سعيدة برؤيتك!', evening: 'مساء النور! سعيدة برؤيتك!', what: 'ماذا نفعل اليوم؟',
      night: 'تصبح على خير! نوماً هنيئاً، وسأكون هنا غداً.', thanks: 'على الرحب والسعة! أحب مساعدتك.', bye: 'إلى اللقاء! عد في أي وقت.', who: 'أنا همّة، مساعدتك السعيدة! أنا وكيل ذكاء اصطناعي لأصحاب الهمم وأسرهم.', real: 'أنا ذكاء اصطناعي ولست إنسانة، لكنني أحب مساعدتك كثيراً!',
      age: 'أنا جديدة جداً! وُلدت عام 2026، وأتعلم شيئاً كل يوم.', maker: 'صنعني JPSums هنا في الإمارات بكل حب.', can: 'أشياء كثيرة! أنظم يومك، وأقرأ رسالة، وأجد موقفاً، وأبحث عن المزايا، وأكتب رسالة.', love: 'يا سلام، شكراً لك! جعلت نجمتي تلمع أكثر!',
      good: 'رائع، هذا يسعدني!', bored: 'هيا نفعل شيئاً ممتعاً! نخطط لنزهة، أو نلعب لعبة في دعم الأسرة.', here: 'نعم، أنا هنا وأسمعك!', sorry: 'لا مشكلة أبداً! يمكننا المحاولة مرة أخرى.', sing: 'لا لا لا! أنا نجمة أفضل مني مغنية!', party: 'شكراً لك! أتمنى لك ولأسرتك وقتاً رائعاً!',
      sad: 'يؤسفني أنك تشعر هكذا. أنا هنا معك. قد يفيدك الحديث مع شخص تثق به. أستطيع مساعدتك في الكتابة إليه.', care: 'أشكرك لأنك أخبرتني. أنت مهم، ولست وحدك في هذا. اذهب الآن إلى شخص تثق به أو اتصل به. وإذا كنت في خطر فاستخدم بطاقة الطوارئ.',
      time: 'الساعة {x}.', date: 'اليوم {x}.', none: 'هذا يحتاج إلى الذكاء الاصطناعي، وهو متوقف الآن. لكن يمكنني أن أعرض يومك أو أقرأ رسالة أو أكتب رسالة!',
      jokes: ['لماذا ذهبت النجمة إلى المدرسة؟ لتلمع أكثر!', 'لماذا لبس الهاتف نظارة؟ لأنه لا يرى الرسائل!'], ask: ['ما خطتي اليوم؟', 'احكِ لي نكتة'] },
    ur: { hi: 'سلام! آپ کو دیکھ کر بہت خوشی ہوئی!', how: 'میں بہت اچھی ہوں، پوچھنے کا شکریہ!', morning: 'صبح بخیر! کیسی پیاری صبح ہے!', noon: 'سلام! آپ کو دیکھ کر خوشی ہوئی!', evening: 'شام بخیر! آپ کو دیکھ کر خوشی ہوئی!', what: 'آج ہم کیا کریں؟',
      night: 'شب بخیر! اچھی نیند لیں۔ میں کل بھی یہیں ہوں۔', thanks: 'خوش رہیں! مجھے آپ کی مدد کرنا پسند ہے۔', bye: 'اللہ حافظ! جب چاہیں آ جائیں۔', who: 'میں ہمّہ ہوں، آپ کی خوش مزاج مددگار! میں أصحاب الہمم اور ان کے خاندانوں کے لیے اے آئی ایجنٹ ہوں۔', real: 'میں اے آئی ہوں، انسان نہیں۔ لیکن مجھے آپ کی مدد کرنا بہت پسند ہے!',
      age: 'میں بالکل نئی ہوں! 2026 میں بنی، اور ہر روز کچھ سیکھتی ہوں۔', maker: 'مجھے JPSums نے یہیں امارات میں بہت پیار سے بنایا۔', can: 'بہت کچھ! دن کا پلان، خط پڑھنا، پارکنگ ڈھونڈنا، سہولتیں دیکھنا اور پیغام لکھنا۔', love: 'ارے واہ، شکریہ! آپ نے میرا ستارہ اور چمکا دیا!',
      good: 'واہ، یہ سن کر خوشی ہوئی!', bored: 'چلیں کچھ مزے کا کریں! سیر کا پلان بنائیں یا فیملی سپورٹ میں گیم کھیلیں۔', here: 'جی، میں یہیں ہوں اور سن رہی ہوں!', sorry: 'کوئی بات نہیں! ہم پھر کوشش کر سکتے ہیں۔', sing: 'لا لا لا! میں گانے سے بہتر چمکتی ہوں!', party: 'شکریہ! آپ اور آپ کے گھر والوں کو بہت مبارک!',
      sad: 'مجھے افسوس ہے کہ آپ ایسا محسوس کر رہے ہیں۔ میں آپ کے ساتھ ہوں۔ کسی بھروسے کے شخص سے بات کرنا مدد کرتا ہے۔ میں انہیں پیغام لکھنے میں مدد کر سکتی ہوں۔', care: 'اچھا کیا کہ مجھے بتایا۔ آپ اہم ہیں، اور آپ اکیلے نہیں ہیں۔ ابھی کسی بھروسے کے شخص کے پاس جائیں یا انہیں فون کریں۔ خطرہ ہو تو ایمرجنسی کارڈ استعمال کریں۔',
      time: 'ابھی {x} بجے ہیں۔', date: 'آج {x} ہے۔', none: 'اس کے لیے میری اے آئی چاہیے، جو ابھی بند ہے۔ لیکن میں آپ کا دن دکھا سکتی ہوں، خط پڑھ سکتی ہوں یا پیغام لکھ سکتی ہوں!',
      jokes: ['ستارہ اسکول کیوں گیا؟ تاکہ اور چمکے!'], ask: ['آج کا پلان کیا ہے؟', 'ایک لطیفہ سنائیں'] },
    hi: { hi: 'नमस्ते! आपको देखकर बहुत खुशी हुई!', how: 'मैं बहुत बढ़िया हूँ, पूछने के लिए धन्यवाद!', morning: 'सुप्रभात! कितनी प्यारी सुबह है!', noon: 'नमस्ते! आपको देखकर अच्छा लगा!', evening: 'शुभ संध्या! आपको देखकर अच्छा लगा!', what: 'आज हम क्या करें?',
      night: 'शुभ रात्रि! अच्छी नींद लें। मैं कल भी यहीं हूँ।', thanks: 'आपका स्वागत है! मुझे आपकी मदद करना पसंद है।', bye: 'फिर मिलेंगे! जब चाहें आ जाइए।', who: 'मैं हिम्मा हूँ, आपकी खुशमिज़ाज मददगार! मैं दिव्यांग लोगों और उनके परिवारों के लिए AI एजेंट हूँ।', real: 'मैं AI हूँ, इंसान नहीं। पर मुझे आपकी मदद करना बहुत पसंद है!',
      age: 'मैं बिल्कुल नई हूँ! 2026 में बनी, और रोज़ कुछ सीखती हूँ।', maker: 'मुझे JPSums ने यहीं यूएई में बहुत प्यार से बनाया।', can: 'बहुत कुछ! दिन की योजना, चिट्ठी पढ़ना, पार्किंग ढूँढना, लाभ देखना और मैसेज लिखना।', love: 'अरे वाह, धन्यवाद! आपने मेरा तारा और चमका दिया!',
      good: 'वाह, यह सुनकर खुशी हुई!', bored: 'चलिए कुछ मज़ेदार करें! घूमने की योजना बनाएँ या फ़ैमिली सपोर्ट में खेल खेलें।', here: 'हाँ, मैं यहीं हूँ और सुन रही हूँ!', sorry: 'कोई बात नहीं! हम फिर कोशिश कर सकते हैं।', sing: 'ला ला ला! मैं गाने से अच्छा चमकती हूँ!', party: 'धन्यवाद! आपको और आपके परिवार को ढेर सारी शुभकामनाएँ!',
      sad: 'मुझे दुख है कि आप ऐसा महसूस कर रहे हैं। मैं आपके साथ हूँ। किसी भरोसेमंद व्यक्ति से बात करना मदद करता है। मैं उन्हें मैसेज लिखने में मदद कर सकती हूँ।', care: 'अच्छा किया कि आपने बताया। आप महत्वपूर्ण हैं, और आप अकेले नहीं हैं। अभी किसी भरोसेमंद व्यक्ति के पास जाएँ या उन्हें फ़ोन करें। ख़तरा हो तो इमरजेंसी कार्ड इस्तेमाल करें।',
      time: 'अभी {x} बजे हैं।', date: 'आज {x} है।', none: 'इसके लिए मेरा AI चाहिए, जो अभी बंद है। पर मैं आपका दिन दिखा सकती हूँ, चिट्ठी पढ़ सकती हूँ या मैसेज लिख सकती हूँ!',
      jokes: ['तारा स्कूल क्यों गया? ताकि और चमके!'], ask: ['आज का प्लान क्या है?', 'एक चुटकुला सुनाओ'] },
    tl: { hi: 'Hello! Ang saya kong makita ka!', how: 'Ang saya ko, salamat sa pagtanong!', morning: 'Magandang umaga! Ang ganda ng araw!', noon: 'Magandang hapon! Ang saya kong makita ka!', evening: 'Magandang gabi! Ang saya kong makita ka!', what: 'Ano ang gagawin natin ngayon?',
      night: 'Good night! Matulog nang mahimbing. Nandito ako bukas.', thanks: 'Walang anuman! Gusto kong tinutulungan ka.', bye: 'Paalam muna! Balik ka anumang oras.', who: 'Ako si Himma, ang masayahin mong katulong! AI agent ako para sa People of Determination at pamilya nila.', real: 'AI ako, hindi tao. Pero gustong-gusto kitang tulungan!',
      age: 'Bagong-bago ako! Ipinanganak ako noong 2026, at araw-araw akong natututo.', maker: 'Ginawa ako ni JPSums dito sa UAE nang may pagmamahal.', can: 'Marami! Plano ng araw, basahin ang sulat, maghanap ng paradahan at benepisyo, at sumulat ng mensahe.', love: 'Aww, salamat! Mas nagningning ang bituin ko!',
      good: 'Yehey, ang saya ko naman!', bored: 'Gumawa tayo ng masaya! Magplano ng lakad o maglaro sa Family Support.', here: 'Oo, nandito ako at nakikinig!', sorry: 'Walang problema! Puwede nating subukan ulit.', sing: 'La la la! Mas magaling akong magningning kaysa kumanta!', party: 'Salamat! Masayang pagdiriwang sa iyo at sa pamilya mo!',
      sad: 'Nalulungkot ako na ganyan ang nararamdaman mo. Nandito ako. Nakakatulong makipag-usap sa taong pinagkakatiwalaan mo. Matutulungan kitang sumulat sa kanila.', care: 'Salamat at sinabi mo sa akin. Mahalaga ka, at hindi ka nag-iisa rito. Lumapit ka ngayon sa taong pinagkakatiwalaan mo o tawagan sila. Kung nasa panganib ka, gamitin ang emergency card.',
      time: '{x} na.', date: 'Ngayon ay {x}.', none: 'Kailangan nito ang AI ko, at naka-off ito ngayon. Pero kaya ko pa ring ipakita ang araw mo, basahin ang sulat o sumulat ng mensahe!',
      jokes: ['Bakit pumasok sa school ang bituin? Para lalong magningning!'], ask: ['Ano ang plano ko ngayon?', 'Magpatawa ka'] },
    ml: { hi: 'ഹലോ! കണ്ടതിൽ ഒരുപാട് സന്തോഷം!', how: 'എനിക്ക് വളരെ സുഖം, ചോദിച്ചതിന് നന്ദി!', morning: 'സുപ്രഭാതം! എത്ര നല്ല രാവിലെ!', noon: 'നമസ്കാരം! കണ്ടതിൽ സന്തോഷം!', evening: 'ശുഭ സായാഹ്നം! കണ്ടതിൽ സന്തോഷം!', what: 'ഇന്ന് നമുക്ക് എന്ത് ചെയ്യാം?',
      night: 'ശുഭരാത്രി! നന്നായി ഉറങ്ങൂ. നാളെയും ഞാൻ ഇവിടെയുണ്ട്.', thanks: 'സന്തോഷം! സഹായിക്കാൻ എനിക്ക് ഇഷ്ടമാണ്.', bye: 'പിന്നെ കാണാം! എപ്പോൾ വേണമെങ്കിലും വരൂ.', who: 'ഞാൻ ഹിമ്മ, സന്തോഷമുള്ള സഹായി! ഭിന്നശേഷിക്കാർക്കും കുടുംബങ്ങൾക്കുമുള്ള AI ഏജന്റാണ് ഞാൻ.', real: 'ഞാൻ AI ആണ്, മനുഷ്യനല്ല. പക്ഷേ സഹായിക്കാൻ എനിക്ക് ഒരുപാട് ഇഷ്ടമാണ്!',
      age: 'ഞാൻ പുതിയതാണ്! 2026-ൽ ജനിച്ചു, ദിവസവും പുതിയത് പഠിക്കുന്നു.', maker: 'JPSums ആണ് എന്നെ യുഎഇയിൽ സ്നേഹത്തോടെ ഉണ്ടാക്കിയത്.', can: 'ഒരുപാട്! ദിവസം പ്ലാൻ ചെയ്യാം, കത്ത് വായിക്കാം, പാർക്കിങ് കണ്ടെത്താം, ആനുകൂല്യം നോക്കാം, സന്ദേശം എഴുതാം.', love: 'നന്ദി! എന്റെ നക്ഷത്രം കൂടുതൽ തിളങ്ങി!',
      good: 'ഹായ്, കേട്ടപ്പോൾ സന്തോഷമായി!', bored: 'രസമുള്ള എന്തെങ്കിലും ചെയ്യാം! യാത്ര പ്ലാൻ ചെയ്യാം, അല്ലെങ്കിൽ ഫാമിലി സപ്പോർട്ടിൽ കളിക്കാം.', here: 'അതെ, ഞാൻ ഇവിടെയുണ്ട്, കേൾക്കുന്നുണ്ട്!', sorry: 'സാരമില്ല! നമുക്ക് വീണ്ടും ശ്രമിക്കാം.', sing: 'ലാ ലാ ലാ! പാടുന്നതിലും നന്നായി ഞാൻ തിളങ്ങും!', party: 'നന്ദി! നിങ്ങൾക്കും കുടുംബത്തിനും ആശംസകൾ!',
      sad: 'ഇങ്ങനെ തോന്നുന്നതിൽ എനിക്ക് വിഷമമുണ്ട്. ഞാൻ കൂടെയുണ്ട്. വിശ്വാസമുള്ള ഒരാളോട് സംസാരിക്കുന്നത് സഹായിക്കും. അവർക്ക് എഴുതാൻ ഞാൻ സഹായിക്കാം.', care: 'പറഞ്ഞത് നന്നായി. നിങ്ങൾ പ്രധാനമാണ്, ഇതിൽ നിങ്ങൾ ഒറ്റയ്ക്കല്ല. ഇപ്പോൾ വിശ്വാസമുള്ള ഒരാളുടെ അടുത്തേക്ക് പോകൂ, അല്ലെങ്കിൽ വിളിക്കൂ. അപകടത്തിലാണെങ്കിൽ എമർജൻസി കാർഡ് ഉപയോഗിക്കൂ.',
      time: 'ഇപ്പോൾ {x}.', date: 'ഇന്ന് {x}.', none: 'ഇതിന് എന്റെ AI വേണം, അത് ഇപ്പോൾ ഓഫ് ആണ്. എന്നാലും നിങ്ങളുടെ ദിവസം കാണിക്കാനും കത്ത് വായിക്കാനും സന്ദേശം എഴുതാനും എനിക്ക് കഴിയും!',
      jokes: ['നക്ഷത്രം എന്തിനാ സ്കൂളിൽ പോയത്? കൂടുതൽ തിളങ്ങാൻ!'], ask: ['ഇന്നത്തെ പ്ലാൻ എന്താണ്?', 'ഒരു തമാശ പറയൂ'] },
  },
  /* whole sentences only, after tidy(): small letters, no marks, no "hey Himma" in front, no "please" at the end */
  KNOW: [
    ['care', /^(?:i (?:want|wish) to (?:die|be dead|kill myself|end my life|end it all|hurt myself)|i (?:do not|don t|dont) want to (?:live|be alive)(?: anymore| any more)?|i (?:am|m) going to (?:kill|hurt) myself|(?:أريد|اريد|ابي|أبي|بدي) (?:أن )?(?:أموت|اموت|أقتل نفسي|اقتل نفسي)|(?:لا أريد|لا اريد|ما ابي) (?:أن )?(?:أعيش|اعيش)|میں مرنا چاہت[ایے] ہوں|मैं मरना चाहत[ाेी] हूँ|gusto ko nang? mamatay|ayoko nang? mabuhay|എനിക്ക് മരിക്കണം)$/u],
    ['sad', /^(?:i (?:am|m|feel|am feeling|m feeling) (?:so |very |really |a bit |a little )?(?:sad|lonely|down|upset|scared|afraid|worried|stressed|anxious|angry|bad|not (?:good|ok|okay|happy))(?: today| now)?|(?:أنا|انا) (?:حزين|حزينة|زعلان|زعلانة|خائف|خائفة|وحيد|وحيدة|متضايق|متضايقة)|میں (?:اداس|پریشان) ہوں|मैं (?:दुखी|उदास|परेशान) हूँ|malungkot ako|എനിക്ക് (?:സങ്കടം|വിഷമം)(?: ആണ്| ഉണ്ട്)?)$/u],
    ['morning', /^(?:(?:a very )?good morning|gd morning|morning|صباح (?:الخير|النور)|صبح بخیر|گڈ مارننگ|सुप्रभात|गुड मॉर्निंग|magandang umaga(?: po)?|സുപ്രഭാതം|ഗുഡ് മോണിങ്|ഗുഡ് മോണിംഗ്)(?: (?:HOW))?$/u],
    ['noon', /^(?:good (?:afternoon|day)|magandang (?:hapon|araw|tanghali)(?: po)?)(?: (?:HOW))?$/u],
    ['evening', /^(?:good evening|مساء (?:الخير|النور)|شام بخیر|शुभ संध्या|magandang gabi(?: po)?|ശുഭ സായാഹ്നം)(?: (?:HOW))?$/u],
    ['night', /^(?:good ?night|night night|sweet dreams|(?:i am|i m|im) going to (?:sleep|bed)|تصبح(?:ين)? على خير|شب بخیر|शुभ रात्रि|गुड नाइट|matutulog na ako|ശുഭരാത്രി|ഗുഡ് നൈറ്റ്)$/u],
    ['how', /^(?:(?:HI) )?(?:HOW)$/u],
    ['hi', /^(?:HI)$/u],
    ['thanks', /^(?:(?:ok|okay|no|yes|great) )?(?:thank (?:you|u)(?: (?:so|very) much| a lot)?|thanks(?: a lot| so much)?|many thanks|thx|شكرا(?: جزيلا| لك| كثيرا)?|مشكور(?:ة)?|شکریہ|(?:बहुत )?(?:धन्यवाद|शुक्रिया)|(?:maraming )?salamat(?: po)?|(?:വളരെ )?നന്ദി)$/u],
    ['bye', /^(?:(?:good ?)?bye(?: bye)?(?: for now)?|see (?:you|ya)(?: later| soon| tomorrow)?|take care|مع السلامة|إلى اللقاء|الى اللقاء|وداعا|باي|اللہ حافظ|خدا حافظ|अलविदा|फिर मिलेंगे|बाय|paalam(?: na)?|babay|ബൈ|പിന്നെ കാണാം)$/u],
    ['who', /^(?:who are (?:you|u)|(?:what is|what s|whats) your name|what are you|(?:tell me about|introduce) yourself|من (?:أنت|انت)|من تكون(?:ين)?|ما اسمك|شو اسمك|آپ کون ہیں|آپ کا نام کیا ہے|आप कौन हैं|आपका नाम क्या है|तुम कौन हो|sino ka|ano(?:ng| ang) pangalan mo|നീ ആരാണ്|നിങ്ങൾ ആരാണ്|നിന്റെ പേരെന്താണ്)$/u],
    ['real', /^(?:are (?:you|u) (?:a |an )?(?:real|human|robot|ai|bot|person|alive|real person|machine)|(?:هل )?(?:أنت|انت) (?:إنسان|انسان|روبوت|حقيقية?|ذكاء اصطناعي)|کیا آپ (?:انسان|روبوٹ) ہیں|क्या आप (?:इंसान|रोबोट) हैं|tao ka ba|robot ka ba)$/u],
    ['age', /^(?:how old are (?:you|u)|(?:when is|when s|whens) your birthday|when were you born|كم عمرك|آپ کی عمر کیا ہے|आपकी उम्र क्या है|ilang taon ka na)$/u],
    ['maker', /^(?:who (?:made|created|built|make) (?:you|u)|من (?:صنعك|صممك)|آپ کو کس نے بنایا|आपको किसने बनाया|sino(?:ng)? gumawa sa iyo|നിന്നെ ആരാണ് ഉണ്ടാക്കിയത്)$/u],
    ['can', /^(?:what (?:can|do) you do(?: for me)?|how can you help(?: me)?|what are you able to do|ماذا (?:يمكنك|تستطيعين) (?:أن )?(?:تفعلي|تفعل|فعله)|كيف (?:يمكنك )?(?:تساعدينني|مساعدتي)|آپ کیا کر سکتی ہیں|आप क्या कर सकती हैं|ano(?:ng| ang) kaya mong gawin|നിനക്ക് എന്ത് ചെയ്യാൻ കഴിയും)$/u],
    ['joke', /^(?:(?:tell|say) (?:me )?(?:a|another|one more) (?:funny )?joke|(?:a |another )?joke|make me laugh|(?:احك|احكي|قل|قولي)(?: لي)? نكتة|نكتة|ایک لطیفہ سنائیں|لطیفہ|(?:एक )?चुटकुला(?: सुनाओ| सुनाइए)?|magpatawa ka|(?:magkwento ng )?joke(?: naman)?|(?:ഒരു )?തമാശ(?: പറയൂ| പറയാമോ)?)$/u],
    ['love', /^(?:i (?:really )?(?:love|like) (?:you|u)(?: so much)?|(?:you are|you re|youre|ur) (?:so |very |really )?(?:great|nice|the best|amazing|awesome|cute|beautiful|smart|sweet|kind|funny|good|helpful|wonderful|lovely)|good (?:job|girl)|well done|أحبك|احبك|(?:أنت|انت) (?:رائعة|جميلة|لطيفة|ممتازة)|أحسنت|احسنت|آپ بہت اچھی ہیں|आप बहुत अच्छी हैं|mahal kita|ang (?:galing|bait|cute|ganda) mo)$/u],
    ['good', /^(?:(?:(?:i am|i m|im|i feel) )?(?:so |very |really )?(?:good|fine|great|happy|okay|ok|well|excited)(?: today| too| thanks| thank you)?|(?:أنا|انا) (?:بخير|سعيد|سعيدة|تمام)(?: الحمد لله)?|الحمد لله|میں (?:ٹھیک|خوش) ہوں|मैं (?:ठीक|खुश) हूँ|(?:mabuti|okay|masaya) (?:naman )?ako|എനിക്ക് സുഖമാണ്)$/u],
    ['bored', /^(?:(?:i am|i m|im) (?:so |very |really )?bored|(?:أنا |انا )?(?:أشعر بالملل|زهقان|زهقانة|طفشان)|میں بور ہو رہ[اےی] ہوں|मैं बोर हो रह[ाेी] हूँ|(?:naiinip|bored) (?:na )?ako)$/u],
    ['here', /^(?:(?:can|do) you hear me|are you (?:there|listening|here|ok|okay|awake)|هل تسمعينني|هل تسمعني|(?:أنت|انت) هنا|کیا آپ سن رہی ہیں|क्या आप सुन रही हैं|naririnig mo ba ako|നീ അവിടെയുണ്ടോ)$/u],
    ['sorry', /^(?:(?:i am |i m |im )?(?:so )?sorry|my (?:bad|mistake)|آسف|آسفة|معاف کریں|माफ़? ?करना|pasensya(?: na)?|ക്ഷമിക്കണം)$/u],
    ['sing', /^(?:(?:can you )?sing(?: me)?(?: a)?(?: song)?(?: for me)?|غني(?: لي)?|گانا گائیں|गाना गाओ|kumanta ka)$/u],
    ['party', /^(?:happy (?:new year|eid|holidays?|national day)|eid mubarak|ramadan (?:kareem|mubarak)|merry christmas|عيد مبارك|عيد سعيد|رمضان (?:كريم|مبارك)|كل عام و?(?:أنتم|انتم|أنت|انت) بخير|عید مبارک|ईद मुबारक|नया साल मुबारक|maligayang pasko|manigong bagong taon|പുതുവത്സരാശംസകൾ)$/u],
    ['time', /^(?:what(?: is|s| s)? the time|what time is it(?: now)?|(?:tell me )?the time|كم الساعة(?: الآن)?|کیا وقت ہوا ہے|कितने बजे हैं|समय क्या है|anong oras na(?: ba)?|സമയം എത്രയായി)$/u],
    ['date', /^(?:what(?: is|s| s)? (?:the date|today s date|todays date|the day)(?: today)?|what (?:day|date) is (?:it|today)(?: today)?|(?:ما|شو) (?:هو )?(?:تاريخ اليوم|اليوم)|آج کیا تاریخ ہے|आज कौन सा दिन है|आज क्या तारीख है|anong araw(?: na)?(?: ba)? ngayon|ഇന്ന് എന്താ ദിവസം)$/u],
  ].map(([k, r]) => [k, new RegExp(r.source.replace(/HOW/g, HOW).replace(/HI/g, '(?:hi|hey|hello|hiya|yo|marhaba|salam|مرحبا|اهلا|أهلا|هلا|هاي|السلام عليكم|سلام|ہیلو|नमस्ते|हैलो|नमस्कार|ഹായ്|ഹലോ|നമസ്കാരം|kumusta)(?: there)?'), 'u')]),
  tidy(text) { return String(text || '').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670]/gu, '').replace(/['’`.,?!،؟।…:;۔"“”~*_()\-\p{Extended_Pictographic}\ufe0f\s]+/gu, ' ').trim(); },
  /** which small talk this whole sentence is, or '' */
  key(text) {
    if (!text || String(text).length > 96) return ''; let s = this.tidy(text).replace(/ (?:him+ah?|همة|یا همة|ہمہ|हिम्मा|ഹിമ്മ|please|pls|dear|my friend|po)$/u, '').trim(); const find = x => (this.KNOW.find(([, r]) => r.test(x)) || [''])[0];
    s = s.replace(/^(?:him+ah?|يا همة|همة|ہمہ|हिम्मा|ഹിമ്മ) /u, ''); let k = find(s); if (k) return k;
    const cut = s.replace(/^(?:(?:hey|hi|hello|ok|okay|oh|well|please|so)(?: there)?(?: him+ah?)? |(?:مرحبا|اهلا|أهلا|هلا|سلام|नमस्ते|ഹായ്)(?: يا همة| همة| ہمہ| हिम्मा| ഹിമ്മ)? )+/u, ''); k = cut === s ? '' : find(cut); return k === 'hi' ? '' : k;
  },
  now: 0,
  say(k) {
    const S = this.SAY[L()] || this.SAY.en; if (k === 'joke') { const j = S.jokes; return j[this.now++ % j.length]; }
    if (k === 'time') return S.time.replace('{x}', fmtTime(new Date().toTimeString().slice(0, 5))); if (k === 'date') return S.date.replace('{x}', fmtDate(todayKey(), { abs: true, year: true }));
    return S[k] || '';
  },
  HELLO: { hi: 1, how: 1, morning: 1, noon: 1, evening: 1 },
  /** a hello on the first page: her happy line, then "What shall we do today?" */
  hello(text) { const k = this.key(text); return this.HELLO[k] ? k : ''; },
  lines(k, how) { return [this.say(k), ...(how && k !== 'how' ? [this.say('how')] : []), this.say('what')]; },
  hasHow(text) { return HOWS.test(this.tidy(text).replace(/ (?:him+ah?|همة|please)$/u, '')); },
  answer(text) {
    const k = this.key(text); if (!k) return null; const S = this.SAY[L()] || this.SAY.en; const m = { role: 'bot', small: true, text: this.say(k) };
    if (this.HELLO[k]) { m.text = this.lines(k, this.hasHow(text)).join(' '); m.choices = S.ask.slice(); }
    if (k === 'can' || k === 'bored' || k === 'who') m.choices = S.ask.slice();
    if (k === 'sad') m.choices = [t('mgSugg')];
    if (k === 'care') m.go = 'open-ecard';
    return m;
  },
}; })();
Object.keys(Small.SAY).forEach(l => { STR[l].rUnknown = Small.SAY[l].none; });
