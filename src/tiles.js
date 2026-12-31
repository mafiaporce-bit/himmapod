/* Himmapod — one set of colour pictures, and the simple colour pages made of them.
   Tiles.icon(name) = a rounded square with its own colour and a line icon. The same thing has the same colour on every page:
   parking is always blue, therapy always pink, letters always purple, settings grey-blue. Red is only for Emergency.
   The colours for the dark look, the light look, the Aurora style and high contrast are in tiles.css.
   This file is loaded late: it takes the pages that easy.js made and lays them out again. Buttons that another file adds are kept. */
Object.assign(STR.en, {
  tlFirst: 'Do this first', tlBus: 'Free bus', tlNol: 'Nol', tlTherapy: 'Therapy centre', tlAdd: 'Add', tlMed: 'Medical info', tlLostS: 'Get help to go home',
  svT: 'Going out, money and papers', fmLearnS: 'Games, picture routines and lessons for parents', fmGames: 'Games', fmRout: 'Routines', fmPar: 'Parents', fmHelp: 'When I need help', fmPpl: 'My people', fmMed: 'Medical card', fmQr: 'QR code card', fmQrS: 'For a helper: who I am and what I need', fmMedCh: 'Change medical info', fmMedS: 'Blood type, allergies, medicines', fmShare: 'Share plan',
  tlHave: 'You have it', tlProfile: 'Profile', tlOpenMe: 'Open the profile of {name}',
});
const Tiles = {
  /** name: colour, drawing (24 x 24, only lines) */
  SET: {
    // benefits
    card: ['gold', '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.500" cy="11" r="1.800"/><path d="M5.800 15.600c.6-1.400 4.800-1.400 5.400 0M14.500 10h4M14.500 14h4"/>'],
    parking: ['blue', '<rect x="4" y="3" width="16" height="18" rx="4"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/>'],
    salik: ['orange', '<path d="M4 16v-3l2-5h12l2 5v3zM4 13h16M7 16v2M17 16v2"/>'],
    bus: ['green', '<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M8 17v3M16 17v3M7.500 14h.1M16.500 14h.1"/>'],
    priority: ['purple', '<path d="m12 3 2.600 5.600 6 .7-4.400 4.200 1.100 6-5.300-3-5.300 3 1.100-6L3.400 9.300l6-.7z"/>'],
    therapy: ['pink', '<path d="M12 20s-8-4.700-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15.300 12 20 12 20z"/>'],
    school: ['teal', '<path d="M2 9l10-5 10 5-10 5zM6 11.500V16c2 2.300 10 2.300 12 0v-4.500"/>'],
    benefits: ['gold', '<circle cx="12" cy="9" r="5.500"/><path d="M8.500 13.500 7 21l5-2.500L17 21l-1.500-7.500M9.800 9l1.600 1.600 2.800-3"/>'],
    // family
    lost: ['gold', '<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>'],
    qr: ['blue', '<rect x="4" y="4" width="6" height="6" rx="1.500"/><rect x="14" y="4" width="6" height="6" rx="1.500"/><rect x="4" y="14" width="6" height="6" rx="1.500"/><path d="M14 14h2v2M20 14v6h-3M14 20h.1"/>'],
    people: ['green', '<path d="M6 3h4l1.500 5L9 9.500a11 11 0 0 0 5.500 5.500l1.500-2.500 5 1.500v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>'],
    medical: ['pink', '<path d="M12 20s-8-4.700-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15.300 12 20 12 20z"/><path d="M12 10v5M9.500 12.500h5"/>'],
    letters: ['purple', '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'],
    share: ['teal', '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.300"/><path d="M2.500 19c.5-6.500 10.500-6.500 11 0M16 13.500c3-.3 5 1.500 5.300 4.500"/>'],
    person: ['green', '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>'],
    settings: ['grey', '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'],
    // services
    places: ['teal', '<path d="M4 20V6.500A2.500 2.500 0 0 1 6.500 4h5A2.500 2.500 0 0 1 14 6.500V20M14 10h3.500a2.500 2.500 0 0 1 2.500 2.500V20M2.500 20h19M7.500 8.500h3M7.500 12h3M7.500 20v-4h3v4M17 14v2"/>'],
    offers: ['orange', '<path d="M4 7h16v3.500a1.700 1.700 0 0 0 0 3V17H4v-3.500a1.700 1.700 0 0 0 0-3zM14.500 7v2M14.500 11v2M14.500 15v2"/>'],
    support: ['pink', '<path d="M3.500 11 12 4l8.500 7M5.500 9.700V20h13V9.700"/><path d="M12 17.300s-3.300-1.900-3.300-4.200A1.800 1.800 0 0 1 12 12a1.800 1.800 0 0 1 3.300 1.100c0 2.300-3.300 4.200-3.300 4.200z"/>'],
    board: ['purple', '<rect x="4" y="4" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="2"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="2"/><path d="M13.500 13.500H20V18h-3l-2 2v-2h-1.500z"/>'],
    mycard: ['green', '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9.500h18M7 14.500h5M16 14.500h1"/>'],
    helpme: ['gold', '<rect x="3.500" y="4" width="17" height="10" rx="2.500"/><path d="M12 14v6M8.500 20h7M7.500 7.800h9M9.500 10.600h5"/>'],
    // settings
    lang: ['teal', '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17c-5-5-5-12 0-17z"/>'],
    look: ['purple', '<path d="M2.500 18 7.500 6l5 12M4.300 14h6.400M14.500 18l3.300-8 3.200 8M15.700 15.300h4.200"/>'],
    voice: ['green', '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6.500a7.500 7.500 0 0 1 0 11"/>'],
    privacy: ['blue', '<rect x="5" y="10.500" width="14" height="10" rx="3"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>'],
    link: ['orange', '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>'],
    key: ['gold', '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3"/>'],
    help: ['grey', '<circle cx="12" cy="12" r="9"/><path d="M9.600 9.500a2.500 2.500 0 1 1 3.600 2.300c-.9.500-1.200 1-1.200 1.900M12 16.800h.1"/>'],
    ai: ['purple', '<path d="M11 4c.8 4.700 2.300 6.200 7 7-4.700.8-6.200 2.300-7 7-.8-4.700-2.300-6.200-7-7 4.700-.8 6.200-2.300 7-7zM18.500 16v4M16.500 18h4"/>'],
    data: ['blue', '<path d="M12 3.500 5 6v5.500c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6zM9 12l2.200 2.200L15.200 10"/>'],
    tour: ['gold', '<circle cx="12" cy="12" r="9"/><path d="M10 8.500v7l5.500-3.500z"/>'],
    mic: ['green', '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'],
    // the day
    plan: ['teal', '<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4M9 15.500l2 2 4-4"/>'],
    reminders: ['orange', '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>'],
    medicine: ['green', '<rect x="3" y="8.700" width="18" height="7" rx="3.500" transform="rotate(-35 12 12.200)"/><path d="m9.700 9 4.500 6.300"/>'],
    appointment: ['blue', '<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4M8.500 14.500h.1M12 14.500h.1M15.500 14.500h.1"/>'],
    renewal: ['gold', '<path d="M4 12a8 8 0 0 1 14-5.300M20 12a8 8 0 0 1-14 5.300M18 3v4h-4M6 21v-4h4"/>'],
    job: ['green', '<rect x="5" y="4.500" width="14" height="16.500" rx="3"/><path d="M9 4.500a3 2 0 0 1 6 0M8.800 11l1.400 1.400 2.600-2.800M8.800 16.500l1.400 1.400 2.600-2.800M15.500 11.500h.1M15.500 17h.1"/>'],
    // the person
    age: ['orange', '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M4 14c2 1.500 3.500 1.500 5.300 0 1.800 1.500 3.600 1.500 5.400 0 1.800 1.500 3.300 1.500 5.300 0M12 9V5"/>'],
    home: ['blue', '<path d="M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'],
    face: ['purple', '<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c1.800 2.300 5.200 2.300 7 0M9 9.500h.1M15 9.500h.1"/>'],
    autism: ['gold', '<path d="M12 12c-2-2.800-3.600-4-5.500-4a4 4 0 0 0 0 8c1.900 0 3.500-1.200 5.500-4s3.600-4 5.500-4a4 4 0 0 1 0 8c-1.900 0-3.500-1.200-5.500-4z"/>'],   // the infinity sign, never the puzzle piece
    mobility: ['blue', '<circle cx="10" cy="4" r="1.600"/><path d="M10 8v6h5l3 5M10 11h5"/><path d="M8 11.500a5 5 0 1 0 6.300 6.200"/>'],
    vision: ['green', '<path d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>'],
    hearing: ['orange', '<path d="M7 9a5 5 0 0 1 10 0c0 4-3.500 4.500-3.500 7.500A2.700 2.700 0 0 1 8.500 18M10 9.500a2 2 0 0 1 4 0c0 1.500-1.500 1.800-1.500 3"/>'],
    intellectual: ['purple', '<path d="M12 7c-2-1.700-5-2-8-2v13c3 0 6 .3 8 2 2-1.700 5-2 8-2V5c-3 0-6 .3-8 2zM12 7v13"/>'],
    speech: ['teal', '<path d="M4 5h16v11H11l-4 4v-4H4z"/>'],
    chronic: ['pink', '<path d="M12 20s-8-4.700-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15.300 12 20 12 20z"/>'],
    other: ['grey', '<path d="M12 5v14M5 12h14"/>'],
  },
  /** which picture belongs to a button: its action, or "sub:" and the small page that it opens */
  MAP: {
    'go-benefits': 'benefits', 'go-places': 'places', 'pk-open': 'parking', 'go-offers': 'offers', 'fs-open': 'support', 'open-board': 'board', 'mc-open': 'mycard', 'hc-open': 'helpme',
    lost: 'lost', 'qr-open': 'qr', 'sub:people': 'people', 'edit-medical': 'medical', 'sub:medcard': 'medical', 'sub:letters': 'letters', 'fam-open': 'share', 'sub:settings': 'settings',
    'sub:set-lang': 'lang', 'sub:set-look': 'look', 'sub:set-voice': 'voice', 'sub:set-ai': 'privacy', 'sub:set-conn': 'link', 'sub:set-help': 'help', 'sub:set-more': 'ai', 'sub:cd-codes': 'key', 'sub:cd-offers': 'offers', 'cd-code': 'key', 'cd-mine': 'key', 'pk-nav': 'home',
    'agent-settings': 'ai', data: 'data', 'tour-start': 'tour', demo: 'share', about: 'help', 'pro-settings': 'reminders', 'wake-settings': 'mic', 'edit-contact': 'person', 'open-doc': 'letters',
    'plan-build': 'job', 'sub:bplan': 'job', 'ms-open': 'job', 'add-place': 'other', 'open-place': 'places', 'sub:plan': 'plan', 'sub:needs': 'reminders', 'look-open': 'face',
  },
  KIND: { med: 'medicine', therapy: 'therapy', appointment: 'appointment', renewal: 'renewal' },
  icon(name, cls = '') { const [c, d] = this.SET[name] || this.SET.other; return `<i class="tli tl-${c} ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24">${d}</svg></i>`; },
  /** a short word that exists only in English: the other languages keep the word they already have */
  tx(k, old) { return STR[L()] && STR[L()][k] ? t(k) : t(old); },
  /** a big picture with its name under it. note = for the ear only; st = ok (a green check) or wait (a clock) */
  tile({ act, sub, id, icon, title, note = '', st = '' }) {
    const mark = st === 'ok' ? `<em class="tlst ok" aria-hidden="true">${ICON.check}</em>` : st === 'wait' ? '<em class="tlst wait" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.500l3.500 2"/></svg></em>' : '';
    return `<button class="tlb" ${sub ? `data-act="ez-open" data-sub="${h(sub)}"` : `data-act="${h(act)}"`}${id ? ` data-id="${h(id)}"` : ''}><span class="tlp">${this.icon(icon)}${mark}</span><b dir="auto">${h(title)}</b>${note ? `<span class="sr">, ${h(note)}</span>` : ''}</button>`;
  },
  grid(list) { return `<div class="tlgrid">${list.join('')}</div>`; },
  /* ---- benefits ---- */
  of(b) { return b.key === 'nol' ? 'bus' : this.SET[b.key] && BENEFIT_KEYS.includes(b.key) ? b.key : 'benefits'; },
  short(b) { return !b.key ? Benefits.title(b) : b.key === 'nol' ? State.get().person.emirate === 'Abu Dhabi' ? this.tx('tlBus', 'b_bus') : this.tx('tlNol', 'cmyB_nol') : ['card', 'parking', 'salik'].includes(b.key) ? t('cmyB_' + b.key) : b.key === 'therapy' ? this.tx('tlTherapy', 'b_therapy') : Benefits.title(b); },
  ofBenefit(b) {
    const until = b.status === 'active' && endOf(b) ? t('ezUntil', { date: fmtDate(b.expiry, { abs: true, year: true }) }) : '';
    return this.tile({ act: 'edit-benefit', id: b.id, icon: this.of(b), title: this.short(b), st: b.status === 'active' ? 'ok' : b.status === 'applied' ? 'wait' : '', note: b.status === 'active' ? [this.tx('tlHave', 'ezAct'), until].filter(Boolean).join(', ') : t(b.status === 'applied' ? 'ezApp' : 'ezTodo') });
  },
  /** what other files put on a page: everything that is left after the buttons in `known` are taken out */
  rest(box, known) {
    if (!box) return []; const is = b => known.includes(b.dataset.sub ? 'sub:' + b.dataset.sub : b.dataset.act);
    return [...box.children].filter(n => { if (n.matches('.hello,.ezhead')) return false; if (n.matches('[data-act]')) return !is(n); const l = [...n.querySelectorAll('[data-act]')], had = l.length; l.filter(is).forEach(b => b.remove()); return n.querySelector('[data-act],input,select') || (!had && n.textContent.trim()); });
  },
};
/* rows and lists: the same colour picture for the same thing */
{
  const HERE = '\u0001', box = /<(span|div) class="(?:ezi|ic) [^"]*">\u0001<\/\1>/;
  const row = Easy.row; Easy.row = function (o) { const b = o.act === 'edit-benefit' && State.get().benefits.find(x => x.id === o.id), n = b ? Tiles.of(b) : Tiles.MAP[o.sub ? 'sub:' + o.sub : o.act]; return n ? row.call(this, { ...o, icon: HERE }).replace(box, () => Tiles.icon(n)) : row.apply(this, arguments); };
  const item = UI.item; UI.item = function (o) { const n = Tiles.MAP[o.act]; return n ? item.call(this, { ...o, icon: HERE }).replace(box, () => Tiles.icon(n)) : item.apply(this, arguments); };
}

