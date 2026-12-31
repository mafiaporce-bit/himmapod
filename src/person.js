/* Himmapod — the person: a simple profile page, and one page to change everything (small pages of Family, drawn by tiles.js).
   The same fields as before (name, age, emirate, needs) are saved, only with Save. Nothing new is stored or sent, and nothing shows on a locked phone.
   Autism has the infinity sign, not the puzzle piece, which many autistic people do not like. */
Object.assign(STR.en, {
  ppL_deafblind: 'Needs help to see and hear', ppL_adhd: 'Has ADHD', ppL_reading: 'Needs help with reading or writing', ppL_emotional: 'Needs emotional support',
  ppAdd: 'Add a person', ppEdit: 'Edit profile', ppEditB: 'Edit', ppName2: 'Name', ppAge2: 'Age', ppLives: 'Lives in', ppFits: 'What fits {name}? Tap one or more', ppFits0: 'What fits? Tap one or more', ppPic: 'Change picture',
  pp_autism: 'Autism', pp_mobility: 'Physical', pp_vision: 'Blind or low vision', pp_hearing: 'Deaf or hard of hearing', pp_intellectual: 'Intellectual', pp_speech: 'Speech', pp_chronic: 'Health', pp_other: 'Other', pp_deafblind: 'Deaf-blind', pp_adhd: 'ADHD', pp_reading: 'Reading or writing', pp_emotional: 'Emotional',
  ppL_autism: 'Has autism', ppL_mobility: 'Needs help to move', ppL_vision: 'Needs help to see', ppL_hearing: 'Needs help to hear', ppL_intellectual: 'Needs help with learning', ppL_speech: 'Needs help with speaking', ppL_chronic: 'Has a long-term health condition', ppL_other: 'Has other needs',
});
Object.entries({
  en: ['{n} years old', '1 year old', 'Their name', 'What should Himma know?', 'Tap all that fit. It helps her choose the right places and benefits.', 'Younger', 'Older', 'Your star'],
  ar: ['العمر {n}', 'العمر سنة واحدة', 'الاسم', 'ماذا يجب أن تعرف همّة؟', 'اختر كل ما يناسب. هذا يساعدها على اختيار الأماكن والمزايا المناسبة.', 'أصغر', 'أكبر', 'نجمتكم'],
  ur: ['عمر {n} سال', 'عمر 1 سال', 'نام', 'ہمّہ کو کیا معلوم ہونا چاہیے؟', 'جو بھی ٹھیک ہو اسے چنیں۔ اس سے صحیح جگہیں اور سہولتیں ملتی ہیں۔', 'کم', 'زیادہ', 'آپ کا ستارہ'],
  hi: ['{n} साल', '1 साल', 'नाम', 'हिम्मा को क्या पता होना चाहिए?', 'जो भी सही हो उसे चुनें। इससे सही जगहें और लाभ चुनने में मदद मिलती है।', 'कम', 'ज़्यादा', 'आपका सितारा'],
  tl: ['{n} taong gulang', '1 taong gulang', 'Pangalan', 'Ano ang dapat malaman ni Himma?', 'Piliin ang lahat ng tama. Nakakatulong ito sa tamang lugar at benepisyo.', 'Mas bata', 'Mas matanda', 'Ang iyong bituin'],
  ml: ['{n} വയസ്സ്', '1 വയസ്സ്', 'പേര്', 'ഹിമ്മ എന്തൊക്കെ അറിയണം?', 'ശരിയായവയെല്ലാം തിരഞ്ഞെടുക്കൂ. ശരിയായ സ്ഥലങ്ങളും ആനുകൂല്യങ്ങളും കണ്ടെത്താൻ സഹായിക്കും.', 'കുറയ്ക്കുക', 'കൂട്ടുക', 'നിങ്ങളുടെ നക്ഷത്രം'],
}).forEach(([l, x]) => ['ppYears', 'ppYear1', 'ppNoName', 'ppKnow', 'ppKnowS', 'ppLess', 'ppMore', 'ppTitle'].forEach((k, i) => { STR[l][k] = x[i]; }));

Object.assign(STR.ur, { agOwner: 'صرف ایپ کے مالک کے لیے' }); Object.assign(STR.hi, { agOwner: 'केवल ऐप मालिक के लिए' }); Object.assign(STR.tl, { agOwner: 'Para lang sa may-ari ng app' }); Object.assign(STR.ml, { agOwner: 'ആപ്പ് ഉടമയ്ക്ക് മാത്രം' });

