/* Himmapod — languages for carers: Urdu, Hindi, Tagalog and Malayalam.
   Many nannies, drivers and family carers in the UAE read one of these more easily than English or Arabic.
   What changes: the main screens (Today, reminders, briefing, emergency card, "I'm lost", the AI consent text),
   the AI agent's answers and letter explanations, the voice and the microphone language.
   What stays in English: long settings text, the step-by-step guides and the Talk board (English / Arabic).
   These translations were written with AI help. A native speaker should check them before a public launch. */
const CARER_LANGS = { ur: 'اردو', hi: 'हिन्दी', tl: 'Tagalog', ml: 'മലയാളം' };
Object.assign(STR.en, { moreLangs: 'For carers', moreLangsNote: 'Main screens and the AI answers use this language. Other text stays in English.' });
Object.assign(STR.ar, { moreLangs: 'لمقدمي الرعاية', moreLangsNote: 'الشاشات الرئيسية وإجابات الذكاء الاصطناعي بهذه اللغة. بقية النصوص تبقى بالإنجليزية.' });

STR.tl = {
  hiName: 'Kumusta, {name},', hiThere: 'Kumusta,', dayOf: 'Araw ni {name}', yourDay: 'Ang araw mo',
  tTalk: 'Kausapin si Himmapod', tTalkS: 'Pindutin at magsalita', tReadS: 'Larawan o PDF', tPark: 'Maghanap ng paradahan', tParkS: 'PoD parking', tSos: 'Emergency', tSosS: 'Card at 998',
  tBoard: 'Talk board', tBoardS: 'Pindutin para magsalita', tPics: 'Araw ko sa mga larawan', tPicsS: 'Una, tapos', qRead: 'Basahin ang sulat', qRemind: 'Magdagdag ng paalala',
  ringTitle: 'Ngayong araw', doneOf: '{a} sa {b} ang tapos', doneWord: 'tapos', weekTitle: 'Huling 7 araw', wPlanned: 'Nakaplano', wDone: 'Tapos', wMissed: 'Nalampasan',
  planTitleToday: 'Plano ngayong araw', allDoneToday: 'Tapos na lahat para sa araw na ito. Magaling!', doneToast: 'Minarkahang tapos', skippedToast: 'Nilaktawan',
  tabToday: 'Ngayon', tabAsk: 'Magtanong', tabBenefits: 'Benepisyo', tabPlaces: 'Mga lugar', tabFamily: 'Pamilya', readScreen: 'Basahin nang malakas ang screen', stop: 'Ihinto', listen: 'Pakinggan',
  goodMorning: 'Magandang umaga', goodAfternoon: 'Magandang hapon', goodEvening: 'Magandang gabi', next: 'Susunod', nothingNext: 'Wala nang iba ngayong araw', nothingNextSub: 'Magpahinga, o magplano ng masaya.',
  inTime: 'sa loob ng {t}', now: 'Ngayon na', tomorrow: 'Bukas', yesterday: 'Kahapon', today: 'Ngayon', emptyDay: 'Walang nakaplano', emptyDaySub: 'Idagdag ang therapy, gamot at mga appointment.',
  markDone: 'Tapos', undo: 'Ibalik', skip: 'Laktawan', reschedule: 'Ilipat', takeNow: 'Nainom na', missed: 'Nalampasan', done: 'Tapos', skipped: 'Nilaktawan', moved: 'Inilipat',
  missedMed: 'Hindi pa minarkahang nainom ang {title} ({time}).', missedMedHelp: 'Kung may nalampasang dose, sundin ang payo ng doktor o pharmacist. Huwag doblehin ang susunod na dose maliban kung sinabi nila.', missedOther: 'Nalampasan ang {title} ({time}).',
  renewSoon: 'Mag-e-expire ang {title} sa {date} ({n} araw).', renewPast: 'Nag-expire ang {title} noong {date}.',
  kind_medicine: 'Gamot', kind_therapy: 'Therapy', kind_appointment: 'Appointment', kind_renewal: 'Renewal', kind_other: 'Iba pa',
  save: 'I-save', cancel: 'Kanselahin', delete: 'Burahin', add: 'Idagdag', close: 'Isara', edit: 'I-edit', back: 'Bumalik', continue: 'Magpatuloy', confirm: 'Kumpirmahin', saved: 'Na-save', yes: 'Oo', no: 'Hindi', unknown: 'Hindi sigurado',
  askHello: 'Kumusta, ako si Himmapod. Sabihin mo sa sarili mong salita ang kailangan mo. Kaya kong magplano ng lakad na may PoD parking, ilipat ang nalampasang session, maglagay ng paalala, subaybayan ang mga benepisyo at gumawa ng mensahe para sa iyo.',
  askPlaceholder: 'Mag-type o magsalita…', send: 'Ipadala', speakHero: 'Pindutin ang mikropono at sabihin ang kailangan mo.', speakHint: 'O mag-type sa ibaba.', thinking: 'Inaasikaso na ni Himmapod…', agentOn: 'Naka-on ang AI agent', agentOff: 'Basic mode', clearChat: 'Burahin ang chat', tapAnswer: 'Pindutin ang sagot',
  aiConsentT: 'Bago tumulong ang AI agent', aiConsentL: 'Para makasagot, nagpapadala si Himmapod ng ilang detalye sa AI service (Claude, ng Anthropic) sa pamamagitan ng sariling server ng app na ito.',
  aiSent: 'Ipinapadala: mga unang pangalan, edad, pangangailangan, emirate, pamagat at oras ng mga paalala, mga benepisyo, mga naka-save na lugar, at ang mga sulat na ipinababasa mo kay Himmapod.',
  aiNotSent: 'Hindi kailanman ipinapadala: mga numero ng telepono, at ang mga medikal na detalye sa emergency card (mga kondisyon, allergy, listahan ng gamot, blood type).',
  aiLimits: 'Hindi doktor si Himmapod. Hindi ito nakakapag-book, nakakapagbayad o nakakapagpasa ng form. Naghahanda, nagpapaalala at gumagawa ito ng draft. Ikaw pa rin ang may kontrol at puwede mong ibalik ang mga binago nito.', agree: 'Sang-ayon ako', notNow: 'Hindi muna',
  eTitle: 'Emergency card', eCall: 'Tumawag sa 998 — Ambulansya', ePolice: 'Tumawag sa 999 — Pulis', eName: 'Pangalan', eNeeds: 'Mga pangangailangan', eCond: 'Mga kondisyon', eAll: 'Mga allergy', eMeds: 'Mga gamot', eBlood: 'Blood type', eContacts: 'Mga contact', eShow: 'Ipakita ang screen na ito sa mga paramedic', eNone: 'Hindi pa nailagay', readAloud: 'Basahin nang malakas',
  lostBtn: 'Naliligaw ako', lostTitle: 'Naliligaw ako', lostCalm: 'Huminahon. Manatili kung nasaan ka. Ipakita ang screen na ito sa isang mapagkakatiwalaang nakatatanda.', lostShow: 'Ipakita ang screen na ito sa isang mapagkakatiwalaang nakatatanda: pulis, security guard o staff ng tindahan.',
  lostSay: 'Sabihin para sa akin', lostFamily: 'Tawagan ang pamilya ko', lostLoc: 'Hinahanap kung nasaan ka…', lostLocOk: 'Nakita ang lokasyon', lostLocFail: 'Hindi ko makita ang lokasyon. Ipapadala ang mensahe nang wala ito.', lostTry: 'Subukan ulit', lostMap: 'Buksan ang mapa',
  lostMsg: 'Naliligaw ako at kailangan ko ng tulong.', lostMsgHere: 'Nandito ako: {url}', lostMsgSent: 'Ipinadala gamit ang Himmapod, {time}.', lostCall: 'Tawagan', lostWa: 'WhatsApp', lostSms: 'Text', lostPolice: 'Tumawag sa 999 (Pulis)', lostOk: 'Okay na ako', lostTap: 'Pindutin ang button, tapos pindutin ang Send.',
  brTitle: 'Briefing ngayong araw', brListen: 'Pakinggan', brOk: 'Sige, salamat', brOpen: 'Briefing', brMissed1: '1 ang nalampasan.', brMissedN: '{n} ang nalampasan.', brHello: '{greet}, {name}.', brHelloNo: '{greet}.', brDate: 'Ngayon ay {date}.',
  brCount1: 'May 1 gawain si {who} ngayong araw.', brCountN: 'May {n} gawain si {who} ngayong araw.', brCount1You: 'May 1 gawain ka ngayong araw.', brCountNYou: 'May {n} gawain ka ngayong araw.', brNone: 'Walang nakaplano ngayong araw.', brAllDone: 'Tapos na ang lahat para sa araw na ito. Magaling!',
  brLeft1: '1 pa ang natitira.', brLeftN: '{n} pa ang natitira.', brAt: '{time}, {title}', brMore: 'at {n} pa', brMissedY: 'Kahapon, nalampasan ang {title}.', brMissedT: 'Kanina, hindi namarkahang tapos ang {title} ({time}).', brMedNote: 'Para sa nalampasang gamot, sundin ang payo ng doktor o pharmacist.',
  brRenew: 'Mag-e-expire ang {title} sa loob ng {n} araw.', brRenewToday: 'Mag-e-expire ang {title} ngayong araw.', brRenewPast: 'Nag-expire na ang {title}.', brTomorrow: 'Bukas: {title}, {time}.', brFix: 'Ayusin', brMove: 'Ilipat', brHow: 'Ipakita kung paano', brVisit: 'Planuhin ang lakad', brEdit: 'Buksan',
  nowTitle: 'Oras na', nowSay: '{name}, oras na para sa {title}.', nowSayNo: 'Oras na para sa {title}.', nowLater: 'Pagkalipas ng 10 minuto', nowAgain: 'Ulitin', nowTaken: 'Nainom na', nowLaterToast: 'Paaalalahanan kita ulit pagkalipas ng 10 minuto.',
  familyTitle: 'Pamilya', settings: 'Mga setting', language: 'Wika', days: ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'],
};