/* ---------- Benefits: what to do first, then every benefit as a picture ---------- */
{ const _r = UI.renderBenefits; let was = false; UI.renderBenefits = function () {
  _r.apply(this, arguments); const s = $('#s-benefits'), main = s.querySelector('.ezmain'); const done = was && !UI.planBusy; was = !!UI.planBusy; if (!main) return;   // the page "Not needed" stays a list
  const st = State.get(), mine = main.querySelector('.plan-item') && main.querySelector('.plan-item').closest('.card'), busy = UI.planBusy ? main.querySelector('.card') : null, info = main.querySelector('.alert.info');
  [mine, busy, info].forEach(n => { if (n) n.remove(); });   // these three are used again below as they are
  const extra = Tiles.rest(main, ['plan-build', 'edit-benefit', 'guide-open', 'add-benefit', 'sub:na']).filter(n => !n.matches('.eznext,.ezh'));
  if (Easy.sub === 'bplan' && !mine) { Easy.sub = ''; Overlays.drop('ez'); }
  const rank = b => { const i = BENEFIT_KEYS.indexOf(b.key); return i < 0 ? 99 : i; }, all = st.benefits.filter(b => b.status !== 'na').sort((a, b) => rank(a) - rank(b)), todo = all.filter(b => b.status === 'todo');
  const first = todo.find(b => b.key && Guide.find(b.key)) || todo[0], na = st.benefits.length - all.length;
  const top = first ? `<div class="eznext tlfirst"><button class="tlfb" data-act="edit-benefit" data-id="${h(first.id)}">${Tiles.icon(Tiles.of(first))}<span><small>${h(Tiles.tx('tlFirst', 'ezNext'))}</small><b dir="auto">${h(Tiles.short(first))}</b></span></button><button class="btn primary" ${first.key && Guide.find(first.key) ? `data-act="guide-open" data-key="${h(first.key)}"` : `data-act="edit-benefit" data-id="${h(first.id)}"`} aria-label="${h(t('ezStart'))}: ${h(Tiles.short(first))}">${h(t('ezStart'))}</button></div>`
    : `<div class="eznext tlfirst"><b>${h(t('ezAllGood'))}</b></div>`;
  const plan = busy || `<button class="btn tlplan" ${mine ? 'data-act="ez-open" data-sub="bplan"' : 'data-act="plan-build"'}>${Tiles.icon('job')}<span>${h(t(mine ? 'ezPlanS' : 'ezMyPlan'))}</span></button>`;
  const quiet = na ? `<button class="link tlna" data-act="ez-open" data-sub="na">${h(t('ezNa'))} (${na})</button>` : '';
  Easy.frame('benefits', [Easy.head(t('ezBen')), top, Tiles.grid([...all.filter(b => b !== first).map(b => Tiles.ofBenefit(b)), Tiles.tile({ act: 'add-benefit', icon: 'other', title: Tiles.tx('tlAdd', 'addBenefit') })]), plan, quiet, ...extra, info], { bplan: { title: t('ezPlanS'), nodes: [mine] } });
  if (done && mine && UI.tab === 'benefits' && !Easy.sub) queueMicrotask(() => { if (UI.tab === 'benefits' && !Easy.sub) Easy.open('bplan'); });   // the plan is ready: show it
}; }

