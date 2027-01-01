/* Himmapod: "Find it" (loaded after mem.js). For people who are blind or have low vision: the camera looks for one thing at home, and she says where it is, step by step.
   Small photos (640 px) go to the AI, one after the other: a new one only when she has finished talking and the picture has changed, at most LOOKS, then she asks "Shall I go on?".
   They are never kept. First a clear sentence and a yes (settings.findOk), then the question about the AI.
   Honest: she says only what the last photo shows. She cannot feel the hand, and never says "you are touching it" or "the way is safe". A sharp or hot thing next to it: she stops guiding.
   Never searched: medicine, people, animals (SKIP here, and again on the server: task "find" in agent.mjs). A place the person told her (Mem.place) is said first. */
Object.assign(STR.en, {
  ft_find: 'Find it', ft_find_s: 'The camera looks for your keys, glasses…', fiQ: 'What are you looking for?', fiPh: 'My keys', fiGo: 'Find it', fiMic: 'Say it',
  fiFirstT: 'I look with your camera', fiFirst: 'While I look, small photos go to the AI, one every few seconds. I do not keep them. Please do not point at people, bank cards or medicine. I can be wrong. Never use me to walk outside.', fiOk: 'OK, start',
  fiStart: 'I am looking for: {x}. Turn slowly.', fiTold: 'You told me: {x}. Let us look there first.', fiNot: 'Not here. Turn a little more.', fiNot2: 'I do not see it yet. Turn slowly.', fiStill: 'Move the phone slowly.', fiDark: 'It is too dark. Please turn on a light.', fiSee: 'I see it: {x}.', fiMaybe: 'I think this is it.',
  fiL: 'to the left', fiR: 'to the right', fiU: 'up', fiD: 'down', fiMove: 'Move the phone {a}.', fiMove2: 'Move the phone {a} and {b}.', fiABit: 'a little {x}',
  fiClose: 'It is right in front of the phone, very near.', fiArm: 'It is in front of you, about one arm away.', fiFar: 'It is in front of you, but further away. Feel the way with your hand or your stick.', fiAhead: 'It is in front of you.', fiTouch: 'I cannot feel what you touch. Tap “I have it” when you hold it.',
  fiCare: 'Careful. Something there could hurt your hand. Please do not reach for it. Ask someone to help.', fiHave: 'I have it', fiStop: 'Stop', fiMore: 'Keep looking', fiMany: 'I looked many times. Shall I go on?', fiLost: 'Now I do not see it. Go back slowly.',
  fiGot: 'Good. You found it.', fiGotQ: 'Shall I remember the place?', fiGotY: 'Yes, remember it', fiAgain: 'Find something else', fiMem: 'My {x}: {w}', fiSkip: 'I do not look for medicine or people. Please ask someone you trust.', fiNote: 'I can be wrong. I do not keep the photos.', fiNoCam: 'I cannot open the camera. Please allow it, then try again.', fiPause: 'I stopped. Shall I go on?',
});
Object.assign(Tiles.SET, { finder: ['green', '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5.500 5.500M10.500 8v5M8 10.500h5"/>'] });
const Finder = {
  LOOKS: 20, thing: '', step: 'pick', say: '', where: '', n: 0, tok: 0, busy: false, found: false, told: false, stream: null, timer: 0, last: null, miss: 0, care: false, t0: 0, x: 50, y: 50,
  SKIP: /\b(?:medicines?|medications?|meds|pills?|insulin|inhaler|syrup|tablets? for|drugs?|person|people|man|woman|boy|girl|baby|child|kids?|mother|father|mom|mum|dad|wife|husband|brother|sister|son|daughter|friend|doctor|nurse|police|cat|dog)\b/i,
  COMMON: ['keys', 'glasses', 'wallet', 'shoes', 'cup', 'remote', 'bag', 'white cane'],
  hear(s) {
    // Only a named object can start a camera search. A schedule, address,
    // person or medical question must keep its existing local route.
    if (window.HandsFree?.on()) {
      const ask = /^(?:(?:can|could|will|would) you |please |help me |tell me |show me )*(?:where (?:is|are|did i (?:put|leave))|wheres|find|look for|search for|locate|i (?:cant find|cannot find|lost|have lost|am looking for)) (?:my|our|the) (.+?)$/.exec(s);
      if (ask) {
        const x = ask[1].replace(/(?: (?:please|for me|now|again))+$/, '');
        const things = new RegExp('^(?:(?:black|white|grey|gray|red|blue|green|yellow|pink|small|big|mobile|cell|phone|laptop|car|house|front door|tv|walking|usb|power|wireless|reading|silver|gold|brown|school) ){0,3}(?:' + Mem.THINGS + '|chargers?|charging cable|charging cord|power bank|adapter|mobile phone|phone|mobile|computer|mouse|keyboard|wheelchair|wheel chair|scooter|rollator|guide cane|headset|earrings?|pencil case|lunch bag|uniform|water flask|flask|mug|sandwich|apple|teddy bear|jewellery|jewelry|clothes|raincoat|coat|t shirt|shampoo|brush|bowl|airpods|spectacles|slipper|sandals?|boot|boots|passport holder|bottle cap|hat|switch|vacuum cleaner|vacuum)$');
        if (things.test(x)) return { x };
      }
    }
    const m = new RegExp(`^(?:(?:can|could|will) you |please )?(?:(?:help me )?(?:to )?(?:find|look for|search for|locate|get)|i (?:lost|have lost|cannot find|cant find|can not find|dont find|am looking for|need to find)|find) (?:my|the|a|an|our) (${Mem.THINGS})(?: (?:please|for me|again|now))*$`).exec(s); if (m) return { x: m[1] };
    return /^(?:find it|help me (?:to )?find (?:something|a thing|it|things)|find (?:something|my things)|i lost something|look for something)$/.test(s) ? { x: '' } : null;
  },
  /** from a sentence or a button. Without a thing: the page asks */
  go(x) { this.want = String(x || '').trim(); Fit.open('find'); },
  start() { const x = this.want || ''; this.want = ''; this.halt(); this.thing = x; this.step = 'pick'; this.say = this.where = ''; if (x) this.begin(x); else { Fit.paint(); this.voice(t('fiQ')); } },
  stop() { this.halt(); this.step = 'pick'; if (this.mic && Mic.active) Mic.listen(); this.mic = false; if (Live.sink === this.sink) Live.sink = null; this.thing = this.where = ''; this.last = null; },
  halt() { this.tok++; clearTimeout(this.timer); this.stream?.getTracks().forEach(x => x.stop()); this.stream = null; this.busy = false; },
  voice(x) { if (x) Speech.nice(x, null, true); },
  tell(x, quiet) { this.say = x; const e = $('#fiSay'); if (e) e.textContent = x; if (!quiet) this.voice(x); },
  html() {
    const S = State.get().settings, B = (...a) => Fit.btn(...a); if (this.step === 'first') return `${Fit.head(t('ft_find'))}<div class="fscard"><h2>${h(t('fiFirstT'))}</h2><p>${h(t('fiFirst'))}</p></div>${B('fi-ok', t('fiOk'), '', 'y')}`;
    if (this.step === 'pick') return `${Fit.head(t('ft_find'))}<h2>${h(t('fiQ'))}</h2><div class="fsask"><input class="input" id="fiX" maxlength="40" dir="auto" autocomplete="off" enterkeyhint="go" placeholder="${h(t('fiPh'))}" aria-label="${h(t('fiQ'))}">${Mic.ok() ? `<button type="button" class="ftmic" data-act="fi-mic" aria-label="${h(t('fiMic'))}">${Fit.svg(Fit.I.mic)}</button>` : ''}</div>${this.say ? `<div class="fssay" id="fiSay" role="status">${h(this.say)}</div>` : ''}${B('fi-go', t('fiGo'), 'cam', 'y')}<div class="fig">${this.COMMON.map(k => `<button type="button" data-act="fi-pick" data-v="${h(k)}">${h(k.charAt(0).toUpperCase() + k.slice(1))}</button>`).join('')}</div><p class="ftn">${h(t('fiNote'))}</p>`;
    if (this.step === 'got') return `${Fit.head(t('ft_find'))}<div class="fgnow">${Paper.art('🤩', 170)}<b>${h(t('fiGot'))}</b></div>${this.where ? `<div class="fssay" id="fiSay" role="status">${h(t('fiGotQ'))}\n“${h(this.placeText())}”</div>${B('fi-keep', t('fiGotY'), '', 'y')}` : ''}${B('fi-new', t('fiAgain'), '', this.where ? 'q' : 'y')}`;
    const ask = this.step === 'ask'; return `${Fit.head(this.thing.charAt(0).toUpperCase() + this.thing.slice(1))}${ask ? '' : '<div class="fscam fic" id="fsCam"><video id="fsVid" playsinline muted autoplay aria-hidden="true"></video><i class="fiaim" aria-hidden="true"></i><i class="fidot" hidden aria-hidden="true"></i></div>'}<div class="fssay" id="fiSay" role="status" dir="auto">${h(this.say)}</div>${ask ? B('fi-more', t('fiMore'), 'cam', 'y') + (this.care ? B('ft-back', t('fiStop'), '', 'q') : `<div class="ft2">${B('fi-have', t('fiHave'), '')}${B('ft-back', t('fiStop'), '')}</div>`) : B('fi-have', t('fiHave'), '', 'y') + B('ft-back', t('fiStop'), '', 'q')}`;
  },
  /** the thing in the photo → what to do with the phone. The camera at the back is no mirror: left in the photo = left for the person */
  guide(r) {
    const dx = r.x - 50, dy = r.y - 50, a = Math.abs(dx), b = Math.abs(dy), X = dx < 0 ? t('fiL') : t('fiR'), Y = dy < 0 ? t('fiU') : t('fiD'), few = (w, v) => v < 30 ? t('fiABit', { x: w }) : w, sx = a >= 15, sy = b >= 19;
    if (sx && sy) return { mid: false, text: t('fiMove2', { a: few(X, a), b: few(Y, b) }) }; if (sx || sy) return { mid: false, text: t('fiMove', { a: sx ? few(X, a) : few(Y, b) }) };
    return { mid: true, text: t({ close: 'fiClose', arm: 'fiArm', far: 'fiFar' }[r.near] || 'fiAhead') };
  },
  placeText() { return t('fiMem', { x: this.thing, w: this.where }); },
  async begin(x) {
    x = String(x || '').replace(/^(?:my|the|a|an) /i, '').replace(/[.!?]+$/, '').trim().slice(0, 40); if (x.length < 2) { $('#fiX')?.focus(); return; } this.halt(); const me = this.tok, run = Fit.run, ok = () => me === this.tok && run === Fit.run && Fit.isOpen(); this.thing = x; this.where = '';
    const back = k => { this.halt(); this.step = 'pick'; this.say = t(k); Fit.paint(); this.voice(this.say); }; if (this.SKIP.test(x) || (window.HandsFree?.on() && HandsFree.refusal(x)) || Mem.MED.test(x) || hideMeds(x) !== x) return back('fiSkip');
    if (!State.get().settings.findOk) { this.step = 'first'; Fit.paint(); this.voice(t('fiFirst')); return; } if (!isOnline()) return back('fsNoNet'); const yes = await Agent.ensureConsent(); if (!ok()) return; if (!yes) return back('fsNoAi'); if (await Agent.health() !== 'online') return ok() && back('fsOff'); if (!ok()) return;
    this.step = 'look'; this.n = this.miss = 0; this.found = this.told = this.care = false; this.last = null; const p = Mem.place(x); this.say = p ? t('fiTold', { x: p.text }) : t('fiStart', { x }); Fit.paint();
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } } }); if (!ok() || document.hidden) { s.getTracks().forEach(z => z.stop()); if (ok()) this.pause('fiPause'); return; } this.stream = s; s.getVideoTracks()[0].addEventListener('ended', () => { if (this.stream === s) this.pause('fiPause'); }); } catch (e) { if (ok()) back('fiNoCam'); return; }
    const v = $('#fsVid'); v.srcObject = this.stream; v.play?.().catch(() => { }); buzz(40); this.voice(this.say); this.t0 = this.since = Date.now(); this.next(ok, 700);
  },
  next(ok, ms) { clearTimeout(this.timer); this.timer = setTimeout(() => this.look(ok), ms); },
  /** 16 × 12 grey points: is it dark, and did the picture change since the last photo? */
  peek(v) { const c = this.tiny = this.tiny || document.createElement('canvas'); c.width = 16; c.height = 12; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(v, 0, 0, 16, 12); const d = g.getImageData(0, 0, 16, 12).data, o = []; for (let i = 0; i < d.length; i += 4) o.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); return o; },
  async look(ok) {
    if (!ok() || this.busy || this.step !== 'look') return; const v = $('#fsVid'); if (Speech.speaking || !v?.videoWidth || document.hidden) return this.next(ok, 250);
    const now = Date.now(), p = this.peek(v), light = p.reduce((a, b) => a + b, 0) / p.length, diff = this.last ? p.reduce((a, b, i) => a + Math.abs(b - this.last[i]), 0) / p.length : 99;
    if (light < 16) { if (now - (this.darkAt || 0) > 7000) { this.darkAt = now; this.tell(t('fiDark')); } return this.next(ok, 900); }
    if (diff < 4 && !(this.found && now - this.since > 5000)) { if (now - this.since > 7000) { this.since = now; this.tell(t(this.found && this.mid ? 'fiTouch' : 'fiStill')); } return this.next(ok, 400); }
    if (this.n >= this.LOOKS) return this.pause('fiMany'); this.n++; this.last = p; this.since = now; this.busy = true; $('#fsCam')?.classList.add('busy');
    try {
      const k = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); const data = c.toDataURL('image/jpeg', .62).split(',')[1];
      const r = await Agent.call({ task: 'find', thing: this.thing, ...(this.n % 3 === 0 ? { deep: true } : {}), context: { lang: L() }, image: { media_type: 'image/jpeg', data } }, 25000); if (!ok()) return; this.busy = false; this.err = 0; this.seen(r);
    } catch (e) {
      if (!ok()) return; this.busy = false; if (e.limit || /tomorrow/i.test(e.message || '')) return this.pause('fsLimit', true); if (e.status === 429 || ++this.err > 2) return this.pause(isOnline() ? 'fsBusy' : 'fsNoNet');
    }
    $('#fsCam')?.classList.remove('busy'); if (this.step === 'look') this.next(ok, 900);
  },
  seen(r) {
    const dot = $('.fidot'); if (r.care && r.found) { this.where = r.where || this.where; buzz([200, 80, 200]); this.halt(); this.care = true; this.step = 'ask'; this.say = t('fiCare'); Fit.paint(); this.voice(this.say); return; }
    if (r.dark && !r.found) { this.tell(t('fiDark')); return; }
    if (!r.found) { if (dot) dot.hidden = true; const had = this.found; this.found = this.mid = false; this.miss++; if (had) { this.tell(t('fiLost')); return; } this.tell(t(this.miss % 3 === 1 ? 'fiNot2' : 'fiNot'), this.miss > 3 && this.miss % 2 === 0); return; }
    const g = this.guide(r), first = !this.found; this.found = true; this.mid = g.mid; this.miss = 0; if (r.where) this.where = r.where; this.x = r.x; this.y = r.y;
    if (dot) { const v = $('#fsVid'), b = v.getBoundingClientRect(), k = Math.max(b.width / v.videoWidth, b.height / v.videoHeight), px = b.width / 2 + (r.x / 100 - .5) * v.videoWidth * k, py = b.height / 2 + (r.y / 100 - .5) * v.videoHeight * k; dot.style.left = `${Math.max(20, Math.min(b.width - 20, px))}px`; dot.style.top = `${Math.max(20, Math.min(b.height - 20, py))}px`; dot.hidden = false; dot.classList.toggle('mid', g.mid); }
    buzz(g.mid ? [70, 60, 70] : 40); let x = `${first ? t('fiSee', { x: r.where ? `${this.thing}, ${r.where}` : this.thing }) + ' ' : ''}${g.text}`; if (g.mid && r.near !== 'far' && !this.told) { this.told = true; x += ' ' + t('fiTouch'); } this.tell(x);
  },
  /** she stops and asks: nothing runs or is sent until the next tap */
  pause(k, end) { this.halt(); this.step = 'ask'; this.say = t(k); Fit.paint(); this.voice(this.say); },
  have() { this.halt(); Speech.stop(); buzz([40, 60, 40]); this.step = 'got'; Fit.paint(); this.voice(`${t('fiGot')}${this.where ? ` ${t('fiGotQ')} ${this.placeText()}` : ''}`); },
  keep() { const ok = Mem.save({ text: this.placeText(), thing: this.thing, where: this.where }); UI.toast(t(ok ? 'mmOk' : 'mmPriv'), 5000); this.where = ''; this.step = 'pick'; this.say = ''; Fit.paint(); },
  mic: false,
  listen() { if (Mic.active) { Mic.listen(); return; } Speech.stop(); const put = x => { const i = $('#fiX'); if (i) i.value = x; }; this.sink = put; this.mic = true; Mic.listen(x => { this.mic = false; Live.sink = null; const y = Does.tidy(Does.norm(x)), m = this.hear(y); put(m?.x || x); this.begin(m?.x || x); }, () => { this.mic = false; Live.sink = null; $('[data-act=fi-mic]')?.classList.remove('on'); }); Live.sink = Mic.active ? put : null; $('[data-act=fi-mic]')?.classList.toggle('on', Mic.active); },
};
Fit.X.find = { title: () => t('ft_find'), html: () => Finder.html(), start: () => Finder.start(), stop: () => Finder.stop(), awake: true, back() { if (['look', 'ask', 'got'].includes(Finder.step)) { Speech.stop(); Finder.halt(); Finder.step = 'pick'; Finder.say = ''; Fit.paint(); return true; } return false; } };
Fit.ALL.find = { icon: 'finder', f: { vision: 2 } };
Act['fi-ok'] = () => { State.get().settings.findOk = true; State.save(); Speech.stop(); Finder.begin(Finder.thing); }; Act['fi-go'] = () => { if (Mic.active) Mic.listen(); Finder.begin($('#fiX')?.value); }; Act['fi-pick'] = el => Finder.begin(el.dataset.v); Act['fi-mic'] = () => Finder.listen();
Act['fi-have'] = () => Finder.have(); Act['fi-more'] = () => Finder.begin(Finder.thing); Act['fi-keep'] = () => Finder.keep(); Act['fi-new'] = () => { Speech.stop(); Finder.where = Finder.say = ''; Finder.step = 'pick'; Fit.paint(); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'fiX') { e.preventDefault(); Act['fi-go'](); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && Fit.isOpen() && Fit.view === 'find' && Finder.step === 'look') { Finder.pause('fiPause'); Speech.stop(); } });
Does.add({ id: 'find-it', g: 'help', name: 'Find it', say: 'Help me find my keys', re: /\bfind it\b/, bare: true, hear: s => Finder.hear(s), run: d => Finder.go(d?.x) });
