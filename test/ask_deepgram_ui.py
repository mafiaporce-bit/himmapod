"""Check the Ask voice, child opt-in and local clips on a simulated Android phone.

Run from the app directory with python3 test/ask_deepgram_ui.py dark (or light).
All profiles, recognition input and service responses are fictional.
"""
import json
from people_ui import (ACCESS_PHONE, ACCESS_RESET, LOOK, Page, SEED, Thread,
                       ThreadingHTTPServer, sync_playwright)


# The general phone mocks disable all recordings. Here we need the actual clips
# built into index.html. Only the audio output and network are simulated.
PHONE = ACCESS_PHONE.replace(
    "document.addEventListener('DOMContentLoaded',()=>{Recorded.find=()=>null});", ""
) + r"""
(() => {
  const mock = window.fetch;
  spy.posts = [];
  spy.audio = [];
  window.fetch = async (url, options = {}) => {
    if (!String(url).includes('/api/voice')) return mock(url, options);
    if (options.method !== 'POST')
      return Response.json({ok:true, service:'himma-voice', by:'deepgram', on:true});
    spy.posts.push(JSON.parse(options.body));
    await new Promise(resolve => setTimeout(resolve, 25));
    return new Response(new Uint8Array(512), {headers:{'content-type':'audio/mpeg'}});
  };
  document.addEventListener('DOMContentLoaded', () => {
    Natural.sound = async (blob, text) => {
      spy.audio.push({text, size:blob.size, type:blob.type});
      await new Promise(resolve => setTimeout(resolve, 35));
    };
  });
})();
"""


def test():
    with ThreadingHTTPServer(('127.0.0.1', 0), Page) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/index.html'
        browser = pw.chromium.launch(args=['--disable-webgl'])
        ctx = browser.new_context(viewport={'width':390, 'height':844}, is_mobile=True,
            has_touch=True, locale='en-US', timezone_id='Asia/Dubai', color_scheme=LOOK,
            user_agent='Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36',
            reduced_motion='reduce', service_workers='block')
        ctx.route('**/*', lambda r: r.continue_() if r.request.url == url else r.abort())
        ctx.add_init_script(PHONE)
        p = ctx.new_page()
        p.set_default_timeout(16000)
        p.set_default_navigation_timeout(60000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url)
        seed = p.evaluate(SEED, LOOK)
        p.add_init_script('localStorage.clear();localStorage.setItem("himma.v1",'+json.dumps(seed)+');')
        p.reload()
        p.evaluate(ACCESS_RESET, ['autism', False, seed])
        p.evaluate("""()=>{
          const s = State.get();
          s.person.blood = 'AB+';
          Object.assign(s.settings, {askFit:false, parentMode:false, himmaVoice:true,
            liveVoice:true, liveVoiceV:2, quiet:false});
          delete s.settings.childAskVoice;
          AskFit.wear(); State.saveNow(); UI.go('ask'); Turn.GAP=75;
        }""")
        assert p.evaluate("""()=>{const s=State.get();return s.person.age==='8' &&
            s.user.role==='parent' && s.person.name==='Sami' && s.user.name==='Sara' &&
            !Quiet.on && !s.settings.parentMode && !s.settings.askFit &&
            s.settings.liveVoice && !s.settings.childAskVoice && Recorded.on}""")

        def ask(question, answer='Unexpected AI request'):
            p.evaluate("""message=>{
              Object.assign(spy, {speech:[], posts:[], audio:[], ai:[], reply:{message}});
              if (!Hands.on) Hands.start();
            }""", answer)
            p.wait_for_function('Mic.active && Mic.open!==false')
            p.evaluate("""question=>{
              HimmaNative.onPartial(question); HimmaNative.onHeard(question);
            }""", question)
            p.wait_for_function("""!Hands.thinking && !Agent.busy && !Speech.speaking &&
              !Natural.playing && (!Hands.on || Mic.active && Mic.open!==false)""")
            result = p.evaluate("""()=>({
              audio:spy.audio, phone:spy.speech, posts:spy.posts, ai:spy.ai.length,
              screen:Himma.front ? $('#hmAgent .hm-copy')?.innerText : $$('#chat .msg.bot').at(-1)?.innerText
            })""")
            assert not errors, (question, errors)
            return result

        def ask_ai(answer):
            result = ask('Why are flamingos pink?', answer)
            assert result['ai']==1 and answer in result['screen'], result
            return result

        def consent(allow):
            p.evaluate("Hands.stop(); UI.go('family'); Easy.open('set-voice')")
            p.locator('#s-family [data-act=tog-child-voice]').click()
            p.wait_for_selector('#sheet.show')
            assert 'Deepgram' in p.inner_text('#sheetBody')
            assert not p.evaluate('State.get().settings.childAskVoice')
            p.locator('#sheetFoot .primary' if allow else '#sheetFoot .btn:not(.primary)').first.click()
            p.wait_for_selector('#sheet.show', state='hidden')
            p.wait_for_function('v=>!!State.get().settings.childAskVoice===v', arg=allow)
            p.evaluate("UI.go('ask')")

        p.tap('#bigMic')
        for words, expected in [('hey how are you', 'thank you for asking'),
                                ('I feel sad', 'making you sad'),
                                ('I feel alone', 'feeling alone'),
                                ('now I want to talk to you', 'what made you feel alone')]:
            result = ask(words)
            assert result['audio'] and not any(result[k] for k in ('posts','phone','ai')), (words,result)
            assert all(a['size']>0 and a['type']=='audio/mpeg' and a['text'].strip()
                       for a in result['audio']), result
            assert expected in ' '.join(a['text'] for a in result['audio']).lower(), result
            assert 'Sara' not in result['screen'] and 'Friday' not in result['screen'], result
            assert all(name not in json.dumps(result['audio']) for name in ('Sami','Sara')), result
            if words=='I feel sad':
                assert 'Sami' in result['screen'], result
            print('OK local Thalia audio', words)

        assert not ask_ai('Their food contains colorful pigments.')['posts']
        consent(False)
        assert not ask_ai('Their feathers take color from food.')['posts']
        print('OK adult permission alone and a declined child request both keep speech offline')
        consent(True)
        sentence = 'Pink pigments in food color their feathers.'
        result = ask_ai(sentence)
        assert len(result['posts'])==1 and not result['phone'], result
        post = result['posts'][0]
        assert post['by']=='deepgram' and post['lang']=='en' and post['text']==sentence, result
        assert [a['text'] for a in result['audio']]==[sentence] and result['audio'][0]['size']==512, result
        print('OK explicit child consent, public English reply through simulated Deepgram')

        result = ask('What is my blood type?')
        assert 'AB+' in result['screen'] and not result['posts'] and not result['ai'], result
        p.evaluate("Hands.stop(); UI.go('today'); UI.go('ask')")
        p.tap('#readBtn')
        p.wait_for_function('Quiet.on')
        result = ask_ai('Flamingos get their pink color from what they eat.')
        assert not any(result[k] for k in ('audio','phone','posts')), result
        assert not errors, errors
        print('OK private card details and Voice off')
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    test()
