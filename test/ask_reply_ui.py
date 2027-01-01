"""Check repeated microphone greetings and Voice on/off with bundled Deepgram clips."""
import json
from ask_deepgram_ui import PHONE
from people_ui import ThreadingHTTPServer, Thread, Page, sync_playwright, SEED, ACCESS_RESET, LOOK


def test():
    with ThreadingHTTPServer(('127.0.0.1', 0), Page) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/index.html'
        browser = pw.chromium.launch(args=['--disable-webgl'])
        ctx = browser.new_context(viewport={'width':390, 'height':844}, is_mobile=True,
            has_touch=True, locale='en-US', timezone_id='Asia/Dubai', color_scheme=LOOK,
            user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36',
            reduced_motion='reduce', service_workers='block')
        ctx.route('**/*', lambda route: route.continue_() if route.request.url == url else route.abort())
        ctx.add_init_script(PHONE)
        p = ctx.new_page()
        p.set_default_timeout(12000)
        p.set_default_navigation_timeout(60000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url)
        seed = p.evaluate(SEED, LOOK)
        p.add_init_script('localStorage.clear();localStorage.setItem("himma.v1",'+json.dumps(seed)+');')
        p.reload()

        def profile(key, age, fitted):
            p.evaluate(ACCESS_RESET, [key, False, seed])
            p.evaluate("""([age,fit])=>{
                const s=State.get(); s.person.age=String(age);
                Object.assign(s.settings,{askFit:fit,himmaVoice:true});
                spy.audio=[]; AskFit.wear(); UI.go('ask'); Turn.GAP=75;
            }""", [age,fitted])
            p.wait_for_selector('#readBtn[role=switch]')

        def switch(on):
            p.wait_for_function("""on=>Quiet.on!==on &&
                document.querySelector('#readBtn').getAttribute('aria-checked')===String(on) &&
                document.querySelector('#readBtn').innerText.includes(on?'Voice on':'Voice off')""", arg=on)

        def ask(on):
            if not p.evaluate('Hands.on'):
                p.tap('#bigMic')
            p.wait_for_function('Mic.active && Mic.open!==false')
            p.evaluate("""()=>{
                spy.audio=[];
                HimmaNative.onPartial('hey'); HimmaNative.onPartial('hey how');
                HimmaNative.onPartial('hey how are you'); HimmaNative.onHeard('hey how are you');
            }""")
            p.wait_for_function("document.querySelector('#hmAgent .hm-copy').innerText.includes('thank you for asking')")
            p.wait_for_function('!Hands.thinking && Mic.active && Mic.open!==false && !Speech.speaking && !Natural.playing')
            data = p.evaluate('[spy.audio,spy.device,spy.speech,spy.posts,spy.voice,spy.ai.length]')
            audio, device, speech, posts, remote, ai = data
            assert not (device or speech or posts or remote or ai or errors), (data, errors)
            if on:
                assert all(a['size']>512 and a['type']=='audio/mpeg' for a in audio), data
                assert ' '.join(a['text'] for a in audio).count('thank you for asking')==1, data
            else:
                assert not audio, data
            assert p.is_visible('#hmSuggestionTitle'), 'Missing follow-up choices'
            assert p.locator('.tabbar .tab:visible').count() == 5
            switch(on)

        for age in (28, 8):
            profile('autism', age, False)
            switch(True)
            ask(True)
            ask(True)
            p.tap('#readBtn')
            switch(False)
            ask(False)
            p.tap('#readBtn')
            switch(True)
            ask(True)
            print('OK repeated greeting, off and back on, age', age)
        for name, age in [('autism',8), ('hearing',28), ('autism+hearing',28)]:
            profile(name, age, True)
            switch(False)
            assert not p.evaluate('spy.audio.length || spy.speech.length || spy.device.length')
            p.tap('#readBtn')
            switch(True)
            ask(True)
            print('OK starts silent, explicit voice switch plays bundled Thalia', name)
        assert not errors, errors
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    test()
