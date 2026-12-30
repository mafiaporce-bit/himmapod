/* Himmapod 5.0 — Himma's answers in short parts (part2.js: Chat.html, Draft), the earlier chat, and a finished job on one simple page. */
Object.assign(STR.en, { nePack: 'What to bring and do ({n})', neMore: 'More ideas', neMsg: 'Your message', neWhy: 'What I did and why' });

/* the question goes down with its buttons (himma.js moves the buttons to the end of the answer) */
{ const _h = Himma.render; Himma.render = function () {
  const r = _h.apply(this, arguments); const g = $('#chat .msg:last-child > .choices'), q = g && $('.msgq', g.parentElement); if (q && g.previousElementSibling !== q) g.before(q);
  return r;
}; }

/* ---------- the earlier chat ----------
   On the first page only a button. It opens the chat itself: the newest message, and the text box with the microphone always at the bottom. */
{ const _f = foldChat; foldChat = function () {
  _f.apply(this, arguments); const box = $('#chat'), b = $('#oldChat'); if (!box) return; const front = document.body.classList.contains('hm-front') && UI.tab === 'ask', show = State.get().settings.showChat === true;
  document.body.classList.toggle('ne-old', !front && show && UI.tab === 'ask' && !!b);
  if (front) { [...box.children].forEach(e => { if (e.classList.contains('msg') && e.getAttribute('role') !== 'status' && b) e.hidden = true; }); if (b) { b.setAttribute('aria-expanded', 'false'); $('span', b).textContent = t('ocShow'); } }
  else if (b) document.body.style.setProperty('--ne-top', ($('.topbar').offsetHeight + 6) + 'px');
}; }
Act['old-chat'] = () => {
  const S = State.get().settings, front = document.body.classList.contains('hm-front'); S.showChat = front ? true : S.showChat !== true; State.save();
  if (!front) { foldChat(); if (S.showChat) requestAnimationFrame(() => scrollTo(0, document.documentElement.scrollHeight)); else if (!$('#chat .msg:not([hidden])')) Act['hm-back'](); return; }
  Overlays.push('hm'); Himma.leave(); Himma.render(); foldChat(); requestAnimationFrame(() => scrollTo(0, document.documentElement.scrollHeight));
};
/* a new visit of the first page starts clean again */
{ const _g = UI.go; UI.go = function (tab) { if (tab !== 'ask' && State.get()?.settings.showChat) { State.get().settings.showChat = false; State.save(); } return _g.apply(this, arguments); }; }

/* ---------- a finished job: the place, the check, one line, and the rest behind a tap ---------- */
{ const _v = Mission.viewHTML; Mission.viewHTML = function (m) {
  if (!m || m.mode !== 'goal' || m.status !== 'done' || !m.final || m.undone) return _v.apply(this, arguments);
  const f = m.final, id = h(m.id), box = (cls, title, inner, open) => `<details class="${cls}"${open ? ' open' : ''}><summary>${h(title)}</summary>${inner}</details>`;
  const steps = m.log.filter(e => e.k !== 'done' && e.k !== 'say'), todo = f.todo.length ? `<div class="steps">${f.todo.map((x, j) => `<button class="step ${x.done ? 'done' : ''}" role="checkbox" aria-checked="${!!x.done}" data-act="ms-todo" data-id="${id}" data-j="${j}"><i class="box">✓</i><span dir="auto">${h(x.text)}</span></button>`).join('')}</div>` : '';
  const log = `<ol class="mslog">${steps.map(e => `<li class="k-${e.k}"><span class="mt"><b dir="auto">${h(e.text)}</b>${e.why ? `<span class="why" dir="auto">${h(e.why)}</span>` : ''}</span></li>`).join('')}</ol>`;
  const chk = typeof FamCheck !== 'undefined' ? FamCheck.html(FamCheck.of(m), m.id) : '';
  return `<div id="msView" data-id="${id}"><div class="nejob"><p class="nedone">${ICON.check}<span>${h(t('gtDone'))}</span></p>${chk}
    ${f.message ? `<p class="neline" dir="auto">${h(f.message)}${f.check_again ? `<br><span class="small">${h(t('msAgainOn', { date: fmtDate(f.check_again, { abs: true, year: f.check_again.slice(0, 4) !== todayKey().slice(0, 4) }) }))}</span>` : ''}</p>` : ''}
    ${m.offer && Offers.get(m.offer) ? box('neoffer', t('ofUsed'), Offers.card(Offers.get(m.offer))) : ''}
    ${(m.drafts || []).map((d, j) => Draft.html(d, { attr: `data-id="${id}" data-j="${j}"`, copy: 'ms-copy' })).join('')}
    ${todo ? box('main', t('nePack', { n: f.todo.length }), todo, this.neOpen === m.id) : ''}
    ${f.choices.length ? box('', t('neMore'), `<div class="choices">${f.choices.map(c => `<button class="choice" data-act="ms-choice" data-text="${h(c)}" dir="auto">${h(c)}</button>`).join('')}</div>`) : ''}
    ${steps.length ? box('', t('neWhy'), log) : ''}
    <div class="acts msacts">${f.message ? `<button class="btn sm" data-act="ms-speak" data-id="${id}">${ICON.speak}<span>${h(t('msListen'))}</span></button>` : ''}${this.canUndo(m) ? `<button class="btn sm" data-act="ms-undo" data-id="${id}">↺ ${h(t('msUndo'))}</button>` : ''}</div></div></div>`;
}; }
{ const _t = Act['ms-todo']; if (_t) Act['ms-todo'] = function (el) { Mission.neOpen = el.dataset.id; return _t.apply(this, arguments); }; }