STR.hi = {
  hiName: 'नमस्ते {name},', hiThere: 'नमस्ते,', dayOf: '{name} का दिन', yourDay: 'आपका दिन',
  tTalk: 'Himmapod से बात करें', tTalkS: 'दबाएँ और बोलें', tReadS: 'फ़ोटो या PDF', tPark: 'पार्किंग खोजें', tParkS: 'PoD पार्किंग', tSos: 'आपातकाल', tSosS: 'कार्ड और 998',
  tBoard: 'बोलने का बोर्ड', tBoardS: 'बोलने के लिए दबाएँ', tPics: 'तस्वीरों में मेरा दिन', tPicsS: 'पहले, फिर', qRead: 'पत्र पढ़ें', qRemind: 'रिमाइंडर जोड़ें',
  ringTitle: 'आज', doneOf: '{b} में से {a} पूरे', doneWord: 'पूरे', weekTitle: 'पिछले 7 दिन', wPlanned: 'तय', wDone: 'पूरे', wMissed: 'छूटे',
  planTitleToday: 'आज की योजना', allDoneToday: 'आज का सब काम पूरा। शाबाश!', doneToast: 'पूरा चिह्नित किया', skippedToast: 'छोड़ दिया',
  tabToday: 'आज', tabAsk: 'पूछें', tabBenefits: 'सुविधाएँ', tabPlaces: 'जगहें', tabFamily: 'परिवार', readScreen: 'यह स्क्रीन ज़ोर से पढ़ें', stop: 'रोकें', listen: 'सुनें',
  goodMorning: 'सुप्रभात', goodAfternoon: 'नमस्ते', goodEvening: 'शुभ संध्या', next: 'अगला', nothingNext: 'आज और कुछ नहीं', nothingNextSub: 'आराम करें, या कुछ अच्छा प्लान करें।',
  inTime: '{t} में', now: 'अभी', tomorrow: 'आने वाला कल', yesterday: 'बीता कल', today: 'आज', emptyDay: 'कुछ तय नहीं है', emptyDaySub: 'थेरेपी, दवाएँ और अपॉइंटमेंट जोड़ें।',
  markDone: 'हो गया', undo: 'वापस लें', skip: 'छोड़ें', reschedule: 'समय बदलें', takeNow: 'अभी ली', missed: 'छूटा', done: 'हो गया', skipped: 'छोड़ा', moved: 'बदला गया',
  missedMed: '{time} की {title} ली हुई चिह्नित नहीं है।', missedMedHelp: 'अगर खुराक छूट गई है, तो डॉक्टर या फार्मासिस्ट की सलाह मानें। जब तक वे न कहें, अगली खुराक दोगुनी न करें।', missedOther: '{time} का {title} छूट गया।',
  renewSoon: '{title} की अवधि {date} को समाप्त होगी ({n} दिन)।', renewPast: '{title} की अवधि {date} को समाप्त हो गई।',
  kind_medicine: 'दवा', kind_therapy: 'थेरेपी', kind_appointment: 'अपॉइंटमेंट', kind_renewal: 'नवीनीकरण', kind_other: 'अन्य',
  save: 'सेव करें', cancel: 'रद्द करें', delete: 'हटाएँ', add: 'जोड़ें', close: 'बंद करें', edit: 'बदलें', back: 'वापस', continue: 'आगे बढ़ें', confirm: 'पुष्टि करें', saved: 'सेव हो गया', yes: 'हाँ', no: 'नहीं', unknown: 'पक्का नहीं',
  askHello: 'नमस्ते, मैं Himmapod हूँ। अपने शब्दों में बताइए कि आपको क्या चाहिए। मैं PoD पार्किंग के साथ घूमने की योजना बना सकता हूँ, छूटा हुआ सेशन आगे बढ़ा सकता हूँ, रिमाइंडर लगा सकता हूँ, सुविधाओं पर नज़र रख सकता हूँ और आपके लिए संदेश लिख सकता हूँ।',
  askPlaceholder: 'लिखें या बोलें…', send: 'भेजें', speakHero: 'माइक्रोफ़ोन दबाएँ और बताएँ कि आपको क्या चाहिए।', speakHint: 'या नीचे लिखें।', thinking: 'Himmapod इस पर काम कर रहा है…', agentOn: 'AI एजेंट चालू', agentOff: 'बेसिक मोड', clearChat: 'चैट साफ़ करें', tapAnswer: 'जवाब दबाएँ',
  aiConsentT: 'AI एजेंट की मदद से पहले', aiConsentL: 'जवाब देने के लिए Himmapod कुछ जानकारी इस ऐप के अपने सर्वर के ज़रिए AI सेवा (Claude, Anthropic की) को भेजता है।',
  aiSent: 'भेजा जाता है: पहले नाम, उम्र, ज़रूरतें, अमीरात, रिमाइंडर के नाम और समय, सुविधाएँ, सेव की गई जगहें, और वे पत्र जो आप Himmapod से पढ़वाते हैं।',
  aiNotSent: 'कभी नहीं भेजा जाता: फ़ोन नंबर, और इमरजेंसी कार्ड की मेडिकल जानकारी (बीमारियाँ, एलर्जी, दवाओं की सूची, ब्लड ग्रुप)।',
  aiLimits: 'Himmapod डॉक्टर नहीं है। यह बुकिंग, भुगतान या फ़ॉर्म जमा नहीं कर सकता। यह तैयारी करता है, याद दिलाता है और ड्राफ़्ट लिखता है। नियंत्रण आपके हाथ में रहता है और आप इसके बदलाव वापस ले सकते हैं।', agree: 'मैं सहमत हूँ', notNow: 'अभी नहीं',
  eTitle: 'इमरजेंसी कार्ड', eCall: '998 पर कॉल करें — एम्बुलेंस', ePolice: '999 पर कॉल करें — पुलिस', eName: 'नाम', eNeeds: 'ज़रूरतें', eCond: 'बीमारियाँ', eAll: 'एलर्जी', eMeds: 'दवाएँ', eBlood: 'ब्लड ग्रुप', eContacts: 'संपर्क', eShow: 'यह स्क्रीन पैरामेडिक्स को दिखाएँ', eNone: 'नहीं जोड़ा गया', readAloud: 'ज़ोर से पढ़ें',
  lostBtn: 'मैं खो गया हूँ', lostTitle: 'मैं खो गया हूँ', lostCalm: 'शांत रहें। जहाँ हैं वहीं रुकें। यह स्क्रीन किसी भरोसेमंद बड़े को दिखाएँ।', lostShow: 'यह स्क्रीन किसी भरोसेमंद बड़े को दिखाएँ: पुलिस, सिक्योरिटी गार्ड या दुकान का स्टाफ़।',
  lostSay: 'मेरी ओर से बोलें', lostFamily: 'मेरे परिवार को कॉल करें', lostLoc: 'आपकी जगह खोजी जा रही है…', lostLocOk: 'लोकेशन मिल गई', lostLocFail: 'लोकेशन नहीं मिल सकी। संदेश इसके बिना जाएगा।', lostTry: 'फिर कोशिश करें', lostMap: 'नक्शा खोलें',
  lostMsg: 'मैं खो गया हूँ और मुझे मदद चाहिए।', lostMsgHere: 'मैं यहाँ हूँ: {url}', lostMsgSent: 'Himmapod से भेजा गया, {time}।', lostCall: 'कॉल', lostWa: 'WhatsApp', lostSms: 'मैसेज', lostPolice: '999 पर कॉल करें (पुलिस)', lostOk: 'अब मैं ठीक हूँ', lostTap: 'बटन दबाएँ, फिर Send दबाएँ।',
  brTitle: 'आज की जानकारी', brListen: 'सुनें', brOk: 'ठीक है, धन्यवाद', brOpen: 'जानकारी', brMissed1: '1 छूट गया।', brMissedN: '{n} छूट गए।', brHello: '{greet}, {name}।', brHelloNo: '{greet}।', brDate: 'आज {date} है।',
  brCount1: 'आज {who} का 1 काम है।', brCountN: 'आज {who} के {n} काम हैं।', brCount1You: 'आज आपका 1 काम है।', brCountNYou: 'आज आपके {n} काम हैं।', brNone: 'आज कुछ तय नहीं है।', brAllDone: 'आज का सब काम पूरा हो गया। शाबाश!',
  brLeft1: '1 काम बाकी है।', brLeftN: '{n} काम बाकी हैं।', brAt: '{time}, {title}', brMore: 'और {n}', brMissedY: 'बीते कल {title} छूट गया।', brMissedT: 'आज पहले, {time} का {title} पूरा चिह्नित नहीं हुआ।', brMedNote: 'छूटी हुई दवा के लिए डॉक्टर या फार्मासिस्ट की सलाह मानें।',
  brRenew: '{title} की अवधि {n} दिन में समाप्त होगी।', brRenewToday: '{title} की अवधि आज समाप्त हो रही है।', brRenewPast: '{title} की अवधि समाप्त हो चुकी है।', brTomorrow: 'आने वाले कल: {title}, {time}।', brFix: 'ठीक करें', brMove: 'समय बदलें', brHow: 'तरीका दिखाएँ', brVisit: 'जाने की योजना बनाएँ', brEdit: 'खोलें',
  nowTitle: 'समय हो गया', nowSay: '{name}, {title} का समय हो गया है।', nowSayNo: '{title} का समय हो गया है।', nowLater: '10 मिनट बाद', nowAgain: 'फिर बोलें', nowTaken: 'ले ली', nowLaterToast: 'मैं 10 मिनट बाद फिर याद दिलाऊँगा।',
  familyTitle: 'परिवार', settings: 'सेटिंग्स', language: 'भाषा', days: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
};