const Person = {
  ORDER: NEEDS, draft: null,
  /** the round picture: the chosen character, or in the Aurora style the light ball or the first letter of the name */
  face() {
    if (document.documentElement.dataset.style === 'aurora') { const f = typeof Style !== 'undefined' && typeof Style.orb === 'function' ? `<img src="${h(Style.orb(Style.light))}" alt="" aria-hidden="true">` : ''; const n = State.get().person.name.trim(); if (f) return f; if (n) return `<span aria-hidden="true">${h([...n][0].toUpperCase())}</span>`; }
    return Look.key === 'star' ? `<img src="${LOGO_FULL}" alt="" aria-hidden="true">` : Look.face(Look.key);
  },
  ageLine(a) { const x = latin(String(a || '').trim()), n = parseInt(x, 10); return !x || x === '0' ? '' : /^\d+$/.test(x) ? n === 1 ? t('ppYear1') : t('ppYears', { n }) : String(a); },
  page() {
    const P = State.get().person, row = (icon, text) => text ? `<li class="pprow">${Tiles.icon(icon)}<b dir="auto">${h(text)}</b></li>` : '';
    return `<div class="tlbig">${this.face()}</div><h2 class="ppnm" dir="auto">${h(P.name || t('personCard'))}</h2><ul class="pprows">${row('age', this.ageLine(P.age))}${row('home', emName(P.emirate))}${this.ORDER.filter(n => P.needs.includes(n)).map(n => row(n, Tiles.tx('ppL_' + n, 'need_' + n))).join('')}</ul>
      <button class="btn block primary ppgo" data-act="edit-person">${h(Tiles.tx('ppEditB', 'ezEdit'))}</button>`;
  },
  fresh() { const P = State.get().person; return { name: P.name || '', age: String(P.age || ''), emirate: P.emirate, needs: [...P.needs] }; },
  ask() { const n = this.draft.name.trim(), en = !!STR[L()].ppFits; return en ? n ? t('ppFits', { name: n }) : t('ppFits0') : t('ppKnow'); },
  form() {
    const d = this.draft || (this.draft = this.fresh());
    return `<div id="ppForm" data-l="${L()}"><label class="ppf"><small>${h(Tiles.tx('ppName2', 'personName'))}</small><input id="ppName" value="${h(d.name)}" maxlength="40" dir="auto" autocomplete="off"></label>
      <div class="ppduo"><label class="ppf"><small>${h(Tiles.tx('ppAge2', 'personAge'))}</small><input id="ppAge" inputmode="numeric" maxlength="3" value="${h(d.age)}" autocomplete="off"></label>
      <label class="ppf"><small>${h(Tiles.tx('ppLives', 'emirate'))}</small><select id="ppEm">${EMIRATES.map(e => `<option value="${e}" ${d.emirate === e ? 'selected' : ''}>${h(emName(e))}</option>`).join('')}</select></label></div>
      <h2 class="ppq" id="ppQ" dir="auto">${h(this.ask())}</h2>
      <div class="ppgrid" id="ppNeeds" role="group" aria-labelledby="ppQ">${this.tiles(d.needs)}</div>
      ${document.documentElement.dataset.style === 'aurora' ? '' : `<button type="button" class="pppic" data-act="look-open"><i class="ppmini">${this.face()}</i><span>${h(Tiles.tx('ppPic', 'lkB'))}</span>${ICON.chev}</button>`}
      <button class="btn block primary ppgo" data-act="person-save">${h(t('save'))}</button></div>`;
  },
  tiles(on) { return this.ORDER.map(n => `<button type="button" class="ppt ${on.includes(n) ? 'on' : ''}" data-n="${n}" aria-pressed="${on.includes(n)}"><span>${Tiles.icon(n)}<em aria-hidden="true">${ICON.check}</em></span><b>${h(Tiles.tx('pp_' + n, 'need_' + n))}</b></button>`).join(''); },
  wire() {
    const d = this.draft; $('#ppName').addEventListener('input', e => { d.name = e.target.value; $('#ppQ').textContent = this.ask(); }); $('#ppAge').addEventListener('input', e => { d.age = e.target.value; }); $('#ppEm').addEventListener('change', e => { d.emirate = e.target.value; });
    $$('#ppNeeds .ppt').forEach(b => b.addEventListener('click', () => { const on = !b.classList.contains('on'), n = b.dataset.n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); d.needs = on ? [...d.needs, n] : d.needs.filter(x => x !== n); }));
  },
  open() {
    if (window.Lock?.on) return; if (UI.sheetOpen) UI.closeSheet(); if (UI.tab !== 'family') UI.go('family'); if (Easy.sub === 'person-edit') return;
    this.draft = this.fresh(); Easy.PARENT['person-edit'] = Easy.sub; Easy.open('person-edit');
  },
  save() {
    const d = this.draft; if (!d || window.Lock?.on) return; const P = State.get().person;
    P.name = d.name.trim().slice(0, 40); P.age = d.age.trim().slice(0, 3); P.emirate = d.emirate; P.needs = NEEDS.filter(n => d.needs.includes(n)); State.save(); this.draft = null;
    if (Easy.PARENT['person-edit'] || !P.name) Easy.back(); else { Easy.sub = 'person'; UI.render(); scrollTo(0, 0); }   // a new person: straight to the profile, and Back goes to Family
    UI.toast(t('saved'));
  },
};
Act['edit-person'] = () => Person.open(); Act['person-save'] = () => Person.save();
/* a new character: also in the round pictures of the person */
{ const _s = Look.set; Look.set = function () { const r = _s.apply(this, arguments); $$('.tlme,.tlbig,.ppmini').forEach(e => { e.innerHTML = Person.face(); }); return r; }; }
