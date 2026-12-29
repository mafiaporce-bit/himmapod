#!/usr/bin/env python3
"""Records Himma's fixed English sentences once, with the Deepgram voice Thalia. Runs only on GitHub (record-voice.yml).
The key comes from the hidden secret DEEPGRAM_API_KEY. Only the fixed sentences in sentences.json are sent:
never a name, a plan, a medicine or a place. mip_opt_out: Deepgram does not train on them."""
import json, os, pathlib, sys, time, urllib.error, urllib.request
HERE = pathlib.Path(__file__).parent; OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else HERE / 'en'); OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get('DEEPGRAM_URL', 'https://api.deepgram.com'); KEY = os.environ.get('DEEPGRAM_API_KEY', '').strip()
if not KEY: sys.exit('The secret DEEPGRAM_API_KEY is not there yet. Add it in GitHub: Settings, Secrets and variables, Actions.')
URL = f'{BASE}/v1/speak?model=aura-2-thalia-en&encoding=mp3&bit_rate=32000&mip_opt_out=true'
total = 0
for name, text in json.loads((HERE / 'sentences.json').read_text(encoding='utf8')).items():
    for attempt in range(3):
        try:
            r = urllib.request.Request(URL, data=json.dumps({'text': text}).encode(), headers={'Authorization': 'Token ' + KEY, 'Content-Type': 'application/json'})
            audio = urllib.request.urlopen(r, timeout=40).read()
            if len(audio) < 1500: raise ValueError('the recording is too short')
            break
        except urllib.error.HTTPError as e:
            if e.code in (401, 402, 403): sys.exit(f'Deepgram said no ({e.code}). Check the key and the credit.')
            if attempt == 2: sys.exit(f'{name}: Deepgram error {e.code}')
        except Exception as e:
            if attempt == 2: sys.exit(f'{name}: {type(e).__name__}')
        time.sleep(2 * attempt + 1)
    (OUT / f'{name}.mp3').write_bytes(audio); total += len(text); print(name, len(audio))
print('done:', total, 'letters')