/* ---------- Services: the same buttons as pictures ---------- */
{ const _r = UI.renderServices; UI.renderServices = function () {
  _r.apply(this, arguments); const main = $('#s-services .ezmain'); if (!main) return;
  const list = [...main.querySelectorAll('.eztile,.ezrow')], known = list.map(b => b.dataset.sub ? 'sub:' + b.dataset.sub : b.dataset.act); if (!list.length) return;
  const g = Tiles.grid(list.map((b, i) => { const [ti, note] = [b.querySelector('b'), [...b.querySelectorAll('span')].reverse().find(x => !x.matches('.art,.ezi,.ezt,.chev,.sr') && !x.closest('.art'))]; return Tiles.tile({ act: b.dataset.act, sub: b.dataset.sub, id: b.dataset.id, icon: Tiles.MAP[known[i]] || 'other', title: ti ? ti.textContent : b.textContent, note: note ? note.textContent : '', st: known[i] === 'mc-open' && MyCard.has.front ? 'ok' : '' }); }));
  const more = Tiles.rest(main, known); Easy.frame('services', [`<h1 class="tltitle">${h(t('tabServices'))}</h1>${STR[L()].svT ? `<p class="tlsub">${h(t('svT'))}</p>` : ''}`, g, ...more], {});
}; }

