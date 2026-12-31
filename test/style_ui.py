"""5.0 styles: Star and Aurora, the cube while Himma works, the morning sky. usage: python3 test/style_ui.py [port] (both themes are always checked; the common runner's word "dark" or "light" is ignored)
Made-up people only, no network. Checks: nothing flashes (canvas brightness), the cube comes after 0.9 s and goes away, a short answer has no cube,
a still cube with "moving pictures" off, the style setting, no characters in Aurora, and the contrast of text that stands on the sky."""
import subprocess, sys, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; P = next((a for a in sys.argv[1:] if a.isdigit()), '9150')
srv = subprocess.Popen(['node', 'test/dev_server.mjs', P], cwd=ROOT, stdout=subprocess.DEVNULL); time.sleep(1.2); bad = []
def ok(name, good, note=''):
    print('ok  ' if good else 'BAD ', name, note); bad.extend([] if good else [name])
# a flash in the web rules (WCAG 2.3.1) = the light changes by 10% or more, again and again. Here: one change, usually 4%, a little more when a slow computer leaves pictures out. Limit 7%
WATCH = """async ([ms, act]) => { const cv = document.createElement('canvas'); cv.width = cv.height = 48; const x = cv.getContext('2d', {willReadFrequently: true}), bg = getComputedStyle(document.documentElement).getPropertyValue('--mo2').trim() || '#0d1840', out = [], t0 = performance.now(); let done = false, cube = 0;
  while (performance.now() - t0 < ms) { const t = performance.now() - t0; if (!done && t > 400) { done = true; new Function(act)(); } await new Promise(requestAnimationFrame); const o = document.querySelector('#hmAgent .hm-orb'); x.globalAlpha = 1; x.fillStyle = bg; x.fillRect(0, 0, 48, 48); x.drawImage(o, 0, 0, 48, 48);
    const d = x.getImageData(0, 0, 48, 48).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .21 + d[i + 1] * .72 + d[i + 2] * .07; out.push([performance.now() - t0, s / 2304 / 255]); if (Cube.on) cube ||= t; }
  let top = 0; for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length && out[j][0] - out[i][0] <= 100; j++) top = Math.max(top, Math.abs(out[j][1] - out[i][1])); return { top, n: out.length, cube, end: Cube.on }; }"""
