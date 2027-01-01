/* Himmapod: "One small step" (loaded after finder.js). For ADHD, autism, intellectual disability, or a hard day: a big job becomes very small steps, and only ONE step is on the screen.
   State.stepJob = { id, name, goal, steps: [text], i, on }   the job that is not finished. It stays on this phone and waits on Today: "Go on". No points, no streak, no clock, no blame.
   Steps: the ready ones of LIST (no internet), or the AI (task "steps", after the yes for the AI). "Too hard" makes that one step smaller. SAFE jobs only: no medicine, gas, electricity, chemicals, roads. */
Object.assign(STR.en, {
  ft_one: 'One small step', ft_one_s: 'A big job, one small step at a time', osQ: 'What do you want to do?', osPh: 'Clean my room', osGo: 'Make it small', osReady: 'Or choose one', osWait: 'I am making small steps…', osOn: 'Go on: {x}', osOnS: 'Step {a} of {b}', osHere: 'Only this. Nothing else.', osDone: 'Done', osHard: 'Too hard', osSkip: 'Skip this', osSay: 'Say it', osStop: 'Stop for now', osOf: 'Step {a} of {b}',
  osKeep: 'I kept your place. We can go on later.', osEnd: 'You finished it: {x}', osEndS: 'You did it, one step at a time.', osHardOk: 'OK. Let us make it smaller.', osHardNo: 'That is okay. Do only a little of it, for one minute. Or skip it.', osNo: 'I do not make steps for this. Please ask someone you trust to help you.', osOwn: 'I cannot use the AI now. These steps fit every job.', osNew: 'A new job', osDrop: 'Delete this job', osStill: 'I am still here. No hurry.', osThrow: 'You have not finished “{x}”. Start a new one?', osThrowY: 'Start a new one', osFirst: 'We start very small. {x}',
});
Object.assign(Tiles.SET, { onestep: ['orange', '<path d="M4 19h5v-4h5v-4h5V7"/><path d="m16.500 9 2.500-2.500L21.500 9"/>'] });
const OneStep = {
  LIST: [
    ['room', '🧸', 'Clean my room', /\b(?:room|bedroom|tidy|toys)\b/, ['Stand up', 'Pick up one thing from the floor', 'Put it in its place', 'Pick up five more things', 'Put the clothes in the basket', 'Make the bed', 'Look around. Your room is better']],
    ['ready', '👟', 'Get ready to go out', /\b(?:ready|go out|going out|leave (?:the )?(?:house|home))\b/, ['Go to the bathroom', 'Put on your clothes', 'Take your bag', 'Take your keys and your phone', 'Put on your shoes', 'Go to the door']],
    ['home', '✏️', 'Do my homework', /\b(?:homework|study|studying|assignment)\b/, ['Sit down at the table', 'Open the book', 'Read only the first question', 'Write one word or number', 'Finish this one question', 'Do one more question', 'Close the book']],
    ['dish', '🧼', 'Wash the dishes', /\b(?:dish|dishes|kitchen)\b/, ['Go to the kitchen', 'Turn on the water', 'Wash one cup', 'Wash the plates', 'Wash the spoons and forks', 'Turn off the water', 'Dry your hands']],
    ['day', '🌅', 'Start my day', /\b(?:start my day|morning|get up|get out of bed|wake up)\b/, ['Sit up in bed', 'Put your feet on the floor', 'Drink some water', 'Wash your face', 'Put on your clothes', 'Eat something small']],
    ['wash', '👕', 'Wash my clothes', /\b(?:laundry|clothes)\b/, ['Get the basket', 'Put the clothes in the machine', 'Add the soap', 'Close the door', 'Press start']],
  ],
  ANY: ['Look at it for a moment', 'Choose one very small part', 'Do only this part', 'Breathe out slowly', 'Choose the next small part', 'Do this part', 'Stop and look at what you did'],
  NOT: /\b(?:medicines?|meds|medication|pills?|insulin|inject\w*|gas|electric\w*|socket|wires?|bleach|chemicals?|acid|drive|driving|cross (?:the |a )?(?:road|street)|knife|gun|fire|kill|die|hurt|suicide|cut myself|dose)\b/i,
  busy: false, mode: 'home', say: '', tok: 0, note: '', timer: 0,
  // The child can practise steps without replacing or advancing a saved task.
  setJob(value) {
    if (State.get()?.settings.kidLock) this.practice = value;
    else { State.get().stepJob = value; State.save(); }
  },
  job() { const j = State.get()?.settings.kidLock ? this.practice : State.get()?.stepJob; return j && Array.isArray(j.steps) && j.steps.length && j.i < j.steps.length ? j : null; },
  hear(s) {
    const D = '(?:do not|dont|cant|cannot) (?:know|see|find)? ?(?:where|how) to (?:start|begin)|(?:do not|dont) know what to do first|it is too (?:much|big|hard)|its too (?:much|big|hard)|cannot start|cant start'; let m;
    if ((m = new RegExp(`^(?:i (?:need|want|have|must|should|have got) to |i got to |we need to )(.{3,80}?),? (?:but |and )?(?:i )?(?:${D})$`).exec(s))) return { x: m[1] };
    if (new RegExp(`^(?:i )?(?:${D})$`).test(s) && !/^it/.test(s) || /^(?:(?:open |start |make |lets do |let us do )?one (?:small )?step(?: at a time)?|small steps|make it (?:small|smaller|easy|easier)|(?:help me|i need help)(?: to)? (?:start|begin|focus|concentrate)|i (?:cant|cannot|can not) (?:focus|concentrate|start))$/.test(s)) return { x: '' };
    if ((m = /^(?:can you |could you |please )?help me (?:to )?((?:clean|tidy|wash|pack|sort|organi[sz]e|do my homework|do the (?:dishes|laundry)|do my laundry|get ready|get up|get out of bed|make my bed|make the bed|start my day|finish my homework|study)\b.{0,60})$/.exec(s)) && !this.NOT.test(m[1])) return { x: m[1] };
    if ((m = /^(?:make|break|split|cut) (?:small steps (?:for|to) |down )?(.{3,60}?) (?:into|in) (?:small|easy|tiny|little) steps$/.exec(s))) return { x: m[1] }; if ((m = /^(?:make |give me )?small steps (?:for|to) (.{3,60})$/.exec(s))) return { x: m[1] }; return null;
  },
  go(x) { this.want = String(x || '').trim(); Fit.open('one'); },
  start() { this.tok++; this.mode = 'home'; this.busy = false; this.say = ''; const x = this.want || ''; this.want = ''; if (x === '>') this.on(); else if (x) this.make(x); else Fit.paint(); },
  stop() { this.practice = null; this.tok++; clearTimeout(this.timer); this.busy = false; if (this.mic && Mic.active) Mic.listen(); this.mic = false; if (Live.sink === this.sink) Live.sink = null; },
  voice(x) { if (x && !Quiet.on) Speech.nice(x, null, true); },
  /** gentle, one time for a step: nobody tapped for 4 minutes */
  wait() { clearTimeout(this.timer); this.timer = setTimeout(() => { if (Fit.isOpen() && Fit.view === 'one' && this.mode === 'go' && !document.hidden) { this.note = t('osStill'); Fit.paint(); this.voice(this.note); } }, 240000); },
  html() {
    const B = (...a) => Fit.btn(...a), j = this.job(); if (this.busy) return `${Fit.head(t('ft_one'))}<div class="fgnow">${Paper.art('🛋️', 170)}<b role="status">${h(t('osWait'))}</b></div>`;
    if (this.mode === 'end') return `${Fit.head(t('ft_one'))}<div class="fgnow">${Paper.art('🤩', 210)}<b dir="auto">${h(t('osEnd', { x: this.last || '' }))}</b><p>${h(t('osEndS'))}</p></div>${B('ft-back', t('ezBack'), '', 'y')}`;
    if (this.mode === 'go' && j) { const x = j.steps[j.i]; return `${Fit.head(j.name)}<div class="fgdots" role="img" aria-label="${h(t('osOf', { a: j.i + 1, b: j.steps.length }))}">${j.steps.map((_, i) => `<i class="${i < j.i ? 'd' : i === j.i ? 'n' : ''}"></i>`).join('')}</div>
      <div class="fgnow osnow" aria-live="polite">${Paper.art(this.pic(x), 170)}<b dir="auto">${h(x)}</b><p>${h(this.note || t('osHere'))}</p></div>${B('os-done', t('osDone'), '', 'y')}<div class="ft2">${B('os-hard', t('osHard'), '')}${B('os-say', t('osSay'), 'say')}</div><div class="ft2">${B('os-skip', t('osSkip'), '', 'q')}${B('os-stop', t('osStop'), '', 'q')}</div>`; }
    return `${Fit.head(t('ft_one'))}${j ? `<button type="button" class="ftr best" data-act="os-on">${Tiles.icon('onestep')}<span><b dir="auto">${h(t('osOn', { x: j.name }))}</b><small>${h(t('osOnS', { a: j.i + 1, b: j.steps.length }))}</small></span></button>` : ''}${this.say ? `<div class="fssay" role="status">${h(this.say)}</div>` : ''}<h2>${h(t('osQ'))}</h2><div class="fsask"><input class="input" id="osX" maxlength="100" dir="auto" autocomplete="off" enterkeyhint="go" placeholder="${h(t('osPh'))}" aria-label="${h(t('osQ'))}">${Mic.ok() ? `<button type="button" class="ftmic" data-act="os-mic" aria-label="${h(t('osSay'))}">${Fit.svg(Fit.I.mic)}</button>` : ''}</div>${B('os-make', t('osGo'), '', 'y')}<h2>${h(t('osReady'))}</h2><div class="fgg">${this.LIST.map(r => `<button type="button" class="fgc" data-act="os-pick" data-k="${r[0]}">${Paper.art(r[1], 84)}<b>${h(r[2])}</b></button>`).join('')}</div>${j ? B('os-drop', t('osDrop'), '', 'q') : ''}`;
  },
  WORDS: [[/dish|cup|plate|spoon|soap|water on|turn (?:on|off) the water|hands|face|clean/i, '🧼'], [/cloth|basket|shirt|machine/i, '👕'], [/drink|water/i, '🥤'], [/bed|pillow/i, '🌙'], [/table|sit|look at|look around|breathe|moment/i, '🛋️'], [/question|write|number|word/i, '✏️'], [/floor|toy|thing|place/i, '🧸'], [/keys|door|bag/i, '🎒']],
  pic(x) { return (this.WORDS.find(w => w[0].test(x)) || [0, Guide1.pic(x)])[1]; },
  set(name, goal, steps) { this.setJob({ id: uid(), name: P2.str(name, 50), goal: P2.str(goal, 160), steps: steps.slice(0, 14).map(x => P2.str(x, 90)), i: 0, on: todayKey() }); this.busy = false; this.mode = 'go'; this.note = ''; this.show(t('osFirst', { x: steps[0] + '.' })); },
  show(say) { Fit.paint(); Fit.el.scrollTop = 0; const j = this.job(); if (j) { this.voice(say || j.steps[j.i] + '.'); this.wait(); } },
  on() { if (!this.job()) { this.mode = 'home'; Fit.paint(); return; } this.mode = 'go'; this.note = ''; this.show(); },
  /** a job in the person's own words → small steps */
  async make(x) {
    x = String(x || '').trim().replace(/[.!?]+$/, '').slice(0, 160); if (x.length < 3) { $('#osX')?.focus(); return; } const j = this.job(); if (j && this.asked !== x) { const me0 = this.tok, ok = await UI.confirm(t('osThrow', { x: j.name }), '', t('osThrowY'), 'primary'); if (me0 !== this.tok || !Fit.isOpen()) return; if (!ok) { Fit.paint(); return; } this.asked = x; }
    const no = k => { this.busy = false; this.mode = 'home'; this.say = t(k); Fit.paint(); this.voice(this.say); }, name = x.charAt(0).toUpperCase() + x.slice(1, 50); if (Chat.isEmergency(x) || this.NOT.test(x)) return no('osNo');
    const s = Does.norm(x), r = this.LIST.find(l => Does.norm(l[2]) === s) || (s.split(' ').length < 7 ? this.LIST.find(l => l[3].test(s)) : null); if (r) return this.set(r[2], x, r[4]);
    const me = ++this.tok, own = () => { this.set(name, x, this.ANY); UI.toast(t('osOwn'), 5000); }; if (!isOnline()) return own(); const yes = await Agent.ensureConsent(); if (me !== this.tok) return; if (!yes) return own(); this.busy = true; Fit.paint(); this.voice(t('osWait'));
    try { if (await Agent.health() !== 'online') throw new Error('off'); const a = await Agent.call({ task: 'steps', goal: x, context: { lang: L() } }, 40000); if (me !== this.tok) return; if (!a.fits) return no('osNo'); this.set(a.name || name, x, P2.arr(a.steps)); } catch (e) { if (me === this.tok) own(); }
  },
  done(skip) { const j = this.job(); if (!j) return; j.i++; this.note = ''; if (j.i >= j.steps.length) { this.last = j.name; this.setJob(null); this.mode = 'end'; clearTimeout(this.timer); buzz([60, 60, 120]); Fit.paint(); Fit.el.scrollTop = 0; this.voice(`${t('osEnd', { x: this.last })}. ${t('osEndS')}`); return; } State.save(); buzz(skip ? 20 : [30, 50, 30]); Speech.stop(); this.show(); },
  /** only this step becomes smaller. One time for a step: then "do a little of it, or skip" */
  async hard() {
    const j = this.job(); if (!j || this.busy) return; Speech.stop(); const x = j.steps[j.i], id = j.id, i = j.i, soft = () => { this.busy = false; this.note = t('osHardNo'); Fit.paint(); this.voice(this.note); };
    if (P2.arr(j.small).includes(x) || j.steps.length > 13 || !isOnline() || !State.get().settings.aiConsent) return soft(); const me = ++this.tok; this.busy = true; Fit.paint(); this.voice(t('osHardOk'));
    try { const a = await Agent.call({ task: 'steps', goal: j.goal || j.name, step: x, context: { lang: L() } }, 40000), k = this.job(); if (me !== this.tok) return; const l = P2.arr(a.steps).map(y => P2.str(y, 90)).filter(Boolean).slice(0, 3); if (!a.fits || !l.length || !k || k.id !== id || k.i !== i) return soft(); k.steps.splice(i, 1, ...l); k.small = [...P2.arr(k.small), ...l].slice(-20); State.save(); this.busy = false; this.note = ''; this.show(); } catch (e) { if (me === this.tok) soft(); }
  },
  mic: false,
  listen() { if (Mic.active) { Mic.listen(); return; } Speech.stop(); const put = x => { const i = $('#osX'); if (i) i.value = x; }; this.sink = put; this.mic = true; Mic.listen(x => { this.mic = false; Live.sink = null; put(x); const m = this.hear(Does.tidy(Does.norm(x))); this.make(m?.x || x.replace(/^i (?:need|want|have) to /i, '')); }, () => { this.mic = false; Live.sink = null; $('[data-act=os-mic]')?.classList.remove('on'); }); Live.sink = Mic.active ? put : null; $('[data-act=os-mic]')?.classList.toggle('on', Mic.active); },
};
Fit.X.one = { title: () => t('ft_one'), html: () => OneStep.html(), start: () => OneStep.start(), stop: () => OneStep.stop(), awake: true, back() { if (OneStep.busy || OneStep.mode !== 'home') { OneStep.tok++; clearTimeout(OneStep.timer); Speech.stop(); OneStep.busy = false; OneStep.mode = 'home'; OneStep.say = ''; Fit.paint(); return true; } return false; } };
Fit.ALL.one = { icon: 'onestep', f: { adhd: 2, intellectual: 2, autism: 3 } };
Act['os-make'] = () => { if (Mic.active) Mic.listen(); OneStep.make($('#osX')?.value); }; Act['os-pick'] = el => { const r = OneStep.LIST.find(x => x[0] === el.dataset.k); if (r) OneStep.make(r[2]); }; Act['os-mic'] = () => OneStep.listen(); Act['os-on'] = () => OneStep.on();
Act['os-done'] = () => OneStep.done(); Act['os-skip'] = () => OneStep.done(true); Act['os-hard'] = () => OneStep.hard(); Act['os-say'] = () => { const j = OneStep.job(); if (j) Speech.nice(j.steps[j.i] + '.', null, true); }; Act['os-stop'] = () => { Fit.close(); if (!AskFit.locked()) UI.toast(t('osKeep'), 4500); UI.render(); };
Act['os-drop'] = () => { OneStep.setJob(null); Fit.paint(); }; Act['os-open'] = () => OneStep.go('>');
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'osX') { e.preventDefault(); Act['os-make'](); } });
Does.add({ id: 'one-step', g: 'help', name: 'One small step', say: 'I need to clean my room, but I don’t know where to start', re: /\bone small step\b/, bare: true, hear: s => OneStep.hear(s), run: d => OneStep.go(d?.x) });
/* Today: the job that waits */
{ const _r = UI.renderToday; UI.renderToday = function () { const x = _r.apply(this, arguments), j = OneStep.job(), e = $('#s-today .tdhello'); if (j && e && !Easy.sub && L() === 'en' && !window.Lock?.on) (e.parentElement.querySelector('.tdnext') || e).insertAdjacentHTML('afterend', `<section class="tdcard osday"><button type="button" class="tpt" data-act="os-open">${Tiles.icon('onestep')}<span><small>${h(t('osOnS', { a: j.i + 1, b: j.steps.length }))}</small><b dir="auto">${h(t('osOn', { x: j.name }))}</b></span></button></section>`); return x; }; }