STR.ur = {
  hiName: 'السلام علیکم {name}،', hiThere: 'السلام علیکم،', dayOf: '{name} کا دن', yourDay: 'آپ کا دن',
  tTalk: 'Himmapod سے بات کریں', tTalkS: 'دبائیں اور بولیں', tReadS: 'تصویر یا PDF', tPark: 'پارکنگ تلاش کریں', tParkS: 'PoD پارکنگ', tSos: 'ایمرجنسی', tSosS: 'کارڈ اور 998',
  tBoard: 'بولنے کا بورڈ', tBoardS: 'بولنے کے لیے دبائیں', tPics: 'تصویروں میں میرا دن', tPicsS: 'پہلے، پھر', qRead: 'خط پڑھیں', qRemind: 'یاددہانی شامل کریں',
  ringTitle: 'آج', doneOf: '{b} میں سے {a} مکمل', doneWord: 'مکمل', weekTitle: 'پچھلے 7 دن', wPlanned: 'طے شدہ', wDone: 'مکمل', wMissed: 'رہ گئے',
  planTitleToday: 'آج کا منصوبہ', allDoneToday: 'آج کا سب کام مکمل۔ شاباش!', doneToast: 'مکمل نشان زد', skippedToast: 'چھوڑ دیا',
  tabToday: 'آج', tabAsk: 'پوچھیں', tabBenefits: 'سہولتیں', tabPlaces: 'جگہیں', tabFamily: 'خاندان', readScreen: 'یہ اسکرین بلند آواز میں پڑھیں', stop: 'روکیں', listen: 'سنیں',
  goodMorning: 'صبح بخیر', goodAfternoon: 'السلام علیکم', goodEvening: 'شام بخیر', next: 'اگلا', nothingNext: 'آج مزید کچھ نہیں', nothingNextSub: 'آرام کریں، یا کوئی اچھا منصوبہ بنائیں۔',
  inTime: '{t} میں', now: 'ابھی', tomorrow: 'آنے والا کل', yesterday: 'گزشتہ کل', today: 'آج', emptyDay: 'کچھ طے نہیں', emptyDaySub: 'تھراپی، دوائیں اور اپائنٹمنٹ شامل کریں۔',
  markDone: 'ہو گیا', undo: 'واپس', skip: 'چھوڑیں', reschedule: 'وقت بدلیں', takeNow: 'ابھی لے لی', missed: 'رہ گیا', done: 'ہو گیا', skipped: 'چھوڑا', moved: 'تبدیل',
  missedMed: '{time} کی {title} لی ہوئی نشان زد نہیں ہے۔', missedMedHelp: 'اگر خوراک رہ گئی ہو تو ڈاکٹر یا فارماسسٹ کے مشورے پر عمل کریں۔ جب تک وہ نہ کہیں، اگلی خوراک دگنی نہ کریں۔', missedOther: '{time} کا {title} رہ گیا۔',
  renewSoon: '{title} کی میعاد {date} کو ختم ہوگی ({n} دن)۔', renewPast: '{title} کی میعاد {date} کو ختم ہو گئی۔',
  kind_medicine: 'دوا', kind_therapy: 'تھراپی', kind_appointment: 'اپائنٹمنٹ', kind_renewal: 'تجدید', kind_other: 'دیگر',
  save: 'محفوظ کریں', cancel: 'منسوخ', delete: 'حذف کریں', add: 'شامل کریں', close: 'بند کریں', edit: 'ترمیم', back: 'واپس', continue: 'جاری رکھیں', confirm: 'تصدیق کریں', saved: 'محفوظ ہو گیا', yes: 'ہاں', no: 'نہیں', unknown: 'یقین نہیں',
  askHello: 'السلام علیکم، میں Himmapod ہوں۔ اپنے الفاظ میں بتائیں کہ آپ کو کیا چاہیے۔ میں PoD پارکنگ کے ساتھ سیر کا منصوبہ بنا سکتا ہوں، رہ جانے والا سیشن آگے کر سکتا ہوں، یاددہانیاں لگا سکتا ہوں، سہولتوں پر نظر رکھ سکتا ہوں اور آپ کے لیے پیغام لکھ سکتا ہوں۔',
  askPlaceholder: 'لکھیں یا بولیں…', send: 'بھیجیں', speakHero: 'مائیکروفون دبائیں اور بتائیں کہ آپ کو کیا چاہیے۔', speakHint: 'یا نیچے لکھیں۔', thinking: 'Himmapod اس پر کام کر رہا ہے…', agentOn: 'AI ایجنٹ آن ہے', agentOff: 'بنیادی موڈ', clearChat: 'چیٹ صاف کریں', tapAnswer: 'جواب دبائیں',
  aiConsentT: 'AI ایجنٹ کی مدد سے پہلے', aiConsentL: 'جواب دینے کے لیے Himmapod کچھ تفصیلات اس ایپ کے اپنے سرور کے ذریعے AI سروس (Claude، از Anthropic) کو بھیجتا ہے۔',
  aiSent: 'بھیجا جاتا ہے: پہلے نام، عمر، ضروریات، امارت، یاددہانیوں کے عنوان اور اوقات، سہولتیں، محفوظ جگہیں، اور وہ خطوط جو آپ Himmapod سے پڑھواتے ہیں۔',
  aiNotSent: 'کبھی نہیں بھیجا جاتا: فون نمبر، اور ایمرجنسی کارڈ کی طبی تفصیلات (بیماریاں، الرجی، دواؤں کی فہرست، بلڈ گروپ)۔',
  aiLimits: 'Himmapod ڈاکٹر نہیں ہے۔ یہ بکنگ، ادائیگی یا فارم جمع نہیں کر سکتا۔ یہ تیاری کرتا ہے، یاد دلاتا ہے اور مسودہ لکھتا ہے۔ اختیار آپ کے پاس رہتا ہے اور آپ اس کی تبدیلیاں واپس کر سکتے ہیں۔', agree: 'میں متفق ہوں', notNow: 'ابھی نہیں',
  eTitle: 'ایمرجنسی کارڈ', eCall: '998 پر کال کریں — ایمبولینس', ePolice: '999 پر کال کریں — پولیس', eName: 'نام', eNeeds: 'ضروریات', eCond: 'بیماریاں', eAll: 'الرجی', eMeds: 'دوائیں', eBlood: 'بلڈ گروپ', eContacts: 'رابطے', eShow: 'یہ اسکرین طبی عملے کو دکھائیں', eNone: 'شامل نہیں کیا گیا', readAloud: 'بلند آواز میں پڑھیں',
  lostBtn: 'میں کھو گیا ہوں', lostTitle: 'میں کھو گیا ہوں', lostCalm: 'پرسکون رہیں۔ جہاں ہیں وہیں رکیں۔ یہ اسکرین کسی قابلِ اعتماد بڑے کو دکھائیں۔', lostShow: 'یہ اسکرین کسی قابلِ اعتماد بڑے کو دکھائیں: پولیس، سیکیورٹی گارڈ یا دکان کا عملہ۔',
  lostSay: 'میری طرف سے بولیں', lostFamily: 'میرے خاندان کو کال کریں', lostLoc: 'آپ کی جگہ تلاش کی جا رہی ہے…', lostLocOk: 'لوکیشن مل گئی', lostLocFail: 'لوکیشن نہیں مل سکی۔ پیغام اس کے بغیر جائے گا۔', lostTry: 'دوبارہ کوشش کریں', lostMap: 'نقشہ کھولیں',
  lostMsg: 'میں کھو گیا ہوں اور مجھے مدد چاہیے۔', lostMsgHere: 'میں یہاں ہوں: {url}', lostMsgSent: 'Himmapod سے بھیجا گیا، {time}۔', lostCall: 'کال', lostWa: 'واٹس ایپ', lostSms: 'پیغام', lostPolice: '999 پر کال کریں (پولیس)', lostOk: 'اب میں ٹھیک ہوں', lostTap: 'بٹن دبائیں، پھر Send دبائیں۔',
  brTitle: 'آج کا خلاصہ', brListen: 'سنیں', brOk: 'ٹھیک ہے، شکریہ', brOpen: 'خلاصہ', brMissed1: '1 رہ گیا۔', brMissedN: '{n} رہ گئے۔', brHello: '{greet}، {name}۔', brHelloNo: '{greet}۔', brDate: 'آج {date} ہے۔',
  brCount1: 'آج {who} کا 1 کام ہے۔', brCountN: 'آج {who} کے {n} کام ہیں۔', brCount1You: 'آج آپ کا 1 کام ہے۔', brCountNYou: 'آج آپ کے {n} کام ہیں۔', brNone: 'آج کچھ طے نہیں ہے۔', brAllDone: 'آج کا سب کام مکمل ہو گیا۔ شاباش!',
  brLeft1: '1 کام باقی ہے۔', brLeftN: '{n} کام باقی ہیں۔', brAt: '{time}، {title}', brMore: 'اور {n}', brMissedY: 'گزشتہ کل {title} رہ گیا۔', brMissedT: 'آج پہلے، {time} کا {title} مکمل نشان زد نہیں ہوا۔', brMedNote: 'رہ جانے والی دوا کے لیے ڈاکٹر یا فارماسسٹ کے مشورے پر عمل کریں۔',
  brRenew: '{title} کی میعاد {n} دن میں ختم ہوگی۔', brRenewToday: '{title} کی میعاد آج ختم ہو رہی ہے۔', brRenewPast: '{title} کی میعاد ختم ہو چکی ہے۔', brTomorrow: 'آنے والے کل: {title}، {time}۔', brFix: 'ٹھیک کریں', brMove: 'وقت بدلیں', brHow: 'طریقہ دکھائیں', brVisit: 'جانے کا منصوبہ بنائیں', brEdit: 'کھولیں',
  nowTitle: 'وقت ہو گیا', nowSay: '{name}، {title} کا وقت ہو گیا ہے۔', nowSayNo: '{title} کا وقت ہو گیا ہے۔', nowLater: '10 منٹ بعد', nowAgain: 'دوبارہ بولیں', nowTaken: 'لے لی', nowLaterToast: 'میں 10 منٹ بعد دوبارہ یاد دلاؤں گا۔',
  familyTitle: 'خاندان', settings: 'ترتیبات', language: 'زبان', days: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
};

