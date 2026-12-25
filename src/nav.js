/* Himmapod — the phone's Back button and keyboard for full-screen views (website).
   The Talk board, the shared map, "I'm lost" and the emergency card each add a step to the browser history,
   so Back closes them instead of leaving the app. Escape closes the Talk board too.
   Focus moves into a view when it opens and back to the button that opened it when it closes.
   (Inside the Android app, the app's own Back handling does this.) */
const Overlays = (() => {
  const views = {
    board: { get: () => typeof Board !== 'undefined' ? Board : null, open: () => Board.isOpen(), el: () => Board.el },
    cmap: { get: () => typeof CMap !== 'undefined' ? CMap : null, open: () => CMap.isOpen(), el: () => CMap.el },
    lost: { get: () => typeof Lost !== 'undefined' ? Lost : null, open: () => Lost.isOpen(), el: () => Lost.el },
    mycard: { get: () => MyCard, open: () => MyCard.isOpen(), el: () => MyCard.el },
    helpcard: { get: () => HelpCard, open: () => HelpCard.isOpen(), el: () => HelpCard.el },
    ecard: { get: () => ECard, open: () => $('#ecard').classList.contains('show'), el: () => $('#ecard') },
    fs: { get: () => typeof FS !== 'undefined' ? FS : null, open: () => FS.isOpen(), el: () => FS.el },
  };
  const stack = []; const openers = {}; let skip = 0, fromPop = false;
  const useHistory = () => !window.HimmaAndroid && !!(window.history && history.pushState);
  const focusIn = (el) => setTimeout(() => { if (!el) return; const f = el.querySelector('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { } }, 40);
  Object.entries(views).forEach(([name, v]) => {
    const obj = v.get(); if (!obj) return;
    const _open = obj.open, _close = obj.close;
    obj.open = function () {
      const was = v.open(); const active = document.activeElement; const r = _open.apply(this, arguments);
      if (!was && v.open()) {
        openers[name] = active && active !== document.body ? { el: active, act: active.dataset && active.dataset.act } : null; focusIn(v.el());
        if (useHistory()) { try { history.pushState({ hpo: name }, ''); stack.push(name); } catch (e) { } }
      }
      return r;
    };
    obj.close = function () {
      const was = v.open(); const r = _close.apply(this, arguments);
      if (was && !v.open()) {
        const i = stack.lastIndexOf(name);
        if (i >= 0) { stack.splice(i, 1); if (!fromPop && history.state && history.state.hpo === name) { skip++; history.back(); } }
        const o = openers[name]; delete openers[name];
        // the screen behind may have been drawn again, so find the same button again if needed
        if (o) setTimeout(() => { let el = o.el && document.contains(o.el) && o.el.offsetParent !== null ? o.el : null; if (!el && o.act) el = $$(`[data-act="${o.act}"]`).find(x => x.offsetParent !== null) || null; if (el) try { el.focus({ preventScroll: true }); } catch (e) { } }, 60);
      }
      return r;
    };
  });
  window.addEventListener('popstate', () => {
    if (skip > 0) { skip--; return; }
    const name = stack.pop(); if (!name) return; const v = views[name];
    if (name === 'hm') {
      if (UI.sheetOpen) { UI.closeSheet(); push('hm'); return; }
      Himma.back(true); return;
    }
    if (name === 'ez') { if (UI.sheetOpen) { UI.closeSheet(); push('ez'); return; } Easy.back(true); return; }   // a small page ("Today's plan", "Settings"…): Back goes up one page
    if (name === 'mycard' && MyCard.turned && !UI.sheetOpen) { MyCard.turned = false; MyCard.paint(); push('mycard'); return; }   // the big turned photo: Back makes it small again
    // a form open over the board or the map: Back closes only the form, and the view keeps its Back step
    if (UI.sheetOpen) { UI.closeSheet(); if (v && v.get() && v.open()) { try { history.pushState({ hpo: name }, ''); stack.push(name); } catch (e) { } } return; }
    // Family Support has screens inside it: Back goes up one screen, and only closes it from its dashboard
    if (name === 'fs' && v && v.get() && v.open() && FS.view !== 'home' && FS.cur()) { FS.back(); if (FS.isOpen()) { try { history.pushState({ hpo: name }, ''); stack.push(name); } catch (e) { } } return; }
    if (v && v.get() && v.open()) { fromPop = true; try { v.get().close(); } finally { fromPop = false; } }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !UI.sheetOpen && typeof Board !== 'undefined' && Board.isOpen()) { e.preventDefault(); Board.close(); } });
  // Tab stays inside what is on top (keyboard and switch users): a form sheet, the welcome page, or an open view
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || (typeof Tour !== 'undefined' && Tour.isOpen() && !UI.sheetOpen)) return;
    const top = UI.sheetOpen ? { el: () => $('#sheet') } : $('#onboard').classList.contains('show') ? { el: () => $('#onboard') } : ['lost', 'ecard', 'mycard', 'helpcard', 'fs', 'cmap', 'board'].map(n => views[n]).find(v => v.get() && v.open()); if (!top) return;
    const el = top.el(); const f = [...el.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (i === -1 && el.contains(document.activeElement) && !e.shiftKey) return;   // the sheet itself has the focus: the browser goes to its first button
    if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  });
  // a button in a row of choices says if it is the chosen one (screen readers)
  const press = () => $$('.seg button:not([role]), #rKind .chip').forEach(b => { const v = String(b.classList.contains('on')); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
  document.addEventListener('click', () => setTimeout(press, 0)); { const _s = UI.sheet; UI.sheet = function () { const r = _s.apply(this, arguments); press(); return r; }; }
  function push(name) { if (!useHistory()) return; try { history.pushState({ hpo: name }, ''); stack.push(name); } catch (e) { } }
  /** the page went back by itself: take its steps (or only the last n) out of the browser history too */
  function drop(name, n = 99) { let k = 0; while (k < n && stack[stack.length - 1] === name) { stack.pop(); k++; } if (k && !fromPop && history.state && history.state.hpo === name) { skip++; history.go(-k); } }
  return { stack, push, drop };
})();
