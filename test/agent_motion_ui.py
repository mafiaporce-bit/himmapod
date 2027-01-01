"""Check Himma's actual movements in a fitted Ask conversation on a simulated phone.
Only a fictional profile, local page and bundled English audio are used.
Run python3 test/agent_motion_ui.py dark (or light) after building index.html.
"""
import json
from people_ui import (ACCESS_PHONE, ACCESS_RESET, LOOK, Page, SEED, Thread,
                       ThreadingHTTPServer, sync_playwright)


# Keep the mock Android microphone, but play the real Thalia MP3s.
PHONE = ACCESS_PHONE.replace(
    "document.addEventListener('DOMContentLoaded',()=>{Recorded.find=()=>null});", ""
)


def test():
    with ThreadingHTTPServer(('127.0.0.1', 0), Page) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/index.html'
        browser = pw.chromium.launch(args=['--disable-webgl'])
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True,
            has_touch=True, color_scheme=LOOK, reduced_motion='no-preference',
            locale='en-US', timezone_id='Asia/Dubai', service_workers='block',
            user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36')
        ctx.route('**/*', lambda r: r.continue_() if r.request.url == url else r.abort())
        ctx.add_init_script(PHONE)
        p = ctx.new_page()
        p.set_default_timeout(16000)
        p.set_default_navigation_timeout(60000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url)
        seed = json.loads(p.evaluate(SEED, LOOK))
        # Start without a manual motion choice so only the profile pauses the background.
        seed['settings'].pop('moving', None)
        seed['settings']['himmaVoice'] = True
        p.evaluate(ACCESS_RESET, ['autism', False, json.dumps(seed)])
        p.evaluate("State.saveNow()")
        p.reload()
        p.evaluate("UI.go('ask')")

        def check_motion(label, expected):
            p.wait_for_function("UI.tab==='ask' && Stage.state && !Stage.moving")
            p.wait_for_timeout(250)
            assert p.evaluate("document.body.classList.contains('nomove') && Scene.still()"), label
            start = p.evaluate('agentMood.T')
            if expected:
                p.wait_for_function('t => agentMood.T > t + .1', arg=start, timeout=6000)
            else:
                p.wait_for_timeout(600)
                assert p.evaluate('agentMood.T') == start, label
            print('OK', label)

        def parent_cycle():
            for enabled in (True, False):
                p.evaluate("UI.go('family'); Easy.open('settings')")
                p.click('[data-act=md-parent-tog]')
                p.wait_for_function("v => AskFit.S().parentMode===v", arg=enabled)
            p.locator('#sheetFoot .btn:not(.primary)').first.click()
            p.wait_for_function("!UI.sheetOpen && !AskFit.S().parentMode && !AskFit.locked()")

            p.evaluate("UI.go('ask')")

        check_motion('Himma moves after reload with a still background', True)
        parent_cycle()
        check_motion('Himma moves after leaving Parent mode', True)
        p.emulate_media(reduced_motion='reduce')
        check_motion('Phone motion preference stops Himma', False)
        p.emulate_media(reduced_motion='no-preference')
        check_motion('Motion resumes when allowed', True)

        assert p.locator('.tabbar .tab:visible').count() == 5
        if p.evaluate('Quiet.on'):
            p.tap('#readBtn')
        p.tap('#bigMic')
        p.wait_for_function("Mic.active && Mic.open!==false && agentMood.J>.85")
        # Measure each frame from the listening ear through the glide and first speaking hop.
        p.evaluate("""()=>{
          window.framesSeen=[];
          function sample(){
            const b=Stage.rect(), orb=document.querySelector('#hmAgent .hm-orb');
            if(b && orb) framesSeen.push({y:b.y+b.height/2, h:b.height,
              speaking:!!Recorded.now && Speech.voicing && orb.dataset.mode==='speaking',
              lift:b.bottom-orb.getBoundingClientRect().bottom});
            if(framesSeen.length<1200) window.nextFrame=requestAnimationFrame(sample);
          }
          sample();
          HimmaNative.onPartial('I feel sad');
          HimmaNative.onHeard('I feel sad');
        }""")
        p.wait_for_function("""Stage.small && !Stage.moving && Stage.hops>0 &&
            framesSeen.some(f=>f.speaking && f.lift>3)""")
        frames = p.evaluate("cancelAnimationFrame(nextFrame); framesSeen")
        start, end = frames[0], frames[-1]
        assert end['y'] - start['y'] > 150 and start['h'] > end['h'] + 30, (start, end)
        assert any(start['y'] + 20 < f['y'] < end['y'] - 20 and
                   end['h'] + 3 < f['h'] < start['h'] - 3 for f in frames), 'No glide'
        assert p.evaluate("""()=>{
          const b=Stage.rect(), c=document.querySelector('#composer').getBoundingClientRect();
          return Math.abs(b.bottom-c.top)<8 && Math.abs(b.left+b.width/2-c.left-c.width/2)<3 &&
            Scene.still() && !spy.voice && !spy.speech.length && !spy.ai.length;
        }""")
        print('OK listening, descent above composer and speaking hop during local audio',
              round(start['y']), 'to', round(end['y']), 'px')

        p.evaluate("""Hands.stop(); Speech.stop(); UI.go('ask');
          $('#askInput').value='turn animations off'; Act.send()""")
        p.wait_for_function("State.get().chat.at(-1)?.text==='The pictures stand still now.'")
        check_motion('Manual motion off', False)
        parent_cycle()
        check_motion('Manual motion off survives Parent mode', False)
        p.evaluate("UI.go('family'); Easy.open('set-look')")
        p.click('[data-act=tog-moving][aria-checked=false]')
        p.wait_for_selector('[data-act=tog-moving][aria-checked=true]')
        p.evaluate("UI.go('ask')")
        check_motion('Re-enabled with the Moving pictures switch', True)
        parent_cycle()
        check_motion('Manual motion on survives Parent mode', True)
        assert not errors, errors
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    test()
