/* Family Support: Learn and play. Seven short picture games and "Our own pictures", for a child who learns at their own pace.
   No timer, no score, no losing: after a wrong answer the right picture is shown and the child taps it. Nothing here tests
   or diagnoses, and no answer is saved. Each child keeps only a level, the "read aloud" choice and the family's own pictures.
   PRIVACY: the pictures are part of the child's record in Family Support's own database. They are never sent, shared or backed up.
   Every text row follows the order English, Arabic, Urdu, Hindi, Tagalog, Malayalam (fsLocal). */
const LN_TXT = {
  title: ['Learn and play', 'تعلّم والعب', 'سیکھیں اور کھیلیں', 'सीखो और खेलो', 'Matuto at maglaro', 'പഠിക്കാം, കളിക്കാം'],
  sub: ['Short picture games', 'ألعاب قصيرة بالصور', 'تصویروں والے چھوٹے کھیل', 'चित्रों वाले छोटे खेल', 'Maiikling larong may larawan', 'ചിത്രങ്ങളുള്ള ചെറിയ കളികൾ'],
  start: ['Start', 'ابدأ', 'شروع کریں', 'शुरू करें', 'Magsimula', 'തുടങ്ങാം'],
  back: ['Back', 'رجوع', 'واپس', 'वापस', 'Bumalik', 'തിരികെ'],
  forParents: ['Parents, choose the level', 'للأهل: اختاروا المستوى', 'والدین، سطح منتخب کریں', 'माता-पिता, स्तर चुनें', 'Mga magulang, piliin ang antas', 'മാതാപിതാക്കളേ, നില തിരഞ്ഞെടുക്കൂ'],
  lv0: ['Easy start', 'بداية سهلة', 'آسان شروعات', 'आसान शुरुआत', 'Madaling simula', 'എളുപ്പം'],
  lv1: ['A little more', 'أكثر قليلاً', 'تھوڑا زیادہ', 'थोड़ा और', 'Dagdag nang kaunti', 'കുറച്ചുകൂടി'],
  lv2: ['Next step', 'الخطوة التالية', 'اگلا قدم', 'अगला कदम', 'Susunod na hakbang', 'അടുത്ത പടി'],
  pics: ['{n} pictures to choose from', 'الاختيار من {n} صور', 'انتخاب کے لیے {n} تصویریں', 'चुनने के लिए {n} चित्र', '{n} larawan na pagpipilian', 'തിരഞ്ഞെടുക്കാൻ {n} ചിത്രങ്ങൾ'],
  auto: ['Read each question aloud', 'قراءة كل سؤال بصوت عالٍ', 'ہر سوال بلند آواز سے پڑھیں', 'हर सवाल ज़ोर से पढ़ें', 'Basahin nang malakas ang bawat tanong', 'ഓരോ ചോദ്യവും ഉറക്കെ വായിക്കുക'],
  calm: ['Stop at any time. There is no wrong way to play.', 'توقفوا في أي وقت. لا توجد طريقة خاطئة للعب.', 'جب چاہیں رک جائیں۔ کھیلنے کا کوئی غلط طریقہ نہیں۔', 'जब चाहो रुक जाओ। खेलने का कोई गलत तरीका नहीं है।', 'Tumigil kahit kailan. Walang maling paraan ng paglalaro.', 'എപ്പോൾ വേണമെങ്കിലും നിർത്താം. കളിക്കാൻ തെറ്റായ രീതിയില്ല.'],
  show: ['Show me: {w}', 'أرني: {w}', 'دکھاؤ: {w}', 'दिखाओ: {w}', 'Ituro: {w}', 'കാണിക്കൂ: {w}'],
  same: ['Find the same one', 'ابحث عن الصورة نفسها', 'ایک جیسی تصویر ڈھونڈو', 'एक जैसा चित्र ढूँढो', 'Hanapin ang kapareho', 'ഒരുപോലെയുള്ളത് കണ്ടെത്തൂ'],
  many: ['How many?', 'كم العدد؟', 'کتنے ہیں؟', 'कितने हैं?', 'Ilan?', 'എത്ര എണ്ണം?'],
  next: ['What comes next?', 'ماذا يأتي بعد ذلك؟', 'اس کے بعد کیا آتا ہے؟', 'इसके बाद क्या आता है?', 'Ano ang susunod?', 'അടുത്തത് എന്താണ്?'],
  tap: ['Tap a picture', 'اضغط على صورة', 'تصویر پر دبائیں', 'चित्र पर टैप करो', 'Pindutin ang larawan', 'ഒരു ചിത്രത്തിൽ തൊടൂ'],
  yes: ['Yes! {w}', 'نعم! {w}', 'ہاں! {w}', 'हाँ! {w}', 'Oo! {w}', 'അതെ! {w}'],
  help: ["Let's look together. It is this one.", 'لننظر معاً. الجواب هنا.', 'آؤ مل کر دیکھیں۔ جواب یہ ہے۔', 'आओ साथ देखें। जवाब यह है।', 'Tingnan natin. Ito ang sagot.', 'നമുക്ക് ഒരുമിച്ച് നോക്കാം. ഇതാണ് ഉത്തരം.'],
  brk: ['Break', 'استراحة', 'وقفہ', 'आराम', 'Pahinga', 'ഇടവേള'], skip: ['Skip', 'تخطَّ', 'چھوڑ دیں', 'छोड़ें', 'Laktawan', 'ഒഴിവാക്കാം'], go: ['Next', 'التالي', 'آگے', 'आगे', 'Susunod', 'അടുത്തത്'],
  brkT: ['Break time', 'وقت الاستراحة', 'آرام کا وقت', 'आराम का समय', 'Oras ng pahinga', 'വിശ്രമ സമയം'], ready: ['I\'m ready', 'أنا مستعد', 'میں تیار ہوں', 'मैं तैयार हूँ', 'Handa na ako', 'ഞാൻ തയ്യാർ'],
  fin: ['Well done for trying!', 'أحسنت على المحاولة!', 'کوشش کرنے پر شاباش!', 'कोशिश करने पर शाबाश!', 'Ang galing ng pagsubok mo!', 'ശ്രമിച്ചതിന് അഭിനന്ദനങ്ങൾ!'],
  finS: ['One more game, or a rest?', 'لعبة أخرى أم استراحة؟', 'ایک اور کھیل، یا آرام؟', 'एक और खेल, या आराम?', 'Isa pang laro, o pahinga?', 'ഒരു കളി കൂടി, അതോ വിശ്രമമോ?'],
  more: ['Another game', 'لعبة أخرى', 'ایک اور کھیل', 'एक और खेल', 'Isa pang laro', 'മറ്റൊരു കളി'], rest: ['I want to rest', 'أريد أن أستريح', 'مجھے آرام کرنا ہے', 'मुझे आराम करना है', 'Gusto kong magpahinga', 'എനിക്ക് വിശ്രമിക്കണം'],
  own: ['Photos stay on this phone', 'الصور تبقى على هذا الهاتف', 'تصویریں اسی فون پر رہتی ہیں', 'फ़ोटो इसी फ़ोन पर रहती हैं', 'Dito lang sa telepono ang mga litrato', 'ഫോട്ടോകൾ ഈ ഫോണിൽ മാത്രം'],
  ownHelp: ['Add photos of real things your child knows, like a cup, a toy or the front door. The game uses them.', 'أضف صوراً لأشياء حقيقية يعرفها طفلك، مثل كوب أو لعبة أو باب البيت. تستخدمها اللعبة.', 'ان اصلی چیزوں کی تصویریں شامل کریں جنہیں بچہ جانتا ہے، جیسے کپ، کھلونا یا گھر کا دروازہ۔ کھیل میں یہی آئیں گی۔', 'उन असली चीज़ों की फ़ोटो जोड़ें जिन्हें बच्चा जानता है, जैसे कप, खिलौना या घर का दरवाज़ा। खेल में यही आएँगी।', 'Magdagdag ng litrato ng mga totoong bagay na kilala ng bata, tulad ng tasa, laruan o pinto ng bahay. Gagamitin ito sa laro.', 'കുട്ടിക്ക് അറിയാവുന്ന യഥാർത്ഥ വസ്തുക്കളുടെ ഫോട്ടോ ചേർക്കൂ: കപ്പ്, കളിപ്പാട്ടം, വീടിന്റെ വാതിൽ. കളിയിൽ ഇവ വരും.'],
  ownPriv: ['These photos are saved only on this phone. They are not sent to the AI, not shared with family members and not in the backup. You can delete them at any time.', 'تُحفظ هذه الصور على هذا الهاتف فقط. لا تُرسل إلى المساعد الذكي، ولا تُشارك مع أفراد العائلة، وليست في النسخة الاحتياطية. يمكنك حذفها في أي وقت.', 'یہ تصویریں صرف اسی فون پر محفوظ ہوتی ہیں۔ یہ نہ AI کو بھیجی جاتی ہیں، نہ خاندان کے ساتھ شیئر ہوتی ہیں اور نہ بیک اپ میں ہوتی ہیں۔ آپ انہیں کبھی بھی حذف کر سکتے ہیں۔', 'ये फ़ोटो सिर्फ़ इसी फ़ोन पर सेव होती हैं। ये न AI को भेजी जाती हैं, न परिवार के साथ साझा होती हैं और न बैकअप में होती हैं। आप इन्हें कभी भी हटा सकते हैं।', 'Dito lang sa telepono naka-save ang mga litratong ito. Hindi ipinapadala sa AI, hindi ibinabahagi sa pamilya at wala sa backup. Puwede mong burahin kahit kailan.', 'ഈ ഫോട്ടോകൾ ഈ ഫോണിൽ മാത്രമാണ് സൂക്ഷിക്കുന്നത്. AI-ക്ക് അയയ്ക്കില്ല, കുടുംബവുമായി പങ്കിടില്ല, ബാക്കപ്പിലുമില്ല. എപ്പോൾ വേണമെങ്കിലും ഇല്ലാതാക്കാം.'],
  addPic: ['Add a picture', 'أضف صورة', 'تصویر شامل کریں', 'फ़ोटो जोड़ें', 'Magdagdag ng litrato', 'ഫോട്ടോ ചേർക്കുക'], choose: ['Take or choose a photo', 'التقط صورة أو اخترها', 'تصویر لیں یا منتخب کریں', 'फ़ोटो लें या चुनें', 'Kumuha o pumili ng litrato', 'ഫോട്ടോ എടുക്കുക അല്ലെങ്കിൽ തിരഞ്ഞെടുക്കുക'],
  word: ['What is it called?', 'ما اسمها؟', 'اس کا نام کیا ہے؟', 'इसका नाम क्या है?', 'Ano ang tawag dito?', 'ഇതിന്റെ പേരെന്താണ്?'], need: ['Add a photo and a name first.', 'أضف صورة واسماً أولاً.', 'پہلے تصویر اور نام شامل کریں۔', 'पहले फ़ोटो और नाम जोड़ें।', 'Magdagdag muna ng litrato at pangalan.', 'ആദ്യം ഫോട്ടോയും പേരും ചേർക്കുക.'],
  bad: ['This photo could not be opened. Please try another one.', 'تعذّر فتح هذه الصورة. جرّب صورة أخرى.', 'یہ تصویر نہیں کھل سکی۔ دوسری آزمائیں۔', 'यह फ़ोटो नहीं खुल सकी। दूसरी आज़माएँ।', 'Hindi mabuksan ang litrato. Subukan ang iba.', 'ഈ ഫോട്ടോ തുറക്കാനായില്ല. മറ്റൊന്ന് ശ്രമിക്കുക.'],
  del: ['Delete', 'حذف', 'حذف کریں', 'हटाएँ', 'Burahin', 'ഇല്ലാതാക്കുക'], delQ: ['Delete the picture "{w}"?', 'حذف الصورة "{w}"؟', 'تصویر "{w}" حذف کریں؟', 'फ़ोटो "{w}" हटाएँ?', 'Burahin ang litratong "{w}"?', '"{w}" എന്ന ഫോട്ടോ ഇല്ലാതാക്കണോ?'],
  cancel: ['Cancel', 'إلغاء', 'منسوخ کریں', 'रद्द करें', 'Kanselahin', 'റദ്ദാക്കുക'], save: ['Save', 'حفظ', 'محفوظ کریں', 'सेव करें', 'I-save', 'സേവ് ചെയ്യുക'], full: ['You can keep {n} pictures. Delete one first.', 'يمكنك حفظ {n} صورة. احذف واحدة أولاً.', 'آپ {n} تصویریں رکھ سکتے ہیں۔ پہلے ایک حذف کریں۔', 'आप {n} फ़ोटो रख सकते हैं। पहले एक हटाएँ।', 'Hanggang {n} litrato lang. Magbura muna ng isa.', '{n} ഫോട്ടോകൾ സൂക്ഷിക്കാം. ആദ്യം ഒന്ന് ഇല്ലാതാക്കുക.'],
  g_feel: ['Feelings', 'المشاعر', 'احساسات', 'भावनाएँ', 'Damdamin', 'വികാരങ്ങൾ'], g_word: ['First words', 'كلمات أولى', 'پہلے الفاظ', 'पहले शब्द', 'Mga unang salita', 'ആദ്യ വാക്കുകൾ'],
  g_match: ['Find the same', 'ابحث عن المتشابه', 'ایک جیسا ڈھونڈو', 'एक जैसा ढूँढो', 'Hanapin ang kapareho', 'ഒരുപോലെയുള്ളത്'], g_shape: ['Colours and shapes', 'الألوان والأشكال', 'رنگ اور شکلیں', 'रंग और आकार', 'Kulay at hugis', 'നിറങ്ങളും രൂപങ്ങളും'],
  g_count: ['Counting', 'العدّ', 'گنتی', 'गिनती', 'Pagbilang', 'എണ്ണം'], g_next: ['What comes next?', 'ماذا بعد ذلك؟', 'اس کے بعد کیا؟', 'इसके बाद क्या?', 'Ano ang susunod?', 'അടുത്തത് എന്ത്?'],
  g_daily: ['Daily skills', 'مهارات يومية', 'روزمرہ کے کام', 'रोज़ के काम', 'Pang-araw-araw', 'ദൈനംദിന കാര്യങ്ങൾ'], g_mine: ['Our own pictures', 'صورنا الخاصة', 'ہماری اپنی تصویریں', 'हमारी अपनी फ़ोटो', 'Sarili nating litrato', 'നമ്മുടെ സ്വന്തം ചിത്രങ്ങൾ'],
};
/* picture → its word. Keys are drawings in Paper. */
const LN_WORDS = {
  water: ['Water', 'ماء', 'پانی', 'पानी', 'Tubig', 'വെള്ളം'], '🍎': ['Apple', 'تفاحة', 'سیب', 'सेब', 'Mansanas', 'ആപ്പിൾ'], '🍌': ['Banana', 'موزة', 'کیلا', 'केला', 'Saging', 'വാഴപ്പഴം'],
  '⚽': ['Ball', 'كرة', 'گیند', 'गेंद', 'Bola', 'പന്ത്'], '🚗': ['Car', 'سيارة', 'گاڑی', 'गाड़ी', 'Kotse', 'കാർ'], '🏠': ['House', 'بيت', 'گھر', 'घर', 'Bahay', 'വീട്'],
  '🌳': ['Tree', 'شجرة', 'درخت', 'पेड़', 'Puno', 'മരം'], '🐪': ['Camel', 'جمل', 'اونٹ', 'ऊँट', 'Kamelyo', 'ഒട്ടകം'], '🍞': ['Bread', 'خبز', 'ڈبل روٹی', 'ब्रेड', 'Tinapay', 'ബ്രെഡ്'],
  socks: ['Socks', 'جوارب', 'موزے', 'मोज़े', 'Medyas', 'സോക്സ്'], shirt: ['Shirt', 'قميص', 'قمیض', 'कमीज़', 'Kamiseta', 'ഷർട്ട്'], phones: ['Headphones', 'سماعات', 'ہیڈفون', 'हेडफ़ोन', 'Headphones', 'ഹെഡ്‌ഫോൺ'],
  '😊': ['Happy', 'سعيدة', 'خوش', 'खुश', 'Masaya', 'സന്തോഷം'], '😢': ['Sad', 'حزين', 'اداس', 'दुखी', 'Malungkot', 'സങ്കടം'], '😠': ['Angry', 'غاضبة', 'غصہ', 'गुस्सा', 'Galit', 'ദേഷ്യം'],
  '😨': ['Scared', 'خائف', 'ڈر', 'डर', 'Takot', 'പേടി'], '🤩': ['Excited', 'متحمس', 'پُرجوش', 'उत्साहित', 'Sabik', 'ആവേശം'], '😌': ['Calm', 'هادئة', 'پُرسکون', 'शांत', 'Kalmado', 'ശാന്തം'],
  wake: ['Wake up', 'الاستيقاظ', 'جاگنا', 'जागना', 'Gumising', 'ഉണരുക'], wash: ['Wash hands', 'غسل اليدين', 'ہاتھ دھونا', 'हाथ धोना', 'Maghugas ng kamay', 'കൈ കഴുകുക'], breakfast: ['Breakfast', 'الفطور', 'ناشتہ', 'नाश्ता', 'Almusal', 'പ്രാതൽ'],
  shoes: ['Put on shoes', 'لبس الحذاء', 'جوتے پہننا', 'जूते पहनना', 'Magsapatos', 'ഷൂസ് ഇടുക'], pack: ['Pack the bag', 'ترتيب الحقيبة', 'بستہ تیار کرنا', 'बस्ता तैयार करना', 'Ayusin ang bag', 'ബാഗ് ഒരുക്കുക'], homework: ['Homework', 'الواجب', 'ہوم ورک', 'होमवर्क', 'Takdang-aralin', 'ഹോംവർക്ക്'],
  play: ['Play', 'اللعب', 'کھیلنا', 'खेलना', 'Maglaro', 'കളിക്കുക'], book: ['Story', 'القصة', 'کہانی', 'कहानी', 'Kuwento', 'കഥ'], sleep: ['Sleep', 'النوم', 'سونا', 'सोना', 'Matulog', 'ഉറങ്ങുക'], teeth: ['Brush teeth', 'تنظيف الأسنان', 'دانت صاف کرنا', 'दाँत साफ़ करना', 'Magsipilyo', 'പല്ല് തേക്കുക'],
  school: ['School', 'المدرسة', 'اسکول', 'स्कूल', 'Paaralan', 'സ്കൂൾ'], hand: ['Ask for help', 'طلب المساعدة', 'مدد مانگنا', 'मदद माँगना', 'Humingi ng tulong', 'സഹായം ചോദിക്കുക'], toilet: ['Toilet', 'الحمام', 'ٹوائلٹ', 'टॉयलेट', 'Banyo', 'ടോയ്‌ലറ്റ്'], food: ['Food', 'طعام', 'کھانا', 'खाना', 'Pagkain', 'ഭക്ഷണം'],
  red: ['Red', 'أحمر', 'سرخ', 'लाल', 'Pula', 'ചുവപ്പ്'], blue: ['Blue', 'أزرق', 'نیلا', 'नीला', 'Asul', 'നീല'], green: ['Green', 'أخضر', 'سبز', 'हरा', 'Berde', 'പച്ച'], yellow: ['Yellow', 'أصفر', 'پیلا', 'पीला', 'Dilaw', 'മഞ്ഞ'], purple: ['Purple', 'بنفسجي', 'جامنی', 'बैंगनी', 'Lila', 'പർപ്പിൾ'],
  circle: ['Circle', 'دائرة', 'دائرہ', 'गोला', 'Bilog', 'വൃത്തം'], square: ['Square', 'مربع', 'مربع', 'चौकोर', 'Parisukat', 'ചതുരം'], triangle: ['Triangle', 'مثلث', 'مثلث', 'त्रिकोण', 'Tatsulok', 'ത്രികോണം'], star: ['Star', 'نجمة', 'ستارہ', 'तारा', 'Bituin', 'നക്ഷത്രം'], heart: ['Heart', 'قلب', 'دل', 'दिल', 'Puso', 'ഹൃദയം'],
};
const LN_NUM = ['one two three four five six seven eight nine ten', 'واحد اثنان ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة', 'ایک دو تین چار پانچ چھ سات آٹھ نو دس', 'एक दो तीन चार पाँच छह सात आठ नौ दस', 'isa dalawa tatlo apat lima anim pito walo siyam sampu', 'ഒന്ന് രണ്ട് മൂന്ന് നാല് അഞ്ച് ആറ് ഏഴ് എട്ട് ഒമ്പത് പത്ത്'].map(x => x.split(' '));
/* [right picture, question] and, for the last two games, the pictures that are clearly wrong */
const LN_FEEL = [
  ['😊', ['Who is happy?', 'من يشعر بالسعادة؟', 'کون خوش ہے؟', 'कौन खुश है?', 'Sino ang masaya?', 'ആർക്കാണ് സന്തോഷം?']], ['😢', ['Who is sad?', 'من يشعر بالحزن؟', 'کون اداس ہے؟', 'कौन दुखी है?', 'Sino ang malungkot?', 'ആർക്കാണ് സങ്കടം?']],
  ['😠', ['Who is angry?', 'من يشعر بالغضب؟', 'کون غصے میں ہے؟', 'कौन गुस्से में है?', 'Sino ang galit?', 'ആർക്കാണ് ദേഷ്യം?']], ['😨', ['Who is scared?', 'من يشعر بالخوف؟', 'کسے ڈر لگ رہا ہے؟', 'किसे डर लग रहा है?', 'Sino ang takot?', 'ആർക്കാണ് പേടി?']],
  ['🤩', ['Who is excited?', 'من يشعر بالحماس؟', 'کون پُرجوش ہے؟', 'कौन उत्साहित है?', 'Sino ang sabik?', 'ആർക്കാണ് ആവേശം?']], ['😌', ['Who is calm?', 'من يشعر بالهدوء؟', 'کون پُرسکون ہے؟', 'कौन शांत है?', 'Sino ang kalmado?', 'ആരാണ് ശാന്തമായിരിക്കുന്നത്?']],
];
const LN_CLOSE = { '😊': ['🤩', '😌'], '🤩': ['😊'], '😌': ['😊', '😢'], '😢': ['😌'] };   // too alike to be asked against each other
const LN_NEXT = [
  [['wake', 'wash'], 'breakfast', ['sleep', 'homework', 'pack']], [['shoes', 'pack'], 'school', ['sleep', 'wake', 'book']], [['teeth', 'book'], 'sleep', ['school', 'pack', 'breakfast']],
  [['toilet'], 'wash', ['sleep', 'play', 'breakfast']], [['breakfast'], 'teeth', ['wake', 'sleep', 'homework']], [['socks'], 'shoes', ['sleep', 'book', 'breakfast']],
];
const LN_DAILY = [
  ['wash', ['play', 'sleep', 'book'], ['My hands are dirty. What do I do?', 'يداي متسختان. ماذا أفعل؟', 'میرے ہاتھ گندے ہیں۔ میں کیا کروں؟', 'मेरे हाथ गंदे हैं। मैं क्या करूँ?', 'Marumi ang kamay ko. Ano ang gagawin ko?', 'എന്റെ കൈകളിൽ അഴുക്കുണ്ട്. ഞാൻ എന്തു ചെയ്യും?']],
  ['phones', ['socks', 'food', 'shirt'], ['It is too loud. What helps?', 'الصوت عالٍ جداً. ما الذي يساعد؟', 'بہت شور ہے۔ کس سے مدد ملے گی؟', 'बहुत शोर है। किससे मदद मिलेगी?', 'Masyadong maingay. Ano ang makakatulong?', 'വലിയ ശബ്ദമാണ്. എന്താണ് സഹായിക്കുക?']],
  ['water', ['socks', 'shirt', 'phones'], ['I am thirsty. What do I need?', 'أشعر بالعطش. ماذا أحتاج؟', 'مجھے پیاس لگی ہے۔ مجھے کیا چاہیے؟', 'मुझे प्यास लगी है। मुझे क्या चाहिए?', 'Nauuhaw ako. Ano ang kailangan ko?', 'എനിക്ക് ദാഹിക്കുന്നു. എനിക്ക് എന്താണ് വേണ്ടത്?']],
  ['food', ['socks', 'phones', 'shirt'], ['I am hungry. What do I need?', 'أشعر بالجوع. ماذا أحتاج؟', 'مجھے بھوک لگی ہے۔ مجھے کیا چاہیے؟', 'मुझे भूख लगी है। मुझे क्या चाहिए?', 'Nagugutom ako. Ano ang kailangan ko?', 'എനിക്ക് വിശക്കുന്നു. എനിക്ക് എന്താണ് വേണ്ടത്?']],
  ['sleep', ['homework', 'pack', 'shoes'], ['I am sleepy. What do I need?', 'أشعر بالنعاس. ماذا أحتاج؟', 'مجھے نیند آ رہی ہے۔ مجھے کیا چاہیے؟', 'मुझे नींद आ रही है। मुझे क्या चाहिए?', 'Inaantok ako. Ano ang kailangan ko?', 'എനിക്ക് ഉറക്കം വരുന്നു. എനിക്ക് എന്താണ് വേണ്ടത്?']],
  ['hand', ['sleep', 'breakfast', 'shoes'], ['This is hard for me. What do I do?', 'هذا صعب عليّ. ماذا أفعل؟', 'یہ میرے لیے مشکل ہے۔ میں کیا کروں؟', 'यह मेरे लिए मुश्किल है। मैं क्या करूँ?', 'Nahihirapan ako. Ano ang gagawin ko?', 'ഇത് എനിക്ക് ബുദ്ധിമുട്ടാണ്. ഞാൻ എന്തു ചെയ്യും?']],
  ['toilet', ['food', 'shirt', 'book'], ['I need to pee. Where do I go?', 'أريد التبول. إلى أين أذهب؟', 'مجھے پیشاب آ رہا ہے۔ میں کہاں جاؤں؟', 'मुझे पेशाब आ रहा है। मैं कहाँ जाऊँ?', 'Naiihi ako. Saan ako pupunta?', 'എനിക്ക് മൂത്രമൊഴിക്കണം. ഞാൻ എവിടെ പോകും?']],
  ['teeth', ['shoes', 'play', 'homework'], ['I finished eating. How do I clean my teeth?', 'انتهيت من الأكل. كيف أنظف أسناني؟', 'میں نے کھانا کھا لیا۔ دانت کیسے صاف کروں؟', 'मैंने खाना खा लिया। दाँत कैसे साफ़ करूँ?', 'Tapos na akong kumain. Paano ko lilinisin ang ngipin ko?', 'ഞാൻ കഴിച്ചു കഴിഞ്ഞു. പല്ല് എങ്ങനെ വൃത്തിയാക്കും?']],
];