/* ---------- Family: the title with Settings and the person, Learn and play, "When I need help", "My people" ----------
   Another file may add buttons to "When I need help": it is the element #famHelp, with a normal .tlgrid in it. */
Object.assign(Easy.PARENT, { 'person-edit': 'person' });
{ const _r = UI.renderFamily; UI.renderFamily = function () {
  const form = $('#ppForm'); if (form && Easy.sub === 'person-edit' && form.dataset.l === L() && !window.Lock?.on) return;   // never draw the page again while somebody types in it
  _r.apply(this, arguments); const main = $('#s-family .ezmain'); if (!main) return;
  const P = State.get().person, share = main.querySelector('[data-act=fam-open] .ezt>span'), more = Tiles.rest(main, ['edit-person', 'lost', 'qr-open', 'sub:people', 'edit-medical', 'fam-open', 'sub:settings']), locked = !!window.Lock?.on;
  const me = `<button class="tlme" ${P.name ? 'data-act="ez-open" data-sub="person"' : 'data-act="edit-person"'} aria-label="${h(P.name ? STR[L()].tlOpenMe ? t('tlOpenMe', { name: P.name }) : P.name : Tiles.tx('ppAdd', 'personCard'))}">${Person.face()}</button>`;
  const go = (v, k, old) => `<button data-act="fs-page" data-v="${v}">${h(STR[L()][k] || old)}</button>`, sect = (id, k, list) => `<section class="tlsect" id="${id}">${STR[L()][k] ? `<h2 class="tlh">${h(t(k))}</h2>` : ''}${Tiles.grid(list)}</section>`;
  const learn = FS.enabled() ? `<section class="tllearn" aria-labelledby="famLearnT"><button class="tllt" data-act="fs-open"><span class="tlkid" aria-hidden="true">${Paper.art('school', 98)}</span><span><b id="famLearnT">${h(ft('title'))}</b><small>${h(STR[L()].fmLearnS ? t('fmLearnS') : t('svFsS'))}</small></span></button><div class="tllb">${go('learn', 'fmGames', fsLocal(LN_TXT.title))}${go('routines', 'fmRout', ft('tRoutines'))}${go('parents', 'fmPar', fsLocal(LS_TXT.title))}</div></section>` : '';
  const row = (act, icon, k, old) => `<button data-act="${act}">${Tiles.icon(icon)}<span><b>${h(Tiles.tx(k, old))}</b>${STR[L()][k === 'fmQr' ? 'fmQrS' : 'fmMedS'] ? `<small>${h(t(k === 'fmQr' ? 'fmQrS' : 'fmMedS'))}</small>` : ''}</span></button>`;
  Easy.frame('family', [`<div class="tlhead"><h1>${h(t('ezFam'))}</h1><div><button class="tlgear" data-act="ez-open" data-sub="settings"><svg viewBox="0 0 24 24" aria-hidden="true">${Tiles.SET.settings[1]}</svg><span>${h(t('ezSet'))}</span></button>${me}</div></div>`, learn,
    sect('famHelp', 'fmHelp', [Tiles.tile({ act: 'lost', icon: 'lost', title: t('ezLost'), note: STR[L()].tlLostS ? t('tlLostS') : '' }), Tiles.tile({ act: 'hc-open', icon: 'helpme', title: t('hcT'), note: t('hcS') }), Tiles.tile({ act: 'open-board', icon: 'board', title: t('tBoard'), note: t('svBoS') })]),
    sect('famPeople', 'fmPpl', [Tiles.tile({ sub: 'people', icon: 'people', title: t('ezPeople'), note: t('ezPeopleS') }), Tiles.tile({ sub: 'medcard', icon: 'medical', title: Tiles.tx('fmMed', 'ezMed') }), Tiles.tile({ act: 'fam-open', icon: 'share', title: Tiles.tx('fmShare', 'ezShare'), note: share ? share.textContent : '', st: Fam.on() ? 'ok' : '' })]), ...more],
  { medcard: { title: Tiles.tx('fmMed', 'ezMed'), nodes: [locked ? '' : `<div class="tlrows">${row('qr-open', 'qr', 'fmQr', 'ezQr')}${row('edit-medical', 'medical', 'fmMedCh', 'ezMed')}</div>`] },
    person: { title: Tiles.tx('tlProfile', 'personCard'), nodes: [locked ? '' : Person.page()] }, 'person-edit': { title: Tiles.tx(P.name ? 'ppEdit' : 'ppAdd', 'personCard'), nodes: [locked ? '' : Person.form()] } });
  if (Easy.sub === 'person-edit') Person.wire();
}; }

