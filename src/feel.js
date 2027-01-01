/* Himmapod: "I feel sad", "I'm scared", "he is afraid of the dark".
   First she asks kindly what is wrong. She does not speak about danger or an emergency number for a feeling alone: that can frighten a person more.
   Nobody answers for 15 seconds after she has finished speaking: "Are you okay? Do you want me to call somebody?" with big buttons, once more after 15 seconds, then she waits quietly.
   She never calls an emergency number by herself. Being quiet is not always danger: some people need time, or cannot speak.
   Real danger keeps its own fast way (Chat.isEmergency, Calm.danger), panic and meltdowns have the calm steps (care.js), and words about not wanting to live have their own answer (smalltalk.js, 'care').
   All of it happens on the phone. Nothing goes to the AI, and it is deleted when it is over (the same mark as the calm steps: care 'calm'). */
Object.assign(STR.en, {
  feHere: 'I’m here with you, {name}.', feHere0: 'I’m here with you.', feWait: 'Take your time. You can tap one, or tell me.', feBack: 'I feel better', feElse: 'Something else', feDone: 'I’m so happy you feel better. You did well.', feLight: 'Soft light', feLightX: 'Tap to close the light',
  feOkQ: 'Are you okay? Do you want me to call somebody?', feOkY: 'I’m okay', feOkFam: 'Yes, call my family', feOk998: 'I am hurt: call 998', feOk999: 'I am in danger: call 999', feOkS: 'I’m still here. Tap a button if you need help.', feOkGood: 'Good. I’m here if you need me.', feSafeQ: 'Are you safe right now?', feSafeY: 'Yes, I’m safe', feSafeN: 'No', feGo: 'Call 999 for police if you are in danger. Get help from someone you trust.', feGoThey: 'Call 999 for police if anyone is in danger. Get help from someone you trust.',
});
const Feel = (() => {
  const WAIT = 15000, V = '(?:(?:so|very|really|too|a bit|a little|just|kind of|still|now|also) )*', I_ = "(?:i am|im|i feel|i am feeling|im feeling|i m|i got|i get)", PER = '(?:he|she|they|(?:my|our|the) (?:little |older |younger )?(?:son|daughter|child|kid|boy|girl|brother|sister|wife|husband|mother|mom|mum|father|dad|baby))', BE = '(?:is|are|feels|feel|looks|seems|got|gets|is feeling|has been)';
  const W = { scared: 'scared|afraid|frightened|terrified|worried|nervous|spooked', sad: 'sad|unhappy|lonely|alone|down|upset|hurt inside|heartbroken|crying|not (?:happy|okay|ok|good|fine)|bad', angry: 'angry|mad|annoyed|frustrated|furious', stressed: 'stressed|stressed out' }, ANY = Object.values(W).join('|');
  const ONE = new RegExp(`\\b(?:${I_}|${PER} ${BE}) ${V}(${ANY})\\b`), CRY = new RegExp(`\\b(?:i am|im|i was|${PER} (?:is|are)) ${V}crying\\b`);
  const SKIP = /^(?:tell|write|text|message|send|remind|say|translate|call|read|what is|what are|plan|add|book|find|open|show|play|schedule)\b|\b(?:yesterday|last (?:week|night|month|year)|ago|tomorrow|next (?:week|month)|sometimes|often|usually|every (?:day|night|week|time)|used to|movie|film|story|book|game|weather|traffic)\b|\b(?:when|if|whenever) (?:i|he|she|they|my)\b|\bnot (?:scared|afraid|sad|worried|angry|upset|nervous|stressed|lonely)\b|\bbad at\b|\bafraid (?:i|we|that|so)\b/;
  const HARM = /\b(?:die|dying|dead|suicid\w*|kill\w*|end (?:my|it all)|self ?harm|(?:hurt|harm|cut)(?:ting)? (?:my|him|her|them)sel\w+|dont want to (?:live|be here|be alive)|not want to (?:live|be here|be alive)|no reason to live|better off without me|(?:hate|sick of) (?:my life|living))\b/;
  /** what is behind it: [words, picture, what the button says] */
  const WHY = {
    dark: [/\b(?:dark|darkness|night|lights? (?:is |are )?(?:off|out)|shadow|ghost|monster)s?\b/, 'moon', 'The dark'], noise: [/\b(?:noise|noisy|loud|sounds?|thunder|storm|fireworks?|bang|siren|dog|barking)\b/, 'noise', 'A loud noise'],
    alone: [/\b(?:alone|lonely|nobody|no one|miss (?:my|him|her|them|mom|dad)|by myself)\b/, 'one', 'I am alone'], person: [/\b(?:man|woman|somebody|someone|stranger|person|people|follow\w*|bull\w*|teacher|he (?:hit|hurt|shout)\w*|she (?:hit|hurt|shout)\w*|hit me|hurt me|touch\w*|yell\w*|shout\w*|mean to|unkind|laugh\w* at)\b/, 'two', 'A person'],
    dream: [/\b(?:dream|nightmare)s?\b/, 'dream', 'A bad dream'], hurts: [/\b(?:hurts|pain|sick|ache|bleed\w*|injection|needle)\b/, 'plaster', 'Something hurts'], much: [/\b(?:too much|too many|busy|crowd\w*|change\w*|late|exam|school|work|appointment|doctor|dentist|hospital)\b/, 'much', 'It is too much'], idk: [/\b(?:dont know|do not know|not sure|no idea|nothing|no reason)\b/, 'ask', 'I don’t know'],
  };
  const SET = { scared: ['dark', 'noise', 'alone', 'person', 'dream', 'hurts', 'much', 'idk'], sad: ['alone', 'person', 'hurts', 'much', 'dream', 'idk'], angry: ['person', 'noise', 'much', 'hurts', 'idk'], stressed: ['much', 'noise', 'person', 'hurts', 'idk'] };
  /** one kind sentence, and small things to do: light, breathe, quiet, call, board, plan */
  const DO = {
    dark: ['The dark can feel scary. You are not alone. Let’s make some light.', 'light', 'breathe', 'call'], noise: ['Loud sounds can feel too strong. Cover your ears, or go to a quiet place.', 'quiet', 'breathe', 'call'], alone: ['Feeling alone can hurt. Would you like to talk to me or call someone?', 'call', 'board', 'breathe'],
    dream: ['It was only a dream. It is over now.', 'light', 'breathe', 'call'], much: ['That is a lot. One small thing at a time. First, let’s breathe.', 'breathe', 'quiet', 'plan', 'call'], idk: ['That’s okay. You don’t have to know why. Let’s breathe together.', 'breathe', 'quiet', 'board', 'call'], safe: ['I’m sorry that happened. Please tell someone you trust.', 'call', 'write', 'breathe'],
  };
  const THEY = { dark: 'The dark can feel scary. Stay near, and turn on a soft light.', noise: 'Loud sounds can feel too strong. Go to a quiet place, or cover the ears.', alone: 'Sit close, and say: “I am here.”', dream: 'Say softly: “It was only a dream. It is over now.”', much: 'That is a lot. One small thing at a time.', idk: 'That’s okay. Stay near and give time. You don’t have to ask much.', safe: 'I’m sorry that happened. Stay near, and tell someone you trust.' };
  const P = { moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>', noise: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', one: '<circle cx="12" cy="7.500" r="3.500"/><path d="M5.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500"/>', two: '<circle cx="8" cy="8.500" r="3"/><circle cx="16.500" cy="8.500" r="3"/><path d="M2.500 19.500c0-3.500 2.500-5.500 5.500-5.500s5 2 5.500 4M13.500 15.500c.8-1 1.800-1.500 3-1.500 3 0 5 2 5 5.500"/>', dream: '<path d="M7 16.500a4 4 0 0 1 .3-8A5.500 5.500 0 0 1 17.800 9a3.800 3.800 0 0 1-.3 7.500z"/><circle cx="8" cy="20" r="1"/><circle cx="5" cy="21.500" r=".6"/>', plaster: '<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-35 12 12)"/><path d="M10.600 12.300l.01.010M12 11.300l.010.010M12 13.400l.010.010M13.400 12.300l.010.010"/>', much: '<rect x="4" y="13.500" width="16" height="6" rx="1.500"/><rect x="6" y="7.500" width="12" height="6" rx="1.500"/><rect x="8.500" y="3" width="7" height="4.500" rx="1.200"/>', ask: '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.500a2.800 2.800 0 1 1 3.700 2.700c-.7.300-1 .8-1 1.600M12 17l.010.010"/>', light: '<path d="M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.6.500-1 1.200-1 2h-5c0-.8-.4-1.500-1-2z"/>', breathe: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500"/>', quiet: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 10l5 5M21 10l-5 5"/>', board: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>', plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>', write: '<path d="M4 5h16v11H9l-5 4z"/>', call: '<path d="M6.500 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15.500 15.500 0 0 1 4.500 5.500a2 2 0 0 1 2-2z"/>' };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`, TOOL = { light: ['light', 'Soft light', 'fe-light'], breathe: ['breathe', 'Breathe together', 'cm-breathe'], quiet: ['quiet', 'Quiet screen', 'cm-quiet'], call: ['call', 'Call someone', 'do-family'], board: ['board', 'Talk board', 'open-board'], plan: ['plan', 'See my plan', 'go-today'], write: ['write', 'Write a message', 'fe-write'] };
  const bot = o => ({ role: 'bot', local: true, care: 'calm', stay: 1, ...o }), last = () => State.get()?.chat?.slice(-1)[0], live = () => { const m = last(); return m?.role === 'bot' && m.feel && m.feel !== 'end' ? m : null; };
  const label = (k, who) => who === 'me' ? WHY[k][2] : { alone: 'Being alone', person: 'A person' }[k] || WHY[k][2];
  function hear(raw) {
    if (L() !== 'en') return null; const s = Does.norm(raw); if (!s || s.length > 160 || SKIP.test(s) || HARM.test(s) || Chat.isEmergency(raw) && PeopleSafety.match(raw) !== 'threat' || Calm.danger(raw)) return null; const a = ONE.exec(s), c = !a && CRY.test(s); if (!a && !c) return null;
    const me = new RegExp(`\\b${I_} |\\bim crying|\\bi was crying`).test(s) && !new RegExp(`^${PER} `).test(s), w = c ? 'sad' : Object.keys(W).find(k => new RegExp(`^(?:${W[k]})$`).test(a[1])) || 'sad', all = Object.keys(W).filter(k => new RegExp(`\\b(?:${W[k]})\\b`).test(s));
    const rest = s.replace(new RegExp(`\\b(?:${ANY})\\b`, 'g'), ' '), why = Object.keys(WHY).find(k => k !== 'idk' && WHY[k][0].test(rest)) || (/\b(?:lonely|alone)\b/.test(s) ? 'alone' : '');
    return { who: me ? 'me' : /\b(?:she|daughter|girl|sister|wife|mother|mom|mum)\b/.test(s) ? 'she' : /\b(?:he|son|boy|brother|husband|father|dad)\b/.test(s) ? 'he' : 'they', w: all.includes('scared') ? 'scared' : w, all, why };
  }
  const name = who => who === 'me' ? AskSpeaker.name() : '';
  // Recognise a request to talk here, including a declined offer to call
  // someone else. A name, a negation or another command must not match.
  function wantsTalk(raw) {
    const s = Does.norm(raw).replace(/(?:to|with) himma$/, 'to you').replace(/^(?:now |no (?=i |id |can |could )|please |himma ){1,3}/, '')
      .replace(/(?: please| now| right now| himma){1,2}$/, '');
    return /^(?:i (?:just |only )?(?:want|need|would like) to |id like to |(?:can|could|may) i |let me )(?:just )?(?:talk|chat|speak)(?: (?:to|with) you)?$/.test(s) ||
      /^(?:talk|chat|talk (?:to|with) (?:me|you)|listen|just listen|listen to me|(?:can|could) we (?:talk|chat))$/.test(s);
  }
  function ask(a) {
    const him = { he: 'him', she: 'her' }[a.who] || 'them', two = a.all.length > 1 && a.who === 'me', w = { stressed: 'stressed' }[a.w] || a.w, q = a.who === 'me' ? two ? 'What is wrong?' : `What is making you ${w}?` : `What is making ${him} ${w}?`, n = name(a.who);
    return bot({ feel: 'ask', who: a.who, w: a.w, text: n ? t('feHere', { name: n }) : t('feHere0'), q, say: `${n ? t('feHere', { name: n }) : t('feHere0')} ${q} ${window.VoiceFirst?.on() ? 'Take your time. You can tell me.' : t('feWait')}`, choices: [] });
  }
  const does = (k, who) => bot({ feel: 'do', k, who, text: who === 'me' ? DO[k][0] : THEY[k], choices: [] });
  const safe = who => bot({ feel: 'safe', who, text: '', q: who === 'me' ? t('feSafeQ') : 'Is everyone safe right now?', say: who === 'me' ? t('feSafeQ') : 'Is everyone safe right now?', choices: [] });
  const next = (k, who) => k === 'person' ? safe(who) : k === 'hurts' && typeof Every !== 'undefined' ? null : k === 'hurts' ? bot({ feel: 'do', k: 'hurts', who, text: 'I’m sorry it hurts. Show someone where it hurts.', choices: [] }) : does(k, who);
  /** the new step takes the place of the old one, like the calm steps */
  function put(m, voice) { const c = State.get().chat; if (c.slice(-1)[0]?.feel && c.slice(-1)[0].role === 'bot') c.pop(); Chat.push(m); Calm.mark(); if (UI.tab !== 'ask') UI.go('ask'); Himma.leave(); UI.renderAsk(); if (voice) Chat.saySoon(m); arm(); return m; }
  const start = (a, voice) => { const m = a.why ? next(a.why, a.who) : ask(a); return m ? put(m, voice) : pain(); };
  const pain = () => { Calm.clean(); Chat.put('it hurts', !Quiet.on); };
  function pick(k, voice) { const m = live(); if (!m) return; const n = next(k, m.who); if (n) put(n, voice); else pain(); }
  function end(voice, text) { Calm.clean(); off(); const m = bot({ feel: 'end', text: text || t('feDone') }); Chat.push(m); Calm.mark(); Himma.leave(); UI.renderAsk(); if (voice) Chat.saySoon(m); }
  /** said or typed while a question is open. true = it was for here */
  function cmd(raw, voice) {
    const m = live(); if (!m || L() !== 'en') return false; const s = Does.norm(raw).replace(/^(?:(?:it is|its|because|because of|of|the|a|i think|maybe|um|uh|himma) )+/, ''); if (HARM.test(Does.norm(raw)) || Chat.isEmergency(raw) || Calm.danger(raw)) return false;
    if (m.who === 'me' && (m.feel === 'ask' || m.feel === 'do')) {
      if (OpenQuestion.no(s) || OpenQuestion.stop(s) || /^(?:i (?:dont|do not) want to talk(?: to you)?|leave me alone)$/.test(s)) {
        end(voice, 'Okay. We can stop here.');
        return true;
      }
      if (wantsTalk(s)) {
        const again = m.k === 'listen';
        put(bot({ feel: 'do', k: 'listen', who: 'me', choices: [],
          text: again ? 'Take your time. You can tell me when you’re ready.' : 'I’m listening.',
          q: again ? '' : m.k === 'alone' ? 'What made you feel alone?' : 'What’s on your mind?' }), voice);
        return true;
      }
    }
    if (/^(?:im |i am |i feel |he is |she is |they are |we are )?(?:much |a bit |a little )?(?:better|okay|ok|fine|good|happy)(?: now| again)?$|^(?:stop|done|enough|thank you|thanks|cancel|close)$/.test(s)) { end(voice, m.feel === 'ok' ? t('feOkGood') : ''); return true; }
    if (m.feel === 'ok') { if (/^(?:yes|yeah|please|yes please|call (?:someone|somebody|my family|them)|family)\b/.test(s)) { off(); Act['do-family'](); return true; } if (/^no\b/.test(s)) { end(voice, t('feOkGood')); return true; } }
    if (m.feel === 'safe') { if (/^(?:yes|yeah|yep|safe|i am safe|im safe)\b/.test(s)) { put(does('safe', m.who), voice); return true; } if (/^(?:no|nope|not safe|i am not safe|im not safe)\b/.test(s)) { put(bot({ feel: 'go', who: m.who, text: t(m.who === 'me' ? 'feGo' : 'feGoThey'), choices: [] }), voice); return true; } }
    if (/^call (?:someone|somebody|my family)$/.test(s)) { off(); Act['do-family'](); return true; } if (/^breathe?\b|^breathing$/.test(s)) { Calm.breathe(); return true; }
    if (m.feel === 'ask' || m.feel === 'do') { const k = Object.keys(WHY).find(k => WHY[k][0].test(s)); if (k && s.split(' ').length < 14) { pick(k, voice); return true; } }
    return false;
  }

  /* ---------- nobody answers ---------- */
  let timer = 0, from = 0, times = 0;
  const off = () => { clearInterval(timer); timer = 0; };
  function arm() {
    off(); const m = live(); if (Support.silent() || !m || !['ask', 'safe', 'go', 'ok'].includes(m.feel)) return; if (m.feel !== 'ok') times = 0; from = Date.now();
    timer = setInterval(() => {
      const now = live(); if (now !== m || UI.tab !== 'ask') { off(); return; }
      if (document.hidden || Speech.speaking || Natural.playing || Mic.active && Mic._w || window.Hands?.thinking || UI.sheetOpen || Calm.isOpen() || Board.isOpen() || $('#ecard').classList.contains('show') || window.Lock?.on) { from = Date.now(); return; }
      if (Date.now() - from < WAIT) return; off(); if (times >= 2) return; times++; Pro.chime(); buzz([90, 60, 90]);
      const a = bot({ feel: 'ok', who: m.who, text: '', q: t('feOkQ'), say: times === 1 ? t('feOkQ') : t('feOkS'), choices: [] }); if (times === 1) put(a, false); else arm2(m);
      if (!Quiet.on) { if (window.Hands?.on && !Mic.active) window.Hands.say(a.say, () => window.Hands.listen(), true, a); else { if (Mic.active && window.Hands?.on) window.Hands.stop(); Pro.say(a.say); } }
    }, 500);
  }
  const arm2 = () => { };   // asked two times: the buttons stay, she is quiet now
  ['pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, () => { from = Date.now(); }, { passive: true, capture: true }));

  /* ---------- how it looks ---------- */
  function html(m, i) {
    const x = `<div class="msg bot cmsg fe" dir="auto"><span id="reply-${i}">${m.text ? h(m.text) : ''}</span>${m.q ? `<p class="msgq feq" dir="auto">${h(m.q)}</p>` : ''}`, on = i === State.get().chat.length - 1; if (!on || m.feel === 'end') return x + '</div>'; let y = '';
    const b = (cls, act, text, data = '', pic = '') => `<button type="button" class="${cls}" data-act="${act}" ${data}>${pic ? svg(pic) : ''}<span>${h(text)}</span></button>`, tel = (n, text) => `<a class="fesos" href="tel:${n}">${svg('call')}<span>${h(text)}</span></a>`;
    if (m.feel === 'ask') y = `<div class="feg">${SET[m.w].map(k => b('', 'fe-pick', label(k, m.who), `data-k="${k}"`, WHY[k][1])).join('')}</div>`;
    else if (m.feel === 'safe') y = (m.safety === 'threat' ? tel('999', t('feOk999')) : '') + b('btn primary cmbtn', 'fe-safe', t('feSafeY'), 'data-v="yes"') + b('btn cmbtn', 'fe-safe', t('feSafeN'), 'data-v="no"');
    else if (m.feel === 'go') y = b('btn primary cmbtn', 'do-family', t('doFam'), '', 'call') + tel('999', t('feOk999'));
    else if (m.feel === 'ok') y = b('btn primary cmbtn', 'fe-ok', t('feOkY')) + b('btn cmbtn', 'do-family', t('feOkFam'), '', 'call') + `<div class="fe2">${tel('998', t('feOk998'))}${tel('999', t('feOk999'))}</div>`;
    else {
      const talk = m.k === 'alone' && m.who === 'me' ? b('', 'fe-talk', 'Talk to Himma', 'data-text="Talk to Himma"', 'two') : '';
      const tools = (DO[m.k] || ['', 'call', 'board', 'breathe']).slice(1).map(k => b('', TOOL[k][2], TOOL[k][1], '', TOOL[k][0]));
      y = `<div class="cmt fet">${talk}${tools.join('')}</div>` + b('btn primary cmbtn', 'fe-better', t('feBack')) + b('btn cmbtn', 'fe-else', t('feElse'));
    }
    return x + y + '</div>';
  }
  function light() { let e = $('#feLight'); if (e) e.remove(); e = document.createElement('button'); e.id = 'feLight'; e.type = 'button'; e.innerHTML = `<span>${h(t('feLightX'))}</span>`; const shut = () => { e.remove(); from = Date.now(); }; e.addEventListener('click', shut); document.body.append(e); e.focus(); }
  Act['fe-pick'] = el => { Speech.stop(); pick(el.dataset.k, !Quiet.on); }; Act['fe-safe'] = el => { Speech.stop(); cmd(el.dataset.v, !Quiet.on); }; Act['fe-ok'] = () => { Speech.stop(); end(!Quiet.on, t('feOkGood')); }; Act['fe-better'] = () => { Speech.stop(); end(!Quiet.on); };
  Act['fe-else'] = () => { Speech.stop(); const m = live(); put(ask({ who: m?.who || 'me', w: m?.w || 'scared', all: [1, 2] }), !Quiet.on); }; Act['fe-light'] = light; Act['fe-write'] = () => { Calm.clean(); off(); Chat.ask(t('mgSugg')); };
  Act['fe-talk'] = el => {
    const m = live();
    if (m?.k !== 'alone' || m.who !== 'me' || !el.isConnected || window.Lock?.on) return;
    if (window.Hands?.on) return Act.choice(el);
    if (Mic.active) { Talk.end(); Mic.listen(); }
    Speech.stop(); cmd('Talk to Himma', !Quiet.on);
  };
  return { hear, start, cmd, live, html, pick, arm, off, light, wantsTalk, HARM, get isLight() { return !!$('#feLight'); } };
})();
Does.add({ id: 'feel', g: 'help', name: 'I feel sad or scared', say: 'I feel scared', ai: false, hear: (s, raw) => Feel.hear(raw), reply: a => { setTimeout(() => Feel.arm(), 0); return { text: '', stay: 1 }; } });
{ const d = Does.get('calm-me'); if (d) d.say = 'I am panicking'; }
/* found before the AI and before the old short answer. Danger, panic, a message that is being written and an open yes or no go first. */
{ const _s = Act.send; Act.send = function () {
  const inp = $('#askInput'), text = inp ? inp.value.trim() : ''; if (!text || Agent.busy || window.Lock?.on || Lost.heard(text) || Msg.live() || Chat.waiting() || Himma.pending || Task.waits() || Chat.isEmergency(text) || Calm.danger(text)) { Feel.off(); return _s.apply(this, arguments); }
  const take = () => { const v = Chat.voice; Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; Easy.typed(); return v; };
  if (Feel.live()) { const v = Chat.voice; if (Feel.cmd(text, v && !window.Hands?.on)) { take(); return; } }
  const a = Calm.hear(text) && !/\bstressed\b/i.test(text) ? null : Feel.hear(text); if (!a) { Feel.off(); return _s.apply(this, arguments); }
  const voice = take(); Calm.clean(); Himma.leave(); Chat.push({ role: 'me', local: true, care: 'calm', text }); return Feel.start(a, voice);
}; }
{ const _h = Chat.html; Chat.html = function (m, i) { return m?.feel && m.role !== 'me' ? Feel.html(m, i) : _h.apply(this, arguments); }; }
{ const _l = Calm.live; Calm.live = function () { const m = _l.apply(this, arguments); return m && m.feel ? null : m; }; }
{ const _p = Help.pick; Help.pick = function (k, o) { if (o !== 'I feel stressed') return _p.apply(this, arguments); setTimeout(() => { Calm.clean(); Feel.start({ who: 'me', w: 'stressed', all: ['stressed'] }, !Quiet.on); }, 0); return { role: 'bot', local: true, care: 'calm', text: '' }; }; }
{ const _s = Msg.speech; Msg.speech = function (m) { return m?.feel ? m.say || [m.text, m.q].filter(Boolean).join(' ') : _s.apply(this, arguments); }; }
/* "Call someone": the people stand in front of the question, and it is still there after the call. The same when somebody comes back from the talk board or the plan. */
{ const _f = Act['do-family']; Act['do-family'] = function () { if (!Feel.live()) return _f.apply(this, arguments); Speech.stop(); return Calm.people() || (Calm.clean(), Feel.off(), _f.apply(this, arguments)); }; }
{ const _g = UI.go; UI.go = function (tab) { const r = _g.apply(this, arguments); if (tab === 'ask' && Feel.live()) { Calm.mark(); Himma.leave(); UI.renderAsk(); } return r; }; }
