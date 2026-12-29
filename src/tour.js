/* Himmapod — Judges' tour: a short guided walk through the app, one highlighted part at a time.
   It only moves between screens and points at things: it never changes the family's data.
   From the welcome screen it first loads the made-up demo family. */
Object.assign(STR.en, {
  tourBtn: 'Judges\' tour', tourSub: 'A 1-minute guided look at Himmapod',
  tourNext: 'Next', tourBack: 'Back', tourEnd: 'End tour', tourDone: 'Finish', tourTryJob: 'Try the demo job', tourStep: '{n} of {all}',
  tour1T: 'Meet Himmapod', tour1: 'An AI agent for People of Determination and their families in the UAE. The Today screen shows only what matters now.',
  tour2T: 'Talk', tour2: 'Speak or type. Himmapod answers in simple words, in six languages, and can read everything aloud.',
  tour3T: 'Read a letter', tour3: 'Take a photo of a school or hospital letter. Himmapod explains it in plain words and turns dates into reminders.',
  tour4T: 'Give Himmapod a job', tour4: 'This is the agent. Give it a goal: it plans, looks at the family\'s plan, does the small things, and asks before any big change. Every step shows why.',
  tour5T: 'Family Support', tour5: 'Picture routines with a calm Child View, home activities, and notes for appointments. Saved only on this phone.',
  tour6T: 'Emergency card', tour6: 'One tap for 998 and an emergency card with a QR code. Medical details never go to the AI.',
  tour7T: 'Parking Finder', tour7: 'The nearest accessible parking, on a map and a list. One tap opens the navigation. Families add places and check them.',
  tour8T: 'Private by design', tour8: 'The family\'s data stays on the phone. The AI only sees what it needs, after the family agrees, and never medicine names or phone numbers.\n\nEvery star shines differently.',
});
Object.assign(STR.ar, {
  tourBtn: 'جولة للحكّام', tourSub: 'نظرة موجّهة على همّة في دقيقة واحدة',
  tourNext: 'التالي', tourBack: 'رجوع', tourEnd: 'إنهاء الجولة', tourDone: 'انتهى', tourTryJob: 'جرّب المهمة التجريبية', tourStep: '{n} من {all}',
  tour1T: 'تعرّف على همّة', tour1: 'مساعد ذكي لأصحاب الهمم وعائلاتهم في الإمارات. تعرض شاشة اليوم ما يهم الآن فقط.',
  tour2T: 'تحدّث', tour2: 'تكلّم أو اكتب. يجيب همّة بكلمات بسيطة، بست لغات، ويمكنه قراءة كل شيء بصوت عالٍ.',
  tour3T: 'اقرأ رسالة', tour3: 'صوّر رسالة من المدرسة أو المستشفى. يشرحها همّة بكلمات بسيطة ويحوّل التواريخ إلى تذكيرات.',
  tour4T: 'أعطِ همّة مهمة', tour4: 'هذا هو المساعد. أعطه هدفاً: يخطط، وينظر في خطة العائلة، وينجز الأمور الصغيرة، ويسأل قبل أي تغيير كبير. كل خطوة تُظهر السبب.',
  tour5T: 'دعم الأسرة', tour5: 'روتين بالصور مع عرض هادئ للطفل، وأنشطة في البيت، وملاحظات للمواعيد. يُحفظ على هذا الهاتف فقط.',
  tour6T: 'بطاقة الطوارئ', tour6: 'ضغطة واحدة للاتصال بـ998 وبطاقة طوارئ برمز QR. لا تُرسل التفاصيل الطبية إلى المساعد الذكي أبداً.',
  tour7T: 'الباحث عن المواقف', tour7: 'أقرب مواقف أصحاب الهمم على الخريطة وفي قائمة. نقرة واحدة تفتح الملاحة. والعائلات تضيف المواقف وتتحقق منها.',
  tour8T: 'الخصوصية أولاً', tour8: 'تبقى بيانات العائلة على الهاتف. لا يرى المساعد الذكي إلا ما يحتاجه، بعد موافقة العائلة، ولا يرى أسماء الأدوية أو أرقام الهواتف أبداً.\n\nكل نجمة تلمع بطريقتها.',
});

