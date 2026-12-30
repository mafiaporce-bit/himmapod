/* Himmapod — the page about the person. They are the star: their name shines in a small night sky, and every need that is chosen
   becomes a light around them. The same fields as before (name, age, emirate, needs) are saved, only with Save. All of it stays as it was: nothing new is stored or sent.
   Autism has the infinity sign, not the puzzle piece, which many autistic people do not like. */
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
  PIC: {
    mobility: '<circle cx="10" cy="4.300" r="1.900"/><path d="M10 7.500v6h5.200l2.600 5.200"/><path d="M10 10.200h4.200M8 10.800a5.300 5.300 0 1 0 6.300 7.200"/>',
    vision: '<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    hearing: '<path d="M7 9.200a5.200 5.200 0 0 1 10.400 0c0 3.600-3.600 4.200-3.600 7.400a3 3 0 0 1-5.600 1.500"/><path d="M10 9.500a2.200 2.200 0 0 1 4.400 0c0 1.500-1.700 1.800-1.700 3.300"/>',
    autism: '<path d="M12 12c-1.900-2.900-3.500-4.300-5.500-4.300a4.300 4.300 0 0 0 0 8.600c2 0 3.600-1.400 5.500-4.300s3.500-4.300 5.500-4.300a4.300 4.300 0 0 1 0 8.600c-2 0-3.600-1.400-5.500-4.300z"/>',
    intellectual: '<path d="M12 6.500C10 5 7 4.500 3.500 4.800v13c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700v-13C17 4.500 14 5 12 6.500zM12 6.500v13"/>',
    speech: '<path d="M4 5h16a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 20 16h-8l-5 4v-4H4a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 4 5z"/><path d="M7.500 10.500h.01M12 10.500h.01M16.500 10.500h.01" stroke-width="2.600"/>',
    chronic: '<path d="M12 20S3 14.800 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300C21 14.800 12 20 12 20z"/><path d="M6.500 11.500H10l1.300-2.500 2 5 1.200-2.500h3"/>',
    other: '<path d="M12 5v14M5 12h14"/>',
  },
  /* places of the lights around the star, in % of the sky: near the top corners first */
  SPOT: [[17, 30], [83, 30], [11, 62], [89, 62], [30, 13], [70, 13], [25, 84], [75, 84]],
  pic(n) { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${this.PIC[n]}</svg>`; },
  sky() {
    const name = $('#ppName').value.trim(), age = parseInt(latin($('#ppAge').value), 10), on = $$('#ppNeeds .on').map(b => b.dataset.n);
    $('#ppSkyName').textContent = name || t('ppNoName'); $('#ppSkyName').classList.toggle('empty', !name);
    $('#ppSkyLine').textContent = [age > 0 ? age === 1 ? t('ppYear1') : t('ppYears', { n: age }) : '', emName($('#ppEm').value)].filter(Boolean).join(' · ');
    const box = $('#ppLights'); $$('i', box).forEach(i => { if (!on.includes(i.dataset.n)) i.remove(); });
    on.forEach(n => { if (box.querySelector(`[data-n=${n}]`)) return; const used = $$('i', box).map(i => +i.dataset.s), s = this.SPOT.findIndex((x, i) => !used.includes(i)); box.insertAdjacentHTML('beforeend', `<i class="ppl ppc-${n}" data-n="${n}" data-s="${s}" style="left:${this.SPOT[s][0]}%;top:${this.SPOT[s][1]}%">${this.pic(n)}</i>`); });
  },
  open() {
    const P = State.get().person, needs = new Set(P.needs), k = Look.key;
    UI.sheet(t('ppTitle'), `<div class="ppsky" aria-hidden="true"><div id="ppLights"></div><span class="ppstar">${Look.face(k)}</span><b id="ppSkyName" dir="auto"></b><span id="ppSkyLine" dir="auto"></span></div>
      <div class="field"><label for="ppName">${h(t('personName'))}</label><input class="input ppname" id="ppName" value="${h(P.name)}" maxlength="40" dir="auto" autocomplete="off"></div>
      <div class="ppduo"><div class="field"><label for="ppAge">${h(t('personAge'))}</label><div class="ppage"><button type="button" data-d="-1" aria-label="${h(t('ppLess'))}">−</button><input id="ppAge" inputmode="numeric" maxlength="3" value="${h(P.age)}"><button type="button" data-d="1" aria-label="${h(t('ppMore'))}">+</button></div></div>
      <div class="field"><label for="ppEm">${h(t('emirate'))}</label><select class="input" id="ppEm">${EMIRATES.map(e => `<option value="${e}" ${P.emirate === e ? 'selected' : ''}>${h(emName(e))}</option>`).join('')}</select></div></div>
      <h3 class="ppq">${h(t('ppKnow'))}</h3><p class="small ppqs">${h(t('ppKnowS'))}</p>
      <div class="ppgrid" id="ppNeeds" role="group" aria-label="${h(t('ppKnow'))}">${NEEDS.map(n => `<button type="button" class="ppn ppc-${n} ${needs.has(n) ? 'on' : ''}" data-n="${n}" aria-pressed="${needs.has(n)}"><i>${this.pic(n)}</i><span>${h(t('need_' + n))}</span><em>${ICON.check}</em></button>`).join('')}</div>`,
      [{ label: t('cancel') }, { label: t('save'), cls: 'primary', onClick: () => { P.name = $('#ppName').value.trim().slice(0, 40); P.age = $('#ppAge').value.trim().slice(0, 3); P.emirate = $('#ppEm').value; P.needs = $$('#ppNeeds .on').map(b => b.dataset.n); State.save(); UI.render(); UI.toast(t('saved')); } }]);
    $$('#ppNeeds .ppn').forEach(b => b.addEventListener('click', () => { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); this.sky(); }));
    $$('.ppage button').forEach(b => b.addEventListener('click', () => { const i = $('#ppAge'), v = parseInt(latin(i.value), 10) || 0; i.value = Math.max(0, Math.min(120, v + +b.dataset.d)) || ''; this.sky(); }));
    ['#ppName', '#ppAge', '#ppEm'].forEach(q => $(q).addEventListener('input', () => this.sky())); this.sky();
  },
};
Act['edit-person'] = () => Person.open();