/* ---------- Today: the pictures instead of the same blue line again and again ---------- */
{ const _r = UI.renderToday; UI.renderToday = function () {
  _r.apply(this, arguments); const s = $('#s-today');
  s.querySelectorAll('.tdline[data-act=ez-open]').forEach(b => { const v = b.querySelector(':scope>svg'), n = Tiles.MAP['sub:' + b.dataset.sub]; if (v && n) v.outerHTML = Tiles.icon(n); });
  s.querySelectorAll('.ezrow[data-act=occ-open]>.ezi').forEach(e => { const k = Object.keys(Tiles.KIND).find(x => e.classList.contains(x)); e.outerHTML = Tiles.icon(k ? Tiles.KIND[k] : 'reminders'); });
}; }

/* ---------- the bars: nothing is cut off under them ---------- */
{
  const f = document.createElement('div'); f.id = 'tlFade'; f.setAttribute('aria-hidden', 'true'); $('#app').append(f);   // a soft end above the bottom bar
  const up = () => document.body.classList.toggle('tl-up', scrollY > 4); addEventListener('scroll', up, { passive: true }); up();   // the top bar is solid as soon as something is under it
  try { history.scrollRestoration = 'manual'; } catch (e) { }   // Back always shows a page from its top, not half under the bar
}