CONTRAST = """() => { const seen = []; const lum = c => { const f = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const cs = c => (c.match(/[\\d.]+/g) || []).map(Number); const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const V = n => hex(getComputedStyle(document.documentElement).getPropertyValue(n).trim()), G = [[0, V('--mo1')], [.42, V('--mo2')], [.74, V('--mo3')], [1, V('--mo4')]];
  const sky = y => { for (let i = 1; i < 4; i++) if (y <= G[i][0]) { const f = (y - G[i - 1][0]) / (G[i][0] - G[i - 1][0]); return G[i - 1][1].map((v, k) => v + (G[i][1][k] - v) * f); } return G[3][1]; };
  const w = document.createTreeWalker(document.querySelector('#app'), NodeFilter.SHOW_TEXT); let n;
  while (n = w.nextNode()) { if (!n.data.trim()) continue; const e = n.parentElement; if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('.sr,.tabbar,[hidden]')) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (r.width < 4 || r.height < 6 || r.top < 0 || r.bottom > innerHeight - 74) continue;
    const lay = []; let p = e, solid = null; for (; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage !== 'none' && !/--/.test(s.backgroundImage) && !p.matches('.topbar,#hmAgent,#composer')) { solid = 'pic'; break; } const b = cs(s.backgroundColor); if (b.length && (b[3] ?? 1) > 0) { lay.push(b); if ((b[3] ?? 1) === 1) { solid = b; break; } } } if (solid === 'pic') continue;
    let bg = solid ? solid.slice(0, 3) : sky(r.top / innerHeight); for (const b of lay.reverse()) { const a = b[3] ?? 1; const k = /^color/.test(getComputedStyle(e).backgroundColor) ? 255 : 1; bg = bg.map((v, i) => v + (b[i] * (b[0] <= 1 && b[1] <= 1 && b[2] <= 1 && a < 1 && k === 255 ? 255 : 1) - v) * a); }
    const ink = cs(getComputedStyle(e).color).slice(0, 3), a = lum(ink), b = lum(bg), c = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), size = parseFloat(getComputedStyle(e).fontSize), big = size >= 24 || size >= 18.6 && +getComputedStyle(e).fontWeight >= 600; if (c < (big ? 3 : 4.5) && !e.closest(':disabled')) seen.push(`${n.data.trim().slice(0, 26)} ${c.toFixed(1)} (${e.className || e.tagName})`); }
  return [...new Set(seen)]; }"""
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--enable-webgl', '--ignore-gpu-blocklist', '--use-gl=swiftshader'])
        def page(theme, style, still=False, w=360):
            p = b.new_page(viewport={'width': w, 'height': 760}, device_scale_factor=1); p.on('pageerror', lambda e: ok('no error', False, str(e)[:200])); p.route('**/api/**', lambda r: r.abort()); p.goto(f'http://127.0.0.1:{P}/index.html'); p.wait_for_timeout(400)
            p.evaluate("([t,s,m])=>{Demo.load();Object.assign(State.get().settings,{lang:'en',theme:t,style:s,moving:!m,darkOnce:true,nowCard:false,brief:false,aiConsent:true});State.get().chat=[];State.saveNow()}", [theme, style, still]); p.reload(); p.wait_for_timeout(800); p.evaluate("UI.go('ask')"); p.wait_for_timeout(500); return p
        for theme in ('dark', 'light'):
            for style in ('star', 'aurora'):
                p = page(theme, style); tag = f'{style} {theme}:'; busy = 'Agent.busy=true;Himma.paintVoice();'
                r = p.evaluate(WATCH, [4600, busy + 'setTimeout(()=>{Agent.busy=false;Himma.paintVoice()},2400)']); ok(tag + ' the cube comes after 0.9 s and goes away', 1200 < r['cube'] < 2300 and not r['end'], f"at {r['cube'] - 400:.0f} ms, {r['n']} pictures"); ok(tag + ' star/orb to cube and back does not flash', r['top'] < .07, f"{r['top'] * 100:.1f}% in 100 ms")
                r = p.evaluate(WATCH, [1800, busy + 'setTimeout(()=>{Agent.busy=false;Himma.paintVoice()},600)']); ok(tag + ' a short answer has no cube', not r['cube'])
                r = p.evaluate(WATCH, [2600, "const u=HimmaFace.update;u('listening');let i=0;window.q=setInterval(()=>HimmaFace.level(i++%4<2?1:.1),130);"]); ok(tag + ' listening does not flash', r['top'] < .05, f"{r['top'] * 100:.1f}%")
                r = p.evaluate(WATCH, [2600, "clearInterval(window.q);HimmaFace.update('speaking')"]); ok(tag + ' speaking does not flash', r['top'] < .05, f"{r['top'] * 100:.1f}%"); ok(tag + ' she jumps softly at the words, and keeps her figure', p.evaluate('Stage.hops') > 2 and p.evaluate('agentMood.I') > .95, str(p.evaluate('Stage.hops'))); p.close()
        for style in ('star', 'aurora'):
            p = page('dark', style, True); see = "()=>{const o=document.querySelector('#hmAgent .hm-orb');return o.toDataURL().length+':'+o.toDataURL().slice(-3000)}"
            a = p.evaluate(see); p.evaluate("()=>{Agent.busy=true;Himma.paintVoice()}"); p.wait_for_timeout(1600); on = p.evaluate('Cube.on'); c = p.evaluate(see); p.wait_for_timeout(500); d = p.evaluate(see); p.evaluate("()=>{Agent.busy=false;Himma.paintVoice()}"); p.wait_for_timeout(500); ok(style + ' nothing may move: a still cube, then the figure again', on and c == d and a != c and not p.evaluate('Cube.on')); p.close()
        p = page('dark', 'star'); p.evaluate("()=>{State.get().settings.look='moon';State.save();UI.go('family');Easy.open('set-look')}"); p.wait_for_timeout(200); p.click('.sy-aurora'); ok('the page changes at once', p.evaluate("document.documentElement.dataset.style==='aurora'&&Style.get()==='aurora'&&Look.key==='star'&&document.querySelector('.sy-aurora').getAttribute('aria-pressed')==='true'"))
        p.wait_for_timeout(700); p.reload(); p.wait_for_timeout(700); ok('the style is remembered', p.evaluate("Style.get()") == 'aurora'); p.evaluate("Style.set('star')"); ok('back to the star: the chosen character is there again', p.evaluate("Look.key") == 'moon'); p.close()
        for style in ('star', 'aurora'):
            for w in (360, 1200):
                p = page('light', style, w=w); low = {}
                for v in ('ask', 'today', 'community', 'services', 'benefits', 'places', 'family', 'settings', 'set-look'):
                    p.evaluate("v=>{if(v==='settings'||v==='set-look'){UI.go('family');Easy.open(v)}else UI.go(v)}", v); p.wait_for_timeout(350); x = p.evaluate(CONTRAST); low.update({v: x} if x else {})
                ok(f'{style} light {w}: text on the sky is clear', not low, str(low) if low else ''); p.close()
        b.close()
finally:
    srv.kill()
print('FAILED: ' + ', '.join(bad) if bad else 'all fine'); sys.exit(1 if bad else 0)
