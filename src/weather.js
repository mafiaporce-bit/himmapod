/* Himmapod: easy times ("11:38 at night"), what day it is, the weather, and who she is.
   Easy times: the AI gets and may write 23:38. Nobody should have to count that: everything she writes is changed here before it is shown or spoken.
   Weather: /api/weather gives the forecast for the emirate in the profile, or a city that was named. Never the position of the phone. The AI gets the same numbers for plans. */
Object.assign(STR.en, {
  rdNo: 'I cannot see the road, so I cannot say it is safe. Please wait. Ask someone near you to cross with you, or use a crossing with lights.',
  wxOff: 'I can’t get the weather right now. Please try again a bit later.', wxBy: 'Weather: MET Norway', wxNow: 'Now', wxToday: 'Today', wxTom: 'Tomorrow', wxMorning: 'Morning', wxAfternoon: 'Afternoon', wxEvening: 'Evening', wxNight: 'Night', wxFar: 'I only know the weather for today, tomorrow and the day after.',
  whoI: 'I’m Himma, your AI helper. I’m not a person, but I can do a lot! I plan your day, call your family, count the medicine, read letters, find parking and free places, play learning games, and stay with you when you feel scared. Just tell me what you need.', whoAll: 'See everything I can do',
});
const Easier = (() => {
  const part = h => h < 5 ? 'at night' : h < 12 ? 'in the morning' : h < 17 ? 'in the afternoon' : h < 21 ? 'in the evening' : 'at night';
  /** "23:38" → "11:38 at night" */
  const say = t_ => { const [h, m] = String(t_).split(':').map(Number); return h === 12 && !m ? '12 noon' : h === 0 && !m ? 'midnight' : `${h % 12 || 12}:${String(m).padStart(2, '0')} ${part(h)}`; };
  const RE = /(^|[^\w:.\/-])((?:[01]\d|2[0-3]):[0-5]\d)(?::[0-5]\d)?(?![\d:])(?!\s*(?:[ap]\.?\s?m\b|in the |at night|tonight|noon|o.clock))/gi;
  const text = (s, short) => typeof s !== 'string' || !/\d:\d\d/.test(s) ? s : s.replace(RE, (_, a, b) => a + (L() === 'en' && !short ? say(b) : fmtTime(b)));
  const long = ['message', 'more', 'say', 'summary'], shorts = ['choices', 'steps', 'questions', 'family_todo', 'todo'];
  const answer = r => { if (!r || typeof r !== 'object') return r; long.forEach(k => { if (typeof r[k] === 'string') r[k] = text(r[k]); }); shorts.forEach(k => { if (Array.isArray(r[k])) r[k] = r[k].map(x => typeof x === 'string' ? text(x, k !== 'questions') : x); }); P2.arr(r.actions).forEach(a => { if (a && a.type === 'draft_message' && typeof a.text === 'string') a.text = text(a.text, true); }); return r; };
  const day = (key, year) => parseKey(key).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}) }).replace(/^(\w+) /, '$1, ');
  return { say, text, answer, day, part, now: () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; } };
})();
{ const _c = Agent.call; Agent.call = async function () { const f = this.onLine; if (f) this.onLine = x => f(x && x.say ? { ...x, say: Easier.text(x.say) } : x); return Easier.answer(await _c.apply(this, arguments)); }; }