STR.ml = {
  hiName: 'നമസ്കാരം {name},', hiThere: 'നമസ്കാരം,', dayOf: '{name}-ന്റെ ദിവസം', yourDay: 'നിങ്ങളുടെ ദിവസം',
  tTalk: 'Himmapod-നോട് സംസാരിക്കൂ', tTalkS: 'അമർത്തി സംസാരിക്കൂ', tReadS: 'ഫോട്ടോ അല്ലെങ്കിൽ PDF', tPark: 'പാർക്കിംഗ് കണ്ടെത്തൂ', tParkS: 'PoD പാർക്കിംഗ്', tSos: 'അടിയന്തരം', tSosS: 'കാർഡും 998-ഉം',
  tBoard: 'സംസാര ബോർഡ്', tBoardS: 'സംസാരിക്കാൻ അമർത്തൂ', tPics: 'ചിത്രങ്ങളിൽ എന്റെ ദിവസം', tPicsS: 'ആദ്യം, പിന്നെ', qRead: 'കത്ത് വായിക്കൂ', qRemind: 'ഓർമ്മപ്പെടുത്തൽ ചേർക്കൂ',
  ringTitle: 'ഇന്ന്', doneOf: '{b}-ൽ {a} കഴിഞ്ഞു', doneWord: 'കഴിഞ്ഞു', weekTitle: 'കഴിഞ്ഞ 7 ദിവസം', wPlanned: 'നിശ്ചയിച്ചത്', wDone: 'കഴിഞ്ഞത്', wMissed: 'വിട്ടുപോയത്',
  planTitleToday: 'ഇന്നത്തെ പ്ലാൻ', allDoneToday: 'ഇന്നത്തെ എല്ലാം കഴിഞ്ഞു. നന്നായി!', doneToast: 'കഴിഞ്ഞതായി അടയാളപ്പെടുത്തി', skippedToast: 'ഒഴിവാക്കി',
  tabToday: 'ഇന്ന്', tabAsk: 'ചോദിക്കൂ', tabBenefits: 'ആനുകൂല്യങ്ങൾ', tabPlaces: 'സ്ഥലങ്ങൾ', tabFamily: 'കുടുംബം', readScreen: 'ഈ സ്ക്രീൻ ഉറക്കെ വായിക്കൂ', stop: 'നിർത്തൂ', listen: 'കേൾക്കൂ',
  goodMorning: 'സുപ്രഭാതം', goodAfternoon: 'നമസ്കാരം', goodEvening: 'ശുഭ സായാഹ്നം', next: 'അടുത്തത്', nothingNext: 'ഇന്ന് ഇനി ഒന്നുമില്ല', nothingNextSub: 'വിശ്രമിക്കൂ, അല്ലെങ്കിൽ നല്ലൊരു കാര്യം പ്ലാൻ ചെയ്യൂ.',
  inTime: '{t}-നുള്ളിൽ', now: 'ഇപ്പോൾ', tomorrow: 'നാളെ', yesterday: 'ഇന്നലെ', today: 'ഇന്ന്', emptyDay: 'ഒന്നും നിശ്ചയിച്ചിട്ടില്ല', emptyDaySub: 'തെറാപ്പി, മരുന്നുകൾ, അപ്പോയിന്റ്മെന്റുകൾ ചേർക്കൂ.',
  markDone: 'കഴിഞ്ഞു', undo: 'പഴയപടിയാക്കൂ', skip: 'ഒഴിവാക്കൂ', reschedule: 'സമയം മാറ്റൂ', takeNow: 'ഇപ്പോൾ കഴിച്ചു', missed: 'വിട്ടുപോയി', done: 'കഴിഞ്ഞു', skipped: 'ഒഴിവാക്കി', moved: 'മാറ്റി',
  missedMed: '{time}-ലെ {title} കഴിച്ചതായി അടയാളപ്പെടുത്തിയിട്ടില്ല.', missedMedHelp: 'ഒരു ഡോസ് വിട്ടുപോയെങ്കിൽ ഡോക്ടറുടെയോ ഫാർമസിസ്റ്റിന്റെയോ നിർദേശം പാലിക്കൂ. അവർ പറയാതെ അടുത്ത ഡോസ് ഇരട്ടിയാക്കരുത്.', missedOther: '{time}-ലെ {title} വിട്ടുപോയി.',
  renewSoon: '{title} {date}-ന് കാലഹരണപ്പെടും ({n} ദിവസം).', renewPast: '{title} {date}-ന് കാലഹരണപ്പെട്ടു.',
  kind_medicine: 'മരുന്ന്', kind_therapy: 'തെറാപ്പി', kind_appointment: 'അപ്പോയിന്റ്മെന്റ്', kind_renewal: 'പുതുക്കൽ', kind_other: 'മറ്റുള്ളവ',
  save: 'സേവ് ചെയ്യൂ', cancel: 'റദ്ദാക്കൂ', delete: 'നീക്കം ചെയ്യൂ', add: 'ചേർക്കൂ', close: 'അടയ്ക്കൂ', edit: 'തിരുത്തൂ', back: 'പിന്നോട്ട്', continue: 'തുടരൂ', confirm: 'സ്ഥിരീകരിക്കൂ', saved: 'സേവ് ചെയ്തു', yes: 'അതെ', no: 'ഇല്ല', unknown: 'ഉറപ്പില്ല',
  askHello: 'നമസ്കാരം, ഞാൻ Himmapod ആണ്. നിങ്ങൾക്ക് വേണ്ടത് സ്വന്തം വാക്കുകളിൽ പറയൂ. PoD പാർക്കിംഗ് ഉള്ള യാത്ര പ്ലാൻ ചെയ്യാനും, വിട്ടുപോയ സെഷൻ മാറ്റിവയ്ക്കാനും, ഓർമ്മപ്പെടുത്തലുകൾ വയ്ക്കാനും, ആനുകൂല്യങ്ങൾ ശ്രദ്ധിക്കാനും, നിങ്ങൾക്കായി സന്ദേശങ്ങൾ തയ്യാറാക്കാനും എനിക്ക് കഴിയും.',
  askPlaceholder: 'ടൈപ്പ് ചെയ്യൂ അല്ലെങ്കിൽ സംസാരിക്കൂ…', send: 'അയയ്ക്കൂ', speakHero: 'മൈക്രോഫോൺ അമർത്തി നിങ്ങൾക്ക് വേണ്ടത് പറയൂ.', speakHint: 'അല്ലെങ്കിൽ താഴെ ടൈപ്പ് ചെയ്യൂ.', thinking: 'Himmapod അത് ചെയ്യുകയാണ്…', agentOn: 'AI ഏജന്റ് ഓണാണ്', agentOff: 'ബേസിക് മോഡ്', clearChat: 'ചാറ്റ് മായ്ക്കൂ', tapAnswer: 'ഉത്തരം അമർത്തൂ',
  aiConsentT: 'AI ഏജന്റ് സഹായിക്കുന്നതിന് മുമ്പ്', aiConsentL: 'മറുപടി നൽകാൻ Himmapod ചില വിവരങ്ങൾ ഈ ആപ്പിന്റെ സ്വന്തം സെർവർ വഴി AI സേവനത്തിലേക്ക് (Anthropic-ന്റെ Claude) അയയ്ക്കുന്നു.',
  aiSent: 'അയയ്ക്കുന്നത്: ആദ്യ പേരുകൾ, പ്രായം, ആവശ്യങ്ങൾ, എമിറേറ്റ്, ഓർമ്മപ്പെടുത്തലുകളുടെ പേരും സമയവും, ആനുകൂല്യങ്ങൾ, സേവ് ചെയ്ത സ്ഥലങ്ങൾ, Himmapod-നോട് വായിക്കാൻ ആവശ്യപ്പെടുന്ന കത്തുകൾ.',
  aiNotSent: 'ഒരിക്കലും അയയ്ക്കാത്തത്: ഫോൺ നമ്പറുകൾ, എമർജൻസി കാർഡിലെ മെഡിക്കൽ വിവരങ്ങൾ (രോഗാവസ്ഥകൾ, അലർജികൾ, മരുന്നുകളുടെ പട്ടിക, രക്തഗ്രൂപ്പ്).',
  aiLimits: 'Himmapod ഒരു ഡോക്ടറല്ല. ബുക്ക് ചെയ്യാനോ പണമടയ്ക്കാനോ ഫോമുകൾ സമർപ്പിക്കാനോ ഇതിന് കഴിയില്ല. ഇത് തയ്യാറാക്കുകയും ഓർമ്മിപ്പിക്കുകയും ഡ്രാഫ്റ്റ് എഴുതുകയും ചെയ്യുന്നു. നിയന്ത്രണം നിങ്ങളുടെ കൈയിലാണ്; അതിന്റെ മാറ്റങ്ങൾ നിങ്ങൾക്ക് പഴയപടിയാക്കാം.', agree: 'ഞാൻ സമ്മതിക്കുന്നു', notNow: 'ഇപ്പോൾ വേണ്ട',
  eTitle: 'എമർജൻസി കാർഡ്', eCall: '998-ൽ വിളിക്കൂ — ആംബുലൻസ്', ePolice: '999-ൽ വിളിക്കൂ — പോലീസ്', eName: 'പേര്', eNeeds: 'ആവശ്യങ്ങൾ', eCond: 'രോഗാവസ്ഥകൾ', eAll: 'അലർജികൾ', eMeds: 'മരുന്നുകൾ', eBlood: 'രക്തഗ്രൂപ്പ്', eContacts: 'ബന്ധപ്പെടേണ്ടവർ', eShow: 'ഈ സ്ക്രീൻ പാരാമെഡിക്കുകളെ കാണിക്കൂ', eNone: 'ചേർത്തിട്ടില്ല', readAloud: 'ഉറക്കെ വായിക്കൂ',
  lostBtn: 'എനിക്ക് വഴി തെറ്റി', lostTitle: 'എനിക്ക് വഴി തെറ്റി', lostCalm: 'ശാന്തമായിരിക്കൂ. നിൽക്കുന്നിടത്തുതന്നെ നിൽക്കൂ. വിശ്വസിക്കാവുന്ന ഒരു മുതിർന്നയാളെ ഈ സ്ക്രീൻ കാണിക്കൂ.', lostShow: 'വിശ്വസിക്കാവുന്ന ഒരു മുതിർന്നയാളെ ഈ സ്ക്രീൻ കാണിക്കൂ: പോലീസ്, സെക്യൂരിറ്റി ഗാർഡ് അല്ലെങ്കിൽ കടയിലെ ജീവനക്കാർ.',
  lostSay: 'എനിക്കുവേണ്ടി പറയൂ', lostFamily: 'എന്റെ കുടുംബത്തെ വിളിക്കൂ', lostLoc: 'നിങ്ങൾ എവിടെയാണെന്ന് കണ്ടെത്തുന്നു…', lostLocOk: 'ലൊക്കേഷൻ കിട്ടി', lostLocFail: 'ലൊക്കേഷൻ കണ്ടെത്താനായില്ല. അതില്ലാതെ സന്ദേശം പോകും.', lostTry: 'വീണ്ടും ശ്രമിക്കൂ', lostMap: 'മാപ്പ് തുറക്കൂ',
  lostMsg: 'എനിക്ക് വഴി തെറ്റി, എനിക്ക് സഹായം വേണം.', lostMsgHere: 'ഞാൻ ഇവിടെയാണ്: {url}', lostMsgSent: 'Himmapod വഴി അയച്ചത്, {time}.', lostCall: 'വിളിക്കൂ', lostWa: 'WhatsApp', lostSms: 'സന്ദേശം', lostPolice: '999-ൽ വിളിക്കൂ (പോലീസ്)', lostOk: 'എനിക്ക് ഇപ്പോൾ കുഴപ്പമില്ല', lostTap: 'ബട്ടൺ അമർത്തൂ, പിന്നെ Send അമർത്തൂ.',
  brTitle: 'ഇന്നത്തെ വിവരം', brListen: 'കേൾക്കൂ', brOk: 'ശരി, നന്ദി', brOpen: 'വിവരം', brMissed1: '1 എണ്ണം വിട്ടുപോയി.', brMissedN: '{n} എണ്ണം വിട്ടുപോയി.', brHello: '{greet}, {name}.', brHelloNo: '{greet}.', brDate: 'ഇന്ന് {date}.',
  brCount1: 'ഇന്ന് {who}-ന് 1 കാര്യമുണ്ട്.', brCountN: 'ഇന്ന് {who}-ന് {n} കാര്യങ്ങളുണ്ട്.', brCount1You: 'ഇന്ന് നിങ്ങൾക്ക് 1 കാര്യമുണ്ട്.', brCountNYou: 'ഇന്ന് നിങ്ങൾക്ക് {n} കാര്യങ്ങളുണ്ട്.', brNone: 'ഇന്ന് ഒന്നും നിശ്ചയിച്ചിട്ടില്ല.', brAllDone: 'ഇന്നത്തെ എല്ലാം കഴിഞ്ഞു. നന്നായി!',
  brLeft1: '1 കാര്യം ബാക്കിയുണ്ട്.', brLeftN: '{n} കാര്യങ്ങൾ ബാക്കിയുണ്ട്.', brAt: '{time}, {title}', brMore: 'കൂടാതെ {n} എണ്ണം', brMissedY: 'ഇന്നലെ {title} വിട്ടുപോയി.', brMissedT: 'ഇന്ന് നേരത്തെ, {time}-ലെ {title} കഴിഞ്ഞതായി അടയാളപ്പെടുത്തിയിട്ടില്ല.', brMedNote: 'വിട്ടുപോയ മരുന്നിന് ഡോക്ടറുടെയോ ഫാർമസിസ്റ്റിന്റെയോ നിർദേശം പാലിക്കൂ.',
  brRenew: '{title} {n} ദിവസത്തിനുള്ളിൽ കാലഹരണപ്പെടും.', brRenewToday: '{title} ഇന്ന് കാലഹരണപ്പെടും.', brRenewPast: '{title} കാലഹരണപ്പെട്ടു.', brTomorrow: 'നാളെ: {title}, {time}.', brFix: 'ശരിയാക്കൂ', brMove: 'സമയം മാറ്റൂ', brHow: 'എങ്ങനെയെന്ന് കാണിക്കൂ', brVisit: 'യാത്ര പ്ലാൻ ചെയ്യൂ', brEdit: 'തുറക്കൂ',
  nowTitle: 'സമയമായി', nowSay: '{name}, {title}-നുള്ള സമയമായി.', nowSayNo: '{title}-നുള്ള സമയമായി.', nowLater: '10 മിനിറ്റ് കഴിഞ്ഞ്', nowAgain: 'വീണ്ടും പറയൂ', nowTaken: 'കഴിച്ചു', nowLaterToast: '10 മിനിറ്റ് കഴിഞ്ഞ് ഞാൻ വീണ്ടും ഓർമ്മിപ്പിക്കാം.',
  familyTitle: 'കുടുംബം', settings: 'ക്രമീകരണങ്ങൾ', language: 'ഭാഷ', days: ['ഞായർ', 'തിങ്കൾ', 'ചൊവ്വ', 'ബുധൻ', 'വ്യാഴം', 'വെള്ളി', 'ശനി'],
};

