"""Check who Himma is talking to in private feelings conversations.

Only sample profiles and simulated Android speech. Block every external request.
"""
import json
from people_ui import ACCESS_PHONE, ACCESS_RESET, LOOK, SEED, Page, Thread, ThreadingHTTPServer, sync_playwright


def test():
    with ThreadingHTTPServer(('127.0.0.1', 0), Page) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/index.html'
        browser = pw.chromium.launch(args=['--disable-webgl'])
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True,
            has_touch=True, locale='en-US', timezone_id='Asia/Dubai', color_scheme=LOOK,
            user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36',
            reduced_motion='reduce', service_workers='block')
        ctx.route('**/*', lambda r: r.continue_() if r.request.url == url else r.abort())
        ctx.add_init_script(ACCESS_PHONE)
        p = ctx.new_page()
        p.set_default_timeout(15000)
        p.set_default_navigation_timeout(60000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url)
        seed = p.evaluate(SEED, LOOK)
        p.add_init_script('localStorage.clear();localStorage.setItem("himma.v1",'+json.dumps(seed)+');')
        p.reload()

        def reset(mode='autism', name='Sami'):
            p.evaluate(ACCESS_RESET, [mode, False, seed])
            p.evaluate("""name=>{
                const s = State.get();
                s.person.name=name;
                s.settings.askFit=false;
                AskFit.wear(); UI.go('ask'); Turn.GAP=50;
                Object.assign(spy,{speech:[], localSpeech:[], ai:[], calls:[], urls:[], voice:0});
            }""", name)
            p.wait_for_selector('#readBtn[role=switch]')

        def local():
            assert not errors, errors
            assert p.evaluate("""!spy.ai.length && !spy.calls.length && !spy.urls.length &&
                !spy.voice && !spy.leaks && !Soon.cur?.call && !Msg.pending && !Msg.next"""), 'Unexpected service, message or call'

        def turn(words, voice=False):
            if voice:
                if not p.evaluate('Hands.on'):
                    p.tap('#bigMic')
                p.wait_for_function('Mic.active && Mic.open!==false')
                p.evaluate("""s=>{spy.speech=[];HimmaNative.onPartial(s);HimmaNative.onHeard(s)}""", words)
                p.wait_for_function('!Hands.thinking && !Agent.busy && !Speech.speaking && Mic.active && Mic.open!==false')
            else:
                p.evaluate('s=>Chat.put(s)', words)
            local()
            return p.locator('#chat .msg.bot').last.inner_text()

        def offer(voice=False):
            answer = turn('I feel alone', voice)
            assert 'talk to me or call someone?' in answer, answer
            assert p.get_by_role('button', name='Talk to Himma', exact=True).is_visible(), answer

        for mode,name,expected in [('autism','Sami','Sami'),('parent','Sami','Sara'),('autism','','')]:
            reset(mode,name)
            speaker, role, user_name = p.evaluate("()=>{const c=Agent.context();return [c.speaker,c.user.role,c.user.name]}")
            assert (speaker,role)==(('parent','parent') if mode=='parent' else ('person','self'))
            assert user_name==expected, (speaker,role,user_name)
            first = turn('I feel sad', True)
            first_spoken = p.evaluate("spy.speech.join(' ')")
            for text in [first, first_spoken]:
                assert 'What is making you sad?' in text, text
                assert ('Sara' in text) == (expected == 'Sara') and ('Sami' in text) == (expected == 'Sami'), text
            offer(True)
            answer = turn('now I want to talk to you', True)
            for text in [answer, p.evaluate("spy.speech.join(' ')")]:
                assert 'What made you feel alone?' in text and 'Sara' not in text and 'Sami' not in text, text
            again = turn('I just want to talk with you', True)
            assert 'Take your time.' in again and 'What made you feel alone?' not in again, again
            print('OK spoken sadness, loneliness and repeated talk request', mode, expected or 'unnamed')

        for voice in [False,True]:
            reset()
            offer(voice)
            p.get_by_role('button', name='Talk to Himma', exact=True).tap()
            p.wait_for_function("Feel.live()?.k==='listen'")
            if voice:
                p.wait_for_function("Mic.active && Mic.open!==false && !Hands.thinking && !Speech.speaking")
            assert 'What made you feel alone?' in p.locator('#chat .msg.bot').last.inner_text()
            local()
            print('OK Talk to Himma button', 'during listening' if voice else 'after typing')

        reset()
        offer()
        answer = turn('No, I want to talk to you')
        assert 'What made you feel alone?' in answer, answer
        assert 'stop' in turn('I do not want to talk').lower()
        for word in ['No', 'Stop']:
            reset()
            offer()
            answer = turn(word)
            assert not p.evaluate('!!Feel.live()') and 'feel better' not in answer.lower(), answer
        print('OK declined call, refusal to talk and stop')

        reset()
        offer()
        turn('What is the weather today?')
        assert 'weather' in p.inner_text('#chat').lower().split('what is the weather today?')[-1]
        assert not p.evaluate('Agent.busy || !!Soon.cur?.call')
        print('OK weather question after the offer')

        reset()
        offer()
        turn('There is a fire')
        assert p.is_visible('#ecard.show') and not p.evaluate('spy.calls.length')
        print('OK emergency takes priority, no outgoing call')

        assert p.evaluate("""['talk to Himma','can I talk to you','now I want to talk to you',
            'No, I want to talk to you','I would like to chat with you'].every(Feel.wantsTalk)""")
        assert p.evaluate("""['no','I do not want to talk','stop','I need to talk to Dad',
            'I want to talk to you about my school','call Mom','I have trouble speaking',
            'I want to talk to you and call Dad'].every(s=>!Feel.wantsTalk(s))""")
        for mode, name, expected, forbidden in [('autism','Sami','Sami','Sara'), ('parent','Sami','Sara',''), ('autism','','','Sara')]:
            reset(mode,name)
            answer=turn('What is my name?')
            assert expected in answer and (not forbidden or forbidden not in answer), answer
        print('OK Ask speaker in profile questions and AI context')
        assert not errors, errors
        print('OK specific chat requests only')
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    test()
