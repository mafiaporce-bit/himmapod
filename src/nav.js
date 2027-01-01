/* Himmapod — the phone's Back button and keyboard for full-screen views (website).
   The Talk board, the shared map, "I'm lost" and the emergency card each add a step to the browser history,
   so Back closes them instead of leaving the app. Escape closes the Talk board too.
   Focus moves into a view when it opens and back to the button that opened it when it closes.
   (Inside the Android app, the app's own Back handling does this.) */
const Overlays = (() => {
  const views = {
    board: { get: () => typeof Board !== 'undefined' ? Board : null, open: () => Board.isOpen(), el: () => Board.el },
    cmap: { get: () => typeof CMap !== 'undefined' ? CMap : null, open: () => CMap.isOpen(), el: () => CMap.el },
    park: { get: () => Park, open: () => Park.isOpen(), el: () => Park.el },
    lost: { get: () => typeof Lost !== 'undefined' ? Lost : null, open: () => Lost.isOpen(), el: () => Lost.el },
    mycard: { get: () => MyCard, open: () => MyCard.isOpen(), el: () => MyCard.el },
    helpcard: { get: () => HelpCard, open: () => HelpCard.isOpen(), el: () => HelpCard.el },
    ecard: { get: () => ECard, open: () => $('#ecard').classList.contains('show'), el: () => $('#ecard') },
    fs: { get: () => typeof FS !== 'undefined' ? FS : null, open: () => FS.isOpen(), el: () => FS.el },
  };
  const stack = []; const openers = {}; let moving = false, fromPop = false;
  const useHistory = () => !window.HimmaAndroid && !!(window.history && history.pushState);
  // A form may already have placed focus in its reply field. Keep its keyboard open.
  const focusIn = (el) => setTimeout(() => { if (!el?.isConnected || el.contains(document.activeElement)) return; const f = el.querySelector('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } }, 40);
  const wire = (name, v) => {
    const obj = v.get(); if (!obj) return;
    const _open = obj.open, _close = obj.close;
    obj.open = function () {
      const was = v.open(); const active = document.activeElement; const r = _open.apply(this, arguments);
      if (!was && v.open()) {
        openers[name] = active && active !== document.body ? { el: active, act: active.dataset && active.dataset.act } : null; focusIn(v.el());
        push(name);
      }
      return r;
    };
    obj.close = function () {
      const was = v.open(); const r = _close.apply(this, arguments);
      if (was && !v.open()) {
        if (name === 'board' && FS.el?.inert) FS.el.inert = false;
        const i = stack.lastIndexOf(name);
        if (i >= 0) { stack.splice(i, 1); ask(); }
        const o = openers[name]; delete openers[name];
        // the screen behind may have been drawn again, so find the same button again if needed
        if (o) setTimeout(() => {
          let el = o.el && document.contains(o.el) && o.el.offsetParent !== null ? o.el : null;
          if (!el && o.act) el = $$(`[data-act="${o.act}"]`).find(x => x.offsetParent !== null) || null;
          // An emergency can return directly to the portrait. Do not reopen the keyboard.
          if (el?.id === 'askInput' && Himma.front) el = $('#bigMic');
          if (el) try { el.focus({ preventScroll: true }); } catch (e) { }
        }, 60);
      }
      return r;
    };
  };
  Object.entries(views).forEach(([name, v]) => wire(name, v));
  /** a full-screen page of a later file (fit.js, sign.js). back() = one page back inside it, true = it is still open */
  const more = [], add = (name, v) => { views[name] = v; more.unshift(name); wire(name, v); };
  // under: a page that opens other pages over it (trip.js). It is on top only when no other one is open
  const top = () => { const n = more.find(k => views[k].open() && !(views[k].under && Object.keys(views).some(o => o !== k && views[o].open()))); return n ? views[n] : null; };
  // Ask and the tabs it opens share one browser step above Home, below their overlays.
  // A form on Home uses that step only until it closes. No text enters history.
  const needsStep = () => State.get()?.onboarded && !Tour.isOpen() &&
    (UI.tab !== 'today' || (UI.sheetOpen && !stack.length));
  function ask() {
    if (!useHistory() || moving || fromPop) return;
    const base = needsStep() ? 1 : 0, total = base + stack.length;
    const current = history.state;
    const depth = current?.hpDepth || (current?.hpo ? 1 : 0);
    // A prompt can close and open a map in one tap. Let history.go finish before
    // pushing the new view, or the browser may undo that view's Back step.
    try {
      if (depth > total) { moving = true; history.go(total - depth); return; }
      const step = i => i <= base ? { hpDepth: i, himma: true } : { hpDepth: i, hpo: stack[i - base - 1] };
      if (depth && current.hpo !== step(depth).hpo) history.replaceState(step(depth), '');
      for (let i = depth + 1; i <= total; ++i) history.pushState(step(i), '');
    } catch (e) { moving = false; }
  }
  window.addEventListener('popstate', () => {
    if (moving) { moving = false; ask(); return; }
    fromPop = true;
    try {
      const name = stack.pop();
      if (!name) {
        if (!needsStep()) return;
        if (UI.sheetOpen) UI.closeSheet();
        else if (UI.tab !== 'ask' || !Himma.back(true)) Act['hm-home']();
        return;
      }
      // Closing a sheet leaves its parent view open, including an unanswered prompt.
      if (UI.sheetOpen) { UI.closeSheet(); push(name); return; }
      if (name === 'hm') { Himma.back(true); return; }
      if (name === 'ez') { Easy.back(true); return; }
      if (name === 'ob') { if (Start.back() === 'stay') push(name); return; }
      if (name === 'sv') { Easy.up(); return; }
      if (name === 'mycard' && MyCard.turned) { MyCard.turned = false; MyCard.paint(); push(name); return; }
      const v = views[name];
      if (!v || !v.get() || !v.open()) return;
      if (v.back && v.back()) { push(name); return; }
      if (name === 'park' && Park.adding) { Park.stopAdd(); push(name); return; }
      if (name === 'fs' && FS.view !== 'home' && FS.cur()) { FS.back(); if (FS.isOpen()) push(name); return; }
      v.get().close();
    } finally { fromPop = false; ask(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !UI.sheetOpen && typeof Board !== 'undefined' && Board.isOpen()) { e.preventDefault(); Board.close(); } });
  // Tab stays inside what is on top (keyboard and switch users): a form sheet, the welcome page, or an open view
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || (typeof Tour !== 'undefined' && Tour.isOpen() && !UI.sheetOpen)) return;
    const top = UI.sheetOpen ? { el: () => $('#sheet') } : $('#nowcard.show.over') ? { el: () => $('#nowcard') } : $('#onboard').classList.contains('show') ? { el: () => $('#onboard') } : ['lost', 'ecard', ...more, 'mycard', 'helpcard', 'board', 'fs', 'cmap', 'park'].map(n => views[n]).find(v => v.get() && v.open()); if (!top) return;
    if (!top) return;
    const el = top.el(); const f = [...el.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (i === -1 && el.contains(document.activeElement) && !e.shiftKey) return;   // the sheet itself has the focus: the browser goes to its first button
    if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  });
  // a button in a row of choices says if it is the chosen one (screen readers)
  const press = () => $$('.seg button:not([role]), #rKind .chip').forEach(b => { const v = String(b.classList.contains('on')); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
  document.addEventListener('click', () => setTimeout(press, 0));
  const sheet = UI.sheet, closeSheet = UI.closeSheet;
  UI.sheet = function () { const r = sheet.apply(this, arguments); press(); ask(); return r; };
  UI.closeSheet = function () { const r = closeSheet.apply(this, arguments); ask(); return r; };
  function push(name) { if (useHistory()) { stack.push(name); ask(); } }
  /** Remove the page's own steps when it closes without a browser Back. */
  function drop(name, n = 99) {
    while (n-- > 0 && stack[stack.length - 1] === name) stack.pop();
    ask();
  }
  /** exactly n steps of this kind stay */
  function keep(name, n) { if (!useHistory()) return; let i = stack.filter(x => x === name).length; while (i > n && stack[stack.length - 1] === name) { stack.pop(); i--; } while (i++ < n) stack.push(name); ask(); }
  return { stack, push, drop, keep, ask, add, top };
})();