/* ---------- choosing the language: Family → Settings, and the welcome screen ---------- */
const langMoreHTML = () => { const cur = L(); return `<div class="langmore"><span class="lbl">${h(t('moreLangs'))}</span><div class="chips">${Object.entries(CARER_LANGS).map(([k, name]) => `<button class="chip ${cur === k ? 'on' : ''}" data-act="set-lang" data-v="${k}" lang="${k}" aria-pressed="${cur === k}">${h(name)}</button>`).join('')}</div>${CARER_LANGS[cur] ? `<p class="small" style="margin-top:8px">${h(STR.en.moreLangsNote)}</p>` : ''}</div>`; };
const _renderFamilyLang = UI.renderFamily;
UI.renderFamily = function () { _renderFamilyLang.call(this); const b = $('#s-family .seg [data-act=set-lang]'); if (b) b.closest('.seg').insertAdjacentHTML('afterend', langMoreHTML()); };
const _obRenderLang = Onboard.render;
Onboard.render = function () { _obRenderLang.call(this); if (this.step === 0) { const b = $('#obRoot .seg [data-act=set-lang]'); if (b) b.closest('.seg').insertAdjacentHTML('afterend', langMoreHTML()); } };

/* ---------- the quick voice (briefing, reminders, "I'm lost") in the right language ---------- */
if (typeof Board !== 'undefined') {
  const _boardSay = Board.say;
  Board.say = function (text) {
    const tag = speechTag(text); if (/^(en|ar)/.test(tag) || window.HimmaAndroid || !window.speechSynthesis) return _boardSay.call(this, text);
    try { const ss = window.speechSynthesis; ss.cancel(); const u = new SpeechSynthesisUtterance(String(text)); u.lang = tag; const pre = tag.split('-')[0]; const v = ss.getVoices().find(x => x.lang && (x.lang.toLowerCase().startsWith(pre) || (pre === 'fil' && x.lang.toLowerCase().startsWith('tl')))); if (v) u.voice = v; u.rate = .95; ss.speak(u); } catch (e) { Speech.speak(text); }
  };
}
/* "I'm lost", said or typed in a carer language */
if (typeof Lost !== 'undefined') { const _lostHeard = Lost.heard; Lost.heard = (s) => _lostHeard(s) || (String(s || '').length <= 70 && /(naliligaw ako|nawawala ako|मैं खो गय|मैं खो गई|میں کھو گی|വഴി തെറ്റി)/i.test(String(s || ''))); }
Object.assign(STR.ur, { rTrip: 'یہ آپ کی محفوظ جگہیں اور ان کی خصوصی پارکنگ ہیں۔', rBenefits: 'یہ آپ کی سہولتوں کی فہرست ہے۔ اگلا قدم دیکھنے کے لیے کسی ایک کو دبائیں۔' });
Object.assign(STR.hi, { rTrip: 'ये आपकी सेव की हुई जगहें और उनकी विशेष पार्किंग हैं।', rBenefits: 'यह आपके लाभों की सूची है। अगला कदम देखने के लिए किसी एक पर टैप करें।' });
Object.assign(STR.tl, { rTrip: 'Ito ang mga na-save mong lugar at ang PoD parking nila.', rBenefits: 'Ito ang listahan ng mga benepisyo mo. Pindutin ang isa para makita ang susunod na gagawin.' });
Object.assign(STR.ml, { rTrip: 'നിങ്ങൾ സേവ് ചെയ്ത സ്ഥലങ്ങളും അവിടത്തെ പ്രത്യേക പാർക്കിംഗും ഇതാ.', rBenefits: 'നിങ്ങളുടെ ആനുകൂല്യങ്ങളുടെ പട്ടിക ഇതാ. അടുത്തത് കാണാൻ ഒന്നിൽ തൊടുക.' });