const Weather = (() => {
  let got = {}, asked = {}; const EMS = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah', 'Al Ain'], mine = () => EMS.includes(State.get()?.person?.emirate) ? State.get().person.emirate : 'Abu Dhabi';
  const url = () => (window.HimmaAndroid || location.protocol === 'file:' ? Agent.HOME || 'https://himmapod.netlify.app' : '') + '/api/weather';
  const fresh = em => { const x = got[em]; return x && Date.now() - x.mine < 30 * 6e4 && x.days.some(d => d.day === todayKey()) ? x : null; };
  function load(em = mine()) { const x = fresh(em); if (x) return Promise.resolve(x); if (navigator.onLine === false) return Promise.resolve(null); return asked[em] || (asked[em] = (async () => { try { const r = await Agent.fetchT(`${url()}?em=${encodeURIComponent(em)}`, { headers: Agent.headers() }, 8000), j = await r.json(); if (j?.ok && j.now && Array.isArray(j.days)) return got[em] = { ...j, mine: Date.now() }; } catch (e) { } finally { delete asked[em]; } return null; })()); }
  const SKY = { clear: ['a clear sky', 'sunny'], partly: ['some clouds', 'sun and some clouds'], cloudy: ['many clouds', 'cloudy'], fog: ['fog', 'foggy'], rain: ['rain', 'rain'], thunder: ['thunder and rain', 'thunder and rain'] };
  const feel = t_ => t_ >= 40 ? 'extremely hot' : t_ >= 35 ? 'very hot' : t_ >= 30 ? 'hot' : t_ >= 24 ? 'warm' : t_ >= 18 ? 'nice' : t_ >= 12 ? 'cool' : 'cold';
  /** one small tip. Comfort only, never about health. */
  const tip = (x, d) => x.sky === 'thunder' ? 'It is better to stay inside.' : x.rain ? 'Take an umbrella.' : x.sky === 'fog' ? 'Go slowly on the road.' : (x.max ?? x.t) >= 35 ? 'Drink water, and go out in the morning or evening.' : (x.min ?? x.t) < 14 ? 'Take a warm jacket.' : (x.min ?? x.t) < 20 ? 'Take a light jacket.' : x.wind >= 40 ? 'It is windy.' : (x.max ?? x.t) >= 30 ? 'Take water with you.' : d ? 'A good day to go out.' : '';
  function tell(w, a) {
    const i = w.days.findIndex(d => d.day === a.date), d = w.days[i < 0 ? 0 : i], p = a.part && d.parts[a.part], city = w.em;
    if (a.yes) { const n = a.date === todayKey() && !a.part ? { ...d, rain: d.rain || w.now.rain } : p || d, when_ = a.date === todayKey() ? 'today' : i === 1 ? 'tomorrow' : 'on ' + Easier.day(a.date).split(',')[0]; if (a.yes === 'rain') return n.rain ? `Yes, it can rain in ${city} ${when_}. Take an umbrella.` : `No, I don’t see rain for ${city} ${when_}.`; if (a.yes === 'jacket') return n.min < 20 ? `Yes, take a ${n.min < 14 ? 'warm' : 'light'} jacket. It goes down to about ${n.min} degrees in ${city} ${when_}.` : `No, you don’t need a jacket. It stays above ${n.min - 1} degrees in ${city} ${when_}.`; }
    if (a.date === todayKey() && !a.part) return `It’s about ${w.now.t} degrees in ${city} now, with ${SKY[w.now.sky]?.[0] || 'a normal sky'}. ${tip({ ...w.now, rain: w.now.rain || w.days[0].rain && w.now.sky === 'rain' })}`.trim();
    const x = p || d, name = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : Easier.day(a.date).split(',')[0], pt = p ? { morning: ' morning', afternoon: ' afternoon', evening: ' evening', night: ' night' }[a.part] : ''; return `${i === 0 && pt ? a.part === 'night' ? 'Tonight' : 'This' + pt : name + pt} in ${city}: ${SKY[x.sky]?.[1] || 'normal weather'}, ${feel(x.max)}, about ${x.min === x.max ? x.max : `${x.min} to ${x.max}`} degrees. ${tip(x, true)}`.trim();
  }
  const HAS = /\b(?:weather|forecast|temperature|degrees outside|umbrella|raining|rainy|sunny|windy|cloudy|foggy)\b|\b(?:will|is|does|did|going to) (?:it )?(?:be |going to |gonna )?(?:rain|hot|cold|warm|cool|sunny|windy|humid)\b|\bhow (?:hot|cold|warm|cool) (?:is|will)\b|\b(?:hot|cold|warm|cool) (?:is it )?outside\b|\b(?:need|take|wear|bring) (?:a |an |my )?(?:jacket|coat|umbrella)\b/, BUT = /\b(?:plan|remind|remember|move|cancel|trip|tell (?!me)|message|write|text|story|how do|if|because|mall|park|beach|zoo|therapy|school|put|add|buy|lost|app|my son is|he is|she is|i am|im)\b/, FILL = /\b(?:thank you|thanks|good (?:morning|evening|afternoon|night)|hi|hello|hey|himma|please|so|ok|okay|and|now|right now)\b/g;
  function hear(raw) {
    if (L() !== 'en') return null; const s = Does.norm(raw); if (!s || s.length > 110 || !HAS.test(s) || BUT.test(s)) return null; const w = Does.when(s), city = EMS.find(e => new RegExp(`\\b${e.toLowerCase()}\\b`).test(s)) || (/\brak\b/.test(s) ? 'Ras Al Khaimah' : '');
    const part = /\bmorning\b/.test(s.replace(/good morning/, '')) ? 'morning' : /\bafternoon\b/.test(s.replace(/good afternoon/, '')) ? 'afternoon' : /\bevening\b/.test(s.replace(/good evening/, '')) ? 'evening' : /\b(?:tonight|night)\b/.test(s.replace(/good night/, '')) ? 'night' : ''; if (w.days) return null;
    return { em: city || mine(), date: w.date || todayKey(), part, yes: /\b(?:rain\w*|umbrella)\b/.test(s) ? 'rain' : /\b(?:jacket|coat)\b/.test(s) ? 'jacket' : '', thanks: /^(?:himma )?(?:thank you|thanks)\b/.test(s) };
  }
  const PIC = { clear: '<circle cx="24" cy="24" r="9.500" fill="#ffc83d"/><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11.300 11.300l3.500 3.500M33.200 33.200l3.500 3.500M36.700 11.300l-3.500 3.500M14.800 33.200l-3.500 3.500" stroke="#ffc83d" stroke-width="3" stroke-linecap="round"/>', moon: '<path d="M35 29A14 14 0 0 1 19 13a14 14 0 1 0 16 16z" fill="#ffe29a"/><circle cx="33" cy="13" r="1.600" fill="#fff"/><circle cx="39" cy="20" r="1.200" fill="#fff"/>', cloud: '<path d="M14 36a8 8 0 0 1 .6-16A11 11 0 0 1 35.500 21 7.600 7.600 0 0 1 35 36z" fill="#dbe7fb"/>' }, cloudUp = '<g transform="translate(0 -7)">' + PIC.cloud + '</g>';
  const pic = (k, night) => `<svg viewBox="0 0 48 48" aria-hidden="true">${k === 'clear' || !k ? night ? PIC.moon : PIC.clear : k === 'partly' ? `<g transform="translate(9 -5) scale(.8)">${night ? PIC.moon : PIC.clear}</g>${PIC.cloud}` : k === 'cloudy' ? PIC.cloud : k === 'fog' ? cloudUp + '<path d="M10 36h28M14 42h20" stroke="#b9c9e6" stroke-width="3" stroke-linecap="round"/>' : cloudUp + '<path d="M17 34l-2 6M25 34l-2 6M33 34l-2 6" stroke="#63b5ff" stroke-width="3" stroke-linecap="round"/>' + (k === 'thunder' ? '<path d="M26 26l-6 8h5l-2 7 8-10h-5l3-5z" fill="#ffc83d"/>' : '')}</svg>`;
  function html(x) {
    const P = ['morning', 'afternoon', 'evening', 'night'].filter(k => x.parts[k]); return `<div class="wx"><div class="wxt">${pic(x.sky, x.night)}<b>${x.t}°</b><span><strong>${h(x.city)}</strong><small>${h(x.name)}</small></span></div>${P.length > 1 ? `<div class="wxp">${P.map(k => `<div><small>${h(t('wx' + k[0].toUpperCase() + k.slice(1)))}</small>${pic(x.parts[k].sky, k === 'night')}<b>${x.parts[k].max}°</b></div>`).join('')}</div>` : ''}<a class="wxby" href="https://www.met.no/en" target="_blank" rel="noopener">${h(t('wxBy'))}</a></div>`;
  }
  const card = (w, a) => { const i = Math.max(0, w.days.findIndex(d => d.day === a.date)), d = w.days[i], p = a.part && d.parts[a.part], now = i === 0 && !a.part; return { city: w.em, name: now ? t('wxNow') : `${i === 0 ? t('wxToday') : i === 1 ? t('wxTom') : Easier.day(d.day).split(',')[0]}${p ? ' · ' + t('wx' + a.part[0].toUpperCase() + a.part.slice(1)) : ''}`, t: now ? w.now.t : (p || d).max, sky: now ? w.now.sky : (p || d).sky, night: now ? w.now.night : a.part === 'night', parts: d.parts }; };
  return { load, hear, tell, card, html, pic, mine, fresh, set: (em, x) => { got[em] = { ...x, em, mine: Date.now() }; },
    /** for the AI: only when it is here already, no waiting */
    context() { const w = fresh(mine()); if (!w) return undefined; const f = d => d && { min: d.min, max: d.max, sky: d.sky, rain: d.rain, parts: Object.fromEntries(Object.entries(d.parts).map(([k, p]) => [k, `${p.max} C, ${p.sky}${p.rain ? ', rain' : ''}`])) }; return { city: w.em, now: `${w.now.t} C, ${w.now.sky}`, today: f(w.days[0]), tomorrow: f(w.days[1]), day_after: f(w.days[2]) }; } };
})();
{ const _c = Agent.context; Agent.context = function (kind = 'full') { const c = _c.apply(this, arguments); if (kind === 'full' && c) { const w = Weather.context(); if (w) c.weather = w; c.said = Easier.now ? { time: Easier.say(Easier.now()), day: Easier.day(todayKey(), true) } : undefined; c.can = Does.LIST.filter(d => d.ai === false && d.say && d.show !== false).map(d => ({ what: d.name, say: d.say })).slice(0, 40); } return c; }; }
{ const _w = Flow.warm; Flow.warm = function () { try { if (State.get()?.onboarded) Weather.load(); } catch (e) { } return _w.apply(this, arguments); }; }