const Tour = {
  el: null, i: 0,
  STEPS: [
    { tab: 'today', sel: null, k: 1 },
    { tab: 'today', sel: '.tab.mid', k: 2 },
    { tab: 'ask', sel: '#ezActs [data-act=read-letter], .ezq [data-act=read-letter]', k: 3 },
    { tab: 'ask', sel: '#ezActs [data-act=ms-new], .ezq [data-act=ms-new]', k: 4 },
    { tab: 'services', sel: '#s-services [data-act=fs-open]', k: 5 },
    { tab: 'today', sel: '#s-today [data-act=open-ecard]', k: 6 },
    { tab: 'services', sel: '#s-services [data-act=pk-open]', k: 7 },
    { tab: 'today', sel: null, k: 8, last: true },
  ],
  isOpen() { return !!(this.el && this.el.classList.contains('show')); },
  start() {
    if (!State.get().onboarded) { Act['ob-demo'](); setTimeout(() => this.start(), 450); return; }
    if (UI.sheetOpen) UI.closeSheet();
    [typeof Board !== 'undefined' && Board, typeof CMap !== 'undefined' && CMap, Park, typeof FS !== 'undefined' && FS].forEach(o => { try { if (o && o.isOpen && o.isOpen()) o.close(); } catch (e) { } });
    if (!this.el) {
      const d = document.createElement('div'); d.id = 'tour'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'tourT');
      d.innerHTML = '<div class="tspot" aria-hidden="true"></div><div class="tcard" tabindex="-1"></div>'; document.body.appendChild(d); this.el = d;
      window.addEventListener('resize', () => { if (this.isOpen()) this.place(); });
    }
    this.el.classList.add('show'); document.body.classList.add('touring'); this.i = 0; this.show();
  },
  end() { if (!this.el) return; this.el.classList.remove('show'); document.body.classList.remove('touring'); $$('.tour-on').forEach(x => x.classList.remove('tour-on')); UI.go('today'); window.scrollTo(0, 0); },
  go(n) { this.i = Math.max(0, Math.min(this.STEPS.length - 1, n)); this.show(); },
  target() { const s = this.STEPS[this.i]; return s.sel ? $(s.sel) : null; },
  show() {
    const s = this.STEPS[this.i]; if (UI.tab !== s.tab) UI.go(s.tab);
    $$('.tour-on').forEach(x => x.classList.remove('tour-on'));
    const all = this.STEPS.length; const card = this.el.querySelector('.tcard');
    card.innerHTML = `<span class="tstep">${h(t('tourStep', { n: this.i + 1, all }))}</span><h2 id="tourT">${h(t('tour' + s.k + 'T'))}</h2><p>${h(t('tour' + s.k)).replace(/\n/g, '<br>')}</p>
      <div class="tbtns">${this.i > 0 ? `<button class="btn" data-tour="back">${h(t('tourBack'))}</button>` : `<button class="btn" data-tour="end">${h(t('tourEnd'))}</button>`}
      ${s.last ? `<button class="btn" data-tour="job">${h(t('tourTryJob'))}</button><button class="btn primary" data-tour="end">${h(t('tourDone'))}</button>` : `<button class="btn primary" data-tour="next">${h(t('tourNext'))}</button>`}</div>
      ${!s.last && this.i > 0 ? `<button class="link tskip" data-tour="end">${h(t('tourEnd'))}</button>` : ''}`;
    card.querySelectorAll('[data-tour]').forEach(b => b.addEventListener('click', () => this.act(b.dataset.tour)));
    // wait for the screen to draw, then point at the part
    setTimeout(() => { const el = this.target(); if (el) { el.classList.add('tour-on'); el.scrollIntoView({ block: 'center', behavior: 'auto' }); } this.place(); try { card.focus({ preventScroll: true }); } catch (e) { } }, 120);
  },
  place() {
    const spot = this.el.querySelector('.tspot'); const card = this.el.querySelector('.tcard'); const el = this.target();
    if (!el) { spot.style.display = 'none'; this.el.classList.add('center'); card.style.top = ''; card.style.bottom = ''; return; }
    this.el.classList.remove('center'); const r = el.getBoundingClientRect(); const pad = 8;
    Object.assign(spot.style, { display: 'block', left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
    const below = r.top + r.height / 2 < innerHeight / 2;   // the card goes on the free side
    card.style.top = below ? `${Math.min(innerHeight - card.offsetHeight - 12, r.bottom + 18)}px` : '';
    card.style.bottom = below ? '' : `${Math.max(12, innerHeight - r.top + 18)}px`;
  },
  act(a) {
    if (a === 'next') this.go(this.i + 1);
    else if (a === 'back') this.go(this.i - 1);
    else if (a === 'end') this.end();
    else if (a === 'job') { this.end(); UI.go('ask'); setTimeout(() => { Mission.newSheet(); }, 200); }
  },
};
Act['tour-start'] = () => Tour.start();
document.addEventListener('keydown', e => {
  if (!Tour.isOpen()) return;
  if (e.key === 'Escape') { e.preventDefault(); Tour.end(); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const fwd = (e.key === 'ArrowRight') !== (document.dir === 'rtl'); e.preventDefault(); Tour.go(Tour.i + (fwd ? 1 : -1)); }
  else if (e.key === 'Tab') { const f = [...Tour.el.querySelectorAll('button')]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
});
/* where it starts: the welcome screen, and the Family tab */
{ const _r = Onboard.render; Onboard.render = function () { _r.apply(this, arguments); if (this.step !== 0) return; const demo = $('#onboard [data-act=ob-demo]'); if (demo && !$('#onboard [data-act=tour-start]')) demo.insertAdjacentHTML('afterend', `<button class="btn block" data-act="tour-start" style="margin-top:8px">🎬 <span>${h(t('tourBtn'))}</span></button>`); }; }
{ const _f = UI.renderFamily; UI.renderFamily = function () { _f.apply(this, arguments); const first = $('#s-family .list'); if (first) first.insertAdjacentHTML('beforebegin', `<div class="list tourentry">${this.item({ act: 'tour-start', icon: '<span class="fsemoji" aria-hidden="true">🎬</span>', cls: 'fsic', title: t('tourBtn'), sub: h(t('tourSub')), end: ICON.chev })}</div>`); }; }
