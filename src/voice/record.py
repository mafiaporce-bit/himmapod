#!/usr/bin/env python3
"""Records Himma's fixed English sentences once, with the Deepgram voice Thalia. Runs only on GitHub (record-voice.yml).
The key comes from the hidden secret DEEPGRAM_API_KEY. Only the fixed sentences in sentences.json are sent:
never a name, a plan, a medicine or a place. mip_opt_out: Deepgram does not train on them."""
import json, os, pathlib, shutil, subprocess, sys, time, urllib.error, urllib.request
HERE = pathlib.Path(__file__).parent; OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else HERE / 'en'); OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get('DEEPGRAM_URL', 'https://api.deepgram.com'); KEY = os.environ.get('DEEPGRAM_API_KEY', '').strip()
if not KEY: sys.exit('The secret DEEPGRAM_API_KEY is not there yet. Add it in GitHub: Settings, Secrets and variables, Actions.')
URL = f'{BASE}/v1/speak?model=aura-2-thalia-en&encoding=mp3&bit_rate=32000&mip_opt_out=true'


def even(path):
    """every sentence equally loud"""
    if not shutil.which('ffmpeg'): return
    note = subprocess.run(['ffmpeg', '-i', str(path), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    mean, top = (float(note.split(k + ': ')[1].split(' ')[0]) for k in ('mean_volume', 'max_volume')); gain = min(-20 - mean, 6 - top)
    new = path.with_suffix('.tmp.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(path), '-af', f'volume={gain:.1f}dB,alimiter=limit=0.89:level=0', '-ar', '24000', '-ac', '1', '-b:a', '32k', str(new)], check=True); new.replace(path)


total = 0
for name, text in json.loads((HERE / 'sentences.json').read_text(encoding='utf8')).items():
    if (OUT / f'{name}.mp3').exists(): continue   # recorded already. Delete the file to record a changed sentence again.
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
    (OUT / f'{name}.mp3').write_bytes(audio); even(OUT / f'{name}.mp3'); total += len(text); print(name, len(audio))
print('done:', total, 'letters')
# the showcase film has its own voices and its own folder
if (HERE / 'film' / 'record_film.py').exists(): subprocess.run([sys.executable, str(HERE / 'film' / 'record_film.py')], check=False)