const Learn = (() => {
  const tx = (k, w) => { let s = fsLocal(LN_TXT[k]); if (w != null) s = s.replace(/\{[wn]\}/, () => w); return s; };
  const PATHS = { circle: 'M50 10a40 40 0 1 0 .01 0Z', square: 'M15 15H85V85H15Z', triangle: 'M50 11 91 85H9Z', star: 'M50 6L63 34L94 38L71 60L77 91L50 76L23 91L29 60L6 38L37 34Z', heart: 'M50 88C20 66 8 50 8 33A21 21 0 0 1 50 27A21 21 0 0 1 92 33C92 50 80 66 50 88Z' };
  const COLOUR = { red: '#d9362f', blue: '#2f74c0', green: '#1f9a5a', yellow: '#ffc22e', purple: '#8250b4' };
  const GAMES = [['feel', '😊', 'warm'], ['word', '⚽', 'cool'], ['match', 'socks', 'soft'], ['shape', '~star~yellow', 'warm'], ['count', 'cups', 'cool'], ['next', 'wake', 'soft'], ['daily', 'wash', 'warm']];
  const THINGS = ['water', '🍎', '🍌', '⚽', '🚗', '🏠', '🌳', '🐪', '🍞', 'socks', 'shirt', 'phones'], SHAPES = Object.keys(PATHS), COLOURS = Object.keys(COLOUR), ALL = 5, MAX = 20;
  let g = null;
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const level = () => { const n = FS.cur()?.lv; return n === 1 || n === 2 ? n : 0; };
  const mine = () => P2.arr(FS.cur()?.pics).filter(x => x && typeof x.name === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(x.img));

  /* ---------- the questions ---------- */
  const item = k => ({ pic: k, word: LN_WORDS[k] });
  const others = (list, not, n) => mix(list.filter(x => !not.includes(x))).slice(0, n);
  function questions(id) {
    const wrong = level() + 1;
    if (id === 'feel') return mix(LN_FEEL).map(([k, q]) => ({ q, items: [k, ...others(LN_FEEL.map(x => x[0]), [k, ...(LN_CLOSE[k] || [])], wrong)].map(item) }));
    if (id === 'word' || id === 'match') return mix(THINGS).map(k => ({ [id === 'word' ? 'show' : 'same']: k, items: [k, ...others(THINGS, [k], wrong)].map(item) }));
    // one thing at a time: colours of the same shape, or shapes of the same colour
    if (id === 'shape') { const c = mix(COLOURS), s = mix(SHAPES); return c.map((x, i) => i % 2 ? [x, ...others(COLOURS, [x], wrong)].map(k => ({ pic: `~${s[i]}~${k}`, word: LN_WORDS[k] })) : [s[i], ...others(SHAPES, [s[i]], wrong)].map(k => ({ pic: `~${k}~${x}`, word: LN_WORDS[k] }))).map(items => ({ show: 1, items })); }
    if (id === 'count') {
      const top = [3, 5, 10][level()], nums = Array.from({ length: top }, (_, i) => i + 1), what = mix(['🍎', '⚽', '🚗', '🍌', '🐪']); let bag = [];
      return what.map(w => { if (!bag.length) bag = mix(nums); const n = bag.pop(); return { count: n, what: w, items: [n, ...others(nums, [n], wrong)].map(x => ({ num: x, word: LN_NUM.map(r => r[x - 1]) })) }; });
    }
    if (id === 'next') return mix(LN_NEXT).map(([seq, k, no]) => ({ seq, items: [k, ...no.slice(0, wrong)].map(item) }));
    if (id === 'daily') return mix(LN_DAILY).map(([k, no, q]) => ({ q, items: [k, ...no.slice(0, wrong)].map(item) }));
    // the family's own pictures; drawings fill the gaps when there are only a few
    const own = mix(mine()); if (!own.length) return [];
    return Array.from({ length: Math.min(ALL, Math.max(own.length, 3)) }, (_, i) => { const it = own[i % own.length], rest = mix(own.filter(x => x.id !== it.id && x.name !== it.name)).slice(0, wrong); return { show: 1, items: [it, ...rest].map(x => ({ img: x.img, word: [x.name] })).concat(others(THINGS, [], wrong - rest.length).map(item)) }; });
  }
  function start(id) { const qs = questions(id).slice(0, ALL); if (!qs.length) return FS.go('lnpics'); g = { id, i: 0, qs, pause: false }; turn(); FS.go('game'); aloud(); }
  function turn() { const q = g.qs[g.i]; g.done = g.help = false; g.at = performance.now(); if (q) { const last = g.spot; do g.order = mix(q.items.map((_, i) => i)); while (q.items.length > 2 && g.order.indexOf(0) === last); g.spot = g.order.indexOf(0); } }

  /* ---------- pictures ---------- */
  const shape = k => { const [, s, c] = k.split('~'); return `<span class="lnshape" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${PATHS[s]}" fill="${COLOUR[c]}" stroke="#373f50" stroke-width="3.2" stroke-linejoin="round"/></svg></span>`; };
  const pic = (k, size) => k[0] === '~' ? shape(k) : Paper.art(k, size || 'var(--ln-pic)');
  const face = x => x.num ? `<span class="lnnum">${x.num}</span>` : x.img ? `<img class="lnphoto" src="${h(x.img)}" alt="">` : pic(x.pic);
  const bar = (title, act = 'fs-back', end = '') => `<div class="fsbar fscv-nav"><button class="fsback" data-act="${act}">${Paper.icon('back')}${h(tx('back'))}</button><b dir="auto">${h(title)}</b>${end || '<span></span>'}</div>`;

  /* ---------- screens ---------- */
  const hero = () => `<button class="fspanel lnhero" data-act="fs-go" data-v="learn"><span class="tx"><strong>${h(tx('title'))}</strong><small>${h(tx('sub'))}</small><span class="btn primary">${h(tx('start'))}${Paper.icon('next')}</span></span>${Paper.art('🤩', 'var(--fs-hero)')}</button>`;
  function hub() {
    const lv = level(), auto = !!FS.cur().lnAloud, n = mine().length;
    return `<div class="fshome lnhub">${bar('')}<h1>${h(tx('title'))}</h1>
      <div class="lnlevel"><p id="lnLvH">${Paper.icon('people')}<span>${h(tx('forParents'))}</span></p>
        <div role="group" aria-labelledby="lnLvH">${[0, 1, 2].map(i => `<button data-act="ln-level" data-i="${i}" aria-pressed="${i === lv}">${h(tx('lv' + i))}</button>`).join('')}</div><small>${h(tx('pics', lv + 2))}</small></div>
      <div class="lngames">${GAMES.map(([k, a, c]) => `<button class="fspanel ln-${c}" data-act="ln-start" data-id="${k}">${a[0] === '~' ? `<span class="lnart">${shape(a)}</span>` : Paper.art(a, 'min(27vw,106px)')}<b>${h(tx('g_' + k))}</b></button>`).join('')}
        <button class="fspanel ln-cool" data-act="fs-go" data-v="lnpics">${n ? `<img class="lnphoto lnart" src="${h(mine()[n - 1].img)}" alt="">` : `<span class="lnart lnadd">${Paper.icon('add')}</span>`}<b>${h(tx('g_mine'))}</b><small>${h(tx('own'))}</small></button></div>
      <p class="lnnote">${h(tx('calm'))}</p>
      <button class="fspanel lnauto" data-act="ln-auto" role="switch" aria-checked="${auto}">${Paper.icon('sound')}<span>${h(tx('auto'))}</span><i class="toggle ${auto ? 'on' : ''}" aria-hidden="true"></i></button></div>`;
  }
  const ask = q => q.q ? fsLocal(q.q) : q.same ? tx('same') : q.count ? tx('many') : q.seq ? tx('next') : tx('show', fsLocal(q.items[0].word));
  function above(q) {
    if (q.same) return `<div class="lnsame">${pic(q.same, 'min(36vw,150px)')}</div>`;
    if (q.seq) return `<div class="lnseq">${q.seq.map(k => `<span role="img" aria-label="${h(fsLocal(LN_WORDS[k]))}">${Paper.art(k, 'min(21vw,88px)')}</span>${Paper.icon('next')}`).join('')}<span class="lnq" aria-hidden="true">?</span></div>`;
    if (q.count) return `<div class="lncount c${q.count > 6 ? 5 : q.count > 4 ? 3 : q.count === 4 ? 2 : 3}">${Array.from({ length: q.count }, () => Paper.art(q.what, q.count > 6 ? 'min(13vw,52px)' : q.count > 3 ? 'min(17vw,66px)' : 'min(21vw,84px)')).join('')}</div>`;
    return '';
  }
  function end(title, sub, art, buttons) { return `<div class="fscv">${bar(tx('g_' + g.id), 'ln-hub')}<div class="fscv-card fin" role="status">${Paper.art(art, 'min(302px,76vw,39dvh)')}<h1 tabindex="-1" data-focus>${h(title)}</h1><p>${h(sub)}</p></div>${buttons}</div>`; }
  function game() {
    if (!g) return hub(); const name = tx('g_' + g.id), q = g.qs[g.i];
    if (g.pause) return end(tx('brkT'), fsWord('rest'), 'rest', `<button class="btn primary block fscv-big" data-act="ln-ready">${h(tx('ready'))}${Paper.icon('next')}</button>`);
    if (!q) return end(tx('fin'), tx('finS'), 'hand', `<button class="btn primary block fscv-big" data-act="ln-hub">${h(tx('more'))}${Paper.icon('next')}</button><button class="btn block fscv-big" data-act="ln-rest">${h(tx('rest'))}</button>`);
    const word = fsLocal(q.items[0].word), stuck = g.done || g.help;
    return `<div class="fscv lngame">${bar(name, 'ln-hub', `<button class="fsread" data-act="fs-read" aria-label="${h(t('listen'))}">${Paper.icon('sound')}</button>`)}
      <div class="fscv-top"><span class="fstrack" role="img" aria-label="${g.i + 1} / ${g.qs.length}">${g.qs.map((_, j) => `<i class="${j < g.i ? 'past' : j === g.i ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="lnask"><h1 dir="auto" tabindex="-1" ${stuck ? '' : 'data-focus'}>${h(ask(q))}</h1>${above(q)}</div>
      <div class="lnpick n${q.items.length}">${g.order.map(i => `<button data-act="ln-pick" data-i="${i}" class="${i ? (stuck ? 'soft' : '') : g.done ? 'yes' : g.help ? 'look' : ''}" ${!i && g.help && !g.done ? 'data-focus' : ''} ${g.done || (g.help && i) ? 'aria-disabled="true"' : ''}>${face(q.items[i])}<b dir="auto">${h(fsLocal(q.items[i].word))}</b></button>`).join('')}</div>
      ${g.done ? `<div class="lnsay ok" role="status">${Paper.icon('yes')}<b dir="auto">${h(tx('yes', word))}</b></div>` : g.help ? `<div class="lnsay" role="status">${Paper.art('hand', 48)}<b>${h(tx('help'))}</b></div>` : `<div class="lnsay hint">${Paper.icon('stop')}<b>${h(tx('tap'))}</b></div>`}
      <div class="fscv-btns">${g.done ? `<button class="fscv-b ok" data-act="ln-next" data-focus>${h(tx('go'))}${Paper.icon('next')}</button>` : `<button class="fscv-b brk" data-act="ln-break">${Paper.icon('pause')}${h(tx('brk'))}</button><button class="fscv-b" data-act="ln-next" data-do="skip">${Paper.icon('skip')}${h(tx('skip'))}</button>`}</div></div>`;
  }
  function pics() {
    const list = mine();
    return `<div class="fshome lnown">${bar('')}<h1>${h(tx('g_mine'))}</h1><p class="lnlead">${h(tx('ownHelp'))}</p>
      ${list.length ? `<button class="btn primary block fscv-big" data-act="ln-start" data-id="mine">${h(tx('start'))}${Paper.icon('next')}</button>` : ''}
      <button class="btn ${list.length ? '' : 'primary'} block fscv-big" data-act="ln-add">${Paper.icon('add')}${h(tx('addPic'))}</button>
      ${list.length ? `<ul class="lnlist">${list.map(x => `<li class="fspanel"><img class="lnphoto" src="${h(x.img)}" alt=""><b dir="auto">${h(x.name)}</b><button class="btn sm" data-act="ln-del" data-id="${h(x.id)}" aria-label="${h(tx('del'))}: ${h(x.name)}">${h(tx('del'))}</button></li>`).join('')}</ul>` : ''}
      <p class="lnpriv">${Paper.icon('lock')}<span>${h(tx('ownPriv'))}</span></p></div>`;
  }

  /* ---------- playing ---------- */
  function redraw() {   // the page stays where it is; only what needs a look is brought into view
    FS.render(); const f = FS.el.querySelector('[data-focus]'); if (f) try { f.focus({ preventScroll: true }); if (g && (g.done || g.help)) f.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } catch (e) { }
  }
  /** what the listen button says now: the question, or the answer */
  const speech = () => { const q = g && g.qs[g.i]; return !q || g.pause ? FS.el.querySelector('.fscv-card h1')?.textContent || '' : g.done ? tx('yes', fsLocal(q.items[0].word)) : g.help ? tx('help') : ask(q); };
  function aloud() { const p = FS.cur(); if (p && p.lnAloud && FS.view === 'game' && !document.hidden) { const b = FS.el.querySelector('[data-act=fs-read]'); if (b && !FS.reading) FS.readStep(b, true); } }
  function pick(i) {
    const q = g && !g.pause && g.qs[g.i]; if (!q || g.done || FS.view !== 'game' || (g.help && i)) return;
    if (i) g.help = true; else { g.done = true; g.at = performance.now(); }
    redraw(); aloud();
  }
  function next() { if (!g || FS.view !== 'game' || g.pause || !g.qs[g.i] || performance.now() - g.at < 300) return; g.i++; turn(); redraw(); FS.el.scrollTop = 0; aloud(); }

  /* ---------- the family's own pictures ---------- */
  function addSheet() {
    const p = FS.cur(); if (!p) return; if (mine().length >= MAX) { FS.notice(tx('full', MAX), '.fscv-nav'); return; }
    let img = '';
    UI.sheet(tx('addPic'), `<div class="field"><label class="btn block" for="lnPhoto">${ICON.cam || ''}<span>${h(tx('choose'))}</span></label><input type="file" id="lnPhoto" accept="image/*" class="lnfile"><div id="lnPrev" class="lnprev" aria-live="polite"></div></div>
      <div class="field"><label for="lnName">${h(tx('word'))}</label><input class="input" id="lnName" maxlength="30" dir="auto" autocomplete="off"></div><p class="small">${h(tx('own'))}</p>`,
      [{ label: tx('cancel') }, { label: tx('save'), cls: 'primary', onClick: () => {
        const name = P2.str($('#lnName').value, 30).trim(); if (!img || !name) { UI.toast(tx('need')); return false; }
        p.pics = P2.arr(p.pics).concat({ id: uid(), name, img }).slice(-MAX); FS.save(p); if (FS.view === 'lnpics' && FS.cur() === p) FS.render();
      } }]);
    $('#lnPhoto').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0], out = $('#lnPrev'); if (!f) return;
      try { const c = await Reader.shrink(f, 420); img = c.toDataURL('image/jpeg', .8); out.innerHTML = `<img class="lnphoto" src="${h(img)}" alt="">`; } catch (err) { img = ''; out.textContent = tx('bad'); }
    });
  }
  function delSheet(id) {
    const p = FS.cur(), x = mine().find(y => y.id === id); if (!x) return;
    UI.sheet(tx('delQ', x.name), '', [{ label: tx('cancel') }, { label: tx('del'), cls: 'danger', onClick: () => { p.pics = p.pics.filter(y => y.id !== id); FS.save(p); if (FS.view === 'lnpics') FS.render(); } }]);
  }

  Act['ln-start'] = el => start(el.dataset.id);
  Act['ln-pick'] = el => pick(+el.dataset.i);
  Act['ln-next'] = next;
  Act['ln-break'] = () => { if (g) { g.pause = true; redraw(); FS.el.scrollTop = 0; } };
  Act['ln-ready'] = () => { if (g) { g.pause = false; redraw(); aloud(); } };
  Act['ln-hub'] = () => FS.go('learn'); Act['ln-rest'] = () => FS.go('home');
  Act['ln-level'] = el => { const p = FS.cur(); p.lv = +el.dataset.i; FS.save(p); FS.render(); FS.el.querySelector(`[data-act=ln-level][data-i="${p.lv}"]`)?.focus({ preventScroll: true }); };
  Act['ln-auto'] = () => { const p = FS.cur(); p.lnAloud = !p.lnAloud; FS.save(p); FS.render(); FS.el.querySelector('[data-act=ln-auto]')?.focus({ preventScroll: true }); };
  Act['ln-add'] = addSheet; Act['ln-del'] = el => delSheet(el.dataset.id);
  return { hero, speech, view: v => ({ learn: hub, game, lnpics: pics })[v]?.(), get now() { return g; } };
})();
