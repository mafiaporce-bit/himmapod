#!/usr/bin/env python3
"""The design checker. Opens every screen with the made-up demo family, takes a picture and measures it:
letters too small or too big, too many letter sizes, text cut off or outside the screen, text on top of other text,
weak contrast, buttons that are too small, and the same option twice on one screen.
  python3 test/design_ui.py light|dark          one phone, fails on a serious problem (the normal test)
  python3 test/design_ui.py all <folder>        every variant, pictures and findings.json for the team check (ATC)"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]; MODE = sys.argv[1] if len(sys.argv) > 1 else 'dark'
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'test' / 'shots' / 'design'; OUT.mkdir(parents=True, exist_ok=True)
# name: (what opens it). Everything is reset to Today before each screen.
SCREENS = {
 'ask': "UI.go('ask')", 'ask-more': "UI.go('ask');Act['hm-more']&&document.querySelector('#hmAgent [data-act=hm-more]').click()",
 'chat': "UI.go('ask');Chat.ask('What is my plan today?')", 'today': "UI.go('today')", 'plan': "UI.go('today');Easy.open('plan')", 'needs': "UI.go('today');Easy.open('needs')",
 'job': "UI.go('today');Act['ms-new']({dataset:{}})", 'reminder': "UI.go('today');Easy.open('plan');document.querySelector('[data-act=new-reminder]').click()",
 'benefits': "UI.go('benefits')", 'benefit': "UI.go('benefits');document.querySelector('#s-benefits .tlgrid [data-act=edit-benefit]').click()",
 'guide': "UI.go('benefits');Act['guide-open']({dataset:{key:Object.keys(GUIDES)[0]}})", 'offers': "Act['go-offers']()",
 'offer': "Act['go-offers']();document.querySelector('#s-services [data-act=offer-open]').click()", 'offer-add': "Act['go-offers']();document.querySelector('[data-act=offer-add]').click()",
 'mycard': "UI.go('services');document.querySelector('[data-act=mc-open]').click()", 'helpme': "UI.go('family');document.querySelector('[data-act=hc-open]').click()",
 'places': "UI.go('places')", 'place-add': "UI.go('places');document.querySelector('[data-act=add-place]').click()", 'place': "UI.go('places');document.querySelector('#s-places [data-act=open-place],#s-places [data-act=edit-place]').click()",
 'family': "UI.go('family')", 'people': "UI.go('family');Easy.open('people')", 'letters': "UI.go('services');Easy.open('letters')", 'services': "UI.go('services')", 'medcard': "UI.go('family');Easy.open('medcard')", 'community': "UI.go('community')", 'share-what': "UI.go('community');Act['cm-what']()", 'share-form': "UI.go('community');Comm.start('offer','free')", 'person': "UI.go('family');Act['edit-person']({dataset:{}})", 'profile': "UI.go('family');Easy.open('person')", 'medical': "UI.go('family');Act['edit-medical']({dataset:{}})", 'share': "UI.go('family');Act['fam-open']({dataset:{}})",
 'settings': "UI.go('family');Easy.open('settings')", 'set-lang': "UI.go('family');Easy.open('set-lang')", 'set-look': "UI.go('family');Easy.open('set-look')", 'set-voice': "UI.go('family');Easy.open('set-voice')", 'set-ai': "UI.go('family');Easy.open('set-ai')", 'set-help': "UI.go('family');Easy.open('set-help')",
 'emergency': "ECard.open()", 'qr': "UI.go('family');Act['qr-open']({dataset:{}})", 'lost': "UI.go('family');Act['lost']({dataset:{}})", 'board': "Board.open()", 'pictures': "UI.go('today');Act['open-pics']({dataset:{}})",
 'support-empty': "FS.open()", 'support-more': "FS.open()>>>KID();FS.go('home');document.querySelector('#fsv .fsparents').open=true", 'support': "FS.open()>>>KID();FS.go('home')", 'learn': "FS.open()>>>KID();FS.go('learn')", 'game': "FS.open()>>>KID();FS.go('learn')>>>document.querySelector('#fsv [data-act=ln-start]').click()", 'parents': "FS.open()>>>KID();FS.go('parents')", 'lesson': "FS.open()>>>KID();FS.go('parents')>>>document.querySelector('#fsv [data-v=lesson]').click()", 'specialist': "FS.open()>>>KID();FS.go('lnask')", 'own-pictures': "FS.open()>>>KID();FS.go('lnpics')",
}
# name: width, height, phone, settings
VARIANTS = {
 'phone': (390, 844, True, {}), 'phone-big': (390, 844, True, {'textSize': 3}), 'small-big': (320, 640, True, {'textSize': 3}), 'phone-ar': (390, 844, True, {'lang': 'ar'}), 'small-ml': (320, 640, True, {'lang': 'ml', 'textSize': 2}),
 'phone-light': (390, 844, True, {'theme': 'light'}), 'phone-contrast': (390, 844, True, {'contrast': True}), 'phone-easy': (390, 844, True, {'simple': True}), 'tablet': (820, 1180, True, {}), 'pc': (1366, 768, False, {}), 'pc-wide': (1920, 1080, False, {}),
}
HELP = "window.KID=()=>{if(!FS.profiles.length){const p=FS.newProfile('Sami','6-8');FS.profiles.push(p);FS.setActive(p.id)}}"
MEASURE = r"""() => {
  const W = innerWidth, H = innerHeight, out = [], add = (kind, level, el, note) => out.push({kind, level, text: (el.innerText || el.getAttribute('aria-label') || el.className || el.tagName).toString().trim().slice(0, 60), note});
  const layers = ['#sheet.show', '#fsv.show', '#board.show', '#ecard.show', '.hcfull', '#mcv.show'].map(q => document.querySelector(q)).filter(e => e && e.getBoundingClientRect().width);
  const shown = el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.visibility !== 'hidden' && +s.opacity > .05 && r.width > 2 && r.height > 2 && (!el.checkVisibility || el.checkVisibility({opacityProperty: true})); };
  const inert = el => el.closest('[inert],[aria-hidden=true],[hidden]');
  const hit = (el, x, y) => { const e = document.elementFromPoint(x, y); return e && (el === e || el.contains(e) || e.contains(el)); };
  // text pieces on the screen that nothing covers
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), T = []; let n;
  while ((n = walk.nextNode())) { const s = n.data.trim(), el = n.parentElement; if (!s || !el || ['SCRIPT','STYLE','OPTION'].includes(el.tagName) || inert(el) || el.closest('svg') || !shown(el)) continue; const g = document.createRange(); g.selectNodeContents(n); const rs = [...g.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!rs.length) continue;
    const r = g.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) continue; T.push({el, s, r, rs, top: hit(el, Math.min(W - 1, Math.max(0, r.left + r.width / 2)), Math.min(H - 1, Math.max(0, r.top + r.height / 2)))}); }
  const live = T.filter(t => t.top), base = parseFloat(getComputedStyle(document.documentElement).fontSize), sizes = {};
  live.forEach(t => { const f = parseFloat(getComputedStyle(t.el).fontSize), k = Math.round(f * 2) / 2; (sizes[k] = sizes[k] || []).push(t.s.slice(0, 24)); if (f < 11) add('letters too small', 'serious', t.el, f + 'px'); else if (f < 12) add('letters small', 'look', t.el, f + 'px'); if (f > base * 2.6) add('letters very big', 'look', t.el, f + 'px'); });
  if (Object.keys(sizes).length > 9) out.push({kind: 'many letter sizes', level: 'look', text: '', note: Object.keys(sizes).length + ' sizes: ' + Object.keys(sizes).join(', ')});
  live.forEach(t => { if (t.r.left < -2 || t.r.right > W + 2) { let sc = t.el, ok = false; while ((sc = sc.parentElement)) if (/(auto|scroll)/.test(getComputedStyle(sc).overflowX) && sc.scrollWidth > sc.clientWidth) ok = true; if (!ok) add('outside the screen', 'serious', t.el, Math.round(t.r.left) + ' to ' + Math.round(t.r.right)); } });
  if (document.documentElement.scrollWidth > W + 1) out.push({kind: 'page scrolls sideways', level: 'serious', text: '', note: document.documentElement.scrollWidth + ' > ' + W});
  live.forEach(t => { for (let e = t.el, i = 0; e && i < 3; e = e.parentElement, i++) { const c = getComputedStyle(e); if (/(hidden|clip)/.test(c.overflowX + c.overflowY) && e.clientWidth > 4 && (e.scrollWidth > e.clientWidth + 2 && t.r.right > e.getBoundingClientRect().right + 2 || t.r.bottom > e.getBoundingClientRect().bottom + 4 && /(hidden|clip)/.test(c.overflowY))) { add('text cut off', 'serious', t.el, 'in ' + (e.id || e.className).toString().slice(0, 30)); break; } } });
  // text on text
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j]; if (a.el.contains(b.el) || b.el.contains(a.el) || !!a.el.closest('.tabbar') !== !!b.el.closest('.tabbar') || !!a.el.closest('.foot,.hcfoot') !== !!b.el.closest('.foot,.hcfoot')) continue; let bad = 0; for (const x of a.rs) for (const y of b.rs) { const w = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (w > 3 && h > Math.min(x.height, y.height) * .4) bad = Math.max(bad, w * h); } if (bad > 30) add('text on text', 'serious', a.el, 'with "' + b.s.slice(0, 30) + '"'); }
  const ball = document.querySelector('body.hm-chat .hm-voice'); if (ball) { const r = ball.getBoundingClientRect(), bg = getComputedStyle(document.querySelector('#hmAgent')); if (bg.position === 'sticky' && bg.backgroundImage === 'none' && bg.backgroundColor === 'rgba(0, 0, 0, 0)') add('picture on text', 'serious', ball, 'the ball has no background'); }
  // contrast on plain colours, see-through colours are mixed
  const rgb = s => { const m = s.match(/[\d.]+/g); if (!m) return null; if (/^color\(srgb/.test(s)) return [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1].map(Number); return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]; }, mix = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const dark = document.documentElement.dataset.theme !== 'light' || document.body.dataset.tab === 'ask', hc = document.documentElement.dataset.contrast === 'high';
  live.forEach(t => { if (t.s === '✓') return; const s = getComputedStyle(t.el); let stack = [], e = t.el, pic = false; while (e) { const c = getComputedStyle(e), b = rgb(c.backgroundColor); if (c.backgroundImage !== 'none' && e !== document.body && e.id !== 'fsv') { pic = true; break; } if (b && b[3] > 0) { stack.push(b); if (b[3] >= 1) break; } e = e.parentElement; } if (pic || t.el.closest('.scene,svg,:disabled,[aria-disabled=true]')) return; let bg = hc ? rgb(getComputedStyle(document.body).backgroundColor) : dark ? [13, 32, 72, 1] : [252, 244, 228, 1]; stack.reverse().forEach(c => bg = mix(c, bg)); const fg = rgb(s.color); if (!fg) return; const f = mix(fg, bg), a = lum(f.slice(0, 3)), b = lum(bg.slice(0, 3)), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), px = parseFloat(s.fontSize), need = px >= 24 || px >= 18.6 && +s.fontWeight >= 700 ? 3 : 4.5; if (k < need) add('weak contrast', k < need * .7 ? 'serious' : 'look', t.el, k.toFixed(1) + ' (needs ' + need + ')'); });
  // buttons
  const B = [...document.querySelectorAll('button,a[href],input,select,textarea,[role=button]')].filter(e => shown(e) && !inert(e)).map(e => ({e, r: e.getBoundingClientRect()})).filter(b => b.r.top < H && b.r.bottom > 0 && hit(b.e, Math.min(W - 1, Math.max(0, b.r.left + b.r.width / 2)), Math.min(H - 1, Math.max(0, b.r.top + b.r.height / 2))));
  B.forEach(b => { if (Math.min(b.r.width, b.r.height) < 40 && !b.e.matches('.toggle') && !['file', 'checkbox', 'radio'].includes(b.e.type)) add('button small', Math.min(b.r.width, b.r.height) < 28 ? 'serious' : 'look', b.e, Math.round(b.r.width) + ' x ' + Math.round(b.r.height)); });
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if (a.e.contains(b.e) || b.e.contains(a.e)) continue; const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); const under = e => e.closest('.foot,.hcfoot') || document.body.classList.contains('st-small') && e.closest('#bigMic,.hm-voice') /* her place above the text box: the list fades out under her and scrolls */, one = a.e.parentElement === b.e.parentElement && (a.e.matches('input') || b.e.matches('input')); if (!one && !!under(a.e) === !!under(b.e) && w > 6 && h > 10.5 && !a.e.closest('.tabbar,.topbar,#composer') && !b.e.closest('.tabbar,.topbar,#composer')) add('buttons overlap', 'serious', a.e, 'with "' + (b.e.innerText || b.e.getAttribute('aria-label') || '').trim().slice(0, 30) + '" ' + Math.round(w) + 'x' + Math.round(h)); }
  // the same option twice on one screen (the whole page, also below the fold)
  const O = {}, scope = layers.at(-1) || document.body; [...scope.querySelectorAll('[data-act]')].filter(e => shown(e) && !inert(e)).forEach(e => { const d = {...e.dataset}; const k = d.act + '|' + Object.entries(d).filter(([x]) => !['act', 't', 'tl', 'mode'].includes(x)).map(x => x.join('=')).join(','); (O[k] = O[k] || []).push((e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40)); });
  Object.entries(O).forEach(([k, v]) => { if (v.length > 1 && !/read-screen|close|back/.test(k)) out.push({kind: 'same option twice', level: 'look', text: v.join(' / '), note: k}); });
  return {out, sizes: Object.fromEntries(Object.entries(sizes).map(([k, v]) => [k, v.length])), options: Object.entries(O).map(([k, v]) => [k, v[0]]), height: document.documentElement.scrollHeight, words: live.reduce((a, t) => a + t.s.split(/\s+/).length, 0)};
}"""


def run(pw, variants):
    found, notes = [], {}
    b = pw.chromium.launch(args=['--disable-3d-apis'])   # the simple ball: this test is about the layout, and it is much faster
    for v in variants:
        w, h, phone, st = VARIANTS[v]
        p = b.new_page(viewport={'width': w, 'height': h}, is_mobile=phone, has_touch=phone, service_workers='block', reduced_motion='reduce'); p.set_default_timeout(8000)
        p.add_init_script('try { localStorage.clear(); indexedDB.deleteDatabase("himmapod-family-support"); } catch (e) {}'); errs = []; p.on('pageerror', lambda e: errs.append(str(e))); p.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
        def start():
            p.goto((ROOT / 'index.html').as_uri(), wait_until='domcontentloaded')
        def look(name):
            p.wait_for_timeout(420); p.evaluate("document.querySelector('#toast')?.classList.remove('show')"); p.wait_for_timeout(60); r = p.evaluate(MEASURE); p.screenshot(path=str(OUT / f'{v}__{name}.jpg'), type='jpeg', quality=72)
            notes[f'{v}/{name}'] = {k: r[k] for k in ('sizes', 'options', 'height', 'words')}
            for x in r['out']: found.append({'variant': v, 'screen': name, **x})
            for e in errs: found.append({'variant': v, 'screen': name, 'kind': 'page error', 'level': 'serious', 'text': e[:120], 'note': ''})
            errs.clear()
        start(); p.evaluate("st => { Object.assign(State.get().settings, st); UI.applySettings(); Onboard.render(); }", st); look('welcome')
        for name, js in SCREENS.items():
            start(); p.evaluate("() => document.querySelector('[data-act=ob-demo]').click()"); p.wait_for_timeout(150)
            p.evaluate("st => { Object.assign(State.get().settings, {nowCard:false, brief:false, checkin:false, speakOut:false}, st); State.save(); UI.applySettings(); Pro.hide(); UI.go('today'); }", st); p.evaluate(HELP)
            try: 
                for step in js.split('>>>'): p.evaluate('() => {' + step + '}'); p.wait_for_timeout(250 if '>>>' in js else 0)
            except Exception as e: found.append({'variant': v, 'screen': name, 'kind': 'could not open', 'level': 'serious', 'text': str(e)[:140], 'note': ''}); continue
            look(name)
        p.close(); print(v, sum(x['variant'] == v for x in found), flush=True)
    b.close(); return found, notes


if __name__ == '__main__':
    with sync_playwright() as pw:
        if MODE == 'all': f, n = run(pw, sys.argv[3].split(',') if len(sys.argv) > 3 else list(VARIANTS))
        else: f, n = run(pw, ['phone-light'] if MODE == 'light' else ['phone', 'small-big'])
    (OUT / f'findings-{sys.argv[3] if len(sys.argv) > 3 else MODE}.json').write_text(json.dumps({'findings': f, 'screens': n}, ensure_ascii=False, indent=0))
    bad = [x for x in f if x['level'] == 'serious']
    for x in bad[:40] if MODE != 'all' else []: print(x)
    if MODE != 'all': assert not bad, f'{len(bad)} serious design problems'
    print('Design', MODE, 'OK' if MODE != 'all' else 'done')