/* ---------- the short answers: time, day, weather, who are you ---------- */
const Basics = {
  TIME: /\b(?:what(?:s| is)?(?: the)? time(?: is it)?|what time is it|time is it|tell me the time|the time now)\b/, DAY: /\b(?:what(?:s| is)?(?: the)? (?:day|date)(?: is it| today| is today)?|which day|todays date|day is it|what day)\b/, NOT: /\b(?:my|his|her|our|therapy|appointment|open|close\w*|start\w*|prayer|flight|bus|mall|when|remind|next|tomorrow|yesterday|son|leave|go|does|do|should|at)\b/,
  /** the time, the day, or both: exactly what was asked */
  clock(raw) { if (L() !== 'en') return ''; const s = Does.norm(raw).replace(/^(?:(?:hi|hey|hello|himma|please|thank you|thanks|ok|okay|and|so|can you tell me|do you know|tell me) )+/, ''); if (s.length > 60 || this.NOT.test(s.replace(/\bdo you know\b/, ''))) return ''; const a = this.TIME.test(s), b = this.DAY.test(s) || a && /\b(?:day|date)\b/.test(s); if (!a && !b) return ''; return [a ? `It’s ${Easier.say(Easier.now())}.` : '', b ? `Today is ${Easier.day(todayKey(), /\b(?:date|year)\b/.test(s))}.` : ''].filter(Boolean).join(' '); },
  WHO: /^(?:(?:hi|hey|hello|ok|so) )?(?:himma )?(?:who are (?:you|u)(?: really)?|what are you|(?:whats|what is) (?:your name|himma|himmapod|this app)|(?:tell me|say something)(?: more)? about (?:yourself|you|himma)|introduce yourself|what is this|are you (?:a |an )?(?:person|human|robot|ai|real|bot))$/,
  /** "is it safe to cross?": the same honest answer each time, at once and without the AI. She cannot see the road, and never says that it is safe */
  ROAD: /\b(?:(?:safe|ok|okay|clear|free|time)\b.{0,24}\b(?:cross|crossing)|(?:can|could|may|should|shall) (?:i|we|he|she) (?:cross|go across)|(?:is|are) (?:the )?(?:road|street|cars?) (?:clear|empty|free|safe|gone|coming))\b/,
  road(raw) { const s = Does.norm(raw); return L() === 'en' && s.length < 90 && this.ROAD.test(s) && !/\b(?:river|border|bridge|word|legs|arms|off)\b/.test(s); },
  who(raw) { return L() === 'en' && this.WHO.test(Does.norm(raw)); },
};
Does.add({ id: 'weather', g: 'plan', name: 'The weather', say: 'How is the weather today?', ask: true, ai: false });
Does.add({ id: 'clock', g: 'plan', name: 'Time and day', say: 'What time is it?', ask: true, ai: false });
/* the AI may show these when a person means it but says it in another way */
Does.add({ id: 'call-people', g: 'talk', name: 'Call someone (shows the people as big buttons)', show: false, run: () => Act['do-family']() });
Does.add({ id: 'weather-show', g: 'plan', name: 'Show the weather', show: false, run: () => Chat.ask('How is the weather today?') });
Does.add({ id: 'medicine-left', g: 'med', name: 'How long the medicine lasts', show: false, run: () => Chat.ask('Do we still have medicine?') });
Does.add({ id: 'feelings', g: 'help', name: 'Kind help for feelings (scared, sad, worried)', show: false, run: () => Chat.ask('I feel scared') });
{ const _s = Act.send; Act.send = function () {
  const inp = $('#askInput'), text = inp ? inp.value.trim() : ''; if (!text || Agent.busy || window.Lock?.on || Chat.isEmergency(text) || Lost.heard(text) || Msg.live() || Chat.waiting() || Himma.pending || Task.waits()) return _s.apply(this, arguments);
  const road = Basics.road(text), clock = !road && Basics.clock(text), who = !road && !clock && Basics.who(text), wx = !road && !clock && !who && Weather.hear(text); if (!road && !clock && !who && !wx) return _s.apply(this, arguments);
  const voice = Chat.voice; Chat.voice = false; inp.value = ''; inp.style.height = 'auto'; Easy.typed(); Himma.leave(); if (typeof Calm !== 'undefined') Calm.clean(); Chat.push({ role: 'me', local: true, text });
  const done = m => { Chat.push({ role: 'bot', local: true, ...m }); UI.renderAsk(); if (voice) Chat.saySoon(State.get().chat.slice(-1)[0]); };
  if (road) return done({ text: t('rdNo') }); if (clock) return done({ text: clock }); if (who) return done({ text: t('whoI'), whoall: 1 });
  const say = w => { const ok = w && w.days.some(d => d.day === wx.date), x = !w ? t('wxOff') : !ok ? t('wxFar') : Weather.tell(w, wx); done({ text: `${wx.thanks ? 'You’re welcome! ' : ''}${x}`, ...(ok ? { wx: Weather.card(w, wx) } : {}) }); };
  const have = Weather.fresh(wx.em); if (have) return say(have); Agent.busy = true; UI.renderAsk(); return Weather.load(wx.em).catch(() => null).then(w => { Agent.busy = false; say(w); });
}; }
{ const _h = Chat.html; Chat.html = function (m, i) { let x = _h.apply(this, arguments); if (!m || m.role === 'me' || !m.wx && !m.whoall) return x; if (m.wx) x = x.replace(/(<span id="reply-\d+">[\s\S]*?<\/span>)/, a => a + Weather.html(m.wx)); if (m.whoall) x = x.replace(/<\/div>$/, () => `<button type="button" class="btn block primary whoall" data-act="do-all">${h(t('whoAll'))}</button></div>`); return x; }; }
